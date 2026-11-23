import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign, createHash } from "node:crypto";
import { canonicalJson, normalizeRemoteCode, validateTunnelHello } from "./protocol.mjs";

test("human-entered invite codes normalize without broadening the alphabet", () => {
  assert.equal(normalizeRemoteCode(" ab-cd 2345 "), "ABCD2345");
  assert.equal(normalizeRemoteCode("АВС"), "ABC");
});

test("Zoom UC installation authenticates without Remote entitlement or public media address", () => {
  const vendor = generateKeyPairSync("ed25519");
  const installation = generateKeyPairSync("ed25519");
  const publicKey = installation.publicKey.export({ format: "pem", type: "spki" });
  const vendorKey = vendor.publicKey.export({ format: "pem", type: "spki" });
  const license = { schema: "edge-s.license.v1", installation: { id: "customer-one",
    publicKeySha256: createHash("sha256").update(publicKey.replace(/\r/g, "").trim()).digest("hex") },
    entitlements: { ucCore: true, "ucAdapter.zoom": true } };
  license.signature = { algorithm: "Ed25519", value: sign(null, Buffer.from(canonicalJson(license)), vendor.privateKey).toString("base64") };
  const hello = { schema: "voxordia.remote-tunnel.hello.v1", type: "hello",
    issuedAt: new Date().toISOString(), nonce: "a".repeat(48), media: null,
    license, installationPublicKey: publicKey };
  hello.signature = { algorithm: "Ed25519", value: sign(null, Buffer.from(canonicalJson(hello)), installation.privateKey).toString("base64") };
  const verified = validateTunnelHello(hello, [vendorKey]);
  assert.equal(verified.ok, true);
  assert.equal(verified.zoomAllowed, true);
  assert.equal(verified.remoteAllowed, false);
  assert.equal(verified.media, null);
});

test("Teams-only installation opens the control tunnel without a public media address", () => {
  const vendor = generateKeyPairSync("ed25519");
  const installation = generateKeyPairSync("ed25519");
  const publicKey = installation.publicKey.export({ format: "pem", type: "spki" });
  const vendorKey = vendor.publicKey.export({ format: "pem", type: "spki" });
  const license = { schema: "edge-s.license.v1", installation: { id: "customer-two",
    publicKeySha256: createHash("sha256").update(publicKey.replace(/\r/g, "").trim()).digest("hex") },
    entitlements: { ucCore: true, "ucAdapter.microsoft-teams": true } };
  license.signature = { algorithm: "Ed25519", value: sign(null,
    Buffer.from(canonicalJson(license)), vendor.privateKey).toString("base64") };
  const hello = { schema: "voxordia.remote-tunnel.hello.v1", type: "hello",
    issuedAt: new Date().toISOString(), nonce: "b".repeat(48), media: null,
    license, installationPublicKey: publicKey };
  hello.signature = { algorithm: "Ed25519", value: sign(null,
    Buffer.from(canonicalJson(hello)), installation.privateKey).toString("base64") };
  const verified = validateTunnelHello(hello, [vendorKey]);
  assert.equal(verified.ok, true);
  assert.equal(verified.teamsAllowed, true);
  assert.equal(verified.zoomAllowed, false);
  assert.equal(verified.remoteAllowed, false);
});

test("VOX-S v2 licence opens the outbound control tunnel", () => {
  const vendor = generateKeyPairSync("ed25519");
  const installation = generateKeyPairSync("ed25519");
  const publicKey = installation.publicKey.export({ format: "pem", type: "spki" });
  const vendorKey = vendor.publicKey.export({ format: "pem", type: "spki" });
  const license = { schema: "vox-s.license.v2", installation: { id: "customer-v2",
    publicKeySha256: createHash("sha256").update(publicKey.replace(/\r/g, "").trim()).digest("hex") },
    entitlements: { remoteAccessCore: true }, updates: { channels: ["pilot"] } };
  license.signature = { algorithm: "Ed25519", value: sign(null,
    Buffer.from(canonicalJson(license)), vendor.privateKey).toString("base64") };
  const hello = { schema: "voxordia.remote-tunnel.hello.v1", type: "hello",
    issuedAt: new Date().toISOString(), nonce: "c".repeat(48),
    media: { publicIp: "88.86.215.158", portMin: 40000, portMax: 40100 },
    license, installationPublicKey: publicKey };
  hello.signature = { algorithm: "Ed25519", value: sign(null,
    Buffer.from(canonicalJson(hello)), installation.privateKey).toString("base64") };
  const verified = validateTunnelHello(hello, [vendorKey]);
  assert.equal(verified.ok, true);
  assert.equal(verified.remoteAllowed, true);
  assert.equal(verified.protocol, 1);
  for (const [protocols,selected] of [[[1,2],2],[[17,1],1],[[17],null]]) {
    const {signature,...body}=hello;
    const proposal={...body,protocols};
    const result=validateTunnelHello({...proposal,signature:{algorithm:'Ed25519',
      value:sign(null,Buffer.from(canonicalJson(proposal)),installation.privateKey).toString('base64')}},[vendorKey]);
    if(selected)assert.equal(result.protocol,selected);
    else assert.equal(result.reason,'connect_protocol_unsupported');
  }
});
