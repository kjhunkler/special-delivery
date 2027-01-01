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
  pond = makePond,
}) {
  const coast = shore(scene),
    army = combat.reserveTrial(8);
  const button = document.createElement("button"),
    note = document.createElement("div");
  button.id = "workAction";
  note.id = "activityNote";
  button.hidden = note.hidden = true;
  document.body.append(button, note);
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
  function update(dt, time, inside, visit, state) {
    coast.update(time);
    action = label = message = null;
    if (trip) {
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
    if (state.roll || p.y || state.lunge) action = null;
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
      return trip;
    },
    get riding() {
      return ride > 0;
    },
    get sky() {
      return trip ? 0x89def8 : undefined;
    },
    get home() {
      return trip ? dock : null;
    },
    snapshot: () => ({ best }),
    restore(s) {
      best =
        Number.isInteger(s?.best) && s.best >= 0 && s.best <= 61 ? s.best : 0;
    },
  };
}
