import { createFileRoute } from "@tanstack/react-router";
import { HowItWorks } from "@/components/cognitara/Sections";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How It Works — COGNITARA" },
      {
        name: "description",
        content: "The seven stages of COGNITARA, from onboarding to progress tracking.",
      },
      { property: "og:title", content: "How It Works — COGNITARA" },
      {
        property: "og:description",
        content: "The seven stages of COGNITARA, from onboarding to progress tracking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <HowItWorks />,
});
