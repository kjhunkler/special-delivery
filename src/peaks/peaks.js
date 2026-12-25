import * as T from "three";
import { bake, group, rock } from "../model.js";
import { ground } from "../terrain.js";
import { mount } from "../village/details.js";
import { hides } from "../village/acreage.js";
import { clearOfMouths } from "../caves/sites.js";
import { bounds } from "./trails.js";
import { edge, makeLand } from "./land.js";
import * as props from "./props.js";
import * as rocks from "./rocks.js";
import {
  bluffs,
  boulders,
  cairns,
  campfire,
  caves,
  chalet,
  cheeses,
  crystals,
  flag,
  goats,
  ledges,
  mine,
  packs,
  pillars,
  pines,
  pool,
  runes,
  signs,
  sleepers,
  stones,
  telescope,
  tent,
  tub,
} from "./crags.js";

const pi = Math.PI;
const { smoothstep } = T.MathUtils;
const { abs, cos, hypot, min, sin } = Math;
const height = ({ x, z, y = ground(x, z) }) => y;
const quarters = [0, 1, 2, 3];
const quarter = ({ x, z }) => (x < 0 ? 0 : 1) + (z < 75 ? 0 : 2);
const high = ({ z }) => z > 82;

// Repeat a model, at the height of the ground, in one draw. The size of an
// item is one number or a stretch along each axis.
function strew(parent, name, model, items, cast = false) {
  const root = new T.Group();
  model(root);
  const { geometry, material } = bake(root);
  const mesh = new T.InstancedMesh(geometry, material, items.length);
  const o = new T.Object3D();
  items.forEach((item, i) => {
    const { x, z, yaw = 0, size = 1 } = item;
    o.position.set(x, height(item), z);
    o.rotation.y = yaw;
    if (size.length) o.scale.fromArray(size);
    else o.scale.setScalar(size);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  });
  mesh.computeBoundingSphere();
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  mesh.name = name;
  parent.add(mesh);
  return mesh;
}

// Is a round thing between the head of the courier and the camera? It
// covers more of the view the nearer it is to the camera.
function covers({ x, z, r, low = 0, top }, y, head, camera) {
  const dx = camera.x - head.x,
    dz = camera.z - head.z;
  const t = min(
    1,
    ((x - head.x) * dx + (z - head.z) * dz) / (dx * dx + dz * dz || 1),
  );
  if (t < 0.03) return false;
  const eye = head.y + 1.4,
    line = eye + (camera.y - eye) * t - y;
  return (
    line > low - 0.5 &&
    line < top + 0.6 &&
    hypot(head.x + dx * t - x, head.z + dz * t - z) < r + 0.2 + 1.1 * t * t
  );
}
const boxed = (o, spare = 0.15) => {
  const c = abs(cos(o.yaw)),
    s = abs(sin(o.yaw));
  return {
    x: o.x,
    z: o.z,
    w: o.w * c + o.d * s + spare,
    d: o.w * s + o.d * c + spare,
  };
};

// Instances can't be switched off, so sink whatever stands between the
// courier and the camera. Items must be in the order they were strewn.
function cutaway(mesh, items, test) {
  const matrix = new T.Matrix4(),
    hidden = items.map(() => false),
    levels = items.map(height);
  return (head, camera) => {
    items.forEach((item, i) => {
      const near =
        abs(item.x - head.x) < 16 &&
        abs(item.z - head.z) < 16 &&
        test(item, levels[i], head, camera);
      if (near === hidden[i]) return;
      hidden[i] = near;
      mesh.getMatrixAt(i, matrix);
      matrix.elements[13] = levels[i] - (near ? 60 : 0);
      mesh.setMatrixAt(i, matrix);
      mesh.instanceMatrix.needsUpdate = true;
    });
  };
}

// Evenly scattered points, the same on every visit.
function* scatter(seed) {
  for (let i = 1; ; i++)
    yield {
      i,
      x: bounds.west + 0.5 + ((seed + i * 0.7548777) % 1) * 63,
      z: 46.5 + ((seed * 7 + i * 0.5698403) % 1) * 57,
    };
}

const fall = { x: bounds.east + 1.7, z: 69.1 };
// Two tiers of rock close the land. In the west they leave a gap for the
// view from the roped ledge.
function edges(land, tall, cuts) {
  const cliffs = [],
    summits = [];
  const run = (list, x1, z1, x2, z2, yaw, gap, shape) => {
    const n = Math.round(hypot(x2 - x1, z2 - z1) / gap);
    for (let i = 0; i <= n; i++) {
      const x = x1 + ((x2 - x1) * i) / n,
        z = z1 + ((z2 - z1) * i) / n,
        k = list.length;
      if (z > 101 && abs(x + 15) < (list === cliffs ? 5.8 : 9.5)) continue;
      if (list === cliffs && abs(x - fall.x) < 3 && abs(z - fall.z) < 4.4)
        continue;
      list.push({ x, z, yaw: yaw + 0.12 * sin(k * 5), size: shape(k) });
    }
  };
  const { east, west, south } = bounds;
  const low = (i) => {
    const s = 1 + 0.12 * sin(i * 3.3);
    return [s, 0.85 + 0.3 * abs(sin(i * 2.1)), s];
  };
  run(cliffs, east + 0.5, 49.5, east + 0.5, 104, pi / 2, 4.6, low);
  run(cliffs, west - 0.5, 49.5, west - 0.5, 54, -pi / 2, 4.6, low);
  run(cliffs, west - 0.5, 79, west - 0.5, 104, -pi / 2, 4.6, low);
  run(cliffs, west + 2, south + 0.5, east - 2, south + 0.5, 0, 4.6, low);
  const tallest = (i) => {
    const s = 0.95 + 0.17 * sin(i * 4.7);
    return [s, 0.86 + 0.32 * abs(sin(i * 1.7)), s];
  };
  run(summits, east + 9.5, 53, east + 9.5, 107, pi / 2, 9, tallest);
  run(summits, west - 9.5, 84, west - 9.5, 107, -pi / 2, 9, tallest);
  run(summits, -28, south + 7, 28, south + 7, 0, 9.3, tallest);

  for (const q of quarters) {
    const items = cliffs.filter((o) => quarter(o) === q);
    const mesh = strew(
      tall,
      "Cliffs",
      rocks.cliff(q > 1 ? rocks.snow : rocks.turf),
      items,
    );
    cuts.push(
      cutaway(mesh, items, ({ x, z, yaw, size }, y, head, camera) => {
        const out = 2 * size[0],
          c = abs(cos(yaw)),
          s = abs(sin(yaw));
        return hides(
          {
            x: x + out * sin(yaw),
            z: z + out * cos(yaw),
            w: 3.1 * c + 2.1 * s,
            d: 3.1 * s + 2.1 * c,
            low: y - 3,
            top: y + 5.6 * size[1],
          },
          head,
          camera,
        );
      }),
    );
  }
  const mesh = strew(tall, "Summits", rocks.summit, summits);
  cuts.push(
    cutaway(mesh, summits, (o, y, head, camera) =>
      covers({ ...o, r: 4.4, top: 14 }, y, head, camera),
    ),
  );
  // Rubble fills the foot of the slanting castle walls.
  const heaps = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++)
      heaps.push({ x: s * (24.8 + i * 1.7), z: 44.2, yaw: i * 2, size: 1.05 });
  strew(land, "Rubble", rocks.boulder, heaps);
}

function greenery(land) {
  const spots = [];
  for (const { i, x, z } of scatter(0.43)) {
    if (edge(x, z) < 0.5 || !clearOfMouths(x, z, 0.4)) continue;
    const y = ground(x, z);
    if (y > 5.6) continue;
    spots.push({ x, z, yaw: i, size: 1.15 + 0.4 * sin(i * 5) });
    if (spots.length === 250) break;
  }
  for (const far of [false, true]) {
    const here = spots.filter((o) => o.z > 75 === far);
    strew(
      land,
      "Alpine flowers",
      rocks.flowers,
      here.filter((_, i) => i % 5 < 2),
    );
    strew(
      land,
      "Grass",
      rocks.tuft,
      here.filter((_, i) => i % 5 > 1),
    );
  }
}

function clouds(land) {
  const homes = [
    [-38, 11, 62],
    [-46, 7, 74],
    [-24, 23, 88],
    [12, 25, 97],
    [31, 24, 78],
    [-8, 26, 110],
    [40, 21, 55],
    [-42, 19, 98],
    [20, 28, 116],
  ].map(([x, y, z], i) => ({ x, y, z, yaw: i, size: 1.25 + 0.5 * sin(i * 3) }));
  const mesh = strew(land, "Clouds", rocks.cloud, homes);
  mesh.material = new T.MeshLambertMaterial({
    vertexColors: true,
    emissive: 0x8fa6bb,
  });
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  const matrix = new T.Matrix4();
  return (time) => {
    homes.forEach(({ x, y, z }, i) => {
      mesh.getMatrixAt(i, matrix);
      matrix.setPosition(
        x + 4 * sin(time * 0.045 + i * 2),
        y + 0.4 * sin(time * 0.2 + i),
        z + 2 * cos(time * 0.037 + i),
      );
      mesh.setMatrixAt(i, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
}

// Glints of snow drift down around the courier.
function glitter(land) {
  const n = 110,
    wide = 26,
    tall = 9,
    positions = new Float32Array(n * 3);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
  const size = 16,
    dot = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const r = hypot((i % size) - 7.5, Math.floor(i / size) - 7.5) / 7.5;
    dot.set([255, 255, 255, 255 * min(1, Math.max(0, 1.5 - 1.5 * r))], i * 4);
  }
  const map = new T.DataTexture(dot, size, size);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  const points = new T.Points(
    geometry,
    new T.PointsMaterial({
      size: 0.085,
      map,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      fog: false,
    }),
  );
  points.name = "Snow glitter";
  points.frustumCulled = false;
  land.add(points);
  const wrap = (v, span) => (((v % span) + span) % span) - span / 2;
  return (time, head) => {
    for (let i = 0; i < n; i++) {
      const x = i * 7.31 + time * 0.55 + 0.5 * sin(time * 0.7 + i),
        y = i * 3.77 - time * (0.45 + 0.03 * (i % 7)),
        z = i * 11.93 + 0.5 * cos(time * 0.6 + i * 2);
      positions[i * 3] = head.x + wrap(x - head.x, wide);
      positions[i * 3 + 1] = head.y + 3.4 + wrap(y - head.y, tall);
      positions[i * 3 + 2] = head.z + wrap(z - head.z, wide);
    }
    geometry.attributes.position.needsUpdate = true;
    points.material.opacity = 0.9 * smoothstep(head.z, 47, 66);
  };
}

function waterfall(o) {
  props.falls(o);
  bake(o);
  // Bright streaks slide down the sheet, one after the other.
  const n = 30,
    root = new T.Group();
  rock(root, 0xf2fcff, 0, 0, 0, 1, 1, 1);
  const { geometry, material } = bake(root);
  const mesh = new T.InstancedMesh(geometry, material, n);
  mesh.name = "Waterfall";
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 4, 0), 6);
  o.add(mesh);
  const s = new T.Object3D();
  return (time) => {
    for (let i = 0; i < n; i++) {
      const t = (time * (0.42 + 0.02 * (i % 5)) + i * 0.618) % 1;
      s.position.set(
        ((i * 0.377) % 1) * 1.36 - 0.68,
        props.drop * (1 - t * t) + 0.1,
        -0.28 + 0.12 * t,
      );
      s.scale.set(0.07 + 0.03 * (i % 3), 0.3 + 0.55 * t, 0.06);
      s.updateMatrix();
      mesh.setMatrixAt(i, s.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
}

// Three goats by the dairy, and three more on top of rocks where no goat
// could possibly have climbed.
function flock(land) {
  const climbers = [1, 4, 7].map((i) => ({
    x: bluffs[i].x,
    z: bluffs[i].z,
    y: ground(bluffs[i].x, bluffs[i].z) + bluffs[i].top,
    yaw: i * 2,
    on: bluffs[i],
  }));
  const all = [...goats, ...climbers].map((o) => ({ ...o, y: height(o) }));
  const mesh = strew(land, "Goats", rocks.goat, all, true);
  const o = new T.Object3D();
  o.rotation.order = "YXZ";
  return (time, head, camera) => {
    all.forEach(({ x, y, z, yaw, on }, i) => {
      const beat = time * 0.5 + i * 1.7,
        hop = Math.max(0, sin(beat) - 0.93) * 14;
      o.position.set(x, y + 0.28 * hop * abs(sin(time * 7)), z);
      if (on && covers(on, y - on.top, head, camera)) o.position.y -= 60;
      o.rotation.set(
        0.05 * sin(time * 1.7 + i),
        yaw + 0.5 * smoothstep(sin(beat * 0.6), -0.3, 0.3),
        0,
      );
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
}

export function makePeaks(scene) {
  const land = group(scene);
  land.name = "Mountains";
  makeLand(land);
  const cuts = [];
  // Until the courier nears the gate the tallest rocks stay down behind
  // the town wall, instead of all appearing above it at once.
  const tall = group(land);
  tall.name = "Heights";
  edges(land, tall, cuts);

  // One merged mesh for the small fixed things in each quarter.
  const parts = quarters.map(() => group(land));
  const place = (o, build) =>
    mount(parts[quarter(o)], o.x, height(o), o.z, o.yaw ?? 0, (f) =>
      build(f, o),
    );
  for (const o of signs) place(o, props.sign);
  for (const o of ledges) place(o, props.ledge);
  for (const o of crystals) place(o, rocks.crystal);
  place({ ...telescope, yaw: 0.7 }, props.telescope);
  place({ ...flag, yaw: 0.25 }, props.flag);
  place({ ...campfire, yaw: 0.6 }, props.campfire);
  place({ ...packs, yaw: 2.3 }, props.packs);
  place(cheeses, props.cheeses);
  place(pool, props.pool);
  place(tub, props.tub);
  place({ x: tub.x, z: 80.2 }, (f) => props.rails(f, 5.4));
  const spots = [];
  for (let z = 56; z < 76.5; z += 2.5) {
    const x = bounds.west - 0.12;
    spots.push([x, ground(x, z), z]);
  }
  props.ropes(parts[0], spots);
  for (const o of parts) bake(o);

  const upright = (name, model, items, parent = land, cast = false) => {
    const mesh = strew(parent, name, model, items, cast);
    cuts.push(cutaway(mesh, items, covers));
  };
  for (const [name, model, list] of [
    ["Bluffs", rocks.bluff, bluffs],
    ["Pillars", rocks.pillar, pillars],
  ])
    for (const up of [false, true])
      upright(
        name,
        model(up ? rocks.snow : rocks.turf),
        list
          .filter((o) => high(o) === up)
          .map((o) => ({ ...o, size: [o.r, o.top, o.r] })),
        tall,
        true,
      );
  for (const up of [false, true])
    upright(
      "Bent pines",
      rocks.bentPine,
      pines
        .filter((o) => o.z > 75 === up)
        .map((o) => {
          const size = o.r / rocks.pineSize,
            yaw = 0.25 * sin(o.yaw);
          // The crown hangs over to the lee side of the trunk.
          return {
            ...o,
            yaw,
            size,
            r: rocks.pineLeaves.w * 0.75 * size,
            low: rocks.pineLeaves.low * size,
            top: rocks.pineLeaves.top * size,
          };
        }),
      land,
      true,
    );
  strew(
    land,
    "Boulders",
    rocks.boulder,
    boulders.map((o) => ({ ...o, size: o.r })),
    true,
  );
  strew(
    land,
    "Low rocks",
    rocks.stone,
    stones.map((o) => ({ ...o, size: o.r })),
  );
  strew(land, "Rune stones", rocks.rune, runes, true);
  strew(
    land,
    "Lantern cairns",
    rocks.cairn,
    cairns.map((o, i) => ({ ...o, yaw: i })),
  );
  upright(
    "Sleeping giants",
    rocks.sleeper,
    sleepers.map((o) => ({ ...o, size: o.r / 1.75 })),
    land,
    true,
  );
  const holes = strew(land, "Caves", props.cave, caves, true);
  cuts.push(
    cutaway(holes, caves, (o, y, head, camera) =>
      hides({ ...boxed(o, 0.5), low: y - 1, top: y + o.top }, head, camera),
    ),
  );
  greenery(land);

  // Whole buildings are switched off instead.
  const buildings = [
    [tent, props.tent, 2.1],
    [mine, props.mine, mine.top],
    [chalet, props.chalet, chalet.top],
    [{ ...fall, w: 3, d: 1.7, yaw: -pi / 2 }, null, 9],
  ].map(([site, model, top]) => {
    const y = height(site),
      o = group(site === tent ? land : tall, site.x, y, site.z);
    o.name = site.kind ?? "falls";
    o.rotation.y = site.yaw;
    if (model) {
      model(o);
      bake(o);
    }
    return { o, box: { ...boxed(site, 0.45), low: y - 1, top: y + top } };
  });
  const pour = waterfall(buildings[3].o),
    drift = clouds(land),
    glint = glitter(land),
    graze = flock(land);
  const head = { x: 0, y: 0, z: 0 };

  return (p, camera, time = 0) => {
    land.visible = p.z > 20 && abs(p.x) < 44;
    if (!land.visible) return;
    const c = camera.position;
    head.x = p.x;
    head.z = p.z;
    head.y = ground(p.x, p.z) + (p.y || 0);
    tall.position.y = -24 * (1 - smoothstep(p.z, 20, 32));
    for (const cut of cuts) cut(head, c);
    for (const { o, box } of buildings) o.visible = !hides(box, head, c);
    pour(time);
    drift(time);
    glint(time, head);
    graze(time, head, c);
  };
}

// How far the courier has walked into the thin, bright mountain air.
export const altitude = (p) => (abs(p.x) < 44 ? smoothstep(p.z, 43, 60) : 0);
