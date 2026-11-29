import { Briefcase, Home, Mic, MessageSquare, Clock } from "lucide-react";

const SCENARIO_ICONS = {
  manager: Briefcase,
  landlord: Home,
  meeting: Mic,
};

/**
 * ScenarioCard — renders a single scenario card with icon, difficulty badge, and duration tag.
 * @param {{ scenario: object, onSelect: function }} props
 */
export function ScenarioCard({ scenario, onSelect }) {
  const Icon = SCENARIO_ICONS[scenario.id] || Mic;

  const difficultyStyles = {
    Hard: "bg-gradient-to-r from-rose-500/25 to-red-500/20 text-rose-400 border border-rose-500/30",
    Moderate: "bg-gradient-to-r from-amber-500/25 to-yellow-500/20 text-amber-400 border border-amber-500/30",
  };

  return (
    <button
      onClick={() => onSelect(scenario)}
      className={`group relative w-full text-left bg-gradient-to-br from-[#111827] to-[#1f2937] border border-slate-700 rounded-2xl p-5 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-violet-500/50 ${
        scenario.available
          ? "hover:border-violet-500 hover:-translate-y-[2px] hover:shadow-[0_8px_30px_rgba(139,92,246,0.18)] cursor-pointer"
          : "opacity-40 cursor-not-allowed"
      }`}
    >
      {/* Coming soon overlay */}
      {!scenario.available && (
        <div className="absolute inset-0 rounded-2xl bg-[#0a0f1e]/55 flex items-center justify-center backdrop-blur-[2px] z-10">
          <span className="text-slate-500 text-xs font-semibold tracking-widest uppercase">
            Coming Soon
          </span>
        </div>
      )}

      <div className="flex items-center gap-4">
        {/* Left icon container */}
        <div className="shrink-0 w-14 h-14 rounded-xl bg-violet-950/70 border border-violet-500/20 flex items-center justify-center text-violet-400 group-hover:text-violet-300 transition-colors">
          <Icon className="w-12 h-12 p-2.5" strokeWidth={1.6} />
        </div>

        {/* Right content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-syne text-[18px] font-bold text-white leading-snug mb-3">
            {scenario.title}
          </h3>

          <div className="flex items-center justify-between gap-2">
            <span
              className={`shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                difficultyStyles[scenario.difficulty] || difficultyStyles.Moderate
              }`}
            >
              {scenario.difficulty}
            </span>

            <div className="flex items-center gap-3 text-slate-400 text-xs">
              <span className="flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5" />
                {scenario.turnsCount} turns
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {scenario.duration}
              </span>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
