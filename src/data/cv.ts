export interface ExperienceItem {
  period: string;
  role: string;
  org: string;
  points: string[];
}

export interface EducationItem {
  period: string;
  school: string;
  program: string;
}

export const profile = {
  name: "Jonathan Joseph Yudita Tampubolon",
  role: "Information Systems Student",
  email: "tampubolonjonathan181@gmail.com",
  // Isi dengan URL profil asli. Tautan yang kosong tidak ditampilkan.
  linkedin: "https://www.linkedin.com/in/jonathan-joseph-yudita-tampubolon-396960283/",
  github: "https://github.com/Jonathan-Joseph-yudita",
  summary: [
    "I am pursuing a degree in Information Systems at Institut Teknologi Kalimantan, with a focus on IT risk management, information security, and the use of data to inform business decisions.",
  ],
};

export const skillGroups = [
  {
    group: "IT Governance & Risk",
    description: "Understanding how organizations identify, evaluate, and manage technology-related risks.",
    items: ["IT Risk Management", "Risk Assessment", "Risk Mitigation"],
  },
  {
    group: "Information Security",
    description:
      "Exploring how information and systems can be protected through security principles and practices.",
    items: ["Information Security", "Information Security Management", "Security Awareness"],
  },
  {
    group: "Business Intelligence",
    description: "Turning data into meaningful insights to support analysis and better business decisions.",
    items: ["Data Analysis", "Data Visualization", "Business Intelligence"],
  },
];

// Isi dua daftar ini dengan data asli. Bagian yang kosong tidak ditampilkan.
export const experience: ExperienceItem[] = [];
export const education: EducationItem[] = [];
