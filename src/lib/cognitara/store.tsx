import { createContext, useContext, useState, type ReactNode } from "react";
import type { Approach } from "./content";

type LearningPreferences = { approach: Approach | null; setApproach: (a: Approach) => void };
const Context = createContext<LearningPreferences | null>(null);
export function CognitaraProvider({ children }: { children: ReactNode }) {
  const [approach, setApproach] = useState<Approach | null>(null);
  return <Context.Provider value={{ approach, setApproach }}>{children}</Context.Provider>;
}
export function useCognitara() {
  const context = useContext(Context);
  if (!context) throw new Error("Learning preferences require CognitaraProvider");
  return context;
}
