"use client";
import { site } from "../content/site";
import { goto } from "../lib/goto";

const LINKS = [["بازی‌ها", "games"], ["پروژه‌ها", "projects"], ["تماس", "contact"]];
export default function Nav() {
  return (
    <nav className="nav" aria-label="منوی اصلی">
      <a href="/#top" className="brand">{site.name}</a>
      <div className="links">
        {LINKS.map(([label, id]) => <button key={id} onClick={() => goto(id)}>{label}</button>)}
      </div>
    </nav>
  );
}
