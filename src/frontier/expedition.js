import { center, gates, trial, approach, along } from "./map.js";
import { arena, bridge, colors } from "./art.js";

export function makeExpedition(scene, combat, gear, sound, save) {
  const paths = gates.map((g) => bridge(scene, g));
  const rooms = new Map();
  const squad = combat.reserveTrial();
  const panel = document.createElement("div");
  panel.hidden = true;
  panel.style.cssText =
    "position:fixed;pointer-events:none;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);background:#192038ea;padding:7px 12px;color:#fff4ba;border-radius:18px;font:bold clamp(12px,3vmin,18px) system-ui;text-align:center";
  document.body.append(panel);
  let gate,
    run,
    art,
    shown,
    delay = 0;
  function show(value) {
    if (value === shown) return;
    shown = value;
    panel.hidden = !value;
    panel.innerHTML = value;
  }
  function travel(p, cart) {
    paths.forEach(
      (obj, i) =>
        (obj.visible = Math.hypot(p.x - gates[i].x, p.z - gates[i].z) < 65),
    );
    if (!gate) {
      const g = approach(p);
      show(g ? g.name + " · " + g.prize : "");
      if (!g || along(g, p).out < 8 || p.y) return;
      if (cart.held) {
        cart.drop();
        cart.place(g.x + 2 * g.cos, g.z - 2 * g.sin, Math.atan2(g.sin, g.cos));
      }
      gate = g;
      run = trial(g, gear.has(g.key));
      if (!rooms.has(g)) rooms.set(g, arena(scene, g));
      art = rooms.get(g);
      art.root.visible = true;
      delay = 1;
      squad.clear();
      return { x: center, z: 8, heading: 0, name: g.name };
    }
    if (p.z > 13.55 && Math.abs(p.x - center) < 2 && !p.y) {
      squad.clear();
      art.root.visible = false;
      const { x, z, sin, cos } = gate;
      gate = null;
      show("");
      return { x, z, heading: Math.atan2(sin, cos), name: "Caravan road" };
    }
  }
  function update(dt, p, time) {
    if (!gate) return;
    const { tiles, crown, drop } = art;
    const note = run.touch(p);
    if (note) sound.play(note);
    tiles.forEach((tile, i) => {
      tile.visible = run.phase === "puzzle";
      tile.scale.setScalar(gate.sequence.indexOf(i) < run.step ? 0.52 : 1);
    });
    const boss = squad.crew[0];
    crown.visible = run.phase === "boss" && boss.health > 0;
    if (crown.visible)
      crown.position.set(
        boss.x - center,
        4.8 + Math.sin(time * 4) * 0.12,
        boss.z,
      );
    if (run.phase === "puzzle") {
      show(
        gate.sequence
          .map(
            (i, j) =>
              '<span style="display:inline-block;margin:2px;padding:4px;border-radius:14px;color:#231b32;background:#' +
              colors[i].toString(16) +
              '">' +
              (j < run.step ? "✓" : "●".repeat(i + 1)) +
              "</span>",
          )
          .join(" › "),
      );
    } else if (
      run.phase === "battle" &&
      squad.crew.every((o) => o.act === "gone")
    ) {
      delay -= dt;
      if (delay <= 0) {
        squad.spawn(run.next(), gate.breed, p, run.replay);
        sound.play("growl-pack");
        delay = 1.35;
      }
      show(
        run.phase === "boss"
          ? "♛ " + gate.name
          : "⚔ " + Math.max(1, run.wave) + " / 3",
      );
    } else if (run.phase === "boss" && boss.act === "gone") {
      run.phase = run.replay ? "done" : "drop";
      delay = 0.85;
      drop.position.set(boss.x - center, 1, boss.z);
      sound.play("quest-done");
    }
    drop.visible = run.phase === "drop";
    if (drop.visible) {
      show(gate.prize);
      delay -= dt;
      drop.rotation.y = time * 2;
      drop.position.y = 1.1 + 0.2 * Math.sin(time * 4);
      if (
        delay <= 0 &&
        Math.hypot(p.x - center - drop.position.x, p.z - drop.position.z) < 2.3
      ) {
        gear.add(gate.key);
        run.phase = "done";
        sound.play("medal");
        save();
      }
    }
    if (run.phase === "done") {
      drop.visible = false;
      show("✓ " + (run.replay ? gate.name : gate.prize) + " · ↩");
    }
  }
  return {
    travel,
    update,
    get gate() {
      return gate;
    },
  };
}
