import { trees } from "../src/forest/woods.js";
import { fits } from "../src/cart.js";
import { veins, mineX } from "../src/wild/mine.js";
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
    createElement: () => ({ firstChild: { style: {} } }),
    querySelector: () => ({}),
    body: {
      append(...nodes) {
        for (const n of nodes) elements[n.id] = n;
      },
    },
  };
  const scene = new Scene(),
    p = new Vector3(dock.x, 0, dock.z),
    cart = {
      x: 0,
      z: 0,
      place(x, z, yaw) {
        Object.assign(this, { x, z, yaw });
      },
      avoid() {},
    };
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
      (g) =>
        Math.hypot(p.x - g.x, p.z - g.z) < 50 &&
        (typeof breed === "function" ? breed(g) : g.breed === breed) &&
        g.act !== "gone",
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
test("Break all five veins, fight cave spiders and golems, claim one bonus and leave", (t) => {
  const { wild, tick, defeat, p, coins, combat } = world(t);
  wild.update(0.05, 0, true, { door: { id: "grotto" } }, {}, { z: -1.5 });
  wild.press();
  assert.equal(p.x, mineX);
  let count = 0;
  for (const [x, z] of veins) {
    p.set(mineX + x, 0, z);
    tick(10);
    tick();
    wild.press();
    assert.ok(
      combat.goblins.some(
        (g) => g.x > 6200 && g.breed === "spider" && g.act !== "gone",
      ),
    );
    assert.ok(
      combat.goblins.some(
        (g) => g.x > 6200 && g.kind === "roller" && g.act !== "gone",
      ),
    );
    tick(10);
    tick();
    wild.press();
    count += defeat((g) => g.x > 6200);
  }
  tick(12);
  assert.equal(count, 23);
  assert.equal(coins(), 295);
  p.set(mineX, 0, 20);
  tick();
  wild.press();
  assert.ok(!wild.away);
  assert.equal(p.z, 69.1);
});
test("Saving four beds and defeating the raiders earns a bonus, then crops regrow", (t) => {
  const { wild, tick, defeat, p, coins, elements } = world(t);
  for (const x of [81.25, 85.75])
    for (const z of [5, 9]) {
      p.set(x, 0, z);
      tick(10);
      wild.press();
    }
  assert.equal(coins(), 0);
  assert.equal(defeat("raider"), 4);
  assert.equal(coins(), 80);
  p.set(81.25, 0, 5);
  tick();
  assert.ok(elements.workAction.hidden);
  tick(1102);
  assert.ok(!elements.workAction.hidden);
});
test("Goblins left alone can ruin unpicked beds", (t) => {
  const { wild, tick, defeat, p, coins, combat, cart } = world(t);
  p.set(81.25, 0, 5);
  tick();
  wild.press();
  tick();
  p.set(76, 0, 14);
  for (let i = 0; i < 360; i++) {
    combat.advance(0.05, p, { swing: 0, facing: 0 }, cart);
    tick();
  }
  defeat("raider");
  assert.equal(coins(), 12);
});
test("Chop, split, call an empty cart and sell the saved load to Bram once", (t) => {
  const { wild, tick, cart, p, elements } = world(t);
  p.set(-51, 0, -7);
  for (let i = 0; i < 5; i++) {
    tick();
    wild.press();
    tick(22);
  }
  assert.equal(wild.snapshot().timber.splits, 4);
  assert.match(elements.workAction.textContent, /Call cart/);
  wild.press();
  tick();
  assert.match(elements.workAction.textContent, /Load/);
  wild.press();
  tick();
  assert.equal(cart.firewood, 6);
  const fresh = world(t);
  fresh.wild.restore(wild.snapshot());
  fresh.p.set(-77, 0, -28);
  fresh.tick();
  fresh.wild.press();
  assert.equal(fresh.coins(), 0);
  fresh.cart.place(-76, -28, 0);
  fresh.tick();
  fresh.wild.press();
  fresh.tick();
  fresh.wild.press();
  assert.equal(fresh.coins(), 87);
  assert.equal(fresh.cart.firewood, 0);
});
test("From a distant pine, follow the split logs to a reachable parking spot", (t) => {
  const { wild, cart, p, tick, elements } = world(t);
  const pines = trees.filter((o) => o.kind === "pine");
  const tree = pines.reduce((a, b) => (b.x < a.x ? b : a));
  wild.restore({ timber: { index: pines.indexOf(tree), chops: 5, splits: 4 } });
  p.set(tree.x + 0.9, 0, tree.z);
  tick();
  assert.match(elements.workAction.textContent, /Call cart/);
  wild.press();
  tick();
  assert.ok(fits(cart.x, cart.z, cart.yaw));
  assert.equal(wild.goal.cart, cart);
  p.set(cart.x + 1.3, 0, cart.z);
  tick();
  wild.press();
  assert.equal(cart.firewood, 6);
  assert.ok(tree.felled);
  tick(910);
  assert.ok(!tree.felled);
});

import { floors, prismHeight } from "../src/wild/prism-map.js";
test("The entire descent is walkable, including each bridge and both ends of each slope", () => {
  for (const f of floors) {
    assert.equal(prismHeight(f.top), f.y + 14);
    assert.equal(prismHeight(f.bottom), f.y);
    assert.equal(prismHeight(f.z - 64), f.y);
    for (const b of [
      ...f.bridges,
      { x: mineX, z: f.top + 2, dx: 0, dz: f.bottom - f.top - 4 },
    ]) {
      for (let i = 0; i <= 80; i++) {
        const x = b.x + (b.dx * i) / 80,
          z = b.z + (b.dz * i) / 80;
        const p = new Vector3(x, 0, z);
        clearVillage(p, 0.45);
        assert.ok(Math.hypot(p.x - x, p.z - z) < 0.001);
      }
    }
  }
});
function enterHollow({ wild }) {
  wild.update(0.05, 0, true, { door: { id: "grotto" } }, {}, { z: -1.5 });
  wild.press();
}
test("Two wings unlock each guardian, both caches pay once, and a saved lift skips the descent", (t) => {
  const run = world(t),
    { p, tick, wild, defeat, coins } = run;
  enterHollow(run);
  for (const f of floors) {
    const go = (id) => {
      const room = f.rooms.find((r) => r.id === id);
      p.set(room.x, 0, room.z);
      tick();
    };
    go("lift");
    go("seal");
    wild.press();
    assert.ok(!wild.snapshot().prism[f.i].seal);
    for (const id of ["west", "east", "guard", "seal"]) {
      tick(10);
      go(id);
      assert.equal(
        defeat((g) => g.x > 6200),
        id === "seal"
          ? 1
          : f.pack.length + ["guard", "west", "east"].indexOf(id),
      );
      tick(10);
      go(id);
      wild.press();
      if (id !== "seal") {
        tick(10);
        tick();
        wild.press();
      }
      assert.ok(wild.snapshot().prism[f.i][id], id);
    }
    let before = coins();
    for (const id of ["chest", "echo"]) {
      tick(10);
      go(id);
      wild.press();
      tick();
      wild.press();
    }
    assert.equal(coins() - before, 100);
  }
  const next = world(t);
  next.wild.restore(JSON.parse(JSON.stringify(wild.snapshot())));
  enterHollow(next);
  next.p.set(mineX - 8, 0, -12);
  next.tick();
  next.wild.press();
  assert.equal(next.p.z, floors.at(-1).z + 5);
  assert.deepEqual(
    next.wild.snapshot().prism.map((r) => r.seal),
    floors.map(() => true),
  );
  next.p.set(mineX, 0, floors.at(-1).z);
  next.tick();
  next.wild.press();
  assert.equal(next.p.z, -9);
});

test("The Lantern Dead reanimate once, unless a heavy blow finishes them", (t) => {
  const { wild, combat, tick, p, cart } = world(t);
  enterHollow({ wild });
  const room = floors.at(-1).rooms.find((q) => q.id === "guard");
  p.set(room.x, 0, room.z);
  tick();
  const [first, second] = combat.goblins.filter(
    (g) => g.breed === "zombie" && g.kind === "scrapper",
  );
  let swing = 0;
  const hit = (g, attack) => {
    p.set(g.x, 0, g.z);
    combat.advance(
      0.001,
      p,
      { swing: ++swing, attack, hit: 0.5, facing: 0 },
      cart,
    );
  };
  first.health = 1;
  hit(first, "slash");
  assert.equal(first.act, "stunned");
  assert.equal(first.health, 3);
  for (let i = 0; i < 3; i++) hit(first, "slash");
  assert.equal(first.act, "fall");
  second.health = 1;
  hit(second, "slam");
  assert.equal(second.act, "fall");
  assert.equal(second.revived, false);
});

test("Heart requires every seal, pays once across reload, then starts a fresh descent with lifts intact", (t) => {
  const { wild, coins, tick, p } = world(t);
  const sealed = () => ({ visit: true, sealWon: true, seal: true });
  const heart = floors.at(-1).rooms.find((q) => q.id === "heart");
  function use() {
    p.set(heart.x, 0, heart.z);
    tick();
    wild.press();
  }
  wild.restore({ prism: floors.map((_, i) => (i === 1 ? {} : sealed())) });
  enterHollow({ wild });
  use();
  assert.equal(p.z, floors[1].z + 5);
  assert.equal(coins(), 0);
  wild.restore({ prism: floors.map(sealed) });
  use();
  assert.equal(coins(), 500);
  wild.restore(JSON.parse(JSON.stringify(wild.snapshot())));
  assert.ok(wild.snapshot().prism.at(-1).heart);
  use();
  assert.equal(coins(), 500);
  assert.equal(p.z, -9);
  assert.ok(wild.snapshot().prism.every((q) => q.visit && !q.seal && !q.heart));
});
