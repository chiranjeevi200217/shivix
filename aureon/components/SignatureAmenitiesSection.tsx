"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/utils";
import SectionLabel from "@/components/ui/SectionLabel";

const FEATURES = [
  {
    title: "Real-Time Alerts",
    description: "Instant notifications for geofence breaches, speed violations, tampering, and route deviations. Every anomaly, caught the moment it happens.",
    icon: (
      <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="32" cy="32" r="24" opacity="0.3" />
        <path d="M32 16v16l10 10" strokeLinecap="round" />
        <circle cx="32" cy="32" r="4" fill="currentColor" opacity="0.6" />
        <path d="M32 4v4M32 56v4M4 32h4M56 32h4" strokeLinecap="round" opacity="0.4" />
      </svg>
    ),
    stat: "< 2s",
    statLabel: "Alert Latency",
  },
  {
    title: "Smart Geofencing",
    description: "Draw unlimited zones on the map. Circular, polygon, or corridor. Get notified when assets enter, exit, or dwell too long.",
    icon: (
      <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <polygon points="16,20 48,12 52,44 24,52 8,36" opacity="0.3" />
        <polygon points="16,20 48,12 52,44 24,52 8,36" strokeDasharray="4 4" />
        <circle cx="32" cy="32" r="3" fill="currentColor" />
        <circle cx="32" cy="32" r="8" strokeDasharray="2 2" opacity="0.5" />
      </svg>
    ),
    stat: "∞",
    statLabel: "Geofence Zones",
  },
  {
    title: "Route History",
    description: "365 days of breadcrumb trail data. Replay any journey. Analyze stop patterns, idle times, and route efficiency with AI insights.",
    icon: (
      <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M8 48 C 16 20, 28 40, 36 16 S 52 30, 56 12" strokeLinecap="round" />
        <circle cx="8" cy="48" r="3" fill="currentColor" opacity="0.6" />
        <circle cx="36" cy="16" r="3" fill="currentColor" opacity="0.6" />
        <circle cx="56" cy="12" r="3" fill="currentColor" />
      </svg>
    ),
    stat: "365",
    statLabel: "Days of History",
  },
];

export default function SignatureAmenitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      cardsRef.current.forEach((card, i) => {
        if (!card) return;

        // Curtain reveal
        const curtain = card.querySelector(".curtain-overlay");
        const content = card.querySelector(".feature-content");
        const stat = card.querySelector(".feature-stat");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: "top 75%",
            end: "top 25%",
            scrub: 1,
          },
        });

        if (curtain) {
          tl.fromTo(curtain, { scaleY: 1 }, { scaleY: 0, duration: 0.6, ease: "power2.inOut" }, 0);
        }
        if (content) {
          tl.fromTo(content, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 0.2);
        }
        if (stat) {
          tl.fromTo(stat, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.5)" }, 0.3);
        }
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="features"
      className="relative py-32 md:py-48 bg-[var(--background)]"
      style={{ zIndex: 20 }}
    >
      <div className="max-w-7xl mx-auto px-8">
        <div className="flex items-center justify-between mb-20">
          <SectionLabel label="FEATURES" number="04" />
          <p className="text-section-body text-[var(--muted-ink)] max-w-md text-right hidden md:block">
            Every feature engineered for<br />
            <span className="font-editorial italic text-[var(--champagne)]">absolute operational clarity</span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {FEATURES.map((feature, i) => (
            <div
              key={i}
              ref={(el) => { cardsRef.current[i] = el; }}
              className="relative group"
            >
              {/* Card */}
              <div className="relative overflow-hidden rounded-2xl bg-[var(--surface)] border border-[var(--stone)]/20 p-8 md:p-10 min-h-[420px] flex flex-col justify-between transition-all duration-700 hover:shadow-[0_8px_48px_rgba(138,106,62,0.08)]">
                {/* Curtain overlay */}
                <div
                  className="curtain-overlay absolute inset-0 bg-[var(--mist)] z-10 origin-top"
                />

                {/* Content */}
                <div className="feature-content relative z-20">
                  {/* Icon */}
                  <div className="text-[var(--champagne)] mb-8">
                    {feature.icon}
                  </div>

                  <h3 className="text-2xl font-display font-semibold text-[var(--ink)] mb-4 tracking-tight">
                    {feature.title}
                  </h3>

                  <p className="text-section-body text-[var(--muted-ink)] leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                {/* Stat */}
                <div className="feature-stat relative z-20 mt-8 pt-6 border-t border-[var(--stone)]/15">
                  <span className="text-4xl font-display font-bold text-[var(--champagne)] tracking-tight">
                    {feature.stat}
                  </span>
                  <span className="block text-[10px] tracking-[0.2em] uppercase text-[var(--muted-ink)] mt-1">
                    {feature.statLabel}
                  </span>
                </div>

                {/* Hover gradient */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-[1]">
                  <div className="absolute inset-0 bg-gradient-to-br from-[rgba(200,169,106,0.05)] to-transparent" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
