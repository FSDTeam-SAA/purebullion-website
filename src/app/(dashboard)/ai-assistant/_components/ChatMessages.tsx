import Image from "next/image";
import { Fragment } from "react";

export type Message =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "ai"; kind: "text"; text: string; error?: boolean; streaming?: boolean }
  | { id: string; role: "ai"; kind: "loading"; label?: string };

export function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex max-w-[409px] items-end justify-end gap-3 self-end">
      <div className="flex flex-col items-end gap-3 leading-[1.2]">
        <div className="flex flex-col items-end gap-1 rounded-l-2xl rounded-tr-2xl border border-[#f5f7ff] bg-pb-text p-3">
          <p className="whitespace-pre-wrap break-words text-[14px] font-medium leading-normal text-[#080b0c]">{text}</p>
        </div>
      </div>
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white font-['Space_Grotesk',sans-serif] text-[20px] font-medium text-[#5b7ff0] shadow-[0_0_4px_rgba(0,0,0,0.25)]">
        You
      </div>
    </div>
  );
}

function AiAvatar() {
  return (
    <div className="relative size-9 shrink-0 overflow-hidden rounded-full border border-[#8b93b8]">
      <Image src="/images/ai-assistant/ai-avatar.png" alt="Pure Bullion AI" fill sizes="36px" className="object-cover" />
    </div>
  );
}

function AiBubble({ children, time }: { children: React.ReactNode; time?: string }) {
  return (
    <div className="flex max-w-[668px] items-start gap-3">
      <AiAvatar />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-col gap-[11px] rounded-r-2xl rounded-bl-2xl bg-pb-surface p-4">{children}</div>
        {time && <p className="text-[10px] leading-[1.2] text-pb-muted">{time}</p>}
      </div>
    </div>
  );
}

/* ── Minimal, safe markdown: **bold**, headings, bullets, numbered lists, tables. No raw HTML. ── */

function inline(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={i} className="font-semibold text-pb-text">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    )
  );
}

const isTableRow = (l: string) => /^\s*\|.*\|\s*$/.test(l);
const isTableRule = (l: string) => /^\s*\|[\s:|-]+\|\s*$/.test(l);
const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

function RichText({ text }: { text: string }) {
  const lines = text.split("\n");
  const out: React.ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (isTableRow(line)) {
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) {
        if (!isTableRule(lines[i])) rows.push(cells(lines[i]));
        i++;
      }
      const [head, ...body] = rows;
      out.push(
        <div key={out.length} className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr>
                {head.map((c, k) => (
                  <th key={k} className="border-b border-[#293033] px-2 py-1 font-semibold text-pb-text">
                    {inline(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((r, k) => (
                <tr key={k}>
                  {r.map((c, j) => (
                    <td key={j} className="border-b border-[#293033] px-2 py-1">
                      {inline(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }
    const bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if (bullet || numbered) {
      const ordered = !!numbered;
      const items: string[] = [];
      while (i < lines.length) {
        const m = (ordered ? /^\s*\d+[.)]\s+(.*)$/ : /^\s*[-*•]\s+(.*)$/).exec(lines[i]);
        if (!m) break;
        items.push(m[1]);
        i++;
      }
      const Tag = ordered ? "ol" : "ul";
      out.push(
        <Tag key={out.length} className={`flex flex-col gap-1 pl-5 ${ordered ? "list-decimal" : "list-disc"}`}>
          {items.map((it, k) => (
            <li key={k}>{inline(it)}</li>
          ))}
        </Tag>
      );
      continue;
    }
    const heading = /^#{1,4}\s+(.*)$/.exec(line);
    if (heading) {
      out.push(
        <p key={out.length} className="font-semibold text-pb-text">
          {inline(heading[1])}
        </p>
      );
      i++;
      continue;
    }
    out.push(<p key={out.length}>{inline(line)}</p>);
    i++;
  }
  return <div className="flex flex-col gap-2">{out}</div>;
}

export function TextMessage({ text, error, streaming }: { text: string; error?: boolean; streaming?: boolean }) {
  return (
    <AiBubble>
      <p className="text-[12px] font-semibold leading-[1.2] text-[#697370]">PURE BULLION AI</p>
      <div className={`break-words text-[14px] leading-[1.5] ${error ? "text-[#d94f59]" : "text-pb-muted"}`}>
        {error ? <p className="whitespace-pre-wrap">{text}</p> : <RichText text={text} />}
        {streaming && <span className="ml-0.5 inline-block h-[14px] w-[2px] animate-pulse bg-pb-muted align-middle" />}
      </div>
    </AiBubble>
  );
}

export function LoadingMessage({ label }: { label?: string }) {
  return (
    <AiBubble>
      <p className="text-[11px] font-bold tracking-[0.6px] text-[#657282]">PURE BULLION AI</p>
      <p className="gold-gradient-text text-[14px] leading-[1.2]">{label || "Reading market data…"}</p>
    </AiBubble>
  );
}

export function MessageView({ m }: { m: Message }) {
  if (m.role === "user") return <UserBubble text={m.text} />;
  if (m.kind === "text") return <TextMessage text={m.text} error={m.error} streaming={m.streaming} />;
  return <LoadingMessage label={m.label} />;
}
