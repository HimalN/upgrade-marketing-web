"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";

export default function GoldGridFloor() {
  const meshRef = useRef<THREE.Mesh>(null);
  const mouse = useAscentStore((state) => state.mouse);
  const prefersReducedMotion = useAscentStore(
    (state) => state.prefersReducedMotion
  );

  // Flowing digital signal wave plane matching brand background elements
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(36, 28, 48, 36);
    geo.rotateX(-Math.PI / 2.35);
    return geo;
  }, []);

  const basePositions = useMemo(() => {
    return Float32Array.from(geometry.attributes.position.array);
  }, [geometry]);

  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#2563FF"),
        wireframe: true,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      }),
    []
  );

  useFrame((state) => {
    if (!meshRef.current || prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();
    const posAttr = meshRef.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < posAttr.count; i++) {
      const bx = basePositions[i * 3];
      const by = basePositions[i * 3 + 1];
      const bz = basePositions[i * 3 + 2];

      const cursorDist = Math.hypot(bx - mouse.x * 10, bz - mouse.y * 8);
      const cursorRipple = Math.exp(-cursorDist * 0.22) * 0.65;

      const wave =
        Math.sin(bx * 0.35 + t * 0.9) * 0.42 +
        Math.cos(bz * 0.4 + t * 0.7) * 0.32 +
        cursorRipple;
      arr[i * 3 + 1] = by + wave;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <mesh
      ref={meshRef}
      position={[0, -2.9, -3.5]}
      geometry={geometry}
      material={material}
      dispose={null}
    />
  );
}
