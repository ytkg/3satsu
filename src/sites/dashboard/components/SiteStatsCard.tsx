import { siteInfo } from "../../config.ts";
import { percentage, type SiteStats } from "../lib/stats.ts";
import { ProgressBar } from "./ProgressBar.tsx";
import { PublisherDistribution } from "./PublisherDistribution.tsx";

export function SiteStatsCard({ stats }: { stats: SiteStats }) {
  const info = siteInfo[stats.site];
  const uniqueRate = percentage(stats.books, stats.slots);
  const hasUniqueGoal = stats.site === "ehon" || stats.site === "nayami";
  return (
    <article className={"ui-card dashboard-site dashboard-site-" + stats.site}>
      <header>
        <h3 className="item-title">
          <a
            className="editorial-link"
            href={"https://" + info.host + "/"}
            target="_blank"
            rel="noopener noreferrer"
          >
            {info.name} ↗
          </a>
        </h3>
        {stats.updated && (
          <p className="editorial-meta mt-1">
            選書データ更新日：<time dateTime={stats.updated}>{stats.updated}</time>
          </p>
        )}
      </header>
      <dl className="dashboard-site-metrics">
        <div>
          <dt>
            {info.themeUnit === "問"
              ? "問い"
              : info.themeUnit === "人"
                ? "作家"
                : info.themeUnit === "地域"
                  ? "地域"
                  : info.themeUnit === "職業"
                    ? "職業"
                    : "テーマ"}
          </dt>
          <dd>
            {stats.themes.toLocaleString("ja-JP")}
            <small>{info.themeUnit}</small>
          </dd>
        </div>
        <div>
          <dt>掲載書籍</dt>
          <dd>
            {stats.books.toLocaleString("ja-JP")}
            <small>冊</small>
          </dd>
        </div>
        <div>
          <dt>出版社</dt>
          <dd>
            {stats.publishers.length}
            <small>社</small>
          </dd>
        </div>
      </dl>
      <div className="dashboard-progress-list">
        {stats.progress.map((progress) => (
          <ProgressBar key={progress.label} progress={progress} />
        ))}
        <div>
          <div className="dashboard-progress-label">
            <span>書籍のユニーク率</span>
            <strong className="tabular-nums">{uniqueRate.toFixed(1)}%</strong>
          </div>
          <div
            aria-hidden="true"
            className={"dashboard-bar" + (hasUniqueGoal ? " dashboard-goal-bar" : "")}
          >
            <span style={{ width: uniqueRate + "%" }} />
          </div>
          <p className="editorial-meta mt-1">
            {stats.books.toLocaleString("ja-JP")} ISBN ÷ {stats.slots.toLocaleString("ja-JP")}{" "}
            選書枠{hasUniqueGoal && "・目標 70%"}
          </p>
        </div>
      </div>
      <details className="dashboard-details">
        <summary>出版社の内訳（{stats.publishers.length}社）</summary>
        <PublisherDistribution publishers={stats.publishers} total={stats.books} />
      </details>
    </article>
  );
}
