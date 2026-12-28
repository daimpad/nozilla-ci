#!/usr/bin/env node
/* Bewegungen der beweglichen Hausfigur (project/effekte/kern/mensch.js) als Bildfolgen, mit Prüfung von Füßen, Händen und Ellbogen.

     node scripts/build-mensch.mjs           project/mensch/<bewegung>.svg schreiben
     node scripts/build-mensch.mjs --check   prüfen, ob sie aktuell sind und die Figur sich richtig bewegt */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const CI = path.dirname(path.dirname(fileURLToPath(import.meta.url))), KERN = path.join(CI, "project", "effekte", "kern"), ZIEL = path.join(CI, "project", "mensch");
const c = vm.createContext({ document: {}, Image: function () {}, console });
for (const d of ["kern.js", "mensch.js", "natur.js"]) vm.runInContext(fs.readFileSync(path.join(KERN, d), "utf8"), c, { filename: d });
const { MENSCH, NATUR } = vm.runInContext("({ MENSCH, NATUR })", c), pruefen = process.argv.includes("--check"), fehler = [], Y = 400;
const boden = (x, b) => `<path d="M${x - b} ${Y}H${x + b}" stroke="#000" stroke-width="2"/>`, reihe = (n, w, bild, mit = true) => [n * w + 40, 460, Array.from({ length: n }, (_, i) => (mit ? boden(20 + w * (i + .5), w * .42) : "") + bild(i / (n - 1), 20 + w * (i + .5), i)).join("")];
const gehen = (lauf, blick) => o => MENSCH.gang(o, { von: [0, 0], bis: blick === 45 ? [380, 190] : [420, 0], g: 3, lauf, blick });
const folge = (gang, n) => { const d = gang(0).dauer; return reihe(n, 190, (u, x) => { const a = gang(u * d); return `<g transform="translate(${x - a.x} ${Y - a.y})">${MENSCH.zeichne({ g: 3, ...a })}</g>`; }); };
const BILDER = {
  gehen: folge(gehen(false), 10), laufen: folge(gehen(true), 10), "gehen-schraeg": folge(gehen(false, 45), 10),
  beugen: reihe(8, 200, (u, x) => MENSCH.zeichne({ x: x - 30, y: Y, g: 3, blick: 90, ...MENSCH.beuge(u), arme: [0, 6].map(d => ({ zu: [x + 34 + d - 6 * u, Y - 150 + 138 * u] })) })),
  springen: reihe(10, 180, (u, x) => MENSCH.zeichne({ g: 3, mund: "froh", ...MENSCH.sprung(u, 16, { x, y: Y, blick: 90 }) })),
  haengen: reihe(8, 220, (u, x) => `<path d="M${x - 100} 90H${x + 100}" stroke="#000" stroke-width="6"/>` + MENSCH.zeichne({ g: 3, ...MENSCH.haengt([[x - 72, 90], [x + 72, 90]], u * 54) }), false),
  klettern: reihe(8, 220, (u, x) => NATUR.leiter(x, Y + 20, 20) + MENSCH.zeichne({ g: 2.8, ...MENSCH.leiter(u * 76, { x, y: Y - 18, sprosse: 38, g: 2.8, breit: 25 }) }), false),
  freude: reihe(8, 190, (u, x, i) => MENSCH.zeichne({ x, y: Y, g: 3, blick: [0, 0, 0, 0, 45, 45, 90, 90][i], ...MENSCH.freude(i * 6, { blick: [0, 0, 0, 0, 45, 45, 90, 90][i] }) })) };

const dateien = Object.fromEntries(Object.entries(BILDER).map(([n, [b, h, s]]) => [`${n}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${h}" width="${b}" height="${h}"><rect width="100%" height="100%" fill="#FFFEE5"/>${s}</svg>\n`]));
if (pruefen) {
  const gleich = (a, b) => { const z = /-?\d+(?:\.\d+)?/g, x = a.match(z) || [], y = b.match(z) || []; return a.replace(z, "#") === b.replace(z, "#") && x.every((v, i) => Math.abs(v - y[i]) <= 0.21); };
  for (const [d, neu] of Object.entries(dateien)) {
    const p = path.join(ZIEL, d);
    if (/NaN|undefined|Infinity/.test(neu)) fehler.push(`${d}: ungültiger Wert`);
    if (!fs.existsSync(p) || !gleich(fs.readFileSync(p, "utf8").replaceAll("\r\n", "\n"), neu)) fehler.push(`project/mensch/${d} ist nicht aktuell: node scripts/build-mensch.mjs ausführen und committen`);
  }
  for (const d of fs.existsSync(ZIEL) ? fs.readdirSync(ZIEL) : []) if (!dateien[d]) fehler.push(`project/mensch/${d} gehört zu keiner Bewegung`);
  /* Gehen: Ein Fuß, der flach steht, rückt nicht; Anfang und Ende liegen auf den bestellten Punkten */
  for (const lauf of [false, true]) for (const [von, bis] of [[[0, 0], [430, 0]], [[430, 0], [0, 0]], [[0, 0], [360, 180]]]) {
    const g = f => MENSCH.gang(f, { von, bis, g: 3, lauf }), n = g(0).dauer, name = `gang ${lauf ? "laufen" : "gehen"} ${von} → ${bis}`;
    for (let f = 1; f <= n; f++) for (const i of [0, 1]) {
      const a = g(f - 1).beine[i], b = g(f).beine[i];
      if (a.winkel === 0 && b.winkel === 0 && Math.hypot(a.fuss[0] - b.fuss[0], a.fuss[1] - b.fuss[1]) > .3) fehler.push(`${name}, Bild ${f}: der stehende Fuß rutscht`);
      if ((b.fuss[0] - a.fuss[0]) * Math.sign(bis[0] - von[0]) < -.3) fehler.push(`${name}, Bild ${f}: der Fuß geht rückwärts`);
    }
    if (Math.hypot(g(0).x - von[0], g(0).y - von[1]) > .1 || Math.hypot(g(n).x - bis[0], g(n).y - bis[1]) > .1) fehler.push(`${name}: Anfang oder Ende stimmt nicht`);
  }
  /* Greifen: Die Hand liegt auf dem Ziel, und schräg und im Profil beugt der Ellbogen nur nach vorn */
  for (const blick of [0, 45, 90, 135, 180, 225, 270, 315]) for (let x = -60; x <= 60; x += 20) for (let y = -250; y <= -90; y += 20) {
    const s = MENSCH.stelle({ x: 0, y: 0, g: 3, blick, arme: [{ zu: [x, y] }, { zu: [x, y] }] }), st = Math.sin(blick * Math.PI / 180);
    for (const i of [0, 1]) {
      const d = Math.hypot(s.haende[i][0] - x, s.haende[i][1] - y), nah = Math.hypot(x - s.schulter[i][0], y - s.schulter[i][1]);
      if (nah > 24 && nah < 96 && d > 1.5) fehler.push(`Hand ${i} in ${blick}° liegt ${d.toFixed(1)} neben ${x}, ${y}`);
      if (Math.abs(st) > .5 && s.arme[i][1] < -1) fehler.push(`Ellbogen ${i} in ${blick}° knickt bei ${x}, ${y} nach hinten`);
    }
  }
  /* Halten im Profil: Vor dem Ding ist nur die nahe Hand zu sehen, die ferne liegt dahinter */
  for (const [blick, r] of [[90, 1], [270, -1]]) for (const y of [-150, -120]) {
    const hand = [r * 40, y], vorn = arme => MENSCH.stelle({ x: 0, y: 0, g: 3, blick, ding: "@@", arme }).svg.split("@@")[1], beide = [{ zu: hand }, { zu: [hand[0], y + 20] }], nah = blick === 90 ? 0 : 1;
    if (vorn(beide) !== vorn(beide.map((a, i) => i === nah ? a : { ...a, lage: "hinten" }))) fehler.push(`Halten in ${blick}° auf ${y}: die ferne Hand liegt vor dem Ding`);
    if (vorn(beide) === "") fehler.push(`Halten in ${blick}° auf ${y}: die nahe Hand fehlt vor dem Ding`);
  }
} else {
  fs.mkdirSync(ZIEL, { recursive: true });
  for (const [d, inhalt] of Object.entries(dateien)) { fs.writeFileSync(path.join(ZIEL, d + ".partial"), inhalt); fs.renameSync(path.join(ZIEL, d + ".partial"), path.join(ZIEL, d)); }
}
if (fehler.length) { console.error(`✗ Bewegliche Figur (${fehler.length}):\n  ` + fehler.slice(0, 12).join("\n  ")); process.exit(1); }
console.log(`✓ Bewegliche Figur: ${Object.keys(dateien).length} Bewegungen${pruefen ? ", Füße, Hände und Ellbogen geprüft" : ""}`);
