import test from "node:test";
import assert from "node:assert/strict";
import { Scene } from "three";
import { makeCombat } from "../src/combat/combat.js";
import { clearVillage } from "../src/village/layout.js";
import { makeCart } from "../src/cart.js";
import { makeJourney, castlePad } from "../src/voyage/route.js";
import { makeVoyage } from "../src/voyage/journey.js";
const relics = ["boots", "sword", "staff", "ring"];
test("Each relic is required to depart or restore the voyage", () => {
  for (const missing of relics) {
    const j = makeJourney(new Set(relics.filter((k) => k !== missing)));
    j.restore({ stage: 12, index: 3, away: true });
    assert.equal(j.enter(), false);
    assert.equal(j.away, false);
    assert.equal(j.stage, 0);
  }
});
test("Royal delivery through both sea passages and five sieges unlocks a two-way portal", (t) => {
  const old = globalThis.document;
  t.after(() => (globalThis.document = old));
  globalThis.document = {
    createElement: () => ({
      children: [{ style: {} }, {}, {}],
      setAttribute() {},
    }),
    body: { append() {} },
  };
  const gear = new Set(relics),
    combat = makeCombat({ gear, clear: clearVillage, blocked: () => false }),
    cart = makeCart(),
    p = { x: 0, y: 0, z: 0 },
    paid = [],
    castle = { door: { id: "castle" }, scene: new Scene() };
  let returns = 0,
    swing = 0,
    total = 0,
    buoys = 0;
  const v = makeVoyage(
    new Scene(),
    combat,
    gear,
    p,
    { play() {} },
    () => {},
    (amount) => paid.push(amount),
    (dest, c) => {
      if (dest) Object.assign(p, dest);
      else {
        assert.equal(c.id, "castle");
        returns++;
      }
    },
    () => {},
  );
  const j = v.journey;
  const tick = (dt = 0.05) =>
    v.update(
      dt,
      0,
      v.away ? p : castlePad,
      v.away ? null : castle,
      !v.away,
      null,
      0,
      Math.PI,
    );
  tick();
  v.use();
  assert.ok(v.away);
  for (let steps = 0; !j.built; steps++) {
    assert.ok(steps < 80, j.task.label);
    const saved = j.snapshot(),
      copy = makeJourney(gear);
    copy.restore(saved);
    assert.deepEqual(copy.snapshot(), saved);
    Object.assign(p, j.goal);
    clearVillage(p);
    assert.equal(p.x, j.goal.x);
    assert.equal(p.z, j.goal.z);
    if (j.task.kind === "buoy") buoys++;
    if (j.task.kind === "battle") {
      const waves = j.chapter.waves;
      for (let wave = 1; wave <= waves + 1; wave++) {
        tick(2);
        const foes = combat.goblins.filter(
          (g) => g.x >= 700 && g.act !== "gone",
        );
        assert.equal(foes.length, wave > waves ? 1 : 10 + wave);
        total += foes.length;
        for (const foe of foes) {
          p.x = foe.x;
          p.z = foe.z;
          for (let i = 0; i < 20 && foe.health > 0; i++)
            combat.advance(
              0.001,
              p,
              { attack: "slam", swing: ++swing, facing: 0 },
              cart,
            );
          assert.ok(foe.health <= 0);
        }
        for (let i = 0; i < 18; i++)
          combat.advance(0.05, p, { swing, facing: 0 }, cart);
        combat.take();
      }
    }
    tick();
    if (v.near) v.use();
    assert.notDeepEqual(j.snapshot(), saved, j.task.label);
  }
  assert.equal(total, 271);
  assert.equal(buoys, 14);
  for (let i = 0; i < 2; i++) {
    Object.assign(p, j.goal);
    tick();
    v.use();
    assert.equal(v.away, false);
    tick();
    v.use();
    assert.equal(v.away, true);
    assert.ok(j.built);
  }
  assert.equal(returns, 2);
  assert.deepEqual(paid, [...Array(12).fill(25), 250]);
});
