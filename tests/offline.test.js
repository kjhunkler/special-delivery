import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
test("offline launch resolves to the shell and excludes third party or sibling app requests", async () => {
  const handlers = {},
    scope = "https://kjhunkler.github.io/special-delivery/";
  const self = {
    registration: { scope },
    addEventListener: (event, fn) => (handlers[event] = fn),
  };
  const caches = { open: async () => ({ match: async (file) => file }) };
  vm.runInNewContext(readFileSync("worker.js", "utf8"), {
    URL,
    self,
    caches,
    cacheName: "delivery-test",
    files: ["index.html", "192.png"],
  });
  function request(url) {
    let answer;
    handlers.fetch({
      request: { url, method: "GET" },
      respondWith: (r) => (answer = r),
    });
    return answer;
  }
  assert.equal(await request(scope), "index.html");
  assert.equal(await request(scope + "?code=test&state=test"), "index.html");
  assert.equal(await request(scope + "192.png"), "192.png");
  assert.equal(request("https://auth.spacetimedb.com/oidc"), undefined);
  assert.equal(request("https://kjhunkler.github.io/"), undefined);
});
