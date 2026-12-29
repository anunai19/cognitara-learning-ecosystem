import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Sparkles, X } from "lucide-react";
import { useState } from "react";
import { qk } from "@/lib/cognitara/queries";
import { cn } from "@/lib/utils";

type TaskMood = {
  label: string;
  message: string;
  img: string;
  ring: string;
  anim: string;
};

function getTaskMood(pathname: string, avgPct: number | null): TaskMood {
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
      label: "Scanning Results",
      message: "Reviewing your weak concepts so we can level them up fast.",
      img: avgPct != null && avgPct < 50 ? "/companion-sad.png" : avgPct != null && avgPct >= 70 ? "/companion-happy.png" : "/companion-focused.png",
      ring: avgPct != null && avgPct < 50 ? "border-amber-400/70 shadow-[0_0_24px_rgba(251,191,36,0.35)]" : "border-primary/70 shadow-[0_0_24px_rgba(74,222,128,0.35)]",
      anim: avgPct != null && avgPct >= 70 ? "animate-bounce" : "",
    };
  }
  if (pathname.startsWith("/learn")) {
    return {
      label: "Study Mode",
      message: "Take your time here — mastering the concept beats guessing.",
      img: "/companion-focused.png",
      ring: "border-emerald-400/60 shadow-[0_0_20px_rgba(52,211,153,0.3)]",
      anim: "",
    };
  }
  if (pathname.startsWith("/practice")) {
    return {
      label: "Training Arc",
      message: "Push your weak areas past 70% to earn bonus XP!",
      img: "/companion-happy.png",
      ring: "border-primary/80 shadow-[0_0_26px_rgba(74,222,128,0.45)]",
      anim: "animate-pulse",
    };
  }
  if (pathname.startsWith("/progress")) {
    const isSad = avgPct != null && avgPct < 50;
    const isHappy = avgPct != null && avgPct >= 70;
    return {
      label: isSad ? "Needs Recovery" : isHappy ? "Peak Form" : "Tracking Growth",
      message: isSad
        ? `Average is ${avgPct}%. Let's hit /practice and turn this around.`
        : isHappy
          ? `Average is ${avgPct}%! Your tree is thriving — check your wardrobe.`
          : "Every completed attempt pushes your tree to the next stage.",
      img: isSad ? "/companion-sad.png" : isHappy ? "/companion-happy.png" : "/companion-focused.png",
      ring: isSad ? "border-amber-400/75 shadow-[0_0_24px_rgba(251,191,36,0.35)]" : "border-primary/75 shadow-[0_0_28px_rgba(74,222,128,0.45)]",
      anim: isHappy ? "animate-bounce" : "",
    };
  }
  return {
    label: "Standing By",
    message: "Pick a topic or open Progress to check your XP & growth tree.",
    img: avgPct != null && avgPct < 50 ? "/companion-sad.png" : avgPct != null && avgPct >= 70 ? "/companion-happy.png" : "/companion-focused.png",
    ring: "border-primary/60 shadow-[0_0_20px_rgba(74,222,128,0.28)]",
    anim: "",
  };
}

export function FloatingCompanion() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const topics = useQuery({ ...qk.topics(), retry: false });
  const scores = (topics.data?.topics ?? [])
    .map((t) => t.latest_percentage)
    .filter((s): s is number => s != null);
  const avgPct = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  const mood = getTaskMood(pathname, avgPct);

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
              onClick={() => setOpen(false)}
              aria-label="Close companion"
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-xs">
            <span className="text-muted-foreground">
              {avgPct != null ? `Avg score: ${avgPct}%` : "No scores yet"}
            </span>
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
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle study companion"
        className={cn(
          "group relative h-16 w-16 overflow-hidden rounded-full border-2 bg-background transition duration-300 hover:scale-105",
          mood.ring,
          mood.anim,
        )}
      >
        <img
          src={mood.img}
          alt={mood.label}
          className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-110"
        />
        <span className="sr-only">{mood.label}</span>
      </button>
    </div>
  );
}
