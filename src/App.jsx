import { useState } from "react";
import { Mic, Lock } from "lucide-react";
import { allScenarios } from "./data/scenarios";
import { ScenarioCard } from "./components/ScenarioCard";
import { ConversationScreen } from "./components/ConversationScreen";
import { ScoreScreen } from "./components/ScoreScreen";
import { Toast } from "./components/Toast";

// App screens
const SCREEN = {
  SELECTION: "selection",
  CONVERSATION: "conversation",
  SCORE: "score",
};

export default function App() {
  const [screen, setScreen] = useState(SCREEN.SELECTION);
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [result, setResult] = useState(null);
  const [comingSoonToast, setComingSoonToast] = useState(false);

  const handleSelectScenario = (scenario) => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (!scenario.available) {
      setComingSoonToast(true);
      setTimeout(() => setComingSoonToast(false), 3000);
      return;
    }
    setSelectedScenario(scenario);
    setScreen(SCREEN.CONVERSATION);
  };

  const handleConversationComplete = (resultData) => {
    setResult(resultData);
    setScreen(SCREEN.SCORE);
  };

  const handleRetry = () => {
    setResult(null);
    setSelectedScenario(null);
    setScreen(SCREEN.SELECTION);
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white">
      {/* ── Screen 1: Scenario Selection ──────────────────────────────── */}
      {screen === SCREEN.SELECTION && (
        <div className="relative min-h-screen bg-[#0a0f1e] flex flex-col px-4 pt-10 pb-6 overflow-hidden animate-slideUp">
          {/* Subtle radial gradient glow */}
          <div
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[360px] rounded-full blur-3xl opacity-15"
            style={{
              background:
                "radial-gradient(circle, rgba(139,92,246,0.8) 0%, rgba(99,102,241,0.3) 50%, transparent 75%)",
            }}
          />

          <div className="relative z-10 w-full max-w-xl mx-auto flex-1 flex flex-col">
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3.5 mb-3">
                <div className="w-12 h-12 rounded-2xl bg-violet-600/20 border border-violet-500/40 flex items-center justify-center animate-violet-pulse">
                  <Mic className="w-6 h-6 text-violet-400" strokeWidth={2} />
                </div>
                <h1 className="font-syne text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Bol Na
                </h1>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
                Step into the arena. Practice real-world conversations with zero judgement and instant feedback.
              </p>
            </div>

            {/* Motivational stat / streak bar */}
            <div className="grid grid-cols-3 gap-2 mb-7">
              <div className="bg-slate-800/90 border border-slate-700/70 rounded-full py-2 px-3 text-center text-xs font-medium text-slate-400 truncate">
                🔥 0 day streak
              </div>
              <div className="bg-slate-800/90 border border-slate-700/70 rounded-full py-2 px-3 text-center text-xs font-medium text-slate-400 truncate">
                🎯 0 scenarios done
              </div>
              <div className="bg-slate-800/90 border border-slate-700/70 rounded-full py-2 px-3 text-center text-xs font-medium text-slate-400 truncate">
                ⭐ No score yet
              </div>
            </div>

            {/* Styled section heading */}
            <h2 className="font-syne text-lg font-bold text-white border-l-2 border-violet-500 pl-3 mb-4">
              Your Arena
            </h2>

            {/* Cards */}
            <div className="flex flex-col gap-3.5">
              {allScenarios.map((scenario) => (
                <ScenarioCard
                  key={scenario.id}
                  scenario={scenario}
                  onSelect={handleSelectScenario}
                />
              ))}
            </div>

            {/* Footer */}
            <footer className="mt-auto pt-8">
              <div className="border-t border-slate-800 pt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>100% private · runs in your browser · no data sent</span>
              </div>
            </footer>
          </div>
        </div>
      )}

      {/* ── Screen 2: Conversation ─────────────────────────────────────── */}
      {screen === SCREEN.CONVERSATION && selectedScenario && (
        <ConversationScreen
          key={selectedScenario.id}
          scenario={selectedScenario}
          onComplete={handleConversationComplete}
        />
      )}

      {/* ── Screen 3: Score ────────────────────────────────────────────── */}
      {screen === SCREEN.SCORE && result && (
        <ScoreScreen
          score={result.score}
          patienceFinal={result.patienceFinal}
          allAnalyses={result.allAnalyses}
          onRetry={handleRetry}
        />
      )}

      {/* Coming soon toast */}
      {comingSoonToast && (
        <Toast
          message="This scenario is coming soon! Try the manager scenario for now."
          type="info"
          onClose={() => setComingSoonToast(false)}
        />
      )}
    </div>
  );
}
