import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Analysis } from "./analysis";
import type { Approach, TopicId } from "./content";

// Demo mode: progress lives in this browser only. Swap these writes for Flask API calls when connected.
export type AssessmentRecord = { id: string; date: string; analysis: Analysis; answers: Record<string, number> };
export type PracticeRecord = { id: string; date: string; topicId: TopicId; correct: number; total: number };
type State = {
  name: string;
  assessments: AssessmentRecord[];
  practice: PracticeRecord[];
  approach: Approach | null;
  sample: boolean;
};
const empty: State = { name: "", assessments: [], practice: [], approach: null, sample: false };
const KEY = "cognitara-demo-v1";

type Ctx = State & {
  setName: (n: string) => void;
  addAssessment: (r: AssessmentRecord) => void;
  addPractice: (r: PracticeRecord) => void;
  setApproach: (a: Approach) => void;
  loadSample: () => void;
  reset: () => void;
};
const C = createContext<Ctx | null>(null);

const day = (offset: number) => new Date(Date.UTC(2026, 10, 1 + offset)).toISOString();
const mk = (pcts: [number, number, number, number]): Analysis => {
  const ids: TopicId[] = ["recursion", "arrays", "loops", "functions"];
  const topics = ids.map((topicId, i) => {
    const pct = pcts[i] ?? 0;
    const correct = Math.round((pct / 100) * 3);
    return { topicId, correct, total: 3, pct: Math.round((correct / 3) * 100) };
  });
  const correct = topics.reduce((s, t) => s + t.correct, 0);
  return {
    overall: Math.round((correct / 12) * 100), correct, total: 12, topics,
    weak: topics.filter((t) => t.pct < 60).map((t) => t.topicId),
    strong: topics.filter((t) => t.pct >= 80).map((t) => t.topicId),
  };
};
const SAMPLE: State = {
  name: "Aarav", approach: "visual", sample: true,
  assessments: [
    { id: "s1", date: day(0), analysis: mk([0, 67, 67, 33]), answers: {} },
    { id: "s2", date: day(7), analysis: mk([33, 67, 100, 67]), answers: {} },
    { id: "s3", date: day(14), analysis: mk([33, 100, 100, 67]), answers: {} },
    { id: "s4", date: day(21), analysis: mk([67, 100, 100, 100]), answers: {} },
  ],
  practice: [
    { id: "p1", date: day(2), topicId: "recursion", correct: 1, total: 3 },
    { id: "p2", date: day(4), topicId: "functions", correct: 2, total: 3 },
    { id: "p3", date: day(9), topicId: "recursion", correct: 2, total: 3 },
    { id: "p4", date: day(16), topicId: "recursion", correct: 3, total: 3 },
    { id: "p5", date: day(18), topicId: "functions", correct: 3, total: 3 },
  ],
};

export function CognitaraProvider({ children }: { children: ReactNode }) {
  const [s, set] = useState<State>(empty);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) set({ ...empty, ...(JSON.parse(raw) as State) });
    } catch { /* ignore corrupt storage */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(s)); }, [s, ready]);
  const value: Ctx = {
    ...s,
    setName: (name) => set((p) => ({ ...p, name })),
    addAssessment: (r) => set((p) => ({ ...p, assessments: [...p.assessments, r] })),
    addPractice: (r) => set((p) => ({ ...p, practice: [...p.practice, r] })),
    setApproach: (approach) => set((p) => ({ ...p, approach })),
    loadSample: () => set(SAMPLE),
    reset: () => set(empty),
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useCognitara() {
  const c = useContext(C);
  if (!c) throw new Error("useCognitara outside provider");
  return c;
}
