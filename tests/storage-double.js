// Test double for lib/platform/storage.js: in-memory maps with injectable delete failures. Used by tests/run-unit.mjs.
export const local = new Map(), session = new Map();
export const failures = { sessionRemove: 0, localRemove: 0 };
const mk = (m, failKey) => ({
  async get(keys) { const ks = Array.isArray(keys) ? keys : [keys]; const o = {}; for (const k of ks) if (m.has(k)) o[k] = structuredClone(m.get(k)); return o; },
  async set(obj) { for (const [k, v] of Object.entries(obj)) m.set(k, structuredClone(v)); },
  async remove(keys) { if (failKey && failures[failKey] > 0) { failures[failKey]--; throw new Error("remove failed"); } for (const k of Array.isArray(keys) ? keys : [keys]) m.delete(k); },
});
export const storage = mk(local);
export const sessionStore = mk(session, "sessionRemove");
export async function persistentKeysWithPrefix(p) { return [...local.keys()].filter(k => k.startsWith(p)); }
export async function removePersistent(keys) { if (failures.localRemove > 0) { failures.localRemove--; throw new Error("local remove failed"); } for (const k of keys) local.delete(k); }
export function ensurePersistentAccess() {}
