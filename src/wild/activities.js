import { underground, wings, caverns, hall } from "../caves/map.js";
import { makeTimber } from "./timber.js";
import { makeHarvest } from "./harvest.js";
import { makeMine } from "./mine.js";
import { makePond } from "./pond.js";
import { shore, pool, dock, island, treasures } from "./shore.js";

export function makeActivities({
  scene,
  p,
  cart,
  combat,
  sound,
  save,
  reset,
  relocate,
  pay,
  orders,
  bram,
  pond = makePond,
}) {
  const lairs = combat.camps.flatMap((camp, index) =>
    camp.name && underground(camp)
      ? [{ camp, crew: combat.goblins.filter((g) => g.camp === index) }]
      : [],
  );
  function caveNote() {
    if (near(hall.x, hall.z, hall.r))
      return "◆  Follow the floor symbols at the bends";
    for (const { camp, crew } of lairs) {
      if (!near(camp.x, camp.z, camp.r + 6)) continue;
      const left = crew.filter((g) => g.act !== "gone").length;
      return left
        ? camp.name + "  ·  ⚔ " + left
        : "★  " + camp.name + " cleared";
    }
    for (const [corner, a, b] of wings) {
      const room = caverns[corner];
      if (near(room.x, room.z, room.r + 3))
        return "◆  " + caverns[a].name + "  ·  " + caverns[b].name;
    }
  }
  const timber = makeTimber({ scene, p, cart, orders, save, sound, pay, bram });
  const farm = makeHarvest({ scene, combat, p, cart, pay, save, sound });
  const mine = makeMine({ scene, combat, p, relocate, sound, save, pay });
  const coast = shore(scene),
    army = combat.reserveTrial(8);
  const button = document.createElement("button"),
    note = document.createElement("div");
  button.id = "workAction";
  note.id = "activityNote";
  button.hidden = note.hidden = true;
  const bar = document.createElement("div");
  bar.id = "precision";
  bar.innerHTML = "<i></i>";
  bar.hidden = true;
  function meter(phase) {
    bar.hidden = false;
    const fraction = 0.5 + 0.5 * Math.sin(phase);
    bar.firstChild.style.left = 100 * fraction + "%";
    return Math.abs(fraction - 0.5) < 0.165;
  }
  document.body.append(button, note, bar);
  let action,
    label,
    message,
    best = 0,
    trip = false,
    ride = 0,
    wave = 0,
    opened = 0;
  const near = (x, z, r = 3) => Math.hypot(p.x - x, p.z - z) < r;
  const fish = pond(
    sound,
    (amount, cm) => {
      best = Math.max(cm, best);
      pay(amount);
      save();
    },
    () => best,
  );
  function board() {
    trip = true;
    ride = 3.8;
    wave = opened = 0;
    coast.land.visible = true;
    relocate({ x: island, z: 60 }, { name: "Coral Key" });
    coast.ferry.position.set(0, 0, p.z);
    army.clear();
    save();
  }
  function leave() {
    army.clear();
    trip = false;
    coast.land.visible = false;
    relocate(dock, { name: "Lantern Marsh" });
    save();
  }
  function offer(text, fn) {
    label = text;
    action = fn;
  }
  function update(dt, time, inside, visit, state, position = p) {
    bar.hidden = true;
    coast.update(time);
    action = label = message = null;
    if (mine.active) message = mine.update(dt, time, near, offer, meter);
    else if (visit?.door.id === "grotto") {
      message = "◆  Prism Hollow beyond the arch";
      if (position.z < -0.65) offer("⛏  Crystal cavern", mine.enter);
    } else if (trip) {
      if (ride > 0) {
        ride = Math.max(0, ride - dt);
        coast.ferry.position.z = p.z = 25 + 35 * (ride / 3.8) ** 1.45;
        p.x = island;
        message = "⛵  Coral Key";
        if (!ride) {
          p.z = 20;
          coast.ferry.position.x = -4;
          army.spawn(
            [
              "scrapper",
              "scrapper",
              "slinger",
              "scrapper",
              "scrapper",
              "slinger",
              "scrapper",
              "scrapper",
            ],
            "crab",
            p,
            false,
            island,
          );
          wave = 1;
        }
      } else {
        const left = army.crew.filter((g) => g.act !== "gone").length;
        if (!left && wave === 1) {
          army.spawn(["brute"], "crab", p, false, island);
          wave = 2;
          sound.play("growl-pack");
        } else if (!left && wave === 2) {
          wave = 3;
          sound.play("victory");
        }
        message =
          wave === 1
            ? "Coral Key · 🦀 " + left
            : wave === 2
              ? "♛  King Claw"
              : opened === 7
                ? "★  All treasure found"
                : "🗝  Search the beach · " +
                  coast.chests.filter((_, i) => opened & (1 << i)).length +
                  " / 3";
        treasures.forEach(([x, z], i) => {
          const lid = coast.chests[i];
          lid.rotation.x +=
            ((opened & (1 << i) ? -1.95 : 0) - lid.rotation.x) *
            Math.min(1, dt * 8);
          if (wave === 3 && !(opened & (1 << i)) && near(island + x, z, 2.8))
            offer("🗝  Open chest", () => {
              opened |= 1 << i;
              pay(35 + i * 15);
              sound.play("open");
              save();
            });
        });
        if (near(island, 22, 3.65)) offer("⛵  Return", leave);
      }
    } else if (!inside && !cart.held) {
      if (near(19, -54, 7)) message = "🎣  West bank   ·   East pier  ⛵";
      if (near(pool.x, pool.z, 3.65)) offer("🎣  Fish", fish);
      if (near(dock.x, dock.z, 3.55)) offer("⛵  Coral Key", board);
    }
    if (!inside && !trip && !mine.active && p.x < 450) {
      const crops = farm.update(dt, time, near, offer);
      const logs = timber.update(dt, time, near, offer, meter, state.facing);
      message = underground(p) ? caveNote() : (crops ?? message ?? logs);
    }
    if (state.roll || p.y || state.lunge || state.scare > 0.7) {
      action = null;
      bar.hidden = true;
    }
    if (button.textContent !== label && label) button.textContent = label;
    button.hidden = !action;
    note.hidden = !message;
    if (message && note.textContent !== message) note.textContent = message;
  }
  function press() {
    if (!action || document.querySelector("dialog").open) return;
    const fn = action;
    action = null;
    button.hidden = true;
    reset();
    fn();
  }
  button.onclick = press;
  return {
    update,
    press,
    get away() {
      return trip || mine.active;
    },
    get riding() {
      return ride > 0;
    },
    get sky() {
      return trip ? 0x89def8 : mine.active ? mine.sky : undefined;
    },
    get home() {
      return trip ? dock : mine.home;
    },
    get goal() {
      return timber.goal;
    },
    snapshot: () => ({
      best,
      timber: timber.snapshot(),
      prism: mine.snapshot(),
    }),
    restore(s) {
      timber.restore(s?.timber);
      mine.restore(s?.prism);
      best =
        Number.isInteger(s?.best) && s.best >= 0 && s.best <= 61 ? s.best : 0;
    },
  };
}
