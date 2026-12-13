
"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  X,
  Send,
  MessageCircle,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";

type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

const suggestions = [
  "How can I monitor CPU usage?",
  "How do I troubleshoot a server?",
  "What is a critical alert?",
];

const getDemoResponse = (message: string): string => {
  const query = message.toLowerCase();

  if (query.includes("cpu")) {
    return "You can monitor CPU utilization from the Monitoring page. Check the CPU usage percentage and compare it with your configured thresholds.";
  }

  if (query.includes("server") || query.includes("troubleshoot")) {
    return "Start by checking server availability, CPU and memory utilization, network connectivity, and recent alerts. The Infrastructure and Monitoring pages provide useful information.";
  }

  if (query.includes("alert") || query.includes("critical")) {
    return "A critical alert indicates a condition that may require immediate attention. Open the Alerts page to review its severity, details, and status.";
  }

  if (query.includes("hello") || query.includes("hi")) {
    return "Hello! I'm your CloudOps Assistant. I can help you understand monitoring, infrastructure, alerts, and troubleshooting.";
  }

  return "I can help you with cloud infrastructure, monitoring, server troubleshooting, and incident management. Try asking me about CPU usage, servers, or alerts.";
};

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      content:
        "Hello! I'm your CloudOps Assistant. How can I help you with your cloud infrastructure today?",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  const sendMessage = (text?: string) => {
    const content = (text ?? input).trim();

    if (!content || isTyping) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content,
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsTyping(true);

    // Temporary demo response. AI integration comes later.
    window.setTimeout(() => {
      const response: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: getDemoResponse(content),
      };

      setMessages((current) => [...current, response]);
      setIsTyping(false);
    }, 1000);
  };

  const clearConversation = () => {
    setMessages([
      {
        id: Date.now(),
        role: "assistant",
        content:
          "Conversation cleared! How can I help you with CloudOps today?",
      },
    ]);
  };

  return (
    <>
      {/* Floating chatbot button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Open CloudOps Assistant"
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-xl transition hover:scale-105 hover:bg-blue-700"
        >
          <MessageCircle size={25} />
          <span className="absolute -right-1 -top-1 flex h-4 w-4 rounded-full border-2 border-[var(--background)] bg-green-500" />
        </button>
      )}

      {/* Chat window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[520px] w-[370px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">

          {/* Header */}
          <div className="flex items-center justify-between bg-blue-600 px-4 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                <Bot size={23} />
              </div>

              <div>
                <h3 className="text-sm font-bold">
                  CloudOps Assistant
                </h3>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-blue-100">
                  <span className="h-2 w-2 rounded-full bg-green-400" />
                  Online · AI Assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={clearConversation}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="rounded-lg p-2 transition hover:bg-white/15"
              >
                <Trash2 size={17} />
              </button>

              <button
                onClick={() => setIsOpen(false)}
                title="Close chat"
                aria-label="Close chat"
                className="rounded-lg p-2 transition hover:bg-white/15"
              >
                <X size={19} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">

            <div className="text-center">
              <span className="rounded-full bg-[var(--surface-secondary)] px-3 py-1 text-[10px] text-[var(--text-muted)]">
                CloudOps Support
              </span>
            </div>

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start gap-2 ${
                  message.role === "user"
                    ? "flex-row-reverse"
                    : "flex-row"
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    message.role === "assistant"
                      ? "bg-blue-100 text-blue-600"
                      : "bg-[var(--surface-secondary)] text-[var(--foreground)]"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <Bot size={17} />
                  ) : (
                    <User size={17} />
                  )}
                </div>

                <div
                  className={`max-w-[82%] rounded-2xl px-3 py-2.5 text-sm leading-5 ${
                    message.role === "assistant"
                      ? "rounded-tl-sm bg-[var(--surface-secondary)] text-[var(--foreground)]"
                      : "rounded-tr-sm bg-blue-600 text-white"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                  <Bot size={17} />
                </div>

                <div className="rounded-2xl bg-[var(--surface-secondary)] px-4 py-3">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested questions */}
          {messages.length === 1 && (
            <div className="px-4 pb-3">
              <div className="mb-2 flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)]">
                <Sparkles size={13} className="text-blue-500" />
                Suggested questions
              </div>

              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => sendMessage(suggestion)}
                    disabled={isTyping}
                    className="rounded-full border border-[var(--border)] px-3 py-1.5 text-left text-[11px] text-[var(--text-secondary)] transition hover:border-blue-500 hover:text-blue-500 disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
            className="border-t border-[var(--border)] p-3"
          >
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about your infrastructure..."
                disabled={isTyping}
                className="min-w-0 flex-1 bg-transparent text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--text-muted)] disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={!input.trim() || isTyping}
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
        </div>
      )}
    </>
  );
}
