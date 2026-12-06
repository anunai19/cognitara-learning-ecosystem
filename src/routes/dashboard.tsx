import { createFileRoute } from "@tanstack/react-router";
import { BackendPending } from "@/components/cognitara/BackendPending";
import { pageMeta } from "@/lib/cognitara/seo";

export const Route = createFileRoute("/dashboard")({
  head: () => pageMeta("Student Dashboard", "Your personalised learning overview"),
  component: Page,
});

function Page() {
  return (
    <BackendPending
      eyebrow="COGNITARA · Awaiting connection"
      title="Your learning ecosystem"
      sections={[
        "Welcome message",
        "Overall performance",
        "Assessment scores",
        "Strong concepts",
        "Weak concepts",
        "Topic progress",
        "Recommendations",
        "Assessment history",
        "Practice activity",
        "Progress charts",
      ]}
      endpoints={["GET /api/student", "GET /api/progress", "GET /api/analysis", "GET /api/history"]}
    />
  );
}
