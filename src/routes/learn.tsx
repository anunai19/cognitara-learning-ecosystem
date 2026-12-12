import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { ErrorState, Loading, TopicTabs, WithTopics } from "@/components/cognitara/Api";
import { ApproachCard } from "@/components/cognitara/Sections";
import { CodeBlock, PageHeader, Panel, btn } from "@/components/cognitara/ui";
import type { Concept } from "@/lib/cognitara/api";
import { APPROACHES, type Approach } from "@/lib/cognitara/content";
import { qk } from "@/lib/cognitara/queries";
import { pageMeta } from "@/lib/cognitara/seo";
import { useCognitara } from "@/lib/cognitara/store";
import { cn } from "@/lib/utils";

const isApproach = (v: unknown): v is Approach => APPROACHES.some((a) => a.id === v);

export const Route = createFileRoute("/learn")({
  validateSearch: (s: Record<string, unknown>): { approach?: Approach; topic?: string; concept?: string } => ({
    ...(isApproach(s["approach"]) ? { approach: s["approach"] } : {}),
    ...(typeof s["topic"] === "string" ? { topic: s["topic"] } : {}),
    ...(typeof s["concept"] === "string" ? { concept: s["concept"] } : {}),
  }),
  head: () => pageMeta("Learning Approaches", "Learn weak concepts visually, step by step or through dry runs."),
  component: Learn,
});

function Learn() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { approach: saved, setApproach } = useCognitara();
  const approach = search.approach ?? saved ?? "visual";
  return (
    <div className="mx-auto max-w-7xl px-5 py-14">
      <PageHeader eyebrow="Stage 05 · Adaptive learning" title="Learn your way">
        Lesson content comes from your COGNITARA concept library. Weak concepts from your latest
        diagnostic are listed first.
      </PageHeader>
      <div className="grid gap-5 md:grid-cols-3">
        {APPROACHES.map((a) => (
          <ApproachCard
            key={a.id}
            id={a.id}
            selected={approach === a.id}
            onSelect={() => {
              setApproach(a.id);
              void navigate({ to: ".", search: (p) => ({ ...p, approach: a.id }) });
            }}
          />
        ))}
      </div>
      <div className="mt-12">
        <WithTopics topic={search.topic}>
          {(topics, sel) => (
            <>
              <TopicTabs
                topics={topics}
                value={sel}
                onChange={(k) => void navigate({ to: ".", search: (p) => ({ ...(p.approach ? { approach: p.approach } : {}), topic: k }) })}
              />
              <Lesson topic={sel} approach={approach} concept={search.concept} />
            </>
          )}
        </WithTopics>
      </div>
    </div>
  );
}

function Lesson({ topic, approach, concept }: { topic: string; approach: Approach; concept: string | undefined }) {
  const navigate = Route.useNavigate();
  const c = useQuery(qk.concepts(topic));
  const analysis = useQuery({ ...qk.analysis(topic), retry: false });
  if (c.isPending) return <Loading label="Loading concept content" />;
  if (c.isError) return <ErrorState error={c.error} retry={() => void c.refetch()} />;
  const weak = analysis.data?.analysis?.weak_areas ?? [];
  const list = [...c.data.concepts].sort((a, b) => Number(weak.includes(b.key)) - Number(weak.includes(a.key)));
  const cur = list.find((x) => x.key === concept) ?? list[0];
  if (!cur) return <ErrorState error={new Error("No concepts returned for this topic.")} />;
  return (
    <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <nav aria-label="Concepts" className="flex flex-col gap-2">
        {list.map((x) => (
          <button
            key={x.key}
            onClick={() => void navigate({ to: ".", search: (p) => ({ ...p, concept: x.key }) })}
            aria-current={x.key === cur.key}
            className={cn(
              "rounded-xl border border-border bg-secondary/50 px-4 py-3 text-left text-sm",
              x.key === cur.key && "border-primary bg-primary/15",
            )}
          >
            {x.name}
            {weak.includes(x.key) && <span className="ml-2 text-xs text-destructive">weak</span>}
          </button>
        ))}
      </nav>
      <div key={`${cur.key}-${approach}`} className="animate-fade-up">
        {approach === "visual" && <Visual c={cur} all={list} />}
        {approach === "stepwise" && <Stepwise c={cur} />}
        {approach === "dryrun" && <DryRun c={cur} />}
        <div className="mt-8 flex justify-end">
          <Link to="/practice" search={{ topic }} className={btn}>
            Continue to practice <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function Checks({ items }: { items: string[] }) {
  const [done, setDone] = useState<Record<number, boolean>>({});
  return (
    <ul className="grid gap-2">
      {items.map((x, i) => (
        <li key={x}>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-1 accent-[var(--primary)]" checked={!!done[i]} onChange={() => setDone({ ...done, [i]: !done[i] })} />
            {x}
          </label>
        </li>
      ))}
    </ul>
  );
}

function Visual({ c, all }: { c: Concept; all: Concept[] }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Panel className="md:col-span-2">
        <h3 className="mb-5 text-lg font-semibold">Concept map</h3>
        <div className="flex flex-col items-center gap-1">
          {all.map((x, i) => (
            <div key={x.key} className="flex w-full flex-col items-center">
              <span className={cn("w-full max-w-md rounded-xl border px-4 py-3 text-center text-sm", x.key === c.key ? "border-primary bg-primary/20 text-mint shadow-glow" : "border-border bg-background/40 text-muted-foreground")}>
                {x.short || x.name}
              </span>
              {i < all.length - 1 && <ArrowDown className="my-1 size-4 text-mint" />}
            </div>
          ))}
        </div>
      </Panel>
      <Panel><h3 className="font-semibold">In one picture</h3><p className="mt-2 text-muted-foreground">{c.summary}</p></Panel>
      <Panel><h3 className="font-semibold text-lime">Worked example</h3><p className="mt-2 whitespace-pre-line text-muted-foreground">{c.example}</p></Panel>
      <Panel>
        <h3 className="mb-3 font-semibold">Key takeaways</h3>
        <div className="flex flex-wrap gap-2">{c.key_terms.map((t) => <span key={t} className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-sm text-mint">{t}</span>)}</div>
      </Panel>
      <Panel><h3 className="mb-3 font-semibold">Understanding check</h3><Checks items={c.checklist} /></Panel>
    </div>
  );
}

function Stepwise({ c }: { c: Concept }) {
  const steps = [
    ["What it means", c.summary],
    ["How it works", c.explanation],
    ["Example", c.example],
  ] as const;
  return (
    <div className="grid gap-5">
      {steps.map(([t, b], i) => (
        <Panel key={t}><p className="font-mono text-xs text-lime">0{i + 1}</p><h3 className="mt-1 text-lg font-semibold">{t}</h3><p className="mt-2 whitespace-pre-line text-muted-foreground">{b}</p></Panel>
      ))}
      <Panel><h3 className="mb-3 font-semibold">Terminology</h3><ul className="grid gap-1 text-sm text-muted-foreground">{c.key_terms.map((t) => <li key={t}>• {t}</li>)}</ul></Panel>
      {c.example_code && <Panel><h3 className="mb-3 font-semibold">Syntax</h3><CodeBlock code={c.example_code} /></Panel>}
      <Panel><h3 className="mb-3 font-semibold">Avoid common mistakes — check yourself</h3><Checks items={c.checklist} /></Panel>
    </div>
  );
}

function DryRun({ c }: { c: Concept }) {
  const lines = c.example_code ? c.example_code.split("\n") : [];
  const [step, setStep] = useState(0);
  const [reveal, setReveal] = useState(false);
  return (
    <div className="grid gap-5">
      {lines.length > 0 && (
        <Panel>
          <h3 className="mb-3 font-semibold">Line-by-line walkthrough</h3>
          <pre className="overflow-x-auto rounded-xl border border-border bg-background/80 p-4 font-mono text-sm">
            {lines.map((l, i) => {
              const [code, note] = l.split(/\s#\s?/);
              return (
                <div key={i} className={cn("grid grid-cols-[2rem_minmax(0,1fr)] rounded px-1", i === step && "bg-primary/20")}>
                  <span className="text-muted-foreground">{i + 1}</span>
                  <span className={i === step ? "text-lime" : "text-mint"}>
                    {code}
                    {note && i <= step && <span className="ml-3 text-muted-foreground"># {note}</span>}
                  </span>
                </div>
              );
            })}
          </pre>
          <div className="mt-3 flex gap-2">
            <button className="rounded-full border border-border px-4 py-1.5 text-sm" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
            <button className="rounded-full border border-primary px-4 py-1.5 text-sm text-mint" disabled={step >= lines.length - 1} onClick={() => setStep(step + 1)}>Next line</button>
          </div>
        </Panel>
      )}
      <Panel>
        <h3 className="font-semibold">Predict the result</h3>
        <p className="mt-2 text-sm text-muted-foreground">Trace the code above, then reveal the worked example.</p>
        <button className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-mint" onClick={() => setReveal(!reveal)}>
          {reveal ? <EyeOff className="size-4" /> : <Eye className="size-4" />} {reveal ? "Hide" : "Reveal"}
        </button>
        {reveal && <p className="mt-3 whitespace-pre-line rounded-lg bg-primary/10 p-3 font-mono text-sm text-lime">{c.example}</p>}
      </Panel>
      <Panel className="border-lime/30"><h3 className="font-semibold text-lime">Practical challenge</h3><p className="mt-2 text-muted-foreground">{c.practice}</p></Panel>
    </div>
  );
}
