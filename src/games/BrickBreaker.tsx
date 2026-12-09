import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { Mesh, MeshStandardMaterial } from "three";
import { useScene } from "../stores/scene";

const wall = (level: number) => Array.from({ length: 28 }, (_, i) => (i < 7 + 7 * Math.min(level - 1, 2) ? 2 : 1));
const pos = (i: number) => [(i % 7 - 3) * .56, -1.7 + Math.floor(i / 7) * .34] as const;

export default function BrickBreaker({ live }: { live: boolean }) {
  const paddle = useRef<Mesh>(null), ball = useRef<Mesh>(null), bricks = useRef<(Mesh | null)[]>([]);
  const g = useRef({ x: 0, z: 1.5, vx: 1.4, vz: -2, px: 0, hp: wall(1), score: 0, lives: 3, level: 1, combo: 0, wait: 1.2, paused: false, keys: new Set<string>(), text: "" });
  const say = useScene((s) => s.say);
  useEffect(() => {
    const keys = g.current.keys;
    const down = (e: KeyboardEvent) => { const k = e.key.toLowerCase(); if (k === "p") g.current.paused = !g.current.paused; keys.add(k); };
    const up = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);
  useFrame((_, delta) => {
    const s = g.current, k = s.keys;
    const over = s.lives === 0;
    let dt = live && !s.paused && !over ? Math.min(delta, .05) : 0;
    s.px += (Number(k.has("arrowright") || k.has("d")) - Number(k.has("arrowleft") || k.has("a"))) * 4.5 * dt;
    s.px = Math.max(-1.6, Math.min(1.6, s.px));
    if (s.wait > 0) { s.wait -= dt; s.x = s.px; s.z = 1.5; dt = 0; }
    const speed = 1 + (s.level - 1) * .15;
    for (let step = 0; step < 4; step++) { // substeps stop the ball tunnelling
      const h = (dt / 4) * speed;
      s.x += s.vx * h; s.z += s.vz * h;
      if (Math.abs(s.x) > 1.9) { s.x = Math.sign(s.x) * 1.9; s.vx *= -1; }
      if (s.z < -2.1) s.vz = Math.abs(s.vz);
      if (s.vz > 0 && s.z > 1.6 && s.z < 1.8 && Math.abs(s.x - s.px) < .48) { s.vx = (s.x - s.px) * 5; s.vz = -2.4; s.combo = 0; }
      const hit = s.hp.findIndex((hp, i) => hp > 0 && Math.abs(s.x - pos(i)[0]) < .34 && Math.abs(s.z - pos(i)[1]) < .22);
      if (hit >= 0) {
        if (Math.abs(s.x - pos(hit)[0]) > .27) s.vx *= -1; else s.vz *= -1;
        s.x += s.vx * h; s.z += s.vz * h;
        s.hp[hit]--; s.score += 10 * ++s.combo;
      }
      if (s.z > 2.2) { s.lives--; s.combo = 0; s.wait = 1; s.vx = 1.4; s.vz = -2; break; }
    }
    if (s.hp.every((hp) => !hp)) { s.level++; s.hp = wall(s.level); s.wait = 1.2; s.vz = -2; }
    paddle.current!.position.x = s.px;
    ball.current!.position.set(s.x, .15, s.z);
    bricks.current.forEach((m, i) => {
      if (!m) return;
      m.visible = s.hp[i] > 0;
      (m.material as MeshStandardMaterial).emissiveIntensity = s.hp[i] > 1 ? .7 : .15;
    });
    const text = `${over ? "Game over. " : s.paused ? "Paused. " : ""}Score ${s.score}, lives ${s.lives}, level ${s.level}, combo ${s.combo}`;
    if (live && text !== s.text) { s.text = text; say(text); }
  });
  return <>
    <mesh position={[0, -.05, 0]} onPointerMove={(e) => { g.current.px = Math.max(-1.6, Math.min(1.6, e.point.x)); }}>
      <boxGeometry args={[4.2, .1, 4.6]} /><meshStandardMaterial color="#17113d" roughness={.35} metalness={.5} /></mesh>
    {[[-2.1, 0, .08, 4.6], [2.1, 0, .08, 4.6], [0, -2.3, 4.2, .08]].map(([x, z, w, d]) =>
      <mesh key={`${x}${z}`} position={[x, .12, z]}><boxGeometry args={[w, .2, d]} /><meshBasicMaterial color="#3DE0E6" /></mesh>)}
    {Array.from({ length: 28 }, (_, i) => {
      const c = ["#FF4D8D", "#FFD23F", "#3DE0E6", "#B388FF"][Math.floor(i / 7)];
      return <mesh key={i} ref={(m) => { bricks.current[i] = m; }} position={[pos(i)[0], .14, pos(i)[1]]}>
        <boxGeometry args={[.5, .22, .26]} /><meshStandardMaterial color={c} emissive={c} roughness={.25} /></mesh>;
    })}
    <mesh ref={paddle} position={[0, .15, 1.75]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[.1, .65, 6, 16]} /><meshStandardMaterial color="#F7F1E6" metalness={.7} roughness={.2} /></mesh>
    <mesh ref={ball}><sphereGeometry args={[.11, 24, 24]} /><meshStandardMaterial color="#fff" emissive="#FFD23F" emissiveIntensity={1.2} /></mesh>
  </>;
}
