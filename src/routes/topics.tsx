import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { WithTopics } from "@/components/cognitara/Api";
import { PageHeader, btn } from "@/components/cognitara/ui";
import { pageMeta } from "@/lib/cognitara/seo";

export const Route = createFileRoute("/topics")({
  head: () => pageMeta("Choose a Topic", "Select a topic for your COGNITARA diagnostic assessment."),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-14">
      <PageHeader eyebrow="Stage 02 · Topic selection" title="Choose what to assess">
        Each diagnostic covers every concept of its topic.
      </PageHeader>
      <WithTopics topic={undefined}>
        {(topics) => (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {topics.map((t) => (
              <article key={t.key} className="glass lift flex flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-12 items-center justify-center rounded-2xl border border-primary/40 bg-primary/10 text-2xl text-mint">
                    {t.icon}
                  </span>
                  {t.latest_percentage != null && (
                    <span className="rounded-full bg-primary/15 px-3 py-1 text-xs text-mint">
                      Latest {t.latest_percentage}%
                    </span>
                  )}
                </div>
                <h2 className="mt-4 text-xl font-semibold">{t.name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{t.description}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {Object.entries(t.concepts).map(([k, v]) => (
                    <li key={k} className="rounded-full border border-border px-2.5 py-1 text-xs">
                      {v}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-muted-foreground">
                  {t.diagnostic_questions} diagnostic questions · {t.attempt_count} attempts
                </p>
                <Link
                  to="/assessment"
                  search={{ topic: t.key }}
                  className={`${btn} mt-auto self-start`}
                  style={{ marginTop: "1.25rem" }}
                >
                  Start Assessment <ArrowRight className="size-4" />
                </Link>
              </article>
            ))}
          </div>
        )}
      </WithTopics>
    </div>
  );
}
