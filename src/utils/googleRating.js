export const GOOGLE_REVIEW_URL =
  "https://www.google.com/search?q=Pension+-+Restaurace+U+Lidman%C5%AF+Recenze";

export function formatGoogleRating(data) {
  if (!data) return "Recenze na Googlu";
  const { rating, reviewCount } = data;
  const count = new Intl.NumberFormat("cs-CZ").format(reviewCount);
  const label = reviewCount >= 1 && reviewCount <= 4 ? "recenze" : "recenzí";
  return `★ ${String(rating).replace(".", ",")} · ${count} ${label}`;
}
