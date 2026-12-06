import { Link } from "@tanstack/react-router";
import { Database, Unplug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "./ui";

export function BackendPending({
  eyebrow,
  title,
  sections,
  endpoints,
}: {
  eyebrow: string;
  title: string;
  sections: string[];
  endpoints: string[];
}) {
  return (
    <div className="mx-auto max-w-7xl px-5 py-14">
      <PageHeader eyebrow={eyebrow} title={title} />
      <div role="status" className="mb-10 flex items-start gap-4 border-y border-border py-6">
        <Unplug className="mt-1 size-6 shrink-0 text-lime" />
        <div>
          <h2 className="font-display text-lg font-semibold">Existing backend not connected</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Your Flask data will appear here once its request and response contracts are verified.
            No student records, results or analytics have been generated.
          </p>
          <p className="mt-3 font-mono text-xs text-mint">{endpoints.join(" · ")}</p>
        </div>
      </div>
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => (
          <section key={section} className="min-h-36 border-b border-border pb-6">
            <h2 className="mb-5 font-display font-medium">{section}</h2>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Database className="size-4" />
              Awaiting Flask data
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              No data available while disconnected.
            </p>
          </section>
        ))}
      </div>
      <Button asChild variant="forest" className="mt-10">
        <Link to="/learn">Explore learning material</Link>
      </Button>
    </div>
  );
}
