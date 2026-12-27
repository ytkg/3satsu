import { percentage, type PublisherCount } from "../lib/stats.ts";

export function PublisherDistribution({
  publishers,
  total,
}: {
  publishers: PublisherCount[];
  total: number;
}) {
  return (
    <div className="dashboard-distribution">
      <p className="editorial-meta">掲載 {total.toLocaleString("ja-JP")} 冊を出版社別に集計</p>
      <ol className="dashboard-publishers">
        {publishers.map(({ publisher, count }) => (
          <li key={publisher}>
            <div className="dashboard-publisher-label">
              <span>{publisher}</span>
              <span className="tabular-nums">
                {count.toLocaleString("ja-JP")} 冊 · {percentage(count, total).toFixed(1)}%
              </span>
            </div>
            <div aria-hidden="true" className="dashboard-bar">
              <span style={{ width: percentage(count, total) + "%" }} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
