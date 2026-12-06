import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, PenLine } from "lucide-react";
import { useState } from "react";
import {
  APPROACHES,
  TOPICS,
  topicById,
  type Approach,
  type Topic,
  type TopicId,
} from "@/lib/cognitara/content";
import { pageMeta } from "@/lib/cognitara/seo";
import { useCognitara } from "@/lib/cognitara/store";
import { ApproachCard } from "@/components/cognitara/Sections";
import { CodeBlock, PageHeader, Panel, btn } from "@/components/cognitara/ui";
import { cn } from "@/lib/utils";

const isApproach = (v: unknown): v is Approach => APPROACHES.some((a) => a.id === v);
const isTopic = (v: unknown): v is TopicId => TOPICS.some((t) => t.id === v);

export const Route = createFileRoute("/learn")({
  validateSearch: (s: Record<string, unknown>): { approach?: Approach; topic?: TopicId } => ({
    ...(isApproach(s["approach"]) ? { approach: s["approach"] } : {}),
    ...(isTopic(s["topic"]) ? { topic: s["topic"] } : {}),
  }),
  head: () =>
    pageMeta(
      "Adaptive Learning",
      "Learn your weak concepts conceptually, visually or practically.",
    ),
  component: Learn,
});

function Learn() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { approach: saved, setApproach } = useCognitara();
  const weak: TopicId[] = [];
  const approach = search.approach ?? saved ?? null;
  const topicId = search.topic ?? null;
  const [started, setStarted] = useState(false);
  const topicChoices = weak.length ? weak : TOPICS.map((t) => t.id);

  return (
    <div className="mx-auto max-w-7xl px-5 py-14">
      <PageHeader eyebrow="Stage 05 · Adaptive learning" title="Learn your way">
        Explore authored topic material. Personalised weak-topic selection awaits your Flask
        assessment data.
      </PageHeader>
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
        1 · Learning approach
      </h2>
      <div className="grid gap-5 md:grid-cols-3">
        {APPROACHES.map((a) => (
          <ApproachCard
            key={a.id}
            id={a.id}
            selected={approach === a.id}
            onSelect={() => {
              setApproach(a.id);
              setStarted(false);
              navigate({ to: ".", search: (p) => ({ ...p, approach: a.id }) });
            }}
          />
        ))}
      </div>
      <h2 className="mb-2 mt-12 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
        2 · {weak.length ? "Your weak topics" : "Choose a topic"}
      </h2>
      {!weak.length && (
        <p className="mb-4 text-sm text-muted-foreground">
          Authored lesson preview — these topics are not assessment recommendations.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {topicChoices.map((id) => (
          <Button
            variant="bare"
            key={id}
            aria-pressed={topicId === id}
            onClick={() => {
              setStarted(false);
              navigate({ to: ".", search: (p) => ({ ...p, topic: id }) });
            }}
            className={cn(
              "rounded-full border border-border bg-secondary/60 px-5 py-2.5 text-sm transition-colors hover:border-primary/50",
              topicId === id && "border-primary bg-primary/15 text-mint",
            )}
          >
            {topicById(id).name}
          </Button>
        ))}
      </div>
      {approach && topicId && (
        <div className="mt-12">
          {!started ? (
            <Panel className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm text-muted-foreground">Ready</p>
                <p className="font-display text-xl font-semibold">
                  {topicById(topicId).name} · {APPROACHES.find((a) => a.id === approach)?.name}
                </p>
              </div>
              <Button variant="bare" className={btn} onClick={() => setStarted(true)}>
                Start Learning
              </Button>
            </Panel>
          ) : (
            <div className="animate-fade-up">
              {approach === "conceptual" && <Conceptual t={topicById(topicId)} />}
              {approach === "visual" && <Visual t={topicById(topicId)} />}
              {approach === "practical" && <Practical t={topicById(topicId)} />}
              <div className="mt-8 flex justify-end">
                <Link to="/practice" className={btn}>
                  Continue to Practice <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Conceptual({ t }: { t: Topic }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {t.conceptual.sections.map((s, i) => (
        <Panel key={s.title}>
          <p className="font-mono text-xs text-lime">0{i + 1}</p>
          <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
          <p className="mt-2 text-muted-foreground">{s.body}</p>
        </Panel>
      ))}
      <Panel className="border-lime/30">
        <h3 className="text-lg font-semibold text-lime">Real-world analogy</h3>
        <p className="mt-2 text-muted-foreground">{t.conceptual.analogy}</p>
      </Panel>
      <Panel>
        <h3 className="mb-3 text-lg font-semibold">Code example</h3>
        <CodeBlock code={t.conceptual.code} />
      </Panel>
    </div>
  );
}

function Visual({ t }: { t: Topic }) {
  const v = t.visual;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel>
        <h3 className="mb-5 text-lg font-semibold">{v.flowTitle}</h3>
        <ol className="flex flex-col items-center gap-1">
          {v.flow.map((f, i) => (
            <li key={f} className="flex w-full flex-col items-center">
              <span className="w-full max-w-sm rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-center text-sm">
                {f}
              </span>
              {i < v.flow.length - 1 && <ArrowDown className="my-1 size-4 text-mint" />}
            </li>
          ))}
        </ol>
      </Panel>
      <Panel>
        <h3 className="mb-5 text-lg font-semibold">{v.stackTitle}</h3>
        <div className="space-y-2">
          {v.stack.map((s, i) => (
            <div
              key={s.label}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-background/50 px-4 py-3"
              style={{ marginLeft: `${i * 6}px` }}
            >
              <code className="truncate font-mono text-mint">{s.label}</code>
              <span className="text-sm text-muted-foreground">{s.detail}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Read top to bottom: the first row resolves first, and each value flows to the row below.
        </p>
      </Panel>
      <Panel className="lg:col-span-2">
        <h3 className="mb-5 text-lg font-semibold">Step-by-step execution</h3>
        <ol className="grid gap-4 md:grid-cols-5">
          {v.steps.map((s, i) => (
            <li key={s} className="relative rounded-xl border border-border bg-background/40 p-4">
              <span className="mb-2 flex size-8 items-center justify-center rounded-full bg-glow font-display text-sm font-semibold text-primary-foreground">
                {i + 1}
              </span>
              <p className="text-sm text-muted-foreground">{s}</p>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}

function Practical({ t }: { t: Topic }) {
  const [shown, setShown] = useState<Record<number, boolean>>({});
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {t.practical.examples.map((e, i) => (
        <Panel key={e.title}>
          <h3 className="mb-3 font-semibold">{e.title}</h3>
          <CodeBlock code={e.code} />
          {shown[i] ? (
            <div className="mt-3">
              <p className="mb-1 text-xs uppercase tracking-widest text-muted-foreground">Output</p>
              <pre className="rounded-lg bg-primary/10 p-3 font-mono text-sm text-lime">
                {e.output}
              </pre>
            </div>
          ) : (
            <Button
              variant="bare"
              className="mt-3 text-sm font-semibold text-mint hover:underline"
              onClick={() => setShown({ ...shown, [i]: true })}
            >
              Predict, then reveal output
            </Button>
          )}
        </Panel>
      ))}
      <Panel className="lg:col-span-3">
        <h3 className="mb-4 flex items-center gap-2 font-semibold">
          <PenLine className="size-4 text-lime" />
          Hands-on exercises
        </h3>
        <ol className="grid gap-3 md:grid-cols-3">
          {t.practical.exercises.map((x, i) => (
            <li key={x} className="rounded-xl border border-border bg-background/40 p-4 text-sm">
              <span className="font-mono text-lime">#{i + 1}</span> {x}
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
