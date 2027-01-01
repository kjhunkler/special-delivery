import { kinds, families, huntable } from "./combat/foes.js";
import { homes } from "./orders.js";

// Who asks for help against which foes. A family name counts every kind.
const givers = {
  Flint: [
    ["slinger", 3],
    ["goblin", 5],
  ],
  Moss: [
    ["scrapper", 3],
    ["guard", 2],
  ],
  Rowan: [
    ["bomber", 2],
    ["brute", 1],
    ["slinger", 4],
  ],
  Tor: [
    ["roller", 3],
    ["hurler", 2],
  ],
  Garnet: [
    ["crystal", 1],
    ["golem", 5],
  ],
  Edel: [
    ["roller", 4],
    ["colossus", 1],
  ],
};
export const limit = 2;
const reach = 2.95;
const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const matches = (foe, kind) => foe === kind || foe === kinds[kind].family;

export function bounty({ foe, count }) {
  return 10 + 2 * count * kinds[families[foe] ?? foe].coins;
}

// "Defeat so many of these" requests. At most two are on offer and two
// under way. They take no room in the satchel and are paid by the giver.
export function makeHunts({ random = Math.random } = {}) {
  const active = [],
    offers = new Map();
  const rounds = Object.fromEntries(Object.keys(givers).map((n) => [n, 0]));
  const rest = Object.fromEntries(Object.keys(givers).map((n) => [n, 0]));
  let serial = 0,
    lull = 6,
    tracked = null;
  const done = (h) => h.got >= h.count;
  const from = (name) => active.find((h) => h.from === name);

  return {
    active,
    offers,
    done,
    get tracked() {
      return tracked;
    },
    track(id) {
      tracked = id;
    },
    // `open` keeps the first few minutes to deliveries alone.
    advance(dt, open = true) {
      for (const name in rest) rest[name] = Math.max(0, rest[name] - dt);
      if (!open || active.length >= limit || offers.size >= limit) return;
      lull -= dt;
      if (lull > 0) return;
      lull = 14 + random() * 14;
      const free = Object.keys(givers)
        .filter((n) => !rest[n] && !offers.has(n) && !from(n) && homes.has(n))
        .sort((a, b) => rounds[a] - rounds[b]);
      const name = free[Math.floor(random() * Math.min(3, free.length))];
      if (!name) return;
      const list = givers[name];
      const [foe, count] = list[rounds[name]++ % list.length];
      offers.set(name, { id: ++serial, from: name, foe, count, got: 0 });
    },
    interaction(p, places) {
      const near = (name) => {
        const r = places(name);
        return r && apart(p, r) < reach;
      };
      const paid = active.find((h) => done(h) && near(h.from));
      if (paid) return { mode: "reward", hunt: paid };
      if (active.length >= limit) return null;
      for (const hunt of offers.values())
        if (near(hunt.from)) return { mode: "accept", hunt };
      return null;
    },
    exchange(mode, p, places) {
      const found = this.interaction(p, places);
      if (found?.mode !== mode) return null;
      const { hunt } = found;
      if (mode === "accept") {
        offers.delete(hunt.from);
        active.push(hunt);
        return { mode, hunt, paid: 0 };
      }
      this.cancel(hunt.id);
      rest[hunt.from] = 60;
      return { mode, hunt, paid: bounty(hunt) };
    },
    cancel(id) {
      const i = active.findIndex((h) => h.id === id);
      if (i < 0) return null;
      const [hunt] = active.splice(i, 1);
      rest[hunt.from] = 45;
      if (tracked === id) tracked = null;
      return hunt;
    },
    // One foe counts toward every request that it fits.
    defeated(kind) {
      const moved = active.filter((h) => !done(h) && matches(h.foe, kind));
      for (const h of moved) h.got++;
      return moved;
    },
    duty: (name) => (offers.has(name) || from(name) ? "wait" : null),
    badge(name) {
      const hunt = from(name);
      if (hunt)
        return done(hunt)
          ? { foe: hunt.foe, count: hunt.count, mode: "done" }
          : null;
      const offer = active.length < limit && offers.get(name);
      return offer
        ? { foe: offer.foe, count: offer.count, mode: "offer" }
        : null;
    },
    // Back to the giver when finished, otherwise the nearest camp with a
    // match. Prefer one that hasn't been cleared out.
    goal(p, foes, camps) {
      const hunt = active.find((h) => h.id === tracked) ?? active[0];
      if (!hunt) return null;
      const ready = active.find(done);
      if (!tracked && ready) return { hunt: ready, giver: ready.from };
      if (done(hunt)) return { hunt, giver: hunt.from };
      let best = Infinity,
        camp = null;
      for (const g of foes) {
        // Ambushers count for the bounty, but have no permanent camp.
        if (g.raider || !huntable(g.breed)) continue;
        if (!matches(hunt.foe, g.kind)) continue;
        const c = camps[g.camp];
        const cost = apart(p, c) + (g.act === "gone" ? 200 : 0);
        if (cost < best) {
          best = cost;
          camp = c;
        }
      }
      return camp && { hunt, camp };
    },
    snapshot: () => ({ active, offers: [...offers.values()], tracked }),
    restore(saved) {
      if (!saved || typeof saved !== "object") return;
      const list = (v) => (Array.isArray(v) ? v : []);
      const seen = new Set();
      const valid = (h) => {
        if (
          !h ||
          !homes.has(h.from) ||
          !givers[h.from]?.some(([f, n]) => f === h.foe && n === h.count) ||
          !Number.isSafeInteger(h.id) ||
          h.id < 1 ||
          seen.has(h.from)
        )
          return null;
        seen.add(h.from);
        serial = Math.max(serial, h.id);
        const got = Number.isSafeInteger(h.got)
          ? Math.min(h.count, Math.max(0, h.got))
          : 0;
        return { id: h.id, from: h.from, foe: h.foe, count: h.count, got };
      };
      active.length = 0;
      offers.clear();
      for (const h of list(saved.active)) {
        const hunt = active.length < limit && valid(h);
        if (hunt) active.push(hunt);
      }
      for (const h of list(saved.offers)) {
        const hunt = offers.size < limit && valid(h);
        if (hunt) offers.set(hunt.from, { ...hunt, got: 0 });
      }
      tracked = active.some((h) => h.id === saved.tracked)
        ? saved.tracked
        : null;
    },
  };
}
