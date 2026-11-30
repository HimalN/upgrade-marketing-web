"use client";

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";

export default function TestimonialsSphere({ position = [0, 42.0, -0.5] }: { position?: [number, number, number] }) {
  const pointsRef = useRef<THREE.Points>(null);
  const prefersReducedMotion = useAscentStore((state) => state.prefersReducedMotion);

  const count = 420;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const radius = 2.4;
    // Fibonacci sphere distribution for uniform spherical coverage
    const phi = Math.PI * (3 - Math.sqrt(5)); // Golden angle

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2; // y goes from 1 to -1
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = phi * i;

      pos[i * 3] = Math.cos(theta) * radiusAtY * radius;
      pos[i * 3 + 1] = y * radius;
      pos[i * 3 + 2] = Math.sin(theta) * radiusAtY * radius;
    }
    return pos;
  }, [count]);

  useFrame((state, delta) => {
    if (!pointsRef.current || prefersReducedMotion) return;
    pointsRef.current.rotation.y += delta * 0.15;
    pointsRef.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.4) * 0.1;
  });

  return (
    <group position={position} dispose={null}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.12}
          color={new THREE.Color("#93C5FD")}
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <pointLight color="#06B6D4" intensity={1.8} distance={6} />
    </group>
  );
}

