import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StudyMascot } from "@/components/cognitara/StudyMascot";
import type { GrowthSummary } from "@/lib/cognitara/growth";
import {
  BUILTIN_WARDROBE_ITEMS,
  EMPTY_WARDROBE,
  WARDROBE_CATEGORIES,
  applyOutfit,
  computeWardrobeXp,
  deleteCustomItem,
  deleteSavedOutfit,
  getEquippedOrderedLayers,
  mergeWithLegacy,
  migrateLegacyWardrobe,
  saveNamedOutfit,
  toggleEquipItem,
  unlockAndEquipItem,
  upsertCustomItem,
} from "@/lib/cognitara/wardrobe";
import { loadWardrobe, saveWardrobe } from "@/lib/cognitara/wardrobeStorage";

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
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    writable: true,
    value: mockStorage,
  });
  return mockStorage;
}

function makeGrowth(xp = 500): GrowthSummary {
  return {
    xp,
    xpInStage: 0,
    stageProgressPct: 50,
    nextStageXp: 900,
    stage: { id: 4, name: "Young Tree", minXp: 500, maxXp: 899, tagline: "Growing strong." },
    currentStreak: 2,
    longestStreak: 3,
    totalQuestions: 10,
    correctQuestions: 8,
    attemptedTopics: 2,
    masteredTopics: 1,
    improvedTopics: 1,
    badges: [],
  };
}

function renderWardrobe(xp = 500, latestPct: number | null = 82) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <StudyMascot growth={makeGrowth(xp)} latestPct={latestPct} />
    </QueryClientProvider>,
  );
}

describe("TARA wardrobe domain logic", () => {
  it("defines all 11 required categories and preserves legacy item IDs & XP costs", () => {
    const ids = WARDROBE_CATEGORIES.map((c) => c.id);
    expect(ids).toEqual([
      "hairstyles",
      "hats",
      "tshirts",
      "hoodies",
      "jackets",
      "pants",
      "shoes",
      "scarves",
      "glasses",
      "accessories",
      "special_outfits",
    ]);

    const legacy = new Map([
      ["sprout-hat", 40],
      ["study-glasses", 60],
      ["mint-scarf", 80],
      ["wizard-hat", 130],
      ["green-hoodie", 160],
      ["gold-crown", 250],
    ]);
    for (const [id, cost] of legacy.entries()) {
      const item = BUILTIN_WARDROBE_ITEMS.find((i) => i.id === id);
      expect(item).toBeDefined();
      expect(item?.cost).toBe(cost);
    }
  });

  it("migrates legacy cognitara-wardrobe-v1 unlocks without data loss", () => {
    const migrated = migrateLegacyWardrobe({
      owned: ["sprout-hat", "study-glasses", "green-hoodie"],
      equipped: { head: "sprout-hat", accessory: "study-glasses", outfit: "green-hoodie" },
    });
    const merged = mergeWithLegacy(EMPTY_WARDROBE, migrated);
    expect(merged.owned).toEqual(["sprout-hat", "study-glasses", "green-hoodie"]);
    expect(merged.equipped.hats).toBe("sprout-hat");
    expect(merged.equipped.glasses).toBe("study-glasses");
    expect(merged.equipped.hoodies).toBe("green-hoodie");
  });

  it("supports simultaneous layers in proper z-index order and XP-safe equipping", () => {
    let state = { ...EMPTY_WARDROBE };
    const sprout = BUILTIN_WARDROBE_ITEMS.find((i) => i.id === "sprout-hat")!;
    const glasses = BUILTIN_WARDROBE_ITEMS.find((i) => i.id === "study-glasses")!;
    const scarf = BUILTIN_WARDROBE_ITEMS.find((i) => i.id === "mint-scarf")!;
    const crown = BUILTIN_WARDROBE_ITEMS.find((i) => i.id === "gold-crown")!;

    // Cannot unlock crown with only 100 XP
    const denied = unlockAndEquipItem(state, crown, 100);
    expect(denied.unlocked).toBe(false);
    expect(denied.state.owned).toEqual([]);

    // Unlock sprout (40) + glasses (60) + scarf (80) with 250 XP
    state = unlockAndEquipItem(state, sprout, 250).state;
    state = unlockAndEquipItem(state, glasses, 250).state;
    state = unlockAndEquipItem(state, scarf, 250).state;

    const layers = getEquippedOrderedLayers(state, "upper");
    expect(layers.map((l) => l.item.id)).toEqual(["mint-scarf", "study-glasses", "sprout-hat"]);
    expect(computeWardrobeXp(250, state.owned)).toEqual({
      totalXp: 250,
      spentXp: 180,
      availableXp: 70,
    });

    // Toggling off & back on never alters XP
    state = toggleEquipItem(state, sprout);
    expect(state.equipped.hats).toBeUndefined();
    expect(computeWardrobeXp(250, state.owned).availableXp).toBe(70);
  });

  it("saves, applies, deletes outfits and cleans up deleted custom items", () => {
    const customItem = {
      id: "custom-cap-1",
      name: "Emerald Cap",
      category: "hats" as const,
      src: "data:image/png;base64,AAAA",
      cost: 0,
      frame: "upper" as const,
      isCustom: true,
      transform: { x: 2, y: -4, scale: 1.1, rotate: 5 },
    };

    let state = upsertCustomItem(EMPTY_WARDROBE, customItem, true);
    state = saveNamedOutfit(state, "Study Cap Look");
    expect(state.savedOutfits).toHaveLength(1);
    expect(state.savedOutfits[0]?.name).toBe("Study Cap Look");

    // Re-apply after clearing equipped
    state = { ...state, equipped: {} };
    state = applyOutfit(state, state.savedOutfits[0]!, 0);
    expect(state.equipped.hats).toBe("custom-cap-1");

    // Deleting custom item strips it from equipped and saved outfits
    state = deleteCustomItem(state, "custom-cap-1");
    expect(state.customItems).toHaveLength(0);
    expect(state.equipped.hats).toBeUndefined();
    expect(state.savedOutfits[0]?.equipped.hats).toBeUndefined();

    state = deleteSavedOutfit(state, state.savedOutfits[0]!.id);
    expect(state.savedOutfits).toHaveLength(0);
  });

  it("persists wardrobe per student profile across reloads", async () => {
    installMemoryLocalStorage();
    const stateA = upsertCustomItem(
      EMPTY_WARDROBE,
      {
        id: "custom-a",
        name: "Aura Scarf",
        category: "scarves",
        src: "data:image/png;base64,BBBB",
        cost: 0,
        frame: "upper",
        isCustom: true,
      },
      true,
    );
    await saveWardrobe("ana@example.com", stateA);

    const loadedA = await loadWardrobe("ana@example.com");
    const loadedB = await loadWardrobe("bob@example.com");
    expect(loadedA.customItems[0]?.name).toBe("Aura Scarf");
    expect(loadedA.equipped.scarves).toBe("custom-a");
    expect(loadedB.customItems).toHaveLength(0);
  });
});

describe("StudyMascot interactive dress-up UI", () => {
  beforeEach(() => {
    installMemoryLocalStorage();
    vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("/api/student")) return Promise.resolve(json({ student: "Test Student" }));
      if (url.includes("/api/auth/me")) {
        return Promise.resolve(
          json({ authenticated: false, student: "Test Student", email: "", name: "", picture: "" }),
        );
      }
      return Promise.resolve(json({}));
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("equips multiple PNG layers visibly, unlocks with XP, saves and restores outfits, and resets", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    // Pre-seed cached student identity just like <RequireStudent> does on /progress
    queryClient.setQueryData(["student"], { student: "Test Student" });
    const { container, unmount } = render(
      <QueryClientProvider client={queryClient}>
        <StudyMascot growth={makeGrowth(500)} latestPct={88} />
      </QueryClientProvider>,
    );

    const mainStage = () => container.querySelector('[data-tara-stage="main"]')!;

    // Filter Hats & unlock Leaf Sprout (40 XP)
    fireEvent.click(screen.getByRole("tab", { name: /Hats/i }));
    fireEvent.click(screen.getByRole("button", { name: /40 XP/i }));
    await waitFor(() => {
      expect(mainStage().querySelector('[data-wardrobe-layer="sprout-hat"]')).toBeInTheDocument();
    });
    expect(screen.getByText(/460 XP available/i)).toBeInTheDocument();

    // Filter Glasses & unlock Coder Glasses (60 XP) simultaneously
    fireEvent.click(screen.getByRole("tab", { name: /Glasses/i }));
    fireEvent.click(screen.getByRole("button", { name: /60 XP/i }));
    await waitFor(() => {
      expect(mainStage().querySelector('[data-wardrobe-layer="study-glasses"]')).toBeInTheDocument();
    });
    expect(mainStage().querySelector('[data-wardrobe-layer="sprout-hat"]')).toBeInTheDocument();
    expect(screen.getByText(/400 XP available/i)).toBeInTheDocument();

    // Equip Pants (free) and verify auto switch to Full-Frame view renders lower layer
    fireEvent.click(screen.getByRole("tab", { name: /Pants/i }));
    fireEvent.click(screen.getByRole("button", { name: /^Wear$/i }));
    await waitFor(() => {
      expect(mainStage().querySelector('[data-wardrobe-layer="pants-cargo-slate"]')).toBeInTheDocument();
    });

    // Save outfit
    fireEvent.click(screen.getByRole("button", { name: /Save Look/i }));
    fireEvent.change(screen.getByLabelText(/Save current outfit/i), {
      target: { value: "DSA Pro Fit" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Save$/i }));
    expect(await screen.findByText("DSA Pro Fit")).toBeInTheDocument();

    // Reset outfit clears active layers on main stage while preserving XP & saved outfit thumbnail
    fireEvent.click(screen.getByRole("button", { name: /^Reset$/i }));
    await waitFor(() => {
      expect(mainStage().querySelector('[data-wardrobe-layer="sprout-hat"]')).not.toBeInTheDocument();
      expect(mainStage().querySelector('[data-wardrobe-layer="study-glasses"]')).not.toBeInTheDocument();
      expect(mainStage().querySelector('[data-wardrobe-layer="pants-cargo-slate"]')).not.toBeInTheDocument();
    });
    expect(screen.getByText(/400 XP available/i)).toBeInTheDocument();

    // Apply saved outfit restores all layers on main stage
    fireEvent.click(screen.getByRole("button", { name: /^Wear$/i }));
    await waitFor(() => {
      expect(mainStage().querySelector('[data-wardrobe-layer="sprout-hat"]')).toBeInTheDocument();
      expect(mainStage().querySelector('[data-wardrobe-layer="study-glasses"]')).toBeInTheDocument();
      expect(mainStage().querySelector('[data-wardrobe-layer="pants-cargo-slate"]')).toBeInTheDocument();
    });

    // Unmount and remount to verify persistence restores saved outfit & equipped state
    unmount();
    const remountClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    remountClient.setQueryData(["student"], { student: "Test Student" });
    const remount = render(
      <QueryClientProvider client={remountClient}>
        <StudyMascot growth={makeGrowth(500)} latestPct={88} />
      </QueryClientProvider>,
    );
    const remountStage = remount.container.querySelector('[data-tara-stage="main"]')!;
    await waitFor(() => {
      expect(remountStage.querySelector('[data-wardrobe-layer="sprout-hat"]')).toBeInTheDocument();
      expect(remountStage.querySelector('[data-wardrobe-layer="study-glasses"]')).toBeInTheDocument();
      expect(remountStage.querySelector('[data-wardrobe-layer="pants-cargo-slate"]')).toBeInTheDocument();
    });
    expect(screen.getByText(/Saved \(1\)/i)).toBeInTheDocument();
  });

  it("opens the custom clothing upload panel with all 11 category options", async () => {
    renderWardrobe(100, 75);
    fireEvent.click(screen.getByRole("button", { name: /^Upload$/i }));
    expect(screen.getByText("Upload Custom Clothing")).toBeInTheDocument();
    const select = screen.getByLabelText("Category") as HTMLSelectElement;
    expect(select.options).toHaveLength(11);
    expect(screen.getByLabelText("Item name")).toBeInTheDocument();
  });
});
