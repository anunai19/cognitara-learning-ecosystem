import { createFileRoute } from "@tanstack/react-router";
import { BackendPending } from "@/components/cognitara/BackendPending";
import { pageMeta } from "@/lib/cognitara/seo";

export const Route = createFileRoute("/progress")({
  head: () => pageMeta("Learning Analytics", "Track real learning progress and practice accuracy"),
  component: Page,
});

function Page() {
  return (
    <BackendPending
      eyebrow="COGNITARA · Awaiting connection"
      title="Progress & learning analytics"
      sections={[
        "Learning progress over time",
        "Topic score comparisons",
        "Weakness improvement",
        "Assessment history",
        "Practice accuracy",
        "Learning activity",
      ]}
      endpoints={["GET /api/progress", "GET /api/history"]}
    />
  );
}
