import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { ErrorState, Loading } from "@/components/cognitara/Api";
import { PageHeader, Panel, btn, btnGhost } from "@/components/cognitara/ui";
import { api } from "@/lib/cognitara/api";
import { qk } from "@/lib/cognitara/queries";
import { pageMeta } from "@/lib/cognitara/seo";

export const Route = createFileRoute("/onboarding")({
  head: () => pageMeta("Get Started", "Enter your name to begin a COGNITARA learning session."),
  component: Page,
});

function Page() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const student = useQuery(qk.student);
  const [name, setName] = useState("");
  const onboard = useMutation({
    mutationFn: (n: string) => api.onboard(n),
    onSuccess: async () => {
      await qc.invalidateQueries();
      void navigate({ to: "/topics" });
    },
  });
  const clear = useMutation({
    mutationFn: api.clearStudent,
    onSuccess: () => qc.invalidateQueries(),
  });

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <PageHeader eyebrow="Stage 01 · Onboarding" title="Start your learning journey">
        COGNITARA is a rule-based adaptive learning system: it diagnoses weak concepts below 70%
        accuracy and prepares focused practice. Your name identifies your Flask session.
      </PageHeader>
      {student.isPending ? (
        <Loading label="Checking your session" />
      ) : student.isError ? (
        <ErrorState error={student.error} retry={() => void student.refetch()} />
      ) : student.data.student ? (
        <Panel>
          <p className="text-sm text-muted-foreground">Signed in for this session as</p>
          <p className="mt-1 font-display text-2xl font-semibold">{student.data.student}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/dashboard" className={btn}>
              Continue to dashboard <ArrowRight className="size-4" />
            </Link>
            <button
              className={btnGhost}
              disabled={clear.isPending}
              onClick={() => clear.mutate()}
            >
              Switch student
            </button>
          </div>
          {clear.isError && <ErrorState error={clear.error} />}
        </Panel>
      ) : (
        <Panel>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim() && !onboard.isPending) onboard.mutate(name.trim());
            }}
          >
            <label htmlFor="student" className="text-sm font-medium">
              Your name
            </label>
            <input
              id="student"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              autoComplete="name"
              className="mt-2 w-full rounded-xl border border-input bg-background/60 px-4 py-3 outline-hidden focus:border-primary"
              placeholder="e.g. Anunai Singh Suman"
            />
            <button className={`${btn} mt-5`} disabled={!name.trim() || onboard.isPending}>
              {onboard.isPending && <Loader2 className="size-4 animate-spin" />}
              Get Started
            </button>
          </form>
          {onboard.isError && <ErrorState error={onboard.error} />}
        </Panel>
      )}
    </div>
  );
}
