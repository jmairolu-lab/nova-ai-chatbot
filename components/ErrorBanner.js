import { AlertCircle, RotateCcw, X } from "lucide-react";

export default function ErrorBanner({
  message,
  onRetry,
  onDismiss,
  disabled,
}) {
  return (
    <div
      className="error-banner mb-3"
      role="alert"
      aria-live="assertive"
    >
      <AlertCircle size={17} className="mt-0.5 shrink-0 text-rose-500" />
      <p className="min-w-0 flex-1 text-[12px] leading-5">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          disabled={disabled}
          className="error-retry-button"
        >
          <RotateCcw size={13} />
          Retry
        </button>
      ) : null}
      <button
        type="button"
        onClick={onDismiss}
        className="ml-1 rounded-md p-1 text-[var(--muted)] transition hover:bg-[var(--surface-hover)]"
        aria-label="Dismiss error"
      >
        <X size={15} />
      </button>
    </div>
  );
}
