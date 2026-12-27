/* Paket 74: Leitbilder, die in mehreren Szenen eines Films wiederkehren und sich dabei verändern. Bauweise siehe EFFEKTE.md. */
"use strict";
{
const M = MENSCH;
/* ---- Zeichnen ---- */
const st = (w = 5) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const R = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${st(w)}/>`;
const S = (d, w = 5, farbe = INK) => `<path d="${d}" fill="none"${st(w).replace(INK, farbe)}/>`;
const V = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}"${st(w)}/>`;
const F = (d, fill = WEISS, w = 5) => `<path d="${d}" fill="${fill}"${st(w)}/>`;
const K = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}"${w ? st(w) : ""}/>`;
const G = (x, y, inhalt, w = 0, s = 1, t = s) => `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}${s !== 1 || t !== 1 ? ` scale(${Math.round(s * 1000) / 1000} ${Math.round(t * 1000) / 1000})` : ""}">${inhalt}</g>`;
const T = (t, x, y, g, mehr = "") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="${g}"${mehr}>${t}</text>`;
const setze = (g, svg) => { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } };
const weich = M.weich, zwischen = (f, ab, n) => weich(anteil(f, ab, n));
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}<g></g>`;
/* Motiv, das jedes Bild ganz neu zeichnet: zeichne(f, fassung) */
const motiv = (n, varianten, zeichne, id) => ({ n, ...(varianten ? { varianten } : {}), baue(svg, v) { this.v = v || (varianten ? Object.keys(varianten)[0] : ""); svg.innerHTML = grund(id); this.g = svg.lastElementChild; }, zeige(f) { setze(this.g, zeichne(f, this.v)); } });
const FROH = { augen: "froh", mund: "lachen" }, STAUNT = { augen: "gross", brauen: "hoch", mund: "staunen" }, SORGE = { augen: "gross", brauen: "sorge", mund: "klein" };
/* ---- Bewegung der Figuren (gleich in allen nachgebesserten Paketen) ----
   spiel(f, start, [[ab, dauer, { … }], [ab, "geh", x, { takt, schritt, lauf, y }], …]) → Angaben für MENSCH.stelle().
   Jeder Eintrag ändert nur, was er nennt; der Rest bleibt. Gegangen wird in Blickrichtung, beim Drehen setzt die Figur die Füße um. */
const fussstand = (x, y, g, blick) => MENSCH.stand(x, y, blick, g);
function spiel(f, start, liste) {
  let P = { g: 3, blick: 0, arme: [{}, {}], ...start };
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const o = { von: [P.x, P.y], bis: [q, mehr.y ?? P.y], g: P.g, ab, ...mehr }; delete o.y; delete o.arme;
      const s = MENSCH.gang(f, o), d = f - ab, haelt = mehr.arme;
      if (d < s.dauer) { const an = Math.min(d / 8, (s.dauer - d) / 8, 1); return MENSCH.antritt(P, { ...s, arme: [0, 1].map(i => haelt ? haelt[i] || s.arme[i] : ({ von: P.arme[i] || {}, nach: s.arme[i], t: MENSCH.weich(an) })), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) }, d); }
      P = { ...P, x: q, y: mehr.y ?? P.y, blick: s.blick };
    } else if (n === "spring") {                                  // [ab, "spring", x, { n, hoch, y, arme }]: in die Knie, Flug, Landung bei x
      const d = mehr.n || 20, u = (f - ab) / d, yz = mehr.y ?? P.y;
      if (u < 1) { const s = MENSCH.sprung(u, mehr.hoch || 12, { x: P.x, y: mische(P.y, yz, Math.min(Math.max((u - .34) / .4, 0), 1)), g: P.g, blick: P.blick, weit: q - P.x }), an = Math.min(u / .32, (1 - u) / .32, 1); return { ...P, ...s, arme: mehr.arme || [0, 1].map(i => ({ von: P.arme[i] || {}, nach: s.arme[i], t: MENSCH.weich(an) })), lid: 0 }; }
      P = { ...P, x: q, y: yz };
    } else {
      const u = MENSCH.weich(anteil(f, ab, n)), Z = { ...P, ...q };
      if (u >= 1) { P = Z; continue; }
      const M = MENSCH.misch(P, Z, u);
      if (Z.blick !== P.blick && !P.beine && !Z.beine) {
        const a = fussstand(P.x, P.y, P.g, P.blick), b = fussstand(Z.x, Z.y, Z.g, Z.blick);
        M.beine = a.map((p, i) => { const t = MENSCH.weich(anteil(f, ab + (i ? n * .4 : 0), n * .6)); return { fuss: [mische(p.fuss[0], b[i].fuss[0], t), mische(p.fuss[1], b[i].fuss[1], t) - 2.4 * P.g * Math.sin(Math.PI * t)] }; });
      }
      P = M;
    }
  }
  return { ...P, beine: P.beine || fussstand(P.x, P.y, P.g, P.blick), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) };
}

/* ---- Hecke ---- */
/* Hecke von der Seite: oben und an den Enden in runden Büscheln geschnitten, innen einzelne Blätter; rund, weil sie lebt */
function hecke(x0, x1, oben, unten, { seed = 0, w = 5, r = 30, fuell = WEISS, blatt = 1 } = {}) {
  const n = Math.max(2, Math.round((x1 - x0) / (r * 1.7))), m = Math.max(2, Math.round((unten - oben) / (r * 1.7))), b = (x1 - x0) / n, h = (unten - oben - 6) / m, z = i => zufall(i + seed * 97);
  let d = `M${r1(x0)},${unten}`;
  for (let i = 0; i < m; i++) d += `a${r1(h * (.56 + .1 * z(i)))},${r1(h * .56)} 0 0 1 0,${r1(-h)}`;
  for (let i = 0; i < n; i++) d += `a${r1(b * (.54 + .1 * z(i + 30)))},${r1(b * (.5 + .12 * z(i + 60)))} 0 0 1 ${r1(b)},0`;
  for (let i = 0; i < m; i++) d += `a${r1(h * (.56 + .1 * z(i + 90)))},${r1(h * .56)} 0 0 1 0,${r1(h)}`;
  let l = ""; const sp = 58; for (let y = oben + 34, k = 0; y < unten - 14; y += sp * .62, k++) for (let x = x0 + 26 + (k % 2) * sp * .5; x < x1 - 26; x += sp) { const i = Math.round(x * 3 + y * 7); if (zufall(i) > .62 * blatt) continue; const a = x + 16 * (zufall(i + 1) - .5), c = y + 12 * (zufall(i + 2) - .5); l += `M${r1(a - 9)},${r1(c)}q9,${zufall(i + 3) > .5 ? 11 : -11} 18,0`; }
  return F(d + "Z", fuell, w) + S(l, Math.min(w, 3.2));
}

/* ---- 802 Heckenlabyrinth von der Seite ---- */
const p74hecke = motiv(230, { leiter: "Zwei oben sehen den Weg", haende: "Einer sitzt oben auf den Händen" }, (f, v) => {
  const B = 850, g = 3.05, sitzt = v === "haende", moire = NATUR.moire("p74h-m", 0, { tempo: 0 });
  let s = moire + NATUR.platte(70, 1850, B, { tiefe: 130, dicke: 20 });
  // Hinter der ersten Hecke weitere Reihen mit Lücken, ganz hinten die Fahne am Ausgang
  const weht = i => 7 * Math.sin(f * .16 + i);
  s += S("M1650,372V196", 7) + F(`M1650,200Q${r1(1690)},${r1(188 + weht(0))} 1752,${r1(222 + weht(1.2))}Q1700,${r1(238 + weht(2))} 1650,252Z`, GRUEN, 4);
  s += hecke(980, 1180, 356, 520, { seed: 4, w: 3.5, r: 20 }) + hecke(1290, 1740, 350, 520, { seed: 5, w: 3.5, r: 20 }) + hecke(860, 1360, 410, 560, { seed: 6, w: 4, r: 24 }) + hecke(1480, 1770, 404, 560, { seed: 7, w: 4, r: 24 });
  // Vorderste Hecke mit dem Eingang: ein dunkler Gang, in dem gleich wieder eine Hecke steht
  s += R(700, 560, 170, B - 566, INK, 0) + hecke(796, 890, 640, B - 14, { seed: 9, w: 4, r: 20 });
  s += hecke(560, 720, 486, B - 4, { seed: 1 }) + hecke(850, 1800, 480, B - 4, { seed: 2 }) + hecke(560, 1010, 470, 574, { seed: 3, r: 26 });
  // Stehleiter mit breiten Tritten auf beiden Seiten und einer Platte oben
  const L = 1240, X = y => 40 + (y - 520) * .425;
  const leiter = [-1, 1].map(q => [600, 690, 780].map(y => R(L + q * X(y) - 50, y - 6, 100, 13, WEISS, 5)).join("")).join("") + [-1, 1].map(q => V([[L + q * (X(520) - 7), 520], [L + q * (X(520) + 7), 520], [L + q * (X(B + 14) + 7), B + 14], [L + q * (X(B + 14) - 7), B + 14]])).join("") + S(`M${L - X(740)},740H${L + X(740)}`, 5) + R(L - 74, 506, 148, 18, INK, 5);
  // Unten wartet jemand, der zum ersten Mal hier ist
  const unten = sitzt
    ? spiel(f, { x: 380, y: B + 20, g, blick: 90, saat: 3, mund: "klein", brauen: "hoch" }, [[14, 10, { kopf: { neig: 6 }, seh: [.5, .3] }], [40, "geh", 520, { takt: 11, schritt: 20 }], [84, 12, { blick: 0, arme: [{ winkel: [20, 92], hand: "offen" }, { winkel: [20, 92], hand: "offen" }], brauen: "sorge", mund: "schief" }], [128, 12, { arme: [{}, {}], blick: 45, kopf: { neig: -10 }, seh: [.8, -.9], brauen: "hoch", mund: "o" }]])
    : spiel(f, { x: 380, y: B + 20, g, blick: 90, saat: 3, mund: "klein", brauen: "hoch" }, [[12, 10, { kopf: { neig: 5 }, seh: [.6, .2] }], [34, "geh", 500, { takt: 11, schritt: 20 }], [74, 12, { blick: 0, arme: [{}, { winkel: [112, 128], hand: "offen" }], kopf: { neig: 6 }, brauen: "sorge", mund: "schief" }], [150, 12, { blick: 90, arme: [{}, {}], kopf: { neig: -5 }, seh: [.4, -.4] }]]);
  s += M.zeichne(unten);
  if (!sitzt) {
    // Die beiden oben sehen den Weg sofort: erst zeigt der eine, dann nickt der andere
    const wippt = zwischen(f, 40, 8), zeigt = { winkel: [102 + 3 * Math.sin(f * .3) * wippt, 6], hand: "zeigen" }, stuetz = [{ winkel: [24, 40] }, {}];
    const links = spiel(f, { x: L - X(690) - 4, y: 684, g, blick: 90, wer: "locken-kurz", saat: 5, mund: "laecheln", arme: [{ winkel: [26, 34], hand: "faust" }, { winkel: [30, 40], hand: "faust" }] }, [[22, 10, { seh: [.9, -.2], kopf: { neig: -4 }, brauen: "hoch" }], [66, 10, { ...FROH }], [150, 12, { augen: "punkt", mund: "laecheln", brauen: "keine", kopf: { neig: 8 }, seh: [-.2, .8] }]]);
    const nick = f > 72 && f < 106 ? 9 * Math.abs(Math.sin((f - 72) * .28)) : 0, rechts = spiel(f, { x: L + X(690) + 4, y: 684, g, blick: 90, wer: "schirmmuetze", saat: 8, mund: "ruhig", arme: [{}, {}] }, [[30, 10, { seh: [.9, -.2], mund: "laecheln", brauen: "hoch" }], [40, 12, { arme: [{}, zeigt], ...FROH }], [140, 12, { arme: [{}, {}], augen: "punkt", mund: "laecheln", brauen: "keine" }], [156, 14, { blick: 270, mund: "klein", kopf: { neig: 10 }, seh: [.4, .9] }]]);
    if (nick) links.kopf = { ...(links.kopf || {}), neig: nick };
    s += M.zeichne(links) + leiter + M.zeichne(rechts);
  } else {
    // Er sagt nichts. Er sitzt auf seinen Händen, schaut in die Luft, und seine Füße zeigen zum Ausgang
    const hoch = zwischen(f, 92, 26), wipp = hoch * 5 * Math.sin((f - 118) * .22) * Math.exp(-Math.max(f - 118, 0) / 60), baumelt = (1 - hoch) * 7 * Math.sin(f * .17);
    const p = { x: L, y: B, g, blick: 90, wer: "locken-kurz", saat: 5, lid: M.lid(f, 5), sitz: [L - 6, 505], lehne: mische(2, -10, hoch), mund: f < 92 ? "gepresst" : "klein", brauen: f < 92 ? "tief" : "hoch", augen: "punkt", kopf: { neig: mische(8, -12, hoch) }, seh: [mische(-.7, .1, hoch), mische(.7, -.9, hoch)],
      arme: [{ zu: [L - 24, 504], hand: "locker", lage: "vorn" }, { zu: [L + 12, 504], hand: "locker" }],
      beine: [{ winkel: [mische(70, 88, hoch) + wipp, mische(66, 6, hoch) + baumelt], fusswinkel: mische(0, 34, hoch) }, { winkel: [mische(74, 92, hoch) + wipp, mische(72, 8, hoch) - baumelt], fusswinkel: mische(0, 34, hoch) }] };
    s += leiter + M.zeichne(p);
  }
  return s;
}, "p74h-r");

/* ---- 803 Heckenlabyrinth von oben, eine Hecke fehlt ---- */
const p74oben = (() => {
  const NR = 11, NL = 7, D = 116, X0 = 960 - NR * D / 2, Y0 = 34, P = (r, l) => [X0 + r * D, Y0 + l * D], k = (a, b) => [a, b].sort().join("|");
  // Oben und unten je ein Irrgarten, dazwischen der gerade Weg; nur eine Hecke stand ihm im Weg
  const offen = new Set(); let z = 11;
  for (const [von, bis] of [[0, 2], [4, 6]]) { const da = new Set(["0," + von]), stapel = [[0, von]]; while (stapel.length) { const [r, l] = stapel[stapel.length - 1], n = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => [r + a, l + b]).filter(([a, b]) => a >= 0 && b >= von && a < NR && b <= bis && !da.has(a + "," + b)); if (!n.length) { stapel.pop(); continue; } const w = n[Math.floor(zufall(z++) * n.length)]; offen.add(k(r + "," + l, w + "")); da.add(w + ""); stapel.push(w); } }
  for (let r = 0; r < NR - 1; r++) offen.add(k(r + ",3", (r + 1) + ",3"));
  for (const [r, l] of [[2, 2], [8, 2], [4, 3], [9, 3]]) offen.add(k(r + "," + l, r + "," + (l + 1)));
  const FEHLT = 6, w = [];
  for (let r = 0; r <= NR; r++) for (let l = 0; l < NL; l++) if (!offen.has(k((r - 1) + "," + l, r + "," + l)) && !((r === 0 || r === NR) && l === 3)) w.push([[r, l], [r, l + 1]]);
  for (let l = 0; l <= NL; l++) for (let r = 0; r < NR; r++) if (!offen.has(k(r + "," + (l - 1), r + "," + l))) w.push([[r, l], [r + 1, l]]);
  const zug = l => l.map(([a, b]) => "M" + ecken([P(...a)]) + "L" + ecken([P(...b)])).join("");
  const blaetter = l => l.map(([a, b], i) => [0, 1, 2, 3].map(j => { const u = (j + .5) / 4, p = P(mische(a[0], b[0], u), mische(a[1], b[1], u)), q = zufall(i * 9 + j), s = q > .5 ? 1 : -1; return `M${r1(p[0] - 7)},${r1(p[1] + 5 * s)}q7,${-9 * s} 14,0`; }).join("")).join("");
  const busch = (l, breit = 38) => { const d = zug(l), kugeln = l.flatMap(([a, b], i) => [0, 1, 2].map(j => { const u = (j + .5) / 3, p = P(mische(a[0], b[0], u), mische(a[1], b[1], u)); return [p[0] + 5 * (zufall(i * 5 + j) - .5), p[1] + 5 * (zufall(i * 5 + j + 40) - .5), breit * (.56 + .08 * zufall(i * 3 + j))]; })); const c = (e, f) => kugeln.map(q => `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(q[2] + e)}" fill="${f}"/>`).join(""), str = (e, f) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${breit + e}" stroke-linecap="round"/>`; return str(5, INK) + c(2.5, INK) + str(-5, WEISS) + c(-2.5, WEISS) + S(blaetter(l), 3); };
  const fest = busch(w), stumpf = [[FEHLT, 3], [FEHLT, 4]], stelle = P(FEHLT, 3.5);
  return motiv(200, { fehlt: "Die Hecke fehlt schon", weicht: "Die Hecke wird erst weggezogen" }, (f, v) => {
    const ab = v === "weicht" ? 52 : 0, t = f - ab, fort = v === "weicht" ? zwischen(f, 16, 30) : 1, [a, e] = [P(-.62, 3.5), P(NR + .02, 3.5)];
    let s = R(X0 - 34, Y0 - 34, NR * D + 68, NL * D + 68, PAPIER, 4);
    // Ausgang und die Stelle, an der bis eben eine Hecke stand
    const ziel = P(NR - .5, 3.5); s += R(ziel[0] - 40, ziel[1] - 40, 80, 80, GRUEN, 5) + S(`M${r1(ziel[0] - 20)},${ziel[1]}l14,16l27,-32`, 9);
    s += `<rect x="${r1(stelle[0] - 20)}" y="${r1(stelle[1] - 44)}" width="40" height="88" rx="18" fill="none"${st(4)} stroke-dasharray="2 13"/>` + K(stelle[0] - 4, stelle[1] - 22, 5, INK, 0) + K(stelle[0] + 5, stelle[1] + 4, 5, INK, 0) + K(stelle[0] - 3, stelle[1] + 27, 5, INK, 0);
    // Drei Punkte, einer nach dem anderen, ohne Umweg
    const start = [8, 34, 60], halt = [NR - 1.36, NR - 1.94, NR - 2.52]; let spur = "", punkte = "";
    start.forEach((q, i) => { const von = -.9 - .0 * i, n = 74, u = anteil(t, q, n), r = mische(von, halt[i], u < 1 ? weich(u) * .35 + u * .65 : 1), p = P(r, 3.5); if (t < q) return; if (!i) spur = S(`M${ecken([P(-.5, 3.5)])}L${ecken([[Math.max(p[0] - 26, P(-.5, 0)[0]), p[1]]])}`, 6).replace('stroke-linecap="round"', 'stroke-linecap="round" stroke-dasharray="2 17"'); punkte += K(p[0], p[1], 23, WEISS, 13); });
    s += spur + fest;
    if (fort < 1) s += G(0, -470 * fort * fort, busch([stumpf]), 0);
    return s + punkte;
  }, "p74o-r");
})();

Object.assign(EFFEKTE, { p74hecke, p74oben });
}
