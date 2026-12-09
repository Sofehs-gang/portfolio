import { create } from "zustand";
export const useOptions = create(() => ({
  level: 1, vsAI: true, side: "w" as "w" | "b", undo: 0, log: "", taken: "",
  promo: null as null | { from: string; to: string }, choice: "",
}));
