# Chrome Web Store 掲載用テキスト

> Web Store の Developer Dashboard で登録時にコピペで使えるドラフト。
>
> 現状 (2026-12-07): 既存のアイテム `gcoblkekjbplafeafmdgcghlcnenfdfp` (1.0.0) の掲載は表示されない。ストアの更新サーバーは `_policy_violation="true"` を返す。違反の理由は未確認。再提出は、下の「掲載停止の調べ方」で理由を確かめ、YouTube API サービスから利用者のキーで動く形 (開発者ポリシー III.D) についての回答を受け取り、所有者が承認してからにする。

---

## 拡張機能名 (Name) — 最大 75 文字

```
期間別人気動画ソーター
```

英語名 (任意):
```
Period-based Popular Video Sorter
```

> YouTube のブランドガイドラインにより、名前に「YouTube」や「YT」を入れない。説明文で「YouTube 向け」と書くのは構わない。

## 概要 (Summary) — 最大 132 文字

日本語:
```
YouTube チャンネルの動画を「期間 × 再生回数」で絞り込み、人気順に並べて表示する拡張機能。期間 (24h〜全期間)・件数 (最大 100)・並び順を自由に切り替えできます。
```

English:
```
Sort YouTube channel videos by views, likes, or comments — within a preset time range (24h to all time). View up to 100 results per channel.
```

## 詳細説明 (Description)

### 日本語

```
YouTube の公式 UI には「特定の期間」かつ「人気順」で動画を絞り込む機能がありません。
本拡張機能はこの空白を埋めるシンプルなツールです。

【主な機能】
■ 期間プリセット
  過去 24 時間 / 1 週間 / 1 か月 / 3 か月 / 6 か月 / 1 年 / 全期間
■ 並び順切替
  再生回数 / 高評価 / コメント数 / 投稿日 (新しい順)
■ 件数選択
  最大 100 件まで
■ キャッシュ
  同じ条件の結果がキャッシュに残っている間 (ブラウザを開いている間で、取得から 24 時間まで) は、再検索で API の利用枠を使いません
■ エクスポート
  CSV ダウンロード / TSV クリップボードコピー (Google スプレッドシートに直接貼付可)

【使い方】
1. YouTube のチャンネルページ (例: youtube.com/@xxx) を開く
2. 拡張アイコンをクリック → 期間と件数を選択 → 「人気順で表示」
3. 新規タブに結果が表示されます

【API キーが必要です】
本拡張機能は Google 公式の YouTube Data API v3 を利用するため、ユーザーご自身で API キーを発行していただく必要があります。
無料の既定枠 (検索は 1 日 100 回、そのほかは 1 日 10,000 ユニット) があり、通常利用なら十分にカバーできます。
取得手順は拡張機能のオプション画面に記載しています。

【プライバシー】
- 無料です。広告、解析、トラッキングはありません
- API キー、設定、同意の記録はお使いのブラウザ内に保存します。検索結果はブラウザを開いている間だけ保持し、取得から 24 時間を過ぎたものは使わずに、次の読み書きか 1 時間ごとの削除で消します
- 書き出した CSV ファイルとコピーした内容の保存先と扱いは、利用者が決めます
- 本拡張機能の開発者にはデータが一切送信されません
- 通信先は Google が提供する YouTube Data API v3 (https://www.googleapis.com/youtube/v3/) と、サムネイル画像を表示するための YouTube の画像サーバーです。API にはご自身が発行した API キーで認証します
- 詳細: https://ryo722.github.io/youtube-period-sorter/PRIVACY

【ソースコード】
本拡張機能は MIT ライセンスのオープンソースです。
リポジトリ: https://github.com/Ryo722/youtube-period-sorter
```

### English

```
YouTube's native UI doesn't let you filter a channel's videos by "popularity within a chosen time range". This extension fills that gap.

[Features]
- Period presets: 24h / 1w / 1m / 3m / 6m / 1y / all time
- Sort by: views / likes / comments / publish date
- Up to 100 results per query
- Session-only cache (up to 24 hours): repeating the same search while it is cached uses no API quota
- Export to CSV / copy as TSV for spreadsheets

[How to use]
1. Open a YouTube channel page (e.g. youtube.com/@xxx)
2. Click the extension icon, choose a period and count, hit "Show by popularity"
3. Results open in a new tab

[API key required]
This extension uses the official YouTube Data API v3, so you need to issue your own API key. The free default quota (100 searches/day plus 10,000 units/day for other calls) is sufficient for typical use. Setup steps are in the options page.

[Privacy]
- Free, with no ads, analytics or tracking
- The API key, settings and agreement record are stored in your browser. Search results are kept only while the browser is open; results older than 24 hours are no longer used and are deleted at the next read or write or the hourly cleanup
- You decide where exported CSV files and copied results go and how they are used
- Nothing is sent to the developer of this extension
- It connects only to Google's YouTube Data API v3 (https://www.googleapis.com/youtube/v3/), authenticated with your own API key, and to YouTube image servers for thumbnails
- Details: https://ryo722.github.io/youtube-period-sorter/PRIVACY

[Open source]
MIT licensed. Source: https://github.com/Ryo722/youtube-period-sorter
```

## カテゴリ (Category)
推奨: **生産性向上 (Productivity)**

## 言語 (Languages)
- 日本語 (Primary)
- 英語 (Secondary, 任意)

---

## 「単一目的」の説明 (Single Purpose Description)
> Web Store 審査で求められる項目。短く明確に。

日本語:
```
YouTube のチャンネル動画を、ユーザー指定の期間内で再生回数等の指標により並び替えて表示する。
```

English:
```
Sort and display videos of a specified YouTube channel by metrics such as view count, within a user-specified time range.
```

---

## 権限の正当化 (Permission Justification)
> Web Store の権限ごとに「なぜ必要か」を1〜2文で記入する欄がある。

| 権限 | 正当化文 (日本語) | Justification (English) |
|---|---|---|
| `storage` | API キー (ユーザーが発行) と設定をブラウザ内に保存し、検索結果のキャッシュをブラウザのセッションの間だけ保持するために必要です。 | Required to store the user-issued API key and settings in the browser, and to keep cached results only for the browser session. |
| `alarms` | 拡張の画面を閉じている間も、24 時間を過ぎた検索結果のキャッシュを 1 時間ごとに削除するために必要です (YouTube API のデータ保存期間の制限を守るため)。 | Required to delete cached results older than 24 hours every hour, even while the extension's pages are closed, to keep within YouTube API data-retention limits. |
| `activeTab` | ユーザーが拡張アイコンをクリックした際、開いている YouTube チャンネルページの URL を読み取り、チャンネル名を自動入力するために必要です。 | Required to read the URL of the active YouTube channel tab the moment the user clicks the extension icon, in order to auto-fill the channel name. |
| `Host permission: https://www.googleapis.com/youtube/v3/*` | YouTube Data API v3 にチャンネル・動画情報のリクエストを送信するために必要です。 | Required to send requests for channel and video information to the YouTube Data API v3. |

「リモートコード (Remote Code)」の使用: **なし** (No)
本拡張機能は外部スクリプトを動的に読み込みません。

---

## データの使用 (Privacy practices の「データの使用」欄)

開発者のサーバーはなく、開発者は何も受け取らない。ただし、次の情報は機能のためにブラウザから Google と YouTube に送られる。審査で「収集」に当たると判断されうるので、該当する区分を申告しておくのが安全 (最終的な選択は所有者がダッシュボードで行う)。

| 区分 (ダッシュボードの項目) | 扱う情報 | 送り先と目的 |
|---|---|---|
| 認証情報 (Authentication information) | ユーザーが発行した API キー | YouTube Data API へのリクエストの認証。ブラウザ内に保存し、Google にだけ送る |
| ウェブ履歴 (Web history) | 拡張アイコンを押したときに開いているタブの URL | YouTube のチャンネルページなら、そのチャンネル名を入力欄に入れ、検索のために YouTube Data API に送る。URL は保存しない |
| ウェブサイトのコンテンツ (Website content) | 取得した動画のタイトル、サムネイルの URL、再生回数など | 結果の表示と、24 時間のキャッシュ (メモリのみ)。サムネイルは YouTube の画像サーバーから読み込む |

API キー、設定、同意の記録はユーザーのブラウザ内にだけ保存し、開発者には送らない。書き出し (CSV のダウンロード、TSV のコピー) は、ユーザーの操作で端末に保存するもので、開発者にも Google にも送らない。

- 認定 (3 項目すべてにチェック): 承認されたユースケース以外でユーザーデータを販売・転送しない / 単一の目的と関係のない用途に使わない / 信用力の判断や貸付に使わない。
- プライバシーポリシーに Limited Use の宣言を記載済み (docs/PRIVACY.md §6)。

---

## 開発者連絡先 (Developer Contact)
- メール: ryo722.m0kur0@gmail.com (Web Store で必須)
- ウェブサイト: https://github.com/Ryo722/youtube-period-sorter (任意)

## プライバシーポリシー URL (Privacy Policy URL)
> Web Store 公開には公開 URL が必須。GitHub Pages / Gist などで `docs/PRIVACY.md` を公開してその URL を記入。

```
https://ryo722.github.io/youtube-period-sorter/PRIVACY
```

---

## 掲載停止の調べ方 (所有者が行う)

ストアの公式の説明 ([審査の流れ](https://developer.chrome.com/docs/webstore/review-process)、[違反の対処](https://developer.chrome.com/docs/webstore/troubleshooting)) による。

1. 掲載者のメールアドレス (この拡張の連絡先) で、Chrome Web Store からのメールを探す。迷惑メールとゴミ箱も見る。却下と掲載停止のメールには、違反したポリシーが書かれている。
2. [Developer Dashboard](https://chrome.google.com/webstore/devconsole/) にログインし、アイテム `gcoblkekjbplafeafmdgcghlcnenfdfp` の詳細ページで状態と理由を見る。ログインした状態でストアの掲載ページを開くと、掲載停止の警告が上部に出る。アカウントのページで、アカウント自体に制限がないかも見る。
3. 理由が分かったら、直して既存のアイテムに新しいバージョンを出すか、詳細ページの「Appeal」(異議申し立て) を使う。アカウントの停止なら、アカウントのページの「Appeal」を使う。どちらにも当たらない質問は [One Stop Support](https://support.google.com/chrome_webstore/contact/one_stop_support) から送る。
4. 新しいアイテムとして出し直さない。ストアは制限や処分を回避しようとする行為をアカウントの停止の対象にしている。
5. 理由が YouTube API の使い方に関わるなら、YouTube API サービスの回答を待ってから直す。

## 投稿前チェックリスト

- [x] `LICENSE` の著作者名を Ryo722 に設定
- [x] `docs/PRIVACY.md` の連絡先・リポジトリ URL を設定
- [x] このファイルの著作者・URL を設定
- [x] セキュリティレビュー (Claude + Codex の敵対的レビュー) を実施し、Critical/High/Medium をすべて修正
- [x] GitHub Pages を有効化し、プライバシーポリシー (`https://ryo722.github.io/youtube-period-sorter/PRIVACY`) と利用規約 (`/TERMS`) が 200 で開けることを確認 (2026-12-07)
- [x] `manifest.json` の `version` を `1.1.1` に確定 (1.0.0 は 2026-04 に提出済み。1.1.0 はストアに出していない)
- [ ] 上の「掲載停止の調べ方」で、停止の理由を確かめる
- [ ] YouTube API サービスから、利用者のキーで動く形でよいか (開発者ポリシー III.D) の回答を受け取る。認められなければ再提出しない
- [ ] 所有者が再提出を承認する
- [ ] スクリーンショットを 1.1 系の画面 (新しい名前、同意画面、「Developed with YouTube」のロゴ) で撮り直し、`docs/screenshots/` に置く (1280x800 または 640x400、1〜5 枚)
- [ ] `scripts/build-zip.sh` で配布 ZIP (`dist/youtube-period-sorter-1.1.1.zip`) を作る
- [ ] 既存のアイテムの「パッケージ」に ZIP をアップロードし、掲載情報 (名前、説明、単一目的、権限の理由、データの使用、プライバシーポリシーの URL) をこのファイルの内容に合わせる
- [ ] 審査に出す (通常 1〜数日)
