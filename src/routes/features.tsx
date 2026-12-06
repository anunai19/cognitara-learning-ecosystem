import { createFileRoute } from "@tanstack/react-router";
import { Features } from "@/components/cognitara/Sections";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — COGNITARA" },
      { name: "description", content: "What the COGNITARA adaptive learning platform offers." },
      { property: "og:title", content: "Features — COGNITARA" },
      {
        property: "og:description",
        content: "What the COGNITARA adaptive learning platform offers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Features />,
});
