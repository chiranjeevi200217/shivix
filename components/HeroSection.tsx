"use client";

import { useEffect, useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/utils";

/* ── ArcLine: renders a Three.js Line via primitive to avoid JSX <line>/SVG conflict ── */
function ArcLine({ points, opacity }: { points: THREE.Vector3[]; opacity: number }) {
  const ref = useRef<THREE.Line>(null);
  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);
  const mat = useMemo(() => new THREE.LineBasicMaterial({ color: "#C8A96A", transparent: true, opacity }), [opacity]);

  return <primitive ref={ref} object={new THREE.Line(geo, mat)} />;
}

/* ── 3D Globe Component ── */
function GPSGlobe() {
  const globeRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const pathsRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  // Globe wireframe geometry
  const globeGeometry = useMemo(() => {
    const geo = new THREE.SphereGeometry(2, 48, 48);
    return geo;
  }, []);

  // GPS tracking points scattered on the globe surface
  const pointsGeometry = useMemo(() => {
    const count = 200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = 2 * Math.PI * Math.random();
      const r = 2.02;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      // Golden/champagne colors
      const intensity = 0.5 + Math.random() * 0.5;
      colors[i * 3] = 0.78 * intensity;
      colors[i * 3 + 1] = 0.66 * intensity;
      colors[i * 3 + 2] = 0.42 * intensity;

      sizes[i] = 1.5 + Math.random() * 3;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, []);

  // GPS arc paths
  const arcPaths = useMemo(() => {
    const paths: THREE.Vector3[][] = [];
    const count = 8;

    for (let i = 0; i < count; i++) {
      const startPhi = Math.random() * Math.PI;
      const startTheta = Math.random() * Math.PI * 2;
      const endPhi = Math.random() * Math.PI;
      const endTheta = Math.random() * Math.PI * 2;

      const start = new THREE.Vector3(
        2 * Math.sin(startPhi) * Math.cos(startTheta),
        2 * Math.sin(startPhi) * Math.sin(startTheta),
        2 * Math.cos(startPhi)
      );

      const end = new THREE.Vector3(
        2 * Math.sin(endPhi) * Math.cos(endTheta),
        2 * Math.sin(endPhi) * Math.sin(endTheta),
        2 * Math.cos(endPhi)
      );

      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(3.2);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      paths.push(curve.getPoints(40));
    }

    return paths;
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (globeRef.current) {
      globeRef.current.rotation.y = t * 0.08;
      globeRef.current.rotation.x = Math.sin(t * 0.05) * 0.1;
    }

    if (ringsRef.current) {
      ringsRef.current.rotation.z = t * 0.15;
      ringsRef.current.rotation.x = Math.sin(t * 0.1) * 0.05 + 0.3;
    }

    if (pulseRef.current) {
      const scale = 1 + Math.sin(t * 2) * 0.15;
      pulseRef.current.scale.set(scale, scale, scale);
      (pulseRef.current.material as THREE.MeshBasicMaterial).opacity = 0.1 + Math.sin(t * 2) * 0.05;
    }
  });

  return (
    <group>
      {/* Globe wireframe */}
      <group ref={globeRef}>
        <mesh geometry={globeGeometry}>
          <meshBasicMaterial
            color="#C8A96A"
            wireframe
            transparent
            opacity={0.12}
          />
        </mesh>

        {/* Inner sphere glow */}
        <mesh>
          <sphereGeometry args={[1.98, 32, 32]} />
          <meshBasicMaterial
            color="#FAFAFA"
            transparent
            opacity={0.92}
          />
        </mesh>

        {/* GPS tracking points */}
        <points ref={pointsRef} geometry={pointsGeometry}>
          <pointsMaterial
            vertexColors
            size={2.5}
            sizeAttenuation
            transparent
            opacity={0.85}
            blending={THREE.NormalBlending}
            depthWrite={false}
          />
        </points>

        {/* GPS Arc paths */}
        <group ref={pathsRef}>
          {arcPaths.map((points, i) => (
            <ArcLine key={i} points={points} opacity={0.3 + (i % 3) * 0.1} />
          ))}
        </group>
      </group>

      {/* Orbital rings */}
      <group ref={ringsRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.8, 0.008, 16, 100]} />
          <meshBasicMaterial color="#C8A96A" transparent opacity={0.25} />
        </mesh>
        <mesh rotation={[Math.PI / 2.5, 0.3, 0]}>
          <torusGeometry args={[3.2, 0.005, 16, 100]} />
          <meshBasicMaterial color="#D8C3A5" transparent opacity={0.15} />
        </mesh>
        <mesh rotation={[Math.PI / 3, -0.2, 0.4]}>
          <torusGeometry args={[3.6, 0.004, 16, 100]} />
          <meshBasicMaterial color="#C8A96A" transparent opacity={0.1} />
        </mesh>
      </group>

      {/* Pulse sphere */}
      <mesh ref={pulseRef}>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshBasicMaterial
          color="#C8A96A"
          transparent
          opacity={0.08}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}

/* ── Camera Controller ── */
function CameraController() {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(0, 0, 7);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return null;
}

/* ── Copy Sequence ── */
const COPY_SEQUENCE = [
  { text: "SHIVIX", type: "title" as const, start: 0, end: 15 },
  { text: "Track everything.", type: "line" as const, start: 12, end: 26 },
  { text: "In real time.", type: "line" as const, start: 23, end: 36 },
  { text: "GPS intelligence.", type: "accent" as const, start: 33, end: 46 },
  { text: "That moves with you.", type: "line" as const, start: 43, end: 58 },
];

/* ── Main Hero Section ── */
export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const copyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const finalTextRef = useRef<HTMLDivElement>(null);
  const fogRef = useRef<HTMLDivElement>(null);
  const cloudBackRef = useRef<HTMLDivElement>(null);
  const cloudMidRef = useRef<HTMLDivElement>(null);
  const cloudForeRef = useRef<HTMLDivElement>(null);
  const cloudUltraRef = useRef<HTMLDivElement>(null);

  /* ── Scroll-driven animation ── */
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const wrapper = document.getElementById("hero-root");
    const section = sectionRef.current;
    if (!wrapper || !section) return;

    const ctx = gsap.context(() => {
      /* Golden bloom */
      if (bloomRef.current) {
        gsap.fromTo(
          bloomRef.current,
          { opacity: 0.05 },
          {
            opacity: 0.45,
            ease: "none",
            scrollTrigger: {
              trigger: wrapper,
              start: "top top",
              end: "55% bottom",
              scrub: 1,
            },
          }
        );
      }

      /* Cloud sweep between 55% and 95% */
      if (cloudBackRef.current && cloudMidRef.current && cloudForeRef.current && cloudUltraRef.current && fogRef.current) {
        const cloudTl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            start: "55% top",
            end: "95% top",
            scrub: true,
          },
        });

        cloudTl.fromTo(cloudBackRef.current, { y: "100vh", opacity: 0 }, { y: "-150vh", opacity: 0.8, duration: 1.5, ease: "none" }, 0);
        cloudTl.fromTo(cloudMidRef.current, { y: "100vh", opacity: 0 }, { y: "-180vh", opacity: 0.9, duration: 1.5, ease: "none" }, 0.15);
        cloudTl.fromTo(cloudForeRef.current, { y: "110vh", opacity: 0 }, { y: "-220vh", opacity: 1, duration: 1.5, ease: "none" }, 0.3);
        cloudTl.fromTo(cloudUltraRef.current, { y: "120vh", opacity: 0 }, { y: "-260vh", opacity: 1, duration: 1.5, ease: "none" }, 0.45);
        cloudTl.fromTo(fogRef.current, { opacity: 0 }, { opacity: 1, duration: 1, ease: "power2.in" }, 0.8);
      }

      /* Final text entrance */
      if (finalTextRef.current) {
        gsap.fromTo(
          finalTextRef.current,
          { opacity: 0, y: 80, scale: 0.95 },
          {
            opacity: 1, y: 0, scale: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: wrapper, start: "75% top", end: "95% top", scrub: true },
          }
        );
      }

      /* Copy sequence */
      copyRefs.current.forEach((el, i) => {
        if (!el) return;
        const { start, end } = COPY_SEQUENCE[i];

        const tl = gsap.timeline({
          scrollTrigger: { trigger: wrapper, start: `${start}% top`, end: `${end}% top`, scrub: 1 },
        });

        const entries = [
          { rotationX: 10, rotationY: -5 },
          { rotationX: -5, rotationY: 5 },
          { rotationX: 5, rotationY: -10 },
          { rotationX: 0, rotationY: 10 },
          { rotationX: -10, rotationY: 0 },
        ];
        const entry = entries[i % entries.length];

        if (i === 4) {
          tl.fromTo(el, { opacity: 0, z: -1000, x: "20vw", scale: 0.8, ...entry }, { opacity: 1, z: 0, x: 0, scale: 1, rotationX: 0, rotationY: 0, duration: 0.4, ease: "power2.out" });
          tl.to(el, { opacity: 0, z: 800, x: "-100vw", scale: 1.5, rotationY: -30, duration: 0.6, ease: "power2.in" });
        } else {
          tl.fromTo(el, { opacity: 0, z: -1500, scale: 0.6, ...entry }, { opacity: 1, z: 0, scale: 1, rotationX: 0, rotationY: 0, duration: 0.4, ease: "power2.out" });
          tl.to(el, { opacity: 0, z: 1500, scale: 2.5, duration: 0.6, ease: "power2.in" });
        }
      });
    }, section);

    return () => ctx.revert();
  }, []);

  /* ── Entrance animation ── */
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const tl = gsap.timeline({ delay: 2.0 });

    if (overlayRef.current) {
      tl.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 1.6 }, 0);
    }

    if (copyRefs.current[0]) {
      tl.fromTo(
        copyRefs.current[0],
        { opacity: 0, y: 60, scale: 0.88 },
        { opacity: 1, y: 0, scale: 1, duration: 1.4, ease: "power3.out" },
        0.2
      );
    }
  }, []);

  // Generate procedural cloud SVG (no external image needed)
  const CloudSVG = ({ opacity = 0.6, scale = 1 }: { opacity?: number; scale?: number }) => (
    <svg viewBox="0 0 1440 900" className="w-full h-full" preserveAspectRatio="none" style={{ opacity }}>
      <defs>
        <filter id="cloud-blur">
          <feGaussianBlur stdDeviation="40" />
        </filter>
      </defs>
      {Array.from({ length: 12 }).map((_, i) => (
        <ellipse
          key={i}
          cx={120 + (i * 110) % 1440}
          cy={200 + Math.sin(i * 1.5) * 300}
          rx={200 * scale + Math.random() * 100}
          ry={80 * scale + Math.random() * 60}
          fill="#F0ECE3"
          filter="url(#cloud-blur)"
          opacity={0.35 + (i % 3) * 0.15}
        />
      ))}
    </svg>
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="sticky top-0 w-full h-screen overflow-hidden"
      style={{ zIndex: 10 }}
      aria-label="Hero — Scroll to explore"
    >
      {/* Three.js Globe Background */}
      <div className="absolute inset-0 z-[1]">
        <Canvas
          gl={{ antialias: true, alpha: true }}
          style={{ background: "#FFFFFF" }}
          dpr={[1, 2]}
        >
          <CameraController />
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 3, 5]} intensity={0.8} color="#FFFFFF" />
          <directionalLight position={[-3, -2, -5]} intensity={0.4} color="#B89650" />
          <fog attach="fog" args={["#FFFFFF", 6, 15]} />
          <GPSGlobe />
        </Canvas>
      </div>

      {/* Cinematic vignette */}
      <div
        ref={overlayRef}
        className="absolute inset-0 pointer-events-none z-[2]"
        style={{
          background: `
            linear-gradient(180deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.0) 30%, rgba(255,255,255,0.0) 60%, rgba(255,255,255,0.75) 100%),
            linear-gradient(90deg, rgba(255,255,255,0.3) 0%, transparent 25%, transparent 75%, rgba(255,255,255,0.3) 100%)
          `,
        }}
        aria-hidden="true"
      />

      {/* Golden bloom */}
      <div
        ref={bloomRef}
        className="absolute inset-0 pointer-events-none z-[3]"
        style={{
          background: "radial-gradient(ellipse 65% 45% at 50% 25%, rgba(184,150,80,0.12) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      {/* Dense Fog Layer */}
      <div
        ref={fogRef}
        className="absolute inset-0 pointer-events-none z-[4] opacity-0"
        style={{ background: "#FFFFFF" }}
        aria-hidden="true"
      />

      {/* Cloud Layers */}
      <div className="absolute inset-0 pointer-events-none z-[5] overflow-visible" style={{ mixBlendMode: "normal" }}>
        <div ref={cloudBackRef} className="absolute inset-0" style={{ filter: "blur(8px)" }}>
          <CloudSVG opacity={0.4} scale={1.4} />
        </div>
        <div ref={cloudMidRef} className="absolute inset-0" style={{ filter: "blur(4px)" }}>
          <CloudSVG opacity={0.6} scale={1.2} />
        </div>
        <div ref={cloudForeRef} className="absolute inset-0">
          <CloudSVG opacity={0.8} scale={1} />
        </div>
        <div ref={cloudUltraRef} className="absolute inset-0">
          <CloudSVG opacity={1} scale={0.8} />
        </div>
      </div>

      {/* 3D Text Fly-Through Container */}
      <div
        className="absolute inset-0 z-[6] flex items-center justify-center pointer-events-none"
        style={{ perspective: "1200px", perspectiveOrigin: "50% 50%" }}
      >
        {COPY_SEQUENCE.map((item, i) => (
          <div
            key={i}
            ref={(el) => { copyRefs.current[i] = el; }}
            className="absolute inset-0 flex items-center justify-center opacity-0"
            style={{ transformStyle: "preserve-3d" }}
          >
            <span
              className={
                item.type === "title"
                  ? "text-hero text-[#111111] drop-shadow-sm"
                  : item.type === "accent"
                  ? "text-hero-sub font-editorial italic text-[var(--champagne)]"
                  : "text-hero-sub text-[#333333] font-light tracking-wide"
              }
            >
              {item.text}
            </span>
          </div>
        ))}
      </div>

      {/* Final editorial text */}
      <div
        ref={finalTextRef}
        className="absolute bottom-16 left-0 right-0 z-[7] flex flex-col items-center text-center opacity-0 pointer-events-none px-6"
      >
        <span className="text-section-label mb-4">PRECISION TRACKING INTELLIGENCE</span>
        <h2 className="text-section-title text-[var(--ink)] max-w-3xl">
          Every second.<br />Every mile.
        </h2>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[8] flex flex-col items-center gap-2 opacity-60">
        <span className="text-[9px] tracking-[0.3em] uppercase text-[#111111]/60 font-light">Scroll to explore</span>
        <div className="w-[1px] h-8 bg-gradient-to-b from-[#111111]/40 to-transparent animate-shimmer" />
      </div>
    </section>
  );
}
