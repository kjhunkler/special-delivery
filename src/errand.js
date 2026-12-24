import * as T from "three";
import { bake, box, form, group, rock } from "./model.js";
import { ground } from "./terrain.js";
import { desk, exit, doorstep, distance } from "./delivery.js";
import { makeRoute } from "./route.js";
import { rail } from "./village/farm.js";
import { makeResident } from "./folk/resident.js";
import { cast } from "./folk/cast.js";
import { atHome } from "./folk/routines.js";
import { poseResident, durations } from "./folk/gestures.js";

const { smoothstep } = T.MathUtils;
const porch = doorstep(2);
const market = { x: 2, z: 0 },
  gate = { x: 43, z: 0 };

// The same pouch flies off the counter, rides on the satchel, and passes
// to the farmer. The satchel inventory is driven by the saved stage.
function pouch(parent) {
  const bag = group(parent);
  form(
    bag,
    0xffc560,
    [
      [0, 0],
      [0.025, 0.23, 0.17],
      [0.18, 0.31, 0.23],
      [0.32, 0.27, 0.2],
      [0.47, 0.14, 0.13],
      [0.61, 0.21, 0.17],
      [0.62, 0],
    ],
    12,
  );
  form(
    bag,
    0xb33422,
    [
      [0.427, 0.19, 0.16],
      [0.49, 0.17, 0.146],
    ],
    12,
  );
  for (const s of [-1, 1]) {
    rock(bag, 0xe7412a, s * 0.082, 0.46, 0.157, 0.091, 0.055, 0.048);
    rock(
      bag,
      s > 0 ? 0x46903c : 0x76b937,
      s * 0.082,
      0.244 + s * 0.027,
      0.226,
      0.109,
      0.06,
      0.034,
    ).rotation.z = 0.58 * s;
  }
  box(bag, 0x276442, 0, 0.165, 0.242, 0.034, 0.148, 0.022);
  bake(bag);
  return bag;
}

function clerk(room) {
  const state = atHome(cast.find((c) => c.role === "post"));
  const rig = makeResident(room.scene, state.person);
  rig.hero.position.set(-1.32, 0, -3.08);
  rig.hero.rotation.y = 0.24;
  return (p, time, taking) => {
    rig.hero.visible = room.counter.visible;
    if (!rig.hero.visible) return;
    state.time = time;
    state.look = 0.65 * Math.atan2(p.x + 1.32, p.z + 3.08) - 0.24;
    state.gesture = taking ? "cheer" : time % 12 < 5 ? "wave" : "ponder";
    const elapsed = taking
      ? time - taking
      : time % 12 < 5
        ? time % 12
        : (time % 12) - 5;
    state.progress = Math.min(1, elapsed / durations[state.gesture]);
    poseResident(rig, state);
  };
}

function footprints(parent) {
  const mark = new T.Group();
  for (const [y, c, r] of [
    [0, 0xad5923, 1.18],
    [0.014, 0xffdf63, 1],
  ]) {
    rock(mark, c, 0, y, 0.085, 0.127 * r, 0.017, 0.151 * r);
    rock(mark, c, 0, y, -0.124, 0.095 * r, 0.017, 0.074 * r);
  }
  const model = bake(mark);
  const prints = new T.InstancedMesh(
    model.geometry,
    new T.MeshBasicMaterial({ vertexColors: true }),
    8,
  );
  prints.frustumCulled = false;
  parent.add(prints);
  const foot = new T.Object3D();
  return (scene, p, waypoint, t) => {
    if (prints.parent !== scene) scene.add(prints);
    prints.count = 0;
    if (!waypoint) return;
    const d = distance(p, waypoint);
    const yaw = Math.atan2(waypoint.x - p.x, waypoint.z - p.z);
    for (let i = 0; i < 8; i++) {
      const ahead = 1.05 + i * 0.86;
      if (ahead > d - 0.24) break;
      const side = (i % 2 ? 1 : -1) * 0.137;
      const x = p.x + Math.sin(yaw) * ahead + Math.cos(yaw) * side;
      const z = p.z + Math.cos(yaw) * ahead - Math.sin(yaw) * side;
      foot.position.set(x, ground(x, z) + 0.085, z);
      foot.rotation.set(0, yaw + side * 0.78, 0);
      foot.scale.setScalar(0.86 + 0.25 * Math.sin(i - 4 * t));
      foot.updateMatrix();
      prints.setMatrixAt(prints.count++, foot.matrix);
    }
    prints.instanceMatrix.needsUpdate = true;
  };
}

function confetti(scene) {
  const bits = new T.InstancedMesh(
    new T.BoxGeometry(0.088, 0.155, 0.026),
    new T.MeshBasicMaterial(),
    44,
  );
  const dummy = new T.Object3D();
  for (let i = 0; i < bits.count; i++)
    bits.setColorAt(
      i,
      new T.Color([0xf35449, 0xffcd28, 0x35bbba, 0xfff9cb][i % 4]),
    );
  scene.add(bits);
  bits.frustumCulled = false;
  return (farmer, t) => {
    bits.visible = t > 0 && t < 2.3;
    if (!bits.visible) return;
    bits.position.set(farmer.x, 0, farmer.z);
    for (let i = 0; i < bits.count; i++) {
      const a = i * 2.4,
        r = (0.85 + 0.33 * Math.sin(i)) * (1 + t);
      dummy.position.set(
        Math.sin(a) * r,
        1.5 + (4.5 + Math.cos(i)) * t - 3.6 * t * t,
        Math.cos(a) * r,
      );
      dummy.rotation.set(t * 6, a + t * 2, t * 5);
      dummy.updateMatrix();
      bits.setMatrixAt(i, dummy.matrix);
    }
    bits.instanceMatrix.needsUpdate = true;
  };
}

export function makeErrand(scene, room, rig, quest, farmer) {
  const garden = farmer.path;
  const bag = pouch(room.scene),
    quill = clerk(room),
    prints = footprints(scene),
    celebrate = confetti(scene);
  const marker = document.querySelector("#guide"),
    item = document.querySelector("#item");
  const point = new T.Vector3(),
    end = new T.Vector3();
  const routes = new Map();
  let time = 0,
    took,
    gave,
    icon,
    lastStage,
    next;

  function showMarker(name, goal, y, camera, p) {
    marker.hidden = !name;
    if (!name) return;
    if (name !== icon) {
      marker.querySelector("use").setAttribute("href", "#" + name);
      marker.classList.toggle("prize", name === "delivered");
      icon = name;
    }
    point.set(goal.x, y ?? 3, goal.z).applyMatrix4(camera.matrixWorldInverse);
    const behind = point.z >= -0.1;
    if (behind) point.z = -0.1;
    point.applyMatrix4(camera.projectionMatrix);
    const w = innerWidth / 2,
      h = innerHeight / 2;
    let x = point.x * w,
      v = -point.y * h,
      angle = 0;
    const dir = end
      .set(goal.x - p.x, 0, goal.z - p.z)
      .transformDirection(camera.matrixWorldInverse);
    // In a cutaway room the exit can be between the player and the camera.
    // Point back at the bottom edge rather than pinning it on the far wall.
    if (
      behind ||
      dir.z > 0.28 ||
      Math.abs(x) > w - 52 ||
      Math.abs(v) > h - 60
    ) {
      x = dir.x;
      v = dir.z;
      const k = Math.min(
        (w - 52) / (Math.abs(x) || 0.001),
        (h - 62) / (Math.abs(v) || 0.001),
      );
      angle = Math.atan2(-x, v);
      x *= k;
      v *= k;
    }
    if (name === "delivered") {
      x = 0;
      v = -h * 0.57;
    }
    if (v > h * 0.3 && Math.abs(x) > w * 0.45) v = h * 0.27;
    if (x < 128 - w && v < 100 - h) v = 100 - h;
    marker.style.setProperty("--turn", angle + "rad");
    marker.style.transform =
      "translate(-50%,-50%) translate(" +
      (w + x) +
      "px," +
      (h + v + Math.sin(time * 4) * 4) +
      "px) scale(" +
      (name === "delivered" ? 1.55 : 1) +
      ")";
  }

  function animateBag(inside, p) {
    const carrying = quest.stage === "seeds";
    const elapsed = time - (carrying ? took : gave);
    const flying = elapsed >= 0 && elapsed < 0.72;
    const parent = inside ? room.scene : scene;
    bag.visible = false;
    if (inside && quest.stage === "waiting" && room.counter.visible) {
      bag.visible = true;
      bag.position.set(desk.x, 1.04 + 0.04 * Math.sin(time * 4), desk.z);
      bag.rotation.y = -0.23;
    } else if (flying && inside === carrying) {
      if (parent !== bag.parent) parent.add(bag);
      bag.visible = true;
      const t = smoothstep(elapsed, 0, 0.72);
      const from = carrying ? desk : p,
        to = carrying ? p : farmer;
      bag.position.set(from.x, 1.12, from.z).lerp(end.set(to.x, 1.2, to.z), t);
      bag.position.y += 1.24 * Math.sin(Math.PI * t);
      bag.scale.setScalar(1 - 0.4 * t);
      bag.rotation.y = t * Math.PI * 2;
    } else if (carrying) {
      if (bag.parent !== rig.bag) rig.bag.add(bag);
      bag.visible = true;
      bag.position.set(-0.2, 0.015, -0.196);
      bag.scale.setScalar(0.55);
      bag.rotation.y = Math.PI;
    }
  }

  function update(dt, inside, p, camera, cart) {
    time += dt;
    if (inside) quill(p, time, time - took < 2.4 ? took : null);
    animateBag(inside, p);
    celebrate(farmer, time - gave);
    const stage = quest.stage;
    if (lastStage !== stage) {
      item
        .querySelector("use")
        .setAttribute("href", stage === "waiting" ? "" : "#" + stage);
      item.setAttribute(
        "aria-label",
        { waiting: "Empty", seeds: "Seed pouch", delivered: "Delivery medal" }[
          stage
        ],
      );
      lastStage = stage;
    }
    const approaching = stage === "seeds" ? p.x < rail.x : p.x > rail.x;
    const jump =
      approaching &&
      !inside &&
      !cart.held &&
      Math.abs(p.x - rail.x) < 2.6 &&
      Math.abs(p.z) < 3.4;
    document.querySelector("#jump").classList.toggle("prompt", jump);
    let goal, name, height;
    if (inside) {
      const waiting = stage === "waiting";
      goal = waiting ? desk : exit;
      name = waiting ? "seeds" : "exit";
      height = waiting ? 2.36 : 2.68;
    } else if (stage === "waiting") {
      goal = porch;
      name = "letter";
      height = 3.42;
    } else if (stage === "seeds") {
      goal = p.x < 4 && Math.abs(p.z) > 2 ? market : p.x < 41 ? gate : garden;
      name = jump ? "leap" : "farmer";
      height = 3.8;
    }
    next = goal;
    if (goal && !inside) {
      const id = goal.x + ":" + cart.held;
      if (!routes.has(id)) routes.set(id, makeRoute(goal, cart.held));
      next = routes.get(id)(p);
      if (goal === garden && distance(p, garden) < 6) next = farmer;
    }
    const prize = time - gave < 2.7;
    const hide = camera.zoom > 1.05 || time - took < 0.78;
    prints(inside ? room.scene : scene, p, hide ? null : next, time);
    // Point at the next visible corner when a building blocks the destination.
    const pin = prize || next === garden ? farmer : next;
    showMarker(
      hide ? null : prize ? "delivered" : name,
      name === "leap" ? rail : pin,
      name === "leap" ? 3.26 : height,
      camera,
      p,
    );
  }
  return {
    update,
    exchanged(action) {
      if (action === "take") took = time;
      else gave = time;
    },
    touched(e) {
      if (marker.hidden) return false;
      const r = marker.getBoundingClientRect();
      return (
        e.clientX >= r.left - 6 &&
        e.clientX <= r.right + 6 &&
        e.clientY >= r.top - 6 &&
        e.clientY <= r.bottom + 6
      );
    },
    get next() {
      return next;
    },
    get action() {
      return { letter: "enter", seeds: "take", exit: "exit", farmer: "give" }[
        icon
      ];
    },
  };
}
