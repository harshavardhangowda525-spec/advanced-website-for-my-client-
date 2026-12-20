"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Procedural molar (no licensed anatomical GLB has been supplied).
 * Layers: enamel crown, dentin body, pulp chamber, two roots with canals.
 * Swap for a licensed, Draco-compressed GLB via <ToothGLB/> once available.
 */

/** Crown: a lathe whose top is pushed into four cusps. */
function crownGeometry(radius: number, height: number, cusp: number) {
  const pts: THREE.Vector2[] = [];
  const steps = 24;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    // profile: narrow neck → bulging crown → rounded occlusal shoulder → centre fossa
    const r =
      t < 0.75
        ? radius * (0.72 + 0.28 * Math.sin((t / 0.75) * Math.PI * 0.62))
        : radius * Math.cos(((t - 0.75) / 0.25) * Math.PI * 0.5) * 0.98;
    const y = t < 0.75 ? t * height : height * 0.75 + Math.sin(((t - 0.75) / 0.25) * Math.PI * 0.5) * height * 0.25;
    pts.push(new THREE.Vector2(Math.max(r, 0.001), y));
  }
  const g = new THREE.LatheGeometry(pts, 64);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const a = Math.atan2(v.z, v.x);
    const k = Math.max(0, (v.y - height * 0.6) / (height * 0.4));
    const lobes = Math.cos(a * 4) * 0.5 + 0.5;
    v.y += k * (lobes * cusp - cusp * 0.4) - k * k * Math.max(0, 1 - Math.hypot(v.x, v.z) / radius) * cusp * 1.2;
    // slightly rectangular (bucco-lingual) cross section, like a molar
    v.z *= 0.9;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function rootGeometry(len: number, top: number, bend: number) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(bend * 0.3, -len * 0.4, 0),
    new THREE.Vector3(bend, -len * 0.85, 0),
    new THREE.Vector3(bend * 1.2, -len, 0),
  ]);
  const g = new THREE.TubeGeometry(curve, 40, 1, 24, false);
  // taper radius along the tube
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const pts = curve.getSpacedPoints(40);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const seg = Math.floor(i / 25);
    const c = pts[Math.min(seg, 40)];
    const t = Math.min(seg, 40) / 40;
    const r = top * (1 - t * 0.82);
    v.sub(c).multiplyScalar(r).add(c);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export type ToothLayer = "enamel" | "dentin" | "pulp" | "canals";

type Props = {
  exploded?: boolean;
  xray?: boolean;
  highlight?: ToothLayer | null;
  ceramic?: boolean;
  spin?: boolean;
};

export function ToothModel({ exploded = false, xray = false, highlight = null, ceramic = false, spin = false }: Props) {
  const group = useRef<THREE.Group>(null);
  const enamelRef = useRef<THREE.Group>(null);
  const geo = useMemo(
    () => ({
      enamel: crownGeometry(1.25, 1.55, 0.22),
      dentin: crownGeometry(1.02, 1.32, 0.12),
      pulp: crownGeometry(0.45, 0.85, 0.18),
      rootA: rootGeometry(2.3, 0.5, -0.35),
      rootB: rootGeometry(2.1, 0.46, 0.4),
      canalA: rootGeometry(2.2, 0.09, -0.33),
      canalB: rootGeometry(2.0, 0.085, 0.38),
    }),
    [],
  );

  useFrame((_, dt) => {
    if (spin && group.current) group.current.rotation.y += dt * 0.35;
    if (enamelRef.current) {
      const target = exploded ? 1.25 : 0;
      enamelRef.current.position.y += (target - enamelRef.current.position.y) * Math.min(1, dt * 5);
    }
  });

  const glow = (layer: ToothLayer) => (highlight === layer ? 0.35 : 0);

  return (
    <group ref={group} position={[0, 0.2, 0]}>
      <group ref={enamelRef}>
        <mesh geometry={geo.enamel} castShadow>
          <meshPhysicalMaterial
            color={ceramic ? "#f4f3f0" : "#f3efe6"}
            roughness={ceramic ? 0.12 : 0.22}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.08}
            transmission={xray ? 0.85 : 0.18}
            thickness={0.6}
            ior={1.62}
            transparent
            opacity={xray ? 0.28 : 1}
            emissive="#a9c4d6"
            emissiveIntensity={glow("enamel")}
            depthWrite={!xray}
          />
        </mesh>
      </group>
      {!ceramic && (
        <>
          <mesh geometry={geo.dentin} position={[0, 0.06, 0]}>
            <meshStandardMaterial color="#e8d8b8" roughness={0.55} emissive="#d9b48a" emissiveIntensity={glow("dentin")} transparent opacity={xray ? 0.55 : 1} />
          </mesh>
          <mesh geometry={geo.pulp} position={[0, 0.3, 0]}>
            <meshStandardMaterial color="#c9786a" roughness={0.4} emissive="#d9725f" emissiveIntensity={0.15 + glow("pulp") * 1.6} />
          </mesh>
          <mesh geometry={geo.canalA} position={[-0.3, 0.32, 0]}>
            <meshStandardMaterial color="#c9786a" emissive="#d9725f" emissiveIntensity={0.15 + glow("canals") * 1.6} />
          </mesh>
          <mesh geometry={geo.canalB} position={[0.32, 0.32, 0]}>
            <meshStandardMaterial color="#c9786a" emissive="#d9725f" emissiveIntensity={0.15 + glow("canals") * 1.6} />
          </mesh>
        </>
      )}
      <mesh geometry={geo.rootA} position={[-0.32, 0.12, 0]}>
        <meshPhysicalMaterial color={ceramic ? "#e9e8e4" : "#eadcc0"} roughness={0.35} clearcoat={0.4} transparent opacity={xray ? 0.3 : 1} depthWrite={!xray} />
      </mesh>
      <mesh geometry={geo.rootB} position={[0.34, 0.12, 0]}>
        <meshPhysicalMaterial color={ceramic ? "#e9e8e4" : "#eadcc0"} roughness={0.35} clearcoat={0.4} transparent opacity={xray ? 0.3 : 1} depthWrite={!xray} />
      </mesh>
    </group>
  );
}
