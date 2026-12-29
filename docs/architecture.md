# アーキテクチャ

Reactのサーバー側静的HTML生成と、ViteでビルドしたCSS・JavaScriptを使用する。各ドメインは独立したCloudflare Workers Static Assetsに配信する。サーバーやDBは不要。

```text
src/
  components/              共通UI（1コンポーネント1ファイル）
  lib/                     書誌モデル、型、検索・フィルター処理
  sites/
    config.ts              サイト設定の登録
    index.ts               サイトのページ・ルートの登録
    apex/
      pages/
      components/
      config.ts
    toi/                   pages/、components/、lib/、assets/、config.ts
    ehon/                  pages/、assets/、config.ts
    nayami/                pages/、components/、lib/、assets/、config.ts
    author/                pages/、components/、lib/、assets/、config.ts
    city/                  pages/、lib/、data/、assets/、config.ts
    dashboard/             pages/、components/、lib/、config.ts
    shared/pages/          共通の本一覧、本詳細、テーマ詳細、Aboutなど
  favicons/
  style.css                共通スタイルとサイト別テーマ
catalog/                   問い・絵本・悩みの選書データ・書影・公開互換情報
scripts/                   書誌取り込み、静的ページ生成、同期・検証
docs/                      設計・運用ドキュメント
```

サイト独自の挙動はサイトで定義し、共通ページは設定やpropsを受け取る。共通コンポーネントは個別サイトの処理へ直接依存しない。特定サイトの閉鎖・追加は登録と配信先の設定を明示的に変更する（自動でDNS・Workerを削除しない）。

すべてのサイトの選書の編集元は本リポジトリ。問い・絵本・悩みは catalog/ 以下、作家・街・仕事は各サイトの data/・assets/ 以下を読み込み、ISBN単位の書誌マスターに整理し、サイト別の選書と元データを維持して静的生成する。旧リポジトリや旧生成HTMLはビルドに不要。
