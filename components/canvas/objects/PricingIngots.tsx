"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useAscentStore } from "@/lib/store/ascent-store";

export default function PricingIngots({
  position = [0, 48.0, -1.0],
}: {
  position?: [number, number, number];
}) {
  const count = useAscentStore((state) => state.counts.packages);

  // Architectural growth momentum bar per tier (taller for higher tiers)
  const barGeometry = useMemo(() => new THREE.BoxGeometry(0.95, 1.0, 0.55), []);
  const edgeGeometry = useMemo(
    () => new THREE.EdgesGeometry(barGeometry),
    [barGeometry]
  );

  const navyMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#1E293B"),
        emissive: new THREE.Color("#1D4ED8"),
        emissiveIntensity: 0.45,
        metalness: 0.9,
        roughness: 0.16,
      }),
    []
  );

  const edgeMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#06B6D4"),
        transparent: true,
        opacity: 0.9,
      }),
    []
  );

  const capMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#93C5FD"),
      }),
    []
  );

  const capGeo = useMemo(() => new THREE.BoxGeometry(0.98, 0.08, 0.58), []);

  const towers = useMemo(() => {
    const total = Math.max(count, 3);
    const spacing = 2.0;
    const startX = -((total - 1) * spacing) / 2;
    const result = [];

    for (let tier = 0; tier < total; tier++) {
      const height = 1.2 + tier * 0.95;
      const x = startX + tier * spacing;
      result.push({ x, height });
    }
    return result;
  }, [count]);

  return (
    <group position={position} dispose={null}>
      {towers.map((tower, idx) => (
        <group key={idx} position={[tower.x, tower.height / 2 - 1.5, 0]}>
          <mesh
            geometry={barGeometry}
            material={navyMaterial}
            scale={[1, tower.height, 1]}
            castShadow
          />
          <lineSegments
            geometry={edgeGeometry}
            material={edgeMaterial}
            scale={[1, tower.height, 1]}
          />
          <mesh
            position={[0, tower.height / 2 + 0.04, 0]}
            geometry={capGeo}
            material={capMaterial}
          />
        </group>
      ))}
      <pointLight position={[0, 1.5, 1.5]} color="#06B6D4" intensity={2.2} distance={7} />
    </group>
  );
}
