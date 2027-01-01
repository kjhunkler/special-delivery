import { onlinePoint, restorePoint } from "./checkpoint.js";
import { UserManager, WebStorageStateStore } from "oidc-client-ts";
const home = "https://kjhunkler.github.io/special-delivery/";
const account = document.querySelector("#account"),
  status = document.querySelector("#status");
const store = new WebStorageStateStore({
  store: localStorage,
  prefix: "delivery.",
});
const auth = new UserManager({
  authority: "https://auth.spacetimedb.com/oidc",
  client_id: "client_035Joa68IhcorNlcoKOsnm",
  redirect_uri: home,
  response_type: "code",
  scope: "openid email offline_access",
  stateStore: store,
  userStore: store,
  automaticSilentRenew: false,
  loadUserInfo: false,
});
import { approach } from "./frontier/map.js";
let gear, expedition, voyage, activities;
let key = "delivery.guest",
  db,
  rev = 0,
  ready = false,
  busy = false,
  last = "",
  player,
  delivery,
  handcart,
  orders,
  hunts,
  collection;
const show = (s) => (status.textContent = s);
export function save() {
  if (!player) return;
  const checkpoint =
    activities?.home ??
    (voyage?.away
      ? voyage.home
      : (expedition?.gate ?? approach(player) ?? player));
  const { x, z } = checkpoint,
    point = JSON.stringify({ x, z });

  try {
    const cart =
      voyage?.mail?.home ??
      (handcart && {
        x: handcart.x,
        z: handcart.z,
        yaw: handcart.yaw,
      });
    localStorage.setItem(
      key,
      JSON.stringify({
        x,
        z,
        cart,
        delivery: delivery?.stage,
        orders: orders?.snapshot(),
        hunts: hunts?.snapshot(),
        voyage: voyage?.journey.snapshot(),
        reach: voyage?.mail?.snapshot(),
        keeps: voyage?.forts?.snapshot(),
        flights: voyage?.flights?.snapshot(),
        activities: activities?.snapshot(),
        gear: gear ? [...gear] : [],
        equipped: gear?.selected(),
        keepsakes: collection?.snapshot(),
      }),
    );
  } catch {
    show("Device storage unavailable");
  }
  if (point === last || !ready || busy) return;
  busy = true;
  db.reducers
    .checkpoint({ ...onlinePoint(checkpoint), revision: rev })
    .then(() => {
      rev++;
      last = point;
      show("Position online · coins, satchel and cart on this device");
    })
    .catch(() => {
      ready = false;
      show("Sync stopped. Reload to check online save.");
    })
    .finally(() => (busy = false));
}
export async function start(
  p,
  cart,
  quest,
  jobs,
  requests,
  album,
  inventory,
  trips,
  journey,
  wild,
) {
  account.disabled = true;
  let failed = false;
  const query = new URLSearchParams(location.search);
  if (query.has("state") && (query.has("error") || query.has("code"))) {
    try {
      await auth.signinRedirectCallback();
    } catch {
      failed = true;
    } finally {
      history.replaceState({}, "", location.pathname);
    }
  }
  let user = await auth.getUser();
  if (
    user?.refresh_token &&
    user.profile.exp * 1000 < Date.now() + 60000 &&
    navigator.onLine
  ) {
    try {
      user = await auth.signinSilent();
    } catch {
      failed = true;
    }
  }
  if (user) key = "delivery.user." + user.profile.sub;
  let local;
  try {
    local = JSON.parse(localStorage.getItem(key));
  } catch {}
  restorePoint(p, local);
  cart?.restore(local?.cart);
  delivery = quest;
  delivery?.restore(local?.delivery);
  handcart = cart;
  orders = jobs;
  orders?.restore(local?.orders);
  if (
    delivery?.stage === "waiting" &&
    (orders?.delivered || orders?.bag.length || orders?.load)
  )
    delivery.cancel();
  hunts = requests;
  hunts?.restore(local?.hunts);
  collection = album;
  collection?.restore(local?.keepsakes);
  gear = inventory;
  expedition = trips;
  gear?.restore(local?.gear, local?.equipped);
  voyage = journey;
  voyage?.journey.restore(local?.voyage);
  if (voyage?.journey.built) {
    voyage.mail?.restore(local?.reach);
    voyage.forts?.restore(local?.keeps);
    voyage.flights?.restore(local?.flights);
  }
  activities = wild;
  activities?.restore(local?.activities);
  player = p;
  account.disabled = false;
  account.textContent = user ? "Sign out" : "Email sign-in";
  account.onclick = async () => {
    save();
    if (user) {
      await auth.removeUser();
      location.replace(location.pathname);
    } else if (location.origin + location.pathname === home)
      auth
        .signinRedirect({ prompt: "login" })
        .catch(() => show("Check your connection and retry"));
    else show("Sign-in is available on GitHub Pages");
  };
  if (failed) document.querySelector("dialog").showModal();
  if (!user)
    return show(
      failed
        ? "Try a fresh link in this browser"
        : "Guest · saved on this device",
    );
  if (user.profile.exp * 1000 <= Date.now())
    return show("Session expired. Sign out and back in.");
  show("Connecting…");
  const initial = [p.x, p.z];
  const { DbConnection } = await import("./bindings/index.ts");
  const offline = () => {
    ready = false;
    show("Device only · reload to reconnect");
  };
  db = DbConnection.builder()
    .withUri("wss://maincloud.spacetimedb.com")
    .withDatabaseName("special-delivery-kjhunkler")
    .withToken(user.id_token)
    .onConnect((conn) => {
      conn
        .subscriptionBuilder()
        .onError(offline)
        .onApplied(() => {
          const row = [...conn.db.mySave.iter()][0];
          if (row) {
            if (p.x !== initial[0] || p.z !== initial[1])
              return show("Online save found. Reload and wait to restore.");
            if (!voyage?.away && !activities?.away) restorePoint(p, row, true);
            rev = row.revision;
            last = JSON.stringify({ x: p.x, z: p.z });
          }
          ready = true;
          show("Connected");
          save();
        })
        .subscribe("SELECT * FROM my_save");
    })
    .onConnectError(offline)
    .onDisconnect(offline)
    .build();
}
