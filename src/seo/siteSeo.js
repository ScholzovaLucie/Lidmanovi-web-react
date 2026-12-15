const SITE_NAME = "Penzion U Lidmanů";
const SITE_URL = "https://www.ulidmanu.cz";
const DEFAULT_TITLE = "Penzion U Lidmanů v Machovské Lhotě | Ubytování na Broumovsku";
const DEFAULT_DESCRIPTION =
  "Penzion U Lidmanů v Machovské Lhotě nabízí ubytování, restauraci, svatební prostory, pobytové balíčky i online rezervaci v srdci Broumovska.";
const DEFAULT_IMAGE = "/editorial_system/image/hero/share/";

export const SEO_DEFAULTS = {
  siteName: SITE_NAME,
  siteUrl: SITE_URL,
  defaultTitle: DEFAULT_TITLE,
  titleTemplate: `%s | ${SITE_NAME}`,
  defaultDescription: DEFAULT_DESCRIPTION,
  defaultImage: DEFAULT_IMAGE,
};

export const SEO_ROUTES = {
  "/": {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "LodgingBusiness",
      name: "Penzion U Lidmanů",
      url: SITE_URL,
      telephone: "+420604341863",
      email: "info@ulidmanu.cz",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Machovská Lhota 40",
        addressLocality: "Machov",
        postalCode: "549 31",
        addressCountry: "CZ",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 50.4975831,
        longitude: 16.2934947,
      },
      amenityFeature: [
        { "@type": "LocationFeatureSpecification", name: "Ubytování", value: true },
        { "@type": "LocationFeatureSpecification", name: "Restaurace", value: true },
        { "@type": "LocationFeatureSpecification", name: "Svatební prostory", value: true },
      ],
    },
  },
  "/restaurace": {
    image: "/editorial_system/image/restaurace-uvod/share/",
    title: "Restaurace v Machově a otevírací doba",
    description:
      "Kdy se u Lidmanů vaří? Podívejte se na letní a zimní otevírací dobu restaurace v Machovské Lhotě a nabídku české kuchyně a domácích moučníků.",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Restaurant",
      name: "Restaurace U Lidmanů",
      url: `${SITE_URL}/restaurace`,
      telephone: "+420604341863",
      servesCuisine: "Czech",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Machovská Lhota 40",
        addressLocality: "Machov",
        postalCode: "549 31",
        addressCountry: "CZ",
      },
    },
  },
  "/sal": {
    image: "/editorial_system/image/sal-uvod/share/",
    title: "Společenský sál v Machovské Lhotě",
    description:
      "Společenský sál v penzionu U Lidmanů v Machovské Lhotě — prostor pro svatby, oslavy i firemní akce v přírodě Broumovska.",
  },
  "/svatby": {
    image: "/editorial_system/image/svatby-uvod/share/",
    title: "Svatby na Broumovsku",
    description:
      "Naplánujte svatbu v Machovské Lhotě. Prohlédněte si zahradu pro obřad, sál pro svatební hostinu i ubytování pro hosty v penzionu U Lidmanů.",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "EventVenue",
      name: "Svatební prostory U Lidmanů",
      url: `${SITE_URL}/svatby`,
      telephone: "+420604341863",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Machovská Lhota 40",
        addressLocality: "Machov",
        postalCode: "549 31",
        addressCountry: "CZ",
      },
    },
  },
  "/oslavy": {
    image: "/editorial_system/image/oslavy-uvod/share/",
    title: "Rodinné oslavy a hostiny v Machově",
    description:
      "Sál pro narozeninové oslavy, výročí a rodinná setkání v penzionu U Lidmanů v Machovské Lhotě.",
  },
  "/ostatni": {
    image: "/editorial_system/image/ostatni-uvod/share/",
    title: "Firemní akce a školení na Broumovsku",
    description:
      "Sál pro firemní akce, školení, semináře a soukromé večírky v penzionu U Lidmanů v Machovské Lhotě.",
  },
  "/ubytovani": {
    image: "/editorial_system/image/ubytovani-uvod/share/",
    title: "Ubytování na Broumovsku se snídaní",
    description:
      "Komfortní ubytování v Penzionu U Lidmanů v Machovské Lhotě. Pokoje, zázemí a vynikající výchozí pozice pro výlety po Broumovsku.",
  },
  "/pobytove_balicky": {
    image: "/editorial_system/image/balicky-obrazky/share/",
    title: "Pobytové balíčky na Broumovsku",
    description:
      "Porovnejte víkendové a týdenní pobyty na Broumovsku. U každého balíčku najdete termíny, cenu i služby zahrnuté v pobytu.",
  },
  "/galerie": {
    image: "/editorial_system/image/galerie-kam-prijedete-cover/share/",
    title: "Fotogalerie pokojů, restaurace a svateb",
    description:
      "Fotogalerie penzionu U Lidmanů – ubytování, restaurace, svatby i okolí Machovské Lhoty a Broumovska.",
  },
  "/kontakt": {
    title: "Kontakt a cesta do Machovské Lhoty",
    description:
      "Kontaktujte Penzion U Lidmanů. Najdete zde adresu, kontaktní údaje i mapu pro snadnou cestu do Machovské Lhoty.",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Penzion U Lidmanů",
      url: SITE_URL,
      logo: new URL("/logolidman.webp", SITE_URL).href,
      telephone: "+420604341863",
      email: "info@ulidmanu.cz",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Machovská Lhota 40",
        addressLocality: "Machov",
        postalCode: "549 31",
        addressCountry: "CZ",
      },
    },
  },
  "/cenik": {
    image: "/editorial_system/image/cenik-banner/share/",
    title: "Ceník ubytování a příplatků",
    description:
      "Porovnejte ceny pokojů se snídaní za osobu a noc. Najdete tu také sazby pro děti, ceny večeří a příplatky za pobyt se psem.",
  },
  "/rezervace": {
    image: "/editorial_system/image/ubytovani-uvod/share/",
    title: "Rezervace ubytování",
    description:
      "Online rezervace pobytu v Penzionu U Lidmanů. Vyberte termín a zajistěte si ubytování snadno online.",
  },
  "/okoli": {
    image: "/editorial_system/image/okoli-uvod/share/",
    title: "Tipy na výlety z Machovské Lhoty",
    description:
      "Vyberte si výlet z penzionu U Lidmanů a objevte okolí Machovské Lhoty, Broumovské stěny a polské Stolové hory.",
  },
  "/poukazy": {
    title: "Dárkové poukazy na pobyt",
    description:
      "Darujte pobyt v penzionu U Lidmanů na Broumovsku. Vyberte hodnotu dárkového poukazu a zadejte údaje pro jeho vystavení.",
  },
  "/gdpr": {
    title: "Ochrana osobních údajů",
    description: "Informace o zpracování osobních údajů v Penzionu U Lidmanů dle nařízení GDPR.",
    robots: "noindex, follow",
  },
  "/admin": {
    title: "Administrace",
    description: "Administrační část webu.",
    robots: "noindex, nofollow",
  },
};

export const publicPaths = Object.keys(SEO_ROUTES).filter(
  (path) => !SEO_ROUTES[path].robots?.includes("noindex"),
);

export function pageSeo(pathname, localShares = []) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const route = Object.hasOwn(SEO_ROUTES, path) ? SEO_ROUTES[path] : null;
  const title = !route
    ? "Stránka nenalezena | " + SITE_NAME
    : path === "/"
      ? DEFAULT_TITLE
      : SEO_DEFAULTS.titleTemplate.replace("%s", route.title);
  const description = route?.description || "Požadovaná stránka nebyla nalezena.";
  const canonical = route ? new URL(path, SITE_URL).href : null;
  const placement = route?.image || DEFAULT_IMAGE;
  const location = placement.split("/")[3];
  const image = new URL(localShares.includes(location) ? `/share/${location}.jpg` : placement, SITE_URL).href;
  const schema = route?.structuredData;
  return {
    title,
    canonical,
    description,
    meta: {
      description,
      robots: route ? route.robots || "index, follow" : "noindex, nofollow",
      "og:type": "website",
      "og:locale": "cs_CZ",
      "og:image:width": "1200",
      "og:image:height": "630",
      "og:image:type": "image/jpeg",
      "og:site_name": SITE_NAME,
      "og:title": title,
      "og:description": description,
      "og:image": image,
      "og:url": canonical,
      "twitter:card": "summary_large_image",
      "twitter:title": title,
      "twitter:description": description,
      "twitter:image": image,
    },
    schema: schema
      ? {
          ...schema,
          image,
          "@id": new URL(schema.url).href + "#business",
          ...(path === "/restaurace" || path === "/svatby"
            ? { containedInPlace: { "@id": SITE_URL + "/#business" } }
            : {}),
        }
      : null,
  };
}
