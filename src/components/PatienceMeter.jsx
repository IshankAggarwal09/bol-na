/**
 * PatienceMeter — horizontal progress bar that changes color based on value.
 * Green > 60%, Amber 40–60%, Red < 40%
 * @param {{ value: number }} props — value is 0–100
 */
export function PatienceMeter({ value }) {
  const clamped = Math.max(0, Math.min(100, value));

  const barColor =
    clamped > 60
      ? "bg-emerald-500"
      : clamped > 40
      ? "bg-amber-500"
      : "bg-rose-500";

  const glowColor =
    clamped > 60
      ? "shadow-[0_0_12px_rgba(16,185,129,0.5)]"
      : clamped > 40
      ? "shadow-[0_0_12px_rgba(245,158,11,0.5)]"
      : "shadow-[0_0_12px_rgba(244,63,94,0.5)]";

  const label = clamped > 60 ? "Calm" : clamped > 40 ? "Tense" : "Angry";

  const badgeStyle =
    clamped > 60
      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
      : clamped > 40
      ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
      : "bg-rose-500/20 text-rose-400 border border-rose-500/30";

  return (
    <div className="w-full max-w-sm mx-auto px-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-bold text-white tracking-wide">
          Manager's Patience
        </span>
        <span
          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full transition-all duration-500 ${badgeStyle}`}
        >
          {label}
        </span>
      </div>
      <div className="w-full bg-slate-800/90 border border-slate-700/60 rounded-full h-3 overflow-hidden p-[1px]">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-in-out ${barColor} ${glowColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
