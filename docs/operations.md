# 開発・運用

## ローカルでの実データ確認

選書元の3リポジトリを用意する。以下の入力は順に問い、絵本、悩みの作業コピー。

```sh
node --import tsx scripts/import-snapshots.ts /path/to/toi /path/to/ehon /path/to/nayami /tmp/3satsu-import
npm run build:staging -- /tmp/3satsu-import /path/to/toi /path/to/ehon /path/to/nayami
npm run preview:apex
npm run preview:dashboard
npm run preview:toi
npm run preview:ehon
npm run preview:nayami
npm run preview:city
npm run preview:job
```

ステージング出力は `dist/staging/<site>`。noindex、非アフィリエイト、書影は検証用表示とし、外部に公開しない。各ルートのHTML、リンク、アセットを検証する。旧検証用Worker・ドメインは廃止済み。

## 本番同期

現行の本番は `3satsu.com` と `www.3satsu.com` が `3satsu-apex`、各サブドメインが `3satsu-toi`、`3satsu-ehon`、`3satsu-nayami`。作家サイト `author.3satsu.com` は既存の `3satsu-stage-author` Workerを本番に昇格して配信する。街サイト `city.3satsu.com` は `3satsu-city` Worker、仕事サイト `job.3satsu.com` は `3satsu-job` Worker。公開選書ダッシュボードは `dashboard.3satsu.com` の `3satsu-dashboard` Worker。

```sh
# 最新の公開mainを取得して生成・検証のみ
npm run sync:production -- /path/to/toi /path/to/ehon /path/to/nayami

# 認証済みWranglerで本番へ（既存ドメインの通常更新のみ）
WRANGLER_BIN=/path/to/existing/wrangler npm run sync:production -- /path/to/toi /path/to/ehon /path/to/nayami --deploy=job,city,toi,ehon,nayami,author,apex,dashboard
```

最新の公開mainを独立した一時worktreeから取り込み、未コミットの編集を混ぜない。入力のリビジョン、元データとの整合性、URL、書影のハッシュ、選書理由、購入リンク、構造化データ、サイトマップと無料枠上限を検証。出力は `dist/production/<site>`。Wrangler設定はビルドから生成し、手で変更しない。

リビジョン単位で更新が必要なWorkerを配信。任意のサイトの本番更新時には、6サイト分を集計するダッシュボードを同期対象に追加し、同一リビジョンの場合は配信を省略する。生成・検証のみの場合は配信しない。公開後はHTTPS、robots.txt、sitemap.xml、代表的なテーマ・書籍・書影と生成内容の一致を確認してから同期状態を保存する。配信直後のキャッシュ・反映遅延は最大4回の確認で再試行し、再デプロイしない。OSの名前解決がENOTFOUNDの場合に限り、設定済みDNSリゾルバーのIPv4応答を使って同じHTTPSホストに接続する。証明書検証、HTTPステータス、noindex、内容のハッシュ一致は維持し、失敗時は同期済みとして記録しない。Cloudflareが挿入するAnalyticsビーコンの差は許容する。

新しいサブサイトの初回本番公開ではカスタムドメインをWrangler生成設定から登録し、HTTPSの検証完了後に入口・姉妹リンクを更新する。他の新たなDNS変更・旧Pages停止・旧リポジトリ削除は別判断。旧Pagesは編集元と復旧用に保持する。障害が続く場合は実際のWorkerの配信状態とリビジョンを確認し、必要な場合に限り承認を得て復旧する。

## 依存更新

DependabotでnpmとGitHub Actionsを定期確認する。更新PRはCIが通ったことと変更内容を確認してからマージし、自動マージしない。

## カバレッジ

`npm run test:coverage` でアプリコード（src/、テストファイルを除く）のV8カバレッジを計測する。scripts/ は計測対象外だが、テストは引き続き実行する。CIはHTMLとJSONのレポートをアーティファクトとして保存。mainへのpushでCIに成功した場合、行カバレッジのSVGだけをGitHub Pagesへ公開し、READMEの数値バッジを更新する。バッジ画像自体のコミットは不要。
