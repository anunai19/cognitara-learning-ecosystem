export type ParsedPngResult = {
  dataUrl: string;
  width: number;
  height: number;
  hasTransparency: boolean;
  transparentRatio: number;
  sizeBytes: number;
  wasResized: boolean;
};

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB input guard
const MAX_DIMENSION = 768; // Keeps PNG crisp & fast while avoiding bloat
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function hasPngMagicBytes(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 8) return false;
  const bytes = new Uint8Array(buffer, 0, 8);
  return PNG_SIGNATURE.every((b, idx) => bytes[idx] === b);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read PNG file."));
    };
    reader.onerror = () => reject(new Error("Failed to read PNG file."));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image could not be decoded. Please upload a valid PNG."));
    img.src = src;
  });
}

/**
 * Validates and prepares a student-uploaded transparent PNG clothing asset.
 * Rejects non-PNG files, checks real alpha transparency, and downscales oversized
 * images while keeping full RGBA transparency intact.
 */
export async function processCustomPngUpload(file: File): Promise<ParsedPngResult> {
  const nameOk = file.name.toLowerCase().endsWith(".png");
  const typeOk = file.type === "image/png" || (file.type === "" && nameOk);
  if (!typeOk) {
    throw new Error("Please upload a transparent PNG image (.png).");
  }
  if (file.size === 0) {
    throw new Error("The selected PNG file is empty.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("PNG file is too large (max 10 MB).");
  }

  const buffer = await file.arrayBuffer();
  if (!hasPngMagicBytes(buffer)) {
    throw new Error("This file is not a valid PNG image.");
  }

  const rawDataUrl = await readAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) {
    throw new Error("Could not read image dimensions.");
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(srcW, srcH));
  const outW = Math.max(1, Math.round(srcW * scale));
  const outH = Math.max(1, Math.round(srcH * scale));
  const wasResized = scale < 1;

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      dataUrl: rawDataUrl,
      width: srcW,
      height: srcH,
      hasTransparency: true,
      transparentRatio: 0,
      sizeBytes: file.size,
      wasResized: false,
    };
  }

  ctx.clearRect(0, 0, outW, outH);
  ctx.drawImage(img, 0, 0, outW, outH);

  let transparentPixels = 0;
  let totalSampled = 0;
  try {
    const imgData = ctx.getImageData(0, 0, outW, outH).data;
    const step = 4 * 4; // Sample every 4th pixel for speed
    for (let i = 3; i < imgData.length; i += step) {
      totalSampled += 1;
      const alpha = imgData[i] ?? 255;
      if (alpha < 250) transparentPixels += 1;
    }
  } catch {
    // Fallback if canvas sampling fails in constrained environments
  }

  const transparentRatio = totalSampled ? transparentPixels / totalSampled : 0;
  const finalDataUrl = wasResized ? canvas.toDataURL("image/png") : rawDataUrl;

  return {
    dataUrl: finalDataUrl,
    width: outW,
    height: outH,
    hasTransparency: transparentPixels > 0,
    transparentRatio,
    sizeBytes: Math.round((finalDataUrl.length * 3) / 4),
    wasResized,
  };
}
