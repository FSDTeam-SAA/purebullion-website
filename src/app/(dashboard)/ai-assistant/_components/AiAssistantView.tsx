"use client";

import { useState } from "react";
import { ChatPanel } from "./ChatPanel";
import { ChatSidebar } from "./ChatSidebar";
import { ContextColumn } from "./ContextColumn";
import type { ChatCard } from "@/services/chat.service";

export function AiAssistantView() {
  const [resetKey, setResetKey] = useState(0);
  const [titles, setTitles] = useState<string[]>([]);
  const [sources, setSources] = useState<string[]>([]);
  const [cards, setCards] = useState<ChatCard[]>([]);

  return (
    <div className="flex flex-col gap-6 p-6 lg:h-full lg:min-h-0 lg:flex-row lg:items-stretch">
      <ChatSidebar
        titles={titles}
        onNewChat={() => {
          setResetKey((k) => k + 1);
          setSources([]);
          setCards([]);
        }}
      />
      <ChatPanel
        resetKey={resetKey}
        onAsked={(q) => setTitles((t) => (t[0] === q ? t : [q, ...t].slice(0, 15)))}
        onResult={(s, c) => {
          setSources(s);
          setCards(c);
        }}
      />
      <ContextColumn sources={sources} cards={cards} />
    </div>
  );
}
