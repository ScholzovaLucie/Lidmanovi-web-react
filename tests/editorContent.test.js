import assert from "node:assert/strict";
import test from "node:test";
import { buildContentJsonFromDraft } from "../src/utils/editorContent.js";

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
