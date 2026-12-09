import { best } from "./chessAI";
self.onmessage = (e: MessageEvent<{ fen: string; level: number }>) =>
  self.postMessage({ fen: e.data.fen, move: best(e.data.fen, e.data.level) });
