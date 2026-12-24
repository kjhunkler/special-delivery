import * as T from "three";
import { group } from "./model.js";
import { ground } from "./terrain.js";
import { makeGood } from "./goods-models.js";

const flight = 0.62,
  stagger = 0.11;

// Finished goods stand beside their maker. Handing one over sends it
// through the air, and a cartload follows as a stream.
export function makeParcels(scene, orders, townsfolk) {
  const piles = new Map();
  const flying = [];

  function pile(name, order) {
    const root = group(scene);
    for (let i = 0; i < order.count; i++) {
      const item = makeGood(root, order.good);
      const row = i < 3 ? i : i < 5 ? i - 2.5 : 1;
      item.position.set(
        order.count === 1 ? 0 : (row - 1) * 0.5,
        i < 3 ? 0 : i < 5 ? 0.42 : 0.84,
        0,
      );
      if (order.count === 1) item.scale.setScalar(1.15);
    }
    const old = piles.get(name);
    if (old) scene.remove(old.root);
    piles.set(name, { root, id: order.id, age: 0 });
    return piles.get(name);
  }

  return {
    // `from` and `to` are called every frame, since both ends can move.
    fly(order, from, to) {
      for (let i = 0; i < order.count; i++) {
        const model = makeGood(scene, order.good);
        model.visible = false;
        flying.push({ model, from, to, t: -i * stagger });
      }
    },
    update(dt, p) {
      for (const [name, { ready }] of orders.jobs) {
        const r = townsfolk.find(name);
        let shown = piles.get(name);
        if (!ready) {
          if (shown) shown.root.visible = false;
          continue;
        }
        if (Math.hypot(r.x - p.x, r.z - p.z) > 42) {
          if (shown) shown.root.visible = false;
          continue;
        }
        if (shown?.id !== ready.id) shown = pile(name, ready);
        shown.age += dt;
        const yaw = r.person.route[0][2];
        const side = ready.count > 1 ? 1.25 : 0.72;
        const [hx, hz] = r.person.route[0];
        const x = hx + Math.cos(yaw) * side + Math.sin(yaw) * 0.25,
          z = hz - Math.sin(yaw) * side + Math.cos(yaw) * 0.25;
        shown.root.visible = true;
        shown.root.position.set(x, ground(x, z), z);
        shown.root.rotation.y = yaw;
        const t = Math.min(1, shown.age * 2.6);
        shown.root.scale.setScalar(t + 0.4 * Math.sin(Math.PI * t));
      }
      for (let i = flying.length - 1; i >= 0; i--) {
        const f = flying[i];
        f.t += dt;
        if (f.t < 0) continue;
        const t = Math.min(1, f.t / flight);
        if (t === 1) {
          scene.remove(f.model);
          flying.splice(i, 1);
          continue;
        }
        const a = f.from(),
          b = f.to();
        const { lerp } = T.MathUtils;
        const x = lerp(a.x, b.x, t),
          z = lerp(a.z, b.z, t);
        f.model.visible = true;
        f.model.position.set(
          x,
          ground(x, z) + 0.9 + 1.35 * Math.sin(Math.PI * t),
          z,
        );
        f.model.rotation.y = t * Math.PI * 2;
        f.model.scale.setScalar(1 - 0.35 * t);
      }
    },
  };
}
