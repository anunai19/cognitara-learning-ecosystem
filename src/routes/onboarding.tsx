import { createFileRoute } from "@tanstack/react-router";
import { BackendPending } from "@/components/cognitara/BackendPending";
import { pageMeta } from "@/lib/cognitara/seo";

export const Route = createFileRoute("/onboarding")({
  head: () =>
    pageMeta("Get Started", "Begin your learning journey using your existing student profile"),
  component: Page,
});

function Page() {
  return (
    <BackendPending
      eyebrow="COGNITARA · Awaiting connection"
      title="Start your learning journey"
      sections={["Student profile", "Learning preferences", "Diagnostic assessment"]}
      endpoints={["GET /api/student", "POST /api/student"]}
    />
  );
}
