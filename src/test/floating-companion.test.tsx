import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FloatingCompanion } from "@/components/cognitara/FloatingCompanion";
import { qk } from "@/lib/cognitara/queries";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

function TopicsConsumer() {
  const t = useQuery(qk.topics);
  return <div data-testid="topics-count">{t.data?.topics.length ?? 0}</div>;
}

async function renderCompanionAt(path: string, withConsumer = false) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const rootRoute = createRootRoute({
    component: () => (
      <QueryClientProvider client={queryClient}>
        <div data-testid="page-shell">app</div>
        {withConsumer && <TopicsConsumer />}
        <Outlet />
        <FloatingCompanion />
      </QueryClientProvider>
    ),
  });
  const route = createRoute({
    getParentRoute: () => rootRoute,
    path,
    component: () => null,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([route]),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();
  return render(<RouterProvider router={router} />);
}

describe("FloatingCompanion", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders without calling qk.topics as a function and deduplicates /api/topics requests", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      json({
        default_topic: "recursion",
        threshold: 0.7,
        topics: [
          {
            key: "recursion",
            name: "Recursion",
            description: "Recursion basics",
            icon: "🌿",
            concept_count: 3,
            concepts: {},
            diagnostic_questions: 5,
            practice_questions: 5,
            attempt_count: 1,
            latest_percentage: 85,
            comparison: null,
          },
        ],
      }),
    );

    await renderCompanionAt("/progress", true);

    await waitFor(() => {
      expect(screen.getByTestId("topics-count")).toHaveTextContent("1");
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Toggle study companion" }));
    expect(screen.getByText("Avg score: 85%")).toBeInTheDocument();
    expect(screen.getByText("Peak Form", { selector: "p" })).toBeInTheDocument();
  });

  it("recommends Visual, Step-by-Step, or Dry-Run learning when average is below 70%", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      json({
        default_topic: "recursion",
        threshold: 0.7,
        topics: [
          {
            key: "recursion",
            name: "Recursion",
            description: "Recursion basics",
            icon: "🌿",
            concept_count: 3,
            concepts: {},
            diagnostic_questions: 5,
            practice_questions: 5,
            attempt_count: 1,
            latest_percentage: 42,
            comparison: null,
          },
        ],
      }),
    );

    await renderCompanionAt("/progress");
    fireEvent.click(screen.getByRole("button", { name: "Toggle study companion" }));

    await waitFor(() => {
      expect(screen.getByText("Avg score: 42%")).toBeInTheDocument();
    });
    expect(screen.getByText("Needs Recovery", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByText(/Visual, Step-by-Step, or Dry-Run/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open Visual \/ Step \/ Dry-Run/i })).toHaveAttribute(
      "href",
      "/learn",
    );
  });

  it("handles API failures gracefully without crashing the app", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("network down"));

    await renderCompanionAt("/");
    expect(screen.getByTestId("page-shell")).toHaveTextContent("app");

    fireEvent.click(screen.getByRole("button", { name: "Toggle study companion" }));
    await waitFor(() => {
      expect(screen.getByText("Scores unavailable")).toBeInTheDocument();
    });
  });

  it("handles empty topics response gracefully", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      json({
        default_topic: "recursion",
        threshold: 0.7,
        topics: [],
      }),
    );

    await renderCompanionAt("/topics");
    fireEvent.click(screen.getByRole("button", { name: "Toggle study companion" }));
    await waitFor(() => {
      expect(screen.getByText("No scores yet")).toBeInTheDocument();
    });
  });
});
