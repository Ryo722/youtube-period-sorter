// 利用規約とプライバシーポリシーへの同意 (YouTube API Services Developer Policies III.A)
//
// API クライアントは、YouTube 利用規約へのリンクを示し、自身の利用規約で「使うと YouTube 利用規約に
// 拘束されることに同意する」と定め、機能を使う前にプライバシーポリシーへの同意を求める必要がある。
// 同意は popup (拡張・PWA の入口) で取り、API を呼ぶ入口 (backend / options のテスト) でも確かめる。
// 規約やポリシーを改めたら CONSENT_VERSION を上げ、もう一度同意を求める。

import { storage } from "./platform/storage.js";

export const CONSENT_VERSION = "2026-12-07.2";

export async function hasConsent() {
  const { consent } = await storage.get("consent");
  return consent?.version === CONSENT_VERSION;
}

export async function giveConsent() {
  await storage.set({ consent: { version: CONSENT_VERSION, acceptedAt: new Date().toISOString() } });
}
