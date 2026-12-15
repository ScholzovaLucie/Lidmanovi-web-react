export function cloneTranslatableValue(value) {
  if (Array.isArray(value)) {
    return value.map((item) => cloneTranslatableValue(item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, inner]) => [key, cloneTranslatableValue(inner)]),
    );
  }

  return value;
}

function validatePath(pathSegments) {
  if (pathSegments.some((part) => ["__proto__", "constructor", "prototype"].includes(part))) {
    throw new TypeError("Invalid editor key");
  }
}

function setNestedValue(target, pathSegments, value) {
  validatePath(pathSegments);
  let cursor = target;

  pathSegments.forEach((segment, index) => {
    const isLast = index === pathSegments.length - 1;
    const nextSegment = pathSegments[index + 1];
    const nextIsIndex = /^\d+$/.test(String(nextSegment));
    const currentIsIndex = /^\d+$/.test(String(segment));
    const key = currentIsIndex ? Number(segment) : segment;

    if (isLast) {
      cursor[key] = cloneTranslatableValue(value);
      return;
    }

    // JSON turns gaps in partially filled arrays into null. Materialize
    // only the branch being edited, preserving the other array positions.
    if (!Object.hasOwn(cursor, key) || cursor[key] == null || typeof cursor[key] !== "object") {
      cursor[key] = nextIsIndex ? [] : {};
    }

    cursor = cursor[key];
  });
}

// i18next cannot descend through scalar values from older translations.
// Create missing branches before updating the live preview, including array gaps.
export function updateEditorResource(i18n, language, namespace, key, value) {
  const segments = key.split(".");
  validatePath(segments);
  let cursor = i18n.getResourceBundle(language, namespace);
  for (let i = 0; i < segments.length - 1; i++) {
    const part = segments[i];
    cursor = cursor && Object.hasOwn(cursor, part) ? cursor[part] : undefined;
    if (cursor === null || typeof cursor !== "object") {
      cursor = /^\d+$/.test(segments[i + 1]) ? [] : {};
      i18n.addResource(language, namespace, segments.slice(0, i + 1).join("."), cursor);
    }
  }
  i18n.addResource(language, namespace, key, cloneTranslatableValue(value));
}

export function buildContentJsonFromDraft(entries, namespace, draft = {}) {
  const content = {};

  // A replacement list supersedes its saved rows. Explicit edits to individual
  // cells must then win regardless of the order in which the user typed them.
  const changes = Object.entries(draft).sort(([a], [b]) => a.split(".").length - b.split(".").length);
  [...Object.entries(entries), ...changes].forEach(([compositeKey, value]) => {
    const prefix = `${namespace}.`;
    if (!String(compositeKey).startsWith(prefix)) return;
    const localKey = compositeKey.slice(prefix.length);
    if (!localKey) return;
    setNestedValue(content, localKey.split("."), value);
  });

  return content;
}
