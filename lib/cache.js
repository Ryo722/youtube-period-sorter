// 検索結果のキャッシュ層 (拡張: chrome.storage.session / Web: ページのメモリ)
//
// 設計上のポイント:
//   - 保存先は lib/platform/storage.js の sessionStore。ディスクには書かない (拡張はブラウザのセッションの間、
//     PWA はページのメモリの間だけ持つ)。
//     YouTube API Services Developer Policies は API データの保存を最大 30 日に限るため。
//   - キャッシュ列挙は "インデックスキー" (__cache_index__) に集約。
//   - キー: cache:{encodeURIComponent(channelInput, max 200 chars)}:{period}:{maxResults}
//     channelInput をエスケープすることで、`:` 等の特殊文字によるキー衝突や
//     極端に長い入力によるストレージ圧迫を防ぐ。
//   - TTL: 24 時間 (一律)。get / set / purgeExpired のたびに、期限切れのエントリをすべて削除する。
//     拡張では service worker が 1 時間ごとにも削除する。
//   - 上限: MAX_ENTRIES エントリ。超過したら最古から削除 (LRU 風)
//   - 旧版 (1.0.0) は chrome.storage.local / localStorage に保存していた。purgeLegacy() がそれを消す。

import { sessionStore, storage, persistentKeysWithPrefix, removePersistent } from "./platform/storage.js";

const PREFIX = "cache:";
const INDEX_KEY = "__cache_index__"; // [{ key, timestamp }, ...]
const TTL_MS = 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 30;
const MAX_CHANNEL_INPUT_LEN = 200;

export const TTL = TTL_MS;

export function buildKey({ channelInput, period, maxResults }) {
  const raw = String(channelInput ?? "").slice(0, MAX_CHANNEL_INPUT_LEN);
  const safeInput = encodeURIComponent(raw);
  return `${PREFIX}${safeInput}:${period}:${maxResults}`;
}

async function getIndex() {
  const stored = await sessionStore.get(INDEX_KEY);
  const idx = stored[INDEX_KEY];
  return Array.isArray(idx) ? idx : [];
}

async function setIndex(index) {
  await sessionStore.set({ [INDEX_KEY]: index });
}

const isExpired = (entry, now) => now - (entry?.timestamp || 0) > TTL_MS;

// 読み書きを直列化するキュー。service worker は同一インスタンスで並行メッセージを処理するため、
// ロックを取らずに index を書き換えると後勝ち上書きで孤立エントリが残る。get もこのキューに入れ、
// 期限切れの削除が新しい書き込みを消さないようにする。
let _queue = Promise.resolve();
function enqueue(fn) {
  const next = _queue.then(fn, fn);
  // チェーン途中の reject でキューが詰まらないよう吸収
  _queue = next.catch(() => {});
  return next;
}

// TTL 内ならエントリを返す。期限切れなら null。呼ぶたびに期限切れのエントリをすべて削除する
export function get(key) {
  return enqueue(async () => {
    await _purgeImpl();
    const stored = await sessionStore.get(key);
    const entry = stored[key];
    if (!entry) return null;
    if (isExpired(entry, Date.now())) {
      // インデックスに載っていないエントリ
      await sessionStore.remove(key);
      return null;
    }
    return entry;
  });
}

// timestamp を付与して保存。期限切れと、容量超過の最古を削除
export function set(key, data) {
  return enqueue(() => _setImpl(key, data));
}

async function _setImpl(key, data) {
  await _purgeImpl();
  const index = (await getIndex()).filter((e) => e?.key && e.key !== key);
  const now = Date.now();
  index.push({ key, timestamp: now });
  const entry = { ...data, timestamp: now };
  // 新しいエントリを一覧に載せてから、上限を超えた最古を消す。データを消せてから一覧から外すので、
  // 削除に失敗しても一覧に残り、次の書き込みでまた消す。
  await sessionStore.set({ [key]: entry, [INDEX_KEY]: index });
  const overflow = index.slice(0, Math.max(0, index.length - MAX_ENTRIES)).map((e) => e.key);
  if (overflow.length) {
    await sessionStore.remove(overflow);
    await setIndex(index.slice(overflow.length));
  }
  return entry;
}

// 期限切れ (TTL 超過) のエントリをすべて削除し、削除した件数を返す
export function purgeExpired() {
  return enqueue(() => _purgeImpl());
}

async function _purgeImpl() {
  const index = await getIndex();
  const now = Date.now();
  const keep = index.filter((e) => e?.key && !isExpired(e, now));
  if (keep.length === index.length) return 0;
  const expired = index.filter((e) => !keep.includes(e)).map((e) => e?.key).filter(Boolean);
  // 先にデータを消し、成功してからインデックスを更新する (失敗したら次回また消す)
  if (expired.length) await sessionStore.remove(expired);
  await setIndex(keep);
  return expired.length;
}

// 旧版が永続ストレージ (chrome.storage.local / localStorage) に残したキャッシュをすべて消す
export function purgeLegacy() {
  return enqueue(async () => {
    const keys = await persistentKeysWithPrefix(PREFIX);
    const legacyIndex = await storage.get(INDEX_KEY);
    if (INDEX_KEY in legacyIndex) keys.push(INDEX_KEY);
    await removePersistent(keys);
    return keys.length;
  });
}

export function clear() {
  return enqueue(async () => {
    const index = await getIndex();
    const keys = index.map((e) => e.key).filter(Boolean);
    if (keys.length) await sessionStore.remove(keys);
    await sessionStore.remove(INDEX_KEY);
    return keys.length;
  }).then(async (removed) => removed + (await purgeLegacy()));
}

export async function stats() {
  const index = await getIndex();
  return { count: index.length, max: MAX_ENTRIES };
}
