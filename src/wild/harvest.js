import * as T from "three";
import { fields } from "../village/acres.js";
import { group, rock, bake } from "../model.js";

const symbols = { pumpkin: "🎃", carrot: "🥕", corn: "🌽", wheat: "🌾" };
export function makeHarvest({ scene, combat, p, cart, pay, save, sound }) {
  const raid = combat.reserveTrial(4);
  const patches = [];
  for (const field of fields) {
    const { crop, x1, x2, z1 } = field;
    if (!symbols[crop]) continue;
    const z2 = crop === "wheat" ? -23.3 : field.z2;
    const x = (x1 + x2) / 2,
      z = (z1 + z2) / 2;
    const beds = Array.from({ length: 4 }, (_, j) => {
      const marker = group(scene);
      rock(marker, 0xffdc53, 0, 0, 0, 0.19, 0.4, 0.19);
      bake(marker);
      marker.visible = false;
      const a = (j % 2) * 2 - 1,
        b = j < 2 ? -1 : 1;
      return {
        x: x + a * (x2 - x1) * 0.25,
        z: z + b * (z2 - z1) * 0.25,
        marker,
        indices: [],
        strikes: 0,
        hit: 0,
      };
    });
    const mesh = scene.getObjectByName("harvest-" + crop),
      m = new T.Matrix4();
    if (mesh)
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, m);
        const k = (m.elements[12] > x ? 1 : 0) + (m.elements[14] > z ? 2 : 0);
        beds[k].indices.push(i);
      }
    function cut(bed, status) {
      bed.status = status;
      if (mesh) {
        for (const i of bed.indices) {
          mesh.getMatrixAt(i, m);
          m.elements[13] = status ? -40 : 0;
          mesh.setMatrixAt(i, m);
        }
        mesh.instanceMatrix.needsUpdate = true;
      }
      for (const g of raid.crew)
        if (g.victim === bed) {
          g.victim = null;
          g.robbing = false;
        }
      bed.hit = bed.strikes = 0;
    }
    patches.push({ beds, x, z, cut, crop, cool: 0 });
  }
  let current,
    wait = 0;
  function reset(plot) {
    for (const bed of plot.beds) plot.cut(bed, null);
  }
  function update(dt, time, near, offer) {
    wait = Math.max(0, wait - dt);
    if (current && !near(current.x, current.z, 20)) {
      raid.clear(true);
      reset(current);
      current = null;
    }
    let next,
      dist = 2.55;
    for (const plot of patches) {
      if (plot.cool > 0) {
        plot.cool = Math.max(0, plot.cool - dt);
        if (!plot.cool) reset(plot);
      }
      for (const bed of plot.beds) {
        const d = Math.hypot(p.x - bed.x, p.z - bed.z);
        bed.marker.visible =
          (!current || plot === current) && d < 16 && !bed.status;
        if (!bed.marker.visible) continue;
        bed.marker.position.set(
          bed.x,
          (plot.crop === "corn" ? 2.65 : 1.5) + 0.16 * Math.sin(time * 3),
          bed.z,
        );
        bed.marker.rotation.y = time * 2;
        if (d < dist) {
          next = { plot, bed };
          dist = d;
        }
      }
    }
    if (next && !cart.held) {
      const { bed, plot } = next;
      offer(symbols[plot.crop] + " Harvest", () => {
        if (wait || bed.status) return;
        if (!current) {
          current = plot;
          raid.spawn(
            ["scrapper", "scrapper", "guard", "scrapper"],
            "raider",
            p,
            false,
            plot.x,
            plot.z,
          );
          sound.play("growl-pack");
        }
        plot.cut(bed, "saved");
        wait = 0.38;
        sound.play("take");
      });
    }
    if (!current) return;
    const { beds, crop } = current;
    for (const bed of beds) {
      if (bed.hit) {
        bed.hit = 0;
        bed.marker.rotation.x = 0.8;
        if (++bed.strikes >= 2) current.cut(bed, "lost");
      }
      bed.marker.rotation.x *= Math.exp(-5 * dt);
    }
    const crew = raid.crew.filter((g) => g.act !== "gone");
    const ripe = beds.filter((b) => !b.status);
    for (const [i, g] of crew.entries())
      if (!g.victim && ripe.length) g.victim = ripe[i % ripe.length];
    const count = beds.filter((b) => b.status === "saved").length;
    if (!crew.length && !ripe.length) {
      current.cool = 55;
      current = null;
      pay(count * 12 + (count === 4 ? 32 : 0));
      save();
      return "★ Harvest safe!";
    }
    return (
      symbols[crop] +
      " " +
      count +
      "/4   ·   ⚔ " +
      crew.length +
      "   ·   " +
      (ripe.length ? "Protect the crops!" : "Clear the field!")
    );
  }
  return { update };
}
