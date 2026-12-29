// Centralised client for the existing COGNITARA Flask API.
// Shapes follow COGNITARA_API_REFERENCE.md exactly; nothing here invents data.

// Same-origin API requests are routed by vercel.json to the existing Render
// Flask service. Keep this relative so browser session and CSRF cookies stay
// on the Vercel origin.
export const API_BASE = "";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export type Option = { key: string; text: string };
export type Question = {
  id: string;
  category: string;
  category_name: string;
  question: string;
  options: Option[];
  difficulty: number;
  selection_reason?: string;
};
export type TopicSummary = {
  key: string;
  name: string;
  description: string;
  icon: string;
  concept_count: number;
  concepts: Record<string, string>;
  diagnostic_questions: number;
  practice_questions: number;
  attempt_count: number;
  latest_percentage: number | null;
  comparison: Comparison | null;
};
export type TopicsResponse = { default_topic: string; threshold: number; topics: TopicSummary[] };
export type Concept = {
  key: string;
  name: string;
  short: string;
  summary: string;
  explanation: string;
  example: string;
  example_code: string;
  key_terms: string[];
  checklist: string[];
  practice: string;
  diagnostic_questions: number;
  practice_questions: number;
};
export type ConceptsResponse = {
  topic: string;
  topic_name: string;
  threshold: number;
  concepts: Concept[];
};
export type QuizResponse = {
  stage: "diagnostic" | "practice";
  topic: string;
  topic_name: string;
  questions: Question[];
  weak_areas?: string[];
  adaptive_basis: { rule: string; threshold: number; question_ids?: string[] };
};
export type CheckResponse = {
  question_id: string;
  topic: string;
  selected: string;
  is_correct: boolean;
  correct_answer: string;
  explanation: string;
};
export type CategoryScore = { correct: number; total: number };
export type Explanation = {
  question_id: string;
  category: string;
  category_name?: string;
  difficulty?: number;
  question?: string;
  selected: string;
  correct_answer: string;
  is_correct: boolean;
  explanation: string;
};
export type NextStep = { ready: boolean; question_count: number; message: string };
export type Recommendation = Record<string, unknown>;
export type SubmitResponse = {
  stage: string;
  topic: string;
  topic_name: string;
  score: number;
  total: number;
  percentage: number;
  category_scores: Record<string, CategoryScore>;
  explanations: Explanation[];
  attempt_id: number;
  student: string;
  weak_areas: string[];
  weak_area_names: string[];
  recommendations: Recommendation[];
  next_step?: NextStep;
};
export type Analysis = SubmitResponse & { created_at?: string };
export type Comparison = {
  initial_percentage: number;
  latest_percentage: number;
  point_change: number;
  relative_change: number;
  direction: string;
  message: string;
};
export type ProgressConcept = {
  concept: string;
  name: string;
  short: string;
  diagnostic_percentage: number | null;
  practice_percentage: number | null;
  point_change: number | null;
  status: string;
  was_weak: boolean;
};
export type ProgressResponse = {
  student: string;
  topic: string;
  topic_name: string;
  attempts: Record<string, unknown>[];
  comparison: Comparison | null;
  concepts: ProgressConcept[];
  counts: { attempt_count: number; diagnostic_count: number; practice_count: number };
};
export type HistoryRow = {
  question_id: string;
  category: string;
  selected: string;
  correct_answer: string;
  is_correct: boolean;
  stage: string;
  created_at: string;
  topic: string;
};
export type Answer = { id: string; answer: string };
export type GoogleAuthResponse = {
  authenticated: boolean;
  student: string;
  email: string;
  name: string;
  picture: string;
};

let csrfToken: string | null = null;
export const resetCsrf = () => {
  csrfToken = null;
};

async function ensureCsrf(): Promise<string> {
  if (csrfToken) return csrfToken;
  const data = await request<{ csrf_token: string }>("/api/csrf-token");
  csrfToken = data.csrf_token;
  return csrfToken;
}

async function request<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) headers["X-CSRF-Token"] = await ensureCsrf();
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...init, method, headers, credentials: "include" });
  } catch {
    throw new ApiError(`Cannot reach the COGNITARA backend at ${API_BASE}.`, 0);
  }
  const body = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok) {
    if (res.status === 403 && !retried && method !== "GET") {
      csrfToken = null;
      return request<T>(path, init, true);
    }
    const msg = body?.["error"] ?? body?.["message"];
    throw new ApiError(typeof msg === "string" ? msg : `Request failed (${res.status})`, res.status);
  }
  const token = body?.["csrf_token"];
  if (typeof token === "string") csrfToken = token;
  return body as T;
}

const q = (params: Record<string, string>) => `?${new URLSearchParams(params).toString()}`;
const post = (body: unknown) => ({ method: "POST", body: JSON.stringify(body) });

export const api = {
  health: () =>
    request<{ status: string; engine: string; claims_ai: boolean; topics: number; message: string }>(
      "/api/health",
    ),
  topics: () => request<TopicsResponse>("/api/topics"),
  concepts: (topic: string) => request<ConceptsResponse>(`/api/concepts${q({ topic })}`),
  student: () => request<{ student: string }>("/api/student"),
  onboard: (student: string) =>
    request<{ student: string; saved: boolean }>("/api/student", post({ student })),
  clearStudent: () =>
    request<{ student: string; cleared: boolean }>("/api/student", { method: "DELETE" }),
  googleSignIn: async (id_token: string) => {
    const res = await request<GoogleAuthResponse>("/api/auth/google", post({ id_token }));
    resetCsrf(); // Backend rotates CSRF token on Google sign-in without returning it.
    return res;
  },
  authMe: () => request<GoogleAuthResponse>("/api/auth/me"),
  authLogout: async () => {
    const res = await request<{ authenticated: boolean; logged_out: boolean }>(
      "/api/auth/logout",
      { method: "POST" },
    );
    resetCsrf();
    return res;
  },
  quiz: (stage: "diagnostic" | "practice", topic: string) =>
    request<QuizResponse>(`/api/quiz${q({ stage, topic })}`),
  check: (topic: string, id: string, answer: string) =>
    request<CheckResponse>("/api/check", post({ stage: "practice", topic, id, answer })),
  submit: (student: string, stage: "diagnostic" | "practice", topic: string, answers: Answer[]) =>
    request<SubmitResponse>("/api/submit", post({ student, stage, topic, answers })),
  progress: (topic: string) => request<ProgressResponse>(`/api/progress${q({ topic })}`),
  analysis: (topic: string) =>
    request<{ student: string; topic: string; analysis: Analysis | null }>(
      `/api/analysis${q({ topic })}`,
    ),
  history: (topic: string) =>
    request<{ student: string; topic: string; question_results: HistoryRow[] }>(
      `/api/history${q({ topic })}`,
    ),
};

export const pct = (s: CategoryScore) => (s.total ? Math.round((s.correct / s.total) * 100) : 0);
