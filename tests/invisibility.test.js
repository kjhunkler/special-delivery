import test from "node:test";
import assert from "node:assert/strict";
import { makeCombat } from "../src/combat/combat.js";
import { kinds } from "../src/combat/foes.js";

function encounter() {
  let wall = false;
  const combat = makeCombat({
    gear: new Set(["ring"]),
    clear() {},
    blocked: () => wall,
  });
  const squad = combat.reserveTrial();
  const p = { x: 500, z: 0, y: 0 };
  function tick(input = {}) {
    combat.advance(0.05, p, { swing: 0, facing: 0, ...input }, { x: 0, z: 0 });
  }
  return {
    combat,
    squad,
    p,
    tick,
    block() {
      wall = true;
    },
  };
}

test("vanishing interrupts every windup including crowned bosses and drops target lock", () => {
  for (const kind of Object.keys(kinds)) {
    const { combat, squad, p, tick } = encounter();
    squad.spawn([kind], null, p);
    const g = squad.crew[0];
    g.z = -3;
    tick();
    assert.equal(combat.target.foe, g);
    Object.assign(g, {
      act: "windup",
      t: 0.99,
      mark: { x: p.x, z: 0, r: 1 },
      aim: { ...p },
    });
    combat.take();
    tick({ roll: 0.4 });
    assert.equal(g.mark, null);
    assert.equal(g.aim, null);
    assert.equal(combat.target, null);
    const yaw = g.yaw;
    for (let i = 0; i < 30; i++) {
      p.x += 0.15;
      tick();
      assert.equal(g.act, "confused", kind);
      assert.equal(g.aggro, false);
      assert.equal(g.x, 500);
      assert.equal(g.z, -3);
    }
    assert.notEqual(g.yaw, yaw);
    assert.deepEqual(combat.take(), []);
    assert.equal(combat.shots.length + combat.bombs.length, 0);
    tick();
    tick();
    assert.equal(g.act, "alert");
    assert.equal(g.aggro, true);
  }
});

test("rollers stop mid-dash and cannot reacquire through a wall after the veil", () => {
  const { combat, squad, p, tick, block } = encounter();
  squad.spawn(["roller"], null, p);
  const g = squad.crew[0];
  Object.assign(g, { act: "strike", dash: { x: 0, z: 1, hit: false }, z: -3 });
  tick({ roll: 0.1 });
  assert.equal(g.dash, null);
  assert.equal(g.z, -3);
  block();
  for (let i = 0; i < 36; i++) tick();
  assert.equal(combat.invisible, false);
  assert.equal(g.aggro, false);
  assert.equal(combat.target, null);
});

test("new arrivals and live missiles cannot hit a hidden courier, and attacking breaks cover", () => {
  for (const action of [
    { hit: 0.3 },
    { lunge: 0.2 },
    { attack: "slam", swing: 1 },
  ]) {
    const { combat, squad, p, tick } = encounter();
    tick({ roll: 0.4 });
    squad.spawn(["slinger", "guard"], null, p);
    combat.shots.push({ ...p, from: squad.crew[0], vx: 1, vz: 0, age: 0 });
    combat.bombs.push({ ...p, r: 2, t: 0.99 });
    tick();
    assert.ok(squad.crew.slice(0, 2).every((g) => g.act === "confused"));
    assert.equal(combat.shots.length, 1);
    assert.ok(!combat.take().some((e) => e.type === "ouch"));
    tick(action);
    assert.equal(combat.invisible, false);
  }
});
