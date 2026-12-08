import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Empty, ErrorState, Loading, RequireStudent, TopicTabs, WithTopics, topicSearch } from "@/components/cognitara/Api";
import { PageHeader } from "@/components/cognitara/ui";
import { qk } from "@/lib/cognitara/queries";
import { pageMeta } from "@/lib/cognitara/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/history")({
  validateSearch: topicSearch,
  head: () => pageMeta("Learning History", "Previous diagnostic and practice answers."),
  component: Page,
});

function Page() {
  const { topic } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <PageHeader eyebrow="History" title="Learning history" />
      <RequireStudent>
        {() => (
          <WithTopics topic={topic}>
            {(topics, sel) => (
              <>
                <TopicTabs topics={topics} value={sel} onChange={(k) => void navigate({ to: ".", search: { topic: k } })} />
                <Body topic={sel} names={topics.find((t) => t.key === sel)?.concepts ?? {}} />
              </>
            )}
          </WithTopics>
        )}
      </RequireStudent>
    </div>
  );
}

const STAGES = ["all", "diagnostic", "practice"] as const;
const RESULTS = ["all", "correct", "incorrect"] as const;

function Body({ topic, names }: { topic: string; names: Record<string, string> }) {
  const h = useQuery(qk.history(topic));
  const [stage, setStage] = useState<(typeof STAGES)[number]>("all");
  const [result, setResult] = useState<(typeof RESULTS)[number]>("all");
  if (h.isPending) return <Loading />;
  if (h.isError) return <ErrorState error={h.error} retry={() => void h.refetch()} />;
  const rows = h.data.question_results.filter(
    (r) => (stage === "all" || r.stage === stage) && (result === "all" || r.is_correct === (result === "correct")),
  );
  const groups = new Map<string, typeof rows>();
  for (const r of rows) groups.set(`${r.created_at}|${r.stage}`, [...(groups.get(`${r.created_at}|${r.stage}`) ?? []), r]);
  const chip = (on: boolean) => cn("rounded-full border border-border px-3 py-1.5 text-xs capitalize", on && "border-primary bg-primary/15 text-mint");
  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2">
        {STAGES.map((s) => <button key={s} className={chip(stage === s)} onClick={() => setStage(s)}>{s}</button>)}
        <span className="mx-2 border-l border-border" />
        {RESULTS.map((s) => <button key={s} className={chip(result === s)} onClick={() => setResult(s)}>{s}</button>)}
      </div>
      {!rows.length ? (
        <Empty title="No recorded answers match" />
      ) : (
        <div className="grid gap-5">
          {[...groups.entries()].map(([k, list]) => {
            const [date, st] = k.split("|");
            const c = list.filter((r) => r.is_correct).length;
            return (
              <section key={k} className="glass p-5">
                <h2 className="mb-3 flex flex-wrap justify-between gap-2 font-semibold">
                  <span className="capitalize">{st} · {date}</span>
                  <span className="text-mint">{c}/{list.length} correct</span>
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs text-muted-foreground">
                      <tr><th className="py-1.5">Question</th><th>Concept</th><th>Selected</th><th>Correct</th><th>Result</th></tr>
                    </thead>
                    <tbody>
                      {list.map((r) => (
                        <tr key={r.question_id} className="border-t border-border">
                          <td className="py-2 font-mono">{r.question_id}</td>
                          <td>{names[r.category] ?? r.category}</td>
                          <td>{r.selected}</td><td>{r.correct_answer}</td>
                          <td className={r.is_correct ? "text-mint" : "text-destructive"}>{r.is_correct ? "Correct" : "Incorrect"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
