import { useEffect, useRef, useState } from "react";
import { FillerChart } from "./FillerChart";

/**
 * ScoreScreen — animated circular score + filler chart + feedback + retry.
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

  // SVG arc for score
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayed / 100) * circumference;

  const scoreColor =
    displayed >= 70
      ? "#22c55e"
      : displayed >= 45
      ? "#f59e0b"
      : "#ef4444";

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

  const scoreLabel =
    displayed >= 70 ? "Excellent" : displayed >= 45 ? "Good effort" : "Keep practising";

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-start py-8 px-4 animate-slideUp">
      <h1 className="text-2xl font-bold text-slate-100 mb-1 text-center">
        Conversation Complete
      </h1>
      <p className="text-slate-400 text-sm mb-8 text-center">
        Here's how you performed in this scenario
      </p>

      {/* Circular Score */}
      <div className="relative flex items-center justify-center mb-8">
        <svg
          width="140"
          height="140"
          viewBox="0 0 140 140"
          className="rotate-[-90deg]"
        >
          {/* Background track */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#1e293b"
            strokeWidth="10"
          />
          {/* Animated arc */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={scoreColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.05s linear" }}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span
            className="text-4xl font-black tabular-nums"
            style={{ color: scoreColor }}
          >
            {displayed}
          </span>
          <span className="text-xs text-slate-400 font-medium mt-0.5">/ 100</span>
        </div>
      </div>

      <p
        className="text-lg font-semibold mb-8"
        style={{ color: scoreColor }}
      >
        {scoreLabel}
      </p>

      {/* Filler Chart */}
      <div className="w-full max-w-sm bg-slate-800/50 border border-slate-700 rounded-2xl p-5 mb-6">
        <FillerChart fillerCounts={combinedFillerCounts} />
      </div>

      {/* Feedback */}
      <div className="w-full max-w-sm bg-slate-800/50 border border-slate-700 rounded-2xl p-5 mb-8">
        <p className="text-xs text-slate-400 uppercase tracking-wider mb-3 font-medium">
          Feedback
        </p>
        <ul className="space-y-2.5">
          {feedbackPoints.map((point, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="mt-0.5 w-4 h-4 shrink-0 text-indigo-400">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </span>
              <span className="text-sm text-slate-300 leading-snug">{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Try Again */}
      <button
        onClick={onRetry}
        className="w-full max-w-sm py-3.5 px-6 bg-indigo-600 hover:bg-indigo-500 active:scale-95 rounded-xl font-semibold text-white transition-all duration-200 shadow-lg shadow-indigo-500/20"
      >
        Try Again
      </button>
    </div>
  );
}
