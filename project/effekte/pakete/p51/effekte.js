/* Paket 51: Collagen. Bauweise siehe EFFEKTE.md.
   Ausschnitte aus Papier und Fotos liegen im gezeichneten Bild. Ihre Schnittkante bleibt sichtbar, und der ganze Film läuft wie ein
   Legetrick: alle drei Bilder eine neue Lage. Weil sich auch die Figuren in diesen Stufen bewegen, bleibt jeder Griff geschlossen.
   Die gerasterten Bilder stehen in quelle.py; jedes liegt einmal in <defs> und wird mit <use> gezeigt. */
"use strict";
{
const strichel = (w, mehr = "") => ` stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"${mehr}`;
const vieleck = (p, fuell = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fuell}"${w ? strichel(w) : ""}/>`;
const zug = (d, w = 3.5, mehr = "") => `<path d="${d}" fill="none"${strichel(w, mehr)}/>`;
const form = (d, fuell = WEISS, w = 5) => `<path d="${d}" fill="${fuell}"${strichel(w)}/>`;
const kasten = (x, y, b, h, fuell = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fuell}"${w ? strichel(w) : ""}/>`;
const kreis = (x, y, r, fuell = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fuell}"${w ? strichel(w) : ""}/>`;
const z3 = v => Math.round(v * 1000) / 1000;
/* Lage: Ort, Drehung in Grad, Maß (Zahl oder [x, y]), Drehpunkt im Ausschnitt */
const lage = (inhalt, { x = 0, y = 0, dreh = 0, mass = 1, um = [0, 0], neig = 0 }) => `<g transform="translate(${r1(x)} ${r1(y)})${dreh ? ` rotate(${r1(dreh)})` : ""}${neig ? ` skewX(${r1(neig)})` : ""}${mass === 1 ? "" : ` scale(${Array.isArray(mass) ? mass.map(z3).join(" ") : z3(mass)})`}${um[0] || um[1] ? ` translate(${r1(-um[0])} ${r1(-um[1])})` : ""}">${inhalt}</g>`;
/* aus einer Reihe von Werten den zum Zeitpunkt f: alle drei Bilder der nächste, danach bleibt der letzte */
const reihe = (f, ab, werte) => werte[Math.min(Math.max(Math.floor((f - ab) / 3), 0), werte.length - 1)];
const AUFSCHLAG = [1.16, 1.1, .95, 1.04, .985, 1];
/* Stützstellen [f, Wert, …] mit weichem Übergang; Werte sind Zahlen oder Punkte */
const spur = (f, l) => { if (f <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (f <= l[i][0]) { const t = MENSCH.weich((f - l[i - 1][0]) / (l[i][0] - l[i - 1][0])), a = l[i - 1][1], b = l[i][1]; return Array.isArray(a) ? a.map((v, k) => mische(v, b[k], t)) : mische(a, b, t); } return l[l.length - 1][1]; };
/* ein Papier liegt nie ganz still: alle neun Bilder ein anderes Verrutschen */
const wackel = (f, saat, a = 1.6) => { const k = Math.floor(f / 9) * 7 + saat * 31; return { x: (zufall(k) - .5) * 2 * a, y: (zufall(k + 1) - .5) * 2 * a, dreh: (zufall(k + 2) - .5) * a * .5 }; };

/* ---- Papiere als Muster ---- */
const PAPIERE = {
  karo: [24, 24, `<path d="M0,12H24M12,0V24"${strichel(1.6)}/>`],
  linien: [70, 8, `<path d="M0,3.2Q17,1.4 35,3.2T70,3.2V5.4Q52,7.6 35,5T0,5.4Z"/>`],
  punkte: [14, 14, `<circle cx="3.5" cy="3.5" r="2.7"/><circle cx="10.5" cy="10.5" r="2.7"/>`],
  pack: [96, 64, `<rect width="96" height="64" fill="${PAPIER}"/><path d="M0,16H96M0,48H96"${strichel(1)}/><path d="M12,8h9M60,5l7,3M34,26l6,-3M80,30h7M8,38l5,3M50,40h10M26,56l8,-2M72,57l5,3"${strichel(2)}/>`],
  karte: [260, 220, `<path d="M0,60C60,40 90,100 150,84S220,40 260,60M0,72C60,52 90,112 150,96S220,52 260,72"${strichel(2.2)} fill="none"/><path d="M70,0L96,220M0,150L260,176M190,0L176,220"${strichel(6)} fill="none"/><path d="M70,0L96,220M0,150L260,176M190,0L176,220" stroke="#FFFFFF" stroke-width="2.6" fill="none"/><path d="M16,16h26v20h-26zM112,18h22v26h-22zM210,96h30v22h-30zM118,120h18v18h-18zM18,180h30v22h-30z"/><path d="M130,196a18,12 0 1 0 .1,0M130,202a34,24 0 1 0 .1,0M222,12a16,10 0 1 0 .1,0"${strichel(1.6)} fill="none"/>`],
  zeitung: [150, 128, `<path d="M8,12H132M8,24H96"${strichel(8, "").replace(/round/g, "butt")}/><path d="M8,42H64M8,52H64M8,62H60M8,72H64M8,82H64M8,92H50M8,102H64M8,112H64M80,42H138M80,52H134M80,62H138M80,72H138M80,82H120"${strichel(2.8)}/><rect x="80" y="92" width="58" height="26"/>`],
  rechnung: [230, 34, `<path d="M14,17H110M126,17H146M188,17H216"${strichel(4)}/><path d="M0,33H230"${strichel(1.4)}/>`],
  schein: [40, 40, `<path d="M0,10Q10,0 20,10T40,10M0,20Q10,10 20,20T40,20M0,30Q10,20 20,30T40,30M0,40Q10,30 20,40T40,40"${strichel(1.5)} fill="none"/>`] };
const papiere = (pre, namen) => namen.map(n => { const [b, h, s] = PAPIERE[n]; return `<pattern id="${pre}-${n}" width="${b}" height="${h}" patternUnits="userSpaceOnUse">${s}</pattern>`; }).join("");
/* Ausschnitt: weißer Rand mit Schnittkante, innen das Papier */
const rein = (p, d) => { const n = p.length, fl = p.reduce((a, q, i) => { const r = p[(i + 1) % n]; return a + q[0] * r[1] - r[0] * q[1]; }, 0) < 0 ? -1 : 1; return p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], e = (u, v) => { const L = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / L * fl, (v[0] - u[0]) / L * fl]; }, s = e(a, q), t = e(q, b), m = [s[0] + t[0], s[1] + t[1]], k = 2 / Math.max(m[0] ** 2 + m[1] ** 2, .7); return [q[0] + m[0] * k * d, q[1] + m[1] * k * d]; }); };
const schnipsel = (pre, art, p, { rand = 7, w = 3 } = {}) => vieleck(p, WEISS, w) + (art ? `<polygon points="${ecken(rein(p, rand))}" fill="${art[0] === "#" ? art : `url(#${pre}-${art})`}"/>` : "");
const rund = (x, y, a, b = a, n = 18, saat = 1) => Array.from({ length: n }, (_, i) => { const w = i / n * PI2, k = 1 + .035 * (zufall(i + saat * 17) - .5); return [x + a * k * Math.cos(w), y + b * k * Math.sin(w)]; });

/* ---- Fotos und Stiche ---- */
const B = n => TEILE["p51-" + n];
const fotos = (pre, namen) => namen.map(n => { const b = B(n); return `<g id="${pre}-${n}">${b.s ? vieleck(b.s, WEISS, 2.5) : kasten(-9, -9, b.b + 18, b.h + 18, WEISS, 2.5)}<image width="${b.b}" height="${b.h}" href="data:image/png;base64,${b.png}"/></g>`; }).join("");
const foto = (pre, n, l = {}) => lage(`<use href="#${pre}-${n}"/>`, { um: [B(n).b / 2, B(n).h / 2], ...l });

/* Film: Muster und Bilder einmal, dann je Stufe das ganze Bild */
const legetrick = (id, n, { papier = [], bild = [], varianten }, male) => ({
  n, ...(varianten ? { varianten } : {}),
  baue(svg, v) { this.v = v; svg.innerHTML = `<defs>${RASTER(id)}${papiere(id, papier)}${fotos(id, bild)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; this.g = svg.querySelector("rect ~ g"); this.f = -1; },
  zeige(f) { const q = Math.floor(f / 3) * 3; if (q === this.f) return; this.f = q; this.g.innerHTML = male(q, id, this.v); }
});
const mensch = p => MENSCH.zeichne(p);

/* ---- 475 Stadt aus Altpapier ---- */
const p51stadt = legetrick("p51a", 240, { papier: ["karo", "karte", "zeitung", "rechnung", "schein", "pack", "linien"] }, (f, id) => {
  // je Haus: Ort, Wand, Papier der Wand, Dach, Papier des Dachs, Fenster [x, y, b, h], Beginn
  const Y = 760, HAEUSER = [
    { x: 330, p: [[-115, 0], [115, 0], [115, -300], [-115, -300]], a: "rechnung", d: [[-140, -292], [140, -292], [0, -410]], da: "linien", l: [[-66, -236, 44, 58], [22, -236, 44, 58], [-66, -136, 44, 58]], t: [24, 100], ab: 8 },
    { x: 610, p: [[-82, 0], [82, 0], [82, -470], [60, -458], [40, -470], [20, -458], [0, -470], [-20, -458], [-40, -470], [-60, -458], [-82, -470]], a: "schein", d: [[-16, -462], [16, -462], [16, -540], [-16, -540]], da: "pack", l: [[-46, -400, 92, 34], [-46, -330, 92, 34], [-46, -260, 92, 34], [-46, -190, 92, 34]], t: [-22, 100], ab: 40 },
    { x: 900, p: [[-135, 0], [135, 0], [135, -230], [-135, -230]], a: "karo", d: [[-150, -222], [-150, -300], [-60, -222], [-60, -300], [30, -222], [30, -300], [120, -222], [150, -222]], da: "pack", l: [[-96, -176, 50, 60], [-20, -176, 50, 60]], t: [62, 110], ab: 72 },
    { x: 1190, p: [[-88, 0], [88, 0], [88, -390], [-88, -390]], a: "zeitung", d: [[-104, -382], [104, -382], [58, -480], [-58, -480]], da: "karo", l: [[-52, -330, 42, 54], [14, -330, 42, 54], [-52, -236, 42, 54], [14, -236, 42, 54]], t: [-20, 96], ab: 104 },
    { x: 1500, p: [[-150, 0], [150, 0], [150, -290], [-150, -290]], a: "karte", d: [[-176, -282], [176, -282], [0, -440]], da: "zeitung", l: [[-104, -226, 74, 84], [34, -226, 74, 84]], t: [-26, 104], ab: 136, gruen: 1 }];
  let s = NATUR.platte(130, 1790, Y - 20, { tiefe: 190, dicke: 22 });
  for (const [i, h] of HAEUSER.entries()) {
    // flach auf der Platte, dann um die Unterkante hoch
    const auf = reihe(f, h.ab, [.2, .24, .42, .72, 1, 1.07, .96, 1.02, 1]), w = wackel(f, i, auf === 1 ? 1 : 0), steht = f >= h.ab + 24;
    let g = schnipsel(id, h.a, h.p);
    if (steht) {
      const k = f - h.ab - 24; h.l.forEach((q, j) => { if (k >= 6 + j * 3) { const leuchtet = h.gruen && j === 1 && f >= 189; g += kasten(...q, leuchtet ? GRUEN : PAPIER, 4) + zug(`M${q[0] + q[2] / 2},${q[1]}V${q[1] + q[3]}`, 3); if (h.gruen && j === 1 && f >= 183) { const o = reihe(f, 183, [.9, .6, .34, .4, .36]); g += vieleck([[q[0], q[1]], [q[0] - q[2] * .5 * o, q[1] - 10], [q[0] - q[2] * .5 * o, q[1] + q[3] + 10], [q[0], q[1] + q[3]]], WEISS, 3.5) + vieleck([[q[0] + q[2], q[1]], [q[0] + q[2] * (1 + .5 * o), q[1] - 10], [q[0] + q[2] * (1 + .5 * o), q[1] + q[3] + 10], [q[0] + q[2], q[1] + q[3]]], WEISS, 3.5); } } });
      if (k >= 3) g += kasten(h.t[0], -h.t[1], 46, h.t[1], INK, 4) + kreis(h.t[0] + 36, -h.t[1] / 2, 4, WEISS, 0);
      // das Dach klappt von hinten über die Kante
      const u = reihe(f, h.ab + 24, [-.5, .15, .8, 1.12, .95, 1]), kante = h.d[0][1]; g = lage(schnipsel(id, h.da, h.d), { y: kante, um: [0, kante], mass: [1, u] }) + g;
    }
    s += lage(g, { x: h.x + w.x, y: Y + w.y * .3, dreh: w.dreh * .5, mass: [1, auf], neig: auf < .9 ? -34 * (1 - auf) : 0 });
  }
  // Baum aus Packpapier zwischen den Häusern, zum Schluss eine Bewohnerin
  const b = reihe(f, 162, [0, .5, 1.12, .94, 1.03, 1]); if (f >= 162) s += lage(schnipsel(id, "linien", [[-9, 0], [9, 0], [7, -90], [-7, -90]], { rand: 4 }) + schnipsel(id, "pack", rund(0, -150, 62, 74, 14, 4)), { x: 1052, y: Y + 14, mass: [1, b] });
  const gehen = MENSCH.gang(f, { von: 2010, bis: 1742, y: Y + 34, ab: 132, g: 2.7, takt: 12 }), da = f >= 208;
  s += mensch({ ...gehen, ...(da ? { arme: [{ winkel: [6, 10] }, { von: { winkel: [6, 10] }, nach: { winkel: [128, 14] }, t: MENSCH.weich((f - 208) / 14), hand: "zeigen" }], blick: 270, x: 1742, y: Y + 34 } : {}), g: 2.7, wer: "dutt", strich: 5, mund: da ? "froh" : "ruhig", augen: "punkt", kopf: { neig: da ? -10 : 0 } });
  return s;
});

/* ---- 476 Kopf voller Ausschnitte ---- */
const p51kopf = legetrick("p51b", 252, { papier: ["karo", "karte", "zeitung", "punkte", "linien", "pack", "schein", "rechnung"] }, (f, id) => {
  const g = 6.2, X = 640, Y = 850, K = [X, Y - 82.5 * g], M = [1010, 440];
  // Teile der Lampe um M. kopf: Winkel und Abstand am Kopf, D Drehung dort; am: Griff der rechten Hand, al: Griff der linken, die es herüberreicht
  const T = [
    { p: [[0, 60], [-46, 60], [-52, 26], [-96, -34], [-112, -92], [-98, -152], [-58, -194], [0, -208]], a: "karte", am: [-84, -60], kopf: [66, 172], D: 246, ab: 14 },
    { p: [[0, 60], [46, 60], [52, 26], [96, -34], [112, -92], [98, -152], [58, -194], [0, -208]], a: "karo", am: [14, 40], al: [6, -60], kopf: [-70, 172], D: -70, ab: 50 },
    { p: [[-50, 62], [50, 62], [46, 124], [-46, 124]], a: "linien", am: [-36, 94], kopf: [112, 128], D: 100, ab: 98 },
    { p: [[-36, 126], [36, 126], [14, 162], [-14, 162]], a: "zeitung", am: [-14, 142], al: [0, 150], kopf: [-108, 118], D: -290, ab: 130 },
    { p: [[-44, -44], [-22, -96], [0, -56], [22, -96], [44, -44], [30, -36], [20, -62], [0, -20], [-20, -62], [-30, -36]], a: GRUEN, am: [-34, -46], kopf: [84, 132], D: 84, ab: 178 }];
  let hinten = "", vorn = "", blatt = lage(kasten(-185, -262, 370, 470, WEISS, 5), { x: M[0], y: M[1] }) + zug(`M${M[0] - 150},${M[1] + 208}L${M[0] - 196},850M${M[0] + 150},${M[1] + 208}L${M[0] + 196},850M${M[0]},${M[1] + 208}V800`, 9) + kasten(M[0] - 200, M[1] + 200, 400, 18, WEISS, 5), re = null, li = null, ziel = null;
  const RECHTS = [X + 27 * g, Y - 27 * g], LINKS = [X - 27 * g, Y - 27 * g], BRUST = [X + 4 * g, Y - 50 * g];
  T.forEach((t, i) => {
    const w = (t.kopf[0] - 90) * Math.PI / 180, R = d => [K[0] + Math.cos(w) * d, K[1] + Math.sin(w) * d], k = f - t.ab, m = t.p.reduce((a, q) => [a[0] + q[0] / t.p.length, a[1] + q[1] / t.p.length], [0, 0]), ort = [M[0] + m[0], M[1] + m[1]];
    // Mitte und Drehung des Teils; der Griff folgt daraus
    const an = t.al ? 48 : 34, c = k < 12 ? R(t.kopf[1]) : t.al ? spur(k, [[12, R(t.kopf[1])], [19, R(t.kopf[1] + 46)], [30, BRUST], [34, BRUST], [an, ort]]) : spur(k, [[12, R(t.kopf[1])], [19, R(t.kopf[1] + 46)], [an, ort]]);
    const D = k < 12 ? t.D + wackel(f, i, k < 8 ? 3 : 0).dreh : t.al ? spur(k, [[17, t.D], [31, t.D < -180 ? -360 : 0], [32, t.D < -180 ? -360 : 0]]) : spur(k, [[17, t.D], [an, t.D > 180 ? 360 : 0]]);
    const griff = am => { const a = D * Math.PI / 180, x = am[0] - m[0], y = am[1] - m[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
    const nimm = (am, ab, bis, ruhe) => { if (k < ab - 9 || k >= bis + 11) return null; const p = griff(am), u = k < ab ? MENSCH.weich((k - ab + 9) / 9) : k > bis ? 1 - MENSCH.weich((k - bis) / 11) : 1; return ruhe.map((v, j) => mische(v, p[j], u)); };
    if (t.al) { li = nimm(t.al, 9, 33, LINKS) || li; re = nimm(t.am, 31, an + 6, RECHTS) || re; } else re = nimm(t.am, 9, an + 6, RECHTS) || re;
    const st = schnipsel(id, t.a, t.p, { rand: 6 });
    if (k < 12) hinten += lage(st, { x: c[0], y: c[1], dreh: D, um: m });
    else if (k < an) { vorn += lage(st, { x: c[0], y: c[1], dreh: D, um: m }); ziel = c; }
    else { const a = reihe(k, an, AUFSCHLAG); blatt += lage(st, { x: ort[0], y: ort[1], um: m, mass: a, dreh: (a - 1) * 20 }); }
  });
  const fertig = f >= 222, n = Math.min(Math.floor((f - 14) / 40), 5), sx = ziel ? Math.max(-1, Math.min(1, (ziel[0] - X) / 200)) : fertig ? .8 : .3;
  if (fertig) for (let i = 0; i < 9; i++) { const w = (-200 + i * 27.5) * Math.PI / 180, k = reihe(f, 222 + i % 2 * 3, [0, .6, 1.2, 1]); if (k) blatt += zug(`M${r1(M[0] + 142 * Math.cos(w))},${r1(M[1] - 88 + 142 * Math.sin(w))}L${r1(M[0] + (142 + 30 * k) * Math.cos(w))},${r1(M[1] - 88 + (142 + 30 * k) * Math.sin(w))}`, 6); }
  // was nicht gebraucht wird, fällt zum Schluss heraus und liegt am Boden
  const rest = [[-30, "zeitung"], [-128, "pack"], [32, "punkte"], [0, "schein"], [132, "linien"], [-52, "rechnung"]].map(([a, p], i) => {
    const w = (a - 90) * Math.PI / 180, o = [K[0] + Math.cos(w) * 118, K[1] + Math.sin(w) * 118], u = anteil(f, 219 + i % 3 * 3, 15), zu = [X + [-190, -250, 175, -120, 120, -60][i], Y + [2, -10, -4, 14, 12, -12][i]];
    return [u, lage(schnipsel(id, p, [[-30, 60], [28, 60], [38, -56 - i % 2 * 16], [-16, -66], [-40, -36]], { rand: 6 }), { x: mische(o[0], zu[0], u), y: mische(o[1], zu[1], u * u), dreh: mische(a, a > 0 ? 80 : -80, u) + (u ? 0 : wackel(f, i + 9, 3).dreh) }), zu, p, i]; });
  const steckt = rest.filter(r => !r[0]).map(r => r[1]).join(""), faellt = rest.filter(r => r[0] > 0 && r[0] < 1).map(r => r[1]).join(""), liegt = rest.filter(r => r[0] >= 1).map(r => lage(lage(schnipsel(id, r[3], [[-30, 60], [28, 60], [38, -56 - r[4] % 2 * 16], [-16, -66], [-40, -36]], { rand: 6 }), { dreh: 80 - r[4] * 23 }), { x: r[2][0], y: r[2][1], mass: [1, .3] })).join("");
  const arm = (p, ruhe) => p ? { zu: p, hand: "faust", lage: "vorn", haelt: true } : { winkel: ruhe, hand: "locker" };
  const s = NATUR.platte(330, 1330, Y - 8, { tiefe: 100, dicke: 18 }) + blatt + liegt;
  return s + mensch({ x: X, y: Y, g, blick: 0, strich: 5.5, seh: [sx, ziel && ziel[1] < K[1] ? -.8 : 0], mund: fertig ? "froh" : ziel ? "ruhig" : "schief", brauen: fertig ? "hoch" : n < 2 ? "sorge" : "gerade", augen: "punkt", lid: MENSCH.lid(f, 2), lehne: re && re[0] > X + 30 * g ? 5 : 0, kopf: { neig: li ? -5 : re ? 4 : 0 }, hinten: steckt + hinten + faellt, ding: vorn, arme: [arm(li, [9, 12]), fertig ? { von: { winkel: [9, 12] }, nach: { winkel: [62, -100] }, t: MENSCH.weich((f - 232) / 12), hand: "locker" } : arm(re, [9, 12])] });
});

/* ---- 477 Foto im Strichland ---- */
const p51telefon = legetrick("p51c", 246, { bild: ["telefon", "hoerer"] }, (f, id) => {
  const g = 5.2, Y = 850, TY = 608, S = .5, TX = 960;
  // Raum: Boden als Platte, Tisch, Lampe, Bild
  let s = NATUR.platte(300, 1620, Y - 30, { tiefe: 190, dicke: 20 });
  s += zug("M960,0V96", 5) + form("M860,170L905,96H1015L1060,170Z", INK) + kasten(420, 150, 210, 160) + form("M434,296L500,216L548,270L574,240L616,296Z", WEISS, 3.5) + kreis(580, 192, 15, WEISS, 3.5);
  s += kasten(1330, 150, 200, 14) + kasten(1350, 74, 26, 76, WEISS, 4) + kasten(1380, 60, 32, 90, WEISS, 4) + form("M1420,150L1436,70L1462,76L1446,150Z", WEISS, 4);
  const tisch = [[TX - 214, 0], [TX + 140, 0]].map(([x]) => kasten(x, TY + 34, 24, Y - TY - 44)).join("") + form(`M${TX - 250},${TY - 40}H${TX + 250}L${TX + 290},${TY + 22}H${TX - 290}Z`) + kasten(TX - 290, TY + 22, 580, 20);
  // Figur: hinter dem Tisch herum, dann vor die rechte Seite
  const geht = f < 104, ziel = 1238, w = MENSCH.gang(f, { von: 560, bis: ziel, y: Y - 60, ab: 6, g, takt: 11 });
  // antippen: zwei Mal, dann abheben
  const tipp = [118, 134], hub = MENSCH.weich((f - 168) / 24), ruck = reihe(f, tipp[0], [0, 5, -4, 2, 0]) + reihe(f, tipp[1], [0, 7, -6, 3, -1, 0]);
  const tel = { x: TX, y: TY - 104, mass: S, dreh: ruck + wackel(f, 1, .6).dreh };
  const auf = [TX + 37 + 2, TY - 104 - 23 * 2 + 4 - 84], kopf = [ziel + 40, Y - 60 - 78 * g];   // Hörer auf der Gabel, Hörer am Ohr
  const h = hub <= 0 ? { x: auf[0], y: auf[1], dreh: ruck } : { x: spur(f, [[168, auf[0]], [180, auf[0] + 60], [192, kopf[0]]]), y: spur(f, [[168, auf[1]], [180, auf[1] - 70], [192, kopf[1]]]), dreh: spur(f, [[168, 0], [180, 16], [192, 80]]) };
  const hoerer = foto(id, "hoerer", { ...h, mass: S }), a = h.dreh * Math.PI / 180, im = (x, y) => [h.x + (x * Math.cos(a) - y * Math.sin(a)) * S, h.y + (x * Math.sin(a) + y * Math.cos(a)) * S], griff = im(40, -40), unten = im(262, 40);
  // Schnur: Spirale vom Apparat zum Hörer, gezeichnet
  let schnur = ""; if (f >= 168) { const A = [TX + 118, TY - 40], n = 150, L = [0, 60 + 40 * (1 - hub)]; for (let i = 0; i <= n; i++) { const t = i / n, x = mische(A[0], unten[0], t) + 9 * Math.cos(i * .9), y = mische(A[1], unten[1], t) + L[1] * 4 * t * (1 - t) * .5 + 9 * Math.sin(i * .9); schnur += (i ? "L" : "M") + r1(x) + "," + r1(y); } schnur = zug(schnur, 3); }
  const tippOrt = [TX + 116, TY - 128];
  const hand = f < 108 ? null : f < 146 ? spur(f, [[108, [ziel - 120, 640]], [115, [tippOrt[0] + 40, tippOrt[1]]], [118, tippOrt], [124, [tippOrt[0] + 44, tippOrt[1]]], [131, [tippOrt[0] + 44, tippOrt[1]]], [134, tippOrt], [140, [tippOrt[0] + 44, tippOrt[1]]]]) : f < 168 ? spur(f, [[146, [tippOrt[0] + 44, tippOrt[1]]], [160, griff]]) : griff;
  const da = f >= 192, p = { ...w, g, wer: "runde-brille", strich: 5.2, mund: da ? (f >= 210 ? "staunen" : "ruhig") : f > 116 && f < 168 ? "schief" : "ruhig", brauen: f > 104 ? "hoch" : "gerade", augen: "punkt", lid: MENSCH.lid(f, 4) };
  if (!geht) Object.assign(p, { x: ziel, y: Y - 60, blick: 270, beine: undefined, lehne: spur(f, [[104, 0], [116, 9], [146, 9], [158, 13], [180, 13], [192, 0]]), kopf: { neig: da ? -3 : 4 }, arme: [{ winkel: [8, 14] }, hand ? { zu: hand, hand: f < 146 ? "zeigen" : "faust", lage: "vorn", haelt: f >= 160 } : { winkel: [8, 14] }] });
  if (f >= 160) p.ding = f >= 168 ? hoerer : "";
  const figur = mensch(p);
  // der Ton aus dem Hörer
  let ton = ""; if (f >= 201) for (let i = 0; i < 3; i++) if (f >= 201 + i * 3) { const o = im(-270, 0), r = 34 + i * 22 + (Math.floor(f / 6) % 2) * 5; ton += zug(`M${r1(o[0] + r * .5)},${r1(o[1] - r * .87)}A${r},${r} 0 0 1 ${r1(o[0] + r * .98)},${r1(o[1] - r * .1)}`, 5); }
  const apparat = foto(id, "telefon", tel) + (f < 168 ? foto(id, "hoerer", { ...h, mass: S }) : "");
  return s + (geht ? figur + tisch + apparat : tisch + apparat + figur + schnur) + ton;
});

/* ---- gezeichnete Häuser: Ursprung Mitte der Unterkante ---- */
const hausZ = (b, h, { tuer = WEISS, w = 5, dach = .55, fenster = 2 } = {}) => { const d = b * dach; let s = kasten(b * .22, -h - d * .92, b * .12, d * .6, WEISS, w) + kasten(-b / 2, -h, b, h, WEISS, w) + vieleck([[-b * .6, -h], [b * .6, -h], [0, -h - d]], WEISS, w); for (let i = 0; i < fenster; i++) { const x = (i ? .16 : -.4) * b, q = b * .24; s += kasten(x, -h * .84, q, q, WEISS, w * .7) + zug(`M${r1(x + q / 2)},${r1(-h * .84)}v${r1(q)}M${r1(x)},${r1(-h * .84 + q / 2)}h${r1(q)}`, w * .5); } return s + kasten(-b * .11, -h * .42, b * .22, h * .42, tuer, w * .8); };
const baumZ = (r, w = 5) => zug(`M0,0V${r1(-r * 1.1)}`, w * 1.6) + NATUR.wolke(0, -r * .8, r * 2.1, { form: 1, strich: w });

/* ---- 478 Fotografierte Hand ---- */
const p51hand = legetrick("p51d", 237, { bild: ["griff", "hand"] }, (f, id) => {
  const Y = 720;
  let s = NATUR.wolke(420, 250, 230, { form: 0 }) + NATUR.wolke(1500, 190, 180, { form: 2 }) + NATUR.platte(150, 1770, Y, { tiefe: 230, dicke: 24 });
  // Weg vom Vordergrund zu den Häusern
  s += zug(`M860,${Y + 86}C900,${Y + 40} 700,${Y + 30} 620,${Y - 30}M1010,${Y + 86}C1050,${Y + 30} 1180,${Y + 20} 1330,${Y - 40}`, 3.5);
  s += lage(baumZ(62), { x: 330, y: Y - 60 }) + lage(hausZ(170, 130), { x: 520, y: Y - 20 }) + lage(baumZ(48), { x: 690, y: Y - 50 }) + lage(hausZ(160, 120), { x: 1420, y: Y - 26 }) + lage(baumZ(66), { x: 1580, y: Y - 40 });
  // Haus: kommt an der Hand, setzt auf, zwei Stöße nach rechts
  const setzt = 60, st = [138, 165], X0 = 900, ruck = reihe(f, st[0], [0, 20, 38, 44]) + reihe(f, st[1], [0, 26, 50, 58]);
  const hx = f < setzt ? spur(f, [[0, 1500], [setzt - 9, X0], [setzt, X0]]) : X0 + ruck, hy = f < setzt ? spur(f, [[0, -60], [42, Y - 90], [setzt, Y]]) : Y;
  const kipp = f < setzt ? spur(f, [[0, 9], [40, -5], [setzt, 0]]) + wackel(f, 3, 3).dreh : reihe(f, setzt, [-3, 2, -1, 0]) + reihe(f, st[0], [0, 5, 3, -3, 1, 0]) + reihe(f, st[1], [0, 6, 4, -4, 2, 0]);
  const haus = lage(hausZ(250, 190, { tuer: GRUEN, w: 5.5 }), { x: hx, y: hy, dreh: kipp });
  // Hand 1 hält das Haus am First, von rechts oben; Hand 2 stößt mit den Fingerspitzen von links
  let hinter = "", vor = "";
  if (f < 102) { const los = MENSCH.weich((f - 66) / 30), p = [hx + 250, hy - 372]; vor = foto(id, "griff", { x: p[0] + 760 * los + (f < setzt ? 0 : -14 * reihe(f, 63, [0, 1, 1])), y: p[1] - 560 * los, dreh: -24 + (f < setzt ? kipp * .6 : 0) - 8 * los, mass: .82 }); }
  if (f >= 108) { const an = spur(f, [[108, [-560, -620]], [129, [-34, -8]], [138, [0, 0]]]), weg2 = MENSCH.weich((f - 189) / 27), zwi = f > st[0] + 9 && f < st[1] ? -26 * Math.sin(Math.PI * anteil(f, st[0] + 9, 18)) : 0; vor = foto(id, "hand", { x: hx - 262 + an[0] + zwi - 520 * weg2, y: Y - 330 + an[1] - 640 * weg2, dreh: -34, mass: .82 }); }
  // Bewohner: weicht zurück und schaut hoch
  const FX = 1180, zurueck = MENSCH.gang(f, { von: FX, bis: FX + 112, y: Y + 34, ab: 132, g: 2.6, takt: 13, blick: 270 }), nah = f < 132, p = { ...zurueck, ...(nah || f >= 192 ? { x: nah ? FX : FX + 112, y: Y + 34, blick: 270, beine: undefined } : {}), g: 2.6, wer: "dutt" };
  const hoch = f > 20 && f < 100 || f > 114, schreck = f >= 60 && f < 78;
  const bew = mensch({ ...p, mund: f < 20 ? "ruhig" : f > 206 ? "schief" : "staunen", brauen: "hoch", augen: "punkt", kopf: { neig: hoch ? -14 : 0 }, arme: [0, 1].map(i => ({ winkel: f > 204 ? [18, 70] : schreck ? [110, 20] : f > 130 && f < 200 ? [64, 40] : [8, 12], hand: "offen" })) });
  let klatsch = ""; if (f >= setzt && f < setzt + 12) klatsch = [-1, 1].map(q => zug(`M${hx + q * 150},${Y - 6}l${q * 46},-14M${hx + q * 146},${Y - 30}l${q * 34},-28`, 5)).join("");
  if (st.some(a => f >= a + 3 && f < a + 12)) klatsch = zug(`M${hx - 158},${Y - 4}h-46M${hx - 152},${Y - 22}h-30`, 5);
  return s + haus + vor + klatsch + bew;
});

/* ---- 479 Echter Himmel ---- */
const p51himmel = legetrick("p51e", 225, { bild: ["himmel"] }, (f, id) => {
  const g = 5.2, Y = 868, L = 640, R = 1540, O = 130, U = 560, LOS = 105;
  let s = "";
  // Fenster: Foto, darüber Sprossen, darüber das Rollo mit gezeichnetem Himmel
  const zieht = f < LOS ? spur(f, [[48, 0], [66, 26], [72, 16], [90, 74], [LOS, 74]]) : 0, hoch = f < LOS ? 0 : reihe(f, LOS, [0, .1, .3, .56, .84, 1.03, .95, 1.01, .985, 1]);
  const drift = -Math.floor(f / 9) * 4, unten = mische(U + zieht, O + 52, hoch);
  s += `<clipPath id="${id}k"><rect x="${L}" y="${O}" width="${R - L}" height="${U - O}"/></clipPath><g clip-path="url(#${id}k)">${kasten(L, O, R - L, U - O, WEISS, 0)}${foto(id, "himmel", { x: 1140 + drift, y: 352, mass: 1.38 })}</g>`;
  s = NATUR.platte(330, 1660, Y - 10, { tiefe: 120, dicke: 18 }) + kasten(L - 62, O - 48, R - L + 124, U - O + 96) + kasten(L - 92, U + 40, R - L + 184, 26) + s;
  s += zug(`M1090,${O}V${U}M${L},345H${R}`, 16) + `<path d="M1090,${O}V${U}M${L},345H${R}" stroke="${WEISS}" stroke-width="7"/>` + zug(`M${L},${O}H${R}V${U}H${L}Z`, 6);
  // Rollo: der gezeichnete Himmel hängt am Stab oben und rollt sich auf
  const hoehe = unten - (O + 14);
  let bild = `<clipPath id="${id}r"><rect x="${L - 14}" y="${O + 14}" width="${R - L + 28}" height="${r1(Math.max(hoehe, 1))}"/></clipPath>` + kasten(L - 14, O + 14, R - L + 28, hoehe, WEISS, 5) + `<g clip-path="url(#${id}r)"><g transform="translate(0 ${r1(unten - U)})">${kreis(1360, 250, 52)}${Array.from({ length: 12 }, (_, i) => { const w = i / 12 * PI2; return zug(`M${r1(1360 + 70 * Math.cos(w))},${r1(250 + 70 * Math.sin(w))}L${r1(1360 + 96 * Math.cos(w))},${r1(250 + 96 * Math.sin(w))}`, 5); }).join("")}${NATUR.wolke(850, 330, 260, { form: 0 })}${NATUR.wolke(1210, 440, 240, { form: 1 })}${NATUR.wolke(760, 490, 150, { form: 2 })}${zug("M1010,220q16,-18 32,0q16,-18 32,0M1090,268q13,-14 26,0q13,-14 26,0", 4)}</g></g>`;
  bild += kasten(L - 22, unten - 8, R - L + 44, 16, WEISS, 5);
  const dick = 26 + 16 * Math.min(hoch, 1); bild += kasten(L - 26, O - dick / 2 - 4, R - L + 52, dick, WEISS, 5) + (hoch > .9 ? zug(`M${L - 26},${O - 6}H${R + 26}`, 2.5) : "") + [L - 34, R + 34].map(x => kreis(x, O - 4, 13)).join("");
  // Quaste: folgt der Kante, nach dem Loslassen schwingt sie
  const QX = 860, sw = f < LOS ? 0 : 40 * Math.exp(-(f - LOS) / 34) * Math.sin((f - LOS) * .34), q0 = [QX, unten + 8], q1 = [QX + sw, unten + 52];
  const quaste = zug(`M${q0[0]},${r1(q0[1])}L${r1(q1[0])},${r1(q1[1])}`, 4) + lage(form("M-9,0H9L15,40H-15Z", GRUEN, 4.5) + kreis(0, 0, 9, GRUEN, 4.5), { x: q1[0], y: q1[1], dreh: -sw * .7 });
  // Figur: greift die Quaste, zieht zweimal, lässt los, staunt
  const X = 700, haelt = f >= 40 && f < LOS, ruhe = [X + 60, Y - 27 * g], griff = [q1[0], q1[1] + 14], hd = f < 22 ? null : f < 40 ? ruhe.map((v, i) => mische(v, griff[i], MENSCH.weich((f - 22) / 18))) : haelt ? griff : null, weg3 = MENSCH.weich((f - LOS) / 12), zurueck = spur(f, [[LOS + 3, 0], [LOS + 15, -9], [LOS + 40, 0]]);
  const da = f >= LOS + 6, figur = mensch({ x: X, y: Y, g, blick: 90, wer: "lockenmaehne", strich: 5.4, lehne: zurueck + zieht * .06, huefte: [0, zieht * .05], mund: da ? "staunen" : haelt ? "gepresst" : "ruhig", augen: da ? "gross" : "punkt", brauen: da ? "hoch" : "gerade", kopf: { neig: da ? -15 : -6 }, lid: MENSCH.lid(f, 1),
    arme: hd ? [{ zu: hd, hand: "faust", lage: "vorn", haelt: true }, { winkel: [8, 12] }] : da ? [{ von: { winkel: [92, 10] }, nach: { winkel: f > 170 ? [10, 12] : [70, 60] }, t: weg3, hand: "offen" }, { winkel: [16, 24], hand: "offen" }] : [{ winkel: [8, 12] }, { winkel: [8, 12] }] });
  return s + bild + quaste + figur;
});

/* ---- 807 Blatt im Eingabefeld: die Hand nimmt es mit ---- */
const p51feld = legetrick("p51o", 243, { bild: ["griff"] }, (f, id) => {
  const Y = 800, FX = 1010, g = 3.7, UY = Y + 40, fb = 460, fh = 330, mitte = Y - 70 - fh / 2;
  // Der Rahmen steht auf zwei Füßen; die Hand reißt ihn schief, die Figur rückt ihn zweimal gerade
  const kipp = f < 102 ? wackel(f, 5, .5).dreh : 9 * reihe(f, 102, [.6, 1.25, 1]) - 13 * reihe(f, 171, [.5, 1.1, 1]) + 4 * reihe(f, 204, [.6, 1.3, 1]);
  const feld = lage(kasten(-fb / 2 - 26, -70, 30, 70) + kasten(fb / 2 - 4, -70, 30, 70) + kasten(-fb / 2 - 26, -70 - fh - 26, fb + 52, fh + 52, INK, 5) + kasten(-fb / 2, -70 - fh, fb, fh) + (f < 45 || f > 114 ? (Math.floor(f / 15) % 2 ? "" : zug(`M${-fb / 2 + 40},${-70 - fh + 40}v66`, 8)) : ""), { x: FX, y: Y, dreh: kipp, um: [0, 0] });
  let s = NATUR.wolke(360, 230, 210, { form: 1 }) + NATUR.platte(150, 1770, Y, { tiefe: 210, dicke: 24 }) + feld;
  // Das Blatt: in der Hand, im Feld, an der fotografierten Hand
  const nimmt = f >= 93, legt = MENSCH.weich((f - 27) / 18), weg2 = f < 99 ? 0 : MENSCH.weich((f - 99) / 33) ** 1.4;
  const FIG = 640, ha = [FIG + 29 * g, UY - 50 * g], ziel = [FX, mitte], bx = f < 27 ? ha[0] + 60 : mische(ha[0] + 60, ziel[0], legt) + 900 * weg2, by = f < 27 ? ha[1] - 20 : mische(ha[1] - 20, ziel[1], legt) - 780 * weg2, bw = (nimmt ? 9 * reihe(f, 96, [.4, 1]) + 16 * weg2 : mische(-6, 0, legt));
  const blatt = lage(kasten(-105, -135, 210, 270, WEISS, 5) + zug("M-74,-96H20", 8) + zug("M-74,-54H74M-74,-22H60M-74,10H74M-74,42H40", 5) + kasten(-74, 74, 56, 34, GRUEN, 4.5), { x: bx, y: by, dreh: bw });
  s += blatt;
  if (f >= 72 && f < 135) { const an = f < 90 ? spur(f, [[72, [720, -640]], [84, [40, -30]], [90, [0, 0]]]) : [0, 0]; s += foto(id, "griff", { x: bx + 270 + an[0], y: by - 215 + an[1], dreh: -24 + .5 * bw, mass: .82 }); }
  if (f >= 102 && f < 114) s += zug(`M${FX + 300},${Y - 330}l44,-16M${FX + 306},${Y - 290}h40`, 5);
  // Dutt: legt ab, sieht der Hand nach, geht an den leeren Rahmen und rückt ihn zurecht
  const RX = 664, griffe = [[FX - fb / 2 - 26, Y - 214], [FX - fb / 2 - 26, Y - 140]].map(([a, b]) => { const w = kipp * Math.PI / 180, dx = a - FX, dy = b - Y; return { zu: [FX + dx * Math.cos(w) - dy * Math.sin(w), Y + dx * Math.sin(w) + dy * Math.cos(w)], hand: "offen" }; });
  const fasst = f >= 165 ? MENSCH.weich((f - 162) / 6) : 0, los = MENSCH.weich((f - 222) / 9), geht = f >= 132 && f < 162 ? MENSCH.gang(f, { von: FIG, bis: RX, y: UY, ab: 132, g, takt: 9, blick: 90 }) : null;
  const haelt = f < 48 ? [{ zu: f < 27 ? [ha[0], ha[1]] : [Math.min(bx - 104, 746), Math.min(by + 60, UY - 48 * g)], hand: "faust" }, { zu: f < 27 ? [ha[0], ha[1] - 34] : [Math.min(bx - 104, 748), Math.min(by + 20, UY - 58 * g)], hand: "faust" }] : null, ruhig = [{ winkel: [8, 12] }, { winkel: [8, 12] }];
  const arme = haelt || (f < 60 ? [0, 1].map(i => ({ von: { zu: [746 + 2 * i, UY - (48 + 10 * i) * g] }, nach: ruhig[i], t: MENSCH.weich((f - 45) / 12), hand: "offen" })) : fasst && !los ? griffe : f >= 99 && f < 132 ? [{ winkel: [70, 30], hand: "offen" }, { winkel: [60, 30], hand: "offen" }] : ruhig);
  s += mensch({ ...(geht || { x: f < 132 ? FIG : RX, y: UY, blick: 90 }), g, wer: "dutt", arme: geht ? geht.arme : arme, kopf: { neig: f >= 84 && f < 132 ? -14 : f >= 165 && f < 222 ? 4 : 0 }, augen: f >= 87 && f < 132 ? "gross" : "punkt", brauen: f >= 87 && f < 132 ? "hoch" : f >= 222 ? "sorge" : "gerade", mund: f < 66 ? "froh" : f < 87 ? "ruhig" : f < 132 ? "staunen" : f < 222 ? "gerade" : "schief" });
  return s;
});

/* ---- 480 Riesenblume am Amt ---- */
const p51blume = legetrick("p51f", 243, { bild: ["iris"], papier: ["pack"], varianten: { amt: "Neben dem Amt", zentrum: "Neben einem Haus für alle" } }, (f, id, v) => {
  const Y = 800, BX = 900, w0 = [[42, .36], [69, .44], [96, .55], [120, .68], [144, .8]];
  // die Blume wächst in fünf Schüben, jeder schießt etwas über
  let m = .3; w0.forEach(([ab, z], i) => { if (f >= ab) { const v = i ? w0[i - 1][1] : .3; m = mische(v, z, reihe(f, ab, [.45, 1.15, .92, 1.04, 1])); } });
  const wa = wackel(f, 2, 1.2);
  let s = NATUR.platte(170, 1790, Y - 20, { tiefe: 180, dicke: 22 });
  // Amt: Giebel, Säulen, Treppe; jeder Schub drückt es ein Stück zur Seite, es kippelt nach
  const stoss = [[69, 24], [96, 74], [120, 84], [144, 90]]; let ax = 1190, dreh = 0; stoss.forEach(([ab, d]) => { if (f >= ab + 3) { ax += d * reihe(f, ab + 3, [.4, .85, 1]); dreh += reihe(f, ab + 3, [4, 6, -3, 2, -1, 0]); } });
  let amt = kasten(-150, -16, 300, 16) + kasten(-132, -32, 264, 16) + kasten(-116, -150, 232, 118);
  for (let i = 0; i < 4; i++) amt += kasten(-104 + i * 60, -150, 24, 118, WEISS, 4);
  amt += kasten(-24, -112, 48, 80, INK, 4) + kasten(-134, -170, 268, 20) + vieleck([[-144, -170], [144, -170], [0, -240]]) + kreis(0, -194, 13, WEISS, 4) + zug("M0,-240V-300", 5) + form("M0,-300H56L42,-284L56,-268H0Z", WEISS, 4);
  // Zweite Fassung: Haus mit zwei Geschossen, breiter Tür unter einem Vordach, Aushang und Wimpeln
  if (v === "zentrum") amt = kasten(-140, -206, 280, 206) + kasten(-154, -222, 308, 18) + [-112, -30, 52].map(x => kasten(x, -184, 60, 52, WEISS, 4) + zug(`M${x + 30},-184v52`, 3.5)).join("") + kasten(-36, -96, 72, 96, INK, 4) + zug("M0,-96V0", 3.5).replaceAll(INK, WEISS) + vieleck([[-56, -100], [56, -100], [44, -118], [-44, -118]], WEISS, 4) + kasten(-118, -86, 58, 66, WEISS, 4) + zug("M-106,-70H-74M-106,-56H-80M-106,-42H-74", 3.5) + kasten(62, -86, 58, 52, WEISS, 4) + zug("M91,-86v52", 3.5) + zug("M-140,-222Q0,-196 140,-222", 3) + [-96, -48, 0, 48, 96].map(x => { const y = -222 + 13 * (1 - (x / 140) ** 2); return vieleck([[x - 12, y], [x + 12, y], [x, y + 24]], WEISS, 3); }).join("");
  s += lage(amt, { x: ax + (dreh > 0 ? 150 : -150), y: Y, dreh: dreh * .7, um: [dreh > 0 ? 150 : -150, 0] });
  if (stoss.some(([ab]) => f >= ab + 3 && f < ab + 12)) s += zug(`M${ax - 172},${Y - 4}h-40M${ax - 168},${Y - 26}h-26`, 5);
  // Erde aus Packpapier, Blume aus dem Stich
  const blume = foto(id, "iris", { x: BX + wa.x, y: Y + 10, mass: m, dreh: wa.dreh * .6 + (f > 150 ? 1 : 0), um: [178, 885] });
  const erde = lage(schnipsel(id, "pack", [[-120, 26], [-104, -8], [-60, -30], [-10, -38], [46, -32], [96, -12], [122, 26]], { rand: 6 }), { x: BX, y: Y + 6 });
  s += blume + erde;
  // Figur mit grüner Kanne: tritt heran, gießt, schaut hoch und geht einen Schritt zurück
  const g = 2.9, X = 570, an = MENSCH.gang(f, { von: 300, bis: X, y: Y + 30, ab: -36, g, takt: 11 }), giesst = f >= 36 && f < 150, neig = spur(f, [[27, 0], [36, 36], [147, 36], [156, 0]]), hoehe = spur(f, [[18, 27], [33, 52], [147, 52], [162, 27]]);
  const geht = f < 30, weg2 = f >= 180 ? MENSCH.gang(f, { von: X, bis: X - 98, y: Y + 30, ab: 180, g, takt: 12, blick: 90 }) : null, fig = geht ? an : weg2 || { x: X, y: Y + 30, blick: 90 };
  const hd = [fig.x + (hoehe > 40 ? 26 : 12 + (hoehe - 27) * .5) * g, Y + 30 - hoehe * g];
  const kanne = lage(form("M30,2L92,-34L100,-24L40,34Z", GRUEN, 4.5) + form("M84,-44L108,-14", "none", 7) + kasten(-34, -6, 74, 62, GRUEN, 4.5) + zug("M-26,-6C-30,-44 34,-44 32,-6", 7), { x: hd[0], y: hd[1], dreh: neig, um: [2, -34], mass: .92 });
  let wasser = ""; if (giesst) { const a = (neig) * Math.PI / 180, q = [96 - 2, -30 + 34], S = [hd[0] + (q[0] * Math.cos(a) - q[1] * Math.sin(a)) * .92, hd[1] + (q[0] * Math.sin(a) + q[1] * Math.cos(a)) * .92]; for (let i = 0; i < 12; i++) { const t = ((f / 24 + i * .2917) % 1), x = S[0] + (30 + i % 4 * 26) * t, y = S[1] + t * t * (Y - 14 - S[1]); if (y < Y - 16) wasser += zug(`M${r1(x)},${r1(y)}l${r1(4 - 2 * t)},${r1(8 + 12 * t)}`, 4.5); } }
  const hoch = f > 90;
  s += wasser + mensch({ ...fig, g, wer: "bommelmuetze", kopf: { neig: hoch ? -18 : giesst ? 6 : 0 }, mund: f > 156 ? "staunen" : "froh", augen: f > 156 ? "gross" : "punkt", brauen: hoch ? "hoch" : "gerade", ding: kanne, arme: [{ zu: hd, hand: "faust", lage: "vorn", haelt: true }, f > 192 ? { von: { winkel: [8, 12] }, nach: { winkel: [70, 90] }, t: MENSCH.weich((f - 192) / 14), hand: "offen" } : { winkel: [8, 12] }] });
  return s;
});

/* ---- 481 Gesicht aus drei Quellen ---- */
const p51gesicht = legetrick("p51g", 246, { bild: ["auge", "mund"], papier: ["karte", "zeitung"], varianten: { standard: "die Person setzt die Teile", "von-selbst": "das Gesicht setzt sich von selbst zusammen" } }, (f, id, v) => {
  const selbst = v === "von-selbst", g = 6.4, Y = 880, C = [1150, 410];
  let s = NATUR.platte(420, 1560, Y - 20, { tiefe: 130, dicke: 18 });
  // Standspiegel
  s += zug(`M900,${Y - 14}L960,700M1400,${Y - 14}L1340,700`, 16) + kasten(886, 90, 528, 660, WEISS, 6) + kasten(918, 122, 464, 596, WEISS, 4) + zug("M1300,150L1356,206M1262,150L1356,244", 4);
  // Kopfform aus der Landkarte
  const kopfform = [[-150, -170], [-96, -236], [0, -256], [96, -236], [150, -170], [172, -60], [160, 60], [118, 170], [56, 236], [-4, 250], [-62, 232], [-120, 166], [-162, 56], [-172, -60]];
  const nick = f < 210 ? 0 : reihe(f, 210, [0, -2, -5, -6, -5, -5.5]);
  // Teile: Anfang und Ziel relativ zur Mitte, Griff am linken Rand; die Finger schieben
  const T = [
    { n: "mund", m: .74, a: [40, -30, 38], z: [0, 128, 0], gr: [-92, 0], ab: 27 },
    { n: "auge", m: .56, a: [-104, 92, -46], z: [-78, -50, 0], gr: [-66, 4], ab: 72 },
    { n: "auge", m: .56, a: [30, 196, 64], z: [82, -50, 0], gr: [-66, 6], ab: 138, sp: 1 }];
  // Von selbst: Die Schnipsel hängen verstreut im Raum und sagen einzeln nichts, dann gleitet einer nach dem anderen in den Spiegel
  const LOSE = [[430, 250, 38], [600, -190, -46], [-520, -300, 64]], KL = [-790, 90, -24], uk = selbst ? MENSCH.weich((f - 24) / 27) : 1, Kx = selbst ? KL.map(q => q * (1 - uk)) : [0, 0, 0];
  if (selbst) T.forEach((t, i) => { t.a = LOSE[i]; t.ab = [66, 99, 132][i]; });
  const X0 = 800, X1 = selbst ? 800 : 906, geht = f >= 108 && f < 138 && !selbst, X = f < 108 ? X0 : f >= 138 ? X1 : X0;
  let teile = "", hd = null;
  const RUHE = x => [x + 11 * g, Y - 27 * g];
  T.forEach((t, i) => {
    const u = MENSCH.weich((f - t.ab - 12) / 21), k = f - t.ab, p = [0, 1, 2].map(j => mische(t.a[j], t.z[j], u)), a = p[2] * Math.PI / 180, o = [C[0] + p[0], C[1] + p[1]], G = [o[0] + (t.gr[0] * Math.cos(a) - t.gr[1] * Math.sin(a)), o[1] + (t.gr[0] * Math.sin(a) + t.gr[1] * Math.cos(a))];
    const druck = k >= 33 ? reihe(f, t.ab + 33, [1.1, .95, 1.03, 1]) : 1, w = k < 12 || k > 40 ? wackel(f, i + 5, 1) : { x: 0, y: 0, dreh: 0 };
    teile += foto(id, t.n, { x: o[0] + w.x, y: o[1] + w.y, dreh: p[2] + w.dreh, mass: t.sp ? [-t.m * druck, t.m * druck] : t.m * druck });
    if (k >= 0 && k < 50 && !selbst) { const v = k < 12 ? MENSCH.weich(k / 12) : k > 38 ? 1 - MENSCH.weich((k - 38) / 12) : 1, r = RUHE(X); hd = r.map((q, j) => mische(q, G[j], v)); }
  });
  s += lage(schnipsel(id, "karte", kopfform, { rand: 9, w: 3.5 }), { x: C[0] + Kx[0], y: C[1] + Kx[1], dreh: nick + Kx[2] }) + (nick ? `<g transform="rotate(${r1(nick)} ${C[0]} ${C[1]})">${teile}</g>` : teile);
  const p = geht ? MENSCH.gang(f, { von: X0, bis: X1, y: Y, ab: 108, g, takt: 14 }) : f >= 195 ? MENSCH.gang(f, { von: X1, bis: X0 - 34, y: Y, ab: 195, g, takt: 12, blick: 90 }) : { x: X, y: Y, blick: 90 };
  s += mensch({ ...p, g, wer: "", strich: 5.6, lehne: hd ? 12 : 0, mund: f > 192 ? "schief" : "ruhig", brauen: f > 192 ? "skeptisch" : "gerade", lid: MENSCH.lid(f, 3), kopf: { neig: f < 201 ? hd ? 3 : selbst ? reihe(f, 40, [0, -3, -4, -5, -4, -4, -4, -3, -2, 0]) : 0 : reihe(f, 201, [0, 4, 9, 12, 11]) }, arme: [hd ? { zu: hd, hand: "offen", lage: "vorn" } : f > 219 ? { von: { winkel: [8, 12] }, nach: { winkel: [40, 128] }, t: MENSCH.weich((f - 219) / 15), hand: "locker" } : { winkel: [8, 12] }, { winkel: [8, 12] }] });
  return s;
});

/* ---- 482 Ausgeschnittenes Ja ---- */
/* Bild f von 482, in Teilen: Platte mit Gestell, das beklebte Blatt, Haltung der Figur */
const jaTeile = (f, id) => {
  const Y = 850, B0 = [880, 520];
  let s = NATUR.platte(300, 1720, Y - 10, { tiefe: 150, dicke: 20 });
  // Blatt auf einem Ständer: leere Zeilen, unten das Feld für die Antwort
  s += zug(`M640,${Y - 26}L700,660M1120,${Y - 26}L1060,660`, 14); const gestell = s; s = kasten(560, 130, 640, 560, WEISS, 5.5) + zug("M610,190H900M610,232H1140M610,268H1100M610,304H1150", 5) + zug("M610,628H1150", 5) + `<rect x="640" y="344" width="480" height="268" fill="none"${strichel(4, ' stroke-dasharray="16 14"')}/>`;
  const J = "M-14,-92H58V-62H42V36Q42,92 -12,92Q-60,92 -60,42V28H-22V40Q-22,58 -10,58Q4,58 4,38V-62H-14Z", A = "M-26,-92H26L66,62H80V92H8V62H24L17,32H-18L-25,62H-8V92H-80V62H-66ZM0,-46L-11,4H11Z";
  const karten = [
    { d: J, p: [[-92, -112], [86, -118], [94, 106], [-84, 118]], a: "punkte", farbe: WEISS, z: [764, 478], dreh: -7, ab: 9, von: [-120, 700], huepfer: [[150, 800], [420, 812], [764, 478]] },
    { d: A, p: [[-104, -118], [98, -108], [106, 114], [-96, 108]], a: GRUEN, z: [998, 480], dreh: 6, ab: 69, von: [-120, 700], huepfer: [[170, 806], [450, 806], [998, 480]] }];
  karten.forEach((k, i) => {
    // Sprünge im Bogen: vor jedem Absprung gestaucht, im Flug gestreckt
    const t = f - k.ab, D = 15; if (t < 0) return; const n = Math.min(Math.floor(t / D), 3);
    let x, y, m = 1, dr = 0;
    if (n >= 3) { [x, y] = k.z; m = reihe(f, k.ab + 45, [1.14, 1.08, .94, 1.04, 1]); dr = k.dreh; }
    else { const a = n ? k.huepfer[n - 1] : k.von, b = k.huepfer[n], u = (t - n * D) / D, hoch = n === 2 ? 210 : 190; x = mische(a[0], b[0], u); y = mische(a[1], b[1], u) - 4 * hoch * u * (1 - u); m = u < .2 ? [1.14, .8] : [.95, 1.08]; dr = (n === 2 ? mische(-14, k.dreh, u) : -14 + 26 * u); if (n < 2 || u < .5) y -= u < .2 ? -20 : 0; }
    let g = vieleck(k.p, WEISS, 3) + `<polygon points="${ecken(rein(k.p, 8))}" fill="${k.a[0] === "#" ? k.a : `url(#${id}-${k.a})`}"/>` + `<path d="${k.d}" fill="${INK}" fill-rule="evenodd"${i ? "" : ` stroke="${WEISS}" stroke-width="16" paint-order="stroke"`}/>`;
    s += lage(g, { x, y, dreh: dr, mass: m });
    if (t >= 45 && t < 54) s += [-1, 1].map(q => zug(`M${k.z[0] + q * 128},${k.z[1] - 60}l${q * 26},-16M${k.z[0] + q * 130},${k.z[1] + 60}l${q * 26},14`, 5)).join("");
  });
  // Klebestreifen, einer nach dem anderen
  [[700, 372, -38, 129], [838, 384, 32, 138], [930, 380, -34, 147], [1068, 392, 40, 156]].forEach(([x, y, d, ab], i) => { if (f < ab) return; const u = reihe(f, ab, [-70, -24, 0]); const l = -58, r = 58, st = [[l, -17], [r, -17], [r - 8, -8], [r, 0], [r - 8, 8], [r, 17], [l, 17], [l + 8, 8], [l, 0], [l + 8, -8]]; s += lage(vieleck(st, PAPIER, 4) + zug(`M${l + 18},-6H${r - 18}M${l + 18},6H${r - 18}`, 1.8), { x, y: y + u, dreh: d + reihe(f, ab, [16, -6, 3, 0]) }); });
  // Figur daneben: Mund zu, schaut hin, hebt am Ende die leeren Hände
  const X = 1430, blickt = f < 24 ? 330 : 315, h = MENSCH.weich((f - 177) / 15);
  return { gestell, blatt: s, figur: { x: X, y: Y, g: 5, blick: blickt, wer: "dutt", strich: 5.3, mund: "gerade", augen: f > 168 ? "gross" : "punkt", brauen: f < 60 ? "gerade" : f < 168 ? "hoch" : "sorge", lid: MENSCH.lid(f, 5), kopf: { neig: f > 60 && f < 168 ? 4 : 0 }, arme: [0, 1].map(i => ({ von: { winkel: [9, 12] }, nach: { winkel: [38, 84] }, t: h, hand: h > .4 ? "offen" : "locker" })) } };
};
const p51ja = legetrick("p51h", 222, { papier: ["zeitung", "karo", "punkte", "linien"] }, (f, id) => { const { gestell, blatt, figur } = jaTeile(f, id); return gestell + blatt + mensch(figur); });

/* ---- 882 Zerknülltes Ja ---- Beginnt mit dem letzten Bild von 482: Die Figur nimmt das Blatt ab, knüllt es zusammen und wirft es weg. */
const p51zerknuellt = legetrick("p51n", 171, { papier: ["zeitung", "karo", "punkte", "linien"] }, (f, id) => {
  const { gestell, blatt, figur } = jaTeile(219, id), Y = 850, g = 5, X = 1326, NIMMT = 48, KNUELLT = 66, WIRFT = 114, LIEGT = 129;
  // Knäuel: ein Vieleck, das in Stufen kleiner wird; Falten, ein Rest Buchstabe und ein Rest vom grünen Papier bleiben sichtbar
  const knaeuel = (r, saat) => { const n = 15, p = [...Array(n)].map((_, i) => { const w = PI2 * (i + .5 * zufall(i + saat * 5)) / n, k = r * (i % 2 ? .78 + .14 * zufall(i * 3 + saat) : .98 + .16 * zufall(i * 7 + saat)); return [k * Math.cos(w), k * Math.sin(w)]; }), q = [[-.42, -.3], [.1, -.46], [.46, -.08], [.2, .3], [-.3, .42], [-.08, .02]].map(([x, y], i) => [r * (x + .2 * (zufall(i + saat * 11) - .5)), r * (y + .2 * (zufall(i * 3 + saat * 13) - .5))]), L = l => `M${l.map(e => ecken([e])).join("L")}`; return vieleck(p, WEISS, 5.5) + vieleck([p[1], p[2], p[3], q[3], q[2]], GRUEN, 4) + vieleck([p[8], p[9], q[0], q[5]], INK, 3) + zug(L([p[11], q[1], q[5], q[3]]) + L([p[14], q[2], q[1]]) + L([p[6], q[4], q[5]]) + L([q[4], q[3], p[4]]) + L([p[12], [q[1][0] * .4 + p[13][0] * .6, q[1][1] * .4 + p[13][1] * .6]]), 3.5); };
  const HAND = [X - 27 * g, Y - 50 * g], druck = f >= KNUELLT && f < WIRFT ? Math.floor((f - KNUELLT) / 6) % 2 : 0, r = reihe(f, KNUELLT, [164, 150, 154, 136, 140, 122, 126, 110, 112, 96, 98, 84, 84, 76]);
  const paar = b => [{ zu: [HAND[0] - (b - 14), HAND[1] + 8], hand: "offen", lage: "vorn" }, { zu: [HAND[0] + (b - 14), HAND[1] - 4], hand: "offen", lage: "vorn" }];
  const RAND = [1196, 470], hoch = [{ winkel: [150, 24], hand: "offen" }, { winkel: [30, 40] }], weit = [{ winkel: [66, 6], hand: "offen" }, { winkel: [18, 20] }];
  let p = spiel(f, { ...figur, lid: undefined }, [[12, 9, { arme: [{}, {}], brauen: "tief", mund: "gepresst", augen: "punkt" }], [21, 9, { blick: 270 }], [30, "geh", X, { takt: 9, schritt: 21 }], [NIMMT - 9, 9, { arme: [{ winkel: [14, 20] }, { zu: RAND, hand: "faust" }], lehne: 6 }], [NIMMT, 9, { lehne: -8, arme: [{ winkel: [40, 60], hand: "faust" }, { zu: [X - 14 * g, Y - 58 * g], hand: "faust" }] }]]);
  if (f >= KNUELLT) { const b = r * (druck ? .82 : 1); p = { ...p, blick: 285, lehne: druck ? 8 : 2, augen: druck ? "kneifen" : "punkt", arme: paar(Math.min(b, 112)), kopf: { neig: druck ? 7 : 2 } }; }
  if (f >= WIRFT) p = spiel(f, { ...p, blick: 285 }, [[WIRFT, 6, { lehne: -10, arme: hoch, augen: "punkt" }], [WIRFT + 6, 5, { lehne: 14, arme: weit }], [LIEGT + 3, 9, { blick: 315, lehne: 0, arme: [{}, {}], brauen: undefined, mund: "gerade", kopf: { neig: 0 } }], [LIEGT + 15, 9, { mund: "laecheln" }]]);
  let bl = "", vorn = "", k = "";
  if (f < NIMMT) bl = blatt;
  else if (f < KNUELLT) { const u = Math.min((f - NIMMT) / 3, 5); vorn = lage(blatt, { x: 880 + [40, 90, 150, 200, 236, 260][Math.floor(u)], y: 410 + [-6, 8, 40, 80, 120, 150][Math.floor(u)], dreh: [3, 9, 6, -4, -10, -6][Math.floor(u)], mass: [1, .96, .88, .78, .66, .56][Math.floor(u)], um: [880, 410] }); }
  else if (f < WIRFT + 6) { const w = f < WIRFT ? HAND : M_([X + 4 * g, Y - 96 * g], HAND, (WIRFT + 6 - f) / 6); k = lage(knaeuel(r, 3 + Math.floor((f - KNUELLT) / 12)), { x: w[0], y: w[1], dreh: (f - KNUELLT) * 2.3 }); }
  else { const u = Math.min((f - WIRFT - 6) / (LIEGT - WIRFT - 6), 1), v = Math.min(Math.max((f - LIEGT) / 9, 0), 1), Z = [470, Y - 34], Q = [330, Y - 34]; vorn = lage(knaeuel(76, 6), { x: v ? mische(Z[0], Q[0], v) : mische(X, Z[0], u), y: v ? Z[1] - 60 * v * (1 - v) * 2 : mische(Y - 96 * g, Z[1], u * u) - 60 * Math.sin(Math.PI * u), dreh: 115 - 210 * u - 80 * v }); }
  // Ruck beim Zusammendrücken
  if (druck) k += [-1, 1].map(q => zug(`M${HAND[0] + q * (r + 34)},${HAND[1] - 60}l${q * 30},-18M${HAND[0] + q * (r + 40)},${HAND[1] + 10}h${q * 32}`, 5)).join("");
  return gestell + bl + (f >= NIMMT ? zug("M700,600H1060", 14) : "") + mensch({ ...p, ding: k || undefined }) + vorn;
});
const M_ = (a, b, t) => a.map((v, i) => mische(v, b[i], t));


/* ---- 483 Plakatwand in Schichten ---- */
/* Teil eines Vielecks auf der Seite der Geraden durch m mit Richtung n, auf der (p − m)·n ≥ 0 liegt */
const halb = (l, m, n) => { const aus = [], d = p => (p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1]; l.forEach((p, i) => { const q = l[(i + 1) % l.length], a = d(p), b = d(q); if (a >= 0) aus.push(p); if (a >= 0 !== b >= 0) { const t = a / (a - b); aus.push([mische(p[0], q[0], t), mische(p[1], q[1], t)]); } }); return aus; };
const p51plakat = legetrick("p51i", 270, { bild: ["fax", "telefon", "hoerer", "lokkessel", "lokschlot", "lokdom", "lokdach"], papier: ["linien", "punkte"] }, (f, id) => {
  const Y = 850, L = 470, R = 1450, O = 110, U = 640, g = 4.9, E = [[L, O], [R, O], [R, U], [L, U]];
  let s = NATUR.platte(170, 1750, Y - 16, { tiefe: 150, dicke: 20 }) + kasten(600, U, 34, Y - U - 40) + kasten(1286, U, 34, Y - U - 40) + kasten(L - 24, O - 24, R - L + 48, U - O + 48, WEISS, 6);
  // ganz unten: Mauer mit Riss
  let wand = kasten(L, O, R - L, U - O, WEISS, 4), fugen = ""; for (let r = 0; r < 9; r++) { const y = O + r * 58.9; if (r) fugen += `M${L},${r1(y)}H${R}`; for (let x = L + (r % 2 ? 55 : 110); x < R; x += 110) fugen += `M${x},${r1(y)}v58.9`; }
  const breit = f < 231 ? 0 : reihe(f, 231, [0, 3, 6, 5]);
  const riss = [[1010, O], [986, 190], [1032, 262], [972, 350], [1016, 420], [958, 500], [1000, 566], [968, U]];
  wand += zug(fugen, 2.6) + form("M" + ecken([...riss.map((p, i) => [p[0] - 3 - breit - (i % 3) * 3, p[1]]), ...riss.slice().reverse().map((p, i) => [p[0] + 6 + breit + (i % 2) * 5, p[1]])]).replace(/ /g, "L") + "Z", INK, 3) + zug("M1032,262L1110,300L1140,352M972,350L900,392L872,460M1016,420L1074,470", 5);
  // drei Plakate, das jüngste oben
  const neuP = kasten(L, O, R - L, U - O, WEISS, 5) + lage(kasten(-92, -190, 184, 380, WEISS, 6) + kasten(-76, -160, 152, 300, INK, 0) + [0, 1, 2, 3, 4, 5].map(i => kasten(-56 + (i % 2) * 62, -136 + Math.floor(i / 2) * 88, 50, 62, WEISS, 0)).join("") + kreis(0, 164, 10, WEISS, 4), { x: 730, y: 376, dreh: 12 }) + kasten(940, 190, 420, 44, INK, 0) + kasten(940, 262, 300, 44, INK, 0) + zug("M940,370H1360M940,408H1330M940,446H1360M940,484H1200", 6) + kasten(940, 530, 170, 56, WEISS, 5);
  const alt1 = kasten(L, O, R - L, U - O, `url(#${id}-punkte)`, 5) + kasten(L + 36, O + 36, R - L - 72, U - O - 72, WEISS, 4) + foto(id, "fax", { x: 1180, y: 380, mass: .82 }) + kasten(546, 200, 300, 40, INK, 0) + kasten(546, 264, 220, 40, INK, 0) + zug("M546,360H880M546,396H860M546,432H880M546,468H760", 6);
  const alt2 = kasten(L, O, R - L, U - O, WEISS, 5) + `<path d="M${L + 14},${O + 14}H${R - 14}V${U - 14}H${L + 14}ZM${L + 30},${O + 30}H${R - 30}V${U - 30}H${L + 30}Z" fill="none"${strichel(3.5)}/>` + lage(["lokschlot", "lokdom", "lokdach", "lokkessel"].map(n => lage(`<use href="#${id}-${n}"/>`, { x: B(n).x, y: B(n).y })).join(""), { x: 560, y: 128, mass: .68 }) + kasten(700, 560, 520, 26, INK, 0) + kreis(600, 210, 40, WEISS, 4) + zug("M600,184V236M574,210H626", 5);
  const P = [{ b: neuP, ab: 24, r: -1 }, { b: alt1, ab: 96, r: 1 }, { b: alt2, ab: 168, r: -1 }], N = 54;
  s += wand;
  let vorn = "", fig = null, haufen = "";
  for (let i = 2; i >= 0; i--) {
    const { b, ab, r } = P[i], k = f - ab, ecke = r < 0 ? [R, U] : [L, U], start = r < 0 ? 1478 : 442, ende = i === 2 ? 640 : r < 0 ? 442 : 1478;
    if (k >= -12) {
      // laufen, die Ecke in der Hand
      const lauf = MENSCH.gang(f, { von: start, bis: ende, y: Y - 6, ab: ab + 3, g, takt: 9, schritt: 30 }), x = k < 3 ? start : k >= 3 + 63 ? ende : lauf.x, seite = r < 0 ? 270 : 90;
      if (k < 72) {
        const hand = [x + mische(ecke[0] - start, -r * 34, MENSCH.weich((k - 12) / 30)), mische(U, Y - 6 - 62 * g, MENSCH.weich((k - 3) / 24))];
        // ist die Figur am Ende, löst sich der Rest von selbst und schwingt über sie hinweg
        const schwung = reihe(k, 42, [0, .3, .68, .95]), ZIEL = [r < 0 ? 2 * L - R : 2 * R - L, hand[1] - 60];
        const H = k < 3 ? ecke : schwung ? hand.map((v, j) => mische(v, ZIEL[j], schwung)) : hand, frei = k >= N, weit = Math.hypot(H[0] - ecke[0], H[1] - ecke[1]) > 5;
        if (k < N) {
          let klebt = E, lappen = null; if (k >= 3 && weit) { const m = [(ecke[0] + H[0]) / 2, (ecke[1] + H[1]) / 2], d = Math.hypot(H[0] - ecke[0], H[1] - ecke[1]) || 1, n = [(H[0] - ecke[0]) / d, (H[1] - ecke[1]) / d]; klebt = halb(E, m, n); lappen = halb(E, m, [-n[0], -n[1]]).map(p => { const a = 2 * ((p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1]); return [p[0] - a * n[0], p[1] - a * n[1]]; }); }
          s += klebt.length > 2 ? `<clipPath id="${id}c${i}"><polygon points="${ecken(klebt)}"/></clipPath><g clip-path="url(#${id}c${i})">${b}</g>` : "";
          if (lappen && lappen.length > 2) { if (schwung) vorn += vieleck(lappen, WEISS, 5); else s += vieleck(lappen, WEISS, 5); }
        }
        const zu = k < -9 ? null : k < 3 ? [start, Y - 6 - 27 * g].map((v, j) => mische(v, ecke[j], MENSCH.weich((k + 9) / 9))) : k < 51 ? hand : null;
        if (!fig) fig = { ...(k >= 3 && k < 66 ? { ...lauf, lehne: (lauf.lehne || 0) + 9 * MENSCH.weich((k - 3) / 12) * (1 - MENSCH.weich((k - 48) / 12)) } : { x, y: Y - 6, blick: seite }), zu, r, k };
        if (frei) { const v = (k - N) / 15, y = mische(380, Y + 6, Math.min(v * v, 1)); if (v < 1) vorn = lage(vieleck([[-300, -190], [-120, -230], [60, -170], [260, -210], [320, 40], [180, 200], [-60, 160], [-280, 210], [-340, 20]].map(p => p.map(q => q * (1 - .45 * v))), WEISS, 5) + zug("M-160,-90L-40,-20L60,-80M-60,70L80,40L150,90", 4), { x: mische(r < 0 ? 300 : 1620, r < 0 ? 270 : 1650, v), y, dreh: r * 70 * v, mass: [1, 1 - .3 * v] }); }
      }
      if (k >= N + 15) haufen += lage(vieleck([[-100, 0], [-116, -40], [-70, -84], [-20, -66], [16, -104], [70, -78], [112, -44], [96, 0]], WEISS, 5) + zug("M-70,-84L-40,-30L16,-104M-40,-30L30,-20L70,-78M30,-20L112,-44", 3.5), { x: (r < 0 ? 270 : 1650) + (i === 2 ? 70 : 0), y: Y + 12 + (i === 2 ? 14 : 0), mass: reihe(f, ab + N + 15, [1.1, .92, 1]) });
    } else s += b;
  }
  if (!fig) { const k = P.find(p => f < p.ab), letzt = !k, r = letzt ? -1 : k.r; fig = { x: letzt ? 640 : r < 0 ? 1478 : 442, y: Y - 6, blick: letzt ? 90 : r < 0 ? 270 : 90, zu: null, k: 99 }; }
  const { zu, k, r, ...p } = fig, da = f >= 240;
  // zwischen zwei Plakaten geht die Figur weiter bis zur nächsten Ecke
  const nah = p.blick === 270 ? 1 : 0, arme = [0, 1].map(i => zu && i === nah ? { zu, hand: "faust", lage: "vorn", haelt: true } : p.arme?.[i] || { winkel: da && i === nah ? [30, 120] : [8, 12] });
  return s + haufen + mensch({ ...p, g, wer: "runde-brille", strich: 5.3, mund: da ? "staunen" : k > 0 && k < 60 ? "gepresst" : "ruhig", brauen: da ? "hoch" : "gerade", kopf: { neig: da ? -6 : 0 }, arme }) + vorn;
});

/* ---- gezeichnetes Handy: Mitte, Höhe ---- */
const handyZ = (h, { schirm = GRUEN, w = 5 } = {}) => { const b = h * .52; return `<rect x="${r1(-b / 2)}" y="${r1(-h / 2)}" width="${r1(b)}" height="${r1(h)}" fill="${WEISS}"${strichel(w)}/><rect x="${r1(-b * .4)}" y="${r1(-h * .41)}" width="${r1(b * .8)}" height="${r1(h * .78)}" fill="${schirm}"${strichel(w * .7)}/>` + zug(`M${r1(-b * .12)},${r1(h * .435)}H${r1(b * .12)}`, w * .7); };

/* ---- 484 Dampfmaschine mit Telefon ---- */
const p51maschine = legetrick("p51j", 243, { bild: ["lokkessel", "lokschlot", "lokdom", "lokdach"], papier: ["linien"] }, (f, id) => {
  const Y = 800, takt = Math.floor(f / 6), OX = 170, OY = 118, S = .98;
  // Kamera: in Schritten zum Antrieb
  const k = reihe(f, 126, [0, .06, .16, .3, .46, .62, .76, .87, .94, .98, 1]), z = mische(1, 2.7, k), KX = mische(960, 1702, k), KY = mische(540, 668, k), w = v => v / mische(1, 1.75, k);
  let s = NATUR.platte(90, 1830, Y - 10, { tiefe: 130, dicke: 22, strich: w(5) });
  // Schwungrad mit gestochenen Speichen, dahinter der Riemen
  const RX = 1450, RY = 590, RR = 150, dreh = f * 5, HX = 1702, HY = 668, PX = 1702, PY = 742, pr = 20;
  const winkel = Math.atan2(PY - RY, PX - RX), q = [-Math.sin(winkel), Math.cos(winkel)], versatz = Math.floor(f / 3) % 4 * 9;
  const riemen = [[1, 0], [-1, 1]].map(([v]) => { const a = [RX + q[0] * RR * v, RY + q[1] * RR * v], b = [PX + q[0] * pr * v, PY + q[1] * pr * v]; return zug(`M${ecken([a])}L${ecken([b])}`, 13) + `<path d="M${ecken([a])}L${ecken([b])}" stroke="${WEISS}" stroke-width="6" stroke-dasharray="20 16" stroke-dashoffset="${-versatz * v}" fill="none"/>`; }).join("");
  // Dampf: Wolken steigen in Stufen aus dem Schlot
  for (let i = 0; i < 5; i++) { const t = ((f / 90 + i / 5) % 1), g = Math.floor(t * 15) / 15; if (g > .02) s += NATUR.wolke(OX + 252 + g * 260 + 12 * Math.sin(i * 2 + g * 6), 226 - g * 190, 60 + g * 170, { form: i % 3, strich: w(5) }); }
  // Maschine: vier Ausschnitte stampfen im Wechsel
  const teil = (n, hub, kipp = 0) => { const b = B(n); return lage(`<use href="#${id}-${n}"/>`, { x: OX + (b.x + b.b / 2) * S, y: OY + (b.y + b.h) * S - hub + 6, dreh: kipp, mass: S, um: [b.b / 2, b.h] }); }, auf = i => [0, 26, 34, 10][(takt + i) % 4];
  s += teil("lokschlot", auf(0) + 4, takt % 2 ? 2 : -2) + teil("lokdom", auf(2) + 6, takt % 2 ? -2 : 2) + teil("lokdach", auf(1) * .7, 0) + teil("lokkessel", [0, 5, 0, 8][takt % 4], [0, .5, 0, -.5][takt % 4]);
  s += kasten(RX - 26, RY, 52, Y - RY - 6, WEISS, w(5)) + riemen + kreis(RX, RY, RR, INK, w(6)) + kreis(RX, RY, RR - 30, `url(#${id}-linien)`, w(5)) + Array.from({ length: 6 }, (_, i) => { const a = (dreh + i * 60) * Math.PI / 180; return zug(`M${RX},${RY}L${r1(RX + (RR - 30) * Math.cos(a))},${r1(RY + (RR - 30) * Math.sin(a))}`, 15) + `<path d="M${RX},${RY}L${r1(RX + (RR - 30) * Math.cos(a))},${r1(RY + (RR - 30) * Math.sin(a))}" stroke="${WEISS}" stroke-width="7"/>`; }).join("") + kreis(RX, RY, 26, WEISS, w(5));
  // Kurbelstange vom Rad zur Maschine
  { const a = dreh * Math.PI / 180, p = [RX + 82 * Math.cos(a), RY + 82 * Math.sin(a)]; s += zug(`M${ecken([p])}L1090,640`, 20) + `<path d="M${ecken([p])}L1090,640" stroke="${WEISS}" stroke-width="10" stroke-linecap="round"/>` + kreis(...p, 11, INK, 0) + kreis(1090, 640, 11, INK, 0); }
  // Antrieb: das Handy steckt in einer Klammer, darunter die Riemenscheibe
  const brumm = Math.floor(f / 3) % 2 ? 1.6 : -1.6;
  s += kasten(HX - 44, Y - 40, 88, 34, WEISS, w(5)) + kasten(HX - 9, HY + 40, 18, 80, WEISS, w(5)) + kreis(PX, PY, pr + 5, WEISS, w(5)) + zug(`M${PX},${PY}l${r1(18 * Math.cos(dreh / 20))},${r1(18 * Math.sin(dreh / 20))}`, w(5)) + lage(handyZ(118, { w: w(6) }), { x: HX + brumm, y: HY - 22, dreh: brumm * .8 });
  // Schirm: Ladebalken aus drei Balken, die laufen
  s += lage([0, 1, 2].map(i => kasten(-15, -4 + i * 14, [30, 18, 24][(i + takt) % 3], 6, INK, 0)).join("") + zug("M-9,-32L2,-24L-9,-16", w(5)), { x: HX + brumm, y: HY - 26, dreh: brumm * .8 });
  if (f >= 156) s += [-1, 1].map(v => [0, 1].map(i => (takt + i) % 2 ? zug(`M${HX + v * (48 + i * 12)},${HY - 46 + i * -4}q${v * 9},22 0,${44 + i * 8}`, w(5)) : "").join("")).join("");
  return `<g transform="translate(${r1(960 - KX * z)} ${r1(540 - KY * z)}) scale(${z3(z)})">${s}</g>`;
});

/* ---- 485 Fünf Teile, drei Bilder ---- */
const p51teile = legetrick("p51k", 243, { papier: ["karo", "karte", "punkte", "linien"] }, (f, id) => {
  // Reihenfolge = Ebenen von hinten nach vorn. Lagen für Haus, Schiff, Gesicht: [x, y, Drehung]
  const T = [
    { a: "punkte", p: [[-250, -52], [246, -58], [252, 54], [-246, 58]], l: [[960, 792, 0], [960, 772, -2], [960, 240, -3]] },
    { a: "karo", p: [[-190, -188], [186, -194], [192, 190], [-188, 188]], l: [[960, 556, 0], [990, 330, -3], [960, 500, 2]] },
    { a: "karte", p: [[-268, 124], [266, 128], [4, -138]], l: [[960, 262, 0], [960, 648, 180], [960, 520, 0]], kl: 2 },
    { a: "linien", p: rund(0, 0, 84, 84, 16, 5), l: [[1064, 508, 0], [600, 270, 0], [960, 392, 0]] },
    { a: GRUEN, p: [[-56, -86], [54, -84], [58, 86], [-54, 84]], l: [[886, 660, 0], [1072, 86, -90], [960, 632, 90]] }];
  // Gesicht: das Dreieck ist die Nase und liegt dafür kleiner gefaltet
  const FALTE = [[-88, 70], [88, 72], [4, -84]];
  let s = "", klatsch = "";
  const lagen = T.map((t, i) => {
    let o = t.l[0], hoch = 0, m = 1, flug = false, nase = false;
    for (const [n, ab0] of [[1, 36], [2, 126]]) {
      const ab = ab0 + i * 6, k = f - ab; if (k < 0) continue;
      const u = Math.min(k / 21, 1), v = MENSCH.weich(u), A = t.l[n - 1], C = t.l[n];
      if (u < 1) { o = [0, 1, 2].map(j => mische(A[j], C[j], v)); hoch = Math.sin(Math.PI * u) * 130; m = 1 + .16 * Math.sin(Math.PI * u); flug = true; }
      else { o = C; m = reihe(k, 21, AUFSCHLAG); flug = false; if (k < 30) klatsch += [0, 1, 2, 3].map(q => { const w = (45 + q * 90) * Math.PI / 180, r = [250, 270, 210, 110, 100][i]; return zug(`M${r1(C[0] + r * Math.cos(w))},${r1(C[1] + r * .8 * Math.sin(w))}l${r1(34 * Math.cos(w))},${r1(34 * Math.sin(w))}`, 5); }).join(""); }
      if (n === 2 && t.kl) nase = u > .5;
    }
    const w = flug ? { x: 0, y: 0, dreh: 0 } : wackel(f, i + 3, 1.4);
    return { i, flug, g: lage(schnipsel(id, t.a, nase ? FALTE : t.p, { rand: 9, w: 3.5 }), { x: o[0] + w.x, y: o[1] - hoch + w.y, dreh: o[2] + w.dreh, mass: m }) };
  });
  // im Gesicht liegt der Punktstreifen als Hut oben, sonst unten; was fliegt, ist vorn
  const folge = f >= 141 ? [1, 0, 2, 3, 4] : f >= 51 ? [1, 2, 0, 3, 4] : [0, 1, 2, 3, 4];
  s += folge.filter(i => !lagen[i].flug).map(i => lagen[i].g).join("") + klatsch + lagen.filter(l => l.flug).map(l => l.g).join("");
  // fertig: ein Auge blinzelt
  if (f >= 180) { const zu = reihe(f, 198, [0, 1, 1, 0]); s += zu ? zug("M906,392Q960,422 1014,392", 9) : kreis(968, 396, 26, INK, 0) + kreis(977, 387, 8, WEISS, 0); }
  return `<g transform="translate(0 18)">${s}</g>`;
});

/* ---- 486 Album der Geräte ---- */
const p51album = legetrick("p51l", 243, { bild: ["telefon", "hoerer", "fax", "rechner"], papier: ["pack"] }, (f, id) => {
  const Y = 862, M = 860, O = 110, U = 742, BR = 600, g = 5.2;
  let s = NATUR.platte(200, 1760, Y - 16, { tiefe: 130, dicke: 20 }) + zug(`M480,${Y - 26}L560,${U}M1240,${Y - 26}L1160,${U}`, 14);
  const ecke = (x, y, dx, dy) => vieleck([[x, y], [x + 46 * dx, y], [x, y + 46 * dy]], INK, 3);
  const rahmen = (b, h) => ecke(-b / 2, -h / 2, 1, 1) + ecke(b / 2, -h / 2, -1, 1) + ecke(-b / 2, h / 2, 1, -1) + ecke(b / 2, h / 2, -1, -1);
  // Seite: Ursprung am Falz, nach rechts; Inhalt sitzt in der Mitte
  const inhalt = { telefon: foto(id, "telefon", { mass: .62, y: 26 }) + foto(id, "hoerer", { x: 46, y: -106, mass: .62 }), fax: foto(id, "fax", { mass: .7 }), rechner: foto(id, "rechner", { mass: .72 }), leer: "" };
  const seite = (n, links, m = 1) => { const x = links ? -BR : 0; return lage(kasten(x, O, BR, U - O, WEISS, 5) + zug(links ? `M-30,${O}V${U}` : `M30,${O}V${U}`, 2.5) + lage(kasten(-236, -216, 472, 432, n === "leer" ? PAPIER : WEISS, n === "leer" ? 0 : 3) + inhalt[n] + rahmen(486, 446), { x: x + BR / 2 + (links ? -8 : 8), y: (O + U) / 2 }) + zug(`M${x + BR / 2 - 90},${U - 42}H${x + BR / 2 + 90}`, 5), { x: M, mass: [m, 1] }); };
  s += kasten(M - BR - 26, O - 22, 2 * BR + 52, U - O + 44, `url(#${id}-pack)`, 6) + [0, 1].map(i => kasten(M - BR - 10 + i * 5, O - 8 + i * 4, 2 * BR + 20 - i * 10, U - O + 16 - i * 8, WEISS, 3)).join("");
  // zwei Blätter wenden sich in Stufen
  const bl = [36, 93], u = bl.map(ab => f < ab ? 0 : reihe(f, ab, [.12, .3, .5, .7, .88, 1.03, 1]));
  // Blatt 0: vorn Telefon, hinten Faxgerät · Blatt 1: vorn Rechner, hinten nichts, danach die letzte Seite
  const blatt = (v, h, t) => t < .5 ? seite(v, false, Math.max(Math.cos(Math.PI * t), .02)) : seite(h, true, Math.max(-Math.cos(Math.PI * Math.min(t, 1)), .02));
  const links0 = kasten(M - BR, O, BR, U - O, WEISS, 5) + zug(`M${M - 30},${O}V${U}`, 2.5) + lage(kasten(-150, -60, 300, 120, WEISS, 5) + zug("M-100,-16H100M-100,18H50", 6), { x: M - BR / 2, y: (O + U) / 2 });
  s += u[0] < 1 ? links0 : "";
  s += seite("leer", false) + (u[1] < .5 ? blatt("rechner", "rechner", u[1]) : "") + (u[0] < .5 ? blatt("telefon", "fax", u[0]) : "") + (u[0] >= .5 ? blatt("telefon", "fax", u[0]) : "") + (u[1] >= .5 ? blatt("fax", "rechner", u[1]) : "");
  s += zug(`M${M},${O - 22}V${U + 22}`, 6);
  // Figur blättert zweimal um, tritt heran, zieht ihr Handy hervor und hält es vor die leeren Ecken
  const X0 = 1585, X = 1356, an = MENSCH.gang(f, { von: X0, bis: X, y: Y, ab: 144, g, takt: 9 }), geht = f >= 144 && f < 180, da = f >= 180, hoch = MENSCH.weich((f - 183) / 18), ruck = f >= 201 ? reihe(f, 201, [0, 8, -5, 2, 0]) : 0;
  const RUHE = x => [x - 12 * g, Y - 28 * g], ZI = [M + BR / 2 + 20, (O + U) / 2 + 50];
  let hd = da ? RUHE(X).map((v, i) => mische(v, ZI[i], hoch)) : null;
  // die Hand fasst den Rand des Blatts, schiebt es an und lässt los
  for (const ab of bl) { const k = f - ab; if (k >= -12 && k < 15) { const R = [M + BR - 6, 470], v = [M + BR * Math.cos(Math.PI * .12) - 8, 470]; hd = spur(k, [[-12, RUHE(X0)], [-3, R], [0, v], [3, [v[0] - 26, 476]], [14, RUHE(X0)]]); } }
  const p = geht ? an : { x: da ? X : X0, y: Y, blick: 270 };
  const handy = da ? lage(handyZ(200, { w: 5 }), { x: hd[0] - 46, y: hd[1] - 40, dreh: mische(60, 0, hoch) + ruck }) : "";
  s += mensch({ ...p, g, wer: "dutt", strich: 5.3, mund: f > 210 ? "schief" : "ruhig", brauen: f > 210 ? "sorge" : "hoch", augen: "punkt", lid: MENSCH.lid(f, 6), lehne: da ? 7 * hoch : hd ? 7 : 0, kopf: { neig: f > 210 ? reihe(f, 210, [0, 4, 9, 8]) : 0 }, ding: handy, arme: geht ? an.arme : [{ winkel: [8, 12] }, hd ? { zu: hd, hand: da ? "faust" : "offen", lage: "vorn", haelt: da } : { winkel: [8, 12] }] });
  return s;
});

/* ---- 487 Ergänzte Hälfte ---- */
const p51haelfte = legetrick("p51m", 249, { bild: ["fotolinks", "fotorechts"] }, (f, id) => {
  // Bild der Fotos: linke Hälfte 560 breit, rechte 540, beide 620 hoch, Ursprung links oben
  const OX = 400, OY = 130, P = (x, y) => [OX + x, OY + y];
  let s = `<rect x="${OX - 9}" y="${OY - 9}" width="1118" height="638" fill="${WEISS}"${strichel(2.5, ' stroke-dasharray="14 12"')}/>`;
  // Was der Stift zeichnet: Züge in der Reihenfolge, Maße der Fotos
  const kr = (x, y, r, a = 0, b = 360, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const w = (a + (b - a) * i / n) * Math.PI / 180; return [x + r * Math.cos(w), y + r * Math.sin(w)]; });
  const Z = [
    { p: [[560, 252], [650, 250], [652, 214], [662, 202], [662, 176], ...kr(706, 176, 44, 180, 360, 14), [750, 202], [760, 214], [762, 250], [806, 250]], w: 6 },
    { p: [[806, 420], [806, 122], [786, 116], [820, 104], [1040, 104], [1060, 116], [1040, 124], [1040, 420]], w: 7 },
    { p: [[846, 160], [1000, 160], [1000, 268], [846, 268], [846, 160]], w: 5 },
    { p: [[560, 424], [1064, 424], [1064, 466], [560, 466]], w: 7 },
    { p: [[560, 388], [806, 388]], w: 5 },
    { p: [[640, 252], [640, 388], [740, 388], [740, 252]], w: 4 },
    { p: kr(672, 500, 74, -90, 270), w: 7 }, { p: kr(918, 500, 74, -90, 270), w: 7 },
    { p: [[598, 500], [746, 500], [672, 426], [672, 574], [620, 448], [724, 552]], w: 4 },
    { p: [[844, 500], [992, 500], [918, 426], [918, 574], [866, 448], [970, 552]], w: 4 },
    { p: [[560, 508], [672, 520], [918, 520]], w: 9 },
    { p: [[1064, 440], [1092, 440], [1092, 424], [1092, 456]], w: 7 },
    { p: [[560, 578], [1096, 578]], w: 7 }, { p: [[1096, 604], [560, 604]], w: 4 }];
  const lang = l => l.p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - l.p[i][0], q[1] - l.p[i][1]), 0), AB = 18, BIS = 165;
  // Zeit nach Länge, dazwischen hebt der Stift kurz ab
  const luft = 130, alle = Z.reduce((a, l) => a + lang(l) + luft, 0) - luft; let rest = anteil(f, AB, BIS - AB) * alle, spitze = null, ab = 0;
  Z.forEach((l, i) => {
    const L = lang(l), d = Math.min(rest, L); if (rest <= 0 && i) return;
    let r = d; const q = [l.p[0]]; for (let j = 1; j < l.p.length && r > 0; j++) { const e = Math.hypot(l.p[j][0] - l.p[j - 1][0], l.p[j][1] - l.p[j - 1][1]); if (r >= e) q.push(l.p[j]); else q.push([mische(l.p[j - 1][0], l.p[j][0], r / e), mische(l.p[j - 1][1], l.p[j][1], r / e)]); r -= e; }
    if (d > 0) s += zug("M" + q.map(e => ecken([P(...e)])).join("L"), l.w);
    spitze = q[q.length - 1]; ab = 0;
    if (rest > L && Z[i + 1]) { const u = Math.min((rest - L) / luft, 1); spitze = [mische(spitze[0], Z[i + 1].p[0][0], u), mische(spitze[1], Z[i + 1].p[0][1], u)]; ab = 20 * Math.sin(Math.PI * u); }
    rest -= L + luft;
  });
  s += foto(id, "fotolinks", { x: OX + 280, y: OY + 310 });
  // Risskante der linken Hälfte
  const kante = Array.from({ length: 17 }, (_, i) => [OX + 560 + (i % 2 ? 9 : -5) + 5 * zufall(i), OY - 9 + i * 638 / 16]);
  s += vieleck([[OX + 548, OY - 9], ...kante, [OX + 548, OY + 629]], WEISS, 0) + zug("M" + kante.map(q => ecken([q])).join("L"), 2.5);
  // das echte Stück schiebt sich von rechts über die Zeichnung
  const RE = 189, rx = reihe(f, RE, [1100, 860, 610, 380, 190, 60, -8, 5, 0]), rd = reihe(f, RE, [9, 8, 7, 6, 4, 2, -1, .6, 0]);
  let echt = ""; if (f >= RE) { const w = rx ? { x: 0, y: 0, dreh: 0 } : wackel(f, 2, .8); echt = foto(id, "fotorechts", { x: OX + 566 + 270 + rx + w.x, y: OY + 310 + w.y, dreh: rd + w.dreh }); }
  // Hand mit Stift
  const rein = 1 - MENSCH.weich(f / 15), raus = MENSCH.weich((f - BIS - 6) / 24), hx = OX + spitze[0] + 900 * rein + 760 * raus, hy = OY + spitze[1] - ab + 500 * rein + 620 * raus;
  if (raus < 1) {
    // die Hand so setzen, dass die Spitze des Stifts genau auf dem Strich liegt
    const q = { g: .62, haltung: "stift", ansicht: "seite", dreh: 34, vor: ["daumen"], strich: 7 }, h0 = handZeichnen(q).stift, w = h0.winkel * Math.PI / 180, d = [Math.cos(w), Math.sin(w)], n = [-d[1], d[0]], auf = (a, b) => [hx + d[0] * a + n[0] * b, hy + d[1] * a + n[1] * b], VOR = 104;
    const h = handZeichnen({ ...q, x: hx + d[0] * VOR - h0.x, y: hy + d[1] * VOR - h0.y });
    s += h.ganz + vieleck([auf(34, -13), auf(330, -13), auf(330, 13), auf(34, 13)], WEISS, 6) + vieleck([auf(0, 0), auf(34, -13), auf(34, 13)], WEISS, 5) + vieleck([auf(0, 0), auf(13, -5), auf(13, 5)], INK, 2) + zug(`M${ecken([auf(300, -13)])}L${ecken([auf(300, 13)])}`, 5) + h.vorn;
  }
  return s + echt;
});
/* ---- 605 Sphinx als Collage ---- */
/* Haltungen und Gehen aneinandergereiht: [[ab, dauer, { … }], [ab, "geh", x, { takt, schritt }], …], wie in p56 */
const spiel = (f, start, liste) => {
  let P = { arme: [{}, {}], ...start };
  const steht = q => MENSCH.stand(q.x, q.y, q.blick, q.g);
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const s = MENSCH.gang(f, { von: [P.x, P.y], bis: [q, P.y], g: P.g, ab, ...mehr }), d = f - ab;
      if (d < s.dauer) return MENSCH.antritt(P, { ...s, arme: [0, 1].map(i => ({ von: P.arme[i] || {}, nach: s.arme[i], t: MENSCH.weich(Math.min(d / 8, (s.dauer - d) / 8, 1)) })) }, d);
      P = { ...P, x: q, blick: s.blick };
    } else P = MENSCH.misch(P, { ...P, ...q }, MENSCH.weich((f - ab) / n));
  }
  return { ...P, beine: steht(P) };
};
/* Bilder der neun Felder, je um (0, 0), rund 60 hoch: 0 Ampel, 1 nur ihr Mast, 2 Baum, 3 Haus, 4 Wolke, 5 Bus, 6 Laterne */
const FELD = [() => zug("M0,14V31", 5) + kasten(-12, -30, 24, 45, WEISS, 3.6) + [-20, -7, 6].map(y => kreis(0, y, 4.6, WEISS, 2.8)).join(""), () => zug("M-20,-31V31M-20,-25H6", 5.5) + kasten(-35, -31, 11, 22, WEISS, 3.4), () => lage(baumZ(24, 3.6), { y: 31 }), () => lage(hausZ(42, 32, { w: 3.6 }), { y: 30 }), () => NATUR.wolke(0, 14, 56, { strich: 3.6 }), () => kasten(-28, -18, 56, 36, WEISS, 3.6) + zug("M-28,0H28M-10,-18V0M10,-18V0", 3) + kreis(-14, 20, 6.5, WEISS, 3.6) + kreis(14, 20, 6.5, WEISS, 3.6), () => zug("M0,-20V31M0,-20H18", 4.5) + form("M8,-20h20l-4,12h-12Z", WEISS, 3.4)];
const p51sphinx = legetrick("p51n", 288, { bild: ["sphinxleib", "sphinxkopf", "sphinxkiefer"], papier: ["karte", "pack", "zeitung", "rechnung", "linien", "punkte"] }, (f, id) => {
  // Fußpunkt der Sphinx, ihr Drehpunkt rechts unten; der Kopf ist größer abgezogen als der Leib (MK statt .5, siehe quelle.py)
  const Y = 784, X0 = 966, DX = X0 + 800, MK = .78, L = B("sphinxleib"), K = B("sphinxkopf"), J = B("sphinxkiefer"), kp = (x, y) => [x * MK - K.x, y * MK - K.y];
  const taubeX = q => q < 72 ? 380 : q < 144 ? 380 + (q - 72) * 6.7 : q < 177 ? 862 : 862 + (q - 177) * 10.4, tx = taubeX(f);
  let s = NATUR.platte(60, 1860, Y, { tiefe: 130, dicke: 20 });
  // Pyramiden aus Papier
  s += lage(schnipsel(id, "rechnung", [[-150, 0], [150, 0], [4, -206]]), { x: 250, y: Y - 112, dreh: -.6 }) + lage(schnipsel(id, "linien", [[-96, 0], [100, 0], [-4, -132]]), { x: 430, y: Y - 104, dreh: .8 });
  s += lage(schnipsel(id, "punkte", rund(0, 0, 58, 58, 14, 3)), { x: 600, y: 170, ...(({ x, y, dreh }) => ({ x: 600 + x, y: 170 + y, dreh }))(wackel(f, 5)) });

  // Sphinx: Kiefer klappt beim Reden, der Kopf nickt dazu; für die Taube kippt sie wie ein Pappschild hoch
  const redet = f < 15 ? 0 : f < 48 ? reihe(f, 15, [14, 34, 10, 38, 22, 44, 8, 30, 40, 12, 0]) : f < 72 ? reihe(f, 48, [30, 62, 74, 74, 40, 0]) : reihe(f, 231, [16, 40, 12, 34, 44, 10, 0]) * (f >= 231 ? 1 : 0);
  const nickt = f < 15 ? 0 : f < 48 ? reihe(f, 15, [-1, 1.6, -2.2, 1, -1.6, 2, -1, 1.4, -1.8, .6, 0]) : f < 75 ? reihe(f, 48, [-3, -7, -9, 5, 3, -1, .6, 0]) : f >= 231 ? reihe(f, 231, [1.6, -2, 1, -1.8, 1.4, -.8, 0]) : wackel(f, 2, .5).dreh;
  const kippt = f < 207 ? (f < 159 ? 0 : reihe(f, 159, [2, 6, 10.5, 9.5, 10])) : reihe(f, 207, [8.5, 4, 0, 1.4, 0, .5, 0]);
  const mild = f >= 153 && f < 213, streng = f >= 72 && !mild, zu = MENSCH.lid(f, 9) > .5;
  const leib = lage(schnipsel(id, "karte", [[372, 0], [360, -120], [430, -190], [560, -238], [676, -230], [768, -168], [800, -60], [796, 0]]), {})
    + lage(schnipsel(id, "pack", [[0, 0], [-14, -40], [40, -72], [78, -150], [64, -214], [92, -236], [122, -210], [116, -120], [70, -42], [34, 4]], { rand: 6 }), { x: 768, y: -34, dreh: reihe(f % 72, 0, [0, 3, 7, 10, 7, 3, 0, -3, -5, -3]) })
    + `<use href="#${id}-sphinxleib" x="0" y="${r1(-L.h - 2)}"/>`
    + schnipsel(id, "zeitung", [[486, 0], [478, -86], [530, -168], [620, -186], [700, -140], [716, -60], [690, 0]]) + schnipsel(id, "pack", [[420, 2], [414, -30], [446, -50], [610, -46], [636, 2]], { rand: 6 })
    + schnipsel(id, "pack", [[96, 4], [92, -34], [122, -58], [300, -52], [330, 4]], { rand: 6 }) + schnipsel(id, "karte", [[-74, 6], [-80, -34], [-46, -62], [180, -56], [206, 6]], { rand: 6 }) + zug("M-54,-6V-30M-30,-6V-32M112,-6V-28M136,-6V-30M436,-8V-26M458,-8V-28", 4);
  // Augen aus Papier, sie sehen zu dem, um den es geht
  const auge = (kx, ky, r, saat) => {
    const [x, y] = kp(kx, ky), ziel = f >= 150 && f < 264 ? [tx, Y - 40] : [f < 78 ? 440 : 570, 520], a = Math.atan2(ziel[1] - 300, ziel[0] - (X0 + x)), px = x + Math.cos(a) * r * .44, py = y + Math.sin(a) * r * .44, h = zu ? 1 : streng ? .52 : mild ? 0 : .26;
    const kreisr = rund(x, y, r, r, 13, saat), lid = h > 0 ? `<clipPath id="${id}-l${saat}"><rect x="${r1(x - r - 4)}" y="${r1(y - r - 4)}" width="${r1(2 * r + 8)}" height="${r1(4 + 2 * r * h + (h === 1 ? 4 : 0))}"/></clipPath><g clip-path="url(#${id}-l${saat})">${vieleck(kreisr, WEISS, 4)}<polygon points="${ecken(rein(kreisr, 4))}" fill="url(#${id})"/></g>` + (h < 1 ? zug(`M${r1(x - r * Math.sqrt(1 - (1 - 2 * h) ** 2))},${r1(y - r + 2 * r * h)}H${r1(x + r * Math.sqrt(1 - (1 - 2 * h) ** 2))}`, 5) : "") : "";
    return vieleck(kreisr, WEISS, 4) + kreis(px, py, r * .42, INK, 0) + lid;
  };
  const braue = (kx, ky, dreh, l) => { const [x, y] = kp(kx, ky); return lage(vieleck([[-l, 5], [-l * .6, -7], [l, -5], [l * .9, 6]], INK, 2), { x, y: y + (mild ? -13 : streng ? 3 : -4), dreh: dreh * (mild ? -.6 : streng ? 1 : .2) }); };
  // Mund: hinter dem Schnitt dunkel, oben eine Reihe Zähne, davor der Kiefer
  const kante = [[318, 384], [380, 382], [440, 380], [494, 376]].map(q => kp(...q)), kj = [J.x - K.x, J.y - K.y], kontur = J.s.map(([x, y]) => [x + kj[0], y + kj[1]]);
  const mund = vieleck(kontur, INK, 2.5) + (redet > 6 ? [0, 1, 2, 3, 4, 5].map(i => { const t = (i + .5) / 6, k = kante, q = k[Math.min(Math.floor(t * 3), 2)], w = k[Math.min(Math.floor(t * 3), 2) + 1], u = t * 3 - Math.min(Math.floor(t * 3), 2); return kasten(mische(q[0], w[0], u) - 9, mische(q[1], w[1], u) + 3, 18, Math.min(16, redet - 4), WEISS, 2.5); }).join("") : "") + `<use href="#${id}-sphinxkiefer" x="${r1(kj[0] - redet * .12)}" y="${r1(kj[1] + redet)}"/>`;
  const KX = -16, KY = -L.h - K.h + 52, kopf = lage(`<use href="#${id}-sphinxkopf"/>` + mund + auge(352, 206, 25, 2) + auge(462, 202, 29, 6) + braue(346, 160, 14, 26) + braue(468, 152, -14, 31), { x: KX + K.b / 2, y: KY + K.h - 20, dreh: nickt, um: [K.b / 2, K.h - 20] });
  const sphinx = `<g transform="rotate(${r1(kippt)} ${DX} ${Y})">` + lage(leib + kopf, { x: X0, y: Y }) + "</g>";

  // Bogen mit neun Feldern: kommt aus dem Mund geflogen und steckt mit seinem Stiel im Boden
  const FL = 54, AN = 69, TX = 752, TY = Y - 226, z = 74, saetze = [[0, 2, 3, 0, 5, 4, 3, 1, 6], [6, 0, 3, 5, 2, 0, 0, 1, 4]], gewaehlt = f >= 231 ? [] : [[0, 117], [3, 129]].filter(q => f >= q[1]).map(q => q[0]);
  let tafel = "";
  if (f >= FL) {
    const t = Math.min((f - FL) / (AN - FL), 1), M = [X0 + KX + kante[1][0], Y + KY + kante[1][1] + 30], w = t < 1 ? { x: 0, y: 0, dreh: 0 } : wackel(f, 3, .7);
    const bild = schnipsel(id, "linien", [[-10, 100], [12, 100], [10, 244], [0, 262], [-9, 244]], { rand: 5 }) + schnipsel(id, "", [[-127, -124], [124, -128], [128, 123], [-123, 127]], { w: 5 }) + saetze[0].map((_, i) => {
      const x = (i % 3 - 1) * z, y = (Math.floor(i / 3) - 1) * z, d = f < 225 ? 0 : Math.min((f - 225 - (i % 3) * 3) / 9, 1), dreht = Math.max(d, 0), k = saetze[dreht > .5 ? 1 : 0][i], an = gewaehlt.includes(i);
      return lage(kasten(-z / 2 + 4, -z / 2 + 4, z - 8, z - 8, WEISS, an ? 7 : 3) + lage(FELD[k](), { mass: .84 }) + (an ? kasten(4, 4, 28, 28, WEISS, 3.4) + zug("M10,18l6,7l11,-14", 5) : ""), { x, y, mass: [Math.max(Math.abs(Math.cos(Math.PI * dreht)), .06), 1] });
    }).join("");
    tafel = lage(bild, { x: mische(M[0], TX, t) + w.x, y: mische(M[1], TY, t) - 190 * 4 * t * (1 - t) * .6 + w.y, dreh: (1 - t) * 330 + reihe(f, AN, [-5, 4, -2, 1, 0]) * (t >= 1 ? 1 : 0) + w.dreh, mass: (.14 + .86 * t) * (t < 1 ? 1 : reihe(f, AN, AUFSCHLAG)) });
  }

  // Figur: staunt, geht zum Bogen, tippt die Ampeln an, zögert beim Mast, sieht der Taube nach
  const ort = i => [TX + (i % 3 - 1) * z - (i === 7 ? 24 : 8), TY + (Math.floor(i / 3) - 1) * z + 8], tipp = i => ({ arme: [{}, { zu: ort(i), hand: "zeigen" }] });
  const p = spiel(f, { x: 440, y: Y + 8, blick: 90, g: 3.4, strich: 5.2, mund: "klein", kopf: { neig: -7 } }, [[15, 8, { augen: "gross", mund: "o" }], [54, 6, { lehne: -12, brauen: "hoch", mund: "warnen", arme: [{ winkel: [50, 80], hand: "offen" }, { winkel: [60, 84], hand: "offen" }] }], [69, 9, { lehne: 0, mund: "klein", kopf: { neig: 0 }, arme: [{}, {}] }], [78, "geh", 570, { takt: 8, schritt: 22 }], [108, 9, tipp(0)], [123, 6, tipp(3)], [135, 9, { ...tipp(7), brauen: "skeptisch", mund: "schief", lehne: 14, augen: "punkt" }], [147, 6, tipp(6)], [156, 6, tipp(7)], [171, 9, { lehne: 4, arme: [{}, { winkel: [34, 74], hand: "locker" }] }], [183, 9, { augen: "gross", mund: "o", brauen: "hoch", arme: [{}, {}], lehne: 0, seh: [1, .5] }], [234, 9, { brauen: "sorge", mund: "welle", augen: "punkt", kruemme: 12, kopf: { neig: 8 }, seh: [0, 0] }]]);
  p.lid = MENSCH.lid(f, 2);

  // Taube aus Zeitungspapier: pickt, geht vorbei, wartet, geht unter der gekippten Sphinx durch und fliegt davon
  const geht = f >= 72 && f < 144 || f >= 177, pickt = f < 72 && Math.floor(f / 6) % 3 === 0 ? 1 : 0, hin = MENSCH.weich((tx - 824) / 170), fliegt = Math.max(tx - 1736, 0) / 224, ty = mische(Y + 52, Y - 14, hin) - 470 * fliegt ** 1.25, tg = mische(1.5, 1.2, hin), schritt = Math.floor(f / 3) % 2, nk = [30 + (geht && schritt ? 8 : 0) + pickt * 16, -78 + pickt * 46];
  const taube = tx > 1960 ? "" : lage(zug(fliegt ? "M-3,-22L-26,-8M6,-22L-16,-6" : geht && schritt ? "M-3,-22L-16,-2h9M6,-22L18,-2h9" : "M-3,-22L-5,-2h10M6,-22L8,-2h10", 4)
    + schnipsel(id, "zeitung", [[nk[0] - 12, nk[1] + 6], [-6, -58], [-34, -44], [-72, -34], [-66, -20], [-30, -20], [-8, -12], [18, -16], [34, -34], [nk[0] + 12, nk[1] + 8]], { rand: 4, w: 3.4 }) + vieleck([[nk[0] + 10, nk[1] - 5], [nk[0] + 30, nk[1] + 3 + pickt * 10], [nk[0] + 9, nk[1] + 7]], WEISS, 3) + vieleck(rund(nk[0], nk[1], 14, 14, 9, 4), WEISS, 3.4) + kreis(nk[0] + 4, nk[1] - 2, 3, INK, 0) + lage(schnipsel(id, "linien", [[-46, 2], [-8, -12], [16, 0], [0, 12], [-30, 14]], { rand: 3, w: 3 }), { x: 0, y: -38, um: [10, 0], dreh: fliegt ? (schritt ? 62 : -46) : 0, mass: fliegt ? 1.5 : 1 }), { x: tx, y: ty, mass: tg, dreh: fliegt ? -24 : 0 });
  const hinten = f >= 177;
  return s + (hinten ? taube : "") + sphinx + tafel + mensch(p) + (hinten ? "" : taube);
});
Object.assign(EFFEKTE, { p51stadt, p51kopf, p51telefon, p51hand, p51feld, p51himmel, p51blume, p51gesicht, p51ja, p51plakat, p51maschine, p51teile, p51album, p51haelfte, p51sphinx, p51zerknuellt });
}
