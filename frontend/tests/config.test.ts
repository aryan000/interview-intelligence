import assert from "node:assert/strict";
import test from "node:test";
import { resolveBackendConfig } from "../src/config.ts";

const local = { hostname: "localhost", protocol: "http:" };
const cloud = { hostname: "interview-intelligence.example.com", protocol: "https:" };

test("local UI retains original API and websocket endpoints", () => {
  assert.deepEqual(resolveBackendConfig(local), {
    apiBase: "http://127.0.0.1:8000/api/v1",
    wsBase: "ws://127.0.0.1:8000/api/v1",
    message: null,
  });
});

test("cloud UI without configuration never targets localhost", () => {
  const config = resolveBackendConfig(cloud);
  assert.equal(config.apiBase, null);
  assert.equal(config.wsBase, null);
  assert.match(config.message ?? "", /not connected/);
});

test("HTTPS cloud API derives WSS and strips trailing slash", () => {
  assert.deepEqual(resolveBackendConfig(cloud, "https://api.example.com/api/v1/"), {
    apiBase: "https://api.example.com/api/v1",
    wsBase: "wss://api.example.com/api/v1",
    message: null,
  });
});

test("invalid or unsafe URL configurations fail closed", () => {
  for (const url of [
    "http://api.example.com/api/v1",
    "https://localhost/api/v1",
    "http://127.0.0.1:8000/api/v1",
    "https://u:p@api.example.com/api/v1",
    "https://api.example.com/api/v1?token=secret",
    "https://api.example.com/api/v1#fragment",
    "https://api.example.com",
    "/api/v1",
    "not-a-url",
  ]) {
    assert.equal(resolveBackendConfig(cloud, url).apiBase, null, url);
  }
});
