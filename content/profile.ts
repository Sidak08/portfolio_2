export const resume: string = "/resume",
  email = "SidakSingh318@gmail.com",
  github = "https://github.com/Sidak08",
  linkedin = "https://www.linkedin.com/in/sidak08";
export const jobs = [
  [
    "Data Annotation",
    "Full-Stack Software Engineer",
    "Remote",
    "I turn engineering requirements into reproducible tests for AI coding agents working across multi-service repositories. I design tasks that expose failures in deployment automation, service orchestration and distributed clock synchronization. I also review authorization policies and resource planning in Cerbos.",
    "Docker · Kubernetes · Git · MCP · Codex · Claude Code · Agent harnesses",
  ],
  [
    "Heart of India",
    "Full-Stack Web Developer",
    "Brampton, ON",
    "I built and deployed a pickup ordering system for around 80 menu items. Customers can customize dishes, sync carts and track guest orders privately. Staff manage orders from a secure dashboard with push notifications. I wrote 38 automated tests and 73 cross-browser Playwright scenarios.",
    "Next.js · TypeScript · Google Sheets · Playwright",
  ],
  [
    "Snapology of Halton-Mississauga",
    "Robotics Instructor",
    "Mississauga, ON",
    "I coach students through designing, programming and demonstrating working robots. When a build fails, we isolate hardware and software faults together. I adapt how I explain control systems to each group’s age and experience.",
    "Robotics · Embedded systems · Programming · Control systems",
  ],
].map(([company, role, location, description, tools]) => ({
  company,
  role,
  location,
  description,
  tools,
  period: "2026 – Present",
}));
export const education = [
  [
    "University of Toronto",
    "Honours Bachelor of Science in Computer Science",
    "Mississauga, ON",
    "2026 – Present",
  ],
  [
    "Chinguacousy Secondary School",
    "Ontario Secondary School Diploma",
    "Brampton, ON",
    "2022 – 2026",
    "Excellence in Computer Engineering Award · Ontario Ministry Gold Certificate · 200+ volunteer hours",
  ],
];
export const achievements = [
  "First place at NASA Space Apps Mississauga",
  "First place at STEAM Works",
];
export const skills = {
  Languages: [
    "Java",
    "JavaScript",
    "TypeScript",
    "Python",
    "Rust",
    "HTML5",
    "CSS3",
  ],
  "Frontend & mobile": [
    "React",
    "Next.js",
    "React Native",
    "Tailwind CSS",
    "Expo",
  ],
  Backend: ["Node.js", "Express.js", "REST APIs", "Stripe", "Webhooks"],
  "AI & ML": [
    "PyTorch",
    "TensorFlow",
    "CUDA",
    "EMNIST",
    "neural networks",
    "computer vision",
    "model evaluation",
    "coding agents",
    "agent harnesses",
    "Model Context Protocol (MCP)",
  ],
  Databases: ["MongoDB", "MySQL"],
  "Infrastructure & tools": [
    "Git",
    "GitHub",
    "GitHub Actions",
    "Docker",
    "Kubernetes",
    "AWS",
    "Vercel",
    "CI/CD",
    "Playwright",
    "automated testing",
    "Codex",
    "Claude Code",
  ],
} as const;
