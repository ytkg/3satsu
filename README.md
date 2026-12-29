# 3冊。

[![Line coverage](https://ytkg.github.io/3satsu/coverage.svg)](https://github.com/ytkg/3satsu/actions/workflows/ci.yml)

1つのReact・TypeScriptのコードベースと選書データから、8つの独立した静的サイトを生成する選書シリーズです。旧リポジトリは不要です。

- [3冊。](https://3satsu.com/) — シリーズの入口
- [その問いに、3冊。](https://toi.3satsu.com/) — 日々の問い
- [その子に、3冊。](https://ehon.3satsu.com/) — 絵本
- [その悩みに、3冊。](https://nayami.3satsu.com/) — 悩みと読書の目的
- [その作家を、3冊で。](https://author.3satsu.com/) — 作家への入口
- [その街を、3冊で。](https://city.3satsu.com/) — 小説の舞台
- [その仕事を、3冊で。](https://job.3satsu.com/) — 職業を描く小説・ノンフィクション
- [3冊。ダッシュボード](https://dashboard.3satsu.com/) — 公開選書の各種集計・進捗

## 開発

CIと同じNode.js 26 LTS系を推奨。依存はリポジトリ内だけに導入します。

```sh
npm ci
npm run format
npm run lint
npm run format:check
npm run typecheck
npm run build
npm test
npm run test:coverage
```

実データを使ったローカルプレビューや本番同期は [開発・運用手順](docs/operations.md) を参照。

## ドキュメント

- [コーディング規約](AGENTS.md)
- [アーキテクチャ](docs/architecture.md)
- [デザイン方針](docs/design.md)
- [開発・運用手順](docs/operations.md)
- [選書データ・書影・SEO](docs/catalog.md)
- [街の選書方針](docs/city.md)
