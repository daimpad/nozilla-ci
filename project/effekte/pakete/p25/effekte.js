/* ============================================================================
   Paket 25: Blatt, Rahmen, Spiel. Prototyp, nicht Teil des CI. Bauweise siehe pipeline/LIESMICH.md.
============================================================================ */
"use strict";
{
/* ---- Figurenbilder: SPUR["p25-…"][name][i] liegt gepackt vor (figuren.py, klein), hier wieder als SVG ---- */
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
  k = "p25-" + k;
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
/* Ein Formular von vorn, links oben bei (0, 0) */
const formular = (b, h, w = 5, zeilen = 4) => { let d = ""; for (let i = 0; i < zeilen; i++) d += `M${r1(b * 0.16)},${r1(h * (0.36 + 0.15 * i))}H${r1(b * (i % 2 ? 0.62 : 0.84))}`; return `<rect x="8" y="8" width="${b}" height="${h}"/>` + rechteck(0, 0, b, h, WEISS, w) + `<rect x="${r1(b * 0.16)}" y="${r1(h * 0.12)}" width="${r1(b * 0.44)}" height="${r1(h * 0.09)}"/>` + strich(d, w); };

/* ---- 204 Hindernislauf von der Seite ----------------------------------- */
const p25Lauf = {
  n: 216,
  baue(svg) {
    const Z = 2.3, L = this.L = SCHRITT * Z * 18, B = this.B = 800, X = this.X = 560;       // Die Welt wiederholt sich nach L
    svg.innerHTML = grund("p25l-r", "<g></g><g></g><g></g><g></g><g></g><g></g>");
    const [fern, boden, hind, fig, zahl, ding] = [...svg.children].slice(2);
    Object.assign(this, { fern, boden, hind, ding, fig });
    // Ferne: Amtshäuser, halb so schnell
    let q = "", x = 0; const P = L / 2;
    for (let i = 0; i < 6; i++) {
      const b = P / 6 - 34 + 40 * (zufall(i + 3) - 0.5), h = 210 + 210 * zufall(i * 3 + 1); let t = rechteck(x, B - h, b, h, i % 2 ? "url(#p25l-r)" : WEISS, 3.5);
      if (i % 3 === 1) t += vieleck([[x - 12, B - h], [x + b / 2, B - h - 70], [x + b + 12, B - h]], WEISS, 3.5);
      for (let a = 0; a < 3; a++) for (let c = 0; c < Math.floor((h - 50) / 62); c++) t += rechteck(x + b * (0.14 + a * 0.27), B - h + 28 + c * 62, b * 0.17, 34, PAPIER, 3);
      q += t; x += P / 6;
    }
    fern.innerHTML = [0, 1, 2, 3].map(k => `<g transform="translate(${r1(k * P)} 0)">${q}</g>`).join("");
    // Boden aus Platten
    let d = ""; const n = 27, a = L / n; for (let i = 0; i < 2 * n; i++) d += rechteck(i * a, B, a, 46, i % 2 ? WEISS : "url(#p25l-r)", 5);
    boden.innerHTML = d;
    // Hindernisse [Ort, Breite, Höhe], Sprünge [Ort, Weite, Höhe], Häkchen [Ort, Höhe über dem Boden]
    const O = [[820, 110, 150], [1440, 300, 92], [2070, 420, 170]];
    const stapel = (b, h) => { let t = `<rect x="9" y="9" width="${b}" height="${h - 9}"/>`; for (let i = 0; i < 4; i++) t += rechteck((i % 2) * 12, h - (i + 1) * h / 4, b - 12, h / 4, WEISS, 5) + strich(`M${b - 70 + (i % 2) * 12},${r1(h - (i + 0.5) * h / 4)}h40`, 5); return t; };
    const bild = [formular(110, 150), stapel(300, 92), [0, 155, 310].map((v, i) => `<g transform="translate(${v} ${i === 1 ? 0 : 30})">${formular(110, i === 1 ? 170 : 140)}</g>`).join("")];
    hind.innerHTML = [0, 1].map(k => O.map(([x, b, h], i) => `<g transform="translate(${r1(k * L + x)} ${B - h})">${bild[i]}</g>`).join("")).join("");
    this.spr = [[820 + 55, 330, 235], [1440 + 150, 430, 215], [2070 + 210, 560, 265]];
    this.hak = [[875, 395], [1235, 130], [1590, 380], [2190, 425], [2370, 425]].map(([x, h]) => ({ x, h, t: (x - X - 20) / L * this.n }));
    this.box = i => [130 + i * 92, 78];
    zahl.innerHTML = `<rect x="86" y="42" width="504" height="96"/>` + rechteck(76, 32, 504, 96, WEISS, 6) + "<g></g>";
    this.zahl = zahl.lastChild;
  },
  zeige(f) {
    const { L, B, X, n } = this, v = f / n * L, u = L / n;
    this.fern.setAttribute("transform", `translate(${r1(-v / 2)} 0)`); this.boden.setAttribute("transform", `translate(${r1(-v)} 0)`); this.hind.setAttribute("transform", `translate(${r1(-v)} 0)`);
    // Figur: rennt, springt über jedes Hindernis, federt kurz nach
    const ort = v + X; let h = 0, bild = figur("lauf", "rennt", gang(v * 1, 2.3), 1.7);
    for (const [x, weit, hoch] of this.spr) for (const k of [0, L]) {
      const t = (ort - x - k) / weit + 0.5;
      if (t > 0 && t < 1) { h = 4 * hoch * t * (1 - t); bild = figur("lauf", "fliegt", t < 0.2 ? 0 : t < 0.7 ? 1 : 2, 1.7); }
      else if (t >= 1 && (t - 1) * weit < u * 4) bild = figur("lauf", "landet", 0, 1.7);
    }
    setze(this.fig, bild); schiebe(this.fig, X, B - 8 - h);
    // Häkchen: warten in der Luft, fliegen nach dem Einsammeln in die Leiste; nur das neueste ist grün
    let d = "", z = "", neu = -1;
    this.hak.forEach((o, i) => { if (f >= o.t) neu = i; });
    this.hak.forEach((o, i) => {
      const t = anteil(f, o.t, 16), [bx, by] = this.box(i), karte = (x, y, g, farbe) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g.toFixed(2)})">${rechteck(-34, -34, 68, 68, farbe, 6)}${haken(0, 3, 44, 10)}</g>`;
      if (f < o.t) for (const k of [0, L]) { const x = o.x + k - v; if (x > -60 && x < W + 60) d += karte(x, B - o.h + 7 * Math.sin((f * 10 / n) * PI2 / 2 * 2 + i), 1, WEISS); }
      if (f >= o.t && t < 1) { const w = haus(t); d += karte(mische(X + 20, bx, w), mische(B - o.h, by, w), 1 + 0.35 * Math.sin(Math.PI * t), i === neu ? GRUEN : WEISS); }
      // Vor der Naht leert sich die Leiste Feld für Feld, damit die Schleife ohne Sprung anschließt
      z += t >= 1 && f < n - 16 + i * 3 ? `<g transform="translate(${bx} ${by})">${rechteck(-32, -32, 64, 64, i === neu ? GRUEN : WEISS, 5)}${haken(0, 3, 42, 9)}</g>` : rechteck(bx - 32, by - 32, 64, 64, PAPIER, 5, ' stroke-dasharray="10 8"');
    });
    // Häkchen der nächsten Runde, die schon ins Bild kommen
    if (f > n / 2) this.hak.forEach((o, i) => { const x = o.x + L - v; if (f >= o.t && x < W + 60) d += `<g transform="translate(${r1(x)} ${r1(B - o.h + 7 * Math.sin((f * 10 / n) * PI2 + i))})">${rechteck(-34, -34, 68, 68, WEISS, 6)}${haken(0, 3, 44, 10)}</g>`; });
    setze(this.ding, d); setze(this.zahl, z);
  }
};

/* ---- 206 Endgegner ------------------------------------------------------ */
const p25Gegner = {
  n: 255,
  baue(svg) {
    svg.innerHTML = grund("p25g-r", strich("M0,860H1920", 6) + "<g></g><g></g><g></g><g></g>");
    [this.balken, this.gegner, this.stift, this.fig] = [...svg.children].slice(3);
    this.T = [34, 76, 118, 160];
    // Unterschriften, jede anders
    this.zug = [0, 1, 2, 3].map(k => { const p = [[0, 0]]; for (let i = 1; i < 13; i++) p.push([i * 21, (i % 2 ? -1 : 1) * (10 + 26 * zufall(i * 7 + k * 31)) * (i > 10 ? 0.3 : 1)]); return p; });
    this.balken.innerHTML = `<rect x="438" y="52" width="1064" height="66"/>` + rechteck(428, 42, 1064, 66, WEISS, 7) + `<rect x="437" y="51" height="48" fill="${GRUEN}"/><path d="M694,42v66M960,42v66M1226,42v66" stroke="${INK}" stroke-width="6"/><g transform="translate(338 34)">${formular(64, 82, 5, 3)}</g>`;
    this.leben = this.balken.children[2];
  },
  zeige(f) {
    const T = this.T, treffer = T.filter(t => f >= t + 18).length, tot = f >= 196, B = 860, GX = 1290;
    // Lebensbalken: ein Viertel je Unterschrift
    let l = 1; T.forEach(t => { l -= 0.25 * weg(f, t + 18, 12); });
    this.leben.setAttribute("width", r1(1046 * Math.max(l, 0)));
    const letzte = T[Math.max(treffer - 1, 0)] + 18, sr = treffer && f - letzte < 12;
    schiebe(this.balken, sr ? 9 * Math.sin(f * 2.4) * (1 - (f - letzte) / 12) : 0, 0);
    // Gegner: atmet, zuckt bei jedem Treffer zurück, kippt zuletzt nach hinten um
    const fall = Math.pow(anteil(f, 196, 16), 2), auf = f >= 212 ? 0.05 * Math.abs(Math.sin(anteil(f, 212, 14) * Math.PI)) : 0, hoch = tot ? 1 - 0.8 * fall + auf : 1;
    const ruck = treffer && !tot ? wippe(f, letzte, 22, 7) : 0, atem = tot ? 0 : 0.012 * Math.sin(f / 30 * PI2), wut = treffer / 4;
    const BW = 560, BH = 640, brau = mische(26, -22, wut), auge = (x, q) => rechteck(x - 46, 118, 92, 84, WEISS, 7) + `<rect x="${r1(x - 14 - 20 * (1 - wut * 0.4))}" y="${r1(140 + 16 * wut)}" width="28" height="34"/>` + strich(`M${x - q * 62},${r1(92 - brau)}L${x + q * 62},${r1(92 + brau)}`, 18);
    let g = "", mund = tot || wut > 0.7 ? "M210,268L240,244L270,268L300,244L330,268L360,244" : wut > 0.3 ? "M212,262H350" : "M206,240H356V282H206ZM244,240V282M282,240V282M320,240V282";
    if (!(f >= 212)) {
    // Beine und Arme aus Tinte, die Faust hält einen Stempel
    g += strich(`M170,${BH}V${BH + 58}h-46M400,${BH}V${BH + 58}h-46`, 16);
    const arm = mische(-60, 60, wut) + 12 * Math.sin(f / 15 * Math.PI) * (tot ? 0 : 1);
    g += strich(`M4,330L-96,${r1(300 + arm * 0.6)}L-128,${r1(196 + arm)}`, 16) + `<g transform="translate(-128 ${r1(184 + arm)}) rotate(${r1(-14 + arm * 0.3)})">${rechteck(-70, -96, 140, 40, "url(#p25g-r)", 6)}${rechteck(-22, -56, 44, 78, WEISS, 6)}<rect x="-76" y="-112" width="152" height="16"/></g>`;
    g += strich(`M${BW - 4},330L${BW + 74},420L${BW + 10},480`, 16);
    }
    g += `<rect x="16" y="16" width="${BW}" height="${BH}"/>` + rechteck(0, 0, BW, BH, WEISS, 8) + rechteck(0, 0, BW, 46, "url(#p25g-r)", 8) + auge(190, 1) + auge(372, -1) + `<path d="${mund}" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
    T.forEach((t, i) => {
      const x = 60 + (i % 2) * 236, y = 410 + (i >> 1) * 128, u = anteil(f, t + 6, 13), p = this.zug[i], n = u * (p.length - 1), k = Math.floor(n), q = p.slice(0, k + 1).map(e => [x + 6 + e[0] * 0.72, y - 24 + e[1]]);
      if (k < p.length - 1) q.push([x + 6 + mische(p[k][0], p[k + 1][0], n - k) * 0.72, y - 24 + mische(p[k][1], p[k + 1][1], n - k)]);
      g += strich(`M${x},${y + 14}h204`, 6) + kreuz(x + 12, y + 38, 18, 5) + (u > 0 ? `<path d="${kurve(q)}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` : "");
      if (f >= t + 6 && f < t + 19) this.spitze = [GX - BW / 2 + q[q.length - 1][0], B - BH - 62 + q[q.length - 1][1]];
    });
    setze(this.gegner, g);
    this.gegner.setAttribute("transform", `translate(${GX} ${B - 4}) rotate(${r1(ruck)}) skewX(${r1(-52 * fall)}) scale(${(1 - atem).toFixed(4)} ${((1 + atem) * hoch).toFixed(4)}) translate(${-BW / 2} ${-BH - (tot ? mische(58, 0, fall) : 58)})`);
    // Stift: ruht neben der Figur, stößt zu, schreibt, kehrt zurück
    const ruhe = [660, 600]; let s = ruhe, w = 0;
    T.forEach((t, i) => {
      const x = GX - BW / 2 + 66 + (i % 2) * 236, y = B - BH - 62 + 386 + (i >> 1) * 128;
      if (f >= t && f < t + 6) { const u = anteil(f, t, 6) ** 2; s = [mische(ruhe[0], x, u), mische(ruhe[1], y, u)]; w = u; }
      else if (f >= t + 6 && f < t + 19) { s = this.spitze; w = 1; }
      else if (f >= t + 19 && f < t + 34) { const u = weg(f, t + 19, 15), e = [x + 181, y]; s = [mische(e[0], ruhe[0], u), mische(e[1], ruhe[1], u) - 60 * Math.sin(Math.PI * u)]; w = 1 - u; }
    });
    setze(this.stift, `<polygon points="0,0 -70,-30 -430,-30 -430,30 -70,30" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><polygon points="-70,8 -430,8 -430,30 -70,30" fill="url(#p25g-r)" stroke="${INK}" stroke-width="5"/><polygon points="0,0 -24,-10 -24,10"/>${rechteck(-452, -30, 36, 60, INK, 6)}`);
    this.stift.setAttribute("transform", `translate(${r1(s[0])} ${r1(s[1] + (w ? 0 : 7 * Math.sin(f / 15 * Math.PI)))}) rotate(${r1(mische(-38, 14, w))})`);
    zeig(this.stift, f < 196);
    // Figur springt bei jedem Stoß mit
    let h = 0, b = figur("gegner", "steht", 0, 1.7);
    T.forEach(t => { const u = anteil(f, t - 6, 26); if (u > 0 && u < 1) { h = 4 * 130 * u * (1 - u); b = figur("gegner", "sprung", 0, 1.7); } });
    if (f >= 196) { const k = f - 208; b = figur("gegner", "jubelt", k / 2, 1.7); if (k > 6) h = 46 * Math.abs(Math.sin((k - 6) / 14 * Math.PI)) * (k < 34 ? 1 : 0); }
    setze(this.fig, b); schiebe(this.fig, 400, B - 14 - h);
    if (f >= 211 && f < 224) this.stift.innerHTML = "";
    if (f >= 211 && f < 226) { this.stift.alt = ""; this.stift.innerHTML = strich(`M960,820l-90,-54M948,848h-110M1620,820l90,-54M1632,848h110`, 9); this.stift.removeAttribute("transform"); zeig(this.stift, true); }
  }
};

/* ---- 207 Labyrinth von oben -------------------------------------------- */
const p25Irrgarten = {
  n: 270,
  baue(svg) {
    svg.innerHTML = grund("p25i-r", "<g></g>"); this.g = svg.lastElementChild;
    const NR = this.NR = 11, NL = this.NL = 7, offen = new Set(), da = new Set(["0,3"]), stapel = [[0, 3]], k = (a, b) => [a, b].sort().join("|");
    // Irrgarten: Tiefensuche mit festem Zufall
    let z = 5;
    while (stapel.length) {
      const [r, l] = stapel[stapel.length - 1], n = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => [r + a, l + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < NR && b < NL && !da.has(a + "," + b));
      if (!n.length) { stapel.pop(); continue; }
      const w = n[Math.floor(zufall(z++) * n.length)]; offen.add(k(r + "," + l, w + "")); da.add(w + ""); stapel.push(w);
    }
    this.offen = offen; this.k = k;
    const nachbarn = q => { const [r, l] = q.split(",").map(Number); return [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => (r + a) + "," + (l + b)).filter(w => offen.has(k(q, w))); };
    const suche = (a, b) => { const v = { [a]: null }, s = [a]; while (s.length) { const q = s.shift(); if (q === b) { const p = []; for (let x = b; x; x = v[x]) p.unshift(x); return p; } for (const w of nachbarn(q)) if (!(w in v)) { v[w] = q; s.push(w); } } };
    // Ziel: das fernste Feld am rechten Rand; unterwegs ein Irrweg in eine Sackgasse und zurück
    let best = []; for (let l = 0; l < NL; l++) { const p = suche("0,3", (NR - 1) + "," + l); if (p.length > best.length) best = p; }
    const auf = new Set(best); let irr = [], an = 0;
    best.forEach((q, i) => { if (i < 3 || i > best.length * 0.7) return; for (const w of nachbarn(q)) if (!auf.has(w)) { let p = [w], v = q; for (;;) { const n = nachbarn(p[p.length - 1]).filter(x => x !== v); if (!n.length) break; v = p[p.length - 1]; p.push(n[0]); } if (p.length <= 5 && p.length > irr.length) { irr = p; an = i; } } });
    this.weg = [...best.slice(0, an + 1), ...irr, ...irr.slice(0, -1).reverse(), ...best.slice(an)].map(q => q.split(",").map(x => +x + 0.5));
    this.ziel = this.weg[this.weg.length - 1];
    // Wände: je ein Stück zwischen zwei Feldern, dazu der Rand
    this.wand = [];
    for (let r = 0; r <= NR; r++) for (let l = 0; l < NL; l++) if (!offen.has(k((r - 1) + "," + l, r + "," + l))) this.wand.push([r, l, 0]);
    for (let l = 0; l <= NL; l++) for (let r = 0; r < NR; r++) if (!offen.has(k(r + "," + (l - 1), r + "," + l))) this.wand.push([r, l, 1]);
    this.wand = this.wand.filter(([r, l, q]) => !(q === 0 && r === 0 && l === 3));            // Eingang
  },
  zeige(f) {
    // Blick: aus der Isometrie (45 Grad gedreht, 30 Grad geneigt) senkrecht nach unten
    const sanft = t => t * t * (3 - 2 * t), u = sanft(anteil(f, 34, 54)), A = (1 - u) * Math.PI / 4, E = mische(Math.PI / 6, Math.PI / 2, u), S = mische(108, 118, u) - 24 * Math.sin(Math.PI * u), { NR, NL } = this;
    const c = Math.cos(A), s = Math.sin(A), se = Math.sin(E), ce = Math.cos(E), cx = 960, cy = mische(500, 452, u);
    const P = (r, l, z = 0) => { const a = r - NR / 2, b = l - NL / 2; return [cx + S * (a * c - b * s), cy + S * ((a * s + b * c) * se - z * ce)]; };
    const HW = 0.8, D = 0.07; let g = "";
    g += vieleck([P(-0.2, -0.2), P(NR + 0.2, -0.2), P(NR + 0.2, NL + 0.2), P(-0.2, NL + 0.2)], PAPIER, 4);
    if (u < 0.98) g += vieleck([P(-0.2, NL + 0.2), P(NR + 0.2, NL + 0.2), P(NR + 0.2, NL + 0.2, -0.16), P(-0.2, NL + 0.2, -0.16)], "url(#p25i-r)", 4) + (s > 0.02 ? vieleck([P(NR + 0.2, -0.2), P(NR + 0.2, NL + 0.2), P(NR + 0.2, NL + 0.2, -0.16), P(NR + 0.2, -0.2, -0.16)], WEISS, 4) : "");
    // Ziel
    const [zr, zl] = this.ziel, m = 0.3; g += vieleck([P(zr - m, zl - m), P(zr + m, zl - m), P(zr + m, zl + m), P(zr - m, zl + m)], GRUEN, 5);
    const hm = [P(zr - 0.14, zl), P(zr - 0.03, zl + 0.12), P(zr + 0.17, zl - 0.12)]; g += strich("M" + ecken(hm), 9);
    // Weg des Punktes
    const t = anteil(f, 100, 146) * (this.weg.length - 1), i = Math.min(Math.floor(t), this.weg.length - 2), a = this.weg[i], b = this.weg[i + 1], o = [mische(a[0], b[0], t - i), mische(a[1], b[1], t - i)];
    if (t > 0) g += `<polyline points="${ecken([...this.weg.slice(0, i + 1), o].map(q => P(...q)))}" fill="none" stroke="${INK}" stroke-width="7" stroke-dasharray="4 18" stroke-linecap="round"/>`;
    // Wände von hinten nach vorn, die Figur dazwischen
    const teile = this.wand.map(([r, l, q]) => {
      const [r0, l0, r9, l9] = q ? [r - D, l - D, r + 1 + D, l + D] : [r - D, l - D, r + D, l + 1 + D]; let t = "";
      if (ce < 0.03) return [0, ""];                             // von oben: ein Zug, siehe unten
      if (ce > 0.03) {
        t += vieleck([P(r0, l9), P(r9, l9), P(r9, l9, HW), P(r0, l9, HW)], "url(#p25i-r)", 3.5);
        if (s > 0.03) t += vieleck([P(r9, l0), P(r9, l9), P(r9, l9, HW), P(r9, l0, HW)], WEISS, 3.5);
        // Bürotüren an manchen Wänden
        if (zufall(r * 13 + l * 7 + q * 3) > 0.45) { const T = q ? (x, z) => P(r + x, l9, z) : (x, z) => P(r9, l + x, z); if (q || s > 0.03) t += vieleck([T(0.3, 0), T(0.72, 0), T(0.72, 0.62), T(0.3, 0.62)], WEISS, 3) + strich(`M${ecken([T(q ? 0.62 : 0.4, 0.28)])}l${q ? 6 : 6},${q ? 2 : -2}`, 5); }
      }
      return [q ? r + 0.5 + l : r + l + 0.5, t + vieleck([P(r0, l0, HW), P(r9, l0, HW), P(r9, l9, HW), P(r0, l9, HW)], INK, 3)];
    });
    const st = this.weg[0], fp = P(...st), k = ce / Math.cos(Math.PI / 6), punkt = weg(f, 46, 16) - weg(f, 252, 10);
    if (f < 58) teile.push([st[0] + st[1], `<g transform="translate(${r1(fp[0])} ${r1(fp[1] + 14)}) scale(1 ${Math.max(k, 0.02).toFixed(3)})">${figur("irrgarten", f < 10 ? "steht" : f < 22 ? "steht" : "sucht", f < 10 ? 1 : f < 22 ? 2 : (f - 22) / 2, 1.5)}</g>`]);
    teile.sort((a, b) => a[0] - b[0]); g += teile.map(x => x[1]).join("");
    if (ce < 0.03) g += strich(this.wand.map(([r, l, q]) => "M" + ecken([P(r, l), q ? P(r + 1, l) : P(r, l + 1)]).replace(" ", "L")).join(""), r1(2 * D * S + 3), ' stroke-linecap="square"');
    if (punkt > 0) { const q = P(...o); g += `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(27 * punkt)}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(3 + 11 * punkt)}"/>`; }
    this.g.innerHTML = g;
  }
};

/* ---- 214 Schlagzeile kreist ein ---------------------------------------- */
const p25Zeitung = {
  n: 165, vorlage: { bild: "buero" },
  baue(svg, v, o) {
    svg.innerHTML = grund("p25z-r", szene(o.bild, "p25z") + "<g></g><g></g>");
    this.strahl = svg.children[svg.children.length - 2]; this.z = svg.lastElementChild;
    const B = 800, Hh = 940; let sp = "";
    for (let k = 0; k < 3; k++) for (let i = 0; i < (k ? 15 : 15); i++) { const x = -350 + k * 240, y = 40 + i * 26; if (k > 0 && y < 316) continue; sp += `M${x},${y}h${i % 6 === 5 ? 120 : 210}`; }
    // Kopf, Schlagzeile mit einem einzigen Wort, Bild der Szene, Spalten
    let t = `<rect x="${-B / 2 + 18}" y="${-Hh / 2 + 18}" width="${B}" height="${Hh}"/>` + rechteck(-B / 2, -Hh / 2, B, Hh, WEISS, 7);
    t += `<path d="M-350,-425h120M230,-425h120M-350,-405h120M230,-405h120" stroke="${INK}" stroke-width="5"/>` + [-170, -110, -50, 10, 70, 130].map((x, i) => `<rect x="${x}" y="-440" width="${i === 2 ? 26 : 44}" height="50"/>`).join("") + strich("M-360,-362H360M-360,-350H360", 5);
    t += `<rect x="-344" y="-262" width="560" height="150" fill="${GRUEN}"/>${rechteck(-316, -300, 470, 150, "url(#p25z-r)", 7)}<path d="M228,-306h84l-16,150h-52ZM240,-134h60v-0v52h-60Z"/>`;
    t += strich("M-360,0H360", 5) + strich("M-350,-46h330M20,-46h330", 7);
    t += `<svg x="-110" y="26" width="462" height="276" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">${szene(o.bild, "p25zb")}</svg>` + rechteck(-110, 26, 462, 276, "none", 6);
    this.z.innerHTML = `<g>${t}${strich(sp, 5)}</g>`;
  },
  zeige(f) {
    // Dreht sich dreimal, wird größer, schlägt auf
    const u = anteil(f, 16, 52), da = f >= 16, w = 1 - Math.pow(1 - u, 1.7), g = mische(0.02, 1, Math.pow(u, 1.6)), n = f - 68, stoss = n >= 0 && n < 14 ? 0.05 * Math.sin(n / 14 * Math.PI) * (1 - n / 14) : 0;
    zeig(this.z, da);
    const zu = weg(f, 146, 18);
    this.z.setAttribute("transform", `translate(960 ${r1(540 + 1150 * zu)}) rotate(${r1(-1080 * (1 - w) - 5 + 8 * zu)}) scale(${(g * 1.0 + stoss).toFixed(4)})`);
    this.strahl.innerHTML = n >= 0 && n < 12 ? `<g transform="translate(960 540) rotate(-5)">${ausrufe(560 + n * 12, 640 + n * 22, -36, 36, 5, 12)}${ausrufe(560 + n * 12, 640 + n * 22, 144, 216, 5, 12)}</g>` : "";
  }
};
/* ---- Szenen als Blätter ---- */
/* Die Szene als Blatt mit Tintenrand, links oben bei (0, 0); rand: Rahmenbreite im Maß der Szene */
const blattmit = (bild, pre, rand = 0) => `<rect class="s" x="22" y="22" width="${W}" height="${H}"/><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${szene(bild, pre)}</svg><rect class="r" width="${W}" height="${H}" fill="none" stroke="${INK}" stroke-width="10"/>`;
/* Hand mit Stift, die Spitze schreibt bei (0, 0); der Arm kommt von rechts unten */
const schreibhand = (() => {
  const teil = (rand, farbe) => `<polygon points="${ecken([[232, -96], [330, -112], [420, -10], [392, 92], [262, 72], [206, 0]])}" fill="${farbe}" stroke="${farbe}" stroke-width="${54 + rand}" stroke-linejoin="round"/><path d="M372,4L3200,1190" stroke="${farbe}" stroke-width="${134 + rand}" fill="none"/>`;
  return teil(12, INK) + glied([[262, 96], [196, 66]], 48) + glied([[250, 58], [156, 30]], 50) + glied([[246, 12], [128, -14]], 52) +
    `<g transform="rotate(-52)">${`<polygon points="0,0 58,-21 560,-21 560,21 58,21" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><polygon points="58,4 560,4 560,21 58,21" fill="${INK}" opacity="1"/><polygon points="0,0 22,-8 22,8" stroke="${INK}" stroke-width="4"/>`}</g>` +
    glied([[262, 34], [196, -18], [122, -72]], 50) + finger3([[318, -112], [214, -196], [104, -128]], 50) + teil(0, WEISS);
})();
/* Zug, der entsteht: Punkte, Anteil u; gibt den Pfad und die Spitze */
function zugbis(p, u) {
  const n = Math.min(Math.max(u, 0), 1) * (p.length - 1), k = Math.min(Math.floor(n), p.length - 2), a = p[k], b = p[k + 1], s = [mische(a[0], b[0], n - k), mische(a[1], b[1], n - k)];
  return { d: "M" + ecken([...p.slice(0, k + 1), s]).replaceAll(" ", "L"), s };
}
/* Punkte gleichmäßig verteilt auf eine Linie legen */
function dicht(p, schritt = 12) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const n = Math.max(Math.ceil(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / schritt), 1); for (let j = 1; j <= n; j++) q.push([mische(p[i - 1][0], p[i][0], j / n), mische(p[i - 1][1], p[i][1], j / n)]); } return q; }
const bleistift = id => `<polygon points="0,0 70,-28 460,-28 460,28 70,28" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><polygon points="70,8 460,8 460,28 70,28" fill="url(#${id})" stroke="${INK}" stroke-width="5"/><polygon points="0,0 26,-10 26,10"/>${rechteck(446, -28, 36, 56, INK, 6)}`;

/* ---- 304 Bild wird Briefmarke ------------------------------------------ */
const p25Briefmarke = {
  n: 190, vorlage: { bild: "quartier" },
  baue(svg, v, o) {
    // Zackenrand: Halbkreise aus dem weißen Rand gebissen
    const R = 27, X = 21, Y = 12, D = (W + 180) / X, E = (H + 180) / Y; let d = `M-90,-90`;
    const seite = (n, dx, dy, a) => { for (let i = 0; i < n; i++) { const g = a - 2 * R; d += `l${r1(dx * g / 2)},${r1(dy * g / 2)}a${R},${R} 0 0 0 ${r1(dx * 2 * R)},${r1(dy * 2 * R)}l${r1(dx * g / 2)},${r1(dy * g / 2)}`; } };
    seite(X, 1, 0, D); seite(Y, 0, 1, E); seite(X, -1, 0, D); seite(Y, 0, -1, E);
    svg.innerHTML = grund("p25m-r", `<g></g><g class="m"><path d="${d}Z" transform="translate(26 26)"/><path d="${d}Z" fill="${WEISS}" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${szene(o.bild, "p25m")}</svg><rect width="${W}" height="${H}" fill="none" stroke="${INK}" stroke-width="11"/></g><g></g><g></g>`);
    [this.brief, this.marke, this.abdruck, this.stempel] = [...svg.children].slice(2);
    this.brief.innerHTML = `<rect x="18" y="18" width="1500" height="820"/>` + rechteck(0, 0, 1500, 820, WEISS, 7) + strich("M70,80h250M70,116h180", 9) + strich("M640,545h470M640,625h560M640,705h330", 14) + strich("M0,0", 1);
    let welle = ""; for (let k = 0; k < 4; k++) welle += `M-150,${-54 + k * 36}` + `q30,-24 60,0t60,0`.repeat(1) + "t60,0t60,0t60,0t60,0".slice(0, 0);
    welle = [0, 1, 2, 3].map(k => `M-545,${-66 + k * 44}q32,-30 64,0t64,0t64,0t64,0t64,0t64,0`).join("");
    this.abdruck.innerHTML = `<circle r="138" fill="none" stroke="${INK}" stroke-width="11"/><circle r="92" fill="none" stroke="${INK}" stroke-width="7"/><path d="M-70,-24h140M-70,24h140" stroke="${INK}" stroke-width="8"/><path d="M-46,0h20m14,0h24m14,0h20" stroke="${INK}" stroke-width="22"/>${strich(welle, 9)}${ausrufe(108, 122, 200, 340, 9, 8)}${ausrufe(108, 122, 20, 160, 9, 8)}`;
    // Stempel von vorn: Fuß, Hals, Griff
    this.stempel.innerHTML = `<rect x="-146" y="-46" width="292" height="46"/>` + rechteck(-160, -92, 320, 56, "url(#p25m-r)", 8) + rechteck(-40, -250, 80, 160, WEISS, 8) + rechteck(-86, -420, 172, 176, WEISS, 8) + strich("M-86,-372H86M-86,-292H86", 6);
  },
  zeige(f) {
    // Szene schrumpft und bekommt ihren Rand, dann schiebt sich der Umschlag darunter
    zeig(this.marke.lastElementChild, f > 14);
    const a = weg(f, 14, 34), b = weg(f, 56, 32), g = a <= 0 ? 1 : mische(mische(1, 0.56, a), 0.245, b), mx = mische(960, 1420, b), my = mische(mische(540, 470, a), 330, b), k = f - 112, bebt = k >= 0 && k < 12 ? 9 * Math.sin(k * 2.2) * (1 - k / 12) : 0;
    this.marke.setAttribute("transform", `translate(${r1(mx)} ${r1(my + bebt)}) rotate(${r1(mische(0, -4, a) + 6.5 * b)}) scale(${g.toFixed(4)}) translate(-960 -540)`);
    schiebe(this.brief, 210, mische(1130, 130, b) + bebt); zeig(this.brief, b > 0);
    // Stempel fährt herab, drückt, hebt ab
    const y = f < 112 ? mische(-60, 590, Math.pow(anteil(f, 96, 16), 2.2)) : mische(590, -80, weg(f, 122, 22));
    schiebe(this.stempel, 1180, y + bebt); zeig(this.stempel, f >= 96 && f < 146);
    zeig(this.abdruck, f >= 112); this.abdruck.setAttribute("transform", `translate(1180 ${r1(505 + bebt)}) rotate(-7)`);
  }
};

/* ---- 305 Sprechender Briefkopf ----------------------------------------- */
const p25Briefkopf = {
  n: 215, vorlage: { bild: "buero" },
  baue(svg, v, o) {
    // Schreiben 1000 × 1413, das Adressfenster 512 × 288 an der Stelle [84, 116]
    this.F = [84, 116, 512, 288];
    const [x, y, b, h] = this.F, D = 471;
    this.zeilen = [[84, 520, 480, 24], [84, 600, 832], [84, 648, 790], [84, 696, 820], [84, 744, 560], [84, 824, 832], [84, 872, 800], [84, 920, 700], [84, 1000, 820], [84, 1048, 832], [84, 1096, 420], [84, 1190, 250]];
    const bogen = (i, innen) => `<g class="d${i}"><rect width="1000" height="${D}" fill="${WEISS}"/>${innen}<path d="M0,0V${D}M1000,0V${D}${i === 0 ? "M0,0H1000" : ""}${i === 2 ? `M0,${D}H1000` : `M0,${D}h36M964,${D}h36`}" stroke="${INK}" stroke-width="6" stroke-linecap="square" fill="none"/></g>`;
    svg.innerHTML = grund("p25k-r", `<g><rect x="16" y="16" width="1000"/>${bogen(2, `<g class="z"></g>`)}${bogen(1, `<g class="z"></g>`)}${bogen(0, `<path d="M84,58h210" stroke="${INK}" stroke-width="18"/>${rechteck(836, 40, 80, 80, "url(#p25k-r)", 6)}<path d="M700,170h216M700,206h216M700,242h150M700,300h216" stroke="${INK}" stroke-width="9"/><svg x="${x}" y="${y}" width="${b}" height="${h}" viewBox="0 0 ${W} ${H}">${szene(o.bild, "p25k")}</svg><rect class="f" x="${x}" y="${y}" width="${b}" height="${h}" fill="none" stroke="${INK}"/>`)}<g class="u"></g></g>`);
    this.alles = svg.lastElementChild; this.d = [0, 1, 2].map(i => this.alles.querySelector(".d" + i)); this.z = [null, ...[1, 2].map(i => this.d[i].querySelector(".z"))]; this.rahmen = this.alles.querySelector(".f"); this.u = this.alles.querySelector(".u"); this.schatten = this.alles.firstElementChild;
    // Fensterumschlag: vorn ein Loch an der Stelle des Fensters
    const U = [-40, -34, 1080, 545];
    this.u.innerHTML = `<path d="M${U[0] + 16},${U[1] + 16}h${U[2]}v${U[3]}h${-U[2]}ZM${x - 14},${y - 14}v${h + 28}h${b + 28}v${-h - 28}Z" fill="${INK}" fill-rule="evenodd"/><path d="M${U[0]},${U[1]}h${U[2]}v${U[3]}h${-U[2]}ZM${x - 14},${y - 14}v${h + 28}h${b + 28}v${-h - 28}Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" fill-rule="evenodd"/>${rechteck(846, 10, 140, 110, "url(#p25k-r)", 6)}<path d="M${x - 8},${y - 8 + 2}h${b + 16}" stroke="${INK}" stroke-width="0"/>`;
    this.D = D;
  },
  zeige(f) {
    const [x, y, b] = this.F, D = this.D, sanft = t => t * t * (3 - 2 * t), u = sanft(anteil(f, 12, 46)), a1 = weg(f, 118, 18), a2 = weg(f, 136, 18), zu = weg(f, 160, 26), nah = weg(f, 186, 20);
    // Kamera fährt aus der Szene zurück, bis das ganze Schreiben zu sehen ist
    const z0 = W / b, g = Math.pow(z0, 1 - u) * Math.pow(0.7, u), z = mische(mische(g, 1.02, Math.max(a1, a2) * a2), 1.5, nah);
    const start = [-x * z0, -y * z0], ganz = [960 - 500 * 0.7, 540 - 706 * 0.7], klein = [960 - 500 * 1.02, 450 - 235 * 1.02], ende = [960 - 500 * 1.5, 478 - 235 * 1.5];
    // die Mitte des Fensters wandert mit dem Maß, damit die Fahrt gerade bleibt
    const m = (z0 - g) / (z0 - 0.7); let px = mische(start[0], ganz[0], m), py = mische(start[1], ganz[1], m);
    px = mische(mische(px, klein[0], a2), ende[0], nah); py = mische(mische(py, klein[1], a2), ende[1], nah);
    this.alles.setAttribute("transform", `translate(${r1(px)} ${r1(py)}) scale(${z.toFixed(4)})`);
    this.rahmen.setAttribute("stroke-width", r1(6 * Math.min(u * 3, 1))); zeig(this.rahmen, u > 0);
    // Zeilen schreiben sich, solange die Szene spricht
    for (const i of [1, 2]) { let d = "", dick = ""; this.zeilen.forEach(([zx, zy, l, w], k) => { if (Math.floor(zy / D) !== i) return; const t = anteil(f, 56 + k * 4.6, 7); if (t > 0) { const s = `M${zx},${zy - i * D}h${r1(l * t)}`; if (w) dick += s; else d += s; } }); setze(this.z[i], strich(d, 10) + strich(dick, 24)); }
    // Falten: das untere, dann das mittlere Drittel klappt nach hinten
    this.d[1].setAttribute("transform", `translate(0 ${D}) scale(1 ${Math.max(1 - a2, 0.001).toFixed(4)})`); zeig(this.d[1], a2 < 1);
    this.d[2].setAttribute("transform", `translate(0 ${2 * D}) scale(1 ${Math.max(1 - a1, 0.001).toFixed(4)})`); zeig(this.d[2], a1 < 1);
    this.schatten.setAttribute("height", r1(D * (a2 > 0 ? 2 - a2 : 3 - a1)));
    // Umschlag schiebt sich von rechts darüber
    schiebe(this.u, 1500 * (1 - zu), 0); zeig(this.u, zu > 0);
  }
};

/* ---- 306 Lochung -------------------------------------------------------- */
const p25Lochung = {
  n: 225, vorlage: { bild: "keller" },
  baue(svg, v, o) {
    svg.innerHTML = grund("p25o-r", `<g></g><g>${blattmit(o.bild, "p25o")}<g></g></g><g></g><g></g><g></g><g></g>`);
    [this.ordner, this.blatt, this.ringe, this.konfetti, this.locher, this.deckel] = [...svg.children].slice(2);
    this.loch = this.blatt.lastElementChild;
    this.L = [[92, 330], [92, 750]];                              // Löcher im Maß der Szene
    // Locher von oben: Körper, Hebel, zwei Stempel
    this.locher.innerHTML = `<rect x="-212" y="-296" width="330" height="620"/>` + rechteck(-230, -310, 330, 620, "url(#p25o-r)", 7) + `<g>${rechteck(-206, -262, 190, 524, WEISS, 7)}${strich("M-176,-262V262M-46,-262V262", 5)}</g>` + [-155, 155].map(y => rechteck(-10, y - 44, 92, 88, WEISS, 6) + `<circle cx="36" cy="${y}" r="26" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`).join("");
    this.hebel = this.locher.children[2]; this.st = [...this.locher.querySelectorAll("circle")];
    // Offener Ordner: Rücken und hinterer Deckel
    this.ordner.innerHTML = `<rect x="18" y="18" width="1590" height="880"/>` + rechteck(0, 0, 1590, 880, "url(#p25o-r)", 8) + rechteck(0, 0, 120, 880, WEISS, 8);
    this.deckel.innerHTML = rechteck(0, 0, 1590, 880, WEISS, 8) + `<g>${rechteck(560, 250, 520, 300, PAPIER, 7)}${strich("M620,330h400M620,400h400M620,470h240", 12)}${rechteck(0, 0, 90, 880, "url(#p25o-r)", 8)}</g>`;
  },
  zeige(f) {
    const a = weg(f, 12, 26), b = weg(f, 104, 32), g = mische(1, 0.74, a), px = mische(mische(0, 300, a), 344, b), py = mische(mische(0, 96, a), 100, b), k = f - 64, bebt = k >= 0 && k < 10 ? 8 * Math.sin(k * 2.3) * (1 - k / 10) : 0;
    zeig(this.blatt.children[2], a > 0);
    this.blatt.setAttribute("transform", `translate(${r1(px + bebt)} ${r1(py)}) scale(${g.toFixed(4)})`);
    // Locher greift über den Rand, drückt, zieht sich zurück
    const L = this.L.map(([x, y]) => [mische(0, 300, a) + x * g, mische(0, 96, a) + y * g]), da = weg(f, 40, 18) - weg(f, 80, 18), druck = f >= 60 && f < 74 ? Math.sin(Math.min((f - 60) / 8, 1) * Math.PI / 2) * (f < 70 ? 1 : (74 - f) / 4) : 0;
    schiebe(this.locher, mische(-420, L[0][0] - 36, da) + bebt, (L[0][1] + L[1][1]) / 2); zeig(this.locher, da > 0.001);
    this.hebel.setAttribute("transform", `translate(${r1(20 * druck)} 0) scale(${(1 - 0.05 * druck).toFixed(3)})`); this.st.forEach(c => { c.setAttribute("fill", druck > 0.5 ? INK : WEISS); });
    // Löcher und die beiden runden Schnipsel
    const grundton = b > 0.02 ? "url(#p25o-r)" : PAPIER;
    setze(this.loch, f >= 66 ? this.L.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="35" fill="${grundton}" stroke="${INK}" stroke-width="9"/>`).join("") : "");
    let s = ""; if (f >= 84 && f < 122) L.forEach(([x, y], i) => { const t = f - 84 - i * 4; if (t > 0) s += `<ellipse cx="${r1(x - 7 * t)}" cy="${r1(y - 9 * t + 1.15 * t * t)}" rx="26" ry="${r1(4 + 22 * Math.abs(Math.cos(t * 0.35)))}" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`; }); setze(this.konfetti, s);
    // Ordner fährt unter das Blatt, die Bügel schließen sich
    schiebe(this.ordner, mische(-1700, 196, b), 60); zeig(this.ordner, b > 0);
    const r = weg(f, 140, 12), zu = haus(anteil(f, 164, 32)); let q = "";
    if (b >= 0.98) for (const [x, y] of this.L) { const X = 344 + x * 0.74, Y = 100 + y * 0.74, A = 256; q += `<path d="M${A},${r1(Y)}A${r1((X - A) / 2)},${r1((X - A) / 2 * 0.95)} 0 0 1 ${r1(X)},${r1(Y)}" pathLength="1" stroke-dasharray="${r.toFixed(3)} 2" fill="none" stroke="${INK}" stroke-width="22"/><path d="M${A},${r1(Y)}A${r1((X - A) / 2)},${r1((X - A) / 2 * 0.95)} 0 0 1 ${r1(X)},${r1(Y)}" pathLength="1" stroke-dasharray="${r.toFixed(3)} 2" fill="none" stroke="${WEISS}" stroke-width="10"/><circle cx="${A}" cy="${r1(Y)}" r="15"/>`; }
    setze(this.ringe, q);
    // Deckel klappt über das Blatt: erst von innen (links), dann von außen
    const w = Math.cos(Math.PI * (1 - zu)); zeig(this.deckel, zu > 0); zeig(this.deckel.lastElementChild, w > 0);
    this.deckel.setAttribute("transform", `translate(196 60) skewY(${r1(-9 * Math.sin(Math.PI * zu))}) scale(${(Math.abs(w) < 0.01 ? 0.01 : w).toFixed(4)} 1)`);
  }
};

/* ---- 307 Durchgestrichen ------------------------------------------------ */
const p25Strich = {
  n: 210, vorlage: { bild: "p25-falsch", zu: "p25-richtig" },
  baue(svg, v, o) {
    // Schwung der zweiten Zeichnung: in breiten Zügen hin und her
    const p = [[-80, -40]]; for (let i = 0; i < 9; i++) p.push(i % 2 ? [-80, 70 + i * 130] : [2000, i * 130]);
    this.w = dicht(p, 60);
    svg.innerHTML = grund("p25d-r", `<defs><mask id="p25d-m" maskUnits="userSpaceOnUse" x="-200" y="-200" width="2400" height="1500"><path fill="none" stroke="#fff" stroke-width="250" stroke-linejoin="round"/></mask></defs><g>${blattmit(o.bild, "p25d")}<path fill="none" stroke="${INK}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/></g><g><rect width="1400" height="${H}" fill="${PAPIER}"/><svg width="1400" height="${H}" viewBox="260 0 1400 ${H}"><g mask="url(#p25d-m)">${szene(o.zu, "p25e")}</g></svg><rect width="1400" height="${H}" fill="none" stroke="${INK}" stroke-width="10"/></g><g>${rechteck(-58, -58, 116, 116, GRUEN, 8)}${haken(0, 6, 76, 17)}</g><g>${bleistift("p25d-r")}</g>`);
    [this.a, this.b, this.haken, this.st] = [...svg.children].slice(3); this.linie = this.a.lastElementChild; this.maske = svg.querySelector("mask path");
    // Strich mit etwas Schwung: hin, zurück
    const q = [[340, 700], [600, 640], [980, 520], [1380, 410], [1570, 350], [1500, 440], [1180, 570], [760, 690], [440, 780]];
    this.q = []; for (let i = 0; i < q.length - 1; i++) for (let j = 0; j < 8; j++) { const t = j / 8, [a, b, c, d] = [q[Math.max(i - 1, 0)], q[i], q[i + 1], q[Math.min(i + 2, q.length - 1)]]; this.q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); }
  },
  zeige(f) {
    const u = anteil(f, 26, 26), r = weg(f, 64, 28), B = 0.645, BL = 1400, g = mische(1, B, r), px = 40 * r, y0 = 190, py = y0 * r, bx = W - 40 - BL * B, br = mische(W, BL, r), v = anteil(f, 100, 62), ux = u * u * (3 - 2 * u);
    const z = zugbis(this.q, ux); this.linie.setAttribute("d", u > 0 ? z.d : ""); zeig(this.linie, u > 0);
    zeig(this.a.children[2], r > 0);
    { const [e, v, k, l] = this.a.children; for (const x of [e, v, k]) x.setAttribute("width", r1(br)); v.setAttribute("viewBox", `${r1((W - br) / 2)} 0 ${r1(br)} ${H}`); l.setAttribute("transform", `translate(${r1((br - W) / 2)} 0)`); }
    zeig(this.haken, f >= 176); this.haken.setAttribute("transform", `translate(${bx + BL * B - 30} ${y0 + 6}) scale(${(haus(anteil(f, 176, 10)) + wippe(f, 182, 14, 0.12)).toFixed(3)})`);
    this.a.setAttribute("transform", `translate(${r1(px)} ${r1(py)}) scale(${g.toFixed(4)})`);
    const w = zugbis(this.w, v); this.maske.setAttribute("d", v > 0 ? w.d : "M-900,-900h1"); this.b.setAttribute("transform", `translate(${r1(mische(1980, bx, r))} ${y0}) scale(${B})`); zeig(this.b, r > 0);
    // Bleistift folgt erst dem Strich, dann der neuen Zeichnung
    let s; const weit = [2500, 1300];
    if (f < 64) { const an = weg(f, 12, 14); s = [mische(weit[0], this.q[0][0], an), mische(weit[1], this.q[0][1], an)]; if (u > 0) s = z.s; if (u >= 1) { const q = weg(f, 52, 14); s = [mische(z.s[0], 1200, q), mische(z.s[1], 860, q)]; } }
    else { const an = weg(f, 86, 14), aus = weg(f, 164, 18), t = [bx + Math.min(Math.max(w.s[0] - 260, 0), BL) * B, y0 + Math.min(Math.max(w.s[1], 0), H) * B]; s = [mische(mische(1200, t[0], an), weit[0], aus), mische(mische(860, t[1], an), weit[1], aus)]; }
    this.st.setAttribute("transform", `translate(${r1(s[0])} ${r1(s[1])}) rotate(${r1(-48 + 5 * Math.sin(f * 0.6) * (u > 0 && u < 1 || v > 0 && v < 1 ? 1 : 0))}) scale(1.15)`);
  }
};

/* ---- 308 Randnotiz ------------------------------------------------------ */
const p25Randnotiz = {
  n: 235,
  baue(svg) {
    const s = this.s = MASS["p25-tueren"].s;
    svg.innerHTML = grund("p25n-r", `<g transform="translate(-20 128)">${szene("p25-tueren", "p25n")}</g><g class="notiz" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"></g><path d="M1560,0V1080M1578,0V1080" stroke="${INK}" stroke-width="4"/><g></g><g>${schreibhand}</g>`);
    svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    [this.notiz, , this.gruen, this.hand] = [...svg.children].slice(3);
    const w = this.w = weltIn(svg), t1 = ding(svg, "tuer1"), [ox, oy] = versatz(w); this.o = [ox - 20, oy + 128];
    // Wand mit zwei Türen; hinter der zweiten liegt ein dunkler Raum
    const P = (...q) => ecken(q.map(x => ipw(...x, s)));
    neu(w, kasten(0.8, 0, 0, 0.16, 7, 104, s, "url(#p25n-r)", WEISS, WEISS, 4), t1);
    this.zu = ding(svg, "tuer2");
    const h = document.createElementNS(NS, "g"); h.innerHTML = szene("p25-tueren-offen", "p25o2"); this.auf = neu(w, `<polygon points="${P([1, 4.52, 0], [1, 5.78, 0], [1, 5.78, 78], [1, 4.52, 78])}" fill="url(#p25n-r)"/>` + ding(h, "tuer2").outerHTML);
    neu(w, `<clipPath id="p25n-tuer"><polygon points="${P([1, 4.6, 0], [1, 5.7, 0], [1, 5.7, 76], [1, 4.6, 76])}"/></clipPath>`);
    this.fig = neu(w, "<g></g>"); w.insertBefore(this.fig, this.auf.nextSibling);
    const B = (...q) => { const p = ipw(...q, s); return [p[0] + this.o[0], p[1] + this.o[1]]; }, m = B(1, 1.75, 46), n = B(1, 5.15, 0);
    // Was geschrieben wird: Kreuz über der falschen Tür, Pfeil zur richtigen
    const k = 78, pf = [B(2.0, 2.9, 0), B(2.7, 3.6, 0), B(2.9, 4.4, 0), B(2.3, 5.0, 0), B(1.5, 5.2, 0)], z = pf[4], fein = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { const t = j / 8, [a, b, c, d] = [pf[Math.max(i - 1, 0)], pf[i], pf[i + 1], pf[Math.min(i + 2, 4)]]; fein.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); } fein.push(z);
    this.z = [[30, 9, [[m[0] - k * 0.7, m[1] - k], [m[0] + k * 0.7, m[1] + k]]], [43, 9, [[m[0] + k * 0.7, m[1] - k * 1.1], [m[0] - k * 0.7, m[1] + k * 0.9]]], [66, 22, fein], [92, 8, [[z[0] + 52, z[1] - 26], z, [z[0] + 40, z[1] + 38]]]];
    this.z = this.z.map(([a, d, p]) => [a, d, dicht(p)]);
    this.wurzel = B(1, 5.15, 118);
  },
  zeige(f) {
    const s = this.s, Z = 1.6;
    let d = "", o = [2100, 700], vor = [2100, 700], vorEnde = 12;
    // Die Hand kommt vom Rand, schreibt Zug um Zug und zieht sich zurück
    for (const [ab, n, p] of this.z) {
      if (f >= vorEnde) { const u = weg(f, vorEnde, ab - vorEnde); o = [mische(vor[0], p[0][0], u), mische(vor[1], p[0][1], u) - 20 * Math.sin(Math.PI * u)]; }
      if (f >= ab) { const q = zugbis(p, anteil(f, ab, n)); d += q.d; o = q.s; }
      vor = p[p.length - 1]; vorEnde = ab + n;
    }
    // zuletzt das Häkchen an der richtigen Tür
    const [hx, hy] = this.wurzel, h = anteil(f, 112, 10), q = [[hx - 36, hy], [hx - 10, hy + 26], [hx + 42, hy - 34]];
    if (f >= 100) { const u = weg(f, 100, 12); o = [mische(vor[0], q[0][0], u), mische(vor[1], q[0][1], u)]; }
    let g = ""; if (h > 0) { const e = zugbis(dicht(q), h); o = e.s; g = rechteck(hx - 62, hy - 60, 124, 112, GRUEN, 6) + strich(e.d, 16); }
    if (f >= 124) { const u = weg(f, 124, 22); o = [mische(q[2][0], 2100, u), mische(q[2][1], 700, u)]; }
    this.notiz.innerHTML = d ? `<path d="${d}"/>` : ""; setze(this.gruen, g); schiebe(this.hand, o[0], o[1], " scale(0.72)");
    // Figur: geht auf die falsche Tür zu, stutzt, liest, geht zur richtigen und hindurch
    const lauf = 0.052, a = f - 6, r0 = 5.7, r = r0 - lauf * Math.min(Math.max(a, 0), 54), quer = Math.min(Math.max(f - 122, 0) * lauf, 3.4), Q = 122 + Math.ceil(3.4 / lauf), rein = Math.max(f - Q - 6, 0) * lauf, T = u => u * 33.94 * s / (SCHRITT * Z) * 12;
    let b, i = 0; const ort = [r - rein, 1.75 + quer];
    if (f < 6) b = "steht"; else if (f < 60) { b = "geht"; i = T(r0 - r) % 12; } else if (f < 64) { b = "steht"; i = f < 62 ? 1 : 2; } else if (f < 112) { b = "schaut"; i = f < 88 ? 1 : 0; if (f >= 72 && f < 86) { b = "zuckt"; i = (f - 72) / 2; } }
    else if (f < 122) { b = "schaut"; i = 2; } else if (f < Q) { b = "quer"; i = T(quer) % 12; } else if (f < Q + 6) { b = "steht"; i = f < Q + 3 ? 1 : 0; } else { b = "geht"; i = T(rein) % 12; }
    const p = ipw(ort[0], ort[1], 0, s), drin = ort[0] < 1.15;
    setze(this.fig.firstChild, figur("notiz", b, i, 1.6)); schiebe(this.fig.firstChild, p[0], p[1]);
    if (drin) this.fig.setAttribute("clip-path", "url(#p25n-tuer)"); else this.fig.removeAttribute("clip-path");
    zeig(this.fig, ort[0] > -1.2); zeig(this.zu, f < Q - 8); zeig(this.auf, f >= Q - 8);
  }
};

/* ---- 309 Büroklammer ---------------------------------------------------- */
const p25Klammer = {
  n: 240, vorlage: { bild: "p25-wohnen", zu: "p25-amt" },
  baue(svg, v, o) {
    const draht = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="16" stroke-linecap="round"/>`;
    // Klammer: die innere Zunge liegt vorn, der Rest hinter den Blättern
    svg.innerHTML = grund("p25c-r", `<g>${draht("M-34,150V52A52,52 0 0 1 70,52V300A70,70 0 0 1 -70,300V150")}</g><g>${blattmit(o.zu, "p25c")}</g><g>${blattmit(o.bild, "p25b")}</g><g>${draht("M34,140V262A34,34 0 0 1 -34,262V100")}</g>`);
    [this.hinten, this.b, this.a, this.vorn] = [...svg.children].slice(2);
    // Im Muster leben beide Szenen: zwei Personen, die sich nach dem Heften sehen
    this.f = [[this.a, o.bild, "p25-wohnen", "klammer-a", [4.6, 4.6]], [this.b, o.zu, "p25-amt", "klammer-b", [6.6, 6.6]]].map(([g, n, soll, k, ort]) => { if (n !== soll) return null; const w = weltIn(g), e = neu(w, "<g></g>").firstChild, p = ipw(...ort, 0, MASS[n].s); schiebe(e, p[0], p[1]); return [e, k]; });
  },
  zeige(f) {
    const r = weg(f, 10, 26), G = 0.655, BL = 1400, g = mische(1, G, r), br = mische(W, BL, r), ein = weg(f, 40, 22), k = weg(f, 70, 26), ruck = wippe(f, 92, 18, 7), y = 178, xa = 56, xb = W - 56 - BL * G;
    zeig(this.a.children[2], r > 0);
    // Aus dem breiten Bild wird ein schmaleres Blatt um dieselbe Mitte
    for (const [e, q] of [[this.a, br], [this.b, BL]]) { const [s, v, k] = e.children; s.setAttribute("width", r1(q)); k.setAttribute("width", r1(q)); v.setAttribute("width", r1(q)); v.setAttribute("viewBox", `${r1((W - q) / 2)} 0 ${r1(q)} ${H}`); }
    const los = 1 - k;                                           // bis zum Heften liegt das zweite Blatt noch schräg
    this.a.setAttribute("transform", `translate(${r1(xa * r)} ${r1(y * r + ruck)}) scale(${g.toFixed(4)}) rotate(${r1(-1.5 * r * los)})`);
    this.b.setAttribute("transform", `translate(${r1(mische(2060, xb, ein))} ${r1(y + 22 * los + ruck)}) scale(${G}) rotate(${r1(3 * los)})`); zeig(this.b, ein > 0);
    const kl = `translate(${r1((xa + BL * G + xb) / 2)} ${r1(mische(-460, y - 96, k) + ruck)}) scale(1.05)`;
    for (const e of [this.hinten, this.vorn]) { e.setAttribute("transform", kl); zeig(e, k > 0); }
    const wer = [["steht", 0], ["steht", 0]];
    if (f >= 100 && f < 112) { wer[0] = ["staunt", 0]; wer[1] = ["staunt", 0]; }
    if (f >= 112 && f < 160) for (const i of [0, 1]) { const t = f - 112 - i * 8; wer[i] = t < 0 ? ["staunt", 0] : ["winkt", t < 10 ? t / 2 : t > 38 ? Math.max(48 - t, 0) / 2 : 3.5 + Math.sin(t * 0.7) * 1.4]; }
    if (f >= 160 && f < 200) { const t = f - 160; wer[0] = ["redet", t < 8 ? t / 2 : 4 + Math.round(4 * Math.abs(Math.sin((t - 8) * 0.12)))]; wer[1] = ["hoert", t / 2]; }
    if (f >= 200) { const t = f - 200; wer[0] = ["steht", 0]; wer[1] = ["redet", t < 26 ? t / 2 : (36 - t) / 2]; }
    this.f.forEach((e, i) => { if (e) setze(e[0], figur(e[1], wer[i][0], wer[i][1], 1.5)); });
  }
};

/* ---- 310 Eselsohr ------------------------------------------------------- */
const p25Eselsohr = {
  n: 190, vorlage: { bild: "tal", zu: "keller" },
  baue(svg, v, o) {
    svg.innerHTML = grund("p25h-r", `<defs><clipPath id="p25h-c"><polygon/></clipPath></defs><g transform="translate(1235 -14) scale(0.36)">${szene(o.zu, "p25h")}</g><g clip-path="url(#p25h-c)">${szene(o.bild, "p25i")}</g><g></g>`);
    this.c = svg.querySelector("clipPath polygon"); this.ohr = svg.lastElementChild;
  },
  zeige(f) {
    // Die Ecke hebt sich, blinzelt zweimal und klappt dann weit auf; zum Schluss legt sie sich wieder an
    const k = Math.max(0.36 * weg(f, 14, 14) - 0.3 * weg(f, 32, 9), 0) + 0.34 * weg(f, 44, 12) - 0.3 * weg(f, 60, 9) + 0.9 * weg(f, 74, 24) + 0.03 * Math.sin(Math.max(f - 100, 0) / 22 * Math.PI) * (f >= 100 && f < 144 ? 1 : 0) - weg(f, 150, 24);
    const a = 880 * k, b = 590 * k;
    this.c.setAttribute("points", ecken(k > 0.004 ? [[0, 0], [W - a, 0], [W, b], [W, H], [0, H]] : [[0, 0], [W, 0], [W, H], [0, H]]));
    if (k <= 0.004) { setze(this.ohr, ""); return; }
    // Spiegelbild der Ecke an der Knickkante, etwas angehoben
    const p = [W - a, 0], q = [W, b], n = [b, -a], l = Math.hypot(...n), e = [n[0] / l, n[1] / l], d = (W - p[0]) * e[0] + (0 - p[1]) * e[1], s = [W - 2 * d * e[0] * 0.94, -2 * d * e[1] * 0.94];
    const t = 14 + 14 * k;
    setze(this.ohr, `<polygon points="${ecken([p, q, [s[0] - t, s[1] + t * 1.3]])}"/>` + vieleck([p, q, s], "url(#p25h-r)", 7) + strich(`M${ecken([p])}L${ecken([q])}`, 9));
  }
};

/* ---- 311 Kohlepapier ---------------------------------------------------- */
const p25Kohle = {
  n: 270,
  baue(svg) {
    const s = this.s = 2.15, A = 13, B = 4.4, X = 960 - (A - B) * 12 * s, Y = [132, 330, 606];
    const P = (y, ...q) => ecken(q.map(x => { const p = ipw(...x, s); return [p[0] + X, p[1] + y]; })), blattl = (y, farbe) => `<polygon points="${P(y + 12, [0, 0, 0], [A, 0, 0], [A, B, 0], [0, B, 0])}"/>` + `<polygon points="${P(y, [0, 0, 0], [A, 0, 0], [A, B, 0], [0, B, 0])}" fill="${farbe}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    // Drei Lagen, an den Ecken mit gestrichelten Linien verbunden
    let eck = ""; for (const q of [[0, B, 0], [A, 0, 0], [A, B, 0]]) { const p = ipw(...q, s); eck += `M${r1(p[0] + X)},${r1(p[1] + Y[0])}V${r1(p[1] + Y[2])}`; }
    const d = (n, r, l, z, y, g = s / 4) => { const p = ipw(r, l, z, s); return `<g transform="translate(${r1(p[0] + X)} ${r1(p[1] + y)}) scale(${g})">${stueck(n, "p25x-r")}</g>`; };
    const eng = `<pattern id="p25x-k" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#fff"/><path d="M0,9L9,0M-2,2L2,-2M7,11L11,7" stroke="#000" stroke-width="2.6"/></pattern>`;
    svg.innerHTML = grund("p25x-r", `<defs>${eng}</defs><path d="${eck}" stroke="${INK}" stroke-width="3" stroke-dasharray="10 9"/>${blattl(Y[2], WEISS)}<g>${d("wohnhaus", 1.2, 0.5, 0, Y[2], 0.86)}${d("baum-klein", 3.4, 0.7, 0, Y[2], 1.02)}${d("wohnhaus", 4.7, 0.5, 0, Y[2], 0.86)}${d("wohnhaus", 7.4, 0.5, 0, Y[2], 0.86)}${d("baum-klein", 9.6, 0.7, 0, Y[2], 1.02)}${d("baum-klein", 11.4, 0.7, 0, Y[2], 1.02)}</g><g></g><g></g>${blattl(Y[1], "url(#p25x-k)")}<g></g>${blattl(Y[0], WEISS)}<g>${d("tisch", 1.0, 0.5, 0, Y[0])}${d("bildschirm", 1.7, 0.55, 24, Y[0])}${d("stuhl", 5.6, 0.6, 0, Y[0])}${d("stuhl", 7.0, 0.6, 0, Y[0])}${d("eingangstuer", 9.6, 0.3, 0, Y[0])}</g><g></g>`);
    const g = [...svg.children].filter(x => x.tagName === "g"); [, this.spur, this.geist, this.druck, , this.fig] = g;
    this.ort = (y, r, l) => { const p = ipw(r, l, 0, s); return [p[0] + X, p[1] + y]; }; this.Y = Y;
  },
  zeige(f) {
    const Z = 1.6, L = 3.3, r0 = 1.2, v = 0.055, ab = 12, bis = 190, t = Math.min(Math.max(f - ab, 0), bis - ab), r = r0 + v * t, geht = f >= ab && f < bis, S = 33.94 * this.s / (SCHRITT * Z);
    let n = "steht", i = 0;
    if (geht) { n = "geht"; i = v * t * S * 12 % 12; } else if (f >= bis + 6) { const k = f - bis - 6; n = "winkt"; i = k < 12 ? k / 2 : 4.4 + 1.3 * Math.sin(k * 0.6); }
    const b = figur("kohle", n, i, 1.6), o = this.ort(this.Y[0], r, L), u = this.ort(this.Y[2], r, L);
    setze(this.fig, b); schiebe(this.fig, ...o);
    // Durchschlag: dieselbe Bewegung, nur gestrichelt und dünn
    const k = "g" + n + Math.floor(i); if (this.gk !== k) { this.gk = k; this.geist.innerHTML = figur("kohle", n, i, 0.95).replace(/stroke-linecap="round"/g, "").replace(/<path /g, '<path stroke-dasharray="7 5" '); }
    schiebe(this.geist, ...u);
    // Schritte drücken durch: Delle in der Kohle, Spur auf dem unteren Blatt
    const w = 0.5 / S, m = Math.floor(v * t / w); let sp = "", dr = "";
    for (let j = 0; j <= m; j++) { const rr = r0 + j * w, q = this.ort(this.Y[2], rr, L + (j % 2 ? 0.24 : -0.12)); sp += `<ellipse cx="${r1(q[0])}" cy="${r1(q[1])}" rx="13" ry="7" transform="rotate(26 ${r1(q[0])} ${r1(q[1])})"/>`; }
    if (geht) { const e = this.ort(this.Y[1], r0 + m * w, L + (m % 2 ? 0.24 : -0.12)), a = (v * t / w) % 1; for (const g of [0.4, 1]) dr += `<ellipse cx="${r1(e[0])}" cy="${r1(e[1])}" rx="${r1(20 + 46 * a * g)}" ry="${r1(10 + 23 * a * g)}" fill="${g === 0.4 ? WEISS : "none"}" stroke="${INK}" stroke-width="5"/>`; }
    setze(this.spur, `<g fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="5 4">${sp}</g>`); this.druck.innerHTML = geht ? dr.split("/>").reverse().join("/>").replace(/^\/>/, "") + "/>" : "";
  }
};
Object.assign(EFFEKTE, { p25Lauf, p25Gegner, p25Irrgarten, p25Zeitung, p25Briefmarke, p25Briefkopf, p25Lochung, p25Strich, p25Randnotiz, p25Klammer, p25Eselsohr, p25Kohle });
}
