import {
  people,
  distance,
  inReach,
  roadDistance,
  gate,
  extent,
  origin,
} from "./map.js";
import { goods, cartSize } from "../goods.js";
const point = (c) => ({ x: c.x, z: c.z, yaw: c.yaw });
export function makeMail(cart, p) {
  let home,
    parked,
    position,
    job,
    action,
    done = 0,
    stamps = 0;
  const valid = (q) =>
    q &&
    Math.abs(q.x - origin) < extent &&
    Math.abs(q.z) < extent &&
    Number.isFinite(q.x) &&
    Number.isFinite(q.z);
  const offer = (sender) => {
    const from = sender.town.id;
    const first = (done + (sender.bulk ? 2 : 0)) % 6;
    let to;
    // Prefer towns still missing their first stamp, then rotate all routes.
    for (let i = 0; i < 6; i++) {
      to = (from + 1 + ((first + i) % 6)) % 7;
      if (stamps === 127 || !(stamps & (1 << to))) break;
    }
    const recipient = people[to * 2 + Number(sender.bulk)];
    const reward =
      (sender.bulk ? 90 : 40) +
      5 * Math.floor(distance(sender, recipient) / 24);
    return { sender, recipient, reward };
  };
  return {
    get home() {
      return home;
    },
    get job() {
      return job;
    },
    get done() {
      return done;
    },
    get stamps() {
      return stamps;
    },
    get load() {
      return job?.sender.bulk
        ? { good: job.sender.good, count: cartSize }
        : null;
    },
    get pace() {
      return roadDistance(p) < 4.2
        ? (cart.held ? 2.15 : 1.82) * (stamps === 127 ? 1.25 : 1)
        : 1.28;
    },
    enter() {
      home = point(cart);
      cart.drop();
      cart.lift = 0;
      cart.place(origin + 7, -2, Math.PI);
      if (parked) cart.restore(parked);
      return position ?? { x: origin, z: 5 };
    },
    leave() {
      parked = point(cart);
      cart.drop();
      cart.lift = 0;
      cart.place(home.x, home.z, home.yaw);
      this.pin = null;
      home = position = action = undefined;
    },
    snapshot() {
      return {
        done,
        stamps,
        source: job ? people.indexOf(job.sender) : -1,
        parked: home ? point(cart) : parked,
        position: home && inReach(p) ? { x: p.x, z: p.z } : undefined,
      };
    },
    restore(s) {
      if (!s) return;
      done = Number.isSafeInteger(s.done) && s.done >= 0 ? s.done : 0;
      stamps = Number.isInteger(s.stamps) ? s.stamps & 127 : 0;
      job =
        Number.isInteger(s.source) && people[s.source]
          ? offer(people[s.source])
          : undefined;
      parked = valid(s.parked) ? s.parked : undefined;
      position = valid(s.position) ? s.position : undefined;
    },
    guide() {
      action = null;
      let target, label, name;
      const close = distance(p, gate) < 2.4;
      if (close && !cart.held) {
        target = gate;
        name = "Beacon Bay";
        label = "Return to the castle";
        action = "leave";
      } else if (job) {
        const { recipient: r, sender: s, reward } = job;
        const fetch = s.bulk && !cart.held;
        target = fetch ? cart : r;
        name = fetch ? "Pick up the cart" : r.town.name + " · " + r.name;
        label =
          goods[s.good].label + " → " + r.town.name + " · " + reward + " 🪙";
        if (!fetch && distance(r, p) < 3.6 && (!s.bulk || cart.lift === 1)) {
          action = "deliver";
          label = "Deliver · +" + reward + " 🪙";
        }
      } else {
        target = people.reduce((a, b) =>
          distance(p, a) < distance(p, b) ? a : b,
        );
        const { recipient: r, reward } = offer(target);
        name = target.town.name + " · " + target.name;
        label =
          (target.bulk ? "🛒 " : "✉ ") +
          goods[target.good].label +
          " → " +
          r.town.name +
          " · " +
          reward +
          " 🪙";
        if (distance(p, target) < 2.8 && !cart.held) action = "take";
      }
      if (this.pin && distance(this.pin, p) < (this.pin.arrival ?? 12))
        this.pin = null;
      if (this.pin && (!action || action === "take")) {
        action = null;
        target = this.pin;
        name = target.name;
        label = "◆ " + Math.round(distance(target, p)) + " m";
      }
      if (p.y) action = null;
      return { target, name, label, near: !!action };
    },
    use() {
      const what = action;
      action = null;
      if (what === "leave") return "leave";
      if (what === "take") {
        const source = people.find((q) => distance(q, p) < 2.8);
        if (!source || job) return;
        this.pin = null;
        job = offer(source);
        if (source.bulk) cart.place(source.x, source.z + 3.15, Math.PI);
      } else if (what === "deliver" && job) {
        const payout = job.reward;
        stamps |= 1 << job.recipient.town.id;
        done++;
        job = undefined;
        cart.drop();
        return payout;
      }
    },
  };
}
