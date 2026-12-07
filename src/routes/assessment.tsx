import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import {
  ErrorState,
  Loading,
  RequireStudent,
  TopicTabs,
  WithTopics,
  topicSearch,
} from "@/components/cognitara/Api";
import { QuestionCard, Score } from "@/components/cognitara/Quiz";
import { Bar, PageHeader, Panel, btn, btnGhost } from "@/components/cognitara/ui";
import { api, pct, type SubmitResponse } from "@/lib/cognitara/api";
import { pageMeta } from "@/lib/cognitara/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/assessment")({
  validateSearch: topicSearch,
  head: () => pageMeta("Diagnostic Assessment", "Take the COGNITARA topic diagnostic."),
  component: Page,
});

function Page() {
  const { topic } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <div className="mx-auto max-w-4xl px-5 py-14">
      <PageHeader eyebrow="Stage 03 · Diagnostic" title="Diagnostic assessment" />
      <RequireStudent>
        {(student) => (
          <WithTopics topic={topic}>
            {(topics, sel) => (
              <>
                <TopicTabs
                  topics={topics}
                  value={sel}
                  onChange={(k) => void navigate({ to: ".", search: { topic: k } })}
                />
                <Diagnostic key={sel} student={student} topic={sel} />
              </>
            )}
          </WithTopics>
        )}
      </RequireStudent>
    </div>
  );
}

function Diagnostic({ student, topic }: { student: string; topic: string }) {
  const qc = useQueryClient();
  const quiz = useQuery({
    queryKey: ["quiz", "diagnostic", topic],
    queryFn: () => api.quiz("diagnostic", topic),
    retry: false,
    staleTime: Infinity,
  });
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const submit = useMutation({
    mutationFn: () =>
      api.submit(
        student,
        "diagnostic",
        topic,
        Object.entries(answers).map(([id, answer]) => ({ id, answer })),
      ),
    onSuccess: () => qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "quiz" }),
  });

  if (quiz.isPending) return <Loading label="Loading diagnostic questions" />;
  if (quiz.isError) return <ErrorState error={quiz.error} retry={() => void quiz.refetch()} />;
  if (submit.data) return <Result r={submit.data} />;
  const qs = quiz.data.questions;
  const q = qs[i];
  if (!q) return <ErrorState error={new Error("The backend returned no questions.")} />;
  const done = qs.every((x) => answers[x.id]);

  return (
    <div className="animate-fade-up">
      <div className="mb-4 flex items-center gap-4">
        <Bar pct={Math.round((Object.keys(answers).length / qs.length) * 100)} />
        <span className="shrink-0 text-xs text-muted-foreground">
          {Object.keys(answers).length}/{qs.length} answered
        </span>
      </div>
      <nav className="mb-5 flex flex-wrap gap-2" aria-label="Question navigation">
        {qs.map((x, n) => (
          <button
            key={x.id}
            onClick={() => setI(n)}
            aria-current={n === i}
            aria-label={`Question ${n + 1}`}
            className={cn(
              "size-9 rounded-full border border-border text-sm",
              answers[x.id] && "border-primary/60 bg-primary/15 text-mint",
              n === i && "ring-2 ring-ring",
            )}
          >
            {n + 1}
          </button>
        ))}
      </nav>
      <QuestionCard
        q={q}
        index={i}
        total={qs.length}
        selected={answers[q.id]}
        disabled={submit.isPending}
        onSelect={(k) => setAnswers((a) => ({ ...a, [q.id]: k }))}
      />
      <div className="mt-6 flex flex-wrap justify-between gap-3">
        <button className={btnGhost} disabled={i === 0} onClick={() => setI(i - 1)}>
          <ArrowLeft className="size-4" /> Previous
        </button>
        {i < qs.length - 1 ? (
          <button className={btn} onClick={() => setI(i + 1)}>
            Next <ArrowRight className="size-4" />
          </button>
        ) : (
          <button
            className={btn}
            disabled={!done || submit.isPending}
            onClick={() => submit.mutate()}
          >
            {submit.isPending && <Loader2 className="size-4 animate-spin" />}
            Submit assessment
          </button>
        )}
      </div>
      {!done && i === qs.length - 1 && (
        <p className="mt-3 text-right text-xs text-muted-foreground">Answer every question to submit.</p>
      )}
      {submit.isError && <ErrorState error={submit.error} />}
    </div>
  );
}

function Result({ r }: { r: SubmitResponse }) {
  return (
    <Panel className="animate-fade-up">
      <p className="text-sm text-muted-foreground">{r.topic_name} diagnostic saved</p>
      <Score score={r.score} total={r.total} percentage={r.percentage} />
      <div className="mt-6 grid gap-3">
        {Object.entries(r.category_scores).map(([k, s]) => {
          const p = pct(s);
          return (
            <div key={k}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{r.explanations.find((e) => e.category === k)?.category_name ?? k}</span>
                <span className="text-muted-foreground">{p}%</span>
              </div>
              <Bar pct={p} tone={r.weak_areas.includes(k) ? "weak" : "glow"} />
            </div>
          );
        })}
      </div>
      {r.next_step && <p className="mt-6 text-sm text-mint">{r.next_step.message}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/analysis" search={{ topic: r.topic }} className={btn}>
          View full analysis <ArrowRight className="size-4" />
        </Link>
        <Link to="/learn" search={{ topic: r.topic }} className={btnGhost}>
          Choose a learning approach
        </Link>
      </div>
    </Panel>
  );
}
