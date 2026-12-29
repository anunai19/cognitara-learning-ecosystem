import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Sparkles, X } from "lucide-react";
import { Component, useState, type ErrorInfo, type ReactNode } from "react";
import { qk } from "@/lib/cognitara/queries";
import { cn } from "@/lib/utils";

type TaskMood = {
  label: string;
  message: string;
  img: string;
  ring: string;
  anim: string;
};

const DEFAULT_THRESHOLD_PCT = 70;

function getTaskMood(pathname: string, avgPct: number | null, thresholdPct: number): TaskMood {
  const isWeak = avgPct != null && avgPct < thresholdPct;
  const isVeryLow = avgPct != null && avgPct < 50;
  const isStrong = avgPct != null && avgPct >= thresholdPct;

  if (pathname.startsWith("/assessment")) {
    return {
      label: "Diagnostic Mode",
      message: "Stay sharp — read each option carefully before locking it in.",
      img: "/companion-focused.png",
      ring: "border-cyan-400/70 shadow-[0_0_24px_rgba(34,211,238,0.35)]",
      anim: "animate-pulse",
    };
  }
  if (pathname.startsWith("/analysis")) {
    return {
      label: isWeak ? "Needs Recovery" : isStrong ? "Strong Analysis" : "Scanning Results",
      message: isWeak
        ? `Average is ${avgPct}%. Try Visual, Step-by-Step, or Dry-Run learning on weak concepts.`
        : isStrong
          ? `Average is ${avgPct}%! Great momentum — push further with harder practice.`
          : "Reviewing your weak concepts so we can level them up fast.",
      img: isVeryLow
        ? "/companion-sad.png"
        : isStrong
          ? "/companion-happy.png"
          : "/companion-focused.png",
      ring: isVeryLow
        ? "border-amber-400/70 shadow-[0_0_24px_rgba(251,191,36,0.35)]"
        : "border-primary/70 shadow-[0_0_24px_rgba(74,222,128,0.35)]",
      anim: isStrong ? "animate-bounce" : "",
    };
  }
  if (pathname.startsWith("/learn")) {
    return {
      label: "Study Mode",
      message: isWeak
        ? "Switch between Visual, Step-by-Step, or Dry-Run views to find what clicks."
        : "Take your time here — mastering the concept beats guessing.",
      img: "/companion-focused.png",
      ring: "border-emerald-400/60 shadow-[0_0_20px_rgba(52,211,153,0.3)]",
      anim: "",
    };
  }
  if (pathname.startsWith("/practice")) {
    return {
      label: isStrong ? "Level Up Arc" : "Training Arc",
      message: isStrong
        ? `Above ${thresholdPct}%! Challenge yourself with tricky edge cases and dry runs.`
        : `Push your weak areas past ${thresholdPct}% to earn bonus XP!`,
      img: isVeryLow ? "/companion-sad.png" : "/companion-happy.png",
      ring: isVeryLow
        ? "border-amber-400/75 shadow-[0_0_24px_rgba(251,191,36,0.35)]"
        : "border-primary/80 shadow-[0_0_26px_rgba(74,222,128,0.45)]",
      anim: "animate-pulse",
    };
  }
  if (pathname.startsWith("/progress")) {
    return {
      label: isVeryLow ? "Needs Recovery" : isStrong ? "Peak Form" : "Tracking Growth",
      message: isVeryLow
        ? `Average is ${avgPct}%. Try Visual, Step-by-Step, or Dry-Run learning before practicing again.`
        : isWeak
          ? `Average is ${avgPct}%. One more focused review can push you past ${thresholdPct}%.`
          : isStrong
            ? `Average is ${avgPct}%! Your tree is thriving — keep raising the bar.`
            : "Every completed attempt pushes your tree to the next stage.",
      img: isVeryLow
        ? "/companion-sad.png"
        : isStrong
          ? "/companion-happy.png"
          : "/companion-focused.png",
      ring: isVeryLow
        ? "border-amber-400/75 shadow-[0_0_24px_rgba(251,191,36,0.35)]"
        : "border-primary/75 shadow-[0_0_28px_rgba(74,222,128,0.45)]",
      anim: isStrong ? "animate-bounce" : "",
    };
  }
  return {
    label: isVeryLow ? "Here to Help" : isStrong ? "On a Roll" : "Standing By",
    message: isWeak
      ? `Average is ${avgPct}%. Revisit concepts with Visual, Step-by-Step, or Dry-Run learning.`
      : isStrong
        ? `Average is ${avgPct}%! Ready to tackle a tougher topic or check your growth tree?`
        : "Pick a topic or open Progress to check your XP & growth tree.",
    img: isVeryLow
      ? "/companion-sad.png"
      : isStrong
        ? "/companion-happy.png"
        : "/companion-focused.png",
    ring: isVeryLow
      ? "border-amber-400/65 shadow-[0_0_20px_rgba(251,191,36,0.3)]"
      : "border-primary/60 shadow-[0_0_20px_rgba(74,222,128,0.28)]",
    anim: "",
  };
}

class CompanionErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  override state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[FloatingCompanion] Render error:", error, info.componentStack);
  }

  override render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function FloatingCompanionInner() {
  const [open, setOpen] = useState(false);
  const [failedImg, setFailedImg] = useState<string | null>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const topics = useQuery({
    ...qk.topics,
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const topicList = Array.isArray(topics.data?.topics) ? topics.data.topics : [];
  const scores = topicList
    .map((t) => t.latest_percentage)
    .filter((s): s is number => typeof s === "number" && Number.isFinite(s));
  const avgPct = scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : null;
  const rawThreshold = topics.data?.threshold;
  const thresholdPct =
    typeof rawThreshold === "number" && Number.isFinite(rawThreshold)
      ? Math.round(rawThreshold <= 1 ? rawThreshold * 100 : rawThreshold)
      : DEFAULT_THRESHOLD_PCT;
  const mood = getTaskMood(pathname, avgPct, thresholdPct);
  const isWeak = avgPct != null && avgPct < thresholdPct;

  const statusText = topics.isError
    ? "Scores unavailable"
    : topics.isPending
      ? "Loading scores…"
      : avgPct != null
        ? `Avg score: ${avgPct}%`
        : "No scores yet";

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <div className="w-72 overflow-hidden rounded-2xl border border-primary/30 bg-background/90 p-4 shadow-2xl backdrop-blur-md">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-mint">
                <Sparkles className="size-3" /> {mood.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{mood.message}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close companion"
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
          {isWeak && (
            <div className="mt-2.5">
              <Link
                to="/learn"
                onClick={() => setOpen(false)}
                className="text-xs font-semibold text-mint hover:underline"
              >
                Open Visual / Step / Dry-Run →
              </Link>
            </div>
          )}
          <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-xs">
            <span className="text-muted-foreground">{statusText}</span>
            <Link
              to="/progress"
              onClick={() => setOpen(false)}
              className="font-semibold text-mint hover:underline"
            >
              Growth & Wardrobe →
            </Link>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle study companion"
        aria-expanded={open}
        className={cn(
          "group relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 bg-background transition duration-300 hover:scale-105",
          mood.ring,
          mood.anim,
        )}
      >
        {failedImg === mood.img ? (
          <Sparkles className="size-6 text-mint" aria-hidden="true" />
        ) : (
          <img
            src={mood.img}
            alt={mood.label}
            onError={() => setFailedImg(mood.img)}
            className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-110"
          />
        )}
        <span className="sr-only">{mood.label}</span>
      </button>
    </div>
  );
}

export function FloatingCompanion() {
  return (
    <CompanionErrorBoundary>
      <FloatingCompanionInner />
    </CompanionErrorBoundary>
  );
}
