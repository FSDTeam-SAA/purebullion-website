import { API_BASE_URL, apiClient, getAccessToken, refreshAccessToken } from "./apiClient";
import type { ApiErrorResponse, ApiResponse } from "@/types/auth.types";

/**
 * Research Assistant client. The browser only talks to the Pure Bullion backend
 * (`/ai/chat`), which proxies to the AI service. Answers stream as Server-Sent Events.
 */

export type ToolStatus = "started" | "completed" | "failed";

export interface ChatStreamHandlers {
  onMeta?: (conversationId: string) => void;
  onToken?: (text: string) => void;
  onToolCall?: (name: string, status: ToolStatus) => void;
  /** Guardrails rewrote the answer: replace everything shown so far with `text`. */
  onReplace?: (text: string) => void;
  onDone?: (info: { conversationId: string; messageId: number | null; replaced: boolean }) => void;
}

export interface ChatMessageDto {
  id: number | null;
  role: "user" | "assistant";
  content: string;
  tools_used: string[];
  created_at: string | null;
}

export interface ChatConversationDto {
  conversation_id: string;
  messages: ChatMessageDto[];
}

export class ChatError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status?: number,
    public readonly retryAfterS?: number
  ) {
    super(message);
    this.name = "ChatError";
  }
}

const FRIENDLY: Record<string, string> = {
  FORBIDDEN: "Your plan does not include the Research Assistant.",
  LLM_UNAVAILABLE: "The AI assistant is temporarily unavailable. Please try again.",
  DATA_UNAVAILABLE: "The AI assistant is temporarily unavailable. Please try again.",
  AI_UNAVAILABLE: "The AI assistant is temporarily unavailable. Please try again.",
};

async function toChatError(res: Response): Promise<ChatError> {
  const body = (await res.json().catch(() => null)) as (ApiErrorResponse & { code?: string; retryAfter?: number }) | null;
  const code = body?.code ?? body?.error?.code ?? "ERROR";
  const retryHeader = Number(res.headers.get("retry-after"));
  const retry = body?.retryAfter ?? (Number.isFinite(retryHeader) && retryHeader > 0 ? retryHeader : undefined);
  const message =
    FRIENDLY[code] ||
    (typeof body?.message === "string" ? body.message : "") ||
    body?.errorSources?.[0]?.message ||
    "Something went wrong. Please try again.";
  return new ChatError(message, code, res.status, retry);
}

interface SseFrame {
  event: string;
  data: string;
}

function parseFrame(raw: string): SseFrame | null {
  let event = "message";
  const data: string[] = [];
  for (const line of raw.split("\n")) {
    if (line.startsWith("event:")) event = line.slice(6).trim();
    else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""));
  }
  return data.length ? { event, data: data.join("\n") } : null;
}

async function openStream(body: object, signal: AbortSignal, retried = false): Promise<Response> {
  const token = await getAccessToken();
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/ai/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if ((err as Error)?.name === "AbortError") throw err;
    throw new ChatError("Cannot connect to the server. Please try again.", "NETWORK");
  }
  if (res.status === 401 && !retried) {
    const fresh = await refreshAccessToken();
    if (fresh) return openStream(body, signal, true);
  }
  if (!res.ok) throw await toChatError(res);
  if (!res.body) throw new ChatError("The AI assistant is temporarily unavailable.", "AI_UNAVAILABLE");
  return res;
}

export const chatService = {
  /**
   * Sends one message and streams the answer through `handlers`.
   * Resolves when the stream ends. Throws `ChatError` for failures (including the
   * stream's own `error` event). Aborting `signal` stops the request silently (AbortError).
   */
  async stream(
    message: string,
    conversationId: string | null,
    handlers: ChatStreamHandlers,
    signal: AbortSignal
  ): Promise<void> {
    const res = await openStream({ message, ...(conversationId && { conversationId }) }, signal);
    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let finished = false;

    const dispatch = (frame: SseFrame) => {
      let data: Record<string, unknown>;
      try {
        data = JSON.parse(frame.data) as Record<string, unknown>;
      } catch {
        return;
      }
      switch (frame.event) {
        case "meta":
          handlers.onMeta?.(String(data.conversation_id));
          break;
        case "token":
          handlers.onToken?.(String(data.text ?? ""));
          break;
        case "tool_call":
          handlers.onToolCall?.(String(data.name), data.status as ToolStatus);
          break;
        case "replace":
          handlers.onReplace?.(String(data.text ?? ""));
          break;
        case "done":
          finished = true;
          handlers.onDone?.({
            conversationId: String(data.conversation_id),
            messageId: typeof data.message_id === "number" ? data.message_id : null,
            replaced: Boolean(data.replaced),
          });
          break;
        case "error": {
          finished = true;
          const code = String(data.code ?? "ERROR");
          throw new ChatError(FRIENDLY[code] ?? String(data.message ?? "Something went wrong."), code);
        }
      }
    };

    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
      let idx: number;
      while ((idx = buffer.indexOf("\n\n")) !== -1) {
        const frame = parseFrame(buffer.slice(0, idx));
        buffer = buffer.slice(idx + 2);
        if (frame) dispatch(frame);
      }
    }
    if (!finished) throw new ChatError("The answer was interrupted. Please try again.", "INTERRUPTED");
  },

  async getConversation(conversationId: string) {
    const { data } = await apiClient.get<ApiResponse<ChatConversationDto>>(`/ai/chat/conversations/${conversationId}`, {
      timeout: 20000,
    });
    return data.data;
  },
};

/** Human label for a tool the assistant is running (shown while it works). */
export const TOOL_LABELS: Record<string, { working: string; source: string }> = {
  get_market_overview: { working: "Reading the market overview…", source: "Market overview" },
  get_quote: { working: "Fetching quote…", source: "Live quotes" },
  get_price_history: { working: "Loading price history…", source: "Price history" },
  get_company_profile: { working: "Looking up company profile…", source: "Company profiles" },
  get_news: { working: "Checking the latest news…", source: "News feed" },
  get_earnings_calendar: { working: "Checking the earnings calendar…", source: "Earnings calendar" },
  get_signals: { working: "Reading published signals…", source: "Pure Bullion signals" },
  search_knowledge: { working: "Searching Pure Bullion research…", source: "Pure Bullion research" },
};

export function formatRetry(seconds?: number): string {
  if (!seconds || seconds <= 0) return "";
  if (seconds < 90) return "in about a minute";
  const m = Math.round(seconds / 60);
  if (m < 90) return `in about ${m} minutes`;
  const h = Math.round(seconds / 3600);
  return `in about ${h} hour${h === 1 ? "" : "s"}`;
}
