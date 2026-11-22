import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { createTurnCredentials, createTurnIssuer, normalizeTurnTtlMs, normalizeTurnUrls, loadTurnUrls } from "./turnCredentials.mjs";

const TURN_URLS = ["stun:relay.example.test:3478", "turn:relay.example.test:3478?transport=udp"];

test("TURN REST credentials have the coturn username and HMAC-SHA1 format", () => {
  const now = Date.parse("2026-11-22T00:00:00.000Z");
  const result = createTurnCredentials({ secret: "test-only", urls: TURN_URLS, label: "VX-100 / RU", ttlMs: 3_600_000, now });
  const server = result.iceServers[0];
  assert.deepEqual(server.urls, TURN_URLS);
  assert.match(server.username, /^\d+:vx-100-ru$/);
  assert.equal(server.credential, createHmac("sha1", "test-only").update(server.username).digest("base64"));
  assert.equal(Date.parse(result.expiresAt) - now, 3_600_000);
});

test("TURN TTL is clamped to one through twelve hours", () => {
  assert.equal(normalizeTurnTtlMs(1), 3_600_000);
  assert.equal(normalizeTurnTtlMs(13 * 3_600_000), 12 * 3_600_000);
});

test("TURN issuing is disabled without a secret and rate-limited per authenticated subject", () => {
  assert.equal(createTurnIssuer().issue("installation").status, 503);
  const issuer = createTurnIssuer({ secret: "test-only", urls: TURN_URLS, limit: 1, now: () => 1_000_000 });
  assert.equal(issuer.issue("installation-a").status, 200);
  assert.equal(issuer.issue("installation-a").status, 429);
  assert.equal(issuer.issue("installation-b").status, 200);
});


test("a secret without explicit TURN endpoints does not enable issuing or pick a foreign relay", () => {
  assert.equal(createTurnIssuer({ secret: "test-only" }).enabled, false);
  assert.equal(createTurnIssuer({ secret: "test-only" }).issue("installation-a").status, 503);
  assert.equal(createTurnCredentials({ secret: "test-only", label: "installation-a" }), null);
  assert.deepEqual(loadTurnUrls({}), []);
});

test("deployment TURN endpoints are explicit, bounded and fail closed on invalid input", () => {
  assert.deepEqual(loadTurnUrls({ TURN_URLS: TURN_URLS.join(",") }), TURN_URLS);
  assert.deepEqual(normalizeTurnUrls(["stun:relay.example.test:3478"]), []);
  assert.deepEqual(normalizeTurnUrls(["turn:relay.example.test", "https://other.example.test"]), []);
  assert.deepEqual(normalizeTurnUrls(["turn:bad host"]), []);
  assert.equal(createTurnIssuer({ secret: "test-only", urls: TURN_URLS }).enabled, true);
});
