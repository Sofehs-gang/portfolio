import { useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { Chess as Engine, type Square } from "chess.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { ExtrudeGeometry, Shape, Vector2, type Group } from "three";
import { useOptions } from "../stores/options";
import { useScene } from "../stores/scene";

const S = .52;
const at = (sq: string): [number, number, number] => [(sq.charCodeAt(0) - 100.5) * S, .1, (4.5 - Number(sq[1])) * S];
const lathe = (pts: number[][]) => pts.map(([r, y]) => new Vector2(r, y));
const BASE = [[0,0],[.19,0],[.19,.05],[.14,.08],[.15,.11]];
const BODY: Record<string, number[][]> = {
  p: [...BASE,[.07,.24],[.11,.27],[.05,.29],[.1,.35],[.08,.42],[0,.45]],
  r: [...BASE,[.11,.34],[.16,.37],[.16,.48],[.1,.48],[0,.44]],
  n: [...BASE,[0,.13]],
  b: [...BASE,[.06,.38],[.12,.41],[.06,.43],[.11,.52],[.03,.64],[.04,.67],[0,.69]],
  q: [...BASE,[.06,.48],[.12,.51],[.07,.54],[.15,.68],[.06,.66],[.05,.73],[0,.76]],
  k: [...BASE,[.07,.52],[.13,.55],[.08,.58],[.12,.7],[0,.73]],
};
const horse = new Shape([[-.13,0],[.12,0],[.09,.16],[.02,.2],[.17,.2],[.18,.28],[.04,.4],[0,.47],[-.05,.39],[-.13,.28]].map(([x,y]) => new Vector2(x,y)));
const HEAD = new ExtrudeGeometry(horse, { depth: .1, bevelSize: .02, bevelThickness: .02 }).translate(0, .1, -.05);

function Piece({ type, color, sq, from }: { type: string; color: string; sq: string; from?: string }) {
  const ref = useRef<Group>(null);
  const points = useMemo(() => lathe(BODY[type]), [type]);
  const start = useMemo(() => at(from ?? sq), []);
  useFrame((_, dt) => {
    const p = ref.current!.position, [x, , z] = at(sq), k = 1 - Math.exp(-12 * Math.min(dt, .05));
    p.x += (x - p.x) * k; p.z += (z - p.z) * k;
    p.y = .1 + Math.min(.35, Math.hypot(x - p.x, z - p.z) * .4);
  });
  const mat = <meshStandardMaterial color={color === "w" ? "#F3E9D2" : "#B52D68"} metalness={.35} roughness={.28} />;
  return <group ref={ref} position={start}>
    <mesh><latheGeometry args={[points, 24]} />{mat}</mesh>
    {type === "n" && <mesh geometry={HEAD} rotation={[0, color === "w" ? Math.PI/2 : -Math.PI/2, 0]}>{mat}</mesh>}
    {type === "k" && [[.05,.18],[.15,.05]].map(([w,h]) => <mesh key={w} position={[0,.81,0]}><boxGeometry args={[w,h,.05]} />{mat}</mesh>)}
  </group>;
}

export default function Chess({ live }: { live: boolean }) {
  const [game] = useState(() => new Engine());
  const [fen, setFen] = useState(game.fen());
  const [sel, setSel] = useState("");
  const { level, vsAI, side, undo, choice, promo } = useOptions();
  const say = useScene((s) => s.say);
  const worker = useRef<Worker | null>(null);
  const undone = useRef(undo);
  const history = game.history({ verbose: true });
  const last = history.at(-1);
  const aiTurn = vsAI && game.turn() !== side;
  const legal = sel ? game.moves({ square: sel as Square, verbose: true }) : [];

  const move = (m: string | { from: string; to: string; promotion?: string }) => {
    game.move(m); setSel(""); setFen(game.fen());
  };
  useEffect(() => {
    if (!live) return;
    useOptions.setState({ promo: null, choice: "" });
    worker.current = new Worker(new URL("./chess.worker.ts", import.meta.url));
    worker.current.onmessage = (e) => { if (e.data.fen === game.fen()) move(e.data.move); };
    return () => worker.current?.terminate();
  }, [live]);
  useEffect(() => {
    if (!live) return;
    const who = game.turn() === "w" ? "White" : "Pink";
    say(game.isCheckmate() ? `Checkmate. ${who === "White" ? "Pink" : "White"} wins`
      : game.isStalemate() ? "Draw by stalemate" : game.isThreefoldRepetition() ? "Draw by repetition"
      : game.isInsufficientMaterial() ? "Draw: not enough material" : game.isDraw() ? "Draw by fifty-move rule"
      : `${who} to move${game.inCheck() ? ", in check" : ""}`);
    useOptions.setState({
      log: game.history().map((m, i) => (i % 2 ? m : `${i / 2 + 1}. ${m}`)).join(" "),
      taken: history.flatMap((m) => m.captured ? [(m.color === "w" ? "♟♞♝♜♛" : "♙♘♗♖♕")["pnbrq".indexOf(m.captured)]] : []).join(""),
    });
    if (aiTurn && !game.isGameOver()) worker.current?.postMessage({ fen, level });
  }, [fen, live]);
  useEffect(() => {
    if (!live || undo === undone.current) return;
    undone.current = undo;
    game.undo();
    if (vsAI && game.turn() !== side) game.undo();
    setSel(""); useOptions.setState({ promo: null }); setFen(game.fen());
    // If only the computer's opening move was undone, ask it again.
    if (vsAI && game.turn() !== side) worker.current?.postMessage({ fen: game.fen(), level });
  }, [undo]);
  useEffect(() => {
    if (live && choice && promo) { move({ ...promo, promotion: choice }); useOptions.setState({ promo: null, choice: "" }); }
  }, [choice]);

  const click = (sq: string) => {
    if (!live || aiTurn || promo || game.isGameOver()) return;
    const m = legal.find((l) => l.to === sq);
    if (!m) return setSel(game.get(sq as Square)?.color === game.turn() ? sq : "");
    if (m.promotion) useOptions.setState({ promo: { from: m.from, to: m.to } });
    else move({ from: m.from, to: m.to });
  };
  return <group rotation={[0, side === "b" ? Math.PI : 0, 0]}>
    <mesh position={[0, -.05, 0]}><boxGeometry args={[8*S + .3, .18, 8*S + .3]} /><meshStandardMaterial color="#8A6A2F" metalness={.8} roughness={.3} /></mesh>
    {Array.from({ length: 64 }, (_, i) => {
      const sq = "abcdefgh"[i % 8] + (Math.floor(i / 8) + 1), piece = game.get(sq as Square);
      const target = legal.some((l) => l.to === sq);
      const check = game.inCheck() && piece?.type === "k" && piece.color === game.turn();
      const color = check ? "#FF3B30" : sq === sel ? "#FFD23F" : target ? (piece ? "#FF8A3D" : "#3DE0E6")
        : last && (last.from === sq || last.to === sq) ? "#9C8F3F" : (i % 8 + Math.floor(i / 8)) % 2 ? "#C9C2E8" : "#3A3170";
      return <group key={sq} onClick={(e) => { e.stopPropagation(); if (e.delta < 6) click(sq); }}>
        <mesh position={[at(sq)[0], .05, at(sq)[2]]}><boxGeometry args={[S, .1, S]} /><meshStandardMaterial color={color} roughness={.4} /></mesh>
        {piece && <Piece key={piece.type + piece.color} type={piece.type} color={piece.color} sq={sq} from={last?.to === sq ? last.from : undefined} />}
      </group>;
    })}
    <ContactShadows position={[0, .105, 0]} scale={4.4} opacity={.5} blur={1.5} far={1} />
  </group>;
}
