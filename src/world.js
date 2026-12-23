import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export const scene = new T.Scene();
scene.background = new T.Color(0x8ad5f4);
scene.fog = new T.FogExp2(0xc4e7ed, 0.022);
scene.add(new T.HemisphereLight(0xfff6e2, 0xc3c6e4, 1.8));
const sun = new T.DirectionalLight(0xffebc0, 2.05);
sun.position.set(-8, 12, 6);
scene.add(sun);
const group = (parent, x = 0, y = 0, z = 0) => {
  const o = new T.Group();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
};
const mats = new Map();
function part(parent, g, c, x, y, z, w, h, d) {
  if (!mats.has(c))
    mats.set(c, new T.MeshStandardMaterial({ color: c, flatShading: true }));
  const m = new T.Mesh(g, mats.get(c));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  parent.add(m);
  return m;
}
const cube = new T.BoxGeometry(),
  sphere = new T.DodecahedronGeometry(1, 0),
  round = new RoundedBoxGeometry(1, 1, 1, 2, 0.16);
const box = (o, c, ...a) => part(o, cube, c, ...a);
const soft = (o, c, ...a) => part(o, round, c, ...a);
const ball = (o, c, ...a) => part(o, sphere, c, ...a);
const cone = (o, c, x, y, z, r, h, top = 0, n = 10) =>
  part(o, new T.CylinderGeometry(top, 1, 1, n), c, x, y, z, r, h, r);
const meadow = group(scene);
let seed = 79;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const wood = 0x845035,
  leaf = 0x71a634,
  stone = 0xaaa8a2,
  roof = 0x345586;
cone(meadow, 0x91c652, 0, -0.22, 0, 60, 0.44, 1, 64);
for (let i = 0; i < 38; i++) {
  const a = i * 2.4,
    r = 42 + rand() * 18,
    x = r * Math.sin(a),
    z = r * Math.cos(a),
    h = 12 + rand() * 20;
  cone(meadow, 0x6588a5, x, h / 2 - 4, z, 11, h, 0, 7);
  cone(meadow, 0xf3fcff, x, h * 0.9 - 4, z, 2.22, h * 0.2, 0, 7);
  for (let j = 0; j < 4; j++)
    ball(
      meadow,
      0xfffdf1,
      x + j * 2,
      13 + Math.sin(i) * 5,
      z,
      3,
      1 + rand() * 2,
      2,
    );
}
for (let i = 0; i < 260; i++) {
  const a = i * 2.4,
    r = 20 + rand() * 17,
    x = Math.sin(a) * r,
    z = Math.cos(a) * r;
  if (z < 0 && Math.abs(x) < 11) continue;
  const h = 2 + rand() * 6;
  cone(meadow, wood, x, 1, z, 0.26, 2, 0.76);
  if (x < 0 || i % 3 === 0) {
    for (let j = 0; j < 3; j++)
      cone(
        meadow,
        [0x215c4a, 0x2d7751, 0x438c47][j],
        x,
        h * (0.39 + 0.2 * j),
        z,
        h * (0.29 - j * 0.046),
        h * 0.59,
        0,
        7,
      );
  } else {
    ball(meadow, leaf, x, 2, z, 2, 2, 2);
    ball(meadow, 0xa6c939, x + 0.55, 3.3, z, 1.7, 1.6, 1.7);
  }
}
function tower(x, z, h, r) {
  cone(meadow, 0xe5d6b5, x, h / 2, z, r, h, 1, 12);
  for (const y of [1, h - 2, h - 0.24])
    cone(meadow, stone, x, y, z, r * 1.09, 0.38, 1, 12);
  for (let i = 0; i < 10; i++) {
    let a = (i * Math.PI) / 5;
    box(
      meadow,
      0x263854,
      x + r * Math.sin(a),
      h - 1.2,
      z + r * Math.cos(a),
      0.32,
      1,
      0.14,
    ).rotation.y = a;
  }
  cone(meadow, roof, x, h + r, z, r * 1.33, r * 2.3);
  cone(meadow, 0xe6b047, x, h + r * 2.3, z, 0.065, 2, 1);
  box(meadow, 0xe94b32, x + 0.72, h + r * 2.3 + 0.6, z, 1.5, 0.78, 0.08);
}
box(meadow, 0xe5d6b5, 0, 4, -29, 13, 8, 6);
for (let i = -1; i <= 1; i++) tower(i * 5, -28, i ? 8.8 : 11, 2.35);
box(meadow, stone, 0, 2.5, -23, 24, 5, 2);
for (let i = -11; i <= 11; i++) box(meadow, stone, i, 5.34, -23, 0.64, 0.7, 2);
for (let s of [-1, 1]) {
  tower(s * 4, -22, 7, 1.85);
  tower(s * 11, -23, 6, 1.6);
  for (let i = 0; i < 16; i++) {
    let x = s * (4.4 + Math.sin(i * 0.38)),
      z = 12 - i * 2;
    box(meadow, wood, x, 0.56, z, 0.18, 1.16, 0.18);
    for (let y of [0.4, 0.91])
      box(meadow, 0xb37b45, x, y, z - 1, 0.12, 0.15, 2.12).rotation.y =
        -s * 0.19 * Math.cos(i * 0.38);
  }
}
box(meadow, 0x53352c, 0, 1.4, -21.9, 3, 3, 0.3);
ball(meadow, 0x53352c, 0, 2.8, -21.9, 1.6, 1.6, 0.18);
for (let i = 0; i < 110; i++) {
  let z = 20 - i * 0.38;
  ball(
    meadow,
    i % 2 ? 0xeac481 : 0xe4b974,
    Math.sin(z * 0.31) * 0.65,
    0.008,
    z,
    2.1 + rand() * 0.46,
    0.032,
    0.93,
  );
}
for (let i = 0; i < 1600; i++) {
  const x = rand() * 40 - 20,
    z = rand() * 40 - 20;
  if (Math.abs(x - Math.sin(z * 0.31) * 0.65) < 2) {
    ball(
      meadow,
      rand() > 0.5 ? 0xf5d498 : 0xcc9b61,
      x,
      0.044,
      z,
      0.06 + rand() * 0.22,
      0.018,
      0.105,
    );
    continue;
  }
  ball(
    meadow,
    rand() > 0.5 ? 0xa7d356 : 0x80b648,
    x,
    0.003,
    z,
    0.35 + rand(),
    0.016,
    0.41,
  );
  for (let j = 0; j < 3; j++)
    cone(
      meadow,
      0x639b36,
      x + j * 0.08,
      0.11,
      z,
      0.064,
      0.16 + rand() * 0.24,
      0,
      3,
    ).rotation.z = 0.45 - j * 0.45;
  if (i % 3 === 0)
    ball(
      meadow,
      [0xfff7d8, 0xffad12, 0xfa6261, 0xad79ea][i % 4],
      x,
      0.27,
      z,
      0.095,
      0.1,
      0.095,
    );
}
for (let i = 0; i < 90; i++) {
  const a = (i * Math.PI) / 45;
  ball(
    meadow,
    0x627964,
    19 * Math.sin(a),
    0,
    19 * Math.cos(a),
    1.2,
    0.4 + rand() * 0.5,
    1,
  );
}
// Batch fixed scenery by material to keep draw calls independent of grass count.
meadow.updateMatrixWorld();
const batches = new Map();
meadow.traverse((m) => {
  if (!m.isMesh) return;
  if (!batches.has(m.material)) batches.set(m.material, []);
  const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
  batches.get(m.material).push(g.applyMatrix4(m.matrixWorld));
});
meadow.clear();
for (const [mat, gs] of batches)
  meadow.add(new T.Mesh(mergeGeometries(gs), mat));
export const hero = group(scene),
  body = group(hero, 0, 0.88),
  head = group(body, 0, 0.63),
  legs = [],
  arms = [];
const skin = 0xffb17b,
  hair = 0xc69347,
  boot = 0x623525,
  shirt = 0x177e83,
  gold = 0xffbd42;
soft(body, shirt, 0, 0.01, 0, 0.65, 0.72, 0.42);
soft(body, boot, 0, -0.2, 0, 0.69, 0.11, 0.45);
soft(body, gold, 0, -0.2, 0.23, 0.14, 0.115, 0.04);
soft(body, 0xc75825, 0, 0.05, 0, 0.1, 0.83, 0.47).rotation.z = 0.76;
soft(head, skin, 0, 0.02, 0, 0.79, 0.72, 0.72);
ball(head, hair, 0, 0.18, -0.11, 0.485, 0.49, 0.424);
for (let j = 0; j < 15; j++) {
  const a = (j * 2 * Math.PI) / 15;
  ball(
    head,
    [hair, 0xeab957, 0xd8a453, 0xf3cb77][j % 4],
    0.36 * Math.sin(a),
    0.215 + Math.cos(a) * 0.145 + 0.046 * Math.sin(a * 4),
    -0.045 + 0.37 * Math.cos(a),
    0.193,
    0.259,
    0.16,
  ).rotation.z = -0.42;
}
ball(head, 0xe4ad57, 0.06, 0.6, 0.015, 0.09, 0.2, 0.08).rotation.z = -0.87;
soft(head, skin, 0, -0.068, 0.37, 0.09, 0.08, 0.066);
box(head, boot, 0, -0.163, 0.362, 0.115, 0.022, 0.016);
for (let side of [-1, 1]) {
  ball(head, skin, side * 0.398, -0.04, 0, 0.097, 0.121, 0.075);
  soft(head, 0x29252c, side * 0.16, 0.02, 0.367, 0.076, 0.136, 0.03);
  ball(head, 0xffffff, side * 0.16 - 0.009, 0.054, 0.387, 0.018, 0.021, 0.01);
  soft(head, hair, side * 0.167, 0.137, 0.363, 0.128, 0.034, 0.022).rotation.z =
    side * 0.09;
  ball(head, 0xf58864, side * 0.25, -0.087, 0.352, 0.061, 0.034, 0.02);
  let leg = group(body, side * 0.159, -0.27);
  legs.push(leg);
  soft(leg, 0x37415a, 0, -0.16, 0, 0.26, 0.36, 0.29);
  soft(leg, boot, 0, -0.417, 0.037, 0.271, 0.309, 0.36);
  soft(leg, 0x9c512f, 0, -0.324, 0, 0.3, 0.088, 0.34);
  soft(leg, 0x412729, 0, -0.55, 0.047, 0.29, 0.071, 0.38);
  let arm = group(body, side * 0.395, 0.212, 0);
  arms.push(arm);
  soft(arm, 0xf5dfaa, 0, -0.133, 0, 0.224, 0.32, 0.29);
  soft(arm, skin, 0, -0.363, 0, 0.172, 0.221, 0.2);
  soft(arm, boot, 0, -0.428, 0, 0.204, 0.1, 0.22);
  ball(arm, skin, 0, -0.545, 0.034, 0.13, 0.136, 0.136);
}
const bag = group(body, 0.262, -0.164, -0.29);
bag.rotation.z = 0.1;
soft(bag, boot, 0, 0, 0, 0.57, 0.46, 0.215);
soft(bag, 0xc1682c, 0, 0.081, -0.082, 0.586, 0.264, 0.13);
soft(bag, boot, 0, -0.019, -0.16, 0.095, 0.209, 0.044);
soft(bag, gold, 0, -0.05, -0.19, 0.12, 0.093, 0.024);
soft(body, 0xd73727, 0, 0.337, 0, 0.75, 0.167, 0.562);
soft(body, 0xec4932, -0.263, 0.19, -0.32, 0.18, 0.434, 0.068).rotation.z =
  -0.52;
export const shade = ball(scene, 0x926839, 0, 0.067, 0, 0.51, 0.016, 0.37);
export const aim = new T.ArrowHelper(
  new T.Vector3(0, 0, 1),
  new T.Vector3(),
  2,
  0xfff490,
  0.55,
  0.45,
);
hero.add(aim);
aim.position.y = 0.18;
export const swing = new T.Mesh(
  new T.RingGeometry(1.06, 1.28, 32, 1, 0.99 * Math.PI),
  new T.MeshBasicMaterial({ color: 0xffec91, side: T.DoubleSide }),
);
hero.add(swing);
swing.rotation.x = Math.PI / 2;
swing.position.y = 0.87;
