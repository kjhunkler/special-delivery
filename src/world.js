import { makeRoad } from "./road/scenery.js";
import * as T from "three";
import { bake, box, cone, group, piece, rock, visibleGroup } from "./model.js";
import { makeCastle } from "./castle.js";
import { makeStreet } from "./village/street.js";
import { makeRamparts } from "./village/ramparts.js";
import { makePaving } from "./village/paving.js";
import { makeFarm } from "./village/farm.js";
import { makeForest, dusk, warmth } from "./forest/forest.js";
import { altitude, makePeaks } from "./peaks/peaks.js";
import { makeSwamp } from "./swamp/swamp.js";
import { bounds as marsh } from "./swamp/trails.js";
import { bounds as range } from "./peaks/trails.js";
import { inMine, floorAt } from "./wild/prism-map.js";
import { ground } from "./terrain.js";
import { bounds } from "./village/acres.js";
import { blocksView, keep } from "./village/layout.js";
import { underground } from "./caves/map.js";
import { blend, shade } from "./caves/zones.js";
import { makeDepths } from "./caves/depths.js";
import { makeMouths } from "./caves/mouths.js";

export const scene = new T.Scene();
scene.background = new T.Color(0x96dffa);
scene.fog = new T.FogExp2(0xfff5df, 0.0109);
const air = new T.HemisphereLight(0xfff7e6, 0xe0ccdf, 1.68);
scene.add(air);
const sun = new T.DirectionalLight(0xffe3ae, 2.24);
sun.position.set(-19, 30, 14);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -26,
  right: 26,
  top: 26,
  bottom: -26,
  near: 0.5,
  far: 90,
});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.normalBias = 0.028;
sun.shadow.bias = -0.00024;
sun.shadow.intensity = 0.72;
sun.shadow.radius = 1.12;
scene.add(sun, sun.target);
const rim = new T.DirectionalLight(0xbbeaff, 0.69);
rim.position.set(0, 5, -10);
scene.add(rim);

let seed = 203;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function pick(colors) {
  return colors[Math.floor(rand() * colors.length)];
}

// Everything above ground. It rests while the courier is below.
const surface = visibleGroup(scene);
surface.name = "Surface";

function mountain(parent, x, z, height, tint, variant) {
  // Use the same ridge for snow and exposed stone to avoid overlap.
  const base = [],
    line = [],
    snow = [],
    stone = [];
  const top = [
    x + 4 * Math.sin(variant),
    height - 5,
    z + 3 * Math.cos(variant),
  ];
  for (let i = 0; i < 9; i++) {
    const angle = (i * Math.PI * 2) / 9,
      r = 13 + 3 * Math.sin(i * 17 + variant);
    const pt = [x + r * Math.cos(angle), -5, z + r * Math.sin(angle)];
    base.push(pt);
    const t = 0.24 + 0.086 * Math.sin(i * 4 + variant);
    line.push(top.map((v, j) => v + t * (pt[j] - v)));
  }
  for (let i = 0; i < 9; i++) {
    const j = (i + 1) % 9;
    snow.push(...line[j], ...line[i], ...top);
    stone.push(
      ...base[j],
      ...base[i],
      ...line[i],
      ...base[j],
      ...line[i],
      ...line[j],
    );
  }
  for (const [vertices, c] of [
    [snow, 0xf4fbff],
    [stone, tint],
  ]) {
    const geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geom.computeVertexNormals();
    piece(parent, geom, c);
  }
}
function sky() {
  const geo = new T.SphereGeometry(119, 32, 24);
  const colors = [],
    p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const tint = new T.Color(0xfff9db).lerp(
      new T.Color(0x67c7f5),
      T.MathUtils.smoothstep(p.getY(i) / 103, -0.08, 0.3),
    );
    tint.lerp(
      new T.Color(0x318de2),
      T.MathUtils.smoothstep(p.getY(i) / 103, 0.27, 0.75),
    );
    colors.push(...tint.toArray());
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const skyDome = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      side: T.BackSide,
      vertexColors: true,
      fog: false,
      depthWrite: false,
    }),
  );
  skyDome.renderOrder = -1;
  surface.add(skyDome);
  const hills = group(surface);
  for (let i = 0; i < 38; i++) {
    const a = i * 2.4,
      r = 68 + rand() * 17;
    // Keep the mountains clear of all four playable regions.
    let x = r * Math.sin(a),
      z = r * Math.cos(a);
    if (Math.abs(x) > 38) x = Math.sign(x) * (116 + (Math.abs(x) - 38) * 0.17);
    else if (z > 0) z = range.south + 25 + (z - 56) * 0.17;
    else z = marsh.north - 25 + (z + 56) * 0.17;
    const scale = 155 / Math.hypot(x, z);
    x *= scale;
    z *= scale;
    const h = 18 + rand() * 17;
    mountain(
      hills,
      x,
      z,
      z < 0 && Math.abs(x) < 18 ? h * 0.61 : h,
      pick([0x6889ad, 0x59759e, 0x647fa1]),
      i,
    );
    const base = 10 + rand() * 12;
    for (let j = 0; j < 5; j++) {
      rock(
        hills,
        0xfffdfa,
        x + j * 2,
        base + Math.sin(j * 0.75),
        z,
        3,
        1 + rand() * 1.65,
        2,
      );
    }
  }
  // Two more ranges on each side join them along the fields and woods.
  for (let i = 0; i < 24; i++) {
    const side = i % 2 ? 1 : -1;
    // In the south they leave room for the cliffs along the paths.
    const step = Math.floor((i % 12) / 2);
    mountain(
      hills,
      (i < 12 ? 1 : -1) * (side > 0 ? 60 + step * 3.6 : 50 + step * 5.5),
      side * (67 + 4 * Math.sin(i * 5)),
      19 + rand() * 13,
      pick([0x6889ad, 0x59759e, 0x647fa1]),
      i + 38,
    );
  }
  // The marsh water lies just below the raised boardwalk.
  box(hills, 0x7cb644, 0, -0.65, 0, 435, 0.56, 320);
  // The road to the mountains, as seen from town before those appear.
  box(hills, 0xf2d398, 0, -0.045, 60, 4.4, 0.015, 32);
  for (let i = 0; i < 336; i++) {
    const a = i * 2.4,
      r = 53 + rand() * 14;
    const x = r * Math.cos(a),
      z = r * Math.sin(a);
    if (
      Math.abs(z) < 3.9 ||
      (z < -36 && Math.abs(x) < marsh.east + 10) ||
      (z > 36 && Math.abs(x) < range.east + 18) ||
      (Math.abs(x) > 40 && Math.abs(z) < bounds.south + (x > 0 ? 4 : 10))
    )
      continue;
    const h = 3.5 + rand() * 7.6;
    cone(hills, 0x834122, x, h * 0.19, z, h * 0.043, h * 0.41, 0.83, 5);
    for (let j = 0; j < 3; j++)
      cone(
        hills,
        [0x226549, 0x277c51, 0x44924b][j],
        x,
        h * (0.377 + 0.194 * j),
        z,
        h * (0.244 - j * 0.049),
        h * 0.49,
        0,
        6,
      );
  }
  bake(hills, { cast: false, receive: false });
  return skyDome;
}

// Daylight in town, a dim blue-green dusk under the giant trees with a
// touch of lantern light in its clearings, and crisp light with bluer air
// in the mountains. It depends only on where the courier stands, so
// loading a save there needs nothing else.
const color = (hex) => new T.Color(hex);
const moods = [
  [scene.background, color(0x3d7480), color(0x5d7a74)],
  [scene.fog.color, color(0x3d7480), color(0x5d7a74)],
  [air.color, color(0xb5dfe0), color(0xffe0b0)],
  [air.groundColor, color(0x5c7b80), color(0x8d7a6c)],
  [sun.color, color(0xa9d6ee), color(0xffd9a0)],
  [rim.color, color(0x7fe3f2), color(0x9fdde0)],
].map(([target, dim, warm], i) => ({
  target,
  dim,
  warm,
  crisp: color([0x8ccdf8, 0xc4e0f8, 0xf4f9ff, 0xe9cda6, 0xfff0cf, 0xd3efff][i]),
  mist: color([0x9fdcd5, 0x91cebf, 0xdaf7e5, 0x82729a, 0xffd99d, 0x8af1ea][i]),
  day: target.clone(),
}));
const levels = [
  [scene.fog, "density", 0.027, 0.0118],
  [air, "intensity", 1.75, 1.6],
  [sun, "intensity", 1.45, 2.65],
  [rim, "intensity", 0.95, 0.85],
].map(([target, key, dim, crisp], i) => ({
  target,
  key,
  dim,
  crisp,
  mist: [0.036, 1.58, 1.74, 1.02][i],
  day: target[key],
}));
const night = color(0x4a8078),
  lagoon = color(0x9cd4bc),
  noon = color(0xffffff);
let shown = 0,
  lit = 0,
  misty = 0,
  risen = 0;
// In the deep roads it is dark, with a soft light from straight above in
// the colours of the place. The next mood on the surface starts afresh.
const gloom = [
  [scene.background, shade.fog],
  [scene.fog.color, shade.fog],
  [air.color, shade.sky],
  [air.groundColor, shade.ground],
  [sun.color, shade.sun],
  [rim.color, shade.rim],
];
const dim = [0.0325, 1.75, 1.55, 0.7];
const daylight = sun.shadow.intensity;
function setGloom(p) {
  shown = NaN;
  blend(p.x, p.z, gloom);
  levels.forEach(({ target, key }, i) => (target[key] = dim[i]));
  sun.shadow.intensity = 0.55;
  sun.target.position.set(p.x, 0, p.z);
  sun.position.set(p.x - 5, 30, p.z + 4);
}
const blendEdge = (d) => 1 - T.MathUtils.smoothstep(Math.abs(d), 36, 81);
function setMood(p) {
  const k = dusk(p) * blendEdge(p.z),
    glow = k ? k * 0.62 * warmth(p) : 0,
    fog = T.MathUtils.smoothstep(-p.z, 42, 59) * blendEdge(p.x),
    up =
      Math.abs(p.x) < 36
        ? altitude(p)
        : T.MathUtils.smoothstep(p.z, 43, 60) * blendEdge(p.x);
  if (k === shown && glow === lit && up === risen && fog === misty) return;
  shown = k;
  lit = glow;
  risen = up;
  misty = fog;
  for (const { target, day, dim, warm, crisp, mist } of moods)
    target
      .copy(day)
      .lerp(dim, k)
      .lerp(warm, glow)
      .lerp(crisp, up)
      .lerp(mist, fog);
  for (const { target, key, day, dim, crisp, mist } of levels)
    target[key] =
      day + (dim - day) * k + (crisp - day) * up + (mist - day) * fog;
  sun.shadow.intensity = daylight;
  dome.material.color.copy(noon).lerp(night, k).lerp(lagoon, fog);
}

function district(build, inRange) {
  const root = visibleGroup(surface);
  const update = build(root);
  return (p, camera, time, hauling) => {
    root.visible = inRange(p);
    if (root.visible) update(p, camera, time, hauling);
  };
}
const dome = sky();
const wallView = makeRamparts(surface);
const castle = makeCastle(surface);
const streetView = district(
  (root) => {
    const inlay = makePaving(root);
    const street = makeStreet(root);
    return (p, camera, time, hauling) => {
      // Flower tufts and the two mosaic circles disappear behind the walls.
      inlay.visible = Math.max(Math.abs(p.x), Math.abs(p.z)) < 51;
      street(p, camera, time, hauling);
    };
  },
  (p) => p.x > -78 && p.x < 83 && p.z < 88 && p.z > -70,
);
const farmView = district(makeFarm, (p) => p.x > -36 && Math.abs(p.z) < 46);
const forestView = district(makeForest, (p) => p.x < -20 && Math.abs(p.z) < 46);
const peakView = district(makePeaks, (p) => p.z > 20 && Math.abs(p.x) < 44);
const swampView = district(makeSwamp, (p) => p.z < -21 && Math.abs(p.x) < 44);
const roadView = district(makeRoad, (p) => p.x ** 2 + p.z ** 2 > 52 ** 2);
const mouths = makeMouths(scene);
const depths = makeDepths(scene);

export function updateStreet(p, camera, time = 0, hauling = false, sky) {
  const deep = underground(p);
  surface.visible = !deep;
  mouths(p, camera, time);
  depths(p, camera, time);
  if (deep) {
    setGloom(p);
    if (sky !== undefined) {
      scene.background.set(sky);
      scene.fog.color.set(sky);
      scene.fog.density = 0.012;
      air.color.set(0xfff6e6);
      air.groundColor.set(0xc7cee5);
      air.intensity = 1.7;
      sun.color.set(0xffedd6);
      sun.intensity = 2.05;
      const floor = ground(p.x, p.z);
      sun.target.position.y = floor;
      sun.position.set(p.x - 17, floor + 30, p.z + 14);
      if (inMine(p.x)) {
        const level = floorAt(p.z);
        scene.fog.density = 0.026;
        air.color.set(level?.tint ?? 0xbbeeff).lerp(sun.color, 0.52);
        air.groundColor.set(0x514777);
        air.intensity = 1.55;
        sun.intensity = 1.72;
        if (level?.breed === "zombie") {
          scene.fog.density = 0.065;
          air.intensity = 0.46;
          air.groundColor.set(0x142042);
          sun.intensity = 0.54;
          sun.color.set(0x9fc6fb);
        }
      }
    }
    return;
  }
  dome.position.copy(camera.position);
  // Keep a small shadow map centred on the streets around the courier.
  const floor = ground(p.x, p.z);
  sun.target.position.set(p.x, floor, p.z);
  sun.position.set(p.x - 19, floor + 30, p.z + 14);
  wallView(p, camera);
  // Deep in the forest the mist and the wall cover the whole town. From
  // the high mountains only the castle still rises above it.
  castle.visible =
    p.x > -78 && p.z > -97 && !blocksView(keep, p, camera.position);
  streetView(p, camera, time, hauling);
  farmView(p, camera, time);
  forestView(p, camera, time);
  peakView(p, camera, time);
  swampView(p, camera, time);
  roadView(p, camera, time);
  setMood(p);
}
