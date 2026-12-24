// Every sound is synthesized, so there is nothing to download or license.
const storageKey = "delivery.muted";
const maxVoices = 20,
  // Footsteps and ambience leave room for the sounds that mean something.
  maxQuiet = 12,
  hearing = 20,
  silence = 0.0001,
  volume = 0.6;
const fountain = { x: 0, z: 13.35 },
  mill = { x: 61.7, z: -8.43 };

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const finite = (v, fallback) => (Number.isFinite(v) ? v : fallback);
const between = (a, b) => a + Math.random() * (b - a);
const near = (distance) =>
  clamp(1 - Math.max(0, finite(distance, 0)) / hearing, 0, 1) ** 1.6;

// Recipes describe a sound with three instruments: a tone, a breath of
// noise and a simple throat. Times are seconds from the start of the sound.
function thump(s, at = 0, pitch = 1, gain = 0.4) {
  s.tone(210 * pitch, { at, to: 92 * pitch, dur: 0.17, gain });
  s.hiss(420 * pitch, { at, dur: 0.07, gain: gain * 0.5, type: "lowpass" });
}
function pluck(s, note, at = 0, gain = 0.16, dur = 0.4) {
  s.tone(note, { at, dur, gain, type: "triangle" });
  s.tone(note * 2, { at, dur: dur * 0.5, gain: gain * 0.25 });
}
const melody = (s, notes, step, gain, dur) =>
  notes.forEach((note, i) => pluck(s, note, i * step, gain, dur));

const sounds = {
  pickup(s) {
    s.hiss(700, { to: 1200, dur: 0.12, gain: 0.08 });
    melody(s, [392, 587], 0.07, 0.17, 0.22);
  },
  drop(s) {
    thump(s, 0, 0.8, 0.42);
    thump(s, 0.11, 1.05, 0.2);
    s.tone(310, { at: 0.05, to: 240, dur: 0.13, gain: 0.05, type: "triangle" });
  },
  cartLift(s) {
    s.tone(230, { to: 340, dur: 0.26, gain: 0.09, type: "triangle" });
    s.hiss(500, { to: 900, dur: 0.24, gain: 0.07, attack: 0.08 });
    thump(s, 0.2, 1.3, 0.2);
  },
  take(s) {
    s.hiss(600, { to: 1500, dur: 0.16, gain: 0.12, attack: 0.05 });
    melody(s, [523, 659, 784], 0.065, 0.14, 0.26);
    thump(s, 0.15, 1.2, 0.16);
  },
  full(s) {
    s.tone(300, { to: 262, dur: 0.19, gain: 0.2, type: "triangle" });
    s.tone(262, { at: 0.18, to: 220, dur: 0.3, gain: 0.2, type: "triangle" });
  },
  give(s) {
    s.hiss(900, { to: 500, dur: 0.14, gain: 0.08, attack: 0.03 });
    melody(s, [523, 784, 1047], 0.09, 0.15, 0.42);
  },
  coin(s) {
    [1319, 1568, 1319, 1760, 1568, 2093].forEach((note, i) => {
      const at = i * 0.075;
      s.tone(note, { at, dur: 0.24, gain: 0.085 });
      s.tone(note * 2.76, { at, dur: 0.07, gain: 0.014 });
    });
  },
  load(s) {
    for (let i = 0; i < 6; i++) thump(s, i * 0.135, 1 + i * 0.09, 0.32);
  },
  unload(s) {
    for (let i = 0; i < 3; i++) thump(s, i * 0.1, 1.2 - i * 0.1, 0.24);
    [392, 523, 659, 784].forEach((note, i) =>
      pluck(s, note, 0.28 + i * 0.12, 0.15, 0.35),
    );
    for (const note of [523, 659, 1047]) pluck(s, note, 0.8, 0.12, 0.9);
  },
  ready(s) {
    melody(s, [784, 1175], 0.11, 0.09, 0.45);
  },
  greet(s) {
    const count = 3 + Math.floor(Math.random() * 2);
    let at = 0;
    for (let i = 0; i < count; i++) {
      const dur = between(0.11, 0.17),
        note = between(205, 265) * (i === count - 1 ? 1.12 : 1);
      s.throat([note, note * between(0.94, 1.12)], {
        at,
        dur,
        gain: 0.22,
        vowels: [
          [between(380, 720), between(1000, 1700)],
          [between(350, 650), between(900, 1500)],
        ],
      });
      at += dur * 0.92;
    }
  },
  "work-hammer"(s) {
    s.tone(880, { to: 840, dur: 0.22, gain: 0.07, type: "triangle" });
    s.tone(2230, { dur: 0.12, gain: 0.018 });
    thump(s, 0, 1.4, 0.22);
  },
  "work-soft"(s) {
    s.hiss(650, { to: 1000, dur: 0.17, gain: 0.3, attack: 0.05 });
    s.hiss(900, { to: 550, at: 0.2, dur: 0.19, gain: 0.26, attack: 0.06 });
  },
  door(s) {
    s.tone(190, { to: 265, dur: 0.3, gain: 0.05, type: "triangle", wobble: 9 });
    s.hiss(380, { dur: 0.28, gain: 0.06, attack: 0.08 });
    thump(s, 0.3, 0.9, 0.3);
    s.tone(1175, { at: 0.36, dur: 0.6, gain: 0.05 });
  },
  open(s) {
    s.hiss(500, { to: 1600, dur: 0.2, gain: 0.13, attack: 0.06 });
    melody(s, [440, 659], 0.09, 0.11, 0.2);
  },
  close(s) {
    s.hiss(1500, { to: 450, dur: 0.18, gain: 0.12, attack: 0.04 });
    melody(s, [587, 392], 0.08, 0.1, 0.18);
  },
  tap(s) {
    s.tone(620, { to: 480, dur: 0.09, gain: 0.26, type: "triangle" });
  },
  medal(s) {
    melody(s, [523, 659, 784, 1047], 0.13, 0.14, 0.5);
    for (const note of [523, 784, 1319]) pluck(s, note, 0.56, 0.11, 1.5);
    for (let i = 0; i < 5; i++)
      s.tone(2093 + i * 262, { at: 0.7 + i * 0.09, dur: 0.35, gain: 0.018 });
  },
};
export const soundNames = Object.keys(sounds);

const animals = {
  chicken(s) {
    [0, 0.17, 0.32].forEach((at, i) =>
      s.throat(i === 2 ? [430, 640, 480] : [440, 330], {
        at,
        dur: i === 2 ? 0.26 : 0.09,
        gain: 0.2,
        vowels: [[850, 1900]],
      }),
    );
  },
  cow(s) {
    s.throat([112, 138, 132, 98], {
      dur: 1.25,
      gain: 0.36,
      attack: 0.18,
      vowels: [
        [280, 700],
        [560, 980],
        [330, 760],
      ],
    });
  },
  sheep(s) {
    s.throat([330, 350, 300], {
      dur: 0.75,
      gain: 0.24,
      attack: 0.05,
      vowels: [[620, 1650]],
      wobble: 8,
    });
  },
  pig(s) {
    [0, 0.22].forEach((at) =>
      s.throat([150, 225, 165], {
        at,
        dur: 0.17,
        gain: 0.3,
        vowels: [[420, 1150]],
        wobble: 32,
      }),
    );
  },
  horse(s) {
    s.throat([560, 760, 640, 390], {
      dur: 1,
      gain: 0.19,
      attack: 0.08,
      vowels: [
        [750, 1650],
        [600, 1200],
      ],
      wobble: 11,
    });
    s.hiss(420, { at: 0.95, dur: 0.3, gain: 0.1, attack: 0.05 });
  },
  duck(s) {
    [0, 0.19, 0.37].forEach((at, i) =>
      s.throat([290 - i * 18, 235 - i * 14], {
        at,
        dur: 0.14,
        gain: 0.22 - i * 0.04,
        vowels: [[880, 1500]],
      }),
    );
  },
  dog(s) {
    [0, 0.26].forEach((at) => {
      s.throat([260, 330, 190], {
        at,
        dur: 0.15,
        gain: 0.32,
        vowels: [[600, 1100]],
      });
      s.hiss(700, { at, dur: 0.08, gain: 0.07 });
    });
  },
  cat(s) {
    s.throat([480, 690, 640, 430], {
      dur: 0.62,
      gain: 0.2,
      attack: 0.09,
      vowels: [
        [380, 1900],
        [800, 1500],
        [420, 900],
      ],
    });
  },
  pigeon(s) {
    [
      [0, 0.2],
      [0.26, 0.45],
      [0.78, 0.25],
    ].forEach(([at, dur]) =>
      s.tone(345, { at, to: 315, dur, gain: 0.13, attack: 0.05, wobble: 15 }),
    );
  },
};

// Sounds of the courier and the surroundings, played by update().
const steps = {
  cobble(s, gain) {
    s.hiss(between(1100, 1500), { dur: 0.045, gain: gain * 0.5 });
    s.tone(190, { to: 105, dur: 0.06, gain });
  },
  dirt(s, gain) {
    s.hiss(between(420, 620), { dur: 0.09, gain, attack: 0.015 });
    s.tone(120, { to: 75, dur: 0.07, gain: gain * 0.6 });
  },
  wood(s, gain) {
    s.tone(235, { to: 150, dur: 0.08, gain, type: "triangle" });
    s.hiss(700, { dur: 0.035, gain: gain * 0.4 });
  },
};
const jump = (s) => {
  s.tone(250, { to: 430, dur: 0.17, gain: 0.15, attack: 0.02 });
  s.hiss(500, { to: 1000, dur: 0.18, gain: 0.07, attack: 0.04 });
};
const land = (s) => thump(s, 0, 0.95, 0.24);
const tumble = (s) => {
  s.hiss(320, { to: 900, dur: 0.4, gain: 0.2, attack: 0.13, q: 1.2 });
  thump(s, 0.3, 0.9, 0.12);
};
const swing = (s, combo) => {
  const f = [620, 760, 480][combo] ?? 620;
  s.hiss(f, { to: f * 2.3, dur: 0.2, gain: 0.42, attack: 0.07, q: 1.6 });
};
const creak = (s, gain) =>
  s.tone(between(260, 330), {
    to: between(340, 400),
    dur: 0.16,
    gain,
    attack: 0.05,
    type: "triangle",
    wobble: 21,
  });
const bird = (s) => {
  const note = between(1900, 2700),
    count = 2 + Math.floor(Math.random() * 4),
    up = Math.random() < 0.5 ? 1.22 : 0.84;
  for (let i = 0; i < count; i++)
    s.tone(note * between(0.96, 1.04), {
      at: i * 0.13,
      to: note * up,
      dur: 0.09,
      gain: 0.026,
      attack: 0.025,
    });
};
const cricket = (s) => {
  for (let i = 0; i < 4; i++)
    s.tone(3900, { at: i * 0.055, dur: 0.045, gain: 0.009, attack: 0.015 });
};

function deviceStorage() {
  // Merely reading localStorage throws when a browser blocks site data.
  try {
    return globalThis.localStorage;
  } catch {}
}

export function makeSound({
  Context = globalThis.AudioContext ?? globalThis.webkitAudioContext,
  storage = deviceStorage(),
} = {}) {
  let muted = false;
  try {
    muted = storage?.getItem(storageKey) === "true";
  } catch {}
  let ctx,
    mix,
    master,
    noise,
    loops,
    paused = false,
    woken = -Infinity;
  const voices = new Set();
  let last,
    stepped = 0,
    rise = 0,
    landing = 0,
    roll = 0,
    hit = 0,
    rolled = 0,
    nextBird = 1.5,
    nextCricket = 2,
    nextMill = 3;

  function build() {
    if (!Context) return;
    try {
      ctx = new Context();
    } catch {
      return;
    }
    mix = ctx.createGain();
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.2;
    // The compressor adds make-up gain, so the master has the last word.
    master = ctx.createGain();
    master.gain.value = muted ? 0 : volume;
    mix.connect(compressor);
    compressor.connect(master);
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    loops = {
      wheels: makeLoop("lowpass", 150),
      water: makeLoop("bandpass", 1000),
      breeze: makeLoop("lowpass", 420),
    };
  }
  function makeFilter(type, frequency, q) {
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    return filter;
  }
  function makeLoop(type, frequency) {
    const source = ctx.createBufferSource(),
      filter = makeFilter(type, frequency, 0.5),
      gain = ctx.createGain();
    source.buffer = noise;
    source.loop = true;
    gain.gain.value = 0;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(mix);
    source.start(0, Math.random() * 2);
    return { filter, gain, level: 0 };
  }
  // Skip changes too small to hear instead of queueing one every frame.
  function setLevel(loop, level) {
    if (level === loop.level || (level && Math.abs(level - loop.level) < 0.003))
      return;
    loop.level = level;
    loop.gain.gain.setTargetAtTime(level, ctx.currentTime, 0.18);
  }
  function hush() {
    if (ctx) for (const loop of Object.values(loops)) setLevel(loop, 0);
  }
  function wake() {
    if (!ctx || ctx.state === "running" || ctx.state === "closed") return;
    woken = performance.now();
    try {
      ctx.resume()?.catch?.(() => {});
    } catch {}
  }
  // Waking takes a moment. Let the tap that woke the context be heard, but
  // never store up sounds while a phone call or another app has the audio.
  const audible = () =>
    !!ctx &&
    !muted &&
    (ctx.state === "running" ||
      (ctx.state !== "closed" && performance.now() - woken < 400));

  function perform(
    recipe,
    { distance = 0, pan = 0, pitch = 1, limit = maxVoices } = {},
    ...details
  ) {
    const level = near(distance);
    if (level <= 0 || !audible() || voices.size >= limit) return;
    const now = ctx.currentTime,
      tune = clamp(finite(pitch, 1), 0.25, 4) * between(0.975, 1.025),
      hz = (f) => clamp(f * tune, 20, 12000);
    const bus = ctx.createGain(),
      voice = [bus];
    bus.gain.value = level;
    const side = clamp(finite(pan, 0), -1, 1);
    if (side && ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = side;
      bus.connect(panner);
      panner.connect(mix);
      voice.push(panner);
    } else bus.connect(mix);
    voices.add(voice);

    let pending = 0;
    function run(source, nodes, start, stop, offset) {
      pending++;
      source.onended = () => {
        source.onended = null;
        for (const node of [source, ...nodes]) node.disconnect();
        if (--pending) return;
        for (const node of voice) node.disconnect();
        voices.delete(voice);
      };
      if (offset === undefined) source.start(start);
      else source.start(start, offset);
      source.stop(stop);
    }
    function envelope({ at = 0, dur, gain, attack = 0.008, hold = 0 }) {
      const node = ctx.createGain(),
        start = now + at;
      node.gain.setValueAtTime(silence, start);
      node.gain.exponentialRampToValueAtTime(
        Math.max(silence * 2, gain),
        start + Math.min(attack, dur * 0.45),
      );
      if (hold) node.gain.setValueAtTime(gain, start + dur * hold);
      node.gain.exponentialRampToValueAtTime(silence, start + dur);
      node.connect(bus);
      return { node, start, end: start + dur };
    }
    function glide(param, values, start, dur) {
      param.setValueAtTime(values[0], start);
      for (let i = 1; i < values.length; i++)
        param.linearRampToValueAtTime(
          values[i],
          start + (dur * i) / (values.length - 1),
        );
    }
    function wobbler(param, rate, depth, { start, end }) {
      const lfo = ctx.createOscillator(),
        amount = ctx.createGain();
      lfo.frequency.value = rate;
      amount.gain.value = depth;
      lfo.connect(amount);
      amount.connect(param);
      run(lfo, [amount], start, end + 0.02);
    }
    recipe(
      {
        tone(note, o) {
          const env = envelope(o),
            osc = ctx.createOscillator();
          osc.type = o.type ?? "sine";
          glide(osc.frequency, [hz(note), hz(o.to ?? note)], env.start, o.dur);
          osc.connect(env.node);
          if (o.wobble) wobbler(osc.frequency, o.wobble, hz(note) * 0.035, env);
          run(osc, [env.node], env.start, env.end + 0.02);
        },
        hiss(note, o) {
          const env = envelope(o),
            source = ctx.createBufferSource(),
            filter = makeFilter(o.type ?? "bandpass", hz(note), o.q ?? 0.8);
          source.buffer = noise;
          source.loop = true;
          glide(
            filter.frequency,
            [hz(note), hz(o.to ?? note)],
            env.start,
            o.dur,
          );
          source.connect(filter);
          filter.connect(env.node);
          run(
            source,
            [filter, env.node],
            env.start,
            env.end + 0.02,
            Math.random() * 2,
          );
        },
        // A buzzing source through two moving vowel resonances.
        throat(notes, o) {
          const env = envelope({ attack: 0.025, hold: 0.6, ...o }),
            osc = ctx.createOscillator();
          osc.type = "sawtooth";
          glide(osc.frequency, notes.map(hz), env.start, o.dur);
          const formants = [0, 1].map((i) => {
            const filter = makeFilter("bandpass", 500, 3.2);
            glide(
              filter.frequency,
              o.vowels.map((v) => v[i]),
              env.start,
              o.dur,
            );
            osc.connect(filter);
            filter.connect(env.node);
            return filter;
          });
          if (o.wobble)
            wobbler(osc.frequency, o.wobble, hz(notes[0]) * 0.06, env);
          run(osc, [...formants, env.node], env.start, env.end + 0.02);
        },
      },
      ...details,
    );
  }
  const quietly = (recipe, options, ...details) =>
    perform(recipe, { limit: maxQuiet, ...options }, ...details);

  function follow(state, floor, dt, cartSpeed) {
    const step = Math.floor(finite(state.phase, 0) / Math.PI);
    // The post office has a courier motion of its own. Pick up its pose
    // quietly rather than playing the difference between the two.
    const fresh = state !== last;
    const was = { stepped, rise, landing, roll, hit };
    last = state;
    stepped = step;
    ({ rise = 0, landing = 0, roll = 0, hit = 0 } = state);
    if (fresh) return;
    if (step !== was.stepped)
      quietly(
        steps[floor] ?? steps.cobble,
        {},
        0.1 + 0.1 * clamp(finite(state.speed, 0), 0, 1),
      );
    if (rise > 0 && was.rise <= 0) perform(jump);
    if (landing > was.landing) perform(land);
    if (roll > 0 && !was.roll) perform(tumble);
    // A chained swing restarts the count without passing through rest.
    if (hit > 0 && (!was.hit || hit < was.hit))
      perform(swing, {}, state.combo ?? 0);
    rolled += cartSpeed * dt;
    if (rolled > 2.6) {
      rolled = between(-0.5, 0.5);
      quietly(creak, {}, 0.03);
    }
  }

  function surround(dt, inside, x, z, time) {
    const farm = inside ? 0 : clamp((x - 41) / 8, 0, 1),
      town = inside ? 0 : 1 - farm;
    setLevel(
      loops.water,
      town * 0.075 * near(Math.hypot(x - fountain.x, z - fountain.z)),
    );
    const gust = 0.65 + 0.35 * Math.sin(time * 0.43) * Math.sin(time * 0.17);
    setLevel(loops.breeze, (farm * 0.085 + town * 0.014) * gust);
    if (inside) return;
    if ((nextBird -= dt) <= 0) {
      nextBird = between(3, 9) * (1 + farm);
      quietly(bird, { distance: between(0, 9), pan: between(-0.7, 0.7) });
    }
    if (farm < 0.5) return;
    if ((nextCricket -= dt) <= 0) {
      nextCricket = between(1.2, 4);
      quietly(cricket, { distance: between(2, 9), pan: between(-0.8, 0.8) });
    }
    if ((nextMill -= dt) <= 0) {
      nextMill = between(4, 6);
      const distance = Math.hypot(x - mill.x, z - mill.z);
      quietly(creak, { distance, pitch: 0.6 }, 0.05);
    }
  }

  return {
    unlock() {
      if (!ctx) build();
      wake();
    },
    play(name, options) {
      if (Object.hasOwn(sounds, name))
        perform(sounds[name], { ...options, limit: maxVoices });
    },
    animal(kind, distance = 0) {
      if (Object.hasOwn(animals, kind)) perform(animals[kind], { distance });
    },
    update(
      dt,
      {
        state,
        inside = false,
        hauling = false,
        cartSpeed = 0,
        x = 0,
        z = 0,
        indoorsFloor = "wood",
      } = {},
    ) {
      if (!(dt > 0) || !Number.isFinite(dt) || paused) return;
      x = finite(x, 0);
      z = finite(z, 0);
      const pace = hauling && !inside ? Math.abs(finite(cartSpeed, 0)) : 0;
      if (state)
        follow(
          state,
          inside ? indoorsFloor : x > 45 ? "dirt" : "cobble",
          dt,
          pace,
        );
      if (ctx?.state !== "running" || muted) return;
      const { wheels } = loops,
        level = 0.3 * Math.min(1, pace / 3.7);
      if (Math.abs(level - wheels.level) >= 0.003)
        wheels.filter.frequency.setTargetAtTime(
          120 + Math.min(pace, 5) * 32,
          ctx.currentTime,
          0.18,
        );
      setLevel(wheels, level);
      surround(dt, inside, x, z, finite(state?.time, 0));
    },
    // Taps inside the backpack are still heard. Only a hidden page lets go
    // of the audio hardware.
    pause() {
      paused = true;
      hush();
      if (globalThis.document?.hidden && ctx?.state === "running")
        try {
          ctx.suspend()?.catch?.(() => {});
        } catch {}
    },
    resume() {
      paused = false;
      wake();
    },
    get muted() {
      return muted;
    },
    set muted(value) {
      muted = !!value;
      try {
        storage?.setItem(storageKey, String(muted));
      } catch {}
      if (ctx)
        master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.03);
    },
  };
}
