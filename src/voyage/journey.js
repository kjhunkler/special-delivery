import { makeFlights, makeTimetable, port } from "../reach/flights.js";
import { makeKeeps } from "../reach/keeps.js";
import { makeAtlas } from "../reach/atlas.js";
import { makeLand } from "../reach/land.js";
import { makeMail } from "../reach/mail.js";
import { makeCart } from "../cart.js";
import { makeJourney, chapters, castlePad } from "./route.js";
import { landscape, compass, portal, landscapeTable } from "./art.js";
import { doors, streetStep } from "../village/doors.js";

const castle = doors.find((d) => d.id === "castle");
const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
const auto = new Set(["gate", "dock", "buoy"]);
export function makeVoyage(
  scene,
  combat,
  gear,
  p,
  sound,
  save,
  pay,
  relocate,
  face,
  cart = makeCart(),
) {
  const journey = makeJourney(gear);
  const mail = makeMail(cart, p);
  let land;
  const army = combat.reserveTrial(15);
  const forts = makeKeeps(army, p, sound, pay, save);
  const flights = makeFlights(p, cart, pay, sound, save, face);
  const timetable = makeTimetable(flights);
  const atlas = makeAtlas(mail, p, forts);
  const lands = new Map();
  const home = streetStep(castle);
  const panel = document.createElement("button");
  panel.id = "voyage";
  panel.hidden = true;
  panel.innerHTML = "<span>➤</span><b></b><small></small>";
  const [arrow, title, detail] = panel.children;
  document.body.append(panel);
  const back = document.createElement("button");
  back.id = "homeward";
  back.hidden = true;
  back.setAttribute("aria-label", "Return to castle and save progress");
  back.innerHTML =
    '<svg viewBox="0 0 36 36"><path fill="#ffdc86" d="M4 32V7h4v5h4V7h3v10h6V7h4v5h3V7h4v25h-9v-6a5 5 0 0 0-10 0v6Z"/><path fill="#ff8260" d="M17 3v10h2V9l9-3Z"/></svg>';
  document.body.append(back);
  let art,
    table,
    gate,
    star,
    wave = 0,
    wait = 0,
    target,
    near = false;
  panel.onclick = () => {
    if (target) face(target);
  };
  back.onclick = () => {
    if (journey.away) leave();
  };
  function leave() {
    army.clear();
    forts.reset();
    art.root.visible = false;
    if (journey.built) {
      flights.leave();
      mail.leave();
    }
    journey.leave();
    near = false;
    relocate(null, castle);
    save();
  }
  function load() {
    if (art) art.root.visible = false;
    army.clear();
    forts.reset();
    wave = 0;
    wait = 0;
    near = false;
    const c = journey.chapter;
    if (journey.built) {
      land ??= makeLand(scene);
      art = land;
      land.root.visible = true;
      relocate(mail.enter(), { name: "The Sunlit Reach" });
      flights.enter();
      save();
      return;
    }
    if (!lands.has(c)) lands.set(c, landscape(scene, c));
    art = lands.get(c);
    art.root.visible = true;
    relocate(journey.spawn(), c);
    save();
  }
  function start() {
    if (journey.enter()) load();
  }
  function advance() {
    const was = journey.stage,
      task = journey.task;
    if (!journey.advance()) return;
    near = false;
    sound.play(task.kind === "build" ? "medal" : "quest-tick");
    if (was !== journey.stage || journey.built) load();
    if (task.kind === "beacon") pay(250);
    else if (was !== journey.stage) pay(25);
    save();
  }
  function use() {
    if (!near) return;
    if (!journey.away) return start();
    if (journey.built) {
      if (flights.action) {
        near = false;
        mail.pin = null;
        flights.use();
        return;
      }
      const result = mail.use();
      near = false;
      if (result === "leave") return leave();
      if (result) pay(result);
      else sound.play("take");
      save();
      return;
    }
    advance();
  }
  function battle(dt) {
    if (!wave && p.z > 19) return;
    const c = journey.chapter;
    const enemy = army.crew.filter((g) => g.act !== "gone");
    if (enemy.length) {
      target = enemy.reduce((a, b) =>
        distance(a, p) < distance(b, p) ? a : b,
      );
      return;
    }
    if (wave > c.waves) {
      advance();
      return;
    }
    wait -= dt;
    if (wait > 0) return;
    wave++;
    const list =
      wave > c.waves
        ? [c.leader]
        : Array.from(
            { length: 10 + Math.min(wave, 5) },
            (_, i) => c.pack[(i + wave) % c.pack.length],
          );
    army.spawn(
      list,
      c.theme === "palm" ? "bog" : undefined,
      p,
      false,
      c.center,
    );
    sound.play("growl-pack");
    wait = 1.5;
  }
  function update(dt, time, position, visit, indoors, trial, yaw, facing) {
    near = false;
    target = null;
    const away = journey.away,
      inCastle = visit?.door.id === "castle";
    if (away && !art) return; // The save can load before the account finishes connecting.
    timetable();
    atlas(!!mail.home && !flights.up && !flights.menu);
    back.hidden = !away;
    panel.hidden =
      !journey.ready() ||
      !!trial ||
      (!away && indoors && !inCastle) ||
      (!away && !inCastle && journey.built);
    if (panel.hidden) return;
    let name = "The Far Beacon",
      label;
    if (!away) {
      if (inCastle && !table) {
        table = landscapeTable(visit.scene);
        star = compass(visit.scene);
        gate = portal(visit.scene, castlePad.x, castlePad.z);
      }
      if (inCastle) {
        table.visible = star.visible = !journey.built;
        star.position.set(
          castlePad.x,
          2.35 + 0.15 * Math.sin(time * 3),
          castlePad.z,
        );
        gate.root.visible = journey.built;
        gate.vortex.rotation.z = time;
      }
      target = inCastle ? castlePad : home;
      near = inCastle && distance(position, target) < 2.25 && !position.y;
      label = !inCastle
        ? "Go to the castle"
        : journey.built
          ? "Enter the portal"
          : journey.stage || journey.index
            ? "Resume · " + journey.chapter.name
            : "Take the royal delivery";
    } else if (journey.built) {
      const guide = flights.guide() ?? mail.guide();
      ({ name, label, target, near = false } = guide);
      if (
        !flights.up &&
        !mail.job &&
        !mail.pin &&
        !near &&
        distance(p, port) < distance(p, target)
      ) {
        name = "Sky ferry";
        label = "Board at Beacon Bay";
        target = port;
      }
      const fight = !flights.up && forts.update(dt);
      if (fight) {
        ({ name, label, target } = fight);
        near = false;
      }
      land.update(p, time, mail, target, forts, yaw, flights);
    } else {
      const c = journey.chapter;
      journey.heading = facing;
      art.update(journey, p, time);
      target = journey.goal;
      const task = journey.task;
      name = journey.stage + 1 + "/" + chapters.length + " · " + c.name;
      label = task.label;
      if (task.kind === "battle") {
        battle(dt);
        if (wave)
          label =
            wave > c.waves
              ? "Defeat the warlord"
              : "Wave " + wave + " / " + c.waves;
      } else if (distance(p, target) < (c.sea ? 5.6 : 2.65) && !p.y) {
        if (auto.has(task.kind)) advance();
        else near = true;
      }
    }
    if (near) label = "✋ " + label;
    if (title.textContent !== name) title.textContent = name;
    if (detail.textContent !== label) detail.textContent = label;
    const angle =
      Math.atan2(target.x - position.x, position.z - target.z) +
      yaw -
      Math.PI / 2;
    arrow.style.transform = "rotate(" + angle + "rad)";
  }
  return {
    update,
    use,
    start,
    journey,
    mail,
    flights,
    forts,
    get reach() {
      return !!mail.home;
    },
    home,
    get near() {
      return near;
    },
    get sky() {
      return journey.away ? art?.sky : undefined;
    },
    get sea() {
      return journey.away && journey.chapter.sea;
    },
    get away() {
      return journey.away;
    },
  };
}
