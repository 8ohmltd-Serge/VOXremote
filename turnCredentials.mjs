import { createHmac } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

export const TURN_CAPABILITY = "turn-credentials.v1";
// Deployment-specific endpoints are explicit. A missing list never selects
// a relay in another region, even when a shared secret is configured.
export function normalizeTurnUrls(value) {
  const values = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  const urls = [...new Set(values.map(item => typeof item === "string" ? item.trim() : ""))];
  if (!urls.length || urls.length > 8 || urls.some(url => !/^(?:stuns?|turns?):[^\s]+$/i.test(url) || url.length > 2048) ||
      !urls.some(url => /^turns?:/i.test(url))) return [];
  return urls;
}
export function loadTurnUrls(env = process.env) { return normalizeTurnUrls(env.TURN_URLS); }

const HOUR_MS = 60 * 60 * 1000;
const MIN_TTL_MS = HOUR_MS;
const MAX_TTL_MS = 12 * HOUR_MS;

export function loadTurnSecret(env = process.env) {
  const direct = String(env.TURN_SHARED_SECRET ?? "").trim();
  if (direct) return direct;
  const file = String(env.TURN_SHARED_SECRET_FILE ?? "").trim();
  if (!file || !existsSync(file)) return "";
  return readFileSync(file, "utf8").trim();
}

function safeLabel(value) {
  const label = String(value ?? "installation").toLowerCase().replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
  return label || "installation";
}

export function normalizeTurnTtlMs(value, fallbackMs = 6 * HOUR_MS) {
  const ttl = Number(value);
  const candidate = Number.isFinite(ttl) ? ttl : fallbackMs;
  return Math.min(MAX_TTL_MS, Math.max(MIN_TTL_MS, Math.round(candidate)));
}

export function createTurnCredentials({ secret, urls, label, ttlMs, now = Date.now() }) {
  const key = String(secret ?? "").trim();
  const endpoints = normalizeTurnUrls(urls);
  if (!key || !endpoints.length) return null;
  const expiresAtMs = now + normalizeTurnTtlMs(ttlMs);
  const expiresAtSeconds = Math.ceil(expiresAtMs / 1000);
  const username = `${expiresAtSeconds}:${safeLabel(label)}`;
  const credential = createHmac("sha1", key).update(username).digest("base64");
  return {
    iceServers: [{ urls: endpoints, username, credential }],
    expiresAt: new Date(expiresAtSeconds * 1000).toISOString()
  };
}

export function createTurnIssuer({ secret, urls, now = Date.now, ttlMs = 6 * HOUR_MS,
  limit = 12, windowMs = 60_000, maxSubjects = 20_000 } = {}) {
  const attempts = new Map();
  const endpoints = normalizeTurnUrls(urls);
  const enabled = Boolean(String(secret ?? "").trim() && endpoints.length);
  const issue = (subject, label = subject) => {
    if (!enabled) return { ok: false, status: 503, error: "turn_unavailable" };
    const key = String(subject ?? "").trim();
    if (!key) return { ok: false, status: 401, error: "turn_unauthorized" };
    const timestamp = now();
    const recent = (attempts.get(key) ?? []).filter((item) => timestamp - item < windowMs);
    if (recent.length >= limit) return { ok: false, status: 429, error: "turn_rate_limited" };
    recent.push(timestamp);
    attempts.delete(key);
    attempts.set(key, recent);
    while (attempts.size > maxSubjects) attempts.delete(attempts.keys().next().value);
    return { ok: true, status: 200, ...createTurnCredentials({ secret, urls: endpoints, label, ttlMs, now: timestamp }) };
  };
  return { enabled, issue };
}
