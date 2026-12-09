let ctx: AudioContext | undefined;
export const audio = { muted: false };
export function blip(freq: number, length = .08) {
  if (audio.muted) return;
  ctx ??= new AudioContext();
  void ctx.resume();
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = "square"; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + length);
  g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + length);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + length);
}
