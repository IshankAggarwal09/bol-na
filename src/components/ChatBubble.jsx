/**
 * ChatBubble — styled chat message bubble.
 * @param {{ message: { role: 'ai'|'user', text: string }, animate: boolean }} props
 */
export function ChatBubble({ message, animate }) {
  const isAI = message.role === "ai";

  return (
    <div
      className={`flex w-full mb-3 ${isAI ? "justify-start" : "justify-end"} ${
        animate ? "animate-fadeIn" : ""
      }`}
    >
      {isAI && (
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-slate-600 flex items-center justify-center mr-2 mt-1">
          <svg
            className="w-4 h-4 text-slate-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        </div>
      )}

      <div
        className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
          isAI
            ? "bg-slate-700 text-slate-200 rounded-tl-sm"
            : "bg-indigo-600 text-white rounded-tr-sm"
        }`}
      >
        {message.text}
      </div>

      {!isAI && (
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-indigo-700 flex items-center justify-center ml-2 mt-1">
          <svg
            className="w-4 h-4 text-indigo-200"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
