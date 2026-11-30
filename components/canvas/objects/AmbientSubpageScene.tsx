"use client";

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";
import HeroLogoMark from "./HeroLogoMark";

export default function AmbientSubpageScene() {
  const haloRef = useRef<THREE.Mesh>(null);
  const mouse = useAscentStore((state) => state.mouse);
  const prefersReducedMotion = useAscentStore(
    (state) => state.prefersReducedMotion
  );

  const ringGeo = useMemo(() => new THREE.TorusGeometry(2.4, 0.02, 16, 64), []);
  const ringMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#06B6D4"),
        emissive: new THREE.Color("#2563FF"),
        emissiveIntensity: 0.45,
        metalness: 0.9,
        roughness: 0.2,
      }),
    []
  );

  useFrame((state, delta) => {
    if (!haloRef.current || prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();
    haloRef.current.rotation.z += delta * 0.1;
    haloRef.current.rotation.x = Math.sin(t * 0.5) * 0.15;
    haloRef.current.rotation.y = Math.cos(t * 0.4) * 0.15;
  });

  return (
    <group position={[0, 0, 0]} dispose={null}>
      {/* Centered subtle gold logo mark */}
      <HeroLogoMark position={[0, 0, 0]} scale={0.65} />

      {/* Gentle orbital halo ring */}
      <mesh ref={haloRef} geometry={ringGeo} material={ringMat} />

      {/* Soft cyan & electric-blue illumination */}
      <pointLight position={[0, 0, 3]} color="#93C5FD" intensity={2.0} distance={7} />
      <pointLight position={[-2, -1, 1]} color="#2563FF" intensity={1.4} distance={5} />
    </group>
  );
}

