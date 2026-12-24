import { test } from "node:test";
import assert from "node:assert/strict";
import { makeHunts, bounty, limit } from "../src/hunts.js";
import { homes } from "../src/orders.js";
import { kinds } from "../src/combat/foes.js";
import { makeCombat, camps } from "../src/combat/combat.js";

const at = (name) => homes.get(name);
const wait = (hunts, seconds, open) => {
  for (let i = 0; i < seconds; i++) hunts.advance(1, open);
};

test("requests stay rare, wait for the first deliveries and are paid once", () => {
  const hunts = makeHunts();
  wait(hunts, 500, false);
  assert.equal(hunts.offers.size, 0);
  wait(hunts, 500);
  assert.equal(hunts.offers.size, limit);
  const [offer] = hunts.offers.values();
  assert.equal(hunts.badge(offer.from).mode, "offer");
  assert.ok(!hunts.exchange("reward", at(offer.from), at));
  assert.ok(hunts.exchange("accept", at(offer.from), at));
  assert.equal(hunts.badge(offer.from), null);
  assert.ok(!hunts.exchange("accept", at(offer.from), at));
  const kind = Object.keys(kinds).find(
    (k) => k === offer.foe || kinds[k].family === offer.foe,
  );
  const other = Object.keys(kinds).find(
    (k) => k !== offer.foe && kinds[k].family !== offer.foe,
  );
  assert.deepEqual(hunts.defeated(other), []);
  for (let i = 0; i < offer.count; i++)
    assert.deepEqual(hunts.defeated(kind), [offer]);
  assert.deepEqual(hunts.defeated(kind), []);
  assert.equal(hunts.badge(offer.from).mode, "done");
  assert.equal(
    hunts.exchange("reward", at(offer.from), at).paid,
    bounty(offer),
  );
  assert.ok(!hunts.exchange("reward", at(offer.from), at));
});

test("a request can be cancelled, survives a reload and rejects damaged saves", () => {
  const hunts = makeHunts();
  wait(hunts, 200);
  const [offer] = hunts.offers.values();
  hunts.exchange("accept", at(offer.from), at);
  hunts.track(offer.id);
  const copy = makeHunts();
  const saved = JSON.parse(JSON.stringify(hunts.snapshot()));
  copy.restore(saved);
  assert.deepEqual(JSON.parse(JSON.stringify(copy.snapshot())), saved);
  assert.ok(copy.cancel(offer.id));
  assert.equal(copy.cancel(offer.id), null);
  assert.equal(copy.active.length, 0);
  assert.equal(copy.tracked, null);
  copy.restore({
    active: [null, { ...offer, count: 400 }, { ...offer, from: "Nobody" }],
    offers: 7,
  });
  assert.equal(copy.active.length, 0);
});

test("the guide leads to a camp with the right foe and then back to the giver", () => {
  const { goblins } = makeCombat({ clear() {}, blocked: () => false });
  const hunts = makeHunts();
  const p = { x: 0, z: 0 };
  assert.equal(hunts.goal(p, goblins, camps), null);
  hunts.restore({
    active: [{ id: 3, from: "Edel", foe: "colossus", count: 1, got: 0 }],
  });
  const { camp } = hunts.goal(p, goblins, camps);
  assert.ok(camp.foes.includes("colossus"));
  hunts.defeated("colossus");
  assert.equal(hunts.goal(p, goblins, camps).giver, "Edel");
});
