/* Metaphern, Paket 119: Türen, Mauern, Zoll, Bühne (1190 bis 1199). Aufbau: EFFEKTE.md, Bauweise. */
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
const p119zahl = (t, x, y, gr, { fill = INK, w = 0, rand = 0 } = {}) => `<text transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})" y="${r1(gr * .33)}" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="${r1(gr)}" fill="${fill}"${rand ? ` stroke="${INK}" stroke-width="${rand}" stroke-linejoin="round" paint-order="stroke"` : ""}>${t}</text>`;

/* ---- 1190 Zehn offene Türen ------------------------------------------------- */
const p119tueren = (() => {
  const id = "p119tu", B = 84, N = 10, TB = 50, TH = 106, LOS = 48, RAD = Math.PI / 180, MITTE = k => k * B + B / 2, HOEHE = [176, 196, 168, 188, 172, 200, 180, 166, 194, 178];
  const lauf = f => RAUM.geht(f, { von: [-26, 0, -78], bis: [812, 0, -78], ab: LOS, takt: 5, lauf: true });
  const AUF = [...Array(N)].map((_, k) => { let f = LOS; while (lauf(f).ort[0] < MITTE(k) - 12 && f < 260) f++; return f; });
  const zahl = (K, p, t, gr, fill = INK) => { const [x, y, m] = K.p(p); return p119zahl(t, x, y, gr * m, { fill }); };
  /* Schlüsselbund: großer Ring, zehn Schlüssel; schwing in Grad */
  const bund = (x, y, m, schwing, w) => { let s = ""; for (let i = 0; i < 10; i++) { const a = (i - 4.5) * 17 + schwing * (1 + .15 * Math.sin(i * 2.3)); s += `<g transform="rotate(${r1(a)}) translate(0 ${r1(9 * m)}) rotate(${r1(-a * .3)}) scale(${r1(m * 10) / 10})"><path d="M0,4V22M0,17H4.5M0,21.5H5.5" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="2" r="3.4" fill="${WEISS}" stroke="${INK}" stroke-width="1.4"/></g>`; } return bei(x, y + 7 * m, ring(0, 0, 9 * m, "none", w) + s); };
  return RAUM.film(id, 270, function (f, hell, dunkel, S) {
    const L = lauf(f), x = L.ort[0], da = L.ende;
    const K = RAUM.auge({ ort: RAUM.bahn(f, [[0, [-70, 82, -300]], [40, [-60, 82, -300]], [64, [40, 86, -372]], [100, [270, 90, -380]], [150, [610, 96, -390]], [da - 2, [760, 104, -420]], [da + 40, [790, 150, -560]], [264, [792, 152, -564]]]), ziel: RAUM.bahn(f, [[0, [-44, 60, -78]], [40, [-40, 60, -78]], [64, [50, 72, -40]], [100, [250, 74, -40]], [150, [570, 74, -40]], [da - 2, [700, 72, -40]], [da + 40, [520, 60, -30]], [264, [520, 60, -30]]]) }, { F: 1250, mass: 3.4 });
    const nacht = weg(f, 158, 26); let s = nacht > 0 ? `<rect width="1920" height="${r1(1080 * nacht)}" fill="${hell}"/>` : "";
    const mond = weg(f, 176, 26), pm = K.p([300, 230 + 100 * mond, 400]); if (mond > 0) s += bei(pm[0], pm[1], `<path d="M14,-52A54,54 0 1 0 52,18A44,44 0 0 1 14,-52Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`);
    s += RAUM.fest(S, "haus", q => {
      q.quader([-120, N * B + 60], [-12, 0], [-150, 70]);
      for (let k = 0; k < N; k++) { const h = HOEHE[k], a = B / 2 - 14, fen = [RAUM.feld(a, 134, 28, 24, WEISS, 4), RAUM.lin([[a + 14, 134], [a + 14, 158]], 3)]; q.quader([k * B, (k + 1) * B], [0, h], [0, 66], { deko: { v: [...fen, RAUM.feld(B / 2 - TB / 2, 0, TB, TH, INK, 5)] } }); if (k % 3 === 1) q.quader([k * B + 14, k * B + 30], [h, h + 22], [24, 40]); }
    }).malen(K);
    for (let k = 0; k < N; k++) s += zahl(K, [MITTE(k), 118, -.5], k + 1, 17);
    const w = new RAUM.Welt(), mehr = [];
    for (let k = 0; k < N; k++) {
      const n = f - AUF[k], a = n < 0 ? 0 : (112 * (1 - Math.exp(-n / 3.2) * Math.cos(n * .42))) * RAD, x0 = MITTE(k) - TB / 2, P = (u, y) => [x0 + u * Math.cos(a), y, -.6 - u * Math.sin(a)];
      w.flaeche([P(0, 0), P(TB, 0), P(TB, TH), P(0, TH)], { w: 5, deko: [{ p: [P(9, 12), P(TB - 9, 12), P(TB - 9, 46), P(9, 46)], zu: true, fuell: "none", w: 3 }, { p: [P(9, 58), P(TB - 9, 58), P(TB - 9, 94), P(9, 94)], zu: true, fuell: "none", w: 3 }] });
      const kn = P(TB - 5, 52); mehr.push([RAUM.plus(kn, [0, 0, -.4]), K => { const [u, v, m] = K.p(kn); return ring(u, v, 2.6 * m, INK, 0); }]);
      if (n >= 0 && n < 8) { const [u, v, m] = K.p([MITTE(k) + 20, 52, -6]); mehr.push([[MITTE(k) + 20, 52, -50], () => schlag(n, u, v, 8 * m, 6, -1.2, 1.9, 9 * m, 6)]); }
    }
    // wer im siebten Haus wartet
    const wart = weg(f, da + 26, 14); if (wart > 0) { const o = [MITTE(6) - 4, 0, mische(20, -30, wart)]; mehr.push([[o[0], 40, o[2]], K => RAUM.mensch(K, o, { wer: "dutt", blick: mische(0, 62, weg(f, da + 38, 10)), ...MIENE.ratlos, lid: MENSCH.lid(f, 4), arme: [{}, greif3(o, [30, 58, -16], weg(f, da + 44, 12))] })]); }
    // die Auftraggeberin mit dem Bund
    const gibt = 1 - weg(f, 15, 10), nimmt = weg(f, 3, 10), O1 = [-99, 0, -80], uebergabe = [-60, 57, -92];
    if (f < 90) mehr.push([[O1[0], 40, O1[2]], K => RAUM.mensch(K, O1, { wer: "bob-mit-pony", blick: 68, ...miene(f, [[0, "ruhig"], [26, "froh"], [40, "ruhig"]]), lid: MENSCH.lid(f, 2), arme: [{}, f < 15 ? { zu: uebergabe, hand: "faust", lage: "vorn" } : f < 40 ? { von: { zu: uebergabe, hand: "faust" }, nach: { winkel: [96, 4], hand: "zeigt" }, t: weg(f, 15, 10), hand: f < 20 ? "faust" : "zeigt", lage: "vorn" } : { winkel: [96, 4], hand: "zeigt", lage: "vorn" }] })]);
    // der Bote: Paket mit der 7 im nahen Arm, Bund in der anderen Hand
    const n = f - LOS, rennt = f >= LOS && f < da, o = L.ort, an = klemme(Math.min(n / 7, (da - f) / 7)), zurueck = weg(f, da + 2, 10), dreh_ = weg(f, 32, 16);
    const blick = f < LOS ? mische(-52, 90, dreh_) : f < da ? 90 : mische(90, -20, zurueck) - 34 * weg(f, da + 34, 12) + 34 * weg(f, da + 56, 10), bb = blick * RAD, vor = [Math.sin(bb), 0, -Math.cos(bb)], seit = [Math.cos(bb), 0, Math.sin(bb)], ort_ = (v, sr, h) => RAUM.plus(RAUM.plus(RAUM.plus(o, vor, v), seit, sr), [0, h, 0]);
    const hub = rennt ? 1.6 * Math.sin(n * PI2 / 5) : 0, neig = (L.lehne || 0) * RAD, ruck = AUF.reduce((r, a) => r + (f >= a - 3 && f < a + 5 ? Math.sin((f - a + 3) / 8 * Math.PI) : 0), 0);
    const hebt = weg(f, da + 40, 14) - weg(f, da + 62, 12), paketH = ort_(16 + 4 * hebt + 28 * Math.sin(neig), -9, 43 + 13 * hebt + hub), bundRuhe = ort_(22, 20, 50), bundLauf = ort_(38 + 5 * ruck, 13, 68 + hub), bundEnde = ort_(13, 20, 34);
    const bundH = f < 15 ? RAUM.mix(ort_(8, 19, 36), uebergabe, nimmt) : f < da ? RAUM.mix(RAUM.mix(uebergabe, bundRuhe, weg(f, 15, 12)), bundLauf, weg(f, 38, 12)) : RAUM.mix(bundLauf, bundEnde, weg(f, da, 14));
    const m = miene(f, [[0, "ruhig"], [16, "staunt"], [38, "froh"], [LOS, "froh"], [da, "froh"], [da + 38, "ratlos"], [da + 60, "sorge", { seh: [-.8, 0] }]]), schw = rennt ? 26 + 16 * Math.sin(n * .9) : f < LOS ? feder(f - 18, 22, .5, 12) : 26 * Math.exp(-(f - da) / 9) * Math.cos((f - da) * .45);
    // arme[0] ist von vorn gesehen links im Bild, also die eigene rechte Hand: das Paket. Beim Laufen nach rechts liegt sie vorn.
    const q = { wer: "schirmmuetze", blick, ...m, lid: MENSCH.lid(f, 9), lehne: rennt ? L.lehne * an : 0, arme: [{ zu: paketH, hand: "offen", lage: "vorn" }, { zu: bundH, hand: "faust", lage: f < LOS ? "vorn" : undefined }] };
    if (rennt) { q.beine = L.beine; q.huefte = L.huefte; }
    q.vorn = h => { const [hx, hy] = h.haende[0], k = K.p(o)[2], kk = K.w(k, 5); return bei(hx + 1 * k, hy - 1 * k, kiste(-12 * k, -20 * k, 23 * k, 20 * k, GRUEN, kk) + p119zahl("7", -.5 * k, -10 * k, 17 * k), dreh(rennt ? 3 * Math.sin(n * .7) : 0)); };
    const bundS = K => { const [u, v] = K.p(f < 13 ? uebergabe : bundH), k = K.p(o)[2]; return bund(u, v, k * .92, schw, K.w(k, 5)); };
    mehr.push([[o[0], 40, o[2]], K => { const fig = RAUM.mensch(K, o, q); return f >= LOS - 4 && f < da + 4 ? bundS(K) + fig : fig + bundS(K); }]);
    s += w.malen(K, mehr);

    return s;
  });
  function greif3(o, p, u) { return { von: {}, nach: { zu: RAUM.plus(o, p), hand: "offen" }, t: u, hand: "offen" }; }
})();

/* ---- 1191 Stuhl über die Mauer ---------------------------------------------- */
const p119stuhl = (() => {
  const id = "p119st", RAD = Math.PI / 180, HM = 262, WURF = 50, AB = 148, DA = 184, FX = 0, FZ = -150;
  /* Zettel mit der Zeichnung des Stuhls, k Bildpunkte je Einheit, Ursprung in der Mitte */
  const zettel = (k, w) => kiste(-11 * k, -17 * k, 22 * k, 34 * k, WEISS, w) + bei(0, 11 * k, `<g transform="scale(${r1(k * 80) / 100})"><path d="M-5,-9V-35H5V-9M-3,-9V-22H3V-9" fill="${WEISS}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M0,-32.5L2.8,-28.6L0,-24.7L-2.8,-28.6Z" fill="${INK}"/><rect x="-6" y="-10.5" width="12" height="2.6" fill="${GRUEN}" stroke="${INK}" stroke-width="1"/><path d="M-5,-7.9V1.5M5,-7.9V1.5" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/></g>`);
  /* Der Stuhl im Raum: Ursprung unter der Sitzmitte am Boden, Lehne bei großem z */
  const stuhl = (q, T) => q.bei({ T }, q => {
    for (const x of [-15, 12]) for (const z of [-13, 11]) q.quader([x, x + 3], [0, 19], [z, z + 3], { w: 4, ohne: "o" });
    q.quader([-16, 16], [19, 22], [-14, 15], { ohne: "", w: 5 });
    q.quader([-14.5, 14.5], [22, 25.5], [-14, 11], { fuell: GRUEN, w: 4, ohne: "u" });
    const raute = () => [{ p: [[15, 80], [23, 91], [15, 102], [7, 91]], zu: true, fuell: INK, w: 0 }, RAUM.lin([[5, 0], [5, 74], [25, 74], [25, 0]], 3)]; q.quader([-15, 15], [22, 128], [11.6, 14.6], { w: 5, ohne: "u", deko: { v: raute(), h: raute() } });
  });
  return RAUM.film(id, 270, function (f, hell, dunkel, S) {
    const K = RAUM.auge({ ort: RAUM.bahn(f, [[0, [44, 72, -345]], [30, [40, 72, -345]], [62, [78, 70, -520]], [84, [78, 74, -520]], [112, [84, 84, -430]], [140, [70, 86, -430]], [168, [56, 96, -590]], [190, [44, 92, -560]], [216, [60, 78, -452]], [262, [96, 84, -430]]]),
      ziel: RAUM.bahn(f, [[0, [6, 62, -150]], [30, [6, 62, -150]], [62, [0, 196, 0]], [84, [0, 200, 0]], [112, [0, 78, -80]], [140, [0, 80, -90]], [168, [0, 176, -20]], [190, [0, 92, -120]], [216, [4, 62, -200]], [262, [6, 62, -200]]]) }, { F: 1250, mass: 4 });
    const s0 = RAUM.fest(S, "mauer", q => {
      q.quader([-430, 430], [-12, 0], [-330, 40]);
      const z = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 15; c++) if (zufall(r * 17 + c * 5 + 3) > .66) { const x = 14 + c * 56 + (r % 2 ? 28 : 0), y = 10 + r * 27; if (x < 790) z.push(RAUM.feld(x, y, 50, 22, zufall(r * 7 + c) > .72 ? hell : "none", 3)); }
      q.quader([-410, 410], [0, HM], [0, 30], { deko: { v: z } }); q.quader([-420, 420], [HM, HM + 16], [-8, 38], {});
    });
    const w = new RAUM.Welt(), mehr = [], n = f - DA, rutsch = n < 0 ? 0 : 66 * (1 - Math.exp(-n / 7)), sitzt = n >= 0, cz = FZ + 7 - rutsch;
    // Kippen auf den hinteren Beinen nach dem Aufprall
    const kipp = n < 0 ? 0 : Math.max(0, 15 * Math.exp(-n / 13) * Math.cos(n * .27)) * weg(f, DA, 4) + (n > 5 && n < 22 ? 0 : 0);
    if (f >= AB) {
      let T;
      if (n < 0) { const t = (f - AB) / (DA - AB), y = mische(60, 0, t) + 4 * 292 * t * (1 - t), z = mische(150, FZ + 7, t), a = -360 * 1.0 * (1 - t) * RAD * 1.5, c = Math.cos(a), s = Math.sin(a), m = 50; T = p => { const dy = p[1] - m, dz = p[2]; return [FX + p[0] + 40 * (1 - t), y + m + dy * c - dz * s, z + dy * s + dz * c]; }; }
      else { const a = kipp * RAD, c = Math.cos(a), s = Math.sin(a), hz = 14; T = p => { const dz = p[2] - hz; return [FX + p[0], p[1] * c - dz * s, cz + hz + p[1] * s + dz * c]; }; }
      stuhl(w, T);
      if (sitzt && n < 14) for (const x of [-20, 20]) { const [u, v, k] = K.p([x, 2, cz + 18]); mehr.push([[x, 2, cz + 30], () => staub(n, u, v, k * .16, 4, 14)]); }
    }
    // die Figur: zeigt den Zettel, dreht sich weg, wirft, horcht, gibt auf
    const weg1 = weg(f, 26, 14), lauscht = weg(f, 94, 12) - weg(f, 114, 10), um = weg(f, 121, 23), blick = 14 + 150 * weg1 - 20 * lauscht + 206 * um, bb = blick * RAD, zz = sitzt ? cz - 4 : FZ, o = [FX, 0, zz], vor = [Math.sin(bb), 0, -Math.cos(bb)], seit = [Math.cos(bb), 0, Math.sin(bb)], ort_ = (v, sr, h) => RAUM.plus(RAUM.plus(RAUM.plus(o, vor, v), seit, sr), [0, h, 0]);
    const hol = weg(f, 38, 9), wirf = weg(f, WURF - 3, 5), senk = weg(f, WURF + 10, 14), h0 = RAUM.mix(RAUM.mix(RAUM.mix(ort_(14, -20, 62), ort_(10, -22, 50), weg1), ort_(-20, -21, 60), hol), ort_(18, -15, 84), wirf);
    const m = miene(f, [[0, "froh"], [22, "ruhig"], [44, "muehe"], [WURF + 4, "ruhig"], [132, "ratlos"], [DA, "staunt"], [DA + 26, "staunt", { seh: [0, .8] }], [DA + 42, "ruhig"], [DA + 58, "froh"]]);
    const zuckt = weg(f, 142, 9) - weg(f, 174, 8), q = { wer: "vollbart", blick, ...m, lid: MENSCH.lid(f, 3), lehne: -9 * (hol - wirf) + 9 * (wirf - senk) + 3 * lauscht, kopf: { neig: -9 * (wirf - weg(f, 90, 10)) + 7 * weg(f, DA + 26, 8) - 7 * weg(f, DA + 40, 8), dy: 2.2 * zuckt } };
    const zuck = { winkel: [30, 78], hand: "offen" }, ohr = { zu: ort_(9, -19, 80), hand: "offen" };
    if (!sitzt) q.arme = f < WURF + 10 ? [{ zu: h0, hand: f < WURF ? "faust" : "offen", lage: blick > 100 ? undefined : "vorn" }, {}] : f < 90 ? [{ von: { zu: h0, hand: "offen" }, nach: {}, t: senk, hand: "offen" }, {}] : f < 138 ? [greif(ohr.zu, lauscht, { hand: "offen" }), {}] : [{ von: {}, nach: zuck, t: klemme(zuckt), hand: "offen" }, { von: {}, nach: zuck, t: klemme(zuckt), hand: "offen" }];
    else {
      const hoch = weg(f, DA - 1, 5) - weg(f, DA + 14, 12), g = [ -1, 1 ].map(d => ({ fuss: [d * 8.5, 3 + 21 * hoch, cz - 25 - 12 * hoch] })); q.sitz = [FX, 25 + .6 * kipp, cz - 3 + kipp * .3]; q.beine = [g[0], g[1]];
      const ruh = weg(f, DA + 20, 14), fr = [{ winkel: [118, 14], hand: "offen" }, { winkel: [118, 14], hand: "offen" }], kn = [-1, 1].map(d => ({ zu: [d * 12, 33, cz - 14], hand: "offen", lage: "vorn" }));
      q.arme = [0, 1].map(i => ruh <= 0 ? { von: {}, nach: fr[i], t: weg(f, DA - 1, 5), hand: "offen" } : { von: fr[i], nach: kn[i], t: ruh, hand: "offen", lage: "vorn" }); q.lehne = 0;
    }
    if (f < WURF) q.vorn = h => { const [x, y] = h.haende[0], k = K.p(o)[2]; return bei(x, y - 15 * k, zettel(k, K.w(k, 5)), dreh(-5 + 10 * weg1 + 30 * hol)); };
    if (f < WURF && blick > 90) { const z = q.vorn; delete q.vorn; mehr.push([RAUM.plus(h0, [0, 0, .5]), K => { const [x, y] = K.p(h0), k = K.p(o)[2]; return bei(x, y - 15 * k, zettel(k, K.w(k, 5)), dreh(5 + 30 * hol)); }]); }
    const steht = sitzt ? RAUM.plus(o, [0, 45, -26]) : [o[0], 40, o[2]]; mehr.push([steht, K => RAUM.mensch(K, sitzt ? [FX, 0, cz - 6] : o, q)]);
    // der Zettel fliegt über die Kante
    const t = (f - WURF) / 30; if (t >= 0 && t < 1) { const p = [mische(h0[0], 30, t), mische(96, 90, t) + 4 * 215 * t * (1 - t), mische(FZ, 150, t)]; mehr.push([p, K => { const [x, y, k] = K.p(p); return bei(x, y, `<g transform="rotate(${r1(20 + 520 * t)}) scale(${r1(100 * (.35 + .65 * Math.abs(Math.cos(t * 9)))) / 100} 1)">${zettel(k * 1.15, K.w(k, 5))}</g>`); }]); }
    let s = s0.malen(K, []) ;
    // was hinter der Mauer ist, wird vor ihr gemalt
    const hinten = mehr.filter(e => e[0][2] > 0), vornL = mehr.filter(e => e[0][2] <= 0), zS = n < 0 ? mische(150, FZ + 7, (f - AB) / (DA - AB)) : -99;
    if (f >= AB && zS > 12) s = w.malen(K, hinten) + s + new RAUM.Welt().malen(K, vornL); else s = new RAUM.Welt().malen(K, hinten) + s + w.malen(K, vornL);
    if (n >= 0 && n < 8) { const [u, v, k] = K.p([FX, 24, cz + 4]); s += schlag(n, u, v, 26 * k, 8, Math.PI * .95, Math.PI * 2.05, 12 * k, 6); }
    return s;
  });
})();

/* ---- 1192 Tennis gegen die Wand --------------------------------------------- */
const p119tennis = (() => {
  const id = "p119te", RAD = Math.PI / 180, B0 = 146, O = [-96, 0, -214];
  const rahmen = (o, blick) => { const b = blick * RAD, vor = [Math.sin(b), 0, -Math.cos(b)], seit = [Math.cos(b), 0, Math.sin(b)]; return (v, sr, h) => RAUM.plus(RAUM.plus(RAUM.plus(o, vor, v), seit, sr), [0, h, 0]); };
  const P = rahmen(O, B0), VOR = P(33, -15, 70), HOCH = P(27, -12, 116), STIRN = P(12, 0, 84);
  // Ballwege: [von Bild, bis Bild, von Ort, bis Ort, Bogen]; gleich schnell zurück, wie er ankommt
  const W = [[24, 106, -3], [2, 74, -3], [-30, 112, -3], [8, 92, -3]];
  const L = [[0, 10, W[1], VOR, 14], [10, 24, VOR, W[0], 10], [24, 38, W[0], VOR, 10], [38, 52, VOR, W[1], 10], [52, 66, W[1], VOR, 10], [66, 96, VOR, W[2], 62], [96, 126, W[2], HOCH, 62], [126, 132, HOCH, W[3], 0], [132, 138, W[3], STIRN, 0]];
  const AUA = 138, ZURUECK = P(46, 6, 4), ROLL = [26, 5, -40];
  const ball = f => { for (const [a, b, v, z, h] of L) if (f < b) { const t = klemme((f - a) / (b - a)); return RAUM.plus(RAUM.mix(v, z, t), [0, 4 * h * t * (1 - t), 0]); }
    const n = f - AUA; if (n < 20) { const t = n / 20; return RAUM.plus(RAUM.mix(STIRN, ZURUECK, t), [0, 4 * 34 * t * (1 - t), 0]); } if (n < 32) { const t = (n - 20) / 12; return RAUM.plus(RAUM.mix(ZURUECK, RAUM.mix(ZURUECK, ROLL, .25), t), [0, 4 * 11 * t * (1 - t), 0]); } const t = klemme((n - 32) / 34); return RAUM.mix(RAUM.mix(ZURUECK, ROLL, .25), ROLL, 1 - (1 - t) ** 2); };
  const TREFF = [24, 52, 96, 132], SCHLAG = [[10, 0], [38, 0], [66, 0], [126, 1]];
  return RAUM.film(id, 270, function (f, hell, dunkel, S) {
    const K = RAUM.auge({ ort: RAUM.bahn(f, [[0, [262, 82, -420]], [66, [250, 82, -410]], [96, [214, 92, -372]], [124, [254, 96, -420]], [150, [236, 84, -396]], [186, [220, 80, -372]], [236, [176, 78, -300]], [264, [172, 78, -296]]]),
      ziel: RAUM.bahn(f, [[0, [-30, 66, -110]], [66, [-30, 68, -110]], [96, [-20, 88, -80]], [124, [-34, 80, -116]], [150, [-44, 66, -120]], [186, [-46, 64, -90]], [236, [-40, 64, -30]], [264, [-40, 64, -30]]]) }, { F: 1570, mass: 4.6 });
    let s = RAUM.fest(S, "wand", q => {
      q.quader([-200, 200], [-10, 0], [-330, 40]); const z = [];
      for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) { const x = 6 + c * 42 + (r % 2 ? 20 : 0), y = 6 + r * 24, mx = x + 18 - 125, my = y + 9; if (x < 204 && zufall(r * 11 + c * 7) > .45 && !(Math.abs(mx) < 74 && my > 56 && my < 142)) z.push(RAUM.feld(x, y, 36, 18, "none", 3)); }
      q.quader([-125, 125], [0, 172], [0, 26], { deko: { v: z } }); q.quader([-131, 131], [172, 182], [-5, 31]);
    }).malen(K);
    // das Gesicht der Wand: zwei Punkte, ein Strich. Es ändert sich nicht, nur die Lider
    const lid = [40, 88, 134, 176, 214, 252].some(a => f >= a && f < a + (a === 252 ? 7 : 5)), oval = (x, y, a, b) => `<path d="${RAUM.pfad([...Array(24)].map((_, i) => K.p([x + a * Math.cos(i * PI2 / 24), y + b * Math.sin(i * PI2 / 24), -.4])))}Z" fill="${INK}"/>`;
    for (const x of [-36, 36]) s += lid ? K.linie([[x - 10, 104, -.4], [x + 10, 104, -.4]], 9) : oval(x, 104, 8.5, 11);
    s += K.linie([[-22, 70, -.4], [22, 70, -.4]], 9);
    const w = new RAUM.Welt(), mehr = [], b = ball(f);
    for (const t of TREFF) { const n = f - t; if (n >= 0 && n < 8) { const i = TREFF.indexOf(t), [x, y, k] = K.p([W[i][0], W[i][1], -1]); s += schlag(n, x, y, (i === 3 ? 10 : 5) * k, i === 3 ? 11 : 7, 0, PI2, (i === 3 ? 13 : i === 2 ? 5 : 8) * k, 6); } }
    // die Figur
    const GEH = RAUM.geht(f, { von: [O[0], 0, O[2]], bis: [-86, 0, -66], ab: 178, takt: 6 }), geht_ = f >= 178, da = GEH.ende, o = geht_ ? GEH.ort : O, dr = weg(f, 172, 8), blick = mische(B0, 170, dr) - 58 * weg(f, da - 1, 11), A = rahmen(o, blick), n = f - AUA;
    const RUHH = A(9, -20, 44), RUHK = A(20, -24, 66), haengt = [A(5, -20, 27), A(16, -24, 4)], haken = (a, c, u) => [RAUM.mix(a[0], c[0], u), RAUM.mix(a[1], c[1], u)];
    let st = [RUHH, RUHK];
    for (const [t, art] of SCHLAG) { const hol = art ? [A(-10, -19, 88), A(-22, -24, 66)] : [A(-9, -26, 46), A(-26, -34, 62)], trifft = art ? [A(16, -14, 88), HOCH] : [A(19, -16, 46), VOR], aus = art ? [A(25, -8, 42), A(40, 2, 20)] : [A(18, 2, 66), A(16, 18, 88)], v = art ? 18 : 9; if (f >= t - v && f < t + 18) { st = haken(st, hol, sanft((f - t + v) / (v - 4))); if (f >= t - 4) st = haken(hol, trifft, klemme((f - t + 4) / 4)); if (f >= t) st = haken(trifft, aus, sanft((f - t) / 5)); if (f > t + 7) st = haken(aus, [RUHH, RUHK], sanft((f - t - 7) / 10)); } }
    st = haken(st, haengt, weg(f, 144, 14));
    const stoss = n < 0 ? 0 : n < 3 ? n / 3 : Math.exp(-(n - 3) / 9), reibt = weg(f, 150, 10) - weg(f, 168, 8), gibt = weg(f, da + 8, 11), smash = weg(f, 108, 12) - weg(f, 122, 4), nach = weg(f, 122, 4) - weg(f, 134, 8);
    const m = miene(f, [[0, "froh"], [60, "ruhig"], [100, "ratlos"], [110, "muehe"], [AUA, "schwindel"], [152, "ernst"], [170, "ratlos"], [182, "ruhig"], [da + 10, "froh"], [252, "ruhig"]]);
    const q = { wer: "lang-gewellt", blick, ...m, lid: MENSCH.lid(f, 5), lehne: -8 * smash + 11 * nach - 17 * stoss + 5 * gibt, kopf: { neig: -10 * stoss }, ...(geht_ && f < da ? { beine: GEH.beine, huefte: GEH.huefte } : {}) };
    const and = f < 145 ? { winkel: [16 + 40 * stoss, 30], hand: "offen" } : greif(A(12, 5, 84), reibt, { hand: "offen" }, { winkel: [16, 30], hand: "offen" });
    const linksG = geht_ ? { von: and, nach: f < da ? { zu: GEH.arme[1].zu, hand: "faust" } : {}, t: Math.min(weg(f, 178, 8), 1), hand: "offen" } : and;
    q.arme = [{ zu: st[0], hand: "faust", lage: "vorn" }, gibt > 0 ? { von: linksG.nach || {}, nach: { zu: A(30, 9, 52), hand: "offen", lage: "vorn" }, t: gibt, hand: "offen", lage: "vorn" } : linksG];
    if (n >= 0 && n < 6) q.lehne -= 2;
    const schl = K => { const [hx, hy] = K.p(st[0]), [kx, ky, k] = K.p(st[1]), dx = kx - hx, dy = ky - hy, l = Math.hypot(dx, dy) || 1, wi = Math.atan2(dy, dx) / RAD + 90, r = 12 * k, br = 9 * k, ww = K.w(k, 5); let g = ""; for (const u of [-.5, 0, .5]) { const c = Math.sqrt(1 - u * u); g += `M${r1(u * br)},${r1(-c * r)}V${r1(c * r)}M${r1(-c * br)},${r1(u * r)}H${r1(c * br)}`; }
      return bei(kx, ky, strich(`M0,${r1(r)}V${r1(Math.max(l, r + 6 * k))}`, 3.4 * k) + `<ellipse rx="${r1(br)}" ry="${r1(r)}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(1.5 * k)}"/>` + strich(g, ww * .5), dreh(wi)); };
    mehr.push([[o[0], 40, o[2]], K => { const fig = RAUM.mensch(K, o, q), hinter = K.tief(st[1]) > K.tief(RAUM.plus(o, [0, 60, 0])) + 8; return hinter ? schl(K) + fig : fig + schl(K); }]);
    const r = 4.6; mehr.push([[b[0], b[1], b[2] - (f >= 126 && f < 142 ? 30 : 0)], K => { const [x, y, k] = K.p(b); const schnell = f >= 126 && f < 138, sp = schnell ? 2 : 0, z = schnell ? strich(zieh([K.p(ball(f - 1.6)), K.p(ball(f - .4))]), 1 * k) : ""; return z + ring(x, y, r * k, GRUEN, K.w(k, 5)) + strich(`M${r1(x - r * .55 * k)},${r1(y - r * .7 * k)}Q${r1(x + r * .3 * k)},${r1(y)} ${r1(x - r * .55 * k)},${r1(y + r * .7 * k)}`, K.w(k, 3)); }]);
    s += w.malen(K, mehr);
    if (n >= 0 && n < 8) { const [x, y, k] = K.p(STIRN); s += schlag(n, x, y, 8 * k, 9, 0, PI2, 10 * k, 6); }
    return s;
  });
})();

/* ---- 1193 Tür im freien Feld ------------------------------------------------- */
const p119feld = (() => {
  const id = "p119fe", RAD = Math.PI / 180, B = 29, HT = 116, F0 = [-17, 0, -36];
  const K1 = [18, 27, 32], R1 = [52, 61, 66], K2 = [116, 125, 130], R2 = [150, 159, 164], HAND = [1, 74], INNEN = [6, 80];
  const halme = [...Array(46)].map((_, i) => { const a = zufall(i * 3 + 1) * PI2, r = 44 + 142 * Math.sqrt(zufall(i * 7 + 2)); return [r * Math.cos(a), r * Math.sin(a), 4 + 4 * zufall(i + 9), i]; }).filter(([x, z]) => Math.hypot(x - F0[0], z - F0[2]) > 32 && !(Math.abs(x) < 36 && Math.abs(z) < 12));
  return RAUM.film(id, 270, function (f, hell, dunkel, S) {
    const phi = RAUM.bahn(f, [[0, 34], [44, 36], [66, 44], [108, 151], [172, 156], [216, 44], [264, 40]]) * RAD, R = RAUM.bahn(f, [[0, 176], [44, 172], [66, 200], [108, 262], [172, 256], [216, 244], [264, 232]]), hoch = RAUM.bahn(f, [[0, 78], [66, 80], [108, 92], [172, 92], [216, 88], [264, 86]]);
    const zy = RAUM.bahn(f, [[0, 68], [66, 66], [108, 56], [216, 58], [264, 60]]), ziel = [0, zy, RAUM.bahn(f, [[0, -14], [66, -12], [108, 0], [172, 0], [216, -8], [264, -8]])], K = RAUM.auge({ ort: [R * Math.sin(phi), hoch, ziel[2] - R * Math.cos(phi)], ziel }, { F: 1250, mass: 4.4 });
    let s = "";
    for (const [w, h, b, i] of [[-70, 330, 150, 0], [-18, 420, 190, 1], [34, 310, 140, 2], [88, 400, 180, 0], [140, 330, 160, 1], [196, 420, 190, 2], [250, 320, 150, 0]]) { const p = [900 * Math.sin(w * RAD), h, 900 * Math.cos(w * RAD)]; if (K.tief(p) > 60) { const [x, y, k] = K.p(p); if (x > -400 && x < 2320) s += NATUR.wolke(x + .25 * f, y, b * k, { form: i, strich: 5 }); } }
    s += RAUM.fest(S, "boden", q => q.walze(0, 0, 200, -9, 0, { n: 48 })).malen(K);
    const w = new RAUM.Welt(), mehr = [], alle = [...R1, ...R2], stoss = alle.reduce((a, t) => a + (f >= t && f < t + 9 ? Math.exp(-(f - t) / 2.2) * Math.cos((f - t) * 1.1) : 0), 0) * -3.2, gegen = [...K1, ...K2].reduce((a, t) => a + (f >= t && f < t + 8 ? Math.exp(-(f - t) / 2) * Math.cos((f - t) * 1.2) : 0), 0) * 1.1, dz = stoss + gegen;
    // Rahmen und Blatt
    w.quader([-B - 6, -B], [0, HT + 6], [-3, 5]); w.quader([B, B + 6], [0, HT + 6], [-3, 5]); w.quader([-B - 6, B + 6], [HT, HT + 6], [-3, 5], { ohne: "" }); w.quader([-B - 8, B + 8], [0, 2.4], [-7, 9]);
    const deko = [RAUM.feld(9, 66, 40, 38, "none", 4), RAUM.feld(9, 12, 40, 30, "none", 4)]; w.quader([-B, B], [2.4, HT], [-1 + dz, 2 + dz], { deko: { v: deko, h: deko } });
    // Türgriff außen und innen
    for (const z of [-5 + dz, 6 + dz]) { const p = [B - 6, 59, z]; mehr.push([p, K => { const [x, y, k] = K.p(p); return ring(x, y, 3.6 * k, GRUEN, K.w(k, 5)); }]); }
    // Briefschlitz: gerade, am Ende ein Lächeln
    const lach = 5.5 * weg(f, 226, 12), slot = [...Array(13)].map((_, i) => { const t = i / 6 - 1; return [1 + 11 * t, 48.5 + lach * (t * t - .5), -1.3 + dz]; }), sm = [1, 48, -1.5 + dz];
    mehr.push([sm, K => { const v = K.ort[2] < dz - 1; return v ? K.linie(slot, 11) + K.linie(slot, 4, WEISS) : ""; }]);
    // Gras
    for (const [x, z, h, i] of halme) mehr.push([[x, 1, z], K => { const [u, v, k] = K.p([x, 0, z]), o = 1.2 * Math.sin(f * .07 + i); return strich(`M${r1(u - 2.4 * k)},${r1(v)}Q${r1(u - 2.6 * k)},${r1(v - h * .6 * k)} ${r1(u + (o - 4.6) * k)},${r1(v - h * .8 * k)}M${r1(u)},${r1(v)}L${r1(u + (o * 1.2) * k)},${r1(v - h * 1.25 * k)}M${r1(u + 2.4 * k)},${r1(v)}Q${r1(u + 2.6 * k)},${r1(v - h * .5 * k)} ${r1(u + (o + 4.4) * k)},${r1(v - h * .7 * k)}`, K.w(k, 4)); }]);
    // Klopfzeichen: außen von der Figur, sonst auf der leeren Seite
    const zeichen = (t, p, art) => { const n = f - t; if (n >= 0 && n < 8) mehr.push([p, K => { const [x, y, k] = K.p(p); return schlag(n, x, y, (art ? 9 : 7) * k, art ? 9 : 6, 0, PI2, (art ? 9 : 6) * k, 6); }]); };
    for (const t of [...K1, ...K2]) zeichen(t, [HAND[0], HAND[1], -2], 0); for (const t of alle) { zeichen(t, [INNEN[0], INNEN[1], 3.5], 1); zeichen(t, [INNEN[0], INNEN[1], -2.6], 1); }
    // die Figur
    const horcht = weg(f, 38, 10) - weg(f, 72, 10) + weg(f, 136, 10) - weg(f, 172, 10), nickt = [74, 176].reduce((a, t) => a + (f >= t && f < t + 26 ? 8 * Math.sin((f - t) / 13 * Math.PI) ** 2 : 0), 0), um = weg(f, 206, 16);
    const blick = 176 - 28 * horcht - 112 * um, bb = blick * RAD, vor = [Math.sin(bb), 0, -Math.cos(bb)], seit = [Math.cos(bb), 0, Math.sin(bb)], ort_ = (v, sr, h) => RAUM.plus(RAUM.plus(RAUM.plus(F0, vor, v), seit, sr), [0, h, 0]);
    const an = Math.max(weg(f, 4, 10) - weg(f, 36, 9), weg(f, 100, 11) - weg(f, 134, 9)), hol = [...K1, ...K2].reduce((a, t) => a + (f > t - 6 && f < t ? Math.sin((f - t + 6) / 6 * Math.PI) : 0), 0), ziel2 = [HAND[0], HAND[1] + 1 * hol, -6 - 11 * hol];
    const m = miene(f, [[0, "ruhig"], [38, "ernst"], [52, "staunt"], [74, "froh"], [100, "ruhig"], [136, "ernst"], [150, "staunt"], [176, "froh"], [204, "ruhig"], [234, "froh"]]);
    const huefte = [1, -1].map(q => ({ zu: RAUM.plus(ort_(3, -q * 15.5, 36), [0, 0, 0]), hand: "faust" })), h2 = weg(f, 220, 12);
    const arme = um > 0 ? huefte.map(h => ({ von: {}, nach: h, t: h2, hand: "faust" })) : [greif(ziel2, an, { hand: "faust" }), greif(ort_(10, 15, 78), horcht, { hand: "offen" })];
    mehr.push([[F0[0], 40, F0[2]], K => RAUM.mensch(K, F0, { wer: "zwirbelbart", blick, ...m, lid: MENSCH.lid(f, 6), lehne: 5 * an + 9 * horcht, kopf: { neig: nickt }, arme })]);
    return s + w.malen(K, mehr);
  });
})();

/* ---- 1194 Telefon im leeren Haus ---------------------------------------------- */
const p119telefon = (() => {
  const id = "p119tl", RAD = Math.PI / 180, ZR = 176, XR = 112, FX = 46, FU = 34, FO = 104;
  /* Klingeln: Doppelschlag, danach Pause; das letzte Mal nur noch halb */
  const LAUT = [[8, 9, 1], [21, 9, 1], [56, 9, 1], [69, 9, 1], [112, 9, 1], [125, 9, 1], [222, 8, .55], [234, 6, .4]], klingelt = f => LAUT.reduce((a, [t, n, s]) => f >= t && f < t + n ? s : a, 0);
  const HOPS = [[166, 9, 24], [177, 9, 24], [188, 10, 20]], RUCK = 196;
  const ort = f => { let z = 132, y = 0; for (const [t, n, d] of HOPS) { const u = klemme((f - t) / n); z -= d * u; if (u > 0 && u < 1) y += 13 * 4 * u * (1 - u); } const r = f - RUCK; if (r >= 0) z += 9 * (1 - Math.exp(-r / 3)); return [mische(-12, 6, klemme((f - 166) / 30)), y, z]; };
  return RAUM.film(id, 270, function (f, hell, dunkel, S) {
    const K = RAUM.auge({ ort: RAUM.bahn(f, [[0, [96, 96, -410]], [26, [90, 94, -400]], [92, [4, 72, -78]], [160, [0, 70, -62]], [264, [0, 66, -52]]]), ziel: RAUM.bahn(f, [[0, [14, 86, 0]], [26, [14, 86, 0]], [92, [0, 44, 100]], [160, [0, 40, 100]], [264, [2, 38, 90]]]) }, { F: 1180, mass: 4.4 });
    let s = "";
    for (const [x, y, b, i] of [[-420, 330, 170, 0], [330, 380, 200, 1], [560, 300, 150, 2]]) { const [u, v, k] = K.p([x, y, 700]); s += NATUR.wolke(u + .3 * f, v, b * k, { form: i, strich: 5 }); }
    // Zimmer: Die Tapete ist vergilbt, nur wo etwas stand oder hing, ist sie hell geblieben
    const P = (x, y, b, h) => RAUM.feld(x, y, b, h, WEISS, 0), rund = (x, y, a, b) => ({ p: [...Array(20)].map((_, i) => [x + a * Math.cos(i * PI2 / 20), y + b * Math.sin(i * PI2 / 20)]), zu: true, fuell: WEISS, w: 0 });
    s += RAUM.fest(S, "zimmer", q => {
      const D = l => l.map(e => ({ ...e, p: e.p.map(([x, y]) => [x - XR, y, ZR]) })), DL = l => l.map(e => ({ ...e, p: e.p.map(([x, y]) => [-XR, y, x]) })), DR = l => l.map(e => ({ ...e, p: e.p.map(([x, y]) => [XR, y, x]) }));
      const schrank = P(12, 0, 48, 98), sofa = { p: [[78, 0], [78, 30], [88, 30], [88, 46], [156, 46], [156, 30], [166, 30], [166, 0]], zu: true, fuell: WEISS, w: 0 }, nagel = (x, y) => ({ p: [[x - .8, y], [x + .8, y], [x + .8, y + 1.6], [x - .8, y + 1.6]], zu: true, fuell: INK, w: 0 });
      q.flaeche([[-XR, 0, ZR], [XR, 0, ZR], [XR, 126, ZR], [-XR, 126, ZR]], { fuell: hell, deko: D([schrank, sofa, P(84, 62, 26, 32), P(118, 70, 36, 22), rund(186, 88, 13, 13), P(178, 0, 26, 40), nagel(97, 97), nagel(136, 95), nagel(186, 104), { p: [[0, 5], [2 * XR, 5]], w: 3 }]) });
      q.flaeche([[-XR, 0, 0], [-XR, 0, ZR], [-XR, 126, ZR], [-XR, 126, 0]], { fuell: hell, deko: DL([RAUM.feld(86, 0, 46, 96, INK, 5), P(30, 54, 30, 30), { p: [[0, 5], [86, 5]], w: 3 }, { p: [[132, 5], [ZR, 5]], w: 3 }]) });
      q.flaeche([[XR, 0, 0], [XR, 0, ZR], [XR, 126, ZR], [XR, 126, 0]], { fuell: hell, deko: DR([P(60, 0, 80, 64), P(80, 76, 40, 26), { p: [[0, 5], [ZR, 5]], w: 3 }]) });
      const bretter = [...Array(9)].map((_, i) => ({ p: [[-XR + 24.9 * i, 0, 0], [-XR + 24.9 * i, 0, ZR]], w: 2.4 })), druck = [[-96, 160], [-60, 160], [-34, 158], [50, 158]].map(([x, z]) => ({ p: [[x, 0, z], [x + 4, 0, z], [x + 4, 0, z + 4], [x, 0, z + 4]], zu: true, fuell: hell, w: 2 }));
      q.flaeche([[-XR, 0, 0], [XR, 0, 0], [XR, 0, ZR], [-XR, 0, ZR]], { deko: [...bretter, ...druck] }); q.flaeche([[-XR, 126, 0], [XR, 126, 0], [XR, 126, ZR], [-XR, 126, ZR]], {});
    }).malen(K);
    // Kabel von der Decke, ohne Lampe
    const pend = 2.2 * Math.sin(f * .06); s += K.linie([[18, 126, 104], [18 + pend * .4, 116, 104], [18 + pend, 106, 104]], 4) + K.linie([[18 + pend - 1.6, 104, 104], [18 + pend, 106, 104], [18 + pend + 1.6, 104, 104]], 4);
    // Telefon
    const o = ort(f), kl = klingelt(f), n = f - RUCK, [x, y, k] = K.p(o), zit = kl * Math.sin(f * 2.9), HOP = HOPS.reduce((a, [t, m]) => a + (f >= t - 5 && f < t ? Math.sin((f - t + 5) / 5 * Math.PI) : 0) + (f >= t + m && f < t + m + 6 ? .9 * Math.exp(-(f - t - m) / 2) : 0), 0);
    const dose = [XR - 8, 6, ZR - .5], D = K.p(dose), straff = klemme((132 - o[2]) / 60), an = K.p(RAUM.plus(o, [9, 3, 4])), tief = mische(1, .02, weg(f, 184, 12)) + .12 * weg(f, RUCK + 2, 12), mitte = K.p([mische(o[0] + 40, (o[0] + dose[0]) / 2, straff), mische(0, 5, 1 - tief), mische(o[2] - 26, (o[2] + dose[2]) / 2, straff)]), sch = K.p([88, 0, 150]);
    s += kiste(D[0] - 3 * D[2], D[1] - 3 * D[2], 6 * D[2], 6 * D[2], WEISS, K.w(D[2], 5)) + strich(tief > .5 ? `M${r1(an[0])},${r1(an[1])}C${r1(mitte[0] + 26 * k * .5)},${r1(mitte[1] + 6)} ${r1(mitte[0] + 20 * k)},${r1(mitte[1] - 10)} ${r1(sch[0])},${r1(sch[1])}T${r1(D[0])},${r1(D[1])}` : `M${r1(an[0])},${r1(an[1])}Q${r1((an[0] + D[0]) / 2)},${r1((an[1] + D[1]) / 2 + 130 * tief)} ${r1(D[0])},${r1(D[1])}`, K.w(k, 6));
    const wach = weg(f, 140, 5), hin = f < 140 ? 0 : RAUM.bahn(f, [[140, -.1], [146, -1], [150, -1], [156, 1], [161, 1], [166, 0], [204, 0], [212, .9], [218, .9], [226, 0], [262, 0]]), hoch_ = f < 200 ? .1 : RAUM.bahn(f, [[200, .1], [212, -.1], [226, -.35]]), blinzel = [172, 208, 246].some(t => f >= t && f < t + 4) ? .12 : 1, auf = wach * blinzel, muede = .32 * weg(f, 240, 10);
    const auge = u => { const r = 3.5; if (auf < .15) return strich(`M${u - 3},7.4Q${u},9.4 ${u + 3},7.4`, 1.1, WEISS); return `<ellipse cx="${u}" cy="7" rx="${r}" ry="${r1(r * 1.15 * auf)}" fill="${WEISS}"/><circle cx="${r1(u + 1.7 * hin)}" cy="${r1(7 + 1.6 * hoch_)}" r="1.7" fill="${INK}"/>` + (muede > .02 ? `<rect x="${u - 4.2}" y="2" width="8.4" height="${r1(1 + 8 * muede)}" fill="${INK}"/>` : ""); };
    const hebt = kl * (1.6 + 1.5 * Math.abs(Math.sin(f * 1.45))) + (n >= 0 ? 6 * Math.exp(-n / 5) * Math.abs(Math.cos(n * .5)) : 0) + (o[1] > 0 ? 2.4 : 0), sag = weg(f, 240, 14);
    const leib = `<path d="M-9.5,0H9.5L18,24V28H-18V24Z" fill="${INK}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>` + `<path d="M-8,0V-3.4H-4V0M4,0V-3.4H8V0" fill="${INK}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
    const waehl = `<circle cy="18" r="7.6" fill="${WEISS}"/>` + [...Array(10)].map((_, i) => { const a = (-50 + i * 29) * RAD; return `<circle cx="${r1(5.3 * Math.cos(a))}" cy="${r1(18 + 5.3 * Math.sin(a))}" r="1.15" fill="${INK}"/>`; }).join("") + `<circle cy="18" r="2.5" fill="${GRUEN}" stroke="${INK}" stroke-width=".7"/>`;
    const hoerer = `<g transform="translate(0 ${r1(-hebt)}) rotate(${r1(zit * 5 + (n >= 0 ? 9 * Math.exp(-n / 6) * Math.sin(n * .8) : 0))})"><path d="M-17,-2.4V-6.4L-12,-10.4H12L17,-6.4V-2.4H8.6V-5H-8.6V-2.4Z" fill="${INK}" stroke="${WEISS}" stroke-width=".9" stroke-linejoin="round"/></g>`;
    s += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(zit * 3.4 + (n >= 0 ? -10 * Math.exp(-n / 5) * Math.cos(n * .5) : 0))}) scale(${(k * (1 + .1 * HOP)).toFixed(3)} ${(k * (1 - .16 * HOP - .05 * sag)).toFixed(3)}) translate(0 -28)">${leib}${waehl}${auge(-5.4)}${auge(5.4)}${hoerer}</g>`;
    if (kl) for (const q of [0, 4]) { const m = (f + q) % 8; s += schlag(m, x, y - 30 * k, (20 - 2 * q) * k * (.7 + .3 * kl), 7, Math.PI * 1.08, Math.PI * 1.92, 7 * k * kl, 6); }
    // Hauswand mit offenem Fenster, davor bleibt alles draußen
    const w = RAUM.fest(S, "wand", q => {
      const R = (a, b, c, d) => q.flaeche([[a, c, 0], [b, c, 0], [b, d, 0], [a, d, 0]], { kanten: [false, false, false, false], w: 5 });
      q.quader([-190, 230], [-10, 0], [-120, 0]); R(-140, -FX, 0, 140); R(FX, 170, 0, 140); R(-FX, FX, 0, FU); R(-FX, FX, FO, 140);
      for (const l of [[[-140, 0, 0], [-140, 140, 0]], [[170, 0, 0], [170, 140, 0]]]) q.linie(l, 5);
      q.quader([-152, 182], [136, 146], [-12, 4], { ohne: "" }); q.flaeche([[-150, 146, -4], [180, 146, -4], [130, 214, -4], [-100, 214, -4]], { deko: [0, 1, 2].map(i => ({ p: [[-150 + 12.5 * (i + 1), 146 + 17 * (i + 1), -4], [180 - 12.5 * (i + 1), 146 + 17 * (i + 1), -4]], w: 2.4 })) }); q.quader([84, 104], [196, 236], [-10, 6]);
      q.quader([88, 142], [0, 104], [-2, 0], { deko: { v: [RAUM.feld(9, 12, 36, 34, "none", 3), RAUM.feld(9, 56, 36, 38, "none", 3)] } }); q.quader([82, 148], [0, 7], [-18, 0]); q.quader([132, 135], [50, 53], [-6, -2], { fuell: INK });
      for (const [a, b, c, d] of [[-FX - 5, FX + 5, FU - 5, FU], [-FX - 5, FX + 5, FO, FO + 5], [-FX - 5, -FX, FU, FO], [FX, FX + 5, FU, FO]]) q.quader([a, b], [c, d], [c < FU ? -8 : -3, 3], { ohne: "" });
    });
    s += w.malen(K);
    // Fensterflügel nach außen offen
    const fl = new RAUM.Welt(); for (const d of [-1, 1]) { const a = (106 + 2 * Math.sin(f * .05 + d)) * RAD, Q = (u, h) => [d * (FX - u * Math.cos(a)), h, -3 - u * Math.sin(a)]; for (const [u0, u1, h0, h1] of [[0, 42, FU + 1, FU + 6], [0, 42, FO - 6, FO - 1], [0, 5, FU + 6, FO - 6], [37, 42, FU + 6, FO - 6], [5, 37, 67, 70]]) fl.flaeche([Q(u0, h0), Q(u1, h0), Q(u1, h1), Q(u0, h1)], { w: 4 }); } s += fl.malen(K);
    if (kl && f < 60) { const [u, v, m] = K.p([0, FO - 4, -20]); s += schlag(f % 8, u, v, 30 * m, 9, Math.PI * 1.08, Math.PI * 1.92, 20 * m, 7); }
    return s;
  });
})();

/* ---- 1195 Plakat, Lied und Brezel --------------------------------------------- */
const p119brezel = (() => {
  const id = "p119br", B = 884, G = 5.6, FX = 172, MX = 640, MB = 540, MO = 424, MU = 812, A1 = 112, A2 = 146, A3 = 186, HICK = 238;
  /* Die Schlinge: ein Weg, aus dem alles gemacht wird. Maße etwa ±100 */
  const WEG = [[-46, 72], [-27, 42], [0, 10], [28, -26], [60, -64], [97, -44], [100, 8], [68, 58], [0, 80], [-68, 58], [-100, 8], [-97, -44], [-60, -64], [-28, -26], [0, 10], [27, 42], [46, 72]];
  const PKT = (() => { const l = [], q = i => WEG[klemme(i, 0, WEG.length - 1)]; for (let i = 0; i < WEG.length - 1; i++) for (let j = 0; j < 10; j++) { const t = j / 10, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; l.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } l.push(WEG[WEG.length - 1]); return l; })();
  const teil = (a, b, m = 1) => { const n = PKT.length - 1, l = PKT.slice(Math.round(a * n), Math.round(b * n) + 1); return l.length < 2 ? "" : "M" + ecken(l.map(p => [p[0] * m, p[1] * m])).replace(/ /g, "L"); };
  const doppel = (d, a, b, farbe = WEISS) => strich(d, a) + strich(d, b, farbe);
  /* Brezel: Strang für Strang, damit sich die Arme kreuzen; dazu Salz und der Schnitt im Bauch */
  const teig = m => { const T = [[.2, .8], [.78, 1], [0, .22]]; let s = ""; for (const [a, b] of T) s += doppel(teil(a, b, m), 40 * m, 40 * m - 11); s += doppel(teil(.38, .62, m), 50 * m, 50 * m - 11) + strich(`M${-40 * m},${72 * m}Q0,${92 * m} ${40 * m},${72 * m}`, 4.5); return s + [[.27, 4], [.31, -6], [.35, 3], [.65, -4], [.7, 5], [.74, -3], [.1, 4], [.9, -4], [.42, -9], [.58, -10], [.5, -13]].map(([t, v], i) => { const p = PKT[Math.round(t * (PKT.length - 1))]; return `<rect x="${r1(p[0] * m - 4)}" y="${r1((p[1] + v) * m - 4)}" width="8" height="8" fill="${INK}" transform="rotate(${i * 33} ${r1(p[0] * m)} ${r1((p[1] + v) * m)})"/>`; }).join(""); };
  /* Lied: Band mit Notenlinien, das dieselbe Schlinge läuft */
  const lied = (u, m, f) => { let s = ""; const n = PKT.length - 1, bis = Math.round(u * n), stk = [[.2, .8], [.76, 1], [0, .24]]; const seit = v => PKT.map((p, i) => { const a = PKT[Math.max(i - 1, 0)], b = PKT[Math.min(i + 1, n)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] * m - (b[1] - a[1]) / l * v, p[1] * m + (b[0] - a[0]) / l * v]; });
    const L = [-16, -5.3, 5.3, 16].map(seit); for (const [a, b] of stk) { const i0 = Math.round(a * n), i1 = Math.min(Math.round(b * n), bis); if (i1 - i0 < 2) continue; s += strich("M" + ecken(PKT.slice(i0, i1 + 1).map(p => [p[0] * m, p[1] * m])).replace(/ /g, "L"), 40, PAPIER); for (const l of L) s += strich("M" + ecken(l.slice(i0, i1 + 1)).replace(/ /g, "L"), 3.4); }
    for (const [t, v] of [[.06, 5], [.28, -5], [.36, 6], [.44, -6], [.5, 0], [.56, 6], [.64, -5], [.72, 5], [.94, -5]]) { if (t > u - .02) continue; const p = PKT[Math.round(t * n)], h = 3 * Math.sin(f * .16 + t * 20); s += DING.note ? note(p[0] * m, p[1] * m + v + h, t > .3 && t < .7) : ""; } return s; };
  const note = (x, y, fahne) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="12" ry="9" fill="${INK}" transform="rotate(-20 ${r1(x)} ${r1(y)})"/>` + strich(`M${r1(x + 10)},${r1(y - 3)}v-44${fahne ? "q16,8 13,24" : ""}`, 5);
  return {
    n: 270,
    baue(svg) { [this.g] = lagen(svg, id, 1, `<clipPath id="${id}k"><path d="M-200,0H512V1080H-200Z"/></clipPath>`); this.teig = teig(1); this.klein = teig(.9); },
    zeige(f) {
      const z = bahn(f, 1.6, [66, 34, 1.03]), cx = bahn(f, 420, [66, 34, 935]), cy = bahn(f, 520, [66, 34, 545]);
      const hick = f - HICK, schluck = f - 72, arbeitet = weg(f, 84, 8) - weg(f, A3 + 8, 12), raus = [A1, A2, A3].reduce((a, t) => a + (f >= t - 7 && f < t ? .055 * Math.sin((f - t + 7) / 7 * Math.PI) : f >= t ? -.05 * Math.exp(-(f - t) / 4) * Math.cos((f - t) * .8) : 0), 0) + (hick >= -6 && hick < 0 ? .05 * Math.sin((hick + 6) / 6 * Math.PI) : hick >= 0 ? -.07 * Math.exp(-hick / 4) * Math.cos(hick * .8) : 0) + .012 * arbeitet * Math.sin(f * 1.7);
      let s = steg(70, 1800, B - 46, B + 26, 46, 22);
      // Plakat schiebt sich hinter der Maschine hervor
      const up = weg(f, A1, 22), PW = 262, PH = 330, px = mische(MX + MB - PW - 16, MX + MB + 26, up); if (f >= A1) { const sch = feder(f - A1 - 22, 3, .5, 9); s += strich(`M${MX + MB - 10},470H${MX + MB + 320}`, 9) + bei(px, 470, kiste(0, 0, PW, PH, WEISS, 5) + kiste(16, 16, PW - 32, 216, INK, 0) + bei(PW / 2, 122, doppel(teil(.2, .8, .92), 0, 18) + strich(teil(.2, .8, .92), 24) + strich(teil(.2, .8, .92), 13, WEISS) + strich(teil(.76, 1, .92), 24) + strich(teil(.76, 1, .92), 13, WEISS) + strich(teil(0, .24, .92), 24) + strich(teil(0, .24, .92), 13, WEISS)) + strich(`M30,262H${PW - 30}M30,284H${PW - 62}M30,306H${PW - 96}`, 7) + kiste(24, -13, 20, 24, WEISS, 4) + kiste(PW - 44, -13, 20, 24, WEISS, 4), dreh(sch)); }
      // Tischchen mit Teller
      const TX = 1652, TY = 716; s += strich(`M${TX},${TY + 14}V${B}M${TX - 52},${B}H${TX + 52}`, 10) + kiste(TX - 126, TY, 252, 16, WEISS, 5) + form(`M${TX - 96},${TY - 16}H${TX + 96}L${TX + 66},${TY}H${TX - 66}Z`, WEISS, 5);
      // die Maschine
      const sx = 1 - raus * .7, sy = 1 + raus, mitteX = MX + MB / 2, M = p => [mitteX + (p[0] - mitteX) * sx, MU + (p[1] - MU) * sy];
      const beule = u => { const d = (schluck - 2) / 16; return d > 0 && d < 1 ? 26 * Math.exp(-(((u - d) / .16) ** 2)) : 0; }, auf_ = 1 + .12 * (weg(f, 40, 12) - weg(f, 70, 6)) + (hick >= 0 ? .2 * Math.exp(-hick / 4) : 0);
      const rohr = [...Array(15)].map((_, i) => { const u = i / 14, x = mische(512, MX + 8, u), h = (u < .45 ? mische(92 * auf_, 26, sanft(u / .45)) : 26) + beule(u); return [x, h]; }), yT = 452;
      let m = [[24, 70], [MB - 70, 46]].map(([x, w]) => kiste(MX + x, MU - 4, w, B - MU + 4 - 8, WEISS, 5)).join("");
      m += form(`M${ecken(rohr.map(([x, h]) => [x, yT - h])).replace(/ /g, "L")}L${ecken([...rohr].reverse().map(([x, h]) => [x, yT + h])).replace(/ /g, "L")}Z`, WEISS, 5) + `<ellipse cx="512" cy="${yT}" rx="${r1(20 * auf_)}" ry="${r1(92 * auf_)}" fill="${INK}" stroke="${INK}" stroke-width="5"/>`;
      // Rohr nach oben für das Lied, Klappe unten rechts für die Brezel
      let body = kiste(MX + 190, MO - 62, 62, 70, WEISS, 5) + kiste(MX + 176, MO - 78, 90, 20, WEISS, 5) + kiste(MX, MO, MB, MU - MO, INK, 5);
      body += kiste(MX + 116, MO + 52, 308, 226, WEISS, 0) + bei(MX + 270, MO + 254, (() => { const w = bahn(f, -62, [90, 12, -46], [A1 - 10, 8, -46], [A2 - 14, 12, 0], [A3 - 16, 12, 46]) + 5 * arbeitet * Math.sin(f * 1.3) * (1 - Math.min(1, [A1, A2, A3].reduce((a, t) => a + (Math.abs(f - t) < 9 ? 1 : 0), 0))), ico = (g, sv) => bei(158 * Math.sin(g * Math.PI / 180), -158 * Math.cos(g * Math.PI / 180), sv); return ico(-46, kiste(-20, -26, 40, 52, WEISS, 5) + kiste(-11, -17, 22, 22, INK, 0)) + ico(0, note(-6, 16, true)) + ico(46, strich(teil(0, 1, .3), 8)) + `<g transform="rotate(${r1(w)})"><path d="M-11,0L0,-116L11,0Z" fill="${GRUEN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>` + ring(0, 0, 13, INK, 0); })());
      body += kiste(MX + MB - 10, MO + 296, 26, 66, WEISS, 5) + strich(`M${MX + 28},${MO + 330}H${MX + 400}M${MX + 28},${MO + 350}H${MX + 400}`, 4, WEISS);
      const kl = weg(f, A3 - 5, 5) - weg(f, A3 + 12, 8);
      s += m + `<g transform="translate(${r1(mitteX)} ${MU}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${r1(-mitteX)} ${-MU})">${body}</g>`;
      // Lied steigt aus dem Rohr
      const ul = lin(f, A2, 26); if (f >= A2) { const mm = 1.3 * weg(f, A2 - 4, 22), wip = 4 * Math.sin(f * .12); s += bei(MX + 221 + 6, mische(MO - 80, 196, weg(f, A2, 26)) + wip, lied(ul, mm, f), dreh(3 * Math.sin(f * .09))); }
      // Brezel fliegt aus der Klappe auf den Teller
      if (f >= A3) { const t = klemme((f - A3) / 18), X = mische(MX + MB + 20, TX, t), Y = mische(MO + 326, TY - 100, t) - 4 * 150 * t * (1 - t), wip = f > A3 + 18 ? feder(f - A3 - 18, 9, .6, 8) : 0; s += bei(X, Y + 4, `<g transform="rotate(${r1(-360 + 360 * t + wip)} 0 ${t >= 1 ? 88 : 0}) scale(${(.35 + .65 * Math.min(1, t * 1.6)).toFixed(3)})">${this.teig}</g>`); s += staub(f - A3 - 18, TX, TY - 10, .5, 6, 14); }
      // die Stimme: aus dem Mund, zur Schlinge, in den Trichter
      const P = { wer: "zwei-knoten", x: FX, y: B, g: G, blick: 72, lid: MENSCH.lid(f, 2) };
      const mund = [FX + 74, B - 77.5 * G], v = lin(f, 12, 34), hin = weg(f, 46, 24), SX = 236 + FX - 60;
      if (f >= 12 && f < 72) { s += `<g clip-path="url(#${id}k)">`; const m1 = .92 * (1 - .8 * sanft((f - 58) / 12)), X = mische(mund[0] + 128, 524, hin * hin), Y = mische(mund[1] - 4, yT, hin); s += bei(X, Y, strich(teil(0, v, m1), 11), dreh(4 * Math.sin(f * .2)) + ` scale(${r1(100 * (1 - .5 * sanft((f - 62) / 9))) / 100} 1)`); if (v > .02 && f < 52) { const e = PKT[0]; s += strich(`M${r1(mund[0])},${r1(mund[1])}Q${r1(mund[0] + 14)},${r1(mund[1] + 40)} ${r1(X + e[0] * m1)},${r1(Y + e[1] * m1)}`, 11); } s += "</g>"; }
      if (hick >= 0) { const t = Math.min(1, hick / 18); s += bei(mische(500, 400, sanft(t)), yT - 60 * sanft(t) - 40 * sanft((hick - 6) / 26) , strich(teil(0, 1, .1 + .22 * Math.min(1, hick / 8)), 7), dreh(10 * Math.sin(f * .2))); }
      const spricht = f >= 12 && f < 48, mi = miene(f, [[0, "froh"], [10, "ruhig"], [50, "ruhig"], [74, "staunt"], [100, "ruhig"], [A1, "froh"], [A2 - 6, "ruhig", { seh: [.7, -.7] }], [A2 + 4, "froh"], [A3 - 6, "ruhig"], [A3 + 18, "froh"], [HICK - 2, "staunt"], [HICK + 14, "ruhig"]]);
      if (spricht) { mi.mund = f % 8 < 4 ? "lachen" : "staunen"; mi.augen = "punkt"; }
      const klatsch = weg(f, A3 + 20, 8) - weg(f, HICK - 8, 6), zeig = spricht || f < 60 ? weg(f, 8, 10) - weg(f, 52, 10) : 0, k = Math.sin(f * 1.2) * 6;
      P.lehne = 7 * (weg(f, 8, 10) - weg(f, 52, 14)) - 8 * (hick >= 0 ? Math.exp(-hick / 8) * (1 - Math.exp(-hick / 2)) : 0);
      const ho = { zu: [FX + 88, B - 60 * G], hand: "offen" }; P.arme = klatsch > 0 ? [greif([FX + 74, B - 47 * G + k], klatsch, { hand: "offen", lage: "vorn" }), greif([FX + 78, B - 49 * G - k], klatsch, { hand: "offen", lage: "vorn" })] : [greif([FX + 60, B - 63 * G], zeig, { hand: "offen", lage: "vorn" }), {}];
      s += stelle({ ...P, ...mi }).svg;
      setze(this.g, kameraP(z, cx, cy, s));
    }
  };
  function kameraP(z, cx, cy, s) { return `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${s}</g>`; }
})();

/* ---- 1196 Projektion auf den Schirm -------------------------------------------- */
const p119projektor = (() => {
  const id = "p119pr", AN = 12, Z1 = 60, Z2 = 122, ZU = 190, AUFB = ZU + 7, B = 884, G = 6.1, FX = 2110;
  /* Das Bild als Linien in Maßen von 0 bis 1, y nach oben; f: Füllung */
  const fein = (p, zu = false, n = 6) => { const l = [], q = zu ? [...p, p[0]] : p; for (let i = 1; i < q.length; i++) for (let j = 0; j < n; j++) l.push([mische(q[i - 1][0], q[i][0], j / n), mische(q[i - 1][1], q[i][1], j / n)]); l.push(q[q.length - 1]); return l; }, kreis = (x, y, a, b) => [...Array(25)].map((_, i) => [x + a * Math.cos(i * PI2 / 24), y + b * Math.sin(i * PI2 / 24)]);
  const BILD = [
    { p: fein([[.02, .155], [.02, .25], [.05, .3], [.08, .25], [.08, .155]]), f: WEISS, w: 5 }, { p: fein([[.9, .16], [.98, .155], [.94, .33]], true), f: INK, w: 4 }, { p: fein([[.27, .155], [.27, .23], [.3, .27], [.33, .23], [.33, .16]]), f: WEISS, w: 5 }, { p: fein([[.655, .16], [.655, .24], [.7, .24], [.7, .155]]), f: WEISS, w: 5 },
    { p: fein([[0, .15], [.1, .165], [.22, .15], [.36, .16], [.62, .16], [.76, .15], [.9, .165], [1, .15]], false, 8), w: 6 },
    { p: fein([[.165, .155], [.165, .3], [.205, .3], [.205, .155]], false), f: WEISS, w: 5 }, { p: kreis(.185, .4, .075, .125), f: WEISS, w: 5 }, { p: fein([[.17, .36], [.185, .4], [.2, .37]], false), w: 4 },
    { p: fein([[.79, .155], [.79, .22], [.82, .22], [.82, .155]], false), f: WEISS, w: 5 }, { p: fein([[.725, .22], [.885, .22], [.805, .4]], true), f: INK, w: 5 }, { p: fein([[.745, .34], [.865, .34], [.805, .54]], true), f: INK, w: 5 },
    { p: fein([[.39, .16], [.39, .42], [.61, .42], [.61, .16]], true), f: WEISS, w: 6 }, { p: fein([[.355, .42], [.645, .42], [.5, .64]], true), f: INK, w: 6 },
    { p: fein([[.42, .16], [.42, .33], [.485, .33], [.485, .16]], false), f: INK, w: 4 }, { p: fein([[.52, .25], [.52, .34], [.58, .34], [.58, .25]], true), f: WEISS, w: 5 },
    { p: fein([[.5, .64], [.5, .86]], false), w: 6 }, { p: fein([[.5, .86], [.5, .75], [.585, .75], [.555, .805], [.585, .86]], true), f: GRUEN, w: 5 }];
  const RAND = [...fein([[0, 0], [1, 0], [1, 1], [0, 1]], true, 10)];
  /* Wohin das Bild fällt: Wand, Zelt, Schirm, Bauch */
  const WAND = [[286, 742], [876, 712], [876, 300], [286, 262]], wand = ([x, y]) => { const u = .05 + .9 * x, v = .05 + .92 * y, a = punkt(WAND[0], WAND[1], u), b = punkt(WAND[3], WAND[2], u); return punkt(a, b, v); };
  const ZX = 1330, ZH = 560, ZB = 760, zelt = ([x, y]) => [ZX + (x - .5) * (ZB - 40) * (1 - 1.02 * y), B - 50 - y * (ZH - 40)];
  const schirmOrt = f => [FX, B - 62 * G + 25 * G * (weg(f, 146, 10) - weg(f, 176, 10)) + 5 * Math.sin(f * .08)], SR = 250;
  const schirm = f => { const [cx, cy] = schirmOrt(f); return ([x, y]) => { const a = (x - .5) * PI2, r = SR * (.2 + .78 * y); return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; }; };
  const bauch = f => ([x, y]) => { const q = .92 + .08 * Math.cos((y - .4) * 3), a = 1.5 * Math.sin(f * .12) * weg(f, ZU + 30, 10); return [FX + (x - .5) * 27 * G * q, B - (24 + 33 * y) * G + a * y]; };
  const huelle = l => { const p = [...l].sort((a, b) => a[0] - b[0] || a[1] - b[1]), k = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = q => { const r = []; for (const e of q) { while (r.length > 1 && k(r[r.length - 2], r[r.length - 1], e) <= 0) r.pop(); r.push(e); } r.pop(); return r; }; return [...h(p), ...h([...p].reverse())]; };
  return {
    n: 270,
    baue(svg) { [this.g, this.v] = lagen(svg, id, 2); },
    zeige(f) {
      const u1 = weg(f, Z1, 17), u2 = weg(f, Z2, 17), u3 = weg(f, AUFB, 9), cx = bahn(f, 600, [Z1 - 3, 26, ZX - 10], [Z2 - 3, 28, FX - 40], [ZU + 6, 24, FX - 20]), z = bahn(f, 1.12, [Z1 - 3, 26, 1.04], [Z2 - 3, 28, 1.1], [ZU + 8, 26, 1.24]), cy = bahn(f, 566, [ZU + 8, 26, 610]);
      const S = schirm(f), D = bauch(f), M = p => { let q = wand(p); if (u1 > 0) q = punkt(q, zelt(p), u1); if (u2 > 0) q = punkt(q, S(p), u2); if (u3 > 0) q = punkt(q, D(p), u3); return q; };
      const auf = q => [960 + (q[0] - cx) * z, 540 + (q[1] - cy) * z], von = q => [cx + (q[0] - 960) / z, cy + (q[1] - 540) / z];
      // Projektor im Vordergrund: Er steht fest im Bild und dreht den Kopf zum Ziel
      const rand = RAND.map(M), mitte = M([.5, .45]), mb = auf(mitte), PX = 960, PY = 946, w = Math.atan2(mb[0] - PX, PY - mb[1]) + (f < AN ? 0 : feder(f - Z1 - 17, .04, .6, 6) + feder(f - Z2 - 17, .04, .6, 6)), L = [PX + 122 * Math.sin(w), PY - 122 * Math.cos(w)], an = f >= AN && !(f >= AN + 3 && f < AN + 5);
      let s = steg(110, 2620, B - 60, B + 26, 60, 24);
      if (an) { const h = huelle([...rand, von(L)]); s += `<polygon points="${ecken(h)}" fill="url(#${id})"/>`; }
      // Wand
      s += eck([[WAND[1][0], WAND[1][1]], [WAND[1][0] + 40, 700], [WAND[2][0] + 40, 316], WAND[2]], WEISS, 5) + strich(`M330,745V${B - 40}M820,716V${B - 40}`, 16) + eck(WAND, WEISS, 6);
      // Zelt
      s += strich(`M${ZX - ZB / 2 - 74},${B - 12}L${ZX},${B - 40 - ZH}L${ZX + ZB / 2 + 74},${B - 12}`, 3.5) + strich(`M${ZX - ZB / 2 - 82},${B - 24}l10,22M${ZX + ZB / 2 + 82},${B - 24}l-10,22`, 7) + strich(`M${ZX - 24},${B - 74 - ZH}L${ZX + 12},${B - 20 - ZH}M${ZX + 24},${B - 74 - ZH}L${ZX - 12},${B - 20 - ZH}`, 9) + eck([[ZX - ZB / 2, B - 30], [ZX, B - 40 - ZH], [ZX + ZB / 2, B - 30]], WEISS, 6);
      // Figur mit Schirm
      const zu = weg(f, ZU, 9), sinkt = weg(f, ZU + 5, 16), P = spiel(f, { wer: "runde-brille", x: FX + 420, y: B, g: G, blick: 270, arme: [{}, {}], saat: 5 }, [[78, "geh", FX, { dauer: 46 }], [126, 10, { blick: 0 }]]), dx = P.x - FX, geht = f < 126;
      const guckt = weg(f, 150, 8) - weg(f, 176, 8), m = miene(f, [[0, "ruhig"], [150, "staunt", { seh: [-.5, .2] }], [178, "ruhig"], [ZU + 14, "ruhig", { seh: [0, .9] }], [ZU + 22, "staunt", { seh: [0, .9] }], [ZU + 40, "froh"], [ZU + 58, "ruhig"]]);
      const [sx, sy] = schirmOrt(f), griff0 = [P.x + (geht ? -8 : 4) * 1, sy + 14], griff1 = [P.x + 21.5 * G, B - 31 * G], gr = punkt(griff0, griff1, sinkt), nick = 8 * (weg(f, ZU + 16, 8) - weg(f, ZU + 40, 8));
      P.arme = geht ? [{ zu: [P.x - 14 * G, B - 50 * G], hand: "faust" }, { zu: [P.x - 14 * G, B - 47 * G], hand: "faust" }] : [f < ZU + 2 ? { zu: [gr[0] - 4, gr[1] + 12], hand: "faust", lage: "vorn" } : { von: { zu: [griff0[0] - 4, griff0[1] + 12] }, nach: { von: {}, nach: { winkel: [38, 60], hand: "offen" }, t: weg(f, ZU + 40, 10) - weg(f, ZU + 58, 10) }, t: weg(f, ZU + 2, 12), hand: "offen", lage: "vorn" }, { zu: gr, hand: "faust", lage: "vorn" }];
      if (f >= ZU + 14) P.arme[0] = { von: {}, nach: { winkel: [38, 60], hand: "offen" }, t: weg(f, ZU + 38, 10) - weg(f, ZU + 58, 10), hand: "offen" };
      const figur = stelle({ ...P, ...m, kopf: { neig: nick }, strich: 5.5 }).svg;
      const dach = (() => { const k = 1 - .86 * zu, cxs = sx + dx, R = SR; let d = "", rip = ""; for (let i = 0; i < 8; i++) { const a = (i + .5) * PI2 / 8, b = (i + 1.5) * PI2 / 8, c = (a + b) / 2, A = [R * Math.sin(a), -R * Math.cos(a)], C = [R * Math.sin(b), -R * Math.cos(b)], q = [.9 * R * Math.sin(c), -.9 * R * Math.cos(c)]; d += (i ? "" : `M${ecken([A])}`) + `Q${ecken([q])} ${ecken([C])}`; rip += `M0,0L${ecken([A])}`; }
        if (zu >= 1) return ""; return `<g transform="translate(${r1(cxs)} ${r1(sy)}) scale(${k.toFixed(3)} ${(1 - .25 * zu).toFixed(3)})">${form(d + "Z", WEISS, 6)}${strich(rip, 3)}</g>`; })();
      const stock = zu > .4 ? (() => { const t = sinkt, wi = mische(0, 176, t); return bei(gr[0], gr[1], strich("M0,-6V40q0,18 -16,18t-16,-16", 8) + form("M0,-248L-17,-24Q0,-10 17,-24Z", WEISS, 5) + strich("M0,-248V-20M0,-248V-268", 4), dreh(wi)); })() : "";
      s += (stock && sinkt > .5 ? figur + stock : figur + (zu < 1 ? dach : "") + stock);
      // das Bild
      const bild = an ? BILD.map(e => `<path d="${zieh(e.p.map(M))}" fill="${e.f || "none"}" stroke="${INK}" stroke-width="${r1(e.w * mische(1, .8, u3))}" stroke-linejoin="round" stroke-linecap="round"/>`).join("") + (ring(M([.5, 0])[0], 0, 0, INK, 0) && "") : "";
      s += bild; if (u2 >= 1 && zu <= 0) s += ring(sx + dx, sy, 9, INK, 0);
      setze(this.g, `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${s}</g>`);
      const q = w * 180 / Math.PI, ruck = f >= AN && f < AN + 5 ? 4 : 0;
      setze(this.v, strich(`M${PX - 20},1000L${PX - 96},1110M${PX + 20},1000L${PX + 96},1110M${PX},1000V1110`, 22) + strich(`M${PX - 20},1000L${PX - 96},1110M${PX + 20},1000L${PX + 96},1110M${PX},1000V1110`, 11, WEISS) + bei(PX, PY + ruck, `<rect x="-40" y="-118" width="80" height="60" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><rect x="-50" y="-128" width="100" height="24" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><rect x="-112" y="-62" width="224" height="132" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + [0, 1, 2, 3].map(i => strich(`M${-84},${-26 + i * 20}h84`, 5, WEISS)).join("") + ring(62, 4, 22, WEISS, 0) + strich("M62,4V-10", 6), dreh(q)));
    }
  };
})();

/* ---- 1197 Zimmer in der Kiste -------------------------------------------------- */
const p119zimmer = (() => {
  const id = "p119zi", B = 884, G = 5.3, FX = 1330, WX0 = 330, WX1 = 1216, WY0 = 150, WY1 = B - 58, VX = 640, VY = 268, VB = 330, VH = 262, KX = 1500, KB = 268, KH = 176, KY = B + 4;
  const AB = [36, 53, 70, 87, 104], ROLL = [124, 24], RAB = 152, ZUK = 176, GEH = 190, ZIEL = 1118;
  const schulter = [FX, B - 57 * G], hand = w => [schulter[0] + 31 * G * Math.sin(w * Math.PI / 180), schulter[1] - 31 * G * Math.cos(w * Math.PI / 180)];
  /* Die Aussicht: bleibt, wo sie ist */
  const sicht = f => { const wo = x => ganz(x + f * .55, VB + 150) - 75; return `<g clip-path="url(#${id}s)"><rect width="${VB}" height="${VH}" fill="url(#${id})"/>` + ring(252, 62, 27, WEISS, 5) + strich([...Array(8)].map((_, i) => { const a = i * Math.PI / 4 + f * .008; return `M${r1(252 + 38 * Math.cos(a))},${r1(62 + 38 * Math.sin(a))}L${r1(252 + 50 * Math.cos(a))},${r1(62 + 50 * Math.sin(a))}`; }).join(""), 4.5) + NATUR.wolke(wo(60), 74, 92, { form: 0, strich: 4.5 }) + NATUR.wolke(wo(270), 122, 70, { form: 2, strich: 4.5 }) + form("M-10,176C50,120 96,122 150,166C200,128 262,120 344,172V280H-10Z", WEISS, 5) + form("M-10,226C70,180 170,186 344,222V280H-10Z", WEISS, 5) + strich("M206,196C190,214 240,226 214,270M226,199C214,214 266,228 246,270", 4) + `<g transform="translate(88 206) rotate(${r1(2.4 * Math.sin(f * .07))})">${strich("M0,8V-24", 7)}${ring(0, -40, 21, GRUEN, 5)}</g>` + "</g>" + `<rect width="${VB}" height="${VH}" fill="none" stroke="${INK}" stroke-width="5"/>`; };
  const RAHMEN = `<path d="M-20,-20H${VB + 20}V${VH + 20}H-20ZM0,0V${VH}H${VB}V0Z" fill="${WEISS}" fill-rule="evenodd" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + kiste(VB / 2 - 7, 0, 14, VH, WEISS, 5) + kiste(-34, VH + 14, VB + 68, 20, WEISS, 5);
  /* Dinge, Ursprung in der Mitte */
  const sessel = kiste(-92, -92, 184, 130, WEISS, 5) + kiste(-122, -34, 40, 108, WEISS, 5) + kiste(82, -34, 40, 108, WEISS, 5) + kiste(-82, 2, 164, 40, INK, 5) + kiste(-82, 42, 164, 32, WEISS, 5) + strich("M-106,76V94M106,76V94", 9);
  const lampe = strich("M0,-70V148M-42,148H42", 9) + eck([[-32, -150], [32, -150], [58, -66], [-58, -66]], INK, 5), bild = kiste(-52, -66, 104, 132, WEISS, 6) + kiste(-36, -50, 72, 100, WEISS, 4) + strich("M-22,30L0,-30L22,30Z", 5) + ring(0, 6, 9, INK, 0);
  const regal = kiste(-74, -100, 148, 200, WEISS, 5) + strich("M-74,-34H74M-74,34H74", 5) + [[-62, -92, 16], [-44, -86, 14], [-28, -92, 20], [20, -88, 14], [36, -92, 18], [-60, -26, 20], [-38, -20, 14], [10, -26, 16], [28, -22, 22], [-20, 42, 18], [0, 46, 14], [40, 42, 16]].map(([x, y, b], i) => kiste(x, y, b, (y < -40 ? -36 : y < 30 ? 32 : 98) - y, i % 4 === 1 ? INK : WEISS, 4)).join("");
  const DINGE = [[sessel, [500, WY1 - 60]], [lampe, [398, WY1 - 118]], [bild, [500, 330]], [regal, [1094, WY1 - 70]], [bei(-VB / 2, -VH / 2, RAHMEN), [VX + VB / 2, VY + VH / 2]]];
  const GROSS = [.56, .56, .8, .56, .5];
  /* Die Arme gehen stetig hin und her: heran bei t + 10, abgelegt bei t + 19 */
  const WURF = [...AB, RAB - 4], KEY = WURF.flatMap(t => [[t + 10, -78], [t + 19, 62]]), armW = f => { if (f <= KEY[0][0]) return -78; for (let i = 1; i < KEY.length; i++) if (f < KEY[i][0]) return mische(KEY[i - 1][1], KEY[i][1], sanft((f - KEY[i - 1][0]) / (KEY[i][0] - KEY[i - 1][0]))); return 62; }, armU = f => weg(f, AB[0] - 1, 11) - weg(f, AB[4] + 19, 9) + weg(f, RAB - 5, 11) - weg(f, RAB + 15, 8);
  return {
    n: 270,
    baue(svg) { [this.g] = lagen(svg, id, 1, `<clipPath id="${id}s"><rect width="${VB}" height="${VH}"/></clipPath>`); },
    zeige(f) {
      const z = bahn(f, 2.35, [12, 26, 1.02], [GEH + 4, 34, 1.42]), cx = bahn(f, VX + VB / 2, [12, 26, 975], [GEH + 4, 34, 935]), cy = bahn(f, VY + VH / 2, [12, 26, 548], [GEH + 4, 34, 560]);
      let s = steg(250, 1850, B - 58, B + 26, 60, 24);
      // Wand, zuletzt als Rolle
      const ur = fahrt(f, ROLL[0], ROLL[1]), rx = mische(WX0, WX1 - 30, ur), rb = 16 + 44 * Math.sqrt(ur), leer = f >= AB[4] + 4;
      if (ur < 1) { const x0 = Math.max(WX0, rx); s += kiste(x0, WY0, WX1 - x0, WY1 - WY0, WEISS, 6); let d = ""; for (let x = WX0 + 44; x < WX1 - 10; x += 44) if (x > x0 + 6) d += `M${x},${WY0 + 6}V${WY1 - 26}`; s += strich(d, 1.8) + strich(`M${r1(x0)},${WY1 - 26}H${WX1}`, 4); }
      s += bei(VX, VY, sicht(f));
      // Kiste hinten
      const wackel = [...AB, RAB - 4].reduce((a, t) => a + feder(f - t - 25, 1.8, .9, 5), 0), zu = weg(f, ZUK, 12);
      const kh = bei(KX + KB / 2, KY, `<g transform="rotate(${r1(wackel)})">` + eck([[-KB / 2, -KH], [KB / 2, -KH], [KB / 2 + 30, -KH - 40], [-KB / 2 + 30, -KH - 40]], INK, 5) + "</g>");
      const klappe = (d, u) => { const w = mische(d > 0 ? 28 : 152, d > 0 ? 180 : 0, u) * Math.PI / 180, lx = KB / 2 + 2, x = d * KB / 2; return [[x, -KH], [x + 30, -KH - 40], [x + 30 + lx * .98 * Math.cos(w) * (u < .02 ? .5 : mische(.5, 1, u)), -KH - 40 - 70 * Math.sin(w) + (1 - u) * 60], [x + lx * .98 * Math.cos(w) * mische(.5, 1, u), -KH - 70 * Math.sin(w) + (1 - u) * 60]]; };
      const kv = bei(KX + KB / 2, KY, `<g transform="rotate(${r1(wackel)})">` + kiste(-KB / 2, -KH, KB, KH, WEISS, 6) + eck([[KB / 2, 0], [KB / 2 + 30, -40], [KB / 2 + 30, -KH - 40], [KB / 2, -KH]], WEISS, 5) + strich("M-34,-92L0,-126L34,-92M0,-126V-52M-44,-38H44", 7) + (zu < .5 ? eck(klappe(-1, zu), WEISS, 5) + eck(klappe(1, zu), WEISS, 5) : eck(klappe(-1, zu), WEISS, 5) + eck(klappe(1, zu), WEISS, 5)) + "</g>");
      // Wurf: heran, über den Kopf, hinein
      const wurf = (ab, wo, svg, m, lang = 10) => { const t = f - ab; if (t < 0) return [0, bei(wo[0], wo[1], svg), null]; if (t >= lang + 15) return [2, "", null]; let p, k, w = 0, a = null; const H0 = hand(-78);
        if (t < lang) { const u = t / lang; p = punkt(wo, H0, u * u * (1.6 - .6 * u)); p[1] -= 130 * u * (1 - u); k = mische(1, m, u); w = -14 * Math.sin(u * Math.PI); a = -78; } else if (t < lang + 9) { const u = sanft((t - lang) / 9); a = mische(-78, 62, u); p = hand(a); k = mische(m, m * .72, u); w = 40 * u; } else { const u = (t - lang - 9) / 6; p = punkt(hand(62), [KX + KB / 2 + 6, KY - KH + 60], u); p[1] -= 90 * u * (1 - u); k = mische(m * .72, m * .4, u); w = 40 + 60 * u; }
        return [t < lang + 9 ? 1 : 3, bei(p[0], p[1], svg, dreh(w) + ` scale(${k.toFixed(3)})`), a]; };
      let vor_ = "", arm = null, hin = ""; DINGE.forEach(([svg, wo], i) => { const [st, g, a] = wurf(AB[i], wo, svg, GROSS[i]); if (st === 0) s += g; else if (st === 1) { vor_ += g; if (a !== null && (f - AB[i] >= 4)) arm = a; } else hin += g; });
      // Teppich rollt sich ein und fliegt mit dem Regal
      if (f < AB[3]) { const u = weg(f, AB[2] + 2, 14), xl = mische(420, 830, u); s += eck([[xl + 24, B - 40], [880, B - 40], [860, B + 4], [xl, B + 4]], WEISS, 5) + strich([0, 1, 2, 3, 4].map(i => 452 + i * 92).filter(x => x > xl + 6).map(x => `M${x + 22},${B - 38}L${x},${B + 2}`).join(""), 12) + (u > 0 ? kiste(xl - 14, B - 46, 26 + 10 * u, 54, WEISS, 5) : ""); } else { const [st, g, a] = wurf(AB[3], [860, B - 20], bei(70, 60, kiste(-20, -90, 40, 180, WEISS, 5) + strich("M-8,-90V90", 12)), .7); if (st === 1) { vor_ += g; if (a !== null) arm = a; } else hin += g; }
      if (ur > 0) { const rolle = kiste(-rb / 2, -(WY1 - WY0) / 2 - 8, rb, WY1 - WY0 + 16, WEISS, 6) + strich(`M${r1(-rb * .2)},${-(WY1 - WY0) / 2}V${(WY1 - WY0) / 2}M${r1(rb * .16)},${-(WY1 - WY0) / 2}V${(WY1 - WY0) / 2}`, 2.5); if (f < RAB - 4) s += bei(rx, (WY0 + WY1) / 2, rolle); else { const [st, g, a] = wurf(RAB - 4, [rx, (WY0 + WY1) / 2], rolle, .42); if (st === 1) { vor_ += g; if (a !== null) arm = a; } else hin += g; } }
      // Figur
      const da = GEH + 34, steht = f >= da, zieht = weg(f, 226, 8) - weg(f, 242, 7), ruck = zieht * 1.6 * Math.sin(f * 1.5), lehnt = weg(f, 244, 12);
      let P = { wer: "lang-gewellt", x: FX, y: B, g: G, blick: mische(bahn(f, 318, [126, 12, 300], [RAB + 14, 12, 422]), 312 + 94 * (armW(f) + 78) / 140, armU(f)) % 360, lid: MENSCH.lid(f, 4) };
      const m = miene(f, [[0, "ruhig"], [36, "froh"], [118, "ruhig"], [148, "staunt"], [RAB, "froh"], [168, "ruhig"], [GEH + 4, "ratlos"], [226, "muehe"], [240, "ratlos"], [250, "ruhig"]]);
      if (f < GEH) { const hh = hand(armW(f)), au = armU(f); P.arme = [-1, 1].map(d => greif([hh[0] + 12 * d, hh[1] + 14], au, { hand: "offen" })); const u = weg(f, ZUK - 2, 8) - weg(f, GEH - 6, 6); if (f >= ZUK - 2) P.arme = [greif([KX + 40, KY - KH - 26], u, { hand: "offen", lage: "vorn" }), greif([KX + 24, KY - KH - 14], u, { hand: "offen", lage: "vorn" })]; P.lehne = 15 * u + armU(f) * armW(f) / 14; }
      else { P = spiel(f, { ...P, blick: 62, lehne: 0, arme: [{}, {}] }, [[GEH, "geh", ZIEL, { dauer: 34 }]]); if (steht) { P.lehne = -9 * zieht + 3 * lehnt; const e = VX + VB + 2; P.arme = [greif([e - 2, VY + 172 + ruck], zieht, { hand: "faust", lage: "vorn" }), lehnt > 0 ? greif([e - 14, VY + VH - 6], lehnt, { hand: "offen", lage: "vorn" }) : greif([e - 2, VY + 214 + ruck], zieht, { hand: "faust", lage: "vorn" })]; } }
      s += kh + hin + kv; const fig = stelle({ ...P, ...m, strich: 5.5 }).svg; s += fig + vor_;
      if (zieht > .9) s += strich(`M${VX + VB + 26},${VY + 120}l22,-12M${VX + VB + 22},${VY + 96}l14,-22`, 5);
      setze(this.g, `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${s}</g>`);
    }
  };
})();

/* ---- 1198 Schrauben am Zoll ----------------------------------------------------- */
const p119zoll = (() => {
  const id = "p119zo", B = 880, G = 5.5, OX = 1000, HALT = 676, BUMM = 208, KN = 236;
  /* Wege: [ab, Bilder, wohin]; Schrauben: [Bild, x, y] am Möbel, rechts außen */
  const WEG = [[[93, 60, 1738]], [[98, 16, HALT], [136, 46, 1500]], [[100, 14, 200], [140, 16, HALT - 14], [170, 34, 1282]]], START = [HALT, 352, 96];
  const RAUS = [[[46, 116, -344], [59, 116, -286], [71, 116, -228], [82, 116, -170]], [[118, 124, -212], [124, 124, -196], [130, 124, -180]], [[160, 72, -204], [166, 72, -128]]];
  const ALLE = RAUS.flatMap((l, i) => l.map(q => ({ i, t: q[0], x: q[1], y: q[2] }))), GX = 1112, GY = B - 172;
  const wo = (i, f) => bahn(f, START[i], ...WEG[i]);
  const schraube = (fill, k = 1) => `<g transform="scale(${k})"><path d="M-30,0L-22,-6H0V6H-22Z" fill="${fill}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-20,-7l5,14M-12,-7l5,14" stroke="${INK}" stroke-width="3"/><rect x="0" y="-12" width="9" height="24" fill="${fill}" stroke="${INK}" stroke-width="3.5"/></g>`;
  return {
    n: 270,
    baue(svg) { [this.g] = lagen(svg, id); this.lage = [...Array(9)].map((_, i) => [(zufall(i * 5 + 1) - .5) * 40, -12 - Math.floor(i / 3) * 17, zufall(i * 3 + 2) * 150 - 75]); },
    zeige(f) {
      const z = bahn(f, 1.0, [20, 20, 1.95], [88, 24, 1.0], [214, 26, 1.36]), cx = bahn(f, 960, [20, 20, 830], [88, 24, 975], [214, 26, 1440]), cy = bahn(f, 560, [20, 20, 500], [88, 24, 560], [214, 26, 650]);
      const n = f - BUMM, stoss = n < 0 ? 0 : Math.exp(-n / 6), ruettel = n < 0 ? 0 : Math.exp(-n / 9) * Math.sin(n * 2.1);
      let s = steg(70, 1880, B - 62, B + 30, 50, 24) + `<path d="M1172,${B - 60}L1148,${B + 28}" fill="none" stroke="${INK}" stroke-width="9" stroke-dasharray="16 10"/>`;
      // Die Möbel: je mehr Schrauben fehlen, desto loser die Teile
      const los = i => RAUS[i].reduce((a, q) => a + weg(f, q[0], 5), 0) / RAUS[i].length, T = (dx, dy, w, svg, ox = 0, oy = 0) => `<g transform="translate(${r1(dx)} ${r1(dy)}) rotate(${r1(w)} ${ox} ${oy})">${svg}</g>`;
      const gang = i => { const x = wo(i, f), v = wo(i, f + 1) - wo(i, f - 1), an = Math.min(1, Math.abs(v) / 6), ph = x / 46; return { x, an, ph, hub: 7 * an * Math.abs(Math.sin(ph)) }; };
      const bein = (x, y, l, b, w, lose) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${kiste(-b / 2, -6, b, l + 6, WEISS, 5)}</g>`;
      const GES = [DING.mime(["ruhig", { bx: .8, by: .1 }], [[22, 6, ["angst", { bx: 1, by: .1 }]], [46, 3, ["kneift"]], [51, 4, ["angst", { bx: 1, by: .3 }]], [59, 3, ["kneift"]], [63, 4, ["angst", { bx: 1, by: .7 }]], [82, 3, ["staunt", { bx: 1, by: .9 }]], [94, 8, ["skeptisch", { bx: .8, by: 0 }]], [150, 8, ["angst", { bx: 0, by: 0 }]], [170, 8, ["skeptisch", { bx: -1, by: .1 }]], [BUMM, 2, ["kneift"]], [BUMM + 16, 6, ["angst", { bx: -.3, by: 0 }]], [KN + 2, 4, ["staunt", { bx: .3, by: 1 }]], [KN + 16, 6, ["angst", { bx: 0, by: 0 }]]], 2),
        DING.mime(["angst", { bx: 1, by: 0 }], [[118, 3, ["kneift"]], [134, 5, ["skeptisch", { bx: 1, by: 0 }]], [182, 8, ["angst", { bx: -.4, by: 0 }]], [BUMM, 2, ["kneift"]], [BUMM + 18, 6, ["angst", { bx: .2, by: 0 }]], [KN + 4, 4, ["angst", { bx: 1, by: .4 }]]], 5),
        DING.mime(["ruhig", { bx: 1, by: -.2 }], [[46, 6, ["angst", { bx: 1, by: -.2 }]], [160, 3, ["kneift"]], [170, 5, ["skeptisch", { bx: 1, by: 0 }]], [200, 6, ["skeptisch", { bx: -.6, by: 0 }]], [BUMM, 2, ["kneift"]], [BUMM + 20, 6, ["angst", { bx: 0, by: 0 }]], [KN + 5, 4, ["angst", { bx: 1, by: .2 }]]], 8)];
      const M = [
        (g, l, w, j) => { const q = w * 13, h = 64; return bein(-84, -h, h, 26, q + 3 * l, l) + bein(84, -h, h, 26, -q - 4 * l, l) + T(0, 0, .6 * j, kiste(-116, -440, 232, 378, WEISS, 6) + T(5 * l, 0, 2.6 * l + 2 * j, kiste(-96, -418, 192, 262, WEISS, 5) + DING.miene(0, -334, 1.06, GES[0](f), { raster: id, ab: 40, mund: 50, w: 5 }) + (f < KN ? ring(76, -276, 9, INK, 0) : ""), -96, -156) + T(-4 * l, 2 * l, -1.6 * l - 2 * j, kiste(-96, -146, 192, 66, INK, 5) + kiste(-20, -119, 40, 12, WEISS, 4), 96, -80)) + T(7 * l, -2 * l, -2.2 * l - 3 * j, kiste(-130, -470, 260, 32, WEISS, 6), 130, -440); },
        (g, l, w, j) => { const q = w * 15, h = 176; return bein(-84, -h - 8, h - 6, 18, -q * .9, l) + bein(92, -h - 8, h - 6, 18, q * .9, l) + bein(-110, -h, h, 24, q + 4 * l + 2 * j, l) + bein(108, -h, h, 24, -q - 3 * l - 2 * j, l) + T(3 * l, 0, 1.6 * l - 1.5 * j, kiste(-122, -224, 244, 78, WEISS, 5) + DING.miene(0, -200, .62, GES[1](f), { raster: id, ab: 44, mund: 36, w: 4.5 })) + T(-6 * l, -1 * l, -2 * l + 2.4 * j, kiste(-146, -252, 292, 30, INK, 5)); },
        (g, l, w, j) => { const q = w * 15, h = 112; return bein(-44, -h - 6, h - 6, 16, -q, l) + bein(52, -h - 6, h - 6, 16, q, l) + bein(-60, -h, h, 20, q + 5 * l + 2 * j, l) + bein(60, -h, h, 20, -q - 3 * l - 3 * j, l) + T(4 * l, 0, 3.6 * l + 2.4 * j, kiste(-58, -300, 16, 176, WEISS, 5) + kiste(42, -300, 16, 176, WEISS, 5) + kiste(-68, -316, 136, 120, WEISS, 5) + DING.miene(0, -272, .74, GES[2](f), { raster: id, ab: 34, mund: 46, w: 4.5 }), -50, -130) + T(-3 * l, 0, -1.6 * l - 2 * j, kiste(-74, -138, 148, 30, INK, 5)); }];
      const moebel = i => { const g = gang(i), l = 1.7 * los(i), vors = i < 2 ? 1 : 1, zit = (f > 20 && f < 92 && i === 0 ? 1.4 : l > 0 && g.an > .05 ? 1 : 0) * Math.sin(f * 2.4 + i), j = l * (ruettel * 2.2 + g.an * .35 * Math.sin(f * 1.1 + i)) + .12 * l * Math.sin(f * .5 + i * 2), hoch = n >= 0 && n < 10 ? 16 * Math.sin(n / 10 * Math.PI) * (1 - i * .15) : 0; return bei(g.x + zit, B - 20 - g.hub - hoch, M[i](g, l, g.an * Math.sin(g.ph), j)); };
      const hinten = [2, 1, 0].map(moebel).join("");
      s += hinten;
      // Schrauben, die gerade herauskommen oder fliegen
      let flug = "", drin = 0; const vor = f < 90 ? ALLE.filter(q => q.i === 0) : f < 134 ? ALLE.filter(q => q.i === 1) : ALLE.filter(q => q.i === 2);
      const akt = vor.find(q => f < q.t + 2);
      for (const q of ALLE) { const t = (f - q.t) / 11; if (t >= 1) { drin++; continue; } const px = wo(q.i, Math.min(f, q.t)) + q.x, py = B - 20 + q.y; if (t < 0) { const dreht = q === akt ? sanft((f - q.t + 11) / 11) : 0; if (Math.abs(px - q.x - HALT) < 60) s += bei(px - 6 + 26 * dreht, py, schraube(q === akt && dreht > 0 ? GRUEN : WEISS)); } else { const X = mische(px + 20, GX, t), Y = mische(py, GY + 20, t) - 4 * 120 * t * (1 - t); flug += bei(X, Y, schraube(GRUEN), dreh(560 * t)); } }
      // Zöllner mit Schraubendreher
      const arbeitet = f >= 24 && f < 176 && akt && Math.abs(wo(akt.i, f) - HALT) < 24, u = weg(f, 22, 12) - weg(f, 172, 10), ziel = (() => { let p = [OX - 130, B - 50 * G]; let von = p; for (const q of ALLE) { const st = q.t - 11, d = sanft((f - st + 8) / 8); if (f < st - 8) break; const x = HALT - (q.i === 2 ? 14 : 0) + q.x + 4 + 26 * klemme(sanft((f - q.t + 11) / 11)), y = B - 20 + q.y; p = punkt(von, [x, y], d); von = [x, y]; } return p; })();
      const stempel = weg(f, BUMM - 14, 8) - weg(f, BUMM - 2, 3), gh = [ziel[0] + 92, ziel[1]];
      const m = miene(f, [[0, "ruhig"], [24, "ernst"], [92, "ruhig"], [112, "ernst"], [172, "froh"], [BUMM - 12, "ernst"], [BUMM + 4, "ruhig"]]);
      const blick = bahn(f, 292, [176, 12, 392]) % 360, P = { wer: "schirmmuetze", x: OX, y: B + 14, g: G, blick, ...m, lid: MENSCH.lid(f, 3), lehne: 7 * u, strich: 5.5 };
      P.arme = f < 186 ? [greif(gh, u, { hand: "faust", lage: "vorn" }), {}] : [{}, { von: {}, nach: { zu: [OX + 90, mische(B - 84 * G, B - 50 * G, weg(f, BUMM - 3, 3))], hand: "faust", lage: "vorn" }, t: weg(f, BUMM - 14, 9) - weg(f, BUMM + 12, 10), hand: "faust", lage: "vorn" }];
      const st = stelle(P), h = st.haende[0], dw = Math.sin(f * 1.5) * (arbeitet ? 1 : 0), dreher = f < 186 ? bei(h[0], h[1], kiste(-34, -11, 54, 22, INK, 4) + kiste(-86, -4, 52, 8, WEISS, 3.5) + strich(`M-24,${r1(6 * dw)}H12`, 3.5, WEISS), dreh(mische(-68, 0, u))) : "";
      s += st.svg + dreher;
      // Glas auf dem Ständer
      s += strich(`M${GX},${GY + 90}V${B + 22}M${GX - 34},${B + 22}H${GX + 34}`, 9) + kiste(GX - 46, GY + 84, 92, 12, WEISS, 5) + bei(GX, GY + 82 + 3 * ruettel, this.lage.slice(0, drin).map(([a, b, w]) => bei(a * .7 + 8, b, schraube(WEISS, .8), dreh(w))).join("")) + `<path d="M${GX - 36},${GY + 4}V${GY + 84}H${GX + 36}V${GY + 4}M${GX - 42},${GY + 2}H${GX + 42}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>` + flug;
      // Schlagbaum
      const sb = f < BUMM ? mische(0, 74, weg(f, 84, 12)) * (1 - klemme((f - BUMM + 8) / 8) ** 2) : 5 * Math.abs(Math.sin(n * .7)) * Math.exp(-n / 5), PX = 1186, PY = B - 146;
      s += kiste(PX - 15, PY - 26, 30, B + 26 - PY, WEISS, 5) + `<g transform="rotate(${r1(sb)} ${PX} ${PY})">${kiste(PX - 356, PY - 13, 386, 26, WEISS, 5)}${[0, 1, 2, 3, 4].map(i => eck([[PX - 322 + i * 66, PY - 13], [PX - 290 + i * 66, PY - 13], [PX - 302 + i * 66, PY + 13], [PX - 334 + i * 66, PY + 13]], INK, 0)).join("")}</g>` + ring(PX, PY, 8, INK, 0);
      if (n >= 0 && n < 8) s += schlag(n, PX - 350, PY + 10, 20, 7, Math.PI * .5, Math.PI * 1.5, 34, 6);
      // Der Knauf fällt vom Schrank
      if (f >= KN) { const t = f - KN, y0 = B - 20 - 276, y1 = B + 6, d1 = Math.sqrt((y1 - y0) / 1.3), X = 1738 + 82 + Math.min(t, 24) * 1.5; let y = t < d1 ? y0 + 1.3 * t * t : y1 - 40 * Math.abs(Math.sin((t - d1) * .36)) * Math.exp(-(t - d1) / 5); s += ring(X, y, 9, INK, 0); if (t >= d1 && t < d1 + 8) s += schlag(Math.floor(t - d1), X, y1, 12, 5, Math.PI * 1.1, Math.PI * 1.9, 16, 5); }
      setze(this.g, `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${s}</g>`);
    }
  };
})();

/* ---- 1199 Bühne nach Liste ------------------------------------------------------- */
const p119liste = (() => {
  const id = "p119li", B = 900, S = 806, G = 5.2, FX = 340, ZX = 1590, L = 700, R = 1780, OBEN = 176, HX = 1210, BAUM = 80, HAUS = 110, FEN = 154, ZWEI = 206, RUMS = 244;
  const LIES = [[34, 52], [84, 97], [120, 132], [168, 182]], LIES2 = [214, 230];
  /* Liste: Zeilen als Balken, gelesene Zeilen durchgestrichen, vor der aktuellen die Marke */
  const blatt = (x, y, akt, marke, lang, w = 0) => bei(x, y, form(`M-46,0H46V206q0,26 -22,26t-22,-18q0,-12 12,-12M46,206H-46V0`, WEISS, 4.5) + kiste(-46, 0, 92, 206, WEISS, 4.5) + lang.map((b, i) => `<rect x="-20" y="${30 + i * 42}" width="${b}" height="13" fill="${INK}"/>` + (i < akt ? strich(`M-38,${36 + i * 42}l6,7l9,-15`, 4.5) : "")).join("") + (marke ? `<path d="M-41,${23 + akt * 42}l18,13.500l-18,13.500Z" fill="${GRUEN}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` : ""), dreh(w));
  const raeder = (xs, y, x) => xs.map(a => ring(a, y, 11, WEISS, 5) + strich(`M${a},${y}l${r1(9 * Math.cos(x / 11))},${r1(9 * Math.sin(x / 11))}`, 4)).join("");
  const baum = (x, wip) => bei(x, 0, kiste(-86, -40, 172, 18, WEISS, 5) + raeder([-58, 58], -11, x) + `<g transform="rotate(${r1(wip)} 0 -40)">` + form("M-17,-40L-12,-220H12L17,-40Z", INK, 4) + strich("M2,-190L44,-240M-2,-170L-40,-224", 9) + `<g transform="translate(-6 -300)">${KRONE}</g></g>`);
  const KRONE = `<path d="M-78,74C-128,78 -146,16 -106,-12C-128,-66 -66,-104 -30,-82C-10,-126 70,-122 80,-72C132,-72 148,-6 112,18C132,66 74,96 44,74C14,100 -46,100 -78,74Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-62,-20q18,-26 42,-14M30,-40q26,-16 44,8M-30,40q24,16 46,-2M58,34q18,2 26,-14" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  const FX_ = 78, FY_ = -166; // Mitte der Fensteröffnung im Haus
  return {
    n: 270,
    baue(svg) { [this.g] = lagen(svg, id, 1, `<clipPath id="${id}b"><rect x="${L}" y="${OBEN}" width="${R - L}" height="${S - OBEN + 60}"/></clipPath>`); },
    zeige(f) {
      const z = bahn(f, 2.15, [44, 26, 1.0], [160, 12, 1.12], [184, 18, 1.0]), cx = bahn(f, 470, [44, 26, 965], [160, 12, 900], [184, 18, 965], [226, 20, 905]), cy = bahn(f, 500, [44, 26, 560], [160, 12, 580], [184, 18, 560]);
      let s = steg(-40, 1900, B - 34, B + 40, 44, 24);
      // Bühnenkasten
      s += kiste(L - 6, OBEN - 20, R - L + 12, S - OBEN + 20, WEISS, 6);
      let b = "";
      const hu = klemme((f - HAUS + 13) / 13), hy = f < HAUS ? mische(-720, 0, hu * hu) : -9 * Math.abs(Math.sin((f - HAUS) * .5)) * Math.exp(-(f - HAUS) / 5), nachHaus = f >= HAUS ? feder(f - HAUS, 5, .55, 8) : 0;
      // Baum: rollt in die Mitte und macht dem Haus gerade noch Platz
      const bx = bahn(f, R + 180, [BAUM - 24, 24, HX - 10], [HAUS - 13, 12, 880]), bw = f < HAUS - 13 ? (f >= BAUM ? feder(f - BAUM, -7, .5, 9) : 5 * weg(f, BAUM - 24, 8)) : bahn(f, 0, [HAUS - 13, 5, 9], [HAUS - 5, 6, -6], [HAUS + 2, 10, 0]);
      const haus = () => { const auf_ = f >= FEN ? feder(f - FEN, 2.4, .7, 6) : 0; let h = strich("M-120,-396V-1200M120,-396V-1200", 4) + kiste(74, -404, 44, 92, WEISS, 5) + kiste(66, -412, 60, 16, WEISS, 5) + kiste(-158, -262, 316, 262, WEISS, 6) + eck([[-196, -258], [0, -400], [196, -258]], INK, 6) + kiste(-112, -158, 88, 158, INK, 5) + ring(-40, -76, 6, WEISS, 0) + kiste(FX_ - 45, FY_ - 45, 90, 90, INK, 5); return `<g transform="translate(${HX} ${r1(S + hy)}) rotate(${r1(nachHaus + auf_)})">${h}</g>`; };
      if (f > BAUM - 26) b += bei(0, S, baum(bx, bw));
      if (f > HAUS - 14) b += haus();
      if (f >= HAUS) b += staub(f - HAUS, HX - 170, S - 4, .8, 6, 14) + staub(f - HAUS, HX + 170, S - 4, .8, 6, 14);
      // Fenster auf dem Wagen: rastet ein, der Wagen fährt leer weiter
      if (f > FEN - 26) { const wx = bahn(f, L - 90, [FEN - 24, 24, HX + FX_], [FEN + 8, 22, R + 120]), ein = f >= FEN, fx = ein ? HX + FX_ : wx, wipp = ein ? 0 : 2.5 * Math.sin(f * .9);
        if (f < FEN + 32) b += bei(wx, S, kiste(-56, -40, 112, 18, WEISS, 5) + raeder([-34, 34], -11, wx) + strich(`M0,-40V${ein ? FY_ + 62 + 20 * weg(f, FEN + 2, 6) : FY_ + 48}`, 10));
        b += bei(fx, S + FY_ + (ein ? hy : 0), kiste(-45, -45, 90, 90, WEISS, 6) + strich("M0,-45V45M-45,0H45", 6) + (ein ? kiste(-54, 44, 108, 14, WEISS, 5) : ""), dreh(wipp)); if (ein) b += schlag(f - FEN, HX + FX_, S + FY_, 74, 8, 0, PI2 * 7 / 8, 26, 5); }
      // Jetzt raucht der Kamin
      if (f >= FEN + 6) b += [0, 1, 2].map(i => { const t = ((f - FEN - 6 - i * 16) / 48), u = t - Math.floor(t); return t < 0 ? "" : bei(HX + 96 + 14 * Math.sin(u * 5 + i), S - 424 - 96 * u, form("M-20,8c-14,-2 -12,-20 2,-20c4,-14 26,-12 28,0c14,2 12,20 -2,20Z", WEISS, 4.5), `scale(${(.5 + .7 * Math.sin(Math.min(1, u * 1.15) * Math.PI)).toFixed(2)})`); }).join("");
      // Die zweite Figur wird wie eine Kulisse hereingeschoben
      const liest = (l, t) => t >= l[0] && t < l[1], zx = bahn(f, R + 190, [ZWEI - 26, 26, ZX]), ruck = f >= ZWEI ? feder(f - ZWEI, 5, .5, 9) : -4 * weg(f, ZWEI - 26, 8);
      if (f > ZWEI - 28) { const m2 = miene(f, [[0, "ruhig"], [ZWEI - 1, "staunt"], [ZWEI + 8, "ruhig"], [LIES2[1], "froh"]]), l2 = liest(LIES2, f); if (l2) m2.mund = f % 8 < 4 ? "lachen" : "staunen"; const y2 = S - 34, q = [zx - 128, y2 - 64 * G], akt = f < LIES2[1] ? 0 : 1;
        b += bei(zx, S, kiste(-96, -36, 176, 16, WEISS, 5) + raeder([-64, 50], -11, zx)) + blatt(q[0], q[1], akt, f >= LIES2[0] - 3, [56, 44, 58, 38], ruck * .6);
        b += stelle({ wer: "dutt", x: zx, y: y2, g: G, blick: 298, lehne: -ruck, lid: MENSCH.lid(f, 9), ...m2, seh: l2 ? [-.4, .6] : f < ZWEI + 10 ? [-.6, .1] : [-1, .1], arme: [greif([q[0] + 36, q[1] + 16], 1, { hand: "faust", lage: "vorn" }), {}] }).svg; }
      s += `<g clip-path="url(#${id}b)">${b}</g>`;
      // Rahmen, Vorhang, Podest
      const vor = (x, d) => form(`M${x},${OBEN}h${88 * d}q${-6 * d},220 ${-40 * d},330q${34 * d},120 ${22 * d},${S - OBEN - 330}h${-70 * d}Z`, INK, 5) + strich(`M${x + 24 * d},${OBEN + 70}q${2 * d},180 ${-6 * d},250M${x + 52 * d},${OBEN + 70}q${-2 * d},170 ${-20 * d},250M${x + 22 * d},${S - 30}q${4 * d},-150 ${-6 * d},-240`, 4, WEISS) + kiste(d > 0 ? x - 4 : x - 50, OBEN + 318, 54, 18, WEISS, 5);
      s += vor(L - 6, 1) + vor(R + 6, -1);
      s += form(`M${L - 26},${OBEN - 44}H${R + 26}V${OBEN + 24}${[...Array(10)].map(() => `q${-(R - L + 52) / 20},44 ${-(R - L + 52) / 10},0`).join("")}Z`, WEISS, 6) + strich([...Array(9)].map((_, i) => `M${r1(L - 26 + (R - L + 52) / 10 * (i + 1))},${OBEN + 22}V${OBEN - 24}`).join(""), 4) + kiste(L - 40, OBEN - 62, R - L + 80, 26, INK, 5);
      s += kiste(L - 40, S, R - L + 80, B - 6 - S, WEISS, 6) + strich(`M${L - 40},${S + 22}H${R + 40}`, 4) + [...Array(8)].map((_, i) => strich(`M${L + 90 + i * 130},${S + 22}V${B - 8}`, 3.5)).join("");
      // Ein Baum für die erste Figur
      const tx = bahn(f, -330, [RUMS - 22, 22, 128]);
      if (f > RUMS - 24) s += bei(0, B + 6, baum(tx, f >= RUMS ? feder(f - RUMS, 7, .5, 9) : -5 * weg(f, RUMS - 22, 8)));
      // Wer vorliest
      const nr = LIES.findIndex(l => f < l[1] + 3), akt = nr < 0 ? 4 : nr, sp = LIES.some(l => liest(l, f)), stup = f >= RUMS ? 6 * Math.exp(-(f - RUMS) / 8) * (1 - Math.exp(-(f - RUMS) / 1.5)) : 0;
      const mi = miene(f, [[0, "ruhig"], [BAUM - 2, "froh"], [BAUM + 8, "ruhig"], [HAUS - 8, "staunt"], [HAUS + 8, "ruhig"], [FEN, "froh"], [LIES[3][0] - 2, "ruhig"], [LIES[3][1] + 1, "skeptisch"], [ZWEI - 4, "staunt"], [RUMS, "staunt"], [RUMS + 8, "skeptisch"]]); if (f >= RUMS + 8) mi.mund = "gerade"; if (sp) mi.mund = f % 8 < 4 ? "lachen" : "staunen";
      const auf_ = LIES.reduce((a, l) => a + weg(f, l[0] - 8, 6) - weg(f, l[1], 7), f < 26 ? 1 - weg(f, 26, 1) : 0), hoch = Math.min(1, auf_), sh = f >= RUMS ? mische(0, -1, weg(f, RUMS + 3, 6)) : 0;
      mi.seh = [mische(.9, .5, hoch) + 1.6 * sh, mische(-.05, .7, hoch) * (1 + sh)];
      const senk = 34 * (weg(f, ZWEI - 6, 14)), q = [FX + 158 + stup, B - 66 * G + senk], zeile = mische(akt === 0 ? 0 : akt - 1, akt, akt === 0 ? 1 : weg(f, LIES[Math.max(0, Math.min(akt, 3) - 1)][1] + 3, 8));
      const fing = [q[0] - 30, q[1] + 36 + Math.min(3, zeile) * 42];
      s += blatt(q[0], q[1], akt, f < LIES[3][1] + 3, [58, 40, 52, 46], 2 * Math.sin(f * .11));
      s += stelle({ wer: "runde-brille", x: FX, y: B, g: G, blick: bahn(f, 62, [RUMS + 4, 12, 8]), lehne: 2 * hoch + stup, lid: MENSCH.lid(f, 4), ...mi, arme: [greif([fing[0] - 58, fing[1] + 6], 1 - weg(f, ZWEI - 4, 14), { hand: "zeigen", lage: "vorn" }), greif([q[0] + 6, q[1] - 2], 1, { hand: "faust", lage: "vorn" })] }).svg;
      setze(this.g, `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${s}</g>`);
    }
  };
})();

Object.assign(EFFEKTE, { p119tueren, p119stuhl, p119tennis, p119feld, p119telefon, p119brezel, p119projektor, p119zimmer, p119zoll, p119liste });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p119tueren", [
  ["schirmmuetze", "reicht1", 7, 16],
  ["schirmmuetze", "reicht1", 45, 51],
  ["schirmmuetze", "reicht1", 169, 172],
  ["schirmmuetze", "reicht1", 182, 194],
]);
ruhig("p119stuhl", [
  ["vollbart", "hand1", 27, 31],
  ["vollbart", "reicht0", 42, 47],
  ["vollbart", "hand0", 45, 50],
  ["vollbart", "hand0", 122, 127],
  ["vollbart", "hand1", 123, 127],
]);
ruhig("p119tennis", [
  ["lang-gewellt", "hand1", 142, 147],
]);
ruhig("p119feld", [
  ["zwirbelbart", "hand1", 36, 43],
  ["zwirbelbart", "hand0", 97, 106],
  ["zwirbelbart", "hand0", 207, 211],
  ["zwirbelbart", "hand1", 207, 211],
]);
ruhig("p119brezel", [
  ["zwei-knoten", "hand0", 7, 12],
]);
ruhig("p119projektor", [
  ["runde-brille", "hand1", 123, 129],
  ["runde-brille", "hand0", 124, 128],
  ["runde-brille", "reicht0", 126, 128],
  ["runde-brille", "reicht1", 126, 129],
]);
ruhig("p119zimmer", [
  ["lang-gewellt", "reicht1", 46, 49],
  ["lang-gewellt", "reicht1", 60, 66],
  ["lang-gewellt", "reicht1", 77, 83],
  ["lang-gewellt", "reicht1", 94, 100],
  ["lang-gewellt", "reicht1", 111, 117],
  ["lang-gewellt", "hand1", 125, 131],
  ["lang-gewellt", "hand0", 146, 151],
  ["lang-gewellt", "reicht1", 158, 161],
  ["lang-gewellt", "reicht0", 182, 184],
]);
ruhig("p119zoll", [
  ["schirmmuetze", "reicht0", 153, 163],
  ["schirmmuetze", "hand1", 203, 209],
]);
