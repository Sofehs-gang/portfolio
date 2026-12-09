// Edit all site content here. Values in [brackets] are placeholders.
type Project = {
  name: string;
  description: string;
  tags: string[];
  image?: string;
  link?: string;
};
export const site = {
  name: "gange sofe",
  tagline: "boogi boogi",
  about: "small team with 3 stupid member who try to surive in this economy",
  // Set to "/models/arcade/cabinet.glb" once you add that file to /public.
  cabinetModel: "",
  email: "gangesofe@gmail.com",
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
  // Your team's real projects. The demo samples in sampleProjects.ts are shown after these.
  // Example: { name: "[PROJECT]", description: "[ONE LINE]", tags: ["React"], image: "/shot.png", link: "https://..." }
  projects: [] as Project[],
  socials: [] as { label: string; url: string }[],
};
