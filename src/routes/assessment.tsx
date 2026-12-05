import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { analyse } from "@/lib/cognitara/analysis";
import { ASSESSMENT, TOPICS, type TopicId } from "@/lib/cognitara/content";
import { pageMeta } from "@/lib/cognitara/seo";
import { useCognitara } from "@/lib/cognitara/store";
import { CodeBlock, DemoBadge, PageHeader, Panel, btn, btnGhost } from "@/components/cognitara/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/assessment")({
  head: () => pageMeta("Diagnostic Assessment", "A topic-wise diagnostic assessment that maps what you know."),
  component: Assessment,
});

const LETTERS = ["A", "B", "C", "D"];

function Assessment() {
  const { addAssessment, name } = useCognitara();
  const [phase, setPhase] = useState<"select" | "test" | "done">("select");
  const [picked, setPicked] = useState<TopicId[]>(TOPICS.map((t) => t.id));
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const questions = useMemo(() => ASSESSMENT.filter((q) => picked.includes(q.topicId)), [picked]);
  const q = questions[i];
  const answered = Object.keys(answers).length;

  if (phase === "select") {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <PageHeader eyebrow="Stage 02 · Diagnostic" title={name ? `Ready, ${name}? Choose your topics` : "Choose your topics"}>Each topic has 3 multiple-choice questions. Take your time — there's no timer.</PageHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          {TOPICS.map((t) => {
            const on = picked.includes(t.id);
            return (
              <button key={t.id} type="button" aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== t.id) : [...picked, t.id])}
                className={cn("glass lift p-5 text-left", on && "border-primary shadow-glow")}>
                <div className="flex items-center justify-between"><h3 className="font-semibold">{t.name}</h3>{on && <CheckCircle2 className="size-5 text-mint" />}</div>
                <p className="mt-1 text-sm text-muted-foreground">{t.summary}</p>
              </button>
            );
          })}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <DemoBadge />
          <button className={btn} disabled={!picked.length} onClick={() => { setAnswers({}); setI(0); setPhase("test"); }}>Begin assessment · {picked.length * 3} questions</button>
        </div>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center animate-fade-up">
        <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-primary/15 shadow-glow"><CheckCircle2 className="size-10 text-mint" /></div>
        <h1 className="text-3xl font-semibold">Assessment complete</h1>
        <p className="mt-3 text-muted-foreground">You answered {answered} of {questions.length} questions. Your results are ready.</p>
        <Link to="/analysis" className={`${btn} mt-8`}>View intelligent analysis</Link>
      </div>
    );
  }

  if (!q) return null;
  const topic = TOPICS.find((t) => t.id === q.topicId);
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <div className="mb-6 flex items-center justify-between text-sm text-muted-foreground">
        <span>Question <strong className="text-foreground">{i + 1}</strong> of {questions.length}</span>
        <span className="rounded-full bg-secondary px-3 py-1 text-mint">{topic?.name}</span>
      </div>
      <div className="mb-8 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-glow transition-[width] duration-500" style={{ width: `${((i + 1) / questions.length) * 100}%` }} /></div>
      <Panel className="p-8">
        <h2 key={q.id} className="text-xl font-semibold animate-fade-up">{q.prompt}</h2>
        {q.code && <div className="mt-4"><CodeBlock code={q.code} /></div>}
        <div role="radiogroup" aria-label="Answer options" className="mt-6 grid gap-3">
          {q.options.map((opt, idx) => {
            const sel = answers[q.id] === idx;
            return (
              <button key={idx} role="radio" aria-checked={sel} onClick={() => setAnswers({ ...answers, [q.id]: idx })}
                className={cn("flex items-center gap-4 rounded-xl border border-border bg-background/40 px-4 py-3.5 text-left transition-colors hover:border-primary/50", sel && "border-primary bg-primary/10")}>
                <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg border border-border font-mono text-sm", sel && "border-primary bg-primary text-primary-foreground")}>{LETTERS[idx]}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      </Panel>
      <div className="mt-6 flex items-center justify-between gap-3">
        <button className={btnGhost} disabled={i === 0} onClick={() => setI(i - 1)}><ChevronLeft className="size-4" />Previous</button>
        {i < questions.length - 1 ? (
          <button className={btn} onClick={() => setI(i + 1)}>Next<ChevronRight className="size-4" /></button>
        ) : (
          <button className={btn} onClick={() => {
            addAssessment({ id: `a-${Date.now()}`, date: new Date().toISOString(), analysis: analyse(questions, answers), answers });
            setPhase("done");
          }}>Submit assessment</button>
        )}
      </div>
      {i === questions.length - 1 && answered < questions.length && <p className="mt-3 text-right text-xs text-muted-foreground">{questions.length - answered} unanswered — they'll count as incorrect.</p>}
    </div>
  );
}
