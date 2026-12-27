/* Metaphern, Paket 77: Fäden, Bahnen und Bildschirme (854 bis 866). Aufbau: EFFEKTE.md, Bauweise */
"use strict";
{
const TEXTE = { ideen: "IDEEN", raum: "RAUM", achtung: "BEET", feld: "NAME", span: ["NAME", "ORT", "JAHR", "ZAHL"], tafel: "RATHAUS", schildchen: "ANNA", vertrag: "VERTRAG" };
const st = (w, fill) => ` fill="${fill}" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
const eck = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${w ? INK : "none"}" stroke-width="${r1(w)}"/>`;
const linie = (d, w = 5) => `<path d="${d}"${st(w, "none")}/>`, flaeche = (d, fill = WEISS, w = 5) => `<path d="${d}"${st(w, fill)}/>`;
const hell = (d, w = 4) => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${w ? INK : "none"}" stroke-width="${r1(w)}"/>`;
const an = (x, y, innen, dreh = 0, g = 1, gy = Math.abs(g)) => `<g transform="translate(${r1(x)} ${r1(y)})${dreh ? ` rotate(${r1(dreh)})` : ""}${g !== 1 || gy !== 1 ? ` scale(${Math.round(g * 1e4) / 1e4} ${Math.round(gy * 1e4) / 1e4})` : ""}">${innen}</g>`;
const wort = (t, x, y, g = 40, fill = INK) => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}">${t}</text>`;
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); }, federt = (f, ab, k = 6, w = 0.9) => f < ab ? 0 : Math.exp(-(f - ab) / k) * Math.sin((f - ab) * w);
const rohr = (d, w, innen = WEISS) => linie(d, w + 10) + `<path d="${d}" fill="none" stroke="${innen}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
/* Bühne aus leeren Gruppen; n Ebenen, von hinten nach vorn */
const ebenen = (szene, svg, n, id, mehr = "") => { svg.innerHTML = `<defs>${RASTER(id)}${mehr}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${"<g></g>".repeat(n)}`; szene.e = [...svg.children].filter(q => q.tagName === "g"); };
/* Figur mit Ablauf: [ab, dauer, Haltung] oder [ab, "geh", x, Angaben]. Ein anderer Blick dreht sie auf der Stelle */
const spiel = (f, start, liste) => {
  let P = { strich: 5, augen: "punkt", ...start, lid: MENSCH.lid(f, start.saat || 1) }, x = start.x;
  for (const [ab, n, z, o = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") { const { arme, ...gang } = o, G = MENSCH.gang(f, { von: x, bis: z, y: P.y, g: P.g, ab, takt: 7, schritt: 20, blick: z > x ? 90 : 270, ...gang }), { unterwegs, dauer, ...S } = G; x = z; P = MENSCH.antritt(P, arme ? { ...S, arme: arme.map((a, i) => a || S.arme[i]) } : S, f - ab); }
    else { const Z = { ...P, ...z }, dreht = z.blick !== undefined && Math.abs(z.blick - (P.blick || 0)) > 20; if (dreht) delete Z.beine; P = dreht ? MENSCH.wechsel(P, Z, anteil(f, ab, n)) : n ? MENSCH.misch(P, Z, MENSCH.weich(anteil(f, ab, n))) : Z; }
  }
  return P;
};
const HAENGT = { winkel: [8, 14] }, RUHE = [HAENGT, HAENGT];
/* Papier, Mitte (0, 0) */
const papier = (b, h, fill = WEISS, n = 4, w = 5) => eck(-b / 2, -h / 2, b, h, fill, w) + linie(Array.from({ length: n }, (_, i) => `M${-b / 2 + b * 0.14},${r1(-h / 2 + h * (i + 1) / (n + 1))}h${r1(b * (i % 2 ? 0.48 : 0.7))}`).join(""), 3.5);
/* Bildschirm auf Fuß, Mitte unten (0, 0) */
const schirm = (b, h, innen = "", fuss = 90) => eck(-b * 0.2, -16, b * 0.4, 16, INK, 5) + eck(-20, -fuss, 40, fuss - 12, WEISS, 5) + eck(-b / 2, -fuss - h, b, h, WEISS, 6) + eck(-b / 2 + 20, -fuss - h + 20, b - 40, h - 40, INK, 0) + innen;
/* Punkt und Richtung auf einem Streckenzug, u von 0 bis 1 nach Länge */
const zugpunkt = (P, u) => { const L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), g = L.reduce((a, b) => a + b, 0); let r = Math.min(Math.max(u, 0), 1) * g; for (let i = 0; i < L.length; i++) { if (r <= L[i] || i === L.length - 1) { const t = L[i] ? r / L[i] : 0; return [mische(P[i][0], P[i + 1][0], t), mische(P[i][1], P[i + 1][1], t), Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]) * 180 / Math.PI, i]; } r -= L[i]; } };
const pfad = P => P.map((p, i) => `${i ? "L" : "M"}${r1(p[0])},${r1(p[1])}`).join("");
/* Glatte Kurve durch Punkte (Catmull-Rom), als Streckenzug */
const glatt = (P, n = 12) => { const Q = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (let k = 0; k < n; k++) { const t = k / n; Q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } Q.push(P[P.length - 1]); return Q; };

/* ---- 854 Die sehr lange Nudel --------------------------------------------------
   anfang: Die Gabel sucht den Anfang. telefon: Das Ende ist gefunden, am anderen hängt ein Telefon */
const p77nudel = {
  n: 216,
  baue(svg, variante) {
    this.tel = variante === "telefon"; ebenen(this, svg, 4, "p77a");
    this.e[1].innerHTML = flaeche("M300,690H1620L1660,960H260Z", WEISS, 6) + linie("M430,700L410,952M700,700L694,952M1220,700L1226,952M1490,700L1510,952", 3.5) + flaeche("M280,664H1640V694H280Z", INK, 5);
    // Nudel in der Schüssel: eine einzige Linie in vielen Schleifen
    const P = []; for (let i = 0; i <= 330; i++) { const t = i / 330, w = 1 - 0.32 * t; P.push([960 + 196 * w * Math.sin(t * 61) + 22 * Math.sin(t * 17), 596 - 92 * t + (30 + 14 * Math.sin(t * 23)) * Math.cos(t * 61 * 1.31)]); } this.P = P;
  },
  nudel(P, w = 15) { // jedes Stück mit eigenem Rand, damit sich die Schleifen überkreuzen
    let s = ""; const n = 9; for (let i = 0; i < P.length - 1; i += n) { const Q = P.slice(i, i + n + 1), R = P.slice(Math.max(i - 2, 0), i + n + 2); s += `<path d="${pfad(Q)}" fill="none" stroke="${INK}" stroke-width="${w + 8}" stroke-linejoin="round"/><path d="${pfad(R)}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linejoin="round"/>`; } return s;
  },
  schuessel: flaeche("M690,560H1230L1130,664H790Z", WEISS, 6) + linie("M716,588H1204", 3.5),
  zeige(f) {
    const g = 6.2, basis = { x: 960, y: 934, g, blick: 0, wer: "locken", saat: 2, strich: 6, arme: RUHE };
    if (!this.tel) {
      // Gabel: sticht an drei Stellen hinein, hebt eine Schleife an, lässt sie fallen
      const orte = [[1110, 560], [960, 548], [1050, 500]], T = [16, 70, 122]; let k = -1; T.forEach((t, i) => { if (f >= t) k = i; });
      const q = k < 0 ? 0 : f - T[k], rein = weich(q, 0, 14), hebt = weich(q, 18, 12) * (1 - weich(q, 38, 8)), ruhe = [1130, 400], von = k <= 0 ? ruhe : orte[k - 1], ziel = k < 0 ? ruhe : orte[k], fort = weich(f, 172, 14);
      let G = [mische(von[0], ziel[0], rein), mische(von[1], ziel[1], rein) - 70 * Math.sin(Math.PI * rein) * (k < 0 ? 0 : 1) - 84 * hebt]; G = [mische(G[0], 1120, fort), mische(G[1], 400, fort)];
      const N = this.P.map(([x, y]) => { const d = Math.hypot(x - ziel[0], (y - ziel[1]) * 1.6); return [x, y - (k < 0 ? 0 : 84 * hebt * Math.exp(-((d / 62) ** 2)))]; });
      const seh = [Math.max(-0.7, Math.min(0.9, (G[0] - 960) / 330)), 0.9], P = spiel(f, { ...basis, mund: "gerade", seh: [0, 0.6] }, [[20, 10, { brauen: "tief", mund: "gepresst", kopf: { neig: 4 } }], [74, 8, { kopf: { neig: -5 } }], [126, 8, { kopf: { neig: 0 }, augen: "gross", brauen: "hoch", mund: "klein" }], [174, 10, { augen: "punkt", brauen: "sorge", mund: "schief", seh: [0, 0] }]]);
      if (f < 174) P.seh = seh; const kratz = weich(f, 176, 14), hand = [G[0] + 118, G[1] - 92];
      P.arme = [{ von: HAENGT, nach: { zu: [mische(760, 838, kratz) + 8 * Math.sin(f * 0.7) * weich(f, 188, 4) * (1 - weich(f, 206, 6)), mische(690, 322, kratz)], hand: "offen" }, t: kratz }, { zu: hand, hand: "faust" }];
      const S = MENSCH.stelle({ ...P, ding: "" }).haende[1]; G = [S[0] - 118, S[1] + 92]; // die Gabel folgt der Hand
      const gabel = linie(`M${G[0] + 160},${G[1] - 126}L${G[0] + 34},${G[1] - 28}`, 13) + flaeche(an_(G, [[-6, 6], [2, 14], [44, -14], [24, -40]]), INK, 5) + linie(`M${G[0] + 2},${G[1] + 2}l-22,17M${G[0] + 10},${G[1] + 10}l-22,17M${G[0] - 6},${G[1] - 6}l-22,17`, 6);
      this.e[0].innerHTML = MENSCH.zeichne(P); this.e[2].innerHTML = this.nudel(N) + this.schuessel; this.e[3].innerHTML = gabel; return;
    }
    // Drei Züge im Stehen, bei jedem wird der Haufen kleiner; nach dem dritten hängt das Telefon in der Luft
    const Z = [22, 60, 98], zug = Z.reduce((s, t) => s + weich(f, t, 20), 0) / 3, ring = f >= 140 && f < 196 && (f - 140) % 28 < 16, haengt = weich(f, 98, 20);
    let tief = f < 22 ? 1 : 0; Z.forEach((t, i) => { if (f >= t - 16 && f < t + 20) tief = f < t ? (i ? weich(f, t - 16, 14) : 1) : 1 - weich(f, t, 20); });
    const O = [mische(1184, 1130, tief), mische(284, 470, tief)], rest = Math.round(this.P.length * (1 - zug)), N = this.P.slice(0, Math.max(rest, 2)).map(([x, y]) => [x, y + 26 * zug]), oben = N[N.length - 1];
    const schw = f > 118 ? 26 * Math.exp(-(f - 118) / 30) * Math.sin((f - 118) * 0.17) : 0, TX = mische(oben[0], O[0], haengt) + schw, TY = mische(590, 404, haengt);
    const lang = 40 + 330 * zug, strang = haengt > 0 ? glatt([[TX, TY], [mische(TX, O[0], 0.6), mische(TY, O[1], 0.5)], O], 9) : glatt([oben, [mische(oben[0], O[0], 0.7), mische(oben[1], O[1], 0.4)], O], 9), liegt = Math.max(0, O[1] + lang - 640), frei = glatt([O, [O[0] + 70, O[1] + Math.min(lang, 356) * 0.3], [O[0] + 104 + 8 * Math.sin(f * 0.12), O[1] + Math.min(lang, 356 + 186 * tief) * 0.7], [O[0] + 120, Math.min(O[1] + lang, 650)], ...(liegt > 8 ? [[O[0] + 120 + liegt * 1.4, 652]] : [])], 10);
    const klingelt = ring ? 3.4 * Math.sin(f * 2.6) : 0, telefon = an(TX, TY, linie("M-64,40Q-72,14 -44,12H44Q72,14 64,40", 24) + flaeche("M-52,46H52L84,140H-84Z", INK, 5) + kreis(0, 94, 32, GRUEN, 5) + [0, 1, 2, 3, 4, 5, 6].map(i => { const a = (i * 42 - 120) * Math.PI / 180; return kreis(20 * Math.cos(a), 94 + 20 * Math.sin(a), 4.5, INK, 0); }).join("") + linie("M0,46V0", 9), klingelt + schw * 0.25) + (ring ? linie(`M${TX - 104},410l-26,-16M${TX - 110},456h-30M${TX + 84},410l22,-14`, 6) : "");
    const P = spiel(f, { ...basis, y: 822, mund: "laecheln", seh: [0.8, 0.2] }, [[24, 8, { brauen: "tief", mund: "gepresst" }], [100, 10, { augen: "gross", brauen: "hoch", mund: "o" }], [140, 8, { mund: "klein", seh: [0.9, 0.3] }], [176, 8, { augen: "punkt", brauen: "hoch", mund: "schief", seh: [0, 0] }]]); P.arme = [{ zu: [716, 566], hand: "offen" }, { zu: O, hand: "faust" }]; P.kopf = { neig: 4 * tief };
    this.e[0].innerHTML = MENSCH.zeichne(P); const H = MENSCH.stelle({ ...P, ding: "" }).haende[1];
    this.e[2].innerHTML = (haengt > 0 ? telefon : "") + this.nudel(strang) + this.nudel(frei) + (rest > 3 ? this.nudel(N) : "") + this.schuessel;
    this.e[3].innerHTML = [0, 1, 2].map(i => `<rect x="${r1(H[0] - 24)}" y="${r1(H[1] - 30 + i * 18)}" width="44" height="18" rx="9" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`).join("");
  },
  varianten: { anfang: "die Gabel sucht den Anfang", telefon: "am anderen Ende hängt ein Telefon" }
};
function an_([x, y], L) { return "M" + L.map(([a, b]) => `${r1(x + a)},${r1(y + b)}`).join("L") + "Z"; }

/* ---- 855 Faden am Blatt ---------------------------------------------------------
   Ein Blatt mit einem einzigen Feld. Wer am Faden zieht, holt einen Ordner nach dem anderen dahinter hervor */
const p77faden = {
  n: 250,
  baue(svg) { ebenen(this, svg, 4, "p77b"); this.e[1].innerHTML = eck(260, 210, 440, 600, WEISS, 6) + eck(716, 226, 14, 592, INK, 0) + linie("M320,286h180M320,320h110", 5) + wort(TEXTE.feld, 366, 470, 40) + eck(316, 504, 328, 92, WEISS, 6); },
  zeige(f) {
    const Y = 890, g = 5.2, Z = [30, 58, 84, 108, 130, 150, 170], ruck = 100, zug = Z.reduce((s, t) => s + weich(f, t, 15), 0), hx = 1420, hy = 520, start = 640;
    // Der Faden läuft vom Feld hinter dem Blatt nach rechts, die Ordner hängen daran
    let o = ""; const straff = 1 - weich(f, 30, 6), durch = 30 * straff + 6 * Math.max(0, federt(f, 185, 8, 0.8)), y = x => 500 + durch * Math.sin(Math.PI * (x - 700) / 720) + 20 * (x - 700) / 720;
    for (let i = 0; i < 12; i++) { const x = start - i * ruck - 20 + zug * ruck; if (x < 560 || x > hx - 90) continue; const w = 5 * Math.sin(f * 0.3 + i) * (Z.some(t => f >= t && f < t + 24) ? 1 : 0.15); o += an(x, y(x), linie("M0,0V24", 5) + eck(-40, 22, 80, 190, i % 3 === 1 ? INK : WEISS, 5) + eck(-26, 48, 52, 66, i === 3 ? GRUEN : WEISS, 4) + kreis(0, 176, 13, i % 3 === 1 ? WEISS : INK, i % 3 === 1 ? 4 : 0), w); }
    this.e[0].innerHTML = o + linie(`M690,${r1(y(700))}Q${r1((700 + hx) / 2)},${r1(510 + durch * 2)} ${hx - 6},${hy}`, 5);
    let k = -1; Z.forEach((t, i) => { if (f >= t - 9) k = i; });
    const greift = k < 0 ? 0 : f < Z[k] ? weich(f, Z[k] - 9, 9) : 1 - weich(f, Z[k], 15), H1 = [hx - 90 * greift, hy - 2 * greift];
    const P = spiel(f, { x: 1580, y: Y, g, blick: 270, wer: "brille", saat: 3, strich: 6, arme: RUHE, mund: "laecheln" }, [[34, 10, { brauen: "hoch", mund: "klein" }], [84, 10, { augen: "gross", mund: "o" }], [130, 12, { augen: "punkt", brauen: "sorge", mund: "gepresst" }], [190, 12, { mund: "welle" }]]);
    P.lehne = -5 * (k < 0 ? 0 : 1 - greift) * (f < 186 ? 1 : 0.4); P.arme = [{ zu: [hx + 74, hy + 16], hand: "faust", lage: "hinten" }, { zu: H1, hand: "faust", haelt: true }].reverse(); P.arme = [P.arme[1], P.arme[0]];
    this.e[2].innerHTML = linie(`M${hx - 10},${hy}L${hx + 74},${hy + 16}Q${hx + 120},${hy + 90} ${hx + 60},${Y - 120}T${hx - 20 - 60 * Math.min(zug / 4, 1)},${Y - 8}h${r1(-60 * Math.min(zug / 6, 1))}`, 5) + MENSCH.zeichne(P);
    // Das leere Feld blinkt nicht, es wartet
    this.e[3].innerHTML = kreis(644, 550, 9, INK, 0) + linie("M644,550Q700,560 716,520", 5);
  }
};

/* ---- 856 Späne werden ein Rathaus ------------------------------------------------ */
const p77spaene = {
  n: 230,
  baue(svg, variante) {
    this.baut = variante === "gebaut"; ebenen(this, svg, 4, "p77c");
    // Bauplan: jeder Stein ein Span, 112 × 46; Fenster und Tür bleiben frei
    const B = 112, h = 46, L = []; for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) { if ((r === 2 || r === 3) && (c === 1 || c === 5)) continue; if (r < 3 && c === 3) continue; if ((r === 4 || r === 5) && (c === 1 || c === 3 || c === 5) && r === 5) continue; L.push([960 + (c - 3) * B, 836 - r * h]); }
    for (let c = 0; c < 8; c++) L.push([960 + (c - 3.5) * 106, 836 - 7 * h]); for (let c = 0; c < 6; c++) L.push([960 + (c - 2.5) * B, 836 - 8 * h]); for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) L.push([960 + (c - 0.5) * B * 0.96, 836 - (9 + r) * h]); L.push([960, 836 - 12 * h]); this.L = L;
  },
  span(i) { const t = i % 5 === 1 ? wort(TEXTE.span[Math.floor(i / 5) % 4], 0, 0, 32) : linie(`M-38,-7h${40 + (i % 3) * 14}M-38,8h${26 + (i % 4) * 12}`, 3.5); return flaeche("M-54,-21H56L52,22H-57Z", WEISS, 4.5) + t; },
  haufen(i, breit = 1) { return [960 + (zufall(i) - 0.5) * 560 * breit, 868 - Math.pow(zufall(i + 40), 1.6) * 130 * (1 - Math.abs(zufall(i) - 0.5) * 1.6), (zufall(i + 90) - 0.5) * 70]; },
  zeige(f) {
    if (this.baut) {
      const n = this.L.length; let ruht = "", fliegt = ""; for (let i = n - 1; i >= 0; i--) { const ab = 10 + i * 2.3, u = anteil(f, ab, 20), [hx, hy, hd] = this.haufen(i), [x, y] = this.L[i], v = u * u * (3 - 2 * u); const s = an(mische(hx, x, v), mische(hy, y, v) - 190 * Math.sin(Math.PI * v) * (1 - v * 0.4), this.span(i), mische(hd, 0, v)); if (u > 0 && u < 1) fliegt += s; else ruht += s; }
      const fertig = 10 + n * 2.3 + 20, fz = weich(f, fertig - 4, 12);
      this.e[0].innerHTML = eck(300, 880, 1320, 8, INK, 0); this.e[1].innerHTML = ruht; this.e[2].innerHTML = fliegt + (fz > 0 ? linie(`M960,${836 - 12 * 46 - 22}v${r1(-84 * fz)}`, 6) + (fz > 0.9 ? an(963, 836 - 12 * 46 - 106, flaeche(`M0,0Q30,${r1(-10 + 5 * Math.sin(f * 0.2))} 74,${r1(4 * Math.sin(f * 0.2 - 1))}V46Q34,40 0,46Z`, GRUEN, 5)) : "") : ""); return;
    }
    // Werkbank links, darunter Späne; der Besen holt sie in vier Zügen hervor
    const Z = [18, 58, 98, 138], hin = Z.reduce((s, t) => s + weich(f, t + 4, 20), 0) / 4, besen = (() => { let b = 0; Z.forEach(t => { if (f >= t - 16) b = f < t + 4 ? 1 - weich(f, t - 16, 18) : weich(f, t + 4, 20); }); return f < 2 ? 1 : b; })();
    const X = mische(830, 1000, besen), Y = 884;
    this.e[0].innerHTML = an(140, 0, eck(120, 560, 720, 46, WEISS, 6) + eck(170, 606, 50, 280, WEISS, 6) + eck(740, 606, 50, 280, WEISS, 6) + eck(220, 740, 520, 30, WEISS, 5) + eck(180, 500, 120, 60, WEISS, 5) + eck(300, 516, 60, 30, INK, 5) + linie("M420,560l26,-70h150l-20,70M446,490l-16,-34h60", 5) + eck(640, 470, 26, 90, INK, 5) + eck(600, 450, 106, 34, INK, 5));
    let s = ""; for (let i = 0; i < 22; i++) { const u = weich(hin, zufall(i + 7) * 0.62, 0.3), x0 = 400 + 440 * zufall(i + 3), y0 = 866 + 14 * zufall(i + 60), [x1, y1, d1] = [1190 + (zufall(i) - 0.5) * 330, 872 - Math.pow(zufall(i + 40), 1.3) * 96 * (1 - Math.abs(zufall(i) - 0.5) * 1.5), (zufall(i + 90) - 0.5) * 60]; s += an(mische(x0, x1, u), mische(y0, y1, u) - 40 * Math.sin(Math.PI * u) * zufall(i + 5), this.span(i), mische((zufall(i + 20) - 0.5) * 30, d1, u), 0.92); }
    const kipp = mische(60, 36, besen), fuss = [X, Y - 34], oben = [X + 540 * Math.sin(kipp * Math.PI / 180), Y - 34 - 540 * Math.cos(kipp * Math.PI / 180)], at = t => [mische(fuss[0], oben[0], t), mische(fuss[1], oben[1], t)];
    const P = spiel(f, { x: 1452, y: Y + 6, g: 5.2, blick: 270, wer: "zopf", saat: 5, strich: 6, arme: RUHE, mund: "gerade", seh: [0.3, 0.9] }, [[60, 10, { brauen: "hoch", mund: "klein" }], [164, 12, { augen: "gross", mund: "o" }], [196, 12, { augen: "punkt", brauen: "hoch", mund: "schief", seh: [0, 0] }]]);
    P.lehne = mische(20, 5, besen); P.arme = [{ zu: at(mische(0.86, 0.74, besen)), hand: "faust", lage: "hinten" }, { zu: at(mische(0.97, 0.9, besen)), hand: "faust", haelt: true }];
    const stiel = linie(pfad([fuss, oben]), 17) + `<path d="${pfad([fuss, oben])}" stroke="${WEISS}" stroke-width="7" stroke-linecap="round"/>` + an(X, Y - 34, flaeche("M-58,0H58V26H-58Z", INK, 5) + flaeche(`M-54,26H54L${r1(62 - 20 * besen)},52H${r1(-46 - 20 * besen)}Z`, WEISS, 5) + linie("M-30,30v18M-4,30v18M22,30v18", 3.5), 0);
    this.e[1].innerHTML = s; this.e[2].innerHTML = MENSCH.zeichne({ ...P, ding: stiel });
  },
  varianten: { fegt: "Späne mit kleinen Angaben werden zusammengefegt", gebaut: "die Späne fügen sich zu einem Rathaus" }
};

/* ---- 857 Stuhl an der Kette ------------------------------------------------------- */
const p77stuhl = {
  n: 210,
  baue(svg) {
    ebenen(this, svg, 1, "p77d");
    // Die Kette hängt an der Lehne, läuft über den Boden und in weiten Bögen aus dem Bild. Weltmaß: Stuhl bei (0, 0), Boden y = 0
    this.K = glatt([[100, -330], [190, -150], [330, -24], [620, -16], [980, -16], [1300, -120], [1330, -420], [1000, -560], [660, -640], [600, -900], [900, -1060], [1400, -1010], [1900, -1160], [2500, -1130]], 14); let l = 0; this.L = this.K.map((p, i) => i ? (l += Math.hypot(p[0] - this.K[i - 1][0], p[1] - this.K[i - 1][1])) : 0); this.l = l;
  },
  zeige(f) {
    const u = weich(f, 34, 110), s = Math.exp(mische(Math.log(1.62), Math.log(0.56), u)), cx = mische(-20, 760, u), cy = mische(-330, -560, u), w = 5 / s, ruck = 4 * federt(f, 166, 9, 0.7);
    let k = ""; const N = Math.floor(this.l / 74); for (let i = 0; i < N; i++) { const q = zugpunkt(this.K, (i + 0.5) / N); k += an(q[0], q[1] - (i < 5 ? ruck * (1 - i / 5) : 0), i % 2 ? `<rect x="-46" y="-9" width="92" height="18" fill="${INK}" stroke="${INK}" stroke-width="${r1(w)}" rx="0"/>` : `<rect x="-52" y="-26" width="104" height="52" fill="${i === 0 ? GRUEN : WEISS}" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round"/><rect x="-32" y="-8" width="64" height="16" fill="${PAPIER}" stroke="${INK}" stroke-width="${r1(w)}"/>`, q[2]); }
    // Schreibtisch mit Bildschirm hinter ihr, Bürostuhl, die Person schaut weg vom Bildschirm nach links
    const E = (x, y, b, h, fill = WEISS) => eck(x, y, b, h, fill, w), tisch = E(250, -300, 420, 26) + E(280, -274, 26, 274) + E(614, -274, 26, 274) + E(420, -330, 90, 30, INK) + E(330, -560, 270, 220) + E(350, -540, 230, 180, INK) + `<path d="M376,-500h110M376,-466h150M376,-432h80" stroke="${WEISS}" stroke-width="${r1(w)}"/>`;
    const seufz = 1.2 * Math.sin(f * 0.07), blinz = f > 172 ? { augen: "punkt", brauen: "sorge", mund: "schief", seh: [-0.6, 0.6] } : { brauen: "sorge", mund: "gerade", seh: [0.6, 0.5] };
    const stuhl = E(-10, -170, 20, 120, INK) + `<path d="M-100,-20L0,-56L100,-20" fill="none" stroke="${INK}" stroke-width="${r1(18)}" stroke-linejoin="round"/>` + kreis(-100, -12, 12, INK, 0) + kreis(100, -12, 12, INK, 0) + kreis(0, -12, 12, INK, 0) + E(-110, -196, 210, 28) + E(84, -420, 28, 200) + E(92, -230, 12, 60, INK);
    const wer = MENSCH.zeichne({ x: -10, y: 0, g: 4.4, blick: 270, wer: "dutt", strich: w, lid: MENSCH.lid(f, 4), sitz: [16, -196], beine: [{ fuss: [-104, 0] }, { fuss: [-84, 0] }], arme: [{ winkel: [30, 62], hand: "locker" }, { winkel: [26, 66], hand: "locker" }], lehne: 3 + seufz * 0.4, kruemme: 8, kopf: { neig: 6 + seufz }, ...blinz });
    this.e[0].innerHTML = `<g transform="translate(960 560) scale(${Math.round(s * 1e4) / 1e4}) translate(${r1(-cx)} ${r1(-cy)})">${tisch}${stuhl}${wer}${k}</g>`;
  }
};

/* ---- 858 Fahrrad im Beet ---------------------------------------------------------- */
const p77beet = {
  n: 292,
  baue(svg) {
    ebenen(this, svg, 6, "p77e"); const Y = 860;
    this.e[0].innerHTML = linie(`M-20,${Y}H1940`, 6) + linie(`M120,${Y + 40}h60M420,${Y + 56}h40M700,${Y + 36}h70M1560,${Y + 44}h60M1780,${Y + 60}h50`, 4) + [[210, 190, 1], [1610, 150, 1.2]].map(([x, y, g]) => an(x, y, flaeche("M-116,0C-172,-4 -172,-78 -116,-84C-106,-150 -22,-172 20,-116C56,-152 134,-124 126,-66C176,-58 172,-2 116,0Z", WEISS, 5 / g), 0, g)).join("");
  },
  /* Rad, Mitte der Räder bei x = ±96, Boden y = 0; weg dreht die Räder */
  rad(weg) { const R = 62, r = (x, i) => kreis(x, -R, R, WEISS, 9) + linie([0, 1, 2, 3].map(k => { const a = weg / R + k * Math.PI / 4 + i; return `M${r1(x - (R - 6) * Math.cos(a))},${r1(-R - (R - 6) * Math.sin(a))}L${r1(x + (R - 6) * Math.cos(a))},${r1(-R + (R - 6) * Math.sin(a))}`; }).join(""), 2.5) + kreis(x, -R, 8, INK, 0); return r(-96, 0) + r(96, 0.4) + rohr("M-96,-62L-10,-62L64,-164L-44,-164ZM-10,-62L-50,-188M96,-62L58,-196", 9) + linie("M-74,-192H-24", 15) + linie("M58,-196l34,-14", 9); },
  tritt(weg) { return [0, 1].map(i => { const a = weg / 70 + i * Math.PI; return [-10 + 26 * Math.cos(a), -62 + 26 * Math.sin(a)]; }); },
  faehrt(x, y, weg, dreh, wer, mehr = {}) { // Person und Rad als ein Stück; Koordinaten im Maß des Rads
    const T = this.tritt(weg), s = 1.16; return an(x, y, linie(`M-10,-62L${T[1].map(r1)}`, 8) + this.rad(weg) + linie(`M-10,-62L${T[0].map(r1)}`, 8) + MENSCH.zeichne({ x: -46, y: 0, g: 3.9, blick: 90, strich: 5 / s, sitz: [-48, -196], beine: [{ fuss: [T[0][0] + 8, T[0][1] + 2] }, { fuss: [T[1][0] + 8, T[1][1] + 2] }], arme: [{ zu: [88, -212], hand: "faust" }, { zu: [94, -214], hand: "faust", lage: "hinten" }], lehne: 14, wer, ...mehr }), dreh, s); },
  blumen(f, vorn) { let s = ""; for (let i = 0; i < 15; i++) { if ((i % 2 === 0) !== vorn) continue; const x = 806 + i * 32, h = 74 + 46 * zufall(i + 4), neig = this.platt && Math.abs(x - 1010) < 120 ? (x < 1010 ? -48 : 44) * this.platt : 4 * Math.sin(f * 0.07 + i), a = 9; s += an(x, 852, linie(`M0,0V${r1(-h)}M0,${r1(-h * 0.4)}q16,-4 24,-20M0,${r1(-h * 0.55)}q-16,-4 -24,-20`, 5) + [0, 1, 2, 3, 4].map(k => kreis(17 * Math.cos(k * 1.257 + i), -h - 12 + 17 * Math.sin(k * 1.257 + i), 11, i % 3 ? WEISS : INK, 4)).join("") + kreis(0, -h - 12, a, i % 3 ? INK : WEISS, 3), neig); } return s; },
  zeige(f) {
    const Y = 856, AN = 58, u = anteil(f, 0, AN), x = -160 + 1010 * u, wack = 5 * Math.sin(f * 0.42) * (0.4 + u), T = anteil(f, AN, 12), liegt = f >= AN + 12; this.platt = weich(f, AN + 8, 5);
    const STECK = 158, NEU = 196;
    // hinten: das erste Rad steckt nach dem Sturz kopfüber im Beet
    const erst = !liegt ? this.faehrt(x + 150 * T, Y - 60 * Math.sin(Math.PI * T * 0.8) - 118 * T * T, x, wack * (1 - T) + 62 * T * T, "locken", f < 30 ? { mund: "froh", augen: "froh" } : { augen: "gross", brauen: "hoch", mund: "o" }) : an(1070, Y - 118, this.rad(1010 + (f < AN + 60 ? 220 * (1 - Math.exp(-(f - AN - 12) / 16)) : 218)), 62 + 3 * federt(f, AN + 12), 1.16);
    let mensch = "", schild = ""; const g = 4.5;
    if (liegt) { // sitzt im Beet, steht auf, tritt heraus, steckt das Schild davor
      const auf = weich(f, 98, 18), sitz = [980, mische(Y - 28, Y - 26 * g, auf)];
      if (f < 118) mensch = MENSCH.zeichne({ x: 980, y: Y, g, blick: 90, wer: "locken", strich: 5, sitz, beine: [{ fuss: [mische(1110, 986, auf), Y], winkel: mische(-34, 0, auf) }, { fuss: [mische(1092, 976, auf), Y], winkel: mische(-30, 0, auf) }], arme: [{ von: { zu: [930, Y - 8], hand: "offen" }, nach: HAENGT, t: auf }, { von: { winkel: [20, 20] }, nach: HAENGT, t: auf }], lehne: mische(-8, 0, auf) + 5 * federt(f, AN + 12), kopf: { neig: 8 * federt(f, AN + 12, 10, 0.6) }, augen: f < 92 ? "gross" : "punkt", brauen: "hoch", mund: f < 92 ? "klein" : "gepresst", lid: MENSCH.lid(f, 1) });
      else { const P = spiel(f, { x: 980, y: Y, g, blick: 90, wer: "locken", strich: 5, arme: RUHE, brauen: "hoch", mund: "gepresst" }, [[118, "geh", 706], [140, 8, { mund: "gerade", brauen: "tief", lehne: 9, arme: [HAENGT, { zu: [556, Y - 196], hand: "faust" }] }], [STECK + 2, 8, { lehne: 0, arme: RUHE }], [STECK + 10, 12, { blick: 270, brauen: "keine", mund: "laecheln" }], [NEU + 26, 12, { blick: 90 }], [NEU + 56, 10, { augen: "gross", brauen: "hoch", mund: "klein" }], [NEU + 80, 8, { augen: "punkt", mund: "froh" }]]); mensch = MENSCH.zeichne(P); }
      if (f >= 146) { const hin = weich(f, STECK - 8, 8), y0 = mische(-46, 0, hin) + 4 * Math.abs(federt(f, STECK)); schild = an(550, Y + 6 + y0, eck(-8, -230, 16, 230, INK, 0) + eck(-104, -330, 208, 116, GRUEN, 6) + wort(TEXTE.achtung, 0, -272, 56), 0); }
    }
    // die Nächste fährt vorn vorbei und schaut nicht hin
    const v = anteil(f, NEU, 74), nx = -240 + 2500 * v, zweite = f >= NEU && v < 1 ? this.faehrt(nx, 930, nx, 2 * Math.sin(f * 0.3), "brille", { mund: "froh", augen: "froh" }) : "";
    this.e[1].innerHTML = this.blumen(f, false); this.e[2].innerHTML = erst + (f < 118 ? mensch : ""); this.e[3].innerHTML = this.blumen(f, true) + eck(780, 846, 500, 34, WEISS, 5) + linie("M840,846v34M900,846v34M960,846v34M1020,846v34M1080,846v34M1140,846v34M1200,846v34", 4); this.e[4].innerHTML = (f >= 118 ? mensch : "") + schild; this.e[5].innerHTML = zweite;
  }
};

/* ---- 859 Murmel geht ihren Weg ----------------------------------------------------- */
const p77murmel = {
  n: 200, ZEIT: 150,
  baue(svg, variante) {
    this.v = variante || "bildschirm"; ebenen(this, svg, 5, "p77f", `<clipPath id="p77fk"><rect width="1" height="1"/></clipPath>`); this.klip = svg.querySelector("clipPath rect");
    // Bahn: drei schräge Rinnen mit Bögen
    this.B = glatt([[330, 190], [760, 250], [1240, 310], [1420, 380], [1240, 460], [820, 510], [420, 566], [300, 640], [440, 712], [860, 750], [1300, 800]], 14);
    this.ganz = pfad(this.B);
  },
  bahn(ink, papier, luecke) { const P = this.B, d = luecke ? pfad(P.slice(0, 91)) + pfad(P.slice(112)) : this.ganz, stz = [[560, 222, 880], [1080, 290, 880], [700, 526, 880], [1000, 484, 880], [700, 734, 880], [1130, 780, 880]]; return `<path d="${stz.slice(0, 6).map(([x, y]) => `M${x},${y + 14}V880`).join("")}" stroke="${ink}" stroke-width="5" fill="none"/>` + `<path d="${d}" fill="none" stroke="${ink}" stroke-width="38" stroke-linecap="butt"/><path d="${d}" fill="none" stroke="${papier}" stroke-width="28" stroke-linecap="butt"/>` + `<path d="M200,884H1500" stroke="${ink}" stroke-width="6"/>`; },
  murmel(u) { const [x, y] = zugpunkt(this.B, u); return [x, y - 20]; },
  zeige(f) {
    const B = this.B;
    if (this.v === "bildschirm") {
      // Ein Bildschirm schiebt sich vor die Bahn; darin dieselbe Bahn, dieselbe Murmel, genauso langsam
      const u = 0.04 + 0.66 * anteil(f, 0, this.n), [mx, my] = this.murmel(u), s = weich(f, 40, 46), X = mische(1980, 90, s), b = 1560, h = 830, Y0 = 60;
      this.e[0].innerHTML = this.bahn(INK, WEISS) + kreis(mx, my, 19, GRUEN, 5);
      this.klip.setAttribute("x", r1(X + 34)); this.klip.setAttribute("y", Y0 + 34); this.klip.setAttribute("width", b - 68); this.klip.setAttribute("height", h - 68);
      this.e[1].innerHTML = s > 0 ? eck(X + b / 2 - 50, Y0 + h, 100, 70, WEISS, 6) + eck(X + b / 2 - 220, Y0 + h + 66, 440, 26, INK, 6) + eck(X, Y0, b, h, WEISS, 7) + eck(X + 34, Y0 + 34, b - 68, h - 68, INK, 0) + `<g clip-path="url(#p77fk)">${this.bahn(WEISS, INK)}${kreis(mx, my, 19, GRUEN, 0)}</g>` : ""; return;
    }
    if (this.v === "luecke") {
      const L = (() => { let l = 0, a = 0; B.forEach((p, i) => { if (i) { const d = Math.hypot(p[0] - B[i - 1][0], p[1] - B[i - 1][1]); l += d; if (i <= 90) a += d; } }); return a / l; })(), LOS = 96, u = L - 0.34 * (1 - anteil(f, 0, LOS));
      let [mx, my] = this.murmel(u), d = f - LOS; const k = B[90]; if (d > 0) { const fall = Math.min(d, 13), yb = 862, y0 = k[1] - 20; mx = k[0] - 20 - 5 * Math.min(d, 13); my = mische(y0, yb, (fall / 13) ** 2); if (d > 13) { const q = d - 13; my = yb - Math.abs(Math.sin(q * 0.36)) * 46 * Math.exp(-q / 7); mx = k[0] - 85 + 0 + (q < 4 ? 0 : 0) + (1 - Math.exp(-q / 30)) * 1560; } }
      // Schrank rechts, unter ihm ist es dunkel
      const schrank = eck(1500, 250, 380, 560, WEISS, 6) + linie("M1690,262V798", 5) + kreis(1664, 540, 10, INK, 0) + kreis(1716, 540, 10, INK, 0) + eck(1500, 810, 380, 76, INK, 6) + eck(1520, 810, 40, 76, WEISS, 5) + eck(1820, 810, 40, 76, WEISS, 5), unter = mx > 1540;
      const sw = 7 * federt(f, LOS, 22, 0.3), schild = an(300, 556, linie("M-60,58L0,0L60,58", 4) + eck(-96, 58, 192, 88, WEISS, 5) + wort(TEXTE.raum, 0, 103, 56), sw);
      this.e[0].innerHTML = this.bahn(INK, WEISS, true) + linie(`M${B[90][0]},${B[90][1] - 18}l-6,36M${B[112][0]},${B[112][1] - 18}l-6,36`, 5); this.e[1].innerHTML = schrank; this.e[2].innerHTML = schild; this.e[3].innerHTML = unter ? "" : kreis(mx, my, 19, GRUEN, 5); return;
    }
    // Oben steht der Schrank, unter ihm ist es dunkel; sie rollt hervor, die Leiste hinab und bleibt vor der ersten Zeile liegen
    const R = glatt([[300, 291], [620, 291], [760, 300], [900, 356], [1030, 381], [1096, 383]], 14), v = f < 24 ? 0 : 1 - Math.pow(1 - anteil(f, 24, 100), 1.9), q = zugpunkt(R, v), leiste = pfad(R.map(([x, y]) => [x, y + 27]));
    this.e[0].innerHTML = eck(90, -30, 470, 260, WEISS, 6) + linie("M325,-20V224", 5) + eck(90, 230, 470, 84, INK, 6) + eck(112, 230, 44, 84, WEISS, 5) + eck(494, 230, 44, 84, WEISS, 5) + linie("M700,330V900M960,406V900", 5) + linie(`M40,318H300${leiste.replace("M", "L")}`, 10) + linie("M600,900H1840", 6);
    this.e[1].innerHTML = eck(1124, 200, 600, 700, WEISS, 6) + eck(1738, 216, 14, 684, INK, 0) + [0, 1, 2].map(i => { const y = 380 + i * 200; return eck(1166, y - 40, 74, 74, WEISS, 6) + linie(`M1280,${y - 20}h${[380, 310, 360][i]}M1280,${y + 18}h${[240, 290, 170][i]}`, 6); }).join("");
    this.e[3].innerHTML = kreis(q[0], q[1], 19, GRUEN, 5) + (q[0] < 540 ? eck(494, 230, 44, 84, WEISS, 5) : ""); if (v < 0.01) this.e[3].innerHTML = "";
  },
  varianten: { bildschirm: "ein Bildschirm schiebt sich davor, die Murmel rollt genauso langsam", luecke: "vor dem letzten Bogen fehlt ein Stück, Schild RAUM", zurueck: "sie kommt unter dem Schrank hervor und rollt vor die erste Zeile" }
};

/* ---- 860 Sprung mit einem Blatt ----------------------------------------------------- */
const p77sprung = {
  n: 276,
  baue(svg) {
    ebenen(this, svg, 5, "p77g"); const Y = 640, teil = m => eck(m < 0 ? -20 : 1200, Y, 740, 30, WEISS, 6) + linie(Array.from({ length: 7 }, (_, i) => { const x = m < 0 ? 720 - i * 100 : 1200 + i * 100; return `M${x},${Y + 30}l${50 * m},56l${50 * m},-56`; }).join("") + (m < 0 ? `M20,${Y + 86}H670` : `M1250,${Y + 86}H1900`), 5);
    this.e[0].innerHTML = an(1500, 210, flaeche("M-116,0C-172,-4 -172,-78 -116,-84C-106,-150 -22,-172 20,-116C56,-152 134,-124 126,-66C176,-58 172,-2 116,0Z", WEISS, 5)) + an(330, 170, flaeche("M-116,0C-172,-4 -172,-78 -116,-84C-106,-150 -22,-172 20,-116C56,-152 134,-124 126,-66C176,-58 172,-2 116,0Z", WEISS, 5));
    this.e[2].innerHTML = flaeche("M-20,646H250L300,700L262,800L320,900L290,1100H-20Z", WEISS, 6) + flaeche("M1940,646H1670L1620,700L1658,800L1600,900L1630,1100H1940Z", WEISS, 6) + teil(-1) + teil(1) + linie("M716,634l16,14l-10,12l18,12M1204,634l-16,14l10,12l-18,12", 5);
  },
  zeige(f) {
    const Y = 640, g = 3.7, LX = 610, RX = 1300, S1 = 30, S2 = 122, S3 = 208, D = 26, sheet = an(0, 0, papier(96, 124, WEISS, 4)), hin = 1300 - 610;
    let w = ""; for (let r = 0; r < 4; r++) { let d = ""; for (let x = 230; x < 1720; x += 90) d += `M${r1(x + ((f * (1.6 + r * 0.3) + r * 40) % 90))},${900 + r * 44}q22,-14 45,0t45,0`; w += linie(d, 5); } this.e[1].innerHTML = w;
    // Haltung in der Luft: der eine Arm hält das Blatt hoch
    const trag = { winkel: [104, 24], hand: "faust", haelt: true }, basis = { x: LX, y: Y, g, blick: 90, wer: "zopf", saat: 2, strich: 5, mund: "gepresst", brauen: "tief", arme: [trag, HAENGT] };
    const flug = (t, x, weit, mit) => { const S = MENSCH.sprung(anteil(f, t, D), 42, { x, y: Y, g, blick: weit > 0 ? 90 : 270, weit }), n = weit > 0 ? 0 : 1; return { ...basis, ...S, augen: "gross", brauen: "hoch", mund: "o", arme: mit ? S.arme.map((a, i) => i === n ? trag : a) : S.arme }; };
    let P, links = f < 166 ? 3 : 2, rechts = f < S1 + D + 16 ? 0 : 1, traegt = f < S1 + D + 16 || f >= 166; if (f >= S3 + D + 20) { rechts = 2; traegt = false; }
    const leg = (t, blick) => { const u = Math.sin(Math.PI * anteil(f, t, 24)); return { ...MENSCH.beuge(Math.max(u, 0)), arme: [trag, trag].map((a, i) => i === (blick === 90 ? 0 : 1) ? { von: trag, nach: { winkel: [58, 8], hand: "offen" }, t: Math.max(u, 0) } : HAENGT) }; };
    if (f < S1) P = spiel(f, basis, [[10, 10, { augen: "punkt", seh: [0.8, 0] }]]);
    else if (f < S1 + D) P = flug(S1, LX, hin, true);
    else if (f < S1 + D + 26) P = { ...basis, x: RX, ...leg(S1 + D + 4, 90) };
    else if (f < S2) P = spiel(f, { ...basis, x: RX, arme: RUHE }, [[S1 + D + 26, 14, { blick: 270, brauen: "keine", mund: "gerade" }]]);
    else if (f < S2 + D) P = flug(S2, RX, -hin, false);
    else if (f < S2 + D + 30) P = { ...basis, x: LX, blick: 270, ...leg(S2 + D + 4, 270) };
    else if (f < S3) P = spiel(f, { ...basis, x: LX, blick: 270, arme: [HAENGT, trag] }, [[S2 + D + 30, 14, { blick: 90, arme: [trag, HAENGT] }]]);
    else if (f < S3 + D) P = flug(S3, LX, hin, true);
    else if (f < S3 + D + 28) P = { ...basis, x: RX, ...leg(S3 + D + 8, 90) }; else P = { ...basis, x: RX, arme: RUHE };
    P.lid = MENSCH.lid(f, 2); const S = MENSCH.stelle({ ...P, ding: "" }), n = P.blick === 270 || (f >= S2 + D && f < S2 + D + 37) ? 1 : 0, h = S.haende[n];
    const stapel = (x, n, gr) => Array.from({ length: n }, (_, i) => eck(x - 56 + 6 * (i % 2), Y - 16 * (i + 1), 112, 16, gr && i === n - 1 ? GRUEN : WEISS, 4.5)).join("");
    this.e[3].innerHTML = stapel(430, links + 4, false) + stapel(1500, rechts, true); this.e[4].innerHTML = MENSCH.zeichne({ ...P, ding: traegt ? an(h[0] + (n ? -34 : 34), h[1] - 26, sheet, n ? -8 : 8) : "" });
  }
};

/* ---- 861 Weide wird zur Landkarte ----------------------------------------------------- */
const p77weide = {
  n: 200,
  baue(svg) { ebenen(this, svg, 1, "p77h", `<clipPath id="p77hk"><rect x="-660" y="-370" width="1320" height="740"/></clipPath><clipPath id="p77hl"><rect x="-660" y="-370" width="880" height="740"/></clipPath>`); },
  zeige(f) {
    // Karte 1320 × 740, Mitte (0, 0); die Weide liegt bei (-60, 40) und füllt am Anfang das Bild
    const u = weich(f, 34, 96), s = Math.exp(mische(Math.log(5.6), Math.log(0.74), u)), wx = mische(-60, 0, u), wy = mische(40, 0, u), Yk = mische(540, 646, u), w = a => a / s, L = (d, a = 5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(w(a) * 100) / 100}" stroke-linejoin="round" stroke-linecap="round"/>`, F = (d, fill, a = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w(a) * 100) / 100}" stroke-linejoin="round"/>`;
    const E = [[-150, -26], [26, -30], [44, 96], [-138, 104]], falt = weich(f, 108, 34), x3 = 220;
    // Zaun: Pfosten und zwei Latten entlang der Ränder
    let zaun = ""; const N = [9, 7, 9, 7]; E.forEach((p, i) => { const q = E[(i + 1) % 4]; const lat = o => `M${p[0]},${p[1] - o}L${q[0]},${q[1] - o}`; zaun += L(lat(5) + lat(10), 5); for (let k = 0; k < N[i]; k++) { const x = mische(p[0], q[0], k / N[i]), y = mische(p[1], q[1], k / N[i]); zaun += `<rect x="${r1((x - 1.7) * 10) / 10}" y="${r1((y - 14) * 10) / 10}" width="3.4" height="15" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(w(4.5) * 100) / 100}"/>`; } });
    let gras = ""; for (let i = 0; i < 26; i++) { const x = -132 + 158 * zufall(i + 2), y = -6 + 92 * zufall(i + 31); gras += `M${r1(x)},${r1(y)}l-2,-6M${r1(x)},${r1(y)}v-8M${r1(x)},${r1(y)}l2,-6`; }
    const haus = (x, y) => F(`M${x - 13},${y}V${y - 16}L${x},${y - 29}L${x + 13},${y - 16}V${y}Z`, WEISS), baum = (x, y) => F(`M${x - 12},${y}L${x},${y - 32}L${x + 12},${y}Z`, INK, 0);
    const felder = F("M-660,-370H-300L-240,-150L-660,-110Z", "url(#p77h)") + F("M-300,-370H120L80,-130L-240,-150Z", WEISS) + F("M-660,-60L-230,-90L-210,150L-660,190Z", WEISS) + F("M-660,230L-200,190L-170,370H-660Z", "url(#p77h)") + F("M-110,180L110,170L130,370H-90Z", WEISS) + L("M-640,-20L-236,-48M-636,20L-230,-10M-632,60L-226,30M-628,100L-222,68M-624,140L-218,108", 3.5) + L("M-60,200V360M-20,198V360M20,196V360M60,194V360", 3.5);
    const weg = "M-700,-88Q-300,-120 -205,-116T100,-90T300,-160T700,-190M-190,-112Q-190,120 -140,260T-130,400", bach = "M170,-380Q120,-240 170,-120T200,120T180,380", strasse = L(weg, Math.max(5, 26 * s)) + `<path d="${weg}" fill="none" stroke="${WEISS}" stroke-width="${r1(w(Math.max(1, 26 * s - 9)) * 100) / 100}"/>`;
    const rechts = F(`M${x3},-370H660V370H${x3}Z`, WEISS) + L("M300,-160Q440,-190 700,-190", Math.max(5, 26 * s)) + `<path d="M${x3},-130Q300,-172 400,-180T700,-190" fill="none" stroke="${INK}" stroke-width="${r1(w(26 * s) * 100) / 100}"/><path d="M${x3 - 4},-128Q300,-172 400,-180T704,-190" fill="none" stroke="${WEISS}" stroke-width="${r1(w(Math.max(1, 26 * s - 9)) * 100) / 100}"/>` + F("M420,40H640V340H470Z", "url(#p77h)") + [[330, -210], [380, -214], [440, -222], [350, -110], [410, -120], [470, -130], [540, -222]].map(p => haus(...p)).join("") + baum(300, 120) + baum(336, 160) + baum(290, 200) + baum(340, 250) + baum(300, 300);
    const klapp = Math.cos((1 - falt) * Math.PI), rand = `<path d="M-660,-370H${x3}V370H-660Z" fill="none" stroke="${INK}" stroke-width="${r1(w(6) * 100) / 100}"/>`;
    const links = `<g clip-path="url(#p77hl)"><rect x="-660" y="-370" width="${660 + x3}" height="740" fill="${WEISS}"/>${felder}${`<path d="${bach}" fill="none" stroke="${INK}" stroke-width="${r1(w(34 * s) * 100) / 100}"/><path d="${bach}" fill="none" stroke="${WEISS}" stroke-width="${r1(w(Math.max(1, 34 * s - 9)) * 100) / 100}"/>`}${strasse}${F(`M${E.map(p => p.join(",")).join("L")}Z`, u > 0.98 ? GRUEN : u > 0 ? WEISS : WEISS)}${L(gras, 4)}${zaun}${haus(-560, -180)}${haus(-510, -186)}${baum(-60, -200)}${baum(-20, -210)}</g>${rand}${L("M-220,-370V370", 3)}`;
    // das rechte Drittel liegt anfangs dahinter und klappt auf
    const teil = klapp <= 0.01 ? "" : `<g transform="translate(${x3} 0) scale(${r1(klapp * 100) / 100} 1) translate(${-x3} 0)"><g clip-path="url(#p77hk)">${rechts}</g><path d="M${x3},-370H660V370H${x3}Z" fill="none" stroke="${INK}" stroke-width="${r1(w(6) * 100) / 100}"/></g>`;
    this.e[0].innerHTML = this.person(f, u, s, Yk, x3, klapp, false) + `<g transform="translate(960 ${r1(Yk)}) scale(${Math.round(s * 1e4) / 1e4}) translate(${r1(-wx * 10) / 10} ${r1(-wy * 10) / 10})">${links}${teil}</g>` + this.person(f, u, s, Yk, x3, klapp, true);
  },
  /* Hinter der Karte: Kopf und Füße; davor: die Finger beider Hände am Rand */
  person(f, u, s, Yk, x3, klapp, vorn) {
    if (u < 0.86) return ""; const xl = 960 - s * 660, xr = 960 + s * (x3 + 440 * Math.max(klapp, 0)), y = Yk - s * 60;
    if (vorn) return [[xl, 1], [xr, -1]].map(([x, m]) => an(x, y, [0, 1, 2, 3].map(i => `<rect x="${-14}" y="${i * 21}" width="46" height="21" rx="10" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`).join(""), 0, m, 1)).join("");
    const g = 8.4, P = { x: 960, y: 1016, g, blick: 0, wer: "brille", strich: 6, lid: MENSCH.lid(f, 2), arme: [{ zu: [935, 715], hand: "faust" }, { zu: [985, 715], hand: "faust" }], seh: [0.8 * (1 - weich(f, 152, 12)), 0.7 * (1 - weich(f, 152, 12))], brauen: "hoch", mund: f > 152 ? "laecheln" : "klein", kopf: { neig: 4 * (1 - weich(f, 152, 12)) } }; return `<g transform="translate(0 ${r1(260 * (1 - weich(u, 0.86, 0.14)))})">${MENSCH.zeichne(P)}</g>`;
  }
};

/* ---- 862 Zeichnung wandert von Blatt zu Blatt --------------------------------------------- */
const p77zeichnung = {
  n: 190,
  baue(svg) {
    ebenen(this, svg, 3, "p77i"); this.B = [[330, 640, 340, 440], [860, 590, 440, 570], [1500, 540, 580, 740]];
    this.e[0].innerHTML = this.B.map(([x, y, b, h]) => eck(x - b / 2, y - h / 2, b, h, WEISS, 6) + eck(x + b / 2 + 3, y - h / 2 + 16, 12, h - 10, INK, 0) + linie(`M${x - b / 2 + 36},${y - h / 2 + 40}h${b * 0.4}M${x - b / 2 + 36},${y - h / 2 + 62}h${b * 0.26}`, 4)).join("");
  },
  /* Segelboot, Mitte (0, 0), etwa 200 × 200; das Schildchen hängt am Heck und wird nie gespiegelt */
  bild(m, g, w = 5) { const k = w / g; return an(0, 0, flaeche("M-96,40H96L62,92H-66Z", INK, k) + linie("M0,40V-100", k * 1.6) + flaeche("M8,-96L88,22H8Z", WEISS, k) + flaeche("M-8,-70L-62,22H-8Z", GRUEN, k) + linie("M-120,112q20,-14 40,0t40,0t40,0t40,0t40,0t40,0", k), 0, m * g, g); },
  zeige(f) {
    const [A, B, C] = this.B, s1 = anteil(f, 34, 28), s3 = anteil(f, 116, 30), g0 = 1, g1 = 1.55, g2 = 2.05, W1 = weich(f, 34, 28), W3 = weich(f, 116, 30);
    const x = mische(mische(A[0], B[0], W1), C[0], W3), y = mische(mische(A[1] + 16, B[1] + 20, W1), C[1] + 30, W3) - 190 * Math.sin(Math.PI * s1) - 190 * Math.sin(Math.PI * s3), g = mische(mische(g0, g1, W1), g2, W3), m = Math.cos(Math.PI * weich(f, 118, 26)), land = 1 + 0.05 * federt(f, 62, 5, 1.1) + 0.05 * federt(f, 146, 5, 1.1), neig = -10 * Math.sin(Math.PI * s1) + 10 * Math.sin(Math.PI * s3);
    // Wo sie war, bleibt eine gestrichelte Spur
    const spur = ([X, Y], ab, gr) => f > ab ? `<path d="M-96,40H96L62,92H-66ZM8,-96L88,22H8ZM-8,-70L-62,22H-8Z" transform="translate(${X} ${Y}) scale(${gr})" fill="none" stroke="${INK}" stroke-width="${r1(4 / gr)}" stroke-dasharray="${r1(3 / gr)} ${r1(13 / gr)}" stroke-linecap="round"/>` : "";
    this.e[1].innerHTML = spur([A[0], A[1] + 16], 40, g0) + spur([B[0], B[1] + 20], 122, g1);
    const sx = m < 0 ? 1 : -1, hx = x + sx * 60 * g * Math.abs(m), hy = y + 92 * g, schw = 10 * Math.sin(f * 0.25) * (1 - weich(f, 160, 16)) + 14 * federt(f, 62, 14, 0.5);
    this.e[2].innerHTML = an(x, y, this.bild(Math.abs(m) < 0.03 ? 0.03 : m, g * land), neig) + an(hx, hy, linie("M0,-4V22", 4) + eck(-64, 22, 128, 50, WEISS, 5) + wort(TEXTE.schildchen, 0, 48, 36), schw);
  }
};

/* ---- 863 Der Bus zieht die Straße ------------------------------------------------------------ */
const p77grenze = {
  n: 200,
  baue(svg) {
    ebenen(this, svg, 4, "p77k");
    this.G = glatt([[-60, 700], [260, 640], [470, 700], [700, 560], [940, 540], [1150, 640], [1400, 600], [1610, 690], [1990, 650]], 16); this.G2 = glatt([[940, 540], [900, 400], [1010, 260], [960, 120], [1000, -40]], 14);
    const haus = (x, y, s = 1) => an(x, y, flaeche("M-26,0V-34L0,-60L26,-34V0Z", WEISS, 5 / s), 0, s), kirche = (x, y) => an(x, y, flaeche("M-20,0V-70L0,-104L20,-70V0Z", INK, 5) + flaeche("M20,0V-40H70V0Z", WEISS, 5)), baum = (x, y) => flaeche(`M${x - 20},${y}L${x},${y - 54}L${x + 20},${y}Z`, INK, 0);
    this.e[0].innerHTML = eck(60, 40, 1800, 900, WEISS, 6) + linie("M660,44V936M1260,44V936", 3) + [[300, 330], [360, 350], [420, 320], [250, 410], [340, 440], [480, 400]].map(p => haus(...p)).join("") + kirche(400, 250) + [[1400, 300], [1470, 330], [1560, 310], [1430, 400], [1530, 410], [1340, 380]].map(p => haus(...p)).join("") + kirche(1620, 400) + [[760, 810], [830, 830], [900, 800], [980, 840], [1070, 800], [1140, 830]].map(p => haus(...p)).join("") + kirche(1000, 740) + [[170, 520], [560, 250], [600, 290], [1200, 260], [1240, 300], [1700, 230], [1740, 270], [330, 850], [370, 880], [1480, 830], [1520, 860], [200, 200]].map(p => baum(...p)).join("");
    const k = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="7" stroke-dasharray="26 18"/>`; this.e[0].innerHTML += `<svg x="63" y="43" width="1794" height="894" viewBox="63 43 1794 894">${k(pfad(this.G))}${k(pfad(this.G2))}</svg>`;
    svg.querySelector("defs").insertAdjacentHTML("beforeend", `<clipPath id="p77kk"><rect x="63" y="43" width="1794" height="894"/></clipPath>`); this.e[1].setAttribute("clip-path", "url(#p77kk)");
  },
  zeige(f) {
    const v = 1 - (1 - anteil(f, 14, 160)) ** 1.25, U = mische(0.1, 0.9, v), q = zugpunkt(this.G, U), P = [...this.G.slice(0, q[3] + 1), [q[0], q[1]]];
    this.e[1].innerHTML = `<path d="${pfad(P)}" fill="none" stroke="${INK}" stroke-width="54" stroke-linejoin="round"/><path d="${pfad(P)}" fill="none" stroke="${WEISS}" stroke-width="44" stroke-linejoin="round"/><path d="${pfad(P)}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="22 20"/>`;
    const a = zugpunkt(this.G, U - 0.018), b = zugpunkt(this.G, U + 0.012), w = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, r = 2 * Math.sin(f * 0.9) * (f > 14 && f < 172 ? 1 : 0);
    // Bus im Aufriss, wie ein Spielzeug auf der Karte
    this.e[2].innerHTML = an(q[0], q[1] + 8, `<g transform="translate(0 ${r1(r * 0.6)})">` + flaeche("M-104,-16V-94H78Q96,-94 100,-76L108,-44V-16Z", GRUEN, 5) + eck(-90, -80, 36, 30, INK, 0) + eck(-46, -80, 36, 30, INK, 0) + eck(-2, -80, 36, 30, INK, 0) + flaeche("M48,-80H76L86,-46H48Z", INK, 0) + "</g>" + kreis(-60, -12, 18, INK, 4) + kreis(-60, -12, 6, WEISS, 0) + kreis(58, -12, 18, INK, 4) + kreis(58, -12, 6, WEISS, 0), w);
  }
};

/* ---- 864 Zwischen zwei Bildschirmen -------------------------------------------------------------- */
const p77schirme = {
  n: 220,
  baue(svg, variante) {
    this.v = variante || "tippt"; const S = this.v === "schubkarre"; ebenen(this, svg, 6, "p77l", `<clipPath id="p77la"><rect x="${S ? -400 : 372}" y="0" width="${S ? 1010 : 1176}" height="1080"/></clipPath><clipPath id="p77lb"><rect x="1310" y="0" width="900" height="1080"/></clipPath>`);
    if (S) { this.e[1].setAttribute("clip-path", "url(#p77la)"); this.e[2].setAttribute("clip-path", "url(#p77lb)"); this.e[0].innerHTML = an(960, 900, schirm(700, 620, "", 60)) + eck(630, 240, 660, 580, INK, 0) + linie("M60,900H1860", 6); return; }
    // Seitenansicht: zwei Bildschirme, einander zugewandt; die Blätter laufen dazwischen
    const seite = m => an(m < 0 ? 230 : 1690, 890, eck(-120, -18, 240, 18, INK, 5) + eck(-22, -190, 44, 176, WEISS, 5) + eck(-150, -720, 300, 540, WEISS, 6) + (m < 0 ? eck(120, -690, 30, 480, INK, 0) : eck(-150, -690, 30, 480, INK, 0)) + linie("M-90,-250h60M-90,-230h36", 4));
    this.e[0].innerHTML = linie("M60,892H1860", 6); this.e[2].innerHTML = seite(-1) + seite(1); this.e[1].setAttribute("clip-path", "url(#p77la)");
  },
  karre(f, x, voll, weg, y = 900) { // Schubkarre, Rad vorn rechts bei (0, 0)
    let s = ""; const n = voll ? 20 : 9; for (let i = 0; i < n; i++) { const r = Math.floor(i / 5); s += an(-230 + (i % 5) * 42 + 16 * zufall(i) + r * 8, -206 - r * 34 - 10 * zufall(i + 9), papier(92, 74, voll && i === n - 1 ? GRUEN : WEISS, 3, 4.5), (zufall(i + 5) - 0.5) * 60); }
    const a = weg / 46 * 57; return an(x, y, s + flaeche("M-290,-190H-10L-60,-76H-230Z", WEISS, 6) + linie("M-380,-150L-230,-84M-230,-76L-250,-4M-60,-80L0,-46", 12) + kreis(0, -46, 46, INK, 5) + kreis(0, -46, 20, WEISS, 0) + an(0, -46, linie("M-18,0H18M0,-18V18", 4), a));
  },
  zeige(f) {
    if (this.v === "schubkarre") {
      // Weg der Karre: links hinein, eine Weile weg, rechts mit mehr Papier heraus
      const g = 5, eins = f < 104, ab = eins ? 0 : 118, G = MENSCH.gang(f, { von: eins ? 60 : 860, bis: eins ? 1000 : 1420, y: 900, g, ab, takt: 8, schritt: 20, blick: 90 }), dx = 300 + 68, X = G.x + dx;
      const { unterwegs, dauer, ...S } = G, r = unterwegs ? 3 * Math.sin(f * 0.8) : 0, hand = [X - 366, 900 - 152 + r]; const P = { ...S, x: G.x, g, wer: "dutt", strich: 6, lid: MENSCH.lid(f, 3), lehne: 9, arme: [{ zu: hand, hand: "faust" }, { zu: [hand[0] + 8, hand[1] - 4], hand: "faust", lage: "hinten" }], augen: "punkt", mund: eins ? "laecheln" : "gepresst", brauen: eins ? "keine" : "sorge" };
      const bild = MENSCH.zeichne(P) + this.karre(f, X, !eins, X, 900 + r); this.e[1].innerHTML = eins ? bild : ""; this.e[2].innerHTML = eins ? "" : bild;
      // im Bildschirm: ein Balken, der sich füllt, während die Karre unterwegs ist
      const u = anteil(f, 70, 56); this.e[3].innerHTML = hell("M760,520H1160V590H760Z", 6) + (u > 0 ? eck(772, 532, 376 * u, 46, WEISS, 0) : ""); return;
    }
    const Y = 890, sheet = (g = false) => papier(150, 190, g ? GRUEN : WEISS, 5);
    if (this.v === "rohr") {
      const y = 430, d = `M372,${y}H620Q700,${y} 700,${y + 80}V${y + 120}Q700,${y + 200} 780,${y + 200}H1140Q1220,${y + 200} 1220,${y + 120}V${y + 80}Q1220,${y} 1300,${y}H1548`; this.e[1].innerHTML = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="130"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="118"/>`;
      const P = [[260, y], [620, y], [676, y + 24], [700, y + 80], [700, y + 120], [724, y + 176], [780, y + 200], [1140, y + 200], [1196, y + 176], [1220, y + 120], [1220, y + 80], [1244, y + 24], [1300, y], [1660, y]], u = weich(f, 20, 130), q = zugpunkt(P, u), a = zugpunkt(P, u - 0.03), b = zugpunkt(P, u + 0.03), w = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      this.e[1].innerHTML += f > 14 && f < 156 ? an(q[0], q[1], papier(150, 100, GRUEN, 3), w) : ""; let m = ""; for (const x of [440, 560, 840, 960, 1080, 1360, 1480]) m += `M${x},${x > 700 && x < 1220 ? y + 200 - 62 : y - 62}v124`; this.e[1].innerHTML += linie(m, 4);
      // vorher links, nachher rechts dasselbe Blatt
      const zeig = (x, da) => da > 0 ? an(x, 300, sheet(true), 0, da) : ""; this.e[4].innerHTML = zeig(230, 1 - weich(f, 8, 12)) + zeig(1690, weich(f, 150, 14)); return;
    }
    const K = this.v === "kaffee", g = 5.4;
    if (K) {
      // Die Blätter ziehen hinter der Person vorbei, sie hat beide Hände frei
      let s = ""; for (let i = 0; i < 6; i++) { const u = (f - 8 - i * 34) / 74; if (u <= 0 || u >= 1) continue; s += an(mische(250, 1670, u), 330 + 10 * Math.sin(u * 9 + i), sheet(false), 3 * Math.sin(u * 7 + i)); } this.e[1].innerHTML = s;
      const trink = weich(f, 40, 16) * (1 - weich(f, 74, 14)) + weich(f, 134, 16) * (1 - weich(f, 168, 14)), T = [mische(1086, 1016, trink), mische(620, 516, trink)], P = spiel(f, { x: 960, y: Y, g, blick: 0, wer: "locken", saat: 3, strich: 6, mund: "laecheln", arme: RUHE }, [[24, 10, { seh: [-0.7, -0.5] }], [96, 10, { augen: "froh", mund: "froh", seh: [0, 0] }], [186, 8, { augen: "punkt", mund: "laecheln" }]]);
      P.arme = [{ winkel: [8, 14] }, { zu: T, hand: "faust", haelt: true }]; P.kopf = { neig: -3 * trink }; if (trink > 0.6) P.mund = "klein";
      const dampf = trink < 0.2 ? linie(`M${T[0] - 14},${T[1] - 66}q-10,-16 0,-32t0,-32M${T[0] + 14},${T[1] - 66}q-10,-16 0,-32t0,-32`, 4) : ""; this.e[3].innerHTML = MENSCH.zeichne(P); this.e[4].innerHTML = dampf + an(T[0], T[1], linie("M34,-32h26v40h-26", 8) + eck(-36, -48, 72, 82, GRUEN, 6), -26 * trink);
      const S = MENSCH.stelle(P); this.e[5].innerHTML = an(S.haende[1][0] + 26, S.haende[1][1] + 2, [0, 1, 2].map(i => `<rect x="-26" y="${-24 + i * 17}" width="40" height="17" rx="8" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`).join("")); return;
    }
    // Abtippen: Das Blatt kommt links heraus, bleibt kurz stehen und verschwindet rechts, jedes schneller
    const Z = [[8, 26, 72, 90], [92, 104, 138, 150], [150, 158, 180, 190]], OX = 560, OY = 470; let s = "", tipp = 0; Z.forEach(([a, b, c, d], i) => { if (f < a || f > d + 2) return; const rein = weich(f, a, b - a), raus = weich(f, c, d - c); s += an(raus > 0 ? mische(1330, 1720, raus) : mische(200, OX, rein), OY - 120 * (raus > 0 ? 1 : 0), sheet(i === 1), 0); if (f > b && f < c) tipp = 1; });
    this.e[1].innerHTML = s;
    const tempo = f < 92 ? 0.9 : f < 150 ? 1.3 : 1.8, t = i => tipp ? 16 * Math.max(0, Math.sin(f * tempo + i * Math.PI)) : 0, fertig = weich(f, 190, 10), P = spiel(f, { x: 960, y: Y, g, blick: 0, wer: "dutt", saat: 3, strich: 6, mund: "gerade", seh: [-0.8, 0], arme: RUHE }, [[92, 8, { brauen: "hoch", mund: "klein" }], [150, 8, { augen: "gross", mund: "gepresst", brauen: "sorge" }], [190, 10, { augen: "punkt", mund: "welle", seh: [0, 0.6] }]]);
    if (tipp && f % 22 < 11) P.seh = [-0.9, 0.1]; else if (f < 190) P.seh = [0, 0.9]; const sch = i => 26 * Math.sin(f * 1.5 + i) * fertig * (1 - weich(f, 210, 8));
    P.arme = [0, 1].map(i => { const m = i ? 1 : -1; return { von: { zu: [960 + m * (70 + 10 * Math.sin(f * 0.6 + i)), 668 - t(i)], hand: "offen", lage: "vorn" }, nach: { zu: [960 + m * 190 + sch(i), 560], hand: "offen" }, t: fertig }; });
    this.e[3].innerHTML = MENSCH.zeichne(P) ; this.e[4].innerHTML = flaeche("M700,690H1220L1250,724H670Z", INK, 5) + eck(720, 724, 26, 166, WEISS, 5) + eck(1174, 724, 26, 166, WEISS, 5); this.e[5].innerHTML = flaeche("M810,668H1110L1130,692H790Z", WEISS, 5) + linie("M826,676H1094M818,684H1104", 3);
  },
  varianten: { tippt: "Blätter von einem Bildschirm in den nächsten abtippen, immer schneller", rohr: "das Blatt läuft unverändert durch ein Rohr", kaffee: "die Blätter laufen von selbst, die Person trinkt Kaffee", schubkarre: "eine Schubkarre fährt hinein und kommt voller heraus" }
};

/* ---- 865 Die Schnur am Fuß -------------------------------------------------------------------------- */
const p77schnur = {
  n: 200,
  baue(svg) { ebenen(this, svg, 4, "p77m"); this.e[0].innerHTML = linie("M200,892H1720", 6); this.e[2].innerHTML = eck(1040, 600, 520, 30, INK, 5) + eck(1180, 630, 28, 260, WEISS, 5) + eck(1490, 630, 28, 260, WEISS, 5); },
  zeige(f) {
    const Y = 890, g = 5.4, AUF = 92, auf = weich(f, AUF, 22), halt = weich(f, AUF + 14, 6), fuss = [930, Y], rueck = 6 * federt(f, AUF + 20, 7, 0.9);
    // Vertrag steht geneigt auf dem Tisch, damit man ihn sieht; die Unterschrift wächst mit dem Stift
    const sch = anteil(f, 14, 46), zug = glatt([[1100, 566], [1110, 536], [1120, 570], [1132, 542], [1142, 568], [1154, 540], [1164, 566], [1186, 554]], 8), k = Math.floor(sch * (zug.length - 1)), spitze = zug[k];
    this.e[1].innerHTML = eck(790, 660, 190, 26, WEISS, 6) + eck(810, 686, 22, 204, INK, 0) + eck(944, 686, 22, 204, INK, 0) + eck(770, 420, 28, 270, WEISS, 6);
    const papierauf = flaeche("M1076,300H1420V600H1076Z", WEISS, 5) + wort(TEXTE.vertrag, 1258, 352, 50) + linie("M1120,408h250M1120,438h190M1120,468h230M1100,582h260", 4) + (k > 0 ? linie(pfad(zug.slice(0, k + 1)), 5) : "");
    const wk = weich(f, 62, 14), S = [mische(890, 948, auf), mische(664, Y - 27 * g, auf)], oben = f < AUF ? [mische(spitze[0], 1100, wk), mische(spitze[1], 640 - 52, wk)] : [mische(1100, 1084, auf) - 14 * halt, mische(588, 520, auf) + 90 * halt + rueck];
    const merkt = f >= AUF + 18; let P = { x: 900, y: Y, g, blick: 90, wer: "brille", strich: 6, lid: MENSCH.lid(f, 2), sitz: S, beine: [{ fuss: [fuss[0] + 20, Y - 64 * halt * (1 - weich(f, AUF + 34, 10))], winkel: 0 }, { fuss: [mische(1010, 960, auf), Y] }], lehne: mische(17, 3, auf) + 10 * halt * (1 - weich(f, 150, 12)) + rueck, kruemme: 6 + 8 * halt * (1 - weich(f, 150, 12)), kopf: { neig: 16 * halt * (1 - weich(f, 160, 12)) }, mund: merkt ? "o" : f > 62 ? "froh" : "gepresst", augen: merkt ? "gross" : f > 62 && f < AUF ? "froh" : "punkt", brauen: merkt ? "hoch" : "keine", seh: merkt && f < 160 ? [0.2, 1] : [0.6, 0.6] };
    if (f >= 160) P = { ...P, augen: "punkt", brauen: "sorge", mund: "schief", seh: [0, 0] };
    // Der Stift bleibt in der Hand, die Schnur läuft vom Stift über den Boden zum nahen Fuß
    const h = [oben[0] - 20, oben[1] - 46], F = MENSCH.stelle({ ...P, arme: RUHE, ding: "" }).fuesse[0].map((v, i) => v - [14, 38][i]); P.arme = [{ zu: h, hand: "faust", haelt: true }, { von: { winkel: [36, 50] }, nach: HAENGT, t: auf }];
    const stift = an(oben[0], oben[1], flaeche("M0,0L-16,-22L-66,-96L-46,-110L4,-26Z", GRUEN, 5) + flaeche("M0,0L-16,-22L4,-26Z", INK, 4)), ende = [oben[0] - 56, oben[1] - 103];
    const locker = glatt([ende, [ende[0] - 16, (ende[1] + 880) / 2], [ende[0] + 34, 830], [1100, 878], [1010, 872], F], 8), schnur = pfad(locker.map((p, i) => { const t = i / (locker.length - 1); return [mische(p[0], mische(ende[0], F[0], t), halt), mische(p[1], mische(ende[1], F[1], t), halt)]; }));
    this.e[3].innerHTML = papierauf + MENSCH.zeichne({ ...P, ding: stift }) + linie(schnur, 7) + an(F[0], F[1], linie("M-22,0Q0,12 24,0", 7) + linie("M0,4q-20,-22 -26,-4T0,4q20,-22 26,-4T0,4", 5)) + (halt > 0 && f < AUF + 40 ? linie(`M${F[0] + 60},${F[1] - 44}l24,-18M${F[0] + 72},${F[1] - 14}h30`, 6) : "");
  }
};

/* ---- 866 Kasten für Ideen ----------------------------------------------------------------------------- */
const p77ideen = {
  n: 180,
  baue(svg) {
    ebenen(this, svg, 5, "p77n"); this.T = [[250, 1, 24], [660, 1, 52], [1640, -1, 38]];
    this.e[0].innerHTML = linie("M-20,890H1940", 6) + this.T.map(([x]) => eck(x - 130, 250, 260, 640, WEISS, 6) + eck(x - 108, 272, 216, 618, INK, 0)).join("");
    this.e[3].innerHTML = eck(1010, 330, 300, 290, WEISS, 6) + eck(1314, 346, 14, 284, INK, 0) + eck(990, 304, 340, 30, INK, 5) + eck(1060, 390, 200, 24, INK, 0) + wort(TEXTE.ideen, 1160, 490, 72) + kreis(1160, 578, 12, INK, 0);
  },
  zeige(f) {
    // Die Person steht im dunklen Türrahmen hinter dem angelehnten Türblatt; zu sehen sind nur Arm und Zettel
    let hinten = "", vorn = ""; this.T.forEach(([x, m, ab], i) => {
      const u = weich(f, ab, 14) + 0.04 * federt(f, ab + 14), wink = f > ab + 14 ? Math.sin((f - ab) * 0.34) * (1 - weich(f, 142 + i * 6, 14)) : 0, auf = weich(f, ab - 10, 12), hand = { zu: [x + m * mische(20, 200, u), 500 + (i === 1 ? 50 : 0) - 26 * wink], hand: "faust" };
      const P = { x: x - m * 6, y: 890, g: 6, blick: m > 0 ? 90 : 270, wer: "", strich: 6, augen: "punkt", lid: 0, lehne: 8 * u, arme: m > 0 ? [hand, HAENGT] : [HAENGT, hand] }, H = MENSCH.stelle({ ...P, ding: "" }).haende[m > 0 ? 0 : 1]; P.arme[m > 0 ? 0 : 1].haelt = true;
      const a = MENSCH.zeichne({ ...P, ding: an(H[0] + m * 50, H[1] - 30, papier(116, 92, i === 1 ? GRUEN : WEISS, 3), m * (8 + 12 * wink)) });
      // Türblatt: am Rahmen angeschlagen, öffnet sich zum Betrachter und verdeckt den Körper
      const b = mische(216, 172, auf), k = x - m * 108, B = `M${k},272L${k + m * b},${r1(272 - 26 * auf)}V${r1(890 + 20 * auf)}L${k},890Z`; if (auf > 0) { hinten += `<g>${a}</g>`; } vorn += flaeche(B, WEISS, 6) + kreis(k + m * (b - 24), 600, 9, INK, 0) + eck(Math.min(k + m * 40, k + m * (b - 40)), 330, b - 80, 90, WEISS, 4);
    }); this.e[1].innerHTML = hinten; this.e[2].innerHTML = vorn;
  }
};

Object.assign(EFFEKTE, { p77nudel, p77faden, p77spaene, p77stuhl, p77beet, p77murmel, p77sprung, p77weide, p77zeichnung, p77grenze, p77schirme, p77schnur, p77ideen });
}
