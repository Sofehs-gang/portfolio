import { create } from "zustand";
import { site } from "../content/site";
export type Screen = "menu" | "games" | "projects" | "contact";
type Scene = { index: number; playing: boolean; round: number; status: string; dest: number; screen: Screen; go: (s: Screen) => void; proj: number; setDest: (d: number) => void;
  rotate: (n: number) => void; play: () => void; back: () => void; restart: () => void; say: (s: string) => void };
export const useScene = create<Scene>((set) => ({
  index: 0, playing: false, round: 0, status: "", dest: 0, screen: "menu", go: (screen) => set({ screen }), proj: 0, setDest: (dest) => set({ dest }),
  rotate: (n) => set((s) => (s.playing ? s : { index: s.index + n })),
  play: () => set((s) => ({ playing: true, round: s.round + 1 })),
  back: () => set({ playing: false, status: "" }),
  restart: () => set((s) => ({ round: s.round + 1 })),
  say: (status) => set({ status }),
}));
export const selected = (i: number) => ((i % site.games.length) + site.games.length) % site.games.length;
export const cab = { p: 0, cx: 3.2, cy: 2.7, cz: 10, tx: 0, ty: 2.3, rot: .55, light: .5, glow: .1, out: 0, nudge: 0 };
export const usePower = create(() => ({ on: false, away: false }));
export const steer = { lane: 1, move(d: number) { this.lane = Math.max(0, Math.min(2, this.lane + d)); } };
