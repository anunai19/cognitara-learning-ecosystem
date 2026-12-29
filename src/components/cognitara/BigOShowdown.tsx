import { Flame, Play, RotateCcw, Timer, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { Panel, btn, btnGhost } from "@/components/cognitara/ui";
import { cn } from "@/lib/utils";

type Op = { label: string; detail: string; bigO: string; rank: number };

const OPS: readonly Op[] = [
  { label: "Array index access", detail: "arr[i]", bigO: "O(1)", rank: 1 },
  { label: "Stack push / pop", detail: "LIFO top operation", bigO: "O(1)", rank: 1 },
  { label: "Hash map lookup", detail: "Average case", bigO: "O(1)", rank: 1 },
  { label: "Binary search", detail: "Sorted array", bigO: "O(log n)", rank: 2 },
  { label: "Balanced BST search", detail: "AVL / Red-Black", bigO: "O(log n)", rank: 2 },
  { label: "Linear search", detail: "Unsorted array", bigO: "O(n)", rank: 3 },
  { label: "Array traversal", detail: "Single for-loop", bigO: "O(n)", rank: 3 },
  { label: "Merge sort", detail: "Divide & conquer", bigO: "O(n log n)", rank: 4 },
  { label: "Heap sort", detail: "All cases", bigO: "O(n log n)", rank: 4 },
  { label: "Bubble sort", detail: "Nested loops", bigO: "O(n^2)", rank: 5 },
  { label: "Insertion sort", detail: "Worst case", bigO: "O(n^2)", rank: 5 },
  { label: "Naive recursive Fibonacci", detail: "No memoization", bigO: "O(2^n)", rank: 6 },
];

function pickPair(): [Op, Op] {
  let a = OPS[Math.floor(Math.random() * OPS.length)];
  let b = OPS[Math.floor(Math.random() * OPS.length)];
  while (a.rank === b.rank) b = OPS[Math.floor(Math.random() * OPS.length)];
  return [a, b];
}

export function BigOShowdown() {
  const [phase, setPhase] = useState<"idle" | "playing" | "done">("idle");
  const [pair, setPair] = useState<[Op, Op]>(() => [OPS[3], OPS[5]]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    if (phase !== "playing") return;
    if (timeLeft <= 0) {
      setPhase("done");
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [phase, timeLeft]);

  function start() {
    setPair(pickPair());
    setTimeLeft(60);
    setScore(0);
    setStreak(0);
    setFlash(null);
    setPhase("playing");
  }

  function pick(side: 0 | 1) {
    if (phase !== "playing") return;
    const chosen = pair[side];
    const other = pair[side === 0 ? 1 : 0];
    const win = chosen.rank < other.rank;
    if (win) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setScore((s) => {
        const next = s + 10 + Math.min(nextStreak, 5) * 2;
        if (next > best) setBest(next);
        return next;
      });
      setFlash(`Correct! ${chosen.bigO} beats ${other.bigO}`);
    } else {
      setStreak(0);
      setFlash(`${other.label} (${other.bigO}) is faster than ${chosen.bigO}`);
    }
    setPair(pickPair());
  }

  return (
    <Panel className="mt-12 border-primary/25 bg-background/60">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-mint">
            <Zap className="size-3.5" /> Mini-Game · 60s Sprint
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-foreground">Big-O Showdown</h2>
        </div>
        {phase !== "idle" && (
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background/60 px-3 py-1">
              <Timer className="size-3.5 text-mint" /> {timeLeft}s
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-mint">
              Score {score}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background/60 px-3 py-1">
              <Flame className={cn("size-3.5", streak > 0 ? "text-amber-400" : "text-muted-foreground")} /> {streak}x
            </span>
          </div>
        )}
      </div>

      {phase === "idle" && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-xl text-sm text-muted-foreground">
            Two DSA operations appear side by side. Tap the faster one before the 60-second timer runs out to build a combo streak.
          </p>
          <button className={btn} onClick={start}>
            <Play className="size-4" /> Start game
          </button>
        </div>
      )}

      {phase === "playing" && (
        <div className="mt-5">
          <p className="mb-3 text-sm text-muted-foreground">Which operation scales faster as input grows?</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {([0, 1] as const).map((i) => (
              <button
                key={`${pair[i].label}-${i}`}
                onClick={() => pick(i)}
                className="rounded-xl border border-border bg-background/50 p-5 text-left transition hover:border-primary/60 hover:bg-primary/10"
              >
                <p className="font-display text-lg font-semibold text-foreground">{pair[i].label}</p>
                <p className="mt-1 text-xs text-muted-foreground">{pair[i].detail}</p>
              </button>
            ))}
          </div>
          {flash && <p className="mt-3 text-xs font-medium text-mint">{flash}</p>}
        </div>
      )}

      {phase === "done" && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-display text-3xl font-semibold text-glow">{score} pts</p>
            <p className="mt-1 text-sm text-muted-foreground">Best this session: {best} pts</p>
          </div>
          <button className={btnGhost} onClick={start}>
            <RotateCcw className="size-4" /> Play again
          </button>
        </div>
      )}
    </Panel>
  );
}
