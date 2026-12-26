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
