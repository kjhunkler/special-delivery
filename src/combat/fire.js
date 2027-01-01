import { equipped } from "../gear/catalog.js";
import * as T from "three";
import { ground } from "../terrain.js";
import { staffRadius } from "./combat.js";

// A curved tongue of flame, white-hot at the foot and red at the tip.
// All the flames and rising cinders share one geometry and draw call.
function tongue() {
  const profile = [
    [0, 0],
    [0.65, 0.03],
    [1, 0.23],
    [0.66, 0.5],
    [0.42, 0.67],
    [0.2, 0.84],
    [0, 1],
  ];
  const geometry = new T.LatheGeometry(
    profile.map(([r, h]) => new T.Vector2(r, h)),
    7,
  );
  const colors = [
    0xffd02b, 0xfff9a2, 0xffd124, 0xff8515, 0xff4509, 0xeb270d, 0xff6412,
  ].map((c) => new T.Color(c));
  const pos = geometry.attributes.position;
  const tint = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setX(i, pos.getX(i) + y * Math.sin(7 * y) * 0.65);
    const c = colors[i % colors.length];
    tint.setXYZ(i, c.r, c.g, c.b);
  }
  geometry.setAttribute("color", tint);
  return geometry;
}

export function makeFire(gear) {
  const count = 60;
  const flames = new T.InstancedMesh(
    tongue(),
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
    count * 3,
  );
  flames.name = "Fire Staff";
  flames.frustumCulled = false;
  flames.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const part = new T.Object3D();
  let age = Infinity,
    x,
    z;
  return function update(scene, p, dt, state, previousSwing) {
    // A slam changes the swing counter on impact, even in an empty room.
    if (
      state.swing !== previousSwing &&
      state.attack === "slam" &&
      equipped(gear, "staff")?.id === "staff"
    ) {
      scene.add(flames);
      x = p.x;
      z = p.z;
      age = 0;
    }
    if (!flames.parent) return;
    age += dt;
    if (age >= 0.94 || flames.parent !== scene) {
      flames.removeFromParent();
      return;
    }
    flames.count = 0;
    const progress = Math.min(1, age / 0.53);
    const radius = 0.48 + (staffRadius - 0.48) * (1 - (1 - progress) ** 2);
    function draw(a, r, y, w, h, tilt) {
      const px = x + Math.sin(a) * r,
        pz = z + Math.cos(a) * r;
      part.position.set(px, ground(px, pz) + y, pz);
      part.rotation.set(tilt, a, 0, "YXZ");
      part.scale.set(w, h, w);
      part.updateMatrix();
      flames.setMatrixAt(flames.count++, part.matrix);
    }
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * Math.PI) / count;
      const flicker = Math.sin(i * 17 + age * 21);
      const heat =
        1 -
        T.MathUtils.smoothstep(
          age,
          0.34 + 0.09 * flicker,
          0.83 + 0.11 * Math.sin(i * 7),
        );
      const height = heat * (1.1 + 0.33 * flicker + 0.32 * Math.sin(i * 5));
      const width = heat * (0.18 + 0.13 * progress);
      const tilt = 0.48 * (1 - progress) + 0.13 * flicker;
      draw(a, radius, 0.035, width, height, tilt);
      draw(a + 0.052, radius * 0.89, 0.045, width * 0.72, height * 0.7, -tilt);
      const t = (age * 1.55 + i * 0.618) % 1;
      draw(
        a,
        radius * (0.75 + 0.22 * t),
        0.44 + t * 1.9,
        width * 0.14,
        height * 0.16,
        0.42,
      );
    }
    flames.instanceMatrix.needsUpdate = true;
  };
}
