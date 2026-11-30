"use client";

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";

export default function TeamOrbs({ position = [0, 36.0, -0.5] }: { position?: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const count = useAscentStore((state) => state.counts.team);
  const prefersReducedMotion = useAscentStore((state) => state.prefersReducedMotion);

  const sphereGeo = useMemo(() => new THREE.SphereGeometry(0.3, 24, 24), []);
  const coreGeo = useMemo(() => new THREE.SphereGeometry(0.5, 32, 32), []);

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#2563FF"),
        emissive: new THREE.Color("#1E3A8A"),
        emissiveIntensity: 0.35,
        roughness: 0.15,
        metalness: 0.92,
      }),
    []
  );

  const coreMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#93C5FD"),
        emissive: new THREE.Color("#06B6D4"),
        emissiveIntensity: 0.6,
        roughness: 0.2,
        metalness: 0.9,
      }),
    []
  );

  const orbs = useMemo(() => {
    const total = Math.max(count, 3);
    const items = [];
    const radius = 2.8;
    for (let i = 0; i < total; i++) {
      const angle = (i / total) * Math.PI * 2;
      items.push({
        baseAngle: angle,
        radius: radius + (i % 2 === 0 ? 0.4 : -0.4),
        speed: 0.3 + (i % 3) * 0.1,
        yPhase: i * 1.2,
      });
    }
    return items;
  }, [count]);

  useFrame((state, delta) => {
    if (!groupRef.current || prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();

    groupRef.current.children.forEach((child, idx) => {
      // First child is central core
      if (idx === 0) return;
      const orb = orbs[idx - 1];
      if (!orb) return;

      const currentAngle = orb.baseAngle + t * orb.speed;
      child.position.x = Math.sin(currentAngle) * orb.radius;
      child.position.z = Math.cos(currentAngle) * orb.radius;
      child.position.y = Math.sin(t * 1.5 + orb.yPhase) * 0.35;
    });
  });

  return (
    <group ref={groupRef} position={position} dispose={null}>
      {/* Central Core */}
      <mesh geometry={coreGeo} material={coreMat} />
      {/* Orbiting spheres */}
      {orbs.map((_, i) => (
        <mesh key={i} geometry={sphereGeo} material={goldMat} castShadow />
      ))}
      <pointLight color="#06B6D4" intensity={2.2} distance={7} />
    </group>
  );
}

