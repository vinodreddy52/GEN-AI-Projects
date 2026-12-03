export type Project = {
  title: string;
  description: string;
  href: string;
  tags: string[];
  status: "live" | "soon";
};

export const projects: Project[] = [
  {
    title: "AI Multimodal Assistant",
    description:
      "Chat, upload an image and ask questions about it, or generate images from a prompt.",
    href: "/chat",
    tags: ["generateText", "Vision", "Image Generation"],
    status: "live",
  },
  {
    title: "AI Resume-Job Matcher",
    description:
      "Compare a resume with a job description, find skill gaps, and generate truthful, role-tailored resume bullets.",
    href: "/analyze",
    tags: ["Structured Output", "Skill Matching", "Tailored Bullets"],
    status: "live",
  },
  {
    title: "Chat with your PDF (RAG)",
    description:
      "Upload a document and ask questions answered from its content, with source citations.",
    href: "/rag",
    tags: ["Embeddings", "Vector Search", "RAG"],
    status: "soon",
  },
  {
    title: "AI Code Reviewer",
    description: "Paste code and get categorized feedback on bugs, performance and style.",
    href: "/code-review",
    tags: ["Prompt Design", "Code Analysis"],
    status: "soon",
  },
];