import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ErrorState, Loading } from "@/components/cognitara/Api";
import { PageHeader, Panel, btn, btnGhost } from "@/components/cognitara/ui";
import { api } from "@/lib/cognitara/api";
import { qk } from "@/lib/cognitara/queries";
import { pageMeta } from "@/lib/cognitara/seo";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (opts: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
          }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, string | number>) => void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

export const Route = createFileRoute("/onboarding")({
  head: () => pageMeta("Get Started", "Enter your name to begin a COGNITARA learning session."),
  component: Page,
});

function Page() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const student = useQuery(qk.student);
  const me = useQuery({
    queryKey: ["auth", "me"],
    queryFn: api.authMe,
    enabled: Boolean(student.data?.student),
    retry: false,
  });
  const [name, setName] = useState("");
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  const onboard = useMutation({
    mutationFn: (n: string) => api.onboard(n),
    onSuccess: async () => {
      await qc.invalidateQueries();
      void navigate({ to: "/topics" });
    },
  });
  const googleLogin = useMutation({
    mutationFn: (idToken: string) => api.googleSignIn(idToken),
    onSuccess: async () => {
      await qc.invalidateQueries();
      void navigate({ to: "/topics" });
    },
  });
  const clear = useMutation({
    mutationFn: api.authLogout,
    onSuccess: () => qc.invalidateQueries(),
  });

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || student.data?.student || !googleBtnRef.current) return;

    const mountButton = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (response.credential && !googleLogin.isPending) {
            googleLogin.mutate(response.credential);
          }
        },
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        width: 320,
        text: "continue_with",
      });
    };

    if (window.google?.accounts?.id) {
      mountButton();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    if (existing) {
      existing.addEventListener("load", mountButton, { once: true });
      return () => existing.removeEventListener("load", mountButton);
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = mountButton;
    document.head.appendChild(script);
  }, [student.data?.student, googleLogin]);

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
          <p className="mt-1 font-display text-2xl font-semibold">
            {me.data?.name || student.data.student}
          </p>
          {me.data?.email && (
            <p className="mt-1 text-xs text-muted-foreground">{me.data.email} · Google account</p>
          )}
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
          {GOOGLE_CLIENT_ID && (
            <>
              <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                <span>or</span>
                <span className="h-px flex-1 bg-border" />
              </div>
              <div ref={googleBtnRef} className="flex justify-center" />
              {googleLogin.isPending && (
                <p className="mt-3 text-center text-xs text-muted-foreground">
                  Signing in with Google…
                </p>
              )}
              {googleLogin.isError && <ErrorState error={googleLogin.error} />}
            </>
          )}
        </Panel>
      )}
    </div>
  );
}
