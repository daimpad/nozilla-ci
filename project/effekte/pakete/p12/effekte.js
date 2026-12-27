/* Paket 12: Open Source und Open Hardware. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
const KENNUNG = "p12";
/* ---- Hilfen (gleich in Paket 11, 12 und 13) ----------------------------- */
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
/* Hand der Figur im Bild: seite 0 links am Körper, 1 rechts */
function hand(name, i, x, y, m = 1, seite = 1, sp = false, wer) {
  const l = SPUR[wer || KENNUNG][name], h = l[Math.min(Math.max(Math.floor(i), 0), l.length - 1)].h[seite];
  return [x + (sp ? -1 : 1) * m * h[0], y + m * h[1]];
}
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
/* Wert über die Zeit: Anfang, dann [ab, dauer, ziel] auf der Hauskurve */
const bahn = (f, a, ...p) => { let v = a; for (const [ab, n, z] of p) { if (f < ab) break; v = mische(v, z, weg(f, ab, n)); } return v; };
/* Wert mit Nachschwingen, 0 bis 1 */
const feder = (f, ab, n = 16, k = 1.5) => { const t = (f - ab) / n; return t <= 0 ? 0 : t >= 2.4 ? 1 : 1 - Math.exp(-3.2 * t) * Math.cos(t * PI2 * k / 1.5); };
const st = (w = 5, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="miter"${mehr}`;
const eck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${st(w)}${mehr}/>`;
const linie = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${st(w)}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${st(w)}${mehr}/>`;
const haken = (x, y, g, w = 12) => linie(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 12) => linie(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const zeichen = (t, x, y, g) => `<text x="${r1(x)}" y="${r1(y)}" font-family="'Zilla Slab',serif" font-weight="700" font-size="${g}" text-anchor="middle">${t}</text>`;
const blatt0 = (id, innen) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const TEIL = (name, id, w = 1) => { const t = TEILE[name].replaceAll("server-raster", id); return w === 1 ? t : t.replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${r1(v * w)}"`); };
/* Zeichnen auf den Flächen der Isometrie: x nach rechts, y nach unten, 24 je Bodeneinheit */
const matrix = (a, b, c, d, p) => `matrix(${a} ${b} ${c} ${d} ${r1(p[0])} ${r1(p[1])})`;
const aufRechts = (r, l, z, s) => matrix(s, -s / 2, 0, s, ipw(r, l, z, s));     // Fläche r = fest, von l (links) nach kleinerem l
const aufLinks = (r, l, z, s) => matrix(s, s / 2, 0, s, ipw(r, l, z, s));       // Fläche l = fest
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
const bein = (x, y, x2, y2, richtung = 1, b = 9) => linie(`M${r1(x)},${r1(y)}L${r1((x + x2) / 2 + richtung * 8)},${r1((y + y2) / 2)}L${r1(x2)},${r1(y2)}h${r1(richtung * 24)}`, b, ' stroke-linecap="round"');
/* Note mit eckigem Kopf, Kopfmitte bei (0, 0); hoch: Hals nach oben */
const note = (g = 1, fahne = true, hoch = true, w = 6) => { const s = hoch ? 1 : -1; return `<polygon points="${ecken([[-22 * g, 6 * g], [-10 * g, -15 * g], [22 * g, -6 * g], [10 * g, 15 * g]])}"${st(w * 0.6)}/>` + linie(`M${r1(s * 17 * g)},${r1(-3 * s * g)}V${r1(-s * 96 * g)}${fahne ? `l${r1(30 * g)},${r1(s * 26 * g)}v${r1(s * 22 * g)}` : ""}`, w * g < 3 ? 3 : w); };
/* Kurze Striche rund um einen Punkt, für Aufprall und Staunen */
const funken = (x, y, r0, r2, von = 0, bis = 1, n = 7, w = 7) => { let d = ""; for (let i = 0; i < n; i++) { const a = PI2 * mische(von, bis, n > 1 ? i / (n - (bis - von >= 1 ? 0 : 1)) : 0); d += `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + r2 * Math.cos(a))},${r1(y + r2 * Math.sin(a))}`; } return linie(d, w); };

/* ---- Bewegliche Figur und Dinge mit Gliedern (gleich in Paket 14) -------- */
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

/* ---- 77 Suppe für alle ---------------------------------------------------- */
const GEMUESE = {
  moehre: vieleck([[0, 60], [-22, -20], [-12, -34], [12, -34], [22, -20]], WEISS, 5) + linie("M0,-34L-18,-64M0,-34V-70M0,-34L18,-64M-17,0h16M12,18h-12", 5),
  lauch: vieleck([[-13, 62], [-13, -10], [-34, -62], [-12, -66], [0, -34], [12, -66], [34, -62], [13, -10], [13, 62]], WEISS, 6) + linie("M0,-34V10M-13,46h26M-8,62v10M0,62v12M8,62v10", 4),
  salz: vieleck([[-24, 54], [-30, -24], [30, -24], [24, 54]], WEISS, 6) + vieleck([[-30, -24], [-20, -52], [20, -52], [30, -24]], "url(#p12s-r)", 6) + `<circle cx="-8" cy="-40" r="3.5"/><circle cx="8" cy="-40" r="3.5"/><circle cx="0" cy="-32" r="3.5"/>`
};
const p12Suppe = {
  n: 292,
  baue(svg) {
    svg.innerHTML = blatt0("p12s-r", `${NATUR.platte(60, 1860, 878, { tiefe: 96, dicke: 20 })}<g class="r"></g><g class="t"></g><g class="k"></g><clipPath id="p12s-c"><path d="M0,0H1920V640H1240V606A280,40 0 0 0 680,606V640H0Z"/></clipPath><g clip-path="url(#p12s-c)"><g class="m"></g></g><path d="M680,606A280,40 0 0 1 1240,606" fill="none"${st(5)}/><g class="w"></g><g class="u"></g><g class="i"></g><g class="a"></g><g class="b"></g><g class="v"></g>`);
    for (const k of "rtkmwuiabv") this[k] = svg.querySelector("." + k);
  },
  /* Kelle: Stiel von der Hand bis zur Schale; ohne Schale steckt sie in der Suppe */
  kelle(oben, unten, schale) {
    const w = Math.atan2(unten[1] - oben[1], unten[0] - oben[0]) * 180 / Math.PI, L = Math.hypot(unten[0] - oben[0], unten[1] - oben[1]);
    return `<g transform="translate(${r1(oben[0])} ${r1(oben[1])}) rotate(${r1(w)})">${eck(-40, -7, L + (schale ? 26 : 40), 14, WEISS, 5)}<circle cx="-40" cy="0" r="10" fill="${WEISS}"${st(4)}/></g>` + (schale ? `<g transform="translate(${r1(unten[0])} ${r1(unten[1])})"><path d="M-36,-10H36C34,26 -34,26 -36,-10Z" fill="${WEISS}"${st(5)}/><ellipse cx="0" cy="-10" rx="36" ry="8" fill="url(#p12s-r)"${st(4)}/></g>` : "");
  },
  zeige(f) {
    const TX = 960, TY = 606, B = 280, G = 4.3, Y = 866, seg = (a, b, m = 10) => spanne(f, a, m, b, m);
    // Rezept: zwei Zutaten, die dritte kommt nach dem Kosten dazu
    const neu1 = f >= 148, u3 = neu1 ? feder(f, 148, 12) : 0, kl = q => `<g transform="scale(.52)">${GEMUESE[q]}</g>`;
    setze(this.r, `<g transform="translate(1400 40) rotate(2)"><rect x="12" y="12" width="400" height="300"/>${eck(0, 0, 400, 300, WEISS, 5)}${eck(160, -14, 80, 28, INK, 0)}${["moehre", "lauch"].map((q, i) => `<g transform="translate(70 ${72 + i * 82})">${kl(q)}</g>${linie(`M130,${72 + i * 82}h${[190, 150][i]}`, 8)}`).join("")}${u3 > 0 ? `<g transform="translate(70 238) scale(${u3.toFixed(2)})">${kl("salz")}</g>${linie(`M130,238h${r1(110 * weg(f, 154, 10))}`, 8)}` : ""}${f >= 166 ? eck(300, 212, 54, 54, GRUEN, 5) + haken(324, 244, 40, 8) : ""}</g>`);
    // Feuer: Zungen aus zwei weichen Linien, darüber der Topf auf drei Steinen, davor die Scheite
    const zunge = (x, h, b, ph) => { const s = 9 * Math.sin(f * .19 + ph), q = 5 * Math.sin(f * .31 + ph * 2), H = h * (1 + .12 * Math.sin(f * .27 + ph)), form = (b, H, s) => `M${r1(x - b)},864C${r1(x - b * 1.35)},${r1(864 - H * .38)} ${r1(x - b * .1 + s)},${r1(864 - H * .5)} ${r1(x + s * 1.6)},${r1(864 - H)}C${r1(x + b * .5 + s)},${r1(864 - H * .62)} ${r1(x + b * 1.4 + q)},${r1(864 - H * .42)} ${r1(x + b)},864Z`; return `<path d="${form(b, H, s)}" fill="${WEISS}"${st(5)}/><path d="${form(b * .5, H * .5, s * .6)}" fill="url(#p12s-r)"${st(3)}/>`; };
    const feuer = [[818, 88, 24, 0], [1104, 90, 24, 2.2], [886, 116, 28, 1.1], [1036, 112, 28, 3.4], [962, 134, 32, 4.6]].map(q => zunge(...q)).join("");
    const steine = [[716, 0], [1136, 1]].map(([x, i]) => `<path d="M${x},872L${x + 8},818Q${x + 44},798 ${x + 84},818L${x + 96},872Z" fill="${WEISS}"${st(5)}/>${linie(`M${x + 22},836q16,-10 30,-6M${x + 62},852q10,-8 16,-4`, 3)}`).join("");
    const holz = [[858, 868, 7], [1066, 868, -7], [962, 874, 0]].map(([x, y, w]) => `<g transform="translate(${x} ${y}) rotate(${w})"><path d="M-116,-15H108V15H-116Z" fill="${WEISS}"${st(5)}/><ellipse cx="108" cy="0" rx="9" ry="15" fill="${WEISS}"${st(5)}/><ellipse cx="108" cy="0" rx="3.5" ry="7" fill="none"${st(3)}/>${linie("M-92,-5h52M-22,4h66M58,-6h26", 3)}</g>`).join("");
    const WU = [[26, 400, "moehre", 1], [62, 1520, "lauch", -1]], platsch = [[46, -90], [82, 90]].find(q => f >= q[0] && f < q[0] + 14);
    const wa = q => 2.6 * Math.sin(f * .14 + q), leer = `<ellipse cx="${TX}" cy="${TY}" rx="${B}" ry="40" fill="${WEISS}"${st(5)}/><path d="M${TX - B + 20},${TY + 8 + wa(0)}A${B - 20},30 0 0 0 ${TX + B - 20},${TY + 8 + wa(1)}A${B - 20},27 0 0 0 ${TX - B + 20},${TY + 8 + wa(0)}Z" fill="url(#p12s-r)"${st(3)}/>`;
    setze(this.t, steine + `<path d="M${TX - B},${TY + 62}h-46v58h48M${TX + B},${TY + 62}h46v58h-48" fill="none"${st(20)}/><path d="M${TX - B},${TY + 62}h-46v58h48M${TX + B},${TY + 62}h46v58h-48" fill="none" stroke="${WEISS}" stroke-width="10"/><path d="M${TX - B},${TY}L${TX - B + 16},786Q${TX},838 ${TX + B - 16},786L${TX + B},${TY}Z"${st(5)}/><path d="M${TX + B - 34},${TY + 56}L${TX + B - 46},768M${TX + B - 62},${TY + 66}L${TX + B - 68},716" fill="none" stroke="${WEISS}" stroke-width="5" stroke-linecap="round"/>` + leer + feuer + holz);
    // Dampf und Spritzer
    let sp = [0, 1, 2].map(i => { const u = ((f / 50 + i / 3) % 1), x = TX + [-215, 205, 245][i]; return u < 0.86 ? linie(`M${r1(x)},${r1(TY - 40 - 130 * u)}q18,-20 0,-40t0,-40`, 5, ' stroke-linecap="round"') : ""; }).join("");
    if (platsch) { const z = f - platsch[0]; for (let i = 0; i < 6; i++) { const vx = (i - 2.5) * 3, py = TY - (15 - Math.abs(i - 2.5) * 2) * z + z * z * 1.2; if (py < TY + 14) sp += `<path d="M${r1(TX + platsch[1] + vx * z)},${r1(py - 11)}q-9,12 0,17q9,-5 0,-17Z" fill="${WEISS}"${st(4)}/>`; } }
    setze(this.v, sp);
    // Die mittlere Person rührt, kostet, denkt nach, hat eine Idee und salzt
    const r = f * .15, wo = [TX + 118 + 26 * Math.cos(r), TY + 14 + 9 * Math.sin(r)], griff = [TX + 92 + 13 * Math.cos(r), TY - 104 + 5 * Math.sin(r)], MY = 772, ruehrt = { x: TX, y: MY, g: G, blick: 0, saat: 3, seh: [.35, .5], arme: [{}, { zu: griff, hand: "faust", lage: "vorn" }] };
    const kost = seg(96, 122, 12) + seg(214, 238, 12), KP = [TX + 88, MY - 63 * G], mund = [TX + 4, MY - 68.5 * G], salz = seg(170, 204, 12);
    const p = spielt(f, ruehrt, [[92, 12, { seh: [0, .2], brauen: "hoch", mund: "klein" }], [104, 8, { augen: "zu", mund: "o", brauen: "keine" }], [126, 12, { arme: [{ winkel: [38, 128], hand: "faust", lage: "vorn" }, ruehrt.arme[1]], augen: "punkt", brauen: "skeptisch", mund: "schief", seh: [-.4, -.7], kopf: { neig: 6 } }], [146, 10, { arme: [{ winkel: [128, 44], hand: "zeigen" }, ruehrt.arme[1]], augen: "gross", brauen: "hoch", mund: "lachen", kopf: { neig: 0 }, seh: [.4, -.6] }], [168, 12, { arme: [{ zu: [TX - 96, TY - 150], hand: "faust", lage: "vorn" }, ruehrt.arme[1]], augen: "punkt", brauen: "keine", mund: "laecheln", seh: [-.4, .6] }], [206, 10, { arme: [{}, ruehrt.arme[1]], mund: "o", seh: [0, .2] }], [222, 8, { augen: "zu" }], [240, 12, { arme: [{ winkel: [132, 24], hand: "offen" }, ruehrt.arme[1]], augen: "froh", mund: "lachen" }]]);
    const h1 = [mische(griff[0], KP[0], kost), mische(griff[1], KP[1], kost) - 40 * Math.sin(Math.PI * kost)], ende_ = [mische(wo[0], mund[0] + 8, kost), mische(wo[1], mund[1] + 14, kost) - 60 * Math.sin(Math.PI * kost)]; p.arme = [p.arme[0], { zu: h1, hand: "faust", lage: "vorn" }];
    if (f >= 252) { const w = 9 * Math.sin((f - 252) * .24); p.arme = [f >= 252 ? { winkel: [132 + w, 24], hand: "offen" } : p.arme[0], p.arme[1]]; p.kopf = { neig: w * .5 }; }
    const amMund = kost > .04, sh = MENSCH.stelle({ ...p, ding: "@@" }).haende, dreht = weich((f - 180) / 7) - weich((f - 200) / 6), shake = f > 184 && f < 201 ? 9 * Math.sin((f - 184) * 1.05) : 0;
    const streuer = f >= 164 && f < 216 && salz > .02 ? `<g transform="translate(${r1(sh[0][0] - 4)} ${r1(sh[0][1] - 18 + shake)}) rotate(${r1(150 * dreht)})"><g transform="translate(0 0) scale(.95)">${GEMUESE.salz}</g></g>` : "";
    if (shake) p.arme[0] = { zu: [TX - 96, TY - 150 + shake], hand: "faust", lage: "vorn" };
    setze(this.k, amMund ? "" : this.kelle(h1, ende_, false) + `<ellipse cx="${r1(wo[0])}" cy="${r1(wo[1])}" rx="24" ry="8" fill="${WEISS}"${st(3)}/>`);
    setze(this.m, mensch({ ...p, ding: (amMund ? this.kelle(h1, ende_, true) : "") + streuer }));
    let korn = ""; if (f >= 186 && f < 210) for (let i = 0; i < 12; i++) { const t = f - 186 - i * 1.2; if (t > 0 && t < 11) korn += eck(TX - 100 + 26 * (zufall(i) - .5) - 4 - t, TY - 118 + t * 9 + t * t * .3 - 4, 8, 8, WEISS, 3); } setze(this.u, korn);
    // Zutaten: Die Hand gibt sie frei, sie fliegen in den Topf
    let flug = "";
    [this.a, this.b].forEach((el, j) => {
      const [ab, x, art, q] = WU[j], vorn_ = q > 0 ? 1 : 0, bl = q > 0 ? 55 : 305, AN = [x + q * 26 * G, Y - 46 * G], halt = { zu: AN, hand: "faust", lage: "vorn" }, arme = a => vorn_ ? [{}, a] : [a, {}];
      const start = { x, y: Y, g: G, blick: bl, wer: j ? "bart" : "afro", saat: 5 + j, seh: [0, .2], arme: arme(halt) };
      const pp = spielt(f, start, [[ab - 12, 9, { arme: arme({ zu: [x + q * 10 * G, Y - 34 * G], hand: "faust", lage: "vorn" }), lehne: 5, huefte: [0, 2] }], [ab - 3, 6, { arme: arme({ zu: [x + q * 30 * G, Y - 66 * G], hand: "offen", lage: "vorn" }), lehne: -2, huefte: [0, 0], mund: "lachen" }], [ab + 12, 16, { arme: HAENGT, lehne: 0, mund: "laecheln" }], [146 + 4 * j, 10, { augen: "gross", brauen: "hoch", mund: "o", seh: [0, -.4] }], [176, 10, { augen: "punkt", brauen: "keine", mund: "laecheln" }], [240 + 4 * j, 12, { ...MENSCH.freude(240, { blick: bl }), augen: "froh", mund: "lachen" }]]);
      const fr = f >= 252 + 4 * j ? { ...pp, ...MENSCH.freude(f, { blick: bl }), augen: "froh", mund: "lachen" } : pp, h = MENSCH.stelle({ ...fr, ding: "@@" }).haende[vorn_];
      setze(el, mensch({ ...fr, ding: f < ab + 2 ? `<g transform="translate(${r1(h[0] + q * 4)} ${r1(h[1] - 26)}) rotate(${q * (14 + 20 * weich((f - ab + 12) / 9))})">${GEMUESE[art]}</g>` : "" }));
      const u = anteil(f, ab + 1, 18); if (f >= ab + 2 && u < 1) flug += `<g transform="translate(${r1(mische(x + q * 30 * G, TX - q * 90, u))} ${r1(mische(Y - 72 * G, TY + 10, u) - 4 * 130 * u * (1 - u))}) rotate(${r1(q * (34 + 290 * u))})">${GEMUESE[art]}</g>`;
    });
    setze(this.i, flug);
  }
};

/* ---- 78 Turm auf einem Klötzchen -------------------------------------------- */
const p12Turm = {
  n: 220, varianten: { ganz: "Turm, Klötzchen und Person", oben: "Nur der Turm, worauf er steht, bleibt unter dem Bild" },
  baue(svg, variante) {
    const s = this.s = 3.3, R1 = "url(#p12t-r)";
    svg.innerHTML = blatt0("p12t-r", `<g class="u" transform="translate(1040 830)">${kasten(-2.4, -2.4, -8, 4.8, 4.8, 8, s, R1, PAPIER, WEISS, 5)}</g><g class="f"></g><g class="k" transform="translate(1040 830)"></g><g class="t"></g><g class="z"></g>`);
    for (const k of "fktz") this[k] = svg.querySelector("." + k);
    this.k.innerHTML = kasten(-0.42, -0.42, 0, 0.84, 0.84, 22, s, GRUEN, GRUEN, GRUEN, 5);
    // Lagen von unten nach oben: [r, l, Höhe über dem Klötzchen, Maße, Zeichnung]; Mitte bei (0, 0)
    const rechts = (r, l, z, d, w = 1) => `<g transform="${aufRechts(r, l, z, s)}">${linie(d, w)}</g>`, links = (r, l, z, d, w = 1) => `<g transform="${aufLinks(r, l, z, s)}">${linie(d, w)}</g>`;
    const K = (r, l, z, a, b, h) => kasten(r, l, z, a, b, h, s, R1, WEISS, WEISS, 5);
    const fenster = (n, m, dx, dy) => { let d = ""; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) d += `M${4 + i * dx},${5 + j * dy}h4v5h-4z`; return d; };
    const lagen = [];
    lagen.push([0, K(-0.6, -0.6, 0, 1.2, 1.2, 7)]);
    lagen.push([7, K(-0.75, -0.75, 7, 1.5, 1.5, 62) + rechts(0.75, 0.75, 69, "M4,25h28v5h-28zM4,35h28v5h-28zM7,27.500h9M7,37.500h14M4,5h28v5h-28zM4,13h28v5h-28zM7,7.5h9M7,15.5h14M28,7.5h1M28,15.5h1")]);
    lagen.push([69, K(-1.45, -1.45, 69, 2.9, 2.9, 7)]);
    // Zwei Säulen und dazwischen ein Haus
    lagen.push([76, K(-1.3, -1.3, 76, 0.9, 0.9, 32) + K(0.45, -1.3, 76, 0.9, 0.9, 32) + rechts(1.35, -0.4, 108, "M4,6h13M4,12h13M4,18h13M4,24h13", 1.4) + K(-1.3, 0.45, 76, 0.9, 0.9, 32) + K(0.3, 0.3, 76, 1.05, 1.05, 32) + rechts(1.35, 1.35, 108, fenster(2, 3, 10, 9)) + links(0.3, 1.35, 108, "M5,8h15M5,14h15M5,20h15", 1.4)]);
    lagen.push([108, K(-1.75, -1.75, 108, 3.5, 3.5, 8) + rechts(1.75, 1.75, 116, "M5,4h8M18,4h30M54,4h6M66,4h12", 1.8)]);
    lagen.push([116, K(-1.5, -1.5, 116, 1.3, 1.3, 40) + K(0.2, -1.5, 116, 1.4, 1.2, 26) + K(-1.5, 0.2, 116, 1.2, 1.4, 22) + links(-1.5, 1.6, 138, "M5,6h20M5,12h14", 1.4) + K(0.2, 0.2, 116, 1.4, 1.4, 34) + rechts(1.6, 1.6, 150, fenster(3, 3, 9.5, 9)) + rechts(1.6, -0.3, 142, "M5,5h18v12h-18zM8,13l4,-4l4,3l4,-5", 1.2)]);
    lagen.push([150, K(-1.3, -1.3, 156, 0.9, 0.9, 8) + linie(`M${ipw(-0.85, -0.85, 164, s).map(r1)}v-78M${ipw(-0.85, -0.85, 176, s).map(r1)}l-22,-14M${ipw(-0.85, -0.85, 176, s).map(r1)}l22,-14`, 5) + K(0.45, 0.45, 150, 0.9, 0.9, 12)]);
    this.lagen = lagen;
    this.l = neu(this.t, lagen.map(() => "<g></g>").join("")).children;
    lagen.forEach((q, i) => { this.l[i].innerHTML = q[1]; });
    this.oben = variante === "oben";
    if (this.oben) { this.k.remove(); svg.querySelector(".u").remove(); this.t.setAttribute("transform", "translate(-912 -178) scale(1.8)"); }
  },
  zeige(f) {
    const s = this.s;
    // Von unten abgeschnitten: Der Turm wackelt leicht, ohne Windstoß, die Schleife schließt nach 220 Bildern
    if (this.oben) { const w = 1.5 * Math.sin(PI2 * f / 110) + .8 * Math.sin(PI2 * f / 44); [...this.l].forEach((g, i) => { const h = this.lagen[i][0]; schiebe(g, 1040 + w * h * 0.05, 830 - 22 * s, ` rotate(${r1(w * 0.62 * 10) / 10})`); }); return; }
    // Wanken: leise, dann ein Windstoß, dann gefangen; am Ende wieder leise (die Schleife schließt)
    const wind = weg(f, 56, 16) * (1 - weg(f, 112, 60)), w = 1.1 * Math.sin(PI2 * f / 70) + wind * 5.2 * Math.sin(PI2 * (f - 56) / 42);
    [...this.l].forEach((g, i) => { const h = this.lagen[i][0]; schiebe(g, 1040 + w * h * 0.05, 830 - 22 * s, ` rotate(${r1(w * 0.62 * 10) / 10})`); });
    // Die Person steht unter der Platte und umfasst den Turm: Beide Hände greifen hinter ihn, Schulter und Wange liegen an
    const G = 2.5, Y = 830, KX = 1040 - .75 * 48 * s + w * 45 * .05, stark = spanne(f, 70, 14, 172, 24), zit = stark * .5 * Math.sin(f * 1.9), dr = 1.4 * Math.sin(PI2 * f / 70);
    const K0 = 1040 - .75 * 48 * s, p = { x: KX - 25 * G, y: Y, g: G, blick: 90, saat: 2, lehne: 9 + 9 * stark + dr, kruemme: 3 + 5 * stark, huefte: [-3.5 * stark, 1 + 3.2 * stark + zit], beine: [{ fuss: [K0 - 45 * G, Y], winkel: 0 }, { fuss: [K0 - 24 * G, Y - 6] }], arme: [{ zu: [KX + 4 * G, Y - 45 * G], hand: "offen", lage: "vorn" }, { zu: [KX + 4 * G, Y - 54 * G], hand: "offen", lage: "hinten" }], kopf: { neig: 4 + 6 * stark, dx: -1.5 * stark }, augen: stark > .5 ? "kneifen" : f >= 56 && f < 84 ? "gross" : "punkt", brauen: stark > .5 ? "tief" : "sorge", mund: stark > .5 ? "gepresst" : f >= 56 && f < 84 ? "o" : "gerade", seh: f >= 56 && f < 84 ? [-.2, -.9] : [.2, 0], lid: MENSCH.lid(f, 2) };
    const S = MENSCH.stelle({ ...p, ding: "@@" }); setze(this.f, mensch(p));
    let z = "";
    if (f >= 60 && f < 112) { const u = f - 60; for (const [y, L, d] of [[180, 260, 0], [300, 200, 6], [430, 230, 3]]) { const a = Math.max(u - d, 0) * 34, x0 = 40 + a, x1 = Math.min(x0 + L, 640); if (x0 < 640 && a > 0) z += linie(`M${r1(x0)},${y}H${r1(x1)}${x1 < 600 ? "q34,0 30,-30q-6,-22 -26,-12" : ""}`, 5); } }
    // Anstrengung wie ein Springbrunnen: Tropfen fliegen auf beiden Seiten des Kopfs im Bogen heraus
    if (stark > .5) for (const q of [-1, 1]) for (let k = 0; k < 4; k++) { const u = (f / 22 + k / 4) % 1, x = S.kopf[0] + q * (17 + 34 * u + 7 * (k % 2)) * G * .82, y = S.kopf[1] - (12 + 62 * u - 74 * u * u) * G * .8, w0 = q * (20 + 130 * u); if (u > .04 && u < .92) z += `<path d="M0,-13q-10,14 0,20q10,-6 0,-20Z" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w0)})" fill="${WEISS}"${st(4)}/>`; }
    setze(this.z, z);
  }
};

/* ---- 845 Sechs Paar Hände -----------------------------------------------------
   Der Fuß desselben Turms aus der Nähe: Ein Paar Hände hält den Baustein, fünf weitere greifen nacheinander zu, der Turm steht still. */
const p12Haende = {
  n: 210,
  baue(svg) {
    svg.innerHTML = blatt0("p12u-r", `<g class="h"></g><g class="t"></g>`); for (const k of "ht") this[k] = svg.querySelector("." + k);
    // Turm um den Baustein: Mitte unten bei (0, 0)
    let t = eck(-300, -1000, 600, 700, WEISS, 6) + `<rect x="-297" y="-1000" width="70" height="697" fill="url(#p12u-r)"/>` + linie("M-226,-1000V-300", 3.5);
    for (let i = 0; i < 4; i++) { const y = -400 - i * 118; t += eck(-190, y, 440, 74, WEISS, 5) + linie(`M-160,${y + 26}h${[190, 120, 230, 160][i]}M-160,${y + 48}h${[90, 170, 110, 200][i]}`, 5) + `<circle cx="214" cy="${y + 37}" r="9" fill="${WEISS}"${st(3.5)}/>`; }
    this.turm = t + eck(-430, -300, 860, 70, WEISS, 6) + eck(-150, -230, 300, 230, GRUEN, 6);
    // Paare: [Beginn, zwei Hände]; Hand: Fingerkuppe am Baustein, Drehung. Die Arme laufen strahlenförmig aus dem Bild, keiner kreuzt einen anderen
    this.paare = [[-30, [-74, 4, 27], [-20, 6, 9]], [34, [20, 6, -9], [74, 4, -27]], [54, [-154, -196, 90], [-154, -128, 76]], [72, [154, -196, -90], [154, -128, -76]], [92, [-154, -62, 60], [-140, 2, 44]], [112, [154, -62, -60], [140, 2, -44]]];
    // Jede Hand wird einmal gezeichnet und danach nur verschoben; später dazukommende liegen dahinter
    this.haende = []; this.paare.forEach(([ab, ...zwei], n) => zwei.forEach(([dx, dy, d], i) => { this.haende.unshift({ n, ab: ab + i * 5, dx, dy, d }); }));
    this.haende.forEach(q => { q.g = neu(this.h, handZeichnen({ haltung: "flach", ansicht: "seite", x: 0, y: 0, g: .46, dreh: q.d, links: q.d < 0, an: "mittelfinger", arm: 3600, strich: 6 }).ganz); });
  },
  zeige(f) {
    // Jedes Paar nimmt dem Wackeln etwas weg
    const ruhe = this.paare.slice(1).reduce((a, p) => a + weg(f, p[0] + 10, 12), 0) / 5, w = 2.1 * (1 - ruhe) * Math.sin(PI2 * f / 46), X = 960, Y = 700, zit = (1 - ruhe) * 3 * Math.sin(f * 1.7);
    for (const { n, ab, dx, dy, d, g } of this.haende) {
      const u = weg(f, ab, 14), r = d * Math.PI / 180, fern = 900 * (1 - u), z = n ? zit * .4 : zit; g.setAttribute("display", u > 0 ? "inline" : "none");
      g.setAttribute("transform", `translate(${r1(X + dx - Math.sin(r) * fern - w * dy * .03)} ${r1(Y + dy + Math.cos(r) * fern + z)})`);
    }
    setze(this.t, `<g transform="translate(${X} ${r1(Y + zit * .4)}) rotate(${r1(w * 10) / 10})">${this.turm}</g>`);
  }
};

/* ---- 79 Gerät zerlegt sich geordnet ------------------------------------------- */
const zahnrad = (g, z = 9, riss = false, farbe = WEISS) => { const p = []; for (let i = 0; i < z; i++) for (const [q, r] of [[-0.3, 0.76], [-0.2, 1], [0.2, 1], [0.3, 0.76]]) { const a = PI2 * (i + q) / z; p.push([g * r * Math.cos(a), g * r * Math.sin(a)]); } return [p, `<circle r="${r1(g * 0.24)}" fill="${WEISS}"/>`, riss, farbe]; };
const p12Zerlegt = {
  n: 250,
  baue(svg) {
    this.s = 5.2;
    svg.innerHTML = blatt0("p12z-r", `<g class="g" transform="translate(960 560)"></g><g class="z"></g>`);
    this.g = svg.querySelector(".g"); this.z = svg.querySelector(".z");
  },
  zeige(f) {
    const s = this.s, A = 2.3, B = 3.1, R1 = "url(#p12z-r)", auf = weg(f, 36, 40), zu = weg(f, 168, 36), e = auf * (1 - zu), P = (r, l, z) => ipw(r, l, z, s);
    const ganz = f >= 206 && f < 242, defekt = f < 122, tanz = ganz ? Math.abs(Math.sin((f - 206) * 0.26)) : 0, stoss = f >= 10 && f < 34 && f % 12 < 5 ? 3 * Math.sin(f * 2.6) : 0;
    const boden = -24 * e, schweb = i => e * 2.2 * Math.sin(f * 0.07 + i);
    const K = (r, l, z, a, b, h, o = WEISS) => kasten(r, l, z, a, b, h, s, R1, o, WEISS, 5);
    // Höhe jedes Teils: zusammengesetzt und schwebend
    const H = [[0, -30], [3, -13], [7, 8], [11, 44], [0, 0]].map(([a, b], i) => a + (b - a) * e + schweb(i));
    let t = "";
    const lot = (z0, z1) => e > 0.3 ? linie([[0.15, B - 0.15], [A - 0.15, B - 0.15], [A - 0.15, 0.15]].map(([r, l]) => `M${P(r, l, z0).map(r1)}L${P(r, l, z1).map(r1)}`).join(""), 3, ' stroke-dasharray="12 10"') : "";
    if (e < 0.02) {
      // Gerät als Ganzes: Lautsprecher, Anzeige, Griff
      const dz = 5 * tanz; t = `<g transform="translate(${r1(stoss)} ${r1(-dz * s * 0.6)}) ${ganz ? `rotate(${r1(2 * Math.sin((f - 206) * 0.26))} 0 100)` : ""}">${K(0, 0, 0, A, B, 26)}${this.front(26, ganz)}${this.knoepfe(26)}</g>`;
    } else {
      // Bodenwanne
      const z0 = H[0]; t += vieleck([P(0, 0, z0 + 3), P(A, 0, z0 + 3), P(A, B, z0 + 3), P(0, B, z0 + 3)], WEISS, 5) + kasten(0, 0, z0 - 3, A, B, 6, s, R1, WEISS, WEISS, 5) + vieleck([P(0.18, 0.18, z0 + 3), P(A - 0.18, 0.18, z0 + 3), P(A - 0.18, B - 0.18, z0 + 3), P(0.18, B - 0.18, z0 + 3)], R1, 4);
      t += lot(z0 + 3, H[1]);
      // Platine mit Bauteilen
      const z1 = H[1]; t += K(0.2, 0.2, z1, A - 0.4, B - 0.4, 2) + K(0.5, 0.5, z1 + 2, 0.7, 0.8, 3) + K(0.5, 1.9, z1 + 2, 0.5, 0.7, 4) + K(1.4, 0.5, z1 + 2, 0.4, 0.4, 5) + `<g transform="${aufOben(0, 0, z1 + 2, s)}">${linie("M31,20h7v14M14,33v10M26,56h10v8M36,14v-4", 0.8)}</g>`;
      t += lot(z1 + 2, H[2]);
      // Zahnrad: das gebrochene geht, das neue grüne kommt
      const z2 = H[2], rad = (dx, dy, riss, farbe, w) => { const [p, n] = zahnrad(23, 9), q = p.map(x => [x[0] * Math.cos(w) - x[1] * Math.sin(w), x[0] * Math.sin(w) + x[1] * Math.cos(w)]), M = z => { const c = P(A / 2, B / 2, z); return `matrix(${s} ${s / 2} ${-s} ${s / 2} ${r1(c[0] + dx)} ${r1(c[1] + dy)})`; }; return `<g transform="${M(z2)}"><polygon points="${ecken(q)}"${st(1)}/></g><g transform="${M(z2 + 3)}"><polygon points="${ecken(q)}" fill="${farbe}"${st(0.9)}/>${n.replace("/>", st(0.8) + "/>")}${riss ? `<path d="M5,2l5,-4l3,6l6,-3l5,5" fill="none"${st(1.6)}/><path d="M-5,-4l-6,-2l-2,-6l-7,-3" fill="none"${st(1.2)}/>` : ""}</g>`; };
      const raus = Math.pow(anteil(f, 92, 26), 1.7), rein = weg(f, 118, 30);
      if (f < 118) t += rad(1150 * raus, 420 * raus * raus - 120 * Math.sin(Math.PI * raus), true, WEISS, 2.2 * raus);
      if (f >= 118) t += rad(-1150 * (1 - rein), -60 * (1 - rein), false, GRUEN, -3 * (1 - rein) + (e > 0.5 ? (f - 148 > 0 ? 0.03 * (f - 148) : 0) : 0.6));
      t += lot(z2 + 4, H[3]);
      // Haube
      const z3 = H[3], h = 26 - 11 + 11; t += K(0, 0, mische(0, z3, e > 0 ? 1 : 0) * (1) - 11 * (1 - e), A, B, h - 0) + this.front(z3 - 11 * (1 - e) + h, f > 150, e > 0.4) + this.knoepfe(z3 - 11 * (1 - e) + h);
      // Schrauben drehen sich heraus
      const z4 = z3 - 11 * (1 - e) + h, sh = 14 * Math.max(0, e * 1.6 - 0.6) + 0.2;
      for (const [r, l] of [[0.25, 0.25], [A - 0.25, 0.25], [0.25, B - 0.25], [A - 0.25, B - 0.25]]) { const a = P(r, l, z4 + sh), w = e * 9; if (sh > 1) t += linie(`M${P(r, l, z4).map(r1)}L${a.map(r1)}`, 3, ' stroke-dasharray="8 7"') + linie(`M${a.map(r1)}v-26M${r1(a[0] - 7)},${r1(a[1] - 8)}l14,-5M${r1(a[0] - 7)},${r1(a[1] - 17)}l14,-5`, 5); t += `<ellipse cx="${r1(a[0])}" cy="${r1(a[1] - (sh > 1 ? 30 : 0))}" rx="15" ry="8.500" fill="${WEISS}"${st(4)}/>` + linie(`M${r1(a[0] - 11 * Math.cos(w))},${r1(a[1] - (sh > 1 ? 30 : 0) - 6 * Math.sin(w))}L${r1(a[0] + 11 * Math.cos(w))},${r1(a[1] - (sh > 1 ? 30 : 0) + 6 * Math.sin(w))}`, 4); }
    }
    setze(this.g, t); this.g.setAttribute("transform", `translate(960 ${r1(mische(470, 545, e))}) scale(${(1.4 - 0.4 * e).toFixed(3)})`);
    let z = "";
    if (f < 34 && f >= 6) z += zeichen("?", 960 + 14 * Math.sin(f * 0.2), 262, 170);
    if (ganz) { const k = (f - 206) / 36; z += [[620, 420, 0], [1290, 330, 0.4], [1360, 540, 0.75]].map(([x, y, d]) => { const u = (k * 1.6 + d) % 1; return `<g transform="translate(${x} ${r1(y - 90 * u)}) rotate(${r1(10 * Math.sin(u * 9))})">${note(0.9)}</g>`; }).join(""); }
    if (f >= 146 && f < 158) z += linie("M560,560l-40,-16M600,480l-34,-34M1360,560l40,-16M1320,480l34,-34", 8);
    setze(this.z, z); void defekt; void boden;
  },
  front(z, an, leer) {
    const s = this.s; let loch = ""; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) loch += `<circle cx="${44 + i * 6.2}" cy="${5.500 + j * 5}" r="1.4"/>`;
    return `<g transform="${aufRechts(2.3, 3.1, z, s)}"><rect x="6" y="4" width="30" height="17" fill="${WEISS}"${st(1)}/>${leer ? linie("M10,12.500h22", 1.2) : an ? gesicht(21, 10.4, 0.16, "froh", 0, 0, false, 50) : gesicht(21, 10.6, 0.16, "traurig", 0, 0, false, 50)}${loch}</g>`;
  },
  knoepfe(z) { const s = this.s; return kasten(0.7, 0.6, z, 0.5, 0.5, 4, s, "url(#p12z-r)", WEISS, WEISS, 4) + kasten(0.7, 1.35, z, 0.5, 0.5, 4, s, "url(#p12z-r)", WEISS, WEISS, 4) + kasten(0.7, 2.1, z, 0.5, 0.5, 4, s, "url(#p12z-r)", WEISS, WEISS, 4); }
};
/* ---- 108 Schraube mit Geheimnis ------------------------------------------------ */
const p12Schraube = {
  n: 400,
  baue(svg) {
    this.C = [1392, 470];
    // Köpfe der Schlüssel, je um (0, 0): Schlitz, Kreuz, Sechskant, Fragezeichen
    const sechs = [...Array(6)].map((_, i) => [40 * Math.cos(i * PI2 / 6), 40 * Math.sin(i * PI2 / 6)]);
    this.kopf = [eck(-46, -9, 92, 18, INK, 0), `<path d="M-46,-11H-11V-46H11V-11H46V11H11V46H-11V11H-46Z"/>`, `<polygon points="${ecken(sechs)}"/>`];
    this.frage = "M-26,-22C-26,-58 28,-58 28,-24C28,0 0,0 0,26M0,44V58";
    svg.innerHTML = blatt0("p12h-r", `${NATUR.platte(180, 1860, 872, { tiefe: 96, dicke: 20 })}<rect x="1096" y="94" width="680" height="764"/>${eck(1080, 80, 680, 764, WEISS, 5)}${[[1118, 118], [1722, 118], [1118, 806], [1722, 806]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${WEISS}"${st(4)}/>`).join("")}<g class="i"></g><g class="k"></g><g class="s"></g><g class="b"></g><g class="p"></g><g class="v"></g>`);
    for (const k of "iksbpv") this[k] = svg.querySelector("." + k);
    const [p1] = zahnrad(74, 10), [p2] = zahnrad(52, 8);
    this.i.innerHTML = eck(1152, 210, 520, 520, "url(#p12h-r)", 5) + `<g transform="translate(1320 510)"><polygon points="${ecken(p1)}" fill="${WEISS}"${st(5)}/><circle r="20" fill="${WEISS}"${st(4)}/></g><g transform="translate(1432 422)"><polygon points="${ecken(p2)}" fill="${WEISS}"${st(5)}/><circle r="14" fill="${WEISS}"${st(4)}/></g>` + eck(1510, 550, 110, 110, GRUEN, 5) + haken(1560, 614, 84, 14);
  },
  /* Schlüssel: der Kopf in der Mitte um (0, 0), der Stiel nach links; Griffmitte 330 vom Kopf */
  schluessel(kopf, u = 1) { return `<g>${eck(-272, -11, 210, 22, WEISS, 5)}<path d="M-272,-27H-392Q-410,-27 -410,0T-392,27H-272Z"${st(5)}/><path d="M-384,-9h96M-384,9h96" fill="none" stroke="${WEISS}" stroke-width="3.5"/><circle r="72" fill="${WEISS}"${st(5)}/>${kopf}</g>`; },
  zeige(f) {
    const [cx, cy] = this.C, G = 4.35, FY = 858, GR = 334, X0 = 985, AUF = 336, dreh0 = [...Array(3)], KX = 800, KY = 640;
    // Haltung eines Schlüssels aus der Hand: Winkel w, Griffmitte an h
    const am = w => [cx - GR * Math.cos(w * Math.PI / 180), cy - GR * Math.sin(w * Math.PI / 180)];
    // ---- Ablauf je Versuch: aus dem Kasten nehmen, ansetzen, prüfen, zurücklegen
    const V0 = [10, 74, 148], frei = 224, ZE = 236, GREIF = 286;
    const stehe = { x: X0, y: FY, g: G, blick: 90, saat: 4, seh: [.2, -.1] }, imKasten = i => [KX - 8 + 10 * i, KY - 14], WK = [-142, -116, -90];
    const li = [], schl = [];                       // Rolle der Person und Weg der Schlüssel [ab, dauer, x, y, winkel] der Griffmitte
    const an = w => ({ zu: am(w), hand: "faust" });
    V0.forEach((a, i) => {
      li.push([a, 12, { blick: 271, arme: [{}, { zu: imKasten(i), hand: "faust" }], lehne: 15, seh: [0, .5], mund: "laecheln", brauen: "keine", augen: "punkt", kopf: { neig: 8 } }], [a + 14, 14, { blick: 450, arme: [an(-20), {}], lehne: 0, seh: [.2, -.1], kopf: { neig: 0 } }]);
      schl[i] = [[a + 14, 14, ...am(-20), -20]];
    });
    // 1: wackelt nur; 2: mit beiden Händen und Schwung, rutscht ab; 3: klopft zweimal
    const prob = [a => [[a + 30, 24]], a => [[a + 30, 34]], a => [[a + 30, 34]]];
    let w = -20, pp = null, nein = 0;
    const t1 = f - V0[0] - 30, t2 = f - V0[1] - 30, t3 = f - V0[2] - 30;
    const ab = [V0[0] + 54, V0[1] + 62, V0[2] + 64];
    li.push([V0[0] + 42, 8, { augen: "gross", brauen: "hoch", mund: "o" }], [V0[1] + 30, 8, { arme: [an(-20), { zu: am(-20).map((q, i) => q - [30, -11][i]), hand: "faust" }], brauen: "tief", mund: "gepresst" }], [V0[2] + 30, 6, { brauen: "tief", mund: "gepresst" }]);
    ab.forEach((a, i) => li.push([a, 12, { blick: 271, arme: [{}, { zu: imKasten(i), hand: "faust" }], lehne: 15, brauen: "sorge", mund: "schief", augen: "punkt", seh: [0, .4], kopf: { neig: 6 }, huefte: [0, 0] }]));
    li.push([ab[2] + 14, 14, { blick: 405, arme: [{ winkel: [36, 130], hand: "faust", lage: "vorn" }, {}], lehne: 0, brauen: "skeptisch", mund: "schief", seh: [.3, -.8], kopf: { neig: 7 } }]);
    li.push([ZE, 10, { blick: 450, augen: "gross", brauen: "hoch", mund: "lachen", kopf: { neig: 0 }, arme: HAENGT }]);
    li.sort((p, q) => p[0] - q[0]);
    let p = spielt(f, stehe, li), ding = "", vor = "", v = "";
    // Kräfte am Schlüssel während der Versuche
    if (t1 >= 0 && t1 < 24) { nein = 10 * Math.sin(t1 * .95) * (1 - t1 / 30); w = -20 + nein; p = { ...p, lehne: nein * .35, arme: [an(w), {}] }; }
    if (t2 >= 8 && t2 < 32) { const u = weich((t2 - 8) / 12), los = t2 >= 21 ? weich((t2 - 21) / 4) : 0, zu = t2 >= 25 ? 1 - weich((t2 - 25) / 7) : 1; w = -20 - 34 * los * zu; const zieh = u * (1 - .6 * los); p = { ...p, lehne: -5 * zieh + 13 * los * zu, huefte: [-3 * zieh, 3 * zieh * zu], arme: [an(w), { zu: am(w).map((q, i) => q - [30, -11][i]), hand: "faust" }], augen: los ? "gross" : "kneifen", mund: los ? "o" : "gepresst" }; if (los && t2 < 29) v += funken(cx, cy, 100, 150, .55, 1, 6, 5); }
    let hammer = 0; if (t3 >= 4 && t3 < 30) { const z = (t3 - 4) % 13, k = z < 7 ? weich(z / 7) : 1 - Math.pow((z - 7) / 3, 2); hammer = Math.max(0, z < 10 ? k : 0); p = { ...p, arme: [{ zu: [am(-20)[0] - 34 * hammer, am(-20)[1] - 52 * hammer], hand: "faust" }, {}], lehne: -5 * hammer }; if (z >= 10 && z < 13) v += funken(cx, cy, 98, 148, 0, 1, 9, 5); }
    // Aus dem Kasten heben und zurückstellen: Der Griff wandert vor der Brust von einer Hand in die andere, beide fassen dabei zu
    let trag = null;
    V0.forEach((a, i) => {
      const b = ab[i], u = f >= a + 14 && f < a + 28 ? weich((f - a - 14) / 14) : f >= b && f < b + 12 ? 1 - weich((f - b) / 12) : -1; if (u < 0) return;
      const K = imKasten(i), E = am(-20), L = [K[0] + 20, K[1] - 150], M = [1090, 710], q = 1 - u, h = [0, 1].map(j => q * q * q * K[j] + 3 * q * q * u * L[j] + 3 * q * u * u * M[j] + u * u * u * E[j]), wt = mische(WK[i], -20, u), rx = Math.cos(wt * Math.PI / 180), ry = Math.sin(wt * Math.PI / 180), d = 15 * Math.sin(Math.PI * u), d1 = d + (i === 1 && f >= b ? 32 * u : 0);
      const g0 = weich(u / .45), g1 = i === 1 && f >= b ? 1 : 1 - weich((u - .5) / .5);
      p = { ...p, arme: [{ von: {}, nach: { zu: [h[0] + rx * d, h[1] + ry * d], hand: "faust", lage: "vorn" }, t: g0 }, { von: {}, nach: { zu: [h[0] - rx * d1, h[1] - ry * d1], hand: "faust", ...(u < .7 ? { lage: "vorn" } : {}) }, t: g1 }] };
      trag = { u, wt, h };
    });
    // Zeichnen mit dem Stift: der Umriss entsteht vor der Person, dann greift sie zu
    const O = [cx - 70, 690], tz = f - ZE - 20;
    if (f >= ZE + 11 && f < GREIF + 6) {
      const u = klemme(tz / 28, 0, 1), teil = (a, b) => klemme((u - a) / (b - a), 0, 1), lang = [["M72,0A72,72 0 1 1 72,-1", 0, .36], [this.frage, .36, .62], ["M-66,-11H-272M-272,-27H-392Q-410,-27 -410,0T-392,27H-272M-272,11H-66", .62, 1]];
      const a1 = teil(0, .36), a2 = teil(.36, .62), a3 = teil(.62, 1), sp = a2 <= 0 ? [72 * Math.cos(PI2 * a1), 72 * Math.sin(PI2 * a1)] : a3 <= 0 ? [mische(-26, 0, a2) + 40 * Math.sin(a2 * Math.PI), mische(-22, 58, a2) - 20 * Math.sin(a2 * Math.PI)] : [a3 < .5 ? mische(-66, -410, a3 * 2) : mische(-410, -66, a3 * 2 - 1), a3 < .5 ? -19 : 19];
      const BM = [1122, 624], K = .36, zu = weich((f - ZE - 11) / 9), ab_ = f < GREIF ? 0 : f - GREIF, ux = BM[0] + 61, tip = [ux + sp[0] * K, BM[1] + sp[1] * K], hd = [tip[0] - 62, tip[1] + 44], an_ = zu * (1 - weich((f - GREIF + 4) / 8));
      const blatt = `<g transform="translate(${BM[0]} ${r1(BM[1] + (1 - zu) * 60 + ab_ * ab_ * 1.5)}) rotate(${r1(-3 + ab_ * 3)})">${eck(-104, -52, 208, 104, WEISS, 5)}${f < GREIF ? `<g transform="translate(61 0) rotate(3) scale(${K})">` + lang.map(([q, a, b], i) => { const z = teil(a, b); return z > 0 ? `<path d="${q}" fill="none"${st(i === 1 ? 22 : 11)} pathLength="100" stroke-dasharray="${r1(100 * z)} 200"/>` : ""; }).join("") + "</g>" : ""}</g>`;
      vor = blatt;
      const haelt = [BM[0] - 84, BM[1] + 44 + (1 - zu) * 60]; p = { ...p, blick: 90, beine: fussstand({ ...stehe }), lehne: 3 * an_, arme: [{ von: {}, nach: { zu: hd, hand: "faust" }, t: an_ }, { von: {}, nach: { zu: haelt, hand: "faust" }, t: an_ }], mund: "klein", brauen: "keine", augen: "punkt", seh: [.4, .5], kopf: { neig: 8 * an_ } };
      const H1 = MENSCH.stelle({ ...p, ding: "@@" }).haende[0], wi = Math.atan2(tip[1] - H1[1], tip[0] - H1[0]) * 180 / Math.PI;
      ding = blatt; vor = ""; if (an_ > .5) ding += `<g transform="translate(${r1(H1[0])} ${r1(H1[1])}) rotate(${r1(wi)})">${eck(-44, -8, 96, 16, WEISS, 4)}${vieleck([[76, 0], [52, -8], [52, 8]], WEISS, 4)}<polygon points="76,0 68,-3 68,3"/>${eck(-56, -8, 12, 16, INK, 0)}</g>`;
    }
    // Der eigene Schlüssel: wird groß und fest, passt und dreht die Schraube in zwei Zügen heraus
    let eigen = "", dreht = 0; const SX = [1183, 624];
    if (f >= GREIF && f < AUF + 26) {
      const u = weich((f - GREIF) / 12), z1 = weich((f - GREIF - 16) / 12), z2 = weich((f - GREIF - 34) / 12); const WA = -14, WB = -40, wi = f < GREIF + 28 ? mische(WA, WB, z1) : f < GREIF + 34 ? mische(WB, WA, weich((f - GREIF - 28) / 6)) : mische(WA, WB, z2);
      dreht = -200 * z1 - 200 * z2; const fort = f >= AUF ? weich((f - AUF) / 12) : 0, k = mische(.36, 1, u), kx = mische(SX[0], cx, u), ky = mische(SX[1], cy, u);
      if (fort <= 0) { eigen = `<g transform="translate(${r1(kx)} ${r1(ky)}) rotate(${r1(wi * u)}) scale(${k.toFixed(3)})">${this.schluessel(`<path d="${this.frage}" fill="none"${st(20)}/>`)}</g>`; const h = u < 1 ? [kx - GR * k * Math.cos(wi * u * Math.PI / 180), ky - GR * k * Math.sin(wi * u * Math.PI / 180)] : am(wi); p = { ...p, blick: 90, beine: fussstand(stehe), arme: [{ von: { von: {}, nach: { zu: h, hand: "faust" }, t: 1 }, nach: { zu: h, hand: "faust" }, t: 1 }, {}], lehne: 12 * (WA - wi) / 32, huefte: [1.5 * (WA - wi) / 32, 3.5 * (WA - wi) / 32], kopf: { neig: 0 }, mund: u < 1 ? "laecheln" : "gepresst", brauen: u < 1 ? "hoch" : "tief", augen: "punkt", seh: [.3, 0] }; if (u < 1) p.arme = [{ von: {}, nach: { zu: h, hand: "faust" }, t: weich((f - GREIF) / 6) }, {}]; }
    }
    const raus = Math.pow(anteil(f, AUF, 16), 1.6), klappe = weg(f, AUF + 12, 18);
    if (f >= AUF) { const st0 = { ...stehe, arme: [{ zu: am(-40), hand: "faust" }, {}], lehne: 12, huefte: [1.5, 3.5], mund: "gepresst" }; p = spielt(f, st0, [[AUF, 14, { arme: HAENGT, lehne: -3, huefte: [0, 0], augen: "gross", brauen: "hoch", mund: "o" }], [AUF + 30, 14, { ...MENSCH.freude(AUF + 44, { blick: 45 }), blick: 45, lehne: 0, augen: "froh", brauen: "keine", mund: "lachen" }]]); if (f >= AUF + 44) p = { ...p, ...MENSCH.freude(f, { blick: 45 }), augen: "froh", mund: "lachen" }; if (f < AUF + 20) { const z = anteil(f, AUF, 16); eigen = `<g transform="translate(${r1(cx + 120 * z)} ${r1(cy + 440 * z * z - 40 * z)}) rotate(${r1(-40 + 46 * z)})">${this.schluessel(`<path d="${this.frage}" fill="none"${st(20)}/>`)}</g>`; } else eigen = `<g transform="translate(${cx + 120} ${cy + 400}) rotate(6)">${this.schluessel(`<path d="${this.frage}" fill="none"${st(20)}/>`)}</g>`; }
    // Platte mit der Schraube; am Ende klappt sie weg und zeigt das Innere
    setze(this.k, klappe <= 0 ? eck(1152, 210, 520, 520, WEISS, 5) + linie("M1182,244h90M1182,266h60M1552,694h90M1582,672h60", 5) : vieleck([[1672, 210], [mische(1152, 1840, klappe), 210 - 56 * Math.sin(klappe * 2.7)], [mische(1152, 1840, klappe), 730 + 56 * Math.sin(klappe * 2.7)], [1672, 730]], WEISS, 5));
    const verdeckt = f >= GREIF + 12 && f < AUF;
    setze(this.s, raus >= 1 || verdeckt ? "" : `<g transform="translate(${r1(cx + 200 * raus)} ${r1(cy + 620 * raus * raus - 160 * raus)}) rotate(${r1(dreht + 200 * raus + (f >= AUF ? 400 : 0))}) scale(1.2)"><circle r="86" fill="${WEISS}"${st(4.2)}/><circle r="70" fill="none"${st(2.5)}/><path d="${this.frage}" fill="none"${st(22)}/></g>`);
    // Kasten mit den drei Schlüsseln und der Schlüssel in der Hand
    const H = MENSCH.stelle({ ...p, ding: "@@" }).haende, inHand = V0.findIndex((a, i) => f >= a + 14 && f < ab[i] + 12);
    // Die Schlüssel stehen gefächert im Kasten, Köpfe oben; was eben herausgehoben wird, steckt noch hinter der Vorderwand
    const hh = trag ? trag.h : H[0], steckt = trag && trag.u < .2;
    const kn = (i, h, a) => `<g transform="translate(${r1(h[0])} ${r1(h[1])}) rotate(${r1(a)}) translate(${GR} 0)">${this.schluessel(this.kopf[i])}</g>`;
    const griffe = [0, 1, 2].filter(i => i !== inHand || steckt).map(i => i === inHand ? kn(i, hh, trag.wt) : kn(i, imKasten(i), WK[i])).join("");
    setze(this.b, griffe + eck(KX - 84, KY, 168, 96, WEISS, 5) + `<rect x="${KX - 84}" y="${KY}" width="168" height="26" fill="url(#p12h-r)"${st(3)}/>` + linie(`M${KX - 102},${KY + 100}H${KX + 102}M${KX - 84},${KY + 104}L${KX - 98},862M${KX + 84},${KY + 104}L${KX + 98},862`, 8, ' stroke-linecap="round"'));
    if (inHand >= 0) {
      const b = ab[inHand]; if (!steckt) ding = kn(inHand, hh, trag ? trag.wt : hammer ? w + 13 * hammer : w);
      if ([t1, t2, t3][inHand] >= [16, 26, 32][inHand] && f < b + 4) v += kreuz(1604, 284, 84, 16);
    }
    if (f >= ab[2] + 24 && f < ZE) v += zeichen("?", X0 + 12, 330, 150);
    setze(this.p, mensch({ ...p, ding: ding + eigen + (f >= GREIF && f < GREIF ? vor : "") }) + vor); setze(this.v, v);
  }
};

/* ---- 109 Gabelung ---------------------------------------------------------------- */
const p12Gabel = {
  n: 250,
  baue(svg) {
    this.s = 3.6;
    svg.innerHTML = blatt0("p12g-r", `<g transform="translate(900 160)">${kasten(0, 0, -12, 11, 8.6, 12, this.s, "url(#p12g-r)", PAPIER, WEISS, 5)}<g class="w"></g><g class="b1"></g><g class="h"></g><g class="b2"></g><g class="g"></g></g>`);
    for (const k of ["w", "b1", "h", "b2", "g"]) this[k] = svg.querySelector("." + k);
  },
  /* Haus mit First längs r; teil: 0 ganz, -1 nur die Hälfte bei kleinem l, 1 nur die bei großem l */
  haus(r, l, a, b, h, teil, stock = 1) {
    const s = this.s, P = (...q) => ipw(...q, s), D = 20, m = l + b / 2, R1 = "url(#p12g-r)", z1 = h * stock;
    const l0 = teil === 1 ? m : l, l1 = teil === -1 ? m : l + b, hoch = q => z1 + D * (1 - Math.abs(q - m) / (b / 2)), ro = r + a;
    let t = "";
    if (teil !== 1) t += vieleck([P(r - 0.12, l - 0.12, z1 - 2), P(ro + 0.12, l - 0.12, z1 - 2), P(ro + 0.12, m, z1 + D), P(r - 0.12, m, z1 + D)], WEISS, 5);
    // Giebel zur rechten Seite
    const g = [P(ro, l1, 0), P(ro, l0, 0), P(ro, l0, hoch(l0))]; if (teil === 0) g.push(P(ro, m, z1 + D)); g.push(P(ro, l1, hoch(l1)));
    t += vieleck(g, WEISS, 5);
    // Wand vorn links, bei der linken Hälfte ist sie der offene Schnitt mit Zimmern
    if (teil === -1) t += vieleck([P(r, m, 0), P(ro, m, 0), P(ro, m, z1 + D), P(r, m, z1 + D)], R1, 5) + linie(`M${P(r, m, z1).map(r1)}L${P(ro, m, z1).map(r1)}M${P(r + a / 2, m, 0).map(r1)}L${P(r + a / 2, m, z1).map(r1)}`, 5);
    else { t += vieleck([P(r, l1, 0), P(ro, l1, 0), P(ro, l1, z1), P(r, l1, z1)], R1, 5); for (let k = 0; k < stock; k++) { const zf = z1 - k * h - 6; t += `<g transform="${aufLinks(r, l1, zf, s)}">${[0.18, 0.6].map(q => `<rect x="${r1(q * a * 24)}" y="0" width="${r1(a * 5.6)}" height="${r1(h * 0.42)}" fill="${PAPIER}"${st(1)}/><path d="M${r1(q * a * 24 + a * 2.8)},0v${r1(h * 0.42)}" fill="none"${st(1)}/>`).join("")}</g>`; } t += vieleck([P(r - 0.12, l + b + 0.12, z1 - 2), P(ro + 0.12, l + b + 0.12, z1 - 2), P(ro + 0.12, m, z1 + D), P(r - 0.12, m, z1 + D)], WEISS, 5) + linie([0.33, 0.66].map(q => `M${P(r - 0.12, mische(m, l + b, q), z1 + D * (1 - q)).map(r1)}L${P(ro + 0.12, mische(m, l + b, q), z1 + D * (1 - q)).map(r1)}`).join(""), 3); }
    // Tür und Fenster auf dem Giebel, geteilt mit dem Haus
    const M = aufRechts(ro, l + b, z1, s), B = b * 24, c = B / 2, id = `p12g-c${teil + 1}${Math.round(b * 10)}`, x0 = teil === -1 ? c : 0, x1 = teil === 1 ? c : B;
    let d = ""; for (let k = 0; k < stock; k++) { const y = 6 + k * h; if (k === stock - 1) d += `<rect x="${c - 5}" y="${z1 - 17}" width="10" height="17" fill="${WEISS}"${st(1)}/>`; else d += `<rect x="${c - 5}" y="${y}" width="10" height="${r1(h * 0.42)}" fill="${PAPIER}"${st(1)}/>`; d += [0.14, 0.7].map(q => `<rect x="${r1(q * B)}" y="${y}" width="${r1(B * 0.17)}" height="${r1(h * 0.42)}" fill="${PAPIER}"${st(1)}/>`).join(""); }
    t += `<clipPath id="${id}"><rect x="${x0}" y="-40" width="${x1 - x0}" height="${z1 + 40}"/></clipPath><g transform="${M}"><g clip-path="url(#${id})">${d}</g></g>`;
    return t;
  },
  zeige(f) {
    const s = this.s, P = (r, l, z = 0) => ipw(r, l, z, s), R1 = "url(#p12g-r)";
    // Der Weg liegt von Anfang an vor dem Haus, gabelt sich mit ihm, und beide Arme laufen bis zum Rand der Platte
    const v = f >= 244 ? 0 : weg(f, 44, 44), L = 4.3, br = 0.75, rg = 3.6, rk = rg + 2.2 * v, re = 11;
    const arme = [mische(L, 6.55, v), mische(L, 2.05, v)].map(a => ecken([[0, L - br], [rg, L - br], [rk, a - br], [re, a - br], [re, a + br], [rk, a + br], [rg, L + br], [0, L + br]].map(q => P(...q))));
    setze(this.w, arme.map(p => `<polygon points="${p}" fill="none"${st(10)}/>`).join("") + arme.map(p => `<polygon points="${p}" fill="${WEISS}"/>`).join(""));
    // Haus fährt den Weg entlang und teilt sich
    const A = 2.0, B = 2.2, h = 20, start = 0.35, hr = mische(start, 1.55, f >= 244 ? 0 : weg(f, 18, 26)), t = f >= 244 ? 0 : weg(f, 46, 44), rr = hr + 4.4 * t, d1 = 2.25 * t;
    const wach = f >= 244 ? 0 : 1, ruck = f >= 40 && f < 48 ? 2.5 * Math.sin(f * 2.2) : 0;
    let b = "", v1 = "", v2 = "";
    if (t <= 0.001) b = `<g transform="translate(${r1(ruck)} 0)">${this.haus(hr, L - B / 2, A, B, h, 0)}</g>` + (f >= 40 && f < 48 ? linie(`M${P(hr + A, L, 34).map(r1)}l-7,14l12,10l-10,14l9,14`, 6) : "");
    else {
      // hinten rechts: bekommt eine flache, breite Ergänzung mit Garten; vorn links: wächst in die Höhe
      const e1 = wach * weg(f, 104, 22), l2 = L - B / 2 - d1, m2 = l2 + B / 2, breit = 1.1 * e1;
      const stock = f < 104 ? 1 : f < 124 ? 1 : f < 142 ? 2 : f < 160 ? 3 : 4, l3 = L - B / 2 + d1, m3 = l3 + B / 2, hops = [124, 142, 160].reduce((q, x) => f >= x && f < x + 8 ? 5 * Math.sin(Math.PI * (f - x) / 8) : q, 0);
      // Hälfte bei kleinem l, danach ihr Anbau davor
      v1 += this.haus(rr, l2, A, B, h, -1);
      if (e1 > 0.03) { v1 += kasten(rr, m2, 0, A, breit, h + 4, s, R1, WEISS, WEISS, 5) + (e1 > 0.9 ? `<g transform="${aufLinks(rr, m2 + breit, h, s)}"><rect x="7" y="0" width="34" height="13" fill="${PAPIER}"${st(1)}/><path d="M18.300,0v13M29.600,0v13" fill="none"${st(1)}/></g>` : ""); }
      const an2 = weg(f, 132, 18); if (an2 > 0.03 && wach) v1 += kasten(rr + A, l2 + 0.25, 0, 1.6 * an2, 1.5, 14, s, R1, WEISS, WEISS, 5) + (an2 > 0.95 ? `<g transform="${aufRechts(rr + A + 1.6, l2 + 1.75, 14, s)}"><rect x="6" y="3" width="24" height="8" fill="${PAPIER}"${st(1)}/></g>` : "");
      // Hälfte bei großem l; im Rücken schließt eine gerade Wand
      const e3 = wach * weg(f, 104, 16);
      if (e3 > 0.03) v2 += kasten(rr, m3 - 0.75 * e3, 0, A, 0.75 * e3, h * stock + 18, s, R1, WEISS, WEISS, 5);
      v2 += `<g transform="translate(0 ${r1(-hops)})">${this.haus(rr, l3, A, B, h, 1, stock)}</g>`;
      if (stock === 4 && wach) { const q = weg(f, 172, 14); v2 += linie(`M${P(rr + 0.5, m3 - 0.4, h * 4 + 18).map(r1)}v${r1(-90 * q)}`, 5) + (q > 0.9 ? `<g transform="translate(${P(rr + 0.5, m3 - 0.4, h * 4 + 18).map(r1).join(" ")})">${vieleck([[0, -90], [56 + 4 * Math.sin(f * 0.2), -78 + 3 * Math.sin(f * 0.2)], [0, -58]], WEISS, 4)}</g>` : ""); }
    }
    // Bäume wachsen neben beiden Armen des Wegs: hinten zuerst, die vorderen über allem
    const baum = (r, l, ab, m) => { const u = wach * weich((f - ab) / 16), [x, y] = P(r, l), q = m * u * (1 + .06 * Math.sin(Math.PI * klemme((f - ab - 12) / 10, 0, 1))); return u < .03 ? "" : `<g transform="translate(${r1(x)} ${r1(y)})">${eck(-7 * q, -44 * q, 14 * q, 46 * q, WEISS, 5)}<path d="${[0, 1, 2, 3, 4, 5, 6].map(i => { const w = i * PI2 / 7 - 1.57 + m, w2 = (i + 1) * PI2 / 7 - 1.57 + m, p = a => [48 * q * Math.cos(a), -88 * q + 50 * q * Math.sin(a)].map(r1).join(","); return (i ? "" : `M${p(w)}`) + `A${r1(27 * q)},${r1(27 * q)} 0 0 1 ${p(w2)}`; }).join("")}Z" fill="${WEISS}"${st(5)}/>${linie(`M${r1(-20 * q)},${r1(-96 * q)}q${r1(3 * q)},${r1(-20 * q)} ${r1(20 * q)},${r1(-22 * q)}M${r1(2 * q)},${r1(-66 * q)}q${r1(16 * q)},${r1(2 * q)} ${r1(22 * q)},${r1(-12 * q)}`, 3, ' stroke-linecap="round"')}</g>`; };
    b += baum(2.2, .9, 140, 1) + baum(3.5, .8, 150, 1.12); setze(this.g, baum(9.6, .55, 160, .95) + baum(2.1, 7.5, 146, 1.1) + baum(3.6, 7.9, 156, .95) + baum(9.9, 4.3, 166, 1.05) + baum(10.3, 7.95, 174, 1));
    setze(this.b1, b); setze(this.h, v1); setze(this.b2, v2);
  }
};

/* ---- 121 Das Rad neu erfinden ------------------------------------------------------ */
const speichen = (R, n, w = 6) => { let d = ""; for (let i = 0; i < n; i++) { const a = PI2 * i / n; d += `M${r1(R * 0.2 * Math.cos(a))},${r1(R * 0.2 * Math.sin(a))}L${r1(R * Math.cos(a))},${r1(R * Math.sin(a))}`; } return linie(d, w); };
const RAEDER = [
  R => `<circle r="${R}" fill="${WEISS}"${st(7)}/><circle r="${r1(R * 0.84)}" fill="${WEISS}"${st(4)}/>${speichen(R * 0.84, 10, 4)}<circle r="${r1(R * 0.14)}" fill="${WEISS}"${st(5)}/>`,
  R => `<circle r="${R}"/><circle r="${r1(R * 0.62)}" fill="${WEISS}"/>${speichen(R * 0.62, 5, 7)}<circle r="${r1(R * 0.18)}" fill="${WEISS}"${st(5)}/>`,
  R => `<circle r="${R}" fill="${WEISS}"${st(7)}/><path d="M${r1(-R * 0.45)},${r1(-R * 0.89)}V${r1(R * 0.89)}M${r1(R * 0.45)},${r1(-R * 0.89)}V${r1(R * 0.89)}M0,${-R}V${R}" fill="none"${st(5)}/><rect x="${r1(-R * 0.72)}" y="${r1(-R * 0.16)}" width="${r1(R * 1.44)}" height="${r1(R * 0.32)}" fill="${WEISS}"${st(5)}/><circle r="${r1(R * 0.1)}"/>`
];
const p12Rad = {
  n: 260,
  baue(svg) {
    svg.innerHTML = blatt0("p12r-r", `${NATUR.platte(-60, 1980, 330, { tiefe: 40, dicke: 12 })}<g class="h"></g>${NATUR.platte(40, 1880, 880, { tiefe: 100, dicke: 20 })}<g class="s"></g><g class="q"></g><g class="p"></g><g class="t"></g><g class="v"></g>`);
    for (const k of "hsqtpv") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    // Hinten rollen ununterbrochen runde Räder vorbei (sechs je Schleife, von rechts nach links)
    let h = "";
    for (let i = 0; i < 6; i++) { const R = [92, 66, 80, 104, 58, 86][i], weit = 2400, x = 2160 - (((f / 130 + i / 6) % 1) * weit), n = Math.max(Math.round(weit / (PI2 * R)), 1); h += `<g transform="translate(${r1(x)} ${336 - R}) rotate(${r1(-360 * n * (((f / 130 + i / 6) % 1)))})">${RAEDER[i % 3](R)}</g>`; }
    setze(this.h, h);
    // Das eckige Rad: Kante 270, kippt zweimal über die Ecke
    const K = 270, X0 = 1130, Y = 884, kipp1 = (ab) => { const t = anteil(f, ab, 20); return t < 0.6 ? 45 * Math.pow(t / 0.6, 0.7) : 45 + 45 * Math.pow((t - 0.6) / 0.4, 2); };
    const auf = f < 52 ? 0 : 1, k1 = kipp1(132), k2 = kipp1(170), stufe = k2 > 0 ? 1 : 0, w = stufe ? k2 : k1, ex = X0 + K / 2 + stufe * K;
    const sockel = eck(X0 - 190, 0, 0, 0, WEISS, 0);
    const rad = `<g transform="translate(${ex} ${Y}) rotate(${r1(w)}) translate(${-K / 2} ${-K / 2}) rotate(${stufe * 90})">${eck(-K / 2, -K / 2, K, K, WEISS, 6)}${eck(-K / 2 + 26, -K / 2 + 26, K - 52, K - 52, WEISS, 5)}${linie(`M0,${-K / 2 + 26}V${K / 2 - 26}M${-K / 2 + 26},0H${K / 2 - 26}M${-K / 2 + 26},${-K / 2 + 26}L${K / 2 - 26},${K / 2 - 26}M${K / 2 - 26},${-K / 2 + 26}L${-K / 2 + 26},${K / 2 - 26}`, 5)}${eck(-30, -30, 60, 60, WEISS, 5)}<rect x="-9" y="-9" width="18" height="18"/></g>`;
    setze(this.q, sockel + rad);
    // Tuch: liegt über dem Rad und wird nach links gezogen
    const z = weg(f, 40, 20), fort = f >= 62, m = "steht45>zieht45";
    const ob = [[-190, 0], [-150, -K - 6], [-130, -K - 22], [130, -K - 22], [150, -K - 6], [190, 0], [140, -14], [90, 0], [40, -14], [-10, 0], [-60, -14], [-120, 0]].map(([x, y]) => [X0 + x, Y + y]);
    // Danach hängt es in der Faust und fällt neben ihr zu einem Haufen zusammen
    const hing = [[-62, 122], [-44, 48], [-14, -10], [14, -10], [44, 50], [66, 116], [46, 146], [26, 126], [4, 154], [-16, 130], [-36, 148], [-52, 130]].map(([x, y]) => [846 + x, 704 + y]);
    const liegt = [[520, 886], [544, 864], [566, 846], [622, 858], [662, 834], [716, 856], [752, 846], [780, 886], [720, 888], [660, 886], [600, 888], [560, 886]], wurf = anteil(f, 60, 14);
    const p0 = ob.map(([x, y], i) => { const v = klemme(z * 1.7 - 0.7 * (x - X0 + 190) / 380, 0, 1), h = mische(x, hing[i][0], v), q = mische(y, hing[i][1], v) - 60 * Math.sin(Math.PI * v); return [mische(h, liegt[i][0], weich(wurf)), mische(q, liegt[i][1], wurf * wurf) - 60 * Math.sin(Math.PI * wurf)]; });
    const t = vieleck(p0, "url(#p12r-r)", 5) + (z < 0.05 ? linie(`M${X0 - 60},${Y - K}L${X0 - 84},${Y - 40}M${X0 + 40},${Y - K + 10}L${X0 + 56},${Y - 40}M${X0 + 110},${Y - K + 20}L${X0 + 130},${Y - 50}`, 3.5) : fort && wurf < 0.6 ? "" : wurf >= 1 ? linie("M572,868l36,10M672,856l32,16", 3.5) : "");
    setze(this.t, t);
    // Strahlen, solange die Person stolz ist
    const st1 = bahn(f, 0, [56, 12, 1], [116, 8, 0]); let q = "";
    if (st1 > 0.03) for (let i = 0; i < 11; i++) { const a = Math.PI * (1.3 + 0.66 * i / 10) + 0.04 * Math.sin(f * 0.1), r2 = 236 + (i % 2 ? 70 : 110) * st1; q += `M${r1(X0 + 222 * Math.cos(a))},${r1(Y - 135 + 222 * Math.sin(a))}L${r1(X0 + r2 * Math.cos(a))},${r1(Y - 135 + r2 * Math.sin(a))}`; }
    let v = linie(q, 6);
    for (const ab of [152, 190]) if (f >= ab && f < ab + 9) { const x = X0 + K / 2 + (ab > 160 ? 2 : 1) * K; v += linie(`M${x + 20},860l40,-22M${x + 26},876h52M${x - K - 24},860l-34,-22`, 6); }
    setze(this.v, v);
    // Person: zieht das Tuch ab, ist stolz, schiebt mit beiden Händen und dem ganzen Körper, sieht sich um, zuckt mit den Schultern
    const G = 4.2, FY = 872, X1 = 838, RX = X0 - K / 2, zuck = [{ winkel: [26, 92], hand: "offen" }, { winkel: [26, 92], hand: "offen" }];
    const li = x => ({ zu: [x, FY - 52 * G], hand: "offen" }), re = x => ({ zu: [x, FY - 44 * G], hand: "offen" });
    let p = spielt(f, { x: X1, y: FY, g: G, blick: 45, saat: 3, arme: [{}, { zu: [X1 + 27 * G, FY - 50 * G], hand: "faust", lage: "vorn" }], mund: "laecheln" }, [[34, 8, { lehne: 6, seh: [.5, 0] }], [42, 16, { lehne: -6, arme: [{}, { zu: [X1 - 2 * G, FY - 40 * G], hand: "faust", lage: "vorn" }], mund: "lachen" }], [66, 14, { lehne: 0, blick: 20, arme: [{ winkel: [44, 96], hand: "faust" }, { winkel: [44, 96], hand: "faust" }], augen: "froh", mund: "lachen", kopf: { neig: -4 } }], [112, 12, { blick: 90, arme: HAENGT, augen: "punkt", kopf: { neig: 0 }, mund: "laecheln" }]]);
    if (f >= 124) {
      const roll = K / 2, st1 = weg(f, 132, 20), weit = (k1 > 0 ? K * anteil(f, 132, 20) : 0) + (k2 > 0 ? K * anteil(f, 170, 20) : 0), kante = RX + weit, x = kante - 40 * G + 4 * G * 0;
      const g1 = MENSCH.gang(f, { von: X1, bis: X1 + 72, y: FY, g: G, ab: 124, takt: 6, schritt: 14 }), g2 = MENSCH.gang(f, { von: X1 + 72, bis: X1 + 72 + K, y: FY, g: G, ab: 138, takt: 6, schritt: 22 }), g3 = MENSCH.gang(f, { von: X1 + 72 + K, bis: X1 + 72 + 2 * K, y: FY, g: G, ab: 176, takt: 6, schritt: 22 });
      const gg = f < 138 ? g1 : f < 176 ? g2 : g3, druck = spanne(f, 126, 8, 150, 6) + spanne(f, 164, 8, 188, 6), kx = Math.min(gg.x + 27 * G, f < 132 ? RX : 9999), be = { ...gg, g: G, saat: 3, lehne: 12 * druck, kopf: { neig: 4 * druck }, arme: [{ von: gg.arme[0], nach: li(Math.max(kx, gg.x + 22 * G)), t: klemme(druck, 0, 1) }, { von: gg.arme[1], nach: re(Math.max(kx, gg.x + 22 * G)), t: klemme(druck, 0, 1) }], augen: druck > .4 ? "kneifen" : "punkt", mund: druck > .4 ? "gepresst" : "gerade" };
      p = f < 204 ? be : spielt(f, { x: X1 + 72 + 2 * K, y: FY, g: G, blick: 90, saat: 3 }, [[204, 14, { blick: 330, augen: "gross", brauen: "hoch", mund: "o", seh: [-.4, -.9], kopf: { neig: -8 } }], [232, 14, { blick: 360, arme: zuck, augen: "punkt", brauen: "sorge", mund: "schief", seh: [0, 0], kopf: { neig: 6 } }]]);
    }
    setze(this.p, mensch(p));
  }
};

/* ---- 138 Toaster im Wartezimmer ------------------------------------------------------ */
const p12Toaster = {
  n: 330,
  baue(svg) {
    const s = this.s = 4.3, R1 = "url(#p12w-r)", P = (r, l, z = 0) => ipw(r, l, z, s), A = this.A = 5.6, B = this.B = 4.7, h = 88, T0 = 3.35, T1 = 4.75, th = 82;
    const [dx, dy] = P(T0, 0), tuer = [P(T0, 0), P(T1, 0), P(T1, 0, th), P(T0, 0, th)];
    // Wer durch die Tür kommt, ist hinter der Wand verborgen, bis er im Raum steht
    svg.innerHTML = blatt0("p12w-r", `<g transform="translate(900 420)"><g class="w"></g><g class="d"></g><clipPath id="p12w-t"><polygon points="${ecken([P(T0, 0), P(T0, 0, th), P(T1, 0, th), P(T1, 0), P(T1, 3), P(T0 - 3, 3), P(T0 - 3, 0)])}"/></clipPath><g clip-path="url(#p12w-t)"><g class="q"></g></g><g class="a"></g><g class="o"></g><g class="t"></g><g class="x"></g><g class="p"></g></g>`);
    for (const k of "wdqaotpx") this[k] = svg.querySelector("." + k);
    const fuge = [1, 2, 3, 4, 5].map(r => `M${P(r, 0).map(r1)}L${P(r, B).map(r1)}`).join("") + [1, 2, 3, 4].map(l => `M${P(0, l).map(r1)}L${P(A, l).map(r1)}`).join("");
    this.w.innerHTML = vieleck([P(0, 0), P(0, B), P(A, B), P(A, 0)], PAPIER, 5) + linie(fuge, 1.5) + vieleck([P(0, B), P(A, B), P(A, B, -7), P(0, B, -7)], R1, 5) + vieleck([P(A, B), P(A, 0), P(A, 0, -7), P(A, B, -7)], WEISS, 5) + vieleck([P(0, 0), P(0, B), P(0, B, h), P(0, 0, h)], WEISS, 5) + vieleck([P(0, 0), P(A, 0), P(A, 0, h), P(0, 0, h)], WEISS, 5) +
      // Sockelleisten, Aushang mit Schraubenschlüssel, Fenster mit Baum
      linie(`M${P(0, 0, 5).map(r1)}L${P(0, B, 5).map(r1)}M${P(0, 0, 5).map(r1)}L${P(T0 - .12, 0, 5).map(r1)}M${P(T1 + .12, 0, 5).map(r1)}L${P(A, 0, 5).map(r1)}`, 3) +
      `<g transform="${aufRechts(0, 4.45, 76, s)}"><rect width="21" height="27" fill="${WEISS}"${st(1.1)}/>${linie("M4,20h13M4,23.500h9", .9)}<path d="M8,15.500l5,-5M12,9.500a3,3 0 1 0 3.500,3" fill="none"${st(1.7)}/></g>` +
      `<g transform="${aufLinks(.7, 0, 72, s)}"><rect width="42" height="34" fill="${PAPIER}"${st(1.1)}/><path d="M12,34v-8M12,26a7,7 0 1 1 .1,0" fill="${WEISS}"${st(.9)}/><path d="M21,0v34M0,17h42" fill="none"${st(.9)}/><rect x="-2" y="34" width="46" height="3" fill="${WEISS}"${st(1.1)}/></g>` +
      vieleck(tuer, INK, 5);
    this.w.innerHTML += `<g transform="${aufLinks(T0, 0, th, s)}"><rect x="-3" y="-3" width="${r1((T1 - T0) * 24 + 6)}" height="3" fill="${WEISS}"${st(1.1)}/></g>`;
    this.stuhl = l => `<g transform="translate(${P(0.25, l).map(r1).join(" ")})">${kraeftig(TEIL("p12-stuhl", "p12w-r", 1))}</g>`;
    this.tuerblatt = u => { const w = u * 2.25, a = T0 + (T1 - T0) * Math.cos(w), b = (T1 - T0) * Math.sin(w), q = (t, z) => P(T0 + (a - T0) * t, b * t, z), knauf = q(.86, 36); return vieleck([q(0, 0), q(1, 0), q(1, th), q(0, th)], WEISS, 5) + vieleck([q(.16, 44), q(.84, 44), q(.84, 68), q(.16, 68)], PAPIER, 3.5) + `<circle cx="${r1(knauf[0])}" cy="${r1(knauf[1])}" r="6.500" fill="${WEISS}"${st(4)}/>`; };
    // Tisch mit Zeitschriften vorn, Topfpflanze in der Ecke
    this.tisch = (() => { const bein = (r, l) => { const [x, y] = P(r, l); return eck(x - 5, y - 60, 10, 60, WEISS, 4); }; return bein(2.05, 3.05) + bein(2.05, 4.15) + bein(3.05, 4.15) + bein(3.15, 3.05) + kasten(1.95, 2.95, 13, 1.3, 1.3, 3, s, R1, WEISS, WEISS, 5) + `<g transform="${aufOben(2.2, 3.15, 16, s)}"><rect width="13" height="17" fill="${WEISS}"${st(1)}/><path d="M3,4h7M3,8h7M3,11h4" fill="none"${st(.8)}/><rect x="9" y="6" width="13" height="17" transform="rotate(-18 15 14)" fill="${WEISS}"${st(1)}/></g>`; })();
  },
  zeige(f) {
    const s = this.s, P = (r, l, z = 0) => ipw(r, l, z, s), R1 = "url(#p12w-r)", RUF = 112, dran = f >= RUF;
    // Anzeige über den Stühlen: Die dritte Nummer ist die des Toasters und wird grün
    const nr = f < 40 ? 0 : dran ? 2 : 1, blink = dran && f < RUF + 24 && (f - RUF) % 12 >= 8;
    setze(this.a, `<g transform="${aufRechts(0, 3.05, 82, s)}"><rect width="33" height="20" fill="${dran && !blink ? GRUEN : WEISS}"${st(1.2)}/>${linie(["M8,5.500h5v4.500h-5v4.500h5M20,5.500v9", "M8,5.500h5v4.500h-5v4.500h5M18,5.500h5v4.500h-5v4.500h5", "M8,5.500h5v4.500h-5v4.500h5M18,5.500h5v9h-5M18,10h5"][nr], 1.8)}</g>` + this.stuhl(.3) + this.stuhl(1.75));
    // Tür: Licht im Flur, das Blatt schwingt nach innen auf und wieder zu
    const auf = weich((f - 124) / 14); setze(this.d, ""); 
    // Wartende: eine Lampe mit Verband und ein Radio mit Pflaster; sie atmen, sehen zur Anzeige und dem Toaster nach
    const lid = q => [22, 78, 130, 196, 262].some(z => f >= z + q && f < z + q + 4) ? 1 : 0, bl = f < RUF ? [0, .4] : f < 150 ? [0, -.6] : [.7, .1], at = 1.4 * Math.sin(f / 13), nick = 2 * Math.sin(f / 21);
    const lampe = `<g transform="translate(${P(.72, .78, 17).map(r1).join(" ")}) rotate(${r1(nick)})">${eck(-6, -78, 12, 78, WEISS, 5)}${vieleck([[-30, 2], [0, 17], [30, 2], [0, -13]], WEISS, 5)}${vieleck([[-30, -146], [30, -146], [52, -76], [-52, -76]], WEISS, 5)}${eck(-10, -56, 20, 26, WEISS, 4)}${linie("M-10,-46l20,-7M-10,-36l20,-7", 3)}<g transform="translate(0 -116)">${miene(34, { seh: bl, lid: lid(9), brau: -.8, mund: f < 230 ? "runter" : "froh", s: 4 })}</g></g>`;
    const radio = `<g transform="translate(0 ${r1(at)})">${kasten(.35, 3.3, 17, .55, 1.15, 23, s, R1, WEISS, WEISS, 5)}<g transform="${aufRechts(.9, 4.45, 40, s)}"><g transform="translate(13 8)">${miene(10, { seh: bl, lid: lid(30), brau: -.8, mund: f < 230 ? "gerade" : "froh", s: 1.2 })}</g><rect x="17" y="-1" width="10" height="4.500" transform="rotate(32 22 1)" fill="${WEISS}"${st(.9)}/></g>${linie(`M${P(.5, 3.5, 40).map(r1)}l22,-76`, 5)}<circle cx="${r1(P(.5, 3.5, 40)[0] + 22)}" cy="${r1(P(.5, 3.5, 40)[1] - 76)}" r="6" fill="${WEISS}"${st(4)}/></g>`;
    setze(this.o, lampe); setze(this.x, this.stuhl(3.2) + radio);
    // Der Toaster: seufzt, wird aufgerufen, rutscht vom Stuhl, geht zur Tür und nimmt die Hand
    const seufz = Math.sin(Math.PI * anteil(f, 14, 32)) + Math.sin(Math.PI * anteil(f, 62, 34)), froh = f >= RUF + 8, RUT = 150, R0 = .56, L0 = 1.79, BR = .7, TI = .96, HO = 25, S0 = 17, LG = 17, u = klemme((f - RUT) / 16, 0, 1), GE = RUT + 20;
    const w = MENSCH.gang(f, { von: P(1.55, L0 + TI / 2), bis: P(2.75, 1.75), ab: GE, g: 3.1, takt: 8, schritt: 21, blick: 60 }), weg_ = klemme(w.unterwegs || f < GE ? Math.hypot(w.x - P(1.55, L0 + TI / 2)[0], w.y - P(1.55, L0 + TI / 2)[1]) / Math.hypot(P(2.75, 1.75)[0] - P(1.55, L0 + TI / 2)[0], P(2.75, 1.75)[1] - P(1.55, L0 + TI / 2)[1]) : 1, 0, 1);
    const mr = mische(mische(R0 + BR / 2, 1.55, weich(u)), 2.75, f < GE ? 0 : weg_), ml = mische(L0 + TI / 2, 1.75, f < GE ? 0 : weg_), hop = f >= GE && w.unterwegs ? (w.huefte?.[1] || 0) * 3 : 0, z0 = mische(S0, LG, weich(u)) + 10 * Math.sin(Math.PI * u) - (f >= RUT + 14 && f < RUT + 26 ? 3.5 * Math.sin(Math.PI * (f - RUT - 14) / 12) : 0), rr = mr - BR / 2, ll = ml - TI / 2, atm = 1.6 * seufz;
    const da = f >= GE + w.dauer, FROH = 262, tz = f - FROH, toast = tz >= 0 && tz < 40 ? 5 + 21 * Math.abs(Math.sin(Math.PI * tz / 20)) * (1 - tz / 50) : froh ? 5 + (f < RUF + 26 ? 17 * Math.sin(Math.PI * anteil(f, RUF + 8, 18)) : 0) : 2 + 5 * seufz;
    // Beine: Hüften an der Vorderkante unten, Füße baumeln, stehen oder gehen
    const wi = r1(da ? 1.5 * Math.sin(f / 7) : 0), H = q => { const p = P(rr + BR * .92, ll + TI * q, z0 + 1); return [p[0], p[1] + hop]; }, bod = q => P(mr + .12, ll + TI * q);
    const fuss = (q, i) => { if (u <= 0) { const p = H(q); return { fuss: [p[0] + 7 + 6 * Math.sin(f * .09 + i * 1.7), p[1] + 62], winkel: 0 }; } if (f < GE || da) { const p = H(q), b = bod(q), v = weich(u * 1.2); return { fuss: [mische(p[0] + 7, b[0], v), mische(p[1] + 62, b[1], v)], winkel: 18 * Math.sin(Math.PI * u) }; } const o = [w.beine[i].fuss[0] - w.x, w.beine[i].fuss[1] - w.y], b = bod(.5); const c = [w.x + P(.12, 0)[0], w.y + P(.12, 0)[1]], sp = [(i ? 1 : -1) * -.25 * TI]; const se = P(0, sp[0]); return { fuss: [c[0] + o[0] * .9 + se[0] * .9, c[1] + o[1] + se[1] * .9], winkel: w.beine[i].winkel }; };
    const F1 = fuss(.75, 0), F2 = fuss(.25, 1), b1 = wesenbein(H(.75), F1.fuss, { dir: 1, winkel: F1.winkel, l: 36, w: 24 }), b2 = wesenbein(H(.25), F2.fuss, { dir: 1, winkel: F2.winkel, l: 36, w: 24 });
    // Arme: der eine an der linken Seite, der andere hinter der rechten Kante
    const Sa = P(rr + BR * .55, ll + TI, z0 + HO * .52), Sb = P(rr + BR * .7, ll, z0 + HO * .52), HD = P(3.18, 1.32, 40), nimmt = weich((f - GE - w.dauer - 2) / 14), schw = f >= GE && w.unterwegs ? 16 * Math.sin(Math.PI * (f - GE) / 8) : 0, wink = froh && f < RUT + 4 ? spanne(f, RUF + 10, 9, RUT - 6, 8) : 0;
    const Ta = lerp2(lerp2([Sa[0] - 22 + schw * .6, Sa[1] + 50 - 4 * seufz], [Sa[0] - 44 + 12 * Math.sin(f * .45), Sa[1] - 62], wink), [Sa[0] - 40, Sa[1] - 50 + 6 * Math.sin(f * .3)], tz > 0 ? weich(tz / 10) : 0), Tb = lerp2([Sb[0] + 26 - schw * .6, Sb[1] + 46 - 4 * seufz], [HD[0], HD[1] + hand_(f)], nimmt);
    function hand_(f) { return f > FROH - 26 && f < FROH + 6 ? 9 * Math.sin((f - FROH + 26) * .55) : 0; }
    const arm_ = (S, T, q, hand) => wesenarm(S, T, { seite: q, l: 36, w: 21, hand });
    let t = "", sch = (q, h) => { const o = P(rr + q, ll + TI - .2, z0 + HO + h), un = P(rr + q, ll + TI - .2, z0 + HO - 1), o2 = P(rr + q, ll + .2, z0 + HO + h), u2 = P(rr + q, ll + .2, z0 + HO - 1), k = 6; return h > 1.2 ? `<path d="M${un.map(r1)}L${r1(o[0])},${r1(o[1] + k)}Q${r1(o[0])},${r1(o[1])} ${r1(o[0] + 7)},${r1(o[1] - 3.5)}L${r1(o2[0] - 7)},${r1(o2[1] + 3.5)}Q${r1(o2[0])},${r1(o2[1])} ${r1(o2[0])},${r1(o2[1] + k)}L${u2.map(r1)}Z" fill="${WEISS}"${st(4)}/>` : ""; };
    // Kabel: hängt herunter, solange er traurig ist, und wedelt danach
    const k0 = P(rr, ll + TI * .75, z0 + 6), wed = froh ? 10 * Math.sin(f * .5) : 0, hg = froh ? weich((f - RUF - 8) / 10) : 0, kx = mische(-40, -66, hg), ky = mische(46, -34, hg) + wed;
    t += arm_(Sb, Tb, 1, nimmt > .5 ? "faust" : "locker") + `<path d="M${r1(k0[0])},${r1(k0[1])}q${r1(-34)},${r1(mische(24, 30, hg))} ${r1(kx)},${r1(ky)}" fill="none"${st(5)}/><g transform="translate(${r1(k0[0] + kx)} ${r1(k0[1] + ky)}) rotate(${r1(mische(-84, 40, hg))})">${eck(-20, -10, 22, 20, WEISS, 4)}${linie("M-20,-5h-11M-20,5h-11", 4)}</g>`;
    if (u > 0) t += b2 + b1;
    t += `<g transform="translate(0 ${r1(hop)})">` + kasten(rr, ll, z0, BR, TI, HO - atm, s, R1, WEISS, WEISS, 5);
    for (const q of [.24, .54]) t += linie(`M${P(rr + q, ll + TI - .16, z0 + HO - atm).map(r1)}L${P(rr + q, ll + .16, z0 + HO - atm).map(r1)}`, 7) + sch(q, toast - atm);
    t += `<g transform="${aufRechts(rr + BR, ll + TI, z0 + HO - atm, s)}"><g transform="translate(11 ${r1(9.5 + .6 * seufz)})">${miene(12, froh ? { seh: f < 150 ? [0, -.6] : [.6, -.3], lid: lid(0), mund: "lachen", augen: tz > 0 ? "froh" : "punkt", s: 1.25 } : { seh: [f < 48 ? -.4 : .3, .8], lid: seufz > .5 ? 1 : lid(0), brau: -1, mund: seufz > .5 ? "o" : "runter", s: 1.25 })}</g>${eck(23, 6 + (toast > 9 ? 0 : 5), 3, 4.5, WEISS, 1)}</g></g>` + (u > 0 ? "" : b2 + b1) + arm_(Sa, Ta, -1, wink > .5 || tz > 0 ? "offen" : "locker");
    if (!froh && seufz > .35) { const p = P(rr + BR, ll, z0 + 20); t += linie(`M${r1(p[0] + 16)},${r1(p[1] - 6)}q18,-14 34,-3t30,-8`, 4, ' stroke-linecap="round"'); }
    if (f >= RUF && f < RUF + 14) t += funken(...P(0, 2.35, 74), 96, 130, .56, .94, 5, 5);
    // Die Person aus der Werkstatt: öffnet die Tür, tritt ein, winkt, reicht die Hand
    const G = 3.15, z1 = P(3.95, -.25), z2 = P(3.68, .85), rein = MENSCH.gang(f, { von: z1, bis: z2, ab: 136, g: G, takt: 9, schritt: 24, blick: 300 }), M0 = { x: z2[0], y: z2[1], g: G, blick: 300, saat: 2, seh: [-.2, .1] };
    let p = f < 136 + rein.dauer ? { ...rein, g: G } : spielt(f, M0, [[172, 12, { arme: [{ winkel: [128, 30], hand: "offen" }, {}], mund: "lachen" }], [206, 14, { arme: HAENGT, mund: "laecheln", seh: [-.3, .5] }], [222, 14, { arme: [{}, { zu: [HD[0] + 4, HD[1] - 4], hand: "offen" }], lehne: 10, kopf: { neig: 6 } }], [FROH + 12, 14, { lehne: 3, augen: "froh", mund: "lachen", kopf: { neig: 0 } }]]);
    if (f >= 182 && f < 206) p.arme = [{ winkel: [128 + 16 * Math.sin((f - 182) * .52), 30], hand: "offen" }, p.arme[1]];
    if (f >= 236) p.arme = [p.arme[0], { zu: [HD[0] + 4, HD[1] - 4 + hand_(f)], hand: "offen" }];
    const bild = f >= 126 ? mensch(p) : "", innen = f < 136 + rein.dauer * .28;
    // hinter der Wand, solange sie über die Schwelle geht; das offene Türblatt steht links von ihr
    setze(this.q, innen ? bild : "");
    const blatt = this.tuerblatt(auf);
    setze(this.t, blatt + (nimmt > 0 ? (innen ? "" : bild) + t : t + (innen ? "" : bild))); setze(this.p, this.tisch); zeig(this.p, true);
  }
};

Object.assign(EFFEKTE, { p12Suppe, p12Turm, p12Haende, p12Zerlegt, p12Schraube, p12Gabel, p12Rad, p12Toaster });
/* Ruhige Strecken laufen doppelt so schnell; Bildnummern oben im Code gelten vor dem Straffen */
EFFEKTE.p12Schraube = gestrafft(EFFEKTE.p12Schraube, [[106, 123], [259, 282]]);
}
