import { useEffect, useRef } from "react";

/**
 * AudioVisualiser — pulsating SVG circle that connects to mic amplitude via Web Audio API.
 * Falls back to CSS pulse animation when mic is not active.
 * @param {{ isListening: boolean, stream: MediaStream|null }} props
 */
export function AudioVisualiser({ isListening, stream }) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const ctxRef = useRef(null);

  // Set up Web Audio API analyser when stream is available
  useEffect(() => {
    if (!stream || !isListening) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      analyserRef.current = null;
      if (ctxRef.current) {
        ctxRef.current.close();
        ctxRef.current = null;
      }
      return;
    }

    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      ctxRef.current = audioCtx;
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      sourceRef.current = source;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      const canvas = canvasRef.current;

      const draw = () => {
        animFrameRef.current = requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / bufferLength;
        const scale = 1 + (avg / 255) * 0.4;

        if (canvas) {
          canvas.style.transform = `scale(${scale})`;
        }
      };
      draw();
    } catch (err) {
      console.warn("AudioContext error:", err);
    }

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (ctxRef.current) {
        ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, [stream, isListening]);

  return (
    <div className="relative flex items-center justify-center w-48 h-48 mx-auto select-none">
      {/* Outer pulse rings */}
      <div
        className={`absolute rounded-full border-2 w-48 h-48 transition-all duration-300 ${
          isListening
            ? "border-red-500/40 animate-pulseRing"
            : "border-indigo-500/20 animate-pulseRing"
        }`}
      />
      <div
        className={`absolute rounded-full border w-36 h-36 transition-all duration-300 delay-150 ${
          isListening
            ? "border-red-400/30 animate-pulseRing"
            : "border-indigo-400/15 animate-pulseRing"
        }`}
        style={{ animationDelay: "0.3s" }}
      />

      {/* Core circle with canvas ref for Web Audio driven scaling */}
      <div
        ref={canvasRef}
        className={`relative z-10 w-28 h-28 rounded-full flex items-center justify-center transition-all duration-150 ${
          isListening
            ? "bg-red-500/20 shadow-lg shadow-red-500/30"
            : "bg-indigo-500/15 shadow-lg shadow-indigo-500/20"
        }`}
      >
        {/* Microphone icon */}
        <svg
          className={`w-10 h-10 transition-colors duration-300 ${
            isListening ? "text-red-400" : "text-indigo-400"
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
          />
        </svg>
      </div>
    </div>
  );
}
