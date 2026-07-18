"use client";

import { useEffect, useRef, useCallback } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/utils";

export default function PrivateAccessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const smoothMouseRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Smooth mouse following
    smoothMouseRef.current.x += (mouseRef.current.x - smoothMouseRef.current.x) * 0.08;
    smoothMouseRef.current.y += (mouseRef.current.y - smoothMouseRef.current.y) * 0.08;

    // Clean white base
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);

    // Draw dashboard UI elements (revealed by spotlight)
    const mx = smoothMouseRef.current.x;
    const my = smoothMouseRef.current.y;

    // Spotlight gradient
    const gradient = ctx.createRadialGradient(mx, my, 0, mx, my, 280);
    gradient.addColorStop(0, "rgba(184, 150, 80, 0.18)");
    gradient.addColorStop(0.3, "rgba(184, 150, 80, 0.06)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // Draw map grid lines
    ctx.strokeStyle = "rgba(184, 150, 80, 0.15)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x < w; x += 60) {
      // Only draw near mouse
      const dist = Math.abs(x - mx);
      if (dist < 300) {
        const alpha = 1 - dist / 300;
        ctx.strokeStyle = `rgba(184, 150, 80, ${0.25 * alpha})`;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
    }
    for (let y = 0; y < h; y += 60) {
      const dist = Math.abs(y - my);
      if (dist < 300) {
        const alpha = 1 - dist / 300;
        ctx.strokeStyle = `rgba(184, 150, 80, ${0.25 * alpha})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    }

    // Draw GPS dots scattered across canvas
    const dots = [
      { x: w * 0.2, y: h * 0.3 }, { x: w * 0.35, y: h * 0.5 },
      { x: w * 0.5, y: h * 0.4 }, { x: w * 0.65, y: h * 0.6 },
      { x: w * 0.8, y: h * 0.35 }, { x: w * 0.45, y: h * 0.7 },
      { x: w * 0.7, y: h * 0.25 }, { x: w * 0.3, y: h * 0.65 },
      { x: w * 0.55, y: h * 0.55 }, { x: w * 0.15, y: h * 0.5 },
    ];

    dots.forEach((dot) => {
      const dist = Math.sqrt((dot.x - mx) ** 2 + (dot.y - my) ** 2);
      if (dist < 280) {
        const alpha = (1 - dist / 280) * 0.9;

        // Outer ring
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 12, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(184, 150, 80, ${alpha * 0.5})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Inner dot
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(184, 150, 80, ${alpha})`;
        ctx.fill();

        // Label
        ctx.font = "9px monospace";
        ctx.fillStyle = `rgba(184, 150, 80, ${alpha * 0.8})`;
        ctx.fillText(`${(dot.x / w * 80).toFixed(1)}°N`, dot.x + 18, dot.y - 4);
        ctx.fillText(`${(dot.y / h * 40 + 60).toFixed(1)}°E`, dot.x + 18, dot.y + 8);
      }
    });

    // Connection lines between nearby visible dots
    dots.forEach((d1, i) => {
      dots.forEach((d2, j) => {
        if (j <= i) return;
        const d1dist = Math.sqrt((d1.x - mx) ** 2 + (d1.y - my) ** 2);
        const d2dist = Math.sqrt((d2.x - mx) ** 2 + (d2.y - my) ** 2);
        const dotDist = Math.sqrt((d1.x - d2.x) ** 2 + (d1.y - d2.y) ** 2);

        if (d1dist < 280 && d2dist < 280 && dotDist < 250) {
          const alpha = Math.min(1 - d1dist / 280, 1 - d2dist / 280) * 0.4;
          ctx.beginPath();
          ctx.moveTo(d1.x, d1.y);
          ctx.lineTo(d2.x, d2.y);
          ctx.strokeStyle = `rgba(184, 150, 80, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      });
    });

    rafRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const onMouseMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY - rect.top;
    };

    section.addEventListener("mousemove", onMouseMove);
    rafRef.current = requestAnimationFrame(draw);

    // Scroll-in animation
    const ctx = gsap.context(() => {
      gsap.fromTo(
        section,
        { opacity: 0 },
        {
          opacity: 1,
          scrollTrigger: { trigger: section, start: "top 80%", end: "top 30%", scrub: true },
        }
      );
    }, section);

    return () => {
      window.removeEventListener("resize", resize);
      section.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(rafRef.current);
      ctx.revert();
    };
  }, [draw]);

  return (
    <section
      ref={sectionRef}
      id="private-access"
      className="relative h-screen bg-white overflow-hidden flex items-center justify-center border-t border-[var(--stone)]/40"
      style={{ zIndex: 20 }}
    >
      {/* Flashlight canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      />

      {/* Center content */}
      <div className="relative z-10 text-center px-6">
        <span className="text-section-label text-[var(--muted-ink)] block mb-6">PRIVATE DASHBOARD</span>
        <h2 className="text-section-title text-[var(--ink)] mb-6 max-w-3xl mx-auto">
          Move your cursor to<br />
          <span className="font-editorial italic text-[var(--champagne)]">reveal the network</span>
        </h2>
        <p className="text-section-body text-[var(--muted-ink)] max-w-md mx-auto mb-8">
          Your tracking intelligence dashboard. Encrypted. Real-time. Exclusively yours.
        </p>
        <button className="px-8 py-3 rounded-full border border-[var(--champagne)]/40 text-[var(--ink)] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[var(--surface)] transition-all duration-500">
          Request Access
        </button>
      </div>
    </section>
  );
}
