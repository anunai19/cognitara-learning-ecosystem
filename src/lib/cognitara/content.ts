// Presentation metadata for the three learning approaches. Lesson material comes from Flask /api/concepts.

export type Approach = "visual" | "stepwise" | "dryrun";
export const APPROACHES: { id: Approach; name: string; tagline: string; description: string }[] = [
  {
    id: "visual",
    name: "Visual Learning",
    tagline: "See how it connects",
    description: "Concept maps, visual explanations, analogies, key takeaways and understanding checks.",
  },
  {
    id: "stepwise",
    name: "Step-by-Step Learning",
    tagline: "Understand the why",
    description: "What it means, why it matters, how it works, terminology, syntax and common pitfalls.",
  },
  {
    id: "dryrun",
    name: "Dry-Run / Practical",
    tagline: "Learn by tracing",
    description: "Line-by-line code walkthroughs, predict-the-output steps and practical challenges.",
  },
];
