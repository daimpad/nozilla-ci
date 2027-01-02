#!/usr/bin/env node
/* Musterbogen der Dinge und Tiere aus Fotos (COLLAGE.md) für scripts/build-collage.py.
     node scripts/collage/bogen-dinge.mjs <ziel.png> [Maßstab [Name …]]
   Jedes Ding steht einmal groß da, im Raster seiner Größe; wo sich etwas ändern kann, steht klein daneben, wie es dann aussieht. */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dingteile, STUFEN } from "./dingteile.mjs";

const CI = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), KERN = path.join(CI, "project", "effekte", "kern"), lies = p => fs.readFileSync(p, "utf8");
const [ziel, mass = "1", ...nur] = process.argv.slice(2);
if (!ziel) { console.error("Aufruf: node scripts/collage/bogen-dinge.mjs <ziel.png> [Maßstab [Name …]]"); process.exit(2); }
const orte = [CI, path.join(execFileSync("npm", ["root", "-g"], { encoding: "utf8", shell: process.platform === "win32" }).trim(), "x")];
let pw; for (const o of orte) try { pw ??= createRequire(path.join(o, "x.js"))("playwright"); } catch { /* weiter */ }
if (!pw) throw new Error("Playwright fehlt: npm install -g playwright && npx playwright install chromium");
const b = await pw.chromium.launch(), seite = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await seite.setContent(`<style>@font-face{font-family:"Space Mono";font-weight:700;src:url(data:font/ttf;base64,${fs.readFileSync(path.join(CI, "project", "fonts", "SpaceMono-Bold.ttf")).toString("base64")})}body{margin:0;background:#FFFEE5}svg{display:block}</style><div id="b"></div>`);
for (const s of ["kern.js", "requisit.js", ...fs.readdirSync(KERN).filter(d => d.startsWith("requisiten-collage")).sort()]) await seite.addScriptTag({ content: lies(path.join(KERN, s)) });
const teile = await seite.evaluate(nur => COLLAGEDING.namen.filter(n => !nur.length || nur.includes(n)).flatMap(n => REQUISIT["collage:" + n].teile), nur);
for (const s of STUFEN) await seite.evaluate(([s, t]) => COLLAGEDING.lade(s, t), [s, dingteile(s, teile)]);
const hoch = await seite.evaluate(async ([mass, nur]) => {
  const B = 480, H = 400, SP = 4, namen = COLLAGEDING.namen.filter(n => !nur.length || nur.includes(n)), defs = []; let s = "";
  namen.forEach((n, i) => {
    const R = REQUISIT["collage:" + n], x = i % SP * B, y = Math.floor(i / SP) * H, w = Object.keys(R.werte)[0], h0 = R.hoch ? R.hoch(R.werte) : R.h;
    const male = (k, cx, unten, o) => { const st = COLLAGEDING.stufe(Math.max(R.b, h0) * k * mass); defs.push(["collage:" + n, st]); return `<g transform="translate(${cx} ${unten})">${R.zeichne(requisitStift(k, {}), { ...R.werte, ...o, stufe: st })}</g>`; };
    const k = Math.min((w ? 250 : 400) / R.b, 300 / h0), k2 = Math.min(150 / R.b, 150 / h0);
    s += male(k, x + (w ? 165 : B / 2), y + 335, {}) + (w || R.probe ? male(k2, x + 385, y + 335, R.probe || { [w]: w === "menge" ? 2 : ["hoerer", "blatt", "offen", "stoecke"].includes(w) || n === "kuhgrast" ? 1 : -1, ...(n === "trommel" ? { schlag: 1 } : {}), ...(n === "fax" ? { hoerer: 1 } : {}) }) : "")
      + `<text x="${x + B / 2}" y="${y + 378}" text-anchor="middle" font-family="Space Mono" font-weight="700" font-size="20">collage:${n}</text>`;
  });
  const hoch = Math.ceil(namen.length / SP) * H + 20;
  document.getElementById("b").innerHTML = `<svg width="${B * SP * mass}" height="${hoch * mass}" viewBox="0 0 ${B * SP} ${hoch}"><defs>${COLLAGEDING.defs(defs)}</defs>${s}</svg>`;
  await document.fonts.ready; return hoch * mass;
}, [+mass, nur]);
await seite.setViewportSize({ width: Math.round(1920 * mass), height: Math.round(hoch) });
await seite.waitForTimeout(300);
await seite.screenshot({ path: ziel });
await b.close();
