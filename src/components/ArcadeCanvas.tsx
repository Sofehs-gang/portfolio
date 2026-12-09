"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense, useLayoutEffect, useRef } from "react";
import { Vector3, type DirectionalLight } from "three";
import { GAMES } from "../games/registry";
import { cab, selected, useScene } from "../stores/scene";
import Cabinet from "./Cabinet";

function Orbit({ game }: { game: number }) {
  const camera = useThree((s) => s.camera);
  const k = useThree((s) => Math.max(1, .9 / (s.size.width / s.size.height)));
  useLayoutEffect(() => { camera.position.set(0, (game ? 5.4 : 5) * k, (game ? 4.6 : 10) * k); }, [camera, game, k]);
  return <OrbitControls enablePan={false} minDistance={4} maxDistance={18 * k} maxPolarAngle={1.35} target={[0, game ? 0 : .3, 0]} />;
}
// One camera driver: the scroll timeline writes into `cab`, this follows it. Nothing else moves the camera.
function Rig() {
  const look = useRef(new Vector3(0, 2.3, .3)), goal = useRef(new Vector3()), aim = useRef(new Vector3());
  useFrame(({ camera, size }, dt) => {
    const { playing, index } = useScene.getState();
    if (playing && selected(index) < 2) return;
    const k = Math.max(1, .6 / (size.width / size.height));
    if (playing) { goal.current.set(0, 5.4 * k, 4.6 * k); aim.current.set(0, 0, 0); }
    else { goal.current.set(cab.cx, cab.cy, cab.cz * k); aim.current.set(cab.tx, cab.ty, .3); }
    const t = 1 - Math.exp(-10 * Math.min(dt, .05));
    camera.position.lerp(goal.current, t); look.current.lerp(aim.current, t); camera.lookAt(look.current);
  });
  return null;
}
function Lights() {
  const key = useRef<DirectionalLight>(null);
  useFrame(() => { key.current!.intensity = .6 + cab.light * 1.8; });
  return <>
    <ambientLight intensity={.5} />
    <directionalLight ref={key} position={[3, 7, 6]} />
    <pointLight position={[-3, 3, 3]} color="#D9A441" intensity={6} />
  </>;
}
function Room() {
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.02, 0]}><circleGeometry args={[30, 48]} /><meshStandardMaterial color="#202326" roughness={.85} /></mesh>
    <mesh position={[0, 5, -7]}><planeGeometry args={[40, 14]} /><meshStandardMaterial color="#1a1c1e" roughness={1} /></mesh>
    {[-9, -4.5, 4.5, 9].map((x) => <mesh key={x} position={[x, 3.4, -6.9]}><boxGeometry args={[.08, 3.2, .05]} /><meshBasicMaterial color="#D9A441" /></mesh>)}
  </>;
}
export default function ArcadeCanvas({ active }: { active: boolean }) {
  const { index, playing, round } = useScene();
  const Game = GAMES[selected(index)];
  return (
    <Canvas frameloop={active ? "always" : "never"} dpr={[1, 1.5]} camera={{ position: [3.2, 2.7, 10], fov: 40 }} style={{ touchAction: playing ? "none" : "pan-y" }}>
      <color attach="background" args={["#151719"]} />
      <Lights />
      {playing && selected(index) < 2 && <Orbit game={selected(index)} />}
      {playing ? <Suspense fallback={null}><Game key={round} live /></Suspense> : <><Room /><Cabinet /></>}
      <Rig />
    </Canvas>
  );
}
