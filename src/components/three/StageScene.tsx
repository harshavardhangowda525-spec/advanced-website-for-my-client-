"use client";
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { ToothModel } from "./ToothModel";
import type { Quality } from "@/lib/motion";

function Rig() {
  useFrame((state) => {
    const { pointer, camera } = state;
    camera.position.x += (pointer.x * 0.7 - camera.position.x) * 0.04;
    camera.position.y += (1.4 + pointer.y * 0.3 - camera.position.y) * 0.04;
    camera.lookAt(0, state.size.width < 700 ? 1.35 : 0.95, 0);
  });
  return null;
}

/** Rectangular plinth with lit top edges and light streaks rising behind it. */
function Platform() {
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((s) => glow.current && (glow.current.opacity = 0.75 + Math.sin(s.clock.elapsedTime * 1.6) * 0.2));
  return (
    <group position={[0, -2.75, 0]}>
      <mesh receiveShadow castShadow>
        <boxGeometry args={[4.6, 2.4, 2.6]} />
        <meshStandardMaterial color="#1a1d21" metalness={0.9} roughness={0.32} />
      </mesh>
      <mesh position={[0, 1.205, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[4.6, 2.6]} />
        <meshStandardMaterial color="#2a2e33" metalness={0.6} roughness={0.18} />
      </mesh>
      {/* lit front edge */}
      <mesh position={[0, 1.2, 1.301]}>
        <boxGeometry args={[4.6, 0.025, 0.02]} />
        <meshBasicMaterial ref={glow} color="#f2f0eb" transparent toneMapped={false} />
      </mesh>
      {[-2.3, 2.3].map((x) => (
        <mesh key={x} position={[x, 0, 1.301]}>
          <boxGeometry args={[0.018, 2.4, 0.018]} />
          <meshBasicMaterial color="#8d9198" toneMapped={false} />
        </mesh>
      ))}
      {/* vertical light streaks */}
      {[-3.6, -2.9, 3.1, 3.8].map((x, i) => (
        <mesh key={i} position={[x, 3.2, -1.5 - i * 0.3]}>
          <planeGeometry args={[0.03, 7 + i]} />
          <meshBasicMaterial color="#f2f0eb" transparent opacity={0.22 - i * 0.03} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function LightCone() {
  return (
    <mesh position={[0, 2.6, 0]}>
      <coneGeometry args={[2.6, 9, 64, 1, true]} />
      <meshBasicMaterial color="#c9ccd1" transparent opacity={0.05} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

export default function StageScene({ quality, active }: { quality: Quality; active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      shadows={quality === "high"}
      dpr={[1, quality === "high" ? 1.75 : 1.25]}
      camera={{ position: [0, 1.4, 9], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <fog attach="fog" args={["#050607", 9, 20]} />
      <ambientLight intensity={0.15} />
      <spotLight position={[0, 9, 0]} angle={0.42} penumbra={0.9} intensity={160} castShadow={quality === "high"} color="#f2f0eb" />
      <pointLight position={[-5, 1, 3]} intensity={12} color="#a9c4d6" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 5, -3]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} color="#cfd8df" />
        <Lightformer form="ring" intensity={1.6} position={[5, 3, 3]} scale={2.5} />
      </Environment>
      <LightCone />
      <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.6}>
        <group scale={0.34} position={[0, -0.55, 0]}>
          <ToothModel ceramic spin />
        </group>
      </Float>
      <Platform />
      <Sparkles count={quality === "high" ? 70 : 30} scale={[6, 4, 4]} position={[0, 0, 0]} size={2.4} speed={0.3} opacity={0.6} color="#f2f0eb" />
      <Rig />
    </Canvas>
  );
}
