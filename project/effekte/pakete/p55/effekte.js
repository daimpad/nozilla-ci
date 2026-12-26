/* Paket 55: Verwandte des Amtsschimmels, Redewendungen als Amtspersonen. Bauweise siehe pipeline/LIESMICH.md.
   Wiederverwendbar: hirschkopf, geweih, bockkopf, katze, schnecke, kroete, eule, wasserkopf, strohmann. Jede Figur nimmt Miene und Blick
   (tiermiene in kern/tiere.js) und zeichnet Kopf, Augen und Glieder getrennt. */
"use strict";
{
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), sanft = t => { t = klemme(t); return t * t * (3 - 2 * t); }, zwei = (a, b, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u)];
const linie = (d, w = 3.5, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${mehr}/>`;
const form = (d, fill = WEISS, w = 5, mehr = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const eck = (x, y, b, h, fill = WEISS, w = 5) => vieleck([[x, y], [x + b, y], [x + b, y + h], [x, y + h]], fill, w);
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const rohr = (d, dick, w = 5, fill = WEISS) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${dick + 2 * w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${dick}" stroke-linecap="round" stroke-linejoin="round"/>`;
const an = (svg, x, y, s = 1, w = 0, sx = s) => `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}${s !== 1 || sx !== 1 ? ` scale(${sx.toFixed(3)} ${s.toFixed(3)})` : ""}">${svg}</g>`;
const haken = (x, y, g, w = 9) => linie(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
/* Schlagstriche um einen Punkt, wachsen in 9 Bildern */
const schlag = (n, x, y, r = 50, m = 6, von = Math.PI, bis = PI2, w = 5) => { if (n < 0 || n >= 9) return ""; let d = ""; for (let i = 0; i < m; i++) { const a = von + (bis - von) * i / (m - 1), q = r + n * 6; d += `M${ecken([[x + q * Math.cos(a), y + q * Math.sin(a)]])}L${ecken([[x + (q + 28) * Math.cos(a), y + (q + 28) * Math.sin(a)]])}`; } return linie(d, w); };
/* Mienen im Lauf: folge von [Bild, Name], Wechsel in 7 Bildern */
const miene = (f, l) => { let i = 0; while (i < l.length - 1 && f >= l[i + 1][0]) i++; return i ? tiermiene(l[i - 1][1], l[i][1], sanft((f - l[i][0]) / 7)) : tiermiene(l[0][1]); };
/* Zahlen oder Punkte im Lauf: [Bild, Wert, Dauer des Wegs dorthin] */
const lauf = (f, l) => { let v = l[0][1]; for (const [ab, z, n = 8] of l.slice(1)) { if (f < ab) break; const u = sanft((f - ab) / n); v = Array.isArray(v) ? v.map((q, i) => mische(q, z[i], u)) : mische(v, z, u); } return v; };
/* MENSCH mit fremdem Kopf: der Kopf liegt über dem eigenen, die nahen Arme bleiben davor */
function mitKopf(q, kopf) { const s = MENSCH.stelle({ ...q, ding: "@@" }); return MENSCH.zeichne({ ...q, ding: kopf(s) }); }
/* ---- Bewegliche Figuren (kern/mensch.js) ----------------------------------
   POSE[name] = i => Angaben für eine Figur, die nach rechts blickt: [0] ist der nahe Arm oder Fuß. Orte (h: Hände, fuesse) in
   Einheiten ab dem Fußpunkt. i zählt Bilder eines Übergangs oder, beim Gehen, Doppelschritte. */
const EINHEIT = 2.88;                                         // Bildpunkte je Einheit bei Größe 1: rund 270 hoch
const POSE = {}, WER = {};
let JETZT = 0;
const Arm = (a, b, hand = "locker") => ({ winkel: [a, b], hand });
const HAENGT = Arm(-4, 18), HOCH = Arm(150, 12, "offen"), ZUCKT = Arm(16, 98, "offen");
const FROH = { augen: "froh", mund: "lachen" }, STAUNT = { augen: "gross", brauen: "hoch", mund: "staunen" }, SORGE = { augen: "gross", brauen: "sorge", mund: "welle" }, MUEHE = { augen: "kneifen", brauen: "tief", mund: "gepresst" };
/* Gehen aus dem zurückgelegten Weg: ein Fuß am Boden bleibt stehen, während der Körper weiterzieht. u: Doppelschritte */
function schreiten(u, laenge = 34, laeuft = false) {
  const steht = laeuft ? 0.34 : 0.58, a = laenge * steht / 2, sanft = t => t * t * (3 - 2 * t), c = Math.cos(u * PI2);
  const fuesse = [0, 1].map(i => {
    const p = ((u + i * 0.5) % 1 + 1) % 1; if (p < steht) { const q = p / steht; return { fuss: [a - 2 * a * q, 0], winkel: q < 0.2 ? -14 * (1 - q / 0.2) : q > 0.6 ? (laeuft ? 34 : 26) * sanft((q - 0.6) / 0.4) : 0 }; }
    const q = (p - steht) / (1 - steht), hoch = Math.sin(Math.PI * q); return { fuss: [-a + 2 * a * sanft(q), -(laeuft ? 11 : 4.5) * hoch], winkel: mische(laeuft ? 34 : 26, -14, sanft(q)) + (laeuft ? 34 : 10) * hoch };
  });
  return { fuesse, huefte: [0, laeuft ? 1.2 + 1.4 * Math.cos(u * 2 * PI2) : 1.5 + 0.7 * Math.cos(u * 2 * PI2)], h: [-1, 1].map(s => ({ winkel: [s * c * (laeuft ? 36 : 20) - 4, laeuft ? 78 : 16 + Math.max(s * c, 0) * 10], hand: laeuft ? "faust" : "locker" })) };
}
/* Gang mit eigener Haltung der Arme: null schwingt mit */
const gang = (mehr = {}, laenge = 34, laeuft = false) => i => { const s = schreiten(i, laenge, laeuft); return { ...s, ...mehr, h: s.h.map((a, j) => mehr.h && mehr.h[j] || a) }; };
/* zurückgelegter Weg in Bildpunkten → Doppelschritte */
const schritt = (weit, g = 1, laenge = 34) => (weit + 6000) / (laenge * EINHEIT * g);
/* von einer Haltung zur nächsten in n Bildern; ein Arm geht dabei seinen Weg über die Gelenke */
const folge = (a, b, n = 6) => i => zwischen(a, b, MENSCH.weich(i / n));
function zwischen(a, b, t) {
  if (t <= 0) return a; if (t >= 1) return b;
  const ohne = q => { const { h, ...r } = q; return { blick: 90, ...r }; }, hand = q => [0, 1].map(j => q.h && q.h[j] || HAENGT), A = hand(a), B = hand(b);
  return { ...MENSCH.misch(ohne(a), ohne(b), t), h: [0, 1].map(j => ({ von: A[j], nach: B[j], t })) };
}
const pose = (wer, l) => { for (const n in l) { WER[n] = wer; POSE[n] = typeof l[n] === "function" ? l[n] : () => l[n]; } };
/* Angaben für MENSCH: Fußpunkt x, y, Größe g, sp = −1 blickt nach links, mehr überschreibt */
function angaben([name, i = 0, x, y, g = 1, sp = 1, mehr = {}], w = 5) {
  const m = EINHEIT * g, { h, fuesse, sitz, ...p } = POSE[name](Math.max(i, 0)), ort = q => [x + sp * q[0] * m, y + q[1] * m], um = l => sp < 0 ? [l[1], l[0]] : l;
  const arm = e => !e ? HAENGT : Array.isArray(e) ? { zu: ort(e), hand: e[2] || "faust" } : e.von ? { ...e, von: arm(e.von), nach: arm(e.nach), hand: e.hand || (e.t < 0.5 ? arm(e.von) : arm(e.nach)).hand } : e;
  const b = p.blick ?? 90, q = { lid: MENSCH.lid(JETZT, name.length + name.charCodeAt(0)), ...p, x, y, g: m, wer: WER[name], strich: w, blick: sp < 0 ? 360 - b : b, arme: um((h || [HAENGT, HAENGT]).map(arm)), ...mehr };
  if (p.huefte) q.huefte = [p.huefte[0] * sp, p.huefte[1]];
  if (sitz) q.sitz = ort(sitz);
  if (fuesse) q.beine = um(fuesse.map(e => ({ winkel: 0, ...e, fuss: ort(e.fuss || e) })));
  return q;
}
/* Die Person zu Bild f: lage(f) nennt Haltung und Ort. An den Bildern in wechsel geht sie in n Bildern von der alten Haltung in die neue. */
function person(f, lage, wechsel = [], n = 6) {
  let q = angaben(lage(f));
  for (const a of wechsel) if (f >= a && f < a + n) { const v = lage(a - 0.001), z = lage(f); v[2] = z[2]; v[3] = z[3]; v[4] = z[4]; q = { ...MENSCH.misch(angaben(v), q, MENSCH.weich((f - a + 1) / (n + 1))), x: q.x, y: q.y, g: q.g, strich: q.strich, lid: q.lid, wer: q.wer }; }
  return q;
}
const zeichne = (q, mehr) => MENSCH.zeichne(mehr ? { ...q, ...mehr } : q);
/* Hände im Bild, [0] die nahe (der Figur, die nach rechts blickt) */
const haende = (q, sp = 1) => { const h = MENSCH.stelle({ ...q, ding: "@@" }).haende; return sp < 0 ? [h[1], h[0]] : h; };

const einstellen = f => { JETZT = f; };
/* Gehen im isometrischen Raum: Füße entlang der Laufrichtung n auf dem Boden. weit: zurückgelegter Weg im Bild, m: Bildpunkte je Einheit */
function isoGang(x, y, m, n, blick, weit, laenge = 27, mehr = {}) {
  const s = schreiten((weit + 3000) / (laenge * m), laenge);
  return { x, y, g: m, blick, huefte: [0, s.huefte[1]], arme: s.h, beine: s.fuesse.map(e => ({ fuss: [x + n[0] * e.fuss[0] * m, y + n[1] * e.fuss[0] * m + e.fuss[1] * m], winkel: e.winkel })), ...mehr };
}
/* Haltung zu Bild f aus lage(f); an den Bildern in wechsel geht die alte in n Bildern in die neue über */
function ueber(f, lage, wechsel, n = 7) {
  const q = lage(f);
  for (const a of wechsel) if (f >= a && f < a + n) { const v = lage(a - 0.001); return { ...MENSCH.misch(v, q, MENSCH.weich((f - a + 1) / (n + 1))), x: q.x, y: q.y, g: q.g, strich: q.strich, lid: q.lid, wer: q.wer }; }
  return q;
}

/* ---- Tierköpfe von vorn, (0, 0) zwischen den Augen, rund 150 breit ---- */
/* Geweih, Stirnmitte bei (0, 0); reicht je Seite 235 zur Seite und 235 nach oben */
const geweih = (w = 5) => [-1, 1].map(q => rohr(`M${q * 26},-80C${q * 40},-122 ${q * 96},-126 ${q * 150},-122C${q * 208},-118 ${q * 232},-150 ${q * 236},-222M${q * 84},-122C${q * 90},-160 ${q * 84},-190 ${q * 72},-214M${q * 156},-121C${q * 172},-158 ${q * 170},-192 ${q * 160},-226`, 15, w)).join("");
const ohr = (q, x, y, l, h, w, kipp = 0) => `<g transform="rotate(${r1(q * kipp)} ${q * x} ${y})">` + tierflaeche(`M${q * x},${y - h * 0.45}C${q * (x + l * 0.35)},${y - h} ${q * (x + l * 0.8)},${y - h * 0.9} ${q * (x + l)},${y - h * 0.5}C${q * (x + l * 0.85)},${y + h * 0.1} ${q * (x + l * 0.4)},${y + h * 0.35} ${q * x},${y + h * 0.3}Z`, w) + tierlinie(`M${q * (x + l * 0.22)},${y - h * 0.12}Q${q * (x + l * 0.55)},${y - h * 0.38} ${q * (x + l * 0.8)},${y - h * 0.44}`, w * 0.7) + "</g>";
/* offener oder geschlossener Mund, Mitte (x, y) */
const maul = (x, y, b, m, w) => m.auf > 0.12 ? form(`M${r1(x - b)},${r1(y - 3 * m.mund)}Q${r1(x)},${r1(y + 5 - 8 * (1 - m.mund))} ${r1(x + b)},${r1(y - 3 * m.mund)}Q${r1(x)},${r1(y + 34 * m.auf)} ${r1(x - b)},${r1(y - 3 * m.mund)}Z`, INK, w) : tierlinie(`M${r1(x - b)},${r1(y - 7 * m.mund)}Q${r1(x)},${r1(y + 9 * m.mund)} ${r1(x + b)},${r1(y - 7 * m.mund)}`, w);
function hirschkopf({ miene: m = TIERMIENEN.offen, blick = [0, 0], zu = 0, ohren = 0, w = 5 } = {}) {
  const bx = blick[0] * 6, by = blick[1] * 4, fein = w * 0.75;
  let s = [-1, 1].map(q => ohr(q, 52, -52, 104, 44, w, ohren)).join("");
  s += tierflaeche(tierkurve([[0, -94], [46, -86], [68, -52], [64, -8], [46, 38], [40, 74], [24, 100], [0, 107], [-24, 100], [-40, 74], [-46, 38], [-64, -8], [-68, -52], [-46, -86]], true), w);
  s += tierlinie(`M${bx - 13},-92q5,14 1,26M${bx + 3},-95q3,16 -1,30M${bx + 17},-92q0,12 -4,22`, fein);
  s += [-1, 1].map(q => tierauge(q * 35 + bx, -18 + by, 18, m, blick, zu, fein) + tierbraue(q * 35 + bx, -46 + by * 0.6, 18, m, q, fein * 1.3)).join("");
  s += `<path d="M${r1(bx * 1.5 - 24)},${r1(52 + by)}Q${r1(bx * 1.5)},${r1(40 + by)} ${r1(bx * 1.5 + 24)},${r1(52 + by)}Q${r1(bx * 1.5 + 18)},${r1(74 + by)} ${r1(bx * 1.5)},${r1(75 + by)}Q${r1(bx * 1.5 - 18)},${r1(74 + by)} ${r1(bx * 1.5 - 24)},${r1(52 + by)}Z"/>`;
  return s + maul(bx * 1.4, 87 + by, 15, m, fein);
}
/* Bock: gebogene Hörner, hängende Ohren, Bart */
function bockkopf({ miene: m = TIERMIENEN.offen, blick = [0, 0], zu = 0, ohren = 0, w = 5 } = {}) {
  const bx = blick[0] * 6, by = blick[1] * 4, fein = w * 0.75;
  let s = [-1, 1].map(q => ohr(q, 48, -28, 92, 34, w, 24 + ohren)
    + tierflaeche(`M${q * 14},-74C${q * 20},-128 ${q * 52},-168 ${q * 104},-164C${q * 128},-160 ${q * 138},-140 ${q * 132},-122C${q * 112},-138 ${q * 78},-128 ${q * 52},-70Z`, w)
    + tierlinie(`M${q * 22},-108L${q * 46},-96M${q * 38},-136L${q * 64},-114M${q * 64},-156L${q * 86},-130M${q * 94},-164L${q * 108},-137`, fein)).join("");
  s += tierflaeche(`M${r1(bx - 19)},84C${r1(bx - 24)},122 ${r1(bx - 10)},142 ${r1(bx * 1.2 + 4)},164C${r1(bx + 8)},142 ${r1(bx + 24)},120 ${r1(bx + 19)},84Z`, w) + tierlinie(`M${r1(bx - 5)},112q-1,14 4,26M${r1(bx + 8)},110q1,12 -2,20`, fein);
  s += tierflaeche(tierkurve([[0, -86], [40, -80], [60, -50], [58, -8], [44, 34], [42, 66], [28, 92], [0, 100], [-28, 92], [-42, 66], [-44, 34], [-58, -8], [-60, -50], [-40, -80]], true), w);
  s += tierlinie(`M${r1(bx - 10)},-84q6,16 0,30M${r1(bx + 8)},-85q2,14 -4,24`, fein);
  s += [-1, 1].map(q => tierauge(q * 32 + bx, -18 + by, 17, m, blick, zu, fein) + tierbraue(q * 32 + bx, -45 + by * 0.6, 17, m, q, fein * 1.3) + tierlinie(`M${r1(q * 9 + bx * 1.5)},${r1(48 + by)}q${q * 9},-5 ${q * 13},4`, fein)).join("");
  return s + maul(bx * 1.4, 74 + by, 19, m, fein);
}

/* ---- 515 Paragrafenreiter ------------------------------------------------ */
const PARAGRAF = "M30,-44C26,-66 -28,-68 -28,-38C-28,-6 36,-10 36,24C36,46 10,50 -4,44M-30,44C-26,66 28,68 28,38C28,6 -36,10 -36,-24C-36,-46 -10,-50 4,-44";
const reiter = {
  n: 270,
  baue(svg) {
    const S = this.S = 2.6, o = [830, 236], P = this.P = (r, l, z = 0) => { const p = ipw(r, l, z, S); return [p[0] + o[0], p[1] + o[1]]; };
    const k = (...a) => an(kasten(...a), ...o);
    svg.innerHTML = grund("p55a-r", k(0, 0, -14, 15, 6, 14, S, "url(#p55a-r)", PAPIER, WEISS, 4) + "<g></g>");
    this.g = svg.lastElementChild; this.k = k; this.SCHR = [5.4, 11];
  },
  schranke(i, w) {                                                // Baum quer über den Weg, dreht am Pfosten bei l = 0,6
    const { P, S, k } = this, r = this.SCHR[i], a = w * Math.PI / 180, L = 3.5, q = t => P(r + 0.2, 0.7 + t * Math.cos(a), 40 + t * 27 * Math.sin(a)), z = p => ecken([p]);
    const baum = `M${z(q(0))}L${z(q(L))}`;
    return { hinten: k(r, 0.4, 0, 0.42, 0.42, 48, S, "url(#p55a-r)", WEISS, WEISS, 4), baum: linie(baum, 23) + linie(baum, 14, ` style="stroke:${WEISS}"`) + [0.6, 1.5, 2.4, 3.3].map(t => `<path d="M${z(q(t - 0.18))}L${z(q(t + 0.18))}" stroke="${INK}" stroke-width="14"/>`).join(""), vorn: k(r + 0.02, 4.25, 0, 0.3, 0.3, 34, S, "url(#p55a-r)", WEISS, WEISS, 4), q };
  },
  zeige(f) {
    einstellen(f);
    const { P, S } = this, M = 2.9, L = 2.4, je = 26.83 * S;
    // Weg: anreiten, öffnen, hindurch, wenden, schließen, wenden, weiter
    const T = [[0, 1.4], [6, 4.6, 34], [66, 7.0, 32], [134, 10.2, 34], [192, 12.6, 32]];      // [ab, Ziel, Dauer], gleichmäßig geritten
    let r = T[0][1], reitet = false, weit = 0; for (const [ab, z, n] of T.slice(1)) if (f >= ab) { const u = klemme((f - ab) / n), a = r; r = mische(a, z, u); reitet = u < 1; } weit = (r - 1.4) * je;
    const wende = lauf(f, [[0, 0], [98, 180, 12], [126, 360, 9], [224, 540, 12]]) , t = wende * Math.PI / 180;
    const auf = [lauf(f, [[0, 0], [46, 72, 14], [112, 0, 12]]), lauf(f, [[0, 0], [174, 72, 14], [238, 0, 12]])];
    const blick = 46 - wende, d = [Math.cos(t), Math.sin(t)], ri = [24 * (d[0] - d[1]) / 26.83, 12 * (d[0] + d[1]) / 26.83], [x, y] = P(r, L);
    // Steckenpferd: Stange zwischen den Beinen, vorn das Paragrafenzeichen, hinten ein Rad
    const wipp = reitet ? 2.5 * Math.sin(weit / 26) : 0, st = u => [x + ri[0] * u * M, y + ri[1] * u * M - (33 + u * 0.62) * M + wipp], h = st(37), e = st(-40), schmal = Math.max(Math.abs(ri[0]), 0.45);
    const pferd = rohr(`M${ecken([e])}L${ecken([h])}`, 9, 4.5) + kreis(e[0], e[1] + 6, 15, WEISS, 5) + kreis(e[0], e[1] + 6, 3, INK, 1) + an(rohr(PARAGRAF, 15, 5.5), h[0], h[1] - 44, 0.95, 0, 0.95 * schmal);
    const griffe = [0, 1].map(i => { const p = st(15 + i * 5); return { zu: [p[0], p[1] - 4], hand: "faust" }; });
    // Hand am Schlagbaum, solange er sich bewegt
    const s = [0, 1].map(i => this.schranke(i, auf[i])), fasst = f >= 42 && f < 62 ? [0, 1] : f >= 110 && f < 126 ? [0, 0] : f >= 170 && f < 190 ? [1, 1] : f >= 236 && f < 252 ? [1, 0] : null;
    let q = reitet ? isoGang(x, y, M, [0.894, 0.447], 46, weit, 24, {}) : { x, y, g: M, blick };
    q = { ...q, wer: "brille", strich: 5, lid: MENSCH.lid(f, 2), brauen: "tief", mund: "gepresst", lehne: reitet ? 4 : 0, arme: griffe };
    const p = [44, 112, 172, 238].map((ab, i) => sanft((f - ab + 5) / 5) * (1 - sanft((f - ab - 13) / 5))), i = p.findIndex(v => v > 0);
    if (i >= 0) { const ab = g => Math.hypot(g[0] - x, g[1] - y + 56 * M), b = Array.from({ length: 16 }, (_, k) => s[i >> 1].q(0.6 + k * 0.14)).sort((a, c) => ab(a) - ab(c))[0], a = { zu: [b[0], b[1]], hand: "faust" }; const nah = i % 2 ? 1 : 0; q.arme = q.arme.map((g, j) => j === nah ? { zu: zwei(g.zu, a.zu, p[i]), hand: "faust" } : g); }
    const vorn = ri[1] > 0.55 && wende % 360 > 20;
    const wer = MENSCH.zeichne({ ...q, hinten: vorn ? "" : pferd, vorn: vorn ? pferd : "" });
    // Wer nicht reitet, geht einfach außen herum
    const r2 = mische(0.8, 12.1, klemme((f - 14) / 132)), [x2, y2] = P(r2, 5.35), w2 = (r2 - 0.8) * je;
    const lage = g => g < 14 ? { x: x2, y: y2, g: M, blick: 46, arme: [HAENGT, HAENGT] } : g < 146 ? { ...isoGang(x2, y2, M, [0.894, 0.447], 46, w2, 26), blick: 46, mund: "laecheln" } : g < 200 ? { x: x2, y: y2, g: M, blick: 84, arme: [HAENGT, HAENGT] } : { x: x2, y: y2, g: M, blick: 18, brauen: "hoch", mund: "schief", kopf: { neig: 5 }, arme: [ZUCKT, ZUCKT] };
    const geher = MENSCH.zeichne({ wer: "", strich: 5, lid: MENSCH.lid(f, 9), ...ueber(f, g => ueber(g, lage, [14, 146], 8), [200], 18) });
    // von hinten nach vorn: Pfosten, was hinter dem Baum ist, Baum, was davor ist
    let g = s[0].hinten + s[1].hinten; const teile = [[r + L, wer], ...s.map((b, i) => [this.SCHR[i] + 0.3 + L, b.baum])].sort((a, b) => a[0] - b[0]).map(e => e[1]).join("");
    this.g.innerHTML = g + teile + s[0].vorn + s[1].vorn + geher;
  }
};

/* ---- 516 Papiertiger ----------------------------------------------------- */
/* Katze aus gefaltetem Papier, blickt nach links, Boden unter der Brust bei (0, 0). L Leib, H Schulterhöhe, K Kopf, flach 0 bis 1: zusammengefaltet */
function katze({ L, H: S, K, flach = 0, maul: o = 0, miene: m, blick = [0, 0], zu = 0, schwanz = 0, neig = 0, tiger = 1, id, w = 5 }) {
  const fein = w * 0.7, kx = -0.2 * L, ky = -S - K * 0.42, c = Math.cos(neig), s = Math.sin(neig), R = `url(#${id})`;
  const f = ([x, y]) => [x * (1 - 0.3 * flach) + y * 0.12 * flach, y * (1 - 0.95 * flach)], k = (x, y) => f([kx + K * (x * c - y * s), ky + K * (x * s + y * c)]), l = (x, y) => f([x * L, y * S]);
  const v = (p, fill = WEISS, b = w) => vieleck(p, fill, b), z = (...p) => linie(p.map(q => `M${ecken([q[0]])}L${ecken([q[1]])}`).join(""), fein);
  // Schwanz im Zickzack, hintere Beine, Leib aus drei Falten, vordere Beine
  let g = ""; const T = [[0.95, -0.86], [1.12 + 0.03 * schwanz, -0.98], [1.1 + 0.07 * schwanz, -1.3], [1.27 + 0.1 * schwanz, -1.52], [1.2 + 0.16 * schwanz, -1.8]];
  for (let i = 0; i < 4; i++) { const b = 0.045 - i * 0.004; g += v([l(T[i][0] - b, T[i][1]), l(T[i][0] + b, T[i][1] + 0.07), l(T[i + 1][0] + b, T[i + 1][1] + 0.07), l(T[i + 1][0] - b, T[i + 1][1])], i % 2 ? R : WEISS); }
  const bein = (x, hinten, fill) => v(hinten ? [l(x - 0.07, -0.62), l(x + 0.14, -0.66), l(x + 0.1, -0.3), l(x + 0.12, 0), l(x - 0.05, 0), l(x + 0.01, -0.3)] : [l(x - 0.08, -0.62), l(x + 0.09, -0.62), l(x + 0.06, 0), l(x - 0.09, 0)], fill) + v([l(x - (hinten ? 0.05 : 0.09), 0), l(x - (hinten ? 0.11 : 0.15), 0), l(x - (hinten ? 0.03 : 0.07), -0.13)], WEISS, fein);
  g += bein(0.72, 1, R) + bein(0.17, 0, R);
  g += v([l(-0.12, -0.96), l(0.42, -0.92), l(0.36, -0.36), l(-0.08, -0.42)]) + v([l(0.42, -0.92), l(0.92, -1.0), l(1.02, -0.72), l(0.7, -0.4), l(0.36, -0.36)]) + v([l(-0.08, -0.42), l(0.36, -0.36), l(0.12, -0.7)], R, fein) + v([l(0.36, -0.36), l(0.7, -0.4), l(0.58, -0.62)], R, fein);
  g += [0.12, 0.27, 0.5, 0.66, 0.82].map(x => `<polygon points="${ecken([l(x - 0.028, -0.945 - (x > 0.42 ? (x - 0.42) * 0.16 : 0)), l(x + 0.028, -0.945 - (x > 0.42 ? (x - 0.42) * 0.16 : 0)), l(x + 0.02, -0.68)])}"/>`).join("");
  g += bein(0.88, 1, WEISS) + bein(0, 0, WEISS);
  // Kopf: Ohren, Unterkiefer, Fläche mit Mittelfalte, Backen, Schnauze
  const tief = 0.62 * o;
  g += [-1, 1].map(q => v([k(q * 0.95, -0.4), k(q * 0.86, -1.22), k(q * 0.3, -0.86)]) + v([k(q * 0.82, -0.62), k(q * 0.78, -1.0), k(q * 0.5, -0.8)], R, fein)).join("");
  g += v([k(-0.6, 0.5), k(0.6, 0.5), k(0.44, 0.92 + tief), k(0, 1.06 + tief), k(-0.44, 0.92 + tief)]);
  if (o > 0.05) g += v([k(-0.44, 0.45), k(0.44, 0.45), k(0.33, 0.78 + tief), k(-0.33, 0.78 + tief)], INK, fein) + [-1, 1].map(q => v([k(q * 0.38, 0.5), k(q * 0.22, 0.5), k(q * 0.3, 0.5 + 0.26 * Math.min(o * 2, 1))], WEISS, 2) + v([k(q * 0.31, 0.8 + tief), k(q * 0.17, 0.8 + tief), k(q * 0.24, 0.8 + tief - 0.2 * Math.min(o * 2, 1))], WEISS, 2)).join("");
  g += v([k(-0.98, -0.3), k(-0.56, -0.86), k(0.56, -0.86), k(0.98, -0.3), k(0.86, 0.38), k(0.44, 0.62), k(0, 0.5), k(-0.44, 0.62), k(-0.86, 0.38)]);
  g += [-1, 1].map(q => v([k(q * 0.98, -0.3), k(q * 0.86, 0.38), k(q * 0.44, 0.62), k(q * 0.62, 0.12)], R, fein) + `<polygon points="${ecken([k(q * 0.95, -0.12), k(q * 0.92, 0.04), k(q * 0.66, 0.02)])}"/><polygon points="${ecken([k(q * 0.9, 0.16), k(q * 0.87, 0.31), k(q * 0.64, 0.2)])}"/><polygon points="${ecken([k(q * 0.28, -0.85), k(q * 0.4, -0.85), k(q * 0.24, -0.56)])}"/>`).join("") + `<polygon points="${ecken([k(-0.07, -0.85), k(0.07, -0.85), k(0, -0.48)])}"/>`;
  g += v([k(-0.4, 0.16), k(0, 0.02), k(0.4, 0.16), k(0.38, 0.46), k(0, 0.6), k(-0.38, 0.46)], WEISS, fein) + `<polygon points="${ecken([k(-0.17, 0.09), k(0.17, 0.09), k(0, 0.29)])}"/>` + (o < 0.2 ? z([k(0, 0.29), k(0, 0.42)], [k(0, 0.42), k(-0.17, 0.42 - 0.12 * m.mund)], [k(0, 0.42), k(0.17, 0.42 - 0.12 * m.mund)]) : "");
  if (flach < 0.5) g += [-1, 1].map(q => { const [x, y] = k(q * 0.42, -0.2); return `<g transform="translate(${r1(x)} ${r1(y)}) scale(1 ${(1 - flach * 0.9).toFixed(3)}) rotate(${r1(neig * 57.3)})">` + tierauge(0, 0, K * 0.17, m, blick, zu, fein) + tierbraue(0, -K * 0.26, K * 0.18, m, q, w) + "</g>"; }).join("");
  return g;
}
const tiger = {
  n: 270,
  baue(svg) {
    svg.innerHTML = grund("p55b-r", NATUR.platte(130, 1790, 860, { tiefe: 70 }) + "<g></g><g></g><g></g><g></g>"); [this.a, this.t, this.p, this.l] = [...svg.children].slice(-4);
    // Blätter: liegen als Stapel auf dem Hocker und fliegen beim Brüllen nach links davon
    this.B = Array.from({ length: 26 }, (_, i) => ({ ab: 20 + i * 1.9 + 3 * zufall(i), hoch: 90 + 380 * zufall(i + 40), v: 15 + 9 * zufall(i + 80), d: 0.1 + 0.14 * zufall(i + 120), g: 1 + 0.35 * zufall(i + 160) }));
  },
  zeige(f) {
    einstellen(f);
    const Y = 860, bruellt = Math.min(sanft((f - 14) / 8), 1 - sanft((f - 76) / 10)), puste = 118, falt = sanft((f - puste - 14) / 14), auf = sanft((f - 166) / 12), zitter = bruellt * 4 * Math.sin(f * 1.9);
    // Tiger, gefaltetes Päckchen, Kätzchen: dieselbe Faltfigur in drei Maßen
    const klein = sanft((f - puste - 24) / 10), wind = f > puste + 4 && falt < 1 ? (1 - falt) * 0.05 * Math.sin((f - puste) * 1.3) : 0;
    const m = miene(f, [[0, "skeptisch"], [90, "offen"], [puste + 4, "staunt"], [166, "staunt"], [186, "skeptisch"], [214, "muede"]]);
    const bl = lauf(f, [[0, [-1, 0.3]], [180, [-1, -0.6], 7], [194, [1, 0.1], 7], [226, [-0.9, -0.5], 6], [238, [1, 0.2], 7]]);
    const o = { L: mische(560, 170, klein), H: mische(320, 84, klein), K: mische(182, 74, klein), id: "p55b-r", flach: Math.max(falt - auf, 0), maul: bruellt, miene: { ...m, braue: m.braue + (falt < 0.5 ? 0.2 : 0) }, blick: bl, zu: falt > 0.5 ? tierblinzeln(f, 60, 200) : tierblinzeln(f, 90, 100), schwanz: Math.sin(f * (klein > 0.5 ? 0.24 : 0.14)), neig: wind + (klein > 0.5 ? lauf(f, [[0, 0], [194, 0.16, 8]]) : -0.05 * bruellt), w: mische(5, 4.5, klein) };
    this.t.innerHTML = an(katze(o), mische(1090, 1180, klein) + zitter, Y - 6, 1, 0) + schlag(f - puste - 27, 1200, Y - 20, 90, 7);
    // Hocker mit Stapel
    let p = ""; const liegt = this.B.filter(b => f < b.ab).length; p += eck(608, 706, 150, 20) + eck(622, 726, 16, 130) + eck(728, 726, 16, 130); for (let i = 0; i < Math.ceil(liegt / 4); i++) p += eck(628 + (i % 2) * 6, 698 - i * 9, 104, 9, WEISS, 3.5);
    this.B.forEach((b, i) => { const n = f - b.ab; if (n < 0) return; const x = 680 - b.v * n - 0.12 * n * n, y = 690 - b.hoch * Math.sin(klemme(n / 46) * Math.PI * 0.62) + 24 * Math.sin(n * 0.24 + i); if (x > -80) p += an(blatt(0.4 + n * b.d, n * b.d * 1.7 + i, b.g), x, y); });
    this.p.innerHTML = p;
    // Brüllstriche und Pusten
    let l = ""; if (bruellt > 0.3) for (let i = 0; i < 5; i++) { const t = ((f * 0.06 + i * 0.2) % 1), y = 480 + (i - 2) * 62, x = 760 - 150 * t; l += `M${r1(x)},${r1(y + (i - 2) * 26 * t)}h${r1(-60 - 30 * t)}`; }
    let luft = linie(l, 5); const n = f - puste; if (n >= 0 && n < 26) for (let i = 0; i < 4; i++) { const u = klemme((n - i * 2) / 18), x = 470 + 420 * u, y = 540 + (i - 1.5) * 30 * (1 + u); if (u > 0 && u < 1) luft += linie(`M${r1(x)},${r1(y)}q40,-16 80,0t80,0${i % 2 ? "" : "q26,10 14,26t-24,-4"}`, 4.5); }
    this.l.innerHTML = luft;
    // Die Person stemmt sich gegen den Wind, holt Luft, pustet, beugt sich zum Kätzchen
    const M = 3.7, b = { x: 370, y: Y - 4, g: M, wer: "", blick: 90, strich: 5, lid: MENSCH.lid(f, 4) }, X1 = 905, geht = [186, 232], x = mische(370, X1, klemme((f - geht[0]) / (geht[1] - geht[0])));
    const lage = g => {
      if (g < 16) return { ...b, arme: [HAENGT, HAENGT], brauen: "hoch", mund: "klein" };
      if (g < 82) return { ...b, lehne: -13 + 1.6 * Math.sin(g * 0.9), augen: "kneifen", brauen: "sorge", mund: "gepresst", arme: [Arm(82, 62, "offen"), Arm(92, 56, "offen")], beine: [{ fuss: [b.x - 9 * M, b.y] }, { fuss: [b.x + 13 * M, b.y - 6] }], huefte: [-3, 3] };
      if (g < 104) return { ...b, arme: [HAENGT, HAENGT], brauen: "tief", mund: "schief" };
      if (g < puste) return { ...b, lehne: -7, brauen: "hoch", mund: "klein", arme: [Arm(-14, 40), Arm(-14, 40)] };
      if (g < 146) return { ...b, lehne: 13, augen: "zu", mund: "o", arme: [Arm(-26, 24), Arm(-26, 24)] };
      if (g < geht[0]) return { ...b, ...STAUNT, arme: [HAENGT, HAENGT] };
      if (g < geht[1]) { const s = schreiten((x - 370 + 4000) / (34 * M), 34); return { ...b, x, huefte: [0, s.huefte[1]], arme: s.h, beine: s.fuesse.map(e => ({ fuss: [x + e.fuss[0] * M, b.y + e.fuss[1] * M], winkel: e.winkel })), mund: "laecheln" }; }
      return { ...b, x: X1, ...MENSCH.beuge(1, 0.62), augen: "froh", mund: "laecheln", arme: [Arm(-10, 20), Arm(66, 12, "offen")] };
    };
    this.a.innerHTML = MENSCH.zeichne(ueber(f, lage, [16, 82, 104, puste, 146, ...geht], 8));
  }
};

/* ---- 517 Platzhirsch ----------------------------------------------------- */
/* Mantel am Aufhänger (0, 0), rund 90 breit und 190 lang */
const mantel = (art, w = 4.5) => tierflaeche("M-10,0Q0,-12 10,0L40,22L52,96L34,100L36,186H-36L-34,100L-52,96L-40,22Z", w, art ? "url(#p55c-r)" : WEISS) + tierlinie("M-10,0Q0,16 10,0M0,12V186M-30,44L-34,100M30,44L34,100", w * 0.7);
const hirsch = {
  n: 300,
  baue(svg) {
    this.TX = 480; const rahmen = [[-140, 26], [114, 26]].map(([x, b]) => eck(this.TX + x, 372, b, 482, WEISS, 5)).join("") + eck(this.TX - 152, 340, 304, 34, WEISS, 5);
    const tisch = eck(930, 684, 830, 24, WEISS, 5) + eck(966, 708, 758, 142, "url(#p55c-r)", 5) + eck(996, 732, 698, 96, WEISS, 3.5) + [[1080, 0], [1420, 1], [1600, 0]].map(([x]) => vieleck([[x, 672], [x + 88, 672], [x + 82, 684], [x - 6, 684]], WEISS, 3.5)).join("");
    svg.innerHTML = grund("p55c-r", NATUR.platte(130, 1810, 850, { tiefe: 70 }) + "<g></g><g></g>" + rahmen + "<g></g><g></g>" + tisch + "<g></g><g></g>");
    const g = [...svg.children].filter(e => e.tagName === "g"); [this.thron, this.a, this.davor, this.leute, this.vorn, this.luft] = g;
    // Lehnstuhl des Hirschs mit hoher Lehne, von der Seite
    this.thron.innerHTML = eck(742, 520, 26, 318, WEISS, 5) + kreis(755, 508, 15) + eck(742, 738, 150, 26, WEISS, 5) + eck(866, 764, 20, 74, WEISS, 5) + eck(730, 836, 176, 12, WEISS, 5);
  },
  zeige(f) {
    einstellen(f);
    const TX = this.TX, M = 3.7, w0 = 4.4, geht0 = 62, geht1 = 128, stoss = 144, vor = sanft((f - 136) / 8), ruck = f >= stoss ? Math.exp(-(f - stoss) / 9) * Math.sin((f - stoss) * 0.9) * 9 : 0;
    // Er thront, steht auf, geht hinter den Türrahmen und will nach vorn hindurch
    const x = mische(812, TX, klemme((f - geht0) / (geht1 - geht0))), weit = 812 - x, zerrt = (f >= 156 && f < 176) || (f >= 186 && f < 206) ? Math.sin((f - 156) * 0.7) : 0;
    const lage = g => {
      const b = { x, y: 846, g: M, wer: "", strich: 5 };
      if (g < 50) return { ...b, x: 822, sitz: [822, 738], blick: 62, arme: [{ winkel: [g > 14 && g < 38 ? 62 + 6 * Math.sin(g * 0.4) : 30, 60], hand: g > 14 && g < 38 ? "zeigen" : "faust" }, { winkel: [36, 50], hand: "faust" }], beine: [{ fuss: [852, 846] }, { fuss: [866, 846] }] };
      if (g < geht0) return { ...b, x: 812, blick: 330, arme: [HAENGT, HAENGT] };
      if (g < geht1) { const s = schreiten((weit + 4000) / (30 * M), 30); return { ...b, blick: 300, huefte: [0, s.huefte[1]], arme: [s.h[1], s.h[0]], beine: s.fuesse.map(e => ({ fuss: [x - e.fuss[0] * M, 846 + e.fuss[1] * M], winkel: e.winkel })).reverse() }; }
      return { ...b, y: 846 + 12 * vor, blick: 0, arme: g < stoss ? [HAENGT, HAENGT] : g < 212 ? [Arm(34, 92, "faust"), Arm(34, 92, "faust")] : [Arm(8, 10), Arm(8, 10)], huefte: [2.2 * zerrt, g >= stoss && g < 212 ? 1.5 : 0], kopf: { neig: 4 * zerrt } };
    };
    const q = ueber(f, lage, [50, geht0, geht1, stoss, 212], 12);
    const m = miene(f, [[0, "muede"], [40, "offen"], [stoss, "staunt"], [156, "skeptisch"], [208, "offen"], [236, "staunt"], [262, "muede"]]), blick = lauf(f, [[0, [0.7, 0]], [50, [-0.8, 0], 9], [132, [0, 0.2], 8], [152, [0.9, -0.9], 6], [176, [-0.9, -0.9], 7], [208, [1, 0.1], 7], [232, [0.8, -1], 6], [252, [1, 0.2], 6], [274, [0, 0.4], 9]]);
    const k = MENSCH.stelle({ ...q, ding: "@@" }), [kx, ky] = [k.kopf[0] + ruck * 0.4, k.kopf[1] - 2], dreh = q.kopf ? (q.kopf.neig || 0) * 0.8 : 0;
    this.a.innerHTML = an(geweih(5), kx, ky, 1, dreh + ruck * 0.3); this.kopf = [kx, ky];
    // Ab dem Türrahmen steht der Leib vor den Pfosten, das Geweih bleibt dahinter
    const leib = mitKopf(q, () => an(hirschkopf({ miene: m, blick, zu: tierblinzeln(f, 88, 24), ohren: ruck * 2 + 5 * Math.sin(f * 0.09), w: 5 }), kx, ky, 0.94, dreh));
    if (f < 136) { this.a.innerHTML += leib; this.davor.innerHTML = ""; } else this.davor.innerHTML = leib;
    // Zwei aus der Runde kommen mit ihren Mänteln und werfen sie an die freien Enden
    const zack = [[kx + 236, ky - 222], [kx + 161, ky - 226]], G = 3.4, da = [[1200, 790, 158, 226, 0], [1500, 930, 172, 254, 1]];
    let leute = "", vorn = "", luft = "";
    da.forEach(([von, bis, ab, wirft, i]) => {
      const n = f - ab, dauer = (von - bis) / 6.1, u = klemme(n / dauer), px = mische(von, bis, u), los = f - wirft, s = schreiten((von - px + 4000) / (30 * G), 30), draussen = px < 960;
      const lageP = g => {
        const b = { x: px, y: g < ab ? 836 : 850, g: G, wer: i ? "dutt" : "", strich: 5, lid: MENSCH.lid(f, 5 + i * 8) };
        if (g < ab) return { ...b, blick: g < 136 ? 300 : 290, arme: [HAENGT, HAENGT], ...(g >= stoss ? { augen: "gross", brauen: "hoch", mund: "klein" } : g > 14 && g < 40 ? { mund: "ruhig" } : { mund: "gerade" }) };
        const traegt = { zu: [px - 24 * G, 850 - 62 * G], hand: "faust" };
        if (g < ab + dauer) return { ...b, blick: 270, huefte: [0, s.huefte[1]], arme: [s.h[1], traegt], beine: s.fuesse.map(e => ({ fuss: [px - e.fuss[0] * G, 850 + e.fuss[1] * G], winkel: e.winkel })).reverse() };
        if (g < wirft) { const v = sanft((g - wirft + 9) / 8); return { ...b, blick: 270, mund: "laecheln", arme: [HAENGT, { zu: zwei(traegt.zu, [px - 14 * G, 850 - 88 * G], v), hand: "faust" }] }; }
        return { ...b, blick: g < wirft + 14 ? 270 : 300, augen: "froh", mund: "laecheln", arme: g < wirft + 14 ? [HAENGT, { zu: [px - 20 * G, 850 - 84 * G], hand: "offen" }] : [HAENGT, HAENGT] };
      };
      const p = { ...ueber(f, lageP, [stoss, ab, Math.ceil(ab + dauer), wirft + 14], 7) }, st = MENSCH.stelle({ ...p, ding: "@@" }), hand = st.haende[1];
      const bild = MENSCH.zeichne({ ...p, y: p.y }); let mt = "";
      if (n >= 0 && los < 0) mt = an(mantel(i), hand[0], hand[1], 1, 4 * Math.sin(f * 0.4));
      const alles = los < 0 && n >= 0 ? MENSCH.zeichne({ ...p, ding: mt }) : bild; if (f < ab + 2 || !draussen) leute += alles; else vorn += alles;
      if (los >= 0) { const start = [bis - 20 * G, 850 - 84 * G], t = klemme(los / 12), z = zack[i], c = [mische(start[0], z[0], t), mische(start[1], z[1], t) - 130 * Math.sin(Math.PI * t)]; const pend = t >= 1 ? 9 * Math.exp(-(los - 12) / 12) * Math.sin((los - 12) * 0.5) : -40 * Math.sin(Math.PI * t); luft += an(mantel(i), c[0], c[1], 1, pend); }
    });
    this.leute.innerHTML = `<clipPath id="p55c-t"><path d="M0,0H1920V836H955V1080H0Z"/></clipPath><g clip-path="url(#p55c-t)">${leute}</g>`; this.vorn.innerHTML = vorn;
    this.luft.innerHTML = luft + schlag(f - stoss, TX - 127, 440, 20, 4, Math.PI * 0.8, Math.PI * 1.5) + schlag(f - stoss, TX + 127, 440, 20, 4, -Math.PI * 0.5, Math.PI * 0.2);
  }
};

/* ---- 518 Eilzustellung --------------------------------------------------- */
/* Schnecke von der Seite, blickt nach rechts, Sohle bei y = 0, rund 420 lang. schub 0 bis 1: Welle der Kriechsohle */
function schnecke({ miene: m = TIERMIENEN.offen, blick = [0, 0], zu = 0, schub = 0, w = 5 } = {}) {
  const d = 12 * Math.sin(schub * PI2), fein = w * 0.7, k = [232 + d, -92];
  let s = tierflaeche(`M${r1(-190 - d * 0.6)},0C-150,-14 -110,-46 -60,-50C10,-54 90,-44 130,-52C168,-62 178,-110 200,-138C214,-156 262,-160 280,-132C298,-104 288,-66 262,-40C246,-22 252,-8 ${r1(238 + d)},0Z`, w);
  s += tierlinie([-120, -60, 0, 60, 120, 180].map((x, i) => `M${r1(x + d * 0.8)},-3q10,${r1(-7 - 4 * Math.sin(schub * PI2 + i))} 20,0`).join(""), fein);
  // Haus: Spirale mit Rippen
  s += kreis(-18, -132, 104, WEISS, w); let p = []; for (let i = 0; i <= 60; i++) { const a = 0.6 + i / 60 * Math.PI * 4.4, r = 104 * (1 - i / 60 * 0.93); p.push([-18 - 6 * i / 60 + r * Math.cos(a), -132 + 8 * i / 60 + r * Math.sin(a)]); } s += tierlinie(tierkurve(p), w);
  let rip = ""; for (let i = 0; i < 9; i++) { const a = 2.4 + i * 0.52; rip += `M${ecken([[-18 + 96 * Math.cos(a), -132 + 96 * Math.sin(a)]])}L${ecken([[-18 + 78 * Math.cos(a + 0.06), -132 + 78 * Math.sin(a + 0.06)]])}`; } s += tierlinie(rip, fein);
  // Fühler mit Augen, Mund
  const e = [[212 + d * 0.5, -226], [274 + d * 0.7, -218]];
  s += e.map(([x, y], i) => rohr(`M${220 + i * 34},-140Q${r1(x - 4)},-180 ${r1(x)},${y}`, 11, w) + kreis(x, y, 24, WEISS, fein)).join("") + e.map(([x, y]) => tierauge(x, y, 24, m, blick, zu, fein)).join("");
  return s + maul(268, -92, 13, m, fein) ;
}
const baum = (x, art, s = 1) => {      // 0 Sommer, 1 Herbst, 2 Winter, 3 Frühling
  let g = tierflaeche("M-13,0L-9,-150H9L13,0Z", 4.5);
  if (art === 2) g = tierflaeche("M-13,0L-8,-190L0,-262L8,-190L13,0Z", 4.5) + rohr("M0,-150L-62,-222M0,-180L58,-244M-34,-190L-36,-238", 5, 4) + linie("M-66,-232q6,-9 12,-1M52,-254q6,-9 12,-1", 4);
  else { g += NATUR.wolke(0, -118, 200, { form: art, strich: 4.5, fuell: art === 1 ? "url(#p55d-r)" : WEISS }) + NATUR.wolke(-4, -196, 136, { form: 0, strich: 4.5, fuell: art === 1 ? "url(#p55d-r)" : WEISS }); if (art === 3) g += [[-52, -150], [10, -172], [56, -140], [-20, -232], [30, -226]].map(([a, b]) => kreis(a, b, 7, PAPIER, 3)).join(""); }
  return an(g, x, 846, s);
};
const eilschnecke = {
  n: 300,
  baue(svg) {
    this.ZIEL = 4560; let q = "";
    const orte = [[-60, 0, 1.2], [420, 0, 0.9], [1290, 0, 1.3], [1560, 0, 0.95], [1890, 1, 1.25], [2300, 1, 0.9], [2660, 1, 1.15], [3010, 2, 1.1], [3370, 2, 1.35], [3760, 2, 0.95], [4120, 3, 1.2], [4560, 3, 0.95], [6190, 3, 1.25]];
    q += orte.map(o => baum(...o)).join("");
    // Boden, im Winter mit Schnee; fallende Blätter und Flocken kommen je Bild dazu
    const boden = eck(-400, 850, 7200, 34, WEISS, 5) + Array.from({ length: 60 }, (_, i) => `<path d="M${-380 + i * 118},850v34" stroke="${INK}" stroke-width="3.5"/>`).join("") + tierflaeche("M2820,850C2860,826 2920,836 2980,828C3080,818 3200,836 3300,826C3420,816 3560,838 3680,826C3780,820 3860,836 3930,850Z", 4.5);
    // Beim Empfänger: Bank und Briefkasten mit Spinnweben
    const B = this.ZIEL + 960, bank = eck(B - 20, 728, 270, 20) + eck(B, 736, 18, 114) + eck(B + 212, 736, 18, 114) + eck(B + 226, 596, 18, 124);
    const kasten_ = eck(B - 330, 640, 22, 210) + form(`M${B - 392},640V566Q${B - 392},524 ${B - 350},524H${B - 288}Q${B - 246},524 ${B - 246},566V640Z`, WEISS, 5) + eck(B - 368, 572, 98, 12, INK, 2) + linie(`M${B - 246},570L${B - 20},716M${B - 246},640L${B - 20},730M${B - 330},716L${B - 20},722M${B - 196},602Q${B - 206},640 ${B - 200},664Q${B - 210},690 ${B - 206},718M${B - 130},646Q${B - 142},672 ${B - 136},688Q${B - 144},704 ${B - 140},719`, 2.6);
    svg.innerHTML = grund("p55d-r", `<g></g><g>${q}${boden}${kasten_}${bank}<g></g><g></g><g></g></g>`); const c = [...svg.children].slice(-2); this.himmel = c[0]; this.welt = c[1]; [this.schn, this.emp, this.fall] = [...c[1].children].slice(-3);
    this.himmel.innerHTML = [[300, 250, 230, 0], [900, 190, 170, 1], [1650, 280, 210, 2], [2300, 200, 190, 0], [2900, 260, 230, 1]].map(([x, y, b, form]) => NATUR.wolke(x, y, b, { form, strich: 4 })).join("");
  },
  zeige(f) {
    einstellen(f);
    // Die Kamera geht mit, verliert die Geduld und fährt voraus
    const kriecht = 0.75 * f, u = klemme((f - 62) / 136), e = u * u * u * (u * (6 * u - 15) + 10), cam = Math.min(kriecht, 0.75 * 62 + 0.75 * (f - 62)) * (1 - e) + this.ZIEL * e;
    this.welt.setAttribute("transform", `translate(${r1(-cam)} 0)`); this.himmel.setAttribute("transform", `translate(${r1(-cam * 0.3)} 0)`);
    const sx = 760 + kriecht + 6 * Math.sin(f * 0.12);
    if (sx - cam > -500) {
      const m = miene(f, [[0, "offen"], [28, "froh"], [58, "offen"], [76, "staunt"]]);
      // Blatt mit Eilzeichen, am Haus festgebunden
      const blatt_ = `<g transform="translate(-20 -232) rotate(${r1(-7 + 2.5 * Math.sin(f * 0.24))})">` + eck(-62, -150, 124, 160, WEISS, 5) + linie("M-42,-20H40M-42,-2H10", 4) + zug([[-34, -122], [-4, -88], [-34, -54]], 22, INK) + zug([[6, -122], [36, -88], [6, -54]], 22, INK) + zug([[-34, -122], [-4, -88], [-34, -54]], 12, GRUEN) + zug([[6, -122], [36, -88], [6, -54]], 12, GRUEN) + "</g>";
      this.schn.innerHTML = an(blatt_ + schnecke({ miene: m, blick: lauf(f, [[0, [0.9, 0]], [70, [1, -0.2], 5]]), zu: tierblinzeln(f, 52, 18), schub: f / 34 }) + linie("M-112,-172Q-20,-250 74,-180", 4), sx, 848, 1.18);
    } else this.schn.innerHTML = "";
    // Laub und Schnee
    let p = ""; for (let i = 0; i < 26; i++) { const x = 1760 + 1080 * zufall(i), y = 560 + ((f * (3 + 2 * zufall(i + 50)) + 300 * zufall(i + 9)) % 290); p += `<path d="M-9,0Q0,-9 9,0Q0,9 -9,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="3" transform="translate(${r1(x + 14 * Math.sin(f * 0.1 + i))} ${r1(y)}) rotate(${r1(f * 5 + i * 50)})"/>`; }
    for (let i = 0; i < 70; i++) { const x = 2840 + 1090 * zufall(i + 200), y = (f * (4 + 2.5 * zufall(i + 300)) + 820 * zufall(i + 400)) % 830; p += kreis(x + 10 * Math.sin(f * 0.07 + i), y, 5 + 3 * zufall(i + 500), WEISS, 2.6); }
    if (cam > 60 && cam < 4000) this.fall.innerHTML = p; else this.fall.innerHTML = "";
    // Der Empfänger: Bart bis zum Boden, blickt den Weg hinauf
    if (cam < 2600) { this.emp.innerHTML = ""; return; }
    const X = this.ZIEL + 1080, M = 3.9, b = { x: X, y: 850, g: M, wer: "", strich: 5, lid: MENSCH.lid(f, 7), sitz: [X, 728], beine: [{ fuss: [X - 34, 850] }, { fuss: [X - 48, 846] }] };
    const lage = g => g < 222 ? { ...b, blick: 300, brauen: "sorge", augen: "halb", arme: [HAENGT, Arm(26, 40)] } : g < 262 ? { ...b, blick: 276, lehne: 7, brauen: "hoch", mund: "klein", arme: [HAENGT, Arm(112, 118, "offen")] } : { ...b, blick: 306, brauen: "sorge", augen: "zu", arme: [HAENGT, Arm(26, 40)], huefte: [0, 1.5], kopf: { neig: 7 } };
    const q = ueber(f, lage, [222, 262], 10), st = MENSCH.stelle({ ...q, ding: "@@" }), [kx, ky] = st.kopf, wa = 5 * Math.sin(f * 0.09), R = 15.5 * M;
    // Haarkranz und Bart im Raster (grau), der Bart läuft über die Knie bis auf den Boden
    const haar = form(`M${r1(kx + R * 0.35)},${r1(ky - R * 0.9)}C${r1(kx + R * 1.25)},${r1(ky - R * 0.8)} ${r1(kx + R * 1.5)},${r1(ky + R * 0.2)} ${r1(kx + R * 1.2)},${r1(ky + R * 0.95)}C${r1(kx + R * 0.95)},${r1(ky + R * 0.5)} ${r1(kx + R * 0.75)},${r1(ky)} ${r1(kx + R * 0.35)},${r1(ky - R * 0.9)}Z`, "url(#p55d-r)", 4.5);
    const bart = form(`M${r1(kx - R * 0.98)},${r1(ky + R * 0.12)}C${r1(kx - R * 0.8)},${r1(ky + R * 0.62)} ${r1(kx - R * 0.1)},${r1(ky + R * 0.62)} ${r1(kx + R * 0.62)},${r1(ky + R * 0.3)}C${r1(kx + R * 0.7)},${r1(ky + R * 1.2)} ${r1(kx + 24 + wa)},${r1(ky + R * 2.4)} ${r1(X - 26)},762C${r1(X - 44 + wa)},800 ${r1(X - 60)},838 ${r1(X - 92)},846C${r1(X - 130)},850 ${r1(X - 150)},838 ${r1(X - 146)},832C${r1(X - 108)},826 ${r1(X - 92 + wa)},790 ${r1(X - 92)},752C${r1(kx - R * 1.1 + wa)},${r1(ky + R * 2.2)} ${r1(kx - R * 1.2)},${r1(ky + R * 1.1)} ${r1(kx - R * 0.98)},${r1(ky + R * 0.12)}Z`, "url(#p55d-r)", 4.5) + linie(`M${r1(kx - R * 0.4)},${r1(ky + R * 1.1)}Q${r1(kx - R * 0.3 + wa)},${r1(ky + R * 2)} ${r1(X - 74)},770M${r1(kx + R * 0.1)},${r1(ky + R)}Q${r1(kx + R * 0.2 + wa)},${r1(ky + R * 1.8)} ${r1(X - 50)},752`, 3);
    this.emp.innerHTML = MENSCH.zeichne({ ...q, ding: haar + bart });
  }
};

/* ---- 519 Sündenbock ------------------------------------------------------ */
const ZEICHEN = [linie("M-20,-20L20,20M20,-20L-20,20", 9), linie("M0,-26V8M0,25V25.5", 11), linie("M8,-30L-14,4H12L-6,32", 8)];
const bock = {
  n: 300,
  baue(svg) {
    svg.innerHTML = grund("p55e-r", `<g transform="translate(960 880) scale(1.17) translate(-960 -880)">${NATUR.platte(620, 1300, 880, { tiefe: 60 })}<g></g><g></g><g></g></g>`); [this.a, this.h, this.v] = [...svg.lastElementChild.children].slice(-3);
    // Drei Hände: von links, von rechts, von oben. Der Anker liegt zwischen Daumen und Fingern
    this.hand = [[90, false], [-90, true], [170, true]].map(([dreh, links], i) => ["greift", "offen"].map(haltung => handZeichnen({ haltung, ansicht: "flaeche", dreh, links, g: 0.5, strich: 6, arm: 2200, an: "zeigefinger" }).ganz));
  },
  zeige(f) {
    einstellen(f);
    const X = 960, Y = 880, M = 4.18, HALS = [X, 598], her = [16, 52, 88], weg_ = [160, 200, 240], fern = [[-260, 420], [2180, 420], [1290, -330]], gibt = [[X - 205, 560], [X + 205, 560], [X + 178, 470]], lang = [148, 160, 240], aus = [-76, 76, 0];
    // Wo die Schnur jedes Zettels hängt: große Hand, Hals, eigene Hand, große Hand
    const ort = i => { const a = her[i], b = weg_[i], oben = [X, 268]; if (f < a + 14) return zwei(fern[i], oben, sanft((f - a + 6) / 20)); if (f < b) return zwei(oben, HALS, sanft((f - a - 14) / 9)); if (f < b + 24) return zwei(HALS, gibt[i], sanft((f - b - 4) / 10)); return zwei(gibt[i], fern[i], sanft((f - b - 24) / 20)); };
    const O = [0, 1, 2].map(ort), zettel = i => { const [x, y] = O[i], pend = 5 * Math.sin((f - her[i]) * 0.3) * Math.exp(-klemme((f - her[i] - 16) / 30, 0, 9)), haengt = klemme((y - 268) / 330) * (O[i][0] === X ? 1 : 0), b = aus[i] * haengt; const L = lang[i]; return `<g transform="rotate(${r1(pend)} ${r1(x)} ${r1(y)})">` + linie(`M${r1(x + b - 52)},${r1(y + L - 48)}L${r1(x - 12 * haengt)},${r1(y)}L${r1(x + 12 * haengt)},${r1(y)}L${r1(x + b + 52)},${r1(y + L - 48)}`, 3.5) + eck(x + b - 66, y + L - 48, 132, 92, WEISS, 5) + an(ZEICHEN[i], x + b, y + L - 2) + "</g>"; };
    const amHals = i => f >= her[i] + 14 && f < weg_[i] + 4;
    // Blick folgt dem, was gerade geschieht
    const blick = lauf(f, [[0, [0, 0]], [14, [-1, -0.3], 8], [34, [0, 1], 6], [50, [1, -0.3], 8], [70, [0, 1], 6], [86, [0.6, -1], 8], [106, [0, 1], 6], [128, [-0.7, 1], 6], [140, [0.7, 1], 6], [152, [0, 0], 6], [164, [-1, 0], 6], [194, [0, 0.8], 5], [204, [1, 0], 6], [234, [0, 0.8], 5], [244, [0.8, -0.8], 6], [272, [0, 0], 8]]);
    const m = miene(f, [[0, "offen"], [18, "staunt"], [58, "skeptisch"], [96, "muede"], [150, "skeptisch"], [180, "offen"], [270, "froh"]]);
    // Arme: heben die Schnur vom Hals und halten den Zettel hin
    const arme = [HAENGT, HAENGT].map((a, s) => ({ zu: [X + (s ? 1 : -1) * 92, 742], hand: "locker" }));
    [0, 1, 2].forEach(i => { const s = i ? 1 : 0, b = weg_[i], r = arme[s].zu, n = f - b; if (n < -8 || n > 36) return; const p = n < 0 ? zwei(r, [HALS[0] + (s ? 16 : -16), HALS[1] + 8], sanft((n + 8) / 8)) : n < 25 ? O[i] : zwei(gibt[i], r, sanft((n - 25) / 10)); arme[s] = { zu: p, hand: n < 26 ? "faust" : "offen", lage: "vorn" }; });
    const fertig = sanft((f - 274) / 9), klatsch = 5 * Math.sin(f * 0.8) * klemme((f - 278) / 4) * (1 - klemme((f - 292) / 5));
    const q = { x: X, y: Y, g: M, blick: 0, wer: "", strich: 5.5, arme, huefte: [0, 0.5 * Math.sin(f / 22)], kopf: { neig: blick[0] * 4 } };
    const gewicht = [0, 1, 2].filter(amHals).length; q.huefte[1] += lauf(f, [[0, 0], [38, 1.2, 6], [74, 2.4, 6], [110, 3.8, 6], [166, 2.4, 8], [206, 1.2, 8], [246, 0, 8]]);
    const kopf = s => [0, 1, 2].filter(amHals).map(zettel).join("") + an(bockkopf({ miene: m, blick, zu: tierblinzeln(f, 74, 44), ohren: 7 * Math.sin(f * 0.11) * (gewicht / 3), w: 5.2 }), s.kopf[0], s.kopf[1] - 4, 1.02, blick[0] * 3);
    this.a.innerHTML = mitKopf(q, kopf);
    let h = "", v = ""; [0, 1, 2].forEach(i => {
      if (!amHals(i) && ((f > her[i] - 8 && f < her[i] + 14) || (f >= weg_[i] + 4 && f < weg_[i] + 46))) v += zettel(i);
      const bringt = f < her[i] + 34, holt = f >= weg_[i] + 2; if (f < her[i] - 8 || !(bringt || holt)) return;
      const p = bringt ? (f < her[i] + 14 ? O[i] : f < her[i] + 19 ? [X, 268] : zwei([X, 268], fern[i], sanft((f - her[i] - 19) / 15))) : f < weg_[i] + 24 ? zwei(fern[i], gibt[i], sanft((f - weg_[i] - 2) / 17)) : O[i];
      const offen = bringt ? f >= her[i] + 15 : f < weg_[i] + 20; h += an(this.hand[i][offen ? 1 : 0], p[0], p[1]);
    });
    this.h.innerHTML = v; this.v.innerHTML = h;
  }
};

/* ---- 520 Kröte auf dem Teller -------------------------------------------- */
/* Kröte von vorn, sitzt bei y = 0, rund 310 breit und 185 hoch. blase 0 bis 1: Kehle; streck 0 bis 1: im Sprung */
function kroete({ miene: m = TIERMIENEN.offen, blick = [0, 0], zu = 0, blase = 0, streck = 0, w = 5 } = {}) {
  const fein = w * 0.7, st = streck * 40, bx = blick[0] * 5, beide = fn => fn(-1) + fn(1), sp = (l, q) => l.map(([x, y]) => [q * x, y]);
  // Zehen: ein Zug mit runden Kuppen, von innen nach außen; e: Spitzen der Zehen, a und z: Ansatz am Bein
  const fuss = (a, e, z, tief) => { let d = `M${ecken([a])}`; e.forEach(([x, y], i) => { const [v, n] = [e[i - 1], e[i + 1]], l = v ? [(v[0] + x) / 2, Math.min(v[1], y) - tief] : a, r = n ? [(x + n[0]) / 2, Math.min(n[1], y) - tief] : z; d += `C${ecken([[mische(l[0], x, 0.7), mische(l[1], y, 0.75)], [x - 9 * Math.sign(e[e.length - 1][0] - e[0][0]), y + 3], [x, y + 3]])}C${ecken([[x + 9 * Math.sign(e[e.length - 1][0] - e[0][0]), y + 3], [mische(r[0], x, 0.7), mische(r[1], y, 0.75)], r])}`; }); return d; };
  // Hinterbeine: angewinkelt neben dem Leib, die langen Zehen nach außen
  let s = beide(q => tierflaeche(fuss([q * 84, -20 + st], sp([[96, -1 + st * 1.4], [124, 0 + st * 1.4], [151, -5 + st * 1.4]], q), [q * 138, -30 + st], 9) + "Z", w)
    + tierflaeche(tierkurve(sp([[66, -70], [96, -92], [130, -86], [150, -56], [142, -22 + st * 0.6], [112, -8 + st], [78, -12 + st]], q), true), w) + tierlinie(`M${q * 104},${-26 + st * 0.6}Q${q * 122},${-34 + st * 0.5} ${q * 126},-54`, fein));
  // Leib: breit, ohne Hals; der Rand hat Warzen
  s += tierflaeche(tierkurve([[0, -146], [44, -146], [82, -132], [97, -112], [106, -104], [109, -92], [106, -82], [112, -60], [106, -28], [78, -6], [0, -1], [-78, -6], [-106, -28], [-113, -52], [-108, -66], [-112, -78], [-106, -90], [-97, -112], [-82, -132], [-44, -146]], true), w);
  // Bauch, darüber die Kehle: bläht sich beim Atmen
  s += tierlinie(`M-62,-30Q-58,-9 -30,-6M62,-30Q58,-9 30,-6`, fein);
  s += tierflaeche(`M-55,-80C${r1(-57 - 3 * blase)},${r1(-52 + 8 * blase)} -34,${r1(-40 + 16 * blase)} 0,${r1(-40 + 16 * blase)}C34,${r1(-40 + 16 * blase)} ${r1(57 + 3 * blase)},${r1(-52 + 8 * blase)} 55,-80`, fein);
  // Vorderbeine: Ellbogen nach außen, Zehen einwärts gestellt
  s += beide(q => tierflaeche(`M${q * 82},-62C${q * 98},-50 ${q * 92},-30 ${q * 72},${-18 + st * 0.8}` + fuss([q * 72, -18 + st * 0.8], sp([[74, 1 + st], [55, 5 + st], [36, 3 + st], [22, -4 + st]], q), [q * 40, -22 + st * 0.8], 8).slice(`M${ecken([[q * 72, -18 + st * 0.8]])}`.length) + `C${q * 56},-30 ${q * 62},-40 ${q * 58},-52`, w));
  // Drüsen hinter den Augen, Warzen verschieden groß
  s += beide(q => tierflaeche(tierkurve(sp([[74, -124], [90, -118], [101, -100], [97, -88], [84, -94], [73, -108]], q), true), fein) + tierlinie(`M${q * 84},-111h.1M${q * 91},-101h.1`, 5.5));
  s += [[-92, -70, 6.5], [-99, -46, 4.5], [97, -66, 5], [90, -50, 7], [100, -36, 3.8], [3, -134, 5], [-15, -128, 3.4]].map(([x, y, r]) => kreis(x, y, r, WEISS, 3)).join("") + tierlinie("M83,-74h.1M17,-129h.1", 5.5);
  // Augen auf ihren Höckern, die Pupille liegt quer
  s += beide(q => { const x = q * 54, ax = x + bx * 0.4, r = 26, weit = { ...m, weit: Math.min(m.weit, 1.1) }; return tierflaeche(`M${q * 14},-138C${q * 14},-168 ${q * 28},-190 ${q * 56},-190C${q * 84},-190 ${q * 96},-166 ${q * 88},-134Q${x},-118 ${q * 14},-138Z`, w)
    + tierauge(ax, -156, r, weit, blick, zu, fein).replace(/(<circle cx="[^"]+" cy="[^"]+") r="([^"]+)"\/>/, (_, a, h) => a.replace("circle", "ellipse") + ` rx="${r1(h * 1.18)}" ry="${r1(h * 0.86)}"/>`); });
  // Maul: so breit wie der Kopf, die Winkel in kleinen Falten
  const mx = bx, my = -92 + blick[1] * 2, h = 7 * m.mund; s += tierlinie(`M${r1(mx - 80)},${r1(my - h)}C${r1(mx - 46)},${r1(my + 12 + 12 * m.mund)} ${r1(mx + 46)},${r1(my + 12 + 12 * m.mund)} ${r1(mx + 80)},${r1(my - h)}M${r1(mx - 85)},${r1(my - h - 7)}q-1,8 7,12M${r1(mx + 85)},${r1(my - h - 7)}q1,8 -7,12`, w * 0.9) + linie(`M${r1(mx - 9)},-111l-2,3M${r1(mx + 9)},-111l2,3`, 5.5);
  return s;
}
const teller = {
  n: 350,
  baue(svg) {
    this.TT = 684; const T = this.TT, tuch = form(`M640,${T}H1290L1300,828Q1262,842 1226,828Q1188,842 1150,828Q1112,842 1074,828Q1036,842 998,828Q960,842 922,828Q884,842 846,828Q808,842 770,828Q732,842 694,828Q660,842 630,828Z`, WEISS, 5) + linie(`M770,828V772M998,828V752M1188,836V778`, 3.5) + eck(628, T - 14, 674, 16, WEISS, 5);
    svg.innerHTML = grund("p55f-r", NATUR.platte(300, 1800, 860, { tiefe: 70 }) + `<g></g><g></g><g></g>${tuch}<g></g><g></g><g></g>`);
    [this.st1, this.hint, this.st2, this.auf, this.vorn, this.hand] = [...svg.children].filter(e => e.tagName === "g");
    this.st1.innerHTML = this.stuhl(500, 1);
    // Haube, eine große Hand hebt sie am Knopf
    const h = handZeichnen({ haltung: "greift", ansicht: "flaeche", dreh: 184, g: 0.44, strich: 6, arm: 1900, an: "zeigefinger", vor: ["daumen"] });
    this.haube = h.ganz + kreis(0, 14, 17) + form("M-158,190C-158,86 -92,30 0,30C92,30 158,86 158,190Z", WEISS, 5) + linie("M-122,160C-116,112 -86,74 -46,60", 4) + eck(-172, 188, 344, 16) + h.vorn;
  },
  stuhl: (x, q) => eck(x - 70 + (q < 0 ? 124 : 0), 560, 18, 292) + eck(x - 62, 742, 132, 18) + eck(x + (q > 0 ? 50 : -62), 760, 16, 92),
  zeige(f) {
    einstellen(f);
    const T = this.TT, M = 4.1, Y = 856, TX = 930, heb = sanft((f - 18) / 26), steht = 158, ab = 172, an_ = 252, zieht = 270, da = 292, sprung = 304, land = 322;
    this.hand.innerHTML = heb < 1 ? an(this.haube, TX + 260 * heb * heb, T - 232 - 760 * heb, 1, 12 * heb) : "";
    // Kröte: erst auf dem Teller, dann auf dem Stuhl
    const SX = lauf(f, [[0, 1500], [zieht, 1385, da - zieht]]), n = klemme((f - sprung) / (land - sprung)), hockt = f > sprung - 10 && f < sprung ? sanft((f - sprung + 10) / 8) : f >= land && f < land + 10 ? Math.exp(-(f - land) / 3) : 0;
    const kx = mische(TX, SX, n), ky = mische(T - 34, 742, n) - 4 * 170 * n * (1 - n);
    const m = miene(f, [[0, "offen"], [52, "skeptisch"], [112, "offen"], [150, "staunt"], [178, "offen"], [300, "froh"], [326, "froh"]]), gx = f < steht ? -1 : f < zieht ? mische(-1, 0.9, klemme((f - ab) / 80)) : 0.9;
    const kr = an(kroete({ miene: m, blick: [f > land ? 0.5 : gx, f < steht ? -0.25 : -0.7], zu: Math.max(tierblinzeln(f, 300, 96), tierblinzeln(f, 300, 134), tierblinzeln(f, 300, 236)), blase: 0.5 + 0.5 * Math.sin(f * 0.16), streck: Math.sin(Math.PI * n) }), kx, ky, mische(0.98, 0.84, n) * (1 - 0.2 * hockt) * mische(0.78, 1, sanft((heb - 0.1) / 0.4)), 0, mische(0.98, 0.84, n) * (1 + 0.08 * hockt));      // unter der Haube macht sie sich klein
    const tellerbild = form(`M${TX - 190},${T - 34}Q${TX - 170},${T - 14} ${TX - 90},${T - 13}H${TX + 90}Q${TX + 170},${T - 14} ${TX + 190},${T - 34}Z`, WEISS, 5);
    // Besteck: in den Fäusten, später auf dem Tisch
    const gabel = linie("M0,-60V-128M-14,-160V-134Q-14,-126 0,-126Q14,-126 14,-134V-160M0,-160V-126", 5) + rohr("M0,20V-56", 7, 4), messer = form("M-7,-60V-150Q10,-140 10,-110V-60Z", WEISS, 4) + rohr("M0,20V-56", 7, 4), legt = 138, liegt = f >= legt + 10;
    this.auf.innerHTML = tellerbild + (liegt ? an(gabel, 700, T - 22, 0.72, 90) + an(messer, 1160, T - 22, 0.72, 90) : "") + (n < 1 && f >= 20 ? kr : f < 20 ? kr : "");
    // Die Person sitzt, sieht, legt weg, steht auf, geht hinter dem Tisch herum und rückt den Stuhl heran
    const px = f < ab ? 500 : mische(512, 1700, klemme((f - ab) / (an_ - ab))), zx = SX + 200, x = f < an_ ? px : zx, b = { y: Y - 6, g: M, wer: "", strich: 5, lid: Math.max(MENSCH.lid(f + 40, 3), 0) };
    const lage = g => {
      if (g < steht) { const o = g < legt ? 0 : 1, r = 3 * Math.sin(g * 0.2) * (g < 18 ? 1 : 0); return { ...b, x: 500, blick: 82, sitz: [500, 742], beine: [{ fuss: [560, Y - 6] }, { fuss: [574, Y - 10] }], ...(g < 18 ? { mund: "laecheln" } : g < 50 ? STAUNT : g < 90 ? { augen: "gross", brauen: "sorge", mund: "schief" } : g < 126 ? { brauen: "tief", mund: "gepresst", lehne: 7 } : { brauen: "hoch", mund: "klein" }), arme: o ? [{ zu: [636, T - 26], hand: "offen" }, { zu: [650, T - 30], hand: "offen" }] : [{ zu: [596, T - 50 + r], hand: "faust" }, { zu: [642, T - 54 - r], hand: "faust" }] }; }
      if (g < ab) return { ...b, x: 512, blick: 60, mund: "ruhig", arme: [HAENGT, HAENGT] };
      if (g < an_) { const s = schreiten((px + 4000) / (36 * M), 36); return { ...b, x: px, blick: 90, mund: "laecheln", huefte: [0, s.huefte[1]], arme: s.h, beine: s.fuesse.map(e => ({ fuss: [px + e.fuss[0] * M, Y - 6 + e.fuss[1] * M], winkel: e.winkel })) }; }
      const s = schreiten((3000 - zx) / (26 * M), 26), griff = [{ zu: [SX + 70, 584], hand: "faust" }, { zu: [SX + 64, 578], hand: "faust" }];
      if (g < 261) return { ...b, x, blick: 270, mund: "laecheln", arme: [HAENGT, HAENGT] };
      if (g < da) return { ...b, x, blick: 270, mund: "laecheln", lehne: g > zieht ? 8 : 0, arme: griff, ...(g > zieht ? { huefte: [0, s.huefte[1]], beine: s.fuesse.map(e => ({ fuss: [x - e.fuss[0] * M, Y - 6 + e.fuss[1] * M], winkel: e.winkel })).reverse() } : {}) };
      return { ...b, x, blick: 296, augen: g > land ? "froh" : "punkt", mund: "laecheln", arme: g < land + 4 ? [griff[0], Arm(58, 30, "offen")] : [griff[0], HAENGT] };
    };
    const q = ueber(f, lage, [18, 50, 90, 126, legt, steht, ab, an_, 261, zieht, da, land + 4], 8), hd = MENSCH.stelle({ ...q, ding: "@@" }).haende;
    if (!liegt) { q.ding = an(messer, hd[1][0], hd[1][1], 0.8, 6) ; q.vorn = ""; q.hinten = ""; }
    let bild = MENSCH.zeichne(q); if (!liegt) bild = an(gabel, hd[0][0], hd[0][1], 0.8, -5) + bild;
    const vor = f >= ab && px > 1330; this.hint.innerHTML = vor ? "" : bild; this.st2.innerHTML = (vor && f < zieht ? "" : "") + this.stuhl(SX, -1);
    this.vorn.innerHTML = (vor ? bild : "") + (n >= 1 ? kr : "");
  }
};

/* ---- 521 Archiveule ------------------------------------------------------ */
/* Eule von vorn, Füße bei (0, 0), 190 breit und 290 hoch. dreh in Grad dreht nur den Kopf; fluegel 0 bis 1 zeigt mit dem rechten Flügel */
function eule({ miene: m = TIERMIENEN.offen, blick = [0, 0], zu = 0, dreh = 0, fluegel = 0, w = 5, nurAugen = false } = {}) {
  const fein = w * 0.7, K = [0, -208], a0 = dreh * Math.PI / 180, um = (a, r) => [K[0] + r * Math.sin(a0 + a), Math.cos(a0 + a)];
  const augen = [-0.62, 0.62].map(a => { const [x, c] = um(a, 66); return c > 0.12 ? `<g transform="translate(${r1(x)} ${K[1]}) scale(${Math.min(c * 1.22, 1).toFixed(3)} 1)">` + (nurAugen ? "" : kreis(0, 0, 45, WEISS, fein)) + tierauge(0, 0, 32, m, blick, zu, fein) + "</g>" : ""; }).join("");
  if (nurAugen) return augen;
  let s = [-1, 1].map(q => tierlinie(`M${q * 26},-14v14M${q * 26},0l-12,8M${q * 26},0v10M${q * 26},0l12,8`, w)).join("");
  s += tierflaeche("M-26,-34L-40,34L-14,26L0,40L14,26L40,34L26,-34Z", w);
  s += tierflaeche(tierkurve([[0, -262], [58, -236], [88, -164], [84, -80], [50, -20], [0, -8], [-50, -20], [-84, -80], [-88, -164], [-58, -236]], true), w);
  let br = ""; for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r % 2); i++) { const x = (i - (3 - (r % 2)) / 2) * 28, y = -122 + r * 24; br += `M${r1(x - 9)},${y}q9,12 18,0`; } s += tierlinie(br, fein);
  // linker Flügel liegt an, der rechte hebt sich und zeigt
  s += tierflaeche("M-80,-168C-116,-130 -112,-60 -66,-24C-62,-70 -60,-120 -80,-168Z", w) + tierlinie("M-92,-104C-86,-84 -78,-66 -70,-54M-96,-126C-92,-110 -84,-94 -74,-84", fein);
  const F = [[78, -168], [112, -130], [106, -60], [66, -24]], Z = [[76, -170], [150, -140], [196, -66], [214, 8]], p = i => zwei(F[i], Z[i], fluegel), sp = fluegel;
  s += tierflaeche(`M${ecken([p(0)])}C${ecken([p(1), p(2), p(3)])}` + (sp > 0.3 ? `L${ecken([[mische(66, 176, sp), mische(-40, -26, sp)]])}L${ecken([[mische(66, 172, sp), mische(-40, -8, sp)]])}L${ecken([[mische(62, 144, sp), mische(-60, -46, sp)]])}L${ecken([[mische(62, 134, sp), mische(-60, -30, sp)]])}` : "") + `C${ecken([[mische(62, 110, sp), mische(-70, -76, sp)], [mische(60, 84, sp), mische(-120, -112, sp)], p(0)])}Z`, w);
  // Kopf mit Federohren, dreht für sich
  s += [-0.66, 0.66].map(a => { const [x] = um(a, 74), q = Math.sign(x) || 1; return tierflaeche(`M${r1(x - 22)},${K[1] - 62}L${r1(x + q * 16)},${K[1] - 112}L${r1(x + 22)},${K[1] - 50}Z`, w); }).join("");
  s += tierflaeche(tierkurve([[0, K[1] - 84], [66, K[1] - 72], [106, K[1] - 24], [98, K[1] + 32], [52, K[1] + 64], [0, K[1] + 70], [-52, K[1] + 64], [-98, K[1] + 32], [-106, K[1] - 24], [-66, K[1] - 72]], true), w);
  let hk = ""; for (let i = 0; i < 9; i++) { const [x, c] = um(Math.PI + (i % 3 - 1) * 0.6 + (i > 2 && i < 6 ? 0.28 : 0), 84); if (c > 0.15) { const y = K[1] - 36 + Math.floor(i / 3) * 32; hk += `M${r1(x - 10 * c)},${y}q${r1(10 * c)},13 ${r1(20 * c)},0`; } } s += tierlinie(hk, fein) + augen;
  const [bx, bc] = um(0, 100); if (bc > 0.1) s += tierflaeche(`M${r1(bx - 13 * bc)},${K[1] + 10}Q${r1(bx)},${K[1]} ${r1(bx + 13 * bc)},${K[1] + 10}L${r1(bx + 3)},${K[1] + 40}Z`, w, INK);
  return s;
}
const archiv = {
  n: 310,
  baue(svg) {
    this.OX = 420; this.OY = 356; const X = this.OX, Y0 = this.OY, B = 176, HO = 160; let q = eck(X - 14, Y0, B * 6 + 28, 500, WEISS, 5);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      const x = X + c * B + 5, y = Y0 + 12 + r * HO; q += eck(x, y, B - 10, HO - 12, PAPIER, 4);
      let u = x + 8; for (let i = 0; i < 6; i++) { if (r === 1 && c === 4 && i === 2) { this.fach = [u, y + HO - 12]; u += 30; continue; } const b = 20 + Math.round(8 * zufall(r * 40 + c * 7 + i)), h = 92 + 34 * zufall(r * 17 + c * 5 + i * 3); if (u + b > x + B - 14 || zufall(r * 13 + c * 11 + i * 5) < 0.1) { u += b; continue; } q += eck(u, y + HO - 12 - h, b, h, i % 3 === 1 ? "url(#p55g-r)" : WEISS, 3.5) + eck(u + 5, y + HO - h, b - 10, 22, WEISS, 2.5); u += b; }
    }
    this.regal = NATUR.platte(300, 1800, 860, { tiefe: 60 }) + q;
    // Nacht im Raster statt schwarzer Fläche: dasselbe Regal, alle Flächen im dichten Punktraster
    this.dunkel = t => t.replaceAll(WEISS, "url(#p55g-n)").replaceAll(PAPIER, "url(#p55g-n)").replaceAll("url(#p55g-r)", "url(#p55g-n)");
    const nacht = `<pattern id="p55g-n" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><circle cx="3" cy="3" r="2.3"/></pattern><g><rect width="${W}" height="${H}" fill="url(#p55g-n)"/>${this.dunkel(this.regal)}</g>`;
    svg.innerHTML = grund("p55g-r", `<g>${this.regal}</g><g></g><g>${nacht}</g><g></g>`); [, , this.hell, this.a, this.nacht, this.d] = svg.children;
  },
  ordner: (x, y, w = 0) => an(eck(-15, -122, 30, 122, GRUEN, 4.5) + eck(-9, -104, 18, 30, WEISS, 3), x, y, 1, w),
  zeige(f) {
    einstellen(f);
    const LICHT = 150, an_ = f >= LICHT, EX = 900, EY = this.OY, S = 1.08;
    const m = miene(f, [[0, "muede"], [18, "offen"], [LICHT, "staunt"], [168, "offen"], [262, "froh"]]), dreh = lauf(f, [[0, 0], [44, 360, 44]]), fl = sanft((f - 100) / 14);
    const bl = lauf(f, [[0, [0, 0]], [30, [0.9, 0.2], 6], [92, [0, 0], 4], [104, [0.8, 1], 7], [136, [1, 0.3], 6], [190, [0.9, 0.7], 8], [262, [0.6, 0.8], 6]]), e = { miene: m, blick: bl, zu: Math.max(tierblinzeln(f, 200, 36), tierblinzeln(f, 200, 128)), dreh, fluegel: fl };
    this.nacht.style.display = an_ ? "none" : ""; this.hell.style.display = an_ ? "" : "none";
    // Wer das Licht einschaltet, holt den Ordner heraus
    const M = 4, Y = 852, ab = 168, bis = 232, nimmt = 244, x = mische(1700, 1266, klemme((f - ab) / (bis - ab))), F = [this.fach[0] + 15, this.fach[1]], zieh = sanft((f - nimmt) / 16), schnur = f < LICHT ? 6 : 0;
    const b = { x, y: Y, g: M, wer: "", strich: 5, lid: MENSCH.lid(f, 4) }, griff = [1642, 640], hat = zwei([F[0], F[1] - 40], [1166, 660], zieh);
    const lage = g => {
      if (g < 160) return { ...b, x: 1700, blick: 290, ...(g < LICHT ? {} : STAUNT), arme: [HAENGT, { zu: griff, hand: "faust" }] };
      if (g < ab) return { ...b, x: 1700, blick: 280, ...STAUNT, arme: [HAENGT, HAENGT] };
      if (g < bis) { const s = schreiten((5000 - x) / (36 * M), 36); return { ...b, blick: 270, huefte: [0, s.huefte[1]], arme: [s.h[1], s.h[0]], beine: s.fuesse.map(e => ({ fuss: [x - e.fuss[0] * M, Y + e.fuss[1] * M], winkel: e.winkel })).reverse() }; }
      return { ...b, blick: g < 268 ? 270 : 312, ...(g < 262 ? { brauen: "hoch", mund: "klein" } : { augen: "froh", mund: "lachen" }), arme: [HAENGT, { zu: hat, hand: "faust" }], kopf: g < 268 ? { neig: 0 } : { neig: -7 } };
    };
    if (an_) {
      const lampe = linie("M1642,0V210", 4) + form("M1582,262L1612,210H1672L1702,262Z", WEISS, 5) + form("M1618,264A24,24 0 0 0 1666,264Z", WEISS, 5) + linie(`M1642,290V${f < 160 ? 640 : 600 + 10 * Math.sin((f - 160) * 0.5) * Math.exp(-(f - 160) / 14)}`, 3.5) + linie("M1570,300l-26,34M1714,300l26,34M1560,262h-40M1724,262h40", 5);
      const q = ueber(f, lage, [160, ab, bis, 262, 268], 8);
      this.a.innerHTML = lampe + (zieh > 0 ? "" : this.ordner(...F)) + an(eule(e), EX, EY, S) + MENSCH.zeichne({ ...q, hinten: zieh > 0 ? this.ordner(hat[0] - 4, hat[1] + 46, -8 * zieh) : "" }); this.d.innerHTML = "";
      return;
    }
    // Dunkel: nur die Augen sind hell, rechts die der Person
    this.a.innerHTML = "";
    const umriss = this.dunkel(an(eule(e), EX, EY, S)), auge = f > 112 ? [0, 1].map(i => `<ellipse cx="${1650 + i * 24}" cy="500" rx="7" ry="${MENSCH.lid(f, 12) > 0.5 ? 1.5 : 10}" fill="${WEISS}" stroke="${INK}" stroke-width="3"/>`).join("") : "";
    this.d.innerHTML = umriss + an(eule({ ...e, nurAugen: true, w: 5 }), EX, EY, S) + auge;
  }
};

/* ---- 522 Haarspalter ----------------------------------------------------- */
const haarspalter = {
  n: 310,
  baue(svg) {
    const X = this.X = 880, T = this.T = 640;
    // Amboss auf Holzklotz, rechts die Lupe am Ständer
    const klotz = eck(X - 100, 752, 200, 104) + linie(`M${X - 60},770v70M${X - 14},764v80M${X + 30},772v66M${X + 66},766v76`, 3) + eck(X - 106, 778, 212, 16, WEISS, 4);
    const amboss = form(`M${X - 150},${T}H${X + 110}L${X + 206},${T + 12}Q${X + 160},${T + 44} ${X + 80},${T + 46}Q${X + 48},${T + 60} ${X + 56},${T + 82}L${X + 96},${T + 112}H${X - 96}L${X - 56},${T + 82}Q${X - 48},${T + 60} ${X - 84},${T + 44}H${X - 150}Z`) + linie(`M${X - 150},${T + 16}H${X + 116}`, 3.5);
    this.L = [1330, 430, 226]; const [lx, ly, lr] = this.L;
    const staender = eck(lx - 90, 836, 180, 20) + rohr(`M${lx},832V${ly + lr + 18}`, 14, 5);
    svg.innerHTML = grund("p55h-r", `<clipPath id="p55h-l"><circle cx="${lx}" cy="${ly}" r="${lr}"/></clipPath>` + NATUR.platte(330, 1660, 862, { tiefe: 70 }) + klotz + amboss + staender + "<g></g><g></g><g></g>"); [this.h, this.l, this.a] = [...svg.children].slice(-3);
  },
  /* das Haar unter der Lupe: Röhre mit Schuppen; auf 0 bis 1 klappen die Hälften auseinander */
  gross(offen, w = 6) {
    const [x, y] = this.L, halb = q => { const v = 58 * offen, x0 = x - 260, x1 = x + 260, i = y + q * (v * 0.3 + 1), j = y + q * (v * 1.0 + 1), d = 46; let s = form(`M${x0},${r1(i)}Q${x},${r1(i)} ${x1},${r1(j)}V${r1(j + q * d)}Q${x},${r1(i + q * d)} ${x0},${r1(i + q * d)}Z`, WEISS, w); for (let k = 0; k < 9; k++) { const u = (k + 0.5) / 9, px = x0 + 520 * u, b = mische(i, j, u * u); s += linie(`M${r1(px)},${r1(b + q * d)}q${-14},${r1(-q * 14)} ${4},${r1(-q * 26)}`, 3.5); } return s; };
    return halb(-1) + halb(1);
  },
  zeige(f) {
    einstellen(f);
    const X = this.X, T = this.T, [lx, ly, lr] = this.L, HIEB = 118, offen = 0.25 * sanft((f - HIEB) / 3) + 0.75 * sanft((f - HIEB - 10) / 20), teil = 9 * offen;
    // Haar auf dem Amboss
    this.h.innerHTML = linie(`M${X - 130},${T - 5}Q${X - 60},${T - 14} ${X},${T - 5}T${X + 130},${T - 7 - teil}`, 3) + (f > HIEB ? linie(`M${X - 130},${T - 4}Q${X - 60},${T - 12} ${X},${T - 4}T${X + 130},${T - 3}`, 3) : "") + schlag(f - HIEB, X, T - 6, 26, 6);
    // Unter der Lupe: Haar, Maßstab, später Messschieber an der oberen und an der unteren Hälfte
    let s = kreis(lx, ly, lr, WEISS, 6) + `<g clip-path="url(#p55h-l)">` + this.gross(offen);
    const stab = sanft((f - 14) / 12) - sanft((f - 58) / 10);
    if (stab > 0) { const y = ly - 210 + 100 * stab; let t = ""; for (let i = -8; i <= 8; i++) t += `M${lx + i * 26},${r1(y + 54)}v${i % 4 ? -16 : -30}`; s += eck(lx - 240, y - 6, 480, 60, WEISS, 5) + linie(t, 4); }
    const schiebe = (von, q) => { const u = sanft((f - von) / 12) - sanft((f - von - 44) / 10); if (u <= 0) return ""; const v = 58, m = ly + q * (v * 0.65 + 23), zu = 1 - sanft((f - von - 12) / 10), k = 25 + 26 * zu, px = lx + 30 + 260 * (1 - u); return eck(px + 34, m - 130, 26, 260, WEISS, 5) + form(`M${px + 60},${r1(m - k - 26)}H${px - 30}L${px - 40},${r1(m - k)}H${px + 60}Z`) + form(`M${px + 60},${r1(m + k + 26)}H${px - 30}L${px - 40},${r1(m + k)}H${px + 60}Z`) + linie([-3, -2, -1, 0, 1, 2, 3].map(i => `M${px + 38},${m + i * 16}h${i % 2 ? 9 : 15}`).join(""), 3); };
    s += schiebe(160, -1) + schiebe(212, 1) + "</g>" + `<circle cx="${lx}" cy="${ly}" r="${lr}" fill="none" stroke="${INK}" stroke-width="22"/><circle cx="${lx}" cy="${ly}" r="${lr}" fill="none" stroke="${WEISS}" stroke-width="11"/>`;
    const g = f < 270 ? 0 : lauf(f, [[270, 0], [271, 1.15, 6], [278, 1, 5]]); if (g > 0) s += an(form("M-46,0L-14,30L48,-40L30,-56L-14,-4L-30,-18Z", GRUEN, 5), lx + lr - 14, ly - lr + 40, 1.25 * g);
    // Lichtstrahlen vom Haar zur Lupe: zwei feine Linien zeigen, was vergrößert ist
    this.l.innerHTML = linie(`M${X + 96},${T - 22}L${lx - lr * 0.86},${ly - lr * 0.5}M${X + 118},${T + 2}L${lx - lr * 0.7},${ly + lr * 0.72}`, 3, ` stroke-dasharray="2 12"`) + kreis(X + 108, T - 8, 17, "none", 3.5) + s;
    // Die Person: misst mit Daumen und Auge, holt aus, schlägt, prüft
    const M = 4, x = 604, Y = 856, b = { x, y: Y, g: M, wer: "brille", blick: 78, strich: 5, lid: MENSCH.lid(f, 9) }, ruhe = { zu: [X - 128, T - 14], hand: "faust" };
    const stellen = [[0, 84], [76, 84], [84, 122], [94, 92], [101, 128], [108, 128], [HIEB, 82], [140, 84]], hebt = lauf(f, stellen.map(([t, v], i) => i ? [stellen[i - 1][0], v, t - stellen[i - 1][0]] : [0, v]));
    const lage = n => {
      if (n < 60) return { ...b, ...MENSCH.beuge(1, 0.34), brauen: "tief", mund: "klein", arme: [ruhe, { zu: [X - 40, T - 40], hand: "faust" }] };
      if (n < 144) return { ...b, lehne: n > HIEB - 2 ? 8 : 4, brauen: "tief", mund: n > HIEB - 14 ? "gepresst" : "schief", arme: [ruhe, { winkel: [hebt, 22], hand: "faust" }] };
      if (n < 266) return { ...b, x, blick: 74, ...MENSCH.beuge(1, 0.3), augen: "punkt", brauen: "hoch", mund: "klein", arme: [ruhe, { zu: [X - 60, T - 26], hand: "faust" }] };
      return { ...b, blick: 60, augen: "froh", mund: "lachen", kopf: { neig: 6 }, arme: [ruhe, Arm(118, 40, "faust")] };
    };
    const q = ueber(f, lage, [60, 144, 266], 9), h = MENSCH.stelle({ ...q, ding: "@@" }).haende[1];
    // winziges Beil in der Faust, liegt beim Messen und nach dem Hieb auf dem Amboss
    const beil = rohr("M0,14V-34", 5, 3.5) + form("M-3,-40Q14,-44 24,-52Q30,-36 24,-20Q14,-26 -3,-26Z", WEISS, 4), hat = f >= 62 && f < 148 || f >= 270;
    if (hat) q.ding = an(beil, h[0], h[1], 1.15, f >= 270 ? 10 : 174 - hebt);
    this.a.innerHTML = (hat ? "" : an(beil, X - 76, T - 9, 1.15, 92)) + MENSCH.zeichne(q);
  }
};

/* ---- 523 Erbsenzähler ---------------------------------------------------- */
/* Haus im Schnitt: Zählzimmer, Flur, Treppe hinab, Keller. Die Kamera folgt der grünen Erbse. */
const erbsen = {
  n: 330,
  baue(svg) {
    const B0 = this.B0 = 850, B1 = this.B1 = 1330; this.TX = [2480, 3200];
    let q = "";
    // Mauern im Schnitt: Boden oben, Treppe, Boden unten, Wände mit Durchgängen
    q += form(`M-80,${B0}H2480` + Array.from({ length: 12 }, (_, i) => `V${B0 + (i + 1) * 40}H${2480 + (i + 1) * 60}`).join("") + `H5100V${B1 + 40}H3140L2440,${B0 + 40}H-80Z`, "url(#p55i-r)", 5);
    q += [1560, 2360].map(x => eck(x, -100, 34, 610, "url(#p55i-r)", 5)).join("") + eck(3560, 300, 34, 690, "url(#p55i-r)", 5);
    // Handlauf
    const [ta, te] = this.TX; q += linie(`M${ta + 6},${B0 - 190}V${B0}M${te},${B1 - 190}V${B1}M${(ta + te) / 2},${(B0 + B1) / 2 - 190}V${(B0 + B1) / 2}`, 6); this.lauf_ = rohr(`M${ta},${B0 - 196}L${te + 6},${B1 - 196}`, 9, 5);
    // Dinge: Fenster und Regal im Zählzimmer, Garderobe im Flur, Regal mit Gläsern im Keller
    q += eck(1130, 300, 230, 220) + linie("M1245,300V520M1130,410H1360", 4) + eck(1770, 330, 380, 16) + linie("M1830,346v26q0,14 14,14M1950,346v26q0,14 14,14M2070,346v26q0,14 14,14", 5) + form("M1838,388Q1900,392 1900,470L1912,620H1790L1806,470Q1806,396 1838,388Z") + form("M2076,386q-40,16 -30,60h64q8,-46 -34,-60Z");
    q += [900, 1050, 1200].map((y, r) => eck(3760, y, 520, 14) + [0, 1, 2, 3, 4].map(i => zufall(r * 7 + i) < 0.2 ? "" : an(form("M-26,0V-66Q-26,-78 -18,-80H18Q26,-78 26,-66V0Z", WEISS, 4.5) + eck(-20, -94, 40, 14, WEISS, 4.5), 3815 + i * 100, y)).join("")).join("") + linie(`M3760,900V${B1}M4280,900V${B1}`, 6);
    svg.innerHTML = grund("p55i-r", `<g>${q}<g></g><g></g><g></g><g></g><g></g></g>`); this.w = svg.lastElementChild; [this.hint, this.a, this.tisch, this.vorn, this.flut] = [...this.w.children].slice(-5);
  },
  /* Ort der Rollbahn zum Weg x: Boden oben, Stufen, Boden unten */
  boden(x) { return x < 2480 ? this.B0 : x >= 3200 ? this.B1 : this.B0 + (Math.floor((x - 2480) / 60) + 1) * 40; },
  bahn(f) {           // grüne Erbse: rollt vom Tisch, fällt, rollt, hüpft die Treppe hinab, rollt aus
    const R = 13, n = f - 70; if (n < 0) return null;
    if (n < 16) return [mische(930, 1092, n / 16), 670 - R];
    if (n < 28) { const u = (n - 16) / 12; return [1092 + 110 * u, mische(670, this.B0, u * u) - R]; }
    const t = n - 28, x = 1202 + (t < 136 ? 19.6 * t - 0.012 * t * t : 19.6 * 136 - 0.012 * 136 * 136 + 340 * (1 - Math.pow(1 - klemme((t - 136) / 40), 2)));
    if (x < 2480) return [x, this.B0 - R - 46 * Math.abs(Math.cos(t * 0.24)) * Math.exp(-t / 14)];
    if (x < 3200) { const u = ((x - 2480) % 120) / 120, y0 = this.B0 + Math.floor((x - 2480) / 120) * 80; return [x, y0 + 80 * u - 150 * u * (1 - u) - R]; }
    return [x, this.B1 - R - 30 * Math.abs(Math.sin((x - 3200) / 90)) * Math.exp(-(x - 3200) / 160)];
  },
  zeige(f) {
    einstellen(f);
    const B0 = this.B0, B1 = this.B1, M = 4.1, steht = 92, X0 = 620, los = 100, [ta, te] = this.TX, FANG = 262, e = this.bahn(f), ende = this.bahn(400);
    // Lauf der Person: Boden, Geländer, Boden
    const XF = ende[0] - 92, tA = 190, tE = 224, x = f < los ? X0 + 130 * sanft((f - steht) / 8) * 0 : f < tA ? mische(X0, ta - 20, Math.pow((f - los) / (tA - los), 1.12)) : f < tE ? mische(ta - 20, te + 40, klemme((f - tA) / (tE - tA))) : mische(te + 40, XF, sanft(0.18 + 0.82 * (f - tE) / (FANG - tE)) );
    // Kamera
    const kx = lauf(f, [[0, 0]]) + (f < 84 ? 0 : 1) * sanft((f - 84) / 30) * Math.max(Math.min((e ? e[0] : 0) - 1150, XF - 1000) * (f < 300 ? 1 : 1), 0), u = klemme((kx + 1100 - ta + 60) / (te - ta)), ky = 480 * sanft(u);
    this.w.setAttribute("transform", `translate(${r1(-kx)} ${r1(-ky)})`);
    // Tisch, gezählte Erbsen in Reihen, Haufen, Sack
    const TY = 670, gez = Math.min(Math.floor(f / 14), 4), schieb = f % 14 < 9 ? sanft((f % 14) / 9) : 1 - sanft((f % 14 - 9) / 5), platzt = 112, voll = 1 - sanft((f - platzt) / 60) * 0.72, blaeht = f < platzt ? 1 + 0.05 * sanft((f - 92) / 20) + (f > 92 ? 0.015 * Math.sin(f * 1.7) : 0) : 1;
    const P = (x, y, r = 13) => kreis(x, y, r, WEISS, 4); let t = "";
    if (kx < 2000) {
      t += eck(330, TY, 760, 20) + eck(370, TY + 20, 20, 160) + eck(1030, TY + 20, 20, 160);
      for (let i = 0; i < 9; i++) t += P(820 + i * 30 - (i > 5 ? 90 : 0) - (i > 8 ? 60 : 0), TY - 13 - (i > 5 ? 23 : 0));           // schon gezählt
      for (let i = 0; i < 14 - gez; i++) t += P(430 + (i % 6) * 27 + (Math.floor(i / 6) * 13), TY - 13 - Math.floor(i / 6) * 23);
      // Sack links am Tisch
      const s = an(form(`M-96,0Q-128,-70 -104,${r1(-150 * voll)}Q-88,${r1(-205 * voll)} -44,${r1(-214 * voll)}L-62,${r1(-262 * voll - 10)}H62L44,${r1(-214 * voll)}Q88,${r1(-205 * voll)} 104,${r1(-150 * voll)}Q128,-70 96,0Z`) + linie(`M-46,${r1(-214 * voll)}Q0,${r1(-200 * voll)} 46,${r1(-214 * voll)}`, 6) + (f >= platzt ? form(`M30,-16L52,${r1(-120 * voll)}L72,${r1(-92 * voll)}L92,${r1(-132 * voll)}L100,-14Z`, INK, 4) : linie("M56,-124l8,26l-9,22l10,24", 3.5)), 190, B0, 1, 0, blaeht);
      t += s + schlag(f - platzt, 260, B0 - 80, 70, 6, -1.7, 1.2);
    }
    this.tisch.innerHTML = t;
    // Flut: Erbsen quellen aus dem Sack und kommen am Ende die Treppe herunter nach
    let fl = ""; const nah = f > 244;
    if (f >= platzt) for (let i = 0; i < 330; i++) {
      const n = f - platzt - i * 0.24; if (n < 0) continue; const v = 33 + 4 * zufall(i), ziel = XF + 70 - 960 * Math.pow(zufall(i + 300), 0.8), weg = 280 + v * n * (n < 8 ? n / 8 : 1), grenze = x - 80 - 260 * zufall(i + 900) + 420 * sanft((f - FANG) / 34), X = Math.min(weg, ziel, Math.max(grenze, 280)), lage = Math.floor(4 * zufall(i + 600) * klemme(1 - Math.abs(ziel - XF + 440) / 560)) * 21;
      let Y = this.boden(X) - 13; if (Math.min(weg, grenze) < ziel) { const b = X > ta && X < te ? ((X - ta) % 120) / 120 : 0; Y = X > ta && X < te ? B0 + Math.floor((X - ta) / 120) * 80 + 80 * b - 170 * b * (1 - b) - 13 : Y - 26 * Math.abs(Math.sin(X / 70 + i)) - (X < 380 ? 60 * Math.max(1 - (X - 280) / 100, 0) : 0); } else Y -= lage * klemme((weg - ziel) / 120);
      if (X > kx - 30 && X < kx + 1950) fl += P(X, Y);
    }
    this.flut.innerHTML = fl;
    // Person: zählt am Tisch, erschrickt, läuft, rutscht den Handlauf hinab, greift zu
    const zaehlt = f < 70, sieht = { kruemme: 20, kopf: { neig: 24 }, seh: [0.7, 1] }, hx = zaehlt ? mische(630, 760, schieb) : 800, b = { x, y: x > ta && f >= tE ? B1 - 4 : B0 - 4, g: M, wer: "brille", strich: 5, lid: MENSCH.lid(f, 3) }, sy = B0 - 206 + (B1 - B0) * klemme((x - ta) / (te - ta)), my = B0 - 6;
    const lage = n => {
      if (n < 70) return { ...b, x: X0, blick: 62, y: my, mund: "ruhig", brauen: "tief", lehne: 10, ...sieht, arme: [HAENGT, { zu: [hx, TY - 20], hand: "offen" }] };
      if (n < los) return { ...b, x: X0, blick: 78, y: my, ...STAUNT, lehne: 8, ...sieht, arme: [HAENGT, Arm(74, 20, "offen")] };
      if (n < tA) { const s = schreiten((x + 840) / (52 * M), 52, true); return { ...b, y: my, blick: 90, mund: "o", brauen: "hoch", lehne: 14, ...sieht, huefte: [0, s.huefte[1]], arme: [s.h[0], Arm(74, 10, "offen")], beine: s.fuesse.map(q => ({ fuss: [x + q.fuss[0] * M, my + q.fuss[1] * M], winkel: q.winkel })) }; }
      if (n < tE) return { ...b, y: sy + 120, blick: 90, sitz: [x, sy], lehne: -10, ...sieht, augen: "gross", mund: "lachen", arme: [Arm(-38, 14), Arm(90, 8, "offen")], beine: [{ fuss: [x + 100, sy + 74], winkel: 10 }, { fuss: [x + 112, sy + 62], winkel: 10 }] };
      if (n < FANG) { const s = schreiten((x + 840) / (44 * M), 44, true); return { ...b, blick: 90, mund: "o", brauen: "hoch", lehne: 14, ...sieht, huefte: [0, s.huefte[1]], arme: [s.h[0], Arm(56, 10, "offen")], beine: s.fuesse.map(q => ({ fuss: [x + q.fuss[0] * M, b.y + q.fuss[1] * M], winkel: q.winkel })) }; }
      if (n < 286) return { ...b, x: XF, blick: 88, ...MENSCH.beuge(1, 1), arme: [Arm(-10, 20), { zu: [ende[0] - 6, B1 - 20], hand: "faust" }] };
      return { ...b, x: XF, blick: 62, augen: "gross", mund: "lachen", seh: [1, -0.7], kopf: { neig: -8 }, arme: [HAENGT, Arm(140, 14, "faust")] };
    };
    const q = ueber(f, lage, [70, los, tA, tE, FANG, 286], 8), hd = MENSCH.stelle({ ...q, ding: "@@" }).haende[1], hatsie = f >= FANG + 10;
    const gruen = p => kreis(p[0], p[1], 14, GRUEN, 4.5); if (hatsie) q.ding = gruen([hd[0] + 4, hd[1] - 17]);
    const auf = f >= tA && f < tE; this.hint.innerHTML = auf ? "" : (kx > 1000 ? this.lauf_ : ""); const bild = MENSCH.zeichne(q);
    this.a.innerHTML = bild; this.vorn.innerHTML = (auf ? this.lauf_ : "") + (zaehlt ? (f % 14 < 10 ? P(hx + 14, TY - 13) : "") : "") + (f < 70 ? gruen([930, TY - 13]) : hatsie ? "" : gruen(e));
  }
};

/* ---- 524 Wasserkopf ------------------------------------------------------ */
/* Kopf mit Gesicht, Mitte (0, 0), Halbmesser R; p: augen auf 0 bis 1, blick, mund −1 bis 1, sorge 0 bis 1 */
const wasserkopf = (R, { auf = 1, blick = [0, 0], mund = 0.5, sorge = 0 } = {}, w = 5) => {
  const a = R * 0.34, ry = Math.max(R * 0.13 * auf, 1.5), bx = blick[0] * R * 0.14, by = blick[1] * R * 0.1;
  return kreis(0, 0, R, WEISS, w) + [-1, 1].map(q => `<ellipse cx="${r1(q * a + bx)}" cy="${r1(by)}" rx="${r1(R * 0.075)}" ry="${r1(ry)}"/>` + linie(`M${r1(q * a * 1.45 + bx)},${r1(by - R * (0.27 - 0.07 * sorge))}L${r1(q * a * 0.6 + bx)},${r1(by - R * (0.29 + 0.08 * sorge))}`, w)).join("") + linie(`M${r1(bx - R * 0.24)},${r1(by + R * (0.42 - 0.05 * mund))}Q${r1(bx)},${r1(by + R * (0.42 + 0.2 * mund))} ${r1(bx + R * 0.24)},${r1(by + R * (0.42 - 0.05 * mund))}`, w);
};
/* Hüte von vorn, Unterkante Mitte (0, 0), rund 150 breit, alle weiß gefüllt; [Zeichnung, Höhe bis zum nächsten Hut] */
const HUETE = [
  [form("M-58,-4V-40Q-54,-76 0,-76Q54,-76 58,-40V-4Z") + form("M-88,-8Q0,14 88,-8Q92,4 80,8Q0,28 -80,8Q-92,4 -88,-8Z") + linie("M-58,-22Q0,-8 58,-22", 3.5), 70],
  [form("M-60,2Q-96,-34 -62,-58Q0,-82 62,-58Q96,-34 60,2Z") + eck(-60, -14, 120, 18, "url(#p55j-r)", 5) + form("M-54,4Q0,30 54,4Q0,14 -54,4Z") + kreis(0, -34, 10, WEISS, 3.5), 58],
  [form("M-54,0V-26Q0,-12 54,-26V0Q0,16 -54,0Z") + form("M0,-66L104,-36L0,-8L-104,-36Z") + linie("M0,-36L74,-28V10", 4) + form("M68,8h12l4,24h-20Z", WEISS, 3.5), 46],
  [form("M-52,0L-46,-92Q0,-104 46,-92L52,0Z") + form("M-84,-6Q0,16 84,-6Q86,8 76,10Q0,28 -76,10Q-86,8 -84,-6Z") + linie("M-50,-24Q0,-10 50,-24", 3.5), 88],
  [form("M-70,0Q-72,-74 0,-76Q72,-74 70,0Z") + form("M-14,-78H14V-2H-14Z") + form("M-88,-2Q0,18 88,-2L84,10Q0,28 -84,10Z"), 66],
];
const kopfgross = {
  n: 320,
  baue(svg) { svg.innerHTML = grund("p55j-r", NATUR.platte(230, 1690, 868, { tiefe: 72 }) + "<g></g><g></g><g></g>"); [this.a, this.k, this.v] = [...svg.children].slice(-3); },
  zeige(f) {
    einstellen(f);
    const X = 960, Y = 862, M = 2.7, AB = [16, 54, 92, 130, 168], HALT = 236;
    // jeder Hut lässt den Kopf in 14 Bildern mit einem kleinen Nachfedern wachsen
    let R = 15.5 * M, zahl = 0; AB.forEach((a, i) => { const n = f - a - 12; if (n >= 0) { zahl = n; R += (17 + 6 * i) * (sanft(n / 9) + 0.22 * Math.sin(n * 0.55) * Math.exp(-n / 7)); } });
    const last = klemme((R - 50) / 130), gehalten = sanft((f - HALT) / 14), schwank = (1 - gehalten) * last * (9 * Math.sin((f - 20) * 0.105) + 3 * Math.sin(f * 0.23));
    // Kopf kippt um den Hals, der Körper gleicht aus
    const hx = X, hy = Y - 74 * M, w = schwank * Math.PI / 180, K = [hx + (R - 8) * Math.sin(w) + schwank * 2, hy - (R - 8) * Math.cos(w)];
    const b = { x: X, y: Y, g: M, wer: "", blick: 0, strich: 5, lehne: -schwank * 0.5, huefte: [-schwank * 0.35, 1.5 + 4 * last], arme: [1, -1].map(s => Arm(mische(mische(6, 62, last) + s * schwank * 2.4, 8, gehalten), 16, "offen")), beine: [{ fuss: [X - (8 + 7 * last) * M, Y] }, { fuss: [X + (8 + 7 * last) * M, Y] }] };
    let koerper = MENSCH.zeichne(b);
    const stoss = AB.reduce((s, a) => { const n = f - a - 12; return n >= 0 && n < 10 ? Math.exp(-n / 3) : s; }, 0), naechst = AB.find(a => f < a + 12), ob = naechst !== undefined && f > naechst - 8;
    const miene_ = { auf: gehalten > 0.8 ? 0.55 : stoss > 0.35 ? 0.15 : MENSCH.lid(f, 2) > 0.5 ? 0.15 : 1, blick: ob ? [0, -1] : gehalten ? [0, 0.4] : [klemme(-schwank / 7, -1, 1), 0], mund: mische(0.8, -0.55, last * (1 - gehalten)) + 0.9 * gehalten, sorge: last * (1 - gehalten) };
    // Hüte: liegen auf dem Scheitel gestapelt, wachsen ein wenig mit und fallen von oben
    const g = mische(0.56, 0.84, last); let huete = "", hoch = 0; AB.forEach((a, i) => { if (f < a) return; const n = klemme((f - a) / 12), fall = (1 - n * n) * 700; huete += an(an(HUETE[i][0], 0, 0, g), 9 * Math.sin(i * 2.1) + 0, -R + 12 - hoch * g - fall, 1, 5 * Math.sin(i * 1.7 + 1) + (1 - n) * 14 + schwank * 0.25 * i); hoch += HUETE[i][1]; });
    this.a.innerHTML = koerper; this.k.innerHTML = an(wasserkopf(R, miene_) + huete, K[0], K[1], 1, schwank);
    // Zwei andere kommen gelaufen und stützen den Kopf von beiden Seiten
    const GM = 4.1, von = 176, XL = X - R - 96; let v = "";
    if (f > von) for (const s of [-1, 1]) {
      const an_ = 228, x = X + s * mische(1180, R + 84, klemme((f - von) / (an_ - von))), weg = 3000 - Math.abs(x - X), bl = s < 0 ? 90 : 270, basis = { x, y: Y - 2, g: GM, wer: s < 0 ? "dutt" : "", strich: 5, lid: MENSCH.lid(f, 5 + s) };
      const lage = n => { if (n < an_) { const t = schreiten(weg / (46 * GM), 46, true), r = e => ({ fuss: [x - s * e.fuss[0] * GM, Y - 2 + e.fuss[1] * GM], winkel: e.winkel }); return { ...basis, blick: bl, mund: "o", brauen: "hoch", lehne: 7, huefte: [0, t.huefte[1]], arme: s < 0 ? t.h : [t.h[1], t.h[0]], beine: s < 0 ? t.fuesse.map(r) : t.fuesse.map(r).reverse() }; }
        const px = K[0] + s * R * 0.84, griff = [{ zu: [px, K[1] + R * 0.66], hand: "offen" }, { zu: [px - s * R * 0.16, K[1] + R * 0.8], hand: "offen" }]; return { ...basis, blick: s < 0 ? 84 : 276, lehne: -2, mund: n > 256 ? "schief" : "gepresst", brauen: "tief", arme: s < 0 ? griff : griff, beine: [{ fuss: [x - 11 * GM, Y - 2] }, { fuss: [x + 11 * GM, Y - 2] }] }; };
      v += MENSCH.zeichne(ueber(f, lage, [an_, 256], 14));
    }
    this.v.innerHTML = v;
  }
};

/* ---- 525 Strohmann ------------------------------------------------------- */
const halme = (x, y, w, n, l, s = 3.5, keim = 0) => Array.from({ length: n }, (_, i) => { const a = (w + (i - (n - 1) / 2) * 13 + 7 * (zufall(i + keim) - 0.5)) * Math.PI / 180, q = l * (0.78 + 0.35 * zufall(i + keim + 9)); return `M${r1(x)},${r1(y)}L${r1(x + q * Math.sin(a))},${r1(y + q * Math.cos(a))}`; }).join("");
/* Kopf aus Sackleinen mit Nähten, Hals bei (0, 0), rund 170 hoch ohne Hut */
const strohkopf = (reden, { matt = 0, zu = 0 } = {}) => {
  const kreuz = (x, y) => linie(`M${x - 11},${y - 11}l22,22M${x + 11},${y - 11}l-22,22`, 5), k = 30 * reden;
  return linie(halme(-36, -16, -20, 4, 44, 3.5, 3) + halme(36, -16, 20, 4, 44, 3.5, 20), 4) + form("M-46,-8C-84,-40 -86,-128 -52,-158C-26,-176 26,-176 52,-158C86,-128 84,-40 46,-8Q0,8 -46,-8Z") + linie("M-60,-26q60,22 120,0", 6) + linie("M-6,-172q-6,20 0,40M8,-172q5,16 1,30", 3)
    + (matt > 0.5 ? linie("M-42,-98h26M16,-98h26", 5) : zu > 0.5 ? linie("M-42,-98h26M16,-98h26", 5) : kreuz(-29, -98) + kreuz(29, -98)) + form("M-9,-82L9,-82L0,-64Z", "url(#p55k-r)", 4)
    + (reden > 0.08 ? form(`M-34,-52Q0,${r1(-58 - k * 0.2)} 34,-52Q22,${r1(-50 + k)} 0,${r1(-48 + k * 1.1)}Q-22,${r1(-50 + k)} -34,-52Z`, INK, 4.5) : linie(`M-34,${r1(-50 + 6 * matt)}Q0,${r1(-38 - 14 * matt)} 34,${r1(-50 + 6 * matt)}`, 5)) + linie("M-24,-58v14M-8,-54v14M8,-54v14M24,-58v14".replace(/v14/g, reden > 0.08 ? "v6" : "v14"), 3.5)
    + form("M-60,-150Q-52,-228 0,-230Q52,-228 60,-150Z") + form("M-124,-146Q0,-176 124,-146Q130,-134 112,-132Q0,-154 -112,-132Q-130,-134 -124,-146Z") + linie("M-58,-168Q0,-186 58,-168", 3.5);
};
const strohmann = {
  n: 320,
  baue(svg) {
    this.X = 960; const X = this.X, h = handZeichnen({ haltung: "griff", ansicht: "flaeche", dreh: 0, g: 0.46, strich: 6, arm: 1200 }); this.hand = [h.ganz, h.vorn];
    const pult = form(`M${X - 150},668H${X + 150}L${X + 128},700H${X - 128}Z`) + eck(X - 96, 700, 192, 146) + eck(X - 122, 846, 244, 18) + eck(X - 60, 730, 120, 82, WEISS, 3.5) + linie(`M${X + 118},668Q${X + 128},610 ${X + 92},582`, 5) + kreis(X + 88, 576, 13, "url(#p55k-r)", 4);
    svg.innerHTML = grund("p55k-r", NATUR.platte(260, 1660, 868, { tiefe: 70 }) + `<g></g><clipPath id="p55k-c"><rect x="0" y="0" width="1920" height="850"/></clipPath><g clip-path="url(#p55k-c)"></g><g></g>${pult}<g></g><g></g>`); const g = [...svg.children].filter(e => e.tagName === "g"); [this.hg, this.stock, this.koerper, this.halm, this.leute] = [g[0], g[g.length - 4], g[g.length - 3], g[g.length - 2], g[g.length - 1]];
    this.F = Array.from({ length: 38 }, (_, i) => ({ ab: 48 + i * 3.4 + 4 * zufall(i), s: i % 2 ? 1 : -1, a: zufall(i + 60), b: zufall(i + 120), c: zufall(i + 180) }));
  },
  zeige(f) {
    einstellen(f);
    const X = this.X, leer = sanft((f - 60) / 150), schlaff = sanft((f - 206) / 22), redet = f < 206, S = 392, spricht = redet ? Math.max(Math.sin(f * 0.62), 0) * (0.6 + 0.4 * Math.sin(f * 0.17)) * (f % 60 < 48 ? 1 : 0) * mische(1, 0.7, leer) : 0;
    const wank = redet ? 2.5 * Math.sin(f * 0.13) * (1 + leer) : 9 * schlaff + 3 * Math.sin((f - 206) * 0.35) * Math.exp(-(f - 206) / 16), hoehe = S + 8 * leer + 10 * schlaff + (redet ? 3 * Math.sin(f * 0.26) : 0);
    // Stange und Hand kommen hinter dem dünner werdenden Rock zum Vorschein
    this.hg.innerHTML = ""; const HY = 582, ruck = redet ? 3 * Math.sin(f * 0.26) : 0;
    this.stock.innerHTML = rohr(`M${X},${r1(hoehe - 10)}V${HY + 60}`, 12, 5) + an(this.hand[0], X - 6, HY + ruck);
    // Rock: voll 250 breit, am Ende nur noch zwei offene Schöße über der Stange
    const B = mische(132, 76, leer), U = mische(140, 108, leer), auf = mische(0, 86, sanft((leer - 0.45) / 0.55)), Y0 = hoehe + 6, wi = [1.6 * Math.sin(f * 0.16), 1.6 * Math.cos(f * 0.13)];
    let s = [-1, 1].map(q => form(`M${X + q * (4 + auf * 0.25)},${Y0}L${X + q * B * 0.72},${r1(Y0 + 6)}Q${X + q * B},${r1(Y0 + 18)} ${X + q * B},${r1(Y0 + 60)}L${X + q * U},700H${r1(X + q * (3 + auf))}Z`, "url(#p55k-r)") + form(`M${X + q * (4 + auf * 0.25)},${Y0}L${X + q * 44},${Y0 + 2}L${r1(X + q * (34 + auf * 0.6))},${r1(Y0 + 74)}L${r1(X + q * (4 + auf * 0.7))},${r1(Y0 + 124)}Z`, WEISS, 4)).join("") + (auf < 6 ? [150, 200, 250].map(d => kreis(X + 18, Y0 + d, 7, WEISS, 3.5)).join("") : [150, 200, 250].map(d => kreis(X + 18 + auf * (0.25 + d / 400), Y0 + d, 7, WEISS, 3.5)).join(""));
    // Ärmel: reden mit, werden dünner und hängen zuletzt
    for (const q of [-1, 1]) {
      const g = redet ? 1 : 1 - schlaff, a = mische(20, 62 + 26 * Math.sin(f * 0.15 + q) , g), c = mische(4, 104 + 22 * Math.sin(f * 0.21 + q * 1.4), g), l = 104, A = [X + q * (B - 16 + 30 * leer), Y0 + 34], E = [A[0] + q * l * Math.sin(a * Math.PI / 180), A[1] + l * Math.cos(a * Math.PI / 180)], w = c * Math.PI / 180, H_ = [E[0] + q * l * Math.sin(w), E[1] + l * Math.cos(w)], d = mische(46, 24, leer);
      s += linie(halme(H_[0], H_[1], q * c, Math.round(mische(9, 2, leer)), 62, 3.5, 40 + q), 4) + rohr(`M${ecken([A])}L${ecken([E])}L${ecken([H_])}`, d, 5) + rohr(`M${ecken([A])}L${ecken([E])}L${ecken([H_])}`, d, 0, "url(#p55k-r)");
    }
    this.koerper.innerHTML = s + an(strohkopf(spricht, { matt: schlaff, zu: f % 70 < 5 ? 1 : 0 }), X, hoehe + 8, 1, wank);
    // Halme rieseln aus Ärmeln und Saum und bleiben am Boden liegen
    let d = ""; for (const p of this.F) { const n = f - p.ab; if (n < 0) continue; const x0 = X + p.s * mische(60, 300, p.a), y0 = 470 + 150 * p.b, bod = 866 + 26 * p.c, t = Math.sqrt((bod - y0) / 1.1), u = Math.min(n / t, 1), x = x0 + p.s * 34 * u + 16 * Math.sin(n * 0.2) * (1 - u), y = y0 + (bod - y0) * u * u, w = mische(p.a * 6, (p.b - 0.5) * 0.7, u), l = 27; d += `M${r1(x - l * Math.cos(w))},${r1(y - l * Math.sin(w))}L${r1(x + l * Math.cos(w))},${r1(y + l * Math.sin(w))}`; }
    this.halm.innerHTML = linie(d, 3.5);
    // Zwei hören zu, sehen Halme, dann die Hand, dann einander
    const M = 4.1, Y = 896; let l = "";
    for (const q of [-1, 1]) {
      const b = { x: X + q * 510, y: Y, g: M, wer: q > 0 ? "dutt" : "", strich: 5, lid: MENSCH.lid(f, 6 + q) }, r = w => q < 0 ? w : 360 - w;
      const lage = n => n < 74 + 12 * q ? { ...b, blick: r(100), mund: "laecheln", brauen: "hoch", arme: [HAENGT, HAENGT], kopf: { neig: 3 * Math.sin(n * 0.2) } } : n < 150 + 10 * q ? { ...b, blick: r(84), mund: "schief", brauen: "tief", arme: [HAENGT, HAENGT], kopf: { neig: 0 } } : n < 250 ? { ...b, blick: r(82), ...STAUNT, arme: q < 0 ? [HAENGT, Arm(92, 10, "offen")] : [HAENGT, HAENGT] } : { ...b, blick: r(74), mund: "schief", brauen: "sorge", arme: [HAENGT, HAENGT] };
      l += MENSCH.zeichne(ueber(f, lage, [74 + 12 * q, 150 + 10 * q, 250], 9));
    }
    this.leute.innerHTML = l;
  }
};
Object.assign(EFFEKTE, { p55reiter: reiter, p55tiger: tiger, p55hirsch: hirsch, p55schnecke: eilschnecke, p55bock: bock, p55kroete: teller, p55eule: archiv, p55haar: haarspalter, p55erbse: erbsen, p55wasserkopf: kopfgross, p55stroh: strohmann });
/* Ruhige Strecken laufen doppelt so schnell; Bildnummern oben im Code gelten vor dem Straffen */
EFFEKTE.p55kroete = gestrafft(EFFEKTE.p55kroete, [[4, 16], [44, 90], [100, 127], [146, 156]]);
EFFEKTE.p55erbse = gestrafft(EFFEKTE.p55erbse, [[4, 72], [79, 91], [298, 312]]);
}
