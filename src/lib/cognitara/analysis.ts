import type { Question, TopicId } from "./content";

export const WEAK_BELOW = 60;
export const STRONG_FROM = 80;

export type TopicResult = { topicId: TopicId; correct: number; total: number; pct: number };
export type Analysis = {
  overall: number;
  correct: number;
  total: number;
  topics: TopicResult[];
  weak: TopicId[];
  strong: TopicId[];
};

/** Scores answers (question id → chosen option) per topic; unanswered counts as incorrect. */
export function analyse(questions: Question[], answers: Record<string, number>): Analysis {
  const map = new Map<TopicId, TopicResult>();
  let correct = 0;
  for (const qn of questions) {
    const r = map.get(qn.topicId) ?? { topicId: qn.topicId, correct: 0, total: 0, pct: 0 };
    r.total += 1;
    if (answers[qn.id] === qn.answer) {
      r.correct += 1;
      correct += 1;
    }
    map.set(qn.topicId, r);
  }
  const topics = [...map.values()].map((r) => ({ ...r, pct: Math.round((r.correct / r.total) * 100) }));
  return {
    overall: questions.length ? Math.round((correct / questions.length) * 100) : 0,
    correct,
    total: questions.length,
    topics,
    weak: topics.filter((t) => t.pct < WEAK_BELOW).map((t) => t.topicId),
    strong: topics.filter((t) => t.pct >= STRONG_FROM).map((t) => t.topicId),
  };
}
