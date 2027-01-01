import { mineX, floors, floorAt } from "./prism-map.js";
import { buildFloor } from "./prism-art.js";

const empty = () => floors.map(() => ({}));
const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);

// Each tier remembers its cleared encounters separately from the things
// collected afterwards. The same eight actors can defend every chamber.
export function makeDescent({ scene, p, combat, relocate, pay, sound, save }) {
  const art = [],
    army = combat.reserveTrial(8);
  let progress = empty(),
    fight,
    rest = 0;
  function stop() {
    if (fight) army.clear();
    fight = null;
  }
  function hide() {
    stop();
    for (const item of art) if (item) item.root.visible = false;
  }
  function enter(f) {
    stop();
    relocate(f ? { x: mineX, z: f.z + 5 } : { x: mineX - 8, z: -9 }, {
      name: f?.name ?? "Prism Hollow",
      pack: true,
    });
    save();
  }
  function reward(n) {
    pay(n);
    sound.play("open");
    save();
  }
  function encounter(f, room, state) {
    const boss = room.id === "seal";
    const list = boss
      ? [f.boss]
      : room.id === "guard"
        ? f.pack
        : [...f.pack, ...f.pack.slice(0, room.id === "east" ? 2 : 1)];
    const breed = boss && f.breed === "spider" ? undefined : f.breed;
    army.spawn(list, breed, p, false, room.x, room.z, room.r - 0.6);
    fight = { room, state, breed };
    sound.play("growl-pack");
  }
  function update(dt, time, near, offer, meter) {
    rest = Math.max(0, rest - dt);
    for (const f of floors) {
      if (p.z > f.top + 46 || p.z < f.z - 120) {
        if (art[f.i]) art[f.i].root.visible = false;
        continue;
      }
      const item = (art[f.i] ??= buildFloor(scene, f));
      item.root.visible = true;
      item.update(time, progress[f.i], p);
    }
    if (fight) {
      const { room, state } = fight;
      const left = army.crew.filter((g) => g.act !== "gone").length;
      if (!left) {
        state[room.id + "Won"] = true;
        stop();
        save();
      } else if (distance(p, room) > room.r + 5) stop();
      else if (fight.breed === "zombie") {
        return (
          "⚔ " +
          left +
          (room.id === "seal" ? " · Lantern King" : " · Lantern Dead") +
          " · Slam to stop revival"
        );
      } else
        return (
          "⚔  " +
          left +
          "  ·  " +
          (room.id === "seal" ? "Guardian" : "Clear the chamber")
        );
    }
    if (p.z >= -21) {
      const last = floors.findLast((f) => progress[f.i].visit);
      if (last && near(mineX - 8, -12, 3.2)) {
        offer("↓  Lift to " + (last.i + 1), () => enter(last));
        return last.name;
      }
      return;
    }
    const slope = floors.find((q) => p.z <= q.top && p.z > q.bottom);
    if (slope) return "↓ " + slope.name;
    const f = floorAt(p.z);
    if (!f || p.z > f.z + 14) return "↓  " + (f ?? floors[0]).name;
    const state = progress[f.i];
    if (!state.visit) {
      state.visit = true;
      save();
    }
    const keyCount = Number(!!state.west) + Number(!!state.east);
    const label = f.i + 1 + " · " + f.name;
    const summary = label + (state.seal ? "  ★" : "   ◆ " + keyCount + "/2");
    for (const room of f.rooms) {
      const d = distance(p, room),
        id = room.id;
      if (d > room.r) continue;
      if (id === "heart") {
        const missing = floors.find((q) => !progress[q.i].seal);
        if (missing) {
          if (d < 4)
            offer("↓  " + (missing.i + 1) + " · " + missing.name, () =>
              enter(missing),
            );
          return "★ Missing seal · " + missing.name;
        }
        if (d < 4) {
          if (state.heart)
            offer("↻ New descent", () => {
              progress = progress.map((row) => ({ visit: row.visit }));
              enter();
            });
          else
            offer("💎 500 coins", () => {
              state.heart = true;
              reward(500);
            });
        }
        return state.heart
          ? "★ Heart restored · Replay resets chambers"
          : "★ 4/4 · Heart of the Hollow";
      }
      if (id === "lift") {
        if (d < 3.5) offer("↑  Prism Hollow", () => enter());
        return (
          summary +
          (keyCount === 0
            ? "  ·  Mine both wings"
            : keyCount === 1
              ? state.west
                ? "  ·  East crystal"
                : "  ·  West crystal"
              : state.seal
                ? ""
                : "  ·  Find the gold seal")
        );
      }
      if (id === "chest" || id === "echo") {
        if (!state[id] && d < 3.6) {
          offer("🗝 Open cache", () => {
            state[id] = true;
            reward(state.chest && state.echo ? 65 : 35);
          });
        }
        return label + "   🗝 " + (+!!state.chest + +!!state.echo) + "/2";
      }
      if (id === "seal" && keyCount < 2) return summary + " · Light both wings";
      if (!state[id + "Won"] && d < room.r - 1.5) {
        encounter(f, room, state);
        return label + "  ⚔";
      }
      if (id === "seal") {
        if (!state.seal && d < 4) {
          offer("★ Claim seal", () => {
            state.seal = true;
            reward(100 + f.i * 40);
          });
        }
        if (state.seal && d < 4) offer("↑  Prism Hollow", () => enter());
        if (state.seal && f === floors.at(-1))
          return "★ Follow the last bridge to the Heart";
        return state.seal ? summary : label + " · Claim the seal";
      }
      if (!state[id] && d < 3.6) {
        const perfect = meter(time * (3 + f.i * 0.4));
        const strikes = id + "Hits";
        offer("⛏ Mine  " + (state[strikes] ?? 0) + "/4", () => {
          if (rest > 0) return;
          rest = 0.35;
          state[strikes] = (state[strikes] ?? 0) + (perfect ? 2 : 1);
          sound.play(perfect ? "crack" : "work-hammer");
          if (state[strikes] >= 4) {
            state[id] = true;
            reward(30 + f.i * 5);
          }
        });
      }
    }
    return summary;
  }
  return {
    update,
    hide,
    get unlocked() {
      return progress.some((row) => row.visit);
    },
    snapshot: () => progress,
    restore(data) {
      progress = empty();
      if (!Array.isArray(data)) return;
      for (const f of floors) {
        const row = data[f.i];
        if (!row?.visit) continue;
        const out = progress[f.i];
        out.visit = true;
        for (const { id } of f.rooms) {
          if (row[id + "Won"] === true) out[id + "Won"] = true;
          const hits = row[id + "Hits"];
          if (out[id + "Won"] && Number.isInteger(hits) && hits > 0 && hits < 4)
            out[id + "Hits"] = hits;
          if (
            row[id] === true &&
            (out[id + "Won"] ||
              id === "chest" ||
              id === "echo" ||
              (id === "heart" && out.seal))
          )
            out[id] = true;
        }
      }
    },
  };
}
