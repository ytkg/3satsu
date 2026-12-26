# 選書データ・書影・SEO

## 編集元と取り込み

- 問い: [ytkg/toi-to-3satsu](https://github.com/ytkg/toi-to-3satsu)
- 絵本: [ytkg/ehon-3satsu](https://github.com/ytkg/ehon-3satsu)
- 悩み: [ytkg/nayami-3satsu](https://github.com/ytkg/nayami-3satsu)

選書・書誌・書影許諾は各編集元で管理する。3satsuのコードリポジトリに原本や書影を重複コミットしない。取り込みは `scripts/import-snapshots.ts`、共通データ型は `src/lib/snapshot.ts`。

- `books.json`: ISBN-13ごとの書誌マスター。元IDとサイト別の版・権利情報を保持。
- `sites.json`: テーマ、選書、選書理由、元URL、公開目的。
- `conflicts.json`: ISBNが同じでも書誌表記が異なる場合の差異。
- `schemaVersion.json`: 取り込み形式のバージョン。

## 公開条件

版元ドットコムを第一候補に、個別ISBNの書影利用可否・追加条件、書誌、購入可能性を確認。表紙は元画像を改変せず、書名、著者、発行元、出典を表示する。Amazonの購入リンクは正式な紙版へのリンクを優先し、規定の開示文を維持。選定理由は本の内容とテーマの具体的な関連を伝える。

サイトごとの公開URLと既存SEO（canonical、title、description、構造化データ、サイトマップ）を保持。ビルドは元の公開サイトマップと生成結果を比較し、欠落や不正なリンクがあれば停止する。旧書影URLは原画像・既存サムネイルのまま保持する。存在しないページは404。旧apexの問いページを自動転送しない。

## 作家別サイト（検証版）

作家ごとに異なる3冊を選び、入門・主要な作品・別の一面を知る読書の入口を作る。
`src/sites/author/data/catalog.json` をISBN単位の書誌と作家別選書に分けて管理する。書影は同サイトの `assets/covers/` に原本を置き、出典、利用条件、SHA-256を記録する。
対象書籍は書影掲載条件と紙の版の販売状況を確認する。出版社の公開情報をもとに独自の選書理由を書く。
`author.3satsu.com` は検証版のカスタムドメイン。検索エンジンに登録させず、Amazonリンクに紹介タグを付けない。入口と各サイトのフッターからアクセスできる。検索登録・アフィリエイトは正式公開まで無効とする。
