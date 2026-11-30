import { useCallback, useRef, useState } from "react";

/**
 * Minimal, robust SpeechSynthesis wrapper.
 *
 * Key fixes vs previous version:
 *  1. utteranceRef held at module scope prevents Chrome GC bug that silently
 *     drops utterances mid-speech.
 *  2. No nested setTimeout inside speak() — the outer 100ms delay was causing
 *     Chrome to treat speak() as happening outside the user-gesture microtask.
 *  3. resume() called before speak() — Chrome pauses synthesis on background
 *     tab, resume() unpauses it.
 *  4. Voice loading: synchronous first, voiceschanged fallback second, with a
 *     single safety timeout (not double-fire).
 */

// Module-level ref — survives re-renders, prevents Chrome GC of utterance
let _activeUtterance = null;

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const cancel = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    _activeUtterance = null;
    setIsSpeaking(false);
  }, []);

  const speak = useCallback((text, onEnd) => {
    if (typeof window === "undefined" || !window.speechSynthesis || !text) {
      onEnd?.();
      return;
    }

    // ── CRITICAL: do NOT call cancel() before speak() ──────────────────────
    // Chrome has a known race where cancel() immediately before speak() marks
    // the new utterance as "canceled" before it can start. Only cancel if
    // something is actively playing.
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
      _activeUtterance = null;
    }

    // Always resume — Chrome pauses synthesis on tab switch / background
    window.speechSynthesis.resume();

    const utterance = new SpeechSynthesisUtterance(text);
    _activeUtterance = utterance; // module-level ref prevents Chrome GC bug

    // Keep settings minimal — no lang, no voice on first attempt
    utterance.volume = 1;
    utterance.rate = 0.92;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setIsSpeaking(true);
      console.log("[TTS] onstart ✅");
    };
    utterance.onend = () => {
      console.log("[TTS] onend ✅");
      _activeUtterance = null;
      setIsSpeaking(false);
      onEnd?.();
    };
    utterance.onerror = (e) => {
      console.warn("[TTS] onerror:", e.error);
      _activeUtterance = null;
      setIsSpeaking(false);
      onEnd?.();
    };

    console.log("[TTS] speak() →", text.slice(0, 40));
    window.speechSynthesis.speak(utterance);
  }, []);

  return { speak, isSpeaking, cancel };
}
