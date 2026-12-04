// Run before joining/rendering so a stale portal bundle cannot show a second
// entry animation after the conference interface has already appeared.
// A mismatch is reported once per page, not on every 30-second refresh.
const reportedMismatches = new Set();

// Participant client protocol (ADR-119). The Connect copy of this client has its
// own release cycle: a different server build is fine while the protocol is
// compatible. Raise it only for a change the other side cannot understand.
export const CLIENT_PROTOCOL = 1;

// Own client version and the VOX-S versions it was verified against, from `min`
// to `max` inclusive (ADR-140). The server build is only an identifier of the
// server; it is no longer the client version. Release scripts read these values
// from this file. Raise `max` only after the pair was checked.
export const CLIENT_VERSION = "0.9.21";
export const CLIENT_VOX_COMPATIBILITY = Object.freeze({ min: "0.9.15", max: "0.9.21" });
// What a protocol-compatible client does when the server is outside the range.
export const CLIENT_VOX_OUTSIDE_RANGE = "warn"; // "warn" continues, "block" stops

/** Numeric dotted compare; a "-suffix" is ignored. Returns null for a non-version. */
export function compareVersions(left, right) {
  const parse = (value) => {
    const match = /^(\d+(?:\.\d+)*)(?:-.*)?$/.exec(String(value ?? "").trim());
    return match ? match[1].split(".").map(Number) : null;
  };
  const a = parse(left);
  const b = parse(right);
  if (!a || !b) return null;
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const diff = (a[index] ?? 0) - (b[index] ?? 0);
    if (diff) return Math.sign(diff);
  }
  return 0;
}

/** True when `build` lies in [min, max]. Without a range (legacy) everything is compatible. */
export function voxVersionCompatible(build, range = CLIENT_VOX_COMPATIBILITY) {
  if (!range?.min || !range?.max) return true;
  const low = compareVersions(build, range.min);
  const high = compareVersions(build, range.max);
  return low !== null && high !== null && low >= 0 && high <= 0;
}

/** What the settings page shows about this client and the server it talks to. */
export function describeClientRelease(status) {
  const build = status?.build ?? null;
  return {
    version: CLIENT_VERSION,
    min: CLIENT_VOX_COMPATIBILITY.min,
    max: CLIENT_VOX_COMPATIBILITY.max,
    serverBuild: build,
    state: !build ? "unknown" : voxVersionCompatible(build) ? "inside" : "outside"
  };
}

/** A server without the field (before 0.8.29) speaks protocol 1. */
export function clientProtocolCompatible(status, protocol = CLIENT_PROTOCOL) {
  const range = status?.clientProtocol;
  const current = Number.isInteger(range?.current) ? range.current : 1;
  const minimum = Number.isInteger(range?.minimum) ? range.minimum : 1;
  return protocol >= minimum && protocol <= current;
}

export async function clientBuildReady(api, clientBuild, reloadKey, knownStatus = null) {
  // Without a known client key (a development URL without ?v=) there is
  // nothing to refresh; reloading would only loop.
  if (!clientBuild) return true;
  const status = knownStatus ?? await api.get("/status").catch(() => null);
  // The cache key and the server build are independent now (ADR-140): only the
  // server build against the declared VOX-S range decides.
  if (!status?.build || voxVersionCompatible(status.build)) {
    sessionStorage.removeItem(reloadKey);
    if (typeof document !== "undefined") document.getElementById("clientBuildMismatch")?.remove();
    return true;
  }
  if (sessionStorage.getItem(reloadKey) === status.build) {
    const key = `${clientBuild}->${status.build}`;
    const compatible = clientProtocolCompatible(status);
    if (!reportedMismatches.has(key)) {
      reportedMismatches.add(key);
      console.warn(compatible
        ? `Server ${status.build} is outside the VOX-S range ${CLIENT_VOX_COMPATIBILITY.min}-${CLIENT_VOX_COMPATIBILITY.max} of client ${CLIENT_VERSION}; client protocol ${CLIENT_PROTOCOL} is compatible, continuing`
        : `Client ${CLIENT_VERSION} does not match server ${status.build}`);
    }
    // One reload already fetched the freshest bundle available. A compatible
    // client keeps working (UC sign-in included); the protocol is the hard stop.
    if (compatible && CLIENT_VOX_OUTSIDE_RANGE !== "block") return true;
    if (typeof document !== "undefined" && !document.getElementById("clientBuildMismatch")) {
      const notice = document.createElement("section");
      notice.id = "clientBuildMismatch";
      notice.setAttribute("role", "alert");
      notice.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:24px;background:#f6f3f0;color:#171717;font:16px/1.5 system-ui,sans-serif";
      const card = document.createElement("div");
      card.style.cssText = "max-width:520px;padding:24px;border:1px solid #d8d0c8;border-radius:12px;background:white";
      const heading = document.createElement("h1");
      heading.textContent = "Интерфейс участника обновляется";
      heading.style.cssText = "margin:0 0 10px;font-size:24px";
      const detail = document.createElement("p");
      detail.textContent = `Версия интерфейса ${CLIENT_VERSION} (совместима с VOX-S ${CLIENT_VOX_COMPATIBILITY.min}–${CLIENT_VOX_COMPATIBILITY.max}) несовместима с сервером ${status.build}. Повторите загрузку через несколько минут. Если сообщение остаётся, администратору нужно обновить клиент на Connect.`;
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Повторить загрузку";
      retry.style.cssText = "min-height:42px;padding:8px 16px;border:0;border-radius:8px;background:#111;color:white;font:inherit;cursor:pointer";
      retry.addEventListener("click", () => location.reload());
      card.append(heading, detail, retry);
      notice.append(card);
      document.body.append(notice);
    }
    return false;
  }
  sessionStorage.setItem(reloadKey, status.build);
  location.reload();
  return false;
}
