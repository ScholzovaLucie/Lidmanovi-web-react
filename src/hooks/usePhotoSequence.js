import { withPhotoFallback } from "../utils/photoFallback.js";
import { useTranslation } from "react-i18next";
import { useGetPhotoPlacementsQuery } from "../redux/api/galleryApi";
import { resolveMediaUrl } from "../utils/resolveMediaUrl";

// All components requesting the same group share a single RTK Query cache entry.
const groups = [
  [
    "home-card-ubytovani",
    "home-card-restaurace",
    "home-card-svatby",
    "home-tile-1",
    "home-tile-2",
    "home-tile-3",
  ],
  ["ubytovani-tile-1", "ubytovani-tile-2", "ubytovani-tile-3", "ubytovani-tile-4"],
  ["restaurace-tile-1", "restaurace-tile-2"],
  [
    "galerie-kam-prijedete-cover",
    "galerie-kde-se-vyspite-cover",
    "galerie-kde-se-najite-cover",
    "galerie-ano-cover",
  ],
];

export function usePhotoSequence(location, { skip = false, size = "card", fallback = true } = {}) {
  const { i18n } = useTranslation("global");
  const language = i18n.resolvedLanguage || i18n.language;
  const group = groups.find((names) => names.includes(location));
  const filter = group ? { locations: group.join(",") } : { location };
  const { currentData, isLoading, isFetching } = useGetPhotoPlacementsQuery(
    { ...filter, page: 1, pageSize: 100 },
    { skip: skip || !location },
  );
  const assigned = [...(currentData?.results || [])]
    .filter((row) => !group || row.location === location)
    .sort((a, b) => a.order - b.order || a.id - b.id)
    .map(({ photo, order }) => ({ ...photo, order }))
    .filter((photo) => photo?.url);
  const photos =
    skip || !fallback || (!currentData && isFetching) ? assigned : withPhotoFallback(location, assigned);
  return {
    urls: photos.map((photo) =>
      photo.local ? photo.url : resolveMediaUrl(photo.variants?.[size] || photo.url),
    ),
    fullUrls: photos.map((photo) =>
      photo.local ? photo.url : resolveMediaUrl(photo.variants?.full || photo.url),
    ),
    alts: photos.map((photo) => photo.alt_text_i18n?.[language] || photo.alt_text || ""),
    isLoading,
  };
}
