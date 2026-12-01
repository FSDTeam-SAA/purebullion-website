"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

/** Shows a toast after returning from Stripe Checkout and refreshes subscription data. */
export function CheckoutReturn() {
  const params = useSearchParams();
  const qc = useQueryClient();
  const status = params.get("checkout");
  useEffect(() => {
    if (status === "success") {
      toast.success("Payment received. Your subscription will activate in a moment.");
      qc.invalidateQueries({ queryKey: ["subscription"] });
      const t = setTimeout(() => qc.invalidateQueries({ queryKey: ["subscription"] }), 4000);
      return () => clearTimeout(t);
    }
    if (status === "cancelled") toast.info("Checkout cancelled. You have not been charged.");
  }, [status, qc]);
  return null;
}
