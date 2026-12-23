import * as T from "three";
import { bake, box, cone, group, piece, rock } from "./model.js";
import { makeCastle } from "./castle.js";
import { ground, rails } from "./meadow.js";

export const scene = new T.Scene();
scene.background = new T.Color(0x96dffa);
scene.fog = new T.FogExp2(0xfff5df, 0.0138);
scene.add(new T.HemisphereLight(0xfff7e6, 0xe0ccdf, 1.68));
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
scene.add(sun);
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
  const geo = new T.SphereGeometry(103, 32, 24);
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
  scene.add(
    new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        side: T.BackSide,
        vertexColors: true,
        fog: false,
        depthWrite: false,
      }),
    ),
  );
  const hills = group(scene);
  for (let i = 0; i < 38; i++) {
    const a = i * 2.4,
      r = 49 + rand() * 23,
      x = r * Math.sin(a),
      z = r * Math.cos(a),
      h = 15 + rand() * 17;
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
  bake(hills, { cast: false, receive: false });
}

function pine(o, x, z, h) {
  cone(o, 0x743624, x, h * 0.213, z, h * 0.047, h * 0.46, 0.69, 7);
  for (let j = 0; j < 4; j++) {
    const w = h * (0.255 - j * 0.041),
      y = h * (0.351 + 0.154 * j);
    const tier = cone(
      o,
      [0x165348, 0x1c6752, 0x23845c, 0x3c9b5f][j],
      x,
      y,
      z,
      w,
      h * 0.43,
      0,
      9,
    );
    tier.rotation.y = j * 0.34;
  }
}
function oak(o, x, z, h) {
  cone(o, 0x78402c, x, h * 0.247, z, h * 0.067, h * 0.53, 0.72, 8);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      y = h * (0.527 + i * 0.047),
      r = h * (0.278 - i * 0.027);
    rock(
      o,
      [0x3a793e, 0x58963b, 0x91b836][Math.floor(i / 3)],
      x + Math.sin(a) * r,
      y,
      z + Math.cos(a) * r,
      0.267 * h,
      0.223 * h,
      0.25 * h,
    ).rotation.y = a;
  }
}
function woods() {
  // Keep tall trees beyond the full camera boom at the meadow boundary.
  for (let i = 0; i < 12; i++) {
    const grove = group(scene);
    for (let j = 0; j < 22; j++) {
      const a = ((i + rand()) * Math.PI) / 6,
        r = 29.6 + rand() * 18,
        x = Math.sin(a) * r,
        z = Math.cos(a) * r;
      if (z < 0 && Math.abs(x) < 17.5) continue;
      const h = 4 + rand() * 9;
      if (x < 0 || j % 3 === 0) pine(grove, x, z, h);
      else oak(grove, x, z, h * 0.78);
    }
    for (let j = 0; j < 16; j++) {
      const a = ((i + rand()) * Math.PI) / 6,
        r = 23 + rand() * 6;
      const x = Math.sin(a) * r,
        z = Math.cos(a) * r;
      if (z < 0 && Math.abs(x) < 5) continue;
      rock(
        grove,
        pick([0x739c32, 0x488045, 0x95b638]),
        x,
        0.29,
        z,
        2.17,
        rand() * 1.34 + 0.5,
        1.6,
      );
    }
    bake(grove);
  }
}
// Shape each static batch once so grass, fence rails and road stones all
// follow the same surface as the wheels and the courier.
function drape(mesh) {
  const geo = mesh.geometry;
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, pos.getY(i) + ground(pos.getX(i), pos.getZ(i)));
  }
  geo.computeVertexNormals();
}
function fences() {
  const fence = group(scene);
  const posts = new Set();
  for (const [a, b] of rails) {
    for (const { x, z } of [a, b]) {
      if (posts.has(x)) continue;
      posts.add(x);
      box(fence, 0x91532a, x, 0.506, z, 0.171, 1.021, 0.171);
      box(fence, 0xc77b3c, x, 1.017, z, 0.208, 0.093, 0.208);
      cone(fence, 0xb96d31, x, 1.103, z, 0.155, 0.09, 0.25, 4).rotation.y =
        Math.PI / 4;
      box(fence, 0x55372a, x, 0.129, z, 0.2, 0.267, 0.203);
      for (const y of [0.357, 0.81])
        rock(fence, 0x472f2b, x - 0.09 * Math.sign(x), y, z, 0.035, 0.04, 0.04);
    }
    for (const y of [0.357, 0.81]) {
      box(
        fence,
        0xb6793e,
        (a.x + b.x) / 2,
        y,
        (a.z + b.z) / 2,
        0.094,
        0.128,
        Math.hypot(a.x - b.x, 2),
      ).rotation.y = Math.atan2(a.x - b.x, 2);
    }
  }
  drape(bake(fence));
}
const bend = (z) => Math.sin(z * 0.31) * 0.68;
const pebble = new T.OctahedronGeometry(1);
const meadowSpot = new T.CircleGeometry(1, 7).rotateX(-Math.PI / 2);
function road() {
  const land = group(scene);
  box(land, 0x91bc44, 0, -0.154, 0, 122, 0.28, 122);
  piece(
    land,
    new T.PlaneGeometry(42, 42, 56, 84).rotateX(-Math.PI / 2),
    0x91bc44,
  );
  const pos = [],
    index = [];
  for (let i = 0; i < 100; i++) {
    const z = 20 - i * 0.515;
    for (const s of [-1, 1])
      pos.push(bend(z) + s * (1.87 + rand() * 0.33), 0.018, z);
    if (i > 0) {
      const n = i * 2;
      index.push(n - 2, n - 1, n, n, n - 1, n + 1);
    }
  }
  const path = new T.BufferGeometry();
  path.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  path.setIndex(index);
  path.computeVertexNormals();
  piece(land, path, 0xe2ac63);
  for (let i = 0; i < 600; i++) {
    const z = 20 - rand() * 46,
      x = bend(z) + (rand() - 0.5) * 4.34;
    const width = 0.038 + rand() ** 3 * 0.187;
    piece(
      land,
      pebble,
      pick([0xefc782, 0xcd9051, 0xd39b59, 0xf6d494]),
      x,
      0.018,
      z,
      width,
      0.009 + width * 0.08,
      width * 0.67,
    ).rotation.y = rand() * 3;
  }
  for (let i = 0; i < 92; i++) {
    const a = (i * Math.PI) / 46,
      x = 19.32 * Math.sin(a),
      z = 19.32 * Math.cos(a);
    if (Math.abs(x) < 2.5 && z < 0) continue;
    rock(
      land,
      pick([0x687565, 0x83917a, 0x9c9a75, 0x667768]),
      x,
      0,
      z,
      1.2,
      0.38 + rand() * 0.56,
      1,
    );
  }
  drape(bake(land));
}

function grass() {
  // Divide the field into patches for frustum culling on a tablet.
  for (let row = -2; row < 2; row++)
    for (let col = -2; col < 2; col++) {
      const patch = group(scene);
      for (let i = 0; i < 108; i++) {
        const x = (col + rand()) * 10,
          z = (row + rand()) * 10;
        if (Math.abs(x - bend(z)) < 2.13) continue;
        piece(
          patch,
          meadowSpot,
          pick([0x94c13c, 0x82b43a, 0xa4c83d]),
          x,
          0.005 + rand() * 0.004,
          z,
          0.2 + rand() * 0.9,
          0.009,
          0.36,
        );
        for (let j = 0; j < 4; j++) {
          const h = 0.077 + rand() * 0.228;
          cone(
            patch,
            pick([0x40813a, 0x629b29, 0x7fa936]),
            x + j * 0.063,
            h * 0.38,
            z,
            0.042,
            h,
            0,
            3,
          ).rotation.z = 0.65 - j * 0.42;
        }
        if (i % 6 !== 0) continue;
        const y = 0.228 + rand() * 0.122,
          c = pick([0xfffcdd, 0xffb711, 0xff673b, 0xf990bc, 0xb0a5ff]);
        cone(patch, 0x507d20, x, y / 2, z, 0.014, y, 0.85, 4);
        for (let j = 0; j < 5; j++) {
          const a = j * Math.PI * 0.4;
          piece(
            patch,
            pebble,
            c,
            x + 0.065 * Math.sin(a),
            y + 0.03 * Math.cos(a),
            z + 0.064 * Math.cos(a),
            0.058,
            0.049,
            0.052,
          );
        }
        piece(patch, pebble, 0xff9b09, x, y + 0.03, z, 0.056, 0.047, 0.056);
      }
      drape(bake(patch, { cast: false }));
    }
}
sky();
road();
woods();
makeCastle(scene);
fences();
grass();
