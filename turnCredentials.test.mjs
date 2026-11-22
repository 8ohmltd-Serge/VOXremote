import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { createTurnCredentials, createTurnIssuer, normalizeTurnTtlMs, TURN_URLS } from "./turnCredentials.mjs";

test("TURN REST credentials have the coturn username and HMAC-SHA1 format", () => {
  const now = Date.parse("2026-11-22T00:00:00.000Z");
  const result = createTurnCredentials({ secret: "test-only", label: "VX-100 / RU", ttlMs: 3_600_000, now });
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
  const issuer = createTurnIssuer({ secret: "test-only", limit: 1, now: () => 1_000_000 });
  assert.equal(issuer.issue("installation-a").status, 200);
  assert.equal(issuer.issue("installation-a").status, 429);
  assert.equal(issuer.issue("installation-b").status, 200);
});
