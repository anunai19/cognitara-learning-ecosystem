import type { Analysis } from "./analysis";
import { APPROACHES, topicById, type Approach } from "./content";

export function recommendations(a: Analysis, approach: Approach | null): string[] {
  const style = APPROACHES.find((x) => x.id === approach)?.name ?? "a learning approach that suits you";
  const out = a.weak.map((id) => `Study ${topicById(id).name} with ${style}, then complete its targeted practice set.`);
  const developing = a.topics.filter((t) => !a.weak.includes(t.topicId) && !a.strong.includes(t.topicId));
  for (const t of developing) out.push(`${topicById(t.topicId).name} is developing at ${t.pct}% — one practice round will help it take root.`);
  if (!out.length) out.push("Every topic is strong. Retake the diagnostic later to confirm your mastery holds.");
  return out;
}
