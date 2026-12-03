// A meeting profile can move AEC/NS/AGC from the browser to AudioCore.
// A failed policy request keeps the established endpoint processing path.
export async function microphoneCapturePolicy(api, meetingId, participantId, device) {
  let serverAec = false;
  if (meetingId && participantId) {
    try {
      const policy = await api.get(`/mcu/capture-policy?meetingId=${encodeURIComponent(meetingId)}&participantId=${encodeURIComponent(participantId)}`);
      serverAec = policy?.serverAec === true;
    } catch (_) { /* Keep endpoint AEC when policy is unavailable. */ }
  }
  return { serverAec, audio: { ...device,
    echoCancellation: !serverAec, noiseSuppression: !serverAec,
    autoGainControl: !serverAec } };
}

export function requireVerifiedServerCapture(track, policy) {
  if (!policy.serverAec) return;
  const settings = track?.getSettings?.() ?? {};
  if (settings.echoCancellation !== false || settings.noiseSuppression !== false ||
      settings.autoGainControl !== false) {
    throw new Error("Микрофон не подключён: браузер не подтвердил отключение своей обработки звука. Для серверного эхоподавления откройте пульт в другом браузере или выберите другое устройство.");
  }
}
