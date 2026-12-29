import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  ClipboardCheck,
  Code2,
  Eye,
  Gauge,
  Layers,
  LineChart,
  Search,
  Sprout,
  Target,
  UserPlus,
} from "lucide-react";
import { APPROACHES, type Approach } from "@/lib/cognitara/content";
import { Eyebrow } from "./ui";

export const STAGES = [
  {
    n: "01",
    title: "Student Onboarding",
    text: "Tell COGNITARA who you are so your path starts with you.",
    icon: UserPlus,
  },
  {
    n: "02",
    title: "Diagnostic Assessment",
    text: "A topic-wise test maps what you already know.",
    icon: ClipboardCheck,
  },
  {
    n: "03",
    title: "Performance Analysis",
    text: "Your existing assessment analysis reveals performance patterns.",
    icon: BarChart3,
  },
  {
    n: "04",
    title: "Weakness Identification",
    text: "Your existing analysis identifies concepts that need more care.",
    icon: Search,
  },
  {
    n: "05",
    title: "Adaptive Learning Selection",
    text: "Choose visual, step-by-step or dry-run learning.",
    icon: Layers,
  },
  {
    n: "06",
    title: "Targeted Practice",
    text: "Questions focused on your weak concepts, with instant feedback.",
    icon: Target,
  },
  {
    n: "07",
    title: "Progress Tracking",
    text: "Watch weak concepts turn into strengths over time.",
    icon: LineChart,
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24">
      <div className="mx-auto mb-16 max-w-2xl text-center">
        <Eyebrow>How it works</Eyebrow>
        <h2 className="text-3xl font-semibold sm:text-4xl">Seven stages. One growing path.</h2>
        <p className="mt-4 text-muted-foreground">
          Like roots finding water, COGNITARA follows your answers to the concepts that need the
          most care.
        </p>
      </div>
      <ol className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((s, i) => (
          <li
            key={s.n}
            className="glass lift group relative p-6 animate-fade-up"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <div className="mb-5 flex items-center justify-between">
              <span className="relative flex size-12 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-mint">
                <span className="absolute inset-0 rounded-full bg-primary/20 blur-md transition-opacity group-hover:opacity-100 opacity-40" />
                <s.icon className="relative size-5" />
              </span>
              <span className="font-display text-3xl font-semibold text-glow">{s.n}</span>
            </div>
            <h3 className="text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
          </li>
        ))}
        <li className="flex flex-col justify-center rounded-[var(--radius)] border border-dashed border-primary/40 p-6">
          <Sprout className="mb-3 size-7 text-lime" />
          <p className="font-display text-lg font-semibold">Ready to begin?</p>
          <Link to="/onboarding" className="mt-3 text-sm font-semibold text-mint hover:underline">
            Start stage 01 →
          </Link>
        </li>
      </ol>
    </section>
  );
}

const ICONS: Record<Approach, typeof Brain> = { stepwise: Brain, visual: Eye, dryrun: Code2 };
const ACCENT: Record<Approach, string> = {
  stepwise: "from-primary/30",
  visual: "from-mint/25",
  dryrun: "from-lime/25",
};

export function ApproachCard({
  id,
  selected,
  onSelect,
}: {
  id: Approach;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const a = APPROACHES.find((x) => x.id === id);
  if (!a) return null;
  const Icon = ICONS[id];
  const inner = (
    <>
      <div
        className={`pointer-events-none absolute inset-0 rounded-[var(--radius)] bg-linear-to-br ${ACCENT[id]} to-transparent opacity-60`}
      />
      <div className="relative">
        <div className="mb-6 inline-flex size-14 items-center justify-center rounded-2xl border border-border bg-background/60 text-mint animate-float">
          <Icon className="size-7" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime">{a.tagline}</p>
        <h3 className="mt-2 text-xl font-semibold">{a.name}</h3>
        <p className="mt-3 text-sm text-muted-foreground">{a.description}</p>
        <span className="mt-6 inline-flex text-sm font-semibold text-mint">
          {onSelect ? (selected ? "Selected ✓" : "Choose this approach →") : "Explore approach →"}
        </span>
      </div>
    </>
  );
  const cls = `glass lift relative flex h-auto min-h-[15rem] w-full flex-col items-start justify-start overflow-hidden whitespace-normal rounded-[var(--radius)] p-7 text-left ${selected ? "border-primary shadow-glow" : ""}`;
  return onSelect ? (
    <Button variant="bare" type="button" onClick={onSelect} aria-pressed={selected} className={cls}>
      {inner}
    </Button>
  ) : (
    <Link to="/learn" search={{ approach: id }} className={cls}>
      {inner}
    </Link>
  );
}

export function LearningTimeEvidence() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20">
      <div className="mx-auto mb-12 max-w-3xl text-center">
        <Eyebrow>The value of adaptive learning</Eyebrow>
        <h2 className="text-3xl font-semibold sm:text-4xl">
          Spend time learning what you <span className="text-glow">actually need.</span>
        </h2>
        <p className="mt-4 text-muted-foreground">
          A real-world research example shows how a diagnostic-first learning path can reduce
          repeated content and focus study time on knowledge gaps.
        </p>
      </div>

      <div className="glass mx-auto max-w-5xl overflow-hidden p-6 sm:p-8">
        <div className="mb-7 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime">Published research · 2026</p>
            <h3 className="mt-2 text-xl font-semibold">Seven digital-skills modules</h3>
            <p className="mt-1 text-sm text-muted-foreground">2,064 upper-secondary students · adaptive vs regular full-content paths</p>
          </div>
          <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-sm font-semibold text-mint">47.76% less time in the adaptive group</span>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background/40 p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">Regular full-content path</span>
              <span className="font-display text-2xl font-semibold text-foreground">28h</span>
            </div>
            <div className="mt-4 h-5 overflow-hidden rounded-full bg-muted">
              <div className="h-full w-full rounded-full bg-slate-400/80" />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">Learners are assigned the complete sequence of course activities.</p>
          </div>
          <div className="rounded-2xl border border-primary/40 bg-primary/5 p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">Adaptive path</span>
              <span className="font-display text-2xl font-semibold text-mint">14.6h</span>
            </div>
            <div className="mt-4 h-5 overflow-hidden rounded-full bg-muted">
              <div className="h-full w-[52.24%] rounded-full bg-glow" />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">Pre-test results unlock the activities learners need to work on.</p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-background/50 p-4">
            <p className="text-xs text-muted-foreground">Time saved</p>
            <p className="mt-1 font-display text-2xl font-semibold text-lime">~13.4h</p>
            <p className="text-xs text-muted-foreground">per learner across the full programme, derived from the reported reduction</p>
          </div>
          <div className="rounded-xl bg-background/50 p-4">
            <p className="text-xs text-muted-foreground">Modules studied</p>
            <p className="mt-1 font-display text-2xl font-semibold text-mint">7</p>
            <p className="text-xs text-muted-foreground">ECDL / ICDL digital-skills modules</p>
          </div>
          <div className="rounded-xl bg-background/50 p-4">
            <p className="text-xs text-muted-foreground">Study participants</p>
            <p className="mt-1 font-display text-2xl font-semibold text-foreground">2,064</p>
            <p className="text-xs text-muted-foreground">upper-secondary students</p>
          </div>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
          Important: these are results from the published study, not measured COGNITARA results.
          Learning outcomes varied by module, so less time should not be treated as proof of equal mastery.
          The 14.6h and 13.4h figures are calculated from the study's reported 28h full path and 47.76% time reduction.
        </p>
        <a
          href="https://doi.org/10.1108/ITSE-12-2025-0370"
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-mint hover:underline"
        >
          Read the research paper <ArrowRight className="size-4" />
        </a>
      </div>
    </section>
  );
}

export function Approaches() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <Eyebrow>Learning approaches</Eyebrow>
        <h2 className="text-3xl font-semibold sm:text-4xl">Three ways to understand anything</h2>
        <p className="mt-4 text-muted-foreground">
          Every weak concept can be learned the way your mind prefers.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {APPROACHES.map((a) => (
          <ApproachCard key={a.id} id={a.id} />
        ))}
      </div>
    </section>
  );
}

const FEATURES = [
  {
    icon: ClipboardCheck,
    title: "Topic-wise diagnostics",
    text: "Multiple-choice diagnostics covering every concept of each topic.",
  },
  {
    icon: Gauge,
    title: "Instant analysis",
    text: "Concept scores with anything below 70% flagged as weak, by transparent rules.",
  },
  {
    icon: BookOpen,
    title: "Topic-specific lessons",
    text: "Visual, step-by-step and dry-run views of each concept.",
  },
  {
    icon: Target,
    title: "Targeted practice",
    text: "Practice drawn from your weak concepts, with explanations for every answer.",
  },
  {
    icon: LineChart,
    title: "Progress analytics",
    text: "Diagnostic-to-practice comparison for every concept.",
  },
  {
    icon: Sprout,
    title: "Built to grow",
    text: "Powered by the COGNITARA Flask rule engine and SQLite records.",
  },
];
export function Features() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <Eyebrow>Features</Eyebrow>
        <h2 className="text-3xl font-semibold sm:text-4xl">An ecosystem, not a quiz app</h2>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="glass lift p-6">
            <f.icon className="mb-4 size-6 text-mint" />
            <h3 className="font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HeroVisual() {
  const leaves = [0, 60, 120, 180, 240, 300];
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      role="img"
      aria-label="A glowing AI core surrounded by connected leaves"
    >
      <defs>
        <radialGradient id="core">
          <stop offset="0" stopColor="var(--lime)" />
          <stop offset=".45" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--mint)" stopOpacity=".9" />
          <stop offset="1" stopColor="var(--primary)" stopOpacity=".2" />
        </linearGradient>
      </defs>
      {[150, 115, 80].map((r) => (
        <circle
          key={r}
          cx="200"
          cy="200"
          r={r}
          fill="none"
          stroke="var(--mint)"
          strokeOpacity=".12"
        />
      ))}
      {leaves.map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const x = 200 + Math.cos(rad) * 140,
          y = 200 + Math.sin(rad) * 140;
        const nx = 200 + Math.cos(rad + 1.05) * 140,
          ny = 200 + Math.sin(rad + 1.05) * 140;
        return (
          <g key={deg}>
            <line
              x1="200"
              y1="200"
              x2={x}
              y2={y}
              stroke="var(--mint)"
              strokeOpacity=".5"
              className="animate-dash"
            />
            <line x1={x} y1={y} x2={nx} y2={ny} stroke="var(--primary)" strokeOpacity=".3" />
            <g transform={`translate(${x} ${y}) rotate(${deg + 90})`}>
              <path
                d="M0 -22 C14 -10 14 10 0 22 C-14 10 -14 -10 0 -22Z"
                fill="url(#leaf)"
                stroke="var(--mint)"
                strokeOpacity=".7"
              />
              <path d="M0 -18 V18" stroke="var(--lime)" strokeOpacity=".6" />
            </g>
            <circle
              cx={(200 + x) / 2}
              cy={(200 + y) / 2}
              r="2.5"
              fill="var(--lime)"
              className="animate-core"
              style={{ animationDelay: `${i * 0.5}s` }}
            />
          </g>
        );
      })}
      <circle cx="200" cy="200" r="70" fill="url(#core)" className="animate-core" />
      <circle
        cx="200"
        cy="200"
        r="26"
        fill="var(--background)"
        stroke="var(--lime)"
        strokeOpacity=".8"
      />
      <path
        d="M190 206c-6-8 0-18 10-18s16 10 10 18m-20 0h20m-16 6h12"
        stroke="var(--lime)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
