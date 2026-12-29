export type ClothingCategory =
  | "hairstyles"
  | "hats"
  | "tshirts"
  | "hoodies"
  | "jackets"
  | "pants"
  | "shoes"
  | "scarves"
  | "glasses"
  | "accessories"
  | "special_outfits";

export type LayerFrame = "upper" | "lower";

export type LayerTransform = {
  /** Horizontal offset as % of frame width (-50 to 50). */
  x: number;
  /** Vertical offset as % of frame height (-50 to 50). */
  y: number;
  /** Scale multiplier (0.25 to 2.5). */
  scale: number;
  /** Rotation in degrees (-45 to 45). */
  rotate: number;
};

export const DEFAULT_TRANSFORM: LayerTransform = {
  x: 0,
  y: 0,
  scale: 1,
  rotate: 0,
};

export type WardrobeCategoryMeta = {
  id: ClothingCategory;
  label: string;
  shortLabel: string;
  frame: LayerFrame;
  zIndex: number;
  description: string;
};

export const WARDROBE_CATEGORIES: readonly WardrobeCategoryMeta[] = [
  {
    id: "hairstyles",
    label: "Hairstyles",
    shortLabel: "Hair",
    frame: "upper",
    zIndex: 40,
    description: "Anime hair highlights & accent streaks",
  },
  {
    id: "hats",
    label: "Hats",
    shortLabel: "Hats",
    frame: "upper",
    zIndex: 50,
    description: "Crowns, sprouts & headwear",
  },
  {
    id: "tshirts",
    label: "T-shirts",
    shortLabel: "Tees",
    frame: "upper",
    zIndex: 20,
    description: "Base graphic tees under jackets",
  },
  {
    id: "hoodies",
    label: "Hoodies",
    shortLabel: "Hoodies",
    frame: "upper",
    zIndex: 25,
    description: "Cozy pullover & techwear hoodies",
  },
  {
    id: "jackets",
    label: "Jackets",
    shortLabel: "Jackets",
    frame: "upper",
    zIndex: 30,
    description: "Open cyber & varsity outerwear",
  },
  {
    id: "pants",
    label: "Pants",
    shortLabel: "Pants",
    frame: "lower",
    zIndex: 15,
    description: "Cargo trousers & emerald joggers",
  },
  {
    id: "shoes",
    label: "Shoes",
    shortLabel: "Shoes",
    frame: "lower",
    zIndex: 16,
    description: "Futuristic runners & high-tops",
  },
  {
    id: "scarves",
    label: "Scarves",
    shortLabel: "Scarves",
    frame: "upper",
    zIndex: 35,
    description: "Wrapped knit & mint scarves",
  },
  {
    id: "glasses",
    label: "Glasses",
    shortLabel: "Glasses",
    frame: "upper",
    zIndex: 45,
    description: "Frames & futuristic HUD visors",
  },
  {
    id: "accessories",
    label: "Accessories",
    shortLabel: "Extras",
    frame: "upper",
    zIndex: 55,
    description: "Headsets & floating holo gear",
  },
  {
    id: "special_outfits",
    label: "Special outfits",
    shortLabel: "Special",
    frame: "upper",
    zIndex: 18,
    description: "Full signature sets & cloaks",
  },
] as const;

export const CATEGORY_MAP: Record<ClothingCategory, WardrobeCategoryMeta> = WARDROBE_CATEGORIES.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<ClothingCategory, WardrobeCategoryMeta>,
);

export type WardrobeItem = {
  id: string;
  name: string;
  category: ClothingCategory;
  src: string;
  cost: number;
  frame: LayerFrame;
  isCustom?: boolean;
  isLegacy?: boolean;
  description?: string;
  transform?: LayerTransform;
  createdAt?: string;
};

export type EquippedSlots = Partial<Record<ClothingCategory, string>>;

export type SavedOutfit = {
  id: string;
  name: string;
  equipped: EquippedSlots;
  createdAt: string;
  updatedAt: string;
};

export type WardrobeState = {
  version: 2;
  owned: string[];
  equipped: EquippedSlots;
  customItems: WardrobeItem[];
  savedOutfits: SavedOutfit[];
};

export const EMPTY_WARDROBE: WardrobeState = {
  version: 2,
  owned: [],
  equipped: {},
  customItems: [],
  savedOutfits: [],
};

/**
 * Built-in catalog preserving every existing unlocked/shop item ID and XP cost.
 * All images are real transparent RGBA PNG layers aligned to TARA's 1:1 portrait
 * (or 768x614 lower-body extension for Pants & Shoes).
 */
export const BUILTIN_WARDROBE_ITEMS: readonly WardrobeItem[] = [
  // Hairstyles
  {
    id: "hair-emerald-tips",
    name: "Emerald Tips",
    category: "hairstyles",
    src: "/wardrobe/hair-emerald-tips.png",
    cost: 0,
    frame: "upper",
    description: "Glowing mint anime hair streaks.",
  },
  {
    id: "hair-silver-streak",
    name: "Frost Silver Streak",
    category: "hairstyles",
    src: "/wardrobe/hair-silver-streak.png",
    cost: 70,
    frame: "upper",
    description: "Ice-silver highlights with star glints.",
  },

  // Hats (legacy IDs & costs preserved exactly)
  {
    id: "sprout-hat",
    name: "Leaf Sprout",
    category: "hats",
    src: "/wardrobe/sprout-hat.png",
    cost: 40,
    frame: "upper",
    isLegacy: true,
    description: "Signature COGNITARA growth sprout.",
  },
  {
    id: "wizard-hat",
    name: "DSA Wizard Hat",
    category: "hats",
    src: "/wardrobe/wizard-hat.png",
    cost: 130,
    frame: "upper",
    isLegacy: true,
    description: "Pointed arcane hat with star sigil.",
  },
  {
    id: "gold-crown",
    name: "Mastery Crown",
    category: "hats",
    src: "/wardrobe/gold-crown.png",
    cost: 250,
    frame: "upper",
    isLegacy: true,
    description: "Royal gold crown with emerald gems.",
  },

  // T-shirts
  {
    id: "tee-classic-dev",
    name: "Classic Dev Tee",
    category: "tshirts",
    src: "/wardrobe/tee-classic-dev.png",
    cost: 0,
    frame: "upper",
    description: "Charcoal tee with mint code emblem.",
  },
  {
    id: "tee-binary-mint",
    name: "Mint Binary Tee",
    category: "tshirts",
    src: "/wardrobe/tee-binary-mint.png",
    cost: 50,
    frame: "upper",
    description: "Emerald cyber tee with 01 stripe motif.",
  },

  // Hoodies (legacy ID & cost preserved)
  {
    id: "green-hoodie",
    name: "Emerald Hoodie",
    category: "hoodies",
    src: "/wardrobe/green-hoodie.png",
    cost: 160,
    frame: "upper",
    isLegacy: true,
    description: "Cozy emerald pullover with mint cords.",
  },
  {
    id: "hoodie-cyber-night",
    name: "Cyber Night Hoodie",
    category: "hoodies",
    src: "/wardrobe/hoodie-cyber-night.png",
    cost: 190,
    frame: "upper",
    description: "Obsidian techwear hoodie with lime chevrons.",
  },

  // Jackets
  {
    id: "jacket-emerald-tech",
    name: "Emerald Tech Jacket",
    category: "jackets",
    src: "/wardrobe/jacket-emerald-tech.png",
    cost: 90,
    frame: "upper",
    description: "Open high-collar jacket with neon seams.",
  },
  {
    id: "jacket-varsity-neon",
    name: "Neon Varsity Jacket",
    category: "jackets",
    src: "/wardrobe/jacket-varsity-neon.png",
    cost: 140,
    frame: "upper",
    description: "White-sleeve emerald varsity bomber.",
  },

  // Pants (lower frame)
  {
    id: "pants-cargo-slate",
    name: "Tapered Cargo Pants",
    category: "pants",
    src: "/wardrobe/pants-cargo-slate.png",
    cost: 0,
    frame: "lower",
    description: "Slate tech cargo pants with belt strap.",
  },
  {
    id: "pants-emerald-joggers",
    name: "Emerald Stripe Joggers",
    category: "pants",
    src: "/wardrobe/pants-emerald-joggers.png",
    cost: 75,
    frame: "lower",
    description: "Dark joggers with glowing side stripes.",
  },

  // Shoes (lower frame)
  {
    id: "shoes-cyber-runner",
    name: "Cyber Runner Sneakers",
    category: "shoes",
    src: "/wardrobe/shoes-cyber-runner.png",
    cost: 0,
    frame: "lower",
    description: "Sleek sneakers with glowing mint soles.",
  },
  {
    id: "shoes-mint-hightop",
    name: "Mint High-Tops",
    category: "shoes",
    src: "/wardrobe/shoes-mint-hightop.png",
    cost: 65,
    frame: "lower",
    description: "Clean white and emerald high-top kicks.",
  },

  // Scarves (legacy ID & cost preserved)
  {
    id: "mint-scarf",
    name: "Mint Scarf",
    category: "scarves",
    src: "/wardrobe/mint-scarf.png",
    cost: 80,
    frame: "upper",
    isLegacy: true,
    description: "Soft draped mint scarf with lime stripe.",
  },
  {
    id: "scarf-forest-knit",
    name: "Forest Knit Scarf",
    category: "scarves",
    src: "/wardrobe/scarf-forest-knit.png",
    cost: 55,
    frame: "upper",
    description: "Deep forest knit scarf with woven ribs.",
  },

  // Glasses (legacy ID & cost preserved)
  {
    id: "study-glasses",
    name: "Coder Glasses",
    category: "glasses",
    src: "/wardrobe/study-glasses.png",
    cost: 60,
    frame: "upper",
    isLegacy: true,
    description: "Sharp rectangular frames for late-night debugging.",
  },
  {
    id: "glasses-cyber-visor",
    name: "Emerald Visor Shades",
    category: "glasses",
    src: "/wardrobe/glasses-cyber-visor.png",
    cost: 110,
    frame: "upper",
    description: "Translucent emerald HUD visor glasses.",
  },

  // Accessories
  {
    id: "acc-dev-headset",
    name: "Dev Headset",
    category: "accessories",
    src: "/wardrobe/acc-dev-headset.png",
    cost: 45,
    frame: "upper",
    description: "Over-ear emerald headset with boom mic.",
  },
  {
    id: "acc-code-holo",
    name: "Floating Code Holo",
    category: "accessories",
    src: "/wardrobe/acc-code-holo.png",
    cost: 120,
    frame: "upper",
    description: "Orbiting holographic code sphere & crystal.",
  },

  // Special outfits
  {
    id: "outfit-scholar-cloak",
    name: "Academy Scholar Cloak",
    category: "special_outfits",
    src: "/wardrobe/outfit-scholar-cloak.png",
    cost: 220,
    frame: "upper",
    description: "Gold-trimmed emerald mantle with jewel clasp.",
  },
  {
    id: "outfit-apex-armor",
    name: "Apex Emerald Armor",
    category: "special_outfits",
    src: "/wardrobe/outfit-apex-armor.png",
    cost: 300,
    frame: "upper",
    description: "Armored shoulder plates & glowing core.",
  },
] as const;

export const LEGACY_ITEM_CATEGORY_MAP: Readonly<Record<string, ClothingCategory>> = {
  "sprout-hat": "hats",
  "wizard-hat": "hats",
  "gold-crown": "hats",
  "study-glasses": "glasses",
  "mint-scarf": "scarves",
  "green-hoodie": "hoodies",
};

export const BUILTIN_BY_ID: Record<string, WardrobeItem> = BUILTIN_WARDROBE_ITEMS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, WardrobeItem>,
);

export function normalizeStudentKey(identity: string | null | undefined): string {
  const cleaned = (identity ?? "").trim().toLowerCase().replace(/[^a-z0-9@._-]+/g, "_");
  return cleaned || "guest";
}

export function getAllItems(state: WardrobeState): WardrobeItem[] {
  return [...BUILTIN_WARDROBE_ITEMS, ...state.customItems];
}

export function getItemById(state: WardrobeState, id: string | undefined): WardrobeItem | null {
  if (!id) return null;
  return BUILTIN_BY_ID[id] ?? state.customItems.find((i) => i.id === id) ?? null;
}

export function isItemOwned(state: WardrobeState, item: WardrobeItem): boolean {
  return Boolean(item.isCustom) || item.cost === 0 || state.owned.includes(item.id);
}

/**
 * Preserves the exact existing XP economy:
 * - Only built-in items with cost > 0 consume XP when unlocked.
 * - Custom uploads are always free (0 XP).
 * - Wearing/removing/saving clothes never awards or spends XP.
 */
export function computeWardrobeXp(totalXp: number, ownedIds: readonly string[]) {
  const safeTotal = Number.isFinite(totalXp) ? Math.max(0, Math.floor(totalXp)) : 0;
  const spentXp = BUILTIN_WARDROBE_ITEMS.filter(
    (item) => item.cost > 0 && ownedIds.includes(item.id),
  ).reduce((sum, item) => sum + item.cost, 0);
  const availableXp = Math.max(0, safeTotal - spentXp);
  return { totalXp: safeTotal, spentXp, availableXp };
}

export function getEquippedOrderedLayers(
  state: WardrobeState,
  frame?: LayerFrame,
): { item: WardrobeItem; zIndex: number; transform: LayerTransform }[] {
  const layers: { item: WardrobeItem; zIndex: number; transform: LayerTransform }[] = [];
  for (const cat of WARDROBE_CATEGORIES) {
    if (frame && cat.frame !== frame) continue;
    const id = state.equipped[cat.id];
    if (!id) continue;
    const item = getItemById(state, id);
    if (!item) continue;
    layers.push({
      item,
      zIndex: cat.zIndex,
      transform: item.transform ?? DEFAULT_TRANSFORM,
    });
  }
  return layers.sort((a, b) => a.zIndex - b.zIndex);
}

export function hasLowerBodyEquipped(state: WardrobeState): boolean {
  return Boolean(state.equipped.pants || state.equipped.shoes);
}

export function getEquippedCount(state: WardrobeState): number {
  let count = 0;
  for (const cat of WARDROBE_CATEGORIES) {
    if (state.equipped[cat.id] && getItemById(state, state.equipped[cat.id])) {
      count += 1;
    }
  }
  return count;
}

export function toggleEquipItem(state: WardrobeState, item: WardrobeItem): WardrobeState {
  const isCurrentlyEquipped = state.equipped[item.category] === item.id;
  const nextEquipped: EquippedSlots = { ...state.equipped };
  if (isCurrentlyEquipped) {
    delete nextEquipped[item.category];
  } else {
    nextEquipped[item.category] = item.id;
  }
  return { ...state, equipped: nextEquipped };
}

export function unlockAndEquipItem(
  state: WardrobeState,
  item: WardrobeItem,
  totalXp: number,
): { state: WardrobeState; unlocked: boolean } {
  if (isItemOwned(state, item)) {
    return { state: toggleEquipItem(state, item), unlocked: false };
  }
  const { availableXp } = computeWardrobeXp(totalXp, state.owned);
  if (availableXp < item.cost) {
    return { state, unlocked: false };
  }
  return {
    unlocked: true,
    state: {
      ...state,
      owned: state.owned.includes(item.id) ? state.owned : [...state.owned, item.id],
      equipped: { ...state.equipped, [item.category]: item.id },
    },
  };
}

export function removeSlot(state: WardrobeState, category: ClothingCategory): WardrobeState {
  if (!(category in state.equipped)) return state;
  const nextEquipped: EquippedSlots = { ...state.equipped };
  delete nextEquipped[category];
  return { ...state, equipped: nextEquipped };
}

export function resetEquipped(state: WardrobeState): WardrobeState {
  return { ...state, equipped: {} };
}

export function saveNamedOutfit(
  state: WardrobeState,
  rawName: string,
  existingId?: string,
): WardrobeState {
  const name = rawName.trim().slice(0, 48);
  if (!name) return state;
  const now = new Date().toISOString();
  const cleanEquipped: EquippedSlots = {};
  for (const cat of WARDROBE_CATEGORIES) {
    const id = state.equipped[cat.id];
    if (id && getItemById(state, id)) cleanEquipped[cat.id] = id;
  }
  if (!Object.keys(cleanEquipped).length) return state;

  if (existingId) {
    const idx = state.savedOutfits.findIndex((o) => o.id === existingId);
    if (idx !== -1) {
      const updated = [...state.savedOutfits];
      const prev = updated[idx]!;
      updated[idx] = { ...prev, name, equipped: cleanEquipped, updatedAt: now };
      return { ...state, savedOutfits: updated };
    }
  }

  const id = `outfit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const next: SavedOutfit = { id, name, equipped: cleanEquipped, createdAt: now, updatedAt: now };
  return { ...state, savedOutfits: [next, ...state.savedOutfits] };
}

export function applyOutfit(state: WardrobeState, outfit: SavedOutfit, totalXp: number): WardrobeState {
  const { availableXp } = computeWardrobeXp(totalXp, state.owned);
  void availableXp;
  const nextEquipped: EquippedSlots = {};
  for (const cat of WARDROBE_CATEGORIES) {
    const id = outfit.equipped[cat.id];
    if (!id) continue;
    const item = getItemById(state, id);
    if (item && isItemOwned(state, item)) {
      nextEquipped[cat.id] = item.id;
    }
  }
  return { ...state, equipped: nextEquipped };
}

export function deleteSavedOutfit(state: WardrobeState, outfitId: string): WardrobeState {
  return {
    ...state,
    savedOutfits: state.savedOutfits.filter((o) => o.id !== outfitId),
  };
}

export function upsertCustomItem(
  state: WardrobeState,
  item: WardrobeItem,
  equipNow = true,
): WardrobeState {
  const existingIdx = state.customItems.findIndex((i) => i.id === item.id);
  const customItems = [...state.customItems];
  const normalized: WardrobeItem = {
    ...item,
    cost: 0,
    isCustom: true,
    frame: CATEGORY_MAP[item.category].frame,
    createdAt: item.createdAt ?? new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    customItems[existingIdx] = normalized;
  } else {
    customItems.unshift(normalized);
  }

  const nextEquipped: EquippedSlots = { ...state.equipped };
  if (equipNow) {
    // If category changed on edit, clean old slot reference
    for (const cat of WARDROBE_CATEGORIES) {
      if (cat.id !== normalized.category && nextEquipped[cat.id] === normalized.id) {
        delete nextEquipped[cat.id];
      }
    }
    nextEquipped[normalized.category] = normalized.id;
  }

  return { ...state, customItems, equipped: nextEquipped };
}

export function deleteCustomItem(state: WardrobeState, itemId: string): WardrobeState {
  const nextEquipped: EquippedSlots = { ...state.equipped };
  for (const cat of WARDROBE_CATEGORIES) {
    if (nextEquipped[cat.id] === itemId) delete nextEquipped[cat.id];
  }
  const savedOutfits = state.savedOutfits.map((outfit) => {
    let changed = false;
    const eq: EquippedSlots = { ...outfit.equipped };
    for (const cat of WARDROBE_CATEGORIES) {
      if (eq[cat.id] === itemId) {
        delete eq[cat.id];
        changed = true;
      }
    }
    return changed ? { ...outfit, equipped: eq, updatedAt: new Date().toISOString() } : outfit;
  });

  return {
    ...state,
    customItems: state.customItems.filter((i) => i.id !== itemId),
    equipped: nextEquipped,
    savedOutfits,
  };
}

/**
 * Safely migrate legacy `cognitara-wardrobe-v1` shape:
 * `{ owned: string[], equipped: { head?: string, outfit?: string, accessory?: string } }`
 * into the new 11-category v2 format without losing any unlocked items.
 */
export function migrateLegacyWardrobe(raw: unknown): Partial<WardrobeState> {
  if (!raw || typeof raw !== "object") return {};
  const obj = raw as { owned?: unknown; equipped?: unknown };
  const owned = Array.isArray(obj.owned)
    ? obj.owned.filter((id): id is string => typeof id === "string" && id in BUILTIN_BY_ID)
    : [];
  const equipped: EquippedSlots = {};
  if (obj.equipped && typeof obj.equipped === "object") {
    for (const val of Object.values(obj.equipped as Record<string, unknown>)) {
      if (typeof val === "string") {
        const mappedCat = LEGACY_ITEM_CATEGORY_MAP[val] ?? BUILTIN_BY_ID[val]?.category;
        if (mappedCat) equipped[mappedCat] = val;
      }
    }
  }
  return { owned, equipped };
}

export function clampTransform(t?: Partial<LayerTransform>): LayerTransform {
  const num = (v: unknown, fallback: number, min: number, max: number) =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
  return {
    x: Math.round(num(t?.x, 0, -50, 50) * 10) / 10,
    y: Math.round(num(t?.y, 0, -50, 50) * 10) / 10,
    scale: Math.round(num(t?.scale, 1, 0.25, 2.5) * 100) / 100,
    rotate: Math.round(num(t?.rotate, 0, -45, 45)),
  };
}

export function sanitizeWardrobeState(raw: unknown): WardrobeState {
  if (!raw || typeof raw !== "object") return { ...EMPTY_WARDROBE };
  const obj = raw as Partial<WardrobeState>;

  const owned = Array.isArray(obj.owned)
    ? [...new Set(obj.owned.filter((id): id is string => typeof id === "string"))]
    : [];

  const customItems: WardrobeItem[] = Array.isArray(obj.customItems)
    ? obj.customItems
        .filter((item): item is WardrobeItem => {
          return (
            Boolean(item) &&
            typeof item === "object" &&
            typeof item.id === "string" &&
            typeof item.name === "string" &&
            typeof item.src === "string" &&
            typeof item.category === "string" &&
            item.category in CATEGORY_MAP
          );
        })
        .map((item) => ({
          id: item.id,
          name: item.name.slice(0, 60),
          category: item.category,
          src: item.src,
          cost: 0,
          frame: CATEGORY_MAP[item.category].frame,
          isCustom: true,
          ...(item.description ? { description: String(item.description).slice(0, 140) } : {}),
          transform: clampTransform(item.transform),
          ...(item.createdAt ? { createdAt: String(item.createdAt) } : {}),
        }))
    : [];

  const validIds = new Set<string>([
    ...BUILTIN_WARDROBE_ITEMS.map((i) => i.id),
    ...customItems.map((i) => i.id),
  ]);

  const equipped: EquippedSlots = {};
  if (obj.equipped && typeof obj.equipped === "object") {
    for (const cat of WARDROBE_CATEGORIES) {
      const id = obj.equipped[cat.id];
      if (typeof id === "string" && validIds.has(id)) {
        equipped[cat.id] = id;
      }
    }
  }

  const savedOutfits: SavedOutfit[] = Array.isArray(obj.savedOutfits)
    ? obj.savedOutfits
        .filter(
          (o): o is SavedOutfit =>
            Boolean(o) &&
            typeof o === "object" &&
            typeof o.id === "string" &&
            typeof o.name === "string" &&
            Boolean(o.equipped) &&
            typeof o.equipped === "object",
        )
        .map((o) => {
          const cleanEq: EquippedSlots = {};
          for (const cat of WARDROBE_CATEGORIES) {
            const id = o.equipped[cat.id];
            if (typeof id === "string" && validIds.has(id)) cleanEq[cat.id] = id;
          }
          return {
            id: o.id,
            name: o.name.slice(0, 48),
            equipped: cleanEq,
            createdAt: typeof o.createdAt === "string" ? o.createdAt : new Date().toISOString(),
            updatedAt: typeof o.updatedAt === "string" ? o.updatedAt : new Date().toISOString(),
          };
        })
    : [];

  return { version: 2, owned, equipped, customItems, savedOutfits };
}

export function mergeWithLegacy(
  base: WardrobeState,
  legacy: Partial<WardrobeState>,
): WardrobeState {
  const owned = [...new Set([...base.owned, ...(legacy.owned ?? [])])];
  const equipped: EquippedSlots = { ...(legacy.equipped ?? {}), ...base.equipped };
  return { ...base, owned, equipped };
}
