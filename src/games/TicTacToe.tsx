import { useEffect, useState } from "react";
import { useOptions } from "../stores/options";
import { ai, win } from "./tttAI";
import { useScene } from "../stores/scene";
export default function TicTacToe({ live }: { live: boolean }) {
  const [b, setB] = useState<string[]>(Array(9).fill(""));
  const say = useScene((s) => s.say);
  const { vsAI, level } = useOptions();
  const line = win(b), full = b.every(Boolean);
  const mark = b.filter(Boolean).length % 2 ? "O" : "X";
  const aiTurn = vsAI && !line && !full && mark === "O";
  const put = (i: number, m: string) => setB((p) => p.map((v, j) => (j === i ? m : v)));
  useEffect(() => {
    if (!live) return;
    say(line ? (!vsAI ? `${b[line[0]]} wins` : b[line[0]] === "X" ? "You win" : "Computer wins") : full ? "Draw" : aiTurn ? "Computer is thinking" : vsAI ? "Your turn" : `${mark} to move`);
    if (!aiTurn) return;
    const t = setTimeout(() => put(ai(b, level), "O"), 450);
    return () => clearTimeout(t);
  }, [b, live]);
  return <>{b.map((v, i) => {
    const hot = line?.includes(i);
    return (
      <group key={i} position={[(i % 3 - 1) * 1.05, hot ? 0.2 : 0, (Math.floor(i / 3) - 1) * 1.05]}>
        <mesh onClick={(e) => { e.stopPropagation(); if (live && !v && !line && !aiTurn) put(i, mark); }}>
          <boxGeometry args={[0.95, 0.2, 0.95]} /><meshStandardMaterial color={hot ? "#FFD23F" : "#4B3FA0"} />
        </mesh>
        {v === "X" && [1, -1].map((d) => <mesh key={d} position={[0, 0.2, 0]} rotation={[0, d * Math.PI / 4, 0]}>
          <boxGeometry args={[0.8, 0.16, 0.16]} /><meshStandardMaterial color="#FFD23F" emissive="#FFD23F" emissiveIntensity={0.6} /></mesh>)}
        {v === "O" && <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.27, 0.09, 12, 32]} /><meshStandardMaterial color="#3DE0E6" emissive="#3DE0E6" emissiveIntensity={0.6} /></mesh>}
      </group>);
  })}</>;
}
