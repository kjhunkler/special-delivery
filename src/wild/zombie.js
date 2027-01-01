import { Group } from "three";
// The lantern dead. Share one skinned mesh per silhouette, including the
// eyes and the luminous growths. Only the pose and flash vary per actor.
import { group, box, rock, cone } from "../model.js";
import { embody, skinned } from "../combat/goblin-models.js";

const models = new Map();
const skin = 0x66b598,
  scar = 0x32676b,
  cloth = 0x582b61,
  rag = 0x93406a,
  dark = 0x201931,
  iron = 0x706680,
  bone = 0xffe8a4,
  light = 0xcaff55;
function joint(parent, name, ...at) {
  const part = group(parent, ...at);
  part.name = name;
  return part;
}
function model(kind) {
  if (models.has(kind)) return models.get(kind);
  const king = kind === "brute",
    size = king ? 1.52 : 1;
  const root = new Group();
  const hips = joint(root, "hips", 0, 0.66, 0);
  rock(hips, dark, 0, 0, 0, 0.32, 0.21, 0.24);
  const ribs = joint(hips, "ribs", 0, 0.05, 0);
  cone(ribs, cloth, 0, 0.31, 0, 0.35, 0.63, 0.9, 7);
  cone(ribs, scar, 0, 0.59, 0, 0.34, 0.16, 0.6, 7);
  cone(ribs, rag, 0, 0.51, 0, 0.36, 0.16, 0.98, 7);
  box(ribs, iron, 0, 0.1, 0, 0.67, 0.1, 0.5);
  box(ribs, bone, 0.08, 0.1, 0.27, 0.11, 0.12, 0.06);
  for (let j = -2; j <= 2; j++)
    cone(
      ribs,
      j % 2 ? cloth : rag,
      j * 0.12,
      -0.012,
      0.23,
      0.019,
      0.22 + 0.08 * Math.cos(j * 3),
      4,
      4,
    );
  const head = joint(ribs, "head", 0, 0.87, 0.08);
  rock(head, skin, 0, 0.06, 0, 0.439, 0.414, 0.367);
  rock(head, scar, -0.2, 0.21, 0.12, 0.23, 0.16, 0.21);
  box(head, dark, 0, -0.112, 0.298, 0.38, 0.13, 0.057).rotation.z = 0.15;
  const jaw = joint(head, "jaw", 0, -0.12, 0.06);
  rock(jaw, skin, 0, -0.08, 0.095, 0.27, 0.116, 0.19);
  box(head, bone, -0.09, -0.09, 0.342, 0.062, 0.093, 0.04);
  box(jaw, bone, 0.127, -0.018, 0.27, 0.05, 0.105, 0.047);
  for (const s of [-1, 1]) {
    rock(head, dark, 0.17 * s, 0.069, 0.297, 0.145, 0.139, 0.079);
    rock(
      head,
      light,
      0.17 * s,
      0.069,
      0.362,
      s > 0 ? 0.089 : 0.062,
      0.078,
      0.034,
    );
    box(head, scar, 0.18 * s, 0.192, 0.31, 0.247, 0.067, 0.099).rotation.z =
      s * 0.34;
    rock(head, skin, 0.38 * s, -0.018, 0, 0.086, 0.109, 0.071);
    const leg = joint(hips, "leg" + s, 0.151 * s, 0, 0);
    cone(leg, dark, 0, -0.144, 0, 0.116, 0.34, 1.26, 7);
    const shin = joint(leg, "shin" + s, 0, -0.29, 0);
    cone(shin, s > 0 ? skin : scar, 0, -0.14, 0, 0.097, 0.32, 1.15, 7);
    box(shin, dark, 0, -0.278, 0.073, 0.239, 0.185, 0.38);
    cone(shin, iron, 0, -0.203, 0, 0.126, 0.068, 1, 8);
    const arm = joint(ribs, "arm" + s, 0.337 * s, 0.474, 0);
    rock(arm, king ? iron : rag, 0, -0.078, 0, 0.168, 0.212, 0.174);
    cone(arm, skin, 0, -0.272, 0, 0.107, 0.28, 1.18, 7);
    const wrist = joint(arm, "wrist" + s, 0, -0.39, 0);
    cone(wrist, scar, 0, -0.164, 0, 0.09, 0.358, 1.18, 7);
    cone(wrist, iron, 0, -0.286, 0, 0.136, 0.09, 0.96, 7);
    box(wrist, skin, 0, -0.402, 0, 0.231, 0.206, 0.16);
    for (let i = -1; i <= 1; i++)
      box(
        wrist,
        skin,
        i * 0.083,
        -0.527,
        -0.018,
        0.054,
        i ? 0.127 : 0.169,
        0.074,
      ).rotation.x = 0.28;
  }
  if (king) cone(head, 0xe09138, 0, 0.32, 0, 0.415, 0.13, 0.94, 8);
  for (let j = 0; j < (king ? 8 : 4); j++) {
    const a = (j * Math.PI) / 4 + (king ? 0 : 2);
    cone(
      head,
      king ? light : scar,
      0.31 * Math.sin(a),
      king ? 0.49 : 0.34,
      0.31 * Math.cos(a),
      0.085,
      j % 2 ? 0.31 : 0.52,
      0.06,
      5,
    ).rotation.z = -0.4 * Math.sin(a);
  }
  const parts = skinned(root, () => {});
  // Mark luminous facets for the troop's emissive shader.
  const colors = parts.geometry.attributes.color;
  for (let i = 0; i < colors.count; i++) {
    if (colors.getY(i) > 0.98) colors.setY(i, 1.86);
  }
  const m = {
    ...parts,
    kind,
    crown: (king ? 2.3 : 2.05) * size,
    build: { size },
    fierce: true,
  };
  models.set(kind, m);
  return m;
}
export const zombieCrown = (kind) => model(kind).crown;
export function zombie(scene, foe) {
  const rig = embody(scene, "Lantern dead", model(foe.kind));
  const { hero, joints: b, material } = rig;
  rig.breed = "zombie";
  rig.animate = (g, scale) => {
    const { act, t, phase, time, walk } = g;
    const fall = act === "fall" ? t : 0;
    const collapse =
      act === "stunned" && g.revived ? Math.sin(t * Math.PI) ** 0.5 : 0;
    const reach =
      act === "windup" ? -t : act === "strike" ? Math.sin(t * Math.PI) : 0;
    const sway = Math.sin(time * 2.8),
      step = walk * Math.sin(phase);
    hero.position.set(g.x, g.y, g.z);
    hero.rotation.set(-fall * 1.57, g.yaw, 0, "YXZ");
    hero.scale.setScalar(scale * rig.model.build.size * (1 - fall * fall));
    b.hips.position.y = 0.66 - 0.41 * collapse - 0.066 * Math.abs(step);
    b.ribs.rotation.set(
      0.24 + 0.13 * walk + 0.42 * reach + collapse - 0.29 * g.lean,
      0.19 * step,
      0.12 * sway,
    );
    b.head.rotation.set(
      -0.24 + 0.084 * sway,
      0.17 * Math.sin(time),
      0.13 - 0.13 * sway,
    );
    b.jaw.rotation.x = 0.26 + 0.2 * sway + 0.41 * Math.abs(reach);
    for (const s of [-1, 1]) {
      b["leg" + s].rotation.x = -0.22 + 0.62 * s * step - 0.82 * collapse;
      b["shin" + s].rotation.x =
        0.29 + 0.44 * Math.max(0, s * step) + 1.16 * collapse;
      b["arm" + s].rotation.set(
        -1.48 + 0.16 * s * step + 0.55 * reach + 0.76 * collapse,
        0,
        s * (0.21 + 0.15 * sway),
      );
      b["wrist" + s].rotation.x = -0.24 + s * 0.15 * sway;
    }
    material.emissiveIntensity = g.flash * 0.73;
  };
  return rig;
}
