import React from "react";
import { Box, Container, Stack, Typography } from "@mui/material";
import { Collections } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import EditableTranslationText from "../components/EditableTranslationText.jsx";
import GalleryCategoryCard from "../components/GalleryCategoryCard.jsx";
import GalleryLightbox from "../components/GalleryLightbox.jsx";
import PhotoEditBadge from "../components/PhotoEditBadge.jsx";
import PhotoPickerDialog from "../components/PhotoPickerDialog.jsx";
import { usePhotoSequence } from "../hooks/usePhotoSequence.js";
import { useEditorialEditor } from "../context/editorialEditorContext.js";
import { useGetPhotoPlacementsQuery, useLazyGetPhotoPlacementsQuery } from "../redux/api/galleryApi.js";
import { legacyUrls } from "../utils/photoFallback.js";
import { resolveMediaUrl } from "../utils/resolveMediaUrl.js";

const GALLERIES = [
  { id: "kam-prijedete", title: "Kam přijedete" },
  { id: "kde-se-vyspite", title: "Kde se vyspíte" },
  { id: "kde-se-najite", title: "Kde se najíte" },
  { id: "ano", title: 'Když si u nás řeknete "ANO"' },
];

function GalleryCategoryTile({ gallery, index, t, onOpen }) {
  const { isAuthenticated, isInlineEditing } = useEditorialEditor();
  const showEditUi = isAuthenticated && isInlineEditing;
  const [managerOpen, setManagerOpen] = React.useState(false);

  const galleryLocation = `galerie-${gallery.id}`;
  const { urls: coverUrls } = usePhotoSequence(`${galleryLocation}-cover`);
  const { urls: imageUrls, alts: imageAlts } = usePhotoSequence(galleryLocation, {
    skip: !showEditUi,
    fallback: false,
  });

  const { data } = useGetPhotoPlacementsQuery(
    { location: galleryLocation, page: 1, pageSize: 100 },
    { skip: !showEditUi },
  );
  const placements = data?.results || [];

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ position: "relative" }}>
        <GalleryCategoryCard
          index={index}
          title={t(`categories.${gallery.id}`, {
            defaultValue: gallery.title,
          })}
          titleNode={
            <EditableTranslationText
              ns="galerie"
              i18nKey={`categories.${gallery.id}`}
              fallback={gallery.title}
              component="h2"
              multilineRows={1}
            />
          }
          cover={coverUrls[0]}
          onClick={() => onOpen(gallery)}
        />
        <PhotoEditBadge
          location={`${galleryLocation}-cover`}
          singlePhoto
          label="Úvodní foto"
          showLabel
          sx={{ top: 8, left: 8 }}
        />
      </Box>

      {showEditUi && (
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          data-inline-edit-allow-action="true"
          onClick={() => setManagerOpen(true)}
          sx={{
            mt: 1,
            p: 0.75,
            borderRadius: 1,
            border: "1px dashed",
            borderColor: "primary.main",
            cursor: "pointer",
            overflowX: "auto",
            "&:hover": { bgcolor: "primary.50" },
          }}
        >
          <Collections fontSize="small" sx={{ color: "primary.main", flexShrink: 0 }} />
          <Typography variant="caption" sx={{ flexShrink: 0, fontWeight: 600, color: "primary.main" }}>
            Fotky galerie ({imageUrls.length})
          </Typography>
          <Stack direction="row" spacing={0.5}>
            {imageUrls.map((src, i) => (
              <Box
                key={`${src}-${i}`}
                component="img"
                src={src}
                alt={imageAlts[i] || ""}
                sx={{
                  width: 40,
                  height: 30,
                  objectFit: "cover",
                  borderRadius: 0.5,
                  flexShrink: 0,
                }}
              />
            ))}
          </Stack>
        </Stack>
      )}

      <PhotoPickerDialog
        open={managerOpen}
        onClose={() => setManagerOpen(false)}
        location={galleryLocation}
        existingPlacements={placements}
        singlePhoto={false}
      />
    </Box>
  );
}

export default function Galerie() {
  const { t } = useTranslation(["galerie", "global"]);
  const [galleryMessage, setGalleryMessage] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [activeImgs, setActiveImgs] = React.useState([]);
  const [thumbnails, setThumbnails] = React.useState([]);
  const [activeAlts, setActiveAlts] = React.useState([]);
  const [startIndex, setStartIndex] = React.useState(0);
  const [loadPhotoPlacements] = useLazyGetPhotoPlacementsQuery();

  const openGallery = async (gallery) => {
    setGalleryMessage("");
    const response = await loadPhotoPlacements(
      {
        location: `galerie-${gallery.id}`,
        page: 1,
        pageSize: 100,
      },
      true,
    );

    const placements = response.data?.results || [];
    const photos = [...placements]
      .sort((a, b) => a.order - b.order)
      .filter((placement) => placement.photo?.url);

    if (!photos.length) {
      const legacy = legacyUrls(`galerie-${gallery.id}`);
      if (!legacy.length) {
        setGalleryMessage(
          response.error
            ? "Galerii se nepodařilo načíst. Zkuste to prosím později."
            : "V této galerii zatím nejsou žádné fotografie.",
        );
        return;
      }
      setActiveImgs(legacy);
      setThumbnails(legacy);
      setActiveAlts(legacy.map(() => gallery.title));
    } else {
      setThumbnails(photos.map(({ photo }) => resolveMediaUrl(photo.variants?.thumbnail || photo.url)));
      setActiveImgs(
        photos.map(({ photo }) =>
          resolveMediaUrl(photo.variants?.banner || photo.variants?.full || photo.url),
        ),
      );
      setActiveAlts(photos.map(({ photo }) => photo.alt_text || gallery.title));
    }
    setStartIndex(0);
    setOpen(true);
  };

  return (
    <>
      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 7 } }}>
        <EditableTranslationText ns="galerie" i18nKey="pageTitle" variant="h1" sx={{ mb: 1 }} />
        <Box sx={{ width: 56, height: 2, bgcolor: "primary.main", mb: { xs: 3, md: 4 } }} />
        <Box
          sx={{
            pt: { xs: 0, md: 0 },
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(3, minmax(0, 1fr))",
            },
            gap: { xs: 1.5, md: 2 },
          }}
        >
          {GALLERIES.map((gallery, index) => (
            <GalleryCategoryTile
              key={gallery.id}
              gallery={gallery}
              index={index}
              t={t}
              onOpen={openGallery}
            />
          ))}
        </Box>

        {galleryMessage && <p role="status">{galleryMessage}</p>}
        <GalleryLightbox
          open={open}
          onClose={() => setOpen(false)}
          images={activeImgs}
          thumbnails={thumbnails}
          alts={activeAlts}
          startIndex={startIndex}
          showThumbnails
          thumbSize={{ w: 110, h: 72 }}
        />
      </Container>
    </>
  );
}
