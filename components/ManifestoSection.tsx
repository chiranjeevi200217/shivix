"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/utils";

const MANIFESTO_WORDS = [
  "We", "don't", "just", "track", "locations.", "We", "track",
  "possibilities.", "Every", "signal.", "Every", "movement.",
  "Every", "second", "—", "rendered", "into", "intelligence",
  "that", "moves", "with", "precision,", "purpose,", "and",
  "absolute", "clarity."
];

export default function ManifestoSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const wordsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const section = sectionRef.current;
    const wordsContainer = wordsContainerRef.current;
    if (!section || !wordsContainer) return;

    const words = wordsContainer.querySelectorAll(".manifesto-word");

    const ctx = gsap.context(() => {
      // Pin the section
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: `+=${window.innerHeight * 2.5}`,
        pin: true,
        pinSpacing: true,
      });

      // Word-by-word reveal
      gsap.fromTo(
        words,
        {
            opacity: 0.08,
            scale: 0.96,
            filter: "blur(3px)",
          },
          {
            opacity: 1,
            scale: 1,
            filter: "blur(0px)",
            stagger: 0.05,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: `+=${window.innerHeight * 2.2}`,
              scrub: 1,
            },
          }
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      className="relative min-h-screen flex items-center justify-center bg-white overflow-hidden py-24"
      style={{ zIndex: 20 }}
    >
      {/* Anchor for direct #mission linking */}
      <div id="mission" className="absolute top-0 left-0" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 md:px-12 text-center">
        {/* Section label */}
        <div className="flex items-center justify-center gap-4 mb-12">
          <div className="w-12 h-[1px] bg-[var(--champagne)]" />
          <span className="text-section-label text-[var(--ink)] font-semibold tracking-[0.25em]">OUR MISSION</span>
          <div className="w-12 h-[1px] bg-[var(--champagne)]" />
        </div>

        {/* Word-by-word text */}
        <div ref={wordsContainerRef} className="text-manifesto text-[var(--ink)] font-light">
          {MANIFESTO_WORDS.map((word, i) => (
            <span
              key={i}
              className="manifesto-word inline-block mr-[0.35em] will-change-transform"
            >
              {word}
            </span>
          ))}
        </div>

        {/* Accent line */}
        <div className="mt-16 flex justify-center">
          <div className="w-32 h-[1.5px] bg-gradient-to-r from-transparent via-[var(--champagne)] to-transparent" />
        </div>
      </div>
    </section>
  );
}
