"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { TOOTH_PATH } from "@/lib/toothPath";
import type { Quality } from "@/lib/motion";

type Shared = { progress: { current: number }; pointer: { current: { x: number; y: number } } };

const W = 1000;
const H = 600;

/** Rasterise a shape on an offscreen canvas and return filled pixel coordinates. */
function sample(draw: (g: CanvasRenderingContext2D) => void, step: number) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  draw(g);
  const d = g.getImageData(0, 0, W, H).data;
  const pts: [number, number][] = [];
  for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 120) pts.push([x, y]);
  return pts;
}

const vert = /* glsl */ `
  uniform float uP; uniform float uTime; uniform float uSize; uniform vec2 uMouse;
  attribute vec3 aScatter; attribute vec3 aTooth; attribute vec3 aBrand; attribute float aRand;
  varying float vRand; varying float vAlpha;
  mat2 rot(float a){ float s=sin(a), c=cos(a); return mat2(c,-s,s,c); }
  void main(){
    float t1 = smoothstep(0.08, 0.46, uP);
    float t2 = smoothstep(0.56, 0.9, uP);
    vec3 drift = vec3(sin(uTime*.3+aRand*40.), cos(uTime*.25+aRand*30.), sin(uTime*.2+aRand*20.)) * .35;
    vec3 tooth = aTooth; tooth.xz = rot(sin(uTime*.35)*.55) * tooth.xz;
    vec3 p = mix(aScatter + drift, tooth, t1);
    p = mix(p, aBrand + drift*.04, t2);
    vec2 d = p.xy - uMouse; float dist = length(d);
    p.xy += normalize(d + 1e-4) * smoothstep(1.4, 0.0, dist) * .55;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.6 + aRand) / -mv.z;
    vRand = aRand; vAlpha = mix(.45, .95, t1);
  }`;
const frag = /* glsl */ `
  varying float vRand; varying float vAlpha;
  void main(){
    float r = length(gl_PointCoord - .5);
    if (r > .5) discard;
    float a = smoothstep(.5, .0, r) * vAlpha;
    vec3 col = mix(vec3(.95,.94,.92), vec3(.66,.77,.84), step(.82, vRand));
    gl_FragColor = vec4(col, a);
  }`;

function Points({ progress, pointer, count }: Shared & { count: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { viewport, size } = useThree();

  const geo = useMemo(() => {
    const tooth = sample((g) => {
      g.translate(W / 2 - 143, H / 2 - 209);
      g.scale(1.1, 1.1);
      g.fill(new Path2D(TOOTH_PATH));
    }, 3);
    const brand = sample((g) => {
      g.textAlign = "center";
      g.font = `italic 230px ${getComputedStyle(document.body).getPropertyValue("--font-instrument") || "serif"}, Georgia, serif`;
      g.fillText("Endo", W / 2, 330);
      g.font = "500 44px Arial, sans-serif";
      g.fillText("D E N T A L   C L I N I C", W / 2, 430);
    }, 2);
    const scatter = new Float32Array(count * 3);
    const aTooth = new Float32Array(count * 3);
    const aBrand = new Float32Array(count * 3);
    const rand = new Float32Array(count);
    const k = 9 / W; // 1000px canvas → ~9 world units wide
    for (let i = 0; i < count; i++) {
      const th = Math.random() * Math.PI * 2, r = 4 + Math.random() * 9;
      scatter.set([Math.cos(th) * r, Math.sin(th) * r * 0.6, (Math.random() - 0.5) * 8], i * 3);
      const t = tooth[Math.floor(Math.random() * tooth.length)];
      // Give the silhouette volume: depth falls off toward the outline.
      const cx = (t[0] - W / 2) * k, cy = -(t[1] - H / 2) * k;
      aTooth.set([cx, cy, (Math.random() - 0.5) * 1.1 * Math.cos(cx * 0.9)], i * 3);
      const b = brand[Math.floor(Math.random() * brand.length)];
      aBrand.set([(b[0] - W / 2) * k, -(b[1] - H / 2) * k, (Math.random() - 0.5) * 0.08], i * 3);
      rand[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(scatter, 3));
    g.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
    g.setAttribute("aTooth", new THREE.BufferAttribute(aTooth, 3));
    g.setAttribute("aBrand", new THREE.BufferAttribute(aBrand, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20);
    return g;
  }, [count]);

  useEffect(() => () => geo.dispose(), [geo]);

  const uniforms = useMemo(
    () => ({ uP: { value: 0 }, uTime: { value: 0 }, uSize: { value: 26 }, uMouse: { value: new THREE.Vector2(99, 99) } }),
    [],
  );

  useFrame((_, dt) => {
    if (!mat.current) return;
    const u = mat.current.uniforms;
    u.uTime.value += dt;
    u.uP.value += (progress.current - u.uP.value) * 0.08;
    u.uSize.value = 26 * Math.min(window.devicePixelRatio, 1.75) * (size.width < 700 ? 0.7 : 1);
    const target = new THREE.Vector2((pointer.current.x * viewport.width) / 2, (pointer.current.y * viewport.height) / 2);
    u.uMouse.value.lerp(target, 0.15);
  });

  return (
    <points geometry={geo}>
      <shaderMaterial
        ref={mat}
        vertexShader={vert}
        fragmentShader={frag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function ParticleBrand({ progress, pointer, quality, active }: Shared & { quality: Quality; active: boolean }) {
  const count = quality === "high" ? 42000 : quality === "medium" ? 16000 : 6000;
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, quality === "high" ? 1.75 : 1.25]}
      camera={{ position: [0, 0, 7.5], fov: 55 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <Points progress={progress} pointer={pointer} count={count} />
    </Canvas>
  );
}
