import { useState, type CSSProperties } from "react";
import {
  CATEGORY_MAP,
  DEFAULT_TRANSFORM,
  getEquippedOrderedLayers,
  type LayerTransform,
  type WardrobeItem,
  type WardrobeState,
} from "@/lib/cognitara/wardrobe";
import { cn } from "@/lib/utils";

export type TaraMood = "sad" | "focused" | "happy";
export type TaraViewMode = "portrait" | "full";

function moodImageSrc(mood: TaraMood) {
  if (mood === "sad") return "/companion-sad.png";
  if (mood === "happy") return "/companion-happy.png";
  return "/companion-focused.png";
}

function layerTransformStyle(transform: LayerTransform, zIndex: number): CSSProperties {
  return {
    zIndex,
    transform: `translate(${transform.x}%, ${transform.y}%) scale(${transform.scale}) rotate(${transform.rotate}deg)`,
    transformOrigin: "center center",
  };
}

/**
 * Renders TARA with stacked transparent PNG clothing layers aligned to his portrait
 * and (in full view) seamless lower-body frame for Pants and Shoes.
 */
export function TaraAvatar({
  wardrobe,
  mood = "focused",
  viewMode = "portrait",
  previewItem = null,
  className,
  imgAlt = "TARA anime companion",
  showBaseOnErrorFallback,
}: {
  wardrobe: WardrobeState;
  mood?: TaraMood;
  viewMode?: TaraViewMode;
  /** Optional custom item currently being uploaded/adjusted — overlaid live on TARA. */
  previewItem?: WardrobeItem | null;
  className?: string;
  imgAlt?: string;
  showBaseOnErrorFallback?: () => void;
}) {
  const [hiddenSrcs, setHiddenSrcs] = useState<Record<string, boolean>>({});
  const baseSrc = moodImageSrc(mood);

  const upperLayers = getEquippedOrderedLayers(wardrobe, "upper");
  const lowerLayers = getEquippedOrderedLayers(wardrobe, "lower");

  // Merge live preview item without mutating saved state
  const mergedUpper = [...upperLayers];
  const mergedLower = [...lowerLayers];
  if (previewItem && previewItem.src) {
    const meta = CATEGORY_MAP[previewItem.category];
    const entry = {
      item: previewItem,
      zIndex: meta.zIndex,
      transform: previewItem.transform ?? DEFAULT_TRANSFORM,
    };
    if (meta.frame === "lower") {
      const filtered = mergedLower.filter((l) => l.item.category !== previewItem.category);
      filtered.push(entry);
      filtered.sort((a, b) => a.zIndex - b.zIndex);
      mergedLower.splice(0, mergedLower.length, ...filtered);
    } else {
      const filtered = mergedUpper.filter((l) => l.item.category !== previewItem.category);
      filtered.push(entry);
      filtered.sort((a, b) => a.zIndex - b.zIndex);
      mergedUpper.splice(0, mergedUpper.length, ...filtered);
    }
  }

  const hideSrc = (src: string) => {
    setHiddenSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden select-none",
        viewMode === "full" ? "bg-[#0b1714]" : "bg-[#0d1d18]",
        className,
      )}
    >
      {/* Upper 1:1 portrait region (exact TARA coordinates) */}
      <div className="relative aspect-square w-full overflow-hidden">
        <img
          src={baseSrc}
          alt={imgAlt}
          onError={() => showBaseOnErrorFallback?.()}
          draggable={false}
          className="pointer-events-none block h-full w-full object-cover object-top"
        />

        {mergedUpper.map(({ item, zIndex, transform }) => {
          if (!item.src || hiddenSrcs[item.src]) return null;
          const isDraft = previewItem?.id === item.id;
          return (
            <img
              key={`${item.category}-${item.id}`}
              src={item.src}
              alt={`${item.name} layer`}
              data-wardrobe-layer={item.id}
              data-wardrobe-category={item.category}
              draggable={false}
              onError={() => hideSrc(item.src)}
              style={layerTransformStyle(transform, zIndex)}
              className={cn(
                "pointer-events-none absolute inset-0 h-full w-full object-contain transition-[opacity,filter] duration-200",
                isDraft && "drop-shadow-[0_0_12px_rgba(74,222,128,0.55)]",
              )}
            />
          );
        })}

        {/* Soft bottom feather ONLY in full mode to smoothly blend torso seam */}
        {viewMode === "full" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[60] h-6 bg-gradient-to-t from-[#0b1714]/75 to-transparent"
          />
        )}
      </div>

      {/* Lower body continuation region for Pants & Shoes */}
      {viewMode === "full" && (
        <div className="relative aspect-[768/614] w-full overflow-hidden bg-gradient-to-b from-[#0b1714] via-[#091512] to-[#07100e]">
          <img
            src="/wardrobe/base-lower-body.png"
            alt="TARA lower body frame"
            draggable={false}
            className="pointer-events-none block h-full w-full object-contain object-top"
          />
          {mergedLower.map(({ item, zIndex, transform }) => {
            if (!item.src || hiddenSrcs[item.src]) return null;
            const isDraft = previewItem?.id === item.id;
            return (
              <img
                key={`${item.category}-${item.id}`}
                src={item.src}
                alt={`${item.name} layer`}
                data-wardrobe-layer={item.id}
                data-wardrobe-category={item.category}
                draggable={false}
                onError={() => hideSrc(item.src)}
                style={layerTransformStyle(transform, zIndex)}
                className={cn(
                  "pointer-events-none absolute inset-0 h-full w-full object-contain object-top transition-[opacity,filter] duration-200",
                  isDraft && "drop-shadow-[0_0_12px_rgba(74,222,128,0.55)]",
                )}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
