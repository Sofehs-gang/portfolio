"use client";
import { site } from "../content/site";
import { selected, useScene } from "../stores/scene";

function open(i: number, start: boolean) {
  const s = useScene.getState();
  s.back();
  s.rotate(i - selected(s.index));
  if (start) useScene.getState().play();
  const el = document.getElementById("arcade")!;
  scrollTo({ top: el.offsetTop - 72 + (el.offsetHeight - innerHeight + 72) * .5 });
}
export default function GameCovers() {
  return (
    <div className="covers">
      {site.games.map((g, i) => (
        <article key={g.title} className="cover reveal" style={{ ["--c" as string]: g.color }}>
          <div className={`art art-${i}`} aria-hidden>{Array.from({ length: 9 }, (_, n) => <b key={n} />)}</div>
          <p className="muted">{g.genre}</p>
          <h3>{g.title}</h3>
          <p>{g.blurb}</p>
          <button className="btn" onClick={() => open(i, true)}>Play {g.title.toLowerCase()}</button>
        </article>
      ))}
    </div>
  );
}
