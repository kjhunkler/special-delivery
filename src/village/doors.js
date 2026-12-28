import { sites, keep } from "./layout.js";

// Shared door centres for the street models, interaction and safe returns.
function door(id, name, site, offset = 0) {
  const { x, z, sin, cos, yaw } = site;
  return {
    id,
    name,
    site,
    yaw,
    sin,
    cos,
    x: x + offset * cos,
    z: z - offset * sin,
  };
}
const lot = (x, z) =>
  sites.find((s) => s.kind === "home" && s.x === x && s.z === z);
export const doors = [
  door("castle", "Royal castle", keep),
  door(
    "bakery",
    "Bakery",
    sites.find((s) => s.kind === "bakery"),
    1.98,
  ),
  door("stars", "Star tower", lot(-17.94, -4.83)),
  door("forge", "Copper's forge", lot(-17.94, 13.31)),
  door("garden", "Glass garden", lot(18.41, 4.82)),
];
export function doorAt(p, crossing = false) {
  // At the lip of the plunge pool, face through the falling water.
  if (
    Math.abs(p.z - 69.1) < 1.15 &&
    p.x > (crossing ? 29.76 : 28.6) &&
    p.x < 32.5
  )
    return {
      id: "grotto",
      name: "Echo Grotto",
      x: 30.4,
      z: 69.1,
      sin: -1,
      cos: 0,
      yaw: -Math.PI / 2,
    };
  return doors.find((d) => {
    const dx = p.x - d.x,
      dz = p.z - d.z,
      forward = dx * d.sin + dz * d.cos;
    return (
      forward > 0 &&
      forward < (crossing ? 1.27 : 2.5) &&
      Math.abs(dx * d.cos - dz * d.sin) < (crossing ? 0.84 : 1.22)
    );
  });
}
export function streetStep(d) {
  return { x: d.x + 2.82 * d.sin, z: d.z + 2.82 * d.cos };
}
