export function normalizeClientIceServers(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0,8).flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const urls = (Array.isArray(item.urls) ? item.urls : [item.urls])
      .map((url) => String(url ?? "").trim())
      .filter((url) => /^(?:stun|stuns|turn|turns):/i.test(url) && url.length <= 2048 && !/\s/.test(url)).slice(0,8);
    if (!urls.length) return [];
    const normalized = { urls };
    if (urls.some((url) => /^turns?:/i.test(url))) {
      if (typeof item.username !== "string" || !item.username || item.username.length>160 || typeof item.credential !== "string" || !item.credential || item.credential.length>512) return [];
      normalized.username = item.username;
      normalized.credential = item.credential;
    }
    return [normalized];
  });
}

export function selectedIcePath(report) {
  const stats = [];
  report?.forEach?.((item) => stats.push(item));
  const byId = new Map(stats.map((item) => [item.id, item]));
  const selectedId = stats.find((item) => item.type === "transport" && item.selectedCandidatePairId)
    ?.selectedCandidatePairId;
  const pair = byId.get(selectedId) ?? stats.find((item) => item.type === "candidate-pair" &&
    (item.selected === true || item.nominated === true) && item.state === "succeeded");
  if (!pair) return "unknown";
  const local = byId.get(pair.localCandidateId);
  const remote = byId.get(pair.remoteCandidateId);
  if(local?.candidateType === "relay" || remote?.candidateType === "relay")return "turn";
  return local?.candidateType&&remote?.candidateType?"direct":"unknown";
}

export function createClientIceConfiguration({load,now=Date.now,refreshAheadMs=60000}) {
  let cached=null,pending=null,generation=0;
  return {
    clear(){generation++;cached=null;pending=null;},
    async get(){
      if(cached && Date.parse(cached.expiresAt)-now()>refreshAheadMs)return structuredClone(cached.iceServers);
      if(pending)return pending;
      const requestGeneration=generation;
      const operation=(async()=>{
        try{
          const response=await load(),expiry=Date.parse(response?.expiresAt),iceServers=normalizeClientIceServers(response?.iceServers);
          if(requestGeneration!==generation)return [];
          if(Number.isFinite(expiry)&&expiry>now()&&expiry<=now()+12*3600000+30000&&iceServers.length)cached={expiresAt:new Date(expiry).toISOString(),iceServers};
        }catch{/* A still-valid credential can bridge a temporary Connect outage. */}
        if(requestGeneration!==generation)return [];
        if(!cached||Date.parse(cached.expiresAt)<=now()){cached=null;return [];}
        return structuredClone(cached.iceServers);
      })();
      pending=operation;
      try{return await operation;}finally{if(pending===operation)pending=null;}
    }
  };
}
export async function ensureClientIce(state){
  const configuration=state.iceConfiguration;if(!configuration)return [];
  const iceServers=await configuration.get();
  if(state.iceConfiguration!==configuration)return [];
  state.iceServers=iceServers;return iceServers;
}
const transportConfigurations = new WeakMap();

// Refresh configuration for later ICE retries without interrupting working media.
// Credentials stay in memory and are never included in presence or diagnostics.
export async function refreshTransportIce(state) {
  const configuration = state.iceConfiguration;
  if (!configuration) return;
  const iceServers = await ensureClientIce(state);
  if (state.iceConfiguration !== configuration) return;
  const fingerprint = JSON.stringify(iceServers);
  await Promise.allSettled([...state.iceTransports].map(async ([key, peer]) => {
    if (peer.connectionState === "closed" || transportConfigurations.get(peer) === fingerprint) return;
    if (typeof peer.updateIceServers === "function") await peer.updateIceServers({ iceServers });
    else if (typeof peer.setConfiguration === "function") peer.setConfiguration({ ...peer.getConfiguration(), iceServers });
    else return;
    if (state.iceConfiguration === configuration && state.iceTransports.get(key) === peer) {
      transportConfigurations.set(peer, fingerprint);
    }
  }));
}
function recompute(state){
  const paths=[...state.iceTransportPaths.values()];
  state.icePath=paths.includes('turn')?'turn':paths.includes('direct')?'direct':'unknown';
}
export function trackIceTransport(state,peer,key){
  state.iceTransports.set(key,peer);
  transportConfigurations.set(peer, JSON.stringify(state.iceServers ?? []));
  const changed=()=>{
    if(state.iceTransports.get(key)!==peer)return;
    if(peer.connectionState==='closed'){state.iceTransports.delete(key);state.iceTransportPaths.delete(key);recompute(state);return;}
    if(peer.connectionState!=='connected'){state.iceTransportPaths.delete(key);recompute(state);return;}
    void refreshIcePaths(state);
  };
  if(peer.on){peer.on('connectionstatechange',changed);peer.observer?.on('close',()=>{if(state.iceTransports.get(key)===peer){state.iceTransports.delete(key);state.iceTransportPaths.delete(key);recompute(state);}});}
  else peer.addEventListener?.('connectionstatechange',changed);
  changed();
}
export async function refreshIcePaths(state){
  if(state.icePathsPending)return state.icePathsPending;
  const operation=Promise.allSettled([...state.iceTransports].map(async([key,peer])=>{
    let value='unknown';
    try{if(peer.connectionState==='connected')value=selectedIcePath(await peer.getStats());}catch{}
    if(state.iceTransports.get(key)!==peer)return;
    if(value==='unknown')state.iceTransportPaths.delete(key);else state.iceTransportPaths.set(key,value);
  })).then(()=>recompute(state));
  state.icePathsPending=operation;
  try{await operation;}finally{if(state.icePathsPending===operation)state.icePathsPending=null;}
}
