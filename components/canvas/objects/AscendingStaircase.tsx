"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

export default function AscendingStaircase() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const capMeshRef = useRef<THREE.InstancedMesh>(null);

  const stepCount = 52;
  const tempObject = useMemo(() => new THREE.Object3D(), []);

  // Architectural growth column + glowing cyan top cap
  const columnGeometry = useMemo(() => new THREE.BoxGeometry(0.42, 1.8, 0.42), []);
  const capGeometry = useMemo(() => new THREE.BoxGeometry(0.46, 0.08, 0.46), []);

  const columnMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#1E293B"),
        emissive: new THREE.Color("#0B1026"),
        emissiveIntensity: 0.4,
        roughness: 0.2,
        metalness: 0.85,
        transparent: true,
        opacity: 0.88,
      }),
    []
  );

  const capMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#06B6D4"),
        transparent: true,
        opacity: 0.85,
      }),
    []
  );

  useFrame((state) => {
    if (!meshRef.current || !capMeshRef.current) return;
    const t = state.clock.getElapsedTime();

    for (let i = 0; i < stepCount; i++) {
      const progress = i / stepCount;
      const y = -1.5 + progress * 64;
      const angle = progress * Math.PI * 3.4;
      const radius = 4.2 + Math.sin(progress * Math.PI * 2) * 0.9;
      const x = Math.sin(angle) * radius;
      const z = Math.cos(angle) * (radius * 0.55) - 2.2;
      const pulseScaleY = 0.85 + Math.sin(t * 1.4 + i * 0.35) * 0.15;

      tempObject.position.set(x, y, z);
      tempObject.rotation.set(0, -angle, 0);
      tempObject.scale.set(1, pulseScaleY, 1);
      tempObject.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObject.matrix);

      // Glowing cyan top cap
      tempObject.position.set(x, y + 0.9 * pulseScaleY + 0.04, z);
      tempObject.scale.set(1, 1, 1);
      tempObject.updateMatrix();
      capMeshRef.current.setMatrixAt(i, tempObject.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    capMeshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group dispose={null}>
      <instancedMesh
        ref={meshRef}
        args={[columnGeometry, columnMaterial, stepCount]}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={capMeshRef}
        args={[capGeometry, capMaterial, stepCount]}
      />
    </group>
  );
}
