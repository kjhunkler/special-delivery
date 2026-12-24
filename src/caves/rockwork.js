import * as T from "three";
import { bounds } from "./map.js";
import { fromWall } from "./cavern.js";
import { atStairs, blend, ink, shade, zoneAt, zones } from "./zones.js";

const { smoothstep } = T.MathUtils;
const foot = 0.12;
const noise = (x, z, k = 0) => {
  const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

// March over the plan once. It gives the floor as small facets, and the
// outline as closed loops along which the walls rise.
function survey() {
  const facets = [],
    next = new Map(),
    points = new Map();
  const { west, north, east, south } = bounds;
  const wide = east - west + 1,
    deep = south - north + 1;
  const field = new Float32Array(wide * deep);
  for (let j = 0; j < deep; j++)
    for (let i = 0; i < wide; i++)
      field[j * wide + i] = fromWall(west + i, north + j) - foot;
  const cross = (a, b) => {
    const key = Math.min(a, b) * 2 + (Math.abs(a - b) === 1 ? 0 : 1);
    if (points.has(key)) return key;
    let inner = field[a] < 0 ? a : b,
      outer = field[a] < 0 ? b : a;
    const at = (k) => [west + (k % wide), north + Math.floor(k / wide)];
    inner = at(inner);
    outer = at(outer);
    for (let i = 0; i < 9; i++) {
      const mid = [(inner[0] + outer[0]) / 2, (inner[1] + outer[1]) / 2];
      if (fromWall(...mid) < foot) inner = mid;
      else outer = mid;
    }
    points.set(key, inner);
    return key;
  };
  for (let j = 0; j + 1 < deep; j++)
    for (let i = 0; i + 1 < wide; i++) {
      const k = j * wide + i;
      const corners = [k, k + wide, k + wide + 1, k + 1];
      const shape = [];
      let leaving = null,
        first = null;
      corners.forEach((a, n) => {
        const b = corners[(n + 1) % 4],
          inside = field[a] < 0;
        if (inside)
          shape.push([west + (a % wide), north + (a - (a % wide)) / wide]);
        if (inside === field[b] < 0) return;
        const key = cross(a, b);
        shape.push(points.get(key));
        if (inside) leaving = key;
        else if (leaving === null) first = key;
        else {
          next.set(leaving, key);
          leaving = null;
        }
      });
      if (leaving !== null) next.set(leaving, first);
      for (let n = 2; n < shape.length; n++)
        facets.push([shape[0], shape[n - 1], shape[n]]);
    }
  const loops = [];
  while (next.size) {
    const loop = [];
    let key = next.keys().next().value;
    while (next.has(key)) {
      loop.push(points.get(key));
      const after = next.get(key);
      next.delete(key);
      key = after;
    }
    loops.push(loop);
  }
  return { facets, loops };
}

// Evenly spaced posts along each loop, with the direction into the cave.
function space(loop) {
  const lengths = loop.map((p, i) => {
    const q = loop[(i + 1) % loop.length];
    return Math.hypot(q[0] - p[0], q[1] - p[1]);
  });
  const total = lengths.reduce((a, b) => a + b),
    n = Math.round(total / 1.3);
  const posts = [];
  let i = 0,
    done = 0;
  for (let k = 0; k < n; k++) {
    const goal = (total * k) / n;
    while (done + lengths[i] < goal) done += lengths[i++];
    const p = loop[i],
      q = loop[(i + 1) % loop.length],
      t = (goal - done) / (lengths[i] || 1);
    posts.push({ x: p[0] + (q[0] - p[0]) * t, z: p[1] + (q[1] - p[1]) * t });
  }
  posts.forEach((p, k) => {
    const a = posts[(k + n - 1) % n],
      b = posts[(k + 1) % n];
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    p.nx = (b.z - a.z) / d;
    p.nz = -(b.x - a.x) / d;
    p.zone = zoneAt(p.x, p.z);
  });
  return posts;
}

const plan = survey();
export const outline = plan.loops.map(space);

const tiers = [
  [-0.04, 0, 0],
  [0.85, 0.06, 0.5],
  [2, 0.2, 0.75],
  [3.3, 0.15, 0.9],
  [4.6, 0.1, 0.95],
  [5.7, 0, 0.85],
];
const flagstones = [0.86, 1.06, 0.96, 1.12];

// One mesh per zone. A wall only has its inner side, and a column of it
// can be left out while it stands between the courier and the camera.
export function makeRock(parents, lamps) {
  const tint = new T.Color(),
    dark = new T.Color(),
    warm = new T.Color();
  const parts = zones.map(() => ({ positions: [], colors: [], columns: [] }));
  // Lamps brighten the rock around them.
  const near = lamps.map((o) => ({ ...o, color: new T.Color(o.color) }));
  function shine(x, y, z, color) {
    for (const o of near) {
      const d = (o.x - x) ** 2 + (o.z - z) ** 2 + ((o.y ?? 1.5) - y) ** 2 * 0.5;
      const r = o.r * 1.25;
      if (d > r * r) continue;
      const k = (1 - Math.sqrt(d) / r) ** 2 * (o.power ?? 1) * 1.05;
      color.r += o.color.r * k * (0.3 + color.r);
      color.g += o.color.g * k * (0.3 + color.g);
      color.b += o.color.b * k * (0.3 + color.b);
    }
    return color;
  }
  for (const facet of plan.facets) {
    const x = (facet[0][0] + facet[1][0] + facet[2][0]) / 3,
      z = (facet[0][1] + facet[1][1] + facet[2][1]) / 3;
    const part = parts[zoneAt(x, z)];
    blend(x, z, [
      [tint, ink.floor],
      [dark, ink.rock],
    ]);
    const cobble =
      flagstones[(Math.floor(x / 2) * 7 + Math.floor(z / 2) * 3) & 3];
    // Dust and shade gather along the walls.
    tint
      .lerp(dark, 0.75 * smoothstep(fromWall(x, z), -1.5, 0))
      .multiplyScalar(cobble * (0.93 + 0.14 * noise(x, z)));
    for (const [u, v] of facet) {
      part.positions.push(u, 0, v);
      part.colors.push(...shine(u, 0, v, warm.copy(tint)).toArray());
    }
  }
  for (const posts of outline) {
    const n = posts.length;
    // The same corner is worked out for both of its columns.
    const corner = (i, j) => {
      const o = posts[i % n],
        [y, out, rough] = tiers[j];
      const a = noise(o.x, o.z, j),
        b = noise(o.x, o.z, j + 9);
      const back = out + rough * a,
        slip = j ? 0.55 * (b - 0.5) : 0;
      return [
        o.x - o.nx * back - o.nz * slip,
        y + (j ? 0.7 * (b - 0.4) + (j === 5 ? a * 0.9 : 0) : 0),
        o.z - o.nz * back + o.nx * slip,
      ];
    };
    for (let i = 0; i < n; i++) {
      const o = posts[i],
        q = posts[(i + 1) % n];
      const x = (o.x + q.x) / 2,
        z = (o.z + q.z) / 2;
      if (atStairs(x, z)) continue;
      const part = parts[o.zone];
      const start = part.positions.length / 3;
      blend(x, z, [
        [tint, ink.rock],
        [dark, shade.fog],
      ]);
      for (let j = 0; j + 1 < tiers.length; j++) {
        const a = corner(i, j),
          b = corner(i + 1, j),
          c = corner(i, j + 1),
          d = corner(i + 1, j + 1);
        const faces =
          (i + j) % 2
            ? [
                [a, c, d],
                [a, d, b],
              ]
            : [
                [a, c, b],
                [b, c, d],
              ];
        faces.forEach((face, k) => {
          const light = 0.8 + 0.5 * noise(x, z, j * 2 + k);
          for (const [u, y, v] of face) {
            part.positions.push(u, y, v);
            warm.copy(tint).multiplyScalar(light);
            shine(u, y, v, warm).lerp(dark, smoothstep(y, 3.1, 5.9) * 0.96);
            part.colors.push(...warm.toArray());
          }
        });
      }
      part.columns.push({
        x,
        z,
        nx: (o.nx + q.nx) / 2,
        nz: (o.nz + q.nz) / 2,
        start,
        count: part.positions.length / 3 - start,
      });
    }
  }
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.95,
    flatShading: true,
  });
  return parts.map(({ positions, colors, columns }, i) => {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(positions, 3),
    );
    geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    geometry.setIndex([...Array(positions.length / 3).keys()]);
    const mesh = new T.Mesh(geometry, material);
    mesh.receiveShadow = true;
    mesh.name = "Rock";
    parents[i].add(mesh);
    return { mesh, columns };
  });
}
