import { createFileRoute } from "@tanstack/react-router";
import { Approaches } from "@/components/cognitara/Sections";

export const Route = createFileRoute("/approaches")({
  head: () => ({
    meta: [
      { title: "Learning Approaches — COGNITARA" },
      {
        name: "description",
        content: "Visual, step-by-step and dry-run learning for every weak concept.",
      },
      { property: "og:title", content: "Learning Approaches — COGNITARA" },
      {
        property: "og:description",
        content: "Visual, step-by-step and dry-run learning for every weak concept.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Approaches />,
});
