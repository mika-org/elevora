export interface UploadImageOptions {
  /** Max width/height in pixels when resizing large raster images. Defaults to 1600. */
  maxDimension?: number;
  /** Trim outer transparent padding (ideal for square PNG logos with empty borders). */
  trimTransparent?: boolean;
  /** Preserve lossless PNG when transparency is important (e.g. logos). */
  preservePng?: boolean;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Gagal membaca file gambar."));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function findTrimBounds(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const { data } = ctx.getImageData(0, 0, width, height);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha >= 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return null;
  }

  const pad = 4;
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(width - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(height - cropY, maxY - minY + 1 + pad * 2);

  // Only trim if there was meaningful transparent margin (>6% on any axis)
  if (cropW >= width * 0.94 && cropH >= height * 0.94) {
    return null;
  }

  return { cropX, cropY, cropW, cropH };
}

/**
 * Optimizes large images client-side (preventing Nginx 1MB 413 errors on VPS)
 * and optionally trims transparent borders for logos before uploading to /api/admin/upload.
 */
async function prepareImageForUpload(
  file: File,
  options: UploadImageOptions = {}
): Promise<File> {
  const { maxDimension = 1600, trimTransparent = false, preservePng = false } = options;

  // Keep GIFs and SVGs untouched so animations / vectors remain intact
  if (file.type === "image/gif" || file.type === "image/svg+xml" || /\.svg$/i.test(file.name)) {
    return file;
  }

  const shouldOptimizeSize = file.size > 750 * 1024;
  if (!shouldOptimizeSize && !trimTransparent) {
    return file;
  }

  try {
    const img = await loadImageElement(file);
    const naturalW = img.naturalWidth || img.width;
    const naturalH = img.naturalHeight || img.height;
    if (!naturalW || !naturalH) return file;

    // Draw initial scaled canvas
    const scale = Math.min(1, maxDimension / Math.max(naturalW, naturalH));
    const targetW = Math.max(1, Math.round(naturalW * scale));
    const targetH = Math.max(1, Math.round(naturalH * scale));

    let canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, targetW, targetH);

    if (trimTransparent) {
      const bounds = findTrimBounds(ctx, targetW, targetH);
      if (bounds) {
        const trimmed = document.createElement("canvas");
        trimmed.width = bounds.cropW;
        trimmed.height = bounds.cropH;
        const tCtx = trimmed.getContext("2d");
        if (tCtx) {
          tCtx.drawImage(
            canvas,
            bounds.cropX,
            bounds.cropY,
            bounds.cropW,
            bounds.cropH,
            0,
            0,
            bounds.cropW,
            bounds.cropH
          );
          canvas = trimmed;
        }
      }
    }

    const isPngOrWebp = file.type === "image/png" || file.type === "image/webp";
    const outputMime =
      preservePng && file.type === "image/png"
        ? "image/png"
        : isPngOrWebp
          ? "image/webp"
          : "image/jpeg";
    const ext =
      outputMime === "image/png" ? ".png" : outputMime === "image/webp" ? ".webp" : ".jpg";

    const blob = await canvasToBlob(
      canvas,
      outputMime,
      outputMime === "image/png" ? undefined : 0.86
    );

    // If lossless PNG logo is still > 850KB, convert to high-quality lossless/near-lossless WebP with alpha
    if (blob && blob.size > 850 * 1024 && outputMime === "image/png") {
      const webpBlob = await canvasToBlob(canvas, "image/webp", 0.92);
      if (webpBlob && webpBlob.size < blob.size) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
        return new File([webpBlob], `${baseName}.webp`, { type: "image/webp" });
      }
    }

    if (!blob) return file;
    if (!trimTransparent && blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([blob], `${baseName}${ext}`, { type: outputMime });
  } catch {
    return file;
  }
}

export async function uploadAdminImage(
  file: File,
  options: UploadImageOptions = {}
): Promise<string> {
  const prepared = await prepareImageForUpload(file, options);

  const formData = new FormData();
  formData.append("file", prepared);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });

  if (res.status === 413) {
    throw new Error("Ukuran file terlalu besar untuk server. Gunakan gambar di bawah 5MB.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    throw new Error(data.error || "Gagal mengunggah gambar ke server.");
  }

  return data.url as string;
}
