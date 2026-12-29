"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BotIcon, SendIcon, SparklesIcon, XIcon } from "@/components/ui/Icons";
import { RippleButton } from "@/components/ui/RippleButton";

interface Message {
  id: string;
  role: "assistant" | "user";
  text: string;
}

const SUGGESTIONS = [
  "Draft a proposal opening",
  "Summarize my demo pipeline",
  "Pricing strategy tip",
  "Client follow-up template",
];

function getDemoReply(prompt: string): string {
  const lower = prompt.toLowerCase();

  if (lower.includes("proposal") || lower.includes("pitch") || lower.includes("opening")) {
    return "Demo suggestion: Open with the client's core outcome in line 1 — e.g. \"You're looking to cut reporting friction and ship a responsive SaaS dashboard fast. Here's a 3-milestone Next.js & TypeScript roadmap designed to launch cleanly.\" Visit AI Proposal Generator to customize a full draft.";
  }
  if (lower.includes("pipeline") || lower.includes("summary") || lower.includes("stats")) {
    return "Demo snapshot: You have 8 submitted applications, 3 pending proposals, 1 active interview (Northstar Logistics), 2 accepted contracts, and $93,790 in sample annual revenue. Prioritizing a follow-up with FinLedger Cloud could unlock another retainer milestone.";
  }
  if (lower.includes("price") || lower.includes("rate") || lower.includes("pricing")) {
    return "Demo pricing tip: Anchor fixed-price quotes against measurable business value (e.g. faster onboarding or lower churn), offer 2–3 clear milestone tiers, and keep hourly retainers at a premium for urgent scope changes.";
  }
  if (lower.includes("follow") || lower.includes("email") || lower.includes("client")) {
    return "Demo follow-up template:\n\"Hi [Client], just checking in on the proposal I sent over on [Date]. Happy to walk through the timeline or trim Phase 1 scope if you'd like to start leaner this week. Best, [Your Name]\"";
  }

  return "This is a simulated demo reply from the FreelancePilot AI Assistant. No live AI API is connected yet — in Phase 2, this panel will connect to live proposal generation, application analysis, and client insights.";
}

export function FloatingAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I'm the FreelancePilot AI Copilot (Demo Preview). Ask for a proposal opener, pricing tip, follow-up template, or a quick summary of your sample pipeline.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, thinking]);

  function sendMessage(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed || thinking) return;

    const userMsg: Message = {
      id: `u-${nextIdRef.current++}`,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setThinking(true);

    window.setTimeout(() => {
      const reply: Message = {
        id: `a-${nextIdRef.current++}`,
        role: "assistant",
        text: getDemoReply(trimmed),
      };
      setMessages((prev) => [...prev, reply]);
      setThinking(false);
    }, 550);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            aria-label="FreelancePilot AI Assistant"
            className="mb-3 flex h-[480px] max-h-[72vh] w-[calc(100vw-2.5rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-blue-400/25 bg-[#091128]/92 shadow-[0_24px_80px_-16px_rgba(37,99,235,0.45),0_0_32px_-12px_rgba(139,92,246,0.4)] backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-blue-600/20 via-indigo-600/20 to-violet-600/20 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-lg shadow-blue-600/30">
                  <BotIcon size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-white">Pilot AI Assistant</p>
                    <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-amber-300 uppercase">
                      Demo
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Local preview · No paid API connected
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI assistant"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <XIcon size={16} />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
            >
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "rounded-br-sm bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-blue-600/25"
                        : "rounded-bl-sm border border-white/10 bg-white/[0.06] text-slate-200"
                    }`}
                  >
                    {msg.text}
                  </div>
                </motion.div>
              ))}

              {thinking && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.06] px-3.5 py-2.5">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400 [animation-delay:0ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400 [animation-delay:140ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:280ms]" />
                  </div>
                </div>
              )}
            </div>

            {/* Quick prompts */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-white/[0.07] px-3 py-2">
              {SUGGESTIONS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="shrink-0 rounded-full border border-blue-400/20 bg-blue-500/10 px-2.5 py-1 text-[11px] font-medium text-blue-200 transition hover:border-violet-400/40 hover:bg-violet-500/20 hover:text-white"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-white/10 bg-[#070d20]/80 p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Pilot AI (demo)…"
                className="glass-input flex-1 px-3.5 py-2 text-xs"
              />
              <RippleButton
                type="submit"
                disabled={!input.trim() || thinking}
                aria-label="Send message"
                className="h-9 w-9 shrink-0 rounded-xl p-0"
              >
                <SendIcon size={15} />
              </RippleButton>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Glowing floating action button */}
      <div className="relative">
        {!open && (
          <span
            aria-hidden="true"
            className="ai-pulse-ring pointer-events-none absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
          />
        )}
        <RippleButton
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? "Close AI Assistant" : "Open AI Assistant (Demo)"}
          className="h-14 w-14 rounded-full p-0 shadow-[0_12px_36px_-6px_rgba(59,130,246,0.7),0_0_24px_-4px_rgba(139,92,246,0.65)]"
        >
          {open ? <XIcon size={22} /> : <SparklesIcon size={22} />}
        </RippleButton>
      </div>
    </div>
  );
}
