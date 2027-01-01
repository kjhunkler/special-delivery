import * as T from "three";
import { bake, group, piece, visibleGroup } from "../model.js";
import {
  bends,
  caverns,
  crystal,
  galleries,
  dens,
  gates,
  hall,
  passages,
  pillars,
  portals,
  underground,
} from "./map.js";
import { fromWall } from "./cavern.js";
import { makeRock, outline } from "./rockwork.js";
import {
  arms,
  atStairs,
  glow,
  lairs,
  lines,
  reach,
  zoneAt,
  zones,
} from "./zones.js";
import * as grown from "./growth.js";
import * as built from "./ruins.js";

const { PI, abs, sin, cos, hypot, min, max } = Math;
const sides = [-1, 1];
// Keep walls beyond the last visible decorations. A small margin on the
// way out avoids rebuilding a room while pacing near its threshold.
const seen = 33,
  detail = 22;

// Collect the scenery of each zone in two batches, one lit and one that
// glows. Every item keeps its place in them, so it can be left out.
function stage(root) {
  const lamps = [];
  const sets = zones.map(({ id }) => {
    const base = group(root);
    base.name = `Deep ${id}`;
    return {
      base,
      solid: group(base),
      shine: group(base),
      items: [],
      plan: [],
    };
  });
  const matrix = new T.Matrix4(),
    turn = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0),
    bounds = new T.Box3(),
    part = new T.Box3();
  let count = 0;
  function add(model, o) {
    const { x, z, zone = zoneAt(x, z), light } = o;
    sets[zone].plan.push({ model, o, v: o.v ?? count++ });
    if (light)
      lamps.push({ x, z, y: o.high ?? 1.2, r: 4, color: light, ...o.lamp });
  }
  function build(set, { model, o, v }) {
    const { x, z, y = 0, yaw = 0, size = 1 } = o;
    const drafts = [new T.Group(), new T.Group()];
    model(...drafts, v);
    matrix.compose(
      new T.Vector3(x, y, z),
      turn.setFromAxisAngle(up, yaw),
      new T.Vector3(size, size, size),
    );
    bounds.makeEmpty();
    const ranges = drafts.map((draft, i) => {
      const target = i ? set.shine : set.solid,
        start = target.children.length;
      for (const mesh of [...draft.children]) {
        mesh.applyMatrix4(matrix);
        mesh.geometry.computeBoundingBox();
        bounds.union(
          part.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrix),
        );
        target.add(mesh);
      }
      return [start, target.children.length];
    });
    if (o.fixed) return;
    const { min: a, max: b } = bounds;
    set.items.push({
      x: (a.x + b.x) / 2,
      z: (a.z + b.z) / 2,
      r: max(b.x - a.x, b.z - a.z) * 0.45,
      low: a.y,
      top: b.y,
      nx: o.nx,
      nz: o.nz,
      ranges,
      hidden: false,
    });
  }
  function stream(set, distance) {
    if (set.lit && distance > detail + 2) {
      for (const group of [set.solid, set.shine]) {
        group.children[0].geometry.dispose();
        group.clear();
      }
      set.glow.dispose();
      set.lit = set.glow = null;
      set.items.length = 0;
    }
    if (!set.lit && distance < detail) {
      for (const draft of set.plan) build(set, draft);
      const { solid, shine, items } = set;
      const starts = [solid, shine].map((o) => {
        let n = 0;
        return [
          0,
          ...o.children.map(
            ({ geometry: g }) =>
              (n += g.index?.count ?? g.attributes.position.count),
          ),
        ];
      });
      const batches = [
        bake(solid),
        bake(shine, { cast: false, receive: false }),
      ];
      set.lit = batches[0];
      set.glow = new T.MeshBasicMaterial({ vertexColors: true });
      batches[0].name = "Ruins";
      batches[1].name = "Glow";
      batches[1].material = set.glow;
      facet(batches[1].geometry);
      for (const item of items)
        item.cuts = item.ranges.map(([from, to], i) =>
          range(batches[i], starts[i][from], starts[i][to] - starts[i][from]),
        );
    }
  }
  return { sets, lamps, add, stream };
}

// Things that glow take no light, so give their facets some depth.
function facet({ attributes: { normal, color } }) {
  for (let i = 0; i < color.count; i++) {
    const k =
      0.86 +
      0.2 * normal.getY(i) +
      0.1 * abs(normal.getZ(i)) -
      0.12 * normal.getX(i);
    color.setXYZ(i, color.getX(i) * k, color.getY(i) * k, color.getZ(i) * k);
  }
}
function range(mesh, start, count) {
  return { index: mesh.geometry.index, start, count, saved: null };
}
function conceal(item, hidden) {
  if (item.hidden === hidden) return;
  item.hidden = hidden;
  for (const cut of item.cuts) {
    const { index, start, count } = cut;
    if (!count) continue;
    cut.saved ??= index.array.slice(start, start + count);
    if (hidden) index.array.fill(0, start, start + count);
    else index.array.set(cut.saved, start);
    index.addUpdateRange(start, count);
    index.needsUpdate = true;
  }
}

// Is something between the head of the courier and the camera? It covers
// more of the view the nearer it is to the camera.
function covers({ x, z, r, low, top }, p, c) {
  const dx = c.x - p.x,
    dz = c.z - p.z;
  const t = min(
    1,
    ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1),
  );
  if (t * hypot(dx, dz) < -r * 0.5) return false;
  const u = max(0, t),
    line = (p.y || 0) + 1.2 + (c.y - (p.y || 0) - 1.2) * u;
  return (
    t > 0.03 &&
    line > low - 0.6 &&
    line < top + 0.7 &&
    hypot(p.x + dx * u - x, p.z + dz * u - z) < r + 0.3 + 1.2 * u * u
  );
}
// Those walls that face the camera stay, except where it happens to be in
// another tunnel, with the wall between the two in front of the courier.
function walls({ x, z, nx, nz }, p, c) {
  if (hypot(x - c.x, z - c.z) < 3.7) return true;
  if ((p.x - x) * nx + (p.z - z) * nz > 0.3) return false;
  const dx = p.x - c.x,
    dz = p.z - c.z;
  const t = ((x - c.x) * dx + (z - c.z) * dz) / (dx * dx + dz * dz || 1);
  if (t < -0.15 || t > 1.05) return false;
  return hypot(c.x + dx * t - x, c.z + dz * t - z) < 3.2 + 0.9 * max(0, t);
}
// The rest of what is right in front of the lens would fill the picture.
const close = ({ x, z, r, low }, c) =>
  hypot(x - c.x, z - c.z) < (low > 3.4 ? 5.2 : 2.9 + min(r, 1.4));
// Whatever leans on a wall goes along with it.
const backed = ({ x, z, nx, nz }, c) =>
  nx !== undefined && (c.x - x) * nx + (c.z - z) * nz < 0.2;

function dress({ add }) {
  const taken = portals.map(({ below }) => ({ ...below, r: 3.6 }));
  const free = (x, z, r) =>
    !atStairs(x, z, 0.7) &&
    taken.every((o) => hypot(o.x - x, o.z - z) > o.r + r);
  // Line the walls of a zone with some models in turn.
  function line(zone, gap, r, inset, models, options = {}) {
    let turn = 0;
    const own = [];
    for (const posts of outline)
      for (const o of posts) {
        if (o.zone !== zone || options.only?.(o) === false) continue;
        const x = o.x + o.nx * inset,
          z = o.z + o.nz * inset;
        if (!free(x, z, r) || own.some((q) => hypot(q.x - x, q.z - z) < gap))
          continue;
        const [model, light, lamp] = models[turn % models.length];
        const spot = { x, z, r };
        own.push(spot);
        if (!options.loose) taken.push(spot);
        add(model, {
          x,
          z,
          zone,
          y: options.y?.(turn),
          yaw: Math.atan2(o.nx, o.nz),
          size: options.size?.(turn),
          nx: o.nx,
          nz: o.nz,
          v: turn,
          light,
          lamp,
        });
        turn++;
      }
  }
  // A doorway across a passage. `yaw` faces whoever comes toward it.
  function doorway(x, z, dx, dz, half, build) {
    const yaw = Math.atan2(-dx, -dz);
    const legs = sides.map((s) => ({
      x: x - s * dz * half,
      z: z + s * dx * half,
      yaw: s > 0 ? yaw : yaw + PI,
      r: 0.8,
    }));
    taken.push(...legs);
    build({ x, z, yaw }, legs);
  }
  const at = (id, d) =>
    lines[id].reduce((a, b) => (abs(b.s - d) < abs(a.s - d) ? b : a));
  arms.forEach((id, k) => {
    const zone = 1 + k,
      road = lines[id],
      end = road.at(-1).s;
    // Three doorways on the way out: from the hall, into the bend and out
    // of it. Each shows the arm ahead, and the crown on the way back.
    const b = bends[id];
    const middle = road.reduce((p, q) =>
      hypot(q.x - b.x, q.z - b.z) < hypot(p.x - b.x, p.z - b.z) ? q : p,
    ).s;
    for (const d of [8.7, middle - 6.8, middle + 7.4]) {
      const o = at(id, d);
      doorway(o.x, o.z, o.dx, o.dz, 3.65, (c, legs) => {
        for (const leg of legs)
          add(built.archLeg(id), {
            ...leg,
            zone,
            light: glow[id],
            lamp: { y: 2.4, r: 4.2 },
          });
        add(built.lintel(id, 3.65), { ...c, zone });
        add(built.crest(id, "hall"), {
          ...c,
          zone,
          light: glow[id],
          lamp: { y: 5, r: 4 },
        });
      });
    }
    const gate = road.at(-1);
    add(built.medallion(id, 1.35), {
      x: gate.x + gate.dx * 1.2,
      z: gate.z + gate.dz * 1.2,
      yaw: Math.atan2(-gate.dx, -gate.dz),
      zone,
      fixed: true,
      light: glow[id],
      lamp: { y: 0, r: 4.5, power: 0.8 },
    });
    // Overhead, clear of every doorway.
    const hung = {
      farm: [grown.carrot, grown.turnip],
      marsh: [grown.lotus(0.95, 4.7)],
      peaks: null,
      forest: null,
    }[id];
    if (hung)
      for (let d = 4, i = 0; d < end + 3; d += 3.4, i++) {
        const o = at(id, d),
          s = i % 2 ? 1 : -1,
          off = 2.2 + 0.5 * sin(i * 5) ** 2;
        const x = o.x - o.dz * off * s,
          z = o.z + o.dx * off * s;
        if (hypot(x - hall.x, z - hall.z) < 15 || !free(x, z, 2.4)) continue;
        add(hung[i % hung.length], {
          x,
          z,
          yaw: i * 1.3,
          y: 0.35 + 0.3 * sin(i * 3),
          zone,
          light: glow[id],
          lamp: { y: 3.2, r: 4.6, power: 0.7 },
        });
      }
    if (id === "peaks")
      for (let d = 11; d < end - 4; d += 4.6) {
        const o = at(id, d);
        if (
          sides.some(
            (s) => fromWall(o.x - s * o.dz * 3.5, o.z + s * o.dx * 3.5) < -0.1,
          )
        )
          continue;
        if (!free(o.x - o.dz * 3.4, o.z + o.dx * 3.4, 0.5)) continue;
        doorway(o.x, o.z, o.dx, o.dz, 3.3, (c, legs) => {
          for (const leg of legs)
            add(built.prop, {
              ...leg,
              yaw: leg.yaw + PI / 2,
              zone,
              light: 0xffb04a,
              lamp: { y: 2.4, r: 3.8, power: 0.8 },
            });
          add(built.beam(3.3), { ...c, zone });
        });
      }
  });

  // Show the outer wing at the first turn off the fast lane, before
  // the original camp. Keep its own warning overhead.
  const trailSigns = {
    northwest: "skull",
    northeast: "crab",
    southwest: "spider",
    southeast: "farm",
  };
  // Each of the smaller ways ends in a cavern, and says so.
  for (const o of passages) {
    const lair = lairs.find((id) =>
      [
        [o.x1, o.z1],
        [o.x2, o.z2],
      ].some(([x, z]) => x === caverns[id].x && z === caverns[id].z),
    );
    const c = caverns[lair],
      zone = 1 + arms.length + lairs.indexOf(lair);
    const back = o.x1 === c.x && o.z1 === c.z;
    const [x, z, u, v] = back
      ? [o.x2, o.z2, o.x1, o.z1]
      : [o.x1, o.z1, o.x2, o.z2];
    const length = hypot(u - x, v - z),
      dx = (u - x) / length,
      dz = (v - z) / length;
    const face = lair.startsWith("south") ? "golem" : "goblin";
    const tint = zone % 2 ? 0x6a4a7e : 0x7c4660;
    for (const d of [6.3, length - c.r - 0.4]) {
      const inner = d > 7;
      doorway(x + dx * d, z + dz * d, dx, dz, 2.75, (m, legs) => {
        for (const leg of legs)
          add(built.fang(tint, glow[lair]), {
            ...leg,
            zone,
            light: glow[lair],
            lamp: { y: 0.8, r: 4 },
          });
        if (!inner)
          add(built.medallion(trailSigns[lair], 0.98, 0xffd160), {
            ...m,
            y: 0.018,
            zone,
            fixed: true,
          });
        if (!inner)
          add(built.crest(face, "hall"), {
            ...m,
            y: -0.55,
            zone,
            light: glow[lair],
            lamp: { y: 5, r: 4 },
          });
      });
    }
  }

  // Both ends show the creature ahead. The reverse indicates the way back.
  const signs = {
    crypt: "skull",
    throne: "skull",
    reef: "crab",
    fen: "marsh",
    nest: "spider",
    forge: "golem",
    cellar: "goblin",
    silo: "farm",
  };
  for (const { from, to } of galleries) {
    for (const [id, goal] of [
      [from, to],
      [to, from],
    ]) {
      const a = caverns[id],
        b = caverns[goal];
      const distance = hypot(b.x - a.x, b.z - a.z),
        dx = (b.x - a.x) / distance,
        dz = (b.z - a.z) / distance;
      const x = a.x + dx * (a.r + 1.25),
        z = a.z + dz * (a.r + 1.25);
      const zone = 1 + arms.length + lairs.indexOf(id),
        light = glow[goal];
      const sign = signs[goal] ?? "hall";
      doorway(x, z, dx, dz, 3.17, (m, legs) => {
        for (const leg of legs)
          add(built.fang(0x4b425c, light), {
            ...leg,
            zone,
            light,
            lamp: { y: 1.9, r: 3.3 },
          });
        add(built.medallion(sign, 1.1, light), {
          ...m,
          zone,
          y: 0.018,
          fixed: true,
          light,
          lamp: { r: 3.8, power: 0.32 },
        });
      });
    }
  }

  // The hall.
  pillars.forEach((o, i) => {
    taken.push({ ...o, r: 1.6 });
    add(built.pillar, {
      ...o,
      yaw: Math.atan2(hall.x - o.x, hall.z - o.z),
      zone: 0,
      v: i,
      light: 0xffb45a,
      lamp: { y: 2.6, r: 5.5 },
    });
  });
  const royal = [
    [built.banner],
    [(o, g) => built.torch(o, g, 2.6), 0xffa84a, { y: 2.6, r: 4.6 }],
  ];
  line(0, 2.9, 0.9, 0.05, royal);
  line(0, 2.1, 0.3, 0.3, [[built.candles, 0xffc860, { y: 0.5, r: 2.4 }]]);

  const orange = [0xffa640, 0xff7a3a, 0xffd06a],
    icy = [0x74ecff, 0x9dc4ff, 0x5fd0e8],
    violet = [0xc77dff, 0xff6ad8, 0x9a7bff],
    ruby = [0xff5a6a, 0xff9a4a, 0xff6ac0];
  const [farm, forest, peaks, marsh, ne, se, sw, nw] = zones.map(
    (_, i) => i + 1,
  );

  line(farm, 5, 1.1, 0, [
    [grown.root()],
    [built.crate],
    [grown.root()],
    [grown.barrels],
  ]);
  line(farm, 1.9, 0.35, 0.35, [[grown.wheat, 0xffc84a, { y: 0.9, r: 2.8 }]]);
  line(farm, 3.1, 0.3, -0.12, [[grown.ore([0xffd24a, 0xffb02e, 0xfff0a0])]], {
    loose: true,
    y: (i) => 2.7 + 0.8 * sin(i * 4),
  });

  const caps = grown.mushrooms([0x4fb7ff, 0xff9a3c], 1.5),
    small = grown.mushrooms([0xff8a35, 0x58d0ff, 0x8df06a], 0.75);
  line(forest, 4.2, 1.2, 0, [
    [grown.root([0x5b4a35, 0x6d5a3c, 0x4a5236], 0x9dff7a)],
    [caps, 0x55b8ff, { y: 1.5, r: 4.4 }],
    [grown.root([0x5b4a35, 0x6d5a3c, 0x4a5236], 0x7af0c0)],
    [caps, 0xff9a45, { y: 1.5, r: 4.4 }],
  ]);
  line(forest, 1.9, 0.35, 0.4, [
    [small, 0x7af08a, { y: 0.6, r: 2.8 }],
    [grown.fern],
  ]);

  line(peaks, 5.2, 1.1, 0.1, [
    [grown.gems(orange, 2.1), 0xffa040, { y: 1, r: 4.4 }],
    [built.mineCart, 0xffb04a, { y: 1, r: 3 }],
    [grown.gems(icy, 1.8), 0x6fdcff, { y: 1, r: 4 }],
    [built.crate],
  ]);
  line(peaks, 2.2, 0.4, 0.15, [
    [grown.stalagmite(0xa85a3a, 0xffc070)],
    [grown.gems(orange, 0.8), 0xffa040, { y: 0.6, r: 2.4 }],
  ]);
  line(peaks, 2.6, 0.3, -0.12, [[grown.ore(orange)], [grown.ore(icy)]], {
    loose: true,
    y: (i) => 2.4 + 0.9 * sin(i * 4),
  });

  line(marsh, 3.5, 0.9, 0.35, [
    [pool(grown.lotus(0.95)), 0xff8fc0, { y: 0.4, r: 3.6 }],
    [pool(grown.reeds), 0x4df0dd, { y: 0.4, r: 4 }],
    [pool(grown.lotus(1.15)), 0x5ff5e0, { y: 0.4, r: 4 }],
  ]);
  line(marsh, 2.5, 0.3, 0.25, [
    [grown.reeds],
    [grown.mushrooms([0x5ff5e0, 0x7fb8ff], 0.6), 0x4df0dd, { y: 0.5, r: 2.6 }],
  ]);

  const deco = (zone, big, bits) => {
    const c = Object.values(caverns)[zone - 1 - arms.length];
    line(zone, 3, 1.25, -0.1, big, {
      size: (i) => (big[i % big.length][0] === built.tent ? 1.4 : 1.15),
      only: (o) => hypot(o.x - c.x, o.z - c.z) < c.r + 0.8,
    });
    line(zone, 1.9, 0.35, 0.15, bits);
  };
  const camp = [
    [built.tent, 0xff9a4a, { y: 0.6, r: 3.6 }],
    [built.totem, 0xff5a7a, { y: 1.6, r: 3.4 }],
    [built.spikes],
    [built.brazier, 0xd850ff, { y: 1.4, r: 4.6 }],
  ];
  const litter = [
    [grown.mushrooms([0xe05cff, 0xff6a9a], 0.6), 0xe05cff, { y: 0.5, r: 2.8 }],
    [grown.stalagmite(0x6a4c80, 0xff7ad8)],
  ];
  deco(ne, camp, litter);
  deco(nw, camp, litter);
  deco(
    se,
    [
      [built.sleeper, 0xff8a4a, { y: 1.4, r: 4 }],
      [built.monolith(0xff6a5a), 0xff7ab0, { y: 1.4, r: 4 }],
      [grown.gems(ruby, 2.4), 0xff6a7a, { y: 1, r: 4.4 }],
    ],
    [
      [grown.stalagmite(0x7c4458, 0xff9a5a)],
      [grown.gems(ruby, 0.8), 0xff6a7a, { y: 0.6, r: 2.6 }],
    ],
  );
  deco(
    sw,
    [
      [grown.gems(violet, 2.8), 0xb880ff, { y: 1, r: 4.8 }],
      [built.monolith(0x9fd0ff), 0x8fb0ff, { y: 1.4, r: 3.8 }],
      [grown.gems(violet, 2.2), 0xff7ae0, { y: 1, r: 4.4 }],
    ],
    [
      [grown.gems(violet, 0.9), 0xb880ff, { y: 0.6, r: 2.8 }],
      [grown.stalagmite(0x5c4c98, 0xc0a0ff)],
    ],
  );
  const denArt = {
    crypt: [
      [built.tomb],
      [built.monolith(glow.crypt), glow.crypt],
      [built.candles, 0xffbe5a],
    ],
    throne: [
      [built.standard, glow.throne],
      [built.tomb],
      [built.brazier, 0xff5533],
    ],
    fen: [
      [pool(grown.lotus(1.1)), 0x83ffdd],
      [grown.root(undefined, 0x55ffdd)],
      [grown.reeds],
    ],
    reef: [
      [built.coral, 0xff856a],
      [pool(grown.reeds), 0x61cfff],
      [built.crate],
    ],
    cellar: [
      [built.tent],
      [grown.barrels],
      [built.brazier, 0xff9244],
      [built.crate],
    ],
    silo: [
      [grown.wheat, glow.silo],
      [built.crate],
      [grown.root()],
      [grown.barrels],
    ],
    nest: [
      [built.web, 0xac82ff],
      [grown.mushrooms(violet, 0.77), glow.nest],
      [built.web],
    ],
    forge: [
      [built.mineCart],
      [grown.gems(orange, 2.7), glow.forge],
      [built.sleeper, 0xff4428],
    ],
  };
  for (const id of Object.keys(dens)) {
    const zone = 1 + arms.length + lairs.indexOf(id);
    line(zone, 3.65, 1.24, -0.23, denArt[id], {
      only: (q) => hypot(q.x - dens[id].x, q.z - dens[id].z) < dens[id].r + 1,
    });
    line(zone, 3.1, 0.39, -0.13, [
      [grown.stalagmite(0x514564, glow[id])],
      [grown.ore([glow[id], 0xffedbd])],
    ]);
  }
  lairs.forEach((id, i) => {
    const c = caverns[id];
    add(built.circle(glow[id], c.r * 0.46), {
      ...c,
      zone: 1 + arms.length + i,
      fixed: true,
      light: glow[id],
      lamp: { y: 0, r: c.r * 0.8, power: 0.12 },
    });
  });
  // Dripstone overhead, all around.
  zones.forEach(({ id }, i) => {
    if (!i) return;
    line(i, 4.3, 0.4, -0.35, [[grown.stalactite(0x4c4460, glow[id])]], {
      loose: true,
    });
  });
}
// Still water under a plant, cut off where it meets the wall.
function pool(model) {
  return (o, g, v) => {
    const spread = (r, y, tint) => {
      const out = [];
      const n = 11;
      const rim = (i) => {
        const a = (i * 2 * PI) / n;
        return [
          1.35 * r * sin(a),
          y,
          max(-0.5, r * (0.95 + 0.1 * sin(i * 3)) * cos(a)),
        ];
      };
      for (let i = 0; i < n; i++) out.push(0, y, 0.1, ...rim(i), ...rim(i + 1));
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.Float32BufferAttribute(out, 3));
      geometry.computeVertexNormals();
      piece(g, geometry, tint);
    };
    spread(1, 0.012, 0x8ff5e4);
    spread(0.9, 0.017, 0x1f9fae);
    spread(0.55, 0.022, 0x2cc2c4);
    model(o, g, v);
  };
}

// Stone slabs between two bands of light.
function pave({ add }) {
  const slab = (a, b, from, to, y, tint, o) => {
    const at = (p, w) => [p.x - p.dz * w, y, p.z + p.dx * w];
    const geometry = new T.BufferGeometry();
    const [p, q, r, s] = [at(a, from), at(a, to), at(b, to), at(b, from)];
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute([...p, ...q, ...r, ...p, ...r, ...s], 3),
    );
    geometry.computeVertexNormals();
    piece(o, geometry, tint);
  };
  const mix = new T.Color();
  arms.forEach((id, k) => {
    add(
      (o, g) => {
        const road = lines[id];
        for (let i = 1; i < road.length; i++) {
          const a = road[i - 1],
            b = road[i];
          for (const [from, to, j] of [
            [-2.35, -0.24, 0],
            [0.24, 2.35, 1],
          ])
            slab(
              a,
              b,
              from,
              to,
              0.01,
              mix
                .set(0x59627f)
                .lerp(new T.Color(glow[id]), 0.16 + 0.1 * ((i + j) % 2))
                .getHex(),
              o,
            );
          for (const [from, to] of [
            [-2.55, -2.35],
            [2.35, 2.55],
            [-0.07, 0.07],
          ])
            slab(
              a,
              b,
              from,
              to,
              0.016,
              from < -1 || from > 1 ? glow[id] : 0xfff2c8,
              g,
            );
        }
      },
      { x: 0, z: 0, zone: 1 + k, fixed: true },
    );
  });
  // A carved ring around the crystal gathers the four roads.
  add(
    (o, g) => {
      const ring = (to, a, b, y, tint, n = 48) =>
        piece(to, new T.RingGeometry(a, b, n).rotateX(-PI / 2), tint, 0, y, 0);
      ring(o, 2.4, 5.35, 0.013, 0x6d6a8c);
      ring(g, 5.2, 5.4, 0.02, 0xffd36b);
      ring(g, 3.1, 3.22, 0.02, 0xffe9b0);
      ring(o, 9.9, 10.5, 0.008, 0x8a6f7c);
      ring(g, 10.15, 10.25, 0.013, 0xe8b85a);
      for (let i = 0; i < 24; i++) {
        const a = (i * PI) / 12;
        const m = piece(
          i % 2 ? o : g,
          new T.CircleGeometry(1, 4).rotateX(-PI / 2),
          i % 2 ? 0xd9b98a : 0xffc95e,
          4.2 * sin(a),
          0.022,
          4.2 * cos(a),
          i % 2 ? 0.16 : 0.24,
          1,
          i % 2 ? 0.3 : 0.52,
        );
        m.rotation.y = a;
      }
    },
    {
      ...hall,
      zone: 0,
      fixed: true,
      light: 0xffdf9a,
      lamp: { y: 0, r: 8, power: 0.7 },
    },
  );
  const home = portals.find((o) => o.id === "castle").below;
  add(built.medallion("hall", 1.25), {
    x: home.x + 3.1 * sin(home.yaw),
    z: home.z + 3.1 * cos(home.yaw),
    yaw: home.yaw,
    zone: 0,
    fixed: true,
    light: 0xffd36b,
    lamp: { y: 0, r: 4.5 },
  });
}

// Two lanes of arrows run along each road, one out and one back.
function lanes(root) {
  const wide = 32,
    tall = 64,
    texels = new Uint8Array(wide * tall * 4);
  for (let j = 0; j < tall; j++)
    for (let i = 0; i < wide; i++) {
      const u = abs((i + 0.5) / wide - 0.5) * 2,
        v = (j + 0.5) / tall;
      const d = abs(v - 0.78 + 0.36 * u);
      const arrow = u < 0.86 ? 1 - T.MathUtils.smoothstep(d, 0.1, 0.15) : 0;
      const trail = v < 0.78 - 0.36 * u ? 0.32 * max(0, v) : 0;
      texels.set(
        [255, 255, 255, 255 * max(arrow, (0.1 + trail) * (1 - u ** 4))],
        (j * wide + i) * 4,
      );
    }
  const map = new T.DataTexture(texels, wide, tall);
  map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  const positions = [],
    uvs = [],
    colors = [],
    tint = new T.Color();
  for (const id of arms) {
    const road = lines[id];
    tint.set(glow[id]).lerp(new T.Color(0xffffff), 0.25);
    for (const s of sides)
      for (let i = 1; i < road.length; i++) {
        const corner = (p, w) => {
          positions.push(p.x - p.dz * w, 0.026, p.z + p.dx * w);
          uvs.push(abs(w) > 1.3 ? 0 : 1, (s * p.s) / 2.3);
          colors.push(...tint.toArray());
        };
        const a = road[i - 1],
          b = road[i],
          [l, r] = s > 0 ? [0.58, 2.02] : [-2.02, -0.58];
        for (const [p, w] of [
          [a, l],
          [a, r],
          [b, r],
          [a, l],
          [b, r],
          [b, l],
        ])
          corner(p, w);
      }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const mesh = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({
      map,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  mesh.name = "Fast lanes";
  mesh.renderOrder = -1;
  root.add(mesh);
  return (time) => (map.offset.y = -((time * 1.5) % 1));
}

function soft(alpha = 1) {
  const disc = new T.CircleGeometry(1, 10);
  const n = disc.attributes.position.count,
    fade = new Float32Array(n * 4).fill(1);
  for (let i = 0; i < n; i++) fade[i * 4 + 3] = i ? 0 : alpha;
  disc.setAttribute("color", new T.BufferAttribute(fade, 4));
  return disc;
}
// Light on the floor under everything that shines.
function pools(root, lamps) {
  const mesh = new T.InstancedMesh(
    soft(),
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    lamps.length,
  );
  mesh.geometry.rotateX(-PI / 2);
  const o = new T.Object3D(),
    tint = new T.Color();
  let count = 0;
  for (const { x, z, r, color, power = 1 } of lamps) {
    // A disc must not reach out into the dark behind the wall.
    const size = min(r * 0.8, -fromWall(x, z) + 1.1);
    if (size < 0.8) continue;
    o.position.set(x, 0.034, z);
    o.scale.set(size, 1, size);
    o.updateMatrix();
    mesh.setMatrixAt(count, o.matrix);
    mesh.setColorAt(count++, tint.set(color).multiplyScalar(power));
  }
  mesh.count = count;
  mesh.computeBoundingSphere();
  mesh.renderOrder = -2;
  mesh.name = "Pools of light";
  root.add(mesh);
}

function heart(root) {
  const base = group(root, crystal.x, 0, crystal.z);
  base.name = "Root crystal";
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7,
      r = 1.75 + 0.4 * sin(i * 5);
    piece(
      base,
      grown.shard,
      i % 2 ? 0x6d6486 : 0x867a9c,
      r * sin(a),
      -0.05,
      r * cos(a),
      0.62,
      0.75 + 0.3 * sin(i * 3),
      0.62,
    ).rotation.set(0.35 * cos(a), a, -0.35 * sin(a));
  }
  bake(base);
  const make = (parts) => {
    const o = new T.Group();
    for (const [tint, x, y, z, w, h, lean = 0, a = 0] of parts)
      piece(o, grown.shard, tint, x, y, z, w, h, w).rotation.set(
        lean * cos(a),
        a,
        -lean * sin(a),
      );
    const mesh = bake(o, { cast: false, receive: false });
    const { normal, color } = mesh.geometry.attributes;
    for (let i = 0; i < color.count; i++) {
      const k =
        0.72 +
        0.3 * normal.getY(i) +
        0.42 * sin(Math.atan2(normal.getX(i), normal.getZ(i)) * 2 + 0.6);
      color.setXYZ(i, color.getX(i) * k, color.getY(i) * k, color.getZ(i) * k);
    }
    mesh.material = new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
    });
    base.add(mesh);
    return mesh;
  };
  const small = [];
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.3;
    small.push([
      [0x7fe4ff, 0x4aa8ff, 0xd8f8ff][i % 3],
      1.15 * sin(a),
      0.15,
      1.15 * cos(a),
      0.36,
      1.5 + 0.7 * sin(i * 4),
      0.4,
      a,
    ]);
  }
  const ring = make(small),
    main = make([[0x3fc2ff, 0, 0.6, 0, 1.12, 5.1]]);
  const halo = new T.Mesh(
    soft(0.55),
    new T.MeshBasicMaterial({
      color: 0x58bfff,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  halo.position.set(0, 3.2, 0);
  base.add(halo);
  let veil = 1,
    last = 0;
  return (p, c, time, camera) => {
    const near = covers({ ...crystal, r: 1.2, low: 0, top: 6 }, p, c);
    const dt = time - last;
    last = time;
    veil = T.MathUtils.damp(
      veil,
      near ? 0.16 : 1,
      9,
      dt > 0 && dt < 0.3 ? dt : 9,
    );
    const beat = 0.5 + 0.5 * sin(time * 1.25);
    for (const mesh of [main, ring]) {
      mesh.material.opacity = veil;
      mesh.material.depthWrite = veil > 0.9;
      mesh.material.color.setScalar(1.12 + 0.3 * beat);
    }
    main.position.y = 0.14 * sin(time * 0.8);
    main.rotation.y = time * 0.12;
    halo.quaternion.copy(camera.quaternion);
    halo.scale.setScalar(4.4 + 0.7 * beat);
    halo.material.opacity = 0.62 * veil * (0.7 + 0.3 * beat);
  };
}

// Lights in the air, and drops that fall from the dripstone.
function motes(root) {
  const homes = [],
    colors = [],
    tint = new T.Color();
  outline.flat().forEach((o, i) => {
    for (let k = 0; k < (i % 3 ? 0 : 2); k++) {
      const away = k ? 2.4 + ((i * 0.37) % 1) * 3 : 0.5;
      const x = o.x + o.nx * away,
        z = o.z + o.nz * away;
      if (fromWall(x, z) > -0.3) continue;
      const falls = !k && i % 2 === 0;
      homes.push({ x, z, y: 0.6 + 2.9 * ((i * 0.618) % 1), falls, i });
      tint.set(falls ? 0xbdf4ff : glow[zones[o.zone].id]);
      if (!falls && i % 4 === 0) tint.set(0xfff3c4);
      colors.push(...tint.toArray());
    }
  });
  const positions = new Float32Array(homes.length * 3);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const size = 16,
    dot = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const r = hypot((i % size) - 7.5, Math.floor(i / size) - 7.5) / 7.5;
    dot.set(
      [
        255,
        255,
        255,
        min(255, 255 * (max(0, 1 - r) ** 1.6 + (r < 0.32 ? 0.5 : 0))),
      ],
      i * 4,
    );
  }
  const map = new T.DataTexture(dot, size, size);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  const points = new T.Points(
    geometry,
    new T.PointsMaterial({
      size: 0.24,
      map,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  points.name = "Motes";
  points.frustumCulled = false;
  root.add(points);
  return (p, time) => {
    let n = 0;
    homes.forEach(({ x, y, z, falls, i }, k) => {
      const at = k * 3;
      if (abs(x - p.x) > 34 || abs(z - p.z) > 34) {
        if (positions[at + 1] !== -9) positions[at + 1] = -9;
        return;
      }
      n++;
      const drop = (time * 0.42 + i * 0.29) % 1;
      positions[at] = x + (falls ? 0 : 0.6 * sin(time * 0.5 + i * 2.1));
      positions[at + 1] = falls
        ? 5.6 * (1 - drop * drop) - 0.2
        : y + 0.4 * sin(time * 0.7 + i * 1.3);
      positions[at + 2] = z + (falls ? 0 : 0.6 * cos(time * 0.41 + i * 3.7));
    });
    points.visible = n > 0;
    geometry.attributes.position.needsUpdate = true;
  };
}

function billows(root) {
  const mesh = new T.InstancedMesh(
    soft(),
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
    }),
    18,
  );
  mesh.name = "Mist";
  mesh.frustumCulled = false;
  const spots = zones.flatMap(({ id, areas }) =>
    areas.flatMap(({ x1, z1, dx, dz, r }) =>
      [0.3, 0.7].map((t, i) => ({
        x: x1 + dx * t + (dx ? 0 : r * 0.5 * sin(i * 3 + x1)),
        z: z1 + dz * t + (dx ? 0 : r * 0.5 * cos(i * 3 + z1)),
        w: min(4.6, r * 1.2),
        color: new T.Color(glow[id]).lerp(new T.Color(0xdfe8ff), 0.45),
      })),
    ),
  );
  mesh.setColorAt(0, spots[0].color);
  root.add(mesh);
  const o = new T.Object3D();
  return (p, camera, time) => {
    let n = 0;
    o.quaternion.copy(camera.quaternion);
    spots.forEach(({ x, z, w, color }, i) => {
      const d = (x - p.x) ** 2 + (z - p.z) ** 2;
      if (d < 70 || d > 1100 || n === 18) return;
      o.position.set(
        x + sin(time * 0.17 + i),
        0.75 + 0.2 * sin(time * 0.3 + i * 2),
        z,
      );
      o.scale.set(w, 1, 1);
      o.updateMatrix();
      mesh.setMatrixAt(n, o.matrix);
      mesh.setColorAt(n++, color);
    });
    mesh.count = n;
    mesh.visible = n > 0;
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
  };
}

// Someone is watching from the walls of the caverns. They only blink.
function eyes(root) {
  const pair = new T.Group();
  for (const s of sides)
    piece(
      pair,
      new T.CircleGeometry(1, 6),
      0xffffff,
      s * 0.17,
      0,
      0,
      0.1,
      0.13,
    );
  const { geometry } = bake(pair);
  const spots = outline
    .flat()
    .filter(
      (o, i) => o.zone > arms.length && i % 5 === 0 && !atStairs(o.x, o.z, 0.5),
    );
  const mesh = new T.InstancedMesh(
    geometry,
    new T.MeshBasicMaterial({ vertexColors: true }),
    spots.length,
  );
  mesh.name = "Eyes";
  spots.forEach((_, i) =>
    mesh.setColorAt(i, new T.Color([0xffd23a, 0xff5a4a, 0xb6ff5a][i % 3])),
  );
  mesh.frustumCulled = false;
  root.add(mesh);
  const o = new T.Object3D();
  return (p, c, time) => {
    let any = false;
    spots.forEach(({ x, z, nx, nz }, i) => {
      const shown =
        hypot(x - p.x, z - p.z) < 30 && (c.x - x) * nx + (c.z - z) * nz > 0.3;
      any ||= shown;
      const beat = (time * 0.31 + i * 0.37) % 1;
      const open = beat > 0.72 ? 0 : beat > 0.69 || beat < 0.03 ? 0.3 : 1;
      o.position.set(x + nx * 0.06, 2.7 + 0.8 * sin(i * 5), z + nz * 0.06);
      o.rotation.y = Math.atan2(nx, nz);
      o.scale.setScalar(1).y = shown ? open : 0;
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.visible = any;
    mesh.instanceMatrix.needsUpdate = true;
  };
}

export function makeDepths(scene) {
  const root = visibleGroup(scene);
  root.name = "Deep roads";
  root.visible = false;
  const set = stage(root);
  pave(set);
  dress(set);

  makeRock(
    set.sets.map((o) => o.base),
    set.lamps,
  ).forEach(({ mesh, columns }, i) => {
    set.sets[i].rock = mesh;
    set.sets[i].columns = columns.map((o) => ({
      ...o,
      hidden: false,
      cuts: [range(mesh, o.start, o.count)],
    }));
  });
  pools(root, set.lamps);
  const flow = lanes(root),
    beat = heart(root),
    drift = motes(root),
    haze = billows(root),
    blink = eyes(root);
  return (p, camera, time = 0) => {
    root.visible = underground(p);
    if (!root.visible) return;
    const c = camera.position;
    set.sets.forEach((section, i) => {
      const { base, items, columns, rock } = section;
      const distance = reach(zones[i], p.x, p.z);
      set.stream(section, distance);
      base.visible = distance < seen;
      if (!base.visible) {
        if (rock.parent && distance > seen + 3) {
          rock.removeFromParent();
          rock.geometry.dispose();
        }
        return;
      }
      if (!rock.parent) base.add(rock);
      if (section.lit) section.lit.castShadow = distance < 14;
      section.glow?.color.setScalar(
        1 + 0.07 * sin(time * 2.3 + i * 2) + 0.03 * sin(time * 7.1 + i),
      );
      for (const item of items) {
        const hidden =
          backed(item, c) ||
          close(item, c) ||
          (abs(item.x - p.x) < 16 &&
            abs(item.z - p.z) < 16 &&
            covers(item, p, c));
        conceal(item, hidden);
      }
      for (const column of columns)
        conceal(
          column,
          backed(column, c) ||
            (abs(column.x - p.x) < 13 &&
              abs(column.z - p.z) < 13 &&
              walls(column, p, c)),
        );
    });
    flow(time);
    beat(p, c, time, camera);
    drift(p, time);
    haze(p, camera, time);
    blink(p, c, time);
  };
}
