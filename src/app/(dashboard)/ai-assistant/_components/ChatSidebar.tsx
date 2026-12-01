"use client";

import Image from "next/image";

type Props = { titles: string[]; onNewChat: () => void };

export function ChatSidebar({ titles, onNewChat }: Props) {
  return (
    <aside className="pb-scroll flex w-full shrink-0 flex-col gap-4 rounded-lg bg-pb-head p-4 lg:min-h-0 lg:w-[364px] lg:overflow-y-auto">
      <button
        type="button"
        onClick={onNewChat}
        className="gold-gradient-btn flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-8 py-4 text-[16px] font-medium text-black"
      >
        <Image src="/icons/ai-assistant/add.svg" alt="" width={20} height={20} />
        New Chat
      </button>
      <p className="bg-[#293033] px-4 py-2 text-[14px] leading-normal text-pb-muted">THIS SESSION</p>
      <div className="flex flex-col gap-2">
        {titles.length === 0 && <p className="px-4 text-[14px] text-pb-muted">Your questions will appear here.</p>}
        {titles.map((t, i) => (
          <p key={`${t}-${i}`} className="truncate px-4 py-2 text-[14px] font-medium text-pb-text">
            {t}
          </p>
        ))}
      </div>
    </aside>
  );
}
