"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import GameOptions from "./GameOptions";
import { site } from "../content/site";
import { cab, selected, steer, usePower, useScene } from "../stores/scene";
import gsap from "gsap";
import { goto } from "../lib/goto";
import { activate, press, stick } from "../lib/arcade";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { audio, blip } from "../lib/sound";

const Loading = () => <p className="loading" role="status">Powering up the arcade</p>;
const ArcadeCanvas = dynamic(() => import("./ArcadeCanvas"), { ssr: false, loading: Loading });

export default function Hero() {
  const { index, playing, rotate, play, back, restart, status } = useScene();
  const ref = useRef<HTMLElement>(null);
  const { on, away } = usePower();
  const screen = useScene((s) => s.screen);
  const [muted, setMuted] = useState(true);
  const [load, setLoad] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [active, setActive] = useState(true);
  const game = site.games[selected(index)];

  useEffect(() => {
    const ok = !!document.createElement("canvas").getContext("webgl2");
    setWebgl(ok);
    // Desktop loads right away; phones load on request to protect performance.
    if (ok && window.matchMedia("(min-width: 768px)").matches) setLoad(true);
    let visible = true;
    const update = () => setActive(visible && !document.hidden);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); });
    io.observe(ref.current!);
    document.addEventListener("visibilitychange", update);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);

  useEffect(() => { audio.muted = muted; }, [muted]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { Object.assign(cab, { cx: 0, cy: 2.45, cz: 4.8, ty: 2.4, rot: 0, light: 1, glow: 1 }); usePower.setState({ on: true, away: true }); return; }
    gsap.registerPlugin(ScrollTrigger);
    const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: "top top+=72", end: "bottom bottom", scrub: .8,
      onUpdate: ({ progress: p }) => usePower.setState({ on: p > .5 && p < .82, away: p > .08 }) } });
    tl.to(cab, { cx: 1.2, cy: 2.5, cz: 7.5, ty: 2.3, rot: .25, light: .8, glow: .4, duration: 3, ease: "power1.inOut" })
      .to(cab, { cx: 0, cy: 2.45, cz: 4.8, ty: 2.4, rot: 0, light: 1, glow: 1, duration: 3.5, ease: "power2.inOut" })
      .to(cab, { duration: 1.5 })
      .to(cab, { out: 1, duration: 2, ease: "power1.in" });
    return () => { tl.scrollTrigger?.kill(); tl.kill(); };
  }, []);
  const enter = () => {
    setLoad(true); setMuted(false); audio.muted = false; blip(110, .5);
    const el = ref.current!;
    scrollTo({ top: el.offsetTop - 72 + (el.offsetHeight - innerHeight + 72) * .5 });
  };
  useEffect(() => { if (playing && webgl) setLoad(true); }, [playing, webgl]);
  useEffect(() => {
    document.body.style.overflow = playing ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (playing) { if (k === "escape") back(); if (k.startsWith("arrow")) e.preventDefault(); return; }
      const r = ref.current!.getBoundingClientRect();
      if (!usePower.getState().on || r.bottom < innerHeight / 2) return;
      const st = useScene.getState(), typing = (e.target as HTMLElement).closest("input, textarea");
      if (typing) return;
      if (k === "arrowleft" || k === "a" || k === "arrowright" || k === "d") { e.preventDefault(); stick(k === "arrowleft" || k === "a" ? -1 : 1); }
      else if (st.screen === "games" && (k === "w" || k === "s")) stick(k === "w" ? -1 : 1);
      else if (k === "enter" && !(e.target as HTMLElement).closest("button, a")) activate();
      else if (k === "escape" || k === "backspace") press(3);
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [playing, back, play, rotate]);

  const n = selected(index);
  return (
    <section id="arcade" ref={ref} aria-label="Game arcade" className={`arcade ${playing ? "playing" : ""} ${away ? "away" : ""}`} style={{ ["--c" as string]: game.color }}>
      <div className="view">
        <div className="intro">
          <h1>Step up.<br />Press play.</h1>
          <p>{site.tagline}</p>
          <button className="cue" disabled={!webgl} onClick={enter}>Scroll to enter the arcade</button>
          <a href="#work" className="muted">Skip games</a>
        </div>
        <div className="stage">
          {load && webgl ? <ArcadeCanvas active={active} /> : (
            <div className="loading">
              {webgl ? <button className="btn" onClick={() => setLoad(true)}>Load 3D arcade</button>
                : <p>3D isn’t available. Open this page in a browser with WebGL to play.</p>}
            </div>
          )}
        </div>
        <div className="hud">
          {playing ? (<>
            <p aria-live="polite" style={{ width: "100%", textAlign: "center" }}><b>{game.title}.</b> {status} <span className="muted">{game.help}</span></p>
            <GameOptions game={n} />
            {n === 2 && <button className="btn" aria-label="Steer left" onClick={() => steer.move(-1)}>←</button>}
            <button className="btn" onClick={restart}>Restart</button>
            <button className="btn" onClick={back}>Back to arcade menu</button>
            {n === 2 && <button className="btn" aria-label="Steer right" onClick={() => steer.move(1)}>→</button>}
          </>) : on && (<nav className="hubnav" aria-label="Arcade">
            {["Menu", "Games", "Projects", "Contact"].map((l) => <button key={l} aria-current={screen === l.toLowerCase()} onClick={() => goto(l.toLowerCase())}>{l}</button>)}
          </nav>)}
          <button className="btn" aria-pressed={!muted} onClick={() => setMuted(!muted)}>Sound {muted ? "off" : "on"}</button>
        </div>
      </div>
    </section>
  );
}
