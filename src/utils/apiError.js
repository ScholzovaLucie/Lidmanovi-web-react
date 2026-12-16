function flattenErrors(data, path = []) {
  if (data == null) return [];

  if (typeof data === "string") {
    return [path.length ? `${path.join(" ")}: ${data}` : data];
  }

  if (Array.isArray(data)) {
    return data.flatMap((item, index) =>
      flattenErrors(item, [...path, `#${index + 1}`]),
    );
  }

  if (typeof data === "object") {
    return Object.entries(data).flatMap(([key, value]) =>
      flattenErrors(value, [...path, key]),
    );
  }

  return [];
}

export function getApiErrorMessages(err, fallback) {
  if ((err?.originalStatus ?? err?.status) === 413) {
    return ["Soubor je pro server příliš velký. Zmenšete ho a zkuste to znovu."];
  }
  const messages = flattenErrors(err?.data);
  return messages.length ? messages : [fallback];
}

export function getApiErrorMessage(err, fallback) {
  return getApiErrorMessages(err, fallback)[0];
}
