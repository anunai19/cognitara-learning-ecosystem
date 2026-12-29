import {
  Bookmark,
  Check,
  ImagePlus,
  Layers,
  Lock,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CustomClothingPanel } from "@/components/cognitara/CustomClothingPanel";
import {
  TaraAvatar,
  type TaraMood,
  type TaraViewMode,
} from "@/components/cognitara/TaraAvatar";
import { Panel } from "@/components/cognitara/ui";
import { useWardrobe } from "@/lib/cognitara/useWardrobe";
import type { GrowthSummary } from "@/lib/cognitara/growth";
import {
  CATEGORY_MAP,
  WARDROBE_CATEGORIES,
  computeWardrobeXp,
  getAllItems,
  getEquippedCount,
  getItemById,
  hasLowerBodyEquipped,
  isItemOwned,
  type ClothingCategory,
  type SavedOutfit,
  type WardrobeItem,
  type WardrobeState,
} from "@/lib/cognitara/wardrobe";
import { cn } from "@/lib/utils";

type ActiveTab = "all" | ClothingCategory | "custom" | "saved";

function getMood(latestPct: number | null): { mood: TaraMood; title: string; message: string } {
  if (latestPct == null) {
    return {
      mood: "focused",
      title: "Ready to learn!",
      message: "Dress TARA up, then take quizzes to unlock more gear with XP.",
    };
  }
  if (latestPct < 50) {
    return {
      mood: "sad",
      title: "Feeling a bit down...",
      message: `Scored ${latestPct}%. Don't worry — review weak concepts and we'll bounce back!`,
    };
  }
  if (latestPct < 70) {
    return {
      mood: "focused",
      title: "Getting closer!",
      message: `Scored ${latestPct}%. One more targeted practice to hit 70% mastery.`,
    };
  }
  return {
    mood: "happy",
    title: "So proud of you!",
    message: `Scored ${latestPct}%! Spend your earned XP to unlock fresh outfits.`,
  };
}

const CHECKER_STYLE = {
  backgroundImage:
    "linear-gradient(45deg, rgba(110,231,183,0.08) 25%, transparent 25%), linear-gradient(-45deg, rgba(110,231,183,0.08) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(110,231,183,0.08) 75%), linear-gradient(-45deg, transparent 75%, rgba(110,231,183,0.08) 75%)",
  backgroundSize: "14px 14px",
  backgroundPosition: "0 0, 0 7px, 7px -7px, -7px 0px",
};

function OutfitMiniPreview({ outfit, state, mood }: { outfit: SavedOutfit; state: WardrobeState; mood: TaraMood }) {
  const miniState: WardrobeState = { ...state, equipped: outfit.equipped };
  const lower = Boolean(outfit.equipped.pants || outfit.equipped.shoes);
  return (
    <div className="w-16 shrink-0 overflow-hidden rounded-xl border border-primary/30 bg-[#0b1714]">
      <TaraAvatar
        wardrobe={miniState}
        mood={mood}
        viewMode={lower ? "full" : "portrait"}
        imgAlt={outfit.name}
      />
    </div>
  );
}

export function StudyMascot({
  growth,
  latestPct,
}: {
  growth: GrowthSummary;
  latestPct: number | null;
}) {
  const {
    studentKey,
    wardrobe,
    equipOrUnlock,
    unequipCategory,
    resetAll,
    saveOutfit,
    wearSavedOutfit,
    removeSavedOutfit,
    saveCustomClothing,
    removeCustomClothing,
  } = useWardrobe();

  const [activeTab, setActiveTab] = useState<ActiveTab>("all");
  const [viewMode, setViewMode] = useState<TaraViewMode>("portrait");
  const didAutoFrame = useRef(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WardrobeItem | null>(null);
  const [draftItem, setDraftItem] = useState<WardrobeItem | null>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [outfitName, setOutfitName] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const { availableXp, spentXp } = useMemo(
    () => computeWardrobeXp(growth.xp, wardrobe.owned),
    [growth.xp, wardrobe.owned],
  );
  const { mood, title, message } = getMood(latestPct);
  const allItems = useMemo(() => getAllItems(wardrobe), [wardrobe]);
  const equippedCount = getEquippedCount(wardrobe);
  const lowerActive = hasLowerBodyEquipped(wardrobe);

  // If the restored outfit includes Pants or Shoes on load, start in Full-Frame
  // so every restored layer is immediately visible without hiding lower garments.
  useEffect(() => {
    if (!didAutoFrame.current && lowerActive) {
      didAutoFrame.current = true;
      setViewMode("full");
    }
  }, [lowerActive]);

  const showNotice = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => {
      setStatusMsg((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  // Switch automatically to full-frame when previewing or equipping Pants/Shoes
  const effectiveViewMode: TaraViewMode =
    draftItem && CATEGORY_MAP[draftItem.category].frame === "lower"
      ? "full"
      : viewMode;

  const filteredItems = useMemo(() => {
    if (activeTab === "all") return allItems;
    if (activeTab === "custom") return wardrobe.customItems;
    if (activeTab === "saved") return [];
    return allItems.filter((item) => item.category === activeTab);
  }, [activeTab, allItems, wardrobe.customItems]);

  const equippedEntries = useMemo(() => {
    return WARDROBE_CATEGORIES.map((cat) => {
      const id = wardrobe.equipped[cat.id];
      const item = id ? getItemById(wardrobe, id) : null;
      return item ? { category: cat, item } : null;
    }).filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [wardrobe]);

  function handleItemAction(item: WardrobeItem) {
    const owned = isItemOwned(wardrobe, item);
    const wasEquipped = wardrobe.equipped[item.category] === item.id;
    const didUnlock = equipOrUnlock(item, growth.xp);

    if (!owned && !didUnlock) {
      showNotice(`Need ${item.cost - availableXp} more XP to unlock ${item.name}.`);
      return;
    }

    if (!wasEquipped && item.frame === "lower") {
      setViewMode("full");
    }

    if (didUnlock) showNotice(`Unlocked & equipped ${item.name}!`);
    else if (wasEquipped) showNotice(`Removed ${item.name}.`);
    else showNotice(`Equipped ${item.name}.`);
  }

  function handleSaveOutfit() {
    const clean = outfitName.trim();
    if (!clean) return;
    if (!equippedCount) {
      showNotice("Equip at least one item before saving an outfit.");
      return;
    }
    saveOutfit(clean);
    setOutfitName("");
    setSaveDialogOpen(false);
    setActiveTab("saved");
    showNotice(`Saved outfit "${clean}".`);
  }

  function handleOpenUpload(item: WardrobeItem | null = null) {
    setEditingItem(item);
    setUploadOpen(true);
    setSaveDialogOpen(false);
  }

  function handleSaveCustom(item: WardrobeItem) {
    saveCustomClothing(item, true);
    if (CATEGORY_MAP[item.category].frame === "lower") setViewMode("full");
    showNotice(editingItem ? `Updated ${item.name}.` : `Saved & equipped ${item.name}!`);
  }

  function handleDeleteCustom(item: WardrobeItem) {
    removeCustomClothing(item.id);
    setConfirmDeleteId(null);
    showNotice(`Deleted ${item.name}.`);
  }

  return (
    <Panel className="mb-8 overflow-visible border-primary/30 bg-background/65 p-4 sm:p-6">
      {/* Header bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-mint">
            <Sparkles className="size-3.5" /> TARA Anime Dress-Up Wardrobe
          </p>
          <h3 className="mt-1 font-display text-2xl font-semibold text-foreground">
            Customize your study companion
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            title={`Total earned XP: ${growth.xp} · Spent on unlocks: ${spentXp}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary/15 px-3.5 py-1.5 text-xs font-semibold text-mint"
          >
            <Sparkles className="size-3.5" /> {availableXp} XP available
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs text-muted-foreground">
            <Layers className="size-3.5 text-mint" /> {equippedCount} equipped
          </span>
        </div>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-3.5 py-2 text-xs font-medium text-mint animate-fade-up"
        >
          <Check className="size-3.5 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Main anime-game split layout: Large sticky TARA preview left + Wardrobe controls right */}
      <div className="grid gap-6 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)] lg:items-start">
        {/* LEFT: Large Live Character Stage */}
        <div className="flex flex-col gap-3 lg:sticky lg:top-20">
          <div className="overflow-hidden rounded-2xl border border-primary/35 bg-gradient-to-b from-[#112822] via-[#0c1d19] to-[#081310] p-3 shadow-[0_0_40px_-14px_rgba(52,211,153,0.45)]">
            {/* Stage top bar: mood & view toggle */}
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                  mood === "sad"
                    ? "border-amber-400/50 bg-amber-400/10 text-amber-300"
                    : mood === "happy"
                      ? "border-primary/50 bg-primary/15 text-mint"
                      : "border-border bg-background/60 text-muted-foreground",
                )}
              >
                {draftItem ? "Live Preview" : title}
              </span>

              <div className="inline-flex rounded-full border border-border bg-background/70 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setViewMode("portrait")}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 font-medium transition",
                    effectiveViewMode === "portrait"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  Portrait
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("full")}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 font-medium transition",
                    effectiveViewMode === "full"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  Full-Frame
                </button>
              </div>
            </div>

            {/* Live Layered Character Canvas */}
            <div
              data-tara-stage="main"
              className={cn(
                "relative mx-auto overflow-hidden rounded-xl border-2 transition-all duration-300",
                mood === "sad"
                  ? "border-amber-400/60"
                  : mood === "happy"
                    ? "border-primary/80 shadow-[0_0_28px_rgba(74,222,128,0.28)]"
                    : "border-primary/40",
                effectiveViewMode === "full" ? "max-w-[290px] sm:max-w-[320px]" : "w-full",
              )}
            >
              <TaraAvatar
                wardrobe={wardrobe}
                mood={mood}
                viewMode={effectiveViewMode}
                previewItem={draftItem}
                imgAlt={`TARA study companion feeling ${mood}`}
              />
            </div>

            <p className="mt-2.5 text-center text-xs text-muted-foreground">{message}</p>
            {lowerActive && effectiveViewMode === "portrait" && (
              <button
                type="button"
                onClick={() => setViewMode("full")}
                className="mt-2 w-full rounded-lg border border-primary/35 bg-primary/10 px-2.5 py-1.5 text-[11px] font-semibold text-mint hover:bg-primary/20"
              >
                Pants / Shoes equipped — switch to Full-Frame view →
              </button>
            )}
          </div>

          {/* Stage Action Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleOpenUpload(null)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-primary/45 bg-primary/15 px-3 py-2.5 text-xs font-semibold text-mint transition hover:bg-primary/25"
            >
              <ImagePlus className="size-3.5" /> Upload
            </button>
            <button
              type="button"
              onClick={() => {
                setSaveDialogOpen((v) => !v);
                setUploadOpen(false);
              }}
              disabled={!equippedCount}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary/70 px-3 py-2.5 text-xs font-semibold text-foreground transition hover:border-primary/50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Save className="size-3.5" /> Save Look
            </button>
            <button
              type="button"
              onClick={() => {
                resetAll();
                showNotice("Outfit reset. All unlocked items remain saved.");
              }}
              disabled={!equippedCount}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background/60 px-3 py-2.5 text-xs font-semibold text-muted-foreground transition hover:border-destructive/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="size-3.5" /> Reset
            </button>
          </div>

          {/* Inline Save Outfit drawer */}
          {saveDialogOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveOutfit();
              }}
              className="rounded-xl border border-primary/35 bg-background/80 p-3"
            >
              <label htmlFor="save-outfit-name" className="mb-1.5 block text-xs font-semibold text-foreground">
                Save current outfit
              </label>
              <div className="flex gap-2">
                <input
                  id="save-outfit-name"
                  type="text"
                  value={outfitName}
                  maxLength={48}
                  onChange={(e) => setOutfitName(e.target.value)}
                  placeholder="e.g. Exam Night Wizard"
                  className="min-w-0 flex-1 rounded-lg border border-input bg-background/60 px-3 py-1.5 text-xs text-foreground outline-hidden focus:border-primary"
                />
                <button
                  type="submit"
                  disabled={!outfitName.trim()}
                  className="rounded-lg bg-glow px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-40"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          {/* Currently Equipped Quick-Remove Chips */}
          <div className="rounded-xl border border-border/80 bg-background/45 p-3">
            <div className="mb-2 flex items-center justify-between text-[11px]">
              <span className="font-semibold uppercase tracking-wider text-muted-foreground">
                Currently Equipped
              </span>
              <span className="text-muted-foreground" title={`Profile key: ${studentKey}`}>
                <UserCheck className="mr-1 inline size-3 text-mint" />
                Saved locally
              </span>
            </div>
            {equippedEntries.length ? (
              <div className="flex flex-wrap gap-1.5">
                {equippedEntries.map(({ category, item }) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => {
                      unequipCategory(category.id);
                      showNotice(`Removed ${item.name}.`);
                    }}
                    title={`Remove ${item.name}`}
                    className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/15 px-2.5 py-1 text-[11px] font-medium text-mint transition hover:border-destructive/60 hover:bg-destructive/15 hover:text-destructive"
                  >
                    <span>{item.name}</span>
                    <X className="size-3" />
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                No layers equipped yet. Click <strong className="text-foreground">Wear</strong> on
                any item to dress TARA!
              </p>
            )}
          </div>
        </div>

        {/* RIGHT: Categories, Thumbnails, Custom Upload & Saved Outfits */}
        <div className="min-w-0 space-y-4">
          {uploadOpen && (
            <CustomClothingPanel
              editingItem={editingItem}
              onDraftChange={setDraftItem}
              onSave={handleSaveCustom}
              onDelete={(id) => {
                const target = wardrobe.customItems.find((i) => i.id === id);
                if (target) handleDeleteCustom(target);
              }}
              onClose={() => {
                setUploadOpen(false);
                setEditingItem(null);
                setDraftItem(null);
              }}
            />
          )}

          {/* Category Pill Tabs (scroll smoothly on mobile) */}
          <div
            role="tablist"
            aria-label="Clothing categories"
            className="flex gap-1.5 overflow-x-auto pb-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "all"}
              onClick={() => setActiveTab("all")}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                activeTab === "all"
                  ? "border-primary bg-primary/20 text-mint"
                  : "border-border bg-background/50 text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              All ({allItems.length})
            </button>
            {WARDROBE_CATEGORIES.map((cat) => {
              const hasEquipped = Boolean(wardrobe.equipped[cat.id]);
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === cat.id}
                  onClick={() => setActiveTab(cat.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                    activeTab === cat.id
                      ? "border-primary bg-primary/20 text-mint"
                      : hasEquipped
                        ? "border-primary/45 bg-primary/10 text-foreground"
                        : "border-border bg-background/50 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  {hasEquipped && <span className="size-1.5 rounded-full bg-mint" />}
                  {cat.label}
                </button>
              );
            })}
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "custom"}
              onClick={() => setActiveTab("custom")}
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                activeTab === "custom"
                  ? "border-primary bg-primary/20 text-mint"
                  : "border-border bg-background/50 text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              <ImagePlus className="size-3" /> Custom ({wardrobe.customItems.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "saved"}
              onClick={() => setActiveTab("saved")}
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                activeTab === "saved"
                  ? "border-primary bg-primary/20 text-mint"
                  : "border-border bg-background/50 text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              <Bookmark className="size-3" /> Saved ({wardrobe.savedOutfits.length})
            </button>
          </div>

          {/* SAVED OUTFITS TAB */}
          {activeTab === "saved" ? (
            wardrobe.savedOutfits.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {wardrobe.savedOutfits.map((outfit) => {
                  const itemCount = Object.values(outfit.equipped).filter(Boolean).length;
                  return (
                    <div
                      key={outfit.id}
                      className="flex items-center gap-3 rounded-2xl border border-border bg-background/55 p-3 transition hover:border-primary/50"
                    >
                      <OutfitMiniPreview outfit={outfit} state={wardrobe} mood={mood} />
                      <div className="min-w-0 flex-1">
                        <h4 className="truncate font-semibold text-foreground">{outfit.name}</h4>
                        <p className="text-xs text-muted-foreground">
                          {itemCount} {itemCount === 1 ? "layer" : "layers"}
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              wearSavedOutfit(outfit, growth.xp);
                              if (outfit.equipped.pants || outfit.equipped.shoes) {
                                setViewMode("full");
                              }
                              showNotice(`Applied outfit "${outfit.name}".`);
                            }}
                            className="rounded-lg bg-glow px-3 py-1 text-xs font-semibold text-primary-foreground hover:shadow-glow"
                          >
                            Wear
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              removeSavedOutfit(outfit.id);
                              showNotice(`Deleted outfit "${outfit.name}".`);
                            }}
                            aria-label={`Delete outfit ${outfit.name}`}
                            className="rounded-lg border border-border px-2 py-1 text-xs text-muted-foreground hover:border-destructive/50 hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-background/35 p-8 text-center">
                <Bookmark className="mx-auto size-7 text-mint/70" />
                <p className="mt-2 text-sm font-semibold text-foreground">No saved outfits yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Combine layers on TARA, then press <strong>Save Look</strong> to bookmark your
                  favorite style!
                </p>
              </div>
            )
          ) : activeTab === "custom" && !wardrobe.customItems.length ? (
            <div className="rounded-2xl border border-dashed border-primary/35 bg-background/35 p-8 text-center">
              <ImagePlus className="mx-auto size-8 text-mint" />
              <p className="mt-2 text-sm font-semibold text-foreground">
                Upload your own transparent PNG clothes
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Name items, pick any of the 11 categories, preview directly on TARA, and fine-tune
                position and size.
              </p>
              <button
                type="button"
                onClick={() => handleOpenUpload(null)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-glow px-5 py-2 text-xs font-semibold text-primary-foreground hover:shadow-glow"
              >
                <ImagePlus className="size-3.5" /> Upload Clothing
              </button>
            </div>
          ) : (
            /* CLOTHING THUMBNAIL GRID */
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {filteredItems.map((item) => {
                const owned = isItemOwned(wardrobe, item);
                const equipped = wardrobe.equipped[item.category] === item.id;
                const canAfford = availableXp >= item.cost;
                const catMeta = CATEGORY_MAP[item.category];
                const isConfirmingDelete = confirmDeleteId === item.id;

                return (
                  <div
                    key={item.id}
                    className={cn(
                      "group relative flex flex-col overflow-hidden rounded-2xl border bg-background/55 transition duration-200 hover:-translate-y-0.5",
                      equipped
                        ? "border-primary bg-primary/10 shadow-[0_0_24px_-10px_rgba(74,222,128,0.65)]"
                        : "border-border hover:border-primary/45",
                    )}
                  >
                    {/* Equipped badge */}
                    {equipped && (
                      <span className="absolute right-2 top-2 z-10 inline-flex items-center gap-0.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground shadow">
                        <Check className="size-2.5" /> Equipped
                      </span>
                    )}
                    {!equipped && item.isCustom && (
                      <span className="absolute right-2 top-2 z-10 rounded-full border border-mint/40 bg-background/85 px-2 py-0.5 text-[10px] font-semibold text-mint">
                        Custom
                      </span>
                    )}
                    {!equipped && !item.isCustom && item.cost === 0 && (
                      <span className="absolute right-2 top-2 z-10 rounded-full border border-primary/35 bg-background/85 px-2 py-0.5 text-[10px] font-semibold text-mint">
                        Free
                      </span>
                    )}

                    {/* Thumbnail preview on subtle alpha checkerboard */}
                    <div
                      className="relative flex aspect-square w-full items-center justify-center overflow-hidden p-2"
                      style={CHECKER_STYLE}
                    >
                      <img
                        src={item.src}
                        alt={item.name}
                        loading="lazy"
                        className={cn(
                          "h-full w-full object-contain transition duration-300 group-hover:scale-105",
                          !owned && "opacity-75",
                        )}
                      />
                    </div>

                    {/* Metadata + Action */}
                    <div className="flex flex-1 flex-col justify-between gap-2 border-t border-border/70 p-2.5">
                      <div>
                        <p className="truncate text-xs font-semibold text-foreground">{item.name}</p>
                        <p className="text-[10px] text-muted-foreground">{catMeta.label}</p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleItemAction(item)}
                          disabled={!owned && !canAfford}
                          aria-pressed={equipped}
                          className={cn(
                            "flex flex-1 items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition",
                            equipped
                              ? "border border-primary/50 bg-primary/20 text-mint hover:bg-destructive/15 hover:text-destructive hover:border-destructive/40"
                              : owned
                                ? "bg-glow text-primary-foreground hover:shadow-glow"
                                : canAfford
                                  ? "border border-primary/50 bg-primary/10 text-mint hover:bg-primary/25"
                                  : "cursor-not-allowed border border-border/60 bg-background/40 text-muted-foreground opacity-65",
                          )}
                        >
                          {equipped ? (
                            "Remove"
                          ) : owned ? (
                            "Wear"
                          ) : (
                            <>
                              {!canAfford && <Lock className="size-3" />} {item.cost} XP
                            </>
                          )}
                        </button>

                        {item.isCustom && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleOpenUpload(item)}
                              title={`Adjust ${item.name}`}
                              aria-label={`Adjust ${item.name}`}
                              className="rounded-lg border border-border p-1.5 text-muted-foreground hover:border-primary/50 hover:text-mint"
                            >
                              <SlidersHorizontal className="size-3" />
                            </button>
                            {isConfirmingDelete ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteCustom(item)}
                                title="Confirm delete"
                                aria-label={`Confirm delete ${item.name}`}
                                className="rounded-lg bg-destructive px-2 py-1.5 text-[10px] font-semibold text-destructive-foreground"
                              >
                                Yes
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                title={`Delete ${item.name}`}
                                aria-label={`Delete ${item.name}`}
                                className="rounded-lg border border-border p-1.5 text-muted-foreground hover:border-destructive/50 hover:text-destructive"
                              >
                                <Trash2 className="size-3" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Storage transparency note */}
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Wardrobe unlocks, custom PNG uploads, and saved outfits persist per student account in
            browser storage (IndexedDB with local fallback) — independent of the Render backend
            filesystem. Wearing clothes never changes XP, quiz scores, or mastery calculations.
          </p>
        </div>
      </div>
    </Panel>
  );
}
