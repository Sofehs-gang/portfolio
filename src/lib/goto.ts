import { useScene, type Screen } from "../stores/scene";
export function goto(screen: string) {
  const s = useScene.getState();
  s.back(); s.go(screen as Screen);
  const el = document.getElementById("arcade");
  if (el) scrollTo({ top: el.offsetTop - 72 + (el.offsetHeight - innerHeight + 72) * .55, behavior: "smooth" });
}
