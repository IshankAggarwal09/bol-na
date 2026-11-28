import { useEffect, useRef, useState, useCallback } from "react";

/**
 * Wraps the browser SpeechRecognition API.
 * Returns: { transcript, finalTranscript, isListening, start, stop, supported }
 */
export function useSpeechRecognition() {
  const SpeechRecognition =
    typeof window !== "undefined"
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const supported = Boolean(SpeechRecognition);
  const recognitionRef = useRef(null);
  const [transcript, setTranscript] = useState("");
  const [finalTranscript, setFinalTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const retryLangRef = useRef(false);

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  const start = useCallback(() => {
    if (!supported) return;

    setTranscript("");
    setFinalTranscript("");

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = retryLangRef.current ? "hi-IN" : "en-IN";

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }
      if (interim) setTranscript(interim);
      if (final) {
        setFinalTranscript((prev) => prev + final);
        setTranscript("");
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      retryLangRef.current = !retryLangRef.current;
    };

    recognition.onerror = (event) => {
      console.warn("SpeechRecognition error:", event.error);
      setIsListening(false);
    };

    recognition.start();
  }, [supported, SpeechRecognition]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  return { transcript, finalTranscript, isListening, start, stop, supported };
}
