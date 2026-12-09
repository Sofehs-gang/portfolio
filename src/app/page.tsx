import Hero from "../components/Hero";
import { site } from "../content/site";

export default function Page() {
  return (
    <main id="top">
      <Hero />
      <footer className="foot"><small>{site.name}. {site.tagline}</small></footer>
    </main>
  );
}
