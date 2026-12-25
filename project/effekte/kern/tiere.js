/* Tiere von vorn für die Motive: Schwein und Elefant, dazu ein Auge für jedes Tier (TIERE.md, Miene).
   Alles ist aus den Angaben gerechnet, Striche stehen im Maß der Zeichnung. Den Hund zeichnet scripts/build-tiere.py. */

/* Weicher Zug durch Punkte (Catmull-Rom), offen oder geschlossen */
function tierkurve(p, zu) {
  const n = p.length, q = i => zu ? p[(i + n) % n] : p[Math.min(Math.max(i, 0), n - 1)];
  let d = "M" + ecken([p[0]]);
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    d += "C" + ecken([[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]);
  }
  return d + (zu ? "Z" : "");
}
const tierflaeche = (d, w, farbe = WEISS) => `<path d="${d}" fill="${farbe}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const tierlinie = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;

/* Mienen: lid 0 offen … 1 zu, froh 0 … 1 (das Auge lacht), weit (Größe), pupille (Größe), braue (Hub), schraeg (Neigung der Braue,
   positiv: innen hoch, besorgt), mund −1 besorgt … 1 lacht, auf 0 … 1 Mund offen. Dieselben Namen wie in scripts/build-tiere.py */
const TIERMIENEN = {
  offen: { lid: 0, froh: 0, weit: 1, pupille: 1, braue: 0, schraeg: 0, mund: 0.45, auf: 0 },
  zu: { lid: 1, froh: 0, weit: 1, pupille: 1, braue: 0, schraeg: 0, mund: 0.35, auf: 0 },
  froh: { lid: 0, froh: 1, weit: 1, pupille: 1, braue: 0.5, schraeg: 0.2, mund: 1, auf: 0.6 },
  staunt: { lid: 0, froh: 0, weit: 1.3, pupille: 0.62, braue: 1, schraeg: 0.35, mund: -0.1, auf: 1 },
  muede: { lid: 0.56, froh: 0, weit: 1, pupille: 1, braue: -0.2, schraeg: 0.3, mund: -0.15, auf: 0 },
  skeptisch: { lid: 0.42, froh: 0, weit: 1, pupille: 1, braue: 0.1, schraeg: -0.45, mund: -0.35, auf: 0 }
};
/* Miene zwischen zwei Namen (u 0 … 1); beim Wechsel zum lachenden Auge ist es in der Mitte zu */
function tiermiene(a, b = a, u = 1) {
  const x = TIERMIENEN[a], y = TIERMIENEN[b], m = {};
  for (const k in x) m[k] = mische(x[k], y[k], u);
  if (x.froh !== y.froh) { m.lid = Math.max(m.lid, 1 - Math.abs(2 * u - 1)); m.froh = u < 0.5 ? x.froh : y.froh; }
  return m;
}
/* Blinzeln: Deckung des Lids in Bild f, alle takt Bilder, 6 Bilder lang */
const tierblinzeln = (f, takt = 96, erst = 40) => { const c = ((f - erst) % takt + takt) % takt; return c < 6 ? [0.5, 1, 1, 1, 0.6, 0.2][Math.floor(c)] : 0; };

/* Ein Auge: Mitte (x, y), Halbmesser r, m eine Miene, blick [−1 … 1, −1 … 1], zu das Blinzeln, w der Strich, farbe das Lid */
function tierauge(x, y, r, m = TIERMIENEN.offen, blick = [0, 0], zu = 0, w = 4, farbe = WEISS) {
  const R = r * m.weit, lid = Math.max(m.lid, zu);
  if (m.froh > 0.5 && lid < 0.9) return tierlinie(`M${ecken([[x - r, y + r * 0.45]])}Q${ecken([[x, y - r * 1.25], [x + r, y + r * 0.45]])}`, w * 1.35);
  if (lid >= 0.9) return tierlinie(`M${ecken([[x - r, y]])}Q${ecken([[x, y + r * 0.95], [x + r, y]])}`, w * 1.35);
  const p = r * 0.56 * m.pupille, l = Math.hypot(...blick), k = (R - p - w * 0.6) * (l > 1 ? 1 / l : 1), px = x + blick[0] * k, py = y + blick[1] * k;
  let s = `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(R)}" fill="${WEISS}" stroke="${INK}" stroke-width="${w}"/><circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(p)}"/>`
    + `<circle cx="${r1(px - p * 0.32)}" cy="${r1(py - p * 0.36)}" r="${r1(p * 0.3)}" fill="${WEISS}"/>`;
  if (lid > 0.03) {
    const h = -R + 2 * R * lid, b = Math.sqrt(Math.max(R * R - h * h, 0));
    s += tierflaeche(`M${ecken([[x - b, y + h]])}A${r1(R)},${r1(R)} 0 ${h > 0 ? 1 : 0} 1 ${ecken([[x + b, y + h]])}Q${ecken([[x, y + h + R * 0.22], [x - b, y + h]])}Z`, w, farbe);
  }
  return s;
}
/* Braue über einem Auge; q −1 links, 1 rechts */
const tierbraue = (x, y, b, m, q, w) => { const h = -m.braue * b * 0.55, n = m.schraeg * b * 0.5; return tierlinie(`M${ecken([[x - q * b * 0.75, y + h - n]])}Q${ecken([[x, y + h - b * 0.32], [x + q * b * 0.75, y + h + n * 0.7]])}`, w); };

/* Sparschwein von vorn, Mitte des Leibs bei (0, 0), 276 breit, Füße bei y = 130.
   o: miene (aus tiermiene), blick, zu (Blinzeln), ohr (−1 … 1, Ausschlag der Ohren), schwanz (Grad), farbe, w (Umriss) */
function schwein(o = {}) {
  const { miene: m = TIERMIENEN.offen, blick = [0, 0], zu = 0, ohr = 0, schwanz = 0, farbe: F = WEISS, w = 5 } = o, fein = w * 0.72;
  const bx = blick[0] * 7, by = blick[1] * 5;       // das Gesicht wandert mit dem Blick
  // Ringelschwanz, dahinter die Hinterbeine
  let s = `<g transform="rotate(${r1(schwanz)} 122 4)">` + tierlinie("M118,8C140,10 158,-4 154,-22C150,-38 130,-34 134,-18C138,-2 166,-6 172,-28", w * 1.15) + "</g>";
  s += [-1, 1].map(q => tierflaeche(`M${q * 34},84L${q * 36},116Q${q * 48},122 ${q * 62},116L${q * 66},80Z`, w, F)).join("");
  // Vorderbeine: nach unten schmaler, mit gespaltener Klaue
  s += [-1, 1].map(q => tierflaeche(tierkurve([[q * 54, 60], [q * 60, 100], [q * 59, 124], [q * 66, 131], [q * 79, 128], [q * 92, 131], [q * 100, 123], [q * 104, 98], [q * 116, 58]]), w, F) + tierlinie(`M${q * 79},128Q${q * 81},118 ${q * 78},112`, fein)).join("");
  // Leib: oben schmaler, unten schwer
  s += tierflaeche(tierkurve([[0, -104], [54, -98], [100, -68], [130, -20], [138, 32], [116, 78], [66, 102], [0, 108], [-66, 102], [-116, 78], [-138, 32], [-130, -20], [-100, -68], [-54, -98]], true), w, F);
  // Ohren: links steht es, rechts ist die Spitze umgeklappt
  const o1 = 5 * ohr, o2 = 8 * ohr;
  s += `<g transform="rotate(${r1(-o1)} -78 -76)">` + tierflaeche(tierkurve([[-104, -58], [-124, -92], [-126, -140], [-120, -146], [-82, -128], [-48, -94]]), w, F) + tierlinie("M-102,-78C-110,-96 -112,-112 -110,-124", fein) + "</g>";
  s += `<g transform="rotate(${r1(o2)} 78 -76)">` + tierflaeche(tierkurve([[46, -95], [74, -126], [104, -138], [122, -124], [118, -92], [102, -60]]), w, F)
    + tierflaeche(tierkurve([[78, -129], [104, -138], [126, -122], [136, -92], [130, -82], [112, -94], [92, -112], [78, -129]]), w, F) + "</g>";
  // Schlitz für die Münze, liegt auf der Wölbung
  s += `<path d="M-34,-88Q0,-98 34,-88L33,-80Q0,-90 -33,-80Z"/>`;
  // Augen dicht über dem Rüssel, das rechte etwas größer; Brauen
  const ex = 46;
  s += tierauge(-ex + bx * 0.7, -32 + by * 0.7, 17, m, blick, zu, fein, F) + tierauge(ex + bx * 0.7, -34 + by * 0.7, 19, m, blick, zu, fein, F);
  s += tierbraue(-ex + bx * 0.7, -61 + by * 0.5, 17, m, -1, fein * 1.2) + tierbraue(ex + bx * 0.7, -65 + by * 0.5, 19, m, 1, fein * 1.2);
  // Mund unter dem Rüssel, ein Winkel höher als der andere; offen mit Zunge
  const mx = bx * 0.8, my = 70 + by * 0.5, br = 34 + 8 * Math.max(m.mund, 0) - 12 * m.auf * (1 - Math.max(m.mund, 0)), tief = 20 * m.mund;
  if (m.auf > 0.08) {
    const h = m.auf * (m.mund > 0.5 ? 30 : 26), b = m.mund > 0.5 ? br : 13 + 3 * m.auf;
    s += m.mund > 0.5 ? `<path d="M${ecken([[mx - b, my - 6]])}Q${ecken([[mx, my + 8], [mx + b, my - 10]])}Q${ecken([[mx + b * 0.7, my + h * 1.25], [mx, my + h]])}Q${ecken([[mx - b * 0.75, my + h * 0.95], [mx - b, my - 6]])}Z" stroke="${INK}" stroke-width="${fein}" stroke-linejoin="round"/><path d="M${ecken([[mx - b * 0.42, my + h * 0.72]])}Q${ecken([[mx + 2, my + h * 0.2], [mx + b * 0.45, my + h * 0.72]])}Q${ecken([[mx, my + h * 1.05], [mx - b * 0.42, my + h * 0.72]])}Z" fill="${F}"/>`
      : `<ellipse cx="${r1(mx)}" cy="${r1(my + h * 0.42)}" rx="${r1(b)}" ry="${r1(h * 0.5)}"/>`;
  } else s += tierlinie(`M${ecken([[mx - br, my - tief * 0.4]])}Q${ecken([[mx - 2, my + tief], [mx + br, my - tief * 0.75]])}` + (m.mund > 0.2 ? `M${ecken([[mx + br - 5, my - tief * 0.75 - 6]])}q8,2 9,10` : ""), fein * 1.2);
  // Rüssel: vorn, breiter als hoch, der untere Rand doppelt, Nüstern schräg
  const rx = bx * 1.5, ry = 14 + by * 1.4;
  s += tierflaeche(tierkurve([[-50, -4], [-34, -28], [0, -33], [34, -28], [50, -4], [43, 22], [24, 35], [0, 38], [-24, 35], [-43, 22]].map(([x, y]) => [x + rx, y + ry]), true), w, F);
  s += tierlinie(`M${ecken([[rx - 39, ry + 13]])}Q${ecken([[rx - 28, ry + 26], [rx - 12, ry + 26]])}`, fein);
  s += [-1, 1].map(q => `<ellipse cx="${r1(rx + q * 16)}" cy="${r1(ry - 1)}" rx="6.5" ry="11" transform="rotate(${q * 14} ${r1(rx + q * 16)} ${r1(ry - 1)})"/>`).join("");
  return s;
}

/* Elefant von vorn, Füße bei y = 0, rund 640 breit und 600 hoch.
   o: miene, blick, zu, ohr (Ausschlag in Bildpunkten), ruessel (0 hängt … 1 vor den Mund gerollt), w (Umriss) */
function elefant(o = {}) {
  const { miene: m = TIERMIENEN.offen, blick = [0, 0], zu = 0, ohr = 0, ruessel = 0, w = 6 } = o, fein = w * 0.7, zart = w * 0.55, F = WEISS;
  const sp = (l, q) => l.map(([x, y]) => [q * x, y]), beide = fn => fn(-1) + fn(1), kx = blick[0] * 6, ky = blick[1] * 4;
  // Schwanz mit Quaste, schaut links hinter dem Leib hervor
  let s = tierlinie("M-226,-236C-262,-226 -276,-190 -270,-150", w * 2.6) + `<path d="M-226,-236C-262,-226 -276,-190 -270,-150" fill="none" stroke="${F}" stroke-width="${w * 1.1}" stroke-linecap="round"/>`
    + tierflaeche("M-277,-152C-288,-130 -284,-112 -272,-98C-262,-112 -258,-132 -263,-152Z", w * 0.8, INK);
  // Hinterbeine, innen hinter den vorderen
  s += beide(q => tierflaeche(tierkurve(sp([[34, -150], [36, -60], [30, -14], [38, -6], [84, -6], [96, -20], [96, -150]], q)), w));
  // Leib
  s += tierflaeche(tierkurve([[-140, -420], [-206, -350], [-246, -250], [-244, -160], [-196, -96], [-100, -76], [0, -72], [100, -76], [196, -96], [244, -160], [246, -250], [206, -350], [140, -420]], true), w);
  // Vorderbeine wachsen ohne Naht aus dem Leib: oben offen, Knie mit Falten, vier Nägel
  s += beide(q => tierflaeche(tierkurve(sp([[96, -214], [92, -150], [98, -96], [90, -44], [82, -14], [92, -2], [150, 1], [208, -2], [217, -14], [210, -48], [214, -100], [224, -152], [222, -214]], q)), w)
    + tierlinie(`M${q * 118},-104Q${q * 150},-93 ${q * 186},-106M${q * 126},-88Q${q * 152},-79 ${q * 178},-90M${q * 112},-196Q${q * 126},-188 ${q * 146},-190`, zart)
    + [100, 128, 157, 186].map((x, i) => tierlinie(`M${q * (x - 10)},-3C${q * (x - 11)},${[-20, -25, -25, -20][i]} ${q * (x + 11)},${[-20, -25, -25, -20][i]} ${q * (x + 12)},-3`, fein)).join(""));
  // Ohren: große Lappen mit gewelltem Rand, oben umgeschlagen
  s += beide(q => { const a = ohr * (q < 0 ? 1 : 0.8), P = [[70, -486], [122, -548 - a * 0.6], [196, -572 - a], [272, -556 - a], [318 + a * 0.6, -500 - a * 0.7], [322 + a, -430 - a * 0.4], [300 + a, -378], [304 + a * 0.8, -334], [268 + a * 0.6, -290], [236 + a * 0.4, -286], [212, -256], [168, -272], [126, -318], [84, -372]];
    return tierflaeche(tierkurve(sp(P, q), true), w)
      + tierlinie(tierkurve(sp([[136, -520 - a * 0.5], [198, -530 - a * 0.8], [252 + a * 0.4, -508 - a * 0.7], [284 + a * 0.6, -462 - a * 0.5]], q)), fein)
      + tierlinie(tierkurve(sp([[266 + a * 0.6, -398], [244 + a * 0.5, -350], [216 + a * 0.3, -318]], q)) + tierkurve(sp([[206 + a * 0.3, -420], [200 + a * 0.3, -386], [180, -352]], q)), zart); });
  // Kopf: zwei Höcker, eingezogene Schläfen, Backen, die in den Rüssel laufen
  s += tierlinie(`M${ecken([[kx - 16, -590 + ky]])}q-8,-14 -4,-26M${ecken([[kx, -586 + ky]])}q0,-18 8,-30M${ecken([[kx + 15, -590 + ky]])}q5,-12 16,-18`, fein);
  s += tierflaeche(tierkurve([[0, -580], [-44, -598], [-92, -576], [-120, -524], [-116, -470], [-130, -420], [-118, -362], [-84, -322], [-40, -300], [0, -296], [40, -300], [84, -322], [118, -362], [130, -420], [116, -470], [120, -524], [92, -576], [44, -598]].map(([x, y]) => [x + kx, y + ky]), true), w);
  // Maul unter dem Rüssel, sichtbar, wenn der Rüssel zur Seite geht
  if (ruessel > 0.3) s += m.auf > 0.3 ? `<ellipse cx="${r1(kx - 4)}" cy="${r1(-318 + ky)}" rx="20" ry="${r1(13 * m.auf)}"/>` : tierlinie(`M${r1(kx - 32)},${r1(-322 + ky)}q28,${r1(16 * m.mund + 4)} 56,0`, fein);
  // Stoßzähne: schlank, nach außen und wieder nach oben
  s += beide(q => tierflaeche(tierkurve(sp([[52, -343], [58, -304], [84, -268], [122, -258], [136, -270], [108, -284], [88, -312], [86, -345]], q).map(([x, y]) => [x + kx, y + ky])), w)
    + tierlinie(`M${ecken([[q * 44 + kx, -350 + ky]])}Q${ecken([[q * 68 + kx, -338 + ky], [q * 92 + kx, -354 + ky]])}`, fein));
  // Rüssel: Mittellinie von der Stirn mit Breite je Punkt, hängt oder rollt sich vor den Mund
  const LANG = [70, 72, 73, 66, 54, 38], haengt = [90, 92, 95, 102, 129, 172], rollt = [88, 74, 38, -4, -66, -128], br = [104, 92, 78, 65, 54, 45, 40];
  const M = [[kx, -442 + ky]], T = [];
  LANG.forEach((l, i) => { const w_ = mische(haengt[i], rollt[i], ruessel) * Math.PI / 180, v = M[i]; M.push([v[0] + l * Math.cos(w_) - kx / 7, v[1] + l * Math.sin(w_) - ky / 7]); });
  for (let i = 0; i < M.length - 1; i++) for (let j = 0; j < 6; j++) { const t = j / 6, [a, b, c, d] = [M[Math.max(i - 1, 0)], M[i], M[i + 1], M[Math.min(i + 2, M.length - 1)]]; T.push([...[0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)), mische(br[i], br[i + 1], t)]); }
  T.push([...M[6], br[6]]);
  const rand = q => T.map((p, i) => { const a = T[Math.max(i - 1, 0)], b = T[Math.min(i + 1, T.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + q * (b[1] - a[1]) / l * p[2] / 2, p[1] - q * (b[0] - a[0]) / l * p[2] / 2]; });
  const li = rand(1), re = rand(-1), n = T.length - 1, e = T[n], vor = [e[0] - T[n - 1][0], e[1] - T[n - 1][1]], vl = Math.hypot(...vor), sch = [e[0] + vor[0] / vl * 13, e[1] + vor[1] / vl * 13];
  s += tierflaeche(tierkurve([...li.slice(4), sch, ...re.slice(4).reverse()]), w);
  // Falten: abwechselnd von beiden Seiten, folgen der Rundung
  let falten = ""; for (let i = 7; i < n - 3; i += 2) { const [a, b] = i % 4 === 3 ? [li[i], re[i]] : [re[i], li[i]], u = i % 4 === 3 ? 0.62 : 0.5, v = T[Math.min(i + 1, n)], z = [v[0] - T[i][0], v[1] - T[i][1]], p = t => [mische(a[0], b[0], t), mische(a[1], b[1], t)], c = p(u / 2); falten += `M${ecken([p(0.05)])}Q${ecken([[c[0] + z[0] * 0.75, c[1] + z[1] * 0.75], p(u)])}`; }
  s += tierlinie(falten, zart);
  // Nüstern an der Spitze
  { const c = [e[0] + vor[0] / vl * 3, e[1] + vor[1] / vl * 3], x = [-vor[1] / vl, vor[0] / vl]; s += [-1, 1].map(q => `<circle cx="${r1(c[0] + q * x[0] * 9)}" cy="${r1(c[1] + q * x[1] * 9)}" r="3.6"/>`).join(""); }
  // Augen klein und seitlich, Falte darunter, Brauen
  s += beide(q => tierauge(q * 78 + kx * 1.3, -432 + ky * 1.3, 18, m, blick, zu, fein) + tierlinie(`M${ecken([[q * 60 + kx * 1.3, -404 + ky * 1.3]])}q${q * 18},10 ${q * 36},-2`, zart) + tierbraue(q * 78 + kx * 1.2, -464 + ky, 22, m, q, fein * 1.3));
  return s;
}
