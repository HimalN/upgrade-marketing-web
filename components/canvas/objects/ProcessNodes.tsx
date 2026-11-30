"use client";

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";

export default function ProcessNodes({ position = [0, 30.0, -0.5] }: { position?: [number, number, number] }) {
  const pulseMeshRef = useRef<THREE.Mesh>(null);
  const scrollProgress = useAscentStore((state) => state.scrollProgress);

  // 4 node positions on an ascending S-curve path
  const curvePoints = useMemo(
    () => [
      new THREE.Vector3(-2.8, -1.5, 0),
      new THREE.Vector3(-0.9, -0.5, 0.4),
      new THREE.Vector3(0.9, 0.5, -0.4),
      new THREE.Vector3(2.8, 1.5, 0),
    ],
    []
  );

  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(curvePoints, false),
    [curvePoints]
  );

  const pathGeometry = useMemo(
    () => new THREE.TubeGeometry(curve, 64, 0.04, 8, false),
    [curve]
  );

  const nodeGeometry = useMemo(() => new THREE.SphereGeometry(0.22, 24, 24), []);
  const pulseGeometry = useMemo(() => new THREE.SphereGeometry(0.32, 24, 24), []);

  const pathMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#1E293B"),
        emissive: new THREE.Color("#1D4ED8"),
        metalness: 0.9,
        roughness: 0.2,
      }),
    []
  );

  const nodeMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#06B6D4"),
        emissive: new THREE.Color("#2563FF"),
        emissiveIntensity: 0.65,
        metalness: 0.9,
        roughness: 0.1,
      }),
    []
  );

  const pulseMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#FFFFFF"),
        transparent: true,
        opacity: 0.9,
      }),
    []
  );

  useFrame(() => {
    if (!pulseMeshRef.current) return;
    // Process section is at waypoint ~ 0.5 (index 5 of 10)
    // Map scroll progress in range [0.45, 0.55] to [0, 1]
    const localProgress = THREE.MathUtils.clamp(
      (scrollProgress - 0.45) / 0.1,
      0,
      1
    );
    const point = curve.getPointAt(localProgress);
    pulseMeshRef.current.position.copy(point);
  });

  return (
    <group position={position} dispose={null}>
      {/* Curved path */}
      <mesh geometry={pathGeometry} material={pathMaterial} />

      {/* 4 Glowing Milestone Nodes */}
      {curvePoints.map((pt, i) => (
        <group key={i} position={pt}>
          <mesh geometry={nodeGeometry} material={nodeMaterial} />
          <pointLight color="#93C5FD" intensity={1.6} distance={3} />
        </group>
      ))}

      {/* Travelling Pulse Following Scroll */}
      <mesh ref={pulseMeshRef} geometry={pulseGeometry} material={pulseMaterial} />
    </group>
  );
}

