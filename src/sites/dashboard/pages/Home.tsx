import { heading, sectionHeading } from "../../../components/styles.ts";
import { SiteStatsCard } from "../components/SiteStatsCard.tsx";
import { PublisherDistribution } from "../components/PublisherDistribution.tsx";
import type { Dashboard } from "../lib/stats.ts";

export function Home({ dashboard }: { dashboard: Dashboard }) {
  return (
    <>
      <header className="pb-6 sm:pb-8 border-b border-line">
        <h1 className={heading}>選書ダッシュボード</h1>
        <p className="editorial-copy mt-3">
          3冊シリーズの現在地。公開中の選書データから、各サイトの掲載数や選書の見直し、出版社の分布を集計しています。
        </p>
      </header>
      <section className="mt-8" aria-labelledby="overview">
        <h2 id="overview" className={sectionHeading}>
          シリーズ全体
        </h2>
        <dl className="dashboard-overview mt-5">
          <div>
            <dt>掲載書籍（サイト別合計）</dt>
            <dd>
              {dashboard.books.toLocaleString("ja-JP")}
              <small>冊</small>
            </dd>
          </div>
          <div>
            <dt>重複を除くISBN数</dt>
            <dd>
              {dashboard.uniqueBooks.toLocaleString("ja-JP")}
              <small>冊</small>
            </dd>
          </div>
          <div>
            <dt>出版社</dt>
            <dd>
              {dashboard.publishers.length}
              <small>社</small>
            </dd>
          </div>
          <div>
            <dt>選書枠（延べ掲載数）</dt>
            <dd>
              {dashboard.slots.toLocaleString("ja-JP")}
              <small>枠</small>
            </dd>
          </div>
        </dl>
        <p className="editorial-meta mt-3">
          同じISBNは各サイトで1冊として数え、サイト間の重複を除いた数も別に表示します。異なる版は別のISBNです。
        </p>
      </section>
      <section className="mt-10" aria-labelledby="sites">
        <h2 id="sites" className={sectionHeading}>
          サイト別の進捗
        </h2>
        <div className="grid items-start gap-5 md:grid-cols-2 mt-5">
          {dashboard.sites.map((stats) => (
            <SiteStatsCard key={stats.site} stats={stats} />
          ))}
        </div>
        <p className="editorial-meta mt-3">
          見直しは現在の公開選書と一致する見直し済み記録のみ。悩みは読書の目的ごとの3冊を1セットと数えます。
        </p>
      </section>
      <section className="mt-10" aria-labelledby="publishers">
        <h2 id="publishers" className={sectionHeading}>
          出版社の分布
        </h2>
        <p className="editorial-copy mt-3">
          同じ本を複数のサイトで紹介している場合は、紹介先ごとに1冊として集計しています。
        </p>
        <div className="dashboard-overall-publishers mt-4">
          <PublisherDistribution
            publishers={dashboard.publishers.slice(0, 10)}
            total={dashboard.books}
          />
          {dashboard.publishers.length > 10 && (
            <details className="dashboard-details">
              <summary>残り {dashboard.publishers.length - 10} 社の内訳</summary>
              <PublisherDistribution
                publishers={dashboard.publishers.slice(10)}
                total={dashboard.books}
              />
            </details>
          )}
        </div>
      </section>
    </>
  );
}
