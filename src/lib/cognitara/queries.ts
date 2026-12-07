import { queryOptions } from "@tanstack/react-query";
import { api } from "./api";

export const qk = {
  health: queryOptions({ queryKey: ["health"], queryFn: api.health, retry: false }),
  student: queryOptions({ queryKey: ["student"], queryFn: api.student, retry: false }),
  topics: queryOptions({ queryKey: ["topics"], queryFn: api.topics, retry: false }),
  concepts: (t: string) =>
    queryOptions({ queryKey: ["concepts", t], queryFn: () => api.concepts(t), retry: false }),
  analysis: (t: string) =>
    queryOptions({ queryKey: ["analysis", t], queryFn: () => api.analysis(t), retry: false }),
  progress: (t: string) =>
    queryOptions({ queryKey: ["progress", t], queryFn: () => api.progress(t), retry: false }),
  history: (t: string) =>
    queryOptions({ queryKey: ["history", t], queryFn: () => api.history(t), retry: false }),
};
