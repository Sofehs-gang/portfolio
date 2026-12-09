const L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
export const win = (b: string[]) => L.find(([a,c,d]) => b[a] && b[a] === b[c] && b[a] === b[d]);
const free = (b: string[]) => b.flatMap((v, i) => (v ? [] : [i]));
const put = (b: string[], i: number, m: string) => b.map((v, j) => (j === i ? m : v));
const other = (m: string) => (m === "X" ? "O" : "X");
function score(b: string[], m: string): number {
  if (win(b)) return -(free(b).length + 1);
  const f = free(b);
  return f.length ? Math.max(...f.map((i) => -score(put(b, i, m), other(m)))) : 0;
}
export function ai(b: string[], level: number, m = "O") {
  const f = free(b), any = f[Math.floor(Math.random() * f.length)];
  if (level === 0) return any;
  if (level === 1) {
    for (const p of [m, other(m)]) for (const i of f) if (win(put(b, i, p))) return i;
    return [4, 0, 2, 6, 8].find((i) => f.includes(i)) ?? any;
  }
  const s = f.map((i) => -score(put(b, i, m), other(m)));
  return f[s.indexOf(Math.max(...s))];
}
