import { port } from "./flights.js";
import { keeps } from "./keeps.js";
import { towns, roads, origin } from "./map.js";
export function makeAtlas(mail, p, forts) {
  const button = document.createElement("button"),
    atlas = document.createElement("div");
  button.id = "reachMap";
  button.setAttribute("aria-label", "Map of the Sunlit Reach");
  button.innerHTML =
    '<svg viewBox="0 0 36 36"><path fill="#ffdb87" d="M2 7l10-4 12 4 10-4v26l-10 4-12-4-10 4Z"/><path stroke="#b17e38" stroke-width="2" fill="none" d="M12 3v26M24 7v26"/><path fill="none" stroke="#bb4324" stroke-width="3" d="m14 13 8 9m0-9-8 9"/></svg>';
  atlas.hidden = button.hidden = true;
  atlas.id = "reachAtlas";
  document.body.append(button, atlas);
  let pins = [],
    dot;
  function open() {
    if (!atlas.hidden) {
      atlas.hidden = true;
      return;
    }
    const count = towns.filter((t) => mail.stamps & (1 << t.id)).length;
    atlas.innerHTML = `<b>The Sunlit Reach</b><small>${mail.done} deliveries · ${count}/7 towns · ${count === 7 ? "Road speed +25%" : "Serve all 7 for +25% road speed"}</small>
 <small>☠ ${keeps.filter((k) => forts.seals & (1 << k.id)).length}/6 strongholds · ${forts.seals === 63 ? "All crowns won" : "Win all six for +500 coins"}</small>
 <svg viewBox="-205 -191 410 382">
 <path d="M-180 -174 Q-60 -192 27 -175L159 -163 182 -88 169 -8 188 99 129 168 15 185 -93 164 -184 94 -163 15Z" fill="#437959"/>
 ${roads.map(([a, b]) => `<path stroke="#e9b674" stroke-width="6" d="M${a.x - origin} ${a.z} L${b.x - origin} ${b.z}"/>`).join("")}
 ${towns
   .map(
     (
       t,
     ) => `<g data-town="${t.id}" transform="translate(${t.x - origin} ${t.z})">
 <circle r="17" fill="#${t.color.toString(16).padStart(6, "0")}" stroke="#ffe4a3" stroke-width="3"/>
 <text y="7" fill="white" font-size="23">${mail.stamps & (1 << t.id) ? "✓" : "◆"}</text><text y="37" fill="white" stroke="#203040" stroke-width="5" paint-order="stroke">${t.name}</text></g>`,
   )
   .join("")}
 ${keeps.map((k) => `<g data-keep="${k.id}" transform="translate(${k.x - origin} ${k.z})" opacity="${forts.resting(k) ? 0.5 : 1}"><circle r="16" fill="#422d57" stroke="${forts.seals & (1 << k.id) ? "#ffde54" : "#ce9dff"}" stroke-width="3"/><path fill="#fff8e1" fill-rule="evenodd" d="M-6 10V5Q-16-10 0-10Q16-10 6 5V10Z M-7 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M1 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0"/></g>`).join("")}
 <g data-balloon transform="translate(-128 -145)"><rect x="-55" y="-27" width="110" height="53" rx="14" fill="#163046" stroke="#ffcf65" stroke-width="2"/>
 <path fill="#f95737" d="M-40 5Q-64-21-35-21Q-6-21-30 5Z"/><path fill="#fff5d2" d="M-38 5Q-47-21-35-21Q-23-21-32 5Z"/><path fill="#ffc654" d="M-41 9h12v9h-12Z"/>
 <text x="14" y="5" fill="#fff1b8">Sky ferry</text></g>
 <circle id="reachDot" r="7" fill="#ff5d37" stroke="#fff" stroke-width="3" pointer-events="none"/></svg>`;
    dot = atlas.querySelector("#reachDot");
    atlas.querySelector("[data-balloon]").onclick = () => {
      mail.pin = port;
      atlas.hidden = true;
    };
    pins = atlas.querySelectorAll("[data-town]");
    for (const pin of pins)
      pin.onclick = () => {
        mail.pin = towns[Number(pin.dataset.town)];
        atlas.hidden = true;
      };
    for (const pin of atlas.querySelectorAll("[data-keep]"))
      pin.onclick = () => {
        mail.pin = keeps[Number(pin.dataset.keep)];
        atlas.hidden = true;
      };
    atlas.hidden = false;
  }
  button.onclick = open;
  atlas.onclick = () => (atlas.hidden = true);
  return (active) => {
    button.hidden = !active;
    if (!active) atlas.hidden = true;
    if (dot && !atlas.hidden) {
      dot.setAttribute("cx", p.x - origin);
      dot.setAttribute("cy", p.z);
    }
  };
}
