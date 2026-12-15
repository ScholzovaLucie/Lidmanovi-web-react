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

function setNestedValue(target, pathSegments, value) {
  if (pathSegments.some((part) => ["__proto__", "constructor", "prototype"].includes(part))) {
    throw new TypeError("Invalid editor key");
  }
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

export function buildContentJsonFromDraft(entries, namespace) {
  const content = {};

  Object.entries(entries).forEach(([compositeKey, value]) => {
    const prefix = `${namespace}.`;
    if (!String(compositeKey).startsWith(prefix)) return;
    const localKey = compositeKey.slice(prefix.length);
    if (!localKey) return;
    setNestedValue(content, localKey.split("."), value);
  });

  return content;
}
