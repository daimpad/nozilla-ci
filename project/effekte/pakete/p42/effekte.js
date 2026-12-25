/* Metaphern, Paket 42: Baustelle und Werkstatt (315, 359, 362, 407, 416, 417, 418, 419, 452, 462). Bühne von vorn. */
"use strict";
{
/* ---- Figurenbilder ------------------------------------------------------
   SPUR[kürzel][name][i] liegt gepackt vor (figuren_griff.py), hier wieder als SVG, Fußpunkt bei (0, 0).
   MASS[kürzel][name][i] nennt die Griffpunkte beider Hände: Damit sitzt jedes Werkzeug in der Faust. */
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
const nummer = (k, name, i) => Math.min(Math.max(Math.floor(i), 0), SPUR[k][name].length - 1);
function figur(k, name, i = 0) {
  const j = nummer(k, name, i), s = k + "/" + name + j;
  if (!fertig.has(s)) fertig.set(s, SPUR[k][name][j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`));
  return fertig.get(s);
}
/* Ablauf einer Figur: Liste [ab, name, erstes Bild, Bilder je Schritt (negativ: rückwärts), Schleife] */
function haltung(plan, f) {
  let p = plan[0]; for (const q of plan) if (f >= q[0]) p = q;
  let i = (p[2] || 0) + (p[3] ? (f - p[0]) / p[3] : 0); if (p[4]) i = ((i % p[4]) + p[4]) % p[4];
  return [p[1], i];
}
/* Eine Person mit Fußpunkt x, y; sp = -1 spiegelt. hand: Griffpunkte [links, rechts] im Bild */
const mensch = (k, [n, i], x, y, sp = 1, dreh = 0) => `<g transform="translate(${r1(x)} ${r1(y)})${dreh ? ` rotate(${r1(dreh)})` : ""}${sp < 0 ? " scale(-1 1)" : ""}">${figur(k, n, i)}</g>`;
const hand = (k, [n, i], x, y, sp = 1) => MASS[k][n][nummer(k, n, i)].map(q => [x + sp * q[0], y + q[1], q[2]]);
const SCHRITT = 40.73 * 1.44;                                   // Weg eines Doppelschritts, mal Maß
const tritt = (weit, tot) => (((weit / (SCHRITT * tot)) % 1 + 1) % 1) * 12;

/* ---- Striche und Flächen ------------------------------------------------ */
const setze = (g, svg) => { if (g.p42 !== svg) { g.p42 = svg; g.innerHTML = svg; } };
const R = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(b, 0))}" height="${r1(Math.max(h, 0))}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const S = (d, w = 5, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const V = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const D = (d, fill = WEISS, w = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const K = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const G = (x, y, svg, w = 0, g = 1) => `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}${g !== 1 ? ` scale(${Math.round(g * 1000) / 1000})` : ""}">${svg}</g>`;
/* Stange mit Tintenrand von a nach b */
const stange = (a, b, w = 14, farbe = WEISS) => { const d = `M${ecken([a])}L${ecken([b])}`; return `<path d="${d}" stroke="${INK}" stroke-width="${w + 9}" stroke-linecap="butt"/>` + `<path d="${d}" stroke="${farbe}" stroke-width="${w}"/>`; };
const haken = (x, y, g, w = 8) => S(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
/* Kurze Striche rund um eine Stelle */
const strahlen = (x, y, a, b, n, w0 = 0, w1 = PI2, w = 6) => S([...Array(n)].map((_, i) => { const q = w0 + (w1 - w0) * i / (w1 - w0 > 6.2 ? n : Math.max(n - 1, 1)); return `M${r1(x + a * Math.cos(q))},${r1(y + a * Math.sin(q))}L${r1(x + b * Math.cos(q))},${r1(y + b * Math.sin(q))}`; }).join(""), w);
const treffer = (f, ab, x, y, a = 26, b = 62, n = 5, w0 = -Math.PI, w1 = 0) => f >= ab && f < ab + 5 ? strahlen(x, y, a + (f - ab) * 5, b + (f - ab) * 7, n, w0, w1) : "";
const RP = "url(#p42-r)", grund = `<defs>${RASTER("p42-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`;
/* Boden: Linie über die ganze Breite, darunter wenige kurze Striche */
const boden = (y, von = -200, bis = 2120, keim = 0) => S(`M${von},${y}H${bis}` + [...Array(Math.round((bis - von) / 170))].map((_, i) => { const x = von + 170 * i + 90 * zufall(i + keim); return `M${r1(x)},${r1(y + 34 + 60 * zufall(i * 3 + keim))}h${r1(24 + 36 * zufall(i * 7 + keim))}`; }).join(""), 5);
/* Beschleunigter Fall mit zweimaligem Nachfedern: 0 bis 1 */
function fall(f, ab, n) { const t = (f - ab) / n; if (t <= 0) return 0; if (t < 1) return t * t; const q = [[1, .5, .06], [1.5, .3, .02]]; for (const [a, d, h] of q) if (t < a + d) { const u = (t - a) / d; return 1 - 4 * h * u * (1 - u); } return 1; }
const feder = (f, ab, n = 14) => f < ab ? 0 : Math.exp(-(f - ab) / (n / 2.5)) * Math.sin((f - ab) * PI2 / n);
/* Brocken im Flug: Beginn ab, Ort, Geschwindigkeit je Bild, liegt auf Höhe y1 */
function flug(f, ab, x, y, vx, vy, y1, g = 1.1) {
  const t = f - ab; if (t < 0) return null;
  const te = (-vy + Math.sqrt(Math.max(vy * vy + 2 * g * (y1 - y), 0))) / g, u = Math.min(t, te);
  return [x + vx * u, y + vy * u + g * u * u / 2, u * vx * 2.2, t >= te];
}
const brocken = (r, keim) => [...Array(5)].map((_, i) => { const w = PI2 * i / 5 + zufall(keim + i) * .8; return [r * (0.7 + .5 * zufall(keim * 3 + i)) * Math.cos(w), r * (0.7 + .5 * zufall(keim * 5 + i)) * Math.sin(w)]; });
const spreu = (f, ab, x, y, n, y1, keim, weit = 8, hoch = 13, r = 13, bleibt = true) => [...Array(n)].map((_, i) => {
  const z = q => zufall(keim * 17 + i * 5 + q), p = flug(f, ab, x, y, (z(1) - .5) * 2 * weit, -hoch * (.3 + .7 * z(2)), y1 - 5 + 6 * z(4));
  return p && (bleibt || !p[3]) ? G(p[0], p[1], V(brocken(r * (.6 + .8 * z(3)), keim + i), WEISS, 4), p[2]) : "";
}).join("");
const eigen = zeichne => ({ baue(svg) { svg.innerHTML = grund; this.g = svg.lastElementChild; }, zeige(f) { setze(this.g, zeichne(f)); } });

/* ---- 315 Zelt statt Haus ------------------------------------------------
   Drinnen wird gearbeitet, freitags kommt jemand und holt die Stange. Beim zweiten Mal kommt Beton, und es wird ein Haus. */
const zelttuch = (p, offen) => {                                // Dach: linke Traufe, Spitze, rechte Traufe; offen: Vorhänge
  const [a, b, c] = p; return D(`M${ecken([a])}Q${ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 34]])} ${ecken([b])}Q${ecken([[(b[0] + c[0]) / 2, (b[1] + c[1]) / 2 + 34]])} ${ecken([c])}` + [...Array(8)].map((_, i) => { const u = 1 - (i + 1) / 8, m = 1 - (i + .5) / 8, q = v => [mische(a[0], c[0], v), mische(a[1], c[1], v)]; const [mx, my] = q(m), [x, y] = q(u); return `Q${r1(mx)},${r1(my + 62)} ${r1(x)},${r1(y)}`; }).join("") + "Z") +
    S(`M${ecken([b])}L${ecken([[mische(a[0], c[0], .33), mische(a[1], c[1], .33) + 4]])}M${ecken([b])}L${ecken([[mische(a[0], c[0], .67), mische(a[1], c[1], .67) + 4]])}`, 4);
};
const p42zelt = { n: 288, ...eigen(f => {
  const Y = 880, A = "p42-zelt-a", B = "p42-zelt-b";
  let s = "";
  // Kalender: fünf Felder, freitags ist das letzte voll
  const tag = f < 14 ? 3 : f < 30 ? 4 : f < 124 ? 5 : f < 132 ? 0 : Math.min(Math.floor((f - 132) / 7) + 1, 5), k0 = f < 130 && f > 122 ? (f - 122) * 40 : 0;
  s += stange([1660, Y], [1660, 330], 16) + R(1452, 130, 416, 200, WEISS, 6) + S("M1452,184H1868M1520,112v36M1800,112v36", 6);
  for (let i = 0; i < 5; i++) s += R(1474 + i * 76, 214, 64, 82, i === 4 ? RP : WEISS, i === 4 ? 6 : 4) + (i < tag ? S(`M${1486 + i * 76},232l40,46m0,-46l-40,46`, 7) : "");
  // Platte: der Beton läuft von rechts nach links in den Boden
  const fl = anteil(f, 190, 26), hart = f >= 218, sx = mische(1420, 330, fl), wand = weg(f, 220, 16), dach = fall(f, 224, 12);
  if (f >= 190) s += D(`M1420,${Y}H${r1(sx)}Q${r1(sx - (hart ? 0 : 30))},${Y + 46} ${r1(sx + (hart ? 0 : 26))},${Y + 86}H1420Z`, hart ? GRUEN : RP, 7);
  // Zustand des Zelts: 0 steht, 1 rechte Traufe sackt, 2 liegt
  const sackt = fall(f, 78, 9), liegt = f < 88 ? 0 : fall(f, 88, 11), auf = f < 128 ? 0 : Math.min(weg(f, 128, 14) + .05 * feder(f, 138, 12), 1.03);
  const l = [mische(380, 400, liegt), mische(480, 872, liegt)], m = [mische(860, 820, liegt), mische(mische(235, 262, sackt), 600, liegt)], r = [mische(mische(1340, 1300, sackt), 1330, liegt), mische(mische(480, 740, sackt), 872, liegt)];
  if (f >= 128) { const h = [[380, 480], [860, 235], [1340, 480]]; [l, m, r].forEach((q, i) => { q[0] = mische(q[0], h[i][0], auf); q[1] = mische(q[1], h[i][1], auf); }); }
  const rp = f < 66 || f >= 128, zu = f >= 88 && auf < .98;
  const haus = f >= 220;
  // Rückwand
  if (!zu) s += V([[430, Y], [430, 470], [860, 250], [1290, rp ? 470 : 470 + 270 * sackt], [1290, Y]], WEISS, 5) + S(`M560,${Y}V420M1160,${Y}V${r1(rp ? 420 : 420 + 200 * sackt)}`, 3);
  if (haus && dach >= 1) s += V([[440, Y], [440, 436], [860, 198], [1280, 436], [1280, Y]], WEISS, 5);
  if (haus) s += R(560, 480, 130, 150, WEISS, 5) + S("M625,480v150M560,555h130", 4);
  // Person am Tisch
  const an = [Math.floor(f / 4) % 2, 0], bebt = f >= 226 && f < 240 ? 6 * feder(f, 236, 8) : 0;
  const ha = f < 80 ? ["tippt", an[0]] : f < 90 ? ["schaut", 0] : f < 150 ? ["tippt", an[0]] : f < 238 ? ["tippt", an[0]] : ["froh", an[0]];
  if (!zu) {
    s += (haus && dach >= 1 ? "" : stange([860, Y], [860, 250], 16)) + stange([430, Y], [430, 470], 16) + (rp ? stange([1290, Y], [1290, 470], 16) : "");
    s += R(650, Y - 60, 126, 60, WEISS, 5) + S(`M650,${Y - 44}h126`, 3.5) + mensch(A, ha, 740, Y) + R(850, 742, 300, 20) + S(`M880,762V${Y}M1120,762V${Y}`, 9) + D("M880,740h120l46,-104h12l-46,104z") + S("M1062,742v-44h30v44", 5);
  } else {
    // Das Tuch liegt über Kopf und Bildschirm, darunter wird weitergearbeitet
    const h = 1 - liegt, t = Math.floor(f / 4) % 2 * 5, hoch = auf, q = (x, y0, y1) => `${r1(x)},${r1(mische(y0, y1, hoch) - h * 220)}`;
    if (hoch < .03) s += D(`M360,${Y}Q480,${Y - 30} ${q(590, 760, 0)}Q${q(640, 520 - t, 0)} ${q(752, 512 - t, 0)}Q${q(850, 512, 0)} ${q(880, 650, 0)}Q${q(960, 690 + t, 0)} ${q(1040, 620 + t, 0)}Q${q(1120, 600, 0)} ${q(1150, 730, 0)}Q1260,${Y - 40} 1370,${Y}Z`, WEISS, 6) +
      S(`M640,600Q610,740 560,860M760,540Q770,700 720,850M880,670Q900,780 960,860M1060,640Q1060,760 1130,850M1150,740Q1190,820 1260,860`, 4) + (f > 100 && f % 8 < 4 ? S("M900,540v-44M952,556l26,-36M848,556l-26,-36", 6) : "");
    else { const e = mische(740, 470, hoch), e0 = mische(560, 430, hoch), e1 = mische(1160, 1290, hoch), sp = mische(520, 250, hoch); s += V([[430, Y], [e0, e], [860, sp], [e1, e], [1290, Y]], WEISS, 6) + S(`M860,${r1(sp)}Q800,${r1(e)} 700,${Y - 20}M860,${r1(sp)}Q920,${r1(e)} 1020,${Y - 20}M${r1(e0 + 30)},${r1(e)}Q560,${r1(e + 120)} 500,${Y - 20}M${r1(e1 - 30)},${r1(e)}Q1160,${r1(e + 120)} 1220,${Y - 20}`, 4); }
  }
  if (!zu && !haus) s += zelttuch([l, m, r]);
  // Mauern und Dach
  if (haus) {
    const h = 440 * wand;
    for (const x of [392, 1244]) { s += R(x, Y - h, 84, h); for (let i = 1; i < 10; i++) if (i * 44 < h) s += S(`M${x},${Y - i * 44}h84M${x + (i % 2 ? 28 : 56)},${Y - i * 44}v44`, 3.5); }
    const y = -620 * (1 - dach);
    if (dach <= 0) s += zelttuch([l, m, r]);
    s += dach > 0 ? G(0, y, R(1090, 150, 74, 180) + V([[330, 500], [860, 200], [1390, 500], [1390, 440], [860, 136], [330, 440]], WEISS, 7) + V([[330, 440], [860, 136], [1390, 440], [1390, 500], [860, 200], [330, 500]], WEISS, 7) + S("M462,366l0,58M594,290v58M727,214v58M993,214v58M1126,290v58M1258,366v58", 4)) : "";
    s += treffer(f, 236, 330, 470, 10, 60, 3, Math.PI * .8, Math.PI * 1.2) + treffer(f, 236, 1390, 470, 10, 60, 3, -.6, .6);
  }
  // Wer die Stange holt
  let x = f < 60 ? mische(2060, 1396, anteil(f, 26, 34)) : f < 82 ? 1396 : f < 134 ? mische(1396, 2140, anteil(f, 92, 32)) : f < 180 ? mische(2300, 1590, anteil(f, 140, 38)) : f < 216 ? 1590 : f < 230 ? mische(1590, 1800, anteil(f, 216, 13)) : mische(1800, 1434, anteil(f, 230, 18));
  const plan = f < 60 ? ["geht", tritt(-x, 2.6)] : f < 72 ? ["greift", (f - 60) / 1.6] : f < 92 ? ["zieht", (f - 72) / 1.2] : f < 134 ? ["traegt", tritt(x, 2.6)] : f < 180 ? ["karre", tritt(-x, 2.6)] : f < 214 ? ["kippt", f < 206 ? (f - 180) / 1.5 : (214 - f) / 1.2] : f < 230 ? ["karre", tritt(-x, 2.6)] : f < 248 ? ["geht", tritt(-x, 2.6)] : f < 252 ? ["greift", 5] : ["zieht", 3 + 2.4 * Math.sin((f - 252) * .5)], sp = f >= 92 && f < 134 ? 1 : -1;
  const h = hand(B, plan, x, Y, sp);
  if (f >= 66 && f < 134) {                                       // die Stange
    const u = weg(f, 72, 12), g = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2], w = f < 92 ? mische(0, 16, u) : mische(16, 74, weg(f, 92, 12)), a = w * Math.PI / 180, L0 = 215, L1 = 195;
    const q = f < 72 ? [1290, 675] : [mische(1290, g[0], u), mische(675, g[1], u)];
    s += stange([q[0] + L1 * Math.sin(a), q[1] - L1 * Math.cos(a)], [q[0] - L0 * Math.sin(a), q[1] + L0 * Math.cos(a)], 16);
  }
  if (f >= 134 && f < 228 || f >= 228) {                                          // die Schubkarre
    const steht = f >= 230, g = steht ? [1800 - 17 * 3.744, Y - 31 * 3.744] : h[0], w = f >= 180 && f < 214 ? -34 * weg(f, 180, 10) * (1 - weg(f, 206, 8)) : 0, rx = (f < 180 ? x : f < 216 ? 1590 : f < 230 ? x : 1800) - 292, a = Math.atan2(g[1] - (Y - 40), g[0] - rx);
    s += S(`M${r1(rx)},${Y - 40}L${r1(g[0] + 22)},${r1(g[1])}`, 13) + G(rx, Y - 40, D("M-34,-96L166,-96L120,-14L26,-14Z", WEISS, 6) + (f < 200 ? D("M-24,-98Q20,-150 70,-128Q120,-144 156,-98Z", RP, 5) : "") + S("M118,-14l22,52", 10), Math.min(w, 0)) + K(rx, Y - 38, 36, WEISS, 9) + K(rx, Y - 38, 6, INK, 2);
    if (f >= 186 && f < 208) s += D(`M${r1(rx - 76)},${Y - 104}Q${r1(rx - 116)},${Y - 80} ${r1(rx - 104)},${Y + 24}h58Q${r1(rx - 60)},${Y - 60} ${r1(rx - 44)},${Y - 84}Z`, RP, 5);
  }
  s += mensch(B, plan, x, Y, sp);
  if (f >= 256 && f % 10 < 5) s += S(`M${r1(x + 60)},480l26,-30M${r1(x + 84)},530l38,-10`, 6);
  return boden(Y, -200, 2120, 3) + s;
}) };

/* ---- 359 Leiter ohne Sprossen ------------------------------------------- */
const LU = 1.44 * 2.6, sprosse = i => (28 + 22 * i) * LU;
const p42leiter = { n: 288, ...eigen(f => {
  const Y = 900, X = 960, KA = 598, oben = Y - KA, hw = 20 * LU, holm = 16;
  // Hauswand mit einer Tür, die niemand erreicht
  let s = R(330, -300, 1260, Y + 300, WEISS, 6) + [...Array(26)].map((_, i) => { const x = 350 + 1160 * zufall(i * 3 + 1), y = 40 + 820 * zufall(i * 5 + 2); return x > 740 && x < 1140 || y > 90 && y < 350 && (x < 670 || x > 1180 && x < 1480) ? "" : S(`M${r1(x)},${r1(y)}h44M${r1(x + 22)},${r1(y)}v18h44`, 3); }).join("");
  for (const x of [440, 1260]) s += R(x, 120, 200, 210, PAPIER, 5) + S(`M${x + 100},120v210M${x},225h200`, 4) + R(x - 16, 330, 232, 18, WEISS, 5);
  const drin = f >= 236, offen = weg(f, 224, 10);
  s += R(X - 130, -90, 260, oben + 90, RP, 7) + (offen < 1 ? R(X - 118, -78, 236 * (1 - offen) + 14 * offen, oben + 76, WEISS, 5) + (offen < .3 ? K(X + 90, 140, 9, INK, 2) : "") : V([[X - 130, -84], [X - 200, -60], [X - 200, oben + 14], [X - 130, oben - 2]], WEISS, 5) + K(X - 184, 140, 6, INK, 2)) + R(X - 150, oben, 300, 20, WEISS, 6);
  const A = "p42-leiter-a", B = "p42-leiter-b", C = "p42-leiter-c";
  const sitz = [30, 54, 78, 132, 156, 180];                                  // ab wann die Sprosse sitzt
  const latte = (x, y, w = 0, fill = WEISS) => G(x, y, R(-hw - 12, -9, 2 * hw + 24, 18, fill, 5), w);
  // Klettern: Höhe der Füße in Einheiten
  const st = [[0, 0], [92, 0], [101, 28], [110, 50], [186, 50], [195, 72], [204, 94], [213, 116], [222, 138], [231, 160]];
  let hoehe = 0; for (let i = 1; i < st.length; i++) if (f >= st[i - 1][0]) hoehe = mische(st[i - 1][1], st[i][1], anteil(f, st[i - 1][0], st[i][0] - st[i - 1][0]));
  // Leiter
  s += stange([X - hw, Y], [X - hw, oben - 24], holm) + stange([X + hw, Y], [X + hw, oben - 24], holm);
  for (let i = 0; i < 6; i++) if (f >= sitz[i]) s += latte(X, Y - sprosse(i), 0, i === 5 ? GRUEN : WEISS) + treffer(f, sitz[i], X - hw - 14, Y - sprosse(i), 10, 40, 3, Math.PI * .75, Math.PI * 1.25) + treffer(f, sitz[i], X + hw + 14, Y - sprosse(i), 10, 40, 3, -.8, .8);
  // Eine Person am Boden: hält, kommt, setzt, tritt zurück
  const unten = (k, x0, x1, ab, sp, i, wurf) => {
    const da = X - sp * (hw + 32 * LU), x = f < ab ? mische(x0, da, anteil(f, ab - 16, 14)) : mische(da, x1, anteil(f, ab + 6, 14));
    const geht = f >= ab - 16 && f < ab - 2, zur = f >= ab + 6 && f < ab + 20;
    let h, traegt = f < ab, sp2 = sp;
    if (geht) h = ["geht", tritt(Math.abs(x - x0), 2.6)]; else if (f < ab - 16) h = ["steht", 0]; else if (f < ab) h = ["setzt", 5 - (ab - f) * 0]; else if (zur) h = ["leergeht", 12 - tritt(Math.abs(x - da), 2.6)]; else h = ["leer", 0];
    if (f >= ab - 5 && f < ab) h = ["setzt", (f - ab + 5) * 1.1];
    if (f >= ab && f < ab + 6) h = ["setzt", 5];
    for (const [w, ziel, n] of wurf) if (f >= w - 14 && f < w + 8) { h = f < w - 6 ? ["steht", 1] : f < w ? ["wirft", (f - w + 6) / 1.4] : ["wirft", 4]; if (f < w) traegt = true; }
    if (k !== A && f >= 240) h = ["froh", (f - 240) / 1.5];
    const q = hand(k, h, x, Y, sp2), g = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], u = f < ab && f >= ab - 5 ? weg(f, ab - 5, 5) : 0;
    let t = "";
    if (traegt) t = f < ab ? latte(mische(g[0] + sp * 30, X, u), mische(g[1], Y - sprosse(i), u), 0) : latte(g[0] + sp * 12, g[1], sp * -14, wurf[0][2] && f > 158 ? GRUEN : WEISS);
    return [mensch(k, h, x, Y, sp2), t];
  };
  const [b, tb] = unten(B, 1330, 1420, 54, -1, 1, f < 140 ? [[116, 0, 0]] : [[164, 0, 1]]), [c, tc] = unten(C, 1640, 1650, 78, -1, 2, [[140, 0, 0]]);
  // Würfe zur Person auf der Leiter
  let flugs = ""; const fy = [44, 66, 86];
  [[116, 1420, 0], [140, 1650, 1], [164, 1420, 2]].forEach(([w, x, i]) => { if (f >= w && f < w + 12) { const u = (f - w) / 12, y0 = Y - 78 * LU, y1 = Y - (50 + fy[i]) * LU; flugs += latte(mische(x - 110, X, u), mische(y0, y1, u) - 4 * 110 * u * (1 - u), -360 * u, i === 2 ? GRUEN : WEISS); } });
  // A: setzt die erste, steigt, fängt drei, steigt weiter
  let a, ta = "";
  if (f < 80) { const [q, t] = unten(A, 560, 700, 30, 1, 0, []); a = q; ta = t; }
  else if (f < 92) { const x = mische(700, X, anteil(f, 80, 12)); a = mensch(A, ["leergeht", tritt(x, 2.6)], x, Y); }
  else {
    const y = Y - hoehe * LU, wurf = [116, 140, 164].findIndex(w => f >= w + 4 && f < w + 20), steigt = f < 110 || f >= 186 && f < 231;
    const teil = f < 110 ? (f - 92) / 9 * 8 : (f - 186) / 9 * 8;
    let h = steigt ? ["klettert", teil % 16] : f < 186 ? wurf >= 0 ? ["faengt", wurf] : ["ruht", 0] : f < 240 ? ["ruht2", 0] : f < 254 ? ["winkt", (f - 242) / 1.5] : f < 262 ? ["winkt", 6] : ["beugt", Math.floor(f / 6) % 2];
    a = mensch(A, h, X, y);
    if (wurf >= 0) { const w = [116, 140, 164][wurf]; if (f >= w + 12 && f < sitz[3 + wurf]) ta = latte(X, Y - sprosse(3 + wurf), 0, wurf === 2 ? GRUEN : WEISS); }
  }
  // B folgt am Schluss
  s += drin ? a : "";
  return `<g transform="translate(960 900) scale(.86) translate(-960 -900)">${boden(Y, -400, 2320, 5)}${s}${tc}${c}${tb}${b}${flugs}${drin ? "" : ta + a}</g>`;
}) };

/* ---- 362 Bildhauerei ---------------------------------------------------- */
const p42stein = (() => {
  const Y = 880, X = 1010;
  // Umriss des Blocks nach jedem Schlag, Punkte von links unten im Uhrzeigersinn
  const form = [
    [[-250, 0], [-250, -620], [250, -620], [250, 0]],
    [[-250, 0], [-250, -360], [-120, -620], [250, -620], [250, 0]],
    [[-250, 0], [-250, -360], [-120, -560], [70, -620], [100, -470], [250, -440], [250, 0]],
    [[-250, 0], [-250, -200], [-150, -300], [-120, -560], [70, -600], [100, -470], [250, -440], [250, 0]],
    [[-250, 0], [-250, -200], [-150, -300], [-120, -520], [40, -470], [110, -440], [180, -300], [250, -270], [250, 0]],
    [[-220, 0], [-250, -200], [-150, -300], [-140, -470], [30, -420], [80, -300], [180, -240], [200, 0]],
    [[-190, 0], [-210, -170], [-150, -270], [-130, -380], [10, -350], [60, -240], [150, -190], [170, 0]]];
  const schlag = [16, 34, 52, 100, 118, 136, 166];                          // Bild des Treffers
  const weg_ = [                                                              // was abfällt
    [[-250, -360], [-250, -620], [-120, -620]], [[70, -620], [250, -620], [250, -440], [100, -470]], [[-250, -200], [-250, -360], [-120, -560], [-150, -300]],
    [[40, -470], [70, -600], [100, -470], [250, -440], [250, -270], [180, -300], [110, -440]], [[80, -300], [110, -440], [180, -300], [250, -270], [250, 0], [200, 0], [180, -240]], [[-130, -380], [-140, -470], [30, -420], [80, -300], [180, -240], [150, -190], [60, -240], [10, -350]]];
  const ort = [[-190, -470], [150, -540], [-210, -330], [180, -400], [225, -200], [90, -330], [150, -260]];
  const schal = [[[-190, 0], [-210, -170], [-120, -150], [-90, 0]], [[-210, -170], [-150, -270], [-130, -380], [-60, -363], [-70, -200], [-120, -150]], [[-60, -363], [10, -350], [60, -240], [20, -150], [-70, -200]], [[60, -240], [150, -190], [160, -90], [60, -80], [20, -150]], [[160, -90], [170, 0], [40, 0], [60, -80]], [[-90, 0], [-120, -150], [-70, -200], [20, -150], [60, -80], [40, 0]]];
  const stuhl = sitz => { return R(-86, -300, 30, 236, sitz ? GRUEN : WEISS, 6) + S("M-71,-280v196", 3) + R(-86, -64, 26, 64, sitz ? GRUEN : WEISS, 6) + R(76, -64, 26, 64, sitz ? GRUEN : WEISS, 6) + R(-86, -82, 204, 26, sitz ? GRUEN : WEISS, 6); };
  const zeichne = f => {
    const M = "p42-stein", n = schlag.filter(q => f >= q).length, letzt = f >= 166;
    let s = R(X - 330, Y, 660, 34, WEISS, 6), hinten = "", vorn = "";
    const block = p => V(p.map(q => [X + q[0], Y + q[1]]), WEISS, 7) + S(`M${X + p[1][0] + 26},${Y + p[1][1] + 60}l30,18M${X - 40},${Y - 120}l40,16l-14,34M${X + 60},${Y - 60}l34,-10M${X - 130},${Y - 60}l24,20`, 4);
    if (f < 172) { s += block(form[Math.min(n, 6)]); if (f >= 158) s += S(schal.map(p => "M" + ecken(p.map(q => [X + q[0], Y + q[1]])).replace(/ /g, "L")).slice(0, Math.floor((f - 158) / 2)).join(""), 4); }
    else {
      s += G(X, Y, stuhl(f >= 178)) + (f >= 178 && f < 196 ? strahlen(X + 10, Y - 180, 210, 260 + 2 * (f - 178), 9, -Math.PI, 0, 7) : "");
      schal.forEach((p, i) => { const mx = p.reduce((a, q) => a + q[0], 0) / p.length, my = p.reduce((a, q) => a + q[1], 0) / p.length, q = flug(f, 172, 0, my, mx / 11 + (mx > 0 ? 8 : -8), -4, 12); hinten += G(X + mx + q[0], Y + q[1], V(p.map(e => [e[0] - mx, e[1] - my]).map(e => q[3] ? [e[0] * .55, Math.min(e[1] * .3, 18)] : e), WEISS, 6), q[3] ? 0 : q[2]); });
    }
    weg_.forEach((p, i) => { const ab = schlag[i]; if (f < ab) return; const mx = p.reduce((a, q) => a + q[0], 0) / p.length, my = p.reduce((a, q) => a + q[1], 0) / p.length, r = i < 3 && i !== 1 ? -1 : 1, q = flug(f, ab, 0, my, r * (10.5 + i * .4), -6, 6), auf = q[3] ? 1 : 0;
      hinten += G(X + mx + q[0], Y + q[1] + (auf ? 6 : 0), V(p.map(e => [e[0] - mx, e[1] - my]).map(e => auf ? [e[0] * .5, Math.max(-16, Math.min(e[1] * .16, 12))] : e), WEISS, 6), auf ? 0 : q[2]); });
    schlag.slice(0, 6).forEach((ab, i) => { vorn += spreu(f, ab, X + ort[i][0], Y + ort[i][1], 6, Y + 6, i + 3, 9, 12, 13); });
    // Die Person: erst links, dann rechts
    const ab0 = 62, um = anteil(f, ab0, 30), rechts = f >= ab0 + 30, xl = X - 440, xr = X + 420, zurueck = f >= 196;
    let x = rechts ? xr : mische(xl, xr, um), sp = rechts ? -1 : 1, h, werkzeug = true;
    if (f >= 200) { x = mische(xr, X + 26, anteil(f, 200, 26)); }
    const na = schlag.find(q => f <= q + 6);
    if (f >= ab0 && !rechts) h = ["geht", tritt(x - xl, 3)];
    else if (f >= 226) { sp = 1; h = f < 234 ? ["dreht", Math.min((f - 226) / 3, 2)] : ["setzt", (f - 234) / 1.6]; werkzeug = false; }
    else if (f >= 200) { h = ["leer", tritt(xr - x, 3)]; werkzeug = false; }
    else if (f >= 176) { h = ["staunt", f < 188 ? 0 : 1]; werkzeug = false; }
    else if (f >= 142 && f < 154) h = ["denkt", (f - 142) / 1.5];
    else if (na !== undefined) { const d = f - na; h = d >= 0 ? ["schlaegt", 3] : d >= -4 ? ["schlaegt", 4 + d - 1 + 0] : d >= -13 ? ["holt", (d + 13) / 1.6] : ["schlaegt", 3]; if (d < 0 && d >= -4) h = ["schlaegt", Math.max(0, 3 + d)]; }
    else h = ["schlaegt", 3];
    if (f >= 142 && f < 154) werkzeug = f < 144;
    const g = hand(M, h, x, Y + 26, sp); let t = "";
    if (werkzeug) {
      const i = Math.min(n, 6), z = f >= ab0 && !rechts ? null : [X + ort[i][0], Y + ort[i][1]];
      const [m1, m2] = [g[0], g[1]];
      t += G(m1[0], m1[1], R(-34, -8, 96, 16, WEISS, 5) + V([[62, -8], [84, 0], [62, 8]], WEISS, 5), sp < 0 ? 180 : 0);
      const hw = h[0] === "geht" ? -90 : mische(-150, -78, h[0] === "schlaegt" ? h[1] / 3 : 1 - Math.min(h[1] / 5, 1));
      t += `<g transform="translate(${r1(m2[0])} ${r1(m2[1])}) scale(${sp} 1) rotate(${r1(hw + 90)})">` + stange([0, 24], [0, -66], 12) + R(-34, -104, 68, 42, WEISS, 6) + "</g>";
    }
    if (f >= 176 || f >= 144 && f < 154) { const w = f >= 176 ? xr + 40 : 0; if (w) hinten += G(w, Y - 10, R(-20, -14, 130, 14, WEISS, 5) + R(96, -30, 44, 40, WEISS, 5)); }
    // Zählt der letzte Schlag, holt sie weit aus
    schlag.forEach((q, i) => { if (f >= q && f < q + 5) vorn += treffer(f, q, g[0][0] + sp * 84, g[0][1], 14, 60, 6, -2.2, 2.2); });
    const zo = weg(f, 200, 34), gz = mische(1.18, 1.5, zo); return `<g transform="translate(960 ${r1(mische(944, 960, zo))}) scale(${Math.round(gz * 1000) / 1000}) translate(${r1(-mische(990, X + 10, zo))} -914)">` + boden(Y + 34, -200, 2120, 8) + s + hinten + (f >= 200 ? vorn + mensch(M, h, x, mische(Y + 26, Y, anteil(f, 214, 8)), sp) : f >= ab0 && !rechts ? vorn + t + mensch(M, h, x, Y + 26, sp) : t + mensch(M, h, x, Y + 26, sp) + vorn) + "</g>";
  };
  return { n: 264, ...eigen(zeichne) };
})();

/* ---- 407 Hammer für alles ----------------------------------------------- */
const p42hammer = { n: 252, ...eigen(f => {
  const T = 800, M = "p42-hammer", FY = 915, XS = [540, 1010, 1470], ab = 340;
  const hits = [[20, 0], [38, 0], [88, 1], [160, 2]];
  // Bock mit Nagel, Bock mit Schraube, Ei im Becher
  const ruck = (q, h = 10) => f >= q && f < q + 8 ? h * Math.exp(-(f - q) / 3) * Math.cos((f - q) * 1.9) : 0;
  const wackel = ruck(20) + ruck(38) + ruck(88, 14) + ruck(160, 18), ty = T + Math.abs(wackel) * .4;
  let s = "", v = "";
  const nagel = f < 20 ? 92 : f < 38 ? 44 : 5, a = XS[0], b = XS[1], c = XS[2];
  v += S(`M${a},${ty - 96}v${-nagel}`, 12) + R(a - 22, ty - 96 - nagel - 8, 44, 10, WEISS, 5) + R(a - 95, ty - 96, 190, 96, WEISS, 6) + S(`M${a - 95},${ty - 60}h60q20,14 44,0h91M${a - 95},${ty - 28}h110q14,-12 30,0h50`, 3.5);
  const gew = (n, h) => S([...Array(n)].map((_, i) => `M-9,${-10 - i * 13}l18,-8`).join(""), 5) + S(`M-9,0V${-h}M9,0V${-h}`, 4) + V([[-30, -h], [30, -h], [22, -h - 18], [-22, -h - 18]], WEISS, 5) + S(`M-8,${-h - 18}h16`, 9, WEISS);
  if (f < 88) v += G(b, ty - 96, gew(6, 92)) + R(b - 95, ty - 96, 190, 96, WEISS, 6) + S(`M${b - 95},${ty - 62}h90q16,-12 36,0h64M${b - 95},${ty - 30}h40q18,14 44,0h106`, 3.5);
  else { // krumm, und das Holz ist gespalten
    const k = weg(f, 88, 8) * 13;
    v += G(b - 4, ty - 80, `<path d="M0,0Q4,-34 34,-46T74,-34" fill="none" stroke="${INK}" stroke-width="25"/><path d="M0,0Q4,-34 34,-46T74,-34" fill="none" stroke="${WEISS}" stroke-width="15"/>` + S("M-8,-12l18,-6M-2,-28l18,-2M14,-44l12,14M34,-55l4,17M54,-52l-2,17", 4) + V([[70, -56], [92, -46], [78, -4], [62, -20]], WEISS, 5)) +
      G(b - 6, ty, V([[-89, 0], [-89, -96], [-4, -96], [-18, -60], [2, -34], [-6, 0]], WEISS, 6) + S("M-89,-62h50M-89,-30h60", 3.5), -k * .55) + G(b + 6, ty, V([[-6, 0], [8, -34], [-8, -60], [6, -96], [89, -96], [89, 0]], WEISS, 6) + S("M30,-62h59M20,-30h69", 3.5), k * .55);
  }
  const zitter = f > 112 && f < 160 ? 2.6 * Math.sin(f * 2.3) * anteil(f, 112, 20) : 0, becher = D(`M${c - 42},${ty - 74}Q${c - 38},${ty - 26} ${c - 10},${ty - 24}V${ty - 12}H${c - 34}V${ty}H${c + 34}V${ty - 12}H${c + 10}V${ty - 24}Q${c + 38},${ty - 26} ${c + 42},${ty - 74}Z`, WEISS, 6);
  if (f < 160) v += D(`M${c - 40 + zitter},${ty - 78}C${c - 44 + zitter},${ty - 130} ${c - 20 + zitter},${ty - 172} ${c + zitter},${ty - 172}C${c + 20 + zitter},${ty - 172} ${c + 44 + zitter},${ty - 130} ${c + 40 + zitter},${ty - 78}Q${c + zitter},${ty - 50} ${c - 40 + zitter},${ty - 78}Z`, WEISS, 6) + becher;
  else {
    const u = weg(f, 160, 9), q = (x, y) => `${r1(c + x * u)},${r1(ty - 6 + y * u)}`;
    // Pfütze auf der Bank, läuft über die Kante
    const l = weg(f, 168, 40);
    v += D(`M${q(-230, 0)}Q${q(-236, -26)} ${q(-150, -24)}Q${q(-110, -52)} ${q(-40, -34)}Q${q(20, -60)} ${q(90, -30)}Q${q(170, -40)} ${q(215, -14)}Q${q(240, 6)} ${q(180, 10)}` + `V${r1(ty + 20 + 74 * l)}a15,15 0 0 1 -30,0V${ty + 24}H${c + 20}V${r1(ty + 26 + 130 * l)}a18,18 0 0 1 -36,0V${ty + 22}H${c - 110}V${r1(ty + 18 + 44 * l)}a13,13 0 0 1 -26,0V${ty + 6}Z`, WEISS, 6) +
      `<ellipse cx="${r1(c - 30 * u)}" cy="${r1(ty - 26)}" rx="${r1(52 * u)}" ry="17" fill="${RP}" stroke="${INK}" stroke-width="5"/>` + V([[c + 62, ty - 34], [c + 84, ty - 74], [c + 100, ty - 52], [c + 118, ty - 78], [c + 132, ty - 30]], WEISS, 5) + V([[c - 176, ty - 20], [c - 168, ty - 54], [c - 146, ty - 38], [c - 128, ty - 58], [c - 118, ty - 22]], WEISS, 5);
  }
  // Der Löffel liegt die ganze Zeit da
  const gruen = f >= 206;
  v += G(1746, ty - 9, D("M-112,-6L0,-10Q14,-30 48,-28Q84,-24 84,-6Q84,8 48,8Q12,8 0,0L-112,4Z", gruen ? GRUEN : WEISS, 5) + S("M22,-14Q48,-22 66,-10", 3.5), 0, 1.05) + (gruen && f < 222 ? strahlen(1730, ty - 24, 90 + (f - 206), 122 + (f - 206) * 1.6, 5, -2.5, -.64, 6) : "");
  // Person und Hammer
  const x = f < 52 ? a - ab : f < 72 ? mische(a - ab, b - ab, weg(f, 52, 20)) : f < 106 ? b - ab : mische(b - ab, c - ab, weg(f, 106, 22));
  const plan = haltung([[0, "hebt", 0, 1.6], [16, "schlaegt", 0, 1.4], [23, "loest", 0, 1], [28, "hebt", 2, 1.3], [35, "schlaegt", 0, 1.4], [42, "loest", 0, 1.4], [51, "froh"], [72, "hebt", 0, 1.5], [84, "schlaegt", 0, 1.5], [91, "loest", 0, 1.4], [99, "stutzt"], [106, "froh"], [128, "hebt", 0, 1.6], [140, "zielt"], [156, "schlaegt", 0, 1.5], [168, "loest", 0, 1.6], [178, "klebt", 0], [190, "klebt", 1], [200, "klebt", 2]], f);
  const hopp = f >= 52 && f < 72 || f >= 106 && f < 128 ? Math.abs(Math.sin(f * .55)) * 9 : 0, zz = f > 140 && f < 154 ? 2 * Math.sin(f * 2) : 0;
  const g = hand(M, plan, x + zz, FY - hopp)[1];
  // Winkel des Stiels, 0 ist waagerecht nach rechts
  const w = (() => { const P_ = [[0, -62], [12, -128], [16, -128], [20, -15], [24, -13], [31, -118], [35, -118], [38, 0], [43, 0], [51, -62], [72, -62], [82, -128], [84, -128], [88, -14], [92, -14], [100, -62], [128, -62], [139, -136], [156, -136], [160, 31], [168, 31], [178, -62], [252, -62]]; let i = 0; while (i < P_.length - 2 && f >= P_[i + 1][0]) i++; const [p, q] = [P_[i], P_[i + 1]], u = (f - p[0]) / (q[0] - p[0]); return mische(p[1], q[1], q[0] - p[0] <= 5 ? u * u : haus(u) * .5 + u * .5); })();
  const L = ab - 181;
  const hammer = `<g transform="translate(${r1(g[0])} ${r1(g[1])}) rotate(${r1(w)})">` + stange([-54, 0], [L - 40, 0], 22) + V([[L - 58, -92], [L + 58, -92], [L + 58, 70], [L + 48, 92], [L - 48, 92], [L - 58, 70]], WEISS, 7) + S(`M${L - 58},58H${L + 58}M${L - 58},-60H${L + 58}`, 5) + "</g>";
  const faust = K(g[0], g[1], 23, WEISS, 5) + S(`M${r1(g[0] + 4)},${r1(g[1] - 12)}h13M${r1(g[0] + 6)},${r1(g[1])}h14M${r1(g[0] + 4)},${r1(g[1] + 11)}h12`, 4);
  s += mensch(M, plan, x + zz, FY - hopp);
  if (f >= 164) { const y = 40 * weg(f, 166, 60); s += D(`M${x - 62},${FY - 492}Q${x - 40},${FY - 545} ${x + 20},${FY - 536}Q${x + 74},${FY - 530} ${x + 84},${FY - 478}q-2,${r1(24 + y)} -13,0q-10,-16 -26,-8q-4,${r1(40 + y * .5)} -22,2q-22,-18 -40,0q-8,${r1(20 + y)} -20,-4q-14,-10 -25,-4Z`, WEISS, 5) + `<ellipse cx="${x + 14}" cy="${FY - 520}" rx="30" ry="12" fill="${RP}" stroke="${INK}" stroke-width="4"/>`; }
  // An der Wand hängt, was sonst noch da wäre: Schraubendreher, Säge, Zange, Pinsel
  const wand = R(770, 84, 970, 30, WEISS, 5) + S("M1150,114v20q0,16 14,16t14,-14", 5) + [840, 985, 1480, 1650].map(q => S(`M${q},114v26`, 5)).join("") +
    G(840, 140, R(-9, 84, 18, 116, WEISS, 5) + V([[-13, 200], [13, 200], [8, 226], [-8, 226]], WEISS, 5) + D("M-24,0H24V60L14,86H-14L-24,60Z", WEISS, 5) + S("M-8,14v46M8,14v46", 4)) +
    G(985, 140, V([[-26, 62], [30, 62], [18, 268], [-6, 268]], WEISS, 5) + S("M-24,84l-10,8l12,8l-10,8l12,8l-9,8l12,8l-9,8l12,8l-9,8l12,8l-8,8l11,8", 4) + D("M-40,0H44V66H-34ZM-14,20V44H20V20Z", WEISS, 5)) +
    G(1480, 140, D("M-10,96Q-52,150 -44,222H-26Q-28,160 4,112Z", WEISS, 5) + D("M10,96Q52,150 44,222H26Q28,160 -4,112Z", WEISS, 5) + D("M-4,0Q-34,24 -26,74L-10,112H-2V0ZM4,0Q34,24 26,74L10,112H2V0Z", WEISS, 5) + K(0, 94, 9, WEISS, 4)) +
    G(1650, 140, D("M-12,0H12L18,96H-18Z", WEISS, 5) + R(-34, 96, 68, 36, WEISS, 5) + D("M-34,132H34L28,206Q0,220 -28,206Z", WEISS, 5) + S("M-14,142v52M0,142v58M14,142v52", 3.5));
  const bank = R(60, ty, 1800, 44, WEISS, 7) + R(130, ty + 44, 60, 906 - ty, WEISS, 6) + R(1730, ty + 44, 60, 906 - ty, WEISS, 6);
  let t = ""; hits.forEach(([q, i]) => { t += treffer(f, q, XS[i], ty - (i < 2 ? 110 : 40), 70, 130, 7, -Math.PI, 0); });
  t += spreu(f, 88, b, ty - 90, 7, ty, 4, 9, 13, 13) + spreu(f, 160, c, ty - 80, 13, ty - 4, 9, 13, 17, 15);
  return S("M-40,910H1960", 5) + wand + s + bank + v + hammer + faust + t;
}) };

/* ---- 416 Gerüst ohne Haus ----------------------------------------------- */
const p42geruest = { n: 276, ...eigen(f => {
  const Y = 900, X0 = 250, B = 355, E = [Y, 590, 280], TOP = 120, A_ = "p42-geruest-a", B_ = "p42-geruest-b";
  let s = "", v = "";
  // Dahinter: nichts als ein flacher Horizont und ein Maulwurfshügel
  s += S(`M-40,700H1960`, 3) + S("M1010,700Q1040,668 1070,700", 4) + S("M1040,676v-26m0,8q-14,-2 -16,-14m16,10q14,-2 16,-14", 3.5);
  // Plane mit aufgedruckter Fassade
  const los = 158, fa = fall(f, los, 20), h0 = Y - 150, sack = 1 - fa;
  if (fa < 1 || f < los + 30) {
    const oben = 150 + (h0 - 40) * Math.min(fa, 1), hh = (Y - 12) - oben, falt = 26 * fa, p = [];
    for (let i = 0; i <= 16; i++) p.push([X0 - 20 + i * (4 * B + 40) / 16, oben + (i % 2 ? falt : 0) + (fa <= 0 ? (i % 2 ? 5 : 0) : 0)]);
    let bild = "";
    if (fa < .96) {
      const k = hh / (h0 - 12), y = q => oben + (q - 150) * k;
      for (let i = 0; i < 4; i++) for (const e of [215, 455, 690]) { const x = X0 + i * B + 105, h = (e === 690 ? 200 : 170) * k; if (e === 690 && i === 1) bild += R(x - 6, y(e - 20), 156, 230 * k, RP, 5) + S(`M${x + 72},${r1(y(e - 20))}v${r1(230 * k)}`, 4); else if (e !== 690 || i !== 1) bild += R(x, y(e), 145, (e === 690 ? 130 : 170) * k, RP, 4) + S(`M${x + 72},${r1(y(e))}v${r1((e === 690 ? 130 : 170) * k)}`, 3); }
      bild += S(`M${X0 + 10},${r1(y(420))}h${4 * B - 20}M${X0 + 10},${r1(y(660))}h${4 * B - 20}`, 3);
    }
    s += V([...p, [X0 + 4 * B + 20, Y - 8], [X0 - 20, Y - 8]], WEISS, 5) + bild + [...Array(4)].map((_, i) => S(`M${X0 + B * (i + .02) + 30},${r1(oben + 30)}q${r1(8 + 20 * fa)},${r1(hh * .4)} 0,${r1(hh * .8)}`, 3)).join("");
  } else {
    // Die Plane liegt als Haufen am Boden
    s += D(`M${X0 - 10},${Y - 6}Q${X0 + 60},${Y - 70} ${X0 + 230},${Y - 42}Q${X0 + 330},${Y - 88} ${X0 + 500},${Y - 50}Q${X0 + 660},${Y - 84} ${X0 + 800},${Y - 44}Q${X0 + 960},${Y - 90} ${X0 + 1110},${Y - 50}Q${X0 + 1290},${Y - 78} ${X0 + 4 * B + 10},${Y - 6}Z`, WEISS, 5) + S(`M${X0 + 120},${Y - 30}q60,-20 130,10M${X0 + 440},${Y - 26}q80,-24 150,6M${X0 + 850},${Y - 26}q70,-28 160,4M${X0 + 1190},${Y - 26}q50,-18 100,4`, 3.5);
  }
  // Gerüst: hintere Diagonalen, Stangen, Böden, Geländer, Leitern
  const x = i => X0 + i * B;
  s += S(`M${x(0)},${E[1]}L${x(1)},${E[0]}M${x(3)},${E[0]}L${x(4)},${E[1]}M${x(0)},${E[2]}L${x(1)},${E[1]}M${x(3)},${E[1]}L${x(4)},${E[2]}`, 8);
  for (const e of [E[1], E[2]]) s += stange([x(0), e - 105], [x(4), e - 105], 7);
  s += stange([x(0), E[0] - 105], [x(4), E[0] - 105], 7);
  const leiter = (lx, u, o) => { let q = stange([lx - 34, u], [lx - 34, o - 60], 8) + stange([lx + 34, u], [lx + 34, o - 60], 8); for (let y = u - 34; y > o - 40; y -= 44) q += S(`M${lx - 30},${y}h60`, 9); return q; };
  s += leiter(x(2) + 178, E[0], E[1]) + leiter(x(1) + 178, E[1], E[2]);
  const hinterMenschen = s; s = "";
  for (let i = 0; i < 5; i++) v += stange([x(i), Y], [x(i), TOP], 13) + R(x(i) - 24, Y - 12, 48, 12, WEISS, 5);
  for (const e of [E[1], E[2]]) v += R(x(0) - 44, e, 4 * B + 88, 20, WEISS, 6) + S([...Array(12)].map((_, i) => `M${x(0) + 60 + i * 120},${e + 4}v12`).join(""), 3);
  // Häkchen an jeder Verbindung, das letzte große an der Tafel oben
  const mark = (mx, my, ab, g = 1, gr = WEISS) => f >= ab ? G(mx, my, R(-24, -24, 48, 48, gr, 5) + haken(0, 3, 40, 7), 0, g * (1 + .35 * feder(f, ab, 9))) : "";
  const xa = f < 96 ? mische(60, 1770, anteil(f, 0, 96)) : 1770, xb = f < 100 ? mische(1660, 300, anteil(f, 8, 92)) : f < 128 ? mische(300, 860, anteil(f, 104, 24)) : 860;
  for (let i = 0; i < 5; i++) { v += mark(x(i), E[0] - 105, 2 + (x(i) - 60) / 1730 * 96 + 3) + mark(x(i), E[1] - 105, 8 + (1660 - x(i)) / 1360 * 92 + 2) + mark(x(i), E[2] - 105, 104 + i * 5); }
  const taf = f >= 134; v += R(x(2) - 75, TOP - 84, 150, 104, WEISS, 6) + (taf ? G(x(2), TOP - 32, R(-42, -40, 84, 80, GRUEN, 6) + haken(2, 6, 66, 11), 0, 1 + .3 * feder(f, 134, 9)) : S(`M${x(2) - 26},${TOP - 58}h52v52h-52z`, 5)) + (taf ? treffer(f, 134, x(2), TOP - 32, 84, 124, 7, -Math.PI, 0) : "");
  // Personen: A prüft unten und zieht zum Schluss am Seil, B oben
  const seil = f >= 146 && f < 158 ? 46 * weg(f, 148, 8) : f >= 158 ? 46 : 0;
  let ha = f < 96 ? ["geht", tritt(xa, 1.85)] : f < 132 ? ["prueft", Math.floor((f - 96) / 6) % 2 ? 1 : 2] : f < 148 ? ["zieht", 0] : f < 170 ? ["zieht", 1] : f < 206 ? ["staunt", 0] : f < 226 ? ["sucht", 0] : ["zuckt", (f - 226) / 1.6];
  let hb = f < 8 ? ["geht", 0] : f < 100 || f >= 104 && f < 128 ? ["geht", tritt(xb, 1.85)] : f < 104 ? ["ruettelt", 0] : f < 170 ? ["daumen", (f - 130) / 1.6] : f < 184 ? ["schaut", 0] : f < 222 ? ["schaut", (f - 184) / 1.6] : ["kopf", (f - 222) / 1.6];
  if (f < 100) for (let i = 0; i < 5; i++) { const q = 8 + (1660 - x(i)) / 1360 * 92; if (Math.abs(f - q) < 3) hb = ["ruettelt", f % 2]; }
  const sa = f < 96 ? 1 : -1, ya = f < 96 ? Y : Y, sb = f < 100 ? -1 : 1;
  const qa = hand(A_, ha, xa, ya, sa);
  let p = "";
  p += S(`M1716,140V${r1(640 + seil)}`, 5);
  p += mensch(B_, hb, xb, E[1], sb);
  const brett = ha[0] === "sucht" || ha[0] === "staunt" || ha[0] === "geht" || ha[0] === "prueft" || ha[0] === "zieht" ? G(qa[0][0] + sa * 14, qa[0][1] - 26, R(-34, -44, 68, 86, WEISS, 5) + R(-14, -52, 28, 14, INK, 2) + haken(-16, -14, 18, 4) + haken(-16, 14, 18, 4) + S("M4,-12h18M4,16h18", 4), sa * 10) : G(xa - 90, Y - 6, R(-43, -8, 86, 12, WEISS, 5));
  p += mensch(A_, ha, xa, ya, sa) + brett;
  return boden(Y, -200, 2120, 11) + hinterMenschen + S(`M${x(4) + 20},150H1716`, 5) + v + p;
}) };

/* ---- 417 Loch auf, Loch zu ---------------------------------------------- */
const p42loch = (() => {
  const Y = 520, A = "p42-loch-a", B = "p42-loch-b", C = "p42-loch-c", U = 1.44 * 2.5, AB = 640, TIEF = 170, CY = 84, HUB = 18;
  // Ein Schaufelzug aus 18 Bildern: stechen, heben, werfen, zurück
  const zug_ = t => t < 5 ? ["stich", t] : t < 9 ? ["hebt", t - 5] : t < 13 ? ["wirft", t - 9] : ["zurueck", t - 13];
  const schaufel = (g, voll) => { const [a, b] = g, n = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, u = [(a[0] - b[0]) / n, (a[1] - b[1]) / n], w = Math.atan2(u[1], u[0]) * 180 / Math.PI, sp = u[0] < 0 ? -1 : 1; return stange([b[0] - u[0] * 46, b[1] - u[1] * 46], [a[0] + u[0] * 84, a[1] + u[1] * 84], 9) + G(b[0] - u[0] * 46, b[1] - u[1] * 46, R(-9, -17, 18, 34, WEISS, 5), w) + `<g transform="translate(${r1(a[0] + u[0] * 80)} ${r1(a[1] + u[1] * 80)}) rotate(${r1(w)}) scale(1 ${sp})">${D("M0,-26L52,-28Q84,-14 86,0Q84,14 52,28L0,26Z", WEISS, 5)}${voll ? D("M6,-22Q20,-58 48,-48Q74,-46 72,-18Z", RP, 5) : ""}</g>`; };
  const haufen = (x, h, b = 1) => h > .02 ? D(`M${r1(x - 88 * b)},${Y}Q${r1(x - 60 * b)},${r1(Y - 70 * h)} ${r1(x - 14)},${r1(Y - 112 * h)}Q${r1(x + 12)},${r1(Y - 120 * h)} ${r1(x + 30)},${r1(Y - 88 * h)}Q${r1(x + 66 * b)},${r1(Y - 60 * h)} ${r1(x + 92 * b)},${Y}Z`, RP, 5) + (h > .4 ? S(`M${x - 24},${r1(Y - 52 * h)}l14,-6M${x + 22},${r1(Y - 40 * h)}l12,8M${x - 46},${r1(Y - 20 * h)}l14,4`, 3.5) : "") : "";
  const zeichne = f => {
    const runde = Math.min(Math.floor(f / CY), 1), t = f - runde * CY, u = Math.min(t, 3 * HUB), hub = Math.min(Math.floor(u / HUB), 2), th = Math.min(u - hub * HUB, HUB), geht = t >= 3 * HUB;
    const fertig_ = n => Math.min(Math.max(n, 0), 3);
    const grab = fertig_(hub + anteil(th, 3, 3)) / 3, wirf = fertig_(hub + anteil(th, 12, 4)) / 3;           // Tiefe des Lochs, Höhe des Haufens
    const kam = 1105 * weg(f, 150, 34), ende = f >= 138;
    const px = k => 330 + AB * k;                                                                            // Mitte des Lochs k
    let boden_ = "", hinten = "", vorn = "";
    const tiefe = k => k < runde ? 1 : k === runde ? 0 : 0;
    // Loch k: 0 ist beim Beginn schon ausgehoben; in Runde r gräbt A Loch r + 1, B füllt Loch r
    const loch = (k) => { if (ende && k > 2) return [0, 0]; const auf = k <= runde ? 1 : k === runde + 1 ? (ende ? 1 : grab) : 0, zu = k < runde ? 1 : k === runde ? (ende ? 1 : wirf) : 0; return [ende && k === 2 ? 1 : auf, ende && k >= 2 ? 0 : zu]; };
    let d = `M-1200,${Y}`; for (let k = -2; k < 5; k++) { const [auf, zu] = loch(k), x = px(k); if (auf > 0) d += `H${x - 112}V${r1(Y + TIEF * auf - 14 * Math.min(auf, 1))}q0,14 14,14H${x + 98}q14,0 14,-14V${Y}`; if (auf > 0 && zu > 0) boden_ += D(`M${x - 112},${r1(Y + TIEF * (1 - zu) - (zu >= 1 ? 16 : 0))}Q${x},${r1(Y + TIEF * (1 - zu) - (zu >= 1 ? 34 : -10))} ${x + 112},${r1(Y + TIEF * (1 - zu) - (zu >= 1 ? 16 : 0))}V${Y + TIEF - 14}q0,14 -14,14H${x - 98}q-14,0 -14,-14Z`, RP, 5); }
    d += "H4200";
    const erde = S(d, 6) + [...Array(52)].map((_, i) => { const x = -1100 + i * 112 + 60 * zufall(i), y = Y + 50 + 380 * zufall(i * 3 + 1), im = [-2, -1, 0, 1, 2, 3, 4].some(k => Math.abs(x - px(k)) < 160 && y < Y + TIEF + 26); return im ? "" : i % 3 ? S(`M${r1(x)},${r1(y)}h${r1(26 + 26 * zufall(i * 5))}`, 4) : G(x, y, V(brocken(20, i), WEISS, 4)); }).join("") + S(`M-1200,${Y + 270}q300,-26 700,0t800,0t900,0t900,0t900,0t900,0t900,0`, 3.5);
    // A gräbt, steht im Loch und wirft nach rechts
    const kA = runde + 1, xa0 = px(kA) - 34, tfA = TIEF * grab;
    let ha, xa, ya, sp = 1;
    if (ende) { ha = f < 162 ? ["wischt", (f - 144) / 1.6] : ["bereit", 0]; xa = px(2) - 34; ya = Y + TIEF; if (f >= 162) { const q = (f - 162) % HUB; ha = zug_(q); } }
    else if (geht) { const g = anteil(t, 3 * HUB, CY - 3 * HUB); ha = ["geht", tritt(g * AB, 2.5)]; xa = xa0 + AB * g; ya = mische(Y + TIEF, Y, weg(t, 3 * HUB, 7)) - huepf(t, 3 * HUB, 9, 60); }
    else { ha = zug_(th); xa = xa0; ya = Y + tfA; }
    const vollA = !geht && th >= 5 && th < 12, ga = hand(A, ha, xa, ya);
    const wurfErde = (x0, y0, x1, y1, ab, je, keim) => { let q = ""; if (t >= ab && t < ab + 9) for (let i = 0; i < 6; i++) { const e = Math.min((t - ab + i * .3) / 9, 1), z = zufall(i + keim); q += G(mische(x0, x1 + 50 * (z - .5), e), mische(y0, y1, e) - 4 * (60 + 50 * z) * e * (1 - e), V(brocken(11 + 7 * z, i), RP, 4), e * 200); } return q; };
    // Haufen: rechts neben jedem Loch
    for (let k = -1; k < 4; k++) { const hh = k < runde ? 0 : k === runde ? (ende ? 0 : 1 - wirf) : k === runde + 1 ? (ende ? 0 : wirf) : 0, m = ende && k === 2 ? 1 : ende && k === 1 ? 0 : hh; vorn += haufen(px(k) + 222, m); }
    if (!geht && !ende) for (let i = 0; i < 3; i++) { vorn += wurfErde(xa0 + 200, Y + TIEF * (i + 1) / 3 - 240, px(kA) + 222, Y - 60, i * HUB + 11, 0, i) + wurfErde(px(runde) + 210, Y - 90, px(runde), Y + TIEF * (1 - i / 3) - 30, i * HUB + 11, 0, i + 5); }
    // B steht rechts vom Haufen und schaufelt ihn zurück
    let hb, xb; const xb0 = px(runde) + 408;
    if (ende) { xb = px(1) + 408; hb = f < 156 ? ["wischt", (f - 142) / 1.6] : ["bereit", 0]; }
    else if (geht) { const g = anteil(t, 3 * HUB, CY - 3 * HUB); xb = xb0 + AB * g; hb = ["geht", tritt(g * AB, 2.5)]; }
    else { xb = xb0; hb = zug_(th); }
    const spB = geht && !ende ? 1 : -1, yb = Y - (geht && !ende ? huepf(t, 3 * HUB + 4, 20, 90) : 0), gb = hand(B, hb, xb, yb, spB);
    const leute = schaufel(gb, !geht && !ende && th >= 5 && th < 12) + mensch(B, hb, xb, yb, spB) + schaufel(ga, vollA) + mensch(A, ha, xa, ya);
    // Die dritte Person: Liegestuhl, Sonnenschirm, Rohr, der Helm hängt an der Lehne
    const lx = 2378, hc = haltung([[0, "liegt"], [194, "trinkt", 0, 2], [216, "trinkt", 6, -2], [230, "liegt"]], f), qc = hand(C, hc, lx, Y - 52)[1];
    const strand = stange([lx - 215, Y], [lx - 160, Y - 440], 12) + D(`M${lx - 430},${Y - 372}Q${lx - 330},${Y - 520} ${lx - 152},${Y - 500}Q${lx + 40},${Y - 480} ${lx + 110},${Y - 306}Q${lx + 30},${Y - 372} ${lx - 60},${Y - 336}Q${lx - 150},${Y - 398} ${lx - 236},${Y - 358}Q${lx - 330},${Y - 408} ${lx - 430},${Y - 372}Z`, WEISS, 6) + S(`M${lx - 152},${Y - 500}Q${lx - 250},${Y - 470} ${lx - 236},${Y - 358}M${lx - 152},${Y - 500}Q${lx - 60},${Y - 450} ${lx - 60},${Y - 336}`, 4) +
      S(`M${lx - 96},${Y - 4}L${lx + 60},${Y - 116}M${lx + 104},${Y - 4}L${lx - 50},${Y - 116}`, 14) + S(`M${lx - 176},${Y - 306}Q${lx - 110},${Y - 60} ${lx + 84},${Y - 108}`, 24) + S(`M${lx - 176},${Y - 306}Q${lx - 110},${Y - 60} ${lx + 84},${Y - 108}`, 14, WEISS);
    const rohr = G(lx + 420, Y - 44, R(-180, -40, 360, 80, GRUEN, 7) + R(-196, -48, 44, 96, GRUEN, 7) + `<ellipse cx="180" cy="0" rx="18" ry="40" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`) + G(lx + 330, Y - 90, D("M-62,0Q-60,-66 0,-68Q60,-66 62,0Z", WEISS, 6) + D("M-14,0Q-16,-70 0,-76Q16,-70 14,0", WEISS, 5) + R(-78, -4, 156, 14, WEISS, 6));
    const glas = G(qc[0] + 4, qc[1] - 6, V([[-20, -40], [20, -40], [13, 24], [-13, 24]], WEISS, 5) + S("M-17,-18h34M6,-40l16,-34", 4));
    return `<g transform="translate(${r1(-kam)} 60)">${hinten}${erde}${boden_}${leute}${vorn}${kam > 200 ? strand + mensch(C, hc, lx, Y - 52) + glas + rohr : ""}</g>`;
  };
  const huepf = (f, ab, n, h) => { const u = anteil(f, ab, n); return 4 * h * u * (1 - u); };
  return { n: 252, ...eigen(zeichne) };
})();

/* ---- 418 Klotz im Weg --------------------------------------------------- */
const p42klotz = { n: 288, ...eigen(f => {
  const Y = 900, X0 = 700, X1 = 1420, HO = 150, K_ = "p42-klotz", Z = Y - HO, steht = f >= 188;
  // Tage: die Sonne zieht dreimal über das Bild
  const tage = [-9, 56, 108, 158], tag = f < 56 ? 0 : f < 108 ? 1 : 2, u = tag < 2 ? (f - tage[tag]) / (tage[tag + 1] - tage[tag]) : Math.min((f - 108) / 90, .27), sx = mische(-90, 2010, tag === 2 ? u : u), sy = 420 - 255 * Math.sin(Math.PI * Math.min(Math.max(u, 0), 1));
  let s = K(sx, sy, 52, WEISS, 6) + strahlen(sx, sy, 72, 104, 10, f * .02, f * .02 + PI2, 6);
  s += S(`M-40,640Q300,560 620,640T1300,630T1960,640`, 3);
  // Haus am Seil
  const y = f < 150 ? -900 : mische(-820, 0, Math.min(1, fall(f, 150, 38) > 0 ? anteil(f, 150, 38) * .7 + .3 * haus(anteil(f, 150, 38)) : 0)), ruck = steht ? -5 * feder(f, 188, 8) : 0, wackel = steht ? 0 : 1.6 * Math.sin(f * .17);
  const tuer = weg(f, 214, 10), mx = (X0 + X1) / 2;
  let h = "";
  if (f >= 148) {
    h += (f < 206 ? S(`M${X0 + 60},-340L${mx},-560L${X1 - 60},-340M${mx},-560V-1600`, 6) : "");
    h += R(X0 + 40, -350, X1 - X0 - 80, 350, WEISS, 7) + V([[X0, -350], [mx, -590], [X1, -350]], WEISS, 7) + S(`M${X0 + 120},-390h100M${mx - 90},-450h120M${mx + 90},-400h120M${mx - 20},-520h70`, 4) + R(X1 - 190, -560, 60, 120, WEISS, 6);
    for (const x of [X1 - 290, X1 - 170]) h += R(x, -270, 90, 120, PAPIER, 5) + S(`M${x + 45},-270v120M${x},-214h90`, 4);
    h += R(X0 + 110, -330, 170, 330, RP, 6) + (tuer < 1 ? R(X0 + 110, -330, 170 * (1 - tuer) + 14 * tuer, 330, WEISS, 6) + (tuer < .4 ? K(X0 + 256 - 150 * tuer, -160, 9, INK, 2) : "") : V([[X0 + 110, -330], [X0 + 62, -312], [X0 + 62, 14], [X0 + 110, 0]], WEISS, 6));
    h = `<g transform="translate(0 ${r1(Z + y + ruck)}) rotate(${r1(wackel)} ${mx} -1200)">${h}</g>`;
  }
  // Der Klotz: Beton, vier Löcher, grün erst wenn das Haus darauf steht
  const gr = f >= 196, klotz = R(X0, Z, X1 - X0, HO, gr ? GRUEN : WEISS, 8) + (gr ? "" : S(`M${X0 + 90},${Z + 60}l24,8M${X0 + 260},${Z + 110}l20,-6M${X0 + 420},${Z + 40}l26,4M${X0 + 610},${Z + 96}l22,8M${X0 + 540},${Z + 36}l12,16M${X0 + 180},${Z + 30}l14,-6`, 4)) + [150, 570].map(q => S(`M${X0 + q},${Z}v-22h-0`, 0)).join("");
  // Person
  const T_ = 2.2; let x, py = Y, sp = 1, hh;
  const sprung = (t, ab, x0, x1, y0, y1, hoch) => { const q = anteil(t, ab, 9); return [mische(x0, x1, q), mische(y0, y1, q) - 4 * hoch * q * (1 - q)]; };
  if (f < 56) {           // Tag 1: hinauf, darüber, hinunter
    if (f < 14) { x = mische(200, 590, f / 14); hh = ["geht", tritt(x, T_)]; }
    else if (f < 24) { x = 590; hh = ["stutzt", (f - 14) / 1.4]; }
    else if (f < 33) { [x, py] = sprung(f, 24, 590, 770, Y, Z, 90); hh = ["springt", 0]; }
    else if (f < 45) { x = mische(770, 1360, (f - 33) / 12); py = Z; hh = ["eilt", tritt(x, T_)]; }
    else if (f < 53) { [x, py] = sprung(f, 45, 1360, 1540, Z, Y, 40); hh = ["springt", 0]; }
    else { x = mische(1540, 1640, (f - 53) / 3); hh = ["eilt", tritt(x, T_)]; }
  } else if (f < 108) {   // Tag 2: Tritt gegen den Klotz
    if (f < 70) { x = mische(120, 606, (f - 56) / 14); hh = ["eilt", tritt(x, T_)]; }
    else if (f < 76) { x = 606; hh = ["tritt", 0]; }
    else if (f < 81) { x = 606; hh = ["tritt", 1]; }
    else { x = mische(590, 380, anteil(f, 81, 24)); py = Y - Math.abs(Math.sin((f - 81) * .42)) * 30; hh = ["weh", Math.floor((f - 81) / 7) % 2]; }
  } else if (f < 150) {   // Tag 3: schieben, aufgeben
    if (f < 120) { x = mische(300, 584, (f - 108) / 12); hh = ["eilt", tritt(x, T_)]; }
    else if (f < 138) { x = 584 + (f % 4 < 2 ? 0 : 2); hh = ["schiebt", (f - 120) / 1.4]; }
    else { x = 584; hh = ["verschraenkt", 1]; }
  } else if (f < 160) { x = 584; hh = ["hoch", 0]; }
  else if (f < 176) { x = mische(584, 400, anteil(f, 160, 16)); hh = ["weicht", 12 - tritt(584 - x, T_)]; }
  else if (f < 206) { x = 400; hh = ["staunt", (f - 184) / 1.6]; }
  else if (f < 224) { x = 400; hh = ["froh", (f - 206) / 1.5]; }
  else if (f < 236) { x = mische(400, 600, (f - 224) / 12); hh = ["hinauf", tritt(x, T_)]; }
  else if (f < 245) { [x, py] = sprung(f, 236, 600, X0 + 196, Y, Z, 90); hh = ["springt", 0]; }
  else { x = X0 + 196; py = Z; hh = ["winkt", Math.floor((f - 245) / 6) % 2]; }
  const p = mensch(K_, hh, x, py, sp);
  const t = treffer(f, 76, X0 - 6, Y - 60, 20, 70, 5, Math.PI * .6, Math.PI * 1.5) + (f >= 188 && f < 194 ? strahlen(X0, Z, 20, 80, 3, Math.PI * .85, Math.PI * 1.15, 7) + strahlen(X1, Z, 20, 80, 3, -.45, .45, 7) : "") + (f >= 122 && f < 138 ? S(`M${x - 96},${Y - 250}l-40,-14M${x - 104},${Y - 200}h-42M${x - 92},${Y - 300}l-34,-28`, 6) : "") + (f >= 84 && f < 104 ? strahlen(x + 40, py - 60, 34, 58, 5, -1.2, 1.2, 5) : "");
  return `<g transform="translate(960 900) scale(1.1) translate(-985 -900)">${s}${boden(Y, -200, 2220, 17)}${klotz}${h}${p}${t}</g>`;
}) };

/* ---- 419 Klinke ohne Tür ------------------------------------------------ */
const p42klinke = { n: 294, ...eigen(f => {
  const Y = 900, A = "p42-klinke-a", B = "p42-klinke-b", T_ = 2.8;
  // Klinke: Schild und Drücker, w der Winkel des Drückers, Drehpunkt bei (0, 0)
  const klinke = (w = 0, g = 1, farbe = GRUEN) => `<g transform="scale(${g})">${R(-22, -44, 44, 104, WEISS, 5)}${S("M0,30v14", 7)}<g transform="rotate(${r1(w)})">${D("M-15,-14H-84Q-108,-14 -108,0Q-108,14 -84,14H15V-14Z", farbe, 6)}</g>${K(0, 0, 14, farbe, 5)}</g>`;
  const glanz = (x, y, n) => f % 24 < 12 ? strahlen(x, y, 70, 96, n, -2.7, -.4, 5) : "";
  const ziele = [1180, 1900, 2560], an = [66, 122, 176];                         // Orte und Beginn der Versuche
  // Weg der Person B
  const W_ = [[0, 640], [34, 640], [62, ziele[0] - 168], [92, ziele[0] - 168], [118, ziele[1] - 168], [146, ziele[1] - 168], [172, ziele[2] - 168], [400, ziele[2] - 168]];
  let x = 640; for (let i = 1; i < W_.length; i++) if (f >= W_[i - 1][0]) x = mische(W_[i - 1][1], W_[i][1], anteil(f, W_[i - 1][0], W_[i][0] - W_[i - 1][0]));
  const geht = W_.some((q, i) => i && q[1] !== W_[i - 1][1] && f >= W_[i - 1][0] && f < q[0]);
  const cam = mische(0, ziele[2] - 1105, (() => { const q = Math.min(Math.max((x - 700) / (ziele[2] - 168 - 700), 0), 1); return q; })());
  let s = S("M-200,640Q300,560 900,630T2000,620T3300,640T4200,630", 3);
  // Baum
  const v1 = f >= an[0] + 8 && f < an[0] + 20 ? 5 * Math.sin((f - an[0]) * 1.6) : 0, bx = ziele[0];
  s += G(0, 0, D(`M${bx - 34},${Y}Q${bx - 20},${Y - 200} ${bx - 40},${Y - 470}H${bx + 62}Q${bx + 44},${Y - 200} ${bx + 70},${Y}Z`, WEISS, 6) + S(`M${bx},${Y - 90}q8,-60 0,-120M${bx + 28},${Y - 250}q-6,-50 0,-100`, 4) + D(`M${bx - 60 + v1},420C${bx - 230 + v1},440 ${bx - 280 + v1},270 ${bx - 170 + v1},220C${bx - 190 + v1},90 ${bx - 20 + v1},30 ${bx + 60 + v1},100C${bx + 180 + v1},50 ${bx + 300 + v1},160 ${bx + 230 + v1},270C${bx + 300 + v1},390 ${bx + 160 + v1},470 ${bx + 70 + v1},420C${bx + 40 + v1},460 ${bx - 40 + v1},460 ${bx - 60 + v1},420Z`, WEISS, 6) + S(`M${bx - 120 + v1},260q30,-30 60,0M${bx + 40 + v1},190q30,-30 60,0M${bx + 90 + v1},330q30,-30 60,0M${bx - 40 + v1},350q26,-26 52,0`, 4));
  if (f >= an[0] + 12) for (const [i, dx] of [[0, -190], [1, 150], [2, 40]]) { const q = Math.min(anteil(f, an[0] + 12 + i * 3, 34) * 1.02, 1); s += G(bx + dx + 26 * Math.sin(q * 9), mische(400, Y - 8, q), D("M-20,0Q0,-18 20,0Q0,18 -20,0Z", WEISS, 4), 40 * Math.sin(q * 9)); }
  // Zaun
  const zx = ziele[1], um = f >= an[1] + 14 ? 78 * Math.min(fall(f, an[1] + 14, 12), 1) : 0;
  s += stange([zx - 10, Y - 210], [zx + 340, Y - 210], 20) + stange([zx - 10, Y - 90], [zx + 340, Y - 90], 20);
  for (let i = 0; i < 5; i++) { const q = V([[-26, 0], [-26, -290], [0, -330], [26, -290], [26, 0]], WEISS, 6) + `<circle cx="0" cy="-210" r="4"/><circle cx="0" cy="-90" r="4"/>`; s += G(zx + 12 + i * 78, Y, q, i === 4 ? um * .98 : 0); }
  // Laterne
  const lx = ziele[2], aus = f >= an[2] + 14;
  s += stange([lx + 14, Y], [lx + 14, 260], 22) + R(lx - 30, Y - 40, 88, 40, WEISS, 6) + V([[lx - 50, 250], [lx - 30, 110], [lx + 58, 110], [lx + 78, 250]], WEISS, 6) + V([[lx - 44, 110], [lx + 14, 50], [lx + 72, 110]], WEISS, 6) + S(`M${lx + 14},110V250`, 4) + (aus ? "" : strahlen(lx + 14, 184, 92, 140, 7, -.3, Math.PI + .3, 6));
  // Person B mit der Klinke
  const i = an.findIndex((q, j) => f >= q && f < (j < 2 ? q + 26 : 999)), t = i >= 0 ? f - an[i] : -1;
  let h = f < 14 ? ["steht", 0] : f < 34 ? ["nimmt", (f - 14) / 1.8] : geht ? ["geht", tritt(x, T_)] : t < 0 ? ["haelt", 0] : t < 6 ? ["setzt", t] : t < 10 ? ["drueckt", t - 6] : t < 14 ? ["drueckt", 14 - t] : t < 26 ? ["lauscht", 0] : f < 226 ? ["ratlos", 0] : f < 250 ? ["zuckt", (f - 226) / 1.6] : ["zuckt", 5];
  if (i >= 0 && i < 2 && t >= 14 && t < 26) h = ["lauscht", 0];
  const qb = hand(B, h, x, Y), kommt = f >= 218;
  let kl;
  if (f < 26) kl = null;
  else if (i >= 0 && (i < 2 ? t >= 5 : t >= 5 && t < 44)) { const w = t < 6 ? 0 : t < 10 ? -34 * (t - 6) / 4 : t < 14 ? -34 * (14 - t) / 4 : i === 2 && t > 26 ? -90 * Math.min(fall(f, an[2] + 26, 8), 1) : 0; kl = G(ziele[i] - 2 + (i === 1 ? 14 : i === 2 ? 16 : 0), Y - 225, klinke(w, .95)); }
  else if (i === 2 && t >= 5) { const q = Math.min(fall(f, an[2] + 44, 13), 1); kl = G(ziele[2] + 16 + 150 * q, mische(Y - 225, Y - 26, q), klinke(-90, .95), 90 * q); }
  else if (i >= 0) { const q = weg(f, an[i], 5), g = hand(B, ["haelt", 0], x, Y); kl = G(mische((g[0][0] + g[1][0]) / 2 + 74, ziele[i] - 2 + (i === 1 ? 14 : i === 2 ? 16 : 0), q), mische(g[0][1] - 4, Y - 225, q), klinke(0, .8 + .15 * q)); }
  else { const g = qb[0], g2 = qb[1]; kl = G((h[0] === "geht" || h[0] === "haelt" ? (g[0] + g2[0]) / 2 + 74 : g[0] + 74), g[1] - 4, klinke(0, .8)); }
  // Person A: Kissen mit Klinke, später eine ganze Kiste
  const ax = kommt ? mische(ziele[2] - 1500, ziele[2] - 690, anteil(f, 218, 36)) : 330, ha = kommt ? (f < 254 ? ["traegt", tritt(ax, T_)] : ["steht", 0]) : f < 26 ? ["reicht", 0] : ["gibt", (f - 26) / 1.6], qa = hand(A, ha, ax, Y);
  let a = mensch(A, ha, ax, Y);
  if (kommt) a += G(qa[0][0] + 74, qa[0][1] + 40, [[-70, -78, -30], [-20, -96, 14], [36, -84, -8], [76, -92, 30], [0, -120, 60], [54, -122, -46]].map(([q, r, w]) => G(q, r, klinke(0, .62, WEISS), w + 90)).join("") + V([[-120, -60], [130, -60], [112, 60], [-102, 60]], WEISS, 7) + S("M-114,-18H122M-108,22H116", 4)) + G(0, 0, K(qa[0][0], qa[0][1], 17, WEISS, 5));
  else if (f < 26) a += G(qa[0][0] + 62, qa[0][1] + 14, D("M-74,0Q-84,-22 -66,-24H66Q84,-22 74,0Q84,24 66,26H-66Q-84,24 -74,0Z", WEISS, 6)) + G(qa[0][0] + 98, qa[0][1] - 60, klinke(0, .8)) + glanz(qa[0][0] + 70, qa[0][1] - 60, 6);
  else if (f < 60) a += G(qa[0][0] + 40, Math.min(qa[0][1] + 14, Y - 60), D("M-74,0Q-84,-22 -66,-24H66Q84,-22 74,0Q84,24 66,26H-66Q-84,24 -74,0Z", WEISS, 6));
  let z = "";
  if (i >= 0 && t >= 9 && t < 15) z += strahlen(ziele[i] - 90, Y - 190, 50, 84, 3, 1.1, 2.4, 6);
  if (f >= an[2] + 57 && f < an[2] + 62) z += strahlen(ziele[2] + 130, Y - 20, 80, 120, 5, -Math.PI, 0, 6);
  return `<g transform="translate(${r1(-cam)} 0)">${s}${boden(Y, -200, 3600, 23)}${a}${mensch(B, h, x, Y)}${kl || ""}${z}</g>`;
}) };

/* ---- 452 Leiter an der falschen Wand ------------------------------------ */
const p42wand = { n: 276, ...eigen(f => {
  const Y = 900, M = "p42-wand", U = 1.44 * 2.5, SP = 22 * U, X = 900, N = 13, OB = Y - N * SP, hw = 20 * U;
  const flagge = (x, y, g = 1, t = 0, farbe = GRUEN) => G(x, y, stange([0, 0], [0, -230], 11) + D(`M6,-228Q50,${r1(-246 + 8 * Math.sin(t))} 92,-226T176,${r1(-222 + 8 * Math.sin(t + 1))}V-116Q134,-100 92,-118T6,-116Z`, farbe, 7), 0, g);
  const steigt = 48, bis = steigt + N * 8, hoch = anteil(f, steigt, N * 8), stufe = (f - steigt) % 16;
  const y = Y - N * SP * hoch;
  // Kamera: folgt nach oben, fährt dann zurück
  const z = weg(f, 176, 30), folgt = Math.max(0, Y - y - 330), g = mische(1, .62, z), cx = mische(960, 1560, z), cy = mische(540 - folgt, 260, z);
  // Falsches Haus: Mauer bis oben, Fenster zu
  let s = boden(Y, -900, 3400, 29);
  s += R(430, OB, 860, Y - OB, WEISS, 7);
  for (let e = 0; e < 4; e++) for (const x of [490, 1070]) s += R(x, OB + 90 + e * 245, 160, 150, RP, 5) + S(`M${x},${OB + 140 + e * 245}h160M${x},${OB + 190 + e * 245}h160`, 4);
  for (let i = 0; i < 24; i++) { const x = 700 + 330 * zufall(i * 3), yy = OB + 40 + (Y - OB - 80) * zufall(i * 7 + 2); if (Math.abs(x + 30 - X) > hw + 50) s += S(`M${r1(x)},${r1(yy)}h36M${r1(x + 18)},${r1(yy)}v15h36`, 3); }
  s += R(400, OB - 24, 920, 30, WEISS, 7);
  // Auf dem Dach ist nichts als ein Schornstein
  s += R(1150, OB - 154, 74, 130, WEISS, 6) + R(1138, OB - 172, 98, 24, WEISS, 6);
  // Das richtige Haus nebenan: Tür offen, ebener Weg, Fahne
  const hx = 2010;
  s += R(hx, 480, 660, 420, WEISS, 7) + V([[hx - 50, 480], [hx + 330, 230], [hx + 710, 480]], WEISS, 7) + S(`M${hx + 130},430h90M${hx + 300},330h80M${hx + 420},420h100`, 4) + R(hx + 100, 590, 190, 310, RP, 7) + V([[hx + 100, 590], [hx + 40, 610], [hx + 40, 916], [hx + 100, 900]], WEISS, 7) + R(hx + 390, 600, 170, 150, PAPIER, 6) + S(`M${hx + 475},600v150M${hx + 390},670h170`, 4) + flagge(hx + 330, 236, 1.05, f * .16);
  // Leiter
  s += stange([X - hw, Y], [X - hw, OB - 70], 15) + stange([X + hw, Y], [X + hw, OB - 70], 15); for (let i = 1; i <= N; i++) s += stange([X - hw + 4, Y - i * SP + SP - 14 - 7], [X + hw - 4, Y - i * SP + SP - 14 - 7], 9);
  // Person
  let h, x = X, py = y, sp = 1;
  if (f < 18) { x = 560; h = ["plan", f < 10 ? 0 : 1]; } else if (f < 30) { x = 560; h = ["zeigt", (f - 18) / 1.5]; }
  else if (f < 44) { x = mische(560, X, anteil(f, 30, 14)); h = ["geht", tritt(x, 2.5)]; } else if (f < steigt) h = ["steht", 0];
  else if (f < bis) h = ["klettert", stufe]; else if (f < bis + 10) h = ["stolz", 0]; else if (f < 176) h = ["oben", 1]; else if (f < 184) h = ["oben", 2]; else if (f < 226) h = ["schaut", (f - 184) / 1.6]; else h = ["kopf", (f - 226) / 1.6];
  if (f >= bis) py = OB - 24;
  let p = mensch(M, h, x, py, sp);
  const blatt_ = (bx, by, w) => G(bx, by, R(-56, -72, 112, 144, WEISS, 6) + flagge(-28, 44, .4, 0, WEISS), w);
  if (f < 30) { const q = hand(M, h, x, py)[0]; p += blatt_(q[0] + 48, q[1] - 34, 6) + K(q[0], q[1], 15, WEISS, 5); }
  else { const q = anteil(f, 30, 16); if (q < 1) s += blatt_(710 - 60 * Math.sin(q * 5), mische(650, Y - 16, q), 6 + 80 * q); else s += G(690, Y - 6, V([[-80, 0], [50, 0], [80, -12], [-50, -12]], WEISS, 5)); }
  if (f > 100 && f < bis) { const t = (f - 100) % 14; if (t < 9) p += D(`M${X + 74 + t * 5},${r1(y - 350 - t * 4 + t * t * .9)}q10,16 0,22q-10,-6 0,-22Z`, WEISS, 4) + D(`M${X - 74 - t * 5},${r1(y - 340 - t * 3 + t * t * .9)}q10,16 0,22q-10,-6 0,-22Z`, WEISS, 4); }
  return `<g transform="translate(960 540) scale(${Math.round(g * 1000) / 1000}) translate(${r1(-cx)} ${r1(-cy)})">${s}${p}</g>`;
}) };

/* ---- 462 Wasserwaage (kurz) --------------------------------------------- */
const p42waage = { n: 114, ...eigen(f => {
  const A = "p42-waage-a", B = "p42-waage-b", DX = 250, DY = 719, L = 1420, HO = 170, W0 = 4.4, Yb = 960;
  // Winkel der Waage: rechts tief, beim Heben schwingt sie ein
  const u = f < 20 ? 0 : f < 54 ? haus(anteil(f, 20, 34)) * .35 + .65 * anteil(f, 20, 34) : 1 + .09 * feder(f, 54, 14), w = W0 * (1 - u) + (f < 20 ? .5 * Math.sin(f * .5) : 0);
  // Die Blase folgt träge
  const alt = q => { const v = q < 20 ? 0 : q < 54 ? haus(anteil(q, 20, 34)) * .35 + .65 * anteil(q, 20, 34) : 1 + .09 * feder(q, 54, 14); return 1 - v; }, lag = alt(f - 5) , mitte = f >= 62, bx = -118 * lag - 10 * feder(f, 60, 12) * (f < 90 ? 1 : 0);
  const waage = R(0, -HO, L, HO, WEISS, 8) + S(`M24,${-HO + 26}H${L - 24}M24,-26H${L - 24}`, 4) + R(480, -HO + 34, 460, HO - 68, PAPIER, 7) + `<rect x="${r1(710 + bx - 62)}" y="${-HO + 48}" width="124" height="${HO - 96}" rx="37" fill="${mitte ? GRUEN : WEISS}" stroke="${INK}" stroke-width="6"/>` + S(`M638,${-HO + 34}v${HO - 68}M782,${-HO + 34}v${HO - 68}`, 6) + K(130, -HO / 2, 40, PAPIER, 6) + K(L - 130, -HO / 2, 40, PAPIER, 6);
  const hb = mitte ? ["froh", (f - 62) / 1.6] : ["wankt", Math.floor(f / 7) % 2], O = -HO;
  // Haus, Baum, Laterne und eine Person stehen auf der Waage, alles neigt sich mit
  const oben = R(150, O - 300, 330, 300, WEISS, 6) + V([[110, O - 300], [315, O - 470], [520, O - 300]], WEISS, 6) + R(200, O - 170, 90, 170, RP, 5) + R(340, O - 210, 90, 90, PAPIER, 5) + S(`M385,${O - 210}v90M340,${O - 165}h90`, 4) +
    stange([1130, O], [1130, O - 200], 20) + D(`M1130,${O - 190}C980,${O - 180} 960,${O - 330} 1050,${O - 360}C1060,${O - 460} 1200,${O - 460} 1215,${O - 360}C1300,${O - 330} 1280,${O - 180} 1130,${O - 190}Z`, WEISS, 6) + S(`M1070,${O - 300}q22,-22 44,0M1150,${O - 360}q22,-22 44,0M1160,${O - 250}q22,-22 44,0`, 4);
  const bild = `<g transform="translate(${DX} ${DY}) rotate(${r1(w * 10) / 10})">${S("M-900,-470Q-300,-560 200,-480T1200,-490T2600,-470", 3)}${oben}${mensch(B, hb, 760, O)}${waage}</g>`;
  // Links ein Auflager, rechts hebt eine Person
  const a = w * Math.PI / 180, ex = DX + L * Math.cos(a), ey = DY + L * Math.sin(a);
  const i = Math.min(Math.max(u, 0), 1) * 13, ha = mitte ? ["froh", 0] : f < 20 ? ["steht", 0] : ["hebt", i], q0 = MASS[A][ha[0]][nummer(A, ha[0], ha[1])];
  const px = ex - 34 + 34 * 1.44 * 2.7, hy = Yb + q0[0][1];
  const t = mitte && f < 78 ? strahlen(DX + 710, DY - HO / 2, 270 + (f - 62) * 2, 310 + (f - 62) * 3, 2, 0, Math.PI, 7) : "";
  return S(`M-40,${Yb}H1960`, 5) + V([[DX - 90, Yb], [DX + 20, DY + 8], [DX + 60, DY + 8], [DX + 170, Yb]], WEISS, 7) + S(`M${DX - 34},${DY + 130}H${DX + 114}`, 7) + bild + mensch(A, ha, px, Yb, -1) + (f >= 22 && f < 54 ? S(`M${r1(px + 84)},590l34,-22M${r1(px + 92)},650h40M${r1(px + 70)},540l20,-32`, 6) : "") + t;
}) };

Object.assign(EFFEKTE, { p42zelt, p42leiter, p42stein, p42hammer, p42geruest, p42loch, p42klotz, p42klinke, p42wand, p42waage });
}
