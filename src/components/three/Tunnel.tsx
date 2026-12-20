"use client";
import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { tunnelMedia, tex } from "@/content/media";
import type { Quality } from "@/lib/motion";

type Shared = { progress: { current: number }; pointer: { current: { x: number; y: number } } };

const RINGS = 6;
const PER_RING = 9;
const GAP = 7.5;
const RADIUS = 5.4;

function Rings({ progress, pointer }: Shared) {
  const urls = useMemo(() => tunnelMedia.map(tex), []);
  const textures = useTexture(urls);
  useMemo(() => {
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
    });
  }, [textures]);

  const groups = useRef<(THREE.Group | null)[]>([]);
  const { camera } = useThree();
  const speed = useRef(0);
  const lastP = useRef(0);

  const panels = useMemo(
    () =>
      Array.from({ length: RINGS }, (_, r) =>
        Array.from({ length: PER_RING }, (_, k) => {
          const a = (k / PER_RING) * Math.PI * 2 + r * 0.35;
          return { a, tex: (r * 4 + k * 3) % urls.length, tilt: (k % 3) * 0.06 - 0.06 };
        }),
      ),
    [urls.length],
  );

  useFrame((state, dt) => {
    const p = progress.current;
    // Velocity from scroll: rings spin a little faster while the visitor scrolls, then ease back.
    const v = (p - lastP.current) / Math.max(dt, 1e-3);
    lastP.current = p;
    speed.current += (Math.min(Math.abs(v) * 2, 1.5) - speed.current) * 0.06;

    // Camera dolly through the tunnel, pointer adds a cinematic drift.
    const targetZ = 9 - p * (RINGS * GAP - 2);
    camera.position.z += (targetZ - camera.position.z) * 0.08;
    camera.position.x += (pointer.current.x * 0.9 - camera.position.x) * 0.05;
    camera.position.y += (pointer.current.y * 0.6 - camera.position.y) * 0.05;
    camera.lookAt(pointer.current.x * 0.3, pointer.current.y * 0.2, camera.position.z - 10);

    // Near the end the panels drift outward, opening into darkness for the particle chapter.
    const open = Math.max(0, p - 0.72) / 0.28;
    groups.current.forEach((g, r) => {
      if (!g) return;
      g.rotation.z += (r % 2 ? -1 : 1) * dt * (0.035 + speed.current * 0.25);
      const s = 1 + open * open * 2.2;
      g.scale.set(s, s, 1);
    });
    state.scene.fog && ((state.scene.fog as THREE.Fog).far = 34 - open * 20);
  });

  return (
    <>
      {panels.map((ring, r) => (
        <group key={r} position={[0, 0, -r * GAP]} ref={(el) => void (groups.current[r] = el)}>
          {ring.map((pnl, k) => (
            <mesh
              key={k}
              position={[Math.cos(pnl.a) * RADIUS, Math.sin(pnl.a) * RADIUS, 0]}
              rotation={[0, 0, pnl.a - Math.PI / 2 + pnl.tilt]}
            >
              <planeGeometry args={[3.0, 2.0]} />
              <meshBasicMaterial map={textures[pnl.tex]} color="#c9ccd1" side={THREE.DoubleSide} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
}

export default function Tunnel({ progress, pointer, quality, active }: Shared & { quality: Quality; active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={quality === "high" ? [1, 1.75] : [1, 1.25]}
      camera={{ position: [0, 0, 9], fov: 62, near: 0.1, far: 80 }}
      gl={{ antialias: quality === "high", powerPreference: "high-performance", alpha: false }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor("#08090b");
        scene.fog = new THREE.Fog("#08090b", 6, 34);
      }}
      aria-hidden="true"
    >
      <Rings progress={progress} pointer={pointer} />
    </Canvas>
  );
}
