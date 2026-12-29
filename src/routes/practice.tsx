import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2, RotateCcw } from "lucide-react";
import { useState } from "react";
import {
  Empty,
  ErrorState,
  Loading,
  RequireStudent,
  TopicTabs,
  WithTopics,
  topicSearch,
} from "@/components/cognitara/Api";
import { BigOShowdown } from "@/components/cognitara/BigOShowdown";
import { QuestionCard, Score } from "@/components/cognitara/Quiz";
import { PageHeader, Panel, btn, btnGhost } from "@/components/cognitara/ui";
import { api, ApiError, type CheckResponse, type Question } from "@/lib/cognitara/api";
import { pageMeta } from "@/lib/cognitara/seo";

export const Route = createFileRoute("/practice")({
  validateSearch: topicSearch,
  head: () => pageMeta("Adaptive Practice", "Practise your weak concepts with instant feedback."),
  component: Page,
});

function Page() {
  const { topic } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <div className="mx-auto max-w-4xl px-5 py-14">
      <PageHeader eyebrow="Stage 06 · Adaptive practice" title="Targeted practice" />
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
                <Practice key={sel} student={student} topic={sel} />
              </>
            )}
          </WithTopics>
        )}
      </RequireStudent>
      <BigOShowdown />
    </div>
  );
}

function Practice({ student, topic }: { student: string; topic: string }) {
  const qc = useQueryClient();
  const quiz = useQuery({
    queryKey: ["quiz", "practice", topic],
    queryFn: () => api.quiz("practice", topic),
    retry: false,
  });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const submit = useMutation({
    mutationFn: () =>
      api.submit(student, "practice", topic, Object.entries(answers).map(([id, answer]) => ({ id, answer }))),
    onSuccess: () => qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "quiz" }),
  });

  if (quiz.isPending) return <Loading label="Preparing practice questions" />;
  if (quiz.isError)
    return quiz.error instanceof ApiError && quiz.error.status === 400 ? (
      <Empty title="No practice assigned for this topic">
        <p>{quiz.error.message}</p>
        <p className="mt-1">Practice is prepared after a diagnostic finds weak concepts.</p>
        <Link to="/assessment" search={{ topic }} className={`${btn} mt-4`}>
          Take the diagnostic
        </Link>
      </Empty>
    ) : (
      <ErrorState error={quiz.error} retry={() => void quiz.refetch()} />
    );
  const qs = quiz.data.questions;
  if (!qs.length) return <Empty title="No practice questions were assigned" />;

  if (submit.data)
    return (
      <Panel>
        <p className="text-sm text-muted-foreground">Practice saved</p>
        <Score score={submit.data.score} total={submit.data.total} percentage={submit.data.percentage} />
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/progress" search={{ topic }} className={btn}>
            See your progress
          </Link>
          <button className={btnGhost} onClick={() => { submit.reset(); setAnswers({}); void quiz.refetch(); }}>
            Practise again
          </button>
        </div>
      </Panel>
    );

  return (
    <div className="grid gap-6">
      <p className="text-sm text-muted-foreground">{quiz.data.adaptive_basis.rule}</p>
      {qs.map((q, i) => (
        <PracticeItem
          key={q.id}
          q={q}
          i={i}
          total={qs.length}
          topic={topic}
          onAnswered={(k) => setAnswers((a) => ({ ...a, [q.id]: k }))}
        />
      ))}
      <button
        className={`${btn} justify-self-start`}
        disabled={Object.keys(answers).length < qs.length || submit.isPending}
        onClick={() => submit.mutate()}
      >
        {submit.isPending && <Loader2 className="size-4 animate-spin" />}
        Submit practice
      </button>
      {submit.isError && <ErrorState error={submit.error} />}
    </div>
  );
}

function PracticeItem({
  q, i, total, topic, onAnswered,
}: { q: Question; i: number; total: number; topic: string; onAnswered: (k: string) => void }) {
  const [sel, setSel] = useState<string>();
  const [fb, setFb] = useState<CheckResponse>();
  const check = useMutation({
    mutationFn: (k: string) => api.check(topic, q.id, k),
    onSuccess: (r, k) => { setFb(r); onAnswered(k); },
  });
  return (
    <div>
      <QuestionCard
        q={q} index={i} total={total} selected={sel}
        disabled={!!fb || check.isPending}
        {...(fb ? { correct: fb.correct_answer } : {})}
        onSelect={(k) => { setSel(k); check.mutate(k); }}
      />
      {check.isError && <ErrorState error={check.error} />}
      {fb && (
        <div className={`mt-3 rounded-xl border p-4 text-sm ${fb.is_correct ? "border-primary/50 bg-primary/10" : "border-destructive/50 bg-destructive/10"}`}>
          <p className="font-semibold">{fb.is_correct ? "Correct" : `Not quite — correct answer: ${fb.correct_answer}`}</p>
          <p className="mt-1 text-muted-foreground">{fb.explanation}</p>
          {!fb.is_correct && (
            <button className="mt-2 inline-flex items-center gap-1 font-semibold text-mint hover:underline" onClick={() => { setFb(undefined); setSel(undefined); }}>
              <RotateCcw className="size-3.5" /> Retry
            </button>
          )}
        </div>
      )}
    </div>
  );
}
