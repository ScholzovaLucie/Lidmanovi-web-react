import { apiBase } from "./resolveMediaUrl.js";

const reported = new WeakMap();
const recent = [];
const route = (value) => (/^\/[a-zA-Z0-9_-]{0,60}$/.test(value) ? value : "/unknown");

function kindOf(error) {
  // Avoid arbitrary error messages, which may contain response bodies and form data.
  if (typeof error?.message === "string") {
    if (/Cannot read properties of/.test(error.message)) return "MissingProperty";
    if (/Cannot (create property|assign to read only property)/.test(error.message))
      return "InvalidAssignment";
    if (/is not a function/.test(error.message)) return "NotCallable";
    if (/Failed to fetch|NetworkError/.test(error.message)) return "NetworkError";
  }
  return /^[A-Za-z]{1,36}Error$/.test(error?.name) ? error.name : "Error";
}

export function reportError(operation, error, { requestId, lang, cms } = {}) {
  const prior = reported.get(error);
  if (prior) return prior;
  const id = /^[a-f0-9]{16}$/.test(requestId)
    ? requestId
    : Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) =>
        byte.toString(16).padStart(2, "0"),
      ).join("");
  if (error && typeof error === "object") reported.set(error, id);
  const status = String(error?.originalStatus ?? error?.status ?? "CLIENT");
  const report = {
    id,
    operation,
    status: /^([1-5]\d\d|[A-Z_]{1,24})$/.test(status) ? status : "CLIENT",
    kind: kindOf(error),
    page: route(window.location.pathname),
    cms: cms ? route(cms) : undefined,
    lang: /^[a-z]{2}$/.test(lang) ? lang : undefined,
    frames: String(error?.stack ?? "")
      .match(/[a-zA-Z0-9_.-]{1,90}\.m?jsx?:\d{1,9}:\d{1,9}/g)
      ?.slice(0, 6),
  };
  console.error("Frontend error", report);
  const now = Date.now();
  while (recent.length && recent[0] <= now - 60000) recent.shift();
  if (recent.length >= 20) return id;
  recent.push(now);
  // Stay outside RTK Query so a failed log submission cannot log itself.
  fetch(apiBase + "/editorial_system/frontend-errors/", {
    method: "POST",
    credentials: "omit",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(report),
    keepalive: true,
  })
    .then((response) => {
      if (!response.ok) console.warn("Error report rejected", id, response.status);
    })
    .catch(() => console.warn("Error report unavailable", id));
  return id;
}

export function installErrorLogging() {
  window.addEventListener("error", (event) => reportError("window.error", event.error));
  window.addEventListener("unhandledrejection", (event) => reportError("promise.rejection", event.reason));
}

export const errorMiddleware = () => (next) => (action) => {
  const meta = action.meta;
  const endpoint = meta?.arg?.endpointName;
  if (endpoint && meta.requestStatus === "rejected" && !meta.aborted && !meta.condition) {
    const args = meta.arg.originalArgs;
    reportError(endpoint, action.payload ?? action.error, {
      requestId: meta.baseQueryMeta?.response?.headers?.get("X-Request-ID"),
      cms: args?.path,
      lang: args?.lang,
    });
  }
  return next(action);
};
