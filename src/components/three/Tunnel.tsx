"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { tunnelMedia, tex } from "@/content/media";
import { TOOTH_PATH } from "@/lib/toothPath";
import type { Quality } from "@/lib/motion";

export type TunnelShared = {
  progress: { current: number };
  pointer: { current: { x: number; y: number } };
  /** Angular impulse from dragging (radians / second), decays in the scene. */
  drag: { current: number };
};

const RADIUS = 4.3;
const GAP = 2.75;
const PANEL_W = 2.45; // along the tunnel (depth)
const CAM_START = 5.5;

function config(q: Quality) {
  if (q === "high") return { rings: 24, per: 15, dots: 9000 };
  if (q === "medium") return { rings: 18, per: 13, dots: 5200 };
  return { rings: 13, per: 11, dots: 2600 };
}

/* ---------------------------------------------------------------- walls */

function Walls({ progress, drag, rings, per }: TunnelShared & { rings: number; per: number }) {
  const urls = useMemo(() => tunnelMedia.map(tex), []);
  const textures = useTexture(urls);
  useMemo(() => {
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
    });
  }, [textures]);

  // Panels are batched by texture: one InstancedMesh per photo → ~20 draw calls for 300+ panels.
  const layout = useMemo(() => {
    const panelH = ((Math.PI * 2 * RADIUS) / per) * 0.86;
    const byTex: { ring: number; a: number }[][] = urls.map(() => []);
    for (let r = 0; r < rings; r++)
      for (let k = 0; k < per; k++) byTex[(r * 7 + k * 3) % urls.length].push({ ring: r, a: (k / per) * Math.PI * 2 + (r % 2) * (Math.PI / per) });
    return { panelH, byTex };
  }, [rings, per, urls]);

  const geo = useMemo(() => new THREE.PlaneGeometry(PANEL_W, layout.panelH), [layout.panelH]);
  useEffect(() => () => geo.dispose(), [geo]);

  const meshes = useRef<(THREE.InstancedMesh | null)[]>([]);
  const ringAngle = useRef<Float32Array>(new Float32Array(rings));
  const vel = useRef(0);
  const lastP = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const { camera } = useThree();

  // Per-instance tint for depth and variety (multiplies the photo).
  useEffect(() => {
    const c = new THREE.Color();
    meshes.current.forEach((m, t) => {
      if (!m) return;
      layout.byTex[t].forEach((_, i) => {
        const v = 0.62 + ((i * 37 + t * 11) % 10) / 26;
        m.setColorAt(i, c.setRGB(v, v, v * 1.02));
      });
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }, [layout]);

  useFrame((state, dt) => {
    dt = Math.min(dt, 0.05);
    const p = progress.current;
    // Signed scroll velocity: the walls follow the direction you scroll, faster when you scroll faster.
    const v = (p - lastP.current) / dt;
    lastP.current = p;
    vel.current += (THREE.MathUtils.clamp(v * 6, -3, 3) - vel.current) * 0.08;
    drag.current *= Math.pow(0.04, dt); // drag impulse decays in ~1s

    const ang = ringAngle.current;
    for (let r = 0; r < rings; r++) {
      const dir = r % 2 ? -1 : 1;
      ang[r] += dt * (dir * 0.05 + vel.current * (0.55 + (r % 3) * 0.12) + drag.current);
    }

    meshes.current.forEach((m, t) => {
      if (!m) return;
      layout.byTex[t].forEach((pnl, i) => {
        const a = pnl.a + ang[pnl.ring];
        dummy.position.set(Math.cos(a) * RADIUS, Math.sin(a) * RADIUS, -pnl.ring * GAP);
        dummy.rotation.set(0, 0, 0);
        dummy.rotateZ(a);
        dummy.rotateY(-Math.PI / 2); // face the axis
        dummy.updateMatrix();
        m.setMatrixAt(i, dummy.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
    });

    // Camera dives down the tunnel.
    const travel = (rings * GAP) * 0.5;
    const targetZ = CAM_START - p * travel;
    camera.position.z += (targetZ - camera.position.z) * 0.09;
    const px = state.pointer.x, py = state.pointer.y;
    camera.position.x += (px * 0.55 - camera.position.x) * 0.05;
    camera.position.y += (py * 0.4 - camera.position.y) * 0.05;
    camera.lookAt(px * 0.15, py * 0.1, camera.position.z - 12);
  });

  return (
    <>
      {layout.byTex.map((list, t) => (
        <instancedMesh
          key={t}
          ref={(el) => void (meshes.current[t] = el)}
          args={[geo, undefined, list.length]}
          frustumCulled={false}
        >
          <meshBasicMaterial map={textures[t]} side={THREE.DoubleSide} toneMapped={false} />
        </instancedMesh>
      ))}
    </>
  );
}

/* ---------------------------------------------------------- centre mark */

const markVert = /* glsl */ `
  uniform float uForm; uniform float uTime; uniform float uSize; uniform vec2 uMouse; uniform float uHover;
  attribute vec3 aScatter; attribute vec3 aShape; attribute float aRand;
  varying float vA;
  void main(){
    vec3 drift = vec3(sin(uTime*.5+aRand*40.), cos(uTime*.4+aRand*30.), sin(uTime*.3+aRand*20.)) * .06;
    vec3 p = mix(aScatter, aShape + drift, smoothstep(0., 1., clamp(uForm*1.25 - aRand*.25, 0., 1.)));
    vec2 d = p.xy - uMouse; float dist = length(d);
    p.xy += normalize(d + 1e-4) * smoothstep(1.1, 0., dist) * .8 * uHover;
    p.z += smoothstep(1.1, 0., dist) * uHover * (aRand - .5) * 1.2;
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (.55 + aRand * .8) / -mv.z;
    vA = smoothstep(0., .35, uForm);
  }`;
const markFrag = /* glsl */ `
  varying float vA;
  void main(){
    vec2 c = gl_PointCoord - .5; float r = length(c);
    if (r > .5) discard;
    float shade = .72 + .28 * (1. - smoothstep(0., .5, length(c - vec2(-.15,-.15))));
    gl_FragColor = vec4(vec3(.95,.94,.92) * shade, smoothstep(.5, .3, r) * vA);
  }`;

function Mark({ progress, pointer, drag, rings, dots }: TunnelShared & { rings: number; dots: number }) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { camera, size } = useThree();
  const markZ = CAM_START - rings * GAP * 0.5 - 6;

  const geo = useMemo(() => {
    const W = 400, H = 400;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff";
    g.translate(W / 2 - 130 * 0.95, H / 2 - 190 * 0.95);
    g.scale(0.95, 0.95);
    g.fill(new Path2D(TOOTH_PATH));
    const d = g.getImageData(0, 0, W, H).data;
    const pts: [number, number][] = [];
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 120) pts.push([x, y]);
    const k = 3.6 / W;
    const shape = new Float32Array(dots * 3), scatter = new Float32Array(dots * 3), rand = new Float32Array(dots);
    for (let i = 0; i < dots; i++) {
      const s = pts[Math.floor(Math.random() * pts.length)];
      const x = (s[0] - W / 2) * k, y = -(s[1] - H / 2) * k;
      shape.set([x, y, (Math.random() - 0.5) * 0.35 * Math.cos(x * 1.3)], i * 3);
      const th = Math.random() * Math.PI * 2, rr = 1.5 + Math.random() * 3;
      scatter.set([Math.cos(th) * rr, Math.sin(th) * rr, (Math.random() - 0.5) * 6], i * 3);
      rand[i] = Math.random();
    }
    const b = new THREE.BufferGeometry();
    b.setAttribute("position", new THREE.BufferAttribute(shape, 3));
    b.setAttribute("aShape", new THREE.BufferAttribute(shape, 3));
    b.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
    b.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
    b.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);
    return b;
  }, [dots]);
  useEffect(() => () => geo.dispose(), [geo]);

  const uniforms = useMemo(
    () => ({ uForm: { value: 0 }, uTime: { value: 0 }, uSize: { value: 30 }, uMouse: { value: new THREE.Vector2(9, 9) }, uHover: { value: 0 } }),
    [],
  );
  const spinY = useRef(0);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), -markZ), [markZ]);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);

  useFrame((_, dt) => {
    const u = mat.current?.uniforms;
    if (!u || !group.current) return;
    const p = progress.current;
    u.uTime.value += dt;
    u.uForm.value += (THREE.MathUtils.smoothstep(p, 0.42, 0.86) - u.uForm.value) * 0.07;
    u.uSize.value = 30 * Math.min(window.devicePixelRatio, 1.75) * (size.width < 700 ? 0.8 : 1);
    // Pointer → mark-plane coordinates for the hover scatter.
    ndc.set(pointer.current.x, pointer.current.y);
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(plane, hit)) {
      group.current.worldToLocal(hit);
      u.uMouse.value.lerp(new THREE.Vector2(hit.x, hit.y), 0.2);
    }
    u.uHover.value += ((u.uForm.value > 0.6 ? 1 : 0) - u.uHover.value) * 0.05;
    spinY.current += drag.current * dt * 0.8;
    spinY.current *= 0.97;
    group.current.rotation.y = Math.sin(u.uTime.value * 0.6) * 0.3 + spinY.current;
    if (ring.current) {
      const m = ring.current.material as THREE.MeshBasicMaterial;
      m.opacity = THREE.MathUtils.smoothstep(p, 0.5, 0.8) * 0.9;
    }
  });

  return (
    <group position={[0, 0, markZ]}>
      <mesh ref={ring}>
        <ringGeometry args={[2.3, 2.33, 180]} />
        <meshBasicMaterial color="#f2f0eb" transparent opacity={0} toneMapped={false} />
      </mesh>
      <group ref={group}>
        <points geometry={geo}>
          <shaderMaterial
            ref={mat}
            vertexShader={markVert}
            fragmentShader={markFrag}
            uniforms={uniforms}
            transparent
            depthWrite={false}
          />
        </points>
      </group>
    </group>
  );
}

export default function Tunnel({ progress, pointer, drag, quality, active }: TunnelShared & { quality: Quality; active: boolean }) {
  const { rings, per, dots } = config(quality);
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={quality === "high" ? [1, 1.75] : [1, 1.25]}
      camera={{ position: [0, 0, CAM_START], fov: 70, near: 0.1, far: 90 }}
      gl={{ antialias: quality === "high", powerPreference: "high-performance", alpha: false }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor("#050607");
        scene.fog = new THREE.Fog("#050607", 9, 34);
      }}
      aria-hidden="true"
    >
      <Walls progress={progress} pointer={pointer} drag={drag} rings={rings} per={per} />
      <Mark progress={progress} pointer={pointer} drag={drag} rings={rings} dots={dots} />
    </Canvas>
  );
}
