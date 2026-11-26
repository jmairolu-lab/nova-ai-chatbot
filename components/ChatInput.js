"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Square } from "lucide-react";

export default function ChatInput({ onSend, onStop, isLoading }) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }, [value]);

  function submitMessage(event) {
    event.preventDefault();
    const message = value.trim();
    if (!message || isLoading) return;
    onSend(message);
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitMessage(event);
    }
  }

  return (
    <form onSubmit={submitMessage} className="composer">
      <label htmlFor="chat-input" className="sr-only">
        Message Nova AI
      </label>
      <textarea
        ref={textareaRef}
        id="chat-input"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Message Nova..."
        rows={1}
        maxLength={20000}
        disabled={isLoading}
        className="max-h-[180px] min-h-[48px] w-full resize-none bg-transparent px-1 py-3 text-[14px] leading-6 text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] disabled:opacity-70"
        aria-label="Message Nova AI"
      />
      <div className="flex items-center justify-between pb-1">
        <span className="pl-1 text-[10px] text-[var(--muted)]">
          <span className="hidden sm:inline">Shift + Enter for a new line</span>
          <span className="sm:hidden">Ask anything</span>
        </span>
        {isLoading ? (
          <button
            type="button"
            onClick={onStop}
            className="send-button bg-rose-500 hover:bg-rose-600"
            aria-label="Stop generating"
            title="Stop generating"
          >
            <Square size={14} fill="currentColor" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim()}
            className="send-button"
            aria-label="Send message"
            title="Send message"
          >
            <ArrowUp size={18} strokeWidth={2.5} />
          </button>
        )}
      </div>
    </form>
  );
}
