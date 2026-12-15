import { Box } from "@mui/material";
import { usePhotoSequence } from "../hooks/usePhotoSequence";
import PhotoEditBadge from "./PhotoEditBadge";

export default function EditablePhotoSpot({ location, alt, imgSx, wrapperSx }) {
  const { urls, alts } = usePhotoSequence(location, { size: "thumbnail" });

  return (
    <Box sx={{ position: "relative", ...wrapperSx }}>
      <Box
        component={urls.length ? "img" : "div"}
        src={urls[0]}
        alt={alt ?? alts[0] ?? ""}
        loading="lazy"
        decoding="async"
        sx={imgSx}
      />
      <PhotoEditBadge location={location} sx={{ top: 6, right: 6 }} />
    </Box>
  );
}
