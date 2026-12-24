import { MathUtils } from "three";

// The castle stands on a rise at the north end of town. The market,
// homes, fountain and perimeter streets have level foundations.
export function ground(x, z) {
  if (z >= -21 || Math.abs(x) >= 23) return 0;
  const { smoothstep } = MathUtils;
  const start = 21 + 4.25 * smoothstep(Math.abs(x), 12.6, 17);
  return (
    2.35 *
    smoothstep(-z, start, 31) *
    (1 - smoothstep(Math.abs(x), 15, 23)) *
    (1 - smoothstep(-z, 38, 42))
  );
}

export function constrainWalls(p, radius = 0.4) {
  const edge = 42 - radius;
  p.x = MathUtils.clamp(p.x, -edge, edge);
  p.z = MathUtils.clamp(p.z, -edge, edge);
  // A unit of clearance along the 45-degree faces is sqrt(2) in x+z.
  const extra = Math.abs(p.x) + Math.abs(p.z) - 66 + Math.SQRT2 * radius;
  if (extra > 0) {
    p.x -= (Math.sign(p.x) * extra) / 2;
    p.z -= (Math.sign(p.z) * extra) / 2;
  }
}
