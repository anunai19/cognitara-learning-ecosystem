import { createFileRoute } from "@tanstack/react-router";
import { pageMeta } from "@/lib/cognitara/seo";
import { PageHeader, Panel } from "@/components/cognitara/ui";

export const Route = createFileRoute("/about")({
  head: () =>
    pageMeta("About", "About COGNITARA, an academic project in AI-guided adaptive learning."),
  component: About,
});

function About() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-16">
      <PageHeader eyebrow="About" title="Nature-inspired intelligence meets personalised education">
        COGNITARA is an academic project-based learning (PBL) initiative exploring how an adaptive
        system can evaluate a student's knowledge, find weak concepts and recommend the learning
        style that helps them grow.
      </PageHeader>
      <div className="grid gap-5 sm:grid-cols-2">
        <Panel>
          <h2 className="text-lg font-semibold">Our idea</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Every learner is different. Instead of one fixed lesson, COGNITARA diagnoses first, then
            teaches — visually, step by step or through dry runs.
          </p>
        </Panel>
        <Panel>
          <h2 className="text-lg font-semibold">How analysis works today</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your existing Flask system is the source of truth for scoring, weak concepts and
            recommendations. Its rules will remain unchanged when connected.
          </p>
        </Panel>
        <Panel className="sm:col-span-2">
          <h2 className="text-lg font-semibold">Prototype vs. working system</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            This interface is a{" "}
            <strong className="text-lime">visual and learning-material preview</strong>. Student
            records, assessments, analysis and practice await the existing Flask API contracts. Your
            SQLite database and backend functionality will remain unchanged.
          </p>
        </Panel>
      </div>
    </div>
  );
}
