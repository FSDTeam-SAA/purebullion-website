"use client";

import { Button } from "@/components/ui/button";
import { FormModal } from "../../../_components/shared/FormModal";
import { btn, btnLight } from "../btn";

type Props = { open: boolean; onOpenChange: (o: boolean) => void };

export function PaymentMethodModal({ open, onOpenChange }: Props) {
  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title="Update payment method"
      iconSrc="/icons/subscription/card-bold.svg"
      footer={
        <>
          <Button variant="light" className={btnLight} onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button variant="gold" className={btn} onClick={() => onOpenChange(false)}>
            Got it
          </Button>
        </>
      }
    >
      <div className="text-[12px] font-bold leading-[1.2] text-[#8a9499]">
        <p>
          Card details are stored securely by our payment provider. Online card updates are not enabled yet; billing currently runs on the
          payment method used at checkout.
        </p>
      </div>
    </FormModal>
  );
}
