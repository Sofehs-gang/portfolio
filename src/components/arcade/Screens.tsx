import { useState } from "react";
import { samples } from "../../content/sampleProjects";
import { site } from "../../content/site";
import { open } from "../../lib/arcade";
import { blip } from "../../lib/sound";
import { selected, useScene } from "../../stores/scene";

function Frame({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return <div className="os"><header><b>{title}</b><span>{site.name}</span></header><div className="body">{children}</div><footer>{hint}</footer></div>;
}
const items = [...site.projects.map((p) => ({ ...p, category: "Our work", preview: "", detail: "", image: p.image })),
  ...samples.map((p) => ({ ...p, image: undefined as string | undefined, link: undefined as string | undefined }))];

function Preview({ kind, image }: { kind: string; image?: string }) {
  if (image) return <img className="pv" src={image} alt="" />;
  return <div className={`pv pv-${kind || "app"}`} aria-hidden>
    {kind === "dashboard" && [40, 65, 50, 80, 60, 90].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}
    {kind === "webgl" && <><i /><b /></>}
    {kind === "app" && [0, 1, 2].map((i) => <i key={i} />)}
  </div>;
}
function Menu() {
  const dest = useScene((s) => s.dest);
  return <Frame title="Main menu" hint="Joystick to choose, button to open">
    {["Games", "Projects", "Contact"].map((l, i) => (
      <button key={l} className="row-btn" aria-current={dest === i} onClick={() => open(["games", "projects", "contact"][i] as "games")}>
        <span>{i + 1}</span>{l}</button>))}
  </Frame>;
}
function Games() {
  const { index, rotate, play } = useScene();
  return <Frame title="Games" hint="Press the amber button or a game to play">
    <div className="grid2">{site.games.map((g, i) => (
      <button key={g.title} style={{ ["--g" as string]: g.color }} aria-current={i === selected(index)}
        onClick={() => { blip(440); if (i === selected(index)) play(); else rotate(i - selected(index)); }}>
        <strong>{g.title}</strong>{g.blurb}</button>))}</div>
  </Frame>;
}
function Projects() {
  const proj = useScene((s) => s.proj), [detail, setDetail] = useState(false), n = items.length;
  const i = ((proj % n) + n) % n, p = items[i];
  const step = (d: number) => { blip(440); setDetail(false); useScene.setState((s) => ({ proj: s.proj + d })); };
  return <Frame title={`Projects ${i + 1}/${n}`} hint="Joystick or arrows to browse">
    <Preview kind={p.preview} image={p.image} />
    <p className="muted">{p.category}</p><strong>{p.name}</strong>
    <span>{detail && p.detail ? p.detail : p.description}</span>
    <span className="muted">{p.tags.join(", ")}</span>
    <div className="acts"><button onClick={() => step(-1)}>Previous</button><button onClick={() => step(1)}>Next</button>
      {p.detail && <button onClick={() => setDetail(!detail)}>{detail ? "Summary" : "Details"}</button>}
      {p.link && <a href={p.link} target="_blank" rel="noreferrer">Visit</a>}</div>
  </Frame>;
}
function Contact() {
  return <Frame title="Contact" hint="Select the email to write to us">
    <p>Tell us what you want to build.</p>
    <a className="big" href={`mailto:${site.email}`}>{site.email}</a>
    {site.socials.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.label}</a>)}
  </Frame>;
}
export function Screen() {
  const screen = useScene((s) => s.screen);
  return screen === "games" ? <Games /> : screen === "projects" ? <Projects /> : screen === "contact" ? <Contact /> : <Menu />;
}
