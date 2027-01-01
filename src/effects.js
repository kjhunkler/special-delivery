import * as T from "three";
import { group } from "./model.js";
import { ground } from "./terrain.js";

function arc() {
  const geometry = new T.BufferGeometry(),
    vertices = [],
    colors = [],
    indices = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32,
      a = (t - 0.5) * 2.6;
    const width = Math.sin(Math.PI * t) * 0.215;
    for (const r of [1.48 - width, 1.48]) {
      vertices.push(r * Math.sin(a), 0, r * Math.cos(a));
      colors.push(...(r === 1.48 ? [1, 0.983, 0.692] : [1, 0.452, 0.038]));
    }
    if (i > 0) {
      const n = 2 * i;
      indices.push(n - 2, n - 1, n, n, n - 1, n + 1);
    }
  }
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  return new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
    }),
  );
}

export function makeEffects(scene, hero) {
  const swing = arc();
  hero.add(swing);
  const aim = group(hero, 0, 0.08, 0);
  const mark = new T.MeshBasicMaterial({ color: 0xffea72 });
  for (const s of [-1, 1]) {
    const tick = new T.Mesh(new T.BoxGeometry(0.112, 0.046, 0.56), mark);
    tick.position.set(0.147 * s, 0, 1.7);
    tick.rotation.y = -s * 0.64;
    aim.add(tick);
  }
  const stem = new T.Mesh(new T.BoxGeometry(0.093, 0.04, 1.4), mark);
  stem.position.z = 1.14;
  aim.add(stem);
  const dust = new T.InstancedMesh(
    new T.DodecahedronGeometry(0.082),
    new T.MeshBasicMaterial({
      color: 0xffecbd,
      transparent: true,
      opacity: 0.61,
      depthWrite: false,
    }),
    16,
  );
  dust.frustumCulled = false;
  scene.add(dust);
  const dummy = new T.Object3D();
  const particles = [];
  let lastStep = 0,
    landed = false;
  let tint;
  return (state, dt, sword) => {
    if (tint !== sword) {
      tint = sword;
      const attr = swing.geometry.attributes.color;
      const inner = new T.Color(sword?.color ?? 0xffb438);
      const outer = new T.Color(sword ? 0xffffff : 0xfffdd9);
      for (let i = 0; i < attr.count; i++) {
        const c = i % 2 ? outer : inner;
        attr.setXYZ(i, c.r, c.g, c.b);
      }
      attr.needsUpdate = true;
    }
    const { aiming, hit, combo, phase, speed, air, landing, roll, facing } =
      state;
    aim.visible = aiming;
    // The arrow stretches to the length of the lunge it will become.
    const { charge = 0 } = state;
    aim.scale.set(1 + 0.35 * charge, 1, 0.75 + 1.5 * charge);
    mark.color.setHex(
      charge >= 1 && Math.floor(state.time * 12) % 2 ? 0xffffff : 0xffea72,
    );
    swing.visible = hit > 0.12 && hit < 0.94;
    const sign = combo === 1 ? -1 : 1;
    swing.position.y = 0.97;
    swing.material.opacity = Math.sin(hit * Math.PI) * 0.98;
    swing.rotation.set(
      -0.18,
      sign * (hit - 0.55) * 3,
      sign * (combo === 2 ? 0.67 : 0.29),
      "YXZ",
    );
    swing.scale.setScalar(combo === 2 ? 1.17 : 1);
    const step = Math.floor(phase / Math.PI);
    const puff =
      landing > 0 && !landed
        ? 8
        : step !== lastStep && speed > 0.48 && air < 0.1 && !roll
          ? 2
          : 0;
    lastStep = step;
    landed = landing > 0;
    const { x, z } = hero.position;
    for (let i = 0; i < puff; i++) {
      const a =
        facing +
        Math.PI +
        (puff === 8
          ? (i * Math.PI) / 4
          : (step % 2 ? 1 : -1) * 0.55 + i * 0.29);
      particles.push({ x, z, a, life: 0.31 + 0.1 * (i % 2) });
    }
    dust.count = 0;
    for (let i = particles.length - 1; i >= 0; i--) {
      const m = particles[i];
      m.life -= dt;
      if (m.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      const d = 0.71 - m.life;
      const px = m.x + Math.sin(m.a) * d,
        pz = m.z + Math.cos(m.a) * d;
      dummy.position.set(px, ground(px, pz) + d * 0.51 - 0.064, pz);
      dummy.scale.setScalar(m.life * 2.45);
      dummy.updateMatrix();
      if (dust.count < 16) dust.setMatrixAt(dust.count++, dummy.matrix);
    }
    if (dust.count) dust.instanceMatrix.needsUpdate = true;
  };
}
