import { usePlaceRatingQuery } from "../redux/api/roomsApi";

export function useGoogleRating() {
  const { data } = usePlaceRatingQuery();
  return data?.rating != null && data?.review_count != null
    ? { rating: data.rating, reviewCount: data.review_count }
    : null;
}
