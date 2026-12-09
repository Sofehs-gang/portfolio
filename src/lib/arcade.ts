import { site } from "../content/site";
import { cab, useScene, type Screen } from "../stores/scene";
import { blip } from "./sound";

const ORDER: Screen[] = ["games", "projects", "contact"];
export function stick(d: number) {
  const s = useScene.getState();
  cab.nudge = d; blip(440);
  if (s.screen === "menu") s.setDest((s.dest + d + 3) % 3);
  else if (s.screen === "games") s.rotate(d);
  else if (s.screen === "projects") useScene.setState({ proj: s.proj + d });
}
export function open(screen: Screen) {
  const s = useScene.getState();
  blip(660); s.go(screen);
}
/** The four physical buttons: 0 games, 1 projects, 2 contact, 3 home. */
export function press(i: number) {
  const s = useScene.getState();
  if (i === 3) return open("menu");
  if (s.screen === ORDER[i] && i === 0) { blip(880); return s.play(); }
  open(ORDER[i]);
}
export function activate() {
  const s = useScene.getState();
  if (s.screen === "menu") open(ORDER[s.dest]);
  else if (s.screen === "games") { blip(880); s.play(); }
  else if (s.screen === "contact") location.href = `mailto:${site.email}`;
}
