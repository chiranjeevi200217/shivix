"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/utils";
import SectionLabel from "@/components/ui/SectionLabel";

const PROJECTS = [
  {
    title: "Fleet Intelligence",
    subtitle: "Real-Time Fleet Tracking & Analytics",
    description: "Monitor your entire fleet in real time. Route optimization, driver behavior, fuel analytics — all in one dashboard.",
    gradient: "from-[var(--surface)] via-white to-[var(--surface)]",
    accent: "#B89650",
    icon: "🚛",
  },
  {
    title: "Personal Tracker",
    subtitle: "Wearable GPS for Family Safety",
    description: "Keep your loved ones safe with ultra-compact GPS trackers. Geofencing alerts, SOS buttons, and 30-day battery life.",
    gradient: "from-white via-[var(--surface)] to-white",
    accent: "#6C8FA3",
    icon: "👤",
  },
  {
    title: "Asset Guardian",
    subtitle: "High-Value Asset Protection",
    description: "Protect what matters most. Tamper-proof GPS tracking for vehicles, containers, equipment, and luxury assets worldwide.",
    gradient: "from-[var(--surface)] via-white to-[var(--surface)]",
    accent: "#B89650",
    icon: "🔒",
  },
];

export default function AnthologySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const ctx = gsap.context(() => {
      // Horizontal scroll
      const totalWidth = track.scrollWidth - window.innerWidth;

      gsap.to(track, {
        x: -totalWidth,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${totalWidth}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
        },
      });

      // Parallax on each card's icon/image area
      cardsRef.current.forEach((card) => {
        if (!card) return;
        const inner = card.querySelector(".card-visual");
        if (!inner) return;

        gsap.fromTo(
          inner,
          { y: 60, scale: 0.92 },
          {
            y: -60,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              containerAnimation: gsap.getById?.("horizontal-scroll") || undefined,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          }
        );
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="anthology"
      className="relative overflow-hidden bg-white border-t border-[var(--stone)]/40"
      style={{ zIndex: 20 }}
    >
      <div className="absolute top-12 left-12 z-10">
        <SectionLabel label="SOLUTIONS" number="02" className="text-[var(--muted-ink)]" />
      </div>

      <div
        ref={trackRef}
        className="flex items-stretch h-screen"
        style={{ width: `${PROJECTS.length * 100}vw` }}
      >
        {PROJECTS.map((project, i) => (
          <div
            key={i}
            ref={(el) => { cardsRef.current[i] = el; }}
            className="relative w-screen h-screen flex items-center justify-center px-8 md:px-16"
          >
            {/* Background gradient */}
            <div className={`absolute inset-0 bg-gradient-to-br ${project.gradient}`} />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 max-w-6xl mx-auto w-full">
              {/* Visual */}
              <div className="card-visual flex items-center justify-center">
                <div
                  className="relative w-72 h-72 md:w-96 md:h-96 rounded-3xl overflow-hidden flex items-center justify-center bg-white shadow-md"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${project.accent}22, transparent 60%)`,
                    border: `1px solid ${project.accent}40`,
                  }}
                >
                  {/* Animated rings */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div
                      className="absolute w-48 h-48 rounded-full border animate-float"
                      style={{ borderColor: `${project.accent}30` }}
                    />
                    <div
                      className="absolute w-64 h-64 rounded-full border animate-float"
                      style={{ borderColor: `${project.accent}20`, animationDelay: "1s" }}
                    />
                    <div
                      className="absolute w-80 h-80 rounded-full border animate-float"
                      style={{ borderColor: `${project.accent}15`, animationDelay: "2s" }}
                    />
                  </div>

                  {/* Icon */}
                  <span className="text-7xl relative z-10">{project.icon}</span>

                  {/* GPS dot pulse */}
                  <div className="absolute bottom-8 right-8">
                    <div className="relative">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.accent }} />
                      <div
                        className="absolute inset-0 w-3 h-3 rounded-full animate-ping"
                        style={{ backgroundColor: project.accent, opacity: 0.4 }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="flex flex-col justify-center">
                <span
                  className="text-[10px] font-mono tracking-[0.2em] mb-4"
                  style={{ color: project.accent }}
                >
                  {String(i + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")}
                </span>
                <h3 className="text-section-title text-[var(--ink)] mb-4">{project.title}</h3>
                <p className="text-[var(--muted-ink)] font-editorial italic text-xl mb-6">{project.subtitle}</p>
                <p className="text-section-body text-[var(--muted-ink)] max-w-md">{project.description}</p>

                {/* CTA */}
                <div className="mt-8">
                  <button
                    className="group relative px-8 py-3 rounded-full border transition-all duration-500 hover:scale-105"
                    style={{ borderColor: `${project.accent}30`, color: project.accent }}
                  >
                    <span className="relative z-10 text-xs uppercase tracking-[0.2em] font-medium">
                      Explore Solution
                    </span>
                    <div
                      className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{ background: `${project.accent}10` }}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
