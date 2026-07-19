"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn, prefersReducedMotion } from "@/lib/utils";
import SectionLabel from "@/components/ui/SectionLabel";

const SERVICES = [
  {
    id: "track",
    label: "Track",
    title: "Real-Time Tracking",
    description: "Monitor vehicles, assets, and people across the globe with sub-second position updates. Our multi-constellation GNSS platform delivers centimeter-level accuracy in any environment.",
    features: ["Live map view", "Multi-fleet dashboard", "Custom map layers", "Satellite imagery"],
    gradient: "from-[var(--surface)] to-white",
  },
  {
    id: "monitor",
    label: "Monitor",
    title: "Intelligent Monitoring",
    description: "AI-powered anomaly detection watches over your assets 24/7. Predictive alerts for maintenance, behavioral scoring for drivers, and automated compliance reporting.",
    features: ["AI anomaly detection", "Driver behavior scoring", "Predictive maintenance", "Compliance reports"],
    gradient: "from-[var(--surface)] to-white",
  },
  {
    id: "protect",
    label: "Protect",
    title: "Asset Protection",
    description: "Military-grade anti-theft systems with tamper detection, killswitch integration, and instant recovery coordination. Your assets, guarded by intelligence.",
    features: ["Tamper alerts", "Remote immobilization", "Recovery coordination", "Insurance integration"],
    gradient: "from-[var(--surface)] to-white",
  },
];

export default function ServicesSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        section,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.5,
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative min-h-screen bg-[var(--surface)] py-32 border-t border-[var(--stone)]/40"
      style={{ zIndex: 20 }}
    >
      <div className="max-w-7xl mx-auto px-8">
        <div className="mb-20">
          <SectionLabel label="SERVICES" number="05" className="text-[var(--muted-ink)] mb-8" />
          <h2 className="text-section-title text-[var(--ink)]">
            Three pillars of<br />
            <span className="font-editorial italic text-[var(--champagne)]">total control</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-[var(--stone)]/60 rounded-2xl overflow-hidden bg-white shadow-sm">
          {SERVICES.map((service, i) => (
            <div
              key={service.id}
              className={cn(
                "relative cursor-pointer transition-all duration-700",
                "border-r border-[var(--stone)]/60 last:border-r-0",
                activeIndex === i ? "bg-[rgba(184,150,80,0.08)]" : "bg-white hover:bg-[var(--surface)]"
              )}
              onClick={() => setActiveIndex(i)}
              role="button"
              tabIndex={0}
              aria-expanded={activeIndex === i}
            >
              {/* Header */}
              <div className="p-8 md:p-10">
                <span className="text-[10px] font-mono tracking-[0.2em] text-[var(--muted-ink)] block mb-4">
                  {String(i + 1).padStart(2, "0")}
                </span>

                <h3 className={cn(
                  "text-2xl font-display font-semibold tracking-tight mb-2 transition-colors duration-500",
                  activeIndex === i ? "text-[var(--champagne)]" : "text-[var(--ink)]"
                )}>
                  {service.label}
                </h3>

                {/* Active indicator */}
                <motion.div
                  className="w-8 h-[2px] bg-[var(--champagne)] mt-4"
                  animate={{ scaleX: activeIndex === i ? 1 : 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: "left" }}
                />
              </div>

              {/* Expanded content */}
              <AnimatePresence>
                {activeIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-8 md:px-10 pb-10">
                      <h4 className="text-lg font-display text-[var(--ink)] mb-4">{service.title}</h4>
                      <p className="text-section-body text-[var(--muted-ink)] mb-8 leading-relaxed">
                        {service.description}
                      </p>

                      {/* Feature grid */}
                      <div className="grid grid-cols-2 gap-3">
                        {service.features.map((feat, fi) => (
                          <div
                            key={fi}
                            className="flex items-center gap-2 text-xs text-[var(--ink)] py-2"
                          >
                            <div className="w-1.5 h-1.5 rounded-full bg-[var(--champagne)]" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>

                      {/* CTA */}
                      <button className="mt-8 group flex items-center gap-3 text-[var(--champagne)] text-xs uppercase tracking-[0.2em] font-medium transition-all duration-300 hover:gap-5">
                        Learn More
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="transition-transform duration-300 group-hover:translate-x-1">
                          <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
