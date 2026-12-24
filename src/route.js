import { clearVillage } from "./village/layout.js";
import { rail } from "./village/farm.js";
import { distance } from "./delivery.js";
import { bounds as acres } from "./village/acres.js";
import { bounds as forest } from "./forest/trails.js";
import { bounds as peaks } from "./peaks/trails.js";
import { bounds as marsh } from "./swamp/trails.js";
import { bounds as caves, underground } from "./caves/map.js";

// One cell per world unit plus a closed border. Each destination keeps
// just one byte per cell pointing back towards it. Both the search queue
// and the two clearance maps are shared across all cached destinations.
// The deep roads have a small map of their own.
function map({ west, east, north, south }) {
  const left = west - 1,
    top = north - 1,
    width = east - left + 2,
    size = width * (south - top + 2);
  return {
    left,
    top,
    width,
    size,
    cells: [new Int8Array(size), new Int8Array(size)],
    steps: [1, -1, width, -width, width + 1, 1 - width, width - 1, -width - 1],
  };
}
const land = map({
  west: forest.west,
  east: acres.east,
  north: marsh.north,
  south: peaks.south,
});
const deep = map(caves);
const queue = new Uint32Array(Math.max(land.size, deep.size));
const end = 9;
const sample = { x: 0, y: 0, z: 0 };
function open(x, z, cart) {
  sample.x = x;
  sample.z = z;
  sample.y = !cart && Math.abs(x - rail.x) < 1 ? 1 : 0;
  clearVillage(sample, cart ? 1.13 : 0.57);
  return x === sample.x && z === sample.z;
}
function flood(goal, cart, { left, top, width, size, cells, steps }) {
  const known = cells[+cart],
    direction = new Uint8Array(size);
  queue[0] = (Math.round(goal.z) - top) * width + Math.round(goal.x) - left;
  direction[queue[0]] = end;
  let count = 1;
  for (let head = 0; head < count; head++) {
    const from = queue[head];
    for (let i = 0; i < steps.length; i++) {
      const id = from + steps[i];
      if (direction[id] || known[id] === -1) continue;
      // Orthogonal neighbours are visited first, so both sides of each
      // diagonal are known. Never take a shortcut through a corner.
      if (
        i >= 4 &&
        (!direction[from + steps[(i - 4) >> 1]] ||
          !direction[from + steps[2 + (i & 1)]])
      )
        continue;
      if (!known[id]) {
        known[id] = open(
          left + (id % width),
          top + Math.floor(id / width),
          cart,
        )
          ? 1
          : -1;
        if (known[id] === -1) continue;
      }
      direction[id] = i + 1;
      queue[count++] = id;
    }
  }
  return direction;
}

export function makeRoute(goal, cart = false) {
  const grid = underground(goal) ? deep : land;
  const { left, top, width, steps } = grid;
  const key = (x, z) => (z - top) * width + (x - left);
  let direction, lastX, lastZ, lastAim;
  function straight(p, x, z) {
    const dx = x - p.x,
      dz = z - p.z;
    const n = Math.ceil(Math.hypot(dx, dz) * 2);
    for (let j = 2; j < n; j++) {
      if (!open(p.x + (dx * j) / n, p.z + (dz * j) / n, cart)) return false;
    }
    return true;
  }
  function find(p) {
    if (distance(p, goal) < 2 || straight(p, goal.x, goal.z)) return goal;
    direction ??= flood(goal, cart, grid);
    const x = Math.round(p.x),
      z = Math.round(p.z);
    let best = key(x, z);
    if (!direction[best]) {
      let nearest = Infinity;
      for (let dx = -3; dx <= 3; dx++)
        for (let dz = -3; dz <= 3; dz++) {
          const id = key(x + dx, z + dz);
          if (!direction[id]) continue;
          const d = (p.x - x - dx) ** 2 + (p.z - z - dz) ** 2;
          if (d < nearest) {
            best = id;
            nearest = d;
          }
        }
      if (nearest === Infinity) return goal;
    }
    for (let i = 0; i < 11 && direction[best] !== end; i++) {
      const id = best - steps[direction[best] - 1];
      if (!straight(p, left + (id % width), top + Math.floor(id / width)))
        break;
      best = id;
    }
    return direction[best] === end
      ? goal
      : { x: left + (best % width), z: top + Math.floor(best / width) };
  }
  return (p) => {
    if (p.x !== lastX || p.z !== lastZ) {
      lastX = p.x;
      lastZ = p.z;
      lastAim = find(p);
    }
    return lastAim;
  };
}
