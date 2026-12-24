import * as T from "three";
import { bake, box, cone, form, piece, rock } from "../model.js";

const sides = [-1, 1];
const round = new T.SphereGeometry(1, 10, 7),
  bead = new T.SphereGeometry(1, 8, 5),
  nub = new T.SphereGeometry(1, 6, 4),
  chip = new T.IcosahedronGeometry(1, 0),
  gem = new T.OctahedronGeometry(1, 0),
  curl = new T.TorusGeometry(1, 0.28, 4, 8, 5);
const ball = (o, c, ...dims) => piece(o, round, c, ...dims);
const lump = (o, c, ...dims) => piece(o, bead, c, ...dims);
const knob = (o, c, ...dims) => piece(o, nub, c, ...dims);
const spark = (o, c, ...dims) => piece(o, gem, c, ...dims);
const dot = (o, c, ...dims) => piece(o, chip, c, ...dims);
const ink = 0x2e2233,
  white = 0xffffff,
  cream = 0xfff3dc,
  orange = 0xff9a26,
  pink = 0xffa7a6;

// Cross sections from tail to nose: forward, half width, half height, rise.
function barrel(o, color, profile, n = 12) {
  const m = form(
    o,
    color,
    profile.map(([z, w, h = w, y = 0]) => [z, w, h, -y]),
    n,
  );
  m.rotation.x = Math.PI / 2;
  return m;
}
function tilt(m, x = 0, y = 0, z = 0) {
  m.rotation.set(x, y, z);
  return m;
}
function shape(build) {
  const joint = new T.Group();
  build(joint);
  return bake(joint).geometry;
}

// Big dark eyes with a glint. The lids are a separate part, drawn only
// for the animals which are blinking or asleep.
function eyes(o, x, y, z, r, out = 0.8) {
  for (const s of sides) {
    dot(o, ink, s * x, y, z, r * 0.8, r * 1.12, r * 0.8);
    spark(
      o,
      white,
      s * (x + r * 0.5 * out),
      y + r * 0.5,
      z + r * 0.62,
      r * 0.32,
      r * 0.36,
      r * 0.3,
    );
  }
}
const lids = (color, x, y, z, r) =>
  shape((o) => {
    for (const s of sides) {
      knob(o, color, s * x, y + r * 0.1, z, r * 1.06, r * 1.2, r * 1.1);
      spark(
        o,
        ink,
        s * x * 1.04,
        y - r * 0.5,
        z + r * 0.62,
        r * 0.72,
        r * 0.16,
        r * 0.5,
      );
    }
  });
const leg = (color, hoof, length, r, foot = r * 1.12) =>
  shape((o) => {
    cone(o, color, 0, -length / 2, 0, r, length, 1.2, 6);
    cone(o, hoof, 0, -length + 0.045, 0.01, foot, 0.09, 0.88, 6);
  });
// Two slim sticks on webbed, triangular feet.
const claw = (color, length, r) =>
  shape((o) => {
    cone(o, color, 0, -length / 2, 0, r * 0.7, length, 1, 3);
    tilt(
      cone(o, color, 0, -length + 0.015, r * 1.4, r * 2.8, 0.03, 0.8, 3),
      0,
      Math.PI,
    );
  });
// A single wing mesh is shared by both sides. It hangs down from the
// shoulder and is symmetrical through its thickness.
const wing = (color, tip, length, depth) =>
  shape((o) => {
    knob(o, color, 0, -length * 0.42, 0, 0.042, length * 0.52, depth);
    spark(
      o,
      tip,
      0,
      -length * 0.66,
      -depth * 0.5,
      0.034,
      length * 0.4,
      depth * 0.72,
    );
  });

const builders = {
  cow: () => ({
    height: 1,
    belly: 0.46,
    neck: [0.2, 0.58],
    dip: [1.15, -0.36, 0.05],
    legs: [0.25, -0.15, 0.48, 0.5],
    tail: [0.24, -0.78],
    stride: 3.1,
    top: 1.75,
    body: shape((o) => {
      barrel(o, cream, [
        [-0.83, 0.02],
        [-0.78, 0.29, 0.29, 0.05],
        [-0.55, 0.44, 0.43, 0.02],
        [0, 0.51, 0.49, -0.03],
        [0.42, 0.45, 0.47],
        [0.72, 0.3, 0.36, 0.02],
        [0.8, 0.02, 0.02, 0.02],
      ]);
      const patch = 0x7a4330;
      knob(o, patch, 0.3, 0.17, 0.2, 0.22, 0.31, 0.32);
      knob(o, patch, -0.29, 0.13, -0.22, 0.22, 0.34, 0.36);
      knob(o, patch, 0.23, 0.13, -0.56, 0.2, 0.3, 0.21);
      knob(o, patch, -0.2, 0.21, 0.5, 0.2, 0.24, 0.2);
      knob(o, pink, 0, -0.4, -0.36, 0.2, 0.18, 0.2);
    }),
    head: shape((o) => {
      tilt(lump(o, cream, 0, 0.06, 0.08, 0.23, 0.24, 0.32), -0.4);
      ball(o, cream, 0, 0.26, 0.34, 0.27, 0.28, 0.27);
      knob(o, 0x7a4330, 0.16, 0.36, 0.33, 0.165, 0.2, 0.22);
      lump(o, pink, 0, 0.13, 0.56, 0.235, 0.165, 0.17);
      for (const s of sides) {
        spark(o, 0xb65a63, s * 0.1, 0.17, 0.71, 0.036, 0.045, 0.03);
        tilt(
          knob(
            o,
            s < 0 ? cream : 0x7a4330,
            s * 0.36,
            0.33,
            0.24,
            0.18,
            0.085,
            0.065,
          ),
          0,
          0,
          -s * 0.25,
        );
        tilt(
          cone(o, 0xf4d391, s * 0.17, 0.57, 0.26, 0.062, 0.2, 0.15, 6),
          0,
          0,
          -s * 0.42,
        );
      }
      spark(o, 0x7a4330, 0, 0.53, 0.35, 0.12, 0.09, 0.12);
      eyes(o, 0.165, 0.33, 0.515, 0.076);
      cone(o, 0xffb421, 0, -0.17, 0.27, 0.1, 0.15, 0.5, 7);
      spark(o, 0x8e5320, 0, -0.26, 0.27, 0.035, 0.035, 0.035);
    }),
    lids: lids(0xf6dcc0, 0.165, 0.33, 0.515, 0.076),
    leg: leg(cream, 0x5c3a35, 0.85, 0.115),
    tailPart: shape((o) => {
      tilt(box(o, cream, 0, -0.27, -0.06, 0.055, 0.58, 0.055), 0.2);
      dot(o, 0x7a4330, 0, -0.6, -0.12, 0.085, 0.15, 0.085);
    }),
    tints: [0xffffff, 0xffdcb8, 0xffffff, 0xf0c49e],
  }),
  sheep: () => ({
    height: 0.72,
    belly: 0.4,
    neck: [0.14, 0.4],
    dip: [0.95, -0.3, 0.04],
    legs: [0.2, -0.2, 0.26, 0.28],
    tail: [0.12, -0.56],
    stride: 4.6,
    top: 1.25,
    body: shape((o) => {
      ball(o, cream, 0, 0, 0, 0.42, 0.37, 0.55);
      for (const [x, y, z, r] of [
        [0, 0.27, 0.26, 0.27],
        [0, 0.31, -0.12, 0.28],
        [0, 0.17, -0.42, 0.26],
        [0, 0.02, 0.42, 0.25],
      ])
        rock(o, 0xfff9ea, x, y, z, r, r * 0.86, r);
      for (const s of sides)
        for (const [y, z, r] of [
          [0.08, 0.25, 0.25],
          [0.12, -0.08, 0.26],
          [0.03, -0.36, 0.24],
          [-0.15, 0.09, 0.22],
        ])
          tilt(
            rock(o, z < 0 ? 0xfff9ea : 0xf8ebd3, s * 0.27, y, z, r, r, r),
            s,
            z,
            0,
          );
    }),
    head: shape((o) => {
      const face = 0x5a4650;
      lump(o, face, 0, 0.1, 0.2, 0.17, 0.195, 0.24);
      knob(o, 0x74586a, 0, 0.02, 0.36, 0.115, 0.1, 0.1);
      for (const s of sides) {
        tilt(
          knob(o, face, s * 0.24, 0.13, 0.1, 0.14, 0.06, 0.075),
          0,
          0,
          -s * 0.45,
        );
        knob(o, white, s * 0.115, 0.17, 0.345, 0.07, 0.082, 0.05);
      }
      rock(o, 0xfff9ea, 0, 0.27, 0.12, 0.19, 0.13, 0.18);
      spark(o, 0xfff9ea, 0, 0.25, 0.25, 0.12, 0.09, 0.1);
      for (const s of sides) {
        dot(o, ink, s * 0.112, 0.165, 0.382, 0.04, 0.05, 0.03);
        spark(o, 0xffb8ae, s * 0.038, 0.05, 0.452, 0.022, 0.018, 0.018);
      }
    }),
    lids: shape((o) => {
      for (const s of sides)
        knob(o, 0x745a68, s * 0.115, 0.175, 0.348, 0.079, 0.09, 0.068);
    }),
    leg: leg(0x5a4650, 0x3d2c38, 0.52, 0.066, 0.078),
    tailPart: shape((o) => rock(o, 0xfff9ea, 0, -0.04, -0.05, 0.11, 0.15, 0.1)),
    tints: [0xffffff, 0xffffff, 0xf3dcc0, 0xffffff, 0xb9a19c],
  }),
  pig: () => ({
    height: 0.56,
    belly: 0.35,
    neck: [0.08, 0.4],
    dip: [0.6, -0.2, 0.05],
    legs: [0.19, -0.13, 0.29, 0.3],
    tail: [0.14, -0.6],
    stride: 5.6,
    top: 1,
    body: shape((o) => {
      barrel(o, pink, [
        [-0.61, 0.02, 0.02, 0.04],
        [-0.56, 0.22, 0.22, 0.03],
        [-0.36, 0.36, 0.34],
        [0, 0.4, 0.375, -0.01],
        [0.32, 0.36, 0.34],
        [0.54, 0.22, 0.23],
        [0.6, 0.02],
      ]);
      knob(o, 0xf07f8b, 0.24, 0.14, -0.2, 0.17, 0.225, 0.21);
      lump(o, 0xffc2bb, 0, -0.17, 0, 0.3, 0.225, 0.42);
    }),
    head: shape((o) => {
      ball(o, pink, 0, 0.12, 0.19, 0.275, 0.265, 0.25);
      tilt(cone(o, 0xff8590, 0, 0.06, 0.45, 0.13, 0.14, 0.92, 9), Math.PI / 2);
      for (const s of sides) {
        spark(o, 0xa53f58, s * 0.047, 0.065, 0.525, 0.026, 0.042, 0.016);
        tilt(
          cone(o, 0xf07f8b, s * 0.18, 0.39, 0.2, 0.105, 0.22, 0.05, 4),
          0.62,
          0.2 * s,
          -s * 0.35,
        );
        dot(o, 0xff7f8c, s * 0.205, 0.04, 0.33, 0.055, 0.04, 0.05);
      }
      eyes(o, 0.135, 0.2, 0.39, 0.054);
    }),
    lids: lids(0xffb9b4, 0.135, 0.2, 0.39, 0.054),
    leg: leg(pink, 0xa94f61, 0.43, 0.085),
    tailPart: shape((o) => {
      tilt(
        piece(o, curl, 0xf07f8b, 0, 0.03, -0.05, 0.075, 0.075, 0.1),
        0.35,
        0.6,
      );
    }),
    tints: [0xffffff, 0xfff0e8, 0xffffff, 0xffe2cf],
  }),
  horse: () => ({
    height: 1.24,
    belly: 0.42,
    neck: [0.2, 0.5],
    dip: [1.62, -0.24, 0.12],
    legs: [0.19, -0.12, 0.46, 0.5],
    tail: [0.24, -0.72],
    stride: 2.5,
    top: 2.3,
    body: shape((o) => {
      barrel(o, cream, [
        [-0.77, 0.02, 0.02, 0.05],
        [-0.71, 0.26, 0.29, 0.06],
        [-0.46, 0.38, 0.4, 0.04],
        [-0.05, 0.37, 0.38, -0.03],
        [0.36, 0.38, 0.41],
        [0.64, 0.25, 0.32, 0.05],
        [0.72, 0.02, 0.02, 0.06],
      ]);
    }),
    head: shape((o) => {
      const mane = 0x76463c;
      tilt(
        form(
          o,
          cream,
          [
            [-0.18, 0.02],
            [-0.14, 0.2, 0.27],
            [0.2, 0.155, 0.205],
            [0.56, 0.135, 0.165],
            [0.66, 0.02],
          ],
          10,
        ),
        0.5,
      );
      tilt(ball(o, cream, 0, 0.54, 0.37, 0.165, 0.185, 0.24), 0.4);
      tilt(lump(o, cream, 0, 0.42, 0.57, 0.12, 0.13, 0.21), 0.55);
      knob(o, 0xc99a89, 0, 0.35, 0.69, 0.125, 0.115, 0.115);
      tilt(spark(o, white, 0, 0.62, 0.55, 0.045, 0.13, 0.03), -0.55);
      for (const s of sides) {
        tilt(
          cone(o, cream, s * 0.095, 0.78, 0.26, 0.06, 0.21, 0.1, 5),
          0,
          0,
          -s * 0.2,
        );
        spark(o, ink, s * 0.06, 0.38, 0.785, 0.026, 0.034, 0.022);
      }
      for (const [y, z, r] of [
        [0.74, 0.32, 0.105],
        [0.67, 0.14, 0.14],
        [0.5, 0.01, 0.16],
        [0.3, -0.09, 0.17],
        [0.1, -0.17, 0.15],
      ])
        rock(o, mane, 0, y, z, 0.075, r, r);
      eyes(o, 0.122, 0.57, 0.45, 0.062, 1.2);
    }),
    lids: lids(0xe9d3bb, 0.122, 0.57, 0.45, 0.062),
    leg: leg(cream, 0x55383a, 1.12, 0.092, 0.125),
    tailPart: shape((o) => {
      tilt(
        form(
          o,
          0x76463c,
          [
            [-0.78, 0.01, 0.01, -0.03],
            [-0.56, 0.1, 0.1, -0.02],
            [-0.2, 0.09, 0.1],
            [0.04, 0.03, 0.04, 0.03],
          ],
          7,
        ),
        0.24,
      );
    }),
    tints: [0xd98c55, 0xf7ead8, 0xffc475],
  }),
  chicken: () => ({
    height: 0.36,
    belly: 0.19,
    neck: [0.1, 0.12],
    dip: [1.5, -0.13, 0.08],
    legs: [0.085, -0.13, 0.01],
    tail: [0.1, -0.2],
    wing: [0.195, 0.1, -0.01],
    stride: 9,
    top: 0.78,
    body: shape((o) => {
      ball(o, white, 0, 0, 0, 0.2, 0.2, 0.26);
    }),
    head: shape((o) => {
      lump(o, white, 0, 0.12, 0.05, 0.115, 0.2, 0.115);
      for (const [y, z] of [
        [0.31, 0.11],
        [0.335, 0.04],
        [0.29, -0.025],
      ])
        spark(o, 0xe63b39, 0, y, z, 0.028, 0.055, 0.044);
      tilt(cone(o, orange, 0, 0.19, 0.19, 0.045, 0.11, 0.05, 4), Math.PI / 2);
      spark(o, 0xe63b39, 0, 0.115, 0.165, 0.03, 0.05, 0.026);
      for (const s of sides) {
        dot(o, ink, s * 0.071, 0.22, 0.106, 0.03, 0.038, 0.03);
        spark(o, white, s * 0.088, 0.236, 0.126, 0.012, 0.012, 0.012);
      }
    }),
    lids: shape((o) => {
      for (const s of sides)
        dot(o, 0xf4d4b5, s * 0.074, 0.223, 0.108, 0.037, 0.044, 0.037);
    }),
    leg: claw(orange, 0.23, 0.026),
    wingPart: wing(0xf4e2cd, 0xdcb898, 0.27, 0.15),
    tailPart: shape((o) => {
      for (const [x, a] of [
        [0, -0.5],
        [-0.05, -0.8],
        [0.05, -0.8],
      ])
        tilt(
          spark(o, x ? 0xecd2b8 : white, x, 0.08, -0.05, 0.05, 0.17, 0.085),
          a,
          0,
          -x * 4,
        );
    }),
    tints: [0xffffff, 0xd88448, 0xffe2b0, 0xffffff, 0xb76a4a],
    young: 0xffdf55,
  }),
  duck: () => ({
    height: 0.13,
    belly: 0.12,
    neck: [0.11, 0.18],
    dip: [1, -0.05, 0.04],
    tail: [0.09, -0.29],
    wing: [0.175, 0.1, -0.03],
    stride: 5,
    top: 0.6,
    body: shape((o) => {
      barrel(
        o,
        white,
        [
          [-0.37, 0.01, 0.01, 0.13],
          [-0.27, 0.13, 0.1, 0.05],
          [-0.03, 0.2, 0.17],
          [0.18, 0.17, 0.17, 0.01],
          [0.31, 0.01, 0.01, 0.04],
        ],
        10,
      );
    }),
    head: shape((o) => {
      tilt(knob(o, white, 0, 0.08, 0, 0.082, 0.17, 0.088), 0.15);
      lump(o, white, 0, 0.23, 0.055, 0.115, 0.115, 0.125);
      dot(o, orange, 0, 0.2, 0.2, 0.068, 0.027, 0.09);
      for (const s of sides) {
        dot(o, ink, s * 0.075, 0.255, 0.112, 0.028, 0.036, 0.028);
        spark(o, white, s * 0.092, 0.272, 0.129, 0.011, 0.011, 0.011);
      }
    }),
    lids: shape((o) => {
      for (const s of sides)
        dot(o, 0xf3dfc6, s * 0.077, 0.257, 0.113, 0.035, 0.042, 0.035);
    }),
    wingPart: wing(0xf6ecdf, 0xdfd4d2, 0.22, 0.19),
    tailPart: shape((o) => {
      tilt(dot(o, white, 0, 0.05, -0.03, 0.055, 0.1, 0.055), -0.6);
    }),
    tints: [0xffffff],
    young: 0xffdd4d,
  }),
  dog: () => ({
    height: 0.5,
    belly: 0.2,
    neck: [0.13, 0.27],
    dip: [0.9, -0.12, 0.02],
    legs: [0.105, -0.02, 0.23, 0.27],
    tail: [0.1, -0.38],
    stride: 5.8,
    top: 1.05,
    body: shape((o) => {
      const coat = 0xc77a3c;
      barrel(
        o,
        coat,
        [
          [-0.41, 0.02, 0.02, 0.04],
          [-0.36, 0.14, 0.15, 0.02],
          [-0.12, 0.18, 0.18, 0.01],
          [0.18, 0.2, 0.225],
          [0.35, 0.13, 0.17, 0.04],
          [0.4, 0.02, 0.02, 0.05],
        ],
        7,
      );
      dot(o, cream, 0, -0.04, 0.25, 0.155, 0.2, 0.17);
      tilt(cone(o, 0xdc3d45, 0, 0.17, 0.29, 0.155, 0.07, 1, 6), 0.6);
    }),
    head: shape((o) => {
      const coat = 0xc77a3c;
      lump(o, coat, 0, 0.21, 0.11, 0.195, 0.19, 0.19);
      dot(o, cream, 0, 0.14, 0.27, 0.105, 0.095, 0.15);
      spark(o, ink, 0, 0.195, 0.4, 0.048, 0.038, 0.036);
      spark(o, 0xff7f8c, 0, 0.06, 0.33, 0.04, 0.045, 0.05);
      for (const s of sides) {
        tilt(
          dot(o, 0x7c432d, s * 0.2, 0.17, 0.07, 0.055, 0.17, 0.105),
          0,
          0,
          s * 0.25,
        );
        dot(o, ink, s * 0.08, 0.265, 0.25, 0.035, 0.045, 0.03);
        spark(o, white, s * 0.091, 0.285, 0.273, 0.013, 0.013, 0.012);
      }
    }),
    lids: shape((o) => {
      for (const s of sides)
        dot(o, 0xdc9553, s * 0.081, 0.268, 0.251, 0.043, 0.052, 0.038);
    }),
    leg: shape((o) => {
      cone(o, 0xc77a3c, 0, -0.22, 0, 0.055, 0.44, 1.25, 4);
      box(o, cream, 0, -0.445, 0.025, 0.115, 0.07, 0.16);
    }),
    tailPart: shape((o) => {
      tilt(cone(o, 0xc77a3c, 0, 0.13, -0.06, 0.05, 0.28, 0.9, 5), -0.45);
      spark(o, cream, 0, 0.28, -0.13, 0.055, 0.085, 0.055);
    }),
    tints: [0xffffff],
  }),
  cat: () => ({
    height: 0.34,
    belly: 0.13,
    neck: [0.08, 0.2],
    dip: [0.9, -0.08, 0.02],
    legs: [0.07, 0, 0.17, 0.2],
    tail: [0.07, -0.28],
    stride: 8,
    top: 0.75,
    body: shape((o) => {
      const coat = 0xf39a3d;
      barrel(
        o,
        coat,
        [
          [-0.3, 0.02, 0.02, 0.03],
          [-0.25, 0.11, 0.115, 0.01],
          [0, 0.13, 0.13],
          [0.2, 0.11, 0.125, 0.01],
          [0.28, 0.02, 0.02, 0.03],
        ],
        7,
      );
      for (const z of [-0.13, 0.03])
        box(o, 0xcb632a, 0, 0.105, z, 0.17, 0.06, 0.045);
      dot(o, cream, 0, -0.01, 0.2, 0.09, 0.11, 0.09);
    }),
    head: shape((o) => {
      const coat = 0xf39a3d;
      lump(o, coat, 0, 0.14, 0.09, 0.165, 0.14, 0.135);
      dot(o, cream, 0, 0.095, 0.195, 0.075, 0.05, 0.055);
      spark(o, 0xf26f7d, 0, 0.122, 0.245, 0.02, 0.015, 0.016);
      box(o, white, 0, 0.1, 0.205, 0.38, 0.009, 0.009);
      box(o, 0xcb632a, 0, 0.255, 0.13, 0.035, 0.04, 0.12);
      for (const s of sides) {
        tilt(
          cone(o, coat, s * 0.1, 0.28, 0.07, 0.065, 0.13, 0.05, 4),
          0,
          0,
          -s * 0.2,
        );
        dot(o, 0x68c36a, s * 0.072, 0.165, 0.195, 0.04, 0.046, 0.032);
        spark(o, ink, s * 0.076, 0.165, 0.22, 0.02, 0.038, 0.018);
      }
    }),
    lids: shape((o) => {
      for (const s of sides)
        dot(o, 0xf9b160, s * 0.074, 0.168, 0.2, 0.047, 0.053, 0.044);
    }),
    leg: shape((o) => {
      cone(o, 0xf39a3d, 0, -0.16, 0, 0.038, 0.32, 1.2, 4);
      box(o, cream, 0, -0.32, 0.015, 0.075, 0.04, 0.105);
    }),
    tailPart: shape((o) => {
      tilt(cone(o, 0xf39a3d, 0, 0.12, -0.07, 0.034, 0.28, 1, 4), -0.5);
      cone(o, 0xf39a3d, 0, 0.31, -0.135, 0.034, 0.16, 0.95, 4);
      spark(o, 0xcb632a, 0, 0.4, -0.135, 0.036, 0.06, 0.036);
    }),
    tints: [0xffffff],
  }),
  pigeon: () => ({
    height: 0.2,
    belly: 0.11,
    neck: [0.06, 0.09],
    dip: [1.5, -0.06, 0.05],
    legs: [0.045, -0.07, 0.01],
    tail: [0.02, -0.15],
    wing: [0.105, 0.06, -0.01],
    stride: 13,
    top: 0.45,
    body: shape((o) => {
      lump(o, 0x91a5c2, 0, 0, 0, 0.11, 0.115, 0.19);
    }),
    head: shape((o) => {
      knob(o, 0x3c9c91, 0, 0.055, 0.02, 0.07, 0.1, 0.07);
      spark(o, 0x8c67b0, 0, 0.0, 0.035, 0.078, 0.06, 0.07);
      knob(o, 0x6e83ab, 0, 0.145, 0.045, 0.066, 0.063, 0.072);
      tilt(
        cone(o, 0x4b4251, 0, 0.135, 0.135, 0.022, 0.07, 0.1, 4),
        Math.PI / 2,
      );
      for (const s of sides) {
        spark(o, orange, s * 0.052, 0.158, 0.075, 0.019, 0.023, 0.019);
        spark(o, ink, s * 0.063, 0.158, 0.081, 0.012, 0.015, 0.013);
      }
    }),
    lids: shape((o) => {
      for (const s of sides)
        spark(o, 0x9dadc9, s * 0.055, 0.159, 0.077, 0.024, 0.027, 0.024);
    }),
    leg: claw(0xf07f8b, 0.13, 0.016),
    wingPart: wing(0xb3c2d8, 0x55658c, 0.2, 0.12),
    tailPart: shape((o) => {
      tilt(box(o, 0x55658c, 0, 0, -0.07, 0.11, 0.022, 0.17), -0.12);
    }),
    tints: [0xffffff, 0xe6e4ee, 0xffe8dc],
  }),
};

const cache = new Map();
export function animalModel(kind) {
  if (!cache.has(kind)) cache.set(kind, builders[kind]());
  return cache.get(kind);
}
export const modelKinds = Object.keys(builders);

export function heartGeometry() {
  const s = new T.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.75, 0.05, -0.55, 0.55, -0.24, 0.5);
  s.quadraticCurveTo(-0.05, 0.47, 0, 0.27);
  s.quadraticCurveTo(0.05, 0.47, 0.24, 0.5);
  s.bezierCurveTo(0.55, 0.55, 0.75, 0.05, 0, -0.5);
  return new T.ExtrudeGeometry(s, {
    depth: 0.14,
    bevelSize: 0.05,
    bevelThickness: 0.06,
    bevelSegments: 1,
    curveSegments: 5,
  }).translate(0, 0, -0.07);
}

// Hip, neck and wing joints, all in the space of the rolling body.
const origin = new T.Vector3(),
  euler = new T.Euler(),
  turnTo = new T.Quaternion(),
  size = new T.Vector3(),
  body = new T.Matrix4(),
  joint = new T.Matrix4();
function local(out, x, y, z, rx, ry, rz, s = 1, order = "XYZ") {
  origin.set(x, y, z);
  turnTo.setFromEuler(euler.set(rx, ry, rz, order));
  return out.compose(origin, turnTo, size.setScalar(s));
}

// emit(part, matrix) is called for each visible piece of the animal.
export function poseAnimal(a, floor, emit) {
  const m = animalModel(a.kind);
  const { sin, cos, abs, max, PI } = Math;
  const t = a.time,
    s = a.scale,
    gait = a.phase * m.stride;
  const bird = !!m.wing,
    swims = a.kind === "duck",
    flying = a.y > 0.02;
  const happy = a.act === "greet" ? 1 - a.left / a.length : 0;
  const joy = happy && sin(happy * PI);
  const hop = joy * abs(sin(happy * PI * 3)) * (0.16 + m.height * 0.13);
  const drop = m.height - m.belly;
  const wag = a.kind === "dog" ? 0.35 + 0.65 * max(joy, a.follow ? 1 : 0) : joy;
  const wriggle = a.roll * (2.75 + 0.3 * sin(t * 8));
  const breath = 0.012 * sin(t * 2.1) * m.height;

  let y = m.height + breath + 0.03 * m.height * abs(sin(gait)) * a.walk;
  y -= a.rest * drop + a.sit * drop * 0.36;
  y += ((m.belly - m.height) * (1 - cos(wriggle))) / 2;
  y += 0.1 * (1 - cos(wriggle)) * m.height;
  if (swims) y += 0.018 * sin(t * 2.3) - 0.015;
  local(
    body,
    a.x,
    floor + a.y + (y + hop) * s,
    a.z,
    a.dip * 0.09 -
      a.sit * 0.55 +
      a.tip * 1.35 -
      (flying ? 0.35 : 0) -
      joy * 0.08,
    a.yaw,
    wriggle +
      (bird && !swims && !flying ? 0.07 : 0.022) * sin(gait) * a.walk +
      joy * 0.07 * sin(t * 17),
    s,
    "YXZ",
  );
  emit("body", body);

  const nod = a.dip * (0.1 + 0.1 * sin(t * (bird ? 13 : 5)));
  const beat = bird && a.dip ? max(0, sin(t * 6.5)) : 1;
  const down = a.dip * (bird ? 0.35 + 0.65 * beat : 1);
  const toss =
    a.act === "toss" ? sin(t * 7) * sin((PI * a.left) / a.length) : 0;
  local(
    joint,
    0,
    m.neck[0] + m.dip[1] * down - a.rest * 0.06 * m.height,
    m.neck[1] +
      m.dip[2] * down +
      (bird && !swims ? 0.025 * sin(gait * 2) * a.walk : 0),
    m.dip[0] * down +
      nod * 0.5 +
      a.rest * (bird ? 0.5 : 0.28) +
      a.sit * 0.5 +
      a.tip * 1.4 -
      toss * 0.32 -
      joy * 0.2 +
      0.05 * sin(gait * 2) * a.walk +
      (a.talk > 0 ? -0.25 * sin(a.talk * 8) : 0),
    a.look * (1 - 0.8 * a.dip),
    joy * 0.22 * sin(t * 9) + 0.12 * a.look * a.sit,
    a.baby ? 1.22 : 1,
  ).premultiply(body);
  emit("head", joint);
  const blink = (t * 0.31 + a.index * 0.37) % 1;
  if (a.rest > 0.6 || blink > 0.955 || (joy > 0.55 && !bird))
    emit("lids", joint);

  if (m.legs) {
    const [x, top, front, back = 0] = m.legs;
    const swing = 0.52 * a.walk;
    for (let i = 0; i < (bird ? 2 : 4); i++) {
      const fore = i < 2,
        side = i % 2 ? 1 : -1;
      const beat = gait + (fore === side > 0 ? 0 : PI);
      let angle = sin(beat) * swing;
      if (!bird) {
        angle += a.rest * (fore ? -1.5 : -1.35);
        angle += a.sit * (fore ? 0.55 : -0.72);
        angle += a.roll * (0.5 * sin(t * 9 + i * 1.7) - (fore ? 0.2 : -0.2));
        angle -= a.dip * 0.09;
      } else {
        if (flying) angle = 1.1;
        if (a.rest) angle -= a.rest * 1.4;
      }
      local(joint, side * x, top, fore ? front : -back, angle, 0, 0);
      emit("leg", joint.premultiply(body));
    }
  }
  local(
    joint,
    0,
    m.tail[0],
    m.tail[1],
    -0.15 * a.walk + (bird ? 0 : 0.12 * sin(t * 1.3 + a.index)),
    wag * 0.55 * sin(t * 15),
    (bird ? 0.12 * sin(t * 9) * a.tip : 0.2 * sin(t * 1.9 + a.index)) *
      (a.kind === "pig" ? 0.5 : 1),
  );
  emit("tail", joint.premultiply(body));
  if (!m.wing) return;
  const [x, up, z] = m.wing;
  const flap = max(a.flap, joy) * (1.25 + 0.95 * sin(t * (flying ? 27 : 21)));
  for (const side of sides) {
    local(
      joint,
      side * x,
      up,
      z,
      0.42 * (1 - max(a.flap, joy)),
      0,
      side * (0.1 + flap),
    );
    emit("wing", joint.premultiply(body));
  }
}
