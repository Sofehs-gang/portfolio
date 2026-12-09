"use client";
import { useOptions } from "../stores/options";
import { useScene } from "../stores/scene";

export default function GameOptions({ game }: { game: number }) {
  const o = useOptions();
  const set = (v: Partial<typeof o>) => { useOptions.setState(v); useScene.getState().restart(); };
  if (game !== 1) return null;
  return (
    <div className="row" style={{ width: "100%" }}>
      <button className="btn" onClick={() => set({ vsAI: !o.vsAI })}>{o.vsAI ? "Versus computer" : "Two players"}</button>
      {o.vsAI && <button className="btn" onClick={() => set({ level: (o.level + 1) % 3 })}>{["Easy", "Normal", "Hard"][o.level]}</button>}
      {game === 1 && <>
        {o.vsAI && <button className="btn" onClick={() => set({ side: o.side === "w" ? "b" : "w" })}>Play as {o.side === "w" ? "white" : "pink"}</button>}
        <button className="btn" onClick={() => useOptions.setState({ undo: o.undo + 1 })}>Undo</button>
        {o.promo && [["q","Queen"],["r","Rook"],["b","Bishop"],["n","Knight"]].map(([k, name]) =>
          <button key={k} className="btn solid" onClick={() => useOptions.setState({ choice: k })}>{name}</button>)}
        <p className="muted" style={{ width: "100%", maxHeight: "3rem", overflowY: "auto" }}>{o.taken} {o.log}</p>
      </>}
    </div>
  );
}
