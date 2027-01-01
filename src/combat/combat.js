import { equipped, affinity, catalog } from "../gear/catalog.js";
import { MathUtils } from "three";
import * as forest from "../forest/trails.js";
import * as peaks from "../peaks/trails.js";
import * as caves from "../caves/map.js";
import { kinds, acts } from "./foes.js";

export const staffRadius = catalog.staff.radius;
const { damp, clamp } = MathUtils;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const ranged = (g) => kinds[g.kind].far;
// How keen the foes of a region are: how far they see, how far beyond
// their camp and from the courier they give chase, their pace in pursuit,
// the rest between blows and how many may attack together.
const wary = { sight: 8.5, leash: 11, lose: 17, pace: 1, rest: 1, near: 1 };
const keen = { sight: 13, leash: 38, lose: 30, pace: 1.3, rest: 0.6, near: 2 };
// Foes keep a few steps back from the town gate.
import * as farm from "../village/acres.js";
import * as marsh from "../swamp/trails.js";
const shelters = (area) =>
  Object.values(area.stations).map(([x, z]) => ({ x, z, r: 3.3 }));
const regions = [
  {
    ...forest,
    ...wary,
    limits: { ...forest.bounds, east: -47.5 },
    open: (p) => p.x < -44,
  },
  {
    ...peaks,
    ...wary,
    limits: { ...peaks.bounds, north: 47.5 },
    open: (p) => p.z > 44 && !caves.underground(p),
  },
  // Down in the deep roads they are fierce and hard to shake off.
  {
    ...caves,
    ...keen,
    fierce: true,
    limits: caves.bounds,
    open: caves.underground,
  },
  {
    ...wary,
    limits: farm.bounds,
    open: (p) => p.x > 65 && p.x < 105,
    havens: shelters(farm),
    pace: 1.28,
    sight: 6.6,
    leash: 6,
    camps: [
      { x: 70.5, z: -25, r: 3, foes: ["roller", "scrapper"], breed: "corn" },
      {
        x: 100,
        z: -25,
        r: 3,
        foes: ["roller", "roller", "slinger"],
        breed: "corn",
      },
    ],
  },
  {
    ...wary,
    limits: marsh.bounds,
    open: (p) => p.z < -56,
    havens: shelters(marsh),
    rest: 0.7,
    sight: 7,
    leash: 6,
    camps: [
      { x: 23, z: -76, r: 4, foes: ["bomber", "scrapper"], breed: "bog" },
      { x: -19, z: -55, r: 4, foes: ["bomber", "guard"], breed: "bog" },
    ],
  },
];
export const camps = regions.flatMap((region) =>
  region.camps.map((camp) => ({ ...camp, region })),
);
const sheltered = (p) =>
  regions.some(({ havens }) => havens.some((h) => apart(h, p) < h.r));
const down = (g) => g.act === "fall" || g.act === "gone";
const busy = (g) => g.act === "windup" || g.act === "strike";

// Only one with a sling or a bomb may attack at once. The others circle and
// wait for their turn.
const archers = 1;
const respawn = 80;

// Goblins, their missiles and the courier's blows, without any drawing.
// `clear(p, radius)` resolves collisions, `blocked` tests a sight line.
// `route(goal)` finds the way around corners, as a function of a position.
export function makeCombat({
  gear = new Set(),
  clear,
  blocked,
  route,
  random = Math.random,
}) {
  const goblins = [],
    shots = [],
    bombs = [];
  const sites = camps.slice();
  let events = [];
  camps.forEach((camp, c) => {
    camp.foes.forEach((kind, i) => {
      const a = (i / camp.foes.length) * Math.PI * 2 + c;
      const spread = kinds[kind].heavy ? 0.2 : 0.6;
      const home = {
        x: camp.x + Math.sin(a) * camp.r * spread,
        z: camp.z + Math.cos(a) * camp.r * spread,
      };
      const g = {
        id: goblins.length,
        kind,
        camp: c,
        breed: camp.breed,
        boss: !!camp.boss && i === 0,
        home,
        health: 0,
        fierce: !!camp.region.fierce,
      };
      goblins.push(g);
      rise(g);
    });
  });
  // Only permanent camps respawn. Their membership never changes, so
  // don't rescan the troop and build a new array per camp every frame.
  const crews = camps.map((_, c) => goblins.filter((g) => g.camp === c));
  const rest = camps.map(() => 0);
  let target = null,
    contact = null,
    danger = 0,
    lastSwing = 0;

  function rise(g) {
    Object.assign(g, {
      x: g.home.x,
      z: g.home.z,
      y: 0,
      yaw: g.id * 2.4,
      act: "idle",
      t: 0,
      walk: 0,
      phase: 0,
      flash: 0,
      lean: 0,
      look: 0,
      aggro: false,
      robbing: false,
      shieldUp: !!kinds[g.kind].guard,
      revived: false,
      cracked: 0,
      dash: null,
      aim: null,
      think: 0,
      time: g.id * 1.7,
      health: kinds[g.kind].health * (g.boss ? 2 : 1),
      shown: undefined,
      felt: 0,
      cool: 0.4,
      stun: 0,
      pushX: 0,
      pushZ: 0,
      wander: 2 + (g.id % 4),
      goal: g.home,
      mark: null,
    });
  }
  const say = (type, g, extra) =>
    events.push({ type, kind: g.kind, x: g.x, z: g.z, foe: g, ...extra });
  function begin(g, act) {
    g.act = act;
    g.t = 0;
    if (act !== "windup" && act !== "strike") g.mark = null;
  }
  function notice(g) {
    if (g.aggro || down(g)) return;
    g.aggro = true;
    begin(g, "alert");
    say("alert", g);
  }

  function reserveTrial(capacity = 6) {
    const camp = sites.length;
    sites.push({
      x: 500,
      z: 0,
      r: 16,
      region: {
        ...keen,
        lose: 45,
        sight: 38,
        leash: 35,
        havens: [],
        limits: { west: 484, east: 516, north: -16, south: 16 },
        open: (p) => p.x > 450,
      },
    });
    const crew = Array.from({ length: capacity }, () => {
      const g = {
        id: goblins.length,
        kind: "scrapper",
        camp,
        home: { x: 500, z: 0 },
        fierce: true,
      };
      goblins.push(g);
      rise(g);
      begin(g, "gone");
      return g;
    });
    return {
      crew,
      clear(local = false) {
        for (const g of crew) {
          g.aggro = false;
          begin(g, "gone");
        }
        if (!local) shots.length = bombs.length = 0;
        if (!local || crew.includes(target)) target = null;
      },
      spawn(list, breed, p, replay = false, center = 500, z = 0, radius = 0) {
        const field = breed === "raider";
        const large = center >= 700;
        if (large) {
          const site = sites[camp];
          site.x = center;
          site.z = z;
          Object.assign(site.region, {
            lose: 130,
            leash: 100,
            sight: 110,
            near: 4,
            limits: {
              west: center - (breed === "bone" ? 42 : 23),
              east: center + (breed === "bone" ? 42 : 23),
              north: z - 49,
              south: z + 49,
            },
          });
        }
        if (radius) {
          const site = sites[camp];
          site.arena = radius;
          Object.assign(site.region, {
            near: 3,
            open: (q) => apart(q, site) < radius + 4,
          });
        }
        if (field) {
          const site = sites[camp];
          site.x = center;
          site.z = z;
          Object.assign(site.region, {
            open: (q) => apart(q, site) < 20,
            near: 3,
            limits: {
              west: center - 12,
              east: center + 12,
              north: z - 12,
              south: z + 12,
            },
          });
        }
        list.forEach((kind, i) => {
          const g = crew[i],
            a = (i * 2 * Math.PI) / list.length;
          g.kind = kind;
          g.breed = breed;
          g.replay = replay;
          g.boss = list.length === 1;
          g.home = {
            x: center + Math.sin(a) * (large ? 16 : 11),
            z: z - Math.cos(a) * (large ? 17 : 11),
          };
          if (apart(g.home, p) < 5) g.home = { x: center + Math.sin(a) * 6, z };
          if (radius) {
            const distance = list.length === 1 ? radius * 0.38 : radius * 0.62;
            g.home = {
              x: center + Math.sin(a) * distance,
              z: z - Math.cos(a) * distance,
            };
          }
          if (field) {
            g.home = { x: center + Math.sin(a) * 6, z: z - Math.cos(a) * 6 };
            clear(g.home, kinds[kind].radius);
            g.victim = null;
            g.robbing = false;
          }
          rise(g);

          notice(g);
        });
      },
    };
  }
  // Reserve two rigs before the renderer counts the troop. A travelling
  // ambush uses the normal combat rules, but only the caravan can raise
  // or dismiss it. Its movable camp belongs to this game alone.
  function reserveRaid() {
    const camp = sites.length;
    const site = {
      x: 0,
      z: 0,
      r: 9,
      region: {
        ...wary,
        leash: 18,
        lose: 30,
        havens: [],
        limits: {
          west: -Infinity,
          east: Infinity,
          north: -Infinity,
          south: Infinity,
        },
        open: () => true,
      },
    };
    sites.push(site);
    const pair = [0, 1].map(() => {
      const g = {
        id: goblins.length,
        kind: "scrapper",
        camp,
        home: { x: 0, z: 0 },
        raider: true,
      };
      goblins.push(g);
      rise(g);
      begin(g, "gone");
      return g;
    });
    return {
      start({ x, z }, positions, merchant) {
        Object.assign(site, { x, z });
        pair.forEach((g, i) => {
          g.home = positions[i];
          rise(g);
          g.victim = merchant;
          g.robbing = !!merchant;
          g.yaw = Math.atan2(x - g.x, z - g.z);
          notice(g);
        });
      },
      get cleared() {
        return pair.every((g) => g.act === "gone");
      },
      dismiss() {
        for (const g of pair) {
          g.aggro = false;
          g.victim = null;
          begin(g, "gone");
          if (target === g) target = null;
        }
      },
    };
  }

  function damage(g, amount, from, heavy, periodic = false) {
    if (down(g)) return false;
    notice(g);
    const kind = kinds[g.kind];
    const dx = g.x - from.x,
      dz = g.z - from.z,
      d = Math.hypot(dx, dz) || 1;
    const facing =
      kind.guard === "all" ||
      Math.cos(wrap(Math.atan2(-dx, -dz) - g.yaw)) > 0.2;
    if (g.shieldUp && facing && !heavy) {
      g.pushX = (dx / d) * 1.6;
      g.pushZ = (dz / d) * 1.6;
      say("clank", g);
      return false;
    }
    const broken = g.shieldUp && facing;
    g.health = Math.round((g.health - amount) * 100) / 100;
    g.flash = 1;
    g.lean = 1;
    const weight = periodic ? 0 : kind.heavy ? 0.22 : heavy ? 1.5 : 1;
    g.pushX = (dx / d) * 4.6 * weight;
    g.pushZ = (dz / d) * 4.6 * weight;
    if (g.health <= 0) {
      if (g.breed === "zombie" && !g.revived && !heavy) {
        g.revived = true;
        g.health = Math.ceil(kind.health * 0.5);
        stun(g, 1.85);
        return true;
      }
      begin(g, "fall");
      say("fall", g, { coins: g.replay ? 0 : kind.coins });
      return true;
    }
    if (periodic) return true;
    say(broken ? "break" : "hit", g, { amount, heavy });
    if (broken) {
      // Crystal takes a while to grow back.
      g.cracked = kind.guard === "all" ? 7 : 0;
      stun(g, kind.guard === "all" ? 2.2 : 1.3);
    }
    // The brute shrugs it off and keeps coming.
    else if (g.act !== "stunned" && !kind.heavy) begin(g, "hurt");
    return true;
  }
  function stun(g, seconds) {
    if (down(g)) return;
    begin(g, "stunned");
    g.stun = kinds[g.kind].heavy ? seconds * 0.6 : seconds;
    g.dash = null;
    say("stun", g);
  }

  function strikeCourier(from, p, state) {
    if (veil > 0 || state.roll > 0 || state.lunge > 0 || state.scare > 0)
      return false;
    const dx = p.x - from.x,
      dz = p.z - from.z;
    // Protect the next moment even if two blows land in the same frame.
    state.scare = 0.01;
    events.push({ type: "ouch", x: p.x, z: p.z, dx, dz });
    return true;
  }

  let lastBurst = -1;
  const fields = [];
  let rolling = false,
    dodge,
    visual;
  function cast(piece, origin) {
    const area = {
      x: origin.x,
      z: origin.z,
      piece,
      life: piece.field,
      tick: 0.5,
    };
    if (piece.field) fields.push(area);
    visual?.(piece, area);
    return area;
  }
  function pulse(piece, origin, periodic = false, skip) {
    for (const g of goblins) {
      if (
        down(g) ||
        skip?.has(g) ||
        apart(g, origin) > piece.radius + kinds[g.kind].radius ||
        blocked(origin.x, origin.z, g.x, g.z)
      )
        continue;
      const factor = affinity(piece.element, g);
      if (piece.id === "well") {
        const d = apart(g, origin) || 1;
        const pull = Math.min(d * 4, 12);
        g.pushX = ((origin.x - g.x) * pull) / d;
        g.pushZ = ((origin.z - g.z) * pull) / d;
        continue;
      }
      skip?.add(g);
      if (piece.power) damage(g, piece.power * factor, origin, true, periodic);
      if (!periodic)
        visual?.(piece, g, factor, piece.id === "shock" ? origin : null);
      if (piece.stun) {
        notice(g);
        stun(g, piece.stun * factor);
      }
    }
  }
  const crossed = new Set();
  function spells(dt, p, state) {
    if (!rolling && state.roll) {
      dodge = equipped(gear, "ring");
      crossed.clear();
      if (dodge?.id === "ash") cast(dodge, p);
      if (dodge?.id === "shock") visual?.(dodge, p);
      if (dodge?.id === "nova") pulse(dodge, cast(dodge, p));
    }
    if (state.roll && dodge?.id === "shock") pulse(dodge, p, false, crossed);
    if (rolling && !state.roll && dodge?.id === "snow")
      pulse(dodge, cast(dodge, p));
    rolling = !!state.roll;
    for (let i = fields.length - 1; i >= 0; i--) {
      const f = fields[i];
      f.tick -= dt;
      f.life -= dt;
      if (apart(f, p) > 45 || f.life <= 0) {
        fields.splice(i, 1);
        continue;
      }
      if (f.tick <= 0) {
        f.tick += f.piece.id === "well" ? 0.16 : 0.65;
        pulse({ ...f.piece, power: 1, stun: 0 }, f, true);
      }
    }
  }
  // Test the current blow against everyone it could reach.
  function blows(p, state) {
    const { attack, swing, hit, lunge, facing } = state;
    const slam = attack === "slam";
    const piece = equipped(gear, slam ? "staff" : "sword");
    let live = false,
      amount = 1,
      heavy = false;
    if (attack === "slam") {
      live = swing !== lastSwing;
      if (live) events.push({ type: "slam", x: p.x, z: p.z });
      amount = piece?.power ?? 3;
      if (live && piece) cast(piece, p);
      heavy = true;
    } else if (attack === "lunge") {
      live = lunge > 0 || swing !== lastSwing;
      amount =
        2 +
        Math.round(
          ((piece?.charged ?? (piece?.power ?? 1) + 3) - 2) *
            (state.power ?? 0),
        );
      heavy = true;
    } else {
      live = hit > 0.14 && hit < 0.78;
      // The third swing of a combination knocks a shield aside.
      heavy = state.combo === 2 || !!piece?.breaker;
      amount = piece?.power ?? 1;
    }
    lastSwing = swing;
    if (!live) return;
    for (const g of goblins) {
      if (g.felt === swing || down(g)) continue;
      const { radius } = kinds[g.kind];
      const gap = apart(g, p) - radius;
      const flame = piece?.id === "staff" && slam;
      if (slam ? gap > (piece?.radius ?? 2.2) : gap > (piece?.reach ?? 1.65))
        continue;
      if (slam && piece && blocked(p.x, p.z, g.x, g.z)) continue;
      const off = Math.abs(wrap(Math.atan2(g.x - p.x, g.z - p.z) - facing));
      if (attack !== "slam" && gap > 0.2 && off > 1.25) continue;
      g.felt = swing;
      const factor = affinity(piece?.element, g);
      const landed = damage(g, amount * factor, p, heavy);
      if (landed && piece) visual?.(piece, g, factor);
      if (landed && piece?.id === "flare") {
        g.pushX *= 3;
        g.pushZ *= 3;
      }
      if (
        landed &&
        piece?.id === "cinder" &&
        attack === "lunge" &&
        lastBurst !== swing
      ) {
        lastBurst = swing;
        pulse({ ...piece, power: 2 }, cast(piece, g), false, new Set([g]));
      }
      if (landed && piece?.id === "rime" && state.combo === 2)
        stun(g, 1.7 * factor);
      // Only a direct player strike (including a shield block) can pick a
      // camera subject. Ignore chain lightning, deflections and enemy fire.
      if (!down(g) && (!contact || g === target)) contact = g;
      if (flame) events.push({ type: "boom", x: g.x, z: g.z });
      let source = g;
      for (let n = 0; n < (piece?.chain ?? 0); n++) {
        const other = goblins.find(
          (o) =>
            o !== source &&
            !down(o) &&
            o.felt !== swing &&
            apart(source, o) < 4 &&
            !blocked(source.x, source.z, o.x, o.z),
        );
        if (!other) break;
        other.felt = swing;
        const scale = affinity(piece.element, other);
        damage(other, 2 * scale, source, true);
        if (slam) stun(other, piece.stun * scale);
        events.push({ type: "bolt", x: source.x, z: source.z, to: other });
        visual?.(piece, other, scale, source);
        source = other;
      }
      if (slam && (!piece || piece.stun))
        stun(g, (piece?.stun ?? 1.8) * factor);
    }
    for (const s of shots) {
      if (s.friendly || apart(s, p) > 2.1) continue;
      const off = Math.abs(wrap(Math.atan2(s.x - p.x, s.z - p.z) - facing));
      if (attack !== "slam" && off > 1.5) continue;
      // Bat it straight back at whoever threw it.
      const d = apart(s, s.from) || 1;
      s.friendly = true;
      s.age = 0;
      s.vx = (15 * (s.from.x - s.x)) / d;
      s.vz = (15 * (s.from.z - s.z)) / d;
      events.push({ type: "deflect", x: s.x, z: s.z });
    }
  }

  function strike(g, p, state) {
    begin(g, "strike");
    const kind = kinds[g.kind];
    if (g.kind === "slinger") {
      const d = apart(g, p) || 1;
      shots.push({
        x: g.x,
        z: g.z,
        y: 1,
        vx: (9 * (p.x - g.x)) / d,
        vz: (9 * (p.z - g.z)) / d,
        age: 0,
        from: g,
        friendly: false,
      });
      if (g.breed === "bone") {
        // Twin soul stones straddle the courier. Both can be reflected.
        const shot = shots.pop();
        for (const a of [-0.12, 0.12])
          shots.push({
            ...shot,
            vx: 1.4 * (shot.vx * Math.cos(a) - shot.vz * Math.sin(a)),
            vz: 1.4 * (shot.vx * Math.sin(a) + shot.vz * Math.cos(a)),
          });
      }
      if (g.breed === "corn") {
        // Seed volleys fan out. Every kernel can be batted back.
        const seed = shots.at(-1);
        for (const side of [-0.38, 0.38])
          shots.push({
            ...seed,
            vx: seed.vx * Math.cos(side) - seed.vz * Math.sin(side),
            vz: seed.vz * Math.cos(side) + seed.vx * Math.sin(side),
          });
      }
      return say("sling", g);
    }
    if (kind.dash) {
      g.dash = { x: Math.sin(g.yaw), z: Math.cos(g.yaw), hit: false };
      return say("roll", g);
    }
    if (kind.far) {
      const { x, z } = g.mark;
      const rock = g.kind === "hurler";
      bombs.push({ from: { x: g.x, z: g.z }, x, z, t: 0, r: kind.area, rock });
      if (g.breed === "bog") {
        // A second fizzing pod cuts off one escape route.
        const pod = { ...bombs.at(-1), x: x + (g.id % 2 ? 3 : -3) };
        clear(pod, 0.25);
        bombs.push(pod);
      }
      return say("lob", g);
    }
    say(kind.heavy ? "stomp" : "swipe", g, { at: { ...g.mark } });
    // A trapped traveller flinches but can't die while waiting for help.
    if (g.victim && apart(g.mark, g.victim) < kind.area + 0.32) {
      g.victim.hit = 1;
      say("raid-hit", g, { at: { ...g.mark } });
    }
    // A well-timed jump clears the ground shock of the great club.
    if (g.boss) {
      // Mist Court leaves two fizzing pods, Ember Vault calls down rocks.
      // The other two bosses scatter seeds in a fan or a rotating circle.
      if (g.breed === "bone") {
        // The crowned hammer calls down a cross of delayed impacts.
        for (const [dx, dz] of [
          [0, 0],
          [3, 0],
          [-3, 0],
          [0, 3],
          [0, -3],
        ])
          bombs.push({
            from: { x: g.x, z: g.z },
            x: g.mark.x + dx,
            z: g.mark.z + dz,
            t: 0,
            r: 1.65,
            rock: true,
          });
      } else if (g.breed === "bog" || (g.kind === "colossus" && !g.breed)) {
        for (const s of [-1, 1]) {
          const pod = {
            from: { x: g.x, z: g.z },
            x: p.x + 2.6 * s,
            z: p.z,
            t: 0,
            r: 1.8,
            rock: g.kind === "colossus",
          };
          clear(pod, 0.25);
          bombs.push(pod);
        }
      } else
        for (let i = 0; i < 6; i++) {
          const a =
            g.breed === "corn"
              ? g.yaw + (i - 2.5) * 0.36
              : (i * Math.PI) / 3 + g.time;
          shots.push({
            x: g.x,
            z: g.z,
            y: 1,
            vx: 6 * Math.sin(a),
            vz: 6 * Math.cos(a),
            age: 0,
            from: g,
            friendly: false,
          });
        }
    }
    if (kind.heavy && p.y > 0.55) return;
    if (apart(g.mark, p) < kind.area + 0.32) strikeCourier(g, p, state);
  }

  // Around corners take the way that the tunnels allow. All pursuers share
  // one map to the courier, renewed as he moves on.
  let hunted = null,
    huntedAt = null;
  function pursue(p) {
    if (!huntedAt || apart(huntedAt, p) > 2) {
      huntedAt = { x: Math.round(p.x), z: Math.round(p.z) };
      hunted = route(huntedAt);
    }
    return hunted;
  }
  function travel(g, goal, dt, pace, way) {
    // On open ground they simply run straight ahead.
    if (!route || !g.fierce || !blocked(g.x, g.z, goal.x, goal.z))
      return walk(g, goal, dt, pace);
    g.think -= dt;
    if (!g.aim || g.think <= 0 || apart(g, g.aim) < 0.5) {
      g.aim = way()(g);
      g.think = 0.3 + 0.02 * (g.id % 8);
    }
    walk(g, g.aim, dt, pace);
    return false;
  }

  function walk(g, goal, dt, pace = 1, face = null) {
    const dx = goal.x - g.x,
      dz = goal.z - g.z,
      d = Math.hypot(dx, dz);
    if (d < 0.15) return true;
    const step = Math.min(d, kinds[g.kind].speed * pace * dt);
    const x = g.x,
      z = g.z;
    g.x += (dx / d) * step;
    g.z += (dz / d) * step;
    settle(g);
    const moved = Math.hypot(g.x - x, g.z - z);
    // Slide around a trunk instead of leaning on it.
    if (moved < step * 0.4) {
      const side = g.id % 2 ? 1 : -1;
      g.x += (side * dz * step) / d;
      g.z -= (side * dx * step) / d;
      settle(g);
    }
    g.moving = pace;
    turn(g, face ?? Math.atan2(dx, dz), dt, 9);
    return false;
  }
  function turn(g, yaw, dt, rate) {
    g.yaw += wrap(yaw - g.yaw) * (1 - Math.exp(-rate * dt));
  }
  function settle(g) {
    const { radius } = kinds[g.kind];
    clear(g, radius);
    const site = sites[g.camp];
    if (site.arena) {
      const k = Math.max(1, apart(g, site) / (site.arena - radius));
      g.x = site.x + (g.x - site.x) / k;
      g.z = site.z + (g.z - site.z) / k;
    }
    const { limits, havens } = site.region;
    g.x = clamp(g.x, limits.west + radius, limits.east - radius);
    g.z = clamp(g.z, limits.north + radius, limits.south - radius);
    for (const h of havens) {
      const d = apart(g, h),
        r = h.r + radius;
      if (d >= r || !d) continue;
      g.x = h.x + ((g.x - h.x) * r) / d;
      g.z = h.z + ((g.z - h.z) * r) / d;
    }
  }

  // Bowl along the lane until it ends, or a rock stops the show.
  function bowl(g, p, dt, state) {
    const { dash, strike: length, radius } = kinds[g.kind];
    const steps = Math.ceil((dash * dt) / length / 0.3);
    const step = (dash * dt) / length / steps;
    for (let i = 0; i < steps && g.dash; i++) {
      const x = g.x,
        z = g.z;
      g.x += g.dash.x * step;
      g.z += g.dash.z * step;
      settle(g);
      const moved = (g.x - x) * g.dash.x + (g.z - z) * g.dash.z;
      if (!g.dash.hit && p.y < 0.7 && apart(g, p) < radius + 0.5)
        g.dash.hit = strikeCourier({ x, z }, p, state);
      if (moved < step * 0.3) stun(g, 1.6);
    }
  }

  function fight(g, p, dt, attackers) {
    const kind = kinds[g.kind],
      { pace, near } = sites[g.camp].region;
    const sprint =
      (g.breed === "bone" || g.breed === "spider") &&
      g.kind === "scrapper" &&
      apart(g, p) > 4;
    const speed =
      g.breed === "zombie"
        ? Math.sin(g.time * 2.45) > 0.62
          ? 2.05
          : 0.56
        : sprint
          ? 1.65
          : 1;
    const chase = () => travel(g, p, dt, speed * pace, () => pursue(p));
    const d = apart(g, p),
      toward = Math.atan2(p.x - g.x, p.z - g.z);
    g.cool -= dt;
    const far = ranged(g);
    const free = far ? attackers.far < archers : attackers.near < near;
    const gap = d - (far ? 0 : kind.radius);
    if (far) {
      const seen = !blocked(g.x, g.z, p.x, p.z);
      if (d < 3.4) {
        const away = { x: 2 * g.x - p.x, z: 2 * g.z - p.z };
        walk(g, away, dt, 0.85, toward);
      } else if (d > kind.reach || !seen) chase();
      else turn(g, toward, dt, 8);
      if (!free || g.cool > 0 || d > kind.reach + 0.8 || !seen) return;
    } else {
      if (gap > kind.reach * 0.8 && (free || gap > 3.4)) chase();
      else if (!free && gap < 2.7)
        walk(g, { x: 2 * g.x - p.x, z: 2 * g.z - p.z }, dt, 0.6, toward);
      else if (!free) {
        const side = g.id % 2 ? 1.3 : -1.3;
        const at = toward + Math.PI + side;
        const ring = {
          x: p.x + Math.sin(at) * 3.4,
          z: p.z + Math.cos(at) * 3.4,
        };
        walk(g, ring, dt, 0.55, toward);
      } else turn(g, toward, dt, 9);
      if (!free || g.cool > 0 || gap > kind.reach) return;
    }
    attackers[far ? "far" : "near"]++;
    begin(g, "windup");
    say("windup", g);
  }

  function think(g, p, dt, attackers, state) {
    const kind = kinds[g.kind],
      camp = sites[g.camp];
    if (g.act === "windup") {
      g.t = Math.min(1, g.t + dt / kind.windup);
      // Commit to a spot near the end. That's the moment to step aside.
      if (g.t < 0.66 || !g.mark) {
        turn(g, Math.atan2(p.x - g.x, p.z - g.z), dt, 8);
        const reach = Math.min(kind.radius + kind.reach * 0.62, apart(g, p));
        g.mark = kind.dash
          ? { x: g.x, z: g.z, lane: kind.dash, yaw: g.yaw }
          : kind.far
            ? { x: p.x, z: p.z }
            : {
                x: g.x + Math.sin(g.yaw) * reach,
                z: g.z + Math.cos(g.yaw) * reach,
              };
        g.mark.r = kind.area;
      }
      if (g.t === 1) return "strike";
      return;
    }
    if (g.act === "stunned") {
      g.t += dt / g.stun;
      if (g.t >= 1) begin(g, "chase");
      return;
    }
    if (g.dash && g.act === "strike") bowl(g, p, dt, state);
    const length = (g.act === "strike" && kind.strike) || acts[g.act];
    if (length) {
      g.t += dt / length;
      if (g.t < 1) return;
      if (g.act === "strike") {
        g.dash = null;
        g.cool = ((ranged(g) ? 1.5 : 0.7) + random() * 0.9) * camp.region.rest;
        return void begin(g, "recover");
      }
      return void begin(g, "chase");
    }
    g.t += dt;
    if (g.act === "chase") {
      const { leash, lose } = camp.region;
      if (
        sheltered(p) ||
        apart(camp, p) > camp.r + leash ||
        apart(g, p) > lose
      ) {
        g.aggro = false;
        return void begin(g, "retreat");
      }
      return void fight(g, p, dt, attackers);
    }
    if (g.act === "retreat") {
      g.back ??= () => (g.wayHome ??= route(g.home));
      if (travel(g, g.home, dt, 0.7, g.back) || g.t > (g.fierce ? 40 : 14)) {
        g.health = kind.health * (g.boss ? 2 : 1);
        begin(g, "idle");
      }
      return;
    }
    g.wander -= dt;
    if (g.wander < 0) {
      const a = random() * Math.PI * 2,
        r = random() * (camp.r - 1.5);
      g.goal = { x: camp.x + Math.sin(a) * r, z: camp.z + Math.cos(a) * r };
      g.wander = 4 + random() * 5;
    }
    walk(g, g.goal, dt, 0.4);
  }

  // Sweep around the last facing, independent of where the courier goes.
  function confuse(g, dt) {
    if (g.act !== "confused") {
      g.aggro = false;
      g.dash = g.aim = null;
      g.think = 0;
      g.searchYaw = g.yaw;
      begin(g, "confused");
    }
    g.t += dt;
    g.yaw = g.searchYaw + Math.sin(g.t * 5) * (g.id % 2 ? 1 : -1);
  }

  let veil = 0;
  function advance(dt, p, state, cart) {
    contact = null;
    if (dt <= 0) return;
    spells(dt, p, state);
    veil = dodge?.id === "ring" && state.roll ? 1.6 : Math.max(0, veil - dt);
    if (
      state.hit ||
      state.lunge ||
      (state.attack === "slam" && state.swing !== lastSwing)
    )
      veil = 0;
    const hidden = veil > 0 || sheltered(p);
    blows(p, state);

    const attackers = { near: 0, far: 0 };
    for (const g of goblins)
      if (busy(g)) attackers[ranged(g) ? "far" : "near"]++;
    let near = 0;
    for (const g of goblins) {
      if (g.act === "gone") continue;
      const d = apart(g, p);
      if (d > 48 && !g.aggro && g.act !== "fall") continue;
      g.time += dt;
      g.flash = Math.max(0, g.flash - dt * 6);
      g.lean = damp(g.lean, 0, 7, dt);
      g.moving = 0;
      if (g.act === "fall") {
        g.t += dt / acts.fall;
        if (g.t >= 1) {
          begin(g, "gone");
          say("poof", g);
          if (goblins.every((o) => o.camp !== g.camp || o.act === "gone")) {
            rest[g.camp] = 0;
            say("cleared", g);
          }
        }
      } else if (veil && !g.robbing && (g.aggro || g.act === "confused")) {
        confuse(g, dt);
      } else {
        if (g.act === "confused") {
          // A fresh sighting must pass the usual range and line-of-sight tests.
          g.goal = g.home;
          g.wander = 4;
          begin(g, "idle");
        }
        const calm = !g.aggro && g.act !== "retreat";
        const { sight, open, fierce } = sites[g.camp].region;
        if (calm && !hidden && d < sight && open(p)) {
          if (!blocked(g.x, g.z, p.x, p.z)) {
            if (fierce) say("growl", g);
            for (const o of goblins)
              if (o.camp === g.camp && apart(o, g) < sight + 2) notice(o);
          }
        }
        // One robber turns on an approaching courier sooner. A blow
        // draws the other off the merchant too. The committed warning
        // circle stays put even if the target changes at the last moment.
        // A robber already fighting a merchant can keep doing so. Never
        // switch back to the courier based on distance during the veil.
        if (!veil)
          g.robbing =
            !!g.victim &&
            g.health === kinds[g.kind].health &&
            d > (g.breed === "raider" ? 2.4 : g.id % 2 ? 3 : 8);
        if (
          think(g, g.robbing ? g.victim : p, dt, attackers, state) === "strike"
        )
          strike(g, p, state);
      }
      if (g.pushX || g.pushZ) {
        g.x += g.pushX * dt;
        g.z += g.pushZ * dt;
        const k = Math.exp(-8 * dt);
        g.pushX *= k;
        g.pushZ *= k;
        if (Math.hypot(g.pushX, g.pushZ) < 0.05) g.pushX = g.pushZ = 0;
        settle(g);
      }
      if (down(g)) continue;
      const { radius } = kinds[g.kind];
      const part = (x, z, r) => {
        const dx = g.x - x,
          dz = g.z - z,
          gap = Math.hypot(dx, dz);
        if (gap >= r || !gap) return;
        g.x = x + (dx * r) / gap;
        g.z = z + (dz * r) / gap;
        settle(g);
      };
      for (const o of goblins)
        if (o !== g && !down(o) && Math.abs(o.x - g.x) < 2)
          part(o.x, o.z, radius + kinds[o.kind].radius);
      if (!veil && p.y < 1 && !g.dash) part(p.x, p.z, radius + 0.42);
      part(cart.x, cart.z, radius + 1.05);
      if (g.victim) {
        part(g.victim.x, g.victim.z, radius + 0.44);
        if (g.victim.axle) part(g.victim.axle.x, g.victim.axle.z, radius + 1);
      }
      g.walk = damp(g.walk, g.moving, 12, dt);
      g.phase +=
        g.moving *
        kinds[g.kind].speed *
        dt *
        (kinds[g.kind].radius > 0.5 ? 3.5 : 4.5);
      g.y = g.act === "alert" ? 0.5 * Math.sin(Math.PI * clamp(g.t, 0, 1)) : 0;
      g.cracked = Math.max(0, g.cracked - dt);
      g.shieldUp =
        !!kinds[g.kind].guard &&
        !g.cracked &&
        ["idle", "alert", "chase"].includes(g.act);
      if (g.aggro && d < 15) near++;
    }

    fly(dt, p, state);
    burn(dt, p, state);

    // Camps fill up again once the courier is well away.
    camps.forEach((camp, c) => {
      const crew = crews[c];
      if (!crew.some((g) => g.act === "gone") || apart(camp, p) < 30) return;
      rest[c] += dt;
      if (rest[c] < respawn) return;
      rest[c] = 0;
      for (const g of crew) if (g.act === "gone") rise(g);
    });

    const threat = near
      ? Math.min(1, 0.4 + 0.2 * near) * (caves.underground(p) ? 1.3 : 1)
      : 0;
    danger = damp(danger, threat, 2.5, dt);
    if (danger < 0.01) danger = 0;
    if (veil) {
      // A reflected shot or friendly fire can alert a foe after its turn.
      for (const g of goblins)
        if (g.aggro && !g.robbing && !down(g)) confuse(g, 0);
      target = null;
    } else aimAt(p, state);
  }

  function fly(dt, p, state) {
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i];
      s.age += dt;
      let done = s.age > 1.7;
      const steps = Math.ceil((Math.hypot(s.vx, s.vz) * dt) / 0.4);
      for (let j = 0; j < steps && !done; j++) {
        const x = s.x,
          z = s.z;
        s.x += (s.vx * dt) / steps;
        s.z += (s.vz * dt) / steps;
        if (blocked(x, z, s.x, s.z)) done = true;
        else if (s.friendly) {
          const g = goblins.find(
            (o) => !down(o) && apart(o, s) < kinds[o.kind].radius + 0.35,
          );
          if (g) {
            damage(g, 2, s, true);
            done = true;
          }
        } else if (!veil && apart(s, p) < 0.55 && p.y < 1.2) {
          done = true;
          strikeCourier({ x: s.x - s.vx, z: s.z - s.vz }, p, state);
        }
      }
      s.y = 1 + 0.3 * Math.sin(Math.min(1, s.age * 1.4) * Math.PI);
      if (!done) continue;
      events.push({ type: "acorn", x: s.x, z: s.z });
      shots.splice(i, 1);
    }
  }
  function burn(dt, p, state) {
    for (let i = bombs.length - 1; i >= 0; i--) {
      const b = bombs[i];
      const landed = b.rock || b.t >= 0.36;
      // Airborne for the first third, then a second or so of fizzing.
      b.t += dt / (b.rock ? 1.15 : 1.9);
      if (!landed && b.t >= 0.36) events.push({ type: "fuse", x: b.x, z: b.z });
      if (b.t < 1) continue;
      bombs.splice(i, 1);
      events.push({ type: b.rock ? "crash" : "boom", x: b.x, z: b.z });
      if (apart(b, p) < b.r + 0.2 && p.y < 1.3) strikeCourier(b, p, state);
      // Careless goblins get caught as well.
      for (const g of goblins)
        if (!down(g) && apart(b, g) < b.r + 0.2) damage(g, 2, b, true);
    }
  }

  // Prefer whoever is close and ahead, and stay with them.
  function aimAt(p, state) {
    let best = Infinity,
      next = null;
    for (const g of goblins) {
      if (down(g) || !g.aggro) continue;
      const d = apart(g, p);
      if (d > 11) continue;
      const off = Math.abs(
        wrap(Math.atan2(g.x - p.x, g.z - p.z) - state.facing),
      );
      // A raised club matters more than whoever is merely standing around.
      const threat = (busy(g) ? 2.2 : 0) + (kinds[g.kind].heavy ? 1.2 : 0);
      const score = d + off * 1.3 - threat - (g === target ? 1.6 : 0);
      if (score < best) {
        best = score;
        next = g;
      }
    }
    target = next;
  }

  return {
    goblins,
    camps: sites,
    reserveRaid,
    reserveTrial,
    shots,
    bombs,
    advance,
    fields,
    set visual(fn) {
      visual = fn;
    },
    get contact() {
      return contact;
    },
    get target() {
      return (
        target && {
          x: target.x,
          z: target.z,
          radius: kinds[target.kind].radius,
          foe: target,
        }
      );
    },
    get invisible() {
      return veil > 0;
    },
    get danger() {
      return danger;
    },
    // Everything that happened since the last call.
    take() {
      const list = events;
      events = [];
      return list;
    },
  };
}
