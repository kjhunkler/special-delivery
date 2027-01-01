import { fish, fishing } from "./fishing.js";
export function makePond(sound, land, record) {
  const dialog = document.querySelector("dialog"),
    panel = document.createElement("section");
  panel.id = "pond";
  panel.hidden = true;
  dialog.prepend(panel);
  panel.innerHTML = `<svg viewBox="0 0 500 208" aria-hidden="true">
 <defs>
 <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#53478e"/><stop offset="1" stop-color="#ffaf85"/></linearGradient>
 <linearGradient id="lagoon" x2="0" y2="1"><stop stop-color="#199d9c"/><stop offset="1" stop-color="#0b2845"/></linearGradient>
 </defs>
 <rect width="500" height="95" fill="url(#dusk)"/>
 <circle cx="338" cy="56" r="30" fill="#fff5bb"/>
 <path d="M0 52 Q70 74 126 52 T233 76 Q280 62 311 74 Q357 84 500 49 V98H0" fill="#404371"/>
 <path d="M0 60 Q80 58 147 87 L390 87 Q436 54 500 50 V98H0" fill="#123954"/>
 <path fill="url(#lagoon)" d="M0 90H500V208H0Z"/>
 ${Array.from({ length: 35 }, (_, i) => `<path stroke="#afffea" stroke-width="2" stroke-linecap="round" opacity=".24" d="M${(89 * i) % 491} ${94 + ((17 * i) % 94)}h${8 + (i % 5) * 7}"/>`).join("")}
 ${[0, 1].map((i) => `<g transform="translate(${500 * i} 0) scale(${1 - 2 * i} 1)"><path d="M-4 0 Q60 12 94 0 Q105 27 22 32 L23 78 13 108H-4" fill="#101f42"/><path stroke="#183956" stroke-width="6" d="M41 18v34M61 13v22M8 119l28-39M30 117l23-29"/><ellipse cx="42" cy="125" rx="29" ry="6" fill="#51b586"/><path fill="#ff97c6" d="M32 124l-7-11 10 4 5-10 6 10 10-4-8 11Z"/></g>`).join("")}
 <g stroke="#ffc76b" stroke-width="3" fill="none"><path d="M66 3v40"/><rect x="57" y="43" width="18" height="22" rx="7" fill="#ff8b3f"/><path d="M66 47v14" stroke="#fff7a3" stroke-width="7"/></g>
 <path id="line" stroke="#ffefd0" fill="none" stroke-width="2"/>
 <g id="float"><ellipse rx="26" ry="6" stroke="#c3ffff" fill="none" stroke-width="2"/><path d="M0 1v-32" stroke="#382347" stroke-width="5"/><circle r="10" cy="-5" fill="#fffce6"/><path d="M-10-6a10 10 0 0 1 20 0Z" fill="#ff474c"/></g>
 <g id="catch"><path d="M-22 0 -43 -17Q-36 0 -43 16Z M-9 -10 2 -25 10 -9Z" fill="currentColor" stroke="#142d51" stroke-width="3"/><ellipse rx="30" ry="17" fill="currentColor" stroke="#142d51" stroke-width="3"/><path d="M-22 4Q0 23 26 3Q7 27-22 4" fill="#ffedc2"/><path d="M-14 -8Q-7 0 -14 8M-4 -8Q3 0 -4 8" fill="none" stroke="#115584" opacity=".5" stroke-width="4"/><circle cx="16" cy="-3" r="6" fill="white"/><circle cx="17" cy="-3" r="3.4" fill="#1c2344"/></g></svg>
 <div id="fishNote" aria-live="polite"></div>
 <div id="castBar"><b></b><i></i></div>
 <div id="reelBars"><span>➟</span><div><b></b></div><span>⚠</span><div><b></b></div></div>
 <button id="reel"></button><small></small>`;
  const q = (s) => panel.querySelector(s),
    btn = q("button"),
    cast = q("#castBar"),
    bars = q("#reelBars"),
    bob = q("#float"),
    hook = q("#catch"),
    note = q("#fishNote");
  let game, frame, last, previous, coins;
  function show() {
    const s = game.s,
      { phase, t, kind } = s;
    const fight = phase === "fight",
      won = phase === "land",
      bite = phase === "bite",
      aim = phase === "cast";
    const label = {
      cast: "Aim for the green",
      wait: s.best ? "Perfect cast! Wait for a bite…" : "Watch the float…",
      bite: "BITE!",
      fight: s.pull || s.tension > 0.8 ? "Release!" : "Hold to reel",
      miss: s.message,
      land: fish[kind][0] + " · " + s.cm + " cm · +" + coins + " coins",
    }[phase];
    if (note.textContent !== label) note.textContent = label;
    if (previous !== phase) {
      previous = phase;
      sound.play(
        {
          bite: "ring",
          miss: "full",
          land: "medal",
          fight: "take",
          wait: "spring",
        }[phase] ?? "tap",
      );
      cast.hidden = !aim;
      bars.hidden = !fight;
      btn.textContent = {
        cast: "↗  Cast",
        wait: "···",
        bite: "!  Hook",
        fight: "⟳  Reel",
        miss: "↻  Retry",
        land: "↻  Cast again",
      }[phase];
      q("small").textContent =
        "Best " + record() + " cm   ·   Streak " + s.streak;
      panel.dataset.stage = phase;
    }
    btn.classList.toggle("hot", bite || (fight && (s.pull || s.tension > 0.8)));
    cast.firstChild.style.left = 100 * (s.target - 0.115) + "%";
    cast.lastChild.style.left = s.aim * 100 + "%";
    bars.children[1].firstChild.style.width = s.progress * 100 + "%";
    bars.children[3].firstChild.style.width = s.tension * 100 + "%";
    const x = aim
      ? 100 + 300 * s.aim
      : fight
        ? 250 + 116 * Math.sin(t * 3) * (1 - s.progress)
        : 100 + s.aim * 300;
    const y = bite ? 149 + 6 * Math.sin(26 * t) : 115 + 4 * Math.sin(5 * t);
    bob.setAttribute("transform", `translate(${x} ${y})`);
    bob.style.opacity = won || fight ? 0 : 1;
    q("#line").setAttribute(
      "d",
      won ? "" : `M120 0Q${x} 6 ${x} ${fight ? 156 : y - 19}`,
    );
    hook.setAttribute(
      "transform",
      won
        ? "translate(250 112) scale(2.3)"
        : `translate(${fight ? x : 250 + 136 * Math.sin(t * 1.8)} ${fight ? 160 : 174}) rotate(${(s.pull ? 22 : 8) * Math.sin(t * 11)})`,
    );
    hook.style.color = fish[kind][1];
    hook.style.opacity = won || fight ? 1 : 0.35;
  }
  function loop(now) {
    if (!dialog.open || panel.hidden) return;
    const paid = game.tick(
      document.hidden ? 0 : Math.min(0.05, (now - last) / 1000),
    );
    last = now;
    if (paid) {
      coins = paid;
      land(paid, game.s.cm);
    }
    show();
    frame = requestAnimationFrame(loop);
  }
  btn.onpointerdown = (e) => {
    e.preventDefault();
    btn.setPointerCapture(e.pointerId);
    game.press();
    show();
  };
  window.addEventListener("blur", () => {
    if (game) game.s.held = false;
  });
  btn.onlostpointercapture = () => (game.s.held = false);
  dialog.addEventListener("keydown", (e) => {
    if (!panel.hidden && e.code === "Space") {
      e.preventDefault();
      if (!e.repeat) game.press();
    }
  });
  dialog.addEventListener("keyup", (e) => {
    if (!panel.hidden && e.code === "Space") game.s.held = false;
  });
  dialog.addEventListener("close", () => {
    panel.hidden = true;
    dialog.classList.remove("fishing");
    cancelAnimationFrame(frame);
  });
  return () => {
    game = fishing();
    previous = null;
    dialog.classList.add("fishing");
    panel.hidden = false;
    dialog.showModal();
    btn.focus();
    last = performance.now();
    loop(last);
  };
}
