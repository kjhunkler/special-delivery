import { sites } from "./village/layout.js";

const post = sites.find((s) => s.kind === "post");
export function doorstep(distance) {
  return { x: post.x + post.sin * distance, z: post.z + post.cos * distance };
}
export const desk = { x: 0.98, z: -2.15 };
export const exit = { x: 0, z: 4.7 };
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function clearRoom(p) {
  p.x = Math.max(-3.88, Math.min(3.88, p.x));
  p.z = Math.max(-1.35, Math.min(4.23, p.z));
}

// One state represents both the errand and the contents of the
// first satchel slot. A repeated or stale button release can't award twice.
export function makeDelivery() {
  let stage = "waiting";
  function interaction(p, inside, farmer, room = true) {
    if (inside) {
      if (
        room &&
        (stage === "waiting" || stage === "available") &&
        p.z < 0.37 &&
        Math.abs(p.x - 0.4) < 2.35
      )
        return "take";
      if (Math.abs(p.x) < 1.46 && p.z > 3.45) return "exit";
    } else {
      if (stage === "seeds" && distance(p, farmer) < 2.95) return "give";
      const x = p.x - post.x,
        z = p.z - post.z;
      const front = x * post.sin + z * post.cos;
      if (
        front >= 0 &&
        front < 2.55 &&
        Math.abs(x * post.cos - z * post.sin) < 1.32
      )
        return "enter";
    }
    return null;
  }
  return {
    get stage() {
      return stage;
    },
    cancel() {
      if (stage !== "seeds" && stage !== "waiting") return false;
      stage = "available";
      return true;
    },
    restore(value) {
      if (value === "available" || value === "seeds" || value === "delivered")
        stage = value;
    },
    interaction,
    cross(p, inside) {
      if (inside) return p.z >= 4.1 && Math.abs(p.x) < 1.05;
      const x = p.x - post.x,
        z = p.z - post.z;
      return (
        x * post.sin + z * post.cos <= 1.29 &&
        x * post.sin + z * post.cos > 0 &&
        Math.abs(x * post.cos - z * post.sin) < 0.99
      );
    },
    exchange(action, p, inside, farmer) {
      if (interaction(p, inside, farmer) !== action) return false;
      if (action === "take") stage = "seeds";
      else if (action === "give") stage = "delivered";
      else return false;
      return true;
    },
  };
}
