export function direction(x, y, yaw) {
  const m = Math.max(1, Math.hypot(x, y));
  return [
    (x * Math.cos(yaw) + y * Math.sin(yaw)) / m,
    (y * Math.cos(yaw) - x * Math.sin(yaw)) / m,
  ];
}
export function move(p, x, z) {
  const a = p.x + x,
    b = p.z + z,
    k = Math.max(1, Math.hypot(a, b) / 18);
  p.x = a / k;
  p.z = b / k;
}
