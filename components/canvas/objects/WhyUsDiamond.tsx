"use client";

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";

export default function WhyUsDiamond({ position = [0, 24.0, -0.5] }: { position?: [number, number, number] }) {
  const meshRef = useRef<THREE.Group>(null);
  const prefersReducedMotion = useAscentStore((state) => state.prefersReducedMotion);

  // Faceted diamond (octahedron / icosahedron)
  const diamondGeo = useMemo(() => new THREE.OctahedronGeometry(2.0, 0), []);
  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(diamondGeo), [diamondGeo]);
  const innerGeo = useMemo(() => new THREE.OctahedronGeometry(1.2, 0), []);

  const wireframeMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#93C5FD"),
        linewidth: 2,
      }),
    []
  );

  const glassGoldMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#2563FF"),
        emissive: new THREE.Color("#06B6D4"),
        emissiveIntensity: 0.25,
        roughness: 0.1,
        metalness: 0.85,
        transparent: true,
        opacity: 0.35,
        wireframe: false,
      }),
    []
  );

  useFrame((state, delta) => {
    if (!meshRef.current || prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();
    meshRef.current.rotation.y += delta * 0.25;
    meshRef.current.rotation.x = Math.sin(t * 0.5) * 0.2;
    meshRef.current.position.y = position[1] + Math.sin(t * 1.2) * 0.15;
  });

  return (
    <group ref={meshRef} position={position} dispose={null}>
      {/* Outer Diamond Wireframe and Translucent Gold Body */}
      <mesh geometry={diamondGeo} material={glassGoldMat} />
      <lineSegments geometry={edgeGeo} material={wireframeMat} />

      {/* Inner Concentric Diamond Core */}
      <mesh geometry={innerGeo} material={glassGoldMat} />

      <pointLight color="#06B6D4" intensity={2.8} distance={7} />
    </group>
  );
}

