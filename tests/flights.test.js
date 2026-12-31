import test from "node:test";
import assert from "node:assert/strict";
import {
  makeFlights,
  castles,
  dock,
  port,
  height,
} from "../src/reach/flights.js";
import { distance } from "../src/reach/map.js";
const noop = () => {};
function setup() {
  const p = { x: port.x, z: port.z, y: 0 },
    cart = { held: false },
    paid = [];
  const make = () =>
    makeFlights(p, cart, (n) => paid.push(n), { play: noop }, noop, noop);
  const f = make(),
    state = { phase: 0 };
  let time = 0;
  function move(x = 0, z = 0) {
    time += 0.05;
    f.advance(0.05, time, x, z, 0, state);
  }
  function walk(to) {
    for (let i = 0; i < 150 && distance(p, to) > 1.25; i++)
      move(to.x - p.x, to.z - p.z);
    assert.ok(f.guide().near);
    f.use();
  }
  return { p, f, make, cart, paid, walk, move };
}
test("Balloon circuits serve all six castles with walkable stars and one payout each", () => {
  const { p, f, make, paid, walk, move } = setup();
  for (const c of [...castles, castles[0], port]) {
    const from = f.here;
    walk(dock(from));
    assert.ok(f.menu);
    f.fly(c);
    for (let i = 0; i < 65; i++) move();
    assert.ok(f.moving && f.alt > 25);
    const q = { ...p };
    const reload = make();
    reload.restore(f.snapshot());
    reload.enter();
    assert.equal(reload.here, from);
    assert.ok(distance(p, dock(from)) < 4);
    Object.assign(p, q);
    for (let i = 0; f.moving && i < 300; i++) move();
    assert.equal(f.here, c);
    if (c === port) break;
    assert.ok(Math.abs(f.alt - height(c, 0)) < 2.4);
    if (paid.length < 6) walk(c.prize);
    else assert.equal(f.guide().target, c.launch);
  }
  assert.deepEqual(paid, [50, 50, 50, 50, 50, 50]);
  assert.equal(f.stamps, 63);
  assert.ok(!f.up);
  assert.equal(f.alt, 0);
});
test("Ground saves, cart restrictions and cancelling the timetable are safe", () => {
  const { p, cart, f } = setup();
  f.restore({ station: 49 });
  f.enter();
  assert.equal(f.up, false);
  cart.held = true;
  assert.equal(f.guide(), undefined);
  cart.held = false;
  assert.ok(f.guide().near);
  f.use();
  f.close();
  f.fly(castles[2]);
  assert.equal(f.up, false);
  assert.equal(p.x, port.x);
});

test("Every ramp launches at courtyard height and returns to ground without needing a star", () => {
  for (const c of castles) {
    const { p, f, walk, move, make } = setup();
    f.restore({ station: c.id });
    f.enter();
    walk(c.launch);
    assert.ok(f.glide);
    assert.ok(f.alt > 22);
    const checkpoint = f.snapshot();
    const start = { ...p };
    for (let i = 0; i < 420 && f.up; i++) move();
    assert.equal(f.up, false);
    assert.equal(f.alt, 0);
    assert.equal(f.here, port);
    assert.ok(distance(start, p) > 80);
    assert.ok(Math.abs(p.x - 4000) < 184 && Math.abs(p.z) < 184);
    const reload = make();
    reload.restore(checkpoint);
    reload.enter();
    assert.equal(reload.here, c);
    assert.ok(!reload.glide);
  }
});
test("The glider banks both ways and a dive reaches the ground earlier than braking", () => {
  const run = (x, z) => {
    const { f, p, move, walk } = setup();
    f.restore({ station: 0 });
    f.enter();
    walk(castles[0].launch);
    for (let i = 0; i < 43; i++) move(x, z);
    const { heading, bank, speed } = f.glide;
    let ticks = 0;
    while (f.up && ticks++ < 420) move(0, z);
    assert.ok(!f.up);
    return { heading, bank, speed, ticks, p };
  };
  const right = run(1, 0),
    left = run(-1, 0);
  assert.ok(right.heading < left.heading && right.bank > 0 && left.bank < 0);
  assert.ok(distance(right.p, left.p) > 50);
  const dive = run(0, -1),
    brake = run(0, 1);
  assert.ok(dive.ticks < brake.ticks && dive.speed > brake.speed);
});
