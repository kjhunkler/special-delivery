import { goods, makers, bagSize, cartSize } from "./goods.js";
import { cast } from "./folk/cast.js";

// The shafts keep the courier further away when hauling.
// Only a few residents want something at any one time.
export const offers = 4;
const away = ({ x, z }) => x < -42 || Math.abs(z) > 42;
const reach = 2.95,
  haulReach = 4.2,
  cartReach = 5.4;
const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const homes = new Map(
  cast.map(({ name, route }) => [name, { x: route[0][0], z: route[0][1] }]),
);

export function reward({ good, from, to, count = 1 }) {
  const trip = apart(homes.get(from), homes.get(to));
  return count * (goods[good].value + Math.floor(trip / 12));
}

// Most residents go about their day. A few at a time work on an order and
// hold on to it until the courier collects it. Then the turn passes to
// someone else, so there is always another delivery. Every third batch of a
// bulk good needs the handcart.
export function makeOrders({ random = Math.random } = {}) {
  let coins = 0,
    delivered = 0,
    serial = 0,
    small = 0,
    load = null,
    tracked = null,
    target = null,
    turns = 0,
    lull = 0;
  const bag = [];
  const jobs = new Map();
  Object.entries(makers).forEach(([name, good], i) => {
    if (!homes.has(name)) return;
    const job = {
      name,
      good,
      batch: i,
      rest: 0,
      work: 0,
      last: 0,
      turn: 0,
      active: false,
    };
    jobs.set(name, job);
  });
  // Two parcels stand ready on the first day, close to the start.
  for (const name of ["Brioche", "Marigold"]) finish(jobs.get(name));

  const taken = () =>
    [...jobs.values()].filter((j) => j.ready || j.active).length;
  // Pass the turn to someone who hasn't had one lately. Keep the wilds to
  // one order at a time, and out of it until the courier knows the job.
  function appoint() {
    const waiting = [...jobs.values()].filter((j) => {
      if (j.ready || j.active || j.rest > 0) return false;
      if (!away(homes.get(j.name))) return true;
      return (
        delivered >= 8 &&
        ![...jobs.values()].some(
          (o) => (o.ready || o.active) && away(homes.get(o.name)),
        )
      );
    });
    waiting.sort((a, b) => a.turn - b.turn);
    const job = waiting[Math.floor(random() * Math.min(6, waiting.length))];
    if (!job) return;
    job.active = true;
    job.turn = ++turns;
  }

  function finish(job) {
    const { to, bulk } = goods[job.good];
    const big = bulk.length > 0 && job.batch % 3 === 2;
    const known = (big ? bulk : to).filter(
      (n) => homes.has(n) && n !== job.name,
    );
    job.batch++;
    job.work = 0;
    job.active = false;
    job.ready = {
      id: ++serial,
      good: job.good,
      from: job.name,
      to: known[Math.floor(job.batch / (big ? 3 : 1)) % known.length],
      count: big ? cartSize : 1,
    };
  }
  function collect(order) {
    const job = jobs.get(order.from);
    job.ready = null;
    job.last = delivered;
    job.rest = 30;
    lull = Math.max(lull, 5);
  }

  const waitingFor = (name) =>
    load?.to === name ? load : bag.find((o) => o.to === name);

  // `places` holds where people currently are, not where they work.
  function interaction(p, places, cart, reserved = 0) {
    const near = (name, limit = reach) => {
      const r = places(name);
      return r && apart(p, r) < limit && r;
    };
    const beside = (r) => apart(cart, r) < cartReach;
    if (load) {
      const r = near(load.to, haulReach);
      if (r && beside(r)) return { mode: "unload", order: load };
    }
    for (const order of bag) if (near(order.to)) return { mode: "hand", order };
    let closest = null,
      best = haulReach;
    for (const { ready, name } of jobs.values()) {
      const r = ready && near(name, ready.count > 1 ? haulReach : reach);
      if (!r || apart(p, r) >= best) continue;
      const big = ready.count > 1;
      if (big ? load || !beside(r) : bag.length + reserved >= bagSize) continue;
      best = apart(p, r);
      closest = { mode: big ? "load" : "collect", order: ready };
    }
    return closest;
  }

  // Makers seem closer the longer it is since the last visit. Otherwise
  // the guide would circle the market and never lead out to the farms.
  const cost = (p, o, key) =>
    apart(p, homes.get(o[key])) -
    (key === "from" ? 4 * Math.min(25, delivered - jobs.get(o.from).last) : 0) +
    // The forest, mountains and marsh can wait until the courier knows the job.
    (away(homes.get(o[key])) && delivered < 8 ? 90 : 0);
  function choose(p, cart, reserved) {
    if (tracked) {
      const order = [load, ...bag].find((o) => o?.id === tracked);
      if (order && (order !== load || cart.held)) return { order, to: true };
    }
    if (load && cart.held) return { order: load, to: true };
    const nearest = (list, key) =>
      list.reduce(
        (a, b) => (!a || cost(p, b, key) < cost(p, a, key) ? b : a),
        null,
      );
    if (bag.length) return { order: nearest(bag, "to"), to: true };
    if (load) return { cart: true };
    const ready = [...jobs.values()].map((j) => j.ready).filter(Boolean);
    const big = nearest(
      ready.filter((o) => o.count > 1),
      "from",
    );
    if (big && cart.held) return { order: big, to: false };
    if (big && small >= 3) return { cart: true };
    const next =
      reserved < bagSize &&
      nearest(
        ready.filter((o) => o.count === 1),
        "from",
      );
    return next ? { order: next, to: false } : big ? { cart: true } : null;
  }

  // Give up on an order. Nobody minds, and nothing is paid.
  function cancel(id) {
    const i = bag.findIndex((o) => o.id === id);
    let order = null;
    if (load?.id === id) {
      order = load;
      load = null;
    } else if (i >= 0) [order] = bag.splice(i, 1);
    if (!order) return null;
    if (tracked === id) tracked = null;
    target = null;
    return order;
  }

  return {
    bag,
    jobs,
    cancel,
    get coins() {
      return coins;
    },
    get delivered() {
      return delivered;
    },
    get load() {
      return load;
    },
    get tracked() {
      return tracked;
    },
    interaction,
    track(id) {
      tracked = id;
      target = null;
    },
    earn(n) {
      coins += n;
    },
    // Repeated or stale presses can't collect twice or be paid twice.
    exchange(mode, p, places, cart, reserved) {
      const found = interaction(p, places, cart, reserved);
      if (!found || found.mode !== mode) return null;
      const { order } = found;
      let paid = 0;
      if (mode === "collect" || mode === "load") {
        collect(order);
        if (mode === "load") load = order;
        else bag.push(order);
      } else {
        if (mode === "unload") {
          load = null;
          small = 0;
        } else {
          bag.splice(bag.indexOf(order), 1);
          small++;
        }
        if (tracked === order.id) tracked = null;
        paid = reward(order);
        coins += paid;
        delivered++;
      }
      target = null;
      return { mode, order, paid };
    },
    // Work only gets done while the resident is standing at their station.
    advance(dt, present = () => true) {
      const finished = [];
      lull -= dt;
      if (lull <= 0 && taken() < offers) {
        appoint();
        lull = 4 + random() * 5;
      }
      for (const job of jobs.values()) {
        job.rest = Math.max(0, job.rest - dt);
        if (!job.active || !present(job.name)) continue;
        job.work += dt / (11 + (job.batch % 3) * 3);
        if (job.work < 1) continue;
        finish(job);
        finished.push(job.name);
      }
      return finished;
    },
    duty(name) {
      const job = jobs.get(name);
      if (job?.active) return "work";
      return job?.ready || waitingFor(name) ? "wait" : null;
    },
    badge(name) {
      const due = waitingFor(name);
      if (due) return { good: due.good, mode: "want" };
      const ready = jobs.get(name)?.ready;
      return (
        ready && { good: ready.good, mode: ready.count > 1 ? "load" : "ready" }
      );
    },
    // Hold on to a suggestion while it stays useful, so that the footprints
    // don't flip between two neighbours.
    goal(p, cart, reserved = 0) {
      const next = choose(p, cart, reserved);
      const key = !next
        ? ""
        : next.cart
          ? "cart"
          : (next.to ? "to" : "from") + (next.to && next.order === load);
      const { order } = target ?? {};
      const valid =
        order &&
        (target.to
          ? order === load || bag.includes(order)
          : jobs.get(order.from).ready === order);
      if (target?.key === key && valid && !tracked && next.order) {
        const at = (t) => cost(p, t.order, t.to ? "to" : "from");
        if (at(next) + 9 > at(target)) return target;
      }
      target = next && { ...next, key };
      return target;
    },
    snapshot() {
      const ready = [...jobs.values()].map((j) => j.ready).filter(Boolean);
      return { coins, delivered, small, bag, load, ready, tracked };
    },
    restore(saved) {
      if (!saved || typeof saved !== "object") return;
      const whole = (n) => (Number.isSafeInteger(n) && n >= 0 ? n : 0);
      const seen = new Set();
      const valid = (o, count) => {
        if (
          !o ||
          makers[o.from] !== o.good ||
          !jobs.has(o.from) ||
          !homes.has(o.to) ||
          o.to === o.from ||
          o.count !== count ||
          !whole(o.id) ||
          seen.has(o.id)
        )
          return null;
        seen.add(o.id);
        serial = Math.max(serial, o.id);
        const { id, good, from, to } = o;
        return { id, good, from, to, count };
      };
      const list = (v) => (Array.isArray(v) ? v : []);
      coins = whole(saved.coins);
      delivered = whole(saved.delivered);
      small = whole(saved.small);
      bag.length = 0;
      for (const o of list(saved.bag)) {
        const order = bag.length < bagSize && valid(o, 1);
        if (order) bag.push(order);
      }
      load = valid(saved.load, cartSize);
      for (const job of jobs.values()) {
        job.ready = null;
        job.active = false;
        job.batch += delivered;
      }
      for (const o of list(saved.ready)) {
        // Older saves had something waiting at nearly every door.
        if (taken() >= offers) break;
        const order = valid(o, o?.count === cartSize ? cartSize : 1);
        if (order) jobs.get(order.from).ready = order;
      }
      tracked = whole(saved.tracked) || null;
      target = null;
    },
  };
}
