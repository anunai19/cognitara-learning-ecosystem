import { Link } from "@tanstack/react-router";
import { Sprout } from "lucide-react";
import { useCognitara } from "@/lib/cognitara/store";
import { Panel, btn, btnGhost } from "./ui";

export function NoAssessment({ what }: { what: string }) {
  const { loadSample } = useCognitara();
  return (
    <Panel className="mx-auto max-w-xl p-10 text-center">
      <Sprout className="mx-auto mb-4 size-10 text-lime" />
      <h2 className="text-xl font-semibold">Nothing has grown here yet</h2>
      <p className="mt-2 text-sm text-muted-foreground">Take the diagnostic to see your {what}. For a quick demonstration you can also load clearly-labelled sample data.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/assessment" className={btn}>Take the diagnostic</Link>
        <button className={btnGhost} onClick={loadSample}>Load sample data</button>
      </div>
    </Panel>
  );
}
