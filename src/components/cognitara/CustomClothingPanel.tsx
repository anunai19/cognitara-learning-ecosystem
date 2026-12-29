import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ImagePlus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { processCustomPngUpload } from "@/lib/cognitara/pngUtils";
import {
  CATEGORY_MAP,
  DEFAULT_TRANSFORM,
  WARDROBE_CATEGORIES,
  clampTransform,
  type ClothingCategory,
  type LayerTransform,
  type WardrobeItem,
} from "@/lib/cognitara/wardrobe";
import { cn } from "@/lib/utils";

type CustomClothingPanelProps = {
  editingItem?: WardrobeItem | null;
  onDraftChange: (draft: WardrobeItem | null) => void;
  onSave: (item: WardrobeItem) => void;
  onDelete?: (itemId: string) => void;
  onClose: () => void;
};

export function CustomClothingPanel({
  editingItem = null,
  onDraftChange,
  onSave,
  onDelete,
  onClose,
}: CustomClothingPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState(editingItem?.name ?? "");
  const [category, setCategory] = useState<ClothingCategory>(editingItem?.category ?? "hats");
  const [dataUrl, setDataUrl] = useState<string>(editingItem?.src ?? "");
  const [transform, setTransform] = useState<LayerTransform>(
    editingItem?.transform ?? { ...DEFAULT_TRANSFORM },
  );
  const [meta, setMeta] = useState<{
    width: number;
    height: number;
    hasTransparency: boolean;
    sizeKb: number;
    wasResized: boolean;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  const stableId = useRef(
    editingItem?.id ?? `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
  );

  // Sync live draft onto TARA preview on the left!
  useEffect(() => {
    if (!dataUrl) {
      onDraftChange(null);
      return;
    }
    const draft: WardrobeItem = {
      id: stableId.current,
      name: name.trim() || "Custom Item",
      category,
      src: dataUrl,
      cost: 0,
      frame: CATEGORY_MAP[category].frame,
      isCustom: true,
      transform: clampTransform(transform),
    };
    onDraftChange(draft);
  }, [name, category, dataUrl, transform, onDraftChange]);

  useEffect(() => {
    return () => onDraftChange(null);
  }, [onDraftChange]);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const parsed = await processCustomPngUpload(file);
      setDataUrl(parsed.dataUrl);
      setMeta({
        width: parsed.width,
        height: parsed.height,
        hasTransparency: parsed.hasTransparency,
        sizeKb: Math.max(1, Math.round(parsed.sizeBytes / 1024)),
        wasResized: parsed.wasResized,
      });
      if (!name.trim()) {
        const cleaned = file.name.replace(/\.png$/i, "").replace(/[_-]+/g, " ").trim();
        setName(cleaned.slice(0, 40));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process PNG image.");
    } finally {
      setBusy(false);
    }
  }

  function onFileInput(e: ChangeEvent<HTMLInputElement>) {
    void handleFile(e.target.files?.[0]);
    e.target.value = "";
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    void handleFile(e.dataTransfer.files?.[0]);
  }

  function updateTransform(patch: Partial<LayerTransform>) {
    setTransform((prev) => clampTransform({ ...prev, ...patch }));
  }

  function handleSubmit() {
    if (!dataUrl) {
      setError("Upload a transparent PNG image first.");
      return;
    }
    if (!name.trim()) {
      setError("Please give your clothing item a name.");
      return;
    }
    onSave({
      id: stableId.current,
      name: name.trim().slice(0, 60),
      category,
      src: dataUrl,
      cost: 0,
      frame: CATEGORY_MAP[category].frame,
      isCustom: true,
      description: "Custom uploaded PNG item.",
      transform: clampTransform(transform),
      ...(editingItem?.createdAt ? { createdAt: editingItem.createdAt } : {}),
    });
    onDraftChange(null);
    onClose();
  }

  return (
    <div className="rounded-2xl border border-primary/35 bg-background/80 p-4 shadow-lg">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h4 className="font-display text-base font-semibold text-foreground">
            {editingItem ? "Adjust Custom Clothing" : "Upload Custom Clothing"}
          </h4>
          <p className="text-xs text-muted-foreground">
            Upload a transparent PNG and tune size & position live on TARA.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close upload panel"
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-xl border border-dashed p-3 transition",
          dragging
            ? "border-primary bg-primary/15"
            : "border-primary/35 bg-background/40 hover:border-primary/70 hover:bg-primary/5",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png"
          onChange={onFileInput}
          aria-label="Upload transparent PNG"
          className="hidden"
        />
        <div
          className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border"
          style={{
            backgroundImage:
              "linear-gradient(45deg, rgba(255,255,255,0.06) 25%, transparent 25%), linear-gradient(-45deg, rgba(255,255,255,0.06) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.06) 75%), linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.06) 75%)",
            backgroundSize: "12px 12px",
            backgroundPosition: "0 0, 0 6px, 6px -6px, -6px 0px",
          }}
        >
          {dataUrl ? (
            <img src={dataUrl} alt="Upload preview" className="h-full w-full object-contain" />
          ) : (
            <ImagePlus className="size-6 text-mint" />
          )}
        </div>
        <div className="min-w-0 flex-1 text-xs">
          <p className="font-semibold text-foreground">
            {busy ? "Processing PNG…" : dataUrl ? "Click or drop to replace PNG" : "Choose or drop transparent PNG"}
          </p>
          <p className="mt-0.5 text-muted-foreground">
            {meta
              ? `${meta.width}×${meta.height}px · ~${meta.sizeKb} KB${meta.wasResized ? " · optimized" : ""}`
              : "Supports .png up to 10 MB · stored persistently in your browser"}
          </p>
        </div>
      </div>

      {meta && !meta.hasTransparency && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-400/40 bg-amber-400/10 p-2.5 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
          <span>
            This PNG looks fully opaque (no transparent background detected). Transparent PNGs blend
            cleanly over TARA.
          </span>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      )}

      {/* Name & Category */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="custom-item-name" className="mb-1 block text-xs font-medium text-muted-foreground">
            Item name
          </label>
          <input
            id="custom-item-name"
            type="text"
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Emerald Neon Cap"
            className="w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-sm text-foreground outline-hidden focus:border-primary"
          />
        </div>
        <div>
          <label htmlFor="custom-item-category" className="mb-1 block text-xs font-medium text-muted-foreground">
            Category
          </label>
          <select
            id="custom-item-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ClothingCategory)}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:border-primary"
          >
            {WARDROBE_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Live alignment sliders */}
      <div className="mt-4 rounded-xl border border-border/80 bg-background/40 p-3">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">Live Position & Size</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => updateTransform({ x: transform.x - 2 })}
              aria-label="Nudge left"
              className="rounded border border-border p-1 text-muted-foreground hover:border-primary/50 hover:text-mint"
            >
              <ArrowLeft className="size-3" />
            </button>
            <button
              type="button"
              onClick={() => updateTransform({ x: transform.x + 2 })}
              aria-label="Nudge right"
              className="rounded border border-border p-1 text-muted-foreground hover:border-primary/50 hover:text-mint"
            >
              <ArrowRight className="size-3" />
            </button>
            <button
              type="button"
              onClick={() => updateTransform({ y: transform.y - 2 })}
              aria-label="Nudge up"
              className="rounded border border-border p-1 text-muted-foreground hover:border-primary/50 hover:text-mint"
            >
              <ArrowUp className="size-3" />
            </button>
            <button
              type="button"
              onClick={() => updateTransform({ y: transform.y + 2 })}
              aria-label="Nudge down"
              className="rounded border border-border p-1 text-muted-foreground hover:border-primary/50 hover:text-mint"
            >
              <ArrowDown className="size-3" />
            </button>
            <button
              type="button"
              onClick={() => setTransform({ ...DEFAULT_TRANSFORM })}
              className="ml-1 inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-[11px] text-muted-foreground hover:border-primary/50 hover:text-mint"
            >
              <RotateCcw className="size-3" /> Center
            </button>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <label className="text-[11px] text-muted-foreground">
            <div className="mb-1 flex justify-between">
              <span>Size</span>
              <span className="font-mono text-mint">{Math.round(transform.scale * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.25}
              max={2.5}
              step={0.05}
              value={transform.scale}
              onChange={(e) => updateTransform({ scale: Number(e.target.value) })}
              className="w-full accent-emerald-400"
            />
          </label>
          <label className="text-[11px] text-muted-foreground">
            <div className="mb-1 flex justify-between">
              <span>Rotation</span>
              <span className="font-mono text-mint">{transform.rotate}°</span>
            </div>
            <input
              type="range"
              min={-45}
              max={45}
              step={1}
              value={transform.rotate}
              onChange={(e) => updateTransform({ rotate: Number(e.target.value) })}
              className="w-full accent-emerald-400"
            />
          </label>
          <label className="text-[11px] text-muted-foreground">
            <div className="mb-1 flex justify-between">
              <span>Horizontal (X)</span>
              <span className="font-mono text-mint">{transform.x}%</span>
            </div>
            <input
              type="range"
              min={-50}
              max={50}
              step={1}
              value={transform.x}
              onChange={(e) => updateTransform({ x: Number(e.target.value) })}
              className="w-full accent-emerald-400"
            />
          </label>
          <label className="text-[11px] text-muted-foreground">
            <div className="mb-1 flex justify-between">
              <span>Vertical (Y)</span>
              <span className="font-mono text-mint">{transform.y}%</span>
            </div>
            <input
              type="range"
              min={-50}
              max={50}
              step={1}
              value={transform.y}
              onChange={(e) => updateTransform({ y: Number(e.target.value) })}
              className="w-full accent-emerald-400"
            />
          </label>
        </div>
      </div>

      {/* Footer actions */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        {editingItem && onDelete ? (
          <button
            type="button"
            onClick={() => {
              onDelete(editingItem.id);
              onDraftChange(null);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-destructive/40 px-3.5 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="size-3.5" /> Delete item
          </button>
        ) : (
          <span className="text-[11px] text-muted-foreground">Always free · 0 XP cost</span>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={busy || !dataUrl}
            className="inline-flex items-center gap-1.5 rounded-full bg-glow px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:shadow-glow disabled:opacity-40"
          >
            <Check className="size-3.5" /> {editingItem ? "Update item" : "Save & wear"}
          </button>
        </div>
      </div>
    </div>
  );
}
