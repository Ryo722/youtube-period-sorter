---
title: プライバシーポリシー / Privacy Policy
---

# プライバシーポリシー / Privacy Policy

**期間別人気動画ソーター** (以下「本拡張機能」)

最終更新日 / Last updated: 2026-12-07 (版 / version 2026-12-07.2)

---

## 日本語

本拡張機能は無料の Chrome 拡張機能で、YouTube API サービスを使います。使う前に、本ポリシーと[利用規約](./TERMS.md)への同意をお願いしています。利用規約に同意すると、[YouTube 利用規約](https://www.youtube.com/t/terms)にも同意したことになります。

開発者はサーバーを持たず、利用者のデータを受け取りません。広告、解析、トラッキングの仕組みもありません。

§1〜§7 は現行の拡張機能 (1.1 系) について書いています。以前 Chrome ウェブストアに掲載していた 1.0.0 は §8、公開を止めたスマホ版 (PWA) は §9 を見てください。

### 1. ブラウザに保存する情報

| 情報 | 保存場所 | 目的 | 消えるとき |
|---|---|---|---|
| YouTube Data API v3 の API キー | `chrome.storage.local` (平文) | API へのリクエストの認証 | 削除ボタンを押すか、拡張機能を削除したとき |
| 利用規約とプライバシーポリシーへの同意の記録 (版と日時) | `chrome.storage.local` | 同意済みかどうかの確認 | 拡張機能を削除したとき |
| 最後に選んだ期間、件数、並び順 | `chrome.storage.local` | 画面の復元 | 拡張機能を削除したとき |
| 検索結果のキャッシュ (動画のタイトル、サムネイルの URL、再生回数など) | `chrome.storage.session` (メモリ) | API の利用枠の節約 | 取得から 24 時間を過ぎたものは使わず、次の読み書きか 1 時間ごとの削除で消す。ブラウザを閉じたときにも消える |

結果の画面を開いたまま取得から 24 時間が過ぎると、画面の結果も消え、並べ替えと書き出しもできなくなります。

`chrome.storage.local` は、同じプロファイルの本拡張機能だけが読めます。ただし、端末や Chrome のプロファイルを他人と共有すると、API キーを見られるおそれがあります。

次の情報は保存しません。

- 開いているタブの URL: 拡張アイコンを押したとき、YouTube のチャンネルページならチャンネル名を入力欄に入れるために読みます (`activeTab`)。

結果の画面のアドレスにはチャンネル名、期間、件数が入ります。このアドレスはほかのページと同じように Chrome の履歴に残ることがあります。

### 2. 外部との通信

本拡張機能は次の 2 か所とだけ通信します。

| 送り先 | 送る内容 | 目的 |
|---|---|---|
| YouTube Data API v3 (`https://www.googleapis.com/youtube/v3/`、Google が運営) | API キー (URL の `key` パラメータ)、チャンネル名またはチャンネル ID、期間、動画 ID | `channels.list` でチャンネルを調べ、`search.list` で動画を探し、`videos.list` で再生回数などを取る。設定画面の「テスト」ボタンは、キーを確かめるために `i18nLanguages.list` を 1 回呼ぶ |
| YouTube の画像サーバー (`i.ytimg.com` など) | サムネイル画像のリクエスト | 結果の画面にサムネイルを出す |

通常の通信と同じく、どちらの送り先にも IP アドレスやブラウザの情報が届きます。Google による情報の扱いは [Google プライバシーポリシー](https://policies.google.com/privacy)に従います。

利用者がリンクを開いたときは、そのページに移ります。YouTube (動画、チャンネル、利用規約)、GitHub Pages (本ポリシー、利用規約)、Google (プライバシーポリシー、Cloud Console) へのリンクがあります。

### 3. 書き出したデータ

結果の画面から、CSV ファイルのダウンロードと、TSV 形式でのクリップボードへのコピーができます。どちらも表示中の結果から作ります。保存したファイルとコピーした内容は本拡張機能の管理の外にあり、自動では消えません。保存先と扱いは利用者が決めます。不要になったら削除してください。取得から 24 時間を過ぎた結果は書き出せません。

### 4. データの削除

- API キー: オプション画面 (`chrome://extensions/` で「詳細」→「拡張機能のオプション」) の「API キーを削除」。同意の前でも、オプション画面に出る同意画面の削除ボタンで API キーとキャッシュを消せます。
- キャッシュ: オプション画面の「キャッシュを全削除」。ブラウザを閉じても消えます。
- すべて: 本拡張機能をアンインストールすると、ブラウザに保存した情報がすべて消えます。
- 書き出したファイルとコピーした内容: 利用者が削除してください。
- Google に届いたリクエストの記録: Google のポリシーに従います。開発者は受け取っておらず、削除もできません。

### 5. 権限の利用範囲

| 権限 | 利用目的 |
|---|---|
| `storage` | API キーと設定をブラウザ内に保存し、キャッシュをブラウザのセッションの間だけ保持するため |
| `alarms` | 取得から 24 時間を過ぎたキャッシュを 1 時間ごとに消すため |
| `activeTab` | 拡張アイコンを押したとき、YouTube のチャンネルページの URL からチャンネル名を入力するため |
| `https://www.googleapis.com/youtube/v3/*` | YouTube Data API v3 にリクエストを送るため |

### 6. Google のデータの利用

本拡張機能が Google の API から受け取った情報の使用は、Limited Use の要件を含む [Chrome ウェブストアのユーザーデータに関するポリシー](https://developer.chrome.com/docs/webstore/program-policies/limited-use)に従います。受け取った情報は本拡張機能の単一の目的 (期間で絞り込んだ動画を人気順に表示すること) にだけ使います。販売、広告、ほかの用途への転用はしません。

### 7. 個人情報

開発者は氏名、メールアドレス、閲覧履歴、位置情報など、個人を特定できる情報を集めません。

### 8. 1.0.0 との違い

以前 Chrome ウェブストアに掲載していた 1.0.0 は、検索結果のキャッシュを `chrome.storage.local` に保存し、件数の上限で押し出されるまで残すことがありました。1.1 系はインストールや更新のとき、ブラウザの起動時、検索のときに、この古いキャッシュを消します。

### 9. スマホ版 (PWA、2026-12-07 に公開を停止)

スマホ版は GitHub Pages (`ryo722.github.io`) から配信していました。2026-12-07 に公開を止め、いまは停止のお知らせだけを置いています。公開していた間の扱いは次のとおりです。

- ページを開くと、そのアドレスが GitHub のサーバーに届きました。共有メニューから渡した URL、テキスト、タイトルもページのアドレスの一部として届きました。GitHub による扱いは [GitHub のプライバシーステートメント](https://docs.github.com/ja/site-policy/privacy-policies/github-general-privacy-statement)に従います。開発者はこのアクセスの記録を受け取っていません。
- API キー、設定、検索結果のキャッシュは、端末のブラウザの `localStorage` に保存していました。これらは利用者がサイトのデータを削除するまで端末に残ります。
- 画面のファイルは端末のブラウザのキャッシュ (Cache Storage) に保存していました。共有で開いたページのアドレスを含むこともありました。次にスマホ版を開き、停止のお知らせへの更新が端末に届いたときに消えます。開かない端末では残ります。
- YouTube Data API と YouTube の画像サーバーとの通信は、拡張機能と同じです。

スマホ版のデータを消すには、ホーム画面のアイコンを削除し、ブラウザの設定で `ryo722.github.io` のサイトデータを削除してください。同じアドレスにあるほかのページのデータも一緒に消えます。

### 10. 変更

本ポリシーを変更したときは、上の版を改め、次に使うときにあらためて同意をお願いします。

### 11. お問い合わせ

本ポリシーについての質問は次の連絡先へお願いします。

- 開発者: Ryo722
- 連絡先: ryo722.m0kur0@gmail.com
- リポジトリ: https://github.com/Ryo722/youtube-period-sorter

---

## English

This extension is a free Chrome extension that uses YouTube API Services. Before use, you are asked to agree to this policy and the [Terms of Use](./TERMS.md). By agreeing to the Terms of Use you also agree to be bound by the [YouTube Terms of Service](https://www.youtube.com/t/terms).

The developer runs no server and receives no user data. The extension contains no advertising, analytics or tracking.

Sections 1–7 describe the current extension (version 1.1). Section 8 covers version 1.0.0, which was previously listed in the Chrome Web Store, and section 9 covers the mobile version (PWA), which has been paused.

### 1. Information stored in your browser

| Information | Storage | Purpose | Removed when |
|---|---|---|---|
| YouTube Data API v3 API key | `chrome.storage.local` (plain text) | Authenticating API requests | You press the delete button or remove the extension |
| Record of agreement to the Terms of Use and this policy (version and time) | `chrome.storage.local` | Checking whether you have agreed | You remove the extension |
| Last selected period, number of results and sort order | `chrome.storage.local` | Restoring the screen | You remove the extension |
| Search result cache (video titles, thumbnail URLs, view counts, etc.) | `chrome.storage.session` (memory) | Saving API quota | Entries older than 24 hours are no longer used and are deleted at the next read or write or the hourly cleanup. All entries are cleared when the browser closes |

If a results page stays open for more than 24 hours after its results were retrieved, the page clears them and sorting and export stop working.

Only this extension in the same browser profile can read `chrome.storage.local`. If you share the device or the Chrome profile, others may be able to see the API key.

The following is not stored:

- The URL of the active tab: read when you click the extension icon, to fill in the channel name if it is a YouTube channel page (`activeTab`).

The address of a results page contains the channel name, period and number of results. Like any other page, it may be kept in Chrome's history.

### 2. External communication

The extension communicates only with these two destinations.

| Destination | What is sent | Purpose |
|---|---|---|
| YouTube Data API v3 (`https://www.googleapis.com/youtube/v3/`, operated by Google) | The API key (URL parameter `key`), the channel name or ID, the period and video IDs | `channels.list` to look up the channel, `search.list` to find videos, `videos.list` to get view counts and other statistics. The "Test" button on the options page calls `i18nLanguages.list` once to check the key |
| YouTube image servers (such as `i.ytimg.com`) | Requests for thumbnail images | Showing thumbnails on the results page |

As with any connection, both destinations receive your IP address and browser information. Google's handling of information follows the [Google Privacy Policy](https://policies.google.com/privacy).

When you open a link, your browser goes to that page. The extension links to YouTube (videos, channels and the Terms of Service), GitHub Pages (this policy and the Terms of Use) and Google (the Privacy Policy and Cloud Console).

### 3. Exported data

From the results page you can download a CSV file or copy the results to the clipboard in TSV format. Both are made from the results on screen. Saved files and copied content are outside the extension's control and are not deleted automatically. You decide where they are kept and how they are used; please delete them when you no longer need them. Results older than 24 hours cannot be exported.

### 4. Data removal

- API key: "Delete API Key" on the options page (open `chrome://extensions/`, then "Details" → "Extension options"). Before agreeing, the delete button on the agreement screen shown on the options page removes the API key and the cache.
- Cache: "Clear All Cache" on the options page. It is also cleared when the browser closes.
- Everything: uninstalling the extension removes all information it stored in your browser.
- Exported files and copied content: please delete them yourself.
- Records of requests received by Google: handled under Google's policies. The developer does not receive them and cannot delete them.

### 5. Permissions

| Permission | Purpose |
|---|---|
| `storage` | To store the API key and settings in the browser, and to keep the cache only for the browser session |
| `alarms` | To delete cache entries older than 24 hours every hour |
| `activeTab` | To fill in the channel name from the URL of a YouTube channel page when you click the extension icon |
| `https://www.googleapis.com/youtube/v3/*` | To send requests to the YouTube Data API v3 |

### 6. Use of Google data

The use of information received from Google APIs will adhere to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/limited-use), including the Limited Use requirements. Information received is used only for this extension's single purpose (showing a channel's videos within a time range sorted by popularity); it is not sold, used for advertising, or transferred for other purposes.

### 7. Personal information

The developer does not collect personally identifiable information such as names, email addresses, browsing history or location.

### 8. Differences from version 1.0.0

Version 1.0.0, previously listed in the Chrome Web Store, stored the search result cache in `chrome.storage.local`, where entries could remain until the entry limit pushed them out. Version 1.1 deletes that old cache on install and update, when the browser starts, and when you search.

### 9. Mobile version (PWA, paused on 2026-12-07)

The mobile version was served from GitHub Pages (`ryo722.github.io`). It was paused on 2026-12-07, and only a pause notice is served now. While it was available:

- Opening a page sent its address to GitHub's servers. URLs, text or titles shared to the app through the share menu were sent as part of the page address. GitHub's handling follows the [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). The developer has not received these access records.
- The API key, settings and search result cache were stored in the browser's `localStorage` on your device. They remain there until you delete the site data.
- The app's files were stored in the browser's Cache Storage on your device, sometimes including the address of a page opened through sharing. They are deleted when you next open the mobile version and the pause update reaches your device; on devices where it is never opened again, they remain.
- Communication with the YouTube Data API and YouTube image servers was the same as in the extension.

To remove the mobile version's data, delete its icon from your home screen and delete the site data for `ryo722.github.io` in your browser settings. This also removes data of other pages at the same address.

### 10. Changes

When this policy changes, the version above is updated and you will be asked to agree again the next time you use the extension.

### 11. Contact

For questions about this policy, please contact:

- Developer: Ryo722
- Contact: ryo722.m0kur0@gmail.com
- Repository: https://github.com/Ryo722/youtube-period-sorter
