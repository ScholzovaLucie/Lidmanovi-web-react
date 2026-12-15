import legacyImages from "./legacyImages.json" with { type: "json" };

// Temporary while the owner populates CMS placements. Never mix a curated
// album with old slides. Package cards have individual slots.
export function legacyUrls(location) {
  const paths = /^pokoj-\d+$/.test(location) ? legacyImages["ubytovani-tile-1"] : legacyImages[location];
  return Array.isArray(paths) ? paths.map((path) => "/" + path) : [];
}

export function withPhotoFallback(location, photos) {
  if (photos.length && location !== "balicky-obrazky") return photos;
  const urls = legacyUrls(location);
  const local = urls.map((url) => ({ url, local: true }));
  if (!photos.length) return local;
  const used = new Set();
  for (const [index, photo] of photos.entries()) {
    const slot =
      Number.isInteger(photo.order) && photo.order >= 0 && photo.order < urls.length && !used.has(photo.order)
        ? photo.order
        : index;
    if (used.has(slot)) local.push(photo);
    else local[slot] = photo;
    used.add(slot);
  }
  return local;
}
