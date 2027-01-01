export const fish = [
  ["Lily Perch", "#8fef85", 9],
  ["Sunfin", "#ff9051", 14],
  ["Blue Marlin", "#56deff", 23],
  ["Moon Koi", "#fcd65d", 36],
];
// One control. Tap to cast and set the hook, hold to reel, let go for slack.
export function fishing(random = Math.random) {
  const s = {
    phase: "cast",
    t: 0,
    tension: 0,
    progress: 0,
    held: false,
    streak: 0,
  };
  let wait = 0,
    surge = 0;
  function phase(name) {
    s.phase = name;
    s.t = 0;
    s.held = false;
  }
  function fail(message) {
    s.streak = 0;
    s.message = message;
    phase("miss");
  }
  function aim() {
    s.target = 0.25 + 0.5 * random();
    s.aim = 0;
    s.best = false;
    s.kind = 0;
    s.progress = s.tension = 0;
    s.pull = false;
  }
  aim();
  function press() {
    if (s.phase === "land" || s.phase === "miss") {
      aim();
      phase("cast");
      return;
    }
    if (s.phase === "cast") {
      s.best = Math.abs(s.target - s.aim) < 0.115;
      s.kind = Math.floor(random() * 3) + (s.best ? 1 : 0);
      wait = 1.4 + random() * 2.4;
      phase("wait");
    } else if (s.phase === "wait") fail("Too soon!");
    else if (s.phase === "bite") {
      s.progress = s.best ? 0.24 : 0.12;
      s.tension = 0.2;
      surge = 1.15;
      phase("fight");
      s.held = true;
    } else if (s.phase === "fight") s.held = true;
  }
  function tick(dt) {
    s.t += dt;
    if (s.phase === "cast") s.aim = 0.5 - 0.5 * Math.cos(2.45 * s.t);
    if (s.phase === "wait" && s.t >= wait) phase("bite");
    if (s.phase === "bite" && s.t > 1.35) fail("It got away!");
    if (s.phase !== "fight") return 0;
    surge -= dt;
    if (surge <= 0) {
      s.pull = !s.pull;
      surge = s.pull ? 0.75 + 0.1 * s.kind : 1.18 + random() * 0.8;
    }
    s.tension = Math.max(
      0,
      s.tension +
        dt * (s.held ? (s.pull ? 0.99 : 0.28) + 0.045 * s.kind : -0.89),
    );
    s.progress +=
      dt *
      (s.held
        ? s.pull
          ? 0.06
          : 0.33 - 0.03 * s.kind
        : s.pull
          ? -0.094
          : -0.035);
    if (s.tension >= 1) fail("Line snapped!");
    else if (s.progress <= 0 || s.t > 23) fail("It got away!");
    else if (s.progress >= 1) {
      phase("land");
      s.streak++;
      s.cm = 18 + s.kind * 9 + Math.floor(random() * 17);
      return (
        fish[s.kind][2] + (s.best ? 5 : 0) + Math.min(10, 2 * (s.streak - 1))
      );
    }
    return 0;
  }
  return { s, press, tick };
}
