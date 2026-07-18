"use client";

import { useEffect, useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/utils";
import SectionLabel from "@/components/ui/SectionLabel";

/* ── 3D GPS Device Model ── */
function GPSDevice() {
  const groupRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  // Procedural device geometry
  const deviceGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const w = 0.8, h = 1.2, r = 0.12;
    shape.moveTo(-w / 2 + r, -h / 2);
    shape.lineTo(w / 2 - r, -h / 2);
    shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    shape.lineTo(w / 2, h / 2 - r);
    shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    shape.lineTo(-w / 2 + r, h / 2);
    shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    shape.lineTo(-w / 2, -h / 2 + r);
    shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);

    return new THREE.ExtrudeGeometry(shape, { depth: 0.15, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4 });
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.3) * 0.4;
      groupRef.current.rotation.x = Math.sin(t * 0.2) * 0.15;
      groupRef.current.position.y = Math.sin(t * 0.5) * 0.1;
    }
    if (glowRef.current) {
      (glowRef.current.material as THREE.MeshBasicMaterial).opacity = 0.15 + Math.sin(t * 2) * 0.08;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Device body */}
      <mesh geometry={deviceGeometry} position={[0, 0, -0.075]}>
        <meshStandardMaterial color="#FAFAFA" metalness={0.2} roughness={0.5} />
      </mesh>

      {/* Screen */}
      <mesh position={[0, 0.1, 0.005]}>
        <planeGeometry args={[0.6, 0.8]} />
        <meshBasicMaterial color="#222222" />
      </mesh>

      {/* GPS indicator dot */}
      <mesh position={[0, -0.35, 0.01]}>
        <circleGeometry args={[0.04, 16]} />
        <meshBasicMaterial color="#B89650" />
      </mesh>

      {/* Glow ring around device */}
      <mesh ref={glowRef} position={[0, 0, -0.08]}>
        <torusGeometry args={[1.2, 0.02, 16, 60]} />
        <meshBasicMaterial color="#B89650" transparent opacity={0.2} />
      </mesh>

      {/* Orbital data particles */}
      {Array.from({ length: 30 }).map((_, i) => {
        const angle = (i / 30) * Math.PI * 2;
        const radius = 1.5 + Math.sin(i * 1.7) * 0.3;
        return (
          <mesh key={i} position={[Math.cos(angle) * radius, Math.sin(angle) * radius, Math.sin(i * 0.8) * 0.3]}>
            <sphereGeometry args={[0.015, 8, 8]} />
            <meshBasicMaterial color="#B89650" transparent opacity={0.5 + (i % 3) * 0.2} />
          </mesh>
        );
      })}
    </group>
  );
}

const TECH_SEQUENCE = [
  { label: "SATELLITE LINK", text: "72-channel GNSS receiver. GPS, GLONASS, Galileo, BeiDou — simultaneous." },
  { label: "PRECISION", text: "Sub-meter accuracy in open sky. 2.5m in urban canyons. Always." },
  { label: "CONNECTIVITY", text: "4G LTE Cat-M1. LoRa fallback. Satellite uplink for remote zones." },
  { label: "INTELLIGENCE", text: "Edge AI processing. Predictive routes. Anomaly detection in real time." },
];

export default function CraftSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Pin the section
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: `+=${window.innerHeight * 3}`,
        pin: true,
        pinSpacing: true,
      });

      // Sequence text reveals
      textRefs.current.forEach((el, i) => {
        if (!el) return;
        const startP = (i / TECH_SEQUENCE.length) * 100;
        const endP = ((i + 1) / TECH_SEQUENCE.length) * 100;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: `${startP}% top`,
            end: `${endP}% top`,
            scrub: 1,
          },
        });

        tl.fromTo(el, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" });
        tl.to(el, { opacity: 0, y: -40, duration: 0.4, ease: "power2.in" }, "+=0.2");
      });

      // Parallax zoom on technology background image
      const techBg = section.querySelector(".tech-bg-img");
      if (techBg) {
        gsap.fromTo(
          techBg,
          { scale: 1.12, opacity: 0.65 },
          {
            scale: 1,
            opacity: 0.95,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="craft"
      className="relative min-h-screen bg-white overflow-hidden"
      style={{ zIndex: 20 }}
    >
      {/* Anchors for direct technology / tech linking */}
      <div id="tech" className="absolute top-0 left-0" />
      <div id="technology" className="absolute top-0 left-0" />

      {/* Full height and width Technology Background Image */}
      <div className="absolute inset-0 z-0 w-full h-full overflow-hidden pointer-events-none">
        <img
          src="/pomelli_bdna_image_0717.png"
          alt="Shivix Technology Background"
          className="tech-bg-img w-full h-full object-cover object-center will-change-transform"
        />
        {/* Subtle glass/gradient overlay for crystal clear contrast behind 3D device and typography */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/85 via-white/50 to-white/85 backdrop-blur-[1px]" />
      </div>

      <div className="absolute top-12 left-12 z-10">
        <SectionLabel label="TECHNOLOGY" number="03" className="text-[var(--ink)] font-semibold tracking-[0.25em]" />
      </div>

      <div className="w-full h-screen flex items-center">
        <div className="grid grid-cols-1 md:grid-cols-2 w-full max-w-7xl mx-auto px-8">
          {/* 3D Model */}
          <div className="relative h-[500px] md:h-[600px]">
            <Canvas
              gl={{ antialias: true, alpha: true }}
              camera={{ position: [0, 0, 4], fov: 45 }}
              dpr={[1, 2]}
            >
              <ambientLight intensity={0.5} />
              <directionalLight position={[3, 3, 5]} intensity={0.8} color="#FFFFFF" />
              <directionalLight position={[-2, -1, -3]} intensity={0.4} color="#B89650" />
              <pointLight position={[0, 0, 2]} intensity={0.5} color="#B89650" />
              <fog attach="fog" args={["#FFFFFF", 4, 12]} />
              <GPSDevice />
            </Canvas>
          </div>

          {/* Typography sequence */}
          <div className="relative flex items-center justify-center">
            {TECH_SEQUENCE.map((item, i) => (
              <div
                key={i}
                ref={(el) => { textRefs.current[i] = el; }}
                className="absolute inset-0 flex flex-col justify-center px-8 opacity-0"
              >
                <span className="text-[10px] tracking-[0.3em] uppercase text-[var(--champagne)] mb-4 font-mono">
                  {item.label}
                </span>
                <p className="text-2xl md:text-3xl lg:text-4xl text-[var(--ink)] font-display font-light leading-tight tracking-tight">
                  {item.text}
                </p>
                <div className="mt-8 w-16 h-[1px] bg-gradient-to-r from-[var(--champagne)] to-transparent" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
