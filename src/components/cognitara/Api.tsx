import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, Inbox, Loader2, Plug, Unplug } from "lucide-react";
import type { ReactNode } from "react";
import { API_BASE, ApiError } from "@/lib/cognitara/api";
import { qk } from "@/lib/cognitara/queries";
import type { TopicSummary } from "@/lib/cognitara/api";
import { cn } from "@/lib/utils";
import { btn } from "./ui";

export function ConnectionPill() {
  const { data, isPending, isError } = useQuery(qk.health);
  const label = isPending ? "Checking backend" : isError ? "Backend offline" : "Backend connected";
  return (
    <span
      title={isError ? `Cannot reach ${API_BASE}` : (data?.message ?? API_BASE)}
      className={cn(
        "hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs md:inline-flex",
        isError ? "border-destructive/50 text-destructive" : "border-primary/40 text-mint",
      )}
    >
      {isError ? <Unplug className="size-3" /> : <Plug className="size-3" />}
      {label}
    </span>
  );
}

export function Loading({ label = "Loading from COGNITARA" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-3 py-16 text-muted-foreground">
      <Loader2 className="size-5 animate-spin text-mint" /> {label}…
    </div>
  );
}

export function ErrorState({ error, retry }: { error: unknown; retry?: () => void }) {
  const offline = error instanceof ApiError && error.status === 0;
  return (
    <div role="alert" className="glass my-6 flex items-start gap-4 border-destructive/40 p-6">
      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
      <div className="min-w-0">
        <h2 className="font-display font-semibold">
          {offline ? "Backend unreachable" : "The backend returned an error"}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {error instanceof Error ? error.message : "Unexpected error."}
        </p>
        {offline && (
          <p className="mt-2 text-xs text-muted-foreground">
            Start Flask at <code className="text-mint">{API_BASE}</code>, or set
            VITE_COGNITARA_API_URL to a reachable HTTPS backend that allows this site with
            credentials. No substitute data is shown.
          </p>
        )}
        {retry && (
          <button onClick={retry} className="mt-3 text-sm font-semibold text-mint hover:underline">
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="glass my-6 flex flex-col items-start gap-3 p-8">
      <Inbox className="size-6 text-mint" />
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      {children && <div className="text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}

/** Renders children only once a Flask session student exists. */
export function RequireStudent({ children }: { children: (student: string) => ReactNode }) {
  const s = useQuery(qk.student);
  if (s.isPending) return <Loading label="Checking your session" />;
  if (s.isError) return <ErrorState error={s.error} retry={() => void s.refetch()} />;
  if (!s.data.student)
    return (
      <Empty title="Who is learning today?">
        <p>Enter your name first so Flask can keep your session.</p>
        <Link to="/onboarding" className={cn(btn, "mt-4")}>
          Go to onboarding
        </Link>
      </Empty>
    );
  return <>{children(s.data.student)}</>;
}

export function TopicTabs({
  topics,
  value,
  onChange,
}: {
  topics: TopicSummary[];
  value: string;
  onChange: (key: string) => void;
}) {
  return (
    <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Topic">
      {topics.map((t) => (
        <button
          key={t.key}
          role="tab"
          aria-selected={t.key === value}
          onClick={() => onChange(t.key)}
          className={cn(
            "rounded-full border border-border bg-secondary/60 px-4 py-2 text-sm transition-colors hover:border-primary/50",
            t.key === value && "border-primary bg-primary/15 text-mint",
          )}
        >
          <span className="mr-1.5">{t.icon}</span>
          {t.name}
        </button>
      ))}
    </div>
  );
}

/** Loads topics and resolves the selected key (URL value or backend default). */
export function WithTopics({
  topic,
  children,
}: {
  topic: string | undefined;
  children: (topics: TopicSummary[], selected: string) => ReactNode;
}) {
  const t = useQuery(qk.topics);
  if (t.isPending) return <Loading label="Loading topics" />;
  if (t.isError) return <ErrorState error={t.error} retry={() => void t.refetch()} />;
  if (!t.data.topics.length) return <Empty title="The backend returned no topics" />;
  const valid = t.data.topics.some((x) => x.key === topic);
  return <>{children(t.data.topics, valid && topic ? topic : t.data.default_topic)}</>;
}

export const topicSearch = (s: Record<string, unknown>): { topic?: string } =>
  typeof s["topic"] === "string" && s["topic"] ? { topic: s["topic"] } : {};
