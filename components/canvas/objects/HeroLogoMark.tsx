"use client";

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useAscentStore } from "@/lib/store/ascent-store";

interface HeroLogoMarkProps {
  position?: [number, number, number];
  scale?: number;
}

export default function HeroLogoMark({
  position = [2.9, 0.15, -0.4],
  scale = 0.88,
}: HeroLogoMarkProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pixelsRef = useRef<THREE.Group>(null);

  const mouse = useAscentStore((state) => state.mouse);
  const isMobile = useAscentStore((state) => state.isMobile);
  const prefersReducedMotion = useAscentStore(
    (state) => state.prefersReducedMotion
  );

  const responsivePos: [number, number, number] = useMemo(() => {
    if (isMobile) return [0, 0.5, -2.0];
    return position;
  }, [isMobile, position]);

  const responsiveScale = useMemo(() => {
    if (isMobile) return scale * 0.6;
    return scale;
  }, [isMobile, scale]);

  // Procedural "U" emblem matching the new brand profile silhouette
  const uGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.15, 1.15);
    shape.lineTo(-1.15, -0.25);
    shape.bezierCurveTo(-1.15, -1.15, -0.58, -1.32, 0, -1.32);
    shape.bezierCurveTo(0.58, -1.32, 1.15, -1.15, 1.15, -0.25);
    shape.lineTo(1.15, 1.05);
    shape.lineTo(0.62, 1.05);
    shape.lineTo(0.62, -0.2);
    shape.bezierCurveTo(0.62, -0.72, 0.34, -0.82, 0, -0.82);
    shape.bezierCurveTo(-0.34, -0.82, -0.62, -0.72, -0.62, -0.2);
    shape.lineTo(-0.62, 1.15);
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.32,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 2,
      bevelSize: 0.045,
      bevelThickness: 0.055,
    });
    geom.center();
    return geom;
  }, []);

  // Sweeping diagonal upward growth arrow
  const arrowShaftGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.35, -0.45, 0.14),
      new THREE.Vector3(0.2, 0.15, 0.22),
      new THREE.Vector3(0.85, 0.95, 0.28),
      new THREE.Vector3(1.38, 1.65, 0.32),
    ]);
    return new THREE.TubeGeometry(curve, 36, 0.11, 14, false);
  }, []);

  const arrowHeadGeometry = useMemo(() => {
    const geom = new THREE.ConeGeometry(0.32, 0.68, 16);
    geom.rotateZ(-Math.PI / 4.2);
    return geom;
  }, []);

  // Digital pixel cubes rising from top-left of the U (per brand profile)
  const pixelGeo = useMemo(() => new THREE.BoxGeometry(0.16, 0.16, 0.16), []);
  const pixelOffsets = useMemo(
    () => [
      { pos: [-1.1, 1.25, 0.15] as [number, number, number], scale: 1.0, phase: 0 },
      { pos: [-1.38, 1.55, 0.1] as [number, number, number], scale: 0.85, phase: 1.1 },
      { pos: [-0.9, 1.62, 0.2] as [number, number, number], scale: 0.65, phase: 2.2 },
      { pos: [-1.25, 1.92, 0.05] as [number, number, number], scale: 0.55, phase: 3.1 },
    ],
    []
  );

  // Metallic white/light-blue U body
  const uBodyMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color("#E2EEFF"),
      emissive: new THREE.Color("#1E3A8A"),
      emissiveIntensity: 0.3,
      roughness: 0.15,
      metalness: 0.9,
    });
  }, []);

  // Glowing cyan-to-electric-blue growth arrow
  const arrowAccentMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color("#06B6D4"),
      emissive: new THREE.Color("#2563FF"),
      emissiveIntensity: 0.75,
      roughness: 0.12,
      metalness: 0.92,
    });
  }, []);

  const pixelMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color("#93C5FD"),
      emissive: new THREE.Color("#06B6D4"),
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.85,
    });
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();

    if (!prefersReducedMotion) {
      groupRef.current.position.y = responsivePos[1] + Math.sin(t * 1.1) * 0.08;

      const targetRotY = mouse.x * 0.42 + Math.sin(t * 0.5) * 0.06;
      const targetRotX = -mouse.y * 0.32 + Math.cos(t * 0.7) * 0.04;

      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        targetRotY,
        4,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        targetRotX,
        4,
        delta
      );

      // Gently animate rising digital pixels
      if (pixelsRef.current) {
        pixelsRef.current.children.forEach((child, idx) => {
          const p = pixelOffsets[idx];
          if (!p) return;
          child.position.y = p.pos[1] + Math.sin(t * 1.8 + p.phase) * 0.09;
          child.rotation.y = t * 0.6 + p.phase;
          child.rotation.x = t * 0.4 + p.phase;
        });
      }
    } else {
      groupRef.current.position.y = responsivePos[1];
    }
  });

  return (
    <group
      ref={groupRef}
      position={responsivePos}
      scale={responsiveScale}
      dispose={null}
    >
      {/* Extruded Metallic "U" */}
      <mesh geometry={uGeometry} material={uBodyMaterial} castShadow receiveShadow />

      {/* Curved Rising Growth Arrow */}
      <mesh geometry={arrowShaftGeometry} material={arrowAccentMaterial} castShadow />
      <mesh
        position={[1.52, 1.82, 0.34]}
        geometry={arrowHeadGeometry}
        material={arrowAccentMaterial}
        castShadow
      />

      {/* Digital Pixel Elements */}
      <group ref={pixelsRef}>
        {pixelOffsets.map((p, i) => (
          <mesh
            key={i}
            position={p.pos}
            scale={p.scale}
            geometry={pixelGeo}
            material={pixelMaterial}
          />
        ))}
      </group>

      {/* Localized cyan & electric-blue rim lights */}
      <pointLight position={[1.8, 2.2, 1.2]} color="#06B6D4" intensity={3.5} distance={6} />
      <pointLight position={[-1.5, -1.0, 1.0]} color="#2563FF" intensity={2.4} distance={5} />
    </group>
  );
}
