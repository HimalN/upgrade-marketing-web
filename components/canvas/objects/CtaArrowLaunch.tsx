"use client";

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";

export default function CtaArrowLaunch({ position = [0, 54.5, -0.5] }: { position?: [number, number, number] }) {
  const arrowGroupRef = useRef<THREE.Group>(null);
  const glowMeshRef = useRef<THREE.Mesh>(null);
  const scrollProgress = useAscentStore((state) => state.scrollProgress);
  const prefersReducedMotion = useAscentStore((state) => state.prefersReducedMotion);

  // Arrow shaft
  const shaftGeo = useMemo(() => new THREE.CylinderGeometry(0.12, 0.12, 3.2, 16), []);
  // Arrow head
  const headGeo = useMemo(() => new THREE.ConeGeometry(0.45, 0.9, 16), []);
  // Energy trail rings
  const ringGeo = useMemo(() => new THREE.TorusGeometry(0.6, 0.03, 16, 32), []);

  const goldMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#93C5FD"),
        emissive: new THREE.Color("#2563FF"),
        emissiveIntensity: 0.7,
        metalness: 0.94,
        roughness: 0.1,
      }),
    []
  );

  const energyMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#06B6D4"),
        transparent: true,
        opacity: 0.75,
      }),
    []
  );

  useFrame((state, delta) => {
    if (!arrowGroupRef.current) return;
    const t = state.clock.getElapsedTime();

    if (!prefersReducedMotion) {
      // Responsive upward surge as scroll nears CTA section (around 0.88 - 0.95)
      const ctaCloseness = Math.max(0, 1 - Math.abs(scrollProgress - 0.9) * 8);
      const launchY = Math.sin(t * 3.0) * 0.4 + ctaCloseness * 1.5;

      arrowGroupRef.current.position.y = position[1] + launchY;
      arrowGroupRef.current.rotation.y += delta * 1.2;

      if (glowMeshRef.current) {
        glowMeshRef.current.scale.setScalar(1 + Math.sin(t * 4) * 0.15);
      }
    }
  });

  return (
    <group ref={arrowGroupRef} position={position} dispose={null}>
      {/* Arrow Shaft pointing straight up */}
      <mesh position={[0, 0, 0]} geometry={shaftGeo} material={goldMaterial} castShadow />

      {/* Arrow Head */}
      <mesh position={[0, 2.0, 0]} geometry={headGeo} material={goldMaterial} castShadow />

      {/* Energy Rings along trajectory */}
      <mesh position={[0, -0.6, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={ringGeo} material={energyMaterial} />
      <mesh position={[0, -1.2, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={ringGeo} material={energyMaterial} />

      {/* Zenith Beacon Light */}
      <pointLight position={[0, 2.5, 0]} color="#06B6D4" intensity={4.0} distance={8} />
    </group>
  );
}

