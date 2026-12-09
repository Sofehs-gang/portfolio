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
      title: "دوز",
      color: "#D9A441",
      genre: "استراتژی",
      blurb: "کامپیوتر هیچ‌وقت نمی‌بازد. می‌توانی مساوی کنی؟",
      help: "تو X هستی. روی یک خانه کلیک کن. برای چرخش، بکش.",
    },
    {
      title: "شطرنج",
      color: "#C65B42",
      genre: "رومیزی، یک یا دو نفره",
      blurb: "قوانین کامل شطرنج. مات کن و ببر.",
      help: "روی یک مهره و بعد خانه‌ی روشن کلیک کن. برای چرخش، بکش.",
    },
    {
      title: "نئون راش",
      color: "#A3AB82",
      genre: "واکنشی",
      blurb: "از میان ماشین‌ها و کامیون‌ها جا خالی بده.",
      help: "با کلیدهای چپ و راست یا دکمه‌ها فرمان بده.",
    },
    {
      title: "آجرشکن",
      color: "#EAE5DA",
      genre: "اکشن",
      blurb: "توپ را نگه دار و دیوار را خراب کن.",
      help: "با ماوس، لمس، فلش‌ها یا A و D حرکت کن. P توقف.",
    },
  ],
  projects: [
    {
      name: "Menuverse",
      description: "پلتفرم منوی دیجیتال برای رستوران‌ها و کافه‌ها",
      tags: ["Laravel", "Inertia.js", "React"],
      link: "https://menu-verse.ir",
    },
  ] as Project[],
  socials: [
    { label: "GitHub: aradloghmani", url: "https://github.com/aradloghmani" },
    { label: "GitHub: leonfischer3d", url: "https://github.com/leonfischer3d" },
    { label: "GitHub: vesperabyt", url: "https://github.com/vesperabyt" },
  ] as { label: string; url: string }[],
};
