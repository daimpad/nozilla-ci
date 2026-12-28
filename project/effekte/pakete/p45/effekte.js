/* Spezialeffekte, Paket 45: Messen, Suchen, Sehen (327, 354, 360, 368, 378, 381, 398, 403, 405, 421). Aufbau: EFFEKTE.md, Bauweise */
"use strict";
{
/* Stichworte im Bild, an einer Stelle (G-107) */
const TEXTE = { laterne: "KOSTEN" };
/* ---- Figuren ------------------------------------------------------------
   spiel(f, start, [[ab, dauer, { … }], [ab, "geh", Weg, { … }], …]) → Angaben für MENSCH.stelle(). Jeder Eintrag ändert nur, was er nennt.
   Weg ist ein Ziel x, [x, y] oder eine Liste von Punkten; dauer legt fest, wie viele Bilder der Gang braucht. Kein Fuß rutscht:
   Beim Drehen setzt die Figur die Füße um, beim Gehen auf einer Kurve steht jeder Fuß auf dem Weg, bis er wieder schwingt. */
const fussstand = (x, y, g, blick) => MENSCH.stand(x, y, blick, g);
const richt = (dx, dy) => ganz(Math.atan2(dx, dy * 2.2) * 180 / Math.PI, 360);
function wandert(f, { punkte, ab, dauer, g, fest, lauf = false, schritt = lauf ? 36 : 20 }) {
  const L = [0]; for (let i = 1; i < punkte.length; i++) L.push(L[i - 1] + Math.hypot(punkte[i][0] - punkte[i - 1][0], 2.2 * (punkte[i][1] - punkte[i - 1][1])));
  const lang = L[L.length - 1], ort = s => { let i = 1; while (i < L.length - 1 && s > L[i]) i++; const u = klemm((s - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1); return [0, 1].map(k => mische(punkte[i - 1][k], punkte[i][k], u)); };
  const blick = s => { if (fest !== undefined) return fest; const a = ort(Math.max(0, s - 30)), b = ort(Math.min(lang, s + 30)); return richt(b[0] - a[0], b[1] - a[1]); };
  const n = Math.max(1, Math.round(lang / (schritt * g))) + 1, G = MENSCH.gang(f, { von: [0, 0], bis: [lang, 0], ab, g, lauf, schritt, takt: dauer / n, blick: 90 }), [x, y] = ort(G.x), th = blick(G.x);
  const beine = G.beine.map((b, i) => { const s = i ? 1 : -1, hoch = b.fuss[1] - (i ? -3 * g : 0), a = blick(b.fuss[0]) * Math.PI / 180, q = ort(b.fuss[0]); return { fuss: [q[0] + s * 7.5 * Math.cos(a) * g, q[1] + hoch - (s * Math.sin(a) < 0 ? 0 : 3 * Math.abs(Math.sin(a)) * g)], winkel: b.winkel }; });
  if (punkte.length < 3) return { ...G, x, y, blick: th, beine };
  /* auf einer Kurve dreht sich die Figur: Die Hände schwingen in Laufrichtung, der Ort im Bild folgt aus der Drehung */
  const RAD = Math.PI / 180, c = Math.cos(th * RAD), s_ = Math.sin(th * RAD), arme = G.arme.map((q, i) => { const s = i ? 1 : -1, [a, b] = q.winkel, vor = 15.6 * Math.sin(a * RAD) + 17 * Math.sin((a + b) * RAD) + 30 * Math.sin(G.lehne * RAD), hoch = 56.5 - 15.6 * Math.cos(a * RAD) - 17 * Math.cos((a + b) * RAD), z = vor * c - s * 17 * s_; return { zu: [x + (s * 17 * c + vor * s_) * g, y + (G.huefte[1] - hoch + 0.18 * z) * g], hand: q.hand }; });
  return { ...G, x, y, blick: th, beine, arme };
}
/* Beim Drehen laufen die Hände von Ort zu Ort, sonst springen sie, wenn aus vorn die Seite wird */
const drehArme = (P, Z, M, u) => { const o = q => MENSCH.stelle({ ...q, beine: undefined, ding: "@@" }).haende, a = o(P), b = o(Z); return [0, 1].map(i => { const p = P.arme[i] || {}, z = Z.arme[i] || {}, h = q => q.hand || (q.nach || {}).hand; return { zu: [mische(a[i][0], b[i][0], u), mische(a[i][1], b[i][1], u)], hand: u < 0.5 ? h(p) : h(z), lage: u < 0.5 ? p.lage : z.lage }; }); };
function spiel(f, start, liste) {
  let P = { g: 3, blick: 0, arme: [{}, {}], ...start };
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const z = Array.isArray(q) ? (Array.isArray(q[0]) ? q : [q]) : [[q, P.y]], punkte = [[P.x, P.y], ...z], s = wandert(f, { punkte, ab, g: P.g, ...mehr }), d = f - ab, { beine, ...rest } = P;
      if (d < mehr.dauer) { const an = Math.min(d / 7, (mehr.dauer - d) / 7, 1); return MENSCH.antritt(rest, { ...s, lehne: mische(P.lehne || 0, s.lehne, Math.min(d / 7, 1)), arme: [0, 1].map(i => mehr.arme && mehr.arme[i] ? mehr.arme[i] : { von: d < 8 ? P.arme[i] || {} : {}, nach: s.arme[i], t: MENSCH.weich(an) }), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) }, d); }
      const e = z[z.length - 1]; P = { ...rest, x: e[0], y: e[1], blick: s.blick, lehne: 0, arme: mehr.arme || HAENGT };
    } else {
      const u = MENSCH.weich(anteil(f, ab, n)), Z = { ...P, ...q };
      if (u >= 1) { P = Z; if (!q.beine && q.blick !== undefined) delete P.beine; continue; }
      const M = MENSCH.misch(P, Z, u); if (Math.abs((Z.blick - P.blick + 540) % 360 - 180) > 20) M.arme = drehArme(P, Z, M, u);
      if (Z.blick !== P.blick && !Z.beine) {
        const a = P.beine || fussstand(P.x, P.y, P.g, P.blick), b = fussstand(Z.x, Z.y, Z.g, Z.blick);
        M.beine = a.map((p, i) => { if (!p.fuss) return b[i]; const t = MENSCH.weich(anteil(f, ab + (i ? n * 0.4 : 0), n * 0.6)); return { fuss: [mische(p.fuss[0], b[i].fuss[0], t), mische(p.fuss[1], b[i].fuss[1], t) - 2.4 * P.g * Math.sin(Math.PI * t)] }; });
      } else if (Z.beine && !P.beine) M.beine = MENSCH.misch({ beine: fussstand(P.x, P.y, P.g, P.blick) }, { beine: Z.beine }, u).beine;
      P = M;
    }
  }
  return { ...P, beine: P.beine || fussstand(P.x, P.y, P.g, P.blick), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) };
}
const MIENE = {
  ruhig: { augen: "punkt", brauen: undefined, mund: "ruhig" }, ernst: { augen: "punkt", brauen: "tief", mund: "gerade" }, froh: { augen: "froh", brauen: undefined, mund: "lachen" }, staunt: { augen: "gross", brauen: "hoch", mund: "staunen" },
  sorge: { augen: "gross", brauen: "sorge", mund: "welle" }, muehe: { augen: "punkt", brauen: "tief", mund: "gepresst" }, ratlos: { augen: "punkt", brauen: "hoch", mund: "schief" }, ruft: { augen: "punkt", brauen: "tief", mund: "lachen" }, schwindel: { augen: "kneifen", brauen: undefined, mund: "welle" } };
/* Haltungen der Arme: zuckt, breit, Hände in den Hüften, am Kopf */
const ZUCKT = [{ winkel: [32, 74], hand: "offen" }, { winkel: [32, 74], hand: "offen" }], BREIT = [{ winkel: [74, 8], hand: "offen" }, { winkel: [74, 8], hand: "offen" }], HAENGT = [{}, {}];
const hueften = (x, y, g) => [[-15.5, -1], [15.5, 1]].map(([d, e]) => ({ zu: [x + d * g, y - 36 * g], ellbogen: e, hand: "faust" }));
const anKopf = (x, y, g, blick = 0) => { const s = Math.sin(blick * Math.PI / 180); return (Math.abs(s) > 0.5 ? (s > 0 ? [[-13, 87], [9, 97]] : [[-9, 97], [13, 87]]) : [[-17, 86], [17, 86]]).map(([d, h]) => ({ zu: [x + d * g, y - h * g], hand: "offen" })); };
const punkt = (a, b, t) => [mische(a[0], b[0], t), mische(a[1], b[1], t)];
const stelle = p => MENSCH.stelle({ strich: 5, ...p });

/* Gruppe nur neu füllen, wenn sich etwas ändert */
const setz_ = (g, s) => { if (g.stand !== s) { g.stand = s; g.innerHTML = s; } };

/* ---- Kleine Helfer ------------------------------------------------------ */
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), sanft = t => t * t * (3 - 2 * t);
/* Wert über die Zeit: Stützpunkte [bild, wert], dazwischen weich (oder mit eigener Kurve) */
function spur(f, p, e = sanft) {
  if (f <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (f < p[i][0]) return mische(p[i - 1][1], p[i][1], e((f - p[i - 1][0]) / (p[i][0] - p[i - 1][0])));
  return p[p.length - 1][1];
}
const gerade = t => t, faellt = t => t * t;
/* Fall mit kurzem Aufsetzen: 0 bis 1 in n Bildern, danach zwei kleine Sprünge */
const fall = (f, ab, n, s = 0.12) => { const t = (f - ab) / n; if (t <= 0) return 0; if (t < 1) return t * t; const a = (t - 1) / 0.55, b = (t - 1.55) / 0.35; return a < 1 ? 1 - 4 * s * a * (1 - a) : b < 1 ? 1 - 1.2 * s * b * (1 - b) : 1; };
const klingt = (f, ab, a, t = 7, w = 0.9) => f < ab ? 0 : a * Math.exp(-(f - ab) / t) * Math.sin((f - ab) * w);
const D = p => "M" + p.map(q => r1(q[0]) + "," + r1(q[1])).join("L");
const linie = (d, w = 5, farbe = INK, mehr = "") => `<path d="${typeof d === "string" ? d : D(d)}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${mehr}/>`;
const form = (d, fill = WEISS, w = 5, farbe = INK) => `<path d="${typeof d === "string" ? d : D(d) + "Z"}" fill="${fill}" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round"/>`;
const eck = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(b, 0))}" height="${r1(Math.max(h, 0))}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(r, 0))}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const setz = (x, y, innen, w = 0, sx = 1, sy = sx) => `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}${sx !== 1 || sy !== 1 ? ` scale(${Math.round(sx * 1000) / 1000} ${Math.round(sy * 1000) / 1000})` : ""}">${innen}</g>`;
function kurve(p, zu) {
  const n = p.length, q = i => zu ? p[(i + n) % n] : p[klemme(i, 0, n - 1)]; let d = D([p[0]]);
  for (let i = 0; i < (zu ? n : n - 1); i++) { const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; d += `C${r1(b[0] + (c[0] - a[0]) / 6)},${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (e[0] - b[0]) / 6)},${r1(c[1] - (e[1] - b[1]) / 6)} ${r1(c[0])},${r1(c[1])}`; }
  return d + (zu ? "Z" : "");
}
/* Strahlen, die in 8 Bildern nach außen laufen (Einschlag, Klick) */
const schlag = (n, x, y, r = 50, m = 8, von = 0, bis = PI2, lang = 34) => { if (n < 0 || n >= 9) return ""; let d = ""; for (let i = 0; i < m; i++) { const a = von + (bis - von) * i / (bis - von >= PI2 ? m : m - 1), q = r + n * 7, l = lang * (1 - n / 11); d += D([[x + q * Math.cos(a), y + q * Math.sin(a)], [x + (q + l) * Math.cos(a), y + (q + l) * Math.sin(a)]]); } return linie(d, 6); };
/* Bühne: Papier, Raster, ein ruhender Teil und eine Gruppe, die je Bild neu gezeichnet wird */
function buehne(svg, id, fest = "") {
  svg.innerHTML = `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g>${fest}</g><g></g>`;
  return svg.lastElementChild;
}
const klemm = (x, a, b) => Math.min(Math.max(x, a), b), ganz = (x, n) => ((x % n) + n) % n;
/* Platte statt Horizontlinie: hinten y0, vorn y1, darunter die Kante */
const steg = (x0, x1, y0, y1, rand = 60, d = 22) => form([[x0 - rand, y1], [x1 + rand, y1], [x1 + rand, y1 + d], [x0 - rand, y1 + d]]) + form([[x0, y0], [x1, y0], [x1 + rand, y1], [x0 - rand, y1]]);
/* Figur mit einem Ding, dessen Ort aus den Händen folgt: ding(haende, stand) */
const mit = (p, ding, wo = "ding") => stelle({ ...p, [wo]: ding(stelle({ ...p, ding: "@@" }).haende) });
/* ---- 327 Zielscheibe nachträglich ---------------------------------------- */
const p45zielscheibe = {
  n: 300,
  baue(svg) {
    const M = [0.84, 0.26, 990, 150], P = this.P = (u, v) => [M[2] + u * M[0], M[3] + u * M[1] + v];
    // Bretterwand, schräg ins Bild gestellt, auf einem Stück Wiese
    let w = form([P(-16, 10), P(0, 0), P(0, 640), P(-16, 646)], "url(#p45z-r)") + form([P(0, 0), P(780, 0), P(780, 640), P(0, 640)]);
    for (let i = 1; i < 8; i++) w += linie([P(i * 100, 0), P(i * 100, 640)], 3.5);
    for (const v of [70, 575]) for (let i = 0; i < 8; i++) w += linie([P(i * 100 + 40, v), P(i * 100 + 40.5, v)], 9);
    for (const [u, v, l] of [[40, 200, 90], [150, 480, 70], [262, 110, 60], [735, 160, 110], [660, 540, 60]]) w += linie(`M${ecken([P(u, v)])}q14,${l / 2} 0,${l}`, 3);
    const gras = [[190, .8, 0], [560, .9, 90], [700, .8, 0], [1130, .9, 60], [420, 1, 80]].map(([x, g, y]) => linie(`M${x},${850 + 40 * g + y}l-12,-34m12,34l2,-44m-2,44l16,-30`, 4)).join("");
    this.g = buehne(svg, "p45z-r", steg(110, 1670, 760, 1010, 60) + gras + w);
  },
  zeige(f) {
    const g = 4.8, Y = 868, { P } = this, [zu, zv] = [430, 262], [ax, ay] = P(zu, zv), X0 = 330, X1 = 830, X2 = 1040, L = 180;
    // Farbe an der Wand: erst innen, dann außen, zuletzt der Punkt in der Mitte
    const RINGE = [[62, 150, 168], [118, 172, 192], [176, 196, 218]], ring = (r, a) => { const p = [], n = Math.max(2, Math.ceil(44 * a)); for (let i = 0; i <= n; i++) { const t = -2.2 + PI2 * a * i / n; p.push(P(zu + r * Math.cos(t), zv + r * Math.sin(t))); } return p; };
    let o = "", vorn = "";
    for (const [r, a, b] of [...RINGE].reverse()) { const u = klemme((f - a) / (b - a)); if (u > 0) o += linie(ring(r, sanft(u)), 25); }
    const tupf = klemme((f - 226) / 5); if (tupf > 0) o += `<path d="${D(ring(36 * tupf, 1))}Z" fill="${GRUEN}" stroke="${INK}" stroke-width="6"/>`;
    const pfeil = (x, y, w = 0, steckt = 0) => setz(x, y, linie(`M${steckt ? -4 : 0},0H${-L}`, 9) + (steckt ? "" : form("M22,0L-16,-13V13Z", INK, 3)) + setz(188 - L, 0, form("M-188,0L-206,-17H-240L-226,0L-240,17H-206Z", WEISS, 4.5) + linie("M-188,0H-226", 4)), w);
    const eimer = setz(900, 886, form("M-34,-62L-26,0H26L34,-62Z", INK) + linie("M-29,-44H29", 3.5, WEISS) + linie("M-34,-62Q0,-128 34,-62", 4));
    /* Pinsel an der Hand h, Spitze weit vor der Hand, w: Richtung zur Spitze */
    const pinsel = (h, w, weit) => setz(h[0], h[1], setz(weit - 186, 0, linie("M-120,0H118", 15) + linie("M-116,0H114", 6, WEISS) + form("M116,-13H140V13H116Z", "url(#p45z-r)", 4) + form("M140,-13Q170,-12 186,0Q170,12 140,13Z", INK, 4)), w), STEHT = [912, 706], imEimer = [STEHT, 94, 172];
    // Bogen: Die ferne Hand hält ihn, die nahe zieht die Sehne bis an die Wange
    const HB = [X0 + 31 * g, Y - 66 * g], HS = [X0 + 8 * g, Y - 66 * g], beben = f < 26 ? 1.2 * Math.sin(f * 1.9) * (f / 26) : 0, LIEGT = [X0 + 30 * g, Y - 7 * g];
    // Malen: Hand auf der Linie von der Schulter zur Pinselspitze, der Körper geht mit
    let malt = null; if (f >= 142 && f < 232) {
      const RI = [...RINGE, [0, 226, 232]], alt = RI.filter(q => f >= q[1]).pop() || RI[0], nk = RI.find(q => f < q[1]), pu = q => { const t = -2.2 + PI2 * sanft(klemme((f - q[1]) / (q[2] - q[1]))); return [zu + q[0] * Math.cos(t), zv + q[0] * Math.sin(t)]; };
      let q = pu(alt); if (f > alt[2] && nk) { const e = pu(nk), u = sanft((f - alt[2]) / (nk[1] - alt[2])); q = [mische(q[0], e[0], u), mische(q[1], e[1], u)]; }
      const s = P(...q), lehnt = mische(1, 13, klemme((s[0] - 1200) / 300)), S = [X2 + 30 * g * Math.sin(lehnt * Math.PI / 180), Y - 56 * g], d = Math.hypot(s[0] - S[0], s[1] - S[1]), n = Math.min(147, d * .5), h = [S[0] + (s[0] - S[0]) / d * n, S[1] + (s[1] - S[1]) / d * n + 14];
      malt = { h, w: Math.atan2(s[1] - h[1], s[0] - h[0]) * 180 / Math.PI, weit: Math.hypot(s[0] - h[0], s[1] - h[1]), lehnt, seh: [.5, klemme((s[1] - 520) / 200, -1, 1)] };
    }
    const TRAG = { winkel: [36, 86], hand: "faust" }, p = spiel(f, { wer: "schnauzer", x: X0, y: Y, g, blick: 90, lehne: -4, ...MIENE.ernst, arme: [{ zu: HS, hand: "faust", ellbogen: -1 }, { zu: HB, hand: "faust", haelt: true }] }, [
      [26, 5, { arme: [{ zu: [X0 - 3 * g, Y - 68 * g], hand: "offen", ellbogen: -1 }, { zu: HB, hand: "faust", haelt: true }], augen: "gross" }], [37, 9, { lehne: 0, arme: [{}, { winkel: [24, 22], hand: "faust", haelt: true }], ...MIENE.ruhig }],
      [47, 10, { ...MENSCH.beuge(1, 1), arme: [{ winkel: [20, 10] }, { zu: LIEGT, hand: "faust", haelt: true }] }], [59, 9, { ...MENSCH.beuge(0), arme: HAENGT }], [68, "geh", X1, { dauer: 42 }],
      [110, 8, { lehne: 6, arme: [{ zu: STEHT, hand: "faust" }, {}], seh: [0, .8] }], [119, 8, { lehne: 0, arme: [TRAG, {}], seh: [0, 0] }], [122, "geh", X2, { dauer: 22, arme: [TRAG, undefined] }],
      ...(malt ? [[144, 6, { lehne: malt.lehnt, arme: [{ zu: malt.h, hand: "faust" }, {}], seh: malt.seh, mund: "gepresst" }]] : f >= 232 ? [[232, 1, { arme: [TRAG, {}], mund: "laecheln", seh: [0, 0] }]] : []),
      [232, 9, { blick: 270, lehne: 9, arme: [{ zu: STEHT, hand: "faust" }, {}], seh: [0, .7] }], [243, 8, { lehne: 0, arme: HAENGT, seh: [0, 0] }], [250, "geh", 720, { dauer: 26 }], [276, 8, { blick: 0, ...MIENE.froh, ...MENSCH.freude(f) }]]);
    p.mund = "keiner"; const imBild = f < 116 || f >= 240;
    if (f < 53) {
      const auf = sanft(klemme((f - 37) / 16)), dreh = 90 * auf, s = mit(p, h => {
        const [bx, by] = h[1], R = [Math.cos(dreh * Math.PI / 180), Math.sin(dreh * Math.PI / 180)], B = (u, v) => [bx + u * R[0] - v * R[1], by + u * R[1] + v * R[0] + beben], q = f < 26 ? 0 : 1, enden = [-1, 1].map(k => B(-52 - 10 * (1 - q), k * (186 - 12 * (1 - q)))), holz = kurve([enden[0], B(-6, -120), B(6, -40), B(6, 40), B(-6, 120), enden[1]]);
        const mitte = q ? B(-46 + klingt(f, 26, 26, 5, 1.7), 0) : [h[0][0] + 6, h[0][1]];
        return linie(holz, 15) + linie(holz, 5, WEISS) + linie([enden[0], mitte, enden[1]], 3.5) + (q ? "" : pfeil(h[0][0] + 10 + L, h[0][1] + beben));
      }); o += s.svg;
    } else {
      const bo = [[-186, -58], [-120, -12], [-40, 0], [40, 0], [120, -12], [186, -58]]; o += setz(LIEGT[0], LIEGT[1] + 26, linie(kurve(bo), 15) + linie(kurve(bo), 5, WEISS) + linie([bo[0], bo[5]], 3.5));
      if (imBild) o += pinsel(...imEimer) + stelle(p).svg;
      else o += mit(p, h => malt && f >= 150 ? pinsel(h[0], malt.w, malt.weit) : (() => { const u = f < 150 ? sanft(klemme((f - 117) / 10)) : 1 - sanft(klemme((f - 231) / 9)), v = malt ? sanft(klemme((f - 143) / 7)) : 0; return pinsel(h[0], mische(mische(94, -52, u), malt ? malt.w : 0, v), mische(178, malt ? malt.weit : 0, v)); })()).svg;
    }
    o += eimer;
    // Pfeil: im Flug, dann in der Wand (zittert aus)
    if (f >= 26 && f < 33) { const u = (f - 25) / 8, px = mische(HS[0] + L, ax, u), py = mische(HS[1], ay, u) - 34 * u * (1 - u); vorn += pfeil(px, py, -4 + 4 * u) + (f < 28 ? "" : linie(`M${r1(px - 240)},${r1(py - 16)}h-110M${r1(px - 270)},${r1(py + 16)}h-80`, 4)); }
    if (f >= 33) vorn = pfeil(ax, ay, klingt(f, 33, 9, 8, 1.5), 1) + schlag(f - 33, ax, ay, 40, 7, 1.9, 4.4) + vorn;
    this.g.innerHTML = f >= 142 && f < 240 ? vorn + o : o + vorn;
  }
};

/* ---- 881 Erst die Scheibe, dann der Pfeil ---------------------------------
   Gegenstück zu 327: Der Pfeil steckt schon, die Ringe entstehen darum. Dann kommt alles weg, und die Scheibe hängt zuerst. */
const p45scheibe = {
  n: 328,
  baue(svg) { p45zielscheibe.baue.call(this, svg); },
  zeige(f) {
    const g = 4.8, Y = 868, { P } = this, [zu, zv] = [430, 262], M = P(zu, zv), X2 = 1040, L = 180, WEG = 104, WISCH = 140, FERTIG = 186, NIMMT = 230, HAENGT_ = 282;
    const RINGE = [[62, 6, 20], [118, 24, 40], [176, 44, 62]], BRETT = 205;
    const um = (r, a, m = null) => { const n = Math.max(2, Math.ceil(56 * a)); return [...Array(n + 1)].map((_, i) => { const t = -2.2 + PI2 * a * i / n; return m ? [m[0] + r * Math.cos(t) * .84, m[1] + r * Math.cos(t) * .26 + r * Math.sin(t)] : P(zu + r * Math.cos(t), zv + r * Math.sin(t)); }); };
    // Wischen: Bahnen im Zickzack; was unter dem Schwamm lag, ist weg
    const bahn = k => { const u = klemme(k) * 5, i = Math.min(Math.floor(u), 4), t = sanft(u - i), q = i % 2 ? 1 - t : t; return [zu - 205 + 410 * q, zv - 178 + 89 * (i + (i < 4 ? Math.max(t - .7, 0) / .3 : 0))]; };
    const wu = (f - WISCH) / (FERTIG - WISCH), nass = wu <= 0 ? [] : [...Array(Math.ceil(klemme(wu) * 70) + 1)].map((_, i) => bahn(Math.min(i / 70, wu))), weg_ = (u, v) => nass.some(q => Math.abs(q[0] - u) < 60 && Math.abs(q[1] - v) < 54);
    let wand = "";
    if (f < FERTIG) for (const [r, a, b] of [[24, 64, 70], ...RINGE]) { const u = sanft(klemme((f - a) / (b - a))); if (!u) continue; if (r === 24) { if (!weg_(zu, zv)) wand += `<path d="${D(um(36 * u, 1))}Z" fill="${INK}"/>`; continue; }
      if (!nass.length) { wand += linie(um(r, u), 25); continue; } let st = []; const los = () => { if (st.length > 1) wand += linie(st, 25); st = []; }; for (let i = 0; i <= 90; i++) { const t = -2.2 + PI2 * i / 90, q = [zu + r * Math.cos(t), zv + r * Math.sin(t)]; if (weg_(...q)) los(); else st.push(P(...q)); } los(); }
    const pfeil = (x, y, w = 0, steckt = 0) => setz(x, y, linie(`M${steckt ? -4 : 0},0H${-L}`, 9) + (steckt ? "" : form("M22,0L-16,-13V13Z", INK, 3)) + setz(188 - L, 0, form("M-188,0L-206,-17H-240L-226,0L-240,17H-206Z", WEISS, 4.5) + linie("M-188,0H-226", 4)), w);
    const eimer = setz(900, 886, form("M-34,-62L-26,0H26L34,-62Z", INK) + linie("M-29,-44H29", 3.5, WEISS) + linie("M-34,-62Q0,-128 34,-62", 4)), STEHT = [912, 706];
    const stiel = (h, w, weit, kopf) => setz(h[0], h[1], setz(weit - 186, 0, linie("M-120,0H118", 15) + linie("M-116,0H114", 6, WEISS) + kopf), w), borste = form("M116,-13H140V13H116Z", "url(#p45z-r)", 4) + form("M140,-13Q170,-12 186,0Q170,12 140,13Z", INK, 4), schwamm = eck(126, -44, 44, 88, WEISS, 5) + linie("M140,-26v6M154,-6v6M140,12v6M156,26v4", 4);
    // Brett mit Scheibe: Rückseite aus zwei Latten, nach dem Umdrehen die Ringe; schräg wie die Wand
    const brett = (m, u) => { const vorn = u > .5, k = Math.max(Math.abs(Math.cos(Math.PI * u)), .05), q = (a, b) => [m[0] + a * .84 * k, m[1] + a * .26 * k + b], R = BRETT, rr = (r, fill) => `<path d="${D([...Array(41)].map((_, i) => q(r * Math.cos(i * PI2 / 40), r * Math.sin(i * PI2 / 40))))}Z" fill="${fill}" stroke="${INK}" stroke-width="5"/>`;
      return form([q(-R, -R), q(R, -R), q(R, R), q(-R, R)], WEISS, 5.5) + (vorn ? rr(172, INK) + rr(132, WEISS) + rr(92, INK) + rr(54, WEISS) + rr(30, GRUEN) : [-110, 110].map(b => form([q(-R + 26, b - 20), q(R - 26, b - 20), q(R - 26, b + 20), q(-R + 26, b + 20)], WEISS, 4)).join("") + linie([q(-60, -R), q(0, -R - 34), q(60, -R)], 4)); };
    const STAND = [585, 800 - BRETT + 10];
    // Spitze von Pinsel oder Schwamm an der Wand, Hand auf der Linie von der Schulter dorthin
    const zeigt = s => { const lehnt = mische(1, 13, klemme((s[0] - 1200) / 300)), S = [X2 + 30 * g * Math.sin(lehnt * Math.PI / 180), Y - 56 * g], d = Math.hypot(s[0] - S[0], s[1] - S[1]), n = Math.min(147, d * .5), h = [S[0] + (s[0] - S[0]) / d * n, S[1] + (s[1] - S[1]) / d * n + 14]; return { h, w: Math.atan2(s[1] - h[1], s[0] - h[0]) * 180 / Math.PI, weit: Math.hypot(s[0] - h[0], s[1] - h[1]), lehnt, seh: [.5, klemme((s[1] - 520) / 200, -1, 1)] }; };
    let m = null; if (f < 78) { const alt = [...RINGE, [0, 64, 78]].filter(q => f >= q[1]).pop() || RINGE[0], nk = RINGE.find(q => f < q[1]) || [0, 64, 78], pu = q => { const t = -2.2 + PI2 * sanft(klemme((f - q[1]) / (q[2] - q[1]))); return [zu + q[0] * Math.cos(t), zv + q[0] * Math.sin(t)]; }; let q = pu(alt); if (f > alt[2]) { const e = pu(nk), u = sanft(klemme((f - alt[2]) / Math.max(nk[1] - alt[2], 1))); q = q.map((v, i) => mische(v, e[i], u)); } m = zeigt(P(...q)); }
    else if (f >= WISCH - 8 && f < FERTIG + 1) m = zeigt(P(...bahn(wu)));
    const TRAG = { winkel: [36, 86], hand: "faust" }, malt = q => ({ lehne: q.lehnt, arme: [{ zu: q.h, hand: "faust" }, {}], seh: q.seh, mund: "gepresst" }), GRIFF = [M[0] - L - 34, M[1]], HOCH = [{ zu: [1232, 530], hand: "faust" }, { zu: [1236, 640], hand: "faust", lage: "zwischen" }], VORN = [{ winkel: [52, 44], hand: "faust" }, { winkel: [30, 58], hand: "faust", lage: "zwischen" }];
    const m0 = zeigt(P(zu + RINGE[0][0] * Math.cos(-2.2), zv + RINGE[0][0] * Math.sin(-2.2)));
    const p = spiel(f, { wer: "schnauzer", x: X2, y: Y, g, blick: 90, ...MIENE.ernst, ...malt(m0) }, [
      ...(m && f < 78 ? [[0, .5, malt(m)]] : [[0, .5, malt(zeigt(P(zu, zv)))]]), [78, 9, { blick: 45, lehne: 0, arme: [TRAG, {}], ...MIENE.ratlos, seh: [0, 0] }], [94, 8, { blick: 90, seh: [.6, 0], brauen: "tief", arme: [TRAG, { zu: GRIFF, hand: "faust" }], lehne: 6 }],
      [WEG, 9, { lehne: -6, arme: [TRAG, { zu: [GRIFF[0] - 70, GRIFF[1] + 20], hand: "faust" }] }], [WEG + 9, 9, { blick: 270, lehne: 9, seh: [0, .7], arme: [{ zu: STEHT, hand: "faust" }, { zu: [STEHT[0] + 24, STEHT[1] + 20], hand: "faust" }] }], [WEG + 21, 9, { blick: 90, lehne: 0, seh: [0, 0], arme: [TRAG, {}] }],
      ...(m && f >= WISCH - 8 ? [[WISCH - 8, 8, malt(m)]] : f > FERTIG ? [[FERTIG, .5, malt(zeigt(P(...bahn(1))))]] : []), [FERTIG + 1, 9, { blick: 270, lehne: 9, seh: [0, .7], mund: "ruhig", brauen: undefined, arme: [{ zu: STEHT, hand: "faust" }, {}] }], [FERTIG + 11, 6, { lehne: 0, seh: [0, 0], arme: HAENGT }], [FERTIG + 17, "geh", 748, { dauer: 25 }],
      [NIMMT - 1, 8, { lehne: 10, arme: [{ zu: [672, 690], hand: "faust", lage: "zwischen" }, { zu: [660, 730], hand: "faust", lage: "zwischen" }] }], [NIMMT + 8, 9, { blick: 90, lehne: -4, arme: VORN, mund: "gepresst" }], [NIMMT + 17, "geh", 1120, { dauer: 30, arme: VORN }], [NIMMT + 47, 8, { arme: HOCH, lehne: 7, seh: [.5, -.4] }], [HAENGT_ + 5, 8, { blick: 270, lehne: 0, arme: HAENGT, seh: [0, 0] }], [HAENGT_ + 12, "geh", 800, { dauer: 22 }], [HAENGT_ + 34, 8, { blick: 45, ...MIENE.froh, mund: "laecheln", arme: hueften(800, Y, g) }]]);
    if (p.mund === "gepresst" || p.mund === "gerade" || p.mund === "laecheln" || p.mund === "ruhig" || p.mund === "schief") p.mund = "keiner";
    const h = stelle(p).haende, imEimer = f >= WEG + 18 && f < WEG + 21, hat = f < WEG + 19 ? "pinsel" : f < FERTIG + 10 ? "schwamm" : "";
    // In der Hand: Pinsel, dann Schwamm; außerhalb der Arbeit steht der Stiel schräg nach oben
    const griff = (q, kopf) => { const zur = q === "pinsel" ? sanft(klemme((f - 78) / 8)) : f < WISCH ? 1 - sanft(klemme((f - WISCH + 8) / 8)) : sanft(klemme((f - FERTIG) / 8)), ein = q === "pinsel" ? sanft(klemme((f - WEG - 8) / 9)) : f < WISCH ? 1 - sanft(klemme((f - WEG - 21) / 8)) : sanft(klemme((f - FERTIG - 1) / 9)), z = m || zeigt(P(...(q === "pinsel" ? [zu, zv] : f < WISCH ? bahn(0) : bahn(1)))); return stiel(h[0], mische(mische(z.w, -52, zur), 94, ein), mische(mische(z.weit, 178, zur), 172, ein), kopf); };
    let o = "", ding = hat === "pinsel" ? griff(hat, borste) : hat ? griff(hat, schwamm) : "", inEimer = (hat !== "pinsel" ? stiel(STEHT, 94, 172, borste) : "") + (hat !== "schwamm" ? stiel([STEHT[0] - 20, STEHT[1] + 6], 82, 172, schwamm) : "") + (f >= WEG + 18 ? pfeil(STEHT[0] + 22, 862, 97) : "");
    if (f >= WEG && f < WEG + 18) { const u = sanft(klemme((f - WEG - 8) / 9)); ding += pfeil(h[1][0] + 214 * Math.cos(97 * u * Math.PI / 180), h[1][1] + 214 * Math.sin(97 * u * Math.PI / 180) * (1 - .25 * u), 97 * u); }
    // Das Brett: steht, wird getragen und dreht sich dabei um, hängt
    const T = [h[0][0] + 158, h[0][1] + 34], dreht = sanft(klemme((f - NIMMT - 8) / 12)), hebt = sanft(klemme((f - NIMMT - 6) / 10)), haengt = sanft(klemme((f - NIMMT - 47) / 8)), Bm = f < NIMMT + 6 ? STAND : haengt >= 1 ? [M[0], M[1] + klingt(f, HAENGT_ + 2, 5, 5, 1.2)] : [mische(mische(STAND[0], T[0], hebt), M[0], haengt), mische(mische(STAND[1], T[1], hebt), M[1], haengt)], br = brett(Bm, dreht);
    if (f < WEG) wand += pfeil(...M, 0, 1);
    const traegt = f >= NIMMT + 4 && haengt < 1, fig = traegt ? stelle({ ...p, ding: br }).svg : stelle({ ...p, ding: ding || undefined }).svg;
    o = wand + (f < NIMMT + 4 || haengt >= 1 ? br : "") + (f > FERTIG + 17 ? eimer.replace(/^/, inEimer) + fig : (f >= WEG + 8 && f < WEG + 30 || f >= FERTIG ? inEimer + fig + eimer : inEimer + eimer + fig));
    this.g.innerHTML = o + schlag(f - HAENGT_ + 1, M[0], M[1] - BRETT - 20, 26, 5, -2.8, -.3);
  }
};

/* ---- 354 Fernglas verkehrt herum ----------------------------------------- */
const p45fernglas = {
  n: 245,
  baue(svg) {
    // Balkon eines Amtes links, sonst freier Platz
    let h = eck(-20, -20, 250, 868, WEISS); for (const y of [90, 400]) h += eck(50, y, 110, 180, PAPIER) + linie(`M105,${y}v180M50,${y + 80}h110`, 4) + eck(38, y + 180, 134, 18, WEISS);
    h += eck(-20, -20, 270, 60, "url(#p45f-r)");
    this.g = buehne(svg, "p45f-r", steg(90, 1770, 790, 1000) + h + linie("M330,960h150M720,975h200M1240,950h180M1560,972h130", 4));
  },
  zeige(f) {
    const g = 4.8, Y = 900, X = 440, G = 4.2, YL = 880, fx = 1030, mx = 1216;
    // Das Glas: am Auge oder tief vor der Brust; dort dreht es sich in den Händen um
    const tief = f < 158 ? spur(f, [[66, 0], [80, 1], [102, 1], [115, 0]]) : spur(f, [[160, 0], [174, 1]]), m = [mische(X + 30 * g, X + 27 * g, tief), mische(Y - 82 * g, Y - 47 * g, tief)], halt = [{ zu: [m[0] - 40, m[1] + 30], hand: "offen" }, { zu: [m[0] - 8, m[1] + 34], hand: "offen" }];
    const amt = spiel(f, { wer: "zylinder", x: X, y: Y, g, blick: 90, ...MIENE.ruhig, arme: halt }, [[66, 10, { augen: "punkt", brauen: "skeptisch", mund: "schief", kopf: { neig: 10 }, arme: halt }], [102, 10, { ...MIENE.ruhig, kopf: { neig: 0 }, arme: halt }], [158, 10, { ...MIENE.staunt, arme: halt }], [170, 10, { lehne: -7, arme: halt }]]);
    amt.arme = halt;
    const w = 180 * (1 - sanft(klemme((f - 82) / 20))), glas = setz(m[0], m[1], form("M-78,-22H-26L10,-44H84V44H10L-26,22H-78Z", WEISS, 6) + form("M-92,-28H-74V28H-92Z", INK, 4) + form("M80,-50H98V50H80Z", INK, 4) + eck(-18, -31, 20, 62, "url(#p45f-r)", 4), w);
    const vornX = m[0] + 92, zu = sanft(klemme((f - 160) / 16)), R = 405 * (1 - zu), cx = mische(1128, vornX, zu), cy = mische(506, m[1], zu);
    // die beiden stehen die ganze Zeit dort, der Blick durchs Glas verdeckt sie
    const winkt = i => ({ arme: [0, 1].map(k => k === i ? { winkel: [128, 34 + 20 * Math.sin(f * .42)], hand: "offen" } : { winkel: [12, -4] }) });
    const frau = q => spiel(f, { wer: "dutt", y: YL, g: G, ...MIENE.froh, mund: "froh", augen: "punkt", ...winkt(1), ...q }, [[186, 10, { blick: 315, arme: [{ winkel: [40, 40] }, {}] }], [198, 9, { blick: 270, lehne: 5, arme: [{ zu: [fx - 29 * G, YL - 50 * G], hand: "faust" }, {}] }]]), mann = q => ({ wer: "eckige-brille", y: YL - 6, g: G, blick: 0, ...MIENE.ruhig, mund: "laecheln", lid: MENSCH.lid(f, 4), ...(f < 192 ? {} : { arme: [{}, { von: {}, nach: { winkel: [128, 34 + 20 * Math.sin((f - 192) * .42)], hand: "offen" }, t: weg(f, 192, 14) }] }), ...q });
    const zettel = (h, s) => setz(h[0] - 30 * s, h[1] + mische(34, -30, weg(f, 186, 20)), form("M-52,-66H34L52,-48V66H-52Z", GRUEN) + linie("M-32,-34H18M-32,-8H32M-32,18H32M-32,44H8", 5), -6);
    const leute = f < 158 ? "" : stelle(mann({ x: mx })).svg + mit(frau({ x: fx }), h => zettel(h[0], 1), "hinten").svg;
    // Bild im Glas: erst winzig am Ende eines Rohrs, dann ganz nah
    let bild = "";
    if (R > 6) {
      const runter = spur(f, [[70, 0], [84, 1]], faellt), rein = spur(f, [[106, 1], [120, 0]], t => 1 - (1 - t) * (1 - t));
      const klein = f < 86 ? `<g transform="translate(0 ${r1(30 - 900 * runter)})">` + kreis(1128, 476, 372, "url(#p45f-r)", 5) + kreis(1128, 476, 300, WEISS, 5) + kreis(1128, 476, 236, "url(#p45f-r)", 5) + kreis(1128, 476, 176, PAPIER, 6) +
        linie("M1108,516L1040,628M1150,516L1218,628", 3) + eck(1196, 478, 40, 34, WEISS, 3) + form("M1190,480L1216,460L1242,480Z", WEISS, 3) + stelle(frau({ x: 1108, y: 526, g: .62, strich: 2.4 })).svg + stelle(mann({ x: 1148, y: 526, g: .62, strich: 2.4 })).svg + "</g>" : "";
      const nah = f >= 104 ? `<g transform="translate(0 ${r1(30 + 950 * rein)})">` + stelle(mann({ x: 1345, y: 1560, g: 12.2, strich: 7 })).svg + stelle(frau({ x: 990, y: 1600, g: 12.8, strich: 7, arme: HAENGT, kopf: { neig: 5 * Math.sin(f * .16) } })).svg + "</g>" : "";
      bild = `<defs><clipPath id="p45f-c"><circle cx="1128" cy="506" r="405"/></clipPath></defs>` +
        `<g transform="translate(${r1(cx)} ${r1(cy)}) scale(${Math.round(R / 405 * 1000) / 1000}) translate(-1128 -506)"><circle cx="1128" cy="506" r="405" fill="${PAPIER}"/><g clip-path="url(#p45f-c)">${klein}${nah}</g><circle cx="1128" cy="506" r="405" fill="none" stroke="${INK}" stroke-width="22"/><circle cx="1128" cy="506" r="405" fill="none" stroke="${WEISS}" stroke-width="8"/></g>`;
    }
    // Sehstrahlen vom Glas zum Rand des Bildes
    const st = f < 68 || f >= 116 && f < 160 ? linie(`M${r1(vornX + 8)},${r1(m[1] - 26)}L${1128 - 250},${506 - 319}M${r1(vornX + 8)},${r1(m[1] + 26)}L${1128 - 250},${506 + 319}`, 4, INK, 'stroke-dasharray="4 16"') : "";
    const rueck = 200 * sanft(klemme((f - 166) / 22));
    this.g.innerHTML = `<g transform="translate(${r1(rueck)} 0)">` + leute + st + bild + stelle({ ...amt, ding: glas }).svg + "</g>";
  }
};

/* ---- 360 Sehtest --------------------------------------------------------- */
const p45sehtest = {
  varianten: { frage: "aus dem Fleck wird ein Fragezeichen", "zahl-und-frage": "oben eine Zahl, darunter das Fragezeichen", "zahl-und-warum": "oben eine Zahl, darunter das Wort WARUM" }, n: 240,
  baue(svg, variante) {
    this.zahl = variante?.startsWith("zahl"); this.warum = variante === "zahl-und-warum";
    this.g = buehne(svg, "p45s-r", "");
    svg.querySelector("defs").innerHTML += `<pattern id="p45s-d" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="3.1"/></pattern><pattern id="p45s-h" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.4"/></pattern>`;
    svg.children[2].innerHTML = linie("M1460,870V1090", 16) + eck(1110, 96, 700, 790, WEISS, 7) + eck(1110, 96, 700, 40, "url(#p45s-r)", 5) + linie("M1140,858H1170M1750,858H1780M1140,166H1170M1750,166H1780", 6);
  },
  zeige(f) {
    // Unschärfe b je Glas; jedes Glas macht das Zeichen auf der Tafel ein Stück schärfer
    const T = [34, 68, 102, 136], B = [116, 86, 56, 25, 0]; let b = B[0]; T.forEach((t, i) => { b = mische(b, B[i + 1], sanft(klemme((f - t - 2) / 7))); });
    const F = "M-132,-128C-132,-300 132,-300 132,-132C132,-18 0,-26 0,82", pu = "M0,212h.1", s = (w, farbe, ende = "round") => `<path d="${F + pu}" fill="none" stroke="${farbe}" stroke-width="${r1(w)}" stroke-linecap="${ende}" stroke-linejoin="round"/>`;
    const scharf = b < 1, kern = 84 - b * 0.9; let z = "";
    if (scharf) { const fest = klemme((f - 145) / 5); z = `<path d="${F}" fill="none" stroke="${INK}" stroke-width="84"/>` + setz(0, 212, eck(-48, -48, 96, 96, GRUEN, 9), 0, 1 + 0.18 * Math.sin(Math.PI * fest)); }
    else z = s(84 + b * 1.9, "url(#p45s-h)") + s(84 + b * 0.95, "url(#p45s-d)") + (kern > 4 ? s(kern, INK) : "");
    // Mit Zahl: Sie steht oben und wird eher scharf als das, was darunter steht
    const wort = (t, gr, y, w) => { const e = (breit, farbe) => `<text x="1460" y="${y}" text-anchor="middle" font-family="'Space Mono',monospace" font-weight="700" font-size="${gr}" fill="${farbe}" stroke="${farbe}" stroke-width="${r1(breit)}" stroke-linejoin="round">${t}</text>`; return w < 1 ? e(0, INK) : e(w * 1.5, "url(#p45s-h)") + e(w * 0.75, "url(#p45s-d)") + (w < 34 ? e(0, INK) : ""); };
    const fest = sanft(klemme((f - 145) / 7));
    let o = !this.zahl ? setz(1460, 512, z) : wort("412", 270, 420, Math.max(b * 0.62 - 15, 0)) + (this.warum ? wort("WARUM", 158, 690, b * 0.5) + (fest > 0 ? eck(1460 - 238 * fest, 730, 476 * fest, 34, GRUEN, 7) : "") : setz(1460, 656, z, 0, 0.5));
    // Brustbild; vor den Augen sitzt die Probierbrille
    const g = 11.3, X = 470, Y = 1420, klick = T.reduce((a, t) => a + klingt(f, t, 9, 4, 1.1), 0), pat = stelle(spiel(f, { wer: "haarbueschel", x: X, y: Y, g, strich: 7, blick: 45, augen: "keine", brauen: "sorge", mund: "welle", lehne: 5, lid: 0 }, [[36, 24, { lehne: 0, brauen: "gerade", mund: "klein" }], [104, 8, { brauen: "hoch", mund: "staunen" }], [146, 8, { mund: "froh" }]]));
    o += `<g transform="translate(${r1(klick)} ${r1(f >= 146 ? -10 * Math.sin(Math.PI * klemme((f - 146) / 10)) : 0)})">${pat.svg}</g>`;
    const kx = pat.kopf[0] + klick, ky = pat.kopf[1] - (f >= 146 ? 10 * Math.sin(Math.PI * klemme((f - 146) / 10)) : 0), L = [kx + 56, ky - 18], fern = [kx + 150, ky - 18], zahl = T.filter(t => f >= t).length;
    // Augen: Mit jedem Glas werden sie größer
    const lid = f % 71 > 66 ? 1 : 0, gr = [12, 17, 23, 30, 33]; let r = gr[0]; T.forEach((t, k) => { r = mische(r, gr[k + 1], sanft(klemme((f - t) / 5))); });
    const auge = (p, sx) => lid ? linie(`M${r1(p[0] - 26 * sx)},${r1(p[1])}h${r1(52 * sx)}`, 8) : `<ellipse cx="${r1(p[0] + 8 * sx)}" cy="${r1(p[1])}" rx="${r1(r * sx)}" ry="${r1(r * 1.06)}" fill="${INK}"/>` + (r > 16 ? `<ellipse cx="${r1(p[0] + 8 * sx + r * .34 * sx)}" cy="${r1(p[1] - r * .4)}" rx="${r1(r * .24 * sx)}" ry="${r1(r * .26)}" fill="${WEISS}"/>` : "");
    const glas = (p, sx, w) => `<ellipse cx="${r1(p[0])}" cy="${r1(p[1])}" rx="${r1(66 * sx)}" ry="68" fill="${WEISS}" stroke="${INK}" stroke-width="${w}"/>`;
    o += glas(fern, .62, 9) + glas(L, 1, 9) + linie([[L[0] + 64, L[1] - 14], [fern[0] - 40, fern[1] - 14]], 10) + linie([[L[0] - 66, L[1] - 6], [kx - 104, L[1] - 24]], 10);
    // eingesetzte Gläser: Ring an Ring, jedes ein Stück weiter vorn, mit Griff nach oben
    const stiel = (x, y, w, sx = 1) => setz(x, y, eck(-11, -118, 22, 52, WEISS, 6), w) ;
    for (let k = 0; k < zahl; k++) { const v = 13 * (k + 1), w = [-32, -10, 12, 34][k]; o += stiel(L[0] + v * .5, L[1], w) + `<ellipse cx="${r1(L[0] + v)}" cy="${r1(L[1])}" rx="65" ry="70" fill="none" stroke="${INK}" stroke-width="9"/><ellipse cx="${r1(L[0] + v)}" cy="${r1(L[1])}" rx="65" ry="70" fill="none" stroke="${WEISS}" stroke-width="3.5"/>`; }
    o += auge([L[0] + 6 * zahl, L[1]], 1) + auge(fern, .6);
    // die Hand bringt das nächste Glas: herein, einsetzen, hinaus
    for (const [k, t] of T.entries()) {
      const u = f < t ? spur(f, [[t - 15, 1], [t, 0]], x => 1 - (1 - x) ** 2.2) : spur(f, [[t + 3, 0], [t + 15, 1]], faellt); if (f < t - 15 || f > t + 15) continue;
      const w = [-32, -10, 12, 34][k], v = 13 * (k + 1), q = w * Math.PI / 180, ox = 330 * u, oy = -720 * u, gx = L[0] + v * .5 + 122 * Math.sin(q) + ox, gy = L[1] - 122 * Math.cos(q) + oy, zu = f < t + 3 ? 0 : weg(f, t + 3, 6);
      const ein = f < t ? setz(L[0] + v + ox, L[1] + oy, `<ellipse rx="65" ry="70" fill="none" stroke="${INK}" stroke-width="9"/><ellipse rx="65" ry="70" fill="none" stroke="${WEISS}" stroke-width="3.5"/>`) + stiel(L[0] + v * .5 + ox, L[1] + oy, w) : "";
      const h = handZeichnen({ haltung: zu ? handMischen("greift", "offen", .35 * zu) : "greift", ansicht: "seite", an: "zeigefinger", x: gx + 8, y: gy + 4, g: .5, dreh: 212, strich: 6, vor: ["daumen"] }); o += h.ganz + ein + h.vorn;
    }
    this.g.innerHTML = o;
  }
};

/* ---- 368 Suche unter der Laterne ----------------------------------------- */
/* Laterne in der Bauart von 368, um x verschoben; an: Glas hell */
const p45pfahl = (x, an) => setz(x - 613, 0, form("M602,868V250H624V868Z", INK) + form("M574,868H652V900H574Z", INK) + form("M540,236L572,150H654L686,236Z", INK) + form("M590,150L613,112L636,150Z", INK) + form("M560,236H666L650,262H576Z", an ? WEISS : INK, 4));
const p45weitere = [1100, 1465, 1800], p45schild = TEXTE.laterne ? eck(613 - 118, 306, 236, 74, WEISS, 5) + `<text x="613" y="358" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="44">${TEXTE.laterne}</text>` : "";
const p45laterne = {
  n: 278, varianten: { ohne: "Ohne Schild", kosten: "Mit Schild, weitere Laternen im Dunkeln" },
  baue(svg, v) {
    // Nacht als Raster, darin der Lichtkegel; Häuserzeile nur als Umriss
    const haus1 = (x, b, y, dach) => form(dach ? [[x, 800], [x, y], [x + b / 2, y - 110], [x + b, y], [x + b, 800]] : [[x, 800], [x, y], [x + b, y], [x + b, 800]], "none", 4);
    let h = haus1(-40, 230, 420, 1) + haus1(190, 190, 340, 0) + haus1(900, 260, 390, 1) + haus1(1160, 200, 300, 0) + haus1(1360, 270, 430, 1) + haus1(1630, 330, 350, 0);
    for (const [x, y] of [[60, 480], [240, 410], [310, 410], [240, 540], [980, 460], [1070, 460], [1200, 370], [1280, 370], [1200, 500], [1280, 500], [1450, 500], [1690, 420], [1800, 420], [1690, 560], [1800, 560]]) h += `<path d="M${x},${y}h44v66h-44zM${x + 22},${y}v66" fill="none" stroke="${INK}" stroke-width="3.5"/>`;
    const licht = "M560,236L666,236L1010,900Q613,990 216,900Z";
    this.g = buehne(svg, "p45l-r", `<rect width="${W}" height="${H}" fill="url(#p45l-r)"/>` + h + steg(40, 1880, 800, 1000, 70) + `<polygon points="40,800 1880,800 1950,1000 -30,1000" fill="url(#p45l-r)"/>` + linie("M1130,970h120M1540,860h170M1660,970h150M60,970h120", 4) + `<path d="${licht}" fill="${PAPIER}"/><path d="M216,900Q613,810 1010,900Q613,990 216,900Z" fill="${WEISS}"/>` + linie("M560,236L216,900M666,236L1010,900", 4, INK, 'stroke-dasharray="2 20"') +
      form("M602,868V250H624V868Z", INK) + form("M574,868H652V900H574Z", INK) + eck(592, 560, 42, 16) + form("M540,236L572,150H654L686,236Z", INK) + form("M590,150L613,112L636,150Z", INK) + form("M560,236H666L650,262H576Z", WEISS, 4) + (v === "kosten" ? p45weitere.map(x => p45pfahl(x)).join("") + p45schild : ""));
  },
  zeige(f) {
    const g = 4.5, Y = 906, KX = 1310, KY = 930, gr = f >= 168, tastet = (x, r, t) => ({ ...MENSCH.beuge(1, .95), seh: [0, .8], arme: r > 0 ? [{ zu: [x + (34 + 5 * Math.sin((f - t) * .42)) * g, Y - 7 * g], hand: "offen" }, { winkel: [30, 20] }] : [{ winkel: [30, 20] }, { zu: [x - (34 + 5 * Math.sin((f - t) * .42)) * g, Y - 7 * g], hand: "offen" }] }), auf_ = { ...MENSCH.beuge(0), kopf: { neig: 12 }, arme: HAENGT };
    // Weg der Figur: rechts, bücken, links, bücken, kratzen, an den Rand des Lichts, zurück
    const p = spiel(f, { wer: "bob-mit-pony", x: 470, y: Y, g, blick: 90, ...MIENE.ruhig, mund: "klein", kopf: { neig: 12 }, seh: [0, .6] }, [[8, "geh", 740, { dauer: 34 }], [43, 11, tastet(740, 1, 43)], [70, 10, auf_], [80, "geh", 420, { dauer: 38 }], [119, 11, tastet(420, -1, 119)], [143, 9, auf_],
      [152, 9, { blick: 0, kopf: { neig: 0 }, seh: [0, 0], ...MIENE.ratlos, arme: [{}, { zu: [420 + 15 * g, Y - (92 + 1.6 * Math.sin(f * .7)) * g], hand: "offen" }] }], [174, 8, { arme: HAENGT, ...MIENE.ruhig }], [180, "geh", 870, { dauer: 42 }],
      [222, 9, { blick: 45, ...MIENE.ratlos, seh: [.6, .5], arme: ZUCKT }], [240, 8, { arme: HAENGT, kopf: { neig: 12 } }], [246, "geh", 730, { dauer: 20 }], [266, 11, tastet(730, -1, 266)]]), x = p.x;
    // der Schlüssel im Dunkeln
    const auf = gr ? 1 + 0.2 * Math.sin(Math.PI * klemme((f - 168) / 9)) : 1, fl = gr ? GRUEN : WEISS;
    let o = setz(KX, KY, `<path d="M-92,0a34,24 0 1,0 68,0a34,24 0 1,0 -68,0ZM-72,0a14,9 0 1,0 28,0a14,9 0 1,0 -28,0Z" fill-rule="evenodd" fill="${fl}" stroke="${INK}" stroke-width="5"/>` + form("M-25,-7H84V26H66V10H52V22H34V8H-25Z", fl), -8, auf);
    if (gr) { const p = Math.floor((f - 168) / 14) % 2; o += [-2.7, -2.2, -1.57, -0.95, -0.45].map((a, k) => linie([[KX + (84 + 10 * ((k + p) % 2)) * Math.cos(a), KY - 6 + (56 + 8 * ((k + p) % 2)) * Math.sin(a)], [KX + 128 * Math.cos(a), KY - 6 + 92 * Math.sin(a)]], 6)).join(""); }
    o += stelle(p).svg;
    // Fragezeichen beim Kratzen
    const q = klemme((f - 160) / 5) * (f < 178 ? 1 : 0); if (q > 0) o += setz(x + 118, 420, `<path d="M-26,-34C-26,-76 28,-76 28,-34C28,-8 0,-8 0,20M0,48V50" fill="none" stroke="${WEISS}" stroke-width="30" stroke-linejoin="round" stroke-linecap="square"/><path d="M-26,-34C-26,-76 28,-76 28,-34C28,-8 0,-8 0,20M0,48V50" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="square"/>`, 6, sanft(q));
    this.g.innerHTML = o;
  }
};

/* ---- 880 Drei weitere Laternen -------------------------------------------
   Beginnt mit dem letzten Bild von 368 in der Fassung „kosten“: Eine nach der anderen geht an, dann liegt der Schlüssel im Licht. */
const p45laternen = {
  n: 176,
  baue(svg) {
    p45laterne.baue.call(this, svg, "kosten"); const fest = this.g.previousElementSibling, [nacht, vorn] = [fest.innerHTML, ""];
    // Licht der weiteren Laternen zwischen Straße und Laterne, dieselbe Bauart wie der erste Kegel
    this.kegel = document.createElementNS("http://www.w3.org/2000/svg", "g"); svg.insertBefore(this.kegel, this.g);
  },
  zeige(f) {
    const g = 4.5, Y = 906, AN = [22, 36, 50], KX = 1310, KY = 930, GREIFT = 122, w = p45weitere;
    const hell = w.map((_, i) => f >= AN[i] && !(f >= AN[i] + 4 && f < AN[i] + 7)), kegel = x => `<path d="M${x - 53},236H${x + 53}L${x + 250},900Q${x},960 ${x - 250},900Z" fill="${PAPIER}"/>`, fleck = x => `<path d="M${x - 250},900Q${x},840 ${x + 250},900Q${x},960 ${x - 250},900Z" fill="${WEISS}"/>`;
    setz_(this.kegel, w.map((x, i) => hell[i] ? kegel(x) : "").join("") + w.map((x, i) => hell[i] ? fleck(x) + linie(`M${x - 53},236L${x - 250},900M${x + 53},236L${x + 250},900`, 4, INK, 'stroke-dasharray="2 20"') : "").join("") + p45pfahl(613, 1) + eck(592, 560, 42, 16) + p45schild + w.map((x, i) => p45pfahl(x, hell[i])).join(""));
    const tief = { ...MENSCH.beuge(1, .95) }, start = { wer: "bob-mit-pony", x: 730, y: Y, g, blick: 270, ...MIENE.ruhig, mund: "klein", ...tief, seh: [0, .8], arme: [{ winkel: [30, 20] }, { zu: [730 - (34 + 5 * Math.sin(12 * .42)) * g, Y - 7 * g], hand: "offen" }] };
    const p = spiel(f, start, [[AN[0] + 6, 9, { ...MENSCH.beuge(0), kopf: { neig: 0 }, arme: HAENGT, seh: [0, 0], ...MIENE.staunt }], [AN[0] + 15, 9, { blick: 90 }], [AN[2] + 9, 8, { ...MIENE.froh, seh: [.4, .3], arme: [{ winkel: [20, 20] }, { winkel: [66, 10], hand: "zeigen" }] }], [AN[2] + 19, 5, { arme: HAENGT }], [AN[2] + 21, "geh", 1172, { dauer: 40 }],
      [GREIFT - 10, 11, { ...MENSCH.beuge(1, .95), seh: [0, .8], mund: "klein", augen: "punkt", arme: [{ winkel: [30, 20] }, { zu: [1172 + 34 * g - 10, Y - 5 * g], hand: "faust" }] }], [GREIFT + 5, 14, { ...MENSCH.beuge(0), blick: 45, ...MIENE.froh, seh: [0, 0], arme: [{ winkel: [10, 14] }, { zu: [1172 + 33 * g, Y - 76 * g], hand: "faust", haelt: true }] }]]);
    // Der Schlüssel liegt, dann hängt er an der Hand
    const bart = `<path d="M-92,0a34,24 0 1,0 68,0a34,24 0 1,0 -68,0ZM-72,0a14,9 0 1,0 28,0a14,9 0 1,0 -28,0Z" fill-rule="evenodd" fill="${GRUEN}" stroke="${INK}" stroke-width="5"/>` + form("M-25,-7H84V26H66V10H52V22H34V8H-25Z", GRUEN), hat = f >= GREIFT;
    let o = hat ? "" : setz(KX, KY, bart, -8);
    if (!hat) { const b = Math.floor(f / 14) % 2; if (hell[1]) o += [-2.7, -2.2, -1.57, -0.95, -0.45].map((a, k) => linie([[KX + (84 + 10 * ((k + b) % 2)) * Math.cos(a), KY - 6 + (56 + 8 * ((k + b) % 2)) * Math.sin(a)], [KX + 128 * Math.cos(a), KY - 6 + 92 * Math.sin(a)]], 6)).join(""); }
    o += hat ? mit(p, h => setz(h[1][0], h[1][1], setz(58, 0, bart), mische(-8, 84 + klingt(f, GREIFT + 16, 14, 9, .5), sanft(klemme((f - GREIFT - 3) / 14)))), "ding").svg : stelle(p).svg;
    this.g.innerHTML = o + w.map((x, i) => schlag(f - AN[i], x, 200, 96, 7, -2.9, -.24)).join("");
  }
};

/* ---- 378 Maß nehmen für eine Mütze --------------------------------------- */
/* Maßband von p nach q, so weit abgerollt wie u: Band mit Teilstrichen, am Ende die Lasche */
function massband(p, q, u, dick = 30) {
  if (u <= 0) return ""; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) * u, w = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; let t = "";
  for (let i = 1; i * 18 < l - 6; i++) t += `M${i * 18},${-dick / 2}v${i % 5 ? dick * 0.36 : dick * 0.7}`;
  return setz(p[0], p[1], eck(0, -dick / 2, l, dick, WEISS, 4.5) + linie(t, 3.5) + eck(-7, -dick / 2 - 8, 11, dick + 16, INK, 2) + eck(l - 5, -dick / 2 - 8, 11, dick + 16, INK, 2), w);
}
/* dasselbe Band, wenn es niemand mehr hält: es liegt in Wellen; a = Höhe der Wellen */
function schlaff(p, q, a, dick = 30, start = 0) {
  const l = q[0] - p[0], P = [], X = t => p[0] + l * t * (1 - .0035 * a), Y = t => p[1] + (q[1] - p[1]) * t + a * Math.sin(start + t * Math.abs(l) / 62), n = Math.ceil(Math.abs(l) / 18); let t = "";
  for (let i = 0; i <= n; i++) { P.push([X(i / n), Y(i / n)]); if (i && i < n) t += `M${r1(X(i / n))},${r1(Y(i / n) - dick / 2)}v${r1(dick * (i % 5 ? .36 : .7))}`; }
  return linie(P, dick + 4.5, INK).replace(/round/g, "butt") + linie(P, dick - 4.5, WEISS).replace(/round/g, "butt") + linie(t, 3.5) + P.filter((_, i) => !i || i === n).map(e => eck(e[0] - 5, e[1] - dick / 2 - 8, 11, dick + 16, INK, 2)).join("");
}
const p45muetze = {
  n: 262,
  baue(svg) {
    let h = form([[1340, 890], [1340, 420], [1790, 420], [1790, 890]]) + form([[1296, 430], [1565, 170], [1834, 430], [1790, 430], [1565, 222], [1340, 430]], "url(#p45m-r)") + form([[1340, 430], [1565, 222], [1790, 430]]);
    h += eck(1410, 640, 120, 250, "url(#p45m-r)") + linie("M1510,772h.1", 12) + eck(1610, 510, 120, 130, PAPIER) + linie("M1670,510V640M1610,575H1730", 4) + eck(1505, 320, 120, 80, PAPIER) + linie("M1565,320V400", 4) + eck(1596, 640, 148, 16);
    // Fahrrad auf dem Ständer
    const rad = (x, y) => kreis(x, y, 104, "none", 13) + kreis(x, y, 104, "none", 5).replace(INK, WEISS) + Array.from({ length: 6 }, (_, i) => linie([[x + 96 * Math.cos(i * Math.PI / 6 + .2), y + 96 * Math.sin(i * Math.PI / 6 + .2)], [x - 96 * Math.cos(i * Math.PI / 6 + .2), y - 96 * Math.sin(i * Math.PI / 6 + .2)]], 2)).join("") + kreis(x, y, 11, INK, 2), A = [800, 786], B = [1120, 786], T = [930, 790], S = [886, 620], L = [1074, 610];
    const rohr = p => linie(p, 17) + linie(p, 7, WEISS);
    h += rad(...A) + rad(...B) + rohr([A, S, T, A]) + rohr([S, L, T]) + rohr([L, B]) + rohr([L, [1062, 556], [1100, 540]]) + rohr([S, [878, 584]]) + form("M836,570H922L914,590H850Z", INK) + kreis(T[0], T[1], 26, WEISS, 6) + linie([[T[0], T[1]], [T[0] + 22, T[1] + 48]], 9) + linie([[T[0] + 6, T[1] + 50], [T[0] + 42, T[1] + 48]], 10);
    this.g = buehne(svg, "p45m-r", steg(80, 1800, 800, 985, 60) + h);
    const d = svg.children[2].innerHTML; svg.children[2].innerHTML = d;
  },
  zeige(f) {
    const g = 4.5, Y = 905, kx = 270, AB = 202, KY_ = Y - 81.4 * g;                         // AB: die Mütze sitzt, die Bänder fallen
    // Weg: Kopf, Schuhe, Fahrrad, Haus
    const amKopf = [{ zu: [kx + 17 * g, KY_ - 12], hand: "faust" }, { zu: [kx + 15 * g, KY_ + 14], hand: "faust" }], R1 = [432, 936], R2 = [690, 928], R3 = [1262, Y - 66 * g], ruhe = { ...MENSCH.beuge(0), arme: HAENGT, seh: [0, 0] };
    const schneider = spiel(f, { wer: "runde-brille", x: 428, y: Y, g, blick: 270, ...MIENE.ruhig, mund: "gepresst", arme: amKopf }, [[20, "geh", 506, { dauer: 14, fest: 270, arme: [undefined, { von: amKopf[1], nach: {}, t: weg(f, 20, 7) }] }], [34, 8, { ...MENSCH.beuge(1, 1.05), seh: [0, .7], arme: [{ winkel: [30, 10] }, { zu: R1, hand: "faust" }] }], [49, 9, ruhe], [58, "geh", 580, { dauer: 16, schritt: 22 }],
      [74, 9, { ...MENSCH.beuge(1, 1.05), seh: [0, .7], arme: [{ zu: R2, hand: "faust" }, { winkel: [30, 10] }] }], [90, 8, ruhe], [98, "geh", 1185, { dauer: 34, schritt: 24 }], [132, 8, { seh: [0, -.8], kopf: { neig: -10 }, arme: [{ zu: R3, hand: "faust" }, {}] }], [154, 8, { ...ruhe, kopf: { neig: 0 }, blick: 270, ...MIENE.froh }],
      [165, 6, { lehne: -4, arme: [{}, { winkel: [-40, 100], hand: "faust" }] }], [173, 6, { lehne: 9, arme: [{}, { winkel: [88, 4], hand: "offen" }] }], [186, 9, { blick: 315, lehne: 0, arme: hueften(1185, Y, g) }]]);
    const kunde = spiel(f, { wer: "zwirbelbart", x: kx, y: Y, g, blick: 0, ...MIENE.ernst, brauen: undefined }, [[14, 6, { seh: [.8, 0], brauen: "skeptisch" }], [30, 6, { seh: [0, .8], brauen: "hoch" }], [56, 8, { blick: 45, seh: [0, 0], brauen: "skeptisch" }], [192, 7, { blick: 0, ...MIENE.staunt }], [AB, 3, { huefte: [0, 4], kopf: { dy: 1.5 } }], [AB + 4, 8, { huefte: [0, 0], kopf: { dy: 0 } }], [218, 9, { brauen: "hoch", augen: "punkt", mund: "laecheln", arme: ZUCKT }]]);
    let o = "", oben = "";
    // Bänder: messen, stehen bleiben, am Ende fallen und liegen bleiben
    const lang = [[[432, 944], [140, 944]], [[690, 930], [1230, 930]], [[1262, 890], [1262, 172]]], u = [sanft(klemme((f - 38) / 9)), sanft(klemme((f - 83) / 8)), sanft(klemme((f - 136) / 16))];
    const kopf = sanft(klemme((f - 12) / 12));
    const welle = n => f < AB + n ? 0 : 13 * (1 - Math.exp(-(f - AB - n) / 4) * Math.cos((f - AB - n) * .8));
    // das senkrechte Band knickt um, wenn es losgelassen wird, und fällt nach links
    if (f < AB + 6) o += massband(...lang[2], u[2], 32);
    else { const t = klemme((f - AB - 6) / 24), w = 90 * faellt(t), b = f > AB + 30 ? 5 * Math.abs(Math.sin((f - AB - 30) * .5)) * Math.exp(-(f - AB - 30) / 6) : 0, a = (-90 - w + b) * Math.PI / 180; if (t < 1) oben += massband([1262, 906], [1262 + 718 * Math.cos(a), 906 + 718 * Math.sin(a)], 1, 32); else o += schlaff([1262, 938], [552, 938], welle(30), 32, 1); }
    o += f < AB + 12 ? massband(...lang[1], u[1], 32) : schlaff([690, 930 + 62 * fall(f, AB + 12, 8, .1)], [1230, 930 + 62 * fall(f, AB + 12, 8, .1)], welle(16), 32);
    // Kunde mit Band um den Kopf; die Mütze ersetzt es
    const ks = stelle(kunde), kopfY = ks.kopf[1]; o += ks.svg;
    if (f < AB) { const r = 74, e = -r + 2 * r * kopf, q = []; for (let k = 0; k <= 16; k++) { const x = mische(-r, e, k / 16); q.push([kx + x, kopfY - 30 + 15 * Math.sqrt(Math.max(0, 1 - x * x / r / r))]); } if (kopf > 0) { o += linie(q, 26) + linie(q, 17, WEISS); let t = ""; q.forEach(([x, y], k) => { if (k && k < 16) t += `M${r1(x)},${r1(y - 8)}v${k % 4 ? 7 : 14}`; }); o += linie(t, 3); } }
    if (f >= AB + 8) o += schlaff([140, 944], [432, 944], welle(8), 30, 2); else if (u[0] > 0) o += massband([lang[0][0][0], 944], [lang[0][1][0], 944], u[0], 30);
    // Schneider mit der Rolle des Bands in der Hand
    const rolle = h => setz(h[0], h[1], eck(-24, -24, 48, 48, WEISS, 5) + eck(-9, -9, 18, 18, INK, 2)), muetze = (w, st = 1) => `<g transform="rotate(${r1(w)}) scale(1 ${st})">` + form("M-80,0C-84,-92 84,-92 80,0Z", GRUEN, 6) + form("M-88,-14H88V22H-88Z", GRUEN, 6) + linie("M-56,-12V20M-28,-12V20M0,-12V20M28,-12V20M56,-12V20", 4) + kreis(0, -86, 23, WEISS, 6) + "</g>";
    let wurf = [0, 0]; o += mit(schneider, h => { wurf = h[1]; return f < 48 ? rolle(h[1]) : f >= 78 && f < 92 || f >= 134 && f < 156 ? rolle(h[0]) : f >= 166 && f < 178 ? setz(h[1][0] - 4, h[1][1] - 10, muetze(-20), 0, .4 + .6 * klemme((f - 166) / 5)) : ""; }).svg;
    // Mütze: aus der Tasche, im Flug, auf dem Kopf
    if (f >= 164) {
      const ziel = [kx, kopfY - 34], m = muetze;
      if (f < 178) ;
      else if (f < AB) { const h = [1185 - 31 * g, Y - 58 * g], t = (f - 177) / (AB - 177); o += setz(mische(h[0], ziel[0], t), mische(h[1] - 14, ziel[1], t) - 4 * 330 * t * (1 - t), m(-20 - 700 * t)); }
      else { const sq = 1 - klingt(f, AB, .3, 5, .8); o += setz(ziel[0], ziel[1], m(0, sq)) + schlag(f - AB, ziel[0], ziel[1] - 20, 110, 7, Math.PI, PI2); }
    }
    this.g.innerHTML = o + oben;
  }
};

/* ---- 381 Durchschnittsschuh ---------------------------------------------- */
/* Fußsohle von oben, Länge 1 nach oben, Mitte bei (0, 0) */
function sohle(L, B, w = 5, fill = WEISS, links = 1) {
  const p = [[-.30, -.20], [-.46, -.02], [-.40, .16], [-.20, .26], [.10, .22], [.42, .10], [.50, -.10]], q = [[0, .5], [-.30, .40], [-.34, .20], [-.40, 0], [-.50, -.18], [-.34, -.30], [.0, -.32], [.36, -.26], [.44, -.08], [.24, .10], [.30, .30], [.24, .44]].map(([x, y]) => [x * B * links, y * L]);
  let z = ""; [[-.34, -.39, .15], [-.10, -.425, .105], [.10, -.41, .095], [.27, -.375, .085], [.41, -.32, .075]].forEach(([x, y, r]) => { z += `<ellipse cx="${r1(x * B * links)}" cy="${r1(y * L)}" rx="${r1(r * B)}" ry="${r1(r * B * 1.25)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`; });
  return form(kurve(q, 1), fill, w) + z;
}
/* Bein mit bloßem Fuß von der Seite, Ferse bei (0, 0), Zehen nach rechts, L lang; das Bein kommt von oben */
function bein(L, dick, wackel = 0) {
  const h = L * .30, zeh = L * .15, a = L * .08, y = -2400;
  let s = form(`M${r1(a)},${y}V${r1(-h * 1.15)}C${r1(a)},${r1(-h * .7)} ${r1(-L * .05)},${r1(-h * .5)} ${r1(-L * .04)},${r1(-h * .2)}C${r1(-L * .03)},0 ${r1(L * .05)},0 ${r1(L * .1)},0H${r1(L * .9)}C${r1(L)},0 ${r1(L * 1.02)},${r1(-zeh)} ${r1(L * .9)},${r1(-zeh * 1.05)}C${r1(L * .72)},${r1(-zeh * 1.2)} ${r1(a + dick * 1.12)},${r1(-h * .95)} ${r1(a + dick)},${r1(-h * 1.5)}V${y}Z`, WEISS, 6);
  // große Zehe vorn und die Knöchellinie
  s += setz(L * .87, -zeh * .5, form(kurve([[0, zeh * .5], [-L * .06, 0], [0, -zeh * .52], [L * .1, -zeh * .3], [L * .13, zeh * .16], [L * .08, zeh * .5]], 1), WEISS, 6) + linie(`M${r1(L * .07)},${r1(-zeh * .22)}q${r1(L * .035)},${r1(zeh * .1)} ${r1(L * .03)},${r1(zeh * .32)}`, 4), wackel);
  return s + linie(`M${r1(a + dick * .32)},${r1(-h * .82)}q${r1(dick * .16)},${r1(-dick * .14)} ${r1(dick * .32)},0`, 5);
}
const p45schuh = {
  n: 255,
  baue(svg) {
    this.g = buehne(svg, "p45d-r", steg(70, 1830, 800, 960, 60));
    this.mass = [[430, 172], [210, 100], [352, 196], [150, 74], [470, 158], [262, 134], [330, 118]];
    const m = [0, 1].map(k => this.mass.reduce((a, q) => a + q[k], 0) / this.mass.length); this.m = m;
  },
  schuh(teil, hoch = 1, st = 1) {
    // Halbschuh von der Seite, 330 lang, Sohle bei y = 0; hoch = wie weit der Schaft gewachsen ist
    const y = v => r1(-v * hoch), F = GRUEN;
    if (teil === "innen") return form(`M-160,${y(120)}Q-100,${y(144)} -36,${y(122)}L-30,${y(60)}H-160Z`, "url(#p45d-r)", 5);
    return form(`M-164,${y(18)}V${y(122)}Q-100,${y(96)} -34,${y(122)}Q10,${y(98)} 60,${y(84)}C130,${y(76)} 170,${y(56)} 168,${y(18)}Z`, F, 6) + form(`M-172,${y(22)}H176V0H-172Z`, WEISS, 6) + (hoch > .6 ? linie(`M-22,${y(114)}l24,${r1(30 * hoch)}M6,${y(104)}l24,${r1(30 * hoch)}M34,${y(94)}l22,${r1(28 * hoch)}`, 6) + linie(`M-108,${y(24)}V${y(66)}M96,${y(24)}Q92,${y(52)} 112,${y(72)}`, 4) : "");
  },
  zeige(f) {
    const { mass, m } = this; let o = "", vorn = "";
    const n = mass.length, X = i => 175 + i * 262, links = i => i % 2 ? -1 : 1;
    if (f < 128) {
      // Papierbahn mit Abdrücken, sie rücken zusammen und werden dabei gleich groß
      const fort = spur(f, [[104, 0], [118, 1]], faellt), bahn = (y => eck(-20, y, W + 40, 640, WEISS, 6) + linie(`M-20,${y + 26}H1940M-20,${y + 614}H1940`, 3.5))(120 - 900 * fort);
      o += bahn; const folge = [3, 1, 5, 6, 2, 0, 4];
      const alle = folge.map((i, k) => { const u = sanft(klemme((f - 30 - k * 3) / 26)), v = sanft(klemme((f - 74) / 16)); return { i, u, v }; });
      if (f < 104) for (const { i, u, v } of alle) { const [L, B] = [mische(mass[i][0], m[0], v), mische(mass[i][1], m[1], v)], x = mische(X(i), 960, u), y = 440; o += setz(x, y, sohle(L, B, v >= 1 ? 9 : 5, u > .02 ? "none" : WEISS, mische(links(i), 1, sanft(klemme((u - .3) / .5))) || 1), mische((zufall(i) - .5) * 14, 0, u)); }
      const p = klemme((f - 90) / 8);
      // Zeichen für den Durchschnitt
      if (p > 0) o += setz(1290, 440 - 900 * fort, kreis(0, 0, 70, "none", 20) + linie("M-74,86L74,-86", 20), 0, p < 1 ? sanft(p) * 1.08 : 1);
    }
    // der Umriss kippt auf den Boden, daraus wächst der Schuh
    if (f >= 104 && f < 122) { const u = sanft(klemme((f - 104) / 10)); o += setz(960, mische(440, 864, u), `<g transform="rotate(${r1(90 * u)})">${sohle(m[0] * mische(1, 1.1, u), m[1] * mische(1, .12, u), 9, "none")}</g>`); }
    const hoch = f < 114 ? 0 : f < 122 ? 1.12 * sanft((f - 114) / 8) : mische(1.12, 1, sanft(klemme((f - 122) / 6)));
    // Riesenfuß: kommt von oben, die Zehen gehen hinein, die Ferse bleibt draußen
    const G = 640, gk = f < 134 ? 0 : spur(f, [[134, 0], [148, 1]], faellt), ge = spur(f, [[168, 0], [182, 1]], faellt), dr = f >= 148 && f < 170 ? Math.abs(Math.sin((f - 148) * .42)) * 14 : 0;
    // kleiner Fuß: verschwindet im Schuh, schlappt damit und zieht wieder hinaus
    const kk = spur(f, [[178, 0], [190, 1]], faellt), schl = f >= 194 && f < 212 ? Math.abs(Math.sin((f - 194) * Math.PI / 9)) : 0, ke = spur(f, [[213, 0], [222, 1]], faellt);
    const presst = f >= 148 && f < 170 ? 1 - .10 * Math.abs(Math.sin((f - 148) * .42)) : 1, zittert = klingt(f, 148, 8, 6, 1.3) + klingt(f, 190, 7, 5, 1.5);
    const sx = 960 + zittert, mit = f < 168 ? 0 : f < 173 ? 1000 * ((f - 168) / 14) ** 2 : 128 * Math.max(0, 1 - ((f - 173) / 7) ** 2) + Math.max(0, klingt(f, 180, 14, 3, 1.1)), sy = 868 - 34 * schl - mit, sw = -7 * schl + (f < 173 ? .05 : .02) * mit;
    if (hoch > 0) o += setz(sx, sy, this.schuh("innen", hoch), sw, 1, presst);
    if (f >= 134 && f < 184) { const y = mische(-760, 0, gk) + dr - 1000 * ge; vorn = ""; o += setz(388, 446 + y, bein(G, 168, 0), 38); }
    if (f >= 178 && f < 224) { const y = mische(-900, 0, kk) - 980 * ke; o += setz(sx - 128, 836 + y - 34 * schl * 1.0, bein(126, 40)); }
    if (hoch > 0) o += setz(sx, sy, this.schuh("vorn", hoch), sw, 1, presst) + schlag(f - 148, 960, 800, 200, 9, Math.PI, PI2);
    // Schluss: beide stehen neben dem Schuh, er bleibt leer; die Zehen wippen
    const ga = fall(f, 200, 12, .05), ka = fall(f, 226, 11, .1), wipp = (ab, T) => f >= ab ? -11 * Math.max(0, Math.sin((f - ab) * PI2 / T)) : 0;
    if (f >= 200) o += setz(96, 890 - 1000 * (1 - ga), bein(G, 176, wipp(224, 16)));
    if (f >= 226) o += setz(1370, 890 - 1000 * (1 - ka), bein(150, 48, wipp(240, 12)));
    this.g.innerHTML = o + vorn;
  }
};

/* ---- 398 Schatzkarte mit Kaffeefleck ------------------------------------- */
const abdruck = (farbe = INK, w = 13) => linie("M58,14A60,60 0 1,1 50,-33M54,-24A60,60 0 0,1 58,2", w, farbe) + linie("M-31,-31L31,31M31,-31L-31,31", w + 1, farbe) + `<path d="M66,40q9,14 0,20q-9,-6 0,-20ZM-70,38q6,9 0,13q-6,-4 0,-13Z" fill="${farbe}"/>`;
const p45karte = {
  n: 262,
  baue(svg) {
    const g = this.g = buehne(svg, "p45k-r", ""); this.t = g.previousElementSibling;
    // Karte, liegt oben auf dem Bild; Küste, Berge, Palmen, Weg
    const K = [[1090, 96], [1836, 76], [1850, 862], [1470, 878], [1102, 868]], insel = [[1190, 330], [1260, 210], [1420, 180], [1560, 230], [1700, 200], [1770, 330], [1730, 470], [1766, 600], [1690, 740], [1540, 770], [1400, 720], [1270, 760], [1170, 640], [1210, 480]];
    let k = form(K.map(q => [q[0] + 18, q[1] + 18]), INK) + form(K, WEISS, 6) + form(kurve(insel, 1), PAPIER, 5) + linie(kurve(insel.map(([x, y]) => [mische(1470, x, 1.09), mische(480, y, 1.09)]), 1), 2.5, INK, 'stroke-dasharray="26 16"');
    k += linie("M1280,96V866M1465,86V876M1655,80V868", 2.5, INK, 'stroke-dasharray="3 10"');
    for (const [x, y] of [[1330, 330], [1392, 300], [1452, 338]]) k += form([[x - 46, y + 42], [x, y - 40], [x + 46, y + 42]], WEISS, 5) + linie([[x + 4, y - 24], [x + 20, y + 26]], 3);
    for (const [x, y] of [[1650, 330], [1700, 380]]) k += linie(`M${x},${y}q8,-34 0,-66`, 6) + linie(`M${x},${y - 66}q-26,-18 -40,8M${x},${y - 66}q26,-18 40,8M${x},${y - 66}q-10,-26 -30,-22M${x},${y - 66}q12,-26 32,-20`, 5);
    k += linie("M1262,420C1300,520 1420,420 1470,500S1380,600 1352,606", 9, INK, 'stroke-dasharray="20 20"') + setz(1262, 400, eck(-15, -15, 30, 30, INK, 2));
    this.k = `<g>${k}</g>`;
  },
  zeige(f) {
    const OB = 330, T = 24, ENDE = 176;
    // Grube: jeder Spatenstich bringt sie ein Stück tiefer
    const st = Math.min(f, ENDE) / T, c = Math.floor(st), ph = st - c, tief = 150 + 62 * (Math.min(c, 7) + (c < 7 ? sanft(klemme((ph - .30) / .25)) : 0)), S = OB + tief, L = 300, Q = 740;
    // Erde mit Schichten, Steinen, Knochen und altem Rohr
    let o = form([[-10, OB], [L, OB], [L + 8, S], [Q - 8, S], [Q, OB], [1090, OB], [1090, 1090], [-10, 1090]], WEISS, 6);
    const lage = (y, d) => { let s = ""; for (const [a, b] of [[-10, S > y ? L : 2000], [S > y ? Q : 2000, 1064]]) if (a < b && a < 1064) for (let x = a; x < Math.min(b, 1064); x += 46) s += `M${r1(x)},${r1(y + 9 * Math.sin(x * .011 + d))}L${r1(Math.min(x + 46, Math.min(b, 1064)))},${r1(y + 9 * Math.sin(Math.min(x + 46, b) * .011 + d))}`; return linie(s, 3); };
    o += lage(470, 0) + lage(640, 2) + lage(820, 4);
    for (let i = 0; i < 46; i++) { const x = 20 + 1020 * zufall(i * 3 + 1), y = 370 + 690 * zufall(i * 7 + 2); if (x > L - 34 && x < Q + 20 && y < S + 24) continue; o += zufall(i) > .3 ? linie(`M${r1(x)},${r1(y)}h${r1(12 + 14 * zufall(i + 50))}`, 4) : form([[x, y], [x + 20, y - 12], [x + 38, y - 2], [x + 30, y + 14], [x + 6, y + 14]], "url(#p45k-r)", 4); }
    o += setz(150, 730, form("M-52,-9H46V9H-52Z", WEISS, 5) + form("M-52,-9q-26,-16 -22,8q-6,22 22,10ZM46,-9q26,-16 22,8q6,22 -22,10Z", WEISS, 5), -24) + setz(900, 560, eck(-90, -24, 180, 48, "url(#p45k-r)") + eck(-104, -32, 28, 64));
    // Gras an der Kante, Haufen aus Aushub
    o += [30, 90, 1010].map(x => linie(`M${x},${OB}l-10,-26m10,26l3,-34m-3,34l15,-22`, 4)).join("");
    const hf = klemme((c + ph) / 7.3), haufen = (x, b, h) => form(kurve([[x - b, OB + 2], [x - b * .55, OB - h * .55], [x - b * .1, OB - h], [x + b * .4, OB - h * .66], [x + b, OB + 2]]), "url(#p45k-r)", 5); o += haufen(156, 56 + 74 * hf, 26 + 130 * hf);
    // Figur mit Spaten: die nahe Hand am Knauf, die ferne tief am Stiel, das Blatt fährt in die Erde
    const x = 575, Y = S + 4, graben = f < ENDE, G = 3.4, e = ph < .32 ? 0 : ph < .56 ? sanft((ph - .32) / .24) : ph < .7 ? 1 : 1 - sanft((ph - .7) / .3), stich = ph < .32 ? Math.sin(Math.PI * ph / .32) : 0;
    const spaten = (h, w, voll) => setz(h[0], h[1], linie("M-76,0H78", 14) + linie("M-72,0H74", 5, WEISS) + linie("M-78,-15V15", 13) + form("M70,-24H112Q144,-18 152,0Q144,18 112,24H70Z", INK, 5) + (voll ? form(kurve([[78, 26], [96, 52], [128, 46], [142, 20]]), WEISS, 5) : ""), w);
    const wi = mische(118, 192, e), ri = [Math.cos(wi * Math.PI / 180), Math.sin(wi * Math.PI / 180)], B = [x - mische(20, 23, e) * G, Y - mische(33 - 6 * stich, 45, e) * G], A = [B[0] - 66 * ri[0], B[1] - 66 * ri[1]];
    const gr0 = { wer: "bauhelm", x, y: Y, g: G, blick: 270, ...MIENE.muehe, lehne: mische(13, -5, e), kruemme: mische(16, 0, e), kopf: { neig: mische(8, 0, e) }, seh: [0, mische(.6, -.2, e)], arme: [{ zu: B, hand: "faust", haelt: true }, { zu: A, hand: "faust" }], lid: 0 };
    if (graben) {
      o += stelle({ ...gr0, ding: spaten(B, wi, ph > .32 && ph < .56) }).svg;
      // Erde fliegt im Bogen auf den Haufen
      const t = (ph - .54) / .42; if (t > 0 && t < 1) for (let j = 0; j < 6; j++) { const u = klemme(t * 1.4 - j * .075), X0 = x - 205, Y0 = Y - 185, X1 = 150 + (j - 3) * 24, Y1 = OB - 70 * hf - 20, hoch = 80 + 22 * j + Math.max(0, Y0 - OB) * .35; o += setz(mische(X0, X1, u), mische(Y0, Y1, u) - 4 * hoch * u * (1 - u), form([[-13, -8], [4, -14], [15, 0], [6, 12], [-11, 9]], j % 2 ? WEISS : "url(#p45k-r)", 4), 200 * u + j * 60); }
    } else {
      // der Spaten bleibt stecken und kippt dann um
      const k = fall(f, 194, 10, .1), spitze = [B[0] + 152 * ri[0], B[1] + 152 * ri[1]], w2 = mische(118, 180, k), r2 = w2 * Math.PI / 180, fuss = [mische(spitze[0], 330, k), mische(spitze[1], Y - 12, k)];
      o += spaten([fuss[0] - 152 * Math.cos(r2), fuss[1] - 152 * Math.sin(r2)], w2) + stelle(spiel(f, { ...gr0, lid: undefined }, [[ENDE, 10, { lehne: 0, kruemme: 0, kopf: { neig: 0 }, blick: 315, arme: HAENGT, ...MIENE.ruhig, seh: [0, 0] }], [188, 8, { blick: 45, ...MIENE.staunt, seh: [.5, -.8] }], [216, 9, { blick: 0, ...MIENE.ratlos, brauen: "sorge", seh: [.5, -.6], arme: ZUCKT }]])).svg;
    }
    // Karte und Abdrücke; die Tasse von oben, der Henkel in der Hand
    o += this.k + setz(1300, 640, abdruck());
    const Z = [1590, 610], hin = spur(f, [[96, 0], [118, 1]], t => 1 - (1 - t) * (1 - t)), auf = spur(f, [[146, 0], [176, 1]]), ab2 = f < 118 ? 1 - hin : auf, tx = Z[0] + 470 * ab2, ty = Z[1] - 560 * ab2 + klingt(f, 118, 6, 3, 1.4), gr = 1 + .16 * Math.min(1, ab2 * 3);
    if (f >= 146) { const p = klemme((f - 158) / 7); o += setz(...Z, abdruck(INK, 22) + abdruck(GRUEN, 12), 24, f < 158 ? 1 : 1 + .22 * Math.sin(Math.PI * p)) + schlag(f - 160, Z[0], Z[1], 92, 9); }
    if (f >= 96 && f < 178) {
      const hd = handZeichnen({ haltung: "greift", ansicht: "seite", an: "zeigefinger", x: tx + 112 * gr, y: ty - 40 * gr, g: .56, dreh: 235, strich: 6, vor: ["daumen"] }), schw = 4 * Math.sin(f * .5) * (f < 118 || f > 146 ? 1 : Math.exp(-(f - 118) / 8));
      o += hd.ganz + setz(tx, ty, linie("M52,-34L98,-62Q122,-60 116,-34L70,-6", 26) + linie("M52,-34L98,-62Q122,-60 116,-34L70,-6", 13, WEISS) + kreis(0, 0, 80, WEISS, 7) + kreis(0, 0, 63, "url(#p45k-r)", 5) + `<path d="${D(Array.from({ length: 16 }, (_, j) => [schw + 47 * Math.cos(j * PI2 / 16), 47 * Math.sin(j * PI2 / 16)]))}Z" fill="none" stroke="${INK}" stroke-width="3.5"/>`, 0, gr) + hd.vorn;
    }
    this.g.innerHTML = o;
  }
};

/* ---- 403 Daumen auf der Waage -------------------------------------------- */
const p45daumen = {
  n: 250,
  baue(svg) { this.g = buehne(svg, "p45w-r", ""); },
  zeige(f) {
    // Kamera wandert um die Waage: w = Winkel, x' = x cos w + z sin w, z zählt nach hinten
    const w = 50 * sanft(klemme((f - 62) / 52)) * Math.PI / 180, C = Math.cos(w), S = Math.sin(w), NEIG = .20, cx = mische(960, 880, sanft(klemme((f - 62) / 52))), P = (x, y, z) => [cx + x * C + z * S, 800 - y - (z * C - x * S) * NEIG];
    const quader = (x, y, z, a, h, b, rechts = "url(#p45w-r)", vorn = WEISS, oben = WEISS, st = 5) => (S > .01 ? form([P(x + a, y, z), P(x + a, y, z + b), P(x + a, y + h, z + b), P(x + a, y + h, z)], rechts, st) : "") + form([P(x, y + h, z), P(x + a, y + h, z), P(x + a, y + h, z + b), P(x, y + h, z + b)], oben, st) + form([P(x, y, z), P(x + a, y, z), P(x + a, y + h, z), P(x, y + h, z)], vorn, st);
    // Daumen drückt bis T, dann zieht er weg und die Waage kippt nach links
    const T = 158, kipp = f < T + 4 ? .4 * Math.sin(f * .16) * Math.exp(-f / 40) : 13 * (1 - Math.exp(-(f - T - 4) / 9) * Math.cos((f - T - 4) * .36)), k = -kipp * Math.PI / 180;
    const BAL = 520, ARM = 410, ende = s => [s * ARM * Math.cos(k), BAL + s * ARM * Math.sin(k) * -1], sl = ende(-1), sr = ende(1);
    // Bodenplatte unter Tisch und Stellwand
    const by = -364, HOCH = 278, PX = 590, PZ = 620, e4 = [[-860, -330], [980, -330], [980, 760], [-860, 760]]; let o = "";
    const ek = e4.map(([x, z]) => P(x, by, z)), kante = (a, b) => form([a, b, [b[0], b[1] + 24], [a[0], a[1] + 24]]); o += kante(ek[0], ek[1]) + (S > .01 ? kante(ek[1], ek[2]) : "") + form(ek);
    // Person hinter der Stellwand auf einem Podest, ihre Schulter liegt auf Höhe der Luke: von vorn ganz verdeckt, ihr Arm geht durch die Luke
    const g = 4.8, fuss = P(PX, by + HOCH, PZ), person = spiel(f, { wer: "monokel", x: fuss[0], y: fuss[1], g, blick: 315, ...MIENE.ruhig, mund: "schmunzeln", seh: [-.6, 0], arme: [{ winkel: [82, 4] }, {}] }, [[128, 7, { blick: 0, ...MIENE.staunt, seh: [0, 0] }], [T, 14, { arme: HAENGT }], [186, 10, { ...MIENE.sorge, augen: "punkt", seh: [.8, 0], arme: [{}, { zu: [fuss[0] + 15 * g, fuss[1] - 93 * g], hand: "offen" }] }]]);
    if (S > .05) o += quader(PX - 120, by, PZ - 120, 210, 138, 240, "url(#p45w-r)", INK) + quader(PX - 90, by + 138, PZ - 90, 180, HOCH - 138, 180, "url(#p45w-r)", INK) + stelle(person).svg;
    // Stellwand mit Luke
    const wx = -640, wb = 1330, wz = 300, wh = 660, loch = [338, 140, 136, 170];
    if (S > .01) o += form([P(wx + wb, by, wz), P(wx + wb, by, wz + 40), P(wx + wb, wh, wz + 40), P(wx + wb, wh, wz)], "url(#p45w-r)");
    const rand = [P(wx, by, wz), P(wx + wb, by, wz), P(wx + wb, wh, wz), P(wx, wh, wz)], lo = [P(loch[0], loch[1], wz), P(loch[0], loch[1] + loch[3], wz), P(loch[0] + loch[2], loch[1] + loch[3], wz), P(loch[0] + loch[2], loch[1], wz)];
    o += form(rand, PAPIER) + form(lo, INK) + [-197, 247].map(x => linie([P(x, by, wz), P(x, wh, wz)], 4)).join("");
    // Tisch
    o += [[-600, -230], [560, -230], [560, 190], [-600, 190]].map(([x, z]) => quader(x, -330, z, 34, 300, 34)).reverse().join("") + quader(-650, -34, -260, 1300, 34, 500);
    // Waage: Fuß, Säule
    o += quader(-130, 0, -90, 260, 34, 180) + quader(-24, 34, -24, 48, BAL - 20, 48);
    const schale = (e, s) => {
      const [x, y] = e, u = y - 400 + 40, b = 145, ecken4 = [[-b, -b], [b, -b], [b, b], [-b, b]].map(([a, c]) => [x + a, u + 14, c]); let q = "";
      q += ecken4.slice(2).map(c => linie([P(x, y, 0), P(...c)], 3.5)).join("") + quader(x - b, u, -b, 2 * b, 14, 2 * b);
      let l = "";
      if (s < 0) { l = [[-105, 40, 84, 70, 70], [0, 20, 100, 104, 80], [-60, -96, 104, 88, 80]].map(([a, c, br, h, t]) => { const m = P(x + a + br / 2, u + 14 + h + 16, c + t / 2); return quader(x + a, u + 14, c, br, h, t) + quader(x + a + br / 2 - 15, u + 14 + h, c + t / 2 - 15, 30, 22, 30, "url(#p45w-r)", WEISS, WEISS, 4); }).join(""); }
      else { l = quader(x - 98, u + 14, -84, 196, 262, 34); const d = [[-60, 66], [-20, 116], [20, 92], [60, 178]].map(([a, h]) => form([P(x + a - 14, u + 40, -84), P(x + a + 14, u + 40, -84), P(x + a + 14, u + 40 + h, -84), P(x + a - 14, u + 40 + h, -84)], INK, 2)).join(""); l += d + linie([P(x - 80, u + 38, -84), P(x + 80, u + 38, -84)], 5); }
      return { hinten: q, last: l, vorn: ecken4.slice(0, 2).map(c => linie([P(x, y, 0), P(...c)], 3.5)).join(""), u };
    };
    const li = schale(sl, -1), re = schale(sr, 1);
    // Die Hand kommt durch die Luke und liegt breit auf der Last
    let arm = "";
    if (S > .01 && f < T + 24) {
      const los = klemme((f - T) / 20), weg0 = los * los, d = P(sr[0] + 6, re.u + 14 + 26, mische(130, 44, klemme(S / .7))), a = P(loch[0] + 68, loch[1] + 84, wz), r = [d[0] - a[0], d[1] - a[1]], h = handZeichnen({ haltung: "flach", ansicht: [-62, 180, 0], an: "mitte", x: d[0] + 44 - r[0] * 2.4 * weg0, y: d[1] - r[1] * 2.4 * weg0 - 40 * Math.sin(Math.PI * Math.min(1, los * 1.5)) + (f < T ? 2 * Math.sin(f * .7) : 0), g: .3, dreh: Math.atan2(r[1], r[0]) * 180 / Math.PI + 90, strich: 5, arm: 1100 });
      const l = [P(-1400, -900, wz), P(-1400, 1500, wz), P(loch[0] + loch[2], 1500, wz), P(loch[0] + loch[2], -900, wz)];
      arm = `<clipPath id="p45w-c"><path d="${D(l)}Z"/></clipPath><g clip-path="url(#p45w-c)">${h.ganz}</g>`;
    }
    o += li.hinten + li.last + li.vorn;
    o += re.hinten + arm + re.last + re.vorn;
    // Balken, Skala und Zeiger vorn an der Säule
    const quer = (a, b, h) => form([P(a[0], a[1] - h, -30), P(b[0], b[1] - h, -30), P(b[0], b[1] + h, -30), P(a[0], a[1] + h, -30)], WEISS, 6);
    if (S > .01) o += form([P(sr[0], sr[1] - 15, -30), P(sr[0], sr[1] - 15, 30), P(sr[0], sr[1] + 15, 30), P(sr[0], sr[1] + 15, -30)], "url(#p45w-r)");
    o += form([P(sl[0], sl[1] + 15, -30), P(sr[0], sr[1] + 15, -30), P(sr[0], sr[1] + 15, 30), P(sl[0], sl[1] + 15, 30)], WEISS, 5) + quer(sl, sr, 15);
    const sk = a => { const q = a * Math.PI / 180; return r => P(r * Math.sin(q), BAL + r * Math.cos(q) * 1, -34); }, bog = []; for (let a = -34; a <= 34; a += 4) bog.push(sk(a)(168)); const bi = []; for (let a = 34; a >= -34; a -= 4) bi.push(sk(a)(118));
    o += form([...bog, ...bi], WEISS, 5) + [-24, -16, -8, 0, 8, 16, 24].map(a => linie([sk(a)(a ? 146 : 136), sk(a)(168)], a ? 4 : 9)).join("");
    const za = f < T + 4 ? kipp * 1.4 : -kipp * 1.9, sp = sk(za)(160), b1 = P(-11, BAL, -36), b2 = P(11, BAL, -36); o += form([b1, sp, b2], GRUEN, 5) + `<ellipse cx="${r1(P(0, BAL, -38)[0])}" cy="${r1(P(0, BAL, -38)[1])}" rx="${r1(20 * C)}" ry="20" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`;
    this.g.innerHTML = `<g transform="translate(184 92) scale(.8)">${o}</g>`;
  }
};

/* ---- 405 Thermometer am Ofen --------------------------------------------- */
const p45ofen = {
  n: 250,
  baue(svg) {
    // Kachelofen mit Rohr, Holzkorb und Feuerklappe; das Thermometer hängt gleich daneben
    let o = steg(40, 1850, 800, 985, 50);
    o += form("M196,236V-20H264V236Z", WEISS) + linie("M196,60H264M196,150H264", 5) + eck(66, 232, 330, 34, WEISS, 6) + eck(90, 266, 282, 560, WEISS, 6) + eck(66, 822, 330, 66, INK, 6);
    for (let y = 266, k = 0; y < 560; y += 98, k++) for (let x = 0; x < 3; x++) o += eck(90 + x * 94, y, 94, 98, (x + k) % 2 ? INK : WEISS, 4) + ((x + k) % 2 ? "" : linie(`M${137 + x * 94},${y + 26}l22,23l-22,23l-22,-23Z`, 3.5));
    o += eck(122, 590, 218, 190, WEISS, 7) + eck(146, 614, 170, 142, INK, 5);
    // Thermometer mit Skala
    o += linie("M560,128V170", 5) + eck(468, 168, 184, 540, WEISS, 7);
    const zahl = (t, y) => `<text x="616" y="${y + 13}" font-family="Space Mono" font-weight="700" font-size="38" text-anchor="middle">${t}</text>`;
    for (let t = 0; t <= 6; t++) o += linie(`M548,${600 - t * 62}h${t % 2 ? 18 : 30}`, t % 2 ? 4 : 6);
    o += zahl(0, 600) + zahl(10, 476) + zahl(20, 352) + zahl(30, 228) + `<path d="M500,618V214Q520,192 540,214V618A38,38 0 1,1 500,618Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`;
    this.g = buehne(svg, "p45o-r", o);
  },
  zeige(f) {
    const g = 1.55, Y = 900, AUF = 120; let o = "", vorn = "";
    // Feuer hinter der Klappe, drei Bilder je Wechsel; Wärme zieht zum Thermometer
    const t = Math.floor(f / 9), fl = [0, 1, 2, 3].map(i => { const x = 172 + i * 40, h = 58 + 52 * zufall(i * 5 + t * 3), n = 10 * (zufall(i + t) - .5); return form(`M${x - 22},752Q${x - 26},${r1(752 - h * .5)} ${r1(x + n)},${r1(752 - h)}Q${x + 26},${r1(752 - h * .5)} ${x + 22},752Z`, WEISS, 5); }).join("");
    o += fl + linie("M146,650H316M146,700H316", 7) + [330, 420, 510].map((y, i) => { const p = []; for (let k = 0; k <= 10; k++) p.push([404 + k * 5, y + 9 * Math.sin(k * .9 - f * .22 + i)]); return linie(kurve(p), 5); }).join("");
    // Säule steht bei dreißig, zittert kaum merklich
    const s = 230 + 2 * Math.sin(f * .3); o += `<path d="M510,626V${r1(s)}H530V626A28,28 0 1,1 510,626Z" fill="${GRUEN}" stroke="${INK}" stroke-width="4"/>`;
    // Fenster: draußen Schnee; die Flügel schlagen auf
    const [X0, X1, Y0, Y1] = [1290, 1760, 170, 690], auf = f < AUF ? 0 : Math.min(1, fall(f, AUF, 9, .06)), tief = Math.min(1, Math.max(0, (f - AUF) / 60));
    const flocke = (x, y, r, w) => setz(x, y, `<path d="M${-r},${-r}H${r}V${r}H${-r}Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>`, w); let sch = "";
    for (let i = 0; i < 44; i++) { const v = 4.5 + 3 * zufall(i), y = Y0 + ((zufall(i + 90) * 560 + f * v) % 560) - 20, x = X0 + zufall(i + 200) * 470 + 14 * Math.sin(f * .07 + i); sch += flocke(x, y, 6 + 6 * zufall(i + 40), 45 * zufall(i) + f * 2); }
    o += `<defs><clipPath id="p45o-c"><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}"/></clipPath></defs><g clip-path="url(#p45o-c)"><rect x="${X0}" y="${Y0}" width="470" height="520" fill="url(#p45o-r)"/>` +
      form("M1280,600Q1400,540 1530,590T1770,560V700H1280Z", WEISS, 5) + linie("M1380,566V470M1660,560V430", 7) + form("M1316,520L1380,390L1444,520Z", WEISS, 5) + form("M1590,490L1660,340L1730,490Z", WEISS, 5) + sch + "</g>" + `<rect x="${X0}" y="${Y0}" width="470" height="520" fill="none" stroke="${INK}" stroke-width="8"/>`;
    const fluegel = (x, dir) => { // Drehung um die Außenkante, nach innen (zum Betrachter)
      const w = auf * 112 * Math.PI / 180, b = 235 * Math.cos(w) * dir, d = 60 * Math.sin(w), Q = (u, v) => [x + b * u, mische(Y0 - d * u, Y1 + d * u, v)];
      const ra = (u0, v0, u1, v1) => [Q(u0, v0), Q(u1, v0), Q(u1, v1), Q(u0, v1)];
      return `<path d="${D(ra(0, 0, 1, 1))}Z${[[.1, .05, .9, .47], [.1, .53, .9, .95]].map(q => D(ra(...q)) + "Z").join("")}" fill-rule="evenodd" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + (auf < .1 ? linie([Q(.94, .5), Q(.94, .56)], 9) : "");
    };
    const fen = fluegel(X0, 1) + fluegel(X1, -1);
    const bank = eck(1262, 690, 526, 26, WEISS, 6), hauf = f > AUF + 8 ? form(kurve([[1280, 692], [1360, 692 - 34 * tief], [1480, 692 - 46 * tief], [1620, 692 - 30 * tief], [1770, 692]]), WEISS, 5) : "";
    // Figur: liest ab, schwitzt, nimmt den Hut vom Haken, geht zum Fenster, öffnet; der Wind schiebt sie zwei Schritte zurück
    const G = 4.65, x0 = 830, x1 = 1190, x2 = 1090, kopfY = Y - 81.4 * G, HAKEN = [1050, 440], auflegen = [-1, 1].map(s => ({ zu: [x0 + s * 21 * G, kopfY - 6 * G], hand: "offen", lage: "vorn" })), FL = x => [{ zu: [x + 27 * G, Y - 62 * G], hand: "offen" }, { zu: [x + 30 * G, Y - 66 * G], hand: "offen" }], ARMVER = x => [{ zu: [x + 9 * G, Y - 43 * G], hand: "faust", lage: "kreuzt" }, { zu: [x - 9 * G, Y - 47 * G], hand: "faust", lage: "kreuzt" }];
    const zit = f >= 178 ? 1.3 * Math.sin(f * 2.1) : 0, p = spiel(f, { x: x0, y: Y, g: G, blick: 270, ...MIENE.ruhig, arme: HAENGT }, [[10, 9, { mund: "froh", brauen: "hoch", arme: [{}, { zu: [x0 - 30 * G, Y - 74 * G], hand: "zeigen" }] }], [28, 9, { blick: 0, mund: "o", brauen: "sorge", augen: "halb", arme: [{}, { zu: [x0 + 15 * G, Y - 93 * G], hand: "offen" }] }],
      [42, 8, { augen: "punkt", brauen: undefined, mund: "froh", seh: [.7, -.5], arme: [{}, { zu: [HAKEN[0] - 132, HAKEN[1] + 16], hand: "faust" }] }], [52, 9, { seh: [0, 0], augen: "froh", arme: auflegen }], [66, 7, { arme: HAENGT, augen: "punkt", mund: "laecheln" }], [75, "geh", x1, { dauer: 32 }],
      [107, 8, { mund: "froh", arme: FL(x1) }], [AUF + 3, 7, { lehne: -13, augen: "kneifen", brauen: "sorge", mund: "welle" }], [140, "geh", x2, { dauer: 22, fest: 90, arme: FL(0).map((_, i) => ({ winkel: [96 - 14 * i, 14], hand: "offen" })) }], [170, 10, { blick: 0, lehne: 0, ...MIENE.sorge, arme: ARMVER(x2) }], [214, 9, { blick: 315, brauen: "skeptisch", mund: "schief", augen: "punkt" }]]);
    p.x += 0; if (zit) p.kopf = { dx: zit * .5 };
    // Schnee, der hereinweht: waagerecht, wird langsamer; auf Hut und Boden bleibt er liegen
    if (f >= AUF + 4) {
      const st = f < 176 ? 1 : Math.max(.25, 1 - (f - 176) / 40);
      for (let i = 0; i < 64; i++) { if (zufall(i + 7) > st) continue; const p = 26 + 26 * zufall(i), u = ((f - AUF - 4 + p * zufall(i + 11)) % p) / p, ab = f - AUF - 4 - u * p; if (ab < -.01) continue; const y0 = Y0 + 40 + 440 * zufall(i + 31), weit = 420 + 560 * zufall(i + 51); (zufall(i + 3) > .5 ? 0 : 1) ? vorn += flocke(1500 - weit * u * 1.15, y0 + 330 * u * u * (.5 + zufall(i)) + 16 * Math.sin(u * 9 + i), 7 + 7 * zufall(i + 71), f * 6 + i * 40) : o += ""; if (zufall(i + 3) > .5) o += flocke(1500 - weit * u, y0 + 300 * u * u + 16 * Math.sin(u * 9 + i), 6 + 5 * zufall(i + 71), f * 6 + i * 40); }
    }
    const lage = klemme((f - AUF - 24) / 60);
    if (lage > 0) vorn += form(kurve([[1180, 984], [1280, 984 - 34 * lage], [1420, 984 - 80 * lage], [1560, 984 - 66 * lage], [1700, 984 - 74 * lage], [1810, 984 - 40 * lage], [1880, 984]]) + "Z", WEISS, 5);
    o += (f < AUF + 5 ? fen : "") + bank + hauf + (f >= AUF + 5 ? fen : "");
    // Strohhut: erst am Haken, dann in der Hand, dann auf dem Kopf
    o += eck(HAKEN[0] - 60, HAKEN[1] - 34, 120, 26) + [-34, 0, 34].map(d => linie(`M${HAKEN[0] + d},${HAKEN[1] - 21}v14`, 13) + linie(`M${HAKEN[0] + d},${HAKEN[1] - 21}v14`, 5, WEISS)).join("");
    const hut = (x, y, w = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${r1(G / 3 * 100) / 100})">${KOPF.strohhut[0].join("")}</g>`, dx = 17 * G, fk = stelle({ ...p, ding: "@@" });
    if (f < 50) o += stelle(p).svg + hut(HAKEN[0] + 4, HAKEN[1] + dx + 12);
    else if (f < 62) { const u = sanft(klemme((f - 50) / 11)); o += stelle(p).svg + hut(mische(HAKEN[0] + 4, fk.kopf[0], u), mische(HAKEN[1] + dx + 12, fk.kopf[1], u) - 70 * Math.sin(Math.PI * u), 0); }
    else o += stelle({ ...p, wer: "strohhut" }).svg;
    // Schweißtropfen vor dem Ofen
    if (f >= 28 && f < 50) for (const [a, b, c] of [[-1, 0, 0], [1, 5, 0], [-1, 11, 14]]) { const u = (f - 28 - b) / 11; if (u > 0 && u < 1) vorn += setz(x0 + a * (80 + 46 * u), Y - 440 + c + 60 * u * u, form("M0,-15Q11,2 0,9Q-11,2 0,-15Z", WEISS, 4.5), a * -20); }
    this.g.innerHTML = o + vorn;
  }
};

/* Kamera auf dem Stativ (Blick nach links), Blitz ohne Aufhellen des Bildes und Baum: Gruppenfoto 421 und 972 */
const fotokamera = (x, y, druck = 0) => setz(x, y, linie("M0,60L-92,400M0,60L96,400M0,60L10,384", 15) + linie("M0,60L-92,400M0,60L96,400M0,60L10,384", 5, WEISS) + eck(-26, 50, 52, 30, INK) + eck(-70, -66, 140, 122, INK, 6) + linie("M-58,-30H58M-58,20H58", 3.5, WEISS) + eck(-112, -44, 44, 78, WEISS, 6) + eck(-134, -52, 24, 94, INK, 3) + eck(-34, -108, 68, 42, INK, 5) + eck(-22, -98, 44, 22, WEISS, 3) + eck(28, -82 + druck, 26, 16 - druck, INK, 2) + eck(70, -34, 18, 40, WEISS, 5));
const blitz = (b, KX) => { if (b < 0 || b >= 12) return ""; let d = ""; for (let j = 0; j < 13; j++) { const a = Math.PI * (.52 + .96 * j / 12) , q = 70 + b * 24, l = (j % 2 ? 90 : 170) * (1 - b / 12); d += D([[KX - 20 + q * Math.cos(a), 430 + q * Math.sin(a)], [KX - 20 + (q + l) * Math.cos(a), 430 + (q + l) * Math.sin(a)]]); } return linie(d, 9) + (b < 7 ? setz(KX - 34, 432, form(Array.from({ length: 16 }, (_, j) => { const r = (j % 2 ? 32 : 78) * (1 - b / 9), a = j * PI2 / 16; return [r * Math.cos(a), r * Math.sin(a)]; }), WEISS, 6)) : ""); };
const baum = (x, y, g) => setz(x, y, linie("M0,0V-190", 24) + linie("M0,0V-190", 13, WEISS) + form(kurve([[-120, -190], [-150, -290], [-70, -400], [50, -410], [140, -310], [116, -200], [0, -160]], 1), WEISS, 6) + linie("M-60,-270q24,-26 50,-6M20,-330q26,-18 46,6M10,-230q24,-18 46,0", 4), 0, g);

/* ---- 421 Gruppenfoto ----------------------------------------------------- */
const p45gruppe = {
  n: 250,
  baue(svg) {
    this.hinten = baum(120, 800, 1.15) + eck(396, 660, 350, 20) + eck(396, 610, 350, 20) + linie("M430,680V780M712,680V780", 9);
    this.g = buehne(svg, "p45g-r", steg(40, 1880, 750, 1000, 60) + this.hinten + linie("M1130,830h120M60,960h150M960,970h170M1640,960h160", 4));
  },
  zeige(f) {
    const Y = 905, XA = 300, XC = 575, XB = 850, KX = 1330, KLICK = 112; let o = "", vorn = "";
        // Zeichen am Boden: hier stand jemand
    const kreuz = (farbe, w = 13) => linie("M-46,-17L46,17M46,-17L-46,17", w + 9) + linie("M-46,-17L46,17M46,-17L-46,17", w, farbe);
    o += setz(XC, 912, kreuz(WEISS, 11));
    const G = 4.5, winkt = [{}, { winkel: [128, 34 + 14 * Math.sin(f * .3)], hand: "offen" }], froh = { ...MIENE.ruhig, mund: "froh" };
    o += stelle(spiel(f, { wer: "vollbart", x: XA, y: Y - 6, g: 4.7, ...froh, augen: "froh", arme: HAENGT, saat: 2 }, [[34, 9, { blick: 45, arme: HAENGT, ...MIENE.ruhig }], [84, 9, { blick: 45, ...froh, arme: [{}, { winkel: [124, 30 + 12 * Math.sin(f * .3)], hand: "offen" }] }]])).svg;
    const B = stelle(spiel(f, { wer: "afro", x: XB, y: Y, g: G, ...froh, arme: winkt, saat: 3 }, [[38, 9, { blick: 45, arme: HAENGT, ...MIENE.ruhig }], [88, 9, { ...froh, arme: winkt }]])).svg;
    const FX = 1485, foto = spiel(f, { wer: "schirmmuetze", x: XC, y: Y, g: G, ...froh, arme: HAENGT }, [[14, 9, { blick: 45, mund: "o", brauen: "hoch", arme: [{}, { winkel: [140, 20], hand: "zeigen" }] }], [27, 5, { arme: HAENGT, mund: "froh", brauen: undefined }], [32, "geh", FX, { dauer: 58, schritt: 24 }], [90, 9, { blick: 270 }],
      [100, 8, { lehne: 3, mund: "gepresst", seh: [.3, .8], kopf: { neig: 6 }, arme: [{}, { zu: [KX + 62, 690 + (f >= KLICK && f < KLICK + 5 ? 7 : 0)], hand: "faust", haelt: true }] }], [120, 9, { lehne: 0, mund: "froh", seh: [0, 0], kopf: { neig: 0 }, arme: HAENGT }], [150, 9, { ...MIENE.staunt, arme: [{}, { zu: [FX - 13 * G, Y - 68 * G], hand: "faust" }] }], [186, 9, { blick: 315, ...MIENE.sorge, mund: "runter", kopf: { neig: 7 }, arme: HAENGT }]]);
    const x = foto.x, ph = stelle(foto).svg;
    // Kamera auf dem Stativ, von der Seite, Blick nach links
    const druck = f >= KLICK && f < KLICK + 5 ? 5 : 0, kam = (dx, dy) => fotokamera(KX + dx, 520 + dy, druck);
    const ruettelt = klingt(f, KLICK, 5, 4, 1.6);
    // Drahtauslöser: hängt an der Kamera, die Person drückt ihn in der Hand
    const draht = linie(`M${KX + 24},566Q${KX + 22},640 ${KX + 58},${r1(682 + druck)}`, 5) + setz(KX + 60, 692 + druck, eck(-8, -17, 16, 34, INK, 3), -30);
    // Reihenfolge: hinter der Kamera geht die Person vorbei
    o += B + (f < 88 && x > KX - 120 ? ph + kam(0, 0) + draht : f < 88 ? ph + kam(0, 0) + draht : kam(ruettelt, 0) + (f >= 100 && f < 124 ? stelle({ ...foto, ding: draht }).svg : draht + ph));
    // Blitz: Strahlen vom Aufsatz, kein Aufhellen des Bildes
    const b = f - KLICK; vorn += blitz(b, KX);
    // Foto: kommt vorn aus der Kamera, wächst, dreht sich um
    if (f >= 122) {
      const u = sanft(klemme((f - 122) / 26)), dreh = klemme((f - 132) / 18), cos = Math.cos(Math.PI * (1 - sanft(dreh))), gr = mische(.12, 1, u), px = mische(KX - 150, 640, u), py = mische(540, 492, u) - 60 * Math.sin(Math.PI * u), win = mische(-30, -3, u), wackel = klingt(f, 148, 2.2, 6, .7);
      const innen = cos < 0 ? eck(-560, -400, 1120, 800, WEISS, 7) + eck(-500, -340, 1000, 680, "url(#p45g-r)", 4) :
        eck(-560, -400, 1120, 800, WEISS, 7) + `<clipPath id="p45g-c"><rect x="-512" y="-352" width="1024" height="610"/></clipPath><g clip-path="url(#p45g-c)"><rect x="-512" y="-352" width="1024" height="610" fill="${PAPIER}"/><g transform="translate(-592 -654) scale(1.03)">${steg(40, 1880, 750, 1000, 60)}${this.hinten}<g transform="translate(575 846) scale(1.5)">${kreuz(GRUEN)}</g>${stelle({ wer: "vollbart", x: XA - 16, y: 850, g: 4.85, ...froh, augen: "froh", arme: HAENGT }).svg}${stelle({ wer: "afro", x: XB + 16, y: 850, g: 4.7, ...froh, arme: [{}, { winkel: [128, 34], hand: "offen" }] }).svg}</g></g>` + eck(-512, -352, 1024, 610, "none", 5);
      vorn += `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(win + wackel)}) scale(${Math.round(gr * Math.max(.03, Math.abs(cos)) * 1000) / 1000} ${Math.round(gr * 1000) / 1000})">${innen}</g>`;
    }
    this.g.innerHTML = o + vorn;
  }
};

/* ---- 972 Gruppenfoto, einen Schritt daneben -------------------------------
   Zwei stehen für das Foto bereit, die Kamera zählt selbst herunter. Eine dritte Person steht einen Schritt daneben: Sie rückt auf, ist sich nicht sicher und geht wieder zurück. */
const p45daneben = {
  n: 246,
  baue(svg) { this.g = buehne(svg, "p45i-r", steg(40, 1880, 750, 1000, 60) + baum(120, 800, 1.1) + linie("M1230,840h120M60,960h150M960,970h170M1690,960h130", 4)); },
  zeige(f) {
    const Y = 905, KX = 1600, KLICK = 176, froh = { ...MIENE.ruhig, mund: "froh" }, winkt = [{ winkel: [128, 34 + 14 * Math.sin(f * .3)], hand: "offen" }, {}];
    const A = spiel(f, { wer: "kopftuch", x: 480, y: Y - 6, g: 4.6, blick: 0, ...froh, arme: HAENGT, saat: 2 }, [[12, 9, { arme: winkt }], [104, 9, { arme: HAENGT, seh: [.6, 0] }], [140, 9, { arme: winkt, seh: [0, 0], augen: "froh" }]]);
    const B = spiel(f, { wer: "halbglatze", x: 750, y: Y, g: 4.7, blick: 0, ...froh, arme: HAENGT, saat: 5 }, [[4, 10, { arme: hueften(750, Y, 4.7) }], [100, 9, { blick: 45, ...MIENE.ruhig }], [142, 9, { blick: 0, ...froh }]]);
    const auf = [{ winkel: [38, 132], hand: "zeigen" }, {}];
    const C = spiel(f, { wer: "bob-mit-pony", x: 1170, y: Y, g: 4.5, blick: 0, ...MIENE.ruhig, mund: "klein", arme: HAENGT, saat: 3 }, [[16, 10, { blick: 315, seh: [-.5, 0], brauen: "hoch" }], [44, "geh", 1040, { dauer: 26, schritt: 16 }], [74, 10, { blick: 20, mund: "laecheln", seh: [0, 0], brauen: undefined }],
      [96, 9, { blick: 325, arme: auf, brauen: "hoch", mund: "o", seh: [-.5, 0] }], [122, 9, { blick: 45, arme: HAENGT, mund: "schief", brauen: "sorge", seh: [.4, 0] }], [134, "geh", 1170, { dauer: 26, schritt: 16 }], [166, 9, { blick: 325, seh: [-.6, .1], mund: "klein", brauen: "sorge" }], [198, 9, { blick: 10, seh: [0, 0], mund: "schief", arme: ZUCKT }], [222, 10, { arme: HAENGT }]]);
    // Selbstauslöser: Lampe an der Kamera blinkt immer schneller, dann der Blitz
    const zaehlt = f < KLICK && f >= 30, an = zaehlt && (f < 90 ? f % 20 < 8 : f < 140 ? f % 12 < 6 : f % 6 < 3), lampe = kreis(KX - 90, 440, 12, an ? GRUEN : WEISS, 4) + (an ? linie(`M${KX - 116},440h-26M${KX - 110},422l-20,-16M${KX - 110},458l-20,16`, 5) : "");
    this.g.innerHTML = stelle(A).svg + stelle(B).svg + stelle(C).svg + fotokamera(KX + klingt(f, KLICK, 5, 4, 1.6), 520, f >= KLICK && f < KLICK + 5 ? 5 : 0) + lampe + blitz(f - KLICK, KX);
  }
};

/* ---- 973 Gruppenfoto, es wird eng -----------------------------------------
   Vor einer Halle stellt sich eine Person im Sucher auf. Neben ihr landen ein Belegungsplan, eine Mitgliederliste und eine Kasse mit Beiträgen; am Ende passt sie gerade noch ins Bild. */
const p45eng = {
  n: 236,
  baue(svg) {
    const halle = eck(330, 330, 1260, 440) + eck(290, 286, 1340, 52, WEISS, 6) + Array.from({ length: 9 }, (_, i) => eck(372 + i * 132, 372, 118, 74, "url(#p45j-r)", 4)).join("") + eck(840, 520, 116, 250, INK) + eck(964, 520, 116, 250, INK) + linie("M936,640v40M984,640v40", 6, WEISS) + eck(806, 484, 308, 30);
    this.g = buehne(svg, "p45j-r", steg(40, 1880, 770, 1000, 60) + halle + linie("M90,950h150M1650,930h140M300,850h90", 4));
    for (const q of [...svg.children].filter(q => q.tagName === "g")) q.setAttribute("transform", "translate(-192 -142) scale(1.2)");
  },
  zeige(f) {
    const Y = 906, X = 960, G = 5, L = [46, 92, 138], froh = { ...MIENE.ruhig, mund: "froh" };
    // Landen: von oben, kurz nachfedern
    const h = i => -900 * (1 - fall(f, L[i] - 12, 12, .05)), da = i => f >= L[i] - 12, ruck = i => f >= L[i] ? Math.exp(-(f - L[i]) / 5) * Math.sin((f - L[i]) * .9) : 0, staub = (i, x0, x1, y) => { const n = f - L[i]; return n < 0 || n > 8 ? "" : linie(`M${r1(x0 - 14 - 5 * n)},${y - 6}l${-26 + 2 * n},-12M${r1(x0 - 10 - 5 * n)},${y + 12}h${-32 + 2 * n}M${r1(x1 + 14 + 5 * n)},${y - 6}l${26 - 2 * n},-12M${r1(x1 + 10 + 5 * n)},${y + 12}h${32 - 2 * n}`, 6); };
    // Belegungsplan auf Füßen: Wochenraster, manche Felder belegt
    const voll = [[0, 0, 2], [1, 1, 1], [2, 0, 1], [2, 2, 2], [3, 1, 2], [4, 0, 1], [4, 3, 1], [1, 3, 1]], plan = linie("M-84,-20V96M84,-20V96", 18) + linie("M-84,-20V92M84,-20V92", 7, WEISS) + eck(-150, -330, 300, 330, WEISS, 6) + eck(-150, -330, 300, 44, INK, 6) + voll.map(([s, z, n]) => eck(-130 + s * 52, -270 + z * 62, 52, 62 * n, "url(#p45j-r)", 3)).join("") + linie("M-130,-270H130V-22H-130ZM-78,-270V-22M-26,-270V-22M26,-270V-22M78,-270V-22M-130,-208H130M-130,-146H130M-130,-84H130", 3);
    // Mitgliederliste: langer Bogen mit Köpfen und Zeilen, unten aufgerollt
    const liste = eck(-122, -500, 244, 478, WEISS, 6) + eck(-60, -522, 120, 42, INK, 5) + Array.from({ length: 7 }, (_, i) => kreis(-84, -440 + i * 60, 14, WEISS, 4) + `<path d="M-106,${-406 + i * 60}q0,-17 22,-17t22,17Z" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>` + linie(`M-42,${-444 + i * 60}H${[92, 64, 84, 50, 96, 72, 88][i]}M-42,${-422 + i * 60}H${[40, 20, 56, 30, 24, 60, 36][i]}`, 4)).join("") + `<path d="M-128,-34H128V2H-128Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>` + linie("M-108,-16H88", 3);
    // Beiträge: Kasse mit Schlitz, davor und darauf Bündel
    const bund = (x, y, b = 118) => eck(x, y, b, 30, WEISS, 5) + eck(x + b / 2 - 13, y, 26, 30, INK, 3) + linie(`M${x + 8},${y + 11}h${b / 2 - 28}M${x + 8},${y + 20}h${b / 2 - 28}`, 2.5), kasse = eck(-140, -112, 280, 112, INK, 6) + linie("M-126,-74H126", 3.5, WEISS) + eck(-30, -96, 60, 12, WEISS, 0) + eck(-20, -56, 40, 32, WEISS, 0) + linie("M0,-46v12", 6) + bund(-128, -142) + bund(4, -142) + bund(-62, -172);
    const P = spiel(f, { wer: "bob-mit-pony", x: X, y: Y, g: G, ...froh, arme: HAENGT, saat: 3 }, [[8, 9, { arme: hueften(X, Y, G) }], [L[0] - 9, 7, { arme: HAENGT, blick: 330, seh: [-.6, -.4], ...MIENE.staunt }], [L[0] + 16, 10, { blick: 0, seh: [0, 0], ...froh }], [L[1] - 9, 7, { blick: 30, seh: [.6, -.5], ...MIENE.staunt }], [L[1] + 16, 10, { blick: 0, seh: [0, 0], ...froh, brauen: "sorge" }],
      [L[2] - 9, 7, { seh: [0, .9], ...MIENE.staunt }], [L[2] + 16, 10, { seh: [0, 0], mund: "gepresst", brauen: "sorge" }], [L[2] + 34, 12, { ...froh, brauen: undefined, arme: [{}, { winkel: [138, 26 + 14 * Math.sin(Math.min(f, 222) * .32)], hand: "offen" }] }]]);
    P.lehne = (P.lehne || 0) + 5 * ruck(0) - 5 * ruck(1);
    let o = da(0) ? setz(X - 208, Y - 86 + h(0), plan, 2 * ruck(0)) + staub(0, X - 300, X - 116, Y + 6) : "";
    o += da(1) ? setz(X + 190, Y + 14 + h(1), liste, 1.5 * ruck(1)) + staub(1, X + 62, X + 318, Y + 12) : "";
    o += stelle(P).svg + (da(2) ? setz(X, Y + 62 + h(2), kasse) + staub(2, X - 140, X + 140, Y + 58) : "");
    // Sucher: vier Winkel, die beim Scharfstellen kurz enger werden
    const z = 1 - .03 * Math.max(0, Math.sin(Math.PI * klemme((f - 194) / 16))), bx = 400 * z, by = 392 * z, my = 590, w = 90, ecke = (sx, sy) => `M${r1(X + sx * bx)},${r1(my + sy * (by - w))}V${r1(my + sy * by)}H${r1(X + sx * (bx - w))}`, d = ecke(-1, -1) + ecke(1, -1) + ecke(-1, 1) + ecke(1, 1);
    o += linie(d, 17, WEISS) + linie(d, 9) + (f >= 206 ? setz(X + bx - 40, my - by + 46, eck(-22, -22, 44, 44, GRUEN, 5) + linie("M-10,0l7,8l14,-16", 6)) : "");
    this.g.innerHTML = o;
  }
};

Object.assign(EFFEKTE, { p45zielscheibe, p45scheibe, p45laternen, p45fernglas, p45sehtest, p45laterne, p45muetze, p45schuh, p45karte, p45daumen, p45ofen, p45gruppe, p45daneben, p45eng });
}
