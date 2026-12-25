# 3satsu

3冊シリーズの構成検証用プロトタイプ。現在の本番3サイトには変更を加えず、1つのReactアプリから独立した静的サイトを生成する。

## 構成

- `src/App.jsx`：サイト共通のReactコンポーネント
- `src/books.json`：共通書籍カタログ（ISBN等は本番移行時に設計）
- `src/sites.json`：各サイトの名称・テーマ・公開予定ドメイン・選書
- `src/style.css`：共通CSSとサイト別テーマ
- `build.jsx`：静的HTML、robots、sitemap、Cloudflare設定を生成
- `check.mjs`：各サイトのURL、メタ情報、独立性、デプロイ設定のテスト

## 開発

Node.js 22以上。依存はこのリポジトリ内だけに導入する。

```sh
npm ci
npm run build
npm test
```

`dist/toi/`、`dist/ehon/`、`dist/nayami/` を生成。

## Cloudflare Workers Static Assets での検証

各サイトは別Workerへ配信し、Workerスクリプトは使わない。独自ドメイン設定は含めていない。サンプルは検索対象外で、書影は検証用の文字組み。

一時プレビューを使う場合、既存のWrangler 4.102.0以上で実行する。デプロイされたURLの共通サフィックス（例：example.workers.dev）を設定して再生成すると、各サイトのcanonical・姉妹サイトリンクもそのURLに揃う。

```sh
PREVIEW_SUFFIX=example.workers.dev npm run build
PREVIEW_SUFFIX=example.workers.dev npm test
wrangler deploy --config wrangler.toi.json --temporary
wrangler deploy --config wrangler.ehon.json --temporary
wrangler deploy --config wrangler.nayami.json --temporary
```

一時アカウントは60分限定。認証済みのCloudflareアカウントでは `--temporary` を使わず、対象アカウントと公開先を確認して別途デプロイする。本番切替・検索登録は未実施。
