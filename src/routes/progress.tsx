import { useQueries, useQuery } from "@tanstack/react-query";
import { StudyMascot } from "@/components/cognitara/StudyMascot";
import { TreeGrowthCard } from "@/components/cognitara/TreeGrowthCard";
import type { TopicSummary } from "@/lib/cognitara/api";
import { computeGrowth } from "@/lib/cognitara/growth";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Empty, ErrorState, Loading, RequireStudent, TopicTabs, WithTopics, topicSearch } from "@/components/cognitara/Api";
import { Bar, PageHeader, Panel, btn } from "@/components/cognitara/ui";
import { qk } from "@/lib/cognitara/queries";
import { pageMeta } from "@/lib/cognitara/seo";

export const Route = createFileRoute("/progress")({
  validateSearch: topicSearch,
  head: () => pageMeta("Progress Tracking", "Diagnostic to practice improvement by concept."),
  component: Page,
});

function Page() {
  const { topic } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <PageHeader eyebrow="Stage 07 · Progress" title="Progress tracking" />
      <RequireStudent>
        {() => (
          <WithTopics topic={topic}>
            {(topics, sel) => (
              <>
                <GrowthSection topics={topics} />
                <Panel className="mb-8">
                  <h2 className="mb-4 font-semibold">Latest score by topic</h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {topics.map((t) => (
                      <div key={t.key}>
                        <div className="mb-1 flex justify-between text-sm"><span>{t.name}</span>
                          <span className="text-muted-foreground">{t.latest_percentage != null ? `${t.latest_percentage}% · ${t.attempt_count} attempts` : "Not attempted"}</span></div>
                        <Bar pct={t.latest_percentage ?? 0} />
                      </div>
                    ))}
                  </div>
                </Panel>
                <TopicTabs topics={topics} value={sel} onChange={(k) => void navigate({ to: ".", search: { topic: k } })} />
                <Body topic={sel} />
              </>
            )}
          </WithTopics>
        )}
      </RequireStudent>
    </div>
  );
}

function Body({ topic }: { topic: string }) {
  const p = useQuery(qk.progress(topic));
  if (p.isPending) return <Loading />;
  if (p.isError) return <ErrorState error={p.error} retry={() => void p.refetch()} />;
  const d = p.data;
  if (!d.counts.attempt_count)
    return <Empty title={`No attempts in ${d.topic_name} yet`}><Link to="/assessment" search={{ topic }} className={`${btn} mt-4`}>Take the diagnostic</Link></Empty>;
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel>
        <h2 className="font-semibold">Attempts</h2>
        <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
          {[["Total", d.counts.attempt_count], ["Diagnostic", d.counts.diagnostic_count], ["Practice", d.counts.practice_count]].map(([l, v]) => (
            <div key={l}><dt className="text-xs text-muted-foreground">{l}</dt><dd className="font-display text-2xl font-semibold text-mint">{v}</dd></div>
          ))}
        </dl>
      </Panel>
      <Panel className="lg:col-span-2">
        <h2 className="font-semibold">Diagnostic → practice</h2>
        {d.comparison ? (
          <>
            <p className="mt-3 font-display text-3xl font-semibold">{d.comparison.initial_percentage}% → <span className="text-glow">{d.comparison.latest_percentage}%</span></p>
            <p className="mt-2 text-sm text-muted-foreground">{d.comparison.message}</p>
          </>
        ) : <p className="mt-3 text-sm text-muted-foreground">Complete practice after a diagnostic to see a comparison.</p>}
      </Panel>
      <Panel className="lg:col-span-3">
        <h2 className="mb-4 font-semibold">Concept improvement</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {d.concepts.map((c) => (
            <div key={c.concept} className="rounded-xl border border-border bg-background/40 p-4">
              <p className="flex justify-between gap-2 text-sm font-medium"><span>{c.name}</span>
                <span className="capitalize text-mint">{c.status}{c.was_weak ? " · was weak" : ""}</span></p>
              <p className="mt-3 text-xs text-muted-foreground">Diagnostic {c.diagnostic_percentage ?? "—"}%</p>
              <Bar pct={c.diagnostic_percentage ?? 0} tone={c.was_weak ? "weak" : "glow"} />
              <p className="mt-2 text-xs text-muted-foreground">Practice {c.practice_percentage ?? "—"}%</p>
              <Bar pct={c.practice_percentage ?? 0} />
            </div>
          ))}
        </div>
      </Panel>
      <p className="text-xs text-muted-foreground lg:col-span-3">Completed learning approaches will appear once the learning-approach API contract is supplied.</p>
    </div>
  );
}

function GrowthSection({ topics }: { topics: TopicSummary[] }) {
  const historyQueries = useQueries({ queries: topics.map((t) => qk.history(t.key)) });
  const historyRows = historyQueries.flatMap((q) => q.data?.question_results ?? []);
  const growth = computeGrowth(topics, historyRows, 70);
  const scores = topics.map((t) => t.latest_percentage).filter((s): s is number => s != null);
  const latestPct = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  return (
    <>
      <TreeGrowthCard growth={growth} />
      <StudyMascot growth={growth} latestPct={latestPct} />
    </>
  );
}
