"use client";

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";

export default function ServicesMonoliths({ position = [0, 12.0, -0.5] }: { position?: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const count = useAscentStore((state) => state.counts.services);
  const prefersReducedMotion = useAscentStore((state) => state.prefersReducedMotion);

  // Monolith geometry: tall slender slab with bevel/edges
  const geometry = useMemo(() => new THREE.BoxGeometry(0.7, 2.2, 0.25), []);
  const goldMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#1E293B"),
        emissive: new THREE.Color("#1D4ED8"),
        emissiveIntensity: 0.35,
        metalness: 0.9,
        roughness: 0.2,
      }),
    []
  );

  const edgeMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#06B6D4"),
        transparent: true,
        opacity: 0.85,
      }),
    []
  );
  const edgeGeometry = useMemo(() => new THREE.EdgesGeometry(geometry), [geometry]);

  // Generate dynamic positions along an arc
  const monoliths = useMemo(() => {
    const items = [];
    const total = Math.max(count, 1);
    const radius = 3.6;
    for (let i = 0; i < total; i++) {
      const angle = (i / total) * Math.PI * 1.6 - Math.PI * 0.8;
      const x = Math.sin(angle) * radius;
      const z = Math.cos(angle) * (radius * 0.5) - 1.5;
      const yOffset = (i % 2 === 0 ? 0.3 : -0.3);
      items.push({ x, y: yOffset, z, angle, speed: 0.6 + (i * 0.15) });
    }
    return items;
  }, [count]);

  useFrame((state, delta) => {
    if (!groupRef.current || prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();

    groupRef.current.children.forEach((child, idx) => {
      const item = monoliths[idx];
      if (!item) return;
      child.rotation.y = item.angle + Math.sin(t * 0.4 + idx) * 0.2;
      child.position.y = item.y + Math.sin(t * 1.0 + idx * 0.8) * 0.12;
    });
  });

  return (
    <group ref={groupRef} position={position} dispose={null}>
      {monoliths.map((item, idx) => (
        <group key={idx} position={[item.x, item.y, item.z]}>
          <mesh geometry={geometry} material={goldMaterial} castShadow />
          <lineSegments geometry={edgeGeometry} material={edgeMaterial} />
        </group>
      ))}
      <pointLight color="#2563FF" intensity={2.4} distance={8} />
    </group>
  );
}

