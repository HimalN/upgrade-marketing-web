"use client";

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";

export default function ContactRipples({ position = [0, 60.0, -0.5] }: { position?: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const prefersReducedMotion = useAscentStore((state) => state.prefersReducedMotion);

  const ringGeo = useMemo(() => new THREE.RingGeometry(0.2, 0.28, 48), []);
  const coreGeo = useMemo(() => new THREE.SphereGeometry(0.28, 24, 24), []);

  const coreMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#93C5FD"),
        emissive: new THREE.Color("#2563FF"),
        emissiveIntensity: 0.85,
        metalness: 0.9,
        roughness: 0.1,
      }),
    []
  );

  const rippleMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#06B6D4"),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
      }),
    []
  );

  const rippleCount = 4;
  const ripples = useMemo(() => [0, 1, 2, 3], []);

  useFrame((state, delta) => {
    if (!groupRef.current || prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();

    ripples.forEach((idx) => {
      const child = groupRef.current?.children[idx + 1] as THREE.Mesh;
      if (!child) return;

      // Expansion phase
      const phase = (t * 0.8 + idx * 0.75) % 3;
      const scale = 1.0 + phase * 4.2;
      const opacity = Math.max(0, 0.8 * (1 - phase / 3));

      child.scale.set(scale, scale, 1);
      (child.material as THREE.MeshBasicMaterial).opacity = opacity;
    });
  });

  return (
    <group ref={groupRef} position={position} dispose={null}>
      {/* Central Beacon Core */}
      <mesh geometry={coreGeo} material={coreMat} />

      {/* Concentric Expanding Ripples */}
      {ripples.map((i) => (
        <mesh
          key={i}
          geometry={ringGeo}
          material={rippleMat.clone()}
          position={[0, 0, -0.1]}
        />
      ))}

      <pointLight color="#06B6D4" intensity={3.2} distance={6} />
    </group>
  );
}

