import { createFileRoute } from "@tanstack/react-router";
import { BackendPending } from "@/components/cognitara/BackendPending";
import { pageMeta } from "@/lib/cognitara/seo";

export const Route = createFileRoute("/practice")({
  head: () =>
    pageMeta("Targeted Practice", "Practice weak concepts with your existing learning system"),
  component: Page,
});

function Page() {
  return (
    <BackendPending
      eyebrow="COGNITARA · Awaiting connection"
      title="Targeted practice"
      sections={[
        "Weak-concept questions",
        "Instant feedback",
        "Answer explanations",
        "Practice summary",
        "Improvement tracking",
      ]}
      endpoints={["GET /api/quiz", "POST /api/check", "POST /api/submit"]}
    />
  );
}
