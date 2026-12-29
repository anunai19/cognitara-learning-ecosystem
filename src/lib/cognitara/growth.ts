import type { HistoryRow, TopicSummary } from "@/lib/cognitara/api";

export type TreeStage = {
  id: 1 | 2 | 3 | 4 | 5;
  name: string;
  minXp: number;
  maxXp: number | null;
  tagline: string;
};

export const TREE_STAGES: readonly TreeStage[] = [
  { id: 1, name: "Seed", minXp: 0, maxXp: 99, tagline: "Take your first diagnostic to plant your root." },
  { id: 2, name: "Sprout", minXp: 100, maxXp: 249, tagline: "Your first concepts are breaking ground." },
  { id: 3, name: "Sapling", minXp: 250, maxXp: 499, tagline: "Steady practice is strengthening your branches." },
  { id: 4, name: "Young Tree", minXp: 500, maxXp: 899, tagline: "Consistent mastery is filling out your canopy." },
  { id: 5, name: "Blooming Oak", minXp: 900, maxXp: null, tagline: "Strong fundamentals across your DSA ecosystem." },
] as const;

export type GrowthBadge = {
  id: string;
  label: string;
  unlocked: boolean;
  hint: string;
};

export type GrowthSummary = {
  xp: number;
  xpInStage: number;
  stageProgressPct: number;
  nextStageXp: number | null;
  stage: TreeStage;
  currentStreak: number;
  longestStreak: number;
  totalQuestions: number;
  correctQuestions: number;
  attemptedTopics: number;
  masteredTopics: number;
  improvedTopics: number;
  badges: GrowthBadge[];
};

function toDayKey(raw: string): string | null {
  if (!raw) return null;
  const normalized = raw.includes("T") ? raw : raw.replace(" ", "T");
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) {
    const match = raw.match(/^\d{4}-\d{2}-\d{2}/);
    return match ? match[0] : null;
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDays(dayKey: string, delta: number): string {
  const [y, m, d] = dayKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function computeStreaks(rows: HistoryRow[]): { currentStreak: number; longestStreak: number } {
  const uniqueDays = [...new Set(rows.map((r) => toDayKey(r.created_at)).filter((d): d is string => Boolean(d)))].sort();
  if (!uniqueDays.length) return { currentStreak: 0, longestStreak: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    if (uniqueDays[i] === addDays(uniqueDays[i - 1], 1)) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const today = toDayKey(new Date().toISOString())!;
  const yesterday = addDays(today, -1);
  const daySet = new Set(uniqueDays);
  const anchor = daySet.has(today) ? today : daySet.has(yesterday) ? yesterday : null;

  let current = 0;
  let cursor = anchor;
  while (cursor && daySet.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { currentStreak: current, longestStreak: longest };
}

export function computeGrowth(
  topics: TopicSummary[],
  historyRows: HistoryRow[],
  threshold = 70,
): GrowthSummary {
  const totalQuestions = historyRows.length;
  const correctQuestions = historyRows.filter((r) => r.is_correct).length;
  const totalAttempts = topics.reduce((sum, t) => sum + (t.attempt_count || 0), 0);
  const attemptedTopics = topics.filter((t) => t.attempt_count > 0).length;
  const masteredTopics = topics.filter((t) => t.latest_percentage != null && t.latest_percentage >= threshold).length;
  const improvedTopics = topics.filter((t) => (t.comparison?.point_change ?? 0) > 0).length;

  const xp =
    totalQuestions * 10 +
    correctQuestions * 15 +
    totalAttempts * 25 +
    masteredTopics * 60 +
    improvedTopics * 20;

  let stage: TreeStage = TREE_STAGES[0];
  for (const s of TREE_STAGES) {
    if (xp >= s.minXp) stage = s;
  }

  const xpInStage = xp - stage.minXp;
  const stageSpan = stage.maxXp != null ? stage.maxXp - stage.minXp + 1 : 1;
  const stageProgressPct = stage.maxXp != null ? Math.min(100, Math.round((xpInStage / stageSpan) * 100)) : 100;
  const nextStageXp = stage.maxXp != null ? stage.maxXp + 1 : null;

  const { currentStreak, longestStreak } = computeStreaks(historyRows);

  const badges: GrowthBadge[] = [
    { id: "first-root", label: "First Root", unlocked: totalAttempts >= 1, hint: "Complete 1 attempt" },
    { id: "mastery", label: "70%+ Mastery", unlocked: masteredTopics >= 1, hint: "Reach 70% in a topic" },
    { id: "comeback", label: "Comeback Leaf", unlocked: improvedTopics >= 1, hint: "Improve diagnostic -> practice" },
    { id: "streak-3", label: "3-Day Streak", unlocked: longestStreak >= 3, hint: "Study 3 consecutive days" },
    { id: "explorer", label: "Branch Explorer", unlocked: attemptedTopics >= 3, hint: "Attempt 3 different topics" },
  ];

  return {
    xp,
    xpInStage,
    stageProgressPct,
    nextStageXp,
    stage,
    currentStreak,
    longestStreak,
    totalQuestions,
    correctQuestions,
    attemptedTopics,
    masteredTopics,
    improvedTopics,
    badges,
  };
}
