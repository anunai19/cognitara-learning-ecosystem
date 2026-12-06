import { createFileRoute } from "@tanstack/react-router";
import { BackendPending } from "@/components/cognitara/BackendPending";
import { pageMeta } from "@/lib/cognitara/seo";

export const Route = createFileRoute("/analysis")({
  head: () =>
    pageMeta("Intelligent Analysis", "Your assessment analysis and personalised recommendations"),
  component: Page,
});

function Page() {
  return (
    <BackendPending
      eyebrow="COGNITARA · Awaiting connection"
      title="Your intelligent analysis"
      sections={[
        "Overall score",
        "Topic-wise performance",
        "Correct and incorrect answers",
        "Weak concepts",
        "Strong concepts",
        "Improvement recommendations",
      ]}
      endpoints={["GET /api/analysis"]}
    />
  );
}
