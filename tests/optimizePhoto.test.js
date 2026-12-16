import test from "node:test";
import assert from "node:assert/strict";
import { optimizePhoto } from "../src/utils/optimizePhoto.js";

function mockBrowser(t, encode) {
  const canvas = {
    getContext: () => ({ drawImage() {} }),
    toBlob(resolve, type, quality) {
      resolve(encode(type, quality, this.width, this.height));
    },
  };
  globalThis.document = { createElement: () => canvas };
  globalThis.createImageBitmap = async () => ({ width: 4000, height: 3000, close() {} });
  t.after(() => {
    delete globalThis.document;
    delete globalThis.createImageBitmap;
  });
}

const original = new File(["original"], "test.jpg", { type: "image/jpeg" });

test("uses a smaller JPEG when the browser returns PNG for WebP", async (t) => {
  mockBrowser(t, (type) => new Blob(["abc"], { type: type === "image/webp" ? "image/png" : type }));
  const result = await optimizePhoto(original);
  assert.equal(result.type, "image/jpeg");
  assert.equal(result.size, 3);
});

test("keeps the original if conversion increases size", async (t) => {
  mockBrowser(t, () => new Blob(["larger output"], { type: "image/webp" }));
  assert.equal(await optimizePhoto(original), original);
});

test("resizes proportionally and preserves the filename stem", async (t) => {
  let dimensions;
  mockBrowser(t, (type, quality, width, height) => {
    dimensions = [width, height];
    return new Blob(["abc"], { type });
  });
  const result = await optimizePhoto(original);
  assert.deepEqual(dimensions, [1920, 1440]);
  assert.equal(result.name, "test.webp");
  assert.equal(result.type, "image/webp");
});

test("does not flatten animations", async (t) => {
  mockBrowser(t, () => new Blob(["x"], { type: "image/webp" }));
  const webp = new File(["RIFF0000WEBPVP8X0000\x02", new Uint8Array(1000000)], "a.webp", { type: "image/webp" });
  const png = new File([new Uint8Array(12), "acTL"], "a.png", { type: "image/png" });
  for (const file of [webp, png, new File(["gif"], "a.gif", { type: "image/gif" })]) {
    assert.equal(await optimizePhoto(file), file);
  }
});
