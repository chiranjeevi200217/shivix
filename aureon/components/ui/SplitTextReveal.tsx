"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn, prefersReducedMotion } from "@/lib/utils";

interface SplitTextRevealProps {
  text: string;
  className?: string;
  trigger?: string;
  delay?: number;
  stagger?: number;
  splitBy?: "word" | "char";
}

export default function SplitTextReveal({
  text,
  className,
  trigger,
  delay = 0,
  stagger = 0.04,
  splitBy = "word",
}: SplitTextRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const container = containerRef.current;
    if (!container) return;

    const elements = container.querySelectorAll(".split-unit");

    const ctx = gsap.context(() => {
      gsap.fromTo(
        elements,
        { y: "110%", opacity: 0, rotateX: 45 },
        {
          y: "0%",
          opacity: 1,
          rotateX: 0,
          duration: 1,
          stagger,
          delay,
          ease: "power3.out",
          scrollTrigger: trigger
            ? {
                trigger: trigger,
                start: "top 80%",
                end: "top 30%",
                toggleActions: "play none none reverse",
              }
            : {
                trigger: container,
                start: "top 80%",
                end: "top 30%",
                toggleActions: "play none none reverse",
              },
        }
      );
    }, container);

    return () => ctx.revert();
  }, [text, trigger, delay, stagger]);

  const units = splitBy === "word" ? text.split(" ") : text.split("");

  return (
    <div
      ref={containerRef}
      className={cn("overflow-hidden", className)}
      style={{ perspective: "800px" }}
    >
      {units.map((unit, i) => (
        <span
          key={i}
          className="split-unit inline-block will-change-transform"
          style={{ transformOrigin: "bottom center" }}
        >
          {unit}
          {splitBy === "word" && i < units.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </div>
  );
}
