import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCaravan } from "../src/road/caravan.js";
import { length, onRoad, radius, half } from "../src/road/map.js";
import { makeCombat, camps } from "../src/combat/combat.js";
import { clearVillage } from "../src/village/layout.js";
import { drawLength } from "../src/cart.js";
import { makeMotion } from "../src/motion.js";

const home = { x: 0, z: 0 };
const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function outing(fps = 60) {
  const combat = makeCombat({
    clear: clearVillage,
    blocked: () => false,
    random: () => 0.5,
  });
  const payments = [];
  const caravan = makeCaravan(combat, (m, coins) =>
    payments.push([m.id, coins]),
  );
  const pair = combat.goblins.filter((g) => g.raider);
  const events = [];
  const player = { x: 0, z: 0, y: 0 };
  const state = { facing: 0, swing: 0, hit: 0 };
  function step(duration = 1 / fps) {
    for (let i = 0; i < Math.round(duration * fps); i++) {
      caravan.advance(1 / fps, player, home);
      combat.advance(1 / fps, player, state, home);
      events.push(...combat.take());
    }
  }
  function slam(g) {
    Object.assign(player, { x: g.x, z: g.z });
    state.swing++;
    state.attack = "slam";
    step();
  }
  return { combat, caravan, step, slam, pair, player, events, payments };
}

test("running in and tapping the sword can rescue drivers from either approach", () => {
  for (const approach of [-1, 1]) {
    for (const id of [0, 1]) {
      const { player, combat, caravan, payments } = outing();
      const driver = caravan.merchants[id];
      Object.assign(player, onRoad(driver.at + approach * 12));
      const motion = makeMotion(player);
      const dt = 1 / 60;
      for (let i = 0; i < 60 * 20 && !payments.length; i++) {
        motion.target = combat.target;
        const goal = motion.target ?? driver;
        const d = apart(player, goal);
        if (d < 2.6 && i % 12 === 0) motion.action("attack");
        motion.advance(
          dt,
          d > 1.3 ? (goal.x - player.x) / d : 0,
          d > 1.3 ? (goal.z - player.z) / d : 0,
          0,
        );
        caravan.advance(dt, player, home, motion.state);
        combat.advance(dt, player, motion.state, home);
        for (const e of combat.take())
          if (e.type === "ouch") motion.shove(e.dx, e.dz);
      }
      assert.deepEqual(payments, [[id, 18]]);
    }
  }
});

test("roadside traders and both wheels stay on the loop, including while the player is underground", () => {
  const { caravan, combat, pair, payments } = outing();
  assert.equal(combat.camps.length, camps.length + 1);
  assert.equal(pair.length, 2);
  const p = { x: 300, z: 0 };
  for (let i = 0; i < 4000; i++) {
    caravan.advance(0.1, p, home);
    for (const m of caravan.merchants) {
      assert.equal(m.mood, "walk");
      assert.ok(Math.abs(apart(m.axle, m) - drawLength) < 1e-8);
      assert.ok(
        Math.abs(Math.hypot(m.axle.x, m.axle.z) - radius) < half - 1.04,
      );
      if (i % 4 === 0) {
        const axle = { ...m.axle };
        clearVillage(axle, 1.04);
        assert.deepEqual(axle, m.axle);
      }
    }
  }
  assert.ok(caravan.merchants.every((m) => m.travel > length));
  assert.ok(pair.every((g) => g.act === "gone"));
  assert.deepEqual(payments, []);
});

test("a caravan raid uses warned blows, pays once after both robbers fall, then sets off again", () => {
  for (const fps of [20, 60, 120]) {
    const { caravan, combat, step, slam, pair, player, events, payments } =
      outing(fps);
    Object.assign(player, onRoad(-12));
    step(6);
    const m = caravan.merchants[0];
    assert.equal(m.mood, "help");
    assert.equal(m.speed, 0);
    const warned = events.findIndex((e) => e.type === "windup");
    const struck = events.findIndex((e) => e.type === "raid-hit");
    assert.ok(warned >= 0 && warned < struck);
    assert.ok(!events.some((e) => e.type === "ouch"));
    assert.ok(pair.every((g) => g.aggro));
    const at = { x: m.x, z: m.z };
    const start = JSON.stringify(caravan.merchants);
    caravan.advance(0, player, home);
    assert.equal(start, JSON.stringify(caravan.merchants));
    for (const g of pair) {
      slam(g);
      assert.ok(combat.target || g.health <= 0);
      slam(g);
    }
    assert.ok(!payments.length);
    step(1.3);
    assert.equal(m.mood, "thanks");
    assert.deepEqual(payments, [[0, 18]]);
    assert.ok(apart(m, at) < 0.001);
    Object.assign(player, onRoad(-6));
    step(6);
    assert.equal(m.mood, "walk");
    assert.ok(apart(m, at) > 3);
    assert.equal(payments.length, 1);
    assert.ok(events.filter((e) => e.type === "fall").length === 2);
  }
});

test("leaving a raid frees the traveller without a reward, and a later roadside ambush targets the courier", () => {
  const { caravan, combat, player, events, pair, payments, step } = outing();
  Object.assign(player, onRoad(-12));
  step(1);
  assert.equal(caravan.merchants[0].mood, "help");
  Object.assign(player, home);
  step(12);
  assert.ok(pair.every((g) => g.act === "gone"));
  assert.equal(caravan.merchants[0].mood, "walk");
  Object.assign(player, onRoad(length / 8));
  step(5);
  assert.ok(events.some((e) => e.type === "ouch"));
  assert.ok(combat.target);
  assert.equal(payments.length, 0);
  Object.assign(player, home);
  step(2);
  assert.equal(combat.target, null);
  assert.ok(pair.every((g) => g.act === "gone"));
});

test("passing carts leave space for the courier and cannot push them off the causeway", () => {
  const { caravan } = outing();
  const m = caravan.merchants[0];
  const p = { x: m.axle.x, y: 0, z: m.axle.z };
  caravan.advance(1 / 60, p, home, { roll: 0 });
  assert.ok(apart(m.axle, p) > 1.09);
  assert.ok(Math.abs(Math.hypot(p.x, p.z) - radius) <= half - 0.4);
  const walker = { x: m.x, y: 0, z: m.z };
  caravan.advance(1 / 60, walker, home, { roll: 0 });
  assert.ok(apart(m, walker) > 0.81);
  const airborne = { x: m.x, y: 1.1, z: m.z };
  caravan.advance(1 / 60, airborne, home, { roll: 0 });
  assert.equal(apart(airborne, m), 0);
});
