import { MathUtils } from "three";
import { ground } from "../terrain.js";
import { clearVillage } from "../village/layout.js";
import { cast } from "./cast.js";
import { durations, residentStride } from "./gestures.js";

const { clamp, damp } = MathUtils;
const turn = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function atHome(person, index = 0) {
  const [x, z, yaw, wait] = person.route[0];
  return {
    person,
    x,
    z,
    yaw,
    wait,
    stop: 0,
    // Keep the route separate from the actual position. A detour around a
    // parked cart mustn't displace subsequent stops or move the courier.
    path: { x, z },
    time: 2.43 * index,
    phase: 0,
    walk: 0,
    look: 0,
    tilt: 0,
    incline: 0,
    bank: 0,
    gesture: "idle",
    progress: 0,
    next: null,
    nearby: false,
    attention: 0,
    partner: null,
    greetings: 0,
    activity: 0,
    rest: 0.48 + ((index * 1.76) % 5),
    cooldown: 0,
    // Set by an order: "work" at the first stop, or "wait" there.
    duty: null,
  };
}

export function atPost(r) {
  const [x, z] = r.person.route[0];
  return r.stop === 0 && r.path.x === x && r.path.z === z;
}

function act(r, gesture, attention = 0, partner = null) {
  // Let the arms and expression settle before interrupting an emote.
  if (r.gesture !== "idle") r.next = gesture;
  else {
    r.gesture = gesture;
    r.progress = 0;
  }
  r.attention = attention;
  r.partner = partner;
  r.cooldown = durations[gesture] + 1;
  r.rest = 2.9 + 1.3 * Math.sin(r.time * 0.73);
}

function greet(r) {
  const greetings = r.person.greetings;
  const reply = greetings[r.greetings++ % greetings.length];
  act(r, reply, durations[reply] + 0.7);
  return reply;
}

// Each row gives a default response and any role-specific exceptions.
const reactions = {
  swing: { default: "startle" },
  wave: { default: "wave", guard: "salute" },
  trick: { default: "clap", child: "cheer", elder: "laugh" },
  cart: {
    default: "wave",
    guard: "salute",
    post: "salute",
    child: "cheer",
    bard: "dance",
    baker: "clap",
  },
};
function respond(r, cue) {
  const row = reactions[cue];
  const reply = row[r.person.role] ?? row.default;
  act(r, reply, durations[reply] + 0.5);
}

function react(r, dt, d, cue, hauling) {
  r.time += dt;
  r.attention = Math.max(0, r.attention - dt);
  r.cooldown -= dt;
  if (r.gesture !== "idle") {
    r.progress += dt / (r.next ? 0.55 : durations[r.gesture]);
    if (r.progress >= 1) {
      r.gesture = r.next ?? "idle";
      r.next = null;
      r.progress = 0;
    }
  }
  if (d > 5.8) r.nearby = false;
  if (d < 4.15 && cue && (r.partner || r.attention <= 0) && r.cooldown < 1) {
    respond(r, cue);
    r.nearby = true;
  } else if (!r.nearby && d < (r.person.name === "Pip" ? 4.85 : 3.65)) {
    r.nearby = true;
    if (!r.attention || r.partner) {
      if (hauling) respond(r, "cart");
      else greet(r);
    }
  }
}

function stroll(r, dt) {
  const { speed, route, pastimes } = r.person;
  const path = r.path;
  let facing = route[r.stop][2];
  if (r.attention > 0 || r.gesture !== "idle") return facing;
  const posted = r.duty && atPost(r);
  if (posted && r.duty === "work") {
    r.gesture = "work";
    r.progress = 0;
    return facing;
  }
  // Someone with a job to do skips the sightseeing on their way back.
  if (r.duty && !posted) r.wait = 0;
  r.wait -= dt;
  if (posted || route.length === 1 || r.wait > 0) {
    r.rest -= dt;
    if (r.rest <= 0 && (posted || route.length === 1 || r.wait > 0.55))
      act(r, pastimes[r.activity++ % pastimes.length]);
    return facing;
  }
  const next = (r.stop + 1) % route.length;
  const [x, z, yaw, wait] = route[next];
  const dx = x - path.x,
    dz = z - path.z;
  const length = Math.hypot(dx, dz);
  facing = Math.atan2(dx, dz);
  const step = dt * speed * clamp(Math.cos(r.yaw - facing) * 1.4, 0, 1);
  if (length <= step) {
    r.stop = next;
    r.wait = wait;
    r.rest = 0.58 + Math.abs(Math.sin(r.time)) * 1.6;
    path.x = x;
    path.z = z;
    return yaw;
  }
  path.x += (dx / length) * step;
  path.z += (dz / length) * step;
  return facing;
}

// The player always has right of way. Apply a soft buffer first and
// resolve the last bit of overlap even during the burst of a dodge roll.
function yieldTo(r, x, z, radius, dt) {
  const dx = r.x - x,
    dz = r.z - z;
  const d = Math.hypot(dx, dz);
  if (d >= radius + 0.43) return;
  const step = Math.max(radius - d, damp(0, radius + 0.43 - d, 9, dt));
  r.x += d > 0.001 ? (step * dx) / d : step;
  r.z += d > 0.001 ? (step * dz) / d : 0;
}

// Walk out of the approaching player's lane before contact. In particular
// a straight-on approach has no sideways component in the collision normal.
function stepAside(r, player, vx, vz, hauling, dt) {
  const speed = Math.hypot(vx, vz);
  if (speed < 0.25 || speed > 20) return;
  const x = r.x - player.x,
    z = r.z - player.z;
  const ahead = (x * vx + z * vz) / speed;
  const across = (x * vz - z * vx) / speed;
  const width = hauling ? 1.85 : 1.35;
  if (ahead < 0 || ahead > 1.1 + speed * 0.65 || Math.abs(across) >= width)
    return;
  const side = across < 0 ? -1 : 1;
  const stride =
    side * Math.min(width - Math.abs(across), dt * (2.5 + speed * 0.56));
  r.x += (stride * vz) / speed;
  r.z -= (stride * vx) / speed;
}

export function makeRoutines() {
  const residents = cast.map(atHome);
  const byName = new Map(residents.map((r) => [r.person.name, r]));
  // Nearby friends watch each other. The player can always interrupt.
  const exchanges = [
    ["Lark", "dance", "Pip", "clap"],
    ["Posy", "dance", "Pearl", "laugh"],
    ["Brioche", "wave", "Mina", "shy"],
    ["Moss", "doze", "Flint", "ponder"],
  ].map(([a, gesture, b, reply]) => ({
    actor: byName.get(a),
    gesture,
    friend: byName.get(b),
    reply,
  }));
  let lastCue,
    lastX,
    lastZ,
    handoff,
    time = 0;
  const farmer = byName.get("Barley");
  return {
    residents,
    greet,
    get time() {
      return time;
    },
    farmer,
    celebrate(player, camera, person = farmer) {
      act(person, "cheer", 2.7);
      // Take a step to the near side so the courier doesn't hide the smile.
      const d = distance(camera, player) || 1;
      const rightX = (camera.z - player.z) / d,
        rightZ = (player.x - camera.x) / d;
      const side =
        (person.x - player.x) * rightX + (person.z - player.z) * rightZ;
      const shift = Math.sign(side || 1) * Math.max(0, 1.62 - Math.abs(side));
      handoff = {
        person,
        x: person.x + rightX * shift,
        z: person.z + rightZ * shift,
        until: person.time + 2.7,
      };
    },
    advance(dt, player, state, cart, focus, camera) {
      if (dt <= 0) return;
      time += dt;
      const vx = (player.x - (lastX ?? player.x)) / dt;
      const vz = (player.z - (lastZ ?? player.z)) / dt;
      lastX = player.x;
      lastZ = player.z;
      const action = state.hit
        ? "swing"
        : state.roll || state.landing > 0.5
          ? "trick"
          : state.wave
            ? "wave"
            : null;
      const cue = action !== lastCue && action;
      lastCue = action;
      const shaftX = cart.x + Math.sin(cart.yaw) * 1.22;
      const shaftZ = cart.z + Math.cos(cart.yaw) * 1.22;
      for (const r of residents) {
        const { person } = r;
        const path =
          r === handoff?.person && r.time < handoff.until ? handoff : r.path;
        const d = distance(player, r);
        react(r, dt, d, cue, cart.held);
        const facing = stroll(r, dt);
        const x = r.x,
          z = r.z;
        const speed = path === handoff ? 2.3 : person.speed;
        const step = Math.min(
          1,
          (dt * speed * 1.45) / (distance(r, path) || 1),
        );
        r.x += (path.x - x) * step;
        r.z += (path.z - z) * step;
        if (d < 6) stepAside(r, player, vx, vz, cart.held, dt);
        if (distance(cart, r) < 4) {
          yieldTo(r, cart.x, cart.z, 1.42, dt);
          yieldTo(r, shaftX, shaftZ, 1.06, dt);
        }
        for (const other of residents)
          if (r !== other && Math.abs(r.x - other.x) < 2)
            yieldTo(r, other.x, other.z, 0.94, dt);
        if (d < 2) yieldTo(r, player.x, player.z, 0.98, dt);
        if (x !== r.x || z !== r.z) clearVillage(r, 0.52);
        const travel = Math.hypot(r.x - x, r.z - z);
        r.phase += (travel * residentStride) / person.scale;
        r.walk = damp(r.walk, clamp(travel / (dt * speed), 0, 1), 15, dt);

        const attentive = r.attention > 0;
        const target =
          r === focus ? camera : attentive && r.partner ? r.partner : player;
        const toward = Math.atan2(target.x - r.x, target.z - r.z);
        r.yaw +=
          turn((attentive ? toward : facing) - r.yaw) * (1 - Math.exp(-9 * dt));
        const tracking =
          attentive || (d < 5.2 && Math.cos(toward - r.yaw) > 0.1);
        const dy =
          ground(r.x, r.z) +
          1.62 * (person.scale - (target.person?.scale ?? 1)) -
          ground(target.x, target.z) -
          (target.y ?? 0);
        r.look = damp(
          r.look,
          tracking ? clamp(turn(toward - r.yaw), -0.65, 0.65) : 0,
          12,
          dt,
        );
        r.tilt = damp(
          r.tilt,
          r === focus
            ? -0.14
            : tracking
              ? clamp(Math.atan2(dy, distance(r, target)), -0.35, 0.35)
              : 0,
          10,
          dt,
        );
        const grade = (ground(r.x, r.z + 0.1) - ground(r.x, r.z - 0.1)) * 5;
        r.incline = grade * Math.cos(r.yaw);
        r.bank = -grade * Math.sin(r.yaw);
      }
      for (const { actor, gesture, friend, reply } of exchanges) {
        if (
          actor.gesture !== gesture ||
          actor.progress < 0.28 ||
          actor.progress > 0.55 ||
          friend.gesture !== "idle" ||
          friend.attention ||
          friend.nearby ||
          distance(actor, friend) > 4.5
        )
          continue;
        act(friend, reply, durations[reply] + 0.25, actor);
      }
    },
  };
}
