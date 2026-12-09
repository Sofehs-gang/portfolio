// Edit all site content here. Values in [brackets] are placeholders.
type Project = {
  name: string;
  description: string;
  tags: string[];
  image?: string;
  link?: string;
};
export const site = {
  name: "[TEAM NAME]",
  tagline: "[TAGLINE]",
  about: "[Tell visitors who your team is and how you work.]",
  // Set to "/models/arcade/cabinet.glb" once you add that file to /public.
  cabinetModel: "",
  email: "hello@example.com",
  games: [
    {
      title: "Tic-tac-toe",
      color: "#D9A441",
      genre: "Strategy",
      blurb: "The computer never loses. Can you draw?",
      help: "You are X. Click a square. Drag to rotate.",
    },
    {
      title: "Chess",
      color: "#C65B42",
      genre: "Board, one or two players",
      blurb: "Full chess rules. Checkmate to win.",
      help: "Click a piece, then a highlighted square. Drag to rotate.",
    },
    {
      title: "Neon Rush",
      color: "#A3AB82",
      genre: "Reflex",
      blurb: "Dodge cars and trucks as speed rises.",
      help: "Steer with the arrow keys or buttons.",
    },
    {
      title: "Brick breaker",
      color: "#EAE5DA",
      genre: "Action",
      blurb: "Keep the ball up and clear the wall.",
      help: "Move with the mouse, touch, arrows or A and D. P pauses.",
    },
  ],
  projects: [
    {
      name: "Sample: Analytics dashboard",
      category: "SaaS dashboard",
      preview: "dashboard",
      tags: ["React", "TypeScript", "Charts"],
      description: "A demo of how a data-heavy product can be presented.",
      detail:
        "Sample layout: overview cards, a revenue chart and a filterable table.",
    },
    {
      name: "Sample: Interactive 3D scene",
      category: "WebGL experience",
      preview: "webgl",
      tags: ["Three.js", "React Three Fiber", "GSAP"],
      description: "A demo of how a real-time 3D piece can be presented.",
      detail:
        "Sample layout: a full-screen scene with scroll-driven camera moves.",
    },
    {
      name: "Sample: Booking web app",
      category: "Web application",
      preview: "app",
      tags: ["Next.js", "Laravel", "Inertia.js"],
      description: "A demo of how a full-stack application can be presented.",
      detail: "Sample layout: sign-in, a calendar view and an admin area.",
    },
  ] as Project[],
  socials: [] as { label: string; url: string }[],
};
