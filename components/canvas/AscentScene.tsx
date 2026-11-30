"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useAscentStore } from "@/lib/store/ascent-store";
import CameraRig from "./CameraRig";

// Procedural 3D Elements
import HeroLogoMark from "./objects/HeroLogoMark";
import AscendingStaircase from "./objects/AscendingStaircase";
import GoldDustParticles from "./objects/GoldDustParticles";
import GoldGridFloor from "./objects/GoldGridFloor";
import AboutArmillary from "./objects/AboutArmillary";
import ServicesMonoliths from "./objects/ServicesMonoliths";
import PortfolioRing from "./objects/PortfolioRing";
import WhyUsDiamond from "./objects/WhyUsDiamond";
import ProcessNodes from "./objects/ProcessNodes";
import TeamOrbs from "./objects/TeamOrbs";
import TestimonialsSphere from "./objects/TestimonialsSphere";
import PricingIngots from "./objects/PricingIngots";
import CtaArrowLaunch from "./objects/CtaArrowLaunch";
import ContactRipples from "./objects/ContactRipples";
import AmbientSubpageScene from "./objects/AmbientSubpageScene";

function SceneContent() {
  const isSubpage = useAscentStore((state) => state.isSubpage);
  const isMobile = useAscentStore((state) => state.isMobile);

  return (
    <>
      {/* Deep Navy atmospheric depth fog */}
      <fog attach="fog" args={["#0B1026", 9, 28]} />

      {/* Cinematic Lighting Rig tailored for Electric Blue & Cyan on Deep Navy */}
      <ambientLight intensity={0.6} color="#162447" />
      <directionalLight
        position={[8, 12, 10]}
        intensity={2.2}
        color="#93C5FD"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight
        position={[-8, 6, -6]}
        intensity={1.3}
        color="#06B6D4"
      />
      <directionalLight
        position={[0, -5, 5]}
        intensity={0.75}
        color="#2563FF"
      />

      {/* Camera Rig mapping scroll and waypoints */}
      <CameraRig />

      {/* Global persistent elements */}
      <GoldDustParticles />

      {isSubpage ? (
        /* Subpage calm ambient mode */
        <AmbientSubpageScene />
      ) : (
        /* The Ascent: 11-stage climb through the marketing universe */
        <>
          <GoldGridFloor />
          <AscendingStaircase />

          {/* Section 0: Hero */}
          <HeroLogoMark position={[2.8, 0.2, 0]} scale={0.9} />

          {/* Section 1: About */}
          <AboutArmillary position={[0, 6.0, -0.5]} />

          {/* Section 2: Services */}
          <ServicesMonoliths position={[0, 12.0, -0.5]} />

          {/* Section 3: Portfolio */}
          <PortfolioRing position={[0, 18.0, -0.5]} />

          {/* Section 4: Why Choose Us */}
          <WhyUsDiamond position={[0, 24.0, -0.5]} />

          {/* Section 5: Process */}
          <ProcessNodes position={[0, 30.0, -0.5]} />

          {/* Section 6: Team */}
          <TeamOrbs position={[0, 36.0, -0.5]} />

          {/* Section 7: Testimonials */}
          <TestimonialsSphere position={[0, 42.0, -0.5]} />

          {/* Section 8: Pricing */}
          <PricingIngots position={[0, 48.0, -0.5]} />

          {/* Section 9: CTA Banner */}
          <CtaArrowLaunch position={[0, 54.5, -0.5]} />

          {/* Section 10: Contact */}
          <ContactRipples position={[0, 60.5, -0.5]} />
        </>
      )}

      {/* Postprocessing: Soft bloom enabled on desktop for specular gold gleam */}
      {!isMobile && (
        <EffectComposer multisampling={0}>
          <Bloom
            luminanceThreshold={0.78}
            luminanceSmoothing={0.4}
            intensity={0.55}
            mipmapBlur
          />
        </EffectComposer>
      )}
    </>
  );
}

export default function AscentScene() {
  const isMobile = useAscentStore((state) => state.isMobile);
  const isTabVisible = useAscentStore((state) => state.isTabVisible);
  const prefersReducedMotion = useAscentStore(
    (state) => state.prefersReducedMotion
  );

  return (
    <Canvas
      gl={{
        antialias: !isMobile,
        powerPreference: "high-performance",
        alpha: true,
        stencil: false,
        depth: true,
      }}
      dpr={isMobile ? 1 : Math.min(typeof window !== "undefined" ? window.devicePixelRatio : 1, 1.75)}
      camera={{ position: [0, 0, 7.2], fov: 45, near: 0.1, far: 120 }}
      frameloop={!isTabVisible ? "never" : prefersReducedMotion ? "demand" : "always"}
      style={{
        pointerEvents: "none",
        width: "100%",
        height: "100%",
      }}
    >
      <Suspense fallback={null}>
        <SceneContent />
      </Suspense>
    </Canvas>
  );
}

