"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Send,
  ChevronRight,
  EyeOff,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  actionLink?: { label: string; href: string };
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome",
    sender: "bot",
    text: "Ready when you are. What can I help you design today?",
  },
];

const QUICK_CARDS = [
  {
    label: "Explore our design packages & pricing",
    prompt: "View Pricing",
    recommended: false,
  },
  {
    label: "Start a custom project quote",
    prompt: "Request a Quote",
    recommended: true,
  },
  {
    label: "See portfolio & 3D video reels",
    prompt: "See Portfolio",
    recommended: false,
  },
  {
    label: "Contact Printage support",
    prompt: "Contact Details",
    recommended: false,
  },
];

const SPEAKING_PROMPTS = [
  "Hi! Need a logo or brand design?",
  "Ask me about pricing & packages",
  "Get a quick design quote now!",
  "Let's create something bold!",
];

function ChatBubbleIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden>
      <path
        d="M12.5 8.5H23.5C27.6421 8.5 31 11.8579 31 16V19C31 23.1421 27.6421 26.5 23.5 26.5H5V16C5 11.8579 8.35786 8.5 12.5 8.5Z"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx="12.5" cy="17.5" r="1.7" fill="#FFFFFF" />
      <circle cx="18" cy="17.5" r="1.7" fill="#FFFFFF" />
      <circle cx="23.5" cy="17.5" r="1.7" fill="#FFFFFF" />
    </svg>
  );
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [promptIdx, setPromptIdx] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

  // Rotate idle "speaking" text beside the chat icon when closed
  useEffect(() => {
    if (open) return;
    const timer = setInterval(() => {
      setPromptIdx((prev) => (prev + 1) % SPEAKING_PROMPTS.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [open]);

  // Quick inline quote form state
  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [quoteData, setQuoteData] = useState({
    name: "",
    email: "",
    serviceType: "Brand Identity",
    budget: "$1k – $3k",
    message: "",
  });
  const [quoteSending, setQuoteSending] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing, showQuoteForm, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);
    setShowQuoteForm(false);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();

      await new Promise((r) => setTimeout(r, 380));

      const botMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        sender: "bot",
        text:
          data.reply ||
          "Thanks for reaching out! Ask about pricing, portfolio, or request a quote.",
        actionLink: data.actionLink,
      };

      setMessages((prev) => [...prev, botMsg]);
      if (data.openQuoteForm) {
        setShowQuoteForm(true);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "bot",
          text: "I had trouble connecting right now. You can also use our Contact section below!",
          actionLink: { label: "Go to Contact Form", href: "#contact" },
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const handleQuickQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuoteSending(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quoteData),
      });
      if (!res.ok) throw new Error("Failed");

      setShowQuoteForm(false);
      setQuoteData({
        name: "",
        email: "",
        serviceType: "Brand Identity",
        budget: "$1k – $3k",
        message: "",
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `q-ok-${Date.now()}`,
          sender: "bot",
          text: "Your project brief is saved! Our Printage creative director will contact you within 24 hours.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `q-err-${Date.now()}`,
          sender: "bot",
          text: "Could not submit the quick quote. Please try the main Contact form on the page.",
          actionLink: { label: "Open Contact Form", href: "#contact" },
        },
      ]);
    } finally {
      setQuoteSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[65] flex flex-col items-end sm:bottom-6 sm:right-6">
      {/* DUAL-PANEL ASSISTANT OVERLAY (Curved Quick-Action Wing on LEFT + Main Chat on RIGHT) */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mb-3 flex flex-col items-end gap-3 lg:flex-row lg:items-center"
          >
            {/* LEFT CURVED WING PANEL — Slides out smoothly to the left when opened */}
            <motion.div
              initial={{ opacity: 0, x: 42, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 42, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 280, damping: 24, delay: 0.06 }}
              className="relative hidden w-[260px] flex-col justify-center gap-3 overflow-hidden rounded-l-[48px] rounded-r-[22px] border border-[#7AC143]/30 bg-gradient-to-br from-[#0D2B19] via-[#0B2415] to-[#07180E] px-5 py-7 shadow-[0_24px_60px_rgba(6,28,15,0.42)] lg:flex"
            >
              {/* Subtle Curved Inner Glow Arc on Left Outer Edge */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-3 left-2 w-8 rounded-l-[42px] border-l border-[#7AC143]/35"
              />

              {QUICK_CARDS.map((card, idx) => (
                <motion.button
                  key={card.label}
                  type="button"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + idx * 0.05, duration: 0.28 }}
                  whileHover={{ x: -3, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => sendMessage(card.prompt)}
                  className={cn(
                    "relative flex w-full items-center justify-between gap-2 rounded-xl px-4 py-3.5 text-left text-xs font-bold leading-snug text-white transition-all",
                    card.recommended
                      ? "border border-[#7AC143] bg-gradient-to-r from-[#118A36]/45 to-[#7AC143]/20 shadow-[0_0_22px_rgba(122,193,67,0.22)] hover:from-[#118A36]/65"
                      : "border border-white/12 bg-white/[0.05] hover:border-[#7AC143]/50 hover:bg-white/[0.1]"
                  )}
                >
                  {card.recommended && (
                    <span className="absolute -top-2.5 right-3 rounded-full bg-[#16A34A] px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white shadow">
                      Recommended
                    </span>
                  )}
                  <span>{card.label}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#D9F99D]" />
                </motion.button>
              ))}
            </motion.div>

            {/* RIGHT PANEL — Main Printage Assistant Chat Window (Pops up above launcher) */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="flex h-[440px] w-[calc(100vw-2.5rem)] max-w-[360px] flex-col overflow-hidden rounded-[24px] border border-[#7AC143]/30 bg-gradient-to-br from-[#0B2415] via-[#0F2F1C] to-[#081A10] text-white shadow-[0_28px_70px_rgba(6,28,15,0.45)] sm:w-[360px]"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 pb-3 pt-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#118A36] shadow-[0_0_16px_rgba(122,193,67,0.3)] ring-1 ring-[#7AC143]/50">
                    <ChatBubbleIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-sans text-sm font-extrabold tracking-tight text-white">
                      Printage AI
                    </div>
                    <div className="text-[11px] font-medium text-emerald-200/75">
                      Printage Studio assistant
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close assistant"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-emerald-200/70 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 space-y-3 overflow-y-auto px-5 py-2">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex items-start gap-2.5",
                      msg.sender === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    {msg.sender === "bot" && (
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#118A36] ring-1 ring-[#7AC143]/40">
                        <ChatBubbleIcon className="h-4 w-4" />
                      </div>
                    )}

                    <div className="max-w-[82%]">
                      <div
                        className={cn(
                          "whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed",
                          msg.sender === "user"
                            ? "rounded-br-sm bg-gradient-to-r from-[#118A36] to-[#16A34A] font-medium text-white shadow-md"
                            : "rounded-tl-sm border border-white/15 bg-white/[0.07] text-emerald-50"
                        )}
                      >
                        {msg.text}
                      </div>

                      {msg.actionLink && (
                        <a
                          href={msg.actionLink.href}
                          onClick={() => setOpen(false)}
                          className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#7AC143]/20 px-3 py-1 text-[11px] font-bold text-[#D9F99D] ring-1 ring-[#7AC143]/40 transition hover:bg-[#7AC143] hover:text-[#062911]"
                        >
                          {msg.actionLink.label}
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}

                {/* Typing Indicator */}
                {typing && (
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#118A36] ring-1 ring-[#7AC143]/40">
                      <ChatBubbleIcon className="h-4 w-4" />
                    </div>
                    <div className="flex items-center gap-1 rounded-2xl border border-white/15 bg-white/[0.07] px-4 py-3">
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          animate={{ y: [0, -4, 0] }}
                          transition={{
                            duration: 0.6,
                            repeat: Infinity,
                            delay: dot * 0.15,
                          }}
                          className="h-1.5 w-1.5 rounded-full bg-[#7AC143]"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Inline Quick Quote Form */}
                {showQuoteForm && (
                  <motion.form
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    onSubmit={handleQuickQuoteSubmit}
                    className="space-y-2 rounded-2xl border border-[#7AC143]/40 bg-white/[0.08] p-3.5 backdrop-blur"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#D9F99D]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Quick Project Brief
                    </div>
                    <input
                      required
                      type="text"
                      placeholder="Your Name"
                      value={quoteData.name}
                      onChange={(e) =>
                        setQuoteData({ ...quoteData, name: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/25 px-3 py-1.5 text-xs text-white placeholder:text-emerald-200/50 focus:border-[#7AC143] focus:outline-none"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Your Email"
                      value={quoteData.email}
                      onChange={(e) =>
                        setQuoteData({ ...quoteData, email: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/25 px-3 py-1.5 text-xs text-white placeholder:text-emerald-200/50 focus:border-[#7AC143] focus:outline-none"
                    />
                    <select
                      value={quoteData.serviceType}
                      onChange={(e) =>
                        setQuoteData({ ...quoteData, serviceType: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/15 bg-[#0B2415] px-3 py-1.5 text-xs text-white focus:border-[#7AC143] focus:outline-none"
                    >
                      <option>Brand Identity</option>
                      <option>Print & Packaging</option>
                      <option>Motion & 3D</option>
                      <option>Social Campaign</option>
                    </select>
                    <textarea
                      required
                      rows={2}
                      placeholder="Tell us what you need..."
                      value={quoteData.message}
                      onChange={(e) =>
                        setQuoteData({ ...quoteData, message: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/25 px-3 py-1.5 text-xs text-white placeholder:text-emerald-200/50 focus:border-[#7AC143] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={quoteSending}
                      className="w-full rounded-lg bg-gradient-to-r from-[#118A36] to-[#7AC143] py-2 text-xs font-extrabold text-white transition hover:opacity-95 disabled:opacity-60"
                    >
                      {quoteSending ? "Sending..." : "Send Brief"}
                    </button>
                  </motion.form>
                )}

                <div ref={endRef} />
              </div>

              {/* Input + "Hide Printage AI" Footer */}
              <div className="border-t border-white/10 px-4 pb-3 pt-2.5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage(input);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs text-white placeholder:text-emerald-200/50 focus:border-[#7AC143] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || typing}
                    aria-label="Send message"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#118A36] text-white transition hover:bg-[#7AC143] hover:text-[#062911] disabled:opacity-40"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>

                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-200/70 transition hover:text-white"
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide Printage AI
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LAUNCHER ROW — Idle Animated Speaking Bubble + Printage Green Chat Icon */}
      <div className="flex items-center gap-3">
        <AnimatePresence>
          {!open && (
            <motion.button
              type="button"
              onClick={() => setOpen(true)}
              initial={{ opacity: 0, x: 16, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 16, scale: 0.92 }}
              whileHover={{ scale: 1.03 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              className="relative hidden sm:flex items-center rounded-2xl bg-white px-4 py-2.5 text-xs font-bold text-[#0B2415] shadow-[0_10px_28px_rgba(11,93,36,0.16)] ring-1 ring-[#118A36]/20 transition hover:ring-[#118A36]"
            >
              {/* Small speech bubble tail pointing toward the green chat button */}
              <span
                aria-hidden
                className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 border-r border-t border-[#118A36]/20 bg-white"
              />
              <span className="mr-2 flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-2 w-2 animate-ping rounded-full bg-[#7AC143] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#118A36]" />
              </span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={promptIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28 }}
                  className="whitespace-nowrap"
                >
                  {SPEAKING_PROMPTS[promptIdx]}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          )}
        </AnimatePresence>

        {/* CLEAN MINIMAL CHAT BUBBLE LAUNCHER */}
        <motion.button
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.94 }}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle Printage Chat"
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#118A36] text-white shadow-[0_12px_30px_rgba(17,138,54,0.42)] transition hover:bg-[#0E752C] focus:outline-none"
        >
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.span
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                <X className="h-6 w-6" />
              </motion.span>
            ) : (
              <motion.span
                key="bubble"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                <ChatBubbleIcon className="h-8 w-8" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}
