
"use client";

import { Send } from "lucide-react";
import type { FormEvent, KeyboardEvent } from "react";

type ChatbotInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
};

export function ChatbotInput({
  value,
  onChange,
  onSend,
  disabled = false,
}: ChatbotInputProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!value.trim() || disabled) return;

    onSend();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      if (value.trim() && !disabled) {
        onSend();
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-[var(--border)] p-3">
      <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2">
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about your infrastructure..."
          disabled={disabled}
          className="min-w-0 flex-1 bg-transparent text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--text-muted)] disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={!value.trim() || disabled}
          aria-label="Send message"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send size={17} />
        </button>
      </div>

      <p className="mt-2 text-center text-[10px] text-[var(--text-muted)]">
        CloudOps Assistant
      </p>
    </form>
  );
}
