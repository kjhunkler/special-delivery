import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { createHash } from "node:crypto";
for (const width of [180, 192, 512])
  writeFileSync(
    "dist/" + width + ".png",
    new Resvg(readFileSync("public/bag.svg"), {
      fitTo: { mode: "width", value: width },
    })
      .render()
      .asPng(),
  );
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => (f.parentPath + "/" + f.name).replaceAll("\\", "/").slice(5))
  .sort();
const hash = createHash("sha256");
for (const f of files) hash.update(f).update(readFileSync("dist/" + f));
const worker = readFileSync("worker.js", "utf8");
writeFileSync(
  "dist/sw.js",
  'const cacheName="delivery-' +
    hash.update(worker).digest("hex").slice(0, 16) +
    '",files=' +
    JSON.stringify(files) +
    ";\n" +
    worker,
);
