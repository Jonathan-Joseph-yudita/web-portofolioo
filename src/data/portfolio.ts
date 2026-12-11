export interface Project {
  id: string;
  title: string;
  category: "Web App" | "UI/UX" | "Open Source";
  year: string;
  summary: string;
  description: string;
  tech: string[];
  liveUrl: string;
  repoUrl: string;
  highlights: string[];
  accent: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location: string;
  description: string;
  stack: string[];
}

export const portfolioProfile = {
  brand: "jonathanjoseph",
  name: "Jonathan Joseph",
  role: "Desain Visual & Bisnis",
  location: "Indonesia",
  availability: "Terbuka untuk kolaborasi desain visual & bisnis",
  headline: "Menyatukan estetika desain visual dengan strategi bisnis yang berdampak.",
  subheadline:
    "Saya memiliki ketertarikan kuat pada dunia desain visual dan bisnis — merancang identitas visual yang berkarakter sekaligus membangun arah produk yang bernilai.",
  email: "halo@jonathanjoseph.id",
  github: "https://github.com",
  linkedin: "https://linkedin.com",
  x: "https://x.com",
  stats: [
    { label: "Fokus Utama", value: "Visual" },
    { label: "Pendekatan", value: "Bisnis" },
    { label: "Catatan Blog", value: "Editor.js" },
  ],
  skills: [
    {
      group: "Desain Visual",
      items: ["Brand Identity", "Visual Direction", "UI/UX Design", "Typography", "Layout & Grid", "Figma"],
    },
    {
      group: "Bisnis & Strategi",
      items: ["Business Model", "Product Positioning", "Market Research", "Pitch Deck", "Growth Strategy", "Partnership"],
    },
    {
      group: "Digital & Eksekusi",
      items: ["Design System", "Prototyping", "Content Curation", "Next.js", "Vercel", "Editor.js"],
    },
  ],
};

export const projects: Project[] = [];

export const experiences: ExperienceItem[] = [];
