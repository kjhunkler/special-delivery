import { schema, table, t, SenderError } from "spacetimedb/server";
const slot = table(
  { name: "slot", public: false },
  {
    owner: t.identity().primaryKey(),
    x: t.f64(),
    z: t.f64(),
    revision: t.u32(),
  },
);
const game = schema({ slot });
export default game;
const client = "client_035Joa68IhcorNlcoKOsnm";
export const checkpoint = game.reducer(
  { x: t.f64(), z: t.f64(), revision: t.u32() },
  (ctx, { x, z, revision }) => {
    const jwt = ctx.senderAuth.jwt;
    if (
      jwt?.issuer !== "https://auth.spacetimedb.com/oidc" ||
      !jwt.audience.includes(client) ||
      jwt.fullPayload.email_verified !== true
    )
      throw new SenderError("Sign in first");
    if (!(Math.hypot(x, z) <= 18.001)) throw new SenderError("Outside meadow");
    const old = ctx.db.slot.owner.find(ctx.sender);
    if ((old?.revision ?? 0) !== revision)
      throw new SenderError("Reload newer save");
    const row = { owner: ctx.sender, x, z, revision: revision + 1 };
    if (old) ctx.db.slot.owner.update(row);
    else ctx.db.slot.insert(row);
  },
);
export const mySave = game.view(
  { public: true },
  t.array(slot.rowType),
  (ctx) => {
    const row = ctx.db.slot.owner.find(ctx.sender);
    return row ? [row] : [];
  },
);
