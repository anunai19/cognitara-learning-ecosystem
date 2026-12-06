import { createFileRoute } from "@tanstack/react-router";
import { BackendPending } from "@/components/cognitara/BackendPending";
import { pageMeta } from "@/lib/cognitara/seo";

export const Route = createFileRoute("/assessment")({
  head: () =>
    pageMeta("Diagnostic Assessment", "Topic-wise assessment using your existing Flask quiz"),
  component: Page,
});

function Page() {
  return (
    <BackendPending
      eyebrow="COGNITARA · Awaiting connection"
      title="Diagnostic assessment"
      sections={[
        "Topic selection",
        "Diagnostic questions",
        "Answer options",
        "Assessment progress",
      ]}
      endpoints={["GET /api/topics", "GET /api/quiz", "POST /api/check", "POST /api/submit"]}
    />
  );
}
