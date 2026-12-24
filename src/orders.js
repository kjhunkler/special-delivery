import { goods, makers, bagSize, cartSize } from "./goods.js";
import { cast } from "./folk/cast.js";

// The shafts keep the courier further away when hauling.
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

// Residents rest, work, then hold on to what they made until the courier
// collects it. Collecting starts the next round, so there is always another
// delivery. Every third batch of a bulk good needs the handcart.
export function makeOrders() {
  let coins = 0,
    delivered = 0,
    serial = 0,
    small = 0,
    load = null,
    tracked = null,
    target = null;
  const bag = [];
  const jobs = new Map();
  Object.entries(makers).forEach(([name, good], i) => {
    if (!homes.has(name)) return;
    const job = { name, good, batch: i, rest: 2 + (i % 5), work: 0, last: 0 };
    jobs.set(name, job);
    if (i % 4 !== 3) finish(job);
  });

  function finish(job) {
    const { to, bulk } = goods[job.good];
    const big = bulk.length > 0 && job.batch % 3 === 2;
    const known = (big ? bulk : to).filter(
      (n) => homes.has(n) && n !== job.name,
    );
    job.batch++;
    job.work = 0;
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
    job.rest = 7 + (job.batch % 4) * 2;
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
    // The goblin woods can wait until the courier knows the job.
    (homes.get(o[key]).x < -42 && delivered < 8 ? 90 : 0);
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

  return {
    bag,
    jobs,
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
      for (const job of jobs.values()) {
        if (job.ready) continue;
        if (job.rest > 0) {
          job.rest -= dt;
          continue;
        }
        if (!present(job.name)) continue;
        job.work += dt / (11 + (job.batch % 3) * 3);
        if (job.work < 1) continue;
        finish(job);
        finished.push(job.name);
      }
      return finished;
    },
    duty(name) {
      const job = jobs.get(name);
      if (job && !job.ready && job.rest <= 0) return "work";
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
        job.batch += delivered;
      }
      for (const o of list(saved.ready)) {
        const order = valid(o, o?.count === cartSize ? cartSize : 1);
        if (order) jobs.get(order.from).ready = order;
      }
      tracked = whole(saved.tracked) || null;
      target = null;
    },
  };
}
