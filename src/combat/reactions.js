import { kinds } from "./foes.js";

const chips = [0xd9c7a8, 0xfff0c8, 0x9a8c7c];
const flash = [0xffffff, 0xffe36b, 0xffa62e],
  leaves = [0xd8ff7a, 0xfff6c0, 0x7fd24a],
  embers = [0xffb13b, 0xff6a3c, 0x9be8ff];

// Turn what happened in a fight into sound, sparks, a jolt and coins.
export function makeReactions({
  combat,
  purse,
  fx,
  sound,
  hud,
  cart,
  player: p,
  motion,
  shake,
  earn,
  defeated,
}) {
  let stopped = 0;
  const stop = (seconds) => (stopped = Math.max(stopped, seconds));

  function felt(e, distance) {
    const voice = (mood) => sound.goblin(e.kind, mood, distance);
    const play = (name) => sound.play(name, { distance });
    const { heavy, family } = kinds[e.kind] ?? {};
    const high = heavy ? 1.7 : 0.95,
      stone = family === "golem";
    switch (e.type) {
      case "alert":
        voice("alert");
        return play("danger");
      case "growl":
        return play("growl-pack");
      case "windup":
        return voice("attack");
      case "raid-hit":
        play("clank");
        return fx.burst(e.at.x, 0.9, e.at.z, flash, 6, 3);
      case "bolt":
        for (let i = 0; i <= 8; i++)
          fx.burst(
            e.x + ((e.to.x - e.x) * i) / 8,
            1 + 0.2 * (i % 2),
            e.z + ((e.to.z - e.z) * i) / 8,
            [0xffffff, 0x59eaff],
            2,
            1,
          );
        return play("crack");
      case "sling":
      case "lob":
        return play("sling");
      case "stomp":
        play("stomp");
        fx.wave(e.at.x, e.at.z, e.at.r);
        return distance < 9 && shake(0.6);
      case "clank":
        play("clank");
        fx.burst(e.x, 1, e.z, flash, 6, 3);
        return stop(0.035);
      case "break":
      case "hit":
        if (e.type === "break") play(stone ? "crack" : "guard-break");
        else play(e.heavy ? "hit-heavy" : stone ? "hit-stone" : "hit");
        voice("hurt");
        fx.burst(e.x, high, e.z, flash, e.heavy ? 14 : 8, e.heavy ? 5.4 : 4);
        if (stone) fx.burst(e.x, high, e.z, chips, 6, 3);
        stop(e.heavy ? 0.085 : 0.05);
        return shake(e.heavy ? 0.5 : 0.24);
      case "stun":
        return voice("stunned");
      case "fall":
        play("hit-heavy");
        if (stone) play("crumble");
        voice("fall");
        if (e.coins) {
          if (!["bone", "crab", "spider"].includes(e.foe?.breed))
            defeated?.(e.kind);
          play("coin-drop");
        }
        fx.burst(e.x, high, e.z, flash, 18, 6);
        purse.drop(e.x, e.z, e.coins);
        stop(0.11);
        return shake(0.55);
      case "poof":
        play("poof");
        return fx.burst(e.x, 0.6, e.z, stone ? chips : leaves, 12, 3.4);
      case "cleared":
        return sound.play("victory");
      case "slam":
        play("slam");
        fx.wave(e.x, e.z, 2.5);
        return shake(0.55);
      case "deflect":
        play("deflect");
        fx.burst(e.x, 1, e.z, flash, 9, 4.5);
        return stop(0.05);
      case "roll":
        return play("roll");
      case "crash":
        play("crash");
        fx.wave(e.x, e.z, 1.9);
        fx.burst(e.x, 0.5, e.z, chips, 16, 5);
        return distance < 9 && shake(0.45);
      case "acorn":
      case "fuse":
        return play(e.type);
      case "boom":
        play("boom");
        fx.wave(e.x, e.z, 2.2);
        fx.burst(e.x, 0.6, e.z, embers, 22, 6);
        return distance < 9 && shake(0.6);
      case "ouch":
        if (cart.held) {
          motion.action("drop");
          sound.play("drop");
        }
        motion.shove(e.dx, e.dz);
        sound.play("ouch");
        sound.play("scare");
        hud.scare();
        return shake(0.85);
    }
  }

  return {
    // The rate at which time passes in this frame.
    pace(dt) {
      const rate = stopped > 0 ? 0.07 : 1;
      stopped = Math.max(0, stopped - dt);
      return rate;
    },
    update() {
      for (const e of combat.take()) felt(e, Math.hypot(e.x - p.x, e.z - p.z));
      for (const e of purse.take()) {
        if (e.type === "coin") {
          earn();
          hud.coin();
          sound.play("coin-pick", { pitch: e.pitch });
          fx.burst(e.x, e.y, e.z, flash, 4, 2.4);
        } else if (e.type === "land") {
          const distance = Math.hypot(e.x - p.x, e.z - p.z);
          sound.play("coin-land", { distance });
        } else {
          sound.play("coin-streak");
          earn(e.count);
        }
      }
    },
  };
}
