import test from "node:test";
import assert from "node:assert/strict";
import { makeCart } from "../src/cart.js";
import { makeMail } from "../src/reach/mail.js";
import { gate, roads, people } from "../src/reach/map.js";
import { clearVillage } from "../src/village/layout.js";
test("All twelve road centerlines admit a full cart", () => {
  assert.equal(roads.length, 12);
  for (const [a, b] of roads)
    for (let i = 0; i <= 300; i++) {
      const p = {
        x: a.x + ((b.x - a.x) * i) / 300,
        z: a.z + ((b.z - a.z) * i) / 300,
      };
      const before = { ...p };
      clearVillage(p, 1.04);
      assert.deepEqual(p, before);
    }
});
test("Deliveries rotate, survive a reload and award a permanent road upgrade", () => {
  const cart = makeCart(),
    p = { ...gate, y: 0 },
    home = { x: cart.x, z: cart.z, yaw: cart.yaw };
  let m = makeMail(cart, p);
  m.enter();
  const pace = m.pace;
  const go = (q) => {
    p.x = q.x;
    p.z = q.z;
    return m.guide();
  };
  for (let i = 0; i < 14; i++) {
    const source = people[i];
    assert.ok(go(source).near);
    m.use();
    const { recipient, reward } = m.job;
    assert.notEqual(recipient.town.id, source.town.id);
    if (source.bulk) {
      assert.equal(m.load.count, 6);
      assert.equal(go(recipient).near, false);
      const saved = m.snapshot();
      m.leave();
      assert.equal(cart.x, home.x);
      assert.equal(cart.z, home.z);
      assert.equal(cart.yaw, home.yaw);
      m = makeMail(cart, p);
      m.restore(saved);
      m.enter();
      assert.equal(m.job.recipient, recipient);
      go(cart);
      cart.pickup(p, 0);
      cart.advance(p, 0.4, 0, 0);
    }
    assert.ok(go(recipient).near);
    assert.equal(m.use(), reward);
    assert.equal(m.use(), undefined);
    assert.equal(cart.held, false);
    assert.equal(m.job, undefined);
  }
  assert.equal(m.done, 14);
  assert.equal(m.stamps, 127);
  go(gate);
  assert.equal(m.pace, pace * 1.25);
});

import { keeps, makeKeeps } from "../src/reach/keeps.js";
import { makeCombat } from "../src/combat/combat.js";
test("Six keeps send real waves and kings, pay once, and reset away from the player", () => {
  const gear = new Set(["staff", "sword", "ring", "boots"]);
  const combat = makeCombat({
    gear,
    clear: clearVillage,
    blocked: () => false,
  });
  const army = combat.reserveTrial(15),
    p = { ...gate, y: 0 },
    cart = makeCart(),
    coins = [];
  const forts = makeKeeps(
    army,
    p,
    { play() {} },
    (n) => coins.push(n),
    () => {},
  );
  const tick = () => forts.update(0.05);
  let swing = 0;
  const live = () => army.crew.filter((g) => g.act !== "gone");
  function beat() {
    for (const g of live()) {
      p.x = g.x;
      p.z = g.z;
      for (let i = 0; i < 25 && g.health > 0; i++)
        combat.advance(
          0.001,
          p,
          { swing: ++swing, attack: "slam", facing: 0 },
          cart,
        );
      assert.ok(g.health <= 0);
    }
    for (let j = 0; j < 19; j++)
      combat.advance(0.05, p, { swing, facing: 0 }, cart);
    assert.equal(live().length, 0);
  }
  for (const k of keeps) {
    p.x = k.x;
    p.z = k.z;
    tick();
    assert.equal(live().length, 8 + k.id);
    assert.ok(live().every((g) => g.breed === "bone"));
    combat.advance(0.05, p, { swing, roll: true, facing: 0 }, cart);
    assert.ok(live().every((g) => g.act === "confused" && !g.aggro));
    beat();
    tick();
    assert.ok(live()[0].boss);
    beat();
    tick();
    assert.ok(forts.resting(k));
    assert.equal(tick(), undefined);
  }
  assert.equal(forts.seals, 63);
  assert.deepEqual(coins, [125, 150, 175, 200, 225, 750]);
  forts.restore(JSON.parse(JSON.stringify(forts.snapshot())));
  forts.update(100);
  assert.equal(tick(), undefined);
  Object.assign(p, gate);
  forts.update(91);
  p.x = keeps[5].x;
  p.z = keeps[5].z;
  tick();
  beat();
  tick();
  beat();
  tick();
  assert.equal(coins.at(-1), 250);
});
test("A map selection beside a merchant takes priority over the next job", () => {
  const p = { ...people[0] },
    m = makeMail(makeCart(), p);
  m.enter();
  assert.ok(m.guide().near);
  m.pin = keeps[0];
  assert.equal(m.guide().target, keeps[0]);
  assert.ok(!m.guide().near);
});
