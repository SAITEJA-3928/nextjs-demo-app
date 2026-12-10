"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bot,
  MessageSquareHeart,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useAppContext } from "./CityProvider";

interface ChatAction {
  label: string;
  href: string;
  sublabel?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: ChatAction[];
}

function renderFormattedText(text: string) {
  const lines = text.split("\n");
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <div
        key={lineIdx}
        style={{
          marginTop: lineIdx > 0 && line.trim() === "" ? "0.45rem" : lineIdx > 0 ? "0.18rem" : 0,
        }}
      >
        {parts.map((part, i) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={i}>{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code
                key={i}
                style={{
                  background: "rgba(255,255,255,0.09)",
                  padding: "0.08rem 0.35rem",
                  borderRadius: "5px",
                  fontSize: "0.82em",
                }}
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return <React.Fragment key={i}>{part}</React.Fragment>;
        })}
      </div>
    );
  });
}

export function AiChatbot() {
  const { city } = useAppContext();
  const [open, setOpen] = useState(false);
  const [engine, setEngine] = useState<"gemini" | "openai" | "cinebot-smart">(
    "cinebot-smart"
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Namaste! I'm **CineBot**, your AI movie concierge. Ask me about movies, Telugu/IMAX shows, seat prices, snacks, or paste a booking ID like `CP-XXXXXX`!",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch("/api/chat", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.engine) setEngine(data.engine);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  const quickPrompts = [
    `Movies in ${city} today`,
    "Best Telugu / IMAX movies",
    "Ticket prices & recliner cost",
    "Snacks & combos",
  ];

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          city,
          history: nextHistory
            .filter((m) => m.id !== "welcome")
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();
      if (res.ok && data.ok) {
        if (data.engine) setEngine(data.engine);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content: data.reply,
            actions: Array.isArray(data.actions) ? data.actions : [],
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "assistant",
            content:
              data.error || "Sorry, I ran into an issue. Please try again.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: "Network error reaching CineBot. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: `Fresh start! Ask me anything about movies, theatres, or showtimes in **${city}**.`,
      },
    ]);
  };

  const engineLabel =
    engine === "gemini"
      ? "Gemini AI"
      : engine === "openai"
        ? "OpenAI"
        : "Smart DB AI";

  return (
    <>
      {/* Floating Launcher */}
      {!open && (
        <button
          type="button"
          className="chatbot-fab"
          onClick={() => setOpen(true)}
          aria-label="Open CineBot AI Assistant"
        >
          <span className="chatbot-fab-icon">
            <Sparkles size={18} />
          </span>
          <span className="chatbot-fab-text">Ask CineBot AI</span>
        </button>
      )}

      {/* Chat Drawer */}
      {open && (
        <section
          className="chatbot-panel"
          role="dialog"
          aria-label="CineBot AI Assistant"
        >
          <header className="chatbot-header">
            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
              <div className="chatbot-avatar">
                <Bot size={18} />
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                  <strong style={{ fontSize: "0.94rem" }}>CineBot AI</strong>
                  <span className="chatbot-engine-badge">{engineLabel}</span>
                </div>
                <p style={{ fontSize: "0.72rem", color: "var(--muted)" }}>
                  Live cinema concierge • {city}
                </p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
              <button
                type="button"
                className="chatbot-icon-btn"
                onClick={resetChat}
                title="Reset conversation"
                aria-label="Reset conversation"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                className="chatbot-icon-btn"
                onClick={() => setOpen(false)}
                title="Minimize chat"
                aria-label="Minimize chat"
              >
                <X size={16} />
              </button>
            </div>
          </header>

          <div className="chatbot-messages" ref={scrollRef}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chatbot-msg-row ${msg.role}`}
              >
                <div className={`chatbot-bubble ${msg.role}`}>
                  {renderFormattedText(msg.content)}
                </div>

                {msg.actions && msg.actions.length > 0 && (
                  <div className="chatbot-actions-list">
                    {msg.actions.map((act, idx) => (
                      <Link
                        key={`${act.href}-${idx}`}
                        href={act.href}
                        className="chatbot-action-card"
                        onClick={() => setOpen(false)}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: "0.8rem" }}>
                            {act.label}
                          </div>
                          {act.sublabel && (
                            <div style={{ fontSize: "0.7rem", color: "var(--muted)" }}>
                              {act.sublabel}
                            </div>
                          )}
                        </div>
                        <ArrowUpRight size={15} color="#fda4af" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="chatbot-msg-row assistant">
                <div className="chatbot-bubble assistant">
                  <span className="typing-dots">
                    <span />
                    <span />
                    <span />
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Starter Chips */}
          <div className="chatbot-chips">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="chatbot-chip"
                onClick={() => sendMessage(prompt)}
                disabled={loading}
              >
                <MessageSquareHeart size={11} />
                {prompt}
              </button>
            ))}
          </div>

          <form
            className="chatbot-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              type="text"
              className="chatbot-input"
              placeholder="Ask about movies, shows, prices..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={600}
            />
            <button
              type="submit"
              className="chatbot-send-btn"
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              <Send size={15} />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
