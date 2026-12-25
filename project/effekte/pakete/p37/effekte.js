/* Spezialeffekte, Paket 37: Straße, Schiene, Fahrzeuge (328, 331, 336, 349, 357, 409, 438, 439, 441, 460).
   Alles in der Seitenansicht. Jedes Motiv rechnet sein ganzes Bild aus der Bildnummer f. Aufbau: EFFEKTE.md, Bauweise */
"use strict";
{
/* ---- Figurenbilder ------------------------------------------------------
   SPUR[kürzel][name][i] liegt gepackt vor (figuren_raum.py), hier wieder als SVG, Fußpunkt bei (0, 0). */
const fertig = new Map();
function pfad(p) {
  let x = 0, y = 0, d = "";
  for (const [, c, r] of p.matchAll(/([A-Z])([^A-Z]*)/g)) {
    const v = (r.match(/-?\d+/g) || []).map(Number), n = c === "B" ? v.shift() : 0, q = [];
    for (let i = 0; i < v.length; i += 2) q.push([(x += v[i]) / 5, (y += v[i + 1]) / 5]);
    if (c === "B") for (let i = 0; i < n; i++) {
      const e = i < n - 1 ? [(q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2] : q[n];
      d += `Q${q[i][0]} ${q[i][1]} ${r1(e[0])} ${r1(e[1])}`;
    } else d += c + q.map(e => e.join(" ")).join(" ");
  }
  return d;
}
const KURZ = { 1: ' fill="none" stroke="#000000"', 2: ' stroke-linecap="round"', 3: ' stroke-linejoin="round"', 4: ' stroke-width="', 5: ' fill="#FFFFFF"', 6: ' fill="#000000"', 7: "<path p=" };
const DICK = 1.45;                                              // Umriss der Figur im Verhältnis zu den Strichen daneben
const nummer = (k, name, i) => Math.min(Math.max(Math.floor(i), 0), SPUR[k][name].length - 1);
function figur(k, name, i = 0) {
  const j = nummer(k, name, i), s = k + "/" + name + j;
  if (!fertig.has(s)) fertig.set(s, SPUR[k][name][j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(w * DICK)}"`));
  return fertig.get(s);
}
const haende = (k, name, i = 0) => MASS[k][name][nummer(k, name, i)];
/* ---- Kleine Helfer ------------------------------------------------------ */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const fall = u => u * u, aus = u => 1 - (1 - u) * (1 - u), sanft = u => u * u * (3 - 2 * u);
const ab = (f, a, n, kurve = sanft) => kurve(anteil(f, a, n));                          // Übergang von 0 nach 1 ab Bild a in n Bildern
const nach = (f, a, n, w = 1) => f < a ? 0 : Math.exp(-(f - a) / n) * Math.sin((f - a) * w);   // Nachschwingen ab Bild a
const strich = (d, w = 4, farbe = INK, mehr = "") => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${mehr}/>`;
const form = (d, fill = WEISS, w = 4) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const vieleck = (p, fill = WEISS, w = 4) => form("M" + ecken(p).replace(/ /g, "L") + "Z", fill, w);
const kiste = (x, y, b, h, fill = WEISS, w = 4) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const linie = (...p) => "M" + ecken(p).replace(/ /g, "L");
const kreis = (x, y, r, fill = WEISS, w = 4) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const bei = (x, y, svg, w = 0, gx = 1, gy = gx) => `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${Math.round(w * 100) / 100})` : ""}${gx !== 1 || gy !== 1 ? ` scale(${Math.round(gx * 1000) / 1000} ${Math.round(gy * 1000) / 1000})` : ""}">${svg}</g>`;
const RA = "url(#p37r)";
const dreh = ([x, y], w) => { const a = w * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
/* Ablauf einer Figur: Liste [ab, name, erstes Bild, Bilder je Schritt, umlaufend]; ergibt [name, nummer] */
function haltung(k, plan, f) {
  let p = plan[0]; for (const q of plan) if (f >= q[0]) p = q;
  const n = SPUR[k][p[1]].length, i = (p[2] || 0) + (p[3] ? (f - p[0]) / p[3] : 0);
  return [p[1], p[4] ? ((Math.floor(i) % n) + n) % n : klemme(Math.floor(i), 0, n - 1)];
}
/* Figur mit dem Fußpunkt bei (x, y), Größe g, links: gespiegelt */
const fig = (k, [name, i], x, y, g = 1, links = false, w = 0) => bei(x, y, figur(k, name, i), w, links ? -g : g, g);
/* wo ihre Hand steht: h 0 oder 1 */
const hand = (k, [name, i], h, x, y, g = 1, links = false, w = 0) => { const p = dreh(haende(k, name, i)[h].map((v, j) => v * g * (j || !links ? 1 : -1)), w); return [x + p[0], y + p[1]]; };
/* Bild eines Laufs aus dem zurückgelegten Weg, damit die Füße nicht rutschen */
const lauf = (k, name, wegstueck, schritt) => { const n = SPUR[k][name].length; return [name, ((Math.floor(wegstueck / schritt * n) % n) + n) % n]; };
/* Speichenrad, Winkel in Bogenmaß */
function rad(x, y, r, w, { reifen = r * 0.16, speichen = 6, nabe = r * 0.2, farbe = WEISS, felge = WEISS } = {}) {
  let s = kreis(x, y, r - reifen / 2, felge, reifen), d = "";
  for (let i = 0; i < speichen; i++) { const a = w + i * PI2 / speichen; d += linie([x, y], [x + Math.cos(a) * (r - reifen), y + Math.sin(a) * (r - reifen)]); }
  return s + strich(d, Math.max(2.4, r * 0.035)) + kreis(x, y, nabe, farbe, Math.max(3, r * 0.045));
}
/* wiederkehrende Dinge im Hintergrund: male(i) alle abstand Bildpunkte, verschoben um s */
function reihe(s, abstand, rand, male) { let t = ""; for (let i = Math.floor((s - rand) / abstand); i * abstand - s < W + rand; i++) t += male(i, i * abstand - s); return t; }
const baum = (x, y, h, i) => { const b = h * (0.3 + 0.08 * zufall(i)); return strich(linie([x, y], [x, y - h * 0.45]), 5) + vieleck([[x - b, y - h * 0.38], [x - b * 0.86, y - h * 0.7], [x - b * 0.3, y - h], [x + b * 0.45, y - h * 0.95], [x + b, y - h * 0.62], [x + b * 0.8, y - h * 0.34]], WEISS, 3) + strich(linie([x, y - h * 0.4], [x + b * 0.4, y - h * 0.6]) + linie([x, y - h * 0.52], [x - b * 0.4, y - h * 0.72]), 3); };
const haus37 = (x, y, b, h, i) => kiste(x, y - h, b, h, WEISS, 3) + vieleck([[x - 12, y - h], [x + b / 2, y - h - b * 0.45], [x + b + 12, y - h]], RA, 3) + kiste(x + b * 0.16, y - h * 0.72, b * 0.2, b * 0.22, PAPIER, 2.6) + kiste(x + b * 0.62, y - h * 0.72, b * 0.2, b * 0.22, PAPIER, 2.6) + (i % 2 ? kiste(x + b * 0.4, y - h * 0.4, b * 0.2, h * 0.4, WEISS, 2.6) : "");
const huegel = (s, y, h, abstand = 760) => reihe(s, abstand, abstand, (i, x) => form(`M${r1(x)} ${y}Q${r1(x + abstand * 0.35)} ${r1(y - h * (1.3 + 0.7 * zufall(i)))} ${r1(x + abstand * 1.05)} ${y}`, PAPIER, 2.6));
const busch = (x, y, i, g = 1) => strich([-2, -1, 0, 1, 2].map(j => linie([x + j * 4 * g, y], [x + j * 11 * g + 6 * zufall(i + j), y - (26 - Math.abs(j) * 7) * g])).join(""), 3);
const staub = (x, y, f, a, n = 10, r = 1) => { const u = (f - a) / n; return u < 0 || u >= 1 ? "" : strich([[-1, -0.35], [-0.75, -0.8], [0.75, -0.8], [1, -0.35]].map(([p, q]) => linie([x + p * 50 * r * u, y + q * 40 * r * u], [x + p * 90 * r * aus(u), y + q * 70 * r * aus(u)])).join(""), 5 * (1 - u * 0.6)); };
const haken = (x, y, g, u = 1, farbe = INK, w = 14) => { const a = klemme(u / 0.35), b = klemme((u - 0.35) / 0.65); return u <= 0 ? "" : strich("M" + ecken([[x - 40 * g, y], [x + (-40 + 28 * a) * g, y + 30 * a * g]].concat(b ? [[x + (-12 + 56 * b) * g, y + (30 - 74 * b) * g]] : [])).replace(/ /g, "L"), w, farbe); };
/* nur was über der Höhe y liegt: Beine verschwinden im Wagen */
const ueber = (y, svg) => bei(0, y, `<g clip-path="url(#p37s)">${bei(0, -y, svg)}</g>`);
/* Rahmen eines Motivs: Papier, Raster, eine Gruppe, die je Bild neu gesetzt wird */
const motiv = (n, bild) => ({ n, baue(svg) { svg.innerHTML = `<defs>${RASTER("p37r")}<clipPath id="p37l"><rect x="1136" y="404" width="180" height="150"/></clipPath><clipPath id="p37s"><rect x="-3000" y="-3000" width="6000" height="3000"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; this.g = svg.lastElementChild; }, zeige(f) { setze(this.g, bild(f)); } });
const boden = (y, w = 4) => strich(linie([-20, y], [W + 20, y]), w);

/* ---- 328 Zugfahrt einer Vorlage ------------------------------------------
   Ein Blatt fährt auf dem offenen Wagen. An zwei Halten (Sitzungstisch, Karte) legt ihm jemand Anmerkungen in den Koffer.
   Am Rathaus hüpft es zur Tür hinein, der Koffer bleibt stecken. Die Kamera fährt mit dem Zug. */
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
    const schr = f >= 174 && f < 190 ? Math.sin(g1 * Math.PI * 6) : f >= 194 && f < 226 ? 0.7 * Math.sin(f * 1.2) : 0, beine = strich(linie([x - 34, y - 36], [x - 34 + schr * 22, y - 4], [x - 16 + schr * 22, y - 4]) + linie([x + 34, y - 36], [x + 34 - schr * 22, y - 4], [x + 52 - schr * 22, y - 4]), 8);
    const ecke = 42, r0 = re.slice(0, 6), oben = P(blattb / 2 - ecke, 1), rechts = P(blattb / 2, 1 - ecke / blatth);
    let t = beine + vieleck([...r0, rechts, oben, ...li.reverse()], WEISS, 5) + vieleck([oben, P(blattb / 2 - ecke, 1 - ecke / blatth), rechts], PAPIER, 4) + strich(linie(P(-62, 0.8), P(6, 0.8)), 20, INK) + strich(linie(P(-62, 0.8), P(6, 0.8)), 13, GRUEN);
    for (let i = 0; i < 6; i++) t += strich(linie(P(-62, 0.64 - i * 0.1), P(i === 5 ? 10 : 58 - 14 * zufall(i), 0.64 - i * 0.1)), 6);
    return t; };
  const kofferzu = f >= 164, koffer = (x, y, w) => { const auf = kofferzu ? 0 : 1, b = kb, h = khoehe; let zettel = ""; for (let i = 0; i < n; i++) { const a = -b / 2 + 16 + (b - 32) * ((i * 0.38 + 0.1) % 1), q = (zufall(i + 3) - 0.5) * 46; zettel += bei(a, -h + 6, kiste(-26, kofferzu ? -30 : -46, 52, 62, WEISS, 4) + strich(`M-14 ${kofferzu ? -18 : -32}H14M-14 ${kofferzu ? -6 : -20}H10`, 4), q); }
    const beule = n * 2.2; return bei(x, y, (auf ? form(`M${-b / 2} ${-h}L${-b / 2 - 46} ${-h - 64}H${b / 2 - 46}L${b / 2} ${-h}Z`, RA, 5) : "") + zettel + (auf ? "" : bei(0, -h - 12, form(`M${-b / 2 - 4} 10L${-b / 2 + 6} ${-14}Q0 ${-24 - beule} ${b / 2 - 6} -14L${b / 2 + 4} 10Z`, WEISS, 5), n > 3 ? -3 : 0)) + form(`M${-b / 2} ${-h}H${b / 2}Q${b / 2 + beule} ${-h / 2} ${b / 2} 0H${-b / 2}Q${-b / 2 - beule} ${-h / 2} ${-b / 2} ${-h}Z`, WEISS, 6) + strich(`M${-b * 0.26} ${-h}V0M${b * 0.26} ${-h}V0`, 7) + kiste(-20, -h + 14, 40, 24, RA, 4) + (kofferzu ? strich(`M-26 ${-h - 26 - beule}V${-h - 46 - beule}H26V${-h - 26 - beule}`, 9) : ""), w, 1, 1 - kp * 0.01); };
  // Bahnhöfe
  const halt = (x, zeichen, k, na, von, bis) => { const q = x - s; if (q < -1400 || q > 3200) return ""; const h = f < von ? ["wartet", 0] : f < bis ? ["gibt", (() => { const a = wurf.filter(a => f >= a - 5).pop(); if (a === undefined) return 0; const u = f - a; return u < 0 ? klemme(5 + u, 0, 4) : u < 3 ? 4 : klemme(4 - (u - 3) * 1.4, 0, 4); })()] : ["winkt", 0];
    return kiste(q + 40, 120, 26, B - 120, WEISS, 5) + kiste(q + 940, 120, 26, B - 120, WEISS, 5) + form(`M${q - 60} 130L${q + 20} 66H${q + 986}L${q + 1066} 130Z`, RA, 6) + strich(linie([q + 330, 130], [q + 330, 164]) + linie([q + 650, 130], [q + 650, 164]), 7) + bei(q + 490, 262, kiste(-210, -98, 420, 196, WEISS, 6) + zeichen) + fig(na, h, q + 748, B, 1, false) + kiste(q + 120, B - 70, 190, 16, WEISS, 5) + strich(linie([q + 146, B - 54], [q + 146, B]) + linie([q + 284, B - 54], [q + 284, B]), 7); };
  const tisch = kiste(-104, -18, 208, 30, RA, 5) + strich("M-84 12V62M84 12V62", 8) + [-78, 0, 78].map(x => kiste(x - 20, -62, 40, 44, WEISS, 5)).join("") + strich("M-150 -30V62M-150 18H-122V62M150 -30V62M150 18H122V62", 8);
  const karte = form("M-128 -40L-70 -76L-6 -60L42 -80L122 -50L136 10L96 66L26 54L-30 76L-104 52L-140 6Z", WEISS, 6) + strich("M-70 -76L-54 -8L-140 6M-54 -8L22 2L42 -80M22 2L26 54M22 2L136 10M-54 -8L-30 76", 4) + kiste(-24, -34, 22, 22, INK, 2);
  // Rathaus: Tür bei TX, zwei Stufen
  const rq = W2 + TX - s, rathaus = rq > 2600 ? "" : bei(rq + beben, 0, kiste(-86, 96, 172, 300, WEISS, 6) + form("M-104 100L0 10L104 100Z", RA, 6) + kiste(-44, 130, 88, 88, PAPIER, 5) + strich("M0 146V176L22 188", 6) + kiste(-272, 330, 544, B - 330, WEISS, 6) + form("M-300 334L-250 272H250L300 334Z", RA, 6) + kiste(-104, 350, 208, B - 350 - 58, INK, 5) + kiste(-92, 362, 184, B - 362 - 58, PAPIER, 1) + [-226, 142].map(x => kiste(x, 420, 84, 110, PAPIER, 5) + strich(`M${x + 42} 420V530M${x} 475H${x + 84}`, 4)).join("") + kiste(-124, 336, 248, 20, WEISS, 5));
  const stufen = rq > 2600 ? "" : bei(rq + beben, 0, kiste(-128, B - 58, 256, 30, WEISS, 5) + kiste(-150, B - 29, 300, 30, WEISS, 5));
  // Zug
  const wr = s / 50, r = (x, q = 50) => rad(x, Y - q, q, s / q, { speichen: 6, reifen: 13, nabe: 11 });
  const wagen = kiste(470, B - 6, 520, 26, WEISS, 6) + kiste(490, B + 20, 480, 30, RA, 5) + strich(`M500 ${B - 6}V${B - 60}H560M960 ${B - 6}V${B - 60}H900`, 7) + strich(`M990 ${B + 34}H1070`, 13) + r(570) + r(890);
  const st = [Math.cos(s / 74) * 40, Math.sin(s / 74) * 40], auspuff = v > 3 || f < 14 ? [0, 1, 2, 3].map(i => { const u = ((f * 0.075 + i / 4) % 1), g = 16 + 46 * u, x = 1540 - u * (60 + v * 9), y = 300 - 170 * u; return vieleck([0, 1, 2, 3, 4, 5, 6].map(j => { const a = j * PI2 / 7 + i, q = g * (0.82 + 0.3 * zufall(i * 9 + j)); return [x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q]; }), WEISS, 4); }).join("") : "";
  const lok = auspuff + kiste(1100, 372, 270, 330, WEISS, 6) + kiste(1136, 404, 180, 150, PAPIER, 5) + `<g clip-path="url(#p37l)">${fig("p37-lok", f % 71 > 67 ? ["blinzelt", 0] : ["lenkt", 0], 1190, 652, 0.66)}</g>` + strich("M1136 404H1316V554H1136Z", 6) + form("M1076 376L1096 344H1386L1396 376Z", RA, 6) + kiste(1370, 470, 290, 190, WEISS, 6) + form("M1660 470Q1706 474 1706 565Q1706 656 1660 660Z", RA, 6) + strich("M1450 470V660M1560 470V660", 5) + form("M1508 470V380L1488 336H1572L1552 380V470Z", WEISS, 6) + form("M1424 470V440Q1424 418 1446 418T1468 440V470Z", WEISS, 5) + kiste(1664, 420, 44, 50, WEISS, 5) + kiste(1080, 660, 640, 44, RA, 6) + form("M1716 704H1752L1786 806H1716Z", WEISS, 6) + strich("M1735 704V806M1758 740V806", 4)
    + [1190, 1390].map(x => rad(x, Y - 74, 74, s / 74, { speichen: 8, reifen: 16, nabe: 14 })).join("") + r(1590) + strich(linie([1190 + st[0], Y - 74 + st[1]], [1390 + st[0], Y - 74 + st[1]], [1590, Y - 96]), 13) + kiste(1560, Y - 124, 86, 46, WEISS, 5);
  const zettelflug = wurf.map((a, i) => { const t = (f - a) / 7; if (t < 0 || t >= 1) return ""; const h = [748 - 118, B - 216]; return bei(mische(h[0], 600 + (i % 3) * 14, t), mische(h[1], B - khoehe - 20, t * t), kiste(-26, -31, 52, 62, WEISS, 5) + strich("M-14 -16H14M-14 -3H14M-14 10H6", 4), (1 - t) * -20 + 30 * Math.sin(t * 6)); }).join("");
  const amHalt = (f >= 17 && f < 40) || (f >= 90 && f < 114) ? (() => { const k = f < 60 ? "p37-halt1" : "p37-halt2", a = wurf.filter(a => f < a)[0]; if (a === undefined || a - f > 5) return ""; return bei(630, B - 216 , kiste(-26, -31, 52, 62, WEISS, 5) + strich("M-14 -16H14M-14 -3H14M-14 10H6", 4), -20); })() : "";
  const band = f >= 174 ? strich(`M${r1(kx)} ${r1(ky - khoehe - 40)}Q${r1((kx + px) / 2)} ${r1(ky - khoehe - (f < 190 ? 4 : 60))} ${r1(px + (f < 190 ? 60 : 30))} ${r1(py - 110)}`, 7) : "";
  const druecken = f >= 194 && f < 230 ? strich([[-1, 0.2], [-1, 0.6], [1, 0.2], [1, 0.6]].map(([a, q]) => { const u = ((f - 194) % 12) / 12; return linie([TX + a * (166 + 18 * u), B - 250 * q - 40], [TX + a * (196 + 34 * u), B - 270 * q - 46]); }).join(""), 7) : "";
  const blattfig = papier(px, py, acc + (f >= 194 ? stoss * 1.2 : 0), los), drin = f >= 186;
  const bahnsteig = x => { const q = x - s; return q > 2600 || q < -2600 ? "" : form(`M${q - 260} ${B}H${q + 1180}V${Y + 6}H${q - 260}Z`, PAPIER, 5) + strich(`M${q - 260} ${B + 20}H${q + 1180}`, 6); };
  return huegel(s * 0.12, 640, 210) + reihe(s * 0.45, 460, 300, (i, q) => i % 3 ? baum(q, 642, 230 + 50 * zufall(i), i) : haus37(q, 642, 200, 160, i)) + strich("M-20 642H1940", 3) + reihe(s, 340, 100, (i, q) => busch(q, 740, i, 1.2))
    + [0, W1, W2].map(bahnsteig).join("") + halt(0, tisch, 0, "p37-halt1", 17, 48) + halt(W1, karte, 1, "p37-halt2", 90, 121) + rathaus + (drin ? blattfig : "") + stufen
    + boden(Y + 4, 8) + reihe(s, 90, 100, (i, q) => kiste(q, Y + 10, 54, 20, RA, 4)) + strich(`M-20 ${Y + 62}H1940`, 4) + bei(0, rumpel, wagen + lok)
    + bei(0, los ? 0 : rumpel, koffer(kx, ky, kw) + (drin ? "" : blattfig)) + band + amHalt + zettelflug + druecken;
});

/* ---- 331 Probefahrt auf dem Feldweg ---------------------------------------
   Links endet die Straße, dahinter liegt der Acker. Das glänzende Auto fährt sich fest, das kantige zieht vorbei. */
const p37probe = motiv(240, f => {
  const YB = 850, G = 0.66;
  // Gelände: Straße bis 560, dann Furchen
  const feld = x => x < 560 ? 0 : 16 * Math.sin((x - 560) * 0.021) * klemme((x - 560) / 160) - 26 * sanft(klemme((x - 1430) / 330)) * 2.2;
  const grund = x => YB - feld(x) * (x > 1430 ? 1 : 1) ;
  const boden37 = d => { let p = "M-20 " + (YB + d); for (let x = 560; x <= 1960; x += 20) p += `L${x} ${r1((x > 1430 ? mische(YB - feld(1430), YB + 40 - 150 * sanft(klemme((x - 1430) / 420)), klemme((x - 1430) / 60)) : grund(x)) + d)}`; return p; };
  const h = x => x > 1430 ? mische(grund(1430), YB + 40 - 150 * sanft(klemme((x - 1430) / 420)), klemme((x - 1430) / 60)) : grund(x);
  // Auto 1: rollt an, fährt schwungvoll in den Acker, wühlt sich ein
  const u = anteil(f, 16, 56), X1 = 330 + 700 * (u < 0.35 ? fall(u / 0.35) * 0.25 : 0.25 + 0.75 * aus((u - 0.35) / 0.65)), fest = ab(f, 78, 44, aus);
  const dreht = f < 16 ? 0 : (X1 - 330) / 62 + (f > 72 ? Math.min(f - 72, 74) * 0.95 - (f > 124 ? fall((Math.min(f, 146) - 124) / 22) * 9 : 0) : 0), wuehlt = f > 74 && f < 138;
  const ruettel = X1 > 640 && f < 74 ? Math.sin(f * 1.9) * 9 * (1 - u * 0.5) : wuehlt ? Math.sin(f * 2.3) * 3 : 0;
  const hint = h(X1 - 190) + fest * 62, vorn = h(X1 + 200) + fest * 20, w1 = Math.atan2(vorn - hint, 390) * 180 / Math.PI, y1 = (hint + vorn) / 2 + ruettel;
  const F1 = haltung("p37-fahrer1", [[0, "stolz"], [54, "schreck", 0, 2], [76, "gas"], [138, "schaut", 0, 3]], f);
  const rad1 = (x) => { let s = rad(x, -62, 62, dreht, { speichen: 9, reifen: 11, nabe: 13 }); return s; };
  const wagen1 = strich("M96 -186L138 -262", 9) + ueber(-100, fig("p37-fahrer1", F1, -40, -86, G)) + form("M-318 -92C-322 -150 -296 -170 -236 -176L-122 -182C-106 -160 60 -156 88 -184C190 -178 292 -160 326 -112L330 -70H262A66 66 0 0 0 138 -70H-128A66 66 0 0 0 -252 -70H-312Z", WEISS, 5)
    + form("M-318 -170L-346 -206H-262L-250 -176Z", WEISS, 5) + strich("M-300 -112H-262M-116 -100H124M276 -112H322", 4) + strich("M-96 -166C-60 -140 40 -140 70 -164", 3) + kiste(296, -146, 26, 18, WEISS, 4) + strich("M-60 -132H-20", 6) + rad1(-190) + rad1(200);
  const glanz = f < 60 ? [[-262, -206, 0], [250, -206, 9], [40, -120, 17]].map(([a, b, d]) => { const p = Math.max(0, Math.sin((f + d) * 0.24)), q = 26 * p; return p < 0.1 ? "" : form(`M${a} ${b - q * 1.5}L${a + q * 0.28} ${b - q * 0.28}L${a + q} ${b}L${a + q * 0.28} ${b + q * 0.28}L${a} ${b + q * 1.5}L${a - q * 0.28} ${b + q * 0.28}L${a - q} ${b}L${a - q * 0.28} ${b - q * 0.28}Z`, WEISS, 3); }).join("") : "";
  // Matsch fliegt vom Hinterrad nach hinten und bleibt als Haufen liegen
  let matsch = ""; for (let i = 0; i < 40; i++) { const a = 76 + i * 1.5, t = f - a; if (t < 0 || t > 26) continue; const vx = -(9 + 13 * zufall(i)), vy = -(13 + 13 * zufall(i + 50)), x = X1 - 230 + vx * t, y = h(X1 - 230) + 20 + vy * t + 0.95 * t * t; if (y > h(x) + 10) continue; const r = 7 + 10 * zufall(i + 90), q = [0, 1, 2, 3, 4].map(j => { const b = j * 1.257 + i + t * 0.2; return [x + Math.cos(b) * r * (0.7 + 0.5 * zufall(i + j)), y + Math.sin(b) * r * (0.7 + 0.5 * zufall(i * 2 + j))]; }); matsch += vieleck(q, i % 3 ? INK : RA, 3); }
  const hauf = fest * 48, haufen = fest > 0 ? form(`M${r1(X1 - 470)} ${YB + 24}Q${r1(X1 - 420)} ${r1(YB - hauf * 0.7)} ${r1(X1 - 356)} ${r1(YB - hauf)}Q${r1(X1 - 290)} ${r1(YB - hauf * 0.6)} ${r1(X1 - 250)} ${YB + 24}Z`, RA, 4) : "";
  const spritz = [[-250, -120, 13], [-160, -140, 9], [-70, -112, 11], [30, -126, 8], [-290, -150, 9]].map(([a, b, r], i) => f > 84 + i * 8 ? vieleck([0, 1, 2, 3, 4, 5].map(j => [a + Math.cos(j * 1.05) * r * (0.7 + 0.6 * zufall(i * 7 + j)), b + Math.sin(j * 1.05) * r * (0.7 + 0.6 * zufall(i * 3 + j))]), INK, 2) : "").join("");
  // Auto 2: kantig, hochbeinig, fährt gleichmäßig hinter dem ersten vorbei
  const X2 = -420 + 2010 * (0.62 * anteil(f, 104, 96) + 0.38 * sanft(anteil(f, 104, 96))), hy = x => h(x) - 30, a2 = hy(X2 - 170), b2 = hy(X2 + 180), w2 = Math.atan2(b2 - a2, 350) * 180 / Math.PI, y2 = (a2 + b2) / 2;
  const roll2 = (X2 + 420) / 84, F2 = haltung("p37-fahrer2", [[0, "lenkt"], [120, "blinzelt"], [123, "lenkt"], [146, "winkt", 0, 2]], f);
  const wagen2 = kiste(-150, -366, 250, 190, PAPIER, 5) + ueber(-130, fig("p37-fahrer2", F2, -44, -124, G * 0.92)) + strich("M-24 -366V-176", 6) + form("M-286 -84V-240H-150V-186H100L112 -240L262 -226V-84H252A84 84 0 0 0 108 -84H-98A84 84 0 0 0 -242 -84Z", WEISS, 5) + form("M-168 -366H112L124 -388H-168Z", WEISS, 5) + strich("M100 -366L122 -240M-150 -366V-186", 8) + strich("M-24 -186V-96M-6 -156H24", 4)
    + kiste(-306, -232, 20, 84, RA, 4) + strich("M124 -202H252M124 -180H252", 4) + kiste(236, -170, 26, 26, WEISS, 4) + strich("M262 -108H288V-84", 7) + strich("M-120 -388V-420H70V-388M-60 -420V-388M10 -420V-388", 4) + [-170, 180].map(x => rad(x, -84, 84, roll2, { speichen: 5, reifen: 25, nabe: 20 }) + strich([...Array(12)].map((_, i) => { const a = roll2 + i * PI2 / 12; return linie([x + Math.cos(a) * 80, -84 + Math.sin(a) * 80], [x + Math.cos(a) * 91, -84 + Math.sin(a) * 91]); }).join(""), 10)).join("");
  const schwung = f >= 104 && f < 200 ? 3 * Math.sin(f * 0.8) : 0;
  // Pfosten am Ende des Ackers: bekommt den grünen Haken, wenn das zweite Auto oben ist
  const pf = ab(f, 186, 10), tafel = strich("M1790 760V320", 10) + bei(1790, 240, kiste(-82, -82, 164, 164, WEISS, 6) + kiste(-62, -62, 124, 124, f >= 188 ? GRUEN : PAPIER, 4) + haken(-2, 2, 1.05, anteil(f, 188, 10), INK, 17), 0, 1 + 0.12 * nach(f, 188, 5, 0.7));
  const furchen = [44, 92, 146, 206].map((d, i) => strich((() => { let p = ""; for (let x = 600 - i * 30; x <= 1960; x += 30) p += (p ? "L" : "M") + x + " " + r1(mische(h(x), YB, d / 260) + d + 6 * Math.sin(x * 0.03 + i * 2)); return p; })(), 3)).join("");
  return huegel(120, 640, 200) + [[90, 642, 170, 1], [1130, 642, 200, 4], [1330, 642, 150, 5], [700, 642, 160, 6]].map(([a, b, c, i]) => baum(a, b, c, i)).join("") + haus37(250, 642, 180, 140, 1) + strich("M-20 642H1940", 3) + strich("M600 700h1340M620 742h500", 2.6, INK, ' stroke-dasharray="70 60 24 80"') + tafel
    + bei(X2, y2 + schwung, wagen2, w2) + form(boden37(0) + `V1100H-20Z`, PAPIER, 5) + strich("M-20 990H470", 5) + strich("M20 918H130M220 918H330", 8) + form("M560 846L600 880L540 906L590 944L500 990H470", PAPIER, 5) + furchen
    + haufen + bei(X1, y1, wagen1 + spritz + glanz, w1) + (fest > 0.05 ? form((q => `M${q(-130, 34)}Q${q(-112, 6)} ${q(-84, 14)}T${q(-40, 8)}T${q(6, 14)}T${q(56, 8)}T${q(106, 20)}Q${q(150, 40)} ${q(96, 58)}T${q(-10, 70)}T${q(-96, 60)}Q${q(-150, 52)} ${q(-130, 34)}Z`)((a, b) => r1(X1 - 190 + a * (0.5 + 0.5 * fest)) + " " + r1(h(X1 - 190) + b)), PAPIER, 4) : "") + matsch;
});

/* ---- 336 Tandem mit zwei Lenkern -----------------------------------------
   Zwei sitzen Rücken an Rücken, jede Seite hat einen Lenker und tritt für sich. Das Rad zuckt hin und her, der Wimpel
   hängt. Dann dreht sich eine Person um, ihr Lenker schwenkt mit, und das Rad fährt. */
const p37tandem = motiv(234, f => {
  const G = 1.4, Y = 850, los = 164, s = f < los ? 0 : 1050 * sanft(anteil(f, los, 58)) , u = anteil(f, 134, 20);
  // Zerren: erst kurz, dann heftiger, dann leer
  const kraft = ab(f, 14, 12) * (1 - ab(f, 88, 12)), ruck = Math.sin((f - 14) * 0.52) + 0.45 * Math.sin((f - 14) * 1.31);
  const x = 960 + kraft * ruck * 46 * (0.6 + 0.4 * anteil(f, 20, 50)), kipp = kraft * Math.cos((f - 14) * 0.52) * 1.6 + (f >= los ? -1.6 * Math.sin(Math.PI * anteil(f, los, 20)) : 0);
  const wr = (x - 960) / 80 + s / (80 * G), tr = f < los ? (f - 14) * 0.62 : s / 62;
  const B = [["tritt", 16], ["froh", 16]];
  const bildnr = t => ((Math.floor(t) % 16) + 16) % 16;
  const paar = f < 14 ? ["sitzt", 0] : f < 92 ? ["tritt", bildnr(tr)] : f < 114 ? ["keucht", 0] : f < 134 ? ["schaut", klemme(Math.floor((f - 114) / 1.5), 0, 4)] : null;
  const atem = f >= 92 && f < 114 ? Math.sin((f - 92) * 0.75) * 2.5 : 0;
  // A (Mütze): bis Bild 134 nach links, dreht sich im Stand auf dem Sattel, dann nach rechts
  let A;
  if (paar) A = fig("p37-t1", paar, -117, atem, 1, true);
  else if (u < 1) { const h = 78 * Math.sin(Math.PI * u) + 24; A = fig("p37-t1", ["dreht", Math.min(4, Math.floor(u * 5))], mische(-150, -150, u), -h, 1, true); }
  else A = fig("p37-t1", f < los ? ["sitzt", 0] : ["froh", bildnr(tr)], -183, 0);
  const b = fig("p37-t2", f < 114 ? paar : f < 134 ? paar : f < los ? ["sitzt", 0] : ["froh", bildnr(tr)], 84, f < 114 ? -atem : 0);
  // Rahmen: Achsen bei -270 und 270, Tretlager bei -150 und 128, Sättel darüber
  const c = Math.cos(Math.PI * u), lenk = (px, r) => strich(linie([px, -128], [px + 92 * r, -196]) + linie([px + 92 * r, -196], [px + 122 * r, -200]), 9) + strich(linie([px + 104 * r, -199], [px + 126 * r, -201]), 15);
  const kurbel = (px, w) => { const k = [Math.cos(w) * 20, Math.sin(w) * 20]; return kreis(px, -60, 25, WEISS, 4) + strich(linie([px - k[0], -60 - k[1]], [px + k[0], -60 + k[1]]), 8); };
  const rahmen = strich(linie([-270, -80], [-150, -128], [128, -128], [270, -80]) + linie([-270, -80], [-150, -60], [128, -60], [270, -80]) + linie([-150, -60], [-150, -128]) + linie([128, -60], [128, -128]) + linie([-150, -128], [128, -60]), 9);
  const sattel = px => form(`M${px - 38} -140h76l-14 14h-48z`, INK, 4);
  // Wimpel an der Stange zwischen den beiden: hängt schlaff, dann steht er im Fahrtwind
  const wind = f < los ? 0 : ab(f, los + 4, 22) * (1 - 0.35 * ab(f, 214, 18)), mx = -14, my = -552;
  const wx = i => mische(8 + i * 5 + kraft * ruck * -4 * i, -i * 32, wind), wy = i => mische(i * 27, 8 + 9 * Math.sin(i * 1.5 - f * 0.75) * wind + i * 2, wind);
  let o = "", v = ""; for (let i = 0; i <= 5; i++) { o += (i ? "L" : "M") + r1(mx + wx(i)) + " " + r1(my + wy(i)); v = "L" + r1(mx + wx(i) + (1 - wind) * (26 - 3 * i)) + " " + r1(my + wy(i) + wind * (74 - i * 13) + (1 - wind) * 6) + v; }
  const wimpel = strich(linie([-14, -128], [mx, my]), 7) + form(o + v + "Z", GRUEN, 4);
  const rad2 = bei(x, Y, rad(-270, -80, 80, wr, { speichen: 10, nabe: 10 }) + rad(270, -80, 80, wr, { speichen: 10, nabe: 10 }) + kurbel(-150, f < los ? -tr * PI2 / 16 : tr * PI2 / 16) + wimpel + rahmen + sattel(-150) + sattel(117) + A + b + lenk(-150, -c) + lenk(117, 1), kipp, G);
  const pfeile = kraft > 0.3 ? bei(x, Y, [-1, 1].map(r => { const k = Math.max(0, r * ruck) * 26; return strich(linie([r * (340 + k), -330], [r * (410 + k), -330]) + linie([r * (386 + k), -354], [r * (410 + k), -330], [r * (386 + k), -306]), 9); }).join(""), 0, 1.4) : "";
  let st = ""; for (let a = 22; a < 90; a += 6) { const r = Math.sin((a - 14) * 0.52) > 0 ? -1 : 1; st += staub(960 + r * 330, Y, f, a, 12, 0.8); }
  return huegel(s * 0.15, 700, 190) + reihe(s * 0.35, 430, 300, (i, q) => i % 3 ? baum(q + 60, 702, 190 + 60 * zufall(i), i) : haus37(q, 702, 190, 150, i)) + strich(linie([-20, 702], [W + 20, 702]), 3) + reihe(s, 260, 100, (i, q) => busch(q, 762, i)) + boden(Y + 2, 5) + reihe(s, 210, 200, (i, q) => strich(linie([q, 912], [q + 105, 912]), 8)) + boden(980, 4) + st + pfeile + rad2;
});

/* ---- 349 Fahrschule ------------------------------------------------------
   Aufgeschnittener Wagen: vorn lenkt die KI, hinten sitzt ein Mensch mit der zweiten Bremse. Ein Ball springt auf die
   Straße, die KI hakt ihn ab und fährt weiter. Das Kind hinter dem Ball sieht nur der Mensch. */
const p37schule = motiv(192, f => {
  const Y = 850, G = 0.98, v = 13, br = 82, t = klemme(f - br, 0, 24), s = v * Math.min(f, br) + v * (t - t * t / 48), S = v * br + v * 12, X = 760;
  const nick = f < br ? 0.5 * Math.sin(f * 0.55) : 2.4 * ab(f, br, 7) * (1 - ab(f, br + 23, 5)) + 1.3 * nach(f, br + 25, 5, -0.7), wr = s / 88;
  // Ball und Kind in der Welt; am Ende liegt der Ball bei 1500
  const ende = 1512 + S, tb = f - 34, bw = mische(1560 + v * 34, ende, ab(f, 34, 46, aus));
  const bh = tb < 0 ? 400 : tb < 9 ? 330 * (1 - fall(tb / 9)) : tb < 23 ? huepf2((tb - 9) / 14, 130) : tb < 33 ? huepf2((tb - 23) / 10, 52) : tb < 39 ? huepf2((tb - 33) / 6, 16) : 0;
  const kx = f < 58 ? 2400 : mische(2140, 1668, ab(f, 58, 48, aus));
  const kh = f < 106 ? lauf("p37-kind", "rennt", 2140 - kx, 190) : haltung("p37-kind", [[0, "buecken", 0, 2], [13, "haelt", 0, 2]], f - 106);
  const kY = Y + 14, hk = [0, 1].map(j => hand("p37-kind", kh, j, kx, kY, 1.02, true)), hm = [(hk[0][0] + hk[1][0]) / 2, (hk[0][1] + hk[1][1]) / 2], hat = ab(f, 113, 8);
  const bx = mische(bw - s, hm[0] - (f > 119 ? 14 : 30), hat), by = mische(Y - 40 - bh, hm[1] - 6, hat);
  const ball = f < 34 ? "" : bei(bx, by, kreis(0, 0, 40, WEISS, 5) + strich("M-40 0Q0 -22 40 0M0 -40Q-20 0 0 40", 4), (bw - ende) / 40 * 57);
  // Lehrkraft
  const L = haltung("p37-lehrer", [[0, "sitzt"], [44, "zeigt", 0, 2], [br - 6, "bremst", 0, 1.5], [br + 5, "ruckt", 0, 2], [br + 32, "atmet", 0, 2.5]], f);
  const druck = ab(f, br - 5, 5) , gr = f >= br;
  const pedal = strich(`M-160 -96L${r1(-118 + druck * 16)} -150`, 9) + bei(-132 + druck * 19, -140, kiste(-13, -62, 26, 104, gr ? GRUEN : WEISS, 5) + strich("M-13 -40H13M-13 -18H13M-13 4H13M-13 26H13", 3), 14 + druck * 8);
  // die KI: Bildschirm auf dem Fahrersitz, zwei Greifer am Lenkrad
  const wach = f >= br + 3, lid = f % 47 > 43 && !wach, dr = f < br ? 7 * Math.sin(f * 0.16) : 0;
  const blick = f < 38 ? 0 : 7, auge = a => wach ? kiste(a - 15, -26, 30, 34, INK, 2) + `<rect x="${a - 8}" y="-20" width="10" height="10" fill="${WEISS}"/>` : lid ? strich(`M${a - 12 + blick} -8h24`, 6) : kiste(a - 10 + blick, -20, 20, 24, INK, 2);
  const kopf = bei(150, -330, kiste(-86, -76, 172, 140, WEISS, 6) + kiste(-68, -60, 136, 108, PAPIER, 4) + auge(-30) + auge(30) + (wach ? kiste(-11, 20, 22, 18, INK, 2) : strich(`M${-18 + blick} 24Q${blick} 38 ${18 + blick} 24`, 6)) + strich("M0 -76V-104", 5) + kiste(-9, -120, 18, 18, WEISS, 4), wach ? 5 * nach(f, br, 9, 0.5) : 0);
  const rumpf = kiste(108, -256, 84, 130, RA, 5) + kiste(132, -270, 36, 16, WEISS, 4), lx = 330, ly = -226, greif = [-1, 1].map(q => { const p = [lx + Math.sin((dr + 22) * Math.PI / 180) * -q * 34 - 6, ly + q * 44]; return strich(linie([192, -210 + q * 16], [256, -196 + q * 26], p), 17) + strich(linie([192, -210 + q * 16], [256, -196 + q * 26], p), 8, WEISS) + kiste(p[0] - 13, p[1] - 13, 26, 26, WEISS, 4); }).join("");
  const lenkrad = strich("M340 -100L330 -226", 10) + bei(lx, ly, strich("M0 -66V66", 17) , 22 + dr) ;
  const sitz = x => form(`M${x - 74} -110V-126Q${x - 74} -146 ${x - 50} -146H${x + 40}V-110ZM${x - 70} -140L${x - 106} -330Q${x - 88} -346 ${x - 70} -330L${x - 40} -140Z`, RA, 4);
  const innen = form("M-606 -112V-240L-560 -262L-470 -270L-400 -500H170L392 -276L560 -248Q606 -236 606 -180V-112Z", PAPIER, 6);
  const kante = form("M-620 -112H620V-62H506A106 106 0 0 0 294 -62H-274A106 106 0 0 0 -486 -62H-620Z", RA, 6) + strich("M392 -276V-112M-470 -270V-112", 5);
  const dach = form("M-412 -500H182L170 -476H-392Z", WEISS, 6) + bei(-120, -500, form("M-84 0L-70 -62H70L84 0Z", WEISS, 5) + strich("M-34 -31H26M10 -47L28 -31L10 -15", 6)), motor = kiste(430, -214, 128, 86, WEISS, 4) + strich("M430 -186H558M430 -158H558M456 -214V-236H500V-214", 4) + kiste(590, -206, 26, 40, WEISS, 5) + kiste(-616, -214, 18, 42, WEISS, 5);
  const wagen = innen + motor + sitz(-250) + sitz(140) + fig("p37-lehrer", L, -270, -112, G) + pedal + lenkrad + rumpf + kopf + greif + kante + dach + strich("M176 -486L392 -276", 9);
  const raeder = [-380, 400].map(x => rad(X + x, Y - 88, 88, wr, { speichen: 5, reifen: 24, nabe: 20 })).join("");
  // Sucherrahmen der KI: folgt dem Ball und hakt ihn ab
  const su = f >= 48 && f < br + 6 ? (() => { const g = 1 + 0.6 * (1 - ab(f, 48, 7)), r = 74 * g; return strich([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => linie([bx + p * r, by + q * (r - 26)], [bx + p * r, by + q * r], [bx + p * (r - 26), by + q * r])).join(""), 7) + (f >= 56 ? bei(bx - 92, by - 92, kiste(-30, -30, 60, 60, WEISS, 5) + haken(-1, 1, 0.5, anteil(f, 56, 7), INK, 9)) : ""); })() : "";
  const ruf = f >= 70 && f < br + 14 ? bei(X - 270, 250, form("M-13 -76H13L8 6H-8Z", INK, 3) + kiste(-9, 22, 18, 18, INK, 3), 0, 0.6 + 0.4 * ab(f, 70, 5)) : "";
  const quietsch = f > br && f < br + 24 ? strich([-380, 400].map(x => [0, 1, 2].map(i => linie([X + x - 96 - i * 26 - (f % 3) * 7, Y - 14 - i * 20], [X + x - 150 - i * 34 - (f % 3) * 7, Y - 18 - i * 24])).join("")).join(""), 6) : "";
  const spur = f > br ? strich([-380, 400].map(x => linie([X + x - (s - v * br), Y + 7], [X + x, Y + 7])).join(""), 9) : "";
  return huegel(s * 0.12, 660, 200) + reihe(s * 0.4, 470, 300, (i, q) => i % 3 ? baum(q, 662, 220 + 50 * zufall(i), i) : haus37(q, 662, 210, 170, i)) + strich("M-20 662H1940", 3) + reihe(s, 330, 200, (i, q) => busch(q, 760, i, 1.3)) + boden(Y + 2, 5) + reihe(s, 260, 260, (i, q) => strich(linie([q, 926], [q + 130, 926]), 8)) + boden(1000)
    + spur + bei(X, Y, wagen, nick) + raeder + quietsch + (f >= 58 ? fig("p37-kind", kh, kx, kY, 1.02, true) : "") + ball + su + ruf;
});

/* ---- 357 Parkuhr am Projekt ----------------------------------------------
   Links ein halbes Haus mit gestricheltem Plan, rechts die Parkuhr. Zwischen Klingeln und Klingeln bleibt Zeit für
   höchstens einen Stein. Als die Taschen leer sind, schnappt die Kralle zu. */
const p37parkuhr = motiv(222, f => {
  const Y = 850, G = 1.12, L = 690, R = 1330, k = "p37-bau";
  // Wege: [Bild von, Bild bis, x von, x bis]
  const wege = [[24, 44, L, R], [54, 74, R, L], [92, 110, L, R], [118, 135, R, L], [139, 154, L, R]];
  let x = L, links = true, lf = null;
  if (f >= 24) links = false;
  for (const [a, b, p, q] of wege) if (f >= a) { x = mische(p, q, ab(f, a, b - a, t => t < 0.12 ? fall(t / 0.12) * 0.06 : t > 0.88 ? 0.94 + 0.06 * aus((t - 0.88) / 0.12) : 0.06 + (t - 0.12) / 0.76 * 0.88)); links = q < p; if (f < b) lf = lauf(k, a < 118 ? "rennt" : "muede", Math.abs(x - p), 300 * G); }
  const klingelt = [16, 84, 134], muenz = [47, 112];
  const h = lf || (f < 24 ? haltung(k, [[0, "baut", 0, 2], [14, "baut", 4], [17, "horcht", 0, 1.5]], f) : f < 54 ? haltung(k, [[0, "wirft", 0, 1.5]], f - 44) : f < 92 ? haltung(k, [[0, "baut", 0, 2], [11, "horcht", 0, 1.5]], f - 74) : f < 118 ? haltung(k, [[0, "wirft", 0, 1.5]], f - 110) : f < 139 ? ["baut", 0] : haltung(k, [[0, "sucht", 0, 2], [14, "leer", 0, 2], [34, "traegt", 0, 3]], f - 154));
  // Zeit auf der Uhr: Anteil des Zifferblatts
  const zeit = f < 16 ? 0.24 * (1 - f / 16) : f < 48 ? 0 : f < 84 ? 0.62 * ab(f, 48, 5) * (1 - anteil(f, 54, 30)) : f < 113 ? 0 : f < 134 ? 0.4 * ab(f, 113, 4) * (1 - anteil(f, 118, 16)) : 0;
  const alarm = klingelt.reduce((s, a, i) => { const e = [47, 112, 172][i]; return f >= a && f < e ? 1 : s; }, 0), zitter = alarm ? Math.sin(f * 2.6) * 2.2 : 0;
  const w = -Math.PI / 2 + PI2 * zeit, keil = zeit > 0.002 ? form(`M0 0V-96A96 96 0 ${zeit > 0.5 ? 1 : 0} 1 ${r1(Math.cos(w) * 96)} ${r1(Math.sin(w) * 96)}Z`, GRUEN, 4) : "";
  const uhr = kiste(-17, -360, 34, 360, WEISS, 5) + kiste(-62, -16, 124, 16, WEISS, 5) + bei(0, -360, form("M-132 0V-190C-132 -300 132 -300 132 -190V0Z", WEISS, 6) + bei(0, -172, `<rect x="-104" y="-104" width="208" height="208" fill="${PAPIER}" stroke="${INK}" stroke-width="5"/>` + keil + strich([...Array(12)].map((_, i) => { const a = i * PI2 / 12; return linie([Math.cos(a) * 84, Math.sin(a) * 84], [Math.cos(a) * 97, Math.sin(a) * 97]); }).join(""), 4) + strich(linie([0, 0], [Math.cos(w) * 80, Math.sin(w) * 80]), 8) + kreis(0, 0, 9, INK, 2)) + kiste(-96, -52, 58, 32, WEISS, 4) + strich("M-88 -36H-46", 7) + kiste(20, -56, 78, 40, RA, 4), zitter)
    + (alarm ? strich([-1, 1].map(s => [0, 1].map(j => { const r = 24 + j * 26 + (f % 4) * 3; return `M${s * (138 + r)} ${-560 - r * 0.7}Q${s * (152 + r * 1.35)} -530 ${s * (138 + r)} ${-500 + r * 0.7}`; }).join("")).join(""), 6) : "");
  // Münze: aus der Hand in den Schlitz
  const slot = [1660 - 90, Y - 396], muenze = muenz.map(a => { const t = anteil(f, a - 3, 6); if (f < a - 3 || f > a + 3) return ""; const p = hand(k, h, 1, x, Y, G); return kreis(mische(p[0] + 20, slot[0], t), mische(p[1], slot[1], t) - 50 * Math.sin(Math.PI * t), 17, WEISS, 5); }).join("");
  // Haus: Plan gestrichelt, Steine von unten
  const S = 104, HX = 130, stein = (i, dx = 0, dy = 0) => { const r = Math.floor(i / 4), c = i % 4; return kiste(HX + c * S + dx, Y - (r + 1) * 84 + dy, S, 84, i % 3 === 1 ? RA : WEISS, 5); };
  const plan = strich(`M${HX} ${Y}V${Y - 336}L${HX + 208} ${Y - 500}L${HX + 416} ${Y - 336}V${Y}M${HX - 34} ${Y - 310}L${HX + 208} ${Y - 500}L${HX + 450} ${Y - 310}M${HX + 156} ${Y - 252}h104v-84h-104z`, 4, INK, ' stroke-dasharray="16 14"');
  let steine = ""; for (let i = 0; i < 5; i++) steine += stein(i);
  const setz = (a, i) => { if (f < a) return ""; const u = ab(f, a, 7, fall); return stein(i, (1 - u) * 60, -(1 - u) * 90); };
  steine += setz(6, 5) + setz(76, 6);
  // Stein in der Hand: beim Zurücklaufen vom Stapel gegriffen, am Ende bleibt er übrig
  const inHand = (f < 6) || (f >= 60 && f < 76) || f >= 124, hp = [0, 1].map(j => hand(k, h, j, x, Y, G, links)), hx = f >= 188 ? hp[0] : [(hp[0][0] + hp[1][0]) / 2, (hp[0][1] + hp[1][1]) / 2];
  const block = inHand && !(f >= 6 && f < 60) ? (f < 154 ? kiste(hx[0] - 46, hx[1] - 38, 92, 74, WEISS, 5) : bei(1058, Y - 148 + (1 - ab(f, 154, 7, fall)) * -150, kiste(0, 0, 92, 74, WEISS, 5))) : "";
  // Kralle: zwei Backen schlagen zu, das Schloss fällt ein
  const kr = ab(f, 172, 9, fall), auf = f >= 172 ? (1 - kr) * 1 : 1, beb = nach(f, 181, 6, 1.4) * 7;
  const backe = s => bei(HX + 208 + s * (232 + auf * 60), Y - 150 - auf * 420, form(`M${s * 34} 150V-96H${-s * 60}V-46H${-s * 14}V100H${-s * 60}V150Z`, WEISS, 6) + [-66, -8, 56, 120].map(q => kreis(s * 10, q, 7, INK, 2)).join(""), s * auf * 28);
  const kralle = f >= 172 ? backe(-1) + backe(1) + bei(HX + 208, Y - 230 - auf * 520, strich("M-206 0H206", 26) + strich("M-206 0H206", 15, WEISS) + form("M-52 6H52V96H-52Z", WEISS, 6) + strich("M-30 6V-26A30 30 0 0 1 30 -26V6", 11) + kreis(0, 44, 10, INK, 2) + strich("M0 48V70", 8)) + staub(HX - 40, Y, f, 181, 14, 1.3) + staub(HX + 456, Y, f, 181, 14, 1.3) : "";
  const tropf = f >= 100 && f < 172 && lf ? strich([0, 1, 2].map(i => { const t = (f * 0.09 + i / 3) % 1; return linie([x + (links ? 1 : -1) * (50 + t * 70), Y - 440 * G + i * 24 + t * 30], [x + (links ? 1 : -1) * (68 + t * 74), Y - 440 * G + i * 24 + t * 30 + 6]); }).join(""), 5) : "";
  let st = ""; for (const [a, b, p, q] of wege) for (let i = 0; i < 3; i++) st += staub(mische(p, q, i * 0.3 + 0.04), Y, f, a + 1 + i * (b - a) * 0.3, 10, 0.6);
  return huegel(500, 690, 170) + [[60, 6], [900, 3], [1120, 7], [1830, 2]].map(([a, i]) => baum(a, 692, 190 + 40 * zufall(i), i)).join("") + strich("M-20 692H1940", 3) + [[640, 1], [1040, 2], [1480, 3], [1850, 4]].map(([a, i]) => busch(a, 766, i, 1.2)).join("") + boden(Y + 2, 5) + [[1010, 0], [1106, 0], [1058, 1], [1202, 0]].slice(0, f < 60 ? 4 : f < 124 ? 3 : 2).map(([a, r]) => kiste(a, Y - 74 - r * 74, 92, 74, WEISS, 5)).join("") + plan + bei(0, beb, steine + kralle) + bei(1660, Y, uhr) + st + fig(k, h, x, Y, G, links) + block + muenze + tropf;
});

/* ---- 409 Ampel im Nichts -------------------------------------------------
   Keine Straße, kein Auto. Die Figur wartet trotzdem auf Grün, geht zwei Schritte und erstarrt, als es umspringt. */
const p37ampel = motiv(118, f => {
  const G = 1.5, Y = 900, gruen = f >= 66 && f < 90, X0 = 560;
  const weg = 250 * (f < 70 ? 0 : anteil(f, 70, 21)), x = X0 + weg;
  const h = f < 70 ? haltung("p37-wartet", [[0, "steht"], [13, "links", 0, 1.5], [24, "steht"], [28, "rechts"], [38, "uhr", 0, 1.6], [55, "steht"], [58, "tippt"], [61, "steht"], [63, "tippt"], [66, "steht"]], f) : f < 91 ? lauf("p37-wartet", "geht", weg, 330) : ["starr", 0];
  const mann = (geht, an) => { const c = an ? (geht ? GRUEN : WEISS) : "none", w = an ? 0 : 3, r = `stroke="${an ? "none" : WEISS}" stroke-width="${w}"`;
    return `<circle cx="0" cy="-58" r="17" fill="${c}" ${r}/>` + (geht ? `<path d="M-14 -36H12L38 -6L28 4L10 -14V8L34 56H16L-4 20L-22 56H-40L-14 6V-14L-30 6L-40 -2Z" fill="${c}" ${r}/>` : `<path d="M-26 -36H26V14H16V58H-16V14H-26Z" fill="${c}" ${r}/>`); };
  const feld = (y, geht, an) => kiste(-92, y, 184, 190, INK, 5) + bei(0, y + 98, mann(geht, an), 0, 1.05);
  const licht = kiste(-122, -640, 244, 440, WEISS, 6) + feld(-616, false, !gruen) + feld(-412, true, gruen) + [-616, -412].map(y => form(`M-104 ${y + 2}L-128 ${y - 26}H128L104 ${y + 2}Z`, RA, 4)).join("");
  const mast = kiste(-13, -204, 26, 204, WEISS, 5) + kiste(-46, -14, 92, 14, WEISS, 5) + kiste(-30, -132, 60, 72, RA, 4) + kreis(0, -96, 13, WEISS, 4);
  const klick = [66, 90].map(a => { const u = (f - a) / 7; return u < 0 || u >= 1 ? "" : strich([[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]].map(([p, q]) => linie([1330 + p * (150 + 30 * u), 480 + q * 130], [1330 + p * (180 + 40 * u), 480 + q * 145])).join(""), 7); }).join("");
  // ein Strauchballen rollt durch die Ebene
  const bx = -160 + f * 25, bu = (bx % 330) / 330, by = 796 - huepf2(klemme(bu), 90), ball = bei(bx, by, strich([0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * 0.9; return `M${r1(Math.cos(a) * 52)} ${r1(Math.sin(a) * 52)}Q${r1(Math.cos(a + 2) * 34)} ${r1(Math.sin(a + 2) * 34)} ${r1(Math.cos(a + 2.7) * 52)} ${r1(Math.sin(a + 2.7) * 52)}`; }).join("") + "M52 0A52 52 0 1 1 51 -8", 3.4), bx * 1.1);
  const risse = strich("M80 780l90 26l40 60M250 806l70 -10M1500 770l-60 40l30 54M1440 810l-90 6M900 958l80 22l120 -14M980 980l20 44M300 1000l120 -20M1650 940l110 34l60 -10M640 770l70 14M1130 788l80 -10", 3);
  return strich("M-20 700H1940", 4) + strich("M120 700l60 -70h210l50 70M1480 700l40 -46h150l34 46", 3) + strich("M470 700v-34M462 676l8 10l8 -12M1080 700v-26M1800 700v-40M1790 676l10 10l10 -12", 3) + risse + [[210, 890, 3], [1730, 850, 5], [1180, 1010, 9]].map(([a, b, c]) => busch(a, b, c, 1.4)).join("") + ball + bei(1330, Y, mast + licht) + klick + fig("p37-wartet", h, x, Y, G);
});

/* ---- 438 Stützräder in der Luft ------------------------------------------
   Das Rad fährt längst von allein, die Stützräder drehen sich frei in der Luft. Eine zweite Person läuft mit,
   schraubt sie ab, und es geschieht nichts: Die Fahrt geht einfach weiter. */
const p37stuetz = motiv(234, f => {
  const G = 1.32, Y = 850, v = 15, los = 116, ende = 206;
  const s = v * f - (f > ende ? v * (f - ende) * anteil(f, ende, 28) * 0.5 : 0);           // rollt am Schluss aus
  const x = 1010 + 210 * ab(f, 140, 70), wr = s / (80 * G);
  const wipp = 1.5 * Math.sin(f * 0.5) * (f < ende ? 1 : 0);
  // Helfer: holt auf, schraubt, bleibt stehen
  const hx = f < 42 ? mische(190, 606, ab(f, 14, 28, aus)) : f < los ? 606 : 606 - Math.min(170, Math.max(0, (s - v * los) - 0) * 0.5);
  const hwelt = s + hx, hh = f < 42 ? lauf("p37-helfer", "rennt", hwelt, 230) : f < los ? lauf("p37-helfer", "schraubt", hwelt, 230) : f < los + 6 ? ["richtet", klemme(Math.floor((f - los) * 0.8), 0, 4)] : f < los + 36 ? (hx > 437 ? lauf("p37-helfer", "rennt", hwelt, 200) : ["steht", 0]) : haltung("p37-helfer", [[0, "jubelt", 0, 3]], f - los - 36);
  // Rad des Radfahrers in Bildpunkten der Figur
  const bn = ((Math.floor(s / 21) % 16) + 16) % 16, blick = f > 150 || (f > 40 && f < 60) ? "froh" : "tritt";
  const kur = bn * PI2 / 16, k = [Math.cos(kur) * 19, Math.sin(kur) * 19];
  const locker = f < 70 ? 0 : anteil(f, 70, los - 70), ab_ = f >= los;
  // das kleine Rad: hängt am Ausleger, dreht frei, schwingt beim Lösen, fällt und rollt zurück
  const nr = 34, frei = f * 0.42;
  const klein = (nx, ny, w) => rad(nx, ny, nr, w, { speichen: 5, nabe: 11, farbe: GRUEN });
  const luft = [0, 1, 2].map(i => { const a = frei + i * PI2 / 3; return `M${r1(-146 + Math.cos(a) * 46)} ${r1(-74 + Math.sin(a) * 46)}A46 46 0 0 1 ${r1(-146 + Math.cos(a + 0.7) * 46)} ${r1(-74 + Math.sin(a + 0.7) * 46)}`; }).join("");
  const wackel = locker * 9 * Math.sin(f * 0.9);
  const arm = bei(-52, -80, strich(linie([0, 0], [-94, 6]), 10) + bei(52, 80, klein(-146, -74, frei)) , wackel) + strich(luft, 3);
  let gefallen = "";
  if (ab_) { const t = f - los, X0 = 1010 - 146 * G, Y0 = Y - 74 * G, R = nr * G, G0 = Y - R; let h, q = t; const f1 = 8; h = q < f1 ? (G0 - Y0) * (1 - fall(q / f1)) : q < f1 + 14 ? huepf2((q - f1) / 14, 74) : q < f1 + 24 ? huepf2((q - f1 - 14) / 10, 26) : 0;
    const ziel = 540, px = mische(X0, ziel, ab(f, los, 44, aus)), dr = frei + (px - X0) / R; gefallen = f < los + 58 ? bei(px, G0 - h, rad(0, 0, R, dr, { speichen: 5, nabe: 11 * G, farbe: GRUEN })) : ""; }
  // Helfer hält es am Ende hoch
  const hoch = f >= los + 58 ? (() => { const p = hand("p37-helfer", hh, 1, hx, Y, G); const u = ab(f, los + 58, 12); return bei(mische(540, p[0] + 30, u), mische(Y - nr * G, p[1] - 12, u), rad(0, 0, nr * G, 1, { speichen: 5, nabe: 11 * G, farbe: GRUEN })); })() : "";
  const lenker = strich(linie([176, -80], [156, -196]) + linie([156, -192], [130, -208]), 10) + strich(linie([128, -208], [152, -199]), 16);
  const fahrrad = rad(-52, -80, 80, wr, { speichen: 11, nabe: 9 }) + rad(196, -80, 80, wr, { speichen: 11, nabe: 9 }) + strich(linie([-52, -80], [44, -60], [28, -132], [-52, -80]) + linie([44, -60], [160, -166], [28, -132]) + linie([160, -166], [196, -80]), 9) + kreis(44, -60, 24, WEISS, 4) + strich(linie([44 - k[0], -60 - k[1]], [44 + k[0], -60 + k[1]]), 8);
  const sattel = form("M-2 -140h74l-12 14h-50z", INK, 4);
  const schluessel = f < los + 4 && f > 6 ? (() => { const p = hand("p37-helfer", hh, 1, hx, Y, G); return bei(p[0] + 8, p[1], strich("M-6 6L58 -30", 13) + strich("M58 -30L50 -52M58 -30L82 -26", 12), f < 42 ? -30 : 18 * Math.sin(f * 1.05)); })() : "";
  const funke = f >= los && f < los + 8 ? strich([0, 1, 2, 3, 4].map(i => { const a = 2.4 + i * 0.75, r = 30 + (f - los) * 8; return linie([1010 - 146 * G + Math.cos(a) * r, Y - 80 * G + Math.sin(a) * r], [1010 - 146 * G + Math.cos(a) * (r + 26), Y - 80 * G + Math.sin(a) * (r + 26)]); }).join(""), 6) : "";
  return huegel(s * 0.12, 690, 210) + reihe(s * 0.4, 520, 300, (i, q) => i % 3 ? baum(q, 692, 230 + 60 * zufall(i), i) : haus37(q, 692, 210, 170, i)) + strich(linie([-20, 692], [W + 20, 692]), 3) + reihe(s, 300, 100, (i, q) => busch(q, 764, i, 1.2)) + boden(Y + 2, 5) + reihe(s, 230, 230, (i, q) => strich(linie([q, 916], [q + 115, 916]), 8)) + boden(985)
    + gefallen + bei(x, Y, fahrrad + sattel + (ab_ ? strich(linie([-52, -80], [-64, -79]), 10) : arm) + fig("p37-rad", [blick, bn], 0, 0) + lenker, wipp * 0.4, G) + fig("p37-helfer", hh, hx, Y, G) + schluessel + hoch + funke;
});
const huepf2 = (u, h) => 4 * h * u * (1 - u);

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
  const eiRad = (x, y, w) => bei(x, y, form("M" + ecken([...Array(40)].map((_, i) => { const a = i * PI2 / 40; return [Math.cos(a) * ei(a), Math.sin(a) * ei(a)]; })).replace(/ /g, "L") + "Z", WEISS, 14) + strich([0, 1, 2, 3, 4].map(i => { const a = i * PI2 / 5; return linie([0, 0], [Math.cos(a) * (ei(a) - 16), Math.sin(a) * (ei(a) - 16)]); }).join(""), 4) + kreis(0, 0, 18, WEISS, 4), w * 180 / Math.PI);
  const bolzen = (n, w) => [...Array(n)].map((_, i) => { const a = w + i * PI2 / 5; return kreis(Math.cos(a) * 34, Math.sin(a) * 34, 6, INK, 1); }).join("");
  const neuRad = (x, y, w, n = 5) => rad(x, y, R, w, { speichen: 5, reifen: 22, nabe: 22, farbe: GRUEN }) + bei(x, y, bolzen(n, w + 0.6));
  // Personen
  const H = haltung("p37-schraub", [[0, "haelt"], [26, "dreht", 0, 1.6, 1], [los - 6, "zieht", 0, 1.6], [los + 16, "langt", 0, 2], [neuAb + 22, "langt", 5, -2.5], [dran, "zieht", 4, -2], [dran + 8, "dreht", 0, 1.6, 1], [dran + 32, "steht", 0, 2.5]], f);
  const B = haltung("p37-beifahr", [[0, "sitzt"], [los + 10, "reicht", 0, 2.5], [neuAb + 26, "reicht", 5, -2.5], [dran + 24, "froh"]], f), D = haltung("p37-fahrer2", [[0, "lenkt"], [40, "blinzelt"], [43, "lenkt"], [118, "blinzelt"], [121, "lenkt"], [170, "winkt", 0, 2.5]], f);
  const px = -326, py = -34, bx = -92, byy = -128;
  // Weg des neuen Rads: aus dem Wagen in die Hand, dann auf die Achse
  const hb = hand("p37-beifahr", B, 0, bx, byy, G * 0.86), hs = hand("p37-schraub", H, 1, px, py, G * 0.86);
  const u1 = ab(f, neuAb - 8, 18), u2 = ab(f, neuAb + 14, dran - neuAb - 14), nx = mische(mische(-70, -196, u1), nabe[0] , u2), ny = mische(mische(-225, -306, u1), -R, u2);
  // altes Rad: löst sich, hüpft davon
  const t = f - los, alt = t >= 0 && t < 50 ? eiRad(X + (nabe[0] - 12 * Math.min(t, 8) / 2 - (t > 6 ? fall(Math.min((t - 6) / 26, 1.7)) * 760 : 0)) * K, Y - (eiHoehe(w0 * 0.4) + (t > 8 ? 70 * Math.abs(Math.sin((t - 8) * 0.24)) : 0)) * K, w0 - t * 0.12).replace(/scale.*?\)/, "") : "";
  const funken = f > los + 7 && f < dran + 4 ? strich([...Array(9)].map((_, i) => { const p = (f * 0.23 + zufall(i)) % 1, a = 0.12 + 0.75 * zufall(i + 20 + Math.floor(f * 0.23 + zufall(i))), l = 60 + 230 * p; return linie([X + (nabe[0] - 10) * K - Math.cos(a) * l, Y - 6 - Math.sin(a) * l * (1 - 0.6 * p)], [X + (nabe[0] - 10) * K - Math.cos(a) * (l + 34), Y - 6 - Math.sin(a) * (l + 34) * (1 - 0.6 * p)]); }).join(""), 6) : "";
  const kasten37 = form("M-370 -128V-262H-10V-250H196V-300H250V-262H470Q560 -256 572 -206V-128H452A112 112 0 0 0 228 -128H-118A112 112 0 0 0 -342 -128Z", WEISS, 6) + strich("M212 -300L262 -404", 9) + strich("M-10 -250V-140M196 -250V-140M40 -224H76", 4) + strich("M478 -236V-150M506 -230V-150M534 -220V-150", 4) + kiste(560, -222, 28, 44, WEISS, 5) + strich("M572 -132H604V-108", 9);
  const tritt = strich(`M-372 -170V-34`, 9) + kiste(-404, -36, 150, 15, WEISS, 5);
  const sitze = form("M-150 -262L-170 -360Q-160 -372 -146 -364L-116 -262Z", RA, 4) + form("M34 -262L14 -360Q24 -372 38 -364L68 -262Z", RA, 4);
  const achsstumpf = f >= los && f < dran + 6 ? kreis(-230, -R, 24, RA, 5) + kreis(-230, -R, 8, INK, 1) : "";
  const inWagen = f >= neuAb - 8 && f < dran ? 1 : 0;
  const schl = (f >= 26 && f < los - 6) || (f >= dran + 8 && f < dran + 32) ? bei(hs[0] + 4, hs[1], strich("M0 0L34 -26", 11) + strich("M34 -26L28 -44M34 -26L54 -24", 10), 20 * Math.sin(f * 0.9)) : "";
  const mutter = [36, 48, 60, 72].map((a, i) => { const q = f - a; return q < 0 || q > 24 ? "" : bei(X + nabe[0] * K - q * (12 + 3 * i), Y - R * K - 14 * q + 0.85 * q * q, vieleck([0, 1, 2, 3, 4, 5].map(j => [Math.cos(j * 1.047) * 13, Math.sin(j * 1.047) * 13]), WEISS, 5) + kreis(0, 0, 4, INK, 1), q * 25); }).join("");
  const ruhig = f > dran + 12 ? 1.5 * Math.sin(f * 0.5) * (1 - anteil(f, 200, 20)) : 0;
  const wagen = sitze + ueber(-245, fig("p37-beifahr", B, bx, byy, G * 0.86) + fig("p37-fahrer2", D, 96, byy, G * 0.86)) + ueber(-200, inWagen && u1 < 0.55 ? neuRad(nx, ny, 0.3) : "") + kasten37 + rad(340, -R, R, s / (R * K), { speichen: 5, reifen: 22, nabe: 22 }) + achsstumpf;
  const vorn = (f < los ? eiRad(-230, -R, w0) + bei(-230, -R, bolzen(4 - [36, 48, 60, 72].filter(a => f >= a).length, w0)) : f >= dran ? neuRad(-230, -R, 0.3 + (s - v * dran) / (R * K), klemme(Math.floor((f - dran - 6) / 5), 0, 5)) : "") + tritt + (inWagen && u1 >= 0.55 ? neuRad(nx, ny, 0.3) : "") + fig("p37-schraub", H, px, py, G * 0.86) + schl;
  const wind = f < 205 ? strich([0, 1, 2, 3].map(i => { const q = 2000 - ((f * 46 + i * 610) % 2500); return linie([q, 300 + i * 74], [q + 130, 300 + i * 74]); }).join(""), 4) : "";
  return huegel(s * 0.12, 640, 200) + reihe(s * 0.4, 520, 300, (i, q) => i % 4 ? baum(q, 642, 220 + 60 * zufall(i), i) : haus37(q, 642, 200, 160, i)) + strich("M-20 642H1940", 3) + reihe(s, 420, 200, (i, q) => kiste(q, 700, 18, 90, WEISS, 4) + strich(linie([q, 730], [q + 18, 730]), 8)) + boden(Y + 2, 5) + reihe(s, 300, 300, (i, q) => strich(linie([q, 926], [q + 150, 926]), 8)) + boden(1000)
    + wind + alt + bei(X, Y + ruhig, bei(340, -R, bei(-340, R, wagen + vorn), winkel), 0, K) + funken + mutter;
});

/* ---- 441 Zwei Uhren am Bahnsteig -----------------------------------------
   Links fährt der Anschluss ab, während rechts der andere Zug einrollt: Die Uhren gehen verschieden. Eine Person stellt
   beide gleich. Beim nächsten Mal stehen beide Züge da, und der Umstieg gelingt in Ruhe. */
const p37bahnsteig = motiv(250, f => {
  const Y = 850, G = 1.02, O = 760;
  // Züge: x der Wagenkante zur Mitte hin
  const A = f < 16 ? 870 : f < 120 ? 870 - fall((f - 16) / 34) * 1000 : 870 - 1100 * (1 - ab(f, 140, 34, aus)), B = f < 100 ? 1050 + 1050 * (1 - ab(f, 6, 34, aus)) : f < 140 ? 1050 + fall((f - 100) / 26) * 1000 : 1050 + 1100 * (1 - ab(f, 140, 34, aus));
  const tuer = (x, u) => kiste(x, 392, 170, 340, INK, 5) + kiste(x + 5, 397, 160, 332, PAPIER, 1) + strich(`M${x + 20} 440H${x + 150}M${x + 20} 440V397M${x + 150} 440V397`, 4);
  const blaetter = (x, u) => { const b = 85 * (1 - u); return b < 2 ? "" : [0, 1].map(i => kiste(i ? x + 170 - b : x, 392, b, 340, WEISS, 5) + (b > 40 ? kiste((i ? x + 170 - b : x) + 14, 420, b - 28, 130, PAPIER, 4) : "")).join(""); };
  const zug37 = (x, r) => { const k = d => x + r * d, re = (d, y, b, h, fi, w) => kiste(r > 0 ? k(d) : k(d) - b, y, b, h, fi, w); let t = form(`M${k(0)} 742V${r > 0 ? 470 : 470}Q${k(6)} 336 ${k(96)} 322H${k(1300)}V742Z`, WEISS, 6) + form(`M${k(16)} 470Q${k(22)} 372 ${k(84)} 360V470Z`, PAPIER, 5) + re(0, 612, 1300, 46, RA, 4) + re(8, 548, 34, 26, WEISS, 5) + strich(`M${k(4)} 700H${k(1300)}`, 4);
    for (const d of [330, 510, 690, 1080]) t += re(d, 400, 140, 130, PAPIER, 5) + strich(`M${k(d + 26)} 500L${k(d + 72)} 430`, 3);
    return t + strich(`M${k(120)} 322V306H${k(520)}V322M${k(260)} 306L${k(320)} 268L${k(380)} 306M${k(296)} 268H${k(344)}`, 5); };
  const uA = f < 6 ? 1 : f < 140 ? 1 - ab(f, 6, 8) : ab(f, 176, 8), uB = f < 90 ? ab(f, 41, 7) : f < 140 ? 1 - ab(f, 90, 8) : ab(f, 176, 8);
  const tA = A - 330 + 8, tB = B + 142;
  // Uhren: eckig; die rechte geht nach und wird gestellt
  const min = f / 9, li = -90 + (57 + min * 0.7) * 6 + 90, dr = mische(-150, 0, ab(f, 120, 20)), gleich = f >= 140;
  const uhr = (x, w, gr, st = 0) => strich(`M${x} 44V${92}`, 10) + bei(x, 168, kiste(-86, -86, 172, 172, WEISS, 6) + strich([...Array(12)].map((_, i) => { const a = i * PI2 / 12, r = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return linie([Math.cos(a) * 60 * r, Math.sin(a) * 60 * r], [Math.cos(a) * 72 * r, Math.sin(a) * 72 * r]); }).join(""), 5) + bei(0, 0, strich("M0 10V-44", gr ? 20 : 13, INK) + (gr ? strich("M0 6V-40", 11, GRUEN) : ""), w / 12 + 270 + 60) + bei(0, 0, strich("M0 14V-64", gr ? 18 : 11, INK) + (gr ? strich("M0 10V-60", 10, GRUEN) : ""), w) + kreis(0, 0, 8, INK, 2), st);
  const puls = gleich && f < 152 ? [480, 1440].map(x => { const u = (f - 140) / 12; return strich([[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0]].map(([p, q]) => linie([x + p * (104 + 20 * u), 168 + q * (70 + 24 * u)], [x + p * (126 + 34 * u), 168 + q * (84 + 34 * u)])).join(""), 7); }).join("") : "";
  // Gast mit Koffer: rennt vom rechten Zug zum linken, zu spät; steigt beim zweiten Mal ein
  const g = "p37-gast", x1 = f < 50 ? 1277 : f < 82 ? mische(1277, 800, ab(f, 50, 28, t => t)) : f < 196 ? 800 : mische(800, tA + 92, ab(f, 196, 16)), gl = f < 212;
  const gh = f < 50 ? ["steht", 0] : f < 78 ? lauf(g, "rennt", 1277 - x1, 300) : f < 196 ? (f < 160 ? haltung(g, [[0, "ruft", 0, 1.6], [16, "sinkt", 0, 2.4]], f - 78) : ["steht", 0]) : f < 212 ? lauf(g, "geht", 800 - x1, 215) : ["froh", 0], gy = f < 50 ? 722 : f < 196 ? mische(722, Y, ab(f, 50, 8)) : mische(Y, 722, ab(f, 200, 12));
  const spiegel = f < 212 && !(f >= 94 && f < 160);
  const koffer = (k, h, x, y, l, gg) => { const p = hand(k, h, 0, x, y, gg, l); return bei(p[0], p[1] + 4, strich("M-18 14V0H18V14", 7) + kiste(-48, 14, 96, 72, RA, 5) + strich("M-24 14V86M24 14V86", 4)); };
  const gast = fig(g, gh, x1, gy, G, spiegel), gk = koffer(g, gh, x1, gy, spiegel, G);
  const imB = f >= 41 && f < 50 || f < 41, zeigG = f >= 40;
  // zweite Person beim zweiten Mal
  const x2 = f < 188 ? tB + 85 : mische(1277, 880, ab(f, 188, 40)), h2 = f < 188 ? ["froh", 0] : f < 230 ? lauf("p37-gast2", "geht", 1277 - x2, 215) : ["froh", 0], y2 = mische(722, Y, ab(f, 188, 10));
  const zwei = f >= 176 ? fig("p37-gast2", h2, x2, y2, G, true) : "";
  // Person mit der Stange: schaut nach links, die Hand hält die Stange, die Spitze führt den Zeiger der rechten Uhr
  const xb = f < 94 ? 1690 : mische(1690, 1545, ab(f, 94, 16)), heb = ab(f, 110, 9) * (1 - ab(f, 142, 12));
  const hb = f < 84 ? ["steht", 0] : f < 94 ? ["schaut", 0] : f < 110 ? lauf("p37-bahn", "geht", 1690 - xb, 215) : f < 156 ? (heb > 0.02 ? ["stellt", klemme(Math.round(heb * 8) - 1, 0, 7)] : ["steht", 0]) : haltung("p37-bahn", [[0, "steht"], [42, "froh", 0, 2]], f - 156);
  const hp = hand("p37-bahn", hb, 1, xb, Y, G, true), faust = [hp[0] + -14, hp[1] + -2], lang = 560, zeiger = dreh([0, -58], li + dr);
  const ruhe = [faust[0], Y - lang - (f >= 94 && f < 110 ? 12 : 0)], spitze = [mische(ruhe[0], 1440 + zeiger[0], heb), mische(ruhe[1], 168 + zeiger[1], heb)];
  const sl = Math.hypot(faust[0] - spitze[0], faust[1] - spitze[1]), fuss = [0, 1].map(i => spitze[i] + (faust[i] - spitze[i]) / sl * lang);
  const stange = strich(linie(fuss, spitze), 9) + bei(spitze[0], spitze[1], strich("M-14 10L0 -6L14 10", 7), Math.atan2(spitze[1] - fuss[1], spitze[0] - fuss[0]) * 180 / Math.PI + 90);
  const dampf = f >= 16 && f < 44 ? strich([0, 1, 2].map(i => linie([A + 60 + i * 20, 460 + i * 90], [A + 190 + i * 40, 460 + i * 90])).join(""), 6) : f >= 6 && f < 34 ? "" : "";
  const dach = kiste(-20, 18, W + 40, 28, WEISS, 5) + strich("M-20 32H1940", 3) + [40, 960, 1880].map(x => kiste(x - 14, 46, 28, 700, WEISS, 5) + strich(`M${x} 160L${x - 90} 46M${x} 160L${x + 90} 46`, 6)).join("");
  return huegel(300, 640, 190) + [[180, 1], [560, 2], [960, 3], [1330, 5], [1720, 6]].map(([x, i]) => i % 2 ? baum(x, 642, 230, i) : haus37(x, 642, 200, 160, i)).join("") + strich("M-20 642H1940M-20 716H1940M-20 742H1940", 4) + strich([...Array(33)].map((_, i) => linie([i * 60, 716], [i * 60 - 8, 742])).join(""), 5)
    + zug37(A, -1) + zug37(B, 1) + tuer(tA) + tuer(tB) + (f < 50 && f > 38 ? fig(g, ["steht", 0], tB + 85, 722, G * 0.86, true) + koffer(g, ["steht", 0], tB + 85, 722, true, G * 0.86) : "") + (f >= 172 && f < 188 ? fig("p37-gast2", ["froh", 0], tB + 85, 722, G * 0.86, true) : "") + blaetter(tA, uA) + blaetter(tB, uB)
    + dach + uhr(480, li, gleich) + uhr(1440, li + dr, f >= 140, f >= 120 && f < 140 ? 1.4 * Math.sin(f * 1.4) : 0) + puls + dampf
    + form(`M-20 ${O}H1940V${O + 170}H-20Z`, PAPIER, 5) + strich(`M-20 ${O + 28}H1940`, 9) + strich([...Array(9)].map((_, i) => linie([i * 240, O + 40], [i * 240 - 40, O + 170])).join(""), 2.6) + form(`M-20 ${O + 170}H1940V${O + 200}H-20Z`, RA, 4)
    + stange + fig("p37-bahn", hb, xb, Y, G, true) + (f >= 188 ? fig("p37-gast2", h2, x2, y2, mische(G * 0.86, G, ab(f, 188, 10)), true) : "") + (f >= 50 ? (f >= 212 ? fig(g, ["froh", 0], x1, 722, G * 0.86, false) + koffer(g, ["froh", 0], x1, 722, false, G * 0.86) : bei(0, 0, fig(g, gh, x1, gy, f < 60 ? mische(G * 0.86, G, ab(f, 50, 8)) : mische(G, G * 0.86, ab(f, 200, 12)), spiegel) + koffer(g, gh, x1, gy, spiegel, f < 60 ? mische(G * 0.86, G, ab(f, 50, 8)) : mische(G, G * 0.86, ab(f, 200, 12))))) : "");
});

/* ---- 460 Straße aus der Tube ----------------------------------------------
   Über einer Schlucht drückt sich die Figur die Straße vor die Füße, genau so weit, wie sie gekommen ist. Kurz vor
   drüben ist die Tube leer. Von der anderen Seite kommt jemand mit der zweiten Tube und schließt die Lücke. */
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
    return form("M" + d(u) + "L" + d([...uu].reverse()) + "Z", RA, 5) + form("M" + d(o) + (nase ? `Q${r1(b + nase * 34)} ${r1(yf(b) - 18)} ${r1(b + nase * 30)} ${r1(yf(b))}T${r1(b)} ${r1(yf(b) + 22)}` : "") + "L" + d(u) + "Z", WEISS, 5) + strich(m, 7); };
  const b1 = f < 14 ? "" : band(KL - 6, spitze, yS, zu ? 0 : 1), y2 = x => Y;
  const b2 = f < 146 ? "" : (() => { const e = Math.max(sp2, spitze); const o = band(e, KR + 6, x => zu ? Y + (yS(spitze) - Y) * klemme((KR - x) / (KR - spitze)) : Y, 0); return o; })();
  const schluss = f >= 180 ? (() => { const u = ab(f, 180, 8), y = yS(spitze); return form(`M${spitze - 26 * u} ${r1(y - 24 - 5 * u)}h${52 * u}V${r1(y + 22)}h${-52 * u}Z`, GRUEN, 5) + form(`M${spitze - 26 * u} ${r1(y + 22)}h${52 * u}v34h${-52 * u}Z`, GRUEN, 5) + staub(spitze, y - 20, f, 182, 12, 1.6); })() : "";
  // Tube: Düse vorn, hinten rollt sie sich auf, je leerer
  const tube = (q, zit) => { const l = 390 - 250 * q, d = 98 - 46 * q, dell = 10 * Math.sin(f * 0.9) * zit; return form(`M-64 -26L-84 ${-d}Q${-84 - l * 0.4} ${-d - 6 + dell} ${-84 - l} -14V14Q${-84 - l * 0.4} ${d + 6 - dell} -84 ${d}L-64 26Z`, WEISS, 6) + strich(`M${-100} ${-d + 8}V${d - 8}`, 5) + (q < 0.75 ? form(`M-128 ${-d * 0.52}H${-128 - l * 0.38}V${d * 0.52}H-128Z`, RA, 4) + strich(linie([-128 - l * 0.35, 0], [-140, 0]), 6, INK, ' stroke-dasharray="20 14"') : "")
      + form("M-66 -32H-34L0 -18V18L-34 32H-66Z", WEISS, 6) + strich("M-54 -32V32M-42 -32V32", 4) + bei(-84 - l, 0, kreis(0, 0, 12 + 34 * q, WEISS, 6) + strich(`M${-6 - 14 * q} 0A${6 + 14 * q} ${6 + 14 * q} 0 1 1 0 ${6 + 14 * q}`, 5)); };
  const h1 = f < 14 ? ["presst", Math.floor(f / 6) % 2] : f < 98 ? (gehtA ? lauf(k1, "geht", x1 - 300, 230) : ["presst", klemme(Math.floor((f - stoss.filter(([a]) => f >= a).pop()[0]) * 1.2), 0, 5)]) : f < 126 ? haltung(k1, [[0, "presst", 2], [5, "presst", 5], [9, "presst", 1], [13, "presst", 5], [18, "leer", 0, 2]], f - 98) : f < 186 ? ["leer", 4] : haltung(k1, [[0, "froh", 0, 2]], f - 188);
  const w1 = wS(x1), y1 = yS(x1) + 6, t1 = [128, -196], q1 = dreh(t1, w1 + (leer ? 0 : 0));
  const h2 = f < 112 ? ["steht", 0] : f < 140 ? lauf(k2, "geht", 2100 - x2, 230) : f < 150 ? ["presst", klemme(f - 142, 0, 5)] : f < 180 ? lauf(k2, "geht", 1640 - x2, 230) : f < 192 ? ["presst", 2] : haltung(k2, [[0, "froh", 0, 2]], f - 192);
  // Strang aus der Düse
  const strang = (dx, dy, zx, zy, w) => strich(`M${r1(dx)} ${r1(dy)}Q${r1(mische(dx, zx, 0.8))} ${r1(dy + 10)} ${r1(zx)} ${r1(zy)}`, w + 9) + strich(`M${r1(dx)} ${r1(dy)}Q${r1(mische(dx, zx, 0.8))} ${r1(dy + 10)} ${r1(zx)} ${r1(zy)}`, w, WEISS);
  const druck = f >= 14 && f < 98, wegT = ab(f, 126, 20, fall);
  const n1 = [x1 + q1[0] + 16, y1 + q1[1] + 14], duese = 22;
  const tu1 = f < 118 ? bei(n1[0], n1[1], tube(p, druck ? 1 : 0), w1 + duese) : (() => { const t = f - 118, xx = n1[0] - 30 + t * 5.5, yy = n1[1] + 0.9 * t * t - 6 * t; return yy > 1500 ? "" : bei(xx, yy, tube(1, 0), w1 + duese + t * 9); })();
  const tropfen = leer && f < 118 ? [102, 109].map(a => { const t = f - a; return t < 0 || t > 14 ? "" : bei(n1[0] + 8, n1[1] + 10 + 0.8 * t * t, form("M0 -12Q12 4 0 12Q-12 4 0 -12Z", WEISS, 4)); }).join("") : "";
  const n2 = [x2 - 144, Y + 6 - 182], tu2 = f < 192 ? (f >= 146 && f < 184 ? strang(n2[0] + 6, n2[1] + 4, sp2 + 14, Y - 10, 24) : "") + bei(n2[0], n2[1], `<g transform="scale(-1 1)">${tube(p2, f >= 144 && f < 182 ? 1 : 0)}</g>`, -duese) : bei(1520, Y - 2 - 66, `<g transform="scale(-1 1)">${tube(0.55, 0)}</g>`, 0);
  const wand = (x, r) => form(`M${x} ${Y - 24}V${Y + 30}L${x + r * 26} ${Y + 90}L${x + r * 6} ${Y + 170}L${x + r * 40} ${Y + 250}L${x + r * 22} 1110H${r > 0 ? -20 : 1940}V${Y - 24}Z`, PAPIER, 5) + strich(`M${x - r * 70} ${Y + 80}l${-r * 60} 30M${x - r * 40} ${Y + 170}l${-r * 90} 24M${x - r * 150} ${Y + 250}l${-r * 90} -18M${x - r * 230} ${Y + 110}l${-r * 60} 12`, 4);
  const wolken = [[620, 150, 1], [1230, 210, 0.8], [1700, 120, 1.1]].map(([x, y, g]) => bei(x + f * 0.35, y, form("M-90 0H90V-28H52V-54H-6V-34H-54V-20H-90Z", WEISS, 4), 0, g)).join("");
  const tiefe = strich("M690 960l60 34l80 -22l70 40l90 -30l110 26l90 -36l80 24", 4) + strich("M640 1010H760M1180 1030H1320M900 1050H1010", 3);
  return wolken + form("M-20 560L160 470L330 540L520 430L760 560L980 470L1190 580L1420 460L1610 540L1780 450L1940 520V600H-20Z", PAPIER, 3) + tiefe + wand(KL, 1) + wand(KR, -1) + baum(110, Y - 26, 250, 3) + haus37(1690, Y - 24, 190, 160, 1)
    + band(-40, KL, () => Y, 0) + band(KR, 1960, () => Y, 0) + b1 + b2 + schluss
    + (druck ? strang(n1[0] - 4, n1[1] + 4, spitze - 14, yS(spitze) - 14, 26 - 6 * p) : "") + tu1 + tropfen + fig(k1, h1, x1, y1, G, false, w1) + (f >= 112 ? tu2 + fig(k2, h2, x2, Y + 6, G, true) : "");
});

Object.assign(EFFEKTE, { p37zug, p37probe, p37tandem, p37schule, p37parkuhr, p37ampel, p37stuetz, p37reifen, p37bahnsteig, p37tube });
}
