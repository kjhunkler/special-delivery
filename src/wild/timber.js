import * as T from "three";
import { trees } from "../forest/woods.js";
import { darkPine, pineSize } from "../forest/flora.js";
import { group, box, cone, rock, bake } from "../model.js";
import { fits } from "../cart.js";
import { trails } from "../forest/trails.js";
const pines = trees.filter((o) => o.kind === "pine");
const yard = { x: -77, z: -28 };
export function makeTimber({ scene, p, cart, orders, save, sound, pay, bram }) {
  let spot,
    chops = 0,
    splits = 0,
    fall = 0,
    wait = 0,
    bonus = 0;
  const belt = group(scene),
    blade = group(scene),
    pine = group(scene),
    stump = group(scene),
    pile = group(scene);
  darkPine(pine);
  bake(pine);
  cone(belt, 0xffc146, 0, 1, 0, 0.45, 0.27, 1);
  box(belt, 0xf9f5da, 0, 1, 0, 0.91, 0.07, 0.91);
  bake(belt);
  cone(stump, 0x72412c, 0, 0.31, 0, 0.42, 0.63, 0.92);
  cone(stump, 0xffc780, 0, 0.65, 0, 0.39, 0.04, 1);
  bake(stump);
  box(blade, 0xb46e34, 0, 0.6, 0, 0.11, 1.32, 0.11);
  box(blade, 0xbbdbeb, 0.16, 1.18, 0, 0.65, 0.43, 0.16);
  box(blade, 0xfffcdd, 0.49, 1.18, 0, 0.09, 0.53, 0.18);
  bake(blade);
  const logs = [];
  for (let i = 0; i < 6; i++) {
    const log = group(
      pile,
      ((i % 3) - 1) * 0.41,
      0.22 + Math.floor(i / 3) * 0.43,
      0,
    );
    cone(log, 0x8b4f35, 0, 0, 0, 0.2, 1.5, 1).rotation.x = Math.PI / 2;
    for (const z of [-0.76, 0.76])
      cone(log, 0xffcd89, 0, 0, z, 0.17, 0.04, 1).rotation.x = Math.PI / 2;
    bake(log);
    logs.push(log);
  }
  const chips = group(scene);
  for (let i = 0; i < 15; i++)
    rock(
      chips,
      0xffcd78,
      Math.sin(i * 4),
      Math.cos(i * 7) * 0.48,
      Math.cos(i * 4),
      0.048,
      0.123,
      0.052,
    ).rotation.x = i;
  bake(chips);
  const parts = [belt, blade, pine, stump, pile, chips];
  for (const o of parts) o.visible = false;
  const regrowing = new Map();
  cart.firewood = 0;
  function update(dt, time, near, offer, meter, facing = 0) {
    wait = Math.max(0, wait - dt);
    fall = Math.max(0, fall - dt);
    for (const o of parts) o.visible = false;
    for (const [tree, cut] of regrowing) {
      cut.left -= dt;
      if (cut.left <= 0) {
        tree.felled = false;
        scene.remove(cut.stump);
        regrowing.delete(tree);
      }
    }
    if (p.x > -42 || Math.abs(p.z) > 35) return;
    if (cart.firewood) {
      const buyer = bram?.() ?? yard;
      if (
        near(buyer.x, buyer.z, 4.6) &&
        Math.hypot(buyer.x - cart.x, buyer.z - cart.z) < 5.6
      )
        offer("🪙 Sell to Bram", () => {
          const coins = cart.firewood * 12 + bonus;
          cart.firewood = bonus = 0;
          pay(coins);
          save();
        });
      return "🪵 " + cart.firewood + "  ·  Bram at the northwest hut";
    }
    if (chops > 0 && chops < 5 && !near(spot.x, spot.z, 6)) chops = bonus = 0;
    if (!chops) {
      let distance = 4.6;
      spot = null;
      for (const o of pines) {
        const d = Math.hypot(o.x - p.x, o.z - p.z);
        if (!o.felled && d < distance) {
          spot = o;
          distance = d;
        }
      }
    }
    if (!spot) return "🪓 Find a pine  ·  Bring the handcart";
    const { x, z } = spot;
    const close = near(x, z, 3.3);
    const down = chops >= 5;
    belt.visible = !down;
    belt.position.set(x, 0, z);
    if (down) {
      stump.visible = true;
      stump.position.set(x, 0, z);
      if (fall) {
        pine.visible = true;
        pine.position.set(x, 0, z);
        pine.rotation.z = -Math.pow(1 - fall, 2) * 1.56;
        pine.scale.setScalar((spot.r / pineSize) * Math.min(1, fall * 6));
      } else {
        pile.visible = true;
        const carrying = splits === 4 && !close && !orders?.load && !cart.held;
        if (carrying) {
          pile.position.set(
            p.x - 0.49 * Math.sin(facing),
            p.y + 0.92,
            p.z - 0.49 * Math.cos(facing),
          );
        } else pile.position.set(x + 1.2, 0, z);
        pile.rotation.y = carrying ? facing + Math.PI / 2 : 0;
        pile.scale.setScalar(carrying ? 0.73 : 1);
        for (const [i, o] of logs.entries()) {
          o.position.x = ((i % 3) - 1) * (0.22 + 0.075 * splits);
          o.position.y = 0.23 + Math.floor(i / 3) * 0.36;
          o.rotation.y = (i % 2 ? 1 : -1) * 0.09 * splits;
        }
      }
    }
    if (wait) {
      chips.visible = true;
      chips.position.set(x, 1.1, z);
      chips.scale.setScalar((0.38 - wait) * 3);
    }
    if (splits >= 4) {
      if (orders?.load) return "Deliver the cartload first";
      const alongside = Math.hypot(cart.x - x, cart.z - z) <= 5.5;
      if ((close && alongside) || near(cart.x, cart.z, 2.7)) {
        offer("🪵 Load ×6", () => {
          cart.firewood = 6;
          const cut = stump.clone();
          scene.add(cut);
          regrowing.set(spot, { left: 45, stump: cut });
          spot = null;
          chops = splits = 0;
          sound.play("load");
          save();
        });
        return "🛒 Load the handcart";
      }
      if (close && !cart.held && !alongside)
        offer("🛒 Call cart", () => {
          // Park on a connected path. In dense stands, walk the split wood to the trail.
          let best = Infinity,
            parking;
          for (const { x1, z1, x2, z2 } of trails) {
            const yaw = Math.atan2(x2 - x1, z2 - z1);
            for (let i = 0; i <= 24; i++) {
              const a = x1 + ((x2 - x1) * i) / 24,
                b = z1 + ((z2 - z1) * i) / 24;
              const d = Math.hypot(x - a, z - b);
              if (d >= best || !fits(a, b, yaw)) continue;
              best = d;
              parking = [a, b, yaw];
            }
          }
          if (!parking) return;
          cart.place(...parking);
          cart.avoid(p);
          sound.play("cartLift");
          save();
        });
      return "🪵 Take the logs to the cart";
    }
    if (!close)
      return down ? "🪵 Return to the stump" : "🪓 Return to the marked pine";
    if (fall) return "Timber!";
    if (cart.held) return "Drop the cart to work";
    const perfect = meter(time * (down ? 4.1 : 3.4));
    blade.visible = true;
    blade.position.set(x - 0.85, 0.53, z + 0.4);
    blade.rotation.z = -0.35 - 0.99 * Math.sin((wait / 0.38) * Math.PI);
    offer(
      down ? "🪓 Split  " + splits + "/4" : "🪓 Chop  " + chops + "/5",
      () => {
        if (wait > 0) return;
        wait = 0.38;
        if (perfect) bonus += 3;
        if (down) splits = Math.min(4, splits + (perfect ? 2 : 1));
        else {
          chops = Math.min(5, chops + (perfect ? 2 : 1));
          if (chops === 5) {
            spot.felled = true;
            fall = 1;
          }
        }
        sound.play(perfect || fall ? "crack" : "work-hammer");
        save();
      },
    );
    return "Aim for green · +" + bonus + " coins";
  }
  return {
    update,
    get goal() {
      if (p.x > -42 || Math.abs(p.z) > 35) return null;
      if (cart.firewood)
        return cart.held || Math.hypot(cart.x - yard.x, cart.z - yard.z) < 5
          ? { yard, person: bram?.() }
          : { cart };
      if (splits >= 4 && !orders?.load) return { cart };
      if (chops === 5 && Math.hypot(p.x - spot.x, p.z - spot.z) > 3.2)
        return { yard: spot };
      return null;
    },
    snapshot: () => ({
      index: pines.indexOf(spot),
      chops,
      splits,
      bonus,
      wood: cart.firewood,
    }),
    restore(s) {
      if (!s) return;
      if (s.wood === 6 && !orders?.load) cart.firewood = 6;
      else if (
        Number.isInteger(s.index) &&
        pines[s.index] &&
        Number.isInteger(s.chops) &&
        s.chops > 0 &&
        s.chops <= 5
      ) {
        spot = pines[s.index];
        chops = s.chops;
        spot.felled = chops === 5;
        splits =
          spot.felled && Number.isInteger(s.splits)
            ? T.MathUtils.clamp(s.splits, 0, 4)
            : 0;
      }
      if ((cart.firewood || chops) && Number.isInteger(s.bonus))
        bonus = T.MathUtils.clamp(s.bonus, 0, 15);
    },
  };
}
