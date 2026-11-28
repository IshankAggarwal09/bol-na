/**
 * PatienceMeter — horizontal progress bar that changes color based on value.
 * Green > 60%, Amber 40–60%, Red < 40%
 * @param {{ value: number }} props — value is 0–100
 */
export function PatienceMeter({ value }) {
  const clamped = Math.max(0, Math.min(100, value));

  const barColor =
    clamped > 60
      ? "bg-green-500"
      : clamped > 40
      ? "bg-amber-500"
      : "bg-red-500";

  const glowColor =
    clamped > 60
      ? "shadow-green-500/30"
      : clamped > 40
      ? "shadow-amber-500/30"
      : "shadow-red-500/30";

  const label =
    clamped > 60 ? "Calm" : clamped > 40 ? "Getting Annoyed" : "Very Annoyed";

  return (
    <div className="w-full max-w-sm mx-auto px-4">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-slate-400 font-medium tracking-wide">
          Manager's Patience
        </span>
        <span
          className={`text-xs font-semibold transition-colors duration-500 ${
            clamped > 60
              ? "text-green-400"
              : clamped > 40
              ? "text-amber-400"
              : "text-red-400"
          }`}
        >
          {label}
        </span>
      </div>
      <div className="w-full bg-slate-700/60 rounded-full h-2.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-in-out shadow-sm ${barColor} ${glowColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
