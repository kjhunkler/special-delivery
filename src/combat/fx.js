import * as T from "three";
import { ground } from "../terrain.js";
import { kinds } from "./foes.js";
import { coinGeometry, makeAcorn, makeBomb } from "./goblin-models.js";

const { smoothstep, clamp } = T.MathUtils;
const flat = (color, opacity) =>
  new T.MeshBasicMaterial({
    color,
    opacity,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    fog: false,
  });

// Danger circles, health bars, missiles, coins and the sparks of a blow.
export function makeCombatFx(scene, combat, purse, crown) {
  const dummy = new T.Object3D();
  function instances(geometry, material, count) {
    const mesh = new T.InstancedMesh(geometry, material, count);
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.count = 0;
    mesh.raycast = () => {};
    scene.add(mesh);
    return mesh;
  }
  function put(mesh, x, y, z, w, h = w, d = w) {
    if (mesh.count >= mesh.instanceMatrix.count) return;
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    mesh.setMatrixAt(mesh.count++, dummy.matrix);
  }
  const circle = new T.CircleGeometry(1, 36).rotateX(-Math.PI / 2);
  const ring = new T.RingGeometry(0.9, 1, 40).rotateX(-Math.PI / 2);
  const warn = instances(circle, flat(0xff5a2e, 0.26), 12);
  const fill = instances(circle, flat(0xff3b1f, 0.42), 12);
  const rim = instances(ring, flat(0xffd9a0, 0.95), 12);
  const lock = instances(
    new T.RingGeometry(0.86, 1, 5, 1).rotateX(-Math.PI / 2),
    flat(0xffe25c, 0.9),
    1,
  );
  const shock = instances(ring, flat(0xfff3c4, 0.8), 4);
  const waves = [];

  const spark = instances(
    new T.OctahedronGeometry(0.13),
    new T.MeshBasicMaterial({ fog: false }),
    72,
  );
  const sparks = [];
  function burst(x, y, z, colors, count, speed = 4) {
    for (let i = 0; i < count; i++) {
      if (sparks.length >= 72) sparks.shift();
      const a = i * 2.4 + x,
        lift = 0.2 + ((i * 7) % 10) / 9;
      sparks.push({
        x,
        y,
        z,
        vx: Math.sin(a) * speed * (1.1 - lift * 0.4),
        vy: lift * speed,
        vz: Math.cos(a) * speed * (1.1 - lift * 0.4),
        life: 0.26 + 0.05 * (i % 4),
        color: new T.Color(colors[i % colors.length]),
      });
    }
  }

  const gold = instances(
    coinGeometry(),
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.35,
      metalness: 0.15,
      emissive: 0xc77a12,
      emissiveIntensity: 0.55,
    }),
    90,
  );
  const pool = (build, count) =>
    Array.from({ length: count }, () => {
      const model = build(scene);
      model.visible = false;
      return model;
    });
  const acorns = pool(makeAcorn, 6),
    mushrooms = pool(makeBomb, 5);

  // Two sprites each: a dark frame and the health left inside it.
  const bars = Array.from({ length: 7 }, () =>
    [0x2b1720, 0xffffff, 0x7de03c].map((color, i) => {
      const s = new T.Sprite(
        new T.SpriteMaterial({ color, depthWrite: false, fog: false }),
      );
      s.renderOrder = 5 + i;
      s.visible = false;
      s.raycast = () => {};
      scene.add(s);
      return s;
    }),
  );

  function drawBars(dt, p) {
    let n = 0;
    for (const g of combat.goblins) {
      const { health, radius } = kinds[g.kind];
      // The pale bar trails behind, to show how much a blow took.
      g.shown = Math.max(g.health, (g.shown ?? g.health) - dt * 9);
      if (g.act === "gone") g.shown = undefined;
      if (
        !g.aggro ||
        g.act === "gone" ||
        n === bars.length ||
        Math.hypot(g.x - p.x, g.z - p.z) > 16
      )
        continue;
      const width = 0.75 + radius * 1.1,
        y = ground(g.x, g.z) + crown(g.kind) + 0.36 + g.y;
      const [frame, ghost, left] = bars[n++];
      frame.visible = true;
      frame.position.set(g.x, y, g.z);
      frame.scale.set(width + 0.1, 0.24, 1);
      for (const [sprite, amount] of [
        [ghost, g.shown],
        [left, g.health],
      ]) {
        const part = clamp(amount / health, 0, 1);
        sprite.visible = part > 0.001;
        if (!sprite.visible) continue;
        sprite.position.copy(frame.position);
        sprite.scale.set(width * part, 0.15, 1);
        // Anchored so that the bar empties from the right.
        sprite.center.set(0.5 / part, 0.5);
      }
      left.material.color.set(
        g.health > health * 0.5
          ? 0x7de03c
          : g.health > health * 0.25
            ? 0xffc52e
            : 0xff5a3a,
      );
    }
    for (; n < bars.length; n++) for (const s of bars[n]) s.visible = false;
  }

  return {
    burst,
    wave(x, z, size) {
      waves.push({ x, z, size, t: 0 });
      if (waves.length > 4) waves.shift();
    },
    update(dt, p, time) {
      dummy.rotation.set(0, 0, 0);
      for (const mesh of [warn, fill, rim, lock, shock, spark, gold])
        mesh.count = 0;
      const mark = ({ x, z, r }, t) => {
        const y = ground(x, z) + 0.06;
        put(warn, x, y, z, r);
        put(fill, x, y + 0.01, z, r * clamp(t, 0.02, 1));
        put(rim, x, y + 0.02, z, r * (1 + 0.03 * Math.sin(time * 22)));
      };
      for (const g of combat.goblins)
        // A slinger's warning is the twirling sling itself.
        if (g.act === "windup" && g.mark && g.kind !== "slinger")
          if (g.kind !== "bomber") mark(g.mark, g.t);
      combat.bombs.forEach((b) => mark(b, b.t));

      const foe = combat.target;
      if (foe) {
        dummy.rotation.y = time * 1.4;
        put(lock, foe.x, ground(foe.x, foe.z) + 0.05, foe.z, foe.radius + 0.42);
        dummy.rotation.y = 0;
      }
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.t += dt / 0.34;
        if (w.t >= 1) {
          waves.splice(i, 1);
          continue;
        }
        const size = w.size * (1 - (1 - w.t) ** 2);
        put(shock, w.x, ground(w.x, w.z) + 0.09, w.z, size + 0.1);
      }
      shock.material.opacity = waves.length ? 0.9 * (1 - waves.at(-1).t) : 0;

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        s.vy -= 11 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
        dummy.rotation.set(s.life * 14, s.life * 9, 0);
        spark.setColorAt(spark.count, s.color);
        put(spark, s.x, s.y, s.z, Math.min(1.25, s.life * 5));
      }
      for (const c of purse.coins) {
        if (c.age < 0) continue;
        dummy.rotation.set(0, c.spin, 0);
        const size = smoothstep(c.age, 0, 0.12) * (c.pull ? 0.86 : 1);
        put(gold, c.x, ground(c.x, c.z) + c.y, c.z, size);
      }
      dummy.rotation.set(0, 0, 0);
      for (const mesh of [warn, fill, rim, lock, shock, spark, gold]) {
        mesh.visible = mesh.count > 0;
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }

      acorns.forEach((model, i) => {
        const s = combat.shots[i];
        model.visible = !!s;
        if (!s) return;
        model.position.set(s.x, ground(s.x, s.z) + s.y, s.z);
        model.rotation.set(time * 13, 0, time * 9);
        model.scale.setScalar(1.25);
      });
      mushrooms.forEach((model, i) => {
        const b = combat.bombs[i];
        model.visible = !!b;
        if (!b) return;
        const t = Math.min(1, b.t / 0.36);
        const x = b.from.x + (b.x - b.from.x) * t,
          z = b.from.z + (b.z - b.from.z) * t;
        model.position.set(
          x,
          ground(x, z) + 1.7 * (1 - t) + 2.6 * Math.sin(Math.PI * t),
          z,
        );
        const fizz = t === 1 ? 0.16 * Math.sin(time * (14 + 26 * b.t)) : 0;
        model.scale.setScalar(1 + fizz + (t === 1 ? 0.35 * b.t : 0));
        model.rotation.set(0, time, t < 1 ? t * 9 : 0);
      });
      drawBars(dt, p);
    },
  };
}
