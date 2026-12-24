import * as T from "three";
import { scene, updateStreet } from "./world.js";
import { makeCourier } from "./courier.js";
import { makeEffects } from "./effects.js";
import { pose } from "./pose.js";
import { direction, makeMotion } from "./motion.js";
import { followCamera } from "./camera.js";
import { save, start } from "./save.js";
import { ground } from "./terrain.js";
import { makeCart } from "./cart.js";
import { makeHandcart } from "./handcart.js";
import { makeTownsfolk } from "./folk/townsfolk.js";
const $ = (q) => document.querySelector(q),
  canvas = $("canvas"),
  dialog = $("dialog"),
  stick = $("#stick");
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
const rig = makeCourier(scene);
const cart = makeCart();
const drawCart = makeHandcart(scene);
const effects = makeEffects(scene, rig.hero);
const camera = new T.PerspectiveCamera(57, 1, 0.07, 125);
function resize() {
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
resize();
addEventListener("resize", resize);
const orbit = followCamera(camera);
// Motion keeps jump height relative to the ground, even on the hill.
const p = new T.Vector3(),
  keys = new Set(),
  pointers = new Map();
const motion = makeMotion(p, cart);
const townsfolk = makeTownsfolk(scene, camera, p, motion, cart);
let lastMode;
function updatePrimary() {
  const mode = motion.primary;
  if (mode === lastMode) return;
  lastMode = mode;
  const button = $("#attack");
  if (mode === "attack") delete button.dataset.mode;
  else button.dataset.mode = mode;
  button.setAttribute(
    "aria-label",
    { attack: "Attack", pickup: "Pick up cart", drop: "Drop cart" }[mode],
  );
  $("#jump").disabled = $("#roll").disabled = mode === "drop";
}
const picker = new T.Raycaster();
function greetIfTouched(e) {
  picker.setFromCamera(
    {
      x: (e.clientX / innerWidth) * 2 - 1,
      y: 1 - (e.clientY / innerHeight) * 2,
    },
    camera,
  );
  if (
    picker
      .intersectObject(rig.hero)
      .some(({ object }) => object.visible && object.parent.visible)
  )
    motion.greet(orbit.yaw);
  else townsfolk.tap(picker);
}
let dx = 0,
  dy = 0;
function reset() {
  keys.clear();
  pointers.clear();
  dx = dy = 0;
  motion.aim(null);
  stick.removeAttribute("style");
  stick.firstElementChild.removeAttribute("style");
  $("#attack").classList.remove("held");
}
function action(type) {
  if (type === "bag") {
    reset();
    save();
    dialog.showModal();
    return;
  }
  motion.action(type === "attack" ? motion.primary : type);
}
$("#close").onclick = () => dialog.close();
$("#bag").onclick = () => action("bag");
window.onpointerdown = (e) => {
  if (dialog.open) return;
  const x = e.clientX,
    y = e.clientY,
    type =
      e.target.closest("button")?.id ||
      (x < innerWidth / 2 ? "move" : "camera");
  if (type === "bag" || [...pointers.values()].some((v) => v.type === type))
    return;
  e.target.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, {
    x,
    y,
    type,
    start: e.timeStamp,
    distance: 0,
    primary: motion.primary,
  });
  if (type === "move")
    Object.assign(stick.style, {
      left: x + "px",
      top: y + "px",
      opacity: 0.85,
    });
  if (type === "attack") $("#attack").classList.add("held");
  if (type === "jump" || type === "roll") action(type);
};
window.onpointermove = (e) => {
  const v = pointers.get(e.pointerId);
  if (!v) return;
  const x = e.clientX - v.x,
    y = e.clientY - v.y;
  v.distance = Math.max(v.distance, Math.hypot(x, y));
  if (v.type === "camera") {
    if (v.distance < 6) return;
    townsfolk.cancel();
    orbit.orbit(x, y);
    v.x = e.clientX;
    v.y = e.clientY;
  }
  if (v.type === "move") {
    if (v.distance < 6) return;
    const r = stick.clientWidth * 0.37;
    [dx, dy] = direction(x / r, y / r, 0);
    stick.firstElementChild.style.transform =
      "translate(" + dx * r + "px," + dy * r + "px)";
  }
  if (v.type === "attack" && v.primary === "attack") {
    motion.aim(Math.hypot(x, y) > 12 ? orbit.yaw + Math.atan2(x, y) : null);
  }
};
window.onpointerup = window.onpointercancel = (e) => {
  const v = pointers.get(e.pointerId);
  if (!v) return;
  pointers.delete(e.pointerId);
  if (
    (v.type === "move" || v.type === "camera") &&
    e.type === "pointerup" &&
    !pointers.size &&
    v.distance < 6 &&
    e.timeStamp - v.start < 450
  )
    greetIfTouched(e);
  if (v.type === "move") {
    dx = dy = 0;
    stick.removeAttribute("style");
    stick.firstElementChild.removeAttribute("style");
  }
  if (v.type === "attack") {
    motion.aim(null);
    $("#attack").classList.remove("held");
    // A drag that started with the sword must never pick up a cart in passing.
    if (e.type === "pointerup") motion.action(v.primary);
  }
};
onkeydown = (e) => {
  if (dialog.open || e.repeat) return;
  keys.add(e.code);
  const type = {
    Space: "jump",
    KeyJ: "attack",
    KeyB: "bag",
    ShiftLeft: "roll",
  }[e.code];
  if (type) {
    e.preventDefault();
    action(type);
  }
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => {
  reset();
  save();
};
document.onvisibilitychange = onblur;
addEventListener("pagehide", save);
start(p, cart).catch(() => ($("#status").textContent = "Playing locally"));
setInterval(save, 2500);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js");
let last = performance.now();
function frame(t) {
  const dt = dialog.open ? 0 : Math.min(0.05, (t - last) / 1000);
  last = t;
  motion.advance(
    dt,
    dx + keys.has("KeyD") - keys.has("KeyA"),
    dy + keys.has("KeyS") - keys.has("KeyW"),
    orbit.yaw,
  );
  updatePrimary();
  const elevation = ground(p.x, p.z);
  rig.hero.position.set(p.x, elevation + p.y, p.z);
  orbit.update(p, dt, elevation, cart.lift);
  townsfolk.update(dt);
  updateStreet(p, camera, motion.state.time);
  const grips = drawCart(
    cart,
    p,
    motion.state.time,
    camera,
    motion.primary === "pickup",
  );
  pose(rig, motion.state, grips);
  effects(motion.state, dt);
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(frame);
