import { allScenarios } from "../data/scenarios";

/**
 * ScenarioCard — renders a single scenario card with difficulty badge, duration tag.
 * @param {{ scenario: object, onSelect: function }} props
 */
export function ScenarioCard({ scenario, onSelect }) {
  const difficultyStyles = {
    Hard: "bg-red-500/20 text-red-400 border border-red-500/30",
    Moderate: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30",
  };

  return (
    <button
      onClick={() => onSelect(scenario)}
      className="group relative w-full text-left bg-slate-800/60 hover:bg-slate-700/80 border border-slate-700 hover:border-slate-500 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:shadow-slate-900/50 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
    >
      {/* Coming soon overlay */}
      {!scenario.available && (
        <div className="absolute inset-0 rounded-2xl bg-slate-900/50 flex items-center justify-center backdrop-blur-[1px] z-10">
          <span className="text-slate-400 text-sm font-medium tracking-wide uppercase">
            Coming Soon
          </span>
        </div>
      )}

      <div className="flex items-start justify-between gap-3 mb-4">
        <h3 className="text-base font-semibold text-slate-100 leading-snug flex-1">
          {scenario.title}
        </h3>
        <span
          className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${
            difficultyStyles[scenario.difficulty] || difficultyStyles.Moderate
          }`}
        >
          {scenario.difficulty}
        </span>
      </div>

      <div className="flex items-center gap-4 text-slate-400 text-sm">
        <span className="flex items-center gap-1.5">
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          {scenario.turnsCount} turns
        </span>
        <span className="flex items-center gap-1.5">
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          {scenario.duration}
        </span>
      </div>

      {scenario.available && (
        <div className="mt-4 flex items-center gap-1.5 text-indigo-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
          <span>Start scenario</span>
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13 7l5 5m0 0l-5 5m5-5H6"
            />
          </svg>
        </div>
      )}
    </button>
  );
}
