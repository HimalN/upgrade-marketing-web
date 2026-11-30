"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";

// 11 Waypoints corresponding to the 11 sections of the Ascent journey
export const SECTION_CAMERA_WAYPOINTS = [
  // 0. Hero (Y ~ 0)
  { pos: new THREE.Vector3(0, 0, 7.2), look: new THREE.Vector3(0, 0, 0) },
  // 1. About (Y ~ 6)
  { pos: new THREE.Vector3(-0.8, 6.2, 8.0), look: new THREE.Vector3(0.5, 6.0, 0) },
  // 2. Services (Y ~ 12)
  { pos: new THREE.Vector3(1.2, 12.2, 7.8), look: new THREE.Vector3(-0.4, 12.0, 0) },
  // 3. Portfolio (Y ~ 18)
  { pos: new THREE.Vector3(-1.2, 18.2, 8.2), look: new THREE.Vector3(0.3, 18.0, 0) },
  // 4. Why Choose Us (Y ~ 24)
  { pos: new THREE.Vector3(1.0, 24.2, 7.6), look: new THREE.Vector3(-0.2, 24.0, 0) },
  // 5. Process (Y ~ 30)
  { pos: new THREE.Vector3(-1.0, 30.2, 8.0), look: new THREE.Vector3(0.4, 30.0, 0) },
  // 6. Team (Y ~ 36)
  { pos: new THREE.Vector3(1.2, 36.2, 7.8), look: new THREE.Vector3(-0.3, 36.0, 0) },
  // 7. Testimonials (Y ~ 42)
  { pos: new THREE.Vector3(-0.8, 42.2, 8.2), look: new THREE.Vector3(0.2, 42.0, 0) },
  // 8. Pricing (Y ~ 48)
  { pos: new THREE.Vector3(0.8, 48.2, 7.8), look: new THREE.Vector3(-0.2, 48.0, 0) },
  // 9. CTA Banner (Y ~ 54)
  { pos: new THREE.Vector3(0, 54.5, 8.5), look: new THREE.Vector3(0, 56.5, 0) },
  // 10. Contact (Y ~ 60)
  { pos: new THREE.Vector3(0, 60.5, 7.5), look: new THREE.Vector3(0, 60.0, 0) },
];

export default function CameraRig() {
  const { camera } = useThree();
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));

  const scrollProgress = useAscentStore((state) => state.scrollProgress);
  const targetProgress = useAscentStore((state) => state.targetProgress);
  const setScrollProgress = useAscentStore((state) => state.setScrollProgress);
  const mouse = useAscentStore((state) => state.mouse);
  const isSubpage = useAscentStore((state) => state.isSubpage);
  const prefersReducedMotion = useAscentStore(
    (state) => state.prefersReducedMotion
  );

  // Construct smooth 3D spline trajectories
  const { pathCurve, lookCurve } = useMemo(() => {
    const posPoints = SECTION_CAMERA_WAYPOINTS.map((w) => w.pos);
    const lookPoints = SECTION_CAMERA_WAYPOINTS.map((w) => w.look);

    const pathCurve = new THREE.CatmullRomCurve3(posPoints, false, "centripetal");
    const lookCurve = new THREE.CatmullRomCurve3(lookPoints, false, "centripetal");

    return { pathCurve, lookCurve };
  }, []);

  useFrame((state, delta) => {
    // If on a subpage, maintain an ambient resting view
    if (isSubpage) {
      const ambientTarget = new THREE.Vector3(0, 0, 6.5);
      const ambientLook = new THREE.Vector3(0, 0, 0);

      if (!prefersReducedMotion) {
        ambientTarget.x += mouse.x * 0.3;
        ambientTarget.y += mouse.y * 0.2;
      }

      camera.position.lerp(ambientTarget, Math.min(delta * 2.5, 0.1));
      currentLookAt.current.lerp(ambientLook, Math.min(delta * 2.5, 0.1));
      camera.lookAt(currentLookAt.current);
      return;
    }

    // Smoothly interpolate scrollProgress towards targetProgress
    const dampFactor = prefersReducedMotion ? 1.0 : Math.min(delta * 4.5, 0.15);
    const newProgress = THREE.MathUtils.lerp(
      scrollProgress,
      targetProgress,
      dampFactor
    );
    setScrollProgress(newProgress);

    const clampedProgress = THREE.MathUtils.clamp(newProgress, 0, 0.9999);

    // Calculate curve points along spline
    const basePos = pathCurve.getPointAt(clampedProgress);
    const baseLook = lookCurve.getPointAt(clampedProgress);

    // Subtle mouse parallax
    const targetPos = basePos.clone();
    if (!prefersReducedMotion) {
      targetPos.x += mouse.x * 0.45;
      targetPos.y += mouse.y * 0.35;
    }

    // Camera position damping
    camera.position.lerp(targetPos, Math.min(delta * 4.0, 0.2));

    // LookAt point damping
    currentLookAt.current.lerp(baseLook, Math.min(delta * 4.0, 0.2));
    camera.lookAt(currentLookAt.current);
  });

  return null;
}

