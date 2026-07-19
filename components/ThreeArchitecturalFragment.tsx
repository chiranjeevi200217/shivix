"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function Fragment() {
  const meshRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.LineSegments>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.y = t * 0.1;
      meshRef.current.rotation.x = Math.sin(t * 0.07) * 0.2;
    }
    if (wireRef.current) {
      wireRef.current.rotation.y = t * 0.1;
      wireRef.current.rotation.x = Math.sin(t * 0.07) * 0.2;
    }
  });

  return (
    <group>
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial
          color="#FAFAFA"
          metalness={0.2}
          roughness={0.6}
          flatShading
        />
      </mesh>
      <lineSegments ref={wireRef}>
        <icosahedronGeometry args={[1.52, 1]} />
        <lineBasicMaterial color="#B89650" transparent opacity={0.3} />
      </lineSegments>
    </group>
  );
}

interface ThreeArchitecturalFragmentProps {
  className?: string;
}

export default function ThreeArchitecturalFragment({ className = "" }: ThreeArchitecturalFragmentProps) {
  return (
    <div className={`${className}`}>
      <Canvas
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 0, 4], fov: 45 }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 3, 5]} intensity={0.8} color="#FFFFFF" />
        <directionalLight position={[-2, -1, -3]} intensity={0.4} color="#B89650" />
        <fog attach="fog" args={["#FFFFFF", 4, 10]} />
        <Fragment />
      </Canvas>
    </div>
  );
}
