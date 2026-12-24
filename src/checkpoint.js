import { clearVillage } from "./village/layout.js";

// The deployed checkpoint reducer accepts a disk of radius 18. Leave the
// central 16 units and all existing town points unchanged. Beyond the
// farthest town corner use the remaining fraction for the new farm.
// Device saves (including the cart) always keep full world coordinates.
function radial(x, z, decode) {
  const r = Math.hypot(x, z);
  if (r <= 16) return { x, z };
  const street = 16 + 33 / 18;
  const mapped = decode
    ? r <= street
      ? 16 + (r - 16) * 18
      : 49 + (r - street) * 156
    : r <= 49
      ? 16 + (r - 16) / 18
      : street + (r - 49) / 156;
  const k = mapped / r;
  return { x: x * k, z: z * k };
}
export const onlinePoint = ({ x, z }) => radial(x, z, false);

export function restorePoint(player, row, online = false) {
  if (
    !row ||
    !Number.isFinite(row.x) ||
    !Number.isFinite(row.z) ||
    Math.hypot(row.x, row.z) > (online ? 18.001 : 75)
  )
    return;
  const p = online ? radial(row.x, row.z, true) : { x: row.x, z: row.z };
  // Former meadow saves and checkpoints taken while jumping over a bench
  // may be in occupied lots. Resolve those before starting the camera.
  clearVillage(p);
  player.x = p.x;
  player.z = p.z;
}
