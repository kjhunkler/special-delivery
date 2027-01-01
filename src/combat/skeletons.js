import {
  Group,
  OctahedronGeometry,
  BufferGeometry,
  Float32BufferAttribute,
} from "three";
import { group, box, rock, cone, form, piece } from "../model.js";
import { goblinModel, skinned, embody } from "./goblin-models.js";

const ivory = 0xfff1cc,
  shade = 0xdcb884,
  ink = 0x19132c,
  steel = 0x435a78,
  rim = 0x91b5c9,
  gold = 0xffbb39;
const colors = {
  scrapper: [0xf15bbf, 0x9c2159],
  guard: [0x41efff, 0x14408d],
  slinger: [0xa3ff68, 0x146652],
  brute: [0xff482d, 0x961529],
};
const sides = [-1, 1];
const models = new Map();

// An open rib curves from the spine to the breastbone. Share the strip
// between rows, leaving gaps through which the cloak can be seen.
function rib() {
  const vertices = [],
    faces = [];
  for (let i = 0; i <= 8; i++) {
    const a = (Math.PI * i) / 4;
    for (const [r, y] of [
      [1, 1],
      [1, -1],
      [0.8, -1],
      [0.8, 1],
    ])
      vertices.push(Math.sin(a) * r, y - 0.75 * Math.cos(a), Math.cos(a) * r);
    if (i)
      for (let j = 0; j < 4; j++) {
        const u = (i - 1) * 4 + j,
          v = (i - 1) * 4 + ((j + 1) % 4);
        faces.push(u, v, u + 4, v, v + 4, u + 4);
      }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  g.setIndex(faces);
  g.computeVertexNormals();
  return g;
}
const cage = rib(),
  facet = new OctahedronGeometry();
function skull(j, h, kind, gem, cloth) {
  const head = j.head,
    king = kind === "brute",
    guard = kind === "guard";
  const shell = (c, rows) =>
    form(
      head,
      c,
      rows.map(([y, x, d, z = 0]) => [y * h, x * h, d * h, z * h]),
      12,
    );
  shell(ivory, [
    [0.29, 0.46, 0.4, 0.4],
    [0.63, 0.91, 0.82, 0.13],
    [1.08, 1.07, 0.97],
    [1.46, 0.99, 0.88],
    [1.73, 0.69, 0.63],
    [1.84, 0, 0],
  ]);
  box(head, ink, 0, 0.23 * h, 0.64 * h, 1.23 * h, 0.28 * h, 0.72 * h);
  box(head, shade, 0, 0.083 * h, 0.65 * h, 1.22 * h, 0.16 * h, 0.71 * h);
  for (let i = -2; i <= 2; i++) {
    const a = Math.abs(i);
    box(
      head,
      ivory,
      i * 0.239 * h,
      (0.36 + 0.026 * a) * h,
      h * (1.03 - 0.035 * a),
      0.193 * h,
      h * (0.31 - 0.035 * a),
      0.23 * h,
    );
    box(
      head,
      ivory,
      i * 0.226 * h,
      0.085 * h,
      h * (1 - 0.031 * a),
      0.184 * h,
      0.16 * h,
      0.18 * h,
    );
  }
  for (const s of sides) {
    const n = s < 0 ? "R" : "L";
    rock(
      head,
      ivory,
      s * 0.666 * h,
      0.56 * h,
      0.669 * h,
      0.28 * h,
      0.18 * h,
      0.29 * h,
    );
    piece(
      head,
      facet,
      ink,
      s * 0.091 * h,
      0.56 * h,
      0.99 * h,
      0.083 * h,
      0.136 * h,
      0.084 * h,
    ).rotation.z = s * 0.33;
    rock(
      head,
      ink,
      s * 0.466 * h,
      0.94 * h,
      0.816 * h,
      0.404 * h,
      0.426 * h,
      0.217 * h,
    ).rotation.z = s * 0.19;
    // Aim and stun use the same eye bones as the standard combat poses.
    for (const part of ["pupil", "dizzy"])
      j[part + n].position.set(s * 0.456 * h, 0.91 * h, 0.924 * h);
    piece(
      j["pupil" + n],
      facet,
      gem,
      0,
      0,
      0.138 * h,
      0.172 * h,
      0.213 * h,
      0.085 * h,
    );
    box(
      j["pupil" + n],
      0xffffee,
      0,
      0.018 * h,
      0.211 * h,
      0.084 * h,
      0.175 * h,
      0.026 * h,
    );
    for (const dir of sides)
      box(
        j["dizzy" + n],
        gold,
        0,
        0,
        0.152 * h,
        0.36 * h,
        0.08 * h,
        0.048 * h,
      ).rotation.z = dir * 0.78;
    const brow = j["brow" + n];
    brow.position.set(s * 0.46 * h, 1.215 * h, 0.901 * h);
    box(
      brow,
      ivory,
      0,
      0,
      0.07 * h,
      0.847 * h,
      0.177 * h,
      0.193 * h,
    ).rotation.z = s * 0.29;
  }
  if (king) {
    shell(ink, [
      [1.25, 1.14, 1.05],
      [1.81, 1.04, 0.99],
      [1.94, 0, 0],
    ]);
    shell(gold, [
      [1.31, 1.17, 1.09],
      [1.44, 1.18, 1.09],
      [1.48, 1.07, 1],
    ]);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      cone(
        head,
        gold,
        Math.sin(a) * h,
        1.79 * h,
        Math.cos(a) * h,
        0.38 * h,
        (i % 2 ? 0.91 : 1.36) * h,
        0,
        4,
      );
    }
    box(
      head,
      gem,
      0,
      1.65 * h,
      1.27 * h,
      0.37 * h,
      0.37 * h,
      0.14 * h,
    ).rotation.z = 0.785;
  } else if (guard) {
    shell(steel, [
      [1.27, 1.15, 1.07],
      [1.62, 1.09, 1],
      [1.96, 0.57, 0.53],
      [2, 0, 0],
    ]);
    shell(rim, [
      [1.23, 1.23, 1.14],
      [1.37, 1.21, 1.12],
    ]);
    for (const s of sides)
      box(
        head,
        steel,
        s * h,
        0.94 * h,
        0,
        0.23 * h,
        1.04 * h,
        1.18 * h,
      ).rotation.z = 0.16 * s;
    box(
      head,
      gold,
      0,
      1.66 * h,
      0.85 * h,
      0.2 * h,
      0.8 * h,
      0.18 * h,
    ).rotation.x = -0.58;
    for (let i = 0; i < 4; i++)
      piece(
        head,
        facet,
        gem,
        0,
        h * (2.23 - 0.06 * i * i),
        h * (0.48 - 0.52 * i),
        0.18 * h,
        0.41 * h,
        0.47 * h,
      );
  } else if (kind === "slinger") {
    shell(cloth, [
      [0.11, 1.1, 0.67, -0.4],
      [1.04, 1.26, 1.03, -0.14],
      [1.56, 1.12, 1.14],
      [1.98, 0.69, 0.67, -0.13],
      [2.19, 0, 0, -0.39],
    ]);
    for (const s of sides)
      box(
        head,
        cloth,
        s * 1.012 * h,
        0.82 * h,
        0.35 * h,
        0.29 * h,
        1.42 * h,
        0.81 * h,
      ).rotation.z = -s * 0.08;
    box(
      head,
      gem,
      0,
      1.6 * h,
      1.14 * h,
      0.28 * h,
      0.28 * h,
      0.08 * h,
    ).rotation.z = 0.785;
  } else {
    shell(cloth, [
      [1.25, 1.106, 1.044],
      [1.6, 1.03, 0.97],
      [1.65, 0.81, 0.76],
    ]);
    for (const s of sides)
      box(
        head,
        s > 0 ? gem : cloth,
        0.19 * h,
        1.27 * h,
        -1.49 * h,
        0.28 * h,
        0.1 * h,
        1.43 * h,
      ).rotation.set(0.33 * s, -0.4 * s, 0);
    box(
      head,
      gold,
      0.66 * h,
      1.45 * h,
      0.83 * h,
      0.27 * h,
      0.27 * h,
      0.07 * h,
    ).rotation.z = 0.785;
  }
}
function body(j, b, kind, gem, cloth) {
  const w = b.torso[0],
    d = b.torso[1],
    t = b.neck[0],
    king = kind === "brute",
    heavy = king || kind === "guard";
  const torso = j.torso;
  box(torso, shade, 0, t * 0.49, -d * 0.45, w * 0.4, t, w * 0.43);
  for (let row = 0; row < 3; row++)
    piece(
      torso,
      cage,
      ivory,
      0,
      t * (0.35 + 0.184 * row),
      0,
      w * (0.74 + 0.105 * row),
      t * 0.056,
      d * (0.72 + 0.08 * row),
    );
  box(torso, ivory, 0, t * 0.56, d * 0.81, w * 0.22, t * 0.49, d * 0.22);
  cone(j.hips, ink, 0, 0.01, 0, w * 0.96, t * 0.26, 0.84, 8).scale.z *= 0.75;
  box(j.hips, gold, 0, 0.02, d * 0.81, w * 0.59, t * 0.21, 0.04);
  // Split tails drape behind the pelvis, clear of the animated legs.
  for (const s of sides) {
    const n = s < 0 ? "R" : "L",
      arm = j["arm" + n];
    box(
      torso,
      cloth,
      s * w * 0.49,
      t * 0.32,
      -d * 1.05,
      w * 1.05,
      t * (king ? 1.31 : 1),
      0.041,
    ).rotation.set(0.23, 0, s * 0.13);
    for (const [joint, len, r] of [
      ["arm", b.arm[0], b.arm[2]],
      ["elbow", b.arm[1], b.arm[2]],
      ["leg", b.leg[0], b.leg[2]],
      ["knee", b.leg[1], b.leg[2]],
    ]) {
      const limb = j[joint + n],
        split = joint === "elbow" || joint === "knee";
      for (const a of split ? sides : [0])
        cone(
          limb,
          ivory,
          a * 0.365 * r,
          -len * 0.5,
          0,
          r * (split ? 0.28 : 0.57),
          len,
          0.84,
          5,
        ).rotation.z = a * 0.05;
      piece(limb, facet, ivory, 0, -len, 0, r, r, r);
      if (split)
        cone(
          limb,
          heavy ? steel : cloth,
          0,
          -len * 0.71,
          0,
          r * 0.86,
          len * 0.29,
          1.13,
          6,
        );
    }
    const [fw, fh, fd] = b.foot;
    box(
      j["foot" + n],
      ink,
      0,
      -0.1 * fh,
      0.34 * fd,
      fw * 1.8,
      fh * 1.8,
      fd * 1.67,
    );
    box(
      j["foot" + n],
      heavy ? rim : shade,
      0,
      0,
      0.98 * fd,
      fw * 1.84,
      fh * 1.65,
      0.6 * fd,
    );
    const pad = heavy ? steel : cloth;
    cone(arm, pad, 0, w * 0.12, 0, w * 0.69, w * 0.55, 0.49, 7);
    if (heavy) {
      cone(arm, gold, 0, -w * 0.12, 0, w * 0.68, w * 0.15, 0.97, 8);
      cone(
        arm,
        rim,
        s * w * 0.29,
        w * 0.44,
        0,
        w * 0.21,
        w * 0.68,
        0,
        5,
      ).rotation.z = -s * 0.49;
    }
  }
  cone(torso, cloth, 0, t * 0.83, 0.015, w * 0.93, 0.19 * t, 1.13, 10);
  box(
    torso,
    gem,
    0,
    t * 0.8,
    d * 1.27,
    w * 0.38,
    w * 0.38,
    w * 0.18,
  ).rotation.z = 0.785;
}
function weapon(j, kind, color) {
  const tool = j.tool;
  if (j.shield) {
    const shield = j.shield;
    for (const [r, c, z] of [
      [0.417, gold, 0.094],
      [0.365, steel, 0.14],
      [0.303, ink, 0.17],
    ]) {
      const plate = cone(shield, c, 0, 0, z, r, 0.088, 1, 8);
      plate.rotation.x = Math.PI / 2;
      plate.scale.x *= 0.81;
    }
    for (const s of sides)
      box(shield, rim, s * 0.132, -0.025, 0.223, 0.055, 0.33, 0.05).rotation.z =
        -s * 0.51;
    box(shield, color, 0, 0.037, 0.25, 0.165, 0.165, 0.062).rotation.z = 0.785;
  }
  if (kind === "slinger") {
    for (const s of sides)
      box(tool, gold, s * 0.065, -0.184, 0, 0.029, 0.39, 0.035).rotation.z =
        s * 0.31;
    rock(j.ammo, color, 0, 0, 0, 0.14, 0.14, 0.14);
    cone(j.ammo, ink, 0, 0, 0, 0.151, 0.057, 1, 7);
  } else if (kind === "brute") {
    box(tool, ink, 0, 0, 0.71, 0.151, 0.151, 1.76);
    for (const s of sides) {
      box(tool, gold, s * 0.496, 0, 1.42, 0.129, 0.55, 0.59);
      box(tool, steel, s * 0.689, 0, 1.42, 0.25, 0.72, 0.74);
    }
    box(tool, steel, 0, 0, 1.42, 0.94, 0.64, 0.65);
    box(tool, gold, 0, 0, 1.42, 0.51, 0.69, 0.47).rotation.y = 0.785;
    box(tool, color, 0, 0, 1.42, 0.336, 0.716, 0.32).rotation.y = 0.785;
  } else {
    box(tool, ink, 0, 0, 0.036, 0.068, 0.073, 0.43);
    box(tool, gold, 0, 0, 0.224, 0.386, 0.084, 0.086);
    box(tool, 0xd2ebff, 0, 0, 0.519, 0.141, 0.059, 0.56);
    cone(tool, 0xd2ebff, 0, 0, 0.897, 0.098, 0.25, 0, 4).rotation.x =
      Math.PI / 2;
    box(tool, color, 0, 0, 0.508, 0.051, 0.065, 0.532);
  }
}
export function skeletonModel(kind) {
  if (models.has(kind)) return models.get(kind);
  const base = goblinModel(kind),
    root = new Group(),
    bones = [],
    j = {};
  for (const joint of base.joints) {
    const o = group(bones[joint.parent] ?? root, ...joint.at);
    o.name = joint.name;
    j[o.name] = o;
    bones.push(o);
  }
  const [gem, cloth] = colors[kind];
  const build = { ...base.build };
  skull(j, build.head * (kind === "brute" ? 1.36 : 1), kind, gem, cloth);
  body(j, build, kind, gem, cloth);
  weapon(j, kind, gem);
  const parts = skinned(root, (o, bounds) => {
    if (o.name === "head") build.top = bounds.max.y;
  });
  const model = {
    ...base,
    ...parts,
    build,
    crown: (base.legs + build.neck[0] + build.top) * build.size,
  };
  models.set(kind, model);
  return model;
}
export const makeSkeleton = (scene, kind) =>
  embody(scene, "Skeleton " + kind, skeletonModel(kind));
