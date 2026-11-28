import { useState } from "react";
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
    <div className="min-h-screen bg-slate-900">
      {/* ── Screen 1: Scenario Selection ──────────────────────────────── */}
      {screen === SCREEN.SELECTION && (
        <div className="min-h-screen bg-slate-900 flex flex-col px-4 pt-10 pb-8 animate-slideUp">
          {/* Header */}
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
                  />
                </svg>
              </div>
              <h1 className="text-2xl font-black text-white tracking-tight">
                Bol Na
              </h1>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
              Practice real conversations in a safe space. Pick a scenario below and hold the mic button to speak.
            </p>
          </div>

          {/* Scenario label */}
          <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-4">
            Choose a scenario
          </p>

          {/* Cards */}
          <div className="flex flex-col gap-3">
            {allScenarios.map((scenario) => (
              <ScenarioCard
                key={scenario.id}
                scenario={scenario}
                onSelect={handleSelectScenario}
              />
            ))}
          </div>

          {/* Footer */}
          <p className="mt-auto pt-10 text-center text-xs text-slate-600">
            100% private · runs in your browser · no data sent
          </p>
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
