/* Metaphern, Paket 52: Andere Arten von Nebel (488 bis 495). Jeder Nebel ist aus einem anderen Material. Figuren aus kern/mensch.js */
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
const setze = (g, svg) => { if (g.p52 !== svg) { g.p52 = svg; g.innerHTML = svg; } };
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
const RP = "url(#p52-r)", grund = `<defs>${RASTER("p52-r")}<pattern id="p52-l" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="1.4" fill="${INK}"/></pattern></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`;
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
const eigen = zeichne => ({ baue(svg) { weisserHut("beanie"); svg.innerHTML = grund; this.g = svg.lastElementChild; }, zeige(f) { setze(this.g, zeichne(f)); } });
const RUHT = [{}, {}], SCHWER = { brauen: "tief", mund: "gepresst" };


/* ---- Nebel aus runden Schwaden: Kreise verschmelzen zu einer Form mit einem Umriss -------
   ballen([[x, y, r], …]) ; Kreise mit r < 3 fallen weg. mehr: SVG-Pfad einer Fläche, die dazugehört */
const kreise = (l, d) => l.map(([x, y, r]) => { const q = r + d; return `M${r1(x - q)},${r1(y)}a${r1(q)},${r1(q)} 0 1 0 ${r1(2 * q)},0a${r1(q)},${r1(q)} 0 1 0 ${r1(-2 * q)},0`; }).join("");
const ballen = (l, fill = WEISS, mehr = "", w = 5) => { l = l.filter(q => q[2] > 18); const a = kreise(l, w / 2) + mehr, b = kreise(l, -w / 2) + mehr; return l.length ? `<path d="${a}" fill="${INK}"/><path d="${b}" fill="${WEISS}"/>` + (fill !== WEISS ? `<path d="${b}" fill="${fill}"/>` : "") : ""; };
/* Kringel im Inneren: ein offener Bogen je Schwade */
const kringel = (x, y, r, li = 1) => r < 12 ? "" : `M${r1(x - li * r * .5)},${r1(y + r * .12)}A${r1(r * .52)},${r1(r * .52)} 0 1 ${li > 0 ? 1 : 0} ${r1(x + li * r * .3)},${r1(y + r * .36)}A${r1(r * .3)},${r1(r * .3)} 0 0 ${li > 0 ? 1 : 0} ${r1(x - li * r * .12)},${r1(y + r * .1)}`;
const blase = (x, y, a, b, sx, sy, fill = WEISS, w = 5) => {   // Oval mit Zipfel zur Spitze (sx, sy)
  const u = Math.atan2((sy - y) / b, (sx - x) / a), p = v => `${r1(x + a * Math.cos(v))},${r1(y + b * Math.sin(v))}`; return D(`M${p(u + .2)}A${r1(a)},${r1(b)} 0 1 1 ${p(u - .2)}L${r1(sx)},${r1(sy)}Z`, fill, w);
};
const fragt = (x, y, sx, sy, f, ab, dauer, g = 1) => { const v = f < ab || f > ab + dauer ? 0 : weg(f, ab, 7) * (1 - weg(f, ab + dauer - 6, 6)); return v < .05 ? "" : G(sx, sy, blase((x - sx), (y - sy), 74 * g, 62 * g, 0, 0) + `<text x="${x - sx}" y="${y - sy + 30 * g}" font-family="Zilla Slab, serif" font-weight="700" font-size="${88 * g}" text-anchor="middle" fill="${INK}">?</text>`, 0, v); };

/* ---- 488 Bodennebel: runde Schwaden ------------------------------------------------------ */
const p52boden = { n: 262, ...eigen(f => {
  const Y = 850, g = 3.7, ST = 54, SX = 1120, OBEN = Y - ST, AN = 112, AUF = 146, HOCH = 168;
  // Wie weit der Nebel an der Stelle x aufgerissen ist: erst rund um die Stufe, dann ganz nach rechts
  const weit = 330 * weg(f, AUF, 26), offen = x => { const d = Math.abs(x - SX - 90 - weit * .25) / Math.max(weit, 1); return weit < 4 ? 0 : M.weich(Math.min(Math.max((1.06 - d) / .2, 0), 1)); };
  const reihe = (y, r0, schritt, keim, tempo, hub) => { const l = []; const n = Math.ceil(2300 / schritt); for (let i = 0; i < n; i++) { const x = ((i * schritt + f * tempo) % (n * schritt) + n * schritt) % (n * schritt) - 190, z = zufall(keim + i), k = 1 - offen(x); if (k > .3) l.push([x, y - (hub * z + 6 * Math.sin(f * .05 + i * 1.7)) * k + 90 * (1 - k), (r0 * (.78 + .44 * zufall(keim + 50 + i)) + 3 * Math.sin(f * .07 + i)) * k, i]); } return l; };
  const kr = (l, k) => S(l.filter(q => q[2] > 40 && q[3] % k === 0).map(q => kringel(q[0], q[1], q[2], q[3] % 2 ? 1 : -1)).join(""), 3.5);
  // Dächer: Häuser stehen hinten, ihre Wände verschwinden im Nebel
  const haus1 = (x, b, h, form) => R(x, 600 - h, b, h + 210) + (form ? V([[x - 26, 600 - h], [x + b / 2, 600 - h - 130], [x + b + 26, 600 - h]], RP) : V([[x - 26, 600 - h], [x + 34, 600 - h - 104], [x + b - 34, 600 - h - 104], [x + b + 26, 600 - h]], RP)) + [0, 1].map(i => R(x + b * (.2 + .38 * i), 632 - h, b * .22, 74, PAPIER, 3.5) + S(`M${r1(x + b * (.31 + .38 * i))},${632 - h}v74`, 3.5)).join("");
  let s = NATUR.wolke(420, 190, 250) + NATUR.wolke(1500, 150, 280, { form: 1 });
  s += R(330, 330, 38, 90) + haus1(160, 270, 160, 1) + haus1(700, 330, 90, 0) + R(1640, 300, 40, 100) + haus1(1390, 300, 190, 1);
  // Boden mit Stufe; der Tritt ist grün, sobald man ihn sieht
  s += V([[60, Y - 60], [SX, Y - 60], [SX, Y + 34], [20, Y + 34]]) + R(20, Y + 34, SX - 20, 18) + V([[SX + 26, OBEN - 60], [1850, OBEN - 60], [1900, OBEN + 34], [SX, OBEN + 34]]) + V([[SX, OBEN + 34], [1900, OBEN + 34], [1900, Y + 52], [SX, Y + 52]]) + V([[SX + 26, OBEN - 60], [SX + 116, OBEN - 60], [SX + 100, OBEN + 34], [SX, OBEN + 34]], f >= AUF ? GRUEN : WEISS);
  const h1 = reihe(700, 92, 118, 3, .5, 46); s += ballen(h1) + kr(h1, 3);
  // Person: tastet sich vor, der Fuß findet die Stufe, dann geht es sicher weiter
  const sucht = f < AN - 4 ? [[52 + 12 * Math.sin(f * .16), 10], [66 + 10 * Math.sin(f * .16 + 1.8), 8]] : [[52, 10], [66, 8]];
  const arme = [{ winkel: sucht[0], hand: "offen" }, { winkel: sucht[1], hand: "offen" }], X0 = SX - 98;
  let p = spiel(f, { x: 330, y: Y, g, blick: 90, wer: "dutt", saat: 2, arme, augen: "gross", brauen: "sorge", mund: "klein", seh: [.5, .7] }, [[6, "geh", X0, { takt: 9, schritt: 17, arme }], [AN - 2, 8, { lehne: 5, seh: [.4, 1], kopf: { neig: 12 } }], ...(f >= HOCH + 34 ? [] : [])]);
  if (f >= HOCH + 34) p = spiel(f, { x: SX + 30, y: OBEN, g, blick: 90, wer: "dutt", saat: 2, ...FROH }, [[HOCH + 34, "geh", 1470, { takt: 7, schritt: 21 }], [HOCH + 72, 9, { blick: 45 }], [HOCH + 80, 9, { arme: [{ winkel: [18, 10] }, { winkel: [150, 14], hand: "offen" }] }]]);
  if (f >= AN && f < HOCH + 34) {
    // Tasten: vor, an die Kante, höher, auf den Tritt; danach steigt der Körper hinterher
    const [fx, fy, fw] = lauf(f, [[AN, X0, Y - 11, 0], [AN + 10, X0 + 40, Y - 14, -14], [AN + 16, X0 + 58, Y - 16, -8], [AN + 21, X0 + 34, Y - 26, -8], [AN + 28, X0 + 40, Y - 72, -16], [AN + 36, SX + 26, OBEN - 26, -8], [AN + 40, SX + 26, OBEN - 6, 0], [AN + 45, SX + 26, OBEN - 24, -10], [AN + 50, SX + 26, OBEN - 6, 0]]);
    const u = weg(f, HOCH, 22), v = weg(f, HOCH + 4, 26), a = weg(f, HOCH + 4, 10), px = mische(X0, SX + 30, u), py = mische(Y, OBEN, u), nx = mische(X0, SX + 30, v), ny = mische(Y, OBEN, v) - 46 * Math.sin(Math.PI * v);
    p = { ...p, x: px, y: py, arme, lehne: 5 + 13 * Math.sin(Math.PI * Math.min(u * 1.1, 1)), huefte: [0, 1 + 3 * Math.sin(Math.PI * anteil(f, AN + 20, 60))], beine: [{ fuss: [nx, ny], winkel: 36 * Math.sin(Math.PI * v) }, { fuss: [fx + 0 * u, fy], winkel: fw }] };
    if (f >= AUF + 4) p = { ...p, ...STAUNT, lehne: p.lehne, kopf: { neig: mische(12, 4, a) } };
    p.arme = [0, 1].map(i => ({ von: arme[i], nach: {}, t: weg(f, HOCH + 14, 18) }));
  }
  s += M.zeichne(p) + (f < AN + 20 ? treffer(f, AN + 15, SX - 6, Y - 40, 18, 44, 4, Math.PI * .8, Math.PI * 1.4) : "");
  // Vorderer Nebel, kniehoch, drei Lagen: Er schließt sich vor den Beinen
  const v1 = reihe(824, 62, 82, 200, -1, 26), v2 = reihe(900, 78, 104, 300, .8, 24), v3 = reihe(1032, 112, 124, 400, -.6, 26);
  return s + ballen(v1) + kr(v1, 3) + ballen(v2) + kr(v2, 4) + ballen(v3) + kr(v3, 3);
}) };

/* ---- 489 Nebel aus Punkten --------------------------------------------------------------- */
const p52punkte = { n: 250, ...eigen(f => {
  const Y = 850, g = 3.7, Z = 26, X0 = 640, Y0 = 66, NX = 47, NY = 31, FR = [22, 66, 110, 154], PX = 330;
  // Der Gegenstand: eine Gießkanne. Sie steht die ganze Zeit da
  const kx = 1200, ky = Y - 72, kanne = D(`M${kx - 170},${ky - 330}C${kx - 420},${ky - 380} ${kx - 440},${ky - 60} ${kx - 176},${ky - 70}`, "none", 5).replace('stroke-width="5"', 'stroke-width="54"') + D(`M${kx - 170},${ky - 330}C${kx - 420},${ky - 380} ${kx - 440},${ky - 60} ${kx - 176},${ky - 70}`, "none", 5).replace('stroke-width="5"', 'stroke-width="44"').replace(INK, WEISS) +
    V([[kx + 150, ky - 150], [kx + 392, ky - 408], [kx + 432, ky - 376], [kx + 166, ky - 40]]) + V([[kx + 350, ky - 470], [kx + 500, ky - 360], [kx + 440, ky - 344], [kx + 368, ky - 398]]) + S(`M${kx + 402},${ky - 418}l12,10m18,14l12,9`) + V([[kx - 190, ky - 400], [kx + 170, ky - 400], [kx + 196, ky], [kx - 216, ky]]) + V([[kx - 201, ky - 262], [kx + 180, ky - 262], [kx + 188, ky - 130], [kx - 208, ky - 130]], GRUEN) + V([[kx - 190, ky - 400], [kx - 160, ky - 440], [kx + 140, ky - 440], [kx + 170, ky - 400]], WEISS);
  let s = boden(60, 1870, Y, 130) + kanne;
  // Jede Zelle ist ein Stück Papier mit einem Punkt. Mit jeder Frage geht jede zweite, gleichmäßig verteilt
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], SOLL = [8, 12, 14, 16];
  let zellen = "", punkte = "";
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const b = B[(j % 4) * 4 + i % 4], q = b < 8 ? 0 : b < 12 ? 1 : b < 14 ? 2 : 3, ab = FR[q] + 10 + 9 * zufall(i * 31 + j * 7), u = 1 - weg(f, ab, 9); if (u <= .02) continue;
    const rand = Math.min(i, j, NX - 1 - i, NY - 1 - j), x = X0 + i * Z + Z / 2, y = Y0 + j * Z + Z / 2; if (rand < 3 && zufall(i * 13 + j * 57) > .3 + rand * .24) continue;
    const e = Z * u / 2 + .4, r = (rand < 3 ? 5.4 + rand : 8.2) * u * (1 + .08 * Math.sin(f * .12 + i * .7 + j * .5));
    zellen += `M${r1(x - e)},${r1(y - e)}h${r1(2 * e)}v${r1(2 * e)}h${r1(-2 * e)}z`; punkte += `M${r1(x - r)},${y}a${r1(r)},${r1(r)} 0 1 0 ${r1(2 * r)},0a${r1(r)},${r1(r)} 0 1 0 ${r1(-2 * r)},0`;
  }
  s += `<path d="${zellen}" fill="${PAPIER}"/><path d="${punkte}" fill="${INK}"/>`;
  // Person: beugt sich vor, fragt, schaut nach; jede Frage mit einer anderen Geste
  const GEST = [[{}, { winkel: [70, 40], hand: "offen" }], [{ winkel: [48, 46], hand: "offen" }, { winkel: [66, 34], hand: "offen" }], [{}, { winkel: [86, 6], hand: "zeigen" }], [{ winkel: [36, 90], hand: "offen" }, { winkel: [74, 30], hand: "offen" }]], plan = [];
  FR.forEach((t, i) => { plan.push([t - 8, 8, { arme: GEST[i], lehne: 9, augen: "gross", brauen: "skeptisch", mund: "staunen", kopf: { neig: -4 } }], [t + 13, 9, { arme: RUHT, lehne: 3, brauen: "hoch", mund: "klein", kopf: { neig: 6 } }]); });
  plan.push([FR[3] + 28, 9, { ...FROH, lehne: 0, brauen: "keine", kopf: { neig: -5 } }], [FR[3] + 34, 10, { arme: [{ winkel: [14, 10] }, { winkel: [160, 10], hand: "offen" }] }], [FR[3] + 62, 10, { arme: [{}, { winkel: [84, 8], hand: "offen" }], mund: "laecheln", kopf: { neig: 0 } }]);
  const p = spiel(f, { x: PX, y: Y, g, blick: 78, wer: "brille", saat: 4, mund: "klein", brauen: "hoch", seh: [.3, 0] }, plan), [hx, hy] = M.stelle(p).kopf;
  return s + M.zeichne(p) + FR.map(t => fragt(hx + 210, hy - 130, hx + 74, hy - 14, f, t, 26, 1.15)).join("");
}) };

/* ---- 490 Nebelmaschine: Nebel aus Linien ------------------------------------------------- */
const p52maschine = { n: 292, ...eigen(f => {
  const Y = 850, g = 3.5, PX = 400, LX = 850, MX = 1420, DX = 1770, VOLL = 78, ZIEHT = 214;
  let s = boden(60, 1880, Y, 150);
  // Rednerpult, dahinter die Person; der Schlauch läuft am Boden zur Maschine, das Kabel zur Dose
  const aus = f >= ZIEHT, dreht = f * 14 * (aus ? 0 : 1) + (aus ? ZIEHT * 14 + 90 * (1 - Math.exp(-(f - ZIEHT) / 8)) : 0);
  s += R(DX - 40, 560, 80, 80) + K(DX, 600, 25, WEISS, 3.5) + (aus ? K(DX - 9, 600, 3.5, INK, 3.5) + K(DX + 9, 600, 3.5, INK, 3.5) : "");
  const redet = f < 96, mundauf = Math.floor(f / 5) % 3, r = spiel(f, { x: PX - 6, y: Y - 34, g, blick: 60, wer: "hut", saat: 1, augen: "punkt", arme: [{ winkel: [34, 60], hand: "offen" }, { winkel: [70, 40], hand: "offen" }] }, [[16, 9, { arme: [{ winkel: [60, 40], hand: "offen" }, { winkel: [30, 60], hand: "offen" }] }], [34, 9, { arme: [{ winkel: [30, 70], hand: "offen" }, { winkel: [96, 24], hand: "offen" }] }], [54, 9, { arme: [{ winkel: [70, 30], hand: "offen" }, { winkel: [70, 30], hand: "offen" }] }], [ZIEHT + 8, 10, { arme: RUHT, ...SORGE, seh: [.7, 0] }], [ZIEHT + 48, 12, { blick: 20, seh: [-.6, .5], mund: "welle", kopf: { neig: 8 } }]]);
  s += M.zeichne({ ...r, mund: f < ZIEHT ? ["klein", "staunen", "lachen"][mundauf] : r.mund });
  s += V([[PX + 6, 660], [PX + 150, 640], [PX + 150, Y], [PX + 6, Y]]) + V([[PX - 16, 640], [PX + 170, 616], [PX + 170, 640], [PX - 16, 664]]) + R(PX + 44, 716, 66, 56, WEISS, 3.5) + haken(PX + 77, 742, 34, 3.5) + D(`M${PX + 40},${Y}v-34q38,-26 76,0v34z`, INK, 3.5);
  const SCHL = `M${PX + 78},${Y - 16}C${PX + 200},${Y + 50} ${LX + 60},${Y + 46} ${LX + 260},${Y + 20}S${MX - 240},${Y - 40} ${MX - 100},${Y - 34}`;
  s += S(SCHL, 34) .replace('stroke-width="5"', 'stroke-width="34"') + S(SCHL, 24, WEISS);
  s += R(MX - 104, Y - 150, 210, 150, INK) + R(MX - 122, Y - 60, 26, 52) + R(MX - 40, Y - 176, 84, 26) + G(MX + 20, Y - 76, K(0, 0, 50) + [0, 1, 2, 3].map(i => G(0, 0, D("M0,0Q26,-14 40,-6Q30,12 0,0Z", RP, 3.5), dreht + i * 90)).join("") + K(0, 0, 7, INK)) + S(`M${MX - 84},${Y - 126}h34m-34,18h34m-34,18h34`, 3.5, WEISS);
  // Zuhörer: sitzt, verschwindet im Nebel, folgt dem Schlauch, zieht den Stecker
  const hock = [LX, Y - 52]; const STEH = 106, GEHT = 122;
  s += R(LX - 62, Y - 58, 124, 20) + S(`M${LX - 46},${Y - 38}V${Y}M${LX + 46},${Y - 38}V${Y}`);
  const zug = weg(f, ZIEHT, 10), griff = [DX - 30 - 24 * zug, 600 + 76 * zug];
  let z;
  if (f < STEH) z = spiel(f, { x: LX, y: Y, g, blick: 270, wer: "afro", saat: 3, mund: "ruhig", sitz: [LX, Y - 56], beine: [{ fuss: [LX - 74, Y - 8] }, { fuss: [LX - 70, Y] }] }, [[40, 9, { ...STAUNT, mund: "klein", seh: [0, .8] }], [60, 9, { arme: [{ winkel: [70, 60], hand: "offen" }, { winkel: [86, 60], hand: "offen" }], brauen: "sorge" }]]);
  else {
    const auf = weg(f, STEH, 14);
    if (auf < 1) z = { x: LX, y: Y, g, blick: 270, wer: "afro", ...STAUNT, mund: "klein", sitz: [mische(LX, LX + 6, auf), mische(Y - 56, Y - 84, auf)], beine: [{ fuss: [LX - mische(74, 0, auf), Y - 8] }, { fuss: [LX - mische(70, 0, auf), Y] }], lehne: 16 * Math.sin(Math.PI * auf), lid: 0, arme: [[70, 60], [86, 60]].map(w => ({ von: { winkel: w, hand: "offen" }, nach: {}, t: auf })) };
    else z = spiel(f, { x: LX, y: Y, g, blick: 270, wer: "afro", saat: 3, ...STAUNT, mund: "klein" }, [[STEH + 14, 10, { blick: 90, seh: [.4, .9] }], [GEHT + 6, "geh", DX - 134, { takt: 6, schritt: 24 }]]);
  }
  if (f >= GEHT + 6) {
    const da = spiel(f, { ...z }, []), an = ZIEHT - 24;
    if (f >= an) { const u = weg(f, an, 14), los = weg(f, ZIEHT + 22, 12); z = { x: DX - 134, y: Y, g, blick: 90, wer: "afro", lid: 0, augen: f < ZIEHT + 2 ? "punkt" : "froh", brauen: f < ZIEHT + 2 ? "tief" : "keine", mund: f < ZIEHT + 2 ? "gepresst" : "lachen", lehne: 6 * u - 12 * zug, beine: undefined, arme: [{ von: {}, nach: { zu: [griff[0] - 40, griff[1] + 4], hand: "faust", haelt: true }, t: u }, { winkel: [12, 10] }] }; if (los > 0) z = spiel(f, { ...z, arme: [{ zu: [griff[0] - 40, griff[1] + 4], hand: "faust", haelt: true }, { winkel: [12, 10] }] }, []); }
    else z = { ...z, kopf: { neig: 12 }, seh: [.4, .9] };
  }
  const stecker = f >= ZIEHT ? griff : [DX - 26, 600];
  const kabel = S(`M${MX + 106},${Y - 40}C${MX + 190},${Y + 30} ${r1(stecker[0] - 90)},${Y - 20 - 60 * zug} ${r1(stecker[0] - 40)},${r1(stecker[1])}`);
  const st = R(stecker[0] - 42, stecker[1] - 20, 44, 40, GRUEN) + (aus ? S(`M${r1(stecker[0] + 2)},${r1(stecker[1] - 9)}h20m-20,18h20`) : "");
  // Der Nebel: Bänder aus Wellenlinien. Er quillt unter dem Pult hervor, wächst Lage um Lage und fällt am Ende zusammen
  const N = 14, da = i => weg(f, 12 + i * 5, 26);
  const band = i => {
    const v = da(i), sinkt = weg(f, ZIEHT + 6 + (N - i) * 1.6, 26); if (v < .02 || sinkt > .97) return "";
    // Ohne Strom zieht der Nebel ab: Die oberen Bänder laufen zuerst nach links hinaus, die unteren folgen
    const y = Y + 30 - i * 50 * (1 - .3 * sinkt), li = PX + 78 - (PX + 260) * weg(f, 12 + i * 5, 34), re = PX + 78 + (mische(960, 640, i / N) + 120 * Math.sin(i * 2.3)) * weg(f, 12 + i * 5, 40) - 1700 * sinkt, d = (84 + 18 * Math.sin(i * 1.7)) * v;
    const welle = (x, k) => (17 * Math.sin(x / 58 + f * .085 * (i % 2 ? 1 : -1) + i * 1.9 + k) + 7 * Math.sin(x / 31 - f * .06 + i)) * v, h = x => Math.sin(Math.min(Math.max((re - x) / 330, 0), 1) * Math.PI / 2);
    const zeile = (k, ende) => { const p = []; for (let x = li; x <= re - ende; x += 14) p.push([x, y - d * k * h(x) + welle(x, k * .8) * (.35 + .65 * h(x)) - (1 - h(x)) * d * .45]); return p; }, zug = p => p.length > 1 ? "M" + p.map(q => q.map(r1).join(",")).join("L") : "";
    const o = zeile(1, 0), u = zeile(-.15, 0); if (o.length < 3) return "";
    const rand = zug(o.concat(u.reverse())); return `<path d="${rand}Z" fill="${WEISS}"/>` + S(rand) + S((d < 34 ? [] : [.74, .48, .22]).map((k, j) => zug(zeile(k, 90 + 70 * ((i + j) % 3)))).join(""), 3.5);
  };
  let nebel = ""; for (let i = N - 1; i >= 0; i--) nebel += band(i);
  return s + kabel + (f >= ZIEHT - 24 ? "" : st) + M.zeichne({ ...z, ding: f >= ZIEHT - 24 ? st : "" }) + (f >= ZIEHT && f < ZIEHT + 6 ? strahlen(DX - 20, 600, 60 + (f - ZIEHT) * 5, 96 + (f - ZIEHT) * 6, 6, -2.4, 2.4) : "") + nebel;
}) };

/* ---- 491 Hauch auf der Scheibe: feiner Beschlag ------------------------------------------ */
const p52hauch = { n: 118, ...eigen(f => {
  const g = 8.6, B = [250, 60, 1420, 800], PF = [1268, 456], SL = [1606, 60];
  // Person hinter dem Glas, nah: holt Luft, haucht, staunt über den Pfeil und folgt ihm mit dem Finger
  const luft = weg(f, 6, 10), aus = weg(f, 18, 7) * (1 - weg(f, 50, 8)), sieht = weg(f, 58, 9), zeigt = weg(f, 76, 12);
  const ruhe = { x: 610, y: 1220, g, blick: 40, wer: "zopf", strich: 6, augen: "punkt", mund: "ruhig", lid: f < 58 ? 0 : M.lid(f, 5) };
  let p = f < 18 ? { ...ruhe, lehne: -5 * luft, kopf: { neig: -5 * luft }, brauen: "hoch", mund: luft > .5 ? "klein" : "ruhig" } : { ...ruhe, lehne: -5 + 15 * aus + 5 * sieht, kopf: { neig: -5 + 9 * aus + 3 * sieht }, augen: aus > .5 ? "zu" : "punkt", mund: aus > .3 ? "staunen" : "klein" };
  if (f >= 58) { p = { ...p, augen: "gross", brauen: "hoch", mund: f < 80 ? "staunen" : "lachen", seh: [.9 * sieht, -.3 * sieht] }; if (zeigt > 0) p.arme = [{}, { von: {}, nach: { zu: [880, 372], hand: "zeigen", lage: "vorn" }, t: zeigt }]; }
  let s = R(B[0], B[1], B[2], B[3], PAPIER);
  // Im Zimmer hängt ein Schlüssel. Er war immer da, erst der Pfeil zeigt auf ihn
  const pendelt = 5 * Math.sin(f * .07); s += G(SL[0], SL[1], S("M0,0V74") + `<path d="M0,66a34,34 0 1 1 -.1,0ZM0,84a16,16 0 1 0 .1,0Z" fill-rule="evenodd" fill="${f >= 66 ? GRUEN : WEISS}" stroke="${INK}" stroke-width="5"/>` + V([[-9, 133], [9, 133], [9, 226], [38, 226], [38, 208], [24, 208], [24, 192], [9, 192], [9, 240], [-9, 240]], f >= 66 ? GRUEN : WEISS), pendelt);
  s += `<defs><clipPath id="p52-gl"><rect x="${B[0]}" y="${B[1]}" width="${B[2]}" height="${B[3]}"/></clipPath></defs><g clip-path="url(#p52-gl)">${M.zeichne(p)}</g>`;
  // Atem als kurze Striche vom Mund, dann der Beschlag: weiße Fläche mit feinen Punkten, der Pfeil bleibt frei
  const v = weg(f, 22, 36); 
  if (v > 0) {
    const l = [...Array(26)].map((_, i) => { const w = i * 2.4, d = 36 * Math.sqrt(i) * 1.3, st = Math.min(Math.max(v * 1.7 - i / 26 * .7, 0), 1); return [PF[0] + d * Math.cos(w) * 1.28, PF[1] + d * Math.sin(w) * .92, (96 + 26 * zufall(i)) * haus(st)]; });
    const pfeil = `M${PF[0] - 190},${PF[1] + 120}L${PF[0] - 20},${PF[1] + 6}L${PF[0] + 150},${PF[1] - 96}M${PF[0] + 26},${PF[1] - 118}L${PF[0] + 156},${PF[1] - 100}L${PF[0] + 104},${PF[1] + 22}`, tropf = (x, y, n) => `M${x},${y}v${r1(n * weg(f, 62, 44))}`;
    s += NATUR.moire("p52-hm", f, { tempo: .5, tinte: .95 }) + `<mask id="p52-hk"><rect width="${W}" height="${H}" fill="#fff"/><path d="${pfeil}" fill="none" stroke="#000" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><path d="${tropf(PF[0] - 176, PF[1] + 130, 96)}${tropf(PF[0] + 108, PF[1] + 20, 130)}" fill="none" stroke="#000" stroke-width="13" stroke-linecap="round"/></mask>`;
    s += `<g mask="url(#p52-hk)"><path d="${kreise(l.filter(q => q[2] > 3), 0)}" fill="url(#p52-hm)"/></g>`;
  }
  if (aus > .1 && f < 50) s += S([0, 1, 2].map(i => { const u = ((f - 18) / 12 + i / 3) % 1, a = -.34 + i * .34, x = 800 + 130 * u, y = 520 - 30 * u + a * 150 * u; return `M${r1(x)},${r1(y)}q18,-10 34,-2`; }).join(""), 5);
  // Rahmen und Fensterbank liegen vor der Person, ein Glanz oben links
  s += S("M330,250L470,110M330,330L520,140", 5) + `<path d="M190,0H1730V900H190ZM250,60V860H1670V60Z" fill="${WEISS}" fill-rule="evenodd" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + R(120, 900, 1680, 46) + S("M190,0L250,60M1730,0L1670,60M190,900L250,860M1730,900L1670,860", 5);
  return s;
}) };

/* ---- 492 Sitzung im Dampfbad: Dampf aus gepunkteten Ballen, die aufsteigen ------------------ */
const p52dampf = { n: 276, ...eigen(f => {
  const Y = 850, g = 3.3, SITZ = Y - 50, XS = [745, 950, 1155], L0 = 610, R0 = 1310, OB = 300, STEHT = 116, AUF = 152;
  const tuer = weg(f, AUF, 16), klar = weg(f, AUF + 6, 60), k = mische(1.42, 1.06, weg(f, AUF + 10, 54)), kx = 960, ky = 610;
  // Die Kabine: so klein, dass die Bank gerade hineinpasst
  let s = boden(430, 1640, Y, 130) + V([[L0, OB], [R0, OB], [R0, Y], [L0, Y]]) + S([...Array(6)].map((_, i) => `M${L0},${OB + 78 * (i + 1)}H${R0}`).join("") + [...Array(7)].map((_, j) => [...Array(7)].map((_, i) => { const x = L0 + 100 * i + (j % 2 ? 50 : 100); return x < R0 ? `M${x},${OB + 78 * j}V${Math.min(OB + 78 * (j + 1), Y)}` : ""; }).join("")).join(""), 3.5) + V([[L0 - 34, OB], [L0 - 6, OB - 46], [R0 + 6, OB - 46], [R0 + 34, OB]]) + R(L0 - 22, OB, 22, Y - OB) + R(R0, OB, 22, 60);
  s += R(L0 + 24, SITZ, R0 - L0 - 60, 20) + S(`M${L0 + 60},${SITZ + 20}V${Y}M${R0 - 80},${SITZ + 20}V${Y}M955,${SITZ + 20}V${Y}`);
  // Dampf: Ballen steigen auf der Stelle nach oben und fangen unten wieder an; bei offener Tür ziehen sie hinaus
  const dampf = (n, keim, r0, frei) => { const l = []; for (let i = 0; i < n; i++) {
    const z = q => zufall(keim + i * 7 + q), hoch = ((z(1) + f * (.0022 + .0012 * z(2))) % 1 + 1) % 1; let x = 180 + 1560 * ((i + .5 * z(3)) / n * 3.0 % 1) + 22 * Math.sin(f * .05 + i), y = 1010 - 900 * hoch, r = r0 * (.75 + .5 * z(4)) * Math.min(hoch * 9, (1 - hoch) * 9, 1);
    if (frei) { const e = Math.hypot((x - 950) / 400, (y - 600) / 235); r *= M.weich((e - .82) / .4); }
    const t = haus(anteil(f, AUF + 8 + 30 * z(5) + 14 * Math.max(0, (R0 - x) / 1100), 38)); if (t > 0) { const v = 1 - t; x = v * v * x + 2 * v * t * (R0 + 10) + t * t * (1700 + 260 * z(6)); y = v * v * y + 2 * v * t * 620 + t * t * (120 + 260 * z(2)); r *= 1 - t * .98; }
    l.push([x, y, r, i]); }
    // Ein fester Ring hält die Schwaden rund um die Bank geschlossen
    if (frei) for (let i = 0; i < 46; i++) { const ring = i < 18 ? 0 : 1, w = ring ? (i - 18) / 28 * Math.PI * 2 : i / 18 * Math.PI * 2, a = [1.42, 2.02][ring] + .05 * Math.sin(f * .05 + i * 2.1), x0 = 950 + 400 * a * Math.cos(w), y0 = 610 + 262 * a * Math.sin(w), t = haus(anteil(f, AUF + 10 + 16 * Math.max(0, (1750 - x0) / 1700), 36)), v = 1 - t; l.push([v * v * x0 + 2 * v * t * (R0 + 10) + t * t * (1760 + 9 * i), v * v * y0 + 2 * v * t * 620 + t * t * (100 + 6 * i), (ring ? 190 : 142) * (1 - t * .98), 1]); }
    return ballen(l, "url(#p52-l)") + S(l.filter(q => q[2] > 44 && q[3] % 6 === 0).map(q => kringel(q[0], q[1], q[2] * .9, q[3] % 4 ? 1 : -1)).join(""), 3.5); };
  const wand = 1 - weg(f, AUF + 8, 26); s += dampf(96, 11, 150, false);
  // Tür in der rechten Wand: Sie schwingt nach außen
  const tb = 150 * tuer, tx = R0 + 11; const tuerblatt = tuer > .04 ? V([[tx, OB + 60], [tx + tb, OB + 60 + 26 * tuer], [tx + tb, Y + 30 * tuer], [tx, Y]]) + K(tx + tb * .8, 640, 15, GRUEN) : R(R0, OB + 60, 22, Y - OB - 60) + R(R0 - 13, 625, 13, 40, GRUEN);
  // Das Protokoll wellt sich, wird weich und hängt am Ende über den Händen
  const nass = weg(f, 14, 96), px = XS[1], py = 690, bl = [], br = 128, ho = 150;
  const welle = (u, v) => { const x = px - br / 2 + br * u, rand = Math.abs(u - .5) * 2; return [x + 4 * nass * Math.sin(v * 9 + f * .06), py - ho * .55 + ho * v + nass * (46 * rand * rand * (.4 + .6 * v) + 11 * Math.sin(u * 9 + v * 3 + f * .08))]; };
  for (let i = 0; i <= 10; i++) bl.push(welle(i / 10, 0)); for (let i = 1; i <= 8; i++) bl.push(welle(1, i / 8)); for (let i = 9; i >= 0; i--) bl.push(welle(i / 10, 1)); for (let i = 7; i > 0; i--) bl.push(welle(0, i / 8));
  const blatt = V(bl) + S([.2, .38, .56, .74].map((v, j) => "M" + [...Array(9)].map((_, i) => welle(.16 + (j === 3 ? .4 : .68) * i / 8, v).map(r1).join(",")).join("L")).join(""), 3.5);
  let tropfen = ""; for (let i = 0; i < 9; i++) { const ab = 40 + i * 21, t = f - ab, [x, y] = welle([.1, .9, .5][i % 3], 1), yt = y + 8 + .5 * t * t; if (t >= -8 && t < 0) tropfen += G(x, y + 6, D("M0,-10Q8,4 0,9Q-8,4 0,-10Z", WEISS, 3.5), 0, (t + 9) / 8); else if (t >= 0 && yt < Y - 10) tropfen += G(x, yt, D("M0,-12Q8,4 0,9Q-8,4 0,-12Z", WEISS, 3.5)); }
  const sitzt = (x, q) => ({ x, y: Y, g, sitz: [x, SITZ - 4], beine: [{ fuss: [x - 26, Y] }, { fuss: [x + 26, Y] }], lid: M.lid(f, x), ...q });
  const matt = { augen: "halb", brauen: "sorge", mund: "schief" }, nick = 3 * Math.sin(f * .07);
  const p1 = folge(f, [[0, 1, { augen: "punkt", brauen: "keine", mund: "ruhig", kopf: { neig: 0 }, arme: [{ winkel: [20, 40] }, { winkel: [20, 40] }] }], [34, 14, { ...matt, kopf: { neig: 9 }, arme: [{ winkel: [20, 40] }, { winkel: [20, 40] }] }], [AUF + 18, 12, { ...STAUNT, kopf: { neig: 0 }, seh: [.9, 0], arme: [{ winkel: [20, 40] }, { winkel: [20, 40] }] }]]);
  s += M.zeichne(sitzt(XS[0], { wer: "dutt", ...p1, kopf: { neig: p1.kopf.neig + (f < AUF ? nick : 0) } }));
  const p2 = folge(f, [[0, 1, { augen: "punkt", brauen: "keine", mund: "ruhig", seh: [0, .8] }], [50, 12, { augen: "gross", brauen: "sorge", mund: "welle", seh: [0, .9] }], [AUF + 22, 12, { ...STAUNT, seh: [.9, -.2] }]]), griff = [[px - 62, py + 8 + 20 * nass], [px + 62, py + 8 + 20 * nass]];
  s += M.zeichne(sitzt(XS[1], { wer: "brille", ...p2, arme: griff.map(q => ({ zu: q, hand: "faust", lage: "vorn", haelt: true })), ding: blatt })) + tropfen;
  // Die dritte Person hält es nicht mehr aus: steht auf, dreht sich zur Tür, drückt sie auf
  let p3; const h0 = folge(f, [[0, 1, { augen: "punkt", brauen: "keine", mund: "ruhig", arme: [{ winkel: [20, 40] }, { winkel: [20, 40] }] }], [56, 10, { augen: "kneifen", brauen: "sorge", mund: "gepresst", arme: [{ winkel: [20, 40] }, { winkel: [20, 40] }] }], [78, 10, { augen: "halb", brauen: "sorge", mund: "staunen", arme: [{ winkel: [20, 40] }, { winkel: [52, 120], hand: "offen" }] }]]);
  if (f < STEHT) p3 = sitzt(XS[2], { wer: "locken", ...h0 });
  else { const u = weg(f, STEHT, 14); p3 = u < 1 ? { ...sitzt(XS[2], { wer: "locken", ...h0 }), sitz: [XS[2], mische(SITZ - 4, Y - 80, u)], lehne: 0, arme: h0.arme.map(q => ({ von: q, nach: {}, t: u })) } : spiel(f, { x: XS[2], y: Y, g, blick: 0, wer: "locken", saat: 7, brauen: "tief", mund: "gepresst" }, [[STEHT + 14, 10, { blick: 90 }], [STEHT + 24, 10, { arme: [{ zu: [R0 - 14, 640], hand: "offen" }, { zu: [R0 - 14, 610], hand: "offen" }], lehne: 9 }], [AUF, 14, { arme: [{ winkel: [78, 6], hand: "offen" }, { winkel: [84, 6], hand: "offen" }], lehne: 12 }], [AUF + 22, 12, { arme: RUHT, lehne: 0, ...GROSS, mund: "klein" }], [AUF + 58, 12, { blick: 0, brauen: "sorge", mund: "schief" }], [AUF + 74, 12, { arme: [{ winkel: [56, 66], hand: "offen" }, { winkel: [56, 66], hand: "offen" }] }]]); }
  s += (f < AUF ? tuerblatt : "") + M.zeichne(p3) + (f >= AUF ? tuerblatt : "") + dampf(84, 400, 128, true);
  return `<g transform="translate(${r1(960 - kx * k)} ${r1(mische(560, 590, klar) - ky * k)}) scale(${Math.round(k * 1000) / 1000})">${s}</g>`;
}) };

/* ---- 493 Nebel aus Sprechblasen ------------------------------------------------------------- */
const p52blasen = { n: 272, ...eigen(f => {
  const Y = 850, g = 3.7, AX = 250, BX = 1670, MY = 566, SP = 170, DURCH = 186;
  let s = boden(60, 1860, Y);
  const redet = f < 150, A = spiel(f, { x: AX, y: Y, g, blick: 80, wer: "hut", saat: 2, augen: "punkt", arme: [{ winkel: [20, 50], hand: "offen" }, { winkel: [70, 40], hand: "offen" }] }, [[20, 9, { arme: [{ winkel: [66, 40], hand: "offen" }, { winkel: [26, 60], hand: "offen" }] }], [44, 9, { arme: [{ winkel: [20, 50], hand: "offen" }, { winkel: [104, 26], hand: "offen" }], augen: "zu" }], [70, 9, { arme: [{ winkel: [80, 30], hand: "offen" }, { winkel: [80, 30], hand: "offen" }] }], [98, 9, { arme: [{ winkel: [24, 60], hand: "offen" }, { winkel: [96, 26], hand: "zeigen" }], augen: "froh" }], [126, 9, { arme: [{ winkel: [60, 50], hand: "offen" }, { winkel: [40, 60], hand: "offen" }] }], [152, 10, { arme: RUHT, augen: "punkt", mund: "ruhig" }], [DURCH + 22, 8, { ...STAUNT }], [DURCH + 48, 10, { augen: "froh", mund: "laecheln", brauen: "keine", kopf: { neig: 6 } }], [DURCH + 56, 10, { arme: [{ winkel: [58, 40], hand: "offen" }, { winkel: [66, 40], hand: "offen" }] }]]);
  const B = spiel(f, { x: BX, y: Y, g, blick: 272, wer: "zopf", saat: 6, mund: "ruhig" }, [[50, 9, { ...GROSS, mund: "klein", brauen: "skeptisch" }], [84, 10, { kopf: { neig: -10 }, seh: [0, -.8], arme: [{}, { winkel: [30, 140] }] }], [112, 10, { kopf: { neig: 12 }, seh: [0, .8] }], [142, 10, { kopf: { neig: 0 }, seh: [0, 0], brauen: "tief", arme: RUHT }], [SP - 6, 8, { augen: "punkt", brauen: "keine", mund: "staunen", lehne: 5, arme: [{ winkel: [70, 20], hand: "zeigen" }, {}] }], [DURCH + 16, 10, { augen: "froh", mund: "laecheln", lehne: 0 }], [DURCH + 34, 10, { arme: RUHT }]]);
  s += M.zeichne({ ...A, mund: redet ? ["klein", "staunen", "lachen"][Math.floor(f / 5) % 3] : A.mund }) + M.zeichne(B);
  // Jede leere Blase wächst am Mund, steigt auf und schiebt sich an ihren Platz in der Wand
  const sp = 5, ze = 7, [ax, ay] = M.stelle(A).kopf, reihenfolge = [...Array(sp * ze)].map((_, i) => i).sort((a, b) => (Math.floor(b / sp) + zufall(b) * 2.4) - (Math.floor(a / sp) + zufall(a) * 2.4));
  // Die kleine Blase fliegt durch die Wand; hinter ihr bleibt ein Gang offen
  const flugt = anteil(f, SP + 6, 58), kx = mische(BX - 130, AX + 236, flugt * flugt * (3 - 2 * flugt)), vorn = f < SP + 6 ? 1e4 : kx - 130;
  const L = []; for (let n = 0; n < sp * ze; n++) {
    const i = reihenfolge[n], ab = 4 + n * 4, t = anteil(f, ab, 34); if (t <= 0) continue; const u = haus(t), sx = i % sp, sy = Math.floor(i / sp), zx = 610 + sx * 172 + (sy % 2 ? 60 : 0) + 24 * zufall(i + 5), zy = 130 + sy * 112 + 20 * zufall(i + 9), a = 112 + 22 * zufall(i + 20), b = 82 + 14 * zufall(i + 40), v = 1 - u;
    let x = v * v * (ax + 100) + 2 * v * u * (ax + 260) + u * u * zx, y = v * v * (ay + 10) + 2 * v * u * (zy - 190) + u * u * zy + 5 * Math.sin(f * .06 + i), k = .16 + .84 * haus(anteil(f, ab, 20));
    // Ausweichen nach oben und unten, sobald die Spitze der Reihe hier ankommt; nah am Rand federn sie nach
    const weicht = M.weich((x + 60 - vorn) / 190), d = y - MY, hw = 178 * weicht; if (Math.abs(d) < hw + 60 && weicht > 0) { y = MY + (d < 0 ? -1 : 1) * mische(Math.abs(d), hw + (Math.abs(d)) * .34, weicht); k *= 1 - .16 * weicht; }
    L.push([n, x, y, a * k, b * k]);
  }
  s += L.map(([n, x, y, a, b]) => blase(x, y, a, b, x - a * 1.02, y + b * 1.12)).join("");
  // Klare Sprache: eine kleine Blase mit einem Haken
  if (f >= SP) { const [bx, by] = M.stelle(B).kopf, w = weg(f, SP, 7), px = f < SP + 6 ? BX - 130 : kx, py = MY + 6 * Math.sin(f * .08) - 10; s += G(px, py, blase(0, 0, 78, 64, 88, 50, GRUEN) + haken(0, 0, 58, 12).replace('stroke-width="5"', 'stroke-width="10"'), 0, Math.max(w, .05)) + (f > SP + 8 && f < SP + 52 ? S(`M${r1(px + 112)},${r1(py - 24)}h44M${r1(px + 118)},${r1(py + 4)}h60M${r1(px + 112)},${r1(py + 32)}h40`) : ""); }
  return s;
}) };

/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
/* Fassungen eines Motivs, das aus einem Baustein mit fertigem Ablauf entsteht: mach(v) liefert je Fassung ein eigenes Motiv; ohne Angabe gilt die erste */
const fassungen = (varianten, mach) => { const F = Object.fromEntries(Object.keys(varianten).map(v => [v, mach(v)])), erste = Object.values(F)[0]; return { n: erste.n, varianten, baue(el, v) { this.e = Object.create(F[v] || erste); this.e.baue(el); }, zeige(f) { this.e.zeige(f); } }; };
/* ---- 494 Nebelhorn: Nebel aus liegenden Streifen ------------------------------------------------ */
const p52TEXTE = ["ERLAUBT", "UNTERSAGT"];
const p52horn = { ...fassungen({ allein: "Der Ton schiebt eine Gasse frei", bojen: "Links und rechts der Gasse je eine Boje mit Schild" }, art => ({ n: 282, ...eigen(f => {
  const mitBojen = art === "bojen", ziel = mitBojen ? 872 : 1060;
  // Boje mit Schild: Tonne im Wasser, Gitter, Schild; dunkel trägt das Verbot
  const boje = (x, t, dunkel) => { const y = NATUR.wellenhoehe(f, x, { oben: 800, welle: 11, laenge: 260 }), b = t.length * 21 + 44; return G(x, y, D("M-58,-26H58L46,60H-46Z", WEISS) + D("M-54,2H54L49,30H-49Z", INK, 3.5) + S("M-34,-26L-20,-84M34,-26L20,-84M-27,-54H27M-34,-26L24,-54M34,-26L-24,-54", 5) + R(-b / 2, -152, b, 72, dunkel ? INK : WEISS) + wort(t, 0, -116, 35, dunkel ? WEISS : INK), 4.5 * Math.sin(f * .06 + x)); };
  const MEER = 800, HX = 1280, HY = 520, TON = [58, 136], g = 2.7, FAHRT = 128;
  const weit = weg(f, FAHRT, 120), bx = mische(390, ziel, weit * weit * (3 - 2 * weit)), hebt = NATUR.wellenhoehe(f, bx, { oben: MEER, welle: 11, laenge: 260 }) + 4, neigt = 2.4 * Math.sin(f * .07);
  let s = "";
  // Mole mit Wärterhaus und Horn
  s += V([[1390, 716], [1960, 716], [1960, 1000], [1420, 1000]]) + S("M1396,762H1950M1404,824H1950M1480,716v46M1600,716v46M1760,716v46M1680,762v62M1840,762v62", 3.5) + R(1730, 430, 260, 286) + V([[1700, 430], [1790, 316], [1990, 316], [1990, 430]], RP) + R(1800, 500, 74, 84, PAPIER, 3.5) + S("M1837,500v84M1800,542h74", 3.5);
  const ton = TON.findIndex(t => f >= t && f < t + 46), beb = ton >= 0 ? 3 * Math.sin(f * 2.1) : 0, atmet = ton >= 0 ? 1 + .05 * Math.sin((f - TON[ton]) * .5) : 1;
  s += S(`M1450,716V${HY + 20}M1510,716L1450,${HY + 60}`, 5) + G(HX + beb, HY, D("M0,-104Q60,-30 210,-26H262V26H210Q60,30 0,104Z", GRUEN) + `<ellipse cx="0" cy="0" rx="26" ry="104" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + `<ellipse cx="4" cy="0" rx="12" ry="54" fill="${INK}" stroke="${INK}" stroke-width="3.5"/>`, 0, atmet);
  // Wärterin zieht am Hebel, der Ton kommt
  const zieht = Math.max(...TON.map(t => weg(f, t - 10, 9) * (1 - weg(f, t + 40, 10)))), hebel = [1586, HY - 60 + 74 * zieht];
  s += S(`M1552,${HY}L${r1(hebel[0])},${r1(hebel[1])}`, 5) + K(1552, HY, 11) + K(hebel[0], hebel[1], 10);
  s += M.zeichne(spiel(f, { x: 1638, y: 716, g: 2.4, blick: 270, wer: "kappe", saat: 3, lehne: 0, arme: [{ zu: hebel, hand: "faust" }, { winkel: [10, 8] }] }, [[TON[0] - 10, 9, { brauen: "tief", mund: "gepresst", lehne: 6 }], [TON[1] + 50, 10, { brauen: "keine", mund: "laecheln", lehne: 0, arme: [{}, {}] }], [TON[1] + 62, 12, { blick: 330, seh: [-.7, .3] }], [TON[1] + 78, 10, { ...FROH, arme: [{ winkel: [12, 8] }, { winkel: [136, 18], hand: "offen" }] }]]));
  // Boot mit Person: steht still, ruft, hört den Ton, rudert los
  const rud = f >= FAHRT && weit < 1, sch = Math.sin((f - FAHRT) * .19), P = [0, -4], sx = -14, kopfw = f < TON[0] ? 10 * Math.sin(f * .07) : 0;
  const hand = rud ? [20 + 22 * sch, -96 + 12 * Math.cos((f - FAHRT) * .19)] : [26, -92], blatt = rud ? [110 - 74 * sch, 48 - 26 * Math.max(Math.cos((f - FAHRT) * .19), 0)] : [96, 10];
  const person = M.zeichne({ x: sx, y: 20, g, blick: 90, wer: "beanie", sitz: [sx, -34], beine: [{ fuss: [sx + 60, 14] }, { fuss: [sx + 66, 10] }], arme: [{ zu: hand, hand: "faust" }, { zu: [hand[0] + 6, hand[1] + 2], hand: "faust" }], lehne: rud ? 10 * sch : 0, lid: M.lid(f, 4), kopf: { neig: kopfw }, ...(f < TON[0] + 10 ? { augen: "gross", brauen: "sorge", mund: "klein" } : f < FAHRT ? STAUNT : { augen: "punkt", brauen: "keine", mund: "laecheln" }) });
  const boot = G(bx, hebt, person + stange(hand, blatt, 9) + G(blatt[0], blatt[1], D("M-10,-6L10,-6L16,44Q0,56 -16,44Z"), rud ? -20 * sch : -12) + D("M-170,-34H176Q160,42 96,46H-104Q-150,40 -170,-34Z") + S("M-164,-10H170", 3.5), neigt);
  // Schall: Bögen vom Horn nach links; hinter der ersten Front weicht der Nebel
  const front = f < TON[0] ? 0 : Math.max(17 * (f - TON[0]) - 40, 0), achse = x => mische(HY, 690, Math.min(Math.max((HX - x) / 900, 0), 1)), halb = x => 120 + 95 * Math.min(Math.max((HX - x) / 900, 0), 1);
  let schall = ""; TON.forEach(t => [0, 9, 18, 27].forEach(d => { const r = 17 * (f - t - d) + 40; if (f < t + d || r > 1250) return; const w = .24, dreh = -Math.PI - .17; schall += `M${r1(HX - 20 + r * Math.cos(dreh - w))},${r1(HY + r * Math.sin(dreh - w))}A${r1(r)},${r1(r)} 0 0 0 ${r1(HX - 20 + r * Math.cos(dreh + w))},${r1(HY + r * Math.sin(dreh + w))}`; }));
  // Eine Schwade läuft an beiden Enden spitz aus; wo der Schall war, weicht sie nach oben oder unten aus
  const streif = (keim, zeilen, y0, dy, vorn) => { let t = ""; for (let j = 0; j < zeilen; j++) for (let i = 0; i < 5; i++) {
    const z = q => zufall(keim + j * 11 + i * 5 + q), b = 430 + 300 * z(1), h = 62 + 30 * z(2), RE = HX - 70 - 150 * z(5), LI = -b, sp = RE - LI, u = ((i / 5 + .16 * z(3) + (j % 2 ? .1 : 0) + f * (.0003 + .0004 * z(4)) * (j % 2 ? 1 : -1)) % 1 + 1) % 1, m = LI + sp * u; let y = y0 + j * dy + 10 * (z(6) - .5) + 5 * Math.sin(f * .05 + i + j), br = b * Math.min(u * 9, (1 - u) * 5, 1), ho = h * Math.min(u * 9, (1 - u) * 5, 1);
    const da = M.weich((front - (HX - m) - 60) / 230), ac = achse(m), hh = halb(m), d = y - ac; if ((vorn ? d > -hh - 70 : Math.abs(d) < hh + 70) && da > 0) { const oben = d < 40; y = mische(y, oben ? ac - hh - 60 - 70 * z(7) : Math.max(ac + hh, 890) + 46 * z(7), da); ho *= 1 - .3 * da; }
    if (y > 960 || Math.min(u * 9, (1 - u) * 5) < .34) continue; const l = m - br / 2, q = k => `M${r1(l)},${r1(y)}C${r1(l + br * .24)},${r1(y - ho * k)} ${r1(l + br * .62)},${r1(y - ho * k * 1.05)} ${r1(l + br)},${r1(y + ho * .12)}`;
    t += D(`${q(.72)}C${r1(l + br * .74)},${r1(y + ho * .74)} ${r1(l + br * .3)},${r1(y + ho * .6)} ${r1(l)},${r1(y)}Z`) + S(`M${r1(l + br * .24)},${r1(y - ho * .06)}q${r1(br * .2)},${r1(-ho * .16)} ${r1(br * .4)},0M${r1(l + br * .4)},${r1(y + ho * .2)}q${r1(br * .1)},${r1(-ho * .08)} ${r1(br * .2)},0`, 3.5);
  } return t; };
  const hinten = streif(3, 13, 90, 56, false), vorn = streif(900, 4, 600, 66, true);
  if (mitBojen) s += boje(540, p52TEXTE[0]) + boje(1172, p52TEXTE[1], true);
  return s + hinten + NATUR.wasser("p52-w1", f, { oben: MEER - 8, unten: 1000, welle: 9, laenge: 300, tempo: .8, links: -20, rechts: 1440 }) + boot + NATUR.wasser("p52-w2", f + 60, { oben: MEER + 26, unten: 1000, welle: 11, laenge: 260, links: -20, rechts: 1940 }) + `<rect x="0" y="1000" width="${W}" height="80" fill="${PAPIER}"/><path d="M0,1000H${W}" stroke="${INK}" stroke-width="5"/>` + vorn + S(schall, 5).replace('stroke-width="5"', 'stroke-width="9"');
}) })), TEXTE: p52TEXTE };

/* ---- 495 Nebel im Einmachglas: ein Nebel, der schimmert -------------------------------------------- */
const p52glas = { n: 286, ...eigen(f => {
  const Y = 850, g = 3.7, PX = 640, TX = 522, SAUG = 44, ZU = 138, GEHT = 176, ZIEL = 1462, STELL = GEHT + 62, BR = 640;
  let s = boden(60, 1870, Y);
  const glas = (x, y, voll, deckel, k = 1, w = 0, was = "") => G(x, y, D("M-46,0Q-58,0 -58,-14V-116Q-58,-140 -40,-150V-168H40V-150Q58,-140 58,-116V-14Q58,0 46,0Z") + was + (voll > .02 ? `<path d="M-49,-9Q-51,-9 -51,-16V${r1(-20 - 106 * voll)}q13,${r1(-12 + 5 * Math.sin(f * .1))} 26,0t26,0t25,0t25,0V-16Q51,-9 49,-9Z" fill="url(#p52-m)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` + S(kringel(-14, -14 - 52 * voll, 30 * voll) + kringel(24, -10 - 84 * voll, 22 * voll, -1), 3.5) : "") + S("M-36,-112V-60", 3.5) + (deckel ? deckelbild(0, -160) : ""), w, k);
  const deckelbild = (x, y, w = 0) => G(x, y, R(-50, -14, 100, 28, GRUEN) + S("M-30,-14v28M-10,-14v28M10,-14v28M30,-14v28", 3.5), w);
  // Regal: Was man nicht weiß, steht hier offen beieinander
  s += R(1500, 190, 330, 20) + R(1500, BR - 20 + 20, 330, 20) + R(1500, 190, 18, Y - 190) + R(1812, 190, 18, Y - 190) + R(1500, 380, 330, 20) + R(1500, Y - 60, 330, 20);
  s += glas(1590, 380, 0, false, .8, 0, S("M-24,-20l48,-70m-48,0l48,70M-30,-54h60", 3.5)) + glas(1730, 380, 0, false, .8, 0, [0, 1, 2, 3, 4, 5].map(i => K(-26 + 26 * (i % 3), -24 - 34 * (i > 2 ? 1 : 0), 14, i === 4 ? INK : WEISS, 3.5)).join("")) + glas(1744, BR, 0, false, .86, 0, `<text x="0" y="-36" font-family="Zilla Slab, serif" font-weight="700" font-size="88" text-anchor="middle" fill="${INK}">?</text>`);
  // Tischchen mit dem Deckel
  s += R(TX - 80, 640, 150, 20) + S(`M${TX - 60},660V${Y}M${TX + 50},660V${Y}`) ;
  const nimmt = weg(f, ZU - 16, 12), setzt = weg(f, ZU, 16), schraubt = weg(f, ZU + 16, 16);
  // Person mit Glas: erst wird der Nebel eingesogen, dann kommt der Deckel darauf, dann geht es ins Regal
  const gx0 = PX + 104, gy0 = Y - 164, L = { wer: "locken", saat: 5, g };
  let p = spiel(f, { ...L, x: PX, y: Y, blick: 90, ...GROSS, mund: "klein", seh: [.2, -.4] }, [[SAUG - 8, 9, { brauen: "tief", mund: "gepresst", lehne: -6, seh: [.3, -.2] }], [ZU - 26, 9, { ...GROSS, mund: "staunen", lehne: 0 }], [ZU - 8, 9, { augen: "punkt", brauen: "keine", mund: "laecheln", seh: [.4, .6] }], [GEHT, "geh", ZIEL, { takt: 6, schritt: 24 }], [STELL + 20, 10, { blick: 45, ...FROH, brauen: "keine" }], [STELL + 30, 9, { arme: [{ winkel: [14, 10] }, { winkel: [96, 6], hand: "offen" }] }]]);
  const stellt = weg(f, STELL - 6, 18), beb = f >= SAUG && f < ZU - 24 ? 3 * Math.sin(f * 1.9) : 0, auf = [1604, BR];
  const gx = f < STELL - 6 ? p.x + 104 + beb : mische(p.x + 104, auf[0], stellt), gy = f < STELL - 6 ? gy0 - 14 * Math.min(weg(f, 6, 18), 1 - weg(f, ZU - 24, 14)) + (f >= GEHT && f < STELL - 6 ? 3 * Math.sin(f * .5) : 0) : mische(gy0, auf[1], stellt) - 34 * Math.sin(Math.PI * stellt), kipp = f < ZU ? 14 * weg(f, 6, 18) * (1 - weg(f, ZU - 24, 14)) : 0;
  // Nebel: Ballen im ganzen Raum; sie ziehen in einem Bogen in die Öffnung
  const NZ = 40, mund = [gx + 40 * Math.sin(kipp * .0174), gy - 176], l = []; let drin = 0;
  for (let i = 0; i < NZ; i++) { const z = q => zufall(700 + i * 9 + q), x0 = 170 + 178 * (i % 8) + 46 * (z(2) - .5) + 26 * Math.sin(f * .03 + i), y0 = 205 + 138 * Math.floor(i / 8) + 40 * (z(3) - .5) + 16 * Math.sin(f * .045 + i * 2), ab = SAUG + 58 * Math.min(Math.hypot(170 + 178 * (i % 8) - PX - 104, 205 + 138 * Math.floor(i / 8) - 560) / 900, 1) + 4 * z(1), t = anteil(f, ab, 26), u = t * t, v = 1 - u, bx = (x0 + mund[0]) / 2 + (z(4) - .5) * 260, by = Math.min(y0, mund[1]) - 170; drin += t >= 1 ? 1 : 0; if (t < 1 && Math.hypot(x0 - PX - 40, (y0 - 610) / 1.25) > 185) l.push([v * v * x0 + 2 * v * u * bx + u * u * mund[0], v * v * y0 + 2 * v * u * by + u * u * mund[1], (112 + 34 * z(5)) * (1 - u * .8) * (t > 0 ? 1 : M.weich((Math.hypot((x0 - PX - 40) / 1.0, (y0 - 610) / 1.25) - 150) / 70)), i]); }
  const voll = Math.min(drin / NZ + 0, 1), rest = l.length ? ballen(l.map(q => [q[0], q[1], q[2], q[3]]), "url(#p52-m)") + S(l.filter(q => q[2] > 60 && q[3] % 3 === 0).map(q => kringel(q[0], q[1], q[2] * .8, q[3] % 4 === 1 ? 1 : -1)).join(""), 3.5) : "";
  const hatDeckel = f >= ZU + 14, dort = [gx, gy - 162], dk = f < ZU - 5 ? [TX, 626] : f < ZU + 14 ? [mische(TX, dort[0], setzt), mische(626, dort[1], setzt) - 90 * Math.sin(Math.PI * setzt)] : dort;
  // Griffe: beide Hände am Glas, zum Schrauben liegt die eine auf dem Deckel
  const amGlas = [{ zu: [gx - 50, gy - 62], hand: "offen", haelt: true }, { zu: [gx + 18, gy - 26], hand: "offen", lage: "hinten" }];
  if (f < STELL + 12) {
    const li = f < ZU - 16 || f >= ZU + 34 ? 0 : f < ZU ? nimmt : 1 - weg(f, ZU + 34, 8) * 0, dreh = f >= ZU + 14 && f < ZU + 34 ? 12 * Math.sin((f - ZU - 14) * .6) : 0;
    const zumDeckel = { zu: [dk[0] + 4 + dreh, dk[1] - 14], hand: "offen" };
    const nah = f < ZU - 16 ? amGlas[0] : f < ZU + 34 ? { von: amGlas[0], nach: zumDeckel, t: li } : { von: zumDeckel, nach: amGlas[0], t: weg(f, ZU + 34, 8) };
    p.arme = [nah, amGlas[1]];
  } else if (f < STELL + 20) p.arme = amGlas.map(q => ({ von: q, nach: {}, t: weg(f, STELL + 12, 8) }));
  const G1 = glas(gx, gy, voll, hatDeckel, 1, kipp), D1 = hatDeckel ? "" : deckelbild(dk[0], dk[1]);
  s = NATUR.moire("p52-m", f, { tempo: 1.4, tinte: .95 }) + s;
  const imRegal = f >= STELL + 12;
  return s + (imRegal ? G1 : "") + (f < ZU - 5 ? D1 : "") + M.zeichne({ ...p, ding: imRegal ? "" : G1 }) + (f >= ZU - 5 ? D1 : "") + (f >= ZU + 16 && f < ZU + 34 ? S(`M${r1(gx - 78)},${r1(gy - 196)}q78,-30 156,0m-16,-16l16,16l-22,8`) : "") + rest;
}) };

/* ---- 808 Gesicht auf der Scheibe: wir stehen draußen, der Beschlag ist innen ---------------- */
const p52aussen = { n: 200, ...eigen(f => {
  const B = [560, 150, 800, 620], X = 960, Y = 440;
  let s = `<rect width="${W}" height="${H}" fill="${WEISS}"/>`, z = ""; const da = new Set();
  for (let i = 0; i < 150; i++) { const r = Math.floor(zufall(i + 11) * 22), x = Math.floor(zufall(i + 211) * 21) * 96 + (r % 2) * 48 - 40, y = 20 + r * 50; if (x > 380 && x < 1460 && y > 40 && y < 880 || da.has(x + "," + y)) continue; da.add(x + "," + y); z += `M${x},${y}h72v26h-72z`; }
  s += S(z, 3) + R(B[0], B[1], B[2], B[3], PAPIER, 5);
  // Beschlag über der ganzen Scheibe, die Striche des Fingers bleiben frei
  const zieht = (p, ab, n) => { const u = anteil(f, ab, n); return { d: `M${p.slice(0, Math.max(2, Math.ceil(u * (p.length - 1)) + 1)).map((q, i, a) => i === a.length - 1 && i ? punktAuf(p, u) : q).map(q => q.map(r1)).join("L")}`, an: u > 0 }; };
  const punktAuf = (p, u) => { const k = Math.min(u * (p.length - 1), p.length - 1.001), i = Math.floor(k); return [0, 1].map(j => mische(p[i][j], p[i + 1][j], k - i)); };
  const bogen = (x, y, b, h) => Array.from({ length: 13 }, (_, i) => { const u = i / 12 * 2 - 1; return [x + b * u, y + h * (1 - u * u)]; });
  // zwei schwere Lider, darunter je ein Auge halb offen, ein Mund, der nach unten zieht
  const ZUG = [[bogen(X - 130, Y - 60, 74, -8), 20, 14], [bogen(X - 130, Y - 52, 40, 40), 38, 12], [bogen(X + 130, Y - 60, 74, -8), 62, 14], [bogen(X + 130, Y - 52, 40, 40), 80, 12], [bogen(X, Y + 170, 118, -34), 106, 22]];
  const frei = ZUG.map(q => zieht(...q)).filter(q => q.an).map(q => q.d).join(""), tropf = [[X - 160, Y - 8, 116, 116], [X + 104, Y - 4, 132, 84], [X + 118, Y + 176, 146, 90]].map(([x, y, ab, n]) => f > ab ? `M${x},${y}v${r1(n * weg(f, ab, 44))}` : "").join("");
  s += NATUR.moire("p52-am", f, { tempo: .4, tinte: .95 }) + `<mask id="p52-ak"><rect width="${W}" height="${H}" fill="#fff"/><path d="${frei || "M0,0"}" fill="none" stroke="#000" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/><path d="${tropf || "M0,0"}" fill="none" stroke="#000" stroke-width="13" stroke-linecap="round"/></mask>`;
  s += `<g mask="url(#p52-ak)"><rect x="${B[0]}" y="${B[1]}" width="${B[2]}" height="${B[3]}" fill="url(#p52-am)"/></g>`;
  // Der Finger berührt das Glas von innen: Die Hand ist nur im Fenster zu sehen
  const orte = [[-6, [X + 330, Y + 520]], [16, ZUG[0][0][0]]]; ZUG.forEach(([p, ab, n]) => { orte.push([ab, p[0]]); for (let i = 1; i <= 6; i++) orte.push([ab + n * i / 6, punktAuf(p, i / 6)]); }); orte.push([134, punktAuf(ZUG[4][0], 1)], [156, [X + 380, Y + 640]]);
  if (f < 156) { let i = 0; while (i < orte.length - 2 && f >= orte[i + 1][0]) i++; const u = M.weich(Math.min(Math.max((f - orte[i][0]) / (orte[i + 1][0] - orte[i][0]), 0), 1)), schreibt = ZUG.some(([, ab, n]) => f >= ab && f < ab + n), t = schreibt ? Math.min(Math.max((f - orte[i][0]) / (orte[i + 1][0] - orte[i][0]), 0), 1) : u, o = [0, 1].map(j => mische(orte[i][1][j], orte[i + 1][1][j], t));
    s += `<clipPath id="p52-af"><rect x="${B[0]}" y="${B[1]}" width="${B[2]}" height="${B[3]}"/></clipPath><g clip-path="url(#p52-af)">${handZeichnen({ haltung: "zeigt", ansicht: "flaeche", an: "zeigefinger", x: o[0], y: o[1], g: .62, dreh: -34, strich: 6 }).ganz}</g>`; }
  // Rahmen, Fensterbank mit Schnee
  s += S("M620,330L760,190M620,410L820,210", 5) + `<path d="M${B[0] - 54},${B[1] - 54}H${B[0] + B[2] + 54}V${B[1] + B[3] + 54}H${B[0] - 54}ZM${B[0]},${B[1]}V${B[1] + B[3]}H${B[0] + B[2]}V${B[1]}Z" fill="${WEISS}" fill-rule="evenodd" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + R(B[0] - 110, B[1] + B[3] + 54, B[2] + 220, 40);
  return s;
}) };
Object.assign(EFFEKTE, { p52aussen, p52boden, p52punkte, p52maschine, p52hauch, p52dampf, p52blasen, p52horn, p52glas });
}
