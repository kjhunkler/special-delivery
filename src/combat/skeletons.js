import { Group } from "three";
import { group, box, soft, rock, cone } from "../model.js";
import { goblinModel, skinned, embody } from "./goblin-models.js";

const ivory = 0xffefc9,
  ink = 0x211936,
  steel = 0x47617b,
  gold = 0xffbf36;
const models = new Map();
// Keep the battle poses and joint layout, replacing the entire skinned mesh.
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
  const b = base.build,
    h = b.head,
    head = j.head,
    torso = j.torso;
  const color = {
    guard: 0x00dbff,
    brute: 0xff513c,
    slinger: 0x81ff77,
    scrapper: 0xf48fff,
  }[kind];
  soft(head, ivory, 0, 0.83 * h, 0, 2.14 * h, 1.59 * h, 1.84 * h);
  box(head, ivory, 0, 0.19 * h, 0.46 * h, h * 1.4, 0.45 * h, h);
  box(head, ink, 0, 0.18 * h, 0.99 * h, h * 1.21, 0.23 * h, h * 0.09);
  for (let i = -2; i <= 2; i++)
    box(
      head,
      ivory,
      i * h * 0.25,
      0.18 * h,
      h * 1.05,
      h * 0.14,
      h * 0.25,
      0.024,
    );
  rock(head, ink, 0, h * 0.49, h * 0.94, h * 0.14, h * 0.17, h * 0.1);
  box(torso, ivory, 0, b.neck[0] * 0.52, 0, 0.081, b.neck[0], 0.083);
  soft(j.hips, steel, 0, 0, 0, 0.33, 0.13, 0.19);
  for (const s of [-1, 1]) {
    const n = s < 0 ? "R" : "L";
    rock(
      head,
      ink,
      s * 0.47 * h,
      0.91 * h,
      0.86 * h,
      0.38 * h,
      0.4 * h,
      0.21 * h,
    );
    rock(
      head,
      color,
      s * 0.47 * h,
      0.92 * h,
      1.065 * h,
      0.13 * h,
      0.2 * h,
      0.065 * h,
    );
    for (let k = 0; k < 3; k++) {
      const y = b.neck[0] * (0.35 + 0.2 * k);
      box(torso, ivory, s * 0.081, y, 0, 0.165, 0.047, 0.25);
      box(torso, ink, s * 0.074, y + 0.024, 0.13, 0.134, 0.008, 0.016);
    }
    for (const [name, len] of [
      ["arm", b.arm[0]],
      ["elbow", b.arm[1]],
      ["leg", b.leg[0]],
      ["knee", b.leg[1]],
    ]) {
      const limb = j[name + n];
      box(limb, ivory, 0, -len * 0.5, 0, 0.064, len, 0.064);
      rock(limb, ivory, 0, -len, 0, 0.061, 0.062, 0.056);
    }
    soft(j["foot" + n], ink, 0, 0, 0.04, 0.15, 0.12, 0.255);
    rock(j["arm" + n], steel, 0, 0, 0, 0.116, 0.083, 0.106);
  }
  if (kind === "brute" || kind === "guard") {
    cone(
      head,
      kind === "brute" ? gold : steel,
      0,
      h * 1.58,
      0,
      h * 1.24,
      h * 0.45,
      1,
    );
    for (let i = -2; i <= 2; i++)
      cone(
        head,
        kind === "brute" ? gold : steel,
        i * h * 0.45,
        h * 1.99,
        0.49 * h,
        h * 0.23,
        h * (i % 2 ? 0.58 : 0.91),
      );
  }
  if (j.shield) {
    soft(j.shield, steel, 0, 0, 0.1, 0.58, 0.73, 0.13);
    box(j.shield, gold, 0, 0, 0.18, 0.51, 0.63, 0.07);
    box(j.shield, ink, 0, 0, 0.23, 0.42, 0.55, 0.06);
    box(j.shield, color, 0, 0, 0.275, 0.21, 0.21, 0.055).rotation.z = 0.785;
  }
  if (kind === "slinger") {
    for (const s of [-1, 1])
      box(j.tool, gold, s * 0.07, -0.19, 0, 0.034, 0.42, 0.04).rotation.z =
        s * 0.29;
    rock(j.ammo, color, 0, 0, 0, 0.14, 0.14, 0.14);
  } else {
    box(j.tool, ink, 0, 0, 0.19, 0.078, 0.08, 0.68);
    box(j.tool, gold, 0, 0, 0.25, 0.38, 0.083, 0.095);
    if (kind === "brute") {
      box(j.tool, ink, 0, 0, 0.74, 0.14, 0.14, 1.45);
      soft(j.tool, steel, 0, 0, 1.39, 0.99, 0.6, 0.58);
      box(j.tool, color, 0, 0, 1.39, 0.2, 0.62, 0.61);
    } else {
      box(j.tool, 0xd1fbff, 0, 0, 0.62, 0.125, 0.05, 0.73);
      box(j.tool, color, 0, 0.03, 0.64, 0.042, 0.024, 0.64);
    }
  }
  const model = { ...base, ...skinned(root, () => {}) };
  models.set(kind, model);
  return model;
}
export const makeSkeleton = (scene, kind) =>
  embody(scene, "Skeleton " + kind, skeletonModel(kind));
