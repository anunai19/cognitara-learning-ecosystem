import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { pageMeta } from "@/lib/cognitara/seo";
import { useCognitara } from "@/lib/cognitara/store";
import { DemoBadge, PageHeader, Panel, btn } from "@/components/cognitara/ui";

export const Route = createFileRoute("/onboarding")({
  head: () => pageMeta("Get Started", "Begin your personalised learning journey with COGNITARA."),
  component: Onboarding,
});

function Onboarding() {
  const { name, setName } = useCognitara();
  const [value, setValue] = useState(name);
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-xl px-5 py-20">
      <PageHeader eyebrow="Stage 01 · Onboarding" title="Let's plant your learning path">Tell us your name, then take a short diagnostic across four programming topics.</PageHeader>
      <Panel>
        <form onSubmit={(e) => { e.preventDefault(); setName(value.trim()); navigate({ to: "/assessment" }); }}>
          <label htmlFor="name" className="text-sm font-medium">Your name</label>
          <input id="name" required value={value} onChange={(e) => setValue(e.target.value)} placeholder="e.g. Aarav" className="mt-2 w-full rounded-xl border border-input bg-background/60 px-4 py-3 outline-hidden focus:border-primary focus:ring-3 focus:ring-ring/30" />
          <button type="submit" className={`${btn} mt-6 w-full`}>Continue to diagnostic</button>
        </form>
        <div className="mt-5"><DemoBadge /></div>
      </Panel>
    </div>
  );
}
