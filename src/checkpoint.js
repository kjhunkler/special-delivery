import { clearVillage } from "./village/layout.js";

// The deployed checkpoint reducer accepts a disk of radius 18. Leave the
// central 16 units unchanged and fit the outer streets into the last two.
// Device saves (including the cart) always keep full world coordinates.
function radial(x, z, scale) {
  const r = Math.hypot(x, z);
  if (r <= 16) return { x, z };
  const k = (16 + (r - 16) * scale) / r;
  return { x: x * k, z: z * k };
}
export const onlinePoint = ({ x, z }) => radial(x, z, 1 / 18);

export function restorePoint(player, row, online = false) {
  if (
    !row ||
    !Number.isFinite(row.x) ||
    !Number.isFinite(row.z) ||
    Math.hypot(row.x, row.z) > (online ? 18.001 : 49)
  )
    return;
  const p = online ? radial(row.x, row.z, 18) : { x: row.x, z: row.z };
  // Former meadow saves and checkpoints taken while jumping over a bench
  // may be in occupied lots. Resolve those before starting the camera.
  clearVillage(p);
  player.x = p.x;
  player.z = p.z;
}
