"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";

export default function GoldDustParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const isMobile = useAscentStore((state) => state.isMobile);
  const prefersReducedMotion = useAscentStore(
    (state) => state.prefersReducedMotion
  );

  const particleCount = isMobile ? 180 : 550;

  const { positions, speeds, opacities, sizes } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const spd = new Float32Array(particleCount);
    const opc = new Float32Array(particleCount);
    const sz = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // Spread across the entire ascent column
      pos[i * 3] = (Math.random() - 0.5) * 22; // X
      pos[i * 3 + 1] = Math.random() * 70 - 5; // Y: from -5 to 65
      pos[i * 3 + 2] = (Math.random() - 0.5) * 16; // Z

      spd[i] = 0.2 + Math.random() * 0.5;
      opc[i] = 0.2 + Math.random() * 0.7;
      sz[i] = 0.04 + Math.random() * 0.08;
    }

    return { positions: pos, speeds: spd, opacities: opc, sizes: sz };
  }, [particleCount]);

  // Procedural soft circle gold particle texture
  const particleTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, "rgba(147, 197, 253, 1)");
      gradient.addColorStop(0.3, "rgba(6, 182, 212, 0.85)");
      gradient.addColorStop(0.7, "rgba(37, 99, 255, 0.35)");
      gradient.addColorStop(1, "rgba(37, 99, 255, 0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 64, 64);
    }
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current || prefersReducedMotion) return;

    const positionsAttr = pointsRef.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const array = positionsAttr.array as Float32Array;

    for (let i = 0; i < particleCount; i++) {
      // Rise upward
      array[i * 3 + 1] += speeds[i] * delta * 2.5;

      // Gentle lateral drift
      array[i * 3] += Math.sin(array[i * 3 + 1] * 0.2) * 0.005;

      // Wrap around when reaching top of ascent
      if (array[i * 3 + 1] > 68) {
        array[i * 3 + 1] = -5;
      }
    }

    positionsAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} dispose={null}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.16}
        map={particleTexture}
        transparent
        alphaTest={0.001}
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        color={new THREE.Color("#93C5FD")}
      />
    </points>
  );
}

