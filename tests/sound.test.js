import test from "node:test";
import assert from "node:assert/strict";
import { makeSound, soundNames } from "../src/sound.js";

const kinds = "chicken cow sheep pig horse duck dog cat pigeon".split(" ");
const foes =
  "slinger scrapper guard bomber brute roller hurler crystal colossus".split(
    " ",
  );
const moods = "idle alert attack hurt stunned fall".split(" ");
const idle = { phase: 0, speed: 0, rise: 0, landing: 0, roll: 0, hit: 0 };

function fakeAudio(state = "running") {
  const log = { sources: [], contexts: [], nodes: new Set() };
  const valid = (v, t) => {
    assert.ok(Number.isFinite(v), "value " + v);
    assert.ok(Number.isFinite(t) && t >= 0, "time " + t);
  };
  class Param {
    #value = 0;
    get value() {
      return this.#value;
    }
    set value(v) {
      valid(v, 0);
      this.#value = v;
    }
    setValueAtTime(v, t) {
      valid(v, t);
    }
    linearRampToValueAtTime(v, t) {
      valid(v, t);
    }
    exponentialRampToValueAtTime(v, t) {
      valid(v, t);
      assert.ok(v > 0);
    }
    setTargetAtTime(v, t, constant) {
      valid(v, t);
      assert.ok(constant > 0);
      this.target = v;
    }
  }
  class Node {
    constructor(...params) {
      for (const name of params) this[name] = new Param();
    }
    connect(target) {
      assert.ok(target);
      (this.targets ??= []).push(target);
      log.nodes.add(this);
    }
    disconnect() {
      log.nodes.delete(this);
    }
    start(t, offset = 0) {
      valid(offset, t);
      this.started = t;
      log.sources.push(this);
    }
    stop(t) {
      valid(0, t);
      assert.ok(t > this.started);
      this.stopped = t;
    }
  }
  class Context {
    state = state;
    currentTime = 1;
    sampleRate = 100;
    destination = new Node();
    constructor() {
      log.contexts.push(this);
    }
    async resume() {
      this.state = "running";
    }
    createGain() {
      const node = new Node("gain");
      log.gains = [...(log.gains ?? []), node];
      return node;
    }
    createOscillator() {
      return new Node("frequency");
    }
    createBufferSource() {
      return new Node();
    }
    createBiquadFilter() {
      return new Node("frequency", "Q");
    }
    createDelay() {
      const node = new Node("delayTime");
      log.delays = [...(log.delays ?? []), node];
      return node;
    }
    createStereoPanner() {
      return new Node("pan");
    }
    createDynamicsCompressor() {
      return new Node("threshold", "knee", "ratio", "attack", "release");
    }
    createBuffer(channels, length) {
      return { getChannelData: () => new Float32Array(length) };
    }
  }
  // The ambience and charge loops never stop.
  log.played = () => log.sources.filter((s) => s.stopped).length;
  log.finish = () => {
    for (const s of log.sources) if (s.stopped) s.onended?.();
  };
  return { Context, log };
}
function memory(entries = {}) {
  return {
    entries,
    getItem: (k) => entries[k] ?? null,
    setItem: (k, v) => (entries[k] = v),
  };
}
function setup(state) {
  const { Context, log } = fakeAudio(state);
  const sound = makeSound({ Context, storage: memory() });
  sound.unlock();
  return { sound, log };
}

test("sound is a silent no-op without a context or before unlock", () => {
  const { Context, log } = fakeAudio();
  const blocked = {
    getItem() {
      throw new Error("blocked");
    },
    setItem() {
      throw new Error("blocked");
    },
  };
  class Broken {
    constructor() {
      throw new Error("no hardware");
    }
  }
  for (const [context, unlock] of [
    [null, true],
    [Broken, true],
    [Context, false],
  ]) {
    const sound = makeSound({ Context: context, storage: blocked });
    if (unlock) sound.unlock();
    for (const name of soundNames) sound.play(name);
    for (const kind of kinds) sound.animal(kind);
    sound.goblin("brute", "attack");
    sound.update(0.02, { state: { ...idle }, charge: 1, danger: 1 });
    sound.pause();
    sound.resume();
    sound.muted = true;
    assert.equal(sound.muted, true);
  }
  assert.equal(log.contexts.length, 0);
});

test("every sound schedules valid values and cleans up", () => {
  const { sound, log } = setup();
  const resting = log.nodes.size;
  const calls = [
    ...soundNames.map((n) => () => sound.play(n, { pan: 0.4, distance: 3 })),
    ...kinds.map((k) => () => sound.animal(k, 3)),
    ...foes.flatMap((k) => moods.map((m) => () => sound.goblin(k, m, 3, -0.5))),
    () => sound.play("greet", { pitch: NaN, pan: NaN, distance: NaN }),
  ];
  for (const call of calls) {
    const before = log.played();
    call();
    assert.ok(log.played() > before);
    log.finish();
    assert.equal(log.nodes.size, resting);
  }
  const before = log.played();
  sound.play("tap", { distance: 21 });
  sound.play("toString");
  sound.animal("cow", 21);
  sound.goblin("brute", "attack", 21);
  sound.goblin("dragon", "attack");
  sound.goblin("brute", "toString");
  assert.equal(log.played(), before);
});

test("the courier is heard once per step, jump, landing, roll and swing", () => {
  const { sound, log } = setup();
  const state = { ...idle, phase: 3 };
  const advance = (change, dt = 0.001) => {
    log.finish();
    const before = log.played();
    Object.assign(state, change);
    sound.update(dt, { state, x: 0, z: 0 });
    return log.played() > before;
  };
  assert.equal(advance({}), false);
  assert.equal(advance({ phase: 3.2 }), true);
  assert.equal(advance({ phase: 3.5 }), false);
  assert.equal(advance({ phase: 6.3 }, 0), false);
  assert.equal(advance({ phase: 6.3 }), true);
  assert.equal(advance({ rise: 0.9 }), true);
  assert.equal(advance({ rise: 0.4 }), false);
  assert.equal(advance({ rise: 0, landing: 1 }), true);
  assert.equal(advance({ landing: 0.8 }), false);
  assert.equal(advance({ landing: 0, roll: 0.1 }), true);
  assert.equal(advance({ roll: 0.5 }), false);
  assert.equal(advance({ roll: 0, hit: 0.2 }), true);
  assert.equal(advance({ hit: 0.9 }), false);
  assert.equal(advance({ hit: 0.05 }), true);
  // Going through a door swaps the motion state without a stray footstep.
  const before = log.played();
  sound.update(0.001, { state: { ...idle, phase: 40 }, inside: true });
  assert.equal(log.played(), before);
});

test("cart wheels and ambience follow the place and stop on pause", () => {
  const { sound, log } = setup();
  const levels = () =>
    log.sources
      .filter((s) => !s.stopped)
      .slice(0, 4)
      .map((_, i) => log.gains[2 + i].gain.target ?? 0);
  const state = { ...idle };
  sound.update(0.01, { state, x: 0, z: 13, hauling: true, cartSpeed: -3 });
  let [wheels, water, breeze] = levels();
  const townBreeze = breeze;
  assert.ok(wheels > 0 && water > 0);
  sound.update(0.01, { state, x: 60, z: 0, hauling: true, cartSpeed: 0 });
  [wheels, water, breeze] = levels();
  assert.ok(wheels === 0 && water === 0 && breeze > townBreeze);
  sound.update(0.01, { state, x: -60, z: 0 });
  const forest = levels();
  assert.ok(forest[1] === 0 && forest[2] > townBreeze && forest[3] > 0);
  sound.pause();
  assert.deepEqual(levels(), [0, 0, 0, 0]);
  sound.resume();
  sound.update(0.01, { state, x: 60, z: 0 });
  assert.ok(levels()[2] > 0);
  sound.update(0.01, { state, x: 60, z: 0, inside: true });
  assert.deepEqual(levels(), [0, 0, 0, 0]);
});

test("quests and golems have sounds of their own", () => {
  for (const name of "descend ascend road-on road-off growl-pack roll hit-stone crack crumble crash quest-accept quest-tick quest-done quest-cancel quest-reward".split(
    " ",
  ))
    assert.ok(soundNames.includes(name), name);
});

test("mountain wind and calls replace those of the other regions", () => {
  const { sound, log } = setup();
  const state = { ...idle };
  const levels = (x, z, extra) => {
    sound.update(0.01, { state, x, z, ...extra });
    return [0, 1, 2, 3, 4].map((i) => log.gains[2 + i].gain.target ?? 0);
  };
  const town = levels(0, 13),
    edge = levels(0, 45),
    high = levels(0, 70);
  assert.equal(town[4], 0);
  assert.ok(edge[4] > 0 && edge[4] < high[4]);
  assert.ok(high[1] > 0 && high[1] < town[1]);
  // Beyond the forest or farm, far enough south is still only mountain.
  assert.deepEqual(levels(-60, 70), high);
  assert.deepEqual(levels(60, 70), high);
  assert.equal(levels(-60, 0)[4], 0);
  assert.ok(levels(0, 70)[4] > 0);
  assert.deepEqual(levels(0, 70, { inside: true }), [0, 0, 0, 0, 0]);
  const before = log.played();
  for (let i = 0; i < 60; i++) {
    sound.update(0.5, { state, z: 70 });
    log.finish();
  }
  assert.ok(log.played() > before);
  const steps = log.played();
  state.phase = 4;
  sound.update(0.0001, { state, z: 70 });
  assert.equal(log.played() - steps, 4);
});

test("mute persists, silences the master and blocks new voices", () => {
  const { Context, log } = fakeAudio();
  const storage = memory();
  const sound = makeSound({ Context, storage });
  assert.equal(sound.muted, false);
  sound.unlock();
  sound.muted = true;
  assert.equal(log.gains[1].gain.target, 0);
  sound.play("coin");
  sound.animal("cow");
  assert.equal(log.played(), 0);
  assert.equal(storage.entries["delivery.muted"], "true");
  assert.equal(makeSound({ Context, storage }).muted, true);
  sound.muted = false;
  sound.play("coin");
  assert.ok(log.played() > 0);
  assert.equal(makeSound({ Context, storage }).muted, false);
});

test("no more than twenty voices sound at once", () => {
  const { sound, log } = setup();
  for (let i = 0; i < 50; i++) sound.play("tap");
  assert.equal(log.played(), 20);
  log.finish();
  sound.play("tap");
  assert.equal(log.played(), 21);
});

test("unlock and resume recover a suspended or interrupted context", () => {
  for (const state of ["suspended", "interrupted"]) {
    const { sound, log } = setup(state);
    const [context] = log.contexts;
    assert.equal(context.state, "running");
    context.state = "interrupted";
    sound.resume();
    assert.equal(context.state, "running");
    context.state = "interrupted";
    sound.unlock();
    assert.equal(context.state, "running");
    assert.equal(log.contexts.length, 1);
  }
});

test("each new swing serial is heard once, except lunges and slams", () => {
  const { sound, log } = setup();
  const state = { ...idle, swing: 4 };
  const advance = (change) => {
    log.finish();
    const before = log.played();
    Object.assign(state, change);
    sound.update(0.001, { state });
    return log.played() - before;
  };
  assert.equal(advance({}), 0);
  assert.equal(advance({ swing: 5, hit: 0.1 }), 1);
  assert.equal(advance({ hit: 0.6 }), 0);
  assert.equal(advance({ hit: 0.05 }), 0);
  assert.equal(advance({ swing: 6 }), 1);
  assert.equal(advance({ swing: 7, attack: "lunge", lunge: 0.1 }), 0);
  assert.equal(advance({ swing: 8, attack: "slam", slam: true }), 0);
  assert.ok(advance({ rise: 0.2 }) > 0);
  assert.equal(advance({ attack: "swing", slam: false }), 0);
  assert.equal(advance({ swing: 9 }), 1);
});

test("the danger drum follows the audio clock and fades away", () => {
  const { sound, log } = setup();
  const [context] = log.contexts;
  const run = (seconds, extra) => {
    const before = log.played();
    for (let t = 0; t < seconds; t += 0.05) {
      context.currentTime += 0.05;
      sound.update(0.05, { x: 0, ...extra });
    }
    log.finish();
    return log.played() - before;
  };
  // Birds may join in, but they are far rarer than drum beats.
  const birds = 20;
  assert.ok(run(4, { danger: 0 }) < birds);
  const calm = run(8, { danger: 0.2 });
  assert.ok(calm > birds);
  assert.ok(run(8, { danger: 1 }) > calm);
  run(2, { danger: 0 });
  assert.ok(run(2, { danger: 0 }) < birds);
  run(1, { danger: 1 });
  assert.equal(run(2, { danger: 1, inside: true }), 0);
  sound.pause();
  assert.equal(run(2, { danger: 1 }), 0);
  sound.resume();
  sound.muted = true;
  assert.equal(run(2, { danger: 1 }), 0);
});

test("the charge hum follows the charge and rests at zero", () => {
  const { sound, log } = setup();
  const targets = () => log.gains.map((g) => g.gain.target ?? 0);
  const level = (charge) => {
    sound.update(0.01, { inside: true, charge });
    return Math.max(...targets());
  };
  assert.equal(level(0), 0);
  const half = level(0.5);
  assert.ok(half > 0);
  assert.ok(level(1) > half);
  assert.equal(level(0), 0);
  assert.ok(level(1) > 0);
  sound.pause();
  assert.equal(Math.max(...targets()), 0);
});

test("coins take turns and push ambience aside", () => {
  const { sound, log } = setup();
  for (let i = 0; i < 9; i++) sound.play("coin-land");
  assert.equal(log.played(), 3);
  for (let i = 0; i < 17; i++) sound.play("tap");
  const before = log.played();
  for (let i = 0; i < 12; i++) sound.play("coin-pick", { pitch: 1 + i / 12 });
  assert.equal(log.played(), before + 12 * 4);
});

test("the deep has an ambience of its own, whatever lies above", () => {
  const { sound, log } = setup();
  const state = { ...idle };
  const levels = (x, z, extra) => {
    sound.update(0.01, { state, x, z, ...extra });
    return log.gains.map((g) => g.gain.target ?? 0);
  };
  // Wheels, water, breeze, leaves and wind belong to the surface.
  const surface = (l) => l.slice(2, 7);
  const sum = (l) => l.reduce((a, b) => a + b, 0);
  const farm = levels(190, 0);
  assert.ok(sum(surface(farm)) > 0);
  assert.equal(sum(farm), sum(surface(farm)));
  for (const z of [-60, 0, 60]) {
    const deep = levels(300, z);
    assert.equal(sum(surface(deep)), 0);
    assert.ok(sum(deep) > 0);
  }
  // Crystals sing in the hall alone.
  assert.ok(sum(levels(300, 0)) > sum(levels(300, 60)));
  assert.equal(sum(levels(300, 0, { inside: true })), 0);
  assert.deepEqual(levels(190, 0), farm);
  const before = log.played();
  for (let i = 0; i < 40; i++) {
    sound.update(0.5, { state, x: 300 });
    log.finish();
  }
  assert.ok(log.played() > before);
});

test("the echo is fed only down below and dies away", () => {
  const { sound, log } = setup();
  const state = { ...idle };
  assert.equal(log.delays.length, 1);
  const [delay] = log.delays;
  const send = log.gains.find((g) => g.targets?.includes(delay));
  const feedback = log.gains.findLast((g) => g.targets?.includes(delay));
  assert.notEqual(send, feedback);
  assert.ok(feedback.gain.value > 0 && feedback.gain.value < 0.6);
  const fed = (x) => {
    sound.update(0.0001, { state, x });
    const from = log.gains.length;
    sound.play("tap");
    const wet = log.gains.slice(from).some((g) => g.targets.includes(send));
    log.finish();
    return wet;
  };
  assert.equal(fed(0), false);
  assert.equal(send.gain.target ?? 0, 0);
  assert.equal(fed(300), true);
  assert.ok(send.gain.target > 0);
  assert.equal(fed(100), false);
  assert.equal(send.gain.target, 0);
  assert.equal(log.delays.length, 1);
});

test("a fast road rushes with the courier's speed and spaces his steps", () => {
  const { sound, log } = setup();
  const levels = (speed, boost) => {
    sound.update(0.0001, { state: { ...idle, speed }, x: 250, boost });
    return log.gains.reduce((sum, g) => sum + (g.gain.target ?? 0), 0);
  };
  const still = levels(1, 0);
  assert.equal(levels(0, 1), still);
  const half = levels(1, 0.5);
  assert.ok(half > still);
  assert.ok(levels(1, 1) > half);
  assert.equal(levels(1, NaN), still);
  const steps = (boost) => {
    const state = { ...idle, speed: 1 };
    let heard = 0;
    for (let i = 0; i < 200; i++) {
      state.phase += Math.PI * 0.1;
      const from = log.gains.length;
      sound.update(0.01, { state, x: 250, boost });
      if (log.gains.length > from) heard++;
      log.finish();
    }
    return heard;
  };
  assert.ok(steps(0) >= 19);
  const carried = steps(1);
  assert.ok(carried >= 5 && carried <= 12, String(carried));
});

test("the drum quickens a little beyond full danger", () => {
  const beats = (danger) => {
    const { sound, log } = setup();
    const [context] = log.contexts;
    for (let t = 0; t < 40; t += 0.05) {
      context.currentTime += 0.05;
      sound.update(0.05, { x: 30, inside: false, danger });
    }
    return log.played();
  };
  assert.ok(beats(1.3) > beats(1) * 1.05);
  assert.ok(beats(9) < beats(1) * 1.35);
});
