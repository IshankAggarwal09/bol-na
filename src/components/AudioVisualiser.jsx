import { useEffect, useRef } from "react";

/**
 * AudioVisualiser — slim subtle pulsing ring animation (max 80px diameter)
 * Connects to mic amplitude via Web Audio API when available,
 * no secondary mic icon inside.
 * @param {{ isListening: boolean, stream: MediaStream|null }} props
 */
export function AudioVisualiser({ isListening, stream }) {
  const circleRef = useRef(null);
  const animFrameRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const ctxRef = useRef(null);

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
      analyser.fftSize = 128;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      sourceRef.current = source;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      const circle = circleRef.current;

      const draw = () => {
        animFrameRef.current = requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / bufferLength;
        const scale = 1 + (avg / 255) * 0.35;

        if (circle) {
          circle.style.transform = `scale(${scale})`;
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
    <div className="relative flex items-center justify-center w-20 h-20 max-w-[80px] max-h-[80px] mx-auto select-none">
      {/* Outer subtle ring */}
      <div
        className={`absolute inset-0 rounded-full border transition-all duration-300 ${
          isListening
            ? "border-violet-500/50 animate-pulseRing"
            : "border-violet-500/20"
        }`}
      />
      {/* Middle subtle ring */}
      <div
        className={`absolute inset-2 rounded-full border transition-all duration-300 ${
          isListening
            ? "border-violet-400/40 animate-pulseRing"
            : "border-violet-500/10"
        }`}
        style={{ animationDelay: "0.2s" }}
      />
      {/* Inner glowing core with dynamic scale */}
      <div
        ref={circleRef}
        className={`w-10 h-10 rounded-full transition-transform duration-100 flex items-center justify-center ${
          isListening
            ? "bg-violet-600/30 shadow-[0_0_20px_rgba(139,92,246,0.5)] border border-violet-400/50"
            : "bg-slate-800/80 border border-slate-700/60"
        }`}
      >
        <span
          className={`w-3 h-3 rounded-full transition-colors duration-300 ${
            isListening ? "bg-violet-400 animate-ping" : "bg-slate-500/60"
          }`}
        />
      </div>
    </div>
  );
}
