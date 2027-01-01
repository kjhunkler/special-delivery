import { zombie, zombieCrown } from "../wild/zombie.js";
import { critter } from "../wild/critters.js";
import { makeSkeleton, skeletonModel } from "./skeletons.js";
import * as T from "three";
import { ground } from "../terrain.js";
import {
  goblinModel,
  leafGeometry,
  makeGoblin,
  puffGeometry,
  starGeometry,
} from "./goblin-models.js";
import {
  apply as applyGolem,
  bump,
  chipGeometry,
  golemModel,
  makeGolem,
  mix,
  pose as poseGolem,
  still,
} from "./golem-models.js";
import { kinds } from "./foes.js";

const { PI, sin, cos, abs, max, min, hypot } = Math;
const { clamp, damp, smoothstep, lerp } = T.MathUtils;
const range = 45,
  shadows = 19,
  // New bodies per frame, so that arriving among many never stalls.
  newcomers = 2;

// A pose is a flat set of numbers. For the right arm: rx swings it forward
// when negative, rz out to the side, ry twists and re bends the elbow. The
// left arm is lx to le. Ears rise and fold, brows go from worried (-1) to
// angry (1), lids from open to shut.
const rest = {
  drop: 0,
  lift: 0,
  roll: 0,
  squash: 0,
  tx: 0.06,
  ty: 0,
  tz: 0,
  hx: 0,
  hy: 0,
  hz: 0,
  rx: -0.15,
  ry: 0,
  rz: 0.25,
  re: -0.5,
  lx: -0.15,
  ly: 0,
  lz: 0.25,
  le: -0.5,
  hipR: -0.2,
  kneeR: 0.4,
  hipL: -0.2,
  kneeL: 0.4,
  splay: 0.1,
  ear: 0.25,
  fold: 0.15,
  brow: 0.35,
  arch: 0,
  lid: 0.2,
  mouth: 1,
  gx: 0,
  gy: 0,
  grip: 0,
  side: 0,
  sx: 0,
  sy: 0.9,
  dizzy: 0,
  ammo: 1,
};
const names = Object.keys(rest),
  stony = Object.keys(still);

const crouch = { hipR: -0.55, kneeR: 1, hipL: -0.55, kneeL: 1 };
const lunge = { hipR: 0.45, kneeR: 0.35, hipL: -0.75, kneeL: 0.65 };
const scared = {
  brow: -1,
  arch: 0.6,
  lid: 0,
  mouth: 1.7,
  ear: -0.35,
  fold: 0.9,
};
const angry = { brow: 1, arch: -0.3, lid: 0.18, ear: 0.5, fold: 0.35 };

const stances = {
  slinger: {
    idle: { rx: -0.5, rz: 0.35, re: -1.5, lx: -0.2, le: -0.8 },
    ready: { rx: -0.7, rz: 0.5, re: -1.2, lx: -0.6, le: -1, tx: 0.18 },
    windup: {
      rx: -3,
      rz: 0.3,
      re: -0.1,
      lx: -1.45,
      lz: 0.05,
      le: -0.1,
      tx: -0.18,
      ty: -0.3,
      hy: 0.3,
      hx: 0.05,
      mouth: 1.5,
      hipR: 0.3,
      hipL: -0.5,
      splay: 0.2,
    },
    strike: {
      ...lunge,
      rx: -1.15,
      rz: -0.1,
      re: -0.05,
      lx: 0.7,
      lz: 0.6,
      le: -0.5,
      tx: 0.5,
      ty: 0.45,
      hx: -0.4,
      hy: -0.4,
      mouth: 2.2,
      ammo: 0,
    },
    spent: { rx: -0.4, rz: 0.3, re: -1.5, lx: -0.25, lz: 0.2, le: -0.5 },
  },
  scrapper: {
    idle: { rx: -0.45, rz: 0.4, re: -1.8, lx: 0.1, lz: 0.35, grip: -0.1 },
    ready: {
      rx: -0.9,
      rz: 0.55,
      re: -1.5,
      lx: -0.6,
      lz: 0.5,
      le: -1.2,
      tx: 0.25,
      hx: -0.2,
    },
    windup: {
      ...lunge,
      rx: -2.75,
      rz: 0.3,
      re: -0.3,
      grip: 1.2,
      lx: -1.3,
      lz: 0.45,
      le: -0.4,
      tx: -0.3,
      ty: -0.35,
      hx: 0.15,
      hy: 0.3,
      mouth: 2.1,
    },
    strike: {
      hipR: 0.6,
      kneeR: 0.4,
      hipL: -0.95,
      kneeL: 0.95,
      rx: -1.15,
      rz: -0.1,
      re: -0.1,
      grip: 0.8,
      lx: 0.75,
      lz: 0.6,
      le: -0.3,
      tx: 0.6,
      ty: 0.3,
      hx: -0.55,
      mouth: 2.3,
    },
    spent: { lx: -0.55, lz: -0.05, le: -0.35 },
  },
  guard: {
    idle: {
      rx: -0.1,
      rz: 0.25,
      re: -0.6,
      grip: 0.9,
      lx: -0.4,
      lz: 0.35,
      le: -0.8,
      sy: 0.75,
    },
    ready: {
      ...crouch,
      rx: 0.15,
      rz: 0.5,
      re: -1.35,
      grip: 0.1,
      tx: 0.2,
      hx: -0.15,
      ty: -0.2,
      hy: 0.2,
      splay: 0.2,
    },
    windup: {
      hipR: 0.1,
      kneeR: 0.9,
      hipL: -0.95,
      kneeL: 1.15,
      splay: 0.25,
      rx: -2.35,
      rz: 0.7,
      re: -0.55,
      grip: 1.1,
      lx: -1.02,
      lz: -0.4,
      le: -0.35,
      sy: 0.0,
      sx: -0.1,
      tx: 0.12,
      ty: -0.45,
      hy: 0.45,
      hx: 0.1,
      brow: 1.2,
      mouth: 1.2,
    },
    strike: {
      ...lunge,
      rx: -1.35,
      rz: 0,
      re: -0.05,
      grip: 1.0,
      lx: 0.1,
      lz: 0.95,
      le: -0.7,
      sy: 1.2,
      tx: 0.5,
      ty: 0.6,
      hx: -0.4,
      hy: -0.5,
      mouth: 2.2,
    },
    spent: { lx: -0.3, lz: 0.4, le: -0.4, sy: 0.9, sx: 0.4 },
  },
  bomber: {
    idle: {
      rx: -0.45,
      rz: 0.3,
      re: -1.75,
      ry: 0.45,
      lx: -0.45,
      lz: 0.3,
      le: -1.75,
      ly: 0.45,
      ammo: 0,
    },
    ready: {
      rx: -0.7,
      rz: 0.6,
      re: -1.2,
      lx: -0.7,
      lz: 0.6,
      le: -1.2,
      ammo: 0,
    },
    windup: {
      rx: -2.85,
      rz: 0.12,
      re: -0.25,
      lx: -2.85,
      lz: 0.12,
      le: -0.25,
      tx: -0.2,
      hx: -0.1,
      gy: 0.35,
      splay: 0.28,
      mouth: 2,
      brow: 0.7,
    },
    strike: {
      ...lunge,
      rx: -1.2,
      rz: 0.1,
      re: -0.05,
      lx: -1.2,
      lz: 0.1,
      le: -0.05,
      tx: 0.55,
      hx: -0.4,
      mouth: 2.2,
      ammo: 0,
    },
    spent: { rx: -0.6, re: -0.3, lx: -0.6, le: -0.3, ammo: 0 },
  },
  brute: {
    idle: { rx: -0.55, rz: 0.35, re: -1.65, lx: 0.05, lz: 0.35, le: -0.45 },
    ready: {
      rx: -0.7,
      rz: 0.4,
      re: -1.6,
      lx: -0.4,
      lz: 0.45,
      le: -0.8,
      tx: 0.2,
      hx: -0.15,
      hipR: -0.3,
      kneeR: 0.55,
      hipL: -0.3,
      kneeL: 0.55,
    },
    windup: {
      hipR: 0.25,
      kneeR: 0.3,
      hipL: -0.45,
      kneeL: 0.45,
      splay: 0.22,
      rx: -2.75,
      rz: 0.12,
      re: -0.35,
      grip: 1.25,
      lx: -2.45,
      lz: 0.05,
      le: -0.6,
      tx: -0.3,
      hx: 0.25,
      mouth: 2.6,
    },
    strike: {
      hipR: 0.35,
      kneeR: 0.55,
      hipL: -0.95,
      kneeL: 1.1,
      splay: 0.22,
      rx: -0.95,
      rz: -0.3,
      re: -0.1,
      grip: 0.5,
      lx: -0.85,
      lz: -0.1,
      le: -0.35,
      tx: 0.72,
      hx: -0.55,
      mouth: 2.3,
    },
    spent: { mouth: 1.8 },
  },
};

const golem = (kind) => kinds[kind].family === "golem";
// How much further than a goblin the large ones reach around themselves.
const girth = { brute: 0.55, colossus: 0.8, hurler: 0.15, crystal: 0.1 };
const twirls = 5;

export function makeTroop(scene, foes) {
  // Built when a foe first comes within range.
  const rigs = foes.map(() => null);
  const white = (color, extra) =>
    new T.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
  function flurry(name, geometry, material, count) {
    const mesh = new T.InstancedMesh(geometry, material, count);
    mesh.name = name;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.count = 0;
    mesh.visible = mesh.frustumCulled = false;
    mesh.raycast = () => {};
    scene.add(mesh);
    return mesh;
  }
  const stars = flurry(
    "Goblin stars",
    starGeometry(),
    white(0xffdf4d, { emissive: 0xffb521, emissiveIntensity: 0.75 }),
    96,
  );
  const puffs = flurry(
    "Goblin smoke",
    puffGeometry(),
    white(0xd9cdb6, { emissive: 0x6d6558, emissiveIntensity: 0.3 }),
    128,
  );
  const plain = new T.Color(1, 1, 1),
    violet = new T.Color(0x8a2cff).multiplyScalar(2.6);
  for (let i = 0; i < 128; i++) puffs.setColorAt(i, plain);
  const leaves = flurry(
    "Goblin leaves",
    leafGeometry(),
    white(0x86b83a, { side: T.DoubleSide }),
    96,
  );
  const chips = flurry("Golem chips", chipGeometry(), white(0xffffff), 128);

  const p = { ...rest },
    q = { ...still };
  const frustum = new T.Frustum(),
    projection = new T.Matrix4(),
    bounds = new T.Sphere(),
    matrix = new T.Matrix4(),
    point = new T.Vector3(),
    size = new T.Vector3(),
    spin = new T.Quaternion(),
    chain = new T.Quaternion(),
    turn = new T.Quaternion(),
    euler = new T.Euler();

  function build(g, i) {
    if (g.breed === "zombie") return zombie(scene, g);
    if (g.breed === "crab" || g.breed === "spider") return critter(scene, g);
    const shade = 0.94 + ((i * 0.37) % 1) * 0.12,
      warm = 0.95 + ((i * 0.61) % 1) * 0.1;
    const stone = golem(g.kind);
    const rig = (
      g.breed === "bone" ? makeSkeleton : stone ? makeGolem : makeGoblin
    )(
      scene,
      g.kind,
      g.breed === "corn"
        ? new T.Color(1.7, 0.94, 0.34)
        : g.breed === "bog"
          ? new T.Color(0.42, 1.25, 1.7)
          : new T.Color(shade * warm, shade, shade * (1.95 - warm) * 0.95),
      g.fierce === true,
    );
    rig.breed = g.breed;
    rig.hero.visible = false;
    rig.seed = Number.isFinite(g.id) ? g.id : i;
    rig.stone = stone;
    rig.last = { ...(stone ? still : rest) };
    rig.from = { ...rig.last };
    rig.fade = 1;
    rig.key = "";
    return rig;
  }

  function add(mesh, x, y, z, scale, rx = 0, ry = 0, rz = 0) {
    if (mesh.count >= mesh.instanceMatrix.count || scale < 0.002) return;
    spin.setFromEuler(euler.set(rx, ry, rz, "YXZ"));
    matrix.compose(point.set(x, y, z), spin, size.setScalar(scale));
    if (mesh === puffs) mesh.setColorAt(mesh.count, plain);
    mesh.setMatrixAt(mesh.count++, matrix);
  }
  const tint = new T.Color();
  function chip(g, i, ...at) {
    const { count } = chips,
      { stone, shine } = rigs[g].model.build;
    add(chips, ...at);
    if (chips.count > count)
      chips.setColorAt(count, tint.set(i % 4 ? stone[i % 3] : shine));
  }

  // Fierce ones pant violet breath and trail wisps of it in pursuit.
  function fume(g, rig, floor, shrink) {
    const { crown } = rig.model,
      { seed } = rig,
      time = g.time ?? 0,
      yaw = g.yaw ?? 0,
      big = crown ** 0.7,
      { radius } = kinds[g.kind];
    for (let i = 0; i < 4; i++) {
      const breath = !i,
        u = (time * (breath ? 1.1 : 0.9) + i / 3 + seed * 0.37) % 1,
        side = breath ? 0 : (i - 2) * radius * 0.7 + 0.1 * sin(time * 3 + i),
        f = breath ? radius + 0.35 + 0.6 * u : -radius * 0.7 - u * 1.3,
        fade = breath ? 0.6 : clamp(g.walk ?? 0, 0, 1);
      const { count } = puffs;
      add(
        puffs,
        g.x + sin(yaw) * f + cos(yaw) * side,
        floor + (g.y ?? 0) + crown * (breath ? 0.5 : 0.4 + 0.1 * i) + 0.25 * u,
        g.z + cos(yaw) * f - sin(yaw) * side,
        0.085 * big * sin(PI * u ** 0.6) * fade * shrink,
        u * 2 + i,
        i * 2 + seed,
      );
      if (puffs.count > count) puffs.setColorAt(count, violet);
    }
  }

  function idle(g, seed, time) {
    const brute = g.kind === "brute";
    const breath = sin(time * 2.1 + seed);
    p.tx += 0.025 * breath;
    p.squash -= 0.012 * breath;
    p.rz += 0.03 * breath;
    p.lz += 0.03 * breath;
    const beat = 4.6,
      clock = time / beat + seed * 0.37;
    const q = clock - Math.floor(clock),
      k = bump(q, 0.12, 0.9, 0.16);
    const trick = (((Math.floor(clock) + seed) % 4) + 4) % 4;
    if (trick === 0) {
      // Scratch the head, or the belly for a big one.
      mix(
        p,
        brute
          ? { lx: -0.75, ly: -0.5, lz: -0.1, le: -1.35 }
          : { lx: -2.3, lz: 0.55, ly: -0.3, le: -1.5, hz: 0.28, lid: 0.55 },
        k,
      );
      p.le += k * 0.22 * sin(time * 17);
      p.ear += k * 0.1 * sin(time * 17);
      p.brow -= k * 0.8;
    } else if (trick === 1) {
      // Nod off, then jolt awake.
      mix(
        p,
        { hx: 0.42, lid: 0.95, ear: -0.35, fold: 0.5, brow: -0.2, mouth: 0.7 },
        k,
      );
      p.tz += k * 0.11 * sin(time * 1.5);
      p.hz += k * 0.12 * sin(time * 1.5 - 0.6);
      p.lift += 0.05 * bump(q, 0.88, 0.97, 0.4);
    } else if (trick === 2) {
      // Sniff the air.
      mix(p, { hx: -0.38, lid: 0.7, ear: 0.6, arch: 0.4, tx: -0.05 }, k);
      p.hx += k * 0.07 * sin(time * 11);
      p.hy += k * 0.45 * sin(time * 1.9);
    } else {
      // Peer around on tiptoe.
      mix(p, { tx: 0.24, ear: 0.7, lid: 0.05, hipR: 0, kneeR: 0.05 }, k);
      mix(p, { hipL: 0, kneeL: 0.05 }, k);
      const glance = clamp(sin(time * 1.7) * 1.8, -1, 1);
      p.hy += k * 0.7 * glance;
      p.gx += k * 0.45 * glance;
      if (!brute && g.kind !== "bomber")
        mix(p, { lx: -1.75, ly: -0.35, lz: 0.3, le: -1.5 }, k);
    }
    // One ear flicks now and then.
    p.fold += 0.4 * bump((time * 0.29 + seed * 0.71) % 1, 0, 0.09, 0.5);
  }

  function gait(g, walk) {
    if (!walk) return;
    const brute = g.kind === "brute",
      a = g.phase ?? 0,
      s = sin(a),
      c = cos(a);
    const swing = brute ? 0.52 : 0.85,
      bend = brute ? 0.7 : 1.25;
    mix(
      p,
      {
        hipR: -swing * s - 0.12,
        kneeR: 0.22 + bend * max(0, c),
        hipL: swing * s - 0.12,
        kneeL: 0.22 + bend * max(0, -c),
      },
      walk,
    );
    p.lift += walk * (brute ? 0.05 : 0.1) * s * s;
    p.squash += walk * (brute ? 0.035 : 0.06) * (c * c - 0.5);
    p.roll += walk * (brute ? 0.075 : 0.09) * c;
    p.tz -= walk * (brute ? 0.08 : 0.06) * c;
    p.ty += walk * 0.17 * s;
    p.hy -= walk * 0.17 * s;
    p.tx += walk * 0.1;
    p.hx -= walk * 0.09;
    p.rx += walk * 0.28 * s;
    p.lx -= walk * (brute ? 0.4 : 0.6) * s;
    p.ear += walk * 0.3 * cos(2 * a);
    p.grip += walk * 0.08 * cos(2 * a);
  }

  function shape(g, rig) {
    const { kind, act } = g,
      t = g.t ?? 0,
      time = g.time ?? 0,
      { seed } = rig,
      style = stances[kind],
      brute = kind === "brute";
    Object.assign(p, rest);
    mix(p, style.idle, 1);
    rig.twirl = 0;
    rig.tilt = 0;
    rig.sparks = 0;
    let base = g.aggro || act === "chase" ? 1 : 0;
    if (act === "retreat") base = 0;
    else if (act === "windup" || act === "strike") base = 1;
    if (act === "alert") base = max(base * smoothstep(t, 0.6, 1), 0);
    mix(p, style.ready, base);
    mix(p, angry, base);
    if (
      kind === "guard" &&
      g.shieldUp &&
      !["strike", "recover", "stunned", "fall"].includes(act)
    )
      mix(p, { lx: -0.8, lz: -0.35, le: -0.55, sy: 0.08, sx: 0 }, 1);

    const walk = clamp(g.walk ?? 0, 0, 1);
    if (act === "idle" || act === "chase" || act === "retreat") {
      if (act === "retreat") {
        mix(p, scared, 0.75);
        p.tx += 0.14;
        if (!brute)
          mix(p, { lx: -2.3, lz: 0.5, le: -0.6 }, kind === "guard" ? 0 : walk);
      }
      if (act === "idle" && !g.aggro) idle(g, seed, time);
      else if (walk < 1) {
        // Impatient on the spot.
        const s = (1 - walk) * sin(time * (brute ? 3 : 7) + seed);
        p.squash += 0.025 * s;
        p.tz += 0.04 * (1 - walk) * sin(time * 3.5 + seed);
      }
      gait(g, walk);
    } else if (act === "alert") {
      const k = bump(t, 0, 1, 0.22);
      mix(
        p,
        {
          rx: brute ? -1 : -1.1,
          rz: 1,
          re: -0.8,
          lx: -0.9,
          lz: 1.15,
          le: -0.6,
          tx: -0.15,
          hx: -0.08,
          ear: 1.05,
          fold: -0.15,
          brow: -0.6,
          arch: 1,
          lid: -0.25,
          mouth: 2.5,
        },
        k,
      );
      const hop = clamp((t - 0.12) / 0.6, 0, 1);
      p.lift += (brute ? 0.22 : 0.34) * sin(PI * hop);
      p.squash += 0.2 * bump(t, 0, 0.18, 0.5) + 0.2 * bump(t, 0.7, 0.95, 0.4);
      p.squash -= 0.12 * sin(PI * hop);
    } else if (act === "windup") {
      const k = smoothstep(t, 0, 0.82);
      const quiver = smoothstep(t, 0.3, 0.7) * (1 - smoothstep(t, 0.86, 0.93));
      mix(p, style.windup, k);
      if (kind === "slinger") {
        const u = min(1, t / 0.92);
        rig.tilt = 1.8 * smoothstep(t, 0, 0.3);
        // Speeds up, then settles behind the shoulder.
        rig.twirl = twirls * 2 * PI * (u * u * (2 - u)) + PI / 2;
        p.tz += 0.06 * k * sin(rig.twirl) * (1 - smoothstep(t, 0.8, 0.92));
      } else if (kind === "scrapper") {
        p.tz += 0.06 * quiver * sin(t * 85);
        p.grip += 0.14 * quiver * sin(t * 85 + 1);
        p.ear += 0.12 * quiver * sin(t * 85);
        p.squash -= 0.06 * k;
      } else if (kind === "guard") {
        p.sx += 0.05 * quiver * sin(t * 70);
        p.rz += 0.06 * quiver * sin(t * 60);
      } else if (kind === "bomber") {
        p.ammo =
          smoothstep(t, 0.04, 0.28) *
          (1 + 0.16 * quiver * sin(t * 60) + 0.12 * k);
        p.tz += 0.05 * quiver * sin(t * 40);
        rig.sparks = smoothstep(t, 0.2, 0.4);
      } else {
        p.squash += 0.09 * bump(t, 0.02, 0.45, 0.4) - 0.05 * k;
        p.tz += 0.025 * quiver * sin(t * 75);
        p.hz += 0.04 * quiver * sin(t * 75);
      }
    } else if (act === "strike") {
      mix(p, style.windup, 1);
      // The blow has already landed as this begins, so waste no time.
      const u = clamp(t / 0.36, 0, 1),
        k = 1 - (1 - u) ** 2;
      mix(p, style.strike, k);
      p.ammo = t < 0.12 && kind !== "bomber" ? 1 : 0;
      if (kind === "slinger") {
        rig.twirl = PI / 2;
        rig.tilt = lerp(1.8, 4.9, k);
      }
      if (kind === "brute") {
        p.squash += 0.12 * bump(t, 0.25, 0.8, 0.4);
        p.lift += 0.12 * bump(t, 0, 0.36, 0.5);
      } else p.squash += 0.09 * bump(t, 0.2, 0.75, 0.4);
    } else if (act === "recover") {
      const back = smoothstep(t, 0.66, 1);
      mix(p, style.windup, 1 - back);
      mix(p, style.strike, 1 - back);
      const tired = bump(t, 0, 0.98, 0.24),
        pant = sin(t * 21);
      mix(p, style.spent, tired);
      mix(
        p,
        {
          ear: -0.4,
          fold: 0.55,
          brow: -0.7,
          lid: 0.62,
          mouth: 1.9,
          hx: kind === "brute" ? -0.2 : 0.02,
        },
        tired,
      );
      p.tx += tired * 0.05 * pant;
      p.squash += tired * 0.03 * pant;
      p.mouth += tired * 0.3 * pant;
      if (kind === "scrapper" || brute) {
        // Tug at the stuck club until it comes free.
        const tug = max(0, sin(t * 19)) * bump(t, 0.2, 0.7, 0.2);
        p.tx -= tug * 0.09;
        p.re -= tug * 0.12;
        p.grip += tug * 0.12;
      }
      if (kind === "slinger") {
        rig.twirl = PI / 2;
        rig.tilt =
          lerp(4.9, 2 * PI, smoothstep(t, 0, 0.3)) +
          0.5 * sin(t * 14) * (1 - smoothstep(t, 0.1, 0.7));
        p.ammo = smoothstep(t, 0.72, 0.92);
      } else if (kind === "bomber") p.ammo = 0;
    } else if (act === "hurt") {
      const k = smoothstep(t, 0, 0.12) * (1 - smoothstep(t, 0.35, 1));
      mix(
        p,
        {
          tx: -0.5,
          hx: -0.35,
          rx: -1.1,
          rz: 1.15,
          re: -0.5,
          lx: -1.1,
          lz: 1.15,
          le: -0.5,
          ear: -0.5,
          fold: 1.1,
          brow: -1,
          arch: 0.4,
          lid: 1,
          mouth: 2.6,
        },
        k * (brute ? 0.7 : 1),
      );
      p.squash += 0.3 * k - 0.1 * bump(t, 0.4, 0.9, 0.5);
    } else if (act === "stunned") {
      const k = smoothstep(t, 0, 0.08) * (1 - smoothstep(t, 0.92, 1)),
        a = t * 13;
      mix(
        p,
        {
          rx: 0.05,
          rz: 0.3,
          re: -0.2,
          grip: 1.1,
          lx: 0.05,
          lz: 0.3,
          le: -0.2,
          sy: 0.9,
          sx: 0.5,
          tx: 0.1,
          ear: -0.55,
          fold: 0.3,
          brow: -0.9,
          arch: 0.6,
          lid: -0.3,
          mouth: 2,
          dizzy: 1,
          hipR: -0.3,
          kneeR: 0.6,
          hipL: -0.3,
          kneeL: 0.6,
          splay: 0.25,
        },
        k,
      );
      p.tz += k * 0.17 * sin(a);
      p.tx += k * 0.12 * cos(a);
      p.hz += k * 0.28 * sin(a - 0.7);
      p.hx += k * 0.2 * cos(a - 0.7);
      p.roll += k * 0.05 * sin(a);
      p.rx += k * 0.2 * cos(a);
      p.lx -= k * 0.2 * cos(a);
      p.ear += k * 0.2 * sin(2 * a);
      p.dizzy = k;
      // Let the sling trail along the ground.
      rig.twirl = PI;
      rig.tilt = 1.35 * k;
    } else if (act === "fall") {
      const k = smoothstep(t, 0, 0.2);
      mix(
        p,
        {
          rx: -1.9,
          rz: 1,
          re: -0.3,
          lx: -1.9,
          lz: 1,
          le: -0.3,
          tx: -0.2,
          hx: -0.1,
          hipR: -0.9,
          kneeR: 0.7,
          hipL: -0.55,
          kneeL: 0.9,
          splay: 0.35,
          ear: -0.3,
          fold: 0.7,
          brow: -1,
          lid: -0.3,
          mouth: 2.3,
          dizzy: 1,
        },
        k,
      );
      p.dizzy = k;
      p.squash += 0.22 * bump(t, 0.38, 0.6, 0.4);
    }

    const y = min(1, max(0, g.y ?? 0) * 2.5);
    mix(p, { hipR: -0.8, kneeR: 1.3, hipL: -0.5, kneeL: 1.1 }, y * 0.6);
    p.tx -= clamp(g.lean ?? 0, -1, 1) * 0.42;
    const look = clamp(g.look ?? 0, -1.3, 1.3);
    p.hy += look;
    p.gx += clamp(look * 0.4, -0.3, 0.3);
    if (p.lid < 0.9 && !p.dizzy && act !== "windup")
      p.lid = max(p.lid, bump((time * 0.31 + seed * 0.23) % 1, 0, 0.05, 0.4));
  }

  // Ease between unrelated poses. Blows and flinches stay immediate, and
  // nothing moves unless time does.
  function settle(g, rig, p, dt, fresh) {
    const key = g.act + !!g.aggro + !!g.shieldUp;
    if (key !== rig.key) {
      const sudden = ["strike", "recover", "fall"].includes(g.act);
      rig.fade = fresh || !dt || sudden ? 1 : 0;
      rig.pace = g.act === "hurt" || g.act === "stunned" ? 0.045 : 0.14;
      Object.assign(rig.from, rig.last);
      rig.key = key;
    }
    if (rig.fade < 1) {
      rig.fade = min(1, rig.fade + dt / rig.pace);
      const k = smoothstep(rig.fade, 0, 1);
      for (const name of rig.stone ? stony : names)
        p[name] = rig.from[name] + (p[name] - rig.from[name]) * k;
    }
    Object.assign(rig.last, p);
  }

  function apply(g, rig, floor, shrink) {
    const { joints: j, model, hero, material } = rig;
    const { build: b, legs } = model,
      [thigh, shin] = b.leg,
      t = g.t ?? 0;
    const reach = (hip, knee) => thigh * cos(hip) + shin * cos(hip + knee);
    // Bend the knees and the hips follow, so a foot is always planted.
    const sink =
      thigh + shin - max(reach(p.hipR, p.kneeR), reach(p.hipL, p.kneeL));
    j.hips.position.y = legs - sink + p.lift * legs * 1.4;
    j.hips.rotation.z = p.roll * 0.4;
    j.torso.rotation.set(p.tx, p.ty, p.tz + p.roll * 0.6, "YXZ");
    j.head.rotation.set(p.hx, p.hy, p.hz, "YXZ");
    for (const s of [-1, 1]) {
      const r = s < 0,
        n = r ? "R" : "L";
      const hip = r ? p.hipR : p.hipL,
        knee = r ? p.kneeR : p.kneeL;
      j["leg" + n].rotation.set(hip, 0, s * p.splay);
      j["knee" + n].rotation.x = knee;
      j["foot" + n].rotation.set(
        -(hip + knee) * 0.85,
        s * 0.3,
        -s * p.splay * 0.8,
      );
      j["arm" + n].rotation.set(
        r ? p.rx : p.lx,
        s * (r ? p.ry : p.ly),
        s * (r ? p.rz : p.lz),
      );
      j["elbow" + n].rotation.x = r ? p.re : p.le;
      j["ear" + n].rotation.set(0, s * p.fold, s * p.ear);
      const frown = j["brow" + n];
      frown.position.y = frown.userData.y ??= frown.position.y;
      frown.position.y += p.arch * b.head * 0.13;
      frown.rotation.z = s * p.brow * 0.42;
      const open = max(0.001, 1 - p.dizzy);
      j["pupil" + n].rotation.set(-p.gy, p.gx, 0);
      j["pupil" + n].scale.setScalar(open);
      const swirl = j["dizzy" + n];
      swirl.rotation.z = p.dizzy ? -s * t * 16 : 0;
      swirl.scale.setScalar(max(0.001, p.dizzy));
      j["lid" + n].rotation.set(-0.75 + p.lid * 2.2, 0, s * p.brow * 0.3);
    }
    j.mouth.scale.set(1 - 0.12 * max(0, p.mouth - 1), max(0.2, p.mouth), 1);

    if (j.shield) {
      free(j.shield, j.armL, j.elbowL, j.torso);
      turn.setFromEuler(euler.set(p.sx, p.sy, 0, "YXZ"));
      j.shield.quaternion.copy(chain).multiply(turn);
    }
    if (rig.kind === "slinger") {
      free(j.tool, j.armR, j.elbowR, j.torso);
      turn.setFromEuler(euler.set(0, rig.twirl, rig.tilt, "YXZ"));
      j.tool.quaternion.copy(chain).multiply(turn);
      j.ammo.scale.setScalar(max(0.001, p.ammo));
    } else if (rig.kind === "bomber") {
      // Cradled between both palms.
      j.armR.updateMatrix();
      j.elbowR.updateMatrix();
      j.ammo.position
        .set(0, -b.arm[1], 0)
        .applyMatrix4(j.elbowR.matrix)
        .applyMatrix4(j.armR.matrix);
      j.ammo.position.x = 0;
      j.ammo.position.y += 0.1;
      j.ammo.scale.setScalar(max(0.001, p.ammo));
    } else j.tool.rotation.set(p.grip, p.side, 0);

    let topple = 0,
      raise = 0;
    if (g.act === "fall") {
      const u = clamp(t / 0.42, 0, 1);
      topple = -1.45 * u * u - 0.14 * bump(t, 0.42, 0.62, 0.5) * -1;
      raise = b.torso[1] * abs(sin(topple)) + 0.22 * sin(PI * u) * legs;
      shrink *= 1 - smoothstep(t, 0.52, 0.96);
    }
    hero.position.set(g.x, floor + max(0, g.y ?? 0) + raise * shrink, g.z);
    hero.rotation.set(topple, g.yaw ?? 0, 0);
    const size = max(0.001, b.size * shrink),
      wide = 1 + p.squash * 0.55;
    hero.scale.set(size * wide, size * (1 - p.squash), size * wide);
    material.emissiveIntensity = 0.85 * clamp(g.flash ?? 0, 0, 1);
  }
  // The turn that undoes an arm, leaving its tool free to hang or face front.
  function free(tool, arm, elbow, torso) {
    chain
      .copy(torso.quaternion)
      .multiply(arm.quaternion)
      .multiply(elbow.quaternion)
      .invert();
  }

  function trimmings(g, rig, floor, shrink) {
    const { build: b, crown } = rig.model,
      t = g.t ?? 0,
      brute = g.kind === "brute",
      big = brute ? 2.1 : b.size,
      yaw = g.yaw ?? 0;
    if (g.act === "stunned" || g.act === "confused") {
      const k =
        g.act === "confused"
          ? shrink
          : smoothstep(t, 0, 0.1) * (1 - smoothstep(t, 0.9, 1)) * shrink;
      const fx = brute ? 0.4 : 0.05;
      for (let i = 0; i < 4; i++) {
        const a = t * 11 + (i * PI) / 2;
        const r = 0.36 * (brute ? 1.6 : b.size);
        add(
          stars,
          g.x + sin(yaw) * fx + sin(a) * r,
          floor + (g.y ?? 0) + crown + 0.1 + 0.05 * sin(a * 2 + i),
          g.z + cos(yaw) * fx + cos(a) * r,
          k * (brute ? 0.16 : 0.1),
          0,
          a * 0.7,
          a,
        );
      }
    } else if (g.act === "fall") {
      for (let i = 0; i < 7; i++) {
        const q = clamp((t - 0.36 - (i % 3) * 0.05) / 0.54, 0, 1);
        if (!q || q === 1) continue;
        const a = i * 2.4 + rig.seed,
          out = (0.2 + 0.5 * (1 - (1 - q) ** 2)) * big * (i ? 1 : 0);
        // Settle around the toppled body, behind the feet.
        const cx = g.x - sin(yaw) * crown * 0.4,
          cz = g.z - cos(yaw) * crown * 0.4;
        add(
          puffs,
          cx + sin(a) * out,
          floor + (0.16 + 0.55 * q * (i ? 0.6 + (i % 3) * 0.3 : 1)) * big,
          cz + cos(a) * out,
          big * (i ? 0.25 : 0.34) * sin(PI * q ** 0.6) * shrink,
          a,
          a,
        );
        const flight = 0.45 + 0.75 * q;
        add(
          leaves,
          cx + sin(a + 1.1) * flight * big * 0.8,
          floor + (0.2 + 1.5 * q * (1 - q) * (1.5 + (i % 3) * 0.6)) * big,
          cz + cos(a + 1.1) * flight * big * 0.8,
          0.13 * big ** 0.5 * sin(PI * q ** 0.7) * shrink,
          q * 7 + i,
          a + q * 4,
          i,
        );
      }
    } else if (brute && (g.act === "strike" || g.act === "recover")) {
      // Dust jumps up where the trunk lands.
      const q = g.act === "strike" ? (t - 0.3) * 0.36 : 0.25 + t * 1.6;
      if (q > 0 && q < 1)
        for (let i = 0; i < 9; i++) {
          const a = (i * 2 * PI) / 9,
            out = 0.35 + 1.15 * (1 - (1 - q) ** 3);
          add(
            puffs,
            g.x + sin(yaw) * 2.5 + sin(a) * out,
            floor + 0.1 + 0.3 * q,
            g.z + cos(yaw) * 2.5 + cos(a) * out,
            (0.2 + (i % 3) * 0.05) * sin(PI * q ** 0.5) * shrink,
            a,
            a,
          );
        }
    }
    if (rig.sparks) {
      rig.hero.updateMatrixWorld();
      const from = point.set(0, 0.28, 0);
      from.applyMatrix4(rig.joints.ammo.matrixWorld);
      const { x, y, z } = from;
      for (let i = 0; i < 5; i++) {
        const q = (t * 6 + i * 0.2) % 1,
          a = i * 2.5 + Math.floor(t * 6 + i * 0.2) * 1.7;
        add(
          stars,
          x + sin(a) * 0.2 * q,
          y + 0.26 * q - 0.12 * q * q,
          z + cos(a) * 0.2 * q,
          rig.sparks * shrink * 0.065 * (1 - q),
          0,
          a,
          q * 5,
        );
      }
    }
  }

  // Dust and chips of stone. Everything here follows from the act and `t`.
  function rubble(g, n, rig, floor, shrink) {
    const { kind, act } = g,
      { crown } = rig.model,
      t = g.t ?? 0,
      yaw = g.yaw ?? 0,
      ahead = sin(yaw),
      along = cos(yaw);
    const { radius } = kinds[kind],
      base = floor + (g.y ?? 0);
    // A place `f` in front of the golem and `s` to its left.
    const at = (f, s) => [
      g.x + ahead * f + along * s,
      g.z + along * f - ahead * s,
    ];
    // A ring of dust rolling outward, with `grit` chips hopping out of it.
    function ring(q, f, from, to, count, scale, grit = 0) {
      if (q <= 0 || q >= 1) return;
      const out = from + (to - from) * (1 - (1 - q) ** 3),
        [cx, cz] = at(f, 0);
      for (let i = 0; i < count; i++) {
        const a = (i * 2 * PI) / count + rig.seed,
          x = cx + sin(a) * out,
          z = cz + cos(a) * out;
        add(
          puffs,
          x,
          ground(x, z) + scale * (0.4 + q),
          z,
          scale * (0.85 + (i % 3) * 0.2) * sin(PI * q ** 0.5) * shrink,
          a,
          a,
        );
      }
      for (let i = 0; i < grit; i++) {
        const a = i * 2.4 + rig.seed,
          far = out * (0.5 + (i % 3) * 0.3),
          x = cx + sin(a) * far,
          z = cz + cos(a) * far;
        chip(
          n,
          i,
          x,
          ground(x, z) + 4 * q * (1 - q) * (0.5 + (i % 4) * 0.25) * to * 0.7,
          z,
          scale * (0.3 + (i % 3) * 0.12) * (1 - q ** 4) * shrink,
          q * 8 + i,
          a,
        );
      }
    }
    if (
      act === "confused" ||
      act === "stunned" ||
      (kind === "roller" && act === "recover")
    ) {
      const k =
        act === "confused"
          ? shrink
          : smoothstep(t, 0, 0.1) * (1 - smoothstep(t, 0.75, 1)) * shrink;
      const big = kind === "colossus",
        [x, z] = at(big ? 0.5 : 0.05, 0),
        r = big ? 0.75 : 0.42;
      for (let i = 0; i < 4; i++) {
        const a = t * 11 + (i * PI) / 2;
        add(
          stars,
          x + sin(a) * r,
          base + crown * (big ? 0.93 : 1) + 0.12 + 0.06 * sin(a * 2 + i),
          z + cos(a) * r,
          k * (big ? 0.19 : 0.11),
          0,
          a * 0.7,
          a,
        );
      }
    } else if (act === "hurt" || act === "fall") {
      // Splinters burst from the chest, then drop.
      const fall = act === "fall",
        count = fall ? 12 : 8,
        u = fall ? t * 1.25 : t;
      if (u < 1)
        for (let i = 0; i < count; i++) {
          const a = i * 2.4 + rig.seed,
            out = radius * (0.6 + (1.1 + (i % 3) * 0.45) * u),
            x = g.x + sin(a) * out,
            z = g.z + cos(a) * out;
          const y =
            crown * (0.5 + (i % 4) * 0.09) * (1 - u * u) +
            u * (1 - u) * (1 + (i % 3)) * (0.4 + 0.25 * crown);
          chip(
            n,
            i,
            x,
            base + max(0.04, y),
            z,
            (0.05 + 0.055 * radius) *
              (1 + (i % 3) * 0.4) *
              (1 - u ** 3) *
              shrink,
            u * 9 + i,
            a,
          );
        }
      if (fall) {
        ring(
          (t - 0.28) / 0.6,
          0,
          radius * 0.5,
          radius * 1.7,
          8,
          0.3 * radius + 0.1,
        );
        ring((t - 0.52) / 0.46, 0, 0.05, radius * 1.1, 5, 0.42 * radius + 0.12);
      }
    } else if (act === "alert") {
      ring(t / 0.8, 0, radius * 0.8, radius * 1.5, 6, 0.12 + radius * 0.1, 5);
    } else if (act === "windup") {
      if (kind === "roller")
        // Sprayed out behind as it revs up.
        for (let i = 0; i < 6; i++) {
          const u = (t * 5 + i / 6) % 1,
            [x, z] = at(-0.25 - u * 0.9, ((i % 3) - 1) * 0.16 * (1 + u));
          add(
            puffs,
            x,
            floor + 0.1 + 0.35 * u,
            z,
            0.15 *
              sin(PI * u) *
              smoothstep(t, 0.12, 0.3) *
              (1 - smoothstep(t, 0.8, 0.93)) *
              shrink,
            i,
            u * 3,
          );
        }
      else if (kind === "hurler")
        ring((t - 0.36) / 0.34, 0.85, 0.15, 0.7, 6, 0.17, 7);
    } else if (act === "strike" || act === "recover") {
      const strike = act === "strike";
      if (kind === "roller" && strike)
        for (let i = 0; i < 7; i++) {
          const u = (t * 4 + i / 7) % 1,
            [x, z] = at(-0.2 - u * 1.3, ((i % 3) - 1) * 0.2);
          add(
            puffs,
            x,
            ground(x, z) + 0.1 + 0.25 * u,
            z,
            0.2 * sin(PI * u ** 0.6) * smoothstep(t, 0, 0.12) * shrink,
            i,
            u * 3,
          );
        }
      else if (kind === "crystal" || kind === "colossus") {
        const big = kind === "colossus";
        const q = strike ? (t - 0.16) * 0.42 : 0.3528 + t * 1.2;
        ring(
          q,
          big ? 2.2 : 0.85,
          big ? 0.5 : 0.2,
          big ? 3 : 1.4,
          big ? 12 : 8,
          big ? 0.36 : 0.18,
          big ? 10 : 6,
        );
        // The fists come free.
        if (!strike)
          ring(
            (t - 0.68) / 0.3,
            big ? 2 : 0.8,
            0.1,
            big ? 0.9 : 0.4,
            4,
            0.12,
            5,
          );
      }
    } else if (kind !== "roller" && g.walk > 0.05) {
      // A little cloud where the last foot came down.
      const pace = (g.phase ?? 0) / PI - 0.5,
        step = Math.floor(pace),
        u = (pace - step) / 0.7;
      if (u < 1) {
        const { stance } = rig.model.build;
        for (let i = 0; i < 3; i++) {
          const [x, z] = at(
            0.1 - u * 0.6 + (i - 1) * radius * 0.35,
            (step % 2 ? 1 : -1) * (stance + 0.12 + u * 0.2 * i * radius),
          );
          add(
            puffs,
            x,
            ground(x, z) + 0.05 + 0.2 * u * radius,
            z,
            (0.07 + 0.13 * radius) * sin(PI * u ** 0.5) * g.walk * shrink,
            i,
            i * 2,
          );
        }
      }
    }
  }

  function update(dt, camera, player) {
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      projection.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
    stars.count = puffs.count = leaves.count = chips.count = 0;
    let fresh = 0;
    const cx = camera.position.x - player.x,
      cz = camera.position.z - player.z;
    foes.forEach((g, i) => {
      let rig = rigs[i];
      if (rig && (rig.kind !== g.kind || rig.breed !== g.breed)) {
        rig.hero.removeFromParent();
        if (rig.dispose) rig.dispose();
        else rig.body.skeleton.dispose();
        rig.material.dispose();
        rig = rigs[i] = null;
      }
      const was = !!rig?.hero.visible;
      if (rig) rig.hero.visible = false;
      if (g.act === "gone") return;
      const x = g.x - player.x,
        z = g.z - player.z,
        d = hypot(x, z);
      if (d > range) return;
      if (!rig) {
        if (fresh++ >= newcomers) return;
        rig = rigs[i] = build(g, i);
      }
      const { hero, body, model } = rig;
      const floor = ground(g.x, g.z);
      bounds.center.set(g.x, floor + (g.y ?? 0) + model.crown * 0.55, g.z);
      bounds.radius = model.crown * 1.05;
      if (d > 7 && !frustum.intersectsSphere(bounds)) return;
      // Shrink aside rather than fill the lens or cover the courier.
      const along = clamp(
          (x * cx + z * cz) / (cx * cx + cz * cz || 1),
          0,
          1.15,
        ),
        wide = girth[g.kind] ?? 0;
      const off = hypot(x - along * cx, z - along * cz),
        close = hypot(x - cx, z - cz);
      const clear = along
        ? max(
            smoothstep(off, 0.7 + wide, 1.1 + wide),
            smoothstep(close, 2.9 + wide, 3.7 + wide),
          )
        : 1;
      if (clear < 0.04) return;
      hero.visible = true;
      // See the courier through anyone standing in front of him.
      const veil =
        along > 0.06
          ? 0.34 + 0.66 * smoothstep(off, 0.5 + wide, 1 + wide * 2)
          : 1;
      rig.veil = was ? damp(rig.veil ?? 1, veil, 9, dt) : veil;
      rig.material.transparent = rig.veil < 0.99;
      rig.material.opacity = rig.material.transparent ? rig.veil : 1;
      if (rig.animate) {
        rig.animate(g, clear);
        hero.position.y += floor;
        return;
      }
      body.castShadow = d < shadows;
      if (g.fierce && g.act === "chase") fume(g, rig, floor, clear);
      if (rig.stone) {
        poseGolem(q, g, rig, dt, !was);
        settle(g, rig, q, dt, !was);
        applyGolem(q, g, rig, floor, clear);
        rubble(g, i, rig, floor, clear);
        return;
      }
      shape(g, rig);
      settle(g, rig, p, dt, !was);
      apply(g, rig, floor, clear);
      trimmings(g, rig, floor, clear);
    });
    for (const mesh of [stars, puffs, leaves, chips]) {
      mesh.visible = mesh.count > 0;
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true;
    }
    if (puffs.count) puffs.instanceColor.needsUpdate = true;
    if (chips.count) chips.instanceColor.needsUpdate = true;
  }
  return {
    update,
    crown: (kind, breed) =>
      breed === "zombie"
        ? zombieCrown(kind)
        : breed === "bone"
          ? skeletonModel(kind).crown
          : (golem(kind) ? golemModel : goblinModel)(kind).crown,
  };
}
