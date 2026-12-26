# 3satsu

3冊シリーズの構成検証用プロトタイプ。各本番サイトの既存実装は維持し、1つのReactアプリから独立した静的サイトを生成する。

## 構成

- `src/App.tsx`：各サイトのページ構成
- `src/books.json`：検証用書籍カタログ
- `src/sites.json`：各サイトの名称・テーマ・現在のドメイン・サンプル選書
- `src/components/`：共通UI。Header、Footer、BookCard、ThemeCard、Filter等を1コンポーネント1ファイルで管理（初期の構成検証は `demo/` に分離）
- `src/sites/{apex,toi,ehon,nayami}/`：サイト単位でページを組み立てる。固有コンポーネントは各 `components/`、固有処理は各 `lib/` に置く。
- `src/sites/shared/`：共通ページテンプレート。個々のサイトは共通UIを組み合わせて利用する。
- `src/lib/`：書誌モデル、共通ブラウザ処理などUIを持たないロジック。
- `src/sites/config.ts`：有効サイトの登録一覧。各サイトの `config.ts` の `enabled` を変更すると、入口・姉妹サイトリンクとステージング成果物から除外できる。実際の公開停止・DNS・検索登録・転送は別工程（自動削除しない）。
- `src/sites/index.ts`：各サイトのページと固有ルートを登録する。
- `src/favicons/`：サイトごとの共通形状・配色のファビコン
- `scripts/import-snapshots.ts`：既存3サイトのJSONをISBN単位の共通書誌・サイト別選書データに整理
- `src/style.css`：共通CSSとサイト別テーマ
- `build.tsx`：静的HTML、robots、sitemap、Cloudflare設定を生成
- `check.test.ts`：各サイトのURL、メタ情報、独立性、デプロイ設定のテスト

## 開発

Node.js 22以上。依存はこのリポジトリ内だけに導入する。

```sh
npm ci
npm run lint
npm run format:check
npm run typecheck
npm run build
npm test
```

整形は `npm run format`。Oxlint（React・アクセシビリティ）と Oxfmt は開発依存として固定し、GitHub Actions でも lint・format・typecheck・build・test を実行する。

TypeScript（strict）で開発し、Viteでブラウザ用JS・CSSをビルド、Vitestで静的ページとデータ取り込みを検証する。各サイトは `npm run preview:toi` のように個別プレビューできる。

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

一時アカウントは60分限定。認証済みのCloudflareアカウントでは `--temporary` を使わず、対象アカウントと公開先を確認して別途デプロイする。3つの統合検証版は専用の検証用ドメインで公開する。


## 本番移行の準備

選書を継続したまま統合版へ移行する。既存の問いサイトは先に独立したまま toi.3satsu.com へ移行。既存の各リポジトリから読み取り専用でデータを取り込み、ステージングに出力する。

```sh
node --import tsx scripts/import-snapshots.ts /path/to/toi-to-3satsu /path/to/ehon-3satsu /path/to/nayami-3satsu /tmp/3satsu-import
```

- `books.json`：ISBN-13ごとの書誌マスター。元のID・書誌・書影の許諾情報もサイト別に保全する。
- `sites.json`：問い・絵本・悩みごとのテーマ、選書と理由、元URLのID対応。悩みは公開済み目的と下書きを区別する。
- `conflicts.json`：同一ISBNで異なる書誌項目は統合前に確認する。機械的に上書きしない。
- `schemaVersion.json`：インポート形式のバージョン。

### 移植時の確認事項

- ヘッダー・フッター・書籍カード、リンク、半固定ヘッダーを共通化し、配色や各サイトの個性は維持。
- 問い：問いの分類・タグ・検索・お気に入り・著者・書籍・日次の問い。
- 絵本：年齢・テーマ・小分類・件数・検索・贈りもの・既存カード。
- 悩み：カテゴリ・悩み・目的・選書理由・公開済みセット。
- 各ページの正規URL、書影の出典・利用条件、アフィリエイト表記、構造化データ、サイトマップを維持。
- `3satsu.com` はシリーズ入口、問いは `toi.3satsu.com`。旧apexの個別URLからの転送は行わない。検証版は `toi2.3satsu.com`、`ehon2.3satsu.com`、`nayami2.3satsu.com`。
- 実データを取り込んだ各画面と旧サイトの表示・スマホ操作・URLの一致を検証してから公開する。

## 実データを使った統合版プレビュー

サイトごとの配色・探し方を維持したReact UIをTailwind CSSで構築する。既存リポジトリから最新のJSONと許諾済み書影を読み込む（本番データ・書影を新リポジトリへ自動コミットしない）。

```sh
node --import tsx scripts/import-snapshots.ts /path/to/toi /path/to/ehon /path/to/nayami /tmp/3satsu-import
npm run build:staging -- /tmp/3satsu-import /path/to/toi /path/to/ehon /path/to/nayami
npm exec -- vite preview --outDir dist/staging/apex
npm exec -- vite preview --outDir dist/staging/toi
npm exec -- vite preview --outDir dist/staging/ehon
npm exec -- vite preview --outDir dist/staging/nayami
```

- 3サイト・入口を個別に生成。旧サイトの公開サイトマップと生成ルートを全件比較し、欠落・追加があればビルドを停止する。
- 書影の元ファイルとハッシュを確認してコピー。既存の公開書影URLも原画像・既存サムネイルのまま保持し、`legacy-cover-manifest.json` に記録する。ファビコンの旧パス `/assets/favicon.png` も保持。元のAmazonリンク・対象外出版社・電子書籍検索リンクを維持する。
- `dist/staging/route-manifest.json` は確認用URL一覧。統合版の検証ビルド自体はDNSを変更しない。
- ステージングにはnoindex・robotsのDisallowを設定。本番切替まで検索エンジンに公開しない。
- 読みたい本機能は廃止。旧URLは本の一覧へ遷移し、ブラウザの保存済みデータは変更しない。


### Cloudflare ルーティングのローカル検証

実データを使うステージング生成時に `dist/staging/wrangler.{apex,toi,ehon,nayami}.json` を出力する。これらは `wrangler dev --local --config dist/staging/wrangler.nayami.json` などで検証するための設定で、公開URL・独自ドメイン・Workerコードは含めない。実データの外部プレビューは公開先・アフィリエイト登録を確認するまでは行わない。悩みの既存 `/about.html` は200で維持し、`/about` は301で旧正規URLへ戻す。その他のディレクトリ型URLはCloudflareのtrailing-slash処理を使用し、未存在ページは404を返す。

[Cloudflare Static Assetsの料金](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)では静的アセットのリクエスト・保存は無料。Freeプランの[上限](https://developers.cloudflare.com/workers/platform/limits/)は1 Workerにつき20,000ファイル、1ファイル25 MiB。ステージングビルドはこの上限を検査し、サイト別のファイル数・最大サイズ・総容量を `asset-inventory.json` に記録する。本番のDNS・転送設定は別工程とする。

### 検索・SNS表示の移行

旧サイトから各公開URLの title、description、OGタイトル・説明、テーマカラーを読み取り、新しいHTMLに引き継ぐ。既存正規URLと新しいcanonicalの対応は移行用ルート一覧で管理し、ステージングのnoindexは維持する。ビルド時に全旧公開URLのtitleとdescription等が一致することを検証する。既存の計測・認証設定は本番移行直前に別途確認し、未承認のトラッキングスクリプトを追加しない。

### 切替前の確認とロールバック（本番変更は別途承認）

1. 選書を継続しながら、それぞれ最新の公開済み main をクリーンな作業コピーに用意する。上記のインポートとステージングビルドを実行する。両方で使用したJSONが一致しない場合や、元リポジトリの追跡ファイルに未コミットの変更がある場合はビルドを停止する。
2. `dist/staging/migration-preflight.json` に元リポジトリのコミットSHA、インポートしたJSONのSHA256、サイト別URL件数、書誌差異、無料枠のアセット数、リンク検証件数を残す。書誌表記差は各サイトの元データで表示し、共通マスターの値を勝手に上書きしない。ISBN・著者・版の実質的な矛盾は個別に確認する。
3. ステージングでトップ、検索、年齢・目的フィルター、タグ、著者、旧読みたい本URLの遷移、書籍詳細、旧URL、書影、スマホのナビゲーションを確認する。アフィリエイトのサイト登録には新しい `toi.3satsu.com` も必要。外部公開前に書影の利用条件と登録先を確認する。
4. 切替が承認されたら、旧GitHub Pagesの稼働を残し、現行のDNSレコード・Pages設定・最新デプロイを控える。まず新しい問いサイトを用意し、旧URL一覧とリンク先を確認してから、入口を切り替える（旧apexの個別URL転送なし）。絵本と悩みはそれぞれ別の段階で切り替えて、配信・HTTPS・検索用メタデータ・robots.txt・サイトマップを確認する。既存サイトのパスと正規URLを変更しない。ステージング設定をそのまま本番にデプロイしない。
5. 問題が生じた場合、対象ドメインのDNSを記録済みのGitHub Pages設定に戻し、入口の配信設定を戻す。旧Pagesを残しているため、切替前の公開内容へ戻せる。復旧時はHTTPS、元URLの200、書影、サイトマップを再確認する。安定した後に検索登録・サイトマップを更新し、旧Pages停止は別判断とする。

統合版の3サイトはnoindexの検証専用（書影は仮表示、Amazonは非アフィリエイト）。検証結果は統合版の本番切替の許可や本番配信成功を意味しない。

### 入口の本番ビルド

ステージングビルド後に `node --import tsx scripts/build-apex-production.ts` を実行すると、入口だけを `dist/apex-production` に生成する。3サイトの既存本番URLへのリンクとcanonical、検索用robots・サイトマップを確認し、書影やアフィリエイトを含めない。DNSの切替・デプロイは明示承認に従って行う。

### 本番データ同期

選書中は既存3リポジトリを編集元として維持する。統合版は各リポジトリの最新公開 main
を読み込み、元データと既存URLを変更せずに本番HTMLに再生成する。

```sh
# 最新3リポジトリからの本番ビルドと検証のみ。DNS・公開先を変更しない。
npm run sync:production -- /path/to/toi /path/to/ehon /path/to/nayami

# 本番切替が承認され、対象ドメインの割当が済んだ後だけ実行する。
WRANGLER_BIN=/path/to/existing/wrangler npm run sync:production -- /path/to/toi /path/to/ehon /path/to/nayami --deploy=toi,ehon,nayami,apex
```

同期は元リポジトリの最新コミットを独立した一時 worktree に取得するため、選書作業中の変更を取り込まない。
本番ビルドは `dist/production` に出力し、サイトマップに含まれるページだけ index,follow とする。
書影の原画像は公開済みファイルからハッシュを確認して取得し、元のAmazonリンク・書影・構造化データ・URLを比較する。
公開時は既存の認証済みWranglerを使い、コードとデータのコミットが変化したサイトだけ配信する。
公開内容をルート・robots.txt・サイトマップ・詳細・代表書影で確認してから同期済み状態を保存する。
旧GitHub Pagesは編集元とロールバックのため、停止しない。旧リポジトリや本番書影を統合コードのリポジトリに複製しない。
