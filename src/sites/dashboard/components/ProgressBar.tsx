import { percentage, type Progress } from "../lib/stats.ts";

export function ProgressBar({ progress }: { progress: Progress }) {
  const rate = percentage(progress.count, progress.total);
  return (
    <div>
      <div className="dashboard-progress-label">
        <span>{progress.label}</span>
        <span className="tabular-nums">
          {progress.count.toLocaleString("ja-JP")} / {progress.total.toLocaleString("ja-JP")}{" "}
          {progress.unit}
          <small className="ml-2 editorial-meta">{rate.toFixed(1)}%</small>
        </span>
      </div>
      <progress
        className="dashboard-progress"
        max={progress.total || 1}
        value={progress.count}
        aria-label={progress.label}
      />
    </div>
  );
}
