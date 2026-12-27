/* Paket 53: Papier mit Armen und Beinen. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
/* ---- Hilfen --------------------------------------------------------------- */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
const st = (w = 5, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}`;
const eck = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${st(w)}/>`;
const linie = (d, w = 5) => `<path d="${d}" fill="none"${st(w, ' stroke-linecap="round"')}/>`;
const vieleck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}"${st(w)}/>`;
const haken = (x, y, g, w = 9) => linie(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const an = (x, y, innen, dreh = 0, g = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(dreh)})${g === 1 ? "" : ` scale(${g})`}">${innen}</g>`;
/* Bühne: Papier, eine Platte mit Rand, darauf Gruppen mit den Namen aus ebenen */
function buehne(svg, id, links, rechts, fest, ebenen, o = {}) {
  svg.innerHTML = `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${NATUR.platte(links, rechts, 800, { tiefe: 170, dicke: 20, ...o })}${fest}${[...ebenen].map(k => `<g class="${k}"></g>`).join("")}`;
  return Object.fromEntries([...ebenen].map(k => [k, svg.querySelector("." + k)]));
}
/* Wert mit Nachschwingen, 0 bis 1 */
const feder = (f, ab, n = 16) => { const t = (f - ab) / n; return t <= 0 ? 0 : t >= 2.4 ? 1 : 1 - Math.exp(-3.2 * t) * Math.cos(t * PI2); };
/* kurze Striche um einen Punkt: Knacken oder Anstoßen */
const stoss = (x, y, u, r = 44, n = 5, von = -150, bis = -30) => u <= 0 || u >= 1 ? "" : linie(Array.from({ length: n }, (_, i) => { const a = (von + (bis - von) * i / (n - 1)) * Math.PI / 180, p = r * (.6 + .5 * u), q = p + 26 * Math.sin(Math.PI * u); return `M${r1(x + p * Math.cos(a))},${r1(y + p * Math.sin(a))}L${r1(x + q * Math.cos(a))},${r1(y + q * Math.sin(a))}`; }).join(""), 5);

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
  const kn = i => p.knitter && i > 0 && i < n ? p.knitter * (zufall(i * 3 + 1) - .5) * 2 : 0;
  for (let i = 0; i <= n; i++) rand.push(P(-b / 2 + kn(i), h - h * i / n)); if (ecke) rand.push(P(b / 2 - ecke, 0), P(b / 2, ecke)); for (let i = 0; i <= n; i++) if (!ecke || h * i / n > ecke) rand.push(P(b / 2 + kn(i), h * i / n));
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
/* Zwischen zwei Haltungen eines Wesens; Füße setzen um, wenn sie sich mehr als eine Kleinigkeit bewegen */
function wesenmisch(a, b, t) {
  if (t <= 0) return a; if (t >= 1) return b; const u = MENSCH.weich(t), o = { ...a, ...b };
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[k], q = b[k]; if (["hub"].includes(k)) o[k] = lerp2(p || [0, 0], q || [0, 0], u); else if (k === "arme") o[k] = [0, 1].map(i => ({ von: p?.[i] || {}, nach: q?.[i] || {}, t: u })); else if (typeof (p ?? q) === "number" && k !== "dir") o[k] = mische(p ?? (["kipp", "biege", "bauch"].includes(k) ? 0 : q), q ?? (["kipp", "biege", "bauch"].includes(k) ? 0 : p), u); else if (k !== "beine") o[k] = u < .5 ? (p ?? q) : (q ?? p); }
  const w = p => p.stand ?? p.b * .22, F = (p, i) => p.beine?.[i]?.fuss || [p.x + (i ? 1 : -1) * w(p), p.y];
  o.beine = [0, 1].map(i => { const A = F(a, i), B = F(b, i), v = MENSCH.weich((t - (i ? .4 : 0)) / .6), d = Math.hypot(A[0] - B[0], A[1] - B[1]); return { fuss: [mische(A[0], B[0], v), mische(A[1], B[1], v) - (d > 4 ? Math.min(d * .3, 26) * Math.sin(Math.PI * v) : 0)], winkel: mische(a.beine?.[i]?.winkel || 0, b.beine?.[i]?.winkel || 0, v) }; });
  return o;
}
/* Ablauf eines Wesens wie spielt() bei Personen: [ab, Dauer, Haltung] oder [ab, "geh", x, Angaben zum Gang].
   Das Gesicht wechselt früh im Übergang, Arme und Körper laufen durch, die Füße setzen um. */
function wspiel(f, start, liste) {
  let P = { dir: 0, L: 90, arme: [{}, {}], miene: {}, stand: start.b * .22, ...start };
  const fertig = p => ({ ...p, miene: { lid: MENSCH.lid(f, P.saat || 1), ...p.miene } });
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const { arme, miene: m, kipp = 0, ...o } = mehr, r = wesengang(f, { von: P.x, bis: q, y: P.y, ab, L: P.L, weit: P.stand, takt: 8, schritt: 22, ...o }), d = f - ab;
      if (d < r.dauer) { const u = weich(Math.min(d, r.dauer - d) / 7); return fertig({ ...P, ...r, beine: r.beine, hub: [(P.hub?.[0] || 0) + r.hub[0], (P.hub?.[1] || 0) + r.hub[1]], kipp: (P.kipp || 0) + r.kipp + kipp * u, biege: (P.biege || 0) + r.biege, miene: { ...P.miene, ...m }, arme: [0, 1].map(i => arme === null ? P.arme[i] : { von: P.arme[i], nach: arme?.[i] || r.arme[i], t: u }) }); }
      P = { ...P, x: q, dir: P.dir, miene: { ...P.miene, ...m } }; continue;
    }
    const Q = { ...P, ...q, miene: { ...P.miene, ...q.miene }, arme: q.arme ? [0, 1].map(i => q.arme[i] || P.arme[i]) : P.arme }, t = (f - ab) / n;
    if (t < 1) return fertig({ ...wesenmisch(P, Q, t), miene: t < .35 ? P.miene : Q.miene });
    P = Q;
  }
  return fertig(P);
}

/* ---- 496 Formular auf der Waage ------------------------------------------- */
const p53Waage = {
  n: 280,
  baue(svg) {
    const strahl = a => [1290 + 170 * Math.sin(a), 470 - 170 * Math.cos(a)], innen = a => [1290 + 118 * Math.sin(a), 470 - 118 * Math.cos(a)];
    const feld0 = [-.2, -.1, 0, .1, .2];
    const fest = eck(1268, 500, 44, 268) + eck(1090, 252, 400, 256) + vieleck([...feld0.map(strahl), ...feld0.slice().reverse().map(innen)], GRUEN) +
      linie([-1.1, -.8, -.5, .5, .8, 1.1].map(a => `M${strahl(a).map(r1)}L${[1290 + 140 * Math.sin(a), 470 - 140 * Math.cos(a)].map(r1)}`).join(""), 5) +
      eck(776, 762, 540, 34) + eck(470, 648, 296, 22) + eck(494, 670, 20, 130) + eck(722, 670, 20, 130);
    Object.assign(this, buehne(svg, "p53w", 330, 1620, fest, "zad"));
  },
  ding: [
    // Kuchen, Hausschlüssel, Schuh mit Größe; Mitte der Unterkante bei (0, 0)
    vieleck([[-46, 0], [-46, -44], [46, -62], [46, 0]]) + linie("M-46,-20L46,-26", 3.5) + vieleck([[-46, -44], [46, -62], [46, -78], [-46, -60]], "url(#p53w)") + eck(18, -98, 22, 22, WEISS, 5),
    eck(-52, -44, 44, 44) + eck(-40, -32, 20, 20, PAPIER, 3.5) + vieleck([[-8, -30], [58, -30], [58, 0], [44, 0], [44, -14], [30, -14], [30, 0], [16, 0], [16, -14], [-8, -14]]),
    vieleck([[-54, 0], [-54, -74], [-10, -74], [-2, -44], [50, -34], [58, 0]]) + linie("M-54,-14H56", 3.5) + `<text x="-30" y="-28" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="34">43</text>`],
  zeige(f) {
    const X = 950, Y = 762, ab = [92, 138, 184], ort = [[716, 648], [622, 648], [530, 648]], kippt = [-9, -20, -30], leer = ab.map(a => weich((f - a) / 12));
    const L = [[10, "geh", 826, { takt: 7 }], [46, 14, { x: X, y: Y, miene: { mund: "gerade", augen: "punkt" } }], [66, 10, { miene: { augen: "gross", mund: "o", seh: [.9, -.7] }, arme: [{ ab: [34, 30], hand: "offen" }, { ab: [34, 30], hand: "offen" }] }]];
    ab.forEach((a, i) => L.push([a - 6, 10, { kipp: 3, arme: [{ an: [-62, 196], lage: "vorn" }, {}], miene: { augen: "punkt", brau: -1, mund: "welle", seh: [-.6, .7] } }], [a + 6, 14, { kipp: kippt[i], biege: kippt[i] * .8, arme: [{ zu: [ort[i][0] + 8, ort[i][1] - 62], hand: "offen", lage: "vorn" }, { ab: [40, 10], hand: "offen" }], miene: { seh: [-.9, .4] } }], [a + 26, 12, { kipp: 0, biege: 0, arme: [{ ab: [12, 8] }, { ab: [12, 8] }], miene: { seh: [.9, -.6], mund: i < 2 ? "gerade" : "froh", brau: i < 2 ? -1 : null } }]));
    L.push([234, 14, { arme: [{ ab: [128, 24], hand: "offen" }, { ab: [128, 24], hand: "offen" }], miene: { augen: "froh", mund: "lachen", brau: null } }]);
    const o = { b: 200, h: 268, L: 88, armlang: 100, ecke: 40, gesicht: 74, auge: 66, stand: 46, saat: 3 }, s = wspiel(f, { x: 600, y: 800, ...o, miene: { mund: "froh", seh: [.5, 0] } }, L);
    // In den Taschen steckt etwas: Das Blatt ist in der Mitte ausgebeult, bis alles auf dem Tisch liegt
    s.bauch = 34 * (1 - leer.reduce((a, b) => a + b, 0) / 3); if (f >= 234) s.kipp = 3 * Math.sin((f - 234) * .2) * weich((f - 240) / 10);
    s.inhalt = P => zeile(P, -62, 62, 134) + zeile(P, -62, 30, 156) + feld(P, -84, 178, 62, 54, WEISS, 5) + feld(P, 22, 178, 62, 54, WEISS, 5) + (f < 212 ? leer.map((l, i) => l > .1 ? "" : feld(P, [-70, 30, -46][i], [166, 160, 158][i], 26, 20, i ? WEISS : "url(#p53w)", 3.5) + feld(P, i === 1 ? 22 : -84, 178, 62, 54, WEISS, 5)).join("") : "");
    const w = blattwesen(s), traegt = ab.findIndex(a => f >= a + 2 && f < a + 20);
    if (traegt >= 0) { const q = w.haende[0]; s.ding = an(mische(q[0], ort[traegt][0], weich((f - ab[traegt] - 16) / 4)), mische(q[1] + 58, ort[traegt][1], weich((f - ab[traegt] - 16) / 4)), this.ding[traegt]); }
    setze(this.a, traegt >= 0 ? blattwesen(s).svg : w.svg);
    setze(this.d, this.ding.map((d, i) => f >= ab[i] + 20 ? an(...ort[i], d) : "").join(""));
    const z = [[52, -1.1, 1.02], [96, 1.02, .68], [142, .68, .36], [188, .36, 0]].reduce((a, [t, , nach]) => a + (nach - a) * feder(f, t, 22), -1.1);
    setze(this.z, vieleck([[-9, 0], [0, -150], [9, 0]].map(([x, y]) => [1290 + x * Math.cos(z) - y * Math.sin(z), 470 + x * Math.sin(z) + y * Math.cos(z)]), INK, 5) + eck(1274, 454, 32, 32));
  }
};

/* ---- 497 Dehnübungen einer Vorschrift ------------------------------------- */
const p53Regel = {
  n: 260, varianten: { allein: "Allein", "zu-zweit": "Das zweite Blatt rührt sich nicht" },
  baue(svg, v) {
    this.zweites = v === "zu-zweit";
    let w = eck(420, 230, 26, 570) + eck(664, 230, 26, 570); for (let i = 0; i < 8; i++) w += eck(446, 262 + i * 66, 218, 18, WEISS, 5);
    w += eck(406, 206, 298, 28);
    Object.assign(this, buehne(svg, "p53r", 330, 1560, w + eck(1106, 792, 26, 52, GRUEN, 5), "am"));
  },
  zeige(f) {
    const X = 990, Y = 812, zu = (x, y) => ({ zu: [x, y], hand: "offen", lage: "vorn" }), hoch = [{ ab: [150, 16], hand: "offen" }, { ab: [150, 16], hand: "offen" }], runter = [{ ab: [12, 8] }, { ab: [12, 8] }];
    const versuch = (ab, kipp, biege, hub, a, mehr = {}) => [ab, 16, { kipp, biege, hub, arme: [zu(a[0] - 40, a[1] + 8), zu(...a)], miene: { augen: "kneifen", mund: "gepresst", brau: 1, ...mehr } }], auf = (ab, m) => [ab, 13, { kipp: -3, biege: 0, hub: [0, 0], arme: runter, miene: { augen: "punkt", ...m } }];
    const s = wspiel(f, { x: X, y: Y, b: 178, h: 250, L: 96, w: 26, armlang: 88, stand: 40, dir: 1, ecke: 0, schulter: 128, gesicht: 52, auge: 56, saat: 4, miene: { mund: "gerade", brau: 1 } }, [
      [8, 12, { arme: hoch, miene: { seh: [.2, -.8] } }], versuch(26, 26, 0, [-12, 0], [X + 172, Y - 178]), auf(58, { brau: -1, mund: "runter" }),
      [76, 10, { arme: hoch, miene: { brau: 1, mund: "gerade" } }], versuch(90, 40, 30, [-22, 2], [X + 176, Y - 120]), auf(124, { brau: -1, mund: "o" }),
      [140, 10, { arme: hoch, miene: { brau: 1, mund: "gerade" } }], versuch(154, 52, 62, [-34, 4], [X + 150, Y - 62]),
      [184, 18, { kipp: 58, biege: 92, hub: [-6, 10], arme: [{ ...zu(X + 62, Y - 24), lage: "hinten" }, zu(X + 92, Y - 12)], miene: { augen: "zu", mund: "o", brau: null } }], [208, 10, { miene: { augen: "froh", mund: "lachen" } }]]);
    // Beim Dehnen zittert das steife Blatt, dann gibt es mit einem Knacken etwas nach
    const zitt = spanne(f, 38, 6, 54, 4) + spanne(f, 102, 6, 120, 4) + spanne(f, 166, 6, 182, 4), ruck = [48, 112, 174].reduce((a, t) => a + Math.sin(Math.PI * klemme((f - t) / 6, 0, 1)), 0);
    s.kipp += 1.1 * zitt * Math.sin(f * 2.1) + 4 * ruck; if (f > 214) s.kipp += 1.6 * Math.sin((f - 214) * .16);
    s.inhalt = (P, w) => { const q = P(0, 172); return an(q[0], q[1], `<text y="46" text-anchor="middle" font-family="Zilla Slab, serif" font-weight="700" font-size="136">§</text>`, w(172)); };
    const lage = wesenlage(s), k = lage.P(-100, 170);
    // Zweite Fassung: Daneben steht ein Blatt derselben Bauart kerzengerade. Es blinzelt, mehr nicht.
    const steif = this.zweites ? blattwesen(wspiel(f, { x: 1446, y: Y, b: 178, h: 250, L: 96, w: 26, armlang: 88, stand: 40, dir: 0, ecke: 0, schulter: 128, gesicht: 52, auge: 56, saat: 9, arme: runter, miene: { mund: "gerade", augen: "punkt", seh: [0, 0] }, inhalt: s.inhalt }, [])).svg : "";
    setze(this.a, steif + blattwesen(s).svg); setze(this.m, [48, 112, 174].map(t => stoss(k[0], k[1], (f - t) / 12, 26, 4, 150, 270)).join(""));
  }
};

/* ---- 498 Limbo der Dateien ------------------------------------------------ */
const p53Limbo = {
  n: 310,
  baue(svg) { Object.assign(this, buehne(svg, "p53l", 120, 1800, "", "hoabcv")); },
  zeige(f) {
    const PX = 1010, wack = [68].reduce((a, t) => a + (f > t ? 14 * Math.exp(-(f - t) / 9) * Math.sin((f - t) * 1.1) : 0), 0), BH = 330 - 112 * weich((f - 98) / 16) - 112 * weich((f - 216) / 14);
    const pf = (x, y) => eck(x - 11, y - 430, 22, 430) + eck(x - 34, y - 12, 68, 16);
    setze(this.h, pf(PX + 44, 752)); const st0 = [PX - 44, 852 - BH + wack], st1 = [PX + 44, 752 - BH - wack * .4];
    setze(this.v, pf(PX - 44, 852) + vieleck([[st0[0] - 14, st0[1] - 9], [st1[0] + 14, st1[1] - 9], [st1[0] + 14, st1[1] + 9], [st0[0] - 14, st0[1] + 9]], GRUEN));
    const jubel = [{ ab: [128, 24], hand: "offen" }, { ab: [128, 24], hand: "offen" }], hinten = [{ ab: [70, 30], hand: "offen" }, { ab: [70, 30], hand: "offen" }];
    // Der dicke Ordner lehnt sich zurück, bleibt mit dem Bauch hängen und tritt zur Seite
    const o = wspiel(f, { x: 680, y: 800, b: 196, h: 262, L: 84, stand: 50, gesicht: 76, auge: 70, saat: 2, armlang: 74, miene: { mund: "froh", seh: [.6, 0] } }, [[8, "geh", 836], [40, 12, { kipp: -20, biege: -16, hub: [6, 12], arme: hinten, miene: { augen: "kneifen", mund: "gepresst" } }], [58, 9, { x: 872, hub: [16, 14] }], [70, 6, { kipp: -12, miene: { augen: "gross", mund: "o" } }], [86, 12, { x: 836, kipp: 0, biege: 0, hub: [0, 0], arme: [{}, { an: [40, 170], lage: "vorn" }], miene: { augen: "punkt", brau: -1, mund: "runter", seh: [.4, .8] } }], [102, "geh", 640, { arme: null }], [136, 12, { y: 742, x: 610, arme: [{}, {}], miene: { seh: [.8, .3], mund: "gerade", brau: null } }], [204, 10, { miene: { augen: "gross", mund: "o" } }], [284, 12, { arme: [{ ab: [24, 92], hand: "offen" }, { ab: [24, 92], hand: "offen" }], miene: { augen: "punkt", mund: "schief" } }]]);
    o.bauch = 40; o.inhalt = P => feld(P, -98, 0, 34, 262, "url(#p53l)", 5) + feld(P, -34, 150, 92, 62, WEISS, 5) + zeile(P, -20, 40, 172, 5) + zeile(P, -20, 20, 190, 5);
    // Die schlanke Datei biegt sich nach hinten durch
    const a = wspiel(f, { x: 440, y: 806, b: 118, h: 220, L: 88, w: 24, stand: 26, ecke: 30, gesicht: 74, auge: 46, saat: 5, armlang: 62, miene: { mund: "gerade", seh: [.6, 0] } }, [[104, "geh", 806, { miene: { mund: "froh" } }], [152, 12, { kipp: -56, biege: -44, hub: [26, 14], dir: 1, arme: [{ ab: [26, 12], hand: "offen" }, { ab: [26, 12], hand: "offen" }], miene: { augen: "kneifen", mund: "gepresst" } }], [164, "geh", 1250, { schritt: 17, takt: 6, arme: null }], [226, 14, { kipp: 0, biege: 0, hub: [0, 0], dir: 0, arme: [{}, {}], miene: { augen: "punkt", mund: "froh", seh: [0, 0] } }], [242, "geh", 1500, {}], [274, 12, { arme: jubel, miene: { augen: "froh", mund: "lachen", seh: [-.6, .4] } }]]);
    a.inhalt = P => [118, 138, 158, 178].map((v, i) => zeile(P, -38, [38, 26, 38, 8][i], v, 6)).join("");
    // Die gepackte legt sich flach und rutscht darunter durch
    const RU = 262, u = weich((f - RU) / 26), b = wspiel(f, { x: 230, y: 812, b: 82, h: 140, L: 62, w: 22, stand: 18, gesicht: 40, auge: 40, saat: 7, armlang: 52, miene: { mund: "gerade", seh: [.6, 0] } }, [[178, "geh", 700, { takt: 7, schritt: 26, miene: { mund: "froh" } }], [248, 14, { kipp: 88, hub: [30, 21], dir: 1, beine: [{ fuss: [664, 806], winkel: 60 }, { fuss: [676, 796], winkel: 60 }], arme: [{ zu: [980, 770], hand: "offen" }, { zu: [986, 796], hand: "offen", lage: "vorn" }], miene: { augen: "froh", mund: "lachen", seh: [0, 0] } }]]);
    const zug_ = P => feld(P, -41, 82, 82, 16, "url(#p53l)", 5) + feld(P, -8, 98, 16, 28, WEISS, 5);
    b.inhalt = zug_; let bild = blattwesen(b).svg; if (u > 0) bild = `<g transform="translate(${r1(480 * u)} 0)">${bild}</g>${u < 1 ? linie(`M${r1(600 + 470 * u)},790h-70M${r1(590 + 470 * u)},812h-110`, 5) : ""}`;
    setze(this.o, blattwesen(o).svg); setze(this.a, blattwesen(a).svg); setze(this.b, bild);
  }
};

/* ---- 499 Antrag im Trainingslager ----------------------------------------- */
const p53Training = {
  n: 300,
  baue(svg) {
    const fest = vieleck([[1490, 700], [1530, 700], [1470, 858], [1430, 858]], "url(#p53t)");
    Object.assign(this, buehne(svg, "p53t", 110, 1810, fest, "aht"));
  },
  zeige(f) {
    const Y = 800, X1 = 820, X2 = 1130, G = 4, AN = 194, ruh = [{ ab: [12, 8] }, { ab: [12, 8] }];
    // Hantel aus zwei Stempeln: aus dem Ständer zweimal über den Kopf
    const hoch = spanne(f, 64, 16, 88, 11) + spanne(f, 106, 14, 126, 12), HY = 632 - 232 * hoch + (f > 70 && f < 90 ? 4 * Math.sin(f * 2.2) : 0), griff = spanne(f, 52, 10, 140, 8), stempel = q => eck(q > 0 ? 100 : -150, -50, 50, 100, INK) + eck(q > 0 ? 150 : -168, -34, 18, 68);
    // Ständer und Hantel stehen immer vor dem Blatt
    const hantel = eck(706, 640, 18, 184) + eck(916, 640, 18, 184) + eck(690, 816, 50, 14) + eck(900, 816, 50, 14) + an(X1, HY, eck(-104, -8, 208, 16) + stempel(-1) + stempel(1));
    // Zerknittert am Start; mit jeder Übung wird das Blatt glatter
    const glatt = .3 * weich((f - 64) / 40) + .35 * weich((f - 106) / 30) + .35 * weich((f - 206) / 20), halt = { an: [16, 190], lage: "vorn" };
    const s = wspiel(f, { x: 270, y: Y, b: 178, h: 246, L: 92, stand: 40, ecke: 34, gesicht: 66, auge: 64, saat: 3, armlang: 88, biege: 15, miene: { mund: "gerade", brau: -1, seh: [.6, 0] } }, [
      [4, "geh", X1, { lauf: true, takt: 7, schritt: 28, miene: { augen: "punkt", mund: "o" } }], [54, 10, { arme: [-1, 1].map(q => ({ zu: [X1 + q * 62, 632], hand: "faust", lage: "vorn" })), miene: { augen: "kneifen", mund: "gepresst", brau: 1 } }],
      [142, 10, { arme: ruh, biege: 5, miene: { augen: "punkt", mund: "froh", brau: null } }], [154, "geh", X2, {}], [AN - 8, 10, { arme: [{}, { zu: [1268, 636], hand: "offen", lage: "vorn" }] }], [AN + 8, 12, { arme: [{}, halt], biege: 0, miene: { seh: [.2, .8] } }],
      [AN + 26, "geh", 1640, { lauf: true, takt: 7, schritt: 28, arme: [undefined, halt], miene: { seh: [.6, 0], mund: "froh" } }], [272, 14, { arme: [{ ab: [130, 22], hand: "offen" }, { ab: [130, 22], hand: "offen" }], miene: { augen: "froh", mund: "lachen", seh: [0, 0] } }]]);
    if (griff > 0) s.arme = s.arme.map((a, i) => f >= 64 && f < 142 ? { zu: [X1 + (i ? 62 : -62), HY], hand: "faust", lage: "vorn" } : a);
    s.knitter = 11 * (1 - glatt); s.hub = [s.hub?.[0] || 0, (s.hub?.[1] || 0) + 14 * spanne(f, 58, 8, 76, 8) + 12 * spanne(f, 100, 6, 112, 8)];
    const anlage = (g = 1) => eck(-34, -44, 68, 88) + linie("M-18,-20h36M-18,-4h36", 3.5) + eck(-14, 8, 28, 26, GRUEN, 3.5) + eck(-9, -56, 18, 24), klebt = f >= AN + 20;
    s.inhalt = (P, w) => [124, 146, 168].map((v, i) => zeile(P, -56, [44, 56, 10][i], v, 6)).join("") + (glatt < .9 ? linie([[-70, 20, -30, 60], [-30, 60, -66, 110], [60, 100, 20, 140], [20, 140, 70, 200], [-40, 236, -10, 196]].map(q => `M${P(q[0], q[1]).map(r1)}L${P(q[2], q[3]).map(r1)}`).join(""), 3) : "") + (klebt ? an(...P(28, 190), anlage(), w(190)) : "");
    let w = blattwesen(s); if (f >= AN + 2 && !klebt) { const q = w.haende[1], z = w.P(28, 190), u = weich((f - AN - 8) / 12); s.ding = an(mische(q[0] + 18, z[0], u), mische(q[1] - 20, z[1], u), anlage()); w = blattwesen(s); }
    const vorHantel = f >= 54 && f < 148; setze(this.h, vorHantel ? "" : hantel);
    if (vorHantel) { s.ding = hantel; w = blattwesen(s); } setze(this.a, w.svg);
    // Der Trainer mit Trillerpfeife gibt die fehlende Anlage weiter
    const gibt = spanne(f, 170, 12, AN + 2, 12), p = spielt(f, { x: 1386, y: 830, g: G, blick: 270, wer: "brille", saat: 6, mund: "ruhig", arme: [{}, { winkel: [16, 66] }] }, [[20, 10, { augen: "gross", brauen: "tief", mund: "o" }], [132, 10, { augen: "punkt", brauen: "keine", mund: "froh" }], [AN + 24, 14, { blick: 360 }], [AN + 40, 14, { blick: 400, arme: [{}, {}] }], [262, 14, { arme: [{ winkel: [18, 60] }, { winkel: [138, 26], hand: "offen" }], augen: "froh", mund: "lachen" }]]);
    if (f < AN + 24) { const tr = [1296, 624], r0 = MENSCH.stelle({ ...p, ding: "@@" }).haende[1]; p.arme = [p.arme[0], { von: { zu: r0, lage: "vorn" }, nach: { zu: tr, hand: "offen", lage: "vorn" }, t: gibt }]; const h = MENSCH.stelle({ ...p, ding: "@@" }).haende[1]; if (f < AN + 2) p.ding = an(h[0] - 14, h[1] - 14, anlage()); }
    setze(this.t, mensch(p));
  }
};

/* ---- 500 Datensatz beim Friseur ------------------------------------------- */
const p53Friseur = {
  n: 290,
  baue(svg) {
    const fest = eck(690, 356, 300, 330, INK) + eck(806, 700, 68, 92) + eck(740, 784, 200, 20) + eck(660, 660, 360, 44) + eck(640, 560, 44, 144) + eck(996, 560, 44, 144);
    Object.assign(this, buehne(svg, "p53f", 330, 1590, fest, "ashpv"));
  },
  zeige(f) {
    const X = 840, G = 4.7, SP = [2, 1, 0, 3, 4].map((k, i) => [k, i]), schnitt = [148, 116, 84, 100, 132].map((_, i) => [150, 128, 106, 84, 62][i]), sieht = weich((f - 172) / 10);
    // Tabelle auf dem Drehstuhl; die Beine hängen vor dem Sitz
    const spiegel = spanne(f, 178, 16, 999, 1), s = wspiel(f, { x: X, y: 800, b: 236, h: 276, L: 128, w: 26, armlang: 84, stand: 54, gesicht: 104, auge: 78, saat: 3, beine: [{ fuss: [784, 762] }, { fuss: [896, 762] }], arme: [{ zu: [664, 552], lage: "vorn" }, { zu: [1016, 552], lage: "vorn" }], miene: { mund: "gerade", augen: "punkt" } }, [
      [166, 10, { miene: { augen: "gross", mund: "o" } }], [180, 14, { arme: [{ zu: [664, 552], lage: "vorn" }, { zu: [1016, 552], lage: "vorn" }], miene: { seh: [.9, .2] } }], [218, 12, { arme: [{ an: [-84, 40], hand: "offen", lage: "vorn" }, { zu: [1016, 552], lage: "vorn" }], miene: { augen: "froh", mund: "lachen" } }]]);
    s.kipp = 1.5 * Math.sin((f - 220) * .16) * weich((f - 226) / 10);
    const B = 236 / 5; s.inhalt = P => feld(P, -118, 0, 236, 34, "url(#p53f)", 5) + [1, 2, 3, 4].map(i => linie(`M${P(-118 + i * B, 172).map(r1)}L${P(-118 + i * B, 276).map(r1)}`, 3.5)).join("") + [172, 206, 240].map(v => linie(`M${P(-118, v).map(r1)}L${P(118, v).map(r1)}`, 3.5)).join("");
    setze(this.a, blattwesen(s).svg);
    // Überlange Spalten: oben fest, unten schwingen sie; nach dem Schnitt bleibt ein kurzer Rest, der Rest fällt
    const lang = [250, 292, 270, 300, 256], kurz = 46, Y0 = 396, str = (i, von, bis, dreh = 0, dx = 0, dy = 0) => { const x = X - 118 + i * B, n = Math.ceil((bis - von) / 34); let g = eck(x + 2, Y0 + von, B - 4, bis - von, WEISS, 5); for (let j = 1; j < n; j++) g += linie(`M${r1(x + 2)},${r1(Y0 + von + j * 34)}h${r1(B - 4)}`, 3.5); return `<g transform="translate(${r1(dx)} ${r1(dy)}) rotate(${r1(dreh)} ${r1(x + B / 2)} ${r1(Y0 + (dy || dx ? (von + bis) / 2 : 0))})">${g}</g>`; };
    let h = "", l = ""; for (let i = 0; i < 5; i++) { const t = f - schnitt[i], sw = 1.6 * Math.sin(f * .09 + i * .7); if (t < 0) h += str(i, 0, lang[i], sw); else { h += str(i, 0, kurz, sw); const v = Math.min(t / 17, 1), ziel = 806 - Y0 - 24 - (kurz + lang[i]) / 2 + (i % 2) * 14; l += str(i, kurz, lang[i], 90 * v * (i % 2 ? 1 : -1), (i - 2) * 34 * v + (i > 2 ? 40 : -40) * v, ziel * v * v); } }
    setze(this.s, h); setze(this.h, l);
    // Friseurin mit Schere, danach mit dem Handspiegel
    const wo = schnitt.map((t, i) => [t, X - 118 + (i + .5) * B, Y0 + kurz]), reihe = wo.slice().sort((a, b) => a[0] - b[0]); let z = [1080, 520]; for (const [t, x, y] of reihe) z = lerp2(z, [x + 116, y + 10], weich((f - t + 17) / 14)); z = lerp2(z, [1120, 560], weich((f - 156) / 12));
    const weit = klemme((1010 - z[0]) / 160, 0, 1.3), auf = 1 - reihe.reduce((a, [t]) => a + spanne(f, t - 3, 3, t + 2, 5), 0), px = 1176, arb = f < 168;
    const gibt = weich((f - 170) / 14), sp = lerp2([1120, 560], [1050, 556], gibt), hand = arb ? z : sp;
    const p = { x: px, y: 806, g: G, blick: -58, wer: "dutt", saat: 5, lid: MENSCH.lid(f, 5), lehne: 5 + 22 * weit * (arb ? 1 : 1 - gibt), huefte: [-5 * weit * (arb ? 1 : 1 - gibt), 1.5 * weit * (arb ? 1 : 1 - gibt)], mund: f > 200 ? "lachen" : "ruhig", augen: f > 200 ? "froh" : "punkt", seh: [0, .3], arme: [{ winkel: [20, 60], lage: "hinten" }, { zu: hand, hand: "faust", lage: "vorn" }] };
    const kl = a => an(0, 0, vieleck([[0, -5], [-122, -3], [-122, 3], [0, 7]], WEISS, 3.5), a), greif = MENSCH.stelle({ ...p, ding: "@@" }).haende[1], schere = an(greif[0] - 6, greif[1], kl(16 * auf) + kl(-16 * auf) + eck(-2, -24, 26, 20, WEISS, 5) + eck(-2, 6, 26, 20, WEISS, 5) + eck(-14, -4, 9, 9, INK, 2));
    const glas = an(sp[0], sp[1], eck(-7, -8, 14, 64) + eck(-52, -124, 104, 118) + vieleck([[-38, -110], [38, -110], [38, -20], [-38, -20]], GRUEN, 3.5) + linie("M-20,-44L6,-92M2,-36L20,-70", 5), -12);
    p.ding = arb ? schere : glas; setze(this.p, mensch(p));
    setze(this.v, "");
  }
};

/* ---- 501 Kopien im Gleichschritt ------------------------------------------ */
const p53Kopien = {
  n: 230,
  baue(svg) {
    this.S = 880; const g = buehne(svg, "p53k", 90, 1830, "", "sabcdv"); Object.assign(this, g);
    this.reihe = [g.d, g.c, g.b, g.a]; this.start = [640, 420, 200, -20]; this.weite = 1010;
    // Bild, in dem jedes Blatt am Stein ankommt
    this.stolpert = this.start.map(x => { for (let f = 0; f < 200; f++) if (this.gang(f, x).x > this.S - 46) return f; });
  },
  gang(f, von) { return wesengang(f, { von, bis: von + this.weite, y: 800, ab: 8, L: 82, weit: 34, takt: 11, schritt: 23, arm: [18, 22] }); },
  zeige(f) {
    setze(this.s, vieleck([[this.S - 26, 806], [this.S - 16, 776], [this.S + 18, 776], [this.S + 28, 806]], GRUEN));
    let v = "";
    this.reihe.forEach((g, i) => {
      const w = this.gang(f, this.start[i]), t = this.stolpert[i], u = klemme((f - t) / 30, 0, 1), k = Math.sin(Math.PI * Math.pow(u, .62)), nach = weich((f - t - 6) / 12), ende = 8 + w.dauer, um = weich((f - ende - 8 - i * 7) / 10), T = ende + 8;
      const arme = w.unterwegs ? w.arme : [{ ab: [12, 8] }, { ab: [12, 8] }];
      const s = { ...w, b: 150, h: 208, L: 82, w: 24, stand: 34, armlang: 66, gesicht: 54, auge: 54, ecke: 46 * nach, kipp: w.kipp + 36 * k, biege: w.biege + 22 * k, hub: [w.hub[0] + 30 * k, w.hub[1] + 9 * k], arme: arme.map(a => k > 0 ? { von: a, nach: { ab: [104, 18], hand: "offen" }, t: Math.min(k * 1.5, 1) } : a), fuell: i ? "url(#p53k)" : WEISS,
        miene: { lid: MENSCH.lid(f, 2 + i), augen: u > 0 && u < .8 ? "gross" : "punkt", mund: u > 0 && u < .8 ? "o" : f >= T + i * 7 ? "runter" : u >= .8 ? "schief" : "froh", brau: u >= .8 && f >= T ? -1 : null, seh: [mische(.6, i ? .7 : -.8, um), .1] } };
      if (!i && um > 0) s.kipp -= 3 * um;
      s.inhalt = P => [104, 126, 148, 170].map((q, j) => zeile(P, -50, [50, 36, 50, 6][j], q, i ? 5 : 8)).join("") + (i ? "" : feld(P, 12, 164, 40, 28, INK, 5));
      setze(g, blattwesen(s).svg); v += stoss(this.S - 6, 772, (f - t) / 12, 26, 4, -160, -60);
    });
    setze(this.v, v);
  }
};

/* ---- 502 Passwort an der Hantel ------------------------------------------- */
const p53Hantel = {
  n: 270,
  baue(svg) { Object.assign(this, buehne(svg, "p53h", 330, 1590, "", "a")); },
  zeige(f) {
    const ZE = ["•", "•", "•", "•", "K", "7", "#", "f", "•", "?", "9", "%"], mehr = [[84, 6], [128, 9], [172, 12]], CX = 960, B0 = 236;
    const zahl = mehr.reduce((a, [t, n]) => f >= t ? n : a, 4), breit = B0 + 76 * mehr.reduce((a, [t]) => a + feder(f, t, 14), 0), fein = weich((f - 206) / 14);
    // Je mehr Zeichen, desto höher und ruhiger die Hantel
    let by = 560; for (const [a, n, y] of [[28, 14, 536], [46, 10, 566], [66, 16, 512], [88, 12, 548], [108, 16, 482], [132, 12, 530], [152, 16, 446], [176, 12, 500], [192, 16, 430]]) by = mische(by, y, weich((f - a) / n));
    const schwer = 1 - weich((f - 60) / 120), zitt = (3.4 * Math.sin(f * 2.3) + 1.6 * Math.sin(f * 3.7)) * schwer, kippt = 1.4 * Math.sin(f * 1.9) * schwer + 1.8 * Math.sin((f - 216) * .13) * fein;
    const hand = d => { const a = kippt * Math.PI / 180; return [CX + d * Math.cos(a), by + zitt + d * Math.sin(a)]; }, X = mische(CX, CX - 118, weich((f - 196) / 16));
    const s = wspiel(f, { x: CX, y: 800, b: B0, h: 156, L: 88, w: 28, stand: 62, gesicht: 42, auge: 62, saat: 4, miene: { augen: "kneifen", mund: "welle", brau: -1 } }, [[84, 8, { miene: { augen: "gross", mund: "o" } }], [104, 8, { miene: { augen: "kneifen", mund: "gepresst", brau: 1 } }], [128, 8, { miene: { augen: "punkt", mund: "froh", brau: null } }], [196, 16, { x: CX - 118 }], [214, 10, { miene: { augen: "froh", mund: "lachen" } }]]);
    s.b = breit; s.armlang = 104; s.schulter = 62; s.hub = [zitt * .3, 20 * schwer + (by - 500) * .12 * (1 - fein)]; if (f > 220) s.kipp = 2 * Math.sin((f - 220) * .13);
    const gr = Math.min(breit / 2 - 26, 150), rechts = hand(mische(gr, 0, fein));
    s.arme = [{ von: { zu: hand(-gr), hand: "faust", lage: "vorn" }, nach: { an: [-breit / 2 - 6, 118], hand: "faust" }, t: fein }, { zu: [rechts[0], rechts[1] + 20 * fein], hand: fein > .5 ? "zeigen" : "faust", lage: "vorn" }];
    s.inhalt = P => { const n = zahl, br = breit - 40, da = br / Math.max(n, 5); return feld(P, -br / 2, 84, br, 54, f >= 214 ? GRUEN : PAPIER, 5) + ZE.slice(0, n).map((z, i) => { const q = P((i - (n - 1) / 2) * Math.min(da, 34), 111); return z === "•" ? `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="8"/>` : `<text x="${r1(q[0])}" y="${r1(q[1] + 12)}" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="36">${z}</text>`; }).join(""); };
    const platte = q => eck(q > 0 ? 300 : -344, -92, 44, 184, INK) + eck(q > 0 ? 344 : -376, -64, 32, 128);
    s.ding = an(CX, by + zitt, eck(-404, -8, 808, 16) + platte(-1) + platte(1), kippt);
    // Der Finger trägt die Hantel von unten: Arm hinter der Stange
    if (fein > .5) { s.hinten = s.ding; s.ding = ""; }
    setze(this.a, blattwesen(s).svg);
  }
};

/* ---- 503 Anhang auf der Treppe -------------------------------------------- */
const p53Treppe = {
  n: 320,
  baue(svg) {
    const X0 = 430, B = 180, S = 66, dx = 44, dy = -50; let fl = "", kante = [[X0, 846]];
    for (let i = 0; i < 5; i++) { const x = X0 + i * B, y = 846 - S * (i + 1), e = i === 4 ? 2010 : x + B; fl += vieleck([[x, y], [e, y], [e + dx, y + dy], [x + dx, y + dy]]); kante.push([x, y], [e, y]); }
    kante.push([2010, 846]);
    const fest = fl + vieleck(kante);
    Object.assign(this, buehne(svg, "p53x", 90, 2100, fest, "kasv"));
  },
  zeige(f) {
    const ort = i => i < 0 ? [262, 806] : [430 + 180 * i + 104, 806 - 66 * (Math.min(i, 4) + 1)], T0 = 12, T = 23, ZUG = 6, OBEN = T0 + ZUG * T, WEG = OBEN + 14, NEU = 206, HOCH = 240, ST = 10;
    const zwei = f >= NEU, basis = { b: 128, h: 88, L: 58, w: 22, stand: 26, armlang: 56, schulter: 44, gesicht: 34, auge: 44, saat: 3 };
    // Erster Weg: eine Stufe voraus, dann mit dem Gurt ziehen
    const L1 = []; for (let i = 0; i < ZUG; i++) { const t = T0 + i * T, q = ort(i + 1); L1.push([t, 9, { x: q[0], y: q[1], kipp: 0, miene: { augen: "punkt", mund: "gerade" } }]); L1.push([t + 9, 8, { kipp: 20, hub: [12, 4], miene: { augen: "kneifen", mund: "gepresst", brau: 1 } }], [t + 18, 5, { kipp: 6, hub: [0, 0] }]); }
    L1.push([OBEN, 10, { kipp: 0, hub: [0, 0], arme: [{ ab: [12, 8] }, { an: [34, 6], lage: "vorn" }], miene: { augen: "zu", mund: "o", brau: null } }], [WEG, "geh", 2020, { lauf: true, takt: 6, schritt: 34, miene: { augen: "punkt", mund: "froh" } }]);
    // Zweiter Weg: leicht, mit dem Schlüssel in der Hand
    const traegt = [{ ab: [20, 10] }, { ab: [74, 66], hand: "faust", lage: "vorn" }], L2 = [[NEU, "geh", 262, { lauf: true, takt: 6, schritt: 28, arme: [undefined, traegt[1]] }]];
    for (let i = 0; i < 5; i++) { const q = ort(i); L2.push([HOCH + i * ST, ST, { x: q[0], y: q[1], hub: [0, i % 2 ? -3 : 3], kipp: i % 2 ? 4 : -4 }]); }
    L2.push([HOCH + 5 * ST, 12, { hub: [0, 0], kipp: 0, arme: [{ ab: [120, 20], hand: "offen" }, { ab: [110, 30], hand: "faust", lage: "vorn" }], miene: { augen: "froh", mund: "lachen" } }]);
    // Schrankkoffer: jeder Ruck eine Stufe
    let K = ort(-1), dreh = 0; for (let i = 0; i < ZUG; i++) { const u = klemme((f - T0 - i * T - 9) / 12, 0, 1); if (u <= 0) break; const a = ort(i - 1), b = ort(i), v = weich(u); K = [mische(a[0], b[0], weich(u * 1.3 - .3)), mische(a[1], b[1], weich(u * 1.6)) - (i < 5 ? 10 : 0) * Math.sin(Math.PI * v)]; dreh = 9 * Math.sin(Math.PI * u) * (u < .8 ? 1 : -.4); }
    const koffer = eck(-92, -172, 184, 172, INK) + feld((u, v) => [u, v], -92, -118, 184, 16, WEISS, 5) + eck(-70, -172, 18, 172) + eck(52, -172, 18, 172) + eck(-18, -128, 36, 36) + eck(-5, -116, 10, 14, INK, 2) + linie("M-34,-172v-18h68v18", 9);
    setze(this.k, an(K[0], K[1], koffer, dreh));
    let s = zwei ? wspiel(f, { x: -90, y: 806, ...basis, miene: { mund: "froh", seh: [.5, 0] }, arme: traegt }, L2) : wspiel(f, { x: ort(0)[0] + 0, y: ort(0)[1], ...basis, miene: { mund: "gerade", seh: [-.6, .2] }, arme: [{ an: [-30, 52], lage: "vorn", hand: "faust" }, { an: [-2, 60], lage: "vorn", hand: "faust" }] }, L1.slice(0));
    if (!zwei && f < T0 + 9 + 0) s = { ...s };
    s.inhalt = P => linie(`M${P(-64, 0).map(r1)}L${P(0, 12).map(r1)}L${P(64, 0).map(r1)}`, 3.5);
    let w = blattwesen(s), gurt = "";
    if (!zwei && f < OBEN + 6) { const h = w.haende[0], a = [K[0] + 88, K[1] - 142], straff = spanne((f - T0) % T, 7, 4, 17, 5); gurt = linie(`M${a.map(r1)}Q${r1((a[0] + h[0]) / 2)},${r1((a[1] + h[1]) / 2 + 34 * (1 - straff))} ${h.map(r1)}L${w.haende[1].map(r1)}`, 9); s.ding = gurt; w = blattwesen(s); }
    if (zwei) { const h = w.haende[1]; s.ding = an(h[0], h[1], vieleck([[-20, -66], [20, -66], [20, -30], [6, -30], [6, 26], [-6, 26], [-6, -30], [-20, -30]], GRUEN) + eck(-8, -56, 16, 14, PAPIER, 3.5) + vieleck([[6, 12], [20, 12], [20, 24], [6, 24]], GRUEN), 8); w = blattwesen(s); }
    setze(this.a, w.svg);
  }
};

/* ---- 504 Tabelle am Springseil -------------------------------------------- */
const p53Seil = {
  n: 312,
  baue(svg) { Object.assign(this, buehne(svg, "p53s", 90, 1830, "", "hlrabcdv")); },
  zeige(f) {
    const XS = [650, 850, 1050, 1250], TB = [40, 108, 190, 222, 254, 286], SP = [54, 122, 190, 222, 254, 286], G = 4, PI = Math.PI;
    // Lage des Seils: 0 oben, π am Boden; zweimal bleibt es an der vierten Spalte hängen
    let phi = 0; if (f < 40) phi = PI * weich((f - 14) / 26 * .5) * 2; else if (f < 64) phi = PI; else if (f < 84) phi = PI * (1 - weich((f - 64) / 20)); else if (f < 108) phi = PI * 2 * weich((f - 84) / 24 * .5); else if (f < 132) phi = PI; else if (f < 152) phi = PI * (1 - weich((f - 132) / 20)); else if (f < 174) phi = 0; else if (f < 190) phi = PI * ((f - 174) / 16) ** 1.3; else if (f < 302) phi = PI + (f - 190) / 16 * PI; else phi = 8 * PI;
    const rueck = f >= 64 && f < 84 || f >= 132 && f < 152, vorn = rueck || Math.sin(phi) >= -1e-9, HY = 590, h = [[330 + 12 * Math.sin(phi), HY - 24 * Math.cos(phi)], [1590 - 12 * Math.sin(phi), HY - 24 * Math.cos(phi)]];
    const p = []; for (let i = 0; i <= 40; i++) { const u = i / 40, y = mische(h[0][1], h[1][1], u) - 330 * Math.cos(phi) * (1 - Math.pow(Math.abs(2 * u - 1), 2.4)); p.push([mische(h[0][0], h[1][0], u), Math.min(y, 806 + (vorn ? 8 : -8))]); }
    const seil = `<path d="M${p.map(q => q.map(r1).join(",")).join("L")}" fill="none"${st(8, ' stroke-linecap="round"')}/>`; setze(this.h, vorn ? "" : seil); setze(this.v, vorn ? seil : "");
    // Zwei Personen schwingen
    [[this.l, 246, 90, "brille", 0], [this.r, 1674, 270, "dutt", 1]].forEach(([g, x, blick, wer, i]) => setze(g, mensch({ x, y: 806, g: G, blick, wer, saat: 3 + i, lid: MENSCH.lid(f, 3 + i), mund: f >= 190 ? "lachen" : f >= 44 && f < 70 || f >= 112 && f < 170 ? "klein" : "laecheln", augen: f >= 222 ? "froh" : "punkt", huefte: [0, 1.4 + 1.4 * Math.cos(phi)], arme: i ? [{ winkel: [8, 20] }, { zu: h[1], hand: "faust", lage: "vorn" }] : [{ zu: h[0], hand: "faust", lage: "vorn" }, { winkel: [8, 20] }] })));
    // Spalten: Knie beugen, abspringen, Beine anziehen, federnd landen
    XS.forEach((x, i) => {
      const vier = i === 3, T = vier ? SP : TB, zaehlt = vier ? spanne(f, 136, 12, 172, 8) : 0, schaut = !vier && f >= 44 && f < 172 && !(f > 92 && f < 112); let hoch = 0, tief = 0;
      for (const t of T) { const v = (f - t + 10) / 20; if (v > 0 && v < 1) hoch = 82 * 4 * v * (1 - v); tief = Math.max(tief, spanne(f, t - 20, 7, t - 12, 4), spanne(f, t + 9, 3, t + 12, 8)); }
      const o = { x, y: 800, b: 122, h: 246, L: 84, w: 24, armlang: 62, stand: 30, gesicht: 92, auge: 50, kipp: vier ? -3 * zaehlt : 0, hub: [0, 20 * tief - hoch], beine: [-1, 1].map(q => ({ fuss: [x + q * 30, 800 - hoch - 20 * klemme(hoch / 60, 0, 1)], winkel: 0 })), miene: { lid: MENSCH.lid(f, 4 + i), augen: f >= 296 ? "froh" : vier && f >= 38 && f < 64 ? "gross" : "punkt", mund: f >= 190 ? "lachen" : vier ? (zaehlt > .3 ? "o" : f >= 40 ? "runter" : "froh") : schaut ? "gerade" : "froh", brau: vier && f >= 40 && f < 186 ? -1 : null, seh: zaehlt > .3 ? [-.6, .7] : schaut ? [.9, 0] : [0, 0] } };
      const schw = klemme(hoch / 70, 0, 1), arm = { ab: [mische(14, 78, schw), mische(10, 34, schw)], hand: schw > .5 ? "offen" : "locker" }, tipp = Math.floor((f - 146) / 7);
      o.arme = [zaehlt > 0 ? { von: arm, nach: { an: [-26, 150], hand: "offen", lage: "vorn" }, t: zaehlt } : arm, zaehlt > 0 ? { von: arm, nach: { an: [4 + 7 * Math.abs(Math.sin((f - 146) * PI / 7)), 140 - 5 * klemme(tipp, 0, 3)], hand: "zeigen", lage: "vorn" }, t: zaehlt } : arm];
      if (f >= 300) { const u = weich((f - 300) / 9); o.arme = o.arme.map(a => ({ von: a, nach: { ab: [140, 20], hand: "offen" }, t: u })); }
      o.inhalt = P => feld(P, -61, 0, 122, 44, vier ? GRUEN : "url(#p53s)", 5) + [146, 180, 214].map((v, j) => linie(`M${P(-61, v).map(r1)}L${P(61, v).map(r1)}`, 3.5) + zeile(P, -40, [24, 6, 34][(i + j) % 3], v + 17, 6)).join("");
      setze(this["abcd"[i]], blattwesen(o).svg);
    });
  }
};

/* ---- 505 Bericht zieht den Bauch ein --------------------------------------- */
const p53Bericht = {
  n: 294,
  baue(svg) {
    const wand = `<path d="M560,206H1760V734H560ZM700,330V734H892V330ZM1050,330V604H1640V330Z" fill="${WEISS}" fill-rule="evenodd"${st(5)}/>`;
    const innen = eck(690, 320, 212, 414, INK, 5) + eck(1040, 320, 610, 300, PAPIER, 5);
    const g = buehne(svg, "p53b", 130, 1810, innen, "irtwa"); Object.assign(this, g);
    g.w.innerHTML = wand + eck(1034, 604, 622, 20) + eck(684, 314, 224, 16) + eck(684, 330, 16, 404) + eck(892, 330, 16, 404);
  },
  zeige(f) {
    const TX = 796, SP = 142, DU = 166, IN = DU + 18, L = 84, stoss_ = [60, 88], bh = 286;
    const blattinhalt = P => [122, 144, 166].map((v, j) => zeile(P, -48, f >= 254 ? -4 : [48, 34, 12][j], v, 6)).join("") + feld(P, -48, 186, 40, 26, "url(#p53b)", 3.5) + (f >= 254 ? feld(P, 8, 112, 50, 50, GRUEN, 5) + haken(...P(33, 137), 38, 8) : "");
    const dick = (o, P, lagen = 5) => { let g = ""; for (let i = lagen; i > 0; i--) { const d = i * 9; g += vieleck([P(-o.b / 2 + d, -d), P(o.b / 2 + d, -d), P(o.b / 2 + d, o.h - d), P(-o.b / 2 + d, o.h - d)], WEISS, i === lagen ? 5 : 3.5); } return g; };
    // Der dicke Bericht: geht zur Tür, eckt zweimal an, holt Luft
    let rest;
    if (f < SP) {
      const luft = weich((f - 114) / 16), s = wspiel(f, { x: 330, y: 812, b: 300, h: bh, L, w: 28, stand: 66, gesicht: 74, auge: 74, saat: 3, armlang: 74, miene: { mund: "froh", seh: [.6, 0] } }, [[4, "geh", TX, { takt: 7 }], [62, 9, { miene: { augen: "kneifen", mund: "o" } }], [74, 8, { miene: { augen: "punkt", brau: 1, mund: "gerade" } }], [90, 9, { miene: { augen: "kneifen", mund: "gepresst" } }], [102, 9, { miene: { augen: "punkt", brau: -1, mund: "runter", seh: [.5, .6] } }], [114, 12, { arme: [{ an: [-70, 190], lage: "vorn", hand: "offen" }, { an: [70, 190], lage: "vorn", hand: "offen" }], miene: { augen: "zu", brau: null, mund: "o" } }]]);
      const druck = stoss_.reduce((a, t) => a + spanne(f, t - 6, 6, t + 2, 9), 0); s.hub = [s.hub?.[0] || 0, (s.hub?.[1] || 0) - 26 * druck - 6 * luft]; s.b = 300 - 10 * druck + 26 * luft; s.bauch = 24 + 26 * luft; s.kipp = (s.kipp || 0) + 2.4 * druck * (f < 78 ? 1 : -1);
      const P = wesenlage(s).P; s.inhalt = Q => feld(Q, -110, 128, 220, 20, "url(#p53b)", 3.5) + [168, 190, 212, 234].map((v, j) => zeile(Q, -108, [108, 80, 108, 40][j], v, 6)).join("");
      setze(this.a, dick(s, P) + blattwesen(s).svg + stoss_.map(t => stoss(TX - 164, 500, (f - t) / 12, 16, 3, 150, 210) + stoss(TX + 190, 500, (f - t) / 12, 16, 3, -30, 30)).join("")); setze(this.i, "");
    } else {
      // Eine Seite löst sich, der Rest setzt sich neben die Tür und wartet mit einer Klammer
      const v = weich((f - SP) / 20), rx = mische(TX, 390, v), r = { x: rx, y: 836, b: mische(300, 280, v), h: 262, L: mische(L + 24, 34, v), w: 28, stand: 70, gesicht: 84, auge: 70, armlang: 70, beinlang: 40, kipp: -5 * Math.sin(Math.PI * v), beine: [{ fuss: [rx - 74, 836 - 30 * Math.sin(Math.PI * v)] }, { fuss: [rx + 74, 836 - 30 * Math.sin(Math.PI * v)] }], arme: [{ an: [-60, 200], lage: "vorn" }, { an: [60, 200], lage: "vorn" }], miene: { lid: MENSCH.lid(f, 8), augen: f > 262 ? "froh" : "punkt", mund: f > 262 ? "froh" : "gerade", seh: [.8, -.2] } };
      const RP = wesenlage(r).P; r.inhalt = Q => [150, 172, 226].map((z, j) => zeile(Q, -100, [100, 60, 80][j], z, 6)).join(""); r.vorn = linie(`M${RP(-90, -56).map(r1)}V${r1(RP(0, 40)[1])}h30V${r1(RP(0, -34)[1])}h-18V${r1(RP(0, 24)[1])}`, 6);
      rest = dick(r, RP) + blattwesen(r).svg;
      const q = wspiel(f, { x: TX, y: 812, b: 150, h: 236, L, w: 24, stand: 32, ecke: 34, gesicht: 60, auge: 54, saat: 3, armlang: 66, miene: { augen: "zu", mund: "gepresst" }, arme: [{ ab: [10, 8] }, { ab: [10, 8] }] }, [[SP + 12, 8, { miene: { augen: "gross", mund: "froh" } }], [DU, 16, { y: 728, miene: { augen: "punkt" } }], [IN, "geh", 1190, { takt: 7 }], [252, 10, { arme: [{ ab: [130, 24], hand: "offen" }, { ab: [130, 24], hand: "offen" }], miene: { augen: "froh", mund: "lachen" } }]]);
      const platzt = spanne(f, SP, 3, SP + 5, 12); q.b = 150 + 90 * platzt; q.inhalt = blattinhalt; const bild = blattwesen(q).svg, drin = f >= DU + 7;
      setze(this.i, drin ? bild : ""); setze(this.a, rest + (drin ? "" : bild));
    }
    // Die Leserin am Tisch hinter dem Fenster
    const les = spielt(f, { x: 1500, y: 722, g: 3.75, blick: 0, wer: "dutt", saat: 7, mund: "ruhig", arme: [{ winkel: [14, 74], lage: "vorn" }, { winkel: [14, 74], lage: "vorn" }] }, [[56, 10, { seh: [-.9, 0], brauen: "hoch" }], [104, 10, { mund: "klein" }], [206, 14, { blick: 305, brauen: "keine", seh: [0, .1], mund: "ruhig" }], [236, 10, { kopf: { neig: 6 } }], [252, 12, { kopf: { neig: 0 }, augen: "froh", mund: "lachen", arme: [{ winkel: [30, 96], hand: "daumen", lage: "vorn" }, { winkel: [14, 74], lage: "vorn" }] }]]);
    setze(this.r, mensch(les)); setze(this.t, eck(1330, 566, 330, 18));
  }
};

Object.assign(EFFEKTE, { p53Waage, p53Regel, p53Limbo, p53Training, p53Friseur, p53Kopien, p53Hantel, p53Treppe, p53Seil, p53Bericht });
}
