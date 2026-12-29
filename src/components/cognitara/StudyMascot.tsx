import { Check, Lock, ShoppingBag, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Panel } from "@/components/cognitara/ui";
import type { GrowthSummary } from "@/lib/cognitara/growth";
import { cn } from "@/lib/utils";

type Slot = "head" | "outfit" | "accessory";
type Mood = "sad" | "focused" | "happy";

type ShopItem = {
  id: string;
  name: string;
  slot: Slot;
  cost: number;
};

const SHOP_ITEMS: readonly ShopItem[] = [
  { id: "sprout-hat", name: "Leaf Sprout", slot: "head", cost: 40 },
  { id: "study-glasses", name: "Coder Glasses", slot: "accessory", cost: 60 },
  { id: "mint-scarf", name: "Mint Scarf", slot: "outfit", cost: 80 },
  { id: "wizard-hat", name: "DSA Wizard Hat", slot: "head", cost: 130 },
  { id: "green-hoodie", name: "Emerald Hoodie", slot: "outfit", cost: 160 },
  { id: "gold-crown", name: "Mastery Crown", slot: "head", cost: 250 },
] as const;

type WardrobeState = {
  owned: string[];
  equipped: Partial<Record<Slot, string>>;
};

function getMood(latestPct: number | null): { mood: Mood; title: string; message: string } {
  if (latestPct == null) {
    return {
      mood: "focused",
      title: "Ready to learn!",
      message: "Take your first quiz to earn XP and cheer me up.",
    };
  }
  if (latestPct < 50) {
    return {
      mood: "sad",
      title: "Feeling a bit down...",
      message: `Scored ${latestPct}%. Don't worry — review the weak concepts and we'll bounce back!`,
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
    message: `Scored ${latestPct}%! You're crushing it — spend your XP on a new outfit.`,
  };
}

function MascotSvg({ mood, equipped }: { mood: Mood; equipped: Partial<Record<Slot, string>> }) {
  const head = equipped.head;
  const outfit = equipped.outfit;
  const acc = equipped.accessory;

  return (
    <svg viewBox="0 0 180 200" className="h-44 w-40 shrink-0" aria-label={`Study companion feeling ${mood}`}>
      {/* Soft shadow */}
      <ellipse cx="90" cy="184" rx="44" ry="8" fill="rgba(74,222,128,0.16)" />

      {/* Happy sparkles */}
      {mood === "happy" && (
        <g fill="#d9f99d">
          <circle cx="32" cy="52" r="4" />
          <circle cx="148" cy="44" r="3.5" />
          <circle cx="144" cy="96" r="3" />
          <circle cx="38" cy="108" r="2.5" />
        </g>
      )}

      {/* Body */}
      <path
        d="M54 128 C54 114 126 114 126 128 L132 170 C132 178 122 182 90 182 C58 182 48 178 48 170 Z"
        fill={outfit === "green-hoodie" ? "#15803d" : "#1f3a2e"}
        stroke={outfit === "green-hoodie" ? "#4ade80" : "#2f5e48"}
        strokeWidth="2.5"
      />

      {/* Hoodie detail */}
      {outfit === "green-hoodie" && (
        <g stroke="#86efac" strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M78 124 L78 148 M102 124 L102 148" />
          <rect x="68" y="152" width="44" height="18" rx="6" fill="#166534" strokeOpacity="0.6" />
        </g>
      )}

      {/* Scarf */}
      {outfit === "mint-scarf" && (
        <g>
          <rect x="52" y="114" width="76" height="14" rx="7" fill="#4ade80" />
          <path d="M104 124 L118 152 L106 156 L96 126 Z" fill="#22c55e" />
        </g>
      )}

      {/* Head */}
      <circle cx="90" cy="84" r="42" fill="#e6f7ec" stroke="#4ade80" strokeWidth="3" />

      {/* Cheeks */}
      {mood === "happy" && (
        <g fill="#f472b6" fillOpacity="0.35">
          <circle cx="64" cy="96" r="7" />
          <circle cx="116" cy="96" r="7" />
        </g>
      )}

      {/* Eyes */}
      {mood === "happy" ? (
        <g fill="none" stroke="#0f291e" strokeWidth="3.5" strokeLinecap="round">
          <path d="M68 82 Q75 74 82 82" />
          <path d="M98 82 Q105 74 112 82" />
        </g>
      ) : mood === "sad" ? (
        <g>
          <circle cx="75" cy="82" r="4.5" fill="#0f291e" />
          <circle cx="105" cy="82" r="4.5" fill="#0f291e" />
          <path d="M66 72 L81 76 M114 72 L99 76" stroke="#0f291e" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M72 91 Q70 98 73 102" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <circle cx="75" cy="82" r="4.8" fill="#0f291e" />
          <circle cx="105" cy="82" r="4.8" fill="#0f291e" />
          <circle cx="76.5" cy="80.5" r="1.6" fill="#fff" />
          <circle cx="106.5" cy="80.5" r="1.6" fill="#fff" />
        </g>
      )}

      {/* Glasses */}
      {acc === "study-glasses" && (
        <g fill="none" stroke="#0f291e" strokeWidth="2.6">
          <rect x="61" y="72" width="26" height="19" rx="6" />
          <rect x="93" y="72" width="26" height="19" rx="6" />
          <line x1="87" y1="81" x2="93" y2="81" />
        </g>
      )}

      {/* Mouth */}
      {mood === "happy" ? (
        <path d="M76 98 Q90 112 104 98" fill="none" stroke="#0f291e" strokeWidth="3" strokeLinecap="round" />
      ) : mood === "sad" ? (
        <path d="M78 106 Q90 96 102 106" fill="none" stroke="#0f291e" strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M80 101 Q90 105 100 101" fill="none" stroke="#0f291e" strokeWidth="2.8" strokeLinecap="round" />
      )}

      {/* Head items */}
      {head === "sprout-hat" && (
        <g>
          <path d="M90 42 L90 26" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="78" cy="24" rx="11" ry="6" transform="rotate(-24 78 24)" fill="#4ade80" />
          <ellipse cx="102" cy="23" rx="11" ry="6" transform="rotate(24 102 23)" fill="#22c55e" />
        </g>
      )}
      {head === "wizard-hat" && (
        <g>
          <ellipse cx="90" cy="46" rx="46" ry="9" fill="#312e81" stroke="#818cf8" strokeWidth="2" />
          <path d="M56 44 L90 6 L124 44 Z" fill="#3730a3" stroke="#818cf8" strokeWidth="2" />
          <circle cx="90" cy="24" r="4" fill="#fde047" />
        </g>
      )}
      {head === "gold-crown" && (
        <path
          d="M58 46 L62 20 L78 34 L90 14 L102 34 L118 20 L122 46 Z"
          fill="#facc15"
          stroke="#ca8a04"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export function StudyMascot({
  growth,
  latestPct,
}: {
  growth: GrowthSummary;
  latestPct: number | null;
}) {
  const storageKey = "cognitara-wardrobe-v1";
  const [wardrobe, setWardrobe] = useState<WardrobeState>({ owned: [], equipped: {} });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setWardrobe(JSON.parse(saved) as WardrobeState);
    } catch {
      // ignore storage errors
    }
  }, []);

  function save(next: WardrobeState) {
    setWardrobe(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }

  const spentXp = SHOP_ITEMS.filter((i) => wardrobe.owned.includes(i.id)).reduce((s, i) => s + i.cost, 0);
  const availableXp = Math.max(0, growth.xp - spentXp);
  const { mood, title, message } = getMood(latestPct);

  function handleItem(item: ShopItem) {
    const owned = wardrobe.owned.includes(item.id);
    if (!owned) {
      if (availableXp < item.cost) return;
      save({
        owned: [...wardrobe.owned, item.id],
        equipped: { ...wardrobe.equipped, [item.slot]: item.id },
      });
      return;
    }
    const isEquipped = wardrobe.equipped[item.slot] === item.id;
    const nextEquipped = { ...wardrobe.equipped };
    if (isEquipped) delete nextEquipped[item.slot];
    else nextEquipped[item.slot] = item.id;
    save({ owned: wardrobe.owned, equipped: nextEquipped });
  }

  return (
    <Panel className="mb-8 border-primary/25 bg-background/60">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-border/70 bg-background/50 p-4 sm:flex-row sm:gap-5 lg:w-[340px] lg:flex-col lg:text-center">
          <div className={cn("h-40 w-40 overflow-hidden rounded-2xl border-2", mood === "sad" ? "border-amber-400/70" : mood === "happy" ? "border-primary shadow-[0_0_24px_rgba(74,222,128,0.35)]" : "border-border")}>
            <img
              src={mood === "sad" ? "/companion-sad.png" : mood === "happy" ? "/companion-happy.png" : "/companion-focused.png"}
              alt={`Companion feeling ${mood}`}
              className={cn("h-full w-full object-cover object-top transition duration-300", mood === "happy" && "scale-105")}
            />
          </div>
          <div>
            <p
              className={cn(
                "text-xs font-semibold uppercase tracking-wider",
                mood === "sad" ? "text-amber-400" : mood === "happy" ? "text-mint" : "text-muted-foreground",
              )}
            >
              Tara · Study Buddy
            </p>
            <h3 className="mt-1 font-display text-xl font-semibold text-foreground">{title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{message}</p>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-semibold text-foreground">
              <ShoppingBag className="size-4 text-mint" /> Companion Wardrobe
            </h3>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-mint">
              <Sparkles className="size-3.5" /> {availableXp} XP available
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SHOP_ITEMS.map((item) => {
              const owned = wardrobe.owned.includes(item.id);
              const equipped = wardrobe.equipped[item.slot] === item.id;
              const canBuy = availableXp >= item.cost;
              return (
                <button
                  key={item.id}
                  onClick={() => handleItem(item)}
                  disabled={!owned && !canBuy}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-3.5 py-3 text-left text-sm transition",
                    equipped
                      ? "border-primary bg-primary/15 text-mint"
                      : owned
                        ? "border-border bg-background/60 text-foreground hover:border-primary/50"
                        : canBuy
                          ? "border-border bg-background/40 text-foreground hover:border-primary/60"
                          : "cursor-not-allowed border-border/60 bg-background/20 text-muted-foreground opacity-60",
                  )}
                >
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-[11px] capitalize text-muted-foreground">{item.slot}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold">
                    {equipped ? (
                      <>
                        <Check className="size-3.5" /> On
                      </>
                    ) : owned ? (
                      "Wear"
                    ) : (
                      <>
                        {!canBuy && <Lock className="size-3" />} {item.cost} XP
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Panel>
  );
}
