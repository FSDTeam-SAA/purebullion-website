"use client";

import Image from "next/image";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  onRun: () => void;
  running?: boolean;
};

export function ResultsHeader({ onRun, running }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-[24px] font-semibold leading-[1.2] text-white">Results</h1>

      <div className="flex items-end gap-4">
        <Button variant="gold" onClick={onRun} disabled={running} className="h-[51px] rounded-[8px] px-8 text-[16px] font-medium">
          {running ? (
            <Loader2 className="!size-5 animate-spin" />
          ) : (
            <Image src="/icons/stock-scanner/scan.svg" alt="" width={20} height={20} className="!size-5" />
          )}
          {running ? "Scanning…" : "Run scan"}
        </Button>
      </div>
    </div>
  );
}
