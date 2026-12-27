/* Spezialeffekte, Paket 37: Straße, Schiene, Fahrzeuge (328, 331, 336, 349, 357, 409, 438, 439, 441, 460).
   Alles in der Seitenansicht. Jedes Motiv rechnet sein ganzes Bild aus der Bildnummer f. Aufbau: EFFEKTE.md, Bauweise */
"use strict";
{
/* ---- Kleine Helfer ------------------------------------------------------ */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const fall = u => u * u, aus = u => 1 - (1 - u) * (1 - u), sanft = u => u * u * (3 - 2 * u);
const ab = (f, a, n, kurve = sanft) => kurve(anteil(f, a, n));                          // Übergang von 0 nach 1 ab Bild a in n Bildern
const nach = (f, a, n, w = 1) => f < a ? 0 : Math.exp(-(f - a) / n) * Math.sin((f - a) * w);   // Nachschwingen ab Bild a
const huepf2 = (u, h) => 4 * h * u * (1 - u);
const strich = (d, w = 3.5, farbe = INK, mehr = "") => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${mehr}/>`;
const form = (d, fill = WEISS, w = 3.5, farbe = INK) => `<path d="${d}" fill="${fill}" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const vieleck = (p, fill = WEISS, w = 3.5) => form("M" + ecken(p).replace(/ /g, "L") + "Z", fill, w);
const kiste = (x, y, b, h, fill = WEISS, w = 3.5, farbe = INK) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round"/>`;
const linie = (...p) => "M" + ecken(p).replace(/ /g, "L");
const kreis = (x, y, r, fill = WEISS, w = 3.5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const bei = (x, y, svg, w = 0, gx = 1, gy = gx) => `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${Math.round(w * 100) / 100})` : ""}${gx !== 1 || gy !== 1 ? ` scale(${Math.round(gx * 1000) / 1000} ${Math.round(gy * 1000) / 1000})` : ""}">${svg}</g>`;
const RA = "url(#p37r)", DUNKEL = "url(#p37d)";
const dreh = ([x, y], w) => { const a = w * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
/* Rohr mit Umriss: Rahmen, Stange, Strebe */
const rohr = (d, w = 12, s = 3.5) => strich(d, w + s) + strich(d, w - s, WEISS);
/* ---- Figuren -------------------------------------------------------------
   HALTUNG[figur][name](i, blick) gibt die Angaben für MENSCH, geschrieben für eine Figur, die nach rechts blickt: [0] ist der nahe
   Arm oder Fuß. Orte (h: Hände, fuesse) in Einheiten ab dem Fußpunkt. i zählt Bilder oder, beim Gehen, Doppelschritte */
const GM = 4;                                                  // Bildpunkte je Einheit bei Größe 1
let JETZT = 0;
/* Gehen aus dem zurückgelegten Weg: ein Fuß am Boden wandert genau so schnell zurück, wie die Welt vorbeizieht */
function schreiten(u, laenge, { lauf = false, schwung = 1 } = {}) {
  const steht = lauf ? 0.34 : 0.58, a = laenge * steht / 2, beine = [0, 1].map(i => {
    const p = ((u + i * 0.5) % 1 + 1) % 1; if (p < steht) { const q = p / steht; return { fuss: [a - 2 * a * q, 0], winkel: q < 0.2 ? -14 * (1 - q / 0.2) : q > 0.6 ? (lauf ? 34 : 26) * sanft((q - 0.6) / 0.4) : 0 }; }
    const q = (p - steht) / (1 - steht), hoch = Math.sin(Math.PI * q); return { fuss: [-a + 2 * a * sanft(q), -(lauf ? 11 : 4.5) * hoch], winkel: mische(lauf ? 34 : 26, -14, sanft(q)) + (lauf ? 34 : 10) * hoch };
  }), c = Math.cos(u * PI2) * schwung;
  return { fuesse: beine, huefte: [0, lauf ? 1.2 + 1.4 * Math.cos(u * 2 * PI2) : 1.5 + 0.7 * Math.cos(u * 2 * PI2)], arme: [-1, 1].map(s => ({ winkel: [s * c * (lauf ? 36 : 20) - 4, lauf ? 78 : 16 + Math.max(s * c, 0) * 10], hand: lauf ? "faust" : "locker" })) };
}
const A = (a, b, hand = "locker") => ({ winkel: [a, b], hand });
const HAENGT = A(-4, 18), VORN = A(20, 70), ZEIGT = A(74, 12, "zeigen"), HOCH = A(150, 12, "offen"), STOPP = A(66, 52, "offen"), STOLZ = { augen: "froh", mund: "froh" }, SCHRECK = { augen: "gross", brauen: "hoch", mund: "staunen" }, STRENG = { augen: "kneifen", brauen: "tief", mund: "gepresst" }, SORGE = { augen: "gross", brauen: "sorge", mund: "welle" };
/* von einer Haltung zur nächsten in n Bildern */
const folge = (a, b, n) => i => MENSCH.misch(a, b, MENSCH.weich(i / n));
const HALTUNG = {}, WER = {}, GANG = {};
/* Ablauf einer Figur: Liste [ab, name, erstes Bild, Bilder je Schritt]; ergibt [name, nummer] */
function haltung(k, plan, f) { let p = plan[0]; for (const q of plan) if (f >= q[0]) p = q; return [p[1], (p[2] || 0) + (p[3] ? (f - p[0]) / p[3] : f - p[0])]; }
function figur(k, [name, i], x, y, g = 1, links = false, dick = 1) {
  const m = GM * g, r = links ? -1 : 1, p = HALTUNG[k][name](i), um = l => links && l ? [l[1], l[0]] : l, ort = q => [x + r * q[0] * m, y + q[1] * m], b = p.blick ?? 90;
  const q = { lid: MENSCH.lid(JETZT, k.length + k.charCodeAt(k.length - 1)), ...p, x, y, g: m, wer: WER[k] || "", strich: 5 / dick, blick: links ? 360 - b : b };
  if (p.huefte) q.huefte = [p.huefte[0] * r, p.huefte[1]];
  if (p.sitz) q.sitz = ort(p.sitz);
  if (p.h) q.arme = p.h.map((e, j) => Array.isArray(e) ? { zu: ort(e), hand: (p.hand || [])[j] || "faust", ...(p.arm || [])[j] } : e && Array.isArray(e.von) ? { ...e, von: { zu: ort(e.von), hand: "faust" } } : e || HAENGT);
  if (p.fuesse) q.beine = p.fuesse.map(e => ({ ...e, fuss: ort(e.fuss || e) }));
  q.arme = um(q.arme || [HAENGT, HAENGT]); if (q.beine) q.beine = um(q.beine);
  return q;
}
/* Figur mit dem Fußpunkt bei (x, y), Größe g, links: gespiegelt, w: Neigung mit dem Boden, dick: Vergrößerung der Gruppe darum */
const fig = (k, h, x, y, g = 1, links = false, w = 0, dick = 1, mehr = {}) => { const s = MENSCH.zeichne({ ...figur(k, h, x, y, g, links, dick), ...mehr }); return w ? `<g transform="rotate(${r1(w)} ${r1(x)} ${r1(y)})">${s}</g>` : s; };
/* Springt eine Hand beim Wechsel der Haltung, geht sie in n Bildern davor und danach den Weg dazwischen. pose(f) gibt die Angaben für MENSCH */
const geglaettet = (f, n, pose) => {
  const q = pose(f), g = q.g, z = [0, 1].map(() => []);
  for (let k = -n; k <= n; k++) { const p = pose(Math.max(f + k, 0)); MENSCH.stelle({ ...p, ding: "@@" }).haende.forEach((h, i) => z[i].push([h[0] - p.x, h[1] - p.y])); }
  const arme = z.map((l, i) => { let m = 0; for (let k = 1; k < l.length; k++) m = Math.max(m, Math.hypot(l[k][0] - l[k - 1][0], l[k][1] - l[k - 1][1])); if (m < 11 * g) return q.arme[i];
    const w = l.map((_, k) => n + 1 - Math.abs(k - n)), s = w.reduce((a, b) => a + b), a = q.arme[i]; return { zu: [0, 1].map(j => l.reduce((t, h, k) => t + h[j] * w[k], 0) / s + [q.x, q.y][j]), hand: a.hand || "offen" }; });
  return { ...q, arme };
};
/* wo ihre Hand steht: 0 nah, 1 fern */
const hand = (k, h, j, x, y, g = 1, links = false) => MENSCH.stelle(figur(k, h, x, y, g, links)).haende[links ? 1 - j : j];
/* Bild eines Laufs aus dem zurückgelegten Weg */
const lauf = (k, name, wegstueck, g = 1) => [name, wegstueck / (GANG[k + name] * GM * g)];
const geht = (k, name, laenge, mehr = {}, o = {}) => { GANG[k + name] = laenge; (HALTUNG[k] = HALTUNG[k] || {})[name] = i => ({ ...schreiten(i, laenge, o), ...mehr }); };
const kann = (k, wer, l) => { WER[k] = wer; HALTUNG[k] = HALTUNG[k] || {}; for (const n in l) HALTUNG[k][n] = typeof l[n] === "function" ? l[n] : () => l[n]; };
/* Wer auf einem Rad sitzt, hat die Stange zwischen den Beinen: [was hinter dem Rahmen liegt (das ferne Bein), was davor liegt].
   beide: beide Beine liegen vor dem Rahmen, solange sich jemand auf dem Sattel umdreht */
const rittlings = (p, beide = false) => {
  const s = MENSCH.zeichne(p), nah = Math.sin((p.blick || 0) * Math.PI / 180) < 0 ? 1 : 0, i0 = beide ? 1 - nah : nah;
  const t = MENSCH.zeichne({ ...p, beine: p.beine.map((b, i) => i === i0 ? { ...b, fuss: [b.fuss[0] + 9, b.fuss[1] - 9] } : b) }); let i = 0; while (i < s.length && s[i] === t[i]) i++;
  const c = s.lastIndexOf("<path", i), kopf = s.match(/^<g [^>]*>/)[0]; return [s.slice(0, c) + "</g>", kopf + s.slice(c)];
};
/* Gefederter Aufbau: folgt dem Ziel ziel(f) mit Nachschwingen, ein Wert je Bild */
const feder = (n, ziel, k = 0.2, d = 0.24) => { const w = []; let y = ziel(0), v = 0; for (let f = 0; f <= n; f++) { v += (ziel(f) - y) * k - v * d; y += v; w.push(y); } return w; };
/* ---- Dinge -------------------------------------------------------------- */
/* Speichenrad, Winkel in Bogenmaß */
function rad(x, y, r, w, { reifen = r * 0.16, speichen = 6, nabe = r * 0.2, farbe = WEISS, felge = WEISS } = {}) {
  let s = kreis(x, y, r - reifen / 2, felge, reifen), d = "";
  for (let i = 0; i < speichen; i++) { const a = w + i * PI2 / speichen; d += linie([x, y], [x + Math.cos(a) * (r - reifen), y + Math.sin(a) * (r - reifen)]); }
  return s + strich(d, 3.5) + kreis(x, y, nabe, farbe, 3.5);
}
/* wiederkehrende Dinge im Hintergrund: male(i) alle abstand Bildpunkte, verschoben um s */
function reihe(s, abstand, rand, male) { let t = ""; for (let i = Math.floor((s - rand) / abstand); i * abstand - s < W + rand; i++) t += male(i, i * abstand - s); return t; }
const baum = (x, y, h, i) => { const b = h * (0.3 + 0.06 * zufall(i)); return kiste(x - 7, y - h * 0.5, 14, h * 0.5, WEISS, 3.5) + bei(x, y - h * 0.3, NATUR.wolke(0, 0, b * 2.2, { form: Math.abs(i) % 3, strich: 3.5 }), 0, 1, 1.25); };
const haus37 = (x, y, b, h, i) => kiste(x, y - h, b, h, WEISS, 3.5) + vieleck([[x - 12, y - h], [x + b / 2, y - h - b * 0.45], [x + b + 12, y - h]], RA, 3.5) + kiste(x + b * 0.16, y - h * 0.72, b * 0.2, b * 0.22, PAPIER, 3) + kiste(x + b * 0.62, y - h * 0.72, b * 0.2, b * 0.22, PAPIER, 3) + (i % 2 ? kiste(x + b * 0.4, y - h * 0.4, b * 0.2, h * 0.4, WEISS, 3) : "");
const staub = (x, y, f, a, n = 10, r = 1) => { const u = (f - a) / n; return u < 0 || u >= 1 ? "" : strich([[-1, -0.35], [-0.75, -0.8], [0.75, -0.8], [1, -0.35]].map(([p, q]) => linie([x + p * 50 * r * u, y + q * 40 * r * u], [x + p * 90 * r * aus(u), y + q * 70 * r * aus(u)])).join(""), 5 * (1 - u * 0.6)); };
const haken = (x, y, g, u = 1, farbe = INK, w = 14) => { const a = klemme(u / 0.35), b = klemme((u - 0.35) / 0.65); return u <= 0 ? "" : strich("M" + ecken([[x - 40 * g, y], [x + (-40 + 28 * a) * g, y + 30 * a * g]].concat(b ? [[x + (-12 + 56 * b) * g, y + (30 - 74 * b) * g]] : [])).replace(/ /g, "L"), w, farbe); };
/* Die Straße ist eine Fläche mit zwei Rändern und einer Kante; Bäume und Häuser stehen auf ihrem hinteren Rand, Räder in ihr bei Y.
   Weit hinten ziehen runde Wolken langsamer vorbei */
const HINTEN = 48;
const strasse = (s, Y, { mitte = 74, vorn = 138 } = {}) => kiste(-20, Y + vorn, W + 40, 18, RA, 5) + kiste(-20, Y - HINTEN, W + 40, HINTEN + vorn, WEISS, 5) + reihe(s, 260, 260, (i, q) => strich(linie([q, Y + mitte], [q + 130, Y + mitte]), 5));
const himmel = (s, y = 150) => reihe(s * 0.08 + 260, 720, 300, (i, q) => NATUR.wolke(q, y + 90 * zufall(i + 5), 170 + 90 * zufall(i), { form: Math.abs(i) % 3, strich: 3.5 }));
const kulisse = (s, Y, h = 280, abstand = 560) => reihe(s * 0.55, abstand, 340, (i, q) => i % 3 ? baum(q, Y - HINTEN, h * (0.9 + 0.3 * zufall(i)), i) : haus37(q - 60, Y - HINTEN, h * 0.86, h * 0.66, i));
/* nur was über der Höhe y liegt: Beine verschwinden im Wagen */
const ueber = (y, svg) => bei(0, y, `<g clip-path="url(#p37s)">${bei(0, -y, svg)}</g>`);
/* Rahmen eines Motivs: Papier, Raster, eine Gruppe, die je Bild neu gesetzt wird */
const motiv = (n, bild, varianten) => ({ n, ...(varianten ? { varianten } : {}), baue(svg, v) { this.v = v; svg.innerHTML = `<defs>${RASTER("p37r")}<pattern id="p37d" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${INK}"/><circle cx="3" cy="3" r="1.5" fill="${WEISS}"/></pattern><clipPath id="p37l"><rect x="1136" y="404" width="180" height="150"/></clipPath><clipPath id="p37s"><rect x="-3000" y="-3000" width="6000" height="3000"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; this.g = svg.lastElementChild; }, zeige(f) { JETZT = f; setze(this.g, bild(f, this.v)); } });

/* ---- 328 Zugfahrt einer Vorlage ------------------------------------------
   Ein Blatt fährt auf dem offenen Wagen. An zwei Halten (Sitzungstisch, Karte) legt ihm jemand Anmerkungen in den Koffer.
   Am Rathaus hüpft es zur Tür hinein, der Koffer bleibt stecken. Die Kamera fährt mit dem Zug. */
kann("p37-lok", "schirm", { lenkt: { sitz: [0, -34], lehne: 2, h: [[26, -52], [27, -50]], fuesse: [[14, 0], [16, 0]], mund: "ruhig" } });
const p37zug = motiv(256, f => {
  const Y = 850, B = 716, W2 = 3800, W1 = 1900;           // Schiene, Bahnsteig und Wagenboden, Halte in der Welt
  const s = f < 14 ? -190 * (1 - aus(f / 14)) : f < 54 ? 0 : f < 90 ? W1 * ab(f, 54, 34) : f < 126 ? W1 : W1 + (W2 - W1) * ab(f, 126, 34);
  const v = f < 14 ? 190 * 2 * (1 - f / 14) / 14 : f >= 54 && f < 88 ? W1 / 34 * 6 * anteil(f, 54, 34) * (1 - anteil(f, 54, 34)) : f >= 126 && f < 160 ? W1 / 34 * 6 * anteil(f, 126, 34) * (1 - anteil(f, 126, 34)) : 0;
  const acc = (f >= 54 && f < 88 ? 1 - 2 * anteil(f, 54, 34) : f >= 126 && f < 160 ? 1 - 2 * anteil(f, 126, 34) : f < 14 ? -0.6 : 0) + 0.7 * -(nach(f, 14, 5, 0.8) + nach(f, 88, 5, 0.8) + nach(f, 160, 5, 0.8));
  const rumpel = v > 4 ? 2.4 * Math.sin(f * 1.7) : 0;
  // Anmerkungen fallen aus der Hand in den Koffer
  const wurf = [22, 30, 38, 95, 101, 107, 113], n = wurf.filter(a => f >= a + 7).length, kp = wurf.reduce((q, a) => q + 7 * nach(f, a + 7, 3, 1), 0);
  const kb = 128 + n * 19 , khoehe = 92 + n * 17;
  // Weg des Blatts am Schluss: hüpft vom Wagen, geht zur Tür, der Koffer hängt am Band und bleibt stecken
  const TX = 300, hz = ab(f, 164, 10, t => t), g1 = anteil(f, 174, 16), los = f >= 164;
  const px = !los ? 830 : f < 174 ? mische(830, 560, hz) : mische(560, TX, g1), py = !los ? B - 6 : f < 174 ? B - 6 - 150 * Math.sin(Math.PI * hz * 0.98) : B - 22 * Math.abs(Math.sin(g1 * Math.PI * 3)) - 80 * klemme((g1 - 0.7) / 0.3);
  const ks = f >= 170 ? 1 : 0, kt = anteil(f, 170, 9), kg = anteil(f, 179, 15);
  const stoss = f >= 194 ? [194, 206, 217].reduce((q, a) => q + (f >= a && f < a + 11 ? 1 - Math.abs((f - a) / 11 * 2 - 1) : 0), 0) : 0;
  const kx = !ks ? 612 : f < 179 ? mische(612, 500, kt) : mische(500, TX + 6, sanft(kg)) + stoss * 46, ky = !ks ? B - 6 : f < 179 ? B - 6 - 70 * Math.sin(Math.PI * kt) : B - 26 * ab(f, 188, 8), kw = f >= 170 && f < 179 ? -14 * Math.sin(Math.PI * kt) : f >= 194 ? 3.4 * nach(f, 196, 5, 1.1) + 3.4 * nach(f, 208, 5, 1.1) + 3.4 * nach(f, 219, 5, 1.1) - 4 * stoss - 8 * ab(f, 194, 6) : 0;
  const beben = f >= 194 ? 5 * (nach(f, 195, 3, 2) + nach(f, 207, 3, 2) + nach(f, 218, 3, 2)) : 0;
  // Blatt: oben neigt es sich gegen die Beschleunigung
  const blattb = 168, blatth = 236, blick = f > 226 ? 1 : 0;
  const papier = (x, y, neig, drin) => { const o = -neig * 34, m = q => o * q * q, P = (a, q) => [x + a + m(q), y - 34 - q * blatth], li = [], re = []; for (let i = 0; i <= 6; i++) { li.push(P(-blattb / 2, i / 6)); re.push(P(blattb / 2, i / 6)); }
    const schr = f >= 174 && f < 190 ? Math.sin(g1 * Math.PI * 6) : f >= 194 && f < 226 ? 0.7 * Math.sin(f * 1.2) : 0, beine = strich(linie([x - 34, y - 36], [x - 34 + schr * 22, y - 4], [x - 16 + schr * 22, y - 4]) + linie([x + 34, y - 36], [x + 34 - schr * 22, y - 4], [x + 52 - schr * 22, y - 4]), 5);
    const ecke = 42, r0 = re.slice(0, 6), oben = P(blattb / 2 - ecke, 1), rechts = P(blattb / 2, 1 - ecke / blatth);
    let t = beine + vieleck([...r0, rechts, oben, ...li.reverse()], WEISS, 3.5) + vieleck([oben, P(blattb / 2 - ecke, 1 - ecke / blatth), rechts], PAPIER, 3.5) + strich(linie(P(-62, 0.8), P(6, 0.8)), 20, INK) + strich(linie(P(-62, 0.8), P(6, 0.8)), 13, GRUEN);
    for (let i = 0; i < 6; i++) t += strich(linie(P(-62, 0.64 - i * 0.1), P(i === 5 ? 10 : 58 - 14 * zufall(i), 0.64 - i * 0.1)), 5);
    return t; };
  const kofferzu = f >= 164, koffer = (x, y, w) => { const auf = kofferzu ? 0 : 1, b = kb, h = khoehe; let zettel = ""; for (let i = 0; i < n; i++) { const a = -b / 2 + 16 + (b - 32) * ((i * 0.38 + 0.1) % 1), q = (zufall(i + 3) - 0.5) * 46; zettel += bei(a, -h + 6, kiste(-26, kofferzu ? -30 : -46, 52, 62, WEISS, 3.5) + strich(`M-14 ${kofferzu ? -18 : -32}H14M-14 ${kofferzu ? -6 : -20}H10`, 3.5), q); }
    const beule = n * 2.2; return bei(x, y, (auf ? form(`M${-b / 2} ${-h}L${-b / 2 - 46} ${-h - 64}H${b / 2 - 46}L${b / 2} ${-h}Z`, RA, 3.5) : "") + zettel + (auf ? "" : bei(0, -h - 12, form(`M${-b / 2 - 4} 10L${-b / 2 + 6} ${-14}Q0 ${-24 - beule} ${b / 2 - 6} -14L${b / 2 + 4} 10Z`, WEISS, 3.5), n > 3 ? -3 : 0)) + form(`M${-b / 2} ${-h}H${b / 2}Q${b / 2 + beule} ${-h / 2} ${b / 2} 0H${-b / 2}Q${-b / 2 - beule} ${-h / 2} ${-b / 2} ${-h}Z`, WEISS, 5) + strich(`M${-b * 0.26} ${-h}V0M${b * 0.26} ${-h}V0`, 5) + kiste(-20, -h + 14, 40, 24, RA, 3.5) + (kofferzu ? strich(`M-26 ${-h - 26 - beule}V${-h - 46 - beule}H26V${-h - 26 - beule}`, 5) : ""), w, 1, 1 - kp * 0.01); };
  const zettel1 = kiste(-26, -31, 52, 62, WEISS, 3.5) + strich("M-14 -16H14M-14 -3H14M-14 10H6", 3);
  // Bahnhöfe
  const halt = (x, zeichen, k, na, von, bis) => { const q = x - s; if (q < -1400 || q > 3200) return ""; const fx = q + 420, dran = wurf.filter(a => a > von - 12 && a < bis && f < a + 6)[0], u = dran === undefined ? 0 : f < dran ? MENSCH.weich((f - dran + 7) / 6) : 1 - MENSCH.weich((f - dran) / 6), wink = MENSCH.weich((f - bis + 4) / 10), an = MENSCH.weich((f - von + 14) / 10), m = GM;
    const ziel = [mische(fx + 78, fx + 122, u), B - mische(178, 236, u) - 8 * u], gibt = { zu: ziel, hand: "faust" }, person = MENSCH.zeichne({ x: fx, y: B, g: m, wer: na, blick: 90 - 35 * wink, lid: MENSCH.lid(f, k + 1), lehne: 7 * u, kopf: { neig: 6 * u }, ...(wink > 0.5 ? { augen: "froh", mund: "froh" } : { mund: u > 0.5 ? "klein" : "ruhig" }), arme: [{ von: gibt, nach: { winkel: [142, 14 + 12 * Math.sin(f * 0.4)], hand: "offen" }, t: wink, hand: wink > 0.4 ? "offen" : "faust" }, HAENGT], ding: dran !== undefined && f < dran && f >= von - 14 ? bei(ziel[0] + 12, ziel[1] + 14, zettel1, -14) : "" });
    return kiste(q + 40, 120, 26, B - 120, WEISS, 3.5) + kiste(q + 940, 120, 26, B - 120, WEISS, 3.5) + form(`M${q - 60} 130L${q + 20} 66H${q + 986}L${q + 1066} 130Z`, RA, 5) + strich(linie([q + 580, 130], [q + 580, 164]) + linie([q + 864, 130], [q + 864, 164]), 5) + bei(q + 722, 262, kiste(-206, -98, 412, 196, WEISS, 5) + zeichen) + person + kiste(q + 120, B - 70, 190, 16, WEISS, 3.5) + strich(linie([q + 146, B - 54], [q + 146, B]) + linie([q + 284, B - 54], [q + 284, B]), 5); };
  const tisch = kiste(-104, -18, 208, 30, RA, 3.5) + strich("M-84 12V62M84 12V62", 5) + [-78, 0, 78].map(x => kiste(x - 20, -62, 40, 44, WEISS, 3.5)).join("") + strich("M-150 -30V62M-150 18H-122V62M150 -30V62M150 18H122V62", 5);
  const karte = form("M-128 -40L-70 -76L-6 -60L42 -80L122 -50L136 10L96 66L26 54L-30 76L-104 52L-140 6Z", WEISS, 5) + strich("M-70 -76L-54 -8L-140 6M-54 -8L22 2L42 -80M22 2L26 54M22 2L136 10M-54 -8L-30 76", 3.5) + kiste(-24, -34, 22, 22, INK, 2);
  // Rathaus: Tür bei TX, zwei Stufen
  const rq = W2 + TX - s, rathaus = rq > 2600 ? "" : bei(rq + beben, 0, kiste(-86, 96, 172, 300, WEISS, 5) + form("M-104 100L0 10L104 100Z", RA, 5) + kiste(-44, 130, 88, 88, PAPIER, 3.5) + strich("M0 146V176L22 188", 5) + kiste(-272, 330, 544, B - 330, WEISS, 5) + form("M-300 334L-250 272H250L300 334Z", RA, 5) + kiste(-104, 350, 208, B - 350 - 58, INK, 3.5) + strich(`M-92 ${B - 60}V362H92V${B - 60}`, 3, WEISS) + [-226, 142].map(x => kiste(x, 420, 84, 110, PAPIER, 3.5) + strich(`M${x + 42} 420V530M${x} 475H${x + 84}`, 3.5)).join("") + kiste(-124, 336, 248, 20, WEISS, 3.5));
  const stufen = rq > 2600 ? "" : bei(rq + beben, 0, kiste(-128, B - 58, 256, 30, WEISS, 3.5) + kiste(-150, B - 29, 300, 30, WEISS, 3.5));
  // Zug
  const wr = s / 50, r = (x, q = 50) => rad(x, Y - q, q, s / q, { speichen: 6, reifen: 13, nabe: 11 });
  const wagen = strich(`M500 ${B - 6}V${B - 58}H556M960 ${B - 6}V${B - 58}H904`, 9) + form(`M506 ${B + 18}H954L934 ${B + 52}H526Z`, INK, 5) + kiste(466, B - 6, 528, 28, INK, 5) + strich(`M478 ${B + 8}H982M538 ${B + 34}H922`, 3, WEISS) + kiste(452, B + 2, 14, 24, INK, 3.5) + strich(`M994 ${B + 14}H1080`, 13) + r(570) + r(890);
  const st = [Math.cos(s / 74) * 40, Math.sin(s / 74) * 40], auspuff = v > 3 || f < 14 ? [0, 1, 2, 3].map(i => { const u = ((f * 0.05 + i / 4) % 1), g = 16 + 46 * u, x = 1540 - u * (60 + v * 9), y = 300 - 170 * u; return NATUR.wolke(x, y + g * 0.6, g * 2.7, { form: i % 3, strich: 3.5 }); }).join("") : "";
  const lok = auspuff + kiste(1100, 372, 270, 330, INK, 5) + kiste(1136, 404, 180, 150, PAPIER, 3.5) + `<g clip-path="url(#p37l)">${fig("p37-lok", ["lenkt", 0], 1192, 690, 0.62)}</g>` + strich("M1136 404H1316V554H1136Z", 5) + form("M1076 376L1096 344H1386L1396 376Z", RA, 5) + kiste(1370, 470, 290, 190, INK, 5) + form("M1660 470Q1706 474 1706 565Q1706 656 1660 660Z", DUNKEL, 5) + strich("M1450 474V656M1560 474V656M1384 500H1650", 3.5, WEISS) + strich("M1112 384H1358M1112 588H1358V690H1112Z", 3.5, WEISS) + form("M1508 470V380L1488 336H1572L1552 380V470Z", INK, 5) + strich("M1508 382H1552", 3.5, WEISS) + form("M1424 470V440Q1424 418 1446 418T1468 440V470Z", INK, 3.5) + kiste(1664, 420, 44, 50, WEISS, 3.5) + kiste(1080, 660, 640, 44, INK, 5) + strich("M1090 672H1710", 3, WEISS) + form("M1716 704H1752L1786 806H1716Z", INK, 5) + strich("M1735 710V800M1758 744V800", 3, WEISS)
    + [1190, 1390].map(x => rad(x, Y - 74, 74, s / 74, { speichen: 8, reifen: 16, nabe: 14 })).join("") + r(1590) + strich(linie([1190 + st[0], Y - 74 + st[1]], [1390 + st[0], Y - 74 + st[1]], [1590, Y - 96]), 13) + kiste(1560, Y - 124, 86, 46, INK, 3.5);
  const zettelflug = wurf.map((a, i) => { const t = (f - a) / 7; if (t < 0 || t >= 1) return ""; return bei(mische(554, 612 + (i % 3) * 14, t), mische(B - 230, B - khoehe - 14, t * t), zettel1, (1 - t) * -14 + 24 * Math.sin(t * 6)); }).join("");
  const band = f >= 174 ? strich(`M${r1(kx)} ${r1(ky - khoehe - 40)}Q${r1((kx + px) / 2)} ${r1(ky - khoehe - (f < 190 ? 4 : 60))} ${r1(px + (f < 190 ? 60 : 30))} ${r1(py - 110)}`, 5) : "";
  const druecken = f >= 194 && f < 230 ? strich([[-1, 0.2], [-1, 0.6], [1, 0.2], [1, 0.6]].map(([a, q]) => { const u = ((f - 194) % 12) / 12; return linie([TX + a * (166 + 18 * u), B - 250 * q - 40], [TX + a * (196 + 34 * u), B - 270 * q - 46]); }).join(""), 5) : "";
  const blattfig = papier(px, py, acc + (f >= 194 ? stoss * 1.2 : 0), los), drin = f >= 186;
  const bahnsteig = x => { const q = x - s; return q > 2600 || q < -2600 ? "" : form(`M${q - 260} ${B}H${q + 1180}V${Y + 6}H${q - 260}Z`, PAPIER, 3.5) + strich(`M${q - 260} ${B + 20}H${q + 1180}`, 5); };
  return himmel(s, 60) + kulisse(s, Y + 40, 330, 800)
    + [0, W1, W2].map(bahnsteig).join("") + halt(0, tisch, 0, "eckig", 17, 48) + halt(W1, karte, 1, "afro", 95, 121) + rathaus + (drin ? blattfig : "") + stufen
    + kiste(-20, Y + 8, W + 40, 62, WEISS, 5) + reihe(s, 90, 100, (i, q) => kiste(q, Y + 12, 54, 24, RA, 3.5)) + strich(`M-20 ${Y + 6}H1940`, 11) + bei(0, rumpel, wagen + lok)
    + bei(0, los ? 0 : rumpel, koffer(kx, ky, kw) + (drin ? "" : blattfig)) + band + zettelflug + druecken;
});

/* ---- 331 Probefahrt auf dem Feldweg ---------------------------------------
   Links endet die Straße, dahinter liegt der Acker. Das glänzende Auto fährt sich fest, das kantige zieht vorbei. */
kann("p37-fahrer1", "tolle", (() => { const b = { sitz: [0, -28], fuesse: [[20, -8], [23, -8]], h: [[25, -48], [26, -46]] }, st = { ...b, augen: "froh", mund: "schmunzeln", lehne: -3 }, sr = { ...b, lehne: 9, ...SCHRECK }, gas = { ...b, lehne: 9, ...STRENG }; return { stolz: st, schreck: folge(st, sr, 5), gas: folge(sr, gas, 5), schaut: folge(gas, { sitz: [0, -28], fuesse: [[20, -8], [23, -8]], lehne: 2, kopf: { neig: -6 }, augen: "gross", brauen: "sorge", mund: "welle", h: [[10, -34], [24, -60]], hand: ["faust", "offen"] }, 10) }; })());
kann("p37-fahrer2", "strohhut", (() => { const b = { sitz: [0, -28], fuesse: [[20, -8], [23, -8]], lehne: -2, mund: "ruhig", h: [[24, -48], [25, -46]] }; return { lenkt: b, winkt: i => ({ ...MENSCH.misch({ ...b, h: 0, blick: 90 }, { ...b, h: 0, blick: 60, augen: "froh", mund: "lachen" }, MENSCH.weich(i / 10)), h: [[24, -48], { von: [25, -46], nach: { winkel: [92, 62 + 16 * Math.sin(i * 0.5)], hand: "offen" }, t: MENSCH.weich(i / 10), hand: i > 4 ? "offen" : "faust" }] }) }; })());
let FAHRT = null;
const p37probe = motiv(240, (f, v) => {
  const YB = 850, G = 0.66;
  // Gelände: Straße bis 560, dann Furchen
  const feld = x => x < 560 ? 0 : 16 * Math.sin((x - 560) * 0.021) * klemme((x - 560) / 160) - 26 * sanft(klemme((x - 1430) / 330)) * 2.2;
  const grund = x => YB - feld(x) * (x > 1430 ? 1 : 1) ;
  const boden37 = d => { let p = "M-20 " + (YB + d); for (let x = 560; x <= 1960; x += 20) p += `L${x} ${r1((x > 1430 ? mische(YB - feld(1430), YB + 40 - 150 * sanft(klemme((x - 1430) / 420)), klemme((x - 1430) / 60)) : grund(x)) + d)}`; return p; };
  const h = x => x > 1430 ? mische(grund(1430), YB + 40 - 150 * sanft(klemme((x - 1430) / 420)), klemme((x - 1430) / 60)) : grund(x);
  // Auto 1: rollt an, fährt schwungvoll in den Acker, wühlt sich ein
  const u = anteil(f, 16, 56), X1 = 330 + 700 * (u < 0.35 ? fall(u / 0.35) * 0.25 : 0.25 + 0.75 * aus((u - 0.35) / 0.65)), fest = ab(f, 78, 44, aus);
  const dreht = f < 16 ? 0 : (X1 - 330) / 62 + (f > 72 ? Math.min(f - 72, 74) * 0.95 - (f > 124 ? fall((Math.min(f, 146) - 124) / 22) * 9 : 0) : 0), wuehlt = f > 74 && f < 138;
  // Die Räder folgen dem Boden, der Aufbau federt nach: vorn auf der Spur (D1 vor der Kante) das schwarze, dahinter das weiße Auto
  const D1 = 30, sink = q => ab(q, 78, 44, aus), ort1 = q => { const u = anteil(q, 16, 56); return 330 + 700 * (u < 0.35 ? fall(u / 0.35) * 0.25 : 0.25 + 0.75 * aus((u - 0.35) / 0.65)); }, ort2 = q => -520 + 2110 * (0.62 * anteil(q, 100, 100) + 0.38 * sanft(anteil(q, 100, 100)));
  const eben = x => [-50, -25, 0, 25, 50].reduce((s, d) => s + h(x + d), 0) / 5, grad = (a, b, l) => Math.atan2(b - a, l) * 180 / Math.PI, schub = (o, q) => klemme(o(q + 1) - 2 * o(q) + o(Math.max(q - 1, 0)), -1.6, 1.6), jag = q => q > 74 && q < 138 ? 1 : 0;
  if (!FAHRT) FAHRT = {
    y1: feder(240, q => (eben(ort1(q) - 190) + eben(ort1(q) + 200)) / 2 + D1 + sink(q) * 41 + jag(q) * 9 * Math.sin(q * 1.35)), w1: feder(240, q => grad(h(ort1(q) - 190) + sink(q) * 62, h(ort1(q) + 200) + sink(q) * 20, 390) - 3 * schub(ort1, q) + jag(q) * 1.5 * Math.sin(q * 0.9)),
    y2: feder(240, q => (eben(ort2(q) - 170) + eben(ort2(q) + 180)) / 2, 0.16, 0.17), w2: feder(240, q => grad(h(ort2(q) - 170), h(ort2(q) + 180), 350) - 2.5 * schub(ort2, q), 0.16, 0.17), n1: feder(240, q => -7 * schub(ort1, q) + jag(q) * 3 * Math.sin(q * 0.8), 0.12, 0.2) };
  const q0 = Math.min(Math.round(f), 240), y1 = FAHRT.y1[q0], w1 = FAHRT.w1[q0];
  const F1 = haltung("p37-fahrer1", [[0, "stolz"], [54, "schreck"], [76, "gas"], [138, "schaut"]], f);
  const rad1 = (x, tief) => rad(x, h(x) + D1 + tief - 62, 62, dreht, { speichen: 10, reifen: 12, nabe: 11 });
  const fahrer1 = figur("p37-fahrer1", F1, -46, -84, G), stern = (a, b, q) => q < 3 ? "" : form(`M${a} ${r1(b - q * 1.5)}L${r1(a + q * 0.28)} ${r1(b - q * 0.28)}L${r1(a + q)} ${b}L${r1(a + q * 0.28)} ${r1(b + q * 0.28)}L${a} ${r1(b + q * 1.5)}L${r1(a - q * 0.28)} ${r1(b + q * 0.28)}L${r1(a - q)} ${b}L${r1(a - q * 0.28)} ${r1(b - q * 0.28)}Z`, WEISS, 3);
  const wagen1 = form("M94 -172L136 -250Q142 -256 148 -249L122 -170Z", PAPIER, 3.5) + ueber(-104, v === "pfau" ? bei(-34, -148, TEILE["p37-pfau"], FAHRT.n1[q0] * 0.8 + (f > 146 ? 2 * Math.sin((f - 146) * 0.09) : 0), 2.15) + strich("M14 -232L34 -186", 9) : strich("M14 -232L34 -186", 9) + MENSCH.zeichne({ ...fahrer1, lehne: (fahrer1.lehne || 0) + FAHRT.n1[q0] }))
    + form("M-142 -174Q-138 -214 -114 -216Q-96 -214 -96 -164Z", INK, 3.5)
    + form("M-302 -82C-322 -90 -328 -112 -314 -130C-326 -142 -334 -152 -338 -164C-312 -164 -286 -168 -252 -172C-208 -178 -160 -178 -112 -180C-104 -158 60 -152 88 -176C150 -176 214 -172 262 -160C306 -148 338 -128 340 -102C341 -88 334 -80 322 -78L276 -76C270 -118 240 -138 200 -138S130 -118 124 -76H-114C-120 -118 -150 -138 -190 -138S-260 -118 -266 -76Z", INK, 3.5)
    + strich("M-104 -160L-96 -108Q-93 -90 -76 -90H60Q78 -90 82 -106L92 -164M-292 -134C-240 -158 -150 -158 -116 -150M102 -154C150 -160 236 -158 286 -138M96 -118H110M94 -106H108M92 -94H106", 3, WEISS) + strich("M-82 -138H-52", 5, WEISS)
    + form("M298 -140Q326 -130 332 -110L306 -114Q296 -124 298 -140Z", WEISS, 3) + form("M-316 -126L-292 -122L-296 -106L-318 -108Z", WEISS, 3) + strich("M-306 -72H-272", 9) + strich("M284 -66H338", 9);
  const unten1 = rad1(X1 - 190, fest * 62) + rad1(X1 + 200, fest * 20);
  const glanz = f < 60 ? [[-226, -172, 0], [262, -158, 9], [20, -120, 17]].map(([a, b, d]) => stern(a, b, 26 * Math.max(0, Math.sin((f + d) * 0.24)))).join("") : "";
  // Matsch fliegt vom Hinterrad nach hinten und bleibt als Haufen liegen
  let matsch = ""; for (let i = 0; i < 40; i++) { const a = 76 + i * 1.5, t = f - a; if (t < 0 || t > 26) continue; const vx = -(9 + 13 * zufall(i)), vy = -(13 + 13 * zufall(i + 50)), x = X1 - 230 + vx * t, y = h(X1 - 230) + 20 + D1 + vy * t + 0.95 * t * t; if (y > h(x) + 10 + D1) continue; const r = 7 + 10 * zufall(i + 90), q = [0, 1, 2, 3, 4].map(j => { const b = j * 1.257 + i + t * 0.2; return [x + Math.cos(b) * r * (0.7 + 0.5 * zufall(i + j)), y + Math.sin(b) * r * (0.7 + 0.5 * zufall(i * 2 + j))]; }); matsch += vieleck(q, i % 3 ? INK : RA, 3); }
  const hauf = fest * 48, haufen = fest > 0 ? bei(X1 - 340, YB + D1 + 24, form(`M-130 0C-112 -8 -104 ${r1(-hauf * 0.5)} -82 ${r1(-hauf * 0.62)}S-52 ${r1(-hauf * 1.05)} -22 ${r1(-hauf * 1.25)}S30 ${r1(-hauf * 1.1)} 44 ${r1(-hauf * 0.8)}S78 -10 96 0Z`, RA, 3.5) + strich(`M-60 ${r1(-hauf * 0.3)}l14 -5M-8 ${r1(-hauf * 0.62)}l16 4M36 ${r1(-hauf * 0.3)}l14 5`, 3)) : "";
  const spritz = [[-250, -120, 13], [-160, -140, 9], [-70, -112, 11], [30, -126, 8], [-290, -150, 9]].map(([a, b, r], i) => f > 84 + i * 8 ? vieleck([0, 1, 2, 3, 4, 5].map(j => [a + Math.cos(j * 1.05) * r * (0.7 + 0.6 * zufall(i * 7 + j)), b + Math.sin(j * 1.05) * r * (0.7 + 0.6 * zufall(i * 3 + j))]), PAPIER, 2.5) : "").join("");
  // Auto 2: kantig, hochbeinig, fährt gleichmäßig hinter dem ersten vorbei
  const X2 = ort2(f), y2 = FAHRT.y2[q0], w2 = FAHRT.w2[q0], roll2 = (X2 + 520) / 84, F2 = haltung("p37-fahrer2", [[0, "lenkt"], [146, "winkt"]], f);
  const rad2 = x => { const y = h(x) + 5 - 84; return bei(x, y, form("M" + ecken([...Array(56)].map((_, i) => { const a = roll2 + i * PI2 / 56, r = i % 4 < 2 ? 87 : 78; return [Math.cos(a) * r, Math.sin(a) * r]; })).replace(/ /g, "L") + "Z", INK, 3) + kreis(0, 0, 50, WEISS, 3.5) + [...Array(5)].map((_, i) => { const a = roll2 + i * PI2 / 5; return kreis(Math.cos(a) * 32, Math.sin(a) * 32, 8, INK, 1); }).join("") + kreis(0, 0, 13, WEISS, 3.5)); };
  // hochbeinig, mit Dachgepäck, Kanister und Ersatzrad; die Radkästen sind offen, dahinter ist es schwarz
  const wagen2 = form("M-272 -120H276V-206L112 -222H-272Z", INK, 3.5) + form("M-98 -224L-94 -346H60L92 -224Z", PAPIER, 3.5) + ueber(-196, strich("M22 -262L42 -218", 9) + fig("p37-fahrer2", F2, -34, -92, G * 0.9))
    + form("M-284 -232L-276 -362Q-274 -378 -258 -378H56Q72 -378 78 -366L122 -232L252 -222Q280 -218 284 -194V-116H282C274 -168 236 -190 180 -190S86 -168 78 -108H-68C-76 -168 -114 -190 -170 -190S-264 -168 -272 -116H-288V-218ZM-96 -230H92L58 -346H-96ZM-252 -230H-122V-346H-246Z", WEISS, 3.5).replace("<path", '<path fill-rule="evenodd"')
    + form("M-250 -230V-268Q-250 -276 -242 -276H-206V-230ZM-200 -230V-296H-150V-230Z", RA, 3) + strich("M-250 -230H-122", 3.5)
    + form("M-284 -116C-276 -180 -232 -204 -170 -204S-64 -180 -56 -104H-68C-76 -168 -114 -190 -170 -190S-264 -168 -272 -116Z", INK, 3) + form("M66 -104C74 -180 118 -204 180 -204S286 -180 294 -116H282C274 -168 236 -190 180 -190S86 -168 78 -108Z", INK, 3)
    + strich("M-108 -346V-112M-108 -212H66M92 -230L70 -196M132 -214L262 -204", 3) + strich("M-90 -196H-64", 6) + kiste(-70, -108, 148, 14, INK, 3) + form("M268 -198Q284 -194 284 -176T268 -154Z", WEISS, 3.5) + form("M276 -138H306V-116H276Z", INK, 3) + form("M-288 -140H-306V-116H-288Z", INK, 3)
    + kiste(-318, -262, 30, 118, INK, 3) + strich("M-311 -250V-156M-296 -250V-156", 2.5, WEISS) + form("M104 -286V-392Q104 -408 120 -408H134V-394H118V-280Z", INK, 3)
    + strich("M-262 -378V-396H50V-378M-184 -396V-378M-106 -396V-378M-28 -396V-378", 5) + kiste(-248, -452, 116, 54, WEISS, 3.5) + strich("M-218 -452V-398M-162 -452V-398M-200 -452V-462H-180V-452", 3.5) + form("M-120 -398V-430Q-120 -440 -110 -440H-16Q-6 -440 -6 -430V-398Z", INK, 3) + strich("M-88 -436V-402M-38 -436V-402", 3, WEISS) + form("M4 -398Q0 -430 22 -430T42 -398Z", RA, 3.5);
  // Pfosten am Ende des Ackers: bekommt den grünen Haken, wenn das zweite Auto oben ist
  const pf = ab(f, 186, 10), tafel = rohr(`M1790 ${r1(h(1790) + 4)}V320`, 14, 5) + bei(1790, 240, kiste(-82, -82, 164, 164, WEISS, 5) + kiste(-62, -62, 124, 124, f >= 188 ? GRUEN : PAPIER, 3.5) + haken(-2, 2, 1.05, anteil(f, 188, 10), INK, 17), 0, 1 + 0.12 * nach(f, 188, 5, 0.7));
  const furchen = [44, 92, 146, 206].map((d, i) => strich((() => { let p = ""; for (let x = 600 - i * 30; x <= 1960; x += 30) p += (p ? "L" : "M") + x + " " + r1(mische(h(x), YB, d / 260) + d + 6 * Math.sin(x * 0.03 + i * 2)); return p; })(), 3)).join("");
  return himmel(0, 70) + [[90, 300, 1], [380, 330, 4]].map(([a, c, i]) => baum(a, YB - 2, c, i)).join("") + [[1180, 300, 5], [1560, 360, 3]].map(([a, c, i]) => baum(a, h(a) + 4, c, i)).join("") + haus37(200, YB - 2, 210, 230, 1) + tafel
    + bei(X2, y2, wagen2, w2) + rad2(X2 - 170) + rad2(X2 + 180) + form(boden37(0) + `V1100H-20Z`, PAPIER, 3.5) + strich("M-20 990H470", 5) + strich("M20 918H130M220 918H330", 5) + form("M560 846L600 880L540 906L590 944L500 990H470", PAPIER, 3.5) + furchen
    + haufen + bei(X1, y1, form("M-262 -70V-120L-190 -146H200L272 -120V-70Z", INK, 0), w1) + unten1 + bei(X1, y1, wagen1 + spritz + glanz, w1) + (fest > 0.05 ? form((q => `M${q(-130, 34)}Q${q(-112, 6)} ${q(-84, 14)}T${q(-40, 8)}T${q(6, 14)}T${q(56, 8)}T${q(106, 20)}Q${q(150, 40)} ${q(96, 58)}T${q(-10, 70)}T${q(-96, 60)}Q${q(-150, 52)} ${q(-130, 34)}Z`)((a, b) => r1(X1 - 190 + a * (0.5 + 0.5 * fest)) + " " + r1(h(X1 - 190) + D1 + b)), PAPIER, 3.5) : "") + matsch;
}, { standard: "Fahrer mit Tolle", pfau: "Pfau am Steuer" });

/* ---- 336 Tandem mit zwei Lenkern -----------------------------------------
   Zwei sitzen Rücken an Rücken, jede Seite hat Vorderrad, Gabel und Lenker und tritt für sich. Das Rad zuckt hin und her, der
   Wimpel hängt. Dann dreht sich eine Person auf dem Sattel um, greift den Bügel hinter dem Sattel der anderen, und das Rad fährt. */
const p37tandem = motiv(234, f => {
  const G = 1.4, Y = 850, los = 172, s = f < los ? 0 : 1000 * sanft(anteil(f, los, 56)), g = GM, SX = 112, SY = -150;
  // Zerren: erst kurz, dann heftiger, dann leer
  const kraft = ab(f, 14, 12) * (1 - ab(f, 88, 12)), ruck = Math.sin((f - 14) * 0.4) + 0.4 * Math.sin((f - 14) * 1.05);
  const x = 960 + kraft * ruck * 40 * (0.6 + 0.4 * anteil(f, 20, 50)), kipp = kraft * Math.cos((f - 14) * 0.4) * 1.4;
  const wr = (x - 960) / (80 * G) + s / (80 * G), nl = Math.PI / 2;
  // Kurbeln: beim Zerren tritt jede Person in ihre Richtung, im Stand stehen die Pedale waagerecht
  const tritt = kraft > 0 && f < 104 ? 0.42 * (Math.min(f, 88) - 14) - 0.6 * Math.pow(Math.max(f - 88, 0) / 16, 2) * 0 : 0, voll = Math.round(0.42 * 74 / Math.PI) * Math.PI;
  const w0 = f < 14 ? 0 : f < 88 ? (f - 14) / 74 * voll : voll, w1 = s / (52 * G);
  const wB = w0 + w1, wA = f < 138 ? Math.PI - w0 : Math.PI - w0 + w1, K = 21, TY = -82;
  const pedal = (tx, w) => [0, 1].map(i => [tx + Math.cos(w + i * Math.PI) * K, TY + Math.sin(w + i * Math.PI) * K]);
  const dreht = MENSCH.weich((f - 132) / 22), hebt = 34 * Math.sin(Math.PI * anteil(f, 130, 28)), keucht = ab(f, 92, 10) * (1 - ab(f, 114, 10)), atem = keucht * Math.sin((f - 92) * 0.7);
  const schaut = ab(f, 112, 10) * (1 - ab(f, 164, 10)), zieht = kraft;
  const miene = f < 14 ? { mund: "ruhig" } : f < 92 ? STRENG : f < 114 ? { augen: "zu", brauen: "sorge", mund: "o" } : f < los + 4 ? { augen: "gross", brauen: "hoch", mund: "klein" } : { augen: "froh", mund: "lachen" };
  // B (Vollbart) blickt nach rechts, A (Mütze) nach links und dreht sich über vorn nach rechts
  const lehne = q => 13 + 7 * zieht * Math.max(0, q * ruck) + 12 * keucht - 8 * schaut + 1.5 * atem;
  const griffB = [SX + 96, -236], griffA = [-SX - 96, -236], buegel = [2, -232];
  const pb = pedal(SX + 14, wB), pa = pedal(-SX + 6 * dreht * 2 - 14 * (1 - dreht), wA);
  const bB = f < 118 || f > 160 ? 90 : 90 - 45 * schaut, sB = [SX, SY + atem * 2];
  const nahB = { zu: griffB, hand: "faust" }, B = rittlings({ x: SX, y: 0, g, strich: 5 / G, wer: "vollbart", blick: 90, sitz: sB, lehne: lehne(1), kopf: { neig: -4 + 14 * keucht - 10 * schaut }, lid: MENSCH.lid(f, 2), ...miene, arme: [nahB, nahB], beine: pb.map(q => ({ fuss: q, winkel: 6 })) });
  const bA = (270 + 180 * dreht) % 360, links = dreht < 0.5, sA = [-SX, SY - hebt + atem * 2];
  const los1 = MENSCH.weich((f - 126) / 8), fest = MENSCH.weich((f - 150) / 12), blA = bA * Math.PI / 180, frei = [-1, 1].map(s => ({ zu: [-SX + g * (20 * Math.sin(blA) + s * 22 * Math.cos(blA)), SY - hebt - g * (20 - 14 * Math.abs(Math.cos(blA)))], hand: "offen" })), g1 = { zu: griffA, hand: "faust" }, g2 = { zu: buegel, hand: "faust" };
  const armA = [0, 1].map(i => links ? { von: g1, nach: frei[i], t: los1, hand: los1 > 0.4 ? "offen" : "faust" } : { von: frei[i], nach: g2, t: fest, hand: fest > 0.6 ? "faust" : "offen" });
  // Beim Umdrehen schwingt erst das ferne Bein über die Stange nach vorn, dann das andere nach hinten
  const huepf = i => { const m = i ? 0.75 : 0.25, q = 1 - Math.abs(dreht - m) / 0.25; return q > 0 ? sanft(q) : 0; };
  const fa = (x => x)(pa), A = rittlings({ x: -SX, y: 0, g, strich: 5 / G, wer: "muetze", blick: bA, sitz: sA, lehne: links ? lehne(-1) * (1 - dreht) : lehne(0), kopf: { neig: -4 + 14 * keucht - 8 * schaut }, lid: MENSCH.lid(f, 5), ...(f > 128 && f < 160 ? { mund: "ruhig" } : miene), arme: armA, beine: fa.map((q, i) => ({ fuss: [q[0], q[1] - 92 * huepf(i)], winkel: 6 + 16 * huepf(i) })) }, bA > 312 || bA < 48);
  // Rahmen: an beiden Enden Steuerrohr, Gabel und Lenker, dazwischen Ober- und Unterrohr, zwei Sattelrohre
  const ende = r => { const kopf = [r * 226, -186], X = q => r * q; return { gabel: rohr(linie([X(270), -80], [X(232), -170]), 10, 3.5), steuer: rohr(linie([X(232), -168], [X(218), -206]), 15, 3.5), vorbau: rohr(linie([X(218), -206], [X(214), -222]), 9, 3.5) + strich(`M${X(216)} -224Q${X(232)} -250 ${X(214)} -246L${X(188)} -234`, 11) + strich(linie([X(212), -245], [X(190), -235]), 17) }; };
  const l = ende(-1), r = ende(1), st = q => rohr(linie([q, -80], [q, -146]), 11, 3.5), sattel = q => form(`M${q - 34} ${SY + 2}Q${q} ${SY - 10} ${q + 34} ${SY + 2}Q${q + 30} ${SY + 16} ${q} ${SY + 14}Q${q - 30} ${SY + 16} ${q - 34} ${SY + 2}Z`, INK, 3);
  const rahmen = rohr(linie([-228, -184], [-SX, -138], [SX, -138], [228, -184]), 11) + rohr(linie([-230, -172], [-SX, -80], [SX, -80], [230, -172]), 12) + rohr(linie([-SX, -80], [0, -138], [SX, -80]), 9) + st(-SX) + st(SX);
  // der Bügel hinter dem Sattel: vom Sattelrohr der vorderen Person nach hinten oben
  const halter = rohr(linie([SX - 4, -132], [30, -176], [14, -226]), 9) + strich(linie([20, -231], [-8, -231]), 17);
  const kurbel = (px, w, vorn) => { const [a, b] = pedal(px, w), q = vorn ? a : b; return (vorn ? kreis(px, TY, 24, WEISS, 3.5) + kreis(px, TY, 15, WEISS, 3) : "") + strich(linie([px, TY], q), 9) + strich(linie([q[0] - 15, q[1] + 3], [q[0] + 15, q[1] + 3]), 8); };
  const xa = -SX + 6 * dreht * 2 - 14 * (1 - dreht), xb = SX + 14, kette = strich(linie([xa, TY - 24], [xb, TY - 24]) + linie([xa, TY + 24], [xb, TY + 24]), 2.5);
  // Wimpel an der Stange zwischen den beiden: hängt schlaff, dann steht er im Fahrtwind
  const wind = f < los ? 0 : ab(f, los + 4, 22) * (1 - 0.35 * ab(f, 220, 14)), mx = -52, my = -560;
  const wx = i => mische(8 + i * 5 + kraft * ruck * -4 * i, -i * 32, wind), wy = i => mische(i * 27, 8 + 9 * Math.sin(i * 1.5 - f * 0.75) * wind + i * 2, wind);
  let o = "", v = ""; for (let i = 0; i <= 5; i++) { o += (i ? "L" : "M") + r1(mx + wx(i)) + " " + r1(my + wy(i)); v = "L" + r1(mx + wx(i) + (1 - wind) * (26 - 3 * i)) + " " + r1(my + wy(i) + wind * (74 - i * 13) + (1 - wind) * 6) + v; }
  const wimpel = rohr(linie([mx, -138], [mx, my]), 7, 3) + form(o + v + "Z", GRUEN, 3.5);
  const R = q => rad(q, -80, 80, wr, { speichen: 10, nabe: 9, reifen: 11 }), hintenA = links ? 1 : 0;
  const rad2 = bei(x, Y, wimpel + R(-270) + R(270) + l.gabel + r.gabel + kurbel(xa, wA, false) + kurbel(xb, wB, false) + kette + A[0] + B[0] + rahmen + halter + l.steuer + r.steuer + kurbel(xa, wA, true) + kurbel(xb, wB, true) + sattel(-SX) + sattel(SX) + l.vorbau + r.vorbau + A[1] + B[1], kipp, G);
  const pfeile = kraft > 0.3 ? bei(x, Y, [-1, 1].map(r => { const k = Math.max(0, r * ruck) * 26; return strich(linie([r * (320 + k), -330], [r * (390 + k), -330]) + linie([r * (366 + k), -354], [r * (390 + k), -330], [r * (366 + k), -306]), 5); }).join(""), 0, 1.4) : "";
  let sb = ""; for (let a = 22; a < 88; a += 8) { const r = Math.sin((a - 14) * 0.4) > 0 ? -1 : 1; sb += staub(960 + r * 380, Y, f, a, 12, 0.7); }
  return himmel(s, 60) + kulisse(s, Y, 300) + strasse(s, Y) + sb + pfeile + rad2;
});
kann("p37-t1", "muetze", {});

/* ---- 349 Fahrschule ------------------------------------------------------
   Aufgeschnittener Wagen: vorn lenkt die KI, hinten sitzt ein Mensch mit der zweiten Bremse. Ein Ball springt auf die
   Straße, die KI hakt ihn ab und fährt weiter. Das Kind hinter dem Ball sieht nur der Mensch. */
/* hinten im Wagen: Gesäß auf dem Sitz, der Fuß auf dem Pedal */
kann("p37-lehrer", "schnauzer", (() => { const f0 = [{ fuss: [25, -6], winkel: -20 }, { fuss: [22, -2] }], f1 = [{ fuss: [28, -8], winkel: -8 }, { fuss: [22, -2] }], b = { sitz: [0, -9], fuesse: f0, lehne: -5, mund: "ruhig", arme: [A(24, 34), A(20, 34)] }, z = { ...b, lehne: 4, ...SCHRECK, arme: [A(24, 34), ZEIGT] }, br = { ...b, fuesse: f1, lehne: -13, ...STRENG, arme: [STOPP, STOPP] }, ru = { ...br, lehne: 13, ...SCHRECK };
  return { sitzt: b, zeigt: folge(b, z, 9), bremst: folge(z, br, 6), ruckt: folge(br, ru, 8), atmet: folge(ru, { ...b, fuesse: f1, augen: "zu", mund: "o", arme: [A(98, 116, "offen"), A(20, 34)] }, 16) }; })());
geht("p37-kind", "rennt", 46, { lehne: 9, augen: "froh", mund: "lachen", arme: [A(66, 20, "offen"), A(80, 14, "offen")] }, { lauf: true });
/* Das Kind bückt sich nach dem Ball und hebt ihn vor den Bauch: beide Hände bleiben am Ball */
kann("p37-kind", "", { fasst: i => { const u = MENSCH.weich(i / 9), v = MENSCH.weich((i - 18) / 12), t = u * (1 - v), by = mische(-12, -40, v), b = MENSCH.beuge(0.8 * t), an = MENSCH.weich((i - 1) / 8), weit = [A(66, 20, "offen"), A(80, 14, "offen")];
  return { ...b, lehne: (b.lehne || 0) + 9 * (1 - u), fuesse: [[5, 0], [-5, 0]], amBall: an, weit, balle: [[16, by + 9], [21, by + 10]], ...(v > 0.5 ? { augen: "gross", mund: "klein" } : { augen: "froh", mund: "lachen" }) }; } });
const p37schule = motiv(192, f => {
  const Y = 850, G = 0.98, v = 13, br = 82, t = klemme(f - br, 0, 24), s = v * Math.min(f, br) + v * (t - t * t / 48), S = v * br + v * 12, X = 760;
  const nick = f < br ? 0.5 * Math.sin(f * 0.55) : 2.4 * ab(f, br, 7) * (1 - ab(f, br + 23, 5)) + 1.3 * nach(f, br + 25, 5, -0.7), wr = s / 88;
  // Ball und Kind in der Welt; am Ende liegt der Ball bei 1500
  const ende = 1512 + S, tb = f - 34, bw = mische(1560 + v * 34, ende, ab(f, 34, 46, aus));
  const bh = tb < 0 ? 400 : tb < 9 ? 330 * (1 - fall(tb / 9)) : tb < 23 ? huepf2((tb - 9) / 14, 130) : tb < 33 ? huepf2((tb - 23) / 10, 52) : tb < 39 ? huepf2((tb - 33) / 6, 16) : 0;
  const kx = f < 58 ? 2400 : mische(2140, 1668, ab(f, 58, 48, aus));
  const kd = 2140 - kx, stopp = ab(f, 100, 10), kh = f < 100 ? lauf("p37-kind", "rennt", kd, 0.8) : ["fasst", f - 100];
  const kY = Y + 14, hb = [kx - 60, mische(kY - 38, kY - 146, ab(f, 118, 12))], hat = ab(f, 104, 9);
  const bx = mische(bw - s, hb[0], hat), by = mische(Y - 40 - bh, hb[1], hat);
  const ball = f < 34 ? "" : bei(bx, by, kreis(0, 0, 40, GRUEN, 5) + strich("M-40 0Q0 -22 40 0M0 -40Q-20 0 0 40", 3.5), (bw - ende) / 40 * 57);
  // Lehrkraft
  const L = haltung("p37-lehrer", [[0, "sitzt"], [44, "zeigt"], [br - 6, "bremst"], [br + 5, "ruckt"], [br + 32, "atmet"]], f);
  const druck = ab(f, br - 5, 5) , gr = f >= br;
  const pedal = strich(`M-160 -96L${r1(-118 + druck * 10)} -150`, 5) + bei(-132 + druck * 12, -140, kiste(-13, -62, 26, 104, gr ? INK : WEISS, 3.5) + strich("M-13 -40H13M-13 -18H13M-13 4H13M-13 26H13", 3, gr ? WEISS : INK), 14 + druck * 8);
  // die KI: Bildschirm auf dem Fahrersitz, zwei Greifer am Lenkrad
  const wach = f >= br + 3, lid = f % 47 > 43 && !wach, dr = f < br ? 7 * Math.sin(f * 0.16) : 0;
  const blick = f < 38 ? 0 : 7, auge = a => wach ? kiste(a - 15, -26, 30, 34, INK, 2) + `<rect x="${a - 8}" y="-20" width="10" height="10" fill="${WEISS}"/>` : lid ? strich(`M${a - 12 + blick} -8h24`, 5) : kiste(a - 10 + blick, -20, 20, 24, INK, 2);
  const kopf = bei(150, -330, kiste(-86, -76, 172, 140, WEISS, 5) + kiste(-68, -60, 136, 108, PAPIER, 3.5) + auge(-30) + auge(30) + (wach ? kiste(-11, 20, 22, 18, INK, 2) : strich(`M${-18 + blick} 24Q${blick} 38 ${18 + blick} 24`, 5)) + strich("M0 -76V-104", 3.5) + kiste(-9, -120, 18, 18, WEISS, 3.5), wach ? 5 * nach(f, br, 9, 0.5) : 0);
  const rumpf = kiste(108, -256, 84, 130, RA, 3.5) + kiste(132, -270, 36, 16, WEISS, 3.5), lx = 330, ly = -226, greif = [-1, 1].map(q => { const p = [lx + Math.sin((dr + 22) * Math.PI / 180) * -q * 34 - 6, ly + q * 44]; return strich(linie([192, -210 + q * 16], [256, -196 + q * 26], p), 17) + strich(linie([192, -210 + q * 16], [256, -196 + q * 26], p), 8, WEISS) + kiste(p[0] - 13, p[1] - 13, 26, 26, WEISS, 3.5); }).join("");
  const lenkrad = strich("M340 -100L330 -226", 10) + bei(lx, ly, strich("M0 -66V66", 17) , 22 + dr) ;
  const sitz = x => form(`M${x - 74} -110V-126Q${x - 74} -146 ${x - 50} -146H${x + 40}V-110ZM${x - 70} -140L${x - 106} -330Q${x - 88} -346 ${x - 70} -330L${x - 40} -140Z`, RA, 3.5);
  const innen = form("M-606 -112V-240L-560 -262L-470 -270L-400 -500H170L392 -276L560 -248Q606 -236 606 -180V-112Z", PAPIER, 5);
  const kante = form("M-620 -112H620V-62H506A106 106 0 0 0 294 -62H-274A106 106 0 0 0 -486 -62H-620Z", RA, 5) + strich("M392 -276V-112M-470 -270V-112", 3.5);
  const dach = form("M-412 -500H182L170 -476H-392Z", WEISS, 5) + bei(-120, -500, form("M-84 0L-70 -62H70L84 0Z", WEISS, 3.5) + strich("M-34 -31H26M10 -47L28 -31L10 -15", 5)), motor = kiste(430, -214, 128, 86, WEISS, 3.5) + strich("M430 -186H558M430 -158H558M456 -214V-236H500V-214", 3.5) + kiste(590, -206, 26, 40, WEISS, 3.5) + kiste(-616, -214, 18, 42, WEISS, 3.5);
  const wagen = innen + motor + sitz(-250) + sitz(140) + fig("p37-lehrer", L, -262, -104, G) + pedal + lenkrad + rumpf + kopf + greif + kante + dach + strich("M176 -486L392 -276", 5);
  const raeder = [-380, 400].map(x => rad(X + x, Y - 88, 88, wr, { speichen: 5, reifen: 24, nabe: 20 })).join("");
  // Sucherrahmen der KI: folgt dem Ball und hakt ihn ab
  const su = f >= 48 && f < br + 6 ? (() => { const g = 1 + 0.6 * (1 - ab(f, 48, 7)), r = 74 * g; return strich([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => linie([bx + p * r, by + q * (r - 26)], [bx + p * r, by + q * r], [bx + p * (r - 26), by + q * r])).join(""), 5) + (f >= 56 ? bei(bx - 92, by - 92, kiste(-30, -30, 60, 60, WEISS, 3.5) + haken(-1, 1, 0.5, anteil(f, 56, 7), INK, 5)) : ""); })() : "";
  const ruf = f >= 70 && f < br + 14 ? bei(X - 270, 250, form("M-13 -76H13L8 6H-8Z", INK, 3) + kiste(-9, 22, 18, 18, INK, 3), 0, 0.6 + 0.4 * ab(f, 70, 5)) : "";
  const quietsch = f > br && f < br + 24 ? strich([-380, 400].map(x => [0, 1, 2].map(i => linie([X + x - 96 - i * 26 - (f % 3) * 7, Y - 14 - i * 20], [X + x - 150 - i * 34 - (f % 3) * 7, Y - 18 - i * 24])).join("")).join(""), 5) : "";
  const spur = f > br ? strich([-380, 400].map(x => linie([X + x - (s - v * br), Y + 7], [X + x, Y + 7])).join(""), 5) : "";
  // Hände des Kinds am Ball: von den ausgestreckten Armen zum Ball
  const kindBall = () => { const q = MENSCH.misch(figur("p37-kind", lauf("p37-kind", "rennt", kd, 0.8), kx, kY, 0.8, true), figur("p37-kind", kh, kx, kY, 0.8, true), MENSCH.weich((f - 99) / 7)), { amBall, weit } = figur("p37-kind", kh, kx, kY, 0.8, true), zu = [[6, 36], [22, 30]].map(([a, b]) => ({ zu: [bx + a, by + b], hand: "offen" })); return MENSCH.zeichne({ ...q, arme: [1, 0].map(i => amBall >= 1 ? zu[i] : { von: weit[i], nach: zu[i], t: amBall, hand: "offen" }), ding: ball }); };
  return himmel(s, 60) + kulisse(s, Y, 300, 620) + strasse(s, Y)
    + spur + bei(X, Y, wagen, nick) + raeder + quietsch + (f >= 58 ? (f >= 100 ? kindBall() : fig("p37-kind", kh, kx, kY, 0.8, true) + ball) : ball) + su + ruf;
});

/* ---- 357 Parkuhr am Projekt ----------------------------------------------
   Links ein halbes Haus mit gestricheltem Plan, rechts die Parkuhr. Zwischen Klingeln und Klingeln bleibt Zeit für
   höchstens einen Stein. Als die Taschen leer sind, schnappt die Kralle zu. */
geht("p37-bau", "rennt", 56, { lehne: 12, augen: "gross", brauen: "sorge", mund: "o" }, { lauf: true });
geht("p37-bau", "muede", 46, { lehne: 20, kruemme: 6, augen: "kneifen", brauen: "sorge", mund: "welle" }, { lauf: true });
kann("p37-bau", "bauhelm", (() => { const st = { fuesse: [[5, 0], [-5, 0]], arme: [VORN, VORN], mund: "ruhig" }, setzt = { ...st, lehne: 6, arme: [A(64, 16, "offen"), A(70, 16, "offen")], mund: "gepresst" }, frei = { ...st, arme: [HAENGT, HAENGT] }, wirft = { ...frei, lehne: 6, mund: "gepresst", arme: [HAENGT, A(82, 8, "zeigen")] }, sucht = { ...frei, blick: 45, h: [[-19, -30], [15, -31]], hand: ["faust", "faust"], ...SORGE }, leer = { ...sucht, h: [[-31, -44], [30, -46]], hand: ["offen", "offen"], augen: "gross", brauen: "sorge", mund: "runter" };
  delete sucht.fuesse; delete leer.fuesse; const steht45 = { ...sucht, h: [[-18, -29], [16, -30]] };
  return { baut: i => i < 7 ? folge(st, setzt, 6)(i) : folge(setzt, frei, 7)(i - 7), horcht: folge(frei, { ...frei, kopf: { neig: -8 }, arme: [HAENGT, A(112, 118, "offen")], ...SCHRECK }, 8), wirft: i => i < 5 ? folge(frei, wirft, 5)(i) : folge(wirft, frei, 6)(i - 5), haelt: st, sucht: folge(steht45, sucht, 6), leer: folge(sucht, leer, 8), traurig: folge(leer, { ...steht45, lehne: 0, kopf: { dy: 2 }, augen: "halb", brauen: "sorge", mund: "runter" }, 12) }; })());
const p37parkuhr = motiv(222, f => {
  const Y = 850, G = 1.12, L = 690, R = 1330, k = "p37-bau";
  // Wege: [Bild von, Bild bis, x von, x bis]
  const wege = [[24, 44, L, R], [54, 74, R, L], [92, 110, L, R], [118, 135, R, L], [139, 154, L, R]];
  const klingelt = [16, 84, 134], muenz = [47, 112];
  const lage = f => {
    let dreht = 0;
    let x = L, links = true, lf = null;
    if (f >= 24) links = false;
    for (const [a, b, p, q] of wege) if (f >= a) { x = mische(p, q, ab(f, a, b - a, t => t < 0.12 ? fall(t / 0.12) * 0.06 : t > 0.88 ? 0.94 + 0.06 * aus((t - 0.88) / 0.12) : 0.06 + (t - 0.12) / 0.76 * 0.88)); links = q < p; if (f < b) lf = lauf(k, a < 118 ? "rennt" : "muede", Math.abs(x - p), G); }
    const h = lf || (f < 24 ? haltung(k, [[0, "baut"], [15, "horcht"]], f) : f < 54 ? haltung(k, [[0, "wirft"]], f - 44) : f < 92 ? haltung(k, [[0, "baut"], [11, "horcht"]], f - 74) : f < 118 ? haltung(k, [[0, "wirft"]], f - 110) : f < 139 ? ["haelt", f - 135] : haltung(k, [[0, "sucht"], [16, "leer"], [36, "traurig"]], f - 154));
    // Umdrehen vor jedem Weg über vorn
    for (const [a, , p, q] of wege) if (f >= a - 5 && f < a) dreht = (q > p ? 1 : -1) * (f - a + 5) / 5;
    return { x, links, h, dreht };
  };
  const { x, links, h } = lage(f), lf = wege.some(([a, b]) => f >= a && f < b);
  // Zeit auf der Uhr: Anteil des Zifferblatts
  const zeit = f < 16 ? 0.24 * (1 - f / 16) : f < 48 ? 0 : f < 84 ? 0.62 * ab(f, 48, 5) * (1 - anteil(f, 54, 30)) : f < 113 ? 0 : f < 134 ? 0.4 * ab(f, 113, 4) * (1 - anteil(f, 118, 16)) : 0;
  const alarm = klingelt.reduce((s, a, i) => { const e = [47, 112, 172][i]; return f >= a && f < e ? 1 : s; }, 0), zitter = alarm ? Math.sin(f * 2.6) * 2.2 : 0;
  const w = -Math.PI / 2 + PI2 * zeit, keil = zeit > 0.002 ? form(`M0 0V-96A96 96 0 ${zeit > 0.5 ? 1 : 0} 1 ${r1(Math.cos(w) * 96)} ${r1(Math.sin(w) * 96)}Z`, GRUEN, 3.5) : "";
  const uhr = kiste(-17, -360, 34, 360, INK, 3.5) + kiste(-62, -16, 124, 16, INK, 3.5) + strich("M-7 -350V-24", 3, WEISS) + bei(0, -360, form("M-134 0V-262Q-134 -300 -96 -300H96Q134 -300 134 -262V0Z", INK, 5) + strich("M-122 -12V-258Q-122 -288 -92 -288H92Q122 -288 122 -258V-12Z", 3, WEISS) + bei(0, -172, `<rect x="-104" y="-104" width="208" height="208" fill="${PAPIER}" stroke="${INK}" stroke-width="5"/>` + keil + strich([...Array(12)].map((_, i) => { const a = i * PI2 / 12; return linie([Math.cos(a) * 84, Math.sin(a) * 84], [Math.cos(a) * 97, Math.sin(a) * 97]); }).join(""), 3.5) + strich(linie([0, 0], [Math.cos(w) * 80, Math.sin(w) * 80]), 5) + kreis(0, 0, 9, INK, 2)) + kiste(-96, -52, 58, 32, WEISS, 3.5) + strich("M-88 -36H-46", 5) + kiste(20, -56, 78, 40, RA, 3.5), zitter)
    + (alarm ? strich([-1, 1].map(s => [0, 1].map(j => { const r = 24 + j * 26 + (f % 4) * 3; return `M${s * (138 + r)} ${-560 - r * 0.7}Q${s * (152 + r * 1.35)} -530 ${s * (138 + r)} ${-500 + r * 0.7}`; }).join("")).join(""), 5) : "");
  // Münze: aus der Hand in den Schlitz
  const slot = [1660 - 90, Y - 396], muenze = muenz.map(a => { const t = anteil(f, a - 3, 6); if (f < a - 3 || f > a + 3) return ""; const p = hand(k, h, 1, x, Y, G); return kreis(mische(p[0] + 20, slot[0], t), mische(p[1], slot[1], t) - 50 * Math.sin(Math.PI * t), 17, WEISS, 3.5); }).join("");
  // Haus: Plan gestrichelt, Steine von unten
  const S = 104, HX = 130, stein = (i, dx = 0, dy = 0) => { const r = Math.floor(i / 4), c = i % 4; return kiste(HX + c * S + dx, Y - (r + 1) * 84 + dy, S, 84, i % 3 === 1 ? RA : WEISS, 3.5); };
  const plan = strich(`M${HX} ${Y}V${Y - 336}L${HX + 208} ${Y - 500}L${HX + 416} ${Y - 336}V${Y}M${HX - 34} ${Y - 310}L${HX + 208} ${Y - 500}L${HX + 450} ${Y - 310}M${HX + 156} ${Y - 252}h104v-84h-104z`, 4, INK, ' stroke-dasharray="16 14"');
  let steine = ""; for (let i = 0; i < 5; i++) steine += stein(i);
  const setz = (a, i) => { if (f < a) return ""; const u = ab(f, a, 7, fall); return stein(i, (1 - u) * 60, -(1 - u) * 90); };
  steine += setz(6, 5) + setz(76, 6);
  // Stein in der Hand: beim Zurücklaufen vom Stapel gegriffen, am Ende bleibt er übrig
  const hebt = f => f < 6 || (f >= 60 && f < 76) || (f >= 124 && f < 154);
  const liegt = f >= 154 ? (u => kiste(mische(R + 24 * GM * G, 1452, klemme(u)) - 46, Y - mische(40 * GM * G + 37, 56, u >= 1 ? 1 : fall(u)) - (u > 1 && u < 1.8 ? huepf2((u - 1) / 0.8, 14) : 0), 92, 74, WEISS, 5))((f - 153) / 7) + staub(1452, Y + 18, f, 160, 10, 0.8) : "";
  const pose = f => { const { x, links, h, dreht } = lage(f), q = f >= 154 && f < 163 ? MENSCH.misch(figur(k, lage(153).h, x, Y, G, false), figur(k, h, x, Y, G, links), MENSCH.weich((f - 153) / 10)) : figur(k, h, x, Y, G, links); if (dreht) q.blick = (links ? 270 : 90) + 180 * dreht; if (!hebt(f)) return q;
    const t = [x + (links ? -1 : 1) * 24 * GM * G, Y - 40 * GM * G]; return { ...q, arme: [-8, 8].map(d => ({ zu: [t[0] + d, t[1] + 34], hand: "offen" })), ding: kiste(t[0] - 46, t[1] - 37, 92, 74, WEISS, 5) }; };
  const person = MENSCH.zeichne(geglaettet(f, 3, pose));
  // Kralle: zwei Backen schlagen zu, das Schloss fällt ein
  const kr = ab(f, 172, 9, fall), auf = f >= 172 ? (1 - kr) * 1 : 1, beb = nach(f, 181, 6, 1.4) * 7;
  const backe = s => bei(HX + 208 + s * (232 + auf * 60), Y - 150 - auf * 420, form(`M${s * 34} 150V-96H${-s * 60}V-46H${-s * 14}V100H${-s * 60}V150Z`, WEISS, 5) + [-66, -8, 56, 120].map(q => kreis(s * 10, q, 7, INK, 2)).join(""), s * auf * 28);
  const kralle = f >= 172 ? backe(-1) + backe(1) + bei(HX + 208, Y - 230 - auf * 520, strich("M-206 0H206", 26) + strich("M-206 0H206", 15, WEISS) + form("M-52 6H52V96H-52Z", WEISS, 5) + strich("M-30 6V-26A30 30 0 0 1 30 -26V6", 11) + kreis(0, 44, 10, INK, 2) + strich("M0 48V70", 5)) + staub(HX - 40, Y, f, 181, 14, 1.3) + staub(HX + 456, Y, f, 181, 14, 1.3) : "";
  const tropf = f >= 100 && f < 172 && lf ? strich([0, 1, 2].map(i => { const t = (f * 0.09 + i / 3) % 1; return linie([x + (links ? 1 : -1) * (50 + t * 70), Y - 440 * G + i * 24 + t * 30], [x + (links ? 1 : -1) * (68 + t * 74), Y - 440 * G + i * 24 + t * 30 + 6]); }).join(""), 3.5) : "";
  let st = ""; for (const [a, b, p, q] of wege) for (let i = 0; i < 3; i++) st += staub(mische(p, q, i * 0.3 + 0.04), Y, f, a + 1 + i * (b - a) * 0.3, 10, 0.6);
  return himmel(60, 50) + NATUR.platte(70, 1850, Y, { tiefe: 120, dicke: 20 }) + [[1010, 0], [1106, 0], [1058, 1], [1202, 0]].slice(0, f < 60 ? 4 : f < 124 ? 3 : 2).map(([a, r]) => kiste(a, Y - 74 - r * 74, 92, 74, WEISS, 3.5)).join("") + plan + bei(0, beb, steine + kralle) + bei(1660, Y, uhr) + st + person + liegt + muenze + tropf;
});

/* ---- 409 Ampel im Nichts -------------------------------------------------
   Keine Straße, kein Auto. Die Figur wartet trotzdem auf Grün, geht zwei Schritte und erstarrt, als es umspringt. */
const p37ampel = motiv(118, f => {
  const G = 6, Y = 880, gruen = f >= 66 && f < 90, X0 = 560, L = 30;
  const w = 210 * sanft(anteil(f, 70, 26)), x = X0 + w, u = 1.3 - 210 / (L * G) + w / (L * G);
  // Warten: Blick nach links und rechts, auf die Uhr am Handgelenk, mit der Fußspitze tippen
  const steht = { blick: 90, arme: [HAENGT, HAENGT], mund: "ruhig" }, uhr = MENSCH.weich((f - 38) / 8) * (1 - MENSCH.weich((f - 54) / 8)), kopf = 45 * MENSCH.weich((f - 12) / 5) * (1 - MENSCH.weich((f - 36) / 5)), weit = MENSCH.weich((f - 23) / 7) * (1 - MENSCH.weich((f - 32) / 5));
  const blick = 90 - kopf - 50 * weit, tipp = f >= 56 && f < 66 ? Math.abs(Math.sin((f - 56) * 0.63)) : 0;
  let p;
  if (f < 70) p = { ...steht, blick, augen: kopf > 5 ? "gross" : "punkt", arme: [{ von: HAENGT, nach: { winkel: [32, 104], hand: "faust" }, t: uhr }, HAENGT], kopf: { neig: 12 * uhr }, mund: uhr > 0.5 ? "gerade" : "ruhig", beine: [{ fuss: [x - 20 + 0, Y] , winkel: 0 }, { fuss: [x + 20, Y - 2], winkel: -18 * tipp }].map(q => Math.abs(blick - 90) > 20 ? undefined : q) };
  else { const st = MENSCH.weich((f - 90) / 5), a = schreiten(u, L), an = MENSCH.weich((f - 70) / 6); p = { ...a, blick: 90, beine: a.fuesse.map((q, i) => ({ fuss: [x + mische([-20, 20][i], q.fuss[0] * G, an), Y + q.fuss[1] * G * an], winkel: q.winkel * an })), huefte: [0, a.huefte[1] * an], ...(f < 90 ? { augen: "froh", mund: "froh" } : SCHRECK), lehne: -5 * st, arme: a.arme.map((q, i) => f < 90 ? { von: HAENGT, nach: q, t: an } : { von: q, nach: { winkel: i ? [58, 20] : [-40, 8], hand: "offen" }, t: st }) }; }
  if (p.beine && !p.beine[0]) delete p.beine;
  const figur = MENSCH.zeichne({ x, y: Y, g: G, wer: "hut", lid: MENSCH.lid(f, 2), ...p });
  const mann = (geht, an) => { const c = an ? (geht ? GRUEN : WEISS) : "none", w = an ? 0 : 3, r = `stroke="${an ? "none" : WEISS}" stroke-width="${w}"`;
    return `<circle cx="0" cy="-58" r="17" fill="${c}" ${r}/>` + (geht ? `<path d="M-14 -36H12L38 -6L28 4L10 -14V8L34 56H16L-4 20L-22 56H-40L-14 6V-14L-30 6L-40 -2Z" fill="${c}" ${r}/>` : `<path d="M-26 -36H26V14H16V58H-16V14H-26Z" fill="${c}" ${r}/>`); };
  const feld = (y, geht, an) => kiste(-92, y, 184, 190, INK, 3.5) + bei(0, y + 98, mann(geht, an), 0, 1.05);
  const licht = kiste(-122, -640, 244, 440, WEISS, 5) + feld(-616, false, !gruen) + feld(-412, true, gruen) + [-616, -412].map(y => form(`M-104 ${y + 2}L-128 ${y - 26}H128L104 ${y + 2}Z`, RA, 3.5)).join("");
  const mast = kiste(-13, -204, 26, 204, WEISS, 5) + kiste(-46, -14, 92, 14, WEISS, 5) + kiste(-30, -132, 60, 72, RA, 3.5) + kreis(0, -96, 13, WEISS, 3.5);
  const klick = [66, 90].map(a => { const u = (f - a) / 7; return u < 0 || u >= 1 ? "" : strich([[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]].map(([p, q]) => linie([1330 + p * (150 + 30 * u), Y - 420 + q * 130], [1330 + p * (180 + 40 * u), Y - 420 + q * 145])).join(""), 5); }).join("");
  // ein Strauchballen rollt über die Platte, springt an der Kante und fällt hinten herunter
  const bx = -160 + f * 25, bu = (((bx + 60) % 330) + 330) % 330 / 330, by = Y - 78 - huepf2(klemme(bu), 80), ball = bei(bx, by, kreis(0, 0, 50, WEISS, 3.5) + strich([0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * 0.9; return `M${r1(Math.cos(a) * 50)} ${r1(Math.sin(a) * 50)}Q${r1(Math.cos(a + 2) * 34)} ${r1(Math.sin(a + 2) * 34)} ${r1(Math.cos(a + 2.7) * 50)} ${r1(Math.sin(a + 2.7) * 50)}`; }).join(""), 3), bx * 1.1);
  // Trockene Erde als Platte: Risse und ein Knochen aus Stein statt einer Straße
  const risse = strich(`M250 ${Y + 34}l90 -14l46 22M760 ${Y - 20}l80 10l36 -12M940 ${Y + 36}l110 -12l60 16M1180 ${Y - 16}l70 14M1500 ${Y + 30}l90 -16l70 14M1560 ${Y - 26}l60 10M390 ${Y - 26}l60 12`, 3), halm = (a, b) => strich([-2, -1, 0, 1, 2].map(j => linie([a + j * 4, b], [a + j * 13, b - 34 + Math.abs(j) * 8])).join(""), 3);
  return NATUR.platte(110, 1810, Y, { tiefe: 150, dicke: 20 }) + risse + halm(240, Y - 40) + halm(1690, Y - 30) + halm(1010, Y - 54) + ball + bei(1330, Y, mast + licht) + klick + figur;
});

/* ---- 438 Stützräder in der Luft ------------------------------------------
   Das Rad fährt längst von allein, das Stützrad dreht sich frei in der Luft. Eine zweite Person läuft mit, löst es und
   behält es in der Hand. Es geschieht nichts: Die Fahrt geht einfach weiter. */
geht("p37-helfer", "rennt", 54, { lehne: 8, mund: "ruhig" }, { lauf: true });
kann("p37-helfer", "brille", { });
const p37stuetz = motiv(240, f => {
  const G = 1.32, Y = 850, v = 13, los = 118, ende = 212, g = GM * G;
  const s = v * Math.min(f, ende) + v * 28 * (t => t - t * t / 2)(anteil(f, ende, 28));                 // rollt am Schluss aus
  const x = 1010 + 240 * ab(f, 142, 74), wr = s / (80 * G), wipp = 0.5 * Math.sin(f * 0.5) * (f < ende ? 1 : 0);
  // Rad des Kindes: Kurbel, Griff, Sattel in der Gruppe
  const kur = s / (52 * G), T = [44, -76], K = 20, pedal = [0, 1].map(i => [T[0] + Math.cos(kur + i * Math.PI) * K, T[1] + Math.sin(kur + i * Math.PI) * K]), griff = [140, -226], froh = f > 156 || f > 44 && f < 66;
  const kind = rittlings({ x: 24, y: 0, g: GM * 0.92, strich: 5 / G, wer: "helm", blick: 90, sitz: [24, -146], lehne: 13, kopf: { neig: froh ? -8 : -3 }, lid: MENSCH.lid(f, 3), ...(froh ? { augen: "froh", mund: "lachen" } : { mund: "ruhig" }), arme: [{ zu: griff, hand: "faust" }, { zu: griff, hand: "faust" }], beine: pedal.map(q => ({ fuss: q, winkel: 6 })) });
  // das kleine Rad: hängt am Ausleger, dreht frei, wackelt beim Lösen, bleibt dann in der Hand
  const nr = 34, frei = f < los ? f * 0.42 : los * 0.42 + 6 * (1 - Math.exp(-(f - los) / 14)), locker = f < 74 ? 0 : anteil(f, 74, los - 74), wackel = locker * 7 * Math.sin(f * 0.75), ab_ = f >= los;
  const klein = (nx, ny, r) => rad(nx, ny, r, frei, { speichen: 5, nabe: r * 0.33, reifen: r * 0.18, farbe: GRUEN });
  const am = dreh([-94, 6], wackel), sitzt = [x + (-52 + am[0]) * G, Y + (-80 + am[1]) * G];
  const luft = ab_ ? "" : strich([0, 1, 2].map(i => { const a = f * 0.42 + i * PI2 / 3; return `M${r1(-146 + Math.cos(a) * 46)} ${r1(-74 + Math.sin(a) * 46)}A46 46 0 0 1 ${r1(-146 + Math.cos(a + 0.7) * 46)} ${r1(-74 + Math.sin(a + 0.7) * 46)}`; }).join(""), 3);
  // Helfer: holt auf, bückt sich im Laufen zum Rad, dreht die Mutter, nimmt es ab, wird langsamer und hält es hoch
  const nahX = 690, hx = f < 44 ? mische(170, nahX, ab(f, 6, 38, aus)) : f < los + 4 ? nahX : nahX - 330 * ab(f, los + 4, 46, t => t * t * (3 - 2 * t));
  const weg = s + hx, L = 54, u = weg / (L * g), still = ab(f, ende + 10, 16), schritt = schreiten(u, L, { lauf: true });
  const buecke = ab(f, 40, 14) * (1 - ab(f, los + 6, 18));
  // Mitlaufen: Die Welt zieht vorbei; wer stehen bleibt, fährt mit der Straße aus dem Bild. Darum joggt er bis zum Schluss mit
  const h0 = [hx + 26 * g * 0.9, Y - 50 * g], jubel = ab(f, los + 40, 14), hoch = [hx + 40 * g, Y - (84 + 1.5 * Math.sin(f * 0.25)) * g], trag = [hx + 27 * g, Y - 46 * g];
  const ziel = ab_ ? [0, 1].map(i => { const a = mische(sitzt0(los)[i], trag[i], ab(f, los, 16)); return mische(a, hoch[i], jubel); }) : sitzt;
  function sitzt0(q) { const w = dreh([-94, 6], 7 * Math.sin(q * 0.75)); return [1010 + (-52 + w[0]) * G, Y + (-80 + w[1]) * G]; }
  const dr = f * 0.55 * locker, greift = MENSCH.weich((f - 46) / 14), am2 = [ziel[0] + (ab_ ? 0 : 9 * Math.cos(f * 0.6) * greift), ziel[1] + (ab_ ? nr * G * 0.9 * ab(f, los, 10) : 9 * Math.sin(f * 0.6) * greift)];
  const greif = i => { const lose = schritt.arme[i], fest = { zu: [am2[0] - (i ? -8 : 10), am2[1] + (i ? -12 : 4)], hand: ab_ && jubel > 0.5 ? "faust" : "faust" }; const t = i ? greift * (1 - ab(f, los + 2, 10)) : greift; return t <= 0 ? lose : t >= 1 ? fest : { von: lose, nach: fest, t, hand: "faust" }; };
  // nah hält das kleine Rad vor dem Körper; der ferne Arm winkt am Schluss mit
  const arme = [greif(1), greif(0)].reverse();
  const kleinRad = ab_ ? klein(ziel[0], ziel[1], nr * G) : "";
  const helfer = MENSCH.zeichne({ x: hx, y: Y, g, wer: "brille", blick: 90, ...schritt, beine: schritt.fuesse.map((q, i) => ({ fuss: [hx + mische(q.fuss[0], [5, -5][i], still) * g, Y + q.fuss[1] * g * (1 - still)], winkel: q.winkel * (1 - still) })), huefte: [0, schritt.huefte[1] * (1 - still) + 2 * buecke], lehne: 8 + 26 * buecke, kruemme: 10 * buecke, kopf: { neig: -14 * buecke - 6 * jubel }, lid: MENSCH.lid(f, 7), ...(jubel > 0.4 ? { augen: "froh", mund: "lachen" } : f > 60 && f < los ? { augen: "punkt", mund: "gepresst" } : { mund: "ruhig" }), arme, ding: kleinRad });
  const ausleger = bei(-52, -80, rohr(linie([0, 0], [-94, 6]), 9) , wackel) + (ab_ ? "" : klein(-52 + am[0], -80 + am[1], nr)) + luft;
  const lenker = rohr(linie([172, -98], [154, -196]), 14) + rohr(linie([155, -192], [152, -222]), 9) + strich("M154 -222Q176 -242 156 -240L130 -228", 11) + strich(linie([154, -239], [132, -229]), 17);
  const kurbel = i => { const q = pedal[i]; return strich(linie(T, q), 9) + strich(linie([q[0] - 14, q[1] + 3], [q[0] + 14, q[1] + 3]), 8); };
  const fahrrad = rad(-52, -80, 80, wr, { speichen: 11, nabe: 9, reifen: 11 }) + rad(196, -80, 80, wr, { speichen: 11, nabe: 9, reifen: 11 }) + rohr(linie([164, -140], [196, -80]), 10) + kurbel(1) + strich(linie([-52, -90], [44, -96]) + linie([-52, -70], [44, -56]), 2.5) + kind[0]
    + rohr(linie([-52, -80], T, [30, -134], [-52, -80]), 9) + rohr(linie(T, [164, -140]), 12) + rohr(linie([30, -134], [160, -176]), 11) + rohr(linie(T, [28, -142]), 11) + kreis(T[0], T[1], 22, WEISS, 3.5) + kreis(T[0], T[1], 13, WEISS, 3) + kurbel(0) + form("M-10 -144Q24 -156 58 -144Q54 -130 24 -132Q-6 -130 -10 -144Z", INK, 3);
  const funke = f >= los && f < los + 8 ? strich([0, 1, 2, 3, 4].map(i => { const a = 2.4 + i * 0.75, r = 56 + (f - los) * 7, q = sitzt0(los); return linie([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r], [q[0] + Math.cos(a) * (r + 22), q[1] + Math.sin(a) * (r + 22)]); }).join(""), 5) : "";
  return himmel(s, 60) + kulisse(s, Y, 300) + strasse(s, Y) + bei(x, Y, (ab_ ? "" : ausleger) + fahrrad + lenker + kind[1], wipp, G) + helfer + funke;
});

/* ---- 439 Reifenwechsel bei voller Fahrt ----------------------------------
   Hinten rollt ein eiförmiges Rad, der Wagen hoppelt. Eine Person hängt am Trittbrett, schraubt es ab, der Wagen
   schleift auf der Achse, das neue Rad wird herausgereicht und angesetzt. Niemand hält an. */
const p37reifen = motiv(226, f => {
  const Y = 850, G = 0.94, K = 1.16, v = 21, s = v * f - (f > 200 ? v * fall(anteil(f, 200, 26)) * 13 : 0), X = 960, R = 100;
  const ei = w => 84 + 34 * Math.pow(Math.max(0, Math.cos(w)), 2) + 6 * Math.cos(2 * w), eiHoehe = w => { let m = 0; for (let i = 0; i < 48; i++) { const a = i * PI2 / 48; m = Math.max(m, ei(a) * Math.sin(a + w)); } return m; };
  const los = 84, neuAb = 112, dran = 146, w0 = s / (92 * K);
  const sack = 58 * (ab(f, los + 2, 7, fall) + 0.18 * nach(f, los + 9, 4, 1.3)) * (1 - ab(f, dran, 12));
  const achse = f < los ? eiHoehe(w0) : f < dran + 12 ? R - sack : R, winkel = Math.atan2(R - achse, 570) * 180 / Math.PI * -1;
  const kippe = p => { const q = dreh([p[0] - 340, p[1] + R], winkel); return [q[0] + 340, q[1] - R]; };
  const nabe = kippe([-230, -R]);
  const eiRad = (x, y, w) => bei(x, y, form("M" + ecken([...Array(40)].map((_, i) => { const a = i * PI2 / 40; return [Math.cos(a) * ei(a), Math.sin(a) * ei(a)]; })).replace(/ /g, "L") + "Z", WEISS, 14) + strich([0, 1, 2, 3, 4].map(i => { const a = i * PI2 / 5; return linie([0, 0], [Math.cos(a) * (ei(a) - 16), Math.sin(a) * (ei(a) - 16)]); }).join(""), 3.5) + kreis(0, 0, 18, WEISS, 3.5), w * 180 / Math.PI);
  const bolzen = (n, w) => [...Array(n)].map((_, i) => { const a = w + i * PI2 / 5; return kreis(Math.cos(a) * 34, Math.sin(a) * 34, 6, INK, 1); }).join("");
  const neuRad = (x, y, w, n = 5) => rad(x, y, R, w, { speichen: 5, reifen: 22, nabe: 22, farbe: GRUEN }) + bei(x, y, bolzen(n, w + 0.6));
  // Personen
  const HS = GM * G * 0.86;
  const D = haltung("p37-fahrer2", [[0, "lenkt"], [170, "winkt"]], f);
  const px = -326, py = -34, bx = -92, byy = -128;
  // Weg des neuen Rads: aus dem Wagen in die Hand, dann auf die Achse
  
  const u1 = ab(f, neuAb - 8, 18), u2 = ab(f, neuAb + 14, dran - neuAb - 14), nx = mische(mische(-70, -196, u1), nabe[0] , u2), ny = mische(mische(-225, -306, u1), -R, u2);
  // altes Rad: löst sich, hüpft davon
  const t = f - los, alt = t >= 0 && t < 50 ? eiRad(X + (nabe[0] - 12 * Math.min(t, 8) / 2 - (t > 6 ? fall(Math.min((t - 6) / 26, 1.7)) * 760 : 0)) * K, Y - (eiHoehe(w0 * 0.4) + (t > 8 ? 70 * Math.abs(Math.sin((t - 8) * 0.24)) : 0)) * K, w0 - t * 0.12).replace(/scale.*?\)/, "") : "";
  const funken = f > los + 7 && f < dran + 4 ? strich([...Array(9)].map((_, i) => { const p = (f * 0.23 + zufall(i)) % 1, a = 0.12 + 0.75 * zufall(i + 20 + Math.floor(f * 0.23 + zufall(i))), l = 60 + 230 * p; return linie([X + (nabe[0] - 10) * K - Math.cos(a) * l, Y - 6 - Math.sin(a) * l * (1 - 0.6 * p)], [X + (nabe[0] - 10) * K - Math.cos(a) * (l + 34), Y - 6 - Math.sin(a) * (l + 34) * (1 - 0.6 * p)]); }).join(""), 5) : "";
  const kasten37 = form("M-370 -128V-262H-10V-250H196V-300H250V-262H470Q560 -256 572 -206V-128H452A112 112 0 0 0 228 -128H-118A112 112 0 0 0 -342 -128Z", INK, 5) + rohr("M212 -300L262 -404", 9) + strich("M-10 -244V-140M196 -244V-140M40 -224H76M212 -150H222M-356 -248H-20M256 -248H470", 3.5, WEISS) + strich("M478 -236V-150M506 -230V-150M534 -220V-150", 3.5, WEISS) + kiste(560, -222, 28, 44, WEISS, 3.5) + strich("M572 -132H604V-108", 5);
  const tritt = strich(`M-372 -170V-34`, 5) + kiste(-404, -36, 150, 15, WEISS, 3.5);
  const sitze = form("M-150 -262L-170 -360Q-160 -372 -146 -364L-116 -262Z", RA, 3.5) + form("M34 -262L14 -360Q24 -372 38 -364L68 -262Z", RA, 3.5);
  const achsstumpf = f >= los && f < dran + 6 ? kreis(-230, -R, 24, WEISS, 3.5) + kreis(-230, -R, 8, INK, 1) : "";
  const inWagen = f >= neuAb - 8 && f < dran ? 1 : 0;
  const dreht = (f >= 26 && f < los - 6) || (f >= dran + 8 && f < dran + 32), wd = f * 0.42, inHand = f >= neuAb + 6 && f < dran + 6, froh = MENSCH.weich((f - dran - 34) / 12);
  // Hände der schraubenden Person: am Schlüssel, am alten Rad, am neuen Rad
  const schluessel = [nabe[0] + 26 * Math.cos(wd), nabe[1] + 26 * Math.sin(wd)], anAlt = [nabe[0] - 44, nabe[1] - 34], anNeu = [nx - R * 0.72, ny + R * 0.5], ruht = [px + 24 * HS, py - 46 * HS];
  const stuf = [[0, [nabe[0] - 26, nabe[1] - 10]], [22, schluessel], [los - 8, anAlt], [los + 4, ruht], [neuAb, [nx - R * 0.72, ny + R * 0.5]], [dran + 4, schluessel], [dran + 32, ruht]];
  let hz = stuf[0][1]; for (const [a, z] of stuf.slice(1)) { const t = MENSCH.weich((f - a) / 7); if (t > 0) hz = [0, 1].map(i => mische(hz[i], z[i], t)); }
  const tief = klemme(f < los ? 1 - ab(f, los, 10) : f < neuAb ? 1 - ab(f, los, 10) : ab(f, neuAb + 18, dran - neuAb - 16) * (1 - ab(f, dran + 32, 10)));
  const p37s = { x: px, y: py, g: HS, strich: 5 / K, wer: "schirm", blick: 90 - 30 * froh, huefte: [-1 * tief, 7 * tief], lehne: 30 * tief + 4, kopf: { neig: -10 * tief }, lid: MENSCH.lid(f, 9), beine: [[-7, 0], [7, -0]].map(q => ({ fuss: [px + q[0] * HS, py + q[1] * HS] })), ...(froh > 0.5 ? { augen: "froh", mund: "froh" } : f > los - 8 && f < dran + 4 ? { augen: "gross", brauen: "hoch", mund: "o" } : { mund: "gepresst" }), arme: [{ von: { zu: hz, hand: "faust" }, nach: { winkel: [72, 74], hand: "daumen" }, t: froh, hand: froh > 0.5 ? "daumen" : "faust" }, { zu: [px + 22 * HS, py - mische(74, 62, tief) * HS + 20], hand: "faust" }], ding: dreht ? strich(linie(nabe, hz), 9) + strich(linie(nabe, hz), 3, WEISS) : "" };
  const gb = GM * G * 0.86, rt = MENSCH.weich((f - los - 8) / 12) * (1 - MENSCH.weich((f - neuAb - 20) / 14)), jb = MENSCH.weich((f - dran - 24) / 12), amRad = MENSCH.weich((f - neuAb + 10) / 6) * (1 - MENSCH.weich((f - neuAb - 14) / 8)), blB = (90 + 180 * rt) * Math.PI / 180, ruheB = [-1, 1].map(s => ({ zu: [bx + gb * (17 * Math.sin(blB) + s * 13 * Math.cos(blB)), byy + 4 - 46 * gb], hand: "faust" }));
  const beifahr = MENSCH.zeichne({ x: bx, y: byy + 4, g: gb, strich: 5 / K, wer: "dutt", blick: 90 + 180 * rt, sitz: [bx, byy + 4 - 24 * gb], lid: MENSCH.lid(f, 4), beine: [{ winkel: [70, 60] }, { winkel: [70, 60] }], ...(jb > 0.5 ? { augen: "froh", mund: "lachen" } : rt > 0.4 ? { mund: "gepresst" } : { mund: "ruhig" }), arme: [0, 1].map(i => amRad > 0 ? { von: ruheB[i], nach: { zu: [nx + (i ? 40 : 70), ny + (i ? -70 : 40)], hand: "faust" }, t: amRad } : { von: ruheB[i], nach: i ? HOCH : ruheB[i], t: jb }) });
  const mutter = [36, 48, 60, 72].map((a, i) => { const q = f - a; return q < 0 || q > 24 ? "" : bei(X + nabe[0] * K - q * (12 + 3 * i), Y - R * K - 14 * q + 0.85 * q * q, vieleck([0, 1, 2, 3, 4, 5].map(j => [Math.cos(j * 1.047) * 13, Math.sin(j * 1.047) * 13]), WEISS, 3.5) + kreis(0, 0, 4, INK, 1), q * 25); }).join("");
  const ruhig = f > dran + 12 ? 1.5 * Math.sin(f * 0.5) * (1 - anteil(f, 200, 20)) : 0;
  const wagen = sitze + ueber(-245, beifahr + strich("M169 -294L185 -250", 9) + fig("p37-fahrer2", D, 96, byy + 8, G * 0.86, false, 0, K)) + ueber(-200, inWagen && u1 < 0.55 ? neuRad(nx, ny, 0.3) : "") + kasten37 + rad(340, -R, R, s / (R * K), { speichen: 5, reifen: 22, nabe: 22 }) + achsstumpf;
  const vorn = (f < los ? eiRad(-230, -R, w0) + bei(-230, -R, bolzen(4 - [36, 48, 60, 72].filter(a => f >= a).length, w0)) : f >= dran ? neuRad(-230, -R, 0.3 + (s - v * dran) / (R * K), klemme(Math.floor((f - dran - 6) / 5), 0, 5)) : "") + tritt + (inWagen && u1 >= 0.55 ? neuRad(nx, ny, 0.3) : "") + MENSCH.zeichne(p37s);
  const wind = f < 205 ? strich([0, 1, 2, 3].map(i => { const q = 2000 - ((f * 46 + i * 610) % 2500); return linie([q, 300 + i * 74], [q + 130, 300 + i * 74]); }).join(""), 3.5) : "";
  return himmel(s, 60) + kulisse(s, Y, 300, 620) + strasse(s, Y)
    + wind + funken + alt + bei(X, Y + ruhig, bei(340, -R, bei(-340, R, wagen + vorn), winkel), 0, K) + mutter;
});

/* ---- 441 Zwei Uhren am Bahnsteig -----------------------------------------
   Links fährt der Anschluss ab, während rechts der andere Zug einrollt: Die Uhren gehen verschieden. Eine Person stellt
   beide gleich. Beim nächsten Mal stehen beide Züge da, und der Umstieg gelingt in Ruhe. */
/* Gast: der Koffer hängt in der nahen Hand, die ferne ruft und winkt */
geht("p37-gast", "rennt", 54, { lehne: 10, augen: "gross", brauen: "sorge", mund: "o", arme: [HAENGT, A(60, 40, "offen")] }, { lauf: true });
geht("p37-gast", "geht", 34, { augen: "froh", mund: "froh", arme: [HAENGT, A(10, 24)] });
kann("p37-gast", "schal", (() => { const st = { arme: [HAENGT, HAENGT], mund: "ruhig" }, ruft = { ...st, lehne: 5, ...SCHRECK, arme: [HAENGT, A(80, 10, "offen")] }; return { steht: st, ruft: folge({ ...st, arme: [HAENGT, A(60, 40, "offen")] }, ruft, 6), sinkt: folge(ruft, { ...st, lehne: 5, kruemme: 6, kopf: { neig: 10 }, augen: "halb", brauen: "sorge", mund: "runter" }, 14), froh: { ...st, augen: "froh", mund: "lachen" } }; })());
geht("p37-gast2", "geht", 34, { augen: "froh", mund: "froh" });
kann("p37-gast2", "hoerer", { froh: { augen: "froh", mund: "froh" } });
const p37bahnsteig = motiv(250, (f, v) => {
  const nur = v === "elf-und-neun"; if (nur) f = Math.min(f, 159);
  const T = nur ? Math.min(f, 88) : f;   // Fassung ohne Stellen: Der Anschluss ist weg, der Zug rechts bleibt stehen
  const Y = 850, G = 1.02, O = 760;
  // Züge: x der Wagenkante zur Mitte hin
  const A = f < 16 ? 870 : T < 120 ? 870 - fall((T - 16) / 34) * 1000 : 870 - 1100 * (1 - ab(f, 140, 34, aus)), B = T < 100 ? 1050 + 1050 * (1 - ab(f, 6, 34, aus)) : f < 140 ? 1050 + fall((f - 100) / 26) * 1000 : 1050 + 1100 * (1 - ab(f, 140, 34, aus));
  const tuer = (x, u) => kiste(x, 392, 170, 340, INK, 3.5) + strich(`M${x + 8} 732V400H${x + 162}V732M${x + 26} 402V430H${x + 144}V402M${x + 142} 470V700`, 3.5, WEISS);
  const blaetter = (x, u) => { const b = 85 * (1 - u); return b < 2 ? "" : [0, 1].map(i => kiste(i ? x + 170 - b : x, 392, b, 340, WEISS, 3.5) + (b > 40 ? kiste((i ? x + 170 - b : x) + 14, 420, b - 28, 130, PAPIER, 3.5) : "")).join(""); };
  const zug37 = (x, r) => { const k = d => x + r * d, re = (d, y, b, h, fi, w) => kiste(r > 0 ? k(d) : k(d) - b, y, b, h, fi, w); let t = form(`M${k(0)} 742V${r > 0 ? 470 : 470}Q${k(6)} 336 ${k(96)} 322H${k(1300)}V742Z`, DUNKEL, 5) + form(`M${k(16)} 470Q${k(22)} 372 ${k(84)} 360V470Z`, PAPIER, 3.5) + re(0, 612, 1300, 46, INK, 3.5) + re(8, 548, 34, 26, WEISS, 3.5) + strich(`M${k(4)} 700H${k(1300)}`, 3.5);
    for (const d of [330, 510, 690, 1080]) t += re(d, 400, 140, 130, PAPIER, 3.5) + strich(`M${k(d + 26)} 500L${k(d + 72)} 430`, 3);
    return t + strich(`M${k(120)} 322V306H${k(520)}V322M${k(260)} 306L${k(320)} 268L${k(380)} 306M${k(296)} 268H${k(344)}`, 3.5); };
  const uA = f < 6 ? 1 : f < 140 ? 1 - ab(f, 6, 8) : ab(f, 176, 8), uB = T < 90 ? ab(f, 41, 7) : f < 140 ? 1 - ab(f, 90, 8) : ab(f, 176, 8);
  const tA = A - 330 + 8, tB = B + 142;
  // Uhren: eckig; die rechte geht nach und wird gestellt
  const min = f / 9, li = nur ? f * 0.06 : -90 + (57 + min * 0.7) * 6 + 90, dr = nur ? -720 : mische(-150, 0, ab(f, 120, 20)), gleich = f >= 140 && !nur;
  const uhr = (x, w, gr, st = 0) => strich(`M${x} 44V${92}`, 10) + bei(x, 168, kiste(-86, -86, 172, 172, WEISS, 5) + strich([...Array(12)].map((_, i) => { const a = i * PI2 / 12, r = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return linie([Math.cos(a) * 60 * r, Math.sin(a) * 60 * r], [Math.cos(a) * 72 * r, Math.sin(a) * 72 * r]); }).join(""), 3.5) + bei(0, 0, strich("M0 10V-44", gr ? 20 : 13, INK) + (gr ? strich("M0 6V-40", 11, GRUEN) : ""), w / 12 + 270 + 60) + bei(0, 0, strich("M0 14V-64", gr ? 18 : 11, INK) + (gr ? strich("M0 10V-60", 10, GRUEN) : ""), w) + kreis(0, 0, 8, INK, 2), st);
  const puls = gleich && f < 152 ? [480, 1440].map(x => { const u = (f - 140) / 12; return strich([[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0]].map(([p, q]) => linie([x + p * (104 + 20 * u), 168 + q * (70 + 24 * u)], [x + p * (126 + 34 * u), 168 + q * (84 + 34 * u)])).join(""), 5); }).join("") : "";
  // Gast mit Koffer: rennt vom rechten Zug zum linken, zu spät; steigt beim zweiten Mal ein
  const g = "p37-gast", x1 = f < 50 ? 1277 : f < 82 ? mische(1277, 800, ab(f, 50, 28, t => t)) : f < 196 ? 800 : mische(800, tA + 92, ab(f, 196, 16)), gl = f < 212;
  const gh = f < 50 ? ["steht", 0] : f < 78 ? lauf(g, "rennt", 1277 - x1, G) : f < 196 ? (f < 160 ? haltung(g, [[0, "ruft"], [18, "sinkt"]], f - 78) : ["steht", 0]) : f < 212 ? lauf(g, "geht", 800 - x1, G) : ["froh", 0], gy = f < 50 ? 722 : f < 196 ? mische(722, Y, ab(f, 50, 8)) : mische(Y, 722, ab(f, 200, 12));
  const spiegel = true;
  const am37 = p => bei(p[0], p[1] + 4, strich("M-18 14V0H18V14", 5) + kiste(-48, 14, 96, 72, RA, 3.5) + strich("M-24 14V86M24 14V86", 3.5));
  const koffer = (k, h, x, y, l, gg) => { return am37(hand(k, h, 0, x, y, gg, l)); };
  const gast = fig(g, gh, x1, gy, G, spiegel), gk = koffer(g, gh, x1, gy, spiegel, G);
  const imB = f >= 41 && f < 50 || f < 41, zeigG = f >= 40;
  // zweite Person beim zweiten Mal
  const x2 = f < 188 ? tB + 85 : mische(1277, 880, ab(f, 188, 40)), h2 = f < 188 ? ["froh", 0] : f < 230 ? lauf("p37-gast2", "geht", 1277 - x2, G) : ["froh", 0], y2 = mische(722, Y, ab(f, 188, 10));
  const zwei = f >= 176 ? fig("p37-gast2", h2, x2, y2, G, true) : "";
  // Person mit der Stange: schaut nach links, die Hand hält die Stange, die Spitze führt den Zeiger der rechten Uhr
  const xb = f < 94 ? 1690 : mische(1690, 1545, ab(f, 94, 16)), heb = ab(f, 110, 9) * (1 - ab(f, 142, 12));
  const gehtB = f >= 94 && f < 110, hebtB = heb, frohB = MENSCH.weich((f - 200) / 14);
  const mb = GM * G, hoch37 = mische(47, 74, heb), faust = [xb - 25 * mb, Y - hoch37 * mb], lang = 560, zeiger = dreh([0, -58], li + dr);
  const ruhe = [faust[0], Y - lang - (f >= 94 && f < 110 ? 12 : 0)], spitze = [mische(ruhe[0], 1440 + zeiger[0], heb), mische(ruhe[1], 168 + zeiger[1], heb)];
  const sl = Math.hypot(faust[0] - spitze[0], faust[1] - spitze[1]), fuss = [0, 1].map(i => spitze[i] + (faust[i] - spitze[i]) / sl * lang);
  const bahner = MENSCH.zeichne({ x: xb, y: Y, g: mb, wer: "schirm", blick: 270, lid: MENSCH.lid(f, 6), kopf: { neig: -12 * Math.max(heb, ab(f, 84, 8) * (1 - ab(f, 150, 10))) }, ...(frohB > 0.5 ? { augen: "froh", mund: "froh" } : heb > 0.1 ? { mund: "gepresst" } : { mund: "ruhig" }), ...(gehtB ? (() => { const q = schreiten((1690 - xb) / (32 * mb), 32); return { huefte: q.huefte, beine: [q.fuesse[1], q.fuesse[0]].map(e => ({ fuss: [xb - e.fuss[0] * mb, Y + e.fuss[1] * mb], winkel: e.winkel })) }; })() : {}), arme: [{ zu: [faust[0] + (spitze[0] - faust[0]) * 0.09, faust[1] + (spitze[1] - faust[1]) * 0.09], hand: "faust" }, { von: { zu: faust, hand: "faust" }, nach: { winkel: [72, 78], hand: "daumen" }, t: frohB, hand: frohB > 0.5 ? "daumen" : "faust" }], ding: "@" });
  const stange = strich(linie(fuss, spitze), 5) + bei(spitze[0], spitze[1], strich("M-14 10L0 -6L14 10", 5), Math.atan2(spitze[1] - fuss[1], spitze[0] - fuss[0]) * 180 / Math.PI + 90);
  const dampf = f >= 16 && f < 44 ? strich([0, 1, 2].map(i => linie([A + 60 + i * 20, 460 + i * 90], [A + 190 + i * 40, 460 + i * 90])).join(""), 5) : f >= 6 && f < 34 ? "" : "";
  const dach = kiste(-20, 18, W + 40, 28, WEISS, 3.5) + strich("M-20 32H1940", 3) + [40, 960, 1880].map(x => kiste(x - 14, 46, 28, 700, WEISS, 3.5) + strich(`M${x} 160L${x - 90} 46M${x} 160L${x + 90} 46`, 5)).join("");
  return himmel(100, 250) + [[180, 1], [560, 2], [960, 3], [1330, 5], [1720, 6]].map(([x, i]) => i % 2 ? baum(x, 716, 290, i) : haus37(x, 716, 230, 200, i)).join("") + kiste(-20, 716, W + 40, 60, WEISS, 5) + strich("M-20 742H1940", 5) + strich([...Array(33)].map((_, i) => linie([i * 60, 716], [i * 60 - 8, 742])).join(""), 3.5)
    + zug37(A, -1) + zug37(B, 1) + tuer(tA) + tuer(tB) + (f < 50 && f > 38 ? fig(g, ["steht", 0], tB + 85, 722, G * 0.86, true) + koffer(g, ["steht", 0], tB + 85, 722, true, G * 0.86) : "") + (f >= 172 && f < 188 ? fig("p37-gast2", ["froh", 0], tB + 85, 722, G * 0.86, true) : "") + blaetter(tA, uA) + blaetter(tB, uB)
    + dach + uhr(480, li, gleich) + uhr(1440, li + dr, gleich, nur ? 0 : f >= 120 && f < 140 ? 1.4 * Math.sin(f * 1.4) : 0) + puls + dampf
    + form(`M-20 ${O}H1940V${O + 170}H-20Z`, PAPIER, 3.5) + strich(`M-20 ${O + 28}H1940`, 5) + strich([...Array(9)].map((_, i) => linie([i * 240, O + 40], [i * 240 - 40, O + 170])).join(""), 2.6) + form(`M-20 ${O + 170}H1940V${O + 200}H-20Z`, RA, 3.5)
    + (nur ? "" : bahner.replace("@", stange)) + (f >= 188 ? fig("p37-gast2", h2, x2, y2, mische(G * 0.86, G, ab(f, 188, 10)), true) : "") + (f >= 50 ? (f >= 212 ? (() => { const p = MENSCH.wendet(figur(g, ["froh", 0], x1, 722, G * 0.86, true), 270, 405, MENSCH.weich((f - 214) / 14)); return MENSCH.zeichne(p) + am37(MENSCH.stelle(p).haende[0]); })() : bei(0, 0, fig(g, gh, x1, gy, f < 60 ? mische(G * 0.86, G, ab(f, 50, 8)) : mische(G, G * 0.86, ab(f, 200, 12)), spiegel, 0, 1, f < 78 ? { arme: [{ von: HAENGT, nach: { winkel: [60, 40] }, t: MENSCH.weich((f - 50) / 8), hand: "offen" }, HAENGT] } : {}) + koffer(g, gh, x1, gy, spiegel, f < 60 ? mische(G * 0.86, G, ab(f, 50, 8)) : mische(G, G * 0.86, ab(f, 200, 12))))) : "");
}, { standard: "zwei Uhren werden gleich gestellt", "elf-und-neun": "elf und neun Uhr, der Anschluss ist weg" });

/* ---- 766 und 767 Unter den beiden Uhren ------------------------------------
   Der leere Bahnsteig, die Uhren hängen nebeneinander. Erst stellt sie jemand gleich, später zeigen beide dieselbe Zeit,
   und zwei Leute mit Koffern zeigen in verschiedene Richtungen. */
const UX = [810, 1110], UY = 176;
const uhr37 = (x, w, gr, st = 0) => strich(`M${x} 44V${UY - 78}`, 10) + bei(x, UY, kiste(-92, -92, 184, 184, WEISS, 5) + strich([...Array(12)].map((_, i) => { const a = i * PI2 / 12, r = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return linie([Math.cos(a) * 64 * r, Math.sin(a) * 64 * r], [Math.cos(a) * 77 * r, Math.sin(a) * 77 * r]); }).join(""), 3.5)
  + bei(0, 0, strich("M0 10V-44", gr ? 20 : 13) + (gr ? strich("M0 6V-40", 11, GRUEN) : ""), w / 12 + 330) + bei(0, 0, strich("M0 14V-66", gr ? 18 : 11) + (gr ? strich("M0 10V-62", 10, GRUEN) : ""), w) + kreis(0, 0, 8, INK, 2), st);
const steig37 = () => himmel(100, 250) + [[150, 1], [470, 2], [930, 3], [1420, 5], [1760, 6]].map(([x, i]) => i % 2 ? baum(x, 716, 290, i) : haus37(x, 716, 230, 200, i)).join("") + kiste(-20, 716, W + 40, 60, WEISS, 5) + strich("M-20 742H1940", 5) + strich([...Array(33)].map((_, i) => linie([i * 60, 716], [i * 60 - 8, 742])).join(""), 3.5)
  + kiste(-20, 18, W + 40, 28, WEISS, 3.5) + strich("M-20 32H1940", 3) + [40, 960, 1880].map(x => (x === 960 ? "" : kiste(x - 14, 46, 28, 700, WEISS, 3.5)) + (x === 960 ? "" : strich(`M${x} 160L${x - 90} 46M${x} 160L${x + 90} 46`, 5))).join("")
  + form("M-20 760H1940V930H-20Z", PAPIER, 3.5) + strich("M-20 788H1940", 5) + strich([...Array(9)].map((_, i) => linie([i * 240, 800], [i * 240 - 40, 930])).join(""), 2.6) + form("M-20 930H1940V960H-20Z", RA, 3.5);
const puls37 = (f, a) => f >= a && f < a + 12 ? UX.map(x => { const u = (f - a) / 12; return strich([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([p, q]) => linie([x + p * (108 + 20 * u), UY + q * (78 + 24 * u)], [x + p * (130 + 34 * u), UY + q * (92 + 34 * u)])).join(""), 5); }).join("") : "";
const p37stellen = motiv(176, f => {
  const Y = 862, li = f * 0.06, dr = mische(-720, 0, ab(f, 84, 40)), gleich = f >= 124, x = 1222, mb = GM * 1.04, heb = ab(f, 70, 12) * (1 - ab(f, 128, 12)), froh = MENSCH.weich((f - 138) / 14);
  // der Blick geht von der einen Uhr zur anderen und zurück; die ferne liegt flacher als die nahe
  const neig = mische(mische(mische(0, -9, ab(f, 6, 9)), -20, ab(f, 26, 9)), -9, ab(f, 46, 9)), kopf = f < 66 ? neig : mische(-9, -20, ab(f, 66, 8)) * (1 - 0.8 * ab(f, 134, 10));
  const faust = [x - 25 * mb, Y - mische(47, 73, heb) * mb], lang = 566, zeiger = dreh([0, -60], li + dr), ruhe = [faust[0], Y - lang], spitze = [mische(ruhe[0], UX[1] + zeiger[0], heb), mische(ruhe[1], UY + zeiger[1], heb)];
  const l = Math.hypot(faust[0] - spitze[0], faust[1] - spitze[1]), fuss = [0, 1].map(i => spitze[i] + (faust[i] - spitze[i]) / l * lang);
  const wer = MENSCH.zeichne({ x, y: Y, g: mb, wer: "brille", blick: 270, lid: MENSCH.lid(f, 6), kopf: { neig: kopf }, ...(froh > 0.5 ? { augen: "froh", mund: "froh" } : heb > 0.1 ? { mund: "gepresst" } : f > 34 ? { mund: "schief", brauen: "skeptisch" } : { mund: "ruhig" }),
    arme: [{ zu: [faust[0] + (spitze[0] - faust[0]) * 0.09, faust[1] + (spitze[1] - faust[1]) * 0.09], hand: "faust" }, { von: { zu: faust, hand: "faust" }, nach: { winkel: [72, 78], hand: "daumen" }, t: froh, hand: froh > 0.5 ? "daumen" : "faust" }], ding: "@" });
  const stange = strich(linie(fuss, spitze), 5) + bei(spitze[0], spitze[1], strich("M-14 10L0 -6L14 10", 5), Math.atan2(spitze[1] - fuss[1], spitze[0] - fuss[0]) * 180 / Math.PI + 90);
  return steig37() + uhr37(UX[0], li, gleich) + uhr37(UX[1], li + dr, gleich, f >= 84 && f < 124 ? 1.3 * Math.sin(f * 1.4) : 0) + puls37(f, 124) + wer.replace("@", stange);
});
const p37richtung = motiv(168, f => {
  const Y = 862, li = 6 + f * 0.06, g = GM * 1.04, X = [730, 1190];
  // Beide sehen zur Uhr hinauf und nicken, dann zeigt jede Person in ihre Richtung, sieht zurück und zeigt noch einmal
  const weg37 = ab(f, 36, 14) - ab(f, 82, 14) + ab(f, 108, 14), zeigt = ab(f, 44, 10) - ab(f, 78, 10) + ab(f, 116, 9), nick = f < 34 ? -14 * ab(f, 4, 8) * (1 - ab(f, 26, 8)) + (f > 14 && f < 28 ? 4 * Math.sin((f - 14) * 0.9) : 0) : 0, fest = f > 108;
  const leute = [0, 1].map(i => { const r = i ? 1 : -1, tipp = zeigt > 0.9 ? 3 * Math.sin((f + i * 9) * 0.42) * (f < 78 || f < 150 ? 1 : 0) : 0;
    const p = { x: X[i], y: Y, g, wer: i ? "hut" : "zopf", lid: MENSCH.lid(f, 3 + i * 5), kopf: { neig: nick }, lehne: (fest ? 7 : 3) * zeigt, brauen: f < 36 ? undefined : fest ? "tief" : "hoch", mund: f < 36 ? "ruhig" : zeigt > 0.5 ? "sprechen" : "schief", arme: [{ winkel: [6, 14] }, { von: { winkel: [6, 14] }, nach: { winkel: [82 + tipp, 6], hand: "zeigen" }, t: zeigt, hand: zeigt > 0.3 ? "zeigen" : "locker" }] };
    return MENSCH.zeichne(i ? MENSCH.wendet(p, 270, 90, weg37) : MENSCH.wendet(p, 90, 270, weg37)); }).join("");
  const koffer = x => strich(`M${x - 22} ${Y - 92}V${Y - 112}H${x + 22}V${Y - 92}`, 6) + kiste(x - 62, Y - 92, 124, 92, RA, 5) + strich(`M${x - 32} ${Y - 92}V${Y}M${x + 32} ${Y - 92}V${Y}`, 3.5);
  return steig37() + uhr37(UX[0], li, true) + uhr37(UX[1], li, true) + leute + koffer(X[0] + 118) + koffer(X[1] - 118);
});

/* ---- 460 Straße aus der Tube ----------------------------------------------
   Über einer Schlucht drückt sich die Figur die Straße vor die Füße, genau so weit, wie sie gekommen ist. Kurz vor
   drüben ist die Tube leer. Von der anderen Seite kommt jemand mit der zweiten Tube und schließt die Lücke. */
/* Beide Hände drücken die Tube, die unter dem Arm klemmt */
for (const [k, wer] of [["p37-tube1", "bauhelm"], ["p37-tube2", "zopf"]]) {
  const drueckt = p => ({ lehne: 5 + 6 * p, h: [[24, -42 + 3 * p], [25, -46 - 1 * p]], hand: ["faust", "faust"] });
  geht(k, "geht", 34, { mund: "gepresst" }); const g0 = HALTUNG[k].geht; HALTUNG[k].geht = i => ({ ...g0(i), ...drueckt(0.5 + 0.5 * Math.sin(i * PI2)), arme: undefined });
  const st = { arme: [HAENGT, HAENGT], mund: "ruhig" }, leer = { ...st, lehne: 5, ...SCHRECK, arme: [HAENGT, A(80, 10, "offen")] };
  kann(k, wer, { presst: i => ({ ...drueckt(i / 5), ...STRENG }), leer: folge({ ...st, lehne: 11, arme: [A(42, 34), A(44, 34)] }, leer, 9), steht: st, froh: i => k === "p37-tube2" ? { ...MENSCH.misch({ ...drueckt(0.4), h: 0, blick: 90 }, { ...st, blick: 60, augen: "froh", mund: "lachen", arme: 0 }, MENSCH.weich(i / 14)), arme: 0, h: [{ von: [24, -41], nach: HAENGT, t: MENSCH.weich(i / 14), hand: "locker" }, { von: [25, -46], nach: { winkel: [146, 14 + 10 * Math.sin(i * 0.3)] }, t: MENSCH.weich(i / 14), hand: "offen" }] } : MENSCH.misch({ ...leer, blick: 90 }, { ...st, blick: 60, augen: "froh", mund: "lachen", arme: [HAENGT, { winkel: [146, 14 + 10 * Math.sin(i * 0.3)], hand: "offen" }] }, MENSCH.weich(i / 14)) });
}
const p37tube = motiv(238, f => {
  const Y = 720, G = 1.12, KL = 470, KR = 1500, k1 = "p37-tube1", k2 = "p37-tube2";
  // Schübe: drücken, nachgehen; die Straße ist immer eine Armlänge voraus
  const stoss = [[14, 34], [36, 56], [58, 78], [80, 98]], X = [300, 470, 640, 800, 930];
  let x1 = X[0], p = 0, gehtA = 0; stoss.forEach(([a, b], i) => { if (f >= a) { x1 = mische(X[i], X[i + 1], ab(f, a + 5, b - a - 5, t => t)); p = (i + ab(f, a, 9)) / 4; if (f >= a + 5 && f < b) gehtA = 1; } });
  const spitze = Math.max(KL, x1 + 205), leer = f >= 98, zu = f >= 184;
  // Durchhang der freien Straße unter dem Gewicht, federt nach
  const last = klemme((x1 - KL) / 460), tief = 74 * last * (zu ? 1 - ab(f, 184, 12) : 1) + (leer && !zu ? 16 * nach(f, 98, 8, 0.6) : 0) + (zu ? -14 * nach(f, 190, 6, 0.8) : 0) + (gehtA ? 4 * Math.sin(f * 0.9) * last : 0);
  const yS = x => Y + (x <= KL ? 0 : tief * Math.pow(klemme((x - KL) / Math.max(spitze - KL, 1)), 1.7));
  const wS = x => (Math.atan2(yS(x + 6) - yS(x - 6), 12) * 180 / Math.PI);
  // zweite Person kommt von rechts
  const x2 = f < 112 ? 2100 : f < 140 ? mische(2100, 1640, ab(f, 112, 28, aus)) : f < 146 ? 1640 : mische(1640, 1340, ab(f, 150, 30, t => t)), sp2 = f < 146 ? KR : Math.min(KR, x2 - 205), p2 = 0.55 * ab(f, 144, 40);
  const band = (a, b, yf, nase) => { const o = [], u = [], N = 16; for (let i = 0; i <= N; i++) { const x = mische(a, b, i / N); o.push([x, yf(x) - 24]); u.unshift([x, yf(x) + 22]); } const uu = u.map(([x, y]) => [x, y + 30]); let m = ""; for (let x = Math.ceil(a / 90) * 90; x < b - 20; x += 90) m += linie([x, yf(x) - 1], [Math.min(x + 46, b - 12), yf(Math.min(x + 46, b - 12)) - 1]); const d = s => s.map(q => ecken([q])).join("L");
    return form("M" + d(u) + "L" + d([...uu].reverse()) + "Z", RA, 3.5) + form("M" + d(o) + (nase ? `Q${r1(b + nase * 34)} ${r1(yf(b) - 18)} ${r1(b + nase * 30)} ${r1(yf(b))}T${r1(b)} ${r1(yf(b) + 22)}` : "") + "L" + d(u) + "Z", WEISS, 3.5) + strich(m, 7); };
  const b1 = f < 14 ? "" : band(KL - 6, spitze, yS, zu ? 0 : 1), y2 = x => Y;
  const b2 = f < 146 ? "" : (() => { const e = Math.max(sp2, spitze); const o = band(e, KR + 6, x => zu ? Y + (yS(spitze) - Y) * klemme((KR - x) / (KR - spitze)) : Y, 0); return o; })();
  const schluss = f >= 180 ? (() => { const u = ab(f, 180, 8), y = yS(spitze); return form(`M${spitze - 26 * u} ${r1(y - 24 - 5 * u)}h${52 * u}V${r1(y + 22)}h${-52 * u}Z`, GRUEN, 3.5) + form(`M${spitze - 26 * u} ${r1(y + 22)}h${52 * u}v34h${-52 * u}Z`, GRUEN, 3.5) + staub(spitze, y - 20, f, 182, 12, 1.6); })() : "";
  // Tube: Düse vorn, hinten rollt sie sich auf, je leerer
  const tube = (q, zit) => { const l = 390 - 250 * q, d = 98 - 46 * q, dell = 10 * Math.sin(f * 0.9) * zit; return form(`M-64 -26L-84 ${-d}Q${-84 - l * 0.4} ${-d - 6 + dell} ${-84 - l} -14V14Q${-84 - l * 0.4} ${d + 6 - dell} -84 ${d}L-64 26Z`, INK, 5) + strich(`M${-98} ${-d + 14}V${d - 14}`, 3, WEISS) + (q < 0.75 ? form(`M-128 ${-d * 0.52}H${-128 - l * 0.38}V${d * 0.52}H-128Z`, WEISS, 3.5) + strich(linie([-128 - l * 0.35, 0], [-140, 0]), 6, INK, ' stroke-dasharray="20 14"') : "")
      + form("M-66 -32H-34L0 -18V18L-34 32H-66Z", WEISS, 5) + strich("M-54 -32V32M-42 -32V32", 3.5) + bei(-84 - l, 0, kreis(0, 0, 12 + 34 * q, WEISS, 5) + strich(`M${-6 - 14 * q} 0A${6 + 14 * q} ${6 + 14 * q} 0 1 1 0 ${6 + 14 * q}`, 3.5)); };
  const h1 = f < 14 ? ["presst", 1.5 + 1.5 * Math.sin(f * 0.5)] : f < 98 ? (gehtA ? lauf(k1, "geht", x1 - 300, G) : ["presst", klemme((f - stoss.filter(([a]) => f >= a).pop()[0]) * 1.2, 0, 5)]) : f < 126 ? (f < 116 ? ["presst", 2.5 + 2.5 * Math.sin((f - 98) * 0.7)] : ["leer", f - 116]) : f < 188 ? ["leer", f - 116] : ["froh", f - 188];
  const w1 = wS(x1), y1 = yS(x1) + 6, t1 = [128, -196], q1 = dreh(t1, w1 + (leer ? 0 : 0));
  const h2 = f < 112 ? ["steht", 0] : f < 140 ? lauf(k2, "geht", 2100 - x2, G) : f < 150 ? ["presst", klemme(f - 142, 0, 5)] : f < 180 ? lauf(k2, "geht", 1640 - x2, G) : f < 192 ? ["presst", 2] : ["froh", f - 192];
  // Strang aus der Düse
  const strang = (dx, dy, zx, zy, w) => strich(`M${r1(dx)} ${r1(dy)}Q${r1(mische(dx, zx, 0.8))} ${r1(dy + 10)} ${r1(zx)} ${r1(zy)}`, w + 9) + strich(`M${r1(dx)} ${r1(dy)}Q${r1(mische(dx, zx, 0.8))} ${r1(dy + 10)} ${r1(zx)} ${r1(zy)}`, w, WEISS);
  const druck = f >= 14 && f < 98, wegT = ab(f, 126, 20, fall);
  const n1 = [x1 + q1[0] + 16, y1 + q1[1] + 14], duese = 22;
  const tu1 = f < 118 ? bei(n1[0], n1[1], tube(p, druck ? 1 : 0), w1 + duese) : (() => { const t = f - 118, xx = n1[0] - 30 + t * 5.5, yy = n1[1] + 0.9 * t * t - 6 * t; return yy > 1500 ? "" : bei(xx, yy, tube(1, 0), w1 + duese + t * 9); })();
  const tropfen = leer && f < 118 ? [102, 109].map(a => { const t = f - a; return t < 0 || t > 14 ? "" : bei(n1[0] + 8, n1[1] + 10 + 0.8 * t * t, form("M0 -12Q12 4 0 12Q-12 4 0 -12Z", WEISS, 3.5)); }).join("") : "";
  const n2 = [x2 - 144, Y + 6 - 182], tu2 = f < 192 ? (f >= 146 && f < 184 ? strang(n2[0] + 6, n2[1] + 4, sp2 + 14, Y - 10, 24) : "") + bei(n2[0], n2[1], `<g transform="scale(-1 1)">${tube(p2, f >= 144 && f < 182 ? 1 : 0)}</g>`, -duese) : f < 206 ? (t => bei(mische(n2[0], 1520, t), mische(n2[1], Y - 68, t * t) - 60 * Math.sin(Math.PI * t), `<g transform="scale(-1 1)">${tube(0.55, 0)}</g>`, -duese * (1 - t)))((f - 191) / 15) : bei(1520, Y - 2 - 66, `<g transform="scale(-1 1)">${tube(0.55, 0)}</g>`, 0);
  const wand = (x, r) => form(`M${x} ${Y - 24}V${Y + 30}L${x + r * 26} ${Y + 90}L${x + r * 6} ${Y + 170}L${x + r * 40} ${Y + 250}L${x + r * 22} 1110H${r > 0 ? -20 : 1940}V${Y - 24}Z`, PAPIER, 3.5) + strich(`M${x - r * 70} ${Y + 80}l${-r * 60} 30M${x - r * 40} ${Y + 170}l${-r * 90} 24M${x - r * 150} ${Y + 250}l${-r * 90} -18M${x - r * 230} ${Y + 110}l${-r * 60} 12`, 3.5);
  const wolken = [[560, 190, 0], [1130, 260, 1], [1640, 170, 2]].map(([x, y, i]) => NATUR.wolke(x + f * 0.35, y, 190 - 20 * i, { form: i, strich: 3.5 })).join("");
  const tiefe = strich("M690 960l60 34l80 -22l70 40l90 -30l110 26l90 -36l80 24", 3.5) + strich("M640 1010H760M1180 1030H1320M900 1050H1010", 3);
  return wolken + tiefe + wand(KL, 1) + wand(KR, -1) + baum(110, Y - 26, 280, 3) + haus37(1690, Y - 24, 190, 160, 1)
    + band(-40, KL, () => Y, 0) + band(KR, 1960, () => Y, 0) + b1 + b2 + schluss
    + (druck ? strang(n1[0] - 4, n1[1] + 4, spitze - 14, yS(spitze) - 14, 26 - 6 * p) : "") + tu1 + tropfen + fig(k1, h1, x1, y1, G, false, w1) + (f >= 112 ? tu2 + fig(k2, h2, x2, Y + 6, G, true) : "");
});

/* Motiv mit Fassungen: bild(f, fassung) */
const fassungen37 = (n, varianten, bild) => { const m = motiv(n, () => ""); return { n, varianten, baue(svg, v) { m.baue.call(this, svg); this.v = v || Object.keys(varianten)[0]; }, zeige(f) { JETZT = f; setze(this.g, bild(f, this.v)); } }; };

/* ---- 723 Fahrrad zu dritt -------------------------------------------------
   Drei Personen auf einem langen Rad. Mit drei Lenkern will an der Gabelung jede woandershin, mit einem nehmen alle dieselbe Kurve.
   Das Rad steht in schräger Aufsicht: hx und hz sind die Anteile der Fahrtrichtung nach rechts und in die Tiefe. */
const TIEF = 0.35;
const p37drei = fassungen37(212, { "drei-lenker": "Jede lenkt in eine andere Richtung", "ein-lenker": "Ein Lenker, alle nehmen dieselbe Kurve" }, (f, v) => {
  const drei = v === "drei-lenker", Y = 800, WER3 = ["afro", "vollbart", "dutt"], AB = 236;
  // Weg: erst die Straße entlang, dann (mit einem Lenker) den Abzweig hinauf
  const s = drei ? 520 * aus(anteil(f, 0, 66)) : f < 20 ? 9 * f : 180 + 940 * (1 - Math.pow(1 - anteil(f, 20, 150), 1.7)), kn = 560, R = 760, W0 = 0.36;
  const wk = drei ? 0 : klemme((s - kn) / R * 1.15, 0, W0), X0 = 470;
  const ort = t => { if (t <= kn) return [X0 + t, Y]; const a = Math.min((t - kn) / R, W0), rest = Math.max(t - kn - W0 * R, 0); return [X0 + kn + R * Math.sin(a) + rest * Math.cos(W0), Y - R * (1 - Math.cos(a)) - rest * Math.sin(W0)]; };
  const [x, y] = ort(s), sx = Math.cos(wk), sy = Math.sin(wk) / TIEF, m = Math.hypot(sx, sy), hx = sx / m, hz = sy / m, psi = 90 + Math.atan2(hz, hx) * 180 / Math.PI;
  const G = 1.04 - 0.1 * anteil(wk, 0, W0), g = GM, dreht = i => drei ? [-58, 0, 62][i] * ab(f, 60 + i * 5, 10) * (1 + 0.12 * Math.sin((f - 60) * 0.4 + i) * ab(f, 72, 6) * (1 - ab(f, 150, 18))) : 26 * ab(f, 62, 20) * (1 - ab(f, 128, 22));
  const ruckt = drei ? ab(f, 72, 8) * (1 - ab(f, 144, 18)) : 0, kipp = drei ? ruckt * 1.6 * Math.sin((f - 72) * 0.42) : -4.5 * ab(f, 62, 18) * (1 - ab(f, 126, 24)), wr = s / (80 * G), tritt = s / (62 * G);
  const eb = (u, h, l = 0) => [u * hx + l * hz, -h - (u * hz - l * hx) * TIEF], flach = svg => `<g transform="matrix(${hx.toFixed(4)} ${(-hz * TIEF).toFixed(4)} 0 1 0 0)">${svg}</g>`;
  // Räder: das vordere steht in seiner eigenen Lenkrichtung
  const radan = (u, w) => { const a = (psi - 90 + w) * Math.PI / 180, c = eb(u, 80); return `<g transform="matrix(${Math.max(Math.cos(a), 0.16).toFixed(4)} ${(-Math.sin(a) * TIEF).toFixed(4)} 0 1 ${r1(c[0])} ${r1(c[1])})">${rad(0, 0, 80, wr, { speichen: 10, nabe: 9, reifen: 11 })}</g>`; };
  const TY = 82, pedal = (i, k) => { const a = tritt + i * 0.5 + k * Math.PI; return [-AB + i * AB + 14 + Math.cos(a) * 21, TY - Math.sin(a) * 21]; };
  const sitz = [0, 1, 2].map(i => -AB + i * AB), hin = [], vor = [], lenk = [];
  for (let i = 0; i < 3; i++) {
    const w = dreht(i), eigen = drei || i === 2, blick = psi - w * 0.72, u0 = sitz[i] + 104, a = (psi - 90 - w) * Math.PI / 180, lx = Math.cos(a), lz = Math.sin(a), kopf = eb(u0, 238);
    // Lenker: zwei Enden quer zur Lenkrichtung, etwas nach hinten gezogen
    const griff = [1, -1].map(q => eigen ? [kopf[0] - 24 * lx + q * 46 * lz, kopf[1] + (24 * lz + q * 46 * lx) * TIEF] : [eb(sitz[i + 1] - 44, 236, q * 30)[0], eb(sitz[i + 1] - 44, 236, q * 30)[1]]);
    if (eigen) lenk[i] = (d => strich(d, 15) + strich(d, 8, GRUEN === INK ? WEISS : i === 2 ? GRUEN : WEISS))(linie(griff[0], [kopf[0] + 8 * lx, kopf[1] - 8 * lz * TIEF], griff[1])) + griff.map(q => kreis(q[0], q[1], 9, INK, 0)).join(""); else lenk[i] = "";
    const nahe = Math.abs(((blick % 360) + 360) % 360 - 180) < 180 ? 1 : 1, st = eb(sitz[i], 152), miene = drei ? (f < 62 ? { mund: "froh" } : f < 150 ? STRENG : { augen: "gross", brauen: "hoch", mund: "klein" }) : f < 62 || f > 150 ? { mund: "froh", augen: "froh" } : { mund: "lachen" };
    const zu = [0, 1].map(k => ({ zu: griff[k], hand: "faust" })), pe = [1, -1].map((q, k) => { const [u, h] = pedal(i, k); return { fuss: eb(u, h, q * 12), winkel: 6 }; });
    const [h, n] = rittlings({ x: st[0], y: 0, g, strich: 5 / G, wer: WER3[i], blick, sitz: st, lehne: 12 * hx * nahe, kopf: { neig: -3 }, lid: MENSCH.lid(f, i * 3 + 2), ...miene, arme: zu, beine: pe });
    hin.push(h); vor.push(n);
  }
  const U = sitz[0] - 150, V = sitz[2] + 186, sattel = q => form(`M${q - 34} -152Q${q} -162 ${q + 34} -152Q${q + 30} -136 ${q} -138Q${q - 30} -136 ${q - 34} -152Z`, INK, 3);
  const kurbel = (i, k) => { const [u, h] = pedal(i, k), c = sitz[i] + 14; return strich(linie([c, -TY], [u, -h]), 9) + strich(linie([u - 15, 3 - h], [u + 15, 3 - h]), 8); };
  const rahmen = flach(rohr(linie([U, -80], [sitz[0], -138], [V - 52, -150]), 11) + rohr(linie([U, -80], [sitz[2] + 14, -80], [V - 48, -164]), 12) + sitz.map((q, i) => rohr(linie([q + 14, -80], [q, -146]), 11) + (i < 2 && !drei ? "" : rohr(linie([q + (i < 2 ? 84 : 104), i < 2 ? -142 : -156], [q + 104, -232]), 9)) + (i < 2 ? rohr(linie([q + 14, -80], [q + 118, -141]), 9) : "")).join("") + rohr(linie([V, -80], [V - 48, -158], [V - 56, -190]), 11) + strich(linie([sitz[0] + 14, -106], [sitz[2] + 14, -106]) + linie([sitz[0] + 14, -58], [sitz[2] + 14, -58]), 2.5));
  const vorn = flach(sitz.map((q, i) => kreis(q + 14, -TY, 22, WEISS, 3.5) + kurbel(i, 0) + sattel(q)).join(""));
  const reih = hz > 0.25 ? [2, 1, 0] : [0, 1, 2];
  const bike = bei(x, y, radan(U, 0) + radan(V, -dreht(2)) + flach(sitz.map((_, i) => kurbel(i, 1)).join("")) + reih.map(i => hin[i]).join("") + rahmen + vorn + reih.map(i => (hz > 0.25 ? lenk[i] + vor[i] : vor[i] + lenk[i])).join(""), kipp, G);
  // Straße mit zwei Abzweigen: ein Band mit Rand, die Flächen verschmelzen
  const B = 176, ast = r => `M700 ${Y + 20}H${X0 + kn}` + (r < 0 ? `Q1330 ${Y + 20} 2010 ${Y - 262}` : `Q1330 ${Y + 20} 2010 ${Y + 300}`), wege = [`M-60 ${Y + 20}H2000`, ast(-1), ...(drei ? [ast(1)] : [])];
  const boden = wege.map(d => strich(d, B + 10)).join("") + wege.map(d => strich(d, B, WEISS)).join("") + strich([90, 350, 610, 870, 1500, 1760].map(q => `M${q} ${Y + 62}h120`).join(""), 5);
  return himmel(s * 0.4, 70) + baum(1120, Y - 74, 250, 4) + baum(300, Y - 74, 290, 2) + haus37(560, Y - 74, 230, 190, 2) + boden + bike + (drei ? [[72, 0], [90, 1], [110, 0]].map(([a]) => staub(x - 10, Y, f, a, 12, 0.7)).join("") : "");
});

/* ---- 724 Der Fahrschulwagen, Teil 1 und 3 zu 349 -------------------------- */
kann("p37-dutt", "dutt", HALTUNG["p37-lehrer"]);
kann("p37-duckt", "hut", { duckt: i => ({ sitz: [0, -9], fuesse: [{ fuss: [25, -2] }, { fuss: [22, -2] }], lehne: 26 + 1.2 * Math.sin(i * 0.5), kopf: { neig: 16 }, augen: "zu", brauen: "sorge", mund: "welle", arme: [A(108, 122, "offen"), A(100, 118, "offen")] }) });
/* Der aufgeschnittene Wagen wie in 349; insasse(x, y) zeichnet, wer hinten sitzt */
function wagen37(f, X, Y, { nick = 0, wr = 0, insasse, druck = null, wach = false, blick = 7, lenkt = 0, dach = "", dunkel = false, freut = false }) {
  const lid = f % 47 > 43 && !wach, auge = a => wach ? kiste(a - 15, -26, 30, 34, INK, 2) + `<rect x="${a - 8}" y="-20" width="10" height="10" fill="${WEISS}"/>` : lid ? strich(`M${a - 12 + blick} -8h24`, 5) : kiste(a - 10 + blick, -20, 20, 24, INK, 2);
  const kopf = bei(150, -330, kiste(-86, -76, 172, 140, WEISS, 5) + kiste(-68, -60, 136, 108, PAPIER, 3.5) + auge(-30) + auge(30) + (wach ? kiste(-11, 20, 22, 18, INK, 2) : strich(`M${-18 + blick} ${freut ? 20 : 24}Q${blick} ${freut ? 46 : 38} ${18 + blick} ${freut ? 20 : 24}`, 5)) + strich("M0 -76V-104", 3.5) + kiste(-9, -120, 18, 18, WEISS, 3.5));
  const lx = 330, ly = -226, greif = [-1, 1].map(q => { const p = [lx + Math.sin((lenkt + 22) * Math.PI / 180) * -q * 34 - 6, ly + q * 44]; return strich(linie([192, -210 + q * 16], [256, -196 + q * 26], p), 17) + strich(linie([192, -210 + q * 16], [256, -196 + q * 26], p), 8, WEISS) + kiste(p[0] - 13, p[1] - 13, 26, 26, WEISS, 3.5); }).join("");
  const rumpf = kiste(108, -256, 84, 130, RA, 3.5) + kiste(132, -270, 36, 16, WEISS, 3.5), lenkrad = strich("M340 -100L330 -226", 10) + bei(lx, ly, strich("M0 -66V66", 17), 22 + lenkt);
  const sitz = x => form(`M${x - 74} -110V-126Q${x - 74} -146 ${x - 50} -146H${x + 40}V-110ZM${x - 70} -140L${x - 106} -330Q${x - 88} -346 ${x - 70} -330L${x - 40} -140Z`, RA, 3.5);
  const innen = form("M-606 -112V-240L-560 -262L-470 -270L-400 -500H170L392 -276L560 -248Q606 -236 606 -180V-112Z", PAPIER, 5), kante = form("M-620 -112H620V-62H506A106 106 0 0 0 294 -62H-274A106 106 0 0 0 -486 -62H-620Z", RA, 5) + strich("M392 -276V-112M-470 -270V-112", 3.5);
  const motor = kiste(430, -214, 128, 86, WEISS, 3.5) + strich("M430 -186H558M430 -158H558M456 -214V-236H500V-214", 3.5) + kiste(590, -206, 26, 40, dunkel ? INK : WEISS, 3.5) + kiste(-616, -214, 18, 42, WEISS, 3.5);
  const pedal = druck === null ? "" : strich(`M-160 -96L${r1(-118 + druck * 10)} -150`, 5) + bei(-132 + druck * 12, -140, kiste(-13, -62, 26, 104, druck > 0.5 ? GRUEN : WEISS, 3.5) + strich("M-13 -40H13M-13 -18H13M-13 4H13M-13 26H13", 3), 14 + druck * 8);
  return bei(X, Y, innen + motor + sitz(-250) + sitz(140) + insasse(-262, -104) + pedal + lenkrad + rumpf + kopf + greif + kante + form("M-412 -500H182L170 -476H-392Z", WEISS, 5) + dach + strich("M176 -486L392 -276", 5), nick) + [-380, 400].map(x => rad(X + x, Y - 88, 88, wr, { speichen: 5, reifen: 24, nabe: 20 })).join("");
}
const PFEIL37 = form("M-84 0L-70 -62H70L84 0Z", WEISS, 5) + strich("M-34 -31H26M10 -47L28 -31L10 -15", 5);
/* Krake nach der Vorlage in project/assets/wesen, mit acht Armen: sieben winken, der achte hält den Tee. Fuß bei (0, 0) */
function krake37(f, winkt) {
  const w = i => 9 * Math.sin(f * 0.21 + i * 1.7) * winkt, arm = (i, x0, y0, x1, y1, x2, y2) => { const q = w(i), ex = x2 + q, ey = y2 + q * 0.3, d = `M${x0},${y0}C${r1(x1)},${r1(y1)} ${r1(ex - (x2 - x1) * 0.1 - q * 0.4)},${r1(ey + 16)} ${r1(ex)},${r1(ey)}q${r1(3 * Math.sign(x2))},-7 ${r1(-4 * Math.sign(x2))},-9`; return strich(d, 11) + strich(d, 7.4, WEISS); };
  const L = [[-20, -40, -46, -36, -50, -78], [-19, -36, -56, -24, -66, -58], [-16, -33, -52, -8, -70, -30], [20, -40, 46, -36, 48, -82], [19, -36, 56, -24, 66, -62], [16, -33, 52, -8, 72, -34], [-8, -31, -30, 6, -54, -8]], hoch = 1 - winkt;
  const tee = strich("M8,-31C14,-10 34,4 44,-14", 11) + strich("M8,-31C14,-10 34,4 44,-14", 7.4, WEISS) + bei(48, -20, strich("M10,-6h5v9h-5", 2) + form("M-10,-10H10L8,8H-8Z", WEISS, 2) + strich(`M-4,-15q${r1(2 * Math.sin(f * 0.2))},-4 0,-8M4,-15q${r1(-2 * Math.sin(f * 0.2))},-4 0,-8`, 1.6));
  const auge = x => `<circle cx="${x}" cy="-53" r="9" fill="${WEISS}" stroke="${INK}" stroke-width="2.4"/>` + (MENSCH.lid(f, 3) > 0.5 ? strich(`M${x - 6},-53h12`, 2.4) : `<circle cx="${x - 3.4}" cy="-52" r="4.4" fill="${INK}"/>`);
  return L.map((a, i) => arm(i, a[0], a[1], mische(a[2], a[2] * 0.8, hoch), mische(a[3], -10, hoch), mische(a[4], a[4] * 0.62, hoch), mische(a[5], -6, hoch))).join("") + `<path d="M-25,-42 C-27,-63 -14,-76 0,-76 C14,-76 27,-63 25,-42 C25,-34 14,-29 0,-29 C-14,-29 -25,-34 -25,-42 Z" fill="${WEISS}" stroke="${INK}" stroke-width="2.6"/>` + auge(-10) + auge(10) + strich("M-18,-66C-14,-69 -8,-69 -4,-66M4,-66C8,-69 14,-69 18,-66", 1.8) + strich("M-6,-39Q0,-34 6,-39", 1.8) + tee;
}
const p37wagen = fassungen37(212, { verbot: "Ein Verbotsschild klappt hoch, der Motor läuft", bestanden: "Auf dem Dach steht BESTANDEN, die Krake winkt", "ohne-licht": "Der Rechner fährt ohne Licht vorbei", briefkasten: "Die zweite Bremse hält den Wagen vor dem Briefkasten" }, (f, v) => {
  const TEXTE = { dach: "BESTANDEN" }, Y = 850, G = 0.98, sitzt = (k, plan) => (x, y) => fig(k, haltung(k, plan, f), x, y, G);
  if (v === "ohne-licht") {
    // Der Wagen kommt von links und rollt vorbei, die Lampe bleibt schwarz
    const X = -780 + 17.6 * f, r = MENSCH.weich((f - 34) / 12), nachher = MENSCH.weich((f - 96) / 26), px = 1500, py = Y + 176;
    const mond = bei(330, 210, `<path d="M26,-74A78,78 0 1 0 74,30A62,62 0 0 1 26,-74Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`);
    const p = MENSCH.zeichne({ x: px, y: py, g: 5.4, wer: "dutt", blick: 315 + 90 * nachher, lid: MENSCH.lid(f, 4), arme: [{ von: HAENGT, nach: { winkel: [128 + 5 * Math.sin(f * 0.3), 24], hand: "offen" }, t: r * (1 - MENSCH.weich((f - 122) / 18)) }, HAENGT], ...(f < 34 ? { mund: "ruhig" } : f < 120 ? { augen: "gross", brauen: "hoch", mund: "o" } : { brauen: "skeptisch", mund: "gerade" }) });
    return mond + NATUR.wolke(1180, 180, 260, { form: 1, strich: 3.5 }) + kulisse(0, Y, 300, 620) + strasse(0, Y) + (X < 2700 ? wagen37(f, X, Y, { nick: 0.6 * Math.sin(f * 0.5), wr: X / 88, insasse: (x, y) => fig("p37-duckt", ["duckt", f], x, y, G), dunkel: true, lenkt: 8 * Math.sin(f * 0.14), dach: "" }) : "") + p;
  }
  const br = { verbot: 62, bestanden: 66, briefkasten: 84 }[v], V = v === "bestanden" ? 11 : 13, l = v === "bestanden" ? 34 : 24, t = klemme(f - br, 0, l), s = V * Math.min(f, br) + V * (t - t * t / (2 * l)), S = V * br + V * l / 2, X = v === "bestanden" ? 700 : 760, sanfter = v === "bestanden" ? 0.35 : 1;
  const laeuft = f > br + l ? 1 : 0, nick = f < br ? 0.5 * Math.sin(f * 0.55) : sanfter * (2.4 * ab(f, br, 7) * (1 - ab(f, br + l - 1, 5)) + 1.3 * nach(f, br + l + 1, 5, -0.7)), welt = x => x + S - s;
  const quietsch = v !== "bestanden" && f > br && f < br + 24 ? strich([-380, 400].map(x => [0, 1, 2].map(i => linie([X + x - 96 - i * 26 - (f % 3) * 7, Y - 14 - i * 20], [X + x - 150 - i * 34 - (f % 3) * 7, Y - 18 - i * 24])).join("")).join(""), 5) : "";
  const himmelUnd = himmel(s, 60) + (v === "bestanden" ? haus37(welt(1420), Y - HINTEN, 470, 400, 1) + baum(welt(1230), Y - HINTEN, 340, 1) + baum(welt(420), Y - HINTEN, 300, 2) : kulisse(s, Y, 300, 620)) + strasse(s, Y);
  if (v === "verbot") {
    // Das Schild liegt flach auf der Straße und klappt vor dem Kühler hoch
    const u = f < 48 ? 0 : 1 + nach(f, 57, 7, 0.55) * 0.16, auf = f < 57 ? fall(anteil(f, 48, 9)) : u, sx = welt(1560), schild = `<g transform="translate(${r1(sx)} ${Y + 6}) scale(1 ${Math.max(auf, 0.03).toFixed(3)})">` + kiste(-12, -300, 24, 300, WEISS, 5) + kiste(-120, -560, 240, 240, WEISS, 5) + `<circle cx="0" cy="-440" r="78" fill="${WEISS}" stroke="${INK}" stroke-width="26"/>` + strich("M-54 -494L54 -386", 26) + "</g>" + kiste(sx - 60, Y, 120, 16, INK, 0);
    const puff = laeuft || f > br ? [0, 1, 2].map(i => { const a = ((f - br + i * 12) % 36) / 36; return f - br + i * 12 < 36 && i ? "" : NATUR.wolke(X - 660 - 150 * aus(a), Y - 90 - 70 * a, 46 + 86 * a, { form: i % 3, strich: 3.5 }); }).join("") : "";
    return himmelUnd + quietsch + puff + strich(linie([X - 600, Y - 76], [X - 650, Y - 76]), 17) + wagen37(f, X, Y + (laeuft ? 2.2 * Math.sin(f * 1.9) : 0), { nick, wr: s / 88, wach: f >= 56 && f < 128, blick: f < 128 ? 7 : 3 * Math.round(Math.sin(f * 0.07) * 2), druck: null, lenkt: f < br ? 6 * Math.sin(f * 0.16) : 0, insasse: sitzt("p37-lehrer", [[0, "sitzt"], [br - 4, "bremst"], [br + 6, "ruckt"], [br + 34, "atmet"]]), dach: bei(-120, -500, PFEIL37) }) + schild;
  }
  if (v === "briefkasten") {
    const kx = welt(X + 670), zuck = nach(f, br + l, 6, 0.8) * 5, kasten = bei(kx, Y - 10, kiste(61, -190, 28, 190, WEISS, 5) + bei(0, -190, kiste(-10, -210, 170, 220, WEISS, 5) + kiste(20, -170, 110, 20, INK, 0) + strich("M20 -110H130M20 -80H96", 5) + kiste(-24, -232, 198, 24, WEISS, 5), 0), zuck);
    const plan = [[0, "sitzt"], [br - 34, "zeigt"], [br - 6, "bremst"], [br + 5, "ruckt"], [br + 34, "atmet"]];
    return himmelUnd + quietsch + kasten + wagen37(f, X, Y, { nick, wr: s / 88, wach: f >= br + 3 && f < br + 74, druck: ab(f, br - 5, 5), lenkt: f < br ? 7 * Math.sin(f * 0.16) : 0, insasse: sitzt("p37-dutt", plan), dach: "" });
  }
  // Bestanden: Das Dachschild kippt um, die Krake neben der Tür winkt
  const k = anteil(f, br + l - 4, 14), c = Math.abs(Math.cos(Math.PI * k)), neu = form("M-196 0L-182 -84H182L196 0Z", GRUEN, 5) + wort(TEXTE.dach, 0, -42, 56), pl = 1 + 0.12 * nach(f, br + l + 8, 6, 0.7);
  const schild = `<g transform="translate(-116 -500) scale(${pl.toFixed(3)} ${Math.max(k < 0.5 ? c : c * pl, 0.03).toFixed(3)})">${k < 0.5 ? PFEIL37 : neu}</g>`;
  return himmelUnd + bei(welt(1610), Y - 20, krake37(f, ab(f, 20, 14)), 0, 3.5) + wagen37(f, X, Y, { nick, wr: s / 88, freut: k > 0.5, blick: 7, druck: null, lenkt: f < br ? 4 * Math.sin(f * 0.16) : 0, insasse: (x, y) => { const q = figur("p37-lehrer", ["sitzt", f], x, y, G), w = ab(f, br + l + 10, 10); return MENSCH.zeichne({ ...q, ...(w > 0.4 ? STOLZ : {}), arme: [q.arme[0], { von: q.arme[1], nach: { winkel: [62, 96 + 14 * Math.sin(f * 0.4)], hand: "offen" }, t: w }] }); }, dach: schild });
});

/* ---- 725 Das Schild an der Ampel, Teil 1 bis 3 zu 409 --------------------- */
const p37mast = fassungen37(212, { folie: "Auf der Ampel klebt noch die Schutzfolie", schrauben: "Jemand schraubt vier Angaben an den Mast", lesen: "Sie liest, nickt und geht bei Grün" }, (f, v) => {
  const TEXTE = { schild: ["WAS", "WARUM", "WER", "WANN"] }, G = 6, Y = 880, MX = 1330, lesen = v === "lesen", GR = 128, gruen = lesen && f >= GR;
  const mann = (geht, an) => { const c = an ? (geht ? GRUEN : WEISS) : "none", w = an ? 0 : 3, r = `stroke="${an ? "none" : WEISS}" stroke-width="${w}"`; return `<circle cx="0" cy="-58" r="17" fill="${c}" ${r}/>` + (geht ? `<path d="M-14 -36H12L38 -6L28 4L10 -14V8L34 56H16L-4 20L-22 56H-40L-14 6V-14L-30 6L-40 -2Z" fill="${c}" ${r}/>` : `<path d="M-26 -36H26V14H16V58H-16V14H-26Z" fill="${c}" ${r}/>`); };
  const oben = 836, feld = (y, geht, an) => kiste(-92, y, 184, 180, INK, 3.5) + bei(0, y + 92, mann(geht, an), 0, 1), licht = kiste(-118, -oben, 236, 414, WEISS, 5) + feld(-oben + 18, false, !gruen) + feld(-oben + 214, true, gruen) + [18, 214].map(y => form(`M-100 ${y - oben + 2}L-122 ${y - oben - 22}H122L100 ${y - oben + 2}Z`, RA, 3.5)).join("");
  // Folie: ein Umriss um den Kasten, Glanzstriche, unten hängt eine Ecke lose und flattert
  const fl = 20 * Math.sin(f * 0.23) + 9 * Math.sin(f * 0.61), folie = v !== "folie" ? "" : strich(`M-134 ${-oben - 26}H136V${-oben + 330}M-134 ${-oben - 26}V${-oben + 430}H30`, 3.5) + strich(`M-64 ${-oben + 150}L40 ${-oben + 46}M-64 ${-oben + 178}L68 ${-oben + 46}M-64 ${-oben + 362}L52 ${-oben + 246}M-36 ${-oben + 362}L70 ${-oben + 256}`, 5, WEISS) + form(`M136 ${-oben + 330}L30 ${-oben + 430}Q${r1(86 + fl * 0.5)} ${r1(-oben + 440 + fl * 0.4)} ${r1(150 + fl)} ${r1(-oben + 452 + fl * 0.6)}Q${r1(168 + fl * 0.8)} ${r1(-oben + 392)} 136 ${-oben + 330}Z`, WEISS, 3.5) + strich(`M${r1(74 + fl * 0.3)} ${-oben + 420}L${r1(136 + fl * 0.5)} ${-oben + 364}`, 3);
  const mast = kiste(-13, -424, 26, 424, WEISS, 5) + kiste(-46, -14, 92, 14, WEISS, 5);
  // Schild: hängt erst an einer Schraube und pendelt, dann sitzt die zweite
  const SCH = [40, 116], an_ = v === "schrauben" ? MENSCH.weich((f - 8) / 18) : 1, haengt = v !== "schrauben" ? 0 : f < 72 ? 0 : 0, SW = 250, SH = 268, SY = -396, sch = v === "folie" ? "" : (() => {
    const schief = v === "schrauben" ? (f < 66 ? -7 : 19 * Math.exp(-(f - 66) / 26) * Math.cos((f - 66) * 0.24) * (1 - MENSCH.weich((f - 96) / 12)) - 7 * Math.exp(-(f - 66) / 5)) : 0, zeilen = TEXTE.schild.map((t, i) => wort(t, 0, 52 + i * 58, 46)).join("");
    return bei((v === "schrauben" ? mische(190, 0, an_) : 0), SY + (v === "schrauben" ? mische(60, 0, an_) : 0), kiste(-SW / 2, 0, SW, SH, WEISS, 5) + zeilen + [[-SW / 2 + 20, 20], [SW / 2 - 20, 20]].map(([a, b], i) => v !== "schrauben" || f > SCH[1 - i] + (i ? 14 : 14) ? kreis(a, b, 9, WEISS, 3) + strich(linie([a - 6, b - 6], [a + 6, b + 6]), 3) : `<circle cx="${a}" cy="${b}" r="5" fill="${INK}"/>`).join(""), schief);
  })();
  // die neue Person
  let p, x = v === "folie" ? 620 : v === "lesen" ? 900 : 560; const kopfl = 45 * MENSCH.weich((f - 20) / 6) * (1 - MENSCH.weich((f - 58) / 6)), weit = MENSCH.weich((f - 34) / 8) * (1 - MENSCH.weich((f - 52) / 6)), uhr = MENSCH.weich((f - 92) / 9) * (1 - MENSCH.weich((f - 124) / 9));
  const grund = { y: Y, g: G, wer: "locken", lid: MENSCH.lid(f, 2) };
  if (v === "folie") { const oben_ = MENSCH.weich((f - 142) / 10); p = MENSCH.zeichne({ ...grund, x, blick: 90 - kopfl - 50 * weit, arme: [{ von: HAENGT, nach: { winkel: [32, 104], hand: "faust" }, t: uhr }, HAENGT], kopf: { neig: 12 * uhr - 9 * oben_ }, seh: [0.6 * oben_, -0.5 * oben_], mund: uhr > 0.5 ? "gerade" : oben_ > 0.5 ? "schief" : "ruhig", augen: kopfl > 5 ? "gross" : "punkt" }); }
  else if (v === "schrauben") { const nickt = f > 150 ? 7 * Math.abs(Math.sin((f - 150) * 0.2)) * (f < 182 ? 1 : 0) : 0; p = MENSCH.zeichne({ ...grund, x, blick: 90, arme: [HAENGT, HAENGT], kopf: { neig: nickt - 5 }, seh: [0.7, -0.3], mund: f > 140 ? "froh" : "ruhig", brauen: f > 26 && f < 120 ? "hoch" : "keine" }); }
  else {
    const zeile = f > 16 && f < 92 ? Math.floor((f - 16) / 19) : 0, u = ((f - 16) % 19) / 19, liest = f > 12 && f < 92, nickt = f > 94 && f < 124 ? 9 * Math.abs(Math.sin((f - 94) * 0.21)) : 0, geht_ = MENSCH.gang(f, { von: x, bis: 1650, y: Y, ab: GR + 8, g: G, takt: 7, schritt: 26 });
    p = MENSCH.zeichne({ ...grund, x, blick: 90, arme: [HAENGT, HAENGT], ...(f >= GR + 8 ? { ...geht_, g: G, wer: "locken" } : {}), lehne: liest ? 7 * MENSCH.weich((f - 6) / 10) : f < 104 && f > 90 ? 7 * (1 - MENSCH.weich((f - 92) / 10)) : 0, kopf: { neig: nickt }, seh: liest ? [0.3 + 0.7 * u, -0.6 + 0.35 * zeile] : [0.6, f > 122 && f < 140 ? -0.6 : 0], mund: f > 94 ? "froh" : "ruhig" });
  }
  // Wer schraubt, steht rechts vom Mast und blickt nach links
  let helfer = ""; if (v === "schrauben") {
    const hx = MX + 236, dreht = a => f > a && f < a + 24 ? Math.sin((f - a) * 0.9) : 0, ziel = f < 30 ? [MX + mische(190, 0, an_) + 128, Y + SY + mische(60, 0, an_) + 60] : null, e1 = [MX - 105 + 28, Y + SY + 26], e2 = [MX + 105 + 26, Y + SY + 20], weg_ = MENSCH.weich((f - 30) / 9), weg2 = MENSCH.weich((f - 70) / 14), fertig = MENSCH.weich((f - 146) / 12);
    // erst die linke Schraube über das Schild hinweg, dann die rechte
    const w1 = [mische(MX + 150, e1[0], weg_), mische(Y - 250, e1[1], weg_)], w = weg2 > 0 ? [mische(e1[0], e2[0], weg2), mische(e1[1], e2[1], weg2) - 30 * Math.sin(Math.PI * weg2)] : w1, hd = fertig > 0 ? [mische(w[0], hx - 40, fertig), mische(w[1], Y - 170, fertig)] : w, dr = dreht(SCH[0] - 1) + dreht(SCH[1] - 1);
    const zieher = bei(hd[0], hd[1], strich(`M-6 0H-46`, 6) + kiste(-10, -11, 46, 22, INK, 0), 14 * dr + (fertig ? 50 * fertig : 0));
    const haelt = f < 66 ? [MX + mische(190, 0, an_) + 122, Y + SY + mische(60, 0, an_) + 190] : f < 96 ? null : [MX + 122, Y + SY + 200], arm2 = haelt ? { zu: haelt, hand: "offen" } : HAENGT;
    const a2 = f >= 60 && f < 72 ? { von: { zu: [MX + 122, Y + SY + 190], hand: "offen" }, nach: HAENGT, t: MENSCH.weich((f - 60) / 12) } : f >= 72 && f < 104 ? { von: HAENGT, nach: { zu: [MX + 122, Y + SY + 200], hand: "offen" }, t: MENSCH.weich((f - 90) / 14) } : f >= 146 ? { von: { zu: [MX + 122, Y + SY + 200], hand: "offen" }, nach: HAENGT, t: fertig } : arm2;
    helfer = MENSCH.zeichne({ x: hx, y: Y, g: G, wer: "schieber", blick: 270, lid: MENSCH.lid(f, 7), lehne: 6 * weg_ * (1 - weg2) , seh: [-0.7, -0.2], arme: [{ zu: hd, hand: "faust" }, a2], mund: f > 70 && f < 96 ? "o" : f > 146 ? "froh" : "ruhig", brauen: f > 70 && f < 96 ? "hoch" : "keine" }) + zieher;
  }
  const bx = -160 + f * 14 - (v === "folie" ? 700 : 9e4), bu = (((bx + 60) % 330) + 330) % 330 / 330, ball = v !== "folie" ? "" : bei(bx, Y - 78 - huepf2(klemme(bu), 70), kreis(0, 0, 50, WEISS, 3.5) + strich([0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * 0.9; return `M${r1(Math.cos(a) * 50)} ${r1(Math.sin(a) * 50)}Q${r1(Math.cos(a + 2) * 34)} ${r1(Math.sin(a + 2) * 34)} ${r1(Math.cos(a + 2.7) * 50)} ${r1(Math.sin(a + 2.7) * 50)}`; }).join(""), 3), bx * 1.1);
  const risse = strich(`M250 ${Y + 34}l90 -14l46 22M760 ${Y - 20}l80 10l36 -12M940 ${Y + 36}l110 -12l60 16M1180 ${Y - 16}l70 14M1500 ${Y + 30}l90 -16l70 14M390 ${Y - 26}l60 12`, 3), halm = (a, b) => strich([-2, -1, 0, 1, 2].map(j => linie([a + j * 4, b], [a + j * 13, b - 34 + Math.abs(j) * 8])).join(""), 3);
  return NATUR.platte(110, 1810, Y, { tiefe: 150, dicke: 20 }) + risse + halm(240, Y - 40) + halm(1690, Y - 30) + halm(1010, Y - 54) + ball + bei(MX, Y, mast + licht + folie + sch) + helfer + p;
});
Object.assign(EFFEKTE, { p37drei, p37wagen, p37mast, p37zug, p37probe, p37tandem, p37schule, p37parkuhr, p37ampel, p37stuetz, p37reifen, p37bahnsteig, p37tube, p37stellen, p37richtung });
}
