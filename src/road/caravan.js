import { drawLength } from "../cart.js";
import { clearVillage } from "../village/layout.js";
import { length, onRoad, radius, half } from "./map.js";

const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const corners = Array.from({ length: 4 }, (_, i) => {
  const at = (length * (2 * i + 1)) / 8;
  return { ...onRoad(at), at };
});
const gift = 18;
const pace = 2.15;

function place(m) {
  const { x, z, yaw } = onRoad(m.at, m.lane);
  m.x = x;
  m.z = z;
  m.yaw = yaw + (m.direction < 0 ? Math.PI : 0);
  m.dx = Math.sin(m.yaw);
  m.dz = Math.cos(m.yaw);
  m.axle.x = x - drawLength * m.dx;
  m.axle.z = z - drawLength * m.dz;
}

function merchant(id) {
  const direction = id % 2 ? -1 : 1;
  const m = {
    id,
    direction,
    at: (id * length) / 8,
    lane: direction * 1.45,
    speed: pace,
    travel: 0,
    mood: "walk",
    time: 0,
    hit: 0,
    axle: {},
    rest: 0,
  };
  place(m);
  return m;
}

function gesture(m, mood) {
  m.mood = mood;
  m.time = 0;
  m.speed = 0;
  m.hit = 0;
}

function ahead(m, o, d, r) {
  const dx = o.x - m.x,
    dz = o.z - m.z;
  const u = m.dx,
    v = m.dz;
  const forward = dx * u + dz * v;
  return forward > 0 && forward < d && Math.abs(dx * v - dz * u) < r;
}

function separate(p, o, r, m) {
  const gap = apart(p, o);
  if (gap >= r) return;
  p.x = o.x + (gap ? (p.x - o.x) / gap : m.dz) * r;
  p.z = o.z + (gap ? (p.z - o.z) / gap : -m.dx) * r;
  clearVillage(p);
}

// Eight travellers share a loop. Keep left, leave a full cart's length
// behind a stopped driver and slow down for a courier crossing the lane.
export function makeCaravan(combat, reward) {
  const merchants = Array.from({ length: 8 }, (_, i) => merchant(i));
  const pair = combat.reserveRaid();
  let event = null,
    rest = 0,
    lastCorner = null,
    safePass = false;

  function depart(m) {
    gesture(m, "walk");
    m.rest = 88;
  }

  function walk(m, dt, p, cart) {
    m.time += dt;
    m.hit = Math.max(0, m.hit - dt * 2.8);
    m.rest = Math.max(0, m.rest - dt);
    if (m.mood === "thanks" && m.time > 3.4) depart(m);
    if (m.mood !== "walk") return;
    const stop =
      ahead(m, p, 2.3, 1.25) ||
      (cart.held && ahead(m, cart, 2.9, 1.65)) ||
      merchants.some(
        (o) => o !== m && o.direction === m.direction && ahead(m, o, 5.2, 1.8),
      );
    // An unattended cart must not block the circuit indefinitely. Ease
    // towards the middle before passing it and back out after the wheels.
    const parked = !cart.held && (ahead(m, cart, 9, 2.2) || apart(cart, m) < 5);
    const lane = m.direction * (parked ? -0.6 : 1.45);
    m.lane += (lane - m.lane) * (1 - Math.exp(-dt * 2.6));
    m.speed += ((stop ? 0 : pace) - m.speed) * (1 - Math.exp(-dt * 5));
    const distance = m.speed * dt;
    m.travel += distance;
    m.at += m.direction * distance;
    place(m);
  }

  function start(centre, victim) {
    event = { centre, victim };
    if (victim) {
      gesture(victim, "help");
      safePass = true;
    } else lastCorner = centre;
    // Leap in from the two verges. Approach the driver from the front
    // to leave the load clear.
    const at = centre.at,
      lead = victim?.direction ?? 1;
    pair.start(
      centre,
      [
        onRoad(at + lead * 3.8, 2.95),
        onRoad(at + lead * (victim ? 1.7 : -3.8), -2.95),
      ],
      victim,
    );
  }

  function advance(dt, p, cart, state) {
    if (dt <= 0) return;
    for (const m of merchants) {
      walk(m, dt, p, cart);
      if (
        state &&
        !cart.held &&
        !state.roll &&
        p.y < 1 &&
        Math.abs(m.x - p.x) < 4 &&
        Math.abs(m.z - p.z) < 4
      ) {
        separate(p, m, 0.82, m);
        separate(p, m.axle, 1.1, m);
      }
    }
    rest = Math.max(0, rest - dt);
    if (lastCorner && apart(lastCorner, p) > 42) lastCorner = null;
    const road = Math.abs(Math.hypot(p.x, p.z) - radius);
    if (event) {
      const { centre, victim } = event;
      if (pair.cleared) {
        event = null;
        rest = 18;
        pair.dismiss();
        if (victim) {
          gesture(victim, "thanks");
          reward(victim, gift);
        }
      } else if (road > 10 || apart(centre, p) > 23) {
        // Riding on or leaving for another area abandons the rescue.
        pair.dismiss();
        if (victim) depart(victim);
        event = null;
        rest = 9;
      }
      return;
    }
    if (road > half || rest > 0) return;
    const victim = merchants.find(
      (m) => m.mood === "walk" && !m.rest && apart(m, p) < 14,
    );
    if (victim) {
      // Let the next driver pass in peace after a rescue encounter.
      if (!safePass) return start(victim, victim);
      safePass = false;
      victim.rest = 88;
    }
    const ambush = corners.find((c) => c !== lastCorner && apart(c, p) < 11);
    if (ambush) start(ambush, null);
  }
  return { merchants, advance };
}
