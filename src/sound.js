// Every sound is synthesized, so there is nothing to download or license.
const storageKey = "delivery.muted";
const maxVoices = 20,
  // Footsteps and ambience leave room for the sounds that mean something.
  maxQuiet = 12,
  hearing = 20,
  silence = 0.0001,
  volume = 0.6;
const fountain = { x: 0, z: 13.35 },
  mill = { x: 61.7, z: -8.43 },
  hall = { x: 300, z: 0 };
// The deep roads lie far to the east of the land above.
const below = (x) => x > 200;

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

// Skin and wood rather than sub-bass, which a tablet's speaker cannot play.
function drum(s, at, gain, pitch = 1) {
  s.tone(150 * pitch, { at, to: 78 * pitch, dur: 0.24, gain });
  s.tone(255 * pitch, {
    at,
    to: 150 * pitch,
    dur: 0.09,
    gain: gain * 0.4,
    type: "triangle",
  });
  s.hiss(330 * pitch, { at, dur: 0.05, gain: gain * 0.3 });
}
const crack = (s, note, at, gain, dur = 0.05) =>
  s.hiss(note, { at, to: note * 0.5, dur, gain, attack: 0.002 });
const knock = (s, note, at, gain, dur = 0.07) =>
  s.tone(note, {
    at,
    to: note * 0.62,
    dur,
    gain,
    attack: 0.002,
    type: "triangle",
  });
// Partials of a dented lid.
const lid = (s, note, at, gain) =>
  [1, 2.32, 3.55, 5.1].forEach((k, i) =>
    s.tone(note * k, {
      at,
      dur: 0.36 - i * 0.07,
      gain: (gain * 0.75) / (i + 1),
      attack: 0.002,
    }),
  );

// A handful of small stones, spread over a stretch of time.
function pebbles(s, at, dur, count, gain, note = 900) {
  for (let i = 0; i < count; i++)
    knock(
      s,
      note * between(0.75, 1.4),
      at + (dur * (i + between(0, 0.7))) / count,
      gain * between(0.6, 1),
      0.045,
    );
}
// A hollow horn, for the big moments.
function horn(s, note, at, dur, gain) {
  s.throat([note, note], {
    at,
    dur,
    gain,
    attack: 0.02,
    vowels: [[note * 1.1, 1500]],
  });
  pluck(s, note, at, gain * 0.6, dur);
}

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
  ring(s) {
    for (const [ratio, gain] of [
      [1, 0.18],
      [2.01, 0.085],
      [2.69, 0.04],
      [4.12, 0.02],
    ])
      s.tone(706 * ratio, { dur: 1.28 / Math.sqrt(ratio), gain });
  },
  spring(s) {
    s.tone(170, { to: 690, type: "triangle", dur: 0.22, gain: 0.17 });
    s.tone(440, { to: 210, at: 0.19, dur: 0.18, gain: 0.14 });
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
  hit(s) {
    crack(s, 2500, 0, 0.34);
    knock(s, 560, 0, 0.32);
    knock(s, 910, 0.004, 0.12, 0.045);
    thump(s, 0.014, 0.9, 0.42);
  },
  "hit-heavy"(s) {
    crack(s, 2100, 0, 0.36, 0.07);
    knock(s, 410, 0, 0.36, 0.1);
    thump(s, 0.01, 0.68, 0.55);
    for (const [at, note] of [
      [0.03, 1300],
      [0.065, 900],
      [0.105, 1100],
    ])
      crack(s, note, at, 0.24, 0.045);
    s.tone(1047, { at: 0.02, dur: 0.5, gain: 0.05 });
    s.tone(1571, { at: 0.02, dur: 0.38, gain: 0.03 });
  },
  clank(s) {
    crack(s, 2900, 0, 0.14, 0.03);
    lid(s, 590, 0, 0.24);
    thump(s, 0, 1.3, 0.2);
  },
  "guard-break"(s) {
    crack(s, 1900, 0, 0.32, 0.09);
    lid(s, 440, 0, 0.26);
    thump(s, 0, 0.75, 0.46);
    s.tone(720, { at: 0.05, to: 250, dur: 0.34, gain: 0.12, type: "triangle" });
    // The lid rattles to rest.
    [0.25, 0.37, 0.46, 0.53].forEach((at, i) =>
      lid(s, 610 + i * 25, at, 0.09 - i * 0.017),
    );
  },
  lunge(s) {
    s.hiss(420, { to: 2300, dur: 0.32, gain: 0.55, attack: 0.1, q: 1.3 });
    s.hiss(2300, { at: 0.11, to: 4300, dur: 0.2, gain: 0.14, attack: 0.07 });
    s.tone(660, { at: 0.05, to: 1320, dur: 0.24, gain: 0.05, attack: 0.08 });
  },
  slam(s) {
    s.tone(150, { to: 48, dur: 0.44, gain: 0.55 });
    knock(s, 270, 0, 0.3, 0.18);
    s.hiss(800, { to: 170, dur: 0.42, gain: 0.5, type: "lowpass" });
    for (let i = 0; i < 4; i++)
      crack(s, between(700, 1500), between(0.1, 0.34), 0.07, 0.04);
  },
  "slam-fall"(s) {
    s.tone(1180, { to: 500, dur: 0.3, gain: 0.1, attack: 0.05 });
    s.hiss(1600, { to: 700, dur: 0.3, gain: 0.08, attack: 0.12 });
  },
  "charge-ready"(s) {
    [1568, 2093, 2637].forEach((note, i) =>
      s.tone(note, { at: i * 0.055, dur: 0.4, gain: 0.055 - i * 0.012 }),
    );
  },
  sling(s) {
    s.tone(170, {
      to: 340,
      dur: 0.13,
      gain: 0.2,
      type: "triangle",
      wobble: 34,
    });
    s.hiss(650, { at: 0.03, to: 1900, dur: 0.18, gain: 0.26, attack: 0.05 });
  },
  acorn(s) {
    knock(s, 1050, 0, 0.26, 0.055);
    crack(s, 1900, 0, 0.14, 0.03);
    knock(s, 860, 0.085, 0.1, 0.04);
    knock(s, 940, 0.145, 0.05, 0.035);
  },
  deflect(s) {
    knock(s, 620, 0, 0.26);
    crack(s, 2600, 0, 0.16, 0.04);
    s.tone(1760, { dur: 0.5, gain: 0.13 });
    s.tone(2637, { at: 0.03, dur: 0.38, gain: 0.05 });
    s.hiss(900, { at: 0.02, to: 2600, dur: 0.2, gain: 0.12, attack: 0.05 });
  },
  fuse(s) {
    s.hiss(3000, { to: 4600, dur: 1, gain: 0.12, attack: 0.08, hold: 0.8 });
    for (let i = 0; i < 9; i++)
      crack(s, between(2000, 4200), i * 0.105 + between(0, 0.06), 0.1, 0.03);
  },
  boom(s) {
    s.tone(165, { to: 46, dur: 0.5, gain: 0.5, attack: 0.012 });
    s.tone(340, { to: 150, dur: 0.16, gain: 0.2, attack: 0.01 });
    s.hiss(950, {
      to: 180,
      dur: 0.75,
      gain: 0.5,
      attack: 0.03,
      type: "lowpass",
    });
    s.hiss(480, { at: 0.12, to: 1100, dur: 0.5, gain: 0.12, attack: 0.14 });
  },
  stomp(s) {
    s.tone(120, { to: 44, dur: 0.38, gain: 0.55 });
    knock(s, 205, 0, 0.36, 0.17);
    s.hiss(480, { to: 130, dur: 0.34, gain: 0.46, type: "lowpass" });
    thump(s, 0.13, 0.7, 0.12);
  },
  poof(s) {
    s.hiss(480, { to: 1800, dur: 0.34, gain: 0.34, attack: 0.05 });
    s.tone(300, { to: 820, dur: 0.15, gain: 0.15, attack: 0.02 });
    [1319, 1760, 2349].forEach((note, i) =>
      s.tone(note, { at: 0.13 + i * 0.06, dur: 0.24, gain: 0.03 }),
    );
  },
  ouch(s) {
    s.throat([330, 465, 310], {
      dur: 0.27,
      gain: 0.36,
      vowels: [
        [760, 1300],
        [700, 1150],
        [420, 850],
      ],
    });
    thump(s, 0, 1.15, 0.18);
  },
  scare(s) {
    for (const [note, gain] of [
      [147, 0.11],
      [156, 0.09],
      [294, 0.05],
      [311, 0.04],
    ])
      s.tone(note, {
        to: note * 0.96,
        dur: 0.85,
        gain,
        attack: 0.14,
        type: "triangle",
        wobble: 9,
      });
    for (const [at, gain] of [
      [0.12, 0.34],
      [0.28, 0.2],
      [0.72, 0.28],
      [0.88, 0.16],
    ])
      drum(s, at, gain, 0.8);
  },
  "coin-drop"(s) {
    for (let i = 0; i < 9; i++) {
      const at = i * 0.045 + between(0, 0.04);
      s.tone(between(2000, 3500), { at, dur: 0.13, gain: 0.05 - i * 0.003 });
    }
  },
  "coin-land"(s) {
    s.tone(2750, { to: 2600, dur: 0.05, gain: 0.03 });
  },
  "coin-pick"(s) {
    s.tone(988, { dur: 0.09, gain: 0.15, attack: 0.003 });
    s.tone(1976, { dur: 0.05, gain: 0.03, attack: 0.003 });
    s.tone(1319, { at: 0.06, dur: 0.3, gain: 0.17, attack: 0.003 });
    s.tone(2638, { at: 0.06, dur: 0.16, gain: 0.04, attack: 0.003 });
  },
  "coin-streak"(s) {
    melody(s, [1047, 1319, 1568, 2093], 0.05, 0.09, 0.32);
    for (let i = 0; i < 4; i++)
      s.tone(2637 + i * 350, { at: 0.2 + i * 0.05, dur: 0.22, gain: 0.018 });
  },
  danger(s) {
    drum(s, 0, 0.36);
    drum(s, 0.13, 0.42, 0.85);
    for (const note of [220, 311])
      s.tone(note, {
        at: 0.13,
        to: note * 1.03,
        dur: 0.5,
        gain: 0.13,
        attack: 0.03,
        type: "triangle",
        wobble: 8,
      });
  },
  victory(s) {
    [392, 523, 659].forEach((note, i) => horn(s, note, i * 0.12, 0.13, 0.17));
    horn(s, 784, 0.36, 0.24, 0.2);
    horn(s, 659, 0.62, 0.13, 0.17);
    [523, 659, 784, 1047].forEach((note) => horn(s, note, 0.76, 0.74, 0.1));
    for (const at of [0, 0.36, 0.76]) drum(s, at, 0.26);
    for (let i = 0; i < 4; i++)
      s.tone(2093 + i * 350, { at: 0.86 + i * 0.09, dur: 0.24, gain: 0.018 });
  },
  roll(s) {
    // Swells as the stone passes, with a knock for every turn.
    s.hiss(240, { to: 520, dur: 0.62, gain: 0.5, attack: 0.24, q: 0.7 });
    s.hiss(900, { to: 600, dur: 0.58, gain: 0.12, attack: 0.22 });
    [0.02, 0.13, 0.23, 0.32, 0.42, 0.53].forEach((at, i) =>
      s.tone(between(150, 190), {
        at,
        to: 95,
        dur: 0.09,
        gain: [0.14, 0.22, 0.32, 0.32, 0.2, 0.12][i],
      }),
    );
  },
  "hit-stone"(s) {
    crack(s, 3300, 0, 0.3, 0.035);
    knock(s, 1240, 0, 0.26, 0.06);
    knock(s, 1870, 0.003, 0.12, 0.05);
    s.tone(2480, { dur: 0.16, gain: 0.04, attack: 0.002 });
    thump(s, 0.004, 1.15, 0.3);
    pebbles(s, 0.07, 0.16, 3, 0.1, 1500);
  },
  crack(s) {
    crack(s, 3600, 0, 0.36, 0.06);
    crack(s, 2400, 0.045, 0.28, 0.08);
    thump(s, 0, 0.85, 0.36);
    [2093, 2794, 3520, 2489, 3136, 4186].forEach((note, i) =>
      s.tone(note * between(0.98, 1.02), {
        at: 0.02 + i * 0.05,
        dur: 0.4 - i * 0.03,
        gain: 0.075 - i * 0.008,
        attack: 0.002,
      }),
    );
  },
  crumble(s) {
    s.hiss(700, {
      to: 190,
      dur: 0.75,
      gain: 0.36,
      attack: 0.04,
      type: "lowpass",
    });
    [0, 0.12, 0.21, 0.36, 0.48].forEach((at, i) =>
      thump(s, at, between(0.65, 1), 0.36 - i * 0.05),
    );
    pebbles(s, 0.15, 0.75, 8, 0.12, 760);
  },
  crash(s) {
    crack(s, 1700, 0, 0.4, 0.09);
    s.tone(170, { to: 55, dur: 0.36, gain: 0.5 });
    knock(s, 330, 0, 0.32, 0.14);
    s.hiss(1100, { to: 220, dur: 0.4, gain: 0.42, type: "lowpass" });
    pebbles(s, 0.12, 0.4, 5, 0.13, 820);
  },
  "quest-accept"(s) {
    drum(s, 0, 0.3);
    drum(s, 0.3, 0.34);
    horn(s, 392, 0, 0.14, 0.17);
    horn(s, 392, 0.16, 0.11, 0.15);
    horn(s, 587, 0.3, 0.42, 0.19);
  },
  "quest-tick"(s) {
    knock(s, 700, 0, 0.18, 0.05);
    pluck(s, 659, 0, 0.17, 0.22);
    pluck(s, 988, 0.07, 0.15, 0.32);
  },
  "quest-done"(s) {
    melody(s, [659, 784, 988], 0.09, 0.15, 0.35);
    for (const note of [659, 988, 1319]) pluck(s, note, 0.28, 0.12, 0.9);
    for (let i = 0; i < 4; i++)
      s.tone(2637 + i * 330, { at: 0.36 + i * 0.07, dur: 0.26, gain: 0.02 });
  },
  "quest-cancel"(s) {
    s.hiss(1100, { to: 480, dur: 0.24, gain: 0.07, attack: 0.05 });
    melody(s, [587, 494, 392], 0.11, 0.12, 0.26);
  },
  "quest-reward"(s) {
    [523, 659].forEach((note, i) => horn(s, note, i * 0.11, 0.12, 0.16));
    horn(s, 784, 0.22, 0.2, 0.18);
    for (const note of [523, 784, 1047]) horn(s, note, 0.46, 0.7, 0.11);
    for (const at of [0, 0.46]) drum(s, at, 0.26);
    for (let i = 0; i < 9; i++) {
      const note = [1319, 1568, 2093][i % 3] * (i > 5 ? 1.26 : 1);
      s.tone(note, { at: 0.56 + i * 0.07, dur: 0.22, gain: 0.06 });
      s.tone(note * 2.76, { at: 0.56 + i * 0.07, dur: 0.06, gain: 0.012 });
    }
  },
  descend(s) {
    [1.25, 1.08, 0.92, 0.78].forEach((pitch, i) => {
      thump(s, i * 0.14, pitch, 0.34 - i * 0.03);
      crack(s, 1500 * pitch, i * 0.14, 0.09, 0.035);
    });
    s.hiss(1500, { to: 260, dur: 0.75, gain: 0.26, attack: 0.2 });
    pluck(s, 294, 0.44, 0.15, 0.55);
    pluck(s, 220, 0.56, 0.17, 0.7);
  },
  ascend(s) {
    [0.85, 1, 1.16, 1.34].forEach((pitch, i) => {
      thump(s, i * 0.13, pitch, 0.26 + i * 0.02);
      crack(s, 1700 * pitch, i * 0.13, 0.08, 0.035);
    });
    s.hiss(380, { to: 2300, dur: 0.7, gain: 0.22, attack: 0.3 });
    pluck(s, 587, 0.42, 0.13, 0.45);
    pluck(s, 880, 0.53, 0.14, 0.65);
    s.tone(1760, { at: 0.55, dur: 0.5, gain: 0.03 });
  },
  "road-on"(s) {
    s.hiss(420, { to: 2400, dur: 0.42, gain: 0.26, attack: 0.18 });
    [523, 784, 1175].forEach((note, i) =>
      s.tone(note, {
        at: 0.06 + i * 0.07,
        to: note * 1.02,
        dur: 0.36,
        gain: 0.055 - i * 0.01,
        attack: 0.04,
      }),
    );
  },
  "road-off"(s) {
    s.hiss(1700, { to: 380, dur: 0.36, gain: 0.17, attack: 0.05 });
    [784, 523].forEach((note, i) =>
      s.tone(note, { at: i * 0.08, dur: 0.26, gain: 0.04, attack: 0.03 }),
    );
  },
  "growl-pack"(s) {
    // Three throats that join in one after another, the smallest last.
    for (const [at, note, dur, gain, mouth] of [
      [0, 82, 0.95, 0.42, 0.75],
      [0.12, 124, 0.75, 0.3, 0.95],
      [0.27, 196, 0.5, 0.18, 1.2],
    ]) {
      s.throat([note * 0.85, note, note * 1.35, note * 0.9], {
        at,
        dur,
        gain,
        attack: 0.09,
        vowels: [
          [340 * mouth, 820 * mouth],
          [680 * mouth, 1250 * mouth],
          [420 * mouth, 900 * mouth],
        ],
        wobble: 21 + note * 0.04,
      });
      s.hiss(520 * mouth, { at, dur, gain: gain * 0.28, attack: 0.1 });
    }
    drum(s, 0.02, 0.26, 0.85);
    drum(s, 0.5, 0.2, 0.8);
  },
};
export const soundNames = Object.keys(sounds);

// Crowded sounds take turns: the newest replaces the oldest of its name.
// Quiet ones are skipped instead, and make way for everything else. `gain`
// balances them against the sounds of the town.
const traits = {
  hit: { gain: 1.6, cap: 3 },
  "hit-heavy": { gain: 1.9, cap: 2 },
  clank: { gain: 1.5, cap: 2 },
  "guard-break": { gain: 1.6, cap: 2 },
  lunge: { gain: 1.3, cap: 1 },
  slam: { gain: 1.9, cap: 1 },
  "slam-fall": { cap: 1 },
  "charge-ready": { gain: 1.4, cap: 1 },
  sling: { gain: 1.5, cap: 3 },
  acorn: { gain: 1.7, cap: 3 },
  deflect: { gain: 1.5, cap: 2 },
  fuse: { cap: 3 },
  boom: { gain: 1.8, cap: 3 },
  stomp: { gain: 1.8, cap: 2 },
  poof: { gain: 1.6, cap: 3 },
  ouch: { cap: 1 },
  scare: { gain: 0.8, cap: 1 },
  roll: { gain: 1.4, cap: 2 },
  "hit-stone": { gain: 2.1, cap: 3 },
  crack: { gain: 1.6, cap: 2 },
  crumble: { gain: 1.6, cap: 2 },
  crash: { gain: 1.8, cap: 3 },
  "quest-accept": { cap: 1 },
  "quest-tick": { gain: 1.2, cap: 2, steady: true },
  "quest-done": { cap: 1 },
  "quest-cancel": { cap: 1 },
  "quest-reward": { gain: 0.9, cap: 1 },
  "coin-drop": { gain: 1.4, cap: 2 },
  "coin-land": { gain: 2.2, cap: 3, quiet: true },
  "coin-pick": { cap: 4, steady: true },
  "coin-streak": { cap: 1 },
  danger: { gain: 0.8, cap: 1 },
  victory: { gain: 0.8, cap: 1 },
  descend: { cap: 1 },
  ascend: { cap: 1 },
  "road-on": { cap: 1, steady: true },
  "road-off": { cap: 1, steady: true },
  "growl-pack": { gain: 1.2, cap: 1 },
};

// `note` is the pitch in hertz, `mouth` scales the vowels, `rasp` roughens.
const goblins = {
  slinger: { note: 390, mouth: 1.3, pace: 0.85, gain: 0.26 },
  scrapper: { note: 320, mouth: 1.2, pace: 0.9, gain: 0.28 },
  bomber: { note: 350, mouth: 1.05, pace: 1.05, gain: 0.27, rasp: 13 },
  guard: { note: 140, mouth: 0.95, pace: 1.1, gain: 0.4, rasp: 27 },
  brute: { note: 76, mouth: 0.7, pace: 1.5, gain: 0.52, rasp: 19 },
};
const vowels = [
  [720, 1250],
  [480, 1750],
  [340, 2100],
  [500, 900],
  [360, 780],
];
// Each syllable: length in seconds, loudness, then its pitch contour.
const moods = {
  idle: () =>
    Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => [
      between(0.08, 0.16),
      0.22,
      between(0.75, 1),
      between(0.75, 1.05),
    ]),
  alert: () => [
    [0.09, 0.75, 1, 1.15],
    [0.22, 1, 1.15, 1.75, 1.6],
  ],
  attack: () => [
    [0.08, 0.7, 0.9, 1.1],
    [0.32, 1.15, 1.2, 1.6, 1.05],
  ],
  hurt: () => [[between(0.13, 0.18), 1, 1.75, 1.35, 0.95]],
  stunned: () => [
    [0.22, 0.6, 1, 1.25, 0.9],
    [0.24, 0.55, 0.9, 1.1, 0.8],
    [0.34, 0.5, 0.8, 0.95, 0.6],
  ],
  fall: () => [
    [0.12, 0.9, 1.3, 1.7],
    [0.5, 0.95, 1.7, 1.2, 0.8, 0.5],
  ],
};
function jabber(s, { note, mouth, pace, gain, rasp }, mood) {
  let at = 0;
  const lift = between(0.92, 1.1);
  const say = () =>
    vowels[Math.floor(Math.random() * vowels.length)].map(
      (f) => f * mouth * between(0.92, 1.08),
    );
  for (const [length, level, ...contour] of moods[mood]()) {
    const dur = length * pace * between(0.9, 1.12);
    s.throat(
      contour.map((k) => note * k * lift * between(0.96, 1.04)),
      {
        at,
        dur,
        gain: gain * level,
        // Loud cries open wide.
        vowels:
          mood === "attack" || mood === "fall"
            ? [say(), vowels[0].map((f) => f * mouth)]
            : [say(), say()],
        wobble: mood === "stunned" ? 7 : rasp,
      },
    );
    if (rasp)
      s.hiss(620 * mouth, { at, dur, gain: gain * level * 0.3, attack: 0.03 });
    at += dur * (mood === "idle" ? between(0.9, 1.5) : 0.95);
  }
}

// Golems have no words. `grind` is the pitch of stone on stone, `hollow`
// the loudness of the voice inside it.
const golems = {
  roller: { note: 210, pace: 0.7, gain: 0.3, grind: 900, chatter: 1050 },
  hurler: { note: 104, pace: 1.15, gain: 0.44, grind: 520, hollow: 1 },
  crystal: {
    note: 147,
    pace: 1,
    gain: 0.42,
    grind: 1300,
    hollow: 0.45,
    chime: 1175,
  },
  colossus: {
    note: 62,
    pace: 1.6,
    gain: 0.55,
    grind: 300,
    hollow: 1.1,
    quake: true,
  },
};
function grumble(s, voice, mood) {
  const { note, pace, gain, grind, hollow, chatter, chime, quake } = voice;
  const lift = between(0.94, 1.07);
  let at = 0;
  for (const [length, level, ...contour] of moods[mood]()) {
    const dur = length * pace * between(0.95, 1.15),
      loud = gain * level,
      first = contour[0] * lift,
      end = contour.at(-1) * lift;
    s.hiss(grind * first, {
      at,
      to: grind * end,
      dur,
      gain: loud * (chatter ? 0.35 : 0.6),
      attack: 0.03,
      q: 1.4,
    });
    if (hollow)
      s.throat(
        contour.map((k) => note * k * lift),
        {
          at,
          dur,
          gain: loud * hollow,
          vowels: [
            [note * 2.6 + 60, note * 5 + 120],
            [note * 3.4 + 60, note * 6 + 120],
          ],
          wobble: mood === "stunned" ? 6 : 15,
        },
      );
    if (chatter) pebbles(s, at, dur, 4, loud * 0.75, chatter * first);
    if (chime)
      contour.forEach((k, i) => {
        const start = at + (dur * i) / contour.length;
        s.tone(chime * k * lift, {
          at: start,
          dur: 0.4,
          gain: loud * 0.24,
          attack: 0.003,
        });
        s.tone(chime * k * lift * 2.76, {
          at: start,
          dur: 0.18,
          gain: loud * 0.07,
          attack: 0.003,
        });
      });
    if (quake && level > 0.4) {
      s.tone(125, { at, to: 48, dur: dur + 0.12, gain: loud * 0.75 });
      s.hiss(260, { at, to: 120, dur, gain: loud * 0.6, type: "lowpass" });
    }
    at += dur * (mood === "idle" ? between(1, 1.6) : 0.95);
  }
  if (mood === "fall") pebbles(s, at * 0.6, 0.4, 4, gain * 0.4, grind + 300);
}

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
  leaves(s, gain) {
    s.tone(125, { to: 78, dur: 0.08, gain: gain * 0.75 });
    s.hiss(between(380, 540), { dur: 0.09, gain: gain * 0.7, attack: 0.015 });
    for (const at of [0.01, between(0.045, 0.08)])
      s.hiss(between(1900, 3000), { at, dur: 0.05, gain: gain * 0.3 });
  },
  stone(s, gain) {
    s.tone(240, { to: 140, dur: 0.05, gain: gain * 0.8 });
    for (const at of [0, between(0.02, 0.04), between(0.055, 0.085)])
      s.hiss(between(1500, 2600), { at, dur: 0.035, gain: gain * 0.42 });
  },
  // The echo of the cave does the rest.
  cave(s, gain) {
    s.tone(265, { to: 150, dur: 0.055, gain: gain * 0.85 });
    s.hiss(between(1300, 1900), { dur: 0.04, gain: gain * 0.55 });
    s.hiss(between(2100, 2700), { at: 0.03, dur: 0.03, gain: gain * 0.25 });
  },
  wood(s, gain) {
    s.tone(235, { to: 150, dur: 0.08, gain, type: "triangle" });
    s.hiss(700, { dur: 0.035, gain: gain * 0.4 });
  },
};
// Along a fast road every step rings a little, up and down five notes.
const chimes = [523, 587, 659, 784, 880, 784, 659, 587];
const chimeStep = (s, floor, gain, note) => {
  (steps[floor] ?? steps.cobble)(s, gain * 0.8);
  s.tone(note, { dur: 0.22, gain: 0.03 });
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
const owl = (s) => {
  for (const [at, dur, gain] of [
    [0, 0.34, 0.09],
    [0.62, 0.15, 0.07],
    [0.82, 0.5, 0.09],
  ]) {
    s.tone(355, { at, to: 325, dur, gain, attack: 0.07, wobble: 6 });
    s.tone(710, { at, to: 650, dur, gain: gain * 0.12, attack: 0.07 });
  }
};
const timber = (s) => {
  const note = between(105, 150);
  s.tone(note, {
    to: note * between(1.2, 1.45),
    dur: between(0.5, 0.9),
    gain: 0.06,
    attack: 0.2,
    type: "triangle",
    wobble: between(13, 19),
  });
};
const twig = (s) => {
  crack(s, 1900, 0, 0.12, 0.035);
  if (Math.random() < 0.5) crack(s, 1500, between(0.05, 0.11), 0.07, 0.03);
};

const eagle = (s) => {
  for (const [at, from, to, dur, gain] of [
    [0, 2050, 2500, 0.16, 0.03],
    [0.14, 2500, 1650, 0.75, 0.045],
  ]) {
    s.tone(from, { at, to, dur, gain, attack: 0.05, wobble: 17 });
    s.hiss(from, { at, to, dur, gain: gain * 0.8, attack: 0.06, q: 5 });
  }
};
const scree = (s) => {
  const count = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < count; i++)
    knock(
      s,
      between(700, 1150),
      i * 0.12 * between(0.8, 1.1),
      0.09 * 0.8 ** i,
      0.05,
    );
};

const drip = (s) => {
  const note = between(820, 1350);
  s.tone(note, { to: note * 1.7, dur: 0.06, gain: 0.09, attack: 0.004 });
  if (Math.random() < 0.4)
    s.tone(note * 1.2, {
      at: between(0.12, 0.2),
      to: note * 1.9,
      dur: 0.05,
      gain: 0.05,
      attack: 0.004,
    });
};
const rumble = (s) => {
  s.hiss(260, {
    to: 130,
    dur: 2.2,
    gain: 0.3,
    attack: 0.8,
    type: "lowpass",
  });
  s.tone(98, { to: 72, dur: 1.9, gain: 0.07, attack: 0.7, wobble: 5 });
  pebbles(s, 0.9, 0.9, 3, 0.03, 620);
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
    swung = 0,
    rolled = 0,
    nextBird = 1.5,
    nextCricket = 2,
    nextMill = 3,
    nextOwl = 4,
    nextTimber = 7,
    nextTwig = 5,
    nextEagle = 4,
    nextScree = 6,
    nextDrip = 1,
    nextRumble = 9,
    deep = false,
    sinceStep = 1,
    chime = 0,
    // Follows `danger`, so that the drum fades rather than stops.
    fear = 0,
    nextBeat = 0;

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
      leaves: makeLoop("bandpass", 1500),
      wind: makeLoop("bandpass", 640),
      charge: makeHum(),
      hollow: makeLoop("bandpass", 210),
      depth: makeHum(147, [
        [1, "sine", 0.5],
        [1.006, "sine", 0.4],
        [1.502, "sine", 0.22],
      ]),
      // Pairs slightly out of tune beat against each other and shimmer.
      crystal: makeHum(1319, [
        [1, "sine", 0.2],
        [1.0011, "sine", 0.2],
        [1.4983, "sine", 0.11],
        [1.4999, "sine", 0.11],
        [2.0013, "sine", 0.06],
      ]),
      rush: makeLoop("bandpass", 1900),
      glide: makeHum(784, [
        [1, "sine", 0.24],
        [1.0045, "sine", 0.24],
        [1.4983, "sine", 0.14],
        [1.5045, "sine", 0.14],
      ]),
      echo: makeEcho(),
    };
    for (const name of ["hollow", "depth", "crystal"]) loops[name].ease = 0.25;
  }
  // Sounds are only fed in down below, so the surface stays dry.
  function makeEcho() {
    const gain = ctx.createGain(),
      delay = ctx.createDelay(0.5),
      filter = makeFilter("lowpass", 1500, 0),
      feedback = ctx.createGain();
    gain.gain.value = 0;
    delay.delayTime.value = 0.17;
    feedback.gain.value = 0.36;
    gain.connect(delay);
    delay.connect(filter);
    filter.connect(mix);
    filter.connect(feedback);
    feedback.connect(delay);
    return { gain, level: 0, ease: 0.06 };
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
  function makeHum(
    note = 220,
    parts = [
      [1, "triangle", 1],
      [3.01, "sine", 0.3],
      [4.02, "sine", 0.22],
    ],
  ) {
    const gain = ctx.createGain(),
      voices = parts.map(([ratio, type, level]) => {
        const osc = ctx.createOscillator(),
          part = ctx.createGain();
        osc.type = type;
        osc.frequency.value = note * ratio;
        part.gain.value = level;
        osc.connect(part);
        part.connect(gain);
        osc.start(0);
        return { osc, ratio };
      });
    gain.gain.value = 0;
    gain.connect(mix);
    return { gain, voices, level: 0, ease: 0.05, note };
  }
  // Skip changes too small to hear instead of queueing one every frame.
  function setLevel(loop, level) {
    if (level === loop.level || (level && Math.abs(level - loop.level) < 0.003))
      return;
    loop.level = level;
    loop.gain.gain.setTargetAtTime(level, ctx.currentTime, loop.ease ?? 0.18);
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

  // A replaced voice fades at once. Its sources end by themselves.
  function release(voice) {
    voices.delete(voice);
    voice.bus.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
  }
  function admit(name, cap, quiet) {
    if (quiet && voices.size >= maxQuiet) return false;
    const same = name ? [...voices].filter((v) => v.name === name) : [];
    if (same.length >= cap) {
      if (quiet) return false;
      release(same[0]);
    } else if (voices.size >= maxVoices) {
      const least =
        [...voices].find((v) => v.quiet) ?? (cap < Infinity && same[0]);
      if (!least) return false;
      release(least);
    }
    return true;
  }

  function perform(
    recipe,
    {
      distance = 0,
      pan = 0,
      pitch = 1,
      name,
      cap = Infinity,
      quiet = false,
      steady = false,
      gain = 1,
      // Outside the voice count, for the one drum that paces itself.
      apart = false,
    } = {},
    ...details
  ) {
    const level = near(distance);
    if (level <= 0 || !audible()) return;
    if (!apart && !admit(name, cap, quiet)) return;
    const now = ctx.currentTime,
      tune =
        clamp(finite(pitch, 1), 0.25, 4) * (steady ? 1 : between(0.975, 1.025)),
      hz = (f) => clamp(f * tune, 20, 12000);
    const bus = ctx.createGain(),
      nodes = [bus],
      voice = { bus, name, quiet };
    bus.gain.value = level * gain;
    const side = clamp(finite(pan, 0), -1, 1);
    if (side && ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = side;
      bus.connect(panner);
      panner.connect(mix);
      nodes.push(panner);
    } else bus.connect(mix);
    if (deep && !apart) bus.connect(loops.echo.gain);
    if (!apart) voices.add(voice);

    let pending = 0;
    function run(source, chain, start, stop, offset) {
      pending++;
      source.onended = () => {
        source.onended = null;
        for (const node of [source, ...chain]) node.disconnect();
        if (--pending) return;
        for (const node of nodes) node.disconnect();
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
    perform(recipe, { ...options, quiet: true }, ...details);

  function follow(state, floor, dt, cartSpeed, boost) {
    const step = Math.floor(finite(state.phase, 0) / Math.PI);
    // The post office has a courier motion of its own. Pick up its pose
    // quietly rather than playing the difference between the two.
    const fresh = state !== last;
    const was = { stepped, rise, landing, roll, hit, swung };
    last = state;
    stepped = step;
    ({ rise = 0, landing = 0, roll = 0, hit = 0, swing: swung = 0 } = state);
    sinceStep += dt;
    if (fresh) return;
    // However fast the road, steps keep to a rhythm one can hum.
    if (step !== was.stepped && sinceStep >= 0.21 * boost) {
      sinceStep = 0;
      const gain = 0.1 + 0.1 * clamp(finite(state.speed, 0), 0, 1);
      if (boost > 0.3)
        quietly(
          chimeStep,
          { steady: true },
          floor,
          gain,
          chimes[chime++ % chimes.length],
        );
      else quietly(steps[floor] ?? steps.cobble, {}, gain);
    }
    if (rise > 0 && was.rise <= 0) perform(jump);
    if (landing > was.landing) perform(land);
    if (roll > 0 && !was.roll) perform(tumble);
    // Without a serial number, a chained swing restarts the count without
    // passing through rest.
    const struck =
      state.swing === undefined
        ? hit > 0 && (!was.hit || hit < was.hit)
        : swung > was.swung;
    if (struck && state.attack !== "lunge" && state.attack !== "slam")
      perform(swing, {}, state.combo ?? 0);
    rolled += cartSpeed * dt;
    if (rolled > 2.6) {
      rolled = between(-0.5, 0.5);
      quietly(creak, {}, 0.03);
    }
  }

  function surround(dt, inside, x, z, time) {
    // The deep excludes all else. The four regions above it always add up to
    // one. South wins at the corners.
    const outside = inside || deep ? 0 : 1,
      mountain = outside * clamp((z - 41) / 8, 0, 1),
      rest = outside - mountain,
      farm = rest * clamp((x - 41) / 8, 0, 1),
      forest = rest * clamp((-x - 41) / 8, 0, 1),
      town = rest - farm - forest;
    // The fountain, or a waterfall somewhere far below.
    setLevel(
      loops.water,
      town * 0.075 * near(Math.hypot(x - fountain.x, z - fountain.z)) +
        mountain * 0.009,
    );
    const gust = 0.65 + 0.35 * Math.sin(time * 0.43) * Math.sin(time * 0.17);
    setLevel(
      loops.breeze,
      (farm * 0.085 + town * 0.014 + forest * 0.12 + mountain * 0.05) * gust,
    );
    setLevel(loops.leaves, forest * 0.02 * gust * gust);
    setLevel(loops.wind, mountain * 0.06 * gust * gust);
    setLevel(loops.hollow, deep ? 0.1 * gust : 0);
    setLevel(loops.depth, deep ? 0.02 : 0);
    setLevel(
      loops.crystal,
      deep ? 0.04 * near(Math.hypot(x - hall.x, z - hall.z)) : 0,
    );
    setLevel(loops.echo, deep ? 0.42 : 0);
    if (inside) return;
    if (deep) return delve(dt);
    if (mountain >= 0.5) return soar(dt);
    if (forest >= 0.5) return lurk(dt);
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

  const afar = () => ({
    distance: between(3, 10),
    pan: between(-0.8, 0.8),
  });
  function soar(dt) {
    if ((nextEagle -= dt) <= 0) {
      nextEagle = between(12, 26);
      quietly(eagle, afar());
    }
    if ((nextScree -= dt) <= 0) {
      nextScree = between(6, 15);
      quietly(scree, afar());
    }
  }
  function delve(dt) {
    if ((nextDrip -= dt) <= 0) {
      nextDrip = between(1.5, 5);
      quietly(drip, afar());
    }
    if ((nextRumble -= dt) <= 0) {
      nextRumble = between(18, 40);
      quietly(rumble, { distance: between(2, 6), pan: between(-0.6, 0.6) });
    }
  }
  function lurk(dt) {
    if ((nextOwl -= dt) <= 0) {
      nextOwl = between(11, 24);
      quietly(owl, afar());
    }
    if ((nextTimber -= dt) <= 0) {
      nextTimber = between(6, 14);
      quietly(timber, afar());
    }
    if ((nextTwig -= dt) <= 0) {
      nextTwig = between(6, 16);
      quietly(twig, afar());
    }
  }
  function hum(charge) {
    const { charge: loop } = loops,
      note = 220 * 2 ** charge;
    if (charge && Math.abs(note - loop.note) > 2) {
      loop.note = note;
      for (const { osc, ratio } of loop.voices)
        osc.frequency.setTargetAtTime(note * ratio, ctx.currentTime, 0.05);
    }
    setLevel(loop, charge && 0.012 + 0.045 * charge);
  }
  function dread(dt, danger) {
    fear += clamp(danger - fear, -dt * 0.7, dt * 1.6);
    if (fear < 0.02) return;
    const now = ctx.currentTime;
    if (nextBeat < now) nextBeat = now + 0.03;
    // Beats are booked a little ahead, so slow frames cannot shake them.
    while (nextBeat < now + 0.12) {
      const beat = 1.05 - 0.35 * fear;
      perform(
        (s, at, gain) => {
          drum(s, at, gain);
          drum(s, at + beat * 0.27, gain * 0.6, 0.88);
        },
        { apart: true },
        nextBeat - now,
        0.02 + 0.1 * fear,
      );
      nextBeat += beat;
    }
  }

  return {
    unlock() {
      if (!ctx) build();
      wake();
    },
    play(name, options) {
      if (Object.hasOwn(sounds, name))
        perform(sounds[name], { ...options, ...traits[name], name });
    },
    goblin(kind, mood, distance = 0, pan = 0) {
      const golem = Object.hasOwn(golems, kind);
      if (!golem && !Object.hasOwn(goblins, kind)) return;
      if (!Object.hasOwn(moods, mood)) return;
      const quiet = mood === "idle";
      perform(
        golem ? grumble : jabber,
        { distance, pan, name: "goblin-" + mood, cap: quiet ? 2 : 3, quiet },
        golem ? golems[kind] : goblins[kind],
        mood,
      );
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
        charge = 0,
        danger = 0,
        // How much a fast road carries the courier, from 0 to 1.
        boost = 0,
      } = {},
    ) {
      if (!(dt > 0) || !Number.isFinite(dt) || paused) return;
      x = finite(x, 0);
      z = finite(z, 0);
      deep = !inside && below(x);
      boost = inside ? 0 : clamp(finite(boost, 0), 0, 1);
      const pace = hauling && !inside ? Math.abs(finite(cartSpeed, 0)) : 0;
      if (state)
        follow(
          state,
          inside
            ? indoorsFloor
            : deep
              ? "cave"
              : z > 45
                ? "stone"
                : x > 45
                  ? "dirt"
                  : x < -45
                    ? "leaves"
                    : "cobble",
          dt,
          pace,
          boost,
        );
      if (muted || inside) fear = 0;
      if (ctx?.state !== "running" || muted) return;
      hum(clamp(finite(charge, 0), 0, 1));
      if (!inside) dread(dt, clamp(finite(danger, 0), 0, 1.3));
      const { wheels } = loops,
        level = 0.3 * Math.min(1, pace / 3.7);
      if (Math.abs(level - wheels.level) >= 0.003)
        wheels.filter.frequency.setTargetAtTime(
          120 + Math.min(pace, 5) * 32,
          ctx.currentTime,
          0.18,
        );
      setLevel(wheels, level);
      const carried = boost * clamp(finite(state?.speed, 0), 0, 1);
      setLevel(loops.rush, 0.07 * carried);
      setLevel(loops.glide, 0.06 * carried);
      surround(dt, inside, x, z, finite(state?.time, 0));
    },
    // Taps inside the backpack are still heard. Only a hidden page lets go
    // of the audio hardware.
    pause() {
      paused = true;
      fear = 0;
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
