/* Spezialeffekte, Paket 6: Kräfte, Kabel, Figuren. Aufbau: pipeline/LIESMICH.md */
"use strict";
{
/* ---- Figurenbilder ------------------------------------------------------
   SPUR[kürzel][name][i] liegt gepackt vor (figuren.py), hier wieder als SVG, Fußpunkt bei (0, 0). */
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
const SCHRITT = 0.864;                                          // Weg eines Doppelschritts am Boden
const gangbild = weit => ((weit / SCHRITT) % 1 + 1) % 1 * 12;
/* Ablauf einer Figur: Liste [ab, name, erstes Bild, Bilder je Schritt (negativ: rückwärts)] */
function haltung(plan, f) { let p = plan[0]; for (const q of plan) if (f >= q[0]) p = q; return [p[1], (p[2] || 0) + (p[3] ? (f - p[0]) / p[3] : 0)]; }

/* ---- Kleine Helfer ------------------------------------------------------ */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const strich = (d, w = 3.8, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${mehr}/>`;
const rechteck = (x, y, b, h, fill = WEISS, w = 6) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const flaeche = (p, fill = WEISS, w = 3.8) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const linie = (...p) => "M" + ecken(p).replace(/ /g, "L");
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const sanft = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const huepf = (f, ab, n, h) => { const u = anteil(f, ab, n); return 4 * h * u * (1 - u); };
const wackel = (f, ab, n, w = 1) => f < ab || f > ab + n ? 0 : w * Math.sin((f - ab) * 1.9) * (1 - (f - ab) / n);
const blatt0 = (id, innen) => `<defs>${RASTER(id)}<pattern id="${id}l" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#fff"/><circle cx="4.5" cy="4.5" r=".9"/></pattern></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const teil = (name, id) => TEILE[name].replaceAll("server-raster", id);
/* Blase mit Zeichen, Spitze bei (0, 0) */
const blase = (x, y, a, b, innen = "") => `<path d="M0,0L${r1(x - a * 0.6)},${r1(y + b * 0.8)}A${a},${b} 0 1 1 ${r1(x - a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${innen}`;
/* Striche mit dehnbarer Breite: --k an der Gruppe hält sie bei einer Kamerafahrt gleich stark */
const dehnbar = svg => svg.replace(/stroke-width="([\d.]+)"/g, (_, w) => `style="stroke-width:calc(${w}px*var(--k,1))"`);

/* ---- Körper im Raum ------------------------------------------------------
   Quader, frei um die Hochachse gedreht. m Mitte am Boden [r, l], z Unterkante, a Tiefe, b Breite, h Höhe,
   w Drehung in rad: 0 blickt nach rechts vorn, π/2 nach links vorn, π nach hinten.
   male.vorn(q) zeichnet auf die Fläche, q(u, v) mit u 0…1 von links nach rechts, v 0…1 von unten nach oben. */
function quader(s, { m, z = 0, a, b, h, w = 0, raster, oben = WEISS, seiten = {}, male = {}, strich: d = 3.8 }) {
  const c = Math.cos(w), n = Math.sin(w), ort = (x, y, zz) => ipw(m[0] + x * c - y * n, m[1] + x * n + y * c, zz, s);
  let g = "";
  ["vorn", "links", "hinten", "rechts"].map((name, i) => {      // Normalen im Abstand von 90 Grad
    const e = [[1, 0], [0, 1], [-1, 0], [0, -1]][i], nr = e[0] * c - e[1] * n, nl = e[0] * n + e[1] * c;
    return { name, e, nr, nl };
  }).filter(q => q.nr + q.nl > 0.001).sort((x, y) => x.nr + x.nl - y.nr - y.nl).forEach(({ name, e, nr, nl }) => {
    const tief = e[0] ? a / 2 : b / 2, breit = e[0] ? b : a, re = [e[1], -e[0]];
    const q = (u, v) => ort(e[0] * tief + re[0] * (u - 0.5) * breit, e[1] * tief + re[1] * (u - 0.5) * breit, z + v * h);
    g += flaeche([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], seiten[name] || (nl > nr + 0.001 ? raster : WEISS), d);
    if (male[name]) g += male[name](q);
  });
  const o = (u, v) => ort((0.5 - v) * a, (0.5 - u) * b, z + h);  // Deckfläche, von vorn gesehen: u nach rechts, v nach hinten
  const vor = (u, v) => ort((0.5 - v) * a, (0.5 - u) * b, z + h);
  g += flaeche([o(0, 0), o(1, 0), o(1, 1), o(0, 1)], oben, d);
  if (male.oben) g += male.oben(vor);
  return g;
}
const feld = (q, u0, v0, u1, v1, fill = WEISS, w = 3) => flaeche([q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)], fill, w);
const zeile = (q, ...p) => linie(...p.map(x => q(...x)));

/* ---- Ein Raum mit zwei Rückwänden: r von r0 bis r1, l von l0 bis l1, Höhe h ---- */
function zimmer(s, id, { r0 = 0, l0 = 0, r1: R, l1: L, h, links = "", rechts = "", boden = "", brett = 1 }) {
  const p = (r, l, z) => ipw(r, l, z, s), d = 0.22;
  let g = kasten(r0 - d, l0 - d, -12, R - r0 + d, L - l0 + d, 12, s, `url(#${id})`, PAPIER);
  if (brett) {
    let t = "";
    for (let i = 1, l = l0 + 0.8; l < L - 0.05; l += 0.8, i++) { t += linie(p(r0, l, 0), p(R, l, 0)); for (let r = r0 + (i % 2 ? 1.3 : 2.4); r < R - 0.1; r += 2.6) t += linie(p(r, l - 0.8, 0), p(r, l, 0)); }
    g += strich(t, 1.6);
  }
  g += flaeche([p(r0, l0, 0), p(r0, L, 0), p(r0, L, h), p(r0, l0, h)], PAPIER) + flaeche([p(r0, l0, 0), p(R, l0, 0), p(R, l0, h), p(r0, l0, h)], `url(#${id}l)`);
  g += flaeche([p(r0 - d, L, -12), p(r0, L, -12), p(r0, L, h), p(r0 - d, L, h)], `url(#${id})`) + flaeche([p(R, l0, -12), p(R, l0 - d, -12), p(R, l0 - d, h), p(R, l0, h)]);
  g += flaeche([p(r0 - d, L, h), p(r0, L, h), p(r0, l0, h), p(R, l0, h), p(R, l0 - d, h), p(r0 - d, l0 - d, h)]);
  return g + links + rechts + boden;
}
/* Fenster auf einer Wand: p(u, z) gibt den Bildpunkt */
const fenster = (p, u, z, b, h, fill = PAPIER) => flaeche([p(u, z), p(u + b, z), p(u + b, z + h), p(u, z + h)], WEISS) + flaeche([p(u + b * 0.08, z + h * 0.06), p(u + b * 0.92, z + h * 0.06), p(u + b * 0.92, z + h * 0.94), p(u + b * 0.08, z + h * 0.94)], fill, 2.6) + strich(linie(p(u + b / 2, z + h * 0.06), p(u + b / 2, z + h * 0.94)) + linie(p(u + b * 0.08, z + h / 2), p(u + b * 0.92, z + h / 2)), 2.6);
/* Bildfläche als Matrix: u nach (ax, ay), v nach (bx, by), Ursprung o */
const matrix = (o, a, b) => `matrix(${[...a, ...b, ...o].map(x => +x.toFixed(4)).join(" ")})`;
/* Große Hand, greift von oben mit Daumen und Fingern um einen Punkt (0, 0); zu 0…1 */
function greifhand(zu, g = 1) {
  const o = 40 * (1 - zu), p = (x, y) => [x * g, y * g];
  const arm = [p(20, -235), p(70, -1500)], teller = [p(-36, -205), p(50, -200), p(46, -252), p(-8, -252)];
  const fl = (rand, farbe) => zug(arm, 118 * g + rand, farbe) + `<polygon points="${ecken(teller)}" fill="${farbe}" stroke="${farbe}" stroke-width="${70 * g + rand}" stroke-linejoin="round"/>`;
  const fi = i => finger3([p(-32 - i * 6, -196 - i * 8), p(-88 - o * 0.7 + i * 24, -118 - i * 14), p(-30 - o + i * 20, -8 - i * 12)], 44 * g);
  return { hinten: fi(2) + fi(1), vorn: fl(12, INK) + fi(0) + finger3([p(62, -190), p(92 + o * 0.7, -100), p(30 + o, -4)], 50 * g) + fl(0, WEISS) };
}

/* ---- Geräte aus Quadern, frei drehbar; Vorderseite mit Augen, wo sie sich benehmen wie Leute ---- */
const VORN = Math.PI / 4;                                       // Vorderseite zum Betrachter
/* Augen auf einer Fläche: zu 0…1, blick waagerecht -1…1, brauen: "aerger", "sorge" oder nichts */
function augen(q, u, v, g, { zu = 0, blick = 0, hoch = 0, brauen = "", ab = 0.17, mund = "" } = {}) {
  let t = "";
  for (const e of [-1, 1]) {
    const [x, y] = q(u + e * ab, v), h = Math.max(1 - zu, 0.08);
    t += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(g)}" ry="${r1(g * 1.15 * h)}" fill="${WEISS}" stroke="${INK}" stroke-width="3.4"/>`;
    if (zu < 0.7) t += `<ellipse cx="${r1(x + blick * g * 0.45)}" cy="${r1(y - hoch * g * 0.5)}" rx="${r1(g * 0.42)}" ry="${r1(g * 0.5 * h)}"/>`;
    if (brauen) { const s = brauen === "aerger" ? e : -e, [bx, by] = [x, y - g * 1.75]; t += strich(`M${r1(bx - g)},${r1(by + s * -g * 0.45 * 1)}L${r1(bx + g)},${r1(by + s * g * -0.45 * -1)}`.replace(/NaN/g, "0"), 5); }
  }
  if (mund) { const [x, y] = q(u, v); t += mund === "o" ? `<ellipse cx="${r1(x)}" cy="${r1(y + g * 2.3)}" rx="${r1(g * 0.5)}" ry="${r1(g * 0.7)}"/>` : strich(mund === "froh" ? `M${r1(x - g * 0.9)},${r1(y + g * 1.9)}Q${r1(x)},${r1(y + g * 3)} ${r1(x + g * 0.9)},${r1(y + g * 1.9)}` : `M${r1(x - g * 0.8)},${r1(y + g * 2.3)}H${r1(x + g * 0.8)}`, 4); }
  return t;
}
const drucker = (s, id, m, w, z = 0, vorn, e = {}) => quader(s, { m, w, z, a: 1.05, b: 1.35, h: 14, raster: `url(#${id})`, ...e, male: { vorn: q => feld(q, 0.1, 0.1, 0.9, 0.3, INK, 2) + (vorn ? vorn(q) : ""), hinten: q => feld(q, 0.12, 0.2, 0.4, 0.7, WEISS) + strich(zeile(q, [0.55, 0.3], [0.85, 0.3]) + zeile(q, [0.55, 0.5], [0.85, 0.5]) + zeile(q, [0.55, 0.7], [0.85, 0.7]), 3) } }) +
  quader(s, { m, w, z: z + 14, a: 0.8, b: 1.1, h: 4, raster: `url(#${id})`, male: { oben: q => strich(zeile(q, [0.12, 0.6], [0.88, 0.6]), 3) } });
function laptop(s, id, m, w, z = 0, bild) {
  const c = Math.cos(w), n = Math.sin(w), hin = x => [m[0] + x * c, m[1] + x * n], zu = c + n > 0;
  const boden = quader(s, { m, w, z, a: 0.95, b: 1.35, h: 2.4, raster: `url(#${id})`, male: { oben: q => feld(q, 0.12, 0.4, 0.88, 0.88, WEISS, 2.4) + feld(q, 0.38, 0.1, 0.62, 0.3, WEISS, 2.4) } });
  const deckel = quader(s, { m: hin(-0.46), w, z: z + 2.4, a: 0.07, b: 1.35, h: 24, raster: `url(#${id})`, male: { vorn: q => feld(q, 0.07, 0.1, 0.93, 0.92, PAPIER) + (bild ? bild(q) : ""), hinten: q => feld(q, 0.42, 0.42, 0.58, 0.62, WEISS) } });
  return zu ? deckel + boden : boden + deckel;
}
function telefon(s, id, m, w, z = 0, vorn) {
  return quader(s, { m, w, z, a: 0.95, b: 1.05, h: 11, raster: `url(#${id})`, male: { vorn, hinten: q => strich(zeile(q, [0.5, 0], [0.5, 0.45]), 5) + feld(q, 0.4, 0.4, 0.6, 0.75, WEISS), oben: q => { let t = ""; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) t += feld(q, 0.28 + i * 0.16, 0.08 + j * 0.14, 0.38 + i * 0.16, 0.17 + j * 0.14, WEISS, 2); return t; } } }) +
    [-1, 1].map(e => { const c = Math.cos(w), n = Math.sin(w), x = -0.24, y = e * 0.36; return quader(s, { m: [m[0] + x * c - y * n, m[1] + x * n + y * c], w, z: z + 11, a: 0.2, b: 0.16, h: 4, raster: `url(#${id})`, strich: 3 }); }).join("") +
    quader(s, { m: [m[0] - 0.24 * Math.cos(w), m[1] - 0.24 * Math.sin(w)], w, z: z + 15, a: 0.3, b: 1.25, h: 5, raster: `url(#${id})` });
}
/* Ein flaches Blatt auf der Höhe z, frei gedreht, mit Aufdruck: art 0 Zeilen, 1 Kasten, 2 Dreieck */
function flach(s, r, l, z, w, art, a = 0.8, b = 1.05, dick = 0, fill = WEISS) {
  const c = Math.cos(w), n = Math.sin(w), q = (x, y, zz = z) => ipw(r + x * c - y * n, l + x * n + y * c, zz, s);
  let g = flaeche([q(-a / 2, -b / 2), q(a / 2, -b / 2), q(a / 2, b / 2), q(-a / 2, b / 2)], fill, 3);
  if (dick) { const E = [[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]]; g = E.map((e, i) => { const k = E[(i + 1) % 4], nr = (k[1] - e[1]) * c + (k[0] - e[0]) * n, nl = (k[1] - e[1]) * n - (k[0] - e[0]) * c; return nr + nl > 0 ? flaeche([q(...e, z - dick), q(...k, z - dick), q(...k), q(...e)], WEISS, 3) : ""; }).join("") + g; }
  if (art === 0) g += strich(linie(q(-0.26 * a, 0.3 * b), q(-0.26 * a, -0.3 * b)) + linie(q(0, 0.3 * b), q(0, -0.3 * b)) + linie(q(0.26 * a, 0.3 * b), q(0.26 * a, 0)), 2.6);
  if (art === 1) g += flaeche([q(-0.22 * a, 0.22 * b), q(-0.22 * a, -0.22 * b), q(0.22 * a, -0.22 * b), q(0.22 * a, 0.22 * b)], "none", 3);
  if (art === 2) g += flaeche([q(-0.26 * a, 0), q(0.22 * a, -0.28 * b), q(0.22 * a, 0.28 * b)], INK, 3);
  return g;
}
/* Stift, Pinsel in der Hand: Spitze unten bei w = 0 */
const stift = (x, y, w, g = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${g})">${rechteck(-6, -44, 12, 56, WEISS, 3.6)}<path d="M-6,12L0,28L6,12Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/><path d="M-2,22L0,28L2,22Z"/></g>`;
const platte5 = (s, id, a, b, bretter = true) => kasten(0, 0, -12, a, b, 12, s, `url(#${id})`, PAPIER) + (bretter ? strich(Array.from({ length: Math.floor(b) }, (_, i) => linie(ipw(0, i + 0.9, 0, s), ipw(a, i + 0.9, 0, s))).join(""), 1.5) : "");

/* ---- 4 Kopieren und Einfügen ----------------------------------------------- */
const p6kopie = {
  n: 270,
  /* Haus auf einer Karte 210 × 190, Mitte (0, 0); k 0…14, je höher, desto weiter vom Vorbild */
  haus(k, f) {
    const w = 4.2, wand = (x, y, b, h) => rechteck(x, y, b, h, WEISS, w), dach = P => flaeche(P, "url(#p6k)", w), tuer = (x, y, b = 18, h = 32) => rechteck(x, y, b, h, INK, 2), fen = (x, y) => rechteck(x, y, 20, 18, PAPIER, 3.4) + strich(`M${x + 10},${y}v18`, 2.4);
    const kamin = (x, y) => rechteck(x, y, 13, 26, WEISS, w), zl = (a, b, c = 0) => strich(`M-80,${66 + c}H${-80 + a}M-80,${80 + c}H${-80 + b}`, 5);
    const norm = (tx = -32, fx = 12, sp = 0, kx = 22, mehr = "") => kamin(kx, -66) + wand(-50, -22, 100, 72) + dach([[-62, -22], [sp, -76], [62, -22]]) + tuer(tx, 18) + fen(fx, 0) + mehr;
    const B = [
      () => norm() + zl(110, 80), () => norm(-28) + zl(110, 80), () => norm(-20, 14, 6) + zl(104, 80), () => norm(-8, 24, 14, -34) + zl(90, 96), () => norm(26, -36, 26, -44) + zl(70, 110),
      () => `<g transform="rotate(-9)">${norm(10, -38, 38, -30)}</g>` + zl(120, 40), () => norm(-9, -40, 0, 22, fen(22, -14)) + zl(30, 130), () => kamin(-6, 24) + wand(-50, -40, 100, 60) + dach([[-62, 20], [0, 52], [62, 20]]) + tuer(-30, -40) + fen(12, -26) + zl(60, 100, 4),
      () => `<g transform="rotate(180 0 -10)">${norm(20, -34)}</g>` + zl(130, 20), () => wand(-22, -60, 44, 110) + dach([[-34, -60], [0, -86], [34, -60]]) + tuer(-9, 18) + fen(-10, -44) + fen(-10, -14) + zl(20, 20), () => wand(-80, 14, 160, 36) + dach([[-92, 14], [60, -30], [92, 14]]) + tuer(-70, 26, 14, 24) + tuer(-20, 26, 14, 24) + tuer(30, 26, 14, 24) + zl(150, 150),
      () => dach([[-62, 44], [0, -10], [62, 44]]) + wand(-34, -76, 68, 50) + tuer(-9, -58) + zl(50, 140), () => [-1, 1].map(e => `<g transform="translate(${e * 44} 6) scale(.62) rotate(${e * 14})">${norm(e * 10 - 9, -e * 24)}</g>`).join("") + zl(90, 90),
      () => { const s = Math.sin(f * 0.35); return strich(`M-22,42v${r1(18 + 7 * s)}h-14M22,42v${r1(18 - 7 * s)}h14`, 5) + `<g transform="translate(0 ${r1(-8 - 3 * Math.abs(s))})">${kamin(22, -66) + wand(-50, -22, 100, 72) + dach([[-62, -22], [0, -76], [62, -22]])}${augen((u, v) => [(u - 0.5) * 100, 50 - v * 72], 0.5, 0.62, 13, { ab: 0.2, mund: "froh", blick: -0.8, zu: f % 70 < 4 ? 0.95 : 0 })}</g>`; }
    ];
    return B[Math.min(k, 13)]();
  },
  baue(svg) {
    svg.innerHTML = blatt0("p6k", `<g></g>`); const w = svg.lastElementChild;
    w.innerHTML = rechteck(446, 84, 1400, 760, INK, 5).replace("<rect", '<rect transform="translate(14 14)"').replace(`fill="${INK}"`, 'fill="url(#p6k)"') + rechteck(446, 84, 1400, 760, WEISS, 6) + rechteck(446, 84, 1400, 50, PAPIER, 5) + [0, 1, 2].map(i => rechteck(466 + i * 34, 99, 20, 20, WEISS, 4)).join("");
    this.karten = neu(w, ""); this.haken = neu(w, ""); this.zeiger = neu(w, ""); neu(w, strich("M70,816H446", 5)); this.fig = neu(w, "");
    this.ort = k => [586 + (k % 5) * 280, 252 + Math.floor(k / 5) * 232]; const N = 14; this.ab = [0, 34]; let t = 62, d = 14; for (let k = 2; k < N; k++) { this.ab[k] = t; t += d; d = Math.max(d * 0.87, 4.5); }
  },
  zeige(f) {
    let g = ""; const A = this.ab;
    for (let k = A.length - 1; k >= 0; k--) {
      const n = k === 1 ? 20 : 12; if (f < A[k]) continue; const u = k ? weg(f, A[k], n) : 1, z = this.ort(k), v = k ? this.ort(k - 1) : z, x = mische(v[0], z[0], u), y = mische(v[1], z[1], u) - (k ? huepf(f, A[k], n, 30) : 0), dreh = k < 3 ? 0 : (zufall(k) - 0.5) * k * 1.3 * u, wack = k > 6 ? Math.sin(f * 0.18 + k) * (k - 6) * 0.3 : 0;
      g += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(dreh + wack)})">${rechteck(-108, -98, 216, 196, k ? WEISS : WEISS, k ? 4.4 : 6.5)}${this.haus(k, f)}</g>`;
    }
    setze(this.karten, g);
    const o = this.ort(0), z1 = this.ort(1), h = weg(f, 206, 9); setze(this.haken, h > 0 ? `<g transform="translate(${o[0] - 96} ${o[1] - 86}) scale(${r1(h * 100) / 100})">${rechteck(-30, -30, 60, 60, GRUEN, 5)}${haken(0, 2, 34, 8)}</g>` : "");
    // Mauszeiger mit Plus: einmal mit der Hand, dann geht es von allein weiter
    const an = weg(f, 4, 16), zi = weg(f, 34, 20), ab = weg(f, 70, 22), druck = f >= 24 && f < 56 ? 0.9 : 1, x = mische(mische(mische(1300, o[0] + 40, an), z1[0] + 40, zi), 1720, ab), y = mische(mische(mische(900, o[1] + 50, an), z1[1] + 50, zi), 930, ab);
    setze(this.zeiger, f < 92 ? `<g transform="translate(${r1(x)} ${r1(y)}) scale(${druck})"><path d="M0,0V74L18,58L31,88L46,81L33,52H57Z" fill="${WEISS}" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>${f >= 24 && f < 62 ? rechteck(54, 62, 38, 38, WEISS, 4.4) + strich("M73,70v22M62,81h22", 5) : ""}</g>` : "");
    const [n, i] = haltung([[0, "steht"], [58, "schaut"], [160, "ratlos", 0, 2], [206, "schaut"]], f); setze(this.fig, figur("p6-kopie", n, i)); schiebe(this.fig, 236, 800 - huepf(f, 118, 10, 20));
  }
};

/* ---- 5 Riesenschalter -------------------------------------------------------- */
const p6schalter = {
  n: 250,
  baue(svg) {
    const s = this.s = 3.1, p = (r, l, z = 0) => ipw(r, l, z, s); svg.innerHTML = blatt0("p6s", `<g transform="translate(830 390)"></g>`); const w = this.w = svg.lastElementChild;
    w.innerHTML = platte5(s, "p6s", 11, 6.6) + `<path d="${linie(p(3.2, 1.2), p(4.6, 0.9), p(6.6, 1.0), p(8.2, 1.6))}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
    this.lampe = neu(w, ""); this.kasten = neu(w, "");
    this.kasten.innerHTML = kasten(1.0, 1.0, 0, 3.2, 2.8, 74, s, "url(#p6s)") + strich(linie(p(1.0, 3.8, 10), p(4.2, 3.8, 10)) + linie(p(1.0, 3.8, 64), p(4.2, 3.8, 64)), 3) + [[1.35, 5], [3.85, 5], [1.35, 69], [3.85, 69]].map(q => { const o = p(q[0], 3.8, q[1]); return `<circle cx="${r1(o[0])}" cy="${r1(o[1])}" r="5" fill="${WEISS}" stroke="${INK}" stroke-width="2.6"/>`; }).join("");
    this.skala = neu(w, ""); this.hinten = neu(w, ""); this.hebel = neu(w, ""); this.fig = neu(w, ""); this.luft = neu(w, "");
  },
  zeige(f) {
    const s = this.s, p = (r, l, z = 0) => ipw(r, l, z, s), AB = 142, A0 = 42;
    // Der Hebel ruckt dreimal ein Stück, dann springt er um
    const ruck = weg(f, 44, 6) * 5 + weg(f, 76, 6) * 5 + weg(f, 106, 6) * 6, federn = (f > 42 && f < AB ? 1.6 * Math.sin((f - 42) * 0.36) : 0), fall = anteil(f, AB, 9) ** 2, prall = f > AB + 9 ? 7 * Math.exp(-(f - AB - 9) / 6) * Math.abs(Math.cos((f - AB - 9) * 0.6)) : 0;
    const wi = (A0 - (ruck + federn) * (1 - fall) - fall * (A0 + 40) + (1 - fall) * 0 + prall) * Math.PI / 180, L = 92, M = [2.6, 3.95, 40], tip = [M[0] + L * Math.cos(wi) / 25, M[2] + L * Math.sin(wi)];
    const q = (d, k) => p(M[0] + (d * Math.cos(wi) - k * Math.sin(wi)) / 25, M[1], M[2] + d * Math.sin(wi) + k * Math.cos(wi));
    const m0 = p(...M), t = q(L, 0);
    setze(this.skala, [40, 0, -40].map((a, i) => { const x = a * Math.PI / 180, e = d => p(M[0] + d * Math.cos(x) / 25, 3.8, M[2] + d * Math.sin(x)); return ""; }).join("") + flaeche([p(1.7, 3.8, 18), p(3.5, 3.8, 18), p(3.5, 3.8, 60), p(1.7, 3.8, 60)], PAPIER, 3.4));
    setze(this.hebel, flaeche([q(-14, -6), q(L - 6, -4), q(L - 6, 4), q(-14, 6)], WEISS, 4.6) + `<circle cx="${r1(m0[0])}" cy="${r1(m0[1])}" r="26" fill="url(#p6s)" stroke="${INK}" stroke-width="4.6"/><circle cx="${r1(m0[0])}" cy="${r1(m0[1])}" r="8"/>` + `<g class="griff"></g>`);
    const griff = this.hebel.lastElementChild;
    // Person: läuft Anlauf im Stand, springt, hängt, zappelt, landet mit dem Hebel
    const steh = p(5.6, 4.7), h = haende("p6-schalter", "haengt"), dy = (h[0][1] + h[1][1]) / 2, sw = f > 40 && f < AB ? Math.sin((f - 40) * 0.24) * 7 * (1 + 0.5 * weg(f, 100, 10)) : 0;
    let n = "steht", x = steh[0], y = steh[1], d = 0; const boden = p(tip[0], 4.4)[1];
    if (f >= 18 && f < 28) n = "hockt";
    if (f >= 28 && f < AB + 6) { n = "haengt"; const u = anteil(f, 28, 12); x = mische(steh[0], t[0], u); y = mische(steh[1], t[1] - dy, 1 - (1 - u) ** 2); d = sw; y = Math.min(y, boden + 10); }
    if (f >= AB + 6) { n = f < AB + 16 ? "hockt" : f < AB + 34 ? "steht" : "jubelt"; const u = weg(f, AB + 6, 10); x = mische(t[0], p(8.9, 5.3)[0], u); y = mische(boden, p(8.9, 5.3)[1], u) - huepf(f, AB + 6, 10, 40); if (n === "steht") n = "jubelt"; y -= huepf(f, 184, 14, 26) + huepf(f, 200, 14, 20); }
    const i = n === "jubelt" ? (f - AB - 16) / 2 : 0;
    const hw = (h[1][0] - h[0][0]) / 2 + 34;                       // Querstange so breit, dass beide Hände sie fassen
    griff.innerHTML = `<g transform="translate(${r1(t[0])} ${r1(t[1])}) rotate(${r1(d)})">${rechteck(-hw, -11, 2 * hw, 22, WEISS, 4.8)}${rechteck(-15, -17, 30, 34, "url(#p6s)", 4.4)}</g>`;
    setze(this.fig, figur("p6-schalter", n, i)); schiebe(this.fig, x, y, d ? ` rotate(${r1(d)} 0 ${r1(dy)})` : "");
    const st = f > AB + 8 && f < AB + 20 ? 9 * Math.sin((f - AB) * 2.2) * (1 - (f - AB - 8) / 12) : 0; this.w.setAttribute("transform", `translate(830 ${r1(390 + st)})`);
    let l = ""; if (f > AB + 7 && f < AB + 19) { const u = (f - AB - 7) / 12; for (let k = 0; k < 7; k++) { const a = -0.3 - k * 0.42, R = 50 + 55 * u, R2 = R + 34 * (1 - u); l += `M${r1(t[0] + R * Math.cos(a))},${r1(t[1] + R * Math.sin(a))}L${r1(t[0] + R2 * Math.cos(a))},${r1(t[1] + R2 * Math.sin(a))}`; } }
    if (f > 44 && f < AB && [44, 76, 106].some(a => f >= a && f < a + 9)) l += [0, 1, 2].map(k => { const a = 2.3 + k * 0.45; return `M${r1(m0[0] + 42 * Math.cos(a))},${r1(m0[1] - 42 * Math.sin(a))}L${r1(m0[0] + 62 * Math.cos(a))},${r1(m0[1] - 62 * Math.sin(a))}`; }).join("");
    setze(this.luft, l ? strich(l, 6) : "");
    // Lampe auf einem Mast
    const an = f >= AB + 12, o = p(8.6, 1.8, 92), z = weg(f, AB + 12, 8); let ra = ""; if (an) for (let k = 0; k < 10; k++) { const a = k * PI2 / 10 + 0.31, R = 84, R2 = 84 + 34 * z; ra += `M${r1(o[0] + R * Math.cos(a))},${r1(o[1] + R * Math.sin(a))}L${r1(o[0] + R2 * Math.cos(a))},${r1(o[1] + R2 * Math.sin(a))}`; }
    setze(this.lampe, kasten(8.0, 1.2, 0, 1.2, 1.2, 7, s, "url(#p6s)") + kasten(8.5, 1.7, 7, 0.2, 0.2, 60, s, "url(#p6s)") + kasten(8.2, 1.4, 67, 0.8, 0.8, 8, s, "url(#p6s)") + `<circle cx="${r1(o[0])}" cy="${r1(o[1])}" r="54" fill="${an ? GRUEN : WEISS}" stroke="${INK}" stroke-width="5"/>` + strich(`M${r1(o[0] - 20)},${r1(o[1] + 48)}V${r1(o[1])}l10,-12l10,14l10,-14l10,12V${r1(o[1] + 48)}`, 4) + (ra ? strich(ra, 6.5) : ""));
  }
};

/* ---- 6 Kabelsalat -------------------------------------------------------------- */
const p6kabel = {
  n: 270,
  baue(svg) {
    const s = this.s = 2.75, p = (r, l, z) => ipw(r, l, z, s); svg.innerHTML = blatt0("p6b", `<g transform="translate(700 340)"></g>`); const w = svg.lastElementChild;
    w.innerHTML = zimmer(s, "p6b", { r1: 13.6, l1: 6.4, h: 106, rechts: fenster((u, z) => p(u, 0, z), 2.2, 46, 1.8, 42) + fenster((u, z) => p(u, 0, z), 6.4, 46, 1.8, 42) });
    this.kab = neu(w, ""); this.fern = neu(w, ""); this.lampe = neu(w, `<g>${teil("p6-lampe", "p6b")}</g>`); this.krach = neu(w, ""); this.fig = neu(w, ""); this.vorn = neu(w, "");
  },
  zeige(f) {
    const s = this.s, p = (r, l, z = 0) => ipw(r, l, z, s), K = [6.7, 3.5], FALL = 158;
    // Zug in drei Schüben: Leine spannt sich, Knäuel zieht sich zu, Leine zur Lampe spannt sich
    const z1 = weg(f, 30, 14), z2 = weg(f, 62, 40), z3 = weg(f, 112, 40), R = 3.2 - 0.35 * z1 - 0.95 * z2 - 0.75 * z3, kr = K[0] - 0.5 * z2 - 0.9 * z3, kl = K[1];
    const fz = "p6-kabel"; let [n, i] = haltung([[0, "steht"], [10, "greift", 0, 2], [30, "zieht", 0, 2], [62, "geht"], [104, "zieht", 5], [112, "geht"], [152, "zieht", 5], [FALL + 6, "schreck", 0, 2], [206, "versteckt", 0, 2]], f); if (n === "geht") i = gangbild(R * 1.0);
    const fo = p(R, 4.2), h = haende(fz, n, i), hand = [fo[0] + h[1][0], fo[1] + h[1][1]], los = weg(f, FALL + 6, 10), hat = f > 18 && f < FALL + 6;
    // Knäuel: eine einzige Linie, die sich viele Male kreuzt
    const eng = 1 - 0.30 * z2 - 0.34 * z3, hoch = 1 + 0.5 * z2 + 1.0 * z3, zit = f > 30 && f < FALL ? Math.sin(f * 1.7) * 0.03 : 0, N = 150, P = [];
    for (let k = 0; k <= N; k++) { const t = k / N * PI2 * 1.0, a = 1.55 * eng, x = kr + zit + a * (0.72 * Math.sin(5 * t + 0.6) + 0.34 * Math.sin(8 * t + 2)), y = kl + a * 0.92 * (0.72 * Math.sin(4 * t + 1.1) + 0.34 * Math.cos(9 * t)), z = Math.max(1, (5 + 6 * Math.sin(7 * t + 1) + 4 * Math.sin(11 * t)) * hoch * 1.3 + 4 * z3); P.push(p(x, y, z)); }
    const huelle = d => strich(d, 11) + `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    const kurv = Q => { let d = `M${r1(Q[0][0])},${r1(Q[0][1])}`; for (let k = 1; k < Q.length - 1; k++) d += `Q${r1(Q[k][0])},${r1(Q[k][1])} ${r1((Q[k][0] + Q[k + 1][0]) / 2)},${r1((Q[k][1] + Q[k + 1][1]) / 2)}`; return d + `L${r1(Q[Q.length - 1][0])},${r1(Q[Q.length - 1][1])}`; };
    // In Stücken gezeichnet, damit die Kreuzungen über- und untereinander liegen
    let kn = ""; for (let k = 0; k < N; k += 6) kn += huelle(kurv(P.slice(Math.max(k - 1, 0), k + 8)));
    const lose = (A, B, straff, m, amp) => { const Q = []; for (let k = 0; k <= 12; k++) { const u = k / 12, sch = Math.sin(u * Math.PI) * (1 - straff); Q.push([mische(A[0], B[0], u) + Math.sin(u * 11 + m) * amp * sch, mische(A[1], B[1], u) + Math.cos(u * 9 + m) * amp * 0.5 * sch + (straff > 0 ? 0 : 0)]); } return huelle(kurv(Q)); };
    const kra = p(kr - 1.1 * eng, kl + 0.1, 8 * hoch), krb = p(kr + 1.1 * eng, kl - 0.1, 8 * hoch), lam = [12.2, 3.1], umf = f < FALL ? 0 : Math.min(anteil(f, FALL, 11) ** 2, 1), nach = f > FALL + 11 ? 7 * Math.exp(-(f - FALL - 11) / 7) * Math.abs(Math.sin((f - FALL - 11) * 0.45)) : 0, wank = f > 126 && f < FALL ? 5 * Math.sin((f - 126) * 0.34) * anteil(f, 126, 26) : 0;
    const boden = p(3.0, 4.9), ende = f <= 18 ? [boden[0] + 0, boden[1]] : hat ? [mische(boden[0], hand[0], weg(f, 18, 8)), mische(boden[1], hand[1], weg(f, 18, 8))] : [mische(hand[0], boden[0] - 60, los), mische(hand[1], boden[1] - 8, los * los)];
    const lp = p(...lam, 0), s1 = f < 18 ? 0 : f < FALL + 6 ? z1 : z1 * (1 - los), s3 = z3 * (1 - 0.8 * umf);
    const stecker = `<g transform="translate(${r1(ende[0])} ${r1(ende[1])}) rotate(${hat ? -10 : 12})">${rechteck(-30, -11, 30, 22, WEISS, 4)}${strich("M-30,-5h-13M-30,5h-13", 4)}</g>`;
    setze(this.kab, lose(krb, [lp[0] - 6, lp[1] - 4], s3, 1.2, 60) + kn + (hat ? "" : lose(ende, kra, s1, 0, 46) + stecker));
    setze(this.vorn, hat ? lose(ende, kra, s1, 0, 46) + stecker : "");
    schiebe(this.lampe, lp[0], lp[1], ` rotate(${r1(-66 * umf + nach - wank)})`);
    let k = ""; if (f >= FALL + 10 && f < FALL + 24) { const u = (f - FALL - 10) / 14, m = p(12.2 - 3.6, 3.1, 6); for (let j = 0; j < 9; j++) { const a = -j * 0.39, R1 = 64 + 70 * u, R2 = R1 + 46 * (1 - u); k += `M${r1(m[0] + R1 * Math.cos(a))},${r1(m[1] + R1 * 0.8 * Math.sin(a))}L${r1(m[0] + R2 * Math.cos(a))},${r1(m[1] + R2 * 0.8 * Math.sin(a))}`; } } setze(this.krach, k ? strich(k, 7) : "");
    setze(this.fig, figur(fz, n, i)); schiebe(this.fig, fo[0], fo[1] - huepf(f, FALL + 7, 10, 28));
  }
};

/* ---- 28 Roboter beim Amt ---------------------------------------------------------- */
/* Kastenroboter: Ort r, l, Höhe z des Rumpfs, Drehung w; geh = Schrittphase oder null, sitz 0…1 */
function roboter(s, id, { r, l, w, geh = null, sitz = 0, blick = 0, froh = 0, zu = 0, arm = 0, zettel = 0, kopf = 0 }) {
  const c = Math.cos(w), n = Math.sin(w), an = (x, y) => [r + x * c - y * n, l + x * n + y * c], T = [], R = `url(#${id})`, q = (tiefe, svg) => T.push([tiefe, svg]);
  const zb = 13 + 9 * sitz, wipp = geh === null ? 0 : 1.6 * Math.abs(Math.sin(geh)), tie = m => m[0] + m[1];
  for (const e of [-1, 1]) {
    const v = geh === null ? 0 : 0.26 * Math.sin(geh) * e, hub = geh === null ? 0 : Math.max(0, 5 * Math.cos(geh) * e), m = an(v + 0.62 * sitz, e * 0.3);
    q(tie(m) - (sitz ? -0.6 : 3), quader(s, { m, w, z: hub + (sitz ? 22 - 18 * sitz : 0), a: 0.42, b: 0.36, h: 14 + 5 * sitz, raster: R, strich: 3.6 }));
    const ma = an(0.1 + 0.42 * (e === 1 ? 0 : arm), e * 0.82), a = e === -1 ? arm : 0; q(tie(ma) + (n * e > 0 || c * e < 0 ? 0 : 0), quader(s, { m: ma, w, z: zb + (a ? 14 : 4) + wipp, a: 0.28 + 0.75 * a, b: 0.24, h: 20 - 13 * a, raster: R, strich: 3.6 }));
    if (e === -1 && zettel > 0) { const mz = an(0.95, e * 0.82), o = ipw(...mz, zb + 24, s); q(tie(mz) + 0.5, `<g transform="translate(${r1(o[0])} ${r1(o[1])}) scale(${r1(zettel * 100) / 100})">${rechteck(-17, -40, 34, 50, WEISS, 3.8)}${strich("M-9,-29v14M-3,-29v14M3,-29v14M9,-29v14M-9,-5H9", 3)}</g>`); }
  }
  q(tie([r, l]), quader(s, { m: [r, l], w, z: zb + wipp, a: 0.95, b: 1.3, h: 27, raster: R, male: { vorn: g => feld(g, 0.2, 0.3, 0.8, 0.75, PAPIER, 3) + [0.34, 0.5, 0.66].map((u, i) => { const o = g(u, 0.52); return `<circle cx="${r1(o[0])}" cy="${r1(o[1])}" r="5" fill="${i === 1 ? INK : WEISS}" stroke="${INK}" stroke-width="2.6"/>`; }).join("") } }) +
    quader(s, { m: [r, l], w: w + kopf, z: zb + 27 + wipp, a: 0.3, b: 0.4, h: 3, raster: R, strich: 3 }) + quader(s, { m: [r, l], w: w + kopf, z: zb + 30 + wipp, a: 1.0, b: 1.25, h: 23, raster: R, male: { vorn: g => augen(g, 0.5, 0.6, 14, { ab: 0.21, blick, zu, mund: froh ? "froh" : "strich" }), hinten: g => feld(g, 0.25, 0.25, 0.75, 0.75, WEISS, 3) + strich(zeile(g, [0.35, 0.4], [0.65, 0.4]) + zeile(g, [0.35, 0.6], [0.65, 0.6]), 3) } }));
  const o = ipw(r, l, zb + 53 + wipp, s); q(99, strich(`M${r1(o[0])},${r1(o[1])}v-26`, 4) + rechteck(o[0] - 7, o[1] - 38, 14, 14, WEISS, 3.6));
  return T.sort((x, y) => x[0] - y[0]).map(x => x[1]).join("");
}
const p6amt = {
  n: 270,
  baue(svg) {
    const s = this.s = 2.9, p = (r, l, z) => ipw(r, l, z, s); svg.innerHTML = blatt0("p6a", `<g transform="translate(780 370)"></g>`); const w = svg.lastElementChild, wl = (l, z) => p(0, l, z);
    w.innerHTML = zimmer(s, "p6a", { r1: 12.7, l1: 6.2, h: 110, links: flaeche([wl(3.1, 0), wl(5.1, 0), wl(5.1, 90), wl(3.1, 90)], "url(#p6a)", 7), rechts: flaeche([p(6.6, 0, 74), p(9.4, 0, 74), p(9.4, 0, 98), p(6.6, 0, 98)], WEISS) + strich(linie(p(7.0, 0, 86), p(9.0, 0, 86)) + linie(p(7.0, 0, 92), p(8.2, 0, 92)) + linie(p(7.0, 0, 80), p(8.6, 0, 80)), 4) });
    this.roboHinten = neu(w, "");
    this.auto = neu(w, kasten(3.0, 0.5, 0, 0.8, 0.8, 52, s, "url(#p6a)") + kasten(2.85, 0.35, 52, 1.1, 1.1, 14, s, "url(#p6a)") + flaeche([p(3.05, 1.45, 55), p(3.8, 1.45, 55), p(3.8, 1.45, 59), p(3.05, 1.45, 59)], INK, 2)); this.zettel = neu(w, "");
    neu(w, kasten(5.3, 0.35, 0, 6.9, 1.25, 21, s, "url(#p6a)") + kasten(5.3, 0.25, 21, 6.9, 0.2, 24, s, "url(#p6a)") + strich([7.3, 9.6].map(r => linie(p(r, 1.6, 0), p(r, 1.6, 21), p(r, 0.45, 21), p(r, 0.45, 45))).join(""), 3));
    this.a = neu(w, ""); this.rob = neu(w, ""); this.b = neu(w, "");
  },
  zeige(f) {
    const s = this.s, p = (r, l, z = 0) => ipw(r, l, z, s), Q = Math.PI / 2;
    const w1 = anteil(f, 8, 52), w2 = anteil(f, 104, 44), sitzt = weg(f, 158, 12), geht = (f >= 8 && f < 60) || (f >= 104 && f < 148);
    const r = 0.5 + 2.9 * w1 + 5.0 * w2, l = 4.1 - 1.3 * weg(f, 60, 14) + 1.3 * weg(f, 92, 14) - 2.9 * sitzt, dreh = -Q * weg(f, 58, 12) + Q * weg(f, 90, 12) + Q * weg(f, 146, 10), an = weg(f, 70, 8) * (1 - 0) , hat = f >= 88;
    const bl = f > 186 && f < 206 ? -0.9 : f >= 206 && f < 226 ? 0.9 : 0, sp = huepf(f, 158, 12, 26);
    const g = roboter(s, "p6a", { r, l, w: dreh, geh: geht ? f * 0.42 : null, sitz: sitzt, blick: bl, froh: f > 232 ? 1 : 0, zu: f % 66 < 4 ? 0.95 : 0, arm: f > 70 && f < 104 ? an : f > 172 ? weg(f, 172, 8) : f >= 104 ? 0.6 : 0, zettel: hat ? weg(f, 88, 6) : 0, kopf: bl * 0.35 });
    setze(this.rob, `<g transform="translate(0 ${r1(-sp)})">${g}</g>`);
    const z = weg(f, 78, 10), o = p(3.42, 1.45, 57); setze(this.zettel, z > 0 && !hat ? rechteck(o[0] - 15, o[1], 30, 40 * z, WEISS, 3.6) : "");
    // Zwei Wartende: schauen auf, sehen einander über den Roboter hinweg an, einer grüßt
    const [na, ia] = haltung([[0, "sitzt"], [176, "rechts", 0, 2]], f), [nb, ib] = haltung([[0, "sitzt"], [182, "links", 0, 2], [226, "winkt", 0, 2]], f);
    const ra = 6.3 - 0.0 * sitzt; setze(this.a, figur("p6-amt", na, ia)); schiebe(this.a, ...p(ra, 1.95, 0).map((v, j) => j ? v - huepf(f, 170, 8, 14) : v)); setze(this.b, figur("p6-amt", nb, ib)); schiebe(this.b, ...p(11.1, 1.95, 0).map((v, j) => j ? v - huepf(f, 170, 8, 14) : v));
  }
};

/* ---- 33 Marionettenfäden -------------------------------------------------------- */
const p6faden = {
  n: 260,
  baue(svg) {
    const s = this.s = 3.1, p = (r, l, z) => ipw(r, l, z, s); svg.innerHTML = blatt0("p6m", `<g transform="translate(760 420)"></g>`); const w = svg.lastElementChild;
    w.innerHTML = platte5(s, "p6m", 11.8, 6.0) + kasten(1.2, 0.9, 0, 6.6, 1.9, 24, s, "url(#p6m)") + strich([3.4, 5.6].map(r => linie(p(r, 2.8, 0), p(r, 2.8, 24))).join(""), 3);
    this.faden = neu(w, ""); this.ger = neu(w, ""); this.fig = neu(w, ""); this.vorn = neu(w, ""); this.kreuz = neu(w, "");
  },
  zeige(f) {
    const s = this.s, p = (r, l, z = 0) => ipw(r, l, z, s);
    // Führungskreuz: kommt herunter, kippt in die Richtung, in die es zieht
    const da = weg(f, 6, 26), kipp = 7 * Math.sin(Math.PI * anteil(f, 48, 28)) - 6 * Math.sin(Math.PI * anteil(f, 84, 24)) + 6 * Math.sin(Math.PI * anteil(f, 110, 24)) - 5 * weg(f, 150, 18) + 9 * Math.sin((f - 196) * 0.2) * anteil(f, 196, 10), M = [250, mische(-520, -302, da)], c = Math.cos(kipp * Math.PI / 180), n = Math.sin(kipp * Math.PI / 180);
    const an = (x, y) => [M[0] + x * c - y * n, M[1] + x * n + y * c], E = [an(-300, 46), an(-104, 16), an(96, -16), an(292, -46), an(-88, -62), an(88, 62)];
    // Tanz der Geräte: Hüpfer genau dann, wenn der Faden zieht
    const h1 = huepf(f, 50, 22, 74) + huepf(f, 196, 14, 40) + huepf(f, 222, 14, 40), h2 = huepf(f, 84, 24, 60) + huepf(f, 203, 14, 40) + huepf(f, 229, 14, 40), h3 = huepf(f, 110, 24, 82) + huepf(f, 210, 14, 40) + huepf(f, 236, 14, 40), sw = (a, d) => 8 * Math.sin(Math.PI * 2 * anteil(f, a, d));
    const G = [[2.3, 1.85], [4.5, 1.85], [6.7, 1.85]], o = G.map(g => p(...g, 24)), ansatz = [46, 40, 34].map((z, i) => { const q = p(...G[i], 24 + [21, 26.5, 20][i]); return [q[0] + (i === 1 ? 20 : 0), q[1] - [h1, h2, h3][i]]; });
    const zu = f % 90 < 4 ? 0.95 : 0;
    setze(this.ger, [quader(s, { m: G[0], w: Math.PI / 2, z: 24, a: 1.3, b: 1.6, h: 18, raster: "url(#p6m)", male: { vorn: q => feld(q, 0.12, 0.15, 0.88, 0.4, INK, 2) } }) + quader(s, { m: G[0], w: Math.PI / 2, z: 42, a: 0.9, b: 1.2, h: 3.4, raster: "url(#p6m)" }), laptop(s, "p6m", G[1], Math.PI / 2, 24, q => strich(zeile(q, [0.2, 0.7], [0.8, 0.7]) + zeile(q, [0.2, 0.5], [0.65, 0.5]) + zeile(q, [0.2, 0.3], [0.75, 0.3]), 3.4)), telefon(s, "p6m", G[2], Math.PI / 2, 24, q => feld(q, 0.2, 0.3, 0.8, 0.7, PAPIER, 3))].map((g, i) => `<g transform="translate(0 ${r1(-[h1, h2, h3][i])}) rotate(${r1([sw(50, 22), -sw(84, 24), sw(110, 24)][i])} ${r1(o[i][0])} ${r1(o[i][1])})">${g}</g>`).join(""));
    // Person: sieht zu, dann kommt ein Faden herunter und nimmt ihren Arm mit
    const fz = "p6-faden", [nm, i] = haltung([[0, "steht"], [54, "stutzt"], [88, "kratzt", 0, 2], [118, "stutzt"], [156, "arm", 0, 1.6], [186, "beide", 0, 1.4]], f);
    let j = i; if (nm === "beide" && f > 210) j = 13 - 3.5 * (1 - Math.cos((f - 210) * 0.36));
    const Fo = p(9.9, 3.9), hp = nm === "beide" ? huepf(f, 215, 14, 26) + huepf(f, 234, 14, 26) : 0, h = haende(fz, nm, j), hl = [Fo[0] + h[0][0], Fo[1] + h[0][1] - hp], hr = [Fo[0] + h[1][0], Fo[1] + h[1][1] - hp];
    setze(this.fig, figur(fz, nm, j)); schiebe(this.fig, Fo[0], Fo[1] - hp);
    // Fäden; die beiden zur Person fallen zuletzt herunter und ziehen an
    const fd = (A, B, u = 1) => { const q = [mische(A[0], B[0], u), mische(A[1], B[1], u)]; return linie(A, q); }, ring = q => `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="6" fill="${WEISS}" stroke="${INK}" stroke-width="3.4"/>`;
    const ab = weg(f, 20, 22); setze(this.faden, strich([0, 1, 2].map(k => fd(E[k], ansatz[k], ab)).join(""), 2.6));
    const u1 = weg(f, 132, 18), u2 = weg(f, 166, 18); setze(this.vorn, (ab >= 1 ? ansatz.map(ring).join("") : "") + (u1 > 0 ? strich(fd(E[3], hr, u1), 2.6) + ring([mische(E[3][0], hr[0], u1), mische(E[3][1], hr[1], u1)]) : "") + (u2 > 0 ? strich(fd(E[5], hl, u2), 2.6) + ring([mische(E[5][0], hl[0], u2), mische(E[5][1], hl[1], u2)]) : ""));
    // das Kreuz selbst, zwei Leisten
    const leiste = (a, b, d, t) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / L, y = (b[1] - a[1]) / L, e = 16, P = [[a[0] - x * e + y * d, a[1] - y * e - x * d], [b[0] + x * e + y * d, b[1] + y * e - x * d], [b[0] + x * e - y * d, b[1] + y * e + x * d], [a[0] - x * e - y * d, a[1] - y * e + x * d]]; return flaeche([P[3], P[2], [P[2][0], P[2][1] + t], [P[3][0], P[3][1] + t]], "url(#p6m)", 4.4) + flaeche(P, WEISS, 4.6); };
    setze(this.kreuz, leiste(E[4], E[5], 13, 12) + leiste(E[0], E[3], 15, 13) + strich(linie(M, [M[0], M[1] - 420]), 6) + `<circle cx="${r1(M[0])}" cy="${r1(M[1])}" r="9"/>`);
  }
};

/* ---- 34 Doppelgänger -------------------------------------------------------------- */
const p6doppel = {
  n: 270,
  baue(svg) {
    this.B = [1120, 150, 560, 640];                                // Bildschirm: x, y, Breite, Höhe
    const [x, y, b, h] = this.B, t = 46;
    svg.innerHTML = blatt0("p6d", `<clipPath id="p6d-schirm"><rect x="${x}" y="${y}" width="${b}" height="${h}"/></clipPath><clipPath id="p6d-raus"><path d="M0,0H${x + 1}V${y + h - 1}H${x + b}V1080H0Z"/></clipPath><g></g>`); const w = svg.lastElementChild;
    const punkt = Array.from({ length: 9 }, (_, i) => `M${x + 40},${y + 60 + i * 66}h${b - 80}`).join("");
    w.innerHTML = strich("M90,846H1830", 5) + flaeche([[x + b + 26, y - 26], [x + b + 26 + t, y - 26 - t * 0.5], [x + b + 26 + t, y + h + 56 - t * 0.5], [x + b + 26, y + h + 56]], "url(#p6d)", 5) + flaeche([[x - 26, y - 26], [x + b + 26, y - 26], [x + b + 26 + t, y - 26 - t * 0.5], [x - 26 + t, y - 26 - t * 0.5]], WEISS, 5) + rechteck(x - 26, y - 26, b + 52, h + 82, WEISS, 5.5) + rechteck(x, y, b, h, PAPIER, 5) + strich(punkt, 1.4) + rechteck(x + b / 2 - 16, y + h + 14, 32, 14, WEISS, 4);
    this.sch = neu(w, `<g clip-path="url(#p6d-schirm)"><g></g></g>`).firstElementChild.firstElementChild; this.ich = neu(w, ""); this.du = neu(w, "");
  },
  zeige(f) {
    const [X, Y, b, h] = this.B, boden = 838, raster = t => t.replace(/fill="#FFFFFF"/g, 'fill="url(#p6d)"'), innen = Y + h - 34;
    // Die Kopie: erst Spiegelbild im Schirm, dann ein Schritt über den Rand, dann draußen
    const raus = anteil(f, 78, 46), xd = mische(X + 270, 860, raus), yd = mische(innen, boden, weg(f, 84, 30)), geht = raus > 0 && raus < 1;
    let [n, i] = haltung([[0, "steht"], [32, "winkt", 0, 2], [56, "winkt", 5, -2], [68, "steht"], [78, "geht"], [124, "steht"], [152, "zeigt", 0, 2], [176, "zeigt", 5, -2], [196, "hueften", 0, 2], [226, "grinst", 0, 2]], f); if (n === "geht") i = (f - 78) * 0.62;
    const wink = f > 42 && f < 56 ? 7 * Math.sin((f - 42) * 0.7) : 0, d = raster(figur("p6-du", n, i));
    const g = `<g transform="translate(${r1(xd)} ${r1(yd - huepf(f, 86, 22, 30) - huepf(f, 236, 12, 24))}) rotate(${r1(wink * 0.5)})">${d}</g>`, drin = xd > X + 210;
    setze(this.sch, drin ? g : ""); setze(this.du, drin ? "" : g);
    // Die Person: macht vor, die Kopie macht es mit Verzug und falsch nach
    const zurueck = weg(f, 82, 26), xi = mische(700, 540, zurueck) - 130 * weg(f, 230, 26), [m, j0] = haltung([[0, "sieht"], [20, "winkt", 0, 2], [50, "winkt", 5, -2], [62, "sieht"], [78, "blick"], [82, "weicht"], [108, "abwehr"], [126, "blick"], [138, "zeigt", 0, 2], [166, "zeigt", 5, -2], [182, "hueften", 0, 2], [226, "abwehr"], [230, "weicht"], [256, "abwehr"]], f), j = m === "weicht" ? 23 - (f - (f > 200 ? 230 : 82)) * 0.5 : j0;
    setze(this.ich, figur("p6-ich", m, j)); schiebe(this.ich, xi, boden - huepf(f, 78, 8, 18));
  }
};

/* ---- 48 Wolke mit Keller ------------------------------------------------------------ */
const p6wolke = {
  n: 260,
  baue(svg) {
    const s = this.s = 2.5;
    // Umriss der Wolke in Stufen, wie die Wolken im CI; der Riss läuft im Zickzack durch die Mitte
    const U = this.U = [[-640, 70], [-640, -40], [-560, -40], [-560, -130], [-440, -130], [-440, -220], [-250, -220], [-250, -290], [20, -290], [20, -240], [230, -240], [230, -170], [420, -170], [420, -90], [560, -90], [560, -10], [640, -10], [640, 110], [540, 110], [540, 170], [-520, 170], [-520, 70]];
    const Z = this.Z = [[-10, -290], [-46, -232], [22, -176], [-40, -112], [30, -52], [-34, 12], [26, 70], [-24, 122], [10, 170]];
    const li = [[-640, 70], [-640, -40], [-560, -40], [-560, -130], [-440, -130], [-440, -220], [-250, -220], [-250, -290], ...Z, [-520, 170], [-520, 70]], re = [...Z, [540, 170], [540, 110], [640, 110], [640, -10], [560, -10], [560, -90], [420, -90], [420, -170], [230, -170], [230, -240], [20, -240], [20, -290]];
    this.li = li; this.re = re;
    svg.innerHTML = blatt0("p6w", `<clipPath id="p6w-spalt"><path d="M0,0"/></clipPath><g transform="translate(960 400) scale(.94)"></g>`); const w = svg.lastElementChild; this.clip = svg.querySelector("#p6w-spalt path");
    const p = (r, l, z) => ipw(r, l, z, s), wl = (l, z) => p(0, l, z), wr = (r, z) => p(r, 0, z);
    // Keller: zwei Mauern aus Ziegeln, Rohr, Birne, fünf Schränke, Kabel, Eimer unter dem Tropfen
    let zi = ""; for (let z = 0, k = 0; z < 140; z += 10, k++) { zi += linie(wl(0, z), wl(9, z)) + linie(wr(0, z), wr(11, z)); for (let u = k % 2 ? 0.5 : 1; u < 11; u += 1) { if (u < 9) zi += linie(wl(u, z), wl(u, z + 10)); zi += linie(wr(u, z), wr(u, z + 10)); } }
    const schrank = (r, l, id) => quader(s, { m: [r, l], w: Math.PI / 2, a: 1.2, b: 1.35, h: 66, raster: "url(#p6w)", strich: 3.6, male: { vorn: q => [0, 1, 2, 3, 4].map(j => feld(q, 0.1, 0.08 + j * 0.18, 0.9, 0.2 + j * 0.18, WEISS, 2.4) + strich(zeile(q, [0.18, 0.14 + j * 0.18], [0.5, 0.14 + j * 0.18]), 2.4)).join("") } });
    const kab = (...Q) => strich(linie(...Q), 9) + `<path d="${linie(...Q)}" fill="none" stroke="${WEISS}" stroke-width="3.4" stroke-linejoin="round"/>`;
    neu(w, `<g clip-path="url(#p6w-spalt)"><g class="p6w-keller"><rect x="-700" y="-400" width="1400" height="700" fill="${PAPIER}"/><g transform="translate(-60 -110)">${flaeche([wl(0, 0), wl(9, 0), wl(9, 150), wl(0, 150)], WEISS)}${flaeche([wr(0, 0), wr(11, 0), wr(11, 150), wr(0, 150)], "url(#p6wl)")}${strich(zi, 1.3)}${strich(linie(wl(0, 0), wl(0, 150)), 4)}${flaeche([p(0, 0, 0), p(11, 0, 0), p(11, 9, 0), p(0, 9, 0)], PAPIER)}${strich(Array.from({ length: 11 }, (_, i) => linie(p(i, 0, 0), p(i, 9, 0)) + linie(p(0, i, 0), p(11, i, 0))).join(""), 1.4)}${kab(wl(8, 84), wl(0.2, 84), wr(10, 84))}${[0.9, 2.5, 4.1, 5.7].map(r => kab(p(r + 0.1, 0.6, 66), wr(r + 0.1, 84))).join("")}${[0.9, 2.5, 4.1, 5.7].map(r => schrank(r, 0.9)).join("")}<g></g>${kab(p(1.0, 1.6, 6), p(1.2, 2.6, 0), p(2.6, 2.4, 0), p(3.4, 3.4, 0), p(5.2, 2.9, 0), p(5.6, 1.6, 6))}${kab(p(2.6, 1.6, 6), p(2.4, 3.0, 0), p(4.4, 3.7, 0), p(4.2, 1.6, 6))}</g></g></g>`);
    const inn = w.lastElementChild.querySelector("g[transform]"); this.keller = inn.parentNode; this.leuchten = neu(inn, ""); this.innen = neu(inn, "");
    this.rand = neu(w, ""); this.L = neu(w, ""); this.R = neu(w, ""); neu(svg, strich("M90,854H1830", 5)); this.fig = neu(svg, "");
  },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), sch = 6 * Math.sin(f * 0.05);
    const auf = 20 * weg(f, 50, 8) + 22 * weg(f, 72, 8) + 205 * weg(f, 96, 34), zit = (f > 46 && f < 96) ? Math.sin(f * 2.1) * 2.5 : 0, riss = anteil(f, 36, 16);
    const D = [-auf + zit, auf - zit], dy = sch;
    // Der Blick nach innen: alles zwischen den beiden Risskanten
    const dreh = 5 * weg(f, 96, 34), dre = (q, v) => { const a = v * dreh * Math.PI / 180, x = q[0] - v * 400, y = q[1] - 170; return [v * 400 + x * Math.cos(a) - y * Math.sin(a) + D[v < 0 ? 0 : 1], 170 + x * Math.sin(a) + y * Math.cos(a) + dy]; }, ZL = this.Z.map(q => dre(q, -1)), ZR = this.Z.map(q => dre(q, 1));
    this.clip.setAttribute("d", linie(...ZL, ...ZR.slice().reverse()) + "Z"); schiebe(this.keller, 0, dy);
    setze(this.rand, auf > 0.5 ? strich(linie(ZL[0], ZR[0]) + linie(ZL[8], ZR[8]), 5) : "");
    const halb = (P, d, v) => { const zz = auf > 0.5; let pfad_ = ""; const n = P.length; if (auf <= 0.5) { // geschlossen: der Riss wächst als Linie
        const ohne = v < 0 ? this.U : null; return ohne ? flaeche(ohne, WEISS, 6) : (riss > 0 ? `<path d="${linie(...this.Z)}" pathLength="100" stroke-dasharray="${r1(100 * riss)} 200" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` : ""); }
      return flaeche(P, WEISS, 6); };
    const fuell = x => strich(x < 0 ? "M-540,20h90M-540,44h50M-400,-90h80M-330,110h110" : "M430,60h110M470,84h70M280,-70h90M250,110h70", 4);
    setze(this.L, halb(this.li, D[0], -1) + fuell(-1)); setze(this.R, halb(this.re, D[1], 1) + fuell(1)); schiebe(this.L, D[0], dy, ` rotate(${r1(-dreh)} -400 170)`); schiebe(this.R, D[1], dy, ` rotate(${r1(dreh)} 400 170)`);
    // Lämpchen und Tropfen in den Eimer
    let l = ""; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const o = p(0.9 + i * 1.6 + 0.4, 1.5, 66 * (0.14 + j * 0.18)), an = (Math.floor(f / 6) + i * 5 + j * 3) % 4 < 2; l += `<circle cx="${r1(o[0])}" cy="${r1(o[1])}" r="3.8" fill="${an ? INK : WEISS}" stroke="${INK}" stroke-width="1.8"/>`; } setze(this.leuchten, l);
    const t = (f % 34) / 34, e = p(2.3, 3.7, 0), o = p(2.3, 3.7, 104), y = mische(o[1], e[1] - 40, Math.min(t * 1.5, 1) ** 2);
    setze(this.innen, `<path d="M${r1(e[0] - 27)},${r1(e[1] - 50)}L${r1(e[0] - 20)},${r1(e[1])}H${r1(e[0] + 20)}L${r1(e[0] + 27)},${r1(e[1] - 50)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="${r1(e[0])}" cy="${r1(e[1] - 50)}" rx="27" ry="8" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>` + (t < 0.67 ? `<path d="M${r1(e[0])},${r1(y - 12)}q-7,10 0,14q7,-4 0,-14Z"/>` : strich(`M${r1(e[0] - 12)},${r1(e[1] - 62)}l-7,-9M${r1(e[0] + 12)},${r1(e[1] - 62)}l7,-9`, 3)));
    const [n, i] = haltung([[0, "steht"], [54, "staunt", 0, 2], [100, "steht"], [136, "zeigt", 0, 2], [184, "steht"], [190, "dreht", 0, 4], [202, "zuckt", 0, 2]], f); setze(this.fig, figur("p6-wolke", n, i)); schiebe(this.fig, 980, 848 - huepf(f, 98, 10, 22));
  }
};

/* ---- 50 Zu großes Gerät ---------------------------------------------------------------- */
const p6geraet = {
  n: 270,
  baue(svg) {
    const s = this.s = 2.7, p = (r, l, z) => ipw(r, l, z, s), T = this.T = 7.6; svg.innerHTML = blatt0("p6g", `<g transform="translate(880 330)"></g>`); const w = this.w = svg.lastElementChild;
    w.innerHTML = platte5(s, "p6g", 14, 7.4, false) + strich(Array.from({ length: 8 }, (_, i) => linie(p(T, i + 0.4, 0), p(14, i + 0.4, 0))).join("") + [8.9, 10.2, 11.5, 12.8].map(r => linie(p(r, 0, 0), p(r, 7.4, 0))).join(""), 1.5);
    this.hinten = neu(w, ""); this.wand = neu(w, ""); this.vorn = neu(w, ""); this.staub = neu(w, "");
    this.A = [3.0, 4.6]; this.h = 74; this.B = [1.75, 5.85]; this.H = 112;       // Tür und die Breite des Geräts
  },
  /* Ort der Vorderkante: Anlauf, drei Stöße, dann der Durchbruch bis zur Hälfte */
  kante(f) { const T = this.T - 0.02; let r = 4.6 + (T - 4.6) * anteil(f, 10, 46); if (f >= 56) r = T - 0.55 * Math.sin(Math.PI * anteil(f, 56, 12)); if (f >= 68) r = T - 1.1 * weg(f, 68, 14) + 1.1 * anteil(f, 86, 8) ** 2; if (f >= 94) r = T - 0.4 * Math.sin(Math.PI * anteil(f, 94, 10)); if (f >= 104) r = T - 1.9 * weg(f, 104, 18) + (1.9 + 1.95) * anteil(f, 128, 12); if (f >= 140) r = T + 1.95 + 0.10 * Math.abs(Math.sin((f - 158) * 0.3)) * (f > 158 && f < 190 ? 1 : 0); return r; },
  zeige(f) {
    const s = this.s, p = (r, l, z = 0) => ipw(r, l, z, s), T = this.T, d = 0.32, a = 3.6, [A, B] = this.A, [G0, G1] = this.B, H = this.H, k = this.kante(f), durch = f >= 134, m = [k - a / 2, (G0 + G1) / 2], b = G1 - G0 - 0.2;
    const kerb = f >= 134 && f < 146 ? 7 * Math.sin(f * 2.2) * (1 - (f - 134) / 12) : (f >= 86 && f < 100 && f >= 94) ? 5 * Math.sin(f * 2.2) * (1 - (f - 94) / 10) : 0; this.w.setAttribute("transform", `translate(880 ${r1(330 + kerb)})`);
    const geraet = quader(s, { m, w: 0, z: 5, a, b, h: 100, raster: "url(#p6g)", male: {
      links: q => { let t = ""; for (let j = 0; j < 6; j++) t += feld(q, 0.1, 0.08 + j * 0.15, 0.9, 0.19 + j * 0.15, WEISS, 2.6) + strich(zeile(q, [0.17, 0.135 + j * 0.15], [0.55, 0.135 + j * 0.15]), 3); return t; },
      vorn: q => { let t = ""; for (let j = 0; j < 7; j++) t += feld(q, 0.08, 0.05 + j * 0.13, 0.92, 0.15 + j * 0.13, WEISS, 2.6) + [0.74, 0.81, 0.88].map((u, i) => { const o = q(u, 0.1 + j * 0.13); return `<circle cx="${r1(o[0])}" cy="${r1(o[1])}" r="4" fill="${(Math.floor(f / 6) + i + j * 2) % 3 ? WEISS : INK}" stroke="${INK}" stroke-width="2"/>`; }).join("") + strich(zeile(q, [0.16, 0.1 + j * 0.13], [0.5, 0.1 + j * 0.13]), 3); return t; } } });
    const roll = [[k - a + 0.5, G1 - 0.35], [k - 0.5, G1 - 0.35]].map(q => { const o = p(q[0], q[1], 2.6); return `<circle cx="${r1(o[0])}" cy="${r1(o[1])}" r="8" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`; }).join("");
    // Schiebende: folgen der Hinterkante
    const R = k - a - 0.62, fz = "p6-geraet", geht = (f >= 10 && f < 56) || (f >= 68 && f < 86) || (f >= 104 && f < 140), gb = gangbild(k * 1.15);
    const hal = v => { const [n, i] = haltung([[0, "steht"], [6, "schiebt"], [56, "prallt"], [64, "schiebt"], [94, "prallt"], [102, "schiebt"], [140, "drueckt", 0, 2], [192, "muede", 0, 2], [216, "zuckt", 0, 2]], f + v); return figur(fz, n, n === "schiebt" ? gb + v * 2 : i); };
    const rueck = f >= 192 ? 0.6 * weg(f, 192, 14) : 0, o1 = p(R - rueck, 4.6), o2 = p(R - rueck + 0.1, 6.05);
    const leute = `<g transform="translate(${r1(o1[0])} ${r1(o1[1])})">${hal(1)}</g>`, leute2 = `<g transform="translate(${r1(o2[0])} ${r1(o2[1])})">${hal(0)}</g>`;
    setze(this.hinten, leute + leute2 + roll + geraet);
    // Giebelwand des Vereinsheims: Türloch, nach dem Durchbruch in Form des Geräts
    const q = (l, z, r = T) => p(r, l, z), F = 126, Fi = 158, um = [[0, 0], [7.4, 0], [7.4, F], [3.7, Fi], [0, F]], loch = durch ? [[G0 - 0.1, 0], [G0 + 0.05, 30], [G0 - 0.2, 52], [G0, 78], [G0 - 0.15, 104], [G0 + 0.5, H], [2.9, 107], [3.8, H + 3], [4.6, 107], [G1 - 0.5, H], [G1 + 0.15, 100], [G1, 74], [G1 + 0.2, 48], [G1 - 0.05, 26], [G1 + 0.1, 0]] : [[A, 0], [A, this.h], [B, this.h], [B, 0]];
    const wandpfad = (r, fill) => `<path d="${linie(...um.map(x => q(...x, r)))}Z${linie(...loch.map(x => q(...x, r)))}Z" fill-rule="evenodd" fill="${fill}" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/>`;
    const laib = durch ? "" : flaeche([q(A, 0), q(A, this.h), q(A, this.h, T - d), q(A, 0, T - d)], "url(#p6g)");
    const ziegel = [[0.7, 96], [1.0, 40], [6.4, 60], [6.2, 100], [0.6, 16], [3.4, 132]].map(x => strich(linie(q(x[0], x[1]), q(x[0] + 0.5, x[1])) + linie(q(x[0] + 0.15, x[1] - 6), q(x[0] + 0.65, x[1] - 6)), 2.6)).join("");
    const ri = f < 58 ? 0 : f < 94 ? 0.4 * anteil(f, 58, 6) : 0.4 + 0.6 * anteil(f, 94, 6), rl = [[[A, 74], [2.6, 86], [2.75, 96], [2.1, 108]], [[B, 74], [5.1, 82], [5.0, 95], [5.8, 106]], [[A, 40], [2.4, 46], [2.0, 40]], [[B, 34], [5.3, 42], [5.9, 38]], [[3.8, 74], [3.6, 92], [4.0, 104]]];
    const risse = durch || !ri ? "" : rl.map(P => `<path d="${linie(...P.map(x => q(...x)))}" pathLength="100" stroke-dasharray="${r1(100 * ri)} 200" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`).join("");
    const seite = flaeche([q(7.4, 0, T - d), q(7.4, 0), q(7.4, F), q(7.4, F, T - d)], "url(#p6g)"), dach = flaeche([q(0, F), q(3.7, Fi), q(3.7, Fi, T - d), q(0, F, T - d)], WEISS) + flaeche([q(3.7, Fi), q(7.4, F), q(7.4, F, T - d), q(3.7, Fi, T - d)], WEISS);
    // Schild mit einem Ball: ein kleiner Verein; beim Durchbruch hängt es schief
    const so = q(3.7, 140), sch = `<g transform="translate(${r1(so[0])} ${r1(so[1])}) rotate(${r1(durch ? 22 + 14 * Math.exp(-(f - 134) / 10) * Math.cos((f - 134) * 0.5) : 0)}) skewY(-26.6)">${rechteck(-34, -24, 68, 48, WEISS, 4)}<circle r="15" fill="${WEISS}" stroke="${INK}" stroke-width="4"/><path d="M0,-6L6,-1L4,6H-4L-6,-1Z"/></g>`;
    setze(this.wand, dach + wandpfad(T, WEISS) + laib + seite + ziegel + risse + sch);
    // Was durch die Wand ragt, und wer drinnen wartet
    const [nv, iv] = haltung([[0, "winkt", 0, 2], [58, "schreck", 0, 2], [134, "weicht"], [196, "schreck", 0, 2]], f), ov = p(11.4 + 1.0 * weg(f, 134, 12), 4.6);
    let ragt = ""; if (durch) { const t = k - T; ragt = quader(s, { m: [T + t / 2, m[1]], w: 0, z: 5, a: t, b, h: 100, raster: "url(#p6g)", male: { vorn: q => { let t = ""; for (let j = 0; j < 7; j++) t += feld(q, 0.08, 0.05 + j * 0.13, 0.92, 0.15 + j * 0.13, WEISS, 2.6) + [0.74, 0.81, 0.88].map((u, i) => { const o = q(u, 0.1 + j * 0.13); return `<circle cx="${r1(o[0])}" cy="${r1(o[1])}" r="4" fill="${(Math.floor(f / 6) + i + j * 2) % 3 ? WEISS : INK}" stroke="${INK}" stroke-width="2"/>`; }).join("") + strich(zeile(q, [0.16, 0.1 + j * 0.13], [0.5, 0.1 + j * 0.13]), 3); return t; } } }); }
    let st = ""; if (f >= 134) for (let i = 0; i < 9; i++) { const u = Math.min((f - 134) / (16 + 8 * zufall(i)), 1), z0 = 100 * zufall(i + 5), r0 = T + 0.2, r = r0 + (1.2 + 2.2 * zufall(i + 9)) * u, l = (i % 2 ? G1 + 0.3 : G0 - 0.4) + 0.7 * (zufall(i + 2) - 0.5) * u, o = p(r, l, z0 * (1 - u * u)); st += `<g transform="translate(${r1(o[0])} ${r1(o[1])}) rotate(${r1(u * 200 * (zufall(i) - 0.5))})">${rechteck(-13, -9, 26, 16, WEISS, 3.6)}</g>`; }
    setze(this.vorn, ragt + st + `<g transform="translate(${r1(ov[0])} ${r1(ov[1] - huepf(f, 134, 12, 40))})">${figur("p6-verein", nv, iv)}</g>`);
    let l = ""; for (const t of [56, 94, 134]) if (f >= t && f < t + 10) { const u = (f - t) / 10; for (let i = 0; i < 8; i++) { const o = p(T, 3.8, 116), w_ = Math.PI * (1.02 + i * 0.137), R1 = 150 + 60 * u, R2 = R1 + 40 * (1 - u); l += `M${r1(o[0] + R1 * Math.cos(w_))},${r1(o[1] + 0.8 * R1 * Math.sin(w_))}L${r1(o[0] + R2 * Math.cos(w_))},${r1(o[1] + 0.8 * R2 * Math.sin(w_))}`; } } setze(this.staub, l ? strich(l, 6) : "");
  }
};

Object.assign(EFFEKTE, { p6kopie, p6schalter, p6kabel, p6amt, p6faden, p6doppel, p6wolke, p6geraet });
}
