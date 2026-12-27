/* Paket 63: Collagen II. Bauweise wie Paket 51, siehe EFFEKTE.md.
   Fotografien und Stiche aus Museumsbestand (gemeinfrei, Nachweis in quelle.py) liegen als Ausschnitte im gezeichneten Bild. Die Schnittkante
   bleibt sichtbar, der ganze Film läuft wie ein Legetrick: alle drei Bilder eine neue Lage. Jedes Bild liegt einmal in <defs>. */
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
const B = n => TEILE["p63-" + n];
const fotos = (pre, namen) => namen.map(n => { const b = B(n); return `<g id="${pre}-${n}">${b.s ? vieleck(b.s, WEISS, 2.5) : kasten(-9, -9, b.b + 18, b.h + 18, WEISS, 2.5)}<image width="${b.b}" height="${b.h}" href="data:image/png;base64,${b.png}"/></g>`; }).join("");
/* nur der Abzug ohne Schnittkante, für Bilder, die in einem anderen liegen */
const abzug = (pre, n) => { const b = B(n); return `<g id="${pre}-${n}-roh"><image width="${b.b}" height="${b.h}" href="data:image/png;base64,${b.png}"/></g>`; };
/* Teile derselben Vorlage liegen zueinander richtig, wenn alle auf denselben Punkt u der Vorlage bezogen sind */
const teilAn = (pre, n, u, roh = "") => `<use href="#${pre}-${n}${roh}" x="${r1(B(n).x - u[0] * B(n).q)}" y="${r1(B(n).y - u[1] * B(n).q)}"/>`;
const foto = (pre, n, l = {}) => lage(`<use href="#${pre}-${n}"/>`, { um: [B(n).b / 2, B(n).h / 2], ...l });

/* Film: Muster und Bilder einmal, dann je Stufe das ganze Bild */
const legetrick = (id, n, { papier = [], bild = [], roh = [] }, male) => ({
  n,
  baue(svg) { svg.innerHTML = `<defs>${RASTER(id)}${papiere(id, papier)}${fotos(id, bild)}${roh.map(n => abzug(id, n)).join("")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; this.g = svg.querySelector("rect ~ g"); this.f = -1; },
  zeige(f) { const q = Math.floor(f / 3) * 3; if (q === this.f) return; this.f = q; this.g.innerHTML = male(q, id); }
});
const mensch = p => MENSCH.zeichne(p);

/* ---- gezeichnete Häuser: Ursprung Mitte der Unterkante ---- */
const hausZ = (b, h, { tuer = WEISS, w = 5, dach = .55, fenster = 2 } = {}) => { const d = b * dach; let s = kasten(b * .22, -h - d * .92, b * .12, d * .6, WEISS, w) + kasten(-b / 2, -h, b, h, WEISS, w) + vieleck([[-b * .6, -h], [b * .6, -h], [0, -h - d]], WEISS, w); for (let i = 0; i < fenster; i++) { const x = (i ? .16 : -.4) * b, q = b * .24; s += kasten(x, -h * .84, q, q, WEISS, w * .7) + zug(`M${r1(x + q / 2)},${r1(-h * .84)}v${r1(q)}M${r1(x)},${r1(-h * .84 + q / 2)}h${r1(q)}`, w * .5); } return s + kasten(-b * .11, -h * .42, b * .22, h * .42, tuer, w * .8); };
const baumZ = (r, w = 5) => zug(`M0,0V${r1(-r * 1.1)}`, w * 1.6) + NATUR.wolke(0, -r * .8, r * 2.1, { form: 1, strich: w });
/* Haltungen und Gehen aneinandergereiht: [[ab, dauer, { … }], [ab, "geh", x, { takt, schritt }], …], wie in p56 */
const spiel = (f, start, liste) => {
  let P = { arme: [{}, {}], ...start };
  const steht = q => { const a = q.blick * Math.PI / 180; return [-1, 1].map(s => ({ fuss: [q.x + s * 7.5 * Math.cos(a) * q.g, q.y - (s * Math.sin(a) < 0 ? 0 : 3 * Math.abs(Math.sin(a)) * q.g)] })); };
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

/* ---- 606 Büste bekommt Ohren ---- */
const p63bueste = legetrick("p63a", 255, { bild: ["buestekopf", "buestekiefer", "buesteleib", "ohr"], papier: ["linien", "rechnung", "zeitung", "karo", "schein"] }, (f, id) => {
  // Vorlage der Büste: der Punkt U steht bei (BX, BY)
  const Y = 872, BX = 610, BY = 836, U = [973, 2745], M = B("buestekopf").q, v = (x, y) => [(x - U[0]) * M, (y - U[1]) * M], MUND = v(930, 1122), HALS = v(930, 1330), OHR = [[v(478, 800)[0] - 40, v(0, 810)[1]], [v(1262, 800)[0] + 40, v(0, 810)[1]]], OM = .92;
  const EINS = 96, ZWEI = 147;
  // der Kiefer klappt, nach dem ersten Ohr stockt er, nach dem zweiten geht er zu
  const REDE = [14, 40, 10, 46, 24, 50, 8, 34, 44, 12, 38, 18], auf = f < EINS ? REDE[Math.floor(f / 3) % REDE.length] : f < 105 ? reihe(f, EINS, [42, 20, 26]) : f < ZWEI ? 26 : reihe(f, ZWEI, [30, 10, 0]);
  const nick = f < EINS ? [-1.5, 1.5, -2, 1, -1, 2][Math.floor(f / 3) % 6] : f < ZWEI ? reihe(f, EINS, [-5, -3, -1, 0]) : f < 159 ? reihe(f, ZWEI, [6, 3, 1, 1]) : f < 213 ? reihe(f, 159, [3, 6, 9.5, 8.5, 9]) : reihe(f, 213, [11, 13, 10, 8.5, 11, 12.5, 10, 9]);
  let s = NATUR.platte(-90, 1640, Y, { tiefe: 110, dicke: 20 });

  // Zettel aus dem Mund: fallen, bleiben flach auf der Platte liegen; einer trifft die Figur
  const ART = ["linien", "rechnung", "zeitung", "karo", "schein"], zettel = (i, l) => { const b = 46 + 16 * zufall(i + 3), h = 32 + 14 * zufall(i + 9); return lage(schnipsel(id, ART[i % 5], [[-b, -h], [b, -h + 6 * zufall(i)], [b - 4, h], [-b + 5, h - 3]], { rand: 5 }), l); };
  let hintenZ = "", vornZ = "";
  for (let i = 0; i < 14; i++) {
    const t = f - 3 - i * 6; if (t < 0 || i === 7) continue;
    const vx = [-13, 5, -8, 9.5, -16, 2.5, -10.5, 0, 7.5, -14.5, 11, -6, -12, 4][i], vy = -5 - 4 * zufall(i + 40), tief = Y - 12 - 74 * zufall(i * 3 + 5), g = 1.05, y0 = BY + MUND[1] + 24, dauer = Math.ceil((-vy + Math.sqrt(vy * vy + 2 * g * (tief - y0))) / g), u = Math.min(t, dauer), ruht = t >= dauer;
    const l = { x: BX + MUND[0] + vx * u, y: ruht ? tief : y0 + vy * u + .5 * g * u * u, dreh: ruht ? (zufall(i + 21) - .5) * 50 : (zufall(i) - .5) * 60 + u * (i % 2 ? 9 : -11), mass: ruht ? [1, .42] : Math.min(.35 + u * .12, 1) };
    if (ruht || l.y < Y - 120) (tief < Y - 40 && ruht) ? hintenZ += zettel(i, l) : vornZ += zettel(i, l); else vornZ += zettel(i, l);
  }

  // Leiter mit Trittfläche von der Seite, am Bügel ein Kasten mit den beiden Ohren
  const LY = 470, LX = 985;
  const leiter = zug(`M1062,${Y}L1014,${LY + 8}M1052,${Y - 90}L966,${Y - 90}M1040,${Y - 190}H950`, 5) + form(`M884,${Y}l16,0L970,${LY + 8}h-15Z`, WEISS, 5) + [1, 2, 3].map(i => kasten(884 + i * 17, Y - i * 100, 62, 13, WEISS, 4.5)).join("") + kasten(LX - 58, LY, 110, 16, WEISS, 5) + zug(`M${LX + 44},${LY}V372H${LX + 62}`, 7);
  const KASTEN = [1086, 384], rechts = { mass: [-OM, OM] }, links = { mass: OM };

  // Figur nach links: [1] nah, [0] fern
  const HAND1 = [[72, [1052, 300]], [81, [958, 352]], [93, [BX + OHR[1][0] + 62, BY + OHR[1][1] + 10]], [105, [BX + OHR[1][0] + 62, BY + OHR[1][1] + 10]]];
  const HAND2 = [[108, [1052, 300]], [117, [1040, 268]], [126, [1060, 236]], [132, [880, 226]]];
  const kopfDreh = MENSCH.weich((f - 165) / 9);
  let p = { x: 962, y: LY, g: 3.2, blick: 270, wer: "dutt", strich: 5, lid: MENSCH.lid(f, 3), mund: "ruhig", brauen: "weit", kopf: { neig: 0 }, lehne: 0, arme: [{ winkel: [8, 14] }, { winkel: [6, 12] }] };
  const meldet = { arme: [{ winkel: [118, 26], hand: "zeigen" }, { winkel: [6, 12] }], mund: "sprechen", brauen: "hoch" };
  if (f < 54) p = MENSCH.misch(p, { ...p, ...meldet, lehne: 3 }, MENSCH.weich((f - 12) / 9));
  else if (f < 72) p = { ...p, arme: meldet.arme, lehne: reihe(f, 54, [-9, -7, -4, -2, 0, 0]), kopf: { neig: reihe(f, 54, [-16, -12, -8, -2, 4, 6]) }, brauen: "aerger", mund: "gepresst" };
  else if (f < 105) p = { ...p, arme: [{ winkel: [10, 16] }, { zu: spur(f, HAND1), haelt: f >= 75 }], brauen: f < 90 ? "tief" : "hoch", mund: "schmunzeln", lehne: 4 * MENSCH.weich((f - 84) / 9) };
  else if (f < 144) p = { ...p, arme: [{ winkel: f > 126 ? [40, 20] : [10, 16] }, { zu: spur(f, HAND2), haelt: f >= 111 && f < 132, hand: f >= 132 ? "offen" : "locker" }], mund: f < 126 ? "schmunzeln" : "o", lehne: f < 126 ? -6 * MENSCH.weich((f - 108) / 12) : 8 };
  else p = { ...p, lehne: 8 - 2 * kopfDreh, mund: f < 168 ? "froh" : f < 204 ? "sprechen" : "laecheln", arme: [{ winkel: [8, 14] }, { von: { zu: HAND2[3][1], hand: "offen" }, nach: f < 206 ? { zu: [896, 262], hand: "offen" } : { winkel: [10, 16] }, t: f < 206 ? MENSCH.weich((f - 156) / 12) : 1 }] };
  if (f >= 204) p.arme = [{ winkel: [8, 14] }, { von: { zu: [896, 262], hand: "offen" }, nach: { winkel: [12, 20] }, t: MENSCH.weich((f - 204) / 9) }];

  // Ohren: im Kasten, in der Hand, am Kopf
  const ohrAt = (l, x, y, dreh = 0, k = 1) => lage(`<use href="#${id}-ohr"/>`, { x, y, dreh, um: [B("ohr").b / 2, B("ohr").h / 2], mass: l.mass.map ? l.mass.map(q => q * k) : l.mass * k });
  const h1 = spur(f, HAND1), h2 = spur(f, HAND2), imKasten1 = f < 75, imKasten2 = f < 111;
  const kasten2 = (imKasten2 ? ohrAt(links, KASTEN[0] + 22, KASTEN[1] - 74, 12) : "") + (imKasten1 ? ohrAt(rechts, KASTEN[0] - 14, KASTEN[1] - 68, -8) : "") + kasten(KASTEN[0] - 78, KASTEN[1] - 12, 156, 62, WEISS, 5) + zug(`M${KASTEN[0] - 60},${KASTEN[1] + 34}H${KASTEN[0] + 60}`, 3);
  if (f >= 75 && f < EINS) p.ding = ohrAt(rechts, h1[0] - 62, h1[1] - 10, mische(-8, 0, MENSCH.weich((f - 75) / 12)));
  if (f >= 111 && f < 132) p.ding = ohrAt(links, h2[0] + (f < 126 ? 26 : 10), h2[1] - 34, f < 126 ? 12 + (f - 111) * 1.6 : -20);
  let ohren = "", flug = "";
  if (f >= EINS) ohren += ohrAt(rechts, OHR[1][0], OHR[1][1], reihe(f, EINS, [6, -4, 2, 0]), reihe(f, EINS, AUFSCHLAG) * (f >= 165 && f < 213 ? 1.05 : 1));
  if (f >= ZWEI) ohren += ohrAt(links, OHR[0][0], OHR[0][1], reihe(f, ZWEI, [-8, 5, -2, 0]), reihe(f, ZWEI, AUFSCHLAG));
  else if (f >= 132) { const t = (f - 132) / 15; flug = ohrAt(links, mische(870, BX + OHR[0][0], t), mische(210, BY + OHR[0][1], t) - 4 * 150 * t * (1 - t), -20 - 340 * t); }

  const kj = v(0, 0), maul = B("buestekiefer"), kontur = maul.s.map(([x, y]) => [x + maul.x + kj[0], y + maul.y + kj[1]]);
  const zaehne = auf > 8 ? [0, 1, 2, 3, 4, 5].map(i => kasten(MUND[0] - 45 + i * 15, MUND[1] - 6, 15, Math.min(14, auf - 4), WEISS, 2.5)).join("") : "";
  const kopf = lage(vieleck(kontur, INK, 2.5) + zaehne + lage(teilAn(id, "buestekiefer", U), { x: -auf * .06, y: auf }) + ohren + teilAn(id, "buestekopf", U), { x: HALS[0], y: HALS[1], dreh: nick, um: HALS });
  const bueste = kasten(BX - 150, BY - 2, 300, Y - BY + 2, WEISS, 5) + lage(teilAn(id, "buesteleib", U) + kopf, { x: BX, y: BY });

  // der Zettel, der die Figur trifft: klebt im Gesicht, rutscht ab
  let treffer = ""; if (f >= 45 && f < 90) { const t = Math.min((f - 45) / 9, 1), r = Math.max(f - 63, 0); treffer = zettel(7, { x: mische(BX + MUND[0], 912, t) - r * .8, y: mische(BY + MUND[1] + 20, 214, t) - 60 * t * (1 - t) + (r > 0 ? .5 * 1.05 * r * r : 0), dreh: t < 1 ? 200 * (1 - t) : 78 + r * 5, mass: t < 1 ? .5 + .5 * t : 1 }); }
  // ein einziger grüner Zettel geht den umgekehrten Weg und bleibt im Ohr stecken
  let leise = ""; if (f >= 180) { const z = [BX + HALS[0] + (OHR[1][0] - HALS[0]) * Math.cos(9 * Math.PI / 180) - (OHR[1][1] - HALS[1]) * Math.sin(9 * Math.PI / 180), BY + HALS[1] + (OHR[1][0] - HALS[0]) * Math.sin(9 * Math.PI / 180) + (OHR[1][1] - HALS[1]) * Math.cos(9 * Math.PI / 180)], t = MENSCH.weich((f - 180) / 21), x = mische(884, z[0] + 24, t), y = mische(236, z[1] + 34, t) - 26 * Math.sin(Math.PI * t); leise = lage(vieleck([[-30, -13], [30, -15], [31, 12], [-29, 14]], GRUEN, 4) + zug("M-14,-2H18M-14,6H8", 2.6), { x, y, dreh: mische(-6, 10, t) + (t >= 1 ? wackel(f, 4, 2).dreh : 0), mass: Math.min(.4 + (f - 180) * .06, 1) }); }
  return lage(s + hintenZ + bueste + flug + leiter + kasten2 + mensch(p) + treffer + vornZ + leise, { x: 180 });
});

/* ---- 607 Rathaus am Ballon ---- */
const rathausZ = (b, h, w = 5) => { let s = kasten(-b * .56, -14, b * 1.12, 14, WEISS, w) + kasten(-b / 2, -h, b, h - 14, WEISS, w); for (let i = 0; i < 6; i++) if (i !== 2) s += kasten(-b * .44 + i * b * .176 - b * .025 + (i > 2 ? -b * .0 : 0), -h + 12, b * .05, h - 26, WEISS, w * .7); return s + kasten(-b * .115, -h * .62, b * .15, h * .62 - 14, "url(#@)", w * .8) + kasten(-b * .54, -h - 12, b * 1.08, 16, WEISS, w) + vieleck([[-b * .54, -h - 12], [b * .54, -h - 12], [0, -h - 12 - b * .2]], WEISS, w) + kreis(0, -h - 12 - b * .08, b * .042, WEISS, w * .7) + zug(`M0,${r1(-h - 12 - b * .105)}V${r1(-h - 12 - b * .08)}h${r1(b * .02)}`, 2.6); };
const p63ballon = legetrick("p63b", 258, { bild: ["ballon", "fax"], papier: ["pack", "karte", "linien", "rechnung", "karo"] }, (f, id) => {
  const Y = 850, HX = 800, GRUND = Y - 24, BM = .72, BB = B("ballon");
  // Hub: der Ballon zieht an, ruckt, ein Stück nach dem anderen kommt aus dem Boden; am letzten Kabel hängt alles fest
  const hub = spur(f, [[24, 0], [33, 16], [39, 9], [51, 62], [57, 54], [78, 158], [84, 148], [111, 300], [117, 288], [123, 294], [168, 294], [177, 374], [186, 356], [195, 362]]), schwebt = f >= 111;
  const schwing = schwebt ? 1.5 * Math.sin((f - 111) / 16) : [24, 39, 57].some(q => f >= q && f < q + 9) ? [1.4, -1.2, .6][Math.floor(f / 3) % 3] : 0, zieht = MENSCH.weich((f - 9) / 15);
  let s = NATUR.wolke(290, 300, 250, { form: 1 }) + NATUR.wolke(1530, 236, 300, { form: 2 }) + NATUR.platte(70, 1850, Y, { tiefe: 120, dicke: 22 });
  // Loch, sobald sich das Haus löst
  if (hub > 4) s += vieleck([[HX - 232, Y - 6], [HX + 232, Y - 6], [HX + 192, Y - 66], [HX - 192, Y - 66]], INK, 5);

  // unter dem Haus: Erde, Rohre, Kabel, der Keller
  const pendel = (i, a) => schwebt ? a * Math.sin((f - 111) / 11 + i * 1.7) : 0;
  const rohr = (d, dicke = 20) => zug(d, dicke) + `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${dicke - 9}" stroke-linejoin="round" stroke-linecap="butt"/>`;
  const KX = -58, KY = 142, KB = 272, KH = 186;
  const erde = schnipsel(id, "pack", [[-186, -4], [188, -4], [196, 26], [166, 60], [150, 44], [118, 78], [84, 58], [52, 92], [14, 66], [-22, 86], [-60, 60], [-96, 84], [-128, 58], [-160, 68], [-192, 30]], { rand: 6, w: 4 });
  const haengen = [[-172, 60, 90], [30, 70, 60], [112, 56, 118]].map(([x, y, l], i) => zug(`M${x},${y}q${r1(pendel(i, 10))},${l * .6} ${r1(pendel(i, 18))},${l}`, 4) + (i === 1 ? "" : kasten(x + pendel(i, 18) - 8, y + l, 16, 22, WEISS, 3.5) + zug(`M${r1(x + pendel(i, 18) - 4)},${y + l + 22}v9M${r1(x + pendel(i, 18) + 4)},${y + l + 22}v9`, 3))).join("");
  const kollege = mensch({ x: KX - 74, y: KY + KH - 12, g: 1.42, blick: 90, wer: "vollbart", strich: 4, augen: f >= 111 && f < 216 ? "gross" : "punkt", brauen: "hoch", mund: f < 111 ? "ruhig" : f < 216 ? "o" : "laecheln", lid: MENSCH.lid(f, 5), kopf: { neig: 0 }, arme: [f < 216 ? { winkel: [40, 50] } : { von: { winkel: [40, 50] }, nach: { winkel: [f % 18 < 9 ? 128 : 146, 20], hand: "offen" }, t: MENSCH.weich((f - 216) / 9) }, { winkel: [14, 30] }] });
  const blatt = reihe(f % 36, 0, [0, 4, 8, 12, 16, 20, 24, 24, 24, 12, 4, 0]);
  const keller = kasten(KX - KB / 2, KY, KB, KH, WEISS, 5.5) + kasten(KX - KB / 2 + 12, KY + 12, KB - 24, KH - 24, PAPIER, 3.5)
    + zug(`M${KX - 20},${KY + 12}v20`, 3) + form(`M${KX - 38},${KY + 48}l10,-16h16l10,16Z`, WEISS, 3.5)
    + kasten(KX + 32, KY + 34, 88, 8, WEISS, 3) + [0, 1, 2, 3].map(i => kasten(KX + 38 + i * 17, KY + 12 + i % 2 * 3, 14, 22 - i % 2 * 3, WEISS, 3)).join("")
    + kasten(KX - 6, KY + 122, 128, 9, WEISS, 3.5) + zug(`M${KX + 6},${KY + 131}V${KY + KH - 14}M${KX + 110},${KY + 131}V${KY + KH - 14}`, 5) + lage(foto(id, "fax", { x: 0, y: 0, mass: .27 }), { x: KX + 60, y: KY + 88 - blatt * .06 }) + kollege;
  const unten = haengen + rohr(`M-150,50V${KY + 4}`) + rohr(`M-34,60V${KY - 26}H-70V${KY + 4}`) + rohr(`M60,60V${KY + 4}`, 26) + rohr("M150,40V84H212", 18) + erde + keller;
  // Haus und Ballon
  const RY = -186, knick = 1 - zieht, seil = (x0, x1) => { const x2 = x1 * BM, y2 = RY - 30 - 26 - (150 * BM) - 6, mx = (x0 + x2) / 2 + Math.sign(x0) * 26 * knick, my = (RY + 40 + y2) / 2 + 34 * knick; return zug(`M${x0},${RY + 40}Q${r1(mx)},${r1(my)} ${r1(x2)},${r1(y2)}`, 3.6); };
  const ballon = lage(`<use href="#${id}-ballon"/>`, { x: 0, y: RY - 24 - BB.h * BM / 2 + 10 * knick, um: [BB.b / 2, BB.h / 2], mass: [BM * (1 + .02 * knick), BM * (1 - .03 * knick)], dreh: wackel(f, 6, 1.2).dreh });
  const alles = ballon + [[-164, -214], [-60, -150], [60, 150], [164, 214]].map(q => seil(...q)).join("") + unten + rathausZ(330, 128).replace("url(#@)", INK);
  const gruppe = `<clipPath id="${id}-loch"><rect x="0" y="-400" width="${W}" height="${Y - 8 + 400}"/></clipPath><g clip-path="url(#${id}-loch)">` + lage(alles, { x: HX, y: GRUND - hub - 400, dreh: schwing, um: [0, -400] }) + "</g>";

  // Kabel vom Rohrende zur Dose, später zur Hand
  const w = schwing * Math.PI / 180, aus = [HX + 212 * Math.cos(w) - 484 * Math.sin(w), GRUND - hub - 400 + 484 * Math.cos(w) + 212 * Math.sin(w)], DOSE = [1238, Y - 34];
  const FX = f < 135 ? 1500 : 1322;
  const griff = spur(f, [[162, [DOSE[0] + 26, DOSE[1] - 12]], [168, [DOSE[0] + 26, DOSE[1] - 12]], [177, [DOSE[0] + 22, DOSE[1] - 156]], [186, [DOSE[0] + 28, DOSE[1] - 136]], [207, [DOSE[0] + 26, DOSE[1] - 140]], [222, [DOSE[0] + 23, DOSE[1] - 148]], [240, [DOSE[0] + 26, DOSE[1] - 140]]]);
  const gezogen = f >= 168, steck = gezogen ? griff : [DOSE[0], DOSE[1]], lang = Math.hypot(aus[0] - steck[0], aus[1] - steck[1]), durch = gezogen ? 0 : Math.max(0, 1 - (f - 84) / 30) * 90;
  const kabel = f >= 87 ? zug(`M${r1(aus[0])},${r1(aus[1])}Q${r1((aus[0] + steck[0]) / 2)},${r1((aus[1] + steck[1]) / 2 + durch)} ${r1(steck[0] - (gezogen ? 0 : 0))},${r1(steck[1] - (gezogen ? 0 : 26))}`, 5) : zug(`M${HX + 226},${Y - 22}Q${HX + 330},${Y - 74} ${DOSE[0]},${DOSE[1] - 26}`, 5);
  const wk = Math.atan2(steck[1] - aus[1], steck[0] - aus[0]) * 180 / Math.PI - 90, stecker = l => lage(zug("M-6,18V32M6,18V32", 4) + form("M-13,-16H13V14L8,20H-8L-13,14Z", GRUEN, 4), l);
  const dose = kasten(DOSE[0] - 34, DOSE[1] + 12, 68, 26, WEISS, 5) + zug(`M${DOSE[0] - 7},${DOSE[1] + 12}v8M${DOSE[0] + 7},${DOSE[1] + 12}v8`, 4);

  // Figur: liest den Plan, sieht hoch, lässt ihn fallen, zieht den letzten Stecker und hält das Ganze fest
  let p = spiel(f, { x: 1500, y: Y + 10, blick: 270, g: 3.3, wer: "runde-brille", strich: 5.2, mund: "ruhig", kopf: { neig: 9 }, arme: [{ zu: [1408, Y - 178], hand: "faust" }, { zu: [1420, Y - 160], haelt: true }] }, [
    [30, 9, { kopf: { neig: -10 }, augen: "gross", brauen: "hoch", mund: "klein" }], [66, 9, { mund: "o", lehne: -4, kopf: { neig: -14 } }], [84, 9, { arme: [{ winkel: [34, 60], hand: "offen" }, { winkel: [18, 40], hand: "offen" }] }],
    [105, "geh", 1322, { takt: 9, schritt: 18 }], [144, 15, { ...MENSCH.beuge(1, .78), arme: [{ zu: griff }, { zu: [DOSE[0] + 30, DOSE[1] - 18], haelt: true }], brauen: "tief", mund: "gepresst", augen: "punkt" }]]);
  if (f >= 168) p = MENSCH.misch(p, { ...p, ...MENSCH.beuge(0), lehne: f < 186 ? 6 : -13 + 2 * Math.sin((f - 186) / 12), huefte: f < 186 ? [0, -1] : [4.5, 3.5], kruemme: 0, kopf: { neig: -8 }, mund: f < 210 ? "warnen" : "schief", brauen: f < 210 ? "sorge" : "skeptisch", augen: f < 210 ? "gross" : "punkt" }, MENSCH.weich((f - 168) / 9));
  if (f >= 168) p.arme = [{ zu: [griff[0] + Math.sin(-wk / 57.3) * -16, griff[1] - 22], hand: "faust" }, { zu: [griff[0] + 4, griff[1] + 4], haelt: true }];
  p.lid = MENSCH.lid(f, 2);
  const plan = l => lage(schnipsel(id, "karo", [[-74, -52], [70, -56], [74, 50], [-70, 54]], { rand: 6, w: 4 }) + lage(kasten(-34, -22, 68, 44, WEISS, 3.5) + vieleck([[-40, -22], [40, -22], [0, -42]], WEISS, 3.5), { y: 6 }), l);
  let planVorn = "";
  if (f < 87) p.ding = plan({ x: 1404, y: Y - 184, dreh: -6 + wackel(f, 1, 1).dreh, mass: [.8, 1] });
  else { const t = f - 87, y = Math.min(Y - 184 + .5 * .9 * t * t * .5, Y + 8), da = y >= Y + 8; planVorn = plan({ x: 1404 + (da ? -34 : -34 * t / 28) + 0, y, dreh: da ? -8 : -6 + 16 * Math.sin(t / 5), mass: da ? [1, .34] : [1, .55 + .4 * Math.cos(t / 4) ** 2] }); if (da) { s += planVorn; planVorn = ""; } }
  const amGriff = gezogen ? stecker({ x: griff[0] + (griff[0] - aus[0]) / lang * 34, y: griff[1] + (griff[1] - aus[1]) / lang * 34, dreh: wk }) : "";
  if (gezogen) p.ding = amGriff;
  return s + dose + (gezogen ? "" : stecker({ x: DOSE[0], y: DOSE[1] - 8 })) + gruppe + kabel + mensch(p) + planVorn;
});

/* ---- 608 Mond auf der Sackkarre ---- */
const p63mond = legetrick("p63c", 276, { roh: ["mondrest", "mondstueck"], bild: ["mondstueck"], papier: ["punkte", "karo", "pack"] }, (f, id) => {
  const Y = 838, U = [1182, 1690], R = 233, MX = 520, MY = 368, MR = B("mondrest"), MS = B("mondstueck");
  const SCHNITT = 36, LOS = 69, WAND = 1236, BRUCH = 183;
  // das Haus im Schnitt: links die Tür, drinnen der Tisch mit dem grünen Teller
  const ruck = f >= 108 && f < 120 ? reihe(f, 108, [7, -5, 3, 0]) : f >= 147 && f < 159 ? reihe(f, 147, [9, -6, 3, 0]) : 0, TX = 1560, TH = Y - 118;
  let s = NATUR.platte(40, 1880, Y, { tiefe: 96, dicke: 20 });
  const rahmenHinten = lage(vieleck([[WAND - 34, 392], [1846, 392], [1541, 196]], WEISS, 6) + kasten(WAND, 392, 582, Y - 392 - 8, WEISS, 6) + kasten(1700, 470, 84, 96, PAPIER, 4) + zug("M1742,470V566M1700,518H1784", 3) + zug("M1541,395V408", 3.5) + form("M1500,446l24,-38h34l24,38Z", WEISS, 4), { x: ruck });
  const tisch = kasten(TX - 128, TH, 256, 14, WEISS, 5) + zug(`M${TX - 104},${TH + 14}V${Y - 6}M${TX + 104},${TH + 14}V${Y - 6}`, 8);
  const teller = form(`M${TX - 92},${TH - 14}H${TX + 92}L${TX + 66},${TH - 1}H${TX - 66}Z`, GRUEN, 4);
  // die Wand mit der Türöffnung liegt vor allem, was hindurchgeht
  const TUER = 250, wand = lage(kasten(WAND - 13, 392, 26, Y - TUER - 392, WEISS, 5) + kasten(WAND - 30, Y - TUER - 12, 60, 20, WEISS, 5), { x: ruck });

  // Himmel als Bogen Papier; in ihm der Mond, dann sein Loch
  const HIMMEL = [[86, 44], [1010, 30], [1022, 618], [560, 640], [80, 628]], loch = rund(MX, MY, R + 9, R + 9, 40, 2);
  s += vieleck(HIMMEL, WEISS, 5) + `<polygon points="${ecken(rein(HIMMEL, 10))}" fill="url(#${id})"/>` + [[180, 130], [300, 80], [880, 150], [940, 330], [810, 540], [170, 420], [230, 560], [930, 500], [760, 90], [150, 270]].map(([x, y], i) => vieleck([0, 1, 2, 3, 4, 5, 6, 7].map(k => { const r = (k % 2 ? 5 : 14) * (i % 3 ? .8 : 1.1), w = k * Math.PI / 4; return [x + r * Math.sin(w), y - r * Math.cos(w)]; }), WEISS, 2.5)).join("");
  s += vieleck(loch, f >= SCHNITT ? PAPIER : WEISS, f >= SCHNITT ? 4 : 0);

  // Karre: Rad, Rahmen, Schaufel; der Mond lehnt am Rahmen
  const fahrt = q => spur(q, [[LOS, MX], [111, WAND - R - 18]]) - (q < 120 ? 0 : spur(q, [[120, 0], [135, 74], [138, 74], [147, 0]])), kx = f < LOS ? MX : fahrt(f) + (f >= 108 && f < 114 ? -8 : 0) + (f >= 147 && f < 153 ? -10 : 0), kipp = f < LOS - 12 ? 0 : 13 * MENSCH.weich((f - LOS + 12) / 9);
  const RADX = kx - 96, RADY = Y - 34, LIEGT = Y - 34 - R - 12, KANTE = [[1330, 2520], [1250, 2430], [1330, 2300], [1240, 2180], [1310, 2060], [1220, 1940], [1240, 1800], [1330, 1760], [1400, 1850], [1500, 1800], [1590, 1890], [1700, 1850], [1790, 1920], [2030, 1948]].map(([x, y]) => [(x - U[0]) * MR.q, (y - U[1]) * MR.q]);
  const mondY = f < SCHNITT ? MY : f < 48 ? Math.min(MY + 1.35 * (f - SCHNITT) ** 2 * 1.1 + (f - SCHNITT) * 2, LIEGT) : LIEGT - reihe(f, 48, [16, 22, 10, 0, 4, 0]);
  const wackelt = f >= 48 && f < 60 ? reihe(f, 48, [3, -2, 1, 0]) : 0;
  const karreForm = (() => { const c = Math.cos(kipp * Math.PI / 180), si = Math.sin(kipp * Math.PI / 180), P = (x, y) => [RADX + x * c + y * si, RADY - 6 + y * c - x * si]; return { P, bild: "" }; })(), P = karreForm.P;
  const rahmenK = zug(`M${P(0, 0).map(r1)}L${P(-12, -236).map(r1)}`, 17) + `<path d="M${P(0, 0).map(r1)}L${P(-12, -236).map(r1)}" fill="none" stroke="${WEISS}" stroke-width="8"/>` + zug(`M${P(-8, -128).map(r1)}L${P(-122, -150).map(r1)}`, 13) + zug(`M${P(0, 0).map(r1)}L${P(196, 22).map(r1)}`, 10);
  const rad = kreis(RADX, RADY, 34, WEISS, 6) + kreis(RADX, RADY, 9, WEISS, 4) + [0, 1, 2].map(i => { const w = (kx - MX) / 34 + i * Math.PI / 3; return zug(`M${r1(RADX - 27 * Math.cos(w))},${r1(RADY - 27 * Math.sin(w))}L${r1(RADX + 27 * Math.cos(w))},${r1(RADY + 27 * Math.sin(w))}`, 3); }).join("");
  // Mond: Rest und Stück getrennt, bis zum Bruch liegt beides in einem Umriss
  const stueckWeg = f >= BRUCH, uk = [U[0] * MR.q, U[1] * MR.q];
  const ganz = kreis(0, 0, R + 6, WEISS, stueckWeg ? 0 : 4) + `<use href="#${id}-mondrest-roh" x="${r1(MR.x - uk[0])}" y="${r1(MR.y - uk[1])}"/>` + `<use href="#${id}-mondstueck-roh" x="${r1(MS.x - uk[0])}" y="${r1(MS.y - uk[1])}"/>`;
  const rest = vieleck(MR.s.map(([x, y]) => [x + MR.x - uk[0], y + MR.y - uk[1]]), WEISS, 4) + `<use href="#${id}-mondrest-roh" x="${r1(MR.x - uk[0])}" y="${r1(MR.y - uk[1])}"/>`;
  const riss = f >= 162 && !stueckWeg ? zug("M" + KANTE.slice(0, 5 + Math.floor((f - 162) / 3) * 3).map(q => q.map(r1)).join("L"), 6) : "";
  const mond = lage((stueckWeg ? rest : ganz) + riss, { x: kx, y: mondY, dreh: wackelt + (f >= 108 && f < 117 ? reihe(f, 108, [2, -1, 0]) : 0) });
  // Schnittlinie: geschnitten durchgezogen, der Rest vorgezeichnet
  const bogen = (a, b) => { let d = ""; for (let w = a; w <= b + .1; w += 4) { const q = Math.min(w, b) * Math.PI / 180; d += (d ? "L" : "M") + r1(MX + (R + 8) * Math.cos(q)) + "," + r1(MY + (R + 8) * Math.sin(q)); } return d; };
  const winkel = q => 136 - 38 * Math.min(q / 33, 1), schnitt = f < SCHNITT ? zug(bogen(winkel(f), 458), 4.5) + (winkel(f) > 99 ? zug(bogen(98, winkel(f)), 4, ` stroke-dasharray="10 12"`) : "") : "";

  // Figur: schneidet, schiebt, stößt an, bricht ab, trägt hinein
  const g = 3.6, HIN = P(-122, -150), sch = [MX + (R + 8) * Math.cos(winkel(f) * Math.PI / 180), MY + (R + 8) * Math.sin(winkel(f) * Math.PI / 180)];
  const vonKarre = x => x - 336, schub = f >= 54 && f < 156;
  let p, davor = false, liegt = f >= 45 ? lage([-1, 1].map(q => lage(form("M-6,2L58,-2L4,-9Z", WEISS, 3.6) + kreis(-20, q * 7, 12, WEISS, 5), { dreh: q * 17 })).join("") + kreis(0, 0, 3.4, INK, 0), { x: 430, y: Y + 12, dreh: 172 }) : "", stueck = "";
  const stehtX = 236;
  if (f < 60) {
    p = spiel(f, { x: stehtX, y: Y + 6, blick: 90, g, wer: "afro", strich: 5.4, mund: "klein", brauen: "tief", kopf: { neig: -8 } }, [[6, "geh", 384, { takt: 8, schritt: 20 }], [33, 6, { mund: "o", brauen: "hoch", kopf: { neig: -2 } }], [42, "geh", vonKarre(MX), { takt: 6, schritt: 18, blick: 90 }], [54, 6, { mund: "froh", kopf: { neig: 0 } }]]);
    // die Schere fährt am Rand entlang und bleibt dann liegen
    const ri = (winkel(f) - 90) * Math.PI / 180, fallt = f < 36 ? 0 : (f - 36) / 9, sx = f < 36 ? sch[0] - 34 * Math.cos(ri) : mische(454, 430, Math.min(fallt, 1)), sy = f < 36 ? sch[1] - 34 * Math.sin(ri) : Math.min(598 + 240 * fallt * fallt, Y + 12);
    const zu = f % 9 < 4 && f < 33 ? 6 : 17, schere = lage([-1, 1].map(q => lage(form("M-6,2L58,-2L4,-9Z", WEISS, 3.6) + kreis(-20, q * 7, 12, WEISS, 5), { dreh: q * zu })).join("") + kreis(0, 0, 3.4, INK, 0), { x: sx, y: sy, dreh: f < 36 ? winkel(f) - 90 : mische(8, 172, Math.min(fallt, 1)) });
    p.arme = f < 36 ? [{ zu: [sx - 14 * Math.cos(ri), sy - 14 * Math.sin(ri)], haelt: true }, { winkel: [16, 24] }] : [{ von: { winkel: [104, 10] }, nach: { winkel: [14, 20] }, t: MENSCH.weich(fallt) }, { winkel: [16, 24] }];
    if (f < 36) p.ding = schere; else if (f < 45) liegt = schere;
  } else if (f < 159) {
    // die Füße gehen mit der Karre: vor, zurück, vor
    const G = [[LOS, "geh", vonKarre(WAND - R - 18), { takt: 6, schritt: 21 }], [120, "geh", vonKarre(WAND - R - 18) - 74, { takt: 8, schritt: 20, blick: 90 }], [137, "geh", vonKarre(WAND - R - 18), { takt: 6, schritt: 20 }]];
    p = spiel(f, { x: vonKarre(MX), y: Y + 6, blick: 90, g, wer: "afro", strich: 5.4, mund: "froh", kopf: { neig: 0 } }, G);
    const an = MENSCH.weich((f - 57) / 9), ruhe = [vonKarre(MX) + 74, Y - 196];
    p = { ...p, lehne: (p.lehne || 0) + 7 * an, mund: f < 108 ? "froh" : f < 147 ? "schief" : "warnen", brauen: f < 108 ? "weit" : "skeptisch", augen: (f >= 108 && f < 117) || (f >= 147 && f < 156) ? "kneifen" : "punkt",
      arme: [{ zu: [mische(ruhe[0], HIN[0] + 2, an), mische(ruhe[1], HIN[1] + 4, an)], hand: "faust" }, { zu: [mische(ruhe[0] - 40, HIN[0] + 10, an), mische(ruhe[1] + 60, HIN[1], an)], hand: "faust" }] };
  } else {
    // vor den Mond treten, das Stück lösen, hindurch und auf den Teller
    davor = true;
    const start = vonKarre(WAND - R - 18), HIER = 938, DORT = TX - 146, m = [(MS.x - uk[0]) + MS.b / 2, (MS.y - uk[1]) + MS.h / 2];
    p = spiel(f, { x: start, y: Y + 14, blick: 90, g, wer: "afro", strich: 5.4, mund: "schief", brauen: "skeptisch", kopf: { neig: 0 } }, [[156, "geh", HIER, { takt: 6, schritt: 23 }], [174, 6, { mund: "gepresst", brauen: "tief", lehne: 6 }], [BRUCH, 6, { mund: "froh", brauen: "hoch", lehne: -6 }], [192, "geh", DORT, { takt: 7, schritt: 21 }], [237, 9, { lehne: 5 }], [252, 9, { lehne: 0, brauen: "weit" }]]);
    // das Stück: am Mond, in den Händen, auf dem Teller
    const am = [kx + m[0], LIEGT + m[1]], trag = [p.x + 146, Y - 158 - 74 * MENSCH.weich((f - 225) / 12)], ziel = [TX, TH - 16 - MS.h / 2 + 4], los = f < BRUCH ? 0 : MENSCH.weich((f - BRUCH + 3) / 9), ab = MENSCH.weich((f - 237) / 9);
    const o = [mische(mische(am[0], trag[0], los), ziel[0], ab), mische(mische(am[1], trag[1], los), ziel[1], ab)], dreh = f < BRUCH ? 0 : mische(reihe(f, BRUCH, [-7, 8, -5, -9]), 38, ab), halb = f >= BRUCH ? lage(foto(id, "mondstueck", { dreh }), { x: o[0], y: o[1] + (f >= 246 ? reihe(f, 246, [5, -2, 0]) : 0) }) : "";
    const halt = MENSCH.weich((f - 171) / 9), frei = MENSCH.weich((f - 249) / 9), griffe = [[o[0] - 62, o[1] + 46], [o[0] - 40, o[1] - 58]];
    p.arme = [0, 1].map(i => { const hin = { zu: griffe[i], haelt: i === 0 }; return f < 180 ? { von: p.arme[i], nach: { zu: griffe[i] }, t: halt } : f < 249 ? hin : { von: { zu: griffe[i] }, nach: i ? { winkel: [22, 40] } : { winkel: [12, 26] }, t: frei }; });
    if (f >= BRUCH && f < 246) p.ding = halb; else stueck = halb;
  }
  return s + rahmenHinten + tisch + teller + (f >= 45 ? liegt : "") + (davor ? rad + rahmenK + mond + stueck + mensch(p) + wand : rahmenK + rad + mond + schnitt + mensch(p) + wand) + (f < 45 ? liegt : "");
});

/* ---- Blatt mit Gesicht: Ursprung Mitte der Unterkante, 84 × 108 ---- */
const blattG = (x, y, { dreh = 0, mass = [1, 1], neig = 0, augen = "punkt", mund = "ruhig", blick = [0, 0], schritt = 0, beine = 1, arme = 0, haken = 0, zu = false } = {}) => {
  const li = (d, w = 4) => zug(d, w), hoch = beine ? 26 : 0;
  let s = beine ? li(`M-16,-${hoch}L${r1(-16 + schritt)},-3h9M16,-${hoch}L${r1(16 - schritt)},-3h9`, 5) : "";
  s += arme ? li(`M-42,-74q-20,${r1(-4 - arme * 22)} -24,${r1(-arme * 34 + 12)}M42,-74q20,${r1(-4 - arme * 22)} 24,${r1(-arme * 34 + 12)}`, 5) : "";
  s += form(`M-42,-${hoch}V-${108 + hoch}H22L42,-${88 + hoch}V-${hoch}Z`, WEISS, 5) + li(`M22,-${108 + hoch}V-${88 + hoch}H42`, 3.4);
  const ax = blick[0] * 7, ay = blick[1] * 6 - 66 - hoch, a = q => augen === "zu" || zu ? li(`M${r1(q * 15 + ax - 7)},${r1(ay)}q7,6 14,0`, 4) : augen === "kneifen" ? li(`M${r1(q * 15 + ax - 7 * q)},${r1(ay - 6)}L${r1(q * 15 + ax + 5 * q)},${r1(ay)}L${r1(q * 15 + ax - 7 * q)},${r1(ay + 6)}`, 4) : augen === "gross" ? kreis(q * 16 + ax, ay, 11, WEISS, 3.6) + kreis(q * 16 + ax + blick[0] * 4, ay + blick[1] * 4, 4.6, INK, 0) : `<ellipse cx="${r1(q * 15 + ax)}" cy="${r1(ay)}" rx="4.6" ry="7"/>`;
  const m = { ruhig: "M-8,0h16", froh: "M-12,-3q12,14 24,0", o: "M0,-6a6,7 0 1,0 .1,0Z", welle: "M-13,2q6,-9 13,-2t13,-2", schief: "M-8,3q8,2 17,-6" }[mund];
  s += a(-1) + a(1) + `<g transform="translate(${r1(ax)} ${r1(ay + 26)})">${mund === "o" ? form(m, INK, 1) : li(m, 4)}</g>` + li(`M-28,-${hoch + 14}H${haken ? -4 : 26}`, 3);
  if (haken) s += lage(li("M-10,0L-2,9L16,-13", 7), { x: 20, y: -hoch - 16, mass: haken });
  return lage(s, { x, y, dreh, mass, neig });
};
/* ---- 609 Kommodenhochhaus ---- */
const p63kommoden = legetrick("p63d", 222, { bild: ["k1", "k2", "k4", "k5"], roh: ["k1", "k2", "k4", "k5"] }, (f, id) => {
  const Y = 866, AX = 540, BX = 1206, MITTE = 873;
  let s = NATUR.platte(150, 1790, Y - 10, { tiefe: 92, dicke: 20 });
  const T = { k2: [AX - 210, Y - 377], k5: [AX - 212, Y - 377 - 335], k1: [BX - 206, Y - 303], k4: [BX - 142, Y - 303 - 343] };
  const feld = (n, x0, y0, x1, y1) => { const b = B(n), t = T[n]; return { n, sx: x0 * b.q - b.x, sy: y0 * b.q - b.y, w: (x1 - x0) * b.q, h: (y1 - y0) * b.q, x: t[0] + x0 * b.q - b.x, y: t[1] + y0 * b.q - b.y }; };
  const A = [feld("k2", 540, 1440, 2820, 2050), feld("k2", 560, 740, 2810, 1360), feld("k5", 480, 1250, 2900, 1740), feld("k5", 480, 760, 2900, 1240)];
  const Z = [feld("k1", 480, 730, 1180, 990), feld("k4", 360, 1690, 1670, 1955), feld("k4", 360, 1410, 1670, 1655), feld("k4", 360, 1195, 1670, 1385), feld("k4", 360, 985, 1670, 1175)];
  // Schublade: innen dunkel, davor die Front aus dem Foto, ein Stück nach vorn
  const innen = (d, o) => o <= 0 ? "" : kasten(d.x, d.y, d.w, d.h, WEISS, 4) + `<rect x="${r1(d.x)}" y="${r1(d.y)}" width="${r1(d.w)}" height="${r1(d.h)}" fill="url(#${id})"/>`;
  const lagef = (d, o) => { const k = 1 + .05 * o, h = Math.max(d.h, 50 * o); return [d.x - d.w * (k - 1) / 2, d.y + 25 * o, d.w * k, d.h * k]; };
  const vorn = (d, o) => { if (o <= 0) return ""; const [x, y, w, h] = lagef(d, o); return vieleck([[d.x, d.y + 7 * o], [d.x + d.w, d.y + 7 * o], [x + w, y], [x, y]], WEISS, 3.5) + kasten(x - 4, y - 4, w + 8, h + 8, WEISS, 4) + `<svg x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" viewBox="${r1(d.sx)} ${r1(d.sy)} ${r1(d.w)} ${r1(d.h)}" preserveAspectRatio="none"><use href="#${id}-${d.n}-roh"/></svg>`; };
  const auf = (a, zu_) => f < a ? 0 : f < zu_ ? reihe(f, a, [.5, 1.12, .94, 1]) : reihe(f, zu_, [.35, 0]);
  const oben = (d, o = 1) => lagef(d, o)[1];

  // Fahrplan des Blatts
  const SPR = [[18, 0, 1], [39, 1, 2], [60, 2, 3]], DACH = T.k5[1] + 8;
  const oA = [auf(-9, 27), Math.max(auf(12, 48), f >= 93 ? reihe(f, 93, [.4, .8, 1.1, 1]) : 0), auf(33, 69), auf(54, 87)];
  const SCHLUSS = 159, oB = [f >= 93 ? reihe(f, 93, [.4, .8, 1.1, 1]) : 0, f >= 135 ? reihe(f, 135, [.5, 0]) : 0, f >= 132 ? reihe(f, 132, [.5, 0]) : 0, 0, auf(96, 123)];
  const bebt = [27, 48, 69, 87].some(q => f >= q && f < q + 6), bA = bebt ? (f % 6 ? -3 : 4) : 0, bB = f >= 123 && f < 135 ? reihe(f, 123, [5, -4, 6, -2]) : 0;

  // Figur trägt das Brett auf dem Kopf in die Lücke und zieht rechts und links auf
  const g = 2.9, LAND = 144, druck = f >= LAND && f < SCHLUSS + 6 ? reihe(f, LAND, [7, 5, 4, 3, 2, 1, 0]) : 0;
  let p = spiel(f, { x: 1700, y: Y + 14, blick: 270, g, wer: "schirmmuetze", strich: 5.2, mund: "ruhig", brauen: "gerade", kopf: { neig: 0 } }, [[3, "geh", MITTE, { takt: 6, schritt: 23 }], [84, 6, { blick: 360, mund: "gepresst", brauen: "tief" }], [102, 9, { mund: "schief", brauen: "hoch", kopf: { neig: 0 } }], [LAND, 3, { augen: "kneifen", mund: "gepresst" }], [165, 9, { augen: "punkt", mund: "froh", brauen: "weit" }]]);
  const gehtNoch = f < 84, zieh = f < 84 ? 0 : MENSCH.weich((f - 84) / 9), los = MENSCH.weich((f - 168) / 12);
  const griff = [[oA[1] ? 742 : 728, 600 + 22 * oA[1]], [1010 - 6 * oB[0], 612 + 20 * oB[0]]];
  if (!gehtNoch) p.arme = [0, 1].map(i => f < 168 ? { von: { winkel: [14, 20] }, nach: { zu: griff[i] }, t: zieh } : { von: { zu: griff[i] }, nach: { winkel: [16, i ? 24 : 24] }, t: los });
  p.huefte = [(p.huefte || [0, 0])[0], ((p.huefte || [0, 0])[1] || 0) + druck];
  const st = MENSCH.stelle(p), kopfO = st.kopf[1] - 17.5 * g, kipp = f < 96 ? (gehtNoch ? 1.4 * Math.sin(f * .55) : 0) : f < LAND ? 0 : reihe(f, LAND, [6, 10, 12, 11, 11]);
  const brett = lage(kasten(-206, -22, 412, 22, GRUEN, 5), { x: st.kopf[0] + (f < 84 ? 0 : 0), y: kopfO + 2, dreh: kipp });
  const aufBrett = q => { const w = kipp * Math.PI / 180; return [st.kopf[0] + q * Math.cos(w) + 22 * Math.sin(w), kopfO - 20 + q * Math.sin(w)]; };

  // Wo das Blatt ist
  const inA = k => [AX, oben(A[k]) + 46], ruhig = { blick: [.3, -1] };
  let ort = inA(0), lade = 0, m = { ...ruhig };
  const huepf = (t, a, b, h) => [mische(a[0], b[0], t), mische(a[1], b[1], t) - h * 4 * t * (1 - t)];
  for (const [ab, von, nach] of SPR) if (f >= ab) {
    const t = (f - ab) / 9;
    if (t < 1) { ort = huepf(t, inA(von), inA(nach), 46); lade = -1; m = { mass: [.93, 1.08], mund: "o", arme: 1, blick: [0, -1] }; }
    else { ort = inA(nach); lade = nach; m = { mass: t < 1.4 ? [1.1, .88] : [1, 1], blick: [f % 21 < 9 ? 1 : 0, t < 2 ? 1 : -1], mund: t < 2 ? "froh" : "ruhig" }; }
  }
  const DA = [AX + 90, DACH];
  if (f >= 78) { const t = (f - 78) / 9; ort = t < 1 ? huepf(t, inA(3), DA, 44) : DA; lade = -1; m = t < 1 ? { mass: [.93, 1.08], mund: "o", arme: 1, blick: [0, -1] } : { mass: t < 1.4 ? [1.1, .88] : [1, 1], blick: [1, .3], mund: f < 99 ? "ruhig" : "froh", augen: "gross" }; }
  const WAND = [BX - 116, oben(Z[4], 0) + 74];
  if (f >= 105) { m = { mass: [1.12, .84], blick: [1, .4], mund: "froh", augen: "gross" }; }
  if (f >= 111) { const t = Math.min((f - 111) / 12, 1); ort = huepf(t, DA, [WAND[0] + 44, WAND[1]], 70); m = { mass: [1.05, .97], dreh: 24 * t, mund: t < .7 ? "froh" : "o", augen: "gross", arme: 1, blick: [1, 0], schritt: 14 }; }
  if (f >= 123) { ort = [WAND[0] + 44, WAND[1] + reihe(f, 123, [0, 2, 8, 20])]; m = { mass: reihe(f, 123, [[.5, 1.12], [1.1, .96], [1, 1]]), augen: "kneifen", mund: "welle", dreh: 0, arme: .4 }; }
  if (f >= 135) { const t = (f - 135) / 9, z = aufBrett(-60); ort = [mische(WAND[0] + 44, z[0], t), mische(WAND[1] + 20, z[1], t * t)]; m = { dreh: -30 * t, augen: "gross", mund: "o", arme: 1, blick: [0, 1] }; }
  const LADE = [Z[0].x + Z[0].w / 2, oben(Z[0]) + 30];
  if (f >= LAND) { const t = Math.min((f - LAND) / 12, 1), z = aufBrett(mische(-60, 176, t * t)); ort = z; m = { dreh: kipp, mass: f < 147 ? [1.2, .72] : [1, 1], augen: f < 150 ? "kneifen" : "gross", mund: f < 150 ? "welle" : "o", arme: f < 150 ? 0 : 1, beine: 0, blick: [1, 0] }; }
  if (f >= 156) { const t = Math.min((f - 156) / 6, 1); ort = huepf(t, aufBrett(176), LADE, 30); lade = t < 1 ? -1 : 9; m = { mass: f === 162 ? [1.12, .86] : [1, 1], mund: f < 165 ? "o" : "froh", augen: f < 165 ? "gross" : "punkt", blick: [f < 186 ? 0 : -1, f < 186 ? 0 : .8], arme: f < 174 || f >= 207 ? 0 : reihe(f, 174, [.5, 1, .7, 1, .6, 1, .7, 1, .6, .3, 0]), dreh: f < 165 ? 0 : reihe(f, 192, [0, -5, 3, 0]) }; }
  const blatt = lage(blattG(0, 0, { zu: f === 45 || f === 90 || f === 198, ...m }), { x: ort[0], y: ort[1], mass: 1.15 });

  const turm = (namen, dx, F, O, wo) => lage(namen.map(n => foto(id, n, { x: T[n][0] + B(n).b / 2, y: T[n][1] + B(n).h / 2 })).join("") + F.map((d, i) => innen(d, O[i]) + (wo === i ? blatt : "") + vorn(d, O[i])).join(""), { x: dx });
  s += turm(["k5", "k2"], bA, A, oA, lade) + turm(["k4", "k1"], bB, Z, oB, -2);
  return s + mensch(p) + brett + (lade === -1 ? blatt : lade === 9 ? blatt + vorn(Z[0], oB[0]) : "");
});

/* ---- 610 Auge am Fenster ---- */
const p63auge = legetrick("p63e", 252, { bild: ["auge"], roh: ["iris"], papier: ["zeitung", "punkte"] }, (f, id) => {
  const Y = 850, A = B("auge"), I = B("iris"), M = .62, EX = 930, EY = 456;
  const FX = 540, FY = 128, FB = 780, FH = 520;                       // Fenster
  const aq = ([x, y]) => [x * A.q - A.x, y * A.q - A.y], IM = aq([598, 487]);
  const SPALT = [[400, 530], [430, 470], [480, 430], [540, 400], [620, 390], [700, 400], [770, 430], [830, 470], [880, 510], [930, 530], [880, 560], [780, 590], [700, 605], [620, 610], [540, 600], [470, 575], [420, 560]].map(aq);
  // blick: Verschiebung der Iris in Pixeln des Abzugs, lid: 0 offen, 1 zu
  const auge = (l, blick, lid = 0, wo = "a") => lage(`<clipPath id="${id}-spalt${wo}"><polygon points="${ecken(SPALT)}"/></clipPath><use href="#${id}-auge"/><g clip-path="url(#${id}-spalt${wo})"><polygon points="${ecken(SPALT)}" fill="${WEISS}"/><use href="#${id}-iris-roh" x="${r1(IM[0] + blick[0] - I.b / 2)}" y="${r1(IM[1] + blick[1] - I.h / 2)}"/>`
    + (lid ? `<g transform="translate(0 ${r1(-130 * (1 - lid))})"><rect x="0" y="-200" width="${A.b}" height="${r1(330 + IM[1] - 60)}" fill="${WEISS}"/><rect x="0" y="-200" width="${A.b}" height="${r1(330 + IM[1] - 60)}" fill="url(#${id})"/>${zug(`M0,${r1(130 + IM[1] - 60)}H${A.b}`, 9)}</g>` : "") + `</g><polygon points="${ecken(SPALT)}" fill="none"${strichel(6)}/>`, { um: [A.b / 2, A.h / 2], mass: M, ...l });

  // Zimmer: Fenster mit Blick auf Dächer, Fensterbank, Bild und Hocker
  let s = NATUR.platte(130, 1790, Y - 8, { tiefe: 92, dicke: 20 });
  const glas = kasten(FX, FY, FB, FH, WEISS, 6);
  const draussen = `<svg x="${FX}" y="${FY}" width="${FB}" height="${FH}" viewBox="0 0 ${FB} ${FH}">` + NATUR.wolke(120, 120, 130, { form: 1, strich: 4 }) + NATUR.wolke(690, 170, 110, { form: 2, strich: 4 }) + lage(hausZ(170, 120, { w: 4 }), { x: 110, y: FH + 30 }) + lage(hausZ(150, 160, { w: 4 }), { x: 660, y: FH + 30 }) + lage(baumZ(60, 4), { x: 540, y: FH + 20 }) + `</svg>`;
  const rahmen = [0, 1].map(i => `<rect x="${FX - 14 + i * 14}" y="${FY - 14 + i * 14}" width="${FB + 28 - i * 28}" height="${FH + 28 - i * 28}" fill="none"${strichel(i ? 4 : 6)}/>`).join("") + kasten(FX - 44, FY + FH + 10, FB + 88, 22, WEISS, 6);
  const topf = form("M-26,0L-34,-46H34L26,0Z", WEISS, 5) + [-38, -14, 12, 36].map((w, i) => lage(form("M0,0q-14,-34 0,-74q14,40 0,74Z", WEISS, 4), { dreh: w, mass: i % 2 ? 1.1 : .9, y: -44 })).join("");
  const bild = lage(kasten(-82, -104, 164, 208, WEISS, 6) + kasten(-62, -84, 124, 168, WEISS, 3.5) + `<polygon points="-62,84 -62,20 -16,-30 20,16 40,-4 62,24 62,84" fill="url(#${id})"/>` + zug("M-62,20L-16,-30L20,16L40,-4L62,24", 4) + kreis(30, -52, 13, WEISS, 4), { x: 330, y: 320 });

  // Preisschild: hängt draußen hinter dem Auge, mit dem Kopf der Figur
  const kopf = `<svg x="-70" y="-24" width="140" height="150" viewBox="-70 -86 140 150">` + mensch({ x: 0, y: 82.5 * 3.4, blick: 0, g: 3.4, wer: "pferdeschwanz", strich: 5, mund: "ruhig", brauen: "gerade", arme: [{ winkel: [14, 20] }, { winkel: [14, 20] }] }) + `</svg>`;
  const AB = 129, pend = f < AB ? 0 : reihe(f, AB, [5, 8, 6, 1, -4, -6, -4, 0, 3, 4, 2, 0, -1.5, -2, -1, 0]);
  const schild = lage(zug("M0,-46V96", 4.5) + form("M-40,84H40L92,140V356H-92V140Z", GRUEN, 6) + kreis(0, 112, 11, WEISS, 5) + lage(kasten(-72, -26, 144, 154, WEISS, 5) + kopf, { y: 178 }) + [0, 14, 22, 38, 52, 60, 78, 94, 102, 118].map((x, i) => zug(`M${x - 58},318V344`, i % 3 ? 4 : 8)).join(""), { x: EX, y: FY + 40, dreh: pend, mass: .82 });

  // Figur
  const g = 3.6, HALT = 1132, STEH = 1054;
  const p = spiel(f, { x: 440, y: Y + 6, blick: 90, g, wer: "pferdeschwanz", strich: 5.4, mund: "ruhig", brauen: "gerade", kopf: { neig: 0 } }, [
    [0, "geh", HALT, { takt: 7, schritt: 24 }], [60, 6, { mund: "schief", brauen: "skeptisch" }], [66, 6, { blick: 180 }], [81, 6, { blick: 110, mund: "ruhig" }], [93, 3, { blick: 180, brauen: "hoch", mund: "o" }],
    [99, "geh", STEH, { takt: 6, schritt: 20, blick: 270 }], [117, 6, { blick: 270, mund: "gepresst", brauen: "tief", lehne: 9 }], [AB, 6, { lehne: 5 }], [141, "geh", STEH + 72, { takt: 6, schritt: 20, blick: 270 }], [159, 6, { lehne: 0, mund: "o", brauen: "hoch" }], [189, 9, { mund: "schief", brauen: "skeptisch", kopf: { neig: 13 } }], [225, 6, { mund: "gepresst", brauen: "aerger" }]]);
  const st = MENSCH.stelle(p), K = st.kopf;

  // Auge: am Glas, beim Abziehen, in den Händen
  const zuK = (m, k = 1) => { const dx = K[0] - m[0], dy = K[1] - m[1], d = Math.hypot(dx, dy * 1.6) || 1; return [82 * k * dx / d, 34 * k * dy / d]; };
  const UNSCHULD = [6, -44];
  const LIDER = [[30, 1], [33, .5], [66, 1], [90, .45], [87, .45], [96, 1], [204, 1], [207, .5], [216, 1], [234, 1]], lid = (LIDER.find(q => q[0] === f) || [0, 0])[1] || (f >= 84 && f < 93 ? .35 : 0);
  let blick = zuK([EX, EY]);
  if (f >= 69 && f < 84 || f >= 96 && f < 117) blick = [UNSCHULD[0] + (f % 18 < 9 ? 0 : 26), UNSCHULD[1]];
  if (f >= 117 && f < AB) blick = [70, 30];
  // abziehen: unten löst es sich zuerst, oben klebt es noch
  const ZIEH = [[1, 0, 0], [.97, -1, 2], [.93, -2, 4], [.98, -1, 1], [.91, -4, 6], [.87, -7, 9]];
  let e;
  if (f < 117) e = { x: EX, y: EY };
  else if (f < 135) { const z = ZIEH[Math.min(Math.floor((f - 117) / 3), 5)]; e = { x: EX + z[2] * 1.5, y: EY - A.h * M * (1 - z[0]) / 2, dreh: z[1], neig: -z[2], mass: [M, M * z[0]] }; }
  else {
    const t = Math.min((f - 135) / 12, 1), hx = p.x - 138, hy = Y - 142;
    e = { x: mische(EX + 14, hx, t), y: mische(EY - 34, hy, t) - 26 * 4 * t * (1 - t), dreh: mische(-7, -13, t) + (f >= 147 ? reihe(f, 147, [-6, 4, -2, 0]) : 0), mass: M * mische(1, .8, t) };
    if (f >= 147) { const w = MENSCH.weich((f - 174) / 15); blick = [mische(-74, 66, w), mische(6, -34, w)]; } else blick = [60, -20];
  }
  const eck = (dx, dy) => { const w = (e.dreh || 0) * Math.PI / 180, k = Array.isArray(e.mass) ? e.mass : [e.mass || M, e.mass || M], x = dx * k[0], y = dy * k[1]; return [e.x + x * Math.cos(w) - y * Math.sin(w), e.y + x * Math.sin(w) + y * Math.cos(w)]; };
  const greift = f >= 111, inHand = f >= 135;
  if (greift) {
    const an = MENSCH.weich((f - 111) / 6), e1 = eck(44, A.h / 2 - 20), e2 = eck(92, A.h / 2 - 26), u = MENSCH.weich((f - 138) / 9), h1 = [p.x - 74, Y - 88], h2 = eck(110, -110);
    const zu1 = inHand ? [mische(e1[0], h1[0], u), mische(e1[1], h1[1], u)] : e1, zu2 = inHand ? [mische(e2[0], h2[0], u), mische(e2[1], h2[1], u)] : e2;
    p.arme = [{ von: p.arme[0] || {}, nach: { zu: zu2 }, t: an }, { von: p.arme[1] || {}, nach: { zu: zu1 }, t: an }];
    if (an >= 1) p.arme = [{ zu: zu2, haelt: true }, { zu: zu1, haelt: true }];
  }
  const eye = auge(e, blick, lid);
  if (inHand) p.ding = eye;
  return s + bild + glas + draussen + schild + rahmen + lage(topf, { x: FX + FB - 40, y: FY + FH + 10 }) + (inHand ? "" : eye) + mensch(p);
});

/* ---- 611 Taschenuhr auf der Flucht ---- */
const p63uhr = legetrick("p63f", 258, { bild: ["uhr"], papier: ["karte", "linien", "punkte", "schein", "zeitung"] }, (f, id) => {
  const Y = 836, U = B("uhr"), M = .9, ZX = 503 * U.q - U.x, ZY = 890 * U.q - U.y, OESE = [ZX, 26], BEINL = 104;
  const LOS = 24, FLUG = 36, LANDE = 129, HALT = 153, AUS = 183, SITZT = 201;
  // Weg der Welt: beschleunigt, läuft, bremst
  const v = 21, weg = f < LOS ? 0 : f < FLUG ? v * (f - LOS) ** 2 / (2 * (FLUG - LOS)) : f < LANDE ? v * ((FLUG - LOS) / 2 + f - FLUG) : (() => { const t = Math.min(f, HALT) - LANDE, T = HALT - LANDE; return v * ((FLUG - LOS) / 2 + LANDE - FLUG + t - t * t / (2 * T)); })();
  const WEG = v * ((FLUG - LOS) / 2 + LANDE - FLUG + (HALT - LANDE) / 2);

  // Boden aus Papierstreifen, dahinter Häuser und Bäume, Wolken langsamer
  let s = "";
  [[200, 130, 1], [900, 90, 2], [1500, 170, 1], [2150, 110, 2], [2700, 150, 1]].forEach(([x, y, a]) => { const q = x - weg * .3; if (q > -260 && q < 2180) s += NATUR.wolke(q, y, 190, { form: a, strich: 4.5 }); });
  const HAUS = [[330, 190, 170], [760, 150, 240], [1220, 0, 84], [1640, 210, 150], [2030, 0, 70], [2330, 150, 220], [2660, 0, 92], [3040, 200, 180], [3420, 0, 76], [3760, 170, 230], [4080, 190, 160]];
  HAUS.forEach(([x, b, h], i) => { const q = x - weg * .8; if (q > -260 && q < 2180) s += lage(b ? hausZ(b, h, { w: 5, fenster: 2 }) : baumZ(h, 5), { x: q, y: Y + 6, dreh: weg > 20 && f < HALT ? (Math.floor(f / 3) % 2 ? 1 : -1) * 1.1 : 0 }); });
  const ART = ["karte", "linien", "punkte", "schein", "zeitung"];
  for (let i = -1; i < 9; i++) { const x = i * 560 - 40 - weg; if (x > -640 && x < 1960) s += schnipsel(id, ART[(i + 5) % 5], [[x, Y - 6 + (i % 2) * 5], [x + 270, Y + 2], [x + 548, Y - 5], [x + 540, Y + 84 + (i % 3) * 5], [x + 210, Y + 78], [x + 8, Y + 88]], { rand: 8, w: 4 }); }

  // Beine der Uhr: Gang, Strampeln, Sitzen
  const ux = f < LOS ? 1080 + reihe(f, 0, [0, 0, 6, -5, 6, -5, 8, 12]) : f < LANDE ? mische(1092, 1240, MENSCH.weich((f - LOS) / 30)) : mische(1240, 1130, MENSCH.weich((f - LANDE) / 24));
  const laeuft = f >= LOS && f < LANDE, strampelt = f >= LANDE && f < AUS, takt = 18, ph = (f - LOS) / takt;
  const setz = MENSCH.weich((f - (SITZT - 9)) / 9), hoch = laeuft ? [0, -13, -20][Math.floor(f / 3) % 3] : strampelt ? -10 - (Math.floor(f / 3) % 2) * 9 : f < LOS ? [0, 0, 4, 0][Math.floor(f / 3) % 4] : reihe(f, SITZT, [9, -5, 2, 0]);
  const uy = Y + 26 - mische(BEINL, 6, setz) + hoch, neig = laeuft ? 11 + (Math.floor(f / 3) % 2 ? 2 : -1) : strampelt ? 17 + (Math.floor(f / 3) % 2 ? 3 : -3) : f < LOS ? reihe(f, 0, [0, 0, 3, -3, 3, -3, 5, 8]) : reihe(f, AUS, [9, 3, 0, -3, 0]);
  const fuss = seite => {
    const t = ((ph + (seite > 0 ? .5 : 0)) % 1 + 1) % 1;
    if (laeuft) return t < .5 ? [mische(96, -100, t / .5), 0, 0] : [mische(-100, 96, (t - .5) / .5), -88 * Math.sin((t - .5) / .5 * Math.PI), t < .75 ? 38 : -14];
    if (strampelt) { const w = (f / 9 + (seite > 0 ? .5 : 0)) * PI2; return [14 + 92 * Math.cos(w), -46 - 44 * Math.sin(w), 14 * Math.sin(w)]; }
    if (f < LOS) { const h = Math.floor(f / 3) % 2 === (seite > 0 ? 1 : 0) && f > 6 ? -20 : 0; return [seite * 34, h, h ? 12 : 0]; }
    return [mische(seite * 34, seite * 34 + 128, setz), mische(0, -8 + seite * 4, setz), mische(0, -62, setz)];
  };
  const bein = (seite, dicke) => {
    const hx = ux + seite * 34, hy = uy - 14, [dx, dy, w] = fuss(seite), fx = ux + dx, fy = Y + 26 + dy - 14, d = Math.max(Math.hypot(fx - hx, fy - hy), 1), L = 66, k = Math.min(d / 2, L - .5), h = Math.sqrt(L * L - k * k), mx = (hx + fx) / 2 + h * -(hy - fy) / d * -1, my = (hy + fy) / 2 + h * (hx - fx) / d * -1;
    const vorne = mx >= (hx + fx) / 2 ? [mx, my] : [(hx + fx) - mx, (hy + fy) - my], X = d > 2 * L ? [hx + (fx - hx) * .5, hy + (fy - hy) * .5] : vorne;
    return zug(`M${r1(hx)},${r1(hy)}L${r1(X[0])},${r1(X[1])}L${r1(fx)},${r1(fy)}`, dicke) + `<path d="M${r1(hx)},${r1(hy)}L${r1(X[0])},${r1(X[1])}L${r1(fx)},${r1(fy)}" fill="none" stroke="${WEISS}" stroke-width="${dicke - 10}" stroke-linejoin="round" stroke-linecap="round"/>` + lage(form("M-17,14V-7Q-14,-16 0,-15Q14,-14 22,-4Q42,-2 42,14Z", WEISS, 5), { x: fx, y: fy, dreh: w });
  };
  // Zeiger: rasen auf der Flucht, am Ende tickt der grüne wieder einmal je Sekunde
  const min = f < LOS ? -48 + Math.floor(f / 9) * 6 : f < LANDE ? (f - LOS) * 34 : f < AUS ? (LANDE - LOS) * 34 + (f - LANDE) * 17 : 96 + Math.floor((f - AUS) / 30) * 6, std = min / 12 + 130;
  const zeiger = lage(form("M-6,16L-9,-62L0,-88L9,-62L6,16Z", INK, 3), { x: ZX, y: ZY, dreh: std }) + lage(form("M-6,20L-9,-104L0,-138L9,-104L6,20Z", GRUEN, 5), { x: ZX, y: ZY, dreh: min }) + kreis(ZX, ZY, 11, WEISS, 5);
  const uhr = lage(`<use href="#${id}-uhr"/>${zeiger}`, { um: [ZX, U.h - 8], x: ux, y: uy, dreh: neig, mass: M });
  const nw = neig * Math.PI / 180, oy = (U.h - 8 - OESE[1]) * M, oese = [ux + oy * Math.sin(nw), uy - oy * Math.cos(nw)];

  // Figur: steht, stolpert, fliegt an der Kette, landet auf dem Hosenboden und hält fest
  const g = 3.3, wer = "vollbart"; let p, dreh = 0, um = [0, 0], fx = 610;
  const basis = { x: fx, y: Y + 26, blick: 90, g, wer, strich: 5.2 };
  const steht = { ...basis, mund: f < 12 ? "ruhig" : "schief", brauen: f < 12 ? "gerade" : "skeptisch", kopf: { neig: 0 }, arme: [{ zu: [fx + 84, Y - 142], hand: "faust" }, { winkel: [12, 20] }] };
  const sitzP = (x, lehne, extra) => ({ ...basis, x, sitz: [x, Y + 22], lehne, beine: [{ fuss: [x + 74, Y + 24], winkel: -46 }, { fuss: [x + 84, Y + 18], winkel: -52 }], ...extra });
  if (f < FLUG) {
    const u = MENSCH.weich((f - LOS) / 9); p = steht;
    if (f >= LOS) p = { ...steht, mund: "o", augen: "gross", brauen: "hoch", lehne: 26 * u, arme: [{ winkel: [70 + 52 * u, 6], hand: "faust" }, { winkel: [60 + 62 * u, 6], hand: "faust" }], beine: [{ winkel: [-30 * u, 24 * u], fusswinkel: 20 * u }, { winkel: [12, 10] }] };
    dreh = f < LOS ? 0 : 34 * u; um = [fx, Y - 60];
  } else if (f < LANDE + 9) {
    const w = Math.floor((f - FLUG) / 3), auf = MENSCH.weich((f - FLUG) / 9), ab = MENSCH.weich((f - LANDE) / 9);
    fx = mische(610, 660, auf); const fl = (n, a) => a * Math.sin(w * 1.15 + n);
    p = { ...basis, x: fx, mund: f < 84 ? "o" : f < LANDE ? "welle" : "warnen", augen: f % 60 < 36 ? "gross" : "kneifen", brauen: "hoch", kopf: { neig: -34 }, lehne: fl(0, 5), arme: [{ winkel: [168 + fl(0, 4), 4], hand: "faust" }, { winkel: [160 + fl(1, 4), 6], hand: "faust" }], beine: [{ winkel: [-6 + fl(2, 16), 14 + fl(1, 12)], fusswinkel: 40 }, { winkel: [6 + fl(4.2, 16), 14 + fl(3, 12)], fusswinkel: 40 }] };
    dreh = mische(mische(34, 82 + fl(.6, 5), auf), 0, ab); um = [fx, Y - 60];
    um.hub = mische(mische(0, -150 + fl(1.4, 18), auf), 40, ab);
  } else {
    const rutscht = f < HALT, ruck = strampelt && !rutscht ? (Math.floor(f / 3) % 2 ? 5 : -2) : 0, ruh = MENSCH.weich((f - AUS) / 12);
    fx = 650; p = sitzP(fx + ruck, mische(-24, -6, ruh), { mund: rutscht ? "warnen" : f < AUS ? "gepresst" : f < 213 ? "o" : "froh", brauen: f < AUS ? "tief" : f < 213 ? "sorge" : "weit", augen: f < 150 ? "kneifen" : "punkt", kopf: { neig: mische(-6, 0, ruh) } });
    const K = [p.x + 66, Y - 120], wisch = MENSCH.weich((f - 192) / 9) * (1 - MENSCH.weich((f - 219) / 9));
    p.arme = [{ zu: [mische(K[0] + 14, K[0] + 4, ruh), K[1] + 34 * ruh], hand: "faust" }, f < 192 ? { zu: [K[0] - 12, K[1] + 14 + 24 * ruh], hand: "faust" } : { von: { zu: [K[0] - 12, K[1] + 38], hand: "faust" }, nach: { winkel: [128, 96], hand: "offen" }, t: wisch }];
  }
  const st = MENSCH.stelle(p), c = Math.cos(dreh * Math.PI / 180), si = Math.sin(dreh * Math.PI / 180), hub = um.hub || 0;
  const dr = q => [um[0] + (q[0] - um[0]) * c - (q[1] - um[1]) * si, um[1] + hub + (q[0] - um[0]) * si + (q[1] - um[1]) * c], hand = dr(st.haende[0]);
  const figur = dreh || hub ? lage(st.svg, { x: um[0], y: um[1] + hub, dreh, um }) : st.svg;
  // Kette: Glied um Glied, straff oder durchhängend
  const D = Math.hypot(oese[0] - hand[0], oese[1] - hand[1]), sack = f < LOS ? 120 : f < AUS ? (laeuft ? 6 : 0) : 130 * MENSCH.weich((f - AUS) / 15), ku = t => [mische(hand[0], oese[0], t), mische(hand[1], oese[1], t) + sack * 4 * t * (1 - t)];
  const N = Math.round((D + sack * 1.1) / 21); let kette = "";
  for (let i = 0; i < N; i++) { const a = ku(i / N), b = ku((i + 1) / N), w = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, L = Math.hypot(b[0] - a[0], b[1] - a[1]); kette += lage(i % 2 ? `<ellipse rx="${r1(L * .72)}" ry="6.5" fill="${WEISS}"${strichel(4)}/>` : `<ellipse rx="${r1(L * .72)}" ry="2.6" fill="${INK}"/>`, { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, dreh: w }); }
  // Staub beim Laufen und Bremsen
  const wolk = (x, y, r) => NATUR.wolke(x, y, r * 1.7, { form: 2, strich: 4 }); let staub = "";
  if (laeuft && f > FLUG) { const k = Math.floor(f / 3) % 6; staub = wolk(ux - 130 - k * 34, Y + 20 - k * 3, 70 - k * 7); }
  if (f >= LANDE + 6 && f < HALT + 6) { const k = Math.floor(f / 3) % 4; staub += wolk(fx + 112 + k * 10, Y + 30, 88 - k * 10) + wolk(fx - 70 - k * 30, Y + 26, 60 - k * 9); }
  if (strampelt) { const k = Math.floor(f / 3) % 4; staub += wolk(ux - 120 - k * 26, Y + 24 - k * 5, 62 - k * 9); }
  return s + bein(-1, 22) + uhr + bein(1, 22) + kette + figur + staub;
});

/* ---- 612 Papierwellen ---- */
const p63wellen = legetrick("p63g", 264, { bild: ["schiff"], papier: ["karte", "schein", "linien", "punkte", "zeitung"] }, (f, id) => {
  const S = B("schiff"), RAUS = 66, DA = 111, PAUSE = 162, STILL = 192;
  // Kamera fährt nach rechts hinter die Kulisse
  const kt = MENSCH.weich((f - RAUS) / (DA - RAUS)), kam = 476 * kt, breit = mische(1560, 1920, kt);
  // Kurbelwinkel: eine Umdrehung in 24 Bildern, läuft in der Pause aus
  const U = 24, w = f < PAUSE ? f / U : PAUSE / U + (STILL - PAUSE) / U * .5 * (1 - (1 - Math.min((f - PAUSE) / (STILL - PAUSE), 1)) ** 2), kw = w * PI2, X0 = 60, X1 = 1500;
  const ruhe = MENSCH.weich((f - PAUSE - 9) / 21), WEL = 210;
  // eine Welle aus Papier: Kämme als Spitzen mit rundem Tal, unten gerade
  const welle = (y, art, phase, saat, hub, w_ = 4.5) => {
    const dx = 46 * Math.sin(kw + phase), dy = hub * Math.cos(kw + phase) * (1 - .4 * ruhe) + 18 * ruhe, L = [];
    for (let x = X0 - 90; x < X1 + 90; x += WEL) for (let i = 0; i < 9; i++) { const t = i / 9, h = 62 * (Math.abs(t - .5) * 2) ** 1.7; L.push([x + WEL * t + dx + (zufall(saat + x) - .5) * 8, y - h + dy]); }
    const q = L.filter(p => p[0] > X0 - 60 + dx && p[0] < X1 - 20 + dx), a = q[0][0], b = q[q.length - 1][0];
    return schnipsel(id, art, [...q, [b, y + 152 + dy], [a, y + 152 + dy]], { rand: 9, w: w_ }) + [[.24, 96], [.76, 104]].map(([t, h]) => { const x = mische(a, b, t); return kasten(x - 6, y + h + dy, 12, 80, WEISS, 4); }).join("");
  };
  const wetter = lage(NATUR.wolke(0, 0, 230, { form: 1, strich: 5 }) + zug("M0,-300V-60", 3.5), { x: 330 + 8 * Math.sin(kw * .5), y: 190 }) + lage(NATUR.wolke(0, 0, 180, { form: 2, strich: 5 }) + zug("M0,-300V-48", 3.5), { x: 1190 - 8 * Math.sin(kw * .5), y: 150 });
  // Schiff: stampft zwischen der zweiten und dritten Welle, sackt am Ende zusammen
  const neig = 8 * Math.sin(kw + .6) * (1 - ruhe) + (f >= STILL ? reihe(f, STILL, [2, 5, 9, 13, 11, 12]) : 0), schiff = lage(`<use href="#${id}-schiff"/>` + kasten(S.b * .42, S.h - 30, 14, 190, WEISS, 4), { um: [S.b * .5, S.h * .9], x: 760 + 26 * Math.sin(kw + 1.2), y: 700 - 22 * Math.cos(kw + .4) * (1 - ruhe) + (f >= STILL ? reihe(f, STILL, [4, 14, 24, 30, 28]) : 10 * ruhe), dreh: neig, mass: .92 });

  // Bühne: Rahmen mit Vorhang, dahinter der offene Seitenraum mit dem Antrieb
  const BODEN = 850;
  let s = lage(wetter, {}) + welle(640, "karte", 0, 3, 24) + welle(700, "linien", 2.1, 11, 26) + schiff + welle(762, "schein", 4.1, 23, 28) + welle(826, "punkte", .9, 37, 24);
  const rahmenB = kasten(-60, BODEN + 36, 1610, 90, WEISS, 6) + zug("M-60,900H1550", 3) + kasten(1500, -40, 74, 980, WEISS, 6) + zug("M1524,-40V936M1550,-40V936", 3);
  const vorhang = (x, q) => { let d = ""; const F = 5; for (let i = 0; i < F; i++) { const a = x + q * i * 30, c = 5 * Math.sin(kw * .5 + i); d += form(`M${r1(a)},-20Q${r1(a + q * (8 + c))},420 ${r1(a + c)},900H${r1(a + q * 30 + c)}Q${r1(a + q * (38 + c))},420 ${r1(a + q * 30)},-20Z`, WEISS, 4.5); } return d; };
  // Antrieb: Kurbelrad, Pleuel zu den vier Wellen, alles sichtbar hinter dem Rahmen
  const RX = 1920, RY = 648, R = 80, kurbel = [RX + 46 * Math.cos(kw), RY + 46 * Math.sin(kw)];
  const hebel = [[640, 0], [700, 2.1], [762, 4.1], [826, .9]].map(([y, ph], i) => { const a = [1574, y + 50 + 26 * Math.cos(kw + ph) * (1 - .4 * ruhe)], b = [RX + 50 * Math.cos(kw + ph), RY + 50 * Math.sin(kw + ph)]; return zug(`M${r1(a[0])},${r1(a[1])}L${r1(b[0])},${r1(b[1])}`, 15) + `<path d="M${r1(a[0])},${r1(a[1])}L${r1(b[0])},${r1(b[1])}" stroke="${WEISS}" stroke-width="6" stroke-linecap="round"/>` + kreis(a[0], a[1], 9, WEISS, 4) + kreis(b[0], b[1], 7, WEISS, 4); }).join("");
  const bock = form(`M${RX - 24},${RY - 10}L${RX - 96},${BODEN + 6}H${RX - 66}L${RX},${RY + 40}L${RX + 66},${BODEN + 6}H${RX + 96}L${RX + 24},${RY - 10}Z`, INK, 5);
  const rad = kreis(RX, RY, R, INK, 6) + kreis(RX, RY, R - 16, WEISS, 3.5) + [0, 1, 2].map(i => { const a = kw + i * Math.PI / 3; return zug(`M${r1(RX - (R - 16) * Math.cos(a))},${r1(RY - (R - 16) * Math.sin(a))}L${r1(RX + (R - 16) * Math.cos(a))},${r1(RY + (R - 16) * Math.sin(a))}`, 4); }).join("");
  const griff = zug(`M${RX},${RY}L${r1(kurbel[0])},${r1(kurbel[1])}`, 18) + `<path d="M${RX},${RY}L${r1(kurbel[0])},${r1(kurbel[1])}" stroke="${WEISS}" stroke-width="8" stroke-linecap="round"/>` + kreis(RX, RY, 13, WEISS, 5) + kreis(kurbel[0], kurbel[1], 20, GRUEN, 5);
  // eine einzige Person hält das alles in Gang
  const g = 3.7, SX = 2040, HOCK = 2170, hocker = lage(kasten(-52, -92, 104, 16, WEISS, 5) + zug("M-38,-76L-46,0M38,-76L46,0M-42,-34H42", 7), { x: HOCK, y: BODEN + 8 });
  let p = spiel(f, { x: SX, y: BODEN + 10, blick: 270, g, wer: "schirmmuetze", strich: 5.4, mund: "gepresst", brauen: "tief", kopf: { neig: 0 } }, [[PAUSE, 9, { mund: "o", brauen: "sorge" }], [PAUSE + 18, "geh", HOCK - 8, { takt: 6, schritt: 15, blick: 270 }]]);
  const lehnt = 9 - 8 * Math.cos(kw - .4);
  if (f < PAUSE) { p.lehne = lehnt - 3; p.huefte = [0, 1.2 + 1.2 * Math.sin(kw)]; p.arme = [{ zu: [kurbel[0] + 10, kurbel[1] - 4], hand: "faust" }, { zu: [kurbel[0] + 2, kurbel[1] + 4], hand: "faust" }]; if (f % 72 > 60) p.augen = "kneifen"; }
  else {
    const los = MENSCH.weich((f - PAUSE) / 9), wisch = MENSCH.weich((f - PAUSE - 3) / 9) * (1 - MENSCH.weich((f - PAUSE - 18) / 6));
    if (f < PAUSE + 18) p.arme = [{ von: { zu: [kurbel[0] + 10, kurbel[1] - 4] }, nach: { winkel: [16, 26] }, t: los }, { von: { zu: [kurbel[0] + 2, kurbel[1] + 4] }, nach: { winkel: [132, 104], hand: "offen" }, t: wisch }], p.lehne = lehnt * (1 - los);
    const SETZT = PAUSE + 18 + 24, si = MENSCH.weich((f - SETZT) / 12);
    if (f >= SETZT) {
      const atmet = 2.5 * Math.sin((f - SETZT) / 5);
      p = MENSCH.misch({ ...p, beine: undefined, huefte: [0, 0], lehne: 0 }, { ...p, x: HOCK - 8, huefte: [3, 14], lehne: 12 + atmet, mund: "froh", augen: f < SETZT + 27 ? "zu" : "punkt", brauen: "weit", kopf: { neig: -6 } }, si);
      p.beine = [{ fuss: [HOCK - 80, BODEN + 10] }, { fuss: [HOCK - 66, BODEN + 4] }];
      p.arme = [{ von: { winkel: [16, 26] }, nach: { winkel: [34, 46] }, t: si }, { von: { winkel: [16, 26] }, nach: { winkel: [30, 50] }, t: si }];
      if (f >= SETZT + 36) p.mund = "schief", p.brauen = "skeptisch";
    }
  }
  const seite = NATUR.platte(1600, 2370, BODEN, { tiefe: 92, dicke: 20 });
  // Vorhang schneidet die Wellen links und rechts ab
  s = `<svg x="0" y="0" width="1500" height="930" viewBox="0 0 1500 930">${s}</svg>` + vorhang(-30, 1) + vorhang(1512, -1) + rahmenB;
  const mass = W / breit;
  return lage(s + seite + hebel + bock + rad + hocker + griff + mensch(p), { x: -kam * mass, y: -44 * (1 - kt), mass });
});

/* ---- 613 Baum mit Steckern ---- */
const p63baum = legetrick("p63h", 252, { bild: ["eiche"], papier: ["punkte", "pack"] }, (f, id) => {
  const Y = 816, E = B("eiche"), M = .97, g = 3.6;
  const DOSE = 1246, KLAPPE = 1500, ZIEL = DOSE - 150, STEHT = KLAPPE - 128;
  const STOSS = [75, 90], PASST = 168, KLICK = 177;
  // Kabel als gebogene Leitung mit weißem Kern
  const kabel = (pkt, w = 13) => { let d = `M${r1(pkt[0][0])},${r1(pkt[0][1])}`; for (let i = 1; i < pkt.length - 1; i++) { const e = i === pkt.length - 2 ? pkt[i + 1] : [(pkt[i][0] + pkt[i + 1][0]) / 2, (pkt[i][1] + pkt[i + 1][1]) / 2]; d += `Q${pkt[i].map(r1)} ${e.map(r1)}`; } if (pkt.length === 2) d += `L${pkt[1].map(r1)}`; return zug(d, w) + `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${w - 7}" stroke-linecap="round" stroke-linejoin="round"/>`; };
  // Stecker: Ursprung am Kabelende, zeigt nach rechts, drei Stifte
  const stecker = (l, k = 1) => lage([-15, 0, 15].map(q => kasten(44, q - 4, 24, 8, WEISS, 3.6)).join("") + form("M0,-9H10L18,-26H44V26H18L10,9H0Z", WEISS, 5), { mass: k, ...l });

  let s = NATUR.platte(60, 1860, Y - 10, { tiefe: 92, dicke: 20 });
  // Säule mit einer Dose, die nur zwei Löcher hat
  const wank = STOSS.some(q => f >= q && f < q + 6) ? reihe(f - (f >= STOSS[1] ? STOSS[1] : STOSS[0]), 0, [3, -2]) : 0;
  const dose = lage(kasten(-16, -110, 32, 110, WEISS, 5) + kasten(-58, -10, 116, 14, WEISS, 5) + kasten(-34, -226, 68, 120, INK, 6) + kasten(-34, -206, 14, 80, WEISS, 4) + kreis(-27, -184, 4, INK, 0) + kreis(-27, -148, 4, INK, 0) + zug("M2,-200H20M2,-184H20", 4.5).replace(INK, WEISS), { x: DOSE, y: Y + 6, dreh: wank });

  // Bodenklappe: darunter die zweite Leitung
  const auf = f < 129 ? 0 : reihe(f, 129, [16, 42, 78, 112, 104, 108]);
  const loch = form(`M${KLAPPE - 58},${Y + 14}H${KLAPPE + 62}L${KLAPPE + 78},${Y + 48}H${KLAPPE - 70}Z`, f >= 129 ? INK : WEISS, 5) + (f >= 129 ? "" : zug(`M${KLAPPE - 12},${Y + 36}h28`, 6));
  const deckel = auf ? (() => { const a = auf * Math.PI / 180, hx = KLAPPE + 70, hy = Y + 31, l = 130, q = [hx - l * Math.cos(a), hy - l * Math.sin(a) * .8]; return vieleck([[KLAPPE + 62, Y + 14], [KLAPPE + 78, Y + 48], [q[0] + 8, q[1] + 17], [q[0] - 8, q[1] - 17]], WEISS, 5); })() : "";

  // Figur zieht den Baum am eigenen Kabel herein
  let p = spiel(f, { x: 330, y: Y + 6, blick: 90, g, wer: "runde-brille", strich: 5.4, mund: "gepresst", brauen: "tief", lehne: 13, kopf: { neig: -6 } }, [
    [0, "geh", ZIEL, { takt: 6, schritt: 22 }], [60, 8, { lehne: 0, mund: "froh", brauen: "weit", kopf: { neig: 0 } }], [STOSS[0] - 3, 3, { mund: "ruhig" }], [STOSS[0], 3, { mund: "o", brauen: "hoch" }], [STOSS[1] - 6, 6, { lehne: 8, mund: "gepresst", brauen: "tief" }], [STOSS[1], 3, { lehne: -5, augen: "kneifen" }], [96, 6, { lehne: 0, augen: "punkt", mund: "schief", brauen: "skeptisch", kopf: { neig: 10 } }],
    [105, "geh", STEHT, { takt: 6, schritt: 22 }], [KLICK - 9, 6, { mund: "gepresst", brauen: "tief" }], [KLICK, 6, { mund: "froh", brauen: "hoch", kopf: { neig: 0 } }], [195, 12, { blick: 272, mund: "froh", brauen: "weit" }]]);
  const bueck = f >= 126 && f < 156 ? Math.sin(MENSCH.weich((f - 126) / 30) * Math.PI) : 0;
  if (bueck > 0) { const b = MENSCH.beuge(Math.min(bueck * 1.15, 1), .8); p = { ...p, ...b, kopf: b.kopf || p.kopf, arme: p.arme }; }
  const zieht = f < 60, wx = f < 60 ? p.x : ZIEL, WX = wx - 482, rollt = (WX - 0) / 32;

  // Hände: Stecker in der nahen, später die zweite Leitung in der fernen
  const lehnt = MENSCH.weich((f - 57) / 9), D0 = [DOSE - 36, Y + 6 - 166];
  const stoss = f < 63 ? 0 : f < STOSS[0] ? MENSCH.weich((f - 63) / 12) : f < STOSS[1] - 9 ? reihe(f, STOSS[0], [.98, .7, .62]) : f < STOSS[1] ? MENSCH.weich((f - STOSS[1] + 9) / 9) * .4 + .62 : reihe(f, STOSS[1], [1.02, .5, .42, .46]);
  let st = [mische(p.x + 28, D0[0] - 142, lehnt), mische(Y - 196, D0[1] + 4, lehnt)], sw = mische(-150, 0, lehnt), hin2 = null, ruhig = 0;
  if (f >= 63 && f < 105) st = [D0[0] - 142 + 76 * stoss, D0[1] + 4];
  if (f >= 96 && f < 105) sw = reihe(f, 96, [-14, -20, -20]);
  if (f >= 105) { const u = MENSCH.weich((f - 105) / 8), v = MENSCH.weich((f - PASST + 12) / 12); st = [mische(mische(D0[0] - 107, p.x + 34, u), STEHT + 26, v), mische(mische(D0[1] + 4, Y - 128, u), Y - 176, v)]; sw = mische(mische(-20, 62, u), 0, v); }
  const greif = [KLAPPE - 34, Y + 16];
  if (f >= 129) { const u = MENSCH.weich((f - 141) / 15), v = MENSCH.weich((f - PASST + 6) / 12); hin2 = [mische(mische(greif[0], STEHT + 142, u), STEHT + 96, v) + (f >= KLICK ? 0 : 0), mische(greif[1], Y - 176, u)]; }
  if (f >= KLICK) { const w = reihe(f, KLICK, [6, -4, 0]); st[0] += w; hin2[0] += w; ruhig = MENSCH.weich((f - 195) / 12); st[1] += 40 * ruhig; hin2[1] += 40 * ruhig; }
  const steckH = [st[0] + 22 * Math.cos(sw * Math.PI / 180), st[1] + 22 * Math.sin(sw * Math.PI / 180)];
  const dreht = f >= 195, nah = dreht && f >= 201 ? 1 : 0;
  p.arme = [0, 1].map(i => {
    if (i === nah) return { zu: steckH, haelt: true, hand: "faust" };
    if (!hin2) return f < 60 ? { zu: [st[0] + 14, st[1] + 24], hand: "faust" } : { von: p.arme[i] || {}, nach: { winkel: [10, 18] }, t: 1 };
    const an = MENSCH.weich((f - 129) / 9); return an < 1 ? { von: { winkel: [10, 18] }, nach: { zu: hin2 }, t: an } : { zu: [hin2[0] + (f >= PASST ? 4 : 0), hin2[1]], haelt: true, hand: "faust" };
  });

  // zweite Leitung mit Kupplung: drei Löcher, passt
  let leitung = "";
  if (f >= 129) {
    const u = MENSCH.weich((f - 141) / 15), k = lage(form("M0,-28H46V28H0Z", WEISS, 5) + form("M46,-12H62V12H46Z", WEISS, 5) + (f < KLICK ? [-15, 0, 15].map(q => kasten(2, q - 5, 14, 10, INK, 0)).join("") : ""), { x: hin2[0] - 8, y: hin2[1], dreh: mische(-80, 0, u) });
    leitung = (u > 0 ? kabel([[hin2[0] + 52, hin2[1]], [hin2[0] + 120, hin2[1] + 6], [KLAPPE + 26, Y - 60], [KLAPPE + 6, Y + 34]], 15) : "") + k;
  }
  // Baum auf dem Rollwagen, Wurzeln aus Kabeln
  const ANT = KLICK + 15, ruckt = f >= ANT && f < ANT + 12 ? reihe(f, ANT, [2.4, -2, 1.4, -.6]) : zieht ? 1.6 * Math.sin(f / 4) : f < 72 ? reihe(f, 60, [2.6, -1.4, .6, 0]) : 0, BY = Y - 70;
  const wagen = [-150, 150].map(q => kreis(WX + q, Y + 2, 32, INK, 6) + kreis(WX + q, Y + 2, 25, WEISS, 3) + kreis(WX + q, Y + 2, 8, WEISS, 4) + [0, 1, 2].map(i => { const a = rollt + i * Math.PI / 3; return zug(`M${r1(WX + q - 25 * Math.cos(a))},${r1(Y + 2 - 25 * Math.sin(a))}L${r1(WX + q + 25 * Math.cos(a))},${r1(Y + 2 + 25 * Math.sin(a))}`, 3); }).join("")).join("") + kasten(WX - 220, BY + 6, 440, 26, WEISS, 6);
  const STAMM = [(319 + 575) / 2, E.h - 14], schwing = zieht ? -16 : f < 78 ? reihe(f, 60, [22, 10, -8, -4, 2, 0]) : 0;
  const wurzeln = [[-96, -190, 58, 12], [-52, -250, 96, 30], [30, 118, 74, 20], [84, 196, 92, -8]].map(([a, b, tief, w], i) => { const e = [WX + b + schwing * .7, BY + 32 + tief - 34], l = kabel([[WX + a, BY - 4], [WX + (a + b) / 2, BY - 34], [WX + b, BY - 10], e], 12); return l + stecker({ x: e[0], y: e[1], dreh: 90 + w * .5 + schwing }, .72); }).join("");
  // Blätter: sprießen, sobald der Strom oben ankommt
  const BLATT = [[170, 330], [96, 392], [262, 214], [250, 92], [392, 60], [420, 208], [540, 100], [610, 170], [690, 262], [760, 340], [742, 436], [560, 300], [330, 320], [640, 372]];
  const blaetter = BLATT.map(([x, y], i) => { const a = ANT + 3 + [5, 9, 3, 6, 2, 0, 4, 7, 5, 10, 11, 1, 2, 8][i] * 3; return f < a ? "" : lage(form("M0,0C-34,-22 -30,-66 0,-92C30,-66 34,-22 0,0Z", GRUEN, 5) + zug("M0,0V-62", 3.6), { x, y, dreh: [-60, -96, -34, -22, 6, -8, 18, 40, 52, 78, 118, 24, -46, 88][i] + (f >= a + 15 ? 3 * Math.sin(f / 9 + i) : 0), mass: reihe(f, a, [.35, .8, 1.16, .94, 1]) }); }).join("");
  const baum = lage(`<use href="#${id}-eiche"/>${blaetter}`, { um: STAMM, x: WX, y: BY + 10, dreh: ruckt, mass: M });
  // Hauptkabel vom Stamm zur Hand, darin läuft der Strom
  const A0 = [WX + 118, BY + 2], hinten = [st[0], st[1]], weit = Math.hypot(hinten[0] - A0[0], hinten[1] - A0[1]), haengt = zieht ? 0 : MENSCH.weich((f - 57) / 12);
  const m1 = [mische(mische(A0[0], hinten[0], .4), A0[0] + 90, haengt), mische(mische(A0[1], hinten[1], .4) + 14, Y + 26, haengt)], m2 = [mische(mische(A0[0], hinten[0], .7), Math.min(hinten[0] - 60, A0[0] + weit * .72), haengt), mische(mische(A0[1], hinten[1], .7) + 10, Y + 30, haengt)];
  const KP = [A0, m1, m2, hinten], haupt = kabel(KP, 15);
  const qb = (a, b, c, t) => [0, 1].map(k => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k]), mm = [(m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2];
  let strom = ""; if (f >= KLICK && f < ANT + 3) for (let i = 0; i < 3; i++) { const t = 1 - (f - KLICK) / 15 + i * .06; if (t > 0 && t <= 1) { const q = t > .5 ? qb(mm, m2, hinten, (t - .5) * 2) : qb(A0, m1, mm, t * 2); strom += kreis(q[0], q[1], 13 - i * 2, WEISS, 5); } }
  const steckt = stecker({ x: st[0], y: st[1], dreh: sw });
  const klack = f >= KLICK && f < KLICK + 9 ? [-58, -20, 18].map(w => lage(zug(`M0,-46V-${r1(66 + (f - KLICK) * 2)}`, 5), { x: hin2[0] - 4, y: hin2[1], dreh: w })).join("") : "";
  const puff = STOSS.map(a => f >= a && f < a + 9 ? [-64, -24, 24, 64].map(w => lage(zug(`M-26,0H-${r1(44 + (f - a) * 2.4)}`, 5), { x: D0[0] + 4, y: D0[1], dreh: w })).join("") : "").join("");
  p.ding = steckt;
  return s + dose + loch + deckel + wurzeln + baum + wagen + haupt + strom + leitung + mensch(p) + klack + puff;
});

/* ---- 614 Schreibmaschine tippt Stadt ---- */
/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
/* Fassungen eines Motivs, das aus einem Baustein mit fertigem Ablauf entsteht: mach(v) liefert je Fassung ein eigenes Motiv; ohne Angabe gilt die erste */
const fassungen = (varianten, mach) => { const F = Object.fromEntries(Object.keys(varianten).map(v => [v, mach(v)])), erste = Object.values(F)[0]; return { n: erste.n, varianten, baue(el, v) { this.e = Object.create(F[v] || erste); this.e.baue(el); }, zeige(f) { this.e.zeige(f); } }; };
const p63TEXTE = { schild: "ZUSCHUSS" };
/* Fassung zuschuss: sechs Anschläge ohne Fehler, auf dem letzten Haus ein Schild; hinter der Tür ist nichts */
const tipptZuschuss = (f, id) => {
  const OX = 960, OY = 772, OBEN = -390, PL = [-300, -212, -124, -36, 56, 236], AN = [12, 27, 42, 57, 72, 90], TASTE = [[1, 3], [2, 6], [0, 4], [3, 8], [1, 7], [2, 2]], HEIM = 102, TUER = 162;
  let off = -PL[0]; AN.forEach((t, i) => { if (f >= t + 3) off = mische(off, i < 5 ? -PL[i + 1] : -PL[5], reihe(f, t + 3, [.7, 1.06, 1])); }); if (f >= HEIM) off = mische(off, -60, reihe(f, HEIM, [.16, .5, .88, 1.05, .99, 1]));
  const auf = t => reihe(f, t, [.3, 1.18, .93, 1.03, 1]), steht = (i, svg) => f < AN[i] ? "" : lage(svg, { x: PL[i], y: OBEN + 16, mass: [1 + (1 - auf(AN[i])) * .5, auf(AN[i])] });
  // das Haus mit dem Schild; die Tür schwingt um ihre rechte Kante nach vorn, dahinter ist es schwarz
  const o = Math.min(Math.max((f - TUER) / 15, 0), 1), w = o * 118 * Math.PI / 180, TX = -46, B_ = 68, H_ = 108, kante = [B_ / 2 - B_ * Math.cos(w), 20 * Math.sin(w)];
  const haus_ = kasten(-92, -176, 184, 176, WEISS, 5) + vieleck([[-110, -176], [110, -176], [0, -234]], INK, 5) + kasten(-88, -168, 176, 46, GRUEN, 4.5) + wort(p63TEXTE.schild, 0, -145, 33) + lage(kasten(-B_ / 2, -H_, B_, H_, INK, 4.5) + vieleck([[B_ / 2, -H_], [B_ / 2, 0], [kante[0], kante[1]], [kante[0], -H_ + kante[1]]], WEISS, 4.5) + (o < .5 ? kreis(mische(-B_ / 2 + 12, kante[0] + 8, o), -56 + kante[1], 4, INK, 1) : ""), { x: TX }) + kasten(24, -92, 40, 40, WEISS, 3.5) + zug("M44,-92v40M24,-72h40", 2.5);
  const stadt = steht(0, hausZ(78, 104, { w: 4.5 })) + steht(1, baumZ(54, 4.5)) + steht(2, hausZ(78, 172, { w: 4.5, fenster: 2 })) + steht(3, baumZ(48, 4.5)) + steht(4, hausZ(82, 126, { w: 4.5 })) + steht(5, haus_);
  // kleine Figur: geht über den Wagen, liest das Schild, öffnet, sieht hinein und dreht sich um
  const g = 1.72, Y = OBEN + 14, HALT = 106, griff = [PL[5] + TX + kante[0] + 6, OBEN + 16 - 56 + kante[1]];
  let p = spiel(f, { x: -372, y: Y, blick: 90, g, wer: "pferdeschwanz", strich: 4.4, mund: "froh", brauen: "weit", kopf: { neig: 0 }, lehne: 0 }, [
    [57, "geh", HALT, { takt: 6, schritt: 21 }], [147, 6, { kopf: { neig: -10 }, seh: [.5, -.8], mund: "lachen" }], [TUER - 6, 5, { kopf: { neig: 0 }, seh: [.6, 0], mund: "froh", arme: [{ winkel: [12, 20] }, { zu: griff, hand: "faust" }] }],
    [TUER + 9, 5, { arme: [{ winkel: [20, 40] }, { winkel: [30, 50], hand: "offen" }], mund: "o", augen: "gross", brauen: "hoch" }], [TUER + 21, 6, { lehne: 17, kopf: { neig: 8 } }], [TUER + 39, 6, { lehne: -5, kopf: { neig: 0 }, mund: "klein" }], [TUER + 48, 9, { blick: 15, lehne: 0, seh: [0, 0], augen: "punkt", mund: "schief", brauen: "skeptisch", arme: [{ winkel: [36, 88], hand: "offen" }, { winkel: [36, 88], hand: "offen" }] }]]);
  if (f >= TUER && f < TUER + 9) p.arme = [p.arme[0], { zu: griff, hand: "faust" }];
  const wagen = lage(stadt + lage(`<use href="#${id}-wagen"/>`, { x: -409, y: -398.7 }) + mensch(p), { x: OX + off, y: OY });
  let tasten = ""; const druck = AN.findIndex(t => f >= t - 3 && f < t + 3);
  [-30, 11, 53, 94].forEach((y, r) => { for (let i = 0; i < 10; i++) { const an = druck >= 0 && TASTE[druck][0] === r && TASTE[druck][1] === i; tasten += `<use href="#${id}-taste" x="${r1(OX + (i - 4.5) * 57 + (r % 2 ? 9 : -9) - 23.5)}" y="${r1(OY + y - 24 + (an ? 13 : 0))}"/>`; } });
  const hebel = AN.map((t, n) => { if (f < t - 6 || f >= t + 6) return ""; const l = 176; return lage(zug(`M0,0V-${l}`, 15) + `<path d="M0,0V-${l}" stroke="${WEISS}" stroke-width="7" stroke-linecap="round"/>` + kasten(-17, -l - 22, 34, 30, WEISS, 5), { x: OX - 2, y: OY - 118, dreh: (n % 2 ? -1 : 1) * reihe(f, t - 6, [58, 26, 0, 34]) }); }).join("");
  const ruck = AN.some(t => f >= t && f < t + 3) || f === HEIM + 9 ? 4 : 0, glocke = zug(`M${OX + 372},${OY - 232}H${OX + 398}V${OY - 270}`, 7) + form(`M${OX + 366},${OY - 270}Q${OX + 368},${OY - 316} ${OX + 398},${OY - 318}Q${OX + 428},${OY - 316} ${OX + 430},${OY - 270}Z`, WEISS, 5);
  const kling = f >= HEIM - 3 && f < HEIM + 9 ? [-56, -28, 0, 28, 56].map(q => lage(zug(`M0,-44V-${r1(62 + (f - HEIM + 3) * 2)}`, 5), { x: OX + 398, y: OY - 300, dreh: q })).join("") : "", leiste = kasten(OX - 338, OY + 112, 676, 30, WEISS, 5) + zug(`M${OX - 322},${OY + 127}H${OX + 322}`, 3);
  return lage(NATUR.platte(420, 1500, OY + 92, { tiefe: 76, dicke: 20 }) + lage(wagen + glocke + `<use href="#${id}-tipp" x="${OX - 362}" y="${r1(OY - 339.6)}"/>` + tasten + leiste + hebel + kling, { y: ruck }), { um: [OX, 880], x: OX, y: 872, mass: 1.15 });
};
const p63tippt = { ...fassungen({ tor: "Ein Tippfehler, die Rücktaste und ein Tor", zuschuss: "Auf dem letzten Haus ein Schild, hinter der Tür nichts" }, art => legetrick("p63i", 234, { bild: ["tipp", "wagen", "taste"], papier: ["pack", "karo"] }, art === "zuschuss" ? tipptZuschuss : (f, id) => {
  const OX = 960, OY = 772, OBEN = -390, SCHRITT = 92;
  // Anschläge: [Bild, Platz auf dem Wagen, Taste]; ZURUECK ist die Rücktaste
  const AN = [[12, -230, [1, 3]], [27, -138, [2, 6]], [42, -46, [0, 4]], [57, 46, [3, 8]], [120, 46, [2, 2]], [138, 138, [1, 7]], [156, 230, [3, 5]]], ZURUECK = 102, HEIM = 180;
  const stufe = (ab, von, nach) => mische(von, nach, reihe(f, ab, [.7, 1.06, 1]));
  let off = 230; for (const [t] of AN.slice(0, 4)) if (f >= t + 3) off = stufe(t + 3, off, off - SCHRITT);
  if (f >= ZURUECK) off = stufe(ZURUECK, -138, -46); for (const [t] of AN.slice(4)) if (f >= t + 3) off = stufe(t + 3, off, off - SCHRITT);
  if (f >= HEIM) off = mische(-322, 0, reihe(f, HEIM, [.16, .5, .88, 1.05, .99, 1]));
  const auf = t => reihe(f, t, [.3, 1.18, .93, 1.03, 1]), steht = (t, x, svg) => f < t ? "" : lage(svg, { x, y: OBEN + 16, mass: [1 + (1 - auf(t)) * .5, auf(t)] });

  // Stadt auf dem Wagen
  let stadt = steht(12, -230, hausZ(82, 104, { w: 4.5 })) + steht(27, -138, baumZ(56, 4.5)) + steht(42, -46, hausZ(78, 176, { w: 4.5, fenster: 2 }));
  // Tippfehler: eine Mauer, sie klappt mit der Rücktaste um
  if (f >= 57 && f < ZURUECK + 15) {
    const mauer = [0, 1, 2, 3, 4, 5].map(i => kasten(-30, -30 * (i + 1), 60, 30, WEISS, 4.5) + zug(i % 2 ? `M0,${-30 * i}v-30` : `M-12,${-30 * i}v-30M14,${-30 * i}v-30`, 3.5)).join("");
    stadt += f < ZURUECK ? steht(57, 46, mauer) : lage(mauer, { x: 46 + reihe(f, ZURUECK, [4, 26, 60, 90, 110]), y: OBEN + 16 + reihe(f, ZURUECK, [0, 6, 70, 240, 480]), dreh: reihe(f, ZURUECK, [12, 46, 88, 130, 170]) });
  }
  const torH = steht(120, 46, kasten(26, -196, 15, 190, WEISS, 4.5)), torV = steht(120, 46, kasten(-41, -170, 15, 178, WEISS, 4.5) + form("M-60,-170L-34,-206H60L34,-170Z", GRUEN, 5));
  stadt += torH + steht(138, 138, hausZ(84, 128, { w: 4.5 })) + steht(156, 230, baumZ(62, 4.5));

  // kleine Figur geht über den Wagen
  const g = 1.72, Y = OBEN + 14, VOR = -18, ENDE = 306;
  let p = spiel(f, { x: -340, y: Y, blick: 90, g, wer: "pferdeschwanz", strich: 4.4, mund: "froh", brauen: "weit", kopf: { neig: 0 }, lehne: 0 }, [
    [3, "geh", VOR, { takt: 6, schritt: 21 }], [60, 3, { lehne: -13, mund: "o", augen: "kneifen", brauen: "hoch", kopf: { neig: -10 } }], [66, 6, { lehne: 0, augen: "punkt", mund: "schief", brauen: "skeptisch", kopf: { neig: 0 }, arme: [{ winkel: [118, 62], hand: "offen" }, { winkel: [12, 20] }] }],
    [81, 7, { blick: 0, mund: "runter", brauen: "sorge", arme: [{ winkel: [38, 70], hand: "offen" }, { winkel: [38, 70], hand: "offen" }] }], [ZURUECK, 3, { mund: "o", brauen: "hoch", augen: "gross" }], [ZURUECK + 9, 6, { blick: 90, arme: [{ winkel: [12, 20] }, { winkel: [12, 20] }] }], [123, 6, { mund: "froh", augen: "punkt", brauen: "weit" }],
    [129, "geh", ENDE, { takt: 6, schritt: 21 }], [HEIM, 3, { lehne: 17, mund: "o", augen: "gross", arme: [{ winkel: [96, 12], hand: "offen" }, { winkel: [84, 12], hand: "offen" }] }], [HEIM + 9, 3, { lehne: -14 }], [HEIM + 15, 9, { lehne: 0, blick: 0, mund: "lachen", augen: "froh", brauen: "weit", arme: [{ winkel: [150, 14], hand: "offen" }, { winkel: [16, 20] }] }]]);
  if (f >= HEIM + 24) { const w = 14 * Math.sin((f - HEIM) / 4); p.arme = [{ winkel: [148, 14 + w], hand: "offen" }, { winkel: [16, 20] }]; }
  const stern = f >= 60 && f < 69 ? [-40, 0, 40].map(w => lage(zug(`M0,-14V-${26 + (f - 60) * 2}`, 4.5), { x: 14, y: Y - 118, dreh: w + 20 })).join("") : "";
  const wagen = lage(stadt + lage(`<use href="#${id}-wagen"/>`, { x: -409, y: -398.7 }) + mensch(p) + torV + stern, { x: OX + off, y: OY });

  // Maschine: Tasten, Typenhebel, Klingel
  const druck = AN.map(([t, , k]) => [t, k]).concat([[ZURUECK, [0, 9]]]).find(([t]) => f >= t - 3 && f < t + 3);
  let tasten = "";
  [-30, 11, 53, 94].forEach((y, r) => { for (let i = 0; i < 10; i++) { const an = druck && druck[1][0] === r && druck[1][1] === i; tasten += `<use href="#${id}-taste" x="${r1(OX + (i - 4.5) * 57 + (r % 2 ? 9 : -9) - 23.5)}" y="${r1(OY + y - 24 + (an ? 13 : 0))}"/>`; } });
  const hebel = AN.map(([t, , [r, i]]) => t).concat([ZURUECK]).map((t, n) => { if (f < t - 6 || f >= t + 6) return ""; const w = (n % 2 ? -1 : 1) * reihe(f, t - 6, [58, 26, 0, 34]), l = 176; return lage(zug(`M0,0V-${l}`, 15) + `<path d="M0,0V-${l}" stroke="${WEISS}" stroke-width="7" stroke-linecap="round"/>` + kasten(-17, -l - 22, 34, 30, WEISS, 5), { x: OX - 2, y: OY - 118, dreh: w }); }).join("");
  const ruck = AN.some(([t]) => f >= t && f < t + 3) || f === ZURUECK || f === HEIM + 9 ? 4 : 0;
  const kling = f >= HEIM - 9 && f < HEIM + 3 ? [-56, -28, 0, 28, 56].map(w => lage(zug(`M0,-44V-${r1(62 + (f - HEIM + 9) * 2)}`, 5), { x: OX + 398, y: OY - 300, dreh: w })).join("") : "";
  const glocke = zug(`M${OX + 372},${OY - 232}H${OX + 398}V${OY - 270}`, 7) + form(`M${OX + 366},${OY - 270}Q${OX + 368},${OY - 316} ${OX + 398},${OY - 318}Q${OX + 428},${OY - 316} ${OX + 430},${OY - 270}Z`, WEISS, 5);
  const leiste = kasten(OX - 338, OY + 112, 676, 30, WEISS, 5) + zug(`M${OX - 322},${OY + 127}H${OX + 322}`, 3);
  return lage(NATUR.platte(420, 1500, OY + 92, { tiefe: 76, dicke: 20 }) + lage(wagen + glocke + `<use href="#${id}-tipp" x="${OX - 362}" y="${r1(OY - 339.6)}"/>` + tasten + leiste + hebel + kling, { y: ruck }), { um: [OX, 880], x: OX, y: 872, mass: 1.15 });
})), TEXTE: p63TEXTE };

/* ---- 615 Denkmal steigt ab ---- */
const p63denkmal = legetrick("p63j", 264, { bild: ["dkopf", "dleib", "darmnah", "darmfern", "dbeinfern", "dbeinnah"], papier: ["punkte"] }, (f, id) => {
  const Y = 850, Q = .9, q = v => v * .2 * Q, SOCKEL = 150, SX = 400, HART = 12;
  // Statue: x ist die Körpermitte, y der Boden; Winkel der Füße nach vorn positiv, Arme heben sich nach vorn negativ
  const statue = ({ x, y, nah = 2.5, fern = 10.8, lehne = 0, kopf = {}, arm = [0, 0], zettel = 0, hin = null }) => {
    const HN = [800, 1800], HF = [1080, 1734], L = 1145, tief = Math.max(...[nah, fern].map(a => L * Math.cos(a * Math.PI / 180))), hy = y - q(tief);
    const teil = (n, u, X, YY, d) => { const b = B(n); return lage(`<use href="#${id}-${n}"/>`, { um: [u[0] * b.q - b.x, u[1] * b.q - b.y], x: X, y: YY, dreh: d, mass: Q }); };
    const rumpf = [940, 1800], c = Math.cos(lehne * Math.PI / 180), si = Math.sin(lehne * Math.PI / 180), an = (ux, uy) => { const dx = q(ux - rumpf[0]), dy = q(uy - rumpf[1]); return [x + dx * c - dy * si, hy + dx * si + dy * c]; };
    const sf = an(1100, 780), sn = an(580, 800), hals = an(950, 715), wf = (lehne + arm[1]) * Math.PI / 180, hx = q(150), hh = q(1010), hand = [sf[0] + hx * Math.cos(wf) - hh * Math.sin(wf), sf[1] + hx * Math.sin(wf) + hh * Math.cos(wf)];
    if (hin) return hand;
    const nummer = zettel ? lage(form("M-20,-8H20V54L12,48L4,54L-4,48L-12,54L-20,48Z", GRUEN, 4.5) + zug("M-9,10H9M-9,22H9", 4), { x: hand[0] + 2, y: hand[1] - 6, dreh: zettel }) : "";
    return teil("dbeinfern", HF, x + q(70), hy, -(fern - 10.8)) + nummer + teil("darmfern", [1100, 780], sf[0], sf[1], lehne + arm[1]) + teil("dbeinnah", HN, x - q(80), hy, -(nah - 2.5)) + teil("dleib", rumpf, x, hy, lehne) + teil("darmnah", [580, 800], sn[0], sn[1], lehne + arm[0]) + teil("dkopf", [950, 715], hals[0] + (kopf.dx || 0), hals[1], lehne + (kopf.dreh || 0));
  };
  // steifer Gang: der Fuß am Boden bleibt liegen, der Körper kippt darüber hinweg
  const A = 12, LL = q(1145), WEITE = 2 * LL * Math.sin(A * Math.PI / 180), T = 12;
  const geht = (ab, x0, n) => { const t = Math.min(Math.max((f - ab) / T, 0), n), k = Math.min(Math.floor(t), n - 1), u = t - k, a = A * (1 - 2 * u), links = k % 2 === 0; return { x: x0 + WEITE * k + LL * (Math.sin(A * Math.PI / 180) - Math.sin(a * Math.PI / 180)), vorn: a, links, u, laeuft: t > 0 && t < n, ende: ab + n * T }; };
  const SPRUNG = 42, LAND = 54, G1 = 66, X1 = 574, N1 = 2, ZIEH = G1 + N1 * T, X2 = X1 + N1 * WEITE, G2 = ZIEH + 27, N2 = 5, ANK = G2 + N2 * T, X3 = X2 + N2 * WEITE;
  const beb = [LAND, ...[1, 2].map(k => G1 + k * T), ...[1, 2, 3, 4, 5].map(k => G2 + k * T)].find(a => f >= a && f < a + 3), wumm = f >= LAND && f < LAND + 9 ? reihe(f, LAND, [HART, -7, 3]) : beb ? 3 : 0;

  let st = { x: SX, y: Y - SOCKEL };
  if (f < SPRUNG) st = { ...st, kopf: { dreh: reihe(f, 12, [-3, -8, -11, -11, -4, 6, 13, 15, 15, 12]), dx: reihe(f, 12, [-1, -3, -4, -4, -1, 2, 4, 5, 5, 4]) }, lehne: f < 36 ? 0 : reihe(f, 36, [4, 8]), arm: f < 36 ? [0, 0] : reihe(f, 36, [[14, -14], [30, -34]]) };
  else if (f < G1) {
    const u = Math.min((f - SPRUNG) / 12, 1), l = f >= LAND;
    st = { x: mische(SX, X1, u ** .7), y: mische(Y - SOCKEL, Y, u * u) - (l ? 0 : 84 * 4 * u * (1 - u)), nah: l ? 2.5 : -14, fern: l ? 6 : 24, lehne: l ? reihe(f, LAND, [13, 6, -3, 0]) : 9 - 6 * u, arm: l ? reihe(f, LAND, [[-26, 24], [12, -10], [0, 0]]) : [56, -76], kopf: { dreh: l ? reihe(f, LAND, [14, -6, 3, 0]) : -10 } };
  } else {
    const w = f < ZIEH ? geht(G1, X1, N1) : geht(G2, X2, N2), wipp = w.laeuft ? (w.links ? -4 : 4) * Math.sin(w.u * Math.PI) : 0, steh = !w.laeuft;
    st = { x: w.x, y: Y, nah: steh ? 2.5 : w.links ? w.vorn : -w.vorn, fern: steh ? 6 : w.links ? -w.vorn : w.vorn, lehne: wipp + (steh ? 0 : 2), arm: steh ? [0, 0] : [(w.links ? 1 : -1) * w.vorn * 1.3, (w.links ? -1 : 1) * w.vorn * .7], kopf: { dreh: -wipp * .8 } };
   
    // Nummer ziehen: Arm vor, Ruck zurück
    if (f >= ZIEH && f < G2) { const z = reihe(f, ZIEH, [-9, -20, -26, -27, -26, -16, -10, -6, -5]); st.arm = [0, z]; st.lehne = reihe(f, ZIEH, [2, 5, 7, 7, 6, -3, -5, -2, 0]); st.kopf = { dreh: reihe(f, ZIEH, [2, 6, 10, 10, 10, 6, 8, 12, 8]) }; }
    if (f >= G2) st.arm[1] = -12 + st.arm[1] * .3;
    if (f >= ANK) {
      const NEIN = ANK + 27;
      st.arm = [0, f < NEIN ? -12 : reihe(f, NEIN, [-40, -90, -128, -120, -122])];
      if (f >= NEIN + 3 && f < NEIN + 30) st.kopf = { dx: reihe(f, NEIN + 3, [-5, -8, 0, 8, 6, -4, -8, 3, 0]), dreh: reihe(f, NEIN + 3, [-6, -9, 0, 9, 7, -5, -9, 3, 0]) };
      if (f >= NEIN + 42) st.arm = [0, reihe(f, NEIN + 42, [-90, -44, -9, -12])];
    }
  }
  const ZUPF = ZIEH + 15; if (f >= ZUPF) st.zettel = f < ZUPF + 6 ? 24 : 6 + (st.lehne || 0) * 2 + .01;

  let s = NATUR.platte(90, 1880, Y - 10, { tiefe: 92, dicke: 20 });
  // Sockel mit Tafel
  s += lage(kasten(-150, -26, 300, 30, WEISS, 6) + kasten(-122, -122, 244, 96, WEISS, 6) + kasten(-142, -150, 284, 28, WEISS, 6) + kasten(-70, -104, 140, 60, WEISS, 4) + zug("M-48,-86H48M-48,-72H30M-48,-58H42", 4) + (f >= LAND ? [[-52, 0], [30, 0]].map(([x]) => `<path d="M${x},-153q12,-7 30,0Z"${strichel(3)} fill="${INK}"/>`).join("") : ""), { x: SX, y: Y + 8 });
  // Nummernspender
  const NX = X2 + 184, wank = f >= ZUPF && f < ZUPF + 9 ? reihe(f, ZUPF, [-4, 3, -1]) : wumm ? 1.5 : 0;
  s += lage(kasten(-46, -8, 92, 14, WEISS, 5) + kasten(-13, -210, 26, 204, WEISS, 5) + kasten(-46, -304, 92, 104, INK, 6) + kreis(6, -262, 24, WEISS, 5) + kreis(6, -262, 8, WEISS, 4) + kasten(-52, -238, 14, 26, WEISS, 4) + (f < ZUPF ? form(`M-52,-236H-${64 + (f >= ZUPF - 9 ? 14 : 0)}V-214H-52Z`, GRUEN, 4) : f < ZUPF + 24 ? "" : form(`M-52,-236H-${reihe(f, ZUPF + 24, [58, 64])}V-214H-52Z`, WEISS, 4)), { x: NX, y: Y + 4 - Math.abs(wumm) * .5, dreh: wank });
  // Schalter am Ende der Schlange
  s += lage(kasten(-84, -214, 190, 214, WEISS, 6) + kasten(-104, -236, 224, 26, WEISS, 6) + kasten(-60, -452, 160, 216, WEISS, 6) + [0, 1, 2, 3, 4, 5].map(i => zug(`M-60,${-452 + 24 * (i + 1)}H100`, 4)).join("") + zug("M20,-308V-262M-30,-262H70", 4) + kasten(-60, -184, 142, 154, WEISS, 4), { x: 1742, y: Y + 6 });

  // Schlange: zwei Personen, die hintere bietet den Vortritt an
  const g = 3.5, huepf = f >= LAND && f < LAND + 9 ? reihe(f, LAND, [-14, -5, 0]) : 0, PA = X3 + 222, PB = PA + 168, NEIN = ANK + 27;
  const b = spiel(f, { x: PB, y: Y + 4 + huepf, blick: 90, g, wer: "schirmmuetze", strich: 5.2, mund: "ruhig", brauen: "gerade", kopf: { neig: 0 }, arme: [{ winkel: [12, 20] }, { winkel: [12, 20] }] }, [[LAND, 3, { mund: "o", brauen: "hoch" }], [LAND + 12, 9, { mund: "ruhig", brauen: "gerade" }], [NEIN + 12, 8, { blick: 8, brauen: "hoch" }], [NEIN + 48, 8, { blick: 90, mund: "froh" }]]);
  const a = spiel(f, { x: PA, y: Y + 10 + huepf, blick: 90, g, wer: "dutt", strich: 5.2, mund: "ruhig", brauen: "gerade", kopf: { neig: 0 }, arme: [{ winkel: [12, 20] }, { winkel: [12, 20] }] }, [
    [LAND, 3, { mund: "o", brauen: "hoch", augen: "gross" }], [LAND + 6, 9, { blick: 282 }], [G2 + 6, 9, { blick: 90, augen: "punkt", mund: "schief", brauen: "skeptisch" }],
    [ANK - 9, 9, { blick: 292, brauen: "hoch", mund: "o" }], [ANK + 6, 9, { mund: "froh", brauen: "weit", kopf: { neig: 5 }, arme: [{ winkel: [24, 44] }, { winkel: [-82, 6], hand: "offen" }] }],
    [NEIN + 24, 9, { mund: "schmunzeln", kopf: { neig: 0 }, arme: [{ winkel: [14, 20] }, { winkel: [14, 20] }] }], [NEIN + 42, 9, { blick: 90 }]]);
  // Staub und Risse beim Aufprall
  const staub = f >= LAND && f < LAND + 15 ? [-1, 1].map(k => { const t = Math.floor((f - LAND) / 3); return NATUR.wolke(X1 + 20 + k * (96 + t * 26), Y + 22, 130 - t * 18, { form: k > 0 ? 1 : 2, strich: 4.5 }); }).join("") : "";
  const krumen = beb && beb !== LAND ? [-34, 6, 40].map(x => vieleck([[st.x + x, Y + 8], [st.x + x + 12, Y + 2], [st.x + x + 15, Y + 13]], WEISS, 3)).join("") : "";
  const figur = statue({ ...st, y: st.y + 14 * (f < SPRUNG ? .4 : 1) });
  // Beim Vortritt schwingt der Steinarm hinter dem Kopf vorbei, nicht über das Gesicht
  return lage(s + (f >= ANK ? figur : "") + mensch(b) + mensch(a) + (f >= ANK ? "" : figur) + krumen + staub, { y: wumm });
});
Object.assign(EFFEKTE, { p63bueste, p63ballon, p63mond, p63kommoden, p63auge, p63uhr, p63wellen, p63baum, p63tippt, p63denkmal });
}
