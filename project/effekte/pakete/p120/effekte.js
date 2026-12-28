/* Metaphern, Paket 120: Zahlen mit Stimme, Automaten, See und Menü (1200 bis 1209). Aufbau: EFFEKTE.md, Bauweise. */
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
/* ==== Ziffern als Körper: Ursprung unten in der Mitte, 480 hoch; dick gibt ihnen eine schwarze Seite ==== */
const ZIFFER = {
  1: [[[-70, 0], [-70, -330], [-140, -300], [-140, -420], [-20, -480], [70, -480], [70, 0]]],
  3: [[[-150, -480], [150, -480], [150, -330], [95, -245], [150, -165], [150, 0], [-150, 0], [-150, -125], [20, -125], [20, -185], [-70, -185], [-70, -300], [20, -300], [20, -355], [-150, -355]]],
  4: [[[-40, -480], [120, -480], [120, -230], [178, -230], [178, -80], [120, -80], [120, 0], [-30, 0], [-30, -80], [-182, -80], [-182, -210]], [[-30, -330], [-30, -230], [-88, -230]]],
  7: [[[-165, -480], [165, -480], [165, -322], [40, 0], [-112, 0], [8, -322], [-165, -322]]],
  8: [[[-150, -480], [150, -480], [150, -270], [120, -245], [150, -220], [150, 0], [-150, 0], [-150, -220], [-120, -245], [-150, -270]], [[-40, -385], [40, -385], [40, -300], [-40, -300]], [[-40, -165], [40, -165], [40, -95], [-40, -95]]]
};
const ziffer = (z, dick = 18, fill = WEISS, w = 7) => { const d = ZIFFER[z].map(p => zieh(p) + "Z").join(""), l = Math.max(Math.round(dick / 3), 1); let s = ""; for (let i = l; i > 0; i--) s += `<path d="${d}" transform="translate(${r1(dick * i / l)} ${r1(-dick * .5 * i / l)})" fill="${INK}" fill-rule="evenodd" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; return (dick ? s : "") + `<path d="${d}" fill="${fill}" fill-rule="evenodd" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; };
/* Eckige Sprechblase: Spitze bei (0, 0), Kasten b × h darüber, um dx versetzt; u 0 bis 1 klappt sie auf */
const blase = (x, y, b, h, dx, u, innen = "", w = 5) => u <= .02 ? "" : `<g transform="translate(${r1(x)} ${r1(y)}) scale(${u.toFixed(3)})"><path d="M0,0L${r1(dx * .35 - 16)},-52H${r1(dx - b / 2)}V${-52 - h}H${r1(dx + b / 2)}V-52H${r1(dx * .35 + 24)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>${bei(dx, -52 - h / 2, innen)}</g>`;
/* Kamera im flachen Bild: Mitte (cx, cy), Vergrößerung z */
const kamera = (z, cx, cy, s) => `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})">${s}</g>`;
/* Schrift nur für Ziffern und Zeichen */
const zahltext = (t, x, y, gr, { fill = INK, dreh: w = 0, rand = 0 } = {}) => `<text x="0" y="0" transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}" font-family="'Zilla Slab',serif" font-weight="700" font-size="${r1(gr)}" text-anchor="middle" dominant-baseline="central" fill="${fill}"${rand ? ` stroke="${INK}" stroke-width="${rand}" stroke-linejoin="round" paint-order="stroke"` : ""}>${t}</text>`;
/* Ziffer auf zwei Beinen mit Armen an ihren wirklichen Kanten: schultern und haende je [links, rechts], vom Körper aus */
const zahlwesen = ({ schultern, haende, ...o }) => DING.wesen({ ...o, vorn: haende.map((h, i) => DING.arm(schultern[i], h, i ? 1 : -1, 8, .8, 12)).join("") });
const punkt3 = (a, b, t) => a.map((v, i) => mische(v, b[i], t));

/* ---- 1200 Landschaft aus Zahlen ----------------------------------------------- */
const p120land = (() => {
  const id = "p120la", B = 900, G = 4.7, X0 = 662, X1 = 1702, Y0 = 262, Y1 = 852, TX = 738, FX = 456, STUFE = 372, KLOPF = 126, REST = 206;
  /* Die Landschaft: [Ziffer, x, y, Größe, Drehung, Art] in der Reihenfolge, in der gemalt wird; Art 1 weiß mit Rand, 2 Wasser, 3 Wolke */
  const ZIEL = (() => {
    const l = [], berg = (cx, fuss, breit, hoch, gr, zf) => { const zl = Math.round(hoch / (gr * .56)); for (let r = 0; r < zl; r++) { const h = 1 - (r + .5) / zl, b = breit * h * (1 + .08 * Math.sin(r * 2.3 + cx)), n = Math.max(1, Math.round(b / (gr * .5))); for (let i = 0; i < n; i++) l.push([zf[(r * 3 + i) % zf.length], cx + (n > 1 ? (i / (n - 1) - .5) * b : 0) + 5 * Math.sin(r * 5 + i), fuss - (r + .5) * gr * .56, gr, 9 * Math.sin(i * 3 + r * 7), r >= zl - 2 ? 1 : 0]); } };
    for (let i = 0; i < 8; i++) l.push([1, 1532 + 74 * Math.cos(i * PI2 / 8), 366 + 74 * Math.sin(i * PI2 / 8), 34, i * 45 + 90, 0]);
    l.push([0, 1532, 366, 92, 90, 1]);
    berg(1330, 706, 420, 250, 58, [4, 7, 4, 1, 4]); berg(1040, 714, 540, 340, 66, [4, 1, 7, 4, 9, 4]);
    for (const [x, y] of [[880, 340], [1250, 372]]) l.push([0, x - 44, y + 4, 62, 90, 3], [0, x + 46, y + 6, 58, 90, 3], [0, x, y - 14, 88, 90, 3]);
    for (let i = 0; i < 30; i++) l.push([[5, 6, 9, 5, 3][i % 5], X0 + 24 + i * 34, 712 + 16 * Math.sin(i * .42), 46, 12 * Math.sin(i * 4), 0]);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) l.push([2, 948 + i * 62 + r * 34, 752 + r * 34, 50, 90, 2]);
    for (const [x, y, g] of [[738, 826, 1.35], [872, 796, 1.05], [1636, 822, 1.4]]) l.push([1, x, y - 24 * g, 84 * g, 0, 0], [8, x, y - 96 * g, 128 * g, 0, 1]);
    return l;
  })();
  const LX = 1486, LY = 808, zz = (t, x, y, g, w, art, sx = 1) => `<text transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})${sx === 1 ? "" : ` scale(${sx.toFixed(2)} 1)`}" y="${r1(g * .33)}" text-anchor="middle" font-family="'Zilla Slab',serif" font-weight="700" font-size="${r1(g)}" ${art === 4 ? `fill="${GRUEN}" stroke="${INK}" stroke-width="7"` : art === 1 || art === 3 ? `fill="${WEISS}" stroke="${INK}" stroke-width="8"` : `fill="${INK}"`} paint-order="stroke" stroke-linejoin="round">${t}</text>`;
  return {
    n: 270,
    baue(svg) {
      [this.g] = lagen(svg, id, 1, `<clipPath id="${id}r"><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}"/></clipPath>`);
      // Haufen: Ziffer für Ziffer auf das Gelände legen, das schon da ist
      const N = ZIEL.length, reihe = ZIEL.map((_, i) => i).sort((a, b) => zufall(a * 7 + 3) - zufall(b * 7 + 3)), hoch = new Array(60).fill(0), bin = x => klemme(Math.floor((x - X0) / (X1 - X0) * 60), 0, 59);
      this.teile = []; reihe.forEach((k, j) => { let best = null; for (let v = 0; v < 6; v++) { const x = X0 + 40 + (X1 - X0 - 80) * Math.pow(zufall(j * 13 + v), 1.45), b = bin(x), h = Math.max(hoch[b], hoch[Math.max(b - 1, 0)], hoch[Math.min(b + 1, 59)]); if (!best || h + .42 * (x - TX) * .5 < best.w) best = { x, b, h, w: h + .21 * (x - TX) }; } for (let b = best.b - 1; b <= best.b + 1; b++) if (b >= 0 && b < 60) hoch[b] = Math.max(hoch[b], best.h) * 1 + (b === best.b ? 21 : 12); this.teile[k] = { ab: 22 + 72 * j / N, x: best.x, y: Y1 - 24 - best.h, w: zufall(j * 3 + 1) * 360 - 180, los: KLOPF + 2 + 26 * zufall(j * 11 + 5) }; });
      this.acht = { x: LX, y: Y1 - 30 };
    },
    zeige(f) {
      const z = bahn(f, 1.62, [30, 34, 1.0], [KLOPF + 4, 36, 1.42], [194, 24, 1.08]), cx = bahn(f, 720, [30, 34, 1010], [KLOPF + 4, 36, 1182], [194, 24, 1080]), cy = bahn(f, 300, [30, 34, 502], [KLOPF + 4, 36, 560], [194, 24, 478]);
      const kl = f - KLOPF, beb = kl < 0 ? 0 : 7 * Math.exp(-kl / 5) * Math.sin(kl * 2.2);
      let s = steg(60, 1860, B - 40, B + 34, 46, 22);
      // Rahmen mit Trichter
      let r = kiste(X0 - 40, Y0 - 40, X1 - X0 + 80, Y1 - Y0 + 80, INK, 6) + kiste(X0, Y0, X1 - X0, Y1 - Y0, WEISS, 0) + strich(`M${X0 - 22},${Y0 - 22}H${TX - 40}M${TX + 40},${Y0 - 22}H${X1 + 22}V${Y1 + 22}H${X0 - 22}V${Y0 - 22}`, 4, WEISS);
      const vorn = f >= KLOPF; let bild = "";
      ZIEL.forEach(([t, x, y, g, w, art], k) => {
        const q = this.teile[k], a = f - q.ab; if (a < 0) return;
        const T = 9 + Math.sqrt((q.y - Y0) / 3.4), u = klemme(a / T), hx = mische(TX + 14 * Math.sin(k * 5), q.x, Math.pow(u, .8)), hy = mische(Y0 - 60, q.y, u * u), hw = q.w + (1 - u) * 260 * (k % 2 ? 1 : -1);
        const c = klemme((f - q.los) / 24), e = sanft(c); if (c <= 0) { const h = kl >= 0 && u >= 1 ? 9 * Math.abs(Math.sin(kl * .8 + k)) * Math.exp(-kl / 8) : 0; bild += zz(t, hx, hy - h, 58, hw, 0); return; }
        let W = ((w - hw) % 360 + 540) % 360 - 180; const wog = c >= 1 ? art === 2 ? 4 * Math.sin(f * .13 + x * .02) : art === 3 ? 5 * Math.sin(f * .035 + (x > 1060 ? 2 : 0)) : 0 : 0;
        bild += zz(t, mische(hx, x, e) + (art === 3 ? wog : 0), mische(hy, y, e) - 120 * Math.sin(c * Math.PI) * (.5 + .5 * zufall(k)) + (art === 2 ? wog : 0), mische(58, g, e), hw + W * e, c > .5 ? art : 0);
      });
      // Die letzte Acht liegt noch herum und wartet auf ihren Stamm
      const land = REST + 19, l = f - land, hebt = l < 0 ? 0 : weg(f, land - 1, 8) + .16 * Math.exp(-l / 5) * Math.sin(l * .9), da = weg(f, KLOPF + 8, 20);
      if (f > KLOPF + 8) { const ax = LX, ay = mische(Y1 - 46, LY - 122, hebt), kipp = mische(90, 0, klemme(hebt)); if (f >= REST) { const u = klemme((f - REST) / 19), px = mische(TX, LX, Math.pow(u, .75)), py = mische(Y0 - 60, LY - 26, u * u); bild += zz(1, px, py, mische(60, 112, u), 720 * (1 - u) * (u < 1 ? 1 : 0), 4); } bild += zz(8, ax, mische(Y1 + 60, ay, da), 162, kipp + 3 * Math.sin(f * .08) * (1 - klemme(hebt)), 1); if (l >= 0) bild += schlag(l, LX, LY - 90, 74, 7, Math.PI * 1.05, Math.PI * 1.95, 26, 5); }
      r += `<g clip-path="url(#${id}r)">${bild}</g>` + form(`M${TX - 92},${Y0 - 118}H${TX + 92}L${TX + 36},${Y0 - 34}V${Y0 - 4}H${TX - 36}V${Y0 - 34}Z`, WEISS, 6) + strich(`M${TX - 78},${Y0 - 100}H${TX + 78}`, 4);
      s += `<g transform="rotate(${(beb * .12).toFixed(3)} ${X0 - 40} ${B})">${r}</g>`;
      // Treppchen und Figur
      const y = B - STUFE; s += kiste(FX - 210, B - 100, 70, 106, WEISS, 5.5) + kiste(FX - 150, B - 200, 74, 206, WEISS, 5.5) + kiste(FX - 84, y, 178, STUFE + 6, WEISS, 5.5) + kiste(FX - 60, y + 40, 130, STUFE - 80, INK, 0);
      const giesst = weg(f, 8, 14) - weg(f, 98, 14), nach = weg(f, REST - 26, 14) - weg(f, REST + 8, 14), kopfueber = Math.max(giesst, nach), guckt = weg(f, 104, 8) - weg(f, 116, 6), schuettel = nach > .9 ? 9 * Math.sin(f * 1.6) : 0;
      let ex = mische(FX + 118, FX + 158, kopfueber), ey = mische(y - 190, y - 332, kopfueber) + schuettel; ey -= 30 * guckt; ex -= 14 * guckt;
      const ew = 118 * kopfueber - 18 * guckt, C = Math.cos(ew * Math.PI / 180), Sn = Math.sin(ew * Math.PI / 180), lok = (a, b) => [ex + a * C - b * Sn, ey + a * Sn + b * C];
      const voll = klemme(1 - (f - 22) / 74), eimer = bei(ex, ey, form("M-62,-52H62L46,62H-46Z", WEISS, 5.5) + `<ellipse cx="0" cy="-52" rx="62" ry="14" fill="${INK}" stroke="${INK}" stroke-width="5"/>` + (voll > .1 && kopfueber < .5 ? [[-34, 3], [0, 8], [32, 5], [-14, 6], [16, 1]].map(([a, t], i) => zz(t, a, -62 - (i > 2 ? 18 : 0), 44, a, 1)).join("") : "") + strich("M-52,-8H52", 4), dreh(ew));
      if (f > 16 && f < 98) s += [0, 1, 2, 3].map(i => { const u = ((f * .13 + i / 4) % 1), m = lok(-8, -56); return zz([4, 8, 1, 7][i], mische(m[0], TX + 20 * Math.sin(i * 4), u), mische(m[1], Y0 - 96, u * u), 40, u * 200 + i * 80, 0); }).join("");
      if (f >= REST - 10 && f < REST) { const u = (f - REST + 10) / 10, m = lok(0, -56); s += zz(1, mische(m[0], TX, u), mische(m[1], Y0 - 96, u * u), 60, u * 300, 4); }
      const klopft = weg(f, KLOPF - 12, 9) - weg(f, KLOPF + 10, 12), schl = kl > -5 && kl < 0 ? Math.sin((kl + 5) / 5 * Math.PI) * 22 : 0;
      const m = miene(f, [[0, "ruhig"], [14, "froh"], [104, "ruhig"], [112, "skeptisch"], [KLOPF - 4, "ernst"], [KLOPF + 8, "staunt"], [REST - 30, "ruhig"], [REST - 12, "ernst"], [land, "staunt"], [land + 14, "froh"]]);
      const P = { wer: "afro", x: FX, y, g: G, blick: 66, lehne: 9 * kopfueber + 7 * klopft, lid: MENSCH.lid(f, 6), ...m, seh: guckt > .3 ? [.6, .9] : f < 104 ? [.8, .4] : [1, f > REST - 30 && f < REST ? -.1 : .6] };
      const hA = lok(-50, 8), hB = lok(20, 60);
      const nr = f > 190 ? 0 : klopft; P.arme = [greif(punkt(hB, [X0 - 44, Y0 - 24 - schl], nr), 1, { hand: nr > .3 ? "faust" : "offen", lage: "vorn" }), greif(hA, 1, { hand: "offen", lage: "hinten" })];
      s += eimer + stelle(P).svg;
      if (kl >= 0 && kl < 9) s += schlag(kl, X0 - 40, Y0 - 30, 22, 6, Math.PI, Math.PI * 1.9, 26, 5);
      setze(this.g, kamera(z, cx, cy, s));
    }
  };
})();

/* ---- 1201 Zahl am Mikrofon ------------------------------------------------ */
const p120mikro = (() => {
  const B = 930, id = "p120mi", MX = 962, G = 5, ZX = 742, VX = 1212, BRINGT = 126, STELLT = 176, REDE = 214;
  const redet = (t, s) => .25 + .75 * Math.abs(Math.sin(t * .62 + s) * Math.cos(t * .23 + s * 2));
  return {
    n: 272,
    baue(svg) {
      [this.g] = lagen(svg, id);
      const vorhang = q => { const x0 = q < 0 ? -60 : W + 60, l = [0, 70, 132, 188, 238, 282], X = i => x0 - q * l[i]; let s = `<path d="M${X(0)},-20H${X(5)}Q${X(5) + q * 6},420 ${X(4) - q * 14},${B - 26}H${X(0)}Z" fill="url(#${id})" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`; for (let i = 1; i < 5; i++) s += strich(`M${X(i)},-20Q${X(i) + q * 5},420 ${X(i) + q * i * 6},${B - 26}`, 4); return s; };
      this.fern = vorhang(-1) + vorhang(1);
      this.steg = steg(120, 1800, B - 46, B + 40, 60, 60);
      this.licht = eck([[600, B - 46], [1330, B - 46], [1372, B + 10], [556, B + 10]], PAPIER, 0) + strich(`M600,${B - 44}L556,${B + 10}H1372L1330,${B - 44}`, 3);
      this.stativ = strich(`M${MX},${B - 6}V500`, 13) + form(`M${MX - 74},${B + 6}Q${MX - 70},${B - 16} ${MX},${B - 18}Q${MX + 70},${B - 16} ${MX + 74},${B + 6}Z`, INK, 5);
      this.eins = DING.mime(["ruhig", { bx: .8 }], [[34, 8, ["froh", { bx: .9, by: .2 }]], [52, 5, ["kneift", { mk: -.2, mb: 12 }]], [74, 8, ["singt", { auf: 1, wange: 0, bx: .2, mo: .95 }]], [90, 6, ["ruhig", { mb: 10, mk: 0, bx: 0 }]], [100, 6, { bx: -.9, bl: 1, bh: .5, braue: -10 }], [112, 5, { bx: .9 }], [122, 6, ["verlegen", { bx: 0, by: .4 }]], [142, 8, ["skeptisch", { bx: .9 }]], [STELLT, 5, ["staunt", { bx: .9 }]], [198, 8, ["ruhig", { bx: 1 }]], [REDE - 7, 6, ["froh", { bx: .5, mb: 20 }]], [REDE, 3, f => ["froh", { bx: .25, mb: 20, mo: redet(f, 0) }]], [264, 6, ["lacht", { auf: .9, mo: .5, bx: .8 }]]], 2);
      this.zwei = DING.mime(["schlaeft"], [[STELLT + 2, 5, ["staunt", { bx: 0 }]], [194, 7, ["ruhig", { bx: -1 }]], [REDE - 7, 6, ["froh", { bx: -.5, mb: 20 }]], [REDE, 3, f => ["froh", { bx: -.25, mb: 20, mo: redet(f, 1.7) }]], [264, 6, ["lacht", { auf: .9, mo: .5, bx: -.8 }]]], 5);
    },
    zeige(f) {
      const nah = sanft(lin(f, 80, 22)) * (1 - sanft(lin(f, 122, 18))), z = mische(1.06, 2.05, nah) + .1 * weg(f, REDE - 4, 24), cx = mische(960, 800, nah), cy = mische(556, 452, nah) - 16 * weg(f, REDE - 4, 24);
      // Die Sieben geht ans Mikrofon, räuspert sich und schweigt
      const u = fahrt(f, -14, 50, .2), x = mische(300, ZX, u), geht = 1 - lin(f, 28, 8), husten = [54, 66].reduce((s, a) => s + (f >= a && f < a + 9 ? Math.sin(Math.PI * (f - a) / 9) : 0), 0), luft = sanft(lin(f, 72, 8)) * (1 - sanft(lin(f, 86, 6))), schrumpft = sanft(lin(f, 100, 20)) * (1 - sanft(lin(f, 196, 10)));
      const mund = [148, -372], faust = sanft(lin(f, 48, 6)) * (1 - sanft(lin(f, 72, 6))), rede = f >= REDE ? 1 : 0, g1 = this.eins(f), g2 = this.zwei(f);
      const eins = zahlwesen({ x, y: B, b: 210, h: 480, beinl: 66, w: 8, weg: x - 300, S: 74, hub: 20, geht, spreiz: .17, neig: 3 * geht * Math.sin(f * .4) + husten * 7 - 3 * luft + 1.6 * rede * Math.sin(f * .31), sy: 1 + .045 * luft - .05 * schrumpft - .03 * husten, sx: 1 - .02 * luft + .02 * schrumpft,
        koerper: ziffer(7) + DING.miene(0, -418, 1.42, g1, { raster: id, ab: 34 }), schultern: [[-30, -232], [142, -238]], haende: f < 46 ? [[-92 + 26 * geht * Math.sin(x / 74 * Math.PI), -128], [176 - 26 * geht * Math.sin(x / 74 * Math.PI), -128]] : [rede ? [-132 - 20 * Math.sin(f * .37), -250 + 34 * Math.sin(f * .33)] : [mische(-92, -78, schrumpft), mische(-128, -150, schrumpft)], rede ? [232 + 14 * Math.sin(f * .29 + 1), -250 + 24 * Math.sin(f * .41)] : [mische(mische(176, mund[0], faust), 160, schrumpft), mische(mische(-128, mund[1], faust), -150, schrumpft)]] });
      let s = this.fern + this.steg + this.licht + eins;
      if (f >= 54) s += schlag((f - 56) * .8, x + 168, B - 440, 26, 4, -.9, .6, 26, 6) + schlag((f - 68) * .8, x + 168, B - 440, 26, 4, -.9, .6, 26, 6);
      // Schweißtropfen in der Stille
      const tr = f - 106; if (tr >= 0 && tr < 24) s += DING.tropfen(x - 196 - tr * .5, B - 520 + tr * tr * .32, 13, 4);
      // Eine Figur bringt die Vier auf der Sackkarre
      const da = f >= STELLT, kipp = f < BRINGT ? 0 : 17 * (1 - Math.pow(lin(f, STELLT - 9, 8), 2)), fx = f < STELLT - 8 ? mische(2260, VX + 262, fahrt(f, BRINGT, STELLT - 8 - BRINGT, .2)) : VX + 262;
      if (f >= BRINGT) {
        const vx = f < STELLT - 8 ? fx - 262 : VX, st = f - STELLT, stoss = st >= 0 ? feder(st, .07, .9, 5) : 0;
        const vier = zahlwesen({ x: 0, y: 0, b: 230, h: 480, beinl: 66 * sanft(lin(f, STELLT + 8, 8)), w: 8, spreiz: .17, schultern: [[-173, -254], [85, -258]], sy: 1 - stoss, sx: 1 + stoss * .6, neig: 1.6 * rede * Math.sin(f * .27 + 2), koerper: bei(-45, 0, ziffer(4) + DING.miene(-2, -172, 1.22, g2, { raster: id, ab: 36, mund: 40 })), haende: f < STELLT + 6 ? [[-251, -150], [161, -150]] : [rede ? [-259 + 14 * Math.sin(f * .33), -260 + 26 * Math.sin(f * .39 + 1)] : [-251, -150], rede ? [181 + 20 * Math.sin(f * .31), -270 + 30 * Math.sin(f * .36)] : [161, -150]] });
        const weg_ = f >= 188, kx = weg_ ? mische(0, 900, Math.pow(lin(f, 188, 40), 1.3)) : 0;
        const karre = (kw, ox) => bei(vx + 124 + ox, B, strich(`M0,-14V-350Q0,-376 40,-376`, 12) + strich("M4,-12H-120", 13) + strich("M0,-120H18M0,-260H18", 7) + ring(20, -26, 26, WEISS, 6) + ring(20, -26, 6, INK, 0), dreh(kw));
        const griffe = kw => { const a = kw * Math.PI / 180, q = [40, -376]; return [vx + 124 + q[0] * Math.cos(a) - q[1] * Math.sin(a), B + q[0] * Math.sin(a) + q[1] * Math.cos(a)]; };
        const kw = weg_ ? 20 * sanft(lin(f, 186, 8)) : kipp;
        s += (weg_ ? "" : karre(kw, 0)) + bei(vx + (da ? 45 : 124), B, da ? vier : `<g transform="translate(-79 0)">${vier}</g>`, da ? "" : dreh(kipp));
        const [hx, hy] = griffe(kw);
        if (!weg_) {
          const P = f < STELLT - 8 ? MENSCH.gang(f, { von: 2260, bis: VX + 262, y: B, ab: BRINGT, g: G, takt: 6.2, schritt: 19 }) : { x: VX + 262, y: B, blick: 270, beine: MENSCH.stand(VX + 262, B, 270, G) };
          s += stelle({ ...P, wer: "schiebermuetze", g: G, ...MIENE.ruhig, lid: MENSCH.lid(f, 3), lehne: 6, arme: [{ zu: punkt([hx, hy + 8], [VX + 172, B - 235], weg(f, 178, 10)), hand: "faust" }, greif([hx, hy], 1 - weg(f, 178, 10), { hand: "faust" })] }).svg;
        } else if (f < 236) {
          const P = MENSCH.gang(f, { von: VX + 262, bis: 2300, y: B, ab: 188, g: G, takt: 6.5, schritt: 22 }), S = MENSCH.antritt({ x: VX + 262, y: B, g: G, blick: 270, arme: [{}, {}] }, { ...P, g: G }, f - 188, 8), h = [S.x - 90, B - 235];
          s += bei(S.x - 170, B, strich("M0,-14L78,-226", 12) + strich("M4,-12L-100,-50", 13) + ring(6, -26, 26, WEISS, 6) + ring(6, -26, 6, INK, 0));
          s += stelle({ ...S, wer: "schiebermuetze", g: G, ...MIENE.ruhig, arme: [{ zu: h, hand: "faust" }, S.arme[1]] }).svg;
        }
      }
      s += this.stativ + bei(MX, 494, form("M-22,-6L-15,34H15L22,-6Z", INK, 4) + `<rect x="-30" y="-66" width="60" height="62" fill="url(#${id})" stroke="${INK}" stroke-width="6"/>` + strich("M-30,-36H30M-10,-66V-4M10,-66V-4", 3), dreh(-8 + feder(f - 56, 3, 1, 4)));
      if (da) s += schlag((f - STELLT) * .8, VX, B - 4, 180, 6, Math.PI * 1.02, Math.PI * 1.98, 34, 6);
      // Beide reden zugleich: zwei Balken, und dazwischen steht der Vergleich
      const balken = (h, u) => strich("M-62,66H62", 6) + kiste(-32, 66 - h * u, 64, h * u, INK, 4);
      s += blase(ZX + 20, B - 556, 190, 186, -120, bahn(f, 0, [REDE, 7, 1.08], [REDE + 7, 5, 1]), balken(132, sanft(lin(f, REDE + 6, 12)))) + blase(VX + 30, B - 556, 190, 186, 100, bahn(f, 0, [REDE, 7, 1.08], [REDE + 7, 5, 1]), balken(44, sanft(lin(f, REDE + 6, 12))));
      const v = bahn(f, 0, [REDE + 20, 6, 1.2], [REDE + 26, 6, 1]);
      if (v > .02) s += bei(MX + 2, B - 700, form("M-62,-66L62,-14V14L-62,66V28L14,0L-62,-28Z", GRUEN, 6), ` scale(${v.toFixed(3)})`);
      setze(this.g, kamera(z, cx, cy, s));
    }
  };
})();

/* ---- 1202 Zahl auf dem Knie ------------------------------------------------------ */
const p120knie = (() => {
  const id = "p120kn", B = 912, G = 6.4, FX = 838, SY = B - 108, NX = 1072, NY = SY - 22, K = .74, TISCH = 566;
  const TAUSCH = 166, KIPPT = 184;
  const rede = (t, s = 0) => .12 + .88 * Math.abs(Math.sin(t * .56 + s) * Math.cos(t * .21 + s));
  /* Neun mit einem Loch, das der Mund ist */
  const neun = (auf_, g) => { const o = 14 + 88 * auf_, u = Math.max(0, o - 74), a = [[-150, -500], [150, -500], [150, 0], [-140, 0], [-140, -84], [44, -84], [44, -196 + u], [-150, -196 + u]], d = zieh(a) + "Z", loch = `M-86,-318H86V${r1(-318 + o)}H-86Z`; let s = ""; for (let i = 6; i > 0; i--) s += `<path d="${d}" transform="translate(${3 * i} ${-1.5 * i})" fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`; return s + `<path d="${d}" fill="${WEISS}" stroke="${INK}" stroke-width="7.500" stroke-linejoin="round"/><path d="${loch}" fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + DING.miene(0, -412, 1.5, { ...g, mb: 0 }, { raster: id, ab: 34 }) + form("M97,-150L52,-176V-124Z", GRUEN, 6) + form("M97,-150L142,-176V-124Z", GRUEN, 6) + kiste(85, -162, 24, 24, GRUEN, 6); };
  const glas = (x, y, w, voll) => bei(x, y, `<g transform="scale(1.35)">` + form("M-25,-40H25L19,40H-19Z", WEISS, 5) + (voll > .05 ? form(`M${r1(-19 - 5 * voll)},${r1(36 - 60 * voll)}H${r1(19 + 5 * voll)}L18,37H-18Z`, `url(#${id}w)`, 0) + strich(`M${r1(-20 - 4 * voll)},${r1(36 - 60 * voll)}H${r1(20 + 4 * voll)}`, 3.5) : "") + "</g>", dreh(w));
  return {
    n: 270,
    baue(svg) {
      [this.g] = lagen(svg, id);
      this.auge = DING.mime(["schlaeft"], [[22, 4, ["staunt", { bx: 0, by: 0 }]], [32, 6, ["froh", { bx: .2 }]], [84, 3, ["staunt", { bx: -.9, by: 0 }]], [96, 6, ["froh", { bx: .2, by: 0 }]], [120, 6, ["angst", { bx: -.6, by: -.2 }]], [152, 6, ["skeptisch", { bx: -.9, by: .1 }]], [TAUSCH, 6, ["ruhig", { bx: -.8, by: .4 }]], [KIPPT - 6, 6, ["selig"]], [214, 6, ["ruhig", { bx: -.9, by: -.2 }]], [240, 8, ["froh", { bx: 0, by: .1 }]]], 4);
    },
    zeige(f) {
      const z = bahn(f, 1.08, [34, 26, 2.25], [98, 22, 1.25], [TAUSCH - 6, 20, 1.17]), cx = bahn(f, 925, [34, 26, 985], [98, 22, 930], [TAUSCH - 6, 20, 950]), cy = bahn(f, 590, [34, 26, 505], [98, 22, 600], [TAUSCH - 6, 20, 512]);
      let s = NATUR.moire(id + "w", f, { tempo: 1 }) + steg(380, 1420, B - 40, B + 34, 46, 22);
      // Wer gerade redet: erst die Zahl, dann die Figur
      const erst = f >= 32 && f < 84 || f >= 97 && f < 122, gurgelt = f >= 124 && f < 152, zweit = f >= KIPPT && f < 252;
      let mz = f < 22 ? 0 : f < 32 ? .15 : erst ? rede(f) : f >= 84 && f < 97 ? .42 : gurgelt ? .34 + .1 * Math.sin(f * 1.4) : f >= KIPPT - 10 && f < KIPPT + 22 ? .3 : zweit ? .1 * rede(f, 2) : .04;
      const wach = weg(f, 20, 8), wipp = (erst ? 4 * Math.sin(f * .37) : 0) + feder(f - 22, 7, .6, 8) + (gurgelt ? 1.6 * Math.sin(f * 1.5) : 0), nw = mische(13, 0, wach) + wipp, nh = -10 * Math.max(0, Math.sin((f - 20) / 9 * Math.PI)) * (f > 20 && f < 29 ? 1 : 0);
      const zu = (a, b) => { const w = nw * Math.PI / 180; return [NX + K * (a * Math.cos(w) - b * Math.sin(w)), NY + nh + K * (a * Math.sin(w) + b * Math.cos(w))]; };
      // Tischchen, Hocker, Koffer der Zahl
      s += strich(`M${TISCH},730V${B - 6}M${TISCH - 44},${B - 4}H${TISCH + 44}`, 9) + kiste(TISCH - 84, 716, 168, 15, WEISS, 5.5);
      s += kiste(1252, B - 112, 150, 104, INK, 5.5) + kiste(1300, B - 130, 54, 20, WEISS, 5) + kiste(1262, B - 84, 130, 8, WEISS, 0) + kiste(1318, B - 92, 18, 24, WEISS, 4);
      s += strich(`M${FX - 62},${SY + 22}L${FX - 82},${B}M${FX + 62},${SY + 22}L${FX + 82},${B}M${FX - 72},${SY + 72}H${FX + 72}`, 9) + kiste(FX - 92, SY + 4, 184, 20, INK, 5);
      // Das Glas: Tisch, ihr Mund, seine Hand, sein Mund
      const mundF = [FX + 66, SY - 350], mundN = zu(-70, -330), tisch = [TISCH + 10, 662], ueber_ = [NX - 130, SY - 170];
      const greift = weg(f, 104, 10) - weg(f, TAUSCH + 2, 10), t1 = weg(f, 114, 12), t2 = weg(f, 150, 13), t3 = weg(f, TAUSCH + 4, 12), t4 = weg(f, 208, 12);
      let gp = punkt(punkt(punkt(punkt(tisch, [mundF[0] - 22, mundF[1] - 6], t1), ueber_, t2), [mundN[0] + 6, mundN[1] - 20], t3), [NX + 10, NY - 100], t4), gw = mische(mische(mische(mische(0, 62, t1), 0, t2), 74, t3), 0, t4);
      const voll = f < 126 ? 1 : f < 150 ? mische(1, .5, (f - 126) / 24) : f < TAUSCH + 16 ? .5 : f < 208 ? mische(.5, 0, klemme((f - TAUSCH - 16) / 22)) : 0;
      const nimmt = weg(f, TAUSCH - 8, 8);
      // Spielkreuz: jetzt führt die Zahl
      const hol = weg(f, TAUSCH + 2, 14), sl = zu(-150, -250), rl = zu(150, -250), arm = (a, e, q) => DING.arm(a, e, q, 8, .6, 13), ruht = zu(-196, -110), tanzt = zweit ? 1 : 0;
      const kr = [FX + 30 + 8 * tanzt * Math.sin(f * .43), SY - 606 - 16 * tanzt * Math.abs(Math.sin(f * .3)) - 26 * Math.exp(-Math.abs(f - KIPPT) / 4)], kreuz = punkt(zu(-120, -60), kr, hol), kw = mische(-70, 0, hol) + 9 * tanzt * Math.sin(f * .3);
      const zieht = weg(f, KIPPT - 3, 6), H0 = [FX - 150, SY - 300 + 34 * tanzt * Math.sin(f * .3)], H1 = [FX + 150, SY - 432 - 34 * tanzt * Math.sin(f * .3)];
      const m = miene(f, [[0, "ruhig"], [22, "froh"], [32, "ruhig"], [84, "ruhig"], [97, "ruhig"], [104, "ruhig"], [152, "froh"], [TAUSCH + 6, "ruhig"], [KIPPT - 2, "staunt"], [252, "staunt"]]);
      if (erst) { m.mund = f % 7 < 3 ? "welle" : f % 14 < 7 ? "gepresst" : "klein"; m.brauen = undefined; } if (f >= 84 && f < 97) m.mund = "gepresst"; if (zweit) m.mund = f % 9 < 5 ? "staunen" : "lachen"; if (f >= 252) m.mund = "gepresst";
      const seh = f < 32 ? [.7, .3] : f < 60 ? [.8, .1] : f < 84 ? [Math.floor(f / 9) % 2 ? .9 : -.1, 0] : f < 97 ? [0, 0] : f < 114 ? [-.8, .3] : f < 152 ? [.6, -.2] : f < KIPPT ? [.9, .3] : f < 214 ? [0, 0] : f < 252 ? [-.9, .2] : [.9, .1];
      const rueck = f >= KIPPT ? feder(f - KIPPT, 5, .5, 8) + 1.6 * (zweit ? Math.sin(f * .5) : 0) : 0, trinkt = t1 - t2, h0 = punkt([FX - 78, SY - 34], [gp[0] - 8, gp[1] + 26], greift);
      const a0 = greift > 0 || f < KIPPT - 3 ? { zu: h0, hand: greift > .4 ? "faust" : "locker", lage: "vorn" } : 0, b0 = punkt([FX - 78, SY - 34], H0, zieht);
      const P = { wer: "lang-gewellt", x: FX, y: B, g: G, blick: 34, sitz: [FX, SY], beine: [{ fuss: [FX + 58, B + 6] }, { fuss: [FX + 172, B - 4] }], lehne: rueck - 2 * trinkt, kopf: { neig: -9 * trinkt + rueck * .8 }, lid: f >= KIPPT && f < 252 ? 0 : MENSCH.lid(f, 7), ...m, seh, arme: [a0 || { zu: b0, hand: "locker", lage: "vorn" }, { zu: punkt(punkt([FX + 98, SY - 40], zu(70, -260), weg(f, 8, 12)), H1, zieht), hand: "locker", lage: "hinten" }] };
      if (f < TAUSCH + 4) P.ding = glas(gp[0], gp[1], gw, voll);
      const S = stelle(P); if (hol > 0) { s += arm(sl, [kreuz[0] + 14, kreuz[1] + 8], -1) + bei(kreuz[0], kreuz[1], kiste(-132, -10, 264, 20, INK, 4) + kiste(-9, -34, 18, 68, INK, 4), dreh(kw)); const da = (a, p) => { const w = kw * Math.PI / 180; return strich(kurve([[kreuz[0] + a * Math.cos(w), kreuz[1] + a * Math.sin(w)], [(kreuz[0] + p[0]) / 2 + (1 - zieht) * 40, (kreuz[1] + p[1]) / 2 + (1 - zieht) * 80], p]), 3.5); }; if (hol > .95) s += da(-122, S.haende[0]) + da(122, S.haende[1]); }
      s += S.svg + (hol > .95 ? strich(`M${ecken([kreuz])}L${r1(FX + 14)},${SY - 526}`, 3.5) : "");
      // Beine der Zahl baumeln, dann sie selbst
      const pend = 7 * Math.sin(f * .16) * (wach > .5 ? 1 : .3); s += [[-62, -1], [50, 1]].map(([a, q]) => { const o = zu(a, -14), kn = [o[0] + 26, o[1] + 34], fu = [kn[0] + 8 + pend * q, kn[1] + 62]; return strich(`M${ecken([o])}Q${r1(o[0] + 24)},${r1(o[1] + 4)} ${ecken([kn])}L${ecken([fu])}`, 8) + bei(fu[0], fu[1], form("M-10,-7H18Q32,-5 32,9H-10Z", INK, 4)); }).join("");
      s += bei(NX, NY + nh, `<g transform="scale(${K})">${neun(mz, this.auge(f))}</g>`, dreh(nw));
      // Blasen, während sie trinkt
      if (f >= 124 && f < 162) s += [0, 1, 2, 3, 4, 5].map(i => { const t = f - 126 - i * 4.5, u = t / 18; if (u < 0 || u > 1) return ""; const o = zu(-40 + 70 * zufall(i * 3), -300); return u > .9 ? schlag(1, o[0] + 60 * u * (zufall(i) - .3), o[1] - 150 * u, 12, 5, 0, PI2 * .8, 10, 4) : ring(o[0] + 60 * u * (zufall(i) - .3) + 5 * Math.sin(t * .5), o[1] - 150 * u, 7 + 9 * zufall(i + 4) * Math.min(1, u * 3), WEISS, 4.5); }).join("");
      if (f >= TAUSCH + 4) s += glas(gp[0], gp[1], gw, voll);
      const rechts = f >= TAUSCH - 8 ? punkt(zu(200, -110), [gp[0] + 22, gp[1] + 14], nimmt) : (erst ? zu(232 + 14 * Math.sin(f * .4), -250 + 40 * Math.sin(f * .33)) : zu(200, -110));
      s += arm(rl, rechts, 1);
      // vordere Hand der Zahl: gestikuliert, nimmt dann das Glas
      const v = erst ? zu(-226, -190 + 36 * Math.sin(f * .29)) : ruht;
      if (hol <= 0) s += arm(sl, v, -1);
      if (f >= 22 && f < 32) s += schlag(f - 22, ...zu(0, -520), 26, 6, Math.PI * 1.1, Math.PI * 1.9, 26, 5);
      if (f >= KIPPT && f < KIPPT + 10) s += schlag(f - KIPPT, FX + 10, SY - 330, 120, 7, Math.PI * .95, Math.PI * 1.7, 30, 6);
      setze(this.g, kamera(z, cx, cy, s));
    }
  };
})();

/* ---- 1204 Zeiger fällt ab ---------------------------------------------------------- */
const p120zeiger = (() => {
  const id = "p120ze", B = 930, G = 5.9, FX = 520, CX = 1130, CY = 560, RA = 226, W7 = 38, POCH = [92, 146], LOS = 160, UNTEN = CY + 96;
  const an = (w, r) => [CX + r * Math.sin(w * Math.PI / 180), CY - r * Math.cos(w * Math.PI / 180)];
  const nadel = (fill = GRUEN) => `<path d="M-11,30L-7,-${RA - 74}L0,-${RA - 50}L7,-${RA - 74}L11,30Z" fill="${fill}" stroke="${fill === GRUEN ? INK : fill}" stroke-width="5" stroke-linejoin="round"/>`;
  return {
    n: 270,
    baue(svg) {
      [this.g] = lagen(svg, id, 1, `<clipPath id="${id}g"><rect x="${CX - 278}" y="${CY - 278}" width="556" height="392"/></clipPath>`);
      this.hand = handZeichnen({ haltung: "tippt", ansicht: "ruecken", an: "zeigefinger", x: 0, y: 0, g: .5, dreh: 78, arm: 1300, strich: 3.4 }).ganz;
      // Kasten, Skala, Staub: alles, was sich nicht bewegt
      let k = kiste(CX - 36, CY + 190, 72, B - CY - 190, WEISS, 5.5) + kiste(CX - 120, B - 22, 240, 26, WEISS, 5.5) + form(`M${CX - 326},${CY - 326}h26v-26h652v556h-26Z`, INK, 5) + kiste(CX - 326, CY - 326, 652, 530, WEISS, 6) + kiste(CX - 284, CY - 284, 568, 404, WEISS, 5) + kiste(CX - 278, CY - 278, 556, 392, INK, 0);
      k += [[-304, -304], [304, -304], [-304, 182], [304, 182]].map(([x, y], i) => ring(CX + x, CY + y, 9, WEISS, 4) + strich("M-5,0H5", 3.5) .replace("<path", `<path transform="translate(${CX + x} ${CY + y}) rotate(${i * 50})"`)).join("");
      k += kiste(CX - 96, CY + 140, 192, 40, WEISS, 4.5) + strich(`M${CX - 76},${CY + 153}H${CX + 76}M${CX - 76},${CY + 167}H${CX + 30}`, 5);
      k += kiste(CX - 332, CY + 62, 12, 48, INK, 5) + kiste(CX - 352, CY + 108, 34, 10, WEISS, 5);
      this.kasten = k;
      this.skala = [...Array(10)].map((_, i) => { const w = -76.5 + i * 17 * 1, a = an(w, RA - 18), b = an(w, RA), c = an(w, RA + 28); return strich(`M${ecken([a])}L${ecken([b])}`, 7, WEISS) + `<text x="${r1(c[0])}" y="${r1(c[1] + 15)}" text-anchor="middle" font-family="'Zilla Slab',serif" font-weight="700" font-size="44" fill="${WEISS}">${i}</text>` + (i < 9 ? [1, 2, 3].map(j => strich(`M${ecken([an(w + j * 4.25, RA - 9)])}L${ecken([an(w + j * 4.25, RA)])}`, 3.5, WEISS)).join("") : ""); }).join("") + strich("M" + [...Array(31)].map((_, i) => ecken([an(-76.5 + i * 5.1, RA)])).join("L"), 4, WEISS);
      this.staub = [...Array(46)].map((_, i) => [CX - 262 + 524 * zufall(i * 3), CY - 262 + 200 * zufall(i * 7 + 1), 2.4 + 2.6 * zufall(i * 5), .3 + .7 * zufall(i * 11)]);
      this.netz = d => strich(`M${CX - 326},${CY - 230}Q${CX - 390},${CY - 210 + d} ${CX - 420},${CY - 326}M${CX - 326},${CY - 270}Q${CX - 356},${CY - 262 + d * .6} ${CX - 372},${CY - 326}M${CX - 326},${CY - 326}L${CX - 392},${r1(CY - 236 + d)}M${CX - 326},${CY - 326}H${CX - 420}`, 3.2);
    },
    zeige(f) {
      const z = bahn(f, .96, [26, 26, 2.05], [198, 22, 1.06]), cx = bahn(f, 900, [26, 26, CX - 16], [198, 22, 880]), cy = bahn(f, 520, [26, 26, CY - 82], [198, 22, 545]);
      const poch = POCH.reduce((s, a) => s + (f >= a ? Math.exp(-(f - a) / 4) * Math.sin((f - a) * 2) : 0), 0);
      let s = steg(200, 1620, B - 36, B + 34, 46, 22);
      // Efeu ist nicht nötig, eine Topfpflanze und Spinnweben genügen für die Jahre
      let k = this.netz(6 * Math.sin(f * .05) + 10 * poch) + this.kasten;
      // Staubschicht auf dem Zifferblatt; wo der Zeiger stand, ist es sauber
      const eins = f >= POCH[0] ? 1 : 0;
      let blatt = this.skala + `<rect x="${CX - 278}" y="${CY - 278}" width="556" height="392" fill="none"/>`;
      const zt = f - LOS, ab = zt >= 0;
      const sauber = `<g transform="translate(${CX} ${CY}) rotate(${W7 + 4.5})">${nadel(WEISS).replace(/fill="[^"]*" stroke="[^"]*"/, `fill="none" stroke="${WEISS}"`)}</g>`;
      if (ab) blatt += sauber.replace('stroke-width="5"', 'stroke-width="4" stroke-dasharray="3 11"');
      // Zeiger: zittert beim ersten Klopfen, hängt beim zweiten herunter und fällt
      const w1 = W7 + 4.5 + (f >= POCH[0] && f < POCH[1] ? 7 * Math.exp(-(f - POCH[0]) / 9) * Math.sin((f - POCH[0]) * 1.1) : 0);
      let w = w1, nx = CX, ny = CY;
      if (f >= POCH[1]) { const t = f - POCH[1], S = 172; if (t < LOS - POCH[1]) { const u = t / (LOS - POCH[1]); w = mische(W7 + 4.5, S, u * u) ; } else { const v = zt; w = S + 14 * Math.exp(-v / 5) * Math.sin(v * .8); if (v > 8) { const q = v - 8, T = 7; if (q < T) { ny = CY + 1.15 * q * q; w = S - 6 * q; } else { const l = q - T; ny = CY + 56 - 26 * Math.abs(Math.sin(l * .32)) * Math.exp(-l / 7); w = mische(130, 91, sanft(l / 12)) + 5 * Math.exp(-l / 6) * Math.sin(l); nx = CX - 20 * sanft(l / 14) - 40 * sanft(l / 14); ny += 28 * sanft(l / 12); nx -= 330 * Math.pow(klemme((f - 188) / 12), 1.6); } } } }
      if (f < 202) blatt += `<g transform="translate(${r1(nx)} ${r1(ny)}) rotate(${r1(w)})">${nadel()}</g>`;
      blatt += ring(CX, CY, ab && zt > 8 ? 9 : 17, WEISS, 5) + (ab && zt > 8 ? "" : ring(CX, CY, 5, INK, 0));
      // Staub rieselt nach jedem Klopfen
      blatt += this.staub.map(([x, y, r, v], i) => { const wann = v < .62 ? POCH[0] : POCH[1], t = f - wann - 3 * v; if (t < 0) return ring(x, y, r, WEISS, 0); const Y = y + 2.4 * v * t + .16 * t * t; return Y > CY + 108 ? ring(x + 6 * Math.sin(i), CY + 109, r, WEISS, 0) : ring(x + 6 * Math.sin(t * .2 + i), Y, r, WEISS, 0); }).join("");
      // Glas: zwei helle Striche als Spiegelung
      blatt += strich(`M${CX + 196},${CY + 40}l52,-70M${CX + 226},${CY + 52}l28,-38`, 4, WEISS);
      k += `<g clip-path="url(#${id}g)">${blatt}</g>`;
      if (f >= LOS + 15 && f < LOS + 26) k += schlag(f - LOS - 15, CX - 40, CY + 104, 40, 6, Math.PI * 1.05, Math.PI * 1.95, 30, 5);
      s += `<g transform="rotate(${(poch * .7).toFixed(3)} ${CX} ${B})">${k}</g>`;
      // Topfpflanze, die schon lange steht
      s += [[-34, -120, -22], [-10, -170, -6], [16, -148, 12], [38, -104, 26]].map(([x, y, w2]) => strich(`M1500,${B - 74}Q${1500 + x * .3},${B - 74 + y * .6} ${1500 + x},${B - 74 + y}q${w2},8 ${w2 * 1.3},44`, 5)).join("") + form(`M1458,${B - 76}H1542L1530,${B}H1470Z`, INK, 5);
      for (const [x, y, w2] of [[1430, B + 12, 20], [1568, B + 14, -30]]) s += bei(x, y, form("M-20,0Q0,-14 20,0Q0,12 -20,0Z", WEISS, 4), dreh(w2));
      // Figur davor: schaut, klopft, hat danach den Zeiger in der Hand
      const hat = f >= 208, fliegt = f >= 197 && f < 208 ? (f - 197) / 11 : -1, hoch = f < 60 ? weg(f, 10, 12) * (1 - weg(f, 50, 10)) : 0, zeigt = weg(f, 204, 12) - weg(f, 232, 12), versteckt = weg(f, 236, 10);
      const m = miene(f, [[0, "ruhig"], [14, "skeptisch"], [200, "staunt"], [222, "ernst"], [238, "ruhig", { mund: "klein" }]]);
      const h0 = [FX + 128, B - 66 * G], hv = [FX - 62, B - 34 * G], hp = punkt(h0, hv, versteckt), P = { wer: "vollbart", x: FX, y: B, g: G, blick: bahn(f, 70, [234, 14, 18]), lehne: 6 * hoch + 3 * zeigt, lid: f > 238 ? MENSCH.lid(f, 2) : MENSCH.lid(f, 5), ...m, seh: f < 200 ? [.9, -.1] : f < 214 ? [.7, .2] : f < 224 ? [1, -.2] : f < 236 ? [.7, .2] : f < 250 ? [-.8, -.8] : [.7, -.8] };
      if (fliegt >= 0) s += bei(mische(CX - 330, FX + 150, fliegt), mische(CY + 84, B - 66 * G, fliegt) - 70 * Math.sin(fliegt * Math.PI), `<g transform="translate(0 40) scale(.92)">${nadel()}</g>`, dreh(mische(-90, 8, fliegt)));
      P.arme = hat ? [{ zu: hp, hand: "faust", lage: versteckt > .5 ? "hinten" : "vorn" }, {}] : [greif(f < 60 ? [FX + 122, B - 60 * G] : [FX + 128, B - 66 * G], f < 60 ? hoch : weg(f, 192, 14), { hand: "zeigen", lage: "vorn" }), {}];
      if (hat) { const Z = bei(hp[0], hp[1], `<g transform="translate(0 40) scale(.92)">${nadel()}</g>`, dreh(mische(8 + 4 * Math.sin(f * .3), 34, versteckt))); if (versteckt > .5) s += Z + stelle(P).svg; else { P.ding = Z; s += stelle(P).svg; } } else s += stelle(P).svg;
      if (f >= 240) { const t = (f - 240) / 22; for (let i = 0; i < 2; i++) { const u = t - i * .45; if (u > 0) s += bei(FX + 96 + 46 * u + 8 * Math.sin(u * 7), B - 79 * G - 84 * Math.min(u, 1.1), note(1), dreh(8 * Math.sin(u * 5))); } }
      // die große Hand
      if (f > 58 && f < 200) { const da = weg(f, 62, 18) - weg(f, 168, 18), aus = POCH.reduce((q, a) => q + (f > a - 12 && f < a ? Math.sin(Math.min(1, (f - a + 12) / 12) * Math.PI) * (f < a - 5 ? 1 : 1) * 46 : f >= a && f < a + 12 ? 26 * Math.sin((f - a) / 12 * Math.PI) : 0), 0), HX = CX - 188, HY = CY - 34; s += bei(HX - 620 * (1 - da) - aus - 18 * (1 - weg(f, 82, 8)), HY + 120 * (1 - da) - aus * .2, this.hand); for (const a of POCH) if (f >= a && f < a + 9) s += schlag(f - a, HX + 6, HY, 20, 7, -Math.PI * .6, Math.PI * .6, 26, 4); }
      setze(this.g, kamera(z, cx, cy, s));
    }
  };
  function note(g) { return `<ellipse cx="0" cy="0" rx="12" ry="9" transform="rotate(-18)" fill="${INK}"/>` + strich("M11,-4V-48q4,13 18,18", 4.5); }
})();

/* ---- 1205 Hustender Automat --------------------------------------------------------- */
const p120husten = (() => {
  const id = "p120hu", B = 912, G = 5.5, FX = 452, MX = 1160, BR = 540, OB = 268, HU = [82, 98, 122], LEGT = 170, FRAGT = 188, RUECKT = 208, ZU = 232, TX = 752, TY = 700;
  const zz = (t, x, y, g, w, fill = GRUEN, sy = 1) => `<text transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(1 ${sy.toFixed(3)})" y="${r1(g * .33)}" text-anchor="middle" font-family="'Zilla Slab',serif" font-weight="700" font-size="${g}" fill="${fill}" stroke="${INK}" stroke-width="9" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
  const hand = (x, y, w, q = 1) => bei(x, y, `<path d="M-24,-14C-26,-34 22,-38 30,-14C36,8 26,28 0,28C-22,28 -30,10 -24,-14Z" fill="${WEISS}" stroke="${INK}" stroke-width="5.5"/><path d="M-20,-16C-30,-30 -22,-46 -10,-42C0,-38 -2,-24 -4,-16" fill="${WEISS}" stroke="${INK}" stroke-width="5.500" stroke-linecap="round"/>`, dreh(w) + (q < 0 ? " scale(-1 1)" : ""));
  const arm = (a, m, e, w, q) => DING.rohr(kurve([a, m, e]), 30, 5.5) + ring(...a, 24, WEISS, 5.5) + hand(e[0], e[1], w, q);
  return {
    n: 270,
    baue(svg) {
      [this.g] = lagen(svg, id, 1, `<clipPath id="${id}p"><rect x="${-206}" y="${-144}" width="412" height="288"/></clipPath>`);
      this.ges = DING.mime(["ruhig", { bx: 0, by: -.9 }], [[30, 6, ["froh", { bx: 0, by: -.6 }]], [48, 5, ["ruhig", { bx: 0, by: .2, mb: 10 }]], [62, 5, ["skeptisch", { bx: 0, by: .5 }]], [70, 6, ["kneift", { rot: 1, mb: 14 }]], [HU[0], 2, ["kneift", { mo: 1.1, mb: 18, mk: 0 }]], [HU[0] + 6, 6, ["angst", { mo: 0, mk: -.4, rot: 1 }]], [HU[1] - 5, 4, ["kneift", { rot: 1 }]], [HU[1], 2, ["kneift", { mo: 1.2, mb: 18, mk: 0 }]], [HU[1] + 6, 6, ["angst", { mo: 0, mk: -.4, rot: 1, bx: -.8 }]], [HU[2] - 12, 8, ["kneift", { rot: 1, mb: 8, mk: 0 }]], [HU[2], 2, ["kneift", { mo: 1.5, mb: 24, mk: 0, wange: .8 }]], [HU[2] + 8, 6, ["verlegen", { bx: -.4, by: .9 }]], [148, 8, ["froh", { bx: -.9, by: .7 }]], [LEGT + 6, 8, ["selig"]], [FRAGT + 8, 6, ["skeptisch", { bx: -1, by: 0 }]], [RUECKT - 4, 6, ["ruhig", { bx: -1, by: .8 }]], [RUECKT + 12, 6, ["froh", { bx: -1, by: 0 }]]], 3);
    },
    zeige(f) {
      const z = bahn(f, .98, [54, 22, 1.72], [146, 20, 1.12], [ZU + 2, 26, 1.24]), cx = bahn(f, 905, [54, 22, 1120], [146, 20, 890], [ZU + 2, 26, 850]), cy = bahn(f, 520, [54, 22, 470], [146, 20, 560], [ZU + 2, 26, 560]);
      let s = steg(210, 1560, B - 36, B + 36, 46, 22);
      const hust = HU.reduce((q, a, i) => q + (f >= a ? [.6, .75, 1.3][i] * Math.exp(-(f - a) / 4) * Math.cos((f - a) * .9) : 0), 0), holt = HU.reduce((q, a, i) => q + (f > a - 12 && f < a ? Math.sin((f - a + 12) / 12 * Math.PI / 2) * [.6, .7, 1.4][i] : 0), 0), kaut = weg(f, 40, 6) - weg(f, 62, 6), ruett = (weg(f, 62, 8) - weg(f, HU[2], 4)) * Math.sin(f * 2.3) * 2.4;
      const sy = 1 - .03 * hust + .02 * holt + .014 * kaut * Math.sin(f * 1.3), kipp = -3.2 * hust + 1.6 * holt;
      // Papier läuft von oben hinein
      const ende = mische(-420, OB + 40, Math.pow(klemme((f - 6) / 40), 1.5));
      if (f < 46) { let p = kiste(MX - 66, -500, 132, 0, WEISS, 0); const u = -500, o = ende < OB ? 1 : 1; p = kiste(MX - 66, u, 132, ende < -400 ? OB + 20 - u : OB + 20 - u, WEISS, 5); const yo = Math.max(ende, -420); p = kiste(MX - 66, yo, 132, OB + 24 - yo, WEISS, 5); for (let i = 0; i < 18; i++) { const y = ((i * 46 + f * 22) % 828) - 420; if (y > yo + 14 && y < OB) p += strich(`M${MX - 46},${y}H${MX - 46 + 92 * (.45 + .55 * zufall((i * 46 - f * 0) % 97))}`, 7); } s += p; }
      // Automat
      const sh = [0, 0];
      let m = [[-BR / 2 + 30], [BR / 2 - 100]].map(([x]) => kiste(x, -46, 70, 40, WEISS, 5.5)).join("");
      m += kiste(-BR / 2, OB - B, BR, B - OB - 42, INK, 6) + kiste(-96, OB - B - 24, 192, 26, WEISS, 5.5) + kiste(-78, OB - B - 16, 156, 9, INK, 0);
      const bau_ = 46 * holt * (f > HU[2] - 14 ? 1.1 : .7) + 10 * kaut * Math.max(0, Math.sin(f * 1.3)), py = OB - B + 208;
      let ge = `<path d="M-206,-144H206C${206 + bau_ * .3},-60 ${206 + bau_},-10 ${206 + bau_},50C${206 + bau_},110 206,130 206,144H-206C-206,130 ${-206 - bau_},110 ${-206 - bau_},50C${-206 - bau_},-10 ${-206 - bau_ * .3},-60 -206,-144Z" fill="${WEISS}" stroke="${INK}" stroke-width="5.500"/>`;
      ge += DING.miene(0, -34, 2.35, this.ges(f), { raster: id, ab: 34, mund: 46, w: 7 });
      const ro = f < ZU ? 0 : f < ZU + 9 ? Math.pow((f - ZU) / 9, 2) : 1 - .06 * Math.abs(Math.sin((f - ZU - 9) * .5)) * Math.exp(-(f - ZU - 9) / 4);
      if (ro > 0) { const h = 288 * ro; ge += `<g clip-path="url(#${id}p)">` + kiste(-206, -144 - 288 + h, 412, 288, WEISS, 5.5) + [...Array(8)].map((_, i) => strich(`M-206,${r1(-144 + h - 36 * i)}H206`, 5)).join("") + kiste(-46, -144 + h - 30, 92, 18, INK, 0) + "</g>" + `<rect x="-206" y="-144" width="412" height="288" fill="none" stroke="${INK}" stroke-width="5.500"/>`; }
      m += bei(0, py, ge) + kiste(-224, py - 162, 448, 324, "none", 0);
      m += strich(`M-222,${py + 182}H40M-222,${py + 202}H-40`, 6, WEISS) + [0, 1, 2].map(i => ring(120 + i * 44, py + 192, 13, WEISS, 0)).join("");
      // Brusttasche, aus der das Tuch schaut
      const tasche = [-150, py + 262], zieht = weg(f, 136, 12); m += (zieht < .3 ? form(`M${tasche[0] - 40},${tasche[1] + 4}L${tasche[0] - 18},${tasche[1] - 38}L${tasche[0]},${tasche[1] - 12}L${tasche[0] + 22},${tasche[1] - 34}L${tasche[0] + 40},${tasche[1] + 4}Z`, WEISS, 4.5) : "") + kiste(tasche[0] - 54, tasche[1], 108, 74, INK, 0) + strich(`M${tasche[0] - 54},${tasche[1]}h108v74h-108Z`, 5, WEISS);
      s += `<g transform="translate(${r1(MX + ruett)} ${B}) rotate(${r1(kipp)}) scale(1 ${sy.toFixed(4)})">${m}</g>`;
      // Tischchen
      s += strich(`M${TX},${TY + 10}V${B}M${TX - 56},${B}H${TX + 56}`, 10) + kiste(TX - 122, TY, 244, 16, WEISS, 5.5);
      // Tuch: aus der Tasche, ausgebreitet, auf dem Tisch
      const Tp = [MX + tasche[0], B + tasche[1]], liegt = weg(f, 146, 14), auf_ = weg(f, 150, 12), tuch = [mische(Tp[0], TX, liegt), mische(Tp[1] - 30, TY - 4, liegt) - 70 * Math.sin(liegt * Math.PI)];
      if (zieht >= .3) { const b = mische(26, 104, auf_), d = mische(44, 0, auf_), wv = 6 * Math.sin(f * .7) * (1 - auf_); s += bei(tuch[0], tuch[1], form(`M${-b},${-d}Q0,${-d - 10 + wv} ${b},${-d}L${b * .92 + 10 * auf_},${mische(40, 62, auf_)}L${b * .3},${mische(52, 34, auf_) + wv}L0,${mische(66, 92, auf_)}L${-b * .34},${mische(50, 34, auf_)}L${-b * .92 - 10 * auf_},${mische(42, 62, auf_) - wv}Z`, WEISS, 5) + strich(`M${-b + 14},${mische(26, 40, auf_)}L${-b * .34},${mische(34, 16, auf_)}L0,${mische(48, 70, auf_)}L${b * .3},${mische(34, 16, auf_)}L${b - 14},${mische(26, 40, auf_)}`, 3.5)); }
      // Ziffer: hinter der Faust, in der Hand, aufs Tuch
      const mund = [MX - 10, B + py + 88], FA = [MX - 40, B + py + 176], hoch = weg(f, 70, 10) - weg(f, 128, 12), traegt = weg(f, 152, 14), los = weg(f, LEGT, 12);
      const steht = [TX, TY - 50], zw = f >= RUECKT ? mische(9, 0, weg(f, RUECKT, 5)) : 9;
      const Hr = punkt(punkt([MX - BR / 2 + 6, B - 160], [mund[0] - 14, mund[1] + 26], hoch), [MX - 160, B + py + 190], weg(f, 128, 12) * (1 - traegt)), Hl0 = punkt(Hr, [TX + 46, TY - 86], traegt), rueck = weg(f, RUECKT - 10, 8) - weg(f, RUECKT + 6, 10);
      let Hl = punkt(Hl0, [MX - BR / 2 - 44, B - 236], los); Hl = punkt(Hl, [TX + 66, TY - 50], rueck); if (hoch > .9) Hl[0] += 12 * hust;
      const Zp = f < HU[2] + 2 ? null : f < LEGT ? [Hl[0] - 34, Hl[1] - 40 + 76 * traegt * 1] : [steht[0], steht[1]];
      const druck = f >= LEGT ? 1 - .18 * Math.exp(-(f - LEGT) / 3) * Math.cos((f - LEGT) * .9) : 1;
      if (Zp) { const u = klemme((f - HU[2] - 2) / 6); s += f < LEGT ? zz(4, mische(mund[0], Zp[0], u), mische(mund[1], Zp[1], u), 118, 20 * (1 - traegt) + 9 * traegt, GRUEN) : bei(steht[0], TY - 4, `<g transform="scale(1 ${druck.toFixed(3)})">${zz(4, 0, -44, 118, zw)}</g>`); }
      // Arme: links trägt und hustet in die Faust, rechts holt das Tuch
      const S1 = [MX - BR / 2 + 4, B - 330], S2 = [MX + BR / 2 - 4, B - 330];
      const tuchH = [tuch[0] + mische(10, 44, liegt), tuch[1] + mische(4, -24, liegt)], Hz = punkt(f < 136 ? punkt([MX + BR / 2 + 46, B - 190], [Tp[0] + 10, Tp[1] - 26], weg(f, 124, 12)) : tuchH, [MX + BR / 2 + 46, B - 190], weg(f, 162, 14));
      s += arm(S2, [(S2[0] + Hz[0]) / 2 + 60, (S2[1] + Hz[1]) / 2 + 70], Hz, -10, -1) + arm(S1, [mische((S1[0] + Hl[0]) / 2 - 50, (S1[0] + Hl[0]) / 2 - 10, los), (S1[1] + Hl[1]) / 2 + 60], Hl, f < 128 ? 20 : -20, 1);
      HU.forEach((a, i) => { if (f >= a && f < a + 10) s += schlag(f - a, mund[0] - 20, mund[1], [60, 66, 96][i], 7, Math.PI * .7, Math.PI * 1.3, 44, 6); if (f >= a && f < a + 22) s += [0, 1, 2].map(j => { const t = f - a; return bei(mund[0] - 60 - t * (9 + 4 * j) * [.7, .8, 1.1][i], mund[1] - 30 + j * 26 + .5 * t * t - 6 * t * (j === 1 ? 1 : .4), kiste(-7, -5, 14, 10, WEISS, 3.5), dreh(t * 24 * (j - 1.4))); }).join(""); });
      // Die Figur wartet, bekommt ihre Ziffer und fragt nach
      const wind = HU.reduce((q, a, i) => q + (f >= a + 3 ? [.3, .4, 1][i] * Math.exp(-(f - a - 3) / 6) : 0), 0), beugt = weg(f, FRAGT - 10, 12), arg = weg(f, FRAGT + 2, 10) - weg(f, ZU + 8, 12);
      const mi = miene(f, [[0, "ruhig"], [58, "skeptisch"], [HU[2] + 2, "staunt"], [150, "ruhig"], [LEGT, "ratlos"], [FRAGT, "ratlos"], [ZU + 6, "staunt"], [ZU + 18, "ernst"]]);
      s += stelle({ wer: "runde-brille", x: FX, y: B, g: G, blick: 66, lehne: -11 * wind + 9 * beugt - 5 * weg(f, ZU + 4, 8), lid: MENSCH.lid(f, 4), ...mi, seh: f < 58 ? [.6, -.7] : f < 150 ? [1, -.1] : f < FRAGT ? [.9, .7] : f < ZU + 14 ? [1, -.2] : [.9, .7], arme: [greif([FX + 150, B - 50 * G], arg, { hand: "offen", lage: "vorn" }), {}] }).svg;
      s += blase(FX + 66, B - 101 * G + 34, 128, 120, 30, bahn(f, 0, [FRAGT, 6, 1.1], [FRAGT + 6, 5, 1]), `<text y="36" text-anchor="middle" font-family="'Zilla Slab',serif" font-weight="700" font-size="104" fill="${INK}">?</text>`, 5.5);
      if (f >= RUECKT + 1 && f < RUECKT + 9) s += schlag(f - RUECKT, TX - 30, TY - 60, 34, 4, Math.PI * .8, Math.PI * 1.2, 16, 4.5);
      setze(this.g, kamera(z, cx, cy, s));
    }
  };
})();

/* ---- 1206 Kaffee aus Zahlen ----------------------------------------------------------- */
const p120kaffee = (() => {
  const id = "p120ka", B = 912, TH = 636, G = 5.7, FX = 520, MX = 1080, MB = 500, MO = 214, NX = 962, STILL = 92, ERST = 104, LETZT = 146, RAUS = 158, HOLT = 172, TRINKT = 188, AB = 206, KOMMA = 240;
  const zz = (t, x, y, g, w, fill = WEISS) => `<text transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})" y="${r1(g * .33)}" text-anchor="middle" font-family="'Zilla Slab',serif" font-weight="700" font-size="${g}" fill="${fill}" stroke="${INK}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
  /* Ziffern im Becher, von unten nach oben; [x, y, Ziffer, Drehung] zur Mitte des Rands */
  const HAUF = [[-30, 10], [-6, 14], [20, 12], [36, 6], [-36, -8], [-16, -6], [8, -8], [30, -10], [-26, -26], [-2, -26], [22, -28], [-14, -44], [12, -46], [-2, -64]].map(([x, y], i) => [x, y, [7, 3, 1, 4, 5, 2, 9, 7, 4, 6, 3, 1, 5, 8][i], (zufall(i * 7) - .5) * 110]);
  const fallt = i => i < 3 ? ERST + i * 9 : i === 13 ? LETZT : 128 + (i - 3) * 1.5;
  const becher = (innen, u = 1) => innen + form("M-50,0H50L40,104H-40Z", WEISS, 5.5) + strich("M-46,26H46", 4) + form("M-24,46H16V66Q16,80 -4,80Q-24,80 -24,66Z", INK, 0) + strich("M16,52q14,0 10,12q-4,8 -12,6", 4.5);
  return {
    n: 270,
    baue(svg) { [this.g] = lagen(svg, id); },
    zeige(f) {
      const z = bahn(f, 1.0, [30, 50, 1.12], [STILL, 14, 2.45], [LETZT + 6, 20, 1.18], [AB + 2, 16, 2.0], [KOMMA - 10, 14, 1.5]), cx = bahn(f, 890, [30, 50, 920], [STILL, 14, 975], [LETZT + 6, 20, 850], [AB + 2, 16, 660], [KOMMA - 10, 14, 800]), cy = bahn(f, 540, [STILL, 14, 500], [LETZT + 6, 20, 530], [AB + 2, 16, 455], [KOMMA - 10, 14, 490]);
      // Der Automat brummt immer stärker, dann ist es still
      const br = f < 16 ? 0 : f < STILL ? .2 + 1.1 * klemme((f - 16) / 72) ** 1.4 : 0, rx = br * 7 * Math.sin(f * 2.5), ry = -br * 9 * Math.abs(Math.sin(f * 1.27)), rw = br * 1.5 * Math.sin(f * 1.9), spuckt = [0, 1, 2].reduce((q, i) => q + (f >= ERST + i * 9 ? Math.exp(-(f - ERST - i * 9) / 3) * Math.cos((f - ERST - i * 9) * 1.1) : 0), 0) + (f >= 128 && f < 150 ? .5 * Math.sin(f * 2.4) : 0) + (f >= KOMMA ? .7 * Math.exp(-(f - KOMMA) / 3) : 0);
      let s = steg(210, 1560, B - 36, B + 36, 46, 22) + kiste(700, TH, 800, 24, WEISS, 6) + kiste(724, TH + 24, 752, B - TH - 30, WEISS, 6) + strich(`M974,${TH + 24}V${B - 6}M1226,${TH + 24}V${B - 6}`, 4) + [930, 1018, 1270].map(x => kiste(x - 5, TH + 120, 10, 46, INK, 0)).join("");
      let m = kiste(-MB / 2, MO - TH, MB, TH - MO - 14, WEISS, 6) + kiste(-MB / 2 + 24, -16, 60, 16, INK, 0) + kiste(MB / 2 - 84, -16, 60, 16, INK, 0) + kiste(-MB / 2 - 14, MO - TH - 28, MB + 28, 32, INK, 5) + kiste(-150, MO - TH - 92, 190, 64, WEISS, 5.5) + strich(`M-132,${MO - TH - 74}H22`, 4);
      // Nische, Auslauf, Tasten, Zeichen
      m += kiste(NX - MX - 92, -232, 184, 216, INK, 5) + kiste(NX - MX - 34, -236, 68, 34, WEISS, 5) + kiste(NX - MX - 17, -204, 34, 20, WEISS, 5) + strich([...Array(7)].map((_, i) => `M${NX - MX - 78 + i * 26},-10h14`).join(""), 5);
      m += kiste(40, -372, 168, 200, INK, 5) + [0, 1, 2].map(i => kiste(62, -354 + i * 58, 40, 40, WEISS, 0) + strich(`M120,${-340 + i * 58}H${186 - i * 16}M120,${-326 + i * 58}H${164 + i * 8}`, 5, WEISS)).join("") + `<g transform="translate(-116 -322) scale(.9)">${form("M-34,-22H34V8Q34,34 0,34Q-34,34 -34,8Z", WEISS, 6) + strich("M34,-14q24,0 18,18q-6,14 -20,10M-14,-34q-8,-12 0,-22M10,-34q-8,-12 0,-22", 5)}</g>` + kiste(60, -130, 130, 16, INK, 0) + kiste(60, -98, 130, 16, INK, 0);
      if (br > .3) for (let i = 0; i < 5; i++) { const u = ((f * .05 + i / 5) % 1); if (f - u * 20 > 40) m += bei(-90 + 40 * i * .7 + 30 * u * (i - 2), MO - TH - 100 - 120 * u, form("M-20,8c-14,-2 -12,-20 2,-20c4,-14 26,-12 28,0c14,2 12,20 -2,20Z", WEISS, 5), `scale(${(.5 + 1.1 * Math.sin(u * Math.PI)).toFixed(2)})`); }
      const Mg = q => `<g transform="translate(${r1(MX + rx)} ${r1(TH + ry - 2 * spuckt)}) rotate(${rw.toFixed(2)}) scale(1 ${(1 + .012 * spuckt).toFixed(4)})">${q}</g>`;
      s += Mg(m);
      if (br > .35) s += [-1, 1].map(q => [0, 1].map(i => strich(`M${MX + q * (MB / 2 + 40 + i * 26) + rx * 2},${360 + i * 20}q${q * 14},30 0,60t0,60`, 5.5)).join("")).join("");
      // Schieber bringt den Becher heraus
      const aus = weg(f, RAUS, 12), bx0 = mische(NX, 748, aus), zunge = bx0 + 60; s += aus > 0 ? kiste(bx0 - 62, TH - 14, NX - bx0 + 70, 14, WEISS, 5) : "";
      // Becher: steht, wird gehoben, gekippt, abgestellt
      const da = weg(f, 6, 1), hebt = weg(f, HOLT, 14) - weg(f, AB + 8, 12), kipp = weg(f, TRINKT - 4, 10) - weg(f, AB, 10), klapper = br * 3 * Math.sin(f * 3.1), mund = [FX + 100, B - 76 * G];
      const by0 = TH - 14 - 104, bx = mische(bx0, mund[0] - 14 + 26 * (1 - kipp), hebt) + klapper + (aus > 0 || f < RAUS ? rx * .3 : 0), by = mische(by0, mund[1] - 6 + 30 * (1 - kipp), hebt) + ry * .35, bw = -56 * kipp + klapper * .6;
      let inn = "", flug = ""; HAUF.forEach(([x, y, t, w], i) => {
        const a = fallt(i), n = f - a; if (n < 0) return; if (i === 13 && f >= TRINKT + 4) return;
        if (f >= TRINKT + 2 && i >= 8) return;
        const T = 9, y0 = TH - 188, u = klemme(n / T); const X = mische(0, x, u), Y = mische(y0 - by0, y, u * u), st = zz(t, X, Y + (n > T ? -7 * Math.abs(Math.sin((n - T) * .6)) * Math.exp(-(n - T) / 4) : 0), i === 13 ? 50 : 42, w * u + 200 * (1 - u), i === 13 ? GRUEN : WEISS); if (n < T) flug += bei(bx0, by0, st); else inn += st; });
      if (f >= KOMMA + 1) { /* das Komma landet in der leeren Nische */ const n = f - KOMMA - 1, u = klemme(n / 12), yy = mische(TH - 188, TH - 30, u * u) - (u >= 1 ? 16 * Math.abs(Math.sin((n - 12) * .4)) * Math.exp(-(n - 12) / 5) : 0); flug += bei(NX + 10 * u, yy - 22, form("M-16,-22H16V10L0,34H-12L-4,10H-16Z", WEISS, 5), dreh(300 * (1 - u) + 14)); }
      const bech = bei(bx, by, becher(inn), dreh(bw));
      const lau = f - RAUS - 12; // ein letztes Wölkchen, mehr Wärme ist nicht
      // Figur: bestellt Kaffee, wartet, trinkt, hat etwas im Bart
      const drueckt = weg(f, 2, 7) - weg(f, 14, 10), nimmt = weg(f, HOLT - 12, 12) - weg(f, AB + 20, 12), staunt = f >= AB, wipp = f >= 40 && f < STILL ? 2.5 * Math.sin(f * .5) : 0;
      const mi = miene(f, [[0, "froh"], [44, "ruhig"], [70, "skeptisch"], [STILL + 4, "ruhig"], [LETZT + 14, "ratlos"], [HOLT, "ruhig"], [TRINKT, "ruhig"], [AB, "ernst"], [AB + 22, "ruhig", { mund: "gerade" }], [KOMMA + 12, "skeptisch"]]);
      const ha = nimmt > 0 ? [bx - 46, by + 58] : [FX + 190, B - 62 * G];
      const P = { wer: "zwirbelbart", x: FX, y: B, g: G, blick: bahn(f, 72, [AB, 12, 48]), lehne: 9 * drueckt + 6 * nimmt * (1 - hebt) - 9 * kipp + wipp * .5, kopf: { neig: -10 * kipp }, lid: f >= TRINKT && f < AB ? 1 : MENSCH.lid(f, 3), ...mi, seh: f < 16 ? [.9, .3] : f < 150 ? [.9, 0] : f < HOLT ? [.8, .5] : f < AB ? [.8, .4] : f < AB + 4 ? [0, 0] : f < KOMMA - 6 ? [1, .8] : f < KOMMA + 16 ? [1, .1] : [1, .8], arme: [nimmt > 0 ? greif(ha, nimmt, { hand: "faust", lage: "vorn" }) : greif([FX + 172, B - 66 * G], drueckt, { hand: "zeigen", lage: "vorn" }), {}] };
      const S = stelle(P);
      if (hebt > 0) { P.ding = bech; s += stelle(P).svg; } else s += bech + S.svg;
      s += flug;
      if (lau >= 0 && lau < 26) s += strich(`M${bx + 4},${by - 96 - lau * 1.2}q${8 * Math.sin(lau * .3)},-12 0,-24`, 4.5 * (1 - lau / 34));
      // Ziffern verschwinden beim Schluck, die Acht bleibt im Bart hängen
      if (f >= TRINKT + 2 && f < TRINKT + 16) s += [0, 1, 2, 3].map(i => { const u = klemme((f - TRINKT - 2 - i * 2.5) / 6); return u <= 0 || u >= 1 ? "" : zz([4, 6, 3, 1][i], mische(mund[0] + 26, mund[0] - 26, u), mische(mund[1] - 34, mund[1] - 4, u), 36, 140 * u); }).join("");
      if (f >= AB - 2) { const n = f - AB, w = 26 * Math.exp(-n / 26) * Math.sin(n * .33) + 3 * Math.sin(f * .1), bp = [FX + 92, B - 80.5 * G]; s += bei(bp[0], bp[1], strich("M-4,-4q14,-2 10,8", 5) + zz(8, 2, 34, 54, 0, GRUEN), dreh(w)); }
      if (f >= KOMMA + 13 && f < KOMMA + 21) s += schlag(f - KOMMA - 13, NX + 10, TH - 26, 26, 5, Math.PI * 1.1, Math.PI * 1.9, 18, 5).replace(/stroke="#000[^"]*"/g, `stroke="${WEISS}"`);
      // bestellt war das
      s += blase(FX + 40, B - 100 * G + 22, 150, 140, 40, bahn(f, 0, [4, 6, 1.1], [10, 5, 1], [30, 8, 0]), `<g transform="translate(-6 14)">${form("M-34,-22H34V8Q34,34 0,34Q-34,34 -34,8Z", INK, 5) + strich("M34,-14q24,0 18,18q-6,14 -20,10M-14,-34q-8,-12 0,-22M10,-34q-8,-12 0,-22", 5)}</g>`, 5.5);
      setze(this.g, kamera(z, cx, cy, s));
    }
  };
})();

/* ---- 1207 See auf dem Tieflader ------------------------------------------- */
const p120see = (() => {
  const B = 900, G = 4.8, id = "p120se", SX = 800, SY = 866, RX = 262, FX = 336, EX = 478, LADE = 1372, DECK = 768, AN = 92, HAKT = 104, OBEN = 152, FORT = 172;
  /* Boot, Schilf und ein Steg im See; alles schwankt mit dem Wasser */
  const boot = (f, a) => bei(30, -8 + 3 * Math.sin(f * .09 + a), form("M-58,-26H62L44,6H-42Z", WEISS, 5) + strich("M-50,-12H54", 3) + strich("M-6,-26V-112", 6) + form("M-1,-110L46,-44H-1Z", WEISS, 4.5), dreh(2.4 * Math.sin(f * .07 + a)));
  const schilf = f => [[150, 0, 96], [168, 8, 122], [186, 2, 84], [204, 10, 108], [-196, -10, 74], [-180, -4, 96]].map(([x, y, h], i) => { const b = 5 * Math.sin(f * .06 + i); return strich(`M${x},${y - 12}Q${x + b * .3},${y - h * .6} ${r1(x + b)},${y - h}`, 4.5) + bei(x + b, y - h, kiste(-5, -26, 10, 30, INK, 3), dreh(b * 1.4)); }).join("");
  const see = (f, { scholle = 0, wank = 0, a = 0 } = {}) => {
    let s = "";
    if (scholle) s += `<path d="M${-RX - 22},0C${-RX},74 ${-RX * .6},96 -40,92C${RX * .5},98 ${RX},70 ${RX + 22},0Z" fill="url(#${id})" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>` + [[-170, 56, 15], [-60, 72, 11], [90, 66, 17], [190, 48, 12], [10, 78, 7]].map(([x, y, r]) => ring(x, y, r, WEISS, 4)).join("") + strich("M-120,82q-8,16 4,28M44,90q12,12 4,26M150,74q2,14 12,20", 4);
    s += `<ellipse cx="0" cy="0" rx="${RX + 22}" ry="68" fill="${WEISS}" stroke="${INK}" stroke-width="5.5"/><ellipse cx="0" cy="2" rx="${RX - 6}" ry="55" fill="url(#${id}w)" stroke="${INK}" stroke-width="4.5"/>`;
    const l = [0, 1, 2].map(i => { const u = ((f * .5 + i * 40) % 120) / 120, x = [-120, 96, -40][i], y = [14, 24, -26][i]; return strich(`M${r1(x - 34 * u - 8)},${y}q${r1(17 * u + 4)},${r1(-5 - wank)} ${r1(34 * u + 8)},0t${r1(34 * u + 8)},0`, 3); }).join("");
    return s + l + schilf(f) + boot(f * (1 + wank * .1), a);
  };
  const rad = (x, w, r = 40) => bei(x, B - r + 14, ring(0, 0, r, INK, 5) + ring(0, 0, r * .52, WEISS, 0) + strich(`M${-r * .4},0H${r * .4}M0,${-r * .4}V${r * .4}`, 4), dreh(w));
  /* Tieflader, x: Mitte der Ladefläche; das Führerhaus steht rechts */
  const lader = (x, f, wippt) => {
    const w = (x - LADE) / 40 * 57.3; let s = "";
    s += kiste(x - 300, DECK, 602, 34, INK, 5) + strich(`M${x - 292},${DECK + 17}H${x + 292}`, 4, WEISS) + eck([[x - 300, DECK], [x - 300, DECK + 34], [x - 356, B + 6], [x - 366, B - 2]], WEISS, 5);
    s += bei(x + 330, DECK + wippt, form("M-34,40V-196Q-34,-206 -24,-206H96L160,-92V40Z", INK, 6) + form("M26,-182H88L134,-96H26Z", WEISS, 4) + `<clipPath id="${id}f"><path d="M28,-180H87L131,-98H28Z"/></clipPath><g clip-path="url(#${id}f)">${stelle({ wer: "schirmmuetze", x: 66, y: 62, g: 2.5, blick: bahn(f, 285, [FORT - 12, 12, 435]) % 360, strich: 4, ...MIENE.ruhig, arme: [{}, {}] }).svg}</g>` + strich("M12,-196V30M26,-62H50", 4, WEISS) + kiste(150, -46, 18, 26, WEISS, 4) + kiste(-34, -246, 14, 60, WEISS, 5));
    s += [-170, -78, 14, 250, 420].map(q => rad(x + q, w)).join("");
    return s;
  };
  const trommel = (x, w) => bei(x + 262, DECK - 30, ring(0, 0, 30, WEISS, 5) + strich("M-20,0H20M0,-20V20", 5) + ring(0, 0, 7, INK, 0), dreh(w));
  return {
    n: 272,
    baue(svg) { [this.g] = lagen(svg, id); this.steg = steg(60, 1990, B - 78, B + 48, 60, 22); },
    zeige(f) {
      const kam = weg(f, 206, 30), z = mische(1.08, 1.6, kam), cx = mische(978, 560, kam), cy = mische(640, 690, kam);
      // Der Lader setzt zurück, lädt und fährt davon
      const lx = f < FORT ? mische(2560, LADE, fahrt(f, 34, AN - 34, .3)) : LADE + 1500 * Math.pow(lin(f, FORT, 62), 1.9), bremst = feder(f - AN, 7, .7, 6) + feder(f - OBEN, 9, .8, 6), zieht = sanft(lin(f, HAKT, OBEN - HAKT)), hebt = sanft(lin(f, HAKT, 20));
      const voll = f >= HAKT, px = f < OBEN ? mische(SX, LADE, Math.pow(zieht, 1.15)) : lx, auf = DECK - 92, py = f < OBEN ? mische(SY, auf, Math.min(hebt * .72 + .28 * zieht, 1)) + 5 * Math.sin(f * .9) * zieht * (1 - zieht) * 4 : auf - Math.abs(feder(f - OBEN, 9, .8, 6)), neig = f < OBEN ? -9 * Math.sin(Math.PI * Math.min(zieht * 1.4, 1)) : f >= FORT ? -2.2 * Math.sin(Math.PI * lin(f, FORT, 24)) : 0;
      let s = NATUR.moire(id + "w", f, { tempo: 1.2 }) + this.steg + bei(SX, SY, see(f));
      if (f > 34 && f < 240) {
        s += lader(lx, f, bremst);
        const tx = lx + 262, ty = DECK - 30, ziel = [px + RX + 14, py + 2], wirft = lin(f, AN + 2, HAKT - AN - 4), seil = f < AN + 2 ? 0 : wirft, e = f < HAKT ? [mische(tx - 34, SX + RX + 14, sanft(seil)), mische(ty, SY, seil * seil) - 90 * Math.sin(Math.PI * seil)] : ziel;
        const w = (f < HAKT ? -seil : -1 + zieht) * 700;
        if (voll) s += bei(px, py, see(f, { scholle: 1, wank: 3 * (1 - lin(f, OBEN, 30)), a: 0 }), dreh(neig));
        if (seil > 0 && f < OBEN + 4) s += strich(f < HAKT ? kurve([[tx, ty - 26], [(tx + e[0]) / 2, (ty + e[1]) / 2 - 20 + 30 * seil], e]) : `M${tx},${ty - 26}L${ecken([e])}`, 5) + bei(...e, strich("M16,-4H2Q-14,-4 -14,8T0,18", 7));
        s += trommel(lx, w);
        // Spanngurt über den See
        const gurt = sanft(lin(f, OBEN + 4, 10));
        if (gurt > 0) { const P = [[px + 64, DECK + 6], [px + 60, auf + 66], [px + 52, auf - 66], [px + 46, auf - 60]], d = kurve([[px + 118, DECK + 8], [px + 122, auf + 40], [px + 104, auf - 30], [px + 92, auf - 64]]); s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="28" pathLength="1" stroke-dasharray="${gurt.toFixed(3)} 2"/><path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="18" pathLength="1" stroke-dasharray="${gurt.toFixed(3)} 2"/>` + (gurt > .98 ? kiste(px + 103, auf + 34, 34, 26, WEISS, 4.5) : ""); }
      }
      if (f >= HAKT && f < HAKT + 26) s += [0, 1, 2, 3, 4].map(i => { const t = f - HAKT - 3 - i * 2; return t < 0 || t > 16 ? "" : DING.tropfen(SX - 200 + i * 96 + t * 2, SY + 30 - 9 * t + .75 * t * t, 9, 3.5); }).join("");
      // Die Figur löffelt den See in den Eimer
      const T = 34, zyk = f < 68 ? f % T : f < HAKT + 6 ? Math.min(f - 68, 16) : 16, u1 = sanft(lin(zyk, 0, 9)), u2 = sanft(lin(zyk, 12, 11)), kipp = f < 68 || zyk < 23 ? sanft(lin(zyk, 23, 5)) * (1 - sanft(lin(zyk, 30, 4))) : 0;
      const ueber_ = [EX + 34, 716], tief = [SX - RX - 26, 806], hand = punkt(punkt(ueber_, tief, u1), [ueber_[0] - 14, ueber_[1] - 6], u2), ruht = sanft(lin(f, HAKT + 4, 14)), H1 = punkt(hand, [FX + 172, 694], ruht);
      H1[1] -= 26 * Math.sin(Math.PI * u2) * (1 - ruht);
      const voller = f < HAKT + 10 ? (zyk > 10 && zyk < 26) || f >= 84 : f < 250, lw = mische(mische(26, 4, ruht), 78, kipp) + 30 * weg(f, 244, 6);
      const loeffel = arm => bei(arm[0][0], arm[0][1], strich("M-26,-6L44,4", 6) + `<ellipse cx="60" cy="7" rx="21" ry="11" fill="${WEISS}" stroke="${INK}" stroke-width="5" transform="rotate(8 60 7)"/>` + (voller ? `<path d="M44,3Q60,-9 77,8Z" fill="url(#${id}w)" stroke="${INK}" stroke-width="3.5"/>` : ""), dreh(lw));
      const folgt = f >= HAKT && f < 200 ? klemme((px - 700) / 900) : 0;
      const m = miene(f, [[0, "ruhig", { seh: [.7, .8] }], [58, "ruhig", { seh: [.9, 0] }], [74, "ruhig", { seh: [1, -.1], brauen: "hoch" }], [HAKT, "staunt", { seh: [1, .5] }], [OBEN, "staunt", { seh: [1, -.2] }], [192, "ratlos", { seh: [.9, -.2] }], [206, "staunt", { seh: [.8, .7], mund: "o" }], [226, "ratlos", { seh: [.7, .9] }], [252, "ernst", { seh: [0, 0], mund: "schief", brauen: "hoch" }]]);
      const P = { wer: "dutt", x: FX, y: B, g: G, blick: mische(78, 52, weg(f, 226, 14)), sitz: [FX - 6, 790], lehne: 10 + 13 * Math.max(u1 - u2, 0) * (1 - ruht) - 8 * ruht, kopf: { neig: 8 - 8 * ruht + 7 * weg(f, 226, 12) * (1 - weg(f, 250, 8)) }, beine: [{ fuss: [FX + 92, B] }, { fuss: [FX + 124, B - 14] }], ...m, lid: MENSCH.lid(f, 5), arme: [{ zu: H1, hand: "faust" }, { zu: [FX + 74, 742], hand: "locker" }] };
      s += eck([[FX - 74, 800], [FX + 50, 800], [FX + 50, 820], [FX - 74, 820]], WEISS, 5) + strich(`M${FX - 60},822L${FX + 30},${B}M${FX + 36},822L${FX - 54},${B}`, 8);
      const S = stelle({ ...P, ding: "@@" });
      s += stelle({ ...P, ding: loeffel(S.haende) }).svg;
      // Eimer, dazu die fallenden Tropfen
      s += form(`M${EX - 44},806H${EX + 52}L${EX + 40},${B + 6}H${EX - 32}Z`, WEISS, 5.5) + `<ellipse cx="${EX + 4}" cy="806" rx="48" ry="11" fill="${INK}" stroke="${INK}" stroke-width="5"/>` + strich(`M${EX - 42},812Q${EX + 4},884 ${EX + 50},812`, 4);
      for (const t0 of [26, 60]) { const t = f - t0; if (t >= 0 && t < 9) s += DING.tropfen(EX + 12, 742 + t * t * .8, 9, 3.5); }
      const td = f - 252; if (td >= 0 && td < 10) s += DING.tropfen(S.haende[0][0] + 54, S.haende[0][1] + 52 + td * td, 9, 3.5);
      setze(this.g, kamera(z, cx, cy, s));
    }
  };
})();

/* ---- 1208 Bibliothek im Karton ----------------------------------------------------- */
const p120karton = (() => {
  const id = "p120kt", RAD = Math.PI / 180, plus = RAUM.plus, CB = 270, CH = 420, CT = 430, T0 = -34, T1 = 46, TH = 116, STEH = [-74, 0, -34];
  const AUF = 108, S0 = 128, S1 = 154, KNALL = 166, GEHT = 170, PST = 232;
  /* Schnittlinie der Tür: links hoch, oben, rechts hinunter */
  const RITZ = [[T0, 0], [T0, TH], [T1, TH], [T1, 0]], LG = [TH, T1 - T0, TH], lgS = LG.reduce((a, b) => a + b, 0);
  const ritz = u => { let r = u * lgS; const l = [RITZ[0]]; for (let i = 0; i < 3; i++) { const t = Math.min(1, r / LG[i]); l.push(RITZ[i].map((v, k) => mische(v, RITZ[i + 1][k], t))); r -= LG[i]; if (r <= 0) break; } return l; };
  /* Zeichen auf dem Karton in Maßen der Seite */
  const pfeil = (x, y, g) => ({ p: [[-16, 0], [16, 0], [16, 70], [40, 70], [0, 118], [-40, 70], [-16, 70]].map(([a, b]) => [x + a * g, y + b * g]), zu: true, fuell: INK, w: 3 });
  const kelch = (x, y, g) => [{ p: [[-34, 116], [34, 116], [30, 74], [6, 56], [6, 12], [28, 0], [-28, 0], [-6, 12], [-6, 56], [-30, 74]].map(([a, b]) => [x + a * g, y + b * g]), zu: true, fuell: WEISS, w: 5 }, RAUM.lin([[x - 32 * g, y + 92 * g], [x + 32 * g, y + 92 * g]], 5)];
  const hellS = `url(#${id})`, aussen = w => {
    w.quader([-660, 440], [-14, 0], [-250, 560]);
    w.quader([-CB, CB], [0, CH], [0, CT], { ohne: "uo", seite: { l: hellS }, deko: { v: [RAUM.feld(24, 24, 2 * CB - 48, CH - 48, "none", 3.5), pfeil(412, 262, .92), pfeil(476, 262, .92), ...kelch(100, 262, .92), RAUM.feld(178, 250, 176, 118, WEISS, 5), RAUM.lin([[196, 340], [310, 340]], 7), RAUM.lin([[196, 318], [334, 318]], 5), RAUM.lin([[196, 298], [288, 298]], 5), ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ p: [[196 + i * 13, 262], [200 + i * 13 + (i % 3) * 2, 262], [200 + i * 13 + (i % 3) * 2, 284], [196 + i * 13, 284]], zu: true, fuell: INK, w: 0 }))], l: [pfeil(CT / 2 - 40, 250, .92), pfeil(CT / 2 + 40, 250, .92), RAUM.feld(24, 24, CT - 48, CH - 48, "none", 3.5)] } });
    // Haus
    const hx = [-560, -340], hz = [30, 210], hh = 128, fi = 196, m = [(hx[0] + hx[1]) / 2, 90, 120], dx = 12;
    w.quader(hx, [0, hh], hz, { ohne: "uo", deko: { v: [RAUM.feld(26, 0, 44, 88, INK, 5), { p: [[60, 40], [63, 40], [63, 44], [60, 44]], zu: true, fuell: WEISS, w: 0 }, RAUM.feld(104, 44, 40, 44, WEISS, 5), RAUM.lin([[124, 44], [124, 88]], 4), RAUM.lin([[104, 66], [144, 66]], 4), RAUM.feld(162, 44, 40, 44, WEISS, 5), RAUM.lin([[182, 44], [182, 88]], 4), RAUM.lin([[162, 66], [202, 66]], 4)], r: [RAUM.feld(64, 44, 50, 44, WEISS, 5), RAUM.lin([[89, 44], [89, 88]], 4)] } });
    const v = hz[0] - 14, h = hz[1] + 14, mz = 120, l = hx[0] - dx, r = hx[1] + dx;
    w.flaeche([[l, hh - 4, v], [r, hh - 4, v], [r, fi, mz], [l, fi, mz]], { innen: m, deko: [1, 2, 3].map(i => RAUM.lin([[l, hh + 17 * i, v + 26 * i], [r, hh + 17 * i, v + 26 * i]], 3.5)) });
    w.flaeche([[l, hh - 4, h], [r, hh - 4, h], [r, fi, mz], [l, fi, mz]], { innen: m });
    w.flaeche([[hx[1], hh, hz[0]], [hx[1], hh, hz[1]], [hx[1], fi - 4, mz]], { innen: m }); w.flaeche([[hx[0], hh, hz[0]], [hx[0], hh, hz[1]], [hx[0], fi - 4, mz]], { innen: m });
    w.quader([-420, -392], [150, 226], [140, 166]);
    w.quader([-350, -344], [0, 44], [-60, -54]); w.quader([-364, -330], [44, 64], [-66, -48], { fuell: INK });
  };
  /* Innen: ein Gang zwischen Regalen, tiefer als der Karton */
  const innen = w => {
    w.quader([-420, 420], [-2, 0], [0, 1500], { deko: { o: [...Array(7)].map((_, i) => RAUM.lin([[360 + i * 20, 0], [360 + i * 20, 1500]], 3)) } });
    w.flaeche([[-420, 0, 1500], [420, 0, 1500], [420, 420, 1500], [-420, 420, 1500]], { innen: [0, 100, 1600] });
    for (const q of [-1, 1]) for (let b = 0; b < 12; b++) {
      const z0 = 20 + b * 88 + (b > 3 ? 40 : 0), L = 80, X = [q * 92, q * 128].sort((a, c) => a - c), d = [];
      for (let e = 0; e < 5; e++) { const y = 14 + e * 48; d.push(RAUM.feld(5, y, L - 10, 42, INK, 0)); let u = 7; for (let i = 0; u < L - 14 && i < (b < 5 ? 12 : 7); i++) { const br = (b < 5 ? 5 : 9) + 5 * zufall(b * 31 + e * 7 + i + (q > 0 ? 99 : 0)), ho = 26 + 13 * zufall(b * 17 + e * 5 + i * 3 + q); d.push(RAUM.feld(u, y, br, ho, WEISS, b < 5 ? 3 : 2.4)); if (b < 3 && br > 7) d.push(RAUM.lin([[u + 2.5, y + ho - 8], [u + br - 2.5, y + ho - 8]], 3)); u += br + (zufall(b + e * 9 + i * 13) > .86 ? 9 : 1.2); } }
      w.quader(X, [0, 258], [z0, z0 + L], { deko: { [q < 0 ? "r" : "l"]: d } });
    }
  };
  /* Weg durch die Tür: ein Bogen, nach Länge abgetastet */
  const BOGEN = (() => { const P = [[STEH[0], STEH[2]], [2, -58], [34, 60], [-42, 196]], l = []; let s = 0; for (let i = 0; i <= 60; i++) { const t = i / 60, c = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3], p = [0, 1].map(k => c.reduce((a, v, j) => a + v * P[j][k], 0)); if (i) s += Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]); l.push([...p, s]); } return l; })(), LANG = BOGEN[60][2];
  const pfad = s => { let i = 0; while (i < 59 && BOGEN[i + 1][2] < s) i++; const a = BOGEN[i], b = BOGEN[i + 1], u = (s - a[2]) / (b[2] - a[2]), v = RAUM.eins([b[0] - a[0], 0, b[1] - a[1]]); return { ort: [mische(a[0], b[0], u), 0, mische(a[1], b[1], u)], vor: v, hoch: [0, 1, 0] }; };
  return RAUM.film(id, 270, function (f, hell, dunkel, S) {
    const ort = RAUM.bahn(f, [[0, [-30, 66, -262]], [22, [-34, 68, -270]], [96, [-430, 236, -1010]], [116, [-430, 240, -1015]], [150, [24, 72, -300]], [180, [10, 72, -266]], [204, [14, 76, -190]], [236, [12, 84, 4]], [266, [10, 82, 26]]]), ziel = RAUM.bahn(f, [[0, [-48, 62, 0]], [22, [-50, 64, 0]], [96, [-118, 176, 100]], [116, [-118, 180, 100]], [150, [-14, 62, 0]], [180, [2, 62, 60]], [236, [0, 68, 330]], [266, [0, 66, 360]]]);
    const drin = ort[2] > -8, K = RAUM.auge({ ort, ziel }, { F: 1250, mass: 4.6 });
    let s = "";
    // Figur: liest, schaut hoch, schneidet, geht hinein
    const W0 = [-6, 0, 236], G0 = RAUM.geht(f, { pfad, lang: LANG, ab: GEHT, takt: 6, schritt: 28, lauf: true }), laeuft = f >= GEHT && !G0.da;
    const u = klemme((f - S0) / (S1 - S0)), L = ritz(u), sp = L[L.length - 1], schneid = weg(f, S0 - 12, 11) - weg(f, S1 + 1, 11);
    // Messer am langen Stiel: Die Hand folgt der Klinge
    const KH = [[-60, 82], [-68, 28], [-30, 62], [-32, 48]], ge = u * lgS, ks = ge < LG[0] ? [0, ge / LG[0]] : ge < LG[0] + LG[1] ? [1, (ge - LG[0]) / LG[1]] : [2, (ge - LG[0] - LG[1]) / LG[2]], zh = KH[ks[0]].map((v, i) => mische(v, KH[ks[0] + 1][i], sanft(ks[1]))), dl = Math.hypot(zh[0] - sp[0], zh[1] - sp[1]) || 1, kurzer = Math.min(dl, 88), HM = [sp[0] + (zh[0] - sp[0]) / dl * kurzer, sp[1] + (zh[1] - sp[1]) / dl * kurzer, -26];
    const blick = f < GEHT ? RAUM.bahn(f, [[0, 26], [24, 30], [44, 150], [S0 - 14, 160], [S0, 152], [S1, 148], [KNALL, 146], [GEHT, 118]]) : bahn(f, 170, [G0.ende - 2, 10, 158]), bb = blick * RAD, vor = [Math.sin(bb), 0, -Math.cos(bb)], seit = [Math.cos(bb), 0, Math.sin(bb)];
    const wo = f < S0 - 14 ? STEH : f < GEHT ? plus(STEH, [0, 0, 0]) : [-42, 0, 196], O = laeuft ? G0.ort : f < GEHT ? STEH : wo, ort_ = (v, sr, h) => plus(plus(plus(O, vor, v), seit, sr), [0, h, 0]);
    const zuck = f >= PST + 6 ? feder(f - PST - 6, 3, .5, 8) : 0, liest = 1 - weg(f, 26, 14), m = miene(f, [[0, "ruhig"], [26, "staunt"], [S0 - 14, "ernst"], [KNALL, "staunt"], [GEHT + 6, "froh"], [PST + 6, "ernst"]]);
    const zettel = (P, g) => { const h = P.haende[1]; return f < 100 ? bei(h[0], h[1], kiste(-9 * g, -15 * g, 15 * g, 20 * g, WEISS, K.w(g, 5)) + strich(`M${-6 * g},${-10 * g}h9M${-6 * g},${-10 * g}h${9 * g}M${-6 * g},${-6 * g}h${7 * g}M${-6 * g},${-2 * g}h${8 * g}`, K.w(g, 4)), dreh(-8)) : ""; };
    const stiel = () => { if (schneid <= .02) return ""; const ruhe = ort_(4, -19, 24), H3 = schneid >= 1 ? HM : RAUM.mix(ruhe, HM, schneid), hebtz = schneid >= 1 ? [sp[0], sp[1], -1] : RAUM.mix(plus(ruhe, [16, 86, 0]), [sp[0], sp[1], -1], schneid), d = RAUM.eins(plus(hebtz, H3, -1)), kl = plus(hebtz, d, -13); return K.linie([plus(H3, d, kurzer - 102), kl], 12) + K.linie([kl, hebtz], 13) + K.linie([kl, hebtz], 5, WEISS); };
    const FIG = laeuft ? { ...G0, wer: "bob-mit-pony", ...m } : { wer: "bob-mit-pony", blick, ...m, lid: MENSCH.lid(f, 5), kopf: { neig: 9 * liest - 9 * (weg(f, 34, 12) - weg(f, S0 - 14, 12)) }, lehne: 8 * schneid * (sp[0] > 0 ? 1 : .4) - 5 * zuck, seh: f < 26 ? [.4, .8] : undefined, arme: f < GEHT ? [greif(HM, schneid, { hand: "faust" }), f < 100 ? greif(ort_(17, 5, 56), mische(1, .5, weg(f, 34, 14)), { hand: "faust" }) : {}] : [{}, {}] };
    const mann = K => (O[2] > 0 ? "" : stiel()) + RAUM.mensch(K, O, { ...FIG, ding: (P, g) => zettel(P, g) });
    // Innenraum mit Pult
    const raum = () => {
      const w = new RAUM.Welt(), mehr = [], P0 = [24, 0, 356], auf_ = weg(f, PST - 14, 10), pst = weg(f, PST - 8, 11);
      w.quader([-34, 62], [0, 46], [300, 334], { fuell: INK, deko: { v: [{ ...RAUM.feld(8, 8, 80, 30, "none", 4), farbe: WEISS }] } }); w.quader([-38, 66], [46, 50], [296, 338]);
      w.quader([-28, -4], [50, 55], [306, 324]); w.quader([-26, -6], [55, 59], [307, 323], { fuell: GRUEN });
      mehr.push([P0, K => RAUM.mensch(K, P0, { wer: "dutt", blick: 352, ...miene(f, [[0, "ruhig"], [PST - 8, "ernst"]]), seh: auf_ > .5 ? [-.4, 0] : [0, 1], kopf: { neig: 10 * (1 - auf_) }, lid: auf_ > .5 ? MENSCH.lid(f, 8) : 0, arme: [greif([18, 70, 340], pst, { hand: "zeigen" }), {}] })]);
      if (O[2] > 0) mehr.push([plus(O, [0, 30, 0]), mann]);
      return RAUM.fest(S, "innen", innen).malen(K) + w.malen(K, mehr);
    };
    if (drin) return raum() + (f >= PST - 1 && f < PST + 9 ? (([x, y, g]) => schlag(f - PST + 1, x, y, 9 * g, 6, Math.PI * 1.1, Math.PI * 1.9, 7 * g, 5))(K.p([20, 104, 340])) : "");
    for (const [x, y, z, b, i] of [[-760, 420, 900, 190, 0], [-60, 560, 1000, 230, 1], [560, 400, 900, 200, 2], [-330, 330, 900, 150, 1]]) if (K.tief([x, y, z]) > 60) { const [a, c, k] = K.p([x, y, z]); if (a > -500 && a < 2420 && c < 700) s += NATUR.wolke(a + .3 * f, c, b * k, { form: i, strich: 5 }); }
    // Klappen oben am Karton
    const auf2 = f < AUF ? 0 : mische(0, 1, sanft((f - AUF) / 9)) + .1 * feder(f - AUF - 9, 1, .6, 7), ruck = f >= AUF ? 0 : f > AUF - 8 ? .03 * Math.sin(f * 2.6) : 0, a1 = (158 * auf2 + 60 * ruck) * RAD, w = new RAUM.Welt(), kl = 128;
    aussen(w);
    const q = (a, b, c, d) => w.flaeche([a, b, c, d]);
    q([-CB, CH, 0], [CB, CH, 0], [CB, CH + kl * Math.sin(a1), kl * Math.cos(a1)], [-CB, CH + kl * Math.sin(a1), kl * Math.cos(a1)]);
    q([-CB, CH, CT], [CB, CH, CT], [CB, CH + kl * Math.sin(a1), CT - kl * Math.cos(a1)], [-CB, CH + kl * Math.sin(a1), CT - kl * Math.cos(a1)]);
    q([-CB, CH, 0], [-CB, CH, CT], [-CB + kl * Math.cos(a1), CH + kl * Math.sin(a1), CT], [-CB + kl * Math.cos(a1), CH + kl * Math.sin(a1), 0]);
    q([CB, CH, 0], [CB, CH, CT], [CB - kl * Math.cos(a1), CH + kl * Math.sin(a1), CT], [CB - kl * Math.cos(a1), CH + kl * Math.sin(a1), 0]);
    s += w.malen(K);
    // Tür: erst der Schnitt, dann fällt das Stück Pappe nach innen
    const P3 = ([x, y]) => [x, y, -.5], ku = f < S1 + 4 ? 0 : Math.min(1, ((f - S1 - 4) / (KNALL - S1 - 4)) ** 2), kw = 90 * ku * RAD - (f >= KNALL ? .06 * Math.abs(Math.sin((f - KNALL) * .5)) * Math.exp(-(f - KNALL) / 4) : 0);
    if (f >= S1 + 4) { const pt = RITZ.map(p => K.p([p[0], p[1], 0])), d = "M" + ecken(pt).replace(/ /g, "L") + "Z"; const kl2 = new RAUM.Welt(); kl2.flaeche([[T0, 1, 0], [T1, 1, 0], [T1, 1 + TH * Math.cos(kw), TH * Math.sin(kw)], [T0, 1 + TH * Math.cos(kw), TH * Math.sin(kw)]]);
      s += `<clipPath id="${id}t"><path d="${d}"/></clipPath><g clip-path="url(#${id}t)">${raumOhne(O[2] > 0)}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
      function raumOhne(mitFig) { const alles = raum(); return alles.replace("</g>", "</g>") + (mitFig ? "" : "") + (ku < 1 || !mitFig ? kl2.malen(K) : ""); } }
    else if (u > 0) s += K.linie(L.map(P3), 7);
    if (f >= KNALL && f < KNALL + 16) { const [x, y, g] = K.p([6, 2, -6]); s += staub(f - KNALL, x - 44 * g, y, .3 * g, 5, 15) + staub(f - KNALL, x + 44 * g, y, .3 * g, 5, 15); }
    if (f >= AUF + 4 && f < AUF + 14) for (const x of [-CB, 0, CB]) { const [a, c, g] = K.p([x, CH + 60, 0]); s += schlag(f - AUF - 4, a, c - 40 * g, 40 * g, 5, Math.PI * 1.15, Math.PI * 1.85, 34 * g, 5); }
    return s + (O[2] > 0 ? "" : mann(K));
  });
})();

/* ---- 1209 Menü in hundert Gängen ------------------------------------------ */
/* Raum: Speisesaal vor der Wand bei z = 60, dahinter die Küche; Einheiten wie bei der Figur (97 hoch) */
const p120menue = (() => {
  const GX = -58, TY = 41, WZ = 60, T0 = 118, T1 = 222, KX = 236, KY = 56, N = 97, ABST = 40, KZ = 236;
  const kreis3 = (x, y, z, r, n = 16) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i * PI2 / n), y + r * Math.sin(i * PI2 / n), z]);
  const oval = (K, p, r, fill, w = 5) => { const [x, y, m] = K.p(p), k = klemme((K.ort[1] - p[1]) / Math.max(K.tief(p), 1), .1, .9); return `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r * m)}" ry="${r1(r * m * k)}" fill="${fill}" stroke="${INK}" stroke-width="${r1(K.w(m, w))}"/>`; };
  /* Fähnchen am Spieß: die Nummer des Gangs */
  const fahne = (K, p, nr, hoch, gruen) => { const [x, y, m] = K.p(p), h = hoch * m, w = K.w(m), b = 15 * m; return strich(`M${r1(x)},${r1(y)}V${r1(y - h - 11 * m)}`, w * .8) + `<path d="M${r1(x)},${r1(y - h - 11 * m)}h${r1(b * (nr > 99 ? 1.5 : 1.15))}v${r1(11 * m)}h${r1(-b * (nr > 99 ? 1.5 : 1.15))}Z" fill="${gruen ? GRUEN : WEISS}" stroke="${INK}" stroke-width="${r1(w * .8)}" stroke-linejoin="round"/>` + (m > .55 ? zahltext(nr, x + b * (nr > 99 ? .75 : .57), y - h - 6.6 * m, 10.5 * m) : ""); };
  const teller = (K, p, nr, voll) => { const [x, y, m] = K.p(p); return oval(K, p, 17, WEISS) + oval(K, [p[0], p[1] + .4, p[2]], 10.5, WEISS, 3) + (voll ? `<path d="M${r1(x - 6 * m)},${r1(y)}q${r1(1 * m)},${r1(-8 * m)} ${r1(6 * m)},${r1(-8 * m)}t${r1(6 * m)},${r1(8 * m)}Z" fill="${INK}"/>` + (nr ? fahne(K, [p[0] + 1, p[1] + 6, p[2]], nr, 3) : "") : nr ? fahne(K, [p[0] + 12, p[1], p[2]], nr, 3) : ""); };
  const haube = (K, p, nr) => { const [x, y, m] = K.p(p); if (m < .16) return ""; const w = K.w(m), r = 15 * m, fern = m < .55; return oval(K, p, 17.5, WEISS) + `<path d="M${r1(x - r)},${r1(y)}C${r1(x - r)},${r1(y - 18 * m)} ${r1(x - 7 * m)},${r1(y - 21 * m)} ${r1(x)},${r1(y - 21 * m)}S${r1(x + r)},${r1(y - 18 * m)} ${r1(x + r)},${r1(y)}Q${r1(x)},${r1(y + 5 * m)} ${r1(x - r)},${r1(y)}Z" fill="${INK}" stroke="${INK}" stroke-width="${r1(w)}"/>` + (fern ? "" : strich(`M${r1(x - 10 * m)},${r1(y - 5 * m)}Q${r1(x - 9.5 * m)},${r1(y - 13 * m)} ${r1(x - 4 * m)},${r1(y - 16 * m)}`, w, WEISS)) + ring(x, y - 23 * m, 2.6 * m, WEISS, r1(w * .7)) + fahne(K, [p[0] + 13, p[1], p[2] - 6], nr, 21, nr === 4); };
  const saal = (w, R, D, auf) => {
    const wand = (a, b, c, d, k, deko = []) => w.flaeche([[a, c, WZ], [b, c, WZ], [b, d, WZ], [a, d, WZ]], { fuell: PAPIER, kanten: k, deko: deko.map(e => ({ ...e, p: e.p.map(q => [q[0], q[1], WZ]) })) }), F = false;
    wand(-900, T0, 0, 330, [true, true, F, F], [RAUM.feld(-250, 92, 100, 76, WEISS, 4.5), { p: [[-240, 102], [-206, 140], [-190, 122], [-172, 146], [-160, 102]], zu: true, fuell: R, w: 3.5 }]); wand(T1, 900, 0, 330, [true, F, F, true]); wand(T0, T1, 172, 330, [true, F, F, F]);
    w.flaeche([[-900, 0, -420], [900, 0, -420], [900, 0, WZ], [-900, 0, WZ]], { innen: [0, -9, 0], w: 4 });
    // Schwingtür: zwei schwarze Flügel mit Bullauge
    for (const q of [0, 1]) { const a = auf * 100 * RAUM.RAD, X = u => q ? T1 - u * Math.cos(a) : T0 + u * Math.cos(a), Z = u => WZ + 1 + u * Math.sin(a), P = (u, y) => [X(u), y, Z(u)]; w.flaeche([P(0, 0), P(51, 0), P(51, 172), P(0, 172)], { fuell: INK, deko: [{ p: Array.from({ length: 18 }, (_, i) => P(27 + 13 * Math.cos(i * PI2 / 18), 122 + 13 * Math.sin(i * PI2 / 18))), zu: true, fuell: R, w: 4 }, { p: [P(27, 60), P(48, 60), P(48, 74), P(27, 74)], zu: true, fuell: WEISS, w: 3 }, { p: [P(51, 0), P(51, 172)], w: 4, farbe: WEISS }] }); }
    // Tisch mit Tuch
    const X = [GX - 74, GX + 74], Z = [-74, -14]; w.quader(X, [0, TY], Z, { deko: { v: [RAUM.lin([[0, 10], [148, 10]], 3), RAUM.lin([[30, 10], [24, 36]], 3), RAUM.lin([[118, 10], [124, 36]], 3)], r: [RAUM.lin([[0, 10], [60, 10]], 3)] } });
  };
  const kueche = (w, R) => {
    const E = KZ + N * ABST + 80, L = 96, RR = 330, I = [200, 100, 1000];
    w.flaeche([[L, 0, WZ + 2], [RR, 0, WZ + 2], [RR, 0, E], [L, 0, E]], { innen: [200, -9, 1000], w: 4, fuell: WEISS, deko: Array.from({ length: 26 }, (_, i) => ({ p: [[L, 0, 100 + i * i * 6 + i * 40], [RR, 0, 100 + i * i * 6 + i * 40]], w: 2.5 })) });
    w.flaeche([[L, 0, WZ + 2], [L, 230, WZ + 2], [L, 230, E], [L, 0, E]], { innen: [L - 9, 100, 1000], w: 4, fuell: WEISS, deko: [{ p: [[L, 120, WZ + 2], [L, 120, E]], w: 3 }, { p: [[L, 126, WZ + 2], [L, 126, E]], w: 3 }] });
    w.flaeche([[RR, 0, WZ + 2], [RR, 230, WZ + 2], [RR, 230, E], [RR, 0, E]], { innen: [RR + 9, 100, 1000], w: 4, fuell: `url(#p120me)`, deko: [{ p: [[RR, 120, WZ + 2], [RR, 120, E]], w: 3 }] });
    w.quader([KX - 30, KX + 30], [0, KY], [KZ - 34, E], { deko: { v: [RAUM.feld(6, 6, 48, 44, "none", 3)] } });
    for (let i = 0; i < 16; i++) w.ding([KX, 190, KZ + 60 + i * 190], K => { const [x, y, m] = K.p([KX, 168, KZ + 60 + i * 190]); if (m < .2) return ""; const w1 = K.w(m); return strich(`M${r1(x)},${r1(y - 16 * m)}V${r1(y - 70 * m)}`, w1 * .8) + `<path d="M${r1(x - 7 * m)},${r1(y - 18 * m)}H${r1(x + 7 * m)}L${r1(x + 20 * m)},${r1(y)}H${r1(x - 20 * m)}Z" fill="${INK}" stroke="${INK}" stroke-width="${r1(w1)}" stroke-linejoin="round"/>`; });
  };
  return RAUM.film("p120me", 272, function (f, R, D) {
    const ort = RAUM.bahn(f, [[0, [16, 84, -262]], [128, [18, 84, -270]], [168, [128, 92, -170]], [196, [170, 100, 40]], [226, [176, 112, 118]], [268, [180, 118, 128]]]), ziel = RAUM.bahn(f, [[0, [10, 62, 0]], [128, [12, 64, 0]], [166, [166, 76, 90]], [196, [206, 66, 400]], [226, [212, 60, 420]], [268, [212, 58, 420]]]);
    const K = RAUM.auge({ ort, ziel }, { F: 1300, mass: 4 }), auf = bahn(f, 0, [162, 12, 1.06], [174, 12, .97], [186, 10, 1]), w = new RAUM.Welt(), mehr = [];
    saal(w, R, D, auf); if (auf > .01) kueche(w, R);
    /* ---- Gast ---- drei Gänge, Lob, Abgang */
    const MITTE = [GX, TY, -46], GANG = [0, 34, 66], iss = GANG.map(a => [a + 9, a + 17, a + 24]), hoch = MENSCH.weich(lin(f, 92, 14)), gehtAb = 134;
    const biss = iss.reduce((s, [a, b, c]) => s + sanft(lin(f, a, b - a)) * (1 - sanft(lin(f, b + 2, c - b))), 0), gang = f < 27 ? 0 : f < 61 ? 1 : 2, leer = f >= iss[gang][0] + 2;
    const gz = -2, mund = [GX + 1, 78 - 15 * (1 - hoch), gz - 14], tellerP = [GX + 14, TY + 9, -46], ruhR = [GX + 34, TY + 4, -30], lobt = sanft(lin(f, 106, 7)), wirft = sanft(lin(f, 116, 6));
    let q = { wer: "zwirbelbart", blick: 0, huefte: [0, 15 * (1 - hoch)], lid: MENSCH.lid(f, 3), ...miene(f, [[0, "ruhig", { seh: [.1, .8] }], [20, "froh", { augen: "punkt" }], [30, "ruhig", { seh: [.5, .4] }], [54, "froh", { augen: "punkt" }], [62, "ruhig", { seh: [.5, .4] }], [86, "froh", {}], [104, "froh", { augen: "punkt", seh: [.7, 0] }], [116, "froh", {}]]) };
    if (f < gehtAb) {
      const h = punkt3(punkt3(ruhR, tellerP, sanft(lin(f, GANG[gang] + 2, 7))), mund, biss), k1 = punkt3(h, [GX + 4, mund[1], gz - 14], lobt), k2 = punkt3(k1, [GX + 40, 92, gz - 30], wirft), bauch = sanft(lin(f, 88, 8)) * (1 - sanft(lin(f, 128, 6)));
      q.arme = [{ zu: punkt3([GX - 36, TY + 3, -30], [GX - 8, 50 - 13 * (1 - hoch) + 1.5 * Math.sin(f * .6), gz - 14], bauch), hand: "offen" }, { zu: k2, hand: wirft > .3 ? "offen" : "faust", lage: "vorn" }]; q.kopf = { neig: 5 * Math.sin(f * .5) * (f > 106 ? 1 : 0), dy: 1.5 * biss };
      if (f < 86) q.vorn = (S, g) => { const [x, y] = S.haende[1], a = mische(-52, -8, biss) * RAUM.RAD, l = 17 * g; return strich(`M${r1(x - 6 * g * Math.cos(a))},${r1(y + 6 * g * Math.sin(a) * -1)}L${r1(x - l * Math.cos(a))},${r1(y - l * Math.sin(a) * -1)}`, 7) + `<ellipse cx="${r1(x - (l + 4 * g) * Math.cos(a))}" cy="${r1(y + (l + 4 * g) * Math.sin(a))}" rx="${r1(4.6 * g)}" ry="${r1(3 * g)}" fill="${WEISS}" stroke="${INK}" stroke-width="5" transform="rotate(${r1(-a / RAUM.RAD)} ${r1(x - (l + 4 * g) * Math.cos(a))} ${r1(y + (l + 4 * g) * Math.sin(a))})"/>`; };
      mehr.push([[GX, 20, gz], K => RAUM.mensch(K, [GX, 0, gz], q)]);
    } else {
      const g = RAUM.geht(f, { von: [GX, 0, gz + 12], bis: [-430, 0, gz + 12], ab: gehtAb, takt: 8, schritt: 22 });
      if (!g.da) { const dr = sanft(lin(f, gehtAb, 7)), p = { ...q, beine: g.beine, arme: g.arme, huefte: g.huefte, lehne: g.lehne, blick: 90 - 180 * 0 }; mehr.push([[g.ort[0], 20, gz + 12], K => RAUM.mensch(K, g.ort, dr < 1 ? { ...q, huefte: g.huefte, blick: -90 * dr, arme: [{}, {}], beine: g.beine } : { ...p, blick: undefined })]); }
    }
    /* ---- Kellner ---- stellt Gang 2 und 3 hin; dann will er noch etwas sagen */
    const KP = [74, 0, -38], stellt = [27, 59].map(a => sanft(lin(f, a, 5)) * (1 - sanft(lin(f, a + 7, 7)))), st = Math.max(...stellt), winkt = sanft(lin(f, 122, 9));
    if (f < 190) {
      const tab = [54, 66, -60], hand = punkt3(punkt3([62, 36, -48], [38, TY + 6, -48], st), [48, 106, -56], winkt);
      mehr.push([[KP[0], 20, KP[2]], K => RAUM.mensch(K, KP, { wer: "lang-gewellt", blick: -62, lehne: 14 * st, lid: MENSCH.lid(f, 6), ...miene(f, [[0, "ruhig", { seh: [.2, .3] }], [100, "staunt", { seh: [.4, 0], mund: "ruhig" }], [122, "ruft", { brauen: "hoch", seh: [.4, 0] }], [146, "ratlos", { seh: [.3, 0] }]]), arme: [{ zu: hand, hand: winkt > .5 ? "zeigen" : "faust", lage: "vorn" }, { zu: [90, 58, -50], hand: "offen", lage: "vorn" }] })]);
      mehr.push([[88, 63, -66], K => oval(K, [88, 62, -58], 25, INK) + oval(K, [88, 63.5, -58], 22, WEISS, 3) + (f < 29 ? teller(K, [80, 64, -58], 2, true) : "") + (f < 61 ? teller(K, [f < 29 ? 98 : 88, 64, -60], 3, true) : "")]);
    }
    /* ---- Teller auf dem Tisch ---- */
    const auf_ = (nr, a, weg_) => { if (f < a) return; const u = nr > 1 ? sanft(lin(f, a, 4)) : 1, v = weg_ ? sanft(lin(f, weg_, 6)) : 0, p = punkt3(punkt3([36, TY + 6, -50], MITTE, u), [GX - 48, TY + 1 + (nr - 1) * 3.4, -46], v); p[1] += 9 * Math.sin(Math.PI * v); mehr.push([[p[0], TY + 2 + nr * .5, p[2] - nr * .2], K => teller(K, p, nr, f < iss[nr - 1][0] + 1)]); };
    auf_(1, -1, 25); auf_(2, 31, 57); auf_(3, 63, 0);
    /* ---- Küche ---- */
    if (auf > .01) {
      for (let i = 0; i < N; i++) { const z = KZ + i * ABST, p = [KX + (zufall(i) - .5) * 3, KY, z]; if (f < 190 && i > 24) break; mehr.push([[p[0], KY + 3, z], K => { const wackelt = i === 0 ? feder(f - 236, 1.2, .9, 7) : 0; return haube(K, [p[0], p[1] + Math.abs(wackelt), p[2]], i + 4); }]); }
      const kp = [152, 0, 316];
      mehr.push([[kp[0], 20, kp[2]], K => RAUM.mensch(K, kp, { wer: "kochmuetze", blick: mische(-20, 14, sanft(lin(f, 214, 12))), lid: MENSCH.lid(f, 1), ...miene(f, [[0, "froh", { augen: "punkt" }], [226, "ruhig", { seh: [-.4, .1] }], [240, "staunt", { seh: [-.4, 0], mund: "ruhig" }], [252, "ernst", { seh: [0, 0], brauen: "hoch" }]]), arme: f < 212 ? [{ winkel: [8, 8] }, { zu: [KX - 26, KY + 8, 300], hand: "offen" }] : [{ von: { winkel: [8, 8] }, nach: { winkel: [34, 72], hand: "offen" }, t: sanft(lin(f, 240, 10)) }, { zu: [KX - 26, KY + 8, 300], hand: "offen" }] })]);
    }
    let s = w.malen(K, mehr);
    if (f >= 116 && f < 126) { const [x, y] = K.p([GX + 42, 98, gz - 30]); s += schlag((f - 116) * .8, x, y, 44, 7, 0, PI2, 30, 6); }
    return s;
  });
})();

Object.assign(EFFEKTE, { p120land, p120mikro, p120knie, p120zeiger, p120husten, p120kaffee, p120see, p120karton, p120menue });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p120land", [
  ["afro", "reicht0", 0, 10],
  ["afro", "reicht0", 103, 182],
  ["afro", "reicht0", 219, 269],
]);
ruhig("p120mikro", [
  ["schiebermuetze", "fuss0", 163, 172],
  ["schiebermuetze", "hand0", 164, 172],
  ["schiebermuetze", "hand1", 164, 172],
  ["schiebermuetze", "fuss1", 164, 171],
]);
ruhig("p120knie", [
  ["lang-gewellt", "reicht1", 15, 21],
  ["lang-gewellt", "reicht0", 108, 114],
  ["lang-gewellt", "hand0", 168, 172],
]);
ruhig("p120kaffee", [
  ["zwirbelbart", "reicht0", 219, 226],
]);
ruhig("p120see", [
  ["dutt", "reicht0", 0, 271],
]);
ruhig("p120karton", [
  ["bob-mit-pony", "ganz", 165, 174],
  ["bob-mit-pony", "reicht0", 170, 173],
]);
ruhig("p120menue", [
  ["zwirbelbart", "hand1", 23, 30],
  ["zwirbelbart", "hand1", 57, 64],
  ["zwirbelbart", "reicht1", 121, 133],
  ["zwirbelbart", "hand0", 133, 139],
  ["zwirbelbart", "hand1", 133, 141],
  ["zwirbelbart", "ganz", 136, 145],
  ["zwirbelbart", "reicht1", 141, 148],
  ["kochmuetze", "reicht1", 163, 271],
]);
