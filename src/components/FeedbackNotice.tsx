import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface FeedbackMessage {
  ok: boolean;
  text: string;
}

interface FeedbackNoticeProps {
  feedback: FeedbackMessage | null;
  onDismiss: () => void;
}

export function FeedbackNotice({ feedback, onDismiss }: FeedbackNoticeProps) {
  if (!feedback) return null;

  return (
    <div
      role={feedback.ok ? 'status' : 'alert'}
      aria-live="polite"
      className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm transition-opacity duration-150 ${
        feedback.ok
          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
          : 'border-red-200 bg-red-50 text-red-900'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {feedback.ok ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
        ) : (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
        )}
        <p className="font-medium leading-5">{feedback.text}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className={`-m-1 rounded p-1 transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 ${
          feedback.ok ? 'text-emerald-700 focus-visible:ring-emerald-600' : 'text-red-700 focus-visible:ring-red-600'
        }`}
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
