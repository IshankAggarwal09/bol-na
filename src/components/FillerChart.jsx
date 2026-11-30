const ALL_FILLERS = ["umm", "uh", "like", "matlab", "basically", "actually"];

/**
 * FillerChart — bar chart for filler word counts.
 * Must always show even when filler count is zero.
 * If zero fillers detected, show the bars at 0 height with a green label below saying "Clean — no fillers detected!"
 * Show one bar per filler type: umm, uh, like, matlab, basically, actually.
 * @param {{ fillerCounts: Record<string,number> }} props
 */
export function FillerChart({ fillerCounts = {} }) {
  const counts = ALL_FILLERS.map((f) => ({
    word: f,
    count: fillerCounts[f] || 0,
  }));

  const total = counts.reduce((acc, curr) => acc + curr.count, 0);
  const maxCount = Math.max(...counts.map((c) => c.count), 1);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
          Filler Breakdown
        </p>
        <span className="text-xs font-medium text-slate-400">
          Total: <span className="text-white font-bold">{total}</span>
        </span>
      </div>

      <div className="grid grid-cols-6 gap-2 h-24 items-end pt-2 pb-1 border-b border-slate-700/60">
        {counts.map(({ word, count }, i) => {
          const heightPct = count > 0 ? (count / maxCount) * 100 : 0;
          return (
            <div
              key={word}
              className="flex flex-col items-center justify-end h-full gap-1 group"
            >
              <span className="text-[11px] text-slate-400 font-semibold tabular-nums">
                {count}
              </span>
              <div className="w-full bg-slate-800/80 rounded-t-md h-16 flex items-end overflow-hidden p-0.5">
                <div
                  className={`w-full rounded-t-sm transition-all duration-700 origin-bottom ${
                    count > 0
                      ? "bg-gradient-to-t from-violet-600 to-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.3)] animate-barGrow"
                      : "bg-slate-700/40 h-1"
                  }`}
                  style={{
                    height: count > 0 ? `${Math.max(heightPct, 12)}%` : "3px",
                  }}
                />
              </div>
              <span className="text-[11px] text-slate-400 font-medium truncate w-full text-center">
                {word}
              </span>
            </div>
          );
        })}
      </div>

      {total === 0 && (
        <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 py-1.5 px-3 rounded-lg">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span>Clean — no fillers detected!</span>
        </div>
      )}
    </div>
  );
}
