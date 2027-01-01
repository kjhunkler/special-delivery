import * as T from "three";
import { ground } from "../terrain.js";
const tau = Math.PI * 2,
  { sin, cos } = Math;
// Batch trails, forks, crystals and the individual tiles of molten ground.
// The meshes stay allocated between casts, including while the bag is open.
export function makeMagic(gear, combat, rig) {
  const root = new T.Group(),
    dummy = new T.Object3D(),
    color = new T.Color();
  const axis = new T.Vector3(0, 1, 0),
    dir = new T.Vector3();
  function batch(geo, n) {
    const mesh = new T.InstancedMesh(geo, new T.MeshBasicMaterial(), n);
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    root.add(mesh);
    return mesh;
  }
  const shard = batch(new T.OctahedronGeometry(1), 600);
  const ray = batch(new T.CylinderGeometry(1, 1, 1, 5), 680);
  const tile = batch(new T.CylinderGeometry(1, 1, 1, 6), 1400);
  const halo = batch(
    new T.TorusGeometry(1, 0.022, 5, 48).rotateX(Math.PI / 2),
    32,
  );
  function put(mesh, c, x, y, z, w, h = w, d = w) {
    if (mesh.count >= mesh.instanceMatrix.count) return;
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    if (mesh !== ray) dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    mesh.setColorAt(mesh.count, color.set(c));
    mesh.setMatrixAt(mesh.count++, dummy.matrix);
  }
  function line(c, a, b, width) {
    dir.subVectors(b, a);
    const len = dir.length();
    if (len < 0.001) return;
    dummy.quaternion.setFromUnitVectors(axis, dir.normalize());
    put(
      ray,
      c,
      (a.x + b.x) / 2,
      (a.y + b.y) / 2,
      (a.z + b.z) / 2,
      width,
      len,
      width,
    );
  }
  const point = (p, a, r, h) =>
    new T.Vector3(p.x + r * sin(a), p.y + h, p.z + r * cos(a));
  function arc(p, to, c, seed, width) {
    let prev = p;
    for (let k = 1; k <= 9; k++) {
      const current = p.clone().lerp(to, k / 9);
      if (k !== 9) {
        current.x += 0.2 * sin(seed + k * 61);
        current.z += 0.22 * cos(k * 11 - seed);
        current.y += 0.19 * sin(42 * k + seed);
      }
      line(k % 3 ? c : 0xffffff, prev, current, width);
      prev = current;
    }
  }
  const bursts = [],
    trail = [];
  combat.visual = (piece, p, factor, from) => {
    bursts.push({
      piece,
      p: new T.Vector3(p.x, ground(p.x, p.z), p.z),
      age: 0,
      factor,
      from: from && new T.Vector3(from.x, ground(from.x, from.z) + 1, from.z),
    });
  };
  function erupt({ piece, p, age, factor, from }) {
    const t = age / 0.82,
      fade = sin(t * Math.PI),
      c = piece.color;
    if (factor) {
      if (from && t < 0.4)
        arc(from, point(p, 0, 0, 1), c, Math.floor(t * 25), 0.065);
      if (factor !== 1) {
        // An upward gold chevron for vulnerability, downward grey for resistance.
        const sign = factor > 1 ? 1 : -1;
        for (const side of [-1, 1])
          line(
            sign > 0 ? 0xffdb37 : 0x93a3bd,
            point(p, 0, 0, 2.15 + t + 0.2 * sign),
            point(p, side * 1.57, 0.22, 2.15 + t),
            0.05 * fade,
          );
      }
      return;
    }
    const r = piece.radius * (1 - (1 - Math.min(1, t * 1.8)) ** 3);
    if (piece.id === "staff") return;
    put(halo, c, p.x, p.y + 0.09, p.z, r, fade, r);
    for (let k = 0; k < 24; k++) {
      const a = (k * tau) / 24,
        h = 0.85 + 0.38 * sin(17 * k),
        q = point(p, a, r, 0);
      q.y = ground(q.x, q.z);
      if (piece.id === "flare") {
        line(
          k % 2 ? c : 0xffffff,
          point(q, a, 0.1, 0.18),
          point(q, a, 0.1, 0.2 + 5 * h * fade),
          0.059 * fade,
        );
        put(
          shard,
          0xffc63b,
          q.x,
          q.y + 2 * h * fade,
          q.z,
          0.18 * fade,
          1.4 * fade,
          0.18 * fade,
        );
      } else if (piece.element === "ice") {
        const size = h * fade * (piece.slot === "ring" ? 0.58 : 1);
        put(
          shard,
          c,
          q.x,
          q.y + 0.35 * size,
          q.z,
          0.32 * size,
          1.26 * size,
          0.32 * size,
        );
        put(
          shard,
          0xf0fcff,
          q.x,
          q.y + size,
          q.z,
          0.16 * size,
          0.76 * size,
          0.16 * size,
        );
      } else if (piece.element === "spark" && k % 4 === 0 && t < 0.72) {
        const seed = k + Math.floor(t * 19);
        arc(point(p, 0, 0, 0.6), point(q, 0, 0, 0.28), c, seed, 0.057 * fade);
        arc(
          point(q, 0, 0, 0.28),
          point(q, a, 0.8, 5 * h),
          c,
          seed,
          0.077 * fade,
        );
      } else {
        put(
          shard,
          k % 2 ? c : 0xfff7b5,
          q.x,
          q.y + 0.1 + h * fade,
          q.z,
          0.1 * fade,
          h * fade * 0.62,
          0.1 * fade,
        );
      }
    }
  }
  function molten(f, time) {
    const s = f.piece.radius / 8.4,
      shrink = Math.min(1, f.life * 3);
    for (let j = -6; j <= 6; j++)
      for (let k = -5; k <= 5; k++) {
        const dx = (k + (j % 2) * 0.5) * s * 1.732,
          dz = j * s * 1.5;
        if (
          Math.hypot(dx, dz) >
          f.piece.radius * Math.min(1, 0.42 + (f.piece.field - f.life) * 3)
        )
          continue;
        const x = f.x + dx,
          z = f.z + dz,
          y = ground(x, z),
          phase = sin(j * 57 + k * 18) * 4 + time * 2;
        put(
          tile,
          0xffab12,
          x,
          y + 0.026,
          z,
          s * 1.025 * shrink,
          0.1,
          s * 1.025 * shrink,
        );
        const w = s * (0.82 + 0.13 * sin(phase)) * shrink;
        put(
          tile,
          cos(phase) > 0.5 ? 0xff4a13 : sin(phase) > 0.2 ? 0x602137 : 0xc62318,
          x,
          y + 0.06,
          z,
          w,
          0.08,
          w,
        );
        if (sin(phase) > 0.93)
          put(
            shard,
            0xffdd38,
            x,
            y + 0.6 + cos(phase) * 1.3,
            z,
            0.055,
            0.15,
            0.055,
          );
      }
  }
  let flap = 0;
  return (scene, state, dt) => {
    if (root.parent !== scene) {
      if (root.parent) bursts.length = trail.length = 0;
      scene.add(root);
    }
    for (const m of root.children) m.count = 0;
    const { sword, boots, ring } = gear.current,
      p = rig.hero.position;
    const { hit, lunge, roll, facing, time } = state;
    if (sword && (hit || lunge || state.charge)) {
      const t = hit || lunge || state.charge,
        a = facing + (state.combo === 1 ? -1 : 1) * (hit - 0.5) * 2.8;
      const c = sword.color;
      for (let j = 0; j < 3; j++) {
        const b = a + (j - 1) * 0.78;
        if (sword.id === "gust") {
          for (let k = 0; k < 8; k++)
            line(
              k % 2 ? c : 0xeeffff,
              point(p, b + k * 0.11, 2, 0.58 + 0.42 * j),
              point(p, b + (k + 1) * 0.11, 2, 0.58 + 0.42 * j),
              0.025,
            );
        } else if (sword.element === "spark")
          arc(
            point(p, b - 0.46, 0.86, 0.8),
            point(p, b + 0.43, 1.96, 1.15),
            c,
            Math.floor(time * 33) + j,
            0.044,
          );
        else
          for (let k = 0; k < 5; k++) {
            const q = point(
              p,
              b + k * 0.16,
              1.54 + 0.28 * sin(k * 21),
              0.83 + 0.32 * sin(k * 5 + t * 9),
            );
            put(
              shard,
              k % 2 ? c : 0xfffce3,
              q.x,
              q.y,
              q.z,
              0.061,
              sword.element === "ice" ? 0.33 : 0.12,
              0.061,
            );
          }
      }
    }
    if (ring && roll) trail.push({ p: p.clone(), piece: ring, age: 0 });
    if (
      boots &&
      state.speed > 0.65 &&
      !state.air &&
      !state.pull &&
      !roll &&
      Math.floor(time * 12) !== Math.floor((time - dt) * 12)
    )
      trail.push({ p: p.clone(), piece: boots, age: 0 });
    if (state.flap && state.flap !== flap && boots) {
      flap = state.flap;
      trail.push({ p: p.clone(), piece: boots, age: 0, jump: true });
    }
    for (let i = trail.length - 1; i >= 0; i--) {
      const m = trail[i],
        t = (m.age += dt) / 0.43;
      if (t >= 1) {
        trail.splice(i, 1);
        continue;
      }
      const c = m.piece.color,
        q = m.p;
      if (m.jump) put(halo, c, q.x, q.y, q.z, 0.4 + t, t, 0.4 + t);
      for (const side of [-1, 1]) {
        const v = point(
          q,
          facing + side * 1.57,
          m.jump ? t * 1.6 : 0.26,
          0.08 + t * (m.piece.slot === "ring" ? 0.91 : 0.25),
        );
        const w = (1 - t) * (m.jump ? 0.18 : 0.08);
        put(shard, c, v.x, v.y, v.z, w, 2 * w, w);
      }
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.age += dt;
      if (b.age >= 0.82) bursts.splice(i, 1);
      else erupt(b);
    }
    for (const f of combat.fields) {
      if (f.piece.id !== "well") {
        molten(f, time);
        continue;
      }
      const life = Math.min(1, f.life * 2);
      for (let k = 0; k < 48; k++) {
        const a = k * 2.4 - time * 4,
          t = (k / 48 + time * 0.76) % 1,
          r = f.piece.radius * (1 - t);
        const x = f.x + r * sin(a),
          z = f.z + r * cos(a);
        put(
          shard,
          k % 3 ? 0xb964ff : 0x75ffee,
          x,
          ground(x, z) + 0.14 + t * t * 1.7,
          z,
          0.09 * life,
          0.18 * life,
          0.09 * life,
        );
      }
      for (let k = 0; k < 4; k++) {
        const t = (time * 0.94 + k * 0.25) % 1,
          r = 5 * (1 - t);
        put(
          halo,
          k % 2 ? 0xd590ff : 0x9d64ff,
          f.x,
          ground(f.x, f.z) + 0.12 + t * t,
          f.z,
          r,
          life,
          r,
        );
      }
    }
    for (const m of root.children) {
      m.visible = m.count > 0;
      if (m.visible) {
        m.instanceMatrix.needsUpdate = true;
        m.instanceColor.needsUpdate = true;
      }
    }
  };
}
