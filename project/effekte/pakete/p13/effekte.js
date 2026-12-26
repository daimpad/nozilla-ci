/* Paket 13: Bibliothek, Dritte Orte, Musik. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
const KENNUNG = "p13";
/* ---- Hilfen (gleich in Paket 11, 12 und 13) ----------------------------- */
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
/* Hand der Figur im Bild: seite 0 links am Körper, 1 rechts */
function hand(name, i, x, y, m = 1, seite = 1, sp = false, wer) {
  const l = SPUR[wer || KENNUNG][name], h = l[Math.min(Math.max(Math.floor(i), 0), l.length - 1)].h[seite];
  return [x + (sp ? -1 : 1) * m * h[0], y + m * h[1]];
}
/* Haltung zum Zeitpunkt f aus [[ab, name, Bilder je Bild], …] */
const haltung = (f, l) => { let r = l[0]; for (const q of l) if (f >= q[0]) r = q; return [r[1], (f - r[0]) / (r[2] || 2)]; };
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
/* Wert über die Zeit: Anfang, dann [ab, dauer, ziel] auf der Hauskurve */
const bahn = (f, a, ...p) => { let v = a; for (const [ab, n, z] of p) { if (f < ab) break; v = mische(v, z, weg(f, ab, n)); } return v; };
/* Wert mit Nachschwingen, 0 bis 1 */
const feder = (f, ab, n = 16, k = 1.5) => { const t = (f - ab) / n; return t <= 0 ? 0 : t >= 2.4 ? 1 : 1 - Math.exp(-3.2 * t) * Math.cos(t * PI2 * k / 1.5); };
/* Aufprall: 0 bis 1 mit zwei kleinen Sprüngen */
const fall = (f, ab, n) => { const t = (f - ab) / n; if (t <= 0) return 0; if (t < 1) return t * t; const u = (t - 1) / 0.6, v = (t - 1.6) / 0.35; return u < 1 ? 1 - 0.55 * u * (1 - u) : v < 1 ? 1 - 0.16 * v * (1 - v) : 1; };
const st = (w = 5, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="miter"${mehr}`;
const eck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${st(w)}${mehr}/>`;
const linie = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${st(w)}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${st(w)}${mehr}/>`;
const haken = (x, y, g, w = 12) => linie(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const blatt0 = (id, innen) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
/* Zeichnen auf den Flächen der Isometrie: x nach rechts, y nach unten, 24 je Bodeneinheit */
const matrix = (a, b, c, d, p) => `matrix(${a} ${b} ${c} ${d} ${r1(p[0])} ${r1(p[1])})`;
const aufRechts = (r, l, z, s) => matrix(s, -s / 2, 0, s, ipw(r, l, z, s));     // Fläche r = fest, von l (links) nach kleinerem l
const aufOben = (r, l, z, s) => matrix(s, s / 2, -s, s / 2, ipw(r, l, z, s));   // Boden
/* Gesicht für ein Ding: Mitte (x, y), Größe g, Stimmung, Blick (-1 bis 1) */
function gesicht(x, y, g, wie = "ruhig", bx = 0, by = 0, zu = false, ab = 34) {
  const a = ab * g, w = g < 0.4 ? 5 * g : 6 * Math.sqrt(g), auge = q => {
    const cx = x + q * a, r = (wie === "gross" ? 17 : 12) * g;
    if (zu || wie === "zu") return linie(`M${r1(cx - 14 * g)},${r1(y)}h${r1(28 * g)}`, w);
    if (wie === "froh") return linie(`M${r1(cx - 14 * g)},${r1(y + 6 * g)}Q${r1(cx)},${r1(y - 18 * g)} ${r1(cx + 14 * g)},${r1(y + 6 * g)}`, w);
    if (wie === "gross") return `<circle cx="${r1(cx)}" cy="${r1(y)}" r="${r1(25 * g)}" fill="${WEISS}"${st(w * 0.8)}/><circle cx="${r1(cx + bx * 12 * g)}" cy="${r1(y + by * 12 * g)}" r="${r1(10 * g)}"/>`;
    return `<circle cx="${r1(cx + bx * 9 * g)}" cy="${r1(y + by * 9 * g)}" r="${r1(r)}"/>`;
  };
  const braue = { traurig: [[-52, -26, -20, -42]], wuetend: [[-54, -42, -14, -24]] }[wie], m = y + 44 * g;
  let t = auge(-1) + auge(1);
  if (braue) for (const s of [-1, 1]) t += linie(`M${r1(x + s * (ab - 34 - braue[0][0]) * g)},${r1(y + braue[0][1] * g)}L${r1(x + s * (ab - 34 - braue[0][2]) * g)},${r1(y + braue[0][3] * g)}`, w);
  const X = q => r1(x + q * g), Y = q => r1(m + q * g);
  t += { ruhig: linie(`M${X(-16)},${Y(0)}Q${X(0)},${Y(12)} ${X(16)},${Y(0)}`, w), froh: linie(`M${X(-24)},${Y(-6)}Q${X(0)},${Y(26)} ${X(24)},${Y(-6)}`, w), traurig: linie(`M${X(-20)},${Y(10)}Q${X(0)},${Y(-10)} ${X(20)},${Y(10)}`, w), wuetend: linie(`M${X(-22)},${Y(6)}L${X(-8)},${Y(-4)}L${X(8)},${Y(6)}L${X(22)},${Y(-4)}`, w), gross: `<ellipse cx="${X(0)}" cy="${Y(8)}" rx="${r1(9 * g)}" ry="${r1(12 * g)}"/>`, zu: linie(`M${X(-14)},${Y(2)}h${r1(28 * g)}`, w), gerade: linie(`M${X(-16)},${Y(2)}h${r1(32 * g)}`, w) }[wie] || "";
  return t;
}
/* Arm oder Bein eines Dings, dazu eine Hand oder ein Fuß */
const arm = (p, b = 20, r = 17) => zug(p, b + 10, INK) + zug(p, b, WEISS) + `<circle cx="${r1(p.at(-1)[0])}" cy="${r1(p.at(-1)[1])}" r="${r}" fill="${WEISS}"${st(5)}/>`;
/* Note mit eckigem Kopf, Kopfmitte bei (0, 0); hoch: Hals nach oben */
const note = (g = 1, fahne = true, hoch = true, w = 6) => { const s = hoch ? 1 : -1; return `<polygon points="${ecken([[-22 * g, 6 * g], [-10 * g, -15 * g], [22 * g, -6 * g], [10 * g, 15 * g]])}"${st(w * 0.6)}/>` + linie(`M${r1(s * 17 * g)},${r1(-3 * s * g)}V${r1(-s * 96 * g)}${fahne ? `l${r1(30 * g)},${r1(s * 26 * g)}v${r1(s * 22 * g)}` : ""}`, w * g < 3 ? 3 : w); };
/* Punkt (r, z) um (r0, z0) gedreht, w in Grad, positiv nach +r */
const kipp = (r, z, r0, z0, w) => { const a = w * Math.PI / 180, x = (r - r0) * 24, y = z - z0; return [r0 + (x * Math.cos(a) + y * Math.sin(a)) / 24, z0 - x * Math.sin(a) + y * Math.cos(a)]; };

/* Bücherwand auf der Fläche r = fest: Reihen mit Rücken, x zählt in Zeichenmaß (24 je Bodeneinheit), Unterkante bei y = 0.
   frei: [x0, x1, z0, z1] bleibt leer. */
function ruecken(breit, reihen, hoch, id, frei = [], start = 1) {
  let t = "", n = start * 100;
  for (let q = 0; q < reihen; q++) {
    const z = q * hoch + 2; let x = 1.2;
    while (x < breit - 3) {
      const b = 2.6 + 2.8 * zufall(n), h = (hoch - 3) * (0.72 + 0.26 * zufall(n + 1)), art = Math.floor(5 * zufall(n + 2)); n += 3;
      const zu = frei.find(e => x + b > e[0] && x < e[1] && z + h > e[2] && z < e[3]);
      if (zu) { x = zu[1] + 0.4; continue; }
      if (x + b > breit - 1) break;
      if (zufall(n + 7) > 0.93) { x += b; continue; }
      t += `<rect x="${r1(x)}" y="${r1(-z - h)}" width="${r1(b)}" height="${r1(h)}" fill="${art === 3 ? `url(#${id})` : WEISS}"${st(0.55)}/>`;
      if (art < 2) t += linie(`M${r1(x)},${r1(-z - h + 2)}h${r1(b)}`, 0.55); else if (art === 2) t += linie(`M${r1(x + b / 2)},${r1(-z - h + 2.5)}v${r1(h * 0.45)}`, 0.8);
      x += b;
    }
  }
  return t;
}

/* ---- Bewegliche Figur und Dinge mit Gliedern (gleich in Paket 12 und 14) -- */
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
/* ---- Dinge mit Armen und Beinen -------------------------------------------
   blattwesen({ x, y, b, h, … }) zeichnet ein Blatt (oder eine andere flache Form) mit Gesicht, Armen und Beinen.
   x, y   Mitte zwischen den Füßen auf der Standfläche     b, h   Maße des Körpers     L   Beinlänge im Stand     w   Dicke der Glieder
   hub    [dx, dy] Verschiebung des Körpers gegen den Stand (dy nach unten geht in die Knie)     kipp   Drehung um die Hüfte
   biege  Krümmung vom unteren zum oberen Rand in Grad, nach rechts positiv     bauch   Ausbauchung der Seiten in Bildpunkten
   arme   je Seite { ab: [a, b] } Oberarm und Beugung in Grad (0 hängt, 90 zur Seite, 180 hoch), { zu: [X, Y] } Ort im Bild, { an: [u, v] } Ort auf dem Blatt;
          dazu lage: "vorn" | "hinten", hand: locker | offen | zeigen | faust
   beine  je Seite { fuss: [X, Y], winkel }; ohne Angabe stehen beide     dir   −1, 0, 1: Blick- und Laufrichtung der Knie und Schuhe
   inhalt(P) zeichnet auf das Blatt: P(u, v) gibt den Ort im Bild, u quer von der Mitte, v von oben (0) nach unten (h) */
const HANDFORM = { locker: [[3.1, 0, 5.2, -.2], [2.7, 2.2, 3.6, 4.8, 4.9, 6.6], 5], offen: [[3.1, 0, 6, -.3], [2.6, 2.4, 3.3, 5.2, 4.4, 7.3], 4.9], zeigen: [[3.1, 0, 9, 0], [2.6, 2.4, 3.3, 5, 4.4, 6.8], 3.6], faust: [[3.1, 0, 5, 0], [3, 1, 3.8, 1.6, 4.6, 1.6], 5.1] };
const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const huelle = (d, fuell = WEISS, s = 5) => `<path d="${d}" fill="${fuell}" stroke="${INK}" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round"/>`;
/* Ein Bein von der Hüfte H zum Fußpunkt F; dir 0: von vorn, Knie leicht nach außen (seite) */
function wesenbein(H, F, { dir = 0, winkel = 0, seite = 1, l = 45, w = 26, s = 5 } = {}) {
  const r = winkel * Math.PI / 180 * (dir || 1), dreh = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const um = winkel > 0 ? [w * .75 * dir, 0] : [-w * .3 * dir, 0], e = dreh([-um[0], -w * .62], r), A = [F[0] + um[0] + e[0], F[1] + um[1] + e[1]];
  const k = MENSCH.knochen(H, A, l, l, dir ? -dir : seite * -.5, w * .5), K = k.T;
  const schuh = dir ? [[-.52, -.1], [-.42, -.34], [.4, -.42], [1.12, -.12], [1.24, .28], [1.2, .62], [-.52, .62]].map(p => [p[0] * dir, p[1]]) : [[-.72, .1], [-.5, -.42], [.5, -.42], [.72, .1], [.74, .62], [-.74, .62]];
  return huelle(MENSCH.rohr(MENSCH.gebogen([H, k.E, K], w * .8), [w * .5, w * .46, w * .42]), WEISS, s) + huelle("M" + schuh.map(p => { const q = dreh([p[0] * w, p[1] * w], r); return r1(K[0] + q[0]) + " " + r1(K[1] + q[1]); }).join("L") + "Z", WEISS, s);
}
/* Ein Arm von der Schulter S zur Handfläche T; seite −1 links, 1 rechts im Bild */
function wesenarm(S, T, { seite = 1, l = 62, w = 24, hand = "locker", ellbogen, s = 5, daumen } = {}) {
  const k = MENSCH.knochen(S, T, l, l, ellbogen ?? (T[1] < S[1] - l * .6 ? seite * 1 : seite * -.8), w * .8), v = Math.atan2(k.T[1] - k.E[1], k.T[0] - k.E[0]), m = w / 9.4, H = [k.T[0] - Math.cos(v) * 4 * m, k.T[1] - Math.sin(v) * 4 * m];
  const [fi, da, r] = HANDFORM[hand], q = daumen ?? (Math.abs(Math.cos(v)) > .5 ? (Math.cos(v) > 0 ? -1 : 1) : (Math.sin(v) > 0 ? 1 : -1) * seite), z = p => { const o = []; for (let i = 0; i < p.length; i += 2) { const a = p[i] * m, b = p[i + 1] * m * q; o.push([H[0] + a * Math.cos(v) - b * Math.sin(v), H[1] + a * Math.sin(v) + b * Math.cos(v)]); } return o; };
  const zieh = (p, b, c) => `<path d="${MENSCH.offen(p)}" fill="none" stroke="${c}" stroke-width="${r1(b)}" stroke-linecap="round" stroke-linejoin="round"/>`, F = z(fi), D = z(da);
  return huelle(MENSCH.rohr(MENSCH.gebogen([S, k.E, H], w * .8), [w * .52, w * .5, w * .47, w * .43]), WEISS, s) + zieh(F, 2 * r * m + s, INK) + zieh(D, 4.4 * m + s, INK) + zieh(F, 2 * r * m - s, WEISS) + zieh(D, 4.4 * m - s, WEISS);
}
/* Gesicht um (0, 0); g Abstand der Augen. augen: punkt gross zu froh kneifen halb; brau −1 Sorge bis 1 streng oder null; mund wie bei der Hausfigur */
function miene(g, { seh = [0, 0], lid = 0, augen = "punkt", brau = null, mund = "froh", s = 5 } = {}) {
  const X = seh[0] * g * .22, Y = seh[1] * g * .18, st = (d, f = "none") => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round"/>`, n = (a, b) => r1(a) + " " + r1(b), a = lid > .8 && !["froh", "kneifen"].includes(augen) ? "zu" : augen;
  let o = [-1, 1].map(q => { const x = X + q * g / 2, r = g * (a === "gross" ? .17 : .125);
    return a === "zu" ? st(`M${n(x - g * .14, Y)}h${r1(g * .28)}`) : a === "froh" ? st(`M${n(x - g * .16, Y + g * .06)}Q${n(x, Y - g * .2)} ${n(x + g * .16, Y + g * .06)}`) : a === "kneifen" ? st(`M${n(x - q * -g * .14, Y - g * .12)}L${n(x - q * g * .12, Y)}L${n(x + q * g * .14, Y + g * .12)}`)
      : a === "halb" ? `<path d="M${n(x - g * .13, Y)}A${r1(g * .13)} ${r1(g * .15)} 0 0 0 ${n(x + g * .13, Y)}Z"/>` + st(`M${n(x - g * .17, Y)}h${r1(g * .34)}`) : `<ellipse cx="${r1(x)}" cy="${r1(Y)}" rx="${r1(r)}" ry="${r1(Math.max(r * 1.25 * (1 - lid), 1.5))}"/>`; }).join("");
  if (brau !== null) o += [-1, 1].map(q => st(`M${n(X + q * g * .72, Y - g * (.36 + .1 * brau))}L${n(X + q * g * .3, Y - g * (.36 - .1 * brau))}`)).join("");
  const mx = X * 1.25, my = g * .48 + Y * .5, P = (u, v) => n(mx + u * g, my + v * g);
  return o + ({ froh: () => st(`M${P(-.26, -.04)}Q${P(0, .26)} ${P(.26, -.04)}`), runter: () => st(`M${P(-.22, .1)}Q${P(0, -.16)} ${P(.22, .1)}`), gerade: () => st(`M${P(-.17, .02)}L${P(.17, .02)}`), schief: () => st(`M${P(-.18, .06)}L${P(.18, -.05)}`), lachen: () => st(`M${P(-.28, -.06)}L${P(.28, -.06)}Q${P(.22, .3)} ${P(0, .3)}Q${P(-.22, .3)} ${P(-.28, -.06)}Z`, WEISS),
    o: () => `<ellipse cx="${r1(mx)}" cy="${r1(my + .03 * g)}" rx="${r1(.09 * g)}" ry="${r1(.12 * g)}" fill="none" stroke="${INK}" stroke-width="${s}"/>`, welle: () => st(`M${P(-.27, .03)}Q${P(-.2, -.09)} ${P(-.135, .03)}T${P(0, .03)}T${P(.135, .03)}T${P(.27, .03)}`), gepresst: () => st(`M${P(-.2, 0)}Q${P(0, -.05)} ${P(.2, 0)}M${P(-.2, 0)}l${n(0, .05 * g)}M${P(.2, 0)}l${n(0, .05 * g)}`) }[mund] || (() => ""))();
}
/* Lage des Körpers: Hüfte, Schultern, Abbildung P */
function wesenlage(p) {
  const b = p.b, h = p.h, L = p.L ?? 84, hub = p.hub || [0, 0], U = [p.x + hub[0], p.y - L + hub[1]], k = (p.kipp || 0) * Math.PI / 180, B = (p.biege || 0) * Math.PI / 180, ba = p.bauch || 0;
  const P = (u, v) => { const t = Math.min(Math.max(1 - v / h, -.2), 1.3), a = k + B * t, z = t * h, q = Math.abs(B) < .001 ? [Math.sin(k) * z, -Math.cos(k) * z] : [h / B * (Math.cos(k) - Math.cos(a)), -h / B * (Math.sin(a) - Math.sin(k))], r = u + (b ? u / (b / 2) : 0) * ba * 4 * Math.max(t * (1 - t), 0); return [U[0] + q[0] + Math.cos(a) * r, U[1] + q[1] + Math.sin(a) * r]; };
  return { P, U, L, winkel: v => (k + B * (1 - v / h)) * 180 / Math.PI };
}
function blattwesen(p) {
  const { P, L, winkel } = wesenlage(p), { b, h } = p, w = p.w || 26, s = p.strich || 5, l = p.beinlang ?? L * .54, AL = p.armlang ?? 62, dir = p.dir || 0, sv = p.schulter ?? h * .42, weit = p.stand ?? b * .22;
  const hueft = [-1, 1].map(q => P(q * (dir ? weit * .8 : weit), h - s)), fuesse = [0, 1].map(i => p.beine?.[i] || { fuss: [p.x + (i ? 1 : -1) * weit, p.y] });
  const beine = [0, 1].map(i => wesenbein(hueft[i], fuesse[i].fuss, { dir, winkel: fuesse[i].winkel || 0, seite: i ? 1 : -1, l, w, s }));
  const schulter = [-1, 1].map(q => P(q * (b / 2 - w * .25), sv));
  const ort = (a, i) => { const q = i ? 1 : -1; if (a.von) return lerp2(ort(a.von, i), ort(a.nach, i), a.t); if (a.zu) return a.zu; if (a.an) return P(...a.an); const [o, e] = a.ab || [12, 8], A = o * Math.PI / 180, E = (o + e) * Math.PI / 180, S = schulter[i], c = Math.cos(winkel(sv) * Math.PI / 180), y = Math.sin(winkel(sv) * Math.PI / 180), d = [q * AL * (Math.sin(A) + Math.sin(E)), AL * (Math.cos(A) + Math.cos(E))]; return [S[0] + d[0] * c - d[1] * y, S[1] + d[0] * y + d[1] * c]; };
  const art = a => a.von ? { ...art(a.t < .5 ? a.von : a.nach) } : a, arme = [0, 1].map(i => { const a = p.arme?.[i] || {}, T = ort(a, i), q = art(a); return { T, lage: q.lage || "hinten", svg: wesenarm(schulter[i], T, { seite: i ? 1 : -1, l: AL, w: w * .92, hand: q.hand, ellbogen: q.ellbogen, daumen: q.daumen, s }) }; });
  const rand = []; const n = 12, ecke = p.ecke ?? 0;
  for (let i = 0; i <= n; i++) rand.push(P(-b / 2, h - h * i / n)); if (ecke) rand.push(P(b / 2 - ecke, 0), P(b / 2, ecke)); for (let i = 0; i <= n; i++) if (!ecke || h * i / n > ecke) rand.push(P(b / 2, h * i / n));
  const kontur = "M" + rand.map(q => r1(q[0]) + " " + r1(q[1])).join("L") + "Z", gv = p.gesicht ?? h * .2, [gx, gy] = P(0, gv);
  const eck = ecke ? huelle("M" + [P(b / 2 - ecke, 0), P(b / 2 - ecke, ecke), P(b / 2, ecke)].map(q => r1(q[0]) + " " + r1(q[1])).join("L") + "Z", WEISS, s) : "";
  const koerper = huelle(kontur, p.fuell || WEISS, s) + eck + (p.inhalt ? p.inhalt(P, winkel) : "") + `<g transform="translate(${r1(gx)} ${r1(gy)}) rotate(${r1(winkel(gv))})">${miene(p.auge || b * .3, { ...p.miene, s: Math.min(s, 5) })}</g>`;
  const v = i => arme[i].lage === "vorn" ? arme[i].svg : "", hi = i => arme[i].lage === "vorn" ? "" : arme[i].svg;
  return { svg: (p.hinten || "") + hi(0) + hi(1) + beine.join("") + koerper + (p.ding || "") + v(0) + v(1) + (p.vorn || ""), haende: arme.map(a => a.T), P, winkel, schulter };
}
const feld = (P, u, v, b, h, fuell = WEISS, w = 3.5) => `<path d="M${[[u, v], [u + b, v], [u + b, v + h], [u, v + h]].map(q => { const z = P(...q); return r1(z[0]) + " " + r1(z[1]); }).join("L")}Z" fill="${fuell}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
/* Gehen: MENSCH.gang rechnet die Füße, der Körper federt und die Arme schwingen mit */
function wesengang(f, { von, bis, y, ab = 0, L = 84, takt = 11, schritt = 17, lauf = false, weit = 40, arm = [14, 26] }) {
  const g = L / 26, r = MENSCH.gang(f, { von, bis, y, ab, g, takt, schritt, lauf }), dir = bis < von ? -1 : 1, an = r.unterwegs ? Math.min((f - ab) / 8, (ab + r.dauer - f) / 8, 1) : 0;
  const c = Math.cos(Math.PI * (f - ab) / takt) * Math.max(an, 0);
  return { x: r.x, y, dir: r.unterwegs ? dir : 0, hub: [lauf ? dir * schritt * g * .34 * Math.max(an, 0) : 0, (r.huefte[1] || 0) * g + Math.max(an, 0) * 3 * Math.abs(c)], kipp: dir * (lauf ? 7 : 2.5) * Math.max(an, 0) + 1.6 * c, biege: -3 * c,
    beine: r.beine.map((q, i) => ({ fuss: [q.fuss[0] + (i ? 1 : -1) * weit, y + Math.min(q.fuss[1] - y + (dir > 0 === !!i ? 3 * g : 0), 0)], winkel: q.winkel })), arme: [0, 1].map(i => ({ ab: [arm[0] + (i ? 1 : -1) * -c * dir * 26, arm[1]] })), unterwegs: r.unterwegs, dauer: r.dauer };
}

/* Schwarzer Quader: drei Flächen in Tinte, die Kanten zwischen ihnen weiß */
const schwarzkasten = (r, l, z, a, b, h, s, w = 3) => { const q = (...o) => ipw(...o, s).map(r1).join(" "); return kasten(r, l, z, a, b, h, s, INK, INK, INK, 4.5) + `<path d="M${q(r, l + b, z + h)}L${q(r + a, l + b, z + h)}L${q(r + a, l, z + h)}M${q(r + a, l + b, z + h)}L${q(r + a, l + b, z)}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linejoin="round"/>`; };

/* ---- 80 Regal wird Treppe ------------------------------------------------- */
const TREPPE = [[2, 5.3], [8, 4.45], [17, 3.6], [23, 2.75], [32, 1.9], [38, 1.05]];
const p13Treppe = {
  n: 270,
  baue(svg) {
    const s = this.s = 4.9, R1 = "url(#p13t-r)", L0 = -0.3, L1 = 6.5, Z = 92, B = (L1 - L0) * 24, P = (r, l, z = 0) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p13t-r", `<g transform="translate(1160 500)"><g class="w"></g><g class="a"></g><g class="s"></g><g class="p"></g></g>`);
    for (const k of "wap") this[k] = svg.querySelector("." + k);
    this.st = svg.querySelector(".s");
    const frei = TREPPE.map(([z, l]) => [(L1 - l - 0.85) * 24 - 0.3, (L1 - l) * 24 + 0.3, z - 1, z + 14]); frei.push([(L1 - 2.2) * 24, (L1 - 0.55) * 24, 47, 100]);
    let bretter = ""; for (let q = 0; q <= 6; q++) bretter += eck(0, -q * 15 - 2, B, 2, WEISS, 0.7);
    // unter jeder Stufe liegen Bücher als Stapel
    let stapel = ""; for (const [z, l] of TREPPE) { const u = Math.floor(z / 15) * 15 + 2, x = (L1 - l - 0.85) * 24; if (z > u) stapel += eck(x, -u - 5.4, 20.4, 5.4, WEISS, 0.6) + linie(`M${r1(x + 2)},${-u - 5.4}v5.400M${r1(x + 18)},${-u - 5.4}v5.400`, 0.6); }
    this.w.innerHTML = vieleck([P(0, L0), P(0, L1), P(3, L1), P(3, L0)], PAPIER, 5) + vieleck([P(0, L1), P(3, L1), P(3, L1, -7), P(0, L1, -7)], R1, 5) + vieleck([P(3, L1), P(3, L0), P(3, L0, -7), P(3, L1, -7)], WEISS, 5) +
      kasten(0, L0, 0, 0.7, L1 - L0, Z, s, R1, WEISS, WEISS, 6) + `<g transform="${aufRechts(0.7, L1, 0, s)}">${bretter}${ruecken(B, 6, 15, "p13t-r", frei)}${stapel}${eck((L1 - 2.15) * 24, -88, 38, 38, WEISS, 1)}</g>`;
  },
  zeige(f) {
    const s = this.s, P = (r, l, z = 0) => ipw(r, l, z, s), R1 = "url(#p13t-r)", L1 = 6.5, zu = f >= 258;
    // Fenster: Läden schwingen auf, draußen liegt ein grünes Feld
    const auf = zu ? 0 : feder(f, 196, 20, 0.9), x0 = (L1 - 2.15) * 24;
    let fe = "";
    if (auf > 0) fe = eck(x0 + 2, -86, 34, 34, PAPIER, 0.9) + `<path d="M${r1(x0 + 2)},-52V-62L${r1(x0 + 14)},-69L${r1(x0 + 24)},-63L${r1(x0 + 36)},-71V-52z" fill="${GRUEN}"${st(0.9)}/>` + `<circle cx="${r1(x0 + 27)}" cy="-78" r="3.4" fill="${WEISS}"${st(0.8)}/>`;
    const kl = Math.cos(Math.min(auf, 1.15) * Math.PI * 0.62) * 19, lf = (x, r) => { const q = kl * r, k = Math.abs(19 - Math.abs(kl)) * 0.28; return `<g transform="translate(${r1(x)} 0)">${vieleck([[0, -88], [q, -88 - k], [q, -50 + k], [0, -50]], WEISS, 1)}${[0, 1, 2, 3].map(i => linie(`M${r1(q * 0.18)},${-80 + i * 7.5}L${r1(q * 0.82)},${-80 + i * 7.5}`, 0.8)).join("")}</g>`; };
    setze(this.a, `<g transform="${aufRechts(0.7, L1, 0, s)}">${fe}${lf(x0, 1)}${lf(x0 + 38, -1)}</g>`);
    // Stufen: liegende Bücher schieben sich nacheinander aus der Wand
    let t = "";
    for (let i = 5; i >= 0; i--) {
      const [z, l] = TREPPE[i], u = zu ? 0 : feder(f, 14 + i * 9, 18, 1.1), a = 1.15 * u, g = `<g transform="${aufRechts(0.7 + a, l + 0.85, z + 5.4, s)}"><path d="M3,1.100v3.200M6.500,2.700h8.500" stroke="${WEISS}" stroke-width=".9" fill="none"/></g>`;
      t += (a > 0.02 ? schwarzkasten(0.7, l, z, a, 0.85, 5.4, s) : `<g transform="${aufRechts(0.7, l + 0.85, z + 5.4, s)}">${eck(0, 0, 20.4, 5.4, INK, 0.9)}</g>`) + g;
    }
    setze(this.st, t);
    // Die Person steigt hinauf: ein Fuß je Stufe, der Körper wandert mit
    const G = 2.85, orte = [[6.42, 0], ...TREPPE.map(([z, l]) => [l + 0.42, z + 5.4])], AB = 74, TA = 9, SCHR = 12, geh = klemme((f - AB) / TA, 0, SCHR), nr = Math.min(Math.floor(geh), SCHR - 1), v = f < AB ? 0 : geh >= SCHR ? 1 : geh - nr;
    // Schritt n setzt Fuß n % 2 eine Stufe höher, der andere folgt
    const stufe = (i, n) => { let q = 0; for (let k = 0; k < n; k++) if (k % 2 === i) q = Math.floor(k / 2) + 1; return q; }, ortF = (q, i) => P(1.3 + (i ? .16 : -.16), orte[q][0], orte[q][1]);
    const fu = [0, 1].map(i => { const a = ortF(stufe(i, nr), i), b = ortF(stufe(i, nr + 1), i), w = nr % 2 === i ? weich(v / .72) : 0, h = b[1] - a[1]; return { fuss: [mische(a[0], b[0], w), mische(a[1], b[1], klemme(w * 1.5, 0, 1)) - (nr % 2 === i && a[0] !== b[0] ? 26 * Math.sin(Math.PI * w) : 0)], winkel: nr % 2 === i ? 12 * Math.sin(Math.PI * w) : 0 }; });
    const rumpf = n => { const a = ortF(stufe(0, n), 0), b = ortF(stufe(1, n), 1), t = Math.max(a[1], b[1]); return [(a[0] + b[0]) / 2, mische(t, Math.min(a[1], b[1]), .35)]; }, r0 = rumpf(nr), r2 = rumpf(nr + 1), u = weich(v), sch = f >= AB && geh < SCHR ? Math.sin(Math.PI * v) : 0;
    let p = { x: mische(r0[0], r2[0], u), y: mische(r0[1], r2[1], weich((v - .15) / .85)), g: G, blick: 135, saat: 2, lehne: 6 * (f >= AB && geh < SCHR ? 1 : 0), beine: fu, arme: [0, 1].map(i => ({ winkel: [(nr % 2 === i ? -1 : 1) * 16 * sch, 14 + 10 * sch] })) };
    if (f < AB) p = { ...p, seh: [.2, -.5], kopf: { neig: -5 } };
    else if (geh >= SCHR) p = spielt(f, { ...p, lehne: 0, arme: [{}, {}], beine: fu }, [[194, 14, { augen: "gross", brauen: "hoch", mund: "o", beine: fu }], [214, 16, { ...MENSCH.freude(230, { blick: 270 }), blick: 270, augen: "froh", brauen: "keine", mund: "lachen", beine: fu }]]);
    if (f >= 230) p = { ...p, ...MENSCH.freude(f, { blick: 270 }), augen: "froh", mund: "lachen", beine: fu };
    setze(this.p, mensch(p));
  }
};

/* ---- 81 Buch leiht Mensch aus ------------------------------------------------ */
const p13Verleih = {
  n: 330,
  baue(svg) {
    const R1 = "url(#p13v-r)"; let r = "";
    // Hinten stehen Regal und Tresen, davor bleibt ein Weg: Dort laufen das Buch und die Person
    r += eck(100, 146, 960, 660, WEISS, 5);
    for (let i = 0; i < 3; i++) r += eck(122 + i * 312, 290, 292, 490, R1, 5);
    r += eck(100, 780, 960, 26, WEISS, 5) + [0, 1, 2].map(i => eck(122 + i * 312 + 91, 772, 110, 28, WEISS, 5) + linie(`M${122 + i * 312 + 107},786h${[60, 44, 68][i]}`, 3.5)).join("");
    r += `<g transform="translate(112 284) scale(5.6)">${ruecken(167, 1, 22, "p13v-r", [], 5)}</g>`;
    const th = eck(1420, 568, 380, 244, WEISS, 5) + eck(1392, 540, 436, 30, WEISS, 5) + linie("M1460,628h300M1460,668h300", 3.5);
    svg.innerHTML = blatt0("p13v-r", `${NATUR.platte(40, 1880, 910, { tiefe: 150, dicke: 20 })}${r}<g class="k"></g><g class="a"></g><g class="b"></g>${th}<g class="t"></g><g class="p"></g><g class="m"></g><g class="v"></g>`);
    for (const k of "kabtmpv") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    const FB = 884, FP = 878, G = 4.4, BL = 96, B = 206, H = 290, ST = 1300, TR = 1500, AUS = 2380, PF = 580, P1 = 1000, P2 = 1200, LO = 172, ZU = 238;
    // Das Buch: kommt herein, mustert die drei, zeigt, nimmt die Hand, stempelt am Tresen und geht hinaus
    const w1 = wesengang(f, { von: 2080, bis: ST, y: FB, ab: 0, L: BL, takt: 8, schritt: 36, weit: 44 }), w2 = wesengang(f, { von: ST, bis: TR, y: FB, ab: LO, L: BL, takt: 8, schritt: 23, weit: 44 }), w3 = wesengang(f, { von: TR, bis: AUS, y: FB, ab: ZU, L: BL, takt: 8, schritt: 23, weit: 44 });
    const b0 = f < LO ? w1 : f < ZU ? w2 : w3, li = f < 150, zeig_ = spanne(f, 84, 12, 118, 12), hand_ = weich((f - 148) / 12), sucht = f >= 64 && f < 84 ? -Math.cos((f - 64) * .3) : f < 150 ? -.9 : .8;
    // Die Person mit Brille meldet sich, steigt aus dem Fach nach vorn auf den Weg und geht mit
    const g1 = MENSCH.gang(f, { von: [PF, 776], bis: [P1, FP], g: G, ab: 122, takt: 8, schritt: 22 }), g2 = MENSCH.gang(f, { von: P1, bis: P2, y: FP, g: G, ab: LO, takt: 8, schritt: 22 }), g3 = MENSCH.gang(f, { von: P2, bis: P2 + AUS - TR, y: FP, g: G, ab: ZU, takt: 8, schritt: 22 });
    const meldet = f => spielt(f, { x: PF, y: 776, g: G, wer: "brille", saat: 3, mund: "gerade" }, [[92, 10, { arme: [{}, { winkel: [30, 118], hand: "zeigen", lage: "vorn" }], augen: "gross", brauen: "hoch", mund: "o" }], [108, 12, { arme: [{}, { winkel: [140, 20], hand: "offen" }], augen: "froh", brauen: "keine", mund: "lachen" }]]);
    let p = f < 122 ? meldet(f) : MENSCH.antritt(meldet(121), { ...(f < LO ? g1 : f < ZU ? g2 : g3), g: G, wer: "brille", saat: 3, kopf: {}, augen: f < 140 ? "froh" : "punkt", brauen: "keine", mund: "lachen" }, f - 122, 9);
    const treff = [b0.x - B / 2 - 72, FB - BL - 50 + (b0.hub?.[1] || 0)];
    if (hand_ > 0) p.arme = [p.arme[0], { von: p.arme[1], nach: { zu: [treff[0] - 6, treff[1]], hand: "offen", lage: "hinten" }, t: hand_ }];
    // Stempel: liegt auf dem Tresen, das Buch drückt ihn auf den Leihschein
    const SX = 1650, SY = 470, nimmt = weich((f - 200) / 9), hebt = spanne(f, 206, 8, 228, 8), druck = Math.pow(Math.sin(Math.PI * klemme((f - 214) / 10, 0, 1)), 2), da = f >= 219, stemp = [mische(1722, SX, hebt), mische(540, SY + 33 - 66 * (1 - druck), hebt)];
    const s = { x: b0.x, y: FB, b: B, h: H, L: BL, w: 28, dir: b0.dir, hub: b0.hub, kipp: b0.unterwegs ? b0.kipp : 1.2 * Math.sin(f * .07) + 5 * spanne(f, 204, 10, 230, 10), biege: 0, beine: b0.unterwegs ? b0.beine : undefined, stand: 44, armlang: 84, auge: 74, gesicht: 86,
      miene: { seh: [sucht, f >= 200 && f < 236 ? .1 : 0], mund: f >= 112 ? "froh" : f >= 64 && f < 84 ? "gerade" : "froh", augen: f >= 118 && f < 148 ? "froh" : "punkt", lid: [40, 104, 190, 262].some(q => f >= q && f < q + 4) ? 1 : 0 } };
    const ruhe = q => b0.unterwegs ? b0.arme[q] : { ab: [12, 16] };
    s.arme = [{ von: { von: ruhe(0), nach: { zu: [b0.x - B / 2 - 150, FB - BL - 190], hand: "zeigen" }, t: zeig_ }, nach: { zu: treff, hand: "offen", lage: "vorn" }, t: hand_ }, { von: ruhe(1), nach: { zu: [stemp[0], stemp[1] - 84], hand: "faust", lage: "vorn" }, t: spanne(f, 198, 10, 232, 10) }];
    if (zeig_ <= 0 && hand_ <= 0) s.arme[0] = ruhe(0);
    const lage = wesenlage(s), LP = lage.P; s.hinten = ""; s.inhalt = P => feld(P, -B / 2, 0, 30, H, "url(#p13v-r)", 5) + linie(`M${P(-44, H - 62).map(r1)}L${P(80, H - 62).map(r1)}M${P(-44, H - 38).map(r1)}L${P(40, H - 38).map(r1)}`, 3.5);
    const seiten = vieleck([LP(-B / 2 + 12, 0), LP(-B / 2 + 26, -16), LP(B / 2 + 16, -16), LP(B / 2, 0)], WEISS, 5) + vieleck([LP(B / 2, 0), LP(B / 2 + 16, -16), LP(B / 2 + 16, H - 16), LP(B / 2, H)], WEISS, 5) + linie(`M${LP(B / 2 + 8, -8).map(r1)}L${LP(B / 2 + 8, H - 8).map(r1)}`, 3);
    const W0 = blattwesen(s), halt = nimmt > 0 && f < 236;
    // Seiten des Buchs liegen über dem rechten Arm im Hintergrund, der Arm mit dem Stempel davor
    setze(this.m, seiten + W0.svg);
    const fach = f < 134; const bild = mensch(p); setze(this.p, fach ? "" : bild);
    const andere = (el, x, wer, ab, saat) => setze(el, mensch(spielt(f, { x, y: 776, g: G, wer, saat, mund: "gerade" }, [[74 + ab, 10, { seh: [.7, 0], augen: "gross" }], [124 + ab, 12, { seh: [x < 580 ? .9 : -.9, .2], brauen: "hoch", mund: "o" }], [170 + ab, 12, { seh: [.9, .2], brauen: "keine", augen: "punkt", mund: "klein" }], [252 + ab, 14, { seh: [0, 0], arme: [{ winkel: [24, 88], hand: "offen" }, { winkel: [24, 88], hand: "offen" }], brauen: "hoch", mund: "schief" }]])));
    andere(this.a, 268, "afro", 0, 5); andere(this.b, 892, "bart", 4, 6);
    // Leihschein auf dem Tresen; im leeren Fach bleibt ein Zettel hängen
    setze(this.t, `${eck(SX - 92, 366, 184, 174, WEISS, 5)}${linie(`M${SX - 66},396h132M${SX - 66},418h92`, 3.5)}${da ? eck(SX - 32, 438, 64, 64, GRUEN, 5) + haken(SX, 471, 48, 9) : eck(SX - 32, 438, 64, 64, WEISS, 3.5, ' stroke-dasharray="8 7"')}`);
    const stempel = `<g transform="translate(${stemp.map(r1).join(" ")})">${eck(-38, -30, 76, 30, WEISS, 5)}${eck(-10, -88, 20, 58, WEISS, 5)}${eck(-22, -104, 44, 22, WEISS, 5)}</g>`;
    if (halt) setze(this.m, seiten + blattwesen({ ...s, ding: stempel }).svg); setze(this.v, "");
    if (!halt) this.t.innerHTML += "", setze(this.t, this.t.alt + stempel);
    const zet = feder(f, 150, 14); let z = zet > 0 ? `<g transform="translate(580 ${r1(mische(250, 500, Math.min(zet, 1.1)))}) rotate(${r1(5 * Math.sin(f * 0.07))})">${linie("M0,-204V-50", 3.5)}${eck(-70, -50, 140, 170, WEISS, 5)}${linie("M-44,-16h88M-44,10h60", 3.5)}<circle cx="0" cy="56" r="20" fill="none"${st(4)}/><path d="M-34,100q34,-40 68,0" fill="none"${st(4)}/></g>` : "";
    setze(this.k, z + (fach ? bild : ""));
  }
};

/* ---- 82 Wohnzimmer entrollt sich ------------------------------------------------ */
const p13Teppich = {
  n: 280,
  baue(svg) {
    const s = this.s = 5.6, R1 = "url(#p13w-r)", P = (r, l, z = 0) => ipw(r, l, z, s); let fugen = "";
    for (let i = 0; i < 7; i++) fugen += `M${P(i, 0).map(r1)}L${P(i, 5.4).map(r1)}`; for (let i = 1; i < 6; i++) fugen += `M${P(-1, i * 0.9).map(r1)}L${P(7, i * 0.9).map(r1)}`;
    svg.innerHTML = blatt0("p13w-r", `<g transform="translate(924 250) scale(.93)">${vieleck([P(-1, 0), P(-1, 5.4), P(7, 5.4), P(7, 0)], PAPIER, 5)}${linie(fugen, 1.6)}${vieleck([P(-1, 5.4), P(7, 5.4), P(7, 5.4, -7), P(-1, 5.4, -7)], R1, 5)}${vieleck([P(7, 5.4), P(7, 0), P(7, 0, -7), P(7, 5.4, -7)], WEISS, 5)}<g class="t"></g><g class="a"></g><g class="d"></g><g class="m"></g><g class="p"></g><g class="r"></g></g>`);
    for (const k of "tadmrp") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    const s = this.s, P = (r, l, z = 0) => ipw(r, l, z, s), R1 = "url(#p13w-r)", zu = false, LA = 0.7, LB = 3.9, K = (r, l, z, a, b, h, o = WEISS, w = 5) => kasten(r, l, z, a, b, h, s, R1, o, WEISS, w);
    // Teppich: Fläche wächst, die Rolle wird dünner
    const u = zu ? 0 : weg(f, 16, 104), rr = mische(1.05, 5.9, u), ra = mische(0.36, 0.1, u);
    if (u > 0.005) {
      const e = rr - 0.05;
      const rand = e > 1.2 ? linie(`M${P(0.75, LA + 0.22).map(r1)}L${P(0.75, LB - 0.22).map(r1)}M${P(0.75, LA + 0.22).map(r1)}L${P(e, LA + 0.22).map(r1)}M${P(0.75, LB - 0.22).map(r1)}L${P(e, LB - 0.22).map(r1)}`, 3) : "";
      let muster = ""; for (let q = 1.35; q < e - 0.3; q += 0.75) for (const l of [1.5, 2.3, 3.1]) muster += vieleck([P(q - 0.16, l), P(q, l + 0.16), P(q + 0.16, l), P(q, l - 0.16)], WEISS, 2.5);
      let fr = ""; for (let l = LA + 0.1; l < LB; l += 0.2) fr += `M${P(0.5, l).map(r1)}L${P(0.36, l).map(r1)}`;
      setze(this.t, vieleck([P(0.5, LA), P(0.5, LB), P(e, LB), P(e, LA)], R1, 5) + rand + muster + linie(fr, 3));
    } else setze(this.t, "");
    // Rolle: Körper längs l mit Spirale an der Stirn
    const N = 16, ring = q => Array.from({ length: N }, (_, i) => { const w = PI2 * i / N; return [rr + q * Math.cos(w), (ra + q * Math.sin(w)) * 24]; });
    let sp = ""; const dreh = -(rr - 1.05) / 0.25; for (let i = 0; i <= 40; i++) { const w = dreh + i * 0.36, q = ra * (1 - i / 44); sp += (i ? "L" : "M") + P(rr + q * Math.cos(w), LB, (ra + q * Math.sin(w)) * 24).map(r1); }
    // Umriss der Rolle: beide Stirnkreise und die Verbindungen als Hülle aus Vierecken
    let ro = ""; const K0 = ring(ra); for (let i = 0; i < N; i++) { const [a1, b1] = K0[i], [a2, b2] = K0[(i + 1) % N]; ro += `<polygon points="${ecken([P(a1, LB, b1), P(a2, LB, b2), P(a2, LA, b2), P(a1, LA, b1)])}" fill="${WEISS}" stroke="${WEISS}" stroke-width="1"/>`; }
    const pr = K0.map(([a, b]) => [P(a, LB, b), P(a, LA, b)]), quer = pr.map(q => q[0][0] * 0.4472 + q[0][1] * 0.8944), i1 = quer.indexOf(Math.min(...quer)), i2 = quer.indexOf(Math.max(...quer));
    const rolle = ra > 0 ? ro + `<polygon points="${ecken(K0.map(([a, b]) => P(a, LA, b)))}" fill="none"${st(5)}/>` + `<polygon points="${ecken([pr[i1][0], pr[i1][1], pr[i2][1], pr[i2][0]])}" fill="${WEISS}"/>` + linie(`M${pr[i1][0].map(r1)}L${pr[i1][1].map(r1)}M${pr[i2][0].map(r1)}L${pr[i2][1].map(r1)}`, 5) + `<polygon points="${ecken(K0.map(([a, b]) => P(a, LB, b)))}" fill="${WEISS}"${st(5)}/>` + linie(sp, 3) : "";
    setze(this.r, zu || u < 0.995 ? rolle : "");
    // Möbel klappen aus dem Teppich hoch, sobald die Rolle vorbei ist
    const h = ab => zu ? 0 : feder(f, ab, 17, 1.2); let d = "", v = "";
    const hl = h(52), hs = h(66), hp = h(84), ht = h(98), an = f >= 126 && !zu;
    if (hl > 0) d += K(1.0, 0.86, 0, 0.42, 0.42, 3 * hl, INK, 4) + linie(`M${P(1.21, 1.07, 3 * hl).map(r1)}L${P(1.21, 1.07, 42 * hl).map(r1)}`, 6) + K(0.96, 0.82, 40 * hl, 0.5, 0.5, 15 * hl, WEISS, 5) + (an ? `<polygon points="${ecken([P(0.96, 1.32, 40), P(1.46, 1.32, 40), P(1.46, 1.32, 55), P(0.96, 1.32, 55)])}" fill="${GRUEN}"${st(5)}/><polygon points="${ecken([P(1.46, 1.32, 40), P(1.46, 0.82, 40), P(1.46, 0.82, 55), P(1.46, 1.32, 55)])}" fill="${GRUEN}"${st(5)}/>` : "");
    if (hs > 0) d += K(0.95, 1.55, 0, 0.28, 1.9, 36 * hs) + K(1.2, 1.55, 0, 0.8, 0.24, 25 * hs) + K(1.2, 1.79, 0, 0.8, 1.42, 17 * hs) + linie(`M${P(2, 2.5, 0).map(r1)}L${P(2, 2.5, 17 * hs).map(r1)}L${P(1.23, 2.5, 17 * hs).map(r1)}`, 3.5);
    setze(this.a, d);
    if (hs > 0) v += K(1.2, 3.21, 0, 0.8, 0.24, 25 * hs);
    if (hp > 0) { const [x, y] = P(3.3, 1.15, 12 * hp); v += K(3.1, 0.95, 0, 0.4, 0.4, 12 * hp, INK) + [[-42, -96], [44, -92], [-14, -132], [20, -126]].map(([a, b]) => `<path d="M${r1(x)},${r1(y)}q${r1(a * 1.1)},${r1(b * 0.3 * hp)} ${a},${r1(b * hp)}q${r1(-a * 0.1 + 10)},${r1(-b * 0.5 * hp)} ${-a},${r1(-b * hp)}z" fill="${WEISS}"${st(4.5)}/>`).join(""); }
    if (ht > 0) { const z = 13 * ht; for (const [a, b] of [[2.75, 1.95], [2.75, 3.05], [3.4, 3.05], [3.4, 1.95]]) v += linie(`M${P(a, b).map(r1)}L${P(a, b, z).map(r1)}`, 5); v += K(2.65, 1.85, z, 0.85, 1.3, 2.5) + K(2.95, 2.55, z + 2.5, 0.2, 0.2, 5 * ht, INK, 4) + K(2.85, 2.05, z + 2.5, 0.34, 0.24, 2.4 * ht, WEISS, 3.5); }
    setze(this.m, v);
    // Wer ausrollt, schiebt die Rolle mit beiden Händen und lädt am Ende ein
    const G = 4.1, r0 = rr - mische(.7, 0.38, u), PL = 2.3, fern = x => P(x, PL), rollt = f >= 16 && f < 118, weg0 = (r0 - (1.05 - .7)) , SW = 0.34, ph = weg0 / SW, k0 = Math.floor(ph), v0 = ph - k0;
    // Füße nach dem zurückgelegten Weg: Jeder steht, bis der andere aufgesetzt hat
    const fr = i => { const n = k0 % 2 === i ? v0 : 0, basis = (k0 - (k0 % 2 === i ? 1 : 0)) * SW, a = Math.max(basis, 0), z = (k0 + 1) * SW, q = 0.02 + (k0 % 2 === i ? mische(a, z, weich(n)) : k0 * SW); const o = P(q, PL + (i ? -.17 : .17)); return { fuss: [o[0], o[1] - (k0 % 2 === i ? 13 * Math.sin(Math.PI * n) : 0)], winkel: k0 % 2 === i ? 16 * Math.sin(Math.PI * n) : 0 }; };
    const tief = mische(1, 1.35, u), HA = q => { const o = P(rr - ra * .8, PL + q, ra * 24 * 1.72); return { zu: o, hand: "offen" }; }, [px, py] = fern(r0), schiebt = { x: px, y: py, g: G, blick: 45, saat: 3, lehne: mische(38, 44, u), kruemme: mische(24, 32, u), huefte: [-9, mische(12, 14, u)], kopf: { neig: -14 }, arme: [HA(.12), HA(-.42)], mund: "laecheln", seh: [.2, .4], beine: [fr(0), fr(1)] };
    let p = schiebt; if (f < 16) p = { ...schiebt, beine: [fr(0), fr(1)] };
    if (f >= 106) { const S0 = { ...schiebt }; p = spielt(f, S0, [[108, 18, { lehne: 0, kruemme: 0, huefte: [0, 0], kopf: { neig: 0 }, arme: HAENGT, seh: [0, 0], beine: fussstand({ ...S0 }) }], [138, 14, { blick: 20, arme: [{ winkel: [66, 24], hand: "offen" }, {}], augen: "froh", mund: "lachen" }]]); }
    setze(this.p, mensch(p));
    // Jemand kommt vorbei, setzt sich und winkt
    const da = f >= 126, G1 = P(2.35, 7.6), G2 = P(2.35, 2.5), kom = MENSCH.gang(f, { von: G1, bis: G2, g: G, ab: 126, takt: 7, schritt: 21, blick: 135 }), l = 2.5 + (kom.x - G2[0]) / (G1[0] - G2[0]) * 5.1, kommt = f < 126 + kom.dauer, T2 = 126 + kom.dauer;
    if (da) { const FU = [P(2.32, 2.68), P(2.32, 2.34)].map(q => ({ fuss: q })), Q = spielt(f, { x: G2[0], y: G2[1], g: G, blick: 135, wer: "afro", saat: 6, mund: "laecheln" }, [[T2, 12, { blick: 45, beine: FU }], [T2 + 14, 14, { huefte: [-15, 9.5], lehne: 0, beine: FU, arme: [{ winkel: [18, 34] }, { winkel: [18, 34] }] }], [T2 + 34, 12, { arme: [{ winkel: [18, 34] }, { winkel: [132, 24], hand: "offen" }], augen: "froh", mund: "lachen", beine: FU }]]);
      if (f >= T2 + 46) Q.arme = [Q.arme[0], { winkel: [132 + 13 * Math.sin((f - T2 - 46) * .36), 24], hand: "offen" }];
      setze(this.d, mensch(kommt ? { ...kom, g: G, wer: "afro", saat: 6, mund: "laecheln" } : Q)); }
    zeig(this.d, da);
    // Reihenfolge: gehende Person vor den Möbeln, sitzende hinter dem Tisch
    const vorn = da && kommt && l > 3.3; if (vorn !== this.vorn) { this.vorn = vorn; this.m.parentNode.insertBefore(this.d, vorn ? this.r : this.m); }
  }
};

/* ---- 110 Psst mit Wirkung ------------------------------------------------------ */
/* Punkte eines Elements im eigenen Maß: [[geschlossen, [[x, y], …]], …], Strecken in Stücke von rund 60 Bildpunkten geteilt */
function punkte(e, g) {
  const aus = [], zahl = t => (t.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []).map(Number), att = n => +e.getAttribute(n) || 0, teil = (l, a, b) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * g / 60)); for (let i = 1; i <= n; i++) l.push([mische(a[0], b[0], i / n), mische(a[1], b[1], i / n)]); };
  const zug0 = (p, zu) => { const l = [p[0]]; for (let i = 1; i < p.length; i++) teil(l, p[i - 1], p[i]); if (zu) { teil(l, p.at(-1), p[0]); l.pop(); } aus.push([zu, l]); };
  if (e.tagName === "polygon" || e.tagName === "polyline") { const v = zahl(e.getAttribute("points")), p = []; for (let i = 0; i < v.length; i += 2) p.push([v[i], v[i + 1]]); if (p.length > 1) zug0(p, e.tagName === "polygon"); return aus; }
  if (e.tagName === "line") { zug0([[att("x1"), att("y1")], [att("x2"), att("y2")]], false); return aus; }
  if (e.tagName === "rect") { const x = att("x"), y = att("y"), b = att("width"), h = att("height"); zug0([[x, y], [x + b, y], [x + b, y + h], [x, y + h]], true); return aus; }
  let x = 0, y = 0, x0 = 0, y0 = 0, l = null;
  for (const [, c, r] of e.getAttribute("d").matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const C = c.toUpperCase(), rel = c !== C, v = zahl(r), n = { M: 2, L: 2, T: 2, H: 1, V: 1, Q: 4, C: 6, Z: 0 }[C];
    if (n === undefined || C === "T") return null;
    if (C === "Z") { if (l) { teil(l, [x, y], [x0, y0]); l.pop(); aus.push([true, l]); l = null; } x = x0; y = y0; continue; }
    for (let i = 0; i < v.length; i += n) {
      const q = v.slice(i, i + n).map((w, k) => C === "V" ? (rel ? y : 0) + w : (rel ? (k % 2 ? y : x) : 0) + w), a = [x, y];
      if (C === "M" && i === 0) { if (l) aus.push([false, l]); [x, y] = q; x0 = x; y0 = y; l = [[x, y]]; continue; }
      if (!l) l = [[x, y]];
      if (C === "Q" || C === "C") {
        const p = C === "Q" ? [a, [q[0], q[1]], [q[2], q[3]]] : [a, [q[0], q[1]], [q[2], q[3]], [q[4], q[5]]], N = 6;
        for (let k = 1; k <= N; k++) { let s = p; while (s.length > 1) s = s.slice(1).map((w, j) => [mische(s[j][0], w[0], k / N), mische(s[j][1], w[1], k / N)]); l.push(s[0]); }
        [x, y] = p.at(-1);
      } else { x = C === "V" ? x : q[0]; y = C === "H" ? y : C === "V" ? q[0] : q[1]; teil(l, a, [x, y]); }
    }
  }
  if (l) aus.push([false, l]);
  return aus;
}
const p13Psst = {
  n: 230, vorlage: { bild: "ausleihe" },
  baue(svg, v, o) {
    svg.innerHTML = `<g class="s">${szene(o.bild, "p13p")}</g><g class="z"></g><g class="p"></g><g class="q"></g>`;
    for (const k of "szpq") this[k] = svg.querySelector("." + k);
    // Jede Linie der Szene als Punktfolge; das Wellenfeld liegt über dem ganzen Bild, damit Kanten und Flächen verbunden bleiben
    this.l = [];
    for (const e of this.s.querySelectorAll("polygon,polyline,path,line,rect")) {
      if (e.closest("defs,clipPath,pattern")) continue;
      const m = new DOMMatrix(); for (let p = e; p !== svg; p = p.parentNode) { const t = p.transform && p.transform.baseVal.consolidate(); if (t) m.preMultiplySelf(new DOMMatrix([t.matrix.a, t.matrix.b, t.matrix.c, t.matrix.d, t.matrix.e, t.matrix.f])); }
      if (e.tagName === "rect" && +e.getAttribute("width") >= W) continue;
      const g = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)), p = punkte(e, g); if (!p || !p.length) continue;
      const u = m.inverse();
      this.l.push({ e, zug: p.map(([zu, l]) => [zu, l.map(([x, y]) => [x, y, m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f])]), u: [u.a, u.b, u.c, u.d] });
    }
    // Nur Pfade lassen sich verbiegen: Flächen und Linien werden zu Pfaden mit denselben Angaben
    for (const q of this.l) if (q.e.tagName !== "path") {
      const n = document.createElementNS(NS, "path"); for (const a of q.e.attributes) if (!["points", "x", "y", "width", "height", "x1", "y1", "x2", "y2"].includes(a.name)) n.setAttribute(a.name, a.value);
      if (q.e.tagName === "polyline" && !n.hasAttribute("fill")) n.setAttribute("fill", "none");
      q.e.replaceWith(n); q.e = n;
    }
    // Lärmzeichen über bis zu sieben Dingen
    const [ox, oy] = versatz(weltIn(this.s)), alle = [...this.s.querySelectorAll("[data-id]")].map(mitteVon).map(([x, y, b, h]) => [x + ox, y + oy - h / 2 - 34, b, h]).filter(q => q[2] > 30 && q[0] > 120 && q[0] < W - 120 && q[1] > 40 && q[1] < 720);
    this.laerm = []; for (const q of alle) if (this.laerm.length < 7 && this.laerm.every(a => Math.hypot(a[0] - q[0], a[1] - q[1]) > 210)) this.laerm.push(q);
    this.stand = -1;
  },
  zeige(f) {
    // Unruhe wächst, reißt beim „Psst“ ab
    const still = 112, A = f < still ? 7 * weg(f, 8, 50) : 7 * Math.max(0, 1 - (f - still) / 4), w = f * 0.23, key = A < 0.05 ? "ruhe" : f;
    if (key !== this.stand) {
      this.stand = key;
      for (const q of this.l) {
        let d = "";
        for (const [zu, l] of q.zug) {
          for (let i = 0; i < l.length; i++) {
            const [x, y, X, Y] = l[i];
            if (A < 0.05) { d += (i ? "L" : "M") + r1(x) + " " + r1(y); continue; }
            const dx = A * (Math.sin(Y * 0.031 + w) + 0.5 * Math.sin(X * 0.043 - w * 1.4 + 1)), dy = A * (Math.sin(X * 0.034 - w * 0.9 + 2) + 0.5 * Math.sin(Y * 0.047 + w * 1.3));
            d += (i ? "L" : "M") + r1(x + q.u[0] * dx + q.u[2] * dy) + " " + r1(y + q.u[1] * dx + q.u[3] * dy);
          }
          if (zu) d += "Z";
        }
        q.e.setAttribute("d", d);
      }
    }
    // Zacken: springen im Takt auf, werden beim „Psst“ zu geraden Strichen und verschwinden
    const flach = f < still ? 1 : Math.max(0, 1 - (f - still) / 5), kurz = 1 - weg(f, still + 12, 16);
    setze(this.z, f > 12 && kurz > 0.01 ? this.laerm.map(([x, y], i) => {
      const g = f < still ? feder(f, 14 + i * 7, 10) : 1, h = 26 * flach * (0.75 + 0.25 * Math.sin(f * 0.5 + i * 2)), b = 21 * g * kurz; if (b < 1) return "";
      const p = [-3, -2, -1, 0, 1, 2, 3].map(k => [x + k * b, y - 10 + (k % 2 ? -h : h * 0.5)]); return zug(p, 20, PAPIER) + `<polyline points="${ecken(p)}" fill="none"${st(8)}/>`;
    }).join("") : "");
    // Die Person taucht vorn auf und legt den Zeigefinger an die Lippen: Fäustling und Unterarm sind die große Hand
    const g = 12, x = 1390, hoch = bahn(f, 0, [66, 24, 1], [186, 26, 0]), y = mische(2240, 1610, hoch), an = hoch > 0;
    zeig(this.p, an); zeig(this.q, an);
    if (an) {
      const u = weg(f, 86, 18) * (1 - weg(f, 160, 20)), leise = f >= 98 && f < 164, neig = 5 * u + (leise ? 1.2 * Math.sin((f - 98) * .16) : 0);
      const p = { x, y, g, blick: 0, saat: 4, kopf: { neig }, arme: [{ winkel: [10, 6], lage: "hinten" }, { winkel: [mische(10, 30, u), 0], lage: "hinten" }], augen: f >= 166 ? "sanft" : "punkt", brauen: leise ? "hoch" : "keine", mund: leise ? "o" : f >= 166 ? "laecheln" : "gerade", seh: leise ? [0, 0] : [-.3, -.2] }, S = MENSCH.stelle({ ...p, ding: "@@" });
      setze(this.p, mensch({ ...p, strich: 6.5 }));
      const M = [S.kopf[0] - 4, S.kopf[1] + 5.2 * g], K = [mische(x + 330, M[0], u), mische(1420, M[1] - 26, u)];
      setze(this.q, u > 0 ? handZeichnen({ haltung: "zeigt", ansicht: "ruecken", x: K[0], y: K[1], g: .5, dreh: mische(18, -24, u), an: "zeigefinger", arm: 1600, strich: 6.5 }).ganz : "");
    }
  }
};

/* ---- 111 Bibliothek der Dinge ----------------------------------------------------- */
const p13Dinge = {
  n: 400,
  baue(svg) {
    const s = this.s = 4.3, R1 = "url(#p13d-r)", P = (r, l, z = 0) => ipw(r, l, z, s), L1 = 5.2, B = L1 * 24;
    svg.innerHTML = blatt0("p13d-r", `<defs><clipPath id="p13d-c"><rect x="16.800" y="-200" width="400" height="400"/></clipPath></defs><g transform="translate(908 356)">${vieleck([P(0, 0), P(0, 5.9), P(7, 5.9), P(7, 0)], PAPIER, 5)}${vieleck([P(0, 5.9), P(7, 5.9), P(7, 5.9, -7), P(0, 5.9, -7)], R1, 5)}${vieleck([P(7, 5.9), P(7, 0), P(7, 0, -7), P(7, 5.9, -7)], WEISS, 5)}<g class="w"></g><g class="a"></g><g class="p"></g><g class="b"></g></g>`);
    for (const k of "wapb") this[k] = svg.querySelector("." + k);
    // Drei Fächer für Bohrmaschine, Leiter und Kanu, mit Schild
    const F = this.f = [[3.85, 0.62, 32, 12], [2.2, 0.95, 47, 6], [0.75, 1.15, 2, 12]], x = (l, b) => (L1 - l - b) * 24;
    let t = ""; for (let q = 0; q <= 5; q++) t += eck(0, -q * 15 - 2, B, 2, WEISS, 0.8);
    t += ruecken(B, 5, 15, "p13d-r", F.map(([l, b, z, h]) => [x(l, b) - 0.3, x(l, b) + b * 24 + 0.3, z - 1, z + 14]), 3);
    t += F.map(([l, b, z, h]) => eck(x(l, b), -z - h, b * 24, h, R1, 0.8) + eck(x(l, b) + b * 12 - 4, -z + 0.2, 8, 2.6, WEISS, 0.8)).join("");
    this.w.innerHTML = kasten(0, 0, 0, 0.7, L1, 77, s, R1, WEISS, WEISS, 5) + `<g transform="${aufRechts(0.7, L1, 0, s)}">${t}</g>`;
  },
  kanu(r0, l, z, ab = 0.7) {
    // Kanu längs r: Rand als Linse, Rumpf darunter; nur der Teil vor der Regalwand
    const s = this.s, LG = 4.7, N = 24, kl = [], oben = [], unten = [], mitte = l + 0.5;
    for (let i = 0; i <= N; i++) { const t = i / N, r = r0 + t * LG; if (r < ab) continue; const b = 0.5 * Math.pow(Math.sin(Math.PI * t), 0.62), h = z + 9.5 + 4.5 * Math.pow(Math.abs(2 * t - 1), 2.4); oben.push(ipw(r, mitte - b, h, s)); unten.push(ipw(r, mitte + b, h, s)); kl.push(ipw(r + 0.12 * (1 - 2 * t), mitte + b * 0.55, z + 1.2 * Math.pow(Math.abs(2 * t - 1), 4), s)); }
    if (oben.length < 2) return "";
    let q = ""; for (const t of [0.3, 0.68]) { const r = r0 + t * LG; if (r > ab) q += vieleck([ipw(r, mitte - 0.44, z + 9.3, s), ipw(r + 0.2, mitte - 0.44, z + 9.3, s), ipw(r + 0.2, mitte + 0.44, z + 9.3, s), ipw(r, mitte + 0.44, z + 9.3, s)], WEISS, 4); }
    const streif = unten.map((p, i) => [mische(p[0], kl[i][0], 0.3), mische(p[1], kl[i][1], 0.3)]);
    return { hinten: vieleck([...oben, ...[...kl].reverse()], INK, 5) + vieleck([...oben, ...[...unten].reverse()], "url(#p13d-r)", 5) + q, vorn: vieleck([...unten, ...[...kl].reverse()], INK, 5) + `<path d="M${streif.map(p => p.map(r1)).join("L")}" fill="none" stroke="${WEISS}" stroke-width="3.500"/>` };
  },
  zeige(f) {
    const s = this.s, P = (r, l, z = 0) => ipw(r, l, z, s), G = 3.57, Q = (r, l) => { const [x, y] = P(r, l); return { x, y, g: G }; };
    // Zeiten: Bohrmaschine ab 0, Leiter ab 96, Kanu ab 214
    const LT = 101, KT = 228;
    // Bohrmaschine im Seitenriss, Griff bei (0, 0); w kippt den Bohrer nach unten, liegt 0 bis 1 klappt sie auf den Boden
    const bohr = ([x, y], w, liegt = 0) => `<g transform="matrix(${s} ${s / 2} ${r1(-s * liegt)} ${mische(s, s / 2, liegt).toFixed(3)} ${r1(x)} ${r1(y)}) rotate(${r1(w)}) translate(22 -4)">${eck(-4, -5.6, 13, 2.2, INK, .8)}${vieleck([[-28, -10], [-9, -10], [-4, -7.5], [-4, -1.5], [-9, 0], [-17, 0], [-19, 8], [-26, 8], [-24.5, 0], [-28, 0]], INK, 1.1)}${eck(-28.5, 8, 12.5, 3.6, INK, 1.1)}<path d="M-24,-6.800h9M-24,-3.600h9M-9.500,-9v8.200M-27.500,8h10.500" fill="none" stroke="${WEISS}" stroke-width=".8"/></g>`;
    const start = { ...Q(1.5, 4.95), blick: 225, saat: 2 }, FACH = P(.98, 4.1, 37), AB = P(2.75, 5.42, 7);
    const zieht = MENSCH.gang(f, { von: P(1.5, 4.95), bis: P(2.35, 4.95), g: G, ab: 14, takt: 9, schritt: 13, blick: 225 });
    const arme0 = h => [{ zu: h, hand: "faust" }, {}], AR = P(1.8, 4.1, 37), lad = MENSCH.gang(f, { von: P(2.35, 4.95), bis: P(1.75, 3.05), g: G, ab: LT - 4, takt: 6.5, schritt: 20, blick: 135 });
    let p, ding = "", hinten = "", vorn = "", seil = "";
    const zug_ = klemme((f - 14) / zieht.dauer, 0, 1), HB = lerp2(FACH, AR, weich(zug_)), T1 = 14 + zieht.dauer + 2;
    if (f < 14) p = spielt(f, { ...start, arme: HAENGT }, [[0, 13, { arme: arme0(FACH), seh: [0, 0] }]]);
    else if (f < T1) p = { ...zieht, g: G, saat: 2, arme: [{ zu: HB, hand: "faust" }, zieht.arme[1]] };
    else p = spielt(f, { ...Q(2.35, 4.95), blick: 225, saat: 2, arme: arme0(AR) }, [[T1 + 10, 14, { blick: 330, arme: [{ winkel: [34, 40], hand: "faust" }, {}], seh: [-.3, .5], mund: "laecheln" }], [T1 + 25, 14, { lehne: 38, kruemme: 30, huefte: [-5, 12], kopf: { neig: 2 }, arme: [{ zu: AB, hand: "faust" }, {}] }], [T1 + 44, 13, { lehne: 0, kruemme: 0, huefte: [0, 0], kopf: { neig: 0 }, arme: HAENGT, seh: [0, 0], blick: 495 }]]);
    // Leiter: im oberen Fach rechts; wird herausgezogen, der Fuß schwenkt auf den Boden, der Kopf lehnt am Regal
    const LL = 2.75, le = bahn(f, 0, [LT + 34, 34, 1]), ab = weich((f - LT - 74) / 30), oben = [mische(.86 - LL * (1 - le), .74, ab), mische(49.5, 62, ab)], ww = ab * Math.asin(62 / (LL * 24)), fus = [ab > 0 ? oben[0] + LL * Math.cos(ww) : .86 + LL * le, ab > 0 ? oben[1] - LL * 24 * Math.sin(ww) : 49.5], LV = 2.27, LB = .8;
    const LP = (t, l) => P(mische(fus[0], oben[0], t), l, mische(fus[1], oben[1], t)), t1 = klemme((fus[0] - .7) / Math.max(fus[0] - oben[0], .01), 0, 1);
    let lt = ""; const holm = l => zug([LP(0, l), LP(t1, l)], 15, INK);
    for (const t of [.08, .2, .32, .44, .56, .68, .8, .92]) if (t < t1) lt += zug([LP(t, LV), LP(t, LV + LB)], 9, INK);
    // oben abgeschlossen: ein Brett über beiden Holmen
    const kopf = t1 >= 1 && le >= 1 ? (() => { const q = [LP(1, LV - .1), LP(1, LV + LB + .1)]; return zug(q, 20, INK); })() : "";
    const leiter = le > 0 || f >= LT + 20 ? holm(LV) + lt + holm(LV + LB) + kopf : `<g>${[LV, LV + LB].map(l => { const q = P(.7, l, 49.5); return eck(q[0] - 8, q[1] - 8, 16, 16, INK, 0); }).join("")}</g>`;
    if (f >= LT - 4 && f < KT - 8) {
      const griff = mische(.03, .4, ab), h = [LP(griff, LV + LB), LP(griff, LV)], arL = [{ zu: h[1], hand: "faust" }, { zu: h[0], hand: "faust" }], rr = v => v + .85;
      const zu_ = f < LT - 4 + lad.dauer ? { ...lad, g: G, saat: 2 } : null;
      if (zu_) p = zu_;
      else if (f < LT + 34) p = spielt(f, { ...Q(1.75, 3.05), blick: 135, saat: 2 }, [[LT + 22, 12, { blick: 225, arme: arL, seh: [0, -.6] }]]);
      else {
        // rückwärts mit der Leiter, dann mit ihr nach vorn: Die Füße setzen nach dem Weg um
        const g1 = MENSCH.gang(f, { von: P(1.75, 3.05), bis: P(4.5, 2.95), g: G, ab: LT + 34, takt: 8.5, schritt: 23, blick: 225 }), g2 = MENSCH.gang(f, { von: P(4.5, 2.95), bis: P(2.45, 2.95), g: G, ab: LT + 74, takt: 7.5, schritt: 17, blick: 225 }), gg = f < LT + 73 ? g1 : g2;
        p = { ...gg, g: G, saat: 2, arme: arL, lehne: 4 * spanne(f, LT + 74, 10, LT + 100, 8) }; if (f >= LT + 108) p = spielt(f, { ...Q(2.45, 2.95), blick: 225, saat: 2, arme: arL, beine: gg.beine }, [[LT + 108, 11, { arme: HAENGT, blick: 135 }]]);
      }
    }
    // Kanu: gleitet aus dem untersten Fach, die Person zieht am Seil
    const zk = MENSCH.gang(f, { von: P(2.05, 1.35), bis: P(6.45, 1.35), g: G, ab: KT + 40, takt: 8, schritt: 30, blick: 45 }), KS = KT + 40, KE = KS + zk.dauer, PR = f < KS ? 2.05 : f >= KE ? 6.45 : 2.05 + (zk.x - P(2.05, 1.35)[0]) / (24 * s), K0 = f < KT + 27 ? -3.8 : Math.max(-3.8 + .15 * weich((f - KT - 27) / 10), PR - .62 - 4.7), frei = weg(f, KE + 2, 8), kz = mische(3, 0, frei), k = this.kanu(K0, 0.8, kz), nase = P(K0 + 4.7, 1.3, kz + 13), draussen = K0 > -3.75;
    const zettel = draussen ? `<g transform="translate(${nase.map(r1).join(" ")}) rotate(${r1(f >= KS && f < KE ? 8 * Math.sin(f * 0.3) : 0)})">${linie("M0,0V20", 3)}${eck(-17, 20, 34, 44, GRUEN, 4)}${linie("M-9,34h18M-9,46h12", 3)}</g>` : "";
    const hin = MENSCH.gang(f, { von: P(2.45, 2.95), bis: P(2.05, 1.35), g: G, ab: KT - 8, takt: 7, schritt: 19, blick: 135 }), SITZ = P(K0 + 2.35, 1.3, 11), neben = [K0 + 3.0, 2.25], EG = MENSCH.gang(f, { von: P(6.45, 1.35), bis: P(...neben), g: G, ab: KE + 12, takt: 6, schritt: 26, blick: 260 }), E2 = KE + 12 + EG.dauer;
    const anS = MENSCH.stelle({ x: P(2.05, 1.35)[0], y: P(2.05, 1.35)[1], g: G, blick: 45, lehne: 16, ding: "@@" });
    const SA = (x, y) => [{ zu: [x + 6 * G, y - 40 * G], hand: "faust", lage: "vorn" }, { zu: [x - 1 * G, y - 34 * G], hand: "faust", lage: "vorn" }];
    if (f >= KT - 8) {
      if (f < KT - 8 + hin.dauer) p = { ...hin, g: G, saat: 2 };
      else if (f < KS) { const [x, y] = P(2.05, 1.35); p = spielt(f, { x, y, g: G, blick: 135, saat: 2 }, [[KT + 14, 12, { blick: 225, lehne: 20, kruemme: 16, huefte: [2, 7], arme: [{ zu: P(1.05, 1.5, 15), hand: "faust" }, { zu: P(1.05, 1.15, 15), hand: "faust" }] }], [KT + 27, 12, { blick: 405, lehne: 14, kruemme: 0, huefte: [0, 2], arme: SA(x, y), brauen: "tief", mund: "gepresst" }]]); }
      else if (f < KE) { const z = Math.sin((f - KS) * Math.PI / 8); p = { ...zk, g: G, saat: 2, lehne: 17 + 3 * z, huefte: [0, 2.5], arme: SA(zk.x, zk.y), augen: "kneifen", brauen: "tief", mund: "gepresst", kopf: { neig: 4 + 3 * z } }; }
      else if (f < E2) { const frei_ = f => spielt(f, { ...Q(6.45, 1.35), blick: 45, saat: 2, lehne: 17, huefte: [0, 2.5], arme: SA(...P(6.45, 1.35)), beine: zk.beine }, [[KE, 12, { lehne: 0, huefte: [0, 0], arme: HAENGT, augen: "froh", mund: "lachen" }]]); p = f < KE + 12 ? frei_(f) : MENSCH.antritt(frei_(KE + 12), { ...EG, g: G, saat: 2, mund: "lachen" }, f - KE - 12, 9); }
      else { const im = { sitz: SITZ, beine: [{ fuss: P(K0 + 3.05, 1.45, 3) }, { fuss: P(K0 + 3.05, 1.15, 3) }] }, [x, y] = P(...neben), [x2, y2] = P(K0 + 2.5, 1.3, 3), steigt = weich((f - E2) / 12), sinkt = weich((f - E2 - 13) / 12);
        const a = spielt(f, { x, y, g: G, blick: 260, saat: 2, mund: "lachen" }, [[E2, 13, { x: x2, y: y2, blick: 405, arme: [{ winkel: [30, 20], hand: "offen" }, { winkel: [30, 20], hand: "offen" }] }]]);
        p = f < E2 + 13 ? a : { ...a, blick: 45, sitz: lerp2([x2, y2 - 26 * G + 8 * G], SITZ, sinkt), beine: a.beine.map((q, i) => ({ fuss: lerp2(q.fuss, im.beine[i].fuss, sinkt) })) };
        if (f >= E2 + 26) { const F = MENSCH.freude(Math.max(f, E2 + 38), { blick: 45 }), t = weich((f - E2 - 26) / 12); p = { ...p, arme: [0, 1].map(i => t >= 1 ? F.arme[i] : { von: a.arme[i], nach: F.arme[i], t }), kopf: t >= 1 ? F.kopf : {}, augen: "froh", mund: "lachen" }; } }
    }
    const H = MENSCH.stelle({ ...p, ding: "@@" }).haende, drin = f >= E2 + 7, wo = AB, T3 = T1 + 40;
    // von hinten gesehen liegt die Maschine vor der Person, also hinter Kopf und Rumpf
    if (f < 12) hinten += bohr(FACH, 0); else if (f < T1 + 17) hinten += bohr(H[0], 78 * weich((f - T1) / 10)); else if (f < T3) ding = bohr(H[0], 78 - 78 * weich((f - T1 - 27) / 11)); else vorn += bohr(AB, 0, weich((f - T3 - 4) / 9));
    if (f >= KT + 26 && f < KE + 6) seil = zug([nase, H[1], H[0]], 5, INK);
    const w = draussen && f < KE ? 1.2 * Math.sin(f * 1.1) : 0; this.w.setAttribute("transform", `translate(${r1(w)} 0)`);
    const kv = draussen || f >= KT ? k : { hinten: "", vorn: "" }, bug = this.kanu(-3.8, .8, 3);
    setze(this.a, hinten + (kv.hinten || "") + (drin ? "" : (kv.vorn || "") + zettel) + leiter);
    setze(this.p, mensch({ ...p, ding: ding + seil })); setze(this.b, (drin ? kv.vorn + zettel : "") + vorn);
  }
};
/* ---- 89 Orchester der Geräte ------------------------------------------------------ */
/* Einsätze der drei Geräte: erst jedes für sich, ab Bild 150 gemeinsam alle 24 Bilder */
const TAKT = [[10, 41, 67, 108, 131], [22, 52, 83, 99, 140], [4, 33, 74, 91, 122]].map(q => [...q, ...[0, 1, 2, 3, 4].map(i => 150 + i * 24)]);
const p13Orchester = {
  n: 280,
  baue(svg) {
    svg.innerHTML = blatt0("p13o-r", `<g class="l"></g><g class="v"></g><g class="g"></g>`);
    for (const k of "lvg") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    const R1 = "url(#p13o-r)", zu = f >= 272, t = zu ? 0 : f, X = 640, Y = [205, 505, 805], stoss = i => { let r = 0; for (const e of TAKT[i]) if (t >= e && t < e + 12) r = 1 - (t - e) / 12; return r; }, eins = t >= 150, k = TAKT.map((_, i) => stoss(i));
    // Bahnen und Einsätze: jeder Einsatz wandert nach rechts
    let l = Y.map(y => linie(`M${X + 34},${y}H1860`, 4)).join("");
    TAKT.forEach((q, i) => q.forEach(e => { const x = X + 66 + (t - e) * 7.2; if (t >= e && x < 1830) { const s = 1 + 0.35 * k[i] * (t - e < 12 ? 1 : 0); l += `<g transform="translate(${r1(x)} ${Y[i]}) scale(${r1(s * 10) / 10}) rotate(-14)">${eck(-26, -19, 52, 38, INK, 0)}</g>`; } }));
    // Gemeinsamer Einsatz: ein Hals verbindet die drei Köpfe zum Akkord
    for (let i = 0; i < 5; i++) { const e = 150 + i * 24, x = X + 66 + (t - e) * 7.2 + 23, u = weg(t, e + 2, 10); if (t >= e + 2 && x < 1850) l += linie(`M${r1(x)},${Y[2] - 8}V${r1(mische(Y[2] - 8, Y[0] - 96, u))}`, 6) + (u > 0.95 ? `<path d="M${r1(x)},${Y[0] - 96}l44,34v34l-44,-34z"/>` : ""); }
    setze(this.l, l);
    // Taktbalken am Ausgang der Geräte: wird grün, wenn alle zugleich einsetzen
    setze(this.v, eck(X, 84, 34, 830, eins ? GRUEN : WEISS, 5) + Y.map((y, i) => k[i] > 0.3 && !eins ? eck(X, y - 34, 34, 68, INK, 0) : "").join(""));
    const froh = eins ? "froh" : "ruhig", blick = i => eins ? [0, 0] : [[0, 0.6], [0.6, 0], [0, -0.6]][i], hub = i => -16 * k[i];
    // Drucker: Blatt springt heraus
    const p = k[0], pz = zu ? 0 : p;
    let g = `<g transform="translate(330 ${r1(Y[0] + hub(0) * 0.4)})">${eck(-120, -140 - 26 * pz, 240, 90, WEISS, 5)}${linie("M-90,-112h120M-90,-92h70", 5)}${eck(-190, -84, 380, 172, WEISS, 5)}${eck(-190, -84, 380, 34, R1, 5)}${gesicht(-70, -14, 0.8, froh, ...blick(0), f % 80 > 76)}${eck(60, -26, 96, 20, WEISS, 5)}${eck(30, 34, 130, 14, INK, 0)}<g transform="translate(95 40)">${eck(-54, 0, 108, 12 + 74 * pz, WEISS, 5)}${pz > 0.4 ? linie(`M-34,${r1(22 + 30 * pz)}h68`, 5) : ""}</g></g>`;
    // Tastatur: Tasten springen
    const q = k[1], tasten = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 7 - (r === 2 ? 4 : 0); c++) { const an = q > 0 && (r === 2 ? c === 1 : (c * 3 + r * 5 + Math.floor((t - 4) / 24)) % 4 === 0), b = r === 2 && c === 1 ? 190 : 42; tasten.push(eck((r === 2 ? [-172, -120, 80][c] : -172 + c * 50), -30 + r * 42 - (an ? 26 * q : 0), b, 34, an ? R1 : WEISS, 5)); }
    g += `<g transform="translate(330 ${r1(Y[1] + hub(1) * 0.3)})">${eck(-200, -112, 400, 214, WEISS, 5)}${gesicht(0, -80, 0.62, froh, ...blick(1), (f + 30) % 80 > 76)}${tasten.join("")}</g>`;
    // Telefon: Hörer hüpft
    const h = k[2], w = h > 0 ? 7 * Math.sin(t * 1.5) * h : 0;
    g += `<g transform="translate(330 ${Y[2]})">${vieleck([[-120, -46], [120, -46], [176, 96], [-176, 96]], WEISS, 5)}${eck(-92, -66, 30, 22, INK, 0)}${eck(62, -66, 30, 22, INK, 0)}${gesicht(0, 8, 0.85, froh, ...blick(2), (f + 50) % 80 > 76)}<g transform="translate(0 ${r1(-78 - 58 * h)}) rotate(${r1(w)})">${vieleck([[-176, -46], [176, -46], [176, 18], [104, 18], [92, -8], [-92, -8], [-104, 18], [-176, 18]], WEISS, 5)}</g><path d="M-168,-52q-60,60 -34,110t34,20" fill="none"${st(5)}/></g>`;
    setze(this.g, g);
  }
};

/* ---- 90 Falscher Ton ---------------------------------------------------------------- */
const TON = [[470, 4], [650, 2], [830, 3], [1010, 1], [1190, 3], [1370, 2], [1550, 5]], FALSCH = 4;
const p13Ton = {
  n: 270,
  baue(svg) {
    svg.innerHTML = blatt0("p13f-r", `<g class="s"></g><g class="q"></g><g class="b"></g>`);
    for (const k of "sqb") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    const zu = false, t = zu ? 0 : f, Y0 = 250, D = 84, ruhe = t >= 78 && t < 214, L = i => Y0 + i * D;
    // Linien: schwingen, solange gespielt wird, und erstarren
    const A = t < 62 ? 5 * Math.sin(Math.PI * anteil(t, 0, 124)) : t < 78 ? 5 * (1 - anteil(t, 66, 8)) : t >= 214 ? 5 * weg(t, 214, 10) * (1 - weg(t, 248, 12)) : 0;
    let s = ""; for (let i = 0; i < 5; i++) { let d = ""; for (let x = 130; x <= 1800; x += 30) d += (d ? "L" : "M") + x + "," + r1(L(i) + A * Math.sin(x * 0.012 - t * 0.3 + i * 0.7) * Math.sin(Math.PI * (x - 130) / 1670)); s += linie(d, 5); }
    s += eck(172, L(0) + 30, 26, 4 * D - 60, INK, 0) + eck(218, L(0) + 30, 26, 4 * D - 60, INK, 0) + linie(`M130,${L(0) - 2}V${L(4) + 2}`, 6) + linie(`M1770,${L(0)}V${L(4)}`, 6) + eck(1784, L(0) - 2, 18, 4 * D + 4, INK, 0);
    setze(this.s, s);
    // Fallbahn der einen Note
    const [fx, fr] = TON[FALSCH], fy = L(4) - fr * D / 2, boden = 905, fl = fall(t, 62, 18), zur = t >= 188 && t < 262 ? weg(t, 188, 22) : 0, liegt = t >= 80 && t < 188;
    const ort = i => [TON[i][0], L(4) - TON[i][1] * D / 2];
    const nx = t < 62 ? fx : t < 188 ? mische(fx, fx + 40, Math.min(1, anteil(t, 62, 26))) : mische(fx + 40, fx, zur), ny = t < 62 ? fy : t < 188 ? mische(fy, boden, fl) : mische(boden, fy, zur) - 60 * Math.sin(Math.PI * zur);
    const dr = t < 52 ? 0 : t < 62 ? 12 * Math.sin((t - 52) * 1.3) : t < 188 ? mische(0, 74, Math.min(1, anteil(t, 62, 18))) - 74 * weg(t, 146, 12) : 0;
    // Noten mit Augen: hüpfen reihum, danach sehen alle auf die gefallene
    const kopf = (x, y, w, bx, by, art, lid, hoch) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${linie(hoch ? "M54,-8V-196" : "M-54,8V196", 10)}${hoch ? '<path d="M50,-200l62,44v46l-62,-44z"/>' : '<path d="M-58,200l62,-44v-46l-62,44z"/>'}<g transform="rotate(-12)">${eck(-64, -48, 128, 96, WEISS, 5)}</g>${lid ? linie("M-38,-2h26M12,-10h26", 7) : [[-25, 2], [25, -8]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="19" fill="${WEISS}"${st(5)}/><circle cx="${r1(a + 9 * bx)}" cy="${r1(b + 9 * by)}" r="9"/>`).join("")}${art === "o" ? '<rect x="-9" y="22" width="18" height="16"/>' : art === "schief" ? linie("M-14,34q14,-12 28,0", 6) : linie("M-16,24q18,14 32,-5", 6)}</g>`;
    let g = "";
    TON.forEach((_, i) => {
      if (i === FALSCH) return; const [x, y] = ort(i), dran = !ruhe && t < 78 ? (t >= i * 14 - 2 && t < i * 14 + 12 && i < FALSCH ? Math.sin(Math.PI * anteil(t, i * 14, 12)) : 0) : t >= 214 ? Math.max(0, Math.sin(Math.PI * anteil(t, 214 + i * 6, 12))) : 0;
      const sieht = t >= 66 + Math.abs(i - FALSCH) * 3 && t < 214, zx = nx - x, zy = ny - y, q = Math.hypot(zx, zy) || 1, hoch = _[1] < 4;
      g += kopf(x, y - 58 * dran, sieht ? 5 * Math.sign(zx) * weg(t, 82, 10) * (1 - weg(t, 188, 12)) : 0, sieht ? zx / q : 0.5, sieht ? zy / q : 0, sieht && t < 188 ? "o" : "", !sieht && (t + i * 17) % 90 > 86, hoch);
    });
    setze(this.q, g);
    // Lücke im Notenbild, Häkchen nach der Rückkehr, Aufprall
    let b = t >= 70 && t < 206 ? `<g transform="translate(${fx} ${r1(fy)}) rotate(-12)">${eck(-64, -48, 128, 96, "none", 5, ' stroke-dasharray="14 12"')}</g>` : "";
    if (t >= 80 && t < 92) b += linie(`M${nx - 100},${boden + 30}l-46,-22M${nx + 100},${boden + 30}l46,-22M${nx - 90},${boden - 40}l-36,-36`, 6);
    if (t >= 212 && t < 262) { const u = feder(t, 212, 12); b += `<g transform="translate(${fx + 6} ${r1(L(0) - 122)}) scale(${r1(u * 100) / 100})">${eck(-42, -42, 84, 84, GRUEN, 5)}${haken(0, 2, 60, 13)}</g>`; }
    const blick = t < 100 ? [0, 0] : t < 118 ? [-0.9, -0.5] : t < 136 ? [0.9, -0.5] : [0, -1], dran = t < 62 && t >= 56 ? 0.4 : 0;
    b += kopf(nx, ny - 58 * dran + (liegt ? 0 : t >= 214 ? -46 * Math.max(0, Math.sin(Math.PI * anteil(t, 214 + FALSCH * 6, 12))) : 0), dr, ...(liegt ? blick : [0.5, 0]), t >= 56 && t < 84 ? "o" : liegt ? "schief" : "", liegt && t % 30 > 26, true);
    setze(this.b, b);
  }
};

/* ---- 118 Schaltkreis als Partitur ------------------------------------------------------ */
const p13Partitur = {
  n: 270,
  baue(svg) {
    // Fünf Leiterbahnen mit je zehn Punkten: erst verwinkelt, dann Notenlinien
    this.b = [
      [[250, 250], [470, 250], [530, 190], [760, 190], [820, 250], [1010, 250], [1070, 190], [1230, 190], [1290, 250], [1390, 250]],
      [[250, 370], [400, 370], [460, 310], [700, 310], [760, 370], [900, 370], [960, 310], [1120, 310], [1180, 370], [1390, 370]],
      [[250, 490], [360, 490], [420, 430], [560, 430], [620, 490], [860, 490], [920, 550], [1140, 550], [1200, 490], [1390, 490]],
      [[250, 610], [480, 610], [540, 550], [720, 550], [780, 610], [980, 610], [1040, 670], [1180, 670], [1240, 610], [1390, 610]],
      [[250, 730], [430, 730], [490, 670], [640, 670], [700, 730], [900, 730], [960, 790], [1130, 790], [1190, 730], [1390, 730]]
    ];
    // Bauteile: Ort auf der Platine, Ort als Note (x, Stufe von unten), Maß und Art
    this.t = [[580, 190, 440, 1, 0], [600, 430, 560, 4, 1], [650, 610, 680, 2, 2], [860, 370, 800, 6, 0], [900, 610, 920, 5, 1], [1010, 490, 1040, 3, 2], [1140, 250, 1160, 7, 0], [1220, 670, 1280, 4, 1]];
    svg.innerHTML = blatt0("p13s-r", `<rect x="124" y="104" width="1700" height="800"/>${eck(110, 90, 1700, 800, WEISS, 5)}${[[150, 130], [1770, 130], [150, 850], [1770, 850]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${PAPIER}"${st(5)}/>`).join("")}<g class="l"></g><g class="c"></g><g class="t"></g><g class="h"></g><g class="k"></g>`);
    for (const k of "lcthk") this[k + "g"] = svg.querySelector("." + k);
  },
  zeige(f) {
    const zu = f >= 262, t = zu ? 0 : f, um = i => weg(t, 26 + i * 7, 34), NY = i => 330 + i * 80, R1 = "url(#p13s-r)", px = t >= 104 ? mische(330, 1400, anteil(t, 104, 126)) : 0, spielt = t >= 104 && t < 240;
    setze(this.lg, this.b.map((q, i) => { const u = um(i); return `<polyline points="${ecken(q.map(([x, y], j) => [mische(x, 250 + j * 1140 / 9, u), mische(y, NY(i), u)]))}" fill="none"${st(mische(11, 6, u))}/>` + [q[0], q[9]].map(([x], e) => { const y = mische(q[e ? 9 : 0][1], NY(i), u); return eck(x - 13, y - 13, 26, 26, WEISS, 5); }).join(""); }).join(""));
    // Der Baustein links wird zum Schlüssel: zwei Balken
    const c = weg(t, 40, 34);
    setze(this.cg, `<g>${eck(mische(190, 292, c), mische(300, NY(0) + 40, c), mische(130, 26, c), mische(380, 240, c), INK, 0)}${eck(mische(210, 338, c), mische(320, NY(0) + 40, c), mische(90, 26, c), mische(340, 240, c), c > 0.12 ? INK : WEISS, 0)}${c < 0.12 ? linie("M232,350h46M232,376h30", 6) : ""}</g>`);
    // Bauteile werden Noten und hüpfen, wenn die Abspielmarke sie erreicht
    let g = "";
    this.t.forEach(([x0, y0, x1, r, art], i) => {
      const u = weg(t, 44 + i * 5, 32), x = mische(x0, x1, u), y1 = NY(4) - r * 40, z = spielt ? (px - x1) / 8.5 : -9, hub = z >= 0 && z < 12 ? Math.sin(Math.PI * z / 12) : 0, y = mische(y0, y1, u) - 60 * Math.sin(Math.PI * u) - 34 * hub, hoch = r < 5, b = mische([92, 74, 84][art], 60, u), h = mische([40, 74, 40][art], 44, u);
      if (u > 0.6) { const v = (u - 0.6) / 0.4; g += linie(hoch ? `M${r1(x + 27)},${r1(y - 4)}v${r1(-150 * v)}` : `M${r1(x - 27)},${r1(y + 4)}v${r1(150 * v)}`, 6); if (v > 0.95 && i % 3 !== 2) g += hoch ? `<path d="M${r1(x + 23)},${r1(y - 158)}l46,34v34l-46,-34z"/>` : `<path d="M${r1(x - 31)},${r1(y + 158)}l46,-34v-34l-46,34z"/>`; }
      g += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(-14 * u)})">${eck(-b / 2, -h / 2, b, h, u > 0.55 ? INK : [WEISS, R1, WEISS][art], 6)}${u < 0.55 ? [linie("M-24,-20v40M-8,-20v40M12,-20v40", 7), linie("M-18,0h36M0,-18v36", 6), linie("M-14,-20v40", 12)][art] : ""}</g>`;
    });
    setze(this.tg, g);
    // Abspielmarke: der eine grüne Fleck
    setze(this.hg, spielt ? `<g transform="translate(${r1(px)} 0)">${eck(-9, NY(0) - 84, 18, 4 * 80 + 168, GRUEN, 5)}</g>` : "");
    // Lautsprecher rechts: Membran schlägt mit jeder Note, Töne steigen heraus
    const an = this.t.reduce((m, q) => { const z = (px - q[2]) / 8.5; return spielt && z >= 0 && z < 10 ? Math.max(m, 1 - z / 10) : m; }, 0), w = an * 6 * Math.sin(t * 2.1);
    let k = `<g transform="translate(${r1(1590 + w * 0.5)} 490)">${eck(-150, -270, 300, 540, WEISS, 5)}<circle r="${r1(104 + 10 * an)}" cy="96" fill="${R1}"${st(5)}/><circle r="${r1(46 + 14 * an)}" cy="96" fill="${WEISS}"${st(5)}/>${gesicht(0, -150, 1.25, spielt ? "froh" : t >= 240 ? "froh" : "zu")}</g>`;
    setze(this.kg, k);
    if (spielt) { k = ""; this.t.forEach((q, i) => { const z = (px - q[2]) / 8.5; if (z >= 0 && z < 34) { const u = z / 34; k += `<g transform="translate(${r1(1590 + [-60, 40, 90][i % 3] + 20 * Math.sin(z * 0.25))} ${r1(204 - 84 * haus(u))}) rotate(${[-10, 6, 12][i % 3]})">${note(0.85 * Math.min(1, z / 5) * (u > 0.8 ? (1 - u) / 0.2 : 1) + 0.01, i % 2 === 0)}</g>`; } }); setze(this.kg, this.kg.alt + k); }
  }
};

/* ---- 119 Solo mit Lücke ------------------------------------------------------------------ */
const p13Solo = {
  n: 300,
  baue(svg) {
    const F = 850; let br = ""; for (let i = 1; i < 12; i++) { const x = 120 + i * 140; br += `M${x},${F + 30}v44`; }
    svg.innerHTML = blatt0("p13g-r", `<g class="n"></g>${NATUR.platte(120, 1800, F + 30, { tiefe: 130, dicke: 44 })}${linie(br, 3)}<g class="b"></g><g class="s"></g><g class="a"></g><g class="g"></g><g class="p"></g>`);
    for (const k of "nsabgp") this["g" + k] = svg.querySelector("." + k);
  },
  /* Gitarre um die Mitte ihres Korpus, Hals nach rechts: schwarz, Bünde, Steg und Saiten weiß */
  gitarre(x, y, w) {
    const hell = (d, b) => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${b}"/>`;
    return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${linie("M214,-22v44M228,-24v48M242,-26v52", 5)}${eck(54, -10, 150, 20, INK, 5)}${vieleck([[204, -11], [250, -17], [250, 17], [204, 11]], INK, 5)}<path d="M-76,-30Q-78,-54 -50,-54Q-24,-54 -8,-42Q8,-32 22,-42Q34,-48 46,-44Q60,-38 60,-14V14Q60,38 46,44Q34,48 22,42Q8,32 -8,42Q-24,54 -50,54Q-78,54 -76,30Z" fill="${INK}"${st(5)}/>${hell("M80,-9v18M104,-9v18M127,-9v18M149,-9v18M170,-9v18", 2.5)}<circle cx="20" cy="0" r="17" fill="${INK}" stroke="${WEISS}" stroke-width="3.500"/>${hell("M-41,-20v40", 7)}${hell("M-40,-5H206M-40,0H206M-40,5H206", 1.6)}</g>`;
  },
  zeige(f) {
    const F = 850, T = 18, t = f, X = 900, G = 4.5, puls = q => Math.max(0, Math.sin(PI2 * (t / (2 * T) + q))), ALLE = 196, alle = t >= ALLE, still = t >= 52 && t < ALLE - 8;
    // Notenzeile: links und rechts klingt etwas, in der Mitte bleibt eine Lücke
    const xs = Array.from({ length: 14 }, (_, i) => 300 + i * 102), stufe = [1, 3, 2, 4, 2, 3, 4, 6, 5, 3, 4, 2, 3, 1], luecke = i => i >= 5 && i <= 8, kopf = ((t % 90) / 90) * 14;
    let n = ""; for (let i = 0; i < 5; i++) n += linie(`M230,${108 + i * 30}H752M1168,${108 + i * 30}H1690` + (alle ? `M752,${108 + i * 30}H1168` : ""), 3.5);
    xs.forEach((x, i) => { const y = 228 - stufe[i] * 15 - (still ? 0 : 14 * Math.max(0, 1 - Math.abs(kopf - i - 0.5) * 1.3)); if (luecke(i)) { const u = feder(t, ALLE + (i - 5) * 9, 12); if (alle && u > 0) n += `<g transform="translate(${x} ${r1(y)})">${note(0.8 * u, false, true, 5).replaceAll("<polygon ", `<polygon fill="${GRUEN}" `)}</g>`; } else n += `<g transform="translate(${x} ${r1(y)})">${note(0.8, i % 3 === 0, true, 5)}</g>`; });
    if (!alle) n += eck(752, 92, 416, 152, "none", 4, ` stroke-dasharray="16 14" stroke-dashoffset="${r1(-t * 0.7)}"`);
    setze(this.gn, n);
    // Links trommelt jemand mit beiden Händen auf einer Kiste mit Fell
    const CX = 420, CY = F - 176, froh = q => alle ? { augen: "froh", mund: "lachen" } : still ? { augen: "punkt", brauen: "hoch", mund: "klein" } : { augen: "sanft", mund: "laecheln" }, ruht = weich((t - 52) / 10) * (1 - weich((t - ALLE + 8) / 8)), nick = 3 * Math.sin(PI2 * t / T) * (1 - ruht), schl = q => (1 - ruht) * puls(q);
    const kiste = linie(`M${CX - 86},${CY + 100}V${F + 4}M${CX + 86},${CY + 100}V${F + 4}`, 15) + `<path d="M${CX - 86},${CY + 100}V${F}M${CX + 86},${CY + 100}V${F}" stroke="${WEISS}" stroke-width="6"/>` + vieleck([[CX - 92, CY - 44], [CX + 92, CY - 44], [CX + 112, CY], [CX - 112, CY]], INK, 5) + vieleck([[CX - 76, CY - 35], [CX + 76, CY - 35], [CX + 90, CY - 9], [CX - 90, CY - 9]], WEISS, 3) + eck(CX - 112, CY, 224, 108, INK, 5) + `<path d="M${CX - 109},${CY + 16}H${CX + 109}M${CX - 109},${CY + 92}H${CX + 109}M${CX - 109},${CY + 90}L${CX - 56},${CY + 18}L${CX},${CY + 90}L${CX + 56},${CY + 18}L${CX + 109},${CY + 90}" fill="none" stroke="${WEISS}" stroke-width="3.500" stroke-linejoin="round"/>`;
    setze(this.ga, mensch({ x: CX, y: F - 24, g: G, blick: mische(20, 42, ruht), wer: "afro", saat: 5, lehne: 3, kopf: { neig: nick }, seh: [.45 * ruht, .4 * (1 - ruht)], arme: [{ zu: [CX - 44, CY - 26 - 52 * schl(0)], hand: "offen", lage: "vorn" }, { zu: [CX + 44, CY - 26 - 52 * schl(.5)], hand: "offen", lage: "vorn" }], lid: MENSCH.lid(t, 5), ...froh(), ding: kiste }));
    // Rechts das Tasteninstrument, schräg von oben gesehen: Die Tasten liegen auf der Seite der spielenden Person
    const KX = 1480, KY = F - 172, TX = (x, v) => mische(KX - 170 + x * 340, KX - 190 + x * 380, v), TY = v => mische(KY - 52, KY, v);
    let ta = vieleck([[TX(0, 0), TY(0)], [TX(1, 0), TY(0)], [TX(1, 1), TY(1)], [TX(0, 1), TY(1)]], INK, 5) + vieleck([[TX(.012, .06), TY(.06)], [TX(.988, .06), TY(.06)], [TX(.988, .55), TY(.55)], [TX(.012, .55), TY(.55)]], WEISS, 0), li_ = ""; for (let i = 1; i < 14; i++) li_ += `M${r1(TX(i / 14, 0))},${TY(0)}L${r1(TX(i / 14, .55))},${r1(TY(.55))}`;
    ta += linie(li_ + `M${r1(TX(0, .55))},${r1(TY(.55))}L${r1(TX(1, .55))},${r1(TY(.55))}`, 3); for (const i of [1, 2, 4, 5, 6, 8, 9, 11, 12, 13]) ta += vieleck([[TX(i / 14 - .017, .24), TY(.24)], [TX(i / 14 + .017, .24), TY(.24)], [TX(i / 14 + .017, .55), TY(.55)], [TX(i / 14 - .017, .55), TY(.55)]], INK, 0);
    ta += [0, 1, 2, 3].map(i => `<circle cx="${r1(TX(.4 + i * .07, .78))}" cy="${r1(TY(.78))}" r="4.500" fill="${WEISS}"/>`).join("") + eck(KX - 190, KY, 380, 34, INK, 5) + `<path d="M${KX - 187},${KY}h374M${KX - 170},${KY + 17}h90" stroke="${WEISS}" stroke-width="3"/>`;
    const bock = [1, 0].map(q => { const d = q ? `M${KX - 118},${KY + 34}L${KX + 104},${F + 4}` : `M${KX + 118},${KY + 34}L${KX - 104},${F + 4}`; return linie(d, 17) + `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="8"/>`; }).join("") + linie(`M${KX - 138},${F + 4}h68M${KX + 70},${F + 4}h68`, 8, ' stroke-linecap="round"');
    const hy = q => TY(.2) - 6 - 16 * schl(q);
    setze(this.gb, mensch({ x: KX, y: F - 24, g: G, blick: mische(340, 318, ruht), wer: "bart", saat: 7, lehne: 3, kopf: { neig: -nick }, seh: [-.45 * ruht, .5 * (1 - ruht)], arme: [{ zu: [KX - 62 + 22 * Math.sin(t * .09) * (1 - ruht), hy(.25)], hand: "offen", lage: "vorn" }, { zu: [KX + 58 + 22 * Math.sin(t * .07 + 1) * (1 - ruht), hy(.75)], hand: "offen", lage: "vorn" }], lid: MENSCH.lid(t, 7), ...froh(), ding: bock + ta }));
    // Die freie Gitarre steht auf ihrem Ständer. Jemand kommt dazu, zögert, nimmt sie und spielt
    const GX = 1050, GY = F - 112, KO = 60, g1 = MENSCH.gang(t, { von: -120, bis: 880, y: F + 14, g: G, ab: KO, takt: 7, schritt: 27 }), DA = KO + g1.dauer, NI = DA + 34, nimmt = weich((t - NI - 14) / 22);
    const wiege = alle ? 1.6 * Math.sin(PI2 * t / T) : 0, gx = mische(GX, X + 2, nimmt), gy = mische(GY, F - 34.5 * G, nimmt) - 30 * Math.sin(Math.PI * nimmt), gw = mische(-90, -20, nimmt) + wiege, an = (u, v) => { const c = Math.cos(gw * Math.PI / 180), s = Math.sin(gw * Math.PI / 180); return [gx + u * c - v * s, gy + u * s + v * c]; };
    const staender = linie(`M${GX},${F - 150}V${F - 40}M${GX},${F - 40}L${GX - 56},${F + 8}M${GX},${F - 40}L${GX + 56},${F + 8}M${GX},${F - 40}V${F - 12}`, 7, ' stroke-linecap="round"') + linie(`M${GX - 40},${F - 28}v-10h80v10`, 7);
    setze(this.gg, staender + (t < NI + 12 ? this.gitarre(gx, gy, gw) : ""));
    zeig(this.gp, t >= KO);
    if (t < KO) return;
    if (t < DA) { setze(this.gp, mensch({ ...g1, g: G, saat: 3, mund: "laecheln" })); return; }
    const greif = { zu: an(118, 0), hand: "faust", lage: "vorn" };
    let p = spielt(t, { x: 880, y: F + 14, g: G, blick: 90, saat: 3, mund: "laecheln" }, [[DA + 1, 12, { blick: 45, arme: [{ winkel: [38, 128], hand: "zeigen", lage: "vorn" }, {}], augen: "gross", brauen: "hoch", mund: "o", seh: [.5, 0] }], [DA + 21, 12, { arme: HAENGT, augen: "froh", brauen: "keine", mund: "lachen" }], [NI, 12, { x: 940, blick: 60, augen: "punkt", mund: "laecheln", arme: [{}, { zu: [GX, GY - 118], hand: "faust", lage: "vorn" }] }], [NI + 14, 22, { x: X, blick: 18, arme: [{}, {}] }]]);
    if (t >= NI + 12) {
      const strum = alle ? 20 * Math.sin(PI2 * t / T) : 0, griff = 112 + (alle ? 16 * Math.round(Math.sin(t * .07) * 1.4) * 1 : 0), rutsch = alle ? 112 + 20 * Math.sin(t * .1) : 112;
      p.arme = [{ von: {}, nach: { zu: an(12, 4 + strum), hand: "locker", lage: "vorn" }, t: weich((t - NI - 20) / 14) }, { zu: an(rutsch, -2), hand: "faust", lage: "vorn" }];
      p.kopf = { neig: alle ? 5 * Math.sin(PI2 * t / T) : 0 }; if (alle) Object.assign(p, { augen: "froh", mund: "lachen", huefte: [2 * Math.sin(PI2 * t / (2 * T)), .8 * Math.abs(Math.sin(PI2 * t / (2 * T)))] }); else if (t >= NI + 36) p.seh = [-.2, .6];
      p.ding = this.gitarre(gx, gy, gw);
    }
    setze(this.gp, mensch(p));
  }
};

/* ---- 136 Stadt aus der Spieldose ----------------------------------------------------------- */
/* Lochstreifen: [Abstand in Schritten, Reihe]; jede Reihe spielt ein Haus */
const LOCH = Array.from({ length: 30 }, (_, i) => [i, [0, 2, 4, 1, 3, 2, 0, 3, 1, 4][i % 10]]).concat([[2, 3], [7, 0], [11, 4], [17, 2], [22, 1], [27, 0]]);
const p13Spieldose = {
  n: 280,
  baue(svg) {
    svg.innerHTML = blatt0("p13m-r", `${NATUR.platte(-60, 1980, 900, { tiefe: 110, dicke: 20 })}<g class="h"></g><g class="s"></g><g class="d"></g><g class="t"></g><g class="k"></g><g class="p"></g>`);
    for (const k of "hsdtpk") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    const zu = false, t = zu ? 0 : f, R1 = "url(#p13m-r)", BX = 560, BB = 800, BY = 600, KX = 640, SW = 92, lauf = t < 16 ? 0 : t < 26 ? (t - 16) * (t - 16) / 20 : t < 236 ? 5 + (t - 26) : 215 + 10 * haus(anteil(t, 236, 14)), weit = lauf * 5.4;
    // Streifen: Fahrplan mit Uhr und Haltestellen, Löcher in fünf Reihen
    const y0 = 660, rh = 30, xl = i => KX - 60 - i * SW + weit; let s = "";
    const links = Math.max(xl(31), -60), rechts = Math.min(xl(0) + 90, 1980);
    s += eck(links, y0 - 46, rechts - links, 5 * rh + 56, WEISS, 5) + linie(`M${r1(links)},${y0 - 6}H${r1(rechts)}`, 3);
    for (let i = 0; i < 31; i++) { const x = xl(i) + SW / 2; if (x > -40 && x < 1960 && x < rechts - 10) s += linie(`M${r1(x)},${y0 + 2}v${5 * rh - 4}`, 2); const u = xl(i); if (i % 2 === 0 && u > -40 && u < 1960) { const a = i * 0.52, m = a * 12; s += eck(u - 14, y0 - 40, 28, 28, WEISS, 3.5) + linie(`M${r1(u + 6 * Math.sin(a))},${r1(y0 - 26 - 6 * Math.cos(a))}L${r1(u)},${y0 - 26}L${r1(u + 10 * Math.sin(m))},${r1(y0 - 26 - 10 * Math.cos(m))}`, 3); } }
    for (const [i, r] of LOCH) { const x = xl(i); if (x > -40 && x < 1960) s += eck(x - 15, y0 + r * rh + 5, 30, 20, INK, 0); }
    setze(this.s, s);
    // Kasten vor dem Streifen, mit Schlitz links und rechts
    setze(this.d, eck(BX, BY, BB, 270, WEISS, 5) + eck(BX, BY, BB, 34, R1, 5) + eck(KX + 36, y0 + 4, 470, 142, WEISS, 5) + [0, 1, 2, 3, 4].map(r => { const an = LOCH.some(([i, q]) => q === r && Math.abs(xl(i) - KX) < 34) && !zu && t > 16; return linie(`M${KX + 490},${y0 + 20 + r * rh * 0.9 - 8}h${an ? -390 : -430}`, 2) + eck(KX + 62, y0 + 14 + r * rh * 0.88 + (an ? 5 * Math.sin(t * 2.4) : 0), 420 - r * 46, 12, WEISS, 3.5); }).join("") + eck(BX - 12, y0 - 56, 24, 5 * rh + 78, WEISS, 5) + eck(BX + BB - 12, y0 - 56, 24, 5 * rh + 78, WEISS, 5));
    // Stadt auf dem Deckel: jedes Haus springt, wenn sein Loch am Kamm vorbeikommt
    const hub = r => { let m = 0; for (const [i, q] of LOCH) if (q === r) { const z = (xl(i) - KX) / 5.4; if (z >= 0 && z < 15 && t > 16) m = Math.max(m, Math.sin(Math.PI * z / 15) * (1 - z / 40)); } return zu ? 0 : m; };
    const fe = (x, y, sp, ze, an) => { let q = ""; for (let i = 0; i < sp; i++) for (let j = 0; j < ze; j++) q += eck(x + i * 38, y + j * 46, 22, 28, an ? INK : WEISS, 4); return q; };
    const H = [
      (a) => vieleck([[-66, 0], [-66, -130], [0, -190], [66, -130], [66, 0]], WEISS, 5) + linie("M-80,-118L0,-192L80,-118", 7) + fe(-42, -112, 2, 1, a) + eck(-18, -52, 36, 52, WEISS, 5),
      (a) => eck(-60, -300, 120, 300, WEISS, 5) + eck(-60, -300, 24, 300, R1, 5) + fe(-22, -278, 2, 5, a) + linie("M20,-300v-46", 6),
      (a) => eck(-86, -170, 172, 170, WEISS, 5) + vieleck([[-98, -170], [0, -222], [98, -170]], WEISS, 5) + `<circle cy="-190" r="13" fill="${WEISS}"${st(4)}/>` + [-62, -24, 14, 52].map(x => eck(x - 6, -140, 16, 126, a ? INK : WEISS, 4)).join(""),
      (a) => eck(-54, -238, 108, 238, WEISS, 5) + vieleck([[-54, -238], [54, -238], [54, -288]], R1, 5) + fe(-30, -214, 2, 4, a),
      (a) => eck(-52, -150, 104, 150, WEISS, 5) + vieleck([[-52, -150], [52, -150], [0, -330]], WEISS, 5) + fe(-11, -124, 1, 2, a) + linie("M0,-330v-34", 6)
    ];
    let h = ""; const X = [650, 800, 966, 1130, 1268];
    H.forEach((q, r) => { const u = hub(r); h += `<g transform="translate(${X[r]} ${r1(BY - 58 * u)})">${eck(-10, 0, 20, 58 * u + 4, INK, 0)}${q(u > 0.35)}</g>`; });
    setze(this.h, h);
    // Töne steigen über den Häusern auf; die Straßenbahn fährt über den Deckel
    let n = ""; const oben = [-200, -350, -230, -296, -370];
    for (const [i, r] of LOCH) { const z = (xl(i) - KX) / 5.4 - 4; if (z > 0 && z < 40 && t > 16 && !zu) { const u = z / 40; n += `<g transform="translate(${r1(X[r] + 16 * Math.sin(z * 0.2 + r))} ${r1(BY + oben[r] - 40 - 120 * haus(u))}) rotate(${(i % 3 - 1) * 10})">${note(0.72 * Math.min(1, z / 5) * (u > 0.8 ? (1 - u) * 5 : 1) + 0.01, i % 2 === 0)}</g>`; } }
    const bx = zu ? 700 : 700 + 520 * (0.5 - 0.5 * Math.cos(Math.PI * weg(t, 40, 90))) - 520 * weg(t, 150, 90), ho = 0;
    n += `<g transform="translate(${r1(bx)} ${r1(BY - ho)})">${linie("M-20,-66l20,-22l20,22", 5)}${eck(-92, -66, 184, 52, GRUEN, 5)}${[-78, -38, 2, 42].map(x => eck(x, -56, 30, 22, WEISS, 4)).join("")}<circle cx="-52" cy="-9" r="9" fill="${WEISS}"${st(5)}/><circle cx="52" cy="-9" r="9" fill="${WEISS}"${st(5)}/></g>`;
    setze(this.t, n);
    // Kurbel vorn am Kasten: Die Füße stehen, der Körper beugt sich vor und zurück, Knie und Kopf gehen mit
    const w = lauf * 0.18 - 0.9, kx = BX + BB + 56, ky = 696, KR = 44, gx = kx + KR * Math.cos(w), gy = ky + KR * Math.sin(w), G = 5, PX = 1552, PY = 884, vor = -Math.cos(w), tief = Math.sin(w), an_ = weich((t - 236) / 16), ruh = t < 16 || t >= 250;
    const S = Math.sin(w - .7);
    setze(this.k, eck(BX + BB + 12, ky - 26, 40, 52, WEISS, 5) + `<circle cx="${kx}" cy="${ky}" r="60" fill="${INK}"${st(5)}/><circle cx="${kx}" cy="${ky}" r="50" fill="none" stroke="${WEISS}" stroke-width="3"/>` + zug([[kx, ky], [gx, gy]], 24, INK) + zug([[kx, ky], [gx, gy]], 14, WEISS) + `<circle cx="${kx}" cy="${ky}" r="12" fill="${WEISS}"${st(5)}/>`);
    let p = { x: PX, y: PY, g: G, blick: 270, saat: 4, lehne: 9 + 6 * vor + 3 * Math.max(0, tief), kruemme: 4 + 4 * vor + 4 * Math.max(0, tief), huefte: [-1.4 * vor, 1.6 + 2.4 * Math.max(0, tief)], beine: [{ fuss: [PX - 26, PY + 4] }, { fuss: [PX + 34, PY - 4] }], kopf: { neig: 4 + 7 * S }, arme: [{ winkel: [-10 - 12 * vor, 26], lage: "hinten" }, { zu: [gx, gy], hand: "faust", lage: "vorn", haelt: true }], augen: "punkt", lid: Math.max(0, Math.min(1, 1.6 * S)), mund: S > .2 ? "lachen" : "laecheln", ding: `<circle cx="${r1(gx)}" cy="${r1(gy)}" r="15" fill="${WEISS}"${st(5)}/>` };
    if (t >= 250) { const q = spielt(t, p, [[252, 16, { lehne: 0, kruemme: 0, huefte: [0, 0], kopf: { neig: -4 }, seh: [0, -.5], lid: 0, augen: "froh", mund: "lachen", beine: p.beine, arme: [{ winkel: [120, 30], hand: "offen" }, {}] }]]); p = { ...q, ding: "" }; this.k.innerHTML += `<circle cx="${r1(gx)}" cy="${r1(gy)}" r="15" fill="${WEISS}"${st(5)}/>`; this.k.alt = ""; }
    setze(this.p, mensch(p));
  }
};

Object.assign(EFFEKTE, { p13Treppe, p13Verleih, p13Teppich, p13Psst, p13Dinge, p13Orchester, p13Ton, p13Partitur, p13Solo, p13Spieldose });
/* Ruhige Strecken laufen doppelt so schnell; Bildnummern oben im Code gelten vor dem Straffen */
EFFEKTE.p13Dinge = gestrafft(EFFEKTE.p13Dinge, [[4, 19], [40, 56], [124, 137], [211, 222]]);
}
