export function SearchInput({
  label,
  placeholder,
  className = "",
}: {
  label: string;
  placeholder: string;
  className?: string;
}) {
  return (
    <label className={"flex flex-col gap-1 text-sm font-semibold " + className}>
      {label}
      <input
        type="search"
        data-query
        className="ui-control font-normal"
        placeholder={placeholder}
      />
    </label>
  );
}
