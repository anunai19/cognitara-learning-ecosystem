import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { EyeOff, Minimize2, Maximize2, Sparkles, X } from "lucide-react";
import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { TaraAvatar, type TaraMood } from "@/components/cognitara/TaraAvatar";
import { qk } from "@/lib/cognitara/queries";
import { useWardrobeMirror } from "@/lib/cognitara/useWardrobe";
import { cn } from "@/lib/utils";

const LazyTara3DCompanion = lazy(() => import("@/components/cognitara/Tara3DCompanion"));

type TaskMood = {
  label: string;
  message: string;
  mood: TaraMood;
  ring: string;
  glow: string;
};

const DEFAULT_THRESHOLD_PCT = 70;
const VISIBILITY_PREF_KEY = "cognitara-tara-floating-pref-v1";

type CompanionDisplayPref = "full" | "compact" | "hidden";

function readDisplayPref(): CompanionDisplayPref {
  if (typeof window === "undefined") return "full";
  try {
    const val = window.localStorage.getItem(VISIBILITY_PREF_KEY);
    if (val === "compact" || val === "hidden" || val === "full") return val;
  } catch {
    // ignore storage errors
  }
  return "full";
}

function writeDisplayPref(pref: CompanionDisplayPref) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(VISIBILITY_PREF_KEY, pref);
  } catch {
    // ignore storage errors
  }
}

function getTaskMood(pathname: string, avgPct: number | null, thresholdPct: number): TaskMood {
  const isWeak = avgPct != null && avgPct < thresholdPct;
  const isVeryLow = avgPct != null && avgPct < 50;
  const isStrong = avgPct != null && avgPct >= thresholdPct;

  if (pathname.startsWith("/assessment")) {
    return {
      label: "Diagnostic Mode",
      message: "Stay sharp — read each option carefully before locking it in.",
      mood: "focused",
      ring: "border-cyan-400/60",
      glow: "bg-cyan-400/20",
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
      mood: isVeryLow ? "sad" : isStrong ? "happy" : "focused",
      ring: isVeryLow ? "border-amber-400/65" : "border-primary/65",
      glow: isVeryLow ? "bg-amber-400/20" : "bg-primary/20",
    };
  }
  if (pathname.startsWith("/learn")) {
    return {
      label: "Study Mode",
      message: isWeak
        ? "Switch between Visual, Step-by-Step, or Dry-Run views to find what clicks."
        : "Take your time here — mastering the concept beats guessing.",
      mood: "focused",
      ring: "border-emerald-400/60",
      glow: "bg-emerald-400/20",
    };
  }
  if (pathname.startsWith("/practice")) {
    return {
      label: isStrong ? "Level Up Arc" : "Training Arc",
      message: isStrong
        ? `Above ${thresholdPct}%! Challenge yourself with tricky edge cases and dry runs.`
        : `Push your weak areas past ${thresholdPct}% to earn bonus XP!`,
      mood: isVeryLow ? "sad" : "happy",
      ring: isVeryLow ? "border-amber-400/70" : "border-primary/70",
      glow: isVeryLow ? "bg-amber-400/25" : "bg-primary/25",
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
      mood: isVeryLow ? "sad" : isStrong ? "happy" : "focused",
      ring: isVeryLow ? "border-amber-400/70" : "border-primary/70",
      glow: isVeryLow ? "bg-amber-400/25" : "bg-primary/25",
    };
  }
  return {
    label: isVeryLow ? "Here to Help" : isStrong ? "On a Roll" : "Standing By",
    message: isWeak
      ? `Average is ${avgPct}%. Revisit concepts with Visual, Step-by-Step, or Dry-Run learning.`
      : isStrong
        ? `Average is ${avgPct}%! Ready to tackle a tougher topic or check your growth tree?`
        : "Pick a topic or open Progress to check your XP & growth tree.",
    mood: isVeryLow ? "sad" : isStrong ? "happy" : "focused",
    ring: isVeryLow ? "border-amber-400/60" : "border-primary/60",
    glow: isVeryLow ? "bg-amber-400/20" : "bg-primary/20",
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
  const [displayPref, setDisplayPref] = useState<CompanionDisplayPref>("full");
  const [clientMounted, setClientMounted] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [fallbackImgFailed, setFallbackImgFailed] = useState<TaraMood | null>(null);
  const [greetSignal, setGreetSignal] = useState(0);
  const [usingExternalGlb, setUsingExternalGlb] = useState(false);
  const pointerDownXRef = useRef<number | null>(null);
  const draggedRef = useRef(false);

  const wardrobe = useWardrobeMirror();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const topics = useQuery({
    ...qk.topics,
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    setClientMounted(true);
    setDisplayPref(readDisplayPref());
  }, []);

  const updatePref = (next: CompanionDisplayPref) => {
    setDisplayPref(next);
    writeDisplayPref(next);
    if (next === "hidden") setOpen(false);
  };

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

  // Hidden state: tiny unobtrusive reopen pill in bottom-right corner
  if (displayPref === "hidden") {
    return (
      <div className="pointer-events-none fixed bottom-3 right-3 z-40 sm:bottom-5 sm:right-5">
        <button
          type="button"
          onClick={() => updatePref("full")}
          aria-label="Show TARA companion"
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-primary/45 bg-background/90 px-3.5 py-2 text-xs font-semibold text-mint shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-primary"
        >
          <Sparkles className="size-3.5" />
          <span>Show TARA</span>
        </button>
      </div>
    );
  }

  const isCompact = displayPref === "compact";
  const show3D = clientMounted && !webglFailed;

  const fallbackPortrait =
    fallbackImgFailed === mood.mood ? (
      <div className="flex h-full w-full items-center justify-center rounded-full border border-primary/40 bg-background/85">
        <Sparkles className="size-6 text-mint" aria-hidden="true" />
      </div>
    ) : (
      <TaraAvatar
        wardrobe={wardrobe}
        mood={mood.mood}
        viewMode="portrait"
        imgAlt={mood.label}
        showBaseOnErrorFallback={() => setFallbackImgFailed(mood.mood)}
        className="h-full w-full rounded-full border-2 border-primary/60 shadow-[0_0_24px_rgba(74,222,128,0.3)]"
      />
    );

  return (
    <div
      data-companion-mode={displayPref}
      className={cn(
        "pointer-events-none fixed bottom-2.5 right-2.5 z-40 flex flex-col items-end gap-2 sm:bottom-4 sm:right-4 sm:flex-row-reverse sm:items-end sm:gap-3",
      )}
    >
      {/* 3D Character Dock (stays visible beside the panel when open!) */}
      <div className="group pointer-events-auto relative flex flex-col items-center">
        {/* Compact floating controls on hover/focus (always accessible for keyboard & touch) */}
        <div
          className={cn(
            "mb-1 flex items-center gap-1 rounded-full border border-border/80 bg-background/85 px-1.5 py-0.5 opacity-80 shadow backdrop-blur-md transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100",
            open && "sm:opacity-100",
          )}
        >
          <button
            type="button"
            onClick={() => updatePref(isCompact ? "full" : "compact")}
            aria-label={isCompact ? "Expand TARA companion" : "Compact TARA companion"}
            title={isCompact ? "Full-body view" : "Compact mode"}
            className="rounded-full p-1 text-muted-foreground transition hover:bg-muted hover:text-mint"
          >
            {isCompact ? <Maximize2 className="size-3" /> : <Minimize2 className="size-3" />}
          </button>
          <button
            type="button"
            onClick={() => updatePref("hidden")}
            aria-label="Hide TARA companion"
            title="Hide companion"
            className="rounded-full p-1 text-muted-foreground transition hover:bg-muted hover:text-destructive"
          >
            <EyeOff className="size-3" />
          </button>
        </div>

        {/* Soft ambient glow floating underneath full-body 3D character */}
        {!isCompact && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute bottom-1 left-1/2 h-8 w-24 -translate-x-1/2 rounded-full blur-xl transition-colors duration-500",
              mood.glow,
            )}
          />
        )}

        {/* Clickable full-body 3D character trigger */}
        <button
          type="button"
          onPointerDown={(e) => {
            pointerDownXRef.current = e.clientX;
            draggedRef.current = false;
          }}
          onPointerMove={(e) => {
            if (pointerDownXRef.current != null && Math.abs(e.clientX - pointerDownXRef.current) > 8) {
              draggedRef.current = true;
            }
          }}
          onPointerUp={() => {
            pointerDownXRef.current = null;
          }}
          onClick={() => {
            if (draggedRef.current) {
              draggedRef.current = false;
              return;
            }
            setGreetSignal((n) => n + 1);
            setOpen((v) => !v);
          }}
          aria-label="Toggle study companion"
          aria-expanded={open}
          title="Click to talk with TARA · Drag to rotate 3D figurine"
          className={cn(
            "relative flex cursor-pointer items-center justify-center bg-transparent transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70",
            isCompact
              ? "h-16 w-16 rounded-full border-2 border-primary/55 bg-background/60 shadow-[0_0_24px_rgba(74,222,128,0.28)] backdrop-blur-sm hover:scale-105 sm:h-20 sm:w-20"
              : "h-[164px] w-[112px] hover:-translate-y-0.5 sm:h-[224px] sm:w-[154px]",
          )}
        >
          {show3D ? (
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <Sparkles className="size-5 animate-pulse text-mint/70" aria-hidden="true" />
                </div>
              }
            >
              <LazyTara3DCompanion
                mood={mood.mood}
                wardrobe={wardrobe}
                compact={isCompact}
                greetSignal={greetSignal}
                onUnavailable={() => setWebglFailed(true)}
                onReady={({ isExternalGlb }) => setUsingExternalGlb(isExternalGlb)}
              />
            </Suspense>
          ) : (
            <div className={cn(isCompact ? "h-full w-full p-0.5" : "h-24 w-24 sm:h-28 sm:w-28")}>
              {fallbackPortrait}
            </div>
          )}
          <span className="sr-only">{mood.label}</span>
        </button>

        {/* Subtle grounded name tag */}
        {!isCompact && (
          <span
            className={cn(
              "mt-0.5 rounded-full border bg-background/80 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-mint backdrop-blur-sm",
              mood.ring,
            )}
          >
            TARA {show3D ? (usingExternalGlb ? "· GLB" : "· 3D") : ""}
          </span>
        )}
      </div>

      {/* Compact Interaction Panel (floats neatly beside TARA on desktop/tablet) */}
      {open && (
        <div
          role="dialog"
          aria-label="TARA study companion"
          className="pointer-events-auto w-[min(18rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-primary/35 bg-background/92 p-4 shadow-2xl backdrop-blur-md animate-fade-up"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-mint">
                <Sparkles className="size-3" /> {mood.label}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{mood.message}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close companion"
              title="Minimize panel"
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
          <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="hover:text-foreground"
            >
              Minimize
            </button>
            <button
              type="button"
              onClick={() => updatePref("hidden")}
              className="hover:text-destructive"
            >
              Hide TARA
            </button>
          </div>
        </div>
      )}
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
