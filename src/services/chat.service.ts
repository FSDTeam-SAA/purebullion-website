import { apiClient } from "./apiClient";
import type { ApiResponse } from "@/types/auth.types";

export interface ChatCard {
  symbol: string;
  name: string | null;
  price: number;
  percentChange: number | null;
}
export interface ChatReply {
  reply: string;
  sources: string[];
  cards: ChatCard[];
  asOf: string | null;
}

export const chatService = {
  async send(message: string) {
    const { data } = await apiClient.post<ApiResponse<ChatReply>>("/chat/message", { message }, { timeout: 30000 });
    return data.data;
  },
};
