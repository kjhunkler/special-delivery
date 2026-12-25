import * as T from "three";
import { ground } from "../terrain.js";
import { bounds, camps, havens, paths } from "./trails.js";
import { fromPath } from "./crags.js";

const { smoothstep } = T.MathUtils;
const { abs, ceil, floor, hypot, max, min, sin } = Math;
// The lantern-lit way round the outside of the camps.
export const safe = (i) => i > 2 && i < 7;

// How far a point is outside the paths and clearings. The edge wavers.
export function edge(x, z) {
  let d = Infinity;
  for (const p of paths) d = min(d, fromPath(p, x, z) - p.half);
  for (const c of clearings) d = min(d, hypot(x - c.x, z - c.z) - c.r);
  return d + 0.13 * sin(x * 2.1 + z * 0.7) + 0.13 * sin(z * 1.9 - x);
}
const clearings = [...camps, ...havens];
// How far outside a clearing, or outside the paler middle of one.
const around = (x, z, k = 1) => {
  let d = Infinity;
  for (const c of clearings) d = min(d, hypot(x - c.x, z - c.z) - c.r * k);
  return d;
};

const meadow = [0xa5b84f, 0xb4bd55, 0x98ae4c, 0xc2bf5e],
  scree = [0xd3a45e, 0xddb06a, 0xc99757, 0xe2b976],
  white = [0xf5f9ff, 0xe9f1fb, 0xffffff, 0xeef4ff];
function wild(x, z, y, k) {
  const wave = sin(x * 0.31 + z * 0.17) + sin(z * 0.37 - x * 0.12);
  if (y + 0.55 * wave > 5.9) return white[k];
  return (y * 0.42 + 0.8 * wave > 1.6 ? scree : meadow)[k];
}
const nearest = (list, distance) =>
  list.reduce((a, b) => (distance(b) < distance(a) ? b : a));
function trodden(x, z, k) {
  const path = nearest(paths, (p) => fromPath(p, x, z) - p.half),
    i = paths.indexOf(path);
  return (
    safe(i) || (!i && z < 60) ? [0xf2d398, 0xeecd90] : [0xd9aa78, 0xd2a26f]
  )[k % 2];
}
function clearing(x, z, inner) {
  const c = nearest(clearings, (c) => hypot(x - c.x, z - c.z) - c.r);
  if (havens.includes(c)) return inner ? 0xf9e0ab : 0xf2d398;
  return inner ? 0xdcb48c : 0xcb9d74;
}
// Cut a polygon in two where value n crosses a level.
function cut(shape, n, level) {
  const under = [],
    over = [];
  shape.forEach((a, i) => {
    const b = shape[(i + 1) % shape.length],
      p = a[n] - level,
      q = b[n] - level;
    (p < 0 ? under : over).push(a);
    if (p < 0 === q < 0) return;
    const t = p / (p - q),
      c = a.map((v, j) => v + (b[j] - v) * t);
    under.push(c);
    over.push(c);
  });
  return [under, over];
}

// The ground itself, painted while it is cut into triangles, so that paths
// need no layers that could rise over a foot or a warning on the ground.
// Its corners lie on ground(), closer together wherever that bends.
export function makeLand(parent) {
  const position = [],
    color = [],
    tint = new T.Color();
  function paint(shape, hex) {
    tint.set(hex);
    for (let i = 1; i + 1 < shape.length; i++)
      for (const v of [shape[0], shape[i], shape[i + 1]]) {
        position.push(v[0], v[1], v[2]);
        color.push(tint.r, tint.g, tint.b);
      }
  }
  const corner = (x, z) => [
    x,
    ground(x, z),
    z,
    edge(x, z),
    around(x, z),
    around(x, z, 0.6),
  ];
  const rim = 0.4;
  function face(a, b, c) {
    const x = (a[0] + b[0] + c[0]) / 3,
      z = (a[2] + b[2] + c[2]) / 3;
    const k = abs(floor(x * 1.3) * 7 + floor(z * 1.3) * 5) % 4;
    const [near, far] = cut([a, b, c], 3, rim);
    paint(far, wild(x, z, a[1], k));
    if (!near.length) return;
    const [path, side] = cut(near, 3, 0);
    paint(side, 0xb99a58);
    if (!path.length) return;
    const [open, way] = cut(path, 4, 0);
    paint(way, trodden(x, z, k));
    if (!open.length) return;
    const [inner, outer] = cut(open, 5, 0);
    paint(outer, clearing(x, z, false));
    paint(inner, clearing(x, z, true));
  }

  const size = 1.5,
    west = bounds.west - 1,
    north = bounds.north,
    nx = 44,
    nz = 43,
    fine = [];
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const x = west + i * size,
        z = north + j * size;
      const h = [ground(x, z), ground(x + size, z)],
        g = [ground(x, z + size), ground(x + size, z + size)];
      let bends = false;
      for (let a = 0; a <= 3; a++)
        for (let b = 0; b <= 3; b++) {
          const u = a / 3,
            v = b / 3,
            px = x + u * size,
            pz = z + v * size,
            d = edge(px, pz);
          const flat =
            (h[0] + (h[1] - h[0]) * u) * (1 - v) +
            (g[0] + (g[1] - g[0]) * u) * v;
          bends ||=
            abs(flat - ground(px, pz)) > 0.014 ||
            abs(d - rim / 2) < 0.5 ||
            abs(around(px, pz)) < 0.3 ||
            abs(around(px, pz, 0.6)) < 0.3;
        }
      fine.push(bends);
    }
  const isFine = (i, j) =>
    i >= 0 && j >= 0 && i < nx && j < nz && fine[i + j * nx];
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const x = west + i * size,
        z = north + j * size,
        s = size / 3;
      if (isFine(i, j)) {
        const c = Array.from({ length: 16 }, (_, k) =>
          corner(x + (k % 4) * s, z + floor(k / 4) * s),
        );
        for (let k = 0; k < 11; k++) {
          if (k % 4 === 3) continue;
          face(c[k], c[k + 4], c[k + 1]);
          face(c[k + 1], c[k + 4], c[k + 5]);
        }
        continue;
      }
      // One fan, with extra corners beside a finer square.
      const ring = [];
      for (const [dx, dz, ux, uz, ni, nj] of [
        [0, 0, 0, 1, -1, 0],
        [0, 1, 1, 0, 0, 1],
        [1, 1, 0, -1, 1, 0],
        [1, 0, -1, 0, 0, -1],
      ])
        for (let k = 0; k < (isFine(i + ni, j + nj) ? 3 : 1); k++)
          ring.push(
            corner(x + dx * size + ux * k * s, z + dz * size + uz * k * s),
          );
      const middle = corner(x + size / 2, z + size / 2);
      ring.forEach((a, k) => face(middle, a, ring[(k + 1) % ring.length]));
    }

  // Beyond the edge the rock climbs on under the cliffs, and falls away
  // below the open ledge in the west.
  const inX = 32.65,
    inZ = north + nz * size - 0.35;
  const xs = [-47, -42, -38, -35, -inX],
    zs = [];
  for (let k = 1; k < 11; k++) xs.push(-inX + (k * 2 * inX) / 11);
  xs.push(inX, 35, 38, 42, 47);
  const n = ceil((inZ - north) / 4);
  for (let k = 0; k <= n; k++) zs.push(north + ((inZ - north) * k) / n);
  zs.push(108.5, 112, 117, 122);
  const outer = (x, z) => {
    const out = hypot(max(0, abs(x) - inX), max(0, z - inZ));
    const open =
      x < 0 ? smoothstep(z, 54, 58) * (1 - smoothstep(z, 73, 77)) : 0;
    const y = ground(x, z) - 0.07;
    // Keep the decorative snow apron below the viaduct and the approach
    // from the colossus. The terrain mesh here uses wide triangles.
    if (hypot(x, z) > 114 || (z >= inZ && abs(x + 15) < 8))
      return [x, y - 0.36, z];
    return [
      x,
      max(
        -0.04,
        y + out * (0.17 * smoothstep(z, 44, 54) * (1 - open) - 1.2 * open),
      ),
      z,
    ];
  };
  for (let i = 0; i + 1 < xs.length; i++)
    for (let j = 0; j + 1 < zs.length; j++) {
      if (xs[i] >= -inX && xs[i + 1] <= inX && zs[j + 1] <= inZ + 1e-6)
        continue;
      const [a, b, c, d] = [
        [i, j],
        [i + 1, j],
        [i, j + 1],
        [i + 1, j + 1],
      ].map(([u, v]) => outer(xs[u], zs[v]));
      const k = (i * 3 + j * 5) % 4;
      const tone = (k) =>
        zs[j] > 92 ? white[k] : a[1] < 1.4 ? meadow[k] : scree[k];
      paint([a, c, b], tone(k));
      paint([b, c, d], tone((k + 1) % 4));
    }

  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  );
  mesh.receiveShadow = true;
  mesh.name = "Mountain ground";
  parent.add(mesh);
  return mesh;
}
