type SearchBarProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  history: string[];
  loading?: boolean;
};

export function SearchBar({
  label,
  value,
  onChange,
  onSubmit,
  history,
  loading = false,
}: SearchBarProps) {
  const historyId = `${label.toLowerCase().replace(/\s+/g, "-")}-history`;

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-mist">{label}</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none transition placeholder:text-mist/50 focus:border-sky/60 focus:bg-white/10"
          placeholder="Search city"
          value={value}
          list={history.length ? historyId : undefined}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              onSubmit();
            }
          }}
        />
        <button
          className="rounded-2xl bg-sky px-5 py-3 font-semibold text-ink transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={onSubmit}
          disabled={loading}
        >
          {loading ? "Loading..." : "Search"}
        </button>
      </div>
      {history.length > 0 && (
        <datalist id={historyId}>
          {history.map((city) => (
            <option key={city} value={city} />
          ))}
        </datalist>
      )}
      {history.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {history.map((city) => (
            <button
              key={city}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-mist transition hover:border-sky/40 hover:text-white"
              onClick={() => onChange(city)}
            >
              {city}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
