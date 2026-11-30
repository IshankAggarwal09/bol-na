import { useEffect, useRef, useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { FillerChart } from "./FillerChart";

/**
 * ScoreScreen — Session Report with 2-column desktop layout.
 * Left: circular score (160px diameter) + rating label badge.
 * Right: filler word bar chart and feedback bullets with arrow icons.
 * Bottom: full width on mobile, centered max 400px on desktop Try Again button.
 * Thin decorative violet top border line.
 * @param {{ score: number, patienceFinal: number, allAnalyses: array, onRetry: function }} props
 */
export function ScoreScreen({ score, patienceFinal, allAnalyses, onRetry }) {
  const [displayed, setDisplayed] = useState(0);
  const rafRef = useRef(null);

  // Animate score counter
  useEffect(() => {
    let start = null;
    const duration = 1200;
    const target = Math.max(0, Math.min(100, score));

    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setDisplayed(Math.round(eased * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [score]);

  // SVG arc for score (160px diameter)
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayed / 100) * circumference;

  const scoreColor =
    displayed >= 70
      ? "#10b981" // emerald
      : displayed >= 45
      ? "#f59e0b" // amber
      : "#f43f5e"; // rose

  // Rating label (Excellent / Good / Needs Work) as a large colored badge
  const ratingLabel =
    displayed >= 70 ? "Excellent" : displayed >= 45 ? "Good" : "Needs Work";

  const ratingBadgeClass =
    displayed >= 70
      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-emerald-500/20"
      : displayed >= 45
      ? "bg-amber-500/20 text-amber-400 border-amber-500/40 shadow-amber-500/20"
      : "bg-rose-500/20 text-rose-400 border-rose-500/40 shadow-rose-500/20";

  // Aggregate filler counts across all turns
  const combinedFillerCounts = {};
  allAnalyses.forEach((a) => {
    Object.entries(a.fillerCounts).forEach(([word, count]) => {
      combinedFillerCounts[word] = (combinedFillerCounts[word] || 0) + count;
    });
  });

  const totalFillers = allAnalyses.reduce((s, a) => s + a.totalFillers, 0);
  const anyShortTurn = allAnalyses.some((a) => a.wordCount < 5);

  // Conditional feedback
  const feedbackPoints = [];
  if (totalFillers > 4) {
    feedbackPoints.push(
      "You used filler words too often. Try pausing silently instead of filling the gap."
    );
  }
  if (anyShortTurn) {
    feedbackPoints.push(
      "Some of your replies were too short. A complete sentence shows more confidence."
    );
  }
  if (patienceFinal > 70) {
    feedbackPoints.push(
      "Great job staying composed. Your manager's patience held up well."
    );
  }
  if (feedbackPoints.length === 0) {
    feedbackPoints.push("Well done! You handled the conversation effectively.");
  }

  return (
    <div className="relative min-h-screen bg-[#0a0f1e] flex flex-col items-center justify-start py-10 px-4 animate-slideUp">
      {/* Decorative top border line in violet-500 */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-violet-500 to-transparent shadow-[0_0_12px_rgba(139,92,246,0.8)]" />

      {/* Subtle background glow */}
      <div
        className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[340px] rounded-full blur-3xl opacity-15"
        style={{
          background:
            "radial-gradient(circle, rgba(139,92,246,0.8) 0%, rgba(99,102,241,0.25) 50%, transparent 75%)",
        }}
      />

      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center">
        {/* Header */}
        <h1 className="font-syne text-3xl font-extrabold text-white mb-1.5 text-center tracking-tight">
          Session Report
        </h1>
        <p className="text-slate-400 text-sm mb-8 text-center max-w-md">
          Performance analysis and conversational breakdown from your practice simulation
        </p>

        {/* 2-Column layout on desktop */}
        <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch mb-8">
          {/* Left Column: Circular Score graphic (160px) + Badge */}
          <div className="md:col-span-5 bg-gradient-to-br from-[#111827] to-[#1f2937] border border-slate-700/80 rounded-2xl p-6 flex flex-col items-center justify-center shadow-lg relative overflow-hidden">
            <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-6">
              Overall Score
            </p>

            <div className="relative flex items-center justify-center mb-6">
              <svg
                width="160"
                height="160"
                viewBox="0 0 160 160"
                className="rotate-[-90deg]"
              >
                {/* Background track */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="12"
                />
                {/* Animated arc */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={scoreColor}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  style={{
                    transition: "stroke-dashoffset 0.05s linear",
                    filter: `drop-shadow(0 0 8px ${scoreColor}80)`,
                  }}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="font-syne text-[48px] font-extrabold text-white leading-none tabular-nums">
                  {displayed}
                </span>
                <span className="text-xs text-slate-400 font-medium mt-1">out of 100</span>
              </div>
            </div>

            {/* Rating badge */}
            <div
              className={`px-5 py-1.5 rounded-full border text-sm font-bold tracking-wide shadow-md ${ratingBadgeClass}`}
            >
              {ratingLabel}
            </div>
          </div>

          {/* Right Column: Filler breakdown and feedback */}
          <div className="md:col-span-7 flex flex-col gap-5">
            {/* Filler chart card */}
            <div className="bg-gradient-to-br from-[#111827] to-[#1f2937] border border-slate-700/80 rounded-2xl p-5 shadow-lg">
              <FillerChart fillerCounts={combinedFillerCounts} />
            </div>

            {/* Feedback card */}
            <div className="bg-gradient-to-br from-[#111827] to-[#1f2937] border border-slate-700/80 rounded-2xl p-5 shadow-lg flex-1">
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-3.5 font-semibold">
                What to improve
              </p>
              <ul className="space-y-3">
                {feedbackPoints.map((point, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-0.5 p-1 rounded-full bg-violet-950/80 border border-violet-500/30 text-violet-400 shrink-0">
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </span>
                    <span className="text-sm text-white leading-relaxed font-normal">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Try Again Button: full width on mobile, centered max 400px on desktop with violet gradient */}
        <div className="w-full flex justify-center mt-2">
          <button
            onClick={onRetry}
            className="w-full sm:max-w-[400px] py-4 px-8 bg-gradient-to-r from-violet-600 via-indigo-600 to-violet-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-base rounded-xl transition-all duration-300 shadow-[0_0_25px_rgba(139,92,246,0.35)] hover:shadow-[0_0_35px_rgba(139,92,246,0.55)] hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-2 cursor-pointer border border-violet-400/30"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    </div>
  );
}
