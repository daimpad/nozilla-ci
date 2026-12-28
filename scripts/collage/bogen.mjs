#!/usr/bin/env node
/* Maße und Musterbogen der Collagefiguren für scripts/build-collage.py.
     node scripts/collage/bogen.mjs                 {name: Höhe in Bildpunkten bei g 6} als JSON
     node scripts/collage/bogen.mjs <ziel.png>      dazu der Musterbogen, im Browser gezeichnet (Playwright wie in effekt-bilder.mjs) */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const CI = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), KERN = path.join(CI, "project", "effekte", "kern"), lies = p => fs.readFileSync(p, "utf8");
const skripte = ["kern.js", "collage-stile.js", "collage.js"].map(d => lies(path.join(KERN, d))), teile = lies(path.join(KERN, "..", "collage", "teile-mittel.json"));
const c = vm.createContext({ document: {}, Image: function () {}, console });
for (const s of skripte) vm.runInContext(s, c);
c.teile = JSON.parse(teile);
const hoch = vm.runInContext("COLLAGE.lade('mittel', teile); Object.fromEntries(Object.keys(COLLAGE_STIL).map(n => [n, Math.round(COLLAGE.masse(n).hoch * 95 * 6 / 640 / 5) * 5]))", c);
const ziel = process.argv[2], hoehe = 20 + Math.ceil(Object.keys(hoch).length / 7) * 545;
if (ziel) {
  const orte = [CI, path.join(execFileSync("npm", ["root", "-g"], { encoding: "utf8", shell: process.platform === "win32" }).trim(), "x")];
  let pw; for (const o of orte) try { pw ??= createRequire(path.join(o, "x.js"))("playwright"); } catch { /* weiter */ }
  if (!pw) throw new Error("Playwright fehlt: npm install -g playwright && npx playwright install chromium");
  const b = await pw.chromium.launch(), seite = await b.newPage({ viewport: { width: 1680, height: hoehe } });
  await seite.setContent(`<style>@font-face{font-family:"Space Mono";font-weight:700;src:url(data:font/ttf;base64,${fs.readFileSync(path.join(CI, "project", "fonts", "SpaceMono-Bold.ttf")).toString("base64")})}body{margin:0;background:#FFFEE5}</style><div id="b"></div>`);
  for (const s of skripte) await seite.addScriptTag({ content: s });
  await seite.evaluate(async ([t, hoehe]) => {
    COLLAGE.lade("mittel", JSON.parse(t));
    const namen = Object.keys(COLLAGE_STIL); let s = "";
    namen.forEach((n, i) => {
      const x = 120 + i % 7 * 240, y = 510 + Math.floor(i / 7) * 545;
      s += `<g transform="translate(${x} ${y}) scale(.56)">${COLLAGE.stelle(n, { x: 0, stufe: "mittel", beine: [{ fuss: [40, 0] }, { fuss: [-44, 0] }], arme: [{ winkel: [8, 14] }, { winkel: [-6, 12] }] }).svg}</g><text x="${x}" y="${y + 30}" text-anchor="middle" font-family="Space Mono" font-weight="700" font-size="17">${COLLAGE_STIL[n].nr} ${n}</text>`;
    });
    document.getElementById("b").innerHTML = `<svg width="1680" height="${hoehe}" viewBox="0 0 1680 ${hoehe}"><defs>${COLLAGE.defs(namen.map(n => [n, "mittel"]))}</defs>${s}</svg>`;
    await document.fonts.ready;
  }, [teile, hoehe]);
  await seite.waitForTimeout(300);
  await seite.screenshot({ path: ziel });
  await b.close();
}
console.log(JSON.stringify(hoch));
