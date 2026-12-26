import type { ReactNode } from "react";

export type Option = { value: string; label: string };
export function Filter({
  label,
  field,
  options,
  mode = "select",
  renderChoice,
}: {
  label: string;
  field: string;
  options: Option[];
  mode?: "select" | "chips" | "goals";
  renderChoice?: (value: string, index: number) => ReactNode;
}) {
  const controls = [{ value: "", label: "すべて" }, ...options];
  const select = (
    <select
      data-filter={field}
      className="ui-control text-sm font-normal"
      aria-label={label}
      hidden={mode !== "select"}
    >
      {controls.map((o) => (
        <option key={o.value} value={o.value} data-label={o.label}>
          {o.label}
        </option>
      ))}
    </select>
  );
  if (mode === "select")
    return (
      <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold">
        {label}
        {select}
      </label>
    );
  return (
    <div
      data-filter-group={field}
      hidden={field === "subcategory" || field === "tag"}
      className="min-w-0 space-y-2"
    >
      <p className="text-sm font-semibold">{label}</p>
      {select}
      {mode === "goals" ? (
        <fieldset className="grid gap-3 sm:grid-cols-3" aria-label={label}>
          {options.map((o, i) => (
            <div key={o.value}>{renderChoice?.(o.value, i)}</div>
          ))}
        </fieldset>
      ) : (
        <fieldset className="flex flex-wrap gap-2" aria-label={label}>
          {controls.map((o) => (
            <button
              key={o.value}
              type="button"
              className="ui-chip"
              data-filter-button={field}
              data-filter-value={o.value}
              aria-pressed={!o.value}
            >
              {o.label}
              <small data-option-count className="opacity-70"></small>
            </button>
          ))}
        </fieldset>
      )}
    </div>
  );
}
