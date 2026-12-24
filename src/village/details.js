import * as T from "three";
import { box, cone, group, piece } from "../model.js";

// Arrange a detail once in its own local axes, then fold its pieces into
// the building's bake so the entire facade costs just one draw.
export function mount(parent, x, y, z, yaw, build) {
  const part = group(parent, x, y, z);
  part.rotation.y = yaw;
  build(part);
  part.updateMatrix();
  for (const child of [...part.children]) {
    child.applyMatrix4(part.matrix);
    parent.add(child);
  }
  parent.remove(part);
}

export function beam(o, tint, x1, y1, x2, y2, z, w, d = w) {
  const dx = x2 - x1,
    dy = y2 - y1;
  box(
    o,
    tint,
    (x1 + x2) / 2,
    (y1 + y2) / 2,
    z,
    Math.hypot(dx, dy),
    w,
    d,
  ).rotation.z = Math.atan2(dy, dx);
}

export function panel(o, tint, shape, z, depth) {
  const path = new T.Shape(shape.map(([x, y]) => new T.Vector2(x, y)));
  piece(
    o,
    new T.ExtrudeGeometry(path, { depth, bevelEnabled: false }),
    tint,
    0,
    0,
    z,
  );
}

export function disc(o, tint, x, y, z, radius, depth, n = 16) {
  cone(o, tint, x, y, z, radius, depth, 1, n).rotation.x = Math.PI / 2;
}

export function letter(o, x, y, z, w) {
  box(o, 0xca7634, x, y - 0.025 * w, z, 1.04 * w, 0.66 * w, 0.07 * w);
  box(o, 0xffefbc, x, y, z + 0.046 * w, w, 0.62 * w, 0.055 * w);
  for (const s of [-1, 1]) {
    beam(
      o,
      0xe3b27b,
      x + s * w * 0.48,
      y - w * 0.292,
      x,
      y + w * 0.068,
      z + w * 0.08,
      0.03 * w,
      0.018 * w,
    );
    beam(
      o,
      0xa5562c,
      x + s * w * 0.49,
      y + w * 0.29,
      x,
      y - w * 0.051,
      z + w * 0.096,
      0.047 * w,
      0.019 * w,
    );
  }
  disc(o, 0xb91f2b, x, y - w * 0.05, z + w * 0.118, 0.119 * w, 0.06 * w, 10);
  disc(o, 0xf34429, x, y - w * 0.042, z + w * 0.15, 0.086 * w, 0.02 * w, 10);
}

export function parcel(o, x, y, z, w, h, d, wrap, tie) {
  box(o, wrap, x, y + h / 2, z, w, h, d);
  box(o, tie, x, y + h / 2, z, 0.068, h + 0.014, d + 0.012);
  box(o, tie, x, y + h / 2, z, w + 0.018, h + 0.019, 0.068);
  box(
    o,
    0xffe7ab,
    x + w * 0.24,
    y + h * 0.66,
    z + d / 2 + 0.009,
    w * 0.23,
    h * 0.32,
    0.02,
  ).rotation.z = -0.15;
  disc(
    o,
    0xb63126,
    x + w * 0.24,
    y + h * 0.64,
    z + d / 2 + 0.025,
    0.039,
    0.021,
    7,
  );
}

// A planter with several sprays of leaves and clusters of little blossoms.
const bud = new T.OctahedronGeometry(1);
export function ivy(o, x, y, z, side, n) {
  // Uneven trailing tendrils around the eaves. Use the same small facets
  // and greens as the flower boxes, graduating to pale tips.
  for (let strand = 0; strand < 6; strand++) {
    const count = Math.max(1, Math.round(n * Math.pow(0.7, strand)));
    const X = x + side * (strand * 0.195 - 0.09);
    for (let j = 0; j < count; j++) {
      const a = j * 2.7 + strand,
        b = Math.sin(a);
      const u = X + 0.089 * b,
        v = y - 0.177 * j - 0.028 * strand,
        w = z + 0.069 * Math.cos(a);
      const color = [0x286436, 0x3a8239, 0x638e2c, 0x95ac32][
        j === count - 1 ? 3 : (j * 2 + strand) % 3
      ];
      piece(o, bud, color, u, v, w, 0.148, 0.22, 0.114).rotation.z = -0.92 * b;
      if ((strand * 2 + j) % 5 === 1) {
        piece(
          o,
          bud,
          j % 2 ? 0xee4337 : 0xffb212,
          u,
          v,
          w + 0.119,
          0.092,
          0.094,
          0.089,
        );
        piece(o, bud, 0xffde78, u, v, w + 0.2, 0.041, 0.043, 0.034);
      }
    }
  }
}

export function planter(o, x, y, z, w) {
  box(o, 0x79402a, x, y, z, w, 0.23, 0.32);
  box(o, 0xc97637, x, y + 0.089, z, w + 0.06, 0.069, 0.36);
  for (const s of [-1, 1])
    box(o, 0x463435, x + s * w * 0.39, y - 0.033, z, 0.065, 0.265, 0.34);
  for (let j = 0; j < 9; j++) {
    const a = x + w * (j - 4) * 0.105,
      h = y + 0.22 + 0.052 * Math.sin(j * 4);
    piece(
      o,
      bud,
      j % 2 ? 0x498133 : 0x74a22f,
      a,
      h,
      z + 0.08,
      0.109,
      0.223,
      0.129,
    ).rotation.z = Math.sin(j * 2);
    piece(o, bud, 0x2e712e, a, h - 0.05, z + 0.176, 0.106, 0.109, 0.124);
    if (j % 3 === 1) continue;
    piece(
      o,
      bud,
      [0xffc119, 0xfc4a27, 0xfff5db][Math.floor(j / 3)],
      a,
      h + 0.085,
      z + 0.157,
      0.116,
      0.123,
      0.11,
    ).rotation.z = j;
    piece(o, bud, 0xff9831, a, h + 0.085, z + 0.251, 0.052, 0.053, 0.035);
  }
}
