"use client";

import { useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useAscentStore } from "@/lib/store/ascent-store";

export const SECTION_IDS = [
  "hero",
  "about",
  "services",
  "portfolio",
  "why-us",
  "process",
  "team",
  "testimonials",
  "pricing",
  "cta",
  "contact",
];

interface ScrollSyncProps {
  servicesCount?: number;
  projectsCount?: number;
  teamCount?: number;
  packagesCount?: number;
}

export default function ScrollSync({
  servicesCount,
  projectsCount,
  teamCount,
  packagesCount,
}: ScrollSyncProps) {
  const pathname = usePathname();
  const setTargetProgress = useAscentStore((state) => state.setTargetProgress);
  const setActiveSection = useAscentStore((state) => state.setActiveSection);
  const setMouse = useAscentStore((state) => state.setMouse);
  const setDeviceState = useAscentStore((state) => state.setDeviceState);
  const setCounts = useAscentStore((state) => state.setCounts);

  // Sync CMS counts into store
  useEffect(() => {
    setCounts({
      services: servicesCount ?? 6,
      projects: projectsCount ?? 3,
      team: teamCount ?? 4,
      packages: packagesCount ?? 3,
    });
  }, [servicesCount, projectsCount, teamCount, packagesCount, setCounts]);

  // Sync route (subpage vs home)
  useEffect(() => {
    const isSub = pathname !== "/";
    setDeviceState({ isSubpage: isSub });
  }, [pathname, setDeviceState]);

  // Device & accessibility listeners
  useEffect(() => {
    const checkMedia = () => {
      const isMobile = window.innerWidth < 768;
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      setDeviceState({ isMobile, prefersReducedMotion });
    };

    const handleVisibility = () => {
      setDeviceState({ isTabVisible: !document.hidden });
    };

    checkMedia();
    window.addEventListener("resize", checkMedia, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("resize", checkMedia);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [setDeviceState]);

  // Mouse move listener for parallax
  useEffect(() => {
    const handlePointerMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      setMouse(x, y);
    };

    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("mousemove", handlePointerMove);
  }, [setMouse]);

  // Compute scroll progress mapped to section waypoints
  const calculateScroll = useCallback(() => {
    if (pathname !== "/") {
      setTargetProgress(0);
      return;
    }

    const sectionElements = SECTION_IDS.map((id) =>
      document.getElementById(id)
    ).filter(Boolean) as HTMLElement[];

    if (sectionElements.length === 0) return;

    const scrollY = window.scrollY;
    const windowHeight = window.innerHeight;
    const currentViewportCenter = scrollY + windowHeight * 0.45;

    // Measure section top offsets
    const sectionOffsets = sectionElements.map((el) => {
      const rect = el.getBoundingClientRect();
      return rect.top + scrollY;
    });

    const totalSections = SECTION_IDS.length; // 11
    let computedProgress = 0;

    // Check if before first section
    if (currentViewportCenter <= sectionOffsets[0]) {
      computedProgress = 0;
      setActiveSection(SECTION_IDS[0]);
    }
    // Check if past or at last section
    else if (
      currentViewportCenter >= sectionOffsets[sectionOffsets.length - 1]
    ) {
      computedProgress = 1.0;
      setActiveSection(SECTION_IDS[SECTION_IDS.length - 1]);
    } else {
      // Find which section interval the viewport center is in
      for (let i = 0; i < sectionOffsets.length - 1; i++) {
        const startOffset = sectionOffsets[i];
        const endOffset = sectionOffsets[i + 1];

        if (
          currentViewportCenter >= startOffset &&
          currentViewportCenter < endOffset
        ) {
          const intervalProgress =
            (currentViewportCenter - startOffset) / (endOffset - startOffset);
          const baseWaypoint = i / (totalSections - 1);
          const nextWaypoint = (i + 1) / (totalSections - 1);

          computedProgress =
            baseWaypoint + intervalProgress * (nextWaypoint - baseWaypoint);

          setActiveSection(
            intervalProgress < 0.5 ? SECTION_IDS[i] : SECTION_IDS[i + 1]
          );
          break;
        }
      }
    }

    setTargetProgress(Math.min(Math.max(computedProgress, 0), 1));
  }, [pathname, setTargetProgress, setActiveSection]);

  useEffect(() => {
    window.addEventListener("scroll", calculateScroll, { passive: true });
    window.addEventListener("resize", calculateScroll, { passive: true });
    calculateScroll();

    // Re-check after images/fonts settle
    const timer = setTimeout(calculateScroll, 500);

    return () => {
      window.removeEventListener("scroll", calculateScroll);
      window.removeEventListener("resize", calculateScroll);
      clearTimeout(timer);
    };
  }, [calculateScroll]);

  return null;
}

