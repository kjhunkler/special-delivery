import test from "node:test";
import assert from "node:assert/strict";
import { Scene, Group, Vector3 } from "three";
import { Armory, all, affinity, catalog, slots } from "../src/gear/catalog.js";
import { art } from "../src/gear/art.js";
import { makeMagic } from "../src/gear/magic.js";
import { makeCombat, camps } from "../src/combat/combat.js";
import { makeMotion } from "../src/motion.js";
import { makeJourney } from "../src/voyage/route.js";

test("Restore boss drops and selected variants independently, including old saves", () => {
  const gear = new Armory();
  gear.restore(
    ["sun", "snow", "ice", "wing", "lost", "constructor"],
    ["staff"],
  );
  assert.equal(gear.size, 4);
  const journey = makeJourney(gear);
  assert.equal(journey.ready(), false);
  gear.restore(slots);
  for (const k of slots) assert.equal(gear.current[k].id, k);
  gear.equip("ice");
  const copy = new Armory();
  copy.restore([...gear], gear.selected());
  assert.equal(copy.current.staff.id, "ice");
  assert.equal(makeJourney(copy).ready(), true);
  assert.equal(new Set(all.map(art)).size, all.length);
});
test("Quest rewards include past saves and issue once", () => {
  const gear = new Armory();
  const progress = {
    collection: {
      snapshot: () => ({
        found: ["peaks-6", "marsh-2", "forest-0", "forest-1", "forest-2"],
      }),
    },
    quest: { stage: "delivered" },
    orders: { delivered: 3 },
    voyage: {
      mail: { done: 4 },
      forts: { seals: 63 },
      flights: { stamps: 41 },
    },
  };
  let rewards = 0;
  gear.notify = () => rewards++;
  gear.awards(progress);
  gear.awards(progress);
  for (const id of [
    "rime",
    "snow",
    "blink",
    "storm",
    "wing",
    "post",
    "sky",
    "sun",
    "nova",
  ])
    assert.ok(gear.has(id));
  assert.equal(rewards, 9);
});
function encounter(id) {
  const gear = new Armory();
  gear.add(id);
  const combat = makeCombat({ gear, clear() {}, blocked: () => false });
  const crew = combat.goblins.filter((g) => g.kind === "scrapper").slice(0, 4);
  const { x, z } = camps[crew[0].camp],
    p = { x, z, y: 0 };
  for (const g of combat.goblins) if (!crew.includes(g)) g.act = "gone";
  const positions = () =>
    crew.forEach((g, i) => Object.assign(g, { x: p.x + 1 + i * 3.5, z: p.z }));
  positions();
  const tick = (s, dt = 0.01) =>
    combat.advance(dt, p, { swing: 1, facing: 0, ...s }, {});
  return { combat, gear, p, crew, positions, tick };
}
test("Stormcaller propagates through three jumps and stuns every link", () => {
  const { combat, crew, tick } = encounter("storm");
  tick({ attack: "slam" });
  assert.equal(combat.take().filter((e) => e.type === "bolt").length, 3);
  for (const g of crew) assert.equal(g.act, "stunned");
});
test("Lava hits arrivals on later ticks, expires, and never takes camera focus", () => {
  const { combat, crew, tick, p } = encounter("lava");
  tick({ attack: "slam" });
  const g = crew[1],
    hp = g.health;
  for (let i = 0; i < 106; i++) {
    Object.assign(g, { x: p.x + 0.5, z: p.z });
    tick({}, 0.05);
    if (i === 11) {
      assert.ok(g.health < hp);
      assert.equal(combat.contact, null);
    }
  }
  assert.equal(combat.fields.length, 0);
});
test("Ring pulses trigger once at takeoff or on landing, without granting the veil", () => {
  for (const id of ["nova", "snow"]) {
    const { combat, crew, positions, tick } = encounter(id);
    tick({ roll: 0.1 });
    const hp = crew[0].health;
    assert.equal(hp < 6, id === "nova");
    tick({ roll: 0.8 });
    positions();
    tick({ roll: 0 });
    assert.equal(crew[0].health, hp);
    assert.equal(crew[0].act === "stunned", id === "snow");
    assert.ok(!combat.invisible);
  }
});
test("Elemental affinity distinguishes skeletons from their underlying melee style", () => {
  assert.ok(affinity("spark", { kind: "roller" }) > 1);
  assert.ok(affinity("spark", { kind: "roller", breed: "bone" }) < 1);
  assert.ok(affinity("fire", { kind: "roller" }) < 1);
  assert.ok(affinity("light", { breed: "bone" }) > 1);
});
test("Boots give a single extra jump, weapons change charge and swing time, rings extend rolls", () => {
  function hero(id) {
    const p = new Vector3(),
      motion = makeMotion(p, null, () => {});
    motion.outfit = { [catalog[id].slot]: catalog[id] };
    const run = (n) => {
      for (let i = 0; i < n; i++) motion.advance(1 / 60, 0, 0, 0);
    };
    return { p, motion, run };
  }
  const { motion, run } = hero("wing");
  motion.action("jump");
  run(15);
  motion.action("jump");
  run(8);
  motion.action("jump");
  assert.equal(motion.state.flap, 1);
  run(70);
  motion.action("jump");
  run(15);
  motion.action("jump");
  assert.equal(motion.state.flap, 2);
  for (const id of ["iron", "rime"]) {
    const h = hero(id);
    h.motion.action("attack");
    h.run(18);
    assert.equal(h.motion.state.hit > 0, id === "iron");
    h.motion.aim(0);
    h.run(24);
    assert.ok(
      Math.abs(h.motion.state.charge - 0.4 / (0.85 * catalog[id].charge)) <
        1e-6,
    );
  }
  const h = hero("blink");
  h.motion.action("roll");
  h.run(35);
  assert.ok(h.p.length() > 6);
});
test("Lightning arcs on ordinary swings, even with no targets, and clears afterward", () => {
  const scene = new Scene(),
    gear = new Armory(),
    hero = new Group();
  gear.add("sword");
  const draw = makeMagic(gear, { fields: [] }, { hero });
  draw(scene, { hit: 0.4, facing: 0, time: 1 }, 0.016);
  const rays = scene.children[0].children[1];
  assert.ok(rays.count > 20);
  draw(scene, { hit: 0, facing: 0, time: 1.3 }, 0.016);
  assert.equal(rays.count, 0);
});

import { counters, counterAt } from "../src/gear/sites.js";
import { echo } from "../src/gear/places.js";
import { clearVillage } from "../src/village/layout.js";
import { makeOrders } from "../src/orders.js";
test("All eight stands can be approached, and each echo resets on mistakes", () => {
  const gear = new Armory();
  for (const c of counters) {
    const p = c.room ? { x: 0, z: 1.9 } : { x: c.x, z: c.z };
    if (!c.room) {
      clearVillage(p);
      assert.ok(Math.hypot(p.x - c.x, p.z - c.z) > 1);
    }
    assert.equal(counterAt(p, c.room, gear), c);
    if (c.code) {
      const lock = echo(c.code);
      assert.equal(lock.press(c.code[0]), false);
      assert.equal(lock.press(9), false);
      assert.equal(lock.step, 0);
      assert.deepEqual(
        c.code.map((n) => lock.press(n)),
        c.code.map((_, i) => i === c.code.length - 1),
      );
      assert.equal(lock.press(0), false);
    }
    gear.add(c.id);
    assert.equal(counterAt(p, c.room, gear), undefined);
  }
  for (const slot of slots)
    assert.equal(all.filter((i) => i.slot === slot).length, 6);
});
test("Shops spend the delivery purse once, never sell a puzzle or boss prize", () => {
  const gear = new Armory(),
    orders = makeOrders();
  assert.equal(gear.buy("ash", orders), false);
  orders.earn(600);
  for (const id of ["gust", "sword", "toString"])
    assert.equal(gear.buy(id, orders), false);
  for (const { id, price, slot } of all.filter((i) => i.price)) {
    const before = orders.coins;
    assert.ok(gear.buy(id, orders));
    assert.equal(gear.current[slot].id, id);
    assert.equal(gear.buy(id, orders), false);
    assert.equal(orders.coins, before - price);
  }
  assert.equal(orders.snapshot().coins, 45);
});
test("Thunder Loop strikes each foe once per roll and Cinder Coil persists behind the player", () => {
  const { tick, crew, positions, combat, gear } = encounter("shock");
  tick({ roll: 0.1 });
  const hp = crew[0].health;
  assert.ok(hp < 6);
  assert.equal(crew[0].act, "stunned");
  positions();
  tick({ roll: 0.6 });
  assert.equal(crew[0].health, hp);
  tick({ roll: 0 });
  gear.add("ash");
  gear.equip("ash");
  tick({ roll: 0.1 });
  assert.equal(combat.fields[0].piece.id, "ash");
});
test("Void Lantern pulls in, Starfall throws back, Cinderbrand splashes a second foe", () => {
  for (const id of ["well", "flare", "cinder"]) {
    const { tick, crew, p, positions } = encounter(id);
    if (id === "cinder") {
      crew[1].x = p.x + 3;
      tick({ attack: "lunge", lunge: 0.3, power: 1, facing: Math.PI / 2 });
      assert.ok(crew[1].health < 6);
    } else {
      tick({ attack: "slam" });
      if (id === "flare") assert.ok(crew[0].pushX > 10);
      else {
        for (let i = 0; i < 11; i++) {
          positions();
          tick({}, 0.05);
        }
        assert.ok(crew[0].pushX < 0);
      }
    }
  }
});
test("Moonwalkers allow three jumps without repeated airtime resets", () => {
  const p = new Vector3(),
    motion = makeMotion(p, null, () => {});
  motion.outfit = { boots: catalog.leap };
  for (let i = 0; i < 4; i++) {
    motion.action("jump");
    for (let j = 0; j < 10; j++) motion.advance(1 / 60, 0, 0, 0);
  }
  assert.equal(motion.state.flap, 2);
});
