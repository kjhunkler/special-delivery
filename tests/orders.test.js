import { test } from "node:test";
import assert from "node:assert/strict";
import { makeOrders, homes, reward, offers } from "../src/orders.js";
import { goods, makers, bagSize, cartSize } from "../src/goods.js";
import { makeRoute } from "../src/route.js";
import { makeCart } from "../src/cart.js";
import { makeRoutines, atPost } from "../src/folk/routines.js";
import { clearVillage } from "../src/village/layout.js";
import { stations as marsh } from "../src/swamp/trails.js";

const at = (name) => homes.get(name);
const far = { x: 500, z: 500 };
// Let the residents work until every place on the board is taken.
const stocked = (accept = () => true) => {
  for (let n = 0; n < 60; n++) {
    const orders = makeOrders();
    for (let i = 0; i < 400; i++) orders.advance(0.5);
    if (accept(orders)) return orders;
  }
  throw Error("no such board");
};
const big = (orders) =>
  [...orders.jobs.values()].find((j) => j.ready?.count > 1)?.ready;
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
  const orders = stocked((o) => singles(o).length > bagSize);
  const ready = singles(orders);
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
  const wheat = orders.jobs.get("Barley");
  wheat.batch = 2;
  for (let i = 0; !big(orders) && i < 60; i++) {
    wheat.active = true;
    orders.advance(1);
  }
  const load = big(orders);
  assert.equal(load.count, cartSize);
  assert.ok(!orders.exchange("load", at(load.from), at, far));
  assert.ok(orders.exchange("load", at(load.from), at, at(load.from)));
  assert.equal(orders.load, load);
  assert.equal(orders.bag.length, 0);
  assert.ok(!orders.exchange("unload", at(load.to), at, far));
  const deal = orders.exchange("unload", at(load.to), at, at(load.to));
  assert.equal(deal.paid, reward(load));
  assert.ok(deal.paid >= cartSize * goods[load.good].value);
  assert.equal(orders.load, null);
  assert.ok(!orders.exchange("unload", at(load.to), at, at(load.to)));
});

test("choosing offers then following the guide keeps earning coins, with cartloads along the way", () => {
  const orders = makeOrders();
  const cart = { x: 0, z: 0, held: false };
  let hauls = 0;
  const kinds = new Set();
  for (let i = 0; i < 900; i++) {
    orders.advance(4);
    const p = { x: 0, z: 0 };
    const goal = orders.goal(p, cart);
    if (!goal) {
      assert.ok(!orders.load && !orders.bag.length);
      const offer = [...orders.jobs.values()].find((j) => j.ready)?.ready;
      if (!offer) continue;
      const atMaker = at(offer.from);
      assert.ok(
        orders.exchange(
          offer.count > 1 ? "load" : "collect",
          atMaker,
          at,
          atMaker,
        ),
      );
      continue;
    }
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

test("only a few residents have an order at once and the turn passes around", () => {
  const orders = makeOrders();
  const makersSeen = new Set();
  let most = 0;
  for (let i = 0; i < 6000; i++) {
    orders.advance(0.5);
    const busy = [...orders.jobs.values()].filter((j) => j.ready || j.active);
    most = Math.max(most, busy.length);
    for (const j of busy) {
      makersSeen.add(j.name);
      assert.ok(
        homes.get(j.name).x > -42 && Math.abs(homes.get(j.name).z) < 42,
      );
    }
    const [next] = singles(orders);
    if (next && i % 40 === 0) {
      orders.exchange("collect", at(next.from), at, far);
      orders.cancel(next.id);
    }
  }
  assert.equal(most, offers);
  assert.ok(makersSeen.size > 9, String(makersSeen.size));
  const idle = [...homes.keys()].filter((n) => !orders.badge(n));
  assert.ok(idle.length >= homes.size - offers);
});

test("the three marsh makers share the distant turn and their parcels survive reload", () => {
  const orders = makeOrders({ random: () => 0 });
  const seen = new Set();
  const distant = ({ name }) => at(name).x < -42 || Math.abs(at(name).z) > 42;
  for (let i = 0; i < 500 && seen.size < 3; i++) {
    orders.advance(4);
    const busy = [...orders.jobs.values()].filter((j) => j.ready || j.active);
    assert.ok(busy.filter(distant).length <= (orders.delivered >= 8 ? 1 : 0));
    for (const job of busy) {
      if (!job.ready) continue;
      const order = job.ready;
      const [take, give] =
        order.count === 1 ? ["collect", "hand"] : ["load", "unload"];
      assert.ok(orders.exchange(take, at(order.from), at, at(order.from)));
      if (Object.hasOwn(marsh, job.name)) {
        const restored = makeOrders();
        restored.restore(JSON.parse(JSON.stringify(orders.snapshot())));
        const receipt = restored.exchange(give, at(order.to), at, at(order.to));
        assert.equal(receipt.paid, reward(order));
        assert.equal(
          restored.exchange(give, at(order.to), at, at(order.to)),
          null,
        );
        seen.add(order.from);
      }
      assert.ok(orders.exchange(give, at(order.to), at, at(order.to)));
    }
  }
  assert.deepEqual(seen, new Set(Object.keys(marsh)));
});

test("a parcel or a cartload can be cancelled once, without pay, making room", () => {
  const orders = stocked((o) => singles(o).length > 1);
  const [first, second] = singles(orders);
  orders.exchange("collect", at(first.from), at, far);
  orders.exchange("collect", at(second.from), at, far);
  orders.track(first.id);
  assert.equal(orders.cancel(first.id), first);
  assert.equal(orders.cancel(first.id), null);
  assert.deepEqual(orders.bag, [second]);
  assert.equal(orders.tracked, null);
  assert.equal(orders.coins, 0);
  assert.equal(orders.badge(first.to)?.mode === "want", second.to === first.to);
  orders.restore({
    load: { id: 9, good: "wheat", from: "Barley", to: "Hazel", count: 6 },
  });
  assert.ok(orders.load);
  assert.ok(orders.cancel(9));
  assert.equal(orders.load, null);
});

test("offers never restart guidance after the final handoff, cancellation or reload", () => {
  const orders = makeOrders();
  const cart = { ...far, held: false };
  const guide = () => orders.goal(at("Quill"), cart);
  assert.equal(guide(), null);
  for (const order of singles(orders)) {
    assert.ok(orders.exchange("collect", at(order.from), at, cart));
    assert.equal(guide().order, order);
    if (!orders.delivered)
      assert.ok(orders.exchange("hand", at(order.to), at, cart));
    else assert.ok(orders.cancel(order.id));
    assert.equal(guide(), null);
  }
  for (let i = 0; i < 100; i++) orders.advance(1);
  const copy = makeOrders();
  copy.restore(orders.snapshot());
  assert.ok([...copy.jobs.values()].some((j) => j.ready));
  assert.equal(copy.goal(at("Quill"), { held: true }), null);
});
