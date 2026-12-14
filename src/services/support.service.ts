import { apiClient } from "./apiClient";
import type { ApiResponse } from "@/types/auth.types";

export interface ContactPayload {
  name: string;
  email: string;
  phoneNumber?: string;
  message: string;
}

export const supportService = {
  async submitContact(payload: ContactPayload) {
    const r = await apiClient.post<ApiResponse<unknown>>("/support/contact", payload);
    return r.data;
  },
};
