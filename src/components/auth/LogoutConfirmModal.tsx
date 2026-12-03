"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { authService } from "@/services/auth.service";

type LogoutConfirmModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function LogoutConfirmModal({ open, onOpenChange }: LogoutConfirmModalProps) {
  const [loading, setLoading] = useState(false);

  async function handleConfirmLogout() {
    if (loading) return;
    setLoading(true);
    try {
      const hasToken =
        typeof window !== "undefined" && Boolean(localStorage.getItem("accessToken"));
      if (hasToken) {
        await authService.logout().catch(() => null);
      }
    } finally {
      try {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("userRole");
        sessionStorage.removeItem("pb_session_active");
      } catch {
        /* storage unavailable */
      }
      await signOut({ callbackUrl: "/login" });
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !loading && onOpenChange(next)}>
      <DialogContent className="max-w-[440px] border-[#293033] bg-[#121719] text-pb-text sm:rounded-lg">
        <DialogHeader className="gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-[#222a2d] bg-[rgba(217,79,89,0.12)] text-[#d94f59]">
              <LogOut className="size-5" />
            </span>
            <DialogTitle className="text-[20px] font-bold text-pb-text">
              Log out of Pure Bullion?
            </DialogTitle>
          </div>
          <DialogDescription className="text-[14px] leading-relaxed text-pb-muted">
            Are you sure you want to log out? You will need to sign in again to access your
            dashboard, signals, and AI research assistant.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-2 gap-3 sm:gap-3">
          <Button
            type="button"
            variant="light"
            disabled={loading}
            onClick={() => onOpenChange(false)}
            className="h-10 rounded-lg px-5 text-[14px] font-medium"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={loading}
            onClick={handleConfirmLogout}
            className="h-10 rounded-lg bg-[#d94f59] px-5 text-[14px] font-medium text-white hover:bg-[#c53d47]"
          >
            {loading ? "Logging out..." : "Yes, Log out"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
