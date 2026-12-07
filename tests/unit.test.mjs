// Unit tests for the cache and consent modules. Run through tests/run-unit.mjs, which swaps in the storage double.
import test from "node:test";
import assert from "node:assert/strict";
import * as cache from "./lib/cache.js";
import { local, session, failures } from "./lib/platform/storage.js";
import { fetchPopularVideos } from "./lib/backend/fetch-popular-videos.js";
import { giveConsent, hasConsent, CONSENT_VERSION } from "./lib/consent.js";
const DAY = 864e5, realNow = Date.now, at = t => { Date.now = () => t; };
test.afterEach(() => { Date.now = realNow; local.clear(); session.clear(); failures.sessionRemove = 0; failures.localRemove = 0; globalThis.fetch = undefined; });

test("cache lives in the session store, never in persistent storage", async () => {
  await cache.set("cache:a:1m:50", {v: 1});
  assert.ok(session.has("cache:a:1m:50"));
  assert.equal([...local.keys()].length, 0);
});

test("expired entries are all deleted on read of another key, on write and by purgeExpired", async () => {
  const t0 = realNow();
  at(t0 - 31 * DAY); await cache.set("cache:old:1m:50", {});
  at(t0 - 25 * 3600e3); await cache.set("cache:old2:1m:50", {});
  at(t0 - 60e3); await cache.set("cache:fresh:1m:50", {v: 2});
  at(t0);
  assert.equal((await cache.get("cache:fresh:1m:50")).v, 2);
  assert.deepEqual([...session.keys()].filter(k => k.startsWith("cache:")), ["cache:fresh:1m:50"]);
  at(t0 + DAY + 1);
  assert.equal(await cache.purgeExpired(), 1);
  assert.equal(session.size === 1 && session.has("__cache_index__"), true);
});

test("a failed delete keeps the index entry so the next purge retries", async () => {
  const t0 = realNow();
  at(t0 - 2 * DAY); await cache.set("cache:x:1m:50", {});
  at(t0); failures.sessionRemove = 1;
  await assert.rejects(cache.purgeExpired());
  assert.ok(session.get("__cache_index__").some(e => e.key === "cache:x:1m:50"), "still indexed after the failure");
  assert.equal(await cache.purgeExpired(), 1);
  assert.equal(session.has("cache:x:1m:50"), false);
});

test("a read that finds an expired entry does not delete a newer write queued after it", async () => {
  const t0 = realNow();
  at(t0 - 2 * DAY); await cache.set("cache:k:1m:50", {v: "old"});
  at(t0);
  const r = cache.get("cache:k:1m:50"); const w = cache.set("cache:k:1m:50", {v: "new"});
  assert.equal(await r, null); await w;
  assert.equal((await cache.get("cache:k:1m:50")).v, "new");
});

test("purgeLegacy removes the old persistent cache and its index, and leaves the API key", async () => {
  local.set("apiKey", "AIzaFAKE"); local.set("cache:old:1m:50", {timestamp: 1}); local.set("__cache_index__", [{key: "cache:old:1m:50", timestamp: 1}]);
  assert.equal(await cache.purgeLegacy(), 2);
  assert.deepEqual([...local.keys()], ["apiKey"]);
});

test("clear removes session entries and legacy entries", async () => {
  await cache.set("cache:s:1m:50", {}); local.set("cache:l:1m:50", {timestamp: 1});
  assert.equal(await cache.clear(), 2);
  assert.equal([...session.keys()].filter(k => k.startsWith("cache:")).length, 0);
  assert.equal(local.size, 0);
});

test("the 30-entry cap still evicts the oldest", async () => {
  const t0 = realNow();
  for (let i = 0; i < 31; i++) { at(t0 + i); await cache.set(`cache:k${i}:1m:50`, {}); }
  assert.equal(session.has("cache:k0:1m:50"), false);
  assert.equal(session.get("__cache_index__").length, 30);
});

test("without consent the backend refuses before any cache read or API call; with consent it calls the API", async () => {
  let calls = 0; globalThis.fetch = async () => { calls++; return new Response(JSON.stringify({items: []}), {status: 200}); };
  local.set("apiKey", "AIzaFAKE");
  await cache.set(cache.buildKey({channelInput: "UCxxxxxxxxxxxxxxxxxxxxxx", period: "1m", maxResults: 50}), {channelTitle: "c", videos: []});
  await assert.rejects(fetchPopularVideos({channelInput: "UCxxxxxxxxxxxxxxxxxxxxxx", period: "1m", maxResults: 50}), e => e.code === "consentRequired");
  assert.equal(calls, 0);
  assert.equal(await hasConsent(), false);
  await giveConsent();
  assert.equal(local.get("consent").version, CONSENT_VERSION);
  const r = await fetchPopularVideos({channelInput: "UCyyyyyyyyyyyyyyyyyyyyyy", period: "1m", maxResults: 50});
  assert.ok(calls >= 1, "API called after consent");
  assert.notEqual(r.fromCache, true, "fresh result, not the cached one");
});

test("an older consent version is not accepted", async () => {
  local.set("consent", {version: "2026-01-01"});
  assert.equal(await hasConsent(), false);
});

test("eviction keeps an entry indexed until its data is deleted", async () => {
  const t0 = realNow();
  for (let i = 0; i < 30; i++) { at(t0 + i); await cache.set(`cache:e${i}:1m:50`, {}); }
  at(t0 + 100); failures.sessionRemove = 1;
  await assert.rejects(cache.set("cache:e30:1m:50", {}));
  assert.ok(session.has("cache:e0:1m:50") && session.get("__cache_index__").some(e => e.key === "cache:e0:1m:50"), "still indexed after the failed delete");
  at(t0 + 200); await cache.set("cache:e31:1m:50", {});
  assert.equal(session.has("cache:e0:1m:50"), false);
  assert.equal(session.get("__cache_index__").length, 30);
});

test("a failed legacy delete is reported, not hidden, and the next call retries", async () => {
  local.set("cache:old:1m:50", {timestamp: 1});
  failures.localRemove = 1;
  await assert.rejects(cache.purgeLegacy());
  assert.ok(local.has("cache:old:1m:50"));
  assert.equal(await cache.purgeLegacy(), 1);
  assert.equal(local.has("cache:old:1m:50"), false);
});

test("the privacy policy and terms state the consent version the code asks for", async () => {
  const { readFile } = await import("node:fs/promises");
  const { join } = await import("node:path");
  for (const f of ["docs/PRIVACY.md", "docs/TERMS.md"]) {
    const text = await readFile(join(process.env.REPO_DIR, f), "utf8");
    assert.ok(text.includes(`version ${CONSENT_VERSION})`), `${f} must name version ${CONSENT_VERSION}`);
  }
});
