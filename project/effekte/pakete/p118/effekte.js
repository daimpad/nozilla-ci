/* Metaphern, Paket 118: Handschuhe, Klavier, Kommode, Drehtür (1180 bis 1189). Aufbau: EFFEKTE.md, Bauweise. */
"use strict";
{
/* ==== Figuren und kleine Helfer (Stand Paket 66) ==== */
const klemm = (x, a, b) => Math.min(Math.max(x, a), b), ganz = (x, n) => ((x % n) + n) % n;
/* ---- Figuren ------------------------------------------------------------
   spiel(f, start, [[ab, dauer, { … }], [ab, "geh", Weg, { … }], …]) → Angaben für MENSCH.stelle(). Jeder Eintrag ändert nur, was er nennt.
   Weg ist ein Ziel x, [x, y] oder eine Liste von Punkten; dauer legt fest, wie viele Bilder der Gang braucht. Kein Fuß rutscht:
   Beim Drehen setzt die Figur die Füße um, beim Gehen auf einer Kurve steht jeder Fuß auf dem Weg, bis er wieder schwingt. */
const fussstand = (x, y, g, blick) => MENSCH.stand(x, y, blick, g);
const richt = (dx, dy) => ganz(Math.atan2(dx, dy * 2.2) * 180 / Math.PI, 360);
function wandert(f, { punkte, ab, dauer, g, fest, lauf = false, schritt = lauf ? 36 : 20 }) {
  const L = [0]; for (let i = 1; i < punkte.length; i++) L.push(L[i - 1] + Math.hypot(punkte[i][0] - punkte[i - 1][0], 2.2 * (punkte[i][1] - punkte[i - 1][1])));
  const lang = L[L.length - 1], ort = s => { let i = 1; while (i < L.length - 1 && s > L[i]) i++; const u = klemm((s - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1); return [0, 1].map(k => mische(punkte[i - 1][k], punkte[i][k], u)); };
  const blick = s => { if (fest !== undefined) return fest; const a = ort(Math.max(0, s - 30)), b = ort(Math.min(lang, s + 30)); return richt(b[0] - a[0], b[1] - a[1]); };
  const n = Math.max(1, Math.round(lang / (schritt * g))) + 1, G = MENSCH.gang(f, { von: [0, 0], bis: [lang, 0], ab, g, lauf, schritt, takt: dauer / n, blick: 90 }), [x, y] = ort(G.x), th = blick(G.x);
  const beine = G.beine.map((b, i) => { const s = i ? 1 : -1, hoch = b.fuss[1] - (i ? -3 * g : 0), a = blick(b.fuss[0]) * Math.PI / 180, q = ort(b.fuss[0]); return { fuss: [q[0] + s * 7.5 * Math.cos(a) * g, q[1] + hoch - (s * Math.sin(a) < 0 ? 0 : 3 * Math.abs(Math.sin(a)) * g)], winkel: b.winkel }; });
  if (punkte.length < 3) return { ...G, x, y, blick: th, beine };
  /* auf einer Kurve dreht sich die Figur: Die Hände schwingen in Laufrichtung, der Ort im Bild folgt aus der Drehung */
  const RAD = Math.PI / 180, c = Math.cos(th * RAD), s_ = Math.sin(th * RAD), arme = G.arme.map((q, i) => { const s = i ? 1 : -1, [a, b] = q.winkel, vor = 15.6 * Math.sin(a * RAD) + 17 * Math.sin((a + b) * RAD) + 30 * Math.sin(G.lehne * RAD), hoch = 56.5 - 15.6 * Math.cos(a * RAD) - 17 * Math.cos((a + b) * RAD), z = vor * c - s * 17 * s_; return { zu: [x + (s * 17 * c + vor * s_) * g, y + (G.huefte[1] - hoch + 0.18 * z) * g], hand: q.hand }; });
  return { ...G, x, y, blick: th, beine, arme };
}
/* Beim Drehen laufen die Hände von Ort zu Ort, sonst springen sie, wenn aus vorn die Seite wird */
const drehArme = (P, Z, M, u) => { const o = q => MENSCH.stelle({ ...q, beine: undefined, ding: "@@" }).haende, a = o(P), b = o(Z); return [0, 1].map(i => { const p = P.arme[i] || {}, z = Z.arme[i] || {}, h = q => q.hand || (q.nach || {}).hand; return { zu: [mische(a[i][0], b[i][0], u), mische(a[i][1], b[i][1], u)], hand: u < 0.5 ? h(p) : h(z), lage: u < 0.5 ? p.lage : z.lage }; }); };
function spiel(f, start, liste) {
  let P = { g: 3, blick: 0, arme: [{}, {}], ...start };
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const z = Array.isArray(q) ? (Array.isArray(q[0]) ? q : [q]) : [[q, P.y]], punkte = [[P.x, P.y], ...z], s = wandert(f, { punkte, ab, g: P.g, ...mehr }), d = f - ab, { beine, ...rest } = P;
      if (d < mehr.dauer) { const an = Math.min(d / 7, (mehr.dauer - d) / 7, 1); return MENSCH.antritt(rest, { ...s, lehne: mische(P.lehne || 0, s.lehne, Math.min(d / 7, 1)), arme: [0, 1].map(i => mehr.arme && mehr.arme[i] ? mehr.arme[i] : { von: d < 8 ? P.arme[i] || {} : {}, nach: s.arme[i], t: MENSCH.weich(an) }), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) }, d); }
      const e = z[z.length - 1]; P = { ...rest, x: e[0], y: e[1], blick: s.blick, lehne: 0, arme: mehr.arme || HAENGT };
    } else {
      const u = MENSCH.weich(anteil(f, ab, n)), Z = { ...P, ...q };
      if (u >= 1) { P = Z; if (!q.beine && q.blick !== undefined) delete P.beine; continue; }
      const M = MENSCH.misch(P, Z, u); if (Math.abs((Z.blick - P.blick + 540) % 360 - 180) > 20) M.arme = drehArme(P, Z, M, u);
      if (Z.blick !== P.blick && !Z.beine) {
        const a = P.beine || fussstand(P.x, P.y, P.g, P.blick), b = fussstand(Z.x, Z.y, Z.g, Z.blick);
        M.beine = a.map((p, i) => { if (!p.fuss) return b[i]; const t = MENSCH.weich(anteil(f, ab + (i ? n * 0.4 : 0), n * 0.6)); return { fuss: [mische(p.fuss[0], b[i].fuss[0], t), mische(p.fuss[1], b[i].fuss[1], t) - 2.4 * P.g * Math.sin(Math.PI * t)] }; });
      } else if (Z.beine && !P.beine) M.beine = MENSCH.misch({ beine: fussstand(P.x, P.y, P.g, P.blick) }, { beine: Z.beine }, u).beine;
      P = M;
    }
  }
  return { ...P, beine: P.beine || fussstand(P.x, P.y, P.g, P.blick), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) };
}
const MIENE = {
  ruhig: { augen: "punkt", brauen: undefined, mund: "ruhig" }, ernst: { augen: "punkt", brauen: "tief", mund: "gerade" }, froh: { augen: "froh", brauen: undefined, mund: "lachen" }, staunt: { augen: "gross", brauen: "hoch", mund: "staunen" },
  sorge: { augen: "gross", brauen: "sorge", mund: "welle" }, muehe: { augen: "punkt", brauen: "tief", mund: "gepresst" }, ratlos: { augen: "punkt", brauen: "hoch", mund: "schief" }, ruft: { augen: "punkt", brauen: "tief", mund: "lachen" }, schwindel: { augen: "kneifen", brauen: undefined, mund: "welle" } };
/* Haltungen der Arme: zuckt, breit, Hände in den Hüften, am Kopf */
const ZUCKT = [{ winkel: [32, 74], hand: "offen" }, { winkel: [32, 74], hand: "offen" }], BREIT = [{ winkel: [74, 8], hand: "offen" }, { winkel: [74, 8], hand: "offen" }], HAENGT = [{}, {}];
const hueften = (x, y, g) => [[-15.5, -1], [15.5, 1]].map(([d, e]) => ({ zu: [x + d * g, y - 36 * g], ellbogen: e, hand: "faust" }));
const anKopf = (x, y, g, blick = 0) => { const s = Math.sin(blick * Math.PI / 180); return (Math.abs(s) > 0.5 ? (s > 0 ? [[-13, 87], [9, 97]] : [[-9, 97], [13, 87]]) : [[-17, 86], [17, 86]]).map(([d, h]) => ({ zu: [x + d * g, y - h * g], hand: "offen" })); };
const punkt = (a, b, t) => [mische(a[0], b[0], t), mische(a[1], b[1], t)];
const stelle = p => MENSCH.stelle({ strich: 5, ...p });

/* ---- Kleine Helfer ------------------------------------------------------ */
const setze = (g, svg) => { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } };
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const sanft = t => { t = klemme(t); return t * t * (3 - 2 * t); };
const lin = (f, ab, n) => klemme((f - ab) / n);
/* gleichmäßiger Weg mit weichem Anfang und Ende */
const fahrt = (f, ab, n, k = 0.18) => { const t = lin(f, ab, n), v = 1 / (1 - k); return t < k ? v * t * t / (2 * k) : t > 1 - k ? 1 - v * (1 - t) * (1 - t) / (2 * k) : v * (t - k / 2); };
const feder = (n, a = 1, w = 0.8, d = 6) => n < 0 ? 0 : a * Math.exp(-n / d) * Math.sin(n * w);
const strich = (d, w = 4.5, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const form = (d, fill = WEISS, w = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const eck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const kiste = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const ring = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const ohne = (x, y, b, h, fill) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"/>`;
const bei = (x, y, svg, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr}">${svg}</g>`;
const dreh = w => ` rotate(${r1(w)})`;
const zieh = p => "M" + ecken(p).replace(/ /g, "L");
/* weiche Kurve durch Punkte */
function kurve(p) {
  const q = i => p[klemme(i, 0, p.length - 1)]; let d = "M" + ecken([p[0]]);
  for (let i = 0; i < p.length - 1; i++) { const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; d += "C" + ecken([[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]); }
  return d;
}
/* kurze Striche rund um einen Punkt, wachsen in 8 Bildern nach außen */
function schlag(n, x, y, r = 40, m = 7, von = 0, bis = PI2, lang = 30, w = 5) {
  if (n < 0 || n >= 8) return ""; let d = "";
  for (let i = 0; i < m; i++) { const a = von + (bis - von) * i / (m - (bis - von > 6 ? 0 : 1)), q = r + n * 6, l = lang * (1 - n / 10); d += `M${ecken([[x + q * Math.cos(a), y + q * Math.sin(a)]])}L${ecken([[x + (q + l) * Math.cos(a), y + (q + l) * Math.sin(a)]])}`; }
  return strich(d, w);
}
/* Staub: ein paar weiße Ballen, wachsen und schrumpfen */
function staub(n, x, y, g = 1, m = 6, dauer = 18) {
  if (n < 0 || n >= dauer) return ""; const t = n / dauer; let s = "";
  for (let i = 0; i < m; i++) { const a = Math.PI * (1 + (i + 0.5) / m), q = g * (30 + 110 * haus(t)) * (0.7 + 0.5 * zufall(i + x)), r = g * (16 + 14 * zufall(i * 3 + 1)) * Math.sin(Math.PI * Math.min(t * 1.25 + 0.12, 1)); if (r > 1) s += ring(x + q * Math.cos(a) * 1.3, y + q * Math.sin(a) * 0.5, r, WEISS, 4); }
  return s;
}
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const lagen = (svg, id, n = 1, mehr = "") => { svg.innerHTML = grund(id, mehr) + "<g></g>".repeat(n); return [...svg.children].slice(-n); };
const vieleck = eck;
/* Wert über die Zeit: Anfang, dann [ab, dauer, ziel] auf der Hauskurve */
const bahn = (f, a, ...p) => { let v = a; for (const [ab, n, z] of p) { if (f < ab) break; v = mische(v, z, weg(f, ab, n)); } return v; };
/* Aufprall: 0 bis 1 mit zwei kleinen Sprüngen */
const fall = (f, ab, n) => { const t = (f - ab) / n; if (t <= 0) return 0; if (t < 1) return t * t; const u = (t - 1) / 0.6, v = (t - 1.6) / 0.35; return u < 1 ? 1 - 0.55 * u * (1 - u) : v < 1 ? 1 - 0.16 * v * (1 - v) : 1; };
/* Platte statt Horizontlinie: hinten y0, vorn y1, darunter die Kante */
const steg = (x0, x1, y0, y1, rand = 60, d = 22, w = 5) => vieleck([[x0 - rand, y1], [x1 + rand, y1], [x1 + rand, y1 + d], [x0 - rand, y1 + d]], WEISS, w) + vieleck([[x0, y0], [x1, y0], [x1 + rand, y1], [x0 - rand, y1]], WEISS, w);
/* Figur mit einem Ding, dessen Ort aus den Händen folgt: ding(haende, stand) */
const mit = (p, ding, wo = "ding") => stelle({ ...p, [wo]: ding(stelle({ ...p, ding: "@@" }).haende) });
/* Hand im Körpermaß: seit nach rechts (von vorn gesehen), vor, hoch; stimmt bei jeder Blickrichtung */
const koerperpunkt = (p, seit, vor, hoch) => { const a = p.blick * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [p.x + (seit * c + vor * s) * p.g, p.y + (0.18 * (vor * c - seit * s) - hoch) * p.g]; };
/* Miene mit der Zeit: [[ab, Miene, mehr], …] */
const miene = (f, l) => { let r = l[0]; for (const q of l) if (f >= q[0]) r = q; return { ...MIENE[r[1]], seh: undefined, ...(r[2] || {}) }; };
/* Arm von der Ruhe zu einem Punkt: u 0 hängt, 1 liegt an; mehr: hand, ellbogen, lage, haelt */
const greif = (q, u = 1, mehr = {}, von = {}) => u <= 0 ? { ...von } : u >= 1 ? { zu: q, ...mehr } : { von, nach: { zu: q, ...mehr }, t: u, hand: mehr.hand, lage: mehr.lage, haelt: mehr.haelt };


/* ==== Dinge mit Gesicht (Stand Paket 65): DING.miene, DING.mime, DING.arm, DING.wesen … ==== */
const DING = (() => {
const strichArt = (w, fill = "none") => ` fill="${fill}" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
const linie = (d, w = 5, fill = "none") => `<path d="${d}"${strichArt(w, fill)}/>`;
const eck = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(b, 0))}" height="${r1(Math.max(h, 0))}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"` : ""}/>`;
const vieleck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"` : ""}/>`;
/* helle Linie auf schwarzer Fläche */
const hell = (d, w = 5) => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(r, 0))}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ""}/>`;
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const an = (x, y, innen, dreh = 0, sx = 1, sy = sx) => `<g transform="translate(${r1(x)} ${r1(y)})${dreh ? ` rotate(${dreh.toFixed(2)})` : ""}${sx !== 1 || sy !== 1 ? ` scale(${sx.toFixed(4)} ${sy.toFixed(4)})` : ""}">${innen}</g>`;
/* Rohr, Kabel oder Stiel: heller Zug mit Tinte zu beiden Seiten */
const rohr = (d, b, w = 5, fill = WEISS) => `<path d="${d}"${strichArt(b)}/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${b - 2 * w}" stroke-linejoin="round" stroke-linecap="round"/>`;

/* ---- Mimik ----
   Eine Miene ist ein Satz Zahlen, jede läuft stufenlos: auf (Lider, 0 zu bis 1), bx, by (Blick), wange (unteres Lid, 1 lacht),
   braue (Winkel, + zornig, − besorgt), bl (Länge der Braue, 0 keine), bh (Höhe), mb (halbe Breite des Munds), mk (Bogen, + lächelt),
   mo (offen 0 bis 1), rot (Wangen im Raster), da (0 kein Gesicht, 1 da). */
const RUHIG = { auf: .86, bx: 0, by: 0, wange: 0, braue: 0, bl: 0, bh: 0, mb: 17, mk: .25, mo: 0, rot: 0, da: 1, aufl: 1 };
const MIENE = {
  ruhig: {}, froh: { wange: .5, mk: .85, mb: 23, auf: 1 }, lacht: { auf: 0, wange: 1, mk: .9, mb: 26, mo: .85 }, selig: { auf: 0, wange: 1, mk: .7, mb: 20 },
  staunt: { auf: 1.12, bl: 1, bh: 1, mb: 9, mk: 0, mo: .7 }, angst: { auf: 1.15, bl: 1, braue: -20, bh: .7, mb: 18, mk: -.8, mo: .35 }, kneift: { auf: 0, wange: .35, bl: 1, braue: 12, bh: -.5, mb: 20, mk: -.5 },
  grimmig: { auf: .62, bl: 1, braue: 18, bh: -.35, mb: 20, mk: -.55 }, traurig: { auf: .66, bl: 1, braue: -18, bh: .2, mb: 15, mk: -.7 }, skeptisch: { auf: .55, bl: 1, braue: 4, bh: .1, mb: 14, mk: -.1 },
  verlegen: { auf: .8, bl: 1, braue: -14, bh: .5, mb: 11, mk: -.25, rot: 1 }, muede: { auf: .34, mb: 12, mk: -.15 }, schlaeft: { auf: 0, mb: 9, mk: .15 }, gaehnt: { auf: 0, wange: .2, mb: 15, mk: 0, mo: 1.25, bl: 1, bh: .8, braue: -8 }, singt: { auf: 0, wange: .9, mb: 12, mk: .1, mo: 1, bl: 1, bh: .7, braue: -8 }
};
const mimik = (...t) => Object.assign({}, RUHIG, ...t.map(q => typeof q === "string" ? { bl: 0, bh: 0, braue: 0, mo: 0, wange: 0, rot: 0, ...MIENE[q] } : q));
/* Spielplan: mime(Anfang, [[ab, Dauer, "froh" | {…} | f => ({…})], …]); jede Angabe geht aus der vorigen hervor. Dazu der Lidschlag */
function mime(anfang, plan, saat = 1) {
  return f => {
    let p = mimik(...[].concat(anfang));
    for (const [ab, n, z] of plan) { if (f < ab) break; const q = typeof z === "function" ? z(f) : z, ziel = Array.isArray(q) ? mimik({ da: 1 }, ...q) : typeof q === "string" ? mimik({ bx: p.bx, by: p.by, da: 1 }, q) : { ...p, ...q }, u = n ? weichU((f - ab) / n) : 1; const m = {}; for (const k in ziel) m[k] = mische(p[k], ziel[k], u); p = m; }
    const b = (f + 41 * saat) % 97; if (b < 5) p = { ...p, auf: p.auf * [.5, .05, 0, .2, .7][Math.floor(b)] };
    return p;
  };
}
/* Teil einer Kreisscheibe zwischen zwei Höhen: So schieben sich die Lider über Auge und Pupille */
function scheibe(cx, cy, r, yo, yu, bo = 0, bu = 0) {
  const o = Math.min(Math.max(yo - cy, -r), r), u = Math.min(Math.max(yu - cy, -r), r); if (u - o < .4) return "";
  const xo = Math.sqrt(Math.max(r * r - o * o, 0)), xu = Math.sqrt(Math.max(r * r - u * u, 0)), z = v => Math.round(v * 10) / 10;
  return `M${z(cx - xo)} ${z(cy + o)}A${z(r)} ${z(r)} 0 0 0 ${z(cx - xu)} ${z(cy + u)}Q${z(cx)} ${z(cy + u - 2 * bu)} ${z(cx + xu)} ${z(cy + u)}A${z(r)} ${z(r)} 0 0 0 ${z(cx + xo)} ${z(cy + o)}Q${z(cx)} ${z(cy + o - 2 * bo)} ${z(cx - xo)} ${z(cy + o)}Z`;
}
/* Gesicht: (x, y) Mitte zwischen den Augen, g Größe (1: Augen 44 breit), ab halber Augenabstand; raster: Kennung für die Wangen */
function miene(x, y, g, p, { ab = 31, w = Math.max(4.6 * Math.sqrt(g), 2.6), raster, mund = 44, r: R0 = 21, fill = WEISS } = {}) {
  const da = Math.min(p.da, 1); if (da <= .02) return "";
  const r = R0 * g * Math.min(1, .55 + .45 * da) * (p.auf > 1 ? p.auf : 1); let s = "";
  for (const q of [-1, 1]) {
    const cx = x + q * ab * g, auf = Math.min(p.auf * (q < 0 ? p.aufl : 1), 1) * weichU((da - .25) / .75), dw = -q * p.braue * .7, yo = -r + 2 * r * (1 - auf) * .64, yu = r - 2 * r * (1 - auf) * .36 - p.wange * .5 * r;
    if (p.rot > .05 && raster) s += `<ellipse cx="${r1(cx + q * 12 * g)}" cy="${r1(y + 34 * g)}" rx="${r1(15 * g * p.rot)}" ry="${r1(9 * g * p.rot)}" fill="url(#${raster})"/>`;
    if (yu - yo < .2 * r) s += linie(`M${r1(cx - .92 * r)},${r1(y + .1 * r)}Q${r1(cx)},${r1(y + mische(.75, -1.5, weichU(p.wange)) * r)} ${r1(cx + .92 * r)},${r1(y + .1 * r)}`, w * 1.15);
    else { const c = Math.cos(-dw * Math.PI / 180), n = Math.sin(-dw * Math.PI / 180), px = p.bx * .5 * r, py = p.by * .5 * r, qx = px * c - py * n, qy = px * n + py * c, bo = .16 * r * Math.min((yo + r) / (.4 * r), 1), bu = .2 * r * Math.min((r - yu) / (.4 * r), 1), pu = scheibe(qx, qy, r * .46, yo - bo * .8, yu - bu * .8); s += an(cx, y, `<path d="${scheibe(0, 0, r, yo, yu, bo, bu)}"${strichArt(w, fill)}/>${pu ? `<path d="${pu}" fill="${INK}"/>` : ""}`, dw); }
    if (p.bl > .05) { const a = -q * p.braue * Math.PI / 180, l = 19 * g * p.bl * da, by = y - r - (9 + 9 * p.bh) * g; s += linie(`M${r1(cx - l * Math.cos(a))},${r1(by - l * Math.sin(a))}Q${r1(cx)},${r1(by - 5 * g)} ${r1(cx + l * Math.cos(a))},${r1(by + l * Math.sin(a))}`, w * 1.25); }
  }
  if (p.mb < .5) return s;
  const X = x + 5 * g * p.bx, Y = y + mund * g + 2 * g * p.by, b = p.mb * g * da, k = p.mk * 17 * g, o = p.mo * 27 * g * da, y0 = Y - k * .5;
  if (o < 2.5 * g) s += linie(`M${r1(X - b)},${r1(y0)}Q${r1(X)},${r1(y0 + 2 * k)} ${r1(X + b)},${r1(y0)}`, w * 1.1);
  else { const oo = y0 + Math.min(k, 6 * g) * .3 - o * .35, uu = y0 + 1.2 * Math.max(k, 0) + o * 1.25; s += `<path d="M${r1(X - b)},${r1(y0)}C${r1(X - b * .8)},${r1(oo)} ${r1(X + b * .8)},${r1(oo)} ${r1(X + b)},${r1(y0)}C${r1(X + b)},${r1(uu)} ${r1(X - b)},${r1(uu)} ${r1(X - b)},${r1(y0)}Z"${strichArt(w, INK)}/>`; if (o > 11 * g && b > 13 * g) s += `<ellipse cx="${r1(X)}" cy="${r1(y0 + .75 * (uu - y0) - 6 * g)}" rx="${r1(b * .48)}" ry="${r1(Math.min(o, 26 * g) * .17)}" fill="${WEISS}"/>`; }
  return s;
}

/* ---- Körper der Dinge ---- */
/* Dünner Arm mit Fäustling: a Schulter, e Hand, q Seite (−1 links, 1 rechts), bieg Durchhang des Ellbogens */
function arm(a, e, q = 1, w = 6, bieg = 1, hand = 10) {
  const l = Math.hypot(e[0] - a[0], e[1] - a[1]), m = [(a[0] + e[0]) / 2 + q * Math.max(18 - l * .08, 3) * bieg, (a[1] + e[1]) / 2 + Math.max(28 - l * .12, 4) * bieg];
  return linie(`M${ecken([a])}Q${ecken([m])} ${ecken([e])}`, w) + (hand ? kreis(e[0], e[1], hand, WEISS, w * .75) : "");
}
/* Zwei Füße zum zurückgelegten Weg s: Der stehende Fuß bleibt am Ort. S Schrittlänge, hub Höhe, an_ 0 bis 1 blendet zum Stand; gibt je Fuß [dx, hoch] */
const tritte = (s, S, hub, an_ = 1) => [0, .5].map(v => { let p = (s / (2 * S) + v + .25) % 1; if (p < 0) p += 1; return p < .5 ? [an_ * (S / 2 - 2 * S * p), 0] : [an_ * (S * weichU((p - .5) * 2) - S / 2), an_ * hub * Math.sin(Math.PI * (p - .5) * 2)]; });
/* Bein mit Schuh: h Hüfte, e Sohle, r Richtung des Schuhs (−1 bis 1), heb hebt die Ferse */
const bein = (h, e, r = 1, w = 6) => linie(`M${ecken([h])}Q${ecken([[(h[0] + e[0]) / 2 + 5 * r, (h[1] + e[1]) / 2]])} ${ecken([[e[0], e[1] - 6]])}`, w) + `<path d="M${r1(e[0] - 9 + 3 * r)},${r1(e[1])}h${r1(18 + 6 * Math.abs(r))}q3,-11 -9,-12h-9q-9,1 -9,12Z" transform="${r < 0 ? `translate(${r1(2 * e[0])} 0) scale(-1 1)` : ""}"${strichArt(w * .7, WEISS)}/>`;
/* Weg mit Anlauf und Auslauf bei gleichmäßiger Mitte: Anteil 0 bis 1 */
const fahrt = (u, r = .12) => { u = Math.min(Math.max(u, 0), 1); const v = 1 / (1 - r); return u < r ? v * u * u / (2 * r) : u > 1 - r ? 1 - v * (1 - u) ** 2 / (2 * r) : v * (u - r / 2); };
/* Ding auf zwei Beinen: koerper zeichnet um (0, 0) unten Mitte; arme [[x, y] | null] zum Körper; weg zurückgelegte Strecke, geht 0 bis 1 */
function wesen({ x, y, b, h, koerper, vorn = "", beinl = 40, weg: s = 0, S = 46, hub = 14, geht = 0, dir = 1, hoch = 0, neig = 0, arme, schulter = .5, spreiz = .24, w = 6, sy = 1, sx = 1, bieg = [1, 1], tief = 0 }) {
  const yb = y - beinl - hoch + tief - 3 * geht * Math.abs(Math.cos(s / S * Math.PI)), t = geht > 0 ? tritte(s, S, hub, geht) : [[0, 0], [0, 0]], B = b * sx, Hh = h * sy;
  const be = [-1, 1].map((q, i) => bein([x + q * spreiz * B, yb - 3], [x + q * spreiz * B + dir * t[i][0], y - hoch - t[i][1]], dir, w)).join("");
  const ar = arme ? arme.map((z, i) => { const q = i ? 1 : -1, pend = 16 * geht * Math.sin(s / S * Math.PI + i * Math.PI); return arm([q * B / 2, -Hh * schulter], z || [q * (B / 2 + 17) + pend, -Hh * schulter + 46], q, w, bieg[i]); }).join("") : "";
  return be + `<g transform="translate(${r1(x)} ${r1(yb)}) rotate(${neig.toFixed(2)})"><g transform="scale(${sx.toFixed(3)} ${sy.toFixed(3)})">${koerper}</g>${ar}${vorn}</g>`;
}
/* kurze Striche rund um einen Stoß oder ein Staunen */
const knall = (x, y, r, t, n = 6, a0 = 0, a1 = PI2, w = 5) => t <= 0 || t >= 1 ? "" : linie([...Array(n)].map((_, i) => { const a = a0 + (a1 - a0) * (i + .5) / n, i0 = r * (1 + .5 * t), i1 = i0 + r * .55 * (1 - t); return `M${r1(x + i0 * Math.cos(a))},${r1(y + i0 * Math.sin(a))}L${r1(x + i1 * Math.cos(a))},${r1(y + i1 * Math.sin(a))}`; }).join(""), w);
/* Tropfen, Spitze oben */
const tropfen = (x, y, r, w = 3.5, fill = WEISS) => `<path transform="translate(${r1(x)} ${r1(y)})" d="M0,${r1(-1.7 * r)}C${r1(.5 * r)},${r1(-.8 * r)} ${r1(r)},${r1(-.4 * r)} ${r1(r)},${r1(.1 * r)}A${r1(r)},${r1(r)} 0 0 1 ${r1(-r)},${r1(.1 * r)}C${r1(-r)},${r1(-.4 * r)} ${r1(-.5 * r)},${r1(-.8 * r)} 0,${r1(-1.7 * r)}Z"${strichArt(w, fill)}/>`;
/* Häkchen, Mitte (x, y), Breite b; t zeichnet es auf; als Band mit Tinte zu beiden Seiten */
const haken = (x, y, b, t = 1, fill = GRUEN, w = 5, dick = 26) => { if (t <= 0) return ""; const p = [[x - .5 * b, y + .02 * b], [x - .14 * b, y + .36 * b], [x + .5 * b, y - .38 * b]], l1 = .5, l2 = .98, l = t * (l1 + l2), z = l < l1 ? [p[0], [mische(p[0][0], p[1][0], l / l1), mische(p[0][1], p[1][1], l / l1)]] : [p[0], p[1], [mische(p[1][0], p[2][0], (l - l1) / l2), mische(p[1][1], p[2][1], (l - l1) / l2)]]; return rohr("M" + z.map(q => ecken([q])).join("L"), dick, w, fill).replaceAll('stroke-linecap="round"', 'stroke-linecap="butt"').replaceAll('stroke-linejoin="round"', 'stroke-linejoin="miter"'); };
/* Note */
const note = (x, y, g = 1, dreh = 0) => an(x, y, `<ellipse cx="0" cy="0" rx="13" ry="10" transform="rotate(-18)"/>` + linie("M11,-4V-52q4,14 20,20", 5), dreh, g);
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const feder = (f, ab, takt = 0.7, zaeh = 7) => f < ab ? 0 : Math.exp(-(f - ab) / zaeh) * Math.sin((f - ab) * takt);
const lage = (x, y, mehr = "") => `translate(${r1(x)} ${r1(y)})${mehr}`;

const weichU = u => MENSCH.weich(u);
return { linie, eck, vieleck, hell, kreis, an, rohr, mimik, mime, miene, arm, bein, tritte, wesen, knall, tropfen, haken, note };
})();
/* ==== Raumkamera (Stand Paket 64): RAUM.auge, RAUM.Welt … ==== */
const RAUM = (() => {
const RAD = Math.PI / 180, plus = (a, b, t = 1) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t], mal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], eins = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, t) => a.map((v, i) => mische(v, b[i], t)), klemm = (v, a, b) => Math.min(Math.max(v, a), b), weich = t => { t = klemm(t, 0, 1); return t * t * (3 - 2 * t); };
const stift = (w, farbe = INK) => ` stroke="${farbe}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
const zahl = v => r1(klemm(v, -9e4, 9e4)), pfad = l => { let d = ""; for (let i = 0; i < l.length; i++) d += (i ? "L" : "M") + zahl(l[i][0]) + "," + zahl(l[i][1]); return d; };

/* ---- Kamera ---- F Brennweite in Bildpunkten, mass: Bildpunkte je Einheit, bei denen ein Umriss 5 dick ist */
function auge({ ort, dreh = 0, neig = 0, roll = 0, ziel, oben = [0, 1, 0] }, { F = 1300, mass = 4, nah = 6, mx = 960, my = 540 } = {}) {
  const sy = Math.sin(dreh * RAD), cy = Math.cos(dreh * RAD), sp = Math.sin(neig * RAD), cp = Math.cos(neig * RAD), cr = Math.cos(roll * RAD), sr = Math.sin(roll * RAD);
  const t = ziel ? eins(plus(ziel, ort, -1)) : [sy * cp, sp, cy * cp], r0 = ziel ? eins(kreuz(oben, t)) : [cy, 0, -sy], u0 = ziel ? kreuz(t, r0) : [-sy * sp, cp, -cy * sp], r = [0, 1, 2].map(i => r0[i] * cr + u0[i] * sr), u = [0, 1, 2].map(i => u0[i] * cr - r0[i] * sr);
  const v = p => { const d = [p[0] - ort[0], p[1] - ort[1], p[2] - ort[2]]; return [mal(d, r), mal(d, u), mal(d, t)]; }, q = e => { const m = F / e[2]; return [mx + e[0] * m, my - e[1] * m, m]; };
  return { ort, t, r, u, F, nah, v, q, p: p => q(v(p)), tief: p => v(p)[2], w: (m, w = 5) => w * klemm((m / mass) ** .4, .3, 1.5),
    linie(l, w = 5, farbe = INK) { let d = "", m = 0, an = false; const a = l.map(v); for (let i = 1; i < a.length; i++) { let A = a[i - 1], C = a[i], weg = false, neuA = false, neuC = false;
      for (const [x, y, z, e] of [[0, 0, 1, nah], [1, 0, 4, 0], [-1, 0, 4, 0], [0, 1, 4, 0], [0, -1, 4, 0]]) { const g = A[0] * x + A[1] * y + A[2] * z - e, h = C[0] * x + C[1] * y + C[2] * z - e; if (g <= 0 && h <= 0) { weg = true; break; } if (g <= 0) { A = mix(A, C, g / (g - h)); neuA = true; } else if (h <= 0) { C = mix(A, C, g / (g - h)); neuC = true; } }
      if (weg) { an = false; continue; } const P = this.q(A), Q = this.q(C); m = Math.max(m, Math.min(P[2], 40), Math.min(Q[2], 40)); d += (an && !neuA ? "" : `M${zahl(P[0])},${zahl(P[1])}`) + `L${zahl(Q[0])},${zahl(Q[1])}`; an = !neuC; } return d ? `<path d="${d}" fill="none"${stift(this.w(m, w), farbe)}/>` : ""; } };
}
const blicke = (ort, ziel, mehr = {}) => { const d = plus(ziel, ort, -1); return { ort, dreh: Math.atan2(d[0], d[2]) / RAD, neig: Math.atan2(d[1], Math.hypot(d[0], d[2])) / RAD, ...mehr }; };
/* weiche Bahn durch Stützstellen [Bild, Wert]; Werte sind Zahlen oder Listen. Ohne Halt an den Stützstellen, in Ruhe an den Enden (ausser offen) */
function bahn(f, l, offen = false) {
  const n = l.length - 1, lis = Array.isArray(l[0][1]), W = i => lis ? l[i][1] : [l[i][1]], aus = v => lis ? v : v[0]; if (f <= l[0][0]) return l[0][1]; if (f >= l[n][0]) return l[n][1];
  let i = 0; while (f > l[i + 1][0]) i++; const h = l[i + 1][0] - l[i][0], u = (f - l[i][0]) / h;
  const st = (j, k) => { if (!j || j === n) return offen ? (j ? (W(n)[k] - W(n - 1)[k]) / (l[n][0] - l[n - 1][0]) : (W(1)[k] - W(0)[k]) / (l[1][0] - l[0][0])) : 0; const p = (W(j)[k] - W(j - 1)[k]) / (l[j][0] - l[j - 1][0]), q = (W(j + 1)[k] - W(j)[k]) / (l[j + 1][0] - l[j][0]); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
  const h1 = 2 * u ** 3 - 3 * u * u + 1, h2 = u ** 3 - 2 * u * u + u, h3 = -2 * u ** 3 + 3 * u * u, h4 = u ** 3 - u * u;
  return aus(W(i).map((v, k) => h1 * v + h2 * h * st(i, k) + h3 * W(i + 1)[k] + h4 * h * st(i + 1, k)));
}

/* ---- Welt ---- */
const EPS = .02;
/* ein Vieleck an der Ebene (n, d) teilen: [vorn, hinten]; k Kanten: true gezeichnet, false nicht, [n, d] nur als Umriss gegen die Nachbarfläche */
function teile(p, k, n, d) {
  const a = p.map(q => mal(q, n) - d), V = [], KV = [], H = [], KH = [];
  p.forEach((q, i) => { const j = (i + 1) % p.length, A = a[i], C = a[j], e = k[i], vor = A > EPS, hin = A < -EPS, vor2 = C > EPS, hin2 = C < -EPS;
    if (!hin) { V.push(q); KV.push(hin2 && !vor ? false : e); } if (!vor) { H.push(q); KH.push(vor2 && !hin ? false : e); }
    if (vor && hin2 || hin && vor2) { const s = mix(q, p[j], A / (A - C)); V.push(s); KV.push(vor ? false : e); H.push(s); KH.push(hin ? false : e); } });
  return [V.length > 2 ? [V, KV] : null, H.length > 2 ? [H, KH] : null];
}
const teileLinie = (l, n, d) => { const V = [], H = []; for (let i = 1; i < l.length; i++) { const A = l[i - 1], C = l[i], a = mal(A, n) - d, c = mal(C, n) - d; if (a >= -EPS && c >= -EPS) V.push([A, C]); else if (a <= EPS && c <= EPS) H.push([A, C]); else { const s = mix(A, C, a / (a - c)); (a > 0 ? V : H).push([A, s]); (a > 0 ? H : V).push([s, C]); } } return [V, H]; };
class Welt {
  constructor() { this.l = []; this.punkte = []; this.T = p => p; this.baum = undefined; }
  /* alles, was tun() anlegt, wird verschoben, um die Hochachse gedreht (dreh wie bei der Kamera) und vergrößert; oder T: eigene Abbildung */
  bei({ ort = [0, 0, 0], dreh = 0, mass = 1, T }, tun) { const alt = this.T, c = Math.cos(dreh * RAD) * mass, s = Math.sin(dreh * RAD) * mass, neuT = T || (p => [ort[0] + p[0] * c + p[2] * s, ort[1] + p[1] * mass, ort[2] - p[0] * s + p[2] * c]); this.T = p => alt(neuT(p)); tun(this); this.T = alt; return this; }
  /* p Ecken; innen: Punkt hinter der Fläche (dann nur von vorn zu sehen), sonst beidseitig; deko: [{ p, zu, fuell, w }] auf der Fläche */
  flaeche(p, { fuell = WEISS, w = 5, kanten, innen, deko = [], rueck, rang } = {}) {
    if (rang === undefined) { const q = p[0], a = kreuz(plus(p[1], q, -1), plus(p[2], q, -1)); rang = Math.abs(a[1]) > .8 * Math.hypot(...a) ? 1 : 0; }   /* liegende Flächen teilen den Raum zuletzt, sonst schneiden sie Personen durch */
    p = p.map(this.T); let n = [0, 0, 0]; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; n = plus(n, [(a[1] - b[1]) * (a[2] + b[2]), (a[2] - b[2]) * (a[0] + b[0]), (a[0] - b[0]) * (a[1] + b[1])]); } n = eins(n); let d = mal(n, p[0]);
    if (innen && mal(n, this.T(innen)) > d) { n = n.map(v => -v); d = -d; }
    this.l.push({ p, n, d, k: kanten || p.map(() => true), fuell, w, beid: !innen, rueck, rang, deko: deko.map(e => ({ zu: false, w: 3, ...e, p: e.p.map(this.T) })) }); this.baum = undefined; return this;
  }
  /* Quader; seiten: v vorn (kleines z), h hinten, l, r, o oben, u unten. fuell und deko je Seite; deko in Maßen der Seite, u nach rechts und v nach oben, von außen gesehen */
  quader(X, Y, Z, { fuell = WEISS, seite = {}, deko = {}, ohne = "u", w = 5, rang } = {}) {
    const m = [(X[0] + X[1]) / 2, (Y[0] + Y[1]) / 2, (Z[0] + Z[1]) / 2], b = X[1] - X[0], h = Y[1] - Y[0], t = Z[1] - Z[0];
    const S = { v: [b, h, (u, v) => [X[0] + u, Y[0] + v, Z[0]]], h: [b, h, (u, v) => [X[1] - u, Y[0] + v, Z[1]]], r: [t, h, (u, v) => [X[1], Y[0] + v, Z[0] + u]], l: [t, h, (u, v) => [X[0], Y[0] + v, Z[1] - u]], o: [b, t, (u, v) => [X[0] + u, Y[1], Z[0] + v]], u: [b, t, (u, v) => [X[0] + u, Y[0], Z[1] - v]] };
    for (const s in S) if (!ohne.includes(s)) { const [B, C, q] = S[s]; this.flaeche([q(0, 0), q(B, 0), q(B, C), q(0, C)], { fuell: seite[s] || fuell, innen: m, w, rang, deko: (deko[s] || []).map(e => ({ ...e, p: e.p.map(a => q(a[0], a[1])) })) }); }
    return this;
  }
  /* Prisma über einem Vieleck in der Bodenebene [x, z], von y0 bis y1; rund: Kanten der Seiten nur als Umriss */
  saeule(g, y0, y1, { fuell = WEISS, deckel = fuell, boden = false, rund = false, w = 5, dekoO = [], oben = g, rang } = {}) {
    const n = g.length, mx = g.reduce((a, q) => a + q[0], 0) / n, mz = g.reduce((a, q) => a + q[1], 0) / n, m = [mx, (y0 + y1) / 2, mz], a = this.l.length;
    for (let i = 0; i < n; i++) { const p = g[i], q = g[(i + 1) % n], P = oben[i], Q = oben[(i + 1) % n]; this.flaeche([[p[0], y0, p[1]], [q[0], y0, q[1]], [Q[0], y1, Q[1]], [P[0], y1, P[1]]], { fuell, innen: m, w, rang }); }
    if (rund) for (let i = 0; i < n; i++) { const e = this.l[a + i], v = this.l[a + (i + n - 1) % n], z = this.l[a + (i + 1) % n]; e.k = [true, [z.n, z.d], true, [v.n, v.d]]; }
    this.flaeche(oben.map(q => [q[0], y1, q[1]]), { fuell: deckel, innen: m, w, rang, deko: dekoO }); if (boden) this.flaeche(g.map(q => [q[0], y0, q[1]]), { fuell, innen: m, w, rang }); return this;
  }
  walze(x, z, r, y0, y1, o = {}) { const n = o.n || 14, kr = R => Array.from({ length: n }, (_, i) => [x + R * Math.cos(i * PI2 / n), z + R * Math.sin(i * PI2 / n)]); return this.saeule(kr(r), y0, y1, { rund: true, ...o, oben: kr(o.r2 ?? r) }); }
  /* unsichtbare Fläche durch drei Punkte: teilt den Raum zuerst, damit sich zwei Gruppen nicht gegenseitig zerschneiden */
  trenne(a, b, c) { return this.flaeche([a, b, c], { w: 0, fuell: "none", rang: -1 }); }
  linie(p, w = 5, farbe = INK) { p = p.map(this.T); const m = mix(p[0], p[p.length - 1], .5); this.punkte.push([m, K => K.linie(p, w, farbe)]); return this; }
  /* Sonderform: male(K) gibt SVG; ort bestimmt, was davor und dahinter liegt */
  ding(ort, male) { this.punkte.push([this.T(ort), male]); return this; }
  person(ort, q) { const T = this.T, o = T(ort); this.punkte.push([plus(o, q.hoch || [0, 1, 0], 12), K => mensch(K, o, { ...q, T })]); return this; }
  bauen() { this.baum = knoten(this.l); return this; }
  malen(K, mehr = []) {
    if (this.baum === undefined) this.bauen(); const aus = [], c = K.ort, seite = (n, d) => n[0] * c[0] + n[1] * c[1] + n[2] * c[2] - d;
    const eine = e => { const s = seite(e.n, e.d); if (s <= 0 && !e.beid) return; aus.push(zeichneFlaeche(K, e, s > 0, seite)); };
    const lauf = (k, pk) => { if (!k) { if (pk.length) for (const [, q] of pk.map(q => [K.tief(q[0]), q]).sort((a, b) => b[0] - a[0])) if (K.tief(q[0]) > K.nah * .5 || q[2]) aus.push(q[1](K)); return; } const s = seite(k.n, k.d) > 0, A = [], B = []; for (const q of pk) (mal(q[0], k.n) - k.d > 0 ? A : B).push(q); lauf(s ? k.h : k.v, s ? B : A); k.l.forEach(eine); lauf(s ? k.v : k.h, s ? A : B); };
    lauf(this.baum, [...this.punkte, ...mehr]); return aus.join("");
  }
}
function knoten(l) {
  if (!l.length) return null; let wert = 1e9, e = l[0]; const rang = Math.min(...l.map(q => q.rang)), wahl = l.filter(q => q.rang === rang), st = Math.max(1, Math.floor(wahl.length / 9));
  for (let i = 0; i < wahl.length; i += st) { const e1 = wahl[i]; let v = 0, h = 0, t = 0; for (const q of l) { let a = false, b = false; for (const p of q.p) { const s = mal(p, e1.n) - e1.d; if (s > EPS) a = true; else if (s < -EPS) b = true; } if (a && b) t++; else if (a) v++; else if (b) h++; } const g = t * 6 + Math.abs(v - h); if (g < wert) { wert = g; e = e1; } }
  const eben = [], V = [], H = [];
  for (const q of l) { let a = false, b = false; for (const p of q.p) { const s = mal(p, e.n) - e.d; if (s > EPS) a = true; else if (s < -EPS) b = true; } if (q === e || !a && !b) eben.push(q); else if (!b) V.push(q); else if (!a) H.push(q); else { const [x, y] = teile(q.p, q.k, e.n, e.d), dv = [], dh = []; for (const z of q.deko) { if (z.zu) { const [m, o] = teile(z.p, z.k || z.p.map(() => true), e.n, e.d); if (m) dv.push({ ...z, p: m[0], k: m[1] }); if (o) dh.push({ ...z, p: o[0], k: o[1] }); } else { const [m, o] = teileLinie(z.p, e.n, e.d); m.forEach(s => dv.push({ ...z, p: s })); o.forEach(s => dh.push({ ...z, p: s })); } } if (x) V.push({ ...q, p: x[0], k: x[1], deko: dv }); if (y) H.push({ ...q, p: y[0], k: y[1], deko: dh }); } }
  return { n: e.n, d: e.d, l: eben, v: knoten(V), h: knoten(H) };
}
/* Fläche malen: an der Bildebene beschneiden, Füllung, dann nur die Kanten, die zu sehen sind */
function zeichneFlaeche(K, e, vorn, seite) {
  const zug = (p, k, zu, fuell, w) => {
    /* an der Bildebene und weit außerhalb des Bilds beschneiden */
    let a = p.map((q, i) => [K.v(q), k ? k[i] : true]); let m = 0;
    for (const [x, y, z, d] of [[0, 0, 1, K.nah], [1, 0, 4, 0], [-1, 0, 4, 0], [0, 1, 4, 0], [0, -1, 4, 0]]) { const g = a.map(([q]) => q[0] * x + q[1] * y + q[2] * z - d); if (g.every(e => e > 0)) continue; const n = [];
      a.forEach(([q, kk], i) => { const j = (i + 1) % a.length; if (g[i] > 0) n.push([q, kk]); if (g[i] > 0 !== g[j] > 0) n.push([mix(q, a[j][0], g[i] / (g[i] - g[j])), g[i] > 0 ? false : kk]); }); a = n; if (a.length < 3) return ""; }
    const P = a.map(([q, kk]) => [K.q(q), kk]);
    if (P.length < 3) return ""; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [q] of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); m += Math.min(q[2], 30) / P.length; }
    if (x1 < -30 || x0 > W + 30 || y1 < -30 || y0 > H + 30 || (x1 - x0 < 1.2 && y1 - y0 < 1.2)) return "";
    /* Schnittkanten zwischen zwei Teilen einer Fläche werden in der Farbe der Fläche geschlossen */
    const b = w ? K.w(m, w) : 0, alle = b && P.every(q => q[1] === true), d = pfad(P.map(q => q[0])) + "Z"; if (alle) return `<path d="${d}" fill="${fuell}"${stift(b)}/>`;
    let naht = "", s = "", g = ""; P.forEach(([q, kk], i) => { const l = pfad([q, P[(i + 1) % P.length][0]]); if (kk === false) naht += l; else if (b) { if (Array.isArray(kk) && !(seite(kk[0], kk[1]) <= 0)) { naht += l; return; } if (typeof kk === "number") { if (kk > .02) g += `<path d="${l}" fill="none"${stift(b * kk)}/>`; else naht += l; } else s += l; } });
    return (fuell === "none" ? "" : `<path d="${d}" fill="${fuell}"/>` + (naht ? `<path d="${naht}" fill="none" stroke="${fuell}" stroke-width="1.6"/>` : "")) + g + (s ? `<path d="${s}" fill="none"${stift(b)}/>` : "");
  };
  let g = zug(e.p, e.k, true, !vorn && e.rueck || e.fuell, e.w); if (!g && e.fuell !== "none" || !vorn && e.rueck) return g;
  for (const z of e.deko) g += z.zu ? zug(z.p, z.k, true, z.fuell || "none", z.w) : K.linie(z.p, z.w, z.farbe || INK);
  return g;
}
/* zwei Raster als Grau: hell und dunkel; R(id) heller Ton, D(id) dunkler */
const grund = (id, mehr = "") => `<defs>${RASTER(id)}<pattern id="${id}d" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><circle cx="1.5" cy="1.5" r="1.7"/><circle cx="4.5" cy="4.5" r="1.7"/></pattern>${mehr}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`;

/* ---- Personen im Raum ----
   ort der Füße; blick in der Welt: 0 schaut zu kleinem z, 90 nach +x, 180 in die Tiefe. hoch: Richtung nach oben (Würfel).
   Punkte mit drei Werten in arme.zu, beine.fuss, sitz sind Orte der Welt. Von schräg oben wird die Figur kürzer. */
function mensch(K, ort, q) {
  if (K.tief(ort) < 30) return ""; const up = q.hoch || [0, 1, 0], T = q.T || (p => p), [x, y, g] = K.p(ort).map((e, i) => i === 2 ? e * (q.mass || 1) : e), [X, Y] = K.p(plus(ort, up, 40 * (q.mass || 1))), L = Math.hypot(X - x, Y - y), kurz = klemm(L / (40 * g), .35, 1.08), w = Math.atan2(X - x, y - Y);
  if (x < -90 * g || x > W + 90 * g || y < -40 * g || y - 110 * g > H + 40 * g) return "";
  const c = Math.cos(-w), s = Math.sin(-w), um = p => { const e = p.length > 2 ? K.p(T(p)) : p, dx = e[0] - x, dy = e[1] - y; return [x + dx * c - dy * s, y + (dx * s + dy * c) / kurz]; };
  let zu = plus(K.ort, ort, -1); zu = eins(plus(zu, up, -mal(zu, up))); const re = kreuz(zu, up), b = (q.blick || 0) * RAD, vor = q.vor3 || [Math.sin(b), 0, -Math.cos(b)], th = Math.atan2(mal(vor, re), mal(vor, zu)) / RAD, seit = kreuz(up, vor);
  const glied = a => a && ({ ...a, ...(a.zu ? { zu: um(a.zu) } : {}), ...(a.fuss ? { fuss: um(a.fuss) } : {}), ...(a.von ? { von: glied(a.von), nach: glied(a.nach) } : {}) });
  const a = { ...q, x, y, g, blick: ((th + (q.wende || 0)) % 360 + 360) % 360, strich: K.w(g), arme: (q.arme || [{}, {}]).map(glied), ...(q.sitz ? { sitz: um(q.sitz) } : {}) }; delete a.T;
  a.beine = q.beine ? q.beine.map(glied) : [1, -1].map(v => ({ fuss: um0(plus(ort, seit, v * 7.5 * (q.mass || 1))) })); function um0(p) { const e = K.p(p), dx = e[0] - x, dy = e[1] - y; return [x + dx * c - dy * s, y + (dx * s + dy * c) / kurz]; }
  if (typeof q.ding === "function") a.ding = q.ding(MENSCH.stelle({ ...a, ding: "" }), g); if (typeof q.vorn === "function") a.vorn = q.vorn(MENSCH.stelle({ ...a, ding: "", vorn: "" }), g);
  const svg = MENSCH.zeichne(a); return Math.abs(w) < .004 && Math.abs(kurz - 1) < .01 ? svg : `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w / RAD)}) scale(1 ${Math.round(kurz * 1000) / 1000}) translate(${r1(-x)} ${r1(-y)})">${svg}</g>`;
}
/* Gehen im Raum: von, bis (gerade) oder pfad(s) → { ort, vor, hoch } mit lang; die Füße stehen in der Welt. Gibt Angaben für person() */
function geht(f, { von, bis, pfad, lang, ab = 0, takt = 13, lauf = false, schritt = lauf ? 30 : 19, hoch = [0, 1, 0] }) {
  if (!pfad) { const d = plus(bis, von, -1), v = eins(d); lang = Math.hypot(...d); pfad = s => ({ ort: plus(von, v, s), vor: v, hoch }); }
  const G = MENSCH.gang(f, { von: [0, 0], bis: [lang, 0], ab, g: 1, takt, lauf, schritt, blick: 90 }), hier = pfad(G.x + 7 * klemm((G.lehne || 0) / 13, 0, 1)), an = (r, a, s, h) => plus(plus(plus(r.ort, r.vor, a), kreuz(r.hoch, r.vor), s), r.hoch, h);
  const beine = G.beine.map((b, i) => ({ fuss: an(pfad(b.fuss[0]), 0, i ? -7 : 7, Math.max(0, -b.fuss[1] - (i ? 3 : 0))), winkel: b.winkel })), hy = (G.huefte || [0, 0])[1];
  const arme = G.arme.map((q, i) => { const [a, b] = q.winkel || [0, 0], v = 15.6 * Math.sin(a * RAD) + 17 * Math.sin((a + b) * RAD), h = 56.5 - 15.6 * Math.cos(a * RAD) - 17 * Math.cos((a + b) * RAD) - hy; return { zu: an(hier, v + 28 * Math.sin((G.lehne || 0) * RAD), i ? -17 : 17, h), hand: q.hand }; });
  return { ort: hier.ort, vor3: hier.vor, hoch: hier.hoch, beine, arme, huefte: G.huefte, lehne: G.lehne, s: G.x, da: f >= ab + G.dauer, ende: ab + G.dauer, an: (a, s, h) => an(hier, a, s, h) };
}
const setze = (g, svg) => { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } };
/* Film: male(f) gibt [Kamera, Welt, weitere Punkte, davor] oder fertiges SVG */
const film = (id, n, male, mehr = "") => ({ n, baue(svg) { svg.innerHTML = grund(id, mehr); this.g = svg.querySelector("rect ~ g"); this.S = {}; }, zeige(f) { setze(this.g, male.call(this, f, `url(#${id})`, `url(#${id}d)`, this.S)); } });
/* gemerkt: feste Welten nur einmal bauen */
const welt3 = tun => { const w = new Welt(); tun(w); return w; }, fest = (S, name, tun) => S[name] || (S[name] = welt3(tun).bauen());
/* Bewegliches: eigene kleine Welt als Punkt in einer grossen */
const teil = (ort, tun) => [ort, K => welt3(tun).malen(K)];
const lin = (p, w = 3) => ({ p, w }), feld = (x, y, b, h, fuell = "none", w = 3) => ({ p: [[x, y], [x + b, y], [x + b, y + h], [x, y + h]], zu: true, fuell, w });


return { RAD, plus, mal, kreuz, eins, mix, auge, blicke, bahn, Welt, welt3, fest, teil, lin, feld, film, geht, mensch, stift, pfad, zahl };
})();
/* ---- Ziffern als Schrift ---- */
const p118zahl = (t, x, y, gr, { fill = INK, w = 0, rand = 0 } = {}) => `<text transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})" y="${r1(gr * .33)}" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="${r1(gr)}" fill="${fill}"${rand ? ` stroke="${INK}" stroke-width="${rand}" stroke-linejoin="round" paint-order="stroke"` : ""}>${t}</text>`;

/* ---- 1180 Einzelner Handschuh ---------------------------------------------- */
const p118handschuh = (() => {
  const id = "p118hs", TX = 1330, TB = 236, TY = 806, TH = 430;
  /* Handschuh auf zwei Fingern: q Seite des Daumens, Bund mit Muster, Gesicht auf dem Handrücken */
  const BUND = {
    schwarz: ohne(-52, -282, 104, 62, INK) + strich("M-46,-234H46", 3.5, WEISS),
    streifen: [-40, -20, 0, 20, 40].map(x => ohne(x - 5, -282, 10, 62, INK)).join(""),
    punkte: ohne(-52, -282, 104, 62, `url(#${id})`),
    zacken: strich("M-52,-236L-35,-266L-17,-236L0,-266L17,-236L35,-266L52,-236", 6),
    gruen: ohne(-52, -282, 104, 62, GRUEN)
  };
  function handschuh({ x, y, g = 1, q = 1, muster, m, weg: s = 0, geht = 0, dir = 1, daumen, neig = 0, stauch = 0 }) {
    const t = geht > 0 ? DING.tritte(s, 62, 24, geht) : [[0, 0], [0, 0]], wipp = 5 * geht * Math.abs(Math.cos(s / 62 * Math.PI)) + stauch;
    const bein = (hx, i) => { const e = [hx + dir * t[i][0], -19 - t[i][1]]; return DING.rohr(`M${hx},${-104 + wipp}Q${r1((hx + e[0]) / 2 + 9 * dir * (geht || .3))},${r1((e[1] - 104) / 2)} ${r1(e[0])},${r1(e[1])}`, 38, 5); };
    const d = daumen || [q * 104, -196], dm = DING.rohr(`M${q * 34},-128Q${r1(mische(q * 40, d[0], .75))},${r1(mische(-128, d[1], .1))} ${r1(d[0])},${r1(d[1])}`, 42, 5);
    // Handrücken: an den Knöcheln breit, am Gelenk schmal; zwei halb eingerollte Finger und drei Nähte
    const rumpf = form("M-66,-104Q-68,-160 -40,-222H40Q68,-160 66,-104Q60,-86 0,-84Q-60,-86 -66,-104Z"), naht = strich([-24, 0, 24].map(k => `M${k + q * 4},-120V-97`).join(""), 4);
    const roll = [-49, -26].map((k, i) => `<rect x="${q * k - 14}" y="-120" width="28" height="${i ? 72 : 62}" rx="14" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`).join("");
    return bei(x, y, `<g transform="scale(${g.toFixed(3)})">` + bein(q * 4, 0) + bein(q * 40, 1) + bei(0, wipp, roll + dm + rumpf + naht + ohne(-52, -282, 104, 62, WEISS) + BUND[muster] + kiste(-52, -282, 104, 62, "none", 5) + DING.miene(0, -178, .58, m, { raster: id, ab: 32, mund: 40, w: 4.5 }), dreh(neig)) + "</g>");
  }
  /* hinten vier rechte, vorn fünf linke; Reihe vor der Tür: immer zwei und zwei */
  const hin = [["zacken", 200, 640], ["punkte", 430, 640], ["schwarz", 660, 640], ["streifen", 890, 640]], vorn = [["gruen", 320, 880], ["streifen", 530, 880], ["schwarz", 740, 880], ["zacken", 950, 880], ["punkte", 1160, 880]];
  const RANG = ["streifen", "punkte", "schwarz", "zacken"], platz = (mu, q) => [1178 - RANG.indexOf(mu) * 292 - (q > 0 ? 138 : 0), 872];
  const AB = { streifen: [30, 26], punkte: [36, 40], schwarz: [42, 33], zacken: [22, 72] };
  const D = 36, LOS = 144, FOLGE = 13;
  /* Wege: Liste [ab, dauer, Punkt] → Ort, zurückgelegte Strecke, Gangstärke, Richtung */
  function lauf(f, start, l) {
    let p = start, s = 0, geht = 0, dir = 1;
    for (const [ab, n, z] of l) { if (f < ab) break; const w = Math.hypot(z[0] - p[0], (z[1] - p[1]) * 1.4), u = fahrt(f, ab, n, .16); if (f < ab + n) { geht = Math.min((f - ab) / 5, (ab + n - f) / 5, 1); dir = z[0] >= p[0] ? 1 : -1; } s += w * u; p = punkt(p, z, u); }
    return { x: p[0], y: p[1], weg: s, geht, dir };
  }
  const paar = mu => {
    const k = RANG.indexOf(mu), l = (q, dx) => { const a = platz(mu, q), ab = LOS + k * FOLGE, v = q > 0 ? 138 : 0; return [[ab, 16 + k * 8 + v / 23, [1210, 856]], [ab + 16 + k * 8 + v / 23, 15, [TX + 106, TY - 4]], [ab + 31 + k * 8 + v / 23, 12, [TX + TB + 110, TY - 4]]]; };
    return l;
  };
  const fr = DING.mime(["ruhig", { bx: 0, by: -.6 }], [[14, 8, { bx: .9, by: 0 }], [30, 8, { bx: -.9, by: 0 }], [44, 6, ["froh", { bx: -.9 }]], [58, 5, ["traurig", { bx: -.7, by: .3 }]], [68, 6, ["ruhig", { bx: .8, by: .2 }]], [88, 6, ["ruhig", { bx: -.6, by: .9 }]], [98, 6, { bx: .9, by: .5 }], [142, 8, ["froh", { bx: -.9, by: .2 }]], [222, 8, ["froh", { bx: -1, by: 0 }]], [240, 6, ["ruhig", { bx: -1, by: .3 }]], [252, 7, ["ruhig", { bx: 0, by: 0 }]]], 5);
  return {
    n: 270,
    baue(svg) {
      svg.innerHTML = `<defs>${RASTER(id)}<clipPath id="${id}t"><rect x="${TX}" y="0" width="${TB}" height="1080"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; this.g = svg.lastChild;
      this.platte = steg(110, 1800, 560, 930, 60, 24);
      this.rahmen = kiste(TX - 26, TY - TH - 26, TB + 52, TH + 26, WEISS, 5) + ohne(TX, TY - TH, TB, TH, INK);
    },
    zeige(f) {
      const kam = weg(f, 208, 38), z = mische(1.02, 1.62, kam), cx = mische(955, 1452, kam), cy = mische(640, 646, kam);
      const wer = [], drin = [];
      const auf = weg(f, 131, 14), lx = TX + TB;
      const blattT = f < 131 ? kiste(TX, TY - TH, TB, TH, WEISS, 5) + kiste(TX + 34, TY - TH + 36, TB - 68, 150, WEISS, 3.5) + kiste(TX + 34, TY - TH + 226, TB - 68, 160, WEISS, 3.5) + ring(TX + 26, TY - 206, 9, INK, 0) : eck([[lx, TY - TH], [lx + mische(-TB, 104, auf), TY - TH - 10 + 48 * auf], [lx + mische(-TB, 104, auf), TY + 62 * auf], [lx, TY]], WEISS, 5) + strich([[.05, .43], [.52, .94]].map(([a, b]) => "M" + [[.2, a], [.8, a], [.8, b], [.2, b]].map(([u, v]) => ecken([[lx + u * mische(-TB, 104, auf), mische(TY - TH - 10 * u + 48 * auf * u, TY + 62 * auf * u, v)]])).join("L") + "Z").join(""), 3.5);
      const eintrag = (mu, q, start, i) => {
        const [a, b] = AB[mu], ab = q > 0 ? a : b, ziel = platz(mu, q), probe = mu === "zacken" && q > 0;
        const w = [[ab, D + (q > 0 ? 8 : 4) - (probe ? 18 : 0), ziel], ...paar(mu)(q)], L = lauf(f, start, w), k = RANG.indexOf(mu), los = LOS + k * FOLGE;
        const beide = Math.max(AB[mu][0], AB[mu][1]) + D + 8, fass = weg(f, beide, 8), rein = w[w.length - 2], u = weg(f, rein[0], rein[1]);
        let m = DING.mimik("ruhig", { bx: L.geht > .3 ? L.dir * .9 : q > 0 ? .4 : -.4, by: f < 26 ? (q > 0 ? .7 : -.7) : 0 });
        if (probe && f >= 74 && f < beide) m = DING.mimik("staunt", { bx: .9 }); if (f > beide) m = DING.mimik(f < los ? "froh" : "selig", { bx: f > 112 && f < 138 ? .9 : q * .8 }); if (probe && f > 48 && f < 74) m = DING.mimik("skeptisch", { bx: .9, by: -.2 });
        const lid = (f + 23 * i) % 83; if (lid < 4 && f < los) m = { ...m, auf: m.auf * [.5, .05, 0, .5][lid] };
        const kopf = probe && f > 50 && f < 64 ? 7 * Math.sin((f - 50) * .9) : 0, g = mische(1, .87, u);
        const teil = f >= rein[0] + rein[1] ? drin : wer; if (f >= w[w.length - 1][0] + 14) return;
        teil.push([L.y, handschuh({ ...L, g, q, muster: mu, m, neig: kopf + 3 * L.geht * L.dir, daumen: fass > 0 ? punkt([q * 104, -196], [q * 69, -150], fass) : undefined })]);
      };
      hin.forEach(([mu, x, y], i) => eintrag(mu, 1, [x, y], i));
      vorn.forEach(([mu, x, y], i) => { if (mu !== "gruen") eintrag(mu, -1, [x, y], i + 5); });
      // Der Einzelne: sieht sich um, geht zur Tür, zieht sie auf und hält sie mit dem Daumen
      const G = lauf(f, [320, 880], [[66, 24, [566, 640]], [98, 21, [1240, 690]], [119, 12, [TX + 142, 868]]]), kx = lx + mische(-TB, 104, auf), ky = TY + 62 * auf, greift = weg(f, 126, 5);
      const halt = mische(TX + 142, lx + 104 + 104, weg(f, 131, 14)), gx = f < 131 ? { ...G, dir: 1 } : { x: halt, y: 868, weg: halt - TX, geht: f < 145 ? Math.min((f - 131) / 4, (145 - f) / 4, 1) : 0, dir: 1 };
      const griffX = mische(TX + 26, kx - 6, klemme((f - 131) / 6)), d = greift > 0 ? punkt([-104, -196], [griffX - gx.x, TY - 206 + 40 * auf - gx.y], greift) : undefined, probe = f > 50 && f < 64 ? -6 * Math.sin((f - 50) * .9) : 0;
      wer.push([gx.y, handschuh({ ...gx, q: -1, muster: "gruen", m: fr(f), neig: probe + 3 * gx.geht * gx.dir, daumen: d })]);
      wer.sort((a, b) => a[0] - b[0]);
      const s = this.platte + this.rahmen + (f < 131 ? blattT : `<g clip-path="url(#${id}t)">${drin.map(d => d[1]).join("")}</g>` + kiste(TX - 26, TY - TH - 26, TB + 52, TH + 26, "none", 5) + blattT) + wer.map(w => w[1]).join("");
      setze(this.g, `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${s}</g>`);
    }
  };
})();

/* ---- 1181 Klavier für ein Lied --------------------------------------------- */
const p118klavier = (() => {
  const id = "p118kl", G = 6.6, FX = 1196, FY = 846, L = 320, R = 1050, O = 268, U = 936, PIN = [1000, 352], HL = 92, NX = 1376;
  const fr = DING.mime(["ruhig", { bx: .8, by: -.6 }], [[22, 3, ["kneift"]], [34, 6, ["skeptisch", { bx: .8, by: -.6 }]], [56, 3, ["kneift", { bh: 0 }]], [64, 6, ["ruhig", { bx: .8, by: -.5 }]], [88, 4, ["staunt", { by: -.4 }]], [98, 7, "selig"], [118, 8, ["selig"]], [166, 8, ["froh", { bx: .9, by: .1 }]], [186, 5, ["ruhig", { bx: .9, by: .1 }]], [196, 6, ["angst", { bx: .2, by: -.9 }]], [214, 5, "kneift"], [234, 7, ["verlegen", { bx: -.8, by: .5 }]], [250, 6, ["verlegen", { bx: .9, by: -.2 }]]], 3);
  /* Note mit Hals; k: wie krumm sie ist */
  const note = (x, y, g, k, w = 0, eckig = false) => bei(x, y, `<g transform="scale(${g})">` + (eckig ? `<rect x="-13" y="-10" width="26" height="21" transform="rotate(24)"/>` : `<ellipse rx="14" ry="10.5" transform="rotate(-18)"/>`) + strich(`M12,-3C${r1(12 + 34 * k)},-20 ${r1(12 - 40 * k)},-34 ${r1(12 + 10 * k)},-58q4,15 21,20`, 5.5) + "</g>", dreh(w));
  /* Notenband: u 0 bis 1 entlang der Bahn, k Linie −2 bis 2, wirr 0 ordentlich, 1 verbogen */
  const bahnort = (u, k, wirr, f, sack = 0) => {
    const x = 430 + 1640 * u, y0 = 330 - 290 * Math.sin(Math.min(u * 2.6, 1) * Math.PI / 2) + 34 * Math.sin(u * 8.2);
    if (!wirr) return [x, y0 + k * 21];
    const q = zufall(k * 7 + 31), dy = 30 * Math.sin(u * (15 + 9 * q) + k * 2.1) + 22 * Math.sin(u * 37 + 3 * q * k), dx = 40 * Math.sin(u * 21 + k * 1.7) * Math.min(u * 5, 1);
    return [x + dx, y0 + k * 24 * (1 - .7 * Math.sin(u * 13)) + dy * Math.min(u * 5, 1) + sack * (30 + 330 * klemme((u - .58) * 3) * (1 + .3 * k)) * Math.min(u * 4, 1)];
  };
  const band = (bis, wirr, f, sack) => { if (bis <= .01) return ""; let d = ""; for (let k = -2; k <= 2; k++) { const p = [], m = wirr ? 46 : 26, e = bis * (wirr ? 1 - .12 * zufall(k + 9) : 1); for (let i = 0; i <= m; i++) p.push(bahnort(e * i / m, k, wirr, f, sack)); d += kurve(p); } return strich(d, 4); };
  const HOCH = [1, -1, 0, 2, -2, 0, 1, -1];
  const stern = (x, y, r) => "M" + ecken([...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; })).replace(/ /g, "L") + "Z";
  const blatt = zwei => kiste(0, 0, 190, 236, WEISS, 5) + (zwei ? kiste(68, 24, 54, 54, INK, 0) : `<path d="${stern(95, 52, 36)}" fill="${GRUEN}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`) + strich([112, 168].map(y => [0, 9, 18, 27].map(d => `M22,${y + d}H168`).join("")).join(""), 2.5) + [40, 76, 112, 148].map((x, i) => `<ellipse cx="${x}" cy="${[130, 118, 124, 134][i]}" rx="6" ry="5"/><ellipse cx="${x}" cy="${[178, 190, 172, 186][i]}" rx="6" ry="5"/>`).join("");
  return {
    n: 270,
    baue(svg) {
      [this.g] = lagen(svg, id);
      this.boden = steg(230, 1700, 880, 968, 40, 20) + kiste(1090, FY, 214, 90, WEISS, 5) + strich(`M1090,${FY + 30}H1304M1090,${FY + 60}H1304`, 3);
      this.korpus = kiste(L, O, R - L, U - O, INK, 6) + kiste(L - 22, O - 20, R - L + 44, 24, INK, 6) + strich(`M${L - 14},${O - 12}H${R + 14}`, 4, WEISS) + kiste(L + 36, O + 36, R - L - 72, 280, WEISS, 5);
      this.unten = kiste(L + 70, 760, R - L - 140, 130, "none", 0) + strich(`M${L + 60},752H${R - 60}V894H${L + 60}Z`, 4, WEISS) + `<path d="M664,936v-26q0,-10 -12,-10h-10q-12,0 -12,10v26ZM742,936v-26q0,-10 -12,-10h-10q-12,0 -12,10v26Z" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`;
    },
    zeige(f) {
      const kam = weg(f, 98, 26), z = mische(1.62, .87, kam) + .0004 * Math.min(f, 98), cx = mische(890, 985, kam), cy = mische(432, 470, kam);
      const spielt1 = f >= 124 && f < 172, spielt2 = f >= 196 && f < 236;
      // drei Vierteldrehungen, die Saite wird jedes Mal straffer
      const w = -90 + 90 * (weg(f, 12, 11) + weg(f, 44, 11) + weg(f, 76, 11)), str = .5 * weg(f, 12, 11) + .32 * weg(f, 44, 11) + .18 * weg(f, 76, 11), ab = weg(f, 104, 12);
      const seit = Math.min(...[23, 55, 87].map(t => f >= t ? f - t : 99)), schw = seit < 26 ? (10 - 6 * str) * Math.exp(-seit / 9) * Math.sin(seit * 2.6) : 0;
      const s0 = [L + 66, 346], sack = 46 * (1 - str) + schw, saite = `M${ecken([s0])}Q${(s0[0] + PIN[0]) / 2},${r1(346 + 2 * sack)} ${PIN[0]},${PIN[1] - 9}`;
      const stimm = ring(s0[0], s0[1], 9, INK, 0) + strich(saite, 5) + ring(PIN[0], PIN[1], 17, INK, 0) + ring(PIN[0], PIN[1], 6, WEISS, 0);
      const c = Math.cos(w * Math.PI / 180), n = Math.sin(w * Math.PI / 180), ende = [PIN[0] + HL * c, PIN[1] + HL * n];
      // Tasten als Mund: lächelnd beim eigenen Lied, wellig beim anderen
      const schief = weg(f, 192, 8), lach = mische(.35, 1, weg(f, 112, 10)) * (1 - schief), KX = L + 46, KB = (R - L - 92) / 16, ky = x => { const u = (x - 685) / 319; return 612 + lach * 34 * (1 - u * u) + schief * 13 * Math.sin(u * 8 + (spielt2 ? f * .5 : 0)); };
      const takt = spielt1 ? Math.floor((f - 124) / 8) : spielt2 ? Math.floor((f - 196) / 6) : -1, druck = i => takt >= 0 && (i === 15 || i === [3, 7, 5, 10, 2, 8, 6, 11][takt % 8]) && (f - (spielt1 ? 124 : 196)) % (spielt1 ? 8 : 6) < 4 ? 9 : 0;
      let tasten = ""; for (let i = 0; i < 16; i++) { const x = KX + i * KB, a = ky(x), b = ky(x + KB), d = druck(i); tasten += eck([[x, a + d], [x + KB, b + d], [x + KB, b + 86 + d], [x, a + 86 + d]], WEISS, 4); }
      for (let i = 1; i < 16; i++) if (![3, 7, 10, 14].includes(i)) { const x = KX + i * KB, a = ky(x); tasten += ohne(x - 9, a - 2, 18, 48, INK); }
      const mm = fr(f), gesicht = DING.miene(685, 474, 1.75, { ...mm, mb: 0 }, { raster: id, ab: 50, w: 6 });
      // Einzelne Töne beim Stimmen: krumm, weniger krumm, gerade
      let luft = ""; [[23, 1.5], [55, .7], [87, 0]].forEach(([t, k], i) => { const d = f - t; if (d < 0 || d > 34) return; const g = 1.7 * Math.min(weg(f, t - 1, 5), 1 - weg(f, t + 27, 7)); if (g > .02) luft += note(760 + 40 * Math.sin(d / 9) * (k ? 1 : .4), 232 - 18 * haus(d / 34), r1(g * 10) / 10 || .1, k * (1 + .3 * Math.sin(d * .8)), k * 34 * Math.sin(d / 4)); });
      // Das eine Lied: ein sauberes Band; das andere: dasselbe Klavier, verbogen
      const p1 = lin(f, 124, 34), aus1 = weg(f, 172, 10), p2 = .94 * lin(f, 196, 36);
      let musik = "";
      if (p1 > 0 && aus1 < 1) { const q = aus1; musik += `<g transform="translate(${r1(1900 * q)} ${r1(-300 * q)})">` + band(p1, 0, f); for (let i = 0; i < 9; i++) { const u = p1 * 1.02 - .07 - i * .108 + Math.max(0, f - 158) * .0006; if (u > .05) { const [x, y] = bahnort(u, HOCH[i % 8], 0, f); musik += note(x, y, 1.55, 0, 0); } } musik += "</g>"; }
      const sackt = weg(f, 236, 14);
      if (p2 > 0) { musik += band(p2, 1, f, sackt); for (let i = 0; i < 8; i++) { const u = p2 - .05 - i * .112; if (u > .06 && i !== 1) { const [x, y] = bahnort(u, HOCH[i], 1, f, sackt); musik += note(x, y, 1.6 + .6 * (zufall(i + 3) - .4), (zufall(i + 60) - .5) * 4, [160, 0, -60, 25, 200, -30, 75, 140][i] + 8 * Math.sin(f * .7 + i) * (1 - sackt), i % 3 === 0); } } }
      // eine Note fällt vom Band auf den Boden
      const nf = f - 232; if (nf >= 0) { const [x, y] = bahnort(.735, -1, 1, 232), t = fall(f, 232, 13); musik += note(x, mische(y, 912, t), 1.6, 1.5, 40 + 60 * Math.min(nf / 13, 1), true); }
      // Blatt wird über das Pult nach hinten geschlagen
      const um = weg(f, 176, 13), pult = strich("M1471,604V912M1414,926L1471,896L1528,926", 7) + kiste(NX - 8, 598, 206, 16, INK, 4), cs = Math.cos(Math.PI * um), oben = 366;
      const alt = um < 1 ? `<g transform="translate(${NX} ${oben}) scale(1 ${cs.toFixed(3)})">${cs > 0 ? blatt(false) : kiste(0, 0, 190, 236, WEISS, 5)}</g>` : "";
      const noten = pult + (um > 0 ? bei(NX, oben, blatt(true)) : "") + alt;
      // Figur: dreht den Schlüssel, spielt mit der einen Hand und blättert mit der anderen
      const TX = 1010, tk = [TX, ky(TX) + 26 + druck(15) - (takt >= 0 ? 16 * Math.sin(Math.PI * ((f - (spielt1 ? 124 : 196)) % (spielt1 ? 8 : 6)) / (spielt1 ? 8 : 6)) : 0)], holt = weg(f, 108, 14), h1 = punkt(ende, tk, holt);
      const gr = weg(f, 166, 9) - weg(f, 191, 10), hb = [NX + 26, oben + 226 * cs], h2 = gr > 0 ? punkt([FX + 120, FY - 210], um > 0 && um < 1 ? [NX + 20, Math.max(hb[1], oben - 40)] : um >= 1 ? [NX + 20, oben - 40] : [NX + 20, oben + 216], gr) : null;
      const m = miene(f, [[0, "ernst", { seh: [-.9, -.3] }], [24, "muehe", { seh: [-.9, -.4] }], [40, "ernst", { seh: [-.9, -.3] }], [56, "ratlos", { seh: [-.9, -.4] }], [72, "ernst", { seh: [-.9, -.3] }], [89, "froh", {}], [104, "ruhig", { seh: [-.9, .3] }], [130, "froh", {}], [166, "ruhig", { seh: [.9, 0] }], [194, "ruhig", { seh: [-.9, .3] }], [203, "staunt", { seh: [0, -.9] }], [222, "sorge", { seh: [.3, -.9] }], [241, "ernst", { seh: [.9, .9] }], [254, "ratlos", { seh: [-.9, 0] }]]);
      const zuckt = weg(f, 246, 12), arm1 = zuckt > 0 ? { von: { zu: tk, hand: "zeigen" }, nach: { winkel: [32, 74], hand: "offen" }, t: zuckt, hand: "offen" } : { zu: h1, hand: ab < .5 ? "faust" : "zeigen", lage: "vorn" };
      const arm2 = zuckt > 0 ? { von: {}, nach: { winkel: [32, 74], hand: "offen" }, t: zuckt, hand: "offen" } : h2 ? { zu: h2, hand: "faust", lage: "vorn" } : {};
      const hebel = ab < 1 ? strich(`M${ecken([PIN])}L${ecken([ende])}`, 17) + strich(`M${ecken([[PIN[0] + 30 * c, PIN[1] + 30 * n]])}L${ecken([[PIN[0] + 74 * c, PIN[1] + 74 * n]])}`, 5, WEISS) : "";
      const hebelRuht = strich(`M${ecken([PIN])}L${PIN[0] - HL},${PIN[1]}`, 17) + strich(`M${PIN[0] - 30},${PIN[1]}H${PIN[0] - 74}`, 5, WEISS);
      const wieg = spielt1 ? 3 * Math.sin((f - 124) / 16 * Math.PI) : 0;
      const fig = stelle({ wer: "afro", x: FX, y: FY, g: G, blick: 0, strich: 6, ...m, lid: MENSCH.lid(f, 4), kopf: { neig: wieg }, arme: [arm1, arm2], ding: ab < 1 ? hebel : hebelRuht }).svg;
      const beben = spielt2 ? 3 * Math.sin(f * 2.1) : 0, sing = spielt1 ? 5 * Math.abs(Math.sin((f - 124) / 8 * Math.PI)) : 0;
      const kl = `<g transform="translate(${r1(beben)} ${r1(-sing)})">` + this.korpus + stimm + gesicht + tasten + this.unten + "</g>";
      const s = this.boden + kiste(L + 20, 926, 60, 20, INK, 5) + kiste(R - 80, 926, 60, 20, INK, 5) + (p1 > 0 ? musik : "") + kl + noten + fig + luft;
      setze(this.g, `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${s}</g>`);
    }
  };
})();

/* ---- 1182 Ein Hauch am Fernglas -------------------------------------------- */
const p118fernglas = (() => {
  const id = "p118fg", R = 356, MX = [536, 1384], MY = 628, RX = 960, RY = 322, RR = 96, SCHARF = 66;
  /* Rad in Grad: zweimal kräftig, weit darüber hinaus, kräftig zurück, etwas vor, und ein Hauch */
  const ZUG = [[12, 15, 50, -78, -28], [33, 15, 72, -86, -14], [62, 17, -76, -12, -88], [96, 13, 28, -88, -60], [128, 26, -8, -60, -68]];
  const rad = f => ZUG.reduce((s, [ab, n, d]) => s + d * fahrt(f, ab, n, .3), 0);
  const finger = f => { let w = ZUG[0][3], heb = 0; ZUG.forEach(([ab, n, , a, b], i) => { if (f >= ab) w = mische(a, b, fahrt(f, ab, n, .3)); const z = ZUG[i + 1]; if (z && f > ab + n) { const t = klemme((f - ab - n) / Math.min(z[0] - ab - n, 9)); w = mische(b, z[3], sanft(t)); heb = Math.abs(b - z[3]) > 1 ? Math.sin(Math.PI * t) : 0; } }); return [w, heb]; };
  return {
    n: 256,
    baue(svg) {
      svg.innerHTML = `<defs>${RASTER(id)}${MX.map((x, i) => `<clipPath id="${id}${i}"><circle cx="${x}" cy="${MY}" r="${R}"/></clipPath>`).join("")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; this.g = svg.lastChild;
      // Gehäuse von hinten: zwei Rohre, Brücke, Augenmuscheln
      this.haus = `<path d="M${MX[0] + 150},${MY - 330}C720,196 800,196 852,236H1068C1120,196 1200,196 ${MX[1] - 150},${MY - 330}V${MY + 70}H${MX[0] + 150}Z" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich("M868,262H1052M900,520V640M1020,520V640", 5, WEISS) + MX.map(x => ring(x, MY, R + 58, INK, 6) + ring(x, MY, R + 34, "none", 0) + `<circle cx="${x}" cy="${MY}" r="${R + 34}" fill="none" stroke="${WEISS}" stroke-width="5"/>`).join("");
      this.raender = MX.map(x => ring(x, MY, R, "none", 9)).join("");
      // Hand kommt von rechts oben, die Kuppe liegt auf dem Rad
      this.hand = handZeichnen({ haltung: "tippt", ansicht: "ruecken", an: "zeigefinger", x: 0, y: 0, g: .84, dreh: -128, arm: 2400, strich: 7 }).ganz;
      this.berg = `<path d="M-900,420C-520,330 -330,250 -150,214Q0,190 170,216C360,250 520,350 900,430V900H-900Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + strich("M-250,330q40,-14 74,-10M-120,392q50,-14 96,-6M96,318q40,-6 78,6M190,410q36,-4 70,8", 3.5) + NATUR.wolke(-190, -120, 210, { strich: 4.5 }) + NATUR.wolke(236, -190, 170, { form: 1, strich: 4.5 });
      this.rad0 = ring(0, 0, RR, WEISS, 7) + [...Array(24)].map((_, i) => { const a = i * PI2 / 24; return strich(`M${ecken([[RR * .8 * Math.cos(a), RR * .8 * Math.sin(a)]])}L${ecken([[RR * Math.cos(a), RR * Math.sin(a)]])}`, 6); }).join("") + ring(0, 0, RR * .62, WEISS, 5) + strich(`M0,${-RR * .58}V${-RR * .2}`, 9) + ring(0, 0, 9, INK, 0);
    },
    /* Was drüben ist: eine Figur schaut durch ihr eigenes Fernglas zurück */
    drueben(f) {
      const g = 4.1, y = 206, ab = weg(f, 172, 17), auf = weg(f, 187, 15), wink = f > 200 ? Math.sin((f - 200) / 7.4 * Math.PI) * (1 - weg(f, 240, 10)) : 0, sch = y - 56.5 * g;
      const augen = [[-27, y - 83 * g], [27, y - 83 * g]], ruh = [[-86, y - 33 * g], [60, y - 40 * g]], hoch = [100 + 34 * wink, sch - 92 + 8 * Math.abs(wink)];
      const h1 = punkt(augen[0], ruh[0], ab), h2a = punkt(augen[1], ruh[1], ab), h2 = punkt(h2a, hoch, auf);
      const glasOrt = [mische(0, h1[0] + 26, ab), mische(y - 83 * g, h1[1], ab)], glas = bei(glasOrt[0], glasOrt[1], [-20, 20].map(x => kiste(x - 17, -19, 34, 38, INK, 4) + `<circle cx="${x}" cy="0" r="10" fill="none" stroke="${WEISS}" stroke-width="3.5"/>`).join("") + ohne(-6, -8, 12, 14, INK));
      const w = 16 + 26 * wink, welle = [0, 1, 2, 3, 4].map(i => 7 * Math.sin(f * .55 - i * 1.3) * (i / 4)), fahne = auf > .3 ? bei(h2[0], h2[1], strich("M0,26V-118", 7) + form(`M0,-116${[1, 2, 3, 4].map(i => `L${i * 26},${r1(-116 + welle[i])}`).join("")}${[4, 3, 2, 1, 0].map(i => `L${i * 26},${r1(-54 + welle[i])}`).join("")}Z`, GRUEN, 4.5), dreh(w * auf)) : "";
      return stelle({ wer: "vollbart", x: 0, y, g, blick: 0, strich: 5, ...miene(f, [[0, "ruhig"], [186, "froh"], [240, "ruhig"]]), lid: 0, arme: [{ zu: h1, hand: "faust", ellbogen: ab > .5 ? 1 : -1, lage: "vorn" }, { zu: h2, hand: "faust", ellbogen: 1, lage: "vorn" }], ding: fahne, vorn: glas }).svg;
    },
    zeige(f) {
      const r = rad(f), d = (r - SCHARF) * 1.35, un = Math.abs(d) < .6 ? 0 : d, z = 1 + .0005 * f, [w, heb] = finger(f), a = w * Math.PI / 180;
      const fig = this.drueben(f), bild = this.berg + fig, gross = 1.08 + .0011 * Math.min(Math.abs(un), 90) + .06 * weg(f, 156, 40);
      // unscharf heißt doppelt: dasselbe Bild zweimal, gegeneinander verschoben
      const doppelt = (x, i) => { const dx = un, dy = un * .16, T = (ex, ey, q) => `<g transform="translate(${r1(x + ex)} ${r1(MY + 40 + ey)}) scale(${gross.toFixed(3)})"${q}>${bild}</g>`;
        const mitte = un ? T(-dx, -dy, "") + `<g class="${id}l">${T(dx, dy, "")}</g>` : T(0, 0, ""); return `<g clip-path="url(#${id}${i})">${ohne(x - R, MY - R, 2 * R, 2 * R, PAPIER)}${mitte}</g>`; };
      const tip = [RX + (RR + 14 + 34 * heb) * Math.cos(a), RY + (RR + 14 + 34 * heb) * Math.sin(a)], weggeh = weg(f, 164, 20);
      const s = this.haus + MX.map(doppelt).join("") + this.raender + bei(RX, RY, this.rad0, dreh(r * 1.1)) + `<g transform="translate(${r1(tip[0] + 250 * weggeh)} ${r1(tip[1] - 190 * weggeh)}) rotate(${r1((w + 60) * .22)})">${this.hand}</g>`;
      setze(this.g, `<style>.${id}l path,.${id}l circle,.${id}l polygon,.${id}l rect,.${id}l ellipse{fill-opacity:0}</style><g transform="translate(960 540) scale(${z.toFixed(4)}) translate(-960 -540)">${s}</g>`);
    }
  };
})();

/* ---- 1183 Nussknacker und Ziffernberg --------------------------------------- */
const p118nussknacker = (() => {
  const id = "p118nk", MX = 960, BASIS = 1096, BISS = [30, 52, 73, 93, 111, 128, 144, 159], KLAPPE = 186, FALL = 198, zu = 9;
  const hoehe = [452, 420, 372, 318, 262, 204, 146, 86, 0];
  const profil = u => Math.max(0, Math.pow(Math.cos(klemm(u, -1, 1) * Math.PI / 2), .85) * (1 + .05 * Math.sin(u * 23) + .04 * Math.sin(u * 41 + 1)));
  const breit = h => 330 + 400 * Math.pow(h / 452, .5);
  const ZIFF = [...Array(234)].map((_, i) => ({ u: -1 + ((i % 26) + .5 * (Math.floor(i / 26) % 2) + .7 * (zufall(i * 7 + 1) - .5)) / 13, v: (Math.floor(i / 26) + .15 + .55 * zufall(i * 13 + 5)) / 9, t: Math.floor(zufall(i * 3 + 2) * 10), gr: 46 + 34 * zufall(i * 5 + 9), w: (zufall(i * 11 + 3) - .5) * 150 }));
  const berghoehe = f => { let h = hoehe[0]; BISS.forEach((t, i) => { h = mische(h, hoehe[i + 1], sanft((f - t + 12) / 12)); }); return h; };
  const berg = h => {
    if (h < 10) return "";
    const b = breit(h), p = []; for (let i = -30; i <= 30; i++) p.push([MX + b * i / 30, BASIS - h * profil(i / 30)]);
    let s = `<path d="${kurve(p)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    for (const z of ZIFF) { const x = MX + z.u * 700, y = BASIS - 8 - z.v * 470, u = (x - MX) / b; if (Math.abs(u) < .97 && BASIS - y < h * profil(u) - z.gr * .3) s += p118zahl(z.t, x, y, z.gr, { w: z.w }); }
    return s;
  };
  /* Unterkiefer: 0 zu, 1 weit offen. Er schnappt zu, das Aufmachen dauert länger */
  const kiefer = f => { for (let i = 0; i < BISS.length; i++) { const t = BISS[i], vor = i ? BISS[i - 1] + 4 : 4; if (f < t + 4) return f < vor ? 0 : f < t - 4 ? sanft((f - vor) / Math.max(t - 8 - vor, 5)) : f < t ? 1 - Math.pow((f - t + 4) / 4, 1.6) : 0; } return .16 * Math.max(0, Math.sin((f - 163) / 4.4)) * (f < 180 ? 1 : 0); };
  const mk = DING.mime(["ruhig", { by: .7 }], [[20, 6, ["ruhig", { by: .8, auf: 1 }]], [92, 8, ["ruhig", { by: .9, auf: .8 }]], [142, 8, ["muede", { by: .8 }]], [160, 6, ["kneift"]], [182, 5, ["staunt", { by: 0 }]], [196, 6, ["staunt", { by: .9 }]], [222, 8, ["skeptisch", { by: 1, bx: .15 }]], [248, 6, ["ruhig", { by: 1, bx: .15 }]]], 7);
  const zack = (x0, x1, y, h, n) => { let d = `M${x0},${y}`; for (let i = 0; i < n; i++) { const b = (x1 - x0) / n; d += `Q${r1(x0 + b * (i + .1))},${r1(y + h * (.8 + .4 * zufall(i + 3)))} ${r1(x0 + b * (i + .55))},${r1(y + h * (.95 + .4 * zufall(i + 8)))}Q${r1(x0 + b * (i + .95))},${r1(y + h * .6)} ${r1(x0 + b * (i + 1))},${y}`; } return d + "Z"; };
  return {
    n: 270,
    baue(svg) {
      [this.g] = lagen(svg, id); this.S = {};
      this.boden = steg(170, 1750, 1010, 1130, 50, 24);
      this.rumpf = form("M600,1060V850Q606,760 720,752H1200Q1314,760 1320,850V1060Z", INK, 6) + strich("M640,1052V868Q650,806 706,794M1280,1052V868Q1270,806 1214,794", 5, WEISS) + [0, 1, 2].map(i => strich(`M690,${860 + i * 62}H850M1070,${860 + i * 62}H1230`, 7, WEISS) + ring(690, 860 + i * 62, 13, WEISS, 0) + ring(1230, 860 + i * 62, 13, WEISS, 0)).join("");
      this.hut = form("M650,232L618,-52Q960,-122 1302,-52L1270,232Z", INK, 6) + strich("M634,-28Q960,-92 1286,-28M652,192H1268", 5, WEISS) + form("M960,20L1012,74L960,150L908,74Z", WEISS, 5) + form("M598,226H1322V262Q960,300 598,262Z", INK, 6);
      this.kopf = form("M664,262V600Q668,700 760,704H1160Q1252,700 1256,600V262Z", WEISS, 6) + form("M664,300Q590,360 612,470Q590,560 664,600Z", WEISS, 5) + form("M1256,300Q1330,360 1308,470Q1330,560 1256,600Z", WEISS, 5) + strich("M640,390Q622,440 640,500M1280,390Q1298,440 1280,500", 4);
      this.bart = form("M960,500C900,452 800,470 742,520C700,556 640,548 628,506C612,452 560,476 566,524C576,596 690,618 780,586C850,562 910,556 960,540C1010,556 1070,562 1140,586C1230,618 1344,596 1354,524C1360,476 1308,452 1292,506C1280,548 1220,556 1178,520C1120,470 1020,452 960,500Z", INK, 5) + strich("M800,520Q860,500 916,516M1120,520Q1060,500 1004,516", 4, WEISS) + ring(960, 470, 44, WEISS, 6);
    },
    zeige(f) {
      const kam = weg(f, 168, 40), z = mische(.86, 1.12, kam), cx = mische(970, 1010, kam), cy = mische(505, 672, kam);
      const seit = Math.min(...BISS.map(t => f >= t ? f - t : 99)), stoss = seit < 9 ? Math.exp(-seit / 3) : 0, op = kiefer(f), ruck = 7 * stoss * Math.cos(seit * 2.4), kopfY = -10 * op + 9 * stoss;
      // Oberkiefer, Höhle, Unterkiefer mit Bart
      const JY = 612 + 128 * op, zahn = (y, n = 6) => [...Array(n)].map((_, i) => kiste(800 + i * 320 / n, y, 320 / n, 40, WEISS, 4.5)).join("");
      const kau = f > 160 && f < 182 ? 10 * Math.sin((f - 160) * .72) : 0;
      const maul = kiste(792, 566, 336, JY - 540, INK, 5) + zahn(572) + bei(kau, JY - 612, `<path d="${zack(770, 1150, 730, 74, 7)}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + kiste(778, 612, 364, 132, WEISS, 6) + strich("M960,672v34", 5)) + bei(kau, JY - 612, zahn(616));
      const augen = DING.miene(960, 372, 2.5, { ...mk(f), mb: 0, bl: 0, rot: .9 }, { raster: id, ab: 50, w: 6.5 }), br = mk(f), hoch = br.bh * 22;
      const brauen = [-1, 1].map(q => bei(960 + q * 128, 300 - hoch * .8 - 10, form("M-72,14Q-60,-22 0,-24Q60,-22 72,14Q30,-2 0,0Q-30,-2 -72,14Z", INK, 4), dreh(-q * br.braue * .5 + q * 4))).join("");
      const kopf = bei(ruck, kopfY, this.kopf + maul + augen + brauen + this.bart + this.hut);
      // Klappe in der Brust: hier kommt heraus, was übrig bleibt
      const auf = weg(f, KLAPPE, 7), ku = 872 + 48 * auf - 72 * (1 - auf), klappe = `<rect x="886" y="800" width="148" height="72" fill="${INK}" stroke="${WEISS}" stroke-width="5"/>` + (auf > .02 ? eck([[886, 872], [1034, 872], [1034 + 16 * auf, ku], [886 - 16 * auf, ku]], WEISS, 5) : kiste(886, 800, 148, 72, WEISS, 5) + ring(960, 814, 6, INK, 0));
      // Ziffern springen ins offene Maul, beim Zubeißen splittert es nach beiden Seiten
      let flug = "", split = "";
      BISS.forEach((t, b) => { const h = hoehe[b];
        for (let i = 0; i < 9; i++) { const ab = t - 15 + i * .9, u = (f - ab) / 9; if (u < 0 || u >= 1 || f >= t) continue; const x0 = MX + (zufall(b * 9 + i) - .5) * 480, y0 = BASIS - h * profil((x0 - MX) / breit(h)) + 6, x = mische(x0, MX + (zufall(i + b * 5) - .5) * 190, u), y = mische(y0, 660, u) - 90 * Math.sin(Math.PI * u); flug += p118zahl(Math.floor(zufall(b * 31 + i) * 10), x, y, 62, { w: (zufall(i * 3 + b) - .5) * 160 + 160 * u, fill: INK, rand: 0 }); }
        const n = f - t; if (n >= 0 && n < 16) for (let i = 0; i < 12; i++) { const q = i % 2 ? 1 : -1, v = 16 + 17 * zufall(i + b * 13), x = MX + q * (150 + n * v * (1 - n / 46)), y = 640 - n * (15 * zufall(i * 7 + b) - 2) + 1.35 * n * n, g = 9 + 12 * zufall(i + b); split += `<path d="M0,${r1(-g)}L${r1(g)},${r1(g * .5)}L${r1(-g * .7)},${r1(g * .7)}Z" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(n * 25 * q + i * 40)})"/>`; }
        if (n >= 0 && n < 8) split += schlag(n, 700, 640, 40, 4, Math.PI * .8, Math.PI * 1.25, 46, 7) + schlag(n, 1220, 640, 40, 4, -Math.PI * .25, Math.PI * .2, 46, 7);
      });
      const h = Math.round(berghoehe(f)); if (this.S.h !== h) { this.S.h = h; this.S.berg = berg(h); }
      // Figur mit der Schale: wartet am Rand, tritt dann unter die Klappe
      const G = 4.9, P = spiel(f, { x: 1690, y: 1096, g: G, blick: 290 }, [[164, "geh", [1146, 1112], { dauer: 32 }]]);
      const n = f - FALL, dt = 9, tr = n >= dt ? feder(n - dt, 34, .5, 7) + 8 * sanft((n - dt) / 4) : 0, hebt = weg(f, 226, 14);
      const hh = 32 + 3 * hebt - tr / G, a1 = koerperpunkt(P, 12, 20, hh), a0 = koerperpunkt(P, -12, 21, hh), sch = [Math.min(a1[0], a0[0]) - 58, (a0[1] + a1[1]) / 2 - 22];
      const yz = n < 0 ? 0 : n < dt ? mische(850, sch[1] - 6, Math.pow(n / dt, 1.8)) : sch[1] - 10 - 26 * Math.abs(Math.sin((n - dt) * .5)) * Math.exp(-(n - dt) / 6);
      const zahl = n >= 0 ? p118zahl("7", mische(960, sch[0], klemme(n / dt)), yz - 12, 118, { fill: GRUEN, rand: 9, w: n < dt ? -70 + n * 10 : 14 + feder(n - dt, 26, .6, 6) }) : f > KLAPPE + 3 ? p118zahl("7", 960, mische(828, 850, klemme((f - KLAPPE - 3) / 9)), 100, { fill: GRUEN, rand: 8, w: -70 }) : "";
      const schale = q => q ? form(`M${r1(sch[0] - 92)},${r1(sch[1])}Q${r1(sch[0] - 78)},${r1(sch[1] + 66)} ${r1(sch[0] - 28)},${r1(sch[1] + 70)}H${r1(sch[0] + 28)}Q${r1(sch[0] + 78)},${r1(sch[1] + 66)} ${r1(sch[0] + 92)},${r1(sch[1])}Q${r1(sch[0])},${r1(sch[1] + 22)} ${r1(sch[0] - 92)},${r1(sch[1])}Z`, WEISS, 5) : form(`M${r1(sch[0] - 92)},${r1(sch[1])}Q${r1(sch[0])},${r1(sch[1] - 24)} ${r1(sch[0] + 92)},${r1(sch[1])}Q${r1(sch[0])},${r1(sch[1] + 24)} ${r1(sch[0] - 92)},${r1(sch[1])}Z`, INK, 5);
      const m = miene(f, [[0, "ruhig"], [30, "staunt"], [44, "sorge"], [94, "ernst"], [150, "ruhig"], [FALL, "staunt", { seh: [-.5, .4] }], [220, "ruhig", { seh: [-.6, .8] }], [238, "ratlos", { seh: [-.6, .9] }], [252, "ernst", { seh: [-.2, -.9] }]]);
      const fig = stelle({ ...P, wer: "schnauzer", strich: 5, ...m, lid: MENSCH.lid(f, 6), kopf: { neig: 0, dy: seit < 5 && f < 160 ? 1.4 : 0 }, arme: [{ zu: a0, hand: "faust", lage: "vorn" }, { zu: a1, hand: "faust", lage: "vorn" }], ding: schale(0) + zahl + schale(1) }).svg;
      const s = this.boden + bei(ruck * .3, 0, this.rumpf + klappe) + kopf + (f < FALL && f > KLAPPE + 3 ? zahl : "") + this.S.berg + flug + `<g fill="${INK}">${split}</g>` + (f >= FALL || f <= KLAPPE + 3 ? fig : fig.replace(zahl, ""));
      setze(this.g, `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy + 5 * stoss)})">${s}</g>`);
    }
  };
})();

/* ---- 1184 Viele Hände am Kartoffelberg -------------------------------------- */
const p118haende = (() => {
  const id = "p118ha", STIEL = 236, N = 10;
  /* Plätze am Tisch, von oben gesehen. M dreht das Eigenmaß: x entlang des Schälers zur Hand hin, y zum Arm hin */
  const ORT = [
    { p: [330, 212], M: [0, 1, -1, 0], T: 9, ziel: [-120, -146, -172], ab: 0 }, { p: [330, 868], M: [0, -1, -1, 0], T: 12, ziel: [162, 136], ab: 4 },
    { p: [1062, 52], M: [-1, 0, 0, -1], T: 11, ziel: [-68, -94], ab: 7 }, { p: [1590, 212], M: [0, 1, 1, 0], T: 8, ziel: [10, -16, -42], ab: 3 }];
  const LANGSAM = { p: [1590, 868], M: [0, -1, 1, 0] };
  const ring_ = w => [960 + 428 * Math.cos(w * Math.PI / 180), 540 + 292 * Math.sin(w * Math.PI / 180)];
  const STAPEL = [[1010, 590, 30], [900, 610, -20], [960, 455, 80], [1040, 495, -50], [880, 500, 50], [956, 540, 10]];
  const auf = (o, svg) => `<g transform="translate(${o.p[0]} ${o.p[1]}) matrix(${o.M.join(" ")} 0 0)">${svg}</g>`, welt = (o, [x, y]) => [o.p[0] + x * o.M[0] + y * o.M[2], o.p[1] + x * o.M[1] + y * o.M[3]];
  const FORMK = "M-84,6C-86,-40 -46,-62 0,-58C48,-56 86,-42 85,4C84,44 50,60 4,58C-44,60 -82,46 -84,6Z";
  /* Kartoffel; b: Fortschritt der drei Bahnen, geschält ist weiß */
  const kart = b => `<path d="${FORMK}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + (b.every(q => q >= 1) ? strich("M-30,-14l10,3M26,20l9,-4", 3.5) : `<g clip-path="url(#${id}k)">` + b.map((q, i) => q >= 1 ? "" : `<rect x="${r1(-90 + 180 * q)}" y="${-64 + i * 42}" width="${r1(180 - 180 * q)}" height="42" fill="url(#${id})"/>` + (q > 0 ? strich(`M${r1(-90 + 180 * q)},${-64 + i * 42}v42`, 4) : "")).join("") + b.slice(1).map((q, i) => Math.abs(q - b[i]) > .02 ? strich(`M${r1(-90 + 180 * Math.min(q, b[i]))},${-22 + i * 42}H${r1(-90 + 180 * Math.max(q, b[i]))}`, 4) : "").join("") + (b[0] < .3 ? ring(-24, -36, 4, INK, 0) : "") + (b[1] < .6 ? ring(30, 4, 5, INK, 0) : "") + (b[2] < .3 ? ring(-34, 34, 4, INK, 0) : "") + `</g><path d="${FORMK}" fill="none" stroke="${INK}" stroke-width="5"/>`);
  const schaeler = griff => `<rect x="${STIEL - 104}" y="-15" width="206" height="30" rx="12" fill="${griff}" stroke="${INK}" stroke-width="5"/>` + form(`M${STIEL - 104},-9H46C30,-9 20,-26 0,-30C-18,-30 -18,30 0,30C20,26 30,9 46,9H${STIEL - 104}Z`, WEISS, 5) + strich("M6,-16V16", 5);
  /* Zeitplan: jede schnelle Hand nimmt eine Kartoffel nach der anderen */
  let nimm = 0; const plan = [];
  const folge = ORT.map((o, k) => { let t = o.ab; const l = o.ziel.map((z, j) => { const e = { k, j, start: t, da: t + (j ? 9 : 0) }; e.fertig = e.da + 3 * o.T; t = e.fertig + 6; if (j) plan.push(e); e.ziel = z; return e; }); return { l, ende: t }; });
  plan.sort((a, b) => a.start - b.start).forEach(e => { e.stapel = STAPEL[nimm++]; });
  const WART = Math.max(...folge.map(q => q.ende)), TOPF = 116;
  return {
    n: 270,
    baue(svg) {
      svg.innerHTML = `<defs>${RASTER(id)}<clipPath id="${id}k"><path d="${FORMK}"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; this.g = svg.lastChild;
      // Hände einmal zeichnen, danach nur noch verschieben
      const HD = (haltung, mehr = {}) => handZeichnen({ haltung, ansicht: "ruecken", an: "griff", x: 0, y: 0, g: .46, arm: 1500, strich: 5.5, ...mehr }).ganz, gel = { an: "gelenk" };
      const g0 = handZeichnen({ haltung: "griff", ansicht: "ruecken", an: "gelenk", x: 0, y: 0, g: .46, arm: 100 }).p.griff; this.vers = [-g0[0], -g0[1]];
      this.auf = [0, .25, .5, .75, 1].map(u => HD(handMischen("griff", "offen", u), gel));
      const O = HAND.HALTUNGEN.offen; this.trommel = [0, 1, 2, 3].map(i => HD({ ...O, f: O.f.map((q, k) => k === i ? [44, 34, 18, q[3]] : Math.abs(k - i) === 1 ? [18, 14, 8, q[3]] : q) }, gel));
      this.tisch = kiste(-70, -70, 2060, 1240, WEISS, 6) + strich("M-70,1128H1990", 4);
    },
    /* Hand mit Anker am Gelenk im Eigenmaß; zust: 0 greift … 1 offen, tr: Bild der Trommelfinger oder −1 */
    hand(x, y, zust, tr = -1, w = 0) { const s = tr >= 0 ? this.trommel[tr] : this.auf[Math.round(klemme(zust) * 4)]; return bei(x + this.vers[0], y + this.vers[1], s, dreh(w)); },
    zeige(f) {
      const kam = weg(f, 158, 46), z = mische(.8, .9, kam) + .0003 * f, cx = mische(960, 1190, kam), cy = mische(540, 600, kam);
      let unten = "", karto = "", haende = "";
      const topf = weg(f, TOPF, 22), ty = mische(1420, 540, topf);
      // Stapel: was noch niemand geholt hat
      [...plan].reverse().forEach(e => { if (f < e.start) karto += bei(e.stapel[0], e.stapel[1], kart([0, 0, 0]), dreh(e.stapel[2])); });
      const gesamt = [];
      ORT.forEach((o, k) => {
        const F = folge[k]; let tx = -96, bahnY = -42, heb = 1; const achse = Math.atan2(o.M[1], o.M[0]) * 180 / Math.PI;
        F.l.forEach(e => {
          if (f < e.start && e.j) return;
          const b = [0, 1, 2].map(i => klemme((f - e.da - i * o.T) / (o.T * .62)));
          b.forEach((q, i) => { if (q > .5) { const a = zufall(k * 31 + e.j * 7 + i), c = zufall(k * 17 + e.j * 5 + i + 40), n = lin(f, e.da + i * o.T + o.T * .5, 7), [x, y] = welt(o, [mische(20, 40 + 90 * a, n), mische(-60, -118 - 60 * c, n)]); unten += bei(x, y, form("M-34,8C-20,-20 14,-22 34,-4C38,2 34,10 26,8C10,-6 -10,-4 -22,14C-28,18 -36,14 -34,8Z", `url(#${id})`, 3.5), dreh(a * 360 + 120 * (1 - n))); } });
          let p = o.p, w = achse;
          if (e.j && f < e.da) { const u = sanft((f - e.start) / 9); p = punkt(e.stapel, o.p, u); w = mische(e.stapel[2], achse, u); }
          const u = weg(f, e.fertig, 13); if (u > 0) { const q = ring_(e.ziel), zw = e.ziel; p = punkt(o.p, q, u); let dw = ((zw - achse + 540) % 360) - 180; w = achse + dw * u; }
          gesamt.push(bei(p[0], p[1], kart(b), dreh(w)));
          if (f >= e.da && f < e.fertig) { const i = Math.min(Math.floor((f - e.da) / o.T), 2), q = (f - e.da - i * o.T) / o.T; bahnY = mische(-42 + 42 * i, -42 + 42 * Math.min(i + 1, 2), sanft((q - .62) / .38)); tx = q < .62 ? -90 + 180 * q / .62 : mische(90, -90, sanft((q - .62) / .38)); heb = q < .62 ? 0 : 1; }
          else if (f >= e.fertig) { const r = lin(f, e.fertig, 8); tx = mische(90, 110, r); bahnY = mische(42, -42, r); }
          else if (e.j) tx = mische(110, -90, sanft((f - e.start) / 9));
        });
        // fertig: Schäler ablegen, Hand auf den Tisch
        const leg = weg(f, F.ende + 4, 12), los = weg(f, F.ende + 16, 10), rueck = weg(f, F.ende + 20, 16), toolX = mische(tx, 116, leg), toolY = mische(bahnY, -36, leg);
        const tr = rueck >= 1 && (k === 0 || k === 2) && f < 256 ? [3, 2, 1, 0][Math.floor((f + k * 5) / 3.5) % 4] : -1;
        unten += leg >= 1 ? auf(o, bei(toolX, toolY, schaeler(INK))) : "";
        haende += auf(o, (leg < 1 ? bei(toolX, toolY - (heb ? 5 : 0), schaeler(INK)) : "") + this.hand(toolX + STIEL - (k === 2 ? 40 : 172) * rueck, toolY + (k === 2 ? 40 : 208) * rueck, los, tr, (k === 2 ? 6 : -13) * rueck));
      });
      // Die langsame Hand: eine einzige Schale, ohne abzusetzen
      const o = LANGSAM, t = Math.min(f, 262), fort = .1 + .56 * t / 262, sch = Math.sin(t / 8.5), tipX = -84 + 150 * fort + 5 * Math.sin(t / 8.5 + 1), tipY = 34 * sch;
      const lang = 120 + 5.1 * t, sp = []; for (let s = 0; s <= lang; s += 13) { const q = Math.min(s / 90, 1), a = s / 27 + 1.2; sp.push([tipX - 6 - .235 * s - 48 * q * Math.sin(a), tipY - 18 - 52 * q * (1 - Math.cos(a)) * .9 - .085 * s]); }
      const schale = DING.rohr(kurve(sp), 30, 4.5, "#fff") + `<path d="${kurve(sp)}" fill="none" stroke="url(#${id})" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>`;
      const lk = `<path d="${FORMK}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><g clip-path="url(#${id}k)">` + form(`M${r1(tipX + 6)},-70C${r1(tipX + 24)},-30 ${r1(tipX + 24)},30 ${r1(tipX + 4)},70H100V-70Z`, `url(#${id})`, 4) + ring(44, -22, 4.5, INK, 0) + ring(62, 24, 4, INK, 0) + `</g><path d="${FORMK}" fill="none" stroke="${INK}" stroke-width="5"/>`;
      const langsam = auf(o, lk + schale + bei(tipX, tipY, schaeler(GRUEN)) + this.hand(tipX + STIEL, tipY, 0));
      // Der Topf kommt von unten, setzt sich in die Mitte und bleibt leer
      let topfS = "";
      if (topf > 0) {
        const los = weg(f, TOPF + 26, 12), leg = weg(f, TOPF + 28, 16), tr = leg >= 1 && f < 258 ? [3, 2, 1, 0][Math.floor(f / 3) % 4] : -1;
        topfS = form(`M860,${r1(ty + 176)}V${r1(ty + 238)}Q860,${r1(ty + 262)} 886,${r1(ty + 262)}H1034Q1060,${r1(ty + 262)} 1060,${r1(ty + 238)}V${r1(ty + 176)}Z`, INK, 5) + ohne(892, ty + 200, 136, 34, WEISS) + form(`M880,${r1(ty - 176)}V${r1(ty - 220)}Q880,${r1(ty - 236)} 900,${r1(ty - 236)}H1020Q1040,${r1(ty - 236)} 1040,${r1(ty - 220)}V${r1(ty - 176)}Z`, INK, 5) + ohne(906, ty - 212, 108, 26, WEISS) + ring(960, ty, 206, INK, 6) + `<circle cx="960" cy="${r1(ty)}" r="188" fill="none" stroke="${WEISS}" stroke-width="5"/><circle cx="960" cy="${r1(ty + 6)}" r="146" fill="none" stroke="${WEISS}" stroke-width="3.5"/>` + strich(`M${ecken([[868, ty - 74]])}Q${ecken([[888, ty - 108]])} ${ecken([[920, ty - 124]])}`, 5, WEISS);
        topfS += this.hand(960 + 40 * leg, ty + 246 - 14 * leg, los, tr, 5 * leg);
      }
      const s = this.tisch + unten + karto + gesamt.join("") + langsam + haende + topfS;
      setze(this.g, `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${s}</g>`);
    }
  };
})();

/* ---- 1185 Stempel am schnellen Band --------------------------------------- */
const p118stempel = (() => {
  const G = 7, FX = 1180, FY = 960, O = 618, U = 792, ABST = 196, HALT = 146, SX = 1056, id = "p118st";
  const ort = (x, v) => [960 + (x - 960) * (0.94 + 0.08 * v), mische(O, U, v)];
  /* Weg des Bands: erst gemütlich, dann immer schneller, am Schalter gebremst; auf dem letzten Bild liegt ein Blatt vor der Figur */
  const tempo = f => f < 34 ? 6 : f < HALT ? mische(6, 27, Math.pow((f - 34) / (HALT - 34), 1.35)) : f < HALT + 9 ? mische(27, 0, (f - HALT) / 9) : 0;
  const S = [0]; for (let f = 0; f < 300; f++) S.push(S[f] + tempo(f)); const ENDE = S[299], LESE = 1150, NULL_ = ((LESE - ENDE) % ABST + ABST) % ABST;
  const lage = (k, f) => NULL_ + S[f] - k * ABST, K0 = -8, K1 = 22;
  const wann = (k, x) => { for (let f = 0; f < 299; f++) if (lage(k, f + 1) >= x) return f + (x - lage(k, f)) / Math.max(lage(k, f + 1) - lage(k, f), .01); return 1e4; };
  const T = []; for (let k = K0; k <= K1; k++) T[k - K0] = [wann(k, SX), wann(k, 1700)];
  const TREFF = T.map(t => t[0]).filter(t => t > 0 && t < HALT - 4).sort((a, b) => a - b);
  const zeile = (x, v, b) => `M${ecken([ort(x, v)])}L${ecken([ort(x + b, v)])}`, ZL = [140, 124, 140, 96, 132];
  /* Blatt auf dem Band; mark: Ort des Stempels neben der Mitte; gelesen: so viele Zeilen sind geprüft */
  const blattAuf = (x, mark, letzte) => {
    let s = eck([ort(x - 84, .12), ort(x + 84, .12), ort(x + 84, .88), ort(x - 84, .88)], WEISS, 4.5) + strich(ZL.map((b, i) => zeile(x - 66, .25 + i * .125, b)).join(""), 4);
    if (letzte) s += strich(zeile(x - 66, .75, 132), 14) + strich(zeile(x - 66, .75, 132), 7, GRUEN);
    if (mark) { const [a, b, w] = mark, [mx, my] = ort(x + a, .58 + b); s += bei(mx, my, `<g transform="scale(1 .72) rotate(${w})">` + kiste(-34, -25, 68, 50, "none", 7) + strich("M-17,1L-5,13L18,-12", 8) + "</g>"); }
    return s;
  };
  const stempel = `<path d="M-15,-6Q-20,-34 0,-36T15,-6L10,30H-10Z" fill="${INK}"/>` + kiste(-46, 28, 92, 26, INK, 5) + kiste(-46, 54, 92, 12, WEISS, 5) + strich("M-8,-22Q-4,-29 3,-29", 4, WEISS);
  return {
    n: 270,
    baue(svg) {
      [this.g] = lagen(svg, id);
      // Maschine links: schwarz, mit Schlitz, aus dem die Bescheide kommen
      this.masch = eck([[-20, 330], [300, 330], [300, 962], [-20, 962]], INK, 6) + strich("M-20,392H300M40,392V330M120,392V330", 4, WEISS) + ohne(60, 452, 170, 92, WEISS) + strich("M84,520L112,482L140,506L168,470L206,512", 6) + [70, 112, 154].map(x => ring(x, 590, 12, WEISS, 0)).join("");
      this.maul = eck([[196, O - 30], [318, O - 30], [318, U + 6], [196, U + 6]], INK, 6) + strich(`M214,${O - 12}H318`, 4, WEISS);
      this.boden = steg(150, 1860, 930, 1002, 40, 20);
      this.fuss = [420, 860, 1330, 1610].map(x => kiste(x - 16, U + 40, 32, 180 - (U - 792), WEISS, 5) + kiste(x - 30, U + 208, 60, 14, WEISS, 5)).join("");
    },
    zeige(f) {
      const fi = Math.min(Math.floor(f), 298), s0 = S[fi], kam = weg(f, 168, 30), z = mische(1.1, 1.66, kam), cx = mische(972, 1168, kam), cy = mische(585, 588, kam);
      let band = this.fuss + eck([ort(150, 0), ort(1700, 0), ort(1700, 1), ort(150, 1)], `url(#${id})`, 5);
      // Nähte des Bands laufen mit
      for (let x = (s0 % 98) + 150; x < 1700; x += 98) band += strich(`M${ecken([ort(x, 0)])}L${ecken([ort(x, 1)])}`, 2.5);
      band += eck([ort(150, 1), ort(1700, 1), [ort(1700, 1)[0], U + 46], [ort(150, 1)[0], U + 46]], WEISS, 5);
      for (let i = 0; i < 15; i++) { const x = 246 + i * 100, w = s0 / 17; band += ring(x, U + 23, 16, WEISS, 4) + strich(`M${ecken([[x - 11 * Math.cos(w), U + 23 - 11 * Math.sin(w)]])}L${ecken([[x + 11 * Math.cos(w), U + 23 + 11 * Math.sin(w)]])}`, 3.5); }
      let fallen = "", hoch = 0;
      for (let k = K1; k >= K0; k--) {
        const x = lage(k, fi), [t, ab] = T[k - K0], wild = klemme((t - 60) / 80), mark = f >= t && t < HALT ? [-6 + (zufall(k + 40) - .5) * 30 + wild * (zufall(k + 3) - .5) * 150, wild * (zufall(k + 9) - .5) * .5, -8 + (zufall(k + 5) - .5) * (20 + 150 * wild)] : null, liest = Math.abs(lage(k, 298) - LESE) < 1;
        if (x > 120 && f < ab) band += blattAuf(x, liest ? null : mark, liest && f >= 232);
      }
      // rechts fallen die gestempelten Blätter in den Korb
      const FALL = T.map(t => t[1]).filter(t => t < 298).sort((a, b) => a - b), KY = 950;
      FALL.forEach((t, i) => { const n = f - t, d = 15; if (n < 0) return; const u = Math.min(n / d, 1), y = mische(706, KY - 12 - i * 13, u * u), x = mische(1712, 1790 + (zufall(i) - .5) * 40, u), w = mische(20, (zufall(i * 5) - .5) * 16, u) + 70 * Math.sin(Math.PI * u) * (i % 2 ? 1 : -.4); fallen += bei(x, y, kiste(-72, -5, 144, 11, WEISS, 4), dreh(w)); });
      // Zyklus des Stempels: trifft genau, wenn ein Blatt darunter liegt
      let hub = 1; const nah = TREFF.reduce((q, t) => Math.min(q, f >= t ? f - t : 1e4), 1e4), bis = TREFF.reduce((q, t) => Math.min(q, t >= f ? t - f : 1e4), 1e4);
      const takt = Math.min(nah + bis, 40), lang = Math.min(takt * .42, 12); if (nah < lang) hub = sanft(Math.max(nah - .8, 0) / lang); if (bis < takt * .3 || bis < 4) hub = Math.min(hub, Math.pow(klemme(bis / Math.max(Math.min(takt * .3, 9), 2.5)), .7));
      const eile = klemme((f - 50) / 70) * (1 - weg(f, HALT, 14)), ab = weg(f, 156, 12), ablage = [902, 640];
      const hand1 = [mische(SX, ablage[0], ab), mische(mische(632, 632 - 96 - 30 * eile, hub), ablage[1] - 40 * Math.sin(Math.PI * ab), ab)];
      const st = bei(...(f < 168 ? hand1 : ablage), stempel);
      if (nah < 5 && f < HALT) fallen += schlag(nah * 1.4, SX, 712, 58, 5, Math.PI * 1.1, Math.PI * 1.9, 26, 5);
      // Schalter
      const um = weg(f, HALT - 4, 7), w = mische(-12, 44, um), kx = 1404 + 150 * Math.sin(w * Math.PI / 180), ky = 800 - 150 * Math.cos(w * Math.PI / 180);
      const schalter = kiste(1360, 788, 88, 60, INK, 5) + bei(1404, 800, kiste(-7, -138, 14, 138, WEISS, 5) + ring(0, -146, 21, INK, 5), dreh(w)) + ring(1404, 806, 9, WEISS, 0);
      // Finger läuft die Zeilen entlang
      const LA = 180, ZN = 11, zi = klemme(Math.floor((f - LA) / ZN), 0, 4), zu = fahrt(f, LA + zi * ZN + (zi ? 3 : 0), ZN - (zi ? 3 : 0)), [lx, ly] = ort(LESE - 66 + ZL[zi] * (f < LA ? 0 : zu), .25 + zi * .125), vor = zi && f > LA ? ort(LESE - 66 + ZL[zi - 1], .25 + (zi - 1) * .125) : null, sp = zi && f - LA - zi * ZN < 3 ? sanft((f - LA - zi * ZN) / 3) : 1;
      const finger = vor ? [mische(vor[0], lx, sp), mische(vor[1], ly, sp)] : [lx, ly], hin = weg(f, 166, 13), lese = [finger[0] - 24, finger[1] - 44];
      const m = miene(f, [[0, "ruhig", { seh: [-.4, .8] }], [70, "ernst", { seh: [-.4, .8] }], [98, "muehe", { seh: [-.4, .8] }], [122, "sorge", { seh: [-.6, .5] }], [HALT - 9, "muehe", { seh: [.9, .3] }], [HALT + 12, "ruhig", { seh: [0, .6] }], [234, "staunt", { seh: [.3, .9], mund: "o" }], [252, "ernst", { seh: [0, 0], brauen: "hoch", mund: "gerade" }]]);
      const blickt = f >= LA && f < 234 ? { seh: [mische(-.5, .5, zu), mische(.75, 1, zi / 4)] } : {};
      const beugen = weg(f, 166, 20) * (1 - .35 * weg(f, 240, 14)), wackel = eile * 2.4 * Math.sin(f * 1.1);
      const arm1 = f < 168 ? { zu: hand1, hand: "faust", lage: "vorn" } : { zu: [mische(ablage[0], lese[0], hin), mische(ablage[1], lese[1], hin) - 50 * Math.sin(Math.PI * hin)], hand: "zeigen", handwinkel: 0, lage: "vorn" };
      const gr = weg(f, HALT - 18, 13), los = weg(f, HALT + 14, 14), ruh = [1330, 690], arm2 = { zu: [mische(mische(ruh[0], kx, gr), LESE + 176, los), mische(mische(ruh[1], ky, gr), 690, los) - 30 * Math.sin(Math.PI * los)], hand: f > HALT + 18 ? "offen" : f > HALT - 10 ? "faust" : "locker", lage: "vorn" };
      const P = { wer: "runde-brille", x: FX, y: FY, g: G, blick: 0, strich: 6, ...m, ...blickt, lid: f > 176 && f < 250 ? 0 : MENSCH.lid(f, 2), vor: .28 * beugen, kopf: { neig: wackel + 3 * beugen, dy: 2.2 * beugen + (nah < 4 ? 1.2 : 0) * eile }, arme: [arm1, arm2] };
      let s = this.boden + stelle({ ...P, ding: band + this.maul + schalter + (f < 168 ? st : "") }).svg;
      if (f >= 168) s = this.boden + stelle({ ...P, ding: band + this.maul + schalter + st }).svg;
      // Schweiß
      for (let i = 0; i < 5; i++) { const t = f - 96 - i * 10; if (t >= 0 && t < 14) { const q = i % 2 ? 1 : -1; s += DING.tropfen(FX + q * (112 + t * 7), 330 + t * t * .55 - 14 * Math.sin(t / 3), 9); } }
      s += this.masch + kiste(1712, 838, 164, 124, WEISS, 5) + fallen + eck([[1700, 858], [1888, 858], [1872, 980], [1716, 980]], WEISS, 5) + strich("M1716,892H1872M1712,926H1870", 3);
      setze(this.g, `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${s}</g>`);
    }
  };
})();

/* ---- 1186 Fuß in der Drehtür ------------------------------------------------ */
const p118drehtuer = (() => {
  const id = "p118dt", R = 80, HOCH = 128, r = 47, RAD = Math.PI / 180, STOP = 84, LOS = 196;
  const kreis = (a, q, y) => [-q * Math.sin(a * RAD), y, q * Math.cos(a * RAD)];
  /* Weg durch die Tür: von hinten heran, im Bogen links herum, vorn hinaus nach links */
  const WEG = (() => { const p = []; for (let z = 190; z > 0; z -= 2) p.push([0, r + z]); for (let a = 0; a <= 146; a += 2) { const q = kreis(a, r, 0); p.push([q[0], q[2]]); }
    const e = p[p.length - 1], B = [e, [e[0] + 14, e[1] - 12], [-22, -92], [-74, -112]], C = [[-74, -112], [-140, -138], [-260, -150], [-420, -150]];
    for (const S of [B, C]) for (let i = 1; i <= 40; i++) { const t = i / 40, u = 1 - t; p.push([0, 1].map(k => u ** 3 * S[0][k] + 3 * u * u * t * S[1][k] + 3 * u * t * t * S[2][k] + t ** 3 * S[3][k])); } return p; })();
  const LEN = [0]; for (let i = 1; i < WEG.length; i++) LEN.push(LEN[i - 1] + Math.hypot(WEG[i][0] - WEG[i - 1][0], WEG[i][1] - WEG[i - 1][1]));
  const GANZ = LEN[LEN.length - 1], pfadOrt = s => { s = klemm(s, 0, GANZ); let a = 0, b = LEN.length - 1; while (b - a > 1) { const m = a + b >> 1; LEN[m] > s ? b = m : a = m; } const u = (s - LEN[a]) / (LEN[b] - LEN[a] || 1); return [mische(WEG[a][0], WEG[b][0], u), mische(WEG[a][1], WEG[b][1], u)]; };
  const pfad = s => { const a = pfadOrt(s - 7), b = pfadOrt(s + 7), o = pfadOrt(s), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { ort: [o[0], 0, o[1]], vor: [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l], hoch: [0, 1, 0] }; };
  /* Uhr der Tür: läuft, steht am Schuh still, läuft wieder an */
  const uhr = f => f < STOP ? f : f < LOS ? STOP : STOP + (f < LOS + 14 ? (f - LOS) ** 2 / 28 : f - LOS - 7);
  const gang = (u, ab, lang = GANZ) => RAUM.geht(u, { pfad, lang, ab, takt: 10 });
  // Zeitpunkt, zu dem der zweite Gast im Bogen bei 140 Grad ist, legt den Start fest
  const S140 = LEN[95] + r * 140 * RAD, AB2 = (() => { for (let a = -200; a < 40; a++) if (gang(STOP, a).s < S140) return a - 1; return -90; })(), GRAD = f => (gang(uhr(f), AB2).s - LEN[95]) / r / RAD;
  const tempo = (GRAD(STOP) - GRAD(40)) / (STOP - 40), winkel = f => 140 + (uhr(f) - STOP) * tempo + (f >= STOP && f < LOS ? -5 * Math.exp(-(f - STOP) / 5) * Math.sin((f - STOP) * .9) : 0);
  const ZIEL2 = gang(uhr(256), AB2).s, AB1 = AB2 - Math.round(180 / tempo);
  const bogen = (a, b, q, y) => [...Array(13)].map((_, i) => kreis(a + (b - a) * i / 12, q, y));
  return RAUM.film(id, 270, function (f, hell, dunkel, S) {
    const K = RAUM.auge({ ort: RAUM.bahn(f, [[0, [-160, 96, -300]], [56, [-140, 88, -280]], [90, [-60, 30, -196]], [112, [-62, 32, -196]], [140, [-104, 76, -262]], [196, [-98, 78, -256]], [238, [-120, 94, -330]], [264, [-120, 95, -332]]]), ziel: RAUM.bahn(f, [[0, [2, 66, -10]], [56, [4, 62, -20]], [90, [16, 16, -76]], [112, [16, 18, -76]], [140, [6, 66, -60]], [196, [4, 66, -60]], [238, [-24, 60, -50]], [264, [-24, 60, -50]]]) }, { F: 1250, mass: 4 });
    const w = winkel(f), W3 = new RAUM.Welt();
    // Boden, Sockel, Kranz
    const fest = RAUM.fest(S, "boden", q => q.walze(0, 0, R + 16, -5, 0, { n: 36 }));
    const s0 = fest.malen(K) + K.linie(bogen(0, 360, R + 3, 0).concat([kreis(360, R + 3, 0)]), 4);
    const dach = RAUM.fest(S, "dach", q => q.walze(0, 0, R + 9, HOCH, HOCH + 22, { n: 28, fuell: INK, deckel: WEISS }));
    // feste Seiten aus Glas: Pfosten und Schienen
    for (const [a, b] of [[45, 135], [225, 315]]) { for (const y of [1, HOCH]) { const p = bogen(a, b, R + 2, y); for (let i = 1; i < p.length; i++) W3.linie([p[i - 1], p[i]], 6); } for (const g of [a, b]) W3.linie([kreis(g, R + 2, 0), kreis(g, R + 2, HOCH)], 12); W3.linie([kreis((a + b) / 2, R + 2, 0), kreis((a + b) / 2, R + 2, HOCH)], 4); }
    // vier Flügel: schwarze Fußleiste, Griffstange, Rahmen
    for (let i = 0; i < 4; i++) { const a = w + 45 + i * 90, P = (q, y) => kreis(a, q, y); W3.flaeche([P(3, 2), P(R - 2, 2), P(R - 2, 15), P(3, 15)], { fuell: INK, w: 4 }); W3.flaeche([P(3, 15), P(R - 2, 15), P(R - 2, HOCH - 2), P(3, HOCH - 2)], { fuell: "none", w: 6 }); W3.linie([P(26, 50), P(R - 12, 50)], 11); W3.linie([P(34, 98), P(54, 116)], 3).linie([P(44, 92), P(66, 112)], 3); }
    W3.linie([[0, 0, 0], [0, HOCH, 0]], 13);
    const mehr = [];
    // zwei Gäste
    const u = uhr(f), g1 = gang(f, AB1), g2 = gang(u, AB2, ZIEL2);
    if (g1.s < GANZ - 30) mehr.push([RAUM.plus(g1.ort, [0, 1, 0], 30), K => RAUM.mensch(K, g1.ort, { wer: "zwei-knoten", ...g1, ...MIENE.ruhig, lid: MENSCH.lid(f, 3), vor3: g1.vor3 })]);
    const steht = f >= STOP && f < LOS + 4, dreh_ = weg(f, 112, 10) - weg(f, LOS - 8, 10), zeigt = weg(f, 140, 12) - weg(f, LOS - 14, 10);
    const m2 = miene(f, [[0, "ruhig"], [STOP, "staunt"], [112, "staunt"], [138, "ruhig"], [168, "froh"], [LOS, "ruhig"]]);
    const zuPr = RAUM.eins([34 - g2.ort[0], 0, -96 - g2.ort[2]]), vor3 = RAUM.eins(RAUM.mix(g2.vor3, zuPr, dreh_ * .9)), q2 = { wer: "schnauzer", ...g2, ...m2, vor3, lid: MENSCH.lid(f, 5) };
    if (steht) { const stoss = Math.exp(-(f - STOP) / 6); q2.lehne = (g2.lehne || 0) + 9 * stoss; }
    if (zeigt > .02) { const vorn = RAUM.plus(RAUM.plus(g2.ort, zuPr, mische(9, 31, zeigt)), [0, mische(34, 53, zeigt), 0]), arme = [...g2.arme]; arme[1] = { zu: vorn, hand: "faust", lage: "vorn" }; q2.arme = arme; q2.ding = h => { const [x, y] = h.haende[1], k = K.p(vorn)[2]; return bei(x, y, kiste(-8 * k, -19 * k, 15 * k, 20 * k, GRUEN, K.w(k, 5)) + strich(`M${r1(-4.6 * k)},${r1(-8 * k)}L${r1(-1.4 * k)},${r1(-4.6 * k)}L${r1(4 * k)},${r1(-13 * k)}`, K.w(k, 6)), dreh(-6)); }; }
    if (g2.s < GANZ - 30) mehr.push([RAUM.plus(g2.ort, [0, 1, 0], 30), K => RAUM.mensch(K, g2.ort, q2)]);
    // Die Prüfende: sieht dem Ersten nach, stellt den Schuh hinein, beugt sich vor
    const O = [38, 0, -101], rein = weg(f, 71, 11), raus = weg(f, LOS - 9, 11), tritt = rein - raus, blickAb = g => Math.atan2(g[0] - O[0], -(g[2] - O[2])) / RAD, b1 = blickAb(g1.ort), n360 = (a, b, t) => a + (((b - a + 540) % 360) - 180) * t;
    const b0 = n360(blickAb([0, 0, 0]), b1, .75 * (weg(f, 20, 20) - weg(f, 60, 12))), blick = n360(b0, blickAb([-20, 0, -44]), rein), blickE = n360(blick, blickAb([-90, 0, -150]), .8 * (weg(f, 214, 16)));
    const schuhZ = kreis(w + 45, R - 5, 0), ziel = [kreis(188, R + 1, 0)[0] + 9, 0, -R - 1], bb = blickE * RAD, seit = [Math.cos(bb), 0, Math.sin(bb)], ruhe = [RAUM.plus(O, seit, -7.5), RAUM.plus(O, seit, 7.5)];
    // bei Blick zur Tür liegt der eine Fuß näher am Spalt
    const nah = Math.hypot(ruhe[0][0] - ziel[0], ruhe[0][2] - ziel[2]) < Math.hypot(ruhe[1][0] - ziel[0], ruhe[1][2] - ziel[2]) ? 0 : 1, fuesse = ruhe.map((q, i) => i === nah ? RAUM.plus(RAUM.mix(q, ziel, tritt), [0, 1, 0], 7 * Math.sin(Math.PI * tritt)) : q);
    const beugt = (weg(f, 118, 14) - weg(f, 176, 14)), nick = f > 168 && f < 184 ? 5 * Math.sin((f - 168) / 16 * PI2) : 0;
    const m = miene(f, [[0, "ruhig"], [30, "ratlos"], [66, "ernst"], [STOP + 1, "muehe"], [100, "ernst"], [122, "ratlos"], [150, "ernst"], [166, "froh"], [LOS + 14, "ruhig"]]);
    mehr.push([RAUM.plus(O, [0, 1, 0], 30), K => RAUM.mensch(K, O, { wer: "bob-mit-pony", blick: blickE, ...m, lid: MENSCH.lid(f, 1), lehne: 2 * tritt + 11 * beugt, kopf: { neig: nick }, beine: [1, 0].map(i => ({ fuss: fuesse[i] })), arme: hueften3(O, blickE) })]);
    let s = s0 + W3.malen(K, mehr) + dach.malen(K);
    const n = f - STOP; if (n >= 0 && n < 8) { const [x, y, k] = K.p([ziel[0] - 6, 9, ziel[2]]); s += schlag(n, x, y, 5 * k, 5, Math.PI * .75, Math.PI * 1.55, 5 * k, 6); }
    return s;
  });
  function hueften3(o, b) { const a = b * RAD, s = [Math.cos(a), 0, Math.sin(a)], v = [Math.sin(a), 0, -Math.cos(a)]; return [1, -1].map((q, i) => ({ zu: RAUM.plus(RAUM.plus(RAUM.plus(o, s, -q * 15), v, 3), [0, 36, 0]), hand: "faust", ellbogen: undefined })); }
})();

/* ---- 1187 Schirm sucht Schublade -------------------------------------------- */
const p118schirm = (() => {
  const id = "p118si", G = 6.5, FX = 700, FY = 930, KX = 1010, TIEF = 215, KB = 560, FH = 150, OBEN = 330, LANG = 236;
  const POP = 152, VIER = 184, AUF = 226, FANG = POP + 17;
  /* Auszug der vier Schubladen: 0 zu, 1 offen */
  const stoss = (f, t, a) => f < t ? 0 : a * Math.exp(-(f - t) / 3.5) * Math.cos((f - t) * 1.1);
  const zug = [
    f => f < 54 ? bahn(f, 1, [24, 8, .56]) - (f >= 40 && f < 54 ? .1 * haus(Math.sin(klemme((f - 40) / 6) * Math.PI)) : 0) + stoss(f, 32, .05) : mische(.56, 0, weg(f, 58, 8)),
    f => bahn(f, 0, [58, 9, 1], [80, 10, .2]) + (f >= 92 ? (.85 - .2) * (1 - Math.exp(-(f - 92) / 2.4) * Math.cos((f - 92) * .8)) : 0) - .85 * weg(f, 108, 8),
    f => f < POP ? bahn(f, 0, [106, 9, 1], [128, 8, 0]) : (1 - Math.exp(-(f - POP) / 1.8) * Math.cos((f - POP) * .9)) * (1 - weg(f, 173, 9)),
    f => f < VIER ? 0 : 1 - Math.exp(-(f - VIER) / 4) * Math.cos((f - VIER) * .5)
  ];
  const front = (i, f) => KX - TIEF * zug[i](f), fachY = i => OBEN + i * FH;
  /* Schirm: Ursprung am Griff, Spitze nach oben; auf 0 zu … 1 aufgespannt; grün ist eine einzige Bahn */
  const schirm = (o, bieg = 0) => {
    const b = 24 + 196 * o, h = 156 - 46 * o, y0 = -LANG, u = y0 + h, z = 4, bo = 26 * o + 5, q = i => -b + 2 * b * i / z, tief = i => u + 10 * o * Math.sin(Math.PI * i / z) * 1.6, P = [...Array(z + 1)].map((_, i) => [q(i), tief(i)]);
    const rippe = i => `M0,${y0}Q${r1(P[i][0] * (.72 + .22 * o))},${r1(y0 + h * (.42 - .3 * o))} ${r1(P[i][0])},${r1(P[i][1])}`, zipfel = i => `Q${r1((P[i][0] + P[i + 1][0]) / 2)},${r1((P[i][1] + P[i + 1][1]) / 2 - bo + 34 * (o > .1 && o < .8 ? .55 : 0))} ${r1(P[i + 1][0])},${r1(P[i + 1][1])}`;
    const bahn_ = (i, f) => form(rippe(i) + zipfel(i) + `Q${r1(P[i + 1][0] * (.72 + .22 * o))},${r1(y0 + h * (.42 - .3 * o))} 0,${y0}Z`, f, 5);
    return strich(`M0,${y0 + 10}Q${bieg},${y0 / 2} 0,-6V22q0,24 -22,24q-20,0 -20,-20`, 13) + strich(`M0,${y0}V${y0 - 20}`, 7) + bahn_(0, WEISS) + bahn_(3, WEISS) + bahn_(1, GRUEN) + bahn_(2, WEISS);
  };
  const DINGE4 = [ // was schon in der vierten liegt: [x im Fach, Höhe über dem Rand, Drehung, Zeichnung]
    [44, 66, -14, () => form("M-34,60V-52H16V8Q60,12 62,60Z", INK, 5) + strich("M-34,44H60", 4, WEISS)], [150, 96, 24, () => strich("M0,70V-6", 9) + form("M-46,-6L-24,-66H24L46,-6Z", WEISS, 5)], [104, 82, 0, () => ring(0, 0, 50, WEISS, 5) + strich("M-50,0H50M0,-50V50M-36,-35Q0,0 -36,35M36,-35Q0,0 36,35", 3.5)], [196, 62, -36, () => form("M-20,-90H20V30H-20Z", WEISS, 5) + strich("M-20,-64H2M-20,-38H-4M-20,-12H2M-20,14H-4", 3.5)], [22, 112, 38, () => strich("M0,80V-20", 8) + form("M-9,-20Q-26,-50 0,-84Q26,-50 9,-20Z", WEISS, 5)]];
  return {
    n: 270,
    baue(svg) { [this.g] = lagen(svg, id); this.boden = steg(330, 1640, 880, 976, 50, 22); },
    zeige(f) {
      const kam = bahn(f, 0, [96, 30, 1], [196, 30, 0]), z = mische(1.12, 1.3, kam), cx = mische(980, 930, kam), cy = mische(566, 606, kam) - 50 * weg(f, AUF - 6, 20);
      const e = [0, 1, 2, 3].map(i => zug[i](f)), F = [0, 1, 2, 3].map(i => front(i, f)), grollt = f > 141 && f < POP ? 5 * Math.sin(f * 2.4) * (f - 141) / 9 : 0;
      // Weg des Schirms: [Griff x, Griff y, Winkel, Öffnung]
      const frei = [828, 604, 27, .44], in1 = [F[0] + 34, 432, 86, .44], oben2 = [F[1] + 104, 300, 178, .44], in2 = [F[1] + 104, 384, 180, .4], oben3 = [F[2] + 6, 520, 122, .44], in3 = [F[2] + 34, 708, 90, .03], oben4 = [F[3] + 100, 440, 176, .44], in4 = [F[3] + 100, 492, 178, .44], ueber = [838, 416, -21, 1];
      const mix4 = (a, b, t) => a.map((v, i) => mische(v, b[i], t)), S = l => { let v = l[0]; for (const [ab, n, z_] of l.slice(1)) { if (f < ab) break; v = mix4(v, z_, weg(f, ab, n)); } return v; };
      let P = S([frei, [8, 14, in1], [50, 9, frei], [62, 11, oben2], [73, 6, in2], [102, 8, frei], [110, 9, oben3], [118, 9, in3]]), imFach = f >= 14 && f < 52 ? 0 : f >= 70 && f < 104 ? 1 : f >= 118 && f < POP + 3 ? 2 : -1, bieg = 0;
      if (imFach === 1) { const drin = klemme((P[0] - 990) / 80, 0, 1); const t = P[0] - 990; if (t > 0) { P = [990 - .2 * t, P[1] + .06 * t, 180 - Math.asin(klemme(t / LANG)) * 180 / Math.PI * 1.15, P[3]]; bieg = -26 * drin; } }
      if (f >= POP) {
        if (f < FANG) { const t = (f - POP) / (FANG - POP); P = [mische(F[2] + 34, 828, t), mische(708, 604, t) - 250 * Math.sin(Math.PI * t) * (1 - .15 * t), mische(90, 27 - 360, t), .03 + .41 * klemme(t * 5) + feder(f - POP, .12, 1.4, 4)]; }
        else P = S([[828, 604, 27, .44], [199, 10, oben4], [209, 5, in4], [218, 8, [816, 440, 0, .3]], [AUF, 6, ueber]]);
      }
      if (f >= AUF) P[3] = .3 + .7 * (1 - Math.exp(-(f - AUF) / 2.2) * Math.cos((f - AUF) * .75));
      const drueckt4 = f > 208 && f < 218 ? 10 * Math.sin((f - 208) / 10 * Math.PI) : 0;
      const schirmS = bei(P[0], P[1], schirm(klemme(P[3], .02, 1.12), bieg), dreh(P[2]));
      // Schrank im Schnitt: schwarze Böden, helle Schubladen mit Zeichen
      const rueck = kiste(KX, OBEN - 22, KB, 4 * FH + 22, INK, 6), zeichen = [x => strich(`M${x - 74},0H${x + 74}`, 16), x => kiste(x - 32, -32, 64, 64, INK, 0), x => ring(x, 0, 36, INK, 0), x => [-46, 0, 46].map(d => ring(x + d, 0, 12, INK, 0)).join("")];
      const lade = (i, teil) => { const x = F[i], y = fachY(i) + 14, h = FH - 22; if (teil === 0) return kiste(x, y + 10, 420, h - 10, INK, 4); return kiste(x, y + 34, 440, h - 34, WEISS, 5) + bei(0, y + 34 + (h - 34) / 2, zeichen[i](x + 220)) + kiste(x - 16, y, 18, h, WEISS, 5) + strich(`M${x - 18},${y + h / 2 - 18}h-15v36h15`, 6); };
      let voll = ""; if (f >= VIER) { const t = f - VIER; voll = DINGE4.map(([x, hoch, w, m], i) => { const s = klemme((KX + 60 - F[3] - x) / 60), k = s * (1 - Math.exp(-Math.max(t - 2 - i, 0) / 3) * Math.cos(Math.max(t - 2 - i, 0) * .8)); if (i === 2 && f >= 214) return ""; return k > 0 ? bei(F[3] + x, fachY(3) + 60 - hoch * k + drueckt4 * (1 + .3 * i), m(), dreh(w * k)) : ""; }).join(""); }
      // der Ball springt heraus und rollt vor die Füße
      let ball = ""; if (f >= 214) { const t = f - 214, x0 = F[3] + 104, y0 = fachY(3) - 22, u = Math.min(t / 13, 1), x = t < 13 ? mische(x0, 640, u) : 640 - 150 * (1 - Math.exp(-(t - 13) / 12)), y = t < 13 ? y0 - 170 * Math.sin(Math.PI * u * .82) + 330 * u * u * .55 + 0 : 0, yb = t < 13 ? Math.min(mische(y0, 902, u * u) - 150 * Math.sin(Math.PI * u), 902) : 902; ball = bei(x, yb, DINGE4[2][3](), dreh((x - x0) / 50 * 57.3)); }
      const reihe = [3, 2, 1, 0], schrank = rueck + reihe.map(i => { const innen = lade(i, 0) + (i === 3 ? voll : "") + (imFach === i ? schirmS : "") + lade(i, 1); return innen; }).join("");
      const boeden = [0, 1, 2, 3].map(i => ohne(KX - 3, fachY(i) - 11, KB + 6, 22, INK)).join("") + ohne(KX - 3, OBEN - 24, KB + 6, 24, INK) + kiste(KX + 300, OBEN - 22, KB - 300, 4 * FH + 22, WEISS, 6);
      // Figur
      const griffP = (i, dy = 0) => [F[i] - 30, fachY(i) + FH / 2 + dy], stock = (d) => { const a = P[2] * Math.PI / 180; return [P[0] + d * Math.sin(a), P[1] - d * Math.cos(a)]; };
      const h1 = f < POP ? (f < 119 ? stock(0) : punkt([F[2] + 34, 690], griffP(2, -10), weg(f, 119, 7))) : f < FANG - 7 ? null : stock(0);
      const schieb = (i, a, b) => f >= a && f < b, griffe = [[0, 20, 50], [0, 54, 66], [1, 78, 92], [1, 104, 115], [2, 124, 139], [2, 170, 183]], us = griffe.map(q => klemme(Math.min(sanft((f - q[1] + 7) / 7), 1 - sanft((f - q[2]) / 7)))), us0 = us.reduce((a, b) => a + b, 0), u2 = Math.min(1, us0), g2 = us0 > 0 ? griffe.reduce((s, q, i) => { const p = griffP(q[0]); return [s[0] + p[0] * us[i] / us0, s[1] + p[1] * us[i] / us0]; }, [0, 0]) : null;
      const leh = bahn(f, 0, [22, 8, 10], [50, 6, 0], [56, 6, 13], [66, 6, 0], [80, 8, 12], [92, 4, -10], [100, 7, 0], [106, 6, 13], [115, 5, 4], [124, 7, 19], [138, 6, 0], [POP, 3, -15], [POP + 12, 9, 0], [171, 6, 12], [183, 6, 0], [204, 6, 7], [218, 6, 0]);
      const zufrieden = f >= 140 && f < POP, m = miene(f, [[0, "ruhig", { seh: [.8, 0] }], [24, "ernst"], [34, "muehe"], [52, "ernst"], [80, "muehe"], [92, "staunt"], [104, "ernst"], [120, "muehe"], [139, "froh"], [POP, "staunt"], [FANG + 2, "ernst"], [VIER + 4, "staunt", { seh: [.4, .9] }], [202, "ernst", { seh: [.5, .8] }], [216, "sorge", { seh: [0, .9] }], [AUF, "ruhig"], [246, "ratlos", { seh: [0, 0] }]]);
      const klopf = zufrieden ? [[804, 566 + 12 * Math.sin(f * 1.3)], [786, 566 - 12 * Math.sin(f * 1.3)]] : null, frontal = weg(f, AUF - 4, 14), blick = mische(82, 12, frontal), zuck = weg(f, 242, 12);
      const schirmArm = h1 ? { zu: h1, hand: "faust", lage: "vorn" } : { winkel: [100, 30], hand: "offen" }, A = klopf ? klopf.map(q => ({ zu: q, hand: "offen", lage: "vorn" })) : [u2 > 0 ? greif(g2, u2, { hand: "faust", lage: "vorn" }, f >= POP && f < POP + 18 ? { winkel: [120, 20], hand: "offen" } : {}) : f >= POP && f < POP + 18 ? { winkel: [120, 20], hand: "offen" } : {}, schirmArm];
      const arme = frontal > .5 ? [zuck > 0 ? { von: {}, nach: { winkel: [32, 74], hand: "offen" }, t: zuck, hand: "offen" } : {}, { zu: h1, hand: "faust", lage: "vorn" }] : A;
      const fig = stelle({ wer: "dutt", x: FX, y: FY, g: G, blick, strich: 6, ...m, lid: MENSCH.lid(f, 7), lehne: leh, arme, beine: MENSCH.stand(FX, FY, blick, G).map((b, i) => blick > 45 ? { fuss: [FX + (i ? 34 : -34), FY - (i ? 14 : 0)] } : b), [frontal > .5 ? "ding" : "vorn"]: imFach < 0 ? schirmS : "" }).svg;
      let luft = "";
      if (f >= 32 && f < 40) luft += schlag(f - 32, KX - 6, OBEN - 14, 26, 5, Math.PI * .8, Math.PI * 1.7, 34, 6); if (f >= 43 && f < 51) luft += schlag(f - 43, KX - 6, OBEN - 14, 26, 5, Math.PI * .8, Math.PI * 1.7, 34, 6);
      if (f >= POP && f < POP + 8) luft += schlag(f - POP, KX - 20, 690, 60, 7, Math.PI * .6, Math.PI * 1.5, 60, 7); if (f >= AUF + 2 && f < AUF + 10) luft += schlag(f - AUF - 2, P[0], P[1] - 240, 160, 8, Math.PI * 1.02, Math.PI * 1.98, 44, 6);
      const s = this.boden + `<g transform="translate(${r1(grollt)} 0)">` + schrank + boeden + "</g>" + ball + fig + luft;
      setze(this.g, `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${s}</g>`);
    }
  };
})();

/* ---- 1188 Kommode greift nach der Figur ------------------------------------- */
const p118kommode = (() => {
  const id = "p118ko", G = 5.2, X0 = 560, X1 = 1130, MX = 845, UK = 900, FX = 1590, FY = 918;
  // Fächer: x, y, Breite, Höhe
  const FACH = [[X0 + 26, 512, 250, 112], [X1 - 276, 512, 250, 112], [X0 + 26, 636, X1 - X0 - 52, 112], [X0 + 26, 760, X1 - X0 - 52, 124]], TIEFE = 62;
  const schnapp = (f, auf, zu) => f < auf ? 0 : f < zu ? 1 - Math.exp(-(f - auf) / 2) * Math.cos((f - auf) * .9) : Math.max(0, 1 - ((f - zu) / 4) ** 2);
  const ZEIT = [[132, 151], [48, 66], [24, 43], [84, 103]], offen = f => FACH.map((_, i) => i === 3 && f > 180 ? bahn(f, 0, [186, 8, 1], [236, 7, .7]) : schnapp(f, ...ZEIT[i]));
  const kante = (i, o) => FACH[i][1] + TIEFE * o;
  const B = (f, l) => { let v = l[0]; for (const [ab, n, z, bogen = 0] of l.slice(1)) { if (f < ab) break; const t = weg(f, ab, n); v = [mische(v[0], z[0], t), mische(v[1], z[1], t) - bogen * Math.sin(Math.PI * t)]; } return v; };
  /* Hände: links holt die Stehlampe, rechts Pflanze, Tisch und Tasse, dann greifen beide nach der Figur */
  const RUHL = [516, 742], RUHR = [1174, 742], TASSE = [1508, 590];
  const LH = f => B(f, [RUHL, [10, 9, [334, 640]], [22, 12, [700, 480], 90], [37, 7, [700, 640]], [46, 10, RUHL], [172, 15, [1524, 606], 40], [196, 17, [778, 430], 120], [215, 9, [778, 736]], [226, 10, RUHL, 30]]);
  const RH = f => B(f, [RUHR, [34, 9, [1322, 604]], [46, 11, [980, 420], 90], [59, 6, [980, 560]], [68, 11, [1346, 690], -40], [82, 13, [846, 520], 130], [97, 6, [846, 700]], [105, 12, RUHR], [119, 9, TASSE], [130, 14, [712, 440], 80], [145, 6, [712, 560]], [153, 8, RUHR], [172, 15, [1656, 606], 70], [196, 17, [910, 430], 120], [215, 9, [910, 736]], [225, 8, [848, 420]], [234, 6, [848, 588]], [244, 10, RUHR]]);
  const lampe = strich("M0,-14V-330", 11) + form("M-62,0Q-60,-22 0,-24Q60,-22 62,0Z", INK, 5) + form("M-50,-440H50L84,-318H-84Z", WEISS, 5);
  const pflanze = [[-70, -168, -40], [-26, -206, -12], [24, -210, 10], [72, -164, 42]].map(([x, y, w]) => form(`M0,-70Q${x * .2 - 26},${y * .72} ${x},${y}Q${x * .6 + 30},${y * .62} 0,-70Z`, WEISS, 5)).join("") + form("M-46,-84H46L34,0H-34Z", INK, 5) + strich("M-40,-64H40", 4, WEISS);
  const tisch = form("M-104,-250Q0,-276 104,-250Q0,-224 -104,-250Z", WEISS, 5) + strich("M0,-236V-20M0,-60L-62,-2M0,-60L62,-2M0,-60V-8", 10);
  const tasse = form("M-30,-30H30L24,28H-24Z", WEISS, 5) + strich("M30,-18q26,2 20,22q-6,14 -24,12", 5);
  const fr = DING.mime(["schlaeft"], [[6, 5, ["ruhig", { bx: -.9, by: .3 }]], [24, 8, ["ruhig", { bx: -.2, by: .8 }]], [34, 6, ["ruhig", { bx: .9, by: .3 }]], [52, 8, ["froh", { bx: .4, by: .8 }]], [68, 6, ["ruhig", { bx: .9, by: .4 }]], [90, 8, ["froh", { bx: 0, by: .9 }]], [108, 7, ["ruhig", { bx: 0, by: 0 }]], [117, 6, ["ruhig", { bx: .9, by: 0 }]], [136, 7, ["froh", { bx: -.4, by: .8 }]], [154, 4, ["ruhig", { bx: 0, by: .1 }]], [161, 7, ["skeptisch", { bx: 1, by: 0 }]], [172, 5, ["ruhig", { bx: 1, by: 0, auf: 1.1 }]], [198, 12, ["froh", { bx: 0, by: -.1 }]], [214, 6, ["froh", { bx: 0, by: .9 }]], [242, 7, "selig"], [258, 5, ["ruhig", { bx: 0, by: 0, mk: .8 }]]], 9);
  return {
    n: 270,
    baue(svg) { [this.g] = lagen(svg, id); this.boden = steg(230, 1720, 846, 968, 50, 22); },
    zeige(f) {
      const kam = weg(f, 206, 36), z = mische(1.02, 1.42, kam), cx = mische(975, 880, kam), cy = mische(566, 618, kam);
      const o = offen(f), L = LH(f), RR = RH(f), mm = fr(f), satt = ZEIT.reduce((s, t) => s + (f >= t[1] + 2 ? feder(f - t[1] - 2, 7, .9, 4) : 0), 0) + (f > 239 ? feder(f - 239, 11, .8, 6) : 0);
      const klar = "clip" + "Path"; let defs = "";
      const imFach = (i, svg) => { const n = `${id}c${i}`, y = kante(i, o[i]); defs += `<${klar} id="${n}"><rect x="0" y="-900" width="${W}" height="${r1(900 + y)}"/></${klar}>`; return `<g clip-path="url(#${n})">${svg}</g>`; };
      // Dinge: am Platz, in der Hand, in der Schublade verschwunden
      const lamp = f < 22 ? [310, 906, 0] : f < 44 ? [L[0] - 24, L[1] + 266 - 70 * weg(f, 24, 8), -12 * Math.sin(Math.PI * lin(f, 22, 22))] : null;
      const pfl = f < 46 ? [1360, 656, 0] : f < 66 ? [RR[0] + 38, RR[1] + 52, 10 * Math.sin((f - 46) * .4)] : null;
      const tis = f < 82 ? [1360, 906, 0] : f < 104 ? [RR[0] + 14, RR[1] + 216, 14 * Math.sin((f - 82) * .3)] : null;
      const tas = f >= 129 && f < 152 ? [RR[0], RR[1] + 6, 14 * Math.sin((f - 129) * .35)] : null;
      const senk = (t, n) => 380 * sanft((f - t) / n);
      let hinten = "", vorn = "";
      if (lamp) { const s = bei(lamp[0], lamp[1] + (f > 37 ? senk(37, 9) : 0), lampe, dreh(lamp[2])); f > 33 ? vorn += imFach(2, s) : hinten += s; }
      if (tis) { const s = bei(tis[0], tis[1] + (f > 97 ? senk(97, 8) : 0), tisch, dreh(tis[2])); f > 93 ? vorn += imFach(3, s) : hinten += s; }
      if (pfl) { const s = bei(pfl[0], pfl[1] + (f > 59 ? senk(59, 8) * .5 : 0), pflanze, dreh(pfl[2])); f > 55 ? vorn += imFach(1, s) : hinten += s; }
      if (tas) { const s = bei(tas[0], tas[1] + (f > 145 ? senk(145, 7) * .4 : 0), tasse, dreh(tas[2])); f > 141 ? vorn += imFach(0, s) : vorn += s; }
      // Korpus
      const platte = i => { const [x, y, b, h] = FACH[i], k = o[i], e = 9 * k, yy = kante(i, k); return kiste(x - e, yy, b + 2 * e, h + e * .6, WEISS, 5) + (i === 3 ? kiste(MX - 58, yy + 38, 116, 44, GRUEN, 5) + ring(MX, yy + 53, 6, INK, 0) + `<path d="M${MX - 14},${r1(yy + 76)}q0,-13 14,-13t14,13Z"/>` : i === 2 ? strich(`M${x + b * .3 - 26},${r1(yy + 50)}q26,16 52,0M${x + b * .7 - 26},${r1(yy + 50)}q26,16 52,0`, 7) : ring(x + b / 2, yy + 54, 12, INK, 0)); };
      const loch = i => { const [x, y, b] = FACH[i]; return o[i] > .02 ? ohne(x, y, b, TIEFE * o[i] + 4, INK) : ""; };
      const korpus = form(`M${X0 + 44},${UK - 10}L${X0 + 30},${UK + 26}H${X0 + 78}L${X0 + 96},${UK - 10}ZM${X1 - 44},${UK - 10}L${X1 - 30},${UK + 26}H${X1 - 78}L${X1 - 96},${UK - 10}Z`, INK, 5) + kiste(X0, 330, X1 - X0, UK - 330, INK, 6) + kiste(X0 + 26, 346, X1 - X0 - 52, 154, WEISS, 5) + kiste(X0 - 24, 306, X1 - X0 + 48, 30, INK, 6);
      const gesicht = DING.miene(MX, 398, 1.5, mm, { raster: id, ab: 42, mund: 46, w: 5.5 });
      const arm = (q, h) => { const a = [q < 0 ? X0 + 4 : X1 - 4, 590], l = Math.hypot(h[0] - a[0], h[1] - a[1]), m = [(a[0] + h[0]) / 2 + q * Math.max(70 - l * .12, 0), (a[1] + h[1]) / 2 + Math.max(120 - l * .22, -40)]; return DING.rohr(`M${ecken([a])}Q${ecken([m])} ${ecken([h])}`, 27, 5); }, hand = h => ring(h[0], h[1], 27, WEISS, 5);
      // Figur: trinkt, verliert die Tasse, wird unter den Armen gefasst und einsortiert
      const hebt = f >= 188, mitte = [(L[0] + RR[0]) / 2, (L[1] + RR[1]) / 2], T0 = [FX, FY], drin = f >= 214;
      const fy = f < 188 ? FY : f < 225 ? mitte[1] + 49 * G : mische(736 + 49 * G, 1176, weg(f, 234, 6)), fx = f < 188 ? FX : f < 225 ? mitte[0] : 844;
      const luft_ = f >= 194 && f < 224, zurueck = weg(f, 160, 10), schw = luft_ ? 10 * Math.sin((f - 194) * .32) : 0;
      const m = miene(f, [[0, "ruhig", { seh: [-.3, .5] }], [30, "ruhig"], [88, "ratlos", { seh: [-.9, .2] }], [108, "ruhig", { seh: [-.3, .5] }], [131, "ruhig", { seh: [-.5, .4] }], [139, "staunt", { seh: [-.6, .7] }], [152, "ratlos", { seh: [-.9, 0] }], [162, "sorge", { seh: [-1, 0] }], [186, "staunt"], [226, "ratlos", { seh: [.4, -.9] }], [235, "muehe"], [246, "ratlos", { seh: [-.6, -.9] }], [258, "ernst", { seh: [0, 0] }]]);
      const trinkt = weg(f, 108, 12), leer = weg(f, 150, 10), th = f < 129 ? punkt([1522, 690], [1534, 604], trinkt) : punkt([1534, 604], [1530, 690], leer);
      const rand = kante(3, o[3]), griff = weg(f, 240, 8);
      const HOCHA = { winkel: [112, 16], hand: "offen" }, arme = f < 186 ? [{ zu: th, hand: f < 131 ? "faust" : "offen", lage: "vorn" }, {}] : drin ? [-1, 1].map(q => ({ von: { winkel: [118, 14], hand: "offen" }, nach: { zu: [fx + q * 118, rand - 6], hand: "faust", lage: "vorn", ellbogen: q }, t: griff, hand: griff > .5 ? "faust" : "offen", lage: "vorn" })) : f < 197 ? [{ von: { zu: th, hand: "offen" }, nach: HOCHA, t: weg(f, 186, 10), hand: "offen" }, { von: {}, nach: HOCHA, t: weg(f, 186, 10), hand: "offen" }] : [HOCHA, HOCHA];
      const beine = hebt ? [[-7, 1], [7, -1]].map(([d, q]) => ({ fuss: [fx + (d + q * schw * .5 + schw * .4) * G, fy - (3 + (luft_ ? 4 * Math.abs(Math.sin((f - 194) * .32 + d)) : 0)) * G] })) : undefined;
      const Pf = { wer: "afro", x: fx, y: fy, g: G, blick: f < 186 ? mische(-22, -34, weg(f, 88, 12)) + 360 : 0, strich: 5, ...m, lid: MENSCH.lid(f, 2), lehne: hebt ? 0 : -7 * zurueck, kopf: { neig: hebt && !drin ? schw * .5 : 0 }, arme, ...(beine ? { beine } : {}) };
      const tasseHand = f < 129 ? bei(th[0] - 22, th[1] - 8, tasse, " scale(-1 1)" + dreh(-18 * trinkt * 0)) : "";
      const fig = stelle({ ...Pf, vorn: tasseHand }).svg;
      const koerperS = bei(MX, UK, `<g transform="scale(${(1 + satt * .0016).toFixed(4)} ${(1 - satt * .0022).toFixed(4)}) translate(${-MX} ${-UK})">` + korpus + gesicht + [0, 1, 2, 3].map(loch).join("") + "</g>");
      const figS = f >= 212 ? `<g clip-path="url(#${id}cf)">${fig}</g>` : fig; if (f >= 212) defs += `<${klar} id="${id}cf"><rect x="0" y="-900" width="${W}" height="${r1(900 + rand + 24 * griff)}"/></${klar}>`;
      const greift = f >= 172 && f < 232, armeS = arm(-1, L) + arm(1, RR), haendeS = hand(L) + hand(RR);
      let s = this.boden + hinten + (f < 172 || f >= 232 ? "" : "") + koerperS + [0, 1, 2].map(platte).join("");
      if (f < 172) s += (f < 129 || !tas ? "" : "") + platte(3) + fig + armeS + vorn + [0, 1, 2, 3].filter(i => o[i] > .02).map(platte).join("") + haendeS;
      else if (f < 212) s += platte(3) + armeS + fig + haendeS;
      else s += arm(-1, L) + arm(1, RR) + `<g clip-path="url(#${id}cf)">` + "</g>" + ohne(FACH[3][0], FACH[3][1], FACH[3][2], TIEFE * o[3] + 4, INK) + (griff > .5 ? platte(3) + figS : figS + platte(3)) + haendeS;
      if (f >= 239 && f < 247) s += schlag(f - 239, MX, 700, 150, 6, Math.PI * 1.02, Math.PI * 1.98, 40, 6);
      setze(this.g, (defs ? `<defs>${defs}</defs>` : "") + `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${s}</g>`);
    }
  };
})();

/* ---- 1189 Einkaufswagen bringt die Kasse ---------------------------------- */
const p118wagen = (() => {
  const G = 5.4, B = 905, FX = 372, id = "p118wa", C0 = 704, TOR = 1440, WEGROLL = 58, HER = 148, DA = 202, KLING = 212;
  const HX = -188, HY = -262;                                   // Griff, vom Punkt unter der Mitte des Wagens
  const korb = [[-150, -246], [186, -238], [150, -112], [-116, -112]];
  const wagenort = f => f < WEGROLL ? C0 : f < 130 ? C0 + 1160 * Math.pow(lin(f, WEGROLL, 50), 1.35) : f < DA ? mische(1900, C0, fahrt(f, HER, DA - HER, .22)) : C0;
  /* Waren: Flasche, Lauch, Brot, Käse */
  const flasche = form("M-19,0V-92Q-19,-112 -9,-122V-160H9V-122Q19,-112 19,-92V0Z") + kiste(-12, -168, 24, 14, INK, 3) + kiste(-19, -76, 38, 40, WEISS, 3.5);
  const lauch = form("M-13,0V-120L-46,-196L-20,-186L-8,-140L-2,-214L16,-206L10,-140L34,-184L50,-166L13,-112V0Z") + strich("M-4,-6V-112M5,-6V-112", 3);
  const brot = form("M-74,0V-34Q-74,-76 -34,-76H44Q82,-76 82,-34V0Z") + strich("M-36,-70L-20,-40M-4,-72L12,-42M28,-72L44,-42", 4);
  const kaese = form("M-64,0V-34L58,-66V0Z") + strich("M-64,-34H58", 3.5) + ring(-24, -17, 8, INK, 0) + ring(20, -14, 6, INK, 0) + ring(40, -46, 5, INK, 0);
  const klein = [bei(0, 11, flasche, " scale(.15)"), bei(0, 13, lauch, " scale(.13)"), bei(0, 7, brot, " scale(.2)"), bei(0, 7, kaese, " scale(.2)")];
  const zettel = u => kiste(-44, -62, 88, 124, WEISS, 4) + klein.map((k, i) => bei(-22, -42 + i * 28, k.replace(/stroke-width="[\d.]+"/g, 'stroke-width="14"')) + kiste(6, -53 + i * 28, 19, 19, WEISS, 3) + (u > i ? strich(`M${8},${-44 + i * 28}l7,8l16,-20`, 5) : "")).join("");
  /* Kasse von der Seite, die Tasten zur Figur; auf: Schublade */
  const kasse = auf => { const l = 96 * auf; return kiste(-104 - l, -46, l + 40, 34, WEISS, 5) + (auf > .3 ? strich(`M${-104 - l + 14},-34h${l - 14}M${-104 - l + 34},-46v30M${-104 - l + 62},-46v30`, 3) : "") + kiste(-110 - l, -52, 14, 46, INK, 4) + form("M-104,0V-58L-92,-66L-22,-152H86V0Z", INK, 6) + strich("M-100,-56H84", 4, WEISS) + [0, 1, 2, 3].map(i => bei(-82 + i * 17, -88 - i * 20, kiste(-20, -7, 17, 12, WEISS, 0), dreh(-50))).join("") + kiste(8, -196, 26, 46, INK, 5) + kiste(-46, -250, 132, 58, INK, 6) + `<rect x="-36" y="-240" width="112" height="38" fill="${GRUEN}"/>` + kiste(30, -128, 38, 26, WEISS, 0); };
  const rad = (x, w) => bei(x, -22, ring(0, 0, 22, WEISS, 5) + strich("M-14,0H14M0,-14V14", 3.5), dreh(w)) + ring(x, -22, 5, INK, 0);
  const wagen = (x, voll, u, neig, hakt) => {
    const w = (x - C0) / 22 * 180 / Math.PI, m = t => [0, 1].map(i => mische(korb[0][i], korb[3][i], t)), n = t => [0, 1].map(i => mische(korb[1][i], korb[2][i], t));
    let s = strich(`M${HX + 16},-262L-140,-246L-104,-60H132M-116,-112L-100,-60`, 9) + rad(-88, w) + rad(116, w);
    if (voll) s += bei(-84, -114, flasche, dreh(-5)) + bei(-26, -114, lauch, dreh(4)) + bei(116, -114, flasche, dreh(8)) + bei(66, -114, brot) + bei(60, -190, kaese, dreh(3)) + bei(48, -252, kasse(u), dreh(neig));
    const gitter = [.33, .66].map(t => `M${ecken([m(t)])}L${ecken([n(t)])}`).join("") + [.12, .24, .36, .48, .6, .72, .84].map(t => `M${ecken([punkt(korb[0], korb[1], t)])}L${ecken([punkt(korb[3], korb[2], t)])}`).join("");
    s += strich(gitter, 3) + strich(zieh([...korb, korb[0]]), 7) + strich(`M${HX - 14},-262H${HX + 24}`, 17) + strich(`M${HX - 10},-262H${HX + 18}`, 6, WEISS);
    return s + (hakt >= 0 ? bei(76, -178, zettel(hakt), dreh(-3)) : "");
  };
  const streifen = (f, wo) => Array.from({ length: 6 }, (_, i) => { const x = TOR + 18 + i * 34, stoss = Math.exp(-Math.pow((wo - x) / 150, 2)), a = (f < 130 ? 1 : -1) * 74 * stoss + 3 * Math.sin(f * .07 + i); return form(`M${x - 17},452H${x + 17}Q${x + 17 + a * .3},640 ${r1(x + 17 + a)},${r1(B - 8 - Math.abs(a) * .35)}H${r1(x - 17 + a)}Q${x - 17 + a * .3},640 ${x - 17},452Z`, WEISS, 4); }).join("");
  return {
    n: 270,
    baue(svg) {
      [this.g] = lagen(svg, id);
      this.boden = steg(70, 1990, B - 34, B + 40, 44, 20);
      this.innen = ohne(TOR, 440, 600, B - 440, INK);
      let m = ""; for (let i = 0; i < 6; i++) { const x = TOR - 46 + i * 100; m += eck([[x + 24, 330], [x + 124, 330], [x + 100, 446], [x, 446]], i % 2 ? WEISS : `url(#${id})`, 4.5); }
      this.haus = kiste(TOR - 8, 120, 600, 212, WEISS, 6) + m + strich(`M${TOR - 2},446V${B}`, 12) + strich(`M${TOR - 2},450V${B - 4}`, 3, WEISS) + bei(TOR + 262, 268, strich("M-74,-74H-50L-30,-4H44L60,-54H-42", 9) + ring(-18, 22, 10, WEISS, 6) + ring(34, 22, 10, WEISS, 6));
    },
    zeige(f) {
      const x = wagenort(f), voll = f > 130, roll = f > HER && f < DA, kam = weg(f, 198, 24), z = mische(1, 1.36, kam), cx = mische(960, 712, kam), cy = mische(540, 588, kam);
      const auf = f < KLING ? 0 : bahn(f, 0, [KLING, 5, 1.12], [KLING + 5, 6, 1]), neig = roll ? 3.2 * Math.sin(f * .45) : f >= DA ? feder(f - DA, -10, .7, 8) : 0, ruck = roll ? Math.abs(Math.sin(f * .45)) * -4 : 0;
      const griff = [x + HX + 4, B + HY], hakt = f < 30 ? -1 : voll ? 4 : 0;
      // Die Figur hängt den Zettel an, stößt den Wagen an, wartet, freut sich und sieht dann die Kasse
      const zeigt = [FX + 120, B - 330], ruht = greif, dran = [C0 + 40, B - 190];
      const P = spiel(f, { wer: "schnauzer", x: FX, y: B, g: G, blick: 78, saat: 4, ...MIENE.ruhig, seh: [.6, .3], lehne: 0 }, [
        [12, 14, { lehne: 26, huefte: [2, 1] }], [32, 10, { lehne: 4, huefte: [0, 0] }], [46, 8, { lehne: -5, ...MIENE.ruhig, seh: [.7, .2] }], [WEGROLL - 3, 6, { lehne: 17 }], [WEGROLL + 8, 12, { lehne: 0, ...MIENE.froh, augen: "punkt", seh: [.9, 0] }],
        [104, 10, { mund: "ruhig", blick: 60 }], [124, 10, { ...MIENE.ratlos, seh: [.9, .1] }], [HER + 6, 8, { ...MIENE.staunt, mund: "o", blick: 80, seh: [.9, 0] }], [HER + 26, 8, { ...MIENE.froh, seh: [.8, 0] }], [DA + 1, 4, { ...MIENE.froh, augen: "punkt", brauen: undefined, seh: [.7, .7] }],
        [KLING, 4, { ...MIENE.staunt, seh: [.8, -.3], lehne: -9 }], [KLING + 28, 9, { ...MIENE.ratlos, blick: 24, seh: [0, 0], lehne: 0 }]]);
      let arme;
      if (f < 34) { const u = sanft(lin(f, 12, 15)), h = punkt(zeigt, dran, u); arme = [{ zu: h, hand: "faust", lage: "vorn" }, { zu: punkt([FX + 60, B - 220], griff, sanft(lin(f, 8, 12))), hand: "locker" }]; }
      else if (f < WEGROLL + 5) { const u = sanft(lin(f, 34, 9)); arme = [{ zu: punkt(dran, [griff[0], griff[1] - 4], u), hand: "faust", lage: "vorn" }, { zu: griff, hand: "faust" }]; }
      else if (f < 106) { const u = sanft(lin(f, WEGROLL + 5, 10)), v = sanft(lin(f, 96, 10)), wink = [FX + 158 + 22 * Math.sin((f - 70) * .42), B - 440 + 8 * Math.cos((f - 70) * .42)]; const a = punkt([C0 + HX + 60, B + HY], wink, u); arme = [{ zu: punkt(a, [FX - 70, B - 200], v), hand: "offen", lage: "vorn" }, { zu: punkt([C0 + HX + 60, B + HY], [FX + 40, B - 195], u), hand: "locker" }]; }
      else { const h = hueften(FX, B, G), u = sanft(lin(f, 106, 12)), v = sanft(lin(f, HER + 24, 10)) * (1 - sanft(lin(f, DA - 2, 8))), w = sanft(lin(f, KLING, 5)) * (1 - sanft(lin(f, KLING + 28, 10))), zk = sanft(lin(f, KLING + 28, 10));
        arme = [0, 1].map(i => { let q = punkt(i ? [FX + 40, B - 195] : [FX - 70, B - 200], h[i].zu, u); q = punkt(q, i ? [FX + 176, B - 392] : [FX + 150, B - 356], v); q = punkt(q, i ? [FX + 128, B - 330] : [FX - 60, B - 360], w); q = punkt(q, i ? [FX + 152, B - 318] : [FX - 152, B - 318], zk); return { zu: q, hand: f > HER ? "offen" : "faust", ellbogen: i ? 1 : -1, lage: zk > .5 ? undefined : i ? undefined : "vorn" }; }); }
      const inHand = f < 30 ? arm => bei(arm[0][0] + 12, arm[0][1] + 34, zettel(0), dreh(mische(6, -3, lin(f, 12, 15)))) : null;
      let s = this.boden + this.innen;
      const kabel = voll ? strich(kurve([[x + 128, B - 262 + ruck], [x + 218, B - 200], [x + 236, B - 20], [x + 330, B + 6], [x + 440, B - 2], [x + 540, B + 8]]), 6) + bei(x + 548, B + 8, kiste(0, -13, 34, 26, INK, 4) + strich("M34,-6h16M34,6h16", 5)) : "";
      const wg = f < 112 || voll ? `<clipPath id="${id}k"><rect x="-300" y="-300" width="${TOR + 470}" height="1700"/></clipPath><g clip-path="url(#${id}k)">${kabel}${bei(x, B + ruck * .4, wagen(x, voll, auf, neig, hakt))}</g>` : "";
      s += (f < 112 || (f > HER - 4) ? wg : "") + streifen(f, f < 130 ? x + 60 : f < HER ? 3000 : x - 60) + this.haus;
      s += inHand ? mit({ ...P, arme }, inHand, "ding").svg : stelle({ ...P, arme }).svg;
      // Es rumpelt im Laden
      if (f > 126 && f < HER) { const t = (f - 126) % 11; s += schlag(Math.min(t, 8), TOR + 50, 610, 60, 4, Math.PI * .8, Math.PI * 1.2, 40, 6); }
      if (f >= KLING) s += schlag((f - KLING) * .7, x + 66, B - 470, 96, 7, -Math.PI * .95, -Math.PI * .05, 44, 6);
      if (f >= WEGROLL && f < 78) s += strich([0, 1, 2].map(i => `M${r1(x - 250 - i * 18)},${B - 90 - i * 62}h${-60 - i * 14}`).join(""), 5);
      setze(this.g, `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${s}</g>`);
    }
  };
})();

Object.assign(EFFEKTE, { p118handschuh, p118klavier, p118fernglas, p118nussknacker, p118haende, p118stempel, p118drehtuer, p118schirm, p118kommode, p118wagen });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p118nussknacker", [
  ["schnauzer", "reicht0", 208, 213],
  ["schnauzer", "reicht1", 208, 214],
  ["schnauzer", "reicht1", 218, 227],
  ["schnauzer", "reicht0", 219, 227],
]);
ruhig("p118stempel", [
  ["runde-brille", "reicht0", 0, 17],
  ["runde-brille", "reicht0", 34, 47],
  ["runde-brille", "reicht0", 61, 70],
  ["runde-brille", "reicht0", 80, 87],
  ["runde-brille", "reicht0", 95, 100],
  ["runde-brille", "reicht0", 107, 111],
  ["runde-brille", "reicht1", 145, 161],
  ["runde-brille", "reicht0", 149, 156],
  ["runde-brille", "hand0", 166, 170],
]);
ruhig("p118drehtuer", [
  ["schnauzer", "reicht0", 0, 7],
  ["zwei-knoten", "reicht0", 0, 28],
  ["schnauzer", "reicht0", 13, 18],
  ["schnauzer", "reicht1", 15, 34],
  ["zwei-knoten", "reicht1", 24, 30],
  ["zwei-knoten", "reicht1", 35, 44],
  ["schnauzer", "reicht1", 40, 45],
  ["zwei-knoten", "reicht0", 40, 44],
  ["schnauzer", "reicht0", 42, 45],
  ["zwei-knoten", "reicht1", 50, 76],
  ["schnauzer", "reicht0", 52, 59],
  ["schnauzer", "reicht0", 63, 88],
  ["zwei-knoten", "reicht0", 69, 72],
  ["bob-mit-pony", "fuss0", 73, 78],
  ["bob-mit-pony", "fuss1", 73, 78],
  ["schnauzer", "reicht1", 87, 122],
  ["schnauzer", "reicht0", 120, 215],
  ["schnauzer", "reicht1", 213, 217],
  ["schnauzer", "reicht1", 222, 230],
  ["schnauzer", "reicht1", 234, 269],
]);
ruhig("p118schirm", [
  ["dutt", "hand1", 102, 106],
  ["dutt", "reicht0", 113, 115],
  ["dutt", "hand1", 116, 122],
  ["dutt", "reicht0", 131, 139],
  ["dutt", "reicht1", 133, 139],
  ["dutt", "hand0", 137, 143],
  ["dutt", "hand1", 137, 143],
  ["dutt", "hand0", 151, 156],
  ["dutt", "hand1", 151, 156],
  ["dutt", "hand0", 222, 226],
]);
ruhig("p118kommode", [
  ["afro", "reicht0", 113, 151],
  ["afro", "fuss0", 186, 190],
  ["afro", "fuss1", 186, 190],
]);
ruhig("p118wagen", [
  ["schnauzer", "reicht0", 72, 96],
]);
