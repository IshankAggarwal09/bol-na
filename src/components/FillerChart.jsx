/**
 * FillerChart — bar chart for filler word counts.
 * Only shows fillers with count > 0.
 * @param {{ fillerCounts: Record<string,number> }} props
 */
export function FillerChart({ fillerCounts }) {
  const entries = Object.entries(fillerCounts).filter(([, count]) => count > 0);
  const maxCount = Math.max(...entries.map(([, c]) => c), 1);

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-slate-500">
        <svg
          className="w-10 h-10 mb-2 text-green-500/60"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p className="text-sm text-green-400 font-medium">No filler words used!</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <p className="text-xs text-slate-400 uppercase tracking-wider mb-4 font-medium">
        Filler Word Usage
      </p>
      <div className="flex items-end gap-3 h-28">
        {entries.map(([word, count], i) => {
          const heightPct = (count / maxCount) * 100;
          return (
            <div
              key={word}
              className="flex-1 flex flex-col items-center gap-1.5"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <span className="text-xs text-slate-400 font-semibold tabular-nums">
                {count}
              </span>
              <div className="w-full bg-slate-700/50 rounded-t-sm overflow-hidden">
                <div
                  className="w-full bg-gradient-to-t from-red-600 to-red-400 rounded-t-sm animate-barGrow origin-bottom"
                  style={{
                    height: `${Math.max(heightPct, 8)}px`,
                    minHeight: "6px",
                    maxHeight: "80px",
                  }}
                />
              </div>
              <span className="text-xs text-slate-500 font-mono">{word}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
