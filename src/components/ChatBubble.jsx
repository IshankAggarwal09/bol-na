import { User, Bot, Volume2 } from "lucide-react";

/**
 * ChatBubble — styled chat message bubble capped at 65% max-width.
 * AI bubbles align left with an optional replay audio button, user bubbles align right.
 * Small avatar icon on the outer side, 12px gap between bubbles, text 15px with line-height 1.6.
 * @param {{ message: { role: 'ai'|'user', text: string }, animate: boolean, onReplay?: function }} props
 */
export function ChatBubble({ message, animate, onReplay }) {
  const isAI = message.role === "ai";

  return (
    <div
      className={`flex w-full mb-3 items-end gap-2.5 ${isAI ? "justify-start" : "justify-end"} ${
        animate ? "animate-fadeIn" : ""
      }`}
    >
      {isAI && (
        <div className="shrink-0 w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shadow-sm mb-1">
          <Bot className="w-4 h-4 text-violet-400" />
        </div>
      )}

      <div className={`flex flex-col max-w-[65%] ${isAI ? "items-start" : "items-end"}`}>
        <div
          className={`relative group px-4 py-3 rounded-2xl text-[15px] leading-[1.6] shadow-md ${
            isAI
              ? "bg-slate-800/95 text-slate-100 rounded-bl-sm border border-slate-700/70"
              : "bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-br-sm shadow-violet-600/20"
          }`}
        >
          {message.text}

          {isAI && onReplay && (
            <button
              onClick={() => onReplay(message.text)}
              className="ml-2 inline-flex items-center text-violet-400 hover:text-violet-300 transition-colors opacity-70 hover:opacity-100 align-middle"
              title="Replay voice"
              aria-label="Replay line"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {isAI && (
          <p className="text-slate-500 italic text-xs mt-1 px-1">
            Scenario: Turn {message.turn || 1} of 3 — practice responding naturally.
          </p>
        )}
      </div>

      {!isAI && (
        <div className="shrink-0 w-8 h-8 rounded-full bg-violet-950/80 border border-violet-500/30 flex items-center justify-center text-violet-200 shadow-sm mb-1">
          <User className="w-4 h-4 text-violet-300" />
        </div>
      )}
    </div>
  );
}
