/* Metaphern, Paket 42: Baustelle und Werkstatt (315, 359, 362, 407, 416, 417, 418, 419, 452, 462). Figuren aus kern/mensch.js */
"use strict";
{
/* ---- Figur: Haltungen nacheinander, Kurzformen für Arme ---- */
const M = MENSCH;
/* [[Beginn, Dauer, {Haltung}], …]: jede geht weich in die nächste über */
const folge = (f, p) => { let h = p[0][2]; for (const [ab, n, z] of p.slice(1)) if (f > ab) h = M.misch(h, z, M.weich((f - ab) / n)); return h; };
/* Arme nach nah und fern statt links und rechts */
const paar = (blick, nah, fern) => Math.sin(blick * Math.PI / 180) < -0.01 ? [fern, nah] : [nah, fern];
/* Hände an den Kopf (seitlich) oder eine Hand ans Kinn; h: Haltung mit x, y, g, blick */
const kopfHalten = h => { const [x, y] = M.stelle(h).kopf, g = h.g || 3, r = Math.sin((h.blick || 0) * Math.PI / 180), st = Math.abs(r); return [-1, 1].map(s => { const nah = s * r < 0; return { zu: [x + s * (17 - (nah ? 0 : 3) * st) * g, y - (3 + (nah ? 5 : 0) * st) * g], hand: "offen", handwinkel: nah ? -28 * st : 0 }; }); };
const kinn = h => { const [x, y] = M.stelle(h).kopf, g = h.g || 3, r = Math.sin((h.blick || 0) * Math.PI / 180); return { zu: [x + 9 * r * g, y + 16 * g], lage: "vorn" }; };
const GROSS = { augen: "gross", brauen: "hoch" }, STAUNT = { augen: "gross", brauen: "hoch", mund: "staunen" }, SORGE = { augen: "gross", brauen: "sorge", mund: "klein" }, FROH = { augen: "froh", mund: "lachen" };
/* Schweiß springt wie bei einem Springbrunnen gleichmäßig nach beiden Seiten vom Kopf: Mitte k, Halbmesser r */
function schweiss([x, y], r, f, g = 1) {
  let s = ""; for (let i = 0; i < 6; i++) { const u = ((f + i * 6) % 20) / 20, sd = i % 2 ? 1 : -1, a = 0.35 + 0.32 * (i >> 1), px = x + sd * (r * 0.92 + 14 * g + 88 * g * u * Math.cos(a)), py = y - r * 0.62 - 120 * g * u * Math.sin(a) + 135 * g * u * u; s += `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(sd * (60 + 80 * u))}) scale(${(g * (1.15 - 0.4 * u)).toFixed(2)})"><path d="M0,-18Q14,6 0,13Q-14,6 0,-18Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/></g>`; }
  return s;
}
/* ---- Bewegung der Figuren (gleich in allen nachgebesserten Paketen) ----
   spiel(f, start, [[ab, dauer, { … }], [ab, "geh", x, { takt, schritt, lauf, y }], …]) → Angaben für MENSCH.stelle().
   Jeder Eintrag ändert nur, was er nennt; der Rest bleibt. Gegangen wird in Blickrichtung, beim Drehen setzt die Figur die Füße um. */
const fussstand = (x, y, g, blick) => MENSCH.stand(x, y, blick, g);
function spiel(f, start, liste) {
  let P = { g: 3, blick: 0, arme: [{}, {}], ...start };
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const o = { von: [P.x, P.y], bis: [q, mehr.y ?? P.y], g: P.g, ab, ...mehr }; delete o.y; delete o.arme;
      const s = MENSCH.gang(f, o), d = f - ab, haelt = mehr.arme;
      if (d < s.dauer) { const an = Math.min(d / 8, (s.dauer - d) / 8, 1); return MENSCH.antritt(P, { ...s, arme: [0, 1].map(i => haelt ? haelt[i] || s.arme[i] : ({ von: P.arme[i] || {}, nach: s.arme[i], t: MENSCH.weich(an) })), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) }, d); }
      P = { ...P, x: q, y: mehr.y ?? P.y, blick: s.blick };
    } else if (n === "spring") {                                  // [ab, "spring", x, { n, hoch, y, arme }]: in die Knie, Flug, Landung bei x
      const d = mehr.n || 20, u = (f - ab) / d, yz = mehr.y ?? P.y;
      if (u < 1) { const s = MENSCH.sprung(u, mehr.hoch || 12, { x: P.x, y: mische(P.y, yz, Math.min(Math.max((u - .34) / .4, 0), 1)), g: P.g, blick: P.blick, weit: q - P.x }), an = Math.min(u / .32, (1 - u) / .32, 1); return { ...P, ...s, arme: mehr.arme || [0, 1].map(i => ({ von: P.arme[i] || {}, nach: s.arme[i], t: MENSCH.weich(an) })), lid: 0 }; }
      P = { ...P, x: q, y: yz };
    } else {
      const u = MENSCH.weich(anteil(f, ab, n)), Z = { ...P, ...q };
      if (u >= 1) { P = Z; continue; }
      const M = MENSCH.misch(P, Z, u);
      if (Z.blick !== P.blick && !P.beine && !Z.beine) {
        const a = fussstand(P.x, P.y, P.g, P.blick), b = fussstand(Z.x, Z.y, Z.g, Z.blick);
        M.beine = a.map((p, i) => { const t = MENSCH.weich(anteil(f, ab + (i ? n * .4 : 0), n * .6)); return { fuss: [mische(p.fuss[0], b[i].fuss[0], t), mische(p.fuss[1], b[i].fuss[1], t) - 2.4 * P.g * Math.sin(Math.PI * t)] }; });
      }
      P = M;
    }
  }
  return { ...P, beine: P.beine || fussstand(P.x, P.y, P.g, P.blick), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) };
}
/* Standfläche statt Horizontlinie: y ist die Höhe, auf der Füße und Dinge stehen */
const boden = (links, rechts, y, tiefe = 110, mehr = {}) => NATUR.platte(links, rechts, y, { tiefe, dicke: 18, ...mehr });

/* Hüte sind weiß gefüllt: schwarze Hüte aus dem Bestand werden Umriss mit schwarzem Band */
function weisserHut(...namen) {
  for (const n of namen) { const l = KOPF[n]; if (!l || l.weiss) continue; for (const b of Object.keys(l)) l[b] = l[b].map(t => t.replace(/fill="(#0{6}|#F{6})"/g, (_, c) => c === "#000000" ? `fill="${WEISS}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"` : `fill="${INK}"`)); Object.defineProperty(l, "weiss", { value: true }); }
}

/* ---- Striche und Flächen ------------------------------------------------ */
const setze = (g, svg) => { if (g.p42 !== svg) { g.p42 = svg; g.innerHTML = svg; } };
/* Liniendicken: 5 für Umrisse, 3,5 innen; dicker nur, was selbst ein Ding ist */
const dick = w => w && w < 4.3 ? 3.5 : w <= 9 && w ? 5 : w;
const R = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(b, 0))}" height="${r1(Math.max(h, 0))}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}" stroke-linejoin="round"/>`;
const S = (d, w = 5, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${farbe === INK ? dick(w) : w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const V = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}" stroke-linejoin="round"/>`;
const D = (d, fill = WEISS, w = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const K = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}"/>`;
const G = (x, y, svg, w = 0, g = 1) => `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}${g !== 1 ? ` scale(${Math.round(g * 1000) / 1000})` : ""}">${svg}</g>`;
/* Stange mit Tintenrand von a nach b */
const stange = (a, b, w = 14, farbe = WEISS) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * (w / 2 + 2), (b[0] - a[0]) / l * (w / 2 + 2)]; return V([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], farbe, 5); };
const haken = (x, y, g, w = 5) => S(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
/* Kurze Striche rund um eine Stelle */
const strahlen = (x, y, a, b, n, w0 = 0, w1 = PI2) => S([...Array(n)].map((_, i) => { const q = w0 + (w1 - w0) * i / (w1 - w0 > 6.2 ? n : Math.max(n - 1, 1)); return `M${r1(x + a * Math.cos(q))},${r1(y + a * Math.sin(q))}L${r1(x + b * Math.cos(q))},${r1(y + b * Math.sin(q))}`; }).join(""));
const treffer = (f, ab, x, y, a = 26, b = 62, n = 5, w0 = -Math.PI, w1 = 0) => f >= ab && f < ab + 5 ? strahlen(x, y, a + (f - ab) * 5, b + (f - ab) * 7, n, w0, w1) : "";
const RP = "url(#p42-r)", grund = `<defs>${RASTER("p42-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`;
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
/* Schwarze Dinge: weiße Innenlinien; die Leiter mit schwarzen Holmen und Sprossen */
const hell = (d, w = 3) => S(d, w, WEISS), leiterS = (x, u, o, { breit, sprosse, dicke }) => NATUR.leiter(x, u, o, { breit, sprosse, dicke, strich: 6 }).replace(/fill="#(F{6}|f{3,6}|FFF)"/g, `fill="${INK}"`);
const wolke = (x, y, b, form = 0) => NATUR.wolke(x, y, b, { form });
/* Verlauf durch Stützwerte: [[Bild, Wert, …], …]; hart: diese Strecken beschleunigt statt weich (Schläge) */
const lauf = (f, l) => { if (f <= l[0][0]) return l[0].slice(1); for (let i = 1; i < l.length; i++) if (f < l[i][0]) { const n = l[i][0] - l[i - 1][0], t = (f - l[i - 1][0]) / n, u = n <= 5 ? t * t : haus(t); return l[i].slice(1).map((v, k) => mische(l[i - 1][k + 1], v, u)); } return l.at(-1).slice(1); };
/* Mütze und Zylinder bleiben schwarz: eigene Kopie, bevor ein anderes Paket die Hüte weiß füllt */
const schwarz = n => { const k = "schwarz-" + n; if (!KOPF[k] && KOPF[n]) KOPF[k] = Object.fromEntries(Object.entries(KOPF[n]).map(([a, b]) => [a, Array.isArray(b) ? [...b] : b])); return k; };
["barett", "zylinder"].forEach(schwarz);
const eigen = zeichne => ({ bild: zeichne, baue(svg) { ["barett", "zylinder"].forEach(schwarz); weisserHut("beanie"); svg.innerHTML = grund; this.g = svg.lastElementChild; }, zeige(f) { setze(this.g, zeichne(f)); } });
const RUHT = [{}, {}], SCHWER = { brauen: "tief", mund: "gepresst" };

/* ---- 315 Zelt statt Haus ------------------------------------------------
   Drinnen wird gearbeitet, freitags kommt jemand und holt die Stange. Beim zweiten Mal kommt Beton, und es wird ein Haus. */
const zelttuch = p => {                                         // Dach: linke Traufe, Spitze, rechte Traufe
  const [a, b, c] = p; return D(`M${ecken([a])}Q${ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 34]])} ${ecken([b])}Q${ecken([[(b[0] + c[0]) / 2, (b[1] + c[1]) / 2 + 34]])} ${ecken([c])}` + [...Array(8)].map((_, i) => { const u = 1 - (i + 1) / 8, m = 1 - (i + .5) / 8, q = v => [mische(a[0], c[0], v), mische(a[1], c[1], v)]; const [mx, my] = q(m), [x, y] = q(u); return `Q${r1(mx)},${r1(my + 62)} ${r1(x)},${r1(y)}`; }).join("") + "Z") +
    S(`M${ecken([b])}L${ecken([[mische(a[0], c[0], .33), mische(a[1], c[1], .33) + 4]])}M${ecken([b])}L${ecken([[mische(a[0], c[0], .67), mische(a[1], c[1], .67) + 4]])}`, 3.5);
};
const p42zelt = { n: 360, ...eigen(f => {
  const Y = 880, g = 3.7, ZIEHT = 86, LIEGT = 98, AUF = 150, KOMMT = 164, KIPPT = 212, HART = 252, HAUS = 256;
  let s = boden(90, 2100, Y);
  // Kalender: fünf Felder, freitags ist das letzte voll
  const tag = f < 14 ? 3 : f < 40 ? 4 : f < 128 ? 5 : f < 134 ? 0 : Math.min(Math.floor((f - 134) / 8) + 1, 5);
  s += stange([1660, Y - 34], [1660, 330], 14) + R(1452, 130, 416, 200) + S("M1452,184H1868M1520,112v36M1800,112v36");
  for (let i = 0; i < 5; i++) s += R(1474 + i * 76, 214, 64, 82, i === 4 ? RP : WEISS, 3.5) + (i < tag ? S(`M${1486 + i * 76},232l40,46m0,-46l-40,46`) : "");
  // Der Beton läuft als Platte unter das Zelt
  const sx = mische(1420, 330, anteil(f, KIPPT + 12, 30)), hart = f >= HART;
  if (f >= KIPPT + 12) s += hart ? D(`M352,${Y - 52}H1398L1424,${Y + 26}H326ZM326,${Y + 26}v13H1424v-13`, GRUEN) : D(`M1398,${Y - 52}H${r1(sx + 40)}Q${r1(sx - 34)},${Y - 20} ${r1(sx)},${Y + 26}H1424Z`, RP);
  // Zustand des Zelts: 0 steht, 1 rechte Traufe sackt, 2 liegt
  const sackt = fall(f, ZIEHT + 2, 10), liegt = f < LIEGT ? 0 : fall(f, LIEGT, 12), auf = f < AUF ? 0 : Math.min(weg(f, AUF, 16) + .05 * feder(f, AUF + 12, 12), 1.03);
  const l = [mische(380, 400, liegt), mische(480, 872, liegt)], m = [mische(860, 820, liegt), mische(mische(235, 262, sackt), 600, liegt)], r = [mische(mische(1340, 1300, sackt), 1330, liegt), mische(mische(480, 740, sackt), 872, liegt)];
  if (f >= AUF) { const h = [[380, 480], [860, 235], [1340, 480]]; [l, m, r].forEach((q, i) => { q[0] = mische(q[0], h[i][0], auf); q[1] = mische(q[1], h[i][1], auf); }); }
  const rp = f < 80 || f >= AUF, zu = f >= LIEGT && auf < .98, haus_ = f >= HAUS, wand = weg(f, HAUS, 18), dach = fall(f, HAUS + 6, 13);
  if (!zu) s += V([[430, Y], [430, 470], [860, 250], [1290, rp ? 470 : 470 + 270 * sackt], [1290, Y]]) + S(`M560,${Y}V420M1160,${Y}V${r1(rp ? 420 : 420 + 200 * sackt)}`, 3.5);
  if (haus_ && dach >= 1) s += V([[440, Y], [440, 436], [860, 198], [1280, 436], [1280, Y]]);
  if (haus_) s += R(540, 470, 130, 150) + S("M605,470v150M540,545h130", 3.5);
  if (!zu) {
    const t = Math.floor(f / 4) % 2 * 7, tippt = [{ zu: [898, 734 - t], hand: "offen" }, { zu: [910, 727 + t], hand: "offen" }];
    const a = spiel(f, { x: 806, y: Y, g, blick: 90, wer: "brille", arme: tippt, huefte: [0, 0], seh: [.3, .5], mund: "ruhig", saat: 2 }, [[68, 6, { seh: [.6, -.2], ...STAUNT }], [90, 6, { kopf: { neig: -8 }, seh: [0, -1] }], ...(f >= AUF ? [[AUF, 1, { kopf: { neig: 0 }, augen: "punkt", brauen: "keine", mund: "ruhig", seh: [.3, .5] }]] : []), [HAUS + 14, 8, { ...STAUNT, seh: [0, -1], kopf: { neig: -10 } }], [HAUS + 40, 10, { ...FROH, kopf: { neig: 0 } }]]);
    a.beine = [{ fuss: [844, Y] }, { fuss: [852, Y - 8] }]; a.sitz = [800, Y - 60];
    s += (haus_ && dach >= 1 ? "" : stange([720, Y - 4], [720, 322], 12)) + stange([430, Y], [430, 470], 12) + (rp ? stange([1290, Y], [1290, 470], 12) : "");
    s += R(738, Y - 60, 126, 60) + S(`M738,${Y - 44}h126`, 3.5) + M.zeichne(a) + S(`M900,762V${Y}M1130,762V${Y}`, 12) + R(868, 742, 290, 20) + D("M886,740h120l46,-104h-12l-46,104z", INK) + S("M1080,742v-44h30v44");
  } else {
    // Das Tuch liegt über Kopf und Bildschirm, darunter wird weitergearbeitet
    const h = 1 - liegt, t = Math.floor(f / 4) % 2 * 5, q = (x, y0) => `${r1(x)},${r1(y0 - h * 220)}`;
    if (auf < .03) s += D(`M360,${Y}Q520,${Y - 30} ${q(640, 760)}Q${q(694, 524 - t)} ${q(806, 516 - t)}Q${q(900, 516)} ${q(925, 650)}Q${q(985, 690 + t)} ${q(1040, 628 + t)}Q${q(1120, 610)} ${q(1150, 740)}Q1260,${Y - 40} 1370,${Y}Z`) + S(`M694,600Q664,740 604,860M814,540Q824,700 774,850M930,680Q940,780 1000,860M1060,650Q1060,760 1130,850M1150,750Q1190,820 1260,860`, 3.5) + (f > 112 && f % 16 < 8 ? S("M950,560v-44M1004,574l26,-36M898,530l8,-40") : "");
    else { const e = mische(740, 470, auf), e0 = mische(560, 430, auf), e1 = mische(1160, 1290, auf), sp = mische(520, 250, auf); s += V([[430, Y], [e0, e], [860, sp], [e1, e], [1290, Y]]) + S(`M860,${r1(sp)}Q800,${r1(e)} 700,${Y - 20}M860,${r1(sp)}Q920,${r1(e)} 1020,${Y - 20}M${r1(e0 + 30)},${r1(e)}Q560,${r1(e + 120)} 500,${Y - 20}M${r1(e1 - 30)},${r1(e)}Q1160,${r1(e + 120)} 1220,${Y - 20}`, 3.5); }
  }
  if (!zu && dach <= 0) s += zelttuch([l, m, r]);
  if (haus_) {
    const h = 440 * wand;
    for (const x of [392, 1244]) { s += R(x, Y - h, 84, h); for (let i = 1; i < 10; i++) if (i * 44 < h) s += S(`M${x},${Y - i * 44}h84M${x + (i % 2 ? 28 : 56)},${Y - i * 44}v44`, 3.5); }
    s += dach > 0 ? G(0, -620 * (1 - dach), R(1090, 150, 74, 180) + V([[330, 440], [860, 136], [1390, 440], [1390, 500], [860, 200], [330, 500]]) + S("M462,366l0,58M594,290v58M727,214v58M993,214v58M1126,290v58M1258,366v58", 3.5)) : "";
    s += treffer(f, HAUS + 19, 330, 470, 10, 60, 3, Math.PI * .8, Math.PI * 1.2) + treffer(f, HAUS + 19, 1390, 470, 10, 60, 3, -.6, .6);
  }
  // Wer die Stange holt
  if (f < 200 && f < KOMMT) {
    const zu2 = (x, y) => [{ zu: [x, y + 44], hand: "faust", haelt: true }, { zu: [x, y], hand: "faust", haelt: true }];
    const b = spiel(f, { x: 2010, y: Y + 4, g, blick: 270, wer: "helm", saat: 4, mund: "ruhig" }, [[2, "geh", 1392, { takt: 7, schritt: 21 }], [68, 9, { arme: zu2(1292, 660), ...SCHWER }], [ZIEHT - 6, 10, { arme: zu2(1312, 650), lehne: -11 }], [102, 9, { arme: [{ winkel: [0, 12], hand: "faust", haelt: true }, { winkel: [0, 12], hand: "faust", haelt: true }], lehne: 0, brauen: "keine", mund: "laecheln" }], [112, 11, { blick: 450 }], [123, "geh", 2140, { takt: 6, schritt: 22, arme: [null, { winkel: [2, 10], hand: "faust", haelt: true }] }]]);
    const h = M.stelle(b).haende, u = weg(f, 102, 9), bl = Math.sin(b.blick * Math.PI / 180), w = mische(9 * weg(f, ZIEHT - 6, 10), 90, u) * Math.PI / 180, lang = 200 * (u > 0 ? mische(1, Math.max(Math.abs(bl), .12), u) : 1), mitte = f < 77 ? [1290, 676] : [mische((h[0][0] + h[1][0]) / 2, h[1][0], u), mische((h[0][1] + h[1][1]) / 2, h[1][1], u)];
    const st = f >= 80 ? stange([mitte[0] + lang * Math.sin(w), mitte[1] - lang * Math.cos(w)], [mitte[0] - lang * Math.sin(w), mitte[1] + lang * Math.cos(w)], 12) : "";
    s += M.zeichne({ ...b, [bl > 0.1 ? "hinten" : "ding"]: st });
  } else {
    // Zweiter Besuch: Schubkarre mit Beton
    const griff = [{ winkel: [20, 12], hand: "faust" }, { winkel: [20, 12], hand: "faust" }], kx = 1500;
    const p = { x: 2210, y: Y + 4, g, blick: 270, wer: "helm", saat: 4, mund: "ruhig", arme: griff }, Kip = [{ winkel: [62, 30], hand: "faust" }, { winkel: [62, 30], hand: "faust" }];
    const b = spiel(f, p, [[KOMMT, "geh", kx + 290, { takt: 6, schritt: 22, arme: griff }], [KIPPT, 12, { arme: Kip, lehne: 6, ...SCHWER }], [KIPPT + 34, 11, { arme: griff, lehne: 0 }], [HAUS + 2, 9, { arme: RUHT, ...STAUNT, lehne: -4 }], [HAUS + 24, "geh", 1428, { takt: 7, schritt: 20 }], [HAUS + 74, 10, { arme: [{ zu: [1336, 640], hand: "offen" }, { zu: [1336, 690], hand: "offen" }], lehne: 9, augen: "kneifen", ...SCHWER }], [HAUS + 86, 9, { lehne: 15 }]]);
    if (f > HAUS + 96) b.lehne = 13 + 2 * Math.sin((f - HAUS) * .5) * (f < 346 ? 1 : 0);
    const st = M.stelle(b), los = f >= HAUS + 2, gp = los ? [kx + 226, Y - 98] : st.haende[1], rx = Math.max(b.x - 290, kx), a = Math.atan2(gp[1] - (Y - 40), gp[0] - rx) * 180 / Math.PI + 14, voll = f < KIPPT + 14;
    s += (los ? "" : "") + S(`M${r1(rx)},${Y - 36}L${r1(gp[0] + 20)},${r1(gp[1])}`, 13) + G(rx, Y - 36, D("M-34,-96L166,-96L120,-14L26,-14Z", INK) + hell("M-14,-82H146M32,-28H112") + (voll ? D("M-24,-98Q20,-150 70,-128Q120,-144 156,-98Z", RP) : "") + S("M118,-14l20,48", 10), Math.min(a + 2, 0)) + K(rx, Y - 32, 36) + K(rx, Y - 32, 6, INK, 2);
    if (f >= KIPPT + 8 && f < KIPPT + 34) s += D(`M${r1(rx - 62)},${Y - 110}Q${r1(rx - 110)},${Y - 80} ${r1(rx - 100)},${Y + 8}h52Q${r1(rx - 56)},${Y - 60} ${r1(rx - 30)},${Y - 84}Z`, RP);
    s += st.svg; if (f >= HAUS + 88) s += schweiss(st.kopf, 15.5 * g, f, .8);
  }
  return s;
}) };

/* ---- 359 Leiter ohne Sprossen ------------------------------------------- */
/* Hauswand mit der Tür weit oben, für 359, 969 und 971; offen: 0 zu, 1 auf */
const p42haus = offen => {
  const Y = 900, X = 960, SP = 48, OB = Y - 10 * SP, HB = Y - 66;
  let s = R(330, -60, 1260, HB + 60) + R(330, HB - 44, 1260, 44, RP) + [...Array(26)].map((_, i) => { const x = 350 + 1160 * zufall(i * 3 + 1), y = 40 + 700 * zufall(i * 5 + 2); return x > 740 && x < 1140 || y > 90 && y < 370 && (x < 670 || x > 1180 && x < 1480) ? "" : S(`M${r1(x)},${r1(y)}h44M${r1(x + 22)},${r1(y)}v18h44`, 3.5); }).join("");
  s = boden(170, 1750, Y + 10, 170) + s;
  for (const x of [440, 1260]) s += R(x, 120, 200, 210, PAPIER) + S(`M${x + 100},120v210M${x},225h200`, 3.5) + R(x - 16, 330, 232, 18) + R(x - 10, 102, 220, 18);
  s += R(X - 130, 34, 260, OB - 34, WEISS) + `<rect x="${X - 118}" y="46" width="236" height="${OB - 46}" fill="${INK}"/>` + (offen < .92 ? R(X - 118, 46, 236 * (1 - offen) + 14 * offen, OB - 46) + (offen < .05 ? R(X - 88, 74, 176, 116, WEISS, 3.5) + R(X - 88, 290, 176, 82, WEISS, 3.5) : "") + (offen < .3 ? K(X + 90, 250, 9, INK, 2) : "") : V([[X - 130, 36], [X - 200, 56], [X - 200, OB + 14], [X - 130, OB - 2]]) + K(X - 184, 240, 6, INK, 2)) + R(X - 150, OB, 300, 20);
  return s;
};
const p42leiter = { n: 330, ...eigen(f => {
  const Y = 900, X = 960, SP = 48, OB = Y - 10 * SP, g = 3.4, hw = 26 * g, C0 = 1410;
  let s = p42haus(weg(f, 252, 12));
  const latte = (x, y, w = 0, fill = WEISS, br = 1) => G(x, y, R((-hw - 12) * br, -9, (2 * hw + 24) * br, 18, fill === WEISS ? INK : fill) + (fill === WEISS ? hell(`M${r1((-hw - 4) * br)},0H${r1((hw + 4) * br)}`) : ""), w), zeile = i => Y - i * SP;
  s += stange([X - hw, Y + 6], [X - hw, OB + 22], 12, INK) + stange([X + hw, Y + 6], [X + hw, OB + 22], 12, INK);
  const WURF = [128, 158, 188], sitz = [31, 31, 40, 40, 94, 94, 152, 182, 212];
  for (let i = 0; i < 9; i++) if (f >= sitz[i]) s += latte(X, zeile(i + 1), 0, i === 8 ? GRUEN : WEISS) + treffer(f, sitz[i], X - hw - 14, zeile(i + 1), 10, 40, 3, Math.PI * .75, Math.PI * 1.25) + treffer(f, sitz[i], X + hw + 14, zeile(i + 1), 10, 40, 3, -.8, .8);
  const traegt = [{ winkel: [14, 58], hand: "faust", haelt: true }, { winkel: [2, 52], hand: "faust", haelt: true }], tief = M.beuge(.92);
  const beide = (st, sg, br = 1) => latte(st.haende[1][0] + sg * 74 * br, st.haende[1][1], 0, WEISS, br) + latte(st.haende[0][0] + sg * 74 * br, st.haende[0][1], 0, WEISS, br);
  const greift = (x, y0, y1) => [{ zu: [x, y0], hand: "faust", haelt: true }, { zu: [x, y1], hand: "faust", haelt: true }];
  // C reicht zu, hebt auf, wirft
  const wirf = WURF.flatMap(w => [[w - 24, 11, { ...tief, arme: [{ zu: [C0 - 92, Y - 34], hand: "offen" }, { zu: [C0 - 86, Y - 26], hand: "faust", haelt: true }], seh: [.2, .8] }], [w - 11, 8, { kopf: { neig: -8 }, kruemme: 0, lehne: -8, huefte: [0, 0], arme: [{}, { winkel: [-50, 40], hand: "faust", haelt: true }], seh: [.3, -.8] }], [w - 3, 4, { lehne: 8, arme: [{ winkel: [20, 20] }, { winkel: [138, 6], hand: "offen" }] }], [w + 4, 8, { lehne: 0, arme: RUHT }]]);
  const cH = spiel(f, { x: C0, y: Y, g, blick: 270, wer: "afro", saat: 3, mund: "ruhig", arme: [{ winkel: [40, 44], hand: "faust", haelt: true }, { winkel: [30, 50], hand: "faust", haelt: true }] }, [[68, 9, { arme: RUHT }], ...wirf, [292, 9, { blick: 315, ...FROH }]]);
  let cs = M.stelle(cH), dingC = f < 66 ? beide(cs, -1) : "";
  const iw = WURF.findIndex(w => f >= w - 13 && f < w), stapel = WURF.filter(w => f < w - 13).length;
  if (iw >= 0) dingC = latte(cs.haende[1][0] - 20, cs.haende[1][1], 14, iw === 2 ? GRUEN : WEISS);
  const cf = f > 301 ? { ...cH, ...M.misch({ arme: RUHT }, M.freude(f + 8, { blick: 315 }), weg(f, 301, 10)) } : { ...cH, ding: dingC };
  // B setzt, holt Nachschub bei C, setzt noch einmal
  const BX = X + 135, bH = spiel(f, { x: BX + 150, y: Y, g, blick: 270, wer: "bart", saat: 2, arme: traegt }, [[4, "geh", BX, { takt: 7, schritt: 21, arme: traegt }], [30, 9, { arme: greift(X + 74, zeile(4), zeile(3)) }], [43, 7, { arme: RUHT }], [50, 10, { blick: 450 }], [59, 7, { arme: [{ zu: [BX + 98, 706], hand: "faust", haelt: true }, { zu: [BX + 98, 738], hand: "faust", haelt: true }] }], [66, 7, { arme: traegt }], [72, 11, { blick: 270 }], [84, 10, { arme: greift(X + 74, zeile(6), zeile(5)) }], [98, 8, { arme: RUHT, seh: [.3, -.9], kopf: { neig: -8 } }], [286, 9, { blick: 315, ...FROH }]]), bs = M.stelle(bH), bb = Math.sin(bH.blick * Math.PI / 180);
  const hatB = f < 40 || f >= 66 && f < 94, bf = f > 295 ? { ...bH, ...M.misch({ arme: RUHT }, M.freude(f, { blick: 315 }), weg(f, 295, 10)) } : { ...bH, ding: hatB ? beide(bs, bb < 0 ? -1 : 1, Math.max(Math.abs(bb), .15)) : "" };
  // A setzt die ersten beiden, steigt, fängt drei, steigt weiter
  const AX = 760, klimm = 98, weiter = 218; let a, ding = "";
  if (f < klimm) {
    const h = spiel(f, { x: 600, y: Y, g, blick: 90, wer: "zopf", saat: 1, arme: traegt }, [[0, "geh", AX, { takt: 7, schritt: 21, arme: traegt }], [21, 10, { ...tief, arme: greift(X - 74, zeile(1), zeile(2)), seh: [.3, .7] }], [36, 11, { kopf: { neig: 0 }, kruemme: 0, lehne: 0, huefte: [0, 0], arme: RUHT, seh: [0, 0] }], [50, "geh", X, { takt: 7, schritt: 21 }], [86, 10, { blick: 180 }]]);
    a = M.zeichne({ ...h, ding: f < 31 ? beide(M.stelle(h), 1) : "" });
  } else if (f < 278) {
    const hoch = f < weiter ? SP * 4 * anteil(f, klimm, 32) : SP * mische(4, 10, anteil(f, weiter, 54)), L = M.leiter(hoch, { x: X, y: Y - SP, sprosse: SP, g, breit: 26 }), an = weg(f, klimm, 12);
    const h = { ...L, g, wer: "zopf", lid: 0 }; if (an < 1) h.arme = L.arme.map(q => ({ von: {}, nach: q, t: an }));
    const oben = weg(f, 266, 10); if (oben > 0) h.arme = L.arme.map(q => ({ von: q, nach: {}, t: oben }));
    const i = WURF.findIndex(w => f >= w + 2 && f < w + 34);
    if (i >= 0 && f < weiter) { const w = WURF[i], fang = [X + 118, Y - 4 * SP - 50 * g], leg = [X + 66, zeile(7 + i) - 2]; h.arme = [folge(f, [[0, 0, L.arme[0]], [w + 3, 9, { zu: fang, hand: "offen", lage: "hinten" }], [w + 14, 9, { zu: leg, hand: "faust", lage: "hinten" }], [w + 25, 7, L.arme[0]]].map(q => [q[0], q[1], { arme: [q[2], q[2]] }])).arme[0], L.arme[1]];
      if (f >= w + 13 && f < w + 24) { const u = weg(f, w + 13, 10); ding = latte(mische(X + 60, X, u), mische(fang[1], zeile(7 + i), u), mische(-24, 0, u), i === 2 ? GRUEN : WEISS); } }
    a = M.zeichne(h);
  } else { const h = spiel(f, { x: X, y: OB + 6, g, blick: 180, wer: "zopf", saat: 1, ...FROH }, [[278, 12, { blick: 360 }]]); a = M.zeichne(f > 291 ? { ...h, ...M.misch({ arme: RUHT }, M.freude(f + 4, {}), weg(f, 291, 10)) } : h); }
  let fliegt = ""; WURF.forEach((w, i) => { if (f >= w && f < w + 13) { const u = (f - w) / 13, x0 = C0 - 60, y0 = Y - 88 * g, x1 = X + 60, y1 = Y - 4 * SP - 50 * g; fliegt = latte(mische(x0, x1, u), mische(y0, y1, u) - 4 * 120 * u * (1 - u), mische(14, -384, u), i === 2 ? GRUEN : WEISS); } });
  let pile = ""; for (let i = 0; i < stapel; i++) pile += latte(C0 - 160 + i * 5, Y - 10 - i * 18, 0, stapel === 3 && i === 0 || stapel === 2 && i === 0 || stapel === 1 ? GRUEN : WEISS);
  return s + ding + pile + M.zeichne(cf) + M.zeichne(bf) + a + fliegt;
}) };

/* ---- 969 Nur die Holme --------------------------------------------------
   Eine Person kommt, sieht hinauf, tritt auf eine Sprosse, die es nicht gibt, und denkt noch einmal nach. */
const p42holme = { n: 212, ...eigen(f => {
  const Y = 900, X = 960, OB = 420, g = 3.4, hw = 26 * g, PX = X - 154, FERN = Y - 3 * g;
  const holm = x => stange([x, Y + 6], [x, OB + 22], 12, INK);
  // Der nahe Fuß sucht die Sprosse zweimal, jedes Mal geht er ins Leere und kommt wieder herunter
  const fuss = lauf(f, [[0, PX, Y, 0], [84, PX, Y, 0], [97, X - 84, Y - 58, 0], [105, X - 82, Y - 52, 10], [111, X - 96, Y, 0], [116, X - 96, Y, 0], [129, X - 84, Y - 74, 0], [136, X - 80, Y - 68, 12], [142, X - 96, Y, 0], [147, X - 96, Y, 0], [159, PX, Y, 0]]);
  const h = spiel(f, { x: 300, y: Y, g, blick: 90, wer: "tuch", saat: 2, mund: "ruhig" }, [[0, "geh", PX, { takt: 7, schritt: 21 }], [50, 12, { kopf: { neig: -13 }, seh: [.5, -.9], brauen: "hoch" }], [78, 9, { kopf: { neig: 4 }, seh: [.5, .7], brauen: "keine", arme: [{}, { zu: [X - hw - 4, Y - 62 * g], hand: "faust", haelt: true }] }],
    [106, 6, { augen: "gross", lehne: 5 }], [113, 6, { augen: "punkt", brauen: "tief", lehne: 0 }], [134, 6, { augen: "gross", brauen: "hoch", lehne: 6 }], [142, 8, { lehne: 0, mund: "klein" }], [158, 10, { arme: RUHT, kopf: { neig: 0 }, seh: [0, 0] }], [164, 12, { blick: 20 }], [178, 11, { arme: [{ winkel: [26, 78], hand: "offen" }, { winkel: [26, 78], hand: "offen" }], mund: "schief", kopf: { neig: 7 }, seh: [.3, -.8] }]]);
  if (f >= 84 && f < 159) h.beine = [{ fuss: [fuss[0], fuss[1]], winkel: fuss[2] }, { fuss: [PX, FERN] }];
  return p42haus(0) + holm(X + hw) + holm(X - hw) + M.zeichne(h);
}) };

/* ---- 970 Fünf Sprossen mit Wort ------------------------------------------
   Nahaufnahme der Leiter: Von unten nach oben dreht sich ein Brett nach dem anderen um und trägt sein Wort. */
const TEXTE = { sprossen: ["ÖFFNUNGSPOTENZIAL", "AUSWAHL", "RECHT", "ZUGANG", "FINDEN"], inventur: ["ABGRENZEN", "SAMMELN", "BESCHREIBEN", "BEWERTEN", "ABLEITEN"] };
let SPROSSEN = TEXTE.sprossen;
const p42sprossen = { n: 214, varianten: { sprossen: "Fünf Schritte vor dem Öffnen", inventur: "Fünf Schritte einer Inventur" }, ...eigen(f => {
  const X0 = 470, X1 = 1450, H0 = 100, AB = i => 14 + i * 36, zeile = i => 742 - i * 156;
  let s = "";
  for (const x of [X0, X1]) s += R(x - 34, -20, 68, 1120, INK) + hell(`M${x - 20},-20V1100M${x + 20},-20V1100`, 3.5);
  SPROSSEN.forEach((wort, i) => {
    // Halbe Drehung um die Längsachse, mit kleinem Nachschwingen; die leere Rückseite trägt Maserung
    const u = haus(anteil(f, AB(i), 16)), w = Math.PI * u + .16 * feder(f, AB(i) + 14, 11), c = Math.cos(w), h = Math.max(Math.abs(c), .12), y = zeile(i), vorn = c < 0;
    const innen = vorn ? `<text x="960" y="19" font-family="'Space Mono',monospace" font-weight="700" font-size="56" letter-spacing="6" text-anchor="middle" fill="${INK}">${wort}</text>` : S(`M420,-20h190q30,-14 60,0h360M540,14h420q34,14 70,0h330M400,30h90`, 3.5);
    s += `<g transform="translate(0 ${r1(y)}) scale(1 ${Math.round(h * 1000) / 1000})">` + R(X0 - 100, -H0 / 2, X1 - X0 + 200, H0) + (h > .2 ? innen : "") + "</g>" + (h > .2 ? [X0, X1].map(x => K(x, y - 26 * h, 8, INK, 2) + K(x, y + 26 * h, 8, INK, 2)).join("") : "");
    s += treffer(f, AB(i) + 13, X0 - 112, y, 10, 46, 3, Math.PI * .8, Math.PI * 1.2) + treffer(f, AB(i) + 13, X1 + 112, y, 10, 46, 3, -.62, .62);
  });
  return s;
}) };

{ // welche Wörter gelten, entscheidet die Fassung je Bild
  const { baue, zeige } = p42sprossen;
  Object.assign(p42sprossen, { baue(svg, v) { this.worte = TEXTE[v] || TEXTE.sprossen; baue.call(this, svg); }, zeige(f) { SPROSSEN = this.worte; zeige.call(this, f); } });
}

/* ---- 971 Jede Sprosse geprüft --------------------------------------------
   Alle Sprossen sind da. Vor jedem Schritt tippt der Fuß zweimal auf die nächste, erst dann kommt das Gewicht. */
const p42geprueft = { n: 330, ...eigen(f => {
  const Y = 900, X = 960, SP = 48, OB = Y - 10 * SP, g = 3.4, hw = 26 * g, AB = 54, T = 22, HOCH = AB + 11 * T, zeile = v => Y - v * SP;
  let s = p42haus(1) + stange([X - hw, Y + 6], [X - hw, OB + 22], 12, INK) + stange([X + hw, Y + 6], [X + hw, OB + 22], 12, INK);
  for (let i = 1; i < 10; i++) s += R(X - hw - 12, zeile(i) - 9, 2 * hw + 24, 18, i === 9 ? GRUEN : INK) + (i === 9 ? "" : hell(`M${r1(X - hw - 4)},${zeile(i)}H${r1(X + hw + 4)}`));
  if (f < AB) return s + M.zeichne(spiel(f, { x: 470, y: Y, g, blick: 90, wer: "tuch", saat: 1, mund: "ruhig" }, [[0, "geh", X, { takt: 6, schritt: 21 }], [40, 12, { blick: 180 }]]));
  if (f >= HOCH) return s + M.zeichne(spiel(f, { x: X, y: OB + 6, g, blick: 180, wer: "tuch", saat: 1 }, [[HOCH + 2, 12, { blick: 360 }], [HOCH + 16, 9, { mund: "laecheln", augen: "froh" }]]));
  // Schritt k: Der Fuß hebt ab, tippt zweimal, dann ziehen Hand und Körper nach
  const k = Math.min(Math.floor((f - AB) / T), 10), t = f - AB - k * T, hebt = weg(t, 0, 7), tipp = t >= 7 && t < 15 ? Math.abs(Math.sin((t - 7) * Math.PI / 4)) * 4.6 * g : 0, zieht = weg(t, 13, 9), greif = 4;
  const ziel = v => Math.min(v, 10), ruht = i => k - 1 + ((k + i) % 2), steigt = i => (k + i) % 2 === 0;
  const seite = i => i ? 1 : -1;                                   // von hinten: Seite 0 liegt rechts im Bild
  const fy = i => { const von = Math.max(k - 1, 0), nach = k + 1; return steigt(i) ? zeile(mische(von, ziel(nach), hebt)) - tipp - 2.4 * g * Math.sin(Math.PI * hebt) : zeile(k); };
  const breit = v => v <= 0 || v >= 10 ? 8 : 18, fx = i => steigt(i) ? mische(breit(k - 1), breit(k + 1), hebt) : breit(k);   // auf der Leiter stehen die Füße weit außen, so ist das Tippen zu sehen
  const hoehe = mische(Math.max(k - 1, 0), k, zieht), an = weg(f, AB, 12);
  const griffV = i => { const v = k + greif + (steigt(1 - i) ? 0 : 1); return steigt(1 - i) ? mische(v, v + 2, zieht) - 0 : v; };
  const arm = i => { const gy = Math.max(zeile(griffV(i)), OB - 70); return { zu: [X - seite(i) * hw, gy], hand: "faust", lage: "hinten" }; };
  const p = { x: X, y: zeile(hoehe), g, blick: 180, wer: "tuch", lid: 0, huefte: [(k % 2 ? 1 : -1) * 1.1 * Math.sin(Math.PI * zieht), 0], kopf: { neig: steigt(1) ? 5 * hebt * (1 - zieht) : -5 * hebt * (1 - zieht), dy: -.6 },
    arme: [0, 1].map(i => an < 1 ? { von: {}, nach: arm(i), t: an } : arm(i)), beine: [0, 1].map(i => ({ fuss: [X - seite(i) * fx(i) * g, fy(i)] })) };
  if (k === 10 && zieht > 0) p.arme = p.arme.map(q => ({ von: q, nach: {}, t: zieht }));
  const klopf = t >= 11 && t < 13 || t >= 15 && t < 17;
  return s + (klopf && k < 10 ? strahlen(X + (steigt(0) ? 1 : -1) * 74, zeile(k + 1), 30, 56, 2, steigt(0) ? -.35 : Math.PI * .88, steigt(0) ? .35 : Math.PI * 1.12) : "") + M.zeichne(p);
}) };

/* ---- 362 Bildhauerei ---------------------------------------------------- */
const p42stein = (() => {
  const Y = 880, X = 1000, g = 3.8, FY = Y + 40;
  // Umriss des Blocks nach jedem Schlag, Punkte von links unten im Uhrzeigersinn
  const form = [
    [[-250, 0], [-250, -620], [250, -620], [250, 0]],
    [[-250, 0], [-250, -360], [-120, -620], [250, -620], [250, 0]],
    [[-250, 0], [-250, -360], [-120, -560], [70, -620], [100, -470], [250, -440], [250, 0]],
    [[-250, 0], [-250, -200], [-150, -300], [-120, -560], [70, -600], [100, -470], [250, -440], [250, 0]],
    [[-250, 0], [-250, -200], [-150, -300], [-120, -520], [40, -470], [110, -440], [180, -300], [250, -270], [250, 0]],
    [[-220, 0], [-250, -200], [-150, -300], [-140, -470], [30, -420], [80, -300], [180, -240], [200, 0]],
    [[-190, 0], [-210, -170], [-150, -270], [-130, -380], [10, -350], [60, -240], [150, -190], [170, 0]]];
  const schlag = [18, 38, 58, 164, 186, 212, 252], FERTIG = 258, r250 = 250;
  const weg_ = [
    [[-250, -360], [-250, -620], [-120, -620]], [[70, -620], [250, -620], [250, -440], [100, -470]], [[-250, -200], [-250, -360], [-120, -560], [-150, -300]],
    [[40, -470], [70, -600], [100, -470], [250, -440], [250, -270], [180, -300], [110, -440]], [[80, -300], [110, -440], [180, -300], [250, -270], [250, 0], [200, 0], [180, -240]], [[-130, -380], [-140, -470], [30, -420], [80, -300], [180, -240], [150, -190], [60, -240], [10, -350]]];
  const ort = [[-250, -205], [-250, -190], [-250, -178], [250, -205], [250, -188], [192, -178], [158, -170]];
  const schal = [[[-190, 0], [-210, -170], [-120, -150], [-90, 0]], [[-210, -170], [-150, -270], [-130, -380], [-60, -363], [-70, -200], [-120, -150]], [[-60, -363], [10, -350], [60, -240], [20, -150], [-70, -200]], [[60, -240], [150, -190], [160, -90], [60, -80], [20, -150]], [[160, -90], [170, 0], [40, 0], [60, -80]], [[-90, 0], [-120, -150], [-70, -200], [20, -150], [60, -80], [40, 0]]];
  const stuhl = c => R(-86, -250, 28, 200, c) + R(-86, -52, 26, 52, c) + R(76, -52, 26, 52, c) + R(-86, -66, 204, 24, c);
  const hammer = (h, w, sp) => `<g transform="translate(${r1(h[0])} ${r1(h[1])}) scale(${sp} 1) rotate(${r1(w)})">` + stange([0, 26], [0, -76], 10) + R(-34, -112, 68, 42, INK) + hell("M-22,-102V-80M22,-102V-80") + "</g>", meissel = (h, sp) => G(h[0], h[1], V([[-34, -9], [54, -9], [80, 0], [54, 9], [-34, 9]], INK) + hell("M-22,0H50"), sp < 0 ? 180 : 0), STEIN = "url(#p42-s)";
  const TEXTE = { stueck: "FAX" };
  // Zweite Fassung: Auf dem Stück, das zuerst fällt, ist etwas eingemeißelt
  const inschrift = (x, y) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="52" fill="${INK}" stroke="${WEISS}" stroke-width="9" paint-order="stroke" stroke-linejoin="round">${TEXTE.stueck}</text>`;
  const zeichne = (f, fax) => {
    const n = schlag.filter(q => f >= q).length;
    let s = NATUR.moire("p42-s", 0, { tempo: 0, tinte: .8 }) + R(X - 330, Y, 660, 24), hinten = "", vorn = "";
    const block = p => V(p.map(q => [X + q[0], Y + q[1]]), STEIN) + S(`M${X + p[1][0] + 26},${Y + p[1][1] + 60}l30,18M${X - 40},${Y - 120}l40,16l-14,34M${X + 60},${Y - 60}l34,-10M${X - 130},${Y - 60}l24,20`, 3.5);
    if (f < FERTIG) { s += block(form[Math.min(n, 6)]); if (fax && f < schlag[0]) s += inschrift(X - 194, Y - 566); if (f >= 236) s += S(schal.map(p => "M" + ecken(p.map(q => [X + q[0], Y + q[1]])).replace(/ /g, "L")).slice(0, Math.floor((f - 232) / 4)).join(""), 3.5); }
    else {
      s += G(X, Y, stuhl(f >= FERTIG + 6 ? GRUEN : WEISS)) + (f >= FERTIG + 6 && f < FERTIG + 26 ? strahlen(X + 10, Y - 150, 200, 250 + 2 * (f - FERTIG - 6), 9, -Math.PI, 0) : "");
      schal.forEach((p, i) => { const mx = p.reduce((a, q) => a + q[0], 0) / p.length, my = p.reduce((a, q) => a + q[1], 0) / p.length, q = flug(f, FERTIG, 0, my, mx / 11 + (mx > 0 ? 8 : -8), -4, 12); hinten += G(X + mx + q[0], Y + q[1], V(p.map(e => [e[0] - mx, e[1] - my]).map(e => q[3] ? [e[0] * .55, Math.min(e[1] * .3, 18)] : e), STEIN), q[3] ? 0 : q[2]); });
    }
    weg_.forEach((p, i) => { const ab = schlag[i]; if (f < ab) return; const mx = p.reduce((a, q) => a + q[0], 0) / p.length, my = p.reduce((a, q) => a + q[1], 0) / p.length, r = i < 3 && i !== 1 ? -1 : 1, q = flug(f, ab, 0, my, r * (10.5 + i * .4), -6, 6), auf = q[3] ? 1 : 0;
      hinten += G(X + mx + q[0], Y + q[1] + (auf ? 6 : 0), V(p.map(e => [e[0] - mx, e[1] - my]).map(e => auf ? [e[0] * .5, Math.max(-16, Math.min(e[1] * .16, 12))] : e), STEIN) + (fax && !i && !auf ? inschrift(-194 - mx, -566 - my) : ""), auf ? 0 : q[2]); });
    schlag.slice(0, 6).forEach((ab, i) => { vorn += spreu(f, ab, X + ort[i][0], Y + ort[i][1], 6, FY - 8, i + 3, 9, 12, 13); });
    // Die Person: erst links, dann um den Block herum nach rechts
    const xl = X - r250 - 182, xr = X + r250 + 182, m = i => [X + ort[i][0] + (i < 3 ? -70 : 70), Y + ort[i][1]], faust = { hand: "faust", haelt: true }, UM = 136, rechts = f >= UM + 6;
    const traeg = [{ winkel: [-6, 52], ...faust }, { winkel: [10, 60], ...faust }], an = i => i < 3 ? [0, 1] : [1, 0], x_ = i => i < 5 ? xr : i === 5 ? xr - 60 : xr - 94;
    const setz = (i, z) => { const c = m(i), a = [0, 0], sg = i < 3 ? 1 : -1, sx = i < 3 ? xl : x_(i), [hn, mn] = an(i); a[mn] = { zu: c, ...faust }; a[hn] = z ? { zu: [c[0] - sg * 66, c[1] + 92], ...faust } : { zu: [sx - sg * 74, FY - 78 * g], ...faust }; return a; };
    const hieb = i => [[schlag[i] - 15, 10, { arme: setz(i, 0), lehne: -6, brauen: "tief", mund: "gerade", seh: [.4, .3] }], [schlag[i] - 4, 4, { arme: setz(i, 1), lehne: 6 }]];
    const p = spiel(f, { x: xl, y: FY, g, blick: 90, wer: fax ? "dutt" : "schwarz-barett", saat: 2, mund: "ruhig", arme: setz(0, 1) }, [...[0, 1, 2].flatMap(hieb), [62, 7, { arme: traeg, lehne: 0, brauen: "keine", mund: "laecheln" }], [69, "geh", xr, { takt: 5.5, schritt: 21, arme: traeg }], [UM, 12, { blick: -90, arme: [traeg[1], traeg[0]] }], [148, 4, { arme: setz(3, 1) }], ...[3, 4].flatMap(hieb), [190, "geh", xr - 60, { takt: 5, schritt: 20, arme: setz(5, 1) }], ...hieb(5),
      [216, "geh", xr - 94, { takt: 5, schritt: 20, arme: [{ winkel: [10, 60], ...faust }, { winkel: [-6, 40], ...faust }] }], [227, 8, { arme: [{ winkel: [8, 30], ...faust }, { winkel: [30, 118], ...faust }], kopf: { neig: 7 }, brauen: "skeptisch", mund: "schief" }], ...hieb(6), [FERTIG, 7, { ...STAUNT, lehne: -6, kopf: { neig: -4 }, arme: [{ winkel: [6, 20], ...faust }, { winkel: [0, 20], ...faust }] }], [FERTIG + 22, 9, { lehne: 0, arme: RUHT, ...FROH }], [FERTIG + 32, "geh", X + 56, { takt: 7, schritt: 20, y: Y + 14 }], [FERTIG + 74, 12, { blick: 90 }], [FERTIG + 88, 16, { huefte: [-9.5, (-66) / g + 21.6], arme: [{ winkel: [34, 44] }, { winkel: [30, 48] }], lehne: 0 }], [FERTIG + 108, 10, { augen: "zu", kopf: { neig: -6 } }]].filter(q => q));
    if (f >= FERTIG + 86) p.beine = [{ fuss: [mische(X + 56, X + 70, weg(f, FERTIG + 88, 12)), Y + 14] }, { fuss: [mische(X + 56, X + 78, weg(f, FERTIG + 92, 12)), Y + 3] }];
    const st = M.stelle(p), hi = rechts ? 1 : 0, sg = rechts ? -1 : 1, LOS = FERTIG + 22; let w = -20;
    for (const q of schlag) if (f >= q - 15 && f < q + 6) w = f < q - 4 ? mische(-10, -62, weg(f, q - 15, 10)) : mische(-62, 0, Math.min((f - q + 4) / 4, 1) ** 2);
    if (f < 3) w = 0;
    if (f < LOS) p.ding = meissel(st.haende[1 - hi], sg) + hammer(st.haende[hi], w, sg);
    else { const h0 = [x_(6) + 6, FY - 92], a = flug(f, LOS, h0[0], h0[1], 1.4, 0, FY - 14), b = flug(f, LOS + 2, h0[0] - 20, h0[1], 2.6, 0, FY - 8) || [h0[0] - 20, h0[1], 0]; hinten += hammer([a[0] + 40, a[1]], mische(-20, 90, Math.min((f - LOS) / 10, 1)), 1) + meissel([b[0] + 60, b[1] + 4], 1); }
    schlag.forEach((q, i) => { vorn += treffer(f, q, X + ort[i][0], Y + ort[i][1], 14, 60, 6, i < 3 ? .9 : -2.2, i < 3 ? 5.3 : 2.2); });
    const zo = weg(f, FERTIG + 36, 44), gz = mische(1, 1.34, zo); return `<g transform="translate(960 ${r1(mische(930, 940, zo))}) scale(${Math.round(gz * 1000) / 1000}) translate(${r1(-mische(990, X + 10, zo))} -914)">` + boden(120, 1880, Y + 34, 120) + s + hinten + M.zeichne(p) + vorn + "</g>";
  };
  return { n: 376, varianten: { block: "Ohne Aufschrift", fax: "Aufschrift FAX fällt zuerst" }, ...eigen(f => zeichne(f, false)),
    zeige(f) { setze(this.g, zeichne(f, this.fax)); }, baue(svg, v) { this.fax = v === "fax"; eigen(zeichne).baue.call(this, svg); } };
})();

/* ---- 407 Hammer für alles ----------------------------------------------- */
const p42hammer = { n: 296, ...eigen(f => {
  const T = 770, FY = 905, XS = [570, 1010, 1450], ab = 246, g = 4.6, SY = FY - 56.5 * g, L = 160, H1 = 22, H2 = 46, H3 = 118, H4 = 214, BH = 72;
  const ruck = (q, h = 10) => f >= q && f < q + 8 ? h * Math.exp(-(f - q) / 3) * Math.cos((f - q) * 1.9) : 0;
  const ty = T + Math.abs(ruck(H1) + ruck(H2) + ruck(H3, 14) + ruck(H4, 18)) * .4;
  let v = ""; const nagel = f < H1 ? 66 : f < H2 ? 34 : 4, [a, b, c] = XS, holz = x => R(x - 95, ty - BH, 190, BH) + S(`M${x - 95},${ty - 48}h60q20,12 44,0h84M${x - 95},${ty - 22}h110q14,-10 30,0h48`, 3.5);
  v += S(`M${a},${ty - BH}v${-nagel}`, 11) + R(a - 22, ty - BH - nagel - 8, 44, 10) + holz(a);
  const gew = (n, h) => R(-9, -h, 18, h, WEISS, 3.5) + S([...Array(n)].map((_, i) => `M-9,${-8 - i * 12}l18,-7`).join(""), 3.5) + V([[-28, -h], [28, -h], [20, -h - 16], [-20, -h - 16]]);
  if (f < H3) v += G(b, ty - BH, gew(4, 56)) + holz(b);
  else { // krumm, und das Holz ist gespalten
    const k = weg(f, H3, 8) * 13;
    v += G(b - 4, ty - BH + 14, `<path d="M0,0Q4,-34 34,-46T74,-34" fill="none" stroke="${INK}" stroke-width="25"/><path d="M0,0Q4,-34 34,-46T74,-34" fill="none" stroke="${WEISS}" stroke-width="15"/>` + S("M-8,-12l18,-6M-2,-28l18,-2M14,-44l12,14M34,-55l4,17M54,-52l-2,17", 3.5) + V([[70, -56], [92, -46], [78, -4], [62, -20]])) +
      G(b - 6, ty, V([[-89, 0], [-89, -BH], [-4, -BH], [-18, -46], [2, -26], [-6, 0]]) + S("M-89,-48h50M-89,-22h60", 3.5), -k * .55) + G(b + 6, ty, V([[-6, 0], [8, -26], [-8, -46], [6, -BH], [89, -BH], [89, 0]]) + S("M30,-48h59M20,-22h69", 3.5), k * .55);
  }
  const zt = f > 176 && f < H4 ? 2.6 * Math.sin(f * 2.3) * anteil(f, 176, 20) : 0, becher = D(`M${c - 42},${ty - 74}Q${c - 38},${ty - 26} ${c - 10},${ty - 24}V${ty - 12}H${c - 34}V${ty}H${c + 34}V${ty - 12}H${c + 10}V${ty - 24}Q${c + 38},${ty - 26} ${c + 42},${ty - 74}Z`);
  if (f < H4) v += D(`M${c - 40 + zt},${ty - 78}C${c - 44 + zt},${ty - 130} ${c - 20 + zt},${ty - 172} ${c + zt},${ty - 172}C${c + 20 + zt},${ty - 172} ${c + 44 + zt},${ty - 130} ${c + 40 + zt},${ty - 78}Q${c + zt},${ty - 50} ${c - 40 + zt},${ty - 78}Z`) + becher;
  else {
    const u = weg(f, H4, 9), q = (x, y) => `${r1(c + x * u)},${r1(ty - 6 + y * u)}`, l = weg(f, H4 + 8, 40);
    v += D(`M${q(-200, 0)}Q${q(-206, -26)} ${q(-140, -24)}Q${q(-110, -52)} ${q(-40, -34)}Q${q(20, -60)} ${q(90, -30)}Q${q(160, -40)} ${q(195, -14)}Q${q(215, 6)} ${q(170, 10)}` + `V${r1(ty + 20 + 74 * l)}a15,15 0 0 1 -30,0V${ty + 24}H${c + 20}V${r1(ty + 26 + 110 * l)}a18,18 0 0 1 -36,0V${ty + 22}H${c - 110}V${r1(ty + 18 + 44 * l)}a13,13 0 0 1 -26,0V${ty + 6}Z`) +
      `<ellipse cx="${r1(c - 30 * u)}" cy="${r1(ty - 26)}" rx="${r1(52 * u)}" ry="17" fill="${RP}" stroke="${INK}" stroke-width="5"/>` + V([[c + 62, ty - 34], [c + 84, ty - 74], [c + 100, ty - 52], [c + 118, ty - 78], [c + 132, ty - 30]]) + V([[c - 166, ty - 20], [c - 158, ty - 54], [c - 140, ty - 38], [c - 124, ty - 58], [c - 114, ty - 22]]);
  }
  // Der Löffel liegt die ganze Zeit da
  const gruen = f >= H4 + 44, LX = 1748;
  v += G(LX, ty - 9, D("M-92,-6L0,-10Q14,-30 48,-28Q84,-24 84,-6Q84,8 48,8Q12,8 0,0L-92,4Z", gruen ? GRUEN : WEISS) + S("M22,-14Q48,-22 66,-10", 3.5)) + (gruen && f < H4 + 62 ? strahlen(LX + 10, ty - 24, 90 + (f - H4 - 44), 122 + (f - H4 - 44) * 1.6, 5, -2.5, -.64) : "");
  // Hand (gegen die Schulter) und Winkel des Stiels, 0 ist waagerecht nach rechts
  const ruht = [70, 14, -52], hoch = [-34, -126, -128], tr = [[84, SY > 0 ? T - BH - 34 - 70 - SY : 0, 0], [84, T - BH - 4 - 70 - SY, 0], [84, T - BH - 40 - 70 - SY, 0], [84, T - 26 - 66 - SY, 4]];
  const [hx, hy, w] = lauf(f, [[0, ...ruht], [4, ...ruht], [17, ...hoch], [H1, ...tr[0]], [H1 + 5, ...tr[0]], [H1 + 19, ...hoch], [H2, ...tr[1]], [H2 + 7, ...tr[1]], [H2 + 17, ...ruht], [104, ...ruht], [113, ...hoch], [H3, ...tr[2]], [H3 + 7, ...tr[2]], [H3 + 18, ...ruht], [182, ...ruht], [194, ...hoch], [H4 - 5, hoch[0] - 6, hoch[1], -134], [H4, ...tr[3]], [H4 + 9, ...tr[3]], [H4 + 22, ...ruht]]);
  const arm = [{ zu: [0, 0] }, {}], p = spiel(f, { x: a - ab, y: FY, g, blick: 58, wer: "brille", saat: 2, mund: "laecheln", arme: arm }, [[4, 8, { ...SCHWER }], [H2 + 8, 8, { ...FROH, brauen: "keine" }], [60, "geh", b - ab, { takt: 7, schritt: 21, blick: 58, arme: arm }], [104, 8, { augen: "punkt", ...SCHWER }], [H3 + 10, 8, { brauen: "skeptisch", mund: "schief", seh: [.4, .7] }], [138, "geh", c - ab, { takt: 7, schritt: 21, blick: 58, arme: arm }], [182, 8, { augen: "kneifen", ...SCHWER, seh: [0, 0] }], [H4 + 3, 3, { augen: "zu", brauen: "sorge", mund: "welle", kopf: { neig: -4 } }], [H4 + 26, 8, { augen: "gross", mund: "klein", kopf: { neig: 0 } }], [H4 + 44, 9, { seh: [.8, .7], mund: "welle", kopf: { neig: 7 } }]]);
  const zz = f > 194 && f < H4 - 5 ? 2 * Math.sin(f * 2) : 0; p.lehne = (p.lehne || 0) + 5 * Math.max(-1, Math.min(1, -(w + 52) / -62)) * (Math.abs(w + 52) > 4 ? 1 : 0); p.arme = [{ zu: [p.x + hx + zz, SY + hy], hand: "faust", haelt: true, lage: "vorn" }, p.arme[1]];
  if (f >= 60 && f < 104 || f >= 138 && f < 182) p.arme[1] = {};
  const st = M.stelle(p), h = st.haende[0], hammer = `<g transform="translate(${r1(h[0])} ${r1(h[1])}) rotate(${r1(w)})">` + stange([-50, 0], [L - 40, 0], 20) + V([[L - 48, -66], [L + 48, -66], [L + 48, 52], [L + 40, 68], [L - 40, 68], [L - 48, 52]], INK) + hell(`M${L - 46},42H${L + 46}M${L - 46},-42H${L + 46}`, 3.5) + "</g>";
  let figur = M.zeichne({ ...p, arme: [{ winkel: [0, 0] }, p.arme[1]] });
  // Dotter und Eiweiß auf dem Kopf
  let ei = ""; if (f >= H4 + 4) { const y = 40 * weg(f, H4 + 6, 60); ei = G(st.kopf[0], st.kopf[1], `<g transform="translate(-14 446)">` + D(`M-62,-492Q-40,-545 20,-536Q74,-530 84,-478q-2,${r1(24 + y)} -13,0q-10,-16 -26,-8q-4,${r1(40 + y * .5)} -22,2q-22,-18 -40,0q-8,${r1(20 + y)} -20,-4q-14,-10 -25,-4Z`) + `<ellipse cx="14" cy="-520" rx="30" ry="12" fill="${RP}" stroke="${INK}" stroke-width="3.5"/></g>`, st.kopfwinkel, .92); }
  figur = M.zeichne({ ...p, ding: ei + hammer });
  // An der Wand hängt, was sonst noch da wäre: Schraubendreher, Säge, Zange, Pinsel
  const wand = R(770, 64, 970, 26) + S("M1150,90v20q0,16 14,16t14,-14") + [840, 985, 1480, 1650].map(q => S(`M${q},90v26`)).join("") + G(0, -24,
    G(840, 140, R(-9, 84, 18, 116) + V([[-13, 200], [13, 200], [8, 226], [-8, 226]]) + D("M-24,0H24V60L14,86H-14L-24,60Z") + S("M-8,14v46M8,14v46", 3.5)) +
    G(985, 140, V([[-26, 62], [30, 62], [18, 268], [-6, 268]]) + S("M-24,84l-10,8l12,8l-10,8l12,8l-9,8l12,8l-9,8l12,8l-9,8l12,8l-8,8l11,8", 3.5) + D("M-40,0H44V66H-34ZM-14,20V44H20V20Z")) +
    G(1480, 140, D("M-10,96Q-52,150 -44,222H-26Q-28,160 4,112Z") + D("M10,96Q52,150 44,222H26Q28,160 -4,112Z") + D("M-4,0Q-34,24 -26,74L-10,112H-2V0ZM4,0Q34,24 26,74L10,112H2V0Z") + K(0, 94, 9, WEISS, 4)) +
    G(1650, 140, D("M-12,0H12L18,96H-18Z") + R(-34, 96, 68, 36) + D("M-34,132H34L28,206Q0,220 -28,206Z") + S("M-14,142v52M0,142v58M14,142v52", 3.5)));
  const bank = R(130, ty + 40, 56, 946 - ty - 40) + R(1730, ty + 40, 56, 946 - ty - 40) + R(60, ty, 1800, 40);
  let t = ""; [[H1, 0], [H2, 0], [H3, 1], [H4, 2]].forEach(([q, i]) => { t += treffer(f, q, XS[i], ty - (i < 2 ? 100 : 40), 70, 130, 7, -Math.PI, 0); });
  t += spreu(f, H3, b, ty - 90, 7, ty, 4, 9, 13, 13) + spreu(f, H4, c, ty - 80, 13, ty - 4, 9, 11, 17, 15);
  return boden(40, 1880, 930, 120) + wand + figur + bank + v + (Math.abs(w + 52) > 1 ? t + hammer + faustVorn(p, st) : t);
}) };
/* Hammer und Schlagarm liegen beim Schlag vor der Bank */
function faustVorn(p, st) { const s = M.stelle({ ...p, ding: "" }).svg, i = s.lastIndexOf("<g transform"); return s.slice(i).includes("path") ? s.slice(i) : ""; }

/* ---- 416 Gerüst ohne Haus ----------------------------------------------- */
const p42geruest = { n: 312, ...eigen(f => {
  const Y = 890, X0 = 250, B = 355, E = [Y, 590, 290], TOP = 130, g = 2.6;
  let s = boden(110, 1900, Y), v = "";
  // Plane mit aufgedruckter Fassade, dahinter ist nichts
  const los = 172, fa = fall(f, los, 20), h0 = Y - 150;
  if (f < los + 19) {
    const oben = 150 + (h0 - 40) * Math.min(fa, 1), hh = (Y - 12) - oben, falt = 26 * fa, p = [];
    for (let i = 0; i <= 16; i++) p.push([X0 - 20 + i * (4 * B + 40) / 16, oben + (i % 2 ? falt + (fa <= 0 ? 5 : 0) : 0)]);
    let bild = "";
    if (fa < .96) {
      const k = hh / (h0 - 12), y = q => oben + (q - 150) * k;
      for (let i = 0; i < 4; i++) for (const e of [215, 455, 690]) { const x = X0 + i * B + 105, h = (e === 690 ? 130 : 170) * k; if (e === 690 && i === 1) bild += R(x - 6, y(e - 20), 156, 216 * k, RP) + S(`M${x + 72},${r1(y(e - 20))}v${r1(216 * k)}`, 3.5); else bild += R(x, y(e), 145, h, RP, 3.5) + S(`M${x + 72},${r1(y(e))}v${r1(h)}`, 3.5); }
      bild += S(`M${X0 + 10},${r1(y(420))}h${4 * B - 20}M${X0 + 10},${r1(y(660))}h${4 * B - 20}`, 3.5);
    }
    s += V([...p, [X0 + 4 * B + 20, Y - 8], [X0 - 20, Y - 8]]) + bild + [...Array(4)].map((_, i) => S(`M${X0 + B * (i + .02) + 30},${r1(oben + 30)}q${r1(8 + 20 * fa)},${r1(hh * .4)} 0,${r1(hh * .8)}`, 3.5)).join("");
  } else s += D(`M${X0 - 10},${Y - 6}Q${X0 + 60},${Y - 70} ${X0 + 230},${Y - 42}Q${X0 + 330},${Y - 88} ${X0 + 500},${Y - 50}Q${X0 + 660},${Y - 84} ${X0 + 800},${Y - 44}Q${X0 + 960},${Y - 90} ${X0 + 1110},${Y - 50}Q${X0 + 1290},${Y - 78} ${X0 + 4 * B + 10},${Y - 6}Z`) + S(`M${X0 + 120},${Y - 30}q60,-20 130,10M${X0 + 440},${Y - 26}q80,-24 150,6M${X0 + 850},${Y - 26}q70,-28 160,4M${X0 + 1190},${Y - 26}q50,-18 100,4`, 3.5);
  // Gerüst: Diagonalen, Geländer, Leitern, Böden, Stangen
  const x = i => X0 + i * B, zweige = [[0, 1, 1, 0], [3, 0, 4, 1], [0, 2, 1, 1], [3, 1, 4, 2]];
  for (const [a, b, c, d] of zweige) s += stange([x(a), E[b]], [x(c), E[d]], 5);
  for (const e of [E[0], E[1], E[2]]) s += stange([x(0), e - 105], [x(4), e - 105], 7);
  s += leiterS(x(2) + 178, E[0], E[1] - 66, { breit: 36, sprosse: 36, dicke: 10 }) + leiterS(x(1) + 178, E[1], E[2] - 66, { breit: 36, sprosse: 36, dicke: 10 });
  for (let i = 0; i < 5; i++) v += stange([x(i), Y], [x(i), TOP], 11) + R(x(i) - 24, Y - 10, 48, 12);
  for (const e of [E[1], E[2]]) v += R(x(0) - 44, e, 4 * B + 88, 20) + S([...Array(12)].map((_, i) => `M${x(0) + 60 + i * 120},${e + 4}v12`).join(""), 3.5);
  // Zwei Personen haken ab: A unten nach rechts, B oben nach links
  const brettArm = [{ winkel: [20, 112], hand: "offen", haelt: true }, { winkel: [30, 96], hand: "faust" }], hakt = q => ({ arme: [brettArm[0], { winkel: [56 + 6 * q, 74], hand: "faust" }] });
  const A = spiel(f, { x: 720, y: Y + 6, g, blick: 90, wer: "helm", saat: 1, mund: "ruhig", arme: brettArm, seh: [.3, .6] }, [[2, "geh", 1792, { takt: 6, schritt: 22, arme: brettArm }], [128, 10, { blick: -90, seh: [0, 0] }], [142, 9, { arme: [{ winkel: [4, 34], hand: "offen" }, { zu: [1720, 690], hand: "faust", haelt: true }], ...FROH }], [156, 9, { arme: [{ winkel: [4, 34], hand: "offen" }, { zu: [1720, 752], hand: "faust", haelt: true }], lehne: 6 }], [los + 8, 9, { arme: [{ winkel: [4, 34], hand: "offen" }, {}], lehne: 0, ...STAUNT }], [226, 9, { blick: 0, brauen: "sorge", mund: "klein", kopf: { neig: 5 } }], [252, 9, { arme: [{ winkel: [16, 60], hand: "offen" }, { winkel: [62, 66], hand: "offen" }], mund: "schief" }]]);
  const kopfB = q => kopfHalten({ x: 860, y: E[1], g, blick: 45, ...q })[1];
  const Bp = spiel(f, { x: 1400, y: E[1] + 3, g, blick: 270, wer: "kappe", saat: 2, mund: "ruhig" }, [[4, "geh", 860, { takt: 7, schritt: 22 }], [88, 10, { blick: 360 }], [102, 9, { arme: [{ winkel: [20, 20] }, { winkel: [116, 26], hand: "daumen" }], ...FROH }], [los - 8, 9, { arme: RUHT }], [los + 4, 9, { ...STAUNT, blick: 45, seh: [.3, .8] }], [214, 10, { blick: 0, seh: [0, .7], brauen: "sorge", mund: "welle" }], [244, 10, { arme: [{}, { winkel: [120, 128], hand: "offen" }], kopf: { neig: 7 } }]]);
  if (f > 254) Bp.arme = [{}, { winkel: [120 + 5 * Math.sin(f * .4), 128], hand: "offen" }];
  if (f > 262) A.arme = [A.arme[0], { winkel: [62 + 5 * Math.sin(f * .22), 66], hand: "offen" }];
  const mark = (mx, my, ab, gr = WEISS) => f >= ab ? G(mx, my, R(-22, -22, 44, 44, gr) + haken(0, 3, 36), 0, 1 + .35 * feder(f, ab, 9)) : "";
  const T1 = [-1, -1, 4, 46, 84], T2 = [80, 60, 32, 2, -1];
  for (let i = 0; i < 5; i++) v += mark(x(i), E[0] - 105, T1[i]) + mark(x(i), E[1] - 105, T2[i]) + mark(x(i), E[2] - 105, 92 + i * 8);
  const TAF = 138, taf = f >= TAF; v += R(x(2) - 75, TOP - 94, 150, 104) + (taf ? G(x(2), TOP - 42, R(-42, -40, 84, 80, GRUEN) + haken(2, 6, 66, 10), 0, 1 + .3 * feder(f, TAF, 9)) : S(`M${x(2) - 26},${TOP - 68}h52v52h-52z`)) + treffer(f, TAF, x(2), TOP - 42, 84, 124, 7, -Math.PI, 0);
  const stA = M.stelle(A), seil = Math.max(0, stA.haende[1][1] - 690) * (f >= 150 ? 1 : 0), hb = stA.haende[0], sg = Math.cos(A.blick * Math.PI / 180) > .5 ? -.4 : A.blick < 0 || A.blick > 180 ? -1 : 1;
  const brett = G(hb[0] + sg * 14, hb[1] - 20, R(-32, -42, 64, 82) + R(-13, -50, 26, 14, INK, 2) + haken(-15, -14, 16, 3.5) + haken(-15, 14, 16, 3.5) + S("M4,-12h16M4,16h16", 3.5), sg * 8);
  const seilEnde = f >= 156 ? 760 + Math.min(seil, 70) : 760;
  return s + S(`M${x(4)},150H1720`, 5) + v + M.zeichne(Bp) + S(`M1720,150V${r1(seilEnde)}`, 5) + K(1720, seilEnde + 8, 9) + M.zeichne({ ...A, ding: brett });
}) };

/* ---- 417 Loch auf, Loch zu ---------------------------------------------- */
const p42loch = (() => {
  const Y = 560, g = 3.7, AB = 640, TIEF = 132, HUB = 20, GR = 3 * HUB, CY = GR + 74, HI = Y - 36, KOMMT = CY + GR;
  /* Schaufel: vordere Hand (vh) und Winkel aus Stützwerten; die hintere Hand sitzt 62 Bildpunkte weiter oben am Stiel. u: Bild im Zug */
  const ZUG = [[0, 66, 34, 28], [6, 82, 74, 44], [11, 88, 30, 6], [15, 96, -46, -34], [HUB, 66, 34, 28]];
  const schaufel = (x, y, sg, [dx, dy, w], voll) => {
    const S0 = y - 56.5 * g, a = [x + sg * dx, S0 + dy], r = w * Math.PI / 180, q = [a[0] - sg * 66 * Math.cos(r), a[1] - 66 * Math.sin(r)];
    return { vorn: a, hinten: q, svg: `<g transform="translate(${r1(a[0])} ${r1(a[1])}) scale(${sg} 1) rotate(${r1(w)})">` + stange([-104, 0], [70, 0], 8) + R(-116, -17, 14, 34) + D("M68,-26L118,-28Q148,-14 150,0Q148,14 118,28L68,26Z", INK) + hell("M75,-19L116,-21Q140,-10 142,0Q140,10 116,21L75,19Z") + (voll ? D("M74,-22Q88,-56 114,-48Q140,-46 138,-18Z", RP) : "") + "</g>" };
  };
  const haufen = (x, h) => h > .02 ? D(`M${r1(x - 88)},${Y - 8}Q${r1(x - 60)},${r1(Y - 70 * h)} ${r1(x - 14)},${r1(Y - 112 * h)}Q${r1(x + 12)},${r1(Y - 120 * h)} ${r1(x + 30)},${r1(Y - 88 * h)}Q${r1(x + 66)},${r1(Y - 60 * h)} ${r1(x + 92)},${Y - 8}Z`, RP) + (h > .4 ? S(`M${x - 24},${r1(Y - 52 * h)}l14,-6M${x + 22},${r1(Y - 40 * h)}l12,8M${x - 46},${r1(Y - 24 * h)}l14,4`, 3.5) : "") : "";
  const px = k => 330 + AB * k, mitSchaufel = (h, sg, w, voll) => { const q = schaufel(h.x, h.y, sg, w, voll), i = sg > 0 ? 0 : 1, a = [0, 0]; a[i] = { zu: q.hinten, hand: "faust", haelt: true }; a[1 - i] = { zu: q.vorn, hand: "faust", haelt: true }; return M.zeichne({ ...h, arme: a, ding: q.svg }); };
  const traeg = [60, 26, -20];
  const zeichne = f => {
    const runde = f < CY ? 0 : 1, t = f - runde * CY, ende = f >= KOMMT, u = Math.min(t, GR - .001), hub = Math.floor(u / HUB), th = u - hub * HUB, geht = !ende && t >= GR, tg = t - GR;
    const drei = n => Math.min(Math.max(n, 0), 3) / 3, grab = drei(hub + anteil(th, 6, 5) + (t >= GR ? 1 : 0)), wirf = drei(hub + anteil(th, 15, 4) + (t >= GR ? 1 : 0));
    const kam = 1150 * weg(f, KOMMT + 4, 44);
    // Loch k: [ausgehoben, gefüllt]
    const loch = k => [k <= runde ? 1 : k === runde + 1 ? grab : 0, k < runde ? 1 : k === runde ? wirf : 0];
    // Boden: Oberfläche mit Tiefe, vorn im Schnitt; die Löcher sind Kerben in der Schnittfläche
    let schnitt = `M-1200,${Y}`, inhalt = "";
    for (let k = -2; k < 5; k++) { const [auf, zu] = loch(k), x = px(k), tief = Y + TIEF * auf; if (auf <= 0) continue; schnitt += `H${x - 112}V${r1(tief - 14 * auf)}q0,${r1(14 * auf)} 14,${r1(14 * auf)}H${x + 98}q14,0 14,${r1(-14 * auf)}V${Y}`;
      inhalt += zu >= 1 ? "" : D(`M${x - 112},${Y}L${x - 94},${Y - 26}H${x + 94}L${x + 112},${Y}V${r1(tief - 14 * auf)}q0,${r1(14 * auf)} -14,${r1(14 * auf)}H${x - 98}q-14,0 -14,${r1(-14 * auf)}Z`, INK) + hell(`M${x - 94},${Y - 26}V${r1(tief - 26 * auf)}H${x + 94}V${Y - 26}M${x - 94},${r1(tief - 26 * auf)}L${x - 108},${r1(tief - 4)}M${x + 94},${r1(tief - 26 * auf)}L${x + 108},${r1(tief - 4)}`);
      if (zu > 0) inhalt += D(`M${x - 112},${r1(Y + TIEF * (1 - zu) - (zu >= 1 ? 8 : 0))}Q${x},${r1(Y + TIEF * (1 - zu) - (zu >= 1 ? 26 : -10))} ${x + 112},${r1(Y + TIEF * (1 - zu) - (zu >= 1 ? 8 : 0))}V${Y + TIEF - 14}q0,14 -14,14H${x - 98}q-14,0 -14,-14Z`, RP); }
    const erde = `<path d="M-1200,${Y - 68}H4200V${Y + 300}H-1200Z" fill="${WEISS}"/>` + S(`M-1200,${Y - 68}H4200`) + S(`M-1200,${Y + 300}H4200`) + S(schnitt + "H4200") + [...Array(52)].map((_, i) => { const x = -1100 + i * 104 + 60 * zufall(i), y = Y + 40 + 220 * zufall(i * 3 + 1); return [-2, -1, 0, 1, 2, 3, 4].some(k => Math.abs(x - px(k)) < 170 && y < Y + TIEF + 30) ? "" : i % 3 ? S(`M${r1(x)},${r1(y)}h${r1(26 + 26 * zufall(i * 5))}`, 3.5) : G(x, y, V(brocken(18, i), WEISS, 4)); }).join("");
    // A steht im wachsenden Loch und wirft nach rechts; danach steigt A heraus und geht zum nächsten Platz
    const wA = k => px(k) - 44, zug_ = lauf(th, ZUG), voll = th >= 7 && th < 15; let vorn = "", a, b;
    if (ende) a = mitSchaufel(spiel(f, { x: wA(2), y: Y + TIEF - 8, g, blick: 90, wer: "band", saat: 1, mund: "ruhig", augen: "punkt" }, [[KOMMT + 2, 8, { ...FROH }], [KOMMT + 50, 8, { augen: "punkt", mund: "gerade" }]]), 1, f < KOMMT + 60 ? lauf(f, [[KOMMT, ...ZUG[0].slice(1)], [KOMMT + 8, ...traeg], [KOMMT + 50, ...traeg], [KOMMT + 58, ...ZUG[0].slice(1)]]) : lauf((f - KOMMT - 60) % HUB, ZUG), f >= KOMMT + 60 && (f - KOMMT) % HUB >= 7 && (f - KOMMT) % HUB < 15);
    else if (geht) { const h = spiel(t, { x: wA(runde + 1), y: Y + TIEF - 8, g, blick: 90, wer: "band", saat: 1, mund: "ruhig" }, [[GR, "spring", wA(runde + 1) + 128, { n: 17, hoch: 9, y: HI }], [GR + 17, "geh", wA(runde + 2), { takt: 6, schritt: 23 }]]); a = mitSchaufel(h, 1, lauf(tg, [[0, ...ZUG[0].slice(1)], [7, ...traeg], [CY - GR - 7, ...traeg], [CY - GR, ...ZUG[0].slice(1)]])); }
    else a = mitSchaufel(spiel(f, { x: wA(runde + 1), y: mische(HI, Y + TIEF - 8, grab), g, blick: 90, wer: "band", saat: 1, brauen: "tief", mund: "gerade", lehne: 5 + 8 * Math.sin(Math.PI * anteil(th, 0, 11)) }, []), 1, zug_, voll);
    // B steht rechts vom Haufen und schaufelt ihn zurück ins vorige Loch
    const xB = k => px(k) + 408, wB = lauf((th + 0) % HUB, ZUG);
    if (ende) { const h = spiel(f, { x: xB(1), y: HI, g, blick: 270, wer: "zoepfe", saat: 2, mund: "ruhig" }, [[KOMMT + 6, 9, { ...FROH }]]); b = mitSchaufel(h, -1, lauf(f, [[KOMMT, ...ZUG[0].slice(1)], [KOMMT + 9, ...traeg]])); }
    else if (geht) { const h = spiel(t, { x: xB(runde), y: HI, g, blick: 270, wer: "zoepfe", saat: 2, mund: "ruhig" }, [[GR + 5, 9, { blick: 450 }], [GR + 20, "geh", xB(runde + 1), { takt: 5, schritt: 23 }], [GR + 65, 8, { blick: -90 }]]); const wer = Math.sin(h.blick * Math.PI / 180) > 0; b = mitSchaufel(h, wer ? 1 : -1, lauf(tg, [[0, ...ZUG[0].slice(1)], [6, 16, 44, -82], [14, 16, 44, -82], [21, ...traeg], [CY - GR - 14, ...traeg], [CY - GR - 8, 16, 44, -82], [CY - GR - 4, 16, 44, -82], [CY - GR, ...ZUG[0].slice(1)]])); }
    else b = mitSchaufel(spiel(f, { x: xB(runde), y: HI, g, blick: 270, wer: "zoepfe", saat: 2, brauen: "tief", mund: "gerade", lehne: 5 + 8 * Math.sin(Math.PI * anteil(th, 0, 11)) }, []), -1, wB, voll);
    const wurfErde = (x0, y0, x1, y1, ab, keim) => { let q = ""; if (t >= ab && t < ab + 9) for (let i = 0; i < 6; i++) { const e = Math.min((t - ab + i * .3) / 9, 1), z = zufall(i + keim); q += G(mische(x0, x1 + 50 * (z - .5), e), mische(y0, y1, e) - 4 * (60 + 50 * z) * e * (1 - e), V(brocken(11 + 7 * z, i), RP, 4), e * 200); } return q; };
    for (let k = -1; k < 4; k++) vorn += haufen(px(k) + 222, k < runde ? 0 : k === runde ? 1 - wirf : k === runde + 1 ? wirf : 0);
    if (!geht && !ende) for (let i = 0; i < 3; i++) vorn += wurfErde(wA(runde + 1) + 190, mische(HI, Y + TIEF, i / 3) - 270, px(runde + 1) + 222, Y - 60, i * HUB + 14, i) + wurfErde(px(runde) + 230, Y - 250, px(runde) + 10, Y + TIEF * (1 - i / 3) - 30, i * HUB + 14, i + 5);
    // Die dritte Person liegt ganz im Schatten des Schirms, neben ihr das Rohr, um das es geht
    const lx = 2400, lY = Y - 30;
    let strand = "";
    if (kam > 60) {
      const trink = weg(f, KOMMT + 62, 12) * (1 - weg(f, KOMMT + 84, 12)), sitzP = [lx, lY - 62];
      const h0 = { x: lx + 10, y: lY, g, blick: 90, wer: "sonne", sitz: sitzP, lehne: -30, kopf: { neig: 14 }, beine: [{ winkel: [66, 26], fusswinkel: -30 }, { winkel: [74, 30], fusswinkel: -30 }], mund: trink > .5 ? "o" : "froh" };
      const kp = M.stelle(h0).kopf, ruhe = [lx + 66, lY - 128], mundP = [kp[0] + 74, kp[1] + 30], glasP = [mische(ruhe[0], mundP[0], trink), mische(ruhe[1], mundP[1], trink)], glas = G(glasP[0] + 6, glasP[1] - 6, V([[-19, -36], [19, -36], [12, 24], [-12, 24]]) + S("M-16,-18h32", 3.5) + S("M2,-36l-16,-30", 5));
      const mx = lx - 40, oy = lY - 330;
      strand = stange([mx - 96, lY + 2], [mx - 14, oy - 100], 11) + `<path d="M${lx - 20},${Y + 0}" />` +
        S(`M${lx - 96},${lY + 14}L${lx + 60},${lY - 98}M${lx + 104},${lY + 14}L${lx - 50},${lY - 98}`, 12) + `<path d="M${lx - 156},${lY - 250}Q${lx - 100},${lY - 40} ${lx + 92},${lY - 84}" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="M${lx - 156},${lY - 250}Q${lx - 100},${lY - 40} ${lx + 92},${lY - 84}" fill="none" stroke="${WEISS}" stroke-width="14" stroke-linecap="round"/>` +
        M.zeichne({ ...h0, arme: [{ winkel: [26, 40] }, { zu: glasP, hand: "faust", haelt: true, lage: "vorn" }], ding: glas }) +
        // Schirm vor dem Stock und über dem Kopf
        D(`M${mx - 300},${oy + 6}Q${mx - 230},${oy - 170} ${mx - 6},${oy - 176}Q${mx + 220},${oy - 170} ${mx + 292},${oy + 6}Q${mx + 240},${oy - 30} ${mx + 180},${oy + 2}Q${mx + 124},${oy - 32} ${mx + 62},${oy}Q${mx - 4},${oy - 32} ${mx - 66},${oy}Q${mx - 126},${oy - 32} ${mx - 184},${oy + 2}Q${mx - 246},${oy - 30} ${mx - 300},${oy + 6}Z`, WEISS) + D(`M${mx - 6},${oy - 176}Q${mx - 150},${oy - 130} ${mx - 184},${oy + 2}Q${mx - 126},${oy - 32} ${mx - 66},${oy}Q${mx - 66},${oy - 110} ${mx - 6},${oy - 176}ZM${mx - 6},${oy - 176}Q${mx + 56},${oy - 110} ${mx + 62},${oy}Q${mx + 124},${oy - 32} ${mx + 180},${oy + 2}Q${mx + 146},${oy - 130} ${mx - 6},${oy - 176}Z`, RP, 3.5) + K(mx - 6, oy - 182, 8) +
        G(lx + 440, lY - 34, R(-180, -40, 360, 80, GRUEN) + R(-196, -48, 44, 96, GRUEN) + `<ellipse cx="180" cy="0" rx="18" ry="40" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`) + G(lx + 350, lY - 80, D("M-62,0Q-60,-66 0,-68Q60,-66 62,0Z") + D("M-14,0Q-16,-70 0,-76Q16,-70 14,0", WEISS) + R(-78, -4, 156, 14));
    }
    return `<g transform="translate(${r1(-kam)} 60)">${erde}${inhalt}${strand}${b}${geht && tg > 17 ? a + vorn : vorn + a}</g>`;
  };
  return { n: 300, ...eigen(zeichne) };
})();

/* ---- 418 Klotz im Weg --------------------------------------------------- */
const p42klotz = { n: 392, ...eigen(f => {
  const Y = 880, X0 = 700, X1 = 1420, HO = 112, Z = Y - HO, g = 3.3, T2 = 112, T3 = 188, HB = 258, STEHT = HB + 40;
  // Drei Tage: die Sonne zieht jedes Mal von vorn über das Bild
  const tag = f < T2 ? 0 : f < T3 ? 1 : 2, u = [f / T2, (f - T2) / (T3 - T2), Math.min((f - T3) / 200, .3)][tag], sx = mische(-60, 1980, tag === 0 ? .06 + .94 * u : u), sy = 400 - 250 * Math.sin(Math.PI * Math.min(Math.max(u, 0), 1));
  let s = K(sx, sy, 52) + strahlen(sx, sy, 72, 104, 10, f * .02, f * .02 + PI2) + wolke(420, 330, 250, 1) + wolke(1640, 380, 220, 2);
  const y = f < HB ? -900 : mische(-820, 0, anteil(f, HB, 40) * .7 + .3 * haus(anteil(f, HB, 40))), steht = f >= STEHT, ruck = steht ? -5 * feder(f, STEHT, 8) : 0, wackel = steht ? 0 : 1.6 * Math.sin(f * .17), mx = (X0 + X1) / 2, tuer = weg(f, STEHT + 26, 10);
  let h = "";
  if (f >= HB - 2) {
    h += f < STEHT + 18 ? S(`M${X0 + 60},-340L${mx},-600L${X1 - 60},-340M${mx},-600V-1600`) : "";
    h += R(X0 + 40, -330, X1 - X0 - 80, 330) + V([[X0, -330], [mx, -560], [X1, -330]]) + S(`M${X0 + 120},-370h100M${mx - 90},-430h120M${mx + 90},-380h120M${mx - 20},-500h70`, 3.5) + R(X1 - 190, -540, 60, 120);
    for (const x of [X1 - 290, X1 - 170]) h += R(x, -250, 90, 120, PAPIER) + S(`M${x + 45},-250v120M${x},-194h90`, 3.5);
    h += R(X0 + 106, -326, 180, 326, INK) + (tuer < 1 ? R(X0 + 106, -326, 180 * (1 - tuer) + 14 * tuer, 326) + (tuer < .4 ? K(X0 + 262 - 150 * tuer, -150, 9, INK, 2) : "") : V([[X0 + 106, -326], [X0 + 58, -308], [X0 + 58, 14], [X0 + 106, 0]]));
    h = `<g transform="translate(0 ${r1(Z + y + ruck)}) rotate(${r1(wackel)} ${mx} -1200)">${h}</g>`;
  }
  const gr = f >= STEHT + 4, klotz = R(X0, Z, X1 - X0, HO + 6, gr ? GRUEN : WEISS) + (gr ? "" : S(`M${X0 + 90},${Z + 50}l24,8M${X0 + 260},${Z + 84}l20,-6M${X0 + 420},${Z + 30}l26,4M${X0 + 610},${Z + 76}l22,8M${X0 + 540},${Z + 26}l12,16M${X0 + 180},${Z + 24}l14,-6`, 3.5));
  // Person: darüber klettern, dagegen treten, schieben; dann kommt das Haus
  const ST = { g, wer: "hut", saat: 2, mund: "ruhig", blick: 90, y: Y + 8 }; let p, zusatz = "";
  if (f < T2) p = spiel(f, { ...ST, x: 440 }, [[0, "geh", 584, { takt: 7, schritt: 21 }], [22, 8, { ...GROSS, mund: "klein", seh: [.4, .7] }], [32, "spring", X0 + 70, { n: 20, hoch: 12, y: Z + 3 }], [52, 1, { augen: "punkt", ...SCHWER }], [53, "geh", X1 - 60, { lauf: true, takt: 5 }], [86, "spring", X1 + 96, { n: 18, hoch: 5, y: Y + 8 }], [104, "geh", X1 + 260, { lauf: true, takt: 5 }]]);
  else if (f < T3) {
    const K0 = T2 + 30, X = 598; p = spiel(f, { ...ST, x: 330, ...SCHWER }, [[T2, "geh", X, { lauf: true, takt: 6 }], [K0 - 5, 4, { seh: [.4, .6], lehne: -4 }], [K0 + 8, 6, { ...{ augen: "kneifen", brauen: "sorge", mund: "warnen" }, lehne: 10, kopf: { neig: 8 } }], [K0 + 34, 8, { augen: "punkt", brauen: "aerger", mund: "gepresst", lehne: 0, kopf: { neig: 0 } }]]);
    if (f >= K0 - 5) { const t = f - K0, w = lauf(t, [[-5, 4, 8, 0], [-1, -34, 74, 0], [3, 46, 6, 0], [7, 46, 8, 0], [14, 82, 126, -20], [32, 82, 126, -20], [40, 4, 8, 0]]); p.beine = t < 41 ? [{ winkel: [w[0], w[1]], fusswinkel: w[2] }, { fuss: [X, Y + 5] }] : p.beine; const kn = X + 82 + 0; const zuf = anteil(t, 9, 6) * (1 - anteil(t, 33, 7)); p.arme = [0, 1].map(i => ({ von: { winkel: [t < 4 ? -26 : 6, 12] }, nach: { zu: [X + 48 + i * 8, Y - 78 - i * 12], hand: "offen", lage: "vorn" }, t: M.weich(zuf) })); if (t > 14 && t < 32) zusatz += strahlen(X + 52, Y - 62, 40, 64, 5, -1.1, 1.1); zusatz += treffer(f, K0 + 3, X0 - 6, Y - 60, 20, 70, 5, Math.PI * .6, Math.PI * 1.5); }
  } else {
    const S0 = T3 + 26, drueck = [{ zu: [X0 - 4, Y - 88], hand: "offen" }, { zu: [X0 - 4, Y - 66], hand: "offen" }], AUFG = S0 + 28, HX = X0 + 196;
    p = spiel(f, { ...ST, x: 360, ...SCHWER }, [[T3, "geh", 604, { takt: 5, schritt: 24 }], [S0 - 2, 8, { arme: drueck, lehne: 26, kruemme: 14, augen: "kneifen", brauen: "aerger" }], [AUFG, 9, { arme: RUHT, lehne: 0, kruemme: 0, augen: "halb", brauen: "keine", mund: "runter" }], [HB + 2, 8, { ...GROSS, mund: "klein", seh: [.3, -1], kopf: { neig: -10 } }], [HB + 12, 10, { blick: 270, seh: [0, 0], kopf: { neig: 0 } }], [HB + 23, "geh", 470, { takt: 6, schritt: 21 }], [HB + 42, 10, { blick: 450, ...STAUNT }], [STEHT + 14, 8, { ...FROH }], [STEHT + 34, "geh", 600, { takt: 6, schritt: 21 }], [STEHT + 54, "spring", HX, { n: 20, hoch: 12, y: Z + 3 }], [STEHT + 74, 9, { blick: 360 }]]);
    if (f >= S0 + 6 && f < AUFG) { p.lehne = 26 + 2 * Math.sin(f * 1.2); zusatz += S(`M${p.x - 96},${Y - 200}l-40,-14M${p.x - 104},${Y - 150}h-42M${p.x - 92},${Y - 250}l-34,-28`) + schweiss(M.stelle(p).kopf, 15.5 * g, f, .75); }
    if (f >= STEHT + 14 && f < STEHT + 34) { const u = weg(f, STEHT + 14, 7) * (1 - weg(f, STEHT + 27, 7)); p = { ...p, ...M.misch({ arme: RUHT }, M.freude(f, { blick: 90 }), u) }; }
    if (f >= STEHT + 83) p = { ...p, ...M.misch({ arme: RUHT }, { arme: [{}, { winkel: [146 + 14 * Math.sin(f * .42), 18], hand: "offen" }], kopf: { neig: 4 * Math.sin(f * .21) } }, weg(f, STEHT + 83, 9)) };
  }
  if (steht) zusatz += f < STEHT + 6 ? strahlen(X0, Z, 20, 80, 3, Math.PI * .85, Math.PI * 1.15) + strahlen(X1, Z, 20, 80, 3, -.45, .45) : "";
  return s + boden(140, 1860, Y) + klotz + h + M.zeichne(p) + zusatz;
}) };

/* ---- 419 Klinke ohne Tür ------------------------------------------------ */
const p42klinke = { n: 356, ...eigen(f => {
  const Y = 880, FY = Y + 6, g = 3.9, KY = FY - 214;
  const klinke = (w = 0, m = 1, farbe = GRUEN) => `<g transform="scale(${m})">${R(-22, -44, 44, 104)}${S("M0,30v14")}<g transform="rotate(${r1(w)})">${D("M-15,-14H-84Q-108,-14 -108,0Q-108,14 -84,14H15V-14Z", farbe)}</g>${K(0, 0, 14, farbe)}</g>`;
  const ziele = [1180, 1770, 2330], dran = [ziele[0] - 2, ziele[1] + 12, ziele[2] + 14], an = [84, 172, 254], steh = dran.map(q => q - 158);
  // Wege: jedes Ziel wird angegangen, wenn das vorige aufgegeben ist
  const geh = { takt: 6, schritt: 22 }, HX = 640, faust = { hand: "faust", haelt: true }, traegt = [{ winkel: [44, 52], ...faust }, { winkel: [36, 66], hand: "offen" }], hoch = (i, w) => { const r = w * Math.PI / 180, m = [dran[i] - 66 * Math.cos(r), KY - 66 * Math.sin(r)]; return [{ zu: m, ...faust }, { winkel: [20, 40] }]; };
  const versuch = i => [[an[i], 8, { arme: hoch(i, 0), brauen: "tief", mund: "gerade", augen: "punkt" }], [an[i] + 9, 4, { arme: hoch(i, -32), lehne: 4 }], [an[i] + 15, 4, { arme: hoch(i, 0), lehne: 0 }], [an[i] + 20, 7, { augen: "gross", brauen: "skeptisch", mund: "klein", kopf: { neig: 8 } }]];
  const bp = spiel(f, { x: HX, y: FY, g, blick: 270, wer: "dutt", saat: 3, mund: "ruhig" }, [[2, 6, { ...STAUNT }], [8, 9, { arme: [{}, { zu: [528, KY - 24], ...faust }], ...GROSS, mund: "froh" }], [22, 9, { arme: [{}, { winkel: [44, 52], ...faust }], ...FROH, brauen: "keine" }], [32, 8, { arme: RUHT }], [38, 11, { blick: 90 }], [44, 7, { arme: traegt }], [50, "geh", steh[0], { ...geh, arme: traegt }], ...versuch(0),
    [an[0] + 30, 8, { arme: traegt, augen: "froh", mund: "laecheln", brauen: "keine", kopf: { neig: 0 } }], [an[0] + 38, "geh", steh[1], { ...geh, arme: traegt }], ...versuch(1), [an[1] + 30, 8, { arme: traegt, augen: "punkt", mund: "schief", brauen: "keine", kopf: { neig: 0 } }], [an[1] + 38, "geh", steh[2], { ...geh, arme: traegt }], ...versuch(2),
    [an[2] + 26, 8, { arme: RUHT, ...SORGE, kopf: { neig: 4 }, seh: [.4, .3] }], [an[2] + 46, 9, { blick: 0, seh: [0, 0], kopf: { neig: 0 } }], [an[2] + 56, 9, { arme: [{ winkel: [58, 74], hand: "offen" }, { winkel: [58, 74], hand: "offen" }], kopf: { neig: 5, dy: 1 }, mund: "schief" }]]);
  const st = M.stelle(bp), cam = mische(0, ziele[2] - 1120, Math.min(Math.max((bp.x - 720) / (steh[2] - 720), 0), 1));
  let s = boden(110, 3300, Y);
  s += [[260, 250, 1], [1560, 210, 0], [2050, 260, 2], [2900, 220, 1]].map(([x, y, k]) => wolke(x, y, 250, k)).join("");
  // Baum
  const v1 = f >= an[0] + 9 && f < an[0] + 24 ? 5 * Math.sin((f - an[0]) * 1.6) : 0, bx = ziele[0];
  s += D(`M${bx - 34},${Y}Q${bx - 20},${Y - 200} ${bx - 40},${Y - 470}H${bx + 62}Q${bx + 44},${Y - 200} ${bx + 70},${Y}Z`) + S(`M${bx + 6},${Y - 50}q8,-40 0,-80M${bx + 28},${Y - 290}q-6,-50 0,-90`, 3.5) + D(`M${bx - 60 + v1},420C${bx - 230 + v1},440 ${bx - 280 + v1},270 ${bx - 170 + v1},220C${bx - 190 + v1},90 ${bx - 20 + v1},30 ${bx + 60 + v1},100C${bx + 180 + v1},50 ${bx + 300 + v1},160 ${bx + 230 + v1},270C${bx + 300 + v1},390 ${bx + 160 + v1},470 ${bx + 70 + v1},420C${bx + 40 + v1},460 ${bx - 40 + v1},460 ${bx - 60 + v1},420Z`) + S(`M${bx - 120 + v1},260q30,-30 60,0M${bx + 40 + v1},190q30,-30 60,0M${bx + 90 + v1},330q30,-30 60,0M${bx - 40 + v1},350q26,-26 52,0`, 3.5);
  if (f >= an[0] + 12) for (const [i, dx] of [[0, -190], [1, 150], [2, 40]]) { const q = Math.min(anteil(f, an[0] + 12 + i * 3, 40) * 1.02, 1); s += G(bx + dx + 26 * Math.sin(q * 9), mische(400, Y - 8, q), D("M-20,0Q0,-18 20,0Q0,18 -20,0Z", WEISS, 4), 40 * Math.sin(q * 9)); }
  // Zaun
  const zx = ziele[1], um = f >= an[1] + 14 ? 78 * Math.min(fall(f, an[1] + 14, 12), 1) : 0;
  s += stange([zx - 10, Y - 180], [zx + 340, Y - 180], 18) + stange([zx - 10, Y - 80], [zx + 340, Y - 80], 18);
  for (let i = 0; i < 5; i++) s += G(zx + 12 + i * 78, Y, V([[-26, 0], [-26, -262], [0, -300], [26, -262], [26, 0]]) + `<circle cx="0" cy="-180" r="4"/><circle cx="0" cy="-80" r="4"/>`, i === 4 ? um * .98 : 0);
  // Laterne
  const lx = ziele[2], aus = f >= an[2] + 14;
  s += stange([lx + 14, Y], [lx + 14, 260], 20, INK) + R(lx - 30, Y - 36, 88, 40, INK) + hell(`M${lx - 16},${Y - 22}h60`) + V([[lx - 50, 250], [lx - 30, 110], [lx + 58, 110], [lx + 78, 250]]) + V([[lx - 44, 110], [lx + 14, 50], [lx + 72, 110]], INK) + S(`M${lx + 14},110V250`, 3.5) + (aus ? "" : strahlen(lx + 14, 184, 92, 140, 7, -.3, Math.PI + .3));
  // Wo die Klinke gerade ist: Kissen, Hand, am Ding, am Boden
  const i = an.findIndex((q, j) => f >= q && f < (j < 2 ? q + 31 : 9999)), t = i >= 0 ? f - an[i] : -1; let kl = "", inHand = false;
  const druck = t < 9 ? 0 : t < 13 ? -32 * M.weich((t - 9) / 4) : t < 19 ? -32 * (1 - M.weich((t - 15) / 4)) : 0;
  const bs = Math.sin(bp.blick * Math.PI / 180), nah = bs < -.01 ? 1 : 0;
  if (f < 17) kl = "";
  else if (i === 2 && t >= 26) { const w = -90 * Math.min(fall(f, an[2] + 26, 8), 1), q = Math.min(fall(f, an[2] + 40, 13), 1); kl = G(dran[2] + 150 * q, mische(KY, Y - 20, q), klinke(w, .95), 90 * q); }
  else if (i >= 0 && t >= 6 && t < 31) kl = G(dran[i], KY, klinke(druck, .95));
  else { inHand = true; const h = st.haende[f < 40 ? 1 : 0], br = Math.max(Math.abs(bs), .2); kl = f < 40 ? `<g transform="translate(${r1(h[0])} ${r1(h[1])}) scale(-1 1) translate(62 0)">${klinke(0, .9)}</g>` : `<g transform="translate(${r1(h[0])} ${r1(h[1])}) scale(${r1(br * 10) / 10 * (bs < 0 ? -1 : 1)} 1) translate(62 0)">${klinke(0, .9)}</g>`; }
  // Die andere Person: erst ein Kissen mit einer Klinke, zum Schluss eine ganze Kiste
  const kommt = f >= an[2] + 20, hebt = [{ winkel: [38, 48], hand: "offen", haelt: true }, { winkel: [44, 40], hand: "offen", haelt: true }], WE = an[2] + 34, ax0 = ziele[2] - 1300;
  const ap = kommt ? spiel(f, { x: ax0, y: FY, g, blick: 90, wer: "schwarz-zylinder", saat: 5, ...FROH, arme: hebt }, [[WE, "geh", ziele[2] - 610, { takt: 6, schritt: 22, arme: hebt }]]) : spiel(f, { x: 336, y: FY, g, blick: 90, wer: "schwarz-zylinder", saat: 5, ...FROH, arme: [{ zu: [440, KY + 50], hand: "offen", haelt: true }, { zu: [446, KY + 46], hand: "offen", haelt: true }] }, [[26, 9, { arme: [{ winkel: [24, 60], hand: "offen", haelt: true }, { winkel: [30, 60], hand: "offen", haelt: true }] }]]);
  const as = M.stelle(ap), hd = as.haende[0], kissen = D("M-74,0Q-84,-22 -66,-24H66Q84,-22 74,0Q84,24 66,26H-66Q-84,24 -74,0Z");
  const last = kommt ? G(hd[0] + 80, hd[1] - 34, [[-70, -78, -30], [-20, -96, 14], [36, -84, -8], [76, -92, 30], [0, -120, 60], [54, -122, -46]].map(([q, r, w]) => G(q, r, klinke(0, .62, WEISS), w + 90)).join("") + V([[-120, -60], [130, -60], [112, 60], [-102, 60]]) + S("M-114,-18H122M-108,22H116", 3.5)) : G(hd[0] + 40, hd[1] - 22, kissen + (f < 17 ? `<g transform="translate(-14 -52) scale(-1 1)">${klinke(0, .9)}</g>` : "")) + (f < 17 && f % 16 < 9 ? strahlen(hd[0] + 40, hd[1] - 80, 84, 112, 6, -2.7, -.4) : "");
  const an_ = M.zeichne({ ...ap, ding: last });
  let z = ""; if (i >= 0 && t >= 11 && t < 17) z += strahlen(dran[i] - 90, KY + 34, 40, 74, 3, 1.1, 2.4);
  if (f >= an[2] + 53 && f < an[2] + 58) z += strahlen(dran[2] + 130, Y - 20, 70, 110, 5, -Math.PI, 0);
  const b = i >= 0 && t >= 6 && t < 31 && !(i === 2 && t >= 26) || inHand ? M.zeichne({ ...bp, ding: kl }) : (kl || "") + M.zeichne(bp);
  return `<g transform="translate(${r1(-cam)} 0)">${s}${an_}${b}${z}</g>`;
}) };

/* ---- 452 Leiter an der falschen Wand ------------------------------------ */
/* Striche mit dehnbarer Breite: --k an der Gruppe hält sie bei einer Kamerafahrt gleich stark */
const dehnbar = svg => svg.replace(/stroke-width="([\d.]+)"/g, (_, w) => `style="stroke-width:calc(${w}px*var(--k,1))"`);
const p42wand = { n: 318, ...eigen(f => {
  const Y = 890, g = 3.6, X = 900, SP = 50, N = 20, OB = Y - N * SP, hw = 26 * g, AB = 74, BIS = AB + 120, WEIT = BIS + 26;
  const flagge = (x, y, m = 1, t = 0, farbe = GRUEN) => G(x, y, stange([0, 0], [0, -230], 9) + D(`M6,-228Q50,${r1(-246 + 8 * Math.sin(t))} 92,-226T176,${r1(-222 + 8 * Math.sin(t + 1))}V-116Q134,-100 92,-118T6,-116Z`, farbe), 0, m);
  const hoch = N * SP * anteil(f, AB, BIS - AB), y = Y - hoch, z = weg(f, WEIT, 34), folgt = Math.max(0, hoch - 330), m = mische(1, .62, z), cx = mische(960, 1560, z), cy = mische(540 - folgt, 250, z);
  let s = boden(-120, 2900, Y);
  s += wolke(150, 190, 300, 1) + wolke(1650, 60, 320, 0) + wolke(200, -260, 260, 2) + wolke(2300, -120, 300, 1);
  // Falsches Haus: Mauer bis oben, Fenster zu
  const HB = Y - 44; s += R(430, OB, 860, HB - OB);
  for (let e = 0; e < 4; e++) for (const x of [490, 1070]) s += R(x, OB + 90 + e * 226, 160, 150, RP) + S(`M${x},${OB + 140 + e * 226}h160M${x},${OB + 190 + e * 226}h160`, 3.5);
  for (let i = 0; i < 24; i++) { const x = 700 + 330 * zufall(i * 3), yy = OB + 40 + (Y - OB - 80) * zufall(i * 7 + 2); if (Math.abs(x + 30 - X) > hw + 50) s += S(`M${r1(x)},${r1(yy)}h36M${r1(x + 18)},${r1(yy)}v15h36`, 3.5); }
  s += R(400, OB - 24, 920, 30) + R(1150, OB - 154, 74, 130) + R(1138, OB - 172, 98, 24);
  // Das richtige Haus nebenan: Tür offen, ebener Weg, Fahne
  const hx = 2010;
  s += R(hx, 470, 660, 376) + V([[hx - 50, 470], [hx + 330, 220], [hx + 710, 470]]) + S(`M${hx + 130},420h90M${hx + 300},320h80M${hx + 420},410h100`, 3.5) + R(hx + 100, 560, 190, 286, INK) + V([[hx + 100, 560], [hx + 40, 580], [hx + 40, 862], [hx + 100, 846]]) + R(hx + 390, 590, 170, 150, PAPIER) + S(`M${hx + 475},590v150M${hx + 390},660h170`, 3.5) + flagge(hx + 330, 226, 1.05, f * .16);
  // Leiter mit Abschluss, sie reicht über die Dachkante
  s += leiterS(X, Y, OB - 78, { breit: hw, sprosse: SP, dicke: 13 });
  const plan = [{ winkel: [40, 74], hand: "faust", haelt: true }, { winkel: [30, 84], hand: "faust", haelt: true }], RO = BIS + 2;
  let p, vorn = "";
  if (f < AB) p = spiel(f, { x: 560, y: Y + 6, g, blick: 90, wer: "schwanz", saat: 1, mund: "ruhig", seh: [.4, .5], arme: plan }, [[8, 7, { seh: [.3, -.9], kopf: { neig: -9 } }], [16, 8, { arme: [plan[0], { winkel: [128, 6], hand: "zeigen" }], ...FROH }], [28, 8, { arme: RUHT, seh: [0, 0], kopf: { neig: 0 } }], [35, "geh", X, { takt: 5, schritt: 24 }], [62, 12, { blick: 180 }]]);
  else if (f < BIS) { const L = M.leiter(hoch, { x: X, y: Y + 6 - SP, sprosse: SP, g, breit: 26 }), an = Math.min(weg(f, AB, 12), 1 - weg(f, BIS - 12, 12)); p = { ...L, g, wer: "schwanz" }; if (an < 1) p.arme = L.arme.map(q => ({ von: {}, nach: q, t: an })); }
  else { p = spiel(f, { x: X, y: OB - 20, g, blick: 180, wer: "schwanz", saat: 1, mund: "schmunzeln", augen: "zu" }, [[RO, 12, { blick: 360 }], [RO + 14, 8, { arme: [{ winkel: [44, -96], hand: "faust" }, { winkel: [44, -96], hand: "faust" }] }], [WEIT + 14, 8, { augen: "gross", mund: "klein" }], [WEIT + 24, 8, { arme: RUHT }], [WEIT + 30, 9, { blick: 405, ...STAUNT }], [WEIT + 40, 9, { arme: [{}, { winkel: [96, 2], hand: "zeigen" }] }], [WEIT + 62, 8, { arme: RUHT }], [WEIT + 70, 8, { blick: 360 }]]); if (f >= WEIT + 78) { const h = { ...p, ...SORGE, mund: "welle", kopf: { neig: 4 * Math.sin((f - WEIT) * .12) } }, ziel = kopfHalten(h), u = weg(f, WEIT + 78, 10); p = { ...h, arme: ziel.map(q => ({ von: {}, nach: q, t: u })) }; } }
  const blatt_ = (bx, by, w) => G(bx, by, R(-52, -66, 104, 132) + flagge(-28, 44, .4, 0, WEISS), w);
  if (f < 32) { const q = M.stelle(p).haende[0]; p.ding = blatt_(q[0] + 40, q[1] - 34, 6); }
  else { const q = anteil(f, 32, 18), q0 = [650, 660]; s += q < 1 ? blatt_(q0[0] - 40 * Math.sin(q * 5), mische(q0[1], Y - 10, q * q), 6 + 80 * q) : G(640, Y + 4, V([[-80, 0], [50, 0], [80, -12], [-50, -12]])); }
  if (f > AB + 40 && f < BIS) vorn = schweiss(M.stelle(p).kopf, 15.5 * g, f, .8);
  return `<g style="--k:${(m ** -.75).toFixed(3)}" transform="translate(960 540) scale(${Math.round(m * 1000) / 1000}) translate(${r1(-cx)} ${r1(-cy)})">${dehnbar(s + M.zeichne(p) + vorn)}</g>`;
}) };

/* ---- 462 Wasserwaage (kurz) --------------------------------------------- */
const p42waage = { n: 114, ...eigen(f => {
  const DX = 250, DY = 719, L = 1420, HO = 160, W0 = 4.4, Yb = 940, g = 4.1;
  const heb = q => q < 20 ? 0 : q < 54 ? haus(anteil(q, 20, 34)) * .35 + .65 * anteil(q, 20, 34) : 1 + .09 * feder(q, 54, 14), u = heb(f), w = W0 * (1 - u) + (f < 20 ? .5 * Math.sin(f * .5) : 0);
  // Die Blase folgt träge
  const lag = 1 - heb(f - 5), mitte = f >= 62, bx = -118 * lag - 10 * feder(f, 60, 12) * (f < 90 ? 1 : 0), O = -HO;
  const waage = R(0, O, L, HO, INK) + hell(`M24,${O + 22}H${L - 24}M24,-22H${L - 24}`) + R(480, O + 34, 460, HO - 68, PAPIER) + `<rect x="${r1(710 + bx - 62)}" y="${O + 48}" width="124" height="${HO - 96}" rx="32" fill="${mitte ? GRUEN : WEISS}" stroke="${INK}" stroke-width="5"/>` + S(`M638,${O + 34}v${HO - 68}M782,${O + 34}v${HO - 68}`) + K(130, O / 2, 38, PAPIER) + K(L - 130, O / 2, 38, PAPIER);
  // Haus, Baum und eine Person stehen auf der Waage, alles neigt sich mit; die Person gleicht aus
  const oben = R(150, O - 300, 330, 300) + V([[110, O - 300], [315, O - 470], [520, O - 300]]) + R(200, O - 190, 100, 190) + K(284, O - 92, 6, INK, 2) + R(350, O - 210, 90, 90, PAPIER) + S(`M395,${O - 210}v90M350,${O - 165}h90`, 3.5) + stange([1130, O], [1130, O - 200], 18) + D(`M1130,${O - 190}C980,${O - 180} 960,${O - 330} 1050,${O - 360}C1060,${O - 460} 1200,${O - 460} 1215,${O - 360}C1300,${O - 330} 1280,${O - 180} 1130,${O - 190}Z`) + S(`M1070,${O - 300}q22,-22 44,0M1150,${O - 360}q22,-22 44,0M1160,${O - 250}q22,-22 44,0`, 3.5);
  const k = Math.sin(f * .42), schwank = { x: 760, y: O + 2, g: 3.1, wer: "locken", ...SORGE, arme: [{ winkel: [96 + 16 * k, 8], hand: "offen" }, { winkel: [70 + 22 * k, 10], hand: "offen" }], lehne: -4 + 2.4 * k, kopf: { neig: -3 - 3 * k }, lid: 0 };
  const ob = f < 60 ? schwank : { ...M.misch(schwank, { ...schwank, arme: [{ winkel: [16, 0] }, { winkel: [16, 0] }], lehne: 0, kopf: { neig: 0 }, augen: "sanft", brauen: "keine", mund: "froh" }, weg(f, 60, 12)), lid: 0 };
  const a = w * Math.PI / 180, ex = DX + L * Math.cos(a), ey = DY + L * Math.sin(a);
  // Rechts hebt eine Person: tief in den Knien, dann aufrecht, beide Handflächen unter der Kante
  const px = ex + 58, tiefe = 1 - Math.min(u, 1), q = { x: px, y: Yb, g, blick: 270, wer: "beanie", saat: 2, huefte: [7 * tiefe, 9 * tiefe], lehne: 15 * tiefe, arme: [{ zu: [ex - 34, ey + 12], hand: "offen", handwinkel: -30 }, { zu: [ex - 26, ey + 14], hand: "offen", handwinkel: -30 }], ...(mitte ? FROH : f < 20 ? SCHWER : { augen: "kneifen", brauen: "aerger", mund: "gepresst" }) };
  const bild = G(DX, DY, oben + M.zeichne(ob) + waage, r1(w * 10) / 10);
  return boden(110, 1880, Yb - 6) + wolke(1080, 170, 260, 1) + wolke(1700, 280, 230, 2) + V([[DX - 90, Yb], [DX + 20, DY + 4], [DX + 60, DY + 4], [DX + 170, Yb]]) + S(`M${DX - 34},${DY + 124}H${DX + 114}`) + bild + M.zeichne(q) + (f >= 22 && f < 54 ? schweiss(M.stelle(q).kopf, 15.5 * g, f, .9) : "") + (mitte && f < 78 ? strahlen(DX + 710, DY - HO / 2, 270 + (f - 62) * 2, 310 + (f - 62) * 3, 2, 0, Math.PI) : "");
}) };

/* ---- 846 Unter dem Zelt ist nur Wiese -----------------------------------
   Das Zelt steht festlich da, drinnen wird getippt. Die Kamera fährt nach unten: Grasnarbe, kurze Heringe, darunter nichts. */
const p42wiese = { n: 230, ...eigen(f => {
  const Y = 880, g = 3.7, fahrt = 600 * M.weich(anteil(f, 74, 66)) - 70, wind = Math.sin(f * .13);
  // Fahne auf der Spitze, drei Wellen laufen durch das Tuch
  const fahne = (x, y) => { const p = [], q = [], w = i => (5 + 9 * i / 8) * Math.sin(f * .3 - i * .8); for (let i = 0; i <= 8; i++) { p.push([x + i * 19, y + w(i)]); q.unshift([x + i * 19 - (i === 8 ? 26 : 0), y + 74 + w(i) - (i === 8 ? 0 : 0)]); } return V([...p, [x + 126, y + 37 + w(7)], ...q]); };
  let s = NATUR.wolke(250 + f * .25, 190, 300, { form: 1 }) + NATUR.wolke(1560 + f * .25, 260, 340, { form: 2 });
  // Erde unter dem Gras: ein dünner Streifen mit Steinen und Wurzeln, dann hört es auf
  const unten = x => Y + 150 + 15 * Math.sin(x / 90) + 9 * Math.sin(x / 37 + 1), rand = []; for (let x = 1860; x >= 60; x -= 30) rand.push([x, unten(x)]);
  s += V([[140, Y - 46], [1780, Y - 46], [1880, Y + 44], [40, Y + 44]]) + V([[40, Y + 44], [1880, Y + 44], ...rand], RP);
  for (let i = 0; i < 15; i++) { const x = 110 + i * 122 + 40 * zufall(i), y = Y + 74 + 34 * zufall(i + 30); s += G(x, y, D("M-20,8Q-24,-10 -4,-13Q18,-14 22,2Q20,13 0,13Q-14,13 -20,8Z", WEISS, 3.5), 40 * zufall(i + 9) - 20, .7 + .5 * zufall(i + 5)); }
  for (let i = 0; i < 9; i++) { const x = 170 + i * 200 + 60 * zufall(i + 60), u = unten(x) - 6, l = 46 + 50 * zufall(i + 70), b = 14 * Math.sin(f * .07 + i); s += S(`M${r1(x)},${r1(u)}q${r1(12 + b * .3)},${r1(l * .5)} ${r1(b)},${r1(l)}M${r1(x + 5)},${r1(u + l * .36)}q18,8 ${r1(24 + b * .6)},${r1(l * .3)}`, 5); }
  const halm = (x, y, i) => { const b = 7 * wind + 5 * Math.sin(f * .13 + i); return `M${r1(x - 9)},${r1(y)}q-2,-16 ${r1(-10 + b)},-28M${r1(x)},${r1(y)}q0,-22 ${r1(b)},-40M${r1(x + 9)},${r1(y)}q3,-14 ${r1(12 + b)},-25`; };
  let gras = ""; for (let i = 0; i < 17; i++) { const x = 130 + i * 104 + 30 * zufall(i + 40); if (x < 400 || x > 1330) gras += halm(x, Y - 14 + 34 * zufall(i + 80), i); } s += S(gras, 3.5);
  // Heringe und Leinen: sie reichen eine Handbreit in die Erde
  const seil = (x, y, zx) => S(`M${x},${y}L${zx},${Y + 4}`, 5) + stange([zx - 5, Y - 14], [zx + 9, Y + 104], 10);
  // Innenraum mit Tisch
  s += V([[430, Y], [430, 470], [860, 250], [1290, 470], [1290, Y]]) + S(`M560,${Y}V420M1160,${Y}V420`, 3.5) + stange([860, 330], [860, 96], 12);
  const t = Math.floor(f / 4) % 2 * 7, a = { x: 806, y: Y, g, blick: 90, wer: "brille", arme: [{ zu: [898, 734 - t], hand: "offen" }, { zu: [910, 727 + t], hand: "offen" }], beine: [{ fuss: [844, Y] }, { fuss: [852, Y - 8] }], sitz: [800, Y - 60], seh: [.3, .5], mund: "laecheln", lid: M.lid(f, 2) };
  s += stange([430, Y + 20], [430, 470], 12) + stange([1290, Y + 20], [1290, 470], 12) + R(738, Y - 60, 126, 60) + S(`M738,${Y - 44}h126`, 3.5) + M.zeichne(a) + S(`M900,762V${Y}M1130,762V${Y}`, 12) + R(868, 742, 290, 20) + D("M886,740h120l46,-104h-12l-46,104z", INK) + S("M1080,742v-44h30v44");
  s += fahne(867, 98) + zelttuch([[380, 480], [860, 235], [1340, 480]]) + seil(384, 482, 236) + seil(1336, 482, 1486);
  // Girlande unter dem Dach
  const P = u => [mische(436, 1284, u), 494 + 16 * 4 * u * (1 - u) + 4 * wind * Math.sin(u * 7)]; s += S("M" + [...Array(25)].map((_, i) => P(i / 24).map(r1).join(",")).join("L"), 5);
  for (let i = 0; i < 9; i++) { const p = P((i + .5) / 9); s += G(p[0], p[1], V([[-24, 0], [24, 0], [0, 40]], i % 2 ? RP : WEISS), 6 * Math.sin(f * .12 + i)); }
  s += S([360, 470, 640, 980, 1200, 1370].map((x, i) => halm(x, Y + 22 + 12 * zufall(i), i + 20)).join(""), 3.5);
  return `<g transform="translate(0 ${r1(-fahrt)})">${s}</g>`;
}) };

/* ---- 847 Diesmal ein Fundament ------------------------------------------
   Die zweite Hälfte von 315 allein: Schubkarre, Beton, Haus. An der Klingel steht, wer hier bleibt. */
const p42fundament = (() => {
  const TEXTE = { klingel: "VERKEHRSPLANUNG" }, VOR = 170, KLINGT = 300;
  return { n: 190, ...eigen(f => {
    const u = weg(f + VOR, KLINGT, 10), B = 300, x = 74, y = 588; let s = p42zelt.bild(f + VOR);
    if (u > 0) s += G(x + B * (1 - u), y, R(0, 0, B * u, 62) + (u > .97 ? `<text x="${B / 2}" y="42" text-anchor="middle" font-family="Space Mono" font-weight="700" font-size="31" fill="${INK}">${TEXTE.klingel}</text>` : "")) + R(400, y - 6, 66, 74) + K(433, y + 31, 17) + K(433, y + 31, 6, INK, 0) + treffer(f + VOR, KLINGT + 2, 433, y + 31, 44, 66, 7, 0, PI2 * 6 / 7);
    return s;
  }) };
})();

Object.assign(EFFEKTE, { p42zelt, p42leiter, p42stein, p42hammer, p42geruest, p42loch, p42klotz, p42klinke, p42wand, p42waage, p42holme, p42sprossen, p42geprueft, p42wiese, p42fundament });
/* Ruhige Strecken laufen doppelt so schnell; Bildnummern oben im Code gelten vor dem Straffen */
EFFEKTE.p42zelt = gestrafft(EFFEKTE.p42zelt, [[66, 86], [203, 214], [226, 246]]);
EFFEKTE.p42klinke = gestrafft(EFFEKTE.p42klinke, [[4, 34], [110, 120], [175, 186], [277, 291]]);
}
