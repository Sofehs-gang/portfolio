"use client";
import { useOptions } from "../stores/options";
import { useScene } from "../stores/scene";

export default function GameOptions({ game }: { game: number }) {
  const o = useOptions();
  const set = (v: Partial<typeof o>) => { useOptions.setState(v); useScene.getState().restart(); };
  if (game !== 1) return null;
  return (
    <div className="row" style={{ width: "100%", justifyContent: "center" }}>
      <button className="btn" onClick={() => set({ vsAI: !o.vsAI })}>{o.vsAI ? "بازی با کامپیوتر" : "دو نفره"}</button>
      {o.vsAI && <button className="btn" onClick={() => set({ level: (o.level + 1) % 3 })}>{["آسان", "متوسط", "سخت"][o.level]}</button>}
      {o.vsAI && <button className="btn" onClick={() => set({ side: o.side === "w" ? "b" : "w" })}>بازی با مهره‌ی {o.side === "w" ? "سفید" : "صورتی"}</button>}
      <button className="btn" onClick={() => useOptions.setState({ undo: o.undo + 1 })}>بازگشت حرکت</button>
      {o.promo && [["q", "وزیر"], ["r", "رخ"], ["b", "فیل"], ["n", "اسب"]].map(([k, name]) =>
        <button key={k} className="btn solid" onClick={() => useOptions.setState({ choice: k })}>{name}</button>)}
      <p className="muted" dir="ltr" style={{ width: "100%", maxHeight: "3rem", overflowY: "auto" }}>{o.taken} {o.log}</p>
    </div>
  );
}
