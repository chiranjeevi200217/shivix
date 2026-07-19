"use client";

import { useEffect, useState, useRef } from "react";
import { gsap } from "@/lib/gsap";

export default function Preloader() {
  const [progress, setProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Simulate loading progress for the globe + assets
    let current = 0;
    const interval = setInterval(() => {
      current += Math.random() * 15 + 5;
      if (current >= 100) {
        current = 100;
        clearInterval(interval);
        setProgress(100);
        setTimeout(() => setIsLoaded(true), 300);
      } else {
        setProgress(Math.round(current));
      }
    }, 200);

    // Also listen for hero-progress events if the hero dispatches them
    const handleProgress = (e: CustomEvent<{ percent: number }>) => {
      setProgress(e.detail.percent);
      if (e.detail.percent >= 100 && !isLoaded) {
        setIsLoaded(true);
      }
    };

    window.addEventListener("hero-progress", handleProgress as EventListener);

    // Fallback timeout
    const fallbackTimeout = setTimeout(() => {
      if (!isLoaded) setIsLoaded(true);
    }, 5000);

    return () => {
      clearInterval(interval);
      window.removeEventListener("hero-progress", handleProgress as EventListener);
      clearTimeout(fallbackTimeout);
    };
  }, [isLoaded]);

  useEffect(() => {
    if (isLoaded && containerRef.current && textRef.current && barRef.current) {
      const tl = gsap.timeline();

      tl.to(textRef.current, {
        opacity: 0,
        y: -20,
        duration: 0.6,
        ease: "power2.inOut",
      }, 0.2)
        .to(barRef.current, {
          scaleX: 0,
          transformOrigin: "right",
          duration: 0.6,
          ease: "power3.inOut",
        }, 0.2)
        .to(containerRef.current, {
          yPercent: -100,
          duration: 1.2,
          ease: "expo.inOut",
        }, 0.6);
    }
  }, [isLoaded]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[99999] bg-white flex flex-col items-center justify-center pointer-events-none"
    >
      <div ref={textRef} className="flex flex-col items-center gap-6">
        {/* Logo */}
        <div className="flex flex-col items-center gap-2">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="24" cy="24" r="20" stroke="#B89650" strokeWidth="1.5" opacity="0.6" />
            <circle cx="24" cy="24" r="12" stroke="#B89650" strokeWidth="1" opacity="0.4" />
            <circle cx="24" cy="24" r="3" fill="#B89650" />
            {/* GPS crosshairs */}
            <line x1="24" y1="0" x2="24" y2="8" stroke="#B89650" strokeWidth="1" opacity="0.3" />
            <line x1="24" y1="40" x2="24" y2="48" stroke="#B89650" strokeWidth="1" opacity="0.3" />
            <line x1="0" y1="24" x2="8" y2="24" stroke="#B89650" strokeWidth="1" opacity="0.3" />
            <line x1="40" y1="24" x2="48" y2="24" stroke="#B89650" strokeWidth="1" opacity="0.3" />
          </svg>
          <div className="text-[var(--ink)] font-display text-2xl tracking-[0.3em] font-light">
            SHIVIX
          </div>
        </div>
        <div className="text-[var(--muted-ink)] font-editorial italic text-lg tracking-wide">
          Initializing tracking systems...
        </div>
        <div className="w-48 h-[1px] bg-black/10 mt-4 relative overflow-hidden">
          <div
            ref={barRef}
            className="absolute top-0 left-0 h-full bg-[var(--champagne)] transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="text-[var(--stone)] text-xs tracking-[0.2em] mt-2 font-mono">
          {progress}%
        </div>
      </div>
    </div>
  );
}
