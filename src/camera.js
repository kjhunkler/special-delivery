import { MathUtils } from "three";

export const views = {
  outdoor: {
    distance: 7.85,
    portrait: 8.55,
    height: 1.56,
    focus: 2.34,
    pitch: 0.247,
  },
  indoor: {
    distance: 5.05,
    portrait: 5.5,
    height: 1.43,
    focus: 1.87,
    pitch: 0.15,
  },
};

export function followCamera(camera, view = views.outdoor, heading = 0) {
  let pitch = view.pitch,
    yaw = heading,
    targetYaw = heading,
    targetPitch = pitch;
  let x,
    z,
    rise = 0,
    distance = view.distance;
  return {
    orbit(dx, dy) {
      targetYaw -= dx * 0.008;
      targetPitch = MathUtils.clamp(targetPitch + dy * 0.005, 0.07, 0.96);
    },
    get yaw() {
      return yaw;
    },
    face(p, goal) {
      const delta = Math.atan2(p.x - goal.x, p.z - goal.z) - yaw;
      targetYaw = yaw + Math.atan2(Math.sin(delta), Math.cos(delta));
      targetPitch = view.pitch;
    },
    update(p, dt, elevation = 0, pull = 0) {
      const follow = (a, b, rate) => MathUtils.damp(a, b, rate, dt);
      // Snap on restore, never pan from the centre to a distant checkpoint.
      if (x === undefined || Math.hypot(x - p.x, z - p.z) > 2) {
        x = p.x;
        z = p.z;
        rise = elevation;
        distance = camera.aspect < 1 ? view.portrait : view.distance;
      }
      x = follow(x, p.x, 17);
      z = follow(z, p.z, 17);
      rise = follow(rise, elevation + p.y * 0.36, 8);
      pitch = follow(pitch, targetPitch + 0.093 * pull, 13);
      yaw = follow(yaw, targetYaw, 23);
      distance = follow(
        distance,
        (camera.aspect < 1 ? view.portrait : view.distance) + 0.83 * pull,
        9,
      );
      const d = distance * Math.cos(pitch);
      camera.position.set(
        x + d * Math.sin(yaw),
        view.height + distance * Math.sin(pitch) + rise,
        z + d * Math.cos(yaw),
      );
      camera.lookAt(x, view.focus + rise - 0.37 * pull, z);
    },
  };
}
