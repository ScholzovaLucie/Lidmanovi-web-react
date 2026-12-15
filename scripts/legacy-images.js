import { copyFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { env } from "node:process";
import sharp from "sharp";
import legacyImages from "../src/utils/legacyImages.json" with { type: "json" };
import { SEO_ROUTES, SEO_DEFAULTS } from "../src/seo/siteSeo.js";

async function hasShareImage(path) {
  const base = env.SEO_CMS_URL || env.VITE_API_URL;
  if (!base?.match(/^https?:\/\//)) return false;
  try {
    const response = await fetch(new URL(path, base), { method: "HEAD", signal: AbortSignal.timeout(4000) });
    return response.ok && response.headers.get("content-type")?.startsWith("image/");
  } catch {
    return false;
  }
}

export async function buildLegacyImages() {
  for (const file of [
    "logolidman.webp",
    "logo_colour_pantone.webp",
    "lidmanu_logo_loading.svg",
    "poukaz-predni.png",
    "poukaz-zadni.png",
  ]) {
    copyFileSync("public/" + file, "dist/" + file);
  }
  for (const path of new Set(Object.values(legacyImages).flat())) {
    const output = "dist/" + path;
    mkdirSync(dirname(output), { recursive: true });
    const width = path.startsWith("pobytoveBalicky/") ? 960 : 1600;
    const source = sharp("public/" + path);
    if ((await source.metadata()).width <= width) copyFileSync("public/" + path, output);
    else
      await source.rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(output);
  }
  // Social crawlers cannot execute an image error handler. Provide a real
  // JPEG for any placement that has no working share endpoint at build time.
  const paths = new Set(Object.values(SEO_ROUTES).map((route) => route.image || SEO_DEFAULTS.defaultImage));
  const local = [];
  mkdirSync("dist/share", { recursive: true });
  for (const path of paths) {
    if (await hasShareImage(path)) continue;
    const location = path.split("/")[3];
    local.push(location);
    await sharp("public/" + legacyImages[location][0])
      .rotate()
      .resize(1200, 630)
      .jpeg({ quality: 84 })
      .toFile(`dist/share/${location}.jpg`);
  }
  return local;
}
