"use client";
import { site } from "../content/site";
import { goto } from "../lib/goto";

export default function Nav() {
  return (
    <nav className="nav" aria-label="Main">
      <a href="/#top" className="brand">{site.name}</a>
      <div className="links">
        {["Games", "Projects", "Contact"].map((l) => <button key={l} onClick={() => goto(l.toLowerCase())}>{l}</button>)}
      </div>
    </nav>
  );
}
