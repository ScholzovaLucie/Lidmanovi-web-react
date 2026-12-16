import test from "node:test";
import assert from "node:assert/strict";
import { uploadPhotoBatches } from "../src/utils/photoBatches.js";

const photo = (mb) => ({ size: mb * 1024 * 1024 });

test("limits file count and bytes, sending large originals alone", async () => {
  const files = [...Array.from({ length: 41 }, () => photo(0.1)), photo(10), photo(9), photo(20)];
  const sizes = [];
  const result = await uploadPhotoBatches(files, async (batch) => {
    sizes.push(batch.length);
    return batch;
  }, () => {});
  assert.deepEqual(sizes, [40, 2, 1, 1]);
  assert.deepEqual(result.uploaded, files);
});

test("splits rejected batches in order and reports a single oversized file", async () => {
  const files = [photo(1), photo(8), photo(2), photo(3)];
  const progress = [];
  const result = await uploadPhotoBatches(files, async (batch) => {
    if (batch.length > 1) throw { status: 413 };
    if (batch[0] === files[1]) {
      throw { status: "PARSING_ERROR", originalStatus: 413, data: "<html>413</html>" };
    }
    return batch[0];
  }, (state) => progress.push(state));
  assert.deepEqual(result.uploaded, [files[0], files[2], files[3]]);
  assert.equal(result.errors.length, 1);
  assert.equal(result.errors[0].batchIndex, 1);
  assert.match(result.errors[0].message, /příliš velký/);
  assert.deepEqual(progress.at(-1), { batch: 4, totalBatches: 4, uploadedSoFar: 2, totalFiles: 4 });
});

test("does not retry ambiguous failures", async () => {
  let calls = 0;
  const result = await uploadPhotoBatches([photo(1), photo(2)], async () => {
    calls++;
    throw { status: 502 };
  }, () => {});
  assert.equal(calls, 1);
  assert.equal(result.errors[0].fileCount, 2);
});
