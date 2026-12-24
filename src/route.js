import { clearVillage } from "./village/layout.js";
import { rail } from "./village/farm.js";
import { distance } from "./delivery.js";

// A small walking map uses the very same footprints as the courier. The
// low rail is a jump on foot. The cart gets a wider route around its ends.
const key = (x, z) => x + 512 * z;
// Every destination shares one record of which cells are clear.
const cells = [new Map(), new Map()];
function clear(x, z, cart) {
  const known = cells[+cart],
    id = key(x, z);
  if (!known.has(id)) known.set(id, open(x, z, cart));
  return known.get(id);
}
function open(x, z, cart) {
  const p = { x, z, y: !cart && Math.abs(x - rail.x) < 1 ? 1 : 0 };
  clearVillage(p, cart ? 1.13 : 0.57);
  return x === p.x && z === p.z;
}

export function makeRoute(goal, cart = false) {
  const paths = new Map();
  const queue = [{ x: Math.round(goal.x), z: Math.round(goal.z), next: null }];
  paths.set(key(queue[0].x, queue[0].z), queue[0]);
  const steps = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  for (let i = 0; i < queue.length; i++) {
    const next = queue[i];
    for (const [dx, dz] of steps) {
      const x = next.x + dx,
        z = next.z + dz;
      const id = key(x, z);
      if (paths.has(id)) continue;
      if (!clear(x, z, cart)) {
        paths.set(id, null);
        continue;
      }
      if (dx && dz && (!clear(x, next.z, cart) || !clear(next.x, z, cart)))
        continue;
      const cell = { x, z, next };
      paths.set(id, cell);
      queue.push(cell);
    }
  }

  function straight(p, q) {
    const n = Math.ceil(distance(p, q) * 2);
    for (let j = 2; j < n; j++) {
      if (!open(p.x + ((q.x - p.x) * j) / n, p.z + ((q.z - p.z) * j) / n, cart))
        return false;
    }
    return true;
  }
  // Aim down clear stretches instead of zigzagging between grid centres.
  return (p) => {
    if (straight(p, goal)) return goal;
    const x = Math.round(p.x),
      z = Math.round(p.z);
    let best = paths.get(key(x, z));
    if (!best) {
      for (let dx = -3; dx <= 3; dx++)
        for (let dz = -3; dz <= 3; dz++) {
          const cell = paths.get(key(x + dx, z + dz));
          if (cell && (!best || distance(p, cell) < distance(p, best)))
            best = cell;
        }
    }
    if (!best || distance(p, goal) < 2) return goal;
    for (let i = 0; i < 11 && best.next; i++) {
      const q = best.next;
      if (!straight(p, q)) return best;
      best = q;
    }
    return best.next ? best : goal;
  };
}
