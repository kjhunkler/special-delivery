import * as T from "three";
import { bake, box, cone, form, group, piece, soft } from "./model.js";
import { iconUrl } from "./goods-icons.js";

const ball = new T.SphereGeometry(1, 10, 7);
const bead = new T.IcosahedronGeometry(1, 0);
const orb = (o, c, ...dims) => piece(o, ball, c, ...dims);
const nub = (o, c, ...dims) => piece(o, bead, c, ...dims);
const sides = [-1, 1];
const leaf = 0x5fae42;

// Move a tilted detail onto its parent, so the whole good bakes as one.
function settle(part) {
  part.updateMatrix();
  for (const mesh of [...part.children]) {
    mesh.applyMatrix4(part.matrix);
    part.parent.add(mesh);
  }
  part.removeFromParent();
}

function horseshoeShape() {
  const shape = new T.Shape();
  const arc = (r, i) => {
    const a = -0.72 + (i / 12) * (Math.PI + 1.44);
    return [Math.cos(a) * r, Math.sin(a) * r * 1.12];
  };
  for (let i = 0; i <= 12; i++) shape[i ? "lineTo" : "moveTo"](...arc(0.27, i));
  for (let i = 12; i >= 0; i--) shape.lineTo(...arc(0.16, i));
  return new T.ExtrudeGeometry(shape, {
    depth: 0.09,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 1,
  });
}

function ribbed() {
  const geo = new T.SphereGeometry(0.27, 32, 8);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getX(i), p.getZ(i));
    const r = 0.8 + 0.2 * Math.sqrt(Math.abs(Math.cos(a * 4)));
    p.setXYZ(i, p.getX(i) * r, p.getY(i) * 0.8, p.getZ(i) * r);
  }
  geo.computeVertexNormals();
  return geo;
}

// Unshared corners keep each cut of a gem flat.
function facets(top, bottom, height) {
  const geo = new T.CylinderGeometry(top, bottom, height, 8, 1, true);
  const flat = geo.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
}

// A slice of a cheese, lying flat with its tip at the origin.
function slice(from, to, r, depth) {
  const shape = new T.Shape();
  shape.moveTo(0, 0);
  const steps = Math.ceil((to - from) / 0.32);
  for (let i = 0; i <= steps; i++) {
    const a = from + ((to - from) * i) / steps;
    shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).rotateX(
    -Math.PI / 2,
  );
}

const shapes = {
  letter(o) {
    soft(o, 0xffeab0, 0, 0.19, 0, 0.54, 0.38, 0.07);
    for (const z of sides) {
      for (const s of sides) {
        box(
          o,
          0xb9632d,
          s * 0.125,
          0.265,
          z * 0.036,
          0.3,
          0.022,
          0.012,
        ).rotation.z = s * 0.62;
        box(
          o,
          0xdf9f58,
          s * 0.16,
          0.095,
          z * 0.035,
          0.24,
          0.016,
          0.01,
        ).rotation.z = -s * 0.68;
      }
      cone(o, 0xe23c2b, 0, 0.18, z * 0.042, 0.075, 0.034, 1, 12).rotation.x =
        Math.PI / 2;
    }
  },
  bread(o) {
    form(
      o,
      0xdc8733,
      [
        [0, 0, 0],
        [0, 0.23, 0.13],
        [0.05, 0.28, 0.18],
        [0.15, 0.27, 0.18],
        [0.24, 0.2, 0.12],
        [0.28, 0.09, 0.05],
        [0.285, 0, 0],
      ],
      16,
    );
    for (const x of [-0.13, 0, 0.13]) {
      const cut = orb(o, 0xffe2a0, x, 0.24, 0, 0.034, 0.06, 0.15);
      cut.rotation.y = 0.45;
      if (x) cut.position.y -= 0.02;
    }
  },
  flowers(o) {
    form(
      o,
      0x8f63d2,
      [
        [0, 0],
        [0, 0.07],
        [0.25, 0.17],
        [0.27, 0.19],
        [0.23, 0],
      ],
      10,
    );
    cone(o, 0xffd35c, 0, 0.1, 0, 0.122, 0.035, 1, 10);
    for (const [x, y, z, c] of [
      [0, 0.44, -0.06, 0xfff4dc],
      [-0.15, 0.36, 0.01, 0xff6f91],
      [0.15, 0.36, 0.01, 0xff9a3d],
      [0, 0.32, 0.14, 0xff5d6c],
    ]) {
      const bloom = group(o, x, y, z);
      bloom.rotation.set(0.55 + z * 3, 0, -x * 3, "ZXY");
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        nub(
          bloom,
          c,
          0.068 * Math.sin(a),
          0,
          0.068 * Math.cos(a),
          0.056,
          0.028,
          0.056,
        );
      }
      nub(bloom, 0xffc928, 0, 0.022, 0, 0.042, 0.032, 0.042);
      settle(bloom);
    }
    for (const s of sides)
      nub(o, leaf, s * 0.13, 0.29, 0.1, 0.1, 0.03, 0.05).rotation.z = s * 0.5;
  },
  cloth(o) {
    // A half-unrolled bolt, with its patterned end draped to the front.
    for (const [r, w, c] of [
      [0.145, 0.5, 0x2cc4b6],
      [0.105, 0.512, 0xfff0c9],
      [0.068, 0.522, 0x19a89d],
      [0.034, 0.532, 0xfff0c9],
    ])
      cone(o, c, 0, 0.27, -0.03, r, w, 1, 14).rotation.z = Math.PI / 2;
    soft(o, 0xf0b64a, 0, 0.065, -0.03, 0.48, 0.13, 0.27);
    const flap = group(o, 0, 0.28, 0.115);
    flap.rotation.x = -0.2;
    box(flap, 0x19a89d, 0, -0.14, 0, 0.5, 0.28, 0.022);
    box(flap, 0xffd35c, 0, -0.21, 0, 0.505, 0.035, 0.032);
    for (const x of [-0.15, 0, 0.15])
      nub(flap, 0xffd35c, x, -0.1, 0.01, 0.034, 0.034, 0.012);
    settle(flap);
  },
  pot(o) {
    form(
      o,
      0xd9683a,
      [
        [0, 0],
        [0, 0.13],
        [0.1, 0.215],
        [0.24, 0.235],
        [0.35, 0.18],
        [0.41, 0.1],
        [0.47, 0.115],
        [0.5, 0.15],
        [0.5, 0.115],
        [0.43, 0.07],
        [0.43, 0],
      ],
      14,
    );
    form(
      o,
      0xffcf6b,
      [
        [0.15, 0.226],
        [0.16, 0.24],
        [0.25, 0.243],
        [0.265, 0.228],
      ],
      14,
    );
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7;
      const tooth = group(o);
      tooth.rotation.y = a;
      box(tooth, 0xa83c22, 0, 0.205, 0.238, 0.118, 0.022, 0.018).rotation.z =
        i % 2 ? 0.6 : -0.6;
      settle(tooth);
    }
    cone(o, 0x71301c, 0, 0.445, 0, 0.095, 0.01, 1, 14);
  },
  horseshoe(o) {
    piece(o, horseshoeShape(), 0x9db4c9, 0, 0, -0.045);
    for (const s of sides)
      for (const a of [-0.35, 0.2, 0.75])
        box(
          o,
          0x37455a,
          s * 0.215 * Math.cos(a),
          0.24 * Math.sin(a),
          0,
          0.03,
          0.03,
          0.122,
        );
  },
  potion(o) {
    form(
      o,
      0xb04be0,
      [
        [0, 0],
        [0, 0.13],
        [0.07, 0.215],
        [0.16, 0.225],
        [0.22, 0.2],
      ],
      14,
    );
    form(
      o,
      0xe7a4ff,
      [
        [0.215, 0.205],
        [0.225, 0.204],
        [0.245, 0.187],
      ],
      14,
    );
    form(
      o,
      0xd3f0ff,
      [
        [0.245, 0.187],
        [0.3, 0.115],
        [0.33, 0.07],
        [0.43, 0.066],
        [0.435, 0.095],
        [0.46, 0.095],
        [0.465, 0],
      ],
      14,
    );
    cone(o, 0xc98645, 0, 0.49, 0, 0.058, 0.08, 1);
    for (const [x, y, z, r] of [
      [-0.1, 0.13, 0.18, 0.033],
      [0.04, 0.08, 0.2, 0.024],
      [0.1, 0.16, 0.185, 0.028],
      [0.02, 0.12, -0.215, 0.032],
      [-0.09, 0.17, -0.19, 0.024],
    ])
      nub(o, 0xf3ccff, x, y, z, r, r, r);
  },
  wheat(o) {
    form(
      o,
      0xe0a02c,
      [
        [0, 0],
        [0, 0.14],
        [0.17, 0.075],
        [0.32, 0.15],
        [0.33, 0],
      ],
      10,
    );
    cone(o, 0xd23c2c, 0, 0.17, 0, 0.095, 0.055, 1);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      const ear = group(o, Math.sin(a) * 0.1, 0.3, Math.cos(a) * 0.1);
      ear.rotation.set(Math.cos(a) * 0.42, 0, -Math.sin(a) * 0.42);
      for (let k = 0; k < 4; k++)
        nub(
          ear,
          k % 2 ? 0xffd04a : 0xf5b52e,
          k === 3 ? 0 : (k % 2 ? 1 : -1) * 0.028,
          k * 0.055,
          0,
          0.042,
          0.062,
          0.042,
        );
      settle(ear);
    }
  },
  milk(o) {
    form(
      o,
      0xfffdf5,
      [
        [0, 0],
        [0, 0.12],
        [0.025, 0.14],
        [0.27, 0.14],
      ],
      14,
    );
    form(
      o,
      0xc5e8fa,
      [
        [0.27, 0.141],
        [0.32, 0.125],
        [0.38, 0.072],
        [0.44, 0.07],
      ],
      14,
    );
    cone(o, 0x3b86d8, 0, 0.465, 0, 0.09, 0.06, 1, 12);
    for (const [a, y, w, h] of [
      [-0.5, 0.18, 0.06, 0.05],
      [0.55, 0.1, 0.055, 0.06],
      [1.7, 0.19, 0.06, 0.05],
      [2.8, 0.09, 0.065, 0.05],
      [3.8, 0.19, 0.055, 0.055],
      [4.9, 0.11, 0.06, 0.05],
    ])
      nub(
        o,
        0x4a3a44,
        Math.sin(a) * 0.132,
        y,
        Math.cos(a) * 0.132,
        w,
        h,
        0.02,
      ).rotation.y = a;
  },
  egg(o) {
    form(
      o,
      0xa9682a,
      [
        [0, 0],
        [0, 0.15],
        [0.09, 0.25],
        [0.16, 0.27],
        [0.17, 0.23],
        [0.09, 0],
      ],
      12,
    );
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const straw = group(o);
      straw.rotation.y = a;
      box(
        straw,
        i % 2 ? 0xf0bd62 : 0xcb8938,
        0,
        0.1 + 0.02 * (i % 3),
        0.245,
        0.17,
        0.028,
        0.03,
      ).rotation.set(0.4, 0, i % 2 ? 0.35 : -0.3);
      settle(straw);
    }
    for (const [x, z, c] of [
      [-0.105, -0.05, 0xffd3a0],
      [0.105, -0.05, 0xd9efee],
      [0, 0.095, 0xfff6df],
    ])
      orb(o, c, x, 0.22, z, 0.1, 0.14, 0.1);
  },
  wool(o) {
    orb(o, 0xff8fb0, 0, 0.25, 0, 0.236, 0.236, 0.236);
    const loop = new T.TorusGeometry(1, 0.11, 4, 12);
    for (const [x, y, strands] of [
      [0.5, 0.75, [-0.1, 0, 0.1]],
      [1.25, -0.6, [0.13, 0.19]],
    ]) {
      const wrap = group(o, 0, 0.25, 0);
      wrap.rotation.set(x, y, 0);
      for (const z of strands) {
        const r = Math.sqrt(0.234 ** 2 - z * z);
        piece(wrap, loop, z ? 0xe5688f : 0xc94876, 0, 0, z, r, r, 0.2);
      }
      settle(wrap);
    }
  },
  mushroom(o) {
    for (const [x, z, k, turn] of [
      [-0.04, 0, 1, 0],
      [0.2, 0.09, 0.5, -0.25],
    ]) {
      const cap = group(o, x, 0, z);
      cap.scale.setScalar(k);
      cap.rotation.z = turn;
      form(
        cap,
        0xffefcf,
        [
          [0, 0],
          [0, 0.1],
          [0.12, 0.075],
          [0.27, 0.09],
        ],
        8,
      );
      form(
        cap,
        0xe5392d,
        [
          [0.26, 0],
          [0.23, 0.2],
          [0.26, 0.235],
          [0.34, 0.215],
          [0.43, 0.13],
          [0.47, 0],
        ],
        12,
      );
      for (const [a, y, r] of [
        [0, 0.36, 0.19],
        [1.3, 0.34, 0.205],
        [2.5, 0.37, 0.185],
        [3.8, 0.34, 0.205],
        [5.1, 0.38, 0.18],
        [0, 0.46, 0.01],
      ])
        nub(
          cap,
          0xfff7e6,
          Math.sin(a) * r,
          y,
          Math.cos(a) * r,
          0.045,
          0.035,
          0.045,
        );
      settle(cap);
    }
  },
  carrot(o) {
    for (const [x, z, tilt] of [
      [-0.12, -0.02, -0.24],
      [0.12, -0.02, 0.24],
      [0, 0.06, 0],
    ]) {
      const root = group(o, x * 0.55, 0, z);
      root.rotation.z = -tilt;
      form(
        root,
        x ? 0xf47a1c : 0xff8f2b,
        [
          [0, 0],
          [0.02, 0.018],
          [0.2, 0.062],
          [0.31, 0.083],
          [0.35, 0.06],
          [0.355, 0],
        ],
        10,
      );
      for (const [y, s] of [
        [0.17, 1],
        [0.26, -1],
      ])
        box(root, 0xc9540f, s * 0.02, y, y * 0.24, 0.06, 0.012, 0.02);
      for (const s of [-1, 0, 1])
        nub(
          root,
          s ? 0x5fb840 : 0x3f9636,
          s * 0.045,
          0.42,
          0,
          0.034,
          0.1,
          0.034,
        ).rotation.z = -s * 0.5;
      settle(root);
    }
    cone(o, 0xd8482f, 0, 0.3, 0.015, 0.155, 0.03, 1, 12).scale.z = 0.12;
  },
  pumpkin(o) {
    piece(o, ribbed(), 0xff8a22, 0, 0.21, 0);
    cone(o, 0x5c9b3a, 0.012, 0.44, 0, 0.055, 0.11, 0.6, 7).rotation.z = -0.25;
    nub(o, leaf, -0.1, 0.415, 0.03, 0.1, 0.022, 0.06).rotation.z = 0.2;
  },
  apple(o) {
    form(
      o,
      0xe5332c,
      [
        [0.03, 0],
        [0, 0.08],
        [0.06, 0.16],
        [0.18, 0.225],
        [0.3, 0.235],
        [0.38, 0.19],
        [0.41, 0.11],
        [0.37, 0.03],
        [0.36, 0],
      ],
      18,
    );
    cone(o, 0x6b3820, 0.01, 0.43, 0, 0.02, 0.15, 1, 6).rotation.z = -0.2;
    nub(o, leaf, 0.115, 0.475, 0, 0.1, 0.022, 0.055).rotation.z = 0.35;
  },
  hay(o) {
    soft(o, 0xf4bd3b, 0, 0.18, 0, 0.52, 0.35, 0.35);
    for (const s of sides)
      box(o, 0x8a4a22, s * 0.125, 0.18, 0, 0.032, 0.364, 0.364);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        x = 0.23 * Math.sin(i * 1.93),
        face = i % 4;
      const straw = box(
        o,
        i % 3 ? 0xffe07a : 0xd3932a,
        face === 3 ? (i % 8 === 3 ? -1 : 1) * 0.262 : x,
        face ? 0.18 + 0.13 * Math.sin(a) : 0.36,
        face === 1 ? 0.178 : face === 2 ? -0.178 : 0.13 * Math.cos(a),
        0.13,
        0.017,
        0.017,
      );
      straw.rotation.set(0, face ? 0.04 : a, face ? Math.sin(a) : 0.05);
    }
  },
  wood(o) {
    const lie = Math.PI / 2;
    const log = (y, z, i) => {
      const long = 0.5 + 0.03 * Math.sin(i * 2.6);
      cone(
        o,
        i % 2 ? 0x8f5128 : 0xa9622f,
        0,
        y,
        z,
        0.076,
        long,
        1,
        8,
      ).rotation.z = lie;
      cone(o, 0xffdc9a, 0, y, z, 0.057, long + 0.012, 1, 8).rotation.z = lie;
    };
    log(0.215, 0, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      log(0.215 + 0.15 * Math.sin(a), 0.15 * Math.cos(a), i + 1);
      const b = a + Math.PI / 6;
      for (const x of [-0.13, 0.13])
        box(
          o,
          0xffd35c,
          x,
          0.215 + 0.207 * Math.sin(b),
          0.207 * Math.cos(b),
          0.034,
          0.022,
          0.245,
        ).rotation.x = Math.PI / 2 - b;
    }
  },
  berry(o) {
    form(
      o,
      0xc98645,
      [
        [0, 0],
        [0, 0.15],
        [0.19, 0.22],
        [0.19, 0.19],
        [0.15, 0],
      ],
      12,
    );
    for (const [y, r] of [
      [0.06, 0.182],
      [0.165, 0.226],
    ])
      cone(o, 0x8a4a22, 0, y, 0, r, 0.028, 1, 12);
    piece(
      o,
      new T.TorusGeometry(0.2, 0.017, 4, 10, Math.PI),
      0xd99a4e,
      0,
      0.18,
      0,
      1,
      1.35,
      1,
    );
    const berries = [[0, 0.265, 0]];
    for (let i = 0; i < 5; i++)
      berries.push([
        0.09 * Math.sin(i * 1.257),
        0.24,
        0.09 * Math.cos(i * 1.257),
      ]);
    for (let i = 0; i < 9; i++)
      berries.push([
        0.155 * Math.sin(i * 0.698),
        0.2,
        0.155 * Math.cos(i * 0.698),
      ]);
    berries.forEach(([x, y, z], i) => {
      const r = i % 2 ? 0.058 : 0.053;
      nub(o, i % 2 ? 0x4676e0 : 0xe5383b, x, y, z, r, r, r).rotation.y = i;
    });
    for (const s of sides)
      nub(o, leaf, s * 0.1, 0.29, s * 0.07, 0.07, 0.018, 0.045).rotation.z =
        s * 0.4;
  },
  gem(o) {
    piece(o, facets(0.27, 0.012, 0.3), 0xff3d74, 0, 0.15, 0);
    piece(o, facets(0.16, 0.27, 0.12), 0xff5b8c, 0, 0.36, 0);
    cone(o, 0xffa9c4, 0, 0.42, 0, 0.162, 0.008, 1, 8);
  },
  cheese(o) {
    const gap = 0.42,
      front = -Math.PI / 2;
    piece(
      o,
      slice(front + gap, front - gap + 2 * Math.PI, 0.27, 0.17),
      0xffe08a,
    );
    // The rind wraps the wheel and leaves the cut faces pale.
    for (const [y, h] of [
      [0.085, 0.172],
      [0.085, 0.05],
    ])
      piece(
        o,
        new T.CylinderGeometry(
          h > 0.1 ? 0.273 : 0.28,
          h > 0.1 ? 0.273 : 0.28,
          h,
          18,
          1,
          true,
          gap,
          2 * (Math.PI - gap),
        ),
        h > 0.1 ? 0xf0a01f : 0xd9641f,
        0,
        y,
        0,
      );
    const wedge = group(o, 0.02, 0.172, -0.06);
    wedge.rotation.y = 0.5;
    piece(wedge, slice(front - gap, front + gap, 0.27, 0.15), 0xffd34d);
    piece(
      wedge,
      new T.CylinderGeometry(0.273, 0.273, 0.15, 4, 1, true, -gap, 2 * gap),
      0xf0a01f,
      0,
      0.075,
      0,
    );
    for (const [d, y, r] of [
      [0.1, 0.05, 0.02],
      [0.18, 0.1, 0.026],
    ])
      for (const s of sides)
        nub(
          wedge,
          0xc9811b,
          s * d * Math.sin(gap),
          y,
          d * Math.cos(gap),
          r,
          r,
          r,
        );
    settle(wedge);
    for (const [d, y, r] of [
      [0.12, 0.11, 0.022],
      [0.2, 0.06, 0.028],
    ])
      for (const s of sides)
        nub(o, 0xc9811b, s * d * Math.sin(gap), y, d * Math.cos(gap), r, r, r);
  },
  honey(o) {
    form(
      o,
      0xf3d79d,
      [
        [0, 0],
        [0, 0.15],
        [0.07, 0.215],
        [0.19, 0.225],
        [0.29, 0.175],
      ],
      14,
    );
    form(
      o,
      0xffa914,
      [
        [0.25, 0.2],
        [0.27, 0.215],
        [0.33, 0.2],
        [0.36, 0.17],
        [0.35, 0],
      ],
      14,
    );
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7;
      const h = i % 2 ? 0.075 : 0.12;
      nub(
        o,
        0xffa914,
        Math.sin(a) * 0.205,
        0.27 - h * 0.45,
        Math.cos(a) * 0.205,
        0.042,
        h,
        0.042,
      );
    }
    const dipper = group(o, 0.04, 0.36, 0);
    dipper.rotation.z = -0.42;
    cone(dipper, 0xa9632e, 0, 0.1, 0, 0.022, 0.24, 1, 7);
    orb(dipper, 0xc98645, 0, 0.22, 0, 0.04, 0.04, 0.04);
    settle(dipper);
  },
};

const models = new Map();
function model(id) {
  if (models.has(id)) return models.get(id);
  const joint = new T.Group();
  shapes[id](joint);
  const mesh = bake(joint);
  const geo = mesh.geometry;
  geo.computeBoundingBox();
  const { min, max } = geo.boundingBox;
  geo.translate(-(min.x + max.x) / 2, -min.y, -(min.z + max.z) / 2);
  const size = Math.max(max.x - min.x, max.y - min.y, max.z - min.z);
  geo.scale(0.52 / size, 0.52 / size, 0.52 / size);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  models.set(id, mesh);
  return mesh;
}

export function makeGood(parent, id) {
  const good = group(parent);
  good.add(model(id).clone());
  return good;
}

const pictures = new Map();
function stamp(context, map, id, x, y, size, then) {
  const image = new Image();
  image.onload = () => {
    context.drawImage(image, x, y, size, size);
    then?.();
    map.needsUpdate = true;
  };
  image.src = iconUrl(id);
}
function picture(key, paint) {
  if (typeof document === "undefined") return null;
  if (pictures.has(key)) return pictures.get(key);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  pictures.set(key, map);
  paint(canvas.getContext("2d"), map);
  return map;
}

// The bubble's pointer ends at the bottom centre of its square texture.
function bubble(c, rim) {
  const outline = new Path2D(
    "M58 14H198Q236 14 236 52V174Q236 212 198 212H154L128 246 102 212H58Q20 212 20 174V52Q20 14 58 14Z",
  );
  c.lineJoin = "round";
  for (const [color, width] of [
    ["#57291b", 26],
    [rim, 16],
  ]) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(outline);
  }
  c.fillStyle = "#fffaf0";
  c.fill(outline);
}
function disc(c, x, y, r, fill, width) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.strokeStyle = "#57291b";
  c.lineWidth = width;
  c.fill();
  c.stroke();
}

export function goodBadge(id, mode = "ready") {
  return picture(id + ":" + mode, (c, map) => {
    bubble(c, mode === "want" ? "#ffb71b" : "#43b649");
    if (mode === "ready") return stamp(c, map, id, 46, 31, 164);
    stamp(c, map, id, 28, 22, 150, () => {
      disc(c, 197, 172, 46, "#fff0bd", 8);
      if (mode === "want") stamp(c, map, "coin", 153, 128, 88);
      else stamp(c, map, "cart", 161, 137, 72);
    });
  });
}

// A quest to defeat `count` foes of a kind or family, one pip for each.
export function huntBadge(foe, count, mode = "offer") {
  const done = mode === "done",
    total = T.MathUtils.clamp(Math.round(count) || 1, 1, 6);
  return picture(["hunt", foe, total, done].join(":"), (c, map) => {
    bubble(c, done ? "#ffc21f" : "#f0522b");
    for (let i = 0; i < total; i++) {
      const x = 128 + (i - (total - 1) / 2) * 33;
      disc(c, x, 188, 12.5, done ? "#43b649" : "#ffd9c2", 5);
      if (!done) continue;
      c.beginPath();
      c.moveTo(x - 6, 188);
      c.lineTo(x - 1.5, 193);
      c.lineTo(x + 6, 183);
      c.strokeStyle = "#ffffff";
      c.lineWidth = 5;
      c.lineCap = "round";
      c.stroke();
    }
    stamp(c, map, "foe-" + foe, 53, 20, 150, () => {
      disc(c, 53, 47, 32, "#fff0bd", 6);
      stamp(c, map, "swords", 31, 25, 44);
      if (!done) return;
      disc(c, 201, 135, 40, "#fff0bd", 6);
      stamp(c, map, "coin", 163, 97, 76);
    });
  });
}

export function goodPlaque(id) {
  return picture(id + ":plaque", (c, map) => {
    c.fillStyle = "#fff3cf";
    c.fillRect(0, 0, 256, 256);
    stamp(c, map, id, 20, 20, 216);
  });
}
