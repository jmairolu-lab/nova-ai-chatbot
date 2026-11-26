"use client";

import { useState } from "react";
import { Bot, Check, Copy, RotateCcw, UserRound } from "lucide-react";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import TypingIndicator from "@/components/TypingIndicator";

function formatTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function ChatMessage({
  message,
  isStreaming,
  canRegenerate,
  onRegenerate,
}) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article
      className={`message-row group ${isUser ? "message-user" : "message-assistant"}`}
      aria-label={isUser ? "Your message" : "Nova's response"}
    >
      <div className={`avatar ${isUser ? "avatar-user" : "avatar-assistant"}`}>
        {isUser ? <UserRound size={17} /> : <Bot size={17} />}
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-[12px] font-semibold">
            {isUser ? "You" : "Nova"}
          </span>
          <time
            dateTime={message.createdAt}
            className="text-[10px] text-[var(--muted)]"
          >
            {formatTime(message.createdAt)}
          </time>
        </div>

        {isUser ? (
          <div className="user-bubble whitespace-pre-wrap break-words">
            {message.content}
          </div>
        ) : message.content ? (
          <MarkdownRenderer content={message.content} />
        ) : (
          <TypingIndicator compact />
        )}

        {!isUser && message.content ? (
          <div className="mt-2 flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={copyMessage}
              className="action-button"
              aria-label={copied ? "Response copied" : "Copy response"}
              title={copied ? "Copied" : "Copy response"}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
            {canRegenerate ? (
              <button
                type="button"
                onClick={onRegenerate}
                className="action-button"
                aria-label="Regenerate response"
                title="Regenerate response"
              >
                <RotateCcw size={14} />
                <span>Regenerate</span>
              </button>
            ) : null}
          </div>
        ) : null}
        {isStreaming && message.content ? (
          <span className="sr-only" aria-live="polite">
            Nova is still responding
          </span>
        ) : null}
      </div>
    </article>
  );
}
