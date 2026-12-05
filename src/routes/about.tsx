import { createFileRoute } from "@tanstack/react-router";
import { pageMeta } from "@/lib/cognitara/seo";
import { PageHeader, Panel } from "@/components/cognitara/ui";

export const Route = createFileRoute("/about")({
  head: () => pageMeta("About", "About COGNITARA, an academic project in AI-guided adaptive learning."),
  component: About,
});

function About() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-16">
      <PageHeader eyebrow="About" title="Nature-inspired intelligence meets personalised education">
        COGNITARA is an academic project-based learning (PBL) initiative exploring how an adaptive system can evaluate a student's knowledge, find weak concepts and recommend the learning style that helps them grow.
      </PageHeader>
      <div className="grid gap-5 sm:grid-cols-2">
        <Panel><h2 className="text-lg font-semibold">Our idea</h2><p className="mt-2 text-sm text-muted-foreground">Every learner is different. Instead of one fixed lesson, COGNITARA diagnoses first, then teaches — conceptually, visually or practically.</p></Panel>
        <Panel><h2 className="text-lg font-semibold">How analysis works today</h2><p className="mt-2 text-sm text-muted-foreground">Scores are computed per topic. A topic below 60% is marked weak; 80% or more is strong. Recommendations follow from those results.</p></Panel>
        <Panel className="sm:col-span-2"><h2 className="text-lg font-semibold">Prototype vs. working system</h2><p className="mt-2 text-sm text-muted-foreground">This web interface currently runs in <strong className="text-lime">demo mode</strong>: assessments, analysis and practice are fully working, with results saved in your browser. It is designed to connect to the COGNITARA Flask backend, which will take over storage and analysis once linked.</p></Panel>
      </div>
    </div>
  );
}
