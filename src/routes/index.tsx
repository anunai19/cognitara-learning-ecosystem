import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Approaches, Features, HowItWorks, LearningTimeEvidence } from "@/components/cognitara/Sections";
import { btn, btnGhost } from "@/components/cognitara/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "COGNITARA — Grow Beyond Your Limits" },
      {
        name: "description",
        content:
          "An intelligent adaptive learning ecosystem that finds your knowledge gaps and builds a personalised path.",
      },
      { property: "og:title", content: "COGNITARA — Intelligent Adaptive Learning Ecosystem" },
      {
        property: "og:description",
        content:
          "Diagnostic assessment, weak-concept analysis and three personalised learning approaches.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <section className="home-hero">
        <img
          src="/hero-tree.png"
          alt="A crystalline intelligence seed suspended among luminous fern leaves and living roots"
          className="home-hero-image"
          fetchPriority="high"
        />
        <div className="home-hero-shade" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-background to-transparent"
        />
        <div className="pointer-events-none absolute bottom-12 right-8 z-20 hidden rounded-2xl border border-primary/25 bg-background/60 px-5 py-4 backdrop-blur-md lg:block">
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-mint shadow-glow" />
            Recursion ? Base Case
          </p>
          <p className="mt-1.5 font-display text-lg font-semibold text-foreground">
            <span className="text-mint">50%</span> ? 100%
          </p>
          <div className="mt-2 h-1.5 w-48 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-full rounded-full bg-glow" />
          </div>
        </div>
        <div className="home-hero-inner">
          <div className="home-hero-copy animate-fade-up">
            <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-mint">
              Intelligent Adaptive Learning Ecosystem
            </p>
            <h1 className="home-brand">COGNITARA</h1>
            <h2 className="mt-5 text-3xl font-semibold leading-tight sm:text-4xl">
              Grow Beyond Your Limits.
              <br />
              <span className="text-glow">Learn Beyond the Ordinary.</span>
            </h2>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground">
              An intelligent adaptive learning ecosystem that understands how you learn, identifies
              your knowledge gaps and creates a personalized path towards academic excellence.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/onboarding" className={btn}>
                Start Your Learning Journey <ArrowRight className="size-4" />
              </Link>
              <Link to="/how-it-works" className={btnGhost}>
                Explore How It Works
              </Link>
            </div>
            <dl className="mt-10 grid max-w-sm grid-cols-3 gap-5">
              {[
                ["7", "learning stages"],
                ["3", "approaches"],
                ["∞", "potential"],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="text-xs text-muted-foreground">{l}</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold text-mint">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
      <HowItWorks />
      <LearningTimeEvidence />
      <Approaches />
      <Features />
    </>
  );
}
