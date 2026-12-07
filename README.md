# 期間別人気動画ソーター

YouTube チャンネルの動画を、指定した期間で絞り込み、再生回数の多い順に並べて表示する Chrome 拡張機能です。YouTube の画面には期間と人気順を組み合わせた絞り込みがありません。それを補うために作りました。

無料で使えます。広告、課金、利用状況の計測はありません。開発者はサーバーを持たず、利用者のデータを受け取りません。ソースコードは [MIT ライセンス](LICENSE)で公開しています。

- [利用規約](https://ryo722.github.io/youtube-period-sorter/TERMS)
- [プライバシーポリシー](https://ryo722.github.io/youtube-period-sorter/PRIVACY)

## 配布の方法

この拡張は GitHub だけで配布しています。Chrome ウェブストアには出していません (以前ストアに出していた 1.0.0 の掲載は、いま表示されません)。[Releases](https://github.com/Ryo722/youtube-period-sorter/releases/latest) の ZIP を Chrome に読み込み、自分の YouTube Data API キーを設定して使います。

使う前の同意、「Developed with YouTube」のロゴ、取得から 24 時間でのキャッシュの削除など、YouTube API サービスの規約に合わせた対応を入れています。キーの管理と、Google の規約と利用枠の範囲で使うことは、[利用規約](https://ryo722.github.io/youtube-period-sorter/TERMS)のとおり利用者の責任です。

スマホ版 (PWA) は 2026-12-07 に公開を止めました ([docs/MOBILE.md](docs/MOBILE.md))。

## インストール

Chrome 102 以降が必要です。

1. [Releases](https://github.com/Ryo722/youtube-period-sorter/releases/latest) から `youtube-period-sorter-<バージョン>.zip` を取得して展開する (ソースから使うときは、このリポジトリを `git clone` する)
2. Chrome で `chrome://extensions/` を開く
3. 右上の「デベロッパーモード」を ON にする
4. 「パッケージ化されていない拡張機能を読み込む」を押し、取得したフォルダ (`manifest.json` がある階層) を選ぶ
5. 拡張アイコンを押すと、利用規約とプライバシーポリシーへの同意画面が出る。同意するまで API もキャッシュも使わない

## API キーの取得手順

1. [Google Cloud Console](https://console.cloud.google.com/) でプロジェクトを作る (既存のプロジェクトでもよい)
2. 「APIとサービス」→「ライブラリ」で YouTube Data API v3 を探して有効にする
3. 「APIとサービス」→「認証情報」→「認証情報を作成」→「APIキー」
4. キー作成画面で、次の項目を画面で求められる順に入力する

   | 項目 | 設定値 |
   |---|---|
   | 名前 | 任意 (例: `youtubeSort`) |
   | このキーを使用してアクセスできる API | 必須。「キーを制限」を選び、一覧から YouTube Data API v3 だけにチェック |
   | サービス アカウントを介して API 呼び出しを認証する | オフのまま (Vertex AI / Gemini 用なので不要) |
   | アプリケーションの制限 | 「なし」のまま (ほかの制限で拡張から使えるかは確かめていない) |

5. 発行されたキーをコピーする
6. 拡張のアイコンを右クリック →「オプション」で、キーを貼り付けて保存する
7. 「テスト」ボタンで、キーが使えるか確かめる (YouTube Data API の `i18nLanguages.list` を 1 回呼ぶ)

キーはこのブラウザの `chrome.storage.local` に平文で保存されます。端末や Chrome のプロファイルを他人と共有している場合は注意してください。

### クォータ

- 既定の上限 (2026-12 時点): `search.list` は 1 日 100 回、そのほかの呼び出しは合わせて 1 日 10,000 ユニット
- `search.list` は 1 ページ (最大 50 件) ごとに 1 回呼ぶ。API が 50 件に満たないページを返して続きがあるときは、回数が増える
- 例: 50 件が 1 ページで取れれば `search.list` 1 回と `videos.list` 1 ユニット。100 件が 2 ページで取れれば `search.list` 2 回と `videos.list` 2 ユニット
- `@handle` で指定したときは、チャンネルを調べる `channels.list` の 1 ユニットが加わる
- 上の回数は、キャッシュがないときのもの
- 同じチャンネル、期間、件数の結果がキャッシュに残っている間 (ブラウザを開いている間で、取得から 24 時間まで) は、再検索でクォータを使いません

## 使い方

1. YouTube のチャンネルページ (例: `https://www.youtube.com/@mkbhd`) を開く
2. 拡張アイコンを押す → チャンネルが自動で入力される
3. 期間を選んで「人気順で表示」
4. 新しいタブに結果が出る
5. 結果ページのヘッダーで、期間を切り替えて取り直せる

チャンネルは次の形で指定できます。

- `@handle` (例: `@mkbhd`)
- `UC` で始まるチャンネル ID (例: `UCBJycsmduvYEL83R_U4JriQ`)

## 機能

- 期間: 過去 24 時間、1 週間、1 か月、3 か月、6 か月、1 年、全期間
- 件数: 50 件または 100 件
- 並び順: 再生回数、高評価、コメント数、投稿日 (新しい順)。並べ替えは手元で行い、API は呼び直さない
- キャッシュ: 同じ条件の結果を、ブラウザのセッションの間だけ (`chrome.storage.session`) 最大 30 件保持する。取得から 24 時間を過ぎたものは 1 時間ごとに消し、ブラウザを閉じても消える
- 強制再取得: キャッシュを使わずに取り直す
- 書き出し: CSV のダウンロード (BOM 付き UTF-8。Excel で文字化けしない) と、TSV のクリップボードへのコピー (Google スプレッドシートにそのまま貼れる)。書き出したファイルとコピーした内容は拡張の管理の外にあり、自動では消えない
- 結果ページの「Developed with YouTube」のロゴは、そのチャンネルの YouTube ページへのリンク
- 結果ページを開いたまま取得から 24 時間が過ぎると、結果を消し、並べ替えと書き出しを止める
- オプション画面で、API キーとキャッシュを削除できる (同意の前でも削除できる)

## 既知の制約

- `search.list` は、古い動画ほど取りこぼすことがある (公式の仕様)
- 件数の上限は 100 件 (API から 1 ページ最大 50 件ずつ取得する)
- API の `viewCount` は少し遅れて更新される
- `/c/` や `/user/` 形式の古い URL には対応していない (`@handle` か UC で始まる ID で指定する)

## 構成

```
manifest.json                  # Manifest V3
popup/                         # 拡張アイコンを押したときの画面 (同意と検索条件)
options/                       # API キーの設定とデータの削除
results/                       # 結果の一覧 (新しいタブ)
background/service-worker.js   # API 呼び出しの中継と、期限切れキャッシュの定期削除
lib/                           # API の呼び出し、キャッシュ、同意の記録、拡張とスマホ版の差の吸収
public/                        # スマホ版 (PWA) 専用のファイル (公開停止中)
docs/                          # GitHub Pages (利用規約、プライバシーポリシー、スマホ版の停止のお知らせ)
scripts/                       # 配布用 ZIP とスマホ版の生成
tests/                         # 試験 (下の「試験」を参照)
```

## 試験

Node.js 22 以降が要ります。どの試験も YouTube API には接続しません。

```sh
node tests/run-unit.mjs   # キャッシュと同意の単体試験。ストレージを模擬する
node tests/e2e.mjs        # headless Chrome で拡張とスマホ版のビルドを動かす
node tests/pwa-pause.mjs  # 旧スマホ版を入れた端末が停止のお知らせに切り替わり、同じサイトのほかのページのデータが残るか
```

`tests/pwa-pause.mjs` は、試験用のサーバー `tests/no-cache-server.py` でファイルを配ります。`tests/e2e.mjs` と `tests/pwa-pause.mjs` には、macOS の Google Chrome (ほかの OS では環境変数 `CHROME` で場所を指定) と python3 が要ります。`tests/e2e.mjs` は、YouTube API と画像サーバーへの通信を Chrome の中で止め、決まった応答を返します。スマホ版は一時フォルダにビルドしてから試します。`EXT_DIR` に展開した配布用 ZIP を指定すると、その中身の拡張で試します。

## 保守の方針

新しい機能を足す予定はありません。YouTube API、Chrome、規約の変更で動かなくなったときや、規約に合わせる必要が出たときに直します。

## ライセンス

[MIT](LICENSE)
