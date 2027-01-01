import * as T from "three";
import { bake, group, piece, rock } from "../model.js";
import { mount } from "../village/details.js";
import { hides } from "../village/acreage.js";
import { clearOfMouths } from "../caves/sites.js";
import { leaf, sow } from "../village/crops.js";
import { bounds, camps, havens, trails } from "./trails.js";
import {
  birch,
  birchLeaves,
  birchSize,
  boulder,
  darkPine,
  fallenLog,
  fern,
  flame,
  giant,
  giantLeaves,
  giantSize,
  glowcaps,
  pineLeaves,
  pineSize,
  thicket,
  thicketFirs,
} from "./flora.js";
import * as props from "./props.js";
import {
  block,
  boulders,
  bushes,
  cottage,
  dens,
  fires,
  fromTrail,
  hut,
  lamps,
  lodge,
  logpile,
  logs,
  loot,
  ruins,
  signs,
  stump,
  target,
  tents,
  totems,
  trees,
} from "./woods.js";

const pi = Math.PI;
const { clamp, smoothstep } = T.MathUtils;
const middle = { x: -74, z: 0 };
const quarters = [0, 1, 2, 3];
const quarter = ({ x, z }) => (x < middle.x ? 1 : 0) + (z < middle.z ? 0 : 2);
// The lantern-lit way round the outside of the camps.
const safe = (t) => trails.indexOf(t) > 2 && trails.indexOf(t) < 7;

// Evenly scattered points, the same on every visit.
function* scatter(seed) {
  for (let i = 1; ; i++)
    yield {
      i,
      x: bounds.west + ((seed + i * 0.7548777) % 1) * 58.5,
      z: bounds.north + ((seed * 7 + i * 0.5698403) % 1) * 64,
    };
}
const edgeOfTrail = (x, z) =>
  Math.min(...trails.map((t) => fromTrail(t, x, z) - t.half));
const clearing = (x, z) =>
  Math.min(
    ...[...camps, ...havens].map((c) => Math.hypot(x - c.x, z - c.z) - c.r),
  );

// The forest floor in patches of moss, then worn earth on top of it.
function floor(parent) {
  const moss = [],
    earth = [];
  const tint = new T.Color();
  const triangle = (list, y, corners, color) => {
    for (const [x, z] of corners)
      list.push([x, y, z, ...tint.set(color).toArray()]);
  };
  const greens = [0x2f6651, 0x37725a, 0x2b5d50, 0x427d5c];
  const cell = 2.4;
  for (let i = 0; i < 29; i++)
    for (let j = 0; j < 36; j++) {
      const x = -42 - i * cell,
        z = (j - 18) * cell;
      const at = (a, b) => [
        x - a * cell + (i + a ? 0.6 * Math.sin((j + b) * 5 + (i + a) * 3) : 0),
        z + b * cell + 0.6 * Math.cos((i + a) * 4 + (j + b)),
      ];
      const c = (i * 7 + j * 5 + i * j) % 11;
      triangle(moss, -0.012, [at(0, 0), at(1, 0), at(0, 1)], greens[c % 4]);
      triangle(
        moss,
        -0.012,
        [at(1, 0), at(1, 1), at(0, 1)],
        greens[(c + 1) % 4],
      );
    }

  // Each trail is a ribbon with a soft rim, wavering a little on its way.
  function ribbon({ x1, z1, x2, z2, half }, y, extra, colors) {
    const length = Math.hypot(x2 - x1, z2 - z1),
      n = Math.ceil(length / 1.3);
    const nx = (z2 - z1) / length,
      nz = (x1 - x2) / length;
    const at = (i, s) => {
      const t = i / n,
        w = half + extra + 0.2 * Math.sin(i * 1.7 + s * 2 + x2);
      return [x1 + (x2 - x1) * t + s * nx * w, z1 + (z2 - z1) * t + s * nz * w];
    };
    for (let i = 0; i < n; i++) {
      const c = colors[i % colors.length];
      triangle(earth, y, [at(i, -1), at(i, 1), at(i + 1, -1)], c);
      triangle(earth, y, [at(i, 1), at(i + 1, 1), at(i + 1, -1)], c);
    }
  }
  function patch(x, z, r, y, color) {
    const at = (i) => {
      const a = (i * pi) / 15,
        q = r + 0.22 * Math.sin((i % 30) * 2.2 + x);
      return [x + q * Math.sin(a), z + q * Math.cos(a)];
    };
    for (let i = 0; i < 30; i++)
      triangle(earth, y, [[x, z], at(i), at(i + 1)], color);
  }
  const rim = 0x4a6a55;
  for (const t of trails) ribbon(t, 0.002, 0.42, [rim]);
  for (const c of [...camps, ...havens]) patch(c.x, c.z, c.r + 0.5, 0.003, rim);
  for (const t of trails)
    if (!safe(t) && t !== trails[0]) ribbon(t, 0.006, 0, [0x978278, 0x99847a]);
  for (const { x, z, r } of camps) {
    patch(x, z, r, 0.009, 0x94807a);
    patch(x, z, r * 0.62, 0.012, 0xa38c80);
  }
  for (const t of trails)
    if (safe(t) || t === trails[0])
      // The road runs from the paving to the rim of the first big camp.
      ribbon(
        t === trails[0] ? { ...t, x1: -41.9, x2: -72.3 } : t,
        0.015,
        0,
        [0xb29a78, 0xb49c7a],
      );
  for (const { x, z, r } of havens) {
    patch(x, z, r, 0.018, 0xb9a07a);
    patch(x, z, r * 0.6, 0.021, 0xc7ae84);
  }
  for (const [name, list] of [
    ["Forest floor", moss],
    ["Trails", earth],
  ]) {
    // Face every triangle up, whichever way round it was drawn.
    for (let i = 0; i < list.length; i += 3) {
      const [a, b, c] = list.slice(i, i + 3);
      if ((b[2] - a[2]) * (c[0] - a[0]) < (b[0] - a[0]) * (c[2] - a[2]))
        [list[i + 1], list[i + 2]] = [c, b];
    }
    const geometry = new T.BufferGeometry();
    for (const [key, from] of [
      ["position", 0],
      ["color", 3],
    ])
      geometry.setAttribute(
        key,
        new T.Float32BufferAttribute(
          list.flatMap((v) => v.slice(from, from + 3)),
          3,
        ),
      );
    geometry.computeVertexNormals();
    const mesh = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
    );
    mesh.receiveShadow = true;
    mesh.name = name;
    parent.add(mesh);
  }
}

// Flat discs that fade out toward the rim. White ones add light.
function glows(parent, name, list, color, opacity, additive, y) {
  const disc = new T.CircleGeometry(1, 11).rotateX(-pi / 2);
  const n = disc.attributes.position.count,
    fade = new Float32Array(n * 4).fill(1);
  for (let i = 0; i < n; i++) fade[i * 4 + 3] = i ? 0 : 1;
  disc.setAttribute("color", new T.BufferAttribute(fade, 4));
  const mesh = new T.InstancedMesh(
    disc,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity,
      depthWrite: false,
      // Fog would paint the far side of every disc.
      fog: false,
      blending: additive ? T.AdditiveBlending : T.NormalBlending,
    }),
    list.length,
  );
  const matrix = new T.Matrix4(),
    tint = new T.Color();
  list.forEach(({ x, z, r, c }, i) => {
    mesh.setMatrixAt(i, matrix.makeScale(r, 1, r).setPosition(x, y, z));
    mesh.setColorAt(i, tint.set(c ?? color));
  });
  mesh.computeBoundingSphere();
  mesh.name = name;
  parent.add(mesh);
}

function lightShafts(parent) {
  const spots = [
    [-61.5, 1.2],
    [-67.5, -1],
    [-80, -14.8],
    [-79.4, 13.6],
    [-53, -19.5],
    [-53.2, 19],
    [-88, 8.4],
    [-87.5, -9.6],
    [-70, -26.6],
    [-68, 27],
  ];
  const beam = new T.CylinderGeometry(0.7, 1.7, 15, 10, 1, true).translate(
    0,
    7.5,
    0,
  );
  const n = beam.attributes.position.count,
    fade = new Float32Array(n * 4).fill(1);
  for (let i = 0; i < n; i++)
    fade[i * 4 + 3] = beam.attributes.position.getY(i) > 7 ? 1 : 0;
  beam.setAttribute("color", new T.BufferAttribute(fade, 4));
  const mesh = new T.InstancedMesh(
    beam,
    new T.MeshBasicMaterial({
      color: 0x9fe8df,
      vertexColors: true,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
      fog: false,
      blending: T.AdditiveBlending,
    }),
    spots.length,
  );
  const o = new T.Object3D();
  o.rotation.set(0.28, 0, 0.36);
  spots.forEach(([x, z], i) => {
    o.position.set(x, 0, z);
    o.scale.setScalar(0.9 + 0.25 * Math.sin(i * 3));
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  });
  mesh.computeBoundingSphere();
  mesh.name = "Light shafts";
  parent.add(mesh);
}

function fireflies(parent) {
  const homes = [];
  for (const { i, x, z } of scatter(0.21)) {
    const d = edgeOfTrail(x, z);
    if (d < 0.2 || d > 4) continue;
    homes.push([x, 0.7 + 1.9 * ((i * 0.37) % 1), z]);
    if (homes.length === 130) break;
  }
  const positions = new Float32Array(homes.flat());
  const colors = homes.flatMap((_, i) =>
    i % 4 ? [1, 0.87, 0.36] : [0.45, 0.95, 1],
  );
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.boundingSphere = new T.Sphere(new T.Vector3(-74, 2, 0), 48);
  const size = 16,
    dot = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const r = Math.hypot((i % size) - 7.5, Math.floor(i / size) - 7.5) / 7.5;
    const a = Math.max(0, 1 - r) ** 1.6 + (r < 0.32 ? 0.5 : 0);
    dot.set([255, 255, 255, Math.min(255, 255 * a)], i * 4);
  }
  const map = new T.DataTexture(dot, size, size);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  const points = new T.Points(
    geometry,
    new T.PointsMaterial({
      size: 0.3,
      map,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: T.AdditiveBlending,
    }),
  );
  points.name = "Fireflies";
  parent.add(points);
  return (time) => {
    homes.forEach(([x, y, z], i) => {
      positions[i * 3] = x + 0.7 * Math.sin(time * 0.6 + i * 2.1);
      positions[i * 3 + 1] = y + 0.35 * Math.sin(time * 0.9 + i * 1.3);
      positions[i * 3 + 2] = z + 0.7 * Math.cos(time * 0.47 + i * 3.7);
    });
    geometry.attributes.position.needsUpdate = true;
  };
}

function flames(parent) {
  const mesh = sow(
    parent,
    flame,
    (add) => fires.forEach(({ x, z }) => add(x, z)),
    { cast: false },
  );
  mesh.receiveShadow = false;
  mesh.name = "Flames";
  const o = new T.Object3D();
  return (time) => {
    fires.forEach(({ x, z, camp }, i) => {
      const beat = time * 7 + i * 1.9;
      const size = camp === undefined ? 0.85 : 1.1;
      o.position.set(x, 0.05, z);
      o.rotation.set(
        0.08 * Math.sin(beat * 0.7),
        time * 0.8 + i,
        0.08 * Math.cos(beat * 0.53),
      );
      o.scale.set(
        size,
        size * (1 + 0.13 * Math.sin(beat) + 0.09 * Math.sin(beat * 1.71)),
        size,
      );
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
}

// Instances can't be switched off, so sink whatever stands between the
// courier and the camera. Items must be in the order they were sown.
function cutaway(mesh, items, test) {
  const matrix = new T.Matrix4(),
    hidden = items.map(() => false);
  return (p, camera) => {
    items.forEach((item, i) => {
      const near =
        item.felled ||
        (Math.abs(item.x - p.x) < 16 &&
          Math.abs(item.z - p.z) < 16 &&
          test(item, p, camera));
      if (near === hidden[i]) return;
      hidden[i] = near;
      mesh.getMatrixAt(i, matrix);
      matrix.elements[13] = near ? -60 : 0;
      mesh.setMatrixAt(i, matrix);
      mesh.instanceMatrix.needsUpdate = true;
    });
  };
}
// Widen the cut toward the camera, where a trunk covers more of the view.
// A trunk beside or in front of the courier always stays.
function trunkHides({ x, z, r }, p, camera, spare = 0.2) {
  const dx = camera.x - p.x,
    dz = camera.z - p.z;
  const t = ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1);
  if (t < 0.03) return false;
  const u = Math.min(1, t);
  return (
    Math.hypot(p.x + dx * u - x, p.z + dz * u - z) < r + spare + 1.1 * u * u
  );
}
const treeHides = (leaves, size) => (tree, p, camera) => {
  if (trunkHides(tree, p, camera)) return true;
  const s = tree.r / size;
  if (camera.y < leaves.low * s) return false;
  const w = leaves.w * s * 0.85;
  return hides(
    { x: tree.x, z: tree.z, w, d: w, low: leaves.low * s, top: leaves.top * s },
    p,
    camera,
  );
};

function plantTrees(tall) {
  const cuts = [];
  // More giants stand out of reach, so the forest has no visible end.
  const beyond = [];
  for (let i = 0; i < 7; i++) {
    const x = -51 - i * 8.4;
    for (const s of [-1, 1])
      beyond.push({ x, z: s * (39.5 + 2.6 * Math.sin(i * 5 + s)) });
  }
  for (let i = 0; i < 7; i++)
    if (i !== 3)
      beyond.push({ x: -112 + 2.2 * Math.sin(i * 4), z: (i - 3) * 10.5 });
  beyond.forEach((o, i) =>
    Object.assign(o, {
      kind: "giant",
      yaw: i * 2,
      r: 0.85 + 0.2 * Math.sin(i * 3),
    }),
  );
  for (const [kind, model, leaves, size, split] of [
    ["giant", giant, giantLeaves, giantSize, quarter],
    ["pine", darkPine, pineLeaves, pineSize, quarter],
    ["birch", birch, birchLeaves, birchSize, (o) => (o.x < middle.x ? 1 : 0)],
  ])
    for (const q of quarters) {
      const items = [...trees, ...beyond].filter(
        (o) => o.kind === kind && split(o) === q,
      );
      if (!items.length) continue;
      const mesh = sow(
        tall,
        model,
        (add) => items.forEach(({ x, z, yaw, r }) => add(x, z, yaw, r / size)),
        { cast: false },
      );
      mesh.name = kind;
      cuts.push(cutaway(mesh, items, treeHides(leaves, size)));
    }
  return cuts;
}

function plantEdges(land) {
  const clumps = [];
  const run = (x1, z1, x2, z2, yaw, gap, scale) => {
    const n = Math.round(Math.hypot(x2 - x1, z2 - z1) / gap);
    for (let i = 0; i <= n; i++)
      clumps.push({
        x: x1 + ((x2 - x1) * i) / n,
        z: z1 + ((z2 - z1) * i) / n,
        yaw: yaw + 0.16 * Math.sin(i * 5),
        scale: scale * (1 + 0.14 * Math.sin(i * 3.3 + yaw)),
      });
  };
  run(-46, bounds.south + 0.2, -104, bounds.south + 0.2, 0, 2.9, 1);
  run(-46, bounds.north - 0.2, -104, bounds.north - 0.2, pi, 2.9, 1);
  run(bounds.west - 0.2, 32, bounds.west - 0.2, -32, -pi / 2, 2.9, 1);
  // Low bushes along the foot of the castle's slanting walls.
  for (const s of [-1, 1])
    run(-44.4, s * 25, -44.4, s * 31.5, pi / 2, 1.6, 0.5);
  return quarters.map((q) => {
    const items = clumps.filter(
      (o) => quarter(o) === q && (o.x > -103 || Math.abs(o.z) > 4.5),
    );
    const mesh = sow(
      land,
      thicket,
      (add) => items.forEach((o) => add(o.x, o.z, o.yaw, o.scale)),
      { cast: false },
    );
    mesh.name = "Thicket";
    return cutaway(mesh, items, (o, p, camera) =>
      thicketFirs.some(({ x, z, h, r }) =>
        hides(
          {
            x: o.x + o.scale * (x * Math.cos(o.yaw) + z * Math.sin(o.yaw)),
            z: o.z + o.scale * (z * Math.cos(o.yaw) - x * Math.sin(o.yaw)),
            w: r * o.scale * 0.9,
            d: r * o.scale * 0.9,
            top: h * o.scale,
          },
          p,
          camera,
        ),
      ),
    );
  });
}

function undergrowth(land) {
  const ferns = [],
    caps = [];
  for (const { i, x, z } of scatter(0.43)) {
    if (x < -83 && Math.abs(z) < 3.2) continue;
    if (edgeOfTrail(x, z) < 0.45 || clearing(x, z) < 0.3 || x > -46.5) continue;
    if (!clearOfMouths(x, z, 0.6)) continue;
    ferns.push({ x, z, i });
    if (ferns.length === 180) break;
  }
  // Toadstools gather around old trunks, orange close to the goblins.
  trees.forEach(({ kind, x, z, r }, i) => {
    if (kind === "birch" || (kind === "pine" && i % 5)) return;
    const a = i * 2.4,
      d = r + 0.42;
    const px = x + d * Math.sin(a),
      pz = z + d * Math.cos(a);
    if (edgeOfTrail(px, pz) < 0.3 || !clearOfMouths(px, pz, 0.3)) return;
    const orange = camps.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + 4);
    caps.push({ x: px, z: pz, i, c: orange ? 0xffa04f : 0x5ad9ff });
  });
  for (const q of quarters) {
    const items = ferns.filter((o) => quarter(o) === q);
    sow(
      land,
      fern,
      (add) =>
        items.forEach(({ x, z, i }) =>
          add(x, z, i, 0.95 + 0.4 * Math.sin(i * 5)),
        ),
      { cast: false },
    ).name = "Ferns";
  }
  const tint = new T.Color();
  for (const near of [true, false]) {
    const items = caps.filter((o) => o.x > middle.x === near);
    const mesh = sow(
      land,
      glowcaps,
      (add) =>
        items.forEach(({ x, z, i }) => add(x, z, i, 1 + 0.3 * Math.sin(i))),
      { cast: false },
    );
    items.forEach(({ c }, i) => mesh.setColorAt(i, tint.set(c)));
    mesh.name = "Toadstools";
  }
  return caps;
}

function litter(o, q) {
  // Fallen leaves and pebbles make the speed of walking visible.
  let n = 0;
  for (const { i, x, z } of scatter(0.67)) {
    if (i > 1500 || n > 30) break;
    if (quarter({ x, z }) !== q || edgeOfTrail(x, z) > 0.4) continue;
    n++;
    if (i % 5 === 0)
      rock(o, 0x7b8a8a, x, 0.03, z, 0.13, 0.07, 0.1).rotation.y = i;
    else
      piece(
        o,
        leaf,
        [0xc98a4a, 0x6f9a62, 0xd9a857, 0x8a6a5a][i % 4],
        x,
        0.03,
        z,
        0.12,
        0.012,
        0.07,
      ).rotation.y = i;
  }
}

export function makeForest(scene) {
  const land = group(scene);
  land.name = "Dark forest";
  floor(land);
  // One merged mesh for the small fixed things in each quarter.
  const parts = quarters.map(() => group(land));
  const place = (o, build) =>
    mount(parts[quarter(o)], o.x, 0, o.z, o.yaw ?? 0, (f) => build(f, o));
  for (const o of boulders) boulder(parts[quarter(o)], o);
  for (const o of logs) fallenLog(parts[quarter(o)], o);
  for (const o of signs) place(o, props.sign);
  lamps.forEach((o) => {
    // Every lantern leans out over its trail.
    const t = [...trails].sort(
      (a, b) => fromTrail(a, o.x, o.z) - fromTrail(b, o.x, o.z),
    )[0];
    const dx = t.x2 - t.x1,
      dz = t.z2 - t.z1;
    const s = Math.sign((o.x - t.x1) * dz - (o.z - t.z1) * dx);
    place({ ...o, yaw: Math.atan2(-s * dx, -s * dz) }, props.lampPost);
  });
  for (const o of fires) place(o, props.campfire);
  for (const o of loot) place(o, props.lootPile);
  for (const o of bushes) place(o, props.berryBush);
  place(block, props.choppingBlock);
  place(logpile, props.logPile);
  place({ ...target, yaw: -0.4 }, props.archeryTarget);
  for (const o of ruins)
    if (o.kind === "stone") place(o, props.ruinModels.stone);
  parts.forEach((o, q) => {
    litter(o, q);
    bake(o);
  });

  const caps = undergrowth(land);
  const cuts = plantEdges(land);
  // Until the courier nears the gate the tallest trees stay down behind
  // the town wall, instead of all appearing above it at once.
  const tall = group(land);
  tall.name = "Trees";
  cuts.push(...plantTrees(tall));

  const camp = (name, model, items, top) => {
    const mesh = sow(land, model, (add) =>
      items.forEach(({ x, z, yaw }) => add(x, z, yaw)),
    );
    mesh.name = name;
    cuts.push(
      cutaway(mesh, items, (o, p, camera) => {
        const c = Math.abs(o.cos),
          s = Math.abs(o.sin);
        return hides(
          {
            x: o.x,
            z: o.z,
            w: o.w * c + o.d * s + 0.1,
            d: o.w * s + o.d * c + 0.1,
            top,
          },
          p,
          camera,
        );
      }),
    );
    return mesh;
  };
  const cloth = camp("Tents", props.tent, tents, 2);
  const cloths = [0xb98a5a, 0x9a6f86, 0x8f9a5a, 0xc07a52];
  tents.forEach((_, i) => cloth.setColorAt(i, new T.Color(cloths[i % 4])));
  camp("Dens", props.den, dens, 4.4);
  const poles = sow(land, props.totem, (add) =>
    totems.forEach(({ x, z, yaw }) => add(x, z, yaw)),
  );
  poles.name = "Totems";
  cuts.push(cutaway(poles, totems, (o, p, camera) => trunkHides(o, p, camera)));

  // Whole buildings are switched off instead.
  const buildings = [
    [hut, props.cabin, 2.45, 4],
    [cottage, props.hollowHome, 2.5, 5.8],
    [lodge, props.lodge, 1.75, 2.4],
    [{ ...stump, yaw: 0.6 }, props.hollowStump, 1.95, 3.6],
  ].map(([site, model, w, top]) => {
    const o = group(land, site.x, 0, site.z);
    o.name = site.kind;
    // The cottage looks toward its clearing.
    o.rotation.y =
      site.yaw ?? Math.atan2(havens[2].x - site.x, havens[2].z - site.z);
    model(o, site);
    bake(o);
    return { o, boxes: [{ x: site.x, z: site.z, w, d: w, top }] };
  });
  const old = group(land);
  old.name = "Ruins";
  const walls = ruins.filter((o) => o.kind !== "stone");
  for (const o of walls)
    mount(old, o.x, 0, o.z, 0, (f) => props.ruinModels[o.kind](f, o));
  bake(old);
  buildings.push({
    o: old,
    boxes: walls.map(({ x, z, r, w = r, d = r, top }) => ({
      x,
      z,
      w: w + 0.15,
      d: d + 0.15,
      top,
    })),
  });

  glows(
    land,
    "Tree shade",
    trees.map(({ x, z, r }) => ({ x, z, r: 0.9 + r * 2.1 })),
    0x0b2230,
    0.6,
    false,
    0.023,
  );
  glows(
    land,
    "Pools of light",
    [
      ...lamps.map(({ x, z }) => ({ x, z, r: 3.2, c: 0xffa94d })),
      ...fires.map(({ x, z }) => ({ x, z, r: 4, c: 0xff7a35 })),
      ...caps.map(({ x, z, c }) => ({ x, z, r: 1.15, c })),
      ...ruins
        .filter((o) => o.kind === "stone")
        .map(({ x, z }) => ({ x, z, r: 1.6, c: 0x46c8f0 })),
      { x: stump.x, z: stump.z, r: 4.2, c: 0x3fb4dd },
    ],
    0xffffff,
    0.42,
    true,
    0.026,
  );
  lightShafts(land);
  const swarm = fireflies(land),
    flicker = flames(land);

  return (p, camera, time = 0) => {
    land.visible = p.x < -20 && p.z < 46;
    if (!land.visible) return;
    const c = camera.position;
    tall.position.y = -16 * (1 - smoothstep(-p.x, 20, 30));
    for (const cut of cuts) cut(p, c);
    for (const { o, boxes } of buildings)
      o.visible = !boxes.some((b) => hides(b, p, c));
    swarm(time);
    flicker(time);
  };
}

// How far the courier has walked into the dusk, and how close to the warm
// lanterns of a clearing.
export const dusk = (p) => smoothstep(-p.x, 43, 60);
export const warmth = (p) =>
  Math.max(
    ...havens.map(({ x, z, r }) =>
      clamp((r + 5 - Math.hypot(p.x - x, p.z - z)) / 6, 0, 1),
    ),
  );
