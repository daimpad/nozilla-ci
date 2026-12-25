/* Spezialeffekte, Paket 35: Wasser und Schiffe. Aufbau: EFFEKTE.md, Bauweise */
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

/* ---- 326 Mühle --------------------------------------------------------------- */
const p35muehle = {
  n: 270,
  baue(svg) {
    svg.innerHTML = blatt0("p35a", "<g></g>"); const w = svg.lastElementChild;
    // Bach, Rinne, Mühlenhaus im Schnitt
    w.innerHTML = vieleck("M600,820V250L1080,70L1560,250V820Z", WEISS, 6) + vieleck("M560,266L1080,66L1600,266L1586,300L1080,106L574,300Z", "url(#p35a)", 5) + strich("M600,560H1560", 5) + strich("M600,576H1560", 3) + rechteck(1290, 330, 120, 110, PAPIER, 5) + strich("M1350,330V440M1290,385H1410", 4);
    neu(w, vieleck("M-20,820H1940V1100H-20Z", PAPIER, 6));
    this.bach = neu(w, ""); this.rad = neu(w, ""); this.rinne = neu(w, ""); this.nass = neu(w, "");
    // Welle vom Rad ins Haus, Lagerböcke, Mahlgang, Rutsche, Ofen, Brett
    neu(w, vieleck("M340,532H716V552H340Z", "url(#p35a)", 4.4) + vieleck("M650,560L664,552H700L714,560V576H650Z", WEISS, 4.4));
    neu(w, vieleck("M1070,212H1230L1190,268H1110Z", WEISS, 5) + strich("M1090,230H1210", 3));
    this.stein = neu(w, ""); neu(w, vieleck("M1010,470H1290V508H1010Z", "url(#p35a)", 5) + vieleck("M1170,508H1260L1330,650H1290Z", WEISS, 5)); this.mehl = neu(w, "");
    neu(w, vieleck("M1270,820V650H1500V820Z", WEISS, 6) + vieleck("M1470,650V100H1520V650", WEISS, 5) + strich("M1270,690H1500M1310,650V690M1390,650V690M1460,650V690M1290,690V730M1480,690V730M1290,770V820M1480,770V820M1290,730H1306M1464,730H1480M1290,770H1306M1464,770H1480", 3));
    this.ofen = neu(w, ""); this.brot = neu(w, ""); neu(w, vieleck("M1590,742H1850V758H1590ZM1616,758V820H1632V758M1808,758V820H1824V758", WEISS, 5)); this.aufBrett = neu(w, "");
    this.riemen = neu(w, ""); this.fig = neu(w, "");
  },
  zeige(f) {
    const AN = 146, dreh = f * 1.35, u = Math.max(f - AN, 0), lauf = u < 18 ? u * u / 36 : u - 9;         // der Stein läuft an
    // Wasser fließt durch die Rinne auf das Rad und in den Bach
    let t = ""; for (let i = 0; i < 9; i++) { const x = ((i * 60 + f * 7) % 540) - 60; if (x < 380) t += `M${r1(x)},${r1(300 + x * 0.03 + 4 * Math.sin(i))}h34`; }
    setze(this.rinne, vieleck("M-20,276L392,290V330L-20,318Z", "url(#p35al)", 5) + strich("M-20,262L400,276", 6) + strich("M60,320V820M250,326V400", 7) + strich(t, 3.6));
    let n = ""; for (let i = 0; i < 6; i++) { const v = ((f * 0.05 + i / 6) % 1); n += `M${r1(404 + 90 * Math.sqrt(v) + 8 * (i % 3))},${r1(300 + 470 * v * v)}v${r1(24 + 26 * v)}`; }
    setze(this.nass, vieleck(`M392,288Q470,300 484,470L520,770H470L440,470Q436,340 392,330Z`, "url(#p35al)", 4.4) + strich(n, 3.4));
    setze(this.bach, wasser("p35a", -f, 780, { x0: -20, x1: 600, a: 8, l: 110, v: 4, unten: 1100, reihen: 4 }) + strich("M600,780V1100", 6));
    // Mühlrad mit acht Schaufeln
    let r = kreis(300, 542, 214, "none", 6) + kreis(300, 542, 178, "none", 5); for (let i = 0; i < 10; i++) { const a = (dreh + i * 36) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), q = (x, y) => [300 + x * c - y * s, 542 + x * s + y * c]; r += flaeche([q(40, -7), q(180, -7), q(180, 7), q(40, 7)], WEISS, 4) + flaeche([q(176, -30), q(240, -36), q(240, -24), q(188, -18), q(188, 26), q(176, 26)], WEISS, 4); }
    setze(this.rad, r + kreis(300, 542, 44, "url(#p35a)", 5) + kreis(300, 542, 14, WEISS, 4));
    // Mahlstein, stehend, mit Furchen; die kleine Scheibe davor nimmt den Riemen auf
    const S = [1150, 370], sa = lauf * 1.35 * 1.1, wa = dreh, scheibe = (x, y, g, a) => { let q = kreis(x, y, g, WEISS, 5) + kreis(x, y, g - 12, "none", 3); for (let i = 0; i < 4; i++) { const w = (a + i * 45) * Math.PI / 180; q += strich(`M${r1(x - (g - 14) * Math.cos(w))},${r1(y - (g - 14) * Math.sin(w))}L${r1(x + (g - 14) * Math.cos(w))},${r1(y + (g - 14) * Math.sin(w))}`, 4); } return q + kreis(x, y, 9, INK, 2); };
    const ruck = u > 0 && u < 30 ? 3 * Math.sin(u * 1.7) * (1 - u / 30) : 0; let st = kreis(S[0], S[1], 104, WEISS, 6); for (let i = 0; i < 12; i++) { const a = (sa + i * 30) * Math.PI / 180; st += strich(`M${r1(S[0] + 58 * Math.cos(a))},${r1(S[1] + 58 * Math.sin(a))}L${r1(S[0] + 98 * Math.cos(a + 0.32))},${r1(S[1] + 98 * Math.sin(a + 0.32))}`, 4); }
    setze(this.stein, am(ruck, 0, st + strich(`M${S[0]},${S[1]}V470`, 4)));
    // Riemen: erst fehlt er, die Person hebt ihn hoch, dann liegt er auf beiden Scheiben und läuft
    const A = [770, 542], P = [[A[0], A[1], 52], [S[0], S[1], 52]], w0 = Math.atan2(S[1] - A[1], S[0] - A[0]), nx = -Math.sin(w0), ny = Math.cos(w0), band = (d, c) => `M${r1(A[0] + nx * 52)},${r1(A[1] + ny * 52)}A52,52 0 0 1 ${r1(A[0] - nx * 52)},${r1(A[1] - ny * 52)}L${r1(S[0] - nx * 52)},${r1(S[1] - ny * 52 + d)}A52,52 0 0 1 ${r1(S[0] + nx * 52)},${r1(S[1] + ny * 52 + d)}Z`;
    let R = scheibe(...A, 52, wa) + scheibe(...S, 52, sa); const flatt = u > 0 ? 5 * Math.sin(f * 1.3) * Math.exp(-u / 24) : 0;
    if (f >= AN) { const lq = Math.hypot(S[0] - A[0], S[1] - A[1]); let m = ""; for (let i = 0; i < 6; i++) { const q = ((i / 6 * lq + lauf * 1.35) % lq) / lq; for (const e of [-1, 1]) { const v = e < 0 ? q : 1 - q, x = mische(A[0], S[0], v) + e * nx * 52, y = mische(A[1], S[1], v) + e * ny * 52; m += `M${r1(x - nx * 9)},${r1(y - ny * 9)}L${r1(x + nx * 9)},${r1(y + ny * 9)}`; } } R += `<path d="${band(flatt)}" fill="none" stroke="${INK}" stroke-width="25" stroke-linejoin="round"/><path d="${band(flatt)}" fill="none" stroke="${GRUEN}" stroke-width="15" stroke-linejoin="round"/>` + strich(m, 3.4); }
    // Leerstelle: ein paar Striche um die nackte Scheibe, wenn der Blick darauf fällt
    if (f >= 66 && f < 92) R += strahlen(A[0], A[1], 70, 98, 9, weg(f, 66, 8), 6, -2.7, 0.5);
    // Bis dahin hängt er am Nagel in der Wand
    if (f < 98) { const p = 2.5 * Math.sin(f * 0.05), l = "M1040,606Q1014,690 1040,752Q1066,690 1040,606Z"; R += `<g transform="rotate(${r1(p)} 1040 602)"><path d="${l}" fill="none" stroke="${INK}" stroke-width="25" stroke-linejoin="round"/><path d="${l}" fill="none" stroke="${GRUEN}" stroke-width="15" stroke-linejoin="round"/></g>`; }
    R += kreis(1040, 602, 7, INK, 2) + strich("M1040,602l12,-10", 5); setze(this.riemen, R);
    // Mehl, Teig, Ofen, Brote
    let m = ""; if (u > 14) for (let i = 0; i < 14; i++) { const v = ((f * 0.045 + i / 14) % 1); if (v * 22 < u - 14) m += `<circle cx="${r1(1212 + 96 * v + 9 * (zufall(i) - 0.5))}" cy="${r1(486 + 160 * v * (0.5 + 0.5 * v))}" r="3.6"/>`; } setze(this.mehl, m);
    const back = u > 40, glut = back ? 1 : 0, heb = back ? 3 * Math.abs(Math.sin(f * 0.4)) : 0; setze(this.ofen, vieleck("M1312,806V744Q1385,694 1458,744V806Z", back ? "url(#p35a)" : PAPIER, 5) + (back ? [0, 1, 2].map(i => vieleck(`M${1336 + i * 36},806q-12,-24 ${8 + 3 * Math.sin(f * 0.5 + i)},-${40 + r1(8 * Math.sin(f * 0.6 + i * 2))}q18,20 12,40Z`, WEISS, 3.6)).join("") : "") + (back ? [0, 1, 2].map(i => { const v = ((f * 0.02 + i / 3) % 1); return wolke(1495 + 60 * v, 60 - 100 * v, 60 + 70 * v, 4); }).join("") : ""));
    const laib = (x, y, k = 1) => am(x, y, vieleck("M-44,0Q-52,-40 0,-44Q52,-40 44,0Z", WEISS, 5) + strich("M-20,-32l10,20M0,-36l10,22M20,-32l8,16", 3.6), ` scale(${r1(k * 100) / 100})`);
    let b = ""; [58, 78, 98].forEach((q, i) => { if (u < q) return; const v = anteil(u, q, 16), z = 1650 + i * 74; b += laib(mische(1440, z, v), mische(770, 740, v) - 330 * v * (1 - v), 0.8 + 0.2 * v); }); setze(this.aufBrett, b);
    // Müller: wartet am leeren Brett, sieht zum Stein, geht zur Lücke, legt den Riemen auf
    const z = 1.95, x0 = 1230, x1 = 940, gw = anteil(f, 74, 42), x = mische(x0, x1, gw), [nm, i] = haltung([[0, "wartet"], [20, "schaut"], [44, "kratzt", 0, 2], [74, "geht"], [116, "hebt", 0, 2.6], [AN + 6, "hebt", 6, -3], [AN + 30, "froh", 0, 2]], f), h = haende("p35-mueller", nm, i);
    let halt = ""; if (f >= 98 && f < AN) { const v = weg(f, 116, 20), q = f < 116 ? [[-70, -130], [40, -130]] : h; const a = [q[0][0], q[0][1]], c = [q[1][0], q[1][1]], hoch = mische(70, 34, v), d = `M${r1(a[0] - 40)},${r1(a[1])}Q${r1((a[0] + c[0]) / 2)},${r1(a[1] - hoch)} ${r1(c[0] + 40)},${r1(c[1])}Q${r1((a[0] + c[0]) / 2)},${r1(a[1] + hoch)} ${r1(a[0] - 40)},${r1(a[1])}Z`; halt = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="25"/><path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="15"/>`; }
    const auf = f >= AN - 8 && f < AN ? -60 * anteil(f, AN - 8, 8) : 0;
    setze(this.fig, da("p35-mueller", nm, nm === "geht" ? schritt(x0 - x, z) : i, x, 808 - huepf(f, AN - 10, 14, 60) - huepf(f, AN + 34, 14, 26), "", halt));
  }
};

/* ---- 333 Fähre nach Fahrplan ----------------------------------------------------- */
const p35faehre = {
  n: 270,
  baue(svg) {
    svg.innerHTML = blatt0("p35b", "<g></g>"); const w = svg.lastElementChild;
    // Hintergrund: Hügel, drüben das Dorf
    w.innerHTML = vieleck("M-20,520Q240,400 520,500T1060,470T1560,490T1960,440V760H-20Z", PAPIER, 4) + wolke(330, 190, 260) + wolke(1240, 130, 320);
    this.uhr = neu(w, ""); this.faehre = neu(w, ""); this.wasser = neu(w, "");
    neu(w, vieleck("M-20,700H470L500,740V1100H-20Z", PAPIER, 6) + vieleck("M470,700L500,740V1100H440V724Z", "url(#p35b)", 5) + strich("M40,760h60M210,800h80M330,752h46M90,840h50", 3.4));
    neu(w, vieleck("M1940,700H1560L1530,740V1100H1940Z", PAPIER, 6) + strich("M1640,770h60M1790,810h80", 3.4) + vieleck("M1700,700V540H1870V700Z", WEISS, 5) + vieleck("M1680,546L1785,450L1890,546Z", "url(#p35b)", 5) + rechteck(1760, 612, 50, 88, "url(#p35b)", 4.4) + rechteck(1826, 590, 28, 34, PAPIER, 4));
    // Fahrplan am Mast: sieben Tage, einer angekreuzt, darunter die Uhr mit schmalem Feld
    neu(w, vieleck("M124,700V250H140V700Z", WEISS, 4.4) + rechteck(14, 180, 236, 70, WEISS, 5) + Array.from({ length: 7 }, (_, i) => rechteck(28 + i * 30.5, 200, 26, 30, i === 1 ? "url(#p35b)" : WEISS, 3.4)).join("") + strich("M63,216l6,7l11,-15", 4.4));
    this.zeiger = neu(w, ""); neu(w, vieleck("M470,700V600H486V700Z", WEISS, 4.4)); this.schranke = neu(w, "");
    this.steine = neu(w, ""); this.leute = neu(w, ""); this.luft = neu(w, "");
    this.X = [610, 756, 902, 1048, 1194, 1340, 1478];
  },
  zeige(f) {
    // Uhr: die Zeiger laufen, das schmale Feld ist längst vorbei
    const C = [132, 340], z = (a, l, d) => strich(`M${C[0]},${C[1]}L${r1(C[0] + l * Math.sin(a))},${r1(C[1] - l * Math.cos(a))}`, d), zt = 3.6 + f * 0.014;
    setze(this.zeiger, kreis(...C, 74, WEISS, 6) + vieleck(`M${C[0]},${C[1]}L${C[0] - 66},${C[1]}A66,66 0 0 1 ${C[0]},${C[1] - 66}Z`, "url(#p35b)", 3) + Array.from({ length: 12 }, (_, i) => strich(`M${r1(C[0] + 62 * Math.sin(i * PI2 / 12))},${r1(C[1] - 62 * Math.cos(i * PI2 / 12))}L${r1(C[0] + 70 * Math.sin(i * PI2 / 12))},${r1(C[1] - 70 * Math.cos(i * PI2 / 12))}`, 4)).join("") + z(zt, 36, 7) + z(zt * 12, 54, 5) + kreis(...C, 6, INK, 1));
    setze(this.schranke, vieleck("M478,612H640V630H478Z", WEISS, 4.4) + strich("M510,612l-12,18M545,612l-12,18M580,612l-12,18M615,612l-12,18", 6));
    // Die Fähre liegt fest: Rollladen zu, Schiffer nicht da
    const wi = 1.1 * Math.sin(f * 0.07), hy = 4 * Math.sin(f * 0.07 + 1);
    setze(this.faehre, am(930, 676 + hy, vieleck("M-330,-60H330L290,60H-290Z", WEISS, 6) + strich("M-318,-28H318", 4) + vieleck("M-190,-60V-250H190V-60Z", WEISS, 6) + vieleck("M-220,-250H220V-276H-220Z", "url(#p35b)", 5) + rechteck(-160, -226, 200, 130, WEISS, 5) + strich([0, 1, 2, 3, 4].map(i => `M-160,${-204 + i * 22}H40`).join(""), 3.4) + rechteck(-74, -112, 28, 28, "url(#p35b)", 4) + strich("M-68,-112v-10a8,8 0 0 1 16,0v10", 4) + rechteck(76, -210, 80, 150, "url(#p35b)", 5) + vieleck("M100,-276V-370H150V-276Z", WEISS, 5) + strich("M-300,-60v-50M-250,-60v-50M-310,-110H-230M300,-60v-50M250,-60v-50M310,-110H230", 5), ` rotate(${r1(wi)})`) + strich(seil([478, 690], [612, 626 + hy], 26), 5));
    setze(this.wasser, wasser("p35b", f, 716, { x0: 440, x1: 1590, a: 8, l: 120, v: 0.7, reihen: 5 }));
    // Trittsteine: Wurf, Platsch, Sprung
    const T0 = 82, D = 21, X = this.X, start = 400; let s = "", l = ""; const N = X.length;
    for (let i = 0; i < N; i++) {
      const ab = T0 + i * D, u = anteil(f, ab, 9); if (f < ab) continue;
      const von = i ? X[i - 1] + 60 : start + 60, x = mische(von, X[i], u), y = mische(600, 716, u * u) - 60 * Math.sin(Math.PI * u) * (1 - u), sink = u >= 1 ? 9 * Math.exp(-(f - ab - 9) / 5) * Math.cos((f - ab - 9) * 0.8) : 0, gr = i === N - 1 && f > ab + 12;
      s += am(x, y + sink, vieleck("M-58,0L-46,-20H44L60,0L50,46H-50Z", "url(#p35b)", 5) + vieleck("M-58,0L-46,-20H44L60,0L30,12H-34Z", gr ? GRUEN : WEISS, 5)); if (u >= 1) l += spritzer(X[i], 712, (f - ab - 9) / 18, 0.8);
    }
    setze(this.steine, s); setze(this.luft, l);
    // Die mit dem Dutt legt, die anderen folgen
    const k = "p35-leger", LZ = i => T0 + i * D, i0 = Math.floor((f - T0 - 9) / D), t = f - T0 - 9 - i0 * D, pos = i => i < 0 ? start : i >= N ? 1610 : X[i], fuss = i => i < 0 || i >= N ? 700 : 702; let n = "steht", j = 0, x = start, y = 700, rest = N;
    if (f < T0) { [n, j] = haltung([[0, "steht"], [12, "uhr", 0, 2], [40, "idee", 0, 2], [60, "traegt"], [T0 - 8, "wirft", 0, 2]], f); if (f >= 60) rest = N; }
    else if (i0 < 0) { n = "wirft"; j = 4; rest = N - 1; }
    else { const q = Math.min(i0, N), u = anteil(t, 0, 9), wo = q; if (q < N + 0 && i0 <= N - 1) { x = mische(pos(q - 1), pos(q), u); y = mische(fuss(q - 1), fuss(q), u) - 4 * 62 * u * (1 - u); n = u < 1 ? "huepft" : t < 13 ? "hockt" : "wirft"; j = (t - 13) / 1.6; rest = N - 1 - q - (t >= D - 0.5 ? 1 : 0); if (q === N - 1 && t >= 13) n = "steht"; } else { const v = anteil(f, T0 + 9 + N * D, 9); x = mische(pos(N - 1), 1610, v); y = 700 - 4 * 62 * v * (1 - v); n = v < 1 ? "huepft" : "winkt"; j = (f - T0 - 18 - N * D) / 2; rest = 0; } }
    if (n === "steht" || n === "winkt" || n === "uhr" || n === "idee") rest = 0;
    const h = haende(k, n, j), arm = [(h[0][0] + h[1][0]) / 2 + 14, (h[0][1] + h[1][1]) / 2]; let last = ""; for (let i = 0; i < Math.max(rest, 0); i++) last += am(arm[0] + 10, arm[1] - 4 - i * 21, vieleck("M-42,0L-34,-20H32L42,0Z", WEISS, 4.4));
    if (f < 60) for (let i = 0; i < N; i++) { const v = weg(f, 50, 10), h0 = haende(k, "traegt", 0), zx = start + (h0[0][0] + h0[1][0]) / 2 + 24, zy = 700 + (h0[0][1] + h0[1][1]) / 2 - 4; last += am(mische(452, zx, v) - x, mische(702, zy, v) - y - i * 21, vieleck("M-42,0L-34,-20H32L42,0Z", WEISS, 4.4)); }
    const folgt = T0 + 9 + 4 * D, x2i = Math.floor((f - folgt) / D), t2 = f - folgt - x2i * D, ph = i => i < 0 ? 270 : X[i]; let n2, j2 = 0, x2 = 270, y2 = 700;
    if (f < folgt) [n2, j2] = haltung([[0, "steht"], [24, "uhr", 0, 2], [52, "seufzt", 0, 2], [T0 + 6, "staunt", 0, 2]], f); else { const q = Math.min(x2i, 3), u = x2i > 3 ? 1 : anteil(t2, 0, 10); x2 = mische(ph(q - 1), ph(q), u); y2 = 701 - 4 * 62 * u * (1 - u) * (q === 0 ? 1.5 : 1); n2 = u < 1 ? "huepft" : t2 < 15 && x2i <= 3 ? "hockt" : "steht"; }
    const [n3, j3] = haltung([[0, "sitzt"], [T0 + 12, "staunt", 0, 2]], f);
    setze(this.leute, rechteck(70 + 74, 640, 120, 60, WEISS, 5) + strich("M184,640v-14h40v14M164,640v60M244,640v60", 4) + da("p35-koffer", n3, j3, 196, 688) + da("p35-ufer", n2, j2, x2, y2) + da(k, n, j, x, y, "", last));
  }
};

/* ---- 361 Goldwäsche ------------------------------------------------------------- */
const p35goldwaesche = {
  n: 255,
  baue(svg) {
    svg.innerHTML = blatt0("p35c", "<g></g>"); const w = this.w = svg.lastElementChild;
    let k = ""; for (let i = 0; i < 26; i++) { const x = -260 + i * 100 + 40 * zufall(i), g = 16 + 22 * zufall(i + 4); k += vieleck(`M${r1(x - g)},566q${r1(g * 0.1)},${r1(-g)} ${r1(g)},${r1(-g)}t${r1(g)},${r1(g)}Z`, i % 3 ? WEISS : "url(#p35c)", 4); }
    const berg = (x, y, b, h) => vieleck(`M${x - b},${y}L${x - b * 0.35},${y - h * 0.62}L${x - b * 0.2},${y - h * 0.56}L${x},${y - h}L${x + b * 0.28},${y - h * 0.6}L${x + b * 0.4},${y - h * 0.64}L${x + b},${y}Z`, WEISS, 5) + strich(`M${x},${y - h}L${x + b * 0.08},${y - h * 0.7}L${x - b * 0.04},${y - h * 0.5}L${x + b * 0.1},${y - h * 0.24}M${x + b * 0.42},${y - h * 0.4}L${x + b * 0.36},${y - h * 0.2}`, 3.4);
    w.innerHTML = berg(240, 560, 460, 380) + berg(1660, 560, 520, 460) + berg(1130, 560, 330, 230) + strich("M-600,560H2500", 5) + k;
    this.fern = neu(w, ""); this.fig = neu(w, ""); this.nah = neu(w, ""); this.pfanne = neu(w, "");
    this.St = Array.from({ length: 13 }, (_, i) => ({ g: 21 + 11 * zufall(i * 3), a: i * 2.4, r: 0.2 + 0.72 * ((i * 0.618) % 1), ab: 34 + i * 9.6 + (i > 10 ? (i - 10) * 6 : 0), s: i % 2 ? 1 : -1 })); this.St[12].r = 0.04; this.St[12].ab = 172;
  },
  zeige(f) {
    // Ruhiger Zug auf die Pfanne
    const zoom = mische(1.14, 1.6, weg(f, 150, 60)), Y = 850, X = 960; this.w.setAttribute("transform", `translate(${r1(X - X * zoom)} ${r1(mische(-30, 640 - 640 * 1.6, (zoom - 1.14) / 0.46))}) scale(${r1(zoom * 1000) / 1000})`);
    // Wiegen: links, rechts, im Takt der Kiesel
    const ruhig = 180, takt = 19.2, q = f < 24 ? 0 : Math.sin((f - 24) / takt * Math.PI) * (1 - anteil(f, ruhig - 12, 12)); let nm = q < 0 ? "rechts" : "links", i = Math.abs(q) * 5.99; if (Math.abs(q) < 0.12) { nm = "haelt"; i = 0; } if (f >= ruhig) [nm, i] = f < ruhig + 26 ? ["staunt", (f - ruhig) / 2] : ["froh", (f - ruhig - 26) / 2];
    const h = haende("p35-gold", nm, i), L = [X + h[0][0], Y + h[0][1]], R = [X + h[1][0], Y + h[1][1]], M = [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2 + 8], w = Math.atan2(R[1] - L[1], R[0] - L[0]), rx = 188, ry = 70, c = Math.cos(w), s = Math.sin(w), P = (x, y) => [M[0] + x * c - y * s, M[1] + x * s + y * c];
    setze(this.fern, wasser("p35c", f, 600, { x0: -500, x1: 2400, a: 6, l: 90, v: 2.4, reihen: 1, unten: 1300 }));
    setze(this.fig, da("p35-gold", nm, i, X, Y)); setze(this.nah, wasser("p35c", f + 40, 730, { x0: -500, x1: 2400, a: 10, l: 150, v: 3, reihen: 5, unten: 1300 }) + strich(`M${X - 130},752q130,26 260,0M${X - 160},${r1(778 + 4 * Math.sin(f * 0.2))}q160,30 320,0`, 4));
    // Pfanne: außen, Mulde, Riffeln
    let t = "", drueber = ""; const kern = (x, y, g, n) => am(x, y, vieleck(`M${r1(-g)},${r1(g * 0.12)}Q${r1(-g * 0.9)},${r1(-g * 0.7)} ${r1(-g * 0.1)},${r1(-g * 0.72)}T${r1(g)},${r1(-g * 0.05)}Q${r1(g * 0.8)},${r1(g * 0.6)} ${r1(g * 0.05)},${r1(g * 0.58)}T${r1(-g)},${r1(g * 0.12)}Z`, n % 3 === 0 ? "url(#p35c)" : WEISS, 4.4));
    const lage = []; this.St.forEach((k, n) => {
      const dr = f < 24 ? 0 : (Math.min(f, 176) - 24) * 0.055, a = k.a + dr * (1.2 - k.r * 0.4), x0 = 150 * k.r * Math.cos(a) + (f >= 24 ? 26 * -q * (1 - k.r) : 0), y0 = 46 * k.r * Math.sin(a); if (f < k.ab) { lage.push([y0, kern(...P(x0, y0 - 4), k.g, n)]); return; }
      const u = (f - k.ab) / 15, von = P(x0, y0), nach = [X + k.s * (300 + 70 * zufall(n + 9)), 770 + 30 * zufall(n)]; if (u < 1) { const rand = P(k.s * rx, -10), x = mische(von[0], nach[0], u), y = mische(von[1], nach[1], u) - 340 * u * (1 - u) * (1 - 0.3 * u); drueber += am(x, y, kern(0, 0, k.g, n), ` rotate(${r1(u * 200 * k.s)})`); } else drueber += spritzer(nach[0], nach[1], (u - 1) * 15 / 18, 0.8) + (u < 3 ? `<ellipse cx="${r1(nach[0])}" cy="${r1(nach[1] + 4)}" rx="${r1(30 + (u - 1) * 50)}" ry="${r1(8 + (u - 1) * 12)}" fill="none" stroke="${INK}" stroke-width="3.4"/>` : "");
    });
    lage.sort((a, b) => a[0] - b[0]); const korn = f >= 176 ? P(0, 6) : null, winkel = r1(w * 180 / Math.PI);
    t = am(...M, `<path d="M${-rx},0Q${-rx * 0.8},${ry * 1.9} 0,${ry * 1.95}T${rx},0Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><ellipse rx="${rx}" ry="${ry}" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><ellipse rx="${rx - 17}" ry="${ry - 11}" fill="url(#p35cl)" stroke="${INK}" stroke-width="3.6"/><ellipse cy="5" rx="112" ry="36" fill="none" stroke="${INK}" stroke-width="3"/>`, ` rotate(${winkel})`);
    if (korn) { const u = weg(f, 178, 12), g = 13 + 4 * u; t += am(korn[0], korn[1], vieleck(`M${-g},4L${-g * 0.5},${-g * 0.9}L${g * 0.5},${-g}L${g},0L${g * 0.4},${g * 0.8}L${-g * 0.6},${g * 0.7}Z`, GRUEN, 4)); const pu = 0.82 + 0.18 * Math.sin(f * 0.35); if (f > 184) t += strahlen(korn[0], korn[1], 27, 27 + 34 * weg(f, 184, 10) * pu, 9, 1, 4.6, -PI2 / 2 - 0.25, 0.25); }
    // Fäuste am Rand
    const faust = (p, m) => am(p[0], p[1] + 6, `<g transform="scale(${m} 1)"><path d="M-30,-20Q-2,-34 20,-16Q34,4 22,24Q0,40 -24,26Q-40,4 -30,-20Z" fill="${WEISS}" stroke="${INK}" stroke-width="5.6"/>${strich("M-6,-24Q18,-30 34,-12", 5.6)}</g>`);
    setze(this.pfanne, t + lage.map(a => a[1]).join("") + faust(L, 1) + faust(R, -1) + drueber);
  }
};

/* ---- 367 Leuchtturm -------------------------------------------------------------- */
const p35leuchtturm = {
  n: 255,
  baue(svg) {
    svg.innerHTML = `<defs><pattern id="p35dn" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><circle cx="4" cy="4" r="2.5"/></pattern><pattern id="p35dm" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><circle cx="4" cy="4" r="1.9"/></pattern></defs>` + blatt0("p35d", "<g></g>"); const w = svg.lastElementChild;
    let st = ""; for (let i = 0; i < 26; i++) st += am(60 + 1800 * zufall(i), 40 + 330 * zufall(i + 50), `<path d="M0,-9L2.5,-2.5L9,0L2.5,2.5L0,9L-2.5,2.5L-9,0L-2.5,-2.5Z" fill="${WEISS}"/>`);
    w.innerHTML = `<rect x="-20" y="-20" width="1960" height="560" fill="url(#p35dn)"/>${st}`;
    this.schein = neu(w, ""); this.see = neu(w, ""); this.spiegel = neu(w, ""); this.boote = neu(w, "");
    neu(w, vieleck("M1310,800L1370,690L1420,700L1460,612L1530,600L1680,596L1740,650L1800,640L1860,730L1940,740V1100H1290Z", WEISS, 6) + strich("M1420,700L1450,760L1420,810M1540,640L1590,700L1560,780M1740,650L1720,730L1770,790M1380,860h60M1600,880h80", 4));
    neu(w, vieleck("M1492,606L1522,262H1638L1668,606Z", WEISS, 6) + vieleck("M1513,366L1521,276H1639L1647,366ZM1498,536L1506,450H1654L1662,536Z", "url(#p35d)", 5) + vieleck("M1562,606V540a18,18 0 0 1 36,0V606Z", INK, 3) + rechteck(1566, 390, 28, 40, PAPIER, 4) + vieleck("M1420,262H1740V280H1420Z", WEISS, 5) + strich("M1430,262V206M1730,262V206M1420,206H1510M1650,206H1740M1470,262V206M1690,262V206", 5));
    this.lampe = neu(w, ""); this.wart = neu(w, "");
    // Boote: [x, y, Maß, Spiel, Phase, Ziel, Art]
    this.B = [[330, 640, 0.86, 120, 0.4, 700, "segel"], [800, 610, 0.72, 130, 3.4, 1010, "segel"], [560, 760, 1.15, 150, 2.2, 850, "ruder"], [1050, 730, 1.02, 120, 5.2, 1190, "ruder"], [310, 890, 1.3, 70, 4.1, 470, "segel"]];
  },
  zeige(f) {
    const AN = 112, an = f >= AN + 2 && f !== AN + 5 && f !== AN + 6, u = weg(f, AN + 7, 20), Lx = 1580, Ly = 196, hin = 2.63 + 0.05 * Math.sin((f - AN) * 0.045), auf = 0.03 + 0.27 * u;
    const p = a => [Lx + 2600 * Math.cos(a), Ly + 2600 * Math.sin(a)]; setze(this.schein, f > AN + 6 ? `<clipPath id="p35dh"><rect x="-20" y="-20" width="1960" height="560"/></clipPath><g clip-path="url(#p35dh)">${flaeche([[Lx, Ly], p(hin - auf), p(hin + auf)], PAPIER, 4)}</g>` : "");
    setze(this.see, wasser("p35d", f, 540, { a: 8, l: 130, v: 1.1, fill: "url(#p35dm)", reihen: 7, abstand: 66 }));
    // Der Schein liegt auch auf dem Wasser
    setze(this.spiegel, f > AN + 6 ? `<clipPath id="p35ds"><rect x="-20" y="546" width="1960" height="560"/></clipPath><g clip-path="url(#p35ds)">${flaeche([[Lx, Ly], p(hin - auf), p(hin + auf)], PAPIER, 4)}${strich([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `M${r1(120 + i * 138 + 20 * Math.sin(f * 0.05 + i))},${620 + (i * 53) % 210}q18,-8 36,0t36,0`).join(""), 3.6)}</g>` : "");
    let b = ""; [...this.B].map((q, i) => [q, i]).sort((a, b) => a[0][1] - b[0][1]).forEach(([[x, y, s, sp, ph, ziel, art], i]) => {
      const w = 0.052, T = AN + 18 + i * 5, ort = t => x + sp * Math.sin(t * w + ph) + 26 * Math.sin(t * w * 2.3 + ph * 2), t = Math.min(f, T), rt = k => Math.max(-1, Math.min(1, 6 * Math.cos(k * w + ph))), v = anteil(f, T, 70), e = v * v * (3 - 2 * v);
      const xx = mische(ort(t), ziel, e), r0 = rt(t), rr = mische(r0, 1, weg(f, T - 4, 16)), hy = 6 * Math.sin(f * 0.11 + i * 2), kipp = 4 * Math.sin(f * 0.09 + i) + (v > 0 && v < 1 ? -3 : 0); let in_;
      const sx = Math.abs(rr) < 0.3 ? 0.3 * (rr < 0 ? -1 : 1) : rr;
      if (art === "segel") in_ = strich("M0,-30V-230", 7) + vieleck(`M8,-222Q${r1(90 + 14 * Math.sin(f * 0.12 + i))},-130 96,-64H8Z`, WEISS, 5) + vieleck("M-8,-200Q-54,-120 -66,-64H-8Z", "url(#p35d)", 5) + rumpf(200, 38);
      else { const [nm, j] = v > 0.1 ? ["froh", 0] : f % 60 < 24 && f < T ? ["sucht", 0] : ["rudert", 0], ra = Math.sin(f * 0.16 + i); in_ = da("p35-boot", nm, j, -10, 6) + rumpf(230, 40) + `<g transform="translate(20 -44) rotate(${r1(24 * ra + 38)})">${strich("M-34,0H96", 8) + vieleck("M92,-9H142V9H92Z", WEISS, 4.4)}</g>`; }
      b += am(xx, y + hy, `<g transform="scale(${r1(s * sx * 100) / 100} ${s}) rotate(${r1(kipp)})">${in_}</g>` + strich(`M${r1(-120 * s)},${r1(24 * s)}q${r1(30 * s)},-9 ${r1(60 * s)},0t${r1(60 * s)},0t${r1(60 * s)},0t${r1(60 * s)},0`, 4.4) + (v > 0.05 && v < 0.95 ? strich(`M${r1(-140 * s)},${r1(8 * s)}h${r1(-50 * s)}M${r1(-150 * s)},${r1(22 * s)}h${r1(-80 * s)}`, 4) : ""));
    }); setze(this.boote, b);
    // Laternenraum und Lampe
    setze(this.lampe, rechteck(1520, 130, 120, 132, f > AN + 6 ? PAPIER : WEISS, 6) + vieleck("M1504,130L1580,72L1656,130Z", "url(#p35d)", 5) + strich("M1580,72V44", 6) + kreis(Lx, Ly, 31, an ? GRUEN : WEISS, 6) + strich(`M${Lx},${Ly + 31}V262`, 8) + strich("M1546,130V262M1614,130V262", 3.4) + (f > AN + 6 ? strahlen(Lx, Ly, 74, 74 + 40 * u * (0.9 + 0.1 * Math.sin(f * 0.3)), 9, 1, 5, 3.4, 6.0) : "") + strich(`M1650,150V${f < 100 ? 190 : r1(190 + 14 * Math.min(1, anteil(f, AN - 6, 6)) * (1 - anteil(f, AN + 14, 8)))}`, 4) + kreis(1650, (f < 100 ? 190 : 190 + 14 * anteil(f, AN - 6, 6) * (1 - anteil(f, AN + 14, 8))) + 7, 7, WEISS, 4));
    const [nm, i] = haltung([[0, "steht"], [AN - 28, "greift", 0, 2], [AN - 6, "zieht", 0, 1.2], [AN + 14, "froh", 0, 2]], f); setze(this.wart, da("p35-waerter", nm, i, 1694 + (f < 84 ? 6 * Math.sin(f * 0.06) : 0), 262));
  }
};

/* ---- 372 Schiff ohne Steuermann ----------------------------------------------------- */
const p35steuermann = {
  n: 270,
  baue(svg) {
    svg.innerHTML = blatt0("p35e", "<g></g><g></g>"); const [a, b] = [svg.children[2], svg.children[3]]; this.a = a; this.b = b;
    this.kueste = neu(a, ""); this.schiff = neu(a, ""); this.see = neu(a, "");
    this.aussicht = neu(b, ""); this.haus = neu(b, ""); this.rad = neu(b, "");
  },
  steuer(x, y, r, a, w) {
    let t = ""; for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4, c = Math.cos(q), s = Math.sin(q); t += strich(`M${r1(x)},${r1(y)}L${r1(x + c * r * 1.34)},${r1(y + s * r * 1.34)}`, w * 2.6) + strich(`M${r1(x + c * r * 0.2)},${r1(y + s * r * 0.2)}L${r1(x + c * r * 1.32)},${r1(y + s * r * 1.32)}`, w * 1.1, WEISS); }
    return t + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="${w * 4.6}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${GRUEN}" stroke-width="${w * 3}"/>` + kreis(x, y, r * 0.24, WEISS, w) + kreis(x, y, r * 0.09, INK, 1);
  },
  zeige(f) {
    const CUT = 136, innen = f >= CUT, dreh = 0.55 * Math.sin(f * 0.035) + 0.9 * Math.sin(f * 0.021 + 1); zeig(this.a, !innen); zeig(this.b, innen);
    if (!innen) {
      const z = 1 + 5.2 * sanft(f, 88, 46), k = [1345, 352], u = sanft(f, 88, 46); this.a.setAttribute("transform", `translate(${r1(mische(k[0], 960, u) - k[0] * z)} ${r1(mische(k[1], 560, u) - k[1] * z)}) scale(${r1(z * 1000) / 1000})`); this.a.style.setProperty("--k", r1(100 / Math.pow(z, 0.8)) / 100);
      let h = ""; const off = f * 2.2; for (let i = 0; i < 9; i++) { const x = ((i * 330 - off) % 2970 + 2970) % 2970 - 400, hh = 60 + 90 * zufall(i); h += vieleck(`M${r1(x - 230)},560Q${r1(x - 60)},${r1(560 - hh * 2)} ${r1(x + 230)},560Z`, WEISS, 4) + (i % 3 === 0 ? vieleck(`M${r1(x - 20)},${r1(562 - hh)}v-44l22,-20l22,20v44Z`, "url(#p35e)", 4) : ""); }
      setze(this.kueste, dehnbar(wolke(((1500 - f * 0.8) % 2300), 130, 300) + wolke(500 - f * 0.8, 90, 220) + h + strich("M-400,560H2500", 5)));
      const wi = 0.7 * Math.sin(f * 0.08), hy = 5 * Math.sin(f * 0.08 + 1), fig = ["a", "b", "c"].map((q, i) => { const s = (f / 3 + i * 4) % 12, n = s < 6 ? s : 11 - s; return da("p35-deck" + q, "winkt", n, 560 + i * 190, 606 - 6 * Math.abs(Math.sin(f * 0.2 + i))); }).join("");
      let bull = ""; for (let i = 0; i < 12; i++) bull += kreis(300 + i * 108, 706, 17, "url(#p35e)", 5); let fen = ""; for (let i = 0; i < 6; i++) fen += rechteck(480 + i * 104, 400, 60, 46, "url(#p35e)", 4.4);
      const schlot = x => vieleck(`M${x},362L${x + 14},140H${x + 104}L${x + 118},362Z`, WEISS, 6) + vieleck(`M${x + 11},190L${x + 14},140H${x + 104}L${x + 107},190Z`, "url(#p35e)", 5), rauch = x => [0, 1, 2, 3].map(i => { const v = (f * 0.014 + i / 4) % 1; return wolke(x - 420 * v, 112 - 90 * v - 20 * Math.sin(v * 4), 70 + 170 * v, 5); }).join("");
      const wimpel = (p, q, n) => { let t = strich(seil(p, q, 18), 3.4); for (let i = 1; i < n; i++) { const v = i / n, x = mische(p[0], q[0], v), y = mische(p[1], q[1], v) + 72 * v * (1 - v), fl = 5 * Math.sin(f * 0.4 + i); t += vieleck(`M${r1(x - 13)},${r1(y)}h26L${r1(x - 6 + fl)},${r1(y + 30)}Z`, i % 2 ? WEISS : "url(#p35e)", 3.4); } return t; };
      setze(this.schiff, dehnbar(`<g transform="translate(0 ${r1(hy)}) rotate(${r1(wi * 10) / 10} 960 700)">` + rauch(700) + rauch(990) + wimpel([210, 606], [640, 90], 9) + wimpel([1080, 90], [1760, 560], 13) + schlot(620) + schlot(900) + vieleck("M420,470V362H1180V470Z", WEISS, 6) + fen + vieleck("M390,606V470H1500V606Z", WEISS, 6) + strich("M390,494H1500", 3.4) + rechteck(1190, 262, 280, 208, WEISS, 6) + vieleck("M1166,262H1496V242H1166Z", "url(#p35e)", 5) + rechteck(1222, 292, 214, 120, PAPIER, 5) + this.steuer(1345, 352, 30, dreh, 2.6) + strich("M1345,366V412", 5) + strich("M1222,412H1436", 5) + fig + strich("M396,540H1700M396,560H1700" + Array.from({ length: 22 }, (_, i) => `M${410 + i * 60},530V606`).join(""), 4) +
        vieleck("M150,606H1800Q1720,700 1640,860H300Q190,760 150,606Z", WEISS, 7) + strich("M170,640H1775", 4) + bull + vieleck("M250,790H1672L1636,870H300Z", "url(#p35e)", 5) + "</g>"));
      setze(this.see, wasser("p35e", -f, 806, { a: 12, l: 170, v: 7, reihen: 4, x0: -200, x1: 2200 }) + strich(`M1650,${r1(796 + 4 * Math.sin(f * 0.5))}q60,-46 130,-20q60,20 100,-6M1690,812q50,-30 110,-6`, 5)); return;
    }
    // Im Steuerhaus: Alle winken herein, niemand steht am Rad, voraus wächst ein Fels
    const t = f - CUT, wi = 3 * Math.sin(f * 0.06), fels = 0.2 + 1.15 * Math.pow(anteil(t, 0, 118), 1.7), merkt = t > 78;
    let s = `<g transform="rotate(${r1(wi)} 960 430)">` + wasser("p35e", f, 430, { x0: -200, x1: 2120, a: 6, l: 90, v: 0.8, reihen: 3, abstand: 46, unten: 1300 });
    s += am(960, 446, `<g transform="scale(${r1(fels * 100) / 100})">` + vieleck("M-190,10L-150,-90L-110,-80L-60,-230L-20,-210L30,-270L80,-150L120,-160L190,10Z", WEISS, 5 / fels) + strich("M-60,-230L-40,-120L-70,-50M30,-270L20,-160L60,-70M120,-160L110,-60", 3.6 / fels) + strich(`M-220,14q30,-14 60,0t60,0t60,0t60,0t60,0t60,0t60,0`, 4.4 / fels) + "</g>") + "</g>";
    s += vieleck("M960,470Q1210,540 1440,760H480Q710,540 960,470Z", PAPIER, 6) + strich("M960,470V760M890,496L700,760M1030,496L1220,760", 3.4) + strich("M960,472V330", 6) + vieleck(`M960,332q30,${r1(-8 + 5 * Math.sin(f * 0.4))} 60,0t50,4v36q-26,-8 -52,0t-58,-4Z`, "url(#p35e)", 4);
    s += ["a", "b", "c"].map((q, i) => { const k = (f / 3 + i * 4) % 12, n = k < 6 ? k : 11 - k; return da("p35-deck" + q, merkt ? "starr" : "winkt", merkt ? 0 : n, [730, 965, 1190][i], [652, 634, 652][i] - (merkt ? huepf(t, 78, 10, 22) : 5 * Math.abs(Math.sin(f * 0.2 + i)))); }).join(""); setze(this.aussicht, s);
    // Rahmen, Pult, Mütze am Haken, rutschende Tasse
    const kipp = 9 * Math.sin(f * 0.06 + 0.5), tx = 1370 + 90 * Math.sin(f * 0.06 - 0.6);
    setze(this.haus, vieleck("M-20,-20H1940V1100H-20ZM150,130V690H640V130ZM690,130V690H1230V130ZM1280,130V690H1770V130Z", WEISS, 6).replace("<path", '<path fill-rule="evenodd"') + strich("M-20,90H1940M60,90V1100M1860,90V1100", 4) + vieleck("M-20,770H1940V1100H-20Z", WEISS, 6) + vieleck("M-20,770L120,724H1800L1940,770Z", "url(#p35e)", 5) +
      kreis(330, 890, 74, PAPIER, 6) + strich(`M330,890L${r1(330 + 54 * Math.sin(dreh * 0.6))},${r1(890 - 54 * Math.cos(dreh * 0.6))}M330,824v12M330,944v12M264,890h12M384,890h12`, 5) + vieleck("M500,960V850H580V960Z", PAPIER, 5) + strich("M540,900V826", 8) + kreis(540, 818, 13, "url(#p35e)", 5) + strich("M1500,850h240M1500,890h240M1500,930h160", 5) +
      am(tx, 752, vieleck("M-26,-52H26L20,0H-20Z", WEISS, 5) + strich("M26,-42q26,4 -4,28", 5) + strich(`M-10,-66q-8,-12 0,-24M8,-66q-8,-12 0,-24`, 3.6)) + strich("M1700,40v26a12,12 0 0 0 24,0", 6) + `<g transform="rotate(${r1(kipp)} 1712 76)">${vieleck("M1604,122Q1622,74 1712,78Q1802,74 1820,122L1782,150H1642Z", WEISS, 5) + vieleck("M1642,150H1782V180H1642Z", "url(#p35e)", 5) + vieleck("M1642,180H1782Q1796,206 1812,212Q1712,196 1612,212Q1628,206 1642,180Z", INK, 4) + strich("M1712,104V140M1700,112H1724M1696,128Q1712,150 1728,128", 4.4)}</g>`);
    setze(this.rad, vieleck("M910,1100L930,830H990L1010,1100Z", WEISS, 6) + this.steuer(960, 830, 176, dreh * 1.6, 7));
  }
};

/* ---- 395 Floß aus Resten ------------------------------------------------------------- */
const p35floss = {
  n: 264,
  baue(svg) {
    svg.innerHTML = blatt0("p35f", "<g></g>"); const w = svg.lastElementChild;
    w.setAttribute("transform", "translate(-10 -88) scale(1.22)"); w.innerHTML = wolke(520, 150, 300) + wolke(1330, 210, 300) + vieleck("M1200,640Q1420,520 1600,590T1960,560V660H1200Z", WEISS, 4) + strich("M560,640H1200", 4);
    this.fern = neu(w, ""); this.floss = neu(w, ""); this.nah = neu(w, "");
    neu(w, vieleck("M-20,720H590L620,752V1100H-20Z", PAPIER, 6) + vieleck("M590,720L620,752V1100H560V744Z", "url(#p35f)", 5) + strich("M60,790h70M260,820h90M420,780h50", 3.4));
    // Was am Ufer liegt und liegen bleibt
    neu(w, am(110, 720, vieleck("M-90,0V-86H40V0Z", WEISS, 5) + strich("M-90,-43H40M-60,-86V0M10,-86V0", 4) + `<g transform="translate(-30 -86) rotate(8)">${strich("M-50,0V-140M-50,-62H40M40,-62V0M-50,-140H-10M-50,-104H-16M-16,-140V-62", 9)}${strich("M-50,0V-140M-50,-62H40M40,-62V0", 3, WEISS)}</g>`));
    this.haufen = neu(w, ""); this.fig = neu(w, ""); this.flug = neu(w, ""); this.gischt = neu(w, "");
  },
  fass: () => vieleck("M-104,-62Q0,-88 104,-62V62Q0,88 -104,62Z", WEISS, 6) + strich("M-66,-70V70M66,-70V70M-54,-72V72M54,-72V72M-100,-24H-66M100,-24H66M-54,-26H54M-54,22H54M-100,22H-66M100,22H66", 4.4),
  platte: () => vieleck("M-300,-16H300V16H-300Z", WEISS, 6) + strich("M-280,0h120M-120,4h180M100,-2h150", 3.4) + vieleck("M-250,16H-214L-222,44H-242ZM250,16H214L222,44H242Z", "url(#p35f)", 4.4),
  tuer: () => vieleck("M-92,-370H92V0H-92Z", WEISS, 6) + rechteck(-62, -336, 124, 120, "url(#p35f)", 4.4) + rechteck(-62, -186, 124, 150, WEISS, 4.4) + kreis(66, -196, 10, INK, 2) + strich("M-92,-320h-10v40h10M-92,-90h-10v40h10", 4),
  zeige(f) {
    // Drei Würfe: [ab, Flug bis, Ort im Haufen, Drehung dort, Ziel]
    const T = [[26, 58], [70, 100], [112, 142]], X0 = 1010, SP = 196, LAND = 214, z = 2, X = 440;
    const los = weg(f, 224, 40) * 90, x = X0 + los, feder = (ab, a) => f < ab ? 0 : a * Math.exp(-(f - ab) / 11) * Math.cos((f - ab) * 0.42);
    const tief = -feder(T[0][1], 60) * 0 + (f >= T[0][1] ? 10 : 0) + (f >= T[1][1] ? 14 : 0) + (f >= LAND ? 12 : 0) + feder(T[0][1], 46) + feder(T[1][1], 26) + feder(T[2][1], 26) + feder(LAND, 74), kipp = feder(T[1][1], 7) + feder(T[2][1], -6) + feder(LAND, -9) + 1.4 * Math.sin(f * 0.1), Y = 736 + tief + 4 * Math.sin(f * 0.1);
    const oben = i => [["fass", 200, 648, 0], ["platte", 74, 424, -80], ["tuer", 330, 712, -7]][i], ziel = i => [[x, Y - 12, 0], [x, Y - 92, 0], [x - 110, Y - 108, 0]][i];
    let ha = "", fl = "", fo = ""; for (const i of [2, 1, 0].reverse()) {
      const [a, b] = T[i], [n, hx, hy, hw] = oben(i), g = this[n]();
      if (f < a) ha = am(hx, hy, g, ` rotate(${hw})`) + ha;
      else if (f < b) { const mi = i === 2 ? 185 : 0, u = anteil(f, a, 12), v = anteil(f, b - 16, 16), kopf = [X + 30, 720 - 116 * z - 60 + mi], e = haus(u), zi = ziel(i), px = v ? mische(kopf[0], zi[0], v) : mische(hx, kopf[0], e), py = v ? mische(kopf[1], zi[1], v * v) - 170 * Math.sin(Math.PI * v) * (1 - v * 0.4) : mische(hy, kopf[1], e) - 60 * Math.sin(Math.PI * u), wi = v ? mische(i === 1 ? 4 : 0, [180, 360, 360][i], v) : mische(hw, i === 1 ? 4 : 0, e); fl += i === 2 ? am(px, py - 185, am(0, 185, g), ` rotate(${r1(v ? wi : wi)})`) : am(px, py, g, ` rotate(${r1(wi)})`); }
    }
    setze(this.haufen, ha); setze(this.flug, fl); const an = i => f >= T[i][1], band = f >= 150;
    const kn = Math.min(1, anteil(f, 150, 26)); let seilt = ""; if (band) { const n = Math.ceil(kn * 4); for (let i = 0; i < n; i++) { const y = -118 + 0 - i * 15; seilt += strich(`M-208,${y}L-12,${y - 10}`, 15) + strich(`M-208,${y}L-12,${y - 10}`, 8, GRUEN); } if (kn >= 1) seilt += am(-110, -150, ["M0,0q-50,-46 -66,-8q0,24 66,8q50,-46 66,-8q0,24 -66,8M0,0l-30,44M0,0l34,40"].map(d => strich(d, 14) + strich(d, 7, GRUEN)).join("")); }
    // Figur
    const k = "p35-bastler", ab = SP, u = anteil(f, ab, LAND - ab), auf = f >= LAND; const plan = [[0, "steht"], [10, "hebt", 0, 9]]; let n = "schaut", i = 0;
    if (f < 12) n = "schaut"; else if (f < T[0][0] - 6) n = "idee", i = (f - 12) / 2; else { for (const [a, b] of T) { if (f >= a - 6 && f < a) n = "steht", i = 0; if (f >= a && f < a + 9) n = "hebt", i = (f - a) / 1.5; if (f >= a + 9 && f < b - 16) n = "traegt", i = 0; if (f >= b - 16 && f < b + 6) n = "wirft", i = (f - b + 16) / 1.5; if (f >= b + 6) n = "schaut", i = 0; } if (f >= 150 && f < 178) n = "knotet", i = (f / 5) % 2; }
    let fx = X, fy = 712; const kn0 = 150; if (f >= 178 && f < SP) { n = "geht"; i = schritt((f - 178) * 4.4, z); fx = X + (f - 178) * 4.4; } if (f >= SP) { const s = X + 18 * 4.4; fx = mische(s, x + 90, u); fy = mische(712, Y - 104, u) - 4 * 120 * u * (1 - u); n = u < 1 ? "huepft" : f < LAND + 8 ? "hockt" : f < LAND + 26 ? "schwankt" : "froh"; i = n === "schwankt" ? 2 + 2.2 * Math.sin((f - LAND) * 0.5) : (f - LAND - 26) / 2; }
    // Das Seil zieht die Person vom Ufer aus fest
    let zug_ = ""; if (f >= 150 && f < 178) { const h = haende(k, n, i), p = [X + (h[0][0] + h[1][0]) / 2 + 10, 712 + (h[0][1] + h[1][1]) / 2]; zug_ = strich(seil(p, [x - 205, Y - 130], 10 + 10 * Math.sin(f * 0.6)), 13) + strich(seil(p, [x - 205, Y - 130], 10 + 10 * Math.sin(f * 0.6)), 6, GRUEN); }
    setze(this.fern, wasser("p35f", f, 690, { x0: 560, a: 7, l: 110, v: 0.9, reihen: 1 }));
    const fg = da(k, n, i, fx, fy); setze(this.floss, am(x, Y, `<g transform="rotate(${r1(kipp)})">` + (an(0) ? am(0, -12, this.fass()) : "") + (an(2) ? am(-110, -108, this.tuer()) : "") + (an(1) ? am(0, -92, this.platte()) : "") + seilt + (auf ? am(90, -106, figur(k, n, i)) : "") + "</g>"));
    setze(this.nah, wasser("p35f", f + 50, 744, { x0: 590, a: 9, l: 140, v: 1.4, reihen: 4 }) + (f >= T[0][1] ? strich(`M${r1(x - 190)},${r1(756)}q40,14 80,0M${r1(x + 110)},756q40,14 80,0`, 4) : "") + (f > 230 ? strich(`M${r1(x - 330)},752h-70M${r1(x - 320)},772h-110`, 4) : ""));
    setze(this.fig, (auf ? "" : fg) + zug_); setze(this.gischt, spritzer(X0 - 120, 736, (f - T[0][1]) / 22, 1.3, 6) + spritzer(X0 + 120, 736, (f - T[0][1]) / 22, 1.3, 6) + spritzer(X0 - 280, 740, (f - T[1][1]) / 18, 0.8) + spritzer(X0 + 280, 740, (f - T[1][1]) / 18, 0.8) + spritzer(X0 - 190, 740, (f - LAND) / 22, 1.4) + spritzer(X0 + 230, 740, (f - LAND) / 22, 1.4));
  }
};

/* ---- 404 Netz mit großen Maschen ---------------------------------------------------- */
const p35maschen = {
  n: 264,
  baue(svg) {
    svg.innerHTML = blatt0("p35g", "<g></g>"); const w = svg.lastElementChild;
    w.innerHTML = wolke(250, 110, 260); this.wasser = neu(w, ""); this.hinten = neu(w, ""); this.netz = neu(w, ""); this.vorn = neu(w, ""); this.boot = neu(w, ""); this.tafel = neu(w, "");
    // Kleine Fische: Schwarm in Reihen; große: drei, sie bleiben hängen
    this.K = Array.from({ length: 34 }, (_, i) => ({ x: -140 - 74 * i + 50 * zufall(i), y: 520 + 430 * zufall(i * 3 + 1), g: 0.8 + 0.4 * zufall(i + 7), v: 9 + 2 * zufall(i + 20), h: i % 2 }));
    this.G = [{ ab: 30, x: 838, y: 600 }, { ab: 64, x: 1010, y: 780 }, { ab: 98, x: 790, y: 870 }];
  },
  fisch(g, s, w = 4) { const k = 34 * g, fl = 8 * g * s; return vieleck(`M${r1(-k)},0Q${r1(-k * 0.2)},${r1(-k * 0.66)} ${r1(k)},0Q${r1(-k * 0.2)},${r1(k * 0.66)} ${r1(-k)},0L${r1(-k * 1.6)},${r1(-k * 0.42 + fl)}V${r1(k * 0.42 + fl)}Z`, WEISS, w) + `<circle cx="${r1(k * 0.5)}" cy="${r1(-k * 0.1)}" r="${r1(k * 0.09 + 1.2)}"/>`; },
  gross(g, s, auf = 0) { const k = 34 * g; return vieleck(`M${r1(-k * 0.1)},${r1(-k * 0.5)}L${r1(-k * 0.42)},${r1(-k * 0.86)}L${r1(k * 0.3)},${r1(-k * 0.42)}Z`, "url(#p35g)", 5) + this.fisch(g, s, 6) + strich(`M${r1(k * 0.22)},${r1(-k * 0.3)}q${r1(k * 0.16)},${r1(k * 0.28)} 0,${r1(k * 0.56)}M${r1(-k * 0.3)},${r1(-k * 0.2)}q${r1(k * 0.1)},${r1(k * 0.1)} 0,${r1(k * 0.2)}M${r1(-k * 0.05)},${r1(-k * 0.1)}q${r1(k * 0.1)},${r1(k * 0.1)} 0,${r1(k * 0.2)}`, 4) + (auf ? kreis(k * 0.5, -k * 0.1, k * 0.13, WEISS, 4) + kreis(k * 0.52, -k * 0.1, k * 0.05, INK, 1) : ""); },
  zeige(f) {
    const zieh = sanft(f, 150, 60), hub = -150 * zieh, wi = 1.6 * Math.sin(f * 0.07), hy = 5 * Math.sin(f * 0.07 + 1);
    setze(this.wasser, wasser("p35g", f, 340, { a: 9, l: 140, v: 1, reihen: 10, abstand: 70, dicht: 0.7 }));
    // Netz: Rauten zwischen zwei Seilen; hängt durch, beult an den großen Fischen aus
    const X0 = 640, X1 = 1220, Y0 = 440, Y1 = 960, N = 5, M = 5, P = (i, j) => { const u = i / N, v = j / M; let x = mische(X0 + 40 * v, X1 - 40 * v, u) + 26 * Math.sin(f * 0.06 + v * 3) * v, y = mische(Y0, Y1, v) + 60 * Math.sin(Math.PI * u) * v + hub; for (const g of this.G) if (f > g.ab + 26) { const d = Math.hypot(x - g.x, y - hub - g.y), k = Math.exp(-d * d / 26000) * (12 + 26 * Math.exp(-(f - g.ab - 26) / 8)); x += k; } return [x, y]; };
    let d = ""; for (let i = 0; i <= N; i++) for (let j = 0; j < M; j++) for (const e of [-0.5, 0.5]) { const a = j % 2 ? i + 0.5 : i, b = a + e; if (a < 0 || a > N || b < 0 || b > N) continue; d += linie(P(a, j), P(b, j + 1)); }
    const rand = [[0, 0], [N, 0]].map(q => P(...q)), saum = Array.from({ length: 11 }, (_, i) => P(i * N / 10, M)), links = Array.from({ length: M + 1 }, (_, j) => P(0, j)), rechts = Array.from({ length: M + 1 }, (_, j) => P(N, j));
    setze(this.netz, strich(d, 9) + strich(d, 4, WEISS) + strich(linie(...links) + linie(...rechts) + linie(P(0, 0), P(N, 0)), 7) + strich(linie(...saum), 7) + saum.filter((_, i) => i % 2 === 0).map(p => rechteck(p[0] - 9, p[1] - 7, 18, 20, "url(#p35g)", 4)).join("") + strich(`M740,${r1(330 + hy)}L${ecken([rand[0]])}M1160,${r1(330 + hy)}L${ecken([rand[1]])}`, 6));
    // Kleine Fische schlüpfen durch, die Hälfte vor, die Hälfte hinter dem Netz
    const kl = h => this.K.map((q, i) => { if (q.h !== h) return ""; const x = ((q.x + q.v * f + 2400) % 2700) - 220, y = q.y + 24 * Math.sin(f * 0.08 + i), enge = Math.exp(-Math.pow((x - 930) / 300, 2)); return am(x, y, this.fisch(q.g * (1 - 0.12 * enge), Math.sin(f * 0.9 + i)), ` rotate(${r1(8 * Math.cos(f * 0.08 + i))})`); }).join("");
    const gr = this.G.map((g, i) => { const u = anteil(f, g.ab, 26), stoss = f > g.ab + 26 ? 24 * Math.exp(-(f - g.ab - 26) / 8) * Math.cos((f - g.ab - 26) * 0.6) : 0, x = mische(-200, g.x - 40, u * (1.4 - 0.4 * u)) + stoss, zappel = f > g.ab + 26 ? 5 * Math.sin(f * 0.7 + i) : 0; return am(x, g.y + (f > 150 ? hub : 0) + 8 * Math.sin(f * 0.1 + i), this.gross(2.9 - i * 0.25, Math.sin(f * 0.7 + i), f > g.ab + 26), ` rotate(${r1(zappel)})`); }).join("");
    setze(this.hinten, kl(0) + gr); setze(this.vorn, kl(1));
    // Boot: eine Person am Netz, eine mit Klemmbrett
    const notiz = this.G.map(g => g.ab + 34), sch = notiz.some(t => f >= t && f < t + 16), [nm, i] = f < 150 ? ["haelt", 0] : ["zieht", (f - 150) / 3 % 6 < 6 ? (f < 210 ? 5 * Math.abs(Math.sin((f - 150) * 0.16)) : 3) : 0], nn = f >= 220 ? ["froh", 0] : sch ? ["schreibt", (f / 3) % 4] : ["schaut", 0], h = haende("p35-fischer", nm, i), z = haende("p35-schreiber", ...nn), B = nn[0] === "froh" ? [z[0][0], z[0][1]] : [z[1][0] - 8, z[1][1] - 6];
    setze(this.boot, `<g transform="translate(950 ${r1(330 + hy)}) rotate(${r1(wi)})">` + am(-130, -26, figur("p35-fischer", nm, i) + strich(seil([(h[0][0] + h[1][0]) / 2 + 6, (h[0][1] + h[1][1]) / 2], [-100, 0], 6) + `M${r1((h[0][0] + h[1][0]) / 2 + 6)},${r1((h[0][1] + h[1][1]) / 2)}L300,20`, 5)) + am(140, -26, figur("p35-schreiber", ...nn) + am(B[0], B[1], vieleck("M-26,-34H22L26,24H-22Z", PAPIER, 4.4) + rechteck(-12, -42, 22, 12, "url(#p35g)", 3.6) + strich("M-12,-16H12M-11,-4H13M-10,8H8", 3))) + rumpf(620, 74) + "</g>" + strich(`M560,${r1(352 + hy)}q40,12 80,0M1240,${r1(352 + hy)}q50,12 100,0`, 4));
    // Die Notiz, groß: nur der große Fisch bekommt Striche
    const a = weg(f, 52, 14); let t = ""; if (a > 0) {
      let st = ""; notiz.forEach((q, k) => { const u = anteil(f, q, 8); if (u) st += strich(`M${204 + k * 40},50L${r1(204 + k * 40 - 8 * u)},${r1(50 + 74 * u)}`, 9); });
      const klein = weg(f, 206, 12), hk = anteil(f, 224, 10); t = am(1330, 40, `<g transform="scale(${r1(a * 100) / 100})">` + vieleck("M0,0H500V300H60L-40,352L0,270Z", WEISS, 6) + rechteck(200, -22, 100, 36, "url(#p35g)", 5) + am(110, 92, this.gross(1.75, 0)) + st + strich("M30,166H470", 4) + am(96, 226, this.fisch(0.9, 0)) + (klein ? strich(`M210,226H${r1(210 + 90 * klein)}`, 9) : "") + (hk ? strich(hk < 0.4 ? `M380,92l${r1(26 * hk / 0.4)},${r1(28 * hk / 0.4)}` : `M380,92l26,28l${r1(52 * (hk - 0.4) / 0.6)},${r1(-64 * (hk - 0.4) / 0.6)}`, 24) + strich(hk < 0.4 ? `M380,92l${r1(26 * hk / 0.4)},${r1(28 * hk / 0.4)}` : `M380,92l26,28l${r1(52 * (hk - 0.4) / 0.6)},${r1(-64 * (hk - 0.4) / 0.6)}`, 14, GRUEN) : "") + "</g>"); }
    setze(this.tafel, t);
  }
};

/* ---- 432 Dosentelefon zwischen Inseln --------------------------------------------------- */
const p35dose = {
  n: 255,
  baue(svg) {
    svg.innerHTML = blatt0("p35h", "<g></g>"); const w = svg.lastElementChild;
    const palme = (x, y, m) => am(x, y, vieleck("M-12,0Q-4,-130 34,-250L52,-244Q22,-130 18,0Z", WEISS, 5) + strich("M-9,-40l24,4M-4,-90l26,6M6,-140l26,8M18,-190l24,8", 4) + ["M42,-250Q120,-330 190,-240Q120,-280 42,-250Z", "M42,-250Q130,-270 160,-160Q110,-230 42,-250Z", "M42,-250Q-40,-340 -120,-250Q-40,-290 42,-250Z", "M42,-250Q-50,-270 -80,-170Q-30,-230 42,-250Z", "M42,-250Q50,-350 130,-350Q70,-320 42,-250Z"].map(d => vieleck(d, "url(#p35h)", 5)).join(""), ` scale(${m} 1)`);
    w.setAttribute("transform", "translate(-153 -128) scale(1.16)"); w.innerHTML = wolke(960, 190, 300); this.fern = neu(w, ""); this.nah = neu(w, "");
    neu(w, palme(150, 730, 1) + palme(1790, 730, -1));
    neu(w, vieleck("M-20,740Q200,700 480,722Q600,734 660,800V1100H-20Z", PAPIER, 6) + vieleck("M1940,740Q1720,700 1440,722Q1320,734 1260,800V1100H1940Z", PAPIER, 6) + strich("M90,780h60M300,770h50M430,790h70M1780,780h60M1560,770h50M1440,792h60", 4));
    this.fig = neu(w, ""); this.schnur = neu(w, ""); this.blasen = neu(w, "");
  },
  dose: (x, y, w, m = 1) => am(x, y, vieleck("M0,-21H48V21H0Z", WEISS, 5) + strich("M9,-21V21M39,-21V21M18,-21V21", 3.4) + `<ellipse cx="0" cy="0" rx="7" ry="21" fill="url(#p35h)" stroke="${INK}" stroke-width="4.4"/>`, ` rotate(${r1(w)}) scale(${m} 1)`),
  sonne: () => kreis(0, 0, 24, WEISS, 6) + strahlen(0, 0, 36, 54, 8, 1, 6),
  zeige(f) {
    const Lx = 440, Rx = 1480, Y = 742, z = 2.2, WURF = 80, FANG = 106, STRAFF = 122, SPR = 142, DA = 176;
    setze(this.fern, wasser("p35h", f, 640, { a: 8, l: 110, v: 1, reihen: 2 })); setze(this.nah, wasser("p35h", f + 30, 770, { x0: 500, x1: 1420, a: 14, l: 170, v: 1.8, reihen: 5 }));
    // Links: ruft, hebt die Dose auf, wirft, spricht hinein
    const [ln, li] = haltung([[0, "ruft", 0, 7], [46, "steht"], [56, "hebt", 0, 3], [WURF - 6, "wirft", 0, 2], [FANG, "haelt", 0, 2.4], [SPR, "spricht", 0, 4], [DA + 18, "froh"]], f), l = ln === "ruft" ? Math.floor(f / 7) % 2 : ln === "spricht" ? (f < SPR + 26 ? Math.floor(f / 4) % 4 : 3) : li;
    const [rn, ri] = haltung([[0, "horcht"], [36, "ratlos", 0, 2], [66, "ratlos", 5, -2], [FANG - 12, "faengt", 0, 2], [FANG + 8, "ans", 0, 2], [DA, "froh", 0, 2]], f), sp = f > DA + 4 && f < DA + 26 ? huepf(f, DA + 4, 11, 24) + huepf(f, DA + 15, 11, 16) : 0;
    let fig = da("p35-links", ln, l, Lx, Y) + da("p35-rechts", rn, ri, Rx, Y - sp); setze(this.fig, fig);
    const hl = haende("p35-links", ln, l)[1], hr = haende("p35-rechts", rn, ri), dl = [Lx + hl[0] + 4, Y + hl[1] - (ln === "haelt" || ln === "spricht" || ln === "froh" ? 6 : 0)], hR = rn === "faengt" ? [(hr[0][0] + hr[1][0]) / 2, (hr[0][1] + hr[1][1]) / 2] : hr[0], dr = [Rx + hR[0] + (rn === "faengt" ? -4 : 14), Y - sp + hR[1]];
    let s = ""; const dabei = f >= 62, u = anteil(f, WURF, FANG - WURF), A = [dl[0] + 48, dl[1]], kn = f < WURF ? [Lx + 90, Y - 10] : f < FANG ? [mische(A[0], dr[0] - 48, u), mische(A[1], dr[1], u) - 1100 * u * (1 - u)] : [dr[0] - 48, dr[1]];
    // Schnur: schlaff, fliegt mit, spannt sich, trägt die Welle
    const ton = f >= FANG; let sag = f < WURF ? 0 : f < FANG ? 40 + 150 * u : 190 * (1 - weg(f, FANG + 4, STRAFF - FANG - 4)) + 6; const schw = f > STRAFF ? 16 * Math.exp(-(f - STRAFF) / 7) * Math.cos((f - STRAFF) * 1.3) : 0, v = (f - SPR) / (DA - SPR), wellig = f >= SPR && f <= DA + 2; let d = "";
    if (f >= 62 && f < WURF) { d = `M${r1(A[0])},${r1(A[1])}q30,80 6,${r1((Y - A[1]) * 0.6)}q-30,40 10,34q50,-6 24,-26q-34,-16 -40,10q6,30 60,12`; }
    else if (f >= WURF) { d = "M"; for (let i = 0; i <= 90; i++) { const q = i / 90, x = mische(A[0], kn[0], q), y = mische(A[1], kn[1], q) + (sag * 4 + schw * 4) * q * (1 - q), p = wellig ? (q - v) / 0.1 : 9, e = 34 * Math.exp(-p * p) * Math.sin((q - v) * 95); d += (i ? "L" : "") + r1(x) + "," + r1(y + e); } }
    const gr = f >= STRAFF; if (d) s += strich(d, gr ? 14 : 5) + (gr ? strich(d, 6.4, GRUEN) : ""); if (dabei) s += this.dose(dl[0], dl[1], 0); if (f >= WURF - 0) s += f < FANG ? this.dose(kn[0], kn[1], u * 700 % 360) : this.dose(dr[0], dr[1], 0, -1); else if (dabei) s += this.dose(A[0] + 56, Y - 6, -90);
    const faust = (p, m) => am(p[0] + 22 * m, p[1] + 18, `<path d="M-20,-8Q-18,-22 0,-20Q22,-20 20,-2Q16,14 -2,13Q-20,12 -20,-8Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + strich("M-4,-20v12M8,-19v11", 4)); if (dabei) s += faust(dl, 1); if (f >= FANG) s += faust(dr, -1); setze(this.schnur, s);
    // Rufen verweht über dem Wasser; durch die Schnur kommt das Zeichen an
    let b = ""; if (f < 48) for (let i = 0; i < 4; i++) { const q = f - i * 11; if (q < 0 || q > 30) continue; const k = q / 30, x = 590 + 330 * k, r = 40 + 60 * k, ab = 1 - k; b += `<path d="M${r1(x)},${r1(420 - r)}Q${r1(x + r * 0.6)},420 ${r1(x)},${r1(420 + r)}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${r1(8 + 60 * ab * ab)} ${r1(2 + 50 * k)}"/>`; }
    const bl = (x, y, m, a) => am(x, y, `<g transform="scale(${r1(a * m * 100) / 100} ${r1(a * 100) / 100})">` + vieleck("M0,0L-10,-64H-120V-250H110V-64H40Z", WEISS, 6) + am(-5, -157, this.sonne()) + "</g>"); if (f >= SPR - 4) b += bl(Lx + 96, 384, 1, weg(f, SPR - 4, 10)); if (f >= DA) b += bl(Rx - 60, 384 - sp, -1, weg(f, DA, 10)); if (f >= DA && f < DA + 20) b += strahlen(Rx - 55, 230 - sp, 170, 215, 12, weg(f, DA + 4, 8), 6); setze(this.blasen, b);
  }
};

/* ---- 440 Dampfer im Dorfteich ------------------------------------------------------------ */
const p35dampfer = {
  n: 264,
  baue(svg) {
    svg.innerHTML = blatt0("p35i", "<g></g>"); const w = svg.lastElementChild;
    const haus_ = (x, y, b, h, d) => vieleck(`M${x},${y}V${y - h}H${x + b}V${y}Z`, WEISS, 5) + vieleck(`M${x - 14},${y - h}L${x + b / 2},${y - h - d}L${x + b + 14},${y - h}Z`, "url(#p35i)", 5) + rechteck(x + b * 0.18, y - h * 0.72, b * 0.2, h * 0.3, PAPIER, 4) + rechteck(x + b * 0.6, y - h * 0.62, b * 0.22, h * 0.62, "url(#p35i)", 4);
    const baum = (x, y, g) => strich(`M${x},${y}v${-60 * g}`, 9) + kreis(x, y - 92 * g, 46 * g, WEISS, 5) + strich(`M${x - 18 * g},${y - 100 * g}q${10 * g},${-14 * g} ${20 * g},0M${x},${y - 76 * g}q${10 * g},${-12 * g} ${20 * g},0`, 3.4);
    w.innerHTML = strich("M-20,330H1940", 4) + haus_(60, 372, 170, 110, 80) + baum(290, 372, 1) + haus_(1500, 372, 190, 120, 84) + baum(1450, 366, 0.8) + haus_(1730, 390, 160, 100, 70) + vieleck("M1180,360V180H1270V360Z", WEISS, 5) + vieleck("M1168,180L1225,60L1282,180Z", "url(#p35i)", 5) + kreis(1225, 230, 24, PAPIER, 4) + strich("M1225,230v-15M1225,230l10,6", 4);
    neu(w, `<ellipse cx="960" cy="690" rx="866" ry="262" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><clipPath id="p35it"><ellipse cx="960" cy="690" rx="830" ry="236"/></clipPath><ellipse cx="960" cy="690" rx="830" ry="236" fill="url(#p35il)" stroke="${INK}" stroke-width="5"/>`);
    let st = ""; for (let i = 0; i < 44; i++) { const a = i * PI2 / 44; st += `M${r1(960 + 832 * Math.cos(a))},${r1(690 + 238 * Math.sin(a))}L${r1(960 + 864 * Math.cos(a))},${r1(690 + 260 * Math.sin(a))}`; } neu(w, strich(st, 3.6));
    this.wasser = neu(neu(w, `<g clip-path="url(#p35it)"></g>`).firstElementChild, ""); neu(w, vieleck("M1848,800L1858,770H1890L1900,800Z", "url(#p35i)", 5) + rechteck(1866, 214, 18, 562, WEISS, 5) + vieleck("M1778,214H1900V232H1778Z", WEISS, 5) + strich("M1866,300L1812,232", 8) + kreis(1800, 246, 13, WEISS, 5)); this.schiff = neu(w, ""); this.luft = neu(w, "");
    neu(w, [[60, 960], [110, 985], [1840, 950], [1800, 980], [420, 1010]].map(([x, y]) => strich(`M${x},${y}q-6,-50 -20,-84M${x + 8},${y}v-104M${x + 16},${y}q8,-40 22,-70`, 5) + vieleck(`M${x + 2},${y - 104}h12v-36h-12Z`, "url(#p35i)", 4)).join("")); this.leute = neu(w, "");
  },
  zeige(f) {
    const HIEB = 44, A = 96, cx = 960, cy = 700, KIP = 0.36;
    // Drehung: anfahren, rechts anstoßen, zurück, links anstoßen, noch einmal, steckt fest
    const W0 = 0.235, plan = [[A, 0], [A + 26, W0], [A + 34, W0 * 0.86], [A + 72, -W0], [A + 80, -W0 * 0.86], [A + 112, W0], [A + 119, W0 * 0.9], [A + 126, W0]]; let a = 0; for (let i = 1; i < plan.length; i++) if (f >= plan[i - 1][0]) { const u = anteil(f, plan[i - 1][0], plan[i][0] - plan[i - 1][0]); a = mische(plan[i - 1][1], plan[i][1], i % 2 ? u * u : 1 - (1 - u) * (1 - u)); }
    const stoss = [A + 26, A + 72, A + 112], ruck = stoss.reduce((s, t) => s + (f >= t && f < t + 16 ? 9 * Math.sin((f - t) * 1.6) * (1 - (f - t) / 16) : 0), 0), hieb = f >= HIEB && f < HIEB + 12 ? 6 * Math.sin((f - HIEB) * 1.5) * (1 - (f - HIEB) / 12) : 0, hy = 4 * Math.sin(f * 0.09) + ruck + hieb;
    const ca = Math.cos(a), sa = Math.sin(a), P = (x, y, z) => [cx + x * ca - y * sa, cy + (x * sa + y * ca) * KIP * 1.55 - z + hy];
    const prisma = (pl, z0, z1, fill, oben, w = 5, unten = 1, mal) => { let s = ""; const n = pl.length, seiten = []; for (let i = 0; i < n; i++) { const p = pl[i], q = pl[(i + 1) % n], nx = q[1] - p[1], ny = -(q[0] - p[0]), t = nx * sa + ny * ca; if (t < -0.001) seiten.push([(p[0] + q[0]) * sa + (p[1] + q[1]) * ca, p, q]); } seiten.sort((x, y) => x[0] - y[0]); for (const [, p, q] of seiten) { s += flaeche([P(p[0] * unten, p[1] * unten, z0), P(q[0] * unten, q[1] * unten, z0), P(...q, z1), P(...p, z1)], fill, w); if (mal) s += mal(p, q); } return s + flaeche(pl.map(p => P(...p, z1)), oben, w); };
    const kasten_ = (x0, x1, b) => [[x0, -b], [x0, b], [x1, b], [x1, -b]], rumpfP = [[-690, 0], [-650, -96], [330, -108], [560, -62], [730, 0], [560, 62], [330, 108], [-650, 96]].reverse();
    let s = prisma(rumpfP, 0, 130, WEISS, PAPIER, 6, 0.93, (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); let t = strich(linie(P(p[0], p[1], 104), P(q[0], q[1], 104)), 3.6); const n = Math.floor(L / 95); for (let i = 0; i < n; i++) { const v = (i + 0.5) / n, m = P(mische(p[0], q[0], v) * 0.965, mische(p[1], q[1], v) * 0.965, 62); t += kreis(...m, 11, "url(#p35i)", 4); } return t + flaeche([P(p[0] * 0.93, p[1] * 0.93, 0), P(q[0] * 0.93, q[1] * 0.93, 0), P(q[0] * 0.94, q[1] * 0.94, 18), P(p[0] * 0.94, p[1] * 0.94, 18)], "url(#p35i)", 4); });
    const fen = (z, b, h, n) => (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / n)); let t = ""; for (let i = 0; i < m; i++) { const v = (i + 0.5) / m, d = b / L / 2, e = k => [mische(p[0], q[0], k), mische(p[1], q[1], k)]; t += flaeche([P(...e(v - d), z), P(...e(v + d), z), P(...e(v + d), z + h), P(...e(v - d), z + h)], "url(#p35i)", 3.6); } return t; };
    s += prisma(kasten_(-470, 330, 66), 130, 200, WEISS, PAPIER, 5, 1, fen(150, 40, 30, 78)) + prisma(kasten_(-400, 190, 50), 200, 262, WEISS, PAPIER, 5, 1, fen(218, 34, 26, 78)) + prisma(kasten_(210, 310, 56), 200, 282, WEISS, "url(#p35i)", 5, 1, fen(226, 40, 34, 60));
    const schlot = x => { const u = P(x, 0, 262), o = P(x + 0, 0, 420); return vieleck(`M${r1(u[0] - 38)},${r1(u[1])}L${r1(o[0] - 34)},${r1(o[1])}H${r1(o[0] + 34)}L${r1(u[0] + 38)},${r1(u[1])}A38,13 0 0 1 ${r1(u[0] - 38)},${r1(u[1])}Z`, WEISS, 5) + vieleck(`M${r1(o[0] - 34)},${r1(o[1])}h68v44a35,12 0 0 1 -69,0Z`, "url(#p35i)", 5) + `<ellipse cx="${r1(o[0])}" cy="${r1(o[1])}" rx="34" ry="11" fill="${INK}" stroke="${INK}" stroke-width="4"/>`; };
    const reihe = a < 0 ? [-320, -140, 40] : [-320, -140, 40]; let rauch = ""; if (f > 60) for (const x of reihe) for (let i = 0; i < 3; i++) { const alt = f - 60, v = (alt * 0.017 + i / 3 + (x + 400) * 0.0007) % 1; if (v * 58 > alt) continue; const o = P(x, 0, 420); rauch += wolke(o[0] + 60 * v + 14 * Math.sin(v * 6 + i), o[1] - 20 - 230 * v, 52 + 100 * v, 5); }
    s += rauch + reihe.map(schlot).join("");
    // Mast mit Flagge, Wimpelleinen
    const mu = P(470, 0, 130), mo = P(470, 0, 400), hk = P(-600, 0, 130), ho = P(-600, 0, 320), fl = i => 7 * Math.sin(f * 0.35 + i); s += strich(linie(mu, mo) + linie(hk, ho), 7) + vieleck(`M${r1(mo[0])},${r1(mo[1])}q34,${r1(-10 + fl(0))} 66,0t62,${r1(fl(1))}v62q-30,${r1(8 - fl(0))} -62,0t-66,0Z`, GRUEN, 5);
    const leine = (p, q, n) => { let t = strich(seil(p, q, 24), 3.4); for (let i = 1; i < n; i++) { const v = i / n; const x = mische(p[0], q[0], v), y = mische(p[1], q[1], v) + 96 * v * (1 - v); t += vieleck(`M${r1(x - 12)},${r1(y)}h24l${r1(-12 + fl(i) * 0.6)},28Z`, i % 2 ? WEISS : "url(#p35i)", 3.4); } return t; }; s += leine(mo, P(725, 0, 134), 7) + leine(ho, P(-320, 0, 400), 7) + leine(P(40, 0, 400), mo, 9);
    // Taufe: Flasche schwingt am Seil gegen den Bug
    const bug = P(640, 40, 90), gal = [1800, 262]; if (f < HIEB) { const th = mische(0.62, 0.0, Math.pow(anteil(f, 16, HIEB - 16), 2)), L = Math.hypot(gal[0] - bug[0], gal[1] - bug[1]), w0 = Math.atan2(bug[1] - gal[1], bug[0] - gal[0]), p = [gal[0] + L * Math.cos(w0 - th), gal[1] + L * Math.sin(w0 - th)]; s += strich(linie(gal, p), 4.4) + am(...p, vieleck("M-13,0V54Q-13,64 0,64Q13,64 13,54V0L6,-14V-40H-6V-14Z", WEISS, 4.6) + rechteck(-13, 18, 26, 22, "url(#p35i)", 3.6), ` rotate(${r1((w0 - th) * 180 / Math.PI - 90 + 20)})`); } else { const e = 1 - sanft(f, HIEB + 4, 26); if (e > 0.02) s += strich(seil(gal, [1786 + 14 * Math.sin(f * 0.12), mische(334, 640, e)], 4 * e), 4.4); }
     const u = (f - HIEB) / 20; if (u > 0 && u < 1) { s += strahlen(...bug, 30, 30 + 90 * Math.sin(Math.PI * u), 12, 1, 6) + spritzer(...bug, u, 1.4, 9); for (let i = 0; i < 7; i++) { const q = i * 0.9; s += am(bug[0] + 150 * u * Math.cos(q), bug[1] + 150 * u * Math.sin(q) + 160 * u * u, vieleck("M-9,-8L10,-3L-3,11Z", WEISS, 3.6), ` rotate(${r1(u * 400 + i * 50)})`); } }
    setze(this.schiff, s);
    // Wasser: Ringe, Schrauben, Schwall über den Rand
    let r = ""; for (let i = 0; i < 44; i++) { const x = 160 + 1600 * zufall(i), y = 480 + 440 * zufall(i + 60); r += `M${r1(x + 8 * Math.sin(f * 0.06 + i))},${r1(y)}q10,-7 20,0t20,0`; } if (f > A) for (let k = 0; k < 3; k++) { const v = ((f - A) * 0.02 + k / 3) % 1; r += `M${r1(cx - 760 - 0 * v)},${r1(690)}`; } const wasserring = [0, 1].map(k => { const v = (f * 0.012 + k / 2) % 1; return `<ellipse cx="960" cy="716" rx="${r1(690 + 130 * v)}" ry="${r1(110 + 120 * v)}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-dasharray="60 34"/>`; }).join("");
    setze(this.wasser, strich(r, 3.4) + wasserring); const l = stoss.map((t, i) => { const q = (f - t) / 26, sgn = i % 2 ? -1 : 1, b = [cx + 712 * Math.cos(W0), cy + 712 * Math.sin(W0) * KIP * 1.55 * sgn], h = [cx - 676 * Math.cos(W0), cy - 676 * Math.sin(W0) * KIP * 1.55 * sgn]; return q > 0 && q < 1 ? spritzer(...b, q, 1.6, 9) + spritzer(...h, q, 1.6, 9) + strahlen(...b, 40, 100, 9, Math.min(1, q * 4) * (q < 0.5 ? 1 : 0) || 0.01, 6) + strahlen(...h, 40, 100, 9, Math.min(1, q * 4) * (q < 0.5 ? 1 : 0) || 0.01, 6) : ""; }).join(""); setze(this.luft, l);
    const [tn, ti] = haltung([[0, "steht"], [HIEB - 4, "wirft", 0, 2], [A - 18, "wirft", 5, -2], [A + 124, "dreht", 0, 3], [A + 138, "ratlos", 0, 2]], f), kl = f >= HIEB && f < A + 24; setze(this.leute, da("p35-taufe", tn, ti, 690, 1062 - (tn === "wirft" ? huepf(f, HIEB, 12, 20) : 0)) + (f < A + 26 ? da("p35-gast", "klatscht", kl ? Math.floor(f / 4) % 2 : 0, 900, 1066) : da("p35-gast", "schreckt", (f - A - 26) / 2, 900, 1066 - huepf(f, A + 26, 10, 22))));
  }
};

/* ---- 457 Muschel am Ohr ----------------------------------------------------------------- */
const p35muschel = {
  n: 246,
  baue(svg) {
    svg.innerHTML = blatt0("p35j", "<g></g>"); const w = svg.lastElementChild; this.g = ["himmel", "hinten", "fig", "vorn", "luft"].map(n => (this[n] = neu(w, "")));
    // Häuserzeile als Höhenzug: Stützstellen alle 8 Bildpunkte
    this.H = []; let x = -40, i = 0; while (x < 1960) { const b = 150 + 90 * zufall(i), h = 190 + 150 * zufall(i + 30), art = i % 3; this.H.push([x, b, h, art]); x += b; i++; }
    this.hoehe = q => { for (const [x, b, h, a] of this.H) if (q >= x && q < x + b) { const v = (q - x) / b; return h + (a === 0 ? 70 * (1 - Math.abs(2 * v - 1)) : a === 1 ? (v > 0.7 && v < 0.84 ? 46 : 0) : 60 * v); } return 200; };
  },
  zeige(f) {
    const FX = 960, FY = 1080, k = "p35-ohr", START = 70, flut = weg(f, START + 14, 90), hebt = Math.min(1, anteil(f, START, 100)), wank = Math.sin(f * 0.055), front = (f - START) * 15;
    // Die Zeile wird zur Dünung: von der Figur nach außen
    const u = x => { const v = Math.min(Math.max((front - Math.abs(x - FX)) / 420, 0), 1); return v * v * (3 - 2 * v); }, B = 640; let d = ""; for (let x = -40; x <= 1960; x += 6) { const v = u(x), y = mische(B - this.hoehe(x), B - 84 - 36 * Math.sin(x * 0.0165 - f * 0.075) - 14 * Math.sin(x * 0.031 - f * 0.11), v); d += (d ? "L" : "M") + x + "," + r1(y); }
    let fe = ""; for (const [x, b, h, a] of this.H) { const m = x + b / 2, v = u(m); if (v > 0.02) continue; for (let r = 0; r < Math.floor((h - 40) / 74); r++) for (let c = 0; c < 2; c++) fe += rechteck(x + b * (0.2 + 0.36 * c), B - h + 30 + r * 74, b * 0.22, 40, "url(#p35j)", 4); fe += strich(`M${r1(x + b)},${r1(B - Math.min(h, 190))}V${B}`, 4); }
    let reg = ""; for (let i = 0; i < 46; i++) { const x = 1960 * zufall(i), y = ((zufall(i + 80) * 700 + f * 16) % 760) - 60; if (u(x) < 0.05 && y < 620) reg += `M${r1(x)},${r1(y)}l-7,34`; }
    setze(this.himmel, wolke(300, 90, 280) + wolke(1560, 80, 320) + strich(reg, 3.6)); const nass = flut > 0;
    // Boote tauchen hinter der Dünung auf
    const boot = (x, g, ab, m) => { const v = weg(f, ab, 40), xx = x + (f - ab) * 0.7 * m, y = B - 84 - 36 * Math.sin(xx * 0.0165 - f * 0.075); return v <= 0 ? "" : am(xx, y + 200 * g * (1 - v) + 10, strich("M0,-30V-210", 7) + vieleck("M8,-202Q84,-120 88,-60H8Z", WEISS, 5) + vieleck("M-8,-184Q-48,-110 -58,-60H-8Z", "url(#p35j)", 5) + rumpf(180, 34), ` scale(${g * m} ${g}) rotate(${r1(5 * Math.sin(f * 0.07 + x))})`); };
    setze(this.hinten, (f > 128 ? boot(330, 1, 130, 1) + boot(1600, 0.8, 146, -1) : "") + `<path d="${d}V1100H-40Z" fill="${f > START + 60 ? "url(#p35jl)" : WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + (f > START + 60 ? strich(Array.from({ length: 40 }, (_, i) => { const x = (1960 * zufall(i) + f * 1.2) % 1960; return u(x) > 0.95 ? `M${r1(x)},${r1(B - 30 + 170 * zufall(i + 5))}q12,-8 24,0t24,0` : ""; }).join(""), 3.6) : "") + fe + (f < START + 60 ? `<path d="M-40,${B}H1960V1100H-40Z" fill="${PAPIER}" stroke="${INK}" stroke-width="5"/>` : ""));
    // Figur wiegt sich mit den Wellen
    const [nm, i] = f < 24 ? ["schaut", 0] : f < 46 ? ["hebt", (f - 24) / 2.5] : f < START + 22 ? ["lauscht", (f - 48) / 2] : f < START + 40 ? ["zu", (f - START - 22) / 2.6] : ["wiegt", 7 + (4 + 4 * wank - 7) * Math.min(1, (f - START - 40) / 12) + 0.5], hy = 16 * Math.sin(f * 0.075) * flut, fx = FX, fy = FY + 40 - 60 * flut + hy, h = haende(k, nm, i)[1]; setze(this.fig, da(k, nm, i, fx, fy));
    // Muschel in der Hand, davor die Finger
    const am_ = f < 46 ? weg(f, 24, 20) : 1, mx = fx + h[0] - 6, my = fy + h[1] - 14, w0 = mische(-20, -58, am_), lausch = f > 50 && f < START + 60;
    const wind = [[132, 9, 12], [112, 18, 26], [82, 29, 42], [42, 40, 60], [-12, 52, 80]].map(([x, a, b]) => `<ellipse cx="${x}" cy="0" rx="${a}" ry="${b}" fill="${GRUEN}" stroke="${INK}" stroke-width="6"/>` + strich(`M${x + a * 0.35},${-b * 0.78}Q${x + a * 0.85},0 ${x + a * 0.35},${b * 0.78}`, 4)).join("");
    const mu = wind + [-60, -20, 24, 62].map(y => vieleck(`M${r1(-12 + 46 * Math.sqrt(1 - y * y / 6400))},${y - 10}l16,5l-11,12Z`, GRUEN, 4)).join("") + `<path d="M-20,-78Q-74,-60 -74,4Q-72,74 -24,96Q-34,60 -30,20Q-20,-30 -20,-78Z" fill="${WEISS}" stroke="${INK}" stroke-width="5.6" stroke-linejoin="round"/>` + strich("M-32,-50Q-56,-20 -54,20M-42,40Q-46,60 -38,74", 4);
    const hand = am(mx + 34, my + 34, [0, 1, 2].map(q => `<path d="M${-24 + q * 25},36L${-18 + q * 25},${-8 - 5 * (q % 2)}" stroke="${INK}" stroke-width="31" stroke-linecap="round"/><path d="M${-24 + q * 25},36L${-18 + q * 25},${-8 - 5 * (q % 2)}" stroke="${WEISS}" stroke-width="20" stroke-linecap="round"/>`).join(""), ` rotate(${r1(mische(10, -8, am_))})`);
    let t = am(mx + 24, my - 12, mu, ` rotate(${r1(mische(24, -22, am_))})`) + hand; if (lausch) for (let q = 0; q < 3; q++) { const v = ((f - 50) * 0.035 + q / 3) % 1; t += `<path d="M${r1(mx + 90 + 110 * v)},${r1(my - 60 - 70 * v)}Q${r1(mx + 150 + 130 * v)},${r1(my)} ${r1(mx + 90 + 110 * v)},${r1(my + 60 + 70 * v)}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${q % 2 ? "none" : "46 18"}"/>`; }
    // Das Wasser steigt vor der Figur, drei Reihen
    let v = ""; const y0 = mische(1130, 0, 0); [[812, 22, 330, 1.6], [900, 26, 400, 2.6], [1000, 24, 460, 3.8]].forEach(([y, a, l, g], q) => { const hoch = weg(f, START + 24 + q * -8, 70), yy = mische(1150 + q * 40, y, hoch); if (hoch > 0) v += `<path d="${welle(-40, 1960, yy + 8 * Math.sin(f * 0.07 + q), a, l, f * g)}V1120H-500Z" fill="url(#p35jl)" stroke="${INK}" stroke-width="6"/>` + (q < 2 ? "" : ""); });
    if (flut > 0.6) { let z = ""; for (let i = 0; i < 26; i++) { const x = ((1960 * zufall(i) + f * 2) % 1960), y = 850 + 220 * zufall(i + 9); z += `M${r1(x)},${r1(y)}q12,-8 24,0t24,0`; } v += strich(z, 3.6); }
    setze(this.vorn, v); setze(this.luft, t);
  }
};

Object.assign(EFFEKTE, { p35muehle, p35faehre, p35goldwaesche, p35leuchtturm, p35steuermann, p35floss, p35maschen, p35dose, p35dampfer, p35muschel });
}
