"use client";

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";

export default function PortfolioRing({ position = [0, 18.0, -0.5] }: { position?: [number, number, number] }) {
  const ringGroupRef = useRef<THREE.Group>(null);
  const count = useAscentStore((state) => state.counts.projects);
  const prefersReducedMotion = useAscentStore((state) => state.prefersReducedMotion);

  const panelGeometry = useMemo(() => new THREE.PlaneGeometry(1.8, 1.2), []);
  const frameGeometry = useMemo(() => {
    // Thin gold frame around panel
    return new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.82, 1.22));
  }, []);

  const glassMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#0B1026"),
        roughness: 0.12,
        metalness: 0.9,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      }),
    []
  );

  const frameMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#06B6D4"),
        linewidth: 2,
      }),
    []
  );

  const panels = useMemo(() => {
    const items = [];
    const total = Math.max(count, 3);
    const radius = 3.8;
    for (let i = 0; i < total; i++) {
      const angle = (i / total) * Math.PI * 2;
      const x = Math.sin(angle) * radius;
      const z = Math.cos(angle) * radius;
      items.push({ x, z, angle });
    }
    return items;
  }, [count]);

  useFrame((state, delta) => {
    if (!ringGroupRef.current || prefersReducedMotion) return;
    ringGroupRef.current.rotation.y += delta * 0.18;
  });

  return (
    <group position={position} dispose={null}>
      <group ref={ringGroupRef}>
        {panels.map((p, i) => (
          <group
            key={i}
            position={[p.x, (i % 2 === 0 ? 0.2 : -0.2), p.z]}
            rotation={[0, p.angle + Math.PI / 2, 0]}
          >
            <mesh geometry={panelGeometry} material={glassMaterial} />
            <lineSegments geometry={frameGeometry} material={frameMaterial} />
          </group>
        ))}
      </group>
      <pointLight color="#2563FF" intensity={2.0} distance={8} />
    </group>
  );
}

