"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { MessageView, type Message } from "./ChatMessages";
import { suggestedPrompts } from "./data";
import { ChatError, TOOL_LABELS, chatService, formatRetry } from "@/services/chat.service";

const STORAGE_KEY = "pb_ai_conversation_id";

function store(id: string | null) {
  try {
    if (id) window.localStorage.setItem(STORAGE_KEY, id);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable: the conversation just won't survive a reload */
  }
}

function errorText(e: unknown): string {
  if (e instanceof ChatError) {
    if (e.code === "RATE_LIMITED") {
      const when = formatRetry(e.retryAfterS);
      return `You've reached your message limit for now.${when ? ` You can ask again ${when}.` : ""}`;
    }
    return e.message;
  }
  return "Something went wrong. Please try again.";
}

type Props = {
  resetKey: number;
  onAsked: (q: string) => void;
  onSource: (label: string) => void;
};

export function ChatPanel({ resetKey, onAsked, onSource }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const conversationRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const onAskedRef = useRef(onAsked);
  onAskedRef.current = onAsked;

  // Restore the last conversation (survives reloads) from the backend.
  useEffect(() => {
    let cancelled = false;
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    if (!saved) return;
    chatService
      .getConversation(saved)
      .then((c) => {
        if (cancelled) return;
        conversationRef.current = c.conversation_id;
        setMessages(
          c.messages.map((m, i) =>
            m.role === "user"
              ? { id: `h${i}`, role: "user" as const, text: m.content }
              : { id: `h${i}`, role: "ai" as const, kind: "text" as const, text: m.content }
          )
        );
        c.messages.filter((m) => m.role === "user").forEach((m) => onAskedRef.current(m.content));
        c.messages.forEach((m) => m.tools_used.forEach((t) => TOOL_LABELS[t] && onSource(TOOL_LABELS[t].source)));
      })
      .catch(() => store(null)); // expired / not ours / AI down: start fresh
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // "New chat": stop any running answer and forget the conversation.
  useEffect(() => {
    if (resetKey === 0) return;
    abortRef.current?.abort();
    conversationRef.current = null;
    store(null);
    setMessages([]);
    setBusy(false);
  }, [resetKey]);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    const t = text.trim();
    if (!t || busy) return;
    const id = String(Date.now());
    const aiId = `a${id}`;
    const patch = (next: Message) => setMessages((m) => m.map((x) => (x.id === aiId ? next : x)));

    setMessages((m) => [...m, { id: `u${id}`, role: "user", text: t }, { id: aiId, role: "ai", kind: "loading" }]);
    setValue("");
    setBusy(true);
    onAsked(t);

    const controller = new AbortController();
    abortRef.current = controller;
    let answer = "";
    try {
      await chatService.stream(
        t,
        conversationRef.current,
        {
          onMeta: (cid) => {
            conversationRef.current = cid;
            store(cid);
          },
          onToken: (chunk) => {
            answer += chunk;
            patch({ id: aiId, role: "ai", kind: "text", text: answer, streaming: true });
          },
          onToolCall: (name, status) => {
            const label = TOOL_LABELS[name];
            if (status === "started" && !answer) patch({ id: aiId, role: "ai", kind: "loading", label: label?.working });
            if (status === "completed" && label) onSource(label.source);
          },
          onReplace: (full) => {
            answer = full;
            patch({ id: aiId, role: "ai", kind: "text", text: full, streaming: true });
          },
          onDone: () => patch({ id: aiId, role: "ai", kind: "text", text: answer, streaming: false }),
        },
        controller.signal
      );
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return; // user started a new chat / left the page
      if (e instanceof ChatError && e.status === 404) {
        conversationRef.current = null; // stale conversation id
        store(null);
      }
      patch({ id: aiId, role: "ai", kind: "text", text: errorText(e), error: true });
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <section className="flex min-h-[640px] min-w-0 flex-1 flex-col overflow-hidden lg:min-h-0 rounded-lg bg-pb-head backdrop-blur-[10px]">
      <header className="flex items-center justify-between gap-4 border-b-2 border-pb-text p-4">
        <div className="flex items-start gap-2">
          <Image src="/icons/ai-assistant/news.svg" alt="" width={24} height={24} />
          <div className="flex flex-col gap-2 leading-[1.2]">
            <h2 className="whitespace-nowrap text-[24px] font-medium text-pb-text">AI financial research assistant </h2>
            <p className="text-[12px] text-pb-muted">Research only — cannot place trades or give personalized advice</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="rounded border border-pb-gold-dark bg-[rgba(8,11,12,0.32)] px-2 py-1 font-[Montserrat,sans-serif] text-[12px] font-medium text-pb-text">
            Sources on
          </button>
          <button type="button" aria-label="More" className="flex items-center justify-center rounded border border-pb-gold-dark bg-[rgba(8,11,12,0.32)] px-2 py-1">
            <Image src="/icons/ai-assistant/more.svg" alt="" width={16} height={16} />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col p-4">
        <div ref={scrollRef} className="pb-scroll flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto border-b border-pb-muted pb-2">
          {messages.length === 0 && (
            <p className="m-auto max-w-[420px] text-center text-[14px] text-pb-muted">
              Ask about a stock, ETF, sector, signal or today&apos;s market. Answers use live Pure Bullion data.
            </p>
          )}
          {messages.map((m) => (
            <MessageView key={m.id} m={m} />
          ))}
        </div>
        <div className="flex flex-col gap-4 py-4">
          <div className="flex flex-wrap items-center gap-4">
            {suggestedPrompts.map((p) => (
              <button key={p} type="button" disabled={busy} onClick={() => send(p)} className="rounded-lg bg-pb-surface p-2 text-[11px] font-bold tracking-[0.6px] text-[#657282] disabled:opacity-50">
                {p}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(value);
            }}
            className="flex items-center gap-4 overflow-hidden rounded-lg border border-pb-gold-dark bg-[rgba(231,192,66,0.1)] px-6 py-3"
          >
            <Image src="/icons/ai-assistant/attach.svg" alt="Attach" width={24} height={24} />
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Ask about any covered stock, ETF, sector or session…"
              className="min-w-0 flex-1 bg-transparent font-['Space_Grotesk',sans-serif] text-[16px] text-pb-text outline-none placeholder:text-pb-muted"
            />
            <button type="button" aria-label="Voice input" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[rgba(241,244,243,0.2)]">
              <Image src="/icons/ai-assistant/mic.svg" alt="" width={24} height={24} />
            </button>
            <button type="submit" disabled={busy || !value.trim()} aria-label="Send" className="gold-gradient-btn flex size-10 shrink-0 items-center justify-center rounded-full disabled:opacity-50">
              <Image src="/icons/ai-assistant/send.svg" alt="" width={24} height={24} />
            </button>
          </form>
          <p className="text-[12px] leading-normal text-pb-muted">The assistant can be wrong. It provides research, not investment advice, and cannot place trades.</p>
        </div>
      </div>
    </section>
  );
}
