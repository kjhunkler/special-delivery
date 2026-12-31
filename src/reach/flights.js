import { launch, soar } from "./glider.js";
import { direction } from "../motion.js";
import { origin, distance } from "./map.js";
import { keeps } from "./keeps.js";

export const port = {
  name: "Beacon Bay",
  id: -1,
  arrival: 2.9,
  x: origin - 10,
  z: 2,
};
export const castles = keeps.map((k, i) => ({
  ...k,
  name: [
    "Frost Crown",
    "Amethyst Hall",
    "Sunspire",
    "Tide Palace",
    "Rose Keep",
    "Cloudmill",
  ][i],
  dock: { x: k.x - 8, z: k.z + 4 },
  launch: { x: k.x + 6.6, z: k.z + 6.6 },
  prize: { x: k.x, z: k.z - 2 },
}));
export const stops = [port, ...castles];
export const dock = (c) => c.dock ?? port;
export const height = (c, t) =>
  c === port ? 0 : 24.14 + 1.15 * Math.sin(t * 0.57 + c.id);
const { sin, cos, atan2, PI } = Math;
const turn = (a, b) => atan2(sin(b - a), cos(b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
const towers = [
  [0, -7],
  [7, -4],
  [-7, -4],
];
function walk(p, c) {
  p.z = Math.max(c.z - 3.25, p.z);
  for (const [x, z] of towers) {
    const a = p.x - c.x - x,
      b = p.z - c.z - z,
      d = Math.hypot(a, b);
    if (d < 2.65) {
      p.x = c.x + x + (2.65 * a) / (d || 1);
      p.z = c.z + z + (2.65 * b) / (d || 1);
    }
  }
  const r = Math.max(1, distance(p, c) / 12.7);
  p.x = c.x + (p.x - c.x) / r;
  p.z = c.z + (p.z - c.z) / r;
}
// Keep altitude separate from jump height and from the ground combat plane.
// A reload in transit returns to the departure dock.
export function makeFlights(p, cart, pay, sound, save, face) {
  let here = port,
    ride,
    glide,
    restored,
    stamps = 0,
    alt = 0,
    heading = PI,
    menu = false,
    action;
  const ready = () => !cart.held && !p.y;
  function stand(c) {
    here = c;
    ride = null;
    heading = PI;
    const pad = dock(c);
    p.x = pad.x + 3.3;
    p.z = pad.z;
    p.y = 0;
  }
  function fly(to) {
    if (!menu || !stops.includes(to) || to === here) return;
    menu = false;
    action = null;
    const a = dock(here),
      b = dock(to);
    ride = { a, b, to, t: 0, duration: 5 + distance(a, b) / 29 };
    p.x = a.x;
    p.z = a.z;
    heading = atan2(b.x - a.x, b.z - a.z);
    face(b);
    sound.play("ascend");
    save();
  }
  return {
    get here() {
      return here;
    },
    get up() {
      return here !== port || !!ride;
    },
    get glide() {
      return glide;
    },
    get moving() {
      return !!ride;
    },
    get menu() {
      return menu;
    },
    get alt() {
      return alt;
    },
    get stamps() {
      return stamps;
    },
    get heading() {
      return heading;
    },
    get action() {
      return action;
    },
    fly,
    close() {
      menu = false;
    },
    snapshot() {
      return { stamps, station: here.id, transit: !!ride || !!glide };
    },
    restore(data) {
      stamps = Number.isInteger(data?.stamps) ? data.stamps & 63 : 0;
      restored = Number.isInteger(data?.station) ? castles[data.station] : null;
      if (!restored && data?.transit) restored = port;
    },
    enter() {
      if (restored) stand(restored);
      restored = null;
    },
    leave() {
      ride = restored = action = glide = null;
      here = port;
      alt = 0;
      menu = false;
    },
    guide() {
      action = null;
      const pad = dock(here);
      if (glide)
        return {
          target: { x: p.x + sin(heading) * 5, z: p.z + cos(heading) * 5 },
          name: "Gliding · " + Math.ceil(alt) + " m",
          label: "↔ Turn   ↑ Dive   ↓ Slow",
        };
      if (ride)
        return {
          target: ride.b,
          name: "Flying to " + ride.to.name,
          label: "Hot air balloon",
        };
      if (distance(p, pad) < 2.9 && ready()) {
        action = "board";
        return {
          target: pad,
          name: here.name,
          label: "Choose a balloon flight",
          near: true,
        };
      }
      if (here === port) return;
      if (distance(p, here.launch) < 2.95) {
        action = "launch";
        return {
          target: here.launch,
          name: here.name,
          label: "Launch the hang glider",
          near: true,
        };
      }
      const fresh = !(stamps & (1 << here.id));
      if (fresh && distance(p, here.prize) < 2.55) {
        action = "claim";
        return {
          target: here.prize,
          name: here.name,
          label: "Collect the sky star · +50",
          near: true,
        };
      }
      return {
        target: fresh ? here.prize : here.launch,
        name: here.name,
        label: fresh ? "Find the sky star" : "Glide down or ride the balloon",
      };
    },
    use() {
      if (action === "board") menu = true;
      if (action === "launch") {
        glide = launch(p, here, alt);
        heading = glide.heading;
        face({ x: p.x + 10, z: p.z + 10 });
        sound.play("road-on");
        save();
      }
      if (action === "claim" && here !== port && !(stamps & (1 << here.id))) {
        stamps |= 1 << here.id;
        pay(50);
        sound.play("medal");
        save();
      }
      action = null;
    },
    advance(dt, time, x, z, yaw, state) {
      if (glide) {
        soar(glide, p, dt, x, -z);
        alt = glide.alt;
        heading = glide.heading;
        if (!alt) {
          glide = null;
          here = port;
          state.landing = 1;
          sound.play("road-off");
          save();
        }
      } else if (ride) {
        const { a, b, to, duration } = ride;
        ride.t = Math.min(1, ride.t + dt / duration);
        const t = ride.t,
          progress = smooth(Math.max(0, Math.min(1, (t - 0.18) / 0.64)));
        p.x = mix(a.x, b.x, progress);
        p.z = mix(a.z, b.z, progress);
        const h = height(here, time),
          end = height(to, time);
        const lift = smooth(Math.min(1, t / 0.39, (1 - t) / 0.39));
        alt = mix(mix(h, end, progress), 48, lift) + 0.3 * sin(time * 2) * lift;
        if (t >= 1) {
          stand(to);
          alt = end;
          face(to === port ? { x: origin, z: 0 } : to.prize);
          sound.play("road-off");
          save();
        }
      } else {
        alt = height(here, time);
        if (!menu) {
          const [a, b] = direction(x, z, yaw);
          const speed = Math.hypot(a, b);
          if (speed > 0.05)
            heading += turn(heading, atan2(a, b)) * Math.min(1, dt * 14);
          p.x += a * dt * 5.6;
          p.z += b * dt * 5.6;
          walk(p, here);
          state.speed = speed;
          state.phase += speed * dt * 12;
        }
      }
      state.facing = heading;
    },
  };
}
export function makeTimetable(f) {
  const board = document.createElement("div");
  board.id = "flights";
  board.hidden = true;
  document.body.append(board);
  return () => {
    if (!f.menu) {
      board.hidden = true;
      return;
    }
    if (!board.hidden) return;
    board.hidden = false;
    board.innerHTML = `<section><header><b>Sky ferry</b><button aria-label="Cancel" data-close>×</button></header>
 <div>${stops
   .map(
     (c) => `<button data-stop="${c.id + 1}" ${c === f.here ? "disabled" : ""}>
 <svg viewBox="0 0 44 40" aria-hidden="true"><path fill="${["#63dacd", "#99bfff", "#be8cff", "#ff9952", "#46d6fa", "#fa8caa", "#a3df76"][c.id + 1]}" d="M4 36V16h9v9h3V10h12v15h3v-9h9v20Z"/><path fill="#ffcd64" d="M1 16 8 6 16 16ZM28 16 36 6 43 16ZM12 10 22 0 32 10Z"/><path fill="#152b44" d="M19 36v-6a3 3 0 0 1 6 0v6Z"/></svg><span>${c.name}</span>
 <i>${c === f.here ? "●" : c === port ? "↩" : f.stamps & (1 << c.id) ? "✓" : "★"}</i></button>`,
   )
   .join("")}</div></section>`;
    board.onclick = (e) => {
      const button = e.target.closest("[data-stop]");
      if (button) f.fly(stops[Number(button.dataset.stop)]);
      else if (e.target === board || e.target.closest("[data-close]"))
        f.close();
    };
  };
}
