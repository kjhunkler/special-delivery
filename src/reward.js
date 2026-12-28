// Only the displayed balance waits for the coins. A reload or interruption
// always restores the full amount from the completed exchange.
export function flyCoins(purse, amount, land) {
  const count = Math.min(9, amount);
  const start = performance.now();
  const coins = [];
  let origin,
    arrived = 0;
  function frame(now) {
    const age = now - start - 630;
    if (age < 0) return requestAnimationFrame(frame);
    if (!origin) {
      const guide = document.querySelector("#guide");
      const r = guide.getBoundingClientRect();
      if (guide.querySelector("use")?.getAttribute("href") === "#delivery-star")
        guide
          .querySelector("svg")
          .animate(
            [{ scale: "1" }, { scale: "1.22", offset: 0.36 }, { scale: "0" }],
            { duration: 110 },
          );
      origin =
        guide.classList.contains("prize") && r.width
          ? [r.x + r.width / 2, r.y + r.height / 2]
          : [innerWidth / 2, innerHeight / 3];
    }
    const target = purse.querySelector("svg").getBoundingClientRect();
    for (let i = arrived; i < count; i++) {
      const t = Math.min(1, Math.max(0, (age - i * 62) / 570));
      if (t === 1) {
        coins[i]?.remove();
        arrived++;
        land(
          Math.floor((amount * arrived) / count) -
            Math.floor((amount * i) / count),
        );
        continue;
      }
      if (!coins[i]) {
        const coin = purse.querySelector("svg").cloneNode(true);
        coin.style.cssText =
          "position:fixed;pointer-events:none;top:-17px;left:-17px;width:34px;height:34px;z-index:12";
        coins[i] = document.body.appendChild(coin);
      }
      const arc = Math.sin(Math.PI * t),
        fan = i - (count - 1) / 2;
      const x =
        origin[0] +
        (target.x + target.width / 2 - origin[0]) * t * t +
        fan * 19 * arc;
      const y =
        origin[1] +
        (target.y + target.height / 2 - origin[1]) * t -
        Math.min(80, origin[1] * 0.35) * arc;
      coins[i].style.transform =
        `translate(${x}px,${y}px) scale(${0.65 + arc * 0.55}) rotateY(${360 * t}deg)`;
    }
    if (arrived < count) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
