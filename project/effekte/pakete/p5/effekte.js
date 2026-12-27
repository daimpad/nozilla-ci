/* Spezialeffekte, Paket 5: Dinge mit Eigenleben. Aufbau: pipeline/LIESMICH.md */
"use strict";
{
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

const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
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
/* Haltungen der Hausfigur, je Seite der Arme: [0] links, [1] rechts im Bild. Gesten stehen höchstens 28 Grad gedreht,
   so liegen beide Ellbogen sichtbar außen neben dem Körper. */
const mal = p => MENSCH.zeichne(p);
const HER = 332, HIN = 28;
const ZUCKT = { arme: [{ winkel: [24, 88], hand: "offen" }, { winkel: [24, 88], hand: "offen" }], mund: "schief", brauen: "hoch", huefte: [0, -.8], kopf: { neig: 6 } };
const RUHT = { arme: [{}, {}], mund: "laecheln", brauen: undefined, augen: undefined, huefte: [0, 0], lehne: 0, kopf: { neig: 0 }, seh: [0, 0] };
const BACKEN = (g, s) => ({ arme: [-1, 1].map(i => ({ zu: [(i * 18 + 5 * s) * g, -77 * g], hand: "offen", lage: "vorn" })) });


/* ---- 13 Endlosformular -------------------------------------------------- */
const RAD5 = Math.PI / 180;
const p5formular = {
  n: 250,
  baue(svg) {
    const s = this.s = 3.3, p = this.p = (r, l, z = 0) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p5f", `<g transform="translate(330 262)"></g>`); const w = svg.lastElementChild;
    w.innerHTML = kasten(-0.6, -0.4, -12, 27, 5.4, 12, s, "url(#p5f)", PAPIER) + strich([0.8, 2.0, 3.2, 4.2].map(l => linie(p(-0.6, l), p(26, l))).join(""), 1.5);
    this.leute = neu(w, ""); neu(w, `<g transform="translate(${ecken([p(0.6, 1.75)]).replace(",", " ")})">${teil("p5-tisch", "p5f")}</g>`);
    this.hinten = neu(w, "<g></g><g></g>"); this.T = 10.2;
    // Wand mit Türöffnung, quer zum Weg
    const T = this.T, d = 0.3, h = 108, A = 0.25, B = 4.4, o = 92;
    neu(w, kasten(T - d, -0.4, 0, d, A + 0.4, h, s, "url(#p5f)") + flaeche([p(T - d, B, 0), p(T - d, A, 0), p(T - d, A, o), p(T - d, B, o)], "none", 3).replace('fill="none"', 'fill="none" opacity="0"') +
      flaeche([p(T - d, A, 0), p(T, A, 0), p(T, A, o), p(T - d, A, o)], "url(#p5f)") + kasten(T - d, B, 0, d, 5 - B, h, s, "url(#p5f)") + flaeche([p(T, A, o), p(T, B, o), p(T, B, h), p(T, A, h)], WEISS) + flaeche([p(T, -0.4, h), p(T, 5, h), p(T - d, 5, h), p(T - d, -0.4, h)], WEISS) + strich(linie(p(T, A, 0), p(T, A, o), p(T, B, o), p(T, B, 0)), 7));
    this.vorn = neu(w, "<g></g><g></g>");
  },
  /* Bahn als Folge von Punkten [r, z] über der Strecke x: Tisch, Kante, Boden */
  ort(x) { const K = 1.75, F = 25 / 29.4; return x < K ? [0.9 + x, 25] : x < K + F ? [0.9 + K, 25 - (x - K) * 29.4] : [0.9 + K + x - K - F, 0.6]; },
  zeige(f) {
    const s = this.s, p = this.p, A = 1.9, B = 3.1, T = this.T;
    const X = 1.55 + 0.05 * weg(f, 0, 10) + (f > 22 ? 0.0022 * Math.min(f - 22, 20) ** 2 + 0.076 * Math.max(f - 42, 0) : 0);   // so weit ist die Rolle
    const stueck = (von, bis) => {
      let g = ""; const K = 1.75, F = 25 / 29.4, kn = [von, K, K + F, bis].filter((x, i, a) => x >= von && x <= bis).sort((a, b) => a - b);
      for (let i = 1; i < kn.length; i++) { if (kn[i] - kn[i - 1] < 1e-3) continue; const a = this.ort(kn[i - 1] + 1e-6), b = this.ort(kn[i] - 1e-6); g += flaeche([p(a[0], A, a[1]), p(b[0], A, b[1]), p(b[0], B, b[1]), p(a[0], B, a[1])], WEISS, 3.4); }
      // Aufdruck: Felder, Zeilen, Kästchen, und wieder ein Feld für die Unterschrift
      let d = "", k = "";
      for (let i = Math.floor(von / 0.42); i * 0.42 < bis; i++) {
        const x = i * 0.42 + 0.2, y = x + 0.24; if (x < von + 0.05 || y > bis - 0.05 || this.ort(x)[1] !== this.ort(y)[1] && !(x > K && y < K + F)) continue;
        const q = (l, x) => { const o = this.ort(x); return p(o[0], l, o[1]); }, art = ((i % 5) + 5) % 5;
        if (art === 4) k += flaeche([q(A + 0.15, x), q(A + 0.15, y), q(B - 0.5, y), q(B - 0.5, x)], PAPIER, 2.2);
        else { d += linie(q(B - 0.42, (x + y) / 2), q(A + 0.15 + 0.3 * zufall(i), (x + y) / 2)); k += flaeche([q(B - 0.12, x + 0.02), q(B - 0.12, y - 0.02), q(B - 0.3, y - 0.02), q(B - 0.3, x + 0.02)], WEISS, 2); }
      }
      return g + strich(d, 2.4) + k;
    };
    const grenze = T - 0.9 + 25 / 29.4;                          // Strecke, bei der die Bahn unter der Tür liegt
    setze(this.hinten.children[0], stueck(0, Math.min(X, grenze))); 
    // Rolle: zwei Kreise in der Ebene r-z, dazwischen der Mantel
    const R = 0.46, o = this.ort(X), faellt = f > 40 && X > 1.6 && X < 2.7, zr = o[1] + (faellt ? 6 : 0) + (X > 2.6 ? 22 * Math.max(0, Math.sin((X - 2.6) * 4)) * Math.exp(-(X - 2.6) * 1.8) : 0), mr = o[0] + (X > 1.75 ? 0.24 : 0), kr = l => Array.from({ length: 28 }, (_, i) => p(mr + R * Math.cos(i * PI2 / 28), l, zr + R * 29.4 * (1 + Math.sin(i * PI2 / 28))));
    const huelle = P => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const k = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), H = []; for (const L of [P, P.slice().reverse()]) { const st = H.length; for (const q of L) { while (H.length >= st + 2 && k(H[H.length - 2], H[H.length - 1], q) <= 0) H.pop(); H.push(q); } H.pop(); } return H; };
    const a = kr(A), b = kr(B), dr = -X / R; let sp = "M"; const S = []; for (let i = 0; i < 40; i++) { const q = i / 40, w = dr + q * 15; S.push(p(mr + R * 0.86 * (1 - q * 0.85) * Math.cos(w), B, zr + R * 29.4 * (1 - 0.86 * (1 - q * 0.85) * Math.sin(w)))); }
    const rolle = flaeche(huelle([...a, ...b]), WEISS, 4.4) + flaeche(b, WEISS, 4) + strich(linie(...S), 2.6);
    const rv = mr > T - 0.2;
    // Die Person steht hinter dem Tisch und setzt den Stift an, da rollt das Blatt schon weg; sie läuft hinter der Rolle her und gibt nach der Tür auf
    const l = 1.3, g = 2.85, von = p(0.45, l), bis = p(12.3, l), ab = 50, lauf = MENSCH.gang(f, { von, bis, ab, g, takt: 8, schritt: 21, blick: 62 }), an = ab + lauf.dauer, ort = i => (i ? bis : von);
    const eile = () => ({ ...lauf, lehne: 7, arme: [lauf.arme[0], { winkel: [58 + 5 * Math.sin(f * PI2 / 16), 22], hand: "faust" }], augen: "gross", brauen: "sorge", mund: "staunen" });
    const M = MENSCH.misch, steht = i => ({ x: ort(i)[0], y: ort(i)[1] }), blatt = this.ort(0.45), kern = p(blatt[0] + 0.04 * Math.sin(f * 0.9), A + 0.1, blatt[1]), ziel = [kern[0] + 9, kern[1] - 27];
    const pult = { ...steht(0), blick: 45, vor: 0.5, lehne: 14, kruemme: 14, huefte: [-2, 4], kopf: { neig: 6 }, seh: [0, 0.8], arme: [{ winkel: [12, 20] }, { zu: ziel, hand: "faust", lage: "vorn" }], mund: "ruhig" }, ruhe = { ...steht(0), blick: 45, arme: [{ winkel: [8, 14] }, { winkel: [22, 70], hand: "faust", lage: "vorn" }] };
    const huch = { ...steht(0), blick: 45, lehne: 4, arme: [{ winkel: [10, 20] }, { winkel: [66, 20], hand: "faust", lage: f < 38 ? "vorn" : undefined }], augen: "gross", brauen: "hoch", mund: "klein" };
    const puh = { ...steht(1), blick: 45, lehne: 20, kruemme: 20 + 3 * Math.sin(f * 0.42), huefte: [-3, 4], kopf: { neig: 14 }, augen: "zu", mund: "welle", arme: [{ zu: [bis[0] + 8 * g, bis[1] - 21 * g] }, { zu: [bis[0] + 21 * g, bis[1] - 23 * g], hand: "faust" }] }, rat = { ...steht(1), blick: 0, brauen: "sorge", mund: "schief", kopf: { neig: 5 }, arme: [{ zu: [bis[0] - 37 * g, bis[1] - 47 * g], hand: "offen" }, { zu: [bis[0] + 37 * g, bis[1] - 47 * g], hand: "faust" }] };
    const H = f < 8 ? ruhe : f < 26 ? M(ruhe, pult, haus((f - 8) / 9)) : f < 38 ? M(pult, huch, haus((f - 26) / 12)) : f < ab ? huch : f < ab + 8 ? { ...M(huch, eile(), (f - ab) / 8), x: lauf.x, y: lauf.y, beine: lauf.beine } : f < an ? eile() : f < 212 ? M({ ...eile(), beine: undefined, ...steht(1) }, puh, haus((f - an) / 10)) : M(puh, rat, haus((f - 212) / 12));
    const F = MENSCH.stelle({ g, lid: MENSCH.lid(f, 2), ...H }), h = F.haende[1], e = F.ellbogen[1], ri = Math.atan2(h[1] - e[1], h[0] - e[0]) / RAD5;
    const griffel = stift(h[0], h[1], f < 38 ? 20 + 1.2 * Math.max(f - 26, 0) : f < an ? ri - 60 : 0, 1);
    // Der Arm liegt über Blatt und Tisch, der Körper steht dahinter: die vorderste Lage der Figur (nur Arm und Hand) kommt noch einmal darüber
    const pv = H.x > p(T - 0.3, l)[0], ueber = f < 38 ? F.svg.slice(F.svg.lastIndexOf('<g transform="translate(' + r1(H.x))) : "";
    setze(this.leute, pv ? "" : F.svg + (ueber ? "" : griffel)); setze(this.hinten.children[1], (rv ? "" : rolle) + (ueber ? griffel + ueber : "")); setze(this.vorn.children[0], (pv ? F.svg + griffel : "") + (X > grenze ? stueck(grenze, X) : "")); setze(this.vorn.children[1], rv ? rolle : "");
  }
};

/* ---- 14 Niesender Aktenberg --------------------------------------------- */
const p5niesen = {
  n: 272,
  baue(svg) {
    this.s = 2.9; svg.innerHTML = blatt0("p5n", `<g transform="translate(900 330)"></g>`); const w = svg.lastElementChild;
    w.innerHTML = platte5(this.s, "p5n", 9.4, 7);
    this.fest = neu(w, ""); this.fig = neu(w, ""); this.flug = neu(w, ""); this.gesicht = neu(w, ""); this.luft = neu(w, "");
    // 27 Blätter in drei Arten, wild gemischt; jedes kennt seinen Platz im Berg und im sortierten Stapel
    const N = this.N = 27, art = i => (i * 7 + Math.floor(i / 4)) % 3, zahl = [0, 0, 0];
    this.b = Array.from({ length: N }, (_, i) => { const a = art(i), k = zahl[a]++; return { i, a, k, r: 4.5 + 0.85 * (zufall(i) - 0.5), l: 2.6 + 0.85 * (zufall(i + 40) - 0.5), w: (zufall(i + 80) - 0.5) * 2.2, z: 2 + i * 2.9 }; });
    this.ziel = [[2.3, 5.3], [4.8, 4.3], [7.5, 3.6]]; this.ab = 92;
    // Der Luftstoß schiebt die Person zurück; danach geht sie die zwei Schritte wieder vor
    const g = 2.25, von = this.von = ipw(0.25, 3.6, 0, this.s), bis = this.bis = ipw(0.75, 3.0, 0, this.s), o = { takt: 9, schritt: 18 }, d = gangdauer(Math.hypot(bis[0] - von[0], bis[1] - von[1]), { g, ...o });
    const ohr = i => ({ zu: [von[0] + (17 * i + 4) * g, von[1] - 81 * g], hand: "offen", lage: "vorn", ellbogen: i });
    this.wer = person({ g, x: von[0], y: von[1], blick: HIN, saat: 6, wege: [{ ab: 192, dreh: 70, n: 8 }, { ab: 201, geh: bis, ...o }, { ab: 203 + d, dreh: 8, n: 10 }], haltung: [
      [44, 11, { arme: [ohr(-1), ohr(1)], augen: "gross", brauen: "sorge", mund: "klein" }],
      [this.ab - 1, 5, { arme: [{ winkel: [118, 14], hand: "offen" }, { winkel: [86, 30], hand: "offen" }], lehne: -16, kopf: { neig: -10 }, augen: "kneifen", mund: "staunen" }],
      [112, 12, { arme: [{ winkel: [34, 82], hand: "offen" }, { winkel: [30, 78], hand: "offen" }], lehne: 0, kopf: { neig: -6 }, augen: "gross", brauen: "hoch", mund: "staunen" }],
      [180, 11, RUHT], [192, 1, { arme: [null, null] }],
      [214 + d, 11, { arme: [undefined, { winkel: [26, 118], hand: "daumen" }], augen: "froh", mund: "lachen" }]] });
  },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), AB = this.ab;
    // dreimal Luft holen, jedes Mal tiefer
    const atem = 0.10 * Math.sin(Math.PI * anteil(f, 20, 18)) + 0.2 * Math.sin(Math.PI * anteil(f, 42, 20)) + 0.46 * weg(f, 64, 20) - (f >= 86 && f < AB ? 0.55 * anteil(f, 86, 6) ** 2 : 0);
    let fest = "", flug = "", oben = null; const liegt = [[], [], []];
    for (const q of this.b) {
      const t0 = AB + (this.N - 1 - q.i) * 0.5, n = 52 + 20 * zufall(q.i + 11) + (q.i === 26 ? 34 : 0), t = (f - t0) / n;
      if (t <= 0) {
        const zitter = f > 64 && f < AB ? Math.sin(f * 2.1 + q.i) * 0.03 * anteil(f, 64, 20) : 0, z = q.z * (1 + atem), neig = 0.9 * atem * (q.i / this.N);
        const r = q.r + zitter - neig * 0.6, l = q.l - neig * 0.6; fest += flach(s, r, l, z, q.w + 0.5 * atem * (zufall(q.i + 5) - 0.5), q.a, 1.9, 2.5, 2.4); oben = [r, l, z];
      } else {
        const [zr, zl] = this.ziel[q.a], u = Math.min(t, 1);
        if (u >= 1) { liegt[q.a].push(q); continue; }
        const v = 1 - (1 - u) ** 2, a = zufall(q.i + 21) * PI2, weit = 1.6 + 2.2 * zufall(q.i + 33), k = 4 * v * (1 - v);
        const r = mische(q.r, zr, haus(u)) + Math.cos(a) * weit * k, l = mische(q.l, zl, haus(u)) + Math.sin(a) * weit * k, z = mische(q.z, 3, u) + (85 + 60 * zufall(q.i + 3)) * k + 5 * Math.sin(u * 16 + q.i) * (1 - u);
        flug += flach(s, r, l, z, q.w * (1 - v) + (1 - v) * 7 * (zufall(q.i + 9) - 0.5), q.a, 1.9, 2.5 * (0.35 + 0.65 * Math.abs(Math.cos(u * 11 + q.i)) ** (u > 0.85 ? 0.2 : 1)), 0);
      }
    }
    // sortiert: Kante auf Kante
    const stapel = liegt.map((L, a) => L.sort((x, y) => x.k - y.k).map((q, k) => flach(s, ...this.ziel[a], 2.4 + k * 2.6, 0, a, 1.9, 2.5, 2.4)).join("")).join("");
    setze(this.fest, fest + stapel); setze(this.flug, flug);
    // Gesicht des Bergs: Augen werden schmal, dann der Nieser
    let g = "";
    if (f < AB) {
      const m = p(4.5 + 1.1, 2.6 + 1.0, 44 * (1 + atem) + 6 * atem), zu = f < 20 ? (f > 8 && f < 13 ? 1 : 0) : f < 64 ? 0.75 * Math.sin(Math.PI * anteil(f, 42, 20)) : Math.min(anteil(f, 64, 10) * 1.2, 1), q = (u, v) => [m[0] + (u - 0.5) * 200, m[1] - (v - 0.5) * 100];
      const au = zu > 0.9 ? [-1, 1].map(e => `<circle cx="${r1(m[0] + e * 38)}" cy="${r1(m[1])}" r="28" fill="${WEISS}" stroke="${INK}" stroke-width="3.4"/>` + strich(`M${r1(m[0] + e * 50)},${r1(m[1] - 14)}L${r1(m[0] + e * 24)},${r1(m[1])}L${r1(m[0] + e * 50)},${r1(m[1] + 14)}`, 6)).join("") : augen(q, 0.5, 0.5, 27, { zu, hoch: atem * 2, ab: 0.19 });
      const o = 5 + 60 * Math.max(atem, 0); g = au + `<ellipse cx="${r1(m[0])}" cy="${r1(m[1] + 58 + o * 0.3)}" rx="${r1(6 + o * 0.35)}" ry="${r1(o * 0.7)}" fill="${INK}"/>`;
    } else if (f > 200) { const m = p(4.8 + 0.97, 4.3 + 1.25, 13), z = (f > 222 && f < 227) ? 1 : 0; g = `<g transform="translate(0 0)">${augen((u, v) => [m[0] + (u - 0.5) * 100, m[1] - (v - 0.5) * 60], 0.5, 0.5, 13 * weg(f, 200, 8), { zu: z, ab: 0.18 })}</g>`; }
    setze(this.gesicht, g);
    // Luftstoß
    let d = ""; const st = anteil(f, AB, 14); if (st > 0 && st < 1) { const m = p(4.6, 2.9, 36); for (let i = 0; i < 12; i++) { const a = i * PI2 / 12 + 0.2, r0 = 120 + 420 * st, r2 = r0 + 110 * (1 - st); d += `M${r1(m[0] + r0 * Math.cos(a))},${r1(m[1] + r0 * 0.6 * Math.sin(a))}L${r1(m[0] + r2 * Math.cos(a))},${r1(m[1] + r2 * 0.6 * Math.sin(a))}`; } }
    setze(this.luft, d ? strich(d, 8) : "");
    const da = 1 - weg(f, AB + 1, 14);
    setze(this.fig, mal(this.wer(f))); schiebe(this.fig, (this.bis[0] - this.von[0]) * da, (this.bis[1] - this.von[1]) * da);
  }
};

/* ---- 16 Drucker im Rausch ------------------------------------------------ */
const p5drucker = {
  n: 250,
  baue(svg) {
    const s = this.s = 2.8, p = (r, l, z) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p5d", `<g transform="translate(850 380)"></g>`); const w = svg.lastElementChild;
    w.innerHTML = zimmer(s, "p5d", { r1: 11, l1: 6, h: 104, rechts: fenster((u, z) => p(u, 0, z), 2.6, 46, 1.8, 42) + fenster((u, z) => p(u, 0, z), 7.0, 46, 1.8, 42) });
    this.riss = neu(w, ""); this.weg0 = neu(w, `<g>${teil("p5-pflanze", "p5d")}</g>`); this.boden = neu(w, ""); this.dr = neu(w, ""); this.flug = neu(w, ""); this.fig = neu(w, "");
    const g = 2.25, [x, y] = p(5.3, 5.3, 0), kopf = i => ({ zu: [x + (13 * i - 4) * g, y - 87 * g], hand: "offen", lage: "vorn", ellbogen: i });
    this.wer = person({ g, x, y, blick: HIN, saat: 2, wege: [{ ab: 90, dreh: HER, n: 9 }, { ab: 192, dreh: 0, n: 9 }], haltung: [
      [54, 9, { arme: [{ winkel: [52, 74], hand: "offen" }, { winkel: [58, 66], hand: "offen" }], lehne: -6, augen: "gross", brauen: "hoch", mund: "staunen" }],
      [82, 8, { arme: [{}, {}], lehne: 0 }],
      [99, 9, { arme: [kopf(-1), kopf(1)], huefte: [0, 3], kopf: { neig: 0, dy: 2 } }],
      [184, 9, { ...RUHT, mund: "klein", brauen: "sorge", kopf: { neig: 0, dy: 0 } }],
      [202, 11, { ...ZUCKT, brauen: "sorge" }], [234, 11, RUHT]] });
    // Schüsse kommen immer dichter; jeder schiebt den Drucker ein Stück zurück
    this.t = []; let t = 22, d = 17; while (t < 172) { this.t.push(t); t += d; d = Math.max(d * 0.86, 3.6); }
  },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), N = this.t.length, L = 2.7;
    let r = 6.6, stoss = 0; this.t.forEach((t, i) => { const q = Math.min(5.0 / N * (i < 3 ? 1.6 : 0.95), 1); r -= q * weg(f, t, 9); if (f >= t && f < t + 6) stoss = 1 - (f - t) / 6; });
    r = Math.max(r, 1.0); const zurueck = weg(f, 226, 18); r = mische(r, 6.6, zurueck);
    let liegt = "", flug = "";
    if (f < 240) this.t.forEach((t, i) => {
      const u = (f - t) / 20; if (u <= 0) return;
      const R0 = 6.6 - Math.min(5.55, 5.55 * i / N) + 0.6, ziel = [Math.min(R0 + 2.6 + 2.6 * zufall(i + 4), 10.2), 0.9 + 3.6 * zufall(i + 17)], raus = anteil(f, 224 + (i % 6), 14);
      if (raus >= 1) return;
      const v = Math.min(u, 1), x = mische(R0, ziel[0], v) + 9 * raus * raus, y = mische(L, ziel[1], v), z = v < 1 ? 9 + 70 * v * (1 - v) * 1.4 * (0.7 + 0.6 * zufall(i)) : 0.6 + i * 0.25, g = flach(s, x, y, z, (zufall(i + 8) - 0.5) * 3 * v, i % 3 === 1 ? 0 : i % 3, 0.8, 1.05);
      if (v < 1) flug += g; else liegt += g;
    });
    setze(this.boden, liegt); setze(this.flug, flug);
    const hopp = 7 * stoss, an = f > 14 && f < 226;
    setze(this.dr, `<g transform="translate(0 ${r1(-hopp * s * 0.6)})">${quader(s, { m: [r, L], w: 0, a: 1.5, b: 2.1, h: 28, raster: "url(#p5d)", male: { vorn: q => feld(q, 0.1, 0.1, 0.9, 0.34, INK, 2) + augen(q, 0.5, 0.66, 15, { zu: stoss > 0.4 ? 0.9 : 0, brauen: an ? "aerger" : "", ab: 0.2, blick: 0.3 }) } }) + quader(s, { m: [r, L], w: 0, z: 28, a: 1.1, b: 1.7, h: 5, raster: "url(#p5d)", male: { oben: q => strich(zeile(q, [0.12, 0.6], [0.88, 0.6]), 3) } })}</g>`);
    // Einschlag an der Wand
    const wl = (l, z) => p(0, l, z), ur = f >= 168 && f < 244 ? anteil(f, 168, 8) : 0;
    setze(this.riss, ur ? [[[2.7, 28], [2.3, 46], [2.6, 60], [2.2, 78]], [[2.7, 28], [3.4, 40], [3.5, 58], [4.0, 66]], [[2.6, 60], [3.0, 74]], [[2.7, 28], [1.7, 34], [1.4, 26]]].map(q => `<path d="${linie(...q.map(x => wl(...x)))}" pathLength="100" stroke-dasharray="${100 * ur} 200" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`).join("") : "");
    // Die Pflanze steht im Weg und wird umgestoßen
    const kp = weg(f, 118, 14) * (1 - weg(f, 228, 12)), o = p(2.6 - 1.1 * kp, 1.35 - 0.75 * kp, 0); schiebe(this.weg0, o[0], o[1] - huepf(f, 118, 14, 40), ` rotate(${r1(-96 * kp)} 0 ${r1(10)})`);
    setze(this.fig, mal(this.wer(f)));
  }
};

/* Denkblase: runde Wolke um (x, y), kleine Kreise bis zum Kopf (kx, ky); darin ein Gesicht, k = Größe 0…1 */
const denkblase = (x, y, kx, ky, k, innen) => {
  const K = [[-62, 6, 44], [-34, -30, 46], [12, -40, 48], [54, -18, 46], [66, 16, 40], [30, 36, 46], [-22, 38, 46]], kr = (r, f) => K.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2] + r}" fill="${f}"/>`).join("");
  const punkt = (u, r) => { const g = Math.min(Math.max(k * 3 - (1 - u) * 1.6, 0), 1); return g > 0 ? `<circle cx="${r1(mische(kx, x, u))}" cy="${r1(mische(ky, y, u))}" r="${r1(r * g)}" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>` : ""; };
  return punkt(0.08, 7) + punkt(0.27, 11) + (k > 0.3 ? `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(100 * (k - 0.3) / 0.7) / 100})">${kr(2.5, INK)}${kr(-2.5, WEISS)}${innen}</g>` : "");
};
/* Gefühle als Gesicht: Schreck, Zweifel, gezwungenes Lächeln */
const tropfen = (x, y) => `<path d="M${x},${y}q11,15 0,21q-11,-6 0,-21Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`;
const GEFUEHL = {
  schreck: `<ellipse cx="-20" cy="-10" rx="11" ry="13"/><ellipse cx="22" cy="-10" rx="11" ry="13"/><circle cx="-17" cy="-15" r="3.6" fill="${WEISS}"/><circle cx="25" cy="-15" r="3.6" fill="${WEISS}"/>${strich("M-34,-34Q-24,-44 -12,-38M36,-34Q26,-44 14,-38", 4.4)}<ellipse cx="1" cy="26" rx="11" ry="14" fill="${WEISS}" stroke="${INK}" stroke-width="4.4"/>${tropfen(62, -30)}${tropfen(-60, -28)}`,
  zweifel: `<circle cx="-20" cy="-4" r="8"/><circle cx="20" cy="-4" r="8"/>${strich("M-32,-30Q-20,-42 -8,-32M10,-18L32,-20M-12,28Q4,18 18,26", 4.6)}`,
  laechelt: `${strich("M-31,-4Q-21,-16 -11,-4M11,-4Q21,-16 31,-4M-30,-30L-14,-34M30,-30L14,-34", 4.6)}<path d="M-26,16H28Q24,36 1,36Q-22,36 -26,16Z" fill="${WEISS}" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/>${strich("M-24,25H26", 3)}${tropfen(56, -34)}`
};

/* ---- 21 Falscher Schatten ------------------------------------------------ */
const p5schatten = {
  n: 270,
  baue(svg) {
    const s = this.s = 3.1, p = (r, l, z) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p5s", `<pattern id="p5s-dicht" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${WEISS}"/><circle cx="2" cy="2" r="1.9"/><circle cx="6" cy="6" r="1.9"/></pattern><g transform="translate(1130 385)"></g>`); const w = svg.lastElementChild;
    w.innerHTML = zimmer(s, "p5s", { r1: 6.6, l1: 9.6, h: 108 });
    this.sch = neu(w, "");
    // Tisch mit Rechner und Tasse: Sie bleiben die ganze Zeit, wie sie sind
    const bein = (r, l) => kasten(r, l, 0, 0.16, 0.16, 24, s, "url(#p5s)");
    neu(w, bein(1.6, 2.8) + bein(1.6, 7.6) + bein(3.0, 2.8) + bein(3.0, 7.6) + kasten(1.5, 2.7, 24, 1.7, 5.1, 3, s, "url(#p5s)") + laptop(s, "p5s", [2.35, 4.0], Math.PI / 2, 27) + `<g transform="translate(${ecken([p(2.4, 6.6, 27)]).replace(",", " ")})">${teil("p5-t-tasse", "p5s")}</g>`);
    this.fig = neu(w, ""); this.denkt = neu(w, "");
    const g = 2.41, [x, y] = p(5.0, 3.2, 0);
    this.wer = person({ g, x, y, blick: HIN, saat: 9, wege: [{ ab: 134, dreh: 130, n: 9 }, { ab: 143, dreh: 215, n: 9 }, { ab: 186, dreh: 0, n: 15 }], haltung: [
      [16, 6, { mund: "o", seh: [0, -.7], kopf: { neig: -5 } }], [110, 7, RUHT],
      [202, 13, { arme: [undefined, { zu: [x + 16 * g, y - 86 * g], hand: "offen", lage: "hinten", ellbogen: 1 }], brauen: "skeptisch", mund: "schief", kopf: { neig: -5 } }]] });
  },
  zeige(f) {
    const s = this.s, wl = (h, v) => ipw(0, h, v * 25, s), D = 'fill="url(#p5s-dicht)"';     // h entlang der Wand, v nach oben, gleiche Länge
    const vor = weg(f, 62, 26) * (1 - weg(f, 128, 16)), zahn = weg(f, 46, 10) * (1 - weg(f, 146, 6)), auge = zahn;
    const kau = f >= 98 && f < 128 ? 0.16 * Math.abs(Math.sin((f - 98) * Math.PI / 10)) : 0;
    const zu = f < 92 ? 0 : f < 97 ? anteil(f, 92, 5) ** 2 : f < 128 ? 1 : 1 - weg(f, 130, 16);
    const zuck = f > 28 && f < 46 ? 0.08 * Math.abs(Math.sin((f - 28) * Math.PI / 9)) : 0;
    const zwinker = f > 228 && f < 262 ? weg(f, 228, 6) * (1 - weg(f, 254, 6)) : 0;
    const A = 1.75 - 0.75 * zahn * (1 - zu) - 1.62 * zu * 1 + kau * 1.5 + zuck, B = 0.0 + 0.30 * zahn * vor - 0.12 * zu * vor + zwinker * 0;
    const H = [2.75 + 2.55 * vor, 1.28 + 0.38 * vor], lang = 2.35, dick = 0.36;
    const kiefer = (w, hoch) => {                                   // Balken ab dem Gelenk, Zähne nach innen
      const c = Math.cos(w), n = Math.sin(w), q = (x, y) => wl(H[0] + x * c - y * n, H[1] + x * n + y * c), o = hoch ? 1 : -1, P = [q(-0.12, 0), q(-0.12, o * dick), q(lang, o * dick * 0.8), q(lang, 0)], N = 6;
      for (let i = 0; i < N; i++) { const a = lang * (1 - i / N), b = lang * (1 - (i + 1) / N); P.push(q((a + b) / 2, -o * 0.30 * zahn), q(b, 0)); }
      return P;
    };
    const tisch = [wl(1.6, 0), wl(1.6, 0.92), wl(1.1, 0.92), wl(1.1, 1.16), wl(8.7, 1.16), wl(8.7, 0.92), wl(8.2, 0.92), wl(8.2, 0), wl(7.9, 0), wl(7.9, 0.92), wl(1.9, 0.92), wl(1.9, 0)];
    const pf = P => `<path d="${linie(...P)}Z" ${D} stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
    let g = pf(tisch);
    // Schatten der Tasse: rückt ein Stück ab, wird gefressen und kommt nicht wieder
    if (f < 96) {
      const c = 6.95 + 0.3 * weg(f, 66, 8), t = f > 66 ? 0.04 * Math.sin(f * 2.2) : 0, w = (x, y) => wl(c + x + t, 1.16 + y);
      g += pf([w(-0.42, 0), w(-0.42, 0.85), w(0.42, 0.85), w(0.42, 0)]) + `<path d="${linie(w(0.42, 0.7), w(0.74, 0.62), w(0.74, 0.24), w(0.42, 0.16))}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
    }
    const bauch = f > 108 && f < 140 ? Math.sin(Math.PI * anteil(f, 108, 32)) : 0;
    if (vor > 0.02) { const a = wl(2.7, 1.16), b = wl(...H); g += pf([wl(2.55, 1.16), wl(2.6, 1.3), wl(H[0] - 0.1, H[1] + 0.34), wl(H[0] + 0.1, H[1] - 0.3), wl(3.3, 1.16)]); }
    g += pf(kiefer(B, false).map(q => q)) + pf(kiefer(Math.max(A + B, B + 0.05), true));
    if (auge > 0.05 || zwinker > 0.05) { const w = Math.max(A + B, B + 0.05), x = 0.75, y = 0.42, m = wl(H[0] + x * Math.cos(w) - y * Math.sin(w), H[1] + x * Math.sin(w) + y * Math.cos(w)), k = Math.max(auge, zwinker), blink = zwinker && f > 240 && f < 247; g += `<circle cx="${r1(m[0])}" cy="${r1(m[1])}" r="${r1(19 * k)}" fill="${WEISS}" stroke="${INK}" stroke-width="3.4"/>` + (blink ? strich(`M${r1(m[0] - 12)},${r1(m[1])}h24`, 5) : `<circle cx="${r1(m[0] + (zwinker ? 7 : -7) * k)}" cy="${r1(m[1] + 3)}" r="${r1(7.5 * k)}"/>`); }
    if (f >= 92 && f < 104) { const m = wl(7.2, 1.9), q = anteil(f, 92, 12); let d = ""; for (let i = 2; i < 7; i++) { const a = -Math.PI * (0.05 + i * 0.15), r0 = 110 + 40 * q, r2 = r0 + 40 * (1 - q); d += `M${r1(m[0] + r0 * Math.cos(a))},${r1(m[1] + r0 * Math.sin(a))}L${r1(m[0] + r2 * Math.cos(a))},${r1(m[1] + r2 * Math.sin(a))}`; } g += strich(d, 6); }
    setze(this.sch, g);
    // Was in der Figur vorgeht, während sie dem Betrachter den Rücken zuwendet: erst Schreck, dann Zweifel, dann ein gezwungenes Lächeln
    const F = ipw(5.0, 3.2, 0, s), wolke = [["schreck", 134, 160], ["zweifel", 166, 194], ["laechelt", 204, 999]].find(q => f >= q[1] && f < q[2]);
    setze(this.denkt, wolke ? denkblase(F[0] + 205, F[1] - 372, F[0] + 48, F[1] - 268, weg(f, wolke[1], 9) * (1 - weg(f, wolke[2] - 6, 6)), GEFUEHL[wolke[0]]) : "");
    setze(this.fig, mal(this.wer(f)));
  }
};

/* ---- 26 Faxgerät als Fossil ---------------------------------------------- */
const p5fossil = {
  n: 260, varianten: { ohne: "Ohne Schmuck", girlande: "Mit Girlande, druckt eine Anmeldung" },
  baue(svg, v) {
    const TEXTE = { zahl: "1", wort: "ANMELDUNG" }; this.texte = TEXTE; this.girlande = v === "girlande";
    const s = this.s = 3.4, p = this.p = (r, l, z) => ipw(r, l, z, s), T = this.T = 26, [r0, l0, r1_, l1] = [2, 1.6, 8, 6.4];
    const o = [p(r0, l0, 0), p(r1_, l0, 0), p(r1_, l1, 0), p(r0, l1, 0)];
    svg.innerHTML = blatt0("p5f2", `<clipPath id="p5f2-grube"><path d="${linie(...o)}Z"/></clipPath><clipPath id="p5f2-fig"><path d="M-2000,-2000H2000V${r1(o[1][1])}L${r1(o[1][0])},${r1(o[1][1])}L${r1(o[2][0])},${r1(o[2][1])}L${r1(o[3][0])},${r1(o[3][1])}L-2000,${r1(o[3][1])}Z"/></clipPath><g transform="translate(870 270)"></g>`); const w = this.w = svg.lastElementChild;
    // Schichten an den beiden hinteren Wänden der Grube
    const L = [0, -5, -12, -19, -T], fu = [WEISS, "url(#p5f2)", WEISS, "url(#p5f2l)"], wel = (q, z, i) => Array.from({ length: 13 }, (_, k) => q(k / 12, z + (z === 0 || z === -T ? 0 : 1.3 * Math.sin(k * 1.7 + i * 2.3))));
    const wand = (q, fuell) => L.slice(0, 4).map((z, i) => flaeche([...wel(q, z, i), ...wel(q, L[i + 1], i + 1).reverse()], fuell[i], 2.6)).join("");
    const ql = (u, z) => p(r0, mische(l0, l1, u), z), qr = (u, z) => p(mische(r0, r1_, u), l0, z);
    const schnecke = q => { let P = []; for (let i = 0; i < 30; i++) { const a = i * 0.45, k = 1 - i / 34; P.push([q[0] + 25 * k * Math.cos(a), q[1] + 25 * k * Math.sin(a)]); } return `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="27" fill="${WEISS}"/>` + strich(linie(...P), 3); };
    const knochen = (q, w) => `<g transform="translate(${ecken([q]).replace(",", " ")}) rotate(${w})"><path d="M-26,-5a8,8 0 1 1 -8,5a8,8 0 1 1 8,5H26a8,8 0 1 1 8,-5a8,8 0 1 1 -8,-5Z" fill="${WEISS}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`;
    w.innerHTML = kasten(0, 0, -44, 10, 8, 44, s, "url(#p5f2)", PAPIER) + `<g clip-path="url(#p5f2-grube)">${wand(ql, fu)}${wand(qr, [WEISS, "url(#p5f2)", WEISS, "url(#p5f2)"])}${flaeche([p(r0, l0, -T), p(r1_, l0, -T), p(r1_, l1, -T), p(r0, l1, -T)], PAPIER, 3)}${schnecke(qr(0.72, -12))}${knochen(qr(0.4, -16), 26)}${strich(Array.from({ length: 16 }, (_, i) => { const q = p(r0 + 0.4 + 5.2 * zufall(i), l0 + 0.4 + 4 * zufall(i + 30), -T); return `M${r1(q[0])},${r1(q[1])}h7`; }).join(""), 3)}</g>` + `<path d="${linie(...o)}Z" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/>`;
    // Pflöcke und Schnüre des Messgitters, hinten
    const pf = (r, l) => kasten(r - 0.07, l - 0.07, 0, 0.14, 0.14, 12, s, "url(#p5f2)");
    neu(w, pf(4, 1.2) + pf(6, 1.2) + pf(1.6, 3.2) + pf(1.6, 4.8));
    const d = neu(neu(w, '<g clip-path="url(#p5f2-fig)"><g></g></g>').firstElementChild.firstElementChild, "<g></g>"); this.fax = neu(d, ""); this.erde = neu(d, ""); this.fig = neu(d, ""); this.staub = neu(d, "");
    neu(w, strich(linie(p(4, 1.2, 10), p(4, 6.8, 10)) + linie(p(6, 1.2, 10), p(6, 6.8, 10)) + linie(p(1.6, 4.8, 10), p(8.4, 4.8, 10)), 2) + pf(8.4, 3.2) + pf(8.4, 4.8) + pf(4, 6.8) + pf(6, 6.8) + `<g transform="translate(${ecken([p(9.2, 1.3, 0)]).replace(",", " ")})">${strich("M0,0V-104", 5)}<path d="M-34,-132H34V-92H-34Z" fill="${WEISS}" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/>${strich("M-22,-118H22M-22,-106H8", 3)}</g>`);
  },
  zeige(f) {
    const s = this.s, p = this.p, T = this.T, M = [5.7, 3.6], fr = f < 14 ? 0 : haus(anteil(f, 14, 84)), ring = f >= 124 && f < 148 ? Math.sin(f * 2.4) * 5 * (1 - anteil(f, 140, 8)) : 0, W = 0.95;
    // Papier kommt oben heraus
    const raus = weg(f, 150, 34), pa = quer => { const h = 27 * raus; if (h < 0.5) return ""; return quader(s, { m: [M[0] - 0.5 * Math.cos(W), M[1] - 0.5 * Math.sin(W)], w: W, z: -T + 19, a: 0.02, b: 1.05, h, oben: 1, seiten: 1, strich: 3.6, male: { vorn: q => raus > 0.9 ? "" : "" } }); };
    // Mit Girlande: breites Blatt mit der einen Anmeldung, das Bild fährt näher heran
    const blattVoll = () => { const h = 50 * raus; if (h < 0.5) return ""; return quader(s, { m: [M[0] - 0.5 * Math.cos(W), M[1] - 0.5 * Math.sin(W)], w: W, z: -T + 19, a: 0.02, b: 2, h, oben: 1, seiten: 1, strich: 3.2, male: { vorn: q => { const o = q(0, 1), r = q(1, 1), k = [(r[0] - o[0]) / 200, (r[1] - o[1]) / 200], y = [0, 1]; return `<clipPath id="p5f2-pa"><path d="M${ecken([q(0, 0), q(1, 0), q(1, 1), q(0, 1)]).replace(/ /g, "L")}Z"/></clipPath><g clip-path="url(#p5f2-pa)"><g transform="matrix(${k[0].toFixed(4)} ${k[1].toFixed(4)} ${y[0]} ${y[1]} ${r1(o[0])} ${r1(o[1])})"><rect x="78" y="58" width="44" height="7" fill="${GRUEN}"/><text x="100" y="54" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="52">${this.texte.zahl}</text><text x="100" y="98" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="30">${this.texte.wort}</text></g></g>`; } } }); };
    const wimpel = q => { const n_ = 6, P = u => q(u, 1.06 - 0.9 * u * (1 - u)); let t = strich(linie(...Array.from({ length: 15 }, (_, i) => P(i / 14))), 3); for (let i = 0; i < n_; i++) { const u = (i + 0.5) / n_, a = P(u - 0.072), b = P(u + 0.072), m = P(u); t += flaeche([a, b, [m[0] + 2 * Math.sin(f * 0.2 + i), m[1] + 29]], [WEISS, INK, WEISS, "url(#p5f2l)"][i % 4], 2.6); } return t; };
    const naeher = this.girlande ? haus(anteil(f, 132, 34)) : 0;
    if (this.girlande) { const k = 1 + 0.62 * naeher, mp = p(...M, -T + 30); this.w.setAttribute("transform", `translate(${r1(mische(870, 930 - mp[0] * k, naeher))} ${r1(mische(270, 490 - mp[1] * k, naeher))}) scale(${k.toFixed(4)})`); }
    const fax = quader(s, { m: M, w: W, z: -T, a: 1.9, b: 2.2, h: 19, raster: "url(#p5f2)", male: { vorn: q => feld(q, 0.12, 0.2, 0.52, 0.42, INK, 2) + [0, 1, 2, 3, 4, 5].map(i => feld(q, 0.62 + (i % 3) * 0.1, 0.25 + Math.floor(i / 3) * 0.25, 0.69 + (i % 3) * 0.1, 0.42 + Math.floor(i / 3) * 0.25, WEISS, 2)).join("") + feld(q, 0.12, 0.62, 0.52, 0.82, PAPIER, 2.4) + (this.girlande ? wimpel(q) : "") } });
    const c = Math.cos(W), n = Math.sin(W), an = (x, y) => [M[0] + x * c - y * n, M[1] + x * n + y * c];
    const hoerer = quader(s, { m: an(0.1, 0.72), w: W, z: -T + 19, a: 1.5, b: 0.42, h: 5, raster: "url(#p5f2)" });
    let haken_ = ""; if (raus > 0.75 && !this.girlande) { const q = p(...an(-0.5, 0), -T + 19 + 27 * raus - 11), k = weg(f, 178, 8); haken_ = k > 0 ? `<g transform="translate(${ecken([q]).replace(",", " ")}) scale(${r1(k * 10) / 10})">${rechteck(-19, -19, 38, 38, GRUEN, 3.6)}${strich("M-10,0L-3,8L11,-8", 5)}</g>` : ""; }
    setze(this.fax, `<g transform="translate(${r1(ring)} 0)">${this.girlande ? blattVoll() : pa()}${haken_}${fax}${hoerer}</g>`);
    // Erde: ein Hügel, der Strich für Strich kleiner wird
    const H = 27 * (1 - fr), B = 1.75 - 0.35 * fr; let g = "";
    if (fr < 1) {
      const m = p(...M, -T), rx = 24 * s * B * 1.25, P = []; for (let i = 0; i <= 18; i++) { const u = i / 18 * 2 - 1, z = H * Math.max(0, 1 - Math.abs(u) ** 2.4) * (1 + 0.10 * Math.sin(i * 2.7)); P.push([m[0] + u * rx, m[1] - z * s + 0]); }
      for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; P.push([m[0] + rx * Math.cos(a), m[1] + rx * 0.5 * Math.sin(a) * (1 + 0.05 * Math.sin(i * 3))]); }
      const vis = 1 - anteil(f, 92, 8); g = vis > 0 ? flaeche(P, PAPIER, 3.6) + strich(Array.from({ length: 15 }, (_, i) => { const a = zufall(i + 3) * PI2, r = Math.sqrt(zufall(i + 60)) * 0.8, x = m[0] + rx * r * Math.cos(a), y = m[1] + rx * 0.4 * r * Math.sin(a) - H * s * 0.75 * (1 - r) ; return `M${r1(x)},${r1(y)}h8`; }).join(""), 3) : "";
      if (vis > 0 && vis < 1) g = `<g transform="translate(${r1(m[0])} ${r1(m[1])}) scale(1 ${r1(vis * 100) / 100}) translate(${r1(-m[0])} ${r1(-m[1])})">${g}</g>`;
    }
    setze(this.erde, g);
    let st = ""; if (f > 14 && f < 98) for (let i = 0; i < 9; i++) { const t = ((f + i * 5) % 18) / 18, q = p(M[0] - 0.9 + 0.3 * zufall(i), M[1] + 0.4, -T + 14 * (1 - fr) + 6), a = -0.4 - 1.3 * zufall(i + 7); st += `<circle cx="${r1(q[0] + Math.cos(a) * 95 * t)}" cy="${r1(q[1] + Math.sin(a) * 95 * t + 70 * t * t)}" r="${r1(5.5 * (1 - t) + 1)}" fill="${PAPIER}" stroke="${INK}" stroke-width="2.6"/>`; }
    if (f >= 124 && f < 146) { const q = p(...M, -T + 44); st += [-1, 1].map(e => [0, 1].map(k => strich(`M${r1(q[0] + e * (62 + k * 24))},${r1(q[1] - 20 - k * 8)}q${e * 16},24 0,${48 + k * 14}`, 5)).join("")).join(""); }
    setze(this.staub, st);
    // Person aus Gelenken: Die Hand schließt sich um den Stiel, der Pinsel streicht in Bögen über die Erde
    const G = 2.7, fo = p(3.45, 4.0, -T), Q = (x, y) => [fo[0] + x * G, fo[1] - y * G], streicht = f < 14 ? 0 : Math.sin((f - 14) * 0.42), tief = Math.max(0, 1 - H / 27);
    const pinselt = { blick: 45, lehne: 20 + 3 * streicht, kruemme: 18, huefte: [-3, 3.5], kopf: { neig: 8 }, seh: [0.3, 0.6], mund: "ruhig", arme: [{ winkel: [-8, 22] }, { zu: Q(34 + 5.5 * streicht, 30 - 7 * tief + 1.6 * Math.cos((f - 14) * 0.84)), hand: "faust", lage: "vorn" }] };
    const staunt = { blick: 45, lehne: -6, augen: "gross", brauen: "hoch", mund: "staunen", arme: [{ zu: Q(17, 40), hand: "offen" }, { zu: Q(33, 57), hand: "faust", lage: "vorn" }] };
    const liest = { blick: 45, lehne: 14, kruemme: 10, huefte: [-2, 2], kopf: { neig: 6 }, augen: "gross", mund: "klein", arme: [{ zu: Q(0, 27) }, { zu: Q(27, 37), hand: "faust", lage: "vorn" }] };
    const schwung = Math.sin(f * 0.45), freut = { blick: 20, augen: "froh", mund: "lachen", kopf: { neig: 4 * schwung }, huefte: [0, 0.8 + 0.8 * schwung], arme: [{ zu: Q(-32 + 2 * schwung, 84 - 2 * schwung), hand: "offen" }, { zu: Q(29 + 2.5 * schwung, 84 + 2.5 * schwung), hand: "faust", lage: "vorn" }] };
    const m = MENSCH.misch, h = f < 100 ? pinselt : f < 150 ? m(pinselt, staunt, haus((f - 100) / 9)) : f < 188 ? m(staunt, liest, haus((f - 150) / 10)) : m(liest, freut, haus((f - 188) / 24));
    const wo = MENSCH.stelle({ g: G, x: fo[0], y: fo[1], ...h }).haende[1], dreht = f < 100 ? -38 + 16 * streicht : f < 188 ? mische(-38, -60, haus((f - 100) / 9)) : mische(-60, -165, haus((f - 188) / 12));
    const pinsel = `<g transform="translate(${r1(wo[0])} ${r1(wo[1])}) rotate(${r1(dreht)})">${rechteck(-5, -36, 10, 60, WEISS, 3.6)}${rechteck(-9, 22, 18, 9, WEISS, 3.6)}<path d="M-9,31L-8,52L8,52L9,31Z" fill="url(#p5f2)" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/></g>`;
    setze(this.fig, MENSCH.zeichne({ g: G, x: fo[0], y: fo[1], lid: MENSCH.lid(f, 4), ...h, ding: pinsel }));
  }
};

/* ---- 46 Stille Post der Geräte -------------------------------------------- */
const p5post = {
  n: 270,
  baue(svg) {
    const s = this.s = 3.0; svg.innerHTML = blatt0("p5p", `<g transform="translate(560 270)"></g>`); const w = svg.lastElementChild, p = (r, l, z) => ipw(r, l, z, s);
    w.innerHTML = platte5(s, "p5p", 14.4, 5.6) + kasten(0.7, 1.3, 0, 9.9, 1.9, 22, s, "url(#p5p)") + strich([3.17, 5.65, 8.12].map(r => linie(p(r, 3.2, 0), p(r, 3.2, 22))).join(""), 3);
    this.ger = neu(w, ""); this.ab = neu(w, ""); this.fig = neu(w, ""); this.bl = neu(w, ""); this.bla = neu(w, "");
    this.R = [1.9, 4.4, 6.9, 9.4]; this.t = [34, 80, 126, 172]; this.L = 2.25;        // Ankunft bei jedem Gerät
    const g = 2.49, [x, y] = p(12.4, 2.9, 0);
    this.wer = person({ g, x, y, blick: HER, saat: 3, wege: [{ ab: 211, dreh: 0, n: 10 }], haltung: [
      [184, 13, { arme: [{ winkel: [128, 30], hand: "offen" }, undefined], seh: [-.6, -1], kopf: { neig: -8 }, augen: "froh" }],
      [221, 1, (f, p) => { const h = MENSCH.stelle(p).haende, u = weich(f, 221, 13); return { arme: [-1, 1].map((i, k) => ({ zu: [mische(h[k][0], x + i * 12 * g, u) + i * 5 * g * Math.sin(Math.PI * u), mische(h[k][1], y - 40 * g, u)], hand: "offen", lage: "vorn" })) }; }], [221, 12, { seh: [0, .5], kopf: { neig: 0 }, augen: undefined }],
      [234, 9, { augen: "gross", brauen: "skeptisch", mund: "schief", kopf: { neig: 6 } }]] });
    // Umriss des Blatts nach jedem Gerät: immer fehlt eine Ecke mehr
    const A = 52, B = 68; this.form = [
      [[-A, -B], [A, -B], [A, B], [-A, B]],
      [[-A, -B], [12, -B], [22, -44], [40, -40], [A, -16], [A, B], [-A, B]],
      [[-A, -B], [12, -B], [22, -44], [40, -40], [A, -16], [A, B], [10, B], [-4, 44], [-26, 36], [-34, 14], [-A, 4]],
      [[-20, -34], [-6, -46], [16, -42], [22, -44], [40, -40], [A, -16], [30, -2], [36, 16], [18, 30], [-4, 24], [-26, 30], [-34, 14], [-24, -8]],
      [[-20, -34], [-6, -46], [16, -42], [30, -26], [22, -8], [4, 0], [-14, -6], [-28, -14]]
    ];
    this.fetzen = [[[12, -B], [A, -B], [A, -16], [40, -40], [22, -44]], [[-A, 4], [-34, 14], [-26, 36], [-4, 44], [10, B], [-A, B]], [[-20, 30], [10, 26], [36, 16], [A, 30], [40, B], [4, 60]], [[4, 0], [22, -8], [30, -26], [A, -16], [36, 16], [10, 26]]];
  },
  blatt(k, nr) {
    const F = this.form[k], id = `p5p-c${nr}`;                     // Aufdruck: ein Haus und zwei Zeilen, am Umriss abgeschnitten
    return `<clipPath id="${id}"><path d="${linie(...F)}Z"/></clipPath><path d="${linie(...F)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/><g clip-path="url(#${id})"><path d="M-26,-17L0,-42L26,-17L22,-17V18H-22V-17Z" fill="${GRUEN}"/><path d="M-30,-14L0,-46L30,-14M-22,-22V18H22V-22" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>${rechteck(-7, -6, 14, 24, WEISS, 4)}${strich("M-34,36H34M-34,50H14", 4)}</g>`;
  },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), L = this.L, w = Math.PI / 2, dauer = 16;
    let g = ""; const lampe = (q, i, ...o) => feld(q, ...o, f >= this.t[i] + 3 && f < this.t[i] + dauer + 1 ? GRUEN : WEISS, 2.6), ob = [48, 40, 42, 46];
    this.R.forEach((r, i) => {
      const t = this.t[i], an = f >= t && f < t + dauer, k = an ? Math.sin((f - t) * 1.6) * 5 : 0, st = huepf(f, t + dauer, 9, 16), nah = f > t - 14 && f < t, zu = an ? 1 : (f + i * 37) % 90 < 4 ? 0.95 : 0, a = q => augen(q, 0.5, 0.66, 14, { zu, ab: 0.2, blick: nah ? -0.8 : f >= t + dauer && f < t + dauer + 20 ? 0.9 : 0.1, hoch: nah ? 0.5 : 0 });
      const d = i === 0 ? laptop(s * 1.0, "p5p", [r, L], w, 22, q => augen(q, 0.5, 0.6, 15, { zu, ab: 0.2, blick: nah ? -0.8 : 0.2, mund: an ? "" : "froh" }) + (an ? lampe(q, 0, 0.36, 0.12, 0.64, 0.3) : "")) : i === 1 ? quader(s, { m: [r, L], w, z: 22, a: 1.3, b: 1.6, h: 20, raster: "url(#p5p)", male: { vorn: q => feld(q, 0.12, 0.12, 0.88, 0.32, INK, 2) + (an ? lampe(q, 1, 0.56, 0.12, 0.88, 0.32) : "") + a(q) } }) + quader(s, { m: [r, L], w, z: 42, a: 0.9, b: 1.2, h: 4, raster: "url(#p5p)" }) : i === 2 ? telefon(s * 1.0, "p5p", [r, L], w, 22, q => augen(q, 0.5, 0.58, 12, { zu, ab: 0.22, blick: nah ? -0.8 : 0.2 }) + (an ? lampe(q, 2, 0.36, 0.06, 0.64, 0.26) : "")) : quader(s, { m: [r, L], w, z: 22, a: 1.1, b: 1.3, h: 36, raster: "url(#p5p)", male: { vorn: q => a(q) + lampe(q, 3, 0.15, 0.1, 0.85, 0.3) + strich(zeile(q, [0.25, 0.2], [0.75, 0.2]), 3) } });
      g += `<g transform="translate(${r1(k)} ${r1(-st)})">${d}</g>`;
    });
    setze(this.ger, g);
    // abgerissene Ecken segeln auf den Boden
    let e = ""; this.fetzen.forEach((F, i) => { const t = f - this.t[i] - 7; if (t < 0) return; const v = Math.min(t / 34, 1), a = p(this.R[i], L + 0.7, 40), b = p(this.R[i] - 0.2, 4.4, 0), x = mische(a[0], b[0], v) + 26 * Math.sin(v * 9) * (1 - v), y = mische(a[1], b[1], v * v), mx = F.reduce((q, c) => q + c[0], 0) / F.length, my = F.reduce((q, c) => q + c[1], 0) / F.length; e += `<g transform="translate(${r1(x)} ${r1(y)}) scale(1 ${r1((1 - 0.45 * v) * 100) / 100}) rotate(${r1(150 * v + 30 * i)}) translate(${r1(-mx)} ${r1(-my)})"><path d="${linie(...F)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`; });
    setze(this.ab, e);
    // Blatt: von links oben ins erste Gerät, dann von Gerät zu Gerät, zuletzt in die Hand
    const auf = i => p(this.R[i], L, ob[i] + 14), Fo = p(12.4, 2.9, 0), P = this.wer(f), hh = MENSCH.stelle(P).haende, mit = weich(f, 221, 12), H = [mische(hh[0][0], (hh[0][0] + hh[1][0]) / 2, mit), mische(hh[0][1], (hh[0][1] + hh[1][1]) / 2 - 6, mit)];
    let halt = "";
    let b = "";
    for (let k = 0; k < 5; k++) {
      const t0 = k ? this.t[k - 1] + dauer : 0, t1 = k < 4 ? this.t[k] : 216; if (f < t0 || (k < 4 && f >= t1 + 6)) continue;
      const u = Math.min(anteil(f, t0, t1 - t0 - (k === 4 ? 6 : 0)), 1), von = k ? auf(k - 1) : [p(this.R[0], L, 0)[0] - 330, p(this.R[0], L, 100)[1] - 60], nach = k < 4 ? auf(k) : [H[0], H[1] - 6], v = u, x = mische(von[0], nach[0], v), y = mische(von[1], nach[1], v) - 4 * 175 * v * (1 - v) * (k ? 1 : 0.6), rein = k < 4 ? 1 - anteil(f, t1, 6) : 1, kommt = k ? Math.min(anteil(f, t0, 6) + 0.2, 1) : 1;
      const zettel = `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1((1 - v) * (k ? -10 : -24) + Math.sin(v * Math.PI) * 14 * (k % 2 ? 1 : -1))}) scale(${r1(100 * kommt * Math.max(rein, 0.3)) / 100} ${r1(100 * kommt * rein) / 100}) translate(${k === 4 ? "0 20" : "0 0"})">${this.blatt(k, k)}</g>`;
      if (k === 4 && f >= 210) halt = zettel; else b += zettel;
    }
    setze(this.bl, b);
    setze(this.fig, mal({ ...P, ding: halt }));
    const q = weg(f, 234, 8); setze(this.bla, q > 0 ? `<g transform="translate(${r1(Fo[0] + 74)} ${r1(Fo[1] - 262)}) scale(${r1(q * 100) / 100})"><path d="M-44,-46H44V34H-8L-34,62L-28,34H-44Z" fill="${WEISS}" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/><text x="0" y="16" text-anchor="middle" font-family="Zilla Slab, serif" font-weight="700" font-size="62">?</text></g>` : "");
  }
};

/* ---- 57 Streik der Geräte -------------------------------------------------- */
const p5streik = {
  n: 330, varianten: { ohne: "nur die Geräte", papier: "ein Blatt Papier liegt daneben und streikt nicht" },
  baue(svg, v) {
    this.papier = v === "papier";
    const s = this.s = 3.2, p = (r, l, z) => ipw(r, l, z, s); svg.innerHTML = blatt0("p5k", `<g transform="translate(690 330)"></g>`); const w = svg.lastElementChild;
    w.innerHTML = platte5(s, "p5k", 11.6, 5.8) + kasten(2.6, 0.9, 0, 8.2, 1.9, 22, s, "url(#p5k)") + strich([5.33, 8.07].map(r => linie(p(r, 2.8, 0), p(r, 2.8, 22))).join(""), 3);
    this.ger = neu(w, ""); this.kiste = neu(w, `<g>${teil("p5-werkzeugkiste", "p5k")}</g>`); this.fig = neu(w, ""); this.vor = neu(w, ""); this.ks = teil("p5-werkzeugkiste", "p5k");
    // Die Person tippt, stutzt, dreht sich um, holt den Werkzeugkasten, bückt sich danach und stellt ihn auf den Tresen
    const g = this.g = 2.49, A = p(5.6, 4.5, 0), B = p(2.72, 4.5, 0), C = p(5.0, 3.55, 0), bo = this.bo = p(2.0, 4.5, 0), ti = this.ti = p(5.1, 2.5, 22), o = { takt: 8, schritt: 18 };
    const griff = q => [{ zu: [q[0] - 24, q[1] - 26], hand: "offen", haelt: true, lage: "vorn" }, { zu: [q[0] + 30, q[1] - 34], hand: "offen", haelt: true }];
    this.wer = person({ g, x: A[0], y: A[1], blick: 150, saat: 7, wege: [{ ab: 74, dreh: 0, n: 14 }, { ab: 122, dreh: 243, n: 12 }, { ab: 134, geh: B, ...o }, { ab: 211, dreh: 335, n: 7 }, { ab: 218, dreh: 78, n: 8 }, { ab: 226, geh: C, ...o }, { ab: 298, dreh: 150, n: 9 }], haltung: [
      [8, 10, { arme: [{ winkel: [104, 16], hand: "zeigen" }, undefined] }], [34, 8, { arme: [{}, {}] }],
      [40, 9, { arme: ZUCKT.arme }], [64, 10, { arme: [{}, {}] }],
      [88, 11, { ...ZUCKT, brauen: "sorge" }], [102, 9, { ...RUHT }], [106, 9, { arme: [undefined, { winkel: [140, 6], hand: "zeigen" }], augen: "gross", mund: "lachen" }], [115, 7, RUHT],
      [122, 1, { arme: [null, null] }],
      [184, 14, (f, p) => { const u = weich(f, 200, 14), v = weich(f, 280, 12); return { arme: griff(this.kasten(f, p)), lehne: 34 * (1 - u) - 5 * u + 15 * v, kruemme: 24 * (1 - u), huefte: [3 * (1 - u), 7 * (1 - u)], kopf: { neig: 10 * (1 - u) }, mund: u ? "froh" : "ruhig" }; }], [293, 7, RUHT],
      [306, 11, { arme: [{ winkel: [146, 20], hand: "offen" }, { winkel: [146, 20], hand: "offen" }] }]] });
    // Ort des Kastens: am Boden, vom Boden vor den Bauch, getragen, auf den Tresen
    this.kasten = (f, p) => {
      const vor = [p.x + 17 * g * Math.sin((p.blick || 0) * Math.PI / 180), p.y - 32 * g + 5 * g * Math.cos((p.blick || 0) * Math.PI / 180)];
      const u = weich(f, 199, 13), v = weich(f, 280, 12), a = [mische(bo[0], vor[0], u), mische(bo[1], vor[1], u)];
      return [mische(a[0], ti[0], v), mische(a[1], ti[1], v) - 26 * Math.sin(Math.PI * v)];
    };
  },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), G = [[3.9, 40], [6.7, 28], [9.4, 52]], Z = [262, 270, 278];
    let g = "";
    G.forEach(([r, ab], i) => {
      // Abwenden in drei Rucken, später ein Blick über die Schulter, dann ganz zurück
      const weg_ = [0, 5, 10].reduce((a, d) => a + weg(f, ab + d, 5) / 3, 0), lug = (f > 222 && f < Z[i] ? 0.22 * weg(f, 222 + i * 4, 6) : 0), her = weg(f, Z[i], 12), k = Math.max(weg_ - lug, 0) * (1 - her), w = Math.PI / 2 - Math.PI * k * (i === 0 ? 1 : 1), m = [r, 1.75];
      const zu = (f + i * 31) % 80 < 4 ? 0.95 : 0, froh = her > 0.9, au = (q, v = 0.6, gr = 15) => augen(q, 0.5, v, gr, { zu, ab: 0.19, brauen: froh ? "" : f > 14 ? "aerger" : "", mund: froh ? "froh" : "strich" });
      const hopp = [0, 5, 10].reduce((a, d) => a + huepf(f, ab + d, 5, 9), 0) + huepf(f, Z[i], 12, 26);
      // Schild: ein Kreuz auf Pappe; hinter dem Gerät hervor, wenn es sich abgewandt hat
      const sch = weg(f, ab + 22, 10) * (1 - weg(f, Z[i] - 8, 7)), H = [46, 52, 42][i], ws = Math.sin(f * 0.16 + i * 1.4) * 5 * sch, o = p(r, 1.5, 22);
      const schild = sch > 0.02 ? `<g transform="translate(${r1(o[0])} ${r1(o[1])}) rotate(${r1(ws)}) scale(${r1(sch * 100) / 100})">${rechteck(-5, -H * s - 40, 10, H * s + 40, WEISS, 3.6)}${rechteck(-54, -H * s - 118, 108, 84, WEISS, 4.4)}${strich(`M-22,${r1(-H * s - 98)}L22,${r1(-H * s - 54)}M22,${r1(-H * s - 98)}L-22,${r1(-H * s - 54)}`, 11)}</g>` : "";
      const d = i === 0 ? drucker(s, "p5k", m, w, 22, q => augen(q, 0.5, 0.66, 13, { zu, ab: 0.19, brauen: froh ? "" : f > 14 ? "aerger" : "" }), { a: 1.3, b: 1.7, h: 20 }).replace(/$/, "") : i === 1 ? laptop(s, "p5k", m, w, 22, q => au(q, 0.62)) : telefon(s, "p5k", m, w, 22, q => augen(q, 0.5, 0.55, 12, { zu, ab: 0.22, brauen: froh ? "" : f > 14 ? "aerger" : "" }));
      g += schild + `<g transform="translate(0 ${r1(-hopp)})">${d}</g>`;
    });
    if (this.papier) { // Das Blatt liegt die ganze Zeit offen auf dem Tresen, mit Zeilen und einer Büroklammer
      const q = (r, l) => p(7.72 + r, 1 + l, 22.4), L = (r, a, b) => linie(q(r, a), q(r, b));
      g = `<polygon points="${ecken([q(0.04, 0.12), q(0.62, 0.12), q(0.62, 1.56), q(0.04, 1.56)])}" fill="${WEISS}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>${strich([0.14, 0.26, 0.38, 0.5].map((r, i) => L(r, 0.3, i === 3 ? 0.9 : 1.38)).join(""), 2.6)}` + g;
    }
    setze(this.ger, g);
    const P = this.wer(f), q = f < 199 ? this.bo : f < 293 ? this.kasten(f, P) : this.ti, frei = f < 199 || f >= 293, ks = `<g transform="translate(${r1(q[0])} ${r1(q[1])})">${this.ks}</g>`;
    setze(this.kiste, frei ? ks : ""); setze(this.fig, mal(frei ? P : { ...P, ding: ks }));
    const gr = weg(f, 312, 8), m = p(6.25, 1.75, 62);
    setze(this.vor, (gr > 0 ? `<g transform="translate(${r1(m[0] + 10)} ${r1(m[1] - 46)}) scale(${r1(gr * 100) / 100})">${rechteck(-26, -26, 52, 52, GRUEN, 4.4)}${strich("M-14,0L-4,11L15,-11", 7)}</g>` : ""));
  }
};

/* ---- 58 Daten auf der Flucht ------------------------------------------------ */
const p5flucht = {
  n: 270,
  baue(svg) {
    const s = this.s = 2.9, p = (r, l, z = 0) => ipw(r, l, z, s); svg.innerHTML = blatt0("p5l", `<g transform="translate(850 385)"></g>`); const w = svg.lastElementChild;
    const lt = this.lt = [2.2, 4.0], hoch = 84;
    w.innerHTML = zimmer(s, "p5l", { r1: 11, l1: 6.6, h: 106, rechts: fenster((u, z) => p(u, 0, z), 2.4, 46, 1.8, 42) }) + flaeche([p(0, lt[0], 0), p(0, lt[1], 0), p(0, lt[1], hoch), p(0, lt[0], hoch)], INK, 4) + flaeche([p(-0.0, lt[0] + 0.12, 0), p(0, lt[1] - 0.12, 0), p(0, lt[1] - 0.12, hoch - 4), p(0, lt[0] + 0.12, hoch - 4)], INK, 3);
    this.tuer = neu(w, "");
    const bein = (r, l) => kasten(r, l, 0, 0.16, 0.16, 24, s, "url(#p5l)");
    neu(w, bein(5.5, 1.1) + bein(7.7, 1.1) + bein(5.5, 2.5) + bein(7.7, 2.5) + kasten(5.4, 1.0, 24, 2.5, 1.75, 3, s, "url(#p5l)"));
    this.kasten = neu(w, "<g></g><g></g><g></g>"); this.lauf = neu(w, ""); this.fig = neu(w, ""); this.noten = neu(w, "");
    const g = 2.25, [x, y] = p(9.9, 5.1), hin = i => ({ zu: [x + (i * 5 - 3) * g, y - 33 * g], lage: "hinten" }), backe = BACKEN(g, -1).arme.map(a => ({ ...a, zu: [x + a.zu[0], y + a.zu[1]] }));
    this.wer = person({ g, x, y, blick: HIN, saat: 5, wege: [{ ab: 162, dreh: HER, n: 13 }], haltung: [
      [-20, 1, { arme: [hin(-1), hin(1)], mund: "o", seh: [0, -.7], kopf: { neig: -5 } }],
      [149, 6, { augen: "gross", brauen: "hoch", mund: "klein", seh: [0, 0], kopf: { neig: 0 } }], [154, 8, { arme: [{}, {}] }],
      [176, 10, { arme: backe, mund: "staunen" }], [238, 12, RUHT]] });
    // jede Karte hat ihren Start; der Weg: aus dem Kasten, vom Tisch, durch den Raum zur Tür
    this.k = Array.from({ length: 13 }, (_, i) => ({ i, ab: 26 + i * 9.5, v: 1 + 0.12 * (zufall(i) - 0.5) }));
  },
  /* Ort einer Karte nach t Bildern: [r, l, z, Laufen 0/1] */
  ort(t, i) {
    const l = 1.85 + 0.35 * ((i % 3) - 1);
    if (t < 12) { const u = t / 12; return [mische(6.9, 5.9, u), l, 27 + 16 + 50 * u * (1 - u) * 1.6 - 16 * u, 0]; }
    if (t < 24) { const u = (t - 12) / 12; return [mische(5.9, 4.9, u), l + 0.3 * u, 27 * (1 - u * u) + 14 * u * (1 - u), 0]; }
    const x = (t - 24) * 0.115, r = 4.9 - x; return [r, mische(l + 0.3, 3.1, haus(Math.min(x / 4, 1))), 0, 1];
  },
  karte(x, y, t, lauf, i, flach_ = 0, blick = -1) {
    const s = this.s, ph = t * 0.75 + i, sch = lauf ? Math.sin(ph) : 0.5, hh = lauf ? 5 * Math.abs(Math.cos(ph)) : 0, b = 24 * s * 0.42, h = 25 * s, yk = -30 + 26 * flach_;
    const bein = (dx, k) => { const v = lauf ? 13 * k : 6 * Math.sign(dx), z = lauf ? 8 * Math.max(0, k) : 0; return strich(`M${dx},${yk - 2}L${r1(dx + v)},${r1(-z)}l-9,-2`, 5); };
    const Q = [[-b, yk - b * 0.5], [b, yk + b * 0.5], [b, yk + b * 0.5 - h * (1 - 0.75 * flach_)], [-b, yk - b * 0.5 - h * (1 - 0.75 * flach_)]].map(q => [q[0], q[1] - 4]);
    const q = (u, v) => [mische(mische(Q[0][0], Q[1][0], u), mische(Q[3][0], Q[2][0], u), v), mische(mische(Q[0][1], Q[1][1], u), mische(Q[3][1], Q[2][1], u), v)];
    return `<g transform="translate(${r1(x)} ${r1(y - hh)}) rotate(${lauf ? -6 : 0})">${flach_ < 0.9 ? bein(-9, sch) + bein(9, -sch) : ""}${flaeche(Q, WEISS, 4)}${flaeche([q(0.1, 1), q(0.5, 1), q(0.44, 1.14), q(0.16, 1.14)], WEISS, 3.4)}${strich(zeile(q, [0.15, 0.36], [0.85, 0.36]) + zeile(q, [0.15, 0.18], [0.6, 0.18]), 3)}${flach_ < 0.5 ? augen(q, 0.5, 0.7, 8.5, { blick, ab: 0.19 }) : ""}</g>`;
  },
  zeige(f) {
    const s = this.s, p = (r, l, z = 0) => ipw(r, l, z, s), [a, b] = this.lt, auf = 0.32 + 0.30 * weg(f, 58, 8) + 0.04 * Math.sin(f * 0.5) * (f > 66 && f < 170 ? 1 : 0) - 0.42 * weg(f, 176, 12), W = 1.35 * Math.max(auf, 0.02) / 0.62;
    // Türblatt: Angel bei l = a, schwingt in den Raum
    const T = 1.8, e = [T * Math.sin(W), a + T * Math.cos(W)], q = (u, z) => p(e[0] * u, mische(a, e[1], u), z), nah = f > 176;
    setze(this.tuer, flaeche([q(0, 0), q(1, 0), q(1, 82), q(0, 82)], WEISS, 4.4) + flaeche([q(0.16, 46), q(0.84, 46), q(0.84, 72), q(0.16, 72)], "none", 3) + flaeche([q(0.16, 8), q(0.84, 8), q(0.84, 36), q(0.16, 36)], "none", 3) + strich(linie(q(0.88, 36), q(0.88, 44)), 8));
    // Karteikasten auf dem Tisch: Karten verschwinden der Reihe nach
    const m = [6.9, 1.85], voll = this.k.filter(k => f < k.ab).length, K = [];
    const wd = (r0, l0, a_, b_, h) => kasten(r0, l0, 27, a_, b_, h, s, "url(#p5l)");
    setze(this.kasten.children[0], wd(6.1, 1.25, 1.6, 0.1, 15) + wd(6.1, 1.25, 0.1, 1.2, 15));
    let c = ""; for (let i = 0; i < voll; i++) { const r = 7.5 - i * 0.1, z = f > 12 && i > voll - 4 ? 2.5 * Math.abs(Math.sin(f * 0.5 + i)) : 0; c += flaeche([p(r, 1.4, 28), p(r, 2.3, 28), p(r, 2.3, 47 + z), p(r, 1.4, 47 + z)], WEISS, 3); }
    if (voll && f > 10) { const r = 7.5 - (voll - 1) * 0.1, m1 = p(r, 1.85, 44 + 2.5 * Math.abs(Math.sin(f * 0.5 + voll - 1))); c += [-1, 1].map(e_ => `<circle cx="${r1(m1[0] + e_ * 12)}" cy="${r1(m1[1] - e_ * 6)}" r="8" fill="${WEISS}" stroke="${INK}" stroke-width="3"/><circle cx="${r1(m1[0] + e_ * 12 + (f % 40 < 20 ? 3 : -3))}" cy="${r1(m1[1] - e_ * 6)}" r="3.4"/>`).join(""); }
    setze(this.kasten.children[1], c); setze(this.kasten.children[2], wd(7.6, 1.25, 0.1, 1.2, 15) + wd(6.1, 2.35, 1.6, 0.1, 15));
    // Läufer, hinten zuerst; der letzte wird ertappt und stellt sich tot
    let g = "", hi = ""; const L = [];
    for (const k of this.k) {
      if (f < k.ab) continue; const tot = 184, letzte = k.i === 12, t = (Math.min(f, letzte ? tot : 999) - k.ab) * k.v, o = this.ort(t, k.i); if (o[0] < 0.25) continue;
      const fl = letzte ? weg(f, 184, 4) : 0, q_ = p(o[0], o[1], o[2]); L.push([o[0] + o[1], this.karte(q_[0], q_[1], t, o[3] && !(letzte && f >= tot), k.i, fl, k.i % 4 === 2 ? 0.9 : -0.9), o[0] < 1.0 && o[1] < e[1]]);
    }
    L.sort((x, y) => x[0] - y[0]); setze(this.lauf, L.map(x => x[1]).join(""));
    setze(this.fig, mal(this.wer(f)));
    // Noten beim Pfeifen
    let no = ""; if (f < 150) for (let j = 0; j < 2; j++) { const t = ((f + j * 24) % 48) / 48, o = p(9.9, 5.1), x = o[0] + 74 + 46 * t, y = o[1] - 190 - 70 * t + 8 * Math.sin(t * 9); if (t > 0.06 && t < 0.92) no += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="8" ry="6"/>` + strich(`M${r1(x + 7)},${r1(y)}v-32l12,8`, 4.4); } setze(this.noten, no);
  }
};

/* ---- 59 Flüsternde Server --------------------------------------------------- */
const p5server = {
  n: 260,
  baue(svg) {
    const s = this.s = 3.3; svg.innerHTML = blatt0("p5w", `<g transform="translate(960 250)"></g>`); const w = svg.lastElementChild;
    w.innerHTML = platte5(s, "p5w", 7.6, 7.6); this.kab = neu(w, ""); this.a = neu(w, ""); this.b = neu(w, ""); this.bl = neu(w, ""); this.fig = neu(w, "");
    const g = this.g = 2.57, [x, y] = this.o = ipw(6.4, 6.4, 0, s), huefte = i => ({ zu: [x + i * 15.5 * g, y - 31 * g], hand: "faust", lage: "vorn" });
    const haelt = p => { const b = (p.blick || 0) * RAD5, c = Math.cos(b); return { zu: [x + (14 * Math.sin(b) - 11 * c) * g, y - 33 * g], hand: "offen", lage: c > 0 ? "vorn" : "hinten", haelt: c > 0 }; };
    const schreibt = (f, p) => ({ arme: [haelt(p), { zu: [x + 8 * g + 5 * Math.sin(f * .5), y - 41 * g], hand: "faust", lage: "vorn" }], mund: "ruhig", augen: undefined, brauen: undefined, seh: [0, .8], kopf: { neig: 0, dy: 1 } });
    const horcht = { arme: [undefined, { zu: [x + 19 * g, y - 82 * g], hand: "offen", lage: "vorn", ellbogen: 1 }], augen: "gross", brauen: "skeptisch", mund: "klein", seh: [.6, -.2], kopf: { neig: 8, dy: 0 } };
    this.wer = person({ g, x, y, saat: 4, wege: [{ ab: 105, dreh: 180, n: 13 }, { ab: 182, dreh: 0, n: 13 }], haltung: [
      [-20, 1, schreibt], [74, 11, horcht], [96, 9, { ...RUHT, arme: [undefined, {}] }], [104, 1, (f, p) => ({ arme: [haelt(p), undefined] })], [142, 11, { arme: [undefined, huefte(-1)] }], [172, 9, { arme: [undefined, {}] }], [195, 10, schreibt], [230, 11, horcht]] });
  },
  zeige(f) {
    const s = this.s, p = (r, l, z = 0) => ipw(r, l, z, s);
    // Nähe: 1 = stecken die Köpfe zusammen, 0 = stehen stramm
    const zack = 118, nah = weg(f, 14, 24) * (1 - anteil(f, zack, 4)) + weg(f, 196, 20), H = 78, wort = (f > 40 && f < zack) || f > 216, lach = f > 226 ? Math.sin(f * 1.9) * 2.6 * anteil(f, 226, 6) : 0;
    const M = [[2.3, 4.5], [4.5, 2.3]], stramm = f >= zack && f < 196;
    [this.a, this.b].forEach((e, i) => {
      const v = i ? -1 : 1, o = p(...M[i]), w = VORN - v * 0.42 * nah, red = wort && (Math.floor(f / 22) % 2 === i), k = red ? Math.sin(f * 1.3) * 1.2 : 0, zit = f >= zack && f < zack + 12 ? Math.sin(f * 2.6) * 4 * (1 - anteil(f, zack, 12)) : 0;
      const pfeif = stramm && f > 134, zu = !stramm && (f + i * 40) % 76 < 4 ? 0.95 : 0;
      const kiste = quader(s, { m: M[i], w, z: 0, a: 1.5, b: 1.75, h: H, raster: "url(#p5w)", seiten: { vorn: INK }, male: { vorn: q => {
        let t = augen(q, 0.5, 0.8, 17, { ab: 0.2, zu, blick: stramm ? (pfeif ? v * -0.2 : 0) : v * 0.95 * Math.min(nah * 1.5, 1), hoch: stramm && pfeif ? 0.9 : 0 }), [mx, my] = q(0.5, 0.8), art = stramm ? (pfeif ? "o" : "strich") : red ? "o" : nah > 0.4 ? "froh" : "strich";
        t += art === "o" ? `<ellipse cx="${r1(mx)}" cy="${r1(my + 38)}" rx="8.5" ry="11.5" fill="${WEISS}"/>` : `<path d="${art === "froh" ? `M${r1(mx - 15)},${r1(my + 32)}q15,18 30,0` : `M${r1(mx - 12)},${r1(my + 36)}h24`}" fill="none" stroke="${WEISS}" stroke-width="5" stroke-linecap="round"/>`;
        for (let j = 0; j < 4; j++) { const y = 0.10 + j * 0.115; t += feld(q, 0.12, y, 0.88, y + 0.08, WEISS, 2.4) + strich(zeile(q, [0.2, y + 0.04], [0.5, y + 0.04]), 2.4); const L = q(0.78, y + 0.04), an = stramm ? 1 : (Math.floor(f / 5) + j * 3 + i) % 4 < 2; t += `<circle cx="${r1(L[0])}" cy="${r1(L[1])}" r="4.4" fill="${an ? INK : WEISS}" stroke="${INK}" stroke-width="2"/>`; }
        return t; } } });
      setze(e, `<g transform="translate(${r1(zit)} 0) rotate(${r1(v * 8.5 * nah + k * nah + v * lach)} ${r1(o[0] + v * 40)} ${r1(o[1] + 30)})">${kiste}</g>`);
    });
    // Kabel zwischen beiden, schlaff
    const A = p(1.4, 4.9), B = p(4.9, 1.4); setze(this.kab, "");
    // kleine Flüsterblase zwischen den Köpfen
    const auf = wort ? weg(f, f > 200 ? 216 : 40, 7) : f >= zack && f < zack + 4 ? 1 - anteil(f, zack, 4) : 0, q = p(3.4, 3.4, H + 34); let t = "";
    if (auf > 0) { const n = Math.floor(f / 8) % 4; t = `<g transform="translate(${r1(q[0])} ${r1(q[1] + 20)}) scale(${r1(auf * 100) / 100})"><path d="M-62,-62H62V10H12L0,32L-12,10H-62Z" fill="${WEISS}" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/>${[0, 1, 2].map(i => `<circle cx="${-30 + i * 30}" cy="-26" r="${i < n ? 8 : 3.6}"/>`).join("")}</g>`; }
    setze(this.bl, t);
    // das Brett bleibt in der linken Hand, auch beim Umdrehen; von hinten verdeckt es der Körper
    const P = this.wer(f), an = 1 - weich(f, 74, 11) + weich(f, 195, 10) - weich(f, 230, 11), h = MENSCH.stelle(P).haende, g = this.g, c = Math.cos((P.blick || 0) * RAD5);
    const brett = `<g transform="translate(${r1(h[0][0] + 11 * g * c)} ${r1(h[0][1] - 5 * g)}) scale(${r1(100 * Math.max(Math.abs(c), .3)) / 100} 1)">${rechteck(-26, -34, 52, 62, WEISS, 4)}${rechteck(-10, -41, 20, 12, INK, 3)}${strich("M-15,-14H15M-15,-2H15M-15,10H4", 3)}</g>${an > .8 ? stift(h[1][0] - 5, h[1][1] - 4, 34, 0.6) : ""}`;
    setze(this.fig, mal({ ...P, [c > -.2 ? "ding" : "hinten"]: brett }));
  }
};

Object.assign(EFFEKTE, { p5formular, p5niesen, p5drucker, p5schatten, p5fossil, p5post, p5streik, p5flucht, p5server });
}
