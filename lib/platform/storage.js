// chrome.storage.local 互換のキー/値ストレージ抽象化レイヤ
//
// セマンティクス:
//   - get(string|string[])  → 該当キーのみを含む object。未設定キーは欠落 (undefined ではなく key 自体無し)
//   - set(object)            → 複数キーを一括書き込み
//   - remove(string|string[]) → 削除
//
// 拡張モード: chrome.storage.local をそのまま委譲 (既存挙動を完全維持)。
//
// Web モード: localStorage を JSON シリアライズして使用。
//   - iOS Safari プライベートブラウジングや QuotaExceededError など
//     localStorage が例外を投げる経路に備えて in-memory Map にフォールバックする。
//   - 一度フォールバックすると以降は Map のみで動作 (永続化はされない)。
//     セッション内では機能を維持し、ユーザーに「storage が壊れた」状態を見せない。

import { isExtension } from "./env.js";

const memoryFallback = new Map();
let useMemory = false;

function tryMigrateLocalStorageToMemory() {
  // フォールバック発火時、既に localStorage に書き込まれていたデータをメモリ側に救出する。
  // 失敗してもメモリ側で続行できるように例外は握りつぶす。
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k == null) continue;
      try {
        const raw = localStorage.getItem(k);
        if (raw == null) continue;
        memoryFallback.set(k, JSON.parse(raw));
      } catch {
        // JSON.parse 失敗時は当該キーをスキップ (旧形式や破損データ)
      }
    }
  } catch {
    // localStorage 自体にアクセスできない環境ではそのまま空メモリで開始
  }
}

function readWeb(key) {
  if (useMemory) {
    return memoryFallback.has(key) ? memoryFallback.get(key) : undefined;
  }
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return undefined;
    try {
      return JSON.parse(raw);
    } catch {
      // 値が JSON ではない (旧データ等) → 文字列のまま返す
      return raw;
    }
  } catch {
    useMemory = true;
    tryMigrateLocalStorageToMemory();
    return memoryFallback.has(key) ? memoryFallback.get(key) : undefined;
  }
}

function writeWeb(key, value) {
  if (useMemory) {
    memoryFallback.set(key, value);
    return;
  }
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // QuotaExceededError / SecurityError 等 → メモリへ退避してから書く
    useMemory = true;
    tryMigrateLocalStorageToMemory();
    memoryFallback.set(key, value);
  }
}

function removeWeb(key) {
  if (useMemory) {
    memoryFallback.delete(key);
    return;
  }
  try {
    localStorage.removeItem(key);
  } catch {
    useMemory = true;
    tryMigrateLocalStorageToMemory();
    memoryFallback.delete(key);
  }
}

export const storage = {
  async get(keyOrKeys) {
    if (isExtension()) {
      return await chrome.storage.local.get(keyOrKeys);
    }
    const keys = Array.isArray(keyOrKeys) ? keyOrKeys : [keyOrKeys];
    const result = {};
    for (const k of keys) {
      const v = readWeb(k);
      if (v !== undefined) result[k] = v;
    }
    return result;
  },

  async set(obj) {
    if (isExtension()) {
      return await chrome.storage.local.set(obj);
    }
    for (const [k, v] of Object.entries(obj)) {
      writeWeb(k, v);
    }
  },

  async remove(keyOrKeys) {
    if (isExtension()) {
      return await chrome.storage.local.remove(keyOrKeys);
    }
    const keys = Array.isArray(keyOrKeys) ? keyOrKeys : [keyOrKeys];
    for (const k of keys) {
      removeWeb(k);
    }
  },
};

// --- セッション限定ストレージ (キャッシュ用) -------------------------------------------
//
// YouTube API Services Developer Policies は API データの保存を最大 30 日に限る。検索結果のキャッシュは
// ディスクに残さない:
//   - 拡張: chrome.storage.session (メモリのみ。ブラウザの再起動と拡張の更新で消える)
//   - Web (PWA): ページのメモリ (Map) のみ。sessionStorage はセッションの復元でディスクから戻ることがあるため使わない。
//     ページを移ると消える。
// get / set / remove の意味は storage と同じ。

const sessionMemory = new Map();

export const sessionStore = {
  async get(keyOrKeys) {
    if (isExtension()) {
      return await chrome.storage.session.get(keyOrKeys);
    }
    const keys = Array.isArray(keyOrKeys) ? keyOrKeys : [keyOrKeys];
    const result = {};
    for (const k of keys) {
      if (sessionMemory.has(k)) result[k] = structuredClone(sessionMemory.get(k));
    }
    return result;
  },

  async set(obj) {
    if (isExtension()) {
      return await chrome.storage.session.set(obj);
    }
    for (const [k, v] of Object.entries(obj)) {
      sessionMemory.set(k, structuredClone(v));
    }
  },

  async remove(keyOrKeys) {
    if (isExtension()) {
      return await chrome.storage.session.remove(keyOrKeys);
    }
    for (const k of Array.isArray(keyOrKeys) ? keyOrKeys : [keyOrKeys]) {
      sessionMemory.delete(k);
    }
  },
};

// 永続ストレージに残っている、名前が prefix で始まるキーの一覧 (旧版のキャッシュの掃除用)。
// 値は読み込まない。
export async function persistentKeysWithPrefix(prefix) {
  if (isExtension()) {
    const keys = chrome.storage.local.getKeys
      ? await chrome.storage.local.getKeys()
      : Object.keys(await chrome.storage.local.get(null));
    return keys.filter((k) => k.startsWith(prefix));
  }
  // localStorage に触れない (サイトのデータがブロックされているなど) ときは例外のまま返す。
  // 「消すものはない」と扱うと、残っている旧データを消したと誤って報告してしまうため。
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k != null && k.startsWith(prefix)) keys.push(k);
  }
  for (const k of memoryFallback.keys()) {
    if (k.startsWith(prefix) && !keys.includes(k)) keys.push(k);
  }
  return keys;
}

// 永続ストレージからキーを消す。消せなかったら例外を投げる (storage.remove と違い、メモリへの退避で成功に見せない)。
export async function removePersistent(keys) {
  if (!keys.length) return;
  if (isExtension()) {
    await chrome.storage.local.remove(keys);
    return;
  }
  for (const k of keys) {
    memoryFallback.delete(k);
    localStorage.removeItem(k);
  }
}

// 永続ストレージに触れるかを確かめる。触れなければ例外を投げる (削除の結果を正しく伝えるため)。
export function ensurePersistentAccess() {
  if (isExtension()) return;
  try {
    localStorage.getItem("__access_probe__");
  } catch {
    throw new Error("ブラウザがこのサイトのデータへのアクセスを止めているため、保存済みのデータを確認・削除できません");
  }
}
