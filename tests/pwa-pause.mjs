// Headless Chrome test of the PWA pause: a copy of the old PWA installed from docs/ at OLD_COMMIT must, once the
// site serves the current docs/, drop its own caches and service worker and show the pause notice, while another
// app on the same origin keeps its service worker and cache.
// Usage: node tests/pwa-pause.mjs   (needs git, python3 and Google Chrome; set CHROME outside macOS)
import {spawn, spawnSync} from "node:child_process";
import {cp, mkdir, mkdtemp, rm, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const REPO = resolve(join(dirname(fileURLToPath(import.meta.url)), ".."));
const OLD_COMMIT = "51dccd3"; // last commit that served the working PWA from docs/app
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = []; const check = (n, ok, d = "") => { results.push(ok); console.log(`${ok ? "PASS" : "FAIL"} ${n}${d ? " — " + d : ""}`); };

const site = await mkdtemp(join(tmpdir(), "pwa-site-"));
const root = join(site, "youtube-period-sorter");
const old = spawnSync("sh", ["-c", `git -C "$1" archive ${OLD_COMMIT} docs | tar -x -C "$2"`, "sh", REPO, site], {encoding: "utf8"});
if (old.status !== 0) { console.error(old.stderr); process.exit(1); }
await cp(join(site, "docs"), root, {recursive: true});
await rm(join(site, "docs"), {recursive: true, force: true});
// Another app on the same origin, with its own service worker and cache.
await mkdir(join(site, "other-app"));
await writeFile(join(site, "other-app", "index.html"), "<!doctype html><title>other</title><p>other app</p>");
await writeFile(join(site, "other-app", "sw.js"), "self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));");

const port = 8800 + Math.floor(Math.random() * 90);
const http = spawn("python3", ["-u", "-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", site], {stdio: "ignore"});
for (let i = 0; i < 40; i++) { await sleep(150); try { await fetch(`http://127.0.0.1:${port}/`); break; } catch {} }
const profile = await mkdtemp(join(tmpdir(), "pwa-pause-"));
const dbg = 9700 + Math.floor(Math.random() * 90);
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${dbg}`, `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--no-proxy-server", "about:blank"], {stdio: "ignore"});
let page; for (let i = 0; i < 60 && !page; i++) { await sleep(200); try { page = (await (await fetch(`http://127.0.0.1:${dbg}/json/list`)).json()).find(t => t.type === "page"); } catch {} }
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener("open", r, {once: true}));
let seq = 0; const pend = new Map();
ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(Error(m.error.message)) : p.res(m.result); } });
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pend.set(id, {res, rej}); ws.send(JSON.stringify({id, method, params})); });
const ev = async e => { const r = await send("Runtime.evaluate", {expression: e, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw Error(r.exceptionDetails.text); return r.result.value; };
const waitFor = async (e, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await ev(e)) return true; } catch {} await sleep(200); } return false; };
const ORIGIN = `http://127.0.0.1:${port}`;
const BASE = `${ORIGIN}/youtube-period-sorter/app`;
const sorterRegs = `navigator.serviceWorker.getRegistrations().then(rs => rs.filter(r => r.scope.startsWith('${BASE}/')))`;
const otherReg = `navigator.serviceWorker.getRegistrations().then(rs => rs.some(r => r.scope === '${ORIGIN}/other-app/' && r.active))`;
try {
  await send("Page.enable"); await send("Runtime.enable");
  await send("Page.navigate", {url: `${BASE}/popup/popup.html`});
  check("old PWA: service worker installed and assets cached", await waitFor(`${sorterRegs}.then(rs => rs.length === 1 && rs[0].active).then(ok => ok && caches.keys().then(ks => ks.some(k => k.startsWith('yt-period-sorter-'))))`));
  await send("Page.navigate", {url: `${ORIGIN}/other-app/index.html`});
  await waitFor("document.readyState === 'complete'");
  await ev("navigator.serviceWorker.register('/other-app/sw.js', {scope: '/other-app/'}).then(() => caches.open('other-app-v1')).then(c => c.put('/other-app/data', new Response('kept'))).then(() => true)");
  check("another app on the same origin: service worker and cache set up", await waitFor(`${otherReg}.then(ok => ok && caches.has('other-app-v1'))`));
  await rm(root, {recursive: true, force: true});
  await cp(join(REPO, "docs"), root, {recursive: true});
  await send("Page.navigate", {url: `${BASE}/popup/popup.html`});
  await sleep(500);
  // Browsers check for a new worker on navigation, but Chrome may defer that check. While the old registration is
  // still there, each poll asks for the check, so the test does not depend on the browser's scheduling.
  // What is tested is what the new worker does once it runs.
  check("after the update: the sorter's caches and service worker are gone", await waitFor(`${sorterRegs}.then(rs => { rs.forEach(r => r.update().catch(() => {})); return rs.length === 0; }).then(ok => ok && caches.keys().then(ks => !ks.some(k => k.startsWith('yt-period-sorter-'))))`, 30000));
  await send("Page.navigate", {url: `${BASE}/popup/popup.html`});
  check("the old entry page now shows the pause notice", await waitFor("/スマホ版の公開を停止しました/.test(document.body.textContent) && /サイトデータを削除/.test(document.body.textContent)"));
  await send("Page.navigate", {url: `${BASE}/`});
  check("the app root shows the pause notice", await waitFor("/スマホ版の公開を停止しました/.test(document.body.textContent)"));
  check("the other app keeps its service worker and cache", await waitFor(`${otherReg}.then(ok => ok && caches.open('other-app-v1').then(c => c.match('/other-app/data')).then(r => r && r.text()).then(t => t === 'kept'))`));
} catch (e) { check("journey", false, e.message); }
if (!results.every(Boolean)) { // state for diagnosis
  console.log("registrations:", JSON.stringify(await ev("navigator.serviceWorker.getRegistrations().then(rs => rs.map(r => ({scope: r.scope, active: r.active && r.active.state, installing: r.installing && r.installing.state, waiting: r.waiting && r.waiting.state})))").catch(e => e.message)));
  console.log("caches:", JSON.stringify(await ev("caches.keys()").catch(e => e.message)), "page:", await ev("location.href").catch(e => e.message));
}
try { await send("Browser.close"); } catch {}
chrome.kill(); http.kill(); await rm(profile, {recursive: true, force: true, maxRetries: 5}); await rm(site, {recursive: true, force: true});
console.log(`PAUSE ${results.every(Boolean) ? "PASS" : "FAIL"} ${results.filter(Boolean).length}/${results.length}`);
process.exit(results.every(Boolean) ? 0 : 1);
