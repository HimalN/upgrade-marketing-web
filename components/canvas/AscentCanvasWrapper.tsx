"use client";

import { useEffect, useState, Component, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useAscentStore } from "@/lib/store/ascent-store";

// Lazy load the Three.js R3F Canvas without SSR
const AscentScene = dynamic(() => import("./AscentScene"), {
  ssr: false,
});

class WebGLErrorBoundary extends Component<
  { children: ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; onError?: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn("WebGL Scene failed to mount:", error);
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export default function AscentCanvasWrapper() {
  const [mounted, setMounted] = useState(false);
  const [canRenderWebGL, setCanRenderWebGL] = useState(true);
  const setDeviceState = useAscentStore((state) => state.setDeviceState);
  const setMouse = useAscentStore((state) => state.setMouse);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      setMouse(nx, ny);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [setMouse]);

  useEffect(() => {
    setMounted(true);

    // Verify WebGL support
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2") ||
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");

      if (!gl) {
        setCanRenderWebGL(false);
        setDeviceState({ webGlSupported: false });
      }
    } catch {
      setCanRenderWebGL(false);
      setDeviceState({ webGlSupported: false });
    }
  }, [setDeviceState]);

  if (!mounted || !canRenderWebGL) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={{
        contain: "strict",
      }}
    >
      <WebGLErrorBoundary onError={() => setCanRenderWebGL(false)}>
        <AscentScene />
      </WebGLErrorBoundary>
    </div>
  );
}

