/* Spezialeffekte, Paket 4: Räume, Kamera, Maßstab. Aufbau: pipeline/LIESMICH.md */
"use strict";
{
const nummer = (k, name, i) => Math.min(Math.max(Math.floor(i), 0), SPUR[k][name].length - 1);
const haende = (k, name, i = 0) => MASS[k][name][nummer(k, name, i)];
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
/* Striche mit dehnbarer Breite: --k an der Gruppe hält sie bei einer Kamerafahrt gleich stark */
const dehnbar = svg => svg.replace(/stroke-width="([\d.]+)"/g, (_, w) => `style="stroke-width:calc(${w}px*var(--k,1))"`);
const kraft = svg => dehnbar(svg.replace(/stroke-width="3.8"/g, `stroke-width="4.6"`).replace(/stroke-width="2.6"/g, `stroke-width="3"`).replace(/stroke-width="1.6"/g, `stroke-width="2.2"`));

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

/* ---- Bewegliche Figur (gleich in Paket 12 bis 14) ----------------------- */
const kraeftig = svg => svg.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${w >= 3 ? 5 : w >= 2 ? 3.5 : 3}"`);
/* Reiz mit Anfang und Ende: steigt ab a in n Bildern auf 1, fällt ab b in m Bildern */
const spanne = (f, a, n, b, m) => MENSCH.weich((f - a) / n) - MENSCH.weich((f - b) / m), HAENGT = [{}, {}];
const { weich, klemme } = MENSCH, mensch = o => MENSCH.zeichne(o);
/* Übergang zwischen zwei Haltungen, auch über eine Drehung: Die Hände laufen auf einem Weg im Bild statt über Winkel,
   die beim Wechsel der Ansicht umspringen; die Füße setzen nacheinander um und rutschen nicht. t läuft gleichmäßig 0 bis 1 */
const wechsel = (a, b, t) => {
  if (t <= 0) return a; if (t >= 1) return b;
  const u = MENSCH.weich(t), m = MENSCH.misch(a, b, u), A = MENSCH.stelle({ ...a, ding: "@@" }), B = MENSCH.stelle({ ...b, ding: "@@" }), mp = (p, q, v) => [p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v];
  const seite = (S, g, i) => { const s = S.schulter[i], h = S.haende[i], e = S.ellbogen[i], d = Math.hypot(h[0] - s[0], h[1] - s[1]) || 1, q = ((h[0] - s[0]) * (e[1] - s[1]) - (h[1] - s[1]) * (e[0] - s[0])) / d / g, k = Math.min(d / g, 33.5), l = (15.6 ** 2 - 18 ** 2 + k * k) / (2 * k); return Math.min(Math.max(q / Math.sqrt(Math.max(15.6 ** 2 - l * l, 1)), -1), 1); };
  if (Math.abs((b.blick || 0) - (a.blick || 0)) > 20) m.arme = [0, 1].map(i => { const q = u < 0.5 ? a.arme?.[i] || {} : b.arme?.[i] || {}; return { zu: mp(A.haende[i], B.haende[i], u), ellbogen: mische(seite(A, a.g || 3, i), seite(B, b.g || 3, i), u), hand: q.hand, lage: q.lage, haelt: q.haelt, handwinkel: q.handwinkel }; });
  const weit = i => Math.hypot(A.fuesse[i][0] - B.fuesse[i][0], A.fuesse[i][1] - B.fuesse[i][1]), erst = weit(0) >= weit(1) ? 0 : 1;
  m.beine = [0, 1].map(i => { const v = MENSCH.weich((t - (i === erst ? 0 : 0.42)) / 0.58), p = mp(A.fuesse[i], B.fuesse[i], v), w = [a, b].map(q => { const z = q.beine?.[i]?.winkel; return Array.isArray(z) ? 0 : z || 0; }); return { fuss: [p[0], p[1] - (weit(i) > 2 ? 2.6 * (a.g || 3) * Math.sin(Math.PI * v) : 0)], winkel: mische(w[0], w[1], v) }; });
  return m;
};
/* Eine Rolle aus Einträgen [ab, dauer, { was sich ändert }] und [ab, "geh", x, { takt, schritt, lauf, y, arme }]: Was nicht genannt ist, bleibt.
   Füße stehen, wo sie zuletzt aufgesetzt haben; beim Drehen setzen sie um. */
const fussstand = p => MENSCH.stand(p.x, p.y, p.blick, p.g || 3);
function spielt(f, start, liste) {
  let P = { g: 3, blick: 0, arme: [{}, {}], ...start }; P.beine ||= fussstand(P);
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const { arme, y = P.y, ...o } = mehr, r = MENSCH.gang(f, { von: [P.x, P.y], bis: [q, y], g: P.g, ab, ...o }), d = f - ab;
      if (d < r.dauer) { const an = MENSCH.weich(Math.min(d, r.dauer - d) / 7); return MENSCH.antritt(P, { ...r, kruemme: 0, lid: P.lid ?? MENSCH.lid(f, P.saat || 1), arme: [0, 1].map(i => arme?.[i] || ({ von: P.arme[i], nach: r.arme[i], t: an })) }, d); }
      P = { ...P, x: q, y, blick: r.blick, beine: fussstand({ ...P, x: q, y, blick: r.blick }), huefte: [0, 0], lehne: 0 };
    } else {
      const Z = { ...P, ...q }; if (!q.beine && ((q.blick !== undefined && q.blick !== P.blick) || q.x !== undefined)) Z.beine = fussstand(Z);
      P = f - ab >= n ? Z : wechsel(P, Z, (f - ab) / n);
    }
  }
  return { ...P, lid: P.lid ?? MENSCH.lid(f, P.saat || 1) };
}

const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

/* ---- 18 Raum auf dem Kopf ---------------------------------------------- */
const p4kopf = {
  n: 250, vorlage: { bild: "p4-kopf" },
  baue(svg, v, o) {
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><g>${kraeftig(szene(o.bild, "p4a"))}</g>`;
    svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));
    this.g = svg.lastElementChild;
    const w = weltIn(this.g), alle = [...w.querySelectorAll("[data-id]")].filter(d => d.parentNode === w);
    this.lose = alle.filter(d => d.dataset.id !== "a").map((d, i) => ({ d, m: mitteVon(d), i: Math.floor(zufall(i + 3) * 14) }));
    // Die Musterszene ist leer von Menschen, hier geht eine Person ihre Runde
    this.fig = o.bild === "p4-kopf" ? neu(w, "") : null; this.s = 3.1;
  },
  zeige(f) {
    const u = sanft(f, 44, 34), v = sanft(f, 172, 34), w = 180 * (u + v), eng = 1 - 0.2 * Math.sin(Math.PI * (u < 1 ? u : v < 1 ? v : 0));
    this.g.setAttribute("transform", `translate(960 ${r1(500 + 40 * (1 - Math.abs(Math.cos(w * Math.PI / 180))))}) rotate(${r1(w)}) scale(${eng.toFixed(3)}) translate(-960 -500)`);
    for (const { d, m, i } of this.lose) {
      // Was nicht festgeschraubt ist, fällt an die neue Unterseite und kommt beim Zurückdrehen wieder
      const a = anteil(f, 60 + i, 26), b = anteil(f, 190 + i, 20), y = a <= 0 || b >= 1 ? -huepf(f, 210 + i, 9, 16) : b > 0 ? -1500 * (1 - b * b) : -1500 * a * a;
      const dreh = a < 1 ? (zufall(i + d.dataset.id.length) - 0.5) * 70 * a * a : 0;
      d.setAttribute("transform", `translate(0 ${r1(y)}) rotate(${r1(dreh)} ${r1(m[0])} ${r1(m[1])})`);
      zeig(d, y > -1490);
    }
    if (!this.fig) return;
    const s = this.s, A = ipw(1.2, 5.6, 0, s), B = ipw(6.07, 5.6, 0, s), G = 2.5, geht = (von, bis, ab, blick) => MENSCH.gang(f, { von, bis, g: G, ab, takt: 14, schritt: 24, blick }), her = { mund: "laecheln", saat: 3, lid: MENSCH.lid(f, 3) };
    const p = f < 122 && f < 108 ? { ...geht(A, B, 2, 45), g: G } : f < 124 ? spielt(f, { x: B[0], y: B[1], g: G, blick: 45, mund: "laecheln" }, [[108, 8, { blick: 135 }], [116, 8, { blick: 225 }]]) : f < 230 ? { ...geht(B, A, 124, 225), g: G } : spielt(f, { x: A[0], y: A[1], g: G, blick: 225, mund: "laecheln" }, [[230, 8, { blick: 315 }], [238, 8, { blick: 405 }]]);
    setze(this.fig, mensch({ ...her, ...p }));
  }
};

/* ---- 19 Stadt aus Tasten ------------------------------------------------ */
const p4tasten = {
  n: 250,
  baue(svg) {
    const s = this.s = 2.08, reihen = ["1234567890", "QWERTZUIOP", "ASDFGHJKLÖ", "YXCVBNM,.-"];
    svg.innerHTML = blatt0("p4t", `<g></g><g></g>`);
    [this.k, this.hand] = [...svg.children].slice(-2);
    // Gehäuse, darauf zehn mal vier Tasten und die Leertaste; Reihen von hinten nach vorn gezeichnet
    const T = 1.62, G = 2.12, R = this.R = i => 0.7 + i * G, L = j => 0.7 + j * G;
    let t = kasten(0, 0, -20, 22.1, 11.4, 20, s, "url(#p4t)", PAPIER);
    let str = "";
    for (let j = 1; j < 5; j++) str += linie(ipw(0.5, L(j) - 0.25, 0, s), ipw(21.6, L(j) - 0.25, 0, s));
    t += strich(str, 1.1, ' stroke-dasharray="7 6"');
    this.k.innerHTML = dehnbar(t);
    this.t = [];
    for (let j = 0; j < 5; j++) {
      if (j === 4) { this.t.push({ r: R(2), l: L(4), a: G * 5 + T, z: "" }); continue; }
      for (let i = 0; i < 10; i++) this.t.push({ r: R(i), l: L(j), a: T, z: reihen[j][i], i, j });
    }
    this.ziel = 34; this.schicht = [];
    this.t.forEach((q, n) => { q.b = T; q.e = neu(this.k, ""); if (n === 39) this.vorne = q.e; });
    this.fig = neu(this.k, "", this.t[34].e);                    // steht auf dem Flachdach, das sich als Taste V erweist
    this.fo = [R(3) + 0.95, L(3) + 0.95]; this.muster = [...svg.querySelectorAll("pattern")];
  },
  taste(q, h, buch) {
    const s = this.s, H0 = q.j === undefined ? 20 : 26, p = (r, l, z) => ipw(q.r + r, q.l + l, z, s);
    let d = "";
    // Fenster hängen an der Dachkante, beim Drücken versinken die unteren im Gehäuse
    for (let y = 0; y < 3; y++) { const z = h - 7.4 - y * 7.2, zo = z + 4.2; if (z < 0.5 || H0 < 26) continue; for (let x = 0; x < 3; x++) { const u = 0.2 + x * 0.47; d += linie(p(u, q.b, z), p(u + 0.27, q.b, z), p(u + 0.27, q.b, zo), p(u, q.b, zo)) + "Z" + linie(p(q.a, u, z), p(q.a, u + 0.27, z), p(q.a, u + 0.27, zo), p(q.a, u, zo)) + "Z"; } }
    const m = p(q.a / 2, q.b / 2, h), g = 24 * s;
    return dehnbar(kasten(q.r, q.l, 0, q.a, q.b, h, s, "url(#p4t)", q.gruen ? GRUEN : WEISS, WEISS, 3.4) + `<path d="${d}" fill="${PAPIER}" stroke="${INK}" stroke-width="1.4"/>`) +
      (q.z && buch > 0.01 ? `<text transform="matrix(${g} ${g / 2} ${-g} ${g / 2} ${r1(m[0])} ${r1(m[1])}) scale(${(0.021 * buch).toFixed(4)})" text-anchor="middle" y="17" font-family="Space Mono, monospace" font-weight="700" font-size="50">${q.z}</text>` : "");
  },
  zeige(f) {
    // Kamera: erst mitten in der Straße, dann zurück, bis die Tastatur ins Bild passt, zuletzt wieder hinein
    const s = this.s, u = sanft(f, 48, 66) - sanft(f, 212, 34), Z = Math.exp(Math.log(5.4) * (1 - u)), ziel = this.t[this.ziel];
    const q = u > 0.999 ? 1 : (1 / 5.4 - 1 / Z) / (1 / 5.4 - 1), nah = ipw(7.8, this.fo[1], 30, s), fern = ipw(11.05, 5.7, 0, s);
    const cx = mische(nah[0], fern[0], q), cy = mische(nah[1], fern[1], q);
    this.k.setAttribute("transform", `translate(960 ${r1(mische(690, 500, u))}) scale(${Z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})`);
    this.k.style.setProperty("--k", (Math.pow(Z, -0.82)).toFixed(3));
    this.muster.forEach(m => m.setAttribute("patternTransform", `scale(${Math.pow(Z, -0.7).toFixed(3)})`));
    const druck = weg(f, 146, 7) - weg(f, 176, 12);
    this.t.forEach((t, i) => {
      const h = (t.j === undefined ? 20 : 26) - (i === this.ziel ? 17 * druck : 0); t.gruen = i === this.ziel && druck > 0.5;
      setze(t.e, this.taste(t, h, weg(f, 56 + (i % 10) * 3 + 2 * (t.j || 0), 16) - weg(f, 214, 16)));
    });
    // Die Person geht ein Stück über das Dach, hebt die Arme, sobald der Finger kommt, und bleibt stehen
    const o = ipw(this.fo[0], this.fo[1], 26, s), D0 = -190, basis = { g: 1.65, blick: 45, saat: 2 };
    const m = f < 60 ? { ...MENSCH.gang(f, { von: [D0, D0 / 2], bis: [0, 0], g: 1.65, takt: 10, schritt: 26, blick: 45 }), ...basis } : spielt(f, { x: 0, y: 0, ...basis }, [[130, 10, { seh: [0, -.8], kopf: { neig: -12 }, augen: "gross", brauen: "hoch", mund: "klein" }], [144, 10, { arme: [{ winkel: [128, 30], hand: "offen" }, { winkel: [128, 30], hand: "offen" }], mund: "o", lehne: -5 }], [200, 12, { arme: HAENGT, lehne: 0, kopf: { neig: 0 }, seh: [0, 0], augen: "punkt", brauen: "keine", mund: "laecheln" }]]);
    setze(this.fig, `<g transform="translate(${r1(o[0])} ${r1(o[1])}) scale(.15)">${mensch({ ...m, strich: 5.6 })}</g>`);
    const da = weg(f, 112, 30) - weg(f, 182, 26), sp = ipw(ziel.r + ziel.a / 2, ziel.l + ziel.b / 2, 26 - 17 * druck, s);
    zeig(this.hand, da > 0.002);
    const hx = 960 - fern[0] + sp[0] + 1300 * (1 - da), hy = 500 - fern[1] + sp[1] - 800 * (1 - da) - 60 * weg(f, 112, 30) * (1 - weg(f, 142, 9)) - 60 * weg(f, 176, 10);
    if (da > 0.002) setze(this.hand, handZeichnen({ haltung: "zeigt", ansicht: "ruecken", an: "zeigefinger", x: hx, y: hy, g: .6, dreh: 236, arm: 2600, strich: 5 }).ganz);
  }
};

/* ---- 20 Tür ins Weite --------------------------------------------------- */
/* Schild am Wegrand in der zweiten Fassung, 28 Bildpunkte hoch, sobald die Kamera nah ist */
const p4weiteTEXTE = { schild: ["QUELLE", "NENNEN"] };
const p4weite = {
  n: 270, varianten: { offen: "Landschaft ohne Schild", schild: "Schild am Wegrand, Person mit Locken" },
  baue(svg, v) {
    this.wer = v === "schild" ? "locken" : "";
    const s = this.s = 3.15, p = (r, l, z) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p4w", `<g transform="translate(905 420)"></g>`);
    const w = this.w = svg.lastElementChild; this.muster = [...svg.querySelectorAll("pattern")];
    w.innerHTML = kraft(zimmer(s, "p4w", { r1: 8, l1: 6.4, h: 124, links: fenster((u, z) => p(0, u, z), 3.6, 46, 1.5, 44) + fenster((u, z) => p(0, u, z), 1.0, 46, 1.5, 44) }));
    // Schrank an der rechten Rückwand: r 1.9 bis 6.3, Tiefe 1.0, Höhe 104
    const A = this.A = 1.75, B = this.B = 6.45, T = this.T = 1.0, h = this.h = 108;
    this.kiste = neu(w, kraft(kasten(A - 0.18, 0, 0, B - A + 0.36, T, h + 6, s, WEISS, WEISS, WEISS, 3.8)));
    const oe = [p(A, T, 5), p(B, T, 5), p(B, T, h), p(A, T, h)], x0 = oe[0][0], x1 = oe[1][0], m = [(x0 + x1) / 2, (oe[0][1] + oe[2][1]) / 2];
    this.m = m;
    neu(w, `<defs><clipPath id="p4w-o"><polygon points="${ecken(oe)}"/></clipPath></defs><g clip-path="url(#p4w-o)"><g transform="translate(${ecken([m]).replace(",", " ")})"></g></g>` + dehnbar(flaeche(oe, "none", 4.6)));
    this.land = w.lastElementChild.querySelector("g[transform]"); this.oe = oe;
    // Landschaft mit eigenem Horizont, unverzerrt: Der Schrank ist nur das Fenster dorthin
    const baum = (x, y, g, c = WEISS) => `<path d="M${x},${y}v${-26 * g}" stroke="${INK}" stroke-width="3.4"/><circle cx="${x}" cy="${y - 40 * g}" r="${20 * g}" fill="${c}" stroke="${INK}" stroke-width="3.4"/>`;
    this.land.innerHTML = dehnbar(`<rect x="-400" y="-400" width="800" height="800" fill="${PAPIER}"/><g class="wolken"></g>
      <path d="M-400,-10Q-250,-92 -120,-30Q0,-104 130,-40Q240,-96 400,-24V400H-400Z" fill="url(#p4wl)" stroke="${INK}" stroke-width="3.4"/>
      <path d="M-400,40Q-180,-16 0,22Q170,-22 400,30V400H-400Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.4"/>
      <path d="M-330,62L-210,22M-290,74L-160,18M-244,84L-116,16M-196,92L-74,17M60,16L150,72M100,8L214,66M140,4L276,62" stroke="${INK}" stroke-width="2.4"/>
      <path d="M-400,96Q-150,58 40,92Q220,70 400,104V400H-400Z" fill="${PAPIER}" stroke="${INK}" stroke-width="3.4"/>
      <path d="M-120,330C-70,220 40,180 26,136C16,104 -46,92 -30,60C-22,42 8,38 12,22L22,23C22,46 2,52 -6,66C-14,92 74,100 92,140C120,200 90,250 110,330Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.4"/>
      ${baum(-96, 40, 0.6)}${baum(-72, 34, 0.5)}${baum(118, 30, 0.6)}${baum(-128, 60, 0.9)}${baum(136, 118, 1.3, GRUEN)}
      <g transform="translate(56 14)"><path d="M-9,0L-5,-40H5L9,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.4"/><g class="rad"></g></g>`);
    if (v === "schild") this.land.insertAdjacentHTML("beforeend", dehnbar(`<path d="M120,190h12v34h-12Z" fill="${WEISS}" stroke="${INK}" stroke-width="3"/><rect x="81" y="134" width="90" height="56" fill="${WEISS}" stroke="${INK}" stroke-width="3.6"/>${p4weiteTEXTE.schild.map((t, i) => `<text x="126" y="${157 + i * 23}" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="20.5">${t}</text>`).join("")}`));
    this.wolken = this.land.querySelector(".wolken"); this.rad = this.land.querySelector(".rad");
    this.wolken.innerHTML = dehnbar([[-120, -118, 1], [120, -86, 0.8], [330, -128, 0.9]].map(([x, y, g]) => `<path transform="translate(${x} ${y}) scale(${g})" d="M-38,14A15,15 0 0 1 -34,-15A20,20 0 0 1 2,-22A17,17 0 0 1 32,-11A13,13 0 0 1 36,14Z" fill="${WEISS}" stroke="${INK}" stroke-width="${3.4 / g}"/>`).join(""));
    this.drin = neu(w, "", null); this.drin.setAttribute("clip-path", "url(#p4w-o)"); this.drin.innerHTML = "<g></g>";
    this.tueren = neu(w, ""); this.post = neu(w, "<g></g>".repeat(14)); this.fig = neu(w, ""); this.vor = this.post.nextSibling;
  },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), { A, B, T, h } = this, M = (A + B) / 2, K = "p4-weite";
    const auf = (weg(f, 30, 26) + 0.05 * wackel(f, 56, 20)) * (1 - weg(f, 246, 14)) * 2.62 + (f < 30 ? 0.06 * Math.max(0, Math.sin((f - 14) * 0.8)) * (f > 14 ? 1 : 0) : 0);
    const nah = 1 + 0.42 * (sanft(f, 62, 40) - sanft(f, 250, 16)); this.w.setAttribute("transform", `translate(${r1(mische(905, 905 - this.m[0] * 0.42 - 40, (nah - 1) / 0.42))} ${r1(mische(420, 640, (nah - 1) / 0.42))}) scale(${nah.toFixed(3)})`); this.w.style.setProperty("--k", (1 / nah).toFixed(4)); this.muster.forEach(m => m.setAttribute("patternTransform", `scale(${(1 / nah).toFixed(4)})`));
    // Türblätter drehen um die äußeren Kanten nach vorn
    const blattT = (r0, vz) => { const e = [r0 + vz * Math.cos(auf) * (M - A), T + Math.sin(auf) * (M - A)], q = (u, z) => p(mische(r0, e[0], u), mische(T, e[1], u), z); return flaeche([q(0, 4), q(1, 4), q(1, h + 1), q(0, h + 1)], auf < 0.9 || vz < 0 ? WEISS : "url(#p4w)", 3.8) + flaeche([q(0.14, 14), q(0.86, 14), q(0.86, h - 9), q(0.14, h - 9)], "none", 2.6) + strich(linie(q(0.9, 48), q(0.9, 60)), 7); };
    setze(this.tueren, kraft(blattT(A, 1) + blattT(B, -1)));
    const t = f - 30; [...this.wolken.children].forEach((c, i) => { const x = ((([-120, 120, 330][i] + 0.5 * f + 300) % 600) + 600) % 600 - 300; c.setAttribute("transform", `translate(${r1(x)} ${[-118, -86, -128][i]}) scale(${[1, 0.8, 0.9][i]})`); });
    setze(this.rad, dehnbar(`<g transform="translate(0 -40) rotate(${(f * 4) % 360})">${[0, 90, 180, 270].map(a => `<path d="M0,0V-32H9V-8Z" transform="rotate(${a})" fill="${WEISS}" stroke="${INK}" stroke-width="3"/>`).join("")}</g>`));
    // Blätter fliegen heraus
    [...this.post.children].forEach((g, i) => {
      const u = anteil(f, 44 + i * 5, 46), v = 1 - (1 - u) ** 1.7; zeig(g, u > 0 && u < 1); if (u <= 0 || u >= 1) return;
      const z = [-760 + 1300 * zufall(i + 5), 150 + 480 * zufall(i + 9)], [mx, my] = this.m;
      schiebe(g, mische(mx + 30 * (zufall(i) - 0.5), z[0], v), mische(my - 30, z[1], u * u) - 330 * (0.5 + zufall(i + 2)) * v * (1 - v) * 1.6 + 16 * Math.sin(u * 14 + i)); setze(g, blatt(i + 3 * v, 5 * v + i, 0.45 + 0.75 * v));
    });
    // Die Person staunt, geht hinein und den Weg hinauf
    const rein = f >= 178, G = 2.6, P0 = p(M - 0.1, 3.4, 0), P1 = p(M - 0.1, 1.05, 5);
    if (!rein) setze(this.fig, dehnbar(mensch({ wer: this.wer, ...(f < 132 ? spielt(f, { x: P0[0], y: P0[1], g: G, blick: 135, saat: 4, mund: "laecheln" }, [[30, 9, { lehne: -11, huefte: [3, 2.5], arme: [{ winkel: [74, 62], hand: "offen" }, { winkel: [74, 62], hand: "offen" }] }], [64, 14, { lehne: 0, huefte: [0, 0], arme: HAENGT }], [88, 12, { blick: 0, augen: "froh", brauen: "hoch", mund: "lachen", arme: [{ winkel: [118, 26], hand: "offen" }, { winkel: [118, 26], hand: "offen" }] }], [116, 12, { blick: 135, arme: HAENGT, mund: "laecheln", augen: "punkt", brauen: "keine" }]]) : { ...MENSCH.gang(f, { von: P0, bis: P1, g: G, ab: 132, takt: 11, schritt: 24, blick: 135 }), g: G }) })));
    zeig(this.fig, !rein); zeig(this.drin, rein && f < 256);
    if (rein) {
      // Weg in der Landschaft: Stützpunkte [x, y, Größe]; ein Schritt ist in jeder Entfernung gleich viele Körperlängen weit
      const W0 = [[...P1, 1], [this.m[0] - 12, this.m[1] + 172, 0.8], [this.m[0] + 52, this.m[1] + 142, 0.5], [this.m[0] - 14, this.m[1] + 72, 0.32], [this.m[0] + 14, this.m[1] + 34, 0.22]];
      if (!this.weg0) { this.weg0 = [[0, 0]]; let sum = 0, alt = W0[0]; for (let i = 1; i <= 200; i++) { const x = i / 50, k = Math.min(Math.floor(x), 3), q = [0, 1, 2].map(n => mische(W0[k][n], W0[k + 1][n], x - k)); sum += Math.hypot(q[0] - alt[0], q[1] - alt[1]) / q[2]; this.weg0.push([sum, x]); alt = q; } }
      const L = this.weg0.at(-1)[0], g = MENSCH.gang(f, { von: [0, 0], bis: [0, -L], g: G, ab: 178, takt: 6, schritt: 21, blick: 180 }), i = Math.max(1, this.weg0.findIndex(q => q[0] >= -g.y - .01)), a = this.weg0[i - 1], b = this.weg0[i], x = mische(a[1], b[1], klemme((-g.y - a[0]) / (b[0] - a[0]), 0, 1)), k = Math.min(Math.floor(x), 3), q = [0, 1, 2].map(n => mische(W0[k][n], W0[k + 1][n], x - k));
      const an = 178 + g.dauer, m = f < an ? { ...g, g: G } : spielt(f, { x: 0, y: -L, g: G, blick: 180 }, [[an, 6, { blick: 0, augen: "froh", mund: "lachen", arme: [{}, { winkel: [150, 30 + 14 * Math.sin(f * .35)], hand: "offen" }] }]]);
      setze(this.drin.firstChild, dehnbar(mensch({ ...m, wer: this.wer, strich: 5 / Math.pow(q[2], .8) }))); this.drin.firstChild.setAttribute("transform", `translate(${r1(q[0])} ${r1(q[1])}) scale(${q[2].toFixed(3)}) translate(0 ${r1(-m.y)})`);
    }
    // Vor der Schwelle verdeckt der Türflügel die Person nicht
    const vorne = f < 172; if (vorne !== this.v) { this.v = vorne; this.tueren.parentNode.insertBefore(this.tueren, vorne ? this.post : null); }
  }
};

/* ---- 22 Wände rücken näher ---------------------------------------------- */
const p4waende = {
  n: 230,
  baue(svg) {
    this.s = 3.0; svg.innerHTML = blatt0("p4e", `<g transform="translate(960 400)"><g></g><g></g><g></g><g></g><g></g></g>`);
    [this.raum, this.hinten, this.fig, this.vorn, this.rand] = svg.lastElementChild.children;
    this.w = svg.lastElementChild;
  },
  zeige(f) {
    // Die Wände rücken in fünf Stößen vor und geben am Ende nach
    const st = [16, 44, 68, 88, 104], s = this.s, p = (r, l, z) => ipw(r, l, z, s);
    let u = 0, stoss = 0; for (const a of st) { u += weg(f, a, 9) / 5; if (f >= a + 3 && f < a + 14) stoss = 7 * Math.sin((f - a) * 2.2) * (1 - (f - a - 3) / 11); }
    u -= weg(f, 186, 16) + 0.03 * wackel(f, 196, 18); u = Math.max(u, -0.05);
    const zit = f >= 122 && f < 186 ? 1.8 * Math.sin(f * 2.4) * anteil(f, 118, 10) : 0;
    const R0 = -3.9 + 2.5 * u, R1 = 3.9 - 2.45 * u, L0 = -3.3 + 1.95 * u, L1 = 3.3 - 1.95 * u, h = 104;
    schiebe(this.w, 960 + stoss + zit, 615 + stoss * 0.4);
    const b = L1 - L0, a = R1 - R0, wl = (q, z) => p(R0, L0 + q * b, z), wr = (q, z) => p(R0 + q * a, L0, z);
    const uhr = q => { const [x, y] = wr(0.5, 84), m = `matrix(1 -.5 0 1 ${r1(x)} ${r1(y)})`, t = f * 0.16; return `<g transform="matrix(1 .5 0 1 ${r1(x)} ${r1(y)})">${rechteck(-38, -38, 76, 76, WEISS, 5)}${strich(`M0,0L${r1(27 * Math.sin(t * 6))},${r1(-27 * Math.cos(t * 6))}M0,0L${r1(17 * Math.sin(t))},${r1(-17 * Math.cos(t))}`, 5)}</g>`; };
    setze(this.raum, zimmer(s, "p4e", { r0: R0, l0: L0, r1: R1, l1: L1, h, links: fenster(wl, 0.3, 48, 0.36, 40), rechts: uhr() }));
    // Möbel werden mitgeschoben: Ort im Raum, begrenzt von den Wänden
    const ding = (n, r, l, x, y, tief) => { const rr = Math.min(Math.max(r, R0 + 0.05), R1 - x - 0.05), ll = Math.min(Math.max(l, L0 + 0.05), L1 - y - 0.05); return [rr + ll, `<g transform="translate(${ecken([p(rr, ll, 0)]).replace(",", " ")})">${teil("p4-m-" + n, "p4e")}</g>`]; };
    setze(this.hinten, [ding("regal", -3.8, -1.5, 0.6, 2.06), ding("pflanze", 2.9, -3.0, 0.6, 0.6), ding("karteikasten", 0.4, -3.2, 0.7, 0.7)].sort((x, y) => x[0] - y[0]).map(x => x[1]).join(""));
    setze(this.vorn, [ding("karton", -2.9, 2.4, 0.9, 0.7), ding("akten", 2.8, 2.5, 0.75, 0.55)].map(x => x[1]).join(""));
    // Vorderwände nur als Sockel, damit man hineinsieht
    const z = 13, d = 0.22;
    setze(this.rand, kasten(R0 - d, L1, -12, R1 - R0 + 2 * d, d, 12 + z, s, "url(#p4e)") + kasten(R1, L0 - d, -12, d, L1 - L0 + d, 12 + z, s, "url(#p4e)"));
    const [X, Y] = p(0.1, 0.15, 0), z1 = 1.5 * Math.sin(f * 1.9) * spanne(f, 124, 8, 184, 6), schirm = [{ winkel: [44, 112], hand: "offen", lage: "vorn" }, { winkel: [44, 112], hand: "offen", lage: "vorn" }], stemmt = [{ winkel: [92 + z1, 24], hand: "offen" }, { winkel: [92 - z1, 24], hand: "offen" }];
    setze(this.fig, mensch(spielt(f, { x: X, y: Y, g: 2.6, blick: 0, saat: 3, mund: "laecheln" }, [[18, 9, { blick: -45, augen: "gross", brauen: "hoch", mund: "klein" }], [40, 14, { blick: 45 }], [62, 9, { blick: 0, brauen: "sorge" }], [72, 14, { arme: schirm, huefte: [0, 2.5], kopf: { neig: 0, dy: 1.5 }, mund: "welle" }], [118, 12, { arme: stemmt, huefte: [0, 1.5], augen: "kneifen", mund: "gepresst" }], [188, 14, { arme: HAENGT, huefte: [0, 0], kopf: { neig: 0, dy: 0 }, augen: "zu", brauen: "keine", mund: "o" }], [210, 10, { augen: "punkt", mund: "laecheln" }]])));
  }
};

/* ---- 29 Im Inneren des Geräts ------------------------------------------- */
const p4innen = {
  n: 250,
  baue(svg) {
    svg.innerHTML = blatt0("p4i", `<g class="a"></g><defs><clipPath id="p4i-c"><rect x="-6" y="-6" width="${W + 12}" height="${H + 12}"/></clipPath></defs><g class="b"><g clip-path="url(#p4i-c)"></g></g>`);
    this.a = svg.querySelector(".a"); this.b = svg.querySelector(".b"); const b = this.b.firstChild;
    // Außen: Laptop auf dem Tisch. Bildschirm als Parallelogramm (Maße aus der Zeichnung, s = 11, hier 1,5-fach)
    const g = 1.9, o = [1080, 640], T = 5.6 * g * 2;
    const q = (x, y) => [o[0] + g * x, o[1] + g * y];
    this.a.innerHTML = `<g transform="translate(${o[0]} ${o[1] + 6})">${kasten(-0.85, -0.6, -14, 2.35, 2.2, 14, 16.5, "url(#p4i)", PAPIER, WEISS, 5)}</g><g transform="translate(${o}) scale(${g})">${this.laptop()}</g>`;
    const [ol, or, ul] = [[.05, .91], [.95, .91], [.05, .17]].map(([a, b]) => q(...this.deckel(a, b)));
    this.M = [(or[0] - ol[0]) / W, (or[1] - ol[1]) / W, (ul[0] - ol[0]) / H, (ul[1] - ol[1]) / H, ol[0], ol[1]];
    this.rahmen = neu(this.b, `<rect width="${W}" height="${H}" fill="none" stroke="${INK}" stroke-width="26"/>`);
    // Innen: Leiterplatte, ein Band mit Briefen, dahinter die Fächer
    const s = this.s = 2.9, p = (r, l, z) => ipw(r, l, z, s);
    b.innerHTML = `<rect x="-6" y="-6" width="${W + 12}" height="${H + 12}" fill="${PAPIER}"/><g transform="translate(850 330)"></g>`;
    const w = this.w = b.lastElementChild;
    let bahn = ""; const punkte = [];
    for (const [r, l, n] of [[1, 5.4, 5], [1.6, 6.2, 6], [7.4, 5.2, 3], [6.8, 6.4, 3.4], [0.6, 1.4, 1], [9.6, 1.2, 1.2]]) { const e = [r + n * 0.7, l + 0.5]; bahn += linie(p(r, l, 0), p(r + n * 0.5, l, 0), p(e[0], e[1], 0), p(r + n, e[1], 0)); punkte.push([r, l], [r + n, e[1]]); }
    let g0 = kasten(0, 0, -12, 11.5, 7.4, 12, s, "url(#p4i)", PAPIER) + strich(bahn, 2.4) + punkte.map(([r, l]) => flaeche([p(r - 0.12, l - 0.12, 0), p(r + 0.12, l - 0.12, 0), p(r + 0.12, l + 0.12, 0), p(r - 0.12, l + 0.12, 0)], WEISS, 2.4)).join("");
    // Fächerwand: 9 mal 3 Fächer an der hinteren rechten Kante
    g0 += kasten(1, 0.1, 0, 9.4, 0.9, 92, s, "url(#p4i)");
    this.fach = (i, j) => [1.25 + i * 1.02, 1.0, 12 + j * 26];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const [r, l, z] = this.fach(i, j); g0 += flaeche([p(r, l, z), p(r + 0.84, l, z), p(r + 0.84, l, z + 21), p(r, l, z + 21)], WEISS, 2.6); if (zufall(i * 3 + j) > 0.35) g0 += flaeche([p(r + 0.1, l, z), p(r + 0.7, l, z), p(r + 0.7, l, z + 11), p(r + 0.1, l, z + 11)], "url(#p4il)", 2.2); }
    w.innerHTML = g0;
    this.leute = neu(w, "<g></g><g></g>").children;
    neu(w, kasten(0.4, 3.7, 0, 10.7, 1.2, 30, s, "url(#p4i)", WEISS));
    this.band = neu(w, ""); this.flug = neu(w, ""); this.traeger = neu(w, "");
  },
  /* Laptop: dünner Boden mit Tasten und Berührungsfeld, Deckel mit schwarzem Rahmen. deckel(a, b) und boden(u, v) in Anteilen */
  deckel: (a, b) => [-237.6 + 237.6 * a - 31.7 * b, 96.8 - 118.8 * a - 191.8 * b],
  laptop() {
    const o = (u, v) => [-237.6 + 171.6 * u + 237.6 * v, 96.8 + 85.8 * u - 118.8 * v], feld_ = (u0, v0, u1, v1, w) => flaeche([o(u0, v0), o(u1, v0), o(u1, v1), o(u0, v1)], WEISS, w), t = q => [q[0], q[1] + 9], k = this.deckel, d = q => [q[0] - 5, q[1] - 2.5];
    let g = flaeche([o(0, 0), o(1, 0), t(o(1, 0)), t(o(0, 0))], "url(#p4i)", 2.6) + flaeche([o(1, 0), o(1, 1), t(o(1, 1)), t(o(1, 0))], WEISS, 2.6) + flaeche([o(0, 0), o(1, 0), o(1, 1), o(0, 1)], WEISS, 2.6);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 12; j++) g += feld_(.12 + i * .1, .06 + j * .074, .12 + i * .1 + .078, .06 + j * .074 + .058, 1.3);
    g += feld_(.52, .06, .598, .2, 1.3) + feld_(.52, .216, .598, .7, 1.3) + feld_(.52, .716, .598, .932, 1.3) + feld_(.68, .36, .93, .64, 1.6);
    return g + flaeche([d(k(0, 0)), d(k(0, 1)), d(k(1, 1)), k(1, 1), k(0, 1), k(0, 0)], WEISS, 2.4) + flaeche([k(0, 0), k(0, 1), k(1, 1), k(1, 0)], INK, 2.6);
  },
  brief(p, w = 0) { return `<g transform="translate(${ecken([p]).replace(",", " ")}) rotate(${r1(w)})">${flaeche([[-30, -20], [30, -20], [30, 20], [-30, 20]], WEISS, 3.4)}${strich("M-30,-20L0,4L30,-20", 3)}</g>`; },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), M = this.M;
    // Fahrt in den Bildschirm: Die Fläche wächst und richtet sich dabei auf
    const u = sanft(f, 26, 54) - sanft(f, 200, 44), g0 = Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])), g = Math.exp(Math.log(g0) * (1 - u)), t = u * u, q = (g - g0) / (1 - g0);
    const L = [0, 1, 2, 3].map(i => g * mische(M[i] / g0, [1, 0, 0, 1][i], t)), m0 = [M[0] * W / 2 + M[2] * H / 2 + M[4], M[1] * W / 2 + M[3] * H / 2 + M[5]], m = [mische(m0[0], W / 2, q), mische(m0[1], H / 2, q)];
    const B = [...L, m[0] - L[0] * W / 2 - L[2] * H / 2, m[1] - L[1] * W / 2 - L[3] * H / 2];
    this.b.setAttribute("transform", `matrix(${B.map(x => +x.toFixed(5)).join(" ")})`);
    // die Kamera für das Äußere ist B · M⁻¹
    const D = M[0] * M[3] - M[1] * M[2], I = [M[3] / D, -M[1] / D, -M[2] / D, M[0] / D]; I.push(-(I[0] * M[4] + I[2] * M[5]), -(I[1] * M[4] + I[3] * M[5]));
    const C = [B[0] * I[0] + B[2] * I[1], B[1] * I[0] + B[3] * I[1], B[0] * I[2] + B[2] * I[3], B[1] * I[2] + B[3] * I[3], B[0] * I[4] + B[2] * I[5] + B[4], B[1] * I[4] + B[3] * I[5] + B[5]];
    this.a.setAttribute("transform", `matrix(${C.map(x => +x.toFixed(5)).join(" ")})`); zeig(this.a, u < 0.995); zeig(this.rahmen, u < 0.999);
    // Band: alle 25 Bilder ein Brief; die beiden greifen abwechselnd zu
    const T = 25, zieht = 1.7, ort = [3.7, 7.1]; let band = "", nah = "";
    for (let k = -1; k < 8; k++) {
      const r = 0.5 + (k + (f % T) / T) * zieht, nr = k - Math.floor(f / T);          // Nummer des Briefs, zählt vom Eingang
      const bei = ((nr % 2) + 2) % 2, halt = ort[bei]; if (r < 0.6 || r > 10.6 || r > halt) continue;
      band += `<g transform="translate(${ecken([p(r, 4.12, 30)]).replace(",", " ")})">${flaeche([ipw(-0.45, -0.36, 0, s), ipw(0.45, -0.36, 0, s), ipw(0.45, 0.36, 0, s), ipw(-0.45, 0.36, 0, s)], WEISS, 3)}${strich(linie(ipw(-0.45, 0.36, 0, s), ipw(0, -0.02, 0, s), ipw(0.45, 0.36, 0, s)), 2.4)}</g>`;
    }
    let st = ""; for (let i = 0; i < 12; i++) { const r = 0.4 + ((i * 0.9 + f / T * zieht) % 10.7); st += linie(p(r, 4.9, 3), p(r, 4.9, 26)); }
    setze(this.band, band + strich(st, 2));
    // Wurf: Brief erreicht die Hand zum Zeitpunkt t0 und fliegt in ein Fach
    let flug = ""; const P = [-99, -99];
    for (let nr = -14; nr < 4; nr++) {
      const bei = ((nr % 2) + 2) % 2, t0 = ((ort[bei] - 0.5) / zieht - nr) * T, d = f - t0; if (d < -10 || d > 30) continue;
      P[bei] = d;
      if (d < 0 || d > 20) continue;
      const a = p(ort[bei], 4.12, 32), z = this.fach(Math.floor(zufall(nr + 40) * 9), Math.floor(zufall(nr + 60) * 3)), e = p(z[0] + 0.42, 1.0, z[2] + 10), v = d < 8 ? 0 : (d - 8) / 12, hoch = d < 8 ? d / 8 : 1, h = [a[0] - 14 * haus(hoch), a[1] - 96 * haus(hoch)];
      flug += v > 0 ? `<g>${this.brief([mische(h[0], e[0], v), mische(h[1], e[1], v) - 260 * v * (1 - v)], 360 * v)}</g>` : this.brief(h, 0);
    }
    setze(this.flug, flug);
    // Beide stehen hinter dem Band, nehmen den Brief mit einer Hand herunter und werfen ihn über die Schulter ins Fach
    [0, 1].forEach(i => {
      const [x, y] = p(ort[i], 3.4, 0), d = P[i], a = p(ort[i], 4.12, 32), ruhe = [x - 38, y - 88], hoch = [a[0] - 14, a[1] - 96], zu = d <= -98 ? ruhe : d < 0 ? lerp2(ruhe, a, weich((d + 10) / 10)) : d < 8 ? lerp2(a, hoch, haus(d / 8)) : d < 14 ? lerp2(hoch, [hoch[0] + 6, hoch[1] - 12], weich((d - 8) / 6)) : lerp2([hoch[0] + 6, hoch[1] - 12], ruhe, weich((d - 14) / 14));
      const nah = d <= -98 ? 0 : weich((d + 10) / 10) * (1 - weich(d / 9)), wurf = spanne(d, 4, 6, 12, 12);
      setze(this.leute[i], mensch({ x, y, g: 2.4, blick: 0, saat: 3 + i, lid: MENSCH.lid(f, 3 + i), mund: wurf > .3 ? "froh" : "ruhig", brauen: wurf > .3 ? "hoch" : "keine", seh: [-.3 * nah, .7 * nah - .5 * wurf], lehne: -7 * nah, kruemme: 6 * nah, kopf: { neig: -5 * nah - 4 * wurf }, arme: [{ zu, hand: d > 8 && d < 18 ? "offen" : "locker", lage: "vorn" }, { zu: [x + 34, y - 88], lage: "vorn" }] }));
    });
    // Die dritte trägt ein Paket nach vorn hinaus
    const da = f > 30 && f < 262, A = p(-0.6, 6.3, 0), E = p(12.4, 6.3, 0), tr = MENSCH.gang(f, { von: A, bis: E, g: 2.4, ab: 30, takt: 12, schritt: 24, blick: 45 }), da2 = da && tr.x < E[0] - 40; zeig(this.traeger, da2);
    if (da2) { const o = [tr.x + 34, tr.y - 74], wip = Math.sin((f - 30) / 12 * Math.PI * 2) * 1.2; setze(this.traeger, mensch({ ...tr, g: 2.4, saat: 6, lid: MENSCH.lid(f, 6), mund: "ruhig", lehne: -3, arme: [{ zu: [o[0] - 22, o[1] - 14 + wip], hand: "offen", lage: "vorn" }, { zu: [o[0] + 20, o[1] - 32 + wip], hand: "offen", lage: "zwischen" }], ding: `<g transform="translate(${r1(o[0])} ${r1(o[1] + wip)})">${kasten(-0.42, -0.42, 0, 0.84, 0.84, 17, s, "url(#p4i)")}${strich(linie(ipw(0, 0.42, 17, s), ipw(0, -0.42, 17, s)), 3)}</g>` })); }
  }
};

/* ---- 31 Netz unter dem Boden -------------------------------------------- */
const p4netz = {
  n: 240,
  baue(svg) {
    const M = MASS["p4-stadt"], s = this.s = M.s, p = (r, l, z) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p4n", `<g></g>`); const w = this.w = svg.lastElementChild; schiebe(w, 912, 470);
    this.haus = Object.entries(M.fuss).filter(([k]) => k[0] === "h").map(([, q]) => [q[0] + q[3] / 2, q[1] + q[4] / 2]);
    // Untergrund: eine Platte mit Leitungen, je Haus ein Anschluss
    const A = this.haus.map(([r, l]) => [r, l]), wege = this.wege = [[0, 1], [1, 2], [2, 3], [0, 4], [4, 7], [1, 5], [5, 8], [3, 6], [6, 10], [7, 8], [8, 9], [9, 10], [2, 9], [5, 6], [4, 5]];
    const eck = (a, b) => [A[a], [A[b][0], A[a][1]], A[b]];                                        // erst entlang l, dann entlang r
    let g = kasten(0, 0, -12, 11, 9, 12, s, "url(#p4n)", "url(#p4nl)");
    const rohr = (c, b) => wege.map(e => `<polyline points="${ecken(eck(...e).map(x => p(x[0], x[1], 2)))}" fill="none" stroke="${c}" stroke-width="${b}" stroke-linejoin="round"/>`).join("");
    g += rohr(INK, 13) + rohr(WEISS, 6) + A.map(([r, l]) => kasten(r - 0.34, l - 0.34, 0, 0.68, 0.68, 9, s, "url(#p4n)", WEISS, WEISS, 3)).join("");
    this.unten = neu(w, g); this.puls = neu(w, ""); this.kabel = neu(w, ""); this.eck = eck;
    this.oben = neu(w, `<g>${szene("p4-stadt", "p4nx").replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${Math.max(+w, 2.6)}"`)}</g><g></g>`);
    const q = this.oben.firstChild; q.querySelectorAll("g[clip-path]").forEach(e => e.removeAttribute("clip-path"));
    const v = weltIn(q), [ox, oy] = versatz(v); q.querySelectorAll("rect").forEach(r => { if (+r.getAttribute("width") >= 1900) r.remove(); });
    q.setAttribute("transform", `translate(${-ox} ${-oy})`); this.fig = this.oben.lastChild;
    this.tour = [4, 7, 8, 9, 10, 6, 3]; this.mitte = [];
  },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), u = weg(f, 26, 40) - weg(f, 204, 26), z = Math.max(8 + 108 * u + 1.5 * wackel(f, 12, 14), 8);
    schiebe(this.w, 912, 400 + 105 * u);
    schiebe(this.oben, 0, -(z + 4) * s);
    // Kabel hängen vom Haus zum Anschluss und straffen sich
    let d = ""; const kab = (c, b) => this.haus.map(([r, l]) => `<path d="${linie(p(r, l, 9), p(r, l, z - 8))}" stroke="${c}" stroke-width="${b}"/>`).join("");
    setze(this.kabel, u > 0.02 ? kab(INK, 11) + kab(WEISS, 4.6) : "");
    // eine grüne Nachricht läuft durch das Netz, jedes erreichte Haus reckt sich
    const T = 19, AB = 72, k = Math.floor((f - AB) / T); let g = "";
    if (f >= AB && k < 6) {
      const t = (f - AB) / T - k, w = this.eck(this.tour[k], this.tour[k + 1]), L = [0, 1].map(n => Math.abs(w[n + 1][0] - w[n][0]) + Math.abs(w[n + 1][1] - w[n][1])), x = t * (L[0] + L[1]), n = x < L[0] ? 0 : 1, y = L[n] ? (n ? x - L[0] : x) / L[n] : 0;
      const o = [0, 1].map(c => mische(w[n][c], w[n + 1][c], y)); g = kasten(o[0] - 0.3, o[1] - 0.3, 2, 0.6, 0.6, 12, s, GRUEN, GRUEN, GRUEN, 3.4);
    }
    setze(this.puls, g);
    this.haus.forEach((h, i) => { const e = ding(this.oben, "h" + i), m = this.tour.indexOf(i), b = m < 0 ? 999 : AB + m * T; if (!this.mitte[i]) this.mitte[i] = mitteVon(e); const c = this.mitte[i], y0 = c[1] + c[3] / 2, h1 = spanne(f, b, 6, b + 8, 12); e.setAttribute("transform", `translate(${r1(c[0])} ${r1(y0)}) scale(${(1 - .06 * h1).toFixed(3)} ${(1 + .2 * h1).toFixed(3)}) translate(${r1(-c[0])} ${r1(-y0)})`); });
    // Eine Person am Rand sieht nach unten
    const [X, Y] = p(8.0, 8.45, 0);
    setze(this.fig, mensch(spielt(f, { x: X, y: Y, g: 1.05, strich: 3.4, blick: 45, saat: 5, mund: "laecheln" }, [[28, 10, { arme: [{ winkel: [70, 30], hand: "offen" }, { winkel: [70, 30], hand: "offen" }], huefte: [0, 2], augen: "gross", brauen: "hoch", mund: "o" }], [62, 14, { blick: -45, lehne: 15, kruemme: 12, huefte: [-3, 2], arme: [{ winkel: [18, 40] }, { winkel: [18, 40] }], kopf: { neig: 8 }, seh: [0, .7], mund: "klein" }], [204, 14, { blick: 45, lehne: 0, kruemme: 0, huefte: [0, 0], kopf: { neig: 0 }, seh: [0, 0], arme: HAENGT, augen: "punkt", brauen: "keine", mund: "laecheln" }]])));
  }
};

/* ---- 32 Zeitraffer ------------------------------------------------------ */
const p4zeit = {
  n: 270,
  baue(svg) {
    const s = this.s = 3.0, p = this.p = (r, l, z) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p4z", `<g transform="translate(925 475)"></g>`); const w = svg.lastElementChild;
    w.innerHTML = zimmer(s, "p4z", { r1: 7.6, l1: 6.6, h: 122 });
    this.riss = neu(w, ""); this.wand = neu(w, ""); this.netz = neu(w, ""); this.hinten = neu(w, ""); this.tisch = neu(w, `<g transform="translate(${ecken([p(4.6, 0.5, 0)]).replace(",", " ")})">${teil("p4-m-tisch", "p4z")}</g>`);
    this.geraet = neu(w, ""); this.pflanze = neu(w, ""); this.stapel = neu(w, ""); this.kal = neu(w, ""); this.fig = neu(w, "");
    // Trieb: vom Topf an der linken Wand hinauf und unter der Decke entlang
    const t0 = p(0.75, 4.7, 26); this.topf = p(0.45, 4.4, 0);
    const k = [t0, [t0[0] - 10, t0[1] - 60], [t0[0] + 16, t0[1] - 130], [t0[0] - 6, t0[1] - 200], [t0[0] + 14, t0[1] - 262]];
    [4.0, 3.2, 2.3, 1.4, 0.6].forEach((l, i) => k.push(p(0.1, l, 113 + (i % 2) * 5))); [1.0, 2.0, 3.0].forEach((r, i) => k.push(p(r, 0.1, 114 - (i % 2) * 5)));
    this.trieb = [];
    for (let i = 0; i < k.length - 1; i++) { const q = j => k[Math.min(Math.max(j, 0), k.length - 1)]; for (let v = 0; v < 8; v++) { const t = v / 8, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; this.trieb.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t))); } }
  },
  zeige(f) {
    // T läuft von 0 bis 1 durch die Jahre, davor und danach steht die Zeit
    const s = this.s, p = this.p, lauf = anteil(f, 20, 178), T = lauf * lauf * (3 - 2 * lauf) * 0.6 + lauf * 0.4;
    // Wanduhr und Kalender
    const wr = (u, z) => p(u, 0, z), [ux, uy] = wr(3.6, 92), z = T * 46, wl = (l, zz) => p(0, l, zz);
    const [fx, fy] = wr(5.3, 58), tag = (T * 7) % 1, sonne = tag * 150 - 75;                      // im Fenster ziehen Sonne und Mond vorbei
    const mond = Math.floor(T * 7) % 2;
    let g = `<g transform="matrix(1 .5 0 1 ${r1(ux)} ${r1(uy)})">${rechteck(-36, -36, 72, 72, WEISS, 5)}${strich(`M0,0L${r1(26 * Math.sin(z * 4))},${r1(-26 * Math.cos(z * 4))}M0,0L${r1(16 * Math.sin(z))},${r1(-16 * Math.cos(z))}`, 5)}</g>`;
    g += `<defs><clipPath id="p4z-f"><rect x="0" y="-128" width="132" height="128"/></clipPath></defs><g transform="matrix(1 .5 0 1 ${r1(fx)} ${r1(fy)})">${rechteck(-9, -137, 150, 146, WEISS, 4)}${rechteck(0, -128, 132, 128, PAPIER, 3)}<g clip-path="url(#p4z-f)"><g transform="translate(${r1(66 + sonne * 1.2)} ${r1(-84 + 0.012 * sonne * sonne)})">${mond ? `<path d="M8,-19A20,20 0 1 0 8,19A15,15 0 1 1 8,-19Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.4"/>` : `<circle r="17" fill="${WEISS}" stroke="${INK}" stroke-width="3.4"/>${strich([0, 1, 2, 3, 4, 5, 6, 7].map(i => `M${r1(24 * Math.cos(i * 0.785))},${r1(24 * Math.sin(i * 0.785))}L${r1(32 * Math.cos(i * 0.785))},${r1(32 * Math.sin(i * 0.785))}`).join(""), 3.4)}`}</g></g>${strich("M66,-128V0M0,-64H132", 3)}</g>`;
    // Bild an der linken Wand hängt mit den Jahren schief
    const [bx, by] = wl(2.55, 74), schief = 16 * weg(f, 96, 8) + 0.4 * wackel(f, 100, 24, 10);
    g += `<g transform="matrix(1 -.5 0 1 ${r1(bx)} ${r1(by)})"><g transform="translate(-44 -34) rotate(${r1(schief)})">${rechteck(0, 0, 88, 66, WEISS, 5)}${strich("M10,54L32,24L48,44L58,32L78,54", 3.4)}</g></g>`;
    setze(this.wand, g);
    // Risse und Spinnennetz wachsen
    const rl = this.rl = [[[1.05, 122], [1.2, 108], [1.0, 97], [1.22, 84], [1.1, 74]], [[1.2, 108], [1.5, 101], [1.62, 92]], [[1.22, 84], [0.95, 78], [0.85, 68]]].map(q => q.map(x => wl(...x))), ur = anteil(f, 74, 100);
    setze(this.riss, ur > 0 ? rl.map(q => `<path d="${linie(...q)}" pathLength="100" stroke-dasharray="${r1(100 * ur)} 200" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`).join("") : "");
    const un = weg(f, 120, 50), [ex, ey] = p(7.6, 0, 122); let nd = "";
    if (un > 0.02) { const st = [0, 0.25, 0.5, 0.75, 1].map(v => [mische(-150, 0, v) * un, mische(-75, 120, v) * un]); st.forEach(q => { nd += `M0,0L${r1(q[0])},${r1(q[1])}`; }); [0.35, 0.65, 0.92].forEach(k => { nd += "M" + ecken([st[0].map(x => x * k)]); st.slice(1).forEach((q, i) => { const m = [0, 1].map(c => (st[i][c] + q[c]) / 2 * k * 0.86); nd += `Q${ecken([m])} ${ecken([q.map(x => x * k)])}`; }); }); }
    setze(this.netz, nd ? `<g transform="translate(${r1(ex)} ${r1(ey)})">${strich(nd, 2.4)}</g>` : "");
    // Geräte wechseln: Zettelkasten, klobiger Bildschirm, flacher Bildschirm, Laptop
    const an = [-20, 62, 104, 146], ge = [["karteikasten", 5.0, 0.7], null, ["bildschirm", 5.2, 0.6], ["laptop", 5.1, 0.7]]; let gg = "";
    an.forEach((ab, i) => {
      const bis = an[i + 1] || 999; if (f < ab || f >= bis) return;
      const v = weg(f, ab, 10), o = p(...(ge[i] ? ge[i].slice(1) : [5.55, 1.1]), 24), y = -60 * (1 - v) - huepf(f, ab + 7, 7, 8), k = 0.5 + 0.5 * v;
      const innen = ge[i] ? teil("p4-m-" + ge[i][0], "p4z") : quader(s, { m: [0, 0], a: 0.95, b: 1.05, h: 5, raster: "url(#p4z)" }) + quader(s, { m: [0, 0], z: 5, a: 1.0, b: 1.1, h: 27, raster: "url(#p4z)", male: { vorn: q => feld(q, 0.12, 0.24, 0.88, 0.9, PAPIER) + strich(zeile(q, [0.2, 0.74], [0.6, 0.74]) + zeile(q, [0.2, 0.58], [0.72, 0.58]) + zeile(q, [0.7, 0.12], [0.85, 0.12]), 3) } });
      gg += `<g transform="translate(${r1(o[0])} ${r1(o[1] + y)}) scale(${k.toFixed(3)})">${innen}</g>`;
    });
    setze(this.geraet, gg);
    // Die Pflanze wächst bis unter die Decke
    const up = anteil(f, 30, 160), n = Math.max(2, Math.floor(up * this.trieb.length)), tr = this.trieb.slice(0, n + 1); let pf = "";
    for (let i = 3; i < n; i += 4) { const g0 = Math.min((n - i) / 10, 1), a = (i % 8 < 4 ? -1 : 1) * 62 + (i > 32 ? 20 : 0), [x, y] = this.trieb[i]; pf += `<path transform="translate(${r1(x)} ${r1(y)}) rotate(${a}) scale(${g0.toFixed(2)})" d="M0,0C-17,-14 -15,-38 0,-50C15,-38 17,-14 0,0ZM0,-4V-40" fill="${WEISS}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`; }
    setze(this.pflanze, `${zug(tr, 9, INK)}${zug(tr, 3.4, WEISS)}${pf}<g transform="translate(${ecken([this.topf]).replace(",", " ")})">${quader(s, { m: [0.3, 0.3], a: 0.52, b: 0.52, h: 18, raster: "url(#p4z)" })}${quader(s, { m: [0.3, 0.3], z: 18, a: 0.66, b: 0.66, h: 6, raster: "url(#p4z)" })}</g>`);
    // Akten türmen sich
    let st = ""; const zahl = Math.floor(T * 7.5); for (let i = 0; i < zahl; i++) { const ab = i, o = p(5.6 + 0.1 * (zufall(i + 2) - 0.5), 4.0 + 0.16 * (zufall(i + 9) - 0.5), i * 14); st += `<g transform="translate(${r1(o[0])} ${r1(o[1])})">${teil("p4-m-akten", "p4z")}</g>`; }
    setze(this.stapel, st);
    // Kalenderblätter fliegen durch den Raum
    let ka = ""; for (let i = 0; i < 16; i++) { const v = (f - 24 - i * 10.4) / 34; if (v <= 0 || v >= 1) continue; const [x0, y0] = [ux + 40, uy + 120]; ka += `<g transform="translate(${r1(x0 - 720 * v * (0.6 + 0.4 * zufall(i)))} ${r1(y0 + 40 + 420 * v * v - 260 * v * (1 - v) + 18 * Math.sin(v * 12 + i))})">${blatt(i + 4 * v, 5 * v + i, 0.8)}</g>`; }
    setze(this.kal, ka);
    // Nur der Bart zeigt, wie viel Zeit vergangen ist
    const b = f < 58 ? 0 : f < 104 ? 1 : f < 156 ? 2 : 3, zu = [14, 50, 92, 136, 178, 206].some(a => f >= a && f < a + 5), [X, Y] = p(3.6, 4.3, 0), G = 2.7;
    // Ganz am Schluss kommt der Bescheid: Er pendelt herab, und beide Hände nehmen ihn vor dem Bauch an
    const v = anteil(f, 198, 36), e = [X, Y - 92], naht = weich((f - 216) / 16);
    const brief = v > 0 ? `<g transform="translate(${r1(e[0] + 120 * Math.sin(v * 9) * (1 - v))} ${r1(mische(-560, e[1], 1 - (1 - v) ** 1.5))}) rotate(${r1(26 * Math.cos(v * 9) * (1 - v))})">${rechteck(-31, -42, 62, 82, WEISS, 5)}${strich("M-18,-26H18M-18,-13H18", 4)}${rechteck(-15, 0, 30, 28, GRUEN, 3.5)}${haken(0, 14, 20, 5)}</g>` : "";
    const hand = s => naht > 0 ? { von: {}, nach: { zu: [X + s * 31, Y - 74], lage: "vorn" }, t: naht } : {};
    setze(this.fig, mensch({ x: X, y: Y, g: G, blick: 0, wer: [undefined, "dreitagebart", "vollbart", "langerbart"][b], augen: zu ? "zu" : naht > .8 ? "froh" : "punkt", seh: [.5 * Math.sin(v * 9) * (v > 0 ? 1 - v : 0), v > 0 && v < 1 ? -.7 + 1.2 * v : 0], brauen: v > .3 ? "hoch" : "keine", mund: naht > .8 ? "froh" : "ruhig", arme: [hand(-1), hand(1)], ding: brief }));
  }
};

/* ---- 36 Raum ohne Tür --------------------------------------------------- */
const p4ohnetuer = {
  n: 272,
  baue(svg) {
    const s = this.s = 3.1, p = (r, l, z) => ipw(r, l, z, s), wl = (u, z) => p(0, u, z), wr = (u, z) => p(u, 0, z);
    svg.innerHTML = blatt0("p4o", `<g transform="translate(925 440)"></g>`); const w = svg.lastElementChild;
    w.innerHTML = zimmer(s, "p4o", { r1: 7.6, l1: 6.6, h: 112, rechts: fenster(wr, 4.6, 50, 1.9, 42) });
    this.tuer = neu(w, ""); this.wl = wl; this.klinke = neu(w, "");
    neu(w, `<g transform="translate(${ecken([p(6.6, 0.4, 0)]).replace(",", " ")})">${teil("p4-m-pflanze", "p4o")}</g>`);
    this.fig = neu(w, "");
  },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), q = this.wl, A = 2.35, B = 4.25, h = 90;
    // Sobald niemand hinsieht, löst sich die Tür auf; am Ende kommt sie ebenso zurück
    const u = anteil(f, 16, 26) - anteil(f, 214, 24), voll = u <= 0, x = mische(B, A, haus(u));   // der Rollgang läuft von links nach rechts
    let g = flaeche([q(A, 0), q(B, 0), q(B, h), q(A, h)], "none", 4).replace("<polygon", '<polygon stroke-dasharray="20 15"');
    if (u < 1) g += flaeche([q(A, 0), q(x, 0), q(x, h), q(A, h)], WEISS, 4.6) +
      `<defs><clipPath id="p4o-c"><polygon points="${ecken([q(A, -2), q(x, -2), q(x, h + 2), q(A, h + 2)])}"/></clipPath></defs><g clip-path="url(#p4o-c)">${flaeche([q(A + 0.14, 0), q(B - 0.14, 0), q(B - 0.14, h - 5), q(A + 0.14, h - 5)], WEISS, 3)}${flaeche([q(A + 0.42, 46), q(B - 0.42, 46), q(B - 0.42, h - 14), q(A + 0.42, h - 14)], PAPIER, 2.6)}${flaeche([q(A + 0.42, 9), q(B - 0.42, 9), q(B - 0.42, 34), q(A + 0.42, 34)], WEISS, 2.6)}</g>`;
    setze(this.tuer, g);
    // Die Klinke fällt als Letztes und rollt nicht zurück, bis die Tür wieder da ist
    const k0 = q(B - 0.34, 40), t = anteil(f, 22, 11), hopp = huepf(f, 33, 9, 26) + huepf(f, 42, 6, 8), z = anteil(f, 222, 12), y0 = p(0.45, B - 0.2, 0);
    schiebe(this.klinke, mische(mische(k0[0], y0[0], t), k0[0], z), mische(mische(k0[1], y0[1], t * t), k0[1], z) - hopp - 60 * z * (1 - z), ` rotate(${r1(160 * t * (1 - z))})`);
    setze(this.klinke, zug([[-2, 0], [20, -10]], 13, INK) + zug([[-2, 0], [20, -10]], 5, WEISS));
    // Pfeift, dreht sich um, stutzt, geht zur Wand, tastet sie ab, zuckt mit den Schultern und geht zurück
    const G = 2.6, P0 = p(3.7, 3.5, 0), P1 = p(0.78, 3.5, 0), an = (l, z) => ({ zu: p(0, l, z), hand: "offen" }), tast = t => [an(3.18 - .12 * t, 50 + 14 * t), an(3.78 + .1 * t, 62 - 12 * t)], geh = (von, bis, ab, blick) => MENSCH.gang(f, { von, bis, g: G, ab, takt: 11, schritt: 22, blick });
    const m = f < 92 ? spielt(f, { x: P0[0], y: P0[1], g: G, blick: 45, saat: 2, mund: "laecheln" }, [[8, 8, { seh: [.2, -.7], mund: "o", kopf: { neig: -6 } }], [50, 8, { seh: [0, 0], mund: "laecheln", kopf: { neig: 0 } }], [58, 14, { blick: -45 }], [73, 8, { lehne: -8, arme: [{ winkel: [66, 40], hand: "offen" }, { winkel: [66, 40], hand: "offen" }], augen: "gross", brauen: "hoch", mund: "o" }], [83, 9, { blick: -135, lehne: 0, arme: HAENGT }]]) : f < 146 ? { ...geh(P0, P1, 92, 225), g: G } : f < 206 ? spielt(f, { x: P1[0], y: P1[1], g: G, blick: 225 }, [[146, 9, { arme: tast(0) }], [156, 9, { arme: tast(1) }], [166, 9, { arme: tast(0) }], [176, 12, { blick: 360, arme: HAENGT, brauen: "sorge", mund: "runter" }], [189, 9, { arme: [{ winkel: [26, 92], hand: "offen" }, { winkel: [26, 92], hand: "offen" }], kopf: { neig: 7 } }], [200, 8, { blick: 405, arme: HAENGT, kopf: { neig: 0 } }]]) : f < 208 ? { x: P1[0], y: P1[1], g: G, blick: 45, brauen: "sorge", mund: "runter" } : { ...geh(P1, P0, 208, 45), g: G, brauen: "sorge", mund: "runter" };
    setze(this.fig, mensch(m));
  }
};

/* ---- 43 Kippende Bühne -------------------------------------------------- */
const p4kipp = {
  n: 260,
  baue(svg) {
    const s = this.s = 2.9, N = this.N = 7.6;
    svg.innerHTML = blatt0("p4b", `<defs>${NATUR.moire("p4bm", 0)}</defs><g></g><g></g>`); const [fuss, w] = [...svg.children].slice(-2); this.w = w;
    // Lager unter der Bühne, bleibt stehen
    fuss.innerHTML = `<g transform="translate(950 940)">${flaeche([[-150, 0], [0, -340], [150, 0]], WEISS, 5)}${flaeche([[150, 0], [0, -340], [50, -360], [205, -30]], "url(#p4b)", 5)}</g>`;
    w.innerHTML = kasten(0, 0, -14, N, N, 14, s, WEISS, "url(#p4bm)") + strich([1, 2, 3, 4, 5, 6].map(i => linie(ipw(i * N / 7, 0, 0, s), ipw(i * N / 7, N, 0, s))).join(""), 3) + kasten(0, -0.2, 0, N + 0.2, 0.2, 9, s, "url(#p4b)");
    this.schicht = neu(w, ""); neu(w, kasten(N, -0.2, -14, 0.2, N + 0.2, 23, s, "url(#p4b)"));
    // [Ding, Ort am Anfang, Ort im Haufen, Höhe im Haufen, Beginn]
    this.d = [["karton", [1.0, 3.6], [6.0, 0.25], 0, 0], ["pflanze", [0.9, 6.2], [5.6, 2.0], 0, 7], ["ordner", [3.0, 1.0], [4.9, 0.5], 0, 3], ["akten", [2.9, 5.9], [6.1, 0.35], 26, 6], ["koffer", [5.6, 5.9], [6.95, 2.3], 0, 4], ["stuhl", [4.3, 3.7], [6.55, 1.25], 0, 2], ["buch", [1.9, 2.0], [6.25, 0.35], 41, 9]].map(([n, a, b, z, ab]) => ({ n, a, b, z, ab, e: neu(this.schicht, `<g>${teil("p4-k-" + n, "p4b")}</g>`) }));
    this.d.forEach(q => { q.m = mitteVon(q.e.firstChild); });
    this.f = [0, 1].map(() => ({ e: neu(this.schicht, "") }));
  },
  zeige(f) {
    const s = this.s, u = weg(f, 34, 30) - weg(f, 194, 26), nach = 0.09 * wackel(f, 62, 22) + 0.09 * wackel(f, 218, 18), w = 13.5 * (u + nach), m = ipw(this.N / 2, this.N / 2, 0, s);
    this.w.setAttribute("transform", `translate(960 ${r1(590)}) rotate(${r1(w)}) translate(${r1(-m[0])} ${r1(-m[1] - 14 * s)})`);
    const tief = [];
    for (const q of this.d) {
      const v = anteil(f, 44 + q.ab, 24), t = v * v, zur = weg(f, 200 + q.ab * 0.6 + (q.n === "karton" ? 6 : 0), 28), k = t * (1 - zur), prall = f > 68 + q.ab ? -huepf(f, 68 + q.ab, 8, 9) : 0;
      const r = mische(q.a[0], q.b[0], k), l = mische(q.a[1], q.b[1], k), z = q.z * weg(f, 58 + q.ab, 10) * (1 - weg(f, 192, 9)), o = ipw(r, l, z, s), dreh = q.z ? 9 * k : (v > 0 && v < 1 ? -5 * Math.sin(v * 9) : 0);
      schiebe(q.e, o[0], o[1] + prall, ` rotate(${r1(dreh)} ${r1(q.m[0])} ${r1(q.m[1] + q.m[3] / 2)})`); tief.push([r + l + q.z / 40 + 0.4, q.e]);
    }
    // Eine rutscht ein Stück und bleibt mit leeren Händen oben, der andere steht im Haufen; beide lehnen sich gegen die Schräge
    const [A, B] = this.f, G = 3, ra = 0.9 * weg(f, 48, 26) - 0.9 * weg(f, 210, 24), pa = [2.0 + ra, 4.2 - ra], rb = 0.35 * weg(f, 60, 14) - 0.35 * weg(f, 206, 20), pb = [5.55 + rb, 3.05 - rb], AT = 0.42, wa = Math.sin((f - 46) * AT), rud = spanne(f, 40, 8, 84, 12) + .7 * spanne(f, 200, 8, 226, 12);
    const armR = q => ({ winkel: [96 + q * 34 * wa, 14 + 8 * q * wa], hand: "offen" }), weit = { beine: [{ fuss: [-11 * G, 4] }, { fuss: [11 * G, 0] }] }, breit = .6;
    const stand = [0, 1].map(i => { const q = fussstand({ x: 0, y: 0, g: G, blick: 0 })[i].fuss; return { fuss: lerp2(q, weit.beine[i].fuss, breit) }; });
    let a1 = spielt(f, { x: 0, y: 0, g: G, wer: "dutt", saat: 2, mund: "laecheln", beine: stand }, [[38, 8, { augen: "gross", brauen: "hoch", mund: "o", beine: stand }], [98, 14, { blick: 40, augen: "punkt", brauen: "sorge", mund: "runter", seh: [.4, .5], beine: stand }], [116, 14, { arme: [{ winkel: [26, 92], hand: "offen" }, { winkel: [26, 92], hand: "offen" }], beine: stand, kopf: { neig: 6 } }], [170, 14, { arme: HAENGT, beine: stand }], [196, 8, { blick: 0, augen: "gross", brauen: "hoch", mund: "o", kopf: { neig: 0 }, beine: stand }], [232, 12, { augen: "punkt", brauen: "keine", mund: "laecheln", beine: stand }]]);
    if (rud > 0) a1 = { ...a1, arme: [{ von: a1.arme[0], nach: armR(1), t: Math.min(rud, 1) }, { von: a1.arme[1], nach: armR(-1), t: Math.min(rud, 1) }], huefte: [3 * wa * rud, 2.5 * rud] };
    let b1 = spielt(f, { x: 0, y: 0, g: G, wer: "brille", saat: 5, mund: "laecheln", beine: stand }, [[40, 10, { blick: -45, arme: [{ winkel: [58, 74], hand: "offen", lage: "vorn" }, { winkel: [58, 74], hand: "offen", lage: "vorn" }], brauen: "hoch", mund: "o", augen: "gross", lehne: -6, beine: stand }], [88, 14, { blick: 0, lehne: 0, ...MENSCH.freude(102, { blick: 0 }), augen: "froh", brauen: "keine", mund: "lachen", beine: stand }], [192, 12, { arme: HAENGT, kopf: { neig: 0 }, augen: "gross", brauen: "hoch", mund: "o", beine: stand }], [232, 12, { augen: "punkt", brauen: "keine", mund: "laecheln", beine: stand }]]);
    if (f >= 102 && f < 192) { const F = MENSCH.freude(f, { blick: 0 }); b1 = { ...b1, arme: F.arme, kopf: F.kopf }; }
    [[A, a1, pa], [B, b1, pb]].forEach(([q, p, o]) => { setze(q.e, mensch(p)); schiebe(q.e, ...ipw(...o, 0, s), ` rotate(${r1(-w * 0.8)})`); tief.push([o[0] + o[1], q.e]); });
    tief.sort((x, y) => x[0] - y[0]).forEach((q, i) => { if (this.schicht.children[i] !== q[1]) this.schicht.insertBefore(q[1], this.schicht.children[i] || null); });
  }
};

/* ---- 49 Schreibtisch als Landschaft ------------------------------------- */
const p4tischland = {
  n: 280,
  baue(svg) {
    svg.innerHTML = blatt0("p4l", `<g></g>`); const w = this.w = svg.lastElementChild; this.muster = [...svg.querySelectorAll("pattern")];
    const s = this.s = 4, p = this.p = (r, l, z = 0) => ipw(r, l, z, s), d = (n, r, l, g = 1, z = 0) => { const o = p(r, l, z); return `<g transform="translate(${r1(o[0])} ${r1(o[1])}) scale(${g})">${teil("p4-" + n, "p4l")}</g>`; };
    // Kaffeefleck: Buchten und Nasen, dazu einzelne Spritzer; kein Kreis
    const fleck = (r, l, a, b, F, w0 = 0) => { const n = F.length, Q = F.map((v, i) => p(r + a * v * Math.cos(w0 + i / n * PI2), l + b * v * Math.sin(w0 + i / n * PI2))); let t = "M" + ecken([lerp2(Q[n - 1], Q[0], .5)]); Q.forEach((q, i) => { t += `Q${ecken([q])} ${ecken([lerp2(q, Q[(i + 1) % n], .5)])}`; }); return t + "Z"; };
    const nass = d_ => `<path d="${d_}" fill="url(#p4l)" stroke="${INK}" stroke-width="4"/>`;
    const see = nass(fleck(9.75, 6.75, 2.2, 2.35, [1.02, 1.3, .86, .98, 1.24, .92, 1.06, .8, 1.12, 1.3, .9, 1.02, .78, 1.16, .96, 1.2, .84])) + nass(fleck(12.1, 9.5, .42, .36, [1, 1.2, .8, 1.1, .9, 1.15])) + nass(fleck(7.0, 9.2, .3, .3, [1, .8, 1.2, .9, 1.1])) + nass(fleck(12.75, 8.9, .2, .18, [1, 1.1, .9, 1, 1.1])) + strich("M" + ecken([p(8.3, 7.9), p(8.6, 8.35), p(9.2, 8.55)]).replace(" ", "Q"), 5, "").replace(INK, WEISS);
    // Buch als Widerlager: Rücken links, Schnitt mit Seiten
    const buch = (r, l, a, b, h) => kasten(r, l, 0, a, b, h, s, WEISS, WEISS, WEISS, 3.8) + strich([.3, .5, .7].map(v => linie(p(r + .12, l + b, h * v), p(r + a, l + b, h * v), p(r + a, l + .1, h * v))).join(""), 2) + strich(linie(p(r + .3, l, h), p(r + .3, l + b, h)), 2.6);
    let g = kasten(0, 0, -30, 19, 12, 30, s, "url(#p4l)", PAPIER);
    g += d("akten1", 0.9, 0.7) + d("akten2", 1.5, 1.2, 1, 56);
    g += d("akten2", 2.9, 3.0) + see + this.laptop(p, 15.0, 0.5);
    g += d("akten2", 4.9, 1.0) + d("akten2", 5.1, 1.15, 1, 37);
    // Zwei Bücher tragen den Bleistift: hinten liegt das stumpfe Ende auf, vorn die Spitze
    const HB = this.HB = 6, HS = this.HS = 5, L = this.L = 6.3; g += buch(5.1, 5.45, 1.9, 1.7, HB) + buch(12.35, 5.5, 1.6, 1.6, HB) + this.stift(p, 6.0, 13.6, L, HB, HS);
    w.innerHTML = dehnbar(g);
    this.fig = neu(w, ""); neu(w, dehnbar(this.becher(p)));
    neu(w, dehnbar(d("akten2", 3.4, 8.0) + d("akten2", 0.9, 8.4) + d("akten2", 1.05, 8.3, 1, 37) + d("akten2", 0.95, 8.45, 1, 74) + d("buch", 6.2, 10.0)));
    // Fahne auf dem höchsten Stapel: dort will sie hin
    const [fx, fy] = p(2.3, 1.75, 93); this.fahne = neu(w, ""); this.fo = [fx, fy];
  },
  /* Schwarzer Bleistift längs r: Radiergummi, Hülse, Schaft mit weißer Kante, angespitztes Holz, Mine */
  stift(p, r0, r1_, l, z, h) {
    const n = .36, q = (r, k, v) => p(r, l + k * n, z + v * h), S = r0 + .95, E = r1_ - 1.25, teil_ = (a, b, oben, seite, w = 3.4) => flaeche([q(a, 1, 0), q(b, 1, 0), q(b, 1, 1), q(a, 1, 1)], seite, w) + flaeche([q(a, -1, 1), q(b, -1, 1), q(b, 1, 1), q(a, 1, 1)], oben, w), sp = q(r1_, 0, .45);
    return teil_(r0, r0 + .5, WEISS, WEISS) + teil_(r0 + .5, S, WEISS, "url(#p4l)") + strich(linie(q(r0 + .72, -1, 1), q(r0 + .72, 1, 1), q(r0 + .72, 1, 0)), 2.6)
      + flaeche([q(E, 1, 0), sp, q(E, 1, 1)], "url(#p4l)", 3.4) + flaeche([q(E, -1, 1), sp, q(E, 1, 1)], WEISS, 3.4) + flaeche([lerp2(q(E, -1, 1), sp, .76), sp, lerp2(q(E, 1, 0), sp, .76), lerp2(q(E, 1, 1), sp, .76)], INK, 2)
      + teil_(S, E, INK, INK) + `<path d="${linie(q(S + .06, 1, 1), q(E - .06, 1, 1))}${linie(q(S + .2, .1, 1), q(E - .2, .1, 1))}" fill="none" stroke="${WEISS}" stroke-width="2.6" stroke-linecap="round"/>`;
  },
  /* Laptop, aufgeklappt nach rechts vorn: dünner Boden, Tastenfeld, Berührungsfeld, Bildschirm mit Rahmen und Fenster */
  laptop(p, r, l) {
    const T = 3.1, B = 4.5, h = 2.2, HH = 74, K = -.75, o = (u, v) => p(r + u * T, l + (1 - v) * B, h), k = (u, v, t = 0) => p(r + K * u + t, l + (1 - v) * B, h + u * HH), feldO = (u0, v0, u1, v1, fill, w) => flaeche([o(u0, v0), o(u0, v1), o(u1, v1), o(u1, v0)], fill, w), feldK = (u0, v0, u1, v1, fill, w) => flaeche([k(u0, v0), k(u0, v1), k(u1, v1), k(u1, v0)], fill, w);
    let g = kasten(r, l, 0, T, B, h, this.s, "url(#p4l)", WEISS, WEISS, 3.8);
    // Tasten: vier Reihen, darunter Leertaste
    const a = .13, m = .1; for (let i = 0; i < 4; i++) for (let j = 0; j < 11; j++) g += feldO(a + i * m, .07 + j * .079, a + i * m + .078, .07 + j * .079 + .062, WEISS, 1.8);
    g += feldO(a + 4 * m, .07, a + 4 * m + .078, .22, WEISS, 1.8) + feldO(a + 4 * m, .24, a + 4 * m + .078, .69, WEISS, 1.8) + feldO(a + 4 * m, .71, a + 4 * m + .078, .922, WEISS, 1.8) + feldO(.68, .35, .93, .65, WEISS, 2.6);
    // Deckel: Dicke an der Oberkante und links, Rahmen schwarz, Bildschirm hell mit Fenster und Zeilen
    g += flaeche([k(0, 0, -.12), k(0, 0), k(1, 0), k(1, 0, -.12)], "url(#p4l)", 3.4) + flaeche([k(1, 0, -.12), k(1, 0), k(1, 1), k(1, 1, -.12)], WEISS, 3.4) + feldK(0, 0, 1, 1, INK, 3.8) + feldK(.1, .045, .93, .955, WEISS, 2) + strich(linie(k(.82, .045), k(.82, .955)), 2.6);
    [.09, .14, .19].forEach(v => { const c = k(.875, v); g += `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="3.4" fill="${INK}"/>`; });
    g += feldK(.2, .1, .72, .4, "url(#p4l)", 2.6) + strich([[.68, .9], [.56, .82], [.44, .9], [.32, .7]].map(([u, v]) => linie(k(u, .47), k(u, v))).join(""), 3);
    return g;
  },
  /* Becher neben dem Fleck, aus dem der Kaffee kommt: eckig, mit Kaffeespiegel und Henkel */
  becher(p) {
    const s = this.s, r = 15.5, l = 9.1, a = 2.2, h = 56, q = (u, v, z) => p(r + u * a, l + v * a, z);
    return kasten(r, l, 0, a, a, h, s, "url(#p4l)", WEISS, WEISS, 3.8) + flaeche([q(.12, .12, h), q(.88, .12, h), q(.88, .88, h), q(.12, .88, h)], "url(#p4l)", 3) + zug([q(1, .3, 46), q(1.42, .3, 46), q(1.42, .3, 16), q(1, .3, 16)], 17, INK) + zug([q(1, .3, 46), q(1.42, .3, 46), q(1.42, .3, 16), q(1, .3, 16)], 10, WEISS);
  },
  zeige(f) {
    // Erst dicht bei der Person, dann zieht die Kamera auf
    const s = this.s, p = this.p, { L, HB, HS } = this, u = sanft(f, 78, 70), Z = Math.exp(Math.log(2.9) * (1 - u) + Math.log(0.57) * u), k = (1 / 2.9 - 1 / Z) / (1 / 2.9 - 1 / 0.57);
    // Weg: über den Tisch, nach einem Blick in die Runde weiter bis zum Buch, hinauf auf das Buch, auf den Stift und darüber bis über den Kaffee
    const G = 1.3, P0 = p(2.2, L), P1 = p(3.8, L), P2 = p(4.75, L), P3 = p(5.42, L, HB), P4 = p(6.3, L, HB + HS), P5 = p(9.3, L, HB + HS), gg = (von, bis, ab, takt, schritt) => MENSCH.gang(f, { von, bis, g: G, ab, takt, schritt, blick: 45 });
    const g1 = gg(P0, P1, 0, 8.8, 23), g2 = gg(P1, P2, 92, 10, 24), T2 = 92 + g2.dauer, T3 = T2 + 13, T4 = T3 + 13, g3 = gg(P4, P5, T4, 6.5, 24), T5 = T4 + g3.dauer, basis = { g: G, blick: 45, saat: 3, strich: 3.6 };
    const wiegt = i => ({ winkel: [58 + (i ? -9 : 9) * Math.sin(f * .28), 14], hand: "offen" }), AUS = [wiegt(0), wiegt(1)];
    let m = f < 62 ? { ...g1, ...basis } : f < 92 ? spielt(f, { x: P1[0], y: P1[1], ...basis }, [[62, 10, { arme: [{ winkel: [40, 132], hand: "offen", lage: "vorn" }, {}], seh: [.4, -.6], augen: "gross", brauen: "hoch", mund: "klein" }], [81, 10, { arme: HAENGT, seh: [0, 0], augen: "punkt", brauen: "keine", mund: "gerade" }]]) : f < T2 ? { ...g2, ...basis }
      : f < T4 ? spielt(f, { x: P2[0], y: P2[1], ...basis }, [[T2, 12, { x: P3[0], y: P3[1] }], [T3, 12, { x: P4[0], y: P4[1], arme: [{ winkel: [58, 14], hand: "offen" }, { winkel: [58, 14], hand: "offen" }] }]]) : f < T5 ? { ...g3, ...basis, arme: AUS } : spielt(f, { x: P5[0], y: P5[1], ...basis, arme: AUS }, [[T5, 12, { blick: 0, arme: [{ winkel: [130, 24], hand: "offen" }, { winkel: [130, 24], hand: "offen" }], augen: "froh", mund: "lachen" }]]);
    const sx = m.x, sy = m.y, nah = [sx + 60, sy - 50], fern = p(9.5, 5.6, 38), c = [0, 1].map(i => mische(nah[i], fern[i], k));
    this.w.setAttribute("transform", `translate(960 ${r1(mische(600, 520, u))}) scale(${Z.toFixed(4)}) translate(${r1(-c[0])} ${r1(-c[1])})`);
    this.w.style.setProperty("--k", Math.pow(Z, -0.75).toFixed(3)); this.muster.forEach(m => m.setAttribute("patternTransform", `scale(${Math.pow(Z, -0.75).toFixed(3)})`));
    setze(this.fig, dehnbar(mensch(m)));
    const b = i => 7 * Math.sin(f * 0.28 - i * 1.1) * i / 3, F = [0, 1, 2, 3].map(i => [6 + i * 26, b(i)]);
    setze(this.fahne, dehnbar(`<g transform="translate(${r1(this.fo[0])} ${r1(this.fo[1])})">${strich("M0,0V-118", 6)}<path d="M${ecken(F.map(q => [q[0] - 6, q[1] - 116]))}L${ecken(F.reverse().map(q => [q[0] - 6, q[1] - 66]))}Z" fill="${GRUEN}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`));
  }
};

/* ---- 51 Stadt im Karton ------------------------------------------------- */
const p4karton = {
  n: 270,
  baue(svg) {
    const s = this.s = 3.4, A = this.A = 7.2, B = this.B = 6, h = this.h = 40, z = this.z = 24, p = (r, l, zz) => ipw(r, l, zz, s);
    svg.innerHTML = blatt0("p4s", `<g transform="translate(1075 470)"></g>`); const w = svg.lastElementChild;
    // Karton: erst die inneren Wände, dann die Stadt, zuletzt die beiden vorderen Seiten
    neu(w, flaeche([p(0, 0, z), p(0, B, z), p(0, B, h), p(0, 0, h)], WEISS) + flaeche([p(0, 0, z), p(A, 0, z), p(A, 0, h), p(0, 0, h)], "url(#p4s)") + flaeche([p(0, 0, z), p(A, 0, z), p(A, B, z), p(0, B, z)], PAPIER));
    const str = [linie(p(0, 2.95, z), p(A, 2.95, z)), linie(p(3.55, 0, z), p(3.55, B, z))].join(""); neu(w, `<path d="${str}" stroke="${INK}" stroke-width="40" fill="none"/><path d="${str}" stroke="${WEISS}" stroke-width="35" fill="none"/>` + strich(str, 2, ' stroke-dasharray="9 9"') );
    const f0 = 2.0 / s, orte = [["hochhaus", 0.5, 0.5], ["wohnblock", 1.7, 0.6], ["wohnhaus", 4.4, 0.6], ["wohnblock", 6.0, 0.5], ["wohnhaus", 4.5, 1.7], ["wohnhaus", 0.6, 1.7], ["baum-klein", 2.2, 2.15], ["baum-klein", 5.6, 2.2], ["wohnblock", 0.5, 3.8], ["wohnhaus", 1.9, 3.7], ["hochhaus", 4.4, 3.8], ["wohnhaus", 5.8, 3.7], ["wohnhaus", 1.9, 4.9], ["baum-klein", 0.6, 5.3], ["wohnblock", 5.9, 4.6], ["baum-klein", 4.6, 5.2]];
    this.bus = null; this.haus = [];
    // Erst alles hinter der Straße, dann der Bus, dann alles davor: So fährt er nie durch oder unter ein Haus
    const tief = (x, y) => x[1] + x[2] - y[1] - y[2], stelle = l => l.sort(tief).forEach(([n, r, l]) => this.haus.push({ e: neu(w, `<g>${teil("p4-" + n, "p4s")}</g>`), o: p(r, l, z), i: this.haus.length }));
    stelle(orte.filter(q => q[2] < 2.9)); this.bus = neu(w, ""); stelle(orte.filter(q => q[2] >= 2.9));
    this.klein = neu(w, "");
    neu(w, flaeche([p(0, B, 0), p(A, B, 0), p(A, B, h), p(0, B, h)], "url(#p4s)", 4.6) + flaeche([p(A, 0, 0), p(A, B, 0), p(A, B, h), p(A, 0, h)], WEISS, 4.6) + strich(linie(p(A, 2.4, 8), p(A, 3.8, 8)) + linie(p(A, 2.4, 13), p(A, 3.4, 13)), 3.4));
    this.deckel = neu(w, `<g></g><g>${kasten(-0.2, -0.2, 0, A + 0.4, B + 0.4, 13, s, "url(#p4s)", WEISS, WEISS, 4.6)}${flaeche([p(A * 0.44, -0.2, 13), p(A * 0.56, -0.2, 13), p(A * 0.56, B + 0.2, 13), p(A * 0.44, B + 0.2, 13)], PAPIER, 3)}</g><g></g><g></g>`);
    this.griff = p(A / 2, B / 2, 13);
    this.fig = neu(w, "");
  },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), { h, z, A, B } = this;
    // Die große Hand fasst den Bügel, hebt den Deckel aus dem Bild und bringt ihn am Ende zurück
    const da = weg(f, 4, 22), zu = weg(f, 26, 9) - weg(f, 246, 9), hebt = weg(f, 40, 44) - weg(f, 206, 34), fort = weg(f, 254, 15);
    const y = p(0, 0, h - 9)[1] - 1050 * hebt; schiebe(this.deckel, 0, y);
    const kinder = this.deckel.children, hy = -1150 * (1 - da) - 1150 * fort - 34 * (1 - zu), M = [this.griff[0], this.griff[1] - 21 * s], ein = da > .01 && fort < .99;
    const H = ein ? handZeichnen({ haltung: handMischen("offen", "griff", mische(.45, 1, zu)), ansicht: "ruecken", an: "griff", x: M[0] + 16 * (1 - zu), y: M[1] + hy, g: .52, dreh: 180 + 26.57, vor: [0, 1, 2, 3, "daumen"], arm: 2600, strich: 5 }) : { ganz: "", vorn: "" };
    const bueg = [p(A * .37, B / 2, 13), p(A * .37, B / 2, 34), p(A * .63, B / 2, 34), p(A * .63, B / 2, 13)], bug = zug(bueg, 25, INK) + zug(bueg, 15, WEISS);
    // offene Hand hinter dem Bügel, Finger davor, sobald sie zufasst
    setze(kinder[0], ""); setze(kinder[2], H.ganz + bug); setze(kinder[3], zu > .5 ? H.vorn : "");
    this.deckel.children[1].setAttribute("transform", `rotate(${r1(1.6 * Math.sin(f * 0.25) * Math.min(hebt * 4, 1) * (1 - hebt))})`);
    // Die Häuser atmen auf und schieben sich hoch
    this.haus.forEach(({ e, o, i }) => { const v = 0.62 + 0.38 * weg(f, 44 + i * 1.6, 16) + 0.05 * wackel(f, 56 + i * 1.6, 14) - 0.38 * weg(f, 200, 14); e.setAttribute("transform", `translate(${r1(o[0])} ${r1(o[1])}) scale(1 ${v.toFixed(3)})`); });
    const x = mische(0.25, 5.75, haus(anteil(f, 84, 104))), [bx, by] = p(x + 0.1, 2.75, z);
    // Bus fährt die Straße entlang
    zeig(this.bus, f > 60); if (this.bus) { setze(this.bus, `<g transform="scale(-1 1)">${teil("p4-bus", "p4s")}</g>`); schiebe(this.bus, bx, by - 4); }
    const kl = anteil(f, 96, 8) - anteil(f, 194, 8), [kx, ky] = p(3.0, 5.2, z); zeig(this.klein, f > 60 && f < 206);
    setze(this.klein, mensch({ x: kx, y: ky, g: .8, strich: 3, blick: -45, saat: 7, lid: MENSCH.lid(f, 7), mund: "laecheln", arme: [{ von: {}, nach: { winkel: [150 + 14 * Math.sin(f * .3), 30 + 14 * Math.sin(f * .3)], hand: "offen" }, t: kl }, {}] }));
    // Wer davorsteht, betrachtet die Kiste, sieht kurz zur Hand auf, folgt dem Deckel nur, bis die Stadt frei liegt, beugt sich über den Rand und zeigt auf den Bus
    const [X, Y] = p(-0.75, 7.75, 0), G = 4.1, zeigt = { zu: [X + 27 * G, Y - 47 * G + 5 * Math.sin(f * .16)], hand: "zeigen" }, HIN = { seh: [.9, .55], kopf: { neig: 9 } };
    setze(this.fig, mensch(spielt(f, { x: X, y: Y, g: G, blick: 90, saat: 4, ...HIN }, [[10, 9, { seh: [.8, -.5], kopf: { neig: -4 }, brauen: "hoch", mund: "klein" }], [24, 9, { ...HIN }], [52, 10, { augen: "gross", mund: "o" }], [76, 16, { lehne: 16, kruemme: 12, huefte: [-3, 3], kopf: { neig: 8 }, seh: [.4, .5], arme: [{ winkel: [24, 40] }, { winkel: [24, 40] }] }], [126, 14, { lehne: 8, kruemme: 4, arme: [zeigt, {}], augen: "froh", brauen: "keine", mund: "lachen" }], [176, 14, { lehne: 14, kruemme: 10, arme: [{ winkel: [24, 40] }, { winkel: [24, 40] }], augen: "punkt", mund: "laecheln" }], [204, 14, { lehne: 0, kruemme: 0, huefte: [0, 0], arme: HAENGT, seh: [.8, -.5], kopf: { neig: -4 }, mund: "klein" }], [226, 12, { ...HIN, mund: "laecheln" }]])));
  }
};

/* ---- Fassungen für einzelne Folgen, mit den Hilfen aus Paket 48 in einem eigenen Block ---- */
const fassungen = (() => {
const linie = (w = 4) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const rechteck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${linie(w)}${mehr}/>`;
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}"${linie(w)}/>`;
const am = (x, y, innen, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr}">${innen}</g>`;
const wort = (t, x, y, g = 32, farbe = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" fill="${farbe}"${mehr}>${t}</text>`;
function setze(g, svg) { if (g.bild !== svg) { g.bild = svg; g.innerHTML = svg; } }
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const feder = (f, ab, takt = 0.7, zaeh = 7) => f < ab ? 0 : Math.exp(-(f - ab) / zaeh) * Math.sin((f - ab) * takt);
const plopp = (f, ab, n = 9) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; };
const mitte = (a, b, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u)];
function staub(f, ab, x, y, breit = 90, n = 6, g = 26, w = 3.5) {
  const t = f - ab; if (t < 0 || t > 16) return "";
  const u = haus(t / 16); let q = "";
  for (let j = 0; j < n; j++) {
    const s = j % 2 ? 1 : -1, r = g * .62 * (1 - t / 17) * (.7 + .5 * zufall(j + 7)) + .5, X = x + s * breit * (.35 + .75 * u * (.5 + .5 * zufall(j + ab))), Y = y - r - 22 * u * zufall(j * 3 + 1);
    const rund = [[-.8, .15, .62], [0, -.25, .85], [.85, .2, .58]].map(([a, b, c]) => `<circle cx="${r1(X + a * r)}" cy="${r1(Y + b * r)}" r="${r1(c * r)}"`);
    q += rund.map(k => k + ` fill="${INK}" stroke="${INK}" stroke-width="${w * 1.6}"/>`).join("") + rund.map(k => k + ` fill="${WEISS}"/>`).join("");
  }
  return q;
}

/* ---- 936 Drei Rathäuser unter einem Dach (Fortsetzung von 51) ------------------
   Im Karton rücken drei Rathäuser zusammen, bis ein einziges Dach auf sie passt. Dann klappt es auf, und darunter liegen drei Stockwerke. */
const p4dach = {
  n: 268, TEXTE: ["VERBANDSVERSAMMLUNG", "GESCHÄFTSFÜHRUNG", "FACHBEREICHE"], S: 3.4, A: 7.2, L: 6, Z: 24, H: 40, RUECKT: 24, DACH: 74, AUF: 128, HOCH: 146,
  baue(svg) {
    svg.innerHTML = grund("p4d", `<g transform="translate(900 500)"></g>`); const w = svg.lastElementChild, { S, A, L, Z, H } = this, p = (r, l, z) => ipw(r, l, z, S), fl = (q, f = WEISS, b = 5) => vieleck(q, f, b);
    const g = () => { const e = document.createElementNS("http://www.w3.org/2000/svg", "g"); w.appendChild(e); return e; }, hin = g(); this.stadt = g(); this.haus = g(); const vor = g(); this.vorn = g();
    // Karton wie in 51: innere Wände und Boden, dann die Stadt, zuletzt die vorderen Seiten
    const str = `M${ecken([p(0, 5.1, Z)])}L${ecken([p(A, 5.1, Z)])}`;
    setze(hin, fl([p(0, 0, Z), p(0, L, Z), p(0, L, H), p(0, 0, H)]) + fl([p(0, 0, Z), p(A, 0, Z), p(A, 0, H), p(0, 0, H)], "url(#p4d)") + fl([p(0, 0, Z), p(A, 0, Z), p(A, L, Z), p(0, L, Z)], PAPIER) + `<path d="${str}" stroke="${INK}" stroke-width="40" fill="none"/><path d="${str}" stroke="${WEISS}" stroke-width="31" fill="none"/>` + strich(str, 3, ' stroke-dasharray="9 9"'));
    setze(vor, fl([p(0, L, 0), p(A, L, 0), p(A, L, H), p(0, L, H)], "url(#p4d)") + fl([p(A, 0, 0), p(A, L, 0), p(A, L, H), p(A, 0, H)]) + strich(`M${ecken([p(A, 2.4, 8)])}L${ecken([p(A, 3.8, 8)])}M${ecken([p(A, 2.4, 13)])}L${ecken([p(A, 3.4, 13)])}`, 3.5));
  },
  /* Quader: r, l, z Ecke hinten, a und b Seiten, h Höhe; Fenster auf der linken und der rechten Vorderseite */
  block(r, l, z, a, b, h, fenster = "", dunkel = "url(#p4d)", w = 5) { const p = (x, y, q) => ipw(x, y, q, this.S); return vieleck([p(r, l + b, z), p(r + a, l + b, z), p(r + a, l + b, z + h), p(r, l + b, z + h)], dunkel, w) + vieleck([p(r + a, l, z), p(r + a, l + b, z), p(r + a, l + b, z + h), p(r + a, l, z + h)], WEISS, w) + vieleck([p(r, l, z + h), p(r + a, l, z + h), p(r + a, l + b, z + h), p(r, l + b, z + h)], WEISS, w) + fenster; },
  zeige(f) {
    const { TEXTE, S, A, L, Z, RUECKT, DACH, AUF, HOCH } = this, p = (r, l, z) => ipw(r, l, z, S), zu = weich(f, RUECKT, 34), dach = anteil(f, DACH, 16) ** 2, ruck = feder(f, DACH + 16, .8, 7), auf = weich(f, AUF, 18), stock = weich(f, HOCH, 30);
    // drei Rathäuser: eines mit Uhrturm, eines mit Treppengiebel, eines mit Laterne; sie rutschen in Wellen aufeinander zu
    const B = 1.5, T = 1.7, HOEHE = 62 - 3 * Math.max(ruck, 0), mr = A / 2 - B * 1.5, start = [.3, 2.5, 5.35], l0 = [.5, 3.1, .9], ziel = i => mr + i * B, zl = 1.7;
    const fen = (r, l, h) => { let s = ""; for (const [u, z] of [[.22, 14], [.92, 14], [.22, 36], [.92, 36]]) s += vieleck([p(r + u, l + T, Z + z), p(r + u + .36, l + T, Z + z), p(r + u + .36, l + T, Z + z + 13), p(r + u, l + T, Z + z + 13)], WEISS, 3.5); return s; };
    const tuer = (r, l) => vieleck([p(r + B, l + .55, Z), p(r + B, l + 1.15, Z), p(r + B, l + 1.15, Z + 24), p(r + B, l + .55, Z + 24)], INK, 3.5) + [.3, 1.06].map(u => vieleck([p(r + B, l + u, Z + 36), p(r + B, l + u + .36, Z + 36), p(r + B, l + u + .36, Z + 49), p(r + B, l + u, Z + 49)], PAPIER, 3.5)).join("");
    const kopf = (i, r, l, h, weg_) => { if (weg_ >= 1) return ""; const z = Z + h, k = 1 - weg_, o = p(r + B / 2, l + T / 2, z);
      const s = i === 0 ? this.block(r + .45, l + .55, z, .6, .6, 38) + kreis(...p(r + 1.05, l + .85, z + 24), 11, WEISS, 3.5) + strich(`M${ecken([p(r + 1.05, l + .85, z + 24)])}v-7m0,7h5`, 3) + vieleck([p(r + .45, l + 1.15, z + 38), p(r + 1.05, l + 1.15, z + 38), p(r + .75, l + .85, z + 60)], "url(#p4d)", 5) + vieleck([p(r + 1.05, l + .55, z + 38), p(r + 1.05, l + 1.15, z + 38), p(r + .75, l + .85, z + 60)], WEISS, 5)
        : i === 1 ? [0, 1, 2].map(j => this.block(r + .1 + j * .2, l + .1 + j * .24, z + j * 11, B - .2 - j * .4, T - .2 - j * .48, 11)).join("") : vieleck([p(r, l + T, z), p(r + B, l + T, z), p(r + B / 2, l + T / 2, z + 34)], "url(#p4d)", 5) + vieleck([p(r + B, l, z), p(r + B, l + T, z), p(r + B / 2, l + T / 2, z + 34)], WEISS, 5) + strich(`M${ecken([p(r + B / 2, l + T / 2, z + 34)])}v-34h26l-8,9l8,9h-26`, 5);
      return k === 1 ? s : `<g transform="translate(${r1(o[0])} ${r1(o[1])}) scale(1 ${k.toFixed(3)}) translate(${r1(-o[0])} ${r1(-o[1])})">${s}</g>`; };
    let s = "", weg_ = weich(f, DACH - 14, 12); const huepf = i => { const t = f - RUECKT - i * 3; return t > 0 && zu < 1 ? 7 * Math.abs(Math.sin(t * .42)) : 0; };
    // Bäume weichen aus
    const baum = (r, l) => { const [x, y] = p(r, l, Z); return strich(`M${r1(x)},${r1(y)}v-22`, 6) + `<path d="M${r1(x)},${r1(y - 74)}l24,56h-48Z" fill="${INK}"${linie(3)}/>`; };
    s += baum(mische(1.5, .5, zu), .6) + baum(6.6, .6);
    if (stock <= 0) {
      const teile = [0, 1, 2].map(i => ({ i, r: mische(start[i], ziel(i), zu), l: mische(l0[i], zl, zu) })).sort((a, b) => a.r + a.l - b.r - b.l);
      for (const { i, r, l } of teile) { const o = -huepf(i); s += `<g transform="translate(0 ${r1(o)})">${this.block(r, l, Z, B, T, HOEHE, fen(r, l) + tuer(r, l))}${kopf(i, r, l, HOEHE, weg_)}</g>`; }
    }
    s += baum(1.1, 5.55) + baum(mische(3.4, 6.5, zu), 4.3);
    // Haus aus drei Stockwerken: die Decke geht auf, die Stockwerke fahren auseinander, vorn steht das Stichwort
    const R0 = mr - .12, R1 = B * 3 + .24, L0 = zl - .12, L1 = T + .24, HE = HOEHE / 3, luecke = 50 * stock;
    if (stock > 0) for (let j = 0; j < 3; j++) { const z = Z + j * (HE + luecke / 3.4 * 1.25), h = mische(HE, 27, stock); let g = this.block(ziel(0), zl, z, B * 3, T, h, "", WEISS);
      for (let k = 0; k < 4; k++) g += vieleck([p(ziel(0) + B * 3, zl + .16 + k * .39, z + 8), p(ziel(0) + B * 3, zl + .4 + k * .39, z + 8), p(ziel(0) + B * 3, zl + .4 + k * .39, z + 19), p(ziel(0) + B * 3, zl + .16 + k * .39, z + 19)], INK, 2);
      s += g; }
    // Dach: fällt herunter, sitzt, klappt später um seine hintere Kante auf
    const zD = Z + HOEHE + (stock > 0 ? 2 * luecke / 3.4 * 1.25 + (81 - HOEHE) * stock : 0), fallH = 420 * (1 - dach), phi = auf * 1.75, F = 44;
    const dreh = (r, l, z) => { const y = l - L0, c = Math.cos(phi), q = Math.sin(phi), h = z / 24; return p(r, L0 + y * c - h * q, zD + (y * q + h * c) * 24 + fallH / S); };
    if (f >= DACH) { const m = L0 + L1 / 2, a = [dreh(R0, L0, 0), dreh(R0 + R1, L0, 0), dreh(R0 + R1, L0 + L1, 0), dreh(R0, L0 + L1, 0)], k = [dreh(R0, m, F), dreh(R0 + R1, m, F)];
      const unten = vieleck(a, "url(#p4d)", 5), hintenF = vieleck([a[0], a[1], k[1], k[0]], WEISS, 5), vornF = vieleck([a[3], a[2], k[1], k[0]], GRUEN, 5) + strich([.2, .4, .6, .8].map(u => `M${ecken([mitte(a[3], a[2], u)])}L${ecken([mitte(k[0], k[1], u)])}`).join(""), 3.5), giebel = vieleck([a[1], a[2], k[1]], WEISS, 5) + (phi < .6 ? kreis(...mitte(mitte(a[1], a[2], .5), k[1], .36), 11, INK, 2) : "");
      const D = phi < .8 ? hintenF + vornF + giebel : hintenF + giebel + unten; if (phi < .8) s += D; this.hinterDach = phi >= .8 ? D : ""; } else this.hinterDach = "";
    setze(this.stadt, this.hinterDach); setze(this.haus, s);
    let v = f >= DACH + 15 && f < DACH + 33 ? staub(f, DACH + 16, ...p(R0 + R1 / 2 + .8, L0 + L1, Z + HOEHE - 4), 250, 8, 26) : "";
    TEXTE.forEach((t, j) => { const q = plopp(f, HOCH + 18 + (2 - j) * 13, 11), z = Z + (2 - j) * (HE + luecke / 3.4 * 1.25) + 14, [x, y] = p(ziel(0) + .1, zl + T, z); if (q <= 0) return; const b = 40 + t.length * 21.6; v += strich(`M${r1(x)},${r1(y)}H${r1(x - 74 * Math.min(q, 1))}`, 5) + am(x - 74, y, rechteck(-b, -34, b, 68, WEISS, 5) + wort(t, -b / 2, 12, 36), ` scale(${q.toFixed(3)})`); });
    setze(this.vorn, v);
  }
};

return { p4dach };
})();

Object.assign(EFFEKTE, { p4kopf, p4tasten, p4weite, p4waende, p4innen, p4netz, p4zeit, p4ohnetuer, p4kipp, p4tischland, p4karton });
Object.assign(EFFEKTE, fassungen);
}
