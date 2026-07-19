"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn, prefersReducedMotion } from "@/lib/utils";
import MagneticButton from "@/components/ui/MagneticButton";

export default function FinalCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", company: "", fleet: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const particlesRef = useRef<{ x: number; y: number; vx: number; vy: number; size: number; alpha: number; }[]>([]);
  const rafRef = useRef(0);

  // Particle canvas
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = canvas.parentElement?.offsetHeight || 600;
    };
    resize();
    window.addEventListener("resize", resize);

    // Initialize particles
    for (let i = 0; i < 60; i++) {
      particlesRef.current.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -Math.random() * 0.5 - 0.1,
        size: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.4 + 0.1,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Reset if out of bounds
        if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
        if (p.x < -10 || p.x > canvas.width + 10) { p.x = Math.random() * canvas.width; }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(184, 150, 80, ${p.alpha})`;
        ctx.fill();
      });

      // Draw connections
      for (let i = 0; i < particlesRef.current.length; i++) {
        for (let j = i + 1; j < particlesRef.current.length; j++) {
          const dx = particlesRef.current[i].x - particlesRef.current[j].x;
          const dy = particlesRef.current[i].y - particlesRef.current[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particlesRef.current[i].x, particlesRef.current[i].y);
            ctx.lineTo(particlesRef.current[j].x, particlesRef.current[j].y);
            ctx.strokeStyle = `rgba(184, 150, 80, ${(1 - dist / 120) * 0.15})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Scroll animation
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cta-content",
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 70%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      setIsModalOpen(false);
      setIsSubmitted(false);
      setFormData({ name: "", email: "", company: "", fleet: "" });
    }, 3000);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="cta"
      className="relative min-h-screen bg-white flex items-center justify-center overflow-hidden border-t border-[var(--stone)]/40"
      style={{ zIndex: 20 }}
    >
      {/* Particle canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
      />

      {/* Gradient atmosphere */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-[rgba(184,150,80,0.06)] blur-[120px]" />
      </div>

      {/* CTA Content */}
      <div className="cta-content relative z-10 text-center px-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[var(--champagne)]/30" />
          <span className="text-section-label text-[var(--muted-ink)]">BEGIN TRACKING</span>
          <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[var(--champagne)]/30" />
        </div>

        <h2 className="text-section-title text-[var(--ink)] mb-6">
          Ready to see<br />
          <span className="font-editorial italic text-[var(--champagne)]">everything?</span>
        </h2>

        <p className="text-section-body text-[var(--muted-ink)] max-w-lg mx-auto mb-12">
          Schedule a private demonstration. Our team will configure a tracking 
          solution tailored to your fleet, your assets, your operations.
        </p>

        <MagneticButton
          onClick={() => setIsModalOpen(true)}
          className="px-10 py-4 rounded-full bg-[var(--champagne)] text-[var(--ink)] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[var(--bronze)] transition-colors duration-500 shadow-[0_4px_24px_rgba(200,169,106,0.3)]"
        >
          Schedule Consultation
        </MagneticButton>

        <div className="mt-16 flex items-center justify-center gap-8 text-[var(--muted-ink)] text-xs tracking-[0.15em]">
          <span>ENCRYPTED</span>
          <div className="w-1 h-1 rounded-full bg-[var(--champagne)]" />
          <span>PRIVATE</span>
          <div className="w-1 h-1 rounded-full bg-[var(--champagne)]" />
          <span>IMMEDIATE</span>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-8 left-0 right-0 flex items-center justify-between px-8 text-[var(--muted-ink)] text-[10px] tracking-[0.15em]">
        <span>&copy; {new Date().getFullYear()} SHIVIX</span>
        <div className="flex items-center gap-6">
          <span>PRIVACY</span>
          <span>TERMS</span>
          <span>CONTACT</span>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[200] flex items-center justify-center px-6"
            onClick={() => setIsModalOpen(false)}
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-md" />

            {/* Modal Content */}
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-md bg-[var(--surface)] rounded-2xl p-10 shadow-[0_24px_80px_rgba(0,0,0,0.4)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close */}
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-[var(--mist)] transition-colors"
                aria-label="Close modal"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M1 1l12 12M13 1L1 13" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>

              {isSubmitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[rgba(200,169,106,0.1)] flex items-center justify-center">
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                      <path d="M8 16l6 6 10-12" stroke="var(--champagne)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-display font-semibold text-[var(--ink)] mb-2">Request Received</h3>
                  <p className="text-section-body text-[var(--muted-ink)]">We'll contact you within 24 hours.</p>
                </div>
              ) : (
                <>
                  <h3 className="text-xl font-display font-semibold text-[var(--ink)] mb-1">Private Consultation</h3>
                  <p className="text-section-body text-[var(--muted-ink)] mb-8">Tell us about your tracking needs.</p>

                  <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    {[
                      { key: "name", label: "Full Name", type: "text", placeholder: "Your name" },
                      { key: "email", label: "Email", type: "email", placeholder: "you@company.com" },
                      { key: "company", label: "Company", type: "text", placeholder: "Company name" },
                      { key: "fleet", label: "Fleet Size", type: "text", placeholder: "Number of vehicles/assets" },
                    ].map((field) => (
                      <div key={field.key}>
                        <label className="text-[10px] uppercase tracking-[0.15em] text-[var(--muted-ink)] block mb-2">
                          {field.label}
                        </label>
                        <input
                          type={field.type}
                          placeholder={field.placeholder}
                          value={formData[field.key as keyof typeof formData]}
                          onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                          required
                          className="w-full px-4 py-3 rounded-lg bg-[var(--background)] border border-[var(--stone)]/20 text-[var(--ink)] text-sm placeholder:text-[var(--stone)] focus:border-[var(--champagne)] focus:outline-none transition-colors duration-300"
                        />
                      </div>
                    ))}

                    <button
                      type="submit"
                      className="mt-4 w-full py-3 rounded-full bg-[var(--ink)] text-[var(--surface)] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[var(--bronze)] transition-colors duration-500"
                    >
                      Submit Request
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
