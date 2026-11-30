"use client";

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";

export default function AboutArmillary({ position = [0, 6.0, -0.5] }: { position?: [number, number, number] }) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const orbGroupRef = useRef<THREE.Group>(null);

  const prefersReducedMotion = useAscentStore((state) => state.prefersReducedMotion);

  const ringGeoOuter = useMemo(() => new THREE.TorusGeometry(3.0, 0.045, 16, 64), []);
  const ringGeoMid = useMemo(() => new THREE.TorusGeometry(2.3, 0.04, 16, 64), []);
  const ringGeoInner = useMemo(() => new THREE.TorusGeometry(1.6, 0.035, 16, 64), []);
  const orbGeo = useMemo(() => new THREE.SphereGeometry(0.12, 16, 16), []);

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#2563FF"),
        emissive: new THREE.Color("#1D4ED8"),
        emissiveIntensity: 0.3,
        metalness: 0.92,
        roughness: 0.18,
      }),
    []
  );

  const glowingNodeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#93C5FD"),
        emissive: new THREE.Color("#06B6D4"),
        emissiveIntensity: 0.85,
        metalness: 0.9,
        roughness: 0.1,
      }),
    []
  );

  useFrame((state, delta) => {
    if (prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();

    if (outerRingRef.current) {
      outerRingRef.current.rotation.x = t * 0.12;
      outerRingRef.current.rotation.y = t * 0.18;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.y = -t * 0.22;
      midRingRef.current.rotation.z = t * 0.15;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x = t * 0.28;
      innerRingRef.current.rotation.z = -t * 0.2;
    }
    if (orbGroupRef.current) {
      orbGroupRef.current.rotation.y = t * 0.35;
    }
  });

  return (
    <group position={position} dispose={null}>
      <mesh ref={outerRingRef} geometry={ringGeoOuter} material={goldMat} />
      <mesh ref={midRingRef} geometry={ringGeoMid} material={goldMat} />
      <mesh ref={innerRingRef} geometry={ringGeoInner} material={goldMat} />

      {/* Orbital nodes representing metrics/stats */}
      <group ref={orbGroupRef}>
        <mesh position={[2.3, 0, 0]} geometry={orbGeo} material={glowingNodeMat} />
        <mesh position={[-2.3, 0, 0]} geometry={orbGeo} material={glowingNodeMat} />
        <mesh position={[0, 1.6, 0]} geometry={orbGeo} material={glowingNodeMat} />
        <mesh position={[0, -1.6, 0]} geometry={orbGeo} material={glowingNodeMat} />
      </group>

      <pointLight color="#06B6D4" intensity={2.0} distance={7} />
    </group>
  );
}

