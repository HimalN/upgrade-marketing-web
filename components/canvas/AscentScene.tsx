"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAscentStore } from "@/lib/store/ascent-store";
import GoldGridFloor from "./objects/GoldGridFloor";

function MeshCameraRig() {
  const mouse = useAscentStore((state) => state.mouse);
  const prefersReducedMotion = useAscentStore(
    (state) => state.prefersReducedMotion
  );
  const target = useRef(new THREE.Vector3(0, 0, -2.5));

  useFrame((state, delta) => {
    const cam = state.camera;
    if (prefersReducedMotion) {
      cam.position.set(0, 1.2, 7.5);
      cam.lookAt(target.current);
      return;
    }

    const desiredX = mouse.x * 0.9;
    const desiredY = 1.2 + mouse.y * 0.45;
    const damp = 1 - Math.exp(-4 * delta);
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, desiredX, damp);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, desiredY, damp);
    cam.position.z = 7.5;
    cam.lookAt(target.current);
  });

  return null;
}

export default function AscentScene() {
  const isMobile = useAscentStore((state) => state.isMobile);
  const prefersReducedMotion = useAscentStore(
    (state) => state.prefersReducedMotion
  );

  return (
    <Canvas
      dpr={isMobile ? 1 : [1, 1.75]}
      frameloop={prefersReducedMotion ? "demand" : "always"}
      camera={{ position: [0, 1.2, 7.5], fov: 50, near: 0.1, far: 100 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
      }}
    >
      <Suspense fallback={null}>
        <fog attach="fog" args={["#0B1026", 8, 24]} />
        <MeshCameraRig />
        <group position={[0, 1.2, 0]}>
          <GoldGridFloor />
        </group>
      </Suspense>
    </Canvas>
  );
}
