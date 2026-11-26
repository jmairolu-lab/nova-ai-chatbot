export default function TypingIndicator({ compact = false }) {
  return (
    <div
      className={`flex items-center gap-1.5 ${compact ? "py-1" : "py-2"}`}
      role="status"
      aria-label="Nova is thinking"
    >
      <span className="typing-dot" />
      <span className="typing-dot typing-dot-delay-1" />
      <span className="typing-dot typing-dot-delay-2" />
      {!compact ? (
        <span className="ml-1 text-[11px] text-[var(--muted)]">Thinking</span>
      ) : null}
    </div>
  );
}
