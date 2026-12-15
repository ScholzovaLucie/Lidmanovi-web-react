import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { pageSeo } from "../seo/siteSeo";

function setHeadTag(tag, key, name, attribute, value) {
  const selector = `${tag}[${key}="${name}"]`;
  const existing = document.head.querySelector(selector);
  if (!value) {
    existing?.remove();
    return;
  }
  const element = existing || document.createElement(tag);
  element.setAttribute(key, name);
  element.setAttribute(attribute, value);
  if (!existing) document.head.appendChild(element);
}

export function Seo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const { title, canonical, meta, schema } = pageSeo(
      pathname,
      document.documentElement.dataset.localShares?.split(",") || [],
    );
    document.title = title;
    if (!["www.ulidmanu.cz", "ulidmanu.cz"].includes(window.location.hostname)) {
      meta.robots = "noindex, nofollow";
    }
    for (const [name, value] of Object.entries(meta)) {
      setHeadTag("meta", name.startsWith("og:") ? "property" : "name", name, "content", value);
    }
    setHeadTag("link", "rel", "canonical", "href", canonical);
    const existing = document.getElementById("route-structured-data");
    if (schema) {
      const script = existing || document.createElement("script");
      script.id = "route-structured-data";
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(schema);
      if (!existing) document.head.appendChild(script);
    } else {
      existing?.remove();
    }
  }, [pathname]);
  return null;
}
