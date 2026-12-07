// Headless Chrome test of the extension (loaded unpacked) and a fresh PWA build served on loopback.
// Usage: node tests/e2e.mjs [repo-dir]
//        EXT_DIR=<unzipped store package> node tests/e2e.mjs   (runs the extension part against the packaged files)
// Needs Google Chrome (set CHROME to its binary outside macOS) and python3. YouTube API and image requests are
// intercepted inside Chrome and answered with fixtures; nothing reaches Google.
import {spawn, spawnSync} from "node:child_process";
import {mkdtemp, readdir, readFile, rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";
const REPO = resolve(process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), ".."));
const EXT = resolve(process.env.EXT_DIR || REPO);
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const CONSENT_VERSION = (await readFile(join(REPO, "lib/consent.js"), "utf8")).match(/CONSENT_VERSION = "([^"]+)"/)[1];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = []; const check = (n, ok, d = "") => { results.push(ok); console.log(`${ok ? "PASS" : "FAIL"} ${n}${d ? " — " + d : ""}`); };
const port = 8700 + Math.floor(Math.random() * 90);
// docs/app/ only holds the pause notice, so build the PWA into a temporary site root.
const DOCS = await mkdtemp(join(tmpdir(), "yt-pwa-"));
const DOWNLOADS = await mkdtemp(join(tmpdir(), "yt-dl-"));
const csvFiles = async () => (await readdir(DOWNLOADS)).filter(f => f.endsWith(".csv"));
const build = spawnSync("bash", ["scripts/build-pwa.sh"], {cwd: REPO, env: {...process.env, OUT_DIR: join(DOCS, "app")}, encoding: "utf8"});
if (build.status !== 0) { console.error(build.stdout, build.stderr); process.exit(1); }
const http = spawn("python3", ["-u", "-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", DOCS], {stdio: "ignore"});
for (let i = 0; i < 40; i++) { await sleep(150); try { await fetch(`http://127.0.0.1:${port}/`); break; } catch {} }
const profile = await mkdtemp(join(tmpdir(), "yt-e2e-"));
const dbg = 9800 + Math.floor(Math.random() * 100);
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${dbg}`, `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check",
  "--enable-unsafe-extension-debugging", "--disable-background-networking", "--no-proxy-server", "about:blank"], {stdio: "ignore"});
let targets = [];
for (let i = 0; i < 60; i++) { await sleep(200); try { targets = await (await fetch(`http://127.0.0.1:${dbg}/json/list`)).json(); if (targets.length) break; } catch {} }
// Branded Chrome ignores --load-extension; load the unpacked extension over the browser target instead.
{
  const ver = await (await fetch(`http://127.0.0.1:${dbg}/json/version`)).json();
  const bws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise(r => bws.addEventListener("open", r, {once: true}));
  const res = await new Promise(r => { bws.addEventListener("message", e => r(JSON.parse(e.data)), {once: true}); bws.send(JSON.stringify({id: 1, method: "Extensions.loadUnpacked", params: {path: EXT}})); });
  console.log("loadUnpacked:", JSON.stringify(res).slice(0, 200));
  globalThis.apiCalls = [];
  const fixture = url => {
    if (url.includes("/youtube/v3/search")) return {items: [
      {id: {videoId: "vidA"}, snippet: {title: "Video A", publishedAt: "2026-11-20T00:00:00Z", channelTitle: "Test Channel", thumbnails: {medium: {url: "https://i.ytimg.com/vi/vidA/mqdefault.jpg"}}}},
      {id: {videoId: "vidB"}, snippet: {title: "Video B", publishedAt: "2026-11-25T00:00:00Z", channelTitle: "Test Channel", thumbnails: {medium: {url: "https://i.ytimg.com/vi/vidB/mqdefault.jpg"}}}}]};
    if (url.includes("/youtube/v3/videos")) return {items: [
      {id: "vidA", statistics: {viewCount: "100", likeCount: "5", commentCount: "1"}, contentDetails: {duration: "PT5M"}},
      {id: "vidB", statistics: {viewCount: "900", likeCount: "9", commentCount: "2"}, contentDetails: {duration: "PT3M"}}]};
    return {items: []};
  };
  let bseq = 100;
  const fulfill = (requestId, url) => {
    const isApi = url.includes("googleapis.com");
    // globalThis.failApi makes the API answer as if the daily quota were used up
    const fail = isApi && globalThis.failApi;
    const payload = fail ? {error: {code: 403, message: "quota", errors: [{reason: "quotaExceeded"}]}} : fixture(url);
    const body = Buffer.from(isApi ? JSON.stringify(payload) : "").toString("base64");
    bws.send(JSON.stringify({id: ++bseq, method: "Fetch.fulfillRequest", params: {requestId, responseCode: isApi ? (fail ? 403 : 200) : 404,
      responseHeaders: [{name: "Content-Type", value: "application/json"}, {name: "Access-Control-Allow-Origin", value: "*"}], body}}));
  };
  // globalThis.holdApi keeps API requests pending until globalThis.releaseApi() answers them
  globalThis.held = [];
  globalThis.releaseApi = () => { for (const [id, url] of globalThis.held.splice(0)) fulfill(id, url); };
  bws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method !== "Fetch.requestPaused") return;
    const url = m.params.request.url; globalThis.apiCalls.push(url);
    if (globalThis.holdApi && url.includes("googleapis.com")) { globalThis.held.push([m.params.requestId, url]); return; }
    fulfill(m.params.requestId, url); });
  bws.send(JSON.stringify({id: 2, method: "Fetch.enable", params: {patterns: [{urlPattern: "*googleapis.com*"}, {urlPattern: "*ytimg.com*"}]}}));
  // CSV downloads go to a temporary folder so the test can read them
  bws.send(JSON.stringify({id: 3, method: "Browser.setDownloadBehavior", params: {behavior: "allow", downloadPath: DOWNLOADS}}));
  globalThis.browserWs = bws;
  for (let i = 0; i < 40; i++) { await sleep(250); targets = await (await fetch(`http://127.0.0.1:${dbg}/json/list`)).json(); if (targets.some(t => t.url.startsWith("chrome-extension://"))) break; }
}
const sw = targets.find(t => t.url.startsWith("chrome-extension://") && t.url.endsWith("service-worker.js"));
const extId = sw && new URL(sw.url).host;
check("extension loaded with its service worker", Boolean(extId), extId);
const page = targets.find(t => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener("open", r, {once: true}));
let seq = 0; const pend = new Map(), errors = [], requests = [];
ws.addEventListener("message", ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(Error(m.error.message)) : p.res(m.result); return; }
  if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === "Network.requestWillBeSent") requests.push(m.params.request.url); });
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pend.set(id, {res, rej}); ws.send(JSON.stringify({id, method, params})); });
const ev = async e => { const r = await send("Runtime.evaluate", {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
const waitFor = async (e, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await ev(e)) return true; } catch {} await sleep(100); } return false; };
const go = async url => { await send("Page.navigate", {url}); await sleep(300); await waitFor("document.readyState === 'complete'"); };
await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
const apiCallCount = () => (globalThis.apiCalls || []).filter(u => u.includes("googleapis")).length;
const toastShows = re => waitFor(`${re}.test(document.querySelector('.toast')?.textContent || '')`);
// Clicks both export buttons and returns true only if each one refuses because there is nothing to export.
const exportRefused = async () => {
  await ev("document.querySelector('.toast')?.replaceChildren(), document.getElementById('copy-btn').click(), true");
  const copy = await toastShows("/コピーする項目がありません/");
  await ev("document.querySelector('.toast')?.replaceChildren(), document.getElementById('csv-btn').click(), true");
  const csv = await toastShows("/ダウンロードする項目がありません/");
  return copy && csv;
};
const legalCount = "document.querySelectorAll('a[href=\"https://ryo722.github.io/youtube-period-sorter/TERMS\"], a[href=\"https://ryo722.github.io/youtube-period-sorter/PRIVACY\"], a[href=\"https://www.youtube.com/t/terms\"]').length";
try {
  const E = `chrome-extension://${extId}`;
  // extension: legacy persistent cache left by 1.0.0 is removed on install
  await go(`${E}/popup/popup.html`);
  check("ext popup: consent shown, search form hidden before agreeing", await waitFor("!document.getElementById('consent').hidden && document.getElementById('app-form').hidden"));
  check("ext popup: links to the terms, privacy policy and YouTube Terms of Service", await ev(legalCount) >= 3, String(await ev(legalCount)));
  await ev("chrome.storage.local.set({consent: {version: '2026-12-07', acceptedAt: '2026-12-07T12:00:00.000Z'}}).then(() => true)");
  await go(`${E}/popup/popup.html`);
  check("ext popup: an agreement to an earlier policy version is asked again", await waitFor("!document.getElementById('consent').hidden && document.getElementById('app-form').hidden"));
  await go(`${E}/options/options.html`);
  check("ext options before consent: consent shown, key settings hidden", await waitFor("!document.getElementById('consent').hidden && document.getElementById('settings').hidden"));
  await ev("chrome.storage.local.set({apiKey: 'AIzaOLDKEY000000000000000000000000000'}).then(() => true)");
  await ev("document.getElementById('consent-delete-btn').click(), true");
  check("ext options before consent: saved API key can be deleted without agreeing", await waitFor("chrome.storage.local.get('apiKey').then(o => !('apiKey' in o)) .then(ok => ok && /削除しました/.test(document.getElementById('consent-status').textContent))"));
  await go(`${E}/popup/popup.html`);
  check("ext: the purge alarm exists", await ev("chrome.alarms.get('purge-expired-cache').then(a => Boolean(a && a.periodInMinutes === 60))"));
  await ev("chrome.storage.local.set({'cache:legacy:1m:50': {timestamp: 1}, '__cache_index__': [{key: 'cache:legacy:1m:50', timestamp: 1}], apiKeyProbe: 1, apiKey: 'AIzaFAKEKEYFORTESTS000000000000000000'}).then(() => true)");
  await go(`${E}/results/results.html?channel=UCxxxxxxxxxxxxxxxxxxxxxx&period=1m&max=50`);
  check("ext results before consent, with a saved key: refused with the consent message", await waitFor("!document.getElementById('error').hidden && /同意が必要/.test(document.getElementById('error').textContent)"), await ev("document.getElementById('error').textContent.slice(0,60)"));
  check("ext results: legal links in the footer", await ev(legalCount) >= 3);
  await go(`${E}/popup/popup.html`);
  await ev("document.getElementById('consent-btn').click(), true");
  check("ext popup: agreeing shows the form and stores the consent version", await waitFor("!document.getElementById('app-form').hidden && document.getElementById('consent').hidden") && await ev(`chrome.storage.local.get('consent').then(o => o.consent?.version === '${CONSENT_VERSION}')`));
  await ev("chrome.storage.local.remove('apiKey').then(() => true)");
  await go(`${E}/results/results.html?channel=UCxxxxxxxxxxxxxxxxxxxxxx&period=1m&max=50`);
  check("ext results after consent without an API key: asks for the key", await waitFor("!document.getElementById('error').hidden && /API キーが未設定/.test(document.getElementById('error').textContent)"));
  check("ext: no API request before consent or without a key", apiCallCount() === 0, `${apiCallCount()} calls`);
  // A browser restart cannot be simulated here, so the legacy purge is checked by calling the same function the startup hook calls.
  await ev("chrome.storage.local.set({apiKey: 'AIzaFAKEKEYFORTESTS000000000000000000'}).then(() => true)");
  await go(`${E}/results/results.html?channel=UCxxxxxxxxxxxxxxxxxxxxxx&period=1m&max=50`);
  check("ext results with a key: list sorted by views (fixture API)", await waitFor("document.querySelectorAll('#video-list > li').length === 2") && await ev("/Video B/.test(document.querySelector('#video-list > li').textContent)"));
  check("ext results: 'Developed with YouTube' logo shown and linked to the channel on YouTube",
    await ev("(() => { const a = document.getElementById('yt-attribution'); const img = a.querySelector('img'); return !a.hidden && a.href === 'https://www.youtube.com/channel/UCxxxxxxxxxxxxxxxxxxxxxx' && img.alt === 'Developed with YouTube' && img.complete && img.naturalWidth > 0; })()"));
  await ev("document.querySelector('.toast')?.replaceChildren(), document.getElementById('csv-btn').click(), true");
  let csvText = "";
  for (let i = 0; i < 40 && !csvText; i++) { await sleep(250); const f = await csvFiles(); if (f.length) csvText = await readFile(join(DOWNLOADS, f[0]), "utf8").catch(() => ""); }
  const csvLines = csvText.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  check("ext results: CSV export writes a BOM, a header and the two shown videos (views first)",
    csvText.startsWith("\uFEFF") && csvLines.length === 3 && /Video B/.test(csvLines[1]) && /Video A/.test(csvLines[2]), JSON.stringify(csvLines.slice(0, 3)).slice(0, 160));
  // A reload that has not answered yet must not leave the earlier results usable
  globalThis.holdApi = true;
  await ev("document.getElementById('refresh-btn').click(), true");
  await waitFor("!document.getElementById('loading').hidden");
  check("ext results: while a reload is pending, copy and CSV export refuse", await exportRefused());
  await ev("(() => { const sel = document.getElementById('sort-select'); sel.value = sel.options[2].value; sel.dispatchEvent(new Event('change')); return true; })()");
  check("ext results: changing the sort while a reload is pending does not show the earlier results",
    await ev("document.getElementById('video-list').hidden && document.querySelectorAll('#video-list > li').length === 0"));
  globalThis.holdApi = false; globalThis.releaseApi();
  check("ext results: the pending reload then shows its own results", await waitFor("document.querySelectorAll('#video-list > li').length === 2 && !document.getElementById('video-list').hidden"));
  globalThis.failApi = true;
  await ev("document.getElementById('refresh-btn').click(), true");
  check("ext results: a failed reload hides the earlier results and the channel link",
    await waitFor("!document.getElementById('error').hidden && /クォータ/.test(document.getElementById('error').textContent) && document.getElementById('video-list').hidden && document.querySelectorAll('#video-list > li').length === 0 && document.getElementById('yt-attribution').hidden"));
  check("ext results: after a failed reload, copy and CSV export refuse", await exportRefused());
  await ev("(() => { const sel = document.getElementById('sort-select'); sel.value = sel.options[1].value; sel.dispatchEvent(new Event('change')); return true; })()");
  check("ext results: changing the sort after a failed reload keeps the error", await ev("!document.getElementById('error').hidden && document.getElementById('video-list').hidden"));
  globalThis.failApi = false;
  await go(`${E}/results/results.html?channel=UCxxxxxxxxxxxxxxxxxxxxxx&period=1m&max=50`);
  await waitFor("document.querySelectorAll('#video-list > li').length === 2");
  check("ext results: an open results page clears results older than 24 hours and refuses export",
    await ev("(() => { const real = Date.now; Date.now = () => real() + 25 * 3600e3; document.dispatchEvent(new Event('visibilitychange')); const a = document.getElementById('yt-attribution'); const ok = !document.getElementById('error').hidden && /24 時間が過ぎた/.test(document.getElementById('error').textContent) && document.querySelectorAll('#video-list > li').length === 0 && a.hidden && getComputedStyle(a).display === 'none' && a.href === 'https://www.youtube.com/' && !/Test Channel/.test(document.querySelector('header').textContent) && document.getElementById('header-meta').textContent === ''; const sel = document.getElementById('sort-select'); sel.value = sel.options[sel.options.length - 1].value; sel.dispatchEvent(new Event('change')); const still = !document.getElementById('error').hidden && document.querySelectorAll('#video-list > li').length === 0; Date.now = real; return ok && still; })()"));
  check("ext results: after expiry, copy and CSV export refuse", await exportRefused());
  await go(`${E}/results/results.html?channel=UCxxxxxxxxxxxxxxxxxxxxxx&period=1m&max=50`);
  await waitFor("document.querySelectorAll('#video-list > li').length === 2");
  check("ext results: the cached result is in chrome.storage.session only", await ev("Promise.all([chrome.storage.session.get(null), chrome.storage.local.get(null)]).then(([s, l]) => Object.keys(s).some(k => k.startsWith('cache:')) && !Object.keys(l).some(k => k.startsWith('cache:')))"));
  check("ext legacy persistent cache removed by purgeLegacy (same call as the startup hook)", await ev("import('/lib/cache.js').then(m => m.purgeLegacy()).then(() => chrome.storage.local.get(null)).then(o => !('cache:legacy:1m:50' in o) && !('__cache_index__' in o) && o.apiKeyProbe === 1)"));
  check("ext: cache entries go to chrome.storage.session, not local", await ev("import('/lib/cache.js').then(m => m.set('cache:t:1m:50', {v: 1})).then(() => Promise.all([chrome.storage.session.get('cache:t:1m:50'), chrome.storage.local.get('cache:t:1m:50')])).then(([s, l]) => Boolean(s['cache:t:1m:50']) && !l['cache:t:1m:50'])"));
  await go(`${E}/options/options.html`);
  check("ext options: legal links", await ev(legalCount) >= 3);
  // PWA
  const W = `http://127.0.0.1:${port}/app`;
  const pwaCallsAtStart = apiCallCount();
  await go(`${W}/popup/popup.html`);
  await ev("localStorage.setItem('cache:legacy:1m:50', JSON.stringify({timestamp: 1})); localStorage.setItem('__cache_index__', JSON.stringify([{key: 'cache:legacy:1m:50', timestamp: 1}])); localStorage.setItem('apiKey', JSON.stringify('AIzaFAKEKEYFORTESTS000000000000000000')); true");
  await go(`${W}/results/results.html?channel=UCxxxxxxxxxxxxxxxxxxxxxx&period=1m&max=50`);
  check("PWA results before consent, with a saved key: refused with the consent message", await waitFor("!document.getElementById('error').hidden && /同意が必要/.test(document.getElementById('error').textContent)"));
  await go(`${W}/popup/popup.html`);
  check("PWA popup: consent shown first", await waitFor("!document.getElementById('consent').hidden && document.getElementById('app-form').hidden"));
  check("PWA popup: legacy localStorage cache removed on open", await waitFor("localStorage.getItem('cache:legacy:1m:50') === null && localStorage.getItem('__cache_index__') === null"));
  check("PWA popup: legal links", await ev(legalCount) >= 3);
  await go(`${W}/options/options.html`);
  check("PWA options before consent: consent shown, key settings hidden", await waitFor("!document.getElementById('consent').hidden && document.getElementById('settings').hidden"));
  await ev("localStorage.setItem('apiKey', JSON.stringify('AIzaOLDPWAKEY00000000000000000000000')), true");
  await ev("(() => { window.__realLS = Object.getOwnPropertyDescriptor(window, 'localStorage') || Object.getOwnPropertyDescriptor(Window.prototype, 'localStorage'); Object.defineProperty(window, 'localStorage', {configurable: true, get() { throw new DOMException('blocked', 'SecurityError'); }}); document.getElementById('consent-delete-btn').click(); return true; })()");
  check("PWA options: with site data blocked, deletion reports failure instead of success", await waitFor("/アクセスを止めている/.test(document.getElementById('consent-status').textContent)"), await ev("document.getElementById('consent-status').textContent"));
  check("PWA options: after access returns, the key is still there (nothing was claimed deleted)", await ev("(() => { Object.defineProperty(window, 'localStorage', window.__realLS); return JSON.parse(localStorage.getItem('apiKey')) === 'AIzaOLDPWAKEY00000000000000000000000'; })()"));
  await ev("document.getElementById('consent-delete-btn').click(), true");
  check("PWA options: with access, the saved key is deleted before consent", await waitFor("localStorage.getItem('apiKey') === null && /削除しました/.test(document.getElementById('consent-status').textContent)"));
  await go(`${W}/popup/popup.html`);
  await ev("document.getElementById('consent-btn').click(), true");
  check("PWA popup: agreeing shows the form; consent kept in localStorage", await waitFor(`!document.getElementById('app-form').hidden && JSON.parse(localStorage.getItem('consent') || '{}').version === '${CONSENT_VERSION}'`));
  await go(`${W}/results/results.html?channel=UCxxxxxxxxxxxxxxxxxxxxxx&period=1m&max=50`);
  check("PWA results after consent without an API key: asks for the key", await waitFor("!document.getElementById('error').hidden && /API キーが未設定/.test(document.getElementById('error').textContent)"));
  check("PWA: no API request before consent or without a key", apiCallCount() === pwaCallsAtStart, `${apiCallCount() - pwaCallsAtStart} calls`);
  check("PWA: cache stays in page memory (not sessionStorage, not localStorage)", await ev("import('/app/lib/cache.js').then(m => m.set('cache:p:1m:50', {v: 1}).then(() => m.get('cache:p:1m:50'))).then(e => e?.v === 1 && sessionStorage.getItem('cache:p:1m:50') === null && localStorage.getItem('cache:p:1m:50') === null)"));
  await ev("localStorage.setItem('apiKey', JSON.stringify('AIzaFAKEKEYFORTESTS000000000000000000')), true");
  await sleep(1500);
  await go(`${W}/results/results.html?channel=UCxxxxxxxxxxxxxxxxxxxxxx&period=1m&max=50`);
  check("PWA results with a key: list and linked 'Developed with YouTube' logo", await waitFor("document.querySelectorAll('#video-list > li').length === 2") && await ev("(() => { const a = document.getElementById('yt-attribution'); return !a.hidden && a.href === 'https://www.youtube.com/channel/UCxxxxxxxxxxxxxxxxxxxxxx'; })()"));
  check("PWA: no cache data in sessionStorage or localStorage after a search", await ev("![...Array(sessionStorage.length).keys()].some(i => sessionStorage.key(i).startsWith('cache:')) && ![...Array(localStorage.length).keys()].some(i => localStorage.key(i).startsWith('cache:'))"));
  check("PWA service worker: no query-bearing request stored in Cache Storage", await ev("caches.keys().then(ks => Promise.all(ks.map(k => caches.open(k).then(c => c.keys())))).then(all => all.flat().length > 0 && !all.flat().some(r => new URL(r.url).search))"),
    await ev("caches.keys().then(ks => Promise.all(ks.map(k => caches.open(k).then(c => c.keys())))).then(all => all.flat().length + ' entries')"));
} catch (e) { check("journey completed", false, e.message); }
check("only the one allowed CSV export was written", (await csvFiles()).length === 1, (await csvFiles()).join(", "));
check("no page exceptions", errors.length === 0, errors.slice(0, 2).join(" | "));
check("API calls only after consent and with a key (fixture-served)", (globalThis.apiCalls || []).filter(u => u.includes("googleapis")).length >= 2, `${(globalThis.apiCalls || []).filter(u => u.includes("googleapis")).length} calls`);
try { await send("Browser.close"); } catch {}
chrome.kill(); http.kill(); await rm(profile, {recursive: true, force: true, maxRetries: 5}); await rm(DOCS, {recursive: true, force: true}); await rm(DOWNLOADS, {recursive: true, force: true});
console.log(`E2E ${results.every(Boolean) ? "PASS" : "FAIL"} ${results.filter(Boolean).length}/${results.length}`);
process.exit(results.every(Boolean) ? 0 : 1);
