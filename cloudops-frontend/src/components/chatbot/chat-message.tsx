
"use client";

import { Bot, User } from "lucide-react";

export type ChatMessageType = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

type ChatbotMessageProps = {
  message: ChatMessageType;
};

export function ChatbotMessage({ message }: ChatbotMessageProps) {
  const isAssistant = message.role === "assistant";

  return (
    <div
      className={`flex items-start gap-2 ${
        isAssistant ? "flex-row" : "flex-row-reverse"
      }`}
    >
      {/* Avatar */}
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isAssistant
            ? "bg-blue-100 text-blue-600"
            : "bg-[var(--surface-secondary)] text-[var(--foreground)]"
        }`}
      >
        {isAssistant ? <Bot size={17} /> : <User size={17} />}
      </div>

      {/* Message content */}
      <div
        className={`max-w-[82%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2.5 text-sm leading-5 ${
          isAssistant
            ? "rounded-tl-sm bg-[var(--surface-secondary)] text-[var(--foreground)]"
            : "rounded-tr-sm bg-blue-600 text-white"
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}
