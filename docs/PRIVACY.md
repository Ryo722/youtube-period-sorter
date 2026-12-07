---
title: プライバシーポリシー / Privacy Policy
---

# プライバシーポリシー / Privacy Policy

**期間別人気動画ソーター** (以下「本拡張機能」)

最終更新日 / Last updated: 2026-12-07

---

## 日本語

本拡張機能は YouTube API サービスを使用します。使う前に、本ポリシーと[利用規約](./TERMS.md)への同意をお願いしています。利用規約に同意すると、[YouTube 利用規約](https://www.youtube.com/t/terms)にも同意したことになります。スマホ版 (PWA。2026-12-07 から公開を止めています) も同じ扱いで、`chrome.storage.local` の代わりにブラウザの `localStorage` を使い、検索結果のキャッシュはページのメモリにだけ置きます (ページを移ると消えます)。

### 1. 収集する情報
本拡張機能は、以下の情報をユーザーのブラウザ内でのみ取り扱います。**本拡張機能の開発者および第三者のサーバーへの送信・収集・提供は一切行いません。** 通信は Google と YouTube のサーバーとの間だけで発生します (詳細は §2)。

| 情報 | 保存場所 | 目的 |
|---|---|---|
| YouTube Data API v3 の API キー | `chrome.storage.local` (お使いのブラウザ内、平文) | YouTube Data API v3 へのリクエスト認証 |
| 検索結果のキャッシュ (動画タイトル・サムネイル URL・再生回数等) | `chrome.storage.session` (メモリのみ。ブラウザを閉じると消えます) | API クォータ消費の節約。24 時間を過ぎたものは自動で削除します |
| 最後に選択した期間・件数・並び順 | `chrome.storage.local` | UI 設定の復元 |
| 利用規約とプライバシーポリシーへの同意の記録 (版と日時) | `chrome.storage.local` | 同意済みかどうかの確認 |

次の情報は保存しません。

- 開いているタブの URL: 拡張アイコンを押したとき、YouTube のチャンネルページならチャンネル名を入力欄に入れるために読みます (`activeTab`)。
- スマホ版で共有された URL やテキスト: チャンネル名を入力欄に入れるために読みます。
- 書き出し (CSV ファイル、TSV のコピー): 表示中の結果から作ります。ファイルの保存先とコピーしたデータの扱いは、ユーザーが決めます。

`chrome.storage.local` に保存されるデータは、同一プロファイル内の本拡張機能からのみアクセス可能です (他の拡張機能や Web サイトからは読み取れません)。ただし、デバイスを物理的に第三者に渡す場合や、Chrome プロファイルを共有している場合は、API キーが閲覧される可能性があります。

### 2. 外部送信先
本拡張機能が通信するのは、**Google が提供する YouTube Data API v3 (`https://www.googleapis.com/youtube/v3/*`)** と、結果ページで動画のサムネイル画像を表示するための **YouTube の画像サーバー (`i.ytimg.com` など)** です。結果の動画やチャンネルのリンクを開くと、YouTube のページに移ります。
- 通信内容: 指定したチャンネルの動画一覧と統計情報の取得リクエスト
- 認証方法: ユーザー自身が発行した API キー (URL クエリパラメータ `key` で送信)
- Google による情報の取り扱いは [Google プライバシーポリシー](https://policies.google.com/privacy) に従います
- 本拡張機能の開発者にデータが渡ることは一切ありません

### 3. 個人情報の取り扱い
本拡張機能は、ユーザーの氏名・メールアドレス・閲覧履歴・位置情報など、**個人を特定できる情報を一切収集しません。**

### 4. データの削除方法
拡張機能のオプション画面 (`chrome://extensions/` で「詳細」→「拡張機能のオプション」) から個別に削除できます:

- **API キーを削除**: 「API キーを削除」ボタン
- **キャッシュを削除**: 「キャッシュを全削除」ボタン (ブラウザを閉じても消えます)
- **すべて削除**: Chrome の拡張機能管理画面から本拡張機能をアンインストール
- **スマホ版 (PWA)**: ブラウザの設定で `ryo722.github.io` のサイトデータを削除すると、API キーと設定がすべて消えます

ローカル以外の場所にデータが保存されることはないため、外部への削除依頼は不要です。

### 5. 権限の利用範囲
本拡張機能が要求する権限と利用目的は以下の通りです。

| 権限 | 利用目的 |
|---|---|
| `storage` | API キーと設定をローカルに、キャッシュをブラウザのセッションの間だけ保存するため |
| `alarms` | 24 時間を過ぎたキャッシュを 1 時間ごとに削除するため |
| `activeTab` | YouTube チャンネルページを開いている時に URL からチャンネル ID を自動入力するため (ユーザーが拡張アイコンをクリックした瞬間のみ) |
| `https://www.googleapis.com/youtube/v3/*` | YouTube Data API v3 へのリクエスト送信のため |

### 6. Google のデータの利用
本拡張機能が Google の API から受け取った情報の使用は、Limited Use の要件を含む [Chrome ウェブストアのユーザーデータに関するポリシー](https://developer.chrome.com/docs/webstore/program-policies/limited-use) に従います。受け取った情報は、本拡張機能の単一の目的 (期間で絞り込んだ動画を人気順に表示すること) にだけ使い、販売、広告、ほかの用途への転用は行いません。

### 7. 変更
本ポリシーは予告なく変更される場合があります。変更があった場合は、本ページの最終更新日が更新され、次に使うときにあらためて同意をお願いします。

### 8. お問い合わせ
本ポリシーに関するご質問は、以下までご連絡ください。

- 開発者: Ryo722
- 連絡先: ryo722.m0kur0@gmail.com
- リポジトリ: https://github.com/Ryo722/youtube-period-sorter

---

## English

This extension uses YouTube API Services. Before use, you are asked to agree to this policy and the [Terms of Use](./TERMS.md). By agreeing to the Terms of Use you also agree to be bound by the [YouTube Terms of Service](https://www.youtube.com/t/terms). The mobile version (PWA; paused since 2026-12-07) works the same way, using the browser's `localStorage` instead of `chrome.storage.local` and keeping the search result cache only in page memory (cleared when you leave the page).

### 1. Information Collected
This extension handles the following information **strictly within the user's browser**. **No data is sent to or collected by the developer of this extension or any other third party.** Communication happens only with Google and YouTube servers (see §2).

| Information | Storage Location | Purpose |
|---|---|---|
| YouTube Data API v3 API key | `chrome.storage.local` (in your browser, in plain text) | Authentication for requests to YouTube Data API v3 |
| Search result cache (video titles, thumbnail URLs, view counts, etc.) | `chrome.storage.session` (memory only; cleared when the browser closes) | Reducing API quota consumption; entries older than 24 hours are deleted automatically |
| Last selected period, max results, sort order | `chrome.storage.local` | UI state restoration |
| Record of agreement to the Terms of Use and this policy (version and time) | `chrome.storage.local` | Checking whether you have agreed |

The following are not stored:

- The URL of the active tab: read when you click the extension icon, to fill in the channel name if it is a YouTube channel page (`activeTab`).
- URLs or text shared to the mobile version: read to fill in the channel name.
- Exports (CSV file, TSV copy): created from the results on screen; you decide where the file is saved and how copied data is used.

Data stored in `chrome.storage.local` is accessible only to this extension within the same browser profile (other extensions and websites cannot read it). However, if you physically hand over the device to a third party or share the Chrome profile, the API key may be exposed.

### 2. External Communication
This extension communicates with **Google's YouTube Data API v3 (`https://www.googleapis.com/youtube/v3/*`)** and with **YouTube image servers (such as `i.ytimg.com`)** to show video thumbnails on the results page. Opening a video or channel link in the results takes you to YouTube.
- Content: Requests for the specified channel's videos and their statistics
- Authentication: User's own API key (sent as URL query parameter `key`)
- Google's handling of any data follows the [Google Privacy Policy](https://policies.google.com/privacy)
- No data is sent to the developer of this extension

### 3. Personal Information
This extension does **not collect any personally identifiable information** such as name, email, browsing history, or location.

### 4. Data Removal
You can remove data individually from the extension's options page (open `chrome://extensions/`, click "Details" → "Extension options"):

- **Delete API key**: "Delete API Key" button
- **Delete cache**: "Clear All Cache" button (the cache is also cleared when the browser closes)
- **Remove everything**: Uninstall the extension from Chrome's extension management page
- **Mobile version (PWA)**: Clearing the site data for `ryo722.github.io` in your browser settings removes the API key and all settings

Since no data is stored outside your browser, no external removal request is needed.

### 5. Permissions
The permissions requested by this extension and their purposes are as follows.

| Permission | Purpose |
|---|---|
| `storage` | To save the API key and settings locally, and the cache only for the browser session |
| `alarms` | To delete cache entries older than 24 hours every hour |
| `activeTab` | To auto-fill the channel ID from the URL when the user is on a YouTube channel page (only at the moment the user clicks the extension icon) |
| `https://www.googleapis.com/youtube/v3/*` | To send requests to the YouTube Data API v3 |

### 6. Use of Google data
The use of information received from Google APIs will adhere to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/limited-use), including the Limited Use requirements. Information received is used only for this extension's single purpose (showing a channel's videos within a time range sorted by popularity); it is not sold, used for advertising, or transferred for other purposes.

### 7. Changes
This policy may be updated without prior notice. Any update will be reflected in the "Last updated" date at the top of this page, and you will be asked to agree again the next time you use the extension.

### 8. Contact
For questions regarding this policy, please contact:

- Developer: Ryo722
- Contact: ryo722.m0kur0@gmail.com
- Repository: https://github.com/Ryo722/youtube-period-sorter
