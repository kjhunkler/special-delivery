import { edge } from "./road/map.js";
import { clearVillage } from "./village/layout.js";
import { surfacePoint } from "./caves/portals.js";
import { bounds as caves, underground } from "./caves/map.js";

// The deployed checkpoint reducer accepts a disk of radius 18. Leave the
// central 16 units and all existing town points unchanged. Beyond the
// farthest town corner use the remaining fraction for the farmland in the
// east, forest in the west, mountains in the south and marsh in the north,
// plus the outer caravan road. Cloud saves made in the first, smaller farm decode
// further along the same bearing. clearVillage() keeps them on open ground.
// Device saves (including the cart) always keep full world coordinates.
// Legacy surface checkpoints all lie inside 109. Compress only the
// final unused unit of the old mapping to cover the new outer road.
const last = 109;
function radial(x, z, decode) {
  const r = Math.hypot(x, z);
  if (r <= 16) return { x, z };
  const street = 16 + 33 / 18,
    outer = (110 - 49) / (18 - street);
  const before = r > last ? last + (r - last) / (edge - last) : r;
  const mapped = decode
    ? r <= street
      ? 16 + (r - 16) * 18
      : 49 + (r - street) * outer
    : r <= 49
      ? 16 + (r - 16) / 18
      : street + (before - 49) / outer;
  const k =
    (decode && mapped > last
      ? last + (mapped - last) * (edge - last)
      : mapped) / r;
  return { x: x * k, z: z * k };
}
export function onlinePoint(p) {
  const { x, z } = surfacePoint(p);
  return radial(x, z, false);
}
const below = (p) =>
  underground(p) && p.x < caves.east && Math.abs(p.z) < caves.south;

export function restorePoint(player, row, online = false) {
  if (
    !row ||
    !Number.isFinite(row.x) ||
    !Number.isFinite(row.z) ||
    (Math.hypot(row.x, row.z) > (online ? 18.001 : edge) &&
      (online || !below(row)))
  )
    return;
  const p = online ? radial(row.x, row.z, true) : { x: row.x, z: row.z };
  // Former meadow saves and checkpoints taken while jumping over a bench
  // may be in occupied lots. Resolve those before starting the camera.
  clearVillage(p);
  player.x = p.x;
  player.z = p.z;
}
