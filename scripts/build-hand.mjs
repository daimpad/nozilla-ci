#!/usr/bin/env node
/* Vorlagen der großen Hand (HAND.md): zeichnet jede Haltung in jeder Ansicht mit project/effekte/kern/hand.js.

     node scripts/build-hand.mjs           project/hand/<haltung>-<ansicht>.svg und uebersicht.svg schreiben
     node scripts/build-hand.mjs --check   prüfen, ob sie aktuell sind und jeder Übergang gültige Werte gibt */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const CI = path.dirname(path.dirname(fileURLToPath(import.meta.url))), KERN = path.join(CI, "project", "effekte", "kern"), ZIEL = path.join(CI, "project", "hand");
/* Im eigenen Kontext, nicht in einem abgetrennten: dort kostet jeder Zugriff auf Math ein Vielfaches */
Object.assign(globalThis, { document: {}, Image: function () {} });
for (const d of ["kern.js", "hand.js"]) vm.runInThisContext(fs.readFileSync(path.join(KERN, d), "utf8"), { filename: d });
const { HAND, handZeichnen, handMischen } = vm.runInThisContext("({ HAND, handZeichnen, handMischen })");
const HALTUNGEN = Object.keys(HAND.HALTUNGEN), ANSICHTEN = Object.keys(HAND.ANSICHTEN), pruefen = process.argv.includes("--check");

const dateien = {}, B = 900, H = 980, svg = (b, h, inhalt) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${h}" width="${b}" height="${h}">${inhalt}</svg>\n`;
const hand = (haltung, ansicht) => handZeichnen({ haltung, ansicht, x: B / 2, y: 610, arm: 2000 }).ganz;
for (const h of HALTUNGEN) for (const a of ANSICHTEN) dateien[`${h}-${a}.svg`] = svg(B, H, hand(h, a));
dateien["uebersicht.svg"] = svg(HALTUNGEN.length * 240 + 200, ANSICHTEN.length * 270 + 70, `<rect width="100%" height="100%" fill="#FFFEE5"/><g font-family="'Space Mono', monospace" font-weight="700" font-size="22">` +
  HALTUNGEN.map((h, i) => `<text x="${320 + i * 240}" y="42" text-anchor="middle">${h}</text>`).join("") + ANSICHTEN.map((a, j) => `<text x="24" y="${210 + j * 270}">${a}</text>`).join("") + "</g>" +
  ANSICHTEN.map((a, j) => HALTUNGEN.map((h, i) => `<svg x="${200 + i * 240}" y="${70 + j * 270}" width="240" height="261" viewBox="0 0 ${B} ${H}">${hand(h, a)}</svg>`).join("")).join(""));

const fehler = [];
if (pruefen) {
  /* Zahlen dürfen in der letzten Stelle abweichen: Sinus und Kosinus sind nicht auf jedem Rechner gleich gerundet */
  const gleich = (a, b) => { const z = /-?\d+(?:\.\d+)?/g, x = a.match(z) || [], y = b.match(z) || []; return a.replace(z, "#") === b.replace(z, "#") && x.every((v, i) => Math.abs(v - y[i]) <= 0.21); };
  for (const [d, neu] of Object.entries(dateien)) {
    const p = path.join(ZIEL, d);
    if (!fs.existsSync(p) || !gleich(fs.readFileSync(p, "utf8").replaceAll("\r\n", "\n"), neu)) fehler.push(`project/hand/${d} ist nicht aktuell: node scripts/build-hand.mjs ausführen und committen`);
  }
  for (const d of fs.existsSync(ZIEL) ? fs.readdirSync(ZIEL) : []) if (!dateien[d]) fehler.push(`project/hand/${d} gehört zu keiner Haltung`);
  /* Jede Haltung geht in jede andere über, rechts und links, groß und klein */
  for (const a of HALTUNGEN) for (const b of HALTUNGEN) if (a < b) for (const [i, ansicht] of ANSICHTEN.entries()) for (const u of [0.25, 0.5, 0.75]) {
    const o = { haltung: handMischen(a, b, u), ansicht, links: i % 2 > 0, g: [0.12, 1, 2.4][i % 3], dreh: 40 * i, vor: ["daumen", 0] }, s = handZeichnen(o);
    if (/NaN|undefined|Infinity/.test(s.ganz + s.vorn + JSON.stringify(s.p))) fehler.push(`${a} → ${b}, ${ansicht}, ${u}: ungültiger Wert`);
    if (s.ganz !== handZeichnen(o).ganz) fehler.push(`${a} → ${b}, ${ansicht}, ${u}: zweimal gezeichnet, zwei Bilder`);
  }
} else {
  fs.mkdirSync(ZIEL, { recursive: true });
  for (const [d, inhalt] of Object.entries(dateien)) { fs.writeFileSync(path.join(ZIEL, d + ".partial"), inhalt); fs.renameSync(path.join(ZIEL, d + ".partial"), path.join(ZIEL, d)); }
}
if (fehler.length) { console.error("✗ Große Hand:\n  " + fehler.slice(0, 12).join("\n  ")); process.exit(1); }
console.log(`✓ Große Hand: ${HALTUNGEN.length} Haltungen in ${ANSICHTEN.length} Ansichten${pruefen ? ", alle Übergänge geprüft" : ""}`);
