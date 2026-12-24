import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, PerspectiveCamera, Vector3, Box3 } from "three";
import { goodIds, cartSize } from "../src/goods.js";
import { icons, iconUrl, installIcons, symbolId } from "../src/goods-icons.js";
import { makeGood, goodBadge, huntBadge } from "../src/goods-models.js";
import { kinds, families } from "../src/combat/foes.js";
import { makeCart } from "../src/cart.js";
import { makeHandcart } from "../src/handcart.js";

test("every good has a picture and a small model that shares its geometry", () => {
  for (const id of [...goodIds, "coin", "cart", "bag", "goblin", "swords"]) {
    assert.ok(icons[id], id);
    const svg = decodeURIComponent(iconUrl(id).split(/,(.*)/s)[1]);
    assert.match(svg, /^<svg [^>]*width="128" height="128"/);
    assert.doesNotMatch(svg, /undefined|NaN/);
  }
  for (const id of goodIds) {
    const parent = new Group();
    const [a, b] = [makeGood(parent, id), makeGood(parent, id)];
    assert.equal(a.children.length, 1);
    const [mesh, copy] = [a.children[0], b.children[0]];
    assert.equal(mesh.geometry, copy.geometry);
    assert.equal(mesh.material, copy.material);
    assert.ok(mesh.geometry.index.count / 3 <= 700, id);
    const bounds = new Box3().setFromObject(a);
    const size = bounds.getSize(new Vector3());
    const middle = bounds.getCenter(new Vector3());
    assert.ok(Math.abs(bounds.min.y) < 0.001, id);
    assert.ok(Math.hypot(middle.x, middle.z) < 0.001, id);
    assert.ok(Math.max(...size) > 0.45 && Math.max(...size) < 0.56, id);
    assert.ok(Math.min(...size) > 0.05, id);
  }
  assert.equal(goodBadge("letter", "want"), null);
});

test("every foe has a picture, named by its own symbol", () => {
  const ids = [...Object.keys(kinds), ...Object.keys(families)];
  for (const id of ids) {
    const svg = decodeURIComponent(iconUrl("foe-" + id));
    assert.doesNotMatch(svg, /undefined|NaN/);
    for (const mode of ["offer", "done"])
      assert.equal(huntBadge(id, 3, mode), null);
  }
  assert.equal(new Set(ids.map((id) => icons["foe-" + id])).size, ids.length);
  const holder = {};
  globalThis.document = { createElement: () => holder };
  try {
    installIcons({ append() {} });
  } finally {
    delete globalThis.document;
  }
  const symbols = [...holder.innerHTML.matchAll(/<symbol id="([^"]+)"/g)].map(
    (m) => m[1],
  );
  assert.equal(new Set(symbols).size, Object.keys(icons).length);
  for (const id of [
    ...ids.map((id) => "foe-" + id),
    ...[...goodIds, "coin", "goblin", "cancel"].map((id) => "good-" + id),
  ])
    assert.ok(symbols.includes(id), id);
});

test("the cave and the way to each territory have a symbol", () => {
  const ids = [
    "cave",
    ..."castle farm forest peaks marsh".split(" ").map((id) => "way-" + id),
  ];
  for (const id of ids) {
    assert.equal(symbolId(id), "good-" + id);
    assert.doesNotMatch(icons[id], /undefined|NaN/, id);
  }
  assert.equal(new Set(ids.map((id) => icons[id])).size, 6);
});

test("the cart shows exactly the goods on board and follows changes", () => {
  const scene = new Group(),
    camera = new PerspectiveCamera(),
    draw = makeHandcart(scene),
    cart = makeCart(),
    p = new Vector3();
  let time = 0;
  const show = (load) => {
    cart.load = load;
    for (let i = 0; i < 90; i++) draw(cart, p, (time += 1 / 60), camera, false);
    const items = [];
    scene.traverse((o) => goodIds.includes(o.name) && items.push(o));
    return items;
  };
  assert.equal(show(undefined).length, 0);
  assert.equal(show(null).length, 0);
  for (const id of goodIds) {
    const items = show({ good: id, count: cartSize });
    assert.equal(items.length, cartSize);
    assert.ok(items.every((o) => o.name === id));
    const bed = items[0].parent.parent;
    for (const item of items) {
      const at = bed.worldToLocal(item.getWorldPosition(new Vector3()));
      const { min, max } = item.children[0].geometry.boundingBox;
      const k = item.scale.x;
      assert.ok(Math.abs(at.x) + max.x * k < 0.545, id);
      assert.ok(Math.abs(at.z) + max.z * k < 0.56, id);
      assert.ok(at.y + (max.y - min.y) * k > 0.65, id + " is in view");
    }
    const [first] = items;
    assert.equal(show({ good: id, count: 2 })[0], first);
    assert.equal(show({ good: id, count: 3 }).length, 3);
  }
  assert.equal(show({ good: "unknown", count: 3 }).length, 0);
  assert.equal(show({ good: "hay", count: 1 }).length, 1);
  assert.equal(show(null).length, 0);
});
