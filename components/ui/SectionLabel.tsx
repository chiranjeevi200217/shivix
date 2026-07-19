"use client";

import { cn } from "@/lib/utils";

interface SectionLabelProps {
  label: string;
  number?: string;
  className?: string;
}

export default function SectionLabel({ label, number, className }: SectionLabelProps) {
  return (
    <div className={cn("flex items-center gap-4", className)}>
      {number && (
        <span className="text-[10px] font-mono text-[var(--stone)] tracking-[0.15em]">
          {number}
        </span>
      )}
      <div className="w-8 h-[1px] bg-[var(--stone)]" />
      <span className="text-section-label">{label}</span>
    </div>
  );
}
