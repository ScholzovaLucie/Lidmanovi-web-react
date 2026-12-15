import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { withPhotoFallback } from "../src/utils/photoFallback.js";
import legacyImages from "../src/utils/legacyImages.json" with { type: "json" };
import { pageSeo, publicPaths } from "../src/seo/siteSeo.js";

const files = readdirSync("dist", { recursive: true });
const sitemap = readFileSync("dist/sitemap.xml", "utf8");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
assert.deepEqual(
  urls,
  publicPaths.map((path) => pageSeo(path).canonical),
);
assert.equal(urls.length, 14);
const titles = new Set(),
  descriptions = new Set();
for (const path of publicPaths) {
  const html = readFileSync(path === "/" ? "dist/index.html" : `dist/_pages${path}.html`, "utf8");
  const localShares = html.match(/data-local-shares="([^"]*)"/)[1].split(",");
  const { title, description, canonical, schema, meta } = pageSeo(path, localShares);
  assert.ok(html.includes('rel="icon" type="image/webp" href="/logolidman.webp"'), path);
  assert.equal(html.match(/<h1>/g)?.length, 1, path);
  assert.equal(html.match(/<title>/g)?.length, 1, path);
  assert.ok(html.includes(`<title>${title}</title>`), path);
  assert.ok(html.includes(`name="description" content="${description}"`), path);
  assert.ok(html.includes(`rel="canonical" href="${canonical}"`), path);
  assert.ok(html.includes('name="robots" content="index, follow"'), path);
  assert.ok(html.includes(`property="og:image" content="${meta["og:image"]}"`), path);
  const image = new URL(meta["og:image"]);
  if (image.pathname.startsWith("/share/")) assert.ok(files.includes(image.pathname.slice(1)), path);
  else assert.match(image.pathname, /^\/editorial_system\/image\/[a-z0-9-]+\/share\/$/);
  const json = html.match(/id="route-structured-data">(.*?)<\/script>/)?.[1];
  assert.deepEqual(json ? JSON.parse(json) : null, schema);
  titles.add(title);
  descriptions.add(description);
}
assert.equal(titles.size, urls.length);
assert.equal(descriptions.size, urls.length);
for (const file of ["404", "_pages/gdpr", "_pages/admin"]) {
  assert.match(readFileSync(`dist/${file}.html`, "utf8"), /name="robots" content="noindex/);
}

for (const name of [
  ...Object.values(legacyImages).flat(),
  "logolidman.webp",
  "logo_colour_pantone.webp",
  "lidmanu_logo_loading.svg",
  "poukaz-predni.png",
  "poukaz-zadni.png",
]) {
  assert.ok(files.includes(name), name);
}
const routes = [...readFileSync("src/App.jsx", "utf8").matchAll(/path="(\/[^"]+)"/g)]
  .map((match) => match[1])
  .filter((path) => !["/pokoje", "/o-nas", "/admin", "/gdpr"].includes(path));
assert.deepEqual(new Set(["/", ...routes]), new Set(publicPaths));

const assigned = [{ url: "/media/custom.webp", order: 1 }];
for (const location of ["hero", "galerie-ano", "pokoj-1"]) {
  assert.deepEqual(withPhotoFallback(location, assigned), assigned);
  const fallback = withPhotoFallback(location, []);
  assert.ok(
    fallback.length && fallback.every(({ url, local }) => local && files.includes(url.slice(1))),
    location,
  );
}
const packages = withPhotoFallback("balicky-obrazky", assigned);
assert.equal(packages[1], assigned[0]);
assert.ok(packages[0].local && packages[2].local);
console.log("SEO and image checks passed for " + urls.length + " public URLs");
