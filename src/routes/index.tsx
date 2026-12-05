import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Approaches, Features, HeroVisual, HowItWorks } from "@/components/cognitara/Sections";
import { btn, btnGhost } from "@/components/cognitara/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "COGNITARA — Grow Beyond Your Limits" },
      { name: "description", content: "An intelligent adaptive learning ecosystem that finds your knowledge gaps and builds a personalised path." },
      { property: "og:title", content: "COGNITARA — Intelligent Adaptive Learning Ecosystem" },
      { property: "og:description", content: "Diagnostic assessment, weak-concept analysis and three personalised learning approaches." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-16 lg:grid-cols-[1.1fr_1fr] lg:pt-24">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-4 py-1.5 text-xs font-medium text-mint">
            <span className="size-1.5 rounded-full bg-lime shadow-glow" /> Intelligent Adaptive Learning Ecosystem
          </span>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">
            Grow Beyond Your Limits. <span className="text-glow">Learn Beyond the Ordinary.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            An intelligent adaptive learning ecosystem that understands how you learn, identifies your knowledge gaps and creates a personalized path towards academic excellence.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/onboarding" className={btn}>Start Your Learning Journey <ArrowRight className="size-4" /></Link>
            <Link to="/how-it-works" className={btnGhost}>Explore How It Works</Link>
          </div>
          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6">
            {[["7", "learning stages"], ["3", "approaches"], ["4", "core topics"]].map(([v, l]) => (
              <div key={l}><dt className="sr-only">{l}</dt><dd className="font-display text-3xl font-semibold text-glow">{v}</dd><p className="text-xs text-muted-foreground">{l}</p></div>
            ))}
          </dl>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-lg">
          <div className="absolute inset-8 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative animate-float"><HeroVisual /></div>
        </div>
      </section>
      <HowItWorks />
      <Approaches />
      <Features />
    </>
  );
}
