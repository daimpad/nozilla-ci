#!/usr/bin/env node
/* Zeichnet für die Bibliotheksseite (scripts/build-bibliothek.py), was nur als JavaScript vorliegt, ohne Browser:

     node scripts/bibliothek-bilder.mjs collage       Collagefiguren (COLLAGE.md): {name: {nr, text, hoch, bilder: {Lage: svg}}}
     node scripts/bibliothek-bilder.mjs teile         ihre Schnipsel: {name: {kasten, svg}}
     node scripts/bibliothek-bilder.mjs haende        die große Hand aus Papier: {haltung: {aermel: svg}}
     node scripts/bibliothek-bilder.mjs requisiten    Requisiten (HANDLUNG.md): {defs, alle: {name: {zweck, gruppe, defs, kasten, folgen: {Bezeichnung: [svg, …]}}}}

   Ergebnis ist JSON auf der Standardausgabe; jedes svg ist der Inhalt eines <svg>, der Fußpunkt liegt bei (0, 0). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const KERN = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), "project", "effekte", "kern");
const c = vm.createContext({ document: {}, Image: function () {}, console });
for (const d of ["kern.js", ...fs.readdirSync(KERN).filter(d => d.endsWith(".js") && !["kern.js", "lies.js", "szenen.js"].includes(d)).sort()])
  vm.runInContext(fs.readFileSync(path.join(KERN, d), "utf8"), c, { filename: d });
const aus = n => vm.runInContext(n, c), COLLAGE = aus("COLLAGE");
const lade = s => COLLAGE.lade(s, JSON.parse(fs.readFileSync(path.join(KERN, "..", "collage", `teile-${s}.json`), "utf8")));

/* Aus <defs> nur, was die Zeichnung wirklich benutzt: Jede Figur bringt sonst alle Mienen, Hände und die Rückseite mit */
function mitBildern(svg, defs) {
  const teile = new Map([...defs.matchAll(/<polygon id="([^"]+)"[^>]*\/>|<(g|clipPath) id="([^"]+)"[^>]*>.*?<\/\2>/g)].map(m => [m[1] || m[3], m[0]]));
  const da = new Set(), suche = s => { for (const [, a, b] of s.matchAll(/href="#([^"]+)"|url\(#([^)]+)\)/g)) { const n = a || b; if (da.has(n) || !teile.has(n)) continue; da.add(n); suche(teile.get(n)); } };
  suche(svg);
  return `<defs>${[...da].map(n => teile.get(n)).join("")}</defs>${svg}`;
}

/* Kasten [x0, y0, x1, y1] um alles Gezeichnete: Eckpunkte und Stützpunkte durch alle Verschiebungen, Drehungen und Maßstäbe gerechnet.
   Ausgeschnittenes zählt ganz mit, der Kasten wird also höchstens zu groß */
function kasten(svg) {
  let M = [1, 0, 0, 1, 0, 0];
  const stapel = [], k = [Infinity, Infinity, -Infinity, -Infinity], mal = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const um = t => [...(t || "").matchAll(/(\w+)\(([^)]*)\)/g)].reduce((m, [, art, z]) => {
    const v = z.trim().split(/[\s,]+/).map(Number), r = (v[0] || 0) * Math.PI / 180;
    if (art === "translate") return mal(m, [1, 0, 0, 1, v[0], v[1] || 0]);
    if (art === "scale") return mal(m, [v[0], 0, 0, v[1] ?? v[0], 0, 0]);
    if (art === "skewX") return mal(m, [1, 0, Math.tan(r), 1, 0, 0]);
    if (art === "matrix") return mal(m, v);
    if (art !== "rotate") throw new Error(`Umformung ${art} kennt das Skript nicht`);
    const d = [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0];
    return v.length > 1 ? mal(mal(mal(m, [1, 0, 0, 1, v[1], v[2]]), d), [1, 0, 0, 1, -v[1], -v[2]]) : mal(m, d);
  }, M);
  const innen = svg.replace(/<(defs|clipPath|mask|pattern)\b.*?<\/\1>/gs, "");
  for (const [, zu, tag, rest, leer] of innen.matchAll(/<(\/?)([\w]+)((?:"[^"]*"|[^">])*?)(\/?)>/g)) {
    if (zu) { if (tag === "g") M = stapel.pop(); continue; }
    const a = Object.fromEntries([...rest.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]])), n = (w, v = 0) => a[w] === undefined ? v : +a[w], alt = M, N = a.transform ? um(a.transform) : M;
    if (tag === "g") { if (!leer) { stapel.push(alt); M = N; } continue; }
    const w = a.stroke && a.stroke !== "none" ? n("stroke-width", 1) / 2 : 0, p = [], feld = (x0, y0, x1, y1) => p.push([x0 - w, y0 - w], [x1 + w, y0 - w], [x1 + w, y1 + w], [x0 - w, y1 + w]), punkt = (x, y) => feld(x, y, x, y);
    if (tag === "rect" || tag === "image") feld(n("x"), n("y"), n("x") + n("width"), n("y") + n("height"));
    else if (tag === "circle") feld(n("cx") - n("r"), n("cy") - n("r"), n("cx") + n("r"), n("cy") + n("r"));
    else if (tag === "ellipse") feld(n("cx") - n("rx"), n("cy") - n("ry"), n("cx") + n("rx"), n("cy") + n("ry"));
    else if (tag === "line") { punkt(n("x1"), n("y1")); punkt(n("x2"), n("y2")); }
    else if (tag === "polygon" || tag === "polyline") { const v = a.points.trim().split(/[\s,]+/).map(Number); for (let i = 0; i + 1 < v.length; i += 2) punkt(v[i], v[i + 1]); }
    else if (tag === "path") {
      let x = 0, y = 0, x0 = 0, y0 = 0;
      for (const [, b, z] of a.d.matchAll(/([a-zA-Z])([^a-zA-Z]*(?:e-?\d+[^a-zA-Z]*)*)/g)) {
        const v = (z.match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number), B = b.toUpperCase(), rel = b !== B, X = q => rel ? x + q : q, Y = q => rel ? y + q : q;
        if (B === "Z") { x = x0; y = y0; continue; }
        const je = { M: 2, L: 2, T: 2, H: 1, V: 1, Q: 4, S: 4, C: 6, A: 7 }[B];
        for (let i = 0; i + je <= v.length; i += je) {
          if (B === "H") x = X(v[i]); else if (B === "V") y = Y(v[i]);
          else {
            const l = v.slice(i, i + je);
            if (B !== "A") for (let j = 0; j + 1 < je - 2; j += 2) punkt(X(l[j]), Y(l[j + 1]));
            [x, y] = [X(l[je - 2]), Y(l[je - 1])];
            if (B === "M" && !i) { x0 = x; y0 = y; }
          }
          punkt(x, y);
        }
      }
    } else if (tag === "text") { const g = n("font-size", 30); feld(n("x") - g * 2, n("y") - g, n("x") + g * 2, n("y") + g * 0.3); }
    for (const [x, y] of p) { const u = N[0] * x + N[2] * y + N[4], v = N[1] * x + N[3] * y + N[5]; k[0] = Math.min(k[0], u); k[1] = Math.min(k[1], v); k[2] = Math.max(k[2], u); k[3] = Math.max(k[3], v); }
  }
  return k;
}

const STAND = [{ fuss: [40, 0] }, { fuss: [-44, 0] }], HAENGT = [{ winkel: [8, 14] }, { winkel: [-6, 12] }];
/* Lagen der Collagefiguren: Name auf der Seite, Haltung für COLLAGE.stelle */
const LAGEN = {
  "von vorn": {}, "von hinten": { hinten: true },
  "zeigt": { arme: [{ zu: [-150, -300], hand: "zeigt" }, HAENGT[1]] },
  "offene Hand": { arme: [{ zu: [-105, -250], hand: "offen" }, HAENGT[1]] },
  "geht": { lehne: 4, beine: [{ fuss: [-85, 0] }, { fuss: [95, 0], winkel: 22 }], arme: [{ winkel: [-22, 18] }, { winkel: [24, 22] }] },
  "froh": { miene: { mund: "lacht", brauen: "hoch" } }, "staunt": { miene: { mund: "o", brauen: "weit" }, staunen: 1 },
  "skeptisch": { miene: { mund: "ruhig", brauen: "skeptisch" } }, "sorgt sich": { miene: { mund: "ernst", brauen: "sorge" } },
  "verärgert": { miene: { mund: "ernst", brauen: "aerger" } }, "Augen zu": { miene: { mund: "ruhig", lid: "zu" } }
};

const ARTEN = {
  collage() {
    lade("mittel");
    return Object.fromEntries(Object.entries(aus("COLLAGE_STIL")).map(([n, s]) => {
      const defs = COLLAGE.defs([[n, "mittel"]]);
      return [n, { nr: s.nr, text: s.text, hoch: COLLAGE.masse(n).hoch, bilder: Object.fromEntries(Object.entries(LAGEN).map(([l, p]) => {
        const q = { x: 0, stufe: "mittel", beine: STAND, arme: HAENGT, ...p };
        return [l, mitBildern(COLLAGE.stelle(n, q).svg, defs)];
      })) }];
    }));
  },
  teile() {
    lade("mittel");
    return Object.fromEntries(Object.entries(COLLAGE.TEILE.mittel).map(([n, t]) => {
      const p = L => L.map(q => q[0] / 2 + "," + q[1] / 2).join(" ");
      return [n, { kasten: [0, 0, t.b / 2, t.h / 2], svg: (t.s.length ? `<polygon points="${p(t.s)}" fill="#FFF" stroke="#000" stroke-width="5" stroke-linejoin="round"/>` : "")
        + `<image width="${t.b / 2}" height="${t.h / 2}" href="data:image/png;base64,${t.png}"/>` }];
    }));
  },
  haende() {
    lade("gross");
    const namen = Object.keys(COLLAGE.TEILE.gross).filter(n => n.startsWith("hand-")).map(n => n.slice(5)), aermel = namen.filter(n => n.startsWith("aermel-")).map(n => n.slice(7));
    return Object.fromEntries(namen.filter(n => !n.startsWith("aermel-")).map(art => [art, Object.fromEntries(aermel.map(a =>
      [a, `<defs>${COLLAGE.handDefs(art, a)}</defs>` + COLLAGE.hand({ art, aermel: a, zu: [0, 0], dreh: art === "offen" ? 90 : 25 })]))]));
  },
  requisiten() {
    for (const s of ["gross", "mittel", "klein"]) aus("COLLAGEDING").lade(s, JSON.parse(fs.readFileSync(path.join(KERN, "..", "collage", `dinge-${s}.json`), "utf8")));
    /* Zum Messen steht ein Schnipsel als Rechteck da */
    const schnipsel = aus("COLLAGEDING").TEILE.mittel, flach = s => s.replace(/<use href="#cd-m-([^"]+)"[^>]*transform="([^"]*)"\/>/g, (_, n, t) => `<g transform="${t}"><rect width="${schnipsel[n].b / 2}" height="${schnipsel[n].h / 2}"/></g>`);
    const R = aus("REQUISIT"), stift = aus("requisitStift"), weich = k => k * k * (3 - 2 * k), r = {};
    for (const [name, q] of Object.entries(R)) {
      const ein = { ...q.werte, text: "WORT", rueck: "HINTEN", f: 0, ...(q.teile ? { stufe: "mittel" } : {}) };
      const zeichne = o => [].concat(q.zeichne(stift(1.3, { nah: false, gruen: false, name, melde: () => 0 }), { ...ein, ...o })).join("");
      const grund = zeichne({}), folgen = { Grundform: [grund] };
      const rueck = zeichne({ hinten: true });
      if (rueck !== grund) folgen["Rückseite"] = [rueck];
      /* Was sich ändern kann, als Bewegung: Die meisten Werte laufen von 0 bis 1 (KATALOG-REQUISITEN.md) */
      for (const [w, v] of Object.entries(q.werte || {})) {
        if (v !== 0 && v !== 1) continue;
        const weg = Array.from({ length: 21 }, (_, i) => zeichne({ [w]: v + (1 - 2 * v) * weich(i / 20) }));
        if (new Set(weg).size > 1) folgen[w] = [...Array(12).fill(weg[0]), ...weg, ...Array(30).fill(weg[20]), ...weg.slice().reverse()];
      }
      const k = [...new Set(Object.values(folgen).flat())].map(s => kasten(flach(s))).filter(k => k[0] < Infinity);
      r[name] = { zweck: q.zweck, gruppe: q.gruppe, ...(q.teile ? { defs: aus("COLLAGEDING").defs([[name, "mittel"]]) } : {}), folgen, kasten: [0, 1, 2, 3].map(i => Math[i < 2 ? "min" : "max"](...k.map(e => e[i]))) };
    }
    return { defs: stift.defs, alle: r };
  }
};
const art = process.argv[2];
if (!ARTEN[art]) { console.error(`Aufruf: node scripts/bibliothek-bilder.mjs ${Object.keys(ARTEN).join("|")}`); process.exit(2); }
/* Auf ein Rohr schreibt process.stdout nicht am Stück: Erst wenn alles durch ist, endet das Skript */
process.stdout.write(JSON.stringify(ARTEN[art]()));
