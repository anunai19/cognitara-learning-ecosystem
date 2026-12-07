import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import {
  Empty,
  ErrorState,
  Loading,
  RequireStudent,
  TopicTabs,
  WithTopics,
  topicSearch,
} from "@/components/cognitara/Api";
import { RecommendationList } from "@/components/cognitara/Quiz";
import { Bar, PageHeader, Panel, Ring, btn, btnGhost } from "@/components/cognitara/ui";
import { pct } from "@/lib/cognitara/api";
import { qk } from "@/lib/cognitara/queries";
import { pageMeta } from "@/lib/cognitara/seo";

export const Route = createFileRoute("/analysis")({
  validateSearch: topicSearch,
  head: () => pageMeta("Performance Analysis", "Your latest diagnostic score and weak concepts."),
  component: Page,
});

function Page() {
  const { topic } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <PageHeader eyebrow="Stage 04 · Analysis" title="Performance analysis" />
      <RequireStudent>
        {() => (
          <WithTopics topic={topic}>
            {(topics, sel) => (
              <>
                <TopicTabs
                  topics={topics}
                  value={sel}
                  onChange={(k) => void navigate({ to: ".", search: { topic: k } })}
                />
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
  const res = useQuery(qk.analysis(topic));
  const topics = useQuery(qk.topics);
  if (res.isPending) return <Loading />;
  if (res.isError) return <ErrorState error={res.error} retry={() => void res.refetch()} />;
  const a = res.data.analysis;
  if (!a)
    return (
      <Empty title="No diagnostic for this topic yet">
        <Link to="/assessment" search={{ topic }} className={`${btn} mt-4`}>
          Take the diagnostic
        </Link>
      </Empty>
    );
  const threshold = Math.round((topics.data?.threshold ?? 0.7) * 100);
  const names = topics.data?.topics.find((t) => t.key === topic)?.concepts ?? {};
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel className="flex flex-col items-center justify-center text-center">
        <Ring pct={a.percentage} label={`${a.score}/${a.total} correct`} />
        <p className="mt-4 text-sm text-muted-foreground">
          {a.topic_name}
          {a.created_at && ` · ${a.created_at}`}
        </p>
      </Panel>
      <Panel className="lg:col-span-2">
        <h2 className="mb-4 font-semibold">Concept-wise performance</h2>
        <div className="grid gap-4">
          {Object.entries(a.category_scores).map(([k, s]) => {
            const p = pct(s);
            const weak = a.weak_areas.includes(k);
            return (
              <div key={k}>
                <div className="mb-1 flex justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate">{names[k] ?? k}</span>
                  <span className={weak ? "text-destructive" : "text-mint"}>
                    {s.correct}/{s.total} · {p}%
                  </span>
                </div>
                <Bar pct={p} tone={weak ? "weak" : "glow"} />
                {weak && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Needs improvement: {p}% is below the {threshold}% proficiency threshold.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Panel>
      <Panel>
        <h2 className="mb-3 font-semibold">Weak concepts</h2>
        {a.weak_area_names.length ? (
          <ul className="grid gap-2">
            {a.weak_area_names.map((n) => (
              <li key={n} className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm">
                {n}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No concept fell below {threshold}%.</p>
        )}
        {a.next_step && <p className="mt-4 text-sm text-mint">{a.next_step.message}</p>}
        <div className="mt-5 flex flex-col gap-2">
          <Link to="/learn" search={{ topic }} className={btn}>
            Learn weak concepts <ArrowRight className="size-4" />
          </Link>
          {a.next_step?.ready && (
            <Link to="/practice" search={{ topic }} className={btnGhost}>
              Start adaptive practice
            </Link>
          )}
        </div>
      </Panel>
      <Panel className="lg:col-span-2">
        <h2 className="mb-3 font-semibold">Recommendations</h2>
        <RecommendationList items={a.recommendations} />
      </Panel>
      <Panel className="lg:col-span-3">
        <h2 className="mb-4 font-semibold">Question review</h2>
        <ol className="grid gap-3 md:grid-cols-2">
          {a.explanations.map((e) => (
            <li key={e.question_id} className="rounded-xl border border-border bg-background/40 p-4 text-sm">
              <p className="flex items-start gap-2 font-medium">
                {e.is_correct ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-mint" />
                ) : (
                  <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                )}
                {e.question ?? e.question_id}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Your answer {e.selected || "—"} · Correct {e.correct_answer}
              </p>
              <p className="mt-1 text-muted-foreground">{e.explanation}</p>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
