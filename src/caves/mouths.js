import * as T from "three";
import { bake, group } from "../model.js";
import { ground } from "../terrain.js";
import { portals, underground } from "./map.js";
import {
  entrances,
  gateway,
  half,
  lands,
  opening,
  setting,
  spring,
  stairs,
} from "./entrances.js";

const { PI: pi, sin, cos, min, max, abs, hypot, sqrt } = Math;
const sides = [-1, 1];
const from = new T.Color(),
  to = new T.Color();
const mix = (a, b, t) =>
  from
    .set(a)
    .lerp(to.set(b), max(0, min(1, t)))
    .getHex();

// Unlit triangles with a colour in every corner, for all that glows.
function painter() {
  const position = [],
    color = [],
    tint = new T.Color();
  const face = (points, colors) => {
    for (let i = 1; i + 1 < points.length; i++)
      for (const k of [0, i, i + 1]) {
        position.push(...points[k]);
        color.push(...tint.set(colors[k]).toArray());
      }
  };
  return {
    face,
    // Join lines of points. Each corner takes its colour from its place.
    strip(rows, shade) {
      for (let j = 1; j < rows.length; j++)
        for (let i = 1; i < rows[j].length; i++) {
          const [a, b] = [rows[j - 1], rows[j]];
          const four = [a[i - 1], a[i], b[i], b[i - 1]];
          face(four, four.map(shade));
        }
    },
    finish() {
      const geometry = new T.BufferGeometry();
      for (const [name, list] of [
        ["position", position],
        ["color", color],
      ])
        geometry.setAttribute(name, new T.Float32BufferAttribute(list, 3));
      return geometry;
    },
  };
}

// Light rises from the depth: bright gold below, dusk under the arch.
const ember = (y) =>
  y < 0.5
    ? mix(0xffd070, 0xf5933a, y + 0.5)
    : y < 1.5
      ? mix(0xf5933a, 0x8a4040, y - 0.5)
      : mix(0x8a4040, 0x2b1d3a, y - 1.5);

// Where the stairs down begin, and the wall at the back of the arch.
const first = -0.25,
  rear = -2.36;
const across = [-1.5, -0.5, 0.5, 1.5];
function throat(level) {
  const p = painter();
  const floor = (u, v, y = 0.05) => [u, level(u, v) + y, v];
  p.strip(
    [0.46, 0.1, first].map((v) => across.map((u) => floor(u, v))),
    ([, , v]) => mix(0x9c7658, 0xe0a860, (0.46 - v) / 0.71),
  );
  // Stairs run on below the ground, see hole().
  const steps = 6,
    tread = 0.42,
    end = first - steps * tread;
  const base = level(0, first);
  for (let i = 0; i < steps; i++) {
    const y = base - (i + 0.7) * 0.075,
      z = first - i * tread,
      tone = mix(0x6b4038, 0xe08a3a, i / 5);
    const row = (v) => sides.map((s) => [s * 1.5, y, v]);
    p.strip([row(z), row(z - 0.08)], () => mix(0xd9a066, 0xffe9a0, i / 4));
    p.strip([row(z - 0.08), row(z - tread)], ([, , v]) =>
      v > z - 0.2 ? tone : mix(tone, 0x2f1c30, 0.6),
    );
  }
  for (const s of sides)
    p.strip(
      [first, end].map((v) => [-1.4, 0.5].map((y) => [s * 1.5, base + y, v])),
      ([, y]) => ember(y - base - 0.2),
    );
  p.strip(
    [-1.4, 0.6].map((y) => sides.map((s) => [s * 1.5, base + y, end])),
    () => 0xffc45c,
  );
  const ring = opening(0.03, -0.5);
  p.strip(
    [0.32, -0.9, rear].map((v) => ring.map(([x, y]) => [x, y, v])),
    ([, y, v]) => mix(0x8d6552, ember(y), (0.32 - v) / 1.5),
  );
  p.strip(
    [0, 0.5, 1, 1.6, 2.2, 2.7, 3.1, 3.37].map((y) => {
      const w = 1.52 * sqrt(max(0, 1 - (max(0, y - spring) / 1.17) ** 2));
      return [-1, -0.5, 0, 0.5, 1].map((k) => [k * w, y, rear]);
    }),
    ([x, y]) => ember(y + 0.35 * abs(x) - 0.15),
  );
  // Three bright arrow heads on the ground lead in.
  for (const [v, w] of [
    [1.15, 0.72],
    [2.05, 0.8],
    [2.95, 0.88],
  ])
    for (const s of sides)
      for (const [e, y, colors] of [
        [0.09, 0.075, Array(4).fill(0x5a3558)],
        [0, 0.095, [0xfff6b0, 0xffd84f, 0xffb52e, 0xffd84f]],
      ]) {
        const x = s * (w + e),
          back = v + w * 0.72;
        p.face(
          [
            floor(0, v - e, y),
            floor(x, back - e * 0.4, y),
            floor(x, back + 0.4 + e, y),
            floor(0, v + 0.4 + e, y),
          ],
          colors,
        );
      }
  return p;
}

// The round blue crystal over every way down, the same on all of them. It
// is a picture of the root crystal below the castle.
function gem(p, y, z) {
  const n = 10,
    at = (i, r, out) => {
      const t = (i * 2 * pi) / n;
      return [r * sin(t), y + r * cos(t), z + out];
    };
  for (let i = 0; i < n; i++) {
    const a = at(i, 0.36, 0.24),
      b = at(i + 1, 0.36, 0.24);
    p.face(
      [at(i, 0.68, 0.04), at(i + 1, 0.68, 0.04), b, a],
      Array(4).fill([0x1f7dff, 0x46c3ff, 0x2f9bff][i % 3]),
    );
    p.face(
      [[0, y, z + 0.3], a, b],
      Array(3).fill([0xeaffff, 0x9cecff, 0xc6f6ff][i % 3]),
    );
  }
}

// A stairway up into the daylight of the land above.
function ascent(sky) {
  const p = painter();
  const n = 8,
    tread = 0.4,
    rise = 0.27,
    end = stairs - n * tread;
  const lit = (y) => mix(0x5a4a68, sky, (y - 0.1) / 2.4);
  for (let i = 0; i < n; i++) {
    const z = stairs - i * tread,
      y = i * rise;
    const row = (h, v) => sides.map((s) => [s * 1.6, h, v]);
    p.strip([row(y, z), row(y + rise, z)], () => mix(lit(y), 0x33263f, 0.45));
    p.strip([row(y + rise, z), row(y + rise, z - tread)], () =>
      mix(lit(y + 0.5), 0xffffff, 0.22),
    );
  }
  for (const s of sides)
    p.strip(
      [stairs, (stairs + end) / 2, end].map((v) =>
        [0, 1.4, 3.7].map((y) => [s * 1.6, y, v]),
      ),
      ([, y, v]) => lit(y * 0.55 + (stairs - v) * 0.5),
    );
  p.strip(
    [2, 3, 3.95].map((y) => sides.map((s) => [s * 1.6, y, end])),
    ([, y]) => mix(0xffffff, sky, (y - 2.2) / 1.6),
  );
  return p;
}

const glowing = new T.MeshBasicMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
// The stairs are drawn before anything else. An invisible lid over them then
// keeps the solid ground, or the wall of the cave, from covering them.
const unseen = new T.MeshBasicMaterial({
  colorWrite: false,
  side: T.DoubleSide,
});
function hole(root, painted, cover) {
  const inside = new T.Mesh(painted.finish(), glowing),
    lid = new T.Mesh(cover, unseen);
  inside.name = "Stairs";
  inside.renderOrder = -3;
  lid.name = "Lid";
  lid.renderOrder = -2;
  root.add(inside, lid);
}

// Soft discs of light that face the camera, shared by all openings.
function lights(parent, limit) {
  const flake = new T.CircleGeometry(1, 9),
    n = flake.attributes.position.count,
    fade = new Float32Array(n * 4).fill(1);
  for (let i = 1; i < n; i++) fade[i * 4 + 3] = 0;
  flake.setAttribute("color", new T.BufferAttribute(fade, 4));
  const mesh = new T.InstancedMesh(
    flake,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      fog: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
    }),
    limit,
  );
  const o = new T.Object3D(),
    tint = new T.Color();
  mesh.name = "Mouth sparkles";
  mesh.frustumCulled = false;
  mesh.setColorAt(0, tint);
  mesh.count = 0;
  parent.add(mesh);
  return {
    clear() {
      mesh.count = 0;
    },
    put({ x, z, sin, cos, base }, camera, [u, y, v], w, h, color, k, flat) {
      if (mesh.count === limit) return;
      const px = x + u * cos + v * sin,
        pz = z - u * sin + v * cos;
      o.position.set(px, base + y, pz);
      o.rotation.set(
        flat ? -pi / 2 : 0,
        flat ? 0 : Math.atan2(camera.x - px, camera.z - pz),
        0,
      );
      o.scale.set(w, h, 1);
      o.updateMatrix();
      mesh.setMatrixAt(mesh.count, o.matrix);
      mesh.setColorAt(mesh.count++, tint.set(color).multiplyScalar(k));
    },
    show() {
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    },
  };
}

// Does the entrance stand between the head of the courier and the camera?
// Looking in or out through the arch itself is fine.
const front = 0.75;
function covers(site, top, head, camera) {
  const turn = ({ x, z }) => {
    const dx = x - site.x,
      dz = z - site.z;
    return [dx * site.cos - dz * site.sin, dx * site.sin + dz * site.cos];
  };
  const [u, v] = turn(head),
    [cu, cv] = turn(camera),
    y = head.y - site.base;
  const du = cu - u,
    dv = cv - v,
    dy = camera.y - head.y;
  if (abs(u) < half && v < front && v > rear && dv > 0) {
    const t = (front - v) / dv;
    if (t > 1 || (abs(u + t * du) < half && y + t * dy < 3.2)) return false;
  }
  let enter = 0,
    exit = 1;
  for (const [start, step, low, high] of [
    [u, du, -2.95, 2.95],
    [v, dv, -3.75, front],
    [y, dy, -2, top],
  ]) {
    if (abs(step) < 1e-8) {
      if (start < low || start > high) return false;
      continue;
    }
    const p = (low - start) / step,
      q = (high - start) / step;
    enter = max(enter, min(p, q));
    exit = min(exit, max(p, q));
  }
  return enter <= exit;
}

// How far away an opening is still drawn, above and below the ground.
const reach = [55, 48];
export function makeMouths(scene) {
  const all = group(scene);
  all.name = "Ways to the deep roads";
  const place = (name, at) => {
    const base = ground(at.x, at.z),
      root = group(all, at.x, base, at.z);
    root.rotation.y = at.yaw;
    root.name = name;
    root.visible = false;
    return { ...at, sin: sin(at.yaw), cos: cos(at.yaw), base, root };
  };
  const mouths = portals.map(({ id, above }) => {
    const site = place(`Mouth ${id}`, above);
    const level = (u, v) =>
      ground(
        above.x + u * site.cos + v * site.sin,
        above.z - u * site.sin + v * site.cos,
      ) - site.base;
    const { y, z, top } = entrances[id](site.root, level);
    setting(site.root, y, z);
    bake(site.root);
    const inside = throat(level),
      lid = painter();
    gem(inside, y, z + 0.06);
    lid.strip(
      [first, -0.9, -1.6, rear].map((v) =>
        across.map((u) => [u, level(u, v) + 0.05, v]),
      ),
      () => 0,
    );
    hole(site.root, inside, lid.finish());
    return { ...site, y, z: site.z, out: z, top };
  });
  const gateways = portals.map(({ id, below }) => {
    const site = place(`Gateway ${id}`, below),
      { sky } = lands[id];
    gateway(site.root, id);
    bake(site.root);
    const shape = new T.Shape(
      opening(0, 0).map(([x, y]) => new T.Vector2(x, y)),
    );
    hole(
      site.root,
      ascent(sky),
      new T.ShapeGeometry(shape).translate(0, 0, stairs + 0.02),
    );
    return { ...site, sky };
  });
  const glow = lights(all, 72);
  const head = { x: 0, y: 0, z: 0 };

  function beckon(site, c, time) {
    const beat = 0.05 * sin(time * 2.1),
      put = (...light) => glow.put(site, c, ...light);
    put([0, site.y, site.out + 0.5], 1.6, 1.6, 0x2f9dff, 0.4 + 2 * beat);
    put([0, 0.9, -1.2], 1.5, 1.3, 0xff8a2a, 0.24 + beat);
    for (let i = 0; i < 16; i++) {
      const t = (time * (0.16 + 0.02 * (i % 4)) + i * 0.618) % 1,
        r = (0.07 + 0.05 * (i % 3)) * sin(pi * t);
      put(
        [
          1.15 * sin(i * 2.4) + 0.12 * sin(time + i),
          0.1 + 2.7 * t,
          -1.5 + 1.5 * t + 0.4 * sin(i * 5),
        ],
        r,
        r,
        i % 4 ? 0xffdc7a : 0x8fe8ff,
        1,
      );
    }
    // Sparks run along the arrows into the opening.
    for (let i = 0; i < 4; i++) {
      const t = (time * 0.45 + i / 4) % 1,
        r = 0.22 * sin(pi * t);
      put([0, 0.35, 3.6 - 4.2 * t], r, r, 0xffd35c, 1);
    }
  }
  function daylight(site, c, time) {
    const { sky } = site,
      put = (...light) => glow.put(site, c, ...light);
    put([0, 0.07, 0.1], 2.1, 2.1, sky, 0.4, true);
    put([0, 1.8, -0.7], 1.5, 2.3, sky, 0.26);
    for (let i = 0; i < 12; i++) {
      const t = (time * (0.09 + 0.01 * (i % 4)) + i * 0.618) % 1,
        r = (0.05 + 0.03 * (i % 3)) * sin(pi * t);
      put([1.2 * sin(i * 2.4), 3.2 - 3 * t, -0.9 + 1.5 * t], r, r, sky, 1);
    }
  }

  return (p, camera, time = 0) => {
    const deep = underground(p),
      c = camera.position;
    const near = (site) =>
      hypot(site.x - p.x, site.z - p.z) < reach[deep ? 1 : 0];
    head.x = p.x;
    head.z = p.z;
    head.y = ground(p.x, p.z) + (p.y || 0) + 1.4;
    glowing.color.setScalar(0.97 + 0.07 * sin(time * 2.6));
    glow.clear();
    for (const site of mouths) {
      site.root.visible =
        !deep && near(site) && !covers(site, site.top, head, c);
      if (site.root.visible) beckon(site, c, time);
    }
    for (const site of gateways) {
      // From behind, the arch would only block the view into the cave.
      const v = (c.x - site.x) * site.sin + (c.z - site.z) * site.cos;
      site.root.visible = deep && near(site) && v > stairs + 0.3;
      if (site.root.visible) daylight(site, c, time);
    }
    glow.show();
  };
}
