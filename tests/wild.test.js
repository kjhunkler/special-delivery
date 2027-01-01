import test from "node:test";
import assert from "node:assert/strict";
import { Scene, Vector3 } from "three";
import { fishing } from "../src/wild/fishing.js";
import { makeActivities } from "../src/wild/activities.js";
import { makeCombat } from "../src/combat/combat.js";
import { dock, treasures, island } from "../src/wild/shore.js";
import { clearVillage } from "../src/village/layout.js";
test("Cast accuracy, a late hook and a snapped line affect the catch", () => {
  const { s, tick, press } = fishing(() => 0.9);
  press();
  press();
  assert.equal(s.phase, "miss");
  press();
  press();
  tick(4);
  tick(2);
  assert.equal(s.phase, "miss");
  press();
  press();
  tick(4);
  press();
  for (let i = 0; i < 100; i++) tick(0.04);
  assert.equal(s.message, "Line snapped!");
  for (let n = 1; n <= 2; n++) {
    press();
    tick(Math.acos(1 - 2 * s.target) / 2.45);
    press();
    tick(4);
    press();
    let total = 0;
    for (let i = 0; i < 500; i++) {
      s.held = !s.pull && s.tension < 0.8;
      total += tick(0.04);
    }
    assert.equal(s.phase, "land");
    assert.equal(total, 41 + 2 * (n - 1));
    assert.equal(s.streak, n);
  }
});
function world(t) {
  const doc = globalThis.document;
  t.after(() => (globalThis.document = doc));
  const elements = {};
  globalThis.document = {
    createElement: () => ({}),
    querySelector: () => ({}),
    body: {
      append(...nodes) {
        for (const n of nodes) elements[n.id] = n;
      },
    },
  };
  const scene = new Scene(),
    p = new Vector3(dock.x, 0, dock.z),
    cart = { x: 0, z: 0 };
  const combat = makeCombat({
    gear: new Set(["staff"]),
    clear: clearVillage,
    blocked: () => false,
  });
  let coins = 0,
    swing = 0;
  const wild = makeActivities({
    scene,
    p,
    cart,
    combat,
    sound: { play() {} },
    save() {},
    reset() {},
    relocate(q) {
      p.set(q.x, 0, q.z);
    },
    pay(n) {
      coins += n;
    },
    pond: () => () => {},
  });
  const tick = (count = 1) => {
    for (let i = 0; i < count; i++) wild.update(0.05, i / 20, false, null, {});
  };
  const defeat = (breed) => {
    let foes = combat.goblins.filter(
      (g) => g.breed === breed && g.act !== "gone",
    );
    assert.ok(foes.length);
    for (const g of foes) {
      p.set(g.x, 0, g.z);
      for (let j = 0; j < 25 && g.health > 0; j++)
        combat.advance(
          0.001,
          p,
          { swing: ++swing, attack: "slam", facing: 0 },
          cart,
        );
    }
    for (let j = 0; j < 18; j++)
      combat.advance(0.05, p, { swing, facing: 0 }, cart);
    tick();
    return foes.length;
  };
  return { wild, tick, defeat, cart, p, combat, elements, coins: () => coins };
}
test("Sail, defeat the crab patrol and king, open each chest once and sail back", (t) => {
  const { wild, tick, defeat, p, coins, cart } = world(t);
  cart.held = true;
  tick();
  wild.press();
  assert.ok(!wild.away);
  cart.held = false;
  tick();
  wild.press();
  assert.equal(wild.home, dock);
  tick(80);
  assert.ok(!wild.riding);
  assert.equal(p.x, island);
  p.set(island + treasures[0][0], 0, treasures[0][1]);
  tick();
  wild.press();
  assert.equal(coins(), 0);
  assert.equal(defeat("crab"), 8);
  assert.equal(defeat("crab"), 1);
  for (const [x, z] of treasures) {
    p.set(island + x, 0, z);
    clearVillage(p);
    tick();
    wild.press();
    tick();
    wild.press();
  }
  assert.equal(coins(), 150);
  p.set(island, 0, 21);
  tick();
  wild.press();
  assert.ok(!wild.away);
  assert.equal(p.x, dock.x);
});
