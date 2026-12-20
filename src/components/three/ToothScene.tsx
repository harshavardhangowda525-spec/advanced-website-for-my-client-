"use client";
import { useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { CameraControls, ContactShadows, Environment, Html, Lightformer } from "@react-three/drei";
import { ToothModel } from "./ToothModel";
import type { Quality } from "@/lib/motion";

import { hotspots } from "./hotspots";
export { hotspots };

type Props = {
  quality: Quality;
  active: boolean;
  spot: number;
  onSpot: (i: number) => void;
  exploded: boolean;
  xray: boolean;
  resetKey: number;
};

export default function ToothScene({ quality, active, spot, onSpot, exploded, xray, resetKey, zoomKey }: Props & { zoomKey: number }) {
  const controls = useRef<CameraControls>(null);

  useEffect(() => {
    const c = hotspots[spot].cam;
    controls.current?.setLookAt(c[0], c[1], c[2], c[3], c[4], c[5], true);
  }, [spot]);

  const lastZoom = useRef(0);
  useEffect(() => {
    const d = zoomKey - lastZoom.current;
    lastZoom.current = zoomKey;
    if (d) controls.current?.dolly(d > 0 ? 0.8 : -0.8, true);
  }, [zoomKey]);

  useEffect(() => {
    if (resetKey) controls.current?.setLookAt(3.6, 1.6, 5.4, 0, 0.3, 0, true);
  }, [resetKey]);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, quality === "high" ? 2 : 1.4]}
      camera={{ position: [3.6, 1.6, 5.4], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
      shadows={quality === "high"}
    >
      <ambientLight intensity={0.25} />
      <spotLight position={[4, 7, 4]} angle={0.4} penumbra={1} intensity={60} castShadow={quality === "high"} />
      <pointLight position={[-4, -1, -3]} intensity={18} color="#a9c4d6" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.4} position={[-5, 1, -2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} color="#c9d6e0" />
        <Lightformer form="ring" intensity={2} position={[4, 2, 4]} scale={2} />
      </Environment>
      <ToothModel exploded={exploded} xray={xray} highlight={hotspots[spot].id} />
      {hotspots.map((h, i) => (
        <Html key={h.id} position={h.at} center zIndexRange={[20, 0]}>
          <button
            type="button"
            onClick={() => onSpot(i)}
            aria-label={`Show ${h.label}`}
            className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold backdrop-blur transition-colors ${i === spot ? "border-pearl bg-pearl text-obsidian" : "border-pearl/70 bg-obsidian/60 text-pearl hover:bg-obsidian"}`}
          >
            {h.n}
          </button>
        </Html>
      ))}
      <ContactShadows position={[0, -2.3, 0]} opacity={0.55} scale={8} blur={2.6} far={4} />
      <CameraControls
        ref={controls}
        minDistance={2.6}
        maxDistance={9}
        smoothTime={0.45}
        // The mouse wheel keeps scrolling the page (no scroll hijack); zoom is via buttons or pinch.
        mouseButtons={{ left: 1, middle: 16, right: 2, wheel: 0 }}
        touches={{ one: 64, two: 1024, three: 0 }}
      />
    </Canvas>
  );
}
