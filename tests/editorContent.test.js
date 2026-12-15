import assert from "node:assert/strict";
import test from "node:test";
import i18next from "i18next";
import { buildContentJsonFromDraft, updateEditorResource } from "../src/utils/editorContent.js";

const entries = {
  "home.uvod": "Úvod",
  "home.stats.0": null,
  "home.stats.1": null,
  "home.stats.2.label": "Adršpach",
};

test("editing a missing statistic keeps sibling positions and unrelated copy", () => {
  const page = buildContentJsonFromDraft(
    {
      ...entries,
      "home.stats.0.value": "1 km",
      "home.stats.0.label": "Broumovské stěny",
    },
    "home",
  );
  assert.deepEqual(page, {
    uvod: "Úvod",
    stats: [{ value: "1 km", label: "Broumovské stěny" }, null, { label: "Adršpach" }],
  });
});

test("a second save after a JSON round trip can fill the remaining gap", () => {
  const { stats } = JSON.parse(
    JSON.stringify(
      buildContentJsonFromDraft(
        {
          "home.stats.2.label": "Adršpach",
        },
        "home",
      ),
    ),
  );
  const page = buildContentJsonFromDraft(
    {
      "home.stats": stats,
      "home.stats.1.value": "15 km",
    },
    "home",
  );
  assert.deepEqual(page.stats, [null, { value: "15 km" }, { label: "Adršpach" }]);
  assert.equal(stats[1], null);
});

test("a nested edit can replace an old plain string", () => {
  const page = buildContentJsonFromDraft(
    {
      "home.stats.0": "old",
      "home.stats.0.value": "1 km",
    },
    "home",
  );
  assert.deepEqual(page.stats, [{ value: "1 km" }]);
});

test("editing a price and adding a row keeps both changes in either order", () => {
  const original = { "cenik.rooms.items.0.price": "100" };
  const draft = {
    "cenik.rooms.items": [{ price: "100" }, { price: "200" }],
    "cenik.rooms.items.0.price": "150",
  };
  for (const changes of [draft, Object.fromEntries(Object.entries(draft).reverse())]) {
    const page = buildContentJsonFromDraft(original, "cenik", changes);
    assert.deepEqual(page.rooms.items, [{ price: "150" }, { price: "200" }]);
  }
});

test("replacing a package list does not restore deleted entries", () => {
  const page = buildContentJsonFromDraft(
    { "balicky.packagesOrder.0": "b1", "balicky.packagesOrder.1": "b2" },
    "balicky",
    { "balicky.packagesOrder": ["b1"] },
  );
  assert.deepEqual(page.packagesOrder, ["b1"]);
});

test("live translation preview handles missing, numeric and boolean parents", async () => {
  for (const old of [null, 1, true, "previous"]) {
    const i18n = i18next.createInstance();
    await i18n.init({ lng: "cs", resources: { cs: { home: { stats: [old, { label: "Keep" }] } } } });
    updateEditorResource(i18n, "cs", "home", "stats.0.label", "Changed");
    assert.deepEqual(i18n.getResourceBundle("cs", "home").stats, [{ label: "Changed" }, { label: "Keep" }]);
  }
});
