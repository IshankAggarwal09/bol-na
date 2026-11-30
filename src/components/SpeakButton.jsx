import { Mic, Square } from "lucide-react";

/**
 * SpeakButton — circular violet hold-to-record button with glowing violet ring on active/listening state.
 * Uses mousedown/mouseup for desktop and touchstart/touchend for mobile.
 * @param {{ onStart: function, onStop: function, isListening: boolean, disabled: boolean }} props
 */
export function SpeakButton({ onStart, onStop, isListening, disabled }) {
  const handlePointerDown = (e) => {
    e.preventDefault();
    if (!disabled) onStart();
  };

  const handlePointerUp = (e) => {
    e.preventDefault();
    if (!disabled && isListening) onStop();
  };

  return (
    <div className="flex flex-col items-center gap-2.5 select-none">
      <button
        onMouseDown={handlePointerDown}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchEnd={handlePointerUp}
        onTouchCancel={handlePointerUp}
        disabled={disabled}
        className={`
          relative w-20 h-20 rounded-full flex items-center justify-center
          transition-all duration-200 focus:outline-none touch-action-none
          ${
            disabled
              ? "bg-slate-800 border border-slate-700/60 cursor-not-allowed opacity-40 text-slate-500"
              : isListening
              ? "bg-gradient-to-tr from-violet-600 to-fuchsia-600 text-white scale-105 shadow-[0_0_35px_rgba(168,85,247,0.7)] ring-4 ring-violet-500/50 animate-pulse"
              : "bg-gradient-to-tr from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-[0_0_25px_rgba(139,92,246,0.35)] hover:shadow-[0_0_35px_rgba(139,92,246,0.55)] active:scale-95 cursor-pointer border border-violet-400/30"
          }
        `}
        aria-label={isListening ? "Release to stop" : "Hold to speak"}
        style={{ WebkitUserSelect: "none", userSelect: "none" }}
      >
        {isListening ? (
          <Square className="w-7 h-7 fill-white text-white" />
        ) : (
          <Mic className="w-8 h-8 text-white" strokeWidth={2} />
        )}
      </button>

      <span className="text-xs text-slate-400 text-center font-medium">
        {disabled
          ? "Wait for AI to finish…"
          : isListening
          ? "Release to submit"
          : "Hold to speak"}
      </span>
    </div>
  );
}
