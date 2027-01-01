import * as T from "three";
import { group, visibleGroup, box, cone, piece, rock, bake } from "../model.js";
import { floors, mineX } from "./prism-map.js";

const { sin, cos, PI, hypot } = Math;
const crystal = new T.OctahedronGeometry();
const luminous = new T.MeshBasicMaterial({ vertexColors: true });
// Cut away walls, arches and large gems between the chase camera and
// the courier. Preserve the ground even with the camera looking down.

export function cutaway(root, level) {
  const cutaways = new WeakMap();
  root.traverse((m) => {
    if (!m.isMesh) return;
    let mat = cutaways.get(m.material);
    if (!mat) {
      mat = m.material.clone();
      mat.onBeforeCompile = (shader) => {
        shader.vertexShader =
          "varying float rockY;\n" +
          shader.vertexShader.replace(
            "#include <project_vertex>",
            "#include <project_vertex>\nrockY=(modelMatrix*vec4(transformed,1.)).y;",
          );
        shader.fragmentShader =
          "varying float rockY;\nuniform float groundY;\n" +
          shader.fragmentShader.replace(
            "#include <clipping_planes_fragment>",
            "#include <clipping_planes_fragment>\nif(gl_FragCoord.w > .18 && rockY > groundY+.25)discard;",
          );
        shader.uniforms.groundY = level;
      };
      cutaways.set(m.material, mat);
    }
    m.material = mat;
  });
}
const gold = 0xffcf66;
function glow(g) {
  const m = bake(g, { cast: false, receive: false });
  if (m) m.material = luminous;
  return m;
}
function ring(g, c, x, y, z, r, width = 0.075) {
  const shape = new T.RingGeometry(r - width, r, 48).rotateX(-PI / 2);
  return piece(g, shape, c, x, y, z);
}
function gem(g, c, x, y, z, r, h) {
  return piece(g, crystal, c, x, y, z, r, h, r);
}
function gate(o, g, x, y, z, light) {
  for (const s of [-1, 1]) {
    cone(o, 0x393253, x + s * 3.25, y + 2, z, 0.65, 4, 0.79, 6);
    cone(o, 0x746293, x + s * 3.25, y + 0.36, z, 0.88, 0.8, 1, 6);
    cone(g, light, x + s * 3.25, y + 3.52, z, 0.64, 0.18, 1, 6);
    gem(g, light, x + s * 3.25, y + 4.98, z, 0.44, 1.4);
    box(o, 0x524577, x + s * 1.7, y + 4.85, z, 4.18, 0.67, 0.81).rotation.z =
      -s * 0.45;
    box(
      g,
      light,
      x + s * 1.7,
      y + 4.69,
      z + 0.42,
      3.88,
      0.08,
      0.05,
    ).rotation.z = -s * 0.45;
  }
  gem(g, gold, x, y + 5.65, z, 0.76, 1.25);
}
// The ramp begins behind the last vein, framed by paired crystals.
export function hollowGate(parent) {
  const stone = group(parent),
    glints = group(parent);
  gate(stone, glints, 0, 0, -21, floors[0].tint);
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++)
      box(
        glints,
        0x8effef,
        s * 0.46,
        0.047,
        -17 - j * 0.94,
        1.1,
        0.03,
        0.14,
      ).rotation.y = -s * 0.55;
  bake(stone);
  glow(glints);
}
function bridge(o, g, a, b, r, color, slope = 0) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    L = hypot(dx, dz),
    yaw = Math.atan2(dx, dz);
  const n = Math.ceil(L / 1.75),
    len = hypot(L, slope) / n;
  for (let j = 0; j < n; j++) {
    const t = (j + 0.5) / n,
      x = a.x + dx * t,
      z = a.z + dz * t,
      y = slope * (1 - t);
    const slab = (group, c, side, h, w, d, l) => {
      const m = box(
        group,
        c,
        x + cos(yaw) * side,
        y + h,
        z - sin(yaw) * side,
        w,
        d,
        l,
      );
      m.rotation.set(Math.atan2(slope, L), yaw, 0, "YXZ");
    };
    slab(
      o,
      j % 2 ? 0x47486a : 0x393a5d,
      0,
      -0.24,
      r * 2 + 0.22,
      0.44,
      len + 0.025,
    );
    if (!slope && (j < 5 || j >= n - 5)) continue;
    for (const s of [-1, 1]) {
      slab(o, 0x292a49, s * (r - 0.1), -0.04, 0.4, 0.27, len);
      slab(g, color, s * (r - 0.34), 0.016, 0.081, 0.048, len * 0.95);
      if (j % 4 === 1) {
        slab(o, 0x252041, s * r, 0.34, 0.41, 1.27, 0.51);
        gem(
          g,
          color,
          x + cos(yaw) * s * r,
          y + 1.15,
          z - sin(yaw) * s * r,
          0.24,
          0.46,
        );
      }
    }
    if (slope && j % 3 === 0)
      for (const s of [-1, 1])
        box(g, gold, x + s * 0.44, y + 0.06, z, 1, 0.052, 0.12).rotation.y =
          -s * 0.5;
  }
}
function pillar(o, g, f, x, z, h, w, j) {
  const c = f.tint;
  const stone = j % 2 ? 0x272744 : 0x403656;
  cone(o, stone, x, h / 2 - 14, z, w, h + 28, 0.8, 6);
  for (let i = 0; i < 3; i++) {
    const y = h - 1.3 - i * 3.2;
    cone(o, f.stone, x, y, z, w * 0.97, 0.55, 1, 6);
    cone(g, i === 1 ? f.accent : c, x, y - 0.45, z, w * 0.92, 0.105, 1, 6);
  }
  if (f.breed === "bone") {
    box(o, 0x88345c, x, h - 4, z, w * 1.2, 6, w * 1.92);
    for (const s of [-1, 1])
      box(g, gold, x, h - 4, z + s * w, 0.89, 0.89, 0.065).rotation.z = 0.78;
  } else {
    for (let k = -1; k <= 1; k++)
      gem(
        g,
        k ? c : f.accent,
        x + k * w * 0.6,
        h + 1.06,
        z,
        w * 0.39,
        k ? 2.68 : 4.65,
      ).rotation.z = -k * 0.31;
  }
}

function scenery(o, g, f) {
  const { tint, accent, stone } = f;
  // A distant vaulted shell with high ledges and formations in the void.
  for (let j = 0; j < 66; j++) {
    const a = (j * 2 * PI) / 66,
      x = 93 * sin(a),
      z = -31 + 76 * cos(a),
      h = 26 + 12 * sin(j * 27);
    if (Math.abs(x) < 19) continue;
    rock(o, j % 2 ? 0x292441 : stone, x, 1, z, 11, 51, 12);
    cone(o, 0x27233f, x * 0.83, h / 2 + 13, (z + 31) * 0.86 - 31, 1.4, h, 4, 6);
  }
  for (let j = 0; j < 48; j++) {
    const a = j * 2.4,
      d = 37 + 44 * ((j * 0.618) % 1),
      x = sin(a) * d,
      z = -32 + cos(a) * d;
    if (Math.abs(x) < 12 || Math.abs(z + 32) > 60) continue;
    const crowded =
      f.rooms.some((q) => hypot(x - q.x + mineX, z + f.z - q.z) < q.r + 10) ||
      f.bridges.some((q) => {
        const t = T.MathUtils.clamp(
          ((x + mineX - q.x) * q.dx + (z + f.z - q.z) * q.dz) * q.inv,
          0,
          1,
        );
        return hypot(x + mineX - q.x - t * q.dx, z + f.z - q.z - t * q.dz) < 12;
      });
    if (crowded) continue;
    const h = 6 + (j % 6) * 3;
    pillar(o, g, f, x, z, h, 1.8 + (j % 3), j);
    if (f.i === 0 || f.i === 2)
      for (let k = 0; k < 4; k++)
        box(
          g,
          k % 2 ? tint : accent,
          x + 0.36 * k,
          h * 0.5 - 14,
          z + 2.65,
          0.36,
          h + 27,
          0.24,
        );
  }
  // Basalt colonnades and curtains of falling water or magma flank the road.
  for (const s of [-1, 1])
    for (let j = 0; j < 9; j++) {
      const x = s * (75 + sin(j * 4) * 3),
        z = 8 - j * 10,
        h = 10 + cos(j * 5) * 7;
      pillar(o, g, f, x, z, h, 2.75, j);
      if (f.i === 1) box(o, 0x847493, x, h, z - 4.5, 2, 1.6, 10);
    }
  for (const { x: wx, z: wz, r, id } of f.rooms) {
    const x = wx - mineX,
      z = wz - f.z;
    cone(o, stone, x, -0.34, z, r + 0.25, 0.68, 1, 36);
    cone(o, 0x201d38, x, -10.7, z, r * 0.49, 20.2, 2.03, 18);
    cone(g, tint, x, -0.59, z, r + 0.32, 0.11, 1, 36);
    for (let j = 0; j < 28; j++) {
      const a = (j * PI) / 14,
        u = x + r * sin(a),
        v = z + r * cos(a);
      rock(o, j % 2 ? stone : 0x383456, u, -2.15, v, 1.45, 2.08, 1.45);
      if (j % 2 === 0)
        gem(g, j % 3 ? tint : accent, u, -4.6, v, 0.56, 2 + (j % 4));
      gem(g, tint, u, 0.058, v, 0.18, 0.13);
      if (j % 3 !== 0) continue;
      const onPath = f.bridges.some((b) => {
        const t = T.MathUtils.clamp(
          ((u + mineX - b.x) * b.dx + (v + f.z - b.z) * b.dz) * b.inv,
          0,
          1,
        );
        return (
          hypot(u + mineX - b.x - t * b.dx, v + f.z - b.z - t * b.dz) <
          b.r + 1.5
        );
      });
      if (onPath || (Math.abs(u) < 6 && (id === "lift" || id === "seal")))
        continue;
      if (f.i === 0) {
        cone(o, 0x72b0ad, u, 0.73, v, 0.12, 1.6, 0.61, 6);
        cone(g, j % 2 ? tint : accent, u, 1.61, v, 0.79, 0.51, 0.18, 8);
        cone(o, 0x397992, u, 1.43, v, 0.82, 0.17, 0.96, 8);
      } else if (f.i === 1) {
        box(o, 0x302542, u, 0.83, v, 1.09, 1.78, 0.5);
        for (const s of [-1, 1])
          box(g, gold, u, 1.25, v + 0.27, 0.42, 0.083, 0.06).rotation.z =
            s * 0.78;
      } else {
        for (let k = -1; k <= 1; k++) {
          cone(o, 0x342840, u + k * 0.65, 0.38, v, 0.47, k ? 1.2 : 2.5, 1, 6);
          cone(g, accent, u + k * 0.65, k ? 1 : 1.66, v, 0.45, 0.084, 1, 6);
        }
      }
    }
    ring(g, 0x8790bb, x, 0.026, z, r - 0.91);
    ring(
      g,
      id === "seal" ? gold : tint,
      x,
      0.033,
      z,
      id === "seal" ? 6.45 : 3.92,
      0.115,
    );
    ring(g, tint, x, 0.031, z, 3.4, 0.05);
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4;
      box(
        g,
        gold,
        x + 3.68 * sin(a),
        0.038,
        z + 3.68 * cos(a),
        0.35,
        0.025,
        0.35,
      ).rotation.y = 0.785 + a;
    }
  }
  for (const b of f.bridges) {
    const x = b.x - mineX,
      z = b.z - f.z;
    bridge(
      o,
      g,
      { x, z },
      { x: x + b.dx, z: z + b.dz },
      b.r,
      b.r < 3 ? accent : tint,
    );
  }
  bridge(o, g, { x: 0, z: 47 }, { x: 0, z: 13 }, 3.5, tint, 14);
  gate(o, g, 0, 0, 11, tint);
  if (f.i + 1 < floors.length) gate(o, g, 0, 0, -78, floors[f.i + 1].tint);
}

function landmark(parent, room, f) {
  const { id } = room;
  const base = group(parent, room.x - mineX, 0, room.z - f.z),
    o = group(base),
    g = group(base);
  const color = id === "west" ? f.tint : id === "east" ? f.accent : gold;
  if (id === "chest" || id === "echo") {
    box(o, 0x813626, 0, 0.56, 0, 2.24, 1.12, 1.25);
    for (const s of [-1, 1]) box(o, gold, s * 0.78, 0.61, 0, 0.16, 1.22, 1.39);
    box(g, gold, 0, 0.86, 0.67, 0.46, 0.55, 0.11);
    box(o, 0x27183b, 0, 0.92, 0.74, 0.1, 0.21, 0.04);
    gem(g, f.tint, 0, 1.97, 0, 0.42, 0.59);
  } else if (id === "lift") {
    for (const s of [-1, 1]) {
      ring(g, f.tint, 0, 2.1, 0, 2.4, 0.13).rotation.x = s * 1.25;
      gem(g, gold, 0, 2.4 + s * 0.47, 0, 0.46, 0.72);
    }
  } else {
    cone(o, 0x26213e, 0, 0.46, 0, 1.28, 0.92, 0.72, 8);
    cone(o, gold, 0, 0.95, 0, 0.99, 0.17, 1, 8);
    const size = id === "seal" ? 1.36 : 0.89;
    gem(g, color, 0, 2.9, 0, size, size * 1.75);
    for (const s of [-1, 1]) {
      const halo = ring(g, f.tint, 0, 2.9, 0, 1.88 * size, 0.066);
      halo.rotation.z = 0.52 * s;
      halo.rotation.x = 0.45 * s;
      gem(g, f.accent, s * 1.69 * size, 2.9, 0, 0.21, 0.48);
    }
  }
  bake(o);
  const light = glow(g);
  return (time, state) => {
    const done = state[id];
    light.rotation.y = id === "chest" || id === "echo" ? 0 : time * 0.77;
    light.position.y = 0.14 * sin(time * 2);
    if (id === "lift") {
      base.scale.setScalar(0.78);
    } else if (id === "chest" || id === "echo") {
      base.visible = !done;
    } else {
      light.scale.setScalar(done ? 0.32 : 1);
      light.position.y += done ? 0.72 : 0;
      light.rotation.x = done ? 0 : sin(time) * 0.08;
    }
  };
}
export function buildFloor(parent, f) {
  const root = visibleGroup(parent);
  root.position.set(mineX, f.y, f.z);
  const solid = group(root),
    shine = group(root);
  scenery(solid, shine, f);
  bake(solid, { cast: false });
  glow(shine);
  const marks = f.rooms.map((q) => landmark(root, q, f));
  cutaway(root, { value: f.y });
  const pos = new Float32Array(290 * 3);
  const dust = new T.BufferGeometry();
  const attr = new T.BufferAttribute(pos, 3);
  dust.setAttribute("position", attr);
  const motes = new T.Points(
    dust,
    new T.PointsMaterial({
      color: f.tint,
      size: 0.105,
      transparent: true,
      opacity: 0.9,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  motes.frustumCulled = false;
  root.add(motes);
  return {
    root,
    update(time, state, p) {
      for (const animate of marks) animate(time, state);
      for (let i = 0; i < attr.count; i++) {
        const radius = 2 + ((i * 11.38) % 27);
        attr.setXYZ(
          i,
          p.x - mineX + sin(i * 7.24 + time * 0.06) * radius,
          12 * ((time * 0.051 + i * 0.618) % 1) - 1,
          p.z - f.z + cos(i * 7.24 + time * 0.06) * radius,
        );
      }
      attr.needsUpdate = true;
    },
  };
}
