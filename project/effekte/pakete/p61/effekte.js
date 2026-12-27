/* Metaphern, Paket 61: Wörter, Amt, Wirkung (581 bis 594). Figuren aus kern/mensch.js */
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
const setze = (g, svg) => { if (g.p61 !== svg) { g.p61 = svg; g.innerHTML = svg; } };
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
const RP = "url(#p61-r)", grund = `<defs>${RASTER("p61-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`;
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
const wolke = (x, y, b, form = 0) => NATUR.wolke(x, y, b, { form });
/* Verlauf durch Stützwerte: [[Bild, Wert, …], …]; hart: diese Strecken beschleunigt statt weich (Schläge) */
const lauf = (f, l) => { if (f <= l[0][0]) return l[0].slice(1); for (let i = 1; i < l.length; i++) if (f < l[i][0]) { const n = l[i][0] - l[i - 1][0], t = (f - l[i - 1][0]) / n, u = n <= 5 ? t * t : haus(t); return l[i].slice(1).map((v, k) => mische(l[i - 1][k + 1], v, u)); } return l.at(-1).slice(1); };
const eigen = zeichne => ({ baue(svg) { weisserHut("zylinder", "barett", "beanie"); svg.innerHTML = grund; this.g = svg.lastElementChild; }, zeige(f) { setze(this.g, zeichne(f)); } });
const RUHT = [{}, {}], SCHWER = { brauen: "tief", mund: "gepresst" };

/* Glatte geschlossene Form durch Punkte */
const rundweg = p => { const n = p.length, q = i => p[(i + n) % n]; return `M${ecken([p[0]])}` + p.map((a, i) => { const v = q(i - 1), b = q(i + 1), w = q(i + 2); return `C${ecken([[a[0] + (b[0] - v[0]) / 6, a[1] + (b[1] - v[1]) / 6], [b[0] - (w[0] - a[0]) / 6, b[1] - (w[1] - a[1]) / 6], b])}`; }).join("") + "Z"; };
const haende = p => M.stelle({ ...p, ding: "@@" }).haende;
/* ein Punkt in Einheiten der Figur p: von der Mitte der Füße nach vorn und oben */
const vorn = (p, dx, dy) => { const s = Math.sin((p.blick || 0) * Math.PI / 180) < -.01 ? -1 : 1; return [p.x + s * dx * p.g, p.y - dy * p.g]; };

/* ---- 581 Schloss! -------------------------------------------------------
   Eine Tür geht immer wieder auf. Auf den Ruf kommt links ein Vorhängeschloss und rechts eine ganze Burg. */
const p61schloss_ = (x, y, g, w = 0, zu = 0) => G(x, y, S(`M-30,-24V${-62 + 14 * zu}a30,30 0 0 1 60,0V${zu ? -24 : -50}`, 20) + S(`M-30,-24V${-62 + 14 * zu}a30,30 0 0 1 60,0V${zu ? -24 : -50}`, 10, WEISS) + R(-54, -26, 108, 88, GRUEN) + K(0, 10, 11, INK, 0) + D("M-6,12h12l5,30h-22z", INK, 0), w, g);
const p61burg = (() => {
  const zinnen = (x, y, b, n) => { const e = b / (2 * n - 1); let d = `M${x},${y + 34}V${y}`; for (let i = 0; i < n; i++) d += `H${r1(x + e * (2 * i + 1))}` + (i < n - 1 ? `V${y + 34}H${r1(x + e * (2 * i + 2))}V${y}` : `V${y + 34}`); return d; };
  const steine = (x, y, b, h, k) => { let d = ""; for (let i = 0; i < 9; i++) { const u = x + 22 + zufall(k + i) * (b - 90), v = y + 40 + Math.floor(zufall(k * 3 + i) * (h - 70) / 34) * 34; d += `M${r1(u)},${r1(v)}h46M${r1(u + 24)},${r1(v)}v17`; } return S(d, 3.5); };
  const turm = (x, b, h, k) => D(`${zinnen(x - 14, -h - 46, b + 28, 4)}H${x + b}V0H${x}V${-h - 12}H${x - 14}Z`) + S(`M${x},${-h - 12}h${b}`, 3.5) + steine(x, -h, b, h - 60, k) + D(`M${x + b / 2 - 15},${-h + 130}v-46a15,17 0 0 1 30,0v46z`, RP);
  let s = D(`${zinnen(120, -430, 400, 6)}V0H120Z`) + steine(130, -400, 380, 170, 3);
  s += V([[232, -430], [232, -580], [408, -580], [408, -430]]) + V([[212, -580], [320, -690], [428, -580]]) + D("M302,-488v-34a18,20 0 0 1 36,0v34z", RP);
  s += D("M222,0V-190a98,98 0 0 1 196,0V0z") + D("M240,0V-186a80,80 0 0 1 160,0V0z", INK) + S("M280,-248V-6M320,-260V-6M360,-248V-6M246,-190H394M246,-130H394M246,-70H394", 5, WEISS);
  s += turm(0, 140, 520, 11) + turm(500, 140, 520, 29);
  return s;
})();
const p61burgraeder = w => [70, 240, 400, 570].map(x => G(x, 0, K(0, 0, 30) + S("M-30,0H30M0,-30V30", 3.5) + K(0, 0, 6, INK, 0), w)).join("");
const p61schloss = { n: 268, ...eigen(f => {
  const Y = 880, g = 4.2, RUF = 62, KOMMT = 128, HIER = 214;
  let s = boden(-60, 1980, Y);
  // Tür: geht von allein wieder auf, zwei Mal drückt sie jemand zu
  const w = lauf(f, [[0, 58], [6, 58], [16, 3], [24, 3], [40, 62], [46, 62], [55, 3], [RUF + 6, 3], [RUF + 26, 44], [KOMMT + 40, 38], [HIER - 6, 38], [HIER, 2]])[0] + (f < 6 ? 2 * Math.sin(f * .7) : 0) + 12 * Math.max(feder(f, HIER, 16), 0), a = w * Math.PI / 180;
  const TX = 700, TB = 214, TH = 520, kante = TX + 14 + TB * (1 - Math.cos(a)), kipp = 34 * Math.sin(a);
  s += R(TX - 12, Y - TH - 34, TB + 52, 34) + R(TX + 14, Y - TH, TB, TH, INK) + R(TX - 12, Y - TH, 26, TH) + R(TX + TB + 14, Y - TH, 26, TH);
  const blatt = V([[TX + TB + 14, Y - TH + 4], [kante, Y - TH + 4 - kipp], [kante, Y + kipp * .6], [TX + TB + 14, Y - 2]]) + (w < 80 ? V([[mische(kante, TX + TB + 14, .16), mische(Y - TH + 50 - kipp, Y - TH + 50, .16)], [mische(kante, TX + TB + 14, .84), mische(Y - TH + 50 - kipp, Y - TH + 50, .84)], [mische(kante, TX + TB + 14, .84), Y - 290], [mische(kante, TX + TB + 14, .16), Y - 290 - kipp * .3]], RP, 3.5) : "") + K(mische(kante, TX + TB + 14, .13), Y - 220, 11, WEISS);
  // Burg, von rechts geschoben
  const schieber = spiel(f, { x: 2700, y: Y + 6, g, blick: 270, wer: "bart", saat: 5, lehne: 15, augen: "kneifen", ...SCHWER, arme: [{ winkel: [70, 20] }, { winkel: [70, 20] }] }, [[KOMMT, "geh", 1818, { takt: 7.1, schritt: 19, arme: [{ winkel: [74, 12], hand: "offen" }, { winkel: [74, 12], hand: "offen" }] }], [HIER + 6, 12, { lehne: -4, ...FROH, brauen: "keine", arme: [{ winkel: [100, 30], hand: "offen" }, { winkel: [-6, 20] }], kopf: { neig: -8 }, seh: [0, -.6] }]]);
  const bx = Math.max(schieber.x - 118 - 640, 1064), rollt = f >= KOMMT && f < HIER;
  if (rollt) { schieber.lehne = 15; schieber.arme = [{ zu: [bx + 640, Y - 200], hand: "offen" }, { zu: [bx + 640, Y - 222], hand: "offen" }]; }
  const ruck = rollt ? 1.5 * Math.abs(Math.sin(f * .42)) : 0, fahne = weg(f, HIER + 14, 18);
  const B = f >= KOMMT - 4 ? G(bx, Y - 34 - ruck, (fahne > 0 ? S(`M320,-686V${-686 - 100 * fahne}`, 5) + D(`M320,${-686 - 100 * fahne}q22,${-10 + 6 * Math.sin(f * .3)} 44,0t44,0v44q-22,${10 - 6 * Math.sin(f * .3)} -44,0t-44,0z`, WEISS, 5) : "") + p61burg) + G(bx, Y - 30, p61burgraeder((bx - 1064) / 30 * 57.3)) : "";
  // Wer die Tür zuhält und ruft
  const druck = [{ zu: [Math.max(kante - 2, 0), Y - 236], hand: "offen" }, { zu: [Math.max(kante - 2, 0), Y - 256], hand: "offen" }];
  const ruft = q => { const k = M.stelle({ ...q, arme: RUHT }).kopf; return [{ zu: [k[0] - 21 * g, k[1] + 11 * g], hand: "offen", lage: "vorn" }, { zu: [k[0] + 21 * g, k[1] + 11 * g], hand: "offen", lage: "vorn" }]; };
  const A0 = { x: 560, y: Y + 6, g, blick: 90, wer: "dutt", saat: 1, arme: RUHT, mund: "gerade", lehne: 0 }, P0 = { ...A0, blick: 0 };
  let A = spiel(f, A0, [[2, 8, { arme: [{ winkel: [66, 14], hand: "offen" }, { winkel: [62, 14], hand: "offen" }], lehne: 9 }], [20, 8, { lehne: 0, arme: RUHT }], [30, 7, { ...STAUNT }], [42, 8, { arme: [{ winkel: [66, 14], hand: "offen" }, { winkel: [62, 14], hand: "offen" }], lehne: 12, ...SCHWER, augen: "kneifen" }],
    [RUF - 6, 12, { blick: 0, lehne: 0, arme: ruft(P0), augen: "punkt", brauen: "keine", mund: "staunen" }], [RUF + 38, 14, { blick: 270, arme: [{ winkel: [120, 24], hand: "offen" }, { winkel: [30, 30] }], ...FROH }], [KOMMT + 14, 12, { arme: RUHT, mund: "gerade", augen: "punkt" }], [KOMMT + 26, 14, { blick: 90, ...STAUNT, kopf: { neig: -10 }, lehne: -6 }], [HIER + 18, 12, { blick: 0, lehne: 0, arme: [{ winkel: [18, 98], hand: "offen" }, { winkel: [18, 98], hand: "offen" }], kopf: { neig: 0 }, augen: "punkt", brauen: "sorge", mund: "schief" }]]);
  if (f >= 4 && f < 17 || f >= 45 && f < 56) A.arme = druck.map((d, i) => ({ von: A.arme[i], nach: d, t: M.weich(Math.min((f - (f < 20 ? 4 : 45)) / 5, 1)) }));
  const kopf = M.stelle(A).kopf, laut = f >= RUF + 4 && f < RUF + 34 ? (f - RUF - 4) % 15 : -1;
  // Wer das kleine Schloss bringt
  let b = spiel(f, { x: -170, y: Y + 6, g, blick: 90, wer: "kappe", saat: 3, mund: "laecheln", arme: RUHT }, [[RUF + 22, "geh", 236, { takt: 7, schritt: 21 }], [HIER - 10, 12, { ...STAUNT, kopf: { neig: -9 } }], [HIER + 16, 14, { kopf: { neig: 8 }, seh: [.2, .8], mund: "schief", augen: "punkt" }]]);
  const hoch = weg(f, RUF + 72, 12) * (1 - .8 * weg(f, HIER - 10, 14)), so = vorn(b, 27, 47 + 13 * hoch); b.arme = [{ zu: [so[0] - 34, so[1] + 26], hand: "faust", haelt: true }, { zu: [so[0] - 30, so[1] + 8], hand: "faust" }];
  b.ding = p61schloss_(so[0] + 6, so[1], 1.15, 4 * Math.sin(f * .3) * (f < 150 ? 1 : 0));
  s += B + (f >= KOMMT ? M.zeichne(schieber) : "") + blatt + M.zeichne(A) + (f > RUF + 20 ? M.zeichne(b) : "");
  if (laut >= 0) s += [-1, 1].map(q => strahlen(kopf[0], kopf[1], 118 + laut * 5, 158 + laut * 8, 3, q < 0 ? Math.PI * .86 : -.42, q < 0 ? Math.PI * 1.14 : .42)).join("");
  return s + treffer(f, 16, TX, Y - 330, 12, 56, 3, Math.PI * .8, Math.PI * 1.2) + treffer(f, 55, TX, Y - 330, 12, 56, 3, Math.PI * .8, Math.PI * 1.2);
}) };

/* ---- 884 Bank! ----------------------------------------------------------
   Derselbe Witz wie 581 mit einem anderen Wort: An der Haltestelle fehlt eine Bank. Eine bringt eine Parkbank, einer schiebt ein Geldhaus herein. */
const p61parkbank = (x, y, g = 1, w = 0) => G(x, y, S("M-118,0V-52M118,0V-52M-118,-8h-16M118,-8h16", 5) + R(-112, -52, 14, 52, INK, 0) + R(98, -52, 14, 52, INK, 0) + R(-112, -140, 12, 90, INK, 0) + R(100, -140, 12, 90, INK, 0) + R(-138, -66, 276, 17) + R(-138, -140, 276, 19) + R(-138, -110, 276, 19), w, g);
const p61geldhaus = (() => {
  let s = R(40, -40, 560, 40) + R(66, -78, 508, 38) + R(92, -400, 456, 322, PAPIER) + R(268, -262, 104, 184, INK) + S("M320,-262V-78", 3.5, WEISS) + K(306, -168, 5, WEISS, 0) + K(334, -168, 5, WEISS, 0);
  for (const x of [112, 208, 388, 484]) s += R(x - 8, -98, 56, 20) + R(x, -378, 40, 280) + S(`M${x + 13},-366V-110M${x + 27},-366V-110`, 3.5) + R(x - 8, -398, 56, 20);
  s += R(62, -452, 516, 54) + V([[40, -452], [320, -632], [600, -452]]) + K(320, -516, 44, GRUEN) + S("M336,-534a22,22 0 1 0 0,36M296,-522h28M296,-508h26", 8);
  return s;
})();
const p61bank = { n: 268, ...eigen(f => {
  const Y = 880, g = 4.2, RUF = 34, KOMMT = 112, HIER = 206, X = 690;
  let s = boden(-60, 1980, Y);
  // Haltestelle: Schild, Fahrplan und der leere Platz, gestrichelt
  s += R(866, Y - 548, 16, 548, INK, 0) + K(874, Y - 560, 58) + S(`M${874 - 20},${Y - 586}V${Y - 534}M${874 + 20},${Y - 586}V${Y - 534}M${874 - 20},${Y - 560}h40`, 11) + R(828, Y - 420, 92, 128) + S(`M842,${Y - 396}h64M842,${Y - 376}h64M842,${Y - 356}h44M842,${Y - 336}h64M842,${Y - 316}h50`, 3.5) + R(848, Y - 16, 52, 22) + `<path d="M330,${Y - 6}H600L616,${Y + 26}H314Z" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="18 14"/>`;
  const schieber = spiel(f, { x: 2720, y: Y + 6, g, blick: 270, wer: "halbglatze", saat: 5, lehne: 15, augen: "kneifen", ...SCHWER, arme: [{ winkel: [70, 20] }, { winkel: [70, 20] }] }, [[KOMMT, "geh", 1786, { takt: 7.3, schritt: 19, arme: [{ winkel: [74, 12], hand: "offen" }, { winkel: [74, 12], hand: "offen" }] }], [HIER + 6, 12, { lehne: -4, ...FROH, brauen: "keine", arme: [{ winkel: [100, 30], hand: "offen" }, { winkel: [-6, 20] }], kopf: { neig: -8 }, seh: [0, -.6] }]]);
  const bx = Math.max(schieber.x - 118 - 600, 1066), rollt = f >= KOMMT && f < HIER; if (rollt) { schieber.lehne = 15; schieber.arme = [{ zu: [bx + 600, Y - 210], hand: "offen" }, { zu: [bx + 600, Y - 232], hand: "offen" }]; }
  const ruck = rollt ? 1.5 * Math.abs(Math.sin(f * .42)) : 0, B = f >= KOMMT - 4 ? G(bx, Y - 34 - ruck, p61geldhaus) + G(bx, Y - 30, p61burgraeder((bx - 1066) / 30 * 57.3)) : "";
  // Die Ruferin: zeigt auf den leeren Platz, ruft, sieht erst nach links, dann nach rechts
  const P0 = { x: X, y: Y + 6, g, blick: 0, wer: "bob", saat: 1, arme: RUHT, mund: "gerade", lehne: 0 }, k0 = M.stelle({ ...P0, arme: RUHT }).kopf, ruft = [{ zu: [k0[0] - 21 * g, k0[1] + 11 * g], hand: "offen", lage: "vorn" }, { zu: [k0[0] + 21 * g, k0[1] + 11 * g], hand: "offen", lage: "vorn" }];
  const A = spiel(f, { ...P0, blick: 300, arme: [{ winkel: [48, 14], hand: "offen" }, { winkel: [10, 14] }], seh: [-.6, .7], brauen: "sorge" }, [[12, 9, { arme: RUHT }], [RUF - 8, 12, { blick: 0, arme: ruft, seh: [0, 0], brauen: "keine", mund: "staunen" }], [RUF + 36, 12, { blick: 285, arme: RUHT, mund: "laecheln" }], [KOMMT - 22, 10, { arme: [{ winkel: [110, 24], hand: "offen" }, { winkel: [20, 20] }], ...FROH }], [KOMMT + 6, 10, { arme: RUHT, mund: "gerade", augen: "punkt" }], [KOMMT + 18, 14, { blick: 75, ...STAUNT, kopf: { neig: -10 }, lehne: -6 }], [HIER + 18, 12, { blick: 0, lehne: 0, arme: [{ winkel: [18, 98], hand: "offen" }, { winkel: [18, 98], hand: "offen" }], kopf: { neig: 0 }, augen: "punkt", brauen: "sorge", mund: "schief" }]]);
  const kopf = M.stelle(A).kopf, laut = f >= RUF + 4 && f < RUF + 34 ? (f - RUF - 4) % 15 : -1;
  // Die Kollegin trägt die Bank vor sich her und stellt sie auf den leeren Platz
  const DA = 100, tief = MENSCH.weich((f - DA) / 12) * (1 - MENSCH.weich((f - DA - 14) / 12));
  let b = spiel(f, { x: -400, y: Y + 6, g, blick: 90, wer: "schwanz", saat: 3, mund: "gepresst", arme: RUHT }, [[RUF + 6, "geh", 236, { takt: 6.4, schritt: 24 }], [DA + 14, 10, { mund: "laecheln" }], [HIER - 14, 12, { ...STAUNT, kopf: { neig: -9 } }], [HIER + 16, 14, { kopf: { neig: 8 }, seh: [.3, .6], mund: "schief", augen: "punkt" }]]);
  const steht = f >= DA + 12, by = steht ? Y + 12 : Y + 12 - 128 * (1 - MENSCH.weich((f - DA) / 12)), kx = steht ? 465 : b.x + 229, trag = f < DA + 14;
  if (trag) { b = { ...b, ...(tief ? M.beuge(tief, .85) : { lehne: -5 }), arme: [{ zu: [kx - 122, by - 56], hand: "faust", lage: "vorn" }, { zu: [kx - 122, by - 98], hand: "faust" }] }; } else if (tief > 0) { b = { ...b, ...M.beuge(tief, .85) }; }
  const bank = p61parkbank(kx, by, 1, 0);
  s += B + (f >= KOMMT ? M.zeichne(schieber) : "") + M.zeichne(A) + (trag ? M.zeichne({ ...b, ding: bank }) : bank + M.zeichne(b)) + treffer(f, DA + 12, 465, Y + 14, 120, 150, 4, Math.PI * .95, Math.PI * 2.05);
  if (laut >= 0) s += [-1, 1].map(q => strahlen(kopf[0], kopf[1], 118 + laut * 5, 158 + laut * 8, 3, q < 0 ? Math.PI * .86 : -.42, q < 0 ? Math.PI * 1.14 : .42)).join("");
  return s;
}) };

/* ---- 582 Kartoffel aus Püree --------------------------------------------
   Aus Brei wird wieder eine Kartoffel geknetet. Sie steht, wird stolz gezeigt und sackt zusammen. */
const p61pueree = (() => {
  // Halbmesser über dem Winkel, links nach rechts: Haufen, Kartoffel, Fladen; Fuß liegt auf 0
  const N = 13, w = [...Array(N)].map((_, i) => Math.PI * (1 - i / (N - 1)));
  const HAUFEN = w.map((a, i) => [300 * Math.cos(a) + 10 * (i % 2), -(116 + 16 * Math.sin(i * 2.3)) * Math.sin(a) ** .8]), KNOLLE = w.map((a, i) => { const b = Math.PI * 1.36 - (Math.PI * 1.72) * i / (N - 1); return [(178 + 14 * Math.sin(b * 2 + .6)) * Math.cos(b), -96 - (100 + 8 * Math.cos(b * 3)) * Math.sin(b)]; }), FLADEN = w.map((a, i) => [430 * Math.cos(a) + 14 * Math.sin(i * 3), -(52 + 14 * Math.sin(i * 1.7 + 1)) * Math.sin(a) ** .55]);
  const form = l => D(rundweg([...l, [l[N - 1][0] * .5, 6], [l[0][0] * .5, 6]]));
  const zwei = (a, b, u) => a.map((q, i) => [mische(q[0], b[i][0], u), mische(q[1], b[i][1], u)]);
  return { n: 252, ...eigen(f => {
    const TY = 760, g = 6, X = 930, FERTIG = 136, ZEIGT = 158, BEBT = 178, SACKT = 192, PLATSCH = 208;
    // vier Mal pressen: jedes Mal ein Stück näher an der Knolle, dazwischen gibt der Brei nach
    const drueckt = [20, 44, 66, 86, 104, 118].reduce((u, ab, i) => u + weg(f, ab, 12) * [.3, .24, .18, .14, .09, .05][i], 0), nach = [20, 44, 66, 86, 104].reduce((u, ab) => u + .05 * Math.max(Math.sin(anteil(f, ab + 10, 14) * Math.PI), 0), 0), u = drueckt - nach;
    const sack = f < SACKT ? .1 * weg(f, BEBT, 14) : f < PLATSCH ? .1 + .28 * weg(f, SACKT, 10) + 0 : .38 + .62 * Math.min(((f - PLATSCH) / 9) ** 2, 1), bebt = f >= BEBT && f < PLATSCH ? 4 * Math.sin(f * 1.5) : 0, fl = f > PLATSCH + 9 ? 1 + .07 * feder(f, PLATSCH + 9, 12) : 1;
    let p = zwei(HAUFEN, KNOLLE, u).map((q, i) => [q[0] + 5 * Math.sin(i * 1.9 + drueckt * 20) * (1 - u), q[1]]); if (sack > 0) p = zwei(p, FLADEN, sack).map(q => [q[0] * fl + bebt * -q[1] / 150, q[1] / fl]);
    const kante = s => { const q = s < 0 ? p[3] : p[N - 4]; return [X + q[0], TY + q[1]]; }, presst = Math.max(...[20, 44, 66, 86, 104, 118].map(ab => Math.sin(Math.PI * anteil(f, ab - 8, 24))));
    const auf = [0, 1].map(i => { const k = kante(i ? 1 : -1); return { zu: [k[0] + (i ? 1 : -1) * (26 - 34 * presst), k[1] - 6 + 10 * Math.sin(f * .26 + i * 3)], hand: "offen", lage: "vorn", handwinkel: 10 }; });
    // Augen der Knolle und das Blatt obendrauf
    const augen = [[-92, -118], [-30, -72], [64, -132], [104, -72], [10, -156]].map(([x, y], i) => { const q = anteil(f, 118 + i * 3, 4); return q > 0 && f < PLATSCH + 3 ? S(`M${x + bebt * .8 + x * sack * .6},${y * (1 - sack)}q8,-9 17,-1`, 5) : ""; }).join("");
    const oben = p[Math.floor(N / 2)], sprung = weg(f, FERTIG, 9), rutscht = weg(f, PLATSCH + 4, 26), bl = [X + oben[0] * (1 - rutscht) + rutscht * 356, TY + oben[1] * (1 - rutscht) - 34 * rutscht];
    const blatt = f >= FERTIG ? G(bl[0], bl[1] + 6 - 120 * (1 - sprung) ** 2, D("M0,0C-4,-30 -14,-44 -58,-50C-54,-14 -34,2 0,0Z", GRUEN) + D("M0,0C4,-36 18,-56 66,-62C62,-20 36,2 0,0Z", GRUEN), 58 * rutscht + 3 * bebt) : "";
    const dampf = f < 60 ? [-120, 10, 130].map((x, i) => S(`M${X + x},${TY - 170 - 14 * ((f + i * 9) % 20) / 20}q16,-20 0,-40t0,-40`, 3.5)).join("") : "";
    // Herd mit Topf, daneben das Vorbild
    const topf = G(330, TY, R(-120, -170, 240, 170, INK) + R(-134, -186, 268, 22) + D("M-134,-140h-30v44h30M134,-140h30v44h-30", "none") + stange([40, -190], [120, -400], 12) + R(-58 + 160, -424, 74, 26) + S("M-104,-60H104", 3.5, WEISS)), vorbild = G(1560, TY, D(rundweg(KNOLLE.map(q => [q[0] * .74, q[1] * .86]))) + S("M-70,-96q8,-9 17,-1M20,-150q8,-9 17,-1M58,-70q8,-9 17,-1M-24,-46q8,-9 17,-1", 5) + S("M-120,-6C-150,-40 -160,-60 -154,-92M-104,-1C-126,-26 -132,-44 -128,-62", 0));
    const schrank = R(130, TY, 1660, 34) + R(170, TY + 34, 1580, 196) + S(`M560,${TY + 34}v196M960,${TY + 34}v196M1360,${TY + 34}v196M200,${TY + 230}v26M1720,${TY + 230}v26`) + [365, 760, 1160, 1555].map(x => S(`M${x - 34},${TY + 78}h68`, 5)).join("");
    const leiste = S("M1250,210H1750M1290,210v-34M1710,210v-34", 5) + S("M1330,210v26M1450,210v26M1570,210v26M1680,210v26") + R(1322, 236, 16, 120) + K(1330, 388, 34) + S("M1306,376q24,14 48,0", 3.5) + R(1442, 236, 16, 96) + S("M1450,332C1400,372 1410,430 1450,436C1490,430 1500,372 1450,332M1450,332C1428,372 1432,420 1450,436C1468,420 1472,372 1450,332", 3.5) + R(1562, 236, 16, 100) + D("M1540,336h60v78a12,12 0 0 1 -12,12h-36a12,12 0 0 1 -12,-12z") + S("M1556,356v46M1570,356v46M1584,356v46", 3.5) + D("M1652,236h56v150q-28,20 -56,0z", RP);
    const stolz = [{ winkel: [66, 42], hand: "offen" }, { winkel: [66, 42], hand: "offen" }];
    let q = spiel(f, { x: X, y: 936, g, blick: 0, wer: "koch", saat: 2, seh: [.8, .4], arme: [{ winkel: [20, 60] }, { winkel: [20, 60] }], mund: "gerade" }, [[10, 8, { seh: [0, .8], augen: "punkt", brauen: "tief", mund: "gepresst" }], [FERTIG - 4, 8, { arme: [{ winkel: [20, 60] }, { winkel: [96, 74] }], brauen: "hoch", mund: "laecheln" }], [ZEIGT - 8, 12, { arme: stolz, ...FROH, brauen: "keine", seh: [0, 0], kopf: { neig: 0, dy: -1.5 } }], [BEBT + 4, 8, { ...SORGE, seh: [0, .9], arme: [{ winkel: [30, 60], hand: "offen" }, { winkel: [30, 60], hand: "offen" }], kopf: { dy: 1 } }], [PLATSCH + 4, 8, { augen: "gross", brauen: "hoch", mund: "klein" }], [PLATSCH + 20, 12, { augen: "halb", brauen: "keine", mund: "gerade", arme: [{ winkel: [8, 30] }, { winkel: [8, 30] }], kopf: { neig: 0, dy: 3 }, seh: [0, .6] }]]);
    if (f < FERTIG + 2) q.arme = auf.map((a, i) => i && f > FERTIG - 6 ? { von: a, nach: { winkel: [96, 74] }, t: M.weich((f - FERTIG + 6) / 7) } : f < 14 ? { von: { winkel: [20, 60] }, nach: a, t: M.weich((f - 4) / 10) } : a);
    if (f >= SACKT - 6 && f < PLATSCH + 10) { const t = M.weich((f - SACKT + 6) / 7) * (1 - M.weich((f - PLATSCH) / 9)); q.arme = q.arme.map((a, i) => { const k = kante(i ? 1 : -1); return { von: a, nach: { zu: [k[0] + (i ? 14 : -14), k[1] - 10], hand: "offen", lage: "vorn" }, t }; }); }
    // Wer hinter dem Tisch steht, hat die Arme hinter dem Teig: Er liegt vor beiden Händen
    q.arme = q.arme.map(a => ({ ...a, lage: "zwischen" }));
    q.hinten = leiste; q.ding = schrank + topf + vorbild + G(X, TY, form(p) + augen) + blatt + dampf;
    const klecks = f >= PLATSCH + 6 ? D(rundweg([[X + 40, 392], [X + 66, 380], [X + 84, 398], [X + 74, 424], [X + 48, 420]]), WEISS, 5) : "";
    return M.zeichne(q) + klecks + (f >= ZEIGT && f < BEBT ? strahlen(X, TY - 130, 230 + (f - ZEIGT), 276 + (f - ZEIGT) * 1.4, 7, -Math.PI * .92, -Math.PI * .08) : "") + spreu(f, PLATSCH + 7, X - 200, TY - 30, 4, TY, 5, 9, 14, 12, false) + spreu(f, PLATSCH + 7, X + 200, TY - 30, 4, TY, 8, 9, 14, 12, false);
  }) };
})();

/* ---- 583 Wischen bei laufendem Hahn -------------------------------------
   Eine wischt immer schneller, die andere geht hinter der Pfütze vorbei und dreht den Hahn zu. */
const p61wischen = (() => {
  const N = 262, ZU = 172, phase = [0]; for (let f = 1; f < N; f++) phase.push(phase[f - 1] + (f < ZU ? .13 + .24 * (f / ZU) ** 1.6 : f < ZU + 34 ? mische(.37, .12, (f - ZU) / 34) : f < ZU + 58 ? mische(.12, 0, (f - ZU - 34) / 24) : 0));
  return { n: N, ...eigen(f => {
    const Y = 880, g = 4.3, dreht = weg(f, ZU, 12), laeuft = 1 - dreht, voll = Math.min(f / 110, 1);
    // Pfütze: wächst, solange der Hahn läuft; danach holt der Mopp sie weg
    const rest = 1 - M.weich((f - ZU - 10) / 56), rechts = mische(1010, 1270, M.weich(voll)), px1 = mische(560, 690, 1 - rest), px2 = mische(rechts, 730, 1 - rest), pf = rest > .02 ? NATUR.moire("p61w-m", f, { tempo: 2 }) + (() => {
      const m = (px1 + px2) / 2, a = (px2 - px1) / 2 + 60 * rest, b = 40 * Math.max(rest, .25), n = 18; return D(rundweg([...Array(n)].map((_, i) => { const w = PI2 * i / n, k = 1 + .06 * Math.sin(i * 2.1 + 1) + .03 * Math.sin(f * .2 + i * 1.7); return [m + a * k * Math.cos(w), Y + 8 + b * k * Math.sin(w)]; })), "url(#p61w-m)"); })() : "";
    // Becken mit Standhahn
    let becken = R(236, 706, 108, 178) + S("M262,706v178", 3.5) + D("M96,640H470C470,690 440,716 390,716H176C126,716 96,690 96,640Z") + R(82, 618, 402, 26);
    /* Der Hebel steht über den Beckenrand hinaus: So erreicht man ihn mit Abstand zum Becken */
    const HX = 440, dw = -34 + 36 * dreht, am = q => [HX + q * Math.cos(dw * Math.PI / 180), 576 + q * Math.sin(dw * Math.PI / 180)], griff = am(94);
    becken += S(`M${HX},618V566Q${HX},534 406,534H352Q322,534 322,566V574`, 34) + S(`M${HX},618V566Q${HX},534 406,534H352Q322,534 322,566V574`, 24, WEISS) + G(HX, 576, D("M0,-9H112V9H0Z", GRUEN) + K(0, 0, 15, GRUEN), dw) + (dreht > 0 && dreht < 1 ? strahlen(HX, 540, 50, 78, 3, -Math.PI * .8, -Math.PI * .4) : "");
    const strahl = laeuft > .02 ? D(`M${322 - 11 * laeuft},578V${622}H${322 + 11 * laeuft}V578Z`, WEISS) + S(`M322,${584 + (f * 7) % 18}v12`, 3.5) : f < ZU + 60 ? (() => { const t = (f - ZU - 12) % 22; return D(`M322,${584 + t * t * .12}q9,14 0,20q-9,-6 0,-20z`, WEISS, 3.5); })() : "";
    // Überlauf am rechten Rand, läuft hinunter in die Pfütze
    const o = laeuft, ue = o > .02 ? D(`M452,614C500,606 520,626 524,664V${Y + 4}q14,12 34,8V668C552,626 520,598 452,602Z`, WEISS) + S([0, 1, 2, 3, 4].map(i => `M${534 + 8 * (i % 2)},${Math.min(676 + (f * 11 + i * 44) % 200, Y - 34)}v26`).join(""), 3.5) + (o < 1 ? "" : S(`M500,${Y + 2}q8,-${14 + 5 * Math.sin(f)} 20,-14M582,${Y + 2}q-6,-${16 + 5 * Math.cos(f)} -18,-16`, 3.5)) : "";
    // Wer wischt: Mopp fährt hin und her, der Körper geht mit
    const ph = phase[Math.min(f, N - 1)], ruhe = M.weich((f - ZU - 50) / 14), sw = Math.sin(ph), mx = mische(1030 + 125 * sw, 1090, ruhe), X = 1330, eile = Math.min(f / ZU, 1) * (1 - ruhe);
    let a = { x: X, y: Y + 10, g, blick: 270, wer: "beanie", saat: 2, lehne: (13 - 9 * sw) * (1 - ruhe), kruemme: 10 * (1 - ruhe), huefte: [(-1.5 - 2.5 * sw * .5) * (1 - ruhe), (2.2 + .8 * Math.cos(ph)) * (1 - ruhe)], beine: [{ fuss: [X + 26, Y + 2] }, { fuss: [X - 34, Y + 12] }], seh: [.2, .8], ...(f < 60 ? { mund: "gerade" } : f < ZU + 34 ? { ...SCHWER, augen: f > 110 ? "kneifen" : "punkt" } : { mund: "klein" }) };
    const e = f >= ZU + 62; if (e) a = { ...spiel(f, a, [[ZU + 62, 10, { kopf: { neig: -5 }, seh: [.4, 0], ...STAUNT, lehne: 0, kruemme: 0, huefte: [0, 0] }]]), beine: a.beine };
    const s1 = M.stelle({ ...a, arme: RUHT }).schulter, top = [mische(s1[1][0] - 40, X - 56, .5) + 6 * sw, s1[1][1] - 66], lo = [mx, Y + 2], an = t => [mische(lo[0], top[0], t), mische(lo[1], top[1], t)];
    a.arme = [{ zu: an(.95), hand: "faust", haelt: true }, { zu: an(.66), hand: "faust", haelt: true }];
    const mopp = stange(lo, top, 11) + G(mx, Y + 2, [-3, -2, -1, 0, 1, 2, 3].map(i => { const z = -14 * Math.cos(ph) * (1 - ruhe) * (1 + .1 * Math.abs(i)); return D(`M${i * 13 - 8},-16Q${r1(i * 17 - 8 + z * .5)},4 ${r1(i * 21 - 9 + z)},22h18Q${r1(i * 17 + 9 + z * .5)},2 ${i * 13 + 8},-16Z`, WEISS, 3.5); }).join("") + R(-52, -30, 104, 18));
    a.ding = mopp;
    // Wer den Hahn zudreht: schlendert hinter der Pfütze vorbei
    let b = spiel(f, { x: 2060, y: Y - 40, g: 4.1, blick: 270, wer: "zoepfe", saat: 7, mund: "laecheln", arme: RUHT }, [[40, "geh", 642, { takt: 6.2, schritt: 21 }], [ZU - 12, 11, { arme: [{ winkel: [14, 24] }, { zu: griff, hand: "faust" }], lehne: 8, kopf: { neig: 4 }, seh: [0, .5] }], [ZU + 22, 14, { blick: 90, lehne: 0, arme: RUHT, kopf: { neig: 0 }, seh: [0, 0] }], [ZU + 44, 12, { arme: [{ winkel: [66, 40], hand: "daumen" }, {}], ...FROH }]]);
    const spritz = f < ZU + 30 ? [0, 1, 2].map(i => { const q = (ph / Math.PI + i * .33) % 1, r = cos => cos; const d = Math.cos(ph) > 0 ? 1 : -1; return eile > .25 ? G(mx + d * (70 + 90 * q), Y - 20 - (70 + 40 * i) * q * (1 - q) * 3, K(0, 0, 6 - 2 * q, WEISS, 3.5)) : ""; }).join("") : "";
    return boden(-60, 1980, Y) + becken + strahl + (f > 40 ? M.zeichne(b) : "") + pf + ue + spritz + M.zeichne(a) + (f > 70 && f < ZU + 40 ? schweiss(M.stelle(a).kopf, 15.5 * g, f, .9) : "") + wolkenlos();
  }) };
})();
function wolkenlos() { return R(860, 150, 300, 250) + S("M1010,150v250M860,275h300", 3.5) + R(840, 400, 340, 20) + R(1430, 170, 250, 14) + R(1450, 92, 54, 78) + D("M1530,170v-52h20v-22h22v22h20v52z") + R(1620, 104, 40, 66); }

/* ---- 584 Schnüre zwischen allen ------------------------------------------
   Sechs Häuser, fünfzehn Schnüre, und wer dazwischen steht, hängt fest. Dann führt je eine Schnur zu einem Pfosten. */
const p61schnuere = (() => {
  const H = [[250, 470, 0], [700, 300, 1], [1240, 300, 2], [1670, 470, 0], [1560, 860, 1], [360, 860, 2]];                       // Hausfuß, Bauart
  const haus1 = (x, y, art) => boden(x - 128, x + 128, y, 62) + G(x, y, art === 0 ? R(-84, -120, 168, 120) + V([[-104, -120], [0, -196], [104, -120]]) + R(-18, -66, 36, 66, RP) + R(-66, -88, 34, 34) + R(32, -88, 34, 34) : art === 1 ? R(-64, -170, 128, 170) + R(-76, -186, 152, 18) + [0, 1, 2, 3].map(i => R(-46 + 58 * (i % 2), -150 + 52 * (i >> 1), 34, 32, i === 2 ? RP : WEISS, 3.5)).join("") + R(-16, -40, 32, 40, RP) : R(-94, -98, 188, 98) + V([[-94, -98], [-94, -156], [-32, -98], [-32, -156], [30, -98], [30, -156], [94, -98]]) + R(-70, -66, 54, 66, RP) + R(12, -72, 58, 34, WEISS, 3.5)), A = H.map(([x, y, a], i) => [x + [58, 40, -40, -58, -48, 48][i], y - [152, 186, 128, 152, 186, 128][i]]);
  const paare = [[0, 1], [3, 4], [1, 2], [5, 4], [0, 3], [2, 5], [1, 4], [0, 4], [3, 5], [2, 4], [0, 2], [1, 5], [1, 3], [0, 5], [2, 3]], AB = paare.map((_, i) => Math.round(14 + 118 * (1 - (1 - i / 14) ** 1.45) * .82)), LOS = 142, PF = 160, NEU = 182;
  // Stellen, an denen die Schnüre an der Figur hängen bleiben, in Einheiten
  const HAKT = { 4: [0, 71], 5: [6, 46], 6: [-5, 52], 7: [2, 33], 8: [-3, 38], 11: [-9, 27], 12: [4, 60] };
  return { n: 262, ...eigen(f => {
    const X = 960, Y = 900, g = 4.1, frei = weg(f, LOS, 9), zahl = AB.filter(a => f >= a + 6).length;
    const eng = Math.min(zahl / 13, 1) * (f < LOS ? 1 : 0), zappelt = f > 118 && f < LOS ? Math.sin(f * .9) : 0;
    const gebunden = { arme: [{ winkel: [18, 118], hand: "offen" }, { winkel: [52, 104], hand: "offen" }], ...SORGE, kopf: { neig: 0 } };
    let p = spiel(f, { x: X, y: Y, g, blick: 0, wer: "locken", saat: 3, arme: RUHT, mund: "laecheln" }, [[16, 9, { seh: [-1, -.7] }], [26, 9, { seh: [1, -.2], mund: "klein" }], [40, 9, { arme: [{ winkel: [40, 60], hand: "offen" }, { winkel: [96, 40], hand: "offen" }], ...STAUNT, seh: [-.6, -.6] }], [62, 12, gebunden], [LOS - 4, 5, { augen: "kneifen", brauen: "tief", mund: "gepresst" }], [LOS + 3, 7, { arme: [{ winkel: [96, 20], hand: "offen" }, { winkel: [96, 20], hand: "offen" }], ...STAUNT }], [LOS + 14, 10, { arme: RUHT, augen: "punkt", brauen: "keine", mund: "ruhig" }], [PF + 4, 12, { blick: 0, seh: [1, -.4] }], [NEU + 6, 10, { seh: [.6, -1], mund: "laecheln" }], [NEU + 38, 12, { arme: [{ winkel: [12, 20] }, { winkel: [70, 34], hand: "offen" }], ...FROH, seh: [0, 0] }]]);
    const weicht = 210 * M.weich((f - LOS - 14) / 22); // zwei Schritte zur Seite, macht dem Pfosten Platz
    if (f > LOS + 14) { const w = spiel(f, { ...p, x: X, blick: 0 }, []); const t = anteil(f, LOS + 14, 22); if (t < 1) { const q = M.gang(f, { von: X, bis: X - 210, y: Y, ab: LOS + 14, g, takt: 5.5, schritt: 17, blick: 0 }); p = { ...p, x: q.x, beine: q.beine, huefte: q.huefte }; } else { p = { ...p, x: X - 210 }; p.beine = fussstand(X - 210, Y, g, 0); } }
    else if (eng > .5) { p.beine = [{ fuss: [X - 24, Y] }, { fuss: [X + 26 + 6 * zappelt, Y - 46 * M.weich((eng - .5) * 2)], winkel: 16 }]; p.lehne = 3 * zappelt; p.huefte = [.8 * zappelt, 0]; }
    let hinter = "", davor = "";
    paare.forEach(([a, b], i) => {
      const u = weg(f, AB[i], 7), zurueck = f < LOS ? 0 : Math.min(((f - LOS - i * .3) / 7) ** 2 * (f > LOS + i * .3 ? 1 : 0), 1); if (f < AB[i] || zurueck >= 1) return;
      const P = A[a], Q = A[b], h = HAKT[i], E = q => [mische(P[0], Q[0], q), mische(P[1], Q[1], q)], ende = u * (1 - zurueck), Z = E(ende);
      if (h && ende >= .99) { const m = [p.x + (h[0] + 1.2 * zappelt) * g, p.y - h[1] * g], bz = (P[0] < Q[0] ? 1 : -1) * 15 * g; hinter += S(`M${ecken([P])}L${ecken([[m[0] - bz, m[1] - 5]])}M${ecken([[m[0] + bz, m[1] + 5]])}L${ecken([Q])}`, 3.5); davor += S(`M${ecken([[m[0] - bz * 1.05, m[1] - 5]])}Q${ecken([[m[0], m[1] + 16]])} ${ecken([[m[0] + bz * 1.05, m[1] + 5]])}`, 5); }
      else { const d = f < LOS ? 24 * (1 - u) : 40 * zurueck, mi = E(ende / 2); hinter += S(`M${ecken([P])}Q${ecken([[mi[0], mi[1] + d + 14]])} ${ecken([Z])}`, 3.5) + (ende < .99 ? K(Z[0], Z[1], 7, INK, 0) : ""); }
    });
    // Pfosten: wächst neben der Figur, je Haus eine Schnur
    const wuchs = f < PF ? 0 : weg(f, PF, 14) + .05 * feder(f, PF + 10, 12), kopfY = Y - 560 * wuchs, pf = wuchs > 0 ? R(X - 15, kopfY, 30, Y - kopfY) + R(X - 40, kopfY - 34, 80, 50, GRUEN) + R(X - 46, Y - 26, 92, 30) : "";
    let neu_ = ""; A.forEach((P, i) => { const u = weg(f, NEU + i * 6, 9); if (u <= 0) return; const Q = [X + (P[0] < X ? -40 : 40), Y - 560 - 10], Z = [mische(P[0], Q[0], u), mische(P[1], Q[1], u)]; neu_ += S(`M${ecken([P])}Q${ecken([[(P[0] + Z[0]) / 2, (P[1] + Z[1]) / 2 + 26]])} ${ecken([Z])}`, 5) + (u >= 1 ? K(Q[0], Q[1], 8, INK, 0) + treffer(f, NEU + i * 6 + 9, Q[0], Q[1], 14, 34, 3, P[0] < X ? 2.5 : -.6, P[0] < X ? 3.8 : .6) : ""); });
    return H.slice(0, 4).map(h => haus1(...h)).join("") + boden(640, 1280, Y, 90) + H.slice(4).map(h => haus1(...h)).join("") + A.map(q => K(q[0], q[1], 8)).join("") + hinter + neu_ + pf + M.zeichne(p) + davor + (f > 118 && f < LOS ? schweiss(M.stelle(p).kopf, 15.5 * g, f, .8) : "");
  }) };
})();

/* ---- 885 Wörterbuch in der Mitte ----------------------------------------
   Verwandt mit 584: vier Häuser, in der Mitte ein aufgeschlagenes Wörterbuch, von jedem Haus genau ein Kabel. Danach pflegt es jemand: abstauben, ein Wort eintragen, wieder abstauben. */
const p61woerterbuch = (() => {
  const H = [[300, 420, 0], [1620, 420, 1], [1600, 850, 2], [320, 850, 0]], X = 960, PY = 640, KB = 24;
  const bau = (x, y, art) => boden(x - 150, x + 150, y, 66) + G(x, y, art === 0 ? R(-84, -120, 168, 120) + V([[-104, -120], [0, -196], [104, -120]]) + R(-18, -66, 36, 66, RP) + R(-66, -88, 34, 34) + R(32, -88, 34, 34) : art === 1 ? R(-64, -170, 128, 170) + R(-76, -186, 152, 18) + [0, 1, 2, 3].map(i => R(-46 + 58 * (i % 2), -150 + 52 * (i >> 1), 34, 32, i === 2 ? RP : WEISS, 3.5)).join("") + R(-16, -40, 32, 40, RP) : R(-94, -98, 188, 98) + V([[-94, -98], [-94, -156], [-32, -98], [-32, -156], [30, -98], [30, -156], [94, -98]]) + R(-70, -66, 54, 66, RP) + R(12, -72, 58, 34, WEISS, 3.5));
  const AUS = H.map(([x, y]) => [x + (x < X ? 128 : -128), y - 34]), EIN = [[-206, -44], [206, -44], [206, -14], [-206, -14]].map(([x, y]) => [X + x, PY + y]);
  // Aufgeschlagenes Buch von vorn, leicht von oben; u: wie weit das Blatt in der Mitte umgeschlagen ist
  const seite = s => D(`M0,-6Q${s * 90},-52 ${s * 190},-34V${-34 - 126}Q${s * 90},${-52 - 126} 0,${-6 - 126}Z`), zeilen = (s, n = 5) => S([...Array(n)].map((_, i) => `M${s * 28},${-122 + 21 * i}Q${s * 90},${-157 + 21 * i} ${s * (i % 2 ? 150 : 168)},${-150 + 21 * i}`).join(""), 3.5);
  const buch = (u, wort) => D("M-206,0V-150H206V0Z", INK) + seite(-1) + seite(1) + zeilen(-1) + zeilen(1, 4) + (wort > 0 ? S("M" + zug_(wort).map(q => ecken([q])).join("L"), 7) : "") + (u > 0 && u < 1 ? (() => { const c = Math.cos(Math.PI * u), h = Math.sin(Math.PI * u) * 60; return D(`M0,-6Q${90 * c},${-52 - h} ${190 * c},${-34 - h}V${-160 - h}Q${90 * c},${-178 - h} 0,-132Z`); })() : "") + D("M-20,-136V-4L-8,18L4,-4V-134Q-8,-128 -20,-136Z", GRUEN, 5);
  // Das neue Wort: ein kurzer Schriftzug unten auf der rechten Seite
  const punkt_ = t => [34 + 104 * t, -44 - 20 * t - 12 * Math.abs(Math.sin(t * Math.PI * 4.5))], zug_ = t => [...Array(Math.ceil(30 * t) + 1)].map((_, i) => punkt_(Math.min(i / 30, t)));
  const wedel = (h, w) => G(h[0], h[1], stange([-20, 0], [84, 0], 10) + D("M80,-10Q96,-40 118,-28Q140,-46 152,-22Q180,-20 172,4Q182,28 154,28Q138,48 118,30Q94,40 80,10Z", WEISS, 5) + S("M100,-12l14,10M124,-16l10,14M112,14l14,-6M146,4l12,6", 3.5), w);
  return { n: 276, ...eigen(f => {
    // Buch fällt aufs Pult und schlägt auf, dann stecken sich die Kabel ein
    const LANDET = 26, KA = 44, g = 4.1, FX = 1300, FY = 948, u0 = fall(f, 8, LANDET - 8), y = mische(-160, PY, u0), auf = weg(f, LANDET + 2, 10), WEDEL = [[128, 162], [226, 256]], SCHREIBT = [178, 208];
    let s = H.slice(0, 2).map(h => bau(...h)).join("") + boden(640, 1390, 966, 200) + H.slice(2).map(h => bau(...h)).join("");
    let kabel_ = ""; AUS.forEach((a, i) => { const u = weg(f, KA + i * 14, 12), e = EIN[i]; if (u <= 0) { kabel_ += K(a[0], a[1], 9, INK, 0); return; } const z = [mische(a[0], e[0], u), mische(a[1], e[1], u)], r = a[0] < X ? 1 : -1, d = `M${ecken([a])}C${ecken([[a[0] + r * 170 * u, a[1] + 70 * u]])} ${ecken([[z[0] - r * 150 * u, z[1] + 40 * u]])} ${ecken([z])}`; kabel_ += S(d, 14) + `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="5"/>` + G(z[0], z[1], R(r > 0 ? -34 : 0, -13, 34, 26, INK, 4) + (u < 1 ? S(`M${r * 2},-6h${r * 14}M${r * 2},6h${r * 14}`, 5) : "")) + treffer(f, KA + i * 14 + 12, e[0] - r * 14, e[1], 22, 50, 3, r > 0 ? 2.4 : -.7, r > 0 ? 3.9 : .7); });
    const pult = V([[X - 60, PY + 22], [X + 60, PY + 22], [X + 92, 850], [X - 92, 850]]) + R(X - 122, 850, 244, 26) + V([[X - 228, PY], [X + 228, PY], [X + 214, PY + 26], [X - 214, PY + 26]]);
    const blaettert = f >= LANDET + 14 && f < 100 ? ((f - LANDET - 14) % 46) / 14 : 0, wort = weg(f, SCHREIBT[0], SCHREIBT[1] - SCHREIBT[0]);
    const zu = D(`M-110,0V-46H110V0Z`, INK) + R(-104, -38, 208, 28) + S("M-104,-24H104", 3.5), b = G(X, y, auf < .5 ? `<g transform="scale(${r1(1 + auf)} 1)">${zu}</g>` : buch(blaettert < 1 ? blaettert : 0, wort));
    s += kabel_ + pult + b + (f === LANDET || f > LANDET && f < LANDET + 5 ? treffer(f, LANDET, X, PY, 130, 170, 6, Math.PI * .98, Math.PI * 2.02) : "");
    // Pflege: Eine Person wartet neben dem Pult, bis alle Kabel stecken
    const st = WEDEL.find(q => f >= q[0] && f < q[1]), swing = st ? Math.sin((f - st[0]) * .55) : 0, traegt = [{ winkel: [30, 96], hand: "faust" }, { winkel: [12, 14] }], uber = q => ({ zu: [FX - 27 * g + 40 * q, FY - 66 * g - 12 * Math.abs(q)], hand: "faust" });
    const stift = [X + punkt_(wort)[0], PY + punkt_(wort)[1]], schreibt = f >= SCHREIBT[0] - 8 && f < SCHREIBT[1] + 6;
    let p = spiel(f, { x: FX, y: FY, g, blick: 270, wer: "zopf", saat: 4, mund: "ruhig", arme: traegt, seh: [.4, -.6] }, [[LANDET, 5, { ...STAUNT, lehne: -7 }], [LANDET + 16, 10, { lehne: 0, augen: "punkt", brauen: "keine", mund: "laecheln", seh: [.4, 0] }], [WEDEL[0][0] - 8, 8, { arme: [uber(0), {}], lehne: 9 }], [WEDEL[0][1], 8, { arme: [{ winkel: [8, 14] }, {}], lehne: 0 }], [SCHREIBT[0] - 8, 8, { lehne: 12, seh: [0, .7], arme: [{ zu: [X + 34 + 104, PY - 44 + 62], hand: "faust" }, {}] }], [SCHREIBT[1] + 6, 9, { lehne: 0, seh: [0, 0], arme: [{ winkel: [30, 60], hand: "faust" }, {}] }], [WEDEL[1][0] - 9, 8, { arme: [uber(0), {}], lehne: 9 }], [WEDEL[1][1], 10, { arme: [traegt[0], { winkel: [14, 100], hand: "faust" }], lehne: 0, blick: 315, ...FROH, brauen: "keine" }]]);
    if (st) p = { ...p, arme: [uber(swing * Math.min((f - st[0]) / 6, 1, (st[1] - f) / 5)), p.arme[1]] };
    if (schreibt && f >= SCHREIBT[0]) p = { ...p, arme: [{ zu: [stift[0] + 104, stift[1] + 62], hand: "faust" }, p.arme[1]] };
    const h = haende(p)[0], hatStift = f >= WEDEL[0][1] + 5 && f < WEDEL[1][0] - 6, w = st ? 180 + 24 + 20 * swing : f < WEDEL[0][0] - 8 || f >= WEDEL[1][1] ? 250 : 200;
    p.ding = hatStift ? G(h[0], h[1], stange([36, 22], [-86, -51], 10) + V([[-88, -45], [-104, -62], [-81, -57]], INK, 3)) : wedel(h, w);
    // Staub: kleine Wolken steigen vom Buch auf
    const staub = st ? [0, 1, 2, 3].map(i => { const q = ((f - st[0]) - i * 6) % 24 / 24; return q > 0 ? NATUR.wolke(X - 90 + i * 62, PY - 170 - 90 * q, 34 + 40 * q, { form: i % 3, strich: 3.5 }) : ""; }).join("") : "";
    return s + staub + M.zeichne(p);
  }) };
})();

/* ---- 585 Alles unterstrichen --------------------------------------------
   Erst ein Wort, dann noch eines, am Ende die ganze Seite. Der Radiergummi lässt einen einzigen Strich übrig. */
const p61strich = (() => {
  const zeilen = [[150, 96, 210, 130, 180, 120], [220, 120, 170, 260, 130], [110, 240, 150, 110, 200, 90], [180, 150, 250, 120, 190], [130, 210, 100, 190, 140, 130], [240, 130, 180, 160]], X0 = 420, Y0 = 236, ZA = 112, woerter = [];
  zeilen.forEach((z, r) => { let x = X0; for (const b of z) { woerter.push({ x, y: Y0 + r * ZA, b, r }); x += b + 34; } });
  const BLEIBT = woerter.findIndex(w => w.r === 3) + 2, ERST = woerter.findIndex(w => w.r === 1) + 2;
  // Reihenfolge: zwei Wörter mit Bedacht, dann Zeile für Zeile, immer schneller
  const folge_ = [BLEIBT, ERST, ...woerter.map((_, i) => i).filter(i => i !== BLEIBT && i !== ERST)], AB = []; let t = 12;
  folge_.forEach((w, i) => { AB[w] = [t, i < 2 ? 12 : Math.max(4.6 - i * .2, 1.7)]; t += i < 2 ? 24 : Math.max(4.8 - i * .2, 1.8); });
  const VOLL = Math.round(t), GUMMI = VOLL + 24, REIHE = 12, FERTIG = GUMMI + 6 * REIHE, N = FERTIG + 44;
  const hand = (() => { const h = handZeichnen({ haltung: "stift", ansicht: "seite", dreh: -86, g: .66, strich: 6, arm: 2400, vor: ["daumen"] }), { x, y, winkel } = h.stift, w = winkel * Math.PI / 180, v = 118;
    return `<g transform="translate(${r1(-x + v * Math.cos(w))} ${r1(-y + v * Math.sin(w))})">${h.ganz}<g transform="translate(${r1(x - v * Math.cos(w))} ${r1(y - v * Math.sin(w))}) rotate(${winkel})">${V([[0, 0], [40, -15], [390, -15], [390, 15], [40, 15]])}<polygon points="0,0 17,-6 17,6"/>${S("M40,-15V15M364,-15V15", 3.5)}</g>${h.vorn}</g>`; })();
  const wischt = (() => { const h = handZeichnen({ haltung: "greift", ansicht: "seite", dreh: -96, g: .66, strich: 6, arm: 2400, vor: ["daumen"] }), z = h.p.zeigefinger || [h.p.griff[0], h.p.griff[1]], d = h.p.daumen || z, m = [(z[0] + d[0]) / 2, (z[1] + d[1]) / 2]; return `<g transform="translate(${r1(-m[0])} ${r1(-m[1] - 34)})">${h.ganz}${G(m[0], m[1] + 6, V([[-46, -40], [46, -40], [46, 40], [-46, 40]]) + V([[-46, 12], [46, 12], [46, 40], [-46, 40]], RP, 3.5), -8)}${h.vorn}</g>`; })();
  // Weg des Radiergummis: Zeile für Zeile im Bogen hin und zurück
  const gummi = f => { const q = Math.min(Math.max((f - GUMMI) / REIHE, 0), 5.999), r = Math.floor(q), u = q - r, v = r % 2 ? 1 - u : u; return [mische(X0 - 10, X0 + 1090, haus(v) * .3 + v * .7), Y0 + r * ZA - 14 + 26 * Math.sin((f - GUMMI) * 1.3), r, v]; };
  return { n: N, ...eigen(f => {
    let s = R(330, 60, 1260, 990, WEISS) + S("M1470,60v120h120", 3.5) + V([[1470, 60], [1590, 180], [1470, 180]], PAPIER) + S(`M${X0},128h420`, 5);
    let spitze = null, gezogen = 0; const [gx, gy, gr, gv] = gummi(f);
    woerter.forEach((w, i) => {
      const [ab, n] = AB[i], u = i === BLEIBT || i === ERST ? weg(f, ab, n) : anteil(f, ab, n), yy = w.y + 26;
      s += R(w.x, w.y - 26, w.b, 26, RP, 3.5);
      if (u <= 0) return; const weg_ = i !== BLEIBT && f >= GUMMI && (gr > w.r || gr === w.r && (w.r % 2 ? gx < w.x + w.b * .5 : gx > w.x + w.b * .5)); if (weg_) return;
      const gr_ = i === BLEIBT ? weg(f, FERTIG + 2, 12) : 0; s += gr_ > 0 ? R(w.x - 6, yy - 6 - 4 * gr_, w.b + 12, 8 + 12 * gr_, GRUEN) : S(`M${w.x - 4},${yy + 2 * Math.sin(i)}Q${w.x + w.b * .5 * u},${yy + 6 * Math.sin(i * 2.3)} ${r1(w.x + (w.b + 4) * u)},${yy - 2 * Math.sin(i * 1.3)}`, 9);
      if (f < ab + n) spitze = [w.x + w.b * u, yy]; gezogen = Math.max(gezogen, ab);
    });
    // Stift zwischen den Wörtern
    if (f < VOLL + 22) {
      let q = spitze; if (!q) { const l = folge_.map(i => ({ i, ab: AB[i][0], bis: AB[i][0] + AB[i][1] })), da = l.filter(e => e.bis <= f).pop(), na = l.find(e => e.ab > f), von = da ? [woerter[da.i].x + woerter[da.i].b, woerter[da.i].y + 26] : [1500, 900], nach = na ? [woerter[na.i].x, woerter[na.i].y + 26] : [1900, 1300], a = da ? da.bis : 0, b = na ? na.ab : VOLL + 20, u = M.weich((f - a) / Math.max(b - a, 1)); q = [mische(von[0], nach[0], u), mische(von[1], nach[1], u) - 40 * Math.sin(Math.PI * u) * Math.min((b - a) / 10, 1)]; }
      s += G(q[0], q[1], hand);
    } else if (f >= VOLL + 18) {
      const rein = M.weich((f - VOLL - 14) / (GUMMI - VOLL - 14)), raus = M.weich((f - FERTIG) / 18);
      if (f >= GUMMI) for (let i = 0; i < 22; i++) { const ab = GUMMI + i * 3.4; if (f < ab || f > ab + 26) continue; const o = gummi(ab), z = f - ab, x = o[0] + (zufall(i) - .5) * 90 + (zufall(i + 40) - .5) * 5 * z, y = o[1] + 20 + z * z * .5 - 3 * z; s += G(x, y, S("M-9,0q9,-7 18,2", 5), z * 20 * (zufall(i + 9) - .5)); }
      if (raus < 1) s += G(mische(mische(2000, gx, rein), 2100, raus), mische(mische(1300, gy, rein), 1350, raus), wischt);
    }
    return s;
  }) };
})();

/* ---- 586 Der unsichtbare Balken ------------------------------------------
   Im Flur ducken sich alle an derselben Stelle. Wer neu ist, läuft dagegen, und erst jetzt sieht man den Balken. */
const ducken = (q, d) => ({ ...q, lehne: (q.lehne || 0) + 25 * d, kruemme: 30 * d, huefte: [(q.huefte ? q.huefte[0] : 0) - 4 * d, (q.huefte ? q.huefte[1] : 0) + 6 * d], kopf: { neig: -14 * d } });
const p61balken = { n: 258, ...eigen(f => {
  const Y = 890, g = 4.4, BX = 1010, BU = Y - 90 * g, STOSS = 137;
  let s = boden(-60, 1980, Y);
  const TB = Y - 68, tuer = x => R(x, TB - 520, 232, 520) + R(x + 16, TB - 504, 200, 504) + R(x + 46, TB - 460, 140, 130, RP, 3.5) + K(x + 192, TB - 232, 11); // TB: Kante zwischen Wand und Boden
  s += tuer(200) + tuer(1530) + R(560, 330, 230, 170) + S("M560,500L640,410L690,456L724,424L790,500", 3.5) + K(742, 376, 16, WEISS, 3.5) + R(1236, 330, 150, 200) + S("M1262,372h98M1262,404h98M1262,436h60", 3.5);
  const bogen = x => { const d = Math.abs(x + 12 - (BX - 60)) / 175; return d >= 1 ? 0 : M.weich(1 - d) ** .7; };
  // Zwei Eingeweihte, die Bewegung sitzt
  const eins = M.gang(f, { von: 420, bis: 2110, y: Y, ab: -16, g, takt: 7, schritt: 21 }), P1 = { ...ducken({ ...eins, g }, bogen(eins.x)), wer: "bob", mund: "ruhig", lid: M.lid(f, 3) };
  if (f < 132) s += M.zeichne(P1);
  const zwei = M.gang(f, { von: -190, bis: 1500, y: Y, ab: 0, g, takt: 7, schritt: 21 });
  let P2 = { ...ducken({ ...zwei, g }, bogen(zwei.x)), wer: "tolle", mund: "ruhig", lid: M.lid(f, 5) };
  const D2 = zwei.dauer, S2 = { x: 1500, y: Y, g, blick: 90, wer: "tolle", saat: 5, mund: "ruhig", arme: RUHT, lehne: 0, kruemme: 0, huefte: [0, 0], kopf: { neig: 0 } };
  if (f >= D2) P2 = spiel(f, S2, [[D2 + 1, 14, { blick: 270, ...STAUNT }], [184, 10, { augen: "punkt", brauen: "keine", mund: "ruhig", arme: [{ winkel: [24, 94], hand: "offen" }, { winkel: [24, 94], hand: "offen" }], kopf: { neig: -4 } }], [200, 9, { arme: RUHT, kopf: { neig: 0 } }], [212, 11, { lehne: 24, kruemme: 28, huefte: [4, 6], kopf: { neig: -12 }, arme: [{ winkel: [-10, 20] }, { winkel: [-22, 20] }], mund: "laecheln" }], [232, 11, { lehne: 0, kruemme: 0, huefte: [0, 0], kopf: { neig: 0 }, arme: RUHT }]]);
  if (f > 10) s += M.zeichne(P2);
  // Die Neue: gut gelaunt, aufrecht, Karton unter dem Arm
  const drei = M.gang(f, { von: -330, bis: 1300, y: Y, ab: 28, g, takt: 7, schritt: 21 }), X3 = BX - 60 - 17.5 * g, trifft = f >= STOSS;
  const xs = M.gang(STOSS, { von: -330, bis: 1300, y: Y, ab: 28, g, takt: 7, schritt: 21 });
  let P3 = { ...drei, g, wer: "afro", mund: "froh", kopf: { neig: -4 }, lid: 0 };
  if (trifft) {
    const F = { ...xs, g, wer: "afro", kopf: { neig: -4 }, mund: "froh" }, x0 = xs.x, sitzt = { huefte: [-15, 21.5], lehne: -10, beine: [{ fuss: [x0 + 12 * g, Y + 2], winkel: -26 }, { fuss: [x0 + 8 * g, Y - 12], winkel: -20 }] };
    P3 = spiel(f, { ...F, blick: 90 }, [[STOSS, 5, { kopf: { neig: -30 }, lehne: -16, augen: "kneifen", mund: "warnen", brauen: "tief", arme: [{ winkel: [70, 20], hand: "offen" }, { winkel: [90, 20], hand: "offen" }], beine: [{ fuss: [x0 + 12 * g, Y - 34], winkel: -24 }, { fuss: [x0 - 6 * g, Y - 12] }] }], [STOSS + 5, 11, { ...sitzt, kopf: { neig: -6 }, arme: [{ winkel: [-46, 6], hand: "offen" }, { winkel: [-30, 10], hand: "offen" }] }], [STOSS + 24, 11, { arme: [{ winkel: [-46, 6], hand: "offen" }, { winkel: [118, 112], hand: "offen" }], augen: "halb", brauen: "keine", mund: "schief", lehne: -6 }], [STOSS + 48, 10, { augen: "gross", brauen: "hoch", mund: "klein", seh: [.6, -.8], kopf: { neig: -16 } }], [216, 10, { seh: [1, 0], kopf: { neig: -2 } }]]);
  }
  if (f >= 28) s += M.zeichne(P3);
  if (trifft) {
    const w = 5 * feder(f, STOSS, 9), v = Math.min((f - STOSS) / 3, 1);
    s += G(BX, BU - 60, `<g stroke-dasharray="22 15">` + `<rect x="-60" y="-60" width="120" height="120" fill="${GRUEN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>` + `<g fill="none" stroke="${INK}" stroke-width="3.5" stroke-dasharray="14 10"><circle r="42"/><circle r="26"/><circle r="10"/></g>`, w, .7 + .3 * v);
    s += treffer(f, STOSS, BX - 64, BU - 6, 20, 74, 7, Math.PI * .6, Math.PI * 1.7);
    if (f > STOSS + 14 && f < 214) { const k = M.stelle(P3).kopf; for (let i = 0; i < 3; i++) { const a = f * .15 + i * PI2 / 3, x = k[0] + 104 * Math.cos(a), y = k[1] - 108 + 22 * Math.sin(a), n = [...Array(10)].map((_, j) => { const r = j % 2 ? 8 : 19, b = -Math.PI / 2 + j * Math.PI / 5; return [x + r * Math.cos(b), y + r * Math.sin(b)]; }); s += V(n, WEISS, 3.5); } }
  }
  return s;
}) };

/* ---- 587 Die gepflegte Liste ---------------------------------------------
   Sie wird entstaubt, bekommt eine Schleife und Licht. Dahinter wachsen die Aufgaben, bis alles kippt. */
const p61liste = (() => {
  const SP = [[1130, 190], [1330, 176], [1520, 184], [1712, 170]], KA = []; let nr = 0;                                             // Säulen: Mitte, Breite
  const hoch = [0, 0, 0, 0], reihe = [2, 1, 3, 0, 2, 0, 3, 1, 0, 2, 1, 3, 0, 1, 2, 0, 3, 1, 0, 2, 0]; reihe.forEach((c, i) => { const h = 104 + 34 * zufall(i * 3 + 1), b = SP[c][1] - 26 * zufall(i + 7); KA.push({ c, x: SP[c][0] + 14 * (zufall(i * 5) - .5), b, h, y: hoch[c], ab: Math.round(12 + 142 * (1 - (1 - i / 20) ** 1.35)), nr: nr++ }); hoch[c] += h; });
  return { n: 262, ...eigen(f => {
    const Y = 890, g = 4.3, KIPPT = 172, HAELT = 190;
    const w = f < KIPPT ? -1.2 * Math.max(feder(f, 150, 10), 0) - 2.5 * weg(f, 158, 10) : f < HAELT ? mische(-2.5, -23, ((f - KIPPT) / (HAELT - KIPPT)) ** 2) : -23 - 2 * feder(f, HAELT, 14) - 1.2 * Math.sin((f - HAELT) * .16) * Math.min((f - HAELT) / 20, 1);
    const RX = 830, RY = Y - 116, RB = 380, RH = 520, a = w * Math.PI / 180, P = (x, y) => [RX + x * Math.cos(a) - y * Math.sin(a), RY + x * Math.sin(a) + y * Math.cos(a)];
    // Kisten: jede eine offene Aufgabe; die Säule hinter der Liste schiebt am Ende
    const schub = f < KIPPT ? 0 : Math.min((f - KIPPT) / (HAELT - KIPPT), 1) ** 2;
    const kiste = k => { if (f < k.ab) return ""; const u = fall(f, k.ab, 11), y = Y - 8 - k.y - 900 * (1 - u), kipp = k.c === 0 ? schub * k.y / 760 : 0;
      return G(k.x - 330 * kipp, y + 40 * kipp, R(-k.b / 2, -k.h, k.b, k.h) + S(`M${r1(-k.b / 2)},${r1(-k.h + 24)}h${r1(k.b)}`, 3.5) + R(-k.b / 2 + 18, -k.h + 42, 34, 34) + S(`M${r1(-k.b / 2 + 68)},${r1(-k.h + 58)}h${r1(k.b - 92)}`, 5), (k.c === 0 ? -26 * kipp : 0) + (f > 120 && f < KIPPT ? .8 * Math.sin(f * .5 + k.nr) * (k.y / 700) : 0)); };
    let s = boden(130, 1850, Y);
    s += KA.map(kiste).join("");
    // Staffelei und gerahmte Liste
    const LX = RX + RB / 2, licht = weg(f, 104, 6), rahmen = R(0, -RH, RB, RH) + R(26, -RH + 26, RB - 52, RH - 52, WEISS, 3.5) + [0, 1, 2, 3, 4].map(i => R(58, -RH + 66 + i * 82, 38, 38) + S(`M120,${-RH + 86 + i * 82}h${[190, 150, 200, 130, 170][i]}`, 5)).join("");
    const glanz = f > 34 && f < 50 || f > 110 && f < 126 ? S("M282,-470l54,-28M296,-440l56,-30", 5) : "", schleife = weg(f, 74, 8) > 0 ? G(8, -218, D("M-10,14L-34,92L-10,80L4,100L14,18Z", GRUEN) + D("M10,14L40,88L16,80L0,98L-4,18Z", GRUEN) + [...Array(8)].map((_, i) => { const q = i * Math.PI / 4; return K(26 * Math.cos(q), 26 * Math.sin(q), 14, GRUEN); }).join("") + K(0, 0, 21, WEISS), 0, .3 + .7 * weg(f, 74, 8)) : "";
    const lampe = f >= 92 ? G(RB / 2, -RH, S("M0,0V-40Q0,-62 24,-62H40", 10) + D("M-74,-58H74L56,-92H-56Z") + (licht > 0 && f < KIPPT + 6 ? S("M-60,-44L-92,-8M-20,-44L-30,-8M20,-44L30,-8M60,-44L92,-8", 3.5) : ""), 0, Math.max(weg(f, 92, 9), .01)) : "";
    s += stange([LX - 40, RY - 470], [LX - 150, Y + 14], 14) + stange([LX + 40, RY - 470], [LX + 150, Y + 14], 14) + R(LX - 190, RY, 380, 18) + G(RX, RY, lampe + rahmen + glanz + schleife, w);
    // Wer pflegt
    const X = 700, wedel = Math.sin(f * .55), an = f < 58, ort = P(-6, -RH + 150 + 60 * Math.sin(f * .2));
    let p = spiel(f, { x: X, y: Y + 6, g, blick: 90, wer: "knoten", saat: 4, mund: "laecheln", arme: [{ winkel: [96, 26], hand: "faust" }, {}] }, [[56, 10, { arme: [{ winkel: [20, 40] }, { winkel: [20, 40] }] }], [66, 8, { arme: [{ zu: P(6, -206), hand: "offen" }, { zu: P(2, -232), hand: "offen" }], lehne: 7, kopf: { neig: -2 }, seh: [.3, -.4] }], [84, 8, { lehne: 0, arme: [{ winkel: [110, 40], hand: "offen" }, { winkel: [124, 30], hand: "offen" }] }], [92, 8, { arme: [{ winkel: [138, 14], hand: "offen" }, { winkel: [146, 10], hand: "offen" }], kopf: { neig: -12 }, seh: [.3, -1] }], [112, 12, { blick: 45, arme: [{ winkel: [38, 104], hand: "offen" }, { winkel: [38, 104], hand: "offen" }], ...FROH, kopf: { neig: 3 } }], [146, 9, { augen: "punkt", mund: "ruhig" }], [160, 9, { blick: 90, arme: RUHT, ...STAUNT, kopf: { neig: -10 }, seh: [.5, -.6] }]]);
    if (an) { p.arme = [{ winkel: [92 + 16 * wedel, 30 - 14 * wedel], hand: "faust", haelt: true }, { winkel: [10, 30] }]; const h = haende(p)[0]; const r = (28 + 24 * wedel) * Math.PI / 180, e = [h[0] + 120 * Math.cos(r), h[1] - 120 * Math.sin(r)]; p.ding = stange([h[0] - 26 * Math.cos(r), h[1] + 26 * Math.sin(r)], e, 10) + [...Array(9)].map((_, i) => { const q = -r + (i - 4) * .3, l = 66 + 6 * Math.sin(i * 2 + f * .6); return D(`M${ecken([e])}Q${ecken([[e[0] + l * .7 * Math.cos(q - .16), e[1] + l * .7 * Math.sin(q - .16)]])} ${ecken([[e[0] + l * Math.cos(q), e[1] + l * Math.sin(q)]])}Q${ecken([[e[0] + l * .7 * Math.cos(q + .16), e[1] + l * .7 * Math.sin(q + .16)]])} ${ecken([e])}Z`, WEISS, 3.5); }).join(""); }
    if (f >= KIPPT) { const t = M.weich((f - KIPPT) / 12), las = f >= HAELT ? 1 : t; const tr = i => M.weich((f - KIPPT - i * 6) / 9), hb = i => 30 * Math.sin(Math.PI * tr(i)), q = { ...p, x: X - 60 * t, blick: 90, lehne: -6 * las + 10 * weg(f, HAELT, 9), huefte: [-2 * las, 5 * las * (f >= HAELT ? 1 : .4)], beine: [{ fuss: [X + 14 - 22 * tr(1), Y + 6 - hb(1)] }, { fuss: [X - 14 - 122 * tr(0), Y - 6 - hb(0)], winkel: 10 * tr(0) }], augen: f < HAELT ? "gross" : "kneifen", brauen: f < HAELT ? "hoch" : "tief", mund: f < HAELT ? "staunen" : "gepresst", kopf: { neig: 6 * las }, seh: [.3, -.3], lid: 0 }; const h1 = P(0, -290), h2 = P(0, -350); q.arme = [{ von: p.arme[0], nach: { zu: h1, hand: "offen" }, t }, { von: p.arme[1], nach: { zu: h2, hand: "offen" }, t }]; p = q; }
    s += M.zeichne(p);
    if (an) s += [0, 1, 2, 3].map(i => { const q = (f * .05 + i * .25) % 1; return f > 6 ? K(RX - 10 - 60 * q * (1 + i % 2), RY - RH + 170 + 50 * Math.sin(i * 2) + 90 * q * q, 7 * (1 - q) + 2, WEISS, 3.5) : ""; }).join("");
    if (f > HAELT) s += schweiss(M.stelle(p).kopf, 15.5 * g, f, .9);
    return s + KA.filter(k => k.nr < 20).map(k => f >= k.ab + 11 && f < k.ab + 15 && k.nr % 3 === 0 ? strahlen(k.x, Y - 8 - k.y, k.b / 2 + 10, k.b / 2 + 40, 2, 0, Math.PI) : "").join("");
  }) };
})();


/* ---- 588 Organigramm läuft über ------------------------------------------
   Kästchen für Kästchen wächst die Zeichnung vom Blatt auf die Wand, über die Decke zurück und endet auf der eigenen Nase. */
const p61organigramm = (() => {
  const g = 4.6, Y = 900, FX = 570, NASE = [FX, Y - 83 * g];
  // [x, y, hängt an]: 0 bis 5 auf dem Blatt, dann über den Rand
  const K_ = [[930, 330], [800, 460, 0], [1060, 460, 0], [800, 590, 1], [960, 590, 1], [1130, 590, 2], [1330, 500, 5], [1330, 660, 5], [1530, 420, 6], [1530, 560, 6], [1530, 700, 7], [1740, 340, 8], [1740, 480, 8], [1740, 630, 10], [1700, 190, 11], [1500, 270, 14], [1480, 120, 14], [1270, 200, 16], [1270, 80, 16], [1050, 130, 17], [830, 90, 19], [830, 200, 19], [620, 130, 20], [400, 90, 22], [400, 210, 22], [220, 150, 23], [190, 300, 24], [190, 450, 26]];
  const AB = K_.map((_, i) => i < 3 ? 6 + i * 17 : Math.round(40 + 13 + 128 * (1 - (1 - (i - 3) / 25) ** 1.5) * .92)), ENDE = Math.max(...AB) + 12, bk = 118, bh = 64;
  const linie_ = (a, b) => { const [ax, ay] = a, [bx, by] = b; return Math.abs(bx - ax) > 130 ? [[ax + Math.sign(bx - ax) * bk / 2, ay], [(ax + bx) / 2, ay], [(ax + bx) / 2, by], [bx - Math.sign(bx - ax) * bk / 2, by]] : [[ax, ay + Math.sign(by - ay) * bh / 2], [ax, (ay + by) / 2], [bx, (ay + by) / 2], [bx, by - Math.sign(by - ay) * bh / 2]]; };
  const teilweg = (p, u) => { const l = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), ges = l.reduce((a, b) => a + b, 0); let r = ges * u; const o = [p[0]]; for (let i = 0; i < l.length; i++) { if (r >= l[i]) { o.push(p[i + 1]); r -= l[i]; } else { const t = l[i] ? r / l[i] : 0; o.push([mische(p[i][0], p[i + 1][0], t), mische(p[i][1], p[i + 1][1], t)]); break; } } return o; };
  const kasten_ = (x, y, u, i, fuell = WEISS) => G(x, y, R(-bk / 2, -bh / 2, bk, bh, fuell) + (i % 3 ? S("M-34,-8h68M-34,12h40", 3.5) : K(-32, 0, 12, WEISS, 3.5) + S("M-6,-6h42M-6,12h28", 3.5)), 0, .4 + .6 * u);
  // Weg des Stifts über die ersten sechs Kästchen: Linie entlang, dann einmal quer durch das Kästchen
  const KEY = []; K_.slice(0, 6).forEach(([x, y, von], i) => { const n = i < 3 ? 12 : 8 - i * .22, l = von === undefined ? [[x - bk / 2, y]] : linie_(K_[von], [x, y]); const neu = [[AB[i], ...l[0]], [AB[i] + n * .4, ...l[Math.min(1, l.length - 1)]], [AB[i] + n * .8, ...l[Math.min(2, l.length - 1)]], [AB[i] + n + 4, x + bk * .3, y + 10]]; neu.forEach(k => { if (!KEY.length || k[0] > KEY.at(-1)[0] + 2) KEY.push(k); }); });
  const bahn = f => { if (f <= KEY[0][0]) return KEY[0].slice(1); for (let i = 1; i < KEY.length; i++) if (f < KEY[i][0]) { const u = (f - KEY[i - 1][0]) / (KEY[i][0] - KEY[i - 1][0]); return [mische(KEY[i - 1][1], KEY[i][1], u), mische(KEY[i - 1][2], KEY[i][2], u)]; } return KEY.at(-1).slice(1); };
  return { n: ENDE + 62, ENDE, ...eigen(f => {
    let s = boden(140, 1880, Y);
    s += stange([760, 700], [700, Y + 8], 14) + stange([1180, 700], [1240, Y + 8], 14) + R(690, 232, 560, 490) + R(680, 214, 580, 26);
    let spitze = null;
    K_.forEach(([x, y, von], i) => {
      const ab = AB[i], n = i < 3 ? 12 : Math.max(8 - i * .22, 3.5); if (f < ab) return;
      if (von !== undefined) { const w = teilweg(linie_(K_[von], [x, y]), anteil(f, ab, n)); s += S(`M${w.map(q => ecken([q])).join("L")}`, 5); if (f < ab + n) spitze = w.at(-1); }
      const u = weg(f, ab + (von === undefined ? 0 : n), 7); if (u > 0) { s += kasten_(x, y, u, i); if (f < ab + n + 6) spitze = spitze || [x - bk / 2 + bk * anteil(f, ab + n, 6), y + bh / 2]; }
    });
    // Letzte Linie: von links zurück ins eigene Gesicht
    const lz = teilweg([[190 + bk / 2, 450], [300, 450], [300, NASE[1] + 8], [FX - 34, NASE[1] + 8]], anteil(f, ENDE - 4, 14)), da = weg(f, ENDE + 9, 8);
    const letzte = f >= ENDE - 4 ? S(`M${lz.map(q => ecken([q])).join("L")}`, 5) : "";
    if (f >= ENDE - 4 && f < ENDE + 10) spitze = lz.at(-1);
    // Blick folgt der Spitze der Zeichnung
    const LOS = AB[6], blickt = spitze || (f < LOS ? [930, 460] : f < ENDE ? [190, 450] : NASE);
    let p = spiel(f, { x: FX, y: Y + 6, g, blick: 90, wer: "brille", saat: 2, mund: "laecheln", arme: RUHT }, [[LOS + 6, 10, { mund: "klein" }], [AB[8], 12, { ...STAUNT, kopf: { neig: -8 }, lehne: -3, seh: [.6, 0] }], [AB[14], 14, { kopf: { neig: -18 }, seh: [.4, -1] }], [AB[20], 14, { blick: 0, kopf: { neig: 0 }, seh: [.5, -1], lehne: 0 }], [AB[23], 12, { blick: -30, seh: [-.6, -1] }], [AB[26], 10, { seh: [-1, 0], blick: -45 }], [ENDE + 6, 10, { blick: 0, seh: [0, .3], augen: "gross", brauen: "hoch", mund: "klein" }], [ENDE + 32, 11, { arme: [{ winkel: [18, 100], hand: "offen" }, { winkel: [18, 100], hand: "offen" }], brauen: "sorge", mund: "schief", augen: "punkt" }]]);
    if (f < LOS + 14) {
      const ziel = bahn(f), S1 = M.stelle({ ...p, arme: RUHT }).schulter[0], d = [Math.min(ziel[0], 1190) - 60 - S1[0], ziel[1] + 30 - S1[1]], l = Math.hypot(...d), k = Math.min(1, 31 * g / l), h = [S1[0] + d[0] * k, S1[1] + d[1] * k], raus = M.weich((f - LOS - 2) / 12);
      p.arme = [{ von: { zu: h, hand: "faust", haelt: true }, nach: { winkel: [10, 26], hand: "faust", haelt: true }, t: raus }, {}];
      const hp = haende(p)[0], sp = raus < .4 ? [Math.min(ziel[0], 1190), ziel[1]] : null, e = sp ? [mische(sp[0], hp[0] + 60, raus * 2.5), mische(sp[1], hp[1] + 30, raus * 2.5)] : [hp[0] + 60 - 30 * raus, hp[1] + 30 + 30 * raus];
      p.ding = stange([hp[0] - (e[0] - hp[0]) * .16, hp[1] - (e[1] - hp[1]) * .16], e, 9);
    } else p.arme = p.arme.map((a, i) => i || f >= ENDE + 32 ? a : { winkel: [6, 22], hand: "locker" });
    s += M.zeichne(p) + letzte;
    if (da > 0) { const k = M.stelle(p).kopf; s += G(k[0], k[1] + 8, R(-30, -17, 60, 34, GRUEN) + S("M-16,0h32", 3.5), 0, .3 + .7 * da) + treffer(f, ENDE + 10, k[0], k[1] + 8, 80, 116, 6, -Math.PI, 0); }
    return s;
  }) };
})();

/* ---- 589 Halb umgezogen --------------------------------------------------
   Das halbe Haus steht hier, das halbe dort. Der Tee dampft drüben, das Sofa reicht nicht bis zu ihm. */
const p61umzug = { n: 262, ...eigen(f => {
  const Y = 850, g = 4.1, LC = 800, RC = 1130, KIPP = 92;
  const zack = (x, y0, y1, s) => { let d = ""; const n = 13; for (let i = 0; i <= n; i++) d += `L${x + s * (i % 2 ? 22 : -4)},${r1(mische(y0, y1, i / n))}`; return d; };
  const rollt = 60 * weg(f, 62, 16);                                                                                              // Die andere Hälfte rollt noch ein Stück weg
  const kipp = f < KIPP ? 3 * weg(f, 44, 24) : f < 150 ? mische(3, 17, Math.min(((f - KIPP) / 9) ** 2, 1)) : 17;
  // linke Hälfte: Außenwand, halbes Dach, halbes Sofa, Lampe
  let l = R(70, Y - 8, LC - 70, 42) + D(`M120,${Y - 8}V430H${LC}${zack(LC, 430, Y - 8, 1)}Z`) + D(`M84,440L460,196H${LC}${zack(LC, 196, 440, 1)}L${LC},440Z`, WEISS) + S(`M196,392H${LC - 6}M272,342H${LC - 6}M350,292H${LC - 6}M428,242H${LC - 6}`, 3.5) + R(556, 120, 74, 120) + R(544, 104, 98, 22);
  l += R(190, 500, 150, 150) + S("M265,500v150M190,575h150", 3.5) + R(420, 520, 110, 84) + S("M420,604l38,-44l28,26l18,-16l26,34", 3.5) + stange([196, Y - 10], [196, 690], 9) + D("M150,700L168,640H224L242,700Z", RP) + R(166, Y - 22, 60, 14);
  const LX = 560, sofaL = G(LX, Y - 8, G(0, 0, D(`M-34,-54V-166H216V-54Z`) + R(-34, -86, 250, 36) + D("M-74,-24V-122a26,26 0 0 1 52,0V-50H216V-24Z") + S("M-22,-50V-24M96,-166V-88", 3.5) + R(-60, -24, 26, 24), kipp));
  // rechte Hälfte: halbes Sofa, Tisch mit Tasse
  const q = RC + rollt; let r = R(q, Y - 8, 1840 - RC, 42) + D(`M${q},${Y - 8}${zack(q, Y - 8, 430, -1)}H${q + 660}V${Y - 8}Z`) + D(`M${q},440${zack(q, 440, 196, -1)}H${q + 320}L${q + 696},440Z`) + S(`M${q + 6},242h344M${q + 6},292h420M${q + 6},342h500M${q + 6},392h576`, 3.5);
  r += R(q + 430, 500, 150, 150) + S(`M${q + 505},500v150M${q + 430},575h150`, 3.5) + R(q + 240, 520, 110, 84) + S(`M${q + 262},546h66M${q + 262},566h40`, 3.5);
  r += G(q + 6, Y - 8, D("M0,-54V-166H176V-54Z") + R(0, -86, 176, 36) + D("M0,-24V-50H176V-122a26,26 0 0 1 52,0V-24Z") + S("M176,-50V-24M80,-166V-88", 3.5) + R(190, -24, 26, 24) + R(20, -24, 26, 24));
  r += [q + 90, q + 560].map(x => G(x, Y + 50, K(0, 0, 26) + K(0, 0, 7, INK, 0) + S("M-26,0H26M0,-26V26", 3.5), rollt * 2.2)).join("");
  const TX = q + 380, tisch = R(TX - 74, Y - 150, 150, 16) + stange([TX - 54, Y - 134], [TX - 54, Y - 10], 9) + stange([TX + 56, Y - 134], [TX + 56, Y - 10], 9);
  const GREIFT = 176, inHand = f >= GREIFT + 2, tasse = (x, y) => G(x, y, D("M-30,-50H30V-14Q30,0 14,0H-14Q-30,0 -30,-14Z", GRUEN) + S("M30,-40h12q12,0 12,13t-12,13h-12", 5) + S(`M-10,-66q10,-12 0,-24t0,-24M12,-66q10,-12 0,-24t0,-24`, 3.5));
  // Person: sitzt, streckt sich, rutscht ab, geht hinüber und steht dann dazwischen
  const X = 720, sx = X - 6, sy = Y - 92, sitzend = { huefte: [(sx - X) / g, (sy - Y) / g + 21.6], beine: [{ fuss: [X + 52, Y - 34] }, { fuss: [X + 40, Y - 42] }] };
  let p = spiel(f, { x: X, y: Y, g, blick: 90, wer: "zopf", saat: 6, arme: [{ winkel: [30, 40] }, { winkel: [30, 40] }], mund: "laecheln", lehne: 0, ...sitzend }, [[14, 9, { seh: [1, .2] }], [28, 12, { arme: [{ winkel: [88, 0], hand: "offen" }, { winkel: [-8, 24] }], lehne: 12 }], [48, 16, { lehne: 34, kruemme: 6, kopf: { neig: -16 }, mund: "gepresst", arme: [{ winkel: [98, 0], hand: "offen" }, { winkel: [-36, 10] }] }], [68, 8, { ...STAUNT }],
    [KIPP, 11, { huefte: [18, 6], lehne: 16, beine: [{ fuss: [X + 88, Y + 26] }, { fuss: [X + 60, Y + 14] }], arme: [{ winkel: [74, 20], hand: "offen" }, { winkel: [40, 20], hand: "offen" }], augen: "gross" }]]);
  if (f >= KIPP + 11) { const XS = X + 74, A = { x: XS, y: Y + 26, g, blick: 90, wer: "zopf", saat: 6, lehne: 16, kruemme: 6, kopf: { neig: -16 }, huefte: [0, 6 - 26 / g], arme: [{ winkel: [74, 20], hand: "offen" }, { winkel: [40, 20], hand: "offen" }], ...STAUNT, seh: [1, .2] };
    p = spiel(f, A, [[KIPP + 12, 9, { lehne: 0, kruemme: 0, kopf: { neig: 0 }, huefte: [0, 0], arme: RUHT, augen: "punkt", brauen: "keine", mund: "ruhig" }], [KIPP + 23, "geh", TX - 118, { takt: 5.7, schritt: 20 }], [GREIFT - 8, 9, { arme: [{ zu: [TX - 34, Y - 172], hand: "faust", haelt: true }, {}], seh: [.4, .6] }], [GREIFT + 4, 11, { arme: [{ winkel: [44, 96], hand: "faust", haelt: true }, { winkel: [30, 92], hand: "offen" }], ...FROH }], [GREIFT + 18, 12, { blick: 270, augen: "punkt", brauen: "keine", mund: "ruhig", arme: [{ winkel: [30, 30] }, { winkel: [40, 96], hand: "faust", haelt: true }], seh: [1, 0] }], [GREIFT + 40, 12, { blick: 360, arme: [{ winkel: [20, 100], hand: "offen" }, { winkel: [30, 112], hand: "faust", haelt: true }], brauen: "sorge", mund: "schief", seh: [0, 0] }]]); }
  if (inHand) { const h = haende(p), k = Math.sin(p.blick * Math.PI / 180), hd = f < GREIFT + 18 ? h[0] : f < GREIFT + 30 ? [mische(h[0][0], h[1][0], weg(f, GREIFT + 18, 12)), mische(h[0][1], h[1][1], weg(f, GREIFT + 18, 12))] : h[1]; p.ding = tasse(hd[0] + (f < GREIFT + 18 ? 30 : f < GREIFT + 40 ? mische(30, -30, weg(f, GREIFT + 18, 12)) : 6), hd[1] + 26); }
  const pfeil = [0, 1, 2].map(i => S(`M${LC + 60 + i * 74 + rollt * .4 * i},${Y + 20}h40`, 5)).join("");
  return l + r + tisch + (inHand ? "" : tasse(TX, Y - 150)) + sofaL + pfeil + M.zeichne(p) + (f >= 62 && f < 78 ? S(`M${q - 40},${Y + 40}h-44M${q - 34},${Y + 62}h-60`, 5) : "") + treffer(f, KIPP + 8, LX + 240, Y - 10, 10, 50, 4, -.6, 1);
}) };

/* ---- 590 Griff ins Leere -------------------------------------------------
   Dunkle neue Wohnung: Die Hand klopft, wo früher der Schalter war. Als sie aufgibt, sinkt sie genau auf den neuen. */
const p61griff = (() => {
  const ALT = [800, 470], NEU = [1330, 640], AN = 176, nacht = `<defs><pattern id="p61g-n" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="${PAPIER}"/><circle cx="4.5" cy="4.5" r="3.1"/></pattern></defs>`;
  const kiste = (x, y, b, h, dunkel) => { const w = dunkel ? "none" : WEISS; return R(x, y - h, b, h, w) + S(`M${x},${y - h + 30}h${b}M${x + b / 2 - 16},${y - h}v58h32v-58`, 3.5); };
  const schalter = (x, y, an, fuell, strich = "") => G(x, y, `<g${strich}>` + `<rect x="-62" y="-62" width="124" height="124" fill="${fuell === null ? "none" : WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><rect x="-36" y="-40" width="72" height="80" fill="${fuell === null ? "none" : fuell}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>` + (fuell === null ? "" : S(an ? "M-36,6H36" : "M-36,-8H36", 3.5)));
  // Bahn der Hand: [Bild, x, y, Drehung, Druck]
  const BAHN = [[0, 330, 560, 62, 0], [22, ALT[0], ALT[1], 74, 0], [27, ALT[0], ALT[1], 74, 1], [35, ALT[0], ALT[1] - 6, 74, 0], [40, ALT[0], ALT[1], 74, 1], [48, ALT[0], ALT[1] - 6, 74, 0], [53, ALT[0], ALT[1], 74, 1], [66, ALT[0], ALT[1], 74, 0], [80, 760, 270, 52, 0], [85, 760, 270, 52, 1], [92, 780, 270, 56, 0], [106, 860, 720, 96, 0], [111, 860, 720, 96, 1], [118, 880, 716, 94, 0], [134, 1190, 330, 66, 0], [139, 1190, 330, 66, 1], [150, 1200, 330, 66, 0], [166, 1290, 470, 92, 0], [AN, NEU[0], NEU[1], 104, 1], [AN + 8, NEU[0], NEU[1], 104, 1], [AN + 18, 1010, 700, 84, 0], [AN + 30, 980, 700, 82, 0]];
  return { n: 226, ...eigen(f => {
    const hell = f >= AN + 1, [hx, hy, dr, druck] = lauf(f, BAHN);
    let s = nacht;
    if (!hell) s += `<rect width="${W}" height="${H}" fill="url(#p61g-n)"/>`;
    const w = hell ? WEISS : "none";
    // Wohnung: Türrahmen links, Kartons, nackte Birne, Umriss eines Bildes
    s += R(-20, -20, 210, 1120, hell ? WEISS : "none") + S("M150,-20V1100", 3.5) + kiste(1500, 1000, 300, 230, !hell) + kiste(1560, 770, 220, 170, !hell) + kiste(1250, 1000, 210, 150, !hell) + S("M1080,-10V120", 5) + D("M1056,120h48v26h-48zM1058,146C1010,178 1020,250 1080,250C1140,250 1150,178 1102,146Z", w) + (hell ? strahlen(1080, 196, 84 + 3 * Math.sin(f * .4), 130 + 3 * Math.sin(f * .4), 9, -.1, Math.PI + .1) : "");
    // Erinnerung an den alten Schalter: nur gestrichelt
    const er = f < 24 ? 0 : 1; if (er) s += G(ALT[0], ALT[1], `<rect x="-86" y="-86" width="172" height="172" fill="${hell ? "none" : PAPIER}"/>`) + schalter(...ALT, false, null, ` stroke-dasharray="16 12"`);
    if (hell) s += schalter(...NEU, true, GRUEN);
    const erschrickt = hell ? weg(f, AN + 8, 6) : 0, h = handZeichnen({ haltung: hell ? handMischen("flach", "offen", erschrickt) : "flach", ansicht: "ruecken", an: "mittelfinger", x: hx + 40 * Math.cos((dr - 90) * Math.PI / 180), y: hy + 40 * Math.sin((dr - 90) * Math.PI / 180), g: .62 * (1 - .035 * druck), dreh: dr, strich: 6, arm: 2400 });
    s += h.ganz;
    for (const [b, x, y] of [[27, ...ALT], [40, ...ALT], [53, ...ALT], [85, 760, 270], [111, 860, 720], [139, 1190, 330]]) if (f >= b && f < b + 5 && !hell) { const n = f - b; s += `<g stroke="${INK}">` + [0, 1, 2].map(i => { const a = (dr - 90 + (i - 1) * 34) * Math.PI / 180; return zug([[x + (100 + n * 6) * Math.cos(a), y + (100 + n * 6) * Math.sin(a)], [x + (150 + n * 8) * Math.cos(a), y + (150 + n * 8) * Math.sin(a)]], 14, PAPIER) + zug([[x + (100 + n * 6) * Math.cos(a), y + (100 + n * 6) * Math.sin(a)], [x + (150 + n * 8) * Math.cos(a), y + (150 + n * 8) * Math.sin(a)]], 5, INK); }).join("") + "</g>"; }
    return s + (hell ? treffer(f, AN + 1, NEU[0], NEU[1], 92, 140, 7, -Math.PI, 0) : "");
  }) };
})();

/* Linien bleiben gleich dick, wenn das Bild aufrückt */
const kraeftig = (svg, q) => svg.replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${Math.round(v * q * 100) / 100}"`);

/* ---- 591 Schirm auf, Regen an --------------------------------------------
   Schirm auf, es regnet; Schirm zu, es hört auf. Dann rückt das Bild auf und zeigt den Rasensprenger. */
const p61sprenger = (() => {
  const Y = 890, X = 560, SX = 2230, T = 74, FLUG = 36, HOCH = 1230, MITTE = 40;                                                 // MITTE: Bild, in dem der Strahl die Person trifft
  const schwenk = e => Math.min(Math.max(.5 - .82 * Math.cos(PI2 * (e + FLUG - MITTE) / T + Math.PI), 0), 1);
  const N = 262, AUF = [MITTE - 22, MITTE + T - 22, MITTE + 2 * T - 26], ZU = [MITTE + 17, MITTE + T + 17, 999];
  const offen = f => AUF.reduce((o, a, i) => o + weg(f, a, 11) - weg(f, ZU[i], 11), 0);
  const schirm = (o, w) => { const a = (7 + 60 * o) * Math.PI / 180, L = 200, e = q => [L * Math.sin(a * q), -336 + L * Math.cos(a * q)], dach = 62 * o;
    return G(0, 0, stange([0, 16], [0, -350], 8) + S("M0,16q0,24 -18,24t-18,-22", 12) + D(`M0,-344Q${ecken([[-L * .62 * Math.sin(a), -340 - dach * .1]])} ${ecken([e(-1)])}` + [-1, -.5, 0, .5].map(q => { const m = e(q + .25), z = e(q + .5); return `Q${r1(m[0])},${r1(m[1] - 14 - 22 * o)} ${ecken([z])}`; }).join("") + `Q${ecken([[L * .62 * Math.sin(a), -340 - dach * .1]])} 0,-344Z`, INK) + S(`M0,-344Q${ecken([[-L * .2 * Math.sin(a), -290]])} ${ecken([e(-.5)])}M0,-344Q${ecken([[L * .2 * Math.sin(a), -290]])} ${ecken([e(.5)])}M0,-344V${r1(e(0)[1])}`, 3.5, WEISS) + S("M0,-344v-26", 5), w); };
  return { n: N, ...eigen(f => {
    const g = 4.6, o = offen(f), zoom = weg(f, 128, 34), k = mische(1.2, .66, zoom), tx = mische(960 - 1.2 * 700, 24, zoom), ty = mische(930 - 1.2 * Y, 872 - .66 * Y, zoom);
    const stolz = f > ZU[1] + 6 && f < AUF[2];
    const arm = { winkel: [62, 66], hand: "faust", haelt: true }, armZu = { winkel: [20, 40], hand: "faust", haelt: true };
    let p = spiel(f, { x: X, y: Y, g, blick: 40, wer: "kappe", saat: 3, arme: [{}, armZu], seh: [.3, -.4], mund: "ruhig" }, [[AUF[0] + 14, 8, { seh: [.3, -1], kopf: { neig: -5 } }], [ZU[0] + 6, 8, { ...STAUNT, seh: [.3, -1] }], [ZU[0] + 24, 9, { augen: "punkt", brauen: "skeptisch", kopf: { neig: 4 }, seh: [.8, -.2], mund: "schief" }], [AUF[1] + 14, 8, { ...STAUNT, seh: [.3, -1], kopf: { neig: -5 } }], [ZU[1] + 5, 10, { ...FROH, brauen: "keine", kopf: { neig: -6 }, arme: [{ winkel: [104, 34], hand: "offen" }, armZu] }], [AUF[2] + 2, 10, { arme: [{ winkel: [124, 20], hand: "offen" }, armZu], kopf: { neig: -8 } }], [218, 10, { blick: 70, augen: "gross", brauen: "hoch", mund: "klein", kopf: { neig: 2 }, seh: [1, 0], arme: [{}, armZu] }], [236, 10, { augen: "halb", brauen: "keine", mund: "gerade", kopf: { neig: 7 } }]]);
    p.arme = [p.arme[0], { von: armZu, nach: arm, t: M.weich(o) }]; const h = haende(p)[1], w = mische(112, -2, M.weich(o)), hx = h[0], hy = h[1];
    p.ding = G(hx, hy, schirm(o, 0), w);
    // Wassertropfen: jeder fliegt vom Sprenger im Bogen, der Strahl schwenkt
    let nass = "", ziel = "";
    const dach = o > .6 ? [hx - 178 * o, hx + 178 * o, hy - 310] : null;
    for (let i = 0; i < 170; i++) {
      const e = Math.floor(f) - i * .25, t = (f - e) / FLUG; if (t <= 0 || t > 1.12) continue;
      const nr = Math.round(e / .25), u = schwenk(e), d = mische(1150, X + 20 - SX, u) + (zufall(nr) - .5) * 460 * (.35 + .65 * u) * (.4 + .6 * t), hh = HOCH * (.92 + .16 * zufall(nr + 9)), P = q => [SX + d * q, Y - 96 * (1 - q) - 4 * hh * q * (1 - q)], a = P(t), b = P(Math.max(t - .022, 0));
      if (dach && a[0] > dach[0] && a[0] < dach[1] && a[1] > dach[2] + 60 * ((a[0] - hx) / 178) ** 2) { if (t < 1.1 && b[1] < dach[2] + 60) ziel += S(`M${r1(a[0] - 12)},${r1(dach[2] + 60 * ((a[0] - hx) / 178) ** 2 - 12)}l-8,-12M${r1(a[0] + 12)},${r1(dach[2] + 60 * ((a[0] - hx) / 178) ** 2 - 12)}l8,-12`, 3.5); continue; }
      if (t > 1) { ziel += S(`M${r1(P(1)[0] - 10)},${Y + 14}l-9,-13M${r1(P(1)[0] + 10)},${Y + 14}l9,-13`, 3.5); continue; }
      nass += `M${ecken([b])}L${ecken([a])}`;
    }
    const us = schwenk(f), kopfw = mische(34, -40, us);
    const sprenger = G(SX, Y, stange([-54, 8], [54, 8], 12) + R(-14, -58, 28, 62) + G(0, -66, R(-20, -34, 40, 42, GRUEN) + V([[-11, -34], [-16, -66], [16, -66], [11, -34]], GRUEN), kopfw) + S("M50,8C140,20 180,-10 260,14S420,20 460,16", 10) + S("M50,8C140,20 180,-10 260,14S420,20 460,16", 0));
    const gras = [...Array(30)].map((_, i) => { const x = 40 + i * 92 + 40 * zufall(i), y = Y - 40 + 84 * zufall(i + 50); return Math.abs(x - X) < 90 || Math.abs(x - SX) < 90 ? "" : S(`M${r1(x - 12)},${r1(y)}q-2,-16 -10,-24M${r1(x)},${r1(y)}v-30M${r1(x + 12)},${r1(y)}q2,-16 10,-24`, 3.5); }).join("");
    const zaun = [...Array(9)].map((_, i) => V([[960 + i * 96, Y - 70], [960 + i * 96, Y - 240], [990 + i * 96, Y - 276], [1020 + i * 96, Y - 240], [1020 + i * 96, Y - 70]])).join("") + R(940, Y - 210, 870, 20) + R(940, Y - 126, 870, 20);
    const busch = NATUR.wolke(190, Y - 56, 300, { form: 1 }) + S("M130,820q10,14 24,4M230,790q12,12 26,0", 3.5);
    return `<g transform="translate(${r1(tx)} ${r1(ty)}) scale(${k.toFixed(4)})">` + kraeftig(boden(-60, 2780, Y, 150) + zaun + busch + gras + sprenger + S(nass, 5) + M.zeichne(p) + ziel, 1 / k) + "</g>";
  }) };
})();

/* ---- 592 Pinselstriche zählen --------------------------------------------
   Strich um Strich, jeder kommt auf die Tafel. Dann dreht jemand das Bild um: Man sieht nur Striche. */
const p61pinsel = (() => {
  const Z = 60, AB = [...Array(Z)].map((_, i) => 8 + Math.round(108 * (1 - (1 - i / Z) ** 1.5))), g = 4.3, Y = 890, EX = 860, DREH = 166;
  const gekritzel = [...Array(Z)].map((_, i) => { const a = zufall(i) * Math.PI, l = 46 + 60 * zufall(i + 100), x = (zufall(i + 200) - .5) * 370, y = (zufall(i + 300) - .5) * 170; return `M${r1(x - l * Math.cos(a))},${r1(y - l * Math.sin(a) * .7)}Q${r1(x + 26 * (zufall(i + 400) - .5))},${r1(y + 40 * (zufall(i + 500) - .5))} ${r1(x + l * Math.cos(a))},${r1(y + l * Math.sin(a) * .7)}`; });
  return { n: 262, ...eigen(f => {
    let s = boden(90, 1850, Y);
    // Tafel mit Strichliste
    const zahl = AB.filter(a => f >= a + 3).length, st = i => { const b = Math.floor(i / 5), q = i % 5, x = 1376 + (b % 3) * 150, y = 262 + Math.floor(b / 3) * 122; return q < 4 ? `M${x + q * 24},${y}l${(i % 3) - 1},78` : `M${x - 16},${y + 62}L${x + 90},${y + 16}`; };
    s += stange([1420, 760], [1390, Y + 8], 14) + stange([1740, 760], [1770, Y + 8], 14) + R(1320, 190, 520, 580) + S([...Array(zahl)].map((_, i) => st(i)).join(""), 7);
    // Malerin hinter der Leinwand; der Pinsel wischt im Takt der Striche
    const n = AB.findIndex(a => f < a + 4), takt = n < 0 ? 0 : Math.sin(f * mische(.5, 1.25, Math.min(f / 110, 1))), malt = f < 118;
    let a = spiel(f, { x: EX + 6, y: Y - 30, g: 4.9, blick: 0, wer: "barett", saat: 2, seh: [.2, .8], mund: "gepresst", brauen: "tief", arme: [{ winkel: [30, 80] }, { winkel: [100, 60], hand: "faust", haelt: true }] }, [[118, 12, { arme: [{ winkel: [70, 60], hand: "faust" }, { winkel: [128, 16], hand: "faust", haelt: true }], ...FROH, brauen: "keine", seh: [0, 0], kopf: { neig: -3 } }], [DREH - 14, 10, { seh: [-1, .4], augen: "gross", mund: "klein", brauen: "hoch", arme: [{ winkel: [30, 60] }, { winkel: [60, 60], hand: "faust", haelt: true }], kopf: { neig: 0 } }], [DREH + 26, 12, { seh: [-.4, .9] }], [DREH + 46, 12, { arme: [{ winkel: [30, 60] }, { winkel: [96, 6], hand: "faust", haelt: true }], seh: [1, -.1], mund: "froh", augen: "punkt", brauen: "keine" }]]);
    if (malt) { a.arme = [a.arme[0], { winkel: [96 + 9 * takt, 58 + 30 * takt], hand: "faust", haelt: true }]; a.kopf = { neig: 3 * takt }; }
    { const h = haende(a)[1], w = f < 118 ? 160 + 26 * takt : mische(160, 34, weg(f, 118, 12)) + 60 * weg(f, DREH - 14, 10) - 6 * weg(f, DREH + 46, 12), r = w * Math.PI / 180, e = [h[0] + 104 * Math.sin(r), h[1] - 104 * Math.cos(r)], e2 = [h[0] + 140 * Math.sin(r), h[1] - 140 * Math.cos(r)]; a.ding = stange([h[0] - 40 * Math.sin(r), h[1] + 40 * Math.cos(r)], e, 7) + stange(e, e2, 17); }
    s += M.zeichne(a);
    // Staffelei, Leinwand erst von hinten, dann von vorn
    const CX = EX, CY = 690, B = 540, HO = 290, dreht = f < DREH ? 0 : Math.min((f - DREH) / 16, 1), c = Math.cos(Math.PI * M.weich(dreht)), hinten = c > 0, bb = B * Math.max(Math.abs(c), .04);
    s += stange([CX - 130, 700], [CX - 190, Y + 14], 14) + stange([CX + 130, 700], [CX + 190, Y + 14], 14) + R(CX - 240, 836, 480, 18);
    const innen = hinten ? R(-B / 2 + 30, -HO / 2 + 30, B - 60, HO - 60, PAPIER) + S(`M0,${-HO / 2 + 30}V${HO / 2 - 30}M${-B / 2 + 30},0H${B / 2 - 30}M${-B / 2},${-HO / 2}l30,30M${B / 2},${-HO / 2}l-30,30M${-B / 2},${HO / 2}l30,-30M${B / 2},${HO / 2}l-30,-30`, 3.5) : S(gekritzel.join(""), 5);
    s += `<g transform="translate(${CX} ${CY}) scale(${(bb / B).toFixed(3)} 1)">${R(-B / 2, -HO / 2, B, HO)}${innen}</g>`;
    // Besuch: schaut, geht zum Bild, dreht es um und fragt
    const X = 456; let b = spiel(f, { x: -170, y: Y + 6, g, blick: 90, wer: "zopf", saat: 7, mund: "ruhig", arme: RUHT }, [[84, "geh", X, { takt: 7, schritt: 21 }], [138, 8, { seh: [1, -.3], mund: "laecheln" }], [DREH - 14, 9, { arme: [{ winkel: [70, 20], hand: "offen" }, { winkel: [70, 20], hand: "offen" }], lehne: 9, seh: [.6, .3] }], [DREH + 16, 9, { lehne: 0, arme: RUHT }], [DREH + 26, 10, { kopf: { neig: 13 }, brauen: "skeptisch", mund: "klein" }], [DREH + 42, 10, { kopf: { neig: -9 } }], [DREH + 56, 11, { kopf: { neig: 0 }, arme: [{ winkel: [36, 60], hand: "offen" }, {}] }]]);
    if (f >= DREH - 6 && f < DREH + 17) { const t = M.weich((f - DREH + 6) / 6) * (1 - M.weich((f - DREH - 10) / 7)), q = { zu: [Math.max(CX - bb / 2 * 1.02, X + 90), CY + 10], hand: "offen" }; b.arme = [{ von: b.arme[0], nach: q, t }, { von: b.arme[1], nach: { zu: [q.zu[0], q.zu[1] - 24], hand: "offen" }, t }]; }
    if (f > 84) s += M.zeichne(b);
    const bl = f >= DREH + 40 ? .001 + .999 * weg(f, DREH + 40, 9) : 0;
    if (bl) s += G(X + 34, 420, D("M0,0L30,-62H-84V-292H136V-62H74Z") + S("M-10,-206q2,-44 38,-44q38,0 38,36q0,24 -24,36q-14,8 -14,28", 26) + S("M-10,-206q2,-44 38,-44q38,0 38,36q0,24 -24,36q-14,8 -14,28", 15, GRUEN) + K(28, -112, 12, GRUEN), 0, bl);
    return s + treffer(f, DREH + 16, CX, CY, 250, 300, 6, -Math.PI, 0);
  }) };
})();

/* ---- 593 Brücke vom anderen Ufer -----------------------------------------
   Vom eigenen Ufer reicht kein Brett. Die Brücke klappt sich vom Ziel her auf, das letzte Brett liegt genau vor den Füßen. */
const p61ufer = (() => {
  const Y = 740, L = 470, RR = 1490, n = 9, b = (RR - L) / n, g = 4.2, AB = [...Array(n)].map((_, i) => 52 + Math.round(12.5 * i - .32 * i * i)), LEG = 11, DA = AB[n - 1] + LEG;
  return { n: 270, ...eigen(f => {
    const fels = (x, br, k) => R(x, Y, br, 420) + R(x - (k ? 14 : 0), Y - 4, br + 14, 30) + S([...Array(12)].map((_, i) => { const u = x + 30 + zufall(i + k * 20) * (br - 130), v = Y + 62 + Math.floor(zufall(i * 3 + k) * 4) * 44; return `M${r1(u)},${v}h74M${r1(u + 40)},${v}v22`; }).join(""), 3.5);
    let s = NATUR.wolke(420, 230, 260, { form: 0 }) + NATUR.wolke(1120, 170, 210, { form: 2 });
    // Das eigene Brett: rutscht über die Kante, kippt und fällt ins Wasser
    const raus = weg(f, 8, 16), faellt = f < 24 ? 0 : (f - 24), bw = Math.min(faellt * faellt * .7, 74), bx = L - 230 + 200 * raus + faellt * 3, by = Y - 12 + Math.max(faellt - 5, 0) ** 2 * 1.5;
    const wasserY = 930, brett = by < wasserY + 130 ? G(bx + 110, by, R(-120, -12, 250, 22) + S("M-90,-2h150", 3.5), bw) : "";
    // Ziel: Haus mit Fahne
    const ziel = R(1660, Y - 210, 200, 210) + V([[1636, Y - 206], [1760, Y - 330], [1884, Y - 206]]) + R(1730, Y - 120, 62, 120, INK) + stange([1590, Y], [1590, Y - 580], 11) + D(`M1596,${Y - 578}q30,${-14 + 8 * Math.sin(f * .2)} 60,0t60,0v78q-30,${14 - 8 * Math.sin(f * .2)} -60,0t-60,0z`, GRUEN);
    // Bretter klappen nacheinander nach links um, jedes zweite bekommt einen Bock
    let bruecke = "", boecke = "";
    for (let i = 0; i < n; i++) {
      if (f < AB[i]) break; const t = (f - AB[i]) / LEG, u = t < 1 ? t * t * (2.2 - 1.2 * t) : 1, x = RR - i * b, w = 90 * (1 - u) - 5 * Math.max(feder(f, AB[i] + LEG, 8), 0);
      bruecke += G(x, Y + 8, R(-b, -12, b, 24) + S(`M${r1(-b + 16)},0h${r1(b - 40)}`, 3.5) + K(0, 0, 9), w);
      if (i % 2 === 1 && f > AB[i] + LEG - 4) { const h = weg(f, AB[i] + LEG - 4, 9), top = Y + 22 + (1 - h) * 260; boecke += stange([x - 6, top], [x - 34, 1000], 12) + stange([x + 6, top], [x + 34, 1000], 12) + stange([x - 24, top + 110], [x + 24, top + 110], 9); }
      if (t >= 1 && f < AB[i] + LEG + 5) s += strahlen(x - b, Y + 6, 16 + (f - AB[i] - LEG) * 5, 46 + (f - AB[i] - LEG) * 6, 3, Math.PI * .7, Math.PI * 1.3);
    }
    const X = 376, druck = [{ zu: [Math.max(bx - 20, X + 60), Y - 60], hand: "offen" }];
    let p = spiel(f, { x: X - 50, y: Y, g, blick: 90, wer: "strohhut", saat: 4, mund: "ruhig", arme: [{ winkel: [44, 10], hand: "offen" }, { winkel: [44, 10], hand: "offen" }], lehne: 14, kruemme: 10, seh: [.4, .6] }, [[8, 14, { arme: [{ winkel: [76, 4], hand: "offen" }, { winkel: [76, 4], hand: "offen" }], lehne: 26, kruemme: 20 }], [26, 9, { lehne: -4, kruemme: 0, arme: [{ winkel: [40, 60], hand: "offen" }, { winkel: [50, 60], hand: "offen" }], ...STAUNT }], [40, 9, { arme: RUHT, augen: "punkt", brauen: "sorge", mund: "klein", lehne: 0, seh: [.4, .9], kopf: { neig: 8 } }], [66, 9, { kopf: { neig: -2 }, seh: [1, 0], brauen: "hoch", augen: "gross" }], [AB[5], 9, { arme: [{ winkel: [30, 96], hand: "offen" }, { winkel: [34, 96], hand: "offen" }] }], [AB[n - 1] + 3, 7, { lehne: -11, kopf: { neig: 6 }, mund: "staunen", arme: [{ winkel: [60, 50], hand: "offen" }, { winkel: [66, 50], hand: "offen" }], seh: [.6, .9] }], [DA + 6, 9, { lehne: 0, arme: RUHT, ...FROH, brauen: "keine", kopf: { neig: 0 }, seh: [0, 0] }], [DA + 18, "geh", 1500, { takt: 6, schritt: 22 }], [DA + 98, 16, { blick: 0, arme: [{ winkel: [140, 16], hand: "offen" }, { winkel: [140, 16], hand: "offen" }], kopf: { neig: 0 } }]]);
    s += ziel + boecke + (f >= 24 ? brett : "") + fels(-20, L + 20, 0) + fels(RR, 460, 1) + (f < 24 ? brett : "") + bruecke + M.zeichne(p);
    s += NATUR.wasser("p61u-w", f, { oben: wasserY, welle: 9, laenge: 240 });
    const pl = f - 38; if (pl >= 0 && pl < 18) s += S([-1, 1].map(q => [40, 74].map((d, i) => `M${650 + q * d * (.5 + pl / 18)},${wasserY - 8}q${q * 10},${-(70 - 26 * i) * Math.sin(Math.PI * pl / 18)} ${q * 34},${-(84 - 30 * i) * Math.sin(Math.PI * pl / 18)}`).join("")).join(""), 5);
    return s;
  }) };
})();

/* ---- 594 Brille auf der Nase ----------------------------------------------
   Schublade, Sessel, alles fliegt durchs Zimmer. Gefunden wird die Brille erst im Spiegel. */
const p61brille = (() => {
  const Y = 890, g = 4.3, dinge = [
    () => D("M-20,-46H16V6L48,22Q58,46 34,46H-4Q-20,46 -20,28Z") + S("M-20,-30H16", 3.5), () => R(-46, -32, 92, 64) + S("M-30,-32V32M-10,-12h38M-10,4h26", 3.5), () => K(0, 0, 34) + S("M-33,-6Q0,14 33,-6M-20,-27Q0,-10 20,-27", 3.5),
    () => D("M-44,-30H44L30,34H-30Z") + S("M-40,-12H40", 3.5), () => K(-26, 0, 20) + S("M-6,0H46M30,0v18M44,0v18", 8), () => D("M-52,20Q-60,-20 0,-26Q60,-20 52,20Q0,34 -52,20Z") + S("M-30,-4h60", 3.5)];
  // [Wurf ab, von x, von y, nach x, Höhe des Bogens, Ding, dreht]
  const WURF = [[17, 640, 520, 900, 330, 0, 200], [20, 640, 520, 1150, 420, 1, -170], [43, 640, 600, 1010, 380, 2, 300], [46, 640, 600, 780, 300, 4, 190], [69, 640, 700, 1240, 460, 3, -360], [142, 1500, 640, 1130, 330, 5, -180]];
  const spiegel = (x, y, u) => G(x, y, stange([0, 120], [0, 236], 20) + (u < 0 ? K(0, 0, 122) + K(0, 0, 96, RP, 3.5) : K(0, 0, 122) + K(0, 0, 102, PAPIER, 3.5) + `<g transform="translate(0 6)">${K(0, 0, 78)}${S("M-11,-10H11M-60,-14L-76,-24M60,-14L76,-24", 5)}${K(-35, -8, 25, GRUEN)}${K(35, -8, 25, GRUEN)}${K(-35, -8, 8, INK, 0)}${K(35, -8, 8, INK, 0)}${S("M-20,38q20,14 40,0", 5)}</g>` + S("M-80,-42q12,-26 32,-38", 5)), 0, 1);
  return { n: 262, ...eigen(f => {
    let s = boden(-60, 1980, Y);
    // Kommode: die Schubladen stehen offen, eine nach der anderen
    s += R(96, Y - 470, 370, 456) + R(76, Y - 492, 410, 24) + R(116, Y - 14, 34, 18) + R(412, Y - 14, 34, 18) + [0, 1, 2].map(i => { const zu = weg(f, 6 + i * 26, 8), y = Y - 446 + i * 144; return R(118, y, 326, 124) + (zu > 0 ? R(118 - 12 * zu, y + 14 * zu, 326 + 24 * zu, 124) + (zu > .5 ? S(`M${118 - 12 * zu},${y + 14 * zu}l12,-14h326l12,14`, 3.5) + (i === 1 ? D(`M190,${y + 14}q10,-40 44,-34q30,8 26,34z`) : "") : "") : "") + S(`M${246},${y + 62 + 14 * zu}h70`, 10); }).join("") + G(220, Y - 492, D("M-34,0L-26,-54H26L34,0Z") + S("M0,-54C-8,-110 -60,-120 -70,-100C-58,-76 -20,-64 0,-54C6,-120 50,-140 70,-118C60,-86 20,-66 0,-54", 5));
    // Sessel mit losem Kissen, Stehlampe, Bild hängt schief
    s += D(`M1470,${Y - 20}V${Y - 210}a40,40 0 0 1 80,0V${Y - 330}Q1550,${Y - 400} 1620,${Y - 400}H1720Q1790,${Y - 400} 1790,${Y - 330}V${Y - 210}a40,40 0 0 1 80,0V${Y - 20}Z`) + S(`M1550,${Y - 210}V${Y - 110}H1790V${Y - 210}M1550,${Y - 60}H1790`, 5) + R(1494, Y - 20, 30, 24) + R(1816, Y - 20, 30, 24) + (f < 134 ? D(`M1560,${Y - 112}q-14,-50 20,-56h180q34,6 20,56z`) : "");
    s += G(980, 330, R(-120, -90, 240, 170) + S("M-120,80L-40,-10L10,38L44,4L120,80", 3.5) + K(66, -44, 16, WEISS, 3.5), -7 * weg(f, 44, 10));
    // was fliegt und liegen bleibt
    const flieg = WURF.map(([ab, x0, y0, x1, h, d, w]) => { if (f < ab) return ""; const t = Math.min((f - ab) / 24, 1), y1 = Y - 34 + 6 * (x1 % 5), x = mische(x0, x1, t) + (t >= 1 ? 20 * weg(f, ab + 24, 10) : 0); return G(x, mische(y0, y1, t) - 4 * h * t * (1 - t) - (t >= 1 ? 22 * Math.sin(Math.PI * anteil(f, ab + 24, 9)) : 0), dinge[d](), w * t); });
    // Wer sucht
    const wuehlt = (ab, y) => [{ zu: [474 + 12 * Math.sin(f * .8), y + 8 * Math.cos(f * .8)], hand: "offen" }, { zu: [470 - 12 * Math.sin(f * .8), y + 14], hand: "offen" }], X = 612, wurfarm = [17, 43, 69], q = wurfarm.findIndex(a => f >= a - 9 && f < a + 10);
    let p = spiel(f, { x: X, y: Y + 6, g, blick: 270, wer: "brille", saat: 3, mund: "gepresst", brauen: "tief", lehne: 14, kruemme: 8, arme: [{}, {}] }, [[30, 9, { lehne: 20, kruemme: 14 }], [54, 9, { lehne: 26, kruemme: 24, huefte: [4, 4] }], [79, 9, { lehne: 0, kruemme: 0, huefte: [0, 0], arme: RUHT, mund: "klein", brauen: "sorge" }], [87, "geh", 1360, { takt: 5.2, schritt: 25 }], [126, 8, { lehne: 14, arme: [{ zu: [1500, Y - 150], hand: "offen" }, { zu: [1500, Y - 130], hand: "offen" }], mund: "gepresst", brauen: "tief" }], [138, 6, { lehne: -8, arme: [{ winkel: [132, 20], hand: "offen" }, { winkel: [120, 20], hand: "offen" }] }], [150, 10, { lehne: 16, arme: [{ winkel: [50, 30], hand: "offen" }, { winkel: [44, 30], hand: "offen" }] }], [168, 12, { lehne: 0, blick: 0, arme: [{ winkel: [18, 98], hand: "offen" }, { winkel: [18, 98], hand: "offen" }], brauen: "sorge", mund: "schief" }], [186, 13, { blick: -90, arme: RUHT, augen: "punkt", brauen: "keine", mund: "klein", seh: [1, 0] }], [212, 7, { ...STAUNT, kopf: { neig: 4 } }]]);
    if (f < 85) { const y = lauf(f, [[26, Y - 380], [38, Y - 250], [52, Y - 250], [64, Y - 160]])[0], a = wuehlt(0, y); const t = M.weich(f / 9) * (1 - M.weich((f - 78) / 7)); p.arme = a.map(z => ({ von: {}, nach: z, t })); if (q >= 0) { const u = Math.sin(Math.PI * anteil(f, wurfarm[q] - 9, 19)); p.arme = [p.arme[0], { von: a[1], nach: { winkel: [-46, 24], hand: "offen" }, t: M.weich(u) }]; } }
    if (f >= 220) { const k = M.stelle({ ...p, arme: RUHT }).kopf, t = M.weich((f - 220) / 10); p = { ...p, arme: [p.arme[0], { von: {}, nach: { zu: [k[0] - 15 * g, k[1] + 1 * g], hand: "zeigen" }, t }], augen: f > 232 ? "sanft" : p.augen, mund: f > 232 ? "schmunzeln" : p.mund, brauen: f > 232 ? "keine" : p.brauen }; }
    const x2 = 900; let b = spiel(f, { x: -180, y: Y + 6, g, blick: 90, wer: "bart", saat: 8, mund: "laecheln", arme: RUHT }, [[120, "geh", x2, { takt: 5.6, schritt: 24 }], [226, 10, { ...FROH }]]);
    const hoch = weg(f, 192, 11), so = [vorn(b, mische(26, 33, hoch), 0)[0], b.y - g * mische(34, 48, hoch)], um = Math.cos(Math.PI * M.weich((f - 192) / 11)); b.arme = [{ zu: so, hand: "faust", haelt: true }, {}]; b.ding = `<g transform="translate(${ecken([so])}) rotate(${r1(mische(14, 8, hoch))}) scale(${(Math.abs(um) < .06 ? .06 : Math.abs(um)).toFixed(3)} 1)">${G(0, -190, spiegel(0, 0, um > 0 ? -1 : 1))}</g>`;
    s += flieg.slice(0, 5).join("") + (f > 118 ? M.zeichne(b) : "") + M.zeichne(p) + flieg[5];
    return s;
  }) };
})();

Object.assign(EFFEKTE, { p61bank, p61woerterbuch, p61balken, p61brille, p61griff, p61liste, p61organigramm, p61pinsel, p61pueree, p61schloss, p61schnuere, p61sprenger, p61strich, p61ufer, p61umzug, p61wischen });
}
