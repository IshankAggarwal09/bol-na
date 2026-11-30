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
  // Phase: "ai_speaking" | "user_turn" | "processing"
  // We start as "ai_speaking" but rely on speechPendingRef to block premature
  // phase transition before the first speak() fires.
  const [phase, setPhase] = useState("ai_speaking");
  const [interimText, setInterimText] = useState("");
  const [textFallback, setTextFallback] = useState("");
  const allAnalysesRef = useRef([]);
  const patienceRef = useRef(80);
  const autoStopTimerRef = useRef(null);
  const chatEndRef = useRef(null);
  const streamRef = useRef(null);
  /**
   * speechPendingRef — true while speak() has been called but onstart hasn't fired yet.
   * Prevents the phase-transition effect from jumping to "user_turn" before speech starts.
   */
  const speechPendingRef = useRef(false);
  /**
   * hasSpokenRef — guards against React StrictMode double-invoking the mount
   * effect. StrictMode mounts → unmounts → remounts in dev, which would fire
   * speak() twice. The second call's cancel() kills the first utterance and
   * both end up with onerror: canceled. This ref ensures we only speak once.
   */
  const hasSpokenRef = useRef(false);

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

  // ── Helper: speak an AI line and hand control to user when done ────────────
  const speakAiLine = useCallback(
    (text, delayMs = 0) => {
      speechPendingRef.current = true;
      setTimeout(() => {
        speak(text, () => {
          // onEnd callback: speech finished naturally — give control to user
          speechPendingRef.current = false;
          setPhase("user_turn");
        });
        // Safety fallback: if speech NEVER fires onend (e.g. browser fully blocks
        // TTS), unlock the mic after 12 seconds so the user isn't stuck.
        // 12s is long enough for realistic utterances; previous 5s was too short
        // and caused the phase to flip BEFORE speech finished playing.
        setTimeout(() => {
          if (speechPendingRef.current) {
            console.warn("[speakAiLine] safety timeout hit — unlocking mic");
            speechPendingRef.current = false;
            setPhase("user_turn");
          }
        }, 12000);
      }, delayMs);
    },
    [speak]
  );

  // ── Speak the first AI line on mount ──────────────────────────────────────
  useEffect(() => {
    // Guard against React StrictMode double-invoke (mount→unmount→remount in dev).
    // StrictMode fires this effect TWICE in development; the second speak() call
    // starts with cancel() which silently kills the first utterance → both get
    // onerror: canceled and no audio plays.
    if (hasSpokenRef.current) return;
    hasSpokenRef.current = true;

    const firstLine = managerScenario.turns[0].aiLine;
    setMessages([{ role: "ai", text: firstLine, turn: 1 }]);
    setPhase("ai_speaking");
    // 400ms delay gives Chrome voice engine time to fully init after user gesture
    speakAiLine(firstLine, 400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    autoStopTimerRef.current = setTimeout(() => stop(), MAX_RECORD_MS);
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
        setPhase("ai_speaking");
        speakAiLine("Too quiet! Please speak closer to the mic.", 300);
        return;
      }

      // Guard: garbled input
      if (hasGarbledInput(rawText)) {
        const msg = "Sorry, I didn't catch that — can you say it again?";
        setMessages((prev) => [...prev, { role: "ai", text: msg, turn: turnIndex + 1 }]);
        setPhase("ai_speaking");
        speakAiLine(msg, 300);
        return;
      }

      // Devanagari accepted — proceed normally
      const _hindiOnly = isDevanagari(rawText);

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
          { role: "ai", text: nextAiLine, turn: nextTurnIndex + 1 },
        ]);
        speakAiLine(nextAiLine, 300);
      }, 400);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [turnIndex, speakAiLine, showToast, onComplete]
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
    <div className="min-h-screen bg-[#0a0f1e] flex flex-col overflow-hidden relative">
      {/* Subtle radial glow background */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[480px] h-[300px] rounded-full blur-3xl opacity-15"
        style={{
          background:
            "radial-gradient(circle, rgba(139,92,246,0.8) 0%, rgba(99,102,241,0.2) 60%, transparent 75%)",
        }}
      />

      {/* ── Unsupported browser banner ───────────────────────────────────── */}
      {!supported && (
        <div className="bg-amber-900/90 border-b border-amber-700/50 text-amber-100 text-xs text-center px-4 py-2 font-medium z-50">
          🎙️ Please open in Chrome for voice to work
        </div>
      )}

      {/* ── Top Bar ─────────────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-5 pt-5 pb-3 shrink-0 max-w-2xl w-full mx-auto relative z-10">
        <h2 className="font-syne text-base font-bold text-white flex-1 leading-snug pr-3 line-clamp-1">
          {scenario.title}
        </h2>
        <span className="shrink-0 text-xs font-semibold text-white bg-slate-700 px-3 py-1 rounded-full border border-slate-600/70 shadow-sm tabular-nums">
          Turn {currentTurnDisplay} of {TOTAL_TURNS}
        </span>
      </header>

      {/* ── Chat Bubbles Area ────────────────────────────────────────────── */}
      <div
        className="flex-1 overflow-y-auto px-4 py-4 max-w-2xl w-full mx-auto relative z-10"
        style={{ minHeight: 0 }}
      >
        <div className="flex flex-col">
          {messages.map((msg, i) => (
            <ChatBubble
              key={i}
              message={msg}
              animate={i === messages.length - 1}
              onReplay={msg.role === "ai" ? (text) => speak(text) : undefined}
            />
          ))}
          <div ref={chatEndRef} />
        </div>
      </div>

      {/* ── Bottom Panel ─────────────────────────────────────────────────── */}
      <div className="shrink-0 flex flex-col items-center gap-3 px-4 pb-6 pt-2 bg-gradient-to-t from-[#0a0f1e] via-[#0a0f1e]/95 to-transparent relative z-20 max-w-md w-full mx-auto">
        {/* Slim pulsing ring visualiser */}
        <AudioVisualiser isListening={isListening} stream={streamRef.current} />

        {/* Interim live transcription text */}
        {isListening && interimText && (
          <p className="text-violet-300 text-sm italic text-center max-w-xs leading-snug animate-fadeIn px-2 min-h-[20px]">
            "{interimText}"
          </p>
        )}

        {/* Patience meter */}
        <PatienceMeter value={patience} />

        {/* Text fallback for unsupported browsers */}
        {!supported && (
          <div className="w-full max-w-sm flex gap-2 mt-2">
            <input
              type="text"
              value={textFallback}
              onChange={(e) => setTextFallback(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !isBusy && handleTextSubmit()}
              placeholder="Type your reply…"
              disabled={isBusy}
              className="flex-1 bg-slate-800 border border-slate-600 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 disabled:opacity-40"
            />
            <button
              onClick={handleTextSubmit}
              disabled={isBusy || textFallback.trim().length < 3}
              className="px-4 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 rounded-xl text-sm font-medium text-white transition-colors"
            >
              Send
            </button>
          </div>
        )}

        {/* SpeakButton */}
        {supported && (
          <div className="mt-1">
            <SpeakButton
              onStart={handleStartRecording}
              onStop={handleStopRecording}
              isListening={isListening}
              disabled={isBusy}
            />
          </div>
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
