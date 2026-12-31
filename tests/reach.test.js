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
