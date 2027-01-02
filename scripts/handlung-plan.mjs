#!/usr/bin/env node
/* Plant Handlungen (HANDLUNG.md) ohne Browser und zeichnet sie zur Probe:

     node scripts/handlung-plan.mjs < auftrag.json
     Auftrag:  [{"stueck": {…}, "zeiten": {"ab": [Bild oder null je Handlung], "viertel": [Bild, …]}, "koepfe": [Name, …]}, …]
     Ergebnis: [{"n": Bilder, "tut": [{i, ab, treffer, ende, klang}], "fehler": [Sätze], "wer": [Namen der Köpfe]}, …]

     node scripts/handlung-plan.mjs --requisiten    alle Requisiten mit Zweck, Maß, Griff und Werten (KATALOG-REQUISITEN.md)

   Gemeldet wird auch, was erst beim Zeichnen auffällt: zu kleine Schrift, ein ungültiger Wert. scripts/effekte.py ruft das Skript auf. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const KERN = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), "project", "effekte", "kern");
const stamm = {}, doppelt = [];
const c = vm.createContext({ document: {}, Image: function () {}, console });
for (const d of ["kern.js", ...fs.readdirSync(KERN).filter(d => d.endsWith(".js") && !["kern.js", "lies.js", "szenen.js"].includes(d)).sort()]) {
  vm.runInContext(fs.readFileSync(path.join(KERN, d), "utf8"), c, { filename: d });
  /* Alle Requisiten teilen sich einen Namensraum; ohne diese Prüfung gewönne still die zuletzt geladene Datei */
  if (d.startsWith("requisiten-")) for (const [n, r] of Object.entries(vm.runInContext("REQUISIT", c))) { if (stamm[n] && stamm[n][0] !== r) doppelt.push(`${n}: steht in ${stamm[n][1]} und in ${d}`); if (stamm[n]?.[0] !== r) stamm[n] = [r, d]; }
}
/* Die Schnipsel der Collagefiguren (COLLAGE.md) nur, wenn eine vorkommt: Aus ihnen kommen Maße und Gelenke */
let collage = false;
function ladeCollage() {
  if (collage) return; collage = true;
  const lade = vm.runInContext("COLLAGE.lade", c);
  for (const s of ["gross", "mittel", "klein"]) lade(s, JSON.parse(fs.readFileSync(path.join(KERN, "..", "collage", `teile-${s}.json`), "utf8")));
}
/* Dinge und Tiere aus Fotos (COLLAGE.md) ebenso */
let dinge = false;
function ladeDinge() {
  if (dinge) return; dinge = true;
  const lade = vm.runInContext("COLLAGEDING.lade", c);
  for (const s of ["gross", "mittel", "klein"]) lade(s, JSON.parse(fs.readFileSync(path.join(KERN, "..", "collage", `dinge-${s}.json`), "utf8")));
}
c.probe = ({ stueck, zeiten }) => {
  if ((stueck.dinge || []).some(d => String(d.art).startsWith("collage:"))) ladeDinge();
  if (stueck.papierhand || (stueck.figuren || []).some(f => f.collage)) ladeCollage();
  /* Der Kopf ändert am Plan nichts; ein leerer genügt */
  const wer = [...new Set((stueck.figuren || []).map(f => f.aussehen ? f.aussehen.join("+") : f.wer || "").filter(Boolean))];
  const H = vm.runInContext("HANDLUNG", c).plane(stueck, zeiten || {}), koepfe = vm.runInContext("KOPF", c);
  for (const n of wer) koepfe[n] ??= Object.fromEntries([0, 45, 90, 135, 180, 225, 270, 315].map(r => [r, ["", ""]]));
  const fehler = H.fehler;
  let gruen = false;
  for (let f = 0; f < H.n; f += Math.max(1, Math.min(6, H.n - 1 - f))) {
    const bild = H.bild(f), x = bild.match(/.{0,50}(NaN|undefined|Infinity).{0,20}/);
    gruen ||= bild.includes("#00FF9C");
    if (x) { fehler.push(`Bild ${f}: ungültiger Wert ${x[0]}`); break; }
    if (f === H.n - 1) break;
  }
  if (stueck.gruen && !gruen && !fehler.length) fehler.push(`gruen: „${stueck.gruen}“ zeigt nirgends Grün. Möglich sind Dinge mit einer grünen Stelle (KATALOG-REQUISITEN.md), stift, haken und strich`);
  return { n: H.n, tut: H.tut, fehler, wer };
};
if (process.argv[2] === "--requisiten") {
  ladeDinge();
  const R = vm.runInContext("REQUISIT", c), aus = {};
  const stift = vm.runInContext("requisitStift", c), fehler = [...doppelt];
  /* Jedes Ding zur Probe mit den Grenzen seiner Werte: Was zeigt Text, Rückseite und Grün? */
  for (const [name, r] of Object.entries(R)) {
    const zeichne = (o, gruen) => { const s = [].concat(r.zeichne(stift(1.3, { nah: false, gruen, name, melde: () => 0 }), { ...r.werte, f: 0, gruen, ...o })).join(""); if (/NaN|undefined/.test(s)) fehler.push(`${name}: ${s.match(/.{0,50}(NaN|undefined).{0,20}/)[0]}`); return s; };
    const alle = [{}, ...Object.entries(r.werte || {}).flatMap(([w, v]) => typeof v === "number" ? [{ [w]: 0 }, { [w]: 1 }, { [w]: 0.5 }] : [])];
    for (const f of ["zweck", "gruppe", "b", "h", "griff"]) if (r[f] === undefined) fehler.push(`${name}: ${f} fehlt`);
    aus[name] = { zweck: r.zweck, gruppe: r.gruppe, b: r.b, h: r.h, griff: r.griff, werte: r.werte || {}, in: !!r.in, sitz: !!r.sitz,
      text: alle.some(o => zeichne({ ...o, text: "QX" }).includes("QX")), rueck: zeichne({ hinten: true, rueck: "QX" }).includes("QX"), gruen: alle.some(o => zeichne({ ...o, text: "X" }, true).includes("#00FF9C")) };
  }
  if (fehler.length) { console.error(fehler.join("\n")); process.exit(1); }
  process.stdout.write(JSON.stringify(aus));
} else {
  const l = JSON.parse(fs.readFileSync(0, "utf8"));
  process.stdout.write(JSON.stringify(l.map(a => { try { return c.probe(a); } catch (x) { return { n: 0, tut: [], fehler: [`Das Stück lässt sich nicht planen: ${x.message}`], wer: [] }; } })));
}
