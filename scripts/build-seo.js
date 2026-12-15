import { collectContent } from "./site-content.js";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { SEO_ROUTES, pageSeo, publicPaths } from "../src/seo/siteSeo.js";

import { buildLegacyImages } from "./legacy-images.js";
const localShares = await buildLegacyImages();
cpSync("public/robots.txt", "dist/robots.txt");
cpSync("public/templates", "dist/templates", { recursive: true });

const template = readFileSync("dist/index.html", "utf8").replace(
  '<html lang="cs">',
  `<html lang="cs" data-local-shares="${localShares.join(",")}">`,
);
const escape = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const links = publicPaths
  .map((path) => `<a href="${path}">${escape(path === "/" ? "Úvod" : SEO_ROUTES[path].title)}</a>`)
  .join(" · ");

async function render(path) {
  const { title, canonical, description, meta, schema } = pageSeo(path, localShares);
  const tags = [`<title>${escape(title)}</title>`];
  for (const [name, value] of Object.entries(meta)) {
    if (!value) continue;
    const attr = name.startsWith("og:") ? "property" : "name";
    tags.push(`<meta ${attr}="${name}" content="${escape(value)}">`);
  }
  if (canonical) tags.push(`<link rel="canonical" href="${canonical}">`);
  if (schema) {
    const json = JSON.stringify(schema).replaceAll("<", "\\u003c");
    tags.push(`<script type="application/ld+json" id="route-structured-data">${json}</script>`);
  }
  const heading = SEO_ROUTES[path]?.title || "Stránka nenalezena";
  const content = await collectContent(path);
  const sections = content.map(({ tag, text }) => `<${tag}>${escape(text)}</${tag}>`).join("\n");
  const intro = `<main class="initial-page"><h1>${escape(heading)}</h1><p>${escape(description)}</p>
    ${sections}
    <address>Machovská Lhota 40, 549 31 Machov · <a href="tel:+420604341863">+420 604 341 863</a>
      · <a href="mailto:info@ulidmanu.cz">info@ulidmanu.cz</a></address>
    <nav aria-label="Stránky penzionu">${links}</nav></main>`;
  return template
    .replace("</head>", tags.join("\n") + "\n</head>")
    .replace('<div id="root"></div>', () => `<div id="root">${intro}</div>`);
}

mkdirSync("dist/_pages", { recursive: true });
for (const path of Object.keys(SEO_ROUTES)) {
  const file = path === "/" ? "dist/index.html" : `dist/_pages${path}.html`;
  writeFileSync(file, await render(path));
}
writeFileSync("dist/404.html", await render("/404"));
const urls = publicPaths.map((path) => `  <url><loc>${pageSeo(path).canonical}</loc></url>`);
writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`,
);
