import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Empty, ErrorState, Loading, RequireStudent, WithTopics } from "@/components/cognitara/Api";
import { Bar, PageHeader, Panel, btn, btnGhost } from "@/components/cognitara/ui";
import { qk } from "@/lib/cognitara/queries";
import { pageMeta } from "@/lib/cognitara/seo";

export const Route = createFileRoute("/dashboard")({
  head: () => pageMeta("Student Dashboard", "Your COGNITARA learning overview."),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-14">
      <RequireStudent>
        {(student) => (
          <WithTopics topic={undefined}>
            {(topics, def) => {
              const attempted = topics.filter((t) => t.attempt_count > 0);
              const focus = attempted.at(-1)?.key ?? def;
              return (
                <>
                  <PageHeader eyebrow="Dashboard" title={<>Welcome back, <span className="text-glow">{student}</span></>} />
                  <div className="grid gap-5 lg:grid-cols-3">
                    <Panel>
                      <p className="text-sm text-muted-foreground">Topics available</p>
                      <p className="font-display text-4xl font-semibold text-mint">{topics.length}</p>
                      <p className="mt-2 text-sm text-muted-foreground">{attempted.length} attempted</p>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <Link to="/topics" className={btn}>Start assessment</Link>
                        <Link to="/learn" className={btnGhost}>Learn</Link>
                      </div>
                    </Panel>
                    <Panel className="lg:col-span-2">
                      <h2 className="mb-4 font-semibold">Assessment performance</h2>
                      {attempted.length ? (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {attempted.map((t) => (
                            <Link key={t.key} to="/analysis" search={{ topic: t.key }} className="block">
                              <div className="mb-1 flex justify-between text-sm"><span>{t.name}</span><span className="text-muted-foreground">{t.latest_percentage ?? 0}%</span></div>
                              <Bar pct={t.latest_percentage ?? 0} />
                            </Link>
                          ))}
                        </div>
                      ) : <p className="text-sm text-muted-foreground">No assessments yet — choose a topic to begin.</p>}
                    </Panel>
                    {attempted.length > 0 && <Focus topic={focus} name={topics.find((t) => t.key === focus)?.name ?? focus} />}
                  </div>
                </>
              );
            }}
          </WithTopics>
        )}
      </RequireStudent>
    </div>
  );
}

function Focus({ topic, name }: { topic: string; name: string }) {
  const a = useQuery(qk.analysis(topic));
  const h = useQuery(qk.history(topic));
  return (
    <>
      <Panel>
        <h2 className="mb-3 font-semibold">Weak concepts · {name}</h2>
        {a.isPending ? <Loading /> : a.isError ? <ErrorState error={a.error} /> : a.data.analysis?.weak_area_names.length ? (
          <ul className="grid gap-2">{a.data.analysis.weak_area_names.map((n) => <li key={n} className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm">{n}</li>)}</ul>
        ) : <p className="text-sm text-muted-foreground">No weak concepts recorded.</p>}
        <Link to="/practice" search={{ topic }} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-mint">Practise <ArrowRight className="size-4" /></Link>
      </Panel>
      <Panel className="lg:col-span-2">
        <h2 className="mb-3 font-semibold">Recent activity · {name}</h2>
        {h.isPending ? <Loading /> : h.isError ? <ErrorState error={h.error} /> : !h.data.question_results.length ? <Empty title="No activity yet" /> : (
          <ul className="grid gap-2 text-sm">
            {h.data.question_results.slice(-6).reverse().map((r) => (
              <li key={`${r.created_at}-${r.question_id}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-border pb-2">
                <span className="min-w-0 truncate capitalize">{r.stage} · {r.question_id} · {r.created_at}</span>
                <span className={r.is_correct ? "text-mint" : "text-destructive"}>{r.is_correct ? "Correct" : "Incorrect"}</span>
              </li>
            ))}
          </ul>
        )}
        <Link to="/history" search={{ topic }} className="mt-4 inline-flex text-sm font-semibold text-mint">Full history →</Link>
      </Panel>
    </>
  );
}
