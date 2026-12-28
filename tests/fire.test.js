import { test } from "node:test";
import assert from "node:assert/strict";
import { Scene, Matrix4 } from "three";
import { makeMotion } from "../src/motion.js";
import { makeFire } from "../src/combat/fire.js";
import { staffRadius } from "../src/combat/combat.js";

test("Fire Staff erupts on an empty landing, spreads to its damage radius, then clears", () => {
  for (const fps of [20, 60, 120]) {
    const scene = new Scene(),
      p = { x: 0, z: 0, y: 0 },
      motion = makeMotion(p, null);
    const gear = new Set(),
      fire = makeFire(gear);
    function step() {
      const swing = motion.state.swing;
      motion.advance(1 / fps, 0, 0, 0);
      fire(scene, p, 1 / fps, motion.state, swing);
      return scene.getObjectByName("Fire Staff");
    }
    for (const armed of [false, true]) {
      if (armed) gear.add("staff");
      motion.action("jump");
      for (let i = 0; i < fps * 0.25; i++) assert.equal(step(), undefined);
      motion.action("attack");
      let reach = 0,
        started = false;
      for (let i = 0; i < fps * 1.5; i++) {
        const flames = step();
        if (!flames) continue;
        assert.ok(armed);
        assert.equal(p.y, 0);
        if (!started) assert.equal(motion.state.landing, 1);
        started = true;
        const m = new Matrix4();
        flames.getMatrixAt(0, m);
        reach = Math.max(
          reach,
          Math.hypot(m.elements[12] - p.x, m.elements[14] - p.z),
        );
      }
      assert.equal(reach, armed ? staffRadius : 0);
      assert.equal(step(), undefined);
    }
  }
});
