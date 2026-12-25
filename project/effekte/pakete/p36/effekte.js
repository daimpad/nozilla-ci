/* Spezialeffekte, Paket 36: Berge und Wege. Aufbau: EFFEKTE.md, Bauweise */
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
const strich = (d, w = 3.8, farbe = INK, mehr = "") => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${mehr}/>`;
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
/* ---- Landschaft von der Seite: Wasser, Boot, Ufer, Wolken ---------------- */
const GANG = 58.6;                                              // Weg eines Doppelschritts zur Seite, Bildpunkte je Maß 1
const schritt = (d, z) => ((d / (GANG * z)) % 1 + 1) % 1 * 12;
const am = (x, y, innen, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr}">${innen}</g>`;
/* Wellenlinie von x0 bis x1 auf der Höhe y: a Höhe, l Länge, ph Verschiebung nach rechts; offen: ohne Anfang M */
function welle(x0, x1, y, a, l, ph = 0) {
  const q = l / 2, s = ((ph % l) + l) % l; let x = x0 - l + s, d = `M${r1(x)},${r1(y)}`;
  for (; x < x1; x += l) d += `q${r1(q / 2)},${-a} ${r1(q)},0q${r1(q / 2)},${a} ${r1(q)},0`;
  return d;
}
/* Wasser im Schnitt oder als Fläche, vom Spiegel y bis unten */
let schnittNr = 0;
function wasser(id, f, y, { x0 = -20, x1 = 1940, a = 9, l = 130, v = 1.2, unten = 1100, fill, reihen = 3, abstand = 62, dicht = 1 } = {}) {
  const w = welle(x0, x1, y, a, l, f * v), k = `${id}-w${Math.round(x0)}x${Math.round(y)}`; let t = "";
  for (let i = 0; i < reihen; i++) for (let j = 0; j < Math.ceil((x1 - x0) / 210) * dicht + 1; j++) {
    const b = 34 + 50 * zufall(i * 31 + j), L = x1 - x0 + 200, x = x0 - 100 + ((j * 210 / dicht + 130 * zufall(i * 7 + j * 3) + f * v * (0.75 - i * 0.16)) % L + L) % L, yy = y + 46 + i * abstand + 26 * (zufall(i + j * 5) - 0.5);
    if (yy < unten - 12) t += `M${r1(x)},${r1(yy)}q${r1(b / 4)},-7 ${r1(b / 2)},0t${r1(b / 2)},0`;
  }
  return `<clipPath id="${k}"><path d="M${x0},-200H${x1}V1300H${x0}Z"/></clipPath><g clip-path="url(#${k})"><path d="${w}V${unten}H${x0 - l}Z" fill="${fill || `url(#${id}l)`}"/>${strich(t, 3.2)}${strich(w, 5)}</g>`;
}
/* Rumpf eines Ruderboots, Mitte an der Wasserlinie bei (0, 0), Bug rechts */
const rumpf = (b, h, fill = WEISS) => `<path d="M${-b / 2},${-h}L${b / 2 + h * 0.35},${-h * 1.25}Q${b / 2 - h * 0.1},${h * 0.2} ${b / 2 - h * 0.9},${h * 0.6}H${-b / 2 + h * 0.5}Z" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich(`M${-b / 2 + h * 0.12},${-h * 0.62}L${b / 2 + h * 0.13},${-h * 0.8}`, 3.4);
/* Wolke in Stufen, Breite b, Mitte (0, 0) */
const wolke = (x, y, b, w = 4.4) => { const s = b / 10; return `<path transform="translate(${r1(x)} ${r1(y)})" d="M${-5 * s},${s}V0H${-3.4 * s}V${-1.1 * s}H${-1.2 * s}V${-2.1 * s}H${1.6 * s}V${-1.2 * s}H${3.6 * s}V0H${5 * s}V${s}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; };
const kreis = (x, y, r, fill = WEISS, w = 4.6) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const vieleck = (d, fill = WEISS, w = 4.6) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
/* Spritzer: Tropfen fliegen von (x, y) nach oben auseinander; u 0…1 */
const spritzer = (x, y, u, g = 1, n = 7) => u <= 0 || u >= 1 ? "" : Array.from({ length: n }, (_, i) => { const a = Math.PI * (0.18 + 0.64 * (i + 0.5) / n), v = 0.75 + 0.5 * zufall(i + n), px = x + Math.cos(a) * 95 * g * v * u, py = y - Math.sin(a) * 210 * g * v * u + 190 * g * u * u; return `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(g * (6.5 - 3 * u))}" fill="${WEISS}" stroke="${INK}" stroke-width="3"/>`; }).join("");
/* Seil zwischen zwei Punkten, durch: Durchhang */
const seil = (a, b, durch) => `M${r1(a[0])},${r1(a[1])}Q${r1((a[0] + b[0]) / 2)},${r1((a[1] + b[1]) / 2 + durch * 2)} ${r1(b[0])},${r1(b[1])}`;
const strahlen = (x, y, r0, r1_, n, u = 1, w = 6, von = 0, bis = PI2) => { let d = ""; for (let i = 0; i < n; i++) { const a = von + (bis - von) * i / (bis - von > 6.2 ? n : n - 1); d += `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + mische(r0, r1_, u) * Math.cos(a))},${r1(y + mische(r0, r1_, u) * Math.sin(a))}`; } return strich(d, w); };
/* Figur, Fußpunkt (x, y); plan wie haltung(), gehend: [kürzel, Weg] */
const da = (k, n, i, x, y, mehr = "", nach = "") => am(x, y, figur(k, n, i) + nach, mehr);

/* ---- 317 Trampelpfad ------------------------------------------------------------------ */
const p36pfad = {
  n: 270,
  baue(svg) {
    svg.innerHTML = blatt0("p36a", "<g></g>"); const w = svg.lastElementChild;
    // Wiese als Raute: links die Haustür, rechts die Haltestelle, der Pflasterweg führt unten herum
    const A = [250, 560], B = [960, 915], C = [1670, 560], D = [960, 205], b = 46; this.A = A; this.B = B; this.C = C;
    const mitte = (p, q, v) => [mische(p[0], q[0], v), mische(p[1], q[1], v)], platten = (p, q, n) => { const d = [q[0] - p[0], q[1] - p[1]], s = Math.sign(d[1]); let t = ""; for (let i = 0; i < n; i++) { const a = mitte(p, q, i / n), c = mitte(p, q, (i + 1) / n), o = [b * (s > 0 ? -1 : 1) * 1.0, b * 0.5]; t += flaeche([[a[0] - o[0], a[1] - o[1]], [c[0] - o[0], c[1] - o[1]], [c[0] + o[0], c[1] + o[1]], [a[0] + o[0], a[1] + o[1]]], (i % 2 ? WEISS : "url(#p36al)"), 4); } return t; };
    w.innerHTML = flaeche([[A[0] - 60, A[1]], [B[0], B[1] + 30], [C[0] + 60, C[1]], [D[0], D[1] - 30]], WEISS, 5) + platten([A[0], A[1]], [B[0], B[1]], 13) + platten([B[0], B[1]], [C[0], C[1]], 13) + vieleck(`M${B[0]},${B[1] - 46}L${B[0] + 92},${B[1]}L${B[0]},${B[1] + 46}L${B[0] - 92},${B[1]}Z`, WEISS, 4);
    this.gras = neu(w, ""); this.pfad = neu(w, "");
    // Haus und Haltestelle
    neu(w, vieleck("M20,560V300L150,235V625L20,560Z", WEISS, 5) + vieleck("M150,625V235L280,300V545Z", WEISS, 5) + vieleck("M0,310L150,150L300,310L150,240Z", "url(#p36a)", 5) + vieleck("M186,606V420L246,450V575Z", "url(#p36a)", 5) + vieleck("M52,440V370L104,396V466Z", PAPIER, 4) + kreis(234, 520, 5, INK, 1));
    neu(w, strich("M1700,545V240", 10) + kreis(1700, 220, 44, WEISS, 6) + strich("M1676,206h48v26h-48zM1676,218h48M1684,240v4M1716,240v4", 4) + vieleck("M1740,600L1860,540V570L1740,630Z", "url(#p36a)", 5) + vieleck("M1740,600L1720,590L1840,530L1860,540Z", WEISS, 5) + strich("M1748,626v34M1852,574v34", 7));
    this.leute = neu(w, ""); this.steine = neu(w, "");
    this.G = Array.from({ length: 330 }, (_, i) => { const u = zufall(i), v = zufall(i + 400), r = u * 2 - 1, l = v * 2 - 1; return [960 + (r - l) * 335, 560 + (r + l) * 168, zufall(i + 900)]; }).filter(q => { const d = (Math.abs(q[0] - 960) / 710 + Math.abs(q[1] - 560) / 355); return d < 0.86; }).sort((a, b) => a[1] - b[1]);
  },
  zeige(f) {
    const A = this.A, B = this.B, C = this.C, x0 = 300, x1 = 1640, z = 1.35, zug = [[16, 0], [62, 26], [120, -20]], TEMPO = 13, PF = 160;
    // Wie weit der Pfad an der Stelle x ausgetreten ist: jeder Gang tritt ihn tiefer
    const tritt = x => zug.reduce((s, [ab]) => s + (f > ab && x0 + (f - ab) * TEMPO > x ? 0.34 : 0), 0), mittl = x => 560 + 26 * Math.sin((x - 300) * 0.0052);
    let g = ""; for (const [x, y, k] of this.G) { const t = tritt(x), d = Math.abs(y - mittl(x)), platt = d < 10 + 44 * t && t > 0; if (platt && d < 34 * t) continue; const h = platt ? 5 : 15 + 8 * k; g += `M${r1(x - 7)},${r1(y - h * 0.7)}L${r1(x)},${r1(y)}L${r1(x + (platt ? 14 : 1))},${r1(y - h)}M${r1(x)},${r1(y)}L${r1(x + 8)},${r1(y - h * 0.75)}`; } setze(this.gras, strich(g, 3.4));
    let o = [], u = []; for (let x = x0; x <= x1; x += 20) { const t = Math.min(tritt(x), 1.02), b = 31 * t + (t ? 3 * Math.sin(x * 0.11) : 0); if (t) { o.push([x, mittl(x) - b]); u.unshift([x, mittl(x) + b]); } }
    let p = o.length > 1 ? `<polygon points="${ecken(o.concat(u))}" fill="url(#p36a)"/>` + strich(linie(...o) + linie(...u), 3.4) : ""; for (let i = 0; i < 46; i++) { const x = x0 + 30 + i * 29; if (tritt(x) > 0.3 && f < PF + 90) p += `<ellipse cx="${r1(x)}" cy="${r1(mittl(x) + (i % 2 ? 9 : -9))}" rx="8" ry="3.6"/>`; } setze(this.pfad, p);
    // Am Ende: Platten auf den Pfad, eine nach der anderen
    let s = ""; const N = 18, br = (x1 - x0 + 10) / N; for (let i = 0; i < N; i++) { const ab = PF + i * 4.2, v = anteil(f, ab, 10); if (f < ab) continue; const x = x0 + i * br, y = -230 * (1 - v * v) - huepf(f, ab + 10, 6, 7), a = mittl(x), c = mittl(x + br); s += flaeche([[x + 14, a - 30 + y], [x + br + 11, c - 30 + y], [x + br - 17, c + 30 + y], [x - 14, a + 30 + y]], GRUEN, 5); } setze(this.steine, "");
    // Eine Person hält sich an den Weg, die anderen kürzen ab
    const L = []; const brav = f * 8.6, l1 = Math.hypot(B[0] - A[0], B[1] - A[1]); const w0 = 90 + brav; if (w0 < l1) L.push([mische(A[0], B[0], w0 / l1), mische(A[1], B[1], w0 / l1), "p36-wega", "hin", schritt(w0 * 1.25, z)]); else if (w0 < 2 * l1 - 40) L.push([mische(B[0], C[0], w0 / l1 - 1), mische(B[1], C[1], w0 / l1 - 1), "p36-wega", "auf", schritt(w0 * 1.25, z)]);
    zug.forEach(([ab, dy], i) => { const x = x0 + (f - ab) * TEMPO; if (f > ab && x < x1) L.push([x, mittl(x) + dy * 0.5, i % 2 ? "p36-wegc" : "p36-wegb", "quer", schritt((f - ab) * TEMPO, z)]); });
    if (f > PF + 34) { const q = f - PF - 34, x = Math.min(x0 + 20 + q * 9.5, 860); L.push(x < 860 ? [x, mittl(x), "p36-wega", "quer", schritt(q * 9.5, z)] : [x, mittl(x) - 0, "p36-wega", "froh", (q - 58) / 2]); }
    L.sort((a, b) => a[1] - b[1]); setze(this.leute, s + L.map(q => da(q[2], q[3], q[4], q[0], q[1] + 4)).join(""));
  }
};

/* ---- 325 Funkelnder Abzweig ------------------------------------------------------------- */
const p36abzweig = {
  n: 264,
  baue(svg) {
    svg.innerHTML = blatt0("p36b", "<g></g>"); const w = svg.lastElementChild;
    // Hauptweg waagerecht, der Nebenweg schwingt sich nach rechts oben
    this.bahn = v => [mische(900, 1800, v), 830 - 520 * v * v * (1.5 - 0.5 * v) - 40 * Math.sin(v * 5) * v];
    const o = [], u = []; for (let i = 0; i <= 30; i++) { const v = i / 30, [x, y] = this.bahn(v), b = 44 - 26 * v; o.push([x - b * 0.5, y - b]); u.unshift([x + b * 0.5, y + b]); }
    w.innerHTML = vieleck("M-20,640Q300,420 620,560T1240,420T1960,120V1100H-20Z", WEISS, 5) + wolke(300, 170, 300) + strich([[180, 640], [420, 600], [700, 610], [1040, 560], [1500, 640], [1700, 660], [1320, 700]].map(([x, y]) => `M${x - 9},${y - 14}L${x},${y}L${x + 1},${y - 20}M${x},${y}L${x + 10},${y - 15}`).join(""), 3.4) + vieleck("M-20,790H1940V880H-20Z", PAPIER, 5) + `<polygon points="${ecken(o.concat(u))}" fill="${PAPIER}"/>` + strich(linie(...o.slice(2)) + linie(...u.slice(0, 28)), 5) + strich("M60,836h90M330,850h70M620,828h80M1240,846h90M1560,830h80M1780,850h70", 3.6);
    this.glitzer = neu(w, ""); neu(w, strich("M846,800V500", 12) + vieleck("M800,520H980L1016,552L980,584H800Z", WEISS, 5) + strich("M830,552H960", 4) + vieleck("M812,600L960,574L996,600L968,634L820,660Z", "url(#p36b)", 5));
    this.leute = neu(w, "");
  },
  stern: (x, y, g, d, fill = WEISS) => am(x, y, vieleck(`M0,${-g}L${r1(g * 0.24)},${r1(-g * 0.24)}L${g},0L${r1(g * 0.24)},${r1(g * 0.24)}L0,${g}L${r1(-g * 0.24)},${r1(g * 0.24)}L${-g},0L${r1(-g * 0.24)},${r1(-g * 0.24)}Z`, fill, 4), ` rotate(${r1(d)})`),
  zeige(f) {
    const HALT = 138, ZUR = 162; let t = ""; const aus = 1 - 0.75 * weg(f, HALT + 14, 30);
    for (let i = 0; i < 30; i++) { const v = 0.1 + 0.9 * zufall(i), [x, y] = this.bahn(v), puls = Math.pow(Math.abs(Math.sin(f * 0.075 + i * 1.9)), 0.8); const g = (12 + 26 * zufall(i + 40)) * puls * aus * (1.1 - 0.4 * v); if (g > 4) t += this.stern(x + 150 * (zufall(i + 9) - 0.5), y - 20 - 120 * zufall(i + 70), g, 20 * Math.sin(f * 0.05 + i)); }
    const [ex, ey] = this.bahn(1); setze(this.glitzer, strahlen(ex - 10, ey - 40, 30, 110 * aus, 12, 0.8 + 0.2 * Math.sin(f * 0.25), 5) + this.stern(ex - 10, ey - 40, 44 * aus * (0.85 + 0.15 * Math.sin(f * 0.3)), f * 2) + t);
    // Weg jeder Person: d entlang des Hauptwegs, ab der Gabelung auf dem Nebenweg
    const z = 1.75, TEMPO = 7.2, st = [["a", 0], ["b", 170], ["c", 330]], ort = (d) => { if (d < 900) return [d, 846, 1]; const v = (d - 900) / 1000, [x, y] = this.bahn(v); return [x, y + 14, 1 - 0.42 * v]; };
    const L = st.map(([k, ab], i) => { const start = 560 - ab, vor = f < HALT ? f * TEMPO : HALT * TEMPO, r = f > ZUR + i * -4 ? (f - ZUR + i * 4) * 13 : 0; let d = start + vor, n = "geht", j = schritt(d, z); const hell = d > 640 - i * 30; if (hell) n = "eilt"; if (f < 1) j = 0;
      if (f >= HALT) { d = start + vor; n = "horcht"; j = (f - HALT - i * 3) / 3; if (r) { const D0 = d, dz = Math.max(D0 - r, 820 - i * 150), fertig = D0 - r <= 820 - i * 150; d = dz; n = "zurueck"; j = schritt(-dz, z); if (fertig) { const q = Math.max(0, f - ZUR - 734 / 13); d = 820 - i * 150 + q * 6.6; n = q ? "geht" : "steht"; j = q ? schritt(d, z) : 0; const g = ort(0); return [k, n, j, d, 846 + 8, 1]; } } }
      const [x, y, m] = ort(d); return [k, n, j, x, y, m]; });
    // Der Kompass auf kurzen Beinen bleibt an der Gabelung stehen und klopft von innen ans Glas
    const kd = Math.min(-170 + f * TEMPO, 640), steht = kd >= 640, kf = f > ZUR + 26 ? Math.max(0, (f - ZUR - 26) * 9) : 0, kx = kd + kf, lauf = !steht || kf > 0, R = 104, hop = lauf ? 10 * Math.abs(Math.sin(f * 0.42)) : 0, KL = [112, 122, 132, 142], schlag = KL.reduce((s, q) => s + (f >= q && f < q + 8 ? Math.sin(Math.PI * (f - q) / 8) : 0), 0), nadel = 90 + (lauf ? 14 * Math.sin(f * 0.3) : f < 106 ? 26 * Math.sin((f - 100) * 0.22) * 0.6 : 0), ky = 846 - 34 - R - hop;
    const bein = m => { const a = lauf ? 26 * Math.sin(f * 0.42 + m * Math.PI) : 0; return strich(`M${m ? 34 : -34},${R - 12}L${r1((m ? 34 : -34) + a)},${R + 28 + hop * 0.6}h24`, 13) + strich(`M${m ? 34 : -34},${R - 12}L${r1((m ? 34 : -34) + a)},${R + 28 + hop * 0.6}h22`, 5, WEISS); };
    const ruf = schlag * 7, ks = am(kx + ruf, ky, bein(0) + bein(1) + vieleck(`M-18,${-R - 8}h36v-22h-36Z`, "url(#p36b)", 5) + kreis(0, -R - 44, 17, "none", 7) + kreis(0, 0, R, WEISS, 7) + kreis(0, 0, R - 18, PAPIER, 4.4) + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return strich(`M${r1((R - 30) * Math.cos(a))},${r1((R - 30) * Math.sin(a))}L${r1((R - 22) * Math.cos(a))},${r1((R - 22) * Math.sin(a))}`, i % 3 ? 3.4 : 6); }).join("") + `<g transform="rotate(${r1(nadel)}) translate(0 ${r1(-15 * schlag)})">${vieleck("M-15,0L0,-66L15,0Z", GRUEN, 4.4)}${vieleck("M-15,0L0,58L15,0Z", WEISS, 4.4)}</g>` + kreis(0, 0, 7, INK, 1)) + (schlag > 0.25 ? strahlen(kx + R + 4, ky, 14, 14 + 60 * schlag, 5, 1, 7, -0.9, 0.9) : "");
    const M = L.map(q => [q[4], q[5] < 1 || q[5] === undefined ? am(q[3], q[4], `<g transform="scale(${r1(q[5] * 100) / 100})">${figur("p36-gruppe" + q[0], q[1], q[2])}</g>`) : da("p36-gruppe" + q[0], q[1], q[2], q[3], q[4])]); M.push([858, ks]); M.sort((a, b) => a[0] - b[0]); setze(this.leute, M.map(q => q[1]).join(""));
  }
};

/* ---- 334 Seilbahn mit einer Gondel --------------------------------------------------------- */
const p36seilbahn = {
  n: 264,
  baue(svg) {
    svg.innerHTML = blatt0("p36c", "<g></g>"); const w = svg.lastElementChild;
    const zacke = (d, i) => vieleck(d, WEISS, 6) + strich(i, 4);
    w.innerHTML = wolke(960, 140, 300) + vieleck("M500,1100L760,820L860,870L980,740L1120,880L1200,840L1440,1100Z", WEISS, 4) + zacke("M-20,1100V640H470L520,720L500,800L590,900L570,980L650,1100Z", "M470,640L440,740L480,830L430,930L470,1010M200,760L240,860L190,960") + zacke("M1940,1100V640H1450L1400,720L1420,800L1330,900L1350,980L1270,1100Z", "M1450,640L1480,740L1440,830L1490,930L1450,1010M1720,760L1680,860L1730,960");
    this.seile = neu(w, ""); this.gondeln = neu(w, "");
    const mast = (x, m) => am(x, 640, `<g transform="scale(${m} 1)">` + vieleck("M-24,0L-12,-330H12L24,0Z", WEISS, 5) + strich("M-20,-60L16,-120M20,-60L-16,-120M-16,-150L13,-210M16,-150L-13,-210", 4) + vieleck("M-60,-330H70V-350H-60Z", "url(#p36c)", 5) + "</g>"); neu(w, mast(430, 1) + mast(1490, -1)); this.raeder = neu(w, ""); this.stapel = neu(w, ""); this.leute = neu(w, ""); this.flug = neu(w, "");
  },
  zeige(f) {
    // Seil 1 mit der einen Gondel, Seil 2 kommt als Lasso herüber und spannt sich
    const NEU = 128, FEST = 150, A1 = [430, 316], B1 = [1490, 316], A2 = [430, 474], B2 = [1490, 474], punkt = (a, b, v, d) => [mische(a[0], b[0], v), mische(a[1], b[1], v) + 4 * d * v * (1 - v)];
    // Gondelfahrt: hin 12–72, zurück 80–120, dann viele
    const hin = v => v * v * (3 - 2 * v); let g1 = f < 12 ? 0 : f < 74 ? hin(anteil(f, 12, 62)) : f < 84 ? 1 : f < 146 ? 1 - hin(anteil(f, 84, 62)) : 0;
    const kabine = (x, y, voll, w) => am(x, y, strich("M0,0V34", 6) + kreis(0, 0, 10, WEISS, 4.6) + vieleck("M-58,34H58L48,116H-48Z", WEISS, 5) + vieleck("M-64,34H64V22H-64Z", "url(#p36c)", 4.4) + rechteck(-40, 48, 80, 36, PAPIER, 4) + (voll ? am(0, 66, blatt(0.1, 0, 0.42)) : ""), ` rotate(${r1(w)})`);
    const v2 = weg(f, NEU, FEST - NEU), viele = f >= FEST; let s = "", g = "";
    const d1 = 46; const s1 = `M${A1}Q960,${316 + 2 * d1} ${B1}`; s += strich(s1, 6);
    if (f >= NEU) { const sp = punkt(A2, B2, v2, -160 * (1 - v2)), durch = v2 < 1 ? 60 : 46 + 30 * Math.exp(-(f - FEST) / 7) * Math.cos((f - FEST) * 0.9), d = `M${A2}Q${r1((A2[0] + sp[0]) / 2)},${r1((A2[1] + sp[1]) / 2 + 2 * durch * v2)} ${r1(sp[0])},${r1(sp[1])}`; s += strich(d, 14) + strich(d, 6.4, GRUEN); }
    setze(this.seile, s);
    // Vor der Wende eine Gondel, danach laufen sie oben hin und unten zurück
    const N = 5, umlauf = Math.max(0, f - FEST - 6) * 0.02; if (!viele) { const p = punkt(A1, B1, 0.045 + 0.91 * g1, d1); g += kabine(p[0], p[1], f < 80, (g1 > 0 && g1 < 1 ? 3 : 1) * Math.sin(f * 0.22)); }
    else { for (let i = 0; i < N; i++) { const lang = 0.045 + umlauf - i / N, v = lang % 1; if (lang < 0.045 || v < 0.03 || v > 0.965) continue; const p = punkt(A2, B2, v, 46); g += kabine(p[0], p[1], true, 3 * Math.sin(f * 0.2 + i)); }
      const t = umlauf * 0.7 % 2, h = hin(t < 1 ? t : 2 - t), p1 = punkt(A1, B1, 0.045 + 0.91 * h, d1); g = kabine(p1[0], p1[1], t < 1, 2 * Math.sin(f * 0.2)) + g; }
    setze(this.gondeln, g);
    const dr = (viele ? umlauf * 1400 : g1 * 700); setze(this.raeder, [[430, 316, 1], [1490, 316, 1], ...(f >= NEU ? [[430, 474, -1], [1490, 474, -1]] : [])].map(([x, y, m]) => kreis(x, y, 30, WEISS, 5) + am(x, y, strich("M-22,0H22M0,-22V22", 4.4), ` rotate(${r1(dr * m)})`) + kreis(x, y, 6, INK, 1)).join(""));
    // Stapel links wächst, rechts liegt fast nichts; danach kehrt es sich um
    const stapel = (x, n, w, seed) => { let t = ""; for (let i = 0; i < Math.floor(n); i++) { const dx = 9 * (zufall(i + seed) - 0.5) * 2 + w * Math.pow(i / 40, 2) * 60; t += am(x + dx, 640 - 11 * i, vieleck("M-66,0H66V-11H-66Z", i % 9 === 4 ? "url(#p36c)" : WEISS, 3.4)); } return t; };
    const nl = f < NEU ? 18 + 30 * anteil(f, 6, NEU - 10) : 48 - 40 * weg(f, FEST + 6, 90) * 1, nr = f < 80 ? 0 : f < FEST + 58 ? 1 : 1 + 38 * anteil(f, FEST + 58, 52), wank = f < FEST ? Math.sin(f * 0.13) * (0.3 + 0.7 * anteil(f, 40, 80)) : 0.3 * Math.sin(f * 0.1) * (1 - weg(f, FEST, 40)); setze(this.stapel, stapel(110, nl, wank, 1) + stapel(1810, nr, 0, 60));
    // Blätter fallen von oben auf den linken Stapel, solange er wächst
    let fl = ""; if (f < NEU) for (let i = 0; i < 6; i++) { const ab = 4 + i * 20, v = anteil(f, ab, 20), h = 640 - 11 * (18 + 30 * anteil(ab + 20, 6, NEU - 10)); if (v > 0 && v < 1) fl += am(110 + 60 * Math.sin(v * 7 + i) * (1 - v), mische(-60, h, v), blatt(0.4 * Math.sin(v * 8), 0.9, 0.95)); }
    if (viele) for (let i = 0; i < 9; i++) { const ab = FEST + 4 + i * 6, v = anteil(f, ab, 12); if (v > 0 && v < 1) fl += am(mische(130, 440, v), mische(300 + i * 24, 470, v) - 260 * v * (1 - v), blatt(v * 3, 0.5, 0.7)); const v3 = anteil(f, ab + 48, 12); if (v3 > 0 && v3 < 1) fl += am(mische(1480, 1800, v3), mische(470, 620 - i * 32, v3) - 220 * v3 * (1 - v3), blatt(v3 * -3, 0.5, 0.7)); }
    setze(this.flug, fl);
    const [ln, li] = haltung([[0, "legt", 0, 2], [22, "wartet"], [64, "stau", 0, 2], [NEU - 12, "legt", 0, 2], [FEST + 6, "froh", 0, 2]], f), [rn, ri] = haltung([[0, "wartet"], [72, "nimmt", 0, 2], [86, "wartet"], [NEU + 14, "nimmt", 0, 2], [FEST + 10, "froh", 0, 2]], f); setze(this.leute, da("p36-lader", ln, li, 290, 642) + da("p36-leser", rn, ri, 1630, 642));
  }
};

/* ---- 335 Wanderkarte von gestern -------------------------------------------------------------- */
const p36karte = {
  n: 264,
  baue(svg) {
    svg.innerHTML = blatt0("p36d", "<g></g>"); const w = svg.lastElementChild; this.w = w;
    // Hochfläche, davor die Schlucht, drüben geht der Weg weiter
    const kante = "M-20,800H1010L1040,830L1016,900L1060,960L1040,1100H-20Z", drueben = "M1940,800H1500L1470,836L1496,910L1450,980L1470,1100H1940Z";
    w.innerHTML = vieleck("M1000,800L1090,700L1150,740L1290,560L1400,690L1460,650L1600,800Z", WEISS, 4) + strich("M1290,560L1270,640L1310,700M1460,650L1450,710", 3.4) + vieleck(kante, WEISS, 6) + vieleck(drueben, WEISS, 6) + strich("M1010,800L980,860L1000,930L960,1010M900,880L930,960L890,1040M1500,800L1540,870L1510,950L1550,1020M1640,880L1610,960", 4) + strich("M40,832h90M260,850h70M520,832h100M760,850h60M1620,832h80M1790,850h70", 3.8) + am(1720, 800, strich("M0,0V-170", 11) + vieleck("M-20,-160H90L116,-132L90,-104H-20Z", WEISS, 5));
    this.tief = neu(w, ""); this.blatt = neu(w, ""); this.fig = neu(w, "");
    this.K = [70, 26, 740, 376];
  },
  zeige(f) {
    const z = 2.35, AB = 76, x0 = 330, x1 = 985, gu = anteil(f, 0, AB), x = mische(x0, x1, gu), ZE = 150, FERT = 214, zur = f > 112 ? 60 * weg(f, 112, 24) : 0, X = x - zur;
    // Steine bröckeln in die Schlucht
    let t = ""; [[78, 1010, 13], [84, 1024, 9], [92, 1016, 11], [97, 1030, 7]].forEach(([ab, sx, g], i) => { const u = f - ab; if (u > 0 && u < 34) t += am(sx + u * 1.6, 806 + 0.36 * u * u, vieleck(`M${-g},0L${-g * 0.3},${-g}L${g},${-g * 0.4}L${g * 0.6},${g * 0.8}Z`, "url(#p36d)", 4), ` rotate(${r1(u * 14 * (i % 2 ? 1 : -1))})`); }); setze(this.tief, t);
    const [n, i] = f < AB ? ["geht", schritt(gu * (x1 - x0), z)] : haltung([[AB, "wankt", 0, 3], [AB + 34, "schaut"], [130, "prueft"], [ZE - 4, "zeichnet"], [FERT, "froh"]], f), j = n === "zeichnet" ? (f / 4) % 4 : i, h = haende("p36-karte", n, j), m = [(h[0][0] + h[1][0]) / 2 + 20, (h[0][1] + h[1][1]) / 2 - 24];
    setze(this.fig, da("p36-karte", n, j, X, 804, "", am(...m, vieleck("M-46,-34L-16,-42L16,-34L48,-42V24L16,32L-16,24L-46,32Z", PAPIER, 5) + strich("M-16,-42V24M16,-34V32", 3.4))));
    // Die Karte groß: Falze, Höhenlinien, gestrichelter Weg, wandernder Punkt
    const [kx, ky, kb, kh] = this.K, P = (u, v) => [kx + u * kb, ky + v * kh + 12 * Math.abs(((u * 4) % 2) - 1)], poly = ps => ecken(ps.map(q => P(...q))), auf = weg(f, 8, 14); if (auf <= 0) { setze(this.blatt, ""); return; }
    const reihe = v => [0, 0.25, 0.5, 0.75, 1].map(u => [u, v]), wegp = u => [u, 0.62 - 0.1 * Math.sin(u * 5)], strecke = []; for (let q = 0.06; q <= 0.94; q += 0.02) strecke.push(P(...wegp(q)));
    let k = `<polygon points="${poly(reihe(0).concat(reihe(1).reverse()))}" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich([0.25, 0.5, 0.75].map(u => linie(P(u, 0), P(u, 1))).join(""), 3.4) + `<polygon points="${poly([[0.25, 0], [0.5, 0], [0.5, 1], [0.25, 1]])}" fill="url(#p36dl)"/><polygon points="${poly([[0.75, 0], [1, 0], [1, 1], [0.75, 1]])}" fill="url(#p36dl)"/>`;
    const ring = (u, v, a, b) => { const c = P(u, v); return [1, 0.66, 0.34].map(g => `<path d="M${r1(c[0] - a * g)},${r1(c[1])}Q${r1(c[0] - a * g)},${r1(c[1] - b * g)} ${r1(c[0])},${r1(c[1] - b * g * 0.9)}T${r1(c[0] + a * g)},${r1(c[1])}T${r1(c[0])},${r1(c[1] + b * g * 0.8)}T${r1(c[0] - a * g)},${r1(c[1])}Z" fill="none" stroke="${INK}" stroke-width="3.4"/>`).join(""); };
    const baum = (u, v) => { const c = P(u, v); return vieleck(`M${r1(c[0])},${r1(c[1] - 40)}l17,34h-34Z`, WEISS, 4) + strich(`M${r1(c[0])},${r1(c[1] - 6)}v12`, 5); };
    k += ring(0.24, 0.28, 92, 60) + ring(0.82, 0.3, 74, 52) + [[0.42, 0.24], [0.47, 0.3], [0.16, 0.86], [0.22, 0.9], [0.86, 0.86]].map(q => baum(...q)).join("") + strich(`M${ecken([P(0.93, 0.78)])}m-14,0l28,0m-14,-22v44`, 4);
    // Strichelung des Wegs von Hand, damit sie ruhig steht
    let sd = ""; for (let q = 0; q < strecke.length - 1; q += 2) sd += linie(strecke[q], strecke[q + 1]); k += strich(sd, 8);
    const zi = wegp(0.94), zp = P(...zi); k += strich(`M${r1(zp[0] - 15)},${r1(zp[1] - 15)}l30,30m0,-30l-30,30`, 9);
    const pu = 0.1 + 0.46 * gu - (zur / 60) * 0.03, pp = P(...wegp(pu)); k += vieleck(`M${r1(pp[0])},${r1(pp[1] - 4)}l-22,-42a24,24 0 1 1 44,0Z`, "url(#p36d)", 5);
    // Nachgetragen: die Schlucht, der Stift zieht sie von oben nach unten
    const zz = [[0.6, 0.05], [0.63, 0.18], [0.6, 0.3], [0.65, 0.42], [0.61, 0.56], [0.655, 0.7], [0.62, 0.82], [0.65, 0.95]], u = anteil(f, ZE, FERT - ZE - 6); if (u > 0) { const teilz = (off, a) => { const n_ = a * (zz.length - 1), ps = []; for (let q = 0; q <= Math.floor(n_); q++) ps.push(P(zz[q][0] + off, zz[q][1])); const q = Math.floor(n_); if (q < zz.length - 1) ps.push(P(mische(zz[q][0], zz[q + 1][0], n_ - q) + off, mische(zz[q][1], zz[q + 1][1], n_ - q))); return ps; }; const a = Math.min(u * 2, 1), b = Math.max(u * 2 - 1, 0), l1 = teilz(0, a), l2 = b > 0 ? teilz(0.075, b) : null; for (const l of [l1, l2]) if (l && l.length > 1) k += strich(linie(...l), 19) + strich(linie(...l), 10, GRUEN); if (u < 1) { const s = (l2 || l1).at(-1); k += am(s[0], s[1], vieleck("M0,0L10,-30L26,-22Z", INK, 3) + vieleck("M10,-30L74,-158L90,-150L26,-22Z", WEISS, 5) + strich("M66,-142L82,-134", 4), " rotate(6)"); } }
    const c = [kx + kb, ky + kh]; setze(this.blatt, strich(`M${r1(X + m[0] - 30)},${r1(804 + m[1] - 40)}L${r1(mische(X + m[0], kx + kb * 0.7, auf))},${r1(mische(804 + m[1], ky + kh + 16, auf))}`, 4) + `<g transform="translate(${r1((1 - auf) * (X + m[0]))} ${r1((1 - auf) * (804 + m[1]))}) scale(${r1(auf * 1000) / 1000})">${k}</g>`);
  }
};

/* ---- 365 Brücke mit Versatz ------------------------------------------------------------------- */
const p36bruecke = {
  n: 264,
  baue(svg) {
    svg.innerHTML = blatt0("p36e", "<g></g>"); const w = svg.lastElementChild;
    w.innerHTML = wolke(420, 160, 300) + wolke(1480, 120, 340) + vieleck("M300,860Q620,640 900,760T1640,700V900H300Z", WEISS, 4); this.fluss = neu(w, ""); this.br = neu(w, "");
    neu(w, vieleck("M-20,620H330L370,650L340,760L390,850L360,940L400,1100H-20Z", WEISS, 6) + vieleck("M1940,620H1590L1550,650L1580,760L1530,850L1560,940L1520,1100H1940Z", WEISS, 6) + strich("M330,620L290,720L320,820L270,930M1590,620L1630,720L1600,820L1650,930M120,700h70M60,780h50M1730,700h80M1810,790h50", 4)); this.leute = neu(w, "");
  },
  zeige(f) {
    const VER = 74, bau = 78, HEB = 172, OBEN = 196, H = VER * (1 - sanft(f, HEB, OBEN - HEB)), N = 6, B = 101; setze(this.fluss, wasser("p36e", f, 890, { x0: 330, x1: 1590, a: 9, l: 130, v: 2, reihen: 3 }));
    // Jede Seite schiebt ihre Teile vor, sechs je Ufer, sie enden in der Mitte
    const teil_ = m => vieleck(`M0,0H${B}V26H0Z`, WEISS, 5) + strich(`M0,26L${B / 2},86L${B},26M${B / 2},26V86`, 5) + strich(`M0,0V-64M${B},0V-64M0,-64H${B}`, 4.4), l = Array.from({ length: N }, (_, i) => { const u = weg(f, 4 + i * 12, 14), v = i === 0 ? 1 : u; return v; });
    let s = ""; const kl = huepf(f, OBEN, 8, 0) + (f >= OBEN && f < OBEN + 12 ? 4 * Math.sin((f - OBEN) * 1.4) * (1 - (f - OBEN) / 12) : 0); for (let i = N - 1; i >= 0; i--) { if (l[i] <= 0) continue; const vor = i ? (1 - l[i]) * -B : 0; s += am(354 + i * B + vor, 620, teil_(1)) + am(1566 - i * B - vor, 620 + H + kl, `<g transform="scale(-1 1)">${teil_(1)}</g>`); }
    // Heber unter der rechten Seite
    if (f >= HEB - 16) { const a = weg(f, HEB - 16, 12), y = 620 + H + 86; s += vieleck(`M1190,${r1(mische(930, y, a))}H1230V930H1190Z`, WEISS, 5) + strich(Array.from({ length: 8 }, (_, i) => { const yy = 925 - i * 28; return yy > mische(930, y, a) + 8 ? `M1190,${yy}L1230,${yy - 14}` : ""; }).join(""), 4) + vieleck(`M1150,${r1(mische(930, y, a) + 4)}H1270V${r1(mische(930, y, a) - 10)}H1150Z`, "url(#p36e)", 5); }
    if (f >= OBEN) { s += vieleck("M930,616H990V650H930Z", WEISS, 5) + [942, 978].map(x => kreis(x, 633, 5, INK, 1)).join(""); if (f < OBEN + 14) s += strahlen(960, 630, 44, 100, 12, weg(f, OBEN, 8), 6); }
    setze(this.br, s);
    // Personen auf ihrer Hälfte
    const z = 1.7, spitze = 354 + 5 * B * Math.min(1, anteil(f, 10, 60)) + 30, xl = Math.min(spitze, 850), schieb = f < bau; const P = [["p36-links", 1, 0], ["p36-rechts", -1, 1]]; let t = ""; const h = {};
    for (const [k, m, r] of P) { const dx = m > 0 ? xl : 1920 - xl, y = 620 + (r ? H + kl : 0); let [n, i] = schieb ? ["schiebt", (f / 3) % 4] : haltung([[bau, "staunt", 0, 2], [bau + 22, "ratlos", 0, 2], [bau + 48, "misst"], [OBEN + 8, "froh", 0, 2]], f); if (schieb && f > 8 && f < 70) { n = "geht"; i = schritt((xl - 380), z); } t += da(k, n, i, dx, y + 4); h[r] = [haende(k, n, i), dx, y + 4]; }
    // Die gemeinsame Messlatte in der Mitte
    if (f >= bau + 48) { const a = weg(f, bau + 48, 12), by = 706; t += am(960, mische(-260, 0, a), vieleck(`M-13,350H13V${by}H-13Z`, GRUEN, 5) + strich(Array.from({ length: 12 }, (_, i) => `M-13,${372 + i * 28}h${i % 3 ? 9 : 17}`).join(""), 4)); for (const r of [0, 1]) { const [hh, x, y] = h[r]; const q = hh[r ? 0 : 1]; if (f < OBEN + 8) t += strich(`M${r1(x + q[0])},${r1(y + q[1])}H${r ? 973 : 947}`, 5) + kreis(r ? 973 : 947, y + q[1], 7, INK, 1); } }
    if (f >= bau && f < bau + 46) { const u = weg(f, bau, 10), a = 960; t += strich(`M${a - 34},620h68M${a - 34},${620 + VER}h68M${a},${r1(620 + VER / 2 - (VER / 2 - 6) * u)}V${r1(620 + VER / 2 + (VER / 2 - 6) * u)}M${a - 10},634l10,-12l10,12M${a - 10},${620 + VER - 14}l10,12l10,-12`, 5); }
    setze(this.leute, t);
  }
};

/* ---- 379 Navi am See ------------------------------------------------------------------------- */
const p36navi = {
  n: 270,
  baue(svg) {
    svg.innerHTML = blatt0("p36f", "<g></g>"); const w = svg.lastElementChild;
    const baum = (x, y, g) => vieleck(`M${x - 9 * g},${y}h${18 * g}v${-40 * g}h${-18 * g}Z`, WEISS, 4) + vieleck(`M${x - 58 * g},${y - 36 * g}L${x},${y - 130 * g}L${x + 58 * g},${y - 36 * g}Z`, WEISS, 5) + vieleck(`M${x - 44 * g},${y - 92 * g}L${x},${y - 178 * g}L${x + 44 * g},${y - 92 * g}Z`, "url(#p36f)", 5);
    w.innerHTML = vieleck("M-20,470Q300,360 640,440T1300,400T1960,450V1100H-20Z", WEISS, 5) + wolke(1560, 150, 340) + baum(150, 500, 0.9) + baum(330, 470, 0.7) + baum(1780, 500, 0.9) + baum(1100, 440, 0.6) + baum(1190, 446, 0.75);
    // Uferweg hinter dem See herum, See als Fläche
    neu(w, strich("M-20,790H560C640,790 520,560 760,540H1300C1640,540 1500,800 1640,800H1940", 74) + strich("M-20,790H560C640,790 520,560 760,540H1300C1640,540 1500,800 1640,800H1940", 64, PAPIER));
    const see = "M640,780Q600,650 800,614T1240,606Q1470,640 1480,770T1300,960Q1000,1040 780,960T640,780Z"; this.see = see; neu(w, vieleck(see, "url(#p36fl)", 6) + `<clipPath id="p36fs"><path d="${see}"/></clipPath>`);
    this.wellen = neu(w, ""); this.hinten = neu(w, ""); neu(w, strich([[610, 850], [596, 880], [1500, 850], [1524, 880]].map(([x, y]) => `M${x},${y}q-4,-40 -16,-70M${x + 8},${y}v-90M${x + 16},${y}q6,-34 18,-58`).join(""), 5)); this.fig = neu(w, ""); this.pfeil = neu(w, "");
  },
  zeige(f) {
    const z = 1.9, AN = 62, LOS = 146, k = "p36-navi";
    // Im See steckt schon einer, der dem Pfeil geglaubt hat: ein Auto bis zum Dach
    let t = ""; for (let i = 0; i < 26; i++) { const x = 660 + 800 * zufall(i), y = 640 + 330 * zufall(i + 40); t += `M${r1(x + 10 * Math.sin(f * 0.05 + i))},${r1(y)}q12,-8 24,0t24,0`; } const hy = 3 * Math.sin(f * 0.1), blub = [0, 1, 2].map(i => { const v = (f * 0.02 + i / 3) % 1; return kreis(1010 + 26 * Math.sin(i * 3 + v * 5), 736 - 60 * v, 5 + 5 * v, WEISS, 3.6); }).join("");
    setze(this.wellen, `<g clip-path="url(#p36fs)">${strich(t, 3.6)}</g>` + am(1050, 780 + hy, vieleck("M-118,0L-96,-70Q-90,-84 -70,-84H50Q66,-84 78,-70L118,0Z", WEISS, 6) + vieleck("M-88,-8L-74,-62H-14V-8ZM4,-8V-62H52L82,-8Z", "url(#p36f)", 4.4) + strich("M-40,-84V-108H20V-84", 5) + vieleck("M-60,-108H44V-124H-60Z", WEISS, 4.4), " rotate(-9)") + strich(`M900,${r1(784 + hy)}q24,14 48,0t48,0t48,0t48,0t48,0t48,0`, 5) + blub);
    // Weg der Person: bis ans Wasser, dann hinten um den See
    const P = [[620, 794], [600, 700], [650, 590], [760, 542], [1300, 542], [1460, 580], [1520, 700], [1640, 802]], S = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], (p[1] - P[i][1]) * 1.6)), ges = S.reduce((a, b) => a + b, 0); let x, y = 800, n, i = 0, m = 1;
    if (f < AN) { x = mische(110, 620, f / AN); n = "geht"; i = schritt(x - 110, z); } else if (f < LOS) { x = 620; [n, i] = haltung([[AN, "stutzt", 0, 2], [AN + 18, "geraet"], [AN + 36, "see"], [AN + 50, "geraet"], [AN + 66, "entscheidet", 0, 2]], f); }
    else { const d = Math.min((f - LOS) * 12.6, ges); let r = d, j = 0; while (j < S.length - 1 && r > S[j]) r -= S[j++]; const v = Math.min(r / S[j], 1), a = P[j], b = P[j + 1]; x = mische(a[0], b[0], v); y = mische(a[1], b[1], v) + 6; const st = (b[1] - a[1]) / Math.abs(b[0] - a[0] || 1); n = d >= ges ? "froh" : st < -0.5 ? "auf" : st > 0.25 ? "hin" : "quer"; i = d >= ges ? (f - LOS - ges / 12.6) / 2 : schritt(d, z * m); m = mische(1, 0.74, Math.min(Math.max((800 - y) / 258, 0), 1)); }
    const bild = m > 0.995 ? da(k, n, i, x, y) : am(x, y, `<g transform="scale(${r1(m * 100) / 100})">${figur(k, n, i)}</g>`), h = haende(k, n, i)[1], hinten = y < 700; const ger = f < AN + 72 ? am(x + h[0] + 6, y + h[1] - 22, vieleck("M-17,-32H17V32H-17Z", WEISS, 5) + rechteck(-11, -25, 22, 40, "url(#p36f)", 3) , " rotate(8)") : ""; setze(this.hinten, hinten ? bild : ""); setze(this.fig, hinten ? "" : bild + ger);
    // Der Pfeil steht groß über dem Gerät und zeigt geradeaus ins Wasser, bis er überstimmt wird
    const auf = weg(f, 6, 10) * (1 - weg(f, LOS - 4, 8)), dring = f > AN ? 1 + 0.12 * Math.abs(Math.sin((f - AN) * 0.16)) : 1, px = x + 250 + (f > AN && f < LOS ? 26 * Math.abs(Math.sin((f - AN) * 0.16)) : 0), py = y - 330; let p = ""; if (auf > 0.02) p = strich(linie([x + h[0] + 20, y + h[1] - 60], [px - 130 * auf, py + 70 * auf]), 4) + am(px, py, `<g transform="scale(${r1(auf * dring * 100) / 100})">` + vieleck("M-150,-86H150V86H-150Z", WEISS, 6) + vieleck("M-100,-24H20V-62L104,0L20,62V24H-100Z", GRUEN, 6) + "</g>");
    if (f > 236) p += am(1640 + 110, 560, `<g transform="scale(${r1(weg(f, 236, 10) * 100) / 100})">` + haken(0, 0, 96, 34) + "</g>") + am(1750, 560, `<g transform="scale(${r1(weg(f, 236, 10) * 100) / 100})">` + strich("M-40.3,0l28.8,28.8l51.8,-57.6", 20, GRUEN) + "</g>"); setze(this.pfeil, p);
  }
};

/* ---- 393 Gipfel mit Fortsetzung ----------------------------------------------------------------- */
const p36gipfel = {
  n: 264,
  baue(svg) {
    svg.innerHTML = blatt0("p36g", "<g></g>"); this.w = svg.lastElementChild; const w = this.w;
    // Der eigentliche Berg, davor die Wolke, davor der kleine Gipfel
    neu(w, vieleck("M200,900L520,420L600,450L760,120L820,160L960,-420L1050,-330L1120,-380L1300,40L1370,10L1520,360L1600,330L1960,900Z", WEISS, 8) + vieleck("M960,-420L1050,-330L1120,-380L1210,-170L1130,-120L1070,-190L1000,-90L940,-170L880,-130Z", "url(#p36g)", 6) + strich("M760,120L790,260L720,380L770,520M1300,40L1270,190L1340,330L1290,470M960,-60L1010,60L950,190L1000,330M520,420L540,540M1520,360L1500,480L1550,560M1130,40L1110,140", 5) + am(972, -420, strich("M0,0V-70", 6)));
    this.wolken = neu(w, "");
    const pf = "M-600,1300L-200,1010L140,900L330,860L620,700L760,668L900,600H1060L1180,660L1330,690L1600,850L1980,930L2500,1300Z"; neu(w, vieleck(pf, WEISS, 6) + strich("M620,700L650,780L600,850M900,600L870,690L920,770L880,860M1060,600L1100,700L1060,800M1330,690L1300,780L1350,850M330,860L350,930M1600,850L1580,930M740,820L760,900M1190,830L1230,920", 4)); this.fahne = neu(w, ""); this.fig = neu(w, "");
  },
  zeige(f) {
    const z = 2.0, k = "p36-gipfel", OB = 44, ST = 62, WO = 100, SCH = 128, zo = sanft(f, SCH, 60), s = mische(1.42, 0.68, zo), cy = mische(560, 330, zo); this.w.setAttribute("transform", `translate(${r1(960 - 975 * s)} ${r1(540 - cy * s + mische(90, 62, zo))}) scale(${r1(s * 1000) / 1000})`);
    // Aufstieg, Fahne, Jubel, Umdrehen, weiter
    const x0 = 560, x1 = 940, weit = f > 214 ? (f - 214) * 4.2 : 0, u = anteil(f, 0, OB), x = mische(x0, x1, u) + weit, hang = q => q < 620 ? mische(860, 700, (q - 330) / 290) : q < 760 ? mische(700, 668, (q - 620) / 140) : q < 900 ? mische(668, 600, (q - 760) / 140) : q < 1060 ? 600 : q < 1180 ? mische(600, 660, (q - 1060) / 120) : 660;
    const [n, i] = f < OB ? ["geht", schritt(x - x0, z)] : haltung([[OB, "steckt", 0, 2.2], [ST + 6, "jubelt", 0, 2], [SCH + 8, "dreht", 0, 4], [SCH + 34, "kratzt", 0, 2], [208, "dreht", 2, -3], [214, "los"]], f), hh = haende(k, n, i)[1], y = hang(x) + 6;
    const j = f > ST + 14 && f < SCH ? 26 * Math.abs(Math.sin((f - ST - 14) * 0.22)) * (f < WO + 14 ? 1 : 0) : 0; setze(this.fig, da(k, n, n === "los" ? schritt(weit, z) : i, x, y - j));
    // Fahne: getragen, dann mit einem Ruck gesteckt
    const fl = q => 7 * Math.sin(f * 0.3 + q), tuch = `M0,-236q34,${r1(-10 + fl(0))} 66,0t66,${r1(fl(1))}v72q-32,${r1(9 - fl(0))} -66,0t-66,0Z`, steck = f >= ST, st = f < OB ? [x + hh[0], y + hh[1] + 90, -8] : steck ? [1006, 606, 0] : [mische(x + hh[0], 1006, weg(f, OB, 16)), mische(y + hh[1] + 90, 606, Math.pow(anteil(f, OB, 18), 2)), mische(-8, 0, weg(f, OB, 16))]; const wack = steck ? 9 * Math.exp(-(f - ST) / 7) * Math.sin((f - ST) * 1.1) : 0; setze(this.fahne, am(st[0], st[1], strich("M0,0V-240", 9) + vieleck(tuch, GRUEN, 5), ` rotate(${r1(st[2] + wack)})`) + (steck && f < ST + 12 ? strahlen(1006, 600, 20, 58, 7, weg(f, ST, 8), 5, Math.PI, PI2) : ""));
    // Wolkenbank zieht nach beiden Seiten weg
    const v = sanft(f, WO, 74), bank = (m, dy) => { const p = [[-1900, -1300], [90, -1300], [90, -760], [30, -760], [30, -420], [110, -420], [110, -120], [40, -120], [40, 130], [100, 130], [100, 330], [20, 330], [20, 560], [-130, 560], [-130, 640], [-330, 640], [-330, 740], [-560, 740], [-560, 840], [-760, 840], [-760, 960], [-1900, 960]]; return am(975 + m * (2300 * v) + 8 * Math.sin(f * 0.03 + m), dy, flaeche(p.map(q => [q[0] * -m, q[1]]), "url(#p36gl)", 6) + strich(["M-420,470v-54h70v-46h120v46h60", "M-700,250v-60h90v-52h170v52h80", "M-260,40v-50h70v-44h110", "M-640,-120v-60h110v-46h150v46h70", "M-860,600v-56h90v-44h140v44h60"].map(d => m < 0 ? d : d.replace(/M(-?\d+)/, (_, x) => "M" + -x).replace(/h(-?\d+)/g, (_, x) => "h" + -x)).join(""), 5)); }; setze(this.wolken, v < 1 ? bank(1, 30) + bank(-1, 0) : "");
  }
};

/* ---- 394 Seilschaft --------------------------------------------------------------------------- */
const p36seilschaft = {
  n: 252,
  baue(svg) {
    svg.innerHTML = blatt0("p36h", "<g></g>"); const w = svg.lastElementChild;
    // Hang steigt nach rechts, links bricht er ab
    this.hang = x => x < 620 ? 800 - (x - 480) * 0.12 : x < 1100 ? 783 - (x - 620) * 0.34 : 620 - (x - 1100) * 0.42;
    const h = []; for (let x = 480; x <= 1960; x += 74) h.push([x, this.hang(x) + (zufall(x) - 0.5) * 8]);
    w.innerHTML = wolke(330, 160, 320) + vieleck("M-20,900L160,700L240,740L400,540L520,660L700,480L900,700V1100H-20Z", WEISS, 4) + strich("M400,540L420,640M700,480L680,590L730,680M160,700L170,780", 3.4) + `<path d="M${ecken(h).replace(/ /g, "L")}V1100H560L530,1010L560,930L500,870Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich("M600,840L640,920L600,1000M820,760L860,850L810,930L850,1020M1100,680L1140,780L1090,880M1380,560L1420,670L1370,780L1410,890M1650,460L1690,570L1650,680", 4) + vieleck("M1560,-20L1960,-20V240L1800,300Z", "none", 0.01);
    this.hinten = neu(w, ""); this.seil = neu(w, ""); this.leute = neu(w, ""); this.staub = neu(w, "");
  },
  zeige(f) {
    const z = 1.6, R = 66, HALT = 92, ZUG = 150, OBEN = 196, geh = f < R ? f * 2.6 : R * 2.6, ab2 = f > 212 ? (f - 212) * 2.6 : 0, k = ["p36-seila", "p36-seilb", "p36-seilc"];
    // Fall der letzten Person: rutscht, stürzt über die Kante, hängt am Seil und wird heraufgezogen
    const ruck = f >= HALT ? Math.exp(-(f - HALT) / 9) * Math.cos((f - HALT) * 0.5) : 0, zug = sanft(f, ZUG, OBEN - ZUG), rutsch = f < R ? 0 : f < HALT ? 62 * Math.pow(anteil(f, R + 12, HALT - R - 12), 2) : 62 - 62 * zug, X = [1430, 1120, 540], x = X.map((q, i) => i < 2 ? q - 172 + geh - rutsch + ab2 : 0);
    let c; if (f < R) c = [540 + geh - 0, 0]; else { const x0 = 540 + R * 2.6; if (f < HALT) { const u = anteil(f, R, HALT - R), v = Math.min(u / 0.45, 1), w = Math.max((u - 0.45) / 0.55, 0); c = w ? [mische(500, 418, Math.min(w * 1.4, 1)), 800 + 290 * w * w] : [mische(x0, 500, v * v), null]; } else { const hx = 418 + 26 * Math.sin((f - HALT) * 0.13) * Math.exp(-(f - HALT) / 60), hy = 1090 + 16 * ruck; if (f < ZUG) c = [hx, hy]; else { const v = zug; c = v < 0.78 ? [mische(hx, 440, v / 0.78), mische(hy, 850, v / 0.78)] : [mische(440, 600, (v - 0.78) / 0.22), mische(850, this.hang(600), (v - 0.78) / 0.22) - 40 * Math.sin(Math.PI * (v - 0.78) / 0.22)]; } } if (f >= OBEN) c = [600 + ab2, null]; }
    if (c[1] === null || f < R) c[1] = this.hang(Math.max(c[0], 480)) + 6; const haengt = f >= HALT && f < OBEN, y = x.map(q => this.hang(q) + 6);
    const pose_ = i => i < 2 ? (f < R + 4 ? ["geht", schritt(geh, z)] : f < 212 ? (f < R + 12 ? ["blick", 0] : f < OBEN ? ["stemmt", (f - R - 12) / 1.5] : f < OBEN + 8 ? ["blick", 0] : ["froh", 0]) : ["geht", schritt(geh + ab2, z)]) : (f < R ? ["geht", schritt(geh, z)] : f < HALT ? ["faellt", 0] : f < OBEN ? ["haengt", 0] : f < 212 ? ["froh", 0] : ["geht", schritt(ab2, z)]);
    const p = [0, 1, 2].map(pose_), bauch = i => { const h = haende(k[i], ...p[i]); return i === 2 && (haengt || p[2][0] === "faellt") ? [c[0] + (h[0][0] + h[1][0]) / 2, c[1] + (h[0][1] + h[1][1]) / 2] : i === 2 ? [c[0] + 20, c[1] - 84] : [x[i] + (h[0][0] + h[1][0]) / 2, y[i] + (h[0][1] + h[1][1]) / 2]; };
    // Seil: hängt durch, spannt sich beim Sturz, läuft über die Kante
    const B = [0, 1, 2].map(bauch), locker = f < R ? 1 : f < OBEN ? Math.max(0, 1 - anteil(f, R + 8, 14)) : anteil(f, OBEN, 14), K = [500, 792]; const ueber = c[0] < 498 && c[1] > 806; const e = 5 * ruck * Math.sin(f * 2.2); let d = seil(B[0], B[1], 34 * locker + 2 + e); d += ueber ? `M${r1(B[1][0])},${r1(B[1][1])}L${K[0] + 14},${K[1] - 4}Q${K[0] - 14},${K[1] - 6} ${r1(mische(K[0] - 8, B[2][0], 0.12))},${K[1] + 26}L${r1(B[2][0])},${r1(B[2][1])}` : seil(B[1], B[2], 40 * locker + 2);
    setze(this.seil, strich(d, 14) + strich(d, 6.4, GRUEN)); const L = [0, 1].map(i => da(k[i], ...p[i], x[i], y[i])).join(""), dreh = haengt ? 9 * Math.sin((f - HALT) * 0.13) * Math.exp(-(f - HALT) / 60) : f >= R && f < HALT ? -14 * Math.sin(Math.PI * anteil(f, R, HALT - R)) : 0, C = da(k[2], ...p[2], c[0], c[1], dreh ? ` rotate(${r1(dreh)} 0 ${r1(-116 * z)})` : ""); setze(this.leute, L); setze(this.hinten, ""); 
    // Absätze graben sich ein, Steine fallen, Schreck
    let t = C; if (f > R + 12 && f < HALT + 26) for (const i of [0, 1]) for (let q = 0; q < 4; q++) { const v = ((f - R) * 0.06 + q / 4) % 1; t += kreis(x[i] - 40 - 60 * v, y[i] - 8 - 40 * v * (1 - v) * 2 + 20 * v, 5 + 8 * v, WEISS, 3.4); } for (let q = 0; q < 6; q++) { const v = f - R - 8 - q * 3; if (v > 0 && v < 30) t += am(486 - v * 2 - q * 6, 806 + 0.42 * v * v, vieleck("M-10,0L-3,-9L9,-4L6,8Z", "url(#p36h)", 4), ` rotate(${v * 13})`); } if (f >= R + 2 && f < R + 20) t += strahlen(c[0] + 6, c[1] - 170 * z / 1.0 + 40, 80, 118, 7, weg(f, R + 2, 6), 6, Math.PI * 1.15, Math.PI * 1.85); setze(this.staub, t);
  }
};

/* ---- 397 Wetterhahn und Kompass ------------------------------------------------------------------ */
const p36hahn = {
  n: 258,
  baue(svg) {
    svg.innerHTML = blatt0("p36i", "<g></g>"); const w = svg.lastElementChild;
    this.himmel = neu(w, "");
    let zi = ""; for (let r = 0; r < 5; r++) for (let i = -1; i < 26; i++) { const y = 790 + r * 62, x = i * 80 + (r % 2) * 40; zi += `M${x},${y}v34q40,34 80,0v-34`; }
    neu(w, vieleck("M-20,770H1940V1100H-20Z", WEISS, 6) + `<clipPath id="p36id"><rect x="-20" y="788" width="1980" height="320"/></clipPath><g clip-path="url(#p36id)">${strich(zi, 4)}</g>` + vieleck("M-20,744H1940V790H-20Z", "url(#p36i)", 6) + strich(Array.from({ length: 16 }, (_, i) => `M${60 + i * 124},744q10,23 0,46`).join(""), 4) + vieleck("M1290,744V560H1630V744Z", WEISS, 6) + vieleck("M1264,560V528H1656V560Z", "url(#p36i)", 6) + strich("M1290,620H1630M1290,684H1630M1400,560V620M1520,560V620M1340,620V684M1460,620V684M1580,620V684M1400,684V744M1520,684V744", 4));
    this.hahn = neu(w, ""); this.komp = neu(w, ""); this.fig = neu(w, "");
  },
  zeige(f) {
    // Böen: [ab, Richtung in Vierteldrehungen, Stärke]; der Hahn jagt jeder nach
    const BOE = [[14, 1, 0], [44, -1, 1], [70, 1, 2], [92, -1, 3], [110, 1, 4], [126, -1, 5], [140, 1, 6]], WILD = 154, STILL = 196; let w = -Math.PI, l = -1; for (const [ab, m] of BOE) if (f >= ab) { const u = f - ab, vor = l > 0 ? 0 : Math.PI, ziel = m > 0 ? 0 : Math.PI; const e = 1 - Math.exp(-u / 6) * Math.cos(u * 0.42); w = vor + (ziel - vor) * e; l = m; }
    if (f >= WILD) { const u = Math.min(f, STILL) - WILD, t = STILL - WILD; w = 0 + 9 * PI2 / 2 * (u / t) * (2 - u / t) * 1.0 + 0.5 * Math.PI * 0 ; } const cw = Math.cos(w), tau = f > STILL ? 5 * Math.sin((f - STILL) * 0.2) * Math.exp(-(f - STILL) / 26) : 0, knick = 12 * sanft(f, WILD + 20, 26);
    // Wolken und Windstriche laufen mit der Bö
    let b = ""; const bo = BOE.filter(q => f >= q[0]).at(-1); if (bo && f < WILD + 34) { const u = (f - bo[0]) / 26, m = bo[1]; for (let i = 0; i < 7; i++) { const v = ((f - bo[0]) * 0.034 + i / 7) % 1, x = m > 0 ? mische(-300, 1500, v) : mische(1500, -300, v), y = 90 + i * 84, g = 150 + 60 * zufall(i); if (u < 1.15 || f > 110) b += `M${r1(x)},${y}h${r1(g * m)}q${50 * m},0 ${50 * m},-26q0,-22 ${-24 * m},-20q${-18 * m},4 ${-12 * m},20`; } }
    setze(this.himmel, wolke(1010 + 30 * Math.sin(f * 0.03), 140, 280) + wolke(1700 + 20 * Math.sin(f * 0.03 + 1), 230, 260) + strich(b, 5));
    // Hahn aus Blech auf seiner Stange
    const flug = Math.abs(Math.sin(w)), sx = Math.abs(cw) < 0.1 ? 0.1 * (cw < 0 ? -1 : 1) : cw, hahn = vieleck("M-40,40Q-120,40 -150,-30Q-190,-40 -236,-150Q-190,-130 -180,-170Q-130,-150 -128,-190Q-80,-150 -70,-60Q-10,-70 20,-130Q30,-190 66,-206Q60,-236 80,-236Q84,-256 100,-244Q116,-262 126,-238Q144,-240 138,-212Q152,-196 150,-184L186,-170L150,-160Q150,-140 138,-120L146,-86Q134,-74 124,-92Q120,-20 60,24Q30,42 -40,40Z", WEISS, 7) + strich("M-150,-30Q-140,-90 -180,-120M-120,-20Q-110,-90 -128,-150M-60,-20Q-20,16 40,-22Q-10,-8 -20,-40M-50,-2Q-20,28 30,8", 5) + kreis(118, -186, 11, WEISS, 5) + kreis(120, -186, f > WILD ? 2.5 : 4.5, INK, 1) + (f > STILL ? strich("M109,-195l18,18m0,-18l-18,18", 5) : "");
    let h = strich("M420,744V330", 15) + vieleck("M372,744L400,700H440L468,744Z", "url(#p36i)", 5) + strich("M250,470H590", 8) + [[232, -1], [608, 1]].map(([x, m]) => vieleck(`M${x},${470 - 24}l${22 * m},24l${-22 * m},24Z`, INK, 3)).join("") + kreis(420, 470, 15, WEISS, 6) + am(420, 336, `<g transform="rotate(${r1(knick + tau)})"><g transform="scale(${r1(sx * 1000) / 1000} 1)">${strich("M-190,40H190", 9) + vieleck("M190,16L236,40L190,64Z", WEISS, 6)}${hahn}</g></g>`) + kreis(420, 378, 11, WEISS, 5);
    if (f > WILD && f < STILL) h += `<path d="M${r1(420 - 270)},420A270,54 0 0 0 690,420" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="70 34" stroke-dashoffset="${r1(-f * 22)}"/><path d="M200,170A220,44 0 0 1 640,170" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="60 34" stroke-dashoffset="${r1(-f * 22)}"/>`;
    if (f > STILL) for (let i = 0; i < 3; i++) { const a = f * 0.09 + i * PI2 / 3, x = 470 + 84 * Math.cos(a), y = 96 + 20 * Math.sin(a); h += vieleck(`M${r1(x)},${r1(y - 17)}l5,12l12,5l-12,5l-5,12l-5,-12l-12,-5l12,-5Z`, WEISS, 4); }
    const fe = [[118, -1], [148, 1], [166, -1], [174, 1]]; fe.forEach(([ab, m], i) => { const u = (f - ab) / 60; if (u > 0 && u < 1) h += am(420 + m * (120 + 170 * u) + 40 * Math.sin(u * 9 + i), 300 + 430 * u, vieleck("M0,-34Q20,-10 0,34Q-20,-10 0,-34Z", WEISS, 4) + strich("M0,-30V44", 3.4), ` rotate(${r1(60 * Math.sin(u * 9 + i))})`); }); setze(this.hahn, h);
    // Kompass steht auf dem Schornstein; die Nadel zittert nicht
    const C = [1460, 350], R = 168; setze(this.komp, vieleck("M1380,528L1410,494H1510L1540,528Z", WEISS, 6) + kreis(...C, R, WEISS, 8) + kreis(...C, R - 26, PAPIER, 5) + Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12; return strich(`M${r1(C[0] + (R - (i % 6 ? 42 : 58)) * Math.cos(a))},${r1(C[1] + (R - (i % 6 ? 42 : 58)) * Math.sin(a))}L${r1(C[0] + (R - 32) * Math.cos(a))},${r1(C[1] + (R - 32) * Math.sin(a))}`, i % 6 ? 4 : 8); }).join("") + am(...C, vieleck("M-22,0L0,-104L22,0Z", GRUEN, 5.4) + vieleck("M-22,0L0,104L22,0Z", WEISS, 5.4) + kreis(0, 0, 10, INK, 1), " rotate(24)"));
    // Wer dazwischen sitzt, sieht erst dem Hahn nach und dann zur Nadel
    const [n, i] = haltung([[0, "mitte", 1], [10, "links"], [60, "mitte", 1], [72, "links"], [104, "mitte", 1], [116, "links"], [STILL + 6, "mitte", 1], [STILL + 16, "rechts"], [STILL + 26, "zeigt", 0, 2]], f); setze(this.fig, da("p36-dach", n, i, 930, 790));
  }
};

/* ---- 433 Wanderung im Nebel ------------------------------------------------------------------------ */
const p36nebel = {
  n: 264,
  baue(svg) {
    svg.innerHTML = blatt0("p36k", "<g></g>"); const w = svg.lastElementChild; this.w = w; this.welt = neu(w, "");
    // Trittsteine über einem Grund, den man nicht sieht: Abstand 300, leicht steigend
    this.S = Array.from({ length: 9 }, (_, i) => [330 + i * 300, 800 - i * 34 + (i % 2 ? 14 : -10)]);
    const g = this.S.map(([x, y], i) => vieleck(`M${x - 108},${y}L${x - 80},${y - 22}H${x + 84}L${x + 110},${y}L${x + 78},${y + 60}L${x + 50},${y + 1100}H${x - 44}L${x - 70},${y + 66}Z`, WEISS, 6) + strich(`M${x - 108},${y}L${x - 40},${y + 12}H${x + 50}L${x + 110},${y}M${x - 30},${y + 40}L${x - 10},${y + 130}M${x + 34},${y + 60}L${x + 22},${y + 180}`, 4)).join("");
    const berg = "M-400,900L100,520L300,640L700,360L1000,600L1400,300L1800,560L2300,240L2800,600L3400,900V2200H-400Z", hx = 330 + 8 * 300 + 60, hy = 800 - 8 * 34;
    neu(this.welt, vieleck(berg, WEISS, 4) + strich("M700,360L720,470L680,560M1400,300L1380,420L1430,520M2300,240L2280,360L2330,470", 3.6) + vieleck(`M${hx - 60},${hy - 6}H${hx + 700}V${hy + 1500}H${hx - 20}L${hx - 60},${hy + 200}Z`, WEISS, 6) + am(hx + 250, hy - 6, vieleck("M-150,0V-170H150V0Z", WEISS, 6) + vieleck("M-190,-160L0,-300L190,-160Z", "url(#p36k)", 6) + vieleck("M-40,0V-110H40V0Z", "url(#p36k)", 5) + rechteck(74, -120, 50, 50, PAPIER, 5) + vieleck("M80,-240V-310H120V-212Z", WEISS, 5)));
    this.stein = neu(this.welt, g); this.neu_ = neu(this.welt, ""); this.fig = neu(this.welt, ""); this.nebel = neu(w, "");
  },
  zeige(f) {
    // Vier Schritte: tasten, treten, der nächste Stein tritt hervor
    const T = [40, 88, 130, 166], D = 22, z = 2.3, START = 1; let pos = START, n = "steht", i = 0, hop = 0; for (let q = 0; q < T.length; q++) { if (f >= T[q] - 14 && f < T[q]) { n = "tastet"; i = (f - T[q] + 14) / 2; } if (f >= T[q]) { const u = anteil(f, T[q], D); pos = START + q + u; if (u < 1) { n = "geht"; i = schritt(300 * u, z); hop = 34 * Math.sin(Math.PI * u) * (u > 0.2 && u < 0.8 ? 1 : Math.min(u, 1 - u) / 0.2); } else { n = "steht"; i = 0; } } }
    const END = T[3] + D + 8; if (f >= END + 10) { n = "froh"; i = (f - END - 10) / 2; }
    const a = Math.min(Math.floor(pos), 7), v = pos - a, x = mische(this.S[a][0], this.S[a + 1][0], v), y = mische(this.S[a][1], this.S[a + 1][1], v) - 8 - hop, auf = sanft(f, END, 44);
    // Die Kamera geht mit und öffnet sich am Schluss
    const kam = sanft(f, 0, 1) * 0 + x, s = mische(1.12, 0.56, auf), cx = mische(kam + 170, 1720, auf), cyy = mische(y - 130, 620, auf); this.welt.setAttribute("transform", `translate(${r1(960 - cx * s)} ${r1(mische(600, 620, auf) - cyy * s)}) scale(${r1(s * 1000) / 1000})`);
    setze(this.fig, da("p36-nebel", n, i, x, y + 8)); 
    // Der nächste Schritt ist grün, sobald er sichtbar wird
    const naechst = Math.floor(pos + 0.02) + 1 + (v > 0.5 ? 0 : 0), [sx, sy] = this.S[Math.min(naechst, 8)], frisch = v > 0.02 ? 0 : 1; setze(this.neu_, v <= 0.02 || v > 0.6 ? (() => { const q = v > 0.6 ? Math.min(naechst + 1, 8) : Math.min(naechst, 8), [ax, ay] = this.S[q]; return vieleck(`M${ax - 108},${ay}L${ax - 80},${ay - 22}H${ax + 84}L${ax + 110},${ay}L${ax + 50},${ay + 12}H${ax - 40}Z`, GRUEN, 6); })() : vieleck(`M${sx - 108},${sy}L${sx - 80},${sy - 22}H${sx + 84}L${sx + 110},${sy}L${sx + 50},${sy + 12}H${sx - 40}Z`, GRUEN, 6));
    // Nebel: eine helle Fläche mit einem Loch um die Person, Rand aus Schwaden
    const zeigt = n === "tastet" || n === "steht" ? 1 : 0.4, mx = 960 - 60, my = 520, rx = mische(430, 2100, auf), ry = mische(400, 1700, auf), st = 40, rand = k => { const ps = []; for (let q = 0; q < st; q++) { const w = q / st * PI2, e = 1 + 0.055 * Math.sin(w * 5 + f * 0.05 + k) + 0.04 * Math.sin(w * 9 - f * 0.07 + k * 2); ps.push([mx + (rx + k * 46) * e * Math.cos(w) + 60, my + (ry + k * 40) * e * Math.sin(w)]); } return ps; }, weich = ps => { let d = ""; for (let q = 0; q < ps.length; q++) { const a = ps[q], b = ps[(q + 1) % ps.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += q ? `Q${ecken([a])} ${ecken([m])}` : `M${ecken([m])}`; } const a = ps[0], b = ps[1]; return d + `Q${ecken([a])} ${ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]])}Z`; };
    if (auf >= 1) { setze(this.nebel, ""); return; } const voll = "M-40,-40H1960V1120H-40Z"; let t = `<path fill-rule="evenodd" d="${voll}${weich(rand(0))}" fill="${WEISS}"/><path fill-rule="evenodd" d="${voll}${weich(rand(1))}" fill="url(#p36kl)"/><path fill-rule="evenodd" d="${voll}${weich(rand(2.4))}" fill="url(#p36k)"/>`;
    let sw = ""; for (let q = 0; q < 22; q++) { const y0 = 40 + q * 48, l = 200 + 220 * zufall(q), x0 = ((2300 * zufall(q + 30) + f * (1 + 1.6 * zufall(q + 60)) + 4000) % 2400) - 300, dx = Math.abs(x0 + l / 2 - mx - 60) / (rx + 130), dy = Math.abs(y0 - my) / (ry + 60); if (dx * dx + dy * dy < 1.25) continue; sw += `M${r1(x0)},${y0}q${r1(l / 4)},-22 ${r1(l / 2)},0t${r1(l / 2)},0`; } setze(this.nebel, t + strich(sw, 5) + strich(weich(rand(0)), 4));
  }
};

Object.assign(EFFEKTE, { p36pfad, p36abzweig, p36seilbahn, p36karte, p36bruecke, p36navi, p36gipfel, p36seilschaft, p36hahn, p36nebel });
}
