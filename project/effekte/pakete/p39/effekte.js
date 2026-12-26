/* Paket 39: Sommer, Winter, Nacht und Feuer. Bauweise: EFFEKTE.md. */
"use strict";
{
/* ---- Figurenbilder: SPUR[k][name][i] liegt gepackt vor (figuren.py), hier wieder als SVG ---- */
const fertig = new Map();
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.stand !== svg) { g.stand = svg; g.innerHTML = svg; } }

/* ---- Zeichnen ---- */
const st = (w = 6, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}`;
const viereck = (x, y, b, h, fill = WEISS, w = 6, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 6, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const rund = ' stroke-linecap="round"';
const vieleck = (p, fill = WEISS, w = 6, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const kreis = (x, y, r, fill = WEISS, w = 6) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const ort = (x, y, mehr = "") => `translate(${r1(x)} ${r1(y)})${mehr}`;
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const grundflaeche = (id = "") => `${id ? `<defs>${RASTER(id)}</defs>` : ""}<rect width="${W}" height="${H}" fill="${PAPIER}"/>`;
/* weiche Kurve durch Punkte (Catmull-Rom) */
function kurve(p, zu) {
  const n = p.length, q = i => zu ? p[(i + n) % n] : p[Math.min(Math.max(i, 0), n - 1)];
  let d = "M" + ecken([p[0]]);
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    d += "C" + ecken([[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]);
  }
  return d + (zu ? "Z" : "");
}
/* Auftritt aus einem Punkt mit kleinem Überschwung */
const plopp = (f, ab, n = 12) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : haus(t) + 0.09 * Math.sin(Math.PI * t); };
const sanft = t => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };
/* Weg durch Wegpunkte [Bild, Dauer, x, y, Sprunghöhe] auf der Hauskurve */
function lauf(p, f) {
  let [, , x, y] = p[0];
  for (const [ab, n, zx, zy, h = 0] of p.slice(1)) {
    if (f < ab) break;
    const t = anteil(f, ab, n), u = h ? t : haus(t);
    x = mische(x, zx, u); y = mische(y, zy, u) - 4 * h * t * (1 - t);
  }
  return [x, y];
}

/* ---- Natur: Boden, Himmel, Wetter, Pflanzen (Pakete 38 und 39) ---- */
const bueschel = (x, y, g = 1) => `M${r1(x - 13 * g)},${r1(y)}q${r1(-2 * g)},${r1(-15 * g)} ${r1(-11 * g)},${r1(-22 * g)}M${r1(x)},${r1(y)}q${r1(2 * g)},${r1(-18 * g)} ${r1(-1 * g)},${r1(-33 * g)}M${r1(x + 13 * g)},${r1(y)}q${r1(2 * g)},${r1(-14 * g)} ${r1(11 * g)},${r1(-20 * g)}`;
const wolke = (g, fill = WEISS, w = 5) => NATUR.wolke(0, 5 * g, 34 * g, { form: Math.round(g) % 3, strich: w, fuell: fill });
const strahlen = (x, y, innen, aussen, n = 8, dreh = 0) => { let d = ""; for (let i = 0; i < n; i++) { const a = dreh + i * PI2 / n; d += `M${r1(x + innen * Math.cos(a))},${r1(y + innen * Math.sin(a))}L${r1(x + aussen * Math.cos(a))},${r1(y + aussen * Math.sin(a))}`; } return d; };
const sonne = (r = 56, dreh = 0, w = 6) => kreis(0, 0, r, WEISS, w) + strich(strahlen(0, 0, r * 1.35, r * 1.8, 8, dreh), w);
const mond = (r = 50, w = 6) => `<path d="M${r1(r * 0.35)},${r1(-r * 0.94)}A${r},${r} 0 1 0 ${r1(r * 0.35)},${r1(r * 0.94)}A${r1(r * 0.95)},${r1(r * 0.95)} 0 0 1 ${r1(r * 0.35)},${r1(-r * 0.94)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
/* Tropfen, Spitze oben, Mitte bei (x, y) */
const tropfen = (x, y, r, fill = WEISS, w = 5) => `<path d="M${r1(x)},${r1(y - 1.7 * r)}C${r1(x + 0.5 * r)},${r1(y - 0.8 * r)} ${r1(x + r)},${r1(y - 0.4 * r)} ${r1(x + r)},${r1(y + 0.15 * r)}A${r1(r)},${r1(r)} 0 0 1 ${r1(x - r)},${r1(y + 0.15 * r)}C${r1(x - r)},${r1(y - 0.4 * r)} ${r1(x - 0.5 * r)},${r1(y - 0.8 * r)} ${r1(x)},${r1(y - 1.7 * r)}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
/* Baumkrone: Bogenrand um eine Ellipse, dazu Blattstriche; phase bewegt den Rand im Wind */
function krone(cx, cy, a, b, o = {}) {
  const n = o.n || 11, p = []; for (let i = 0; i < n; i++) { const w = i * PI2 / n + (o.seed || 0) * 0.3, r = 0.93 + 0.13 * zufall(i * 7 + (o.seed || 0)); p.push([cx + a * r * Math.cos(w), cy + b * r * Math.sin(w)]); }
  let d = "M" + ecken([p[0]]); for (let i = 0; i < n; i++) { const q = p[(i + 1) % n], r = Math.hypot(q[0] - p[i][0], q[1] - p[i][1]) * 0.56; d += `A${r1(r)},${r1(r)} 0 0 1 ${ecken([q])}`; }
  let s = ""; for (let i = 0; i < (o.striche === undefined ? 9 : o.striche); i++) { const w = zufall(i * 5 + (o.seed || 0)) * PI2, r = 0.75 * Math.sqrt(zufall(i * 3 + 1 + (o.seed || 0))), x = cx + a * r * Math.cos(w), y = cy + b * r * Math.sin(w), g = Math.min(a, b) * 0.13; s += `M${r1(x - g)},${r1(y)}A${r1(g)},${r1(g)} 0 0 0 ${r1(x + g)},${r1(y)}`; }
  return `<path d="${d}Z" fill="${o.fill || WEISS}" stroke="${INK}" stroke-width="${o.w || 6}" stroke-linejoin="round"/>` + strich(s, 4, rund);
}
const DUNKEL = id => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><path d="M0,2H8M0,6H8" stroke="#000" stroke-width="2"/></pattern>`;

/* Nacht als Linienraster ohne Grund, w in Zehnteln der Deckung, je Bild einstellbar über linien(svg, id, w).
   Abstand 6: geht bei 1280, 960 und 640 Punkten Breite ganz auf, sonst entstehen beim Verkleinern Streifen. */
const NACHTLINIEN = (id, w = 3) => `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0,3H6" stroke="#000" stroke-width="${r1(w * 0.6)}"/></pattern>`;
const linien = (svg, id, w) => svg.querySelector(`[id="${id}"] path`).setAttribute("stroke-width", r1(Math.max(w * 0.6, 0)));
/* Flamme mit drei Zungen, Fuß bei (x, y), Breite b, Höhe h */
function flamme(x, y, b, h, f, fill = WEISS, w = 6, s = 0) {
  const k = (a, p) => Math.sin(f * a + p + s), a = [x - 0.34 * b + 0.07 * b * k(0.31, 1), y - h * (0.6 + 0.07 * k(0.43, 0))], c = [x + 0.04 * b + 0.1 * b * k(0.23, 2), y - h * (0.95 + 0.05 * k(0.37, 3))], e = [x + 0.38 * b + 0.07 * b * k(0.29, 4), y - h * (0.52 + 0.08 * k(0.47, 5))], v = [x - 0.17 * b, y - 0.4 * h], u = [x + 0.24 * b, y - 0.36 * h];
  const p = (q, m) => ecken([[q[0] + m[0] * b, q[1] + m[1] * h]]);
  return `<path d="M${ecken([[x - 0.3 * b, y]])}C${p([x, y], [-0.62, -0.16])} ${p(a, [-0.16, 0.24])} ${ecken([a])}C${p(a, [0.02, 0.1])} ${p(v, [-0.02, 0.05])} ${ecken([v])}C${p(v, [-0.04, -0.2])} ${p(c, [-0.06, 0.2])} ${ecken([c])}C${p(c, [0.06, 0.18])} ${p(u, [0.05, -0.12])} ${ecken([u])}C${p(u, [0.08, 0])} ${p(e, [0.02, 0.1])} ${ecken([e])}C${p(e, [0.16, 0.2])} ${p([x, y], [0.6, -0.16])} ${ecken([[x + 0.3 * b, y]])}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
}
/* Kerzenflamme, Fuß bei (0, 0) */
const licht = (h, f, fill = WEISS, w = 5) => { const s = 3 * Math.sin(f * 0.27), k = h * (1 + 0.04 * Math.sin(f * 0.41)); return `<path d="M0,0C${r1(-h * 0.44)},${r1(-h * 0.12)} ${r1(-h * 0.3 + s)},${r1(-k * 0.55)} ${r1(s)},${r1(-k)}C${r1(h * 0.3 + s)},${r1(-k * 0.55)} ${r1(h * 0.44)},${r1(-h * 0.12)} 0,0Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; };
const stern = (x, y, r, w = 4, fill = WEISS) => `<path d="M${ecken([[x, y - r]])}L${ecken([[x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]])}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
/* Schneehaufen, Mitte unten bei (x, y) */
function haufen(x, y, b, h, s = 0, fill = WEISS, w = 6) {
  if (h < 3) return ""; const n = 9, p = []; for (let i = 0; i <= n; i++) { const t = i / n; p.push([x + b * (t - 0.5), y - h * Math.pow(Math.sin(Math.PI * t), 0.8) * (0.93 + 0.14 * zufall(i * 3 + s))]); }
  return `<path d="${kurve(p)}Q${r1(x)},${r1(y + 16)} ${r1(x - b / 2)},${r1(y)}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>` + (h > 40 ? strich(`M${r1(x - b * 0.2)},${r1(y - h * 0.42)}q${r1(b * 0.05)},${r1(-h * 0.1)} ${r1(b * 0.11)},${r1(-h * 0.07)}M${r1(x + b * 0.1)},${r1(y - h * 0.6)}q${r1(b * 0.05)},${r1(-h * 0.08)} ${r1(b * 0.1)},0M${r1(x + b * 0.18)},${r1(y - h * 0.24)}h${r1(b * 0.09)}`, 4, rund) : "");
}
/* Tanne mit Schnee */
const tanne = (x, y, g, w = 5) => viereck(x - 9 * g, y - 34 * g, 18 * g, 34 * g, WEISS, w) + [[0, 78], [58, 64], [110, 48]].map(([d, b]) => vieleck([[x - b * g, y - (30 + d) * g], [x, y - (128 + d) * g], [x + b * g, y - (30 + d) * g], [x + b * 0.4 * g, y - (40 + d) * g], [x, y - (28 + d) * g], [x - b * 0.4 * g, y - (40 + d) * g]], WEISS, w)).join("");
/* Teil eines Linienzugs, u von 0 bis 1 */
function zugteil(p, u) {
  if (u <= 0) return ""; const l = []; let s = 0; for (let i = 1; i < p.length; i++) { l.push(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); s += l[i - 1]; }
  let r = s * Math.min(u, 1), d = "M" + ecken([p[0]]); for (let i = 1; i < p.length && r > 0; i++) { const t = Math.min(r / l[i - 1], 1); d += "L" + ecken([[mische(p[i - 1][0], p[i][0], t), mische(p[i - 1][1], p[i][1], t)]]); r -= l[i - 1]; }
  return d;
}

const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const feder = (f, ab, takt = 0.7, zaeh = 7) => f < ab ? 0 : Math.exp(-(f - ab) / zaeh) * Math.sin((f - ab) * takt);
const lage = (x, y, mehr = "") => `translate(${r1(x)} ${r1(y)})${mehr}`;
/* ---- Leute: eine Person mit Wegen und Haltungen, alles aus f gerechnet (Hilfe dieses Pakets, baut auf MENSCH) ----
   const wer = person({ wer, g, x, y, blick, saat, wege: [{ ab, geh: x2, lauf, takt, schritt, blick }, { ab, dreh: 90, n: 12 }],
                        haltung: [[ab, dauer, {…}], [ab, dauer, (f, p) => ({…})], …] });   wer(f) → Angaben für MENSCH
   Eine Haltung ergänzt die vorige; arme: [a, b] mit null = wie im Gang, undefined = wie zuvor. */
const steh = MENSCH.stand;
const gangdauer = (weite, { g = 3, lauf = false, takt = lauf ? 8 : 13, schritt = lauf ? 30 : 17 } = {}) => (Math.max(1, Math.round(Math.abs(weite) / (schritt * g))) + 1) * takt;
function person({ wer = "", g = 3, x: X0, y: Y0, blick = 0, saat = 1, wege = [], haltung = [], strich = 5 }) {
  return f => {
    let x = X0, y = Y0, b = blick, p = null;
    for (const l of wege) {
      if (f < l.ab) break;
      if (l.geh !== undefined) {
        const z = Array.isArray(l.geh) ? l.geh : [l.geh, y], q = MENSCH.gang(f, { ...l, von: [x, y], bis: z, g });
        if (f < l.ab + q.dauer) { p = q; break; }
        x = z[0]; y = z[1]; b = q.blick;
      } else if (l.dreh !== undefined) {
        const n = l.n || 12, u = (f - l.ab) / n, von = steh(x, y, b, g), nach = steh(x, y, l.dreh, g), d = ((l.dreh - b + 540) % 360) - 180;
        if (u < 1) {                                       // erst der eine Fuß, dann der andere
          const erster = d > 0 ? 1 : 0, beine = [0, 1].map(i => { const v = MENSCH.weich((u - (i === erster ? 0 : .42)) / .58), a = von[i].fuss, e = nach[i].fuss; return { fuss: [mische(a[0], e[0], v), mische(a[1], e[1], v) - 2.2 * g * Math.sin(Math.PI * v)], winkel: 0 }; });
          p = { x, y, blick: b + d * MENSCH.weich(u), beine, arme: [{}, {}], huefte: [0, .5 * Math.sin(Math.PI * u)] }; break;
        }
        b = (l.dreh + 360) % 360;
      }
    }
    p = { arme: [{}, {}], ...(p || { x, y, blick: b, beine: steh(x, y, b, g) }) };
    p = { wer, g, strich, mund: "laecheln", lid: MENSCH.lid(f, saat), kopf: {}, lehne: 0, kruemme: 0, huefte: [0, 0], ...p };
    const frei = p.arme;
    for (const [ab, n, h] of haltung) {
      if (f < ab) break;
      const z = typeof h === "function" ? h(f, p) : h, arme = z.arme ? [0, 1].map(i => z.arme[i] === null ? frei[i] : z.arme[i] || p.arme[i]) : p.arme;
      p = MENSCH.misch(p, { ...p, ...z, arme }, n ? MENSCH.weich((f - ab) / n) : 1);
    }
    return p;
  };
}
/* Figur zeichnen; halte(s) bekommt die Orte der Hände und gibt { ding, hinten, vorn } zurück */
const mal = (p, halte) => MENSCH.zeichne(halte ? { ...p, ...halte(MENSCH.stelle(p)) } : p);
const weichU = u => MENSCH.weich(u);
/* steigen: Fuß k tritt auf orte[k] (Bildpunkte), der Körper folgt, wenn der hintere Fuß sich löst; orte[0] ist der Stand, der letzte Ort wird vom anderen Fuß nachgeholt */
function steige(f, { ab, takt = 12, orte, g = 3, blick = 90, hub = 5 }) {
  const n = orte.length, l = [...orte, orte[n - 1]], N = n, t = Math.min(Math.max((f - ab) / takt, 0), N), k = Math.min(Math.floor(t), N - 1), u = t - k, fr = Math.sin(blick * Math.PI / 180) < 0 ? -1 : 1, o = i => l[Math.min(Math.max(i, 0), n)], nah = fr > 0 ? 0 : 1;
  const beine = [0, 1].map(i => { const mein = (k + 1) % 2 === i, ruht = mein ? o(k - 1) : o(k), v = mein ? weichU((u - .08) / .8) : 0, z = o(k + 1), hoch = Math.max(ruht[1] - z[1], 0), bogen = hub * g * Math.sin(Math.PI * v) + hoch * .25 * Math.sin(Math.PI * v); return { fuss: [mische(ruht[0], z[0], hoch ? v * v * .6 + v * .4 : v), mische(ruht[1], z[1], hoch ? Math.sin(v * Math.PI / 2) : v) - bogen - (i === nah ? 0 : 3 * g)], winkel: mein ? 24 * Math.sin(Math.PI * Math.min(v * 1.5, 1)) * (v < .67 ? 1 : 0) - 8 * Math.sin(Math.PI * Math.max(v - .67, 0) / .33) : 0 }; });
  const m = i => i < 1 ? o(0)[0] : (o(i - 1)[0] + o(i)[0]) / 2, y = mische(o(k - 1)[1], o(k)[1], weichU(u * 1.25)), sch = Math.cos(Math.PI * t) * 18 * Math.min(t, 1, N - t);
  return { x: mische(m(k), m(k + 1), weichU(u)), y, blick, beine, huefte: [0, 0], lehne: 7 * Math.min(1, t, N - t), arme: [{ winkel: [sch, 20] }, { winkel: [-sch, 20] }], dauer: N * takt, unterwegs: t > 0 && t < N };
}
/* ---- Hilfen dieses Pakets: Sitzen, Stand auf einer Fläche, Gang auf einer gebogenen Spur ---- */
/* sitzen: u 0 steht, 1 sitzt; vor: so weit liegt das Gesäß hinter den Füßen, sitz: Höhe der Sitzfläche in Bildpunkten */
const sitzend = (p, u, { vor = 48, sitz = 40 } = {}) => { const fr = Math.sin(p.blick * Math.PI / 180) < 0 ? -1 : 1; return { ...p, huefte: [mische(p.huefte[0], -fr * vor / p.g, u), mische(p.huefte[1], 21.6 - sitz / p.g, u)], lehne: (p.lehne || 0) + 30 * Math.sin(Math.PI * u) }; };
const gras = l => strich(l.map(([x, y, g = 1]) => bueschel(x, y, g)).join(""), 3.5, rund);
const ueber = (a, b, t) => ({ von: a, nach: b, t });
const spurgang = (f, o, bei) => { const q = MENSCH.gang(f, { ...o, y: 0 }), k = bei(q.x); return { ...q, x: k[0], y: k[1], beine: q.beine.map(b => { const z = bei(b.fuss[0]); return { fuss: [z[0], z[1] + b.fuss[1]], winkel: b.winkel }; }) }; };
/* Hände nah am Körper, wenn es kalt ist */
const FRIERT = [{ winkel: [34, 104], hand: "faust" }, { winkel: [30, 98], hand: "faust" }], HUEFTEN = [{ winkel: [-44, 82], hand: "faust" }, { winkel: [-40, 80], hand: "faust" }];
/* Insel im Wasser: Sand mit rundem Rand, das Wasser ist ein Becken mit Rand und Moiré, kein Horizont */
const strand = (id, f, y, tief = 170, rand = 70) => NATUR.wasser(id, f, { oben: y - 250, unten: y + tief, links: rand, rechts: 1920 - rand, welle: 7, laenge: 260, kanten: true });
const sand = (l, r, y) => `<path d="${kurve([[l, y - 30], [l + 60, y - 118], [l + 330, y - 160], [(l + r) / 2, y - 172], [r - 330, y - 162], [r - 60, y - 120], [r, y - 28], [r - 60, y + 70], [r - 340, y + 116], [(l + r) / 2, y + 124], [l + 330, y + 114], [l + 50, y + 66]], 1)}" fill="${WEISS}"${st(5)}/>` + strich([...Array(44)].map((_, i) => `M${r1(l + 90 + (r - l - 180) * zufall(i * 3))},${r1(y - 120 + 200 * zufall(i * 7 + 1))}h6`).join(""), 5, rund);
/* Umdrehen im Stand: Die Hände laufen auf gerader Bahn, die Füße setzen nacheinander um; l: [[ab, Dauer], …] */
const gedreht = (P, l) => f => { const w = l.find(([ab, n]) => f > ab && f < ab + n); return w ? { ...MENSCH.wechsel(P(w[0]), P(w[0] + w[1]), (f - w[0]) / w[1]), lid: P(f).lid } : P(f); };
/* ---- 366 Lagerfeuer --------------------------------------------------------- */
const p39feuer = {
  n: 294, Y: 800, G: 3,
  baue(svg) {
    const { Y, G } = this; this.svg = svg;
    svg.innerHTML = grundflaeche("p39f-r") + `<defs>${NACHTLINIEN("p39f-n1")}${NACHTLINIEN("p39f-n2")}</defs>` + NATUR.platte(130, 1800, Y, { tiefe: 290, dicke: 22, schraeg: .3 }) + [[250, 1.35], [430, 1], [1500, 1], [1690, 1.4]].map(([x, g]) => tanne(x, 668, g)).join("") + gras([[210, 760], [760, 700, .8], [1180, 690, .8], [300, 880], [560, 870, 1.1], [1240, 880], [1470, 860, .9], [1760, 850], [900, 885]]);
    this.nacht = neu(svg, ""); this.sterne = neu(svg, "");
    // Holzstoß rechts: genug für alle, von Anfang an zu sehen
    this.stoss = neu(svg, viereck(1550, 606, 14, 200, WEISS, 5) + viereck(1716, 606, 14, 200, WEISS, 5) + [0, 1, 2].map(i => this.scheit(1640 + (i % 2) * 8, Y - 24 - i * 46, WEISS)).join(""));
    this.gruen0 = neu(svg, "");
    // Sitzstämme, niedrig genug für angewinkelte Knie
    neu(svg, [[318, 170], [598, 170], [1312, 180]].map(([x, b]) => `<rect x="${x - b / 2}" y="${Y - 42}" width="${b}" height="38" fill="${WEISS}"${st(5)}/><ellipse cx="${x + b / 2}" cy="${Y - 23}" rx="10" ry="19" fill="${WEISS}"${st(5)}/><ellipse cx="${x + b / 2}" cy="${Y - 23}" rx="4" ry="9" fill="none"${st(3)}/>` + strich(`M${x - b * 0.42},${Y - 28}h${b * 0.3}M${x + 6},${Y - 14}h${b * 0.3}`, 3, rund)).join(""));
    this.leute = neu(svg, ""); this.feuer = neu(svg, ""); this.c = neu(svg, "");
    const warm = ph => (f => ({ arme: [0, 1].map(i => ({ winkel: [60 + i * 9 + 4 * Math.sin(f / 13 + ph + i), 10 + 5 * Math.sin(f / 11 + ph + i)], hand: "offen" })) }));
    const plan = (ab, ph) => [[0, 0, { ...warm(ph)(0), augen: "froh" }], [0, 1, warm(ph)], [ab, 12, { augen: "punkt", mund: "ruhig" }], [ab + 38, 14, { arme: FRIERT, kruemme: 12, lehne: 3, brauen: "sorge", mund: "runter" }], [ab + 60, 10, { seh: [-.7, 0], kopf: { neig: -3 }, mund: "schief" }], [ab + 84, 10, { seh: [0, 0], kopf: { neig: 4 }, mund: "runter" }], [256 + ph * 2, 12, f => ({ ...warm(ph)(f), kruemme: 0, lehne: 0, kopf: { neig: 0 }, augen: "froh", brauen: "hoch", mund: "froh" })]];
    this.A = person({ wer: "dutt", g: G, x: 366, y: Y, blick: 90, saat: 2, haltung: plan(40, 0) }); this.B = person({ wer: "bart", g: G, x: 646, y: Y, blick: 90, saat: 5, haltung: plan(46, 1) });
    // C steht auf, holt das Scheit, legt nach
    const T = this.T = { auf: 104, hin: 130 }; T.da = T.hin + gangdauer(1514 - 1264, { g: G, takt: 8, schritt: 25 }); T.dreh = T.da + 14; T.zu = T.dreh + 12; T.wirft = T.zu + gangdauer(1514 - 1190, { g: G, takt: 8, schritt: 25 }); T.brennt = T.wirft + 14;
    this.C = gedreht(person({ wer: "busch", g: G, x: 1264, y: Y, blick: 270, saat: 8, wege: [{ ab: T.auf + 14, dreh: 90, n: 12 }, { ab: T.hin, geh: 1514, takt: 8, schritt: 25 }, { ab: T.dreh, dreh: 270, n: 12 }, { ab: T.zu, geh: 1190, takt: 8, schritt: 25 }],
      haltung: [[0, 0, { ...warm(2)(0), augen: "froh" }], [0, 1, warm(2)], [42, 12, { augen: "punkt", mund: "ruhig" }], [74, 12, { arme: FRIERT, kruemme: 12, brauen: "sorge", mund: "runter" }], [T.auf, 10, { arme: [{ winkel: [24, 30] }, { winkel: [20, 34] }], kruemme: 0, brauen: "keine", mund: "ruhig" }], [T.hin, 6, { arme: [null, null] }], [T.brennt + 4, 12, f => ({ ...MENSCH.freude(f, { blick: 270 }), huefte: [0, 0] })]] }), [[T.auf + 14, 12]]);
  },
  scheit: (x, y, fill, w = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})"><rect x="-70" y="-21" width="138" height="42" fill="${fill}"${st(5)}/>${strich("M-52,-7h42M2,8h42", 3.5, rund)}<ellipse cx="68" rx="11" ry="21" fill="${WEISS}"${st(5)}/><ellipse cx="68" rx="4" ry="9" fill="none"${st(3)}/></g>`,
  zeige(f) {
    const { Y, G, T } = this, X = 975, brennt = T.brennt;
    // Glut: brennt herunter, bis nachgelegt wird
    const g = (1 - 0.8 * sanft((f - 24) / 90)) * (1 - 0.4 * sanft((f - 114) / 40)) + 0.95 * weg(f, brennt, 26);
    const R = 330 + 420 * g + 6 * Math.sin(f * 0.5) * g, d = 1 - Math.min(g, 1), rad = (r, m) => { const p = []; for (let i = 0; i < 40; i++) { const w = i * PI2 / 40; p.push([X + r * 1.25 * Math.cos(w), 740 + r * m * Math.sin(w)]); } return "M" + ecken(p.slice(0, 1)) + "L" + ecken(p.slice(1)) + "Z"; };
    linien(this.svg, "p39f-n1", 2.2 + 2.4 * d); linien(this.svg, "p39f-n2", 1 + 1.2 * d);
    this.nacht.innerHTML = `<path d="M0,0H1920V1080H0Z${rad(R * 1.25, 0.86)}" fill="url(#p39f-n1)" fill-rule="evenodd"/><path d="${rad(R * 1.25, 0.86)}${rad(R * 0.86, 0.82)}" fill="url(#p39f-n2)" fill-rule="evenodd"/>`;
    this.sterne.innerHTML = [...Array(15)].map((_, i) => { const x = 60 + 1800 * ((i * 0.381) % 1), y = 50 + 300 * zufall(i * 5 + 2), k = Math.hypot((x - X) / 1.25, (y - 740) / 0.86) > R * 1.12 ? 1 : 0; return k ? stern(x, y, 15 + 9 * zufall(i) + 2 * Math.sin(f / 9 + i * 2), 3.5) : ""; }).join("") + `<g transform="translate(330 170)">${mond(58, 5)}</g>`;
    // C und das Scheit: oben auf dem Stoß, in den Händen, im Feuer
    let c = this.C(f); const zit = f > 100 && f < brennt + 6 ? 1.3 * Math.sin(f * 2.2) : 0; if (f < T.auf + 16) c = sitzend({ ...c, x: c.x + (f < T.auf ? zit : 0) }, 1 - sanft((f - T.auf) / 14));
    const fr = Math.sin(c.blick * Math.PI / 180), oben = [1640, Y - 24 - 3 * 46], fass = weich(f, T.da - 6, 9), hebt = weich(f, T.da + 4, 10), los = T.wirft + 6, fern = [X + 4, Y - 58], buck = weich(f, T.da - 6, 9) * (1 - weich(f, T.da + 4, 9)), wurf = Math.sin(Math.PI * anteil(f, T.wirft - 3, 20));
    c = { ...c, lehne: c.lehne + 13 * buck + 20 * wurf, huefte: [c.huefte[0] - Math.sign(fr) * 2.5 * (buck + wurf), c.huefte[1] + 2 * wurf] };
    const trag = [c.x + 66 * fr, c.y - 112 + c.huefte[1] * G]; let S = [mische(oben[0], trag[0], hebt), mische(oben[1], trag[1], hebt)], sw = 0;
    const ausholt = weich(f, T.wirft - 4, 10); S = [S[0] - 26 * ausholt, S[1] + 6 * ausholt];
    const haelt = f < los ? fass : fass * (1 - weich(f, los, 8)), nahi = fr < 0 ? 1 : 0, griff = i => [S[0] + (hebt < 1 && fr > 0 ? mische(-48, 0, hebt) : 0) + (i === nahi ? -16 : 16) * fr, S[1] + 17];
    if (f >= los) { const t = Math.min((f - los) / 8, 1); S = [mische(S[0], fern[0], t), mische(S[1], fern[1], t) - 70 * t * (1 - t) * 2]; sw = -8 * t + 3 * feder(f, los + 8, .7, 5); }
    if (haelt > 0) c.arme = c.arme.map((a, i) => ueber(a, { zu: griff(i), hand: "offen", haelt: true, lage: i === nahi ? "zwischen" : undefined }, haelt));
    const holz = this.scheit(S[0], S[1], GRUEN, sw); setze(this.gruen0, f < T.da + 4 ? holz : "");
    setze(this.c, mal(c, () => ({ ding: f >= T.da + 4 && f < los ? holz : "" })) + "");
    // Feuerstelle: Steine, Scheite, Flamme
    const h = 46 + 330 * g, b = 60 + 190 * g, kreuzholz = `M${X - 100},${Y - 6}L${X + 84},${Y - 50}M${X + 100},${Y - 6}L${X - 84},${Y - 50}`;
    let s = strich(kreuzholz, 32, rund) + `<path d="${kreuzholz}" stroke="${WEISS}" stroke-width="22" stroke-linecap="round"/>`;
    s += flamme(X, Y - 34, b, h, f, WEISS, 5) + flamme(X + 4, Y - 32, b * 0.5, h * 0.5, f + 9, "url(#p39f-r)", 3.5, 2);
    if (f >= los) s += holz;
    s += [-150, -98, -40, 20, 82, 140].map(x => `<path d="M${X + x - 32},${Y + 20}q-4,-32 18,-36t34,2q18,10 12,34Z" fill="${WEISS}"${st(5)}/>`).join("");
    for (let i = 0; i < 12; i++) { const Z = 34, t = ((f + i * 11) % Z) / Z, ab = f - t * Z, viel = ab >= brennt - 6 && ab < brennt + 26; if (viel || (i < 4 && g > 0.25)) s += kreis(X + (zufall(i * 3) - 0.5) * b * (0.6 + t) + 14 * Math.sin(t * 9 + i), Y - 60 - h * 0.6 - t * 240, 7 * (1 - 0.8 * t), WEISS, 3); }
    if (g < 0.32 && f < brennt) s += strich([0, 1].map(i => { const p = []; for (let j = 0; j < 7; j++) p.push([X + (i - 0.5) * 34 + (6 + j * 3) * Math.sin(f * 0.13 - j * 0.9 + i * 2), Y - 110 - j * 36]); return kurve(p); }).join(""), 3.5, rund);
    this.feuer.innerHTML = s;
    const sitzt = p => { const q = p(f); return mal(sitzend({ ...q, x: q.x + zit }, 1)); }; setze(this.leute, sitzt(this.A) + sitzt(this.B));
  }
};

/* ---- 369 Sternbild ---------------------------------------------------------- */
const p39stern = {
  n: 240, Y: 860, G: 3.2,
  baue(svg) {
    const { Y, G } = this; svg.innerHTML = grundflaeche("p39s-r") + `<defs>${NACHTLINIEN("p39s-n", 2.4)}</defs><rect width="1920" height="1080" fill="url(#p39s-n)"/>`;
    this.himmel = neu(svg, ""); this.bild = neu(svg, "");
    neu(svg, NATUR.platte(140, 1790, Y, { tiefe: 170, dicke: 22, schraeg: .5 }) + tanne(1500, Y - 50, 0.95) + tanne(1650, Y - 34, 1.3) + gras([[240, 850], [470, 905], [760, 840, .9], [900, 910], [1120, 850], [1330, 900], [1570, 900, .9], [1740, 880]]));
    this.leute = neu(svg, "");
    // sieben Sterne des Wagens, dazu viele andere
    this.S = [[790, 250], [1170, 280], [1130, 480], [830, 470], [1310, 236], [1430, 276], [1570, 190]];
    this.andere = []; for (let i = 0; this.andere.length < 46 && i < 400; i++) { const x = 40 + 1840 * zufall(i * 7 + 1), y = 40 + 640 * zufall(i * 11 + 3); if ((x > 760 || y < 420) && [...this.S, ...this.andere].every(p => Math.hypot(p[0] - x, p[1] - y) > 84)) this.andere.push([x, y, 10 + 13 * zufall(i * 3)]); }
    // A zeichnet mit dem Finger nach, B sieht es erst nicht
    const deute = (a, b) => ({ arme: [undefined, { winkel: [a, b], hand: "zeigen" }], mund: "lachen" }), froh = ph => f => ({ ...MENSCH.freude(f + ph, { blick: 45 }), seh: [.2, -.5] });
    this.A = person({ wer: "brille", g: G, x: 300, y: Y, blick: 45, saat: 3, haltung: [[0, 0, { seh: [.4, -.9], kopf: { neig: -7 } }], [22, 12, deute(118, 6)], [48, 14, deute(104, 4)], [74, 14, deute(124, 8)], [104, 22, deute(108, 0)], [172, 14, froh(0)]] });
    this.B = person({ wer: "locke", g: G, x: 560, y: Y, blick: 45, saat: 6, haltung: [[0, 0, { seh: [.4, -.9], kopf: { neig: -6 }, brauen: "hoch", mund: "klein" }], [54, 14, { arme: [HUEFTEN[0], { winkel: [22, 128], hand: "locker" }], brauen: "skeptisch", mund: "schief" }], [144, 9, { arme: [{ winkel: [52, 60], hand: "offen" }, { winkel: [64, 50], hand: "offen" }], augen: "gross", brauen: "hoch", mund: "o", kopf: { neig: -9 } }], [178, 14, froh(9)]] });
  },
  zeige(f) {
    const S = this.S, da = 142, fk = i => 1.8 * Math.sin(f / 8 + i * 1.7);
    this.himmel.innerHTML = this.andere.map((p, i) => stern(p[0], p[1], p[2] + fk(i), 3.5)).join("");
    const L = [[S[0], S[3], S[2], S[1]], [S[0], S[1]], [S[1], S[4], S[5], S[6]]], ab = [[34, 26], [76, 16], [106, 24]];
    // rollt an, federt aus
    const r = 210 * sanft((f - 160) / 50), hub = 7 * Math.sin(Math.PI * anteil(f, 160, 52)) * Math.abs(Math.sin(f * 0.45)), k = plopp(f, da, 14); let s = "";
    if (k > 0) {
      const v = sanft((f - da) / 10), o0 = [mische(S[3][0], S[0][0], v), mische(S[3][1], S[0][1], v)], o1 = [mische(S[2][0], S[1][0], v), mische(S[2][1], S[1][1], v)]; s += vieleck([o0, o1, S[2], S[3]], WEISS, 5);
      const n = anteil(f, da + 9, 10), pkt = (a, b, c, d, u, w) => ecken([[mische(mische(a[0], b[0], u), mische(d[0], c[0], u), w), mische(mische(a[1], b[1], u), mische(d[1], c[1], u), w)]]);
      if (n > 0) s += strich([0.33, 0.66].map(t => `M${pkt(S[0], S[1], S[2], S[3], 0, t)}L${pkt(S[0], S[1], S[2], S[3], n, t)}`).join("") + [0.28, 0.72].map(t => `M${pkt(S[0], S[1], S[2], S[3], t, 0)}L${pkt(S[0], S[1], S[2], S[3], t, n)}`).join(""), 3.5);
    }
    const zug = (w, farbe) => `<path d="${L.map((p, i) => zugteil(p, anteil(f, ab[i][0], ab[i][1]))).join("")}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (f >= 34) s += zug(23, INK) + zug(13, GRUEN);
    if (k > 0) for (const p of [S[3], S[2]]) { const R = 88 * k, w = r / 88 * 180 / Math.PI; s += `<g transform="translate(${p[0]} ${p[1] + 20 * k}) rotate(${r1(w)})">${kreis(0, 0, R, WEISS, 5)}${kreis(0, 0, R * 0.78, "none", 3.5)}${strich(strahlen(0, 0, R * 0.2, R * 0.78, 8, 0.2), 5)}${kreis(0, 0, R * 0.2, WEISS, 5)}</g>`; }
    // Sterne liegen obenauf; wird einer verbunden, springt er kurz größer auf
    const wann = [34, 60, 51, 41, 114, 121, 130]; s += S.map((p, i) => k > 0 && (i === 2 || i === 3) ? stern(p[0], p[1] + 20 * k, (22 + fk(i)) * (1 - .45 * k), 4) : stern(p[0], p[1], 22 + fk(i) + 10 * weg(f, wann[i], 6) + 12 * Math.sin(Math.PI * anteil(f, wann[i], 12)), 5)).join("");
    this.bild.innerHTML = `<g transform="translate(${r1(r)} ${r1(-hub)}) rotate(${r1(f >= da ? 2.4 * Math.sin((f - da) * 0.5) * Math.exp(-(f - da) / 14) : 0)} 980 500)">${s}</g>` + (r > 20 && r < 205 ? strich([0, 1, 2].map(i => `M${r1(690 + r - i * 16)},${410 + i * 50}h${-60 - 26 * i}`).join(""), 5, rund) : "");
    setze(this.leute, mal(this.A(f)) + mal(this.B(f)));
  }
};

/* ---- 401 Schneemann im Frühling --------------------------------------------- */
const p39schnee = {
  n: 276, Y: 850, G: 3, HOCH: 240, X: 1040,
  baue(svg) {
    const { Y, G, X, HOCH } = this; svg.innerHTML = grundflaeche("p39m-r") + `<g class="himmel"></g>` + NATUR.platte(150, 1790, Y, { tiefe: 220, dicke: 22, schraeg: .4 }) + tanne(1610, Y - 70, 1.3) + tanne(1730, Y - 60, 1);
    this.himmel = svg.querySelector(".himmel"); this.gras = neu(svg, ""); this.bau = neu(svg, ""); this.b = neu(svg, ""); this.a = neu(svg, ""); this.vorn = neu(svg, "");
    this.gb = [...Array(20)].map((_, i) => [210 + zufall(i * 3 + 2) * 1500, Y - 60 + zufall(i * 5) * 130, zufall(i)]);
    // fünf Stufen, die Erbauerin geht sie hinab
    this.stufen = [0, 1, 2, 3, 4].map(i => i ? [820 - 64 * i, 64, HOCH - 48 * i] : [820, 112, HOCH]);
    this.orte = [[506, Y], ...[4, 3, 2, 1].map(i => [820 - 64 * i + 32, Y - HOCH + 48 * i]), [876, Y - HOCH]];
    const STAUNT = { augen: "gross", brauen: "hoch", mund: "o" };
    this.A = gedreht(person({ wer: "bommel", g: G, x: 506, y: Y, blick: 270, saat: 3, wege: [{ ab: 86, dreh: 45, n: 13 }], haltung: [[0, 0, { mund: "lachen" }], [88, 12, { arme: [HUEFTEN[0], { winkel: [82, 12], hand: "offen" }], mund: "froh", augen: "froh" }], [106, 9, { arme: [{ winkel: [30, 60], hand: "offen" }, { winkel: [48, 70], hand: "offen" }], ...STAUNT, seh: [.4, -.3] }], [140, 13, { arme: [{ winkel: [96, 118], hand: "offen" }, { winkel: [92, 122], hand: "offen" }], augen: "punkt", brauen: "sorge", mund: "runter", seh: [.3, 0] }], [196, 18, { arme: [{ winkel: [4, 8] }, { winkel: [2, 10] }], kopf: { neig: 13 }, kruemme: 10, seh: [.3, .7], augen: "halb" }]] }), [[86, 15]]);
    const klatscht = f => { const w = 9 * Math.sin(f * .62); return { arme: [{ winkel: [48, 52 + w], hand: "offen" }, { winkel: [48, 52 - w], hand: "offen" }], mund: "froh", augen: "froh" }; };
    this.B = person({ wer: "bob", g: G, x: 1440, y: Y, blick: 315, saat: 7, haltung: [[0, 0, klatscht(0)], [0, 1, klatscht], [92, 12, { arme: [{ winkel: [4, 12] }, { winkel: [2, 14] }], ...STAUNT, seh: [-.4, -.3] }], [150, 11, { arme: [{ winkel: [34, 62], hand: "offen" }, { winkel: [-30, 40], hand: "offen" }], augen: "punkt", brauen: "sorge", mund: "schief", kopf: { neig: -5, dy: .5 } }], [204, 16, { arme: [{ winkel: [4, 8] }, { winkel: [2, 10] }], kopf: { neig: 13 }, kruemme: 10, seh: [-.3, .7], augen: "halb", mund: "runter" }]] });
  },
  hutbild: () => `<path d="M-48,0L-43,-96Q0,-108 43,-96L48,0Z" fill="${INK}"${st(5)}/><path d="M-30,-88L-33,-42" fill="none" stroke="${WEISS}" stroke-width="3.5" stroke-linecap="round"/><path d="M-48,0L-46,-30H46L48,0Z" fill="${GRUEN}"${st(5)}/><path d="M-84,0Q0,-16 84,0Q86,16 0,18T-84,0Z" fill="${INK}"${st(5)}/><path d="M-66,5Q0,17 66,5" fill="none" stroke="${WEISS}" stroke-width="3" stroke-linecap="round"/>`,
  zeige(f) {
    const { Y, G, X, HOCH } = this, u = sanft((f - 100) / 112), hoch = 1 - u;
    // Wolke zieht ab, die Sonne kommt groß heraus
    const gr = 70 + 40 * weg(f, 86, 26); this.himmel.innerHTML = `<g transform="translate(300 210)">${f < 78 ? kreis(0, 0, gr, WEISS, 5) : sonne(gr, f / 50, 5)}</g>` + NATUR.wolke(320 - 700 * sanft((f - 64) / 54), 300, 440, { form: 0 }) + NATUR.wolke(1430 + f * 0.4, 230, 300, { form: 1 });
    this.gras.innerHTML = this.gb.map(([x, y, z], i) => { const g = weg(f, 124 + 70 * z, 30), bl = plopp(f, 200 + 30 * z, 14); if (g <= 0) return ""; let s = strich(bueschel(x, y, (0.7 + 0.5 * z) * g), 3.5, rund); if (i % 2 && bl > 0) s += strich(`M${r1(x + 26)},${r1(y)}v${r1(-44 * bl)}`, 3.5) + [0, 1, 2, 3, 4].map(j => kreis(x + 26 + 12 * bl * Math.cos(j * 1.257), y - 48 * bl + 12 * bl * Math.sin(j * 1.257), 8 * bl, WEISS, 3)).join("") + kreis(x + 26, y - 48 * bl, 5 * bl, INK, 0); return s; }).join("");
    // Pfütze wächst
    const pf = sanft((f - 114) / 100); let s = pf > 0.02 ? NATUR.moire("p39m-w", f, { tempo: .8 }) + `<path d="${kurve([[X - 400 * pf, Y + 8], [X - 240 * pf, Y - 26 * pf], [X, Y - 34 * pf], [X + 210 * pf, Y - 24 * pf], [X + 290 * pf, Y + 10], [X + 170 * pf, Y + 34 * pf], [X - 90 * pf, Y + 38 * pf], [X - 320 * pf, Y + 30 * pf]], 1)}" fill="url(#p39m-w)"${st(5)}/>` : "";
    // Treppe aus Schneeblöcken und Kugeln sacken zusammen
    const stufe = (x, b, h, i) => { const v = Math.max(hoch * 1.1 - 0.1 - 0.04 * i, 0), hh = h * Math.pow(v, 0.8), r = Math.min(6 + 80 * u, hh * 0.9, b / 2), a = 22 * u; return hh < 6 ? "" : `<path d="M${r1(x - a)},${Y}L${r1(x)},${r1(Y - hh + r)}Q${r1(x)},${r1(Y - hh)} ${r1(x + r)},${r1(Y - hh)}H${r1(x + b - r)}Q${r1(x + b)},${r1(Y - hh)} ${r1(x + b)},${r1(Y - hh + r)}L${r1(x + b + a)},${Y}Z" fill="${WEISS}"${st(5)}/>` + [...Array(Math.max(Math.round(hh / 48) - 1, 0))].map((_, j) => strich(`M${r1(x)},${r1(Y - 48 * (j + 1))}h${b}`, 3)).join(""); };
    for (let i = 4; i >= 0; i--) s += stufe(...this.stufen[i], i);
    const K = [[122, 112], [90, 288], [66, 420]].map(([r, h], i) => { const v = Math.max(1 - u * (1.02 + 0.05 * i), 0); return { r: r * (0.32 + 0.68 * v) * (v > 0.03 ? 1 : 0), y: Y - h * Math.pow(v, 1.05) * (v < 0.3 ? 0.9 : 1), x: X + (i * 10) * Math.sin(u * 5), q: 1 - 0.42 * u }; });
    // Schatten der Kugel: Sichel aus Raster unten rechts, auf derselben Kante wie der Umriss
    const sichel = k => { const cx = k.x, cy = Math.min(k.y, Y - k.r * k.q * .75), a = k.r * (1 + .22 * u) - 2.5, b = k.r * k.q - 2.5, p = w => `${r1(cx + a * Math.cos(w))},${r1(cy + b * Math.sin(w))}`; return `M${p(-.35)}A${r1(a)},${r1(b)} 0 0 1 ${p(2)}A${r1(a * 1.25)},${r1(b * 1.25)} 0 0 0 ${p(-.35)}Z`; };
    let schal = "";
    for (const [i, k] of K.entries()) if (k.r > 0) s += `<ellipse cx="${r1(k.x)}" cy="${r1(Math.min(k.y, Y - k.r * k.q * 0.75))}" rx="${r1(k.r * (1 + 0.22 * u))}" ry="${r1(k.r * k.q)}" fill="${WEISS}"${st(5)}/>` + `<path d="${sichel(k)}" fill="url(#p39m-r)"/>`;
    // Schal: liegt zwischen Kopf und Rumpf, sinkt mit und gleitet zuletzt in die Pfütze
    if (K[1].r > 0 && K[2].r > 0) { const h = K[2], w = h.r * .82 * (1 + .22 * u), y = Math.min(Math.min(h.y, Y - h.r * h.q * .75) + h.r * h.q * .8, Y - 12), t = 1 - .5 * u; schal = `<path d="M${r1(h.x - w * .62)},${r1(y + 6)}l${r1(-16 * t)},${r1(88 * t)}l${r1(35 * t)},${r1(8 * t)}L${r1(h.x - w * .22)},${r1(y + 10)}Z" fill="${WEISS}"${st(5)}/>${strich(`M${r1(h.x - w * .62 - 12.5 * t)},${r1(y + 6 + 69 * t)}l${r1(35 * t)},${r1(8 * t)}M${r1(h.x - w * .62 - 10 * t)},${r1(y + 6 + 55 * t)}l${r1(35 * t)},${r1(8 * t)}`, 3)}<path d="M${r1(h.x - w)},${r1(y - 12)}Q${r1(h.x)},${r1(y + 14)} ${r1(h.x + w)},${r1(y - 12)}L${r1(h.x + w + 3)},${r1(y + 12)}Q${r1(h.x)},${r1(y + 42)} ${r1(h.x - w - 3)},${r1(y + 12)}Z" fill="${WEISS}"${st(5)}/>${strich([-.62, -.31, 0, .31, .62].map(q => `M${r1(h.x + w * q)},${r1(y - 1 + 6 * (1 - q * q))}l3,22`).join(""), 3)}`; }
    const kopf = K[2], rumpf = K[1], ky = Math.min(kopf.y, Y - 34), ab = (t, n = 14) => { const v = Math.max((f - t) / n, 0); return Math.min(v * v, 1); };
    // Besen und Astarm, Knöpfe, Rübe, Kohlen: fallen nacheinander
    const teile = [], faellt = (x, y, z, t, d, bild) => { const v = ab(t, 12), yy = mische(y, z, v); teile.push(`<g transform="translate(${r1(x)} ${r1(yy)}) rotate(${r1(d[0] + (d[1] - d[0]) * v)})">${bild}</g>`); };
    const bes = ab(150, 16); s += `<g transform="translate(${r1(rumpf.x + 142 + 80 * bes)} ${Y + 4}) rotate(${r1(6 - 86 * bes)})">${viereck(-4, -350, 8, 344, INK, 5)}${vieleck([[-15, -340], [15, -340], [27, -376], [44, -446], [22, -438], [0, -448], [-22, -438], [-44, -446], [-27, -376]], WEISS, 5)}${strich("M-9,-372L-22,-428M0,-372V-436M9,-372L22,-428", 3)}${viereck(-20, -372, 40, 30, INK, 5)}<path d="M-14,-362H14M-14,-352H14" stroke="${WEISS}" stroke-width="3"/></g>`;
    const am = ab(138, 14), ast = d => strich(d, 11, rund);
    s += `<g transform="translate(${r1(rumpf.x - 78 * hoch - 60 * am)} ${r1(mische(rumpf.y - 12, Y + 20, am))}) rotate(${r1(-22 + 18 * am)})">${ast("M0,0L-108,-12M-70,-8l-20,-28M-84,-9l-26,20")}</g>`;
    if (rumpf.r > 0) s += ast(`M${r1(rumpf.x + rumpf.r * 0.8)},${r1(rumpf.y - 8)}L${r1(rumpf.x + 140 + 26 * bes)},${r1(mische(rumpf.y - 30, Y - 10, bes))}`);
    [[0, -36], [0, 0], [0, 36]].forEach(([, dy], i) => faellt(rumpf.x + 22 + i * 40 * ab(156 + i * 7), rumpf.y + dy * hoch, Y + 14 + i * 4, 156 + i * 7, [0, 200], kreis(0, 0, 8, INK, 0)));
    [-1, 1].forEach(v => faellt(kopf.x + 8 + v * 22, ky - 12 + 14 * u, Y + 6 + v * 7, 172 + v * 5, [0, 120], kreis(0, 0, 7.5, INK, 0)));
    faellt(kopf.x + 14 + 70 * ab(162), ky + 7, Y + 10, 162, [mische(0, 40, u), 172], `<path d="M0,-12L74,0L0,12Q-9,0 0,-12Z" fill="${WEISS}"${st(5)}/>${strich("M20,-7v8M36,-3v7", 3)}`);
    if (f < 176) s += strich(`M${r1(kopf.x - 10)},${r1(ky + mische(30, 36, u))}q26,${r1(mische(18, -20, sanft((f - 100) / 40)))} 50,-6`, 5, rund);
    if (f > 102 && f < 210) for (let i = 0; i < 9; i++) { const T = 16, t = ((f + i * 5) % T) / T, x = X - 150 + 38 * i, y0 = Y - (i < 2 || i > 6 ? 60 : 270) * hoch; const y = mische(y0, Y, t * t); if (y0 < Y - 20) s += tropfen(x + 10 * Math.sin(i * 4), y, 8, WEISS, 3); }
    this.bau.innerHTML = s + schal + teile.join("");
    // Erbauerin: setzt den Hut auf, dreht sich um, geht die Stufen hinab
    const T1 = 30, takt = 9, dauer = 6 * takt, oben = this.orte[5], hut = [X + 4, ky - 50 * (0.25 + 0.75 * hoch)], heb = weg(f, 2, 14), H0 = [944, Y - HOCH - 236], ort = [mische(H0[0], hut[0], heb), mische(H0[1], hut[1], heb) - 24 * Math.sin(Math.PI * heb)];
    let p;
    if (f < T1) {
      const ruht = b => ({ wer: "bommel", g: G, x: oben[0], y: oben[1], blick: b, beine: steh(...oben, b, G), lehne: 0, kruemme: 0, huefte: [0, 0], kopf: {}, mund: "lachen", lid: MENSCH.lid(f, 3) }), los = weich(f, 13, 6), frei = i => ({ winkel: [i ? -4 : 6, 14] });
      const reckt = { ...ruht(90), lehne: 7, kopf: { neig: -8 }, mund: "gepresst", seh: [.3, -.5], arme: [0, 1].map(i => ueber({ zu: [ort[0] - 80 + i * 22, ort[1] + 6], hand: "faust", lage: "hinten" }, frei(i), los)) };
      p = MENSCH.wechsel(reckt, { ...ruht(270), arme: [{ winkel: [0, 20] }, { winkel: [0, 20] }] }, (f - 18) / 12);
    } else if (f < T1 + dauer) { const q = steige(T1 + dauer - f, { ab: 0, takt, orte: this.orte, g: G, blick: 90 }); p = { ...q, wer: "bommel", g: G, blick: 270, lehne: q.lehne * .5, mund: "lachen", lid: MENSCH.lid(f, 3), beine: [1, 0].map(i => ({ ...q.beine[i], fuss: [q.beine[i].fuss[0], q.beine[i].fuss[1]], winkel: Math.max(q.beine[i].winkel, 0) * .7 })) }; }
    else p = this.A(f);
    // der Hut liegt zuletzt auf der Pfütze
    const sink = sanft((f - 200) / 16), sw = 5 * Math.sin((f - 210) / 9) * sink, hutsvg = `<g transform="translate(${r1(mische(ort[0], X + 6, sink))} ${r1(mische(ort[1], Y - 2 + sw * 0.6, sink))}) rotate(${r1(mische(mische(-16, -4, heb), 7 * Math.sin(u * 9), u) * (1 - sink) + (sw * 0.7 - 5) * sink)})">${this.hutbild()}</g>`;
    setze(this.b, mal(this.B(f))); setze(this.a, hutsvg + mal(p));
    this.vorn.innerHTML = sink > 0.4 ? strich(`M${r1(X - 120)},${Y + 18}q28,-10 56,0M${r1(X + 74)},${Y + 20}q28,-10 56,0`, 3.5, rund) : "";
  }
};

/* ---- 431 Kerze an Kerze ------------------------------------------------------- */
const p39kerze = {
  n: 246, Y: 880, G: 3.7,
  baue(svg) {
    const { Y, G } = this; this.svg = svg;
    svg.innerHTML = grundflaeche("p39k-r") + `<defs>${NACHTLINIEN("p39k-n1", 3.6)}${NACHTLINIEN("p39k-n2", 1.7)}<mask id="p39k-m1" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><rect width="1920" height="1080" fill="#fff"/><g class="m1"></g></mask><mask id="p39k-m2" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><rect width="1920" height="1080" fill="#fff"/><g class="m2"></g></mask></defs>`;
    this.m = [svg.querySelector(".m1"), svg.querySelector(".m2")];
    // Dorf auf zwei Flächen im Hintergrund, vorn die Fläche der drei Personen
    this.H = [[190, 300], [330, 300], [470, 300], [800, 250], [940, 250], [1080, 250], [1220, 250], [1500, 310], [1640, 310], [1780, 310]];
    neu(svg, NATUR.platte(120, 560, 300, { tiefe: 40, dicke: 14 }) + NATUR.platte(730, 1290, 250, { tiefe: 40, dicke: 14 }) + NATUR.platte(1430, 1840, 310, { tiefe: 40, dicke: 14 }) + this.H.map(([x, y], i) => `<g transform="translate(${x} ${y})">${viereck(-42, -76 - 12 * (i % 3), 84, 76 + 12 * (i % 3), WEISS, 5)}${vieleck([[-54, -76 - 12 * (i % 3)], [0, -128 - 12 * (i % 3)], [54, -76 - 12 * (i % 3)]], "url(#p39k-r)", 5)}</g>`).join("") + NATUR.platte(340, 1580, Y, { tiefe: 130, dicke: 22 }) + gras([[430, 870], [560, 915], [790, 850, .8], [820, 920], [1120, 915], [1180, 850, .8], [1390, 920], [1480, 870]]));
    this.nacht = neu(svg, `<rect width="1920" height="1080" fill="url(#p39k-n1)" mask="url(#p39k-m1)"/><rect width="1920" height="1080" fill="url(#p39k-n2)" mask="url(#p39k-m2)"/>`); this.fenster = neu(svg, ""); this.leute = neu(svg, ""); this.kerzen = neu(svg, "");
    this.X = [600, 960, 1320];
    const froh = { augen: "froh", mund: "laecheln", brauen: "keine" }, stolz = { augen: "froh", mund: "froh" }, Z1 = this.Z1 = 52, Z2 = this.Z2 = 138;
    this.P = [
      person({ wer: "dutt", g: G, x: this.X[0], y: Y, blick: 45, saat: 1, haltung: [[24, 16, { lehne: 7 }], [Z1 + 6, 14, { lehne: 0, ...froh }], [156, 10, stolz]] }),
      person({ wer: "locke", g: G, x: this.X[1], y: Y, blick: 315, saat: 4, wege: [{ ab: Z1 + 24, dreh: 0, n: 12 }, { ab: Z1 + 38, dreh: 45, n: 12 }], haltung: [[0, 0, { augen: "gross", brauen: "hoch", mund: "klein" }], [24, 16, { lehne: 7 }], [Z1 + 6, 14, { lehne: 0, ...froh }], [Z2 - 28, 16, { lehne: 7, augen: "punkt" }], [Z2 + 6, 14, { lehne: 0 }], [176, 10, stolz]] }),
      person({ wer: "bart", g: G, x: this.X[2], y: Y, blick: 315, saat: 9, haltung: [[0, 0, { brauen: "hoch" }], [Z2 - 28, 16, { lehne: 7, augen: "gross" }], [Z2 + 6, 14, { lehne: 0, ...froh }], [190, 10, stolz]] })];
  },
  zeige(f) {
    const { Y, G, X, Z1, Z2 } = this, ruhe = (x, s) => [x + s * 27 * G, Y - 45 * G];
    // Übergabe k: Die brennende Kerze neigt sich, ihre Flamme trifft den neuen Docht
    const gibt = ab => weich(f, ab - 28, 18) * (1 - weich(f, ab + 6, 16)), t1 = gibt(Z1), t2 = gibt(Z2), LANG = 100;
    const treff = (a, b) => { const p = [(X[a] + X[b]) / 2 - 4, Y - 74 * G]; return [[p[0] - LANG * Math.sin(.62), p[1] + LANG * Math.cos(.62)], [p[0] + 14 + LANG * Math.sin(.2), p[1] - 26 + LANG * Math.cos(.2)]]; }, M1 = treff(0, 1), M2 = treff(1, 2), mi = (a, b, t) => [mische(a[0], b[0], t), mische(a[1], b[1], t)];
    const um = weich(f, Z1 + 24, 12), her = weich(f, Z1 + 38, 12), mitte = [X[1], Y - 25 * G];
    const O = [mi(ruhe(X[0], 1), M1[0], t1), f < Z1 + 24 ? mi(ruhe(X[1], -1), M1[1], t1) : f < Z1 + 40 ? mi(mi(ruhe(X[1], -1), mitte, um), ruhe(X[1], 1), her) : mi(mi(mi(ruhe(X[1], -1), mitte, um), ruhe(X[1], 1), her), M2[0], t2), mi(ruhe(X[2], -1), M2[1], t2)];
    const w = [.62 * t1, -.2 * t1 + .62 * t2, -.2 * t2], an = [1, plopp(f, Z1, 16), plopp(f, Z2, 16)]; let m1 = "", m2 = "", bilder = "";
    O.forEach((p, i) => {
      const o = [p[0] + LANG * Math.sin(w[i]), p[1] - LANG * Math.cos(w[i])], kerze = `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(w[i] * 180 / Math.PI)})">${viereck(-16, -82, 32, 130, WEISS, 5)}<path d="M-16,-82q8,10 6,26t8,6q0,-12 8,-14t10,-18Z" fill="${WEISS}"${st(3.5)}/>${strich("M0,-82V-100", 5, rund)}</g>` + (an[i] > 0 ? `<g transform="translate(${r1(o[0])} ${r1(o[1] + 6)})">${licht(96 * an[i], f + i * 23, i ? WEISS : GRUEN, 5)}</g>` + strich([0, 1, 2, 3, 4].map(j => { const v = -2.7 + j * 0.57, r = 80 + 24 * Math.min(an[i], 1); return `M${r1(o[0] + 80 * Math.cos(v))},${r1(o[1] - 42 + 80 * Math.sin(v))}L${r1(o[0] + r * Math.cos(v))},${r1(o[1] - 42 + r * Math.sin(v))}`; }).join(""), 3.5, rund) : "");
      const R = (260 + 5 * Math.sin(f * 0.4 + i)) * an[i]; if (R > 0) { m1 += `<circle cx="${r1(o[0])}" cy="${r1(o[1] - 20)}" r="${r1(R * 1.55)}" fill="#000"/>`; m2 += `<circle cx="${r1(o[0])}" cy="${r1(o[1] - 20)}" r="${r1(R)}" fill="#000"/>`; }
      const q = this.P[i](f), haelt = { zu: p, hand: "faust", haelt: true }, haengt = {}, andere = { zu: [p[0], p[1] - 34], hand: "faust", haelt: true };
      // B gibt die Kerze vor dem Bauch von der einen Hand in die andere
      if (i === 0) q.arme = [haengt, haelt]; else if (i === 2) q.arme = [haelt, haengt];
      else { const r = weich(f, Z1 + 26, 12), l = 1 - weich(f, Z1 + 40, 10); q.arme = [l >= 1 ? haelt : ueber(haengt, { ...andere, zu: p }, l), r >= 1 ? { ...andere, zu: mi(andere.zu, p, weich(f, Z1 + 40, 10)) } : ueber(haengt, andere, r)]; }
      bilder += mal(q, () => ({ ding: kerze }));
    });
    setze(this.leute, bilder); this.m[0].innerHTML = m1; this.m[1].innerHTML = m2;
    // Dorf im Hintergrund: ein Fenster nach dem anderen wird hell
    this.fenster.innerHTML = this.H.map(([x, y], i) => { const t = 162 + 6 * [4, 1, 3, 0, 2, 2, 0, 3, 1, 4][i] + i, u = plopp(f, t, 10); return u <= 0 ? "" : `<g transform="translate(${x} ${y - 42}) scale(${r1(u * 100) / 100})">${viereck(-17, -20, 34, 40, WEISS, 5)}${strich("M0,-20V20M-17,0H17", 3)}${strich(strahlen(0, 0, 34, 50, 8, 0.39), 3.5, rund)}</g>`; }).join("");
  }
};

/* ---- 437 Schnur an der Sonne --------------------------------------------------- */
const p39schnur = {
  n: 124, Y: 870, G: 3.6,
  baue(svg) {
    const { Y, G } = this; this.svg = svg; svg.innerHTML = grundflaeche("p39l-r") + `<defs>${NACHTLINIEN("p39l-n", 3.4)}</defs>`; this.wolken = neu(svg, "");
    neu(svg, NATUR.platte(220, 1700, Y, { tiefe: 170, dicke: 22, schraeg: .5 }) + [[430, 1.25], [1500, 1.6]].map(([x, g]) => `<g transform="translate(${x} ${Y - 50})">${viereck(-11, -80, 22, 80, WEISS, 5)}${krone(0, -130 * g, 78 * g, 70 * g, { w: 5, striche: 5 })}</g>`).join("") + gras([[310, 880], [560, 915], [760, 850, .9], [1080, 915], [1240, 850], [1380, 910], [1620, 890]]));
    this.nacht = neu(svg, `<rect width="1920" height="1080" fill="url(#p39l-n)"/>`); this.sterne = neu(svg, ""); this.sonne = neu(svg, ""); this.fig = neu(svg, "");
    this.st = [...Array(22)].map((_, i) => [60 + 1800 * ((i * 0.618) % 1), 50 + 470 * zufall(i * 7 + 4), 12 + 12 * zufall(i)]).filter(p => Math.hypot(p[0] - 1056, p[1] - 200) > 210 && Math.hypot(p[0] - 960, p[1] - 620) > 210 && Math.hypot(p[0] - 430, p[1] - 660) > 120);
    this.P = person({ wer: "busch", g: G, x: 950, y: Y, blick: 45, saat: 0, haltung: [[0, 0, { seh: [.3, -.9], kopf: { neig: -6 } }], [30, 8, { mund: "gepresst", brauen: "aerger" }], [50, 8, { mund: "laecheln", brauen: "hoch", seh: [.3, -.9] }], [62, 12, { arme: HUEFTEN, augen: "halb", brauen: "keine", seh: [0, 0], kopf: { neig: 0 } }], [80, 9, { arme: [undefined, { winkel: [40, 136], hand: "offen" }], augen: "zu", mund: "o", kopf: { neig: -12 }, lehne: -4 }], [100, 11, { arme: HUEFTEN, augen: "halb", mund: "laecheln", kopf: { neig: 0 }, lehne: 0 }]] });
  },
  zeige(f) {
    const { Y, G } = this, sx = 1056, ky = Y - 79 * G, aus = 44, nacht = f >= aus;
    // Knauf: pendelt, wird gegriffen, gezogen und federt nach
    const zieht = weich(f, 36, 8) * (1 - weich(f, 47, 6)), frei = f >= 53, zug = frei ? 14 * Math.sin((f - 53) * .8) * Math.exp(-(f - 53) / 9) : 58 * zieht, pendel = f < 26 ? 7 * Math.sin(f / 7) * (1 - sanft((f - 10) / 14)) : frei ? 15 * Math.sin((f - 53) * 0.28) * Math.exp(-(f - 53) / 26) : -10 * zieht;
    const kx = sx + pendel, k = ky + zug, r = 104, sy = 200 + zug * .3, bild = nacht ? kreis(0, 0, r, "url(#p39l-r)", 5) + strich("M-52,-30a22,22 0 1 0 30,-22M40,26a26,26 0 1 1 -34,30M44,-54a14,14 0 1 0 18,16", 3.5, rund) : sonne(r, f / 60, 5);
    this.sonne.innerHTML = `<path d="M${sx},${r1(sy + r)}Q${r1(sx + pendel * 0.3)},${r1((sy + r + k) / 2)} ${r1(kx)},${r1(k - 16)}" fill="none"${st(5)}/><g transform="translate(${sx} ${r1(sy)})">${viereck(-20, r - 6, 40, 20, WEISS, 5)}${bild}</g>` + (f >= aus && f < aus + 9 ? strich(strahlen(kx, k, 48, 48 + 5 * (f - aus + 1), 8, 0.4), 5, rund) : "");
    const p = this.P(f), greift = weich(f, 14, 14) * (1 - weich(f, 53, 10)); if (greift > 0) { p.arme = [p.arme[0], ueber(p.arme[1], { zu: [kx, k + 4], hand: "faust", haelt: true }, greift)]; p.lehne -= 3 * zieht; p.huefte = [p.huefte[0], p.huefte[1] + 1.6 * zieht]; }
    setze(this.fig, mal(p, () => ({ ding: kreis(kx, k, 20, GRUEN, 5) })));
    zeig(this.nacht, nacht); this.wolken.innerHTML = NATUR.wolke(400 + f * 0.5, 270, 330, { form: 0 }) + NATUR.wolke(1530 + f * 0.4, 390, 280, { form: 1 });
    this.sterne.innerHTML = nacht ? this.st.map((q, i) => { const g = plopp(f, aus + 4 + i * 1.1, 10); return g > 0 ? stern(q[0], q[1], (q[2] + 1.6 * Math.sin(f / 8 + i)) * g, 3.5) : ""; }).join("") : "";
  }
};

/* ---- 442 Handtuch auf der Liege -------------------------------------------------- */
const p39tuch = {
  n: 356, Y: 850, G: 3,
  baue(svg) {
    const { Y, G } = this; this.svg = svg; this.X = [210, 530, 850, 1170];
    svg.innerHTML = grundflaeche("p39h-r") + `<defs>${NACHTLINIEN("p39h-n", 2)}</defs>`; this.himmel = neu(svg, ""); this.meer = neu(svg, ""); neu(svg, sand(44, 1876, Y)); neu(svg, `<path d="M1440,945q18,-32 36,0q18,-32 36,0q-8,24 -36,24t-36,-24Z" fill="${WEISS}"${st(3.5)}/>`);
    this.leute = neu(svg, "");
    // Liege: schwarzes Gestell mit Kufe, Lehne mit Stütze, Nackenrolle; Kanten und Latten weiß
    const hell = (d, w = 3.5) => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, balken = (d, w = 15) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const lx = t => [mische(246, 318, t), mische(Y - 84, Y - 206, t)], quer = [.2, .42, .64].map(t => { const [a, b] = lx(t); return `M${r1(a - 6)},${r1(b - 4)}l13,8`; }).join("");
    neu(svg, this.X.map(x => `<g transform="translate(${x} 0)">${balken(`M34,${Y - 80}V${Y + 14}M206,${Y - 80}V${Y + 14}M296,${Y - 168}L262,${Y + 14}`, 11)}${balken(`M22,${Y + 16}H276`, 13)}${balken(`M6,${Y - 78}H246L318,${Y - 206}`, 26)}${hell(`M16,${Y - 78}H240`, 3)}${hell([52, 88, 124, 160, 196].map(a => `M${a},${Y - 87}v18`).join("") + quer, 3)}<rect x="-26" y="-13" width="52" height="26" fill="${WEISS}"${st(5)} transform="translate(308 ${Y - 206}) rotate(-61)"/></g>`).join(""));
    this.tuecher = neu(svg, ""); this.vorn = neu(svg, "");
    const lauf = { lauf: true, takt: 6, schritt: 21 }, zug = { takt: 6, schritt: 25 }, T = this.T = { a: 0, b: 155 }; T.stutzt = T.b + gangdauer(500, { g: G, ...zug }); T.sucht = T.stutzt + 26; T.da = T.sucht + gangdauer(1210, { g: G, takt: 5, schritt: 25 }); T.sitzt = T.da + 14;
    this.A = person({ wer: "bob", g: G, x: -130, y: Y - 40, blick: 90, saat: 1, wege: [{ ab: T.a, geh: 2050, ...lauf }], haltung: [[0, 0, { mund: "schmunzeln", augen: "halb" }]] });
    this.B = person({ wer: "zopf", g: G, x: -90, y: Y - 40, blick: 90, saat: 6, wege: [{ ab: T.b, geh: 410, ...zug }, { ab: T.sucht, geh: [1620, Y], takt: 5, schritt: 25 }, { ab: T.da, dreh: 270, n: 12 }], haltung: [[0, 0, { mund: "lachen" }], [T.stutzt - 4, 9, { augen: "gross", brauen: "hoch", mund: "klein" }], [T.stutzt + 6, 8, { seh: [-.8, .2], kopf: { neig: -4 } }], [T.stutzt + 16, 8, { seh: [.8, .2], kopf: { neig: 4 }, mund: "schief" }], [T.sucht, 8, { augen: "punkt", brauen: "sorge", mund: "runter" }], [T.sitzt + 20, 14, { kopf: { neig: 10 }, kruemme: 8, augen: "halb", seh: [0, .4] }]] });
  },
  // Schwimmreifen: hinten der ferne, vorn der nahe Bogen
  ring(x, y, a, b, vorn) {
    const d = 15, bogen = (r, q, o) => `A${r1(r)},${r1(q)} 0 0 ${o}`, n = vorn ? 1 : -1, o = vorn ? 0 : 1, i = 1 - o; let s = `<path d="M${r1(x - a)},${r1(y)}${bogen(a, b, o)} ${r1(x + a)},${r1(y)}${bogen(d, d, vorn ? 1 : 0)} ${r1(x + a - 6)},${r1(y - d)}`;
    s = `<path d="M${r1(x - a)},${r1(y - d)}${bogen(a, b, o)} ${r1(x + a)},${r1(y - d)}V${r1(y + d)}${bogen(a, b, i)} ${r1(x - a)},${r1(y + d)}Z" fill="${WEISS}"${st(5)}/>`;
    for (const w of [-0.75, -0.25, 0.25, 0.75]) { const yy = y + n * b * Math.sqrt(1 - w * w); s += `<path d="M${r1(x + a * w - 11)},${r1(yy - d)}h22v${2 * d}h-22Z" fill="url(#p39h-r)"${st(3)}/>`; }
    return s;
  },
  zeige(f) {
    const { Y, X, G, T } = this;
    // ein ganzer Tag: Dämmerung, Mittag, Abend; die Sonne geht hinter dem Becken auf und unter
    const t = f < 60 ? 0.05 + 0.0006 * f : 0.086 + 0.885 * sanft((f - 60) / 280), a = Math.PI * t, sx = 960 - 760 * Math.cos(a), sy = 640 - 500 * Math.sin(a), dun = Math.max(1 - sanft((t - 0.06) / 0.16), sanft((t - 0.8) / 0.12));
    linien(this.svg, "p39h-n", 2.8 * dun); this.himmel.innerHTML = `<rect width="1920" height="1080" fill="url(#p39h-n)" ${dun < 0.05 ? 'display="none"' : ""}/><g transform="${ort(sx, sy)}">${sonne(62, f / 50, 5)}</g>` + NATUR.wolke(420 + f * 0.8, 260, 260, { form: 1 }) + NATUR.wolke(1180 + f * 0.8, 330, 310, { form: 0 });
    this.meer.innerHTML = strand("p39h-w", f, Y, 170, 8);
    // morgens: jemand eilt durch und wirft im Laufen ein Tuch auf jede Liege
    let s = "", leute = ""; const pa = this.A(f), wurfab = this.wurf || (this.wurf = X.map(x => { let q = 0; while (this.A(q).x < x + 60) q++; return q; }));
    if (pa.unterwegs) {
      const rest = wurfab.filter(w => f < w).length, trag = [pa.x + 45, pa.y - 114 + pa.huefte[1] * G]; let w = 0; for (const q of wurfab) w = Math.max(w, Math.sin(Math.PI * anteil(f, q - 4, 11)));
      const letzte = weich(f, wurfab[3] + 3, 12), frei = pa.arme; if (letzte < 1) { pa.arme = [ueber({ zu: [trag[0] + 6, trag[1] + 14], hand: "offen", lage: "vorn" }, { winkel: [118, 10], hand: "offen" }, w), { zu: [trag[0] + 18, trag[1] + 16], hand: "offen" }]; pa.arme = pa.arme.map((q, i) => ueber(q, frei[i], letzte)); }
      leute = mal(pa, () => ({ ding: rest ? [...Array(rest)].map((_, i) => viereck(trag[0] - 40, trag[1] - 12 - i * 22, 84, 22, WEISS, 5) + strich(`M${r1(trag[0] + 30)},${r1(trag[1] - 12 - i * 22)}v22`, 3)).join("") : "" }));
    }
    X.forEach((x, i) => {
      const w = wurfab[i], u = (f - w) / 15; if (u < 0) return; const e = Math.min(u, 1), lx = mische(x + 116, x + 118, e), ly = mische(Y - 170, Y - 96, e * e) - 460 * e * (1 - e), auf = sanft(e * 1.3), nach = u > 1 ? Math.exp(-(u - 1) * 2.4) * Math.sin((u - 1) * 9) : 0;
      const b = 150 * mische(0.55, 1, auf), hg = 22 + 50 * auf + 9 * nach, wl = (1 - e) * 24 * Math.sin(e * 9);
      s += `<g transform="translate(${r1(lx)} ${r1(ly)}) rotate(${r1((1 - e) * -150 * e * 1.6)})"><path d="M${r1(-b / 2)},0Q${r1(-b / 4)},${r1(-6 + wl)} 0,-2T${r1(b / 2)},0L${r1(b / 2 + 4)},${r1(hg)}Q${r1(b / 4)},${r1(hg + 8 + wl)} 0,${r1(hg + 2)}T${r1(-b / 2 - 4)},${r1(hg)}Z" fill="${WEISS}"${st(5)}/>${auf > 0.6 ? `<path d="M${r1(-b / 2 - 3)},${r1(hg * 0.62)}H${r1(b / 2 + 3)}V${r1(hg * 0.84)}H${r1(-b / 2 - 3)}Z" fill="url(#p39h-r)"${st(3)}/>` + strich([-0.42, -0.25, -0.08, 0.09, 0.26, 0.43].map(q => `M${r1(q * b)},${r1(hg + 5)}v9`).join(""), 3) : ""}</g>`;
    }); this.tuecher.innerHTML = s;
    // vormittags: jemand sucht eine freie Liege, findet keine und setzt sich auf den Schwimmreifen
    let vorn = "";
    if (f >= T.b) {
      let p = this.B(f); const fallt = anteil(f, T.sitzt, 9) ** 2, sitz = sanft((f - T.sitzt - 7) / 15), ry = mische(p.y - 27 * G + p.huefte[1] * G, Y - 16, fallt) + 5 * feder(f, T.sitzt + 9, .7, 5), a0 = 82, fern = Math.abs(Math.sin(p.blick * Math.PI / 180));
      const haelt = weich(f, T.sitzt - 8, 8), q = i => { const s = i ? 1 : -1, c = Math.cos(p.blick * Math.PI / 180); return [p.x + s * 70 * c + 34 * Math.sin(p.blick * Math.PI / 180), p.y - 27 * G + p.huefte[1] * G + (s * Math.sin(p.blick * Math.PI / 180) < 0 ? 12 : -12)]; };
      p.arme = p.arme.map((v, i) => ueber({ zu: q(i), hand: "offen", lage: s && (i === (Math.sin(p.blick * Math.PI / 180) < 0 ? 1 : 0)) ? "vorn" : "hinten" }, { winkel: [26 * sitz, 20 + 10 * sitz] }, haelt));
      p = sitzend(p, sitz, { vor: 58, sitz: 34 }); const hinten = this.ring(p.x, ry, a0, 24, false), nahe = this.ring(p.x, ry, a0, 24, true), auf = f >= T.sitzt + 7;
      leute += auf ? hinten + mal(p) : mal(p, () => ({ hinten, ding: nahe })); if (auf) vorn = nahe;
      if (auf) { leute = hinten + nahe + mal(p); vorn = ""; }
    }
    setze(this.leute, leute); this.vorn.innerHTML = vorn;
  }
};

/* ---- 443 Schnee zum Nachbarn ------------------------------------------------------- */
const p39schipp = {
  n: 272, Y: 850, G: 3, XA: 470, XB: 1450, LA: 730, LB: 1190,
  baue(svg) {
    const { Y, G, XA, XB } = this; svg.innerHTML = grundflaeche("p39n-r") + NATUR.wolke(960, 250, 360, { form: 0 }) + NATUR.platte(110, 1810, Y, { tiefe: 220, dicke: 22, schraeg: .4 });
    // Haus: Satteldach mit gleichem Überstand auf beiden Seiten, schwarze Ziegel unter der Schneedecke, der Schornstein steht auf dem First
    const kappe = (l, r, y, h) => `<path d="M${l},${y}Q${l + 2},${y - h} ${l + 18},${y - h}H${r - 18}Q${r - 2},${y - h} ${r},${y}Z" fill="${WEISS}"${st(3.5)}/>`;
    const ziegel = [[-153, 316], [-101, 316], [-49, 316], [3, 316], [55, 316], [107, 316], [159, 316]].map(([a, b]) => `M${a},${b}V340`).join("");
    const U = Y - 60, hausbild = (x, s) => `<g transform="translate(${x} ${U - 770}) scale(${s} 1)">${viereck(-150, 340, 300, 430, WEISS, 5)}<rect x="-147.5" y="344" width="295" height="26" fill="url(#p39n-r)"/>${strich("M-150,371H150", 3)}` +
      `${viereck(52, 120, 46, 80, INK, 5)}<path d="M56,150H94M56,168H94M75,150V168" stroke="${WEISS}" stroke-width="3"/>${kappe(44, 106, 124, 26)}` +
      `<path d="M-128,184H128L186,344H-186Z" fill="${INK}"${st(5)}/><path d="${ziegel}M-172,328H172" fill="none" stroke="${WEISS}" stroke-width="3"/>` +
      `<path d="M-128,184Q-122,170 -106,170H106Q122,170 128,184L174,311Q150,330 124,308T72,310T18,308T-38,310T-92,308T-144,311Q-162,322 -174,311Z" fill="${WEISS}"${st(5)}/>${strich("M-92,214h34M20,240h44M-50,262h22M84,204h16", 3, rund)}` +
      `${viereck(-116, 424, 96, 100, WEISS, 5)}${strich("M-68,424V524M-116,474H-20", 3)}${viereck(-126, 524, 116, 12, WEISS, 5)}${kappe(-126, -10, 524, 13)}${viereck(20, 480, 104, 290, WEISS, 5)}${viereck(38, 500, 68, 80, "url(#p39n-r)", 3)}${viereck(38, 604, 68, 140, WEISS, 3)}${kreis(38, 592, 7, INK, 0)}</g>`;
    const platten = (x0, x1) => { let s = ""; const n = 6; for (let i = 0; i < n; i++) { const a = mische(x0, x1, i / n), b = mische(x0, x1, (i + 0.86) / n); s += vieleck([[a, Y - 22], [b, Y - 22], [b - 14, Y + 24], [a - 14, Y + 24]], "url(#p39n-r)", 3); } return s; };
    neu(svg, hausbild(300, 1) + hausbild(1620, -1) + platten(360, 890) + platten(1040, 1570)); this.haufen = neu(svg, "");
    const latte = x => vieleck([[x, Y + 18], [x, Y - 120], [x + 15, Y - 142], [x + 30, Y - 120], [x + 30, Y + 18]], WEISS, 5) + `<path d="M${x - 5},${Y - 118}q2,-32 20,-34t20,34Z" fill="${WEISS}"${st(5)}/>`;
    neu(svg, viereck(896, Y - 94, 128, 16, WEISS, 5) + viereck(896, Y - 34, 128, 16, WEISS, 5) + [902, 945, 988].map(latte).join("")); this.leute = neu(svg, ""); this.vorn = neu(svg, "");
    // Schaufelschläge: [Beginn, Dauer, wer]
    this.T = [[12, 24, 0], [36, 24, 0], [60, 24, 0], [106, 20, 1], [126, 20, 1], [146, 18, 1], [147, 18, 0], [166, 17, 1], [165, 17, 0], [184, 16, 1], [184, 16, 0]]; this.W = this.T.map(([t, d, wer]) => ({ ab: t + d * .53, wer }));
    const matt = { augen: "halb", brauen: "sorge", mund: "runter", kopf: { neig: 8 }, kruemme: 8 };
    this.A = person({ wer: "locke", g: G, x: XA, y: Y, blick: 45, saat: 2, wege: [{ ab: 3, dreh: 90, n: 9 }, { ab: 86, dreh: 45, n: 11 }, { ab: 137, dreh: 90, n: 10 }, { ab: 204, dreh: 45, n: 11 }], haltung: [[0, 0, { mund: "laecheln" }], [8, 6, { mund: "gepresst" }], [86, 9, { mund: "froh", augen: "froh" }], [118, 8, { augen: "gross", brauen: "hoch", mund: "o" }], [138, 8, { augen: "punkt", brauen: "aerger", mund: "gepresst" }], [206, 14, matt]] });
    this.B = person({ wer: "bart", g: G, x: XB, y: Y, blick: 315, saat: 5, wege: [{ ab: 94, dreh: 270, n: 11 }, { ab: 204, dreh: 315, n: 11 }], haltung: [[0, 0, { augen: "froh" }], [38, 8, { augen: "gross", brauen: "hoch", seh: [-.5, .2] }], [74, 12, { augen: "punkt", brauen: "aerger", seh: [-.6, 0] }], [206, 14, matt]] });
  },
  // Schippe: Griffende bei (0, 0), Stiel nach rechts, Blatt am Ende; die Hände liegen bei 26 und 92
  schippe: last => `${viereck(12, -5.5, 142, 11, WEISS, 5)}${viereck(-4, -21, 14, 42, WEISS, 5)}<path d="M146,-30Q140,0 146,30Q200,34 232,24Q238,0 232,-24Q200,-34 146,-30Z" fill="${INK}"${st(5)}/><path d="M160,-13H214M160,13H214" stroke="${WEISS}" stroke-width="3" stroke-linecap="round"/>` + (last ? `<path d="M154,-12q-8,-34 20,-42t38,4q24,6 20,38Q206,2 154,-12Z" fill="${WEISS}"${st(5)}/>` : ""),
  // Haltung der Schippe zur Person: Griffende (nach vorn, Höhe), Winkel (0 waagerecht nach vorn, positiv nach unten), Lehne
  lage(f, wer) {
    const steht = [66, 236, 90, 0], K = [[0, [-8, 128, 27, 17]], [.2, [-2, 122, 30, 19]], [.4, [2, 132, -16, 3]], [.56, [18, 150, -52, -7]], [.76, [6, 138, -14, 2]], [1, [-8, 128, 27, 17]]], mi = (a, b, t) => a.map((v, i) => mische(v, b[i], t)), sticht = u => { let i = 1; while (i < K.length - 1 && u > K[i][0]) i++; return mi(K[i - 1][1], K[i][1], weichU((u - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); };
    const an = wer ? 97 - 1 : 2, l = this.T.filter(t => t[2] === wer), bereit = K[0][1]; let v;
    const t = l.find(q => f >= q[0] && f < q[0] + q[1]); if (t) v = sticht((f - t[0]) / t[1]); else v = bereit;
    const zu = wer ? weich(f, 95, 11) * (1 - weich(f, 202, 11)) : Math.max(weich(f, 2, 10) * (1 - weich(f, 85, 11)), weich(f, 136, 11) * (1 - weich(f, 202, 11)));
    return { v: mi(steht, v, zu), zu, last: t && f < t[0] + t[1] * .53 && f > t[0] + t[1] * .2 };
  },
  zeige(f) {
    const { Y, G, XA, XB, LA, LB, T, W } = this, FL = 17, mitteAb = 180; let flug = "";
    W.forEach(w => {
      const t = (f - w.ab) / FL; if (t < 0 || t >= 1) return; const mitte = w.ab > mitteAb, s = w.wer ? -1 : 1, x0 = (w.wer ? XB : XA) + s * 170, x1 = mitte ? 960 - s * 6 : w.wer ? LA : LB, y0 = Y - 330, y1 = mitte ? Y - 220 : Y - 80, x = mische(x0, x1, t), y = mische(y0, y1, t) - 4 * (mitte ? 90 : 150) * t * (1 - t);
      flug += [[0, 0, 34], [-40 * s, 14, 24], [30 * s, 20, 20], [-70 * s, 34, 14], [-16 * s, 36, 16]].map(([dx, dy, r]) => kreis(x + dx * (0.6 + 0.8 * t), y + dy * (0.6 + t), r, WEISS, 5)).join("");
    });
    const weich_ = [3, 0, 0]; W.forEach(w => { const mitte = w.ab > mitteAb; weich_[w.wer] -= weg(f, w.ab - 9, 9); weich_[mitte ? 2 : 1 - w.wer] += weg(f, w.ab + FL - 1, 7); });
    const q = v => Math.sqrt(Math.max(v, 0) / 3), rutsch = sanft((f - 214) / 12), L = q(weich_[0] * (1 - rutsch)), Rr = q(weich_[1] * (1 - rutsch)), Mi = q(weich_[2] + (weich_[0] + weich_[1]) * rutsch);
    this.haufen.innerHTML = haufen(LA, Y + 16, 330 * L, 200 * L, 3, WEISS, 5) + haufen(LB, Y + 16, 330 * Rr, 200 * Rr, 8, WEISS, 5);
    const bild = (p, wer) => {
      const s = wer ? -1 : 1, { v, zu, last } = this.lage(f, wer), a = v[2] * Math.PI / 180, P = d => [p.x + s * (v[0] + d * Math.cos(a)), p.y - v[1] + d * Math.sin(a)], nah = wer ? 1 : 0;
      p.lehne += v[3]; p.huefte = [p.huefte[0] - s * Math.max(v[3], 0) * .12, p.huefte[1] + Math.max(v[3], 0) * .12]; if (zu > .5) p.kopf = { neig: v[2] * .25 };
      const ruht = i => i === nah ? HUEFTEN[0] : { zu: P(18), hand: "faust", haelt: true }; p.arme = [0, 1].map(i => ueber(ruht(i), { zu: P(i === nah ? 26 : 92), hand: "faust", haelt: true, lage: i === nah ? "zwischen" : "hinten" }, zu));
      return mal(p, () => ({ ding: `<g transform="translate(${P(0).map(r1).join(" ")}) scale(${s} 1) rotate(${r1(v[2])})">${this.schippe(last)}</g>` }));
    };
    setze(this.leute, bild(this.A(f), 0) + bild(this.B(f), 1));
    // der Haufen in der Mitte deckt den Zaun zu
    this.vorn.innerHTML = haufen(962, Y + 26, 700 * Mi, 280 * Mi, 5, WEISS, 5) + flug;
  }
};

/* ---- 444 Erst mit dem Stock ------------------------------------------------------------- */
const p39eis = {
  n: 290, G: 2.7,
  baue(svg) {
    const { G } = this;
    svg.innerHTML = grundflaeche("p39e-r") + `<defs>${DUNKEL("p39e-d")}</defs><g transform="translate(1480 190)">${sonne(56, 0.3, 5)}</g>` + NATUR.wolke(560, 260, 330, { form: 1 }) + NATUR.platte(120, 1800, 820, { tiefe: 400, dicke: 24, fuell: "url(#p39e-r)", schraeg: .22 }) + strich([[620, 640], [980, 612], [1260, 660], [700, 900], [1180, 920], [1020, 940], [1400, 900], [1040, 850]].map(([x, y]) => `M${x},${y}l40,-24M${x + 32},${y + 6}l58,-34`).join(""), 3, rund);
    // verschneite Ufer liegen auf der Eisplatte
    neu(svg, `<path d="M173,572H330Q300,640 400,700Q470,760 430,830Q400,900 470,972H85Z" fill="${WEISS}"${st(5)}/><path d="M1747,572H1600Q1640,650 1530,720Q1470,780 1520,850Q1550,920 1490,972H1835Z" fill="${WEISS}"${st(5)}/>` + strich("M140,900q36,-18 72,0M250,940q36,-18 72,0M230,660q28,-14 56,0M1600,930q36,-18 72,0M1700,850q36,-18 72,0M1650,650q28,-14 56,0", 3.5, rund) + tanne(210, 640, 1.2) + tanne(300, 616, .85) + tanne(1640, 620, .9) + tanne(1730, 640, 1.3));
    this.loch = neu(svg, ""); this.spur = neu(svg, ""); this.leute = neu(svg, "");
    // Weg über den See: erst gerade, dann oben am Loch vorbei
    this.P = [[180, 800], [330, 800], [470, 800], [600, 800], [700, 792], [790, 750], [880, 710], [990, 698], [1110, 708], [1210, 750], [1310, 790], [1450, 800], [1640, 796], [1760, 790]];
    const N = 260, p = this.P, cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); this.W = [[...p[0], 0]];
    for (let i = 1; i <= N; i++) { const u = i / N * (p.length - 1), k = Math.min(Math.floor(u), p.length - 2), t = u - k, q = j => p[Math.min(Math.max(j, 0), p.length - 1)], x = cr(q(k - 1)[0], q(k)[0], q(k + 1)[0], q(k + 2)[0], t), y = cr(q(k - 1)[1], q(k)[1], q(k + 1)[1], q(k + 2)[1], t), v = this.W[i - 1]; this.W.push([x, y, v[2] + Math.hypot(x - v[0], y - v[1])]); }
    this.b = s => this.bei(s); const g = { g: G, takt: 6, schritt: 25 };
    // Wege als Strecken auf der Spur: [ab, von, bis]
    this.G1 = [[12, 210, 500], [68, 500, 452, 1], [96, 452, 1590]]; this.G2 = [[128, 110, 1355]]; this.G3 = [[148, 10, 1100]]; this.gg = g;
  },
  bei(s) { const W = this.W; if (s <= 0) return [W[0][0] + s, W[0][1]]; let i = 1; while (i < W.length - 1 && W[i][2] < s) i++; const t = Math.min((s - W[i - 1][2]) / (W[i][2] - W[i - 1][2]), 1); return [mische(W[i - 1][0], W[i][0], t), mische(W[i - 1][1], W[i][1], t)]; },
  // Person auf der Spur: s Strecke, dazu Haltungen wie in person()
  auf(f, wer, wege, saat, haltung, blickEnde) {
    const { G } = this; let s = wege[0][1], p = null, fertig = 0;
    for (const [ab, von, bis, rueck] of wege) { if (f < ab) break; const o = { ...this.gg, von, bis, ab, ...(rueck ? { blick: 90, takt: 9 } : {}) }, q = spurgang(f, o, this.b); if (f < ab + q.dauer) { p = q; s = MENSCH.gang(f, { ...o, y: 0 }).x; break; } s = bis; fertig = ab + q.dauer; }
    if (!p) { const k = this.b(s); p = { x: k[0], y: k[1], blick: 90, beine: steh(...k, 90, G), arme: [{}, {}] }; }
    p = { wer, g: G, mund: "laecheln", lid: MENSCH.lid(f, saat), kopf: {}, lehne: 0, kruemme: 0, huefte: [0, 0], ...p, s }; const frei = p.arme;
    for (const [ab, n, h] of haltung) { if (f < ab) break; const z = typeof h === "function" ? h(f) : h; p = MENSCH.misch(p, { ...p, ...z, arme: z.arme ? z.arme.map((a, i) => a === null ? frei[i] : a || p.arme[i]) : p.arme }, n ? MENSCH.weich((f - ab) / n) : 1); }
    const letzter = wege[wege.length - 1], ende = letzter[0] + MENSCH.gang(0, { ...this.gg, von: letzter[1], bis: letzter[2] }).dauer;
    if (blickEnde !== undefined && f >= ende) { const w = { ...p, blick: blickEnde, beine: steh(p.x, p.y, blickEnde, G) }; p = MENSCH.wechsel(p, w, (f - ende) / 13); }
    return p;
  },
  zeige(f) {
    const { G } = this, bruch = 64, gefahr = { augen: "gross", brauen: "hoch", mund: "o" }, bibbert = { arme: FRIERT, brauen: "sorge", mund: "runter" };
    const frohA = this.fA || (this.fA = 96 + MENSCH.gang(0, { ...this.gg, von: 452, bis: 1590 }).dauer), ziel = (a, b, c) => a + MENSCH.gang(0, { ...this.gg, von: b, bis: c }).dauer;
    const a = this.auf(f, "bommel", this.G1, 1, [[44, 8, { lehne: 6, mund: "gepresst", seh: [.4, .6] }], [bruch + 1, 6, { lehne: -9, ...gefahr, arme: [undefined, { winkel: [70, 30], hand: "offen" }] }], [84, 9, { lehne: 0, augen: "punkt", brauen: "skeptisch", mund: "schief", arme: [undefined, { winkel: [24, 124] }] }], [94, 8, { arme: [undefined, null], brauen: "keine", mund: "laecheln", seh: [0, 0] }], [frohA + 8, 12, { mund: "froh", augen: "froh" }]], 330);
    const froh = ab => [ab, 14, q => ({ ...MENSCH.freude(q, { blick: 45 }), seh: [0, 0] })], e2 = ziel(...this.G2[0]), e3 = ziel(...this.G3[0]);
    const b = this.auf(f, "dutt", this.G2, 4, [[bruch + 4, 10, bibbert], [112, 12, { arme: [null, null], brauen: "keine", mund: "ruhig", seh: [.2, .6] }], froh(e2 + 4)], 45), c = this.auf(f, "bart", this.G3, 7, [[bruch + 8, 10, bibbert], [126, 12, { arme: [null, null], brauen: "keine", seh: [.2, .6] }], froh(e3 + 2)], 45);
    // Stock: klopft vor jedem Schritt auf das Eis, beim Prüfen zweimal kräftig
    const tock = f >= 46 && f < bruch ? Math.abs(Math.sin((f - 46) * Math.PI / 9)) * 40 : 0, geht = a.unterwegs ? 20 * Math.abs(Math.sin(f * Math.PI / 6)) : 0, nah = Math.sin(a.blick * Math.PI / 180) < 0 ? 1 : 0, sn = Math.sin(a.blick * Math.PI / 180) < 0 && f > frohA ? -1 : 1, dreh = f > frohA ? weich(f, frohA, 13) : 0;
    const spitze = [a.x + mische(104, -74, dreh), a.y + 2 - tock - geht - 30 * Math.sin(Math.PI * dreh)], griff = [a.x + mische(52, -58, dreh) - 4 * (f > bruch && f < 96 ? weich(f, bruch, 6) : 0), a.y - 128 - .55 * (tock + geht)], l = [griff[0] - spitze[0], griff[1] - spitze[1]], ob = [griff[0] + l[0] * .55, griff[1] + l[1] * .55];
    // die Hand am Stock: erst die nahe, nach der Drehung dieselbe
    a.arme = [{ zu: griff, hand: "faust", haelt: true, lage: Math.sin(a.blick * Math.PI / 180) < -.3 ? undefined : "zwischen" }, f > frohA ? ueber(a.arme[1], { winkel: [-146 - 12 * Math.sin(f * .3), 14], hand: "offen" }, weich(f, frohA + 13, 12)) : a.arme[1]];
    const stock = `<path d="M${ecken([ob])}L${ecken([spitze])}" stroke="${INK}" stroke-width="19" stroke-linecap="round"/><path d="M${ecken([ob])}L${ecken([spitze])}" stroke="${GRUEN}" stroke-width="9" stroke-linecap="round"/>`;
    // Loch: Risse, dann kippen Schollen
    const X = 800, Y = 850, r = anteil(f, bruch - 2, 8), o = weg(f, bruch + 5, 14); let d = "";
    if (r > 0) { const risse = [[0, 210], [0.7, 150], [1.5, 60], [2.4, 150], [3.2, 200], [4, 100], [4.9, 50], [5.6, 130]].map(([w, n]) => { const p = [[X, Y]]; for (let j = 1; j <= 3; j++) p.push([X + n * j / 3 * Math.cos(w + (j % 2 ? 0.16 : -0.12)), Y + n * 0.42 * j / 3 * Math.sin(w + (j % 2 ? 0.16 : -0.12))]); return zugteil(p, r); }); d += strich(risse.join(""), 3.5, rund); }
    if (o > 0) {
      const rand = []; for (let i = 0; i < 12; i++) { const w = i * PI2 / 12, k = (i % 2 ? 1 : 0.8) * o; rand.push([X + 140 * k * Math.cos(w), Y + 50 * k * Math.sin(w)]); }
      d += vieleck(rand, INK, 5) + [[-62, -8, 46, 12], [30, 14, 54, -9], [66, -16, 32, 16]].map(([x, y, b, k], i) => { const sw = 3 * Math.sin(f / 9 + i * 2); return `<g transform="translate(${r1(X + x * o)} ${r1(Y + y * o + sw)}) rotate(${r1(k * (0.4 + 0.6 * o) + sw)})">${vieleck([[-b, 0], [-b * 0.4, -13], [b * 0.7, -11], [b, 3], [b * 0.2, 15]], WEISS, 5)}</g>`; }).join("");
      for (let i = 0; i < 7; i++) { const t = (f - bruch - 5 - (i % 3)) / 18; if (t > 0 && t < 1) d += tropfen(X + (i - 3) * 34 * (0.5 + t), Y - 20 - (170 + 60 * zufall(i)) * 4 * t * (1 - t) * 0.7, 9, WEISS, 3); }
    }
    this.loch.innerHTML = d;
    // Spur im Schnee auf dem Eis
    let sp = ""; const weit = f >= 96 ? a.s : Math.min(a.s, 500), max = f >= 68 ? Math.max(weit, 500) : weit; for (let i = 1; i * 54 < Math.min(max, 1330) - 16; i++) { const p = this.bei(i * 54), z = this.bei(i * 54 + 6), w = Math.atan2(z[1] - p[1], z[0] - p[0]) * 180 / Math.PI; if (p[0] < 460) continue; sp += `<g transform="translate(${r1(p[0])} ${r1(p[1] + (i % 2 ? 9 : -9))}) rotate(${r1(w)}) scale(1.2)"><path d="M-17,0Q-17,-7 -8,-7H8Q19,-7 19,0T8,7H-8Q-17,7 -17,0Z" fill="${WEISS}"${st(2.8)}/></g>`; } this.spur.innerHTML = sp;
    // wer weiter hinten auf dem Eis geht, liegt hinten
    const l3 = [[a, () => ({ ding: stock })], [b], [c]].sort((p, q) => p[0].y - q[0].y); setze(this.leute, l3.map(([p, h]) => mal(p, h)).join(""));
  }
};

/* ---- 445 Sandburg mit Graben ----------------------------------------------------------------- */
const p39burg = {
  n: 276, Y: 850, G: 3,
  baue(svg) {
    const { Y, G } = this; svg.innerHTML = grundflaeche("p39b-r") + `<g transform="translate(1560 200)">${sonne(66, 0.1, 5)}</g>` + NATUR.wolke(860, 270, 320, { form: 1 }); this.boot = neu(svg, ""); this.meer = neu(svg, ""); neu(svg, sand(150, 1790, Y));
    this.graben = neu(svg, ""); this.a = neu(svg, ""); this.gross = neu(svg, ""); this.klein = neu(svg, ""); this.b = neu(svg, ""); this.welle = neu(svg, ""); this.vorn = neu(svg, "");
    const STAUNT = { augen: "gross", brauen: "hoch", mund: "o" }, kopfhand = [{ winkel: [98, 118], hand: "offen" }, { winkel: [94, 122], hand: "offen" }];
    this.A = gedreht(person({ wer: "locke", g: G, x: 350, y: Y, blick: 45, saat: 2, wege: [{ ab: 100, dreh: 315, n: 10 }, { ab: 146, dreh: 45, n: 13 }], haltung: [[0, 0, { mund: "gepresst" }], [22, 12, { arme: [HUEFTEN[0], HUEFTEN[1]], mund: "froh", augen: "froh" }], [46, 12, { arme: [HUEFTEN[0], { winkel: [116, 6], hand: "zeigen" }], mund: "lachen", kopf: { neig: -5 } }], [82, 12, { arme: [HUEFTEN[0], HUEFTEN[1]], mund: "froh", kopf: { neig: 0 } }], [101, 9, { arme: [{ winkel: [64, 40], hand: "offen" }, { winkel: [58, 46], hand: "offen" }], ...STAUNT, lehne: -8 }], [118, 9, { arme: [{ winkel: [126, 14], hand: "offen" }, { winkel: [-128, 14], hand: "offen" }], lehne: 0, augen: "kneifen", mund: "welle" }], [148, 13, { arme: kopfhand, augen: "gross", brauen: "sorge", mund: "runter" }], [200, 16, { arme: [{ winkel: [4, 8] }, { winkel: [2, 10] }], kopf: { neig: 12 }, kruemme: 10, augen: "halb", seh: [.3, .6] }]] }), [[100, 12], [146, 16]]);
    this.B = gedreht(person({ wer: "zopf", g: G, x: 1690, y: Y, blick: 270, saat: 6, wege: [{ ab: 82, dreh: 315, n: 11 }], haltung: [[0, 0, { mund: "gepresst", seh: [0, .5] }], [70, 12, { mund: "laecheln", seh: [0, 0] }], [108, 11, { arme: [{ winkel: [34, 104], hand: "faust" }, { winkel: [30, 98], hand: "faust" }], brauen: "sorge", mund: "runter", augen: "gross" }], [186, 14, f => ({ ...MENSCH.freude(f, { blick: 315 }), seh: [0, 0] })], [222, 14, { arme: [{ winkel: [66, 14], hand: "offen" }, HUEFTEN[1]], kopf: { neig: 0 }, huefte: [0, 0] }]] }), [[82, 12]]);
  },
  // Turm aus Sand mit Zinnen; u lässt ihn zerfließen
  turm(x, y, b, h, u) {
    const hh = h * (1 - u), bb = b * (1 + 0.7 * u), n = 3, z = 15 * Math.max(1 - 2.4 * u, 0), r = Math.min(b * 0.5 * Math.min(u * 2, 1), hh); if (hh < 5) return "";
    let d = `M${r1(x - bb / 2 - 14 * u)},${y}L${r1(x - b / 2)},${r1(y - hh + r)}Q${r1(x - b / 2)},${r1(y - hh)} ${r1(x - b / 2 + r)},${r1(y - hh)}`;
    if (z > 1 && u < 0.05) { d = `M${r1(x - bb / 2)},${y}L${r1(x - b / 2)},${r1(y - hh)}`; const s = b / (2 * n - 1); for (let j = 0; j < n; j++) { d += `v${r1(-z)}h${r1(s)}v${r1(z)}`; if (j < n - 1) d += `h${r1(s)}`; } }
    d += u >= 0.05 ? `H${r1(x + b / 2 - r)}Q${r1(x + b / 2)},${r1(y - hh)} ${r1(x + b / 2)},${r1(y - hh + r)}L${r1(x + bb / 2 + 14 * u)},${y}Z` : `L${r1(x + bb / 2)},${y}Z`;
    return `<path d="${d}" fill="${WEISS}"${st(5)}/>` + (u < 0.25 ? `<path d="M${r1(x - 9)},${r1(y - hh * 0.5)}v-18a9,9 0 0 1 18,0v18Z" fill="${INK}"/>` : "") + strich([0.2, 0.75].map((t, j) => `M${r1(x + (j ? -0.3 : 0.12) * b)},${r1(y - hh * t)}h7M${r1(x + (j ? 0.2 : -0.2) * b)},${r1(y - hh * (t - 0.08))}h7`).join(""), 5, rund);
  },
  fahne: (x, y, g, fill, f, w = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${strich(`M0,0V${-g}`, 5, rund)}<path d="M0,${-g}Q${r1(g * 0.35)},${r1(-g + 7 * Math.sin(f / 5))} ${r1(g * 0.8)},${r1(-g * 0.76)}Q${r1(g * 0.35)},${r1(-g * 0.62 + 7 * Math.sin(f / 5 + 1))} 0,${r1(-g * 0.5)}Z" fill="${fill}"${st(5)}/></g>`,
  zeige(f) {
    const { Y, G } = this, X = 720, K = 1400, MW = "url(#p39b-w)";
    this.meer.innerHTML = strand("p39b-w", f, Y); const by = NATUR.wellenhoehe(f, 1130, { oben: Y - 250, welle: 7, laenge: 260 });
    this.boot.innerHTML = `<g transform="translate(1130 ${r1(by + 12)}) rotate(${r1(2.5 * Math.sin(f / 15))})"><path d="M-64,-26H72L50,22H-44Z" fill="${WEISS}"${st(5)}/><path d="M4,-26V-150L70,-46H4M-6,-120V-46H-50Z" fill="${WEISS}"${st(5)}/></g>`;
    // Welle: kommt von links aus dem Wasser, läuft aus, zieht sich zurück
    const hin = sanft((f - 100) / 62), her = sanft((f - 184) / 44), xf = mische(60, 1740, hin) - 1760 * her, hw = mische(170, 26, sanft((f - 104) / 52)) * (1 - 0.6 * her) * weg(f, 98, 12);
    // große Burg: Mauer und fünf Türme
    const u = i => 0.76 * sanft((f - 128 - i * 5) / 30), flach = sanft((f - 132) / 40); let s = "";
    s += this.turm(X, Y - 8, 92, 330, u(2)) + this.turm(X - 84, Y - 4, 80, 250, u(1)) + this.turm(X + 84, Y - 4, 80, 262, u(3));
    const mh = 128 * (1 - 0.6 * flach), mb = 330 + 90 * flach; s += f < 132 ? `<path d="M${X - 165},${Y + 8}V${Y - 128}h28v18h32v-18h28v18h32v-18h30v18h30v-18h30v18h32v-18h28v18h32v-18h28V${Y + 8}Z" fill="${WEISS}"${st(5)}/>` : haufen(X, Y + 8, mb, mh, 12, WEISS, 5);
    if (f < 136) s += `<path d="M${X - 34},${Y + 8}v-52a34,34 0 0 1 68,0v52Z" fill="${INK}"${st(5)}/>` + strich(`M${X - 120},${Y - 70}h22M${X - 90},${Y - 46}h22M${X + 80},${Y - 74}h22M${X + 108},${Y - 44}h22`, 3.5, rund);
    s += this.turm(X - 180, Y + 12, 88, 190, u(0)) + this.turm(X + 180, Y + 12, 88, 196, u(4));
    // Fahne: wird aufgesteckt, kippt am Ende um
    const a = this.A(f), auf = weg(f, 5, 12), ks = [X - 180, mische(Y + 12 - 190, Y - 20, u(0) / 0.76)], kip = sanft((f - 134) / 22), fuss = [mische(a.x + 98, ks[0], auf), mische(Y - 232, ks[1] + 6, auf) - 18 * Math.sin(Math.PI * auf)], fw = mische(12, 0, auf) - 66 * kip, laesst = weich(f, 18, 9);
    if (laesst < 1) { a.arme = [a.arme[0], ueber({ zu: [fuss[0] + 3, fuss[1] - 16], hand: "faust", lage: "hinten" }, a.arme[1], laesst)]; a.lehne += 13 * (1 - laesst) * mische(.4, 1, auf); }
    const fahne = this.fahne(...fuss, 92, WEISS, f, fw); this.gross.innerHTML = s + (f >= 18 ? fahne : ""); setze(this.a, mal(a, () => ({ hinten: "" }))); if (f < 18) this.gross.innerHTML = s + fahne;
    // kleine Burg mit Graben
    const gr = Math.min(f / 62, 1), zugt = 0.25 + 0.75 * gr, voll = weg(f, 156, 14) * (1 - 0.25 * her), a0 = 0.35; let g = "";
    const pkt = (r, m, w) => [K + r * Math.cos(w), Y + 8 + m * Math.sin(w)], bog = (r, m, bis) => { const p = []; for (let i = 0; i <= 40; i++) p.push(pkt(r, m, a0 - bis * PI2 * i / 40)); return p; };
    const aussen = bog(226, 62, zugt), innen = bog(162, 38, zugt).reverse(); g += zugt > 0.995 ? `<ellipse cx="${K}" cy="${Y + 8}" rx="226" ry="62" fill="url(#p39b-r)"${st(5)}/>` + (voll > 0.02 ? `<ellipse cx="${K}" cy="${Y + 8}" rx="${r1(162 + 64 * voll)}" ry="${r1(38 + 24 * voll)}" fill="${MW}"${st(3.5)}/>` : "") + `<ellipse cx="${K}" cy="${Y + 8}" rx="162" ry="38" fill="${WEISS}"${st(5)}/>` : vieleck([...aussen, ...innen], "url(#p39b-r)", 5);
    this.graben.innerHTML = g; this.klein.innerHTML = this.turm(K, Y + 2, 84, 150, 0) + this.turm(K - 72, Y + 16, 64, 96, 0) + this.turm(K + 72, Y + 16, 64, 96, 0) + this.fahne(K, Y - 160, 78, GRUEN, f);
    // gräbt gebückt, bis der Kreis geschlossen ist
    const b = this.B(f), tief = 1 - weich(f, 64, 14), hub = Math.sin(f * PI2 / 20), sch = [b.x - 74 + 8 * hub, Y - 44 - 15 * hub]; let v = "";
    if (tief > 0) { b.huefte = [mische(0, 5, tief), mische(0, 9, tief)]; b.lehne = 46 * tief + 3 * hub * tief; b.kruemme = 20 * tief; b.kopf = { neig: -10 * tief }; b.arme = [0, 1].map(i => ueber({ winkel: [4, 14] }, { zu: [sch[0] + (i ? 4 : 0), sch[1] - (i ? 14 : 0)], hand: "faust", haelt: true, lage: i ? "zwischen" : "hinten" }, tief)); }
    const spaten = `<g transform="translate(${r1(sch[0])} ${r1(sch[1])}) rotate(${r1(24 + 9 * hub)})">${viereck(-5.5, -30, 11, 44, WEISS, 5)}<path d="M-18,12H18L15,46Q0,62 -15,46Z" fill="${INK}"${st(5)}/><path d="M0,20V42" stroke="${WEISS}" stroke-width="3" stroke-linecap="round"/></g>`; setze(this.b, mal(b, () => ({ ding: f < 72 ? spaten : "" })) + (f >= 72 ? "" : ""));
    if (f < 66) for (let i = 0; i < 5; i++) { const T = 20, t = ((f + i * 4) % T) / T; v += kreis(sch[0] - 6 - (40 + 12 * i) * t, Y + 10 - 130 * t * (1 - t) * 2, 5.5, WEISS, 3); }
    // Wasser: Blatt über dem Sand, vorn ein Schaumrand
    if (f >= 100 && f < 222 && xf > 90) {
      const li = 96, sperre = xf > K - 226, x1 = Math.min(xf, K - 216), top = x => Y + 22 - hw * Math.pow(Math.max((x - li) / (x1 - li), 0), 1.4) - 5 * Math.sin(x / 60 + f / 4), P = []; for (let i = 0; i <= 14; i++) { const x = mische(li, x1, i / 14); P.push([x, top(x)]); }
      const nase = her > 0 ? 20 : hw * 0.42; v += `<path d="${kurve(P)}Q${r1(x1 + nase)},${r1(Y + 22 - hw * 0.8)} ${r1(x1 + nase * 0.8)},${r1(Y + 26 - hw * 0.4)}T${r1(x1 + nase * 1.1)},${Y + 40}Q${r1(mische(li, x1, .6))},${Y + 66} ${li},${Y + 58}Z" fill="${MW}"${st(5)}/>`;
      if (sperre) { const y1 = Math.min(xf, 1700), vx = Math.max(y1, K - 190); v += `<path d="M${K - 230},${Y + 36}Q${K - 150},${Y + 74} ${K},${Y + 76}T${r1(vx)},${Y + 60}Q${r1(vx + 24)},${Y + 74} ${r1(vx - 10)},${Y + 86}Q${K},${Y + 104} ${K - 250},${Y + 62}Z" fill="${MW}"${st(5)}/>`; }
      const ku = her > 0 ? 0.5 : 1; for (let i = 0; i < 9; i++) { const t = i / 8, x = x1 + nase * (0.5 + 0.5 * Math.sin(t * 5 + f * 0.3)) - 26 * (1 - t), y = mische(Y + 16 - hw * 0.9, Y + 46, t), r = (12 + 12 * zufall(i)) * ku * (0.6 + hw / 330); v += kreis(x, y, r, WEISS, 5); }
    }
    this.welle.innerHTML = v;
    // Pfützen bleiben zurück
    const pf = sanft((f - 206) / 20); this.vorn.innerHTML = pf > 0 ? [[350, 62, 90], [600, 76, 110], [960, 56, 100]].map(([x, dy, b]) => `<ellipse cx="${x}" cy="${Y + dy}" rx="${r1(b * pf)}" ry="${r1(14 * pf)}" fill="${MW}"${st(3.5)}/>`).join("") : "";
  }
};

/* ---- 459 Horizont als Rollo --------------------------------------------------------------------- */
const p39rollo = {
  n: 250, G: 3.3,
  baue(svg) {
    const B = 690; this.B = B; this.Y = 850; svg.innerHTML = grundflaeche("p39r-r") + `<defs>${NACHTLINIEN("p39r-l", 1.4)}</defs>`;
    // dahinter: Fluss, Berge, Stadt, Meer, wieder ein Horizont mit Griff
    this.weit = neu(svg, `<g transform="translate(1390 330)">${sonne(92, 0.2, 5)}</g><g transform="translate(200 235)">${wolke(9)}</g><g transform="translate(980 250)">${wolke(7)}</g>` +
      `<path d="M-30,560L160,330L250,420L420,190L600,410L700,320L900,540L1950,540V720H-30Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + `<path d="M420,190L372,255L404,282L430,254L462,284L486,270ZM160,330L122,376L160,392L196,364ZM700,320L664,350L700,376L732,360Z" fill="url(#p39r-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich("M430,300l40,70l-20,50M200,430l40,50M720,400l40,60M560,420l-40,60", 4) +
      NATUR.moire("p39r-w", 0) + `<path d="M860,470H1950V600H860Z" fill="url(#p39r-w)" stroke="${INK}" stroke-width="5"/>` + "" + `<path d="M1660,470q60,-70 150,-46t110,46Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` +
      `<path d="M-30,560C300,500 640,540 960,530S1500,540 1950,520V740H-30Z" fill="${PAPIER}" stroke="${INK}" stroke-width="5"/>` + [[1080, 60, 110], [1140, 50, 170], [1194, 70, 90], [1264, 44, 210], [1312, 64, 130], [1380, 56, 80]].map(([x, b, h], i) => viereck(x, 556 - h, b, h, i % 2 ? "url(#p39r-r)" : WEISS, 5) + (i % 2 ? "" : strich(`M${x + b * 0.35},${570 - h}v${h - 34}M${x + b * 0.68},${570 - h}v${h - 34}`, 4))).join("") + vieleck([[1256, 346], [1286, 290], [1316, 346]], WEISS, 5) +
      `<path transform="translate(190 0)" d="M700,740C900,690 560,640 760,600S900,560 860,532H886C930,566 830,590 850,612S1090,690 1010,740Z" fill="url(#p39r-w)" stroke="${INK}" stroke-width="5"/>` + [[250, 640, 0.8], [340, 660, 1], [470, 636, 0.7], [1600, 640, 0.9], [1710, 660, 1.1]].map(([x, y, g]) => tanne(x, y, g)).join(""));
    this.rad = neu(svg, ""); this.rollo = neu(svg, ""); this.rohr = neu(svg, "");
    // das Bild auf dem Rollo: ein einfacher Hügel mit Haus
    this.rbild = `<rect x="-20" y="-60" width="1960" height="${B + 60}" fill="${PAPIER}" stroke="${INK}" stroke-width="5"/><g transform="translate(1500 210)">${sonne(66, 0, 5)}</g><g transform="translate(700 200)">${wolke(10)}</g><path d="M-20,560C300,430 620,440 960,540S1600,560 1940,470V${B}H-20Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>${viereck(360, 400, 130, 90, WEISS, 5)}${vieleck([[340, 402], [425, 330], [510, 402]], "url(#p39r-r)", 5)}${viereck(408, 440, 34, 50, WEISS, 5)}` + tanne(610, 500, 0.9) + tanne(1650, 560, 1.1) + strich([[180, 620], [560, 640], [900, 610], [1240, 640], [1500, 630], [1800, 600]].map(([x, y]) => bueschel(x, y, 1)).join(""), 3.5, rund);
    neu(svg, `<path d="M-30,${B + 14}H1950V1120H-30Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + strich([[90, 790], [330, 900], [520, 800], [1180, 880], [1380, 790], [1560, 920], [1790, 810], [860, 960], [240, 1000], [1700, 1010]].map(([x, y]) => bueschel(x, y, 1.2)).join(""), 3.5, rund)); this.stange = neu(svg, ""); this.fig = neu(svg, "");
    const { G, Y } = this; this.P = person({ wer: "busch", g: G, x: 190, y: Y, blick: 90, saat: 3, wege: [{ ab: 4, geh: 820, takt: 6, schritt: 26 }, { ab: 118, dreh: 45, n: 13 }], haltung: [[0, 0, {}], [46, 10, { mund: "gepresst", seh: [.3, .6] }], [70, 14, { seh: [.3, -.6], brauen: "aerger" }], [98, 7, { mund: "warnen", augen: "kneifen", brauen: "keine" }], [118, 12, { arme: [{ winkel: [50, 62], hand: "offen" }, { winkel: [66, 50], hand: "offen" }], augen: "gross", brauen: "hoch", mund: "o", seh: [.4, -.5] }], [168, 14, { arme: [HUEFTEN[0], { winkel: [92, 14], hand: "offen" }], augen: "froh", mund: "froh", brauen: "keine", seh: [0, 0] }]] });
  },
  zeige(f) {
    const { Y, B, G } = this, x1 = 820, gx = x1 + 78, he = 62, los = 97, ziel = 74, p = this.P(f);
    // Stange: liegt am Boden, folgt den Händen, schnellt dann hoch und schlägt nach
    const oben = Y - 86 * G; let y = B; if (f >= he && f < los) y = mische(B, oben - 31, sanft((f - he) / 32)) + 12 * Math.sin(Math.PI * anteil(f, 91, 7)); else if (f >= los) { const t = Math.min((f - los) / 13, 1); y = mische(oben - 31, ziel, t * t); if (f >= los + 13) y = ziel + 46 * Math.abs(Math.sin((f - los - 13) * 0.34)) * Math.exp(-(f - los - 13) / 11); }
    // Hände am Griff: bücken, heben, hochstoßen
    const fasst = weich(f, 46, 13), hebt = weich(f, he, 22), stoesst = weich(f, 94, 5), senkt = weich(f, 108, 12), beuge = MENSCH.beuge(fasst * (1 - hebt), .72);
    if (f > 44 && f < 122) { p.lehne += beuge.lehne - 5 * hebt * (1 - senkt); p.kruemme += beuge.kruemme; p.huefte = [p.huefte[0] + beuge.huefte[0], p.huefte[1] + beuge.huefte[1] - .3 * stoesst * (1 - senkt)]; p.kopf = { neig: beuge.kopf.neig - 10 * hebt * (1 - senkt) };
      const am = i => ({ zu: [gx - 30 + i * 26, Math.max(f < los ? y + 33 : oben - 8, oben - 8)], hand: f < los ? "faust" : "offen", lage: i ? "hinten" : "vorn" }); p.arme = p.arme.map((a, i) => senkt > 0 ? ueber(am(i), a, senkt) : ueber(a, am(i), fasst)); }
    setze(this.fig, mal(p));
    this.rollo.innerHTML = `<g transform="translate(0 ${r1(y - B)})">${this.rbild}</g>`; const wick = anteil(B - y, 0, B - ziel), R = 20 + 22 * wick;
    // Welle, auf die sich das Bild wickelt
    const dr = (B - y) * 1.6; this.rohr.innerHTML = `<rect x="-20" y="${r1(26 - R)}" width="1960" height="${r1(2 * R)}" fill="${WEISS}"${st(5)}/>` + strich([...Array(4)].map((_, i) => { const a = ((dr / 40 + i * 1.57) % PI2), c = Math.cos(a); return Math.sin(a) > 0 ? `M-20,${r1(26 - R * c)}H1940` : ""; }).join(""), 3);
    this.stange.innerHTML = `<rect x="-20" y="${r1(y - 9)}" width="1960" height="20" fill="${WEISS}"${st(5)}/>` + strich(`M${gx - 34},${r1(y + 11)}v10M${gx + 34},${r1(y + 11)}v10`, 5) + `<rect x="${gx - 56}" y="${r1(y + 20)}" width="112" height="22" fill="${GRUEN}"${st(5)}/>` + (f >= los && f < los + 12 ? strich([-420, -200, 260, 480].map(d => `M${gx + d},${r1(y + 40)}v${70}`).join(""), 5, rund) : "");
    // Windrad dreht sich in der neuen Landschaft
    this.rad.innerHTML = [[1500, 560, 1], [1620, 590, 1.25]].map(([wx, wy, g], i) => `<g transform="translate(${wx} ${wy}) scale(${g})"><path d="M-5,0L-3,-130H3L5,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><g transform="translate(0 -130) rotate(${r1(f * 3 + i * 40)})">${[0, 120, 240].map(a => `<path d="M-4,0Q-10,-30 0,-66Q8,-30 4,0Z" transform="rotate(${a})" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`).join("")}${kreis(0, 0, 6, INK, 0)}</g></g>`).join("");
  }
};

Object.assign(EFFEKTE, { p39feuer, p39stern, p39schnee, p39kerze, p39schnur, p39tuch, p39schipp, p39eis, p39burg, p39rollo });
}
