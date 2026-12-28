// Payment is already saved. Pace the displayed count by the coins that land.
export function flyCoins(purse, amount, land) {
  const count = Math.min(12, amount);
  const coins = [];
  const label = document.createElement("strong");
  label.className = "payout";
  label.textContent = "+" + amount;
  label.setAttribute("aria-hidden", "true");
  document.body.append(label);
  let last = performance.now(),
    age = 0,
    arrived = 0,
    origin;
  function frame(now) {
    // Even a slow WebGL frame must leave time to see the flight.
    age += Math.max(0, Math.min(now - last, 65));
    last = now;
    if (age < 420) return requestAnimationFrame(frame);
    if (!origin) {
      const guide = document.querySelector("#guide"),
        r = guide.getBoundingClientRect();
      origin =
        guide.classList.contains("prize") && r.width
          ? [r.x + r.width / 2, r.y + r.height / 2]
          : [innerWidth / 2, innerHeight * 0.43];
    }
    const target = purse.querySelector("svg").getBoundingClientRect();
    for (let i = arrived; i < count; i++) {
      const t = (age - 420 - i * 79) / 850;
      if (t < 0) break;
      if (t >= 1) {
        coins[i]?.remove();
        arrived++;
        land(
          Math.floor((amount * arrived) / count) -
            Math.floor((amount * i) / count),
        );
        continue;
      }
      if (!coins[i]) {
        const coin = document.createElement("i");
        coin.className = "quest-coin";
        coin.setAttribute("aria-hidden", "true");
        coins[i] = document.body.appendChild(coin);
      }
      const arc = Math.sin(Math.PI * t),
        fan = (i - (count - 1) / 2) * 16;
      const x =
        origin[0] +
        (target.x + target.width / 2 - origin[0]) * t * t +
        fan * arc;
      const y =
        origin[1] +
        (target.y + target.height / 2 - origin[1]) * t * t -
        Math.min(75, origin[1] * 0.35) * arc;
      coins[i].style.transform =
        `translate3d(${x}px,${y}px,0) scale(${1.15 - 0.48 * t}) rotate(${t * 300}deg)`;
    }
    if (arrived < count) requestAnimationFrame(frame);
    else label.remove();
  }
  requestAnimationFrame(frame);
}
