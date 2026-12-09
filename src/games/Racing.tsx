import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import { Box3 } from "three";
import type { Group } from "three";
import { steer, useScene } from "../stores/scene";
const X = [-0.9, 0, 0.9];
const FOES = ["sedan", "van", "truck", "firetruck", "suv"];
const url = (n: string) => `/models/cars/${n}.glb`;
[...FOES, "race"].forEach((n) => useGLTF.preload(url(n)));
const SCALE = .42;
function Car({ name }: { name: string }) {
  const { scene } = useGLTF(url(name));
  const model = useMemo(() => scene.clone(true), [scene]);
  const wheels = useMemo(() => model.children.flatMap(function all(o): typeof model.children { return o.name.startsWith("wheel") ? [o] : o.children.flatMap(all); }), [model]);
  useFrame((_, dt) => wheels.forEach((w) => { w.rotation.x += Math.min(dt, .05) * 12; }));
  return <primitive object={model} scale={SCALE} />;
}
export default function Racing({ live }: { live: boolean }) {
  const car = useRef<Group>(null), foes = useRef<(Group | null)[]>([]), marks = useRef<(Group | null)[]>([]);
  const state = useRef({ t: 0, over: false, z: [-3, -6, -9, -12, -15], lane: [0, 2, 1, 0, 2], len: [] as number[], shown: -1 });
  const say = useScene((s) => s.say);
  useEffect(() => {
    if (!live) return;
    steer.lane = 1;
    const key = (e: KeyboardEvent) => { if (e.key === "ArrowLeft") steer.move(-1); if (e.key === "ArrowRight") steer.move(1); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [live]);
  useFrame((_, delta) => {
    const s = state.current, dt = Math.min(delta, .05), c = car.current!;
    const gap = X[live ? steer.lane : 1] - c.position.x;
    c.position.x += gap * Math.min(1, dt * 12);
    c.rotation.y = Math.PI - gap * .25;
    const run = live && !s.over;
    const speed = run ? 3.5 + s.t * .15 : 0;
    if (run) s.t += dt;
    s.z.forEach((_, i) => {
      s.z[i] += speed * dt;
      if (s.z[i] > 3.5) { s.z[i] -= 15; s.lane[i] = Math.floor(Math.random() * 3); }
      const f = foes.current[i]!;
      f.position.set(X[s.lane[i]], 0, s.z[i]); f.visible = live && s.z[i] > -5.5;
      if (!s.len[i]) { const b = new Box3().setFromObject(f); s.len[i] = b.max.z - b.min.z; }
      if (run && Math.abs(s.z[i] - 1.4) < (s.len[i] + 1) * .46 && Math.abs(X[s.lane[i]] - c.position.x) < .55) s.over = true;
    });
    marks.current.forEach((m) => { if (m) { m.position.z += speed * dt; if (m.position.z > 2.5) m.position.z -= 5.4; } });
    const score = Math.floor(s.t * 10);
    if (live && (score !== s.shown || s.over)) {
      s.shown = score;
      let best = score;
      try { best = Math.max(score, Number(localStorage.getItem("best") || 0)); localStorage.setItem("best", String(best)); } catch {}
      say(`${s.over ? "تصادف! " : ""}امتیاز ${score}، بهترین ${best}`);
    }
  });
  return <>
    <mesh position={[0, -.05, -1.5]}><boxGeometry args={[3, .1, 9]} /><meshStandardMaterial color="#251E58" /></mesh>
    {[-1.55, 1.55].map((x) => <mesh key={x} position={[x, .12, 0]}><boxGeometry args={[.1, .16, 5.4]} /><meshBasicMaterial color="#3DE0E6" /></mesh>)}
    {[0, 1, 2, 3].map((i) => <group key={i} ref={(g) => { marks.current[i] = g; }} position={[0, .07, -2.7 + i * 1.35]}>
      {[-.45, .45].map((x) => <mesh key={x} position={[x, 0, 0]}><boxGeometry args={[.06, .01, .6]} /><meshBasicMaterial color="#F4F2FF" /></mesh>)}</group>)}
    <group ref={car} position={[0, 0, 1.4]}><Car name="race" /></group>
    {FOES.map((n, i) => <group key={n} ref={(g) => { foes.current[i] = g; }}><Car name={n} /></group>)}
  </>;
}
