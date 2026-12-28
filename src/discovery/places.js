import { length, onRoad } from "../road/map.js";

import { tents } from "../forest/woods.js";
function flap(i) {
  const { x, z, sin, cos, yaw } = tents[i];
  return [x + 2 * sin, z + 2 * cos, yaw, undefined, "tent"];
}
function group(area, spots) {
  return spots.map(([x, z, yaw = 0, room, landmark]) => ({
    area,
    x,
    z,
    yaw,
    room,
    landmark,
  }));
}

// Keep each set in the same item order as the album. Yaw points the
// front of a discovery toward its approach, in world or room coordinates.
export const places = [
  ...group("town", [
    [-2.7, -1.6, 0.55], // Just left of the market cart
    [18.6, -5.4, -2.4],
    [9.4, -32.5, -0.7],
    [-32.9, 8, 1.4],
    [27.4, 29.9, -2.2],
    [33.7, -3.6, -0.6],
    [6.4, 16.5, -0.35], // Fountain garden
    [-19.6, -25.6, 1.1],
  ]),
  ...group("farm", [
    [48, -7, 0.8],
    [67.9, 21.7, -1.9],
    [96.6, -20.9, -0.55],
    [94.3, 8.7, -0.5],
    [77.8, 8.3, -1.49],
    [63.8, -5.9, 0.8],
    [91.8, 21.6, -2.25],
    [49.8, -25.9, 2.7],
  ]),
  ...group("forest", [
    flap(0),
    flap(1),
    flap(2),
    flap(3),
    flap(4),
    flap(5),
    flap(6),
    flap(8),
  ]),
  ...group("peaks", [
    [25, 81, 0.3],
    [-25, 76.4, -0.8],
    [12.6, 50.7, -0.2],
    [-25.1, 65, -1.6],
    [28, 65.9, -1.4],
    [-3.65, 49.7, 1],
    [0, -1.85, 0, "grotto"],
    [-19.4, 103, 1.5],
  ]),
  ...group("marsh", [
    [-14.7, -91, 1.6],
    [3.9, -94, 0],
    [-3.1, -62.9, 2.4],
    [-22.4, -57.5, 1.1],
    [3, -81, -1.54],
    [-23.2, -72, 2.6],
    [23.6, -54, -1.7],
    [26.8, -77, -1.4],
  ]),
  // Outside the cart tracks, between junctions and ambush bends.
  ...group(
    "road",
    Array.from({ length: 8 }, (_, i) => {
      const offset = i % 2 ? -3 : 3;
      const { x, z, yaw } = onRoad(((i + 0.5) * length) / 8, offset);
      return [x, z, yaw - (Math.sign(offset) * Math.PI) / 2];
    }),
  ),
  ...group("caves", [
    [293.3, -6.65, 0.8],
    [300, -56.5, 0.95],
    [301, 56.2, -2.2],
    [244.7, 2.75, 3],
    [354, -1.7, 0],
    [306.75, 6.65, -2.3],
    [315, -3.8, 0.12],
    [270.7, -12, -1.5],
  ]),
  ...group("royal", [
    [2.9, 0.93, -1.12, "bakery"],
    [2.83, -2.6, -0.7, "stars"],
    [-2.95, 1.7, 1.15, "forge"],
    [-2.9, -2.5, 0.6, "garden"],
    [-10.3, -6.4, 0.3, "castle"],
    [10.2, 6.3, 2.5, "castle"],
    [-10.1, 2.22, 0.7, "castle"],
    [10.37, -2.2, 1.9, "castle"],
  ]),
];
