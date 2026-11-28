import { useCallback, useEffect, useRef, useState } from "react";
import { AudioVisualiser } from "./AudioVisualiser";
import { ChatBubble } from "./ChatBubble";
import { PatienceMeter } from "./PatienceMeter";
import { SpeakButton } from "./SpeakButton";
import { Toast } from "./Toast";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "../hooks/useSpeechSynthesis";
import { managerScenario } from "../data/scenarios";
import {
  analyseTranscript,
  calculatePatienceDelta,
  calculateFinalScore,
  isDevanagari,
  hasGarbledInput,
} from "../utils/scoring";

const TOTAL_TURNS = managerScenario.turns.length;
const MAX_RECORD_MS = 30_000; // 30 s auto-stop

/**
 * ConversationScreen — the core voice interaction screen.
 * @param {{ scenario: object, onComplete: function }} props
 */
export function ConversationScreen({ scenario, onComplete }) {
  const [turnIndex, setTurnIndex] = useState(0);
  const [patience, setPatience] = useState(80);
  const [messages, setMessages] = useState([]);
  const [toast, setToast] = useState(null);
  const [phase, setPhase] = useState("ai_speaking"); // ai_speaking | user_turn | processing
  const [interimText, setInterimText] = useState("");
  const [textFallback, setTextFallback] = useState("");
  const allAnalysesRef = useRef([]);
  const patienceRef = useRef(80);
  const autoStopTimerRef = useRef(null);
  const chatEndRef = useRef(null);
  const streamRef = useRef(null);

  const { transcript, finalTranscript, isListening, start, stop, supported } =
    useSpeechRecognition();
  const { speak, isSpeaking } = useSpeechSynthesis();

  // Keep patience ref in sync
  useEffect(() => {
    patienceRef.current = patience;
  }, [patience]);

  // Scroll chat to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Mirror interim transcript into display
  useEffect(() => {
    setInterimText(transcript);
  }, [transcript]);

  // ── Speak the first AI line on mount ──────────────────────────────────────
  useEffect(() => {
    const firstLine = managerScenario.turns[0].aiLine;
    setMessages([{ role: "ai", text: firstLine }]);
    setPhase("ai_speaking");
    speak(firstLine);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After AI finishes speaking, hand control to user
  useEffect(() => {
    if (!isSpeaking && phase === "ai_speaking") {
      setPhase("user_turn");
    }
  }, [isSpeaking, phase]);

  // ── Show toast helper ─────────────────────────────────────────────────────
  const showToast = useCallback(
    (msg, type = "error") => {
      setToast({ message: msg, type });
      setTimeout(() => setToast(null), 4000);
    },
    []
  );

  // ── Request mic stream for AudioVisualiser ────────────────────────────────
  const acquireStream = useCallback(async () => {
    if (streamRef.current) return streamRef.current;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = s;
      return s;
    } catch {
      return null;
    }
  }, []);

  // ── Start recording ───────────────────────────────────────────────────────
  const handleStartRecording = useCallback(async () => {
    if (phase !== "user_turn") return;
    await acquireStream();
    start();
    // Auto-stop after 30s
    autoStopTimerRef.current = setTimeout(() => {
      stop();
    }, MAX_RECORD_MS);
  }, [phase, start, stop, acquireStream]);

  // ── Stop recording & process response ─────────────────────────────────────
  const handleStopRecording = useCallback(() => {
    clearTimeout(autoStopTimerRef.current);
    stop();
  }, [stop]);

  // Process the final transcript when isListening transitions to false
  const prevListeningRef = useRef(false);
  useEffect(() => {
    if (prevListeningRef.current === true && !isListening) {
      processUserInput(finalTranscript);
    }
    prevListeningRef.current = isListening;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening]);

  // ── Process text fallback (when STT unsupported) ──────────────────────────
  const handleTextSubmit = useCallback(() => {
    if (textFallback.trim().length < 3) {
      showToast("Please type at least a few words.", "warning");
      return;
    }
    processUserInput(textFallback.trim());
    setTextFallback("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textFallback]);

  // ── Core state machine ─────────────────────────────────────────────────────
  const processUserInput = useCallback(
    (rawText) => {
      setInterimText("");

      // Guard: too short
      if (!rawText || rawText.trim().length < 3) {
        showToast("Too quiet! Speak closer to the mic.", "error");
        speak("Too quiet! Please speak closer to the mic.");
        setPhase("user_turn");
        return;
      }

      // Guard: garbled input
      if (hasGarbledInput(rawText)) {
        const msg = "Sorry, I didn't catch that — can you say it again?";
        speak(msg);
        setMessages((prev) => [...prev, { role: "ai", text: msg }]);
        setPhase("ai_speaking");
        return;
      }

      // Devanagari is accepted; just log and proceed
      const hindiOnly = isDevanagari(rawText);

      // ── Add user bubble ──
      setMessages((prev) => [...prev, { role: "user", text: rawText }]);

      // ── Analyse filler words ──
      const analysis = analyseTranscript(rawText);
      allAnalysesRef.current.push(analysis);
      const delta = calculatePatienceDelta(analysis, turnIndex);
      const newPatience = Math.max(0, Math.min(100, patienceRef.current + delta));
      setPatience(newPatience);
      patienceRef.current = newPatience;

      const nextTurnIndex = turnIndex + 1;

      // ── Check if scenario is complete ──
      if (nextTurnIndex >= TOTAL_TURNS) {
        // The last AI line was turn TOTAL_TURNS - 1 (already shown after the previous user reply).
        // Compute score and go to result screen.
        const score = calculateFinalScore(newPatience, allAnalysesRef.current);
        setTimeout(() => {
          onComplete({ score, patienceFinal: newPatience, allAnalyses: allAnalysesRef.current });
        }, 600);
        return;
      }

      // ── Advance to next AI turn ──
      const nextAiLine = managerScenario.turns[nextTurnIndex].aiLine;
      setTurnIndex(nextTurnIndex);
      setPhase("ai_speaking");

      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          { role: "ai", text: nextAiLine },
        ]);
        speak(nextAiLine);
      }, 400);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [turnIndex, speak, showToast, onComplete]
  );

  // ── Cleanup on unmount ─────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      clearTimeout(autoStopTimerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const currentTurnDisplay = Math.min(turnIndex + 1, TOTAL_TURNS);
  const isBusy = phase === "ai_speaking" || phase === "processing";

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col overflow-hidden">
      {/* ── Unsupported browser banner ───────────────────────────────────── */}
      {!supported && (
        <div className="bg-amber-800/90 text-amber-100 text-xs text-center px-4 py-2 font-medium z-50">
          🎙️ Please open in Chrome for voice to work
        </div>
      )}

      {/* ── Top Bar ─────────────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-4 pt-5 pb-3 shrink-0">
        <h2 className="text-sm font-semibold text-slate-300 flex-1 leading-snug pr-2 line-clamp-1">
          {scenario.title}
        </h2>
        <span className="shrink-0 text-xs text-slate-500 bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700 tabular-nums">
          Turn {currentTurnDisplay} of {TOTAL_TURNS}
        </span>
      </header>

      {/* ── Chat Bubbles ────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1" style={{ minHeight: 0 }}>
        {messages.map((msg, i) => (
          <ChatBubble key={i} message={msg} animate={i === messages.length - 1} />
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* ── Bottom Panel ─────────────────────────────────────────────────── */}
      <div className="shrink-0 flex flex-col items-center gap-5 px-4 pb-8 pt-4 bg-gradient-to-t from-slate-900 via-slate-900/95 to-transparent">
        {/* AudioVisualiser */}
        <AudioVisualiser isListening={isListening} stream={streamRef.current} />

        {/* Interim transcript */}
        {isListening && interimText && (
          <p className="text-slate-500 text-sm italic text-center max-w-xs leading-snug animate-fadeIn px-4">
            "{interimText}"
          </p>
        )}

        {/* Patience meter */}
        <PatienceMeter value={patience} />

        {/* Text fallback for unsupported browsers */}
        {!supported && (
          <div className="w-full max-w-sm flex gap-2">
            <input
              type="text"
              value={textFallback}
              onChange={(e) => setTextFallback(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !isBusy && handleTextSubmit()}
              placeholder="Type your reply…"
              disabled={isBusy}
              className="flex-1 bg-slate-800 border border-slate-600 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-40"
            />
            <button
              onClick={handleTextSubmit}
              disabled={isBusy || textFallback.trim().length < 3}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 rounded-xl text-sm font-medium text-white transition-colors"
            >
              Send
            </button>
          </div>
        )}

        {/* SpeakButton */}
        {supported && (
          <SpeakButton
            onStart={handleStartRecording}
            onStop={handleStopRecording}
            isListening={isListening}
            disabled={isBusy}
          />
        )}
      </div>

      {/* ── Toast ────────────────────────────────────────────────────────── */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
