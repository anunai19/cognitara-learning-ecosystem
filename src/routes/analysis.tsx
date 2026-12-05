import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Lightbulb, X } from "lucide-react";
import { ASSESSMENT, topicById } from "@/lib/cognitara/content";
import { recommendations } from "@/lib/cognitara/recommend";
import { pageMeta } from "@/lib/cognitara/seo";
import { useCognitara } from "@/lib/cognitara/store";
import { NoAssessment } from "@/components/cognitara/Empty";
import { Bar, DemoBadge, PageHeader, Panel, Ring, btn } from "@/components/cognitara/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/analysis")({
  head: () => pageMeta("Intelligent Analysis", "Your topic-wise performance, weak concepts and recommendations."),
  component: AnalysisPage,
});

function AnalysisPage() {
  const { assessments, approach, sample } = useCognitara();
  const last = assessments.at(-1);
  if (!last) return <div className="px-5 py-20"><NoAssessment what="analysis" /></div>;
  const a = last.analysis;
  const qs = ASSESSMENT.filter((q) => q.id in last.answers || a.topics.some((t) => t.topicId === q.topicId));
  return (
    <div className="mx-auto max-w-7xl px-5 py-14">
      <PageHeader eyebrow="Stage 03–04 · Analysis" title="Your intelligent analysis"><div className="flex flex-wrap items-center gap-3">Assessment from {new Date(last.date).toLocaleDateString()} {sample ? <DemoBadge /> : null}</div></PageHeader>
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="flex flex-col items-center justify-center gap-4">
          <Ring pct={a.overall} size={170} label="overall" />
          <div className="flex gap-6 text-sm"><span className="text-mint">{a.correct} correct</span><span className="text-destructive">{a.total - a.correct} incorrect</span></div>
        </Panel>
        <Panel className="lg:col-span-2">
          <h2 className="mb-5 font-semibold">Topic-wise performance</h2>
          <div className="space-y-5">
            {a.topics.map((t) => (
              <div key={t.topicId}>
                <div className="mb-1.5 flex justify-between text-sm"><span>{topicById(t.topicId).name}</span><span className="text-muted-foreground">{t.correct}/{t.total} · {t.pct}%</span></div>
                <Bar pct={t.pct} tone={a.weak.includes(t.topicId) ? "weak" : "glow"} />
              </div>
            ))}
          </div>
        </Panel>
        <Panel><h2 className="mb-3 font-semibold text-mint">Strong concepts</h2>{a.strong.length ? <ul className="space-y-2">{a.strong.map((id) => <li key={id} className="flex items-center gap-2"><Check className="size-4 text-mint" />{topicById(id).name}</li>)}</ul> : <p className="text-sm text-muted-foreground">No topic reached 80% yet.</p>}</Panel>
        <Panel><h2 className="mb-3 font-semibold text-destructive">Weak concepts</h2>{a.weak.length ? <ul className="space-y-2">{a.weak.map((id) => <li key={id} className="flex items-center gap-2"><X className="size-4 text-destructive" />{topicById(id).name}</li>)}</ul> : <p className="text-sm text-muted-foreground">No weak topics — every topic is at 60% or above.</p>}</Panel>
        <Panel>
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><Lightbulb className="size-4 text-lime" />Recommendations</h2>
          <ul className="space-y-2 text-sm text-muted-foreground">{recommendations(a, approach).map((r) => <li key={r}>• {r}</li>)}</ul>
          <Link to="/learn" className={`${btn} mt-5 w-full`}>Choose a learning approach</Link>
        </Panel>
      </div>
      {Object.keys(last.answers).length > 0 && (
        <Panel className="mt-6">
          <h2 className="mb-4 font-semibold">Answer review</h2>
          <ul className="divide-y divide-border">
            {qs.map((q, n) => {
              const chosen = last.answers[q.id];
              const ok = chosen === q.answer;
              return (
                <li key={q.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 py-4">
                  <span className={cn("flex size-7 items-center justify-center rounded-full", ok ? "bg-primary/20 text-mint" : "bg-destructive/20 text-destructive")}>{ok ? <Check className="size-4" /> : <X className="size-4" />}</span>
                  <div className="min-w-0">
                    <p className="font-medium">{n + 1}. {q.prompt}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Your answer: {chosen === undefined ? "not answered" : q.options[chosen]} · Correct: <span className="text-mint">{q.options[q.answer]}</span></p>
                    {!ok && <p className="mt-1 text-sm text-muted-foreground">{q.explanation}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}
    </div>
  );
}
