/* ============================================================================
   Paket 14: Hackathons, Plattformen, Web. Zwölf Entwürfe, Prototyp, nicht Teil des CI.
============================================================================ */
"use strict";
{
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.p14 !== svg) { g.p14 = svg; g.innerHTML = svg; } }
const SCHRITT = 40.73 * 1.44;                                   // Weg eines Doppelschritts im Profil, mal Maß
const gang = (weit, z) => (((weit / (SCHRITT * z)) % 1 + 1) % 1) * 12;
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const rechteck = (x, y, b, h, fill = WEISS, w = 6, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 6, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const formular = (x, y, g, mitHaken) => `<g transform="translate(${x} ${y}) scale(${g})">${rechteck(-30, -40, 60, 80, WEISS, 5)}${strich("M-18,-22H18M-18,-6H18", 5)}${mitHaken ? rechteck(-16, 6, 24, 24, GRUEN, 4) + haken(-4, 18, 18, 4) : strich("M-18,10H6", 5)}</g>`;
/* Weg durch Wegpunkte [Bild, Dauer, x, y, Sprunghöhe] auf der Hauskurve */
function lauf(p, f) {
  let [, , x, y] = p[0], bewegt = 0;
  for (const [ab, n, zx, zy, h = 0] of p.slice(1)) {
    if (f < ab) break;
    const u = h ? anteil(f, ab, n) : weg(f, ab, n), t = anteil(f, ab, n);
    x = mische(x, zx, u); y = mische(y, zy, u) - 4 * h * t * (1 - t); bewegt = t < 1 ? 1 : 0;
  }
  return [x, y, bewegt];
}

/* Gesicht eines Dings: g ist der Abstand der Augen. Blick bx, by von -1 bis 1, zu 0 bis 1, brau von -1 (Sorge) bis 1 (streng) */
function gesicht(x, y, g, { bx = 0, by = 0, zu = 0, brau = null, mund = "froh", w = 0 } = {}) {
  const X = x + bx * g * 0.22, Y = y + by * g * 0.18, ry = Math.max(0.17 * g * (1 - zu), 1.5), b = w || Math.max(g * 0.085, 4);
  let s = [-1, 1].map(q => zu > 0.85 ? strich(`M${r1(X + q * g / 2 - g * 0.13)},${r1(Y)}h${r1(g * 0.26)}`, b) : `<ellipse cx="${r1(X + q * g / 2)}" cy="${r1(Y)}" rx="${r1(g * 0.12)}" ry="${r1(ry)}"/>`).join("");
  if (brau !== null) s += [-1, 1].map(q => strich(`M${r1(X + q * g * 0.72)},${r1(Y - g * (0.36 + 0.1 * brau))}L${r1(X + q * g * 0.3)},${r1(Y - g * (0.36 - 0.1 * brau))}`, b)).join("");
  const mx = x + bx * g * 0.3, my = Y + g * 0.46, m = (d, f = "none") => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${r1(b)}" stroke-linejoin="round"/>`, P = (a, c) => `${r1(mx + a * g)},${r1(my + c * g)}`;
  return s + ({ froh: () => m(`M${P(-.26, -.04)}Q${P(0, .24)} ${P(.26, -.04)}`), traurig: () => m(`M${P(-.24, .1)}Q${P(0, -.16)} ${P(.24, .1)}`), gerade: () => m(`M${P(-.18, .02)}H${r1(mx + .18 * g)}`),
    lachen: () => m(`M${P(-.28, -.06)}H${r1(mx + .28 * g)}Q${P(.22, .3)} ${P(0, .3)}Q${P(-.22, .3)} ${P(-.28, -.06)}Z`, WEISS), o: () => `<ellipse cx="${r1(mx)}" cy="${r1(my + .04 * g)}" rx="${r1(.1 * g)}" ry="${r1(.14 * g)}"/>`,
    welle: () => m(`M${P(-.26, .04)}q${r1(.065 * g)},${r1(-.12 * g)} ${r1(.13 * g)},0t${r1(.13 * g)},0t${r1(.13 * g)},0t${r1(.13 * g)},0`) })[mund]();
}
/* Ebene, die nach rechts vorn zeigt: Ursprung oben links bei (r, l, z), Einheit wie z */
const ebene = (r, l, z, s) => { const [x, y] = ipw(r, l, z, s); return `matrix(${(0.894 * s).toFixed(3)} ${(-0.447 * s).toFixed(3)} 0 ${s} ${r1(x)} ${r1(y)})`; };
const frei = svg => svg.querySelectorAll("g[clip-path$='-frei)']").forEach(g => g.removeAttribute("clip-path"));
/* Strahlen um eine Stelle, von w0 bis w1 (rad) */
const strahlen = (x, y, r0, r2, zahl, w0 = 0, w1 = PI2, w = 8) => strich([...Array(zahl)].map((_, i) => { const a = w0 + (w1 - w0) * i / (Math.abs(w1 - w0 - PI2) < 1e-6 ? zahl : zahl - 1); return `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + r2 * Math.cos(a))},${r1(y + r2 * Math.sin(a))}`; }).join(""), w);
/* Maus-, Browser- und Seitenrahmen */
const fenster = (x, y, b, h, k = 56) => `<rect x="${r1(x + 14)}" y="${r1(y + 14)}" width="${r1(b)}" height="${r1(h)}"/>${rechteck(x, y, b, h, WEISS, 7)}${strich(`M${r1(x)},${r1(y + k)}h${r1(b)}M${r1(x + 22)},${r1(y + k * 0.36)}h${r1(b - k - 44)}M${r1(x + 22)},${r1(y + k * 0.64)}h${r1(b - k - 44)}`, 5)}${rechteck(x + b - k * 0.8, y + k * 0.2, k * 0.6, k * 0.6, WEISS, 5)}${kreuz(x + b - k * 0.5, y + k * 0.5, k * 0.3, 5)}`;
const feder = (f, ab, n = 14, h = 1) => f < ab ? 0 : h * Math.exp(-(f - ab) / (n / 2.5)) * Math.sin((f - ab) * PI2 / n * 1.6);

/* Der Prototyp der Entwürfe 83 und 84: Kasten mit Schirm, teile = wie viele der sechs Stücke schon stehen */
function prototyp(R, L, Z, g, s, raster, teile, hub, schirm, inhalt) {
  const k = (r, l, z, a, b, h, i) => i < teile ? kasten(R + r * g, L + l * g, Z + z * g + (i === teile - 1 ? hub : 0), a * g, b * g, h * g, s, raster, WEISS, WEISS, 5) : "";
  let o = k(0, 0, 0, 1.25, 1.35, 5, 0) + k(0.2, 0.12, 5, 0.85, 1.1, 30, 1) + k(0.35, 0.35, 35, 0.5, 0.55, 8, 2);
  if (teile > 3) { const h = teile === 4 ? hub : 0, a = ipw(R + .6 * g, L + .62 * g, Z + 43 * g + h, s), b = ipw(R + .6 * g, L + .62 * g, Z + 60 * g + h, s); o += strich(`M${ecken([a])}L${ecken([b])}`, 7) + `<circle cx="${r1(b[0])}" cy="${r1(b[1])}" r="${r1(3 * g * s)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; }
  if (teile > 4) o += `<g transform="${ebene(R + 1.05 * g, L + 1.22 * g, Z + 35 * g + (teile === 5 ? hub : 0), s)}"><rect x="${3.2 * g}" y="${3.5 * g}" width="${23 * g}" height="${19 * g}" fill="${schirm}" stroke="${INK}" stroke-width="1.5"/><path d="M${3.4 * g},${26.5 * g}h${9 * g}M${20 * g},${26.5 * g}h${6 * g}" stroke="${INK}" stroke-width="1.6"/>${inhalt ? `<g transform="translate(${14.7 * g} ${13 * g}) scale(${g / 10})">${inhalt}</g>` : ""}</g>`;
  return o;
}

/* Szenen der Bibliothek auf die Liniendicken der Motive: Umriss 5, innen 3,5 und 3 */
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
/* Zeile auf dem Blatt, folgt der Biegung */
const zeile = (P, u0, u1, v, w = 7) => `<path d="M${[0, 1, 2, 3, 4].map(i => { const q = P(u0 + (u1 - u0) * i / 4, v); return r1(q[0]) + " " + r1(q[1]); }).join("L")}" fill="none" stroke="${INK}" stroke-width="${w}"/>`;
const feld = (P, u, v, b, h, fuell = WEISS, w = 3.5) => `<path d="M${[[u, v], [u + b, v], [u + b, v + h], [u, v + h]].map(q => { const z = P(...q); return r1(z[0]) + " " + r1(z[1]); }).join("L")}Z" fill="${fuell}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
/* Gehen: MENSCH.gang rechnet die Füße, der Körper federt und die Arme schwingen mit */
function wesengang(f, { von, bis, y, ab = 0, L = 84, takt = 11, schritt = 17, lauf = false, weit = 40, arm = [14, 26] }) {
  const g = L / 26, r = MENSCH.gang(f, { von, bis, y, ab, g, takt, schritt, lauf }), dir = bis < von ? -1 : 1, an = r.unterwegs ? Math.min((f - ab) / 8, (ab + r.dauer - f) / 8, 1) : 0;
  const c = Math.cos(Math.PI * (f - ab) / takt) * Math.max(an, 0);
  return { x: r.x, y, dir: r.unterwegs ? dir : 0, hub: [lauf ? dir * schritt * g * .34 * Math.max(an, 0) : 0, (r.huefte[1] || 0) * g + Math.max(an, 0) * 3 * Math.abs(c)], kipp: dir * (lauf ? 7 : 2.5) * Math.max(an, 0) + 1.6 * c, biege: -3 * c,
    beine: r.beine.map((q, i) => ({ fuss: [q.fuss[0] + (i ? 1 : -1) * weit, y + Math.min(q.fuss[1] - y + (dir > 0 === !!i ? 3 * g : 0), 0)], winkel: q.winkel })), arme: [0, 1].map(i => ({ ab: [arm[0] + (i ? 1 : -1) * -c * dir * 26, arm[1]] })), unterwegs: r.unterwegs, dauer: r.dauer };
}

/* ---- 83 Uhr frisst Pizza ------------------------------------------------ */
const uhr = {
  n: 264,
  baue(svg) {
    const s = this.s = MASS["p14-uhr"].s;
    svg.innerHTML = `<defs>${RASTER("p14u-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(20 86)">${kraeftig(szene("p14-uhr", "p14u"))}</g>`;
    frei(svg);
    const w = weltIn(svg), vor = ding(svg, "tisch"), P = [4.55, 3.35], t = this.P = [...P, 17];
    this.uhr = neu(w, "", vor);
    this.proto = neu(w, "");
    this.fig = neu(w, "");
    const bein = (r, l) => { const a = ipw(r, l, 14, s), b = ipw(r, l, 0, s); return `M${ecken([a])}L${ecken([b])}`; };
    neu(w, strich(bein(P[0] - .95, P[1] + 1) + bein(P[0] + 1, P[1] + 1) + bein(P[0] + 1, P[1] - .95), 8) + kasten(P[0] - 1.15, P[1] - 1.15, 13, 2.3, 2.3, 4, s, "url(#p14u-r)", WEISS, WEISS, 5));
    this.stuecke = neu(w, "<g></g>".repeat(6)).children;
    // ein Sechstel einer Pizza, Spitze bei (0, 0)
    this.stueck = [...Array(6)].map((_, i) => {
      const a = i * PI2 / 6, p = (q, r) => `${r1(100 * r * Math.cos(a + q * PI2 / 6))},${r1(100 * r * Math.sin(a + q * PI2 / 6))}`;
      return `<path d="M0,0L${p(0, 1)}A100,100 0 0 1 ${p(1, 1)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${p(.02, .84)}A84,84 0 0 1 ${p(.98, .84)}" fill="none" stroke="${INK}" stroke-width="4"/>` +
        [[.3, .62], [.72, .55], [.5, .33]].map(q => { const [x, y] = p(...q).split(","); return `<circle cx="${x}" cy="${y}" r="10" fill="url(#p14u-r)" stroke="${INK}" stroke-width="3"/>`; }).join("");
    });
    this.fo = ipw(8.35, 1.15, 0, s);
  },
  zeige(f) {
    const s = this.s, AB = 18, TAKT = 27, FLUG = 13;
    // Stunden: nach jedem Bissen springt der kleine Zeiger eins weiter, der große läuft einmal herum
    let std = 6, voll = 0, offen = 0, kaut = 0, teile = 0, hub = 0;
    for (let i = 0; i < 6; i++) {
      const a = AB + i * TAKT, biss = a + FLUG;
      std += weg(f, biss + 3, 9); if (f >= biss + 6) { teile = i + 1; hub = 40 * (1 - weg(f, biss + 6, 7)); }
      offen += weg(f, a - 5, 8) - weg(f, biss - 1, 4);
      if (f >= biss + 2 && f < biss + 11) kaut = Math.abs(Math.sin((f - biss) * 0.75));
    }
    const ende = weg(f, 246, 10);                                 // der Prototyp fährt hoch und verschwindet, die Uhr springt zurück
    if (f >= 246) { std = 12 + 6 * ende; }
    offen = Math.max(offen, 0.22 * kaut);
    const satt = f > 192 && f < 246, rulps = f >= 200 && f < 214 ? Math.sin(Math.PI * (f - 200) / 14) : 0;
    const B = 3.1, b = B * 26.83, h = 84, Z = 12, dz = 2.2 * kaut + 3 * rulps, sq = `<path d="M0,0H${r1(b)}V${h}H0Z" fill="none"/>`;
    const r = 0.95, l = 5.35, zg = (w2, len, wd) => strich(`M${r1(b / 2)},33L${r1(b / 2 + len * Math.sin(w2))},${r1(33 - len * Math.cos(w2))}`, wd, ' stroke-linecap="round"');
    const striche = [...Array(12)].map((_, i) => { const a = i * PI2 / 12, q = Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))), R1 = 27 / q * 0.98, R0 = R1 - (i % 3 ? 3.5 : 6); return i === 10 || i === 2 ? "" : `M${r1(b / 2 + R0 * 1.15 * Math.sin(a))},${r1(33 - R0 * Math.cos(a))}L${r1(b / 2 + R1 * 1.15 * Math.sin(a))},${r1(33 - R1 * Math.cos(a))}`; }).join("");
    // Augen auf zwei und zehn Uhr, der Mund sitzt unter dem Zifferblatt
    const zu = satt || kaut > 0, auge = x => zu ? strich(`M${x - 5},${16}q5,${-5} 10,0`, 2) : `<ellipse cx="${x + 1.5 * offen}" cy="${15 + offen}" rx="3.4" ry="4.4"/>`;
    const mh = 1.2 + 14 * offen, mb = 22 - 3 * kaut + 2 * offen, my = 72 - 3 * offen;
    const mund = offen > 0.04 ? `<rect x="${r1(b / 2 - mb)}" y="${r1(my - mh / 2)}" width="${r1(2 * mb)}" height="${r1(mh)}" stroke="${INK}" stroke-width="2"/>${offen > .4 ? `<path d="M${r1(b / 2 - mb + 2)},${r1(my - mh / 2 + 1)}h${r1(2 * mb - 4)}v3.6h${r1(-2 * mb + 4)}Z" fill="${WEISS}"/><path d="M${r1(b / 2 - mb / 3)},${r1(my - mh / 2)}v4.6M${r1(b / 2 + mb / 3)},${r1(my - mh / 2)}v4.6" stroke="${INK}" stroke-width="1.2"/>` : ""}`
      : strich(satt ? `M${r1(b / 2 - 16)},70Q${r1(b / 2)},79 ${r1(b / 2 + 16)},70` : `M${r1(b / 2 - 15)},72h30`, 2.2, ' stroke-linecap="round"');
    const fuss = (q, t) => kasten(q, t, 0, .22, .3, Z, s, "url(#p14u-r)", WEISS, WEISS, 5);
    setze(this.uhr, fuss(.5, 5.0) + fuss(.5, 2.4) + kasten(.4, l - B, Z + dz, .55, B, h, s, "url(#p14u-r)", WEISS, WEISS, 6) + `<g transform="${ebene(r, l, Z + dz + h, s)}">${rechteck(3.5, 3.5, b - 7, h - 7, WEISS, 1.4)}${strich(striche, 1.6)}${mund}${auge(b / 2 - 24)}${auge(b / 2 + 24)}${zg(std * PI2 / 12, 14, 3.4)}${zg(std * PI2, 21, 2)}<circle cx="${r1(b / 2)}" cy="33" r="2.8"/></g>`);
    // Stücke: liegen auf dem Tisch, fliegen in den Mund, am Ende fällt eine neue Pizza herein
    const [px, py] = ipw(...this.P, s), g = s * 24 * 1.0 / 100, m = ipw(r, l - B / 2, Z + 14, s), neuDa = f >= 226;
    [...this.stuecke].forEach((el, i) => {
      const a = AB + i * TAKT, u = neuDa ? 0 : anteil(f, a, FLUG), ff = neuDa ? 560 * (1 - Math.pow(anteil(f, 226, 12), 2)) + 26 * Math.abs(feder(f, 238, 9)) : 0;
      zeig(el, u < 1);
      if (u >= 1) return;
      setze(el, this.stueck[i]);
      const kl = 1 - 0.35 * u, dreh = 200 * u, x = mische(px, m[0], u), y = mische(py, m[1], u) - 4 * 120 * u * (1 - u) - ff;
      el.setAttribute("transform", `matrix(${(g * kl).toFixed(3)} ${(g * .5 * kl).toFixed(3)} ${(-g * kl).toFixed(3)} ${(g * .5 * kl).toFixed(3)} ${r1(x)} ${r1(y)}) rotate(${r1(dreh)} ${r1(55 * Math.cos((i + .5) * PI2 / 6) * u)} ${r1(55 * Math.sin((i + .5) * PI2 / 6) * u)})`);
    });
    // Bauen: sechs Schritte, dann leuchtet der Schirm
    const fertig = teile >= 6, weg2 = f >= 240 ? 700 * Math.pow(anteil(f, 240, 14), 2) : 0;
    const flamme = f >= 238 && f < 256 ? (() => { const [x, y] = ipw(6.5, 1.45, 24 + weg2 / s - 2, s); return strahlen(x, y, 20, 90, 5, .9, 2.24, 9); })() : "";
    setze(this.proto, f >= 254 ? "" : flamme + prototyp(5.95, .82, 24 + weg2 / s, .95, s, "url(#p14u-r)", Math.min(teile, 5), teile < 6 ? hub : 0, fertig ? GRUEN : WEISS, fertig ? haken(0, 5, 120, 22) : teile > 4 ? strich("M-70,-30h140M-70,20h90", 14) : ""));
    // Die Person baut mit beiden Händen, freut sich mit den Armen und wartet dann auf die nächste Pizza
    const [fx, fy] = this.fo, q = (f - AB - FLUG - 2) % TAKT, baut = f >= AB + FLUG && f < 194, t = baut ? weich(q / 6) * (1 - weich((q - 12) / 8)) : 0, H = ipw(6.95, 1.75, 40, s), fr = MENSCH.freude(f, { blick: 0 });
    const ruhig = { x: fx, y: fy, g: 2.9, blick: 300, arme: HAENGT, seh: [-.4, .3] }, greift = { ...ruhig, lehne: 9, kopf: { neig: 5 }, arme: [{ zu: [H[0] + 12, H[1] - 26 - 26 * t], hand: "offen" }, { zu: [H[0] + 4, H[1] + 8], hand: "offen" }], seh: [-.4, .5], mund: "gerade" };
    const froh = { ...ruhig, ...fr, blick: 330, seh: [0, 0] }, p = f < 194 ? wechsel(ruhig, greift, t) : wechsel(wechsel(ruhig, froh, (f - 194) / 14), ruhig, (f - 230) / 16);
    setze(this.fig, mensch({ ...p, lid: MENSCH.lid(f, 2) }));
  }
};

/* ---- 84 Prototyp am Montag ---------------------------------------------- */
const montag = {
  n: 252,
  baue(svg) {
    const s = this.s = MASS["p14-montag"].s;
    svg.innerHTML = `<defs>${RASTER("p14m-r")}<pattern id="p14m-d" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.7"/><circle cx="6" cy="6" r="1.7"/></pattern></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(0 100)">${kraeftig(szene("p14-montag", "p14m"))}</g><path d="M0,0H1920V1080H0ZM1420,0L1610,0L1250,560L960,690L700,560L800,430Z" fill-rule="evenodd" fill="url(#p14m-d)"/>`;
    frei(svg);
    this.nacht = svg.lastChild;
    const w = this.w = weltIn(svg);
    this.kb = neu(w, "<g></g>".repeat(70), ding(svg, "tisch")).children; this.a = neu(w, "", null); this.p = neu(w, ""); this.b = neu(w, ""); this.kv = neu(w, "<g></g>".repeat(70)).children;
    this.oa = ipw(2.9, 5.0, 0, s); this.ob = ipw(5.9, 2.5, 0, s);
    this.k = [...Array(70)].map((_, i) => {
      let r = .3 + 6.4 * zufall(i + 3), l = .3 + 5.4 * zufall(i + 90);
      if (r > 2.2 && r < 4.8 && l > 2 && l < 3.7) l += 1.8;
      const [x, y] = ipw(r, l, 0, s), g = 11 + 7 * zufall(i + 50);
      return { x, y, ab: -10 + 52 * zufall(i + 7), v: r + l, bild: `<rect x="${r1(-g)}" y="${r1(-g / 2)}" width="${r1(2 * g)}" height="${r1(g)}" fill="${i % 3 ? WEISS : "url(#p14m-r)"}" stroke="${INK}" stroke-width="4"/>` };
    });
    this.k.forEach((k, i) => { this.kb[i].innerHTML = this.kv[i].innerHTML = k.bild; });
  },
  zeige(f) {
    const s = this.s, AUS = 96, dunkel = f >= AUS, i0 = 69;
    zeig(this.nacht, dunkel);
    this.k.forEach((k, i) => {
      // eins fällt erst, als alle weg sind, und landet auf dem Prototyp
      const letzt = i === i0, u = letzt ? anteil(f, 150, 46) : anteil(f, k.ab, 50 + 12 * zufall(i + 20)), da = u > 0, liegt = u >= 1;
      const ziel = letzt ? ipw(3.4, 2.95, 24 + 1.45 * 43, s) : [k.x, k.y];
      zeig(this.kb[i], da && liegt && !letzt); zeig(this.kv[i], da && (!liegt || letzt));
      const y = mische(-420, ziel[1], u), x = ziel[0] + (1 - u) * 90 * Math.sin(u * 9 + i), d = liegt ? (letzt ? 0 : 0) : 200 * u + i * 40;
      const lage = liegt ? "matrix(.9 .3 -.7 .4 0 0)" : `rotate(${r1(letzt ? 40 * Math.sin(u * 14) : d)}) scale(1 ${(letzt ? 1 : Math.cos(u * 22 + i)).toFixed(2)})`;
      const g = liegt && !letzt ? this.kb[i] : this.kv[i]; schiebe(g, x, y, " " + lage);
    });
    // Jubel, solange das Licht brennt
    zeig(this.a, !dunkel); zeig(this.b, !dunkel);
    if (!dunkel) [[this.a, this.oa, 45, "afro", 0], [this.b, this.ob, 315, "dutt", 9]].forEach(([el, o, blick, wer, ph], i) => {
      // erst die Arme hoch, dann klatschen, dann wieder die Arme hoch
      const S = blick < 90 ? 1 : -1, g = 3.05, grund_ = { x: o[0], y: o[1], g, blick, wer, saat: i }, fr = { ...grund_, ...MENSCH.freude(f + ph, { blick }), mund: "lachen" }, k = Math.abs(Math.sin((f + ph) * Math.PI / 9));
      const M = [o[0] + S * 17 * g, o[1] - 62 * g], kl = { ...grund_, augen: "froh", mund: "lachen", huefte: [0, .8 * k], kopf: { neig: 4 * Math.sin((f + ph) / 8) }, arme: [{ zu: [M[0] - (3 + 9 * k) * g, M[1] + 2 * g], hand: "offen", lage: "vorn" }, { zu: [M[0] + (3 + 9 * k) * g, M[1] - g], hand: "offen", lage: "vorn" }] };
      setze(el, mensch(wechsel(wechsel(fr, kl, (f - 28 - ph) / 12), fr, (f - 66 - ph) / 12)));
    });
    // Der Prototyp: strahlt, dann sinkt er in sich zusammen, sieht sich um und bekommt den letzten Schnipsel auf den Kopf
    const hopp = dunkel ? 0 : 5 * Math.abs(Math.sin(f * Math.PI / 12)), sinkt = weg(f, 206, 16), blick = f < AUS + 14 ? 0 : -weg(f, AUS + 14, 8) + 2 * weg(f, AUS + 32, 10) - weg(f, 146, 8);
    const zwinker = [6, 40, 116, 138, 200, 232].some(q => f >= q && f < q + 4) ? 1 : 0, g = 1.45 * 1;
    const ge = gesicht(0, -26, 105, dunkel ? { bx: blick, by: f >= 150 && f < 196 ? -1 : .5 + .5 * sinkt, zu: zwinker, brau: -1, mund: f < AUS + 12 ? "o" : "traurig" } : { by: 0, zu: zwinker, mund: "lachen" });
    const R = 2.6, L = 2.05, Z = 24 + hopp, m = ipw(R + 1, L + .9, Z + 34, s), strahl = !dunkel && f % 20 < 14;
    const fall = weg(f, 206, 16) * 0;
    setze(this.p, (strahl ? strahlen(m[0], m[1] - 20, 200, 262, 7, Math.PI * 1.12, Math.PI * 1.88, 9) : "") + prototyp(R, L, Z + fall, g, s, "url(#p14m-r)", 5, 0, dunkel ? WEISS : GRUEN, ge));
    if (f >= 196) { const p = ipw(3.4, 2.95, 24 + 1.45 * 60, s); schiebe(this.kv[i0], p[0], p[1] - 8 - Math.abs(feder(f, 196, 9, 14)), " rotate(-14)"); }
  }
};

/* ---- 85 Brücke ohne Ufer ------------------------------------------------ */
const bruecke = {
  n: 270,
  baue(svg) {
    const D = this.D = 600, seil = [];
    for (const [x0, x1, y0, y1] of [[470, 690, D - 22, 220], [1230, 1450, 220, D - 22]]) seil.push(`M${x0},${y0}Q${(x0 + x1) / 2 + (y0 > y1 ? 60 : -60)},${(y0 + y1) / 2 + 50} ${x1},${y1}`);
    const haupt = x => 220 + 230 * (1 - Math.pow((x - 960) / 270, 2)), S = 5;
    let hae = "", wimpel = "";
    for (let x = 735; x <= 1186; x += 45) hae += `M${x},${r1(haupt(x))}V${D - 26}`;
    for (let x = 712; x < 1200; x += 45) { const a = haupt(x), b = haupt(x + 30); wimpel += `<polygon points="${x},${r1(a)} ${x + 30},${r1(b)} ${x + 15},${r1((a + b) / 2 + 40)}" fill="${WEISS}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`; }
    const turm = x => rechteck(x - 26, 210, 52, D - 230, WEISS, S) + `<rect x="${x - 26}" y="210" width="16" height="${D - 230}" fill="url(#p14b-r)" stroke="${INK}" stroke-width="3"/>` + rechteck(x - 38, 190, 76, 26, WEISS, S) + rechteck(x - 34, 420, 68, 18, WEISS, 3.5);
    // Das Ufer hat eine Oberseite: Wer dort steht, steht auf ihr und nicht auf einer Linie
    const ufer = (x, q) => { const k = [[x, D + 8], [x - q * 40, D + 98], [x - q * 10, D + 216], [x - q * 60, D + 336], [x - q * 30, 1500]], i = [[x - q * 90, 1500], [x - q * 110, D + 336], [x - q * 60, D + 206], [x - q * 85, D + 98], [x - q * 50, D + 8]], a = x - q * 900;
      return vieleck([...k, [a, 1500], [a, D + 8]], WEISS, S) + vieleck([...k, ...i], "url(#p14b-r)", 3) + vieleck([[x, D + 8], [x - q * 44, D - 38], [a, D - 38], [a, D + 8]], WEISS, S) + strich(`M${x - q * 250},${D - 8}l-6,-20M${x - q * 243},${D - 8}l9,-15M${x - q * 262},${D + 60}h${-q * 60}M${x - q * 180},${D + 130}h${-q * 44}`, 3.5, ' stroke-linecap="round"'); };
    svg.innerHTML = `<defs>${RASTER("p14b-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g><g></g>${ufer(230, 1)}${ufer(1690, -1)}
      ${vieleck([[880, D + 40], [1040, D + 40], [1080, 1500], [840, 1500]], WEISS, S)}${vieleck([[880, D + 40], [930, D + 40], [912, 1500], [840, 1500]], "url(#p14b-r)", 3)}
      ${strich(hae, 3)}${strich(seil.join("") + `M690,220Q960,${220 + 460} 1230,220`, 6)}<g>${wimpel}</g>${vieleck([[492, D - 38], [1428, D - 38], [1460, D + 8], [460, D + 8]], WEISS, S)}${turm(690)}${turm(1230)}<g></g>${rechteck(460, D + 8, 1000, 34, WEISS, S)}${strich(`M480,${D + 25}H1440`, 3)}<g></g><g></g><g></g><g></g><g></g></g>`;
    this.welt = svg.children[2]; const q = [...this.welt.children].filter(x => x.tagName === "g");
    [this.see, this.wimpel, this.fahnen, this.mitte, this.band, this.li, this.re, this.kon] = q;
    this.kon.innerHTML = [...Array(36)].map((_, i) => `<rect x="-7" y="-4" width="14" height="8" fill="${i % 2 ? WEISS : INK}" stroke="${INK}" stroke-width="3"/>`).join("");
  },
  /* Schere, Drehpunkt (0, 0), Klingen nach rechts, offen in Grad; zwei Griffe mit Ringen */
  schere: (x, y, dreh, offen, g = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(dreh)}) scale(${g})">${[-1, 1].map(q => `<g transform="rotate(${r1(q * offen / 2)})"><path d="M-14,${8 * q}L-34,${15 * q}M6,${-3 * q}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><ellipse cx="-50" cy="${20 * q}" rx="19" ry="14" fill="${PAPIER}" stroke="${INK}" stroke-width="9"/><path d="M-18,${9 * q}L-6,${-9 * q}L96,${-3 * q}Q104,0 94,${3 * q}L4,${9 * q}Z" fill="${WEISS}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/></g>`).join("")}<circle r="5"/></g>`,
  zeige(f) {
    const D = this.D, SCHNITT = 40, u = weg(f, 78, 34) - weg(f, 236, 28), k = mische(1.5, 1, u), cx = 960, cy = mische(425, 540, u);
    this.welt.setAttribute("transform", `translate(${r1(960 - cx * k)} ${r1(540 - cy * k)}) scale(${k.toFixed(4)})`);
    setze(this.see, u > .02 ? NATUR.wasser("p14b-w", f, { oben: 880, unten: 1500, links: -300, rechts: 2220, welle: 9 }) : "");
    const fl = x => { const a = f * PI2 / 30, w = q => r1(8 * Math.sin(a + q)); return strich(`M${x},190V108`, 5) + `<path d="M${x},110q22,${w(0)} 44,${w(1)}t44,${w(2)}v42q-22,${w(2.6)} -44,${w(1.6)}t-44,${w(.6)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`; };
    setze(this.fahnen, fl(690) + fl(1230));
    // grünes Band zwischen zwei Pfosten: hängt, wird durchtrennt, die Enden fallen
    const t = anteil(f, SCHNITT, 14), a0 = f >= 250 ? 0 : t * t, V = D + 2, y = V - 100, X0 = 770, X1 = 1150, C = 1010, ge = f >= SCHNITT && f < 250;
    const ende = (px, len, r) => { const w = a0 * 1.45 + (ge ? feder(f, SCHNITT + 14, 16, .25) : 0), ex = px + r * len * Math.cos(w), ey = y + Math.min(len * Math.sin(w), 88); return `M${px},${y}Q${r1((px + ex) / 2)},${r1((y + ey) / 2 + 12)} ${r1(ex)},${r1(ey)}`; };
    const d = ge ? ende(X0, C - X0, 1) + ende(X1, X1 - C, -1) : `M${X0},${y}Q960,${y + 16} ${X1},${y}`, sichtbar = f < 240 || f >= 250;
    setze(this.band, [X0, X1].map(p => rechteck(p - 9, V - 126, 18, 126, WEISS, 4.5) + `<circle cx="${p}" cy="${V - 134}" r="13" fill="${WEISS}" stroke="${INK}" stroke-width="4.5"/>`).join("") + (sichtbar ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="31"/><path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="22"/>` : ""));
    // Die Person auf der Brücke: hebt die Schere, schneidet, freut sich, sieht nach beiden Ufern
    const G = 2.75, X = 890, Y = D - 14, da = spanne(f, 8, 14, SCHNITT + 10, 10), P = [mische(X + 62, C - 34, da), mische(D - 72, y + 8, da)], schere = f < 232 && !(f >= SCHNITT + 20) ? 1 : 0;
    const halt = { zu: [P[0] - 50 * .95, P[1] + 4], hand: "faust", lage: "vorn" }, steht = { x: X, y: Y, g: G, strich: 5, arme: [{}, halt], saat: 3 }, froh = { ...steht, ...MENSCH.freude(f, { blick: 0 }), mund: "lachen" }, leer = { ...steht, arme: HAENGT }, zuckt = [{ winkel: [26, 92], hand: "offen" }, { winkel: [26, 92], hand: "offen" }];
    const p = f < 66 ? wechsel(steht, froh, (f - SCHNITT - 14) / 10) : spielt(f, froh, [[90, 14, { ...leer, kopf: { neig: 0 }, huefte: [0, 0], augen: "punkt", mund: "laecheln" }], [108, 14, { blick: 315, augen: "gross", brauen: "hoch", mund: "klein" }], [130, 16, { blick: 405 }], [154, 14, { blick: 360, brauen: "sorge" }], [176, 14, { arme: zuckt, augen: "punkt", mund: "schief", kopf: { neig: 6 } }], [216, 14, { ...leer, kopf: { neig: 0 }, brauen: "keine", mund: "laecheln" }]]);
    const auf = f < SCHNITT - 5 ? mische(8, 46, da) : f < SCHNITT + 2 ? mische(46, 4, weich((f - SCHNITT + 5) / 6)) : 10;
    // ab dem Jubel legt sie die Schere ab: Sie liegt neben ihr auf der Fahrbahn
    const liegt = f >= SCHNITT + 14 && f < 250, faellt = weich((f - SCHNITT - 14) / 7);
    const scherenbild = liegt ? "" : this.schere(P[0], P[1], mische(62, -4, da), auf, .95);
    setze(this.mitte, mensch({ ...p, augen: f >= 20 && f < SCHNITT + 4 ? "punkt" : p.augen, seh: f < SCHNITT + 8 ? [.35 * da, .4 * da] : p.seh }));
    // Schere und Hand liegen vor dem Band
    this.band.insertAdjacentHTML; const hand2 = f < SCHNITT + 14 || f >= 250 ? (() => { const s = MENSCH.stelle({ ...p, ding: "@@" }).haende[1]; return scherenbild + `<g>${this.faust(s, G)}</g>`; })() : `<g>${this.schere(mische(P[0], X + 96, faellt), mische(P[1], D - 4, faellt * faellt), mische(20, 8, faellt), 12, .95)}</g>`;
    this.vorn ||= neu(this.welt, "", this.li); setze(this.vorn, hand2);
    // die Leute am Ufer sehen erst, als das Bild weit wird, was fehlt
    const g2 = 2.5, L = { x: 128, y: D - 12, g: g2, blick: 45, wer: "lang", saat: 4 }, R = { x: 1792, y: D - 12, g: g2, blick: 315, wer: "brille", saat: 6 }, ruhe = { arme: HAENGT, lehne: 0, kopf: { neig: 0 }, augen: "punkt", brauen: "keine", mund: "laecheln", seh: [0, 0] };
    const wink = 14 * Math.sin((f - 118) * .42), l = spielt(f, L, [[110, 10, { arme: [{ winkel: [140 + wink, 20], hand: "offen" }, {}], augen: "gross", mund: "o" }], [158, 12, { ...ruhe, lehne: 13, kruemme: 10, kopf: { neig: 10 }, seh: [.2, .9], brauen: "hoch", mund: "klein" }], [192, 14, { ...ruhe, kruemme: 0, arme: zuckt, mund: "schief", brauen: "sorge" }], [234, 12, ruhe]]);
    const r = spielt(f, R, [[118, 14, { lehne: 13, kruemme: 10, kopf: { neig: 10 }, seh: [-.2, .9], brauen: "hoch", mund: "klein" }], [162, 14, { ...ruhe, kruemme: 0, arme: zuckt, mund: "schief", brauen: "sorge" }], [234, 12, ruhe]]);
    setze(this.li, mensch(l)); setze(this.re, mensch(r));
    [...this.kon.children].forEach((g, i) => { const v = anteil(f, SCHNITT + 4 + 6 * zufall(i), 46 + 30 * zufall(i + 4)), px = 960 + (zufall(i + 9) - .5) * 620 * Math.pow(v, .5), py = 500 - 720 * v * (1 - v) * (.6 + zufall(i + 40)) * .9 + 420 * v * v * v; zeig(g, v > 0 && v < 1); g.setAttribute("transform", `translate(${r1(px)} ${r1(py)}) rotate(${r1(400 * v + 30 * i)})`); });
  },
  /* Faust, die sich vorn um den Griff schließt */
  faust: ([x, y], g) => `<rect x="${r1(x - 6.2 * g)}" y="${r1(y - 5 * g)}" width="${r1(12 * g)}" height="${r1(10 * g)}" rx="${r1(5 * g)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`
};

/* Blätter kommen einzeln aus dem Kasten (Schlitz bei x, y), rutschen nach links heraus und fallen auf den Stapel, der auf dem Boden wächst */
function stapel(f, x, y, boden, ab = 66, takt = 13) {
  const D = 12, B = 148; let s = "", oben = 0;
  for (let i = 0; i < 12; i++) {
    const t = f - ab - i * takt; if (t < 0) break;
    const raus = Math.min(t / 11, 1), faellt = klemme((t - 11) / 7, 0, 1), schief = 9 * (zufall(i * 5 + 2) - .5) * 2, ziel = boden - (i + 1) * D;
    const X = x - B * raus - 14 * faellt + schief * faellt, Y = mische(y, ziel, faellt * faellt), kipp = faellt < 1 ? -9 * Math.sin(Math.PI * Math.min(faellt + raus * .15, 1)) : 0;
    const blatt = `<g transform="translate(${r1(X + B / 2)} ${r1(Y)}) rotate(${r1(kipp)})">${rechteck(-B / 2, 0, B, D, WEISS, 4)}</g>`;
    s = faellt < 1 ? s + blatt : s + blatt; oben = i;
  }
  return s;
}
/* ---- 86 Vorne hui, hinten Kabel ------------------------------------------ */
const kabel = {
  n: 264, varianten: { kabel: "Nur Kabel", papier: "Mit Papierstapel" },
  baue(svg, v) {
    this.papier = v === "papier";
    const [x, y, b, h] = this.F = [-540, 110, 1080, 690], u = y + h;
    svg.innerHTML = `<defs>${RASTER("p14k-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g></g><g></g>`;
    [this.kante, this.vorn, this.hinten] = svg.querySelectorAll("svg > g");
    // Vorderseite: aufgeräumte Startseite
    this.vorn.innerHTML = `${rechteck(x, y, b, h, WEISS, 6)}${strich(`M${x},${y + 60}h${b}M${x + 24},${y + 22}h${b - 110}M${x + 24},${y + 40}h${b - 110}`, 4)}${rechteck(x + b - 50, y + 12, 36, 36, WEISS, 5)}${kreuz(x + b - 32, y + 30, 18, 5)}
      ${rechteck(x + 60, y + 120, 440, 330, PAPIER, 5)}<circle cx="${x + 380}" cy="${y + 215}" r="42" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><path d="M${x + 60},${y + 450}L${x + 200},${y + 260}L${x + 300},${y + 370}L${x + 360},${y + 320}L${x + 500},${y + 450}Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
      ${strich(`M${x + 570},${y + 150}h420M${x + 570},${y + 205}h300`, 26)}${strich(`M${x + 570},${y + 275}h430M${x + 570},${y + 315}h390M${x + 570},${y + 355}h410`, 10)}
      <rect x="${x + 580}" y="${y + 400}" width="240" height="90"/><g></g>${[0, 1, 2].map(i => rechteck(x + 60 + 330 * i, y + 540, 300, 90, WEISS, 5) + strich(`M${x + 84 + 330 * i},${y + 570}h180M${x + 84 + 330 * i},${y + 600}h120`, 8)).join("")}<g></g>`;
    this.knopf = [...this.vorn.children].filter(q => q.tagName === "g")[0]; this.glanz = [...this.vorn.children].filter(q => q.tagName === "g")[1];
    this.B = u - 66; this.g = 3.55; this.X = -262;                 // Standfläche, Größe der Figur, Ort des Sattels
    this.hinten.innerHTML = `${rechteck(x, y, b, h, WEISS, 6)}${rechteck(x + 34, y + 34, b - 68, h - 68, PAPIER, 5)}${strich(`M${x + 34},${y + 34}L${x + 170},${y + 34}L${x + 34},${y + 170}ZM${x + b - 34},${y + 34}h-136L${x + b - 34},${y + 170}Z`, 5, ' stroke-linejoin="round"')}${NATUR.platte(x + 70, x + b - 70, this.B, { tiefe: 52, dicke: 14 })}<g></g><g></g><g></g>`;
    [this.kabel, this.fig, this.lampe] = [...this.hinten.children].filter(q => q.tagName === "g");
  },
  zeige(f) {
    const dreh = Math.PI * (weg(f, 46, 34) + weg(f, 224, 34)), c = Math.cos(dreh), sn = Math.abs(Math.sin(dreh)), [x, y, b, h] = this.F, hinten = c < 0, D = 74;
    const ab = Math.abs(c), B = b * ab, S = D * sn, links = 960 - (B + S) / 2;
    zeig(this.vorn, !hinten); zeig(this.hinten, hinten);
    (hinten ? this.hinten : this.vorn).setAttribute("transform", `translate(${r1(links + B / 2)} 0) scale(${Math.max(ab, .002).toFixed(4)} 1)`);
    setze(this.kante, `<rect x="${r1(links + 14)}" y="${y + 14}" width="${r1(B + S)}" height="${h}"/>` + (S > 1 ? `<rect x="${r1(links + B)}" y="${y}" width="${r1(S)}" height="${h}" fill="url(#p14k-r)" stroke="${INK}" stroke-width="6"/>` : ""));
    // Kraft: erst Tempo, dann lässt sie nach, der Strom flackert zweimal, dann wieder Tempo
    const T0 = 92, T1 = 138, T2 = 176; let ph = 0;
    ph = f * .48; if (f > T1) ph = T1 * .48 + (f < T2 ? 16 * .48 * (1 - Math.exp(-(f - T1) / 16)) : 16 * .48 * (1 - Math.exp(-(T2 - T1) / 16)) + (f - T2) * .62);
    const matt = f >= T1 + 8 && f < T2, an = !(f >= T1 + 20 && f < T2 + 10);
    setze(this.knopf, rechteck(x + 570, y + 390, 240, 90, GRUEN, 5) + haken(x + 690, y + 434, 62, 14));
    const gl = (gx, gy, g) => `<path d="M${gx},${gy - g}L${gx + g * .22},${gy - g * .22}L${gx + g},${gy}L${gx + g * .22},${gy + g * .22}L${gx},${gy + g}L${gx - g * .22},${gy + g * .22}L${gx - g},${gy}L${gx - g * .22},${gy - g * .22}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`, p = q => { const t = ((f + q) % 44) / 20; return t < 1 ? Math.sin(Math.PI * t) : 0; };
    setze(this.glanz, [[x + 505, y + 120, 46, 0], [x + 1000, y + 120, 40, 16], [x + 830, y + 400, 38, 30]].map(q => p(q[3]) > .05 ? gl(q[0], q[1], q[2] * p(q[3])) : "").join(""));
    if (!hinten) return;
    // Fahrrad im Profil auf einem Ständer: Rahmen, Sattel, Lenker, Kurbel, Kette; das Hinterrad treibt den Dynamo
    const g = this.g, BO = this.B, SA = [this.X, BO - 41 * g], T = [SA[0] + 8 * g, SA[1] + 15.6 * g], KU = 5 * g, R = 19.5 * g, HR = [SA[0] - 14 * g, BO - R - 4 * g], VR = [SA[0] + 41 * g, BO - R], ST = [SA[0] + 32.5 * g, SA[1] - 17 * g], G = [SA[0] + 27.5 * g, SA[1] - 24 * g], M = [SA[0] - 1.5 * g, SA[1] + 4 * g], V = [ST[0] + 2.2 * g, ST[1] + 9 * g];
    const pt = q => `${r1(q[0])},${r1(q[1])}`, rohr = (p, w) => strich("M" + p.map(pt).join("L"), w + 10, ' stroke-linejoin="round" stroke-linecap="round"') + `<path d="M${p.map(pt).join("L")}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const rad = ([cx, cy], w) => `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R - 12)}" fill="${PAPIER}" stroke="${INK}" stroke-width="3.5"/>${strich([0, 1, 2, 3, 4, 5, 6, 7].map(j => `M${r1(cx)},${r1(cy)}L${r1(cx + (R - 12) * Math.cos(w + j * PI2 / 8))},${r1(cy + (R - 12) * Math.sin(w + j * PI2 / 8))}`).join(""), 3)}<circle cx="${r1(cx)}" cy="${r1(cy)}" r="8" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`;
    const ped = q => [T[0] + KU * Math.cos(ph + q), T[1] + KU * Math.sin(ph + q)], P1 = ped(0), P2 = ped(Math.PI), pedal = p => rechteck(p[0] - 17, p[1] - 5, 34, 10, WEISS, 4), kr = 3.1 * g, kh = 1.7 * g;
    const dyn = [HR[0] - R - 21, HR[1] + 4], fern = strich(`M${pt(T)}L${pt(P2)}`, 9, ' stroke-linecap="round"') + pedal(P2), rahmen = rohr([HR, T, M, HR], 9) + rohr([M, V], 11) + rohr([T, V], 11) + rohr([SA, M], 9) + rohr([VR, V, ST], 11) + rohr([ST, [ST[0] + 1 * g, ST[1] - 6 * g], G], 7);
    const sattel = `<path d="M${r1(SA[0] - 8 * g)},${r1(SA[1] - 1.5 * g)}Q${r1(SA[0] - 6 * g)},${r1(SA[1] - 3 * g)} ${r1(SA[0])},${r1(SA[1] - 1.6 * g)}L${r1(SA[0] + 8 * g)},${r1(SA[1] - .6 * g)}Q${r1(SA[0] + 5 * g)},${r1(SA[1] + 2.4 * g)} ${r1(SA[0] - 3 * g)},${r1(SA[1] + 2.8 * g)}Q${r1(SA[0] - 9 * g)},${r1(SA[1] + 2.6 * g)} ${r1(SA[0] - 8 * g)},${r1(SA[1] - 1.5 * g)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    const kette = strich(`M${r1(T[0])},${r1(T[1] - kr)}L${r1(HR[0])},${r1(HR[1] - kh)}M${r1(T[0])},${r1(T[1] + kr)}L${r1(HR[0])},${r1(HR[1] + kh)}`, 3.5, ` stroke-dasharray="7 4" stroke-dashoffset="${r1(-ph * 11)}"`) + `<circle cx="${r1(T[0])}" cy="${r1(T[1])}" r="${r1(kr)}" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`;
    const bock = strich(`M${pt(HR)}L${r1(HR[0] - 34)},${BO + 6}M${pt(HR)}L${r1(HR[0] + 34)},${BO + 6}M${r1(HR[0] - 50)},${BO + 7}h100`, 6, ' stroke-linecap="round" stroke-linejoin="round"');
    const vorn = `${sattel}${kette}${strich(`M${pt(T)}L${pt(P1)}`, 9, ' stroke-linecap="round"')}${pedal(P1)}<circle cx="${r1(T[0])}" cy="${r1(T[1])}" r="6"/>`;
    const nick = 1.6 * Math.sin(ph * 2) * (matt ? .3 : 1), mue = matt ? weich((f - T1 - 8) / 12) : f >= T2 ? 1 - weich((f - T2) / 14) : 0, froh = f >= T2 + 16;
    const fuss = (P, q) => ({ fuss: [P[0] - 3 * g, P[1] - 5], winkel: 8 + 10 * Math.sin(ph + q) });
    const griff = r1(G[0]), auf = { x: SA[0], y: BO, g, blick: 90, sitz: [SA[0], SA[1] - 2 * g], lehne: 13 + 9 * mue + nick, kruemme: 4 + 12 * mue, kopf: { neig: 16 * mue - 6 + nick }, augen: mue > .5 ? "halb" : froh ? "froh" : "punkt", brauen: mue > .5 ? "sorge" : "keine", mund: mue > .5 ? "welle" : froh ? "lachen" : "gerade", lid: MENSCH.lid(f, 5), arme: [{ zu: [G[0], G[1] - 2], hand: "faust" }, { zu: [G[0] + 3, G[1] - 3], hand: "faust" }], beine: [fuss(P1, 0), fuss(P2, Math.PI)] };
    setze(this.fig, mensch({ ...auf, hinten: bock + rad(HR, ph * .8) + rad(VR, 0) + fern + rahmen, ding: vorn }) + rechteck(dyn[0] - 30, dyn[1] - 24, 50, 48, WEISS, 5) + strich(`M${r1(dyn[0] - 20)},${r1(dyn[1] - 8)}h24M${r1(dyn[0] - 20)},${r1(dyn[1] + 6)}h24`, 3.5) + `<circle cx="${r1(dyn[0] + 21)}" cy="${r1(dyn[1])}" r="9" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>` + strich(`M${r1(dyn[0] - 6)},${r1(dyn[1] + 24)}V${BO + 2}`, 7));
    // Kabelgewirr: vom Schwungrad zum Kasten und hinter jedes Stück der Seite
    const zt = an ? 3 * Math.sin(f * .9) : 0, gx = 270, gy = y + 330, kab = (p, w = 5) => strich(p, w + 7, ' stroke-linecap="round"') + `<path d="${p}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linecap="round"/>`;
    setze(this.kabel, kab(`M${r1(dyn[0] - 30)},${r1(dyn[1])}C${r1(dyn[0] - 84)},${r1(dyn[1] - 20)} -480,${gy + 40} -470,${gy - 40 + zt}S-340,${gy - 130} -300,${gy - 200}S-60,${gy - 260 + zt} 20,${gy - 170}S${gx - 100},${gy + 30} ${gx - 30},${gy + 40}`) +
      kab(`M${gx},${gy}C${gx - 90},${gy - 60} ${gx - 60},${gy - 200 + zt} ${gx - 230},${gy - 150}S-350,${gy - 330} -350,${y + 38}`, 3) + kab(`M${gx + 60},${gy}C${gx + 30},${gy - 90} ${gx - 90},${gy - 60} ${gx - 130},${gy - 150}S${gx - 190},${gy - 230} ${gx - 190},${y + 38}`, 3) +
      kab(`M${gx + 130},${gy + 60}C${gx + 220},${gy + 80} ${gx + 215},${gy + 180} ${gx + 150},${gy + 200}S${gx + 20},${gy + 170} ${gx + 60},${BO - 40}`, 3) + rechteck(gx + 30, BO - 44, 60, 34, INK, 5) + (this.papier ? stapel(f, gx - 30, gy + 78, BO) : "") + rechteck(gx - 30, gy, 160, 120, INK, 5) + (strich(`M${gx - 6},${gy + 26}h60M${gx - 6},${gy + 48}h40`, 5) + strich(`M${gx + 86},${gy + 26}l-18,34h26l-18,34`, an && f % 16 < 9 ? 6 : 3, ' stroke-linejoin="round"')).replaceAll(INK, WEISS) +
      // Klebeband hält den Rest
      [[-470, gy - 40, 84], [20, gy - 170, 40], [gx - 230, gy - 150, -20], [-318, gy - 206, -40]].map(q => `<g transform="translate(${q[0]} ${q[1]}) rotate(${q[2]})">${rechteck(-38, -17, 76, 34, WEISS, 5)}${strich("M-24,-17v34M24,-17v34", 3)}</g>`).join(""));
    // Lampe hinter dem Knopf der Vorderseite
    const lx = 340, ly = y + 200;
    setze(this.lampe, strich(`M${lx},${ly + 58}v70`, 8) + `<circle cx="${lx}" cy="${ly}" r="46" fill="${an ? GRUEN : WEISS}" stroke="${INK}" stroke-width="7"/>` + rechteck(lx - 22, ly + 42, 44, 28, WEISS, 6) + (an && f % 24 < 17 ? strahlen(lx, ly, 62, 88, 7, Math.PI * .85, Math.PI * 2.15, 8) : ""));
  }
};

/* ---- 87 Baustelle im Browser --------------------------------------------- */
const baustelle = {
  n: 300,
  baue(svg) {
    this.B = 826;
    svg.innerHTML = `<defs>${RASTER("p14w-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${fenster(220, 60, 1480, 840, 62)}
      <path d="M560,320h800M560,390h690" stroke="${INK}" stroke-width="3.5" stroke-dasharray="14 12"/>
      <rect x="640" y="190" width="640" height="116" fill="none" stroke="${INK}" stroke-width="3.5" stroke-dasharray="18 13"/>
      ${rechteck(1450, 420, 210, 150, WEISS, 5)}<circle cx="1600" cy="470" r="18" fill="none" stroke="${INK}" stroke-width="3.5"/>${strich("M1450,570l70,-90l50,56l24,-22l66,56", 3.5)}${rechteck(1450, 570, 210, 140, WEISS, 5)}${strich("M1476,606h150M1476,640h120M1476,674h140", 6)}
      ${NATUR.platte(280, 1640, 822, { tiefe: 76, dicke: 18 })}<g></g><g></g><g></g><g></g><g></g>`;
    [this.seil, this.balken, this.a, this.b, this.c] = [...svg.children].filter(q => q.tagName === "g").slice(-5);
    this.stueck = `<rect x="10" y="-48" width="640" height="116"/>${rechteck(0, -58, 640, 116, WEISS, 5)}<path d="M44,-14h430M44,26h300" stroke="${INK}" stroke-width="24"/><circle cx="24" cy="-34" r="7"/><circle cx="616" cy="-34" r="7"/>`;
  },
  zeige(f) {
    const B = this.B, G = 3, U = B - 87 * G - 58, O = 248, X0 = 640, REISST = 98, LOS = 212, ZUEGE = [12, 39, 66], ZN = 17, HUB = (U - O) / 3;
    // drei Züge am Seil: ziehen, dann greift Hand nach Hand weiter oben nach
    let zieht = 0; for (const a of ZUEGE) zieht += weg(f, a, ZN);
    const y = mische(U, O, zieht / 3), frei = f >= REISST, t = f - REISST;
    let w = 0;
    if (frei) w = t < 9 ? 24 * Math.pow(t / 9, 2) : 19 + 9 * Math.exp(-(t - 9) / 15) * Math.cos((t - 9) * .3) * (1 - .45 * Math.exp(-(t - 9) / 5)) + 1.6 * Math.sin(t * .13) * anteil(t, 20, 20);
    if (f >= LOS) w = mische(w, 15.5, weg(f, LOS, 10)) + feder(f, LOS + 4, 16, 2.4);
    const rad = w * Math.PI / 180, pt = (dx, dy) => [X0 + 24 + (dx - 24) * Math.cos(rad) - (dy + 34) * Math.sin(rad), y - 34 + (dx - 24) * Math.sin(rad) + (dy + 34) * Math.cos(rad)];
    schiebe(this.balken, X0, y, ` rotate(${r1(w)} 24 -34)`); setze(this.balken, this.stueck);
    const [hx, hy] = pt(616, -34), rolle = 146, SX = 424, ro = x => `<circle cx="${x}" cy="${rolle}" r="17" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><circle cx="${x}" cy="${rolle}" r="4"/>`;
    // ziehende Person: Hände wandern am Seil
    const greift = (i) => { let v = 78 - 9 * i; for (const a of ZUEGE) { v -= HUB / G * weg(f, a, ZN); if (a !== 66) v += HUB / G * weg(f, a + ZN + 1 + 4 * i, 5); } return [SX + 1.5 * i, B - v * G]; };
    const h0 = greift(0), h1 = greift(1), zug = ZUEGE.reduce((s, a) => s + spanne(f, a, 10, a + ZN + 2, 7), 0), schreck = f >= REISST ? spanne(f, REISST + 2, 5, REISST + 34, 14) : 0, zk = [{ winkel: [26, 92], hand: "offen" }, { winkel: [26, 92], hand: "offen" }];
    let pa = { x: 372, y: B, g: G, blick: 75, wer: "helm", lehne: -9 * Math.min(zug, 1) + 1, huefte: [-1.5 * Math.min(zug, 1), 1.6 * Math.min(zug, 1)], arme: [{ zu: h0, hand: "faust" }, { zu: h1, hand: "faust" }], kopf: { neig: -14 + 6 * Math.min(zug, 1) }, seh: [.3, -.8], augen: schreck > .3 ? "gross" : "punkt", brauen: schreck > .3 ? "hoch" : zug > .4 ? "tief" : "keine", mund: schreck > .3 ? "o" : zug > .4 ? "gepresst" : "gerade", lid: MENSCH.lid(f, 1) };
    pa = spielt(f, pa, [[LOS + 30, 16, { lehne: 0, huefte: [0, 0], kopf: { neig: -6 }, mund: "schief", brauen: "skeptisch", arme: [zk[0], { zu: h1, hand: "faust" }] }]]);
    const lose = 26 * Math.sin(t * .3) * Math.exp(-t / 26), oben = frei ? `M1256,${rolle}q${r1(lose * .6)},44 ${r1(lose)},84` : `M1256,${rolle}L${r1(hx)},${r1(hy)}`, unten = frei ? `M${r1(hx)},${r1(hy)}q${r1(8 + lose * .4)},22 ${r1(4 - lose * .5)},44` : "";
    const oh = Math.min(h0[1], h1[1]), uh = Math.max(h0[1], h1[1]);
    setze(this.seil, strich(`M${X0 + 24},${r1(y - 34)}V${rolle}M${SX + 6},${rolle}V${r1(uh)}Q${SX},${r1((uh + B) / 2)} ${SX + 14},${B - 8}q14,12 34,4t30,6M${SX + 24},${rolle - 17}H1256${oben}`, 5, ' stroke-linecap="round"') + ro(SX + 23) + ro(X0 + 24) + ro(1256) + (f >= REISST && f < REISST + 9 ? strahlen(1256, 224, 26, 64, 7, 0, PI2 * .86, 6) : ""));
    this.riss ||= neu(this.balken.parentNode, "", this.a); setze(this.riss, unten ? strich(unten, 5, ' stroke-linecap="round"') : "");
    setze(this.a, mensch(pa));
    // hängende Person: hält sich an der Unterkante, wird mit hochgezogen, pendelt, lässt los und landet
    const gr = [pt(478, 52), pt(624, 52)], M0 = [(gr[0][0] + gr[1][0]) / 2, (gr[0][1] + gr[1][1]) / 2], hub = (U - y) / 34, pend = frei ? 13 * Math.exp(-t / 60) : 2.5;
    const hg = MENSCH.haengt(gr, frei ? t + 4 : f, { g: G, weit: pend, takt: 46 }), hng = { ...hg, g: G, wer: "helm", augen: frei ? "gross" : "punkt", brauen: frei ? "hoch" : "keine", mund: frei ? (t < 40 ? "o" : "welle") : "laecheln", seh: frei ? [0, .7] : [0, -.3], lid: MENSCH.lid(f, 2) };
    const steht = { x: X0 + 551, y: B, g: G, blick: 0, wer: "helm", arme: hng.arme, seh: [0, -.4], beine: fussstand({ x: X0 + 551, y: B, g: G, blick: 0 }) };
    let pc;
    if (f < LOS) pc = hub < 1 ? wechsel(steht, hng, klemme(hub, 0, 1)) : hng;
    else {
      const hgE = MENSCH.haengt([pt(478, 52), pt(624, 52)], LOS - REISST + 4, { g: G, weit: pend, takt: 46 }), CX = this.cx ||= 1132, fall = klemme((f - LOS) / 9, 0, 1), land = f - LOS - 9, tief = land < 0 ? 0 : land < 5 ? weich(land / 5) : 1 - weich((land - 5) / 14), b = MENSCH.beuge ? 0 : 0;
      const start = { ...hgE, g: G }, dy = (B - start.y) * fall * fall;
      const luft = { ...start, x: mische(start.x, CX, fall), y: start.y + dy, beine: start.beine.map((q, i) => ({ fuss: [mische(q.fuss[0], CX + (i ? 7.5 : -7.5) * G, weich(fall)), Math.min(q.fuss[1] + dy, B)], winkel: q.winkel * (1 - fall) })), arme: [0, 1].map(i => ({ von: { zu: [gr[i][0], gr[i][1]] , hand: "offen" }, nach: { winkel: [112, 16], hand: "offen" }, t: weich(fall * 1.3) })), kopf: { neig: 0 }, lehne: 0 };
      const boden = { x: CX, y: B, g: G, blick: 0, beine: fussstand({ x: CX, y: B, g: G, blick: 0 }), huefte: [0, 6.5 * tief], kopf: { neig: 0, dy: 1.5 * tief }, arme: [0, 1].map(() => ({ winkel: [112 - 84 * weich(land / 16), 16], hand: "offen" })) };
      pc = land < 0 ? luft : boden; Object.assign(pc, { wer: "helm", augen: land < 12 ? "gross" : "punkt", brauen: "hoch", mund: land < 12 ? "o" : "gerade", seh: [0, .4] });
      if (f >= LOS + 28) pc = spielt(f, { ...boden, huefte: [0, 0], kopf: { neig: 0, dy: 0 }, wer: "helm", brauen: "hoch", mund: "gerade", seh: [0, .4] }, [[LOS + 28, 14, { blick: 335, kopf: { neig: -10 }, seh: [-.5, -.8], arme: HAENGT, mund: "schief" }], [LOS + 50, 12, { arme: zk, brauen: "sorge" }]]);
    }
    setze(this.c, mensch({ saat: 2, ...pc }));
    // die dritte läuft mit offenen Armen daneben hin und her, immer frei sichtbar, und weicht zuletzt aus
    const fang = [{ winkel: [118, 34], hand: "offen" }, { winkel: [108, 34], hand: "offen" }], lauf = { lauf: true, arme: fang, takt: 7, schritt: 21 }, blickt = { arme: fang, kopf: { neig: -16 }, seh: [.2, -.8], augen: "gross", brauen: "hoch", mund: "o" };
    const pb = spielt(f, { x: 1330, y: B + 14, g: G, blick: 330, wer: "helm", saat: 6, seh: [-.3, -.5], kopf: { neig: -5 } }, [[REISST + 3, 7, { ...blickt, blick: 270 }], [REISST + 10, "geh", 1272, lauf], [REISST + 38, 8, { blick: 450 }], [REISST + 46, "geh", 1400, lauf], [REISST + 68, 8, { blick: 270 }], [REISST + 76, "geh", 1272, lauf], [REISST + 97, 7, { blick: 450 }], [REISST + 104, "geh", 1330, lauf], [LOS + 20, 14, { blick: 330, arme: HAENGT, kopf: { neig: -8 }, augen: "punkt", brauen: "keine", mund: "schief" }], [LOS + 44, 12, { arme: zk, brauen: "skeptisch" }]]);
    setze(this.b, mensch(pb));
  }
};

/* ---- 88 Ein Fehler, zwei neue; als zweite Fassung mit Löchern und Hammer (236) ---- */
const fehler = {
  n: 266, varianten: { wand: "Beulen in der Wand", loecher: "Hammer und Löcher" },
  baue(svg, v) {
    this.v = v === "loecher" ? "loecher" : "wand";
    const k = this.v === "wand" ? "p14f" : "p14g";
    svg.innerHTML = `<defs>${RASTER(k + "-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g></g><g></g><g></g>`;
    [this.g1, this.g2, this.g3, this.g4] = svg.querySelectorAll("svg > g");
    if (this.v === "wand") {
      this.g1.innerHTML = `${NATUR.platte(70, 1850, 880, { tiefe: 120, dicke: 22 })}<rect x="174" y="74" width="1600" height="772"/>${rechteck(160, 60, 1600, 770, WEISS, 5)}<path fill="none" stroke="${INK}" stroke-width="3"/>`;
      this.netz = this.g1.lastElementChild;
    } else {
      const s = this.s = 4.3; this.o = [960, 190]; schiebe(this.g1, ...this.o); schiebe(this.g2, ...this.o);
      this.loch = []; for (let l = 0; l < 3; l++) for (let r = 0; r < 3; r++) this.loch.push([.75 + 2 * r, .75 + 2 * l]);
      const L = 1.35, P = (...q) => ecken(q.map(x => ipw(...x, s)));
      this.g1.innerHTML = kasten(0, 0, -16, 6.1, 6.1, 16, s, `url(#${k}-r)`, WEISS, WEISS, 5) + this.loch.map(([r, l]) => `<polygon points="${P([r, l, 0], [r + L, l, 0], [r + L, l + L, 0], [r, l + L, 0])}" fill="url(#${k}-r)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><polygon points="${P([r, l, 0], [r + L, l, 0], [r + L, l + .22, 0], [r + .22, l + .22, 0], [r + .22, l + L, 0], [r, l + L, 0])}"/>`).join("");
      this.g2.innerHTML = this.loch.map(([r, l], i) => `<clipPath id="p14g-c${i}"><path d="M${P([r, l + L, 0])}L${P([r + L, l + L, 0])}L${P([r + L, l, 0])}V-900H${ipw(r, l + L, 0, s)[0]}Z"/></clipPath><g clip-path="url(#p14g-c${i})"><g></g></g>`).join("");
      this.kerle = [...this.g2.querySelectorAll(":scope > g > g")];
    }
  },
  zeige(f) { this[this.v](f); },
  wand(f) {
    // [x, y, kommt, geht, Größe]
    const E = 999, L = [[560, 610, 6, 36, 1], [950, 610, 50, 118, 1], [360, 420, 54, E, .95], [1300, 610, 130, 190, 1], [690, 290, 134, E, 1.05], [1590, 400, 200, E, 1], [1060, 270, 204, E, .9]];
    const A = L.map(([x, y, a, b, g]) => { const hin = f >= a ? weg(f, a, 7) + feder(f, a + 4, 12, .22) : 0, fort = f >= b ? weg(f, b, 6) : 0; return [x, y, Math.max(hin * (1 - fort), 0), 165 * (g > 2 ? 1.75 : g), g]; }).filter(q => q[2] > .01);
    const punkt = (x, y) => { let X = x, Y = y; for (const [cx, cy, a, R] of A) { const d = ((x - cx) ** 2 + (y - cy) ** 2) / (R * R); if (d < 1) { const w = (1 - d) ** 2 * a; X += ((x - cx) * .75 - .16 * R) * w; Y += ((y - cy) * .75 - .24 * R) * w; } } return `${r1(X)},${r1(Y)}`; };
    let d = "";
    for (let x = 260; x < 1760; x += 100) { d += `M${punkt(x, 60)}`; for (let y = 78; y <= 830; y += 24) d += `L${punkt(x, y)}`; }
    for (let y = 146; y < 830; y += 100) { d += `M${punkt(160, y)}`; for (let x = 184; x <= 1760; x += 24) d += `L${punkt(x, y)}`; d += `L1760,${y}`; }
    this.netz.setAttribute("d", d);
    setze(this.g2, A.map(([x, y, a, R]) => {
      const q = R * .86, c = a => [x + q * Math.cos(a), y + q * Math.sin(a)], p = c(-.45), e = c(Math.PI * .5 + .75), m = 1.3 - .28 * Math.min(a, 1);
      return a < .12 ? "" : `<path d="M${ecken([p])}A${r1(q)},${r1(q)} 0 0 1 ${ecken([e])}A${r1(q * m)},${r1(q * m)} 0 0 0 ${ecken([p])}Z" fill="url(#p14f-r)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
    }).join(""));
    const auf = L.find(q => f >= q[2] && f < q[2] + 9), zu = L.slice(0, 7).find(q => f >= q[3] && f < q[3] + 7 && q[3] !== E);
    setze(this.g3, auf && f > auf[2] + 2 ? strahlen(auf[0] - 20, auf[1] - 30, 150 * auf[4], 200 * auf[4], 7, Math.PI * .95, Math.PI * 1.85, 6) : "");
    // Figur
    const G = 3.35, Y = 905, sieht = (x, y) => ({ blick: 180, x, y: Y, g: G });
    // drückt mit beiden Händen gegen die Wand: Knie, Rumpf und Arme arbeiten, die Füße stehen
    const flach = (cx, a, b) => { const u = spanne(f, a, 10, b, 9), v = weich((f - b + 14) / 12), A = L.find(q => q[0] === cx), tief = 0 * A[2]; return { arme: [0, 1].map(i => ({ von: {}, nach: { zu: [cx + (i ? -1 : 1) * (22 + 5 * v) * G, 655 + 14 * v + tief], hand: "offen", lage: "hinten" }, t: u })), vor: .1 * u * v, huefte: [0, 2.4 * u * (1 - v * .4) + (v > .1 && v < 1 ? .5 * Math.sin(f * 1.6) : 0)], kopf: { neig: 0, dy: 1.5 * u * v } }; };
    const geh = { takt: 6, schritt: 26 }, blickt = { blick: 360, augen: "gross", brauen: "hoch", mund: "o" };
    const stand = spielt(f, { x: 560, y: Y, g: G, blick: 0, saat: 2 }, [[4, 8, { augen: "gross", brauen: "hoch", mund: "o", seh: [0, -.8] }], [12, 12, { blick: 180 }], [48, 10, { blick: 270, seh: [.6, -.2], brauen: "sorge" }], [59, 9, { blick: 90, brauen: "tief", mund: "gepresst", augen: "punkt" }], [66, "geh", 950, geh], [100, 8, { blick: 180 }], [129, 8, { blick: 90 }], [137, "geh", 1300, geh], [171, 8, { blick: 180 }], [202, 14, { ...blickt, seh: [.7, -.6] }], [218, 10, { seh: [-.8, -.6] }], [230, 14, { arme: [{ winkel: [26, 92], hand: "offen" }, { winkel: [26, 92], hand: "offen" }], augen: "punkt", brauen: "sorge", mund: "schief", seh: [0, 0], kopf: { neig: 6 } }]]);
    const dr = [[560, 24, 37], [950, 108, 119], [1300, 179, 191]].find(q => f >= q[1] - 1 && f <= q[2] + 10);
    setze(this.g4, mensch(dr && stand.blick > 150 && stand.blick < 200 ? { ...stand, ...flach(...dr) } : stand));
  },
  loecher(f) {
    const s = this.s, S = [[4, 6, 38], [1, 46, 82], [6, 50, 240], [3, 90, 126], [8, 94, 240], [2, 134, 170], [7, 138, 240], [0, 176, 240], [5, 180, 240], [4, 190, 240], [1, 194, 240], [3, 198, 240], [2, 202, 240]], schlag = [38, 82, 126, 170];
    const da = {};
    for (const [i, a, b] of S) if (f >= a && f < b + 8) da[i] = [f, a, b];
    this.kerle.forEach((g, i) => {
      const q = da[i]; zeig(g, !!q); if (!q) return;
      const [r, l] = this.loch[i], [, a, b] = q, getroffen = f >= b && b < 240, hoch = 40 * (weg(f, a, 7) + feder(f, a + 5, 10, .18)) * (1 - (getroffen ? weg(f, b, 5) : weg(f, b, 8)));
      const platt = getroffen ? 1 - .5 * weg(f, b, 3) : 1, lacht = f >= 208 && f < 240, h = 38 * platt, z = hoch - 40 + (lacht ? 5 * Math.abs(Math.sin((f + i * 4) * .4)) : 0);
      const E = .2, B = .95, w = B * 26.83;
      setze(g, kasten(r + E, l + E, z, B, B, h, s, "url(#p14g-r)", WEISS, WEISS, 5) + `<g transform="${ebene(r + E + B, l + E + B, z + h, s)}">${gesicht(w / 2, 12 * platt, 14, { zu: getroffen ? 1 : 0, brau: lacht ? null : .6, mund: getroffen ? "o" : lacht ? "lachen" : "froh", bx: f < 200 ? .5 * Math.sin(f * .2 + i) : 0, w: 1.4 })}</g>`);
    });
    // Hammer: Drehpunkt an der Hand rechts, holt aus und trifft
    const ziel = k => { const [r, l] = this.loch[S[k][0]], [x, y] = ipw(r + .67, l + .67, 34, s); return [x + this.o[0], y + this.o[1]]; };
    const orte = [[-20, ...[1500, 420]], ...[0, 1, 3, 5].map((k, j) => [schlag[j] - 22, ...ziel(k)]), [186, 1330, 330], [226, 1500, 420]];
    let x = 1500, y = 420; for (const [a, zx, zy] of orte) { const u = weg(f, a, 14); x = mische(x, zx, u); y = mische(y, zy, u); }
    const k = schlag.find(q => f >= q - 8 && f < q + 14); let w = 42;
    if (k !== undefined) w = f < k - 4 ? 42 + 16 * (f - k + 8) / 4 : f < k ? 58 * (1 - Math.pow((f - k + 4) / 4, 2)) : f < k + 4 ? 0 : 42 * weg(f, k + 4, 10);
    if (f >= 196 && f < 232) w += 7 * Math.sin(f * 1.3);
    const PX = x + 400, PY = y + 40, runter = f >= 196 ? 26 * weg(f, 196, 14) - 26 * weg(f, 228, 14) : 0, tr = k !== undefined && f >= k && f < k + 8;
    const hm = `translate(${r1(PX)} ${r1(PY + runter)}) rotate(${r1(w)})`, hand = handZeichnen({ haltung: "griff", ansicht: "flaeche", an: "griff", x: 0, y: 0, g: .52, strich: 5, vor: [0, 1, 2, 3, "daumen"], arm: 3200 });
    setze(this.g3, `<g transform="${hm}">${hand.ganz}${rechteck(-400, -19, 480, 38, WEISS, 5)}${rechteck(-470, -118, 124, 212, WEISS, 5)}<rect x="-470" y="-118" width="34" height="212" fill="url(#p14g-r)" stroke="${INK}" stroke-width="3.5"/>${strich("M-470,-84h124M-470,60h124", 3.5)}${hand.vorn}</g>`);
    setze(this.g4, "" + (tr ? strahlen(x, y - 10, 90, 150, 9, Math.PI * .9, Math.PI * 2.1, 6) : ""));
  }
};

/* ---- 113 Ideen als Popcorn ------------------------------------------------ */
const korn = (g, farbe = WEISS, i = 0) => {
  const n = 5 + Math.floor(3 * zufall(i * 3 + 1)), R = 40; let d = "", e = [];
  for (let j = 0; j < n; j++) { const a = j * PI2 / n + i, q = R * (.72 + .46 * zufall(j + 9 * i)); e.push([q * Math.cos(a), q * Math.sin(a)]); }
  d = `M${ecken([e[0]])}` + e.map((_, j) => { const b = e[(j + 1) % n], r = Math.hypot(b[0] - e[j][0], b[1] - e[j][1]) * (.51 + .06 * zufall(j + 4 * i)); return `A${r1(r)},${r1(r)} 0 0 1 ${ecken([b])}`; }).join("");
  return `<g transform="scale(${r1(g * 10) / 10})"><path d="${d}Z" fill="${farbe}" stroke="${INK}" stroke-width="${r1(6 / g)}" stroke-linejoin="round"/><path d="M-20,2q0,-16 15,-18M4,8q12,2 16,-9M-9,18q5,5 11,3" fill="none" stroke="${INK}" stroke-width="${r1(4.5 / g)}" stroke-linecap="round"/></g>`;
};
const popcorn = {
  n: 392,
  baue(svg) {
    this.B = 846;
    svg.innerHTML = `<defs>${RASTER("p14c-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${NATUR.platte(190, 1780, 850, { tiefe: 96, dicke: 20 })}<g>${"<g></g>".repeat(54)}</g><g></g><g></g><g></g><g></g>`;
    [this.pop, this.topf, this.deckel, this.liegt, this.fig] = svg.querySelectorAll("svg > g");
    this.topf.innerHTML = `${rechteck(310, 790, 470, 60, WEISS, 5)}<rect x="310" y="790" width="60" height="60" fill="url(#p14c-r)" stroke="${INK}" stroke-width="3.5"/><circle cx="700" cy="820" r="12"/><circle cx="650" cy="820" r="12"/>${strich("M400,781h290", 9)}
      ${[-1, 1].map(q => { const x = 545 + q * 215; return `<path d="M${x},590h${q * 54}v62h${-q * 54}" fill="none" stroke="${INK}" stroke-width="22" stroke-linejoin="round"/><path d="M${x},590h${q * 54}v62h${-q * 54}" fill="none" stroke="${WEISS}" stroke-width="12" stroke-linejoin="round"/>`; }).join("")}${rechteck(330, 540, 430, 236, INK, 5)}${strich("M356,574V752M378,574V700", 5, ' stroke-linecap="round"').replaceAll(INK, WEISS)}${rechteck(314, 524, 462, 34, WEISS, 5)}`;
    this.deckel.innerHTML = `${rechteck(-40, -96, 80, 34, WEISS, 5)}${rechteck(-12, -66, 24, 22, WEISS, 5)}<path d="M-222,0L-180,-46H180L222,0Z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-184,-12L-164,-32H-60" fill="none" stroke="${WEISS}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    this.k = [...this.pop.children].map((g, i) => { g.innerHTML = korn(.8 + .4 * zufall(i + 5), WEISS, i); const r = zufall(i + 60) - .5; return { ab: 62 + i * 1.05, vx: r * 30, vy: -30 - 14 * zufall(i + 80), x: 545 + 300 * (zufall(i + 12) - .5), yb: 786 + 40 * zufall(i + 33), weg: 128 + 44 * zufall(i + 70) }; });
  },
  /* Ein Korn verpufft: Es wird klein, drei Wölkchen aus Strichen bleiben kurz stehen */
  puff: (x, y, r, t) => t < 0 || t > 10 ? "" : strahlen(x, y, r * (.5 + .05 * t), r * (.8 + .07 * t), 7, .2, PI2 + .2 - PI2 / 7, 5),
  zeige(f) {
    const B = this.B;
    // unter dem Deckel ploppt es erst einzeln, dann hebt er ab
    let dy = 0, dw = 0, stoss = null;
    for (const [a, h, w] of [[8, 20, 4], [22, 30, -6], [33, 40, 6], [42, 52, -8], [50, 70, 9]]) { const t = f - a; if (t >= 0 && t < 10) { dy = 4 * h * (t / 10) * (1 - t / 10); dw = w * Math.sin(Math.PI * t / 10); } if (t >= 0 && t < 7) stoss = w; }
    let dx = 0; const t0 = f - 60; if (t0 >= 0) { dy = 34 * t0 - .30 * t0 * t0; dx = 3.4 * t0; dw = 7 * t0; } zeig(this.deckel, t0 < 40);
    schiebe(this.deckel, 545 + dx, 522 - dy, ` rotate(${r1(dw)})`);
    schiebe(this.topf, f < 116 ? 3 * Math.sin(f * 2.1) * anteil(f, 6, 40) * (1 - anteil(f, 104, 12)) : 0, 0);
    let s = stoss !== null && f < 60 ? strahlen(545 + stoss * 12, 505, 40, 84, 4, Math.PI * 1.2, Math.PI * 1.8, 6) : "";
    // die kleinen Körner fallen auf die Platte, bleiben kurz liegen und verpuffen eins nach dem anderen
    this.k.forEach((k, i) => {
      const g = this.pop.children[i], T = (-k.vy + Math.sqrt(k.vy * k.vy + 3.4 * (k.yb - 560))) / 1.7, t = f - k.ab, lx = k.x + k.vx * T, auf = lx > 230 && lx < 1740, tt = auf ? Math.min(t, T) : t, x = k.x + k.vx * tt, y = 560 + k.vy * tt + .85 * tt * tt, p = f - Math.max(k.weg, k.ab + T + 6), gr = auf ? 1 - weich(p / 6) : 1;
      zeig(g, t > 0 && y < 1200 && y > -200 && gr > .04); schiebe(g, x, y, ` rotate(${r1(tt * k.vx * .8)}) scale(${gr.toFixed(3)})`);
      if (auf && t > T && i % 2 === 0 && (lx < 280 || lx > 810)) s += this.puff(x, y, 46, p - 3);
    });
    // drei große Körner bleiben: Zwei verpuffen beim Prüfen, das grüne trägt
    const R = [[1500, 92, 1.8, 0], [1250, 84, 1.7, 0], [985, 76, 2.1, 1]], G = 2.9, TIPP = [174, 224], SPR = 256, LAUF = 300, KN = 46;
    const x3 = R[2][0], gruenGang = MENSCH.gang(f, { von: x3, bis: x3 + 1180, y: B, ab: LAUF, g: 3.4, takt: 7, schritt: 30 }), steigt = weich((f - LAUF + 26) / 14), unterwegs = f >= LAUF, gx = unterwegs ? gruenGang.x : x3, wipp = unterwegs ? 3 * gruenGang.huefte[1] || 0 : 0;
    let oben = 0;
    R.forEach(([x, a, g, gruen], i) => {
      const u = anteil(f, a, 26); if (u <= 0) return;
      const p = gruen ? -1 : f - TIPP[i], gr = gruen ? 1 : 1 - weich(p / 7), px = u < 1 ? mische(545, x, u) : gruen ? gx : x, hy = 34 * g, fed = u >= 1 ? feder(f, a + 26, 10, .14) : 0, last = gruen ? .1 * weg(f, SPR + 22, 4) - .1 * weg(f, SPR + 28, 10) : 0, sy = (1 - fed - last) * gr, sx = (1 + fed + last) * gr, hub = gruen ? KN * steigt : 0;
      const py = u < 1 ? mische(480, B - hy, u) - 4 * 330 * u * (1 - u) : B - hub - hy * sy + wipp;
      if (gruen) oben = B - hub - 2 * hy * sy + 10 + wipp;
      if (!gruen) s += this.puff(x, B - hy, hy * 1.3, p - 2); if (gr < .03) return;
      if (gruen && steigt > .02) { const an = [0, 1].map(j => unterwegs ? { fuss: [gruenGang.beine[j].fuss[0] + (j ? 12 : -12), gruenGang.beine[j].fuss[1]], w: gruenGang.beine[j].winkel } : { fuss: [px + (j ? 32 : -32), B], w: 0 }); s += [1, 0].map(j => wesenbein([px + (j ? 24 : -24), py + hy * .62], an[j].fuss, { dir: unterwegs ? 1 : 0, winkel: an[j].w, seite: j ? 1 : -1, l: 38, w: 24 })).join(""); }
      s += `<g transform="translate(${r1(px)} ${r1(py)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) rotate(${r1(u < 1 ? 300 * (1 - u) : 0)})">${korn(g, gruen ? GRUEN : WEISS, i + 1.3)}</g>`;
    });
    setze(this.liegt, s);
    // die Figur kommt von rechts, stupst Korn für Korn mit dem Fuß an und springt auf das grüne
    const tippt = a => { const t = spanne(f, a - 12, 9, a + 1, 9); return t; }, H1 = R[0][0] + 128, H2 = R[1][0] + 122, H3 = x3 + 205;
    let p;
    const heran = spielt(f, { x: 2030, y: B, g: G, blick: 270, saat: 3, seh: [-.2, .5] }, [[118, "geh", H1, { takt: 8, schritt: 26, arme: null }], [TIPP[0] + 1, 6, { augen: "gross", brauen: "hoch", mund: "o", lehne: -5 }], [TIPP[0] + 16, 8, { augen: "punkt", brauen: "keine", mund: "gerade", lehne: 0 }], [TIPP[0] + 19, "geh", H2, { takt: 7, schritt: 27 }], [TIPP[1] + 1, 6, { augen: "gross", brauen: "sorge", mund: "schief", lehne: -4 }], [TIPP[1] + 13, 7, { augen: "punkt", brauen: "keine", mund: "gerade", lehne: 0 }], [TIPP[1] + 14, "geh", H3, { takt: 7, schritt: 26 }]]);
    if (f < SPR) {
      p = heran; const i = f < 200 ? 0 : 1, t = tippt(TIPP[i]), kx = R[i][0] + 34 * R[i][2] * .8;
      if (t > .01 && f >= TIPP[i] - 12) { const nah = heran.beine[1].fuss; p = { ...heran, lehne: (heran.lehne || 0) - 5 * t, kopf: { neig: 10 * t }, beine: [heran.beine[0], { fuss: [mische(nah[0], kx + 14, t), mische(nah[1], B - 40, t)], winkel: -24 * t }], arme: [{ winkel: [18 * t, 20 * t] }, { winkel: [-22 * t, 16 * t] }] }; }
    } else {
      const u = klemme((f - SPR) / 34, 0, 1), sp = MENSCH.sprung(u, 15, { x: H3, y: B, g: G, blick: 270, weit: x3 - H3 }), v = weich((u - .34) / .4), h = oben - B; const st = { x: gx, y: oben, g: G, blick: 0 };
      p = u < 1 ? { ...sp, y: sp.y + h * v, beine: sp.beine.map(q => ({ ...q, fuss: [q.fuss[0], q.fuss[1] + h * v] })), mund: u > .3 ? "o" : "gepresst", augen: u > .3 ? "gross" : "punkt" } : null;
      if (!p) { const an = { x: gx, y: oben, g: G, blick: 270, arme: HAENGT }, stolz = { ...an, blick: 360, arme: [{ winkel: [44, 96], hand: "faust" }, { winkel: [44, 96], hand: "faust" }], mund: "laecheln", augen: "froh" }, reitet = { ...an, blick: 450, arme: [{ winkel: [70 + 9 * Math.sin(f * .4), 20], hand: "offen" }, { winkel: [70 - 9 * Math.sin(f * .4), 20], hand: "offen" }], lehne: 3 * Math.sin(f * .45), mund: "lachen", augen: "froh" }; for (const q of [an, stolz, reitet]) q.beine = fussstand(q); p = f < LAUF - 4 ? wechsel(an, { ...stolz }, (f - SPR - 34) / 9) : wechsel(stolz, reitet, (f - LAUF + 4) / 14); }
    }
    zeig(this.fig, f >= 116); if (f >= 116) setze(this.fig, mensch({ saat: 3, lid: MENSCH.lid(f, 3), ...p }));
  }
};

/* ---- 115 Sprungturm Startseite -------------------------------------------- */
const turm = {
  n: 330,
  baue(svg) {
    const SP = this.SP = 36, OB = this.OB = -28 * SP, N = 3, ST = 326, LX = this.LX = 700; let s = NATUR.platte(300, 1040, 0, { tiefe: 64, dicke: 18 }), m = "";
    for (let i = 0; i < N; i++) {
      const y = -ST * i - 316, li = i % 2 === 0, b = 420 - 30 * i, x = li ? LX - 108 - b : LX + 108, z = 3 + (i % 2);
      m += rechteck(li ? LX - 108 : LX + 76, y + 24, 32, 18, WEISS, 5) + `<rect x="${x + 11}" y="${y + 11}" width="${b}" height="${62 * z}"/>` + rechteck(x, y, b, 62 * z, WEISS, 5);
      for (let j = 0; j < z; j++) m += (j ? strich(`M${x},${y + 62 * j}h${b}`, 3.5) : `<rect x="${x + 2.5}" y="${y + 2.5}" width="${b - 5}" height="57" fill="url(#p14s-r)"/>`) + strich(`M${x + 30},${y + 31 + 62 * j}h${Math.round((b - 130) * (.6 + .4 * zufall(i * 5 + j)))}`, 9) + strich(`M${x + b - 52},${y + 19 + 62 * j}l12,12l-12,12`, 5);
    }
    // oben: Podest mit Oberseite, Schild mit dem Pfeil zurück, das Brett federt für sich
    m += `${rechteck(LX - 176, OB - 300, 16, 296, WEISS, 5)}<rect x="${LX - 349}" y="${OB - 419}" width="260" height="150"/>${rechteck(LX - 360, OB - 430, 260, 150, GRUEN, 5)}${strich(`M${LX - 174},${OB - 314}v-52h-106M${LX - 242},${OB - 404}l-38,38l38,38`, 13)}<g></g>${NATUR.platte(LX - 210, LX + 130, OB, { tiefe: 56, dicke: 20 })}`;
    svg.innerHTML = `<defs>${RASTER("p14s-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g>${s}${m}${NATUR.leiter(LX, 6, OB - 150, { breit: 74, sprosse: SP, dicke: 13 })}</g><g></g><g></g><g></g>`;
    [this.fern, this.t, this.fig, this.becken, this.spritz] = svg.querySelectorAll("svg > g");
    this.brett = this.t.querySelector("g");
    // kleine Fenster in der Ferne geben das Tempo an
    this.fern.innerHTML = [...Array(10)].map((_, i) => { const x = i % 2 ? 1560 + 170 * zufall(i) : 40 + 90 * zufall(i), y = -i * 155 + 300; return `<rect x="${r1(x)}" y="${y}" width="150" height="100" fill="none" stroke="${INK}" stroke-width="3"/><path d="M${r1(x)},${y + 20}h150M${r1(x + 18)},${y + 45}h90M${r1(x + 18)},${y + 66}h60" stroke="${INK}" stroke-width="3"/>`; }).join("");
  },
  zeige(f) {
    const { OB, SP, LX } = this, G = 2.9, AUF = 118, SPR = 246, EIN = 280, BX = LX + 410, PX = BX + 130, WL = -84;
    let p, x, y, rot = 0, da = true;
    // das Brett biegt sich unter der Figur, wenn sie zweimal wippt
    const wipp = f < SPR ? 30 * Math.sin(anteil(f, 210, SPR - 210) * PI2 * 1.5) * anteil(f, 210, 12) : 26 * Math.exp(-(f - SPR) / 9) * Math.cos((f - SPR) * .9), auf = f >= 200 ? 1 : 0;
    if (f < AUF) {
      const hoch = -OB * weich((f - 8) / (AUF - 8)) * .35 + -OB * .65 * anteil(f, 8, AUF - 8);
      p = { ...MENSCH.leiter(hoch, { x: LX, y: 0, sprosse: SP, g: G, breit: 74 / G, blick: 180 }), g: G }; p.arme = p.arme.map(q => ({ ...q, zu: [q.zu[0], Math.max(q.zu[1], OB - 148)] })); x = LX; y = p.y;
    } else {
      p = spielt(f, { x: LX, y: OB, g: G, blick: 180, saat: 4, arme: [0, 1].map(i => ({ zu: [LX + (i ? -1 : 1) * 74, OB - 148], hand: "faust", lage: "hinten" })), beine: [0, 1].map(i => ({ fuss: [LX + (i ? -1 : 1) * 8 * G, OB] })) },
        [[AUF, 16, { blick: 315, arme: HAENGT, seh: [-.5, -.8], kopf: { neig: -8 }, augen: "gross", brauen: "hoch", mund: "o" }], [AUF + 30, 14, { blick: 360, arme: [{ winkel: [26, 92], hand: "offen" }, { winkel: [26, 92], hand: "offen" }], seh: [0, 0], kopf: { neig: 6 }, augen: "punkt", brauen: "sorge", mund: "schief" }], [AUF + 52, 10, { blick: 450, arme: HAENGT, kopf: { neig: 0 }, brauen: "keine", mund: "gerade" }], [AUF + 60, "geh", BX - 40, { takt: 6, schritt: 21 }]]);
      x = p.x; y = p.y;
      if (f >= 206 && f < SPR) { const k = weich((f - 206) / 8), v = Math.max(0, wipp / 30); p = { ...p, y: OB + wipp * .8, beine: p.beine.map(q => ({ ...q, fuss: [q.fuss[0], q.fuss[1] + wipp * .8] })), huefte: [-1.5 * v, 5.5 * v * k], lehne: 10 * v, arme: [0, 1].map(i => ({ winkel: [mische(6, 60 - 100 * v, k), 14], hand: "offen" })), mund: "gepresst" }; }
      else if (f >= SPR) {
        // Kopfsprung: Arme voraus, der Körper streckt sich und dreht über den Scheitel
        const u = anteil(f, SPR, EIN - SPR), px = mische(BX - 40, PX, u), py = OB - 230 * 4 * .5 * u * (1 - u) * (1 - u) + (WL + 330 - OB) * u * u * u, k = weich((f - SPR) / 8);
        rot = 168 * weich((f - SPR - 4) / 20); da = u < 1;
        p = { x: 0, y: 0, g: G, blick: 90, saat: 4, arme: [{ winkel: [mische(-30, 172, k), 4], hand: "offen" }, { winkel: [mische(-30, 166, k), 4], hand: "offen" }], beine: [{ winkel: [mische(20, -6, k), 6], fusswinkel: 50 * k }, { winkel: [mische(30, 4, k), 10], fusswinkel: 50 * k }], mund: "gepresst", augen: "kneifen", kopf: { neig: -6 } }; x = px; y = py;
      }
    }
    if (f >= EIN + 16) { da = true; rot = 0; const u = weich((f - EIN - 16) / 12), yy = WL + mische(100, 46, u) * G + 5 * Math.sin(f * .16), r = .5 * Math.sin(f * .2); x = PX; y = yy; p = { x: PX, y: yy, g: G, blick: 0, saat: 4, arme: [{ winkel: [70 + 10 * r, 20], hand: "offen" }, { winkel: [70 - 10 * r, 20], hand: "offen" }], mund: u < .8 ? "o" : "schief", brauen: "sorge", augen: u < .5 ? "zu" : "punkt" }; }
    // die Kamera hält die Figur im Bild
    const cy = f < AUF + 4 ? Math.min(y - 200, -330) : f < SPR + 4 ? OB - 200 : f < EIN ? Math.min(mische(OB - 200, y - 200, weich((f - SPR - 4) / 10)), -330) : -330, cam = 520 - cy;
    schiebe(this.t, 0, cam); schiebe(this.fern, 0, cam * .5 - 60); schiebe(this.fig, 0, cam); schiebe(this.becken, 0, cam); schiebe(this.spritz, 0, cam);
    const bx = LX + 96, by = OB - 16, bg = f >= 200 ? wipp : 0;
    setze(this.brett, `<path d="M${bx},${by}Q${bx + 220},${by} ${bx + 400},${r1(by + bg)}l14,24Q${bx + 220},${by + 26} ${bx},${by + 26}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${bx + 414},${r1(by + bg + 24)}v14Q${bx + 220},${by + 40} ${bx},${by + 40}v-14Q${bx + 220},${by + 26} ${bx + 414},${r1(by + bg + 24)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`);
    zeig(this.fig, da); if (da) setze(this.fig, rot ? `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)} 0 ${-40 * G})">${mensch({ ...p })}</g>` : mensch(p));
    // Becken: Vorderwand mit dem Haus, dahinter das Wasser; wer darin ist, verschwindet unter der Oberfläche
    const nah = cam < 1750; zeig(this.becken, nah); if (!nah) { setze(this.spritz, ""); return; }
    const ein = f >= EIN ? 16 * Math.exp(-(f - EIN) / 14) : 0;
    setze(this.becken, NATUR.wasser("p14s-w", f, { oben: WL, unten: 20, links: 1086, rechts: 1744, welle: 5 + ein, laenge: 150 }) + rechteck(1060, WL - 34, 26, 90, WEISS, 5) + rechteck(1744, WL - 34, 26, 90, WEISS, 5) + `<rect x="1072" y="12" width="710" height="170"/>${rechteck(1060, 0, 710, 170, WEISS, 5)}<path d="M1110,86L1162,40L1214,86M1126,74V126H1198V74" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${strich("M1260,62h330M1260,100h430", 9)}`);
    const t = f - EIN; let sz = "";
    if (t >= 0 && t < 30) for (let i = 0; i < 14; i++) { const vx = (i - 6.5) * 2.2, vy = -23 + 1.4 * Math.abs(i - 6.5) - 5 * zufall(i), px = PX + vx * t, py = WL + vy * t + 1.1 * t * t; if (py < WL + 4) sz += `<path d="M${r1(px)},${r1(py - 13)}q-11,15 0,20q11,-5 0,-20Z" fill="${WEISS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`; }
    setze(this.spritz, sz);
  }
};

/* ---- 116 Website auf Diät -------------------------------------------------- */
const diaet = {
  n: 280,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p14d-r")}<clipPath id="p14d-l"><rect width="1920" height="${H}"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${NATUR.platte(50, 1870, 856, { tiefe: 60, dicke: 18 })}<g></g><g></g><g clip-path="url(#p14d-l)"><g></g></g><g></g>`;
    const g = [...svg.querySelectorAll("svg > g")]; [this.leitung, this.last] = g; this.schnitt = svg.querySelector('clipPath rect'); this.seite = g[2].firstChild; this.telefon = g[3];
    const bild = `<circle cx="34" cy="-22" r="11" fill="none" stroke="${INK}" stroke-width="5"/>${strich("M-62,42L-20,-14L12,24L28,6L62,42", 6)}`;
    this.stueck = [
      rechteck(-90, -60, 180, 120, "url(#p14d-r)", 5) + `<path d="M-26,-34L38,0L-26,34Z" fill="${WEISS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
      rechteck(-66, -46, 132, 92, WEISS, 5) + bild, rechteck(-80, -34, 160, 68, WEISS, 5) + strich("M-58,-10h70M-58,12h48", 7) + kreuz(52, 0, 24, 6),
      rechteck(-50, -50, 100, 100, WEISS, 5) + [[-20, -18], [18, -24], [22, 14], [-14, 20], [2, -2]].map(q => rechteck(q[0] - 7, q[1] - 7, 14, 14, INK, 0)).join(""),
      rechteck(-62, -52, 124, 104, WEISS, 5) + `<path d="M-40,34v-30h20v30ZM-10,34v-56h20v56ZM20,34v-42h20v42Z" fill="url(#p14d-r)" stroke="${INK}" stroke-width="4"/>`];
  },
  zeige(f) {
    const B = 850, WURF = [84, 100, 116, 132, 148], RX = 1180, RY = 742, rh = 44;
    // Umfang: jede abgeworfene Last macht die Seite schmaler
    let d = 1; for (const a of WURF) d -= weg(f, a + 3, 9) / 5;
    const auf = weg(f, 150, 14), b = mische(150, 640, d) - 26 * auf, h = mische(104, 520, d) - 26 * auf, L = mische(40, 84, d), bauch = 78 * d;
    // die Seite geht bis zur Leitung, stößt mit dem Bauch an, geht einen Schritt zurück und wirft Stück für Stück hinter sich
    const HALT = 690, AN = 772, PO = [[-.21, .72], [.2, .52], [.24, .8], [-.02, .5], [-.26, .46]], lid = [34, 74, 122, 160].some(q => f >= q && f < q + 4) ? 1 : 0, durch = f >= 176;
    const kom = { von: -420, bis: AN, y: B, ab: 0, L: 84, takt: 7, schritt: 46 }, r = wesengang(f, kom), zur = wesengang(f, { von: AN, bis: HALT, y: B, ab: 60, L: 84, takt: 7, schritt: 32 });
    const k = WURF.findIndex(a => f >= a - 7 && f < a + 10), los = 170, sl = weich((f - 160) / 12);
    let l = f < 60 ? r : f < 76 ? { ...zur, dir: 0 } : { x: HALT, y: B, dir: 0, hub: [0, 0], arme: [{ ab: [12, 14] }, { ab: [12, 14] }] }, m = { seh: [1, 0], mund: "froh", lid };
    const stoss = f >= r.dauer - 4 && f < 80 ? feder(f, r.dauer - 4, 14, 1) : 0; l = { ...l, kipp: (l.kipp || 0) - 5 * stoss, bauch: bauch * (1 - .3 * stoss) };
    if (f >= r.dauer - 4) m = f < 62 ? { seh: [.9, .2], augen: "kneifen", mund: "o", brau: -1 } : f < 82 ? { seh: [0, 1], mund: "welle", brau: -1, lid } : { seh: [-.7, .2], mund: "gepresst", brau: .8, lid };
    // Wurf: Die Hand fasst das Stück, der Körper holt aus und dreht mit
    const wurf = k >= 0 ? spanne(f, WURF[k] - 7, 6, WURF[k] + 1, 9) : 0, hand = k >= 0 ? (PO[k][0] < 0 ? 0 : 1) : 0;
    if (k >= 0) { l.kipp += 6 * weich((f - WURF[k] + 7) / 6) - 13 * weich((f - WURF[k]) / 4) + 7 * weich((f - WURF[k] - 3) / 7); l.biege = -5 * wurf; }
    if (f >= 154) m = { seh: [f < los ? 0 : 1, 0], mund: "lachen", lid };
    const lauf = wesengang(f, { von: HALT, bis: RX + 60, y: B, ab: los, L: mische(62, 40, 1), takt: 4, schritt: 62, lauf: true, weit: 14 });
    if (f >= los) { l = { ...lauf, bauch: 0 }; const u = weich((f - 180) / 8); l.y = B - 26 * u; l.beine = l.beine.map(q => ({ ...q, fuss: [q.fuss[0], q.fuss[1] - 26 * u] })); l.kipp = mische(l.kipp, 34, u); }
    zeig(this.seite, f < los + lauf.dauer); this.schnitt.setAttribute('width', f >= los + 4 ? 1182 : W);
    if (f < los + lauf.dauer) {
      const w = blattwesen({ b, h, L, w: mische(17, 28, d), armlang: mische(24, 74, d), auge: mische(46, 112, d), gesicht: mische(56, 118, d), ...l, miene: m, stand: b * .2,
        arme: [0, 1].map(i => { const a = l.arme?.[i] || {}; if (k < 0 || i !== hand) return a; const O = [PO[k][0] * b * 1.18, h * (mische(.86, PO[k][1], Math.min(d * 1.5, 1)) + .06)]; return f < WURF[k] ? { von: a, nach: { an: O, lage: "vorn", hand: "offen" }, t: weich((f - WURF[k] + 7) / 6), lage: "vorn", hand: "offen" } : { von: { ab: [i ? 10 : 118, 20], hand: "offen", lage: "vorn" }, nach: a, t: weich((f - WURF[k] - 2) / 8) }; }),
        inhalt: (P, win) => { const kk = Math.min(46, h * .24), bx = v => b / 2 + bauch * 4 * (1 - v / h) * (v / h) * (l.bauch ? 1 : 0); let s = strich("M" + [-1, -.5, 0, .5, 1].map(t => P(t * b / 2, kk).map(r1).join(",")).join("L"), 3.5) + zeile(P, -b / 2 + 16, 0, kk / 2, 4); const X = P(b / 2 - kk * .55, kk / 2); s += kreuz(X[0], X[1], kk * .36, 4);
          return s + this.stueck.map((q, i) => { if (f >= WURF[i]) return ""; const v = h * (mische(.86, PO[i][1], Math.min(d * 1.5, 1)) + .06), [cx, cy] = P(PO[i][0] * b * .9, v); return `<g transform="translate(${r1(cx)} ${r1(cy)}) rotate(${r1(win(v))}) scale(${mische(.75, 1, d).toFixed(3)})">${q}</g>`; }).join(""); } });
      setze(this.seite, w.svg);
    }
    // Ballast fliegt nach hinten und stapelt sich
    const Z = [[190, 0, -4], [330, 0, 8], [250, 104, -9], [420, 0, 14], [120, 114, 10]], HOE = [60, 46, 34, 50, 52];
    setze(this.last, this.stueck.map((q, i) => { const u = anteil(f, WURF[i], 18); if (u <= 0) return ""; const zy = B - HOE[i] - Z[i][1], fall = u >= 1 ? Math.abs(feder(f, WURF[i] + 18, 9, 16)) : 0; return `<g transform="translate(${r1(mische(HALT + PO[i][0] * 560, Z[i][0], u))} ${r1(mische(B - 62 - 520 + 520 * PO[i][1], zy, u) - 4 * 260 * u * (1 - u) - fall)}) rotate(${r1(mische(0, Z[i][2] - 360, u))})">${q}</g>`; }).join("") + WURF.map((a, i) => f >= a + 18 && f < a + 26 ? strahlen(Z[i][0], B - Z[i][1] - 6, 106, 142, 2, Math.PI * 1.05, Math.PI * 1.95, 5) : "").join(""));
    // Leitung mit wandernder Beule, dahinter das Telefon
    const u = anteil(f, 192, 32), beule = q => durch && u > 0 && u < 1 ? 46 * Math.exp(-(((q - mische(RX, 1580, u)) / 46) ** 2)) : 0;
    let o1 = "", u1 = ""; for (let q = RX; q <= 1590; q += 10) { o1 += `L${q},${r1(RY - rh - beule(q))}`; u1 = `L${q},${r1(RY + rh + beule(q))}` + u1; }
    setze(this.leitung, `<path d="M${o1.slice(1)}${u1}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><path d="M${RX},${RY + 12}${u1.split("L").slice(1).reverse().map(q => "L" + q).join("")}L1590,${RY + 12}Z" fill="url(#p14d-r)" stroke="${INK}" stroke-width="3"/>${rechteck(RX - 12, RY - rh - 16, 34, 2 * rh + 32, WEISS, 5)}${rechteck(1310, RY - rh - 9, 22, 2 * rh + 18, WEISS, 5)}${rechteck(1450, RY - rh - 9, 22, 2 * rh + 18, WEISS, 5)}${strich(`M1320,${RY + rh + 10}V${B}M1460,${RY + rh + 10}V${B}`, 7)}`);
    const da = f >= 220, w = da ? feder(f, 220, 12, 9) : 0;
    setze(this.telefon, `<g transform="rotate(${r1(w)} 1690 ${B})"><rect x="1592" y="462" width="220" height="400"/>${rechteck(1580, 450, 220, 400, WEISS, 5)}${rechteck(1600, 494, 180, 300, da ? GRUEN : WEISS, 4)}${strich("M1660,472h60", 5)}<circle cx="1690" cy="822" r="13" fill="none" stroke="${INK}" stroke-width="5"/>${da ? `<g transform="translate(1690 ${r1(632 + 0)}) scale(${(.4 + .6 * weg(f, 220, 8)).toFixed(3)})">${rechteck(-66, -84, 132, 150, WEISS, 5)}${strich("M-66,-54H66M-50,-69h64", 5)}${gesicht(0, -20, 50, { mund: "lachen", zu: [240, 256].some(q => f >= q && f < q + 4) ? 1 : 0 })}</g>${haken(1690, 746, 50, 12)}` : [0, 1, 2].map(i => { const a = Math.floor(f / 10) % 3 === i; return rechteck(1640 + 40 * i - (a ? 2 : 0), 636 - (a ? 8 : 0), 20, 20, a ? INK : WEISS, 5); }).join("")}</g>` + (da && f < 234 ? strahlen(1690, 640, 236, 290, 7, Math.PI * 1.1, Math.PI * 1.9, 6) : ""));
  }
};

/* ---- 117 Tür nur für Mäuse -------------------------------------------------- */
const maustuer = {
  n: 322,
  baue(svg) {
    const B = this.B = 850;
    svg.innerHTML = `<defs>${RASTER("p14e-r")}<clipPath id="p14e-t"><rect x="980" y="330" width="360" height="${B - 356}"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${NATUR.platte(40, 1880, 852, { tiefe: 86, dicke: 20 })}
      <rect x="774" y="104" width="800" height="${B - 122}"/>${rechteck(760, 90, 800, B - 116, WEISS, 5)}${strich(`M760,160H1560`, 3.5)}
      ${rechteck(800, 340, 130, 130, WEISS, 4)}<polygon points="${ZEIGER}" transform="translate(838 356) scale(.6)" fill="${WEISS}" stroke="${INK}" stroke-width="10"/>
      ${rechteck(1400, 340, 110, 180, WEISS, 4)}${strich("M1455,340v180M1400,430h110", 3.5)}
      <rect x="980" y="330" width="360" height="${B - 356}" fill="${INK}"/><path d="M1040,${B - 90}H1280M1040,336V${B - 90}L986,${B - 32}M1280,336V${B - 90}L1334,${B - 32}" fill="none" stroke="${WEISS}" stroke-width="3"/>
      <g clip-path="url(#p14e-t)"><g></g></g><g clip-path="url(#p14e-t)"><g></g></g><rect x="980" y="330" width="360" height="${B - 356}" fill="none" stroke="${INK}" stroke-width="5"/><g></g><g></g><g></g>`;
    const g = [...svg.querySelectorAll("svg > g")]; [this.innen, this.tuer] = [g[0].firstChild, g[1].firstChild]; [this.auge, this.maus, this.tast] = g.slice(2);
  },
  /* Zeiger mit Armen und Beinen; l kommt aus wesengang oder steht still */
  zeichneMaus(l, m, k = 1) {
    const [hx, hy] = l.hub || [0, 0], x = l.x + hx, y = l.y - 74 + hy, o = `translate(${r1(x)} ${r1(y)}) rotate(${r1(l.kipp || 0)})`, F = i => l.beine?.[i] || { fuss: [l.x + (i ? 26 : -26), l.y] }, S = [[x - 56, y - 88], [x + 66, y - 78]], c = l.arme?.map(a => a.ab[0]) || [14, 14];
    const arm = i => { const q = i ? 1 : -1, A = c[i] * Math.PI / 180, Z = (c[i] + 24) * Math.PI / 180; return wesenarm(S[i], [S[i][0] + q * 36 * (Math.sin(A) + Math.sin(Z)), S[i][1] + 36 * (Math.cos(A) + Math.cos(Z))], { seite: q, l: 38, w: 21 }); };
    return `<g transform="translate(${r1(l.x)} ${r1(l.y)}) scale(${k}) translate(${r1(-l.x)} ${r1(-l.y)})">${arm(0)}${arm(1)}${[0, 1].map(i => wesenbein([x + (i ? 24 : -20), y - 8], F(i).fuss, { dir: l.dir || 0, winkel: F(i).winkel || 0, seite: i ? 1 : -1, l: 40, w: 25 })).join("")}<g transform="${o} translate(-54 -262) scale(1.75)"><polygon points="${ZEIGER}" fill="${WEISS}" stroke="${INK}" stroke-width="2.9" stroke-linejoin="round"/></g><g transform="${o} translate(-8 -124)">${miene(40, { s: 4.5, ...m })}</g></g>`;
  },
  /* Tastatur mit Armen und Beinen: oben das Gesicht, darunter drei Reihen Tasten */
  zeichneTast(l, m, druck, fehlt) {
    return blattwesen({ b: 440, h: 226, L: 84, w: 28, armlang: 62, schulter: 96, auge: 62, gesicht: 30, stand: 96, ...l, miene: m, inhalt: P => {
      let t = zeile(P, -220, 220, 76, 3.5);
      for (let j = 0; j < 3; j++) for (let i = 0; i < (j === 2 ? 5 : 9); i++) { const b = j === 2 ? [44, 44, 186, 44, 44][i] : 38, x = -220 + 18 + (j === 2 ? [0, 52, 104, 298, 350][i] : 45.6 * i), an = druck && (i * 3 + j * 5) % 7 === druck % 7; t += feld(P, x, 88 + 45 * j + (an ? 3 : 0), b, 36, fehlt && j === 0 && (i === 2 || i === 6) ? "url(#p14e-r)" : WEISS, 3.5); }
      return t; } }).svg;
  },
  zeige(f) {
    const B = this.B, auf = weg(f, 34, 10) - weg(f, 74, 9) + weg(f, 206, 9) - Math.pow(anteil(f, 240, 5), 2) + (f >= 245 ? .06 * Math.exp(-(f - 245) / 4) * Math.abs(Math.sin((f - 245) * .9)) : 0);
    const L = 180 * (1 - Math.max(auf, 0)), blatt2 = (x, b) => rechteck(x, 330, 180, B - 356, WEISS, 5) + rechteck(x + 34, 380, 112, 240, PAPIER, 3.5) + strich(`M${b ? x + 18 : x + 162},640v70`, 9);
    setze(this.tuer, blatt2(980 - 180 + L, 0) + blatt2(1340 - L, 1));
    // Zeiger: hinein, später wieder heraus und nach rechts davon
    const mg = (von, bis, ab, takt = 6) => wesengang(f, { von, bis, y: B, ab, L: 74, takt, schritt: 30, weit: 20 }), g1 = mg(-140, 700, 0, 4), g2 = mg(700, 1150, 46, 4), g3 = mg(1150, 2060, 216, 6), lidm = [38, 108, 210].some(q => f >= q && f < q + 4) ? 1 : 0;
    let m = null, mm = { seh: [1, 0], mund: "froh", lid: lidm }, mk = 1;
    if (f < 46) m = f < g1.dauer ? g1 : { x: 700, y: B }; else if (f < 90) { m = f < 46 + g2.dauer ? g2 : { x: 1150, y: B }; mk = mische(1, .86, anteil(f, 62, 12)); } else if (f >= 204 && f < 216) { m = { x: 1150, y: B }; mk = .86; mm = { seh: [-1, 0], mund: "gerade", lid: lidm }; } else if (f >= 216 && f < 216 + g3.dauer) { m = g3; mk = mische(.86, 1, anteil(f, 222, 12)); }
    const drin = f >= 62 && f < 90 || f >= 200 && f < 236, GG = drin ? this.innen : this.maus, leer = drin ? this.maus : this.innen; setze(leer, "");
    setze(GG, m ? this.zeichneMaus({ ...m, y: B, beine: m.beine }, mm, 1).replace("scale(1)", `translate(0 ${r1(-46 * (1 - mk) / .14)}) scale(${mk.toFixed(3)})`) : ""); m = m ? [m.x] : null;
    // Wächter über der Tür: Linse folgt, Lampe zeigt Haken oder Kreuz
    const tx = f < 74 ? (m ? m[0] : 0) : f < 204 ? 640 : f < 246 ? (m ? m[0] : 0) : 640, bl = Math.max(-1, Math.min(1, (tx - 1160) / 460)), gut = f >= 32 && f < 76 || f >= 204 && f < 242, zu = f >= 162 && f < 200 ? 1 : 0;
    const nein = f >= 118 && f < 204 || f >= 246 && f < 290;
    setze(this.auge, rechteck(1060, 196, 200, 100, WEISS, 5) + (zu ? strich("M1084,250q34,18 68,0", 5) : `<circle cx="1118" cy="246" r="36" fill="${WEISS}" stroke="${INK}" stroke-width="4"/><circle cx="${r1(1118 + 16 * bl)}" cy="${r1(246 + 11)}" r="15"/>`) + rechteck(1178, 214, 64, 64, gut ? GRUEN : WEISS, 4) + (gut ? haken(1210, 246, 42, 10) : nein ? kreuz(1210, 246, 32, 9) : ""));
    // Tastatur: wartet, winkt mit einem und mit beiden Armen, klopft; als die Tür für den Zeiger aufgeht, rennt sie los
    if (f < 72) { setze(this.tast, ""); return; }
    const T = { L: 84, weit: 52, y: B }, ein = wesengang(f, { ...T, von: -300, bis: 520, ab: 72, takt: 5, schritt: 34 }), hin = wesengang(f, { ...T, von: 520, bis: 672, ab: 164, takt: 5, schritt: 24 }), rennt = wesengang(f, { ...T, von: 672, bis: 742, ab: 224, takt: 7, schritt: 24, lauf: true }), weg2 = wesengang(f, { ...T, von: 742, bis: -320, ab: 268, takt: 6, schritt: 40 });
    const lid = [90, 124, 200, 262, 286].some(q => f >= q && f < q + 4) ? 1 : 0, ruhe = [{ ab: [16, 14] }, { ab: [16, 14] }], u1 = spanne(f, 122, 8, 158, 7), u2 = spanne(f, 138, 7, 157, 7), wk = 22 * Math.sin((f - 122) * .5);
    let l, t = { seh: [1, 0], mund: "froh", lid }, druck = 0, fehlt = false, zusatz = "";
    if (f < 72 + ein.dauer) l = ein;
    else if (f < 164) { l = { x: 520, y: B, kipp: 2.5 * Math.sin((f - 122) * .25) * u1, hub: [0, 5 * u2 * Math.abs(Math.sin((f - 122) * .25))], arme: [{ von: ruhe[0], nach: { ab: [140 + wk, 16], hand: "offen" }, t: u2 }, { von: ruhe[1], nach: { ab: [140 - wk, 16], hand: "offen" }, t: u1 }] }; t = { seh: [.9, -1], mund: u1 > .5 ? "lachen" : "gerade", lid }; druck = u2 > .5 ? Math.floor(f / 4) : 0; }
    else if (f < 224) { l = f < 164 + hin.dauer ? hin : { x: 672, y: B }; const kn = spanne(f, 184, 8, 202, 8), kl = f >= 190 && f < 204 ? Math.max(0, Math.sin((f - 190) * PI2 / 7)) : 0; if (f >= 164 + hin.dauer) l.arme = [ruhe[0], { von: ruhe[1], nach: { zu: [mische(944, 974, kl), 640], hand: "faust" }, t: kn }]; t = { seh: [1, 0], mund: f < 204 ? "gerade" : "o", brau: f < 204 ? .5 : -1, lid }; if (f >= 206) { t.augen = "gross"; } if (kl > .8) zusatz = strahlen(992, 640, 18, 50, 4, -.9, .9, 5); }
    else if (f < 268) { l = f < 224 + rennt.dauer ? rennt : { x: 742, y: B }; const p = f - 243, st = p >= 0 ? feder(f, 243, 14, 1) : 0; l = { ...l, kipp: (l.kipp || 0) - 7 * st, arme: p < 0 ? l.arme : [0, 1].map(i => ({ von: { ab: [70, 30], hand: "offen" }, nach: ruhe[i], t: weich(p / 14) })) }; t = p < 0 ? { seh: [1, 0], mund: "lachen", lid } : p < 9 ? { seh: [.6, 0], augen: "kneifen", mund: "welle" } : { seh: [0, .8], brau: -1, mund: "runter", lid }; fehlt = p >= 0; }
    else { l = { ...weg2, kipp: weg2.kipp - 3 }; t = { seh: [-1, .8], brau: -1, mund: "runter", lid }; fehlt = true; }
    if (fehlt) { const q = f - 243; for (const [i, vx] of [[-1, -5], [1, -2]]) { const kx = 742 + 90 * i + vx * Math.min(q, 24) * 1.6, yy = Math.min(B - 292 - 13 * q + 1.1 * q * q, B - 14); zusatz += `<g transform="translate(${r1(kx)} ${r1(yy)}) rotate(${r1(Math.min(q, 24) * 15 * i)})">${rechteck(-19, -18, 38, 36, WEISS, 4)}</g>`; } if (q < 8) zusatz += strahlen(976, B - 190, 26, 78, 5, -1.1, 1.1, 6); }
    setze(this.tast, this.zeichneTast(l, t, druck, fehlt) + zusatz);
  }
};

/* ---- 124 Alles unter einen Hut ----------------------------------------------- */
const hut = {
  n: 330,
  baue(svg) {
    const T = ["kalender", "ordner", "karton", "koffer", "pflanze", "telefon", "waage", "laptop", "waschmaschine"], S = this.S = 3.5;
    // [Beginn, Platz r, Platz l, Höhe, Maß]: Platz in Feldern um die Mitte des Hutes, alle in derselben Isometrie; hinten zuerst
    this.p = [[50, -1.5, -.6, 0, .92], [66, .3, -1.6, 0, 1], [14, -.2, -.1, 0, 1.12], [82, .5, .1, 0, 1], [113, -.2, -.1, 118, .8], [127, 1.7, -.7, 0, .86], [32, -.9, 1.1, 0, .95], [98, 1.1, 1, 0, .98], [146, -.5, 2.7, 0, 1.12]];
    svg.innerHTML = `<defs>${RASTER("p14h-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g>${T.map(k => `<g><g>${kraeftig(TEILE[k].replaceAll("server-raster", "p14h-r"))}</g></g>`).join("")}</g><g></g><g></g>`;
    [this.d, this.hut, this.fig] = svg.querySelectorAll("svg > g");
    this.masz = []; this.teile = [...this.d.children].map((g, i) => { const b = g.firstChild.getBBox(), k = this.p[i][4]; this.masz.push([b.width * k, b.height * k]); g.firstChild.setAttribute("transform", `scale(${k}) translate(${r1(-b.x - b.width / 2)} ${r1(-b.y - b.height)})`); return g; });
    [...this.teile.keys()].sort((a, b) => this.p[a][1] + this.p[a][2] + this.p[a][3] / 200 - this.p[b][1] - this.p[b][2] - this.p[b][3] / 200).forEach(i => this.d.append(this.teile[i]));
  },
  /* Hut von schräg oben, wie alles in der Isometrie: Krempe und Krone sind Ellipsen, halb so hoch wie breit; dick 0 bis 1 bläht ihn auf */
  zeichneHut(dick, puls) {
    const R = 352 + 34 * dick, r = R / 2, c = 196 + 74 * dick, q = c / 2, h = 236 + 96 * dick, b = i => 20 * dick * (.4 + zufall(i)) + 7 * dick * Math.sin(puls + i * 2), n = v => r1(v), S = 14;
    const krempe = `<path d="M${-R},0A${R},${n(r)} 0 0 0 ${R},0v${S}A${R},${n(r)} 0 0 1 ${-R},${S}Z" fill="url(#p14h-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><ellipse rx="${R}" ry="${n(r)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><ellipse rx="${n(R - 16)}" ry="${n(r - 9)}" fill="none" stroke="${INK}" stroke-width="3"/>`;
    const krone = `M${n(-c)},0C${n(-c - 8 - b(1))},${n(-h * .4)} ${n(-c * .92 - b(2))},${n(-h * .78)} ${n(-c * .72)},${n(-h - b(4) * .4)}C${n(-c * .5)},${n(-h - 46 - b(5) * .5)} ${n(-c * .18)},${n(-h - 38)} 0,${n(-h - 20 - 24 * dick)}C${n(c * .2)},${n(-h - 40)} ${n(c * .54)},${n(-h - 44 - b(6) * .5)} ${n(c * .74)},${n(-h + 2)}C${n(c * .94 + b(7))},${n(-h * .76)} ${n(c + 8 + b(8))},${n(-h * .4)} ${n(c)},0A${n(c)},${n(q)} 0 0 1 ${n(-c)},0Z`;
    const band = `M${n(-c - 1)},-6A${n(c)},${n(q)} 0 0 0 ${n(c + 1)},-6V-58A${n(c)},${n(q)} 0 0 1 ${n(-c - 1)},-58Z`, mulde = 1 - .7 * dick;
    return krempe + `<path d="${krone}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="${band}" fill="url(#p14h-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich(`M${n(-c * .42)},${n(-h - 14)}Q0,${n(-h + 74 * mulde)} ${n(c * .44)},${n(-h - 12)}M${n(-c * .5)},${n(-h * .78)}Q${n(-c * .36)},${n(-h * .64)} ${n(-c * .4)},${n(-h * .5)}`, 3.5, ' stroke-linecap="round"');
  },
  zeige(f) {
    const S = this.S, M = [990, 610], AB = 208, ZU = 292, G = 3, K = 24 * S;
    const feld_ = (r, l) => { const [x, y] = ipw(r, l, 0, S); return [M[0] + x, M[1] + y]; };
    // der Hut liegt; für jedes Ding hebt er sich kurz, danach sitzt er höher und dicker, dann fliegt er davon
    let dick = 0, hoch = 0, wack = 0;
    [...this.p].sort((q, v) => q[0] - v[0]).forEach(([a], i) => { const da = a + 17; dick += weg(f, da, 8) / 9; hoch += (i > 1 ? 15 : 8) * weg(f, da, 6); wack += (i % 2 ? 1 : -1) * feder(f, da, 12, 2.4); if (f >= a + 5 && f < a + 21) hoch += 74 * Math.sin(Math.PI * (f - a - 5) / 16); });
    const bebt = f >= 176 && f < AB ? (f - 176) / 32 : 0;
    let y = M[1] - hoch, w = wack + 1.8 * bebt * Math.sin(f * 1.9);
    if (f >= AB) { const t = f - AB; y -= .5 * 4.4 * t * t; w = 10 * Math.sin(t * .22); dick = Math.max(0, dick - t / 10); }
    if (f >= 276) { const u = anteil(f, 276, ZU - 276); y = mische(-420, M[1], u * u) - Math.abs(feder(f, ZU, 11, 24)); w = 6 * (1 - u) - feder(f, ZU, 14, 2); dick = 0; }
    zeig(this.hut, y > -240); setze(this.hut, this.zeichneHut(Math.max(dick, 0), f * .8)); schiebe(this.hut, M[0], y, ` rotate(${r1(w)})`);
    // die Dinge gleiten entlang der beiden Achsen heran; die Waschmaschine wird geschoben
    const SCH = 138, letzte = this.p[8], gl = MENSCH.gang(f, { von: feld_(letzte[1] - .55, letzte[2] + 1.5 + 10), bis: feld_(letzte[1] - .55, letzte[2] + 1.5), ab: SCH, g: G, takt: 5, schritt: 34, blick: 118 });
    const rest = Math.hypot(gl.x - feld_(letzte[1] - .55, letzte[2] + 1.5)[0], gl.y - feld_(letzte[1] - .55, letzte[2] + 1.5)[1]) / Math.hypot(K, K / 2);
    let wm;
    this.teile.forEach((el, i) => {
      const [a, r, l, hz] = this.p[i], t = f - a; let x, y2;
      if (i === 8) { [x, y2] = feld_(r, l + (f < SCH ? 10 : rest)); wm = [x, y2]; zeig(el, f >= SCH && f < ZU); }
      else { const u = weich(t / 24), e = 11 * (1 - u); [x, y2] = i % 2 ? feld_(r + e, l) : feld_(r - e, l); y2 -= hz * weich((t - 16) / 8); zeig(el, t > 0 && f < ZU); }
      if (f >= AB) y2 -= Math.abs(feder(f, AB + i, 12, 8)); else if (bebt) x += 2.4 * bebt * Math.sin(f * 2.2 + i);
      const platt = f >= ZU - 3 ? 1 - .8 * anteil(f, ZU - 3, 3) : 1; schiebe(el, x, y2, ` scale(1 ${platt.toFixed(3)})`);
    });
    // Figur schiebt das letzte Ding, sieht dem Hut nach, zuckt mit den Schultern
    zeig(this.fig, f >= SCH); if (f < SCH) return;
    const [bw, bh] = this.masz[8], face = [wm[0] - bw * .27, wm[1] - bw * .13 - bh * .4], an = { lehne: 14, kruemme: 4, kopf: { neig: 2 }, arme: [{ zu: [face[0] - 12, face[1] + 10], hand: "offen" }, { zu: [face[0] + 22, face[1] - 12], hand: "offen" }], mund: "gepresst", brauen: "tief" };
    const steht = { x: gl.x, y: gl.y, g: G, blick: 118 }, ende = SCH + gl.dauer;
    const p = f < ende ? { ...gl, ...an, g: G } : spielt(f, { ...steht, ...an }, [[ende + 4, 14, { blick: 45, lehne: 0, kruemme: 0, arme: HAENGT, mund: "laecheln", brauen: "keine", seh: [.4, -.3] }], [AB, 10, { augen: "gross", brauen: "hoch", mund: "o", kopf: { neig: -14 }, seh: [.4, -1] }], [AB + 26, 12, { kopf: { neig: 4 }, seh: [.6, .3] }], [AB + 42, 14, { blick: 15, arme: [{ winkel: [26, 92], hand: "offen" }, { winkel: [26, 92], hand: "offen" }], augen: "punkt", brauen: "sorge", mund: "schief", seh: [0, 0] }], [ZU - 6, 10, { blick: 45, arme: HAENGT, augen: "gross", brauen: "hoch", mund: "o", kopf: { neig: 0 } }], [ZU + 14, 12, { blick: 15, augen: "punkt", brauen: "keine", mund: "gerade" }]]);
    setze(this.fig, mensch({ saat: 5, lid: MENSCH.lid(f, 5), ...p }) + (f >= AB && f < AB + 12 ? strahlen(M[0], M[1] - 230, 300, 372, 9, Math.PI * 1.1, Math.PI * 1.9, 6) : ""));
  }
};

/* ---- 144 Haftzettel trifft Formular -------------------------------------------- */
const haftzettel = {
  n: 352,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p14z-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`;
    this.g = svg.lastChild;
  },
  rot: (P, v, g, seh) => [-1, 1].map(q => strich([0, 1, 2].map(i => { const [x, y] = P(q * g * .8 + seh * g * .28 + (i - 1) * g * .12, v + g * .34); return `M${r1(x - 3)},${r1(y)}l6,-${r1(g * .15)}`; }).join(""), 4)).join(""),
  zeige(f) {
    const Y = 880, X1 = 1150, X2 = 236, XZ = 696, LOS = 268, zu = [28, 74, 132, 206, 250, 300].some(q => f >= q && f < q + 4) ? 1 : 0;
    const scheu = spanne(f, 80, 10, 112, 8) + spanne(f, 126, 10, 178, 8), froh = f >= 188, lachen = f >= 196;
    const H1 = [905, 694], H2 = [487, 694], schuettel = a => f >= a && f < a + 22 ? 24 * Math.sin((f - a) * PI2 / 9) : 0;
    const beide = 14 * Math.sin(Math.max(f - 240, 0) * PI2 / 12) * spanne(f, 240, 6, 262, 6), an1 = weich((f - 180) / 10), an2 = weich((f - 206) / 10), los = weich((f - LOS + 4) / 8);
    const h1 = [H1[0], H1[1] + schuettel(190) + beide], h2 = [H2[0], H2[1] + schuettel(216) - beide];
    // zwei Formulare, das zweite ist der Durchschlag des ersten
    const formular = (nr, lage, m, arme) => {
      const o = { b: 300, h: 430, L: 100, w: 27, armlang: 104, auge: 86, gesicht: 104, ecke: 44, y: Y, ...lage, miene: m };
      return blattwesen({ ...o, arme: arme || lage.arme, inhalt: P => zeile(P, -118, 10, 40, 15) + [0, 1, 2, 3].map(j => feld(P, -118, 222 + 46 * j, 28, 28) + zeile(P, -72, [96, 60, 104, 30][j], 236 + 46 * j, 7)).join("") + (scheu > .4 && nr === 1 ? this.rot(P, 104, 86, m.seh[0]) : "") });
    };
    const federt = (x, ph) => ({ x, hub: [0, froh && f < LOS ? 5 * (1 - Math.cos((f - 188) * PI2 / 18 + ph)) * weich((f - 188) / 10) : 0], kipp: 0, biege: froh ? 2.5 * Math.sin((f - 188) * PI2 / 36 + ph) : 1.2 * Math.sin(f / 34 + ph) });
    const raus = (x, ab) => wesengang(f, { von: x, bis: x + 1700, y: Y, ab, L: 100, takt: 6, schritt: 36, lauf: true, weit: 34, arm: [20, 60] });
    // 1. das Original: kommt, stutzt, wird verlegen, gibt die Hand
    const G = { takt: 8, schritt: 23, L: 100, weit: 46 }, rein = wesengang(f, { von: 1660, bis: X1, y: Y, ab: 2, ...G }), stutzt = feder(f, 58, 14, 1);
    let m1 = f < 58 ? { seh: [-1, 0], lid: zu } : f < 80 ? { seh: [-1, .2], augen: "gross", brau: -1, mund: "o" } : f < 182 ? { seh: [mische(-.6, 1, scheu), .7 * scheu], brau: scheu > .4 ? -1 : null, mund: scheu > .4 ? "welle" : "gerade", lid: zu } : { seh: [-.8, .3], mund: lachen ? "lachen" : "froh", lid: zu };
    let l1 = f < 2 + rein.dauer ? rein : { ...federt(X1, 0), kipp: 5 * scheu + 3 * stutzt, biege: federt(0, 0).biege + 9 * scheu, dir: 0 };
    if (f >= LOS) { l1 = raus(X1, LOS); m1 = { seh: [1, 0], mund: "lachen", lid: zu }; }
    const locker = { ab: [10, 10] }, verlegen = { an: [70, 250], lage: "vorn" }, arm1 = f >= LOS ? l1.arme : f < 2 + rein.dauer ? l1.arme : [{ von: { von: locker, nach: { ab: [16, 40] }, t: scheu }, nach: { zu: h1, hand: "offen", ellbogen: .5 }, t: an1 }, { von: locker, nach: { ab: [14, 60] }, t: scheu }];
    // 2. der Durchschlag: steht erst dahinter, geht dann hinter dem Zettel vorbei auf die andere Seite
    const WO = 92, um = wesengang(f, { von: X1 + 84, bis: X2, y: Y, ab: WO, ...G, takt: 7, schritt: 25 }), da = f >= WO + um.dauer;
    const rein2 = wesengang(f, { von: 1760, bis: X1 + 84, y: Y, ab: 2, ...G });
    let l2 = f < WO ? (f < 2 + rein2.dauer ? rein2 : { ...federt(X1 + 84, 2), kipp: 3 * stutzt + 7 * weich((f - 62) / 10), dir: 0 }) : da ? federt(X2, 1) : um, m2 = f < 60 ? { seh: [-1, 0], lid: zu } : f < WO ? { seh: [-1, 0], augen: "gross", mund: "o" } : da ? { seh: [.9, .2], mund: lachen ? "lachen" : "froh", lid: zu } : { seh: [-.8, 0], mund: "froh", lid: zu };
    if (f >= LOS) { l2 = raus(X2, LOS); m2 = { seh: [1, 0], mund: "lachen", lid: zu }; }
    const arm2 = l2.arme || [{ ab: [10, 10] }, { von: { ab: [10, 10] }, nach: { zu: h2, hand: "offen", ellbogen: -.5 }, t: an2 }];
    // 3. der Zettel wartet, sieht hoch, dreht verlegen die Ecke, dann schüttelt er beide Hände
    const wippt = f < 58 ? 1.5 * Math.sin(f / 9) : 0; let z = { ...federt(XZ, 2), kipp: -6 * scheu - 3 * stutzt + wippt, biege: -9 * scheu + federt(0, 2).biege, dir: 0 }, blick = f < WO + 20 ? 1 : f < 176 ? mische(1, -1, weich((f - WO - 34) / 26)) : f < 210 ? 1 : f < 238 ? -1 : 0;
    let mz = f < 58 ? { seh: [f < 16 ? 0 : 1, f < 16 ? 0 : -.4], lid: zu } : f < 80 ? { seh: [1, -.6], augen: "gross", brau: -1, mund: "o" } : { seh: [blick * (froh ? 1 : mische(1, -.7, scheu)), froh ? -.5 : mische(-.4, .8, scheu)], brau: scheu > .4 ? -1 : null, mund: froh ? "lachen" : scheu > .4 ? "welle" : "gerade", lid: zu };
    let armz = [{ von: { von: { ab: [16, 20] }, nach: { an: [-66, 206], lage: "vorn" }, t: scheu }, nach: { zu: h2, hand: "offen", ellbogen: .6 }, t: an2 }, { von: { von: { ab: [16, 20] }, nach: { an: [60, 200], lage: "vorn" }, t: scheu }, nach: { zu: h1, hand: "offen", ellbogen: -.6 }, t: an1 }];
    if (f >= LOS) { z = raus(XZ, LOS); mz = { seh: [1, 0], mund: "lachen", lid: zu }; armz = z.arme; }
    if (f >= LOS && f < LOS + 8) armz = armz.map((a, i) => ({ von: { zu: i ? h1 : h2, hand: "offen" }, nach: a, t: los })), arm1[0] = { von: { zu: h1, hand: "offen" }, nach: arm1[0], t: los }, arm2[1] = { von: { zu: h2, hand: "offen" }, nach: arm2[1], t: los };
    const roll = 40 + 34 * scheu, zettel = blattwesen({ b: 232, h: 232, L: 92, w: 25, armlang: 66, auge: 84, gesicht: 92, y: Y, ...z, miene: mz, arme: armz, fuell: GRUEN, inhalt: P => {
      // eine Ecke rollt sich vor Verlegenheit auf
      const q = (u, v) => { const [x, y] = P(u, v); return `${r1(x)},${r1(y)}`; }; return `<path d="M${q(-116 - 5, 232 - roll)}L${q(-116 + roll, 232 + 5)}L${q(-124, 240)}Z" fill="${PAPIER}"/>` + huelle(`M${q(-116, 232 - roll)}Q${q(-116 + roll * .6, 232 - roll * 1.05)} ${q(-116 + roll * .92, 232 - roll * .92)}Q${q(-116 + roll * 1.02, 232 - roll * .5)} ${q(-116 + roll, 232)}Z`) + (scheu > .4 ? this.rot(P, 92, 84, mz.seh[0]) : ""); } });
    const zweites = formular(2, l2, m2, arm2).svg, erstes = formular(1, l1, m1, arm1).svg;
    setze(this.g, zweites + erstes + zettel.svg + (f >= 60 && f < 74 ? strahlen(XZ, Y - 330, 150, 196, 5, Math.PI * 1.25, Math.PI * 1.75, 8) + strahlen(X1, Y - 540, 170, 216, 5, Math.PI * 1.25, Math.PI * 1.75, 8) : ""));
  }
};
const alle14 = {}; for (const [k, v] of Object.entries({ p14Uhr: () => uhr, p14Montag: () => montag, p14Bruecke: () => bruecke, p14Kabel: () => kabel, p14Baustelle: () => baustelle, p14Fehler: () => fehler, p14Popcorn: () => popcorn, p14Turm: () => turm, p14Diaet: () => diaet, p14Maustuer: () => maustuer, p14Hut: () => hut, p14Haftzettel: () => haftzettel })) alle14[k] = v();
Object.assign(EFFEKTE, alle14);
/* Ruhige Strecken laufen doppelt so schnell; Bildnummern oben im Code gelten vor dem Straffen */
EFFEKTE.p14Hut = gestrafft(EFFEKTE.p14Hut, [[4, 14], [231, 281]]);
}
