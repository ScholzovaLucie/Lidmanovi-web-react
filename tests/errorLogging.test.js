import assert from "node:assert/strict";
import test from "node:test";
import { errorMiddleware, reportError, installErrorLogging } from "../src/utils/errorLogging.js";

test("CMS failures share the Django ID without exposing content or reporting twice", (t) => {
  const events = {};
  globalThis.window = {
    location: { pathname: "/kontakt", search: "?token=hidden" },
    addEventListener: (key, fn) => (events[key] = fn),
  };
  const send = t.mock.method(globalThis, "fetch", async () => ({ ok: true }));
  t.mock.method(console, "error", () => {});
  const id = "0123456789abcdef";
  const payload = { status: 400, data: { detail: "hidden" } };
  const action = {
    payload,
    meta: {
      arg: {
        endpointName: "upsertCmsPage",
        originalArgs: { path: "/kontakt", lang: "cs", content_json: "hidden" },
      },
      requestStatus: "rejected",
      baseQueryMeta: { response: new Response(null, { headers: { "X-Request-ID": id } }) },
    },
  };
  const dispatch = errorMiddleware()((value) => value);
  assert.equal(dispatch(action), action);
  assert.equal(reportError("editor.saveInlineChanges", payload), id);
  dispatch({ ...action, meta: { ...action.meta, condition: true }, payload: {} });
  assert.equal(send.mock.callCount(), 1);
  const [url, options] = send.mock.calls[0].arguments;
  assert.equal(url, "/editorial_system/frontend-errors/");
  assert.doesNotMatch(options.body, /hidden/);
  assert.equal(JSON.parse(options.body).id, id);
  installErrorLogging();
  events.error({ error: new TypeError("hidden") });
  events.unhandledrejection({ reason: new Error("hidden") });
  assert.equal(send.mock.callCount(), 3);
  assert.doesNotMatch(send.mock.calls[1].arguments[1].body, /hidden/);
  delete globalThis.window;
});
