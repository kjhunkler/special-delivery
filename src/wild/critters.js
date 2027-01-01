import * as T from "three";
import { group, rock, oval, cone, bake } from "../model.js";
// Paired scuttling legs with a raised knee, shell and two hinged pincers.
export function critter(scene, g) {
  const hero = group(scene),
    shell = group(hero),
    legs = [],
    arms = [];
  const c =
    g.kind === "brute" ? 0xbc245d : g.kind === "slinger" ? 0x9f56cd : 0xfb4b2b;
  rock(shell, c, 0, 0.68, 0, 0.77, 0.46, 0.55);
  rock(shell, 0xffb85d, 0, 0.51, 0.18, 0.63, 0.27, 0.47);
  for (const s of [-1, 1]) {
    cone(shell, c, s * 0.28, 1, 0.26, 0.075, 0.55, 1);
    oval(shell, 0xfff6cf, s * 0.28, 1.25, 0.26, 0.17, 0.2, 0.17);
    oval(shell, 0x121931, s * 0.28, 1.26, 0.39, 0.105, 0.14, 0.09);
    const claw = group(hero, s * 0.59, 0.66, 0.25);
    rock(claw, c, s * 0.31, 0, 0.21, 0.43, 0.17, 0.18).rotation.y = -s * 0.55;
    rock(claw, c, s * 0.59, 0.18, 0.54, 0.33, 0.35, 0.3);
    for (const side of [-1, 1])
      cone(
        claw,
        0xff8d47,
        s * 0.59 + side * 0.2,
        0.52,
        0.6,
        0.18,
        0.47,
        0.05,
      ).rotation.z = side * 0.34;
    bake(claw);
    arms.push(claw);
    for (let i = 0; i < 3; i++) {
      const leg = group(hero, s * 0.43, 0.58, 0.16 - i * 0.24);
      rock(leg, c, s * 0.29, 0.02, 0, 0.46, 0.112, 0.112).rotation.z = s * 0.28;
      cone(leg, c, s * 0.73, -0.19, 0, 0.13, 0.83, 0.16).rotation.z =
        s * 0.41 + Math.PI;
      bake(leg);
      legs.push({ leg, s, i });
    }
  }
  bake(shell);
  const mat = shell.children[0].material.clone();
  hero.traverse((o) => {
    if (o.isMesh) o.material = mat;
  });
  return {
    hero,
    kind: g.kind,
    breed: g.breed,
    material: mat,
    model: { crown: 1.65 },
    dispose() {
      hero.traverse((o) => o.geometry?.dispose());
    },
    animate(g, scale) {
      const { phase, walk, t, act } = g;
      hero.position.set(g.x, g.y + 0.06 * walk * Math.sin(phase * 2), g.z);
      hero.rotation.set(
        act === "fall" ? Math.PI * t : 0,
        g.yaw,
        act === "stunned" ? 0.24 * Math.sin(g.time * 14) : 0,
      );
      hero.scale.setScalar(
        scale *
          (g.kind === "brute" ? 1.65 : 0.85) *
          (act === "fall" ? 1 - t * t : 1),
      );
      mat.emissive.setRGB(g.flash * 0.8, g.flash * 0.5, g.flash * 0.3);
      for (const { leg, s, i } of legs) {
        const a = phase + i * Math.PI;
        leg.rotation.x = walk * Math.sin(a) * s * 0.56;
        leg.rotation.z = walk * 0.3 * Math.max(0, Math.cos(a) * s) * s;
      }
      for (const claw of arms)
        claw.rotation.x =
          act === "windup"
            ? -t
            : act === "strike"
              ? 1.13 * Math.sin(t * Math.PI)
              : 0.17 * Math.sin(g.time * 4);
    },
  };
}
