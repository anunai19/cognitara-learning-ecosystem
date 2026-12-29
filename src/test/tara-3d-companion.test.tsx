import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FloatingCompanion } from "@/components/cognitara/FloatingCompanion";
import { buildTara3DCharacter } from "@/lib/cognitara/tara3dCharacter";
import { EMPTY_WARDROBE, upsertCustomItem, type WardrobeState } from "@/lib/cognitara/wardrobe";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => [...store.keys()][index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    writable: true,
    value: mockStorage,
  });
}

async function renderCompanion(path = "/dashboard") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const rootRoute = createRootRoute({
    component: () => (
      <QueryClientProvider client={queryClient}>
        <Outlet />
        <FloatingCompanion />
      </QueryClientProvider>
    ),
  });
  const route = createRoute({
    getParentRoute: () => rootRoute,
    path,
    component: () => <div data-testid="route-body">page</div>,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([route]),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();
  return render(<RouterProvider router={router} />);
}

describe("tara3dCharacter Three.js rig", () => {
  it("builds a genuine articulated 3D scene graph, syncs wardrobe items, animates, and disposes cleanly", () => {
    const controller = buildTara3DCharacter("focused");
    expect(controller.isExternalGlb).toBe(false);
    expect(controller.root.name).toBe("tara_3d_root");
    expect(controller.root.children.length).toBeGreaterThanOrEqual(3);

    // Sync built-in 3D-mappable items + 1 custom 2D PNG item
    let state: WardrobeState = {
      ...EMPTY_WARDROBE,
      equipped: {
        hats: "sprout-hat",
        glasses: "study-glasses",
        scarves: "mint-scarf",
        hoodies: "green-hoodie",
        pants: "pants-emerald-joggers",
        shoes: "shoes-cyber-runner",
        accessories: "acc-code-holo",
      },
    };
    state = upsertCustomItem(
      state,
      {
        id: "custom-badge",
        name: "Custom Badge",
        category: "hairstyles",
        src: "data:image/png;base64,AAAA",
        cost: 0,
        frame: "upper",
        isCustom: true,
      },
      false,
    );

    const report = controller.setWardrobe(state);
    expect(report.mapped3DCount).toBe(7);
    expect(report.custom2DCount).toBe(1);

    // Trigger greeting & step idle animation frames (including mood shift & drag rotation)
    controller.setMood("happy");
    controller.triggerGreet();
    controller.setManualYawOffset(0.35);
    expect(() => {
      controller.update(0.016, 0.5, 0.4, -0.2, false);
      controller.update(0.016, 3.0, 0, 0, false);
      controller.update(0.016, 3.1, 0, 0, true);
    }).not.toThrow();

    expect(() => controller.dispose()).not.toThrow();
  });
});

describe("FloatingCompanion controls and WebGL fallback", () => {
  beforeEach(() => {
    installMemoryLocalStorage();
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
            latest_percentage: 78,
            comparison: null,
          },
        ],
      }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("supports compact mode, hiding, reopening, and keeping TARA visible beside the interaction panel", async () => {
    const { container } = await renderCompanion("/dashboard");

    // Starts in full floating mode
    expect(container.querySelector('[data-companion-mode="full"]')).toBeInTheDocument();

    // Open interaction dialog while TARA trigger remains visible
    fireEvent.click(screen.getByRole("button", { name: "Toggle study companion" }));
    expect(screen.getByRole("dialog", { name: "TARA study companion" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Toggle study companion" })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("Avg score: 78%")).toBeInTheDocument();
    });

    // Minimize dialog via button
    fireEvent.click(screen.getByRole("button", { name: "Minimize" }));
    expect(screen.queryByRole("dialog", { name: "TARA study companion" })).not.toBeInTheDocument();

    // Toggle compact mode
    fireEvent.click(screen.getByRole("button", { name: "Compact TARA companion" }));
    expect(container.querySelector('[data-companion-mode="compact"]')).toBeInTheDocument();

    // Hide companion completely & reopen with the pill button
    fireEvent.click(screen.getByRole("button", { name: "Hide TARA companion" }));
    expect(screen.queryByRole("button", { name: "Toggle study companion" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show TARA companion" }));
    expect(screen.getByRole("button", { name: "Toggle study companion" })).toBeInTheDocument();
  });
});
