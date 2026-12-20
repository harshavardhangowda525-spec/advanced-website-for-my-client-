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
    camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.04;
    camera.position.y += (2.2 + pointer.y * 0.4 - camera.position.y) * 0.04;
    camera.lookAt(0, 0.6, 0);
  });
  return null;
}

function Platform() {
  const ring = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => ring.current && (ring.current.rotation.z += dt * 0.15));
  return (
    <group position={[0, -1.9, 0]}>
      <mesh receiveShadow>
        <cylinderGeometry args={[3.2, 3.35, 0.35, 96]} />
        <meshStandardMaterial color="#9ca2aa" metalness={1} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.18, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[3.0, 96]} />
        <meshStandardMaterial color="#e9e8e4" metalness={0.2} roughness={0.12} />
      </mesh>
      <mesh ref={ring} position={[0, 0.19, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[3.02, 3.08, 128]} />
        <meshBasicMaterial color="#f2f0eb" toneMapped={false} />
      </mesh>
    </group>
  );
}

function LightCone() {
  return (
    <mesh position={[0, 2.2, 0]}>
      <coneGeometry args={[3.2, 9, 64, 1, true]} />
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
      camera={{ position: [0, 2.2, 9], fov: 34 }}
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
        <group scale={0.62} position={[0, 0.5, 0]}>
          <ToothModel ceramic spin />
        </group>
      </Float>
      <Platform />
      <Sparkles count={quality === "high" ? 90 : 40} scale={[7, 5, 5]} position={[0, 0.5, 0]} size={2.4} speed={0.3} opacity={0.6} color="#f2f0eb" />
      <Rig />
    </Canvas>
  );
}
