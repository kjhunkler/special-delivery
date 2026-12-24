import { test } from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera } from "three";
import { makeMotion, minCharge } from "../src/motion.js";
import { makeCombat, camps } from "../src/combat/combat.js";
import { makePurse } from "../src/combat/coins.js";
import { kinds } from "../src/combat/foes.js";
import { followCamera } from "../src/camera.js";
import { makeCart } from "../src/cart.js";
import { makeRoute } from "../src/route.js";
import { clearVillage } from "../src/village/layout.js";
import { blocked as behindWall } from "../src/caves/cavern.js";
import { bends, hall, caverns } from "../src/caves/map.js";
import { makeReactions } from "../src/combat/reactions.js";
import { havens } from "../src/forest/trails.js";

const away = { x: 0, z: 0 };
// An open field with a single goblin, facing the courier from the north.
function duel(kind, gap = 1.2) {
  const combat = makeCombat({
    clear() {},
    blocked: () => false,
    random: () => 0.5,
  });
  const foe = combat.goblins.find((g) => g.kind === kind);
  for (const g of combat.goblins) if (g !== foe) g.act = "gone";
  const { x, z } = camps[foe.camp];
  const p = { x, y: 0, z };
  const motion = makeMotion(p, null, () => {});
  const place = (d) =>
    Object.assign(foe, { x: p.x, z: p.z - kinds[kind].radius - d, yaw: 0 });
  place(gap);
  const seen = [];
  const step = (dt, x = 0, z = 0) => {
    motion.target = combat.target;
    motion.advance(dt, x, z, 0);
    combat.advance(dt, p, motion.state, away);
    for (const e of combat.take()) {
      if (e.type === "ouch") motion.shove(e.dx, e.dz);
      seen.push(e);
    }
  };
  const count = (type) => seen.filter((e) => e.type === type).length;
  return { p, motion, combat, foe, step, seen, count, place };
}

test("four swings fell a slinger and sixteen a brute at tablet frame rates", () => {
  for (const fps of [20, 60, 120])
    for (const [kind, swings] of [
      ["slinger", 4],
      ["scrapper", 6],
      ["brute", 16],
      ["roller", 5],
      ["colossus", 20],
    ]) {
      const d = duel(kind);
      let n = 0;
      while (d.foe.act !== "fall" && n < 40) {
        // Pin the goblin so that only the sword is being measured.
        Object.assign(d.foe, { act: "stunned", t: 0, stun: 9 });
        d.place(1);
        d.motion.action("attack");
        n++;
        for (let i = 0; i < fps * 0.4; i++) d.step(1 / fps);
      }
      assert.equal(n, swings, kind + " at " + fps);
      assert.equal(d.count("fall"), 1);
    }
});

test("a held aim lunges further with charge and a short one is an ordinary swing", () => {
  const reach = [0.4, 1].map((seconds) => {
    const d = duel("brute", 30);
    d.motion.aim(0);
    for (let t = 0; t < seconds; t += 0.02) d.step(0.02);
    assert.ok(d.motion.state.charge >= minCharge);
    const z = d.p.z;
    assert.ok(d.motion.release());
    for (let i = 0; i < 30; i++) d.step(0.02);
    assert.equal(d.motion.state.lunge, 0);
    return d.p.z - z;
  });
  assert.ok(reach[0] > 2.5 && reach[1] > reach[0] + 1.2, reach.join());
  const d = duel("slinger");
  d.motion.aim(Math.PI);
  d.step(0.05);
  assert.equal(d.motion.release(), false);

  const hit = duel("brute", 3.4);
  hit.motion.aim(Math.PI);
  for (let i = 0; i < 50; i++) {
    hit.foe.act = "recover";
    hit.foe.t = 0;
    hit.step(0.02);
  }
  assert.ok(hit.motion.release());
  for (let i = 0; i < 20; i++) hit.step(0.02);
  assert.equal(hit.foe.health, 12);
});

test("a jump attack lands harder than a swing, once, and stuns everyone around", () => {
  for (const fps of [20, 60, 120]) {
    const d = duel("brute");
    d.motion.action("jump");
    for (let i = 0; i < fps * 0.25; i++) d.step(1 / fps);
    assert.ok(d.p.y > 0.5);
    d.motion.action("attack");
    assert.ok(d.motion.state.slam);
    for (let i = 0; i < fps * 0.4; i++) d.step(1 / fps);
    assert.equal(d.p.y, 0);
    assert.equal(d.foe.health, 13);
    assert.equal(d.foe.act, "stunned");
    assert.equal(d.count("slam"), 1);
  }
});

test("a shield stops swings from the front until the third or a heavy blow", () => {
  const d = duel("guard");
  const swing = () => {
    Object.assign(d.foe, { act: "chase", shieldUp: true, cool: 9 });
    d.place(1);
    d.foe.yaw = 0;
    d.motion.action("attack");
    for (let i = 0; i < 24; i++) d.step(1 / 60);
  };
  swing();
  swing();
  assert.equal(d.foe.health, 8);
  assert.equal(d.count("clank"), 2);
  swing();
  assert.equal(d.foe.health, 7);
  assert.equal(d.count("break"), 1);
});

test("each goblin warns before it attacks, a roll dodges it and a blow only frightens", () => {
  for (const kind of Object.keys(kinds)) {
    const d = duel(kind, 1.4);
    let warned = 0;
    for (let i = 0; i < 600 && !d.count("ouch"); i++) {
      if (d.foe.act === "windup") warned += 1 / 60;
      d.step(1 / 60);
    }
    assert.equal(d.count("ouch"), 1, kind);
    assert.ok(warned > kinds[kind].windup * 0.9, kind);
    assert.ok(d.motion.state.scare > 0.9);
    // Nothing else can land while the courier is still shaken.
    for (let i = 0; i < 50; i++) d.step(1 / 60);
    assert.equal(d.count("ouch"), 1, kind);
  }
  const d = duel("scrapper", 1);
  let rolled = false;
  for (let i = 0; i < 300 && d.foe.act !== "recover"; i++) {
    if (d.foe.act === "windup" && d.foe.t > 0.75 && !rolled) {
      d.motion.action("roll");
      rolled = true;
    }
    d.step(1 / 60);
  }
  assert.ok(rolled);
  assert.equal(d.count("ouch"), 0);
});

test("an acorn can be batted back at the slinger", () => {
  const d = duel("slinger", 5);
  for (let i = 0; i < 600 && !d.count("deflect"); i++) {
    const shot = d.combat.shots[0];
    if (shot && Math.abs(shot.z - d.p.z) < 2.6 && !d.motion.state.hit)
      d.motion.action("attack");
    d.step(1 / 60);
  }
  assert.equal(d.count("deflect"), 1);
  for (let i = 0; i < 60; i++) d.step(1 / 60);
  assert.equal(d.foe.health, 2);
});

test("goblins give up at a haven, never enter one and return after a rest", () => {
  const combat = makeCombat({ clear() {}, blocked: () => false });
  const p = { x: -64, y: 0, z: -8 },
    state = { facing: 0, swing: 0 };
  const run = (seconds) => {
    for (let i = 0; i < seconds * 20; i++) {
      combat.advance(0.05, p, state, away);
      state.scare = 1;
      for (const g of combat.goblins)
        for (const h of havens)
          assert.ok(Math.hypot(g.x - h.x, g.z - h.z) > h.r);
    }
  };
  run(3);
  assert.ok(combat.target && combat.danger > 0.3);
  Object.assign(p, { x: -52, z: 0 });
  run(12);
  assert.equal(combat.target, null);
  assert.equal(combat.danger, 0);
  for (const g of combat.goblins) if (g.camp === 0) g.act = "gone";
  p.x = 0;
  run(60);
  assert.ok(combat.goblins.some((g) => g.act === "gone"));
  run(30);
  assert.ok(combat.goblins.every((g) => g.act !== "gone"));
  const before = JSON.stringify(combat.goblins);
  combat.advance(0, p, state, away);
  assert.equal(JSON.stringify(combat.goblins), before);
});

test("every dropped coin reaches the purse, ringing higher along the way", () => {
  for (const fps of [20, 120]) {
    const purse = makePurse(),
      p = { x: 1, y: 0, z: 1 };
    purse.drop(0, 0, 20);
    const picked = [];
    for (let i = 0; i < fps * 6; i++) {
      purse.advance(1 / fps, p, () => {}, true);
      picked.push(...purse.take().filter((e) => e.type === "coin"));
    }
    assert.equal(picked.length, 20);
    assert.equal(purse.coins.length, 0);
    assert.ok(picked[9].pitch > picked[4].pitch);
  }
  const full = makePurse();
  full.drop(0, 0, 200);
  const paid = full.take().filter((e) => e.type === "coin").length;
  assert.equal(paid + full.coins.length, 200);
});

test("the camera turns toward a foe but yields to the player's finger", () => {
  const camera = new PerspectiveCamera(),
    p = { x: 0, y: 0, z: 0 };
  const foe = { x: 5, z: 0 };
  const off = (orbit) =>
    Math.abs(Math.atan2(-foe.x, -foe.z) - orbit.yaw) % (Math.PI * 2);
  const orbit = followCamera(camera);
  const start = off(orbit);
  for (let i = 0; i < 120; i++) {
    orbit.assist(p, foe, 1 / 60);
    orbit.update(p, 1 / 60);
  }
  assert.ok(off(orbit) < 0.55 && off(orbit) < start);
  const held = followCamera(camera);
  held.orbit(1, 0);
  for (let i = 0; i < 60; i++) {
    held.assist(p, foe, 1 / 60);
    held.update(p, 1 / 60);
  }
  assert.ok(Math.abs(held.yaw) < 0.02);
});

test("a blow while hauling sets the cart down and knocks the courier back", () => {
  const cart = makeCart();
  cart.restore({ x: -66, z: 0, yaw: Math.PI / 2 });
  const p = { x: -64.2, y: 0, z: 0 };
  const motion = makeMotion(p, cart);
  motion.action("pickup");
  for (let i = 0; i < 30; i++) motion.advance(1 / 60, 0, 0, 0);
  assert.ok(cart.held);
  const played = [];
  const react = makeReactions({
    combat: { take: () => [{ type: "ouch", x: p.x, z: p.z, dx: 1, dz: 0 }] },
    purse: { take: () => [] },
    sound: { play: (name) => played.push(name) },
    hud: { scare() {} },
    shake() {},
    player: p,
    cart,
    motion,
  });
  const x = p.x;
  react.update();
  for (let i = 0; i < 30; i++) motion.advance(1 / 60, 0, 0, 0);
  assert.equal(cart.held, false);
  assert.ok(p.x > x + 0.6);
  assert.ok(played.includes("ouch"));
});

test("a crystal golem shrugs off swings from every side until it cracks", () => {
  const d = duel("crystal");
  const swing = () => {
    if (!d.foe.cracked) Object.assign(d.foe, { act: "chase", shieldUp: true });
    d.foe.cool = 9;
    d.place(1);
    d.foe.yaw = Math.PI;
    d.motion.action("attack");
    for (let i = 0; i < 24; i++) d.step(1 / 60);
  };
  swing();
  swing();
  assert.equal(d.foe.health, 9);
  swing();
  assert.equal(d.count("break"), 1);
  assert.ok(d.foe.cracked && !d.foe.shieldUp);
  swing();
  assert.equal(d.foe.health, 7);
});

test("a rolling golem bowls down its marked lane and can be sidestepped", () => {
  const d = duel("roller", 4);
  for (let i = 0; i < 600 && d.foe.act !== "strike"; i++) d.step(1 / 60);
  const { x, z } = d.foe;
  assert.ok(d.count("roll"));
  d.p.x += 2.5;
  for (let i = 0; i < 60; i++) d.step(1 / 60);
  assert.ok(Math.hypot(d.foe.x - x, d.foe.z - z) > 6);
  assert.equal(d.count("ouch"), 0);
});

test("foes in the deep roads see further, chase around corners and stop at the hall", () => {
  const combat = makeCombat({
    clear: clearVillage,
    blocked: behindWall,
    route: makeRoute,
  });
  const state = { facing: 0, swing: 0 };
  const { northeast } = caverns;
  const pack = combat.goblins.filter(
    (g) => Math.hypot(g.home.x - northeast.x, g.home.z - northeast.z) < 9,
  );
  for (const g of combat.goblins) if (!pack.includes(g)) g.act = "gone";
  const p = { x: northeast.x, y: 0, z: northeast.z + 9 };
  const run = (seconds, goal) => {
    const way = makeRoute(goal);
    for (let i = 0; i < seconds * 20; i++) {
      const aim = way(p),
        d = Math.hypot(aim.x - p.x, aim.z - p.z);
      if (d > 0.3) {
        p.x += ((aim.x - p.x) / d) * 0.19;
        p.z += ((aim.z - p.z) / d) * 0.19;
      }
      state.scare = 1;
      combat.advance(0.05, p, state, away);
      combat.take();
    }
  };
  run(1, p);
  assert.ok(pack.every((g) => g.aggro && g.fierce));
  // Out of sight behind the bend, a surface foe would have given up here.
  run(9, bends.farm);
  const near = pack.filter((g) => Math.hypot(g.x - p.x, g.z - p.z) < 9);
  assert.ok(near.length >= 2, String(near.length));
  run(12, { x: hall.x + 5, z: hall.z });
  assert.ok(pack.every((g) => !g.aggro));
  for (const g of pack) assert.ok(Math.hypot(g.x - hall.x, g.z - hall.z) > 12);
  run(35, { x: hall.x + 5, z: hall.z });
  for (const g of pack)
    assert.ok(
      Math.hypot(g.x - northeast.x, g.z - northeast.z) < northeast.r,
      g.kind,
    );
});
