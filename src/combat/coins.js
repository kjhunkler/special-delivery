const limit = 90;
const scale = [0, 2, 4, 7, 9];

// Dropped coins burst out, bounce and then rush to the courier. Each one
// in a run rings a step higher than the last.
export function makePurse({ random = Math.random } = {}) {
  const coins = [];
  let streak = 0,
    since = 0,
    events = [];
  function pay(coin) {
    streak++;
    since = 0;
    const step = Math.min(streak - 1, 14);
    const tone = scale[step % 5] + 12 * Math.floor(step / 5);
    events.push({ type: "coin", ...coin, streak, pitch: 2 ** (tone / 12) });
  }
  return {
    coins,
    drop(x, z, count) {
      for (let i = 0; i < count; i++) {
        if (coins.length >= limit) pay(coins.shift());
        const a = i * 2.4 + random(),
          speed = 1.3 + random() * 2.3;
        coins.push({
          x,
          z,
          y: 0.7,
          vx: Math.sin(a) * speed,
          vz: Math.cos(a) * speed,
          vy: 4.6 + random() * 2.6,
          // A trickle is easier to enjoy than one big gulp.
          age: -i * 0.035,
          spin: random() * 6,
          pull: 0,
        });
      }
    },
    // `peace` widens the pull, so nothing is left behind after a fight.
    advance(dt, p, clear, peace = false) {
      if (dt <= 0) return;
      since += dt;
      if (streak && since > 0.75) {
        if (streak > 3) events.push({ type: "streak", count: streak });
        streak = 0;
      }
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.age += dt;
        c.spin += dt * (4 + c.pull * 0.7);
        const dx = p.x - c.x,
          dy = p.y + 0.95 - c.y,
          dz = p.z - c.z,
          d = Math.hypot(dx, dy, dz);
        const reach = peace && c.age > 1.4 ? 13 : 3.6;
        if (c.pull || (c.age > 0.6 && d < reach)) {
          c.pull = Math.min(24, Math.max(c.pull, 1.5) + dt * 34);
          const step = c.pull * dt;
          if (d < 0.5 + step) {
            coins.splice(i, 1);
            pay(c);
            continue;
          }
          c.x += (dx / d) * step;
          c.y += (dy / d) * step;
          c.z += (dz / d) * step;
          continue;
        }
        c.x += c.vx * dt;
        c.z += c.vz * dt;
        if (c.vx || c.vz) clear(c, 0.2);
        c.vy -= 17 * dt;
        c.y += c.vy * dt;
        if (c.y > 0.26) continue;
        c.y = 0.26;
        if (c.vy < -2.2) events.push({ type: "land", x: c.x, z: c.z });
        c.vy = c.vy < -1.5 ? -0.46 * c.vy : 0;
        c.vx *= 0.55;
        c.vz *= 0.55;
        if (Math.hypot(c.vx, c.vz) < 0.1) c.vx = c.vz = 0;
      }
    },
    take() {
      const list = events;
      events = [];
      return list;
    },
  };
}
