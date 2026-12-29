import { Flame, Leaf, Sparkles, Trophy } from "lucide-react";
import { Bar, Panel } from "@/components/cognitara/ui";
import type { GrowthSummary } from "@/lib/cognitara/growth";
import { cn } from "@/lib/utils";

function GrowthTreeSvg({ stageId }: { stageId: 1 | 2 | 3 | 4 | 5 }) {
  return (
    <svg viewBox="0 0 180 180" className="h-40 w-40 shrink-0 drop-shadow-[0_0_24px_rgba(74,222,128,0.18)]" aria-label={`Tree growth stage ${stageId} of 5`}>
      <ellipse cx="90" cy="156" rx="54" ry="10" fill="rgba(74,222,128,0.14)" />
      <path d="M40 156 Q90 144 140 156" fill="none" stroke="rgba(134,239,172,0.35)" strokeWidth="2" />
      {stageId === 1 && (
        <g>
          <ellipse cx="90" cy="146" rx="9" ry="12" fill="#4ade80" fillOpacity="0.9" />
          <path d="M90 134 C90 128 96 125 99 124" fill="none" stroke="#86efac" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {stageId >= 2 && (
        <g strokeLinecap="round">
          <path d={stageId === 2 ? "M90 154 L90 122" : stageId === 3 ? "M90 154 C88 134 92 118 90 96" : "M90 154 C86 128 94 106 90 78"} fill="none" stroke="#5b4636" strokeWidth={stageId === 2 ? 5 : stageId === 3 ? 8 : stageId === 4 ? 11 : 13} />
          {stageId >= 3 && (<><path d="M88 152 Q74 152 66 158" fill="none" stroke="#5b4636" strokeWidth="4" /><path d="M92 152 Q106 152 114 158" fill="none" stroke="#5b4636" strokeWidth="4" /></>)}
        </g>
      )}
      {stageId === 2 && (<g><ellipse cx="79" cy="119" rx="11" ry="6" transform="rotate(-24 79 119)" fill="#4ade80" /><ellipse cx="101" cy="117" rx="11" ry="6" transform="rotate(22 101 117)" fill="#86efac" /></g>)}
      {stageId === 3 && (<g><path d="M90 116 L70 100 M90 112 L112 96" stroke="#5b4636" strokeWidth="4.5" strokeLinecap="round" /><circle cx="90" cy="86" r="24" fill="#22c55e" fillOpacity="0.88" /><circle cx="68" cy="98" r="15" fill="#4ade80" fillOpacity="0.82" /><circle cx="112" cy="94" r="16" fill="#16a34a" fillOpacity="0.88" /></g>)}
      {stageId >= 4 && (<g><path d="M89 108 L60 88 M91 102 L122 82 M90 88 L74 66 M90 86 L108 64" stroke="#5b4636" strokeWidth="5" strokeLinecap="round" /><circle cx="90" cy="64" r="34" fill="#15803d" fillOpacity="0.92" /><circle cx="58" cy="84" r="24" fill="#16a34a" fillOpacity="0.88" /><circle cx="122" cy="80" r="25" fill="#16a34a" fillOpacity="0.9" /><circle cx="76" cy="54" r="21" fill="#22c55e" fillOpacity="0.85" /><circle cx="106" cy="52" r="22" fill="#4ade80" fillOpacity="0.8" /><circle cx="90" cy="70" r="20" fill="#4ade80" fillOpacity="0.35" /></g>)}
      {stageId === 5 && (<g fill="#d9f99d"><circle cx="64" cy="74" r="4" /><circle cx="96" cy="40" r="4.5" /><circle cx="120" cy="68" r="3.8" /><circle cx="80" cy="62" r="3.5" /><circle cx="108" cy="84" r="3.6" /><circle cx="48" cy="88" r="3" /></g>)}
    </svg>
  );
}

export function TreeGrowthCard({ growth }: { growth: GrowthSummary }) {
  const { stage, xp, stageProgressPct, nextStageXp, currentStreak, longestStreak, badges, masteredTopics } = growth;
  return (
    <Panel className="mb-8 overflow-hidden border-primary/25 bg-background/60">
      <div className="flex flex-col gap-6 md:flex-row md:items-center">
        <div className="flex justify-center rounded-2xl border border-border/70 bg-background/50 p-3 md:justify-start">
          <GrowthTreeSvg stageId={stage.id} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-mint">
                <Leaf className="size-3.5" /> Stage {stage.id} of 5 · Living Tree
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-foreground sm:text-3xl">{stage.name}</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-mint">
                <Sparkles className="size-3.5" /> {xp} XP
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1 text-xs font-semibold text-foreground">
                <Flame className={cn("size-3.5", currentStreak > 0 ? "text-amber-400" : "text-muted-foreground")} />
                {currentStreak} day streak{longestStreak > currentStreak ? ` · best ${longestStreak}` : ""}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1 text-xs font-semibold text-foreground">
                <Trophy className="size-3.5 text-mint" /> {masteredTopics} mastered
              </span>
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{stage.tagline}</p>
          <div className="mt-4">
            <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
              <span>Stage progress</span>
              <span>{nextStageXp != null ? `${xp} / ${nextStageXp} XP` : "Max stage reached"}</span>
            </div>
            <Bar pct={stageProgressPct} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {badges.map((b) => (
              <span key={b.id} title={b.hint} className={cn("rounded-full border px-2.5 py-1 text-xs transition", b.unlocked ? "border-primary/40 bg-primary/15 text-mint" : "border-border bg-background/30 text-muted-foreground opacity-60")}>
                {b.unlocked ? "● " : "○ "}{b.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}
