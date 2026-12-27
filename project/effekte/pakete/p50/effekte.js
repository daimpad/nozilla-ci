/* Paket 50: Kamerafahrt im Stillstand. Bauweise siehe EFFEKTE.md.
   Jedes Motiv ist ein räumliches Bild: Orte in Weltmaß [x nach rechts, y nach oben, z vom Betrachter weg], eine Kamera, eine Perspektive.
   Die Zeit steht, nur die Kamera wandert; kurz vor Schluss läuft die Zeit einen Schlag weiter. */
"use strict";
{
/* ---- Kamera ----
   x, y, z Ort · dreh Blick zur Seite in Grad (rechts positiv) · my Bildhöhe der Augenlinie; senkrechte Linien bleiben senkrecht
   maß: Bildpunkte je Einheit, bei denen ein Umriss 5 dick ist. Näheres bekommt etwas dickere, Ferneres etwas dünnere Linien. */
const NAH = 12;
function kamera({ x, y, z, dreh = 0, my = 540 }, { F = 1600, mass = 4, nah = NAH } = {}) {
  const c = Math.cos(dreh * Math.PI / 180), s = Math.sin(dreh * Math.PI / 180);
  const v = p => { const dx = p[0] - x, dz = p[2] - z; return [dx * c - dz * s, p[1] - y, dx * s + dz * c]; };
  const q = v => { const m = F / v[2]; return [960 + v[0] * m, my - v[1] * m, m]; };
  const K = {
    x, y, z, dreh, F, nah, v, p: p => q(v(p)), tief: p => v(p)[2], w: (m, w = 5) => r1(w * Math.min(Math.max((m / mass) ** .35, .72), 1.5)),
    // Vieleck, an der Bildebene beschnitten: Die Kamera darf mitten hindurch
    schnitt(l) { const a = l.map(v), aus = []; a.forEach((p, i) => { const n = a[(i + 1) % a.length], pi = p[2] > nah, ni = n[2] > nah; if (pi) aus.push(q(p)); if (pi !== ni) { const t = (nah - p[2]) / (n[2] - p[2]); aus.push(q([0, 1, 2].map(k => mische(p[k], n[k], t)))); } }); return aus; },
    flaeche(l, fuell = WEISS, w = 5) { const p = K.schnitt(l); return p.length < 3 ? "" : `<polygon points="${ecken(p.map(grenze))}" fill="${fuell}"${w ? stift(K.w(Math.max(...p.map(e => e[2])), w)) : ""}/>`; },
    linie(l, w = 5, farbe = INK) { let d = "", m = 0; const a = l.map(v); for (let i = 1; i < a.length; i++) { let [p, n] = [a[i - 1], a[i]]; if (p[2] <= nah && n[2] <= nah) continue; const t = (nah + .01 - p[2]) / (n[2] - p[2]), e = [0, 1, 2].map(k => mische(p[k], n[k], t)); const war = p[2] > nah; if (!war) p = e; if (n[2] <= nah) n = e; const P = q(p), N = q(n); m = Math.max(m, P[2], N[2]); d += (d && war ? "" : "M" + ecken([grenze(P)])) + "L" + ecken([grenze(N)]); } return d ? `<path d="${d}" fill="none"${stift(K.w(m, w), farbe)}/>` : ""; },
  };
  return K;
}
const grenze = p => [Math.min(Math.max(p[0], -4e5), 4e5), Math.min(Math.max(p[1], -4e5), 4e5)];
const stift = (w, farbe = INK) => ` stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
/* Fahrt: Wegpunkte [Bild, { x, y, z, dreh, my }], weich verbunden, an beiden Enden in Ruhe */
function fahrt(f, l) {
  if (f <= l[0][0]) return l[0][1]; const n = l.length - 1; if (f >= l[n][0]) return { ...l[0][1], ...l[n][1] };
  let i = 0; while (f > l[i + 1][0]) i++;
  const [a, A] = l[i], [b, B] = l[i + 1], u = (f - a) / (b - a), aus = {}, wert = (j, k) => { while (j > 0 && l[j][1][k] === undefined) j--; return l[j][1][k] ?? (k === "my" ? 540 : 0); };
  const steig = (j, k) => { if (!j || j === n) return 0; const p = (wert(j, k) - wert(j - 1, k)) / (l[j][0] - l[j - 1][0]), q = (wert(j + 1, k) - wert(j, k)) / (l[j + 1][0] - l[j][0]); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
  for (const k of ["x", "y", "z", "dreh", "my"]) { const p = wert(i, k), q = wert(i + 1, k), h = b - a; aus[k] = (2 * u ** 3 - 3 * u * u + 1) * p + (u ** 3 - 2 * u * u + u) * h * steig(i, k) + (-2 * u ** 3 + 3 * u * u) * q + (u ** 3 - u * u) * h * steig(i + 1, k); }
  return aus;
}
/* Kreis um einen Punkt: Winkel 0 steht vor dem Bild, 90 rechts davon; die Kamera schaut zur Mitte */
const umkreis = ([x, z], r, w, y, my = 540) => ({ x: x + r * Math.sin(w * Math.PI / 180), z: z - r * Math.cos(w * Math.PI / 180), dreh: -w, y, my });
/* Von hinten nach vorn: [Tiefe oder Ort, Zeichnung] */
const malen = (K, l) => l.map(([o, z]) => [typeof o === "number" ? o : K.tief(o), z]).sort((a, b) => b[0] - a[0]).map(q => typeof q[1] === "function" ? q[0] > K.nah ? q[1]() : "" : q[1]).join("");
/* Quader aus [von, bis] je Achse; fuell: { v, s, o } für vorn und hinten, Seiten, oben und unten */
function quader(K, X, Y, Z, { v = WEISS, s = WEISS, o = WEISS, w = 5 } = {}) {
  let g = ""; const e = (i, j, k) => [X[i], Y[j], Z[k]];
  if (K.y > Y[1]) g += K.flaeche([e(0, 1, 0), e(1, 1, 0), e(1, 1, 1), e(0, 1, 1)], o, w); if (K.y < Y[0]) g += K.flaeche([e(0, 0, 0), e(1, 0, 0), e(1, 0, 1), e(0, 0, 1)], o, w);
  if (K.x < X[0]) g += K.flaeche([e(0, 0, 0), e(0, 1, 0), e(0, 1, 1), e(0, 0, 1)], s, w); if (K.x > X[1]) g += K.flaeche([e(1, 0, 0), e(1, 1, 0), e(1, 1, 1), e(1, 0, 1)], s, w);
  if (K.z < Z[0]) g += K.flaeche([e(0, 0, 0), e(1, 0, 0), e(1, 1, 0), e(0, 1, 0)], v, w); if (K.z > Z[1]) g += K.flaeche([e(0, 0, 1), e(1, 0, 1), e(1, 1, 1), e(0, 1, 1)], v, w);
  return g;
}
const huelle = p => { p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const k = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), halb = q => { const s = []; for (const x of q) { while (s.length > 1 && k(s[s.length - 2], s[s.length - 1], x) <= 0) s.pop(); s.push(x); } s.pop(); return s; }; return [...halb(p), ...halb([...p].reverse())]; };
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], eins = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, plus = (a, b, t = 1) => a.map((v, i) => v + b[i] * t);
/* Ring um eine Achse; Walze zwischen zwei Mitten (mit eigenem Halbmesser), der offene oder vordere Deckel in fuell2 */
const ring = (m, achse, r, n = 32) => { const a = eins(achse), u = eins(kreuz(a, Math.abs(a[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), v = kreuz(a, u); return Array.from({ length: n }, (_, i) => plus(plus(m, u, r * Math.cos(i * PI2 / n)), v, r * Math.sin(i * PI2 / n))); };
function walze(K, a, b, ra, rb = ra, fuell = WEISS, fuell2 = fuell, w = 5) {
  const achse = plus(b, a, -1), A = ring(a, achse, ra), B = ring(b, achse, rb), alle = [...A, ...B]; if (alle.some(p => K.tief(p) < K.nah)) return "";
  const m = K.p(a)[2], h = huelle(alle.map(K.p)), zu = p => plus([K.x, K.y, K.z], p, -1).reduce((s, v, i) => s + v * achse[i], 0), g = `<polygon points="${ecken(h)}" fill="${fuell}"${stift(K.w(m, w))}/>`;
  return g + (zu(b) > 0 ? K.flaeche(B, fuell2, w) : zu(a) < 0 ? K.flaeche(A, fuell2, w) : "");
}
/* Schlauch durch Orte [x, y, z, r]: Flüssigkeit, Kabel, Bügel */
function schlauch(K, l, fuell = WEISS, w = 5) {
  const p = l.filter(q => K.tief(q) > K.nah).map(q => { const e = K.p(q); return [e[0], e[1], q[3] * e[2], e[2]]; }); if (p.length < 2) return "";
  const L = [], R = [], n = p.length - 1, nor = p.map((q, i) => { const a = p[Math.max(i - 1, 0)], b = p[Math.min(i + 1, n)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; });
  p.forEach((q, i) => { L.push([q[0] + nor[i][0] * q[2], q[1] + nor[i][1] * q[2]]); R.push([q[0] - nor[i][0] * q[2], q[1] - nor[i][1] * q[2]]); });
  const kappe = (i, s) => [-60, -30, 0, 30, 60].map(a => { const t = Math.atan2(nor[i][0] * s, -nor[i][1] * s) + a * Math.PI / 180; return [p[i][0] + p[i][2] * Math.cos(t), p[i][1] + p[i][2] * Math.sin(t)]; });
  return `<path d="${rund([...L, ...kappe(n, 1), ...R.reverse(), ...kappe(0, -1)].map(grenze))}" fill="${fuell}"${stift(K.w(p[n >> 1][3], w))}/>`;
}
const rund = p => { const m = p.map((a, i) => { const b = p[(i + 1) % p.length]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }); return `M${ecken([m[m.length - 1]])}` + p.map((a, i) => `Q${ecken([a])} ${ecken([m[i]])}`).join("") + "Z"; };
/* dünnes Kabel: Tinte, darin Weiß; geglättet durch die Orte */
const glatt = (l, n = 6) => { const aus = [], g = i => l[Math.min(Math.max(i, 0), l.length - 1)]; for (let i = 0; i < l.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; aus.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } aus.push(l[l.length - 1]); return aus; };
const kabel = (K, l, farbe = WEISS, w = 14) => K.linie(l, w) + K.linie(l, w * .36, farbe);
/* Kugel oder Tropfen */
const kugel = (K, p, r, fuell = WEISS, w = 5) => { if (K.tief(p) < K.nah + r) return ""; const [x, y, m] = K.p(p); return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * m)}" fill="${fuell}"${stift(K.w(m, w))}/>`; };
/* Tropfen mit Spitze nach oben */
const tropfen = (K, p, r, fuell = WEISS, w = 5) => { if (K.tief(p) < K.nah + r) return ""; const [x, y, m] = K.p(p), q = r * m; return `<path d="M${r1(x)},${r1(y - 2.1 * q)}C${r1(x + .3 * q)},${r1(y - 1.2 * q)} ${r1(x + q)},${r1(y - .7 * q)} ${r1(x + q)},${r1(y)}A${r1(q)},${r1(q)} 0 0 1 ${r1(x - q)},${r1(y)}C${r1(x - q)},${r1(y - .7 * q)} ${r1(x - .3 * q)},${r1(y - 1.2 * q)} ${r1(x)},${r1(y - 2.1 * q)}Z" fill="${fuell}"${stift(K.w(m, w))}/>`; };
/* Hausfigur im Raum: ort [x, y, z] der Füße, blick in der Welt; Punkte in arme.zu, beine.fuss und ding dürfen Orte sein */
function mensch(K, ort, q) {
  if (K.tief(ort) < 34) return ""; const [x, y, g] = K.p(ort), um = p => p && p.length > 2 ? K.p(p).slice(0, 2) : p, glied = a => a && ({ ...a, ...(a.zu ? { zu: um(a.zu) } : {}), ...(a.fuss ? { fuss: um(a.fuss) } : {}) });
  const a = { ...q, x, y, g, blick: (((q.blick || 0) + K.dreh) % 360 + 360) % 360, strich: K.w(g), arme: (q.arme || [{}, {}]).map(glied) };
  if (q.beine) a.beine = q.beine.map(glied); else a.beine = [-1, 1].map(s => { const w = (q.blick || 0) * Math.PI / 180, v = -4 * s, e = K.p([ort[0] + s * 7.5 * Math.cos(w) + v * Math.sin(w), ort[1], ort[2] + s * 7.5 * Math.sin(w) - v * Math.cos(w)]); return { fuss: [e[0], e[1]] }; });
  if (typeof q.ding === "function") a.ding = q.ding(MENSCH.stelle({ ...a, ding: "" }), g);
  if (typeof q.vorn === "function") a.vorn = q.vorn(MENSCH.stelle(a), g);
  return MENSCH.zeichne(a);
}
/* Große Hand an einem Ort der Welt; g ist ihre Größe im Weltmaß */
const hand = (K, ort, g, q) => { const t = K.tief(ort); if (t < K.nah * 2) return ""; const [x, y, m] = K.p(ort); return g * m > 2.6 ? "" : handZeichnen({ ...q, x, y, g: g * m, strich: K.w(m, 6) }).ganz; };
const setze = (g, svg) => { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } };
const flach = id => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`;
const bauen = (id, mehr = "") => function (svg) { svg.innerHTML = flach(id) + mehr; this.g = svg.querySelector("rect ~ g"); };

/* ---- 463 Kaffee in der Luft ---- */
const p50kaffee = {
  n: 236, baue: bauen("p50a"),
  zeige(f) {
    const R = "url(#p50a)", los = anteil(f, 0, 22), t = .55 + .45 * (1 - (1 - los) ** 2), ende = anteil(f, 198, 16), fall = ende * ende;
    const K = kamera(fahrt(f, [[26, { x: 0, y: 430, z: -1650, my: 560 }], [80, { x: 20, y: 300, z: -900, my: 540 }], [126, { x: 90, y: 200, z: -230, my: 520, dreh: 4 }], [186, { x: 290, y: 190, z: 392, dreh: 39, my: 150 }]]), { mass: 1 });
    const l = [[9000, quader(K, [-1150, 1900], [-60, 0], [-420, 1500], { s: R })]];
    // Tastatur: ein Kasten, die Tasten als Felder obenauf
    let tasten = ""; for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) { const x = -396 + i * 58, z = -44 + r * 58; if (r === 0 && i > 2 && i < 8) { if (i === 3) tasten += K.flaeche([[x, 34, z], [x + 280, 34, z], [x + 280, 34, z + 46], [x, 34, z + 46]], WEISS, 3); continue; } tasten += K.flaeche([[x, 34, z], [x + 48, 34, z], [x + 48, 34, z + 46], [x, 34, z + 46]], WEISS, 3); }
    l.push([[-80, 0, 70], quader(K, [-420, 260], [0, 34], [-66, 200], { s: R }) + tasten]);
    // Bildschirm
    l.push([[-160, 0, 420], quader(K, [-260, -60], [0, 16], [380, 500]) + quader(K, [-190, -130], [16, 150], [430, 460], { s: R }) + quader(K, [-480, 160], [130, 560], [400, 436], { s: R }) + (K.z < 400 ? K.flaeche([[-450, 160, 399], [130, 160, 399], [130, 530, 399], [-450, 530, 399]], WEISS, 3.5) + [0, 1, 2, 3, 4].map(i => K.linie([[-400, 470 - i * 58, 398], [-400 + [360, 440, 300, 420, 180][i], 470 - i * 58, 398]], 7)).join("") : "")]);
    // Bücher verdecken am Anfang, was dahinter liegt
    l.push([[560, 0, 380], [0, 1, 2, 3].map(i => quader(K, [400 + [0, 14, -8, 10][i], 690 + [0, -10, 12, -16][i]], [i * 62, i * 62 + 60], [300, 450], { s: R })).join("")]);
    // Sicherungslaufwerk, eingesteckt am Rechner
    l.push([[560, 0, 720], () => kabel(K, glatt([[560, 26, 640], [470, 22, 600], [380, 6, 640], [352, 20, 720], [350, 70, 760]]), WEISS, 13) + quader(K, [500, 660], [0, 56], [640, 760], { v: GRUEN, s: GRUEN, o: GRUEN }) + K.flaeche([[520, 20, 639], [548, 20, 639], [548, 36, 639], [520, 36, 639]], WEISS, 3.5)]);
    l.push([[330, 0, 830], quader(K, [250, 440], [0, 440], [760, 1000], { s: R }) + K.linie([[285, 390, 759], [405, 390, 759]], 4) + K.linie([[285, 350, 759], [405, 350, 759]], 4) + kugel(K, [345, 270, 758], 16, WEISS, 4) + K.flaeche([[335, 56, 759], [365, 56, 759], [365, 84, 759], [335, 84, 759]], WEISS, 4)]);
    // Schwarze Tropfen; dicht vor der Kamera bleiben sie klein, sonst füllen sie das Bild
    const perle = (p, r) => kugel(K, p, Math.min(r, 34 / Math.max(K.p(p)[2], .01)), INK, 5);
    // Der Becher kippt, der Kaffee steht als Bogen
    const B = [mische(560, 470, t), mische(120, 500, t) - 420 * fall, 60], w = (mische(100, 196, t) - 30 * fall) * Math.PI / 180, a = [Math.cos(w), Math.sin(w), 0], unten = plus(B, a, -95), oben = plus(B, a, 95), quer = [-a[1], a[0], 0];
    const becher = () => schlauch(K, glatt([[-52, 84, 9], [-46, 138, 9], [30, 138, 9], [42, 84, 9]].map(([u, v, r]) => [...plus(plus(B, a, u), quer, -v), r])), WEISS) + walze(K, unten, oben, 76, 88, WEISS, INK);
    l.push([[470, 0, 62], becher]);
    if (ende < 1) {
      const bogen = glatt([[0, 0, 58], [-120, 76, 74], [-280, 104, 66], [-450, 30, 58], [-560, -120, 50], [-600, -250, 30]].map(([x, y, r], i) => { const u = Math.min(t * 6 / (i + 1), 1); return [oben[0] + x * t * u, Math.max(oben[1] + y * t - 560 * fall * (.4 + i * .16), 30), 60, .72 * r * (.4 + .6 * t)]; }), 5);
      l.push([[0, 0, 58], () => schlauch(K, bogen, INK, 6) + K.linie(bogen.slice(5, -5).map(([x, y, z, r]) => [x + r * .1, y + r * .5, z]), 5, WEISS)]);
      l.push([[0, 0, 55], [[-190, 300, 30, 26], [-90, 640, 10, 20], [-250, 420, 90, 17], [150, 690, 40, 15], [-40, 130, 0, 14], [-215, 210, 60, 12], [300, 400, -40, 18], [60, 420, 90, 13]].map(([x, y, z, r]) => t > .8 ? perle([x, Math.max(y * t - 700 * fall, 40), z], r) : "").join("")]);
    }
    // Die Hand kommt zu spät
    l.push([[-420, 0, -190], () => hand(K, [mische(-700, -250, t) + 40 * ende, 470 - 60 * ende, -190], .8, { haltung: "offen", ansicht: [-14, 150, 0], dreh: 82, an: "mittelfinger" })]);
    // Ein Schlag weiter: Es spritzt, das Laufwerk bleibt trocken
    const s = anteil(f, 204, 22); if (s > 0) [[455, 610, 9], [430, 700, 12], [560, 560, 7], [690, 600, 10], [480, 560, 6], [720, 720, 7]].forEach(([x, z, r], i) => { const u = Math.min(s * (1.1 + .12 * i), 1), h = 4 * 190 * u * (1 - u), p = [mische(250, x, u), h, mische(330, z, u)]; l.push([p, u < 1 ? perle([p[0], p[1] + r, p[2]], r) : K.flaeche(ring([p[0], 1, p[2]], [0, 1, 0], r * 2, 20), INK, 4)]); });
    setze(this.g, malen(K, l));
  }
};

/* ---- 464 Schlüssel über dem Gully ---- */
/* Hier schaut die Kamera senkrecht nach unten: z ist die Tiefe unter ihr */
const BART = [[0, -7], [62, -7], [62, -26], [74, -26], [74, -12], [84, -12], [84, -30], [98, -30], [98, 7], [0, 7]];
function schluessel(K, [x, y, z], w, g, { fuell = WEISS, art = 0, anhaenger } = {}) {
  const c = Math.cos(w), s = Math.sin(w), P = ([a, b]) => [x + g * (a * c - b * s), y + g * (a * s + b * c), z], kreis = (r, mx = -34, n = 24) => Array.from({ length: n }, (_, i) => { const q = i * PI2 / n, k = art === 1 ? 1 / Math.max(Math.abs(Math.cos(q)), Math.abs(Math.sin(q))) * .86 : art === 2 ? 1 + .13 * Math.cos(3 * q) : 1; return P([mx + r * k * Math.cos(q), r * k * Math.sin(q)]); });
  const an = anhaenger ? K.linie([P([-52, 0]), P([-78, 10]), P([-92, 26])], 5) + K.flaeche([[-104, 22], [-78, 22], [-70, 36], [-70, 92], [-112, 92], [-112, 36]].map(P), anhaenger) + K.flaeche(ring(P([-91, 42]), [0, 0, 1], 5 * g, 14), PAPIER, 3.5) : "";
  return an + K.flaeche(BART.map(P), fuell) + K.flaeche(kreis(36), fuell) + K.flaeche(kreis(17, -40), PAPIER, 4);
}
const p50gully = {
  n: 232, baue: bauen("p50b"),
  zeige(f) {
    const R = "url(#p50b)", ende = anteil(f, 186, 26), los = anteil(f, 0, 18);
    // Kamera über Kopf: erst über dem Gitter, dann zwischen zwei Stäben hindurch
    const K = kamera(fahrt(f, [[24, { x: 40, y: 0, z: 0 }], [92, { x: -56, y: 20, z: 700 }], [128, { x: -56, y: 10, z: 1050 }], [176, { x: 0, y: 0, z: 1330 }]]), { F: 1000, mass: 1 });
    const l = [], X = 330, Y = 250, S = 1000, T = 2150;
    // Schacht: vier Wände, unten die Schlüssel
    const w = (a, b) => K.flaeche([[...a, S + 30], [...b, S + 30], [...b, T], [...a, T]], WEISS);
    let innen = K.flaeche([[-X, -Y, T], [X, -Y, T], [X, Y, T], [-X, Y, T]], INK) + w([-X, -Y], [X, -Y]) + w([X, -Y], [X, Y]) + w([X, Y], [-X, Y]) + w([-X, Y], [-X, -Y]);
    for (let k = 1; k < 8; k++) { const z = mische(S + 30, T, k / 8); innen += K.linie([[-X, -Y, z], [X, -Y, z], [X, Y, z], [-X, Y, z], [-X, -Y, z]], 3.5); for (let i = 0; i < 4; i++) { const u = (i + (k % 2 ? .5 : 0)) / 4, z2 = mische(S + 30, T, (k + 1) / 8); for (const s of [-1, 1]) innen += K.linie([[mische(-X, X, u), s * Y, z], [mische(-X, X, u), s * Y, z2]], 3.5) + K.linie([[s * X, mische(-Y, Y, u), z], [s * X, mische(-Y, Y, u), z2]], 3.5); } }
    for (let i = 0; i < 34; i++) { const u = Math.sqrt(zufall(i * 3 + 1)), q = PI2 * zufall(i * 7 + 2); innen += schluessel(K, [250 * u * Math.cos(q), 185 * u * Math.sin(q), T - 12 - i * 6], PI2 * zufall(i * 5 + 4), .82 + .3 * zufall(i), { art: i % 3 }); }
    l.push([T, innen]);
    // Pflaster mit Öffnung, Rahmen und Stäbe
    let pf = ""; const loch = [[-X - 60, -Y - 60], [X + 60, -Y - 60], [X + 60, Y + 60], [-X - 60, Y + 60]];
    if (K.z < S - NAH) {
      const st = [[-2400, -1500, 2400, -Y - 60], [-2400, Y + 60, 2400, 1500], [-2400, -Y - 60, -X - 60, Y + 60], [X + 60, -Y - 60, 2400, Y + 60]];
      pf = st.map(([a, b, c, d]) => K.flaeche([[a, b, S], [c, b, S], [c, d, S], [a, d, S]], PAPIER, 0)).join("");
      for (let j = -5; j < 5; j++) { const y = j * 155; for (let i = -6; i < 6; i++) { const x = i * 262 + (j % 2 ? 131 : 0), frei = (a, b) => a >= X + 60 || b <= -X - 60, drin = y > -Y - 60 && y < Y + 60, drin2 = y + 155 > -Y - 60 && y < Y + 60; if (!drin || frei(x, x + 262)) pf += K.linie([[x, y, S], [x + 262, y, S]], 3.5); if (!drin2 || frei(x, x)) pf += K.linie([[x, y, S], [x, y + 155, S]], 3.5); } }
    }
    l.push([S + 1, pf]);
    const stab = ([a, b, c, d]) => { let g = ""; const u = S + 34, e = [[a, b], [c, b], [c, d], [a, d]]; if (K.x < a) g += K.flaeche([[a, b, S], [a, d, S], [a, d, u], [a, b, u]], R); if (K.x > c) g += K.flaeche([[c, b, S], [c, d, S], [c, d, u], [c, b, u]], R); if (K.y < b) g += K.flaeche([[a, b, S], [c, b, S], [c, b, u], [a, b, u]], R); if (K.y > d) g += K.flaeche([[a, d, S], [c, d, S], [c, d, u], [a, d, u]], R); return g + (K.z < S ? K.flaeche(e.map(p => [...p, S])) : ""); };
    let g = ""; for (let i = 0; i < 7; i++) { const x = -X + i * 112 - 27; if (i && i < 6) g += stab([x + 5, -Y, x + 49, Y]); }
    g += stab([-X, -20, X, 20]); for (const q of [[-X - 60, -Y - 60, X + 60, -Y], [-X - 60, Y, X + 60, Y + 60], [-X - 60, -Y, -X, Y], [X, -Y, X + 60, Y]]) g += stab(q);
    if (K.z < S + 20) l.push([S, g]);
    // Der Schlüssel steht eine Handbreit über dem Gitter; einen Schlag später fällt er an der Kamera vorbei
    const zs = mische(560, 760, los * los) + (1700 - 0) * ende * ende * .74 * 1.03; const zz = Math.min(zs, T - 230);
    l.push([zz, () => schluessel(K, [mische(150, 70, ende), mische(60, -30, ende), zz], -.7 + 2.2 * ende + .5 * los, 1.35, { anhaenger: GRUEN })]);
    l.push([500, () => hand(K, [mische(150, 330, los), mische(20, -110, los), 640], .62, { haltung: handMischen("greift", "offen", .3 + .7 * los), ansicht: "ruecken", dreh: -48, an: "zeigefinger" })]);
    setze(this.g, malen(K, l));
  }
};

/* ---- 465 Halb erhobene Hände ---- */
const p50hand = {
  n: 246, baue: bauen("p50c"),
  zeige(f) {
    const R = "url(#p50c)", auf = MENSCH.weich(anteil(f, 0, 20)), ende = MENSCH.weich(anteil(f, 206, 18)), M = [480, 0];
    const K = kamera(f < 112 ? fahrt(f, [[22, { x: 200, y: 62, z: -415 }], [112, { x: 480, y: 58, z: -330 }]]) : umkreis(M, mische(330, 270, weg(f, 112, 80)), 152 * weg(f, 108, 86), 58));
    const l = [[9000, quader(K, [30, 610], [-9, 0], [-90, 90], { s: R })]];
    const karte = (fuell, g0) => (q, g) => { const i = g0, h = q.haende[i]; return `<g transform="translate(${r1(h[0])} ${r1(h[1])})"><rect x="${r1(-7 * g)}" y="${r1(-24 * g)}" width="${r1(14 * g)}" height="${r1(22 * g)}" fill="${fuell}"${stift(K.w(g))}/></g>`; };
    [["runde-brille", "klein", "sorge", 0, 50], ["dutt", "schief", "hoch", 1, 66]].forEach(([wer, mund, brauen, i, h], k) => {
      const x = 160 + k * 160, ort = [x, 0, 0], s = i ? 1 : -1, zu = [x + s * 25, 26 + h * .5 * auf, -12], arme = [{}, {}]; arme[i] = { zu, hand: "faust", haelt: true };
      l.push([ort, () => mensch(K, ort, { blick: 0, wer, mund, brauen, augen: "punkt", seh: [k ? 1 : .8, .1], arme, [Math.cos(K.dreh * Math.PI / 180) > 0 ? "ding" : "karte"]: karte(WEISS, i) })]);
    });
    // Die dritte Person lächelt und hält ihre Karte hinter dem Rücken; einen Schlag später kommt sie halb hervor
    const x = M[0], hinten = Math.cos(K.dreh * Math.PI / 180) > .1, zu = [mische(x + 9, x + 30, ende), mische(34, 50, ende), mische(17, 4, ende)], P = K.p(zu), m = P[2], kipp = -20 + 20 * ende;
    const blatt = `<g transform="translate(${r1(P[0])} ${r1(P[1])}) rotate(${r1(hinten ? kipp : -kipp)})"><rect x="${r1(-7 * m)}" y="${r1(-24 * m)}" width="${r1(14 * m)}" height="${r1(22 * m)}" fill="${GRUEN}"${stift(K.w(m))}/></g>`;
    l.push([[x, 0, 0], () => mensch(K, [x, 0, 0], { blick: 0, wer: "lockenmaehne", mund: "laecheln", augen: "punkt", seh: [-.8, .1], arme: [{}, { zu, hand: "faust", lage: hinten ? "hinten" : "vorn", haelt: !hinten }], [hinten ? "hinten" : "ding"]: blatt })]);
    setze(this.g, malen(K, l));
  }
};

/* ---- 466 Blätterflug ---- */
const p50blatt = {
  n: 250, baue: bauen("p50d"),
  zeige(f) {
    const R = "url(#p50d)", los = anteil(f, 0, 20), t = 1 - (1 - los) ** 2, ende = anteil(f, 200, 30);
    const K = kamera(fahrt(f, [[24, { x: 0, y: 78, z: -350, my: 580 }], [78, { x: -46, y: 72, z: -190, dreh: 8 }], [124, { x: 58, y: 88, z: 30, dreh: -6 }], [156, { x: 14, y: 96, z: 200, dreh: 6 }], [190, { x: 44, y: 100, z: 292, dreh: 0, my: 500 }]]));
    const l = [[9000, quader(K, [-240, 240], [-10, 0], [0, 520], { s: R })]];
    // Rückwand mit offenem Fenster
    const z = 520, wand = [[-240, 0, -40, 190], [120, 0, 240, 190], [-40, 0, 120, 52], [-40, 158, 120, 190]];
    l.push([8000, wand.map(([a, b, c, d]) => K.flaeche([[a, b, z], [c, b, z], [c, d, z], [a, d, z]], WEISS, 0)).join("") + K.linie([[-240, 0, z], [240, 0, z], [240, 190, z], [-240, 190, z], [-240, 0, z]]) + K.linie([[-40, 52, z], [120, 52, z], [120, 158, z], [-40, 158, z], [-40, 52, z]], 7) + [[-40, -1], [120, 1]].map(([x, s]) => { const e = x + s * 34, v = z - 66; return K.flaeche([[x, 54, z], [e, 54, v], [e, 156, v], [x, 156, z]], WEISS) + K.flaeche([[mische(x, e, .12), 62, mische(z, v, .12)], [mische(x, e, .88), 62, mische(z, v, .88)], [mische(x, e, .88), 148, mische(z, v, .88)], [mische(x, e, .12), 148, mische(z, v, .12)]], PAPIER, 4); }).join("")]);
    // Tisch und Person: Der Stapel ist fort, die Hände greifen ins Leere
    l.push([[-150, 0, 330], quader(K, [-215, -96], [38, 43], [250, 330], { s: R }) + [[-210, 256], [-102, 256], [-210, 324], [-102, 324]].map(([x, y]) => K.linie([[x, 38, y], [x, 0, y]], 6)).join("") + quader(K, [-170, -140], [43, 47], [280, 310])]);
    l.push([[-60, 0, 300], () => mensch(K, [-60, 0, 330], { blick: 330, wer: "runde-brille", mund: "staunen", brauen: "hoch", augen: "gross", arme: [{ winkel: [120, 24], hand: "offen" }, { winkel: [142, 18], hand: "offen" }] })]);
    // Blätter: Ort, Drehung, Text; sie steigen vom Tisch auf und bleiben stehen
    const blatt = (m, a, b, c, g, muster) => {
      const u = [Math.cos(a) * Math.cos(c), Math.sin(c), Math.sin(a) * Math.cos(c)], q = eins(kreuz(u, [Math.sin(a) * Math.cos(b), Math.sin(b), -Math.cos(a) * Math.cos(b)])), v = q[1] < 0 ? q.map(e => -e) : q, P = (s, h) => { const d = 2.2 * g * Math.sin(h * 2.6 + a * 5), n = kreuz(u, v); return plus(plus(plus(m, u, s * 13 * g), v, h * 18 * g), n, d); };
      const rand = [-1, -.5, 0, .5, 1], r = [...rand.map(h => P(-1, h)), ...[...rand].reverse().map(h => P(1, h))]; let s = K.flaeche(r, WEISS);
      for (let i = 0; i < muster; i++) s += K.linie([P(-.7, .62 - i * .3), P(i === muster - 1 ? .1 : .7, .62 - i * .3)], 3.5); return s;
    };
    for (let i = 0; i < 30; i++) {
      const zz = -250 + 660 * ((i * .618) % 1), x0 = -150 + 300 * zufall(i * 3 + 5), y0 = 26 + 138 * zufall(i * 5 + 1), weit = zz > 330 && Math.abs(x0 - 44) < 60 ? 90 : 0;
      const m = [mische(-150, x0 + weit * Math.sign(x0 - 44), t), Math.max(mische(46, y0, t) - 70 * ende * ende - 6 * ende, 2), mische(300, zz, t)], wende = ende * (zufall(i) - .5) * 2;
      if (Math.abs(m[0] - K.x) < 16 && Math.abs(m[2] - K.z) < 26) continue;
      l.push([m, () => blatt(m, (zufall(i * 7) - .5) * 2.2 + wende, (zufall(i * 11) - .5) * 1.5, (zufall(i * 13) - .5) * 1.3 + wende, .8 + .4 * zufall(i * 17), 3 + i % 3)]);
    }
    // Das gesuchte Blatt trägt ein grünes Siegel; einen Schlag später nimmt es eine Hand
    const o = [44, 100 - 5 * ende, 400], e = K.p([o[0] + 7, o[1] - 13, o[2] - 1]);
    if (t > .3) l.push([o, () => blatt(o, 0, 0, .1 - .1 * ende, 1.5, 5) + (e[2] > 0 ? `<circle cx="${r1(e[0])}" cy="${r1(e[1])}" r="${r1(5 * e[2])}" fill="${GRUEN}"${stift(K.w(e[2]))}/>` : "")]);
    const h = MENSCH.weich(anteil(f, 202, 20)); if (h > 0) l.push([[44, 0, 398], () => hand(K, [mische(150, 61, h), mische(20, 86, h), 398], .062, { haltung: handMischen("offen", "greift", MENSCH.weich(anteil(f, 214, 10))), ansicht: "ruecken", dreh: -52, an: "daumen" })]);
    setze(this.g, malen(K, l));
  }
};

/* ---- 467 Einen Zentimeter vor dem Senden ---- */
const p50taste = {
  n: 246, baue: bauen("p50e"),
  zeige(f) {
    const R = "url(#p50e)", los = MENSCH.weich(anteil(f, 0, 20)), ende = MENSCH.weich(anteil(f, 200, 16));
    const K = kamera(fahrt(f, [[24, { x: 60, y: 400, z: -1350, my: 480 }], [78, { x: 120, y: 420, z: -560, my: 420 }], [126, { x: 0, y: 900, z: 60, my: 300 }], [188, { x: 0, y: 770, z: 540, my: 0 }]]), { mass: 1 });
    const l = [[99999, quader(K, [-760, 760], [-60, 0], [-420, 2900], { s: R })]];
    let tasten = ""; for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) { const x = -540 + i * 84, z = -150 + r * 84; if (i > 8 && r < 2) continue; tasten += K.flaeche([[x, 50, z], [x + 70, 50, z], [x + 70, 50, z + 68], [x, 50, z + 68]], WEISS, 3.5); }
    l.push([[0, 0, 60], quader(K, [-570, 570], [0, 50], [-180, 210], { s: R }) + tasten + quader(K, [216, 540], [50, 78], [-150, 2], { v: GRUEN, s: GRUEN, o: GRUEN }) + K.linie([[470, 79, -52], [470, 79, -92], [300, 79, -92], [330, 79, -70]], 6) + K.linie([[300, 79, -92], [330, 79, -114]], 6)]);
    // Bildschirm mit fertigem Brief
    l.push([[0, 0, 420], quader(K, [-140, 140], [0, 20], [360, 520], { s: R }) + quader(K, [-40, 40], [20, 190], [430, 470], { s: R }) + quader(K, [-440, 440], [136, 730], [400, 440], { s: R }) + (K.z < 400 ? K.flaeche([[-400, 172, 399], [400, 172, 399], [400, 695, 399], [-400, 695, 399]], WEISS, 3.5) + [[-340, 250], [-340, 60], [-340, 330], [-340, 280], [-340, 340], [-340, 120]].map(([a, b], i) => K.linie([[a, 640 - i * 66, 398], [b, 640 - i * 66, 398]], 7)).join("") : "")]);
    // Der Finger steht über der Taste; einen Schlag später zieht er sich zurück
    l.push([[380, 0, -90], () => hand(K, [380, mische(330, 128, los) + 300 * ende, -90], .95, { haltung: "tippt", ansicht: "vorn", dreh: 214, an: "zeigefinger" })]);
    // Briefkästen in Reihen, alle Klappen offen
    for (let r = 0; r < 4; r++) for (let i = 0; i < (r % 2 ? 3 : 4); i++) {
      const x = (i - (r % 2 ? 1 : 1.5)) * 300, z = 1500 + r * 400, o = [x, 0, z], b = 118, wipp = 1 - .85 * MENSCH.weich(anteil(f, 206 + r * 4 + i * 2, 12)), wacht = mische(24, 86, wipp);
      l.push([o, () => {
        const v = z - 80, P = (a, c, t = v - 1) => [x + a, c, t]; let g = quader(K, [x - 18, x + 18], [0, 190], [z - 18, z + 18], { s: R }) + quader(K, [x - b, x + b], [190, 520], [v, z + 80], { s: R });
        g += K.flaeche([P(-84, 316), P(84, 316), P(84, 316 + wacht), P(-84, 316 + wacht)], INK, 5);
        if (wipp > .3) g += K.flaeche([P(-50, 318), P(-20, 334), P(20, 334), P(50, 318)], R, 3.5);
        const k = [P(-92, 318 + wacht), P(92, 318 + wacht), P(92, 330 + wacht + 26 * wipp + 34 * (1 - wipp), v - 70 * wipp - 4), P(-92, 330 + wacht + 26 * wipp + 34 * (1 - wipp), v - 70 * wipp - 4)];
        g += K.flaeche(k, WEISS); for (const s of [-1, 1]) { const e = K.p(P(s * 42, 474)); g += `<circle cx="${r1(e[0])}" cy="${r1(e[1])}" r="${r1((MENSCH.lid(f, r * 4 + i + 2) > .5 ? 3 : 11) * e[2])}"/>`; }
        return g + K.flaeche([P(-60, 222), P(60, 222), P(60, 288), P(-60, 288)], WEISS, 3.5) + K.linie([P(-60, 288), P(0, 250), P(60, 288)], 3.5);
      }]);
    }
    setze(this.g, malen(K, l));
  }
};

/* ---- 468 Stehender Regen ---- */
const p50regen = {
  n: 246, baue: bauen("p50f"),
  zeige(f) {
    const R = "url(#p50f)", los = anteil(f, 0, 20), t = 20 * (los - los * los / 2) * 1.0, spaet = Math.max(f - 206, 0), T = t + spaet * (1 - .0 * spaet), ende = MENSCH.weich(anteil(f, 208, 20));
    const w = -2 + 44 * weg(f, 24, 164), K = kamera({ ...umkreis([mische(176, -30, weg(f, 24, 150)), 0], mische(275, 305, weg(f, 24, 164)), w, 62), my: 600 });
    const l = [[99999, quader(K, [-210, 210], [-9, 0], [-150, 170], { s: R }) + [[60, -70, 34], [-70, -96, 26], [120, 60, 30], [-20, 90, 38], [30, 20, 22]].map(([x, z, r], i) => K.flaeche(ring([x, .2, z], [0, 1, 0], r).map(p => [p[0], .2, z + (p[2] - z) * .7]), WEISS, 4) + K.linie(ring([x + 4, .3, z], [0, 1, 0], r * .45).map(p => [p[0], .3, z + (p[2] - z) * .7]).concat([ring([x + 4, .3, z], [0, 1, 0], r * .45)[0]].map(p => [p[0], .3, z + (p[2] - z) * .7])), 3)).join("")]];
    // Eine Person rennt geduckt; einen Schlag später setzt sie den Fuß auf und stutzt
    const o = [40, 0, -10], u = MENSCH.weich(anteil(f, 206, 20));
    l.push([o, () => mensch(K, o, { blick: 90, wer: "", lehne: 20 - 14 * u, kopf: { neig: 14 - 20 * u }, mund: u > .5 ? "staunen" : "gepresst", augen: u > .5 ? "gross" : "kneifen", brauen: u > .5 ? "hoch" : "sorge", arme: [{ winkel: [-46 + 50 * u, 84 - 60 * u], hand: "faust" }, { winkel: [54 - 44 * u, 96 - 70 * u], hand: "faust" }], beine: [{ fuss: [o[0] + 20, 0, o[2] - 6] }, { fuss: [o[0] - 22, 5 - 5 * u, o[2] + 6], winkel: 34 * (1 - u) }] })]);
    // Schräg dahinter hält jemand den Schirm hin
    const h = [-96, 0, 30], m = [mische(-74, -30, ende), 118, 22], griff = [mische(-76, -64, ende), 58, 22];
    l.push([h, () => mensch(K, h, { blick: 100, wer: "dutt", mund: "laecheln", augen: "punkt", brauen: "hoch", lehne: 3 + 9 * ende, arme: [{ zu: griff, hand: "faust", haelt: true }, { winkel: [10, 14] }], ding: () => K.linie([[griff[0], griff[1] - 12, griff[2]], m], 11) + K.linie([[griff[0], griff[1] - 12, griff[2]], m], 4, WEISS) })]);
    const N = 8, rand = Array.from({ length: N }, (_, i) => { const a = (i + .5) * PI2 / N; return [m[0] + 46 * Math.cos(a), m[1] - 4, m[2] + 46 * Math.sin(a)]; }), spitze = [m[0], m[1] + 22, m[2]];
    l.push([[m[0], 0, m[2]], () => { const v = rand.map((p, i) => { const n = rand[(i + 1) % N], mm = plus(plus(p, plus(n, p, -1), .5), [0, 3, 0]); return [K.tief(mm), K.flaeche([spitze, p, mm, n], GRUEN)]; }).sort((a, b) => b[0] - a[0]); return v.map(q => q[1]).join("") + kugel(K, spitze, 2.4, WEISS); }]);
    // Tausend Tropfen: zwei Strichstärken nach Entfernung, unter dem Schirm bleibt es frei
    const nahe = [], ferne = []; for (let i = 0; i < 620; i++) { const x = -330 + 660 * zufall(i * 3 + 1), z = -300 + 620 * zufall(i * 5 + 2), y = ((230 * zufall(i * 7 + 3) - T * 7.5) % 230 + 230) % 230; if (Math.hypot(x - m[0], z - m[2]) < 48 && y < m[1] + 8) continue; const d = K.tief([x, y, z]); if (d < 60) continue; const p = K.p([x, y, z]), L = 5.5 * p[2]; if (p[0] < -20 || p[0] > W + 20) continue; (d < 330 ? nahe : ferne).push([d, `M${r1(p[0])},${r1(p[1] - L)}v${r1(L)}`]); }
    const hinter = K.tief(o), pf = (q, b) => q.length ? `<path d="${q.map(e => e[1]).join("")}" fill="none"${stift(b)}/>` : "", alle = [...nahe, ...ferne];
    l.push([hinter + 80, pf(alle.filter(q => q[0] > hinter), 3.5)]); l.push([NAH + 1, pf(alle.filter(q => q[0] <= hinter), 5)]);
    setze(this.g, malen(K, l));
  }
};

/* ---- 469 Funke am Stecker ---- */
const p50funke = {
  n: 256, baue: bauen("p50g"),
  zeige(f) {
    const R = "url(#p50g)", zieht = MENSCH.weich(anteil(f, 0, 16)), aus = f >= 218, B = 210, raus = 5 + 5 * zieht + 14 * MENSCH.weich(anteil(f, 212, 8));
    const K = kamera(fahrt(f, [[26, { x: 34, y: 30, z: -210, my: 560 }], [74, { x: 100, y: 58, z: -350, my: 640 }], [186, { x: B * 2 + 100, y: 58, z: -350, my: 640 }], [206, { x: B * 2 + 100, y: 58, z: -330, my: 640 }]]));
    const l = [], raum = i => i * B, hoch = 132;
    // Drei Räume im Schnitt: Boden, Rückwand, Wände mit Loch für das Kabel
    let g = quader(K, [-8, 3 * B + 8], [-9, 0], [-40, 90], { s: R }); g += K.flaeche([[0, 0, 90], [3 * B, 0, 90], [3 * B, hoch, 90], [0, hoch, 90]], WEISS);
    g += K.flaeche([[60, 62, 89], [130, 62, 89], [130, 108, 89], [60, 108, 89]], PAPIER) + K.linie([[95, 62, 89], [95, 108, 89]], 3.5);
    g += K.flaeche([[B * 2 + 36, 70, 89], [B * 2 + 84, 70, 89], [B * 2 + 84, 112, 89], [B * 2 + 36, 112, 89]], PAPIER) + K.linie([[B * 2 + 60, 70, 89], [B * 2 + 60, 112, 89]], 3.5);
    l.push([9000, g]);
    for (let i = 0; i <= 3; i++) l.push([[raum(i), 0, 60], quader(K, [raum(i) - 4, raum(i) + 4], [0, hoch], [-40, 90], { v: WEISS, s: R })]);
    // Kabel: vom Stecker durch alle Räume
    const s0 = 4 + raus, weg_ = [[s0 + 13, 26, -30], [s0 + 24, 20, -30], [s0 + 34, 4, -31], [s0 + 60, 1.4, -32], [120, 1.4, -33], [B - 10, 1.4, -34]];
    l.push([[80, 0, -31], kabel(K, glatt(weg_), WEISS, 13)]);
    const kab = (a, b) => K.linie([[a, 1.4, -34], [b, 1.4, -34]], 13) + K.linie([[a, 1.4, -34], [b, 1.4, -34]], 4.7, WEISS);
    l.push([[B, 0, -42], kab(B - 12, 2 * B + 6) + K.flaeche([[B - 4, 0, -41], [B + 4, 0, -41], [B + 4, 6, -41], [B - 4, 6, -41]], WEISS, 3.5)]); l.push([[2 * B, 0, -43], kab(2 * B - 6, 2 * B + 132) + K.flaeche([[2 * B - 4, 0, -41], [2 * B + 4, 0, -41], [2 * B + 4, 6, -41], [2 * B - 4, 6, -41]], WEISS, 3.5)]);
    // Dose, Stecker, Funke
    l.push([[6, 0, -30], quader(K, [4, 7], [17, 35], [-39, -21]) + K.linie([[7, 29, -30], [s0, 29, -30]], 7) + K.linie([[7, 23, -30], [s0, 23, -30]], 7) + quader(K, [s0, s0 + 13], [20, 32], [-36, -24], { v: INK, s: INK, o: INK })]);
    const fk = K.p([7 + raus / 2, 27, -34]); if (f > 8 && f < 220) { let d = []; for (let i = 0; i < 18; i++) { const a = i * PI2 / 18, r = (i % 2 ? 3.4 : 7.5 + 4 * zufall(i + (f < 24 ? f >> 1 : 12))) * fk[2] * Math.min((f - 8) / 6, 1); d.push([fk[0] + r * Math.cos(a), fk[1] + r * Math.sin(a)]); } l.push([[8, 0, -39], `<polygon points="${ecken(d)}" fill="${WEISS}"${stift(K.w(fk[2]))}/>`]); }
    // Wer zieht, steht gebückt und schaut auf den Funken
    const o = [62, 0, -14]; l.push([o, () => mensch(K, o, { blick: 270, ...MENSCH.beuge(.75, .62), wer: "runde-brille", mund: "o", augen: "gross", brauen: "hoch", arme: [{ winkel: [20, 30] }, { zu: [s0 + 8, 27, -36], hand: "faust" }] })]);
    // Raum 2: Server und Arbeitsplatz
    const q = B; l.push([[q + 46, 0, 40], quader(K, [q + 20, q + 66], [0, 96], [20, 60], { v: INK, s: R }) + [0, 1, 2, 3, 4].map(i => K.flaeche([[q + 25, 14 + i * 16, 19], [q + 61, 14 + i * 16, 19], [q + 61, 26 + i * 16, 19], [q + 25, 26 + i * 16, 19]], WEISS, 3.5) + K.linie([[q + 30, 20 + i * 16, 18], [q + 44, 20 + i * 16, 18]], 3.5) + kugel(K, [q + 55, 20 + i * 16, 18], 1.6, INK, 2)).join("") + kabel(K, glatt([[q + 40, 6, 20], [q + 40, 3, 0], [q + 44, 1.4, -34]]), WEISS, 11)]);
    l.push([[q + 160, 0, 20], quader(K, [q + 124, q + 196], [36, 40], [0, 44], { s: R }) + [[127, 2], [193, 2]].map(([x, z]) => K.linie([[q + x, 36, z], [q + x, 0, z]], 6)).join("") + quader(K, [q + 168, q + 174], [44, 76], [4, 40], { s: WEISS }) + quader(K, [q + 164, q + 180], [40, 44], [14, 30])]);
    const p = [q + 112, 0, 10]; l.push([p, () => mensch(K, p, { blick: 90, wer: "lockenmaehne", mund: "laecheln", lid: MENSCH.lid(f, 3), arme: [{ zu: [q + 138, 43, 6], hand: "locker" }, { zu: [q + 136, 43, 26], hand: "locker" }] })]);
    // Raum 3: Jemand liest im Licht der Lampe
    const z = 2 * B, L = [z + 128, 104, 10];
    l.push([[z + 128, 0, 30], kabel(K, glatt([[z + 128, 1.4, -34], [z + 131, 1.4, -10], [z + 132, 2, 8]]), WEISS, 11) + quader(K, [z + 120, z + 144], [0, 4], [0, 24]) + K.linie([[z + 132, 4, 12], [z + 132, 100, 12]], 9) + K.linie([[z + 132, 4, 12], [z + 132, 100, 12]], 3, WEISS)]);
    if (!aus) l.push([[z + 128, 0, 32], K.flaeche([[z + 116, 98, 12], [z + 148, 98, 12], [z + 172, 0, 12], [z + 62, 0, 12]], PAPIER, 0) + [[116, 62], [148, 172]].map(([a, b]) => K.linie([[z + a, 98, 12], [z + b, 0, 12]], 3.5)).join("")]);
    l.push([[z + 128, 0, 9], () => K.flaeche([[z + 122, 118, 12], [z + 142, 118, 12], [z + 152, 97, 12], [z + 112, 97, 12]], aus ? INK : GRUEN)]);
    l.push([[z + 82, 0, 26], quader(K, [z + 58, z + 98], [0, 15], [6, 46], { s: R }) + quader(K, [z + 48, z + 60], [0, 62], [6, 46], { s: R })]);
    const e = [z + 82, 0, 4]; l.push([e, () => { const [sx, sy, g] = K.p([z + 80, 15, 4]), schreck = aus ? MENSCH.weich(anteil(f, 220, 10)) : 0; return mensch(K, e, { blick: 90, wer: "dutt", sitz: [sx, sy], beine: [{ fuss: [z + 107, 0, 0] }, { fuss: [z + 101, 0, -4] }], kopf: { neig: 14 - 22 * schreck }, mund: schreck > .4 ? "o" : "laecheln", augen: schreck > .4 ? "gross" : "sanft", brauen: schreck > .4 ? "hoch" : undefined, arme: [{ zu: [z + 104, 37, 0], hand: "locker", haelt: true }, { zu: [z + 105, 37, 12], hand: "locker" }], ding: () => K.flaeche([[z + 100, 35, 2], [z + 116, 31, 2], [z + 122, 51, 2], [z + 106, 55, 2]], WEISS) }); }]);
    setze(this.g, malen(K, l));
  }
};

/* ---- 470 Luft in der Übergabe ---- */
const p50uebergabe = {
  n: 246, varianten: { standard: "darunter ist nichts", fisch: "darunter steht das Becken eines Goldfischs" },
  baue(svg, v) { this.v = v; bauen("p50h").call(this, svg); },
  zeige(f) {
    const R = "url(#p50h)", los = MENSCH.weich(anteil(f, 0, 18)), ende = anteil(f, 200, 22), fall = ende * ende, blickt = MENSCH.weich(anteil(f, 206, 14));
    const becken = this.v === "fisch", nass = becken ? anteil(f, 207, 26) : 0;
    const K = kamera(fahrt(f, [[24, { x: 0, y: 70, z: -150, dreh: 0, my: 530 }], [84, { x: 0, y: 53, z: -8, dreh: 0, my: 500 }], [120, { x: 4, y: 52, z: 150, dreh: 12, my: 500 }], [148, { x: 34, y: 50, z: 330, dreh: 128, my: 440 }], [178, becken ? { x: 0, y: 30, z: 330, dreh: 180, my: 340 } : { x: 0, y: 40, z: 400, dreh: 180, my: 400 }]]), { nah: 8 });
    const l = [];
    // Zwei getrennte Pfeiler, dazwischen nichts
    for (const s of [-1, 1]) { const X = s < 0 ? [-250, -30] : [30, 250]; l.push([[s * 140, -10, 0], quader(K, X, [-420, 0], [-46, 46], { s: R }) + (K.z > 46 || K.z < -46 ? [0, 1, 2, 3, 4, 5].map(i => { const z = K.z > 0 ? 46 : -46, y = -44 - i * 48; return K.linie([[X[0], y, z], [X[1], y, z]], 3.5) + [0, 1, 2, 3].map(k => { const x = X[0] + 28 + k * 55 + (i % 2 ? 26 : 0); return x < X[1] ? K.linie([[x, y, z], [x, Math.max(y - 48, -420), z]], 3.5) : ""; }).join(""); }).join("") : "")]); }
    // Von vorn schließt eine Mauer die Lücke ab; erst von der anderen Seite ist zu sehen, was dahinter steht
    if (becken) {
      l.push([[0, -10, -42], quader(K, [-30, 30], [-420, -7], [-46, -40], { s: R }) + (K.z < -46 ? [0, 1, 2, 3, 4, 5].map(i => K.linie([[-30, -44 - i * 48, -46], [30, -44 - i * 48, -46]], 3.5)).join("") : "")]);
      l.push([[0, -10, -12], () => {
        const [x, y, g] = K.p([0, -10, 0]), k = r1(g * 100) / 100, um = q => q.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(Math.max(w * 2, 3) / g / 0.62 * 100) / 100}"`), sx = 4 * Math.sin(f * 0.07), weich = 9 * nass, i5 = r1(500 / g) / 100, i3 = r1(350 / g) / 100;
        const spritz = f > 208 && f < 226 ? [-1, -0.5, 0.3, 1].map((d, i) => { const u = (f - 208) / 18; return `<circle cx="${r1(d * 24 * u)}" cy="${r1(12 - (34 + 10 * (i % 2)) * 3.2 * u * (1 - u))}" r="${r1(2.6 - u)}" fill="${WEISS}" stroke="${INK}" stroke-width="${i3}"/>`; }).join("") : "", w = 1.2 + 2.4 * Math.exp(-Math.max(f - 208, 0) / 12) * (f > 208 ? 1 : 0), welle = `M-27,12` + [-18, -9, 0, 9, 18, 27].map((q, i) => `Q${q - 4.5},${r1(12 + w * (i % 2 ? 1 : -1))} ${q},12`).join("");
        return quader(K, [-20, 20], [-420, -106], [-14, 14], { s: R }) + `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k})"><rect x="-27" y="0" width="54" height="94" fill="${WEISS}" stroke="${INK}" stroke-width="${i5}"/><path d="${welle}" fill="none" stroke="${INK}" stroke-width="${i3}"/><g transform="translate(${r1(sx + 2)} ${r1(55 - weich + 1.2 * Math.sin(f * 0.11))}) scale(.72)">${um(TEILE["p50-fisch"])}</g>${spritz}</g>`; }]);
    }
    // Die Tür, zu der der Schlüssel gehört, steht dahinter auf ihrem eigenen Pfeiler
    l.push([[0, 0, 560], K.dreh < 100 ? quader(K, [-60, 60], [-420, 0], [500, 620], { s: R }) + quader(K, [-36, 36], [0, 112], [548, 566], { s: R }) + K.flaeche([[-29, 0, 547], [29, 0, 547], [29, 105, 547], [-29, 105, 547]], PAPIER) + K.flaeche([[13, 40, 546], [25, 40, 546], [25, 62, 546], [13, 62, 546]], WEISS, 3.5) + kugel(K, [19, 54, 545], 2, INK, 2) + K.linie([[19, 54, 545], [19, 47, 545]], 5) : ""]);
    [[560, 60, 380, 230, 0], [430, 10, 150, 170, 1], [-520, 90, -330, 210, 2]].forEach(([x, y, z, b, form]) => l.push([[x, y, z], () => { const p = K.p([x, y, z]); return NATUR.wolke(p[0], p[1], b * p[2], { form, strich: K.w(p[2]) }); }]));
    const ab = [0, becken ? Math.max(62 - 520 * fall, -16 - 52 * MENSCH.weich(nass)) : 62 - 520 * fall, 0];
    // Beide schauen weg: links ins Telefon, rechts in die Ferne
    const A = [-51, 0, 0], B = [51, 0, 0], greif = 5 * (1 - los);
    l.push([[-51, 0, .1], () => mensch(K, A, { blick: 90, wer: "runde-brille", kopf: { neig: 6 + 12 * blickt }, mund: blickt > .5 ? "o" : "laecheln", augen: blickt > .5 ? "gross" : "zu", brauen: blickt > .5 ? "hoch" : undefined, lehne: 4 + 6 * blickt, arme: [{ zu: [-19 + greif, 62 - 8 * blickt, 0], hand: "offen" }, { winkel: [6, 12] }] })]);
    l.push([[51, 0, .1], () => mensch(K, B, { blick: 270, wer: "dutt", kopf: { neig: -8 + 26 * blickt }, mund: blickt > .5 ? "o" : "laecheln", augen: blickt > .5 ? "gross" : "zu", brauen: blickt > .5 ? "hoch" : undefined, lehne: 4 + 6 * blickt, arme: [{ winkel: [6, 12] }, { zu: [19 - greif * .4, 62 - 8 * blickt, 0], hand: "offen" }] })]);
    // Schlüsselbund: Ring mit drei Schlüsseln, steht im Raum und dreht sich mit der Fahrt
    const rg = ring(ab, [0, 0, 1], 5.5, 24), dr = becken ? 0 : 1.6 * fall;
    l.push([[0, 0, 0], K.tief(ab) > K.nah + 4 ? () => {
      let g = K.linie([...rg, rg[0]], 9) + K.linie([...rg, rg[0]], 3.4, WEISS);
      [-.5, .1, .75].forEach((w, i) => { const a = w + dr, u = [Math.sin(a), -Math.cos(a), 0], v = [Math.cos(a), Math.sin(a), 0], P = (x, y, z = 0) => plus(plus(plus(ab, u, 5.5 + x), v, y), [0, 0, 1], z + (i - 1) * 1.2), kopf = Array.from({ length: 18 }, (_, k) => { const q = k * PI2 / 18; return P(3.6 - 4.4 * Math.cos(q), 4.4 * Math.sin(q)); }); g += K.flaeche([[7, -1.2], [20, -1.2], [20, 3.8], [17.6, 3.8], [17.6, 1.6], [16, 1.6], [16, 3.4], [13.6, 3.4], [13.6, 1.2], [7, 1.2]].map(p => P(...p)), i === 1 ? GRUEN : WEISS) + K.flaeche(kopf, i === 1 ? GRUEN : WEISS) + K.flaeche(kopf.map(p => plus(P(2, 0), plus(p, P(3.6, 0), -1), .32)), PAPIER, 3.5); });
      return g;
    } : ""]);
    setze(this.g, malen(K, l));
  }
};

/* ---- 471 Torte im Flug ---- */
const p50torte = {
  n: 256, baue: bauen("p50i"),
  zeige(f) {
    const R = "url(#p50i)", los = anteil(f, 0, 18), t = 1 - (1 - los) ** 2, ende = anteil(f, 214, 9), da = ende >= 1, sinkt = MENSCH.weich(anteil(f, 223, 14));
    const K = kamera(fahrt(f, [[24, { x: 196, y: 78, z: -190, my: 520 }], [62, { x: 128, y: 80, z: -150, my: 520 }], [92, { x: 66, y: 72, z: -150, my: 540 }], [130, { x: -44, y: 20, z: -150, my: 560 }], [160, { x: -88, y: 16, z: -170, my: 600 }], [204, { x: 26, y: 62, z: -385, my: 630 }]]));
    const l = [[9000, quader(K, [-230, 290], [-9, 0], [-60, 70], { s: R })]];
    // Kabel zwischen Dose und Lampe, grün: die Ursache. Es spannt sich über dem Fuß
    const Z = -8, sp = [-41, 11, Z], kab = glatt([[-196, 14, 20], [-180, 4, 14], [-140, 1.5, 0], [-85, 4, Z], sp, [-8, 3, Z - 4], [40, 1.4, -26], [96, 1.4, -30], [132, 5, -30]], 5);
    l.push([[-200, 0, 21], quader(K, [-224, -196], [0, 60], [14, 28], { s: R }) + K.flaeche([[-218, 6, 13], [-202, 6, 13], [-202, 24, 13], [-218, 24, 13]], WEISS, 3.5)]);
    l.push([[0, 0, Z - 14], K.linie(kab, 14) + K.linie(kab, 7, GRUEN) + quader(K, [130, 172], [0, 10], [-40, -22], { v: INK, s: INK }) + [140, 150, 160].map(x => kugel(K, [x, 5, -41], 2.2, WEISS, 1)).join("")]);
    // Wer stolpert: Der hintere Fuß hängt im Kabel, der Rumpf fällt nach vorn, das Tablett kippt
    const kipp = mische(4, 34, t) + 6 * sinkt, o = [-18, 0, 0], g0 = [mische(4, 35, t), 56 - 12 * t - 6 * sinkt, 0], w = -mische(0, 34, t) * Math.PI / 180, T = (a, b, c = 0) => [g0[0] + a * Math.cos(w) - b * Math.sin(w), g0[1] + a * Math.sin(w) + b * Math.cos(w), c];
    l.push([o, () => mensch(K, o, { blick: 90, wer: "", lehne: kipp, kopf: { neig: -10 * t }, mund: t > .4 ? "staunen" : "laecheln", augen: t > .4 ? "gross" : "punkt", brauen: "hoch", arme: [{ zu: g0, hand: "offen" }, { zu: plus(g0, [2, 0, 8]), hand: "offen" }], beine: [{ fuss: [mische(-34, -44, t), 6 * t, -5], winkel: 30 * t }, { fuss: [mische(-14, 8, t), 3 * (1 - t), 6], winkel: -8 * (1 - t) }], vorn: () => walze(K, T(6, 1), T(6, 4), 24, 25, WEISS, WEISS) })]);
    // Torte: zwei Böden, Kerze, Kirschen; sie steht in der Luft
    const flug = mische(0, 1, t), c = [mische(mische(8, 142, flug), 214, ende), mische(mische(70, 92, flug), 80, ende) + 14 * Math.sin(Math.PI * ende) * .3, 0], a = mische(0, -58, flug) - 32 * ende, u = [-Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180), 0], v = [u[1], -u[0], 0], q = [0, 0, 1];
    const guss = (m, r, h) => { let s = ""; for (let i = 0; i < 9; i++) { const y = i * Math.PI / 8 - Math.PI / 2, P = plus(plus(m, v, r * Math.sin(y)), q, -r * Math.cos(y)), lang = h * (.35 + .4 * zufall(i + r)); s += K.linie([P, plus(P, u, -lang)], 8) + K.linie([P, plus(P, u, -lang)], 3.4, WEISS); } return s; };
    if (!da) l.push([[c[0], 0, -2], () => walze(K, plus(c, u, -4), plus(c, u, 9), 21, 21, WEISS, WEISS) + walze(K, plus(c, u, 9), plus(c, u, 20), 14, 14, R, WEISS) + [-.8, 0, .8].map(b => kugel(K, plus(plus(c, u, 22), v, b * 11), 2.6, WEISS)).join("") + K.linie([plus(c, u, 20), plus(c, u, 31)], 9) + K.linie([plus(c, u, 20), plus(c, u, 31)], 3.4, WEISS)]);
    [[20, 26, 2.4], [44, 34, 3], [30, 8, 2], [66, 30, 2.2], [80, 6, 1.8]].forEach(([x, y, r], i) => { if (t > .3) l.push([[34 + x * t, 0, -6 + i * 3], kugel(K, [34 + x * t, Math.max(62 + y * t - 90 * anteil(f, 214, 20) ** 2, r), -6 + i * 3], r, WEISS)]); });
    // Wer getroffen wird, ahnt es noch nicht
    const z = [232, 0, 0]; l.push([z, () => mensch(K, z, { blick: 270, wer: "runde-brille", mund: "froh", augen: "froh", lehne: -7 * Math.sin(Math.PI * Math.min(anteil(f, 220, 20), .5)), arme: [{ winkel: [12, 20] }, { winkel: [46, 60], hand: "offen" }] })]);
    if (da) l.push([[214, 0, -20], () => { const p = K.p([225, 81, 0]), m = p[2], k = 1 + .12 * sinkt; let d = []; for (let i = 0; i < 30; i++) { const y = i * PI2 / 30, r = m * k * (i % 2 ? 13 : 18 + 5 * zufall(i)); d.push([p[0] + 1.02 * r * Math.cos(y), p[1] + r * Math.sin(y) + (Math.sin(y) > .3 ? 7 * m * sinkt * zufall(i + 4) : 0)]); } return `<path d="${rund(d)}" fill="${WEISS}"${stift(K.w(m))}/>` + [-1, 1].map(s => `<circle cx="${r1(p[0] + 5 * m + s * 5 * m)}" cy="${r1(p[1] - 2 * m)}" r="${r1(1.9 * m)}"/>`).join("") + kugel(K, [206, 92, -2], 2.8, WEISS); }]);
    setze(this.g, malen(K, l));
  }
};

/* ---- 472 Fuß in der Tür ---- */
const p50tuer = {
  n: 246, baue: bauen("p50j"),
  zeige(f) {
    const R = "url(#p50j)", los = MENSCH.weich(anteil(f, 0, 18)), ende = MENSCH.weich(anteil(f, 208, 16));
    const K = kamera(fahrt(f, [[24, { x: 30, y: 58, z: -330, dreh: 0, my: 580 }], [78, { x: 32, y: 56, z: -70, dreh: 0, my: 560 }], [100, { x: 33, y: 56, z: 34, dreh: -22, my: 560 }], [120, { x: 84, y: 57, z: 112, dreh: -112, my: 560 }], [144, { x: 165, y: 58, z: 112, dreh: -112, my: 570 }], [190, { x: 330, y: 60, z: 6, dreh: -90, my: 610 }]]), { nah: 6 });
    const l = [[9000, quader(K, [-120, 165], [-9, 0], [-150, 150], { s: R })]];
    // Türrahmen frei auf der Platte
    l.push([[-40, 0, 0], quader(K, [-46, -36], [0, 128], [-7, 7], { s: R })]); l.push([[40, 0, 0], quader(K, [36, 46], [0, 128], [-7, 7], { s: R })]);
    l.push([[0, 0, 0], K.dreh > -60 ? quader(K, [-46, 46], [116, 128], [-7, 7], { s: R }) : ""]); if (K.dreh <= -60) l.push([[40, 0, 0], quader(K, [-46, 46], [116, 128], [-7, 7], { s: R })]);
    // Türblatt, Angel links; es geht nach innen auf
    const a = (mische(36, 22, los) + 14 * ende + (f > 200 && f < 212 ? 1.2 * Math.sin(f * 2) : 0)) * Math.PI / 180, S = (u, y, d = 0) => [-36 + u * Math.cos(a) - d * Math.sin(a), y, -4 + u * Math.sin(a) + d * Math.cos(a)], E = 70;
    const blatt = () => { const s = [[K.x + 36, K.z + 4]].map(([x, z]) => -x * Math.sin(a) + z * Math.cos(a))[0], u = (K.x + 36) * Math.cos(a) + (K.z + 4) * Math.sin(a), D = 5; let g = ""; g += K.flaeche([S(E, 0), S(E, 114), S(E, 114, D), S(E, 0, D)], u > E ? R : WEISS); const d = s < 0 ? 0 : D, v = s < 0 ? -.4 : D + .4; if (s < 0 || s > D) g += K.flaeche([S(0, 0, d), S(E, 0, d), S(E, 114, d), S(0, 114, d)], WEISS) + [[10, 50], [62, 104]].map(([y, y2]) => K.flaeche([S(11, y, v), S(54, y, v), S(54, y2, v), S(11, y2, v)], WEISS, 3.5)).join("") + kugel(K, S(62, 56, s < 0 ? -3 : D + 3), 3, WEISS); return g; };
    l.push([S(E / 2, 0, 2), blatt]);
    // Draußen: ein Fuß im Spalt, der Brief in der Hand
    const A = [6, 0, -36], brief = [mische(12, 26, ende), 64, -19 + 32 * ende], druck = .6 * Math.sin(f * .9) * (f > 200 ? 1 : 0);
    const umschlag = () => { const P = (x, y) => [brief[0], brief[1] + y, brief[2] + x]; return K.dreh < -40 ? K.flaeche([P(-4, -6), P(18, -6), P(18, 8), P(-4, 8)], WEISS) + K.linie([P(-4, 8), P(7, 0), P(18, 8)], 3.5) + kugel(K, [brief[0] + .5, brief[1] - .5, brief[2] + 7], 3.6, GRUEN, 4) : ""; };
    l.push([[6, 0, -26], () => mensch(K, A, { blick: 180, wer: "dutt", lehne: 14 + druck + 4 * ende, mund: "gepresst", brauen: "aerger", augen: "kneifen", arme: [{ zu: brief, hand: "faust", haelt: K.dreh < -40 }, { zu: [-10, 60, -9], hand: "offen" }], beine: [{ fuss: [mische(20, 26, los), 0, mische(-30, -4, los)] }, { fuss: [0, 0, -56], winkel: 16 }], ding: umschlag })]);
    // Drinnen liegt schon mehr Post, ungeöffnet
    l.push([[-70, 0, 112], () => { let g = quader(K, [-96, -44], [0, 34], [92, 132], { s: R }); for (let i = 0; i < 6; i++) { const v = 8 * (zufall(i) - .5), y = 34 + i * 4; g += quader(K, [-88 + v, -54 + v], [y, y + 3.6], [100 + v, 124 + v], { s: WEISS }); } return g; }]);
    // Drinnen: beide Hände gegen das Blatt
    const B = [6, 0, 52 + 6 * ende], h = [S(30, 62 + 14 * ende, 8), S(48, 58 + 20 * ende, 8)];
    // Steht die Kamera vor dem Türblatt, verdeckt das Blatt ihn und seine Hände: dann kommt er vor dem Blatt an die Reihe
    const davor = -(K.x + 36) * Math.sin(a) + (K.z + 4) * Math.cos(a) < 0;
    l.push([davor ? [-40, 0, 50] : [6, 0, 50], () => mensch(K, B, { blick: 0, wer: "runde-brille", lehne: 20 - druck - 8 * ende, mund: ende > .5 ? "staunen" : "gepresst", brauen: ende > .5 ? "hoch" : "aerger", augen: ende > .5 ? "gross" : "kneifen", arme: [{ zu: h[0], hand: "offen" }, { zu: h[1], hand: "offen" }], beine: [{ fuss: [-2, 0, 44] }, { fuss: [14, 0, 74], winkel: 18 }] })]);
    setze(this.g, malen(K, l));
  }
};

/* ---- 473 Sprung über die Pfütze ---- */
const p50pfuetze = {
  n: 240, baue: bauen("p50k"),
  zeige(f) {
    const R = "url(#p50k)", los = anteil(f, 0, 20), t = 1 - (1 - los) ** 2, ende = anteil(f, 196, 18), e2 = ende * ende;
    const K = kamera(fahrt(f, [[24, { x: 0, y: 66, z: -345, my: 742 }], [48, { x: 0, y: 50, z: -340, my: 742 }], [116, { x: -20, y: -235, z: -340, my: 540 }], [146, { x: 10, y: -245, z: -340, my: 540 }], [190, { x: 0, y: -110, z: -790, my: 552 }]]));
    const v = -30, l = [], wx = [[-56, 0], [-74, -26], [-150, -58], [-214, -120], [-232, -210], [-206, -296], [-120, -336], [20, -346], [136, -330], [214, -280], [236, -190], [206, -104], [138, -52], [72, -24], [56, 0]];
    // Gehweg im Schnitt: oben die Pfütze, darunter der See
    let g = quader(K, [-420, 420], [-400, 0], [v, 80], { v: WEISS, s: R });
    for (let i = 0; i < 26; i++) { const x = -400 + 800 * zufall(i * 3), y = -20 - 350 * zufall(i * 7 + 1); if (Math.abs(x) < 262 && y < -8) continue; g += K.flaeche(ring([x, y, v - .2], [0, 0, 1], 5 + 9 * zufall(i), 7), R, 3.5); }
    g += K.linie([[-420, 0, v], [420, 0, v]]);
    const u = f * 1, wasser = glatt(wx.map(p => [...p, v - .3]), 4), P = wasser.map(p => K.p(p));
    const ell = r => Array.from({ length: 40 }, (_, i) => { const a = i * PI2 / 40; return [56 * r * Math.cos(a), .2, 12 + 42 * r * Math.sin(a)]; }).filter(p => p[2] > v);
    g += NATUR.moire("p50kw", u, { tempo: ende > 0 ? 1 : 0 }) + K.flaeche(ell(1), "url(#p50kw)") + `<polygon points="${ecken(P)}" fill="url(#p50kw)"${stift(K.w(P[0][2]))}/>`;
    l.push([9000, g]);
    // Unten liegt, was andere schon verloren haben
    const rad = [-20, -300, v - 1], kipp = -.16, c = (x, y) => [rad[0] + x * Math.cos(kipp) - y * Math.sin(kipp), rad[1] + x * Math.sin(kipp) + y * Math.cos(kipp), v - 1];
    const reifen = x => { const r = ring(c(x, 0), [0, 0, 1], 30, 40), s = ring(c(x, 0), [0, 0, 1], 25, 40); return K.flaeche(r, WEISS) + K.flaeche(s, WEISS, 3.5) + [0, 1, 2, 3].map(i => K.linie([s[i * 5], s[i * 5 + 20]], 3)).join(""); };
    const rohr = (...p) => K.linie(p, 13) + K.linie(p, 5, WEISS);
    l.push([200, reifen(-46) + reifen(46) + rohr(c(-46, 0), c(-6, 0), c(26, 42), c(-20, 42), c(-46, 0)) + rohr(c(-6, 0), c(-22, 50)) + rohr(c(46, 0), c(22, 56)) + rohr(c(12, 60), c(22, 56), c(34, 62)) + K.linie([c(-32, 51), c(-12, 51)], 14) + kugel(K, c(-6, 0), 6, WEISS, 4)]);
    l.push([201, quader(K, [120, 166], [-318, -270], [v - 1, 0], { s: R }) + K.flaeche([[126, -312, v - 1.4], [160, -312, v - 1.4], [160, -284, v - 1.4], [126, -284, v - 1.4]], WEISS, 3.5) + schlauch(K, glatt([[-150, -300, v - 1, 4], [-154, -262, v - 1, 4], [-146, -226, v - 1, 3.4], [-156, -190, v - 1, 2]]), WEISS) + schlauch(K, glatt([[-172, -286, v - 1, 4], [-168, -250, v - 1, 3.6], [-178, -224, v - 1, 2]]), WEISS)]);
    for (let i = 0; i < 9; i++) { const x = [-60, 70, 30, -110, 150, -20, 96, -170, 10][i], y = [-240, -230, -150, -170, -180, -90, -110, -150, -40][i] + (f > 196 ? (f - 196) * .7 : 0); if (y < -18) l.push([199, kugel(K, [x, y, v - 1], 3 + 4 * zufall(i), WEISS, 4)]); }
    // Die Figur steht in der Luft; einen Schlag später kommt sie auf
    const h = mische(4, 34, t) * (1 - ende) - 62 * e2, x = mische(-40, 0, t) + 8 * ende, o = [x, h, 12], s = Math.max(ende - .4, 0) / .6;
    const figur = mensch(K, o, { blick: 90, wer: "bommelmuetze", lehne: mische(12, 2, t), mund: s > 0 ? "staunen" : "lachen", augen: s > 0 ? "gross" : "froh", brauen: "hoch", arme: [{ winkel: [mische(-40, 118, t) + 30 * s, 24], hand: "offen" }, { winkel: [mische(20, -96, t) - 30 * s, 20], hand: "offen" }], beine: [{ winkel: [mische(10, 66, t) * (1 - s) + 6 * s, 14 * (1 - s) + 4], fusswinkel: -8 }, { winkel: [mische(-20, -62, t) * (1 - s) - 4 * s, 20 * (1 - s) + 6], fusswinkel: 24 * (1 - s) }] });
    const vorn = K.p([0, 0, 12]);
    l.push([150, figur]);
    if (h < -2) { const y = vorn[1], m = vorn[2]; for (const [r, b] of [[24, 5], [38, 3.5]]) l.push([149, (([X, q]) => `<path d="M${r1(X - q)},${r1(y)}A${r1(q)},${r1(q * .2)} 0 0 0 ${r1(X + q)},${r1(y)}" fill="none"${stift(b)}/>`)([K.p([x, 0, 12])[0], r * m * (.6 + .4 * s)])]);
      [[-1, 30, 26], [1, 34, 30], [-1, 20, 40], [1, 18, 44]].forEach(([q, a, b], i) => { const w = Math.min(s * 1.1, 1), p = [x + q * (14 + a * w), 4 * b * w * (1 - w) + 1, 0]; if (w < 1) l.push([148, tropfen(K, p, 3.4)]); }); }
    setze(this.g, malen(K, l));
  }
};

/* ---- 474 Münze auf der Kante ---- */
const p50muenze = {
  n: 240, baue: bauen("p50l"),
  zeige(f) {
    const R = "url(#p50l)", los = anteil(f, 0, 22), t = 1 - (1 - los) ** 2, ende = anteil(f, 200, 16), e2 = ende * ende;
    const w = -24 + 192 * weg(f, 26, 160), K = kamera({ ...umkreis([0, 0], mische(300, 270, Math.sin(Math.PI * weg(f, 26, 160))), w, 86 + 78 * weg(f, 150, 46)), my: 470 - 490 * weg(f, 150, 46) });
    const l = [[9000, quader(K, [-170, 170], [-9, 0], [-110, 110], { s: R })]];
    // Zwei schauen zu, jede Person von ihrer Seite
    for (const [s, wer] of [[-1, "dutt"], [1, "runde-brille"]]) { const o = [s * 96, 0, s * 26]; l.push([o, () => mensch(K, o, { blick: s < 0 ? 78 : 258, wer, mund: f > 212 ? "schief" : "froh", augen: "punkt", brauen: f > 212 ? "skeptisch" : "hoch", kopf: { neig: -10 + 18 * ende }, arme: s < 0 ? [{ winkel: [44, 84], hand: "faust" }, { winkel: [8, 14] }] : [{ winkel: [8, 14] }, { winkel: [44, 84], hand: "faust" }] })]); }
    // Säule als Tisch, darüber die Münze, hochkant
    const tisch = quader(K, [-20, 20], [0, 40], [-20, 20], { s: R }) + quader(K, [-26, 26], [40, 46], [-26, 26], { s: R });
    const r = 25, hoehe = mische(mische(58, 112, t), 49, e2), dreh = mische(-540, 0, t) * Math.PI / 180, kipp = ende < 1 ? 0 : 1, liegt = MENSCH.weich(anteil(f, 210, 10)), m = [0, mische(hoehe, 48.4, liegt), 0];
    const n = liegt > 0 ? eins([Math.sin(dreh) * (1 - liegt), liegt, -Math.cos(dreh) * (1 - liegt)]) : [Math.sin(dreh), 0, -Math.cos(dreh)], a = plus(m, n, -2.2), b = plus(m, n, 2.2);
    l.push([[0, 0, 0], () => {
      let g = tisch + walze(K, a, b, r, r, GRUEN, GRUEN); const s = n[0] * (K.x - m[0]) + n[1] * (K.y - m[1]) + n[2] * (K.z - m[2]) > 0 ? 1 : -1, c = plus(m, n, s * 2.3), quer = eins(kreuz([0, 1, 1e-6], n[1] > .9 ? [Math.sin(w * Math.PI / 180), 0, -Math.cos(w * Math.PI / 180)] : n)), hochk = kreuz(n, quer), P = (x, y) => plus(plus(c, quer, x), hochk, y), rg = ring(c, n, r * .8, 32);
      g += K.linie([...rg, rg[0]], 3.5) + K.linie([P(-9, -9), P(9, 9)], 13) + K.linie([P(-9, 9), P(9, -9)], 13); return g;
    }]);
    setze(this.g, malen(K, l));
  }
};

/* ---- 883 Die fünfte Karte -------------------------------------------------
   Verwandt mit 474: Vier Karten liegen zwei zu zwei, die Münze steht dazwischen in der Luft. Mit der fünften Karte braucht es sie nicht mehr. */
const p50karte = {
  n: 270, baue: bauen("p50m"),
  zeige(f) {
    const R = "url(#p50m)", los = anteil(f, 0, 20), t = 1 - (1 - los) ** 2, LEGT = 176, KIPPT = LEGT + 18, OBEN = 46;
    const w = -24 + 192 * weg(f, 20, 116), K = kamera({ ...umkreis([0, 0], mische(320, 262, Math.sin(Math.PI * weg(f, 20, 116))), w, 92 + 84 * weg(f, 108, 50)), my: 470 - 520 * weg(f, 108, 50) });
    const l = [[9000, quader(K, [-170, 170], [-9, 0], [-110, 110], { s: R })]], faellt = f >= KIPPT, da = f > KIPPT + 22;
    for (const [s, wer] of [[-1, "dutt"], [1, "runde-brille"]]) { const o = [s * 106, 0, s * 26]; l.push([o, () => mensch(K, o, { blick: s < 0 ? 78 : 258, wer, mund: da ? "laecheln" : "gerade", augen: "punkt", brauen: da ? undefined : "hoch", kopf: { neig: -8 + 20 * weg(f, 108, 50) }, arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }] })]); }
    const tisch = quader(K, [-20, 20], [0, 38], [-20, 20], { s: R }) + quader(K, [-64, 64], [38, OBEN], [-52, 52], { s: R });
    // Karte flach auf dem Tisch oder im Anflug; Zeichen: Haken oder Kreuz, von der letzten Kamera aus lesbar
    const wa = 168 * Math.PI / 180, rv = [Math.cos(wa), 0, Math.sin(wa)], hv = [-Math.sin(wa), 0, Math.cos(wa)];
    const karte = (m, ja, dreh = 0) => { const c = Math.cos(dreh), s = Math.sin(dreh), a = rv.map((v, i) => v * c + hv[i] * s), b = hv.map((v, i) => v * c - rv[i] * s), P = (x, y) => plus(plus(m, a, x), b, y); return K.flaeche([P(-12, -16), P(12, -16), P(12, 16), P(-12, 16)], WEISS, 5) + (ja ? K.linie([P(-7, 0), P(-2, -6), P(8, 7)], 11) : K.linie([P(-6, -6), P(6, 6)], 11) + K.linie([P(-6, 6), P(6, -6)], 11)); };
    const ort = (x, y) => plus(plus([0, OBEN + .8, 0], rv, x), hv, y), vier = [[-44, 21, 1], [44, 21, 0], [-44, -21, 0], [44, -21, 1]].map(([x, y, ja]) => karte(ort(x, y), ja)).join("");
    // die fünfte kommt von vorn herein, dreht sich dabei ein und schlägt auf
    const u = anteil(f, LEGT, 16), v = 1 - (1 - u) ** 2, ruck = f >= LEGT + 16 ? Math.exp(-(f - LEGT - 16) / 5) * Math.sin((f - LEGT - 16) * 1.1) : 0, Z = ort(0, -31), S = plus(ort(0, -150), [0, 1, 0], 34), fuenf = u > 0 ? karte([0, 1, 2].map(i => mische(S[i], Z[i], v) + (i === 1 ? 14 * Math.sin(Math.PI * v) : 0)), 1, mische(-1.5, 0, v)) : "";
    // Münze: dreht sich, steht still in der Luft, fällt nach dem Aufschlag der Karte um und liegt oben in der Mitte
    const r = 21, dreh = mische(-540, 0, t) * Math.PI / 180, hoehe = mische(OBEN + 14, 112, t), kipp = anteil(f, KIPPT, 13), k2 = kipp * kipp, prall = f > KIPPT + 13 ? .5 * Math.exp(-(f - KIPPT - 13) / 6) * Math.abs(Math.sin((f - KIPPT - 13) * .5)) : 0, wip = f > KIPPT + 13 ? .16 * Math.exp(-(f - KIPPT - 13) / 7) * Math.cos((f - KIPPT - 13) * .8) : 0;
    const M0 = [0, hoehe, 0], M1 = plus([0, OBEN + 3, 0], hv, 12), m = [0, 1, 2].map(i => mische(M0[i], M1[i], i === 1 ? k2 : kipp) + (i === 1 ? 6 * prall : 0)), liegt = Math.min(k2 * 1.0, 1);
    const n0 = [Math.sin(dreh), 0, -Math.cos(dreh)], n = eins([mische(n0[0], wip * rv[0], liegt), liegt, mische(n0[2], wip * rv[2], liegt)]), a = plus(m, n, -2.2), b = plus(m, n, 2.2);
    const muenze = () => { let g = walze(K, a, b, r, r, GRUEN, GRUEN); const s = n[0] * (K.x - m[0]) + n[1] * (K.y - m[1]) + n[2] * (K.z - m[2]) > 0 ? 1 : -1, c = plus(m, n, s * 2.3), quer = eins(kreuz([0, 1, 1e-6], n[1] > .9 ? hv : n)), hochk = kreuz(n, quer), P = (x, y) => plus(plus(c, quer, x), hochk, y), rg = ring(c, n, r * .8, 32); return g + K.linie([...rg, rg[0]], 3.5) + K.linie([P(-7.5, -7.5), P(7.5, 7.5)], 12) + K.linie([P(-7.5, 7.5), P(7.5, -7.5)], 12); };
    const schlagt = f >= LEGT + 16 && f < LEGT + 24 ? [-1, 1].map(s => [-10, 6].map(y => { const q = 16 + (f - LEGT - 16); return K.linie([plus(ort(s * q, -31 + y), [0, 1, 0], .4), plus(ort(s * (q + 6), -31 + y * 1.3), [0, 1, 0], .4)], 5); }).join("")).join("") : "";
    l.push([[0, 0, 0], () => tisch + vier + (kipp >= .7 ? muenze() + fuenf : fuenf && u >= 1 ? fuenf + muenze() : muenze() + fuenf) + schlagt]);
    setze(this.g, malen(K, l));
  }
};
Object.assign(EFFEKTE, { p50karte, p50kaffee, p50gully, p50hand, p50blatt, p50taste, p50regen, p50funke, p50uebergabe, p50torte, p50tuer, p50pfuetze, p50muenze });
}
