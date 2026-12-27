/* ============================================================================
   Paket 15: Laufende Witze und Metaphern. Prototyp, nicht Teil des CI. Bauweise siehe pipeline/LIESMICH.md.
============================================================================ */
"use strict";
{
/* ---- Figurenbilder: SPUR["p15-…"][name][i] liegt gepackt vor (figuren.py, klein), hier wieder als SVG ---- */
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
/* dick: Umriss der Figur im Verhältnis zu den Strichen daneben */
function figur(k, name, i = 0, dick = 1.5) {
  k = "p15-" + k;
  const l = SPUR[k][name], j = Math.min(Math.max(Math.floor(i), 0), l.length - 1), s = k + name + j + "|" + dick;
  if (!fertig.has(s)) fertig.set(s, l[j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(w * dick)}"`));
  return fertig.get(s);
}
/* ---- Kleine Hilfen ---- */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
const SCHRITT = 40.73 * 1.44;                                   // Weg eines Doppelschritts im Profil, mal Maß der Figur
const gang = (weit, z) => (((weit / (SCHRITT * z)) % 1 + 1) % 1) * 12;
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const rechteck = (x, y, b, h, fill = WEISS, w = 6, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 6, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const stueck = (name, id) => TEILE[name].replaceAll("server-raster", id);
const ausrufe = (r0, r2, von, bis, n, w = 8) => { let d = ""; for (let i = 0; i < n; i++) { const a = mische(von, bis, n > 1 ? i / (n - 1) : 0) * Math.PI / 180; d += `M${r1(r0 * Math.cos(a))},${r1(r0 * Math.sin(a))}L${r1(r2 * Math.cos(a))},${r1(r2 * Math.sin(a))}`; } return strich(d, w); };
/* Sprechblase, Spitze bei (0, 0), Mitte bei (x, y), halbe Maße a und b */
const blase = (x, y, a, b, w = 5) => { const q = x < 0 ? -1 : 1; return `<path d="M0,0L${r1(x - q * a * 0.6)},${r1(y + b * 0.8)}A${a},${b} 0 1 ${q > 0 ? 1 : 0} ${r1(x - q * a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; };
/* weiche Kurve durch Punkte (Catmull-Rom) */
function kurve(p, zu) {
  const n = p.length, q = i => zu ? p[(i + n) % n] : p[Math.min(Math.max(i, 0), n - 1)];
  let d = "M" + ecken([p[0]]);
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    d += "C" + ecken([[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]);
  }
  return d + (zu ? "Z" : "");
}
const wippe = (f, ab, n, h) => { const t = anteil(f, ab, n); return h * (1 - t) * Math.sin(t * Math.PI * 4); };      // Nachschwingen, klingt aus
const T3 = (p, q, u) => p.map((x, i) => mische(x, q[i], u));

/* Szenen und Dinge der Bibliothek auf die Liniendicken der Motive: Umriss 5, innen 3,5 und 3 */
const kraeftig = svg => svg.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${w >= 3 ? 5 : w >= 2 ? 3.5 : 3}"`);
const { weich, klemme } = MENSCH, mensch = o => MENSCH.zeichne(o);
/* Reiz mit Anfang und Ende: 0, steigt ab a in n Bildern auf 1, fällt ab b in m Bildern */
const spanne = (f, a, n, b, m) => weich((f - a) / n) - weich((f - b) / m);
const HAENGT = [{}, {}];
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

/* Vorderbein in einem Zug: oben ohne Rand aus der Schulter, die Unterkante läuft bis auf den Tresen durch */
function schimmelbein(S, k, h) {
  const { links, kappe, rechts } = MENSCH.rohr(MENSCH.gebogen([S, k, h], 34), [37, 35, 33, 30, 27], 1), d = MENSCH.offen([...links, ...kappe, ...rechts]);
  return `<path d="${d}Z" fill="${WEISS}"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/* ---- 91 Amtsschimmel ---------------------------------------------------- */
const p15Schimmel = {
  n: 230,
  baue(svg) {
    svg.innerHTML = grund("p15s-r", `${NATUR.platte(330, 1800, 900, { tiefe: 90, dicke: 22, strich: 6 })}<g></g><g></g><g></g><g></g><g></g><g></g>`);
    [this.leib, this.tresen, this.papier, this.bein, this.fig, this.brief] = [...svg.children].slice(4);
    this.T = [34, 68, 102, 136];
    let t = vieleck([[430, 552], [1490, 552], [1530, 616], [390, 616]], WEISS, 6) + rechteck(390, 616, 1140, 34, WEISS, 6) + rechteck(420, 650, 1080, 250, "url(#p15s-r)", 6);
    for (const x of [460, 815, 1170]) t += rechteck(x, 686, 290, 178, WEISS, 5);
    this.tresen.innerHTML = t;
    this.huf = `M-42,34C-66,-6 -50,-52 0,-52C50,-52 66,-6 42,34L20,30C36,-4 28,-28 0,-28C-28,-28 -36,-4 -20,30Z`;
  },
  zeige(f) {
    const T = this.T, X = 640, Y = 566;
    // Schlag: ausholen, zuschlagen, kurz liegen lassen
    let hub = 1, stoss = 0, n = 0;
    for (const t of T) { if (f >= t) n++; const d = f - t; if (d >= -5 && d < 0) hub = 1 - Math.pow((d + 5) / 5, 2); else if (d >= 0 && d < 7) { hub = 0; stoss = 7 * Math.sin(d * 2.4) * (1 - d / 7); } else if (d >= 7 && d < 20) hub = Math.min(hub, weg(d, 7, 13)); }
    if (f > 156) hub = 0;
    const nick = 6 * (1 - hub) + 2 * Math.sin(f / 230 * PI2 * 4), ohr = (f % 58) < 6 ? 12 : 0, blinzelt = f % 77 > 71;
    // Leib, Hals und Kopf in einem Zug, Blick nach rechts
    const K = (x, y) => { const a = nick * Math.PI / 180, dx = x - 70, dy = y + 250; return [70 + dx * Math.cos(a) - dy * Math.sin(a), -250 + dx * Math.sin(a) + dy * Math.cos(a)]; };
    const kopf = [[200, -246], [246, -232], [292, -200], [332, -174], [366, -168], [394, -188], [397, -226], [374, -270], [336, -318], [290, -366], [234, -412], [178, -434], [126, -416]].map(p => K(...p));
    const kontur = [[262, 60], [254, -20], [236, -90], [214, -160], ...kopf, ...[[84, -386]].map(p => K(...p)), [30, -320], [-20, -232], [-70, -140], [-130, -96], [-190, -84], [-240, -50], [-262, 0], [-264, 60]];
    const maehne = [[172, -470], [120, -462], [70, -430], [26, -380], [-14, -316], [-46, -246], [-76, -176]], wurzel = [[176, -420], [128, -408], [88, -374], [46, -322], [10, -262], [-24, -196], [-52, -136]];
    // Mähne: Strähnen, die über den Kamm nach hinten fallen
    let m = ""; for (let i = 0; i < 6; i++) { const w = i < 3 ? K : (x, y) => [x, y], a = w(...wurzel[i]), b = w(...wurzel[i + 1]), q = w(...maehne[i]), sch = 7 * Math.sin(f / 23 * Math.PI + i); m = `<path d="M${ecken([[a[0] + 10, a[1] - 6]])}C${ecken([[q[0] + 8, q[1] - 6], [q[0] - 40, q[1] + 26], [q[0] - 74 + sch, q[1] + 104]])}C${ecken([[q[0] - 34 + sch / 2, q[1] + 72], [b[0] - 10, b[1] + 24], [b[0] + 20, b[1] + 18]])}Z" fill="url(#p15s-r)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + m; }
    const ohrf = (x, y, d) => { const a = K(x, y), b = K(x + 44, y + 12), s = K(x + 14 + d, y - 84); return `<path d="M${ecken([a])}Q${ecken([[a[0] - 12, (a[1] + s[1]) / 2]])} ${ecken([s])}Q${ecken([[b[0] + 14, (b[1] + s[1]) / 2]])} ${ecken([b])}" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`; };
    const auge = K(238, -342), nuest = K(358, -214), maul = [K(382, -184), K(340, -186), K(308, -204)], schopf = [K(196, -430), K(250, -400), K(252, -366), K(216, -388)], b2 = K(300, -322);
    const schweif = `<path d="M-244,-56C-330,-60 -372,30 -340,150C-326,80 -300,50 -256,24Z" fill="url(#p15s-r)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
    setze(this.leib, `<g transform="translate(${X} ${r1(Y + stoss * 0.5)})">${schweif}${ohrf(150, -414, -4 - ohr)}<path d="${kurve(kontur)}" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>${m}${ohrf(120, -412, ohr)}<polygon points="${ecken(schopf)}" fill="url(#p15s-r)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` +
      (blinzelt ? strich(`M${ecken([[auge[0] - 13, auge[1]]])}h26`, 7) : `<circle cx="${r1(auge[0])}" cy="${r1(auge[1])}" r="11"/>`) + `<ellipse cx="${r1(nuest[0])}" cy="${r1(nuest[1])}" rx="9" ry="6"/><path d="M${ecken([maul[0]])}Q${ecken([maul[1]])} ${ecken([maul[2]])}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` +
      // Lesebrille auf der Nase
      `<circle cx="${r1(auge[0] + 4)}" cy="${r1(auge[1] + 2)}" r="34" fill="none" stroke="${INK}" stroke-width="6"/><path d="M${ecken([[auge[0] + 36, auge[1] - 8]])}L${ecken([[b2[0] + 6, b2[1] + 2]])}M${ecken([[auge[0] - 30, auge[1] - 4]])}L${ecken([K(150, -366)])}" stroke="${INK}" stroke-width="6"/>` +
      // Kragen und Schleife
      `<path d="M-44,-190Q70,-112 218,-132L206,-178Q90,-164 -14,-242Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M196,-164L134,-204V-124ZM196,-164L258,-204V-124Z" fill="${INK}" stroke="${WEISS}" stroke-width="5" paint-order="stroke" stroke-linejoin="round"/><rect x="183" y="-180" width="26" height="32" fill="${WEISS}" stroke="${INK}" stroke-width="6"/></g>`);
    schiebe(this.tresen, 0, stoss);
    // Vorderbein: Schulter, Knie, Huf mit Stempel
    const S = [X + 150, Y - 56], k = T3([968, 470], [952, 424], hub), h = T3([1086, 556], [1104, 428], hub);
    const D = Math.PI / 180, w = mische(0, -16, hub);
    setze(this.bein, schimmelbein(S, k, [h[0], h[1] - 26]) + `<g transform="translate(${r1(h[0])} ${r1(h[1] + stoss)}) rotate(${r1(w)})"><polygon points="-30,-34 30,-34 50,14 -50,14" fill="url(#p15s-r)" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><rect x="-56" y="14" width="112" height="16"/></g>` + (stoss && hub === 0 ? `<g transform="translate(1086 570)">${ausrufe(84, 136, 196, 226, 2, 8)}${ausrufe(84, 136, 314, 344, 2, 8)}</g>` : ""));
    // Papiere rücken von rechts nach, liegen gestempelt links auf dem Stapel
    const blattl = (x, y, stempel) => vieleck([[x - 86, y + 18], [x - 70, y - 22], [x + 86, y - 22], [x + 78, y + 18]], WEISS, 5) + strich(`M${x - 58},${y - 10}h60M${x - 62},${y + 2}h70`, 4) + (stempel ? `<g transform="translate(${x + 42} ${y - 2}) scale(0.42 0.26)"><path d="${this.huf}"/></g>` : "");
    let p = ""; const fertigl = Math.max(n - 1, 0);
    for (let i = 0; i < 4; i++) {
      const t = T[i], her = weg(f, i ? T[i - 1] + 10 : 4, 16), hin = weg(f, t + 10, 16);
      if (hin > 0 || her > 0) p += (hin < 1 || i < 3 ? blattl(mische(mische(1400, 1086, her), 540 + i * 10, i < 3 ? hin : 0), 584 - (i < 3 ? hin : 0) * i * 9 + stoss, f >= t) : blattl(1086, 584 + stoss, true));
    }
    setze(this.papier, f >= 164 ? [0, 1, 2].map(i => blattl(540 + i * 10, 584 - i * 9, true)).join("") : p);
    // Das letzte Blatt hebt sich und zeigt den Abdruck: ein Hufeisen
    const u = weg(f, 164, 22);
    setze(this.brief, u > 0 ? `<g transform="translate(${r1(mische(1086, 1270, u))} ${r1(mische(584, 250, u))}) rotate(${r1(5 * u)}) scale(${mische(0.55, 1, u).toFixed(3)} ${mische(0.15, 1, u).toFixed(3)})"><rect x="-128" y="-168" width="280" height="360"/>${rechteck(-140, -180, 280, 360, WEISS, 7)}${strich("M-100,-130h120M-100,-90h200M-100,-56h200M-100,-22h140", 8)}<g transform="translate(36 90) rotate(-10) scale(1.35)"><path d="${this.huf}" fill="${GRUEN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${[[-42, 10], [-36, -26], [36, -26], [42, 10]].map(q => `<circle cx="${q[0] * 0.98}" cy="${q[1]}" r="3.4"/>`).join("")}</g></g>` : "");
    // Die wartende Person zuckt bei jedem Schlag, freut sich am Ende
    const sch = T.some(t => f >= t && f < t + 9);
    const hoch = T.reduce((x, t) => x + spanne(f, t - 1, 3, t + 9, 10), 0), froh = weich((f - 176) / 12), nickt = { neig: -9 * hoch - 12 * weich((f - 160) / 12) * (1 - froh) + 7 * froh * Math.sin((f - 176) / 5) };
    setze(this.fig, mensch({ x: 1660, y: 896, g: 4, blick: 270, strich: 6, kopf: nickt, lehne: -4 * hoch, arme: HAENGT, augen: froh > 0.5 ? "froh" : hoch > 0.4 ? "gross" : "punkt", brauen: hoch > 0.4 || (f > 160 && froh < 0.5) ? "hoch" : "keine", mund: hoch > 0.4 ? "o" : f > 160 && froh < 0.5 ? "klein" : froh ? "froh" : "ruhig", seh: [0, f > 160 && froh < 0.5 ? -0.8 : 0.2], lid: MENSCH.lid(f, 2) }));
  }
};

/* ---- 92 Der Elefant im Raum: alles von vorn gesehen. Der Elefant steht mit den Füßen auf dem Boden zwischen Wand und Tisch,
   die Lampe liegt auf seinem Kopf. Zwei sitzen, eine stellt vor; erst als er trompetet, schauen alle hin. ---- */
const p15Elefant = {
  n: 240,
  baue(svg) {
    svg.innerHTML = grund("p15e-r");
    this.raum = neu(svg, ""); this.fest = neu(this.raum, ""); this.e = neu(this.raum, ""); this.lampe = neu(this.raum, ""); this.vorn = neu(svg, ""); this.b = neu(svg, "");
    const B = this.B = 884, W0 = 236, W1 = 1702, O = 96, fuss = B - 93; this.X = 726; this.TB = 762;
    // Wand mit Sockelleiste, Fenster mit Himmel, Tür; davor der Boden
    this.fest.innerHTML = rechteck(W0, O, W1 - W0, fuss - O, "url(#p15e-r)", 6) + NATUR.platte(150, 1788, B, { tiefe: 150, dicke: 24, strich: 6 }) + rechteck(W0 + 3, fuss - 26, W1 - W0 - 6, 26, WEISS, 5)
      + rechteck(268, 176, 124, 196, PAPIER, 6) + strich("M330,176v196M268,274h124", 5) + rechteck(256, 372, 148, 16, WEISS, 5);
    // Tafel: eine Linie, die steigt und fällt
    this.tafel = rechteck(1418, 268, 246, 330, WEISS, 6) + strich("M1450,316V552H1634", 5) + strich("M1462,520L1500,478L1536,496L1578,410L1622,430", 8) + rechteck(1404, 252, 274, 20, INK, 4) + strich("M1446,600L1418,872M1636,600L1664,872", 9);
  },
  /* Stuhl im Profil, s = 1: Lehne links */
  stuhl(x, s) { const y = this.B - 72, k = (dx, b) => s > 0 ? x + dx : x - dx - b; return `<path d="M${s > 0 ? x - 62 : x + 62},${y - 128}L${s > 0 ? x - 50 : x + 50},${y + 6}" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>` + rechteck(k(-54, 108), y, 108, 16, INK, 4) + strich(`M${x - 44},${y + 12}V${this.B + 6}M${x + 44},${y + 12}V${this.B + 6}`, 10); },
  zeige(f) {
    // Wer spricht: links, die Stehende, rechts, links; dann trompetet der Elefant
    const R = 142, folge = [[8, 38, 0], [42, 72, 2], [76, 104, 1], [108, 134, 0]], redet = folge.find(q => f >= q[0] && f < q[1]), G = 4.05, B = this.B, X = this.X;
    const beben = [R, R + 14].reduce((x, t) => x + (f < t ? 0 : Math.min((f - t) / 2, 1) * Math.exp(-Math.max(f - t - 6, 0) / 5)), 0), hust = [R, R + 14].some(t => f >= t && f < t + 8);
    const heb = weg(f, 128, 14) - weg(f, 204, 22), atem = 1 + .006 * Math.sin(f / 40 * PI2), ruck = 10 * beben * Math.sin((f - R) * 1.9);
    // Elefant: schaut den Redenden zu, verliert die Geduld, trompetet und freut sich über die Blicke
    const ziel = [[-.85, .75], [.7, .8], [.95, .35]]; let blick = [0, .4];
    for (const [ab, bis, i] of folge) { if (f >= ab) blick = blick.map((x, j) => mische(x, ziel[i][j], weg(f, ab + 3, 10))); if (f >= bis && ab > 100) blick = blick.map(x => x * (1 - weg(f, bis, 8))); }
    const miene = f < 88 ? tiermiene("offen") : f < R - 6 ? tiermiene("offen", "skeptisch", weg(f, 88, 12)) : f < R + 24 ? tiermiene("skeptisch", "zu", weg(f, R - 6, 5)) : f < 196 ? tiermiene("zu", "staunt", weg(f, R + 24, 8)) : tiermiene("staunt", "froh", weg(f, 196, 12));
    const ohr = 7 * Math.sin(f / 30 * PI2) + 24 * beben * Math.abs(Math.sin((f - R) * .95)), S = .99;
    this.e.setAttribute("transform", `translate(${r1(X + ruck)} ${B - 34}) scale(${(S / atem).toFixed(4)} ${(S * atem).toFixed(4)})`);
    this.e.innerHTML = elefant({ miene, blick, zu: f < 88 ? tierblinzeln(f, 61, 30) : 0, ohr, ruessel: heb, w: 6 });
    // Die Lampe liegt schief auf dem Kopf; beim Trompeten hüpft sie hoch und pendelt aus
    const hoch = 46 * Math.max(0, Math.sin(Math.min(Math.max(f - R - 1, 0), 15) / 15 * Math.PI)) + 26 * Math.max(0, Math.sin(Math.min(Math.max(f - R - 15, 0), 13) / 13 * Math.PI)), pendel = 9 * beben * Math.sin((f - R) * .8), lx = X + blick[0] * 6 + ruck, ly = B - 34 - 592 * S * atem - hoch;
    setze(this.lampe, strich(`M${X},-10Q${r1(X + (hoch ? 26 : 6))},${r1(ly * .5)} ${r1(lx + 4)},${r1(ly - 62)}`, 6) + `<g transform="translate(${r1(lx)} ${r1(ly)}) rotate(${r1(8 + pendel)})"><path d="M-92,12L-46,-52H46L92,12Z" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><rect x="-14" y="-70" width="28" height="18"/>${`<path d="M-70,-4H-30" stroke="${WEISS}" stroke-width="5"/>`}</g>`);
    const bx = r1(8 * beben * Math.sin((f - R) * 2.3)), by = r1(5 * beben * Math.sin((f - R) * 3.1 + 1)); this.raum.setAttribute("transform", `translate(${bx} ${by})`);
    // Die Personen
    const spricht = i => redet && redet[2] === i, reden = k => (f + k) % 12 < 6 ? "sprechen" : "klein", sitzt = (x, s, wer, o) => ({ x, y: B, g: G, strich: 6, wer, blick: s > 0 ? 90 : 270, sitz: [x, B - 72], beine: [{ fuss: [x + s * 17 * G, B] }, { fuss: [x + s * 14 * G, B - 4] }], lehne: 2, kopf: { neig: 0 }, ...o });
    const TB = this.TB, XA = X - 384, XC = X + 384, nah = s => s > 0 ? 0 : 1, arme = (s, n, w) => s > 0 ? [n, w] : [w, n], tippt = 3 * Math.max(0, Math.sin(f * .5));
    const lage = (x, s, i) => { const ruhig = sitzt(x, s, i ? "brille" : "dutt", { arme: arme(s, { zu: [x + s * 26 * G, TB - 8], hand: "offen", lage: "vorn" }, { zu: [x + s * 29 * G, TB - 8], hand: "offen" }), mund: "ruhig", seh: [.2, .1] });
      const rede = { lehne: 7, arme: arme(s, { zu: [x + s * (25 + 3 * Math.sin(f * .3)) * G, TB - (46 + 16 * Math.sin(f * .42))], hand: "offen", lage: "vorn" }, { zu: [x + s * 29 * G, TB - 8], hand: "offen" }), mund: reden(i), brauen: "hoch", kopf: { neig: 3 * Math.sin(f * .3) } };
      const schreck = { blick: s > 0 ? 62 : 298, lehne: -9, arme: arme(s, { zu: [x + s * 14 * G, B - 70 * G], hand: "offen", lage: "vorn" }, { winkel: [96, 60], hand: "offen" }), augen: "gross", brauen: "hoch", mund: "staunen", kopf: { neig: -9 }, seh: [.5, -.7] };
      const l = folge.filter(q => q[2] === i).flatMap(q => [[q[0], 8, rede], [q[1], 8, ruhig]]).concat([[R + 1 + 2 * i, 7, schreck], [R + 44 + 6 * i, 14, { lehne: -2, blick: s > 0 ? 62 : 298, arme: ruhig.arme, augen: "punkt", brauen: i ? "hoch" : "sorge", mund: i ? "o" : "schief", kopf: { neig: -7 }, seh: [.5, -.6] }]]);
      let a = ruhig; for (const [ab, n, h] of l) { if (f < ab) break; a = MENSCH.misch(a, { ...a, ...h }, haus((f - ab) / n)); } return { ...a, lid: MENSCH.lid(f, 4 + 5 * i) }; };
    const PX = 1328, P = (dx, h) => [PX + dx * G, B - h * G];
    const steht0 = { x: PX, y: B, g: G, strich: 6, wer: "scheitel", blick: 45, beine: MENSCH.stand(PX, B, 45, G), arme: [{ winkel: [10, 12] }, { winkel: [12, 12] }], mund: "ruhig", seh: [0, 0] };
    const stehend = folgt(f, steht0, [[40, 12, { blick: 45, arme: [{ winkel: [12, 20] }, { zu: [1462, 470], hand: "zeigen" }], mund: "sprechen", brauen: "hoch", kopf: { neig: 2 } }], [74, 12, { arme: steht0.arme, mund: "ruhig", kopf: { neig: 0 }, blick: 315, beine: MENSCH.stand(PX, B, 315, G) }],
      [R + 3, 9, { arme: [{ winkel: [92, 62], hand: "offen" }, { winkel: [104, 60], hand: "offen" }], lehne: -8, augen: "gross", brauen: "hoch", mund: "staunen", kopf: { neig: -8 }, seh: [-.3, -.6] }], [R + 50, 14, { arme: [{ winkel: [20, 30] }, { zu: P(4, 72), hand: "offen", lage: "vorn" }], lehne: 0, augen: "punkt", brauen: "hoch", mund: "klein", kopf: { neig: -6 }, seh: [-.3, -.5] }]]);
    if (spricht(2)) stehend.mund = reden(3);
    // Tisch: Platte, zwei Beine, Tasse und Blätter; beim Trompeten hebt es die Blätter hoch
    const flug = f < R + 2 ? 0 : (f - R - 2) / 26, blatt = (x, i) => { const u = Math.min(flug * (1 - .1 * i), 1), h = 190 * 4 * u * (1 - u) * (1 - .18 * i), w = u > 0 && u < 1 ? Math.sin(u * 9 + i * 2) * 34 : 0; return `<g transform="translate(${r1(x + 26 * u * (i - 1))} ${r1(TB - 5 - h)}) rotate(${r1(w)})">${h > 8 ? rechteck(-38, -9 - 22 * Math.min(h / 70, 1), 76, 12 + 44 * Math.min(h / 70, 1), WEISS, 4.5) : rechteck(-38, -5, 76, 8, WEISS, 4.5)}</g>`; };
    const tisch = strich(`M${X - 214},${TB + 14}L${X - 238},${B + 6}M${X + 214},${TB + 14}L${X + 238},${B + 6}`, 11) + rechteck(X - 276, TB, 552, 20, WEISS, 6), tasse = `<g transform="translate(${X + 176} ${r1(TB - 3 - 30 * Math.max(0, Math.sin(Math.min(Math.max(f - R, 0), 12) / 12 * Math.PI)))})">` + rechteck(-17, -36, 34, 36, INK, 4) + strich("M17,-28h14v18h-14", 5) + "</g>";
    setze(this.vorn, `<g transform="translate(${bx} ${by})">${this.tafel}</g>` + mensch(stehend) + this.stuhl(XA, 1) + this.stuhl(XC, -1) + tisch + [X - 96, X + 6, X + 92].map(blatt).join("") + tasse + mensch(lage(XA, 1, 0)) + mensch(lage(XC, -1, 1)));
    // Sprechblasen über den Redenden, nie vor dem Gesicht des Elefanten
    let bl = hust ? `<g transform="translate(${X + 176} ${B - 384})">${ausrufe(64, 128, -112, -28, 4, 11)}</g>` : "";
    if (redet) { const [px, py, s] = [[XA - 30, B - 372, -1], [XC + 26, B - 372, 1], [PX - 14, B - 420, -1]][redet[2]], v = haus(anteil(f, redet[0], 8)), t = anteil(f, redet[0] + 4, 20), a = 92, b = 56, cx = [-18, 60, -70][redet[2]], d = [0, 1, 2].map(i => { const l = [96, 116, 60][i], u = Math.min(Math.max(t * 3 - i, 0), 1); return u > 0 ? `M${cx - 58},${-104 + i * 25}h${r1(l * u)}` : ""; }).join(""); bl += `<g transform="translate(${r1(px)} ${r1(py)}) scale(${v.toFixed(3)})"><path d="M${cx - 26},${-30}L0,0L${cx + 22},${-28}A${a},${b} 0 1 0 ${cx - 26},${-30}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${d ? strich(d, 8) : ""}</g>`; }
    setze(this.b, bl);
  }
};
const entpackt = p => p.replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, q) => ` d="${pfad(q)}"`);

/* ---- 120 Auf die lange Bank geschoben ----------------------------------- */
const p15Bank = {
  n: 250,
  baue(svg) {
    this.s = 3.3; this.X = 480; this.Y = 392;
    svg.innerHTML = grund("p15b-r", `<g transform="translate(${this.X} ${this.Y})"><g></g><g></g><g></g></g>`);
    [this.bank, this.dinge, this.fig] = svg.lastElementChild.children;
    this.arten = ["akten", "karton", "ordner", "klemmbrett", "akten", "karton", "akten", "ordner", "karton"];
    this.T = [22, 50, 76, 100, 122, 142, 160, 176];
    this.bild = this.arten.map(n => { const e = neu(this.dinge, `<g>${kraeftig(stueck(n, "p15b-r"))}</g>`), b = e.firstChild.getBBox(); e.firstChild.setAttribute("transform", `translate(${r1(-b.x - b.width / 2)} ${r1(-b.y - b.height)})`); e.b = b.width * 0.92; e.h = b.height * 0.92; return e; });
  },
  zeige(f) {
    const s = this.s, H0 = 26, B = 1.5, SCH = 2.2, R0 = 0.55;
    // Ein Schub: Die Hände schieben an, das Ding gleitet aus
    const gleitet = t => { const u = klemme((f - t - 3) / 15, 0, 1); return 1 - (1 - u) ** 2.6; }, schub = this.T.reduce((x, t) => x + gleitet(t), 0);
    const L = 3.6 + schub * SCH; let g = "";
    const P = (...q) => ecken(q.map(x => ipw(...x, s))), n = Math.floor((L - 0.5) / 2.1);
    for (let i = 0; i <= n; i++) { const r = 0.35 + i * 2.1, neuh = i <= 1 ? 1 : Math.min((L - 0.5 - i * 2.1) * 1.2 + 0.1, 1), h = H0 * neuh; g += kasten(r, 0.12, H0 - h, 0.22, 0.22, h, s, "url(#p15b-r)", WEISS, WEISS, 4) + kasten(r, B - 0.34, H0 - h, 0.22, 0.22, h, s, "url(#p15b-r)", WEISS, WEISS, 4); }
    g += kasten(0, 0, H0, L, B, 5, s, WEISS, WEISS, WEISS, 5); let br = ""; for (const l of [0.5, 1.0]) br += `M${P([0, l, H0 + 5], [L, l, H0 + 5]).replace(" ", "L")}`; for (let r = 3.6; r < L; r += SCH) br += `M${P([r, 0, H0 + 5], [r, B, H0 + 5]).replace(" ", "L")}`;
    setze(this.bank, g + strich(br, 3));
    // Jeder neue Vorgang fällt von oben auf den Anfang der Bank; was schon liegt, rückt mit jedem Schub weiter
    const ort = i => { let r = i ? R0 : R0 + SCH; this.T.forEach((t, j) => { if (j >= i - 1) r += SCH * gleitet(t); }); return ipw(r, B / 2, H0 + 5, s); };
    this.bild.forEach((e, i) => {
      const t = i ? this.T[i - 1] : -99, fall = f < t ? 620 * (1 - ((f - t + 11) / 11) ** 2) : 0, da = f >= t - 11;
      zeig(e, da); if (!da) return;
      const q = ort(i), prall = f >= t && f < t + 6 ? 1 - 0.07 * Math.sin((f - t) / 6 * Math.PI) : 1;
      e.setAttribute("transform", `translate(${r1(q[0])} ${r1(q[1] + 14 - fall)}) rotate(${r1(fall ? fall * 0.03 * (i % 2 ? 1 : -1) : 0)}) scale(0.92 ${(0.92 * prall).toFixed(3)})`);
      this.dinge.append(e);
    });
    // Figur: Füße bleiben stehen, der Körper legt sich in den Schub, beide Hände am Ding
    const k = this.T.findIndex(t => f < t + 13), t = k < 0 ? 999 : this.T[k], o = ipw(-1.75, 0.75, 0, s), x = o[0] - 26, y = o[1] + 4;
    const nah = k < 0 ? 0 : weich((f - t + 1) / 4) * (1 - weich((f - t - 6) / 7)), bereit = f < 8 ? weich(f / 8) : 1 - weich((f - 188) / 10);
    const e = this.bild[Math.min((k < 0 ? 7 : k) + 1, 8)], q0 = ipw(R0, B / 2, H0 + 5, s), weit = k < 0 ? 0 : Math.min(gleitet(t) * SCH * 24 * s, 46), T = [q0[0] - e.b * 0.36 + weit, q0[1] + 14 - e.h * 0.55 + weit / 2];
    const frei = { x, y, g: 3.1, blick: 45, arme: [{ winkel: [38, 62], hand: "offen" }, { winkel: [38, 62], hand: "offen" }], lehne: 4, brauen: "tief", mund: "gerade" };
    const druck = { ...frei, lehne: 17 + weit * 0.16, kruemme: 6, huefte: [4 + weit * 0.07, 1.6], arme: [{ zu: [T[0] + 4, T[1] + 16], hand: "offen" }, { zu: [T[0] + 26, T[1] - 14], hand: "offen" }], mund: "gepresst" };
    const ruhig = { x, y, g: 3.1, blick: 45, arme: HAENGT, lehne: 0 };
    let p = MENSCH.misch(ruhig, MENSCH.misch(frei, druck, nah), bereit);
    // Am Ende sieht sie der langen Bank nach und zuckt mit den Schultern
    if (f >= 186) { const z = (f - 212) / 16, a = { winkel: [30, 92], hand: "offen" }; p = wechsel({ ...p, beine: undefined }, { ...ruhig, blick: 0, arme: [a, a], brauen: "hoch", mund: "schief", kopf: { neig: 7 } }, z); p.x = x; p.y = y; if (f < 214) { p.brauen = "hoch"; p.mund = "klein"; p.seh = [0.6, 0.6]; } }
    else p.seh = [0.3, 0.7];
    setze(this.fig, mensch({ ...p, lid: MENSCH.lid(f, 5) }));
  }
};
/* ---- 963 Die lange Bank ist leer -------------------------------------------
   Die Bank aus 120, so lang wie am Ende, ohne Vorgänge. Jemand sitzt darauf, lässt die Beine baumeln und isst ein Brot. */
const p15BankLeer = {
  n: 270,
  baue(svg) {
    this.s = 3.3; svg.innerHTML = grund("p15l-r", `<g transform="translate(480 392)"><g></g><g></g></g>`); const [bank, fig] = svg.lastElementChild.children, s = this.s, H0 = 26, B = 1.5, L = 21.2, P = (...q) => ecken(q.map(x => ipw(...x, s))); this.fig = fig;
    let g = ""; for (let r = .35; r < L - .3; r += 2.1) for (const l of [.12, B - .34]) g += kasten(r, l, 0, .22, .22, H0, s, "url(#p15l-r)", WEISS, WEISS, 4);
    g += kasten(0, 0, H0, L, B, 5, s, WEISS, WEISS, WEISS, 5); let br = ""; for (const l of [.5, 1]) br += `M${P([0, l, H0 + 5], [L, l, H0 + 5]).replace(" ", "L")}`; for (let r = 3.6; r < L; r += 2.2) br += `M${P([r, 0, H0 + 5], [r, B, H0 + 5]).replace(" ", "L")}`;
    // Brotpapier neben der Person
    const [x, y] = ipw(8.15, .75, H0 + 5, s); g += strich(br, 3) + `<path d="M${r1(x - 46)},${r1(y - 2)}l42,-24l56,18l-34,28Z" fill="${WEISS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + strich(`M${r1(x - 24)},${r1(y - 2)}l24,-12M${r1(x - 6)},${r1(y + 6)}l24,-14`, 2.5);
    bank.innerHTML = g;
  },
  zeige(f) {
    const s = this.s, G = 3.3, [sx, sy] = ipw(6.35, 1.28, 31, s), BISS = [34, 104, 174], n = BISS.filter(b => f >= b).length, seit = f - (BISS[n - 1] ?? -99);
    // Brot zum Mund, abbeißen, kauen; zwischendurch der Bank entlangsehen
    const zum = BISS.reduce((a, b) => Math.max(a, weich((f - b + 14) / 13) * (1 - weich((f - b - 5) / 13))), 0), kaut = seit > 8 && seit < 52, links = weich((f - 132) / 10) * (1 - weich((f - 156) / 8)), rechts = weich((f - 66) / 10) * (1 - weich((f - 88) / 8)), froh = f > 236;
    const wipp = i => Math.sin(f * PI2 / 54 + i * Math.PI) * (1 - weich((f - 246) / 14)), p = { wer: "scheitel", x: sx, y: sy + 26 * G, g: G, blick: 322, sitz: [sx, sy], lid: f > 254 ? 0 : MENSCH.lid(f, 5), lehne: 2, kopf: { neig: 5 * zum + (kaut ? 1.4 * Math.sin(seit * .7) : 0) },
      beine: [0, 1].map(i => ({ fuss: [sx - (i ? 9 : 21) * G + 2.6 * G * wipp(i), sy + (i ? 19 : 17) * G - .8 * G * Math.abs(wipp(i))], winkel: 6 * wipp(i) })), seh: [.75 * rechts - .75 * links, .1 * (rechts + links)], augen: froh ? "froh" : "punkt", brauen: "keine", mund: zum > .75 ? (seit >= 0 && seit < 5 ? "klein" : "o") : kaut ? (Math.floor(seit / 5) % 2 ? "schief" : "klein") : "laecheln" };
    const k = MENSCH.stelle({ ...p, arme: [{}, {}] }), M = [k.kopf[0] - 6 * G, k.kopf[1] + 7.5 * G], R = [sx - 13 * G, sy - 17 * G], H = [mische(R[0], M[0] - 1 * G, zum), mische(R[1], M[1] + 8 * G, zum)];
    p.arme = [{ zu: [H[0] - 9.5 * G, H[1] + 1.5 * G], hand: "greift", haelt: true, lage: "vorn" }, { zu: [H[0] + 9.5 * G, H[1] + 1.5 * G], hand: "greift", haelt: true, lage: "vorn" }];
    // Brot: zwei Scheiben, jeder Biss nimmt oben ein Stück
    const rinde = ["Q-32,-22 -16,-22H16Q32,-22 27,-9", "Q-32,-22 -16,-22H-8A12,12 0 0 0 14,-22H16Q32,-22 27,-9", "Q-31,-19 -24,-21A10,10 0 0 0 -8,-14A12,12 0 0 0 14,-20Q32,-22 27,-9", "V-6A10,10 0 0 0 -10,-6A11,11 0 0 0 9,-8A10,10 0 0 0 27,-7"][n], brot = `<g transform="translate(${r1(H[0])} ${r1(H[1] - 1.5 * G)}) rotate(${r1(-4 - 6 * zum)}) scale(1.42)"><path d="M-27,14V-9${rinde}V14Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-27,3H27" stroke="${INK}" stroke-width="6"/></g>`;
    // Krümel fallen nach jedem Biss
    let kr = ""; if (seit >= 2 && seit < 20) for (let i = 0; i < 4; i++) kr += `<rect x="${r1(M[0] - 14 + i * 9 + (i - 1.5) * seit * .5)}" y="${r1(M[1] + 14 + .55 * (seit - 2) ** 2 * (.8 + .1 * i))}" width="6" height="6"/>`;
    setze(this.fig, mensch({ ...p, ding: brot }) + kr);
  }
};

/* Gemeinsame Bühne: freie Platte r0…, wie die Szenen des Pakets (s = 3,5) */
const platte = (a, b, s, id) => kasten(0, 0, -12, a, b, 12, s, `url(#${id})`, PAPIER, WEISS, 3.8);
/* Boden-Kurve: Punkte in Grundmaßen werden zu Bildpunkten */
const boden = (p, s) => p.map(([r, l, z = 0]) => ipw(r, l, z, s));
/* Kurve gleichmäßig abgetastet */
function abgetastet(p, n = 10) { const q = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, d] = [p[Math.max(i - 1, 0)], p[i], p[i + 1], p[Math.min(i + 2, p.length - 1)]]; q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } q.push(p[p.length - 1]); return q; }
/* Stück einer abgetasteten Kurve nach Länge: Anteil u; gibt Pfad, Spitze und Richtung */
function stueckbis(q, u) {
  if (!q.l) { q.l = [0]; q.slice(1).forEach((p, i) => q.l.push(q.l[i] + Math.hypot(p[0] - q[i][0], p[1] - q[i][1]))); }
  const L = Math.min(Math.max(u, 0), 1) * q.l[q.l.length - 1]; let k = 0; while (k < q.length - 2 && q.l[k + 1] < L) k++;
  const t = (L - q.l[k]) / ((q.l[k + 1] - q.l[k]) || 1), s = [mische(q[k][0], q[k + 1][0], t), mische(q[k][1], q[k + 1][1], t)];
  return { d: "M" + ecken([...q.slice(0, k + 1), s]).replaceAll(" ", "L"), s, w: Math.atan2(q[k + 1][1] - q[k][1], q[k + 1][0] - q[k][0]) * 180 / Math.PI };
}

/* ---- 127 Der rote Faden -------------------------------------------------- */
const p15Faden = {
  n: 300,
  baue(svg) {
    const D = this.D = 1640; this.dy = [60, 195, 100];
    svg.innerHTML = grund("p15f-r", `<g>${[1, 2, 3].map(i => `<g transform="translate(${(i - 1) * D} ${this.dy[i - 1]})">${kraeftig(szene("p15-faden" + i, "p15f" + i)).replace(/<rect[^>]*fill="#FFFEE5"[^>]*\/>/, "")}</g>`).join("")}<g></g><g></g></g>`);
    this.w = svg.lastElementChild; this.w.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));
    this.w.querySelectorAll(":scope > g > *").forEach(g => { if (g.tagName === "rect") g.remove(); });
    [this.fig, this.linie] = [this.w.children[3], this.w.children[4]];
    this.w.insertBefore(this.linie, this.fig);
    const g = [1, 2, 3].map(i => { const [x, y] = versatz(weltIn(this.w.children[i - 1])); return [x + (i - 1) * D, y + this.dy[i - 1]]; }), s = this.s = MASS["p15-faden1"].s;
    const P = (i, r, l, z = 0) => { const p = ipw(r, l, z, s); return [p[0] + g[i][0], p[1] + g[i][1]]; };
    // Der Faden liegt auf dem Boden, schlingt eine Schleife, hängt zwischen den Platten
    this.q = abgetastet([[-60, 640], P(0, 0.4, 4.4), P(0, 2.2, 3.6), P(0, 3.6, 3.9), P(0, 4.6, 3.3), P(0, 4.1, 2.9), P(0, 3.7, 3.4), P(0, 4.8, 3.9), P(0, 6.6, 2.4), [P(0, 7, 1.5)[0] + 150, P(0, 7, 1.5)[1] + 120],
P(1, 0.9, 8.3), P(1, 2.6, 7.3), P(1, 4.2, 6.4), P(1, 5.2, 5.0), P(1, 5.9, 3.6), P(1, 7.4, 2.4), [P(1, 8, 1.2)[0] + 130, P(1, 8, 1.2)[1] + 70],
      P(2, 0.5, 4.4), P(2, 1.8, 3.6), P(2, 3.4, 3.5), P(2, 4.8, 3.2), P(2, 6.4, 3.0), P(2, 8.0, 2.0), P(2, 8.9, 1.2)], 9);
    this.P = P; this.falle = P(2, 4.8, 3.2);
  },
  zeige(f) {
    const u = 0.985 * (() => { const t = anteil(f, 6, 178); return t * t * (3 - 2 * t) * 0.55 + t * 0.45; })(), q = stueckbis(this.q, u), D = this.D, Z = 1.7;
    // Kamera folgt der Spitze und bleibt auf der letzten Platte stehen
    const sanft = (x, a, b) => x <= a ? a : x >= b ? b : x, ziel = [-80, 0, 0], halt = this.camx || (this.camx = [...Array(this.n)].map((_, i) => { const t = anteil(i, 6, 178), v = 0.985 * (t * t * (3 - 2 * t) * 0.55 + t * 0.45); return sanft(stueckbis(this.q, v).s[0] - 1080, 0, 2 * D); }));
    let c = 0; for (let j = -8; j <= 8; j++) c += halt[Math.min(Math.max(f + j, 0), this.n - 1)] / 17;
    schiebe(this.w, -c, 0);
    // Die Person kommt von rechts, bleibt hängen, fällt auf Hände und Knie, findet den Faden und hebt ihn auf
    const S = 210, F = this.falle, k = f - S, G = 2.9, y = F[1] + 14, zu = F[0] + 26, geh = MENSCH.gang(Math.min(f, S - 6), { von: F[0] + 560, bis: zu, y, ab: 104, g: G, takt: 9 });
    const steht = { x: zu, y, g: G, blick: 270, arme: HAENGT, lehne: 0, huefte: [0, 0] }, fs = [zu - 2 * G, y];
    const stolpert = { ...steht, x: zu - 16, lehne: 34, kruemme: 8, huefte: [-3, 2], arme: [{ winkel: [118, 10], hand: "offen" }, { winkel: [92, 14], hand: "offen" }], beine: [{ fuss: [fs[0] + 26, y], winkel: 34 }, { fuss: [fs[0] - 34, y - 12], winkel: -8 }] };
    const X4 = zu - 74, knien = a => ({ ...steht, x: X4, lehne: 66, kruemme: 10, huefte: [6, 11.6], arme: [{ zu: [X4 - 32 * G, y - 6], hand: "offen" }, { zu: [X4 - 29 * G, y + 2], hand: "offen" }], beine: [{ winkel: [8, 94], fusswinkel: 80 }, { winkel: [0, 88], fusswinkel: 80 }], kopf: { neig: a } });
    const m = this.q.reduce((x, c) => Math.abs(c[0] - X4 + 34 * G) < Math.abs(x[0] - X4 + 34 * G) ? c : x), greif = [m[0], m[1]], hebt = weich((k - 40) / 22), H4 = [mische(greif[0], X4 - 27 * G, hebt), mische(greif[1], y - 62 * G, hebt)], arm2 = { zu: H4, hand: "faust" };
    let p = { ...geh, g: G }, mimik = {};
    if (k >= -6) p = MENSCH.misch({ ...geh, x: zu, y, g: G }, stolpert, weich((k + 6) / 9));
    if (k >= 2) { const v = klemme((k - 2) / 8, 0, 1); p = MENSCH.misch(stolpert, knien(-16), v * v); }
    if (k >= 10) { const w = k < 26 ? Math.exp(-(k - 10) / 5) * 3 * Math.cos((k - 10) * 1.1) : 0; p = knien(-16 + 5 * w + (k > 20 && k < 32 ? 9 * Math.sin((k - 20) * 1.05) : 0)); p.huefte = [6, 11.6 + w * 0.5]; }
    if (k >= 32) { p = MENSCH.misch(knien(-6), { ...knien(4), arme: [arm2, p.arme[1]] }, weich((k - 32) / 8)); }
    if (k >= 40) p = MENSCH.misch({ ...knien(4), arme: [arm2, { zu: [X4 - 29 * G, y + 2], hand: "offen" }] }, { ...steht, x: X4, beine: [{ fuss: [X4 + 10, y] }, { fuss: [X4 - 10, y] }], arme: [arm2, { winkel: [4, 10] }], kopf: { neig: 4 } }, hebt);
    if (k >= 40) p.arme[0] = arm2;
    mimik = k < -4 ? { lid: MENSCH.lid(f, 1) } : k < 10 ? { augen: "gross", brauen: "hoch", mund: "staunen" } : k < 32 ? { augen: "kneifen", mund: "welle" } : k < 52 ? { augen: "punkt", brauen: "skeptisch", mund: "klein", seh: [0, 0.8] } : { augen: "gross", brauen: "hoch", mund: "froh", seh: [0, 0.4] };
    if (f >= 100) setze(this.fig, mensch({ ...p, ...mimik })); zeig(this.fig, f >= 100);
    // Faden: spannt sich am hängenden Fuß; in der Hand hebt er sich mit
    let d = q.d; const zupf = k >= -4 && k < 30 ? 30 * Math.sin(Math.min((k + 4) / 6, 1) * Math.PI / 2) * (k < 2 ? 1 : Math.cos((k - 2) * 0.9) * Math.exp(-(k - 2) / 7)) : 0;
    const zieh = (mx, dx, dy, w) => { d = d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, a, e) => { const o = Math.abs(a - mx); if (o >= w || a < F[0] - 900) return m; const u = 0.5 + 0.5 * Math.cos(Math.PI * o / w); return `${r1(+a + dx * u)},${r1(+e + dy * u)}`; }); };
    if (Math.abs(zupf) > 0.5) zieh(F[0], -0.7 * zupf, -0.6 * zupf, 170);
    if (k >= 40) { zieh(m[0], H4[0] - m[0], H4[1] - m[1], 330); }
    this.linie.innerHTML = [[17, INK], [9, GRUEN]].map(([b, c]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round"/>`).join("") + (k >= 10 && k < 20 ? `<g transform="translate(${r1(X4 - 32 * G)} ${r1(y)})">${ausrufe(40, 84, 150, 235, 4, 8)}</g>` : "");
  }
};

/* ---- 128 Licht am Ende des Tunnels --------------------------------------- */
const p15Tunnel = {
  n: 240,
  baue(svg) {
    svg.innerHTML = `<defs><pattern id="p15t-d" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10"/><circle cx="5" cy="5" r="1.9" fill="${PAPIER}"/></pattern><pattern id="p15t-m" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${PAPIER}"/><path d="M0,10L10,0M-2,2L2,-2M8,12L12,8" stroke="${INK}" stroke-width="4.4"/></pattern>${RASTER("p15t-r")}</defs><rect width="${W}" height="${H}" fill="url(#p15t-m)"/><g></g><g></g><g></g>`;
    [this.gang, this.licht, this.fig] = [...svg.children].slice(2);
  },
  zeige(f) {
    // Fahrt durch den Gang: d ist der Abstand zum Schirm am Ende
    const sanft = t => t * t * (3 - 2 * t), v = sanft(anteil(f, 0, 150)), d = mische(15, 1.75, v), cx = 960, cy = 440, F = 640, HB = 1.55, HO = 0.98, HU = 1.0;
    const P = (x, y, z) => [cx + F * x / z, cy + F * y / z], viereck = (z, x0 = -HB, x1 = HB, y0 = -HO, y1 = HU) => [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)];
    let g = ""; const nah = 0.42;
    // Wände in Feldern, abwechselnd dunkler und heller; sie ziehen mit der Fahrt vorbei
    const tiefe = 1.5, weit = 15 - d, erst = Math.floor(weit / tiefe);
    for (let i = erst + 12; i >= erst; i--) {
      const a = Math.max(i * tiefe - weit, nah), b = Math.min((i + 1) * tiefe - weit, d); if (b <= a) continue;
      const A = viereck(a), B = viereck(b), ton = i % 2 ? "url(#p15t-m)" : "url(#p15t-r)", ton2 = i % 2 ? "url(#p15t-r)" : WEISS;
      g += vieleck([A[0], A[1], B[1], B[0]], ton, 4) + vieleck([A[0], B[0], B[3], A[3]], ton, 4) + vieleck([A[1], B[1], B[2], A[2]], ton, 4) + vieleck([A[3], A[2], B[2], B[3]], ton2, 4);
    }
    // Lichtkegel auf dem Boden
    const k0 = P(-0.62, HU, d), k1 = P(0.62, HU, d), k2 = P(1.35, HU, Math.max(d * 0.42, nah)), k3 = P(-1.35, HU, Math.max(d * 0.42, nah));
    g += vieleck([k0, k1, k2, k3], PAPIER, 4);
    this.gang.innerHTML = g;
    // Das Licht: erst nur hell mit Strahlen, dann erkennbar ein Bildschirm mit Formular
    const q = viereck(d), m = F / d, sx = 0.98 * m, sy = 0.6 * m, y0 = cy - 0.1 * m, auf = anteil(f, 104, 26); let l = vieleck(q, d > 5 ? "url(#p15t-m)" : "url(#p15t-r)", 4);
    if (auf < 1) { let s = ""; for (let i = 0; i < 16; i++) { const a = i / 16 * PI2 + f * 0.01, r = Math.max(sx, 30) * 1.25, h = (i % 2 ? 1.5 : 1.9) * r * (1 - auf); if (h > r * 1.05) s += `M${ecken([[cx + r * Math.cos(a), y0 + r * 0.8 * Math.sin(a)]])}L${ecken([[cx + h * Math.cos(a), y0 + h * 0.8 * Math.sin(a)]])}`; } l += `<path d="${s}" stroke="${INK}" stroke-width="${r1(12)}"/><path d="${s}" stroke="${PAPIER}" stroke-width="6"/>`; }
    const R = (x, y, b, h, c, w) => rechteck(cx + x * m, y0 + y * m, b * m, h * m, c, w), sw = Math.min(0.02 * m + 2, 8);
    l += R(-0.07, 0.6, 0.14, 0.47, WEISS, sw) + vieleck([[-0.3, 1.05], [0.3, 1.05], [0.4, 1.13], [-0.4, 1.13]].map(([x, y]) => [cx + x * m, y0 + y * m]), WEISS, sw) + R(-0.4, 1.13, 0.8, 0.035, WEISS, sw) + R(-0.98, -0.6, 1.96, 1.2, WEISS, sw) + R(-0.92, -0.54, 1.84, 1.08, PAPIER, auf > 0 ? sw : 0.01);
    if (auf > 0) {
      const z = []; for (let i = 0; i < 3; i++) { const u = Math.min(Math.max(auf * 4 - i, 0), 1); if (u > 0) z.push(R(-0.78, -0.22 + i * 0.2, 0.42 * u, 0.045, INK, 0.01), R(-0.24, -0.25 + i * 0.2, 1.0 * u, 0.13, WEISS, sw * 0.7)); }
      l += R(-0.78, -0.44, 0.8 * Math.min(auf * 3, 1), 0.09, INK, 0.01) + z.join(""); if (auf >= 1) l += R(0.36, 0.36, 0.4, 0.13, GRUEN, sw * 0.7) + (Math.floor((f - 130) / 15) % 2 ? "" : `<rect x="${r1(cx - 0.21 * m)}" y="${r1(y0 - 0.23 * m)}" width="${r1(0.018 * m)}" height="${r1(0.09 * m)}"/>`);
    }
    this.licht.innerHTML = l;
    // Die Person geht auf das Licht zu, erkennt es und dreht sich um
    const G = 4.3, wo = weg(f, 118, 34), x = mische(960, 500, wo), y = 1000, aus = 1 - weich((f - 146) / 8), ph = f / 13, takt = Math.PI * ph;
    // von hinten: Der Boden zieht nach vorn, ein Fuß steht auf ihm, der andere hebt sich nach
    const fuss = i => { const u = ((ph + i) % 2 + 2) % 2, s = i ? -1 : 1, hoch = u < 1 ? 5.5 * Math.sin(Math.PI * u) : 0, v = u < 1 ? mische(3.4, -3.4, weich(u)) : mische(-3.4, 3.4, u - 1); return { fuss: [x + s * 8.5 * G, y + (v - hoch) * G * aus] }; };
    const schwung = i => ({ winkel: [19 + 7 * aus * Math.sin(takt + i * Math.PI), -8 + 10 * aus * Math.max(Math.sin(takt + i * Math.PI), 0)] });
    let p = { x, y, g: G, strich: 6, blick: 180, arme: [schwung(0), schwung(1)], huefte: [0, -0.8 * aus * Math.abs(Math.sin(takt))], beine: [fuss(0), fuss(1)] };
    if (f >= 154) {
      const steht = { x, y, g: G, strich: 6, blick: 180, arme: [schwung(0), schwung(1)], huefte: [0, 0], beine: [fuss(0), fuss(1)] }, vorn = { x, y, g: G, strich: 6, blick: 360, arme: [{ winkel: [18, -12] }, { winkel: [18, -12] }], huefte: [0, 0], augen: "punkt", mund: "gerade" };
      const matt = { ...vorn, huefte: [0, 1.4], kopf: { neig: 6, dy: 2.4 }, arme: [{ winkel: [12, -12] }, { winkel: [12, -12] }], augen: "halb", brauen: "sorge", mund: "runter" };
      p = f < 182 ? wechsel(steht, vorn, (f - 158) / 24) : MENSCH.misch(vorn, matt, weich((f - 184) / 18));
      if (f >= 220) p.lid = klemme(Math.sin((f - 220) / 8 * Math.PI), 0, 1) * (f < 228 ? 1 : 0);
    }
    setze(this.fig, mensch(p));
  }
};

/* ---- 134 Die Pflanze als Zeugin ------------------------------------------ */
const p15Zeugin = {
  n: 280,
  baue(svg) {
    svg.innerHTML = grund("p15p-r", `${NATUR.platte(150, 1770, 884, { tiefe: 90, dicke: 22, strich: 6 })}<g></g><g></g><g></g><g></g>`);
    [this.a, this.b, this.pfl, this.bl] = [...svg.children].slice(4);
    // Blatt: [Richtung in Grad (0 = oben), Länge, Biegung, Breite]; je Reaktion ein Satz
    this.S = {
      ruhe: [[-74, 270, -46, 74], [70, 280, 48, 74], [-44, 330, -34, 78], [42, 320, 34, 78], [-14, 370, -16, 80], [16, 360, 18, 78], [2, 250, 6, 64]],
      lauscht: [[-88, 300, 62, 74], [66, 280, 46, 74], [-62, 350, 70, 80], [30, 320, 26, 78], [-34, 380, 40, 80], [4, 360, -6, 78], [-10, 250, -10, 64]],
      schreck: [[-40, 310, 10, 56], [40, 310, -10, 56], [-24, 370, 6, 58], [24, 370, -6, 58], [-9, 420, 2, 58], [9, 420, -2, 58], [0, 300, 0, 50]],
      zuckt: [[-66, 290, 92, 74], [66, 290, -92, 74], [-30, 280, -70, 78], [30, 280, 70, 78], [-10, 300, -40, 80], [10, 300, 40, 78], [0, 210, 0, 64]],
      welkt: [[-84, 270, -84, 66], [84, 270, 84, 66], [-62, 320, -104, 68], [62, 320, 104, 68], [-30, 330, -118, 70], [32, 330, 118, 70], [8, 220, 96, 58]],
      jubelt: [[-70, 290, 64, 76], [70, 290, -64, 76], [-46, 350, 40, 80], [46, 350, -40, 80], [-22, 400, 18, 82], [22, 400, -18, 80], [0, 330, 0, 60]],
    };
    this.folge = [[0, "ruhe"], [16, "lauscht"], [74, "schreck"], [112, "ruhe"], [128, "zuckt"], [176, "welkt"], [226, "jubelt"], [268, "ruhe"]];
  },
  zeige(f) {
    // Haltung der Blätter: von Reaktion zu Reaktion, mit etwas Nachschwingen
    let v = this.S.ruhe; this.folge.forEach(([ab, n], i) => { if (!i || f < ab) return; const schnell = n === "schreck" ? 6 : n === "welkt" ? 30 : 14, u = weg(f, ab, schnell); v = v.map((q, j) => T3(q, this.S[n][j], u)); if (n !== "welkt") { const w = wippe(f, ab + schnell * 0.6, 22, n === "schreck" ? 7 : 4); v = v.map((q, j) => [q[0] + w * (j % 2 ? 1 : -1), q[1], q[2] - w, q[3]]); } });
    const wach = f >= 82 && f < 106 ? 2.4 * Math.sin(f * 2.1) : 0, X = 960, Y = 646; let g = "";
    const blattl = ([w, l, k, b], j) => {
      const a = (w + 1.6 * Math.sin(f / 70 * PI2 + j) + wach) * Math.PI / 180, e = a + k * Math.PI / 180, n = 14, p = [[X + (j - 3) * 7 * (j < 6 ? 1 : 0), Y]];
      for (let i = 1; i <= n; i++) { const t = mische(a, e, (i / n) ** 1.3); p.push([p[i - 1][0] + Math.sin(t) * l / n, p[i - 1][1] - Math.cos(t) * l / n]); }
      const br = i => b / 2 * Math.pow(Math.sin(Math.PI * Math.min(Math.max((i / n - 0.24) / 0.76, 0), 1) ** 0.8), 0.8), seite = q => p.map((o, i) => { const c = p[Math.max(i - 1, 0)], d = p[Math.min(i + 1, n)], L = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1; return [o[0] - q * (d[1] - c[1]) / L * br(i), o[1] + q * (d[0] - c[0]) / L * br(i)]; });
      const li = seite(1), re = seite(-1), blk = [...li.slice(3), ...re.slice(3, -1).reverse()];
      return strich("M" + ecken(p.slice(0, 5)).replaceAll(" ", "L"), 11, ' stroke-linecap="round"') + `<path d="${kurve(blk, true)}" fill="${j % 2 ? "url(#p15p-r)" : WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich("M" + ecken(p.slice(3, n)).replaceAll(" ", "L"), 4.5);
    };
    for (const j of [0, 1, 2, 3, 4, 5, 6]) g += blattl(v[j], j);
    // Topf
    g += vieleck([[X - 128, 660], [X + 128, 660], [X + 96, 880], [X - 96, 880]], WEISS, 7) + vieleck([[X + 40, 660], [X + 128, 660], [X + 96, 880], [X + 34, 880]], "url(#p15p-r)", 5) + rechteck(X - 146, 622, 292, 52, WEISS, 7);
    this.pfl.innerHTML = g;
    // Gespräch: Zeilen, Ausruf, Eigenlob, Widerspruch, Einigung
    const reden = [[14, 66, 0, "zeilen"], [70, 108, 1, "!"], [116, 164, 0, "viel"], [170, 214, 1, "x"], [220, 262, 0, "ja"]], r = reden.find(q => f >= q[0] && f < q[1]), wer = r ? r[2] : -1, t = r ? f - r[0] : 0;
    const ao = [370, 888], bo = [1550, 888];
    // Beide sprechen mit Händen und Kopf; wer zuhört, schaut hin und blinzelt
    const rede = (n, art, seite) => { const q = reden.reduce((x, r) => r[2] === n && r[3] === art ? Math.max(x, spanne(f, r[0] - 3, 8, r[1] - 5, 9)) : x, 0); return q; }, s1 = Math.sin(f * 0.21), s2 = Math.sin(f * 0.21 + 1.3);
    const person = (n, o, blick) => {
      const da = { x: o[0], y: o[1], g: 4, blick, strich: 6, wer: n ? "scheitel" : "brille", arme: [{ winkel: [6, 12] }, { winkel: [6, 12] }], lehne: 0, seh: [0.2, 0], mund: "ruhig" }, gest = (a, b) => ({ winkel: [a, b], hand: "offen" });
      const L = { zeilen: { arme: [gest(34 + 8 * s1, 66 + 10 * s2), gest(24 + 7 * s2, 60 + 12 * s1)], kopf: { neig: 4 * s2 }, lehne: 3, mund: "sprechen" }, viel: { arme: [{ winkel: [-30, 96], hand: "faust" }, gest(44 + 14 * s1, 72 + 14 * s2)], kopf: { neig: -7 + 2 * s1 }, lehne: -5, augen: "zu", mund: "sprechen" }, ja: { arme: [gest(52, 52 + 6 * s1), gest(44, 60 + 6 * s1)], kopf: { neig: 6 * s1 }, mund: "froh", augen: "froh" }, "!": { arme: [gest(20, 40), gest(60, 78)], lehne: 6, brauen: "hoch", mund: "staunen", augen: "gross" }, x: { arme: [gest(12, 20), gest(78, 26)], lehne: -4, brauen: "aerger", mund: "gerade" } };
      let p = da; for (const a in L) { const u = rede(n, a); if (u > 0) { if (n) L[a].arme.reverse(); p = MENSCH.misch(da, { ...da, ...L[a] }, u); if (p.mund === "sprechen" && Math.floor(f / 5) % 2) p.mund = "klein"; } }
      return mensch({ ...p, x: o[0], y: o[1], lid: MENSCH.lid(f, n + 7) });
    };
    setze(this.a, person(0, ao, 45)); setze(this.b, person(1, bo, 315));
    let bl = ""; if (r) {
      const u = haus(anteil(f, r[0], 8)) - haus(anteil(f, r[1] - 6, 6)), q = wer ? -1 : 1, o = wer ? bo : ao, gr = r[3] === "viel" ? 200 : r[3] === "zeilen" ? 160 : 100, hh = r[3] === "viel" ? 120 : 88, mx = q * (r[3] === "viel" ? 70 : 60), my = -hh - 36; let i = "";
      const zl = (n, l) => { let d = ""; for (let k = 0; k < n; k++) { const w = Math.min(Math.max(t / 7 - k, 0), 1) * l * (k === n - 1 ? 0.55 : 1); if (w > 1) d += `M${mx - l / 2},${my - (n - 1) * 16 + k * 32}h${r1(w)}`; } return d ? strich(d, 10) : ""; };
      if (r[3] === "zeilen") i = zl(3, 190); if (r[3] === "viel") i = zl(5, 250);
      if (r[3] === "!") i = `<path d="M${mx - 13},${my - 52}h26l-6,66h-14ZM${mx - 11},${my + 28}h22v22h-22Z"/>`; if (r[3] === "x") i = kreuz(mx, my, 62, 17); if (r[3] === "ja") i = rechteck(mx - 46, my - 46, 92, 92, GRUEN, 6) + haken(mx, my + 5, 60, 14);
      bl = `<g transform="translate(${o[0] + q * 60} ${o[1] - 390}) scale(${Math.max(u, 0.01).toFixed(3)})">${blase(mx, my, gr, hh, 6)}${i}</g>`;
    }
    setze(this.bl, bl);
  }
};
/* ---- Filmstreifen: vier Folgen eines laufenden Witzes ---------------------
   Jede Folge ist ein Bild von 1920; dazwischen ein weißer Steg mit Perforation. Oben links zählen vier Felder mit. */
const STEG = 132, FOLGE = W + STEG;
let einzeln = -1;                                                // beim Bauen einer einzelnen Folge: ihre Nummer
function streifen(svg, id, bilder4, tiefer = 0) {
  const loch = (x, y) => `<rect x="${x}" y="${y}" width="44" height="60" fill="${PAPIER}" stroke="${INK}" stroke-width="5"/>`;
  svg.innerHTML = grund(id, `<g>${bilder4.map((b, i) => `<g transform="translate(${i * FOLGE} ${tiefer})">${b}</g>`).join("")}${[0, 1, 2].map(i => `<g transform="translate(${i * FOLGE + W} 0)"><rect y="-10" width="${STEG}" height="1100" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => loch(44, 30 + k * 120)).join("")}</g>`).join("")}</g><g></g>`);
  const band = svg.children[2], zahl = svg.children[3], folgen = [...band.children].slice(0, 4);
  folgen.forEach(g => g.querySelectorAll("g[clip-path]").forEach(x => x.removeAttribute("clip-path")));
  if (einzeln >= 0) [...band.children].forEach((g, i) => { if (i !== einzeln) g.remove(); });
  return { band, zahl, folgen, nur: einzeln };
}
/* Beginn jeder Folge; der Streifen rückt 16 Bilder vorher weiter. Gibt [Folge, Bild in der Folge] */
function rueckt(s, f, beginn, gruen = false) {
  if (s.nur >= 0) { schiebe(s.band, -s.nur * FOLGE, 0); return [s.nur, f]; }
  let x = 0, k = 0; beginn.forEach((b, i) => { if (i) x += weg(f, b - 16, 18); if (f >= b) k = i; });
  schiebe(s.band, -x * FOLGE, 0); const da = Math.round(x);
  s.folgen.forEach((g, i) => zeig(g, Math.abs(i - x) < 1.1));
  setze(s.zahl, [0, 1, 2, 3].map(i => rechteck(70 + i * 58, 66, 40, 40, i <= da ? INK : WEISS, 6)).join(""));
  return [k, f - beginn[k]];
}
/* Für den Film: je Folge ein eigener Effekt ohne Streifen, Steg und Zählfelder (p15Kabel1 bis p15Kabel4), Bild 0 = Beginn der Folge */
const einzelfolgen = (name, e, laengen) => Object.fromEntries(laengen.map((n, i) => [name + (i + 1), Object.assign(Object.create(e), { n, baue(svg, v, o) { einzeln = i; try { e.baue.call(this, svg, v, o); } finally { einzeln = -1; } } })]));
const orte4 = n => [1, 2, 3, 4].map(i => kraeftig(szene(`p15-${n}${i}`, `p15${n}${i}`)));
const lampe = (x, y, an) => `<g transform="translate(${r1(x)} ${r1(y)})"><rect x="-17" y="-34" width="34" height="34" fill="${an}" stroke="${INK}" stroke-width="5"/></g>`;

/* ---- 129 Der ewige Handwerker -------------------------------------------
   Vier Folgen am selben Server. Der Stecker liegt von der ersten an gezogen am Boden; erst in der vierten steckt ihn
   die Kollegin ein. Der Schlüssel liegt immer in der nahen Hand: Mutter, Schlüssel, Faust, von hinten nach vorn. */
const werkstatt = (id, n, spiel, extra = {}) => ({
  n, ...extra,
  baue(svg) { svg.innerHTML = grund(id) + "<g></g>"; this.g = svg.lastElementChild; },
  zeige(f) { setze(this.g, `<g transform="translate(0 -46)">${NATUR.platte(60, 1860, 884, { tiefe: 90, dicke: 22, strich: 6 })}${spiel(f, id)}</g>`); }
});
const WERK = { x: 560, b: 300, y: 878, h: 470, g: 3.9, boden: 892 };
const feder = (p, w, lang, mass = 1) => { const a = w * Math.PI / 180, z = (l, q) => [p[0] + Math.sin(a) * l + Math.cos(a) * q, p[1] - Math.cos(a) * l + Math.sin(a) * q], d = [...Array(85)].map((_, i) => z(lang * i / 84, 23 * mass * Math.sin(i / 84 * PI2 * 7))), k = kurve(d.filter((_, i) => i % 2 === 0)), e = z(lang + 13, 0); return strich(k, 15, ' stroke-linecap="round" stroke-linejoin="round"') + `<path d="${k}" fill="none" stroke="${WEISS}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="-24" y="-13" width="48" height="24" transform="translate(${r1(e[0])} ${r1(e[1])}) rotate(${r1(w)})" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; };
/* Der Server: schwarzer Schrank mit weißen Linien. klappe 0 bis 1 öffnet das weiße Feld unten, flick zeigt Pflaster und Klebeband */
function schrank(id, { an = INK, klappe = 0, flick = 0, leucht = 0, w = 0, mutter = true, innen = "", rad = 0 } = {}) {
  const { x, b, y, h } = WERK, o = y - h; let g = "";
  g += `<path d="M${x + b},${o}l44,-26V${y - 26}L${x + b},${y}Z" fill="url(#${id})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${x},${o}l44,-26H${x + b + 44}L${x + b},${o}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  g += `<rect x="${x + 128}" y="${o - 54}" width="44" height="42" fill="${an}" stroke="${INK}" stroke-width="5"/>`;
  g += `<rect x="${x}" y="${o}" width="${b}" height="${h}" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
  for (let i = 0; i < 3; i++) { const q = o + 24 + i * 52; g += `<rect x="${x + 22}" y="${q}" width="${b - 44}" height="38" fill="none" stroke="${WEISS}" stroke-width="4"/><path d="M${x + 40},${q + 19}h104" stroke="${WEISS}" stroke-width="4" stroke-dasharray="14 9"/>` + [0, 1, 2].map(k => `<rect x="${x + 178 + k * 30}" y="${q + 12}" width="14" height="14" fill="${leucht && (k + i) % 3 < leucht ? leucht === 3 ? GRUEN : WEISS : INK}" stroke="${WEISS}" stroke-width="3.5"/>`).join(""); }
  const kx = x + 24, ky = o + 196, kb = b - 48, kh = 236;                  // das Feld unten, Scharnier an der Unterkante
  if (klappe <= 0) g += `<rect x="${kx}" y="${ky}" width="${kb}" height="${kh}" fill="${WEISS}" stroke="${WEISS}" stroke-width="5"/><path d="M${kx + 26},${ky + 150}h${kb - 52}m0,22h${52 - kb}m0,22h${kb - 52}" stroke="${INK}" stroke-width="4" fill="none"/>`;
  else g += `<rect x="${kx}" y="${ky}" width="${kb}" height="${kh}" fill="${INK}" stroke="${WEISS}" stroke-width="5"/>` + innen;
  if (mutter) { const [mx, my] = MUTTER; g += `<path d="M${[...Array(6)].map((_, i) => `${r1(mx + 24 * Math.cos((i * 60 + rad) * Math.PI / 180))},${r1(my + 24 * Math.sin((i * 60 + rad) * Math.PI / 180))}`).join("L")}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; }
  if (klappe > 0) { const s = Math.cos(klappe * 93 * Math.PI / 180), t = Math.sin(klappe * 93 * Math.PI / 180), u = ky + kh, v = 62 * t; g += `<path d="M${kx},${u}L${r1(kx - v * .5)},${r1(u - kh * s + v)}H${r1(kx + kb + v * .5)}L${kx + kb},${u}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; }
  if (flick > 0) g += pflaster(x + 74, o + 232, -28) + pflaster(x + 214, o + 330, 38) + (flick > 1 ? pflaster(x + 96, o + 372, 12) + `<path d="M${x - 8},${o + 118}l${b + 16},46v34l${-b - 16},-46Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` : "");
  return w ? `<g transform="rotate(${r1(w)} ${x} ${y})">${g}</g>` : g;
}
const pflaster = (x, y, w) => `<g transform="translate(${x} ${y}) rotate(${w})"><rect x="-50" y="-17" width="100" height="34" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><path d="M-17,-17V17M17,-17V17" stroke="${INK}" stroke-width="4"/><path d="M-6,-5h1M6,-5h1M-6,6h1M6,6h1" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>`;
const MUTTERFORM = `<path d="M27,0L13.5,23.4L-13.5,23.4L-27,0L-13.5,-23.4L13.5,-23.4Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle r="10"/>`;
const MUTTER = [WERK.x + WERK.b - 60, 640];
/* Schraubenschlüssel mit dem Maul auf p, Stiel in Richtung w (Grad), Länge bis zur Faust 98 */
const schluessel = (p, w) => `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(w)})"><path d="M34,-12H126a12,12 0 0 1 0,24H34L16,36L-18,32L-2,15V-15L-18,-32L16,-36Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`;
/* Stecker mit Kabel vom Server; liegt am Boden oder steckt. p: Mitte des Steckers, w: Richtung der Stifte */
const stecker = (p, w, durch, kippt = 0) => { const a = w * Math.PI / 180, e = [p[0] - 34 * Math.cos(a), p[1] - 34 * Math.sin(a)], q = kippt * Math.PI / 180, dx = WERK.b + 40, dy = 846 - WERK.y, A = [WERK.x + dx * Math.cos(q) - dy * Math.sin(q), WERK.y + dx * Math.sin(q) + dy * Math.cos(q)], u = Math.min(-kippt / 90, 1), k = kurve([A, ...(u > .2 ? [[A[0] + 34, mische(A[1], 900, .45)], [A[0] + 90, 902]] : []), [WERK.x + WERK.b + 90, 902], ...durch, [e[0] - 40 * Math.cos(a), e[1] - 40 * Math.sin(a)], e]); return strich(k, 13, ' stroke-linecap="round"') + `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(w)})">${strich("M30,-10h30M30,10h30", 8)}<path d="M-34,-12L-14,-24H34V24H-14L-34,12Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M12,-22V22" stroke="${INK}" stroke-width="4"/></g>`; };
const STECKER = [1510, 880], DURCH = [[1050, 912], [1200, 896], [1350, 914]];
/* Steckdose an einem Pfosten rechts */
const dose = `<path d="M1700,884V600h96V884Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M1796,600l26,-16V868l-26,16Z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M1700,600l26,-16h96l-26,16Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><rect x="1682" y="668" width="22" height="84" fill="${INK}" stroke="${INK}" stroke-width="5"/>`;
/* Handwerker (Helm) und Kollegin (Dutt), je mit Haltungen in Folge: [ab, Bilder, Haltung] */
const folgt = (f, a, l) => { for (const [ab, n, h] of l) { if (f < ab) break; const vor = a; a = MENSCH.wechsel(vor, { ...a, ...h }, (f - ab) / n); } return a; };
const HW = 1002, KO = 1360;
const wer = (x, blick, o) => ({ x, y: WERK.boden, g: WERK.g, blick, strich: 6, beine: MENSCH.stand(x, WERK.boden, blick, WERK.g), ...o });
const steh = (x, blick) => ({ blick, beine: MENSCH.stand(x, WERK.boden, blick, WERK.g) });
const winkel4 = (a, b, c, d, h = "locker") => [{ winkel: [a, b], hand: h }, { winkel: [c, d], hand: h }];
const schraubt = (u, x = HW) => { const v = (u / 22) % 1, w = v < .56 ? mische(-24, 28, weich(v / .56)) : mische(28, -24, weich((v - .56) / .44)), a = w * Math.PI / 180, griff = [MUTTER[0] + 98 * Math.cos(a), MUTTER[1] + 98 * Math.sin(a)]; return { w, griff, fest: v < .56 }; };
/* Haltung beim Schrauben: Der ganze Körper zieht mit */
const zieht = (s, x = HW) => wer(x, 270, { wer: "helm", lehne: 9 + s.w * .16, huefte: [0, .8 + s.w * .02], arme: [{ winkel: [20, 34], hand: "faust" }, { zu: s.griff, hand: "faust", lage: "vorn" }], kopf: { neig: 5 + s.w * .1 }, seh: [0, .3], mund: "gerade", brauen: s.fest ? "aerger" : undefined });
const blinkt = f => Math.floor(f / 18) % 2 ? INK : WEISS;

const p15Handwerker1 = werkstatt("p15h1", 138, (f, id) => {
  // schraubt, die Kollegin wartet; die Mutter springt ab, die Klappe fällt auf, Federn schießen heraus
  const AB = 57, s = schraubt(Math.min(f, AB - 1)), los = f >= AB, kl = klemme((f - AB - 6) / 9, 0, 1), auf = kl < 1 ? kl * kl : 1 - .1 * Math.abs(Math.sin((f - AB - 15) * .55)) * Math.exp(-(f - AB - 15) / 5);
  const d = f - AB - 11, fd = (j, l) => d < j ? 0 : l * (1 - Math.exp(-(d - j) / 2.6) * Math.cos((d - j) * .8)), o = WERK.y - WERK.h + 196;
  const federn = d < 0 ? "" : [[WERK.x + 84, 22, 300, -40, 0], [WERK.x + 150, 24, 270, -12, 2], [WERK.x + 214, 26, 190, 12, 4]].map(([x, , l, w, j]) => { const L = fd(j, l); return L < 8 ? "" : feder([x, o + 210], w + 6 * Math.sin((d - j) * .5) * Math.exp(-(d - j) / 16), L, 1.15); }).join("");
  let m = ""; if (los) { // Mutter: hoher Bogen über beide Köpfe, trifft die Kollegin, bleibt liegen
    const t = f - AB, A = MUTTER, B = [KO - 8, 508], C = [KO - 140, 872], p = t < 22 ? [mische(A[0], B[0], t / 22), mische(A[1], B[1], t / 22) - 4 * 330 * (t / 22) * (1 - t / 22)] : t < 38 ? [mische(B[0], C[0], (t - 22) / 16), B[1] - 90 * ((t - 22) / 16) + (C[1] - B[1] + 90) * ((t - 22) / 16) ** 2] : [C[0] - 26 * weich((t - 38) / 14), C[1] - (t < 46 ? 34 * Math.sin((t - 38) / 8 * Math.PI) : 0)];
    m = `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${t < 52 ? t * 23 : 52 * 23})">${MUTTERFORM}</g>`;
    if (t >= 22 && t < 30) m += `<g transform="translate(${B[0]} ${B[1]})">${ausrufe(34, 34 + 40 * weg(t, 22, 7), -160, -20, 5, 9)}</g>`; }
  const bei = zieht(s), h = folgt(f, bei, [
    [AB, 7, { lehne: 16, arme: [{ winkel: [34, 20], hand: "offen" }, { zu: [MUTTER[0] + 118, MUTTER[1] + 60], hand: "faust", lage: "vorn" }], augen: "gross", brauen: "hoch", mund: "o", kopf: { neig: -8 }, seh: [0, -.6] }],
    [AB + 14, 9, { ...steh(HW + 6, 315), lehne: -10, huefte: [2, 0], arme: [{ winkel: [96, 66], hand: "offen" }, { winkel: [34, 44], hand: "faust", lage: "vorn" }], augen: "gross", brauen: "hoch", mund: "staunen", kopf: { neig: -6 }, seh: [-.4, .1] }],
    [AB + 48, 16, { ...steh(HW + 6, 360), lehne: 0, huefte: [0, 0], arme: [{ winkel: [46, 58], hand: "offen" }, { winkel: [40, 50], hand: "faust", lage: "vorn" }], augen: undefined, brauen: "sorge", mund: "schief", kopf: { neig: 7 }, seh: [0, 0] }]]);
  const uhr = 3 * Math.sin(f * .42), tapp = f < AB ? Math.max(Math.sin(f * .42), 0) : 0, K = wer(KO, 270, { wer: "dutt", arme: [{ winkel: [10, 10] }, { zu: [KO - 17 * 3.9, 892 - 62 * 3.9], lage: "vorn", hand: "faust" }], kopf: { neig: 14 }, seh: [0, .6], brauen: "skeptisch", mund: "gerade", lid: MENSCH.lid(f, 5) });
  K.beine = K.beine.map((b, i) => i ? b : { ...b, winkel: -16 * tapp });
  const k = folgt(f, K, [
    [AB + 3, 10, { beine: MENSCH.stand(KO, 892, 270, 3.9), arme: winkel4(10, 14, 12, 16), kopf: { neig: -20 }, seh: [0, -.9], augen: "gross", brauen: "hoch", mund: "o" }],
    [AB + 22, 4, { kopf: { neig: 16, dy: 2 }, lehne: 7, augen: "zu", mund: "welle", arme: winkel4(26, 30, 30, 34, "offen") }],
    [AB + 34, 12, { kopf: { neig: 4, dy: 0 }, lehne: 0, arme: [{ winkel: [12, 14] }, { zu: [KO - 6 * 3.9, 892 - 101 * 3.9], lage: "vorn", hand: "offen" }], augen: "halb", brauen: "aerger", mund: "runter", seh: [0, 0] }]]);
  const reibt = f > AB + 46 ? 4 * Math.sin(f * .5) : 0; if (reibt) k.arme = [k.arme[0], { ...k.arme[1], zu: [KO - 24 + reibt, 892 - 101 * 3.9] }];
  const halt = MENSCH.stelle({ ...h, ding: "@@" }).haende[1], w = los ? mische(mische(s.w, 12, weich((f - AB) / 14)), 118, weich((f - AB - 46) / 18)) : s.w, a = w * Math.PI / 180;
  h.ding = schluessel(los ? [halt[0] - 98 * Math.cos(a), halt[1] - 98 * Math.sin(a)] : MUTTER, w);
  const bebt = f >= AB && f < AB + 34 ? 3 * Math.sin(f * 2.1) * Math.exp(-(f - AB) / 14) : 0;
  return dose + stecker(STECKER, 8, DURCH) + `<g transform="translate(${r1(bebt)} 0)">${schrank(id, { an: los ? INK : blinkt(f), klappe: los ? auf : 0, mutter: !los, rad: s.fest ? s.w : -s.w })}${federn}</g>` + mensch(k) + mensch({ ...h, lid: MENSCH.lid(f, 3) }) + m;
});
/* Was hinten im Server steckt: Lüfter, Kabelrolle, Gummistiefel; Mitte unten bei (0, 0) */
const FUND = [
  `<rect x="-46" y="-92" width="92" height="92" fill="${INK}" stroke="${INK}" stroke-width="5"/><circle cy="-46" r="36" fill="${WEISS}"/>${[0, 72, 144, 216, 288].map(w => `<path d="M0,0C4,-14 14,-24 26,-24C28,-12 18,-2 0,0Z" transform="translate(0 -46) rotate(${w})"/>`).join("")}<circle cy="-46" r="7" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`,
  `<g fill="none" stroke="${INK}" stroke-width="13"><ellipse cy="-26" rx="54" ry="20"/><path d="M-50,-20C-64,-6 -78,-16 -88,-2"/></g><ellipse cy="-26" rx="54" ry="20" fill="none" stroke="${WEISS}" stroke-width="4"/>`,
  `<path d="M-30,-118H22V-46C24,-34 58,-34 62,-14V0H-30Z" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-26,-100H18M-26,-8H56" stroke="${WEISS}" stroke-width="5"/>`];
const p15Handwerker2 = werkstatt("p15h2", 150, (f, id) => {
  // steckt mit Kopf und Armen hinter dem Server und wirft Fundstücke heraus; die Kollegin fängt sie auf
  const AB = [16, 44, 72], FLUG = 22, HOCH = [0, 88, 128], fang = AB.map(a => a + FLUG), last = fang.reduce((x, b) => x + (f < b ? 0 : 1), 0), stoss = fang.reduce((x, b) => x + (f < b ? 0 : Math.exp(-(f - b) / 5) * Math.cos((f - b) * .5)), 0);
  const KX = 1390, raus = 104, wirft = AB.reduce((x, a) => x + spanne(f, a - 9, 6, a, 9), 0), wuehlt = f < raus ? Math.sin(f * .7) * (1 - wirft) : 0;
  const hin = { ...wer(HW - 36, 270, { wer: "helm", lehne: 34 + 3 * wuehlt - 9 * wirft, kruemme: 14, huefte: [5, 2.5], arme: winkel4(86, 6, 92, 10), kopf: { neig: 10 } }) };
  hin.beine = MENSCH.stand(HW - 30, 892, 270, 3.9).map((b, i) => i ? { ...b, winkel: 12 + 10 * wirft } : b);
  const h = folgt(f, hin, [
    [raus, 13, { ...steh(HW + 18, 270), x: HW + 18, lehne: -4, kruemme: 0, huefte: [0, 0], arme: [{ winkel: [18, 20] }, { winkel: [70, 60], hand: "faust", lage: "vorn" }], kopf: { neig: -4 }, mund: "froh" }],
    [raus + 13, 13, { ...steh(HW + 18, 360), lehne: 0, arme: [{ winkel: [44, 50], hand: "offen" }, { winkel: [150, 14], hand: "faust", lage: "vorn" }], kopf: { neig: 0 }, augen: "froh", brauen: "hoch", mund: "lachen" }]]);
  const tief = 9 * stoss + last * 7, A = KX - 112, L = 892 - 66 * 3.9 + tief, tippt = weich((f - raus - 14) / 12), S = [0, 1, 2].map(j => [A + [0, -2, -12][j] + tippt * [0, 5, 14][j] * Math.sin((f - raus) * .22), L - HOCH[j]]);
  let vorn = ""; AB.forEach((a, j) => { if (f < a) return; const v = Math.min((f - a) / FLUG, 1), z = S[j], s = [896, 560], x = mische(s[0], z[0], v), y = mische(s[1], z[1], v) - 4 * 230 * v * (1 - v); vorn += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(v < 1 ? -330 * (1 - v) : 0)})">${FUND[j]}</g>`; });
  const flug = AB.findIndex((a, j) => f >= a - 6 && f < fang[j]), nach = flug < 0 ? 0 : spanne(f, AB[flug] - 6, 5, fang[flug] - 4, 6);
  const K = wer(KX, 270, { wer: "dutt", lehne: -4 - 2 * last + 5 * stoss, huefte: [0, .8 * last + 1.2 * stoss], arme: [{ zu: [A + 40, L + 8], hand: "offen", lage: "vorn" }, { zu: [A + 14, L + 14], hand: "offen", lage: "hinten" }], kopf: { neig: 4 - 24 * nach }, seh: [0, .2 - 1 * nach], augen: nach > .5 ? "gross" : undefined, brauen: nach > .5 ? "hoch" : last ? "sorge" : undefined, mund: nach > .5 ? "o" : last > 1 ? "welle" : "gerade" });
  const k = K; if (f >= raus) { const t = weich((f - raus) / 12); k.kopf = { neig: mische(4, 9, t) }; k.brauen = "skeptisch"; k.mund = "runter"; k.augen = "halb"; }
  k.ding = vorn; const hd = MENSCH.stelle({ ...h, ding: "@@" }).haende[1];
  const m = f >= raus ? `<g transform="translate(${r1(hd[0])} ${r1(hd[1] - 26)}) scale(${r1(weich((f - raus) / 8))})">${MUTTERFORM}</g>` : "", glanz = f >= raus + 24 && f < raus + 38 ? `<g transform="translate(${r1(hd[0])} ${r1(hd[1] - 30)})">${ausrufe(34, 34 + 24 * weg(f, raus + 24, 8), -165, -15, 5, 8)}</g>` : "";
  const ruettelt = wuehlt * 2.2 + wirft * 5;
  return dose + stecker(STECKER, 8, DURCH) + mensch({ ...h, vorn: m + glanz, lid: MENSCH.lid(f, 3) }) + `<g transform="translate(${r1(ruettelt)} 0)">${schrank(id, { an: blinkt(f), flick: 1 })}</g>` + mensch(k);
});
const p15Handwerker3 = werkstatt("p15h3", 156, (f, id) => {
  // letztes Pflaster, die Lampe geht an, beide jubeln; dann kippt der Server um, und keiner hält ihn
  const AN = 30, KIPP = 66, FALL = 92, HART = FALL + 17, v = klemme((f - FALL) / (HART - FALL), 0, 1), knarrt = f < KIPP ? 0 : f < FALL ? 6 * weich((f - KIPP) / 26) + 1.6 * Math.sin((f - KIPP) * .55) : 0;
  const w = -(2 + (f < FALL ? knarrt : 6 + 82 * v * v - (f >= HART ? 5 * Math.abs(Math.sin((f - HART) * .42)) * Math.exp(-(f - HART) / 6) : 0))), beben = f < HART ? 0 : 9 * Math.exp(-(f - HART) / 6) * Math.sin(f * 2.4);
  const klebt = [WERK.x + WERK.b + 6, 668], drueckt = 5 * Math.max(Math.sin(f * .4), 0);
  const jub = o => ({ ...MENSCH.freude(f, { blick: 0 }), blick: o }), fr = MENSCH.freude(f, { blick: 0 });
  const h = folgt(f, wer(HW, 270, { wer: "helm", lehne: 8 + drueckt * .5, arme: [{ winkel: [16, 20] }, { zu: [klebt[0] + 40 - drueckt, klebt[1] + 8], hand: "offen", lage: "vorn" }], kopf: { neig: 6 }, mund: "gerade", brauen: "aerger" }), [
    [AN - 6, 10, { lehne: -3, arme: [{ winkel: [24, 40] }, { winkel: [36, 50], lage: "vorn" }], kopf: { neig: -12 }, seh: [0, -.5], brauen: "hoch", mund: "o" }],
    [AN + 8, 12, { ...steh(HW + 14, 360), x: HW + 14, lehne: 0, arme: [{ winkel: [146, 20], hand: "offen" }, { winkel: [150, 16], hand: "offen" }], kopf: { neig: 0 }, seh: [0, 0], augen: "froh", brauen: undefined, mund: "lachen" }],
    [KIPP + 8, 10, { ...steh(HW + 14, 270), arme: [{ winkel: [40, 40], hand: "offen" }, { winkel: [30, 40], hand: "offen" }], augen: "gross", brauen: "hoch", mund: "o", kopf: { neig: 4 } }],
    [FALL - 2, 9, { lehne: 20, arme: [{ winkel: [92, 4], hand: "offen" }, { winkel: [84, 8], hand: "offen", lage: "vorn" }], huefte: [1, 2], augen: "gross", brauen: "sorge", mund: "warnen" }],
    [HART + 8, 14, { lehne: 2, huefte: [0, 0], arme: [{ winkel: [12, 10] }, { winkel: [10, 12] }], kopf: { neig: 12 }, augen: "halb", brauen: "sorge", mund: "runter", seh: [0, .5] }],
    [HART + 24, 14, { ...steh(HW + 14, 360), lehne: 0, arme: [{ winkel: [38, 62], hand: "offen" }, { winkel: [38, 62], hand: "offen" }], kopf: { neig: 8 }, augen: undefined, brauen: "hoch", mund: "schief", seh: [0, 0] }]]);
  const k = folgt(f, wer(KO, 270, { wer: "dutt", arme: [{ winkel: [12, 14] }, { zu: [KO - 9 * 3.9, 892 - 74 * 3.9], lage: "vorn", hand: "faust" }], kopf: { neig: 6 }, brauen: "sorge", mund: "klein", lid: MENSCH.lid(f, 5) }), [
    [AN + 2, 12, { ...steh(KO, 330), arme: winkel4(146, 20, 150, 16, "offen"), kopf: { neig: 0 }, augen: "froh", brauen: undefined, mund: "lachen" }],
    [KIPP + 12, 10, { ...steh(KO, 270), arme: [{ winkel: [70, 80], hand: "offen" }, { winkel: [60, 90], hand: "offen", lage: "vorn" }], kopf: { neig: 2 }, augen: "gross", brauen: "hoch", mund: "o" }],
    [HART - 2, 6, { lehne: -8, kopf: { neig: -6 }, augen: "zu", mund: "warnen", arme: [{ zu: [KO - 14 * 3.9, 892 - 86 * 3.9], hand: "offen", lage: "vorn" }, { zu: [KO - 4 * 3.9, 892 - 90 * 3.9], hand: "offen", lage: "vorn" }] }],
    [HART + 20, 14, { lehne: 0, arme: [{ winkel: [14, 12] }, { zu: [KO - 9 * 3.9, 892 - 92 * 3.9], lage: "vorn", hand: "offen" }], kopf: { neig: 14 }, augen: "zu", brauen: "sorge", mund: "runter" }]]);
  if (f >= AN + 8 && f < KIPP + 8 && f >= AN + 20) h.arme = fr.arme;
  // Staub am Aufschlag und die Lampe, die abspringt und liegen bleibt
  let st = ""; if (f >= HART && f < HART + 26) { const u = (f - HART) / 26, q = 1 - Math.exp(-u * 4); for (const [x, y, r2, s] of [[110, 866, 44, -1], [300, 874, 34, -.4], [500, 876, 40, .5], [600, 866, 52, 1]]) { const R = r2 * (.5 + q * .8) * (u > .55 ? 1 - (u - .55) / .45 : 1); if (R > 5) st += `<g transform="translate(${r1(x + 70 * q * s)} ${r1(y - 40 * q)})"><path d="M${r1(-R * 1.3)},0a${r1(R * .55)},${r1(R * .55)} 0 0 1 ${r1(R * .5)},${r1(-R * .7)}a${r1(R * .8)},${r1(R * .8)} 0 0 1 ${r1(R * 1.5)},0a${r1(R * .55)},${r1(R * .55)} 0 0 1 ${r1(R * .5)},${r1(R * .7)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`; } }
  const an = f < AN ? blinkt(f) : f < HART ? WEISS : INK, strahl = f >= AN && f < AN + 26 ? `<g transform="translate(${WERK.x + 142} ${WERK.y - WERK.h - 40})">${ausrufe(46, 46 + 36 * weg(f, AN, 8), -170, -10, 5, 9)}</g>` : "";
  return `<g transform="translate(0 ${r1(beben)})">${dose}${stecker(STECKER, 8, DURCH, w)}${schrank(id, { an, flick: 2, leucht: f >= AN && f < HART ? 1 + Math.floor((f - AN) / 18) % 2 : 0, w })}${strahl}</g>${st}` + mensch(k) + mensch({ ...h, lid: MENSCH.lid(f, 3) });
});
/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
/* Fassungen eines Motivs, das aus einem Baustein mit fertigem Ablauf entsteht: mach(v) liefert je Fassung ein eigenes Motiv; ohne Angabe gilt die erste */
const fassungen = (varianten, mach) => { const F = Object.fromEntries(Object.keys(varianten).map(v => [v, mach(v)])), erste = Object.values(F)[0]; return { n: erste.n, varianten, baue(el, v) { this.e = Object.create(F[v] || erste); this.e.baue(el); }, zeige(f) { this.e.zeige(f); } }; };
const p15TEXTE = { plan: "PLAN" };
/* Plan an der Wand: sechs Felder, fünf Haken; der sechste wird gezogen (u von 0 bis 1) */
const planSechs = (x, y, u) => `<g transform="translate(${x} ${y})"><rect width="372" height="300" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><rect width="372" height="58" fill="${INK}"/>${wort(p15TEXTE.plan, 186, 30, 38, WEISS)}${[0, 1, 2, 3, 4, 5].map(i => { const a = 24 + (i % 3) * 114, b = 80 + Math.floor(i / 3) * 104, v = i < 5 ? 1 : u; return `<rect x="${a}" y="${b}" width="96" height="86" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>` + (v > 0 ? `<path d="M${a + 20},${b + 46}l20,22l40,-46" fill="none" stroke="${INK}" stroke-width="13" pathLength="100" stroke-dasharray="${r1(100 * v)} 200"/>` : ""); }).join("")}</g>`;
const p15Handwerker4 = { ...fassungen({ allein: "Der Server läuft wieder", plan: "Daneben ein Plan, das letzte Feld bekommt seinen Haken" }, art => werkstatt("p15h4", 186, (f, id) => {
  // schraubt weiter; die Kollegin entdeckt den Stecker, hebt ihn auf und steckt ihn ein: Alles leuchtet
  const SIEHT = 22, BUECKT = 40, HEBT = 64, DREHT = 84, STECKT = 102, AN = 110, s = schraubt(Math.min(f, AN + 2)), KX = 1430, g = 3.9;
  const LIEGT = STECKER, HAND = [KX + 62, 648], ZIEL = [1622, 710];
  const oben = folgt(f, wer(KX, 270, { wer: "dutt", arme: winkel4(12, 10, 16, 20), kopf: { neig: 4 }, brauen: "skeptisch", mund: "gerade", lid: MENSCH.lid(f, 5) }), [
    [SIEHT - 12, 12, { ...steh(KX, 405), kopf: { neig: 14 }, seh: [.5, .8], brauen: "hoch", mund: "o", arme: winkel4(10, -6, 12, -8) }],
    [BUECKT - 6, 8, { ...steh(KX, 450), kopf: { neig: 16 }, seh: [0, .8] }]]);
  let k = oben, ort = LIEGT, richt = 8, durch = DURCH;
  if (f >= BUECKT + 2) {
    const u = f < HEBT ? weich((f - BUECKT - 2) / 18) : 1 - weich((f - HEBT) / 18), b = MENSCH.beuge(u, 1), gehoben = klemme((f - HEBT) / 18, 0, 1), gh = weich(gehoben), vorschub = weich((f - DREHT) / 16), stich = weich((f - STECKT) / 8);
    ort = f < HEBT ? LIEGT : [mische(mische(LIEGT[0], HAND[0] + 40, gh), ZIEL[0] - 44, vorschub) + 44 * stich, mische(mische(LIEGT[1], HAND[1], gh), ZIEL[1], vorschub)]; richt = mische(8, 0, gh); durch = gh > 0 ? [[1050, 912], [1200, 896], [1350 + 10 * gh, 914 - 12 * gh], [mische(1400, 1440, gh), mische(906, 820, gh)]].slice(0, gh > .1 ? 4 : 3) : DURCH;
    const zu = f < HEBT ? [mische(KX + 20, LIEGT[0] + 4, u), mische(892 - 40 * g, LIEGT[1] - 10, u)] : [ort[0] + 2, ort[1] + 2];
    k = { ...oben, ...b, x: KX + 14 * vorschub, y: 892, g, blick: 90, beine: MENSCH.stand(KX, 892, 90, g), arme: [{ zu, hand: "faust", lage: "vorn" }, { winkel: [mische(8, 34, u), 14] }], lehne: (b.lehne || 0) + 8 * vorschub, kopf: { neig: mische((b.kopf || {}).neig || 0, 4, gh) }, seh: [0, .3], augen: undefined, brauen: vorschub > .3 ? undefined : "skeptisch", mund: vorschub > .3 ? "gerade" : "klein" };
    if (f >= AN + 6) { const jub = MENSCH.freude(f, { blick: 0 }); k = folgt(f, k, [[AN + 6, 14, { ...steh(KX + 14, 360), x: KX + 14, lehne: 0, kruemme: 0, huefte: [0, 0], arme: [{ winkel: [44, 60], hand: "offen" }, { winkel: [44, 60], hand: "offen" }], kopf: { neig: 7 }, seh: [-.6, 0], brauen: "hoch", mund: "schief" }], [AN + 40, 14, { arme: [{ winkel: [146, 20], hand: "offen" }, { winkel: [140, 22], hand: "offen" }], seh: [0, 0], kopf: { neig: 0 }, augen: "froh", brauen: undefined, mund: "lachen" }]]); if (f >= AN + 54) k.arme = jub.arme; }
  }
  const zieht4 = zieht(s), h = folgt(f, zieht4, [
    [AN + 3, 8, { lehne: -8, arme: [{ winkel: [70, 60], hand: "offen" }, { winkel: [44, 40], hand: "faust", lage: "vorn" }], kopf: { neig: -14 }, seh: [0, -.6], augen: "gross", brauen: "hoch", mund: "staunen" }],
    [AN + 24, 14, { ...steh(HW, 405), lehne: 0, huefte: [0, 0], arme: [{ winkel: [14, -6] }, { winkel: [16, -8], hand: "faust", lage: "vorn" }], kopf: { neig: 4 }, seh: [.7, 0], brauen: "skeptisch", mund: "klein", augen: undefined }],
    [AN + 44, 14, { ...steh(HW, 360), arme: [{ zu: [HW - 4 * g, 892 - 98 * g], hand: "offen", lage: "vorn" }, { winkel: [18, -8], hand: "faust", lage: "vorn" }], kopf: { neig: 12 }, augen: "zu", brauen: undefined, mund: "schief", seh: [0, 0] }]]);
  const los = f > AN + 2, hd = MENSCH.stelle({ ...h, ding: "@@" }).haende[1], w = los ? mische(s.w, 112, weich((f - AN - 3) / 16)) : s.w, a = w * Math.PI / 180;
  h.ding = schluessel(los ? [hd[0] - 98 * Math.cos(a), hd[1] - 98 * Math.sin(a)] : MUTTER, w);
  const an = f >= AN ? GRUEN : blinkt(f), L = [WERK.x + 150, WERK.y - WERK.h - 34], strahl = f >= AN ? `<g transform="translate(${L[0]} ${L[1]})">${ausrufe(50, 50 + 46 * weg(f, AN, 10) + 8 * Math.sin((f - AN) * .16), -172, -8, 7, 10)}</g>` : "", funke = f >= AN && f < AN + 12 ? `<g transform="translate(${ZIEL[0] + 44} ${ZIEL[1]})">${ausrufe(52, 52 + 34 * weg(f, AN, 7), 120, 240, 4, 8)}</g>` : "";
  return (art === "plan" ? planSechs(1060, 150, weich((f - AN - 26) / 12)) : "") + dose + schrank(id, { an, flick: 2, leucht: f >= AN ? 1 + Math.floor((f - AN) / 18) % 2 : 0, rad: s.fest ? s.w : -s.w }) + strahl + stecker(ort, richt, durch) + funke + mensch(k) + mensch({ ...h, lid: MENSCH.lid(f, 3) });
}, {})), TEXTE: p15TEXTE };

/* ---- 130 Das wandernde Kabel --------------------------------------------- */
const p15Kabel = {
  n: 330,
  baue(svg) {
    this.s = streifen(svg, "p15k-r", orte4("kabel"), 90); const S = this.S = MASS["p15-kabel1"].s;
    const vorn = [0, 1, 2, 3].map(i => { const w = weltIn(this.s.folgen[i]), [x, y] = versatz(w); return { w, x, y }; });
    const P = (i, r, l) => ipw(r, l, 0, S), rand = (i, x, y) => [x - vorn[i].x, y - vorn[i].y];
    const w = [
      [rand(0, -80, 660), P(0, 0.4, 5.6), P(0, 1.6, 5.2), P(0, 3.6, 5.6), P(0, 4.6, 4.2), P(0, 6.0, 4.4), P(0, 7.4, 3.0), P(0, 9.0, 1.6), rand(0, 2060, 560)],
      [rand(1, -140, 560), P(1, 0.5, 5.4), P(1, 2.0, 4.0), P(1, 3.8, 4.8), P(1, 4.4, 6.2), P(1, 6.4, 5.8), P(1, 7.6, 4.0), P(1, 9.0, 2.0), rand(1, 2060, 600)],
      [rand(2, -140, 600), P(2, 0.4, 5.2), P(2, 2.0, 3.0), P(2, 3.6, 3.0), P(2, 4.0, 5.2), P(2, 5.8, 5.6), P(2, 6.6, 4.0), P(2, 9.0, 2.6), rand(2, 2060, 540)],
      [rand(3, -140, 540), P(3, 0.4, 5.4), P(3, 1.8, 4.2), P(3, 3.4, 4.6), P(3, 3.6, 6.2), P(3, 5.0, 6.4), ipw(5.45, 5.4, 9, S), ipw(5.62, 4.5, 17, S)]];
    this.q = w.map(p => abgetastet(p, 10));
    this.p = vorn.map((v, i) => { const erst = [...v.w.children].find(e => e.dataset && e.dataset.id && !/platte|buehne/.test(e.dataset.id)); return { k: neu(v.w, "", i === 2 ? ding(v.w, "karton1") : erst) }; });
    const w4 = vorn[3].w, sch = document.createElementNS(NS, "g"); sch.innerHTML = kraeftig(szene("p15-kabel-an", "p15kan")); this.an = ding(sch, "bildschirm"); this.aus = ding(w4, "bildschirm"); w4.insertBefore(this.an, this.aus.nextSibling);
    this.dose = neu(w4, "", ding(w4, "pflanze")); this.fig = neu(w4, "");
  },
  zeige(f) {
    const [k, t] = rueckt(this.s, f, [0, 78, 156, 234]), S = this.S, sitzt = k === 3 && t >= 48;
    this.p.forEach((p, i) => {
      const u = i < k ? 1 : i > k ? 0 : i === 3 ? weg(t, 2, 46) * 0.55 + anteil(t, 2, 46) * 0.45 : mische(i ? 0.02 : 0.16, 1, anteil(t, 0, 74)), q = stueckbis(this.q[i], u);
      // Die Schlange schlängelt sich quer zur Laufrichtung, am Kopf am stärksten
      const pk = q.d.slice(1).split("L").map(x => x.split(",").map(Number)), n = pk.length, w = pk.map((c, j) => { const a = pk[Math.max(j - 1, 0)], b = pk[Math.min(j + 1, n - 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = sitzt || i < k ? 0 : 13 * Math.sin(j * 0.75 - f * 0.55) * Math.min((n - 1 - j) / 5, 1); return [c[0] - h * (b[1] - a[1]) / L, c[1] + h * (b[0] - a[0]) / L]; });
      const d = kurve(w), kabel = strich(d, 21, ' stroke-linecap="round"') + `<path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="11" stroke-linecap="round"/>`, kopf = u <= 0 ? "" : `<g transform="translate(${r1(q.s[0])} ${r1(q.s[1])}) rotate(${r1(i === 3 && u > 0.93 ? -26.6 : q.w + (sitzt ? 0 : 9 * Math.sin(-f * 0.55)))})">${i === 3 && u >= 1 ? "" : strich("M44,-13h32M44,13h32", 9)}<path d="M-8,-15L10,-28H46V28H10L-8,15Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>${strich("M20,-26V26", 5)}</g>`;
      setze(p.k, u <= 0 ? "" : i === 3 ? "" : kabel + kopf); if (i === 3) this.kopf = u <= 0 ? "" : kabel + kopf;
    });
    // Dose am Boden: die linke Seite hat zwei Löcher
    const m = ipw(5.45, 4.1, 17, S), loch = [[5.32, 4.1, 15], [5.6, 4.1, 15]].map(p => { const [x, y] = ipw(...p, S); return `<path d="M${r1(x - 7)},${r1(y - 13)}l14,7v16l-14,-7Z"/>`; }).join("");
    setze(this.dose, strich("M" + ecken([ipw(4.8, 3.2, 3, S), ipw(4.2, 2.6, 0, S), ipw(3.7, 2.2, 0, S)]).replaceAll(" ", "L"), 7) + kasten(4.8, 2.9, 0, 1.3, 1.2, 34, S, "url(#p15k-r)", WEISS, WEISS, 4.5) + loch + lampe(...ipw(5.45, 3.5, 34, S), sitzt ? INK : WEISS) + this.kopf + (sitzt && t < 68 ? `<g transform="translate(${r1(m[0])} ${r1(m[1] - 100)})">${ausrufe(66, 66 + 42 * weg(t, 48, 10), -165, -15, 5, 9)}</g>` : ""));
    zeig(this.an, k === 3 && t >= 54); zeig(this.aus, !(k === 3 && t >= 54));
    const [fx, fy] = ipw(7.6, 3.6, 0, S), jub = k < 3 ? 0 : (t - 54) / 16, ruhig = { x: fx, y: fy, g: 2.9, blick: 0, arme: HAENGT, seh: [-0.8, 0.5], lid: MENSCH.lid(f, 4) };
    setze(this.fig, mensch(MENSCH.misch(ruhig, { ...ruhig, ...MENSCH.freude(t), seh: [0, 0] }, weich(jub))));
  }
};

/* ---- 131 Der schrumpfende Stapel ------------------------------------------ */
const ELLE = [1, -1];
/* Teppich unter dem Stapel (nur Folge 4, Variante teppich): erst schaut nichts hervor, frei liegend breitet er sich aus, die Fransen schwingen nach */
function p15teppich(u, S, r, l) {
  const t = weg(u, 38, 16), q = mische(.7, 1.42, t) + .05 * Math.sin((u - 50) * .8) * Math.exp(-Math.max(u - 50, 0) / 8) * (u > 50), m = ipw(r, l, 0, S), z = (a, b) => ecken([[m[0] + q * S * 24 * (a - b), m[1] + q * S * 12 * (a + b)]]), raute = (a, b, w = 0) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([x, y]) => z(x + w, y)).join(" ");
  let f = ""; for (let i = 0; i < 9; i++) { const b = -.72 + i * .18, s = .13 * t + .04 * Math.sin(u * .4 + i) * (1 - weg(u, 60, 24)); f += `M${z(-.95, b)}L${z(-.95 - s, b + .03)}M${z(.95, b)}L${z(.95 + s, b + .03)}`; }
  return strich(f, 5) + `<polygon points="${raute(.95, .75)}" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><polygon points="${raute(.82, .62)}" fill="none" stroke="${WEISS}" stroke-width="3.5"/>` + [-.52, 0, .52].map((w, i) => `<polygon points="${z(w - .22, 0)} ${z(w, -.36)} ${z(w + .22, 0)} ${z(w, .36)}" fill="${i === 1 ? GRUEN : WEISS}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`).join("");
}
const p15Stapel = {
  n: 330,
  baue(svg, variante) {
    this.teppich = variante === "teppich"; this.s = streifen(svg, "p15a-r", [1, 2, 3, 4].map(i => kraeftig(szene("p15-stapel", "p15a" + i))), 130); this.S = MASS["p15-stapel"].s;
    this.p = this.s.folgen.map(g => { const w = weltIn(g); return { st: neu(w, "", ding(w, "tisch")), flug: neu(w, ""), fig: neu(w, "") }; });
    this.menge = [13, 9, 5, 1];
  },
  zeige(f) {
    const [k, t] = rueckt(this.s, f, [0, 78, 156, 234]), S = this.S, hh = 7.5, R0 = 1.6, L0 = 2.4;
    const mappe = (j, r, l, z) => kasten(r + 0.22 * (zufall(j) - 0.5), l + 0.3 * (zufall(j + 40) - 0.5), z, 1.9, 1.5, hh, S, ...(j % 4 === 1 ? [INK, INK, INK] : [j % 4 === 3 ? "url(#p15a-r)" : WEISS, WEISS, WEISS]), 4);
    this.p.forEach((p, i) => {
      const u = i < k ? 78 : i > k ? 0 : t, n = this.menge[i], ab = [18, 38], zahl = i === 3 ? 1 : 2; let weg_ = 0; for (let a = 0; a < zahl; a++) if (u >= ab[a]) weg_++;
      let g = ""; const kipp = i === 0 ? 1.6 * Math.sin(u * 0.22) : 0; for (let j = 0; j < n - weg_; j++) g += `<g transform="translate(${r1(kipp * j * 0.5)} 0)">${mappe(j, R0, L0, j * hh)}</g>`;
      // Fällt eine Mappe weg, bleibt der Boden frei: am Ende ein grünes Häkchenfeld
      if (i === 3 && this.teppich) g = p15teppich(u, S, R0 + 1, L0 + .8) + g;
      if (i === 3 && !this.teppich && u >= 40) { const q = weg(u, 40, 9), m = ipw(R0 + 1, L0 + 0.8, 0, S), z = (a, b) => ecken([[m[0] + q * S * 24 * (a - b), m[1] + q * S * 12 * (a + b)]]); g += `<polygon points="${z(-0.8, -0.8)} ${z(0.8, -0.8)} ${z(0.8, 0.8)} ${z(-0.8, 0.8)}" fill="${GRUEN}" stroke="${INK}" stroke-width="5"/>` + (q > 0.6 ? strich(`M${z(-0.45, 0.05)}L${z(0.02, 0.42)}L${z(0.3, -0.55)}`, 13) : ""); }
      setze(p.st, g);
      let fl = ""; for (let a = 0; a < zahl; a++) { const v = anteil(u, ab[a], 18); if (u < ab[a] || v >= 1) continue; const A = ipw(R0 + 0.95, L0 + 0.75, (n - 1 - a) * hh, S), B = ipw(5.75, 3.6, 46, S), x = mische(A[0], B[0], v), y = mische(A[1], B[1], v) - 130 * 4 * v * (1 - v), gr = v < 0.6 ? 1 : mische(1, 0.3, (v - 0.6) / 0.4), [mx, my] = ipw(0.95, 0.75, 0, S); fl += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(24 * v)}) scale(${gr.toFixed(3)}) translate(${r1(-mx)} ${r1(-my)})">${kasten(0, 0, 0, 1.9, 1.5, hh, S, WEISS, WEISS, WEISS, 3.6)}</g>`; }
      const da = [ab[0] + 18, ab[1] + 18].slice(0, zahl).find(q => u >= q && u < q + 8); if (da) { const B = ipw(5.75, 3.6, 46, S); fl += `<g transform="translate(${r1(B[0])} ${r1(B[1])})">${ausrufe(70, 96, -150, -30, 5, 7)}</g>`; }
      setze(p.flug, fl);
      // Die Person schaut jeder Mappe nach: Kopf und Augen folgen dem Bogen
      const G = 3.3, [fx, fy] = ipw(2.75, 6.05, 0, S), arm = (o, b, hand = "locker") => ({ winkel: [o, b], hand }), nach = ab.slice(0, zahl).reduce((x, q) => x + spanne(u, q, 6, q + 14, 8), 0);
      const steht = { x: fx, y: fy, g: G, blick: 25, beine: MENSCH.stand(fx, fy, 25, G), arme: [arm(12, -8), arm(12, -8)], seh: [mische(.2, .8, nach), mische(.1, -.5, nach)], kopf: { neig: -5 * nach, dy: 0 } };
      const zu = (dx, h, m = {}) => ({ zu: [fx + dx * G, fy - h * G], lage: "vorn", hand: "offen", ...m });
      const haltung = [
        // Folge 1: Hände vor dem Gesicht, dann ein Blick durch die Finger
        folgt(u, { ...steht, blick: 0, beine: MENSCH.stand(fx, fy, 0, G), arme: [zu(-10, 90), zu(10, 90)], kopf: { neig: 3 * Math.sin(u * .2), dy: 0 }, augen: "gross", brauen: "sorge", mund: "welle" }, [[34, 10, { arme: [zu(-15, 99), zu(15, 99)], kopf: { neig: 0, dy: 0 }, mund: "o", brauen: "hoch", seh: [.8, 0] }]]),
        // Folge 2: Arme hängen, die Schultern sinken; bei der zweiten Mappe hellt sich das Gesicht auf
        { ...steht, brauen: u < 44 ? "sorge" : undefined, mund: u < 44 ? "runter" : "gerade" },
        // Folge 3: Hand am Kinn, der Ellbogen zeigt nach unten, der andere Arm stützt ihn
        { ...steht, blick: 40, beine: MENSCH.stand(fx, fy, 40, G), arme: [{ zu: [fx + 9 * G, fy - 73 * G], hand: "faust", lage: "vorn", ellbogen: ELLE[0] }, { zu: [fx + 1 * G, fy - 52 * G], hand: "locker", lage: "vorn", ellbogen: ELLE[1] }], mund: u < 44 ? "klein" : "laecheln", brauen: "hoch" },
        u < 40 ? { ...steht, mund: "klein" } : folgt(u, { ...steht, mund: "klein" }, [[40, 14, { ...MENSCH.freude(u, { blick: 0 }), blick: 0, beine: MENSCH.stand(fx, fy, 0, G), seh: [0, 0] }]])][i];
      setze(p.fig, mensch({ ...haltung, x: fx, y: fy, lid: MENSCH.lid(f, 9 + i) }));
    });
  }
};

/* ---- 132 Der leere Stuhl -------------------------------------------------- */
const p15Stuhl = {
  n: 372,
  baue(svg) {
    this.s = streifen(svg, "p15st-r", [1, 2, 3, 4].map(i => kraeftig(szene("p15-stuhl", "p15st" + i))), 120); const S = this.S = MASS["p15-stuhl"].s;
    this.p = this.s.folgen.map((g, i) => {
      const w = weltIn(g), alt = { a: viele(w, "a"), b: viele(w, "b") }; alt.a.concat(alt.b).forEach(e => e.remove());
      return { w, a: neu(w, "", ding(w, "stuhl1").nextSibling), b: neu(w, "", ding(w, "stuhl3").nextSibling), c: neu(w, "", ding(w, "stuhl2").nextSibling), extra: neu(w, "", ding(w, "stuhl2")), vor: neu(w, "") };
    });
  },
  zeige(f) {
    const [k, t] = rueckt(this.s, f, [0, 70, 140, 222]), S = this.S;
    this.p.forEach((p, i) => {
      const u = i < k ? 70 : i > k ? 0 : t, sitz = (g, n) => setze(g, kraeftig(entpackt(SPUR["p15-stuhl"][n][0]))); let a = "ruhig", b = "ruhig", vor = "";
      const reden = (x, y, inhalt, von, bis) => { const z = haus(anteil(u, von, 8)) - haus(anteil(u, bis - 6, 6)); return z > 0.01 ? `<g transform="translate(${r1(x)} ${r1(y)}) scale(${z.toFixed(3)})">${inhalt}</g>` : ""; };
      const A = ipw(2.2, 5.0, 74, S), B = ipw(5.2, 2.0, 74, S), zl = (x, y) => strich(`M${x - 50},${y - 16}h100M${x - 50},${y + 16}h64`, 9), fz = (x, y, z) => `<path d="${z === "?" ? `M${x - 24},${y - 22}q0,-32 26,-32q28,0 28,28q0,18 -18,26q-10,6 -10,20` : ""}" fill="none" stroke="${INK}" stroke-width="13"/><rect x="${x - 5}" y="${y + 34}" width="14" height="14"/>`;
      if (i === 0) { a = u >= 6 && u < 34 ? "redet" : "ruhig"; b = u >= 38 && u < 64 ? "redet" : "ruhig"; vor = reden(A[0] - 20, A[1], blase(-60, -92, 92, 60) + zl(-60, -92), 6, 34) + reden(B[0] + 20, B[1], blase(60, -92, 92, 60) + zl(60, -92), 38, 64); }
      if (i === 1) { b = u >= 6 && u < 34 ? "redet" : "ruhig"; a = u >= 38 && u < 64 ? "redet" : "ruhig"; vor = reden(B[0] + 20, B[1], blase(60, -92, 92, 60) + zl(60, -92), 6, 34) + reden(A[0] - 20, A[1], blase(-60, -92, 92, 60) + zl(-60, -92), 38, 64); }
      if (i === 2) { a = u >= 8 && u < 40 ? "zeigt" : u >= 40 ? "staunt" : "ruhig"; b = u >= 36 ? "fragt" : "ruhig"; vor = reden(A[0] - 20, A[1], blase(-60, -92, 78, 66) + fz(-60, -94, "?"), 8, 44); }
      // Folge 4: der Stuhl rückt selbst ein Stück vor, dann kommt die dritte Person
      let rueck = 0, naeher = 0; const G = 34, H0 = 92;
      if (i === 3) {
        rueck = 0.55 * (weg(u, 8, 5) + weg(u, 18, 5)) ; naeher = 0.35 * weg(u, 118, 14); a = u < 8 ? "ruhig" : u < 60 ? "staunt" : u < 104 ? "ruhig" : "froh"; b = u < 8 ? "ruhig" : u < 60 ? "staunt" : u < 104 ? "ruhig" : "froh";
        const z = ipw(2.75, 2.2 + rueck / 2, 0, S), sx = ipw(9.4, 3.4, 0, S), e = ipw(3.3, 3.4, 0, S), v = anteil(u, G, H0 - G);
        // Die dritte Person geht Fuß vor Fuß zum Stuhl, dreht sich um und setzt sich
        const geh = MENSCH.gang(u, { von: sx, bis: e, ab: G, g: 3.1, takt: 8, blick: 225 }), ende = G + geh.dauer; this.sitzt = ende + 18;
        if (u >= G && u < ende) vor = mensch({ ...geh, g: 3.1, wer: "dutt", lid: MENSCH.lid(f, 1) });
        else if (u >= ende && u < ende + 18) {
          // umdrehen, dann das Gesäß nach hinten auf den Sitz
          const um = wechsel({ x: e[0], y: e[1], g: 3.1, wer: "dutt", blick: 225 }, { x: z[0], y: z[1], g: 3.1, wer: "dutt", blick: 405 }, (u - ende) / 13), q = weich((u - ende - 10) / 8);
          vor = mensch({ ...um, huefte: [-5 * q, 6 * q], lehne: 9 * Math.sin(q * Math.PI) });
        }
        const da = u >= this.sitzt; if (da) sitz(p.c, u < this.sitzt + 12 ? "c-ruhig" : "c-froh"); zeig(p.c, da);
        if ((u >= 8 && u < 13) || (u >= 18 && u < 25)) { const q = ipw(1.3 + rueck, 1.6, 0, S); vor += `<g transform="translate(${r1(q[0] - 30)} ${r1(q[1] - 30)})">${ausrufe(40, 76, 170, 250, 3, 7)}</g>`; }
      }
      sitz(p.a, "a-" + a); sitz(p.b, "b-" + b);
      const st = ipw(rueck * 0.7, rueck * 0.7, 0, S), na = ipw(0, -naeher, 0, S), nb = ipw(-naeher, 0, 0, S), stelle = (g, v) => g.setAttribute("transform", `translate(${r1(v[0])} ${r1(v[1])})`);
      const c = ding(p.w, "stuhl2"); if (c.alt0 === undefined) ["stuhl1", "stuhl2", "stuhl3"].forEach(n => { const e = ding(p.w, n); e.alt0 = e.getAttribute("transform") || ""; });
      const dazu = (n, v) => { const e = ding(p.w, n); e.setAttribute("transform", `translate(${r1(v[0])} ${r1(v[1])}) ${e.alt0}`); };
      dazu("stuhl2", st); stelle(p.c, st); dazu("stuhl1", na); stelle(p.a, na); dazu("stuhl3", nb); stelle(p.b, nb);
      setze(p.vor, vor);
    });
  }
};

/* ---- 133 Die zu frühe Konfettikanone -------------------------------------- */
const p15Konfetti = {
  n: 372,
  /* v: Fassung einer einzelnen Folge (stein, ablage, schreibtisch, fahne), sonst das Haus wie im ganzen Streifen */
  baue(svg, v) {
    this.v = v || "";
    this.s = streifen(svg, "p15c-r", [1, 2, 3, 4].map(() => `<g></g>${NATUR.platte(v === "fahne" ? 30 : 230, 1790, 884, { tiefe: 90, dicke: 22, strich: 6 })}<g></g><g></g><g></g><g></g><g></g>`));
    this.p = this.s.folgen.map(g => { const q = [...g.children], n = q.length; return { fest: q[0], h: q[n - 5], k: q[n - 4], a: q[n - 3], c: q[n - 2], stein: q[n - 1] }; });
  },
  /* Haus: Stand 0 bis 4 (Mauer in Steinreihen, Fenster, Dach, Tür); am Ziel ist das ganze Haus grün */
  haus(st, X, ziel) {
    let g = ""; const reihen = st < 1 ? 3 : 7, hoch = reihen * 48, y = 880 - hoch, wand = ziel ? GRUEN : WEISS;
    g += rechteck(X - 230, y, 460, hoch, wand, 6); let l = ""; for (let r = 0; r < reihen; r++) { if (r) l += `M${X - 230},${880 - r * 48}h460`; for (let c = 0; c < 5; c++) { const x = X - 230 + (c + (r % 2 ? 0.5 : 1)) * 92; if (x < X + 229) l += `M${x},${880 - r * 48}v-48`; } } if (st < 3) g += strich(l, 3.5);
    if (st >= 2) g += rechteck(X + 30, 620, 130, 120, ziel ? WEISS : st >= 4 ? PAPIER : "url(#p15c-r)", 6) + strich(`M${X + 95},620v120M${X + 30},680h130`, 4);
    if (st >= 3) g += vieleck([[X - 280, 544], [X, 334], [X + 280, 544]], ziel ? GRUEN : "url(#p15c-r)", 6) + (ziel ? strich(`M${X - 187},474H${X + 187}M${X - 93},404H${X + 93}`, 3.5) : "");
    if (st >= 1) g += rechteck(X - 160, 660, 130, 220, st >= 4 ? WEISS : INK, 6) + (st >= 4 ? `<rect x="${X - 60}" y="765" width="14" height="14"/>` : "");
    return g;
  },
  /* Das Fest hinter dem Haus: Wimpelkette zwischen zwei Masten und Raketen */
  fest(da) {
    if (da < 0) return ""; const auf = MENSCH.weich(da / 14), A = [150, 250], B = [1770, 250], hang = 120 + 40 * Math.exp(-da / 14) * Math.sin(da * 0.5), P = u => [mische(A[0], B[0], u), A[1] - 520 * (1 - auf) + hang * 4 * u * (1 - u)];
    let g = [A, B].map(([x]) => rechteck(x - 8, 236 - 520 * (1 - auf), 16, 700 + 520 * (1 - auf), WEISS, 5)).join(""), k = "M" + ecken([...Array(25)].map((_, i) => P(i / 24))).replaceAll(" ", "L");
    for (let i = 1; i < 18; i++) { const u = i / 18, [x, y] = P(u), w = 9 * Math.sin(da * 0.16 + i * 0.9) + 14 * (0.5 - u); g += `<path d="M-27,0H27L0,66Z" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(-w)})" fill="${[GRUEN, WEISS, "url(#p15c-r)"][i % 3]}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`; }
    g += strich(k, 5);
    [[330, 150, 6], [1180, 120, 14], [1560, 170, 24], [820, 130, 34]].forEach(([x, y, ab], j) => { const v = da - ab; if (v < 0) return; const r2 = 34 + 88 * (1 - Math.exp(-v / 6)), r0 = Math.min(18 + v * 2.2, r2 - 26); let q = ""; for (let i = 0; i < 12; i++) { const a = i / 12 * PI2 + j; q += `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + r2 * Math.cos(a))},${r1(y + r2 * Math.sin(a))}`; } g += strich(q, 14, ' stroke-linecap="round"') + `<path d="${q}" stroke="${j % 2 ? WEISS : GRUEN}" stroke-width="6" stroke-linecap="round"/>`; });
    return g;
  },
  /* Folge 2, Fassung ablage: drei Steine auf dem Boden, darauf ein Kasten mit Schlitz; das Blatt (tief 0 bis 1) verschwindet darin */
  ablage(X, tief) {
    const blattY = mische(486, 660, tief);
    return [0, 1, 2].map(i => rechteck(X - 141 + i * 94, 832, 94, 48, WEISS, 6)).join("") + (tief < 1 ? `<svg x="${X - 90}" y="0" width="180" height="644">${rechteck(24, blattY, 132, 160, WEISS, 5)}${strich(`M46,${r1(blattY + 34)}h88M46,${r1(blattY + 60)}h88M46,${r1(blattY + 86)}h56`, 4)}</svg>` : "") + vieleck([[X - 112, 652], [X - 92, 632], [X + 92, 632], [X + 112, 652]], WEISS, 5.5) + strich(`M${X - 84},643H${X + 84}`, 9) + rechteck(X - 112, 652, 224, 180, "url(#p15c-r)", 6) + rechteck(X - 46, 700, 92, 44, WEISS, 4.5) + strich(`M${X - 28},722H${X + 28}`, 5);
  },
  /* Folge 3, Fassung schreibtisch: ein einziges Blatt auf dem Tisch; last biegt die Platte durch */
  tisch(X, last) {
    const b = 34 * last, ob = d => `M${X - 300},${640 + d}Q${X},${r1(640 + d + 2 * b)} ${X + 300},${640 + d}`;
    return [[-262, 1], [234, -1]].map(([d, s]) => vieleck([[X + d, 664], [X + d + 28, 664], [X + d + 28 - 9 * last * s, 880], [X + d - 9 * last * s, 880]], WEISS, 5.5)).join("") + `<path d="M${X - 262},596H${X + 262}L${X + 300},640Q${X},${r1(640 + 2 * b)} ${X - 300},640Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="${ob(0)}V666Q${X},${r1(666 + 2 * b)} ${X - 300},666Z" fill="url(#p15c-r)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + `<g transform="translate(0 ${r1(b * 0.86)})">${vieleck([[X - 62, 604], [X + 34, 604], [X + 28, 631], [X - 82, 631]], WEISS, 4.5)}${strich(`M${X - 46},612H${X + 16}M${X - 54},621H${X + 4}`, 3.5)}</g>`;
  },
  /* Folge 4, Fassung fahne: Mast auf dem First, das Tuch weht */
  fahne(X, f) {
    const P = (u, y) => [X + 8 + 150 * u, y + 13 * u * Math.sin(f * 0.21 - u * 4)], q = [0, 0.25, 0.5, 0.75, 1];
    return rechteck(X - 6, 176, 12, 166, WEISS, 5) + `<path d="M${ecken([...q.map(u => P(u, 188)), ...q.slice().reverse().map(u => P(u, 274))]).replaceAll(" ", "L")}Z" fill="url(#p15c-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  },
  zeige(f) {
    const V = this.v, [k, t] = rueckt(this.s, f, [0, 78, 156, 234]), X = 640, KX = 1590, KY = 760, G = 3.9, Y = 892;
    this.p.forEach((p, i) => {
      const u = i < k ? 78 : i > k ? 0 : t, knall = i < 3 ? 30 : V === "fahne" ? 124 : 78, da = u - knall, ziel = i === 3 && da >= 0;
      setze(p.h, V === "stein" ? "" : V === "ablage" ? this.ablage(X, weich((u - 4) / 24)) : V === "schreibtisch" ? this.tisch(X, weich((da - 22) / 26) + 0.12 * Math.exp(-Math.max(da - 48, 0) / 9) * Math.sin(Math.max(da - 48, 0) * 0.7)) : (V === "fahne" ? this.fahne(X, f) : "") + this.haus([0.5, 1, 2, 4][i], X, ziel)); setze(p.fest, i === 3 ? this.fest(da) : "");
      // Kanone: Rohr zeigt schräg nach oben links, Rückstoß beim Knall
      const rs = da >= 0 ? 46 * (1 - weg(da, 3, 16)) * Math.min(da / 2 + 0.3, 1) : 0, bebt = da < 0 && da > -14 ? 3 * Math.sin(f * 2.2) : V === "fahne" && u > 58 && u < 70 ? 3 * Math.sin(f * 2.2) : 0, zoegert = V === "fahne" ? 26 * (weich((u - 72) / 10) - weich((u - 100) / 12)) : 0;
      setze(p.k, `<g transform="translate(${r1(KX + rs * 0.5)} ${KY})"><g transform="rotate(${r1(-125 + zoegert)}) translate(${r1(-rs + bebt)} 0)"><path d="M-70,-62H190V-80H232V80H190V62H-70Z" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M40,-59V59M80,-59V59M190,-59V59" stroke="${WEISS}" stroke-width="4"/></g><path d="M-110,120L-46,0H46L110,120Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><circle cx="0" cy="52" r="70" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><circle cx="0" cy="52" r="56" fill="${INK}"/><path d="M0,0V104M-52,52H52" stroke="${WEISS}" stroke-width="5"/><circle cx="0" cy="52" r="15" fill="${WEISS}" stroke="${INK}" stroke-width="5"/></g>`);
      // Konfetti: Vierecke und Streifen, Flug mit Luftwiderstand, bleiben am Boden liegen. Erst am Ziel ist es grün
      let c = ""; if (da >= 0) {
        const mx = KX - 150, my = KY - 200;
        for (let j = 0; j < (ziel ? 130 : 84); j++) {
          if (V && !ziel && V !== "ablage" && j % (V === "stein" ? 3 : 7) > 0) { // gezielt: auf den einen Stein oder auf den Tisch, dort türmt es sich
            const auf = V === "stein" ? [X + 184, 66, 830, 30] : [X, 250, 612, 0], q0 = (zufall(j + 400) + zufall(j + 410) - 1), zx = auf[0] + auf[1] * q0 * 0.86, a = (-150 + 24 * zufall(j)) * Math.PI / 180, q = 1 - Math.exp(-da / 9), x0 = mx + (zx - mx) * q, v = (zx - mx) / Math.cos(a);
            const last = V === "stein" ? 0 : 58 * weich((da - 22) / 26) * (1 - (q0 * 0.86) ** 2), hoch = (V === "stein" ? 34 : 96) * (1 - Math.abs(q0)) ** 1.4 * zufall(j + 420), boden = auf[2] - hoch + last, fall = Math.max(da - 5, 0), y = my + Math.sin(a) * v * q * 0.66 + 0.42 * fall * fall * (0.7 + 0.6 * zufall(j + 200)), liegt = y >= boden, streut = liegt ? 0 : (zufall(j + 430) - 0.5) * (V === "stein" ? 420 : 200) * (1 - Math.min(Math.max((y - 300) / (boden - 300), 0), 1)) * q;
            const w = liegt ? (zufall(j + 7) - 0.5) * 60 : j * 40 + da * (9 + 8 * zufall(j + 9)), st = liegt ? 0.6 : 0.35 + 0.65 * Math.abs(Math.cos(da * 0.28 + j)), b = j % 4 ? 26 : 12, hh = j % 4 ? 26 : 46;
            c += `<g transform="translate(${r1(x0 + streut + (liegt ? 0 : 14 * Math.sin(da * 0.3 + j)))} ${r1(liegt ? boden : y)}) rotate(${r1(w)}) scale(1 ${st.toFixed(2)})"><rect x="${-b / 2}" y="${-hh / 2}" width="${b}" height="${hh}" fill="${[WEISS, "url(#p15c-r)", INK][j % 3]}" stroke="${INK}" stroke-width="4"/></g>`; continue;
          }
          const a = (-127 + (ziel ? 62 : 46) * (zufall(j) - 0.5) - (ziel ? 8 : 0)) * Math.PI / 180, v = 700 + 620 * zufall(j + 100), q = 1 - Math.exp(-da / 9), boden = 868 + 34 * zufall(j + 300), x0 = mx + Math.cos(a) * v * q, fall = Math.max(da - 5, 0), y = my + Math.sin(a) * v * q * 0.66 + (ziel ? 0.2 : 0.42) * fall * fall * (0.7 + 0.6 * zufall(j + 200)), liegt = y >= boden, x = x0 + (liegt ? 0 : 14 * Math.sin(da * 0.3 + j));
          const w = liegt ? (zufall(j + 7) - 0.5) * 60 : j * 40 + da * (9 + 8 * zufall(j + 9)), st = liegt ? 0.45 : 0.35 + 0.65 * Math.abs(Math.cos(da * 0.28 + j)), b = j % 4 ? 26 : 12, hh = j % 4 ? 26 : 46;
          c += `<g transform="translate(${r1(x)} ${r1(liegt ? boden : y)}) rotate(${r1(w)}) scale(1 ${st.toFixed(2)})"><rect x="${-b / 2}" y="${-hh / 2}" width="${b}" height="${hh}" fill="${(ziel ? [GRUEN, GRUEN, WEISS] : [WEISS, "url(#p15c-r)", INK])[j % 3]}" stroke="${INK}" stroke-width="4"/></g>`;
        }
        if (da < 9) c += `<g transform="translate(${mx} ${my})">${ausrufe(50, 60 + 70 * weg(da, 0, 7), -185, -65, 6, 10)}</g>`;
      }
      setze(p.c, c);
      // Die Person am Bau: legt einen Stein (Folge 1) oder schlägt einen Nagel in die Wand (Folge 2 und 3); am Ziel tritt sie zurück
      let b, stein = ""; const lid = MENSCH.lid(f, 6 + i);
      if (i === 0) {
        const unten = V === "stein", x = unten ? 1010 : 990, sx = X + 184, runter = weich((u - 8) / 18), sy = unten ? mische(676, 856, runter) : mische(612, 712, runter), los = weich((u - 29) / 6), weg_ = weich((u - 37) / 9);
        stein = rechteck(sx - 46, sy - 24, 92, 48, WEISS, 6);
        const haelt = { x, y: Y, g: G, blick: 270, lehne: 13 + 6 * runter, kruemme: 8 * runter, huefte: [2, 1.2 * runter], arme: [{ zu: [sx + 40, sy - 24], hand: "offen" }, { zu: [sx + 48, sy + 8], hand: "offen" }], kopf: { neig: 6 }, mund: "gerade", seh: [0, 0.6], ...(unten ? { lehne: 14 + 30 * runter, kruemme: 6 + 20 * runter, huefte: [3 + 3 * runter, 1 + 13 * runter] } : {}) };
        const schreck = { ...haelt, blick: 315, lehne: -9, kruemme: 0, huefte: [-2, 0], arme: [{ winkel: [70, 80], hand: "offen" }, { winkel: [70, 80], hand: "offen" }], kopf: { neig: -5 }, augen: "gross", brauen: "hoch", mund: "staunen", seh: [0.2, 0] };
        b = wechsel(haelt, schreck, los); if (unten) schreck.huefte = [0, 0]; if (weg_ > 0) b = wechsel(schreck, { ...schreck, blick: 405, lehne: 0, arme: [{ winkel: [30, 30] }, { winkel: [30, 30] }], kopf: { neig: 0 }, seh: [0, -0.4] }, weg_);
      } else if (V === "ablage" || V === "schreibtisch") {
        // legt das Blatt in den Schlitz oder tippt auf das eine Blatt; dann knallt es, und die Person sieht das Publikum an
        const x = V === "ablage" ? 850 : 1050, tief = weich((u - 4) / 24), by = mische(486, 660, tief), schub = V === "ablage" ? { zu: [X + 72, Math.min(by + 22, 622)], hand: "faust", lage: "vorn" } : { zu: [X + 262, 616], hand: "offen", lage: "vorn" };
        const legt = { x, y: Y, g: G, blick: 270, lehne: V === "ablage" ? 5 : 9, arme: [{ winkel: [12, 20] }, schub], kopf: { neig: 5 }, mund: "laecheln", seh: [0, 0.3] };
        const schreck = { ...legt, blick: 315, lehne: -8, arme: [{ winkel: [66, 80], hand: "offen" }, { winkel: [66, 80], hand: "offen" }], kopf: { neig: -5 }, augen: "gross", brauen: "hoch", mund: "staunen", seh: [0.2, 0] };
        const leer = { ...legt, blick: 360, lehne: 0, arme: [{ winkel: [8, 10] }, { winkel: [8, 10] }], kopf: { neig: 0 }, augen: "halb", brauen: "keine", mund: "gerade", seh: [0, 0] };
        b = wechsel(legt, schreck, weich((u - 30) / 7)); if (u > 62) b = wechsel(schreck, { ...leer, ...(V === "schreibtisch" && { blick: 300, seh: [0, 0.6] }) }, weich((u - 62) / 12));
      } else {
        const x = 1040, N = [X + 230, [0, 700, 640, 620][i]], schlag = q => { const v = (q / 15) % 1; return v < 0.62 ? weich(v / 0.62) : 1 - ((v - 0.62) / 0.38) ** 2; }, ende = i < 3 ? 30 : V === "fahne" ? 32 : 45, h = u < ende ? schlag(u) : 0, w = 62 * h, a = w * Math.PI / 180;
        // Hammer: Kopf trifft den Nagel in der Wand, der Stiel liegt in der Hand
        const D = [N[0] + 92, N[1] + 10], griff = [D[0] + 18 * Math.sin(a), D[1] - 26 * h], hammer = (g, dr) => `<g transform="translate(${r1(g[0])} ${r1(g[1])}) rotate(${r1(dr)})">${rechteck(-74, -8, 112, 16, WEISS, 5)}${rechteck(-94, -32, 32, 62, INK, 5)}<path d="M4,16L-3,-7" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M4,19L-3,-7" stroke="${WEISS}" stroke-width="12" stroke-linecap="round"/></g>`, bauch = (dx, h) => ({ zu: [x + dx * G, Y - h * G], hand: "faust", lage: "vorn" });
        const nagel = strich(`M${N[0]},${N[1]}h${r1(9 + 9 * (1 - Math.min(u / 45, 1)))}m0,-9v18`, 5);
        const baut = { x, y: Y, g: G, blick: 270, lehne: 5 - 5 * h, arme: [{ winkel: [38, 40], hand: "offen" }, { zu: griff, hand: "faust", lage: "vorn" }], kopf: { neig: 4 }, mund: "gerade", seh: [0, 0.2] };
        const aerger = { ...baut, blick: 385, lehne: 0, arme: [{ winkel: [34, -92] }, bauch(-4, 56)], kopf: { neig: 0 }, augen: "halb", brauen: "aerger", mund: "schief", seh: [0.6, 0] };
        const muede = { ...baut, blick: 360, lehne: 0, huefte: [0, 1.5], arme: [{ winkel: [8, -8] }, { winkel: [10, -8], hand: "faust", lage: "vorn" }], kopf: { neig: 8, dy: 2.4 }, augen: "halb", brauen: "sorge", mund: "runter", seh: [0, 0] };
        if (i < 3) { const s = (u - 32) / 16; b = wechsel(baut, i === 1 ? aerger : muede, s); if (u >= 30 && s < 0.4) Object.assign(b, { augen: "gross", brauen: "hoch", mund: "o" }); }
        else {
          // Fertig: Hammer sinkt, zwei Schritte zurück, ein misstrauischer Blick zur Kanone, dann der Knall im richtigen Moment
          const s = (u - ende) / 16; b = wechsel(baut, { ...aerger, brauen: "skeptisch", augen: "punkt", mund: "klein", arme: [{ winkel: [14, -6] }, bauch(-4, 56)] }, s);
          if (da >= 2) { const v = (da - 2) / 14, fr = MENSCH.freude(da, { blick: 0 }); fr.arme[1].hand = "faust"; b = wechsel(b, { ...baut, ...fr, blick: 360, lehne: 0, mund: "lachen", seh: [0, 0] }, v); }
        }
        const st = MENSCH.stelle({ ...b, ding: "@@" }), hd = st.haende[1], ruhig = weich((u - ende) / 14);
        b.vorn = hammer(hd, ruhig > 0 ? mische(w, [0, 28, -90, 28][i] + (i === 3 && da >= 2 ? 62 * weich((da - 2) / 14) : 0), ruhig) : w);
        b.arme = b.arme.map((q, j) => j ? { ...q, lage: "vorn" } : q); stein = nagel;
        b.x = x;
      }
      let mit = "";
      if (V === "fahne" && i === 3) for (const [j, [px, wer]] of [[172, "dutt"], [304, "brille"]].entries()) { // zwei am Rand sehen mit zur Kanone hinüber und feiern dann
        const steht = { x: px, y: Y, g: G, wer, blick: 0, arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }], mund: "laecheln", seh: [0, 0] }, schaut = { ...steht, blick: 62, lehne: 5, brauen: "hoch", augen: "gross", mund: "klein", seh: [0.6, 0] };
        let q = wechsel(steht, schaut, (u - 40 - 7 * j) / 14); if (da >= 2) q = wechsel(schaut, { ...steht, ...MENSCH.freude(da + 5 * j, { blick: 0 }), mund: "lachen" }, (da - 2) / 14);
        mit += mensch({ ...q, strich: 6, lid: MENSCH.lid(f, 11 + j) });
      }
      setze(p.stein, V === "ablage" || V === "schreibtisch" ? "" : stein); setze(p.a, mit + mensch({ ...b, y: Y, strich: 6, lid }));
    });
  }
};
/* Fassungen der einzelnen Folgen; im Streifen aller vier Folgen gibt es sie nicht */
EFFEKTE.p15Konfetti1.varianten = { mauer: "Stein auf eine kleine Mauer", stein: "der allererste Stein, das Konfetti fällt darauf" };
EFFEKTE.p15Konfetti2.varianten = { haus: "die Wände stehen", ablage: "drei Steine, darauf verschwindet das erste Blatt im Kasten" };
EFFEKTE.p15Konfetti3.varianten = { haus: "Wände und Fenster stehen", schreibtisch: "ein einziges Blatt, das Konfetti biegt die Tischplatte" };
EFFEKTE.p15Konfetti4.varianten = { haus: "die Kanone knallt nach dem letzten Schlag", fahne: "Haus mit Fahne, die Kanone zögert, drei sehen sie an" };
Object.assign(EFFEKTE, einzelfolgen("p15Kabel", p15Kabel, [78, 78, 78, 96]), einzelfolgen("p15Stapel", p15Stapel, [66, 66, 66, 96]), einzelfolgen("p15Stuhl", p15Stuhl, [70, 70, 82, 150]), einzelfolgen("p15Konfetti", p15Konfetti, [120, 120, 120, 150]));
EFFEKTE.p15Stapel4.varianten = { haken: "grünes Häkchenfeld", teppich: "Teppich unter dem Stapel" };
Object.assign(EFFEKTE, einzelfolgen("p15Kabel", p15Kabel, [78, 78, 78, 96]), einzelfolgen("p15Stapel", p15Stapel, [66, 66, 66, 96]), einzelfolgen("p15Stuhl", p15Stuhl, [70, 70, 82, 150]), einzelfolgen("p15Konfetti", p15Konfetti, [120, 120, 120, 200]));
Object.assign(EFFEKTE, { p15Schimmel, p15Elefant, p15Bank, p15Faden, p15Tunnel, p15Zeugin, p15Handwerker1, p15Handwerker2, p15Handwerker3, p15Handwerker4, p15Kabel, p15Stapel, p15Stuhl, p15Konfetti, p15BankLeer });
}
