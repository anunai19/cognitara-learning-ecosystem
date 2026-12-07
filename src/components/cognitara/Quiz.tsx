import type { Question } from "@/lib/cognitara/api";
import { cn } from "@/lib/utils";

export function QuestionCard({
  q,
  index,
  total,
  selected,
  onSelect,
  disabled,
  correct,
}: {
  q: Question;
  index: number;
  total: number;
  selected: string | undefined;
  onSelect: (key: string) => void;
  disabled?: boolean;
  correct?: string;
}) {
  return (
    <fieldset className="glass p-6 sm:p-8">
      <legend className="sr-only">Question {index + 1}</legend>
      <p className="text-xs uppercase tracking-widest text-mint">
        Question {index + 1} of {total} · {q.category_name} · Difficulty {q.difficulty}
      </p>
      <h2 className="mt-3 text-xl font-semibold leading-snug">{q.question}</h2>
      <div className="mt-6 grid gap-3">
        {q.options.map((o) => {
          const isSel = selected === o.key;
          const isRight = correct === o.key;
          return (
            <button
              type="button"
              key={o.key}
              disabled={disabled}
              aria-pressed={isSel}
              onClick={() => onSelect(o.key)}
              className={cn(
                "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-xl border border-border bg-background/40 px-4 py-3 text-left transition-colors hover:border-primary/50 disabled:cursor-default",
                isSel && "border-primary bg-primary/15",
                correct && isRight && "border-primary bg-primary/20",
                correct && isSel && !isRight && "border-destructive bg-destructive/15",
              )}
            >
              <span className="flex size-8 items-center justify-center rounded-full border border-border font-mono text-sm">
                {o.key}
              </span>
              <span className="min-w-0">{o.text}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Score({ score, total, percentage }: { score: number; total: number; percentage: number }) {
  return (
    <p className="font-display text-4xl font-semibold">
      {score}/{total} <span className="text-glow">· {percentage}%</span>
    </p>
  );
}

/** Recommendations are backend-defined dicts; render their string fields as given. */
export function RecommendationList({ items }: { items: Record<string, unknown>[] }) {
  if (!items.length) return <p className="text-sm text-muted-foreground">No recommendations returned.</p>;
  return (
    <ul className="grid gap-3">
      {items.map((r, i) => {
        const entries = Object.entries(r).filter(
          ([, v]) => typeof v === "string" || typeof v === "number",
        );
        const title = entries.find(([k]) => /name|title|concept/.test(k))?.[1];
        return (
          <li key={i} className="rounded-xl border border-border bg-background/40 p-4 text-sm">
            {title != null && <p className="font-semibold text-mint">{String(title)}</p>}
            {entries
              .filter(([, v]) => v !== title)
              .map(([k, v]) => (
                <p key={k} className="mt-1 text-muted-foreground">
                  <span className="capitalize text-foreground">{k.replace(/_/g, " ")}:</span>{" "}
                  {String(v)}
                </p>
              ))}
            {Object.entries(r)
              .filter(([, v]) => Array.isArray(v))
              .map(([k, v]) => (
                <ul key={k} className="mt-2 list-disc pl-5 text-muted-foreground">
                  {(v as unknown[]).map((x, j) => (
                    <li key={j}>{typeof x === "string" ? x : JSON.stringify(x)}</li>
                  ))}
                </ul>
              ))}
          </li>
        );
      })}
    </ul>
  );
}
