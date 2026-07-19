"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/utils";

export default function CloudTransition() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      layers.current.forEach((layer, i) => {
        if (!layer) return;

        gsap.fromTo(
          layer,
          { y: `${50 + i * 20}%`, opacity: 0 },
          {
            y: `-${50 + i * 30}%`,
            opacity: 0.7 + i * 0.1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const CloudSVG = ({ index }: { index: number }) => (
    <svg viewBox="0 0 1440 600" className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <filter id={`cloud-blur-${index}`}>
          <feGaussianBlur stdDeviation={30 + index * 10} />
        </filter>
      </defs>
      {Array.from({ length: 8 }).map((_, i) => (
        <ellipse
          key={i}
          cx={100 + ((i * 180 + index * 50) % 1440)}
          cy={200 + Math.sin(i * 2 + index) * 150}
          rx={180 + index * 30}
          ry={60 + index * 15}
          fill="white"
          filter={`url(#cloud-blur-${index})`}
          opacity={0.25 + index * 0.05}
        />
      ))}
    </svg>
  );

  return (
    <div
      ref={sectionRef}
      className="relative h-[60vh] overflow-hidden pointer-events-none"
      aria-hidden="true"
      style={{ zIndex: 15, mixBlendMode: "screen" }}
    >
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          ref={(el) => { layers.current[i] = el; }}
          className="absolute inset-0"
          style={{ filter: `blur(${4 - i}px)` }}
        >
          <CloudSVG index={i} />
        </div>
      ))}
    </div>
  );
}
