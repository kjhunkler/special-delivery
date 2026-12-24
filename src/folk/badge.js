import * as T from "three";
import { ground } from "../terrain.js";
import { goodBadge, huntBadge } from "../goods-models.js";

// A picture bubble above anyone with something to collect, or who is
// expecting a parcel. It grows a little with distance to stay readable.
export function makeBadge(scene, crown) {
  const sprite = new T.Sprite(new T.SpriteMaterial({ depthWrite: false }));
  sprite.visible = false;
  scene.add(sprite);
  let shown;
  return (notice, r, d, time) => {
    sprite.visible = !!notice && d < 46;
    if (!sprite.visible) return;
    const key = (notice.good ?? notice.foe + notice.count) + notice.mode;
    if (key !== shown) {
      shown = key;
      sprite.material.map = notice.foe
        ? huntBadge(notice.foe, notice.count, notice.mode)
        : goodBadge(notice.good, notice.mode);
      sprite.material.needsUpdate = true;
    }
    const size =
      (1.02 + 0.032 * Math.max(0, d - 6)) *
      (1 +
        (notice.mode === "want" || notice.mode === "done" ? 0.09 : 0.035) *
          Math.sin(time * 4 + r.x));
    sprite.scale.set(size, size, 1);
    sprite.position.set(
      r.x,
      ground(r.x, r.z) + crown + 0.34 + size / 2 + 0.05 * Math.sin(time * 2.6),
      r.z,
    );
  };
}
