import { test } from "node:test";
import assert from "node:assert/strict";
import { makeOrders, homes, reward } from "../src/orders.js";
import { goods, makers, bagSize, cartSize } from "../src/goods.js";
import { makeRoute } from "../src/route.js";
import { makeCart } from "../src/cart.js";
import { makeRoutines, atPost } from "../src/folk/routines.js";
import { clearVillage } from "../src/village/layout.js";

const at = (name) => homes.get(name);
const far = { x: 500, z: 500 };
const singles = (orders) =>
  [...orders.jobs.values()].map((j) => j.ready).filter((o) => o?.count === 1);

test("every good has a maker and known recipients", () => {
  for (const [name, good] of Object.entries(makers)) {
    assert.ok(homes.has(name), name);
    assert.ok(goods[good], good);
  }
  for (const [id, { to, bulk }] of Object.entries(goods)) {
    assert.ok(Object.values(makers).includes(id), id);
    for (const name of [...to, ...bulk]) assert.ok(homes.has(name), name);
  }
});

test("the satchel holds three, counting the seed pouch, and each parcel pays once", () => {
  const orders = makeOrders();
  const ready = singles(orders);
  assert.ok(ready.length > bagSize);
  for (const o of ready.slice(0, 2))
    assert.ok(orders.exchange("collect", at(o.from), at, far));
  const third = ready[2];
  assert.ok(!orders.exchange("collect", at(third.from), at, far, 1));
  assert.ok(orders.exchange("collect", at(third.from), at, far));
  assert.equal(orders.bag.length, bagSize);
  const extra = ready[3];
  assert.ok(!orders.exchange("collect", at(extra.from), at, far));
  assert.equal(orders.jobs.get(extra.from).ready, extra);

  const order = orders.bag[0];
  assert.ok(!orders.exchange("hand", far, at, far));
  const before = orders.coins;
  const deal = orders.exchange("hand", at(order.to), at, far);
  assert.equal(orders.coins, before + deal.paid);
  assert.ok(deal.paid > 0 && !orders.bag.includes(deal.order));
  assert.equal(orders.bag.length, 2);
});

test("a cartload needs the empty cart beside its maker and pays for all six", () => {
  const orders = makeOrders();
  const big = [...orders.jobs.values()].find((j) => j.ready?.count > 1).ready;
  assert.equal(big.count, cartSize);
  assert.ok(!orders.exchange("load", at(big.from), at, far));
  assert.ok(orders.exchange("load", at(big.from), at, at(big.from)));
  assert.equal(orders.load, big);
  assert.equal(orders.bag.length, 0);
  assert.ok(!orders.exchange("unload", at(big.to), at, far));
  const deal = orders.exchange("unload", at(big.to), at, at(big.to));
  assert.equal(deal.paid, reward(big));
  assert.ok(deal.paid >= cartSize * goods[big.good].value);
  assert.equal(orders.load, null);
  assert.ok(!orders.exchange("unload", at(big.to), at, at(big.to)));
});

test("following the guide keeps earning coins, with cartloads along the way", () => {
  const orders = makeOrders();
  const cart = { x: 0, z: 0, held: false };
  let hauls = 0;
  const kinds = new Set();
  for (let i = 0; i < 900; i++) {
    orders.advance(4);
    const p = { x: 0, z: 0 };
    const goal = orders.goal(p, cart);
    if (!goal) continue;
    if (goal.cart) {
      cart.held = true;
      continue;
    }
    const { order, to } = goal;
    Object.assign(p, at(to ? order.to : order.from));
    if (order.count > 1) Object.assign(cart, p);
    const found = orders.interaction(p, at, cart);
    assert.ok(found, JSON.stringify(goal));
    const deal = orders.exchange(found.mode, p, at, cart);
    if (deal.mode === "unload") {
      hauls++;
      cart.held = false;
    }
    if (deal.paid) kinds.add(deal.order.good);
  }
  assert.ok(orders.delivered > 300, String(orders.delivered));
  assert.ok(hauls > 20, String(hauls));
  assert.ok(kinds.size > 10, [...kinds].join());
});

test("saved orders resume and damaged saves are ignored", () => {
  const orders = makeOrders();
  const [first] = singles(orders);
  orders.exchange("collect", at(first.from), at, far);
  orders.track(first.id);
  orders.earn(25);
  const saved = JSON.parse(JSON.stringify(orders.snapshot()));
  const copy = makeOrders();
  copy.restore(saved);
  assert.deepEqual(JSON.parse(JSON.stringify(copy.snapshot())), saved);

  const bad = makeOrders();
  bad.restore(undefined);
  bad.restore({
    coins: -4,
    bag: [first, first, null, { ...first, id: 90, to: "Nobody" }],
    load: { ...first, id: 91 },
    ready: "no",
  });
  assert.equal(bad.coins, 0);
  assert.equal(bad.bag.length, 1);
  assert.equal(bad.load, null);
  for (let i = 0; i < 40; i++) bad.advance(2);
  assert.ok(singles(bad).length > 0);
});

test("residents walk back to their post for a job, work there and stroll again after", () => {
  const { residents, advance } = makeRoutines();
  const cart = makeCart(),
    player = { x: 0, y: 0, z: 41 };
  const walkers = residents.filter((r) => r.person.route.length > 1);
  for (let i = 0; i < 400; i++) advance(0.05, player, {}, cart);
  for (const r of walkers) r.duty = "work";
  for (let i = 0; i < 3000; i++) advance(0.05, player, {}, cart);
  for (const r of walkers) {
    assert.ok(atPost(r), r.person.name);
    assert.equal(r.gesture, "work", r.person.name);
    r.duty = null;
  }
  for (let i = 0; i < 700; i++) advance(0.05, player, {}, cart);
  assert.ok(walkers.some((r) => !atPost(r)));
});

test("the cart can follow the guide to every resident who sends or receives a cartload", () => {
  const people = new Set();
  for (const [name, good] of Object.entries(makers))
    if (goods[good].bulk.length) {
      people.add(name);
      for (const to of goods[good].bulk) people.add(to);
    }
  for (const name of people) {
    const goal = at(name),
      route = makeRoute(goal, true),
      p = { x: 0, z: -4 };
    for (let i = 0; i < 1600; i++) {
      const d = Math.hypot(goal.x - p.x, goal.z - p.z);
      if (d < 2.2) break;
      const aim = route(p),
        n = Math.hypot(aim.x - p.x, aim.z - p.z) || 1;
      p.x += (0.12 * (aim.x - p.x)) / n;
      p.z += (0.12 * (aim.z - p.z)) / n;
      clearVillage(p, 1.04);
    }
    assert.ok(
      Math.hypot(goal.x - p.x, goal.z - p.z) < 2.9,
      name + " " + JSON.stringify(p),
    );
  }
});
