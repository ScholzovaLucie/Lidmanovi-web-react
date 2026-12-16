const MAX_EDGE = 1920;
const TARGET_BYTES = 900 * 1024;

// Animated WebP and PNG would lose all but their first frame on a canvas.
async function isAnimated(file) {
  if (file.type === "image/webp") {
    const header = new Uint8Array(await file.slice(0, 21).arrayBuffer());
    return String.fromCharCode(...header.slice(12, 16)) === "VP8X" && (header[20] & 2) !== 0;
  }
  if (file.type === "image/png") {
    // The animation control chunk precedes the first image data chunk.
    const header = new DataView(await file.slice(0, 65536).arrayBuffer());
    for (let pos = 8; pos + 8 <= header.byteLength; pos += header.getUint32(pos) + 12) {
      const type = header.getUint32(pos + 4);
      if (type === 0x6163544c) return true; // acTL
      if (type === 0x49444154) return false; // IDAT
    }
    return true;
  }
  return false;
}

function encode(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function optimizePhoto(file) {
  if (!["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"].includes(file.type)) {
    return file;
  }

  let bitmap;
  let canvas;
  try {
    if (await isAnimated(file)) return file;
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    if (file.type === "image/webp" && scale === 1 && file.size <= TARGET_BYTES) return file;

    canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    let blob = await encode(canvas, "image/webp", 0.84);
    // Browsers without WebP encoding typically return PNG. Preserve transparency.
    if (blob?.type !== "image/webp" && ["image/jpeg", "image/heic", "image/heif"].includes(file.type)) {
      blob = await encode(canvas, "image/jpeg", 0.84);
    }
    if (blob?.size > TARGET_BYTES && blob.type !== "image/png") {
      const smaller = await encode(canvas, blob.type, 0.72);
      if (smaller?.size && smaller.size < blob.size) blob = smaller;
    }
    if (!blob?.size || blob.size >= file.size) return file;
    const extension = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" }[blob.type];
    if (!extension) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + "." + extension, {
      type: blob.type,
      lastModified: file.lastModified,
    });
  } catch {
    // Leave unsupported input to the server's normal image validation.
    return file;
  } finally {
    bitmap?.close();
    if (canvas) canvas.width = canvas.height = 0;
  }
}
