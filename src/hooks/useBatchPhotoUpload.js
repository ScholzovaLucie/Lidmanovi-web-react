import { useCallback, useState } from "react";
import { useUploadPhotosMutation } from "../redux/api/galleryApi";
import { uploadPhotoBatches } from "../utils/photoBatches.js";

export function useBatchPhotoUpload() {
  const [uploadPhotosBatch] = useUploadPhotosMutation();
  const [progress, setProgress] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const uploadInBatches = useCallback(
    async ({ category, files, altTextI18n }) => {
      setIsUploading(true);
      try {
        return await uploadPhotoBatches(
          files,
          (batch) => uploadPhotosBatch({ category, files: batch, altTextI18n }).unwrap(),
          setProgress,
        );
      } finally {
        setIsUploading(false);
        setProgress(null);
      }
    },
    [uploadPhotosBatch],
  );

  return { uploadInBatches, isUploading, progress };
}
