import { clearIsland } from "../wild/shore.js";
import { avoidCounters } from "../gear/sites.js";
import { clearRoad } from "../road/map.js";
import { ground, constrainWalls } from "../terrain.js";
import { clearForest } from "../forest/woods.js";
import { clearPeaks } from "../peaks/crags.js";
import { clearSwamp } from "../swamp/marsh.js";
import { clearCaves } from "../caves/cavern.js";
import { clearMouths } from "../caves/portals.js";
import { underground } from "../caves/map.js";
import { clearFarm } from "./farm.js";

// Origins are at the centre of the front wall, +Z faces the street.
// Furniture and round planters instead use their centre. The same lots
// drive scenery, the camera cutaway, saved positions and cart clearance.
function site(kind, x, z, yaw, halfWidth, back, front, variant = 0) {
  return {
    kind,
    x,
    z,
    yaw,
    halfWidth,
    back,
    front,
    variant,
    sin: Math.sin(yaw),
    cos: Math.cos(yaw),
  };
}
const tree = (x, z, v) => site("tree", x, z, 0, 1.15, 1.15, 1.15, v);
const lamp = (x, z, yaw = 0, sign = 0) =>
  site("lamp", x, z, yaw, 0.445, 0.3, 1.02, sign);
const house = (x, z, yaw, v) => site("home", x, z, yaw, 3.13, 5.15, 0.4, v);
const bench = (x, z, yaw) => site("bench", x, z, yaw, 1.3, 0.42, 0.42);
const quarter = Math.PI / 2;

export const sites = [
  site("post", -6.42, -15.9, 0.42, 3.51, 5.36, 0.72),
  site("bakery", 6.42, -15.9, -0.42, 3.55, 5.36, 0.74),
  site("flowers", -10.42, -8.9, 1.22, 1.73, 1.92, 0.09),
  site("produce", 10.42, -8.9, -1.22, 1.73, 1.92, 0.09),
  site("fountain", 0, 13.35, 0, 2.25, 2.25, 2.25),
];

// The three long blocks on each side leave cross streets running all
// the way to both side gates. Break up the rows with small gardens.
for (const side of [-1, 1]) {
  const s = side,
    yaw = -s * quarter,
    east = s > 0;
  sites.push(
    tree(s * 8.83, -4.39, east ? 0 : 1),
    lamp(s * 11.28, -14.44),
    lamp(s * 3.48, -22.15),
    house(s * 6.08, 4.87, yaw, east ? 0 : 3),
    house(s * 7.62, 13.36, yaw, east ? 4 : 1),
    house(s * 5.88, 21.81, yaw, east ? 2 : 5),
    tree(s * 4.08, 9.18, east ? 1 : 0),
    tree(s * 3.99, 17.41, east ? 0 : 1),
    bench(s * 5.68, 13.35, yaw),
    lamp(s * 3.99, 20.82),
    lamp(s * 3.85, 4.31, Math.PI),
    tree(s * 10.89, east ? -23.91 : -25.55, east ? 2 : 0),
    // The way down to the deep roads takes the place on the west side.
    tree(east ? 13.44 : -15.9, -30.67, 0),
    // Two lotus signs point right from Castle Road, then left to the arch.
    lamp(s * 4.46, -30.53, 0, east ? 1 : 0),
    east ? lamp(22.12, -27.55, -quarter, -1) : tree(-19.32, -29.49, 2),
    tree(east ? 22.19 : -19.31, -36.72, 0),
    house(s * 24.92, -30.55, -s * 0.17, east ? 1 : 4),
    tree(s * 31.68, -29.62, 0),
    house(s * 5.46, 30.84, Math.PI, east ? 1 : 4),
    house(s * 14.11, 30.93, Math.PI, east ? 0 : 3),
    house(s * 22.83, 30.68, Math.PI + s * 0.12, east ? 3 : 2),
    tree(s * 29.12, 31.93, east ? 1 : 2),
    tree(s * 19.1, 38.12, east ? 2 : 1),
    tree(s * 5.21, 38.19, 0),
    lamp(s * 3.87, 29.89, Math.PI),
    lamp(s * 36.41, -2.81),
    lamp(s * 36.41, 2.81, Math.PI),
  );
  const rows = [-21.75, -13.31, -4.83, 4.82, 13.31, 21.76];
  rows.forEach((z, i) => {
    const v = east ? i : 5 - i,
      pocket = v === 2 || v === 5;
    if (pocket) {
      sites.push(
        tree(s * 20.23, z - 1.57, v === 2 ? 1 : 2),
        tree(s * 22.13, z + 1.81, 0),
        bench(s * 18.81, z + 1.38, yaw),
      );
    } else {
      sites.push(
        house(
          s * (17.94 + (i % 2) * 0.47),
          z,
          yaw + ((i % 3) - 1) * 0.056,
          [4, 0, 2, 5, 3, 1][v],
        ),
      );
    }
    // Cut two breaks in each outer row for the orchard and wishing well.
    // Their benches, plantings and plinths all fit inside the old lots.
    if (i === 2 || i === 3) {
      if (i === 2) {
        sites.push(
          site(
            east ? "harvest" : "well",
            s * 34.65,
            z - 0.51,
            yaw,
            1.33,
            1.33,
            1.33,
          ),
        );
      } else {
        sites.push(
          tree(s * 35.3, z + 1.3, east ? 2 : 1),
          bench(s * 32.3, z + 0.67, yaw + 0.3 * s),
        );
      }
    } else if (v === 4) {
      sites.push(
        tree(s * 34.95, z - 1.62, 0),
        tree(s * 34.84, z + 1.79, 1),
        bench(s * 32.15, z, yaw),
      );
    } else {
      sites.push(
        house(s * (32.44 + (i % 2) * 0.63), z, yaw, [5, 1, 3, 2, 0, 4][v]),
      );
    }
  });
  for (const z of [-26.3, -9, 9, 26.36])
    sites.push(tree(s * 27.51, z, z < 0 ? 0 : east ? 2 : 1));
  for (const z of [-18.23, 18.42]) sites.push(lamp(s * 25.54, z, yaw));
}

// The main keep is a single batch, with a straight facade and two
// projecting gate towers. Keep this footprint in sync with castle.js.
export const keep = site("keep", 0, -34.45, 0, 14.55, 8, 0.2);
const towers = [-1, 1].map((s) =>
  site("tower", s * 4, -35.1, 0, 2.07, 2.07, 2.07),
);
const obstacles = [...sites, keep, ...towers];
const round = (s) =>
  s.kind === "tree" ||
  s.kind === "well" ||
  s.kind === "harvest" ||
  s.kind === "fountain" ||
  s.kind === "tower";

const across = (site, p) =>
  (p.x - site.x) * site.cos - (p.z - site.z) * site.sin;
const outward = (site, p) =>
  (p.x - site.x) * site.sin + (p.z - site.z) * site.cos;

import { clearFrontier } from "../frontier/map.js";
export function clearVillage(p, radius = 0.4) {
  if (p.x > 5900) return clearIsland(p, radius);
  avoidCounters(p, radius);
  if (
    (p.x > 450 || p.x * p.x + p.z * p.z > 128 ** 2) &&
    clearFrontier(p, radius)
  )
    return;
  if (underground(p)) return clearCaves(p, radius);
  const { x, z } = p;
  clearLand(p, radius);
  if (x * x + z * z > 80 ** 2) clearRoad(p, radius, x, z);
  clearMouths(p, radius);
}
function clearLand(p, radius) {
  constrainWalls(p, radius);
  if (Math.abs(p.z) > 42 && Math.abs(p.z) > Math.abs(p.x)) {
    if (p.z < 0) clearSwamp(p, radius);
    else clearPeaks(p, radius);
    constrainWalls(p, radius);
    return;
  }
  if (Math.abs(p.x) > 42) {
    if (p.x > 0) clearFarm(p, radius);
    else clearForest(p, radius);
    constrainWalls(p, radius);
    return;
  }
  for (const s of obstacles) {
    if (s.kind === "bench" && p.y > 0.85) continue;
    if (
      Math.abs(p.x - s.x) > s.halfWidth + s.back + radius + 1 ||
      Math.abs(p.z - s.z) > s.halfWidth + s.back + radius + 1
    )
      continue;
    const x = across(s, p),
      z = outward(s, p);
    const circle = round(s);
    const r = circle ? s.halfWidth + radius : radius;
    let dx = circle ? x : x - Math.max(-s.halfWidth, Math.min(s.halfWidth, x));
    let dz = circle ? z : z - Math.max(-s.back, Math.min(s.front, z));
    if (dx * dx + dz * dz >= r * r) continue;
    const d = Math.hypot(dx, dz);
    if (d === 0) {
      // A previous checkpoint may now be inside a facade.
      dz =
        s.kind === "bench" && z < 0
          ? -s.back - radius - z
          : s.front + radius - z;
    } else {
      dx *= r / d - 1;
      dz *= r / d - 1;
    }
    p.x += dx * s.cos + dz * s.sin;
    p.z += dz * s.cos - dx * s.sin;
  }
  constrainWalls(p, radius);
}
// Cut away just the foreground prop when the camera orbits behind it.
// Clip the segment from the courier to the camera in the prop's local axes.
export function blocksView(site, p, camera) {
  if (site === keep && towers.some((tower) => blocksView(tower, p, camera)))
    return true;
  if (site.kind === "bench") return false;
  if (round(site)) {
    const dx = camera.x - p.x,
      dz = camera.z - p.z;
    const t = Math.max(
      0,
      Math.min(
        1,
        ((site.x - p.x) * dx + (site.z - p.z) * dz) / (dx * dx + dz * dz || 1),
      ),
    );
    const width =
      site.kind === "tree"
        ? Math.min(2.32, 1.34 + 2.3 * t)
        : site.kind === "tower"
          ? 2.27
          : 1.28;
    return (
      (p.x + dx * t - site.x) ** 2 + (p.z + dz * t - site.z) ** 2 <
      width * width
    );
  }
  const x = across(site, p),
    z = outward(site, p);
  const dx = across(site, camera) - x,
    dz = outward(site, camera) - z;
  let enter = 0,
    exit = 1;
  function clip(start, step, lo, hi) {
    if (Math.abs(step) < 1e-8) return start >= lo && start <= hi;
    const a = (lo - start) / step,
      b = (hi - start) / step;
    enter = Math.max(enter, Math.min(a, b));
    exit = Math.min(exit, Math.max(a, b));
    return enter <= exit;
  }
  const w = site.halfWidth + 0.24;
  if (clip(x, dx, -w, w) && clip(z, dz, -site.back - 0.24, site.front + 0.24))
    return true;
  if (site.kind === "lamp" && site.variant) {
    enter = 0;
    exit = 1;
    return (
      clip(x * site.variant, dx * site.variant, -0.7, 1.66) &&
      clip(z, dz, -0.2, 0.64)
    );
  }
  if (site.kind !== "bakery") return false;
  // The scalloped canopy reaches further than the counter. Include its
  // height so looking at the bread from underneath doesn't hide the shop.
  enter = 0;
  exit = 1;
  const eye = ground(p.x, p.z) + 1.8;
  const floor = ground(site.x, site.z);
  return (
    clip(x, dx, -3.32, 1.34) &&
    clip(z, dz, 0, 1.49) &&
    clip(eye, camera.y - eye, floor + 2.17, floor + 3.43)
  );
}
