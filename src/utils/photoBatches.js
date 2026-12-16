import { getApiErrorMessage } from "./apiError.js";

// Keep below Django's 60-file limit and leave room for multipart overhead on proxies.
const MAX_FILES = 40;
const MAX_FILE_BYTES_PER_BATCH = 16 * 1024 * 1024;

function groupPhotos(files) {
  const batches = [];
  let batch = [];
  let bytes = 0;
  for (const file of files) {
    if (batch.length && (batch.length >= MAX_FILES || bytes + file.size > MAX_FILE_BYTES_PER_BATCH)) {
      batches.push(batch);
      batch = [];
      bytes = 0;
    }
    batch.push(file);
    bytes += file.size;
  }
  if (batch.length) batches.push(batch);
  return batches;
}

export async function uploadPhotoBatches(files, upload, onProgress) {
  const batches = groupPhotos(files);
  const uploaded = [];
  const errors = [];
  let index = 0;
  while (index < batches.length) {
    const batch = batches[index];
    onProgress({
      batch: index + 1,
      totalBatches: batches.length,
      uploadedSoFar: uploaded.length,
      totalFiles: files.length,
    });
    try {
      const result = await upload(batch);
      uploaded.push(...(Array.isArray(result) ? result : [result]));
    } catch (error) {
      // HTML proxy responses become RTK Query PARSING_ERRORs with originalStatus.
      // Only retry a size rejection. Other failures may have saved some photos.
      if ((error?.originalStatus ?? error?.status) === 413 && batch.length > 1) {
        const mid = Math.floor(batch.length / 2);
        batches.splice(index, 1, batch.slice(0, mid), batch.slice(mid));
        continue;
      }
      errors.push({
        batchIndex: index,
        fileCount: batch.length,
        message: getApiErrorMessage(error, "Nahrávání dávky selhalo"),
      });
    }
    index++;
  }
  return { uploaded, errors };
}
