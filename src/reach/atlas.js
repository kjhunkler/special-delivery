import { towns, roads, origin } from "./map.js";
export function makeAtlas(mail, p) {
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
 <circle id="reachDot" r="7" fill="#ff5d37" stroke="#fff" stroke-width="3" pointer-events="none"/></svg>`;
    dot = atlas.querySelector("#reachDot");
    pins = atlas.querySelectorAll("[data-town]");
    for (const pin of pins)
      pin.onclick = () => {
        mail.pin = towns[Number(pin.dataset.town)];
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
