import { Chess } from "chess.js";
const V = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
function evaluate(g: Chess) {
  let s = 0;
  g.board().forEach((row, y) => row.forEach((p, x) => {
    if (!p) return;
    const center = 7 - Math.abs(x - 3.5) - Math.abs(y - 3.5);
    const advance = p.type === "p" ? (p.color === "w" ? 6 - y : y - 1) * 8 : 0;
    const v = V[p.type] + advance + center * (p.type === "k" ? -8 : p.type === "r" ? 1 : 6);
    s += p.color === g.turn() ? v : -v;
  }));
  return s;
}
const rank = (m: string) => (m.includes("x") ? 2 : 0) + (m.includes("+") ? 1 : 0);
function search(g: Chess, d: number, a: number, b: number, end: number): number {
  if (Date.now() > end) throw new Error("time");
  const moves = g.moves();
  if (!moves.length) return g.inCheck() ? -1e5 - d : 0;
  if (g.isDraw()) return 0;
  if (d === 0) return evaluate(g);
  for (const m of moves.sort((x, y) => rank(y) - rank(x))) {
    g.move(m);
    let s: number;
    try { s = -search(g, d - 1, -b, -a, end); } finally { g.undo(); }
    if (s >= b) return s;
    a = Math.max(a, s);
  }
  return a;
}
export function best(fen: string, level: number) {
  const g = new Chess(fen), moves = g.moves().sort(() => Math.random() - .5);
  let choice = moves[0];
  const end = Date.now() + [300, 900, 2200][level];
  try {
    for (let d = 1; d <= level + 1; d++) {
      let top = -Infinity, pick = choice;
      for (const m of moves.sort((x, y) => (y === choice ? 1 : 0) - (x === choice ? 1 : 0) || rank(y) - rank(x))) {
        g.move(m);
        let s: number;
        try { s = -search(g, d - 1, -Infinity, -top, end); } finally { g.undo(); }
        if (level === 0) s += Math.random() * 150;
        if (s > top) { top = s; pick = m; }
      }
      choice = pick;
    }
  } catch {}
  return choice;
}
