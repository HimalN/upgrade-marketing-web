This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

## 3D "The Ascent" Experience Tuning Guide

The persistent 3D WebGL background features procedural geometries and an interactive camera climbing as you scroll. All settings can be tuned without touching HTML content or layout.

### 1. Tuning Brand Colors & Lighting
All 3D materials use the electric-blue & navy brand tokens:
- Primary Blue: `#2563FF`
- Accent Cyan: `#06B6D4`
- Deep Navy (Background): `#0B1026`
- Card Navy (Surface): `#1E293B`
- Light Blue: `#93C5FD`
- Pure White: `#FFFFFF`

- **Hero Logo Mark Material**: Adjust `color`, `emissive`, `roughness`, and `metalness` in [HeroLogoMark.tsx](file:///e:/Antigravity/upgrade-marketing-web/components/canvas/objects/HeroLogoMark.tsx#L70-L95).
- **Global Scene Lighting**: Adjust ambient and directional light positions and intensities in [AscentScene.tsx](file:///e:/Antigravity/upgrade-marketing-web/components/canvas/AscentScene.tsx#L32-L52).

### 2. Tuning Camera Waypoints
The 11 camera waypoints correspond to the 11 home sections (`hero`, `about`, `services`, `portfolio`, `why-us`, `process`, `team`, `testimonials`, `pricing`, `cta`, `contact`).
- Open [CameraRig.tsx](file:///e:/Antigravity/upgrade-marketing-web/components/canvas/CameraRig.tsx#L10-L36) to adjust `SECTION_CAMERA_WAYPOINTS`:
  ```ts
  // Each entry defines camera position Vector3 and lookAt Vector3
  { pos: new THREE.Vector3(x, y, z), look: new THREE.Vector3(lx, ly, lz) }
  ```
- **Damping & Smoothness**: Camera interpolation speed and mouse parallax strength can be adjusted in the `useFrame` loop of [CameraRig.tsx](file:///e:/Antigravity/upgrade-marketing-web/components/canvas/CameraRig.tsx#L70-L100).

### 3. Quality, Performance & Accessibility Settings
- **DPR Scaling**: Desktop is capped at `1.75` for optimal clarity; mobile is locked to `1.0` in [AscentScene.tsx](file:///e:/Antigravity/upgrade-marketing-web/components/canvas/AscentScene.tsx#L125).
- **Bloom Post-Processing**: Soft bloom is enabled only on desktop and can be tuned or disabled via `<Bloom intensity={0.55} luminanceThreshold={0.78} />` in [AscentScene.tsx](file:///e:/Antigravity/upgrade-marketing-web/components/canvas/AscentScene.tsx#L105-L111).
- **Particle Density**: Rising gold dust counts can be configured in [GoldDustParticles.tsx](file:///e:/Antigravity/upgrade-marketing-web/components/canvas/objects/GoldDustParticles.tsx#L17) (`550` on desktop, `180` on mobile).
- **Reduced Motion & Visibility**: Automatically adheres to `prefers-reduced-motion` (demand rendering, disables float/tilt) and pauses rendering loop when browser tab is inactive (`visibilitychange`).
- **WebGL Fallback**: Handled in [AscentCanvasWrapper.tsx](file:///e:/Antigravity/upgrade-marketing-web/components/canvas/AscentCanvasWrapper.tsx#L40-L65); if WebGL is unsupported or errors occur, the canvas silently unmounts and the original website functions flawlessly.

