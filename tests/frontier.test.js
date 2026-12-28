import test from "node:test";
import assert from "node:assert/strict";
import { Scene } from "three";
import { makeCombat } from "../src/combat/combat.js";
import { makeExpedition } from "../src/frontier/expedition.js";
import { gates, trial, pads, center } from "../src/frontier/map.js";
import { clearVillage } from "../src/village/layout.js";
import { makeCart } from "../src/cart.js";
import { doorAt, streetStep } from "../src/village/doors.js";

test("All four roads lead to a playable puzzle, 18 enemies, a boss, a one-time drop and a safe return", (t) => {
  const document = globalThis.document;
  t.after(() => (globalThis.document = document));
  const panel = { style: {} };
  globalThis.document = { createElement: () => panel, body: { append() {} } };
  const gear = new Set(),
    combat = makeCombat({ gear, clear: clearVillage, blocked: () => false });
  const cart = makeCart(),
    scene = new Scene();
  let saves = 0;
  const trips = makeExpedition(
    scene,
    combat,
    gear,
    { play() {} },
    () => saves++,
  );
  const p = { x: center, y: 0, z: 0 };
  const tick = (seconds = 0.05) => trips.update(seconds, p, 1);
  const squad = () =>
    combat.goblins.filter((g) => g.x > 450 && g.act !== "gone");
  for (const g of gates) {
    const enter = () => {
      for (let i = 0; i <= 33; i++) {
        Object.assign(p, {
          x: g.x + (g.sin * i) / 4,
          z: g.z + (g.cos * i) / 4,
        });
        clearVillage(p);
        const dest = trips.travel(p, cart);
        if (dest) {
          Object.assign(p, dest);
          break;
        }
      }
      assert.equal(trips.gate, g);
      tick();
    };
    const leave = () => {
      const dest = trips.travel({ x: center, z: 14, y: 0 }, cart);
      assert.equal(dest.x, g.x);
      assert.equal(dest.z, g.z);
      assert.equal(trips.travel(dest, cart), undefined);
    };
    for (const replay of [false, true]) {
      enter();
      const step = (i) => {
        p.x = center + pads[i][0];
        p.z = pads[i][1];
        tick();
      };
      step((g.sequence[0] + 1) % 3);
      assert.equal(squad().length, 0);
      g.sequence.forEach(step);
      for (let wave = 1; wave <= 4; wave++) {
        tick(2);
        const foes = squad();
        assert.equal(foes.length, wave === 4 ? 1 : 6);
        if (wave < 4) assert.match(panel.innerHTML, new RegExp(wave + " / 3"));
        else assert.ok(foes[0].boss);
        // Land real heavy blows; advance the fall animation before the next wave.
        let swing = wave * 1000;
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
        assert.equal(squad().length, 0);
      }
      tick();
      tick(1);
      tick();
      assert.ok(gear.has(g.key));
      assert.match(panel.innerHTML, /✓/);
      const falls = combat.take().filter((e) => e.type === "fall");
      assert.equal(falls.length, 19);
      assert.ok(falls.every((e) => (replay ? e.coins === 0 : e.coins > 0)));
      leave();
    }
  }
  assert.equal(saves, 4);
});
test("Wrong pad resets progress and standing still never repeats a step", () => {
  for (const g of gates) {
    const run = trial(g);
    const touch = (i) =>
      run.touch({ x: center + pads[i][0], z: pads[i][1], y: 0 });
    touch(g.sequence[0]);
    touch(g.sequence[0]);
    assert.equal(run.step, 1);
    touch(g.sequence[2]);
    assert.equal(run.step, 0);
  }
});
test("Echo Grotto opens from clear ground at the pool and exits outside the trigger", () => {
  const p = { x: 29.8, z: 69.1, y: 0 };
  clearVillage(p);
  const d = doorAt(p, true);
  assert.equal(d.id, "grotto");
  assert.equal(doorAt(streetStep(d)), undefined);
});
