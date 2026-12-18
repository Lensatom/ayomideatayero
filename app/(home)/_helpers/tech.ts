export type Tech = { name: string; bg: string; logo?: string; label?: string };

/**
 * The balls in the "I know ball" court. `logo` names an SVG in /public/logos: official artwork from Simple Icons,
 * except aws and azure (Devicon); see public/logos/LICENSE.txt. vite and docker are the classic marks (Simple
 * Icons 13), which people recognise, not the newer rebrands. `bg` is the brand's own colour. Tools with no official
 * icon in either set show a text `label` instead of a made-up logo.
 */
export const TECH: Tech[] = [
  // Languages & frontend
  { name: "TypeScript", logo: "typescript", bg: "#3178C6" },
  { name: "JavaScript", logo: "javascript", bg: "#F7DF1E" },
  { name: "React", logo: "react", bg: "#20232A" },
  { name: "Next.js", logo: "nextdotjs", bg: "#000000" },
  { name: "Expo", logo: "expo", bg: "#1C2024" },
  { name: "Tamagui", label: "tamagui", bg: "#0B1A3D" },
  { name: "Redux", logo: "redux", bg: "#764ABC" },
  { name: "TanStack Query", logo: "reactquery", bg: "#FF4154" },
  { name: "Tailwind CSS", logo: "tailwindcss", bg: "#06B6D4" },
  { name: "HTML", logo: "html5", bg: "#E34F26" },
  { name: "CSS", logo: "css", bg: "#663399" },
  { name: "Vite", logo: "vite", bg: "#646CFF" },
  { name: "Figma", logo: "figma", bg: "#F24E1E" },

  // Backend & data
  { name: "Node.js", logo: "nodedotjs", bg: "#5FA04E" },
  { name: "Express", logo: "express", bg: "#FFFFFF" },
  { name: "NestJS", logo: "nestjs", bg: "#E0234E" },
  { name: "Python", logo: "python", bg: "#3776AB" },
  { name: "FastAPI", logo: "fastapi", bg: "#009688" },
  { name: "GraphQL", logo: "graphql", bg: "#E10098" },
  { name: "PostgreSQL", logo: "postgresql", bg: "#4169E1" },
  { name: "SQL", label: "SQL", bg: "#5B7CFF" },
  { name: "MongoDB", logo: "mongodb", bg: "#47A248" },
  { name: "Redis", logo: "redis", bg: "#FF4438" },
  { name: "Prisma", logo: "prisma", bg: "#2D3748" },
  { name: "Supabase", logo: "supabase", bg: "#3FCF8E" },

  // AI & RAG
  { name: "OpenAI", label: "OpenAI", bg: "#000000" },
  { name: "Anthropic", logo: "anthropic", bg: "#191919" },
  { name: "Google Gemini", logo: "googlegemini", bg: "#8E75B2" },
  { name: "LangChain", logo: "langchain", bg: "#7FC8FF" },
  { name: "Hugging Face", logo: "huggingface", bg: "#FFD21E" },
  { name: "Ollama", logo: "ollama", bg: "#FFFFFF" },
  { name: "pgvector", label: "pgvector", bg: "#336791" },
  { name: "Pinecone", label: "Pinecone", bg: "#1C17FF" },
  { name: "Qdrant", logo: "qdrant", bg: "#DC244C" },

  // Cloud & tooling
  { name: "AWS", logo: "aws", bg: "#232F3E" },
  { name: "Azure", logo: "azure", bg: "#0078D4" },
  { name: "Cloudflare", logo: "cloudflare", bg: "#F38020" },
  { name: "Vercel", logo: "vercel", bg: "#000000" },
  { name: "Docker", logo: "docker", bg: "#2496ED" },
  { name: "Git", logo: "git", bg: "#F03C2E" },
  { name: "GitHub", logo: "github", bg: "#FFFFFF" },
  { name: "GitHub Actions", logo: "githubactions", bg: "#2088FF" },
  { name: "Jest", logo: "jest", bg: "#C21325" },
];
