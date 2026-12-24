import { MathUtils } from "three";
import { clearVillage } from "../village/layout.js";
import { pens, pond } from "../village/acres.js";
import { cast } from "./cast.js";

const { clamp, damp } = MathUtils;
const turn = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const courier = 0.42;

// radius keeps neighbours and the courier apart, reach is the distance
// from the middle to the nose and keeps it on this side of the fence.
const kind = (radius, reach, speed, run, young, small, pastimes) => ({
  radius,
  reach,
  speed,
  run,
  young,
  small,
  pastimes: pastimes.split(" "),
});
export const kinds = {
  chicken: kind(0.3, 0.55, 0.85, 3.6, 3, 0.52, "peck peck look peck flap"),
  cow: kind(1.12, 1.5, 0.62, 3, 1, 0.58, "graze graze look nap graze"),
  sheep: kind(0.64, 0.95, 0.72, 3.2, 2, 0.6, "graze look graze nap"),
  pig: kind(0.6, 0.9, 0.78, 3.3, 2, 0.55, "graze roll look graze nap"),
  horse: kind(1.14, 1.55, 0.95, 4.2, 1, 0.64, "graze toss graze look"),
  duck: kind(0.33, 0.6, 0.55, 2.4, 2, 0.55, "look dabble float flap dabble"),
  dog: kind(0.42, 0.7, 1.5, 5.1, 0, 1, "sit look nap sit"),
  cat: kind(0.32, 0.5, 0.95, 3.6, 0, 1, "sit nap look sit"),
  pigeon: kind(0.2, 0.3, 0.55, 3.4, 0, 1, "peck look peck"),
};
const lengths = {
  peck: 2.4,
  look: 1.8,
  flap: 1.3,
  graze: 5.5,
  nap: 9,
  roll: 3.6,
  toss: 1.7,
  dabble: 2.3,
  float: 2.6,
  sit: 5,
  greet: 1.5,
};

// Round off the corners so an animal is never trapped in one.
function paddock(x1, z1, x2, z2, corner) {
  const outside = (x, z) =>
    Math.hypot(x - clamp(x, x1, x2), z - clamp(z, z1, z2));
  return {
    has: (x, z) => outside(x, z) <= corner + 1e-6,
    fix(p) {
      const d = outside(p.x, p.z);
      if (d <= corner) return;
      const x = clamp(p.x, x1, x2),
        z = clamp(p.z, z1, z2);
      p.x = x + ((p.x - x) * corner) / d;
      p.z = z + ((p.z - z) * corner) / d;
    },
    pick(random) {
      const p = {
        x: x1 - corner + random() * (x2 - x1 + 2 * corner),
        z: z1 - corner + random() * (z2 - z1 + 2 * corner),
      };
      this.fix(p);
      return p;
    },
  };
}
function inset(p, reach) {
  const m = reach + 1.5;
  return paddock(p.x1 + m, p.z1 + m, p.x2 - m, p.z2 - m, 1.5);
}

// Open ground shared with people. Everything solid comes from the map.
function lane(radius, box, folk) {
  const sample = { x: 0, y: 0, z: 0 };
  function fix(p) {
    for (let i = 0; i < 4; i++) {
      const { x, z } = p;
      sample.x = clamp(x, box.x1, box.x2);
      sample.z = clamp(z, box.z1, box.z2);
      for (const [u, v] of folk) {
        const dx = sample.x - u,
          dz = sample.z - v,
          d = Math.hypot(dx, dz),
          r = radius + 0.5;
        if (d >= r) continue;
        sample.x = u + (d ? dx / d : 1) * r;
        sample.z = v + (d ? dz / d : 0) * r;
      }
      clearVillage(sample, radius);
      p.x = sample.x;
      p.z = sample.z;
      if (Math.hypot(p.x - x, p.z - z) < 1e-6) return;
    }
  }
  const probe = {};
  return {
    fix,
    has(x, z) {
      probe.x = x;
      probe.z = z;
      fix(probe);
      return Math.hypot(probe.x - x, probe.z - z) < 1e-4;
    },
  };
}

const farmHome = { x: 62, z: 4, r: 13.5 };
const farmStops = [
  [63, 1],
  [60, 3.5],
  [65.4, 6],
  [65.5, 11.6],
  [66, 15],
  [61, 10.6],
  [57, 8],
  [56, 3],
  [57.5, -3],
  [65.6, -6],
  [66, -12],
  [58, 15],
  // Only used to find the way back after a walk with the courier.
  [57, -15],
  [66, -15],
  [66, -23],
  [66, 23],
  [75, -23],
  [75, -15],
  [75, -7],
  [75, 0],
  [75, 7],
  [75, 15],
  [75, 23],
  [85, 15],
  [95, 15],
  [85, -15],
  [95, -15],
];
const streetHome = { x: 8, z: 0, r: 9 };
const streetStops = [
  [7.5, -1.6],
  [4.6, 0.4],
  [10.5, 0.4],
  [12.7, -1.2],
  [5, -2.6],
  [9, 0.7],
];
const plaza = { x: 0, z: 7.1, r: 2.6 };

export function makeHerd(seed = 7919) {
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const animals = [];
  let last,
    vx = 0,
    vz = 0;

  function add(name, x, z, region, flock, more) {
    const spec = kinds[name];
    const a = {
      kind: name,
      index: flock.length,
      x,
      y: 0,
      z,
      yaw: random() * 2 * Math.PI,
      scale: 1,
      baby: false,
      parent: null,
      spec,
      region,
      flock,
      act: "look",
      left: 0.5 + random() * 4,
      length: 4.5,
      activity: Math.floor(random() * 5),
      goal: null,
      follow: 0,
      stuck: 0,
      flight: 0,
      time: random() * 20,
      phase: random() * 6,
      // Eased pose weights, so any pastime can be interrupted.
      walk: 0,
      look: 0,
      dip: 0,
      rest: 0,
      sit: 0,
      roll: 0,
      flap: 0,
      tip: 0,
      ...more,
    };
    a.radius = spec.radius * a.scale;
    flock.push(a);
    animals.push(a);
    return a;
  }
  function fill(name, count, region) {
    const flock = [];
    const { young, small, radius } = kinds[name];
    for (let i = 0; i < count; i++) {
      const baby = i >= count - young;
      const parent = baby ? flock[i % (count - young)] : null;
      let spot,
        best = -1;
      for (let j = 0; j < 12; j++) {
        const p = region.pick(random);
        let gap = Math.min(4, ...flock.map((o) => distance(o, p)));
        if (parent) gap -= 0.7 * Math.max(0, distance(parent, p) - 2 * radius);
        if (gap > best || !spot) {
          best = gap;
          spot = p;
        }
      }
      add(name, spot.x, spot.z, region, flock, {
        baby,
        parent,
        scale: baby ? small * (0.94 + 0.12 * random()) : 0.94 + 0.12 * random(),
      });
    }
  }
  for (const p of pens) fill(p.kind, p.count, inset(p, kinds[p.kind].reach));
  const water = pond.r - kinds.duck.reach - 0.1;
  fill("duck", pond.count, paddock(pond.x, pond.z, pond.x, pond.z, water));

  function roamer(name, box, home, stops, folk) {
    const region = lane(kinds[name].radius, box, folk);
    const open = stops.filter(([x, z]) => region.has(x, z));
    const start = { x: (open[0] ?? stops[0])[0], z: (open[0] ?? stops[0])[1] };
    region.fix(start);
    add(name, start.x, start.z, region, [], { home, stops: open });
  }
  roamer(
    "dog",
    { x1: 48, z1: -29, x2: 102, z2: 29 },
    farmHome,
    farmStops,
    cast.flatMap((c) => c.route).filter(([x]) => x > 46),
  );
  roamer(
    "cat",
    { x1: 2.4, z1: -3.4, x2: 13.2, z2: 3 },
    streetHome,
    streetStops,
    [],
  );
  fill("pigeon", 3, paddock(plaza.x, plaza.z, plaza.x, plaza.z, plaza.r));

  function begin(a, act) {
    a.act = act;
    a.length = a.left = lengths[act] * (0.75 + 0.5 * random());
    a.goal = null;
    a.stuck = 0;
  }
  function wander(a, player) {
    a.act = "walk";
    a.length = a.left = 14;
    a.stuck = 0;
    a.goal = a.stops ? nextStop(a) : null;
    if (a.goal) return;
    let best = -Infinity;
    for (let i = 0; i < 6; i++) {
      let p;
      if (a.stops || (a.parent && random() < 0.8)) {
        const o = a.parent ?? a,
          angle = random() * 2 * Math.PI,
          r = a.parent ? o.radius + a.radius + 0.3 : 2.5;
        p = { x: o.x + Math.sin(angle) * r, z: o.z + Math.cos(angle) * r };
        a.region.fix(p);
      } else p = a.region.pick(random);
      let score = Math.min(3, distance(p, player)) - 0.12 * distance(p, a);
      for (const o of a.flock)
        if (o !== a)
          score += Math.min(0, distance(p, o) - o.radius - a.radius - 0.3);
      if (score > best) {
        best = score;
        a.goal = p;
      }
    }
  }
  function clearPath(a, x, z) {
    const steps = Math.ceil(Math.hypot(x - a.x, z - a.z) / 0.4);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      if (!a.region.has(a.x + (x - a.x) * t, a.z + (z - a.z) * t)) return false;
    }
    return true;
  }
  function nextStop(a) {
    const { home, stops } = a;
    const from = (x, z) => Math.hypot(x - home.x, z - home.z);
    const away = from(a.x, a.z) > home.r;
    const ranked = stops
      .filter(
        ([x, z]) =>
          Math.hypot(x - a.x, z - a.z) > 1 && (away || from(x, z) <= home.r),
      )
      .map((s) => [away ? from(...s) : random(), s])
      .sort((s, t) => s[0] - t[0]);
    for (const [, [x, z]] of ranked) if (clearPath(a, x, z)) return { x, z };
  }

  function greet(a) {
    begin(a, "greet");
    a.length = a.left = lengths.greet;
    a.follow = a.kind === "dog" ? 26 : a.kind === "pigeon" ? 0 : 4;
  }

  // Step out of the courier's lane before contact, like the residents.
  function sidestep(a, player, hauling, dt) {
    const speed = Math.hypot(vx, vz);
    const contact = a.radius + courier;
    const x = a.x - player.x,
      z = a.z - player.z,
      d = Math.hypot(x, z) || 1;
    const quick = a.spec.run * dt;
    if (speed > 0.25) {
      const ahead = (x * vx + z * vz) / speed,
        across = (x * vz - z * vx) / speed;
      const width = contact + (hauling ? 0.9 : 0.3);
      if (
        ahead > 0 &&
        ahead < contact + 0.6 + speed * 0.5 &&
        Math.abs(across) < width
      ) {
        const step =
          Math.min(width - Math.abs(across), quick) * (across < 0 ? -1 : 1);
        a.x += (step * vz) / speed;
        a.z -= (step * vx) / speed;
      }
    }
    const near = contact + 0.22 - d;
    if (near > 0) {
      const step = Math.min(near, quick * 0.6);
      a.x += (x / d) * step;
      a.z += (z / d) * step;
    }
  }

  // The courier and cart always win. Slide around them to the closest
  // free place which is still inside the fence.
  function settle(a, obstacles) {
    const blocked = (x, z) => {
      for (const o of obstacles)
        if (Math.hypot(x - o.x, z - o.z) < o.r + a.radius) return true;
      return !a.region.has(x, z);
    };
    if (!blocked(a.x, a.z)) return;
    let best = Infinity,
      bx = a.x,
      bz = a.z;
    for (const o of obstacles) {
      const r = o.r + a.radius + 1e-4;
      if (distance(a, o) > r + 2.5) continue;
      const base = Math.atan2(a.x - o.x, a.z - o.z);
      const at = (t) => [
        o.x + Math.sin(base + t) * r,
        o.z + Math.cos(base + t) * r,
      ];
      for (const s of [1, -1])
        for (let i = 0; i <= 60; i++) {
          if (blocked(...at((s * i * Math.PI) / 60))) continue;
          let lo = Math.max(0, i - 1),
            hi = i;
          for (let k = 0; k < 6 && i; k++) {
            const mid = (lo + hi) / 2;
            if (blocked(...at((s * mid * Math.PI) / 60))) lo = mid;
            else hi = mid;
          }
          const [x, z] = at((s * hi * Math.PI) / 60);
          const d = Math.hypot(x - a.x, z - a.z);
          if (d < best) {
            best = d;
            bx = x;
            bz = z;
          }
          break;
        }
    }
    a.x = bx;
    a.z = bz;
  }

  function fly(a, player, d, dt) {
    const rushed = d < 2.7 && Math.hypot(vx, vz) > 1.3;
    if (!a.flight && (rushed || d < 0.95)) {
      a.flight = 1.5 + random() * 1.4;
      a.act = "fly";
      a.goal = null;
    }
    if (!a.flight) return;
    a.flight = Math.max(0.001, a.flight - dt);
    if (!a.goal || distance(a.goal, player) < 1.4) {
      let best = -1;
      for (let i = 0; i < 8; i++) {
        const p = a.region.pick(random);
        const gap = Math.min(3, distance(p, player)) + random();
        if (gap > best) {
          best = gap;
          a.goal = p;
        }
      }
    }
    const landing = a.flight < 0.01 && distance(a, a.goal) < 0.7 && !rushed;
    a.y = landing
      ? Math.max(0, a.y - 1.7 * dt)
      : damp(a.y, 2.3 + 0.25 * Math.sin(a.time * 3), 3.2, dt);
    if (landing && a.y === 0) {
      a.flight = 0;
      begin(a, "look");
    }
  }

  // Returns the pace and heading this animal would like.
  function intend(a, player, d, dt) {
    const { spec } = a;
    a.left -= dt;
    a.follow = Math.max(0, a.follow - dt);
    if (a.kind === "pigeon") fly(a, player, d, dt);
    const contact = a.radius + courier;
    if (d < contact + 0.8 && ["nap", "roll", "dabble"].includes(a.act))
      begin(a, "look");
    const toPlayer = Math.atan2(player.x - a.x, player.z - a.z);
    if (a.act === "greet" && a.left > 0) return [0, toPlayer];
    if (a.follow && (a.kind !== "dog" || (player.x > 47 && d < 16))) {
      const gap = d - contact - 0.55;
      if (gap > 0.15 && a.stuck < 1.6) {
        a.act = "walk";
        a.left = a.length = 1;
        a.goal = null;
        const pace = clamp(gap * 2, 0.4, a.kind === "dog" ? spec.run : 1.8);
        return [pace, toPlayer];
      }
      if (a.stuck >= 1.6) a.follow = 0;
      else {
        if (a.act === "walk") {
          begin(a, a.kind === "dog" ? "sit" : "look");
          a.left = a.length = 1;
        }
        if (a.left > 0) return [0, toPlayer];
      }
    }
    if (!a.flight) {
      if (a.act === "walk" && (!a.goal || a.left <= 0 || a.stuck > 1.2))
        begin(a, "look");
      else if (a.left <= 0) {
        if (a.act !== "look" || random() < 0.45) wander(a, player);
        else begin(a, spec.pastimes[a.activity++ % spec.pastimes.length]);
      }
    }
    if (!a.goal) return [0, a.yaw];
    const left = distance(a, a.goal);
    if (left < 0.12 && !a.flight) {
      begin(a, spec.pastimes[a.activity++ % spec.pastimes.length]);
      return [0, a.yaw];
    }
    const lagging = a.parent && distance(a, a.parent) > 3;
    const pace = a.flight ? spec.run : spec.speed * (lagging ? 1.9 : 1);
    return [
      Math.min(pace, left / dt, a.flight ? left * 3 : pace),
      Math.atan2(a.goal.x - a.x, a.goal.z - a.z),
    ];
  }

  function advance(dt, player, state, cart) {
    if (dt <= 0) return;
    vx = (player.x - (last?.x ?? player.x)) / dt;
    vz = (player.z - (last?.z ?? player.z)) / dt;
    last = { x: player.x, z: player.z };
    // Doors and restored positions aren't a sprint.
    if (Math.hypot(vx, vz) > 20) vx = vz = 0;
    const obstacles = [{ x: player.x, z: player.z, r: courier }];
    if (cart)
      obstacles.push(
        { x: cart.x, z: cart.z, r: 0.95 },
        {
          x: cart.x + Math.sin(cart.yaw) * 1.22,
          z: cart.z + Math.cos(cart.yaw) * 1.22,
          r: 0.6,
        },
      );
    for (const a of animals) {
      const d = distance(a, player);
      if (d > 75) continue;
      a.time += dt;
      const { x, z } = a;
      const [pace, heading] = intend(a, player, d, dt);
      const ease = Math.max(0, Math.cos(turn(heading - a.yaw)));
      a.x += Math.sin(heading) * pace * ease * dt;
      a.z += Math.cos(heading) * pace * ease * dt;
      if (d < 7) sidestep(a, player, cart?.held, dt);
      for (const o of a.flock) {
        if (o === a) continue;
        const gap = distance(a, o),
          overlap = 0.95 * (a.radius + o.radius) - gap;
        if (overlap <= 0) continue;
        const step = Math.min(overlap, (0.3 + overlap * 5) * dt);
        a.x += (gap ? (a.x - o.x) / gap : 1) * step;
        a.z += (gap ? (a.z - o.z) / gap : 0) * step;
      }
      if (a.x !== x || a.z !== z || a.stops) a.region.fix(a);
      settle(a, obstacles);

      const dx = a.x - x,
        dz = a.z - z,
        travel = Math.hypot(dx, dz),
        speed = travel / dt;
      const wanted = pace * ease;
      a.stuck =
        pace > 0.1 && ease > 0.3 && speed < wanted * 0.35 ? a.stuck + dt : 0;
      // Hurry in the direction of a dodge, but only shuffle for a nudge.
      const dodging = speed > wanted + 0.7 && !a.flight;
      const aim = dodging ? Math.atan2(dx, dz) : heading;
      a.yaw += turn(aim - a.yaw) * (1 - Math.exp(-(dodging ? 7 : 5) * dt));
      a.phase += Math.min(travel, 7 * dt) / a.scale;
      a.walk = damp(
        a.walk,
        clamp(speed / a.spec.speed, 0, 1) +
          clamp((speed - a.spec.speed) / a.spec.run, 0, 1) * 0.6,
        12,
        dt,
      );
      const bearing = turn(Math.atan2(player.x - a.x, player.z - a.z) - a.yaw);
      const curious =
        d < 5.5 && Math.abs(bearing) < 1.9 && a.act !== "nap" && !a.flight;
      a.look = damp(
        a.look,
        curious
          ? clamp(bearing, -0.8, 0.8)
          : a.act === "look"
            ? 0.5 * Math.sin(a.time * 0.9)
            : 0,
        6,
        dt,
      );
      const still = speed < a.spec.speed + 0.3;
      const eager = (name, rate = 5) =>
        damp(name[1], a.act === name[0] && still ? 1 : 0, rate, dt);
      a.dip = damp(
        a.dip,
        (a.act === "graze" || a.act === "peck") && still ? 1 : 0,
        5,
        dt,
      );
      a.rest = eager(["nap", a.rest], 3.5);
      a.sit = eager(["sit", a.sit]);
      a.roll = eager(["roll", a.roll], 3.5);
      a.tip = eager(["dabble", a.tip]);
      a.flap = damp(
        a.flap,
        a.flight || a.act === "flap" || (dodging && speed > 2) ? 1 : 0,
        9,
        dt,
      );
    }
  }
  return { animals, advance, greet };
}
