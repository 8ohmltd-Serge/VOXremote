// A meeting profile can move AEC/NS/AGC from the browser to AudioCore.
// A failed policy request keeps the established endpoint processing path.
export async function microphoneCapturePolicy(api, meetingId, participantId, device, { strict = false } = {}) {
  let serverAec = false, forceOnEndpointProcessed = false, cleanInput = false;
  if (strict && (!meetingId || !participantId)) throw new Error("Сеанс микрофона не определён.");
  if (meetingId && participantId) {
    try {
      const policy = await api.get(`/mcu/capture-policy?meetingId=${encodeURIComponent(meetingId)}&participantId=${encodeURIComponent(participantId)}&captureClient=2`);
      if (strict && typeof policy?.serverAec !== "boolean") throw new Error("Сервер не подтвердил режим эхоподавления.");
      serverAec = policy?.serverAec === true;
      cleanInput = policy?.cleanInput === true;
      forceOnEndpointProcessed = serverAec && policy?.forceOnEndpointProcessed === true;
    } catch (error) {
      if (strict) throw error;
      // Initial capture keeps endpoint AEC when the policy is unavailable.
    }
  }
  return { serverAec, forceOnEndpointProcessed, cleanInput, audio: { ...device,
    echoCancellation: cleanInput || !serverAec, noiseSuppression: cleanInput ? false : !serverAec,
    autoGainControl: cleanInput ? false : !serverAec } };
}

export function requireVerifiedServerCapture(track, policy) {
  if (!policy.serverAec || policy.forceOnEndpointProcessed) return;
  const settings = track?.getSettings?.() ?? {};
  if (settings.echoCancellation !== false || settings.noiseSuppression !== false ||
      settings.autoGainControl !== false) {
    throw new Error("Микрофон не подключён: браузер не подтвердил отключение своей обработки звука. Для серверного эхоподавления откройте пульт в другом браузере или выберите другое устройство.");
  }
}

// A browser may ignore the requested AEC setting. Once a track was acquired
// under the forced policy, repeated profile/SSE notifications must not reopen
// it endlessly merely because getSettings() still reports endpoint AEC.
const capturePolicyByTrack = new WeakMap();
export function markMicrophoneCapturePolicy(track, policy) {
  if (track) capturePolicyByTrack.set(track, {
    serverAec: policy.serverAec === true,
    cleanInput: policy.cleanInput === true,
    forceOnEndpointProcessed: policy.forceOnEndpointProcessed === true
  });
}

// An already opened track keeps its original getUserMedia processing when a
// meeting profile changes. The new policy must be checked against the real
// track settings before AudioCore can claim AEC ownership.
export function microphonePolicyNeedsReopen(track, policy) {
  if (!track || track.readyState !== "live") return false;
  const settings = track.getSettings?.() ?? {};
  const captured = capturePolicyByTrack.get(track);
  if (policy.cleanInput && !captured?.cleanInput) return true;
  if (!policy.cleanInput && captured?.cleanInput) return true;
  if (policy.serverAec && policy.forceOnEndpointProcessed) {
    return !captured?.serverAec || !captured?.forceOnEndpointProcessed;
  }
  if (policy.serverAec) return settings.echoCancellation !== false ||
    settings.noiseSuppression !== false || settings.autoGainControl !== false;
  // Returning to endpoint AEC must replace a track whose browser processing
  // was explicitly disabled. Missing settings are not evidence either way;
  // existing browsers may omit these optional fields.
  return settings.echoCancellation === false;
}

export async function switchMicrophoneCapture({ previous, policy, acquire, commit, rollback }) {
  const media = await acquire(policy);
  const replacement = media?.getAudioTracks?.()[0];
  try {
    if (!replacement || replacement.readyState !== "live") throw new Error("Браузер не открыл микрофон.");
    requireVerifiedServerCapture(replacement, policy);
    if (!policy.serverAec && replacement.getSettings?.()?.echoCancellation === false) {
      throw new Error("Браузер не включил эхоподавление микрофона.");
    }
    try { await commit(replacement); }
    catch (error) {
      try { await rollback(previous, replacement); }
      catch (rollbackError) { error.rollbackError = rollbackError; }
      throw error;
    }
    markMicrophoneCapturePolicy(replacement, policy);
    previous.stop();
    return replacement;
  } catch (error) {
    media?.getTracks?.().forEach((track) => track.stop());
    throw error;
  }
}
