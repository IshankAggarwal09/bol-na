/**
 * SpeakButton — large circular hold-to-record button.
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
    <div className="flex flex-col items-center gap-3 select-none">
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
              ? "bg-slate-700/50 cursor-not-allowed opacity-40"
              : isListening
              ? "bg-red-500 shadow-xl shadow-red-500/50 scale-110 animate-pulseRing"
              : "bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/30 active:scale-95 cursor-pointer"
          }
        `}
        aria-label={isListening ? "Release to stop" : "Hold to speak"}
        style={{ WebkitUserSelect: "none", userSelect: "none" }}
      >
        {isListening ? (
          /* Stop icon */
          <svg
            className="w-7 h-7 text-white"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : (
          /* Mic icon */
          <svg
            className="w-7 h-7 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
            />
          </svg>
        )}
      </button>

      <span className="text-xs text-slate-500 text-center">
        {disabled
          ? "Wait for AI to finish…"
          : isListening
          ? "Release to submit"
          : "Hold to speak"}
      </span>
    </div>
  );
}
