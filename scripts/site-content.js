import { env } from "node:process";
import { resolveCmsPathFromPath } from "../src/locales/pageRoutes.js";

// Public editorial fields only. Prices, availability and personal data stay live.
const fields = {
  "/": ["uvod", "lokace", "jablon.nadpis", "jablon.text", "pribeh.nadpis", "pribeh.text"],
  "/ubytovani": [
    "intro",
    "roomsTitle",
    "roomsText",
    "additionalInfo.title",
    "additionalInfo.item1",
    "catering.title",
    "catering.text",
  ],
  "/restaurace": ["tiles.0.text", "tiles.1.alt", "tiles.1.text", "tiles.2.alt", "tiles.2.text"],
  "/kontakt": ["subtitle", "info.address.title", "info.address.lines"],
  "/cenik": ["rooms.title", "rooms.lead", "children.title", "children.text"],
  "/galerie": [
    "categories.kam-prijedete",
    "categories.kde-se-vyspite",
    "categories.kde-se-najite",
    "categories.ano",
  ],
  "/okoli": ["subtitle"],
  "/pobytove_balicky": [],
};
for (const path of ["/sal", "/svatby", "/oslavy", "/ostatni"]) {
  fields[path] = ["sectionTitle", "sectionText", "stats.0.text", "stats.1.text", "stats.2.text"];
}

export async function collectContent(path) {
  const base = env.SEO_CMS_URL || env.VITE_API_URL;
  if (!fields[path] || !base?.match(/^https?:\/\//)) return [];
  const url = new URL("editorial_system/pages/", base.replace(/\/*$/, "/"));
  url.searchParams.set("path", resolveCmsPathFromPath(path));
  url.searchParams.set("lang", "cs");
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const payload = await response.json();
    const page = (payload.results || payload)[0] || payload;
    const data = page.content_json;
    if (!data) return [];
    const keys =
      path === "/pobytove_balicky"
        ? (data.packagesOrder || Object.keys(data.cards || {}))
            .filter((id) => /^b\d+$/.test(id))
            .flatMap((id) => [`cards.${id}.title`, `packages.${id}.description`])
        : fields[path];
    return keys.flatMap((key) => {
      const field = key.split(".").reduce((val, part) => val?.[part], data);
      const tag = /(title|nadpis|\.alt)$/i.test(key) ? "h2" : "p";
      return [field]
        .flat()
        .filter((text) => typeof text === "string" && text.trim())
        .map((text) => ({ tag, text }));
    });
  } catch (error) {
    if (env.SEO_CMS_URL) throw error;
    console.warn("CMS unavailable for", path, error.message);
    return [];
  }
}
