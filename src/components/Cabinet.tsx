import { ContactShadows, Html, RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import { CanvasTexture, CurvePath, ExtrudeGeometry, LineCurve3, Shape, TubeGeometry, Vector3, type Group, type Mesh, type MeshStandardMaterial } from "three";
import { site } from "../content/site";
import { press, stick } from "../lib/arcade";
import { cab, usePower } from "../stores/scene";
import { Screen } from "./arcade/Screens";
import CabinetModel from "./CabinetModel";

// Side profile as [z, y]. The screen sits on the incline between (.5, 2.4) and (.28, 3.9), above the control panel.
const SIDE = [[-.8,0],[.7,0],[.7,1.45],[1.05,1.6],[1.05,1.75],[.55,1.9],[.5,2.4],[.28,3.9],[.65,4.05],[.65,4.55],[-.8,4.55]];
const TILT = Math.atan(.22 / 1.5);
const dark = <meshStandardMaterial color="#1d2023" metalness={.5} roughness={.4} />;

function Btn({ x, color, id }: { x: number; color: string; id: number }) {
  const ref = useRef<Mesh>(null), mat = useRef<MeshStandardMaterial>(null), s = useRef({ hover: false, down: false });
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-25 * Math.min(dt, .05));
    ref.current!.position.y += ((s.current.down ? .055 : .1) - ref.current!.position.y) * k;
    const t = s.current.down ? 1.6 : s.current.hover ? 1 : .2 + cab.glow * .3;
    mat.current!.emissiveIntensity += (t - mat.current!.emissiveIntensity) * k;
  });
  return (
    <mesh ref={ref} position={[x, .1, 0]}
      onPointerOver={(e) => { e.stopPropagation(); s.current.hover = true; document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { s.current.hover = s.current.down = false; document.body.style.cursor = ""; }}
      onPointerDown={(e) => { e.stopPropagation(); s.current.down = true; }}
      onPointerUp={(e) => { e.stopPropagation(); if (s.current.down) { s.current.down = false; press(id); } }}>
      <cylinderGeometry args={[.1, .11, .08, 32]} />
      <meshStandardMaterial ref={mat} color={color} emissive={color} roughness={.4} />
    </mesh>
  );
}

export default function Cabinet() {
  const group = useRef<Group>(null), stickRef = useRef<Group>(null), lever = useRef<Group>(null);
  const led = useRef<MeshStandardMaterial>(null), sign = useRef<MeshStandardMaterial>(null), glass = useRef<MeshStandardMaterial>(null);
  const on = usePower((s) => s.on);
  const [side, strip, marquee, plate] = useMemo(() => {
    const shape = new Shape();
    SIDE.forEach(([z, y], i) => (i ? shape.lineTo(z, y) : shape.moveTo(z, y)));
    const body = new ExtrudeGeometry(shape, { depth: .08, bevelSize: .025, bevelThickness: .025 }).translate(0, 0, -.04).rotateY(-Math.PI / 2);
    const path = new CurvePath<Vector3>();
    SIDE.slice(1, 10).forEach(([z, y], i) => path.add(new LineCurve3(new Vector3(0, y, z), new Vector3(0, SIDE[i + 2][1], SIDE[i + 2][0]))));
    const text = (w: number, h: number, bg: string, draw: (x: CanvasRenderingContext2D) => void) => {
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const x = c.getContext("2d")!; x.fillStyle = bg; x.fillRect(0, 0, w, h); x.textAlign = "center"; x.textBaseline = "middle"; draw(x);
      return new CanvasTexture(c);
    };
    return [body, new TubeGeometry(path, 200, .02, 8),
      text(1024, 224, "#C65B42", (x) => { x.fillStyle = "#EAE5DA"; x.font = "900 110px Tahoma, 'Segoe UI', sans-serif"; x.fillText(site.name, 512, 112, 940); }),
      text(1024, 256, "#25282b", (x) => { x.fillStyle = "#EAE5DA"; x.font = "700 46px Tahoma, 'Segoe UI', sans-serif"; ["بازی‌ها", "پروژه‌ها", "تماس", "خانه"].forEach((l, i) => x.fillText(l, 128 + i * 256, 128, 230)); })];
  }, []);
  useFrame(({ clock }, dt) => {
    const g = group.current!, o = cab.out, t = clock.elapsedTime;
    g.rotation.y = cab.rot + Math.sin(t * .5) * .025 + o * 1.2;
    g.position.set(o * 3, Math.sin(t) * .025 + o, -o * 9);
    const glow = cab.glow * (.92 + Math.sin(t * 2) * .08);
    led.current!.emissiveIntensity = glow * 1.4; sign.current!.emissiveIntensity = glow; glass.current!.emissiveIntensity = glow * .25;
    cab.nudge *= Math.exp(-6 * dt);
    lever.current!.rotation.z = -cab.nudge * .35;
  });
  const model = !!site.cabinetModel;
  return <>
    <group ref={group}>
      {model && <Suspense fallback={null}><CabinetModel /></Suspense>}
      <group visible={!model}>
        {[-1.1, 1.1].map((x) => <group key={x} position={[x, 0, 0]}>
          <mesh geometry={side}><meshStandardMaterial color="#303438" metalness={.55} roughness={.45} /></mesh>
          <mesh geometry={strip} position={[Math.sign(x) * .07, 0, 0]}><meshStandardMaterial ref={x > 0 ? led : undefined} color="#D9A441" emissive="#D9A441" /></mesh>
        </group>)}
        <mesh position={[0, 2.275, -.45]}><boxGeometry args={[2.15, 4.55, .65]} />{dark}</mesh>
        <mesh position={[0, .75, .6]}><boxGeometry args={[2.15, 1.5, .12]} />{dark}</mesh>
        <mesh position={[0, .8, .67]}><boxGeometry args={[.8, .75, .03]} /><meshStandardMaterial color="#8a8d90" metalness={.9} roughness={.35} /></mesh>
        {[-.17, .17].map((x) => <mesh key={x} position={[x, .9, .7]}><boxGeometry args={[.05, .22, .02]} /><meshBasicMaterial color="#D9A441" /></mesh>)}
        {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[(i - 3) * .12 - .65, 1.2, .67]}><boxGeometry args={[.04, .16, .02]} /><meshStandardMaterial color="#000" /></mesh>)}
        <group position={[0, 1.72, .76]} rotation={[.14, 0, 0]}>
          <RoundedBox args={[2.15, .14, .6]} radius={.05}>{dark}</RoundedBox>
          <mesh position={[.42, .075, .2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.12, .28]} /><meshBasicMaterial map={plate} /></mesh>
          <group ref={stickRef} position={[-.7, .07, 0]}>
            <group ref={lever}>
              <mesh position={[0, .1, 0]}><cylinderGeometry args={[.025, .025, .2]} /><meshStandardMaterial color="#bbb" metalness={1} roughness={.25} /></mesh>
              <mesh position={[0, .24, 0]} onPointerOver={() => { document.body.style.cursor = "pointer"; }} onPointerOut={() => { document.body.style.cursor = ""; }}
                onPointerDown={(e) => { e.stopPropagation(); const w = new Vector3(); stickRef.current!.getWorldPosition(w); stick(e.point.x < w.x ? -1 : 1); }}>
                <sphereGeometry args={[.09, 24, 24]} /><meshStandardMaterial color="#C65B42" roughness={.5} /></mesh>
            </group>
          </group>
          {[["#D9A441", 0], ["#777D61", .28], ["#C65B42", .56], ["#EAE5DA", .84]].map(([c, x], i) => <Btn key={i} id={i} x={x as number - .0} color={c as string} />)}
        </group>
        <mesh position={[0, 3.15, .34]} rotation={[-TILT, 0, 0]}><boxGeometry args={[2.14, 1.6, .06]} /><meshStandardMaterial ref={glass} color="#050505" roughness={.12} metalness={.4} emissive="#D9A441" /></mesh>
        <mesh position={[0, 4.3, .66]}><planeGeometry args={[2.1, .44]} /><meshStandardMaterial ref={sign} map={marquee} emissiveMap={marquee} emissive="#fff" /></mesh>
        <mesh position={[0, 4.3, .2]}><boxGeometry args={[2.15, .5, .88]} />{dark}</mesh>
      </group>
      {on && <Html transform position={[0, 3.15, .38]} rotation={[-TILT, 0, 0]} distanceFactor={1.6} zIndexRange={[5, 0]}><Screen /></Html>}
    </group>
    <ContactShadows position={[0, 0, 0]} scale={9} blur={2.5} opacity={.7} far={3} />
  </>;
}
