export const apiBase = (
  import.meta.env?.VITE_API_URL || (import.meta.env?.DEV ? "http://localhost:8000" : "/")
).replace(/\/+$/, "");

export function resolveMediaUrl(url) {
  if (!url || /^(https?:\/\/|data:|blob:)/.test(url)) return url;
  return apiBase + "/" + url.replace(/^\/+/, "");
}
