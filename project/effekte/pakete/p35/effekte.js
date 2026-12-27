/* Spezialeffekte, Paket 35: Wasser und Schiffe. Aufbau: EFFEKTE.md, Bauweise. Figuren aus kern/mensch.js */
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

/* ---- Kleine Helfer ------------------------------------------------------ */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
/* Liniendicken: 5 für Umrisse, 3,5 innen; dicker nur, was selbst ein Ding ist (Mast, Seil) */
const dick = w => w < 4.3 ? 3.5 : w <= 7 ? 5 : w;
const strich = (d, w = 3.5, farbe = INK, mehr = "") => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${farbe === INK ? dick(w) : w}" stroke-linejoin="round" stroke-linecap="round"${mehr}/>`;
const rechteck = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}" stroke-linejoin="round"/>`;
const flaeche = (p, fill = WEISS, w = 3.5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}" stroke-linejoin="round"/>`;
const linie = (...p) => "M" + ecken(p).replace(/ /g, "L");
const sanft = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
/* Raster: id mittel, id + "l" hell, id + "d" dunkel (Decks) */
const blatt0 = (id, innen) => `<defs>${RASTER(id)}<pattern id="${id}l" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#fff"/><circle cx="4.5" cy="4.5" r=".9"/></pattern><pattern id="${id}d" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><circle cx="4" cy="4" r="3.1"/></pattern></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const am = (x, y, innen, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr}">${innen}</g>`;
/* Striche mit dehnbarer Breite: --k an der Gruppe hält sie bei einer Kamerafahrt gleich stark */
const dehnbar = svg => svg.replace(/stroke-width="([\d.]+)"/g, (_, w) => `style="stroke-width:calc(${w}px*var(--k,1))"`);
/* Wellenlinie von x0 bis x1 auf der Höhe y: a Höhe, l Länge, ph Verschiebung nach rechts */
function welle(x0, x1, y, a, l, ph = 0) {
  const q = l / 2, s = ((ph % l) + l) % l; let x = x0 - l + s, d = `M${r1(x)},${r1(y)}`;
  for (; x < x1; x += l) d += `q${r1(q / 2)},${-a} ${r1(q)},0q${r1(q / 2)},${a} ${r1(q)},0`;
  return d;
}
/* Wasser mit Moiré, vom Spiegel y bis unten; kante: geschlossener Umriss unten, für Becken im Schnitt */
function wasser(id, f, y, { x0 = -20, x1 = 1940, a = 9, l = 130, v = 1.2, unten = 1100, tinte = 1, kante = false } = {}) {
  const w = welle(x0, x1, y, a, l, f * v), k = `${id}-w${Math.round(x0)}x${Math.round(y)}`;
  return NATUR.moire(k, f, { tinte }) + `<clipPath id="${k}c"><path d="M${x0},-200H${x1}V1300H${x0}Z"/></clipPath><g clip-path="url(#${k}c)"><path d="${w}V${unten}H${x0 - l}Z" fill="url(#${k})"/>${strich(w, 5)}</g>` + (kante ? strich(`M${x0},${unten}H${x1}`, 5) : "");
}
/* Rumpf eines Ruderboots, Mitte an der Wasserlinie bei (0, 0), Bug rechts */
const rumpf = (b, h, fill = WEISS) => `<path d="M${-b / 2},${-h}L${b / 2 + h * 0.35},${-h * 1.25}Q${b / 2 - h * 0.1},${h * 0.2} ${b / 2 - h * 0.9},${h * 0.6}H${-b / 2 + h * 0.5}Z" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich(`M${-b / 2 + h * 0.12},${-h * 0.62}L${b / 2 + h * 0.13},${-h * 0.8}`, 3.5, fill === INK ? WEISS : INK);
const wolke = (x, y, b, form = Math.round(b / 20) % 3) => NATUR.wolke(x, y + b / 10, b, { form });
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}"/>`;
/* Schwarze Dinge: Fläche in Tinte, Linien darauf weiß */
const hell = (d, w = 3.5) => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const vieleck = (d, fill = WEISS, w = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
/* Spritzer: Tropfen fliegen von (x, y) nach oben auseinander; u 0…1 */
const spritzer = (x, y, u, g = 1, n = 7) => u <= 0 || u >= 1 ? "" : Array.from({ length: n }, (_, i) => { const a = Math.PI * (0.18 + 0.64 * (i + 0.5) / n), v = 0.75 + 0.5 * zufall(i + n), px = x + Math.cos(a) * 95 * g * v * u, py = y - Math.sin(a) * 210 * g * v * u + 190 * g * u * u; return `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(g * (6.5 - 3 * u))}" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>`; }).join("");
/* Seil zwischen zwei Punkten, durch: Durchhang */
const seil = (a, b, durch) => `M${r1(a[0])},${r1(a[1])}Q${r1((a[0] + b[0]) / 2)},${r1((a[1] + b[1]) / 2 + durch * 2)} ${r1(b[0])},${r1(b[1])}`;
const strahlen = (x, y, r0, r1_, n, u = 1, w = 5, von = 0, bis = PI2) => { let d = ""; for (let i = 0; i < n; i++) { const a = von + (bis - von) * i / (bis - von > 6.2 ? n : n - 1); d += `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + mische(r0, r1_, u) * Math.cos(a))},${r1(y + mische(r0, r1_, u) * Math.sin(a))}`; } return strich(d, w); };
/* Ufer im Schnitt: ein Block mit Rand, oben begehbar */
const ufer = (x0, x1, y, unten = 900) => vieleck(`M${x0},${y}H${x1}V${unten}H${x0}Z`, WEISS, 5) + strich(Array.from({ length: Math.ceil((x1 - x0) / 130) }, (_, i) => `M${r1(x0 + 30 + i * 130 + 50 * zufall(i + x0))},${r1(y + 40 + (unten - y - 70) * zufall(i * 3 + 1))}h${r1(34 + 30 * zufall(i))}`).filter(d => +d.slice(1).split(",")[0] < x1 - 70).join(""), 3.5);

/* Grasbüschel auf einer Kante, Kiesel im Schnitt, Schilf im Wasser */
const gras = (x, y, g = 1) => strich(`M${r1(x - 11 * g)},${y}q${r1(-2 * g)},${r1(-13 * g)} ${r1(-9 * g)},${r1(-19 * g)}M${r1(x)},${y}q${r1(-g)},${r1(-16 * g)} ${r1(2 * g)},${r1(-27 * g)}M${r1(x + 11 * g)},${y}q${r1(2 * g)},${r1(-12 * g)} ${r1(10 * g)},${r1(-17 * g)}`, 3.5);
const kiesel = (x, y, g = 1) => vieleck(`M${r1(x - 20 * g)},${r1(y + 6 * g)}q${r1(2 * g)},${r1(-17 * g)} ${r1(20 * g)},${r1(-16 * g)}q${r1(19 * g)},${r1(2 * g)} ${r1(20 * g)},${r1(16 * g)}q${r1(-20 * g)},${r1(9 * g)} ${r1(-40 * g)},0Z`, WEISS, 3.5);
const schilf = (x, y, f, g = 1) => [[-16, 92, -5], [0, 128, 3], [15, 78, 9]].map(([dx, h, n], i) => { const w = (n + 2.5 * Math.sin(f * 0.05 + x + i)) * g, a = [x + dx * g, y], b = [x + dx * g + w, y - h * g]; return strich(`M${ecken([a])}Q${r1(a[0])},${r1(mische(a[1], b[1], 0.6))} ${ecken([b])}`, 5) + vieleck(`M${r1(b[0] - 6 * g)},${r1(b[1] + 4)}v${r1(-30 * g)}q${r1(6 * g)},-9 ${r1(12 * g)},0v${r1(30 * g)}q${r1(-6 * g)},8 ${r1(-12 * g)},0Z`, INK, 3.5); }).join("");

/* ---- 326 Mühle --------------------------------------------------------------- */
const p35muehle = {
  n: 313,
  baue(svg) {
    svg.innerHTML = blatt0("p35a", "<g></g>"); const w = svg.lastElementChild;
    // Bach, Rinne, Mühlenhaus im Schnitt
    w.innerHTML = vieleck("M600,820V250L1080,70L1560,250V820Z", WEISS, 6) + vieleck("M560,266L1080,66L1600,266L1586,300L1080,106L574,300Z", "url(#p35a)", 5) + strich("M600,560H1560", 5) + strich("M600,576H1560", 3) + rechteck(1282, 330, 104, 110, PAPIER, 5) + strich("M1334,330V440M1282,385H1386", 3.5);
    this.bach = neu(w, ""); neu(w, ufer(600, 1900, 820)); this.rad = neu(w, ""); this.rinne = neu(w, ""); this.nass = neu(w, "");
    // Welle vom Rad ins Haus, Lagerböcke, Mahlgang, Rutsche, Ofen, Brett
    neu(w, vieleck("M340,532H716V552H340Z", "url(#p35a)", 4.4) + vieleck("M650,560L664,552H700L714,560V576H650Z", WEISS, 4.4));
    neu(w, vieleck("M1070,212H1230L1190,268H1110Z", WEISS, 5) + strich("M1090,230H1210", 3));
    this.stein = neu(w, ""); neu(w, vieleck("M1010,470H1290V508H1010Z", "url(#p35a)", 5) + vieleck("M1170,508H1260L1330,650H1290Z", WEISS, 5)); this.mehl = neu(w, "");
    neu(w, vieleck("M1270,820V650H1500V820Z", WEISS, 6) + vieleck("M1370,650L1424,572H1482L1500,650Z", WEISS, 5) + rechteck(1424, 164, 58, 410, WEISS, 5) + strich("M1424,572H1482", 5) + rechteck(1412, 144, 82, 22, WEISS, 5) + strich("M1424,250h22M1460,300h22M1424,360h20M1458,430h24M1424,500h24M1400,612h40M1446,632h34", 3.5) + strich("M1270,690H1500M1310,650V690M1390,650V690M1460,650V690M1290,690V730M1480,690V730M1290,770V820M1480,770V820M1290,730H1306M1464,730H1480M1290,770H1306M1464,770H1480", 3));
    this.ofen = neu(w, ""); this.brot = neu(w, ""); neu(w, vieleck("M1590,742H1850V758H1590ZM1616,758V820H1632V758M1808,758V820H1824V758", WEISS, 5)); this.aufBrett = neu(w, "");
    this.riemen = neu(w, ""); this.fig = neu(w, "");
  },
  zeige(f) {
    const AN = 194, dreh = f * 1.35, u = Math.max(f - AN, 0), lauf = u < 18 ? u * u / 36 : u - 9;         // der Stein läuft an
    // Wasser fließt durch die Rinne auf das Rad und in den Bach
    let t = ""; for (let i = 0; i < 9; i++) { const x = ((i * 60 + f * 7) % 540) - 60; if (x < 380) t += `M${r1(x)},${r1(300 + x * 0.03 + 4 * Math.sin(i))}h34`; }
    setze(this.rinne, vieleck("M-20,276L392,290V330L-20,318Z", "url(#p35al)", 5) + strich("M-20,262L400,276", 6) + strich("M60,320V820M250,326V400", 7) + strich(t, 3.6));
    let n = ""; for (let i = 0; i < 6; i++) { const v = ((f * 0.05 + i / 6) % 1); n += `M${r1(404 + 90 * Math.sqrt(v) + 8 * (i % 3))},${r1(300 + 470 * v * v)}v${r1(24 + 26 * v)}`; }
    setze(this.nass, vieleck(`M392,288Q470,300 484,470L520,770H470L440,470Q436,340 392,330Z`, "url(#p35al)", 4.4) + strich(n, 3.4));
    setze(this.bach, wasser("p35a", -f, 780, { x0: -20, x1: 600, a: 8, l: 110, v: 4, unten: 900, kante: true }));
    // Mühlrad mit acht Schaufeln
    let r = `<circle cx="300" cy="542" r="196" fill="none" stroke="${INK}" stroke-width="42"/>`, nieten = "";
    for (let i = 0; i < 10; i++) { const a = (dreh + i * 36) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), q = (x, y) => [300 + x * c - y * s, 542 + x * s + y * c]; r += `<polygon points="${ecken([q(30, -9), q(182, -9), q(182, 9), q(30, 9)])}" fill="${INK}"/><polygon points="${ecken([q(174, -34), q(246, -42), q(246, -26), q(192, -19), q(192, 28), q(174, 28)])}" fill="${INK}" stroke="${WEISS}" stroke-width="3.5" stroke-linejoin="round"/>`; const n = q(196, 62); nieten += `<circle cx="${r1(n[0])}" cy="${r1(n[1])}" r="4.5" fill="${WEISS}"/>`; }
    setze(this.rad, r + nieten + `<circle cx="300" cy="542" r="48" fill="${INK}"/><circle cx="300" cy="542" r="35" fill="none" stroke="${WEISS}" stroke-width="3.5"/><circle cx="300" cy="542" r="13" fill="${WEISS}"/>`);
    // Mahlstein, stehend, mit Furchen; die kleine Scheibe davor nimmt den Riemen auf
    const S = [1150, 370], sa = lauf * 1.35 * 1.1, wa = dreh, scheibe = (x, y, g, a) => { let q = `<circle cx="${r1(x)}" cy="${r1(y)}" r="${g + 4}" fill="${INK}" stroke="${WEISS}" stroke-width="3.5"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${g - 12}" fill="${WEISS}"/>`; for (let i = 0; i < 4; i++) { const w = (a + i * 45) * Math.PI / 180; q += strich(`M${r1(x - (g - 14) * Math.cos(w))},${r1(y - (g - 14) * Math.sin(w))}L${r1(x + (g - 14) * Math.cos(w))},${r1(y + (g - 14) * Math.sin(w))}`, 8); } return q + kreis(x, y, 12, INK, 2); };
    const ruck = u > 0 && u < 30 ? 3 * Math.sin(u * 1.7) * (1 - u / 30) : 0; let st = kreis(S[0], S[1], 101, INK, 5); for (let i = 0; i < 12; i++) { const a = (sa + i * 30) * Math.PI / 180; st += hell(`M${r1(S[0] + 64 * Math.cos(a))},${r1(S[1] + 64 * Math.sin(a))}L${r1(S[0] + 94 * Math.cos(a + 0.32))},${r1(S[1] + 94 * Math.sin(a + 0.32))}`, 4); }
    setze(this.stein, am(ruck, 0, st));
    // Riemen: erst fehlt er, die Person hebt ihn hoch, dann liegt er auf beiden Scheiben und läuft
    const A = [770, 542], P = [[A[0], A[1], 52], [S[0], S[1], 52]], w0 = Math.atan2(S[1] - A[1], S[0] - A[0]), nx = -Math.sin(w0), ny = Math.cos(w0), band = (d, c) => `M${r1(A[0] + nx * 52)},${r1(A[1] + ny * 52)}A52,52 0 0 1 ${r1(A[0] - nx * 52)},${r1(A[1] - ny * 52)}L${r1(S[0] - nx * 52)},${r1(S[1] - ny * 52 + d)}A52,52 0 0 1 ${r1(S[0] + nx * 52)},${r1(S[1] + ny * 52 + d)}Z`;
    let R = scheibe(...A, 52, wa) + scheibe(...S, 52, sa); const flatt = u > 0 ? 5 * Math.sin(f * 1.3) * Math.exp(-u / 24) : 0;
    if (f >= AN) { const lq = Math.hypot(S[0] - A[0], S[1] - A[1]); let m = ""; for (let i = 0; i < 6; i++) { const q = ((i / 6 * lq + lauf * 1.35) % lq) / lq; for (const e of [-1, 1]) { const v = e < 0 ? q : 1 - q, x = mische(A[0], S[0], v) + e * nx * 52, y = mische(A[1], S[1], v) + e * ny * 52; m += `M${r1(x - nx * 9)},${r1(y - ny * 9)}L${r1(x + nx * 9)},${r1(y + ny * 9)}`; } } R += `<path d="${band(flatt)}" fill="none" stroke="${INK}" stroke-width="25" stroke-linejoin="round"/><path d="${band(flatt)}" fill="none" stroke="${GRUEN}" stroke-width="15" stroke-linejoin="round"/>` + strich(m, 3.4); }
    // Leerstelle: ein paar Striche um die nackte Scheibe, wenn der Blick darauf fällt
    if (f >= 58 && f < 80) R += strahlen(A[0], A[1], 70, 98, 9, weg(f, 58, 8), 6, -2.7, 0.5);
    // Bis dahin hängt er am Nagel; die Person nimmt ihn ab, trägt ihn zur Scheibe, legt ihn unten an und wirft die Schlaufe nach oben
    const NIMM = 108, LEGT = 168, g = 2.35, B = 820, plan = [[14, 8, { ...GROSS, mund: "klein", kopf: { neig: -7 } }], [34, 11, { arme: [{ winkel: [-10, 20] }, { winkel: [128, 118], hand: "offen" }], brauen: "skeptisch", mund: "schief" }], [54, 7, { arme: [{}, {}] }], [62, "geh", 1092, { takt: 9 }], [NIMM - 9, 9, { arme: [{ zu: [1066, 628], hand: "faust" }, { zu: [1050, 606], hand: "faust" }], ...GROSS, mund: "lachen" }], [NIMM + 1, 6, { arme: [{ winkel: [62, 40], hand: "faust" }, { winkel: [74, 40], hand: "faust" }] }], [NIMM + 5, "geh", 880, { takt: 8, arme: [{ winkel: [62, 40], hand: "faust" }, { winkel: [74, 40], hand: "faust" }] }], [LEGT - 7, 8, { arme: [{ zu: [846, 616], hand: "faust" }, { zu: [826, 604], hand: "faust" }], mund: "gepresst", lehne: 4 }], [AN - 14, 6, { blick: 450, arme: [{ winkel: [20, 30], hand: "faust" }, { winkel: [36, 40], hand: "faust" }], lehne: -3 }], [AN - 7, 5, { arme: [{ winkel: [112, 14], hand: "offen" }, { winkel: [128, 10], hand: "offen" }], lehne: 6, mund: "o" }], [AN + 12, 12, { blick: 405, arme: [{}, {}], lehne: 0, ...FROH }]];
    let H = spiel(f, { x: 1230, y: B, g, blick: 270, wer: "koch", mund: "gerade", saat: 2 }, plan); if (f > AN + 24) H = { ...H, ...M.misch({ arme: [{}, {}] }, M.freude(f, { blick: 405 }), weg(f, AN + 24, 12) * (1 - weg(f, AN + 70, 14))) };
    const fig = M.stelle(H), N = 60, halb = (y0, h, b) => Array.from({ length: N }, (_, i) => { const a = i / N * PI2; return [b * Math.sin(a) * (0.55 + 0.45 * Math.sin(Math.min(Math.max((1 - Math.cos(a)) / 2, 0), 1) * Math.PI)), y0 + h * (1 - Math.cos(a)) / 2]; });
    // Schlaufe als Punktring, oben beginnend; angelegt läuft sie um die untere Scheibe und um die Hand, dann um die obere Scheibe
    const schlaufe = (Q, r2) => { const w = Math.atan2(Q[1] - A[1], Q[0] - A[0]), q = (m, r, a) => [m[0] + r * Math.cos(a), m[1] + r * Math.sin(a)], lang = Math.hypot(Q[0] - A[0], Q[1] - A[1]), h = Math.PI / 2, st = [[h * r2, u => q(Q, r2, w + h * u)], [lang, u => mischp2(q(Q, r2, w + h), q(A, 52, w + h), u)], [2 * h * 52, u => q(A, 52, w + h + 2 * h * u)], [lang, u => mischp2(q(A, 52, w - h), q(Q, r2, w - h), u)], [h * r2, u => q(Q, r2, w - h + h * u)]], um = st.reduce((s, x) => s + x[0], 0); return Array.from({ length: N }, (_, i) => { let d = i / N * um; for (const [l, fn] of st) { if (d <= l) return fn(l ? d / l : 0); d -= l; } return st[4][1](1); }); }, mischp2 = (a, b, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u)];
    const pend = 3 * Math.sin(f * 0.05), ring = (o, h, b, w) => { const c = Math.cos(w), s = Math.sin(w); return halb(0, h, b).map(([x, y]) => [o[0] + x * c - y * s, o[1] + x * s + y * c]); }, inHand = [(fig.haende[0][0] + fig.haende[1][0]) / 2, (fig.haende[0][1] + fig.haende[1][1]) / 2 - 10];
    let R0 = null; if (f < NIMM) R0 = ring([1050, 560], 150, 30, pend * Math.PI / 180); else if (f < LEGT + 2) { const u = weg(f, NIMM, 6); R0 = ring([mische(1050, inHand[0], u), mische(560, inHand[1], u)], 140, 30, 0.1 * Math.sin(f * 0.3)); } else if (f < AN) { const u = weg(f, LEGT + 2, 7), v = weg(f, AN - 9, 9), Q = [mische(inHand[0], S[0], v), mische(inHand[1], S[1], v) - 60 * Math.sin(Math.PI * v)], z = ring(inHand, 140, 30, 0); R0 = schlaufe(Q, mische(16, 52, v)).map((p, i) => mischp2(z[i], p, u)); }
    if (R0) { const d = linie(...R0) + "Z"; R += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="25" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="15" stroke-linejoin="round"/>`; }
    R += kreis(1050, 560, 7, INK, 2) + strich("M1050,560l12,-10", 5); setze(this.riemen, R); setze(this.fig, fig.svg);
    // Mehl, Teig, Ofen, Brote
    let m = ""; if (u > 14) for (let i = 0; i < 14; i++) { const v = ((f * 0.045 + i / 14) % 1); if (v * 22 < u - 14) m += `<circle cx="${r1(1212 + 96 * v + 9 * (zufall(i) - 0.5))}" cy="${r1(486 + 160 * v * (0.5 + 0.5 * v))}" r="3.6"/>`; } setze(this.mehl, m);
    const back = u > 40, glut = back ? 1 : 0, heb = back ? 3 * Math.abs(Math.sin(f * 0.4)) : 0; setze(this.ofen, vieleck("M1312,806V744Q1385,694 1458,744V806Z", INK, 5) + (back ? [0, 1, 2].map(i => vieleck(`M${1336 + i * 36},806q-12,-24 ${8 + 3 * Math.sin(f * 0.5 + i)},-${40 + r1(8 * Math.sin(f * 0.6 + i * 2))}q18,20 12,40Z`, WEISS, 3.6)).join("") : "") + (back ? [0, 1, 2].map(i => { const v = ((f * 0.02 + i / 3) % 1); return wolke(1453 + 60 * v, 126 - 120 * v, 60 + 70 * v, i % 3); }).join("") : ""));
    const laib = (x, y, k = 1) => am(x, y, vieleck("M-44,0Q-52,-40 0,-44Q52,-40 44,0Z", WEISS, 5) + strich("M-20,-32l10,20M0,-36l10,22M20,-32l8,16", 3.6), ` scale(${r1(k * 100) / 100})`);
    let b = ""; [58, 78, 98].forEach((q, i) => { if (u < q) return; const v = anteil(u, q, 16), z = 1650 + i * 74; b += laib(mische(1440, z, v), mische(770, 740, v) - 330 * v * (1 - v), 0.8 + 0.2 * v); }); setze(this.aufBrett, b);
  }
};

/* ---- 333 Fähre nach Fahrplan ----------------------------------------------------- */
const p35faehre = {
  n: 345,
  baue(svg) {
    svg.innerHTML = blatt0("p35b", "<g></g>"); const w = svg.lastElementChild;
    // Hintergrund: Hügel, drüben das Dorf
    const ferne = (x, y, b) => vieleck(`M${x},${y}V${y - b * 0.55}L${x + b / 2},${y - b}L${x + b},${y - b * 0.55}V${y}Z`, WEISS, 3.5) + strich(`M${x - b * 0.08},${y - b * 0.5}L${x + b / 2},${y - b}L${x + b * 1.08},${y - b * 0.5}`, 3.5) + rechteck(x + b * 0.36, y - b * 0.32, b * 0.28, b * 0.32, INK, 3.5), tanne = (x, y, h) => vieleck(`M${x},${y - h}L${x + h * 0.26},${y - h * 0.12}H${x - h * 0.26}Z`, WEISS, 3.5) + strich(`M${x},${y - h * 0.12}V${y}`, 5);
    // Drüben liegt das Dorf, dahinter runde Hügel
    w.innerHTML = wolke(420, 170, 260) + wolke(1240, 130, 320) + vieleck("M420,740Q560,560 740,596Q900,470 1110,560Q1290,490 1420,590Q1520,560 1620,740Z", "url(#p35bl)", 3.5) + tanne(1330, 580, 84) + tanne(1374, 590, 64) + ferne(1404, 672, 74);
    this.uhr = neu(w, ""); this.faehre = neu(w, ""); this.wasser = neu(w, "");
    neu(w, ufer(-20, 500, 700) + gras(40, 700) + gras(292, 700, 0.8) + kiesel(250, 846) + kiesel(420, 790, 0.8) + kiesel(70, 800, 0.7)); this.halme = neu(w, "");
    neu(w, strich("M1898,700V560", 9) + kreis(1898, 520, 58, WEISS, 5) + strich("M1868,506q14,-18 28,0M1896,540q14,-16 26,0", 3.5) + ufer(1540, 1940, 700) + rechteck(1816, 440, 28, 60, WEISS, 5) + rechteck(1808, 428, 44, 14, WEISS, 5) + vieleck("M1698,700V540H1872V700Z", WEISS, 5) + vieleck("M1672,548L1785,446L1898,548Z", "url(#p35b)", 5) + vieleck("M1764,700V622a24,22 0 0 1 48,0V700Z", INK, 5) + hell("M1802,664v8", 5) + rechteck(1710, 590, 36, 44, PAPIER, 5) + strich("M1728,590v44M1710,612h36", 3.5) + rechteck(1828, 590, 30, 44, PAPIER, 5) + strich("M1828,612h30", 3.5) + strich("M1700,560H1762M1808,560H1870", 3.5) + gras(1660, 700, 0.9) + kiesel(1620, 800, 0.8) + kiesel(1800, 850) + kiesel(1870, 780, 0.7));
    // Fahrplan am Mast: sieben Tage, einer angekreuzt, darunter die Uhr mit schmalem Feld
    neu(w, vieleck("M124,700V250H140V700Z", WEISS, 4.4) + rechteck(14, 180, 236, 70, WEISS, 5) + Array.from({ length: 7 }, (_, i) => rechteck(28 + i * 30.5, 200, 26, 30, i === 1 ? "url(#p35b)" : WEISS, 3.4)).join("") + strich("M63,216l6,7l11,-15", 4.4));
    this.zeiger = neu(w, ""); neu(w, vieleck("M470,700V594H488V700Z", WEISS, 5)); this.schranke = neu(w, "");
    this.steine = neu(w, ""); this.leute = neu(w, ""); this.luft = neu(w, "");
    this.X = [566, 708, 850, 992, 1134, 1276, 1418];
  },
  zeige(f) {
    // Uhr: die Zeiger laufen, das schmale Feld ist längst vorbei
    const C = [132, 340], z = (a, l, d) => strich(`M${C[0]},${C[1]}L${r1(C[0] + l * Math.sin(a))},${r1(C[1] - l * Math.cos(a))}`, d), zt = 3.6 + f * 0.014;
    setze(this.zeiger, kreis(...C, 74, WEISS, 6) + vieleck(`M${C[0]},${C[1]}L${C[0] - 66},${C[1]}A66,66 0 0 1 ${C[0]},${C[1] - 66}Z`, "url(#p35b)", 3) + Array.from({ length: 12 }, (_, i) => strich(`M${r1(C[0] + 62 * Math.sin(i * PI2 / 12))},${r1(C[1] - 62 * Math.cos(i * PI2 / 12))}L${r1(C[0] + 70 * Math.sin(i * PI2 / 12))},${r1(C[1] - 70 * Math.cos(i * PI2 / 12))}`, 4)).join("") + z(zt, 36, 7) + z(zt * 12, 54, 5) + kreis(...C, 6, INK, 1));
    setze(this.schranke, vieleck("M479,610H644V632H479Z", WEISS, 5) + `<path d="M506,632l12,-22h18l-12,22ZM548,632l12,-22h18l-12,22ZM590,632l12,-22h18l-12,22Z" fill="${INK}"/>` + kreis(479, 621, 9, INK, 3.5)); setze(this.halme, schilf(1512, 750, f + 40, 0.9));
    // Die Fähre liegt fest: Rollladen zu, Schiffer nicht da
    const wi = 1.1 * Math.sin(f * 0.07), hy = 4 * Math.sin(f * 0.07 + 1);
    const reling = (a, b) => strich(`M${a},-60V-118H${b}V-60M${a},-90H${b}M${(a + b) / 2},-60V-118`, 5), ring = am(110, -34, `<circle r="19" fill="none" stroke="${WEISS}" stroke-width="13"/><path d="M-26,0h13M13,0h13M0,-26v13M0,13v13" stroke="${INK}" stroke-width="7"/>`);
    setze(this.faehre, am(930, 676 + hy, reling(-316, -206) + reling(206, 316) + vieleck("M96,-276V-352H156V-276Z", INK, 5) + hell("M96,-332H156", 9) + rechteck(88, -366, 76, 16, WEISS, 5) + vieleck("M-190,-60V-250H190V-60Z", WEISS, 5) + vieleck("M-218,-250H218L206,-278H-206Z", "url(#p35b)", 5) + rechteck(-162, -222, 204, 126, WEISS, 5) + strich([1, 2, 3, 4].map(i => `M-162,${-222 + i * 25}H42`).join(""), 3.5) + rechteck(-74, -118, 28, 26, INK, 5) + strich("M-69,-118v-8a9,9 0 0 1 18,0v8", 5) + rechteck(80, -210, 78, 150, WEISS, 5) + rechteck(96, -192, 46, 44, INK, 3.5) + kreis(144, -122, 5, INK, 2) + vieleck("M-340,-60H344L296,64H-296Z", INK, 5) + hell("M-330,-44H331M-322,-22H76M146,-22H322") + ring + [-250, -170, -90, -10].map(x => `<circle cx="${x}" cy="6" r="11" fill="${WEISS}"/>`).join(""), ` rotate(${r1(wi)})`) + strich(seil([480, 690], [606, 632 + hy], 26), 5));
    setze(this.wasser, wasser("p35b", f, 716, { x0: 500, x1: 1540, a: 8, l: 120, v: 0.7, unten: 900, kante: true }));
    // Trittsteine: Wurf, Platsch, Sprung. Die mit dem Dutt trägt den Stapel, legt Stein für Stein und springt hinterher
    const T0 = 84, D = 26, X = this.X, start = 430, N = X.length, g = 2, stein = (x, y, gr, mehr = "") => am(x, y, vieleck("M-40,0L-34,-17H34L40,0L32,12H-32Z", "url(#p35b)", 5) + vieleck("M-40,0L-34,-17H34L40,0L22,5H-24Z", gr ? GRUEN : WEISS, 5), mehr), HOCH = 56;
    const plan = [[12, 9, { arme: [{ winkel: [50, 100], hand: "faust" }, {}], kopf: { neig: 8 }, brauen: "skeptisch", mund: "schief" }], [36, 9, { arme: [{}, { winkel: [150, 10], hand: "zeigen" }], kopf: { neig: 0 }, ...GROSS, mund: "lachen" }], [HOCH - 8, 10, { ...M.beuge(1, 0.62), arme: [{ zu: [470, 660], hand: "offen" }, { zu: [466, 664], hand: "offen" }], blick: 90, mund: "gepresst" }], [HOCH + 3, 13, { kopf: { neig: 0 }, kruemme: 0, lehne: -4, huefte: [0, 0], arme: [{ winkel: [34, 62], hand: "offen" }, { winkel: [38, 58], hand: "offen" }] }]];
    const trag = [{ winkel: [34, 62], hand: "offen" }, { winkel: [38, 58], hand: "offen" }], wurf = [{ winkel: [34, 62], hand: "offen" }, { winkel: [88, 8], hand: "offen" }];
    for (let i = 0; i <= N; i++) { const ab = T0 + i * D; if (i < N) plan.push([ab - 5, 5, { arme: wurf, lehne: 4 }], [ab + 2, 5, { arme: i === N - 1 ? [{}, {}] : trag, lehne: -3 }]); plan.push([ab + (i < N ? 5 : -8), "spring", i < N ? X[i] : 1602, { n: 17, hoch: 13, y: i < N ? 703 : 700, arme: i < N - 1 ? trag : undefined }]); }
    const ENDE = T0 + N * D + 10; plan.push([ENDE + 2, 10, { blick: 315, lehne: 0, mund: "lachen", augen: "froh", arme: [{ winkel: [-6, 16] }, { winkel: [-6, 16] }] }]); if (f > ENDE + 12) plan.push([ENDE + 12, 8, { arme: [{ winkel: [140 + 14 * Math.sin((f - ENDE) * 0.35), 18], hand: "offen" }, { winkel: [-6, 16] }] }]);
    const L = M.stelle({ ...spiel(f, { x: start, y: 700, g, blick: 90, wer: "dutt", saat: 1 }, plan) }), mitte = [(L.haende[0][0] + L.haende[1][0]) / 2, (L.haende[0][1] + L.haende[1][1]) / 2]; let s = "", l = "", last = "";
    const weg_ = Math.max(0, Math.min(N, Math.floor((f - T0) / D) + 1)); for (let i = 0; i < N; i++) {
      const ab = T0 + i * D, u = anteil(f, ab, 9), gr = i === N - 1 && f > ab + 12; if (f < ab) continue;
      const von = i ? X[i - 1] : start, x = mische(von + 78, X[i], u), y = mische(606, 716, u * u) - 26 * Math.sin(Math.PI * u), sink = u >= 1 ? 8 * Math.exp(-(f - ab - 9) / 5) * Math.cos((f - ab - 9) * 0.8) : 0, tritt = f >= ab + 17 && f < ab + 34 ? 7 * Math.exp(-(f - ab - 17) / 5) : 0; s += stein(x, y + sink + tritt, gr); if (u >= 1) l += spritzer(X[i], 712, (f - ab - 9) / 18, 0.7);
    }
    setze(this.steine, s); setze(this.luft, l); const hebt = f < HOCH ? 0 : weg(f, HOCH, 4);
    for (let i = 0; i < N - weg_; i++) { const ruhe = [504 - 34, 700 - 12 - i * 18], hand = [mitte[0] + 30, mitte[1] - 12 - i * 18]; last += stein(mische(ruhe[0], hand[0], hebt), mische(ruhe[1], hand[1], hebt)); }
    // Der Zweite wartet, staunt und nimmt denselben Weg; der Dritte bleibt sitzen
    const F = T0 + 14 + 4 * D, p2 = [[20, 9, { arme: [{ winkel: [50, 100], hand: "faust" }, {}], kopf: { neig: 8 } }], [46, 10, { arme: [{}, {}], kopf: { neig: 12 }, augen: "zu", mund: "welle" }], [T0 + 6, 9, { ...STAUNT, kopf: { neig: 0 }, arme: [{ winkel: [30, 96], hand: "offen" }, { winkel: [36, 96], hand: "offen" }] }], [F - 44, 8, { arme: [{}, {}], ...GROSS, mund: "lachen" }], [F - 36, "geh", 430, { takt: 11 }]]; for (let i = 0; i < 4; i++) p2.push([F + i * D, "spring", X[i], { n: 18, hoch: 13, y: 703 }]);
    const z2 = M.zeichne(spiel(f, { x: 310, y: 700, g, blick: 90, wer: "bommel", saat: 2, mund: "gerade" }, p2)), an = weg(f, T0 + 12, 12), sitz = { x: 196, y: 700, g, blick: 90, wer: "hut", sitz: [192, 652], beine: [{ fuss: [232, 700] }, { fuss: [228, 694] }], lid: M.lid(f, 4) };
    const z3 = M.zeichne({ ...sitz, ...folge(f, [[0, 1, { arme: [{ winkel: [36, 118], hand: "faust" }, { zu: [226, 640] }], mund: "schief", kopf: { neig: 6 }, lehne: 6 }], [T0 + 12, 12, { arme: [{ winkel: [24, 40] }, { zu: [226, 640] }], ...STAUNT, kopf: { neig: 0 }, lehne: 0 }]]) });
    setze(this.leute, rechteck(144, 640, 88, 60, WEISS, 5) + strich("M172,640v-12h32v12M158,640v60M218,640v60", 5) + z3 + z2 + (f < HOCH ? last + L.svg : M.zeichne({ ...spiel(f, { x: start, y: 700, g, blick: 90, wer: "dutt", saat: 1 }, plan), ding: last })));
  }
};

/* ---- 361 Goldwäsche ------------------------------------------------------------- */
const p35goldwaesche = {
  n: 255, varianten: { korn: "Ein Korn bleibt", fuenf: "Kiesel mit Fragezeichen, fünf Körner bleiben", "zu-zweit": "Fünf Körner, jemand zieht mit leerer Pfanne weiter" },
  baue(svg, v) {
    this.fuenf = v === "fuenf" || v === "zu-zweit"; this.zweit = v === "zu-zweit";
    svg.innerHTML = blatt0("p35c", "<g></g>"); const w = this.w = svg.lastElementChild;
    let k = ""; for (let i = 0; i < 26; i++) { const x = -260 + i * 100 + 40 * zufall(i), g = 16 + 22 * zufall(i + 4); k += vieleck(`M${r1(x - g)},566q${r1(g * 0.1)},${r1(-g)} ${r1(g)},${r1(-g)}t${r1(g)},${r1(g)}Z`, i % 3 ? WEISS : "url(#p35c)", 4); }
    const berg = (x, y, b, h) => vieleck(`M${x - b},${y}L${x - b * 0.35},${y - h * 0.62}L${x - b * 0.2},${y - h * 0.56}L${x},${y - h}L${x + b * 0.28},${y - h * 0.6}L${x + b * 0.4},${y - h * 0.64}L${x + b},${y}Z`, WEISS, 5) + strich(`M${x},${y - h}L${x + b * 0.08},${y - h * 0.7}L${x - b * 0.04},${y - h * 0.5}L${x + b * 0.1},${y - h * 0.24}M${x + b * 0.42},${y - h * 0.4}L${x + b * 0.36},${y - h * 0.2}`, 3.4);
    w.innerHTML = berg(240, 560, 460, 380) + berg(1660, 560, 520, 460) + berg(1130, 560, 330, 230) + k;
    this.fern = neu(w, ""); if (this.zweit) this.andere = neu(w, ""); this.fig = neu(w, ""); this.nah = neu(w, ""); this.pfanne = neu(w, "");
    this.St = Array.from({ length: 13 }, (_, i) => ({ g: 18 + 10 * zufall(i * 3), a: i * 2.4, r: 0.2 + 0.72 * ((i * 0.618) % 1), ab: 34 + i * 9.6 + (i > 10 ? (i - 10) * 6 : 0), s: i % 2 ? 1 : -1 })); this.St[12].r = 0.04; this.St[12].ab = 172;
    if (this.fuenf) this.St.forEach(k => { k.g *= 1.32; });
  },
  zeige(f) {
    // Zu zweit beginnt es, wo die andere Fassung endet: Die fünf Körner liegen schon da
    const bild = f; if (this.zweit) f = 215 + f % 1 + Math.min(f, 39);
    // Ruhiger Zug auf die Pfanne
    const zoom = this.zweit ? 1.14 : mische(1.14, 1.6, weg(f, 150, 60)), Y = 850, X = 960; this.w.setAttribute("transform", `translate(${r1(X - X * zoom)} ${r1(mische(-30, 640 - 640 * 1.6, (zoom - 1.14) / 0.46))}) scale(${r1(zoom * 1000) / 1000})`);
    // Wiegen: links, rechts, im Takt der Kiesel
    const ruhig = 180, takt = 19.2, q = f < 24 ? 0 : Math.sin((f - 24) / takt * Math.PI) * (1 - anteil(f, ruhig - 12, 12)), g = 5, rx = 160, ry = 60;
    const w = q * 0.17, M_ = [X - 14 * q, 716 + 5 * Math.abs(q)], c = Math.cos(w), s = Math.sin(w), P = (x, y) => [M_[0] + x * c - y * s, M_[1] + x * s + y * c], L = P(-rx + 4, 4), R = P(rx - 4, 4);
    const mien = folge(f, [[0, 1, { mund: "ruhig", seh: [0, 0.8] }], [24, 10, { mund: "gepresst", seh: [0, 0.8] }], [ruhig, 9, { ...STAUNT, seh: [0, 0.7], kopf: { neig: 0, dy: 1 } }], [ruhig + 26, 9, { ...FROH, seh: [0, 0], kopf: { neig: 0, dy: -0.6 } }]]);
    setze(this.fern, wasser("p35c", f, 556, { x0: -500, x1: 2400, a: 6, l: 90, v: 2.4, unten: 1300 }));
    setze(this.nah, wasser("p35c", f + 40, 730, { x0: -500, x1: 2400, a: 10, l: 150, v: 3, unten: 1300 }) + strich(`M${X - 130},752q130,26 260,0M${X - 160},${r1(778 + 4 * Math.sin(f * 0.2))}q160,30 320,0`, 4));
    // Pfanne: außen, Mulde, Riffeln
    let t = "", drueber = ""; const kern = (x, y, g, n) => am(x, y, vieleck(`M${r1(-g)},${r1(g * 0.12)}Q${r1(-g * 0.9)},${r1(-g * 0.7)} ${r1(-g * 0.1)},${r1(-g * 0.72)}T${r1(g)},${r1(-g * 0.05)}Q${r1(g * 0.8)},${r1(g * 0.6)} ${r1(g * 0.05)},${r1(g * 0.58)}T${r1(-g)},${r1(g * 0.12)}Z`, n % 3 === 0 && !this.fuenf ? "url(#p35c)" : WEISS, 4.4) + (this.fuenf ? `<text x="0" y="${r1(g * 0.36)}" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="${r1(Math.max(g * 1.15, 28))}">?</text>` : ""));
    const lage = []; this.St.forEach((k, n) => {
      const dr = f < 24 ? 0 : (Math.min(f, 176) - 24) * 0.055, a = k.a + dr * (1.2 - k.r * 0.4), x0 = 126 * k.r * Math.cos(a) + (f >= 24 ? 26 * -q * (1 - k.r) : 0), y0 = 40 * k.r * Math.sin(a); if (f < k.ab) { lage.push([y0, kern(...P(x0, y0 - 4), k.g, n)]); return; }
      const u = (f - k.ab) / 15, von = P(x0, y0), nach = [X + k.s * (300 + 70 * zufall(n + 9)), 770 + 30 * zufall(n)]; if (u < 1) { const rand = P(k.s * rx, -10), x = mische(von[0], nach[0], u), y = mische(von[1], nach[1], u) - 340 * u * (1 - u) * (1 - 0.3 * u); drueber += am(x, y, kern(0, 0, k.g, n), ` rotate(${r1(u * 200 * k.s)})`); } else drueber += spritzer(nach[0], nach[1], (u - 1) * 15 / 18, 0.8) + (u < 3 ? `<ellipse cx="${r1(nach[0])}" cy="${r1(nach[1] + 4)}" rx="${r1(30 + (u - 1) * 50)}" ry="${r1(8 + (u - 1) * 12)}" fill="none" stroke="${INK}" stroke-width="3.5"/>` : "");
    });
    lage.sort((a, b) => a[0] - b[0]); const korn = f >= 176 ? P(0, 6) : null, winkel = r1(w * 180 / Math.PI);
    t = am(...M_, `<path d="M${-rx},0Q${-rx * 0.8},${ry * 1.9} 0,${ry * 1.95}T${rx},0Z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${-rx * 0.74},${ry * 1.12}Q${-rx * 0.5},${ry * 1.62} 0,${ry * 1.66}" fill="none" stroke="${WEISS}" stroke-width="3.5" stroke-linecap="round"/><ellipse rx="${rx}" ry="${ry}" fill="${INK}" stroke="${INK}" stroke-width="5"/><ellipse rx="${rx - 14}" ry="${ry - 9}" fill="url(#p35cl)" stroke="${INK}" stroke-width="3.5"/><ellipse cy="5" rx="96" ry="31" fill="none" stroke="${INK}" stroke-width="3.5"/>`, ` rotate(${winkel})`);
    if (this.fuenf && f >= 176) t += this.koerner(f, P);
    else if (korn) { const u = weg(f, 178, 12), g = 13 + 4 * u; t += am(korn[0], korn[1], vieleck(`M${-g},4L${-g * 0.5},${-g * 0.9}L${g * 0.5},${-g}L${g},0L${g * 0.4},${g * 0.8}L${-g * 0.6},${g * 0.7}Z`, GRUEN, 4)); const pu = 0.82 + 0.18 * Math.sin(f * 0.35); if (f > 184) t += strahlen(korn[0], korn[1], 27, 27 + 34 * weg(f, 184, 10) * pu, 9, 1, 4.6, -PI2 / 2 - 0.25, 0.25); }
    // Der Goldwäscher steht im Wasser, beide Hände am Rand der Pfanne
    const figur = M.stelle({ x: X, y: 850, g, blick: 0, wer: this.fuenf ? "mittelscheitel" : "stroh", lehne: 5 * q, lid: M.lid(f, 2), ...mien, arme: [{ zu: L, hand: "faust", lage: "vorn" }, { zu: R, hand: "faust", lage: "vorn" }], ding: "@@" }), [vor, haendeV] = figur.svg.split("@@");
    if (this.zweit) this.zieht(bild);
    setze(this.fig, vor); setze(this.pfanne, t + lage.map(a => a[1]).join("") + haendeV + drueber);
  },
  /* Fünf Körner nebeneinander in der Mulde, eines nach dem anderen beginnt zu glänzen */
  koerner(f, P) {
    let t = ""; [[-62, 4], [-30, -14], [2, 10], [36, -12], [66, 6]].forEach(([x, y], i) => { const [a, b] = P(x, y + 4), g = 11 + 3 * weg(f, 178 + 3 * i, 10), pu = 0.8 + 0.2 * Math.sin(f * 0.35 + i * 1.3); t += am(a, b, vieleck(`M${-g},4L${-g * 0.5},${-g * 0.9}L${g * 0.5},${-g}L${g},0L${g * 0.4},${g * 0.8}L${-g * 0.6},${g * 0.7}Z`, GRUEN, 4), ` rotate(${i * 47})`); const s = weg(f, 186 + 5 * i, 8); if (s > 0) t += strahlen(a, b, 20, 20 + 17 * s * pu, 5, 1, 3.6, -Math.PI + 0.35, -0.35); });
    return t;
  },
  /* Die zweite Person watet mit leerer Pfanne weiter den Bach hinauf und hält dort an */
  zieht(f) {
    const g = 3.1, von = 1240, bis = 1530, y = 712, p = spiel(f, { x: von, y, g, blick: 90, wer: "brille", saat: 5, mund: "ruhig", seh: [0.4, 0.7] }, [[8, 9, { blick: 90 }], [44, "geh", bis, { takt: 12, schritt: 17, arme: [{ winkel: [44, 62], hand: "faust" }, { winkel: [44, 62], hand: "faust" }] }], [150, 12, { kopf: { neig: 9 }, seh: [0.3, 0.9] }]]);
    p.arme = [{ winkel: [44, 62], hand: "faust", lage: "vorn" }, { winkel: [44, 62], hand: "faust" }]; const h = M.stelle(p).haende, m = [(h[0][0] + h[1][0]) / 2 + 26, (h[0][1] + h[1][1]) / 2 + 2];
    const pf = am(...m, `<path d="M-82,0Q-66,58 0,60T82,0Z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><ellipse rx="82" ry="19" fill="${INK}" stroke="${INK}" stroke-width="4"/><ellipse rx="70" ry="13" fill="url(#p35cl)" stroke="${INK}" stroke-width="3"/>`);
    p.ding = pf; const x = p.x;
    setze(this.andere, M.zeichne(p) + wasser("p35c", f, 648, { x0: x - 150, x1: x + 150, a: 0, l: 90, v: 2.4, unten: 736 }) + strich(`M${r1(x - 92)},652q92,20 184,0M${r1(x - 128)},${r1(672 + 3 * Math.sin(f * 0.2))}q128,24 256,0`, 3.5));
  }
};

/* ---- 367 Leuchtturm -------------------------------------------------------------- */
const p35leuchtturm = {
  n: 255,
  baue(svg) {
    svg.innerHTML = `<defs><pattern id="p35dn" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><circle cx="4" cy="4" r="2.5"/></pattern><pattern id="p35dm" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><circle cx="4" cy="4" r="1.9"/></pattern></defs>` + blatt0("p35d", "<g></g>"); const w = svg.lastElementChild;
    let st = ""; for (let i = 0; i < 26; i++) st += am(60 + 1800 * zufall(i), 40 + 330 * zufall(i + 50), `<path d="M0,-9L2.5,-2.5L9,0L2.5,2.5L0,9L-2.5,2.5L-9,0L-2.5,-2.5Z" fill="${WEISS}"/>`);
    w.innerHTML = `<rect x="-20" y="-20" width="1960" height="560" fill="url(#p35dn)"/>${st}`;
    this.schein = neu(w, ""); this.see = neu(w, ""); this.spiegel = neu(w, ""); this.boote = neu(w, "");
    neu(w, vieleck("M1310,800L1370,690L1420,700L1460,612L1530,600L1680,596L1740,650L1800,640L1860,730L1940,740V1100H1290Z", WEISS, 6) + strich("M1420,700L1450,760L1420,810M1540,640L1590,700L1560,780M1740,650L1720,730L1770,790M1380,860h60M1600,880h80", 4));
    neu(w, vieleck("M1492,606L1522,262H1638L1668,606Z", WEISS, 6) + vieleck("M1513,366L1521,276H1639L1647,366ZM1498,536L1506,450H1654L1662,536Z", "url(#p35d)", 5) + vieleck("M1562,606V540a18,18 0 0 1 36,0V606Z", INK, 3) + rechteck(1566, 390, 28, 40, PAPIER, 4) + vieleck("M1400,262H1812V280H1400Z", WEISS, 5) + strich("M1410,262V206M1802,262V206M1400,206H1510M1760,206H1812M1460,262V206M1768,262V206", 5));
    this.lampe = neu(w, ""); this.wart = neu(w, "");
    // Boote: [x, y, Maß, Spiel, Phase, Ziel, Art]
    this.B = [[330, 640, 0.86, 120, 0.4, 700, "segel"], [800, 610, 0.72, 130, 3.4, 1010, "segel"], [560, 760, 1.15, 150, 2.2, 850, "ruder"], [1050, 730, 1.02, 120, 5.2, 1190, "ruder"], [310, 890, 1.3, 70, 4.1, 470, "segel"]];
  },
  zeige(f) {
    let neuK = ""; const AN = 112, an = f >= AN + 2 && f !== AN + 5 && f !== AN + 6, u = weg(f, AN + 7, 20), Lx = 1580, Ly = 196, hin = 2.63 + 0.05 * Math.sin((f - AN) * 0.045), auf = 0.03 + 0.27 * u;
    const p = a => [Lx + 2600 * Math.cos(a), Ly + 2600 * Math.sin(a)]; setze(this.schein, f > AN + 6 ? `<clipPath id="p35dh"><rect x="-20" y="-20" width="1960" height="560"/></clipPath><g clip-path="url(#p35dh)">${flaeche([[Lx, Ly], p(hin - auf), p(hin + auf)], PAPIER, 4)}</g>` : "");
    setze(this.see, wasser("p35d", f, 540, { a: 8, l: 130, v: 1.1, tinte: 1.35 }));
    // Der Schein liegt auch auf dem Wasser
    setze(this.spiegel, f > AN + 6 ? `<clipPath id="p35ds"><rect x="-20" y="546" width="1960" height="560"/></clipPath><g clip-path="url(#p35ds)">${flaeche([[Lx, Ly], p(hin - auf), p(hin + auf)], PAPIER, 4)}${strich([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `M${r1(120 + i * 138 + 20 * Math.sin(f * 0.05 + i))},${620 + (i * 53) % 210}q18,-8 36,0t36,0`).join(""), 3.6)}</g>` : "");
    let b = ""; [...this.B].map((q, i) => [q, i]).sort((a, b) => a[0][1] - b[0][1]).forEach(([[x, y, s, sp, ph, ziel, art], i]) => {
      const w = 0.052, T = AN + 18 + i * 5, ort = t => x + sp * Math.sin(t * w + ph) + 26 * Math.sin(t * w * 2.3 + ph * 2), t = Math.min(f, T), rt = k => Math.max(-1, Math.min(1, 6 * Math.cos(k * w + ph))), v = anteil(f, T, 70), e = v * v * (3 - 2 * v);
      const xx = mische(ort(t), ziel, e), r0 = rt(t), rr = mische(r0, 1, weg(f, T - 4, 16)), hy = 6 * Math.sin(f * 0.11 + i * 2), kipp = 4 * Math.sin(f * 0.09 + i) + (v > 0 && v < 1 ? -3 : 0); let in_;
      const sx = Math.abs(rr) < 0.3 ? 0.3 * (rr < 0 ? -1 : 1) : rr;
      if (art === "segel") in_ = strich("M0,-30V-230", 7) + vieleck(`M8,-222Q${r1(90 + 14 * Math.sin(f * 0.12 + i))},-130 96,-64H8Z`, WEISS, 5) + vieleck("M-8,-200Q-54,-120 -66,-64H-8Z", "url(#p35d)", 5) + rumpf(200, 38, INK);
      else {
        // Paddler: sitzt im Boot, eine Hand am Knauf, eine am Schaft; das Blatt taucht ein und zieht nach hinten
        const froh = weg(f, T + 8, 8), p = (f * 0.09 + i * 0.37) % 1, sucht = weg(f % 64, 4, 8) * (1 - weg(f % 64, 24, 8)) * (f < T ? 1 : 0), zug = p < 0.55 ? 1 - 2 * M.weich(p / 0.55) : -1 + 2 * M.weich((p - 0.55) / 0.45), hebt = p < 0.55 ? 0 : 12 * Math.sin(Math.PI * (p - 0.55) / 0.45), wi = (6 - 20 * zug * (1 - sucht)) * Math.PI / 180, K = [46 + 14 * zug * (1 - sucht), -92 - hebt], at = d => [K[0] + d * Math.sin(wi), K[1] + d * Math.cos(wi)];
        const pad = strich(linie(at(0), at(100)), 15) + strich(linie(at(0), at(100)), 6, WEISS) + strich(linie(at(-7), at(2)), 15) + vieleck(linie(...[[-11, 92], [11, 92], [13, 146], [-13, 146]].map(([q, d]) => [at(d)[0] + q * Math.cos(wi), at(d)[1] - q * Math.sin(wi)])) + "Z", WEISS, 5), [leib, vorn] = M.zeichne({ x: 0, y: 4, g: 1.35, strich: 5, blick: 90, wer: "bommel", sitz: [-6, -14], beine: [{ fuss: [36, 4] }, { fuss: [36, 0] }], lehne: 5 + 6 * zug * (1 - sucht), kopf: { neig: -6 * sucht }, ...(froh > 0.5 ? FROH : sucht > 0.5 ? { ...GROSS, mund: "klein" } : { mund: "gerade" }), arme: [{ zu: at(38), hand: "faust", haelt: true }, { zu: at(2), hand: "faust", lage: "vorn" }], ding: "@@" }).split("@@");
        // Das Ruder liegt vor der Bordwand, die Hände darüber
        in_ = leib + rumpf(230, 40) + pad + vorn + strich(`M${r1(at(130)[0] - 22)},${r1(16)}q11,-7 22,0t22,0`, 3.5);
      }
      b += am(xx, y + hy, `<g transform="scale(${r1(s * sx * 100) / 100} ${s}) rotate(${r1(kipp)})">${in_}</g>` + strich(`M${r1(-120 * s)},${r1(24 * s)}q${r1(30 * s)},-9 ${r1(60 * s)},0t${r1(60 * s)},0t${r1(60 * s)},0t${r1(60 * s)},0`, 4.4) + (v > 0.05 && v < 0.95 ? strich(`M${r1(-140 * s)},${r1(8 * s)}h${r1(-50 * s)}M${r1(-150 * s)},${r1(22 * s)}h${r1(-80 * s)}`, 4) : ""));
    }); setze(this.boote, b);
    // Laternenraum und Lampe
    setze(this.lampe, rechteck(1520, 130, 120, 132, f > AN + 6 ? PAPIER : WEISS, 6) + vieleck("M1504,130L1580,72L1656,130Z", "url(#p35d)", 5) + strich("M1580,72V44", 6) + kreis(Lx, Ly, 31, an ? GRUEN : WEISS, 6) + strich(`M${Lx},${Ly + 31}V262`, 8) + strich("M1546,130V262M1614,130V262", 3.4) + (f > AN + 6 ? strahlen(Lx, Ly, 74, 74 + 40 * u * (0.9 + 0.1 * Math.sin(f * 0.3)), 9, 1, 5, 3.4, 6.0) : ""));
    // Der Wärter steht mit beiden Füßen auf der Plattform, zieht an der Kette, das Licht geht an
    const zug = 16 * anteil(f, AN - 6, 6) * (1 - weg(f, AN + 12, 8)), G = [1676, 176 + zug]; neuK = strich(`M1656,130H1676V${r1(G[1])}`, 3.5) + kreis(G[0], G[1] + 7, 7, WEISS, 5);
    const w0 = { x: 1716, y: 262, g: 1.35, blick: 270, wer: "bart", lid: M.lid(f, 1) }, griff = { zu: [G[0] + 2, G[1] + 6], hand: "faust" };
    let h = folge(f, [[0, 1, { arme: [{}, {}], kopf: { neig: 0 } }], [30, 12, { arme: [{}, {}], kopf: { neig: 12 }, lehne: 4 }], [66, 12, { arme: [{}, {}], kopf: { neig: 0 }, ...GROSS, mund: "klein", lehne: 0 }], [AN - 28, 14, { arme: [griff, {}], mund: "gepresst" }], [AN + 10, 12, { arme: [{}, {}], ...FROH }]]); if (f > AN + 24) h = M.misch(h, { ...h, ...M.freude(f, { blick: 270 }) }, weg(f, AN + 24, 12) * (1 - weg(f, AN + 90, 14)));
    setze(this.wart, neuK + M.zeichne({ ...w0, ...h }));
  }
};

/* ---- 848 bis 850: dieselbe Nacht in drei Teilen --------------------------------
   Boot um (0, 0) an der Wasserlinie: art segel oder ruder; ruht: das Ruder liegt still, die Person sieht sich um */
function nachtboot(f, i, { x, y, s, art, r = 1, wer = "bommel", miene = {}, ruht = 0, neig = 0 }) {
  const hy = 6 * Math.sin(f * 0.11 + i * 2), kipp = 4 * Math.sin(f * 0.09 + i), sx = Math.abs(r) < 0.3 ? 0.3 * (r < 0 ? -1 : 1) : r; let t;
  if (art === "segel") t = strich("M0,-30V-230", 7) + vieleck(`M8,-222Q${r1(90 + 14 * Math.sin(f * 0.12 + i))},-130 96,-64H8Z`, WEISS, 5) + vieleck("M-8,-200Q-54,-120 -66,-64H-8Z", "url(#p35d)", 5) + rumpf(200, 38, INK);
  else {
    const p = (f * 0.09 + i * 0.37) % 1, m = 1 - ruht, zug = (p < 0.55 ? 1 - 2 * M.weich(p / 0.55) : -1 + 2 * M.weich((p - 0.55) / 0.45)) * m, hebt = p < 0.55 ? 0 : 12 * Math.sin(Math.PI * (p - 0.55) / 0.45) * m, wi = (6 - 20 * zug) * Math.PI / 180, K = [46 + 14 * zug, -92 - hebt], at = d => [K[0] + d * Math.sin(wi), K[1] + d * Math.cos(wi)];
    const pad = strich(linie(at(0), at(100)), 15) + strich(linie(at(0), at(100)), 6, WEISS) + strich(linie(at(-7), at(2)), 15) + vieleck(linie(...[[-11, 92], [11, 92], [13, 146], [-13, 146]].map(([q, d]) => [at(d)[0] + q * Math.cos(wi), at(d)[1] - q * Math.sin(wi)])) + "Z", WEISS, 5);
    const [leib, vorn] = M.zeichne({ x: 0, y: 4, g: 1.35, strich: 5, blick: 90, wer, sitz: [-6, -14], beine: [{ fuss: [36, 4] }, { fuss: [36, 0] }], lehne: 5 + 6 * zug, kopf: { neig }, mund: "gerade", ...miene, arme: [{ zu: at(38), hand: "faust", haelt: true }, { zu: at(2), hand: "faust", lage: "vorn" }], ding: "@@" }).split("@@");
    t = leib + rumpf(230, 40) + pad + vorn + strich(`M${r1(at(130)[0] - 22)},16q11,-7 22,0t22,0`, 3.5);
  }
  return am(x, y + hy, `<g transform="scale(${r1(s * sx * 100) / 100} ${s}) rotate(${r1(kipp)})">${t}</g>` + strich(`M${r1(-120 * s)},${r1(24 * s)}q${r1(30 * s)},-9 ${r1(60 * s)},0t${r1(60 * s)},0t${r1(60 * s)},0t${r1(60 * s)},0`, 4.4));
}
/* Lichtkegel über Himmel und Wasser: Winkel w, halbe Öffnung auf, Wasserlinie y */
function nachtlicht(id, Lx, Ly, w, auf, y, f) {
  const p = a => [Lx + 2600 * Math.cos(a), Ly + 2600 * Math.sin(a)], k = flaeche([[Lx, Ly], p(w - auf), p(w + auf)], PAPIER, 4), teil = (n, y0, h, t) => `<clipPath id="${id}${n}"><rect x="-20" y="${y0}" width="1960" height="${h}"/></clipPath><g clip-path="url(#${id}${n})">${t}</g>`;
  const glanz = strich([0, 1, 2, 3, 4, 5, 6, 7].map(i => { const d = 560 + i * 170, a = w + (((i * 53) % 100) / 100 - .5) * 1.4 * auf, q = [Lx + d * Math.cos(a), Ly + d * Math.sin(a)]; return q[1] > y + 30 ? `M${r1(q[0] - 36 + 14 * Math.sin(f * 0.05 + i))},${r1(q[1])}q18,-8 36,0t36,0` : ""; }).join(""), 3.6);
  return [teil("h", -20, y + 20, k), teil("s", y + 6, 700, k + glanz)];
}
const nachtlampe = (f, an) => rechteck(1520, 130, 120, 132, an ? PAPIER : WEISS, 6) + vieleck("M1504,130L1580,72L1656,130Z", "url(#p35d)", 5) + strich("M1580,72V44", 6) + kreis(1580, 196, 31, an ? GRUEN : WEISS, 6) + strich("M1580,227V262", 8) + strich("M1546,130V262M1614,130V262", 3.4) + (an ? strahlen(1580, 196, 74, 74 + 40 * (0.9 + 0.1 * Math.sin(f * 0.3)), 9, 1, 5, 3.4, 6.0) : "");

/* ---- 848 Boote im Dunkeln: Das Licht ist aus, drei Boote treiben heran ---- */
const p35dunkel = {
  n: 200,
  baue(svg) { p35leuchtturm.baue.call(this, svg); },
  zeige(f) {
    setze(this.see, wasser("p35d", f, 540, { a: 8, l: 130, v: 1.1, tinte: 1.35 })); setze(this.lampe, nachtlampe(f, false));
    const kommt = (ab, n) => { const t = anteil(f, ab, n); return 1 - (1 - t) ** 2; }, a = kommt(18, 120), b = kommt(44, 110), c = kommt(64, 104), sieht = sanft(f, 40, 12) - sanft(f, 78, 12), merkt = sanft(f, 104, 10);
    // Die Person im Boot vorn wartet; sie hebt den Kopf, dann bemerkt sie die anderen
    const S = { x: 930 + 14 * Math.sin(f * .04), y: 880, s: 1.5, art: "ruder", wer: "halboffen", ruht: 1, neig: mische(3, -9, sieht) - 3 * merkt, miene: merkt > .5 ? { ...GROSS, mund: "klein" } : sieht > .5 ? { mund: "gerade", seh: [.6, -.7] } : { mund: "gerade", seh: [.5, .3], brauen: "sorge" } };
    setze(this.boote, nachtboot(f, 1, { x: mische(1460, 1090, c), y: 622, s: .74, art: "segel", r: -1 }) + nachtboot(f, 2, { x: mische(-220, 300, a), y: 668, s: .95, art: "segel" }) + nachtboot(f, 3, { x: mische(-240, 430, b), y: 868, s: 1.2, art: "ruder", wer: "bommel", ruht: 1, neig: -4, miene: GROSS }) + nachtboot(f, 4, S));
  }
};

/* ---- 849 Treppe im Leuchtturm: hinauf, Hebel um, Licht an, alle drehen bei ---- */
const p35treppe = {
  n: 250, T: [1600, 914, 40, 26],
  baue(svg) {
    svg.innerHTML = `<defs><pattern id="p35dn" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><circle cx="4" cy="4" r="2.5"/></pattern></defs>` + blatt0("p35d", "<g></g>"); const w = svg.lastElementChild;
    let st = ""; for (let i = 0; i < 22; i++) st += am(50 + 1100 * zufall(i), 40 + 420 * zufall(i + 50), `<path d="M0,-9L2.5,-2.5L9,0L2.5,2.5L0,9L-2.5,2.5L-9,0L-2.5,-2.5Z" fill="${WEISS}"/>`);
    w.innerHTML = `<rect x="-20" y="-20" width="1960" height="700" fill="url(#p35dn)"/>${st}`;
    this.schein = neu(w, ""); this.see = neu(w, ""); this.spiegel = neu(w, ""); this.boote = neu(w, "");
    neu(w, vieleck("M960,1100L1010,980L1080,960L1130,916H1830L1880,960L1940,950V1100Z", WEISS, 6) + strich("M1040,1010l40,50M1850,980l20,50", 4));
    // Turm im Schnitt: Wände mit Raster, innen offen; zwei Treppenläufe, oben der Lampenraum
    let t = vieleck("M1160,930L1196,496H1744L1780,930Z", "url(#p35d)", 6) + vieleck("M1192,930L1226,514H1714L1748,930Z", PAPIER, 5) + rechteck(1204, 268, 532, 230, WEISS, 6) + vieleck("M1176,268L1470,150L1764,268Z", "url(#p35d)", 6) + strich("M1470,150V112", 6);
    const [x0, y0, dx, dy] = this.T, lauf = (xa, ya, r) => { let d = `M${xa},${ya}`; for (let i = 0; i < 8; i++) d += `v${-dy}h${r * dx}`; const xe = xa + r * 8 * dx, ye = ya - 8 * dy; return vieleck(d + `v22L${xa + r * 6},${ya}Z`, WEISS, 5); };
    t += lauf(x0 - 20, y0, -1) + rechteck(1206, y0 - 8 * dy, 74, 18, WEISS, 5) + lauf(1280, y0 - 8 * dy, 1) + rechteck(1196, 498, 222, 20, WEISS, 5) + rechteck(1600, 498, 148, 20, WEISS, 5);
    t += rechteck(1150, 914, 640, 20, WEISS, 5);
    neu(w, t); this.lampe = neu(w, ""); this.fig = neu(w, ""); this.hebel = neu(w, "");
    this.B = [[250, 760, 1, "segel"], [640, 720, .82, "segel"], [470, 930, 1.35, "ruder"]];
  },
  /* Treppensteigen: n Stufen, ein Fuß je Stufe, am Schluss zieht der andere nach */
  steigt(f, { ab, x, y, r, n, takt, g }) {
    const [, , dx, dy] = this.T, t = Math.min(Math.max((f - ab) / takt, 0), n + 1), k = Math.min(Math.floor(t), n), u = t - k, ort = q => { const e = Math.min(q, n); return [x + r * dx * e, y - dy * e]; }, halt = i => { const j = [...Array(k + 1)].map((_, q) => q).filter(q => q % 2 === i && q > 0).at(-1) || 0; return ort(j); };
    const beine = [0, 1].map(i => { const v = (r > 0 ? 1 : -1) * (i ? -1 : 1) * 3 * g, a = halt(i); if (k <= n && t < n + 1 && (k + 1) % 2 === i && u > 0) { const b = ort(k + 1), e = M.weich(u); return { fuss: [mische(a[0], b[0], e) + v * .6, mische(a[1], b[1], Math.min(1, e * 1.5)) - 5 * g * Math.sin(Math.PI * e)] }; } return { fuss: [a[0] + v * .6, a[1]] }; });
    const q = Math.min(k + M.weich(u) * .6 + u * .4, n + 1), mitte = Math.max(0, Math.min(q - .45, n)), s = 20 * Math.sin(Math.PI * t) * (t > 0 && t < n + 1 ? 1 : 0);
    return { x: x + r * dx * mitte, y: y - dy * (mitte - .7 * Math.min(1, t, n + 1 - t)), beine, lehne: t > 0 && t < n + 1 ? 8 : 0, arme: [{ winkel: [s, 22] }, { winkel: [-s, 22] }], blick: r > 0 ? 90 : 270 };
  },
  zeige(f) {
    const g = 1.75, [x0, y0, dx, dy] = this.T, yM = y0 - 8 * dy, AN = 164, an = f >= AN + 2 && f !== AN + 5 && f !== AN + 6, u = weg(f, AN + 6, 20), Lx = 1330, Ly = 372;
    const li = an ? nachtlicht("p35t", Lx, Ly, 2.72, .02 + .3 * u, 660, f) : ["", ""]; setze(this.schein, li[0]); setze(this.see, wasser("p35d", f, 660, { a: 8, l: 130, v: 1.1, tinte: 1.35 })); setze(this.spiegel, li[1]);
    setze(this.boote, this.B.map(([x, y, s, art], i) => { const T = AN + 14 + i * 7, d = sanft(f, T, 62), irrt = Math.sin(Math.min(f, T) * .045 + i * 2), r0 = [-1, 1, -1][i], r = mische(r0, 1, weg(f, T - 4, 18)); return nachtboot(f, i, { x: x + 26 * irrt + 170 * d * (i === 1 ? .7 : 1), y, s, art, r, wer: "bommel", ruht: f < T ? 1 : 0, miene: f > T + 6 ? FROH : GROSS, neig: -4 }); }).join(""));
    // Lampe im Raum oben, Sockel mit Rad
    setze(this.lampe, rechteck(1290, 430, 80, 68, INK, 5) + kreis(Lx, Ly, 46, an ? GRUEN : WEISS, 6) + strich(`M${Lx - 58},${Ly - 58}V${Ly + 58}H${Lx + 58}V${Ly - 58}`, 5) + (an ? strahlen(Lx, Ly, 72, 72 + 32 * u * (.9 + .1 * Math.sin(f * .3)), 7, 1, 5, 3.5, 5.95) : ""));
    // Figur: erster Lauf nach links, Wendung auf dem Absatz, zweiter Lauf nach rechts, dann zum Hebel an der Wand
    const L1 = { ab: 8, x: x0, y: y0, r: -1, n: 8, takt: 6, g }, E1 = L1.ab + 9 * 6, ZW = E1 + 12, L2 = { ab: ZW, x: 1260, y: yM, r: 1, n: 8, takt: 6, g }, E2 = ZW + 54, kipp = M.weich(anteil(f, AN - 6, 8)), HB = [1716, 420], w = (-38 + 76 * kipp) * Math.PI / 180, knauf = [HB[0] - 34 * Math.cos(w), HB[1] + 34 * Math.sin(w)];
    let p; if (f < E1) p = this.steigt(f, L1); else if (f < ZW) { const a = this.steigt(E1, L1), b = this.steigt(ZW, L2); p = M.wechsel({ g, ...a, blick: 270 }, { g, ...b, blick: 90 }, (f - E1) / 12); } else p = this.steigt(f, L2);
    p = { g, wer: "grau", strich: 5, mund: "ruhig", lid: M.lid(f, 3), ...p };
    if (f >= E2) { const ruhe = { ...p, lehne: 0, x: 1580, y: 498 }, X = 1652; p = spiel(f, { ...ruhe, beine: undefined, arme: [{}, {}] }, [[E2, "geh", X, { takt: 6, schritt: 13 }], [AN - 12, 6, { arme: [{ zu: knauf, hand: "faust" }, {}], brauen: "tief", mund: "gepresst" }], [AN + 8, 10, { arme: [{}, {}], brauen: "keine", mund: "laecheln" }], [AN + 22, 12, { blick: 270, ...FROH }]]); p.strich = 5; }
    setze(this.hebel, ""); setze(this.fig, rechteck(HB[0] - 6, HB[1] - 34, 22, 68, WEISS, 5) + strich(linie(HB, knauf), 9) + kreis(...knauf, 8, INK, 0) + M.zeichne(p));
  }
};

/* ---- 850 Insel im Lichtkegel: Das Licht wandert und bleibt an einer kleinen Insel stehen ---- */
const p35insel = {
  n: 220,
  baue(svg) { p35leuchtturm.baue.call(this, svg); this.insel = neu(this.boote.parentNode, "", this.boote); },
  zeige(f) {
    const w = f < 86 ? mische(2.2, 2.98, sanft(f, 6, 78)) : 2.98 - .325 * sanft(f, 86, 34) + .03 * Math.exp(-Math.max(f - 120, 0) / 7) * Math.sin(Math.max(f - 120, 0) * .5), auf = .12 + .09 * sanft(f, 112, 22), IX = 410, IY = 800, da = f >= 128;
    const [hi, se] = nachtlicht("p35i", 1580, 196, w, auf, 540, f), p = a => [1580 + 2600 * Math.cos(a), 196 + 2600 * Math.sin(a)];
    setze(this.schein, hi); setze(this.see, wasser("p35d", f, 540, { a: 8, l: 130, v: 1.1, tinte: 1.35 })); setze(this.spiegel, se);
    // Die Insel ist nur zu sehen, wo Licht ist
    const blatt = am(IX - 6, IY - 40, rechteck(-74, -196, 148, 196, WEISS, 5) + strich([0, 1, 2, 3].map(i => `M-28,${-158 + i * 40}h${[78, 60, 82, 52][i]}`).join(""), 5) + [0, 1, 2, 3].map(i => rechteck(-56, -168 + i * 40, 18, 18, WEISS, 3.5)).join(""), " rotate(-5)");
    setze(this.insel, `<clipPath id="p35il"><polygon points="${ecken([[1580, 196], p(w - auf), p(w + auf)])}"/></clipPath><g clip-path="url(#p35il)">${vieleck(`M${IX - 190},${IY + 6}Q${IX - 160},${IY - 46} ${IX - 86},${IY - 50}Q${IX},${IY - 66} ${IX + 92},${IY - 48}Q${IX + 160},${IY - 40} ${IX + 190},${IY + 6}Q${IX},${IY + 30} ${IX - 190},${IY + 6}Z`, WEISS, 6)}${blatt}${vieleck(`M${IX - 112},${IY - 22}Q${IX - 104},${IY - 60} ${IX - 60},${IY - 56}Q${IX - 26},${IY - 50} ${IX - 26},${IY - 20}Z`, WEISS, 5)}${gras(IX + 108, IY - 34, 1.3)}${gras(IX - 142, IY - 20, 1.1)}${strich(`M${IX - 230},${IY + 26}q30,-9 60,0t60,0M${IX + 90},${IY + 30}q30,-9 60,0t60,0`, 4.4)}</g>`);
    // Drei Boote: Sie folgen dem Licht mit dem Bug
    const dreht = weg(f, 132, 18), r = mische(1, -1, dreht), zu = sanft(f, 140, 70);
    setze(this.boote, nachtboot(f, 1, { x: 830 - 40 * zu, y: 612, s: .72, art: "segel", r }) + nachtboot(f, 2, { x: 1150 - 50 * zu, y: 690, s: .9, art: "ruder", wer: "bommel", r, ruht: 1 - zu, neig: -4, miene: da ? GROSS : {} }) + nachtboot(f, 4, { x: 960 - 90 * zu, y: 930, s: 1.3, art: "ruder", wer: "halboffen", r, ruht: 1 - zu, neig: -4, miene: da ? { ...GROSS, mund: "staunen" } : { mund: "ruhig" } }));
    setze(this.lampe, nachtlampe(f, true));
    setze(this.wart, M.zeichne({ x: 1716, y: 262, g: 1.35, strich: 5, wer: "grau", blick: 270, lid: M.lid(f, 1), arme: [{}, { winkel: [30 + 50 * sanft(f, 128, 12), 14], hand: "zeigen" }], ...(da ? FROH : { mund: "ruhig" }) }));
  }
};

/* ---- 372 Schiff ohne Steuermann ----------------------------------------------------- */
const p35steuermann = {
  n: 270,
  baue(svg) {
    weisserHut("zylinder"); svg.innerHTML = blatt0("p35e", "<g></g><g></g>"); const [a, b] = [svg.children[2], svg.children[3]]; this.a = a; this.b = b;
    this.kueste = neu(a, ""); this.schiff = neu(a, ""); this.see = neu(a, "");
    this.aussicht = neu(b, ""); this.haus = neu(b, ""); this.rad = neu(b, "");
  },
  /* Fahrgast: winkt mit dem erhobenen Arm, der Unterarm pendelt; schreck 0 bis 1 */
  gast(q, f, i, x, y, schreck = 0) {
    const s = Math.sin(f * 0.24 + i * 1.3), froh = { arme: [{ winkel: [12, -8] }, { winkel: [128, 26 + 22 * s], hand: "offen" }], ...FROH, kopf: { neig: 3 * s }, huefte: [0.6 * s, 0] }, starr = { arme: [{ winkel: [40, 128], hand: "offen" }, { winkel: [40, 128], hand: "offen" }], ...STAUNT, kopf: { neig: 0 }, huefte: [0, 0] };
    return M.zeichne({ x, y, g: 1.55, blick: 0, wer: { a: "dutt", b: "zylinder", c: "tuch" }[q], lid: M.lid(f, i), ...M.misch(froh, starr, schreck) });
  },
  steuer(x, y, r, a, w) {
    let t = ""; for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4, c = Math.cos(q), s = Math.sin(q); t += strich(`M${r1(x)},${r1(y)}L${r1(x + c * r * 1.34)},${r1(y + s * r * 1.34)}`, w * 2.6) + strich(`M${r1(x + c * r * 0.2)},${r1(y + s * r * 0.2)}L${r1(x + c * r * 1.32)},${r1(y + s * r * 1.32)}`, w * 1.1, WEISS); }
    return t + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="${w * 4.6}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${GRUEN}" stroke-width="${w * 3}"/>` + kreis(x, y, r * 0.24, WEISS, w) + kreis(x, y, r * 0.09, INK, 1);
  },
  zeige(f) {
    const CUT = 136, innen = f >= CUT, dreh = 0.55 * Math.sin(f * 0.035) + 0.9 * Math.sin(f * 0.021 + 1); zeig(this.a, !innen); zeig(this.b, innen);
    if (!innen) {
      const z = 1 + 5.2 * sanft(f, 88, 46), k = [1345, 352], u = sanft(f, 88, 46); this.a.setAttribute("transform", `translate(${r1(mische(k[0], 960, u) - k[0] * z)} ${r1(mische(k[1], 560, u) - k[1] * z)}) scale(${r1(z * 1000) / 1000})`); this.a.style.setProperty("--k", r1(100 / Math.pow(z, 0.8)) / 100);
      let h = ""; const off = f * 2.2; for (let i = 0; i < 9; i++) { const x = ((i * 330 - off) % 2970 + 2970) % 2970 - 400, hh = 60 + 90 * zufall(i); h += vieleck(`M${r1(x - 230)},560Q${r1(x - 60)},${r1(560 - hh * 2)} ${r1(x + 230)},560V840H${r1(x - 230)}Z`, WEISS, 4) + (i % 3 === 0 ? vieleck(`M${r1(x - 20)},${r1(562 - hh)}v-44l22,-20l22,20v44Z`, "url(#p35e)", 4) : ""); }
      setze(this.kueste, dehnbar(wolke(1500 - f * 0.8, 130, 300) + wolke(500 - f * 0.8, 90, 220) + h));
      const wi = 0.7 * Math.sin(f * 0.08), hy = 5 * Math.sin(f * 0.08 + 1), fig = ["a", "b", "c"].map((q, i) => { return this.gast(q, f, i, 560 + i * 190, 606); }).join("");
      let bull = ""; for (let i = 0; i < 12; i++) bull += `<circle cx="${300 + i * 108}" cy="706" r="15" fill="${WEISS}"/>`; let fen = ""; for (let i = 0; i < 6; i++) fen += rechteck(480 + i * 104, 400, 60, 46, "url(#p35e)", 4.4);
      const schlot = x => vieleck(`M${x},362L${x + 14},140H${x + 104}L${x + 118},362Z`, WEISS, 6) + vieleck(`M${x + 11},190L${x + 14},140H${x + 104}L${x + 107},190Z`, "url(#p35e)", 5), rauch = x => [0, 1, 2, 3].map(i => { const v = (f * 0.014 + i / 4) % 1; return wolke(x - 420 * v, 112 - 90 * v - 20 * Math.sin(v * 4), 70 + 170 * v, i % 3); }).join("");
      const wimpel = (p, q, n) => { let t = strich(seil(p, q, 18), 3.4); for (let i = 1; i < n; i++) { const v = i / n, x = mische(p[0], q[0], v), y = mische(p[1], q[1], v) + 72 * v * (1 - v), fl = 5 * Math.sin(f * 0.4 + i); t += vieleck(`M${r1(x - 13)},${r1(y)}h26L${r1(x - 6 + fl)},${r1(y + 30)}Z`, i % 2 ? WEISS : "url(#p35e)", 3.4); } return t; };
      setze(this.schiff, dehnbar(`<g transform="translate(0 ${r1(hy)}) rotate(${r1(wi * 10) / 10} 960 700)">` + rauch(700) + rauch(990) + wimpel([210, 606], [640, 90], 9) + wimpel([1080, 90], [1760, 560], 13) + schlot(620) + schlot(900) + vieleck("M420,470V362H1180V470Z", WEISS, 6) + fen + vieleck("M390,606V470H1500V606Z", "url(#p35ed)", 6) + vieleck("M390,470H1500V486H390Z", WEISS, 5) + rechteck(1190, 262, 280, 208, WEISS, 6) + vieleck("M1166,262H1496V242H1166Z", "url(#p35e)", 5) + rechteck(1222, 292, 214, 120, PAPIER, 5) + this.steuer(1345, 352, 30, dreh, 2.6) + strich("M1345,366V412", 5) + strich("M1222,412H1436", 5) + fig + strich("M396,540H1700M396,560H1700" + Array.from({ length: 22 }, (_, i) => `M${410 + i * 60},530V606`).join(""), 4) +
        vieleck("M150,606H1800Q1720,700 1640,860H300Q190,760 150,606Z", INK, 5) + hell("M172,640H1768") + bull + vieleck("M250,784H1676L1636,870H300Z", WEISS, 5) + "</g>"));
      setze(this.see, wasser("p35e", -f, 806, { a: 12, l: 170, v: 7, x0: -200, x1: 2200 }) + strich(`M1650,${r1(796 + 4 * Math.sin(f * 0.5))}q60,-46 130,-20q60,20 100,-6M1690,812q50,-30 110,-6`, 5)); return;
    }
    // Im Steuerhaus: Alle winken herein, niemand steht am Rad, voraus wächst ein Fels
    const t = f - CUT, wi = 3 * Math.sin(f * 0.06), fels = 0.2 + 1.15 * Math.pow(anteil(t, 0, 118), 1.7), merkt = t > 78;
    let s = `<g transform="rotate(${r1(wi)} 960 430)">` + wasser("p35e", f, 430, { x0: -200, x1: 2120, a: 6, l: 90, v: 0.8, unten: 1300 });
    s += am(960, 446, `<g transform="scale(${r1(fels * 100) / 100})">` + vieleck("M-190,10L-150,-90L-110,-80L-60,-230L-20,-210L30,-270L80,-150L120,-160L190,10Z", WEISS, 5 / fels) + strich("M-60,-230L-40,-120L-70,-50M30,-270L20,-160L60,-70M120,-160L110,-60", 3.6 / fels) + strich(`M-220,14q30,-14 60,0t60,0t60,0t60,0t60,0t60,0t60,0`, 4.4 / fels) + "</g>") + "</g>";
    s += vieleck("M960,470Q1210,540 1440,760H480Q710,540 960,470Z", "url(#p35ed)", 6) + vieleck("M960,470Q1210,540 1440,760L1404,760Q1190,556 960,492Q730,556 516,760L480,760Q710,540 960,470Z", WEISS, 5) + strich("M960,472V330", 6) + vieleck(`M960,332q30,${r1(-8 + 5 * Math.sin(f * 0.4))} 60,0t50,4v36q-26,-8 -52,0t-58,-4Z`, "url(#p35e)", 4);
    s += ["a", "b", "c"].map((q, i) => { return this.gast(q, f, i, [745, 965, 1175][i], [700, 640, 700][i], weg(t, 78 + 3 * i, 8)); }).join(""); setze(this.aussicht, s);
    // Rahmen, Pult, Mütze am Haken, rutschende Tasse
    const kipp = 9 * Math.sin(f * 0.06 + 0.5), tx = 1370 + 90 * Math.sin(f * 0.06 - 0.6);
    setze(this.haus, vieleck("M-20,-20H1940V1100H-20ZM150,130V690H640V130ZM690,130V690H1230V130ZM1280,130V690H1770V130Z", WEISS, 6).replace("<path", '<path fill-rule="evenodd"') + strich("M-20,90H1940M60,90V1100M1860,90V1100", 4) + vieleck("M-20,770H1940V1100H-20Z", WEISS, 6) + vieleck("M-20,770L120,724H1800L1940,770Z", "url(#p35e)", 5) +
      kreis(330, 890, 74, PAPIER, 6) + strich(`M330,890L${r1(330 + 54 * Math.sin(dreh * 0.6))},${r1(890 - 54 * Math.cos(dreh * 0.6))}M330,824v12M330,944v12M264,890h12M384,890h12`, 5) + vieleck("M500,960V850H580V960Z", PAPIER, 5) + strich("M540,900V826", 8) + kreis(540, 818, 13, "url(#p35e)", 5) + strich("M1500,850h240M1500,890h240M1500,930h160", 5) +
      am(tx, 752, vieleck("M-26,-52H26L20,0H-20Z", WEISS, 5) + strich("M26,-42q26,4 -4,28", 5) + strich(`M-10,-66q-8,-12 0,-24M8,-66q-8,-12 0,-24`, 3.6)) + strich("M1700,40v26a12,12 0 0 0 24,0", 6) + `<g transform="rotate(${r1(kipp)} 1712 76)">${vieleck("M1604,122Q1622,74 1712,78Q1802,74 1820,122L1782,150H1642Z", WEISS, 5) + vieleck("M1642,150H1782V180H1642Z", "url(#p35e)", 5) + vieleck("M1642,180H1782Q1796,206 1812,212Q1712,196 1612,212Q1628,206 1642,180Z", INK, 4) + strich("M1712,104V140M1700,112H1724M1696,128Q1712,150 1728,128", 4.4)}</g>`);
    setze(this.rad, vieleck("M910,1100L930,830H990L1010,1100Z", WEISS, 6) + this.steuer(960, 830, 176, dreh * 1.6, 7));
  }
};

/* ---- 395 Floß aus Resten ------------------------------------------------------------- */
const p35floss = {
  n: 352,
  baue(svg) {
    svg.innerHTML = blatt0("p35f", "<g></g>"); const w = svg.lastElementChild;
    w.setAttribute("transform", "translate(-10 -88) scale(1.22)"); w.innerHTML = wolke(620, 190, 300) + wolke(1330, 230, 260) + vieleck("M560,780Q760,590 960,630Q1120,520 1330,610Q1480,540 1660,660V780Z", "url(#p35fl)", 3.5) + [[1190, 598, 84], [1236, 590, 108], [1290, 604, 76]] .map(([x, y, h]) => vieleck(`M${x},${y - h}L${x + h * 0.26},${y - h * 0.14}H${x - h * 0.26}Z`, WEISS, 3.5) + strich(`M${x},${y - h * 0.14}V${y}`, 5)).join("");
    this.fern = neu(w, ""); this.floss = neu(w, ""); this.nah = neu(w, "");
    // Steg aus Bohlen auf Pfählen
    this.steg = neu(w, ""); neu(w, [[36, 34], [300, 34], [548, 38]].map(([x, b]) => rechteck(x, 744, b, 116, WEISS, 5) + strich(`M${x + 11},760v44M${x + b - 11},784v52`, 3.5)).join("") + vieleck("M70,756L300,842V826L82,744ZM334,756L548,842V826L346,744Z", WEISS, 5) + rechteck(-30, 738, 628, 16, "url(#p35f)", 5) + rechteck(-40, 720, 656, 20, WEISS, 5) + strich("M66,720v20M178,720v20M292,720v20M404,720v20M516,720v20M96,731h44M322,730h50M540,731h40M210,730h30", 3.5) + vieleck("M566,720V672H556V658H600V672H590V720Z", INK, 5));
    // Was am Ufer liegt und liegen bleibt
    neu(w, am(100, 720, rechteck(-96, -92, 140, 92, WEISS, 5) + strich("M-96,-62H44M-96,-31H44M-72,-92V0M20,-92V0M-72,-6L20,-86", 3.5) + `<g transform="translate(-30 -94) rotate(7)">${rechteck(-46, -150, 12, 150, WEISS, 5) + rechteck(30, -66, 12, 66, WEISS, 5) + rechteck(-54, -76, 104, 14, WEISS, 5) + rechteck(-34, -62, 64, 10, WEISS, 5) + vieleck("M-34,-150h14q8,16 0,32h-14ZM-34,-108h10q6,12 0,24h-10Z", WEISS, 5)}</g>`));
    this.haufen = neu(w, ""); this.fig = neu(w, ""); this.flug = neu(w, ""); this.gischt = neu(w, "");
  },
  fass: () => { const rand = (x, v) => v * (62 + 13 * (1 - (x / 104) ** 2)), reif = (a, b) => vieleck(`M${a},${r1(rand(a, -1))}L${b},${r1(rand(b, -1))}V${r1(rand(b, 1))}L${a},${r1(rand(a, 1))}Z`, INK, 5); return vieleck("M-104,-62Q0,-88 104,-62V62Q0,88 -104,62Z", WEISS, 5) + strich([-0.72, -0.34, 0.06, 0.44, 0.78].map(v => `M-104,${r1(62 * v)}Q0,${r1(88 * v)} 104,${r1(62 * v)}`).join(""), 3.5) + reif(-86, -76) + reif(76, 86) + reif(-46, -36) + reif(36, 46) + kreis(0, -34, 9, INK, 3.5); },
  platte: () => vieleck("M-250,14H-212L-224,48H-240ZM250,14H212L224,48H240Z", WEISS, 5) + rechteck(-262, 6, 524, 20, "url(#p35f)", 5) + rechteck(-300, -18, 600, 24, WEISS, 5) + strich("M-280,-4h96M-160,-9h150M-120,-1h70M40,-6h170M90,0h60M236,-8h44", 3.5) + kreis(0, 16, 5, INK, 2),
  tuer: () => vieleck("M-92,-370H92V0H-92Z", WEISS, 5) + rechteck(-62, -340, 124, 124, "url(#p35f)", 5) + strich("M0,-340V-216M-62,-278H62", 5) + rechteck(-62, -188, 124, 152, WEISS, 5) + rechteck(-46, -172, 92, 120, WEISS, 3.5) + rechteck(-24, -204, 48, 0.1, INK, 5) + vieleck("M56,-228h20v44h-20Z", INK, 3.5) + hell("M66,-214h-22", 6) + strich("M66,-214h-24", 5) + kreis(66, -196, 1.5, WEISS, 2) + vieleck("M-92,-322h-12v44h12ZM-92,-92h-12v44h12Z", INK, 5),
  zeige(f) {
    // Drei Teile stehen am Ufer: anpacken, über den Kopf stemmen, umdrehen, werfen. d: halbe Dicke, die beim Stemmen unten liegt
    const g = 2.4, U = 720, X = 470, AB = [14, 70, 126], LOS = 30, FLUG = 18, KNOTEN = 184, ZIEH = 220, SPR = 252, LAND = SPR + 23, X0 = 1010;
    const teil = [{ svg: this.fass(), d: 62, cy: 616, e: 10, dreh: 0 }, { svg: this.platte(), d: 16, cy: 420, e: -150, dreh: 0 }, { svg: am(0, 185, this.tuer()), d: 92, cy: 535, e: -40, dreh: 90 }], feder = (ab, a) => f < ab ? 0 : a * Math.exp(-(f - ab) / 11) * Math.cos((f - ab) * 0.42), da = AB.map(a => a + LOS + FLUG);
    const x = mische(X0, 926, M.weich(anteil(f, ZIEH - 4, 26))) + weg(f, LAND + 12, 60) * 110, tief = (f >= da[0] ? 10 : 0) + (f >= da[1] ? 14 : 0) + 12 * anteil(f, LAND - 6, 8) + feder(da[0], 46) + feder(da[1], 26) + feder(da[2], 22) + feder(LAND - 6, 26), kipp = feder(da[1], 6) + feder(da[2], 5) + feder(LAND - 6, -7) + 1.2 * Math.sin(f * 0.1), Y = 736 + tief + 4 * Math.sin(f * 0.1), T = 60;
    const ziel = [[x, Y - 12, 0], [x, Y - 92, 360], [x + T, Y - 108 - 185, 360]], rot = (p, w) => { const c = Math.cos(w * Math.PI / 180), s = Math.sin(w * Math.PI / 180); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
    let haufen = "", flug = "", griff = null, halten = 0, wurf = 0;
    [2, 1, 0].forEach(i => {
      const t = teil[i], a = AB[i], s = f - a; if (s >= LOS + FLUG) return;
      const start = [X - 52 - t.d, t.cy], hoch = [X, U - 88 * g - t.d], u = M.weich(anteil(s, 0, 14)), hock = 8 * Math.sin(Math.PI * anteil(s, LOS - 9, 9)); let c, w = -90 + 90 * u;
      if (s < LOS) { c = [mische(start[0], hoch[0], u ** 1.4), mische(start[1], hoch[1], Math.sin(u * Math.PI / 2)) + hock]; const e = mische(t.e, 0, u), r = q => { const p = rot([e + q * 34, t.d], w); return { zu: [c[0] + p[0], c[1] + p[1]], hand: "offen" }; }; if (s > -6) { griff = [r(1), r(-1)]; halten = M.weich((s + 6) / 7); } }
      else { const v = (s - LOS) / FLUG, z = ziel[i]; c = [mische(hoch[0] + 26, z[0], v), mische(hoch[1], z[1], v * v) - 210 * v * (1 - v)]; w = mische(t.dreh, z[2], v) - t.dreh; }
      const svg = am(...c, t.svg, ` rotate(${r1(w + t.dreh)})`); if (s < 0) haufen += svg; else flug += svg;
    });
    AB.forEach(a => { const s = f - a - LOS; if (s >= 0 && s < 15) wurf = s < 4 ? Math.max(s / 4, 0.01) : 1 - M.weich((s - 7) / 8); });
    setze(this.haufen, haufen);
    // Körper: Beine und Rumpf aus dem Ablauf, die Arme halten das Teil oder werfen
    const plan = [[3, 6, { arme: [{}, { winkel: [140, 20], hand: "zeigen" }], ...GROSS, mund: "lachen" }]]; AB.forEach((a, i) => plan.push([a - 13, 8, { blick: 270, arme: [{}, {}], brauen: "tief", mund: "gepresst", lehne: 5 }], [a + 2, 11, { lehne: -2 }], [a + 14, 8, { blick: 450 }], [a + LOS - 9, 5, { huefte: [-1, 4], lehne: -3 }], [a + LOS - 3, 4, { huefte: [0, 0], lehne: 12, mund: "o" }], [a + LOS + 12, 6, { blick: i < 2 ? 450 : 450, lehne: 0, brauen: "hoch", mund: "ruhig" }]));
    const zieht = i => { const q = ((f - ZIEH) / 13 + i * 0.5) % 1, z = q < 0.6 ? 1 - q / 0.6 : (q - 0.6) / 0.4; return { winkel: [30 + 50 * z, 70 - 58 * z], hand: "faust" }; }, knot = i => ({ winkel: [40 + 12 * Math.sin(f * 0.5 + i * 3), 62 + 16 * Math.cos(f * 0.5 + i * 3)], hand: "faust" });
    plan.push([KNOTEN - 6, 7, { blick: 450, arme: [{ winkel: [44, 62], hand: "faust" }, { winkel: [44, 62], hand: "faust" }], mund: "gepresst", brauen: "keine" }], [ZIEH - 4, 5, { lehne: -9 }], [SPR - 12, 6, { arme: [{}, {}], lehne: 0 }], [SPR - 24 + 6, 1, {}], [SPR, "spring", x - 170, { n: 30, hoch: 24, y: Y - 106 }]);
    let P = spiel(f, { x: X + 60 * M.weich(anteil(f, 1e4, 1)), y: U, g, blick: 90, wer: "schieber", saat: 3, mund: "schmunzeln" }, plan); if (griff) P.arme = [0, 1].map(i => ({ von: P.arme[i], nach: griff[i], t: halten })); if (wurf > 0) P.arme = [0, 1].map(i => ({ von: { winkel: wurf < 1 && f - AB.filter(a => f >= a + LOS).pop() - LOS < 4 ? [176, 4] : [0, 14] }, nach: { winkel: [96 - 8 * i, 8], hand: "offen" }, t: M.weich(wurf) })); if (f >= KNOTEN + 1 && f < ZIEH - 4) P.arme = [knot(0), knot(1)]; if (f >= ZIEH && f < SPR - 12) P.arme = [zieht(0), zieht(1)];
    const auf = f >= SPR + 24, s0 = M.stelle(P); let innen = "";
    if (auf) { const t = f - SPR - 24, w = Math.exp(-t / 16) * Math.sin(t * 0.42), wb = [0, 1].map(i => ({ winkel: [(i ? 74 : -70) + 20 * w, 12], hand: "offen" })); let h = { arme: P.arme, lehne: P.lehne || 0, huefte: P.huefte || [0, 0] }; h = folge(t, [[0, 1, { blick: 450, arme: [{}, {}], lehne: 6, huefte: [0, 5], ...STAUNT }], [1, 8, { blick: 450, arme: wb, lehne: -10 * w, huefte: [0, 2], ...STAUNT }], [26, 7, { blick: 450, arme: [{}, {}] }], [33, 10, { blick: 405, lehne: 0, huefte: [0, 0], ...FROH }], [42, 12, { ...M.freude(f, { blick: 405 }), blick: 405, lehne: 0 }]]); innen = M.zeichne({ x: -170, y: -106, g, wer: "schieber", blick: 450, lid: M.lid(f, 3), ...h }); }
    // Seil: Windungen um die Tür, Schleife, Ende in den Händen
    const kn = Math.min(1, anteil(f, KNOTEN, 26)), L = T - 98, R = T + 98; let seilt = "", hand = ""; if (f >= KNOTEN) { const n = Math.ceil(kn * 4); for (let i = 0; i < n; i++) { const y = -118 - i * 16; seilt += strich(`M${L},${y}L${R},${y - 10}`, 16) + strich(`M${L},${y}L${R},${y - 10}`, 7, GRUEN); } if (kn >= 1) seilt += am(T, -150, ["M0,0q-50,-46 -66,-8q0,24 66,8q50,-46 66,-8q0,24 -66,8M0,0l-30,44M0,0l34,40"].map(d => strich(d, 15) + strich(d, 6, GRUEN)).join("")); }
    if (f >= KNOTEN - 2 && f < SPR - 8) { const p = [(s0.haende[0][0] + s0.haende[1][0]) / 2, (s0.haende[0][1] + s0.haende[1][1]) / 2], z = f < KNOTEN + 5 ? [mische(p[0], x + L, anteil(f, KNOTEN - 2, 7)), mische(p[1], Y - 130, anteil(f, KNOTEN - 2, 7))] : [x + L, Y - 130], d = seil(p, z, f < ZIEH ? 16 + 10 * Math.sin(f * 0.6) : 3) + `M${r1(p[0])},${r1(p[1])}q-34,50 -20,${r1(U - p[1] - 26)}q10,20 40,16`; hand = strich(d, 14) + strich(d, 5, GRUEN); }
    setze(this.fern, ""); const an = i => f >= da[i];
    setze(this.floss, am(x, Y, `<g transform="rotate(${r1(kipp)})">` + (an(0) ? am(0, -12, this.fass()) : "") + (an(2) ? am(T, -108, this.tuer()) : "") + (an(1) ? am(0, -92, this.platte()) : "") + seilt + innen + "</g>"));
    setze(this.nah, wasser("p35f", f + 50, 744, { x0: -40, a: 9, l: 140, v: 1.4, unten: 850, kante: true }) + (f > LAND + 14 ? strich(`M${r1(x - 330)},764h-60M${r1(x - 320)},788h-90`, 3.5) : ""));
    setze(this.fig, auf ? "" : M.zeichne({ ...P, hinten: griff && halten > 0 ? flug : "", ding: hand }) + (griff && halten > 0 ? "" : flug)); setze(this.flug, "");
    setze(this.gischt, spritzer(X0 - 120, 736, (f - da[0]) / 22, 1.3, 6) + spritzer(X0 + 120, 736, (f - da[0]) / 22, 1.3, 6) + spritzer(X0 - 280, 740, (f - da[1]) / 18, 0.8) + spritzer(X0 + 280, 740, (f - da[1]) / 18, 0.8) + spritzer(x - 250, 740, (f - LAND + 6) / 22, 1.2) + spritzer(x + 230, 740, (f - LAND + 6) / 22, 1));
  }
};

/* ---- 404 Netz mit großen Maschen ---------------------------------------------------- */
const p35maschen = {
  n: 264,
  baue(svg) {
    svg.innerHTML = blatt0("p35g", "<g></g>"); const w = svg.lastElementChild;
    w.innerHTML = wolke(250, 130, 260); this.wasser = neu(w, ""); this.hinten = neu(w, ""); this.netz = neu(w, ""); this.vorn = neu(w, ""); this.boot = neu(w, ""); this.tafel = neu(w, "");
    // Kleine Fische: Schwarm in Reihen; große: drei, sie bleiben hängen
    this.K = Array.from({ length: 34 }, (_, i) => ({ x: -140 - 74 * i + 50 * zufall(i), y: 520 + 430 * zufall(i * 3 + 1), g: 0.8 + 0.4 * zufall(i + 7), v: 9 + 2 * zufall(i + 20), h: i % 2 }));
    this.G = [{ ab: 30, x: 838, y: 600 }, { ab: 64, x: 1010, y: 780 }, { ab: 98, x: 790, y: 870 }];
  },
  fisch(g, s, w = 4) { const k = 34 * g, fl = 8 * g * s; return vieleck(`M${r1(-k)},0Q${r1(-k * 0.2)},${r1(-k * 0.66)} ${r1(k)},0Q${r1(-k * 0.2)},${r1(k * 0.66)} ${r1(-k)},0L${r1(-k * 1.6)},${r1(-k * 0.42 + fl)}V${r1(k * 0.42 + fl)}Z`, WEISS, w) + `<circle cx="${r1(k * 0.5)}" cy="${r1(-k * 0.1)}" r="${r1(k * 0.09 + 1.2)}"/>`; },
  gross(g, s, auf = 0) { const k = 34 * g; return vieleck(`M${r1(-k * 0.1)},${r1(-k * 0.5)}L${r1(-k * 0.42)},${r1(-k * 0.86)}L${r1(k * 0.3)},${r1(-k * 0.42)}Z`, "url(#p35g)", 5) + this.fisch(g, s, 6) + strich(`M${r1(k * 0.22)},${r1(-k * 0.3)}q${r1(k * 0.16)},${r1(k * 0.28)} 0,${r1(k * 0.56)}M${r1(-k * 0.3)},${r1(-k * 0.2)}q${r1(k * 0.1)},${r1(k * 0.1)} 0,${r1(k * 0.2)}M${r1(-k * 0.05)},${r1(-k * 0.1)}q${r1(k * 0.1)},${r1(k * 0.1)} 0,${r1(k * 0.2)}`, 4) + (auf ? kreis(k * 0.5, -k * 0.1, k * 0.13, WEISS, 4) + kreis(k * 0.52, -k * 0.1, k * 0.05, INK, 1) : ""); },
  zeige(f) {
    const zieh = sanft(f, 150, 60), hub = -150 * zieh, wi = 1.6 * Math.sin(f * 0.07), hy = 5 * Math.sin(f * 0.07 + 1);
    setze(this.wasser, wasser("p35g", f, 340, { a: 9, l: 140, v: 1 }));
    // Netz: Rauten zwischen zwei Seilen; hängt durch, beult an den großen Fischen aus
    const X0 = 640, X1 = 1220, Y0 = 440, Y1 = 960, N = 5, M = 5, P = (i, j) => { const u = i / N, v = j / M; let x = mische(X0 + 40 * v, X1 - 40 * v, u) + 26 * Math.sin(f * 0.06 + v * 3) * v, y = mische(Y0, Y1, v) + 60 * Math.sin(Math.PI * u) * v + hub; for (const g of this.G) if (f > g.ab + 26) { const d = Math.hypot(x - g.x, y - hub - g.y), k = Math.exp(-d * d / 26000) * (12 + 26 * Math.exp(-(f - g.ab - 26) / 8)); x += k; } return [x, y]; };
    let d = ""; for (let i = 0; i <= N; i++) for (let j = 0; j < M; j++) for (const e of [-0.5, 0.5]) { const a = j % 2 ? i + 0.5 : i, b = a + e; if (a < 0 || a > N || b < 0 || b > N) continue; d += linie(P(a, j), P(b, j + 1)); }
    const rand = [[0, 0], [N, 0]].map(q => P(...q)), saum = Array.from({ length: 11 }, (_, i) => P(i * N / 10, M)), links = Array.from({ length: M + 1 }, (_, j) => P(0, j)), rechts = Array.from({ length: M + 1 }, (_, j) => P(N, j));
    setze(this.netz, strich(d, 9) + strich(d, 4, WEISS) + strich(linie(...links) + linie(...rechts) + linie(P(0, 0), P(N, 0)), 7) + strich(linie(...saum), 7) + saum.filter((_, i) => i % 2 === 0).map(p => rechteck(p[0] - 9, p[1] - 7, 18, 20, "url(#p35g)", 4)).join("") + strich(`M1226,${r1(300 + hy)}L${ecken([rand[1]])}`, 6));
    // Kleine Fische schlüpfen durch, die Hälfte vor, die Hälfte hinter dem Netz
    const kl = h => this.K.map((q, i) => { if (q.h !== h) return ""; const x = ((q.x + q.v * f + 2400) % 2700) - 220, y = q.y + 24 * Math.sin(f * 0.08 + i), enge = Math.exp(-Math.pow((x - 930) / 300, 2)); return am(x, y, this.fisch(q.g * (1 - 0.12 * enge), Math.sin(f * 0.9 + i)), ` rotate(${r1(8 * Math.cos(f * 0.08 + i))})`); }).join("");
    const gr = this.G.map((g, i) => { const u = anteil(f, g.ab, 26), stoss = f > g.ab + 26 ? 24 * Math.exp(-(f - g.ab - 26) / 8) * Math.cos((f - g.ab - 26) * 0.6) : 0, x = mische(-200, g.x - 40, u * (1.4 - 0.4 * u)) + stoss, zappel = f > g.ab + 26 ? 5 * Math.sin(f * 0.7 + i) : 0; return am(x, g.y + (f > 150 ? hub : 0) + 8 * Math.sin(f * 0.1 + i), this.gross(2.9 - i * 0.25, Math.sin(f * 0.7 + i), f > g.ab + 26), ` rotate(${r1(zappel)})`); }).join("");
    setze(this.hinten, kl(0) + gr); setze(this.vorn, kl(1));
    // Boot: Eine Person hält das Netz am Seil und holt es Hand über Hand ein, eine führt die Liste
    const notiz = this.G.map(g => g.ab + 34), sch = notiz.reduce((m, t) => Math.max(m, weg(f, t - 6, 6) * (1 - weg(f, t + 14, 6))), 0), g = 2.2, bx = 950, by = 330 + hy, wr = wi * Math.PI / 180, welt = (x, y) => [bx + x * Math.cos(wr) - y * Math.sin(wr), by + x * Math.sin(wr) + y * Math.cos(wr)];
    const holt = f >= 150 && f < 214, ph = holt ? (f - 150) / 16 : 0, F = [bx - 176, by - 24], bord = welt(-302, -80), eck = P(0, 0), oben = [F[0] - 20, F[1] - 52 * g], auf = u => [mische(bord[0], oben[0], u), mische(bord[1], oben[1], u)];
    const griff = i => { const q = (ph + i * 0.5) % 1, z = q < 0.6 ? q / 0.6 : 1 - MENSCH.weich((q - 0.6) / 0.4), p = auf(holt ? 0.12 + 0.62 * z : i ? 0.22 : 0.6); return { zu: [p[0], p[1] - (holt && q > 0.6 ? 14 * Math.sin(Math.PI * (q - 0.6) / 0.4) : 0)], hand: "faust", haelt: true }; }, taut = d => strich(d, 14) + strich(d, 5, WEISS);
    const tau = taut(linie(eck, bord, auf(0.9)) + `q26,40 10,${r1(60 + 40 * zieh)}`), fischer = MENSCH.zeichne({ x: F[0], y: F[1], g, blick: 270, wer: "bommel", lid: MENSCH.lid(f, 2), lehne: holt ? -8 + 5 * Math.sin(ph * PI2 * 2) : -3 - 3 * zieh, huefte: [holt ? 2 : 0, holt ? 1.5 : 0], arme: [griff(0), griff(1)], mund: holt ? "gepresst" : "ruhig", brauen: holt ? "tief" : "keine", seh: [0, 0.6], ding: tau });
    const S = [bx + 130, by - 24], fr = weg(f, 220, 12), brett = [S[0] - 46, S[1] - 44 * g], tick = 7 * Math.sin(f * 0.9) * sch, papier = am(...brett, vieleck("M-36,-46H36V44H-36Z", WEISS, 5) + rechteck(-16, -56, 32, 18, "url(#p35g)", 5) + strich("M-22,-20H22M-22,-2H22M-22,16H8", 3.5));
    const h0 = { blick: 315, arme: [{ zu: [brett[0] - 24, brett[1] + 36], hand: "offen", lage: "vorn" }, { zu: [brett[0] + 12 + tick, brett[1] + 22 - 12 * sch], hand: "faust", lage: "vorn" }], seh: [0, 0.6], mund: sch > 0.5 ? "laecheln" : "ruhig", kopf: { neig: 5 } }, h1 = { ...h0, ...FROH, seh: [0, 0], kopf: { neig: -3 } };
    const sf = MENSCH.stelle({ x: S[0], y: S[1], g, wer: "brille", lid: MENSCH.lid(f, 5), ...MENSCH.misch(h0, h1, fr), ding: papier }), st0 = sf.haende[1], stift = strich(linie([st0[0] + 9, st0[1] - 20], [st0[0] - 9, st0[1] + 13]), 7);
    setze(this.boot, fischer + sf.svg + stift + `<g transform="translate(${bx} ${r1(by)}) rotate(${r1(wi)})">` + rumpf(620, 74, INK) + "</g>" + strich(`M560,${r1(352 + hy)}q40,12 80,0M1240,${r1(352 + hy)}q50,12 100,0`, 4));
    // Die Notiz, groß: nur der große Fisch bekommt Striche
    const a = weg(f, 52, 14); let t = ""; if (a > 0) {
      let st = ""; notiz.forEach((q, k) => { const u = anteil(f, q, 8); if (u) st += strich(`M${204 + k * 40},50L${r1(204 + k * 40 - 8 * u)},${r1(50 + 74 * u)}`, 9); });
      const klein = weg(f, 206, 12), hk = anteil(f, 224, 10); t = am(1330, 40, `<g transform="scale(${r1(a * 100) / 100})">` + vieleck("M0,0H500V300H60L-40,352L0,270Z", WEISS, 6) + rechteck(200, -22, 100, 36, "url(#p35g)", 5) + am(110, 92, this.gross(1.75, 0)) + st + strich("M30,166H470", 4) + am(96, 226, this.fisch(0.9, 0)) + (klein ? strich(`M210,226H${r1(210 + 90 * klein)}`, 9) : "") + (hk ? strich(hk < 0.4 ? `M380,92l${r1(26 * hk / 0.4)},${r1(28 * hk / 0.4)}` : `M380,92l26,28l${r1(52 * (hk - 0.4) / 0.6)},${r1(-64 * (hk - 0.4) / 0.6)}`, 24) + strich(hk < 0.4 ? `M380,92l${r1(26 * hk / 0.4)},${r1(28 * hk / 0.4)}` : `M380,92l26,28l${r1(52 * (hk - 0.4) / 0.6)},${r1(-64 * (hk - 0.4) / 0.6)}`, 14, GRUEN) : "") + "</g>"); }
    setze(this.tafel, t);
  }
};

/* ---- 432 Dosentelefon zwischen Inseln --------------------------------------------------- */
const p35dose = {
  n: 270,
  baue(svg) {
    svg.innerHTML = blatt0("p35h", "<g></g>"); const w = svg.lastElementChild;
    const palme = (x, y, m) => am(x, y, vieleck("M-12,0Q-4,-130 34,-250L52,-244Q22,-130 18,0Z", WEISS, 5) + strich("M-9,-40l24,4M-4,-90l26,6M6,-140l26,8M18,-190l24,8", 4) + ["M42,-250Q120,-330 190,-240Q120,-280 42,-250Z", "M42,-250Q130,-270 160,-160Q110,-230 42,-250Z", "M42,-250Q-40,-340 -120,-250Q-40,-290 42,-250Z", "M42,-250Q-50,-270 -80,-170Q-30,-230 42,-250Z", "M42,-250Q50,-350 130,-350Q70,-320 42,-250Z"].map(d => vieleck(d, "url(#p35h)", 5)).join(""), ` scale(${m} 1)`);
    w.setAttribute("transform", "translate(-153 -128) scale(1.16)"); w.innerHTML = wolke(960, 230, 300); this.fern = neu(w, ""); this.nah = neu(w, "");
    neu(w, palme(150, 730, 1) + palme(1790, 730, -1));
    neu(w, vieleck("M-20,740Q200,700 480,722Q600,734 660,800V900H-20Z", WEISS, 6) + vieleck("M1940,740Q1720,700 1440,722Q1320,734 1260,800V900H1940Z", WEISS, 6) + strich("M90,780h60M300,770h50M430,790h70M1780,780h60M1560,770h50M1440,792h60", 4));
    this.fig = neu(w, ""); this.schnur = neu(w, ""); this.blasen = neu(w, "");
  },
  dose: (x, y, w, m = 1) => am(x, y, vieleck("M0,-21H48V21H0Z", INK, 5) + rechteck(17, -21, 16, 42, WEISS, 3.5) + hell("M9,-19V19M41,-19V19", 2.5) + `<ellipse cx="0" cy="0" rx="7" ry="21" fill="url(#p35h)" stroke="${INK}" stroke-width="5"/>`, ` rotate(${r1(w)}) scale(${m} 1)`),
  sonne: () => kreis(0, 0, 24, WEISS, 6) + strahlen(0, 0, 36, 54, 8, 1, 6),
  zeige(f) {
    const Lx = 440, Rx = 1480, Y = 742, z = 2.2, WURF = 80, FANG = 106, STRAFF = 122, SPR = 142, DA = 176;
    setze(this.nah, wasser("p35h", f + 30, 770, { x0: 560, x1: 1360, a: 12, l: 170, v: 1.8, unten: 900, kante: true }));
    // Links: ruft, bückt sich nach den Dosen, wirft eine, spricht in die andere. Rechts: horcht, fängt, hält sie ans Ohr
    const g = 2.7, HOL = 54, kopfL = [Lx + 3, Y - 81.4 * g], mundL = [Lx + 60, Y - 73 * g], sprichL = { zu: [mundL[0] + 26, mundL[1] + 18], hand: "faust", haelt: true }, ruf = Math.sin(f * 0.45), wort = ["sprechen", "o", "lachen", "klein"][Math.floor(f / 4) % 4];
    const hl0 = spiel(f, { x: Lx, y: Y, g, blick: 90, wer: "locken", saat: 1, augen: "kneifen", mund: ruf > 0 ? "o" : "lachen", arme: [{ winkel: [52, 104], hand: "offen" }, { winkel: [58, 100], hand: "offen" }], lehne: 3 + 2 * ruf }, [[38, 8, { arme: [{}, {}], lehne: 0, ...GROSS, augen: "punkt", mund: "gerade" }], [HOL - 8, 12, { ...M.beuge(1, 1), arme: [{ zu: [Lx + 76, Y - 24], hand: "offen" }, { zu: [Lx + 92, Y - 28], hand: "offen" }] }], [HOL + 6, 11, { kopf: { neig: 0 }, kruemme: 0, lehne: 0, huefte: [0, 0], brauen: "hoch", arme: [{ winkel: [18, 74], hand: "faust", haelt: true }, { winkel: [30, 40], hand: "faust" }], mund: "laecheln" }], [WURF - 9, 7, { arme: [{ winkel: [18, 74], hand: "faust", haelt: true }, { winkel: [-40, 20], hand: "faust" }], lehne: -7 }], [WURF - 2, 6, { arme: [{ winkel: [18, 74], hand: "faust", haelt: true }, { winkel: [118, 6], hand: "offen" }], lehne: 9, mund: "o" }], [FANG, 12, { arme: [sprichL, {}], lehne: 0, mund: "klein", brauen: "keine" }], [SPR, 1, { mund: f < SPR + 26 ? wort : "klein" }], [DA + 14, 10, { ...FROH, mund: "lachen" }]]);
    const ohr = [Rx - 17 * g, Y - 82 * g], ansOhr = { zu: [ohr[0] - 26, ohr[1] + 20], hand: "faust", lage: "vorn" };
    const hr0 = spiel(f, { x: Rx, y: Y, g, blick: 270, wer: "bob", saat: 6, brauen: "hoch", mund: "klein", kopf: { neig: 6 }, lehne: 4, arme: [{}, { winkel: [66, 128], hand: "offen" }] }, [[24, 9, { arme: [{}, {}], lehne: 0 }], [33, 10, { blick: 340, brauen: "sorge", kopf: { neig: 8 } }], [43, 9, { arme: [{ winkel: [38, 58], hand: "offen" }, { winkel: [38, 58], hand: "offen" }] }], [WURF - 12, 7, { arme: [{}, {}] }], [WURF - 4, 8, { blick: 285, ...STAUNT, kopf: { neig: -6 } }], [WURF + 4, 8, { arme: [{ winkel: [96, 30], hand: "offen" }, { winkel: [84, 40], hand: "offen" }] }], [FANG, 4, { arme: [{ winkel: [82, 40], hand: "faust" }, { winkel: [70, 50], hand: "faust" }], lehne: -4 }], [FANG + 5, 6, { arme: [{ winkel: [82, 40], hand: "faust" }, {}] }], [FANG + 11, 12, { blick: 350, arme: [ansOhr, {}], ...GROSS, brauen: "hoch", mund: "klein", lehne: 0, kopf: { neig: 0 } }], [DA, 10, { ...FROH, arme: [ansOhr, { winkel: [136, 18], hand: "offen" }] }]]);
    const L_ = M.stelle(hl0), R_ = M.stelle(hr0), sp = 0, anMund = weg(f, FANG, 12), anOhr = weg(f, FANG + 4, 7);
    // Die Dose sitzt immer in der Hand: Ihr Ort kommt aus den Händen, nicht umgekehrt
    const dl = [L_.haende[0][0] - 26, L_.haende[0][1] - mische(6, 18, anMund)], wl = 0, dr = [mische((R_.haende[0][0] + R_.haende[1][0]) / 2 + 24, R_.haende[0][0] + 26, anOhr), mische((R_.haende[0][1] + R_.haende[1][1]) / 2, R_.haende[0][1] - 20, anOhr)], wurfHand = L_.haende[1];
    let s = ""; const dabei = f >= HOL + 5, u = anteil(f, WURF, FANG - WURF), A = [dl[0] + 48, dl[1]], kn = f < WURF ? [wurfHand[0] + 10, wurfHand[1]] : f < FANG ? [mische(wurfHand[0] + 10, dr[0] - 48, u), mische(wurfHand[1], dr[1], u) - 1100 * u * (1 - u)] : [dr[0] - 48, dr[1]];
    // Schnur: schlaff, fliegt mit, spannt sich, trägt die Welle
    const ton = f >= FANG; let sag = f < WURF ? 0 : f < FANG ? 40 + 150 * u : 190 * (1 - weg(f, FANG + 4, STRAFF - FANG - 4)) + 6; const schw = f > STRAFF ? 16 * Math.exp(-(f - STRAFF) / 7) * Math.cos((f - STRAFF) * 1.3) : 0, v = (f - SPR) / (DA - SPR), wellig = f >= SPR && f <= DA + 2; let d = "";
    if (dabei && f < WURF) d = `M${r1(A[0])},${r1(A[1])}C${r1(A[0] + 20)},${r1(A[1] + 150)} ${r1(kn[0] + 50)},${r1(kn[1] + 170)} ${r1(kn[0] + 4)},${r1(kn[1] + 4)}`;
    else if (f >= WURF) { d = "M"; for (let i = 0; i <= 90; i++) { const q = i / 90, x = mische(A[0], kn[0], q), y = mische(A[1], kn[1], q) + (sag * 4 + schw * 4) * q * (1 - q), p = wellig ? (q - v) / 0.1 : 9, e = 34 * Math.exp(-p * p) * Math.sin((q - v) * 95); d += (i ? "L" : "") + r1(x) + "," + r1(y + e); } }
    const gr = f >= STRAFF; if (d) s += strich(d, gr ? 14 : 5) + (gr ? strich(d, 6.4, GRUEN) : ""); setze(this.schnur, "");
    const liegt = !dabei ? this.dose(Lx + 66, Y - 21, 0) + this.dose(Lx + 122, Y - 21, 0) : "", inL = dabei ? this.dose(dl[0], dl[1], 0) : "", inR = f >= FANG ? this.dose(dr[0], dr[1], 0, -1) : "", fliegt = f >= WURF && f < FANG ? this.dose(kn[0], kn[1], u * 360) : dabei && f < WURF ? this.dose(kn[0] - 24, kn[1], 0) : "";
    setze(this.fig, (f < WURF ? "" : "") + liegt + M.zeichne({ ...hl0, hinten: dabei && f < WURF ? s + fliegt : "", ding: inL }) + (f >= WURF ? s + fliegt : "") + M.zeichne({ ...hr0, ding: inR }));
    // Rufen verweht über dem Wasser; durch die Schnur kommt das Zeichen an
    let b = ""; if (f < 48) for (let i = 0; i < 4; i++) { const q = f - i * 11; if (q < 0 || q > 30) continue; const k = q / 30, x = 590 + 330 * k, r = 40 + 60 * k, ab = 1 - k; b += `<path d="M${r1(x)},${r1(420 - r)}Q${r1(x + r * 0.6)},420 ${r1(x)},${r1(420 + r)}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${r1(8 + 60 * ab * ab)} ${r1(2 + 50 * k)}"/>`; }
    const bl = (x, y, m, a) => am(x, y, `<g transform="scale(${r1(a * m * 100) / 100} ${r1(a * 100) / 100})">` + vieleck("M0,0L-10,-64H-120V-250H110V-64H40Z", WEISS, 6) + am(-5, -157, this.sonne()) + "</g>"); if (f >= SPR - 4) b += bl(Lx + 70, 440, 1, weg(f, SPR - 4, 10)); if (f >= DA) b += bl(Rx - 40, 440, -1, weg(f, DA, 10)); if (f >= DA && f < DA + 20) b += strahlen(Rx - 35, 286, 170, 215, 12, weg(f, DA + 4, 8), 6); setze(this.blasen, b);
  }
};

/* ---- 440 Dampfer im Dorfteich ------------------------------------------------------------ */
const p35dampfer = {
  n: 264,
  baue(svg) {
    weisserHut("melone"); svg.innerHTML = blatt0("p35i", "<g></g>"); const w = svg.lastElementChild;
    const haus_ = (x, y, b, h, d) => vieleck(`M${x},${y}V${y - h}H${x + b}V${y}Z`, WEISS, 5) + vieleck(`M${x - 14},${y - h}L${x + b / 2},${y - h - d}L${x + b + 14},${y - h}Z`, "url(#p35i)", 5) + rechteck(x + b * 0.18, y - h * 0.72, b * 0.2, h * 0.3, PAPIER, 4) + rechteck(x + b * 0.6, y - h * 0.62, b * 0.22, h * 0.62, "url(#p35i)", 4);
    const baum = (x, y, g) => strich(`M${x},${y}v${-60 * g}`, 9) + kreis(x, y - 92 * g, 46 * g, WEISS, 5) + strich(`M${x - 18 * g},${y - 100 * g}q${10 * g},${-14 * g} ${20 * g},0M${x},${y - 76 * g}q${10 * g},${-12 * g} ${20 * g},0`, 3.4);
    w.innerHTML = haus_(60, 372, 170, 110, 80) + baum(290, 372, 1) + haus_(1500, 372, 190, 120, 84) + baum(1450, 366, 0.8) + haus_(1730, 390, 160, 100, 70) + vieleck("M1180,360V180H1270V360Z", WEISS, 5) + vieleck("M1168,180L1225,60L1282,180Z", "url(#p35i)", 5) + kreis(1225, 230, 24, PAPIER, 4) + strich("M1225,230v-15M1225,230l10,6", 4);
    neu(w, `<ellipse cx="960" cy="690" rx="866" ry="262" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><clipPath id="p35it"><ellipse cx="960" cy="690" rx="830" ry="236"/></clipPath><ellipse cx="960" cy="690" rx="830" ry="236" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`);
    let st = ""; for (let i = 0; i < 44; i++) { const a = i * PI2 / 44; st += `M${r1(960 + 832 * Math.cos(a))},${r1(690 + 238 * Math.sin(a))}L${r1(960 + 864 * Math.cos(a))},${r1(690 + 260 * Math.sin(a))}`; } neu(w, strich(st, 3.6));
    this.wasser = neu(neu(w, `<g clip-path="url(#p35it)"></g>`).firstElementChild, ""); neu(w, vieleck("M1848,800L1858,770H1890L1900,800Z", "url(#p35i)", 5) + rechteck(1866, 214, 18, 562, WEISS, 5) + vieleck("M1778,214H1900V232H1778Z", WEISS, 5) + strich("M1866,300L1812,232", 8) + kreis(1800, 246, 13, WEISS, 5)); this.schiff = neu(w, ""); this.luft = neu(w, "");
    neu(w, [[60, 960], [110, 985], [1840, 950], [1800, 980], [420, 1010]].map(([x, y]) => strich(`M${x},${y}q-6,-50 -20,-84M${x + 8},${y}v-104M${x + 16},${y}q8,-40 22,-70`, 5) + vieleck(`M${x + 2},${y - 104}h12v-36h-12Z`, "url(#p35i)", 4)).join("")); this.leute = neu(w, "");
  },
  zeige(f) {
    const HIEB = 44, A = 96, cx = 960, cy = 700, KIP = 0.36;
    // Drehung: anfahren, rechts anstoßen, zurück, links anstoßen, noch einmal, steckt fest
    const W0 = 0.235, plan = [[A, 0], [A + 26, W0], [A + 34, W0 * 0.86], [A + 72, -W0], [A + 80, -W0 * 0.86], [A + 112, W0], [A + 119, W0 * 0.9], [A + 126, W0]]; let a = 0; for (let i = 1; i < plan.length; i++) if (f >= plan[i - 1][0]) { const u = anteil(f, plan[i - 1][0], plan[i][0] - plan[i - 1][0]); a = mische(plan[i - 1][1], plan[i][1], i % 2 ? u * u : 1 - (1 - u) * (1 - u)); }
    const stoss = [A + 26, A + 72, A + 112], ruck = stoss.reduce((s, t) => s + (f >= t && f < t + 16 ? 9 * Math.sin((f - t) * 1.6) * (1 - (f - t) / 16) : 0), 0), hieb = f >= HIEB && f < HIEB + 12 ? 6 * Math.sin((f - HIEB) * 1.5) * (1 - (f - HIEB) / 12) : 0, hy = 4 * Math.sin(f * 0.09) + ruck + hieb;
    const ca = Math.cos(a), sa = Math.sin(a), P = (x, y, z) => [cx + x * ca - y * sa, cy + (x * sa + y * ca) * KIP * 1.55 - z + hy];
    const prisma = (pl, z0, z1, fill, oben, w = 5, unten = 1, mal) => { let s = ""; const n = pl.length, seiten = []; for (let i = 0; i < n; i++) { const p = pl[i], q = pl[(i + 1) % n], nx = q[1] - p[1], ny = -(q[0] - p[0]), t = nx * sa + ny * ca; if (t < -0.001) seiten.push([(p[0] + q[0]) * sa + (p[1] + q[1]) * ca, p, q]); } seiten.sort((x, y) => x[0] - y[0]); for (const [, p, q] of seiten) { s += flaeche([P(p[0] * unten, p[1] * unten, z0), P(q[0] * unten, q[1] * unten, z0), P(...q, z1), P(...p, z1)], fill, w); if (mal) s += mal(p, q); } return s + flaeche(pl.map(p => P(...p, z1)), oben, w); };
    const kasten_ = (x0, x1, b) => [[x0, -b], [x0, b], [x1, b], [x1, -b]], rumpfP = [[-690, 0], [-650, -96], [330, -108], [560, -62], [730, 0], [560, 62], [330, 108], [-650, 96]].reverse();
    let s = prisma(rumpfP, 0, 130, INK, "url(#p35id)", 6, 0.93, (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); const kante = e => hell(linie(P(e[0] * 0.945, e[1] * 0.945, 18), P(e[0] * 0.995, e[1] * 0.995, 122))); let t = hell(linie(P(p[0], p[1], 104), P(q[0], q[1], 104))) + (Math.abs(p[0]) > 620 && Math.abs(q[0]) > 620 ? kante(p) + kante(q) : p[0] > 300 && q[0] > 300 ? kante(p) : ""); const n = Math.abs(p[0]) > 620 && Math.abs(q[0]) > 620 ? 0 : Math.floor(L / 95); for (let i = 0; i < n; i++) { const v = (i + 0.5) / n, m = P(mische(p[0], q[0], v) * 0.965, mische(p[1], q[1], v) * 0.965, 62); t += `<circle cx="${r1(m[0])}" cy="${r1(m[1])}" r="10" fill="${WEISS}"/>`; } return t + flaeche([P(p[0] * 0.93, p[1] * 0.93, 0), P(q[0] * 0.93, q[1] * 0.93, 0), P(q[0] * 0.94, q[1] * 0.94, 18), P(p[0] * 0.94, p[1] * 0.94, 18)], WEISS, 5); });
    const fen = (z, b, h, n) => (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / n)); let t = ""; for (let i = 0; i < m; i++) { const v = (i + 0.5) / m, d = b / L / 2, e = k => [mische(p[0], q[0], k), mische(p[1], q[1], k)]; t += flaeche([P(...e(v - d), z), P(...e(v + d), z), P(...e(v + d), z + h), P(...e(v - d), z + h)], "url(#p35i)", 3.6); } return t; };
    s += prisma(kasten_(-470, 330, 66), 130, 200, WEISS, "url(#p35id)", 5, 1, fen(150, 40, 30, 78)) + prisma(kasten_(-400, 190, 50), 200, 262, WEISS, "url(#p35id)", 5, 1, fen(218, 34, 26, 78)) + prisma(kasten_(210, 310, 56), 200, 282, WEISS, "url(#p35i)", 5, 1, fen(226, 40, 34, 60));
    const schlot = x => { const u = P(x, 0, 262), o = P(x + 0, 0, 420); return vieleck(`M${r1(u[0] - 38)},${r1(u[1])}L${r1(o[0] - 34)},${r1(o[1])}H${r1(o[0] + 34)}L${r1(u[0] + 38)},${r1(u[1])}A38,13 0 0 1 ${r1(u[0] - 38)},${r1(u[1])}Z`, WEISS, 5) + vieleck(`M${r1(o[0] - 34)},${r1(o[1])}h68v44a35,12 0 0 1 -69,0Z`, "url(#p35i)", 5) + `<ellipse cx="${r1(o[0])}" cy="${r1(o[1])}" rx="34" ry="11" fill="${INK}" stroke="${INK}" stroke-width="5"/>`; };
    const reihe = a < 0 ? [-320, -140, 40] : [-320, -140, 40]; let rauch = ""; if (f > 60) for (const x of reihe) for (let i = 0; i < 3; i++) { const alt = f - 60, v = (alt * 0.017 + i / 3 + (x + 400) * 0.0007) % 1; if (v * 58 > alt) continue; const o = P(x, 0, 420); rauch += wolke(o[0] + 60 * v + 14 * Math.sin(v * 6 + i), o[1] - 20 - 230 * v, 52 + 100 * v, i % 3); }
    s += rauch + reihe.map(schlot).join("");
    // Mast mit Flagge, Wimpelleinen
    const mu = P(470, 0, 130), mo = P(470, 0, 400), hk = P(-600, 0, 130), ho = P(-600, 0, 320), fl = i => 7 * Math.sin(f * 0.35 + i); s += strich(linie(mu, mo) + linie(hk, ho), 7) + vieleck(`M${r1(mo[0])},${r1(mo[1])}q34,${r1(-10 + fl(0))} 66,0t62,${r1(fl(1))}v62q-30,${r1(8 - fl(0))} -62,0t-66,0Z`, GRUEN, 5);
    const leine = (p, q, n) => { let t = strich(seil(p, q, 24), 3.4); for (let i = 1; i < n; i++) { const v = i / n; const x = mische(p[0], q[0], v), y = mische(p[1], q[1], v) + 96 * v * (1 - v); t += vieleck(`M${r1(x - 12)},${r1(y)}h24l${r1(-12 + fl(i) * 0.6)},28Z`, i % 2 ? WEISS : "url(#p35i)", 3.4); } return t; }; s += leine(mo, P(725, 0, 134), 7) + leine(ho, P(-320, 0, 400), 7) + leine(P(40, 0, 400), mo, 9);
    // Taufe: Flasche schwingt am Seil gegen den Bug
    const bug = P(640, 40, 90), gal = [1800, 262]; if (f < HIEB) { const th = mische(0.62, 0.0, Math.pow(anteil(f, 16, HIEB - 16), 2)), L = Math.hypot(gal[0] - bug[0], gal[1] - bug[1]), w0 = Math.atan2(bug[1] - gal[1], bug[0] - gal[0]), p = [gal[0] + L * Math.cos(w0 - th), gal[1] + L * Math.sin(w0 - th)]; s += strich(linie(gal, p), 4.4) + am(...p, vieleck("M-13,0V54Q-13,64 0,64Q13,64 13,54V0L6,-14V-40H-6V-14Z", WEISS, 4.6) + rechteck(-13, 18, 26, 22, "url(#p35i)", 3.6), ` rotate(${r1((w0 - th) * 180 / Math.PI - 90 + 20)})`); } else { const e = 1 - sanft(f, HIEB + 4, 26); if (e > 0.02) s += strich(seil(gal, [1786 + 14 * Math.sin(f * 0.12), mische(334, 640, e)], 4 * e), 4.4); }
     const u = (f - HIEB) / 20; if (u > 0 && u < 1) { s += strahlen(...bug, 30, 30 + 90 * Math.sin(Math.PI * u), 12, 1, 6) + spritzer(...bug, u, 1.4, 9); for (let i = 0; i < 7; i++) { const q = i * 0.9; s += am(bug[0] + 150 * u * Math.cos(q), bug[1] + 150 * u * Math.sin(q) + 160 * u * u, vieleck("M-9,-8L10,-3L-3,11Z", WEISS, 3.6), ` rotate(${r1(u * 400 + i * 50)})`); } }
    setze(this.schiff, s);
    // Wasser: Ringe, Schrauben, Schwall über den Rand
    let r = ""; for (let i = 0; i < 44; i++) { const x = 160 + 1600 * zufall(i), y = 480 + 440 * zufall(i + 60); r += `M${r1(x + 8 * Math.sin(f * 0.06 + i))},${r1(y)}q10,-7 20,0t20,0`; } if (f > A) for (let k = 0; k < 3; k++) { const v = ((f - A) * 0.02 + k / 3) % 1; r += `M${r1(cx - 760 - 0 * v)},${r1(690)}`; } const wasserring = [0, 1].map(k => { const v = (f * 0.012 + k / 2) % 1; return `<ellipse cx="960" cy="716" rx="${r1(690 + 130 * v)}" ry="${r1(110 + 120 * v)}" fill="none" stroke="${INK}" stroke-width="3.5" stroke-dasharray="60 34"/>`; }).join("");
    setze(this.wasser, NATUR.moire("p35im", f) + `<rect x="100" y="430" width="1720" height="530" fill="url(#p35im)"/>` + wasserring); const l = stoss.map((t, i) => { const q = (f - t) / 26, sgn = i % 2 ? -1 : 1, b = [cx + 712 * Math.cos(W0), cy + 712 * Math.sin(W0) * KIP * 1.55 * sgn], h = [cx - 676 * Math.cos(W0), cy - 676 * Math.sin(W0) * KIP * 1.55 * sgn]; return q > 0 && q < 1 ? spritzer(...b, q, 1.6, 9) + spritzer(...h, q, 1.6, 9) + strahlen(...b, 40, 100, 9, Math.min(1, q * 4) * (q < 0.5 ? 1 : 0) || 0.01, 6) + strahlen(...h, 40, 100, 9, Math.min(1, q * 4) * (q < 0.5 ? 1 : 0) || 0.01, 6) : ""; }).join(""); setze(this.luft, l);
    // Beide schauen zu: Der eine jubelt und zuckt am Ende die Achseln, die andere klatscht und erschrickt
    const kl = 0.5 + 0.5 * Math.sin(f * 0.75), g = 1.9, STECKT = A + 126, jubel = M.freude(f, { blick: 180 }), arme = (a, b, hand = "offen") => [{ winkel: [a, b], hand }, { winkel: [a, b], hand }];
    let t = folge(f, [[0, 1, { blick: 180, arme: [{}, {}] }], [HIEB - 2, 9, { ...jubel, blick: 180, arme: arme(138 + 12 * Math.sin(f * 0.45), 16) }], [A - 14, 12, { blick: 180, arme: arme(16, 0) }], [A + 26, 8, { blick: 180, arme: arme(42, 126), kopf: { neig: 0 } }], [STECKT, 7, { blick: 180, arme: [{}, {}] }]]); if (f >= STECKT + 6) t = spiel(f, { x: 690, y: 1062, g, blick: 180, arme: [{}, {}] }, [[STECKT + 6, 14, { blick: 360 }], [STECKT + 20, 10, { arme: arme(38, 58), brauen: "sorge", mund: "schief", kopf: { neig: 9 } }]]);
    const z = folge(f, [[0, 1, { arme: [{}, {}] }], [HIEB, 8, { arme: arme(104 + 26 * kl, 12) }], [A + 6, 10, { arme: arme(16, 0) }], [A + 26, 8, { arme: arme(98, 14), huefte: [0, 0.8], kopf: { neig: 0, dy: 1 } }], [STECKT + 2, 10, { arme: arme(52, -112, "faust"), kopf: { neig: -7 } }]]);
    setze(this.leute, M.zeichne({ x: 690, y: 1062, g, wer: "melone", lid: M.lid(f, 2), ...t }) + M.zeichne({ x: 900, y: 1062, g, blick: 180, wer: "maehne", ...z }));
  }
};

/* ---- 457 Muschel am Ohr ----------------------------------------------------------------- */
const p35muschel = {
  n: 246,
  baue(svg) {
    svg.innerHTML = blatt0("p35j", "<g></g>"); const w = svg.lastElementChild; this.g = ["himmel", "hinten", "fig", "vorn", "luft"].map(n => (this[n] = neu(w, "")));
    // Häuserzeile als Höhenzug, sie steht als Block frei auf dem Papier
    this.H = []; let x = 120, i = 0; while (x < 1700) { const b = 150 + 90 * zufall(i), h = 190 + 150 * zufall(i + 30), art = i % 3; this.H.push([x, b, h, art]); x += b; i++; } this.R = x;
    this.hoehe = q => { for (const [x, b, h, a] of this.H) if (q >= x && q < x + b) { const v = (q - x) / b; return h + (a === 0 ? 70 * (1 - Math.abs(2 * v - 1)) : a === 1 ? (v > 0.7 && v < 0.84 ? 46 : 0) : 60 * v); } return 0; };
  },
  zeige(f) {
    const FX = 960, FY = 1090, START = 74, g = 5.2, flut = weg(f, START + 14, 90), front = (f - START) * 15;
    // Die Zeile wird zur Dünung: von der Figur nach außen
    const u = x => { const v = Math.min(Math.max((front - Math.abs(x - FX)) / 420, 0), 1); return v * v * (3 - 2 * v); }, B = 660, links = Math.max(-40, Math.min(120, FX - front)), rechts = Math.min(1960, Math.max(this.R, FX + front)); let d = ""; for (let x = links; x <= rechts; x += 6) { const v = u(x), y = mische(B - this.hoehe(x), B - 84 - 36 * Math.sin(x * 0.0165 - f * 0.075) - 14 * Math.sin(x * 0.031 - f * 0.11), v); d += (d ? "L" : "M") + r1(x) + "," + r1(y); }
    let fe = ""; for (const [x, b, h, a] of this.H) { const m = x + b / 2, v = u(m); if (v > 0.02) continue; for (let r = 0; r < Math.floor((h - 40) / 74); r++) for (let c = 0; c < 2; c++) fe += rechteck(x + b * (0.2 + 0.36 * c), B - h + 30 + r * 74, b * 0.22, 40, "url(#p35j)", 3.5); if (x + b < this.R - 1) fe += strich(`M${r1(x + b)},${r1(B - Math.min(h, 190))}V${B}`, 3.5); }
    let reg = ""; for (let i = 0; i < 46; i++) { const x = 1960 * zufall(i), y = ((zufall(i + 80) * 700 + f * 16) % 760) - 60; if (u(x) < 0.05 && y > 100 && y < 600) reg += `M${r1(x)},${r1(y)}l-7,34`; }
    setze(this.himmel, strich(reg, 3.5) + wolke(300, 110, 280) + wolke(1560, 100, 320));
    // Boote tauchen hinter der Dünung auf
    const boot = (x, g, ab, m) => { const v = weg(f, ab, 40), xx = x + (f - ab) * 0.7 * m, y = B - 84 - 36 * Math.sin(xx * 0.0165 - f * 0.075); return v <= 0 ? "" : am(xx, y + 200 * g * (1 - v) + 10, strich("M0,-30V-210", 7) + vieleck("M8,-202Q84,-120 88,-60H8Z", WEISS, 5) + vieleck("M-8,-184Q-48,-110 -58,-60H-8Z", "url(#p35j)", 5) + rumpf(180, 34, INK), ` scale(${g * m} ${g}) rotate(${r1(5 * Math.sin(f * 0.07 + x))})`); };
    const kante = s => { let k = ""; for (let y = 200; y <= 1200; y += 14) k += (k ? "L" : "M") + r1(FX + s * (Math.max(front - 210, 0) + 22 * Math.sin(y * 0.024 - f * 0.16))) + "," + y; return k; }, randW = front > 230 && front < 1250; let tief = ""; for (let x = rechts; x >= links; x -= 12) tief += `L${r1(x)},${r1(B + 470 * u(x))}`; tief += `L${r1(links)},${r1(B + 470 * u(links))}Z`;
    setze(this.hinten, (f > 128 ? boot(330, 1, 130, 1) + boot(1600, 0.8, 146, -1) : "") + (f > START ? NATUR.moire("p35jm", f) : "") + `<path d="${d}${tief}" fill="${WEISS}"/>` + (f > START ? `<path d="${d}${tief}" fill="url(#p35jm)" style="clip-path:inset(0)" clip-path="url(#p35jk)"/><clipPath id="p35jk"><path d="${kante(-1)}${kante(1).split(/[ML]/).filter(Boolean).reverse().map(p => "L" + p).join("")}Z"/></clipPath>`.replace(' style="clip-path:inset(0)"', "") : "") + `<path d="${d}${tief}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + (randW ? `<clipPath id="p35jr"><path d="${d}${tief}"/></clipPath><g clip-path="url(#p35jr)">${strich(kante(-1) + kante(1), 5)}</g>` : "") + fe);
    // Muschel: groß, die Öffnung am Ohr, die Hand darunter
    const wind = [[176, 12, 14], [152, 22, 32], [116, 34, 52], [70, 46, 74], [6, 60, 98]].map(([x, a, b]) => `<ellipse cx="${x}" cy="0" rx="${a}" ry="${b}" fill="${GRUEN}" stroke="${INK}" stroke-width="6"/>` + strich(`M${x + a * 0.35},${-b * 0.78}Q${x + a * 0.85},0 ${x + a * 0.35},${b * 0.78}`, 3.5)).join("");
    const mu = wind + [[-58, -84], [-16, -100], [28, -98], [72, -76]].map(([x, y]) => vieleck(`M${x - 4},${y + 14}L${x + 14},${y - 18}L${x + 26},${y + 12}Z`, GRUEN, 5)).join("") + `<path d="M-8,-98Q-92,-78 -92,4Q-90,92 -14,118Q-32,74 -26,24Q-16,-36 -8,-98Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich("M-30,-62Q-66,-26 -64,24M-46,52Q-52,76 -40,94", 3.5);
    // Die Figur sieht die Muschel an, hebt sie ans Ohr, horcht und wiegt sich dann mit den Wellen
    const ruhe = weg(f, START + 40, 20), wank = 4 * Math.sin(f * 0.055) * ruhe, hy = 14 * Math.sin(f * 0.075) * flut, x = FX, y = FY + 30 - 50 * flut + hy, am_ = M.weich(anteil(f, 24, 24)), kopf0 = [x, y - 81.4 * g], unten = [x + 40, y - 40 * g], ohr = [kopf0[0] + 15.5 * g + 74 + wank * 7, kopf0[1] + 12 + Math.abs(wank)], m = [mische(unten[0], ohr[0], am_) + 60 * Math.sin(Math.PI * am_), mische(unten[1], ohr[1], am_)], w = mische(24, -14, am_) + wank;
    const h = folge(f, [[0, 1, { mund: "ruhig", seh: [0.3, 0.8], kopf: { neig: 3 } }], [26, 18, { mund: "klein", brauen: "hoch", seh: [0.5, 0], kopf: { neig: 0 } }], [50, 10, { ...GROSS, mund: "klein", seh: [0.8, 0], kopf: { neig: 4 } }], [START + 22, 8, { augen: "zu", mund: "laecheln", seh: [0, 0], kopf: { neig: 3 } }]]), griff = [m[0] + mische(10, 26, am_), m[1] + mische(58, 62, am_)];
    const fig = M.zeichne({ x, y, g, strich: 6, blick: 0, wer: "bob", ...(f > START + 22 ? {} : { lid: M.lid(f, 1) }), ...h, lehne: wank, arme: [am_ < 0.5 ? { von: { zu: [m[0] - 60, m[1] + 40], hand: "offen", lage: "vorn" }, nach: {}, t: M.weich(am_ * 2) } : {}, { zu: griff, hand: "offen", lage: "vorn" }], ding: am(...m, mu, ` rotate(${r1(w)})`) }); setze(this.fig, fig);
    // Schall aus der Muschel
    let t = ""; if (f > 54 && f < START + 60) for (let q = 0; q < 3; q++) { const v = ((f - 50) * 0.035 + q / 3) % 1, X = m[0] + 190 + 110 * v; t += strich(`M${r1(X)},${r1(m[1] - 80 - 70 * v)}Q${r1(X + 60 + 20 * v)},${r1(m[1] - 20)} ${r1(X)},${r1(m[1] + 40 + 70 * v)}`, 5, INK, ` stroke-dasharray="${q % 2 ? "none" : "46 18"}"`); }
    // Das Wasser steigt vor der Figur, drei Reihen
    let v = ""; [[812, 22, 330, 1.6], [900, 26, 400, 2.6], [1000, 24, 460, 3.8]].forEach(([y, a, l, g], q) => { const hoch = weg(f, START + 24 + q * -8, 70), yy = mische(1150 + q * 40, y, hoch); if (hoch > 0) v += wasser("p35j" + q, f * g / 2, yy + 8 * Math.sin(f * 0.07 + q), { x0: -40, x1: 1960, a, l, v: 2, unten: 1120 }); });
    setze(this.vorn, v); setze(this.luft, t);
  }
};

/* ---- Fassungen für einzelne Folgen, mit den Hilfen aus Paket 48 in einem eigenen Block ---- */
const fassungen = (() => {
const linie = (w = 4) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const rechteck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${linie(w)}${mehr}/>`;
const hell = (d, w = 3.5, mehr = "") => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;   // Linie auf einer schwarzen Fläche
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}"${linie(w)}/>`;
const am = (x, y, innen, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr}">${innen}</g>`;
const wort = (t, x, y, g = 32, farbe = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" fill="${farbe}"${mehr}>${t}</text>`;
function setze(g, svg) { if (g.bild !== svg) { g.bild = svg; g.innerHTML = svg; } }
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const feder = (f, ab, takt = 0.7, zaeh = 7) => f < ab ? 0 : Math.exp(-(f - ab) / zaeh) * Math.sin((f - ab) * takt);
const plopp = (f, ab, n = 9) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; };

/* ---- 928 Vier Stationen, drei Riemen (Fortsetzung von 326) -------------------
   Wasser, Rad, Mahlstein und Brot stehen auf Sockeln. Eine große Hand legt einen Riemen nach dem anderen auf, jeder setzt die nächste Station in Gang. */
const p35riemen = {
  n: 290, TEXTE: ["RESSOURCEN", "LEISTUNGEN", "ZIELGRUPPE", "STADTTEIL"], X: [285, 735, 1185, 1635], Y: 612, B: 806, AB: [44, 112, 180], SITZT: 34,
  baue(svg) {
    svg.innerHTML = grund("p35r", `<g></g><g></g><g></g><g></g>`); [this.wasser, this.fest, this.lauf, this.riemen] = svg.querySelectorAll("svg > g");
    const { X, Y, B } = this; let s = NATUR.platte(70, 1850, B, { tiefe: 70, dicke: 22 });
    for (const x of X) s += rechteck(x - 150, Y - 78, 300, B - Y + 78, INK, 5) + rechteck(x - 172, Y - 98, 344, 26, WEISS, 5);
    // Wasser: ein Becken, der Überlauf treibt die erste Scheibe; Rad und Stein lagern auf Böcken, das Brot kommt aus dem Ofen
    s += strich(`M${X[0] - 168},${Y - 330}h70v58`, 26) + `<path d="M${X[0] - 168},${Y - 330}h70v58" fill="none" stroke="${WEISS}" stroke-width="16"/>`;
    for (const i of [1, 2]) s += vieleck([[X[i] - 70, Y - 98], [X[i] - 14, Y - 250], [X[i] + 14, Y - 250], [X[i] + 70, Y - 98]], WEISS, 5);
    setze(this.fest, s);
  },
  zeige(f) {
    const { TEXTE, X, Y, B, AB, SITZT } = this, G = 46, K = 30, an = AB.map(a => a + SITZT), weitab = t => t <= 0 ? 0 : t < 16 ? t * t / 32 : t - 8, w = [f * 2.4, ...an.map(a => weitab(f - a) * 2.4)];
    const scheibe = (x, a) => { let q = kreis(x, Y, G + 5, WEISS, 5) + kreis(x, Y, K + 3, WEISS, 5); for (let i = 0; i < 3; i++) { const v = (a * 1.6 + i * 60) * Math.PI / 180; q += strich(`M${ecken([[x - K * Math.cos(v), Y - K * Math.sin(v)]])}L${ecken([[x + K * Math.cos(v), Y + K * Math.sin(v)]])}`, 5); } return q + `<circle cx="${x}" cy="${Y}" r="8" fill="${INK}"/>`; };
    setze(this.wasser, NATUR.moire("p35rm", f, { dichte: .8 })); let s = "";
    // 1 Wasser
    { const x = X[0], y = Y - 98; let wl = `M${x - 118},${y - 92}`; for (let i = 0; i < 6; i++) wl += `q${10},${r1(-9 + 4 * Math.sin(f * .2 + i))} 20,0t20,0`; s += vieleck([[x - 128, y - 128], [x - 128, y], [x + 128, y], [x + 128, y - 128]], WEISS, 5) + `<path d="${wl}V${y - 8}H${x - 118}Z" fill="url(#p35rm)"${linie(5)}/>`;
      let d = ""; for (let i = 0; i < 5; i++) { const v = (f * .07 + i / 5) % 1; d += `M${x - 98 + (i % 3 - 1) * 5},${r1(y - 170 + 74 * v * v)}v${r1(10 + 12 * v)}`; } s += `<path d="M${x - 110},${y - 172}h24v80h-24Z" fill="${WEISS}"${linie(3.5)}/>` + strich(d, 3.5); }
    // 2 Mühlrad mit acht Schaufeln
    { const c = [X[1], Y - 250], v = w[1] * Math.PI / 180; let q = kreis(...c, 104, "none", 22); for (let i = 0; i < 8; i++) { const a = v + i * Math.PI / 4, p = (r, z) => [c[0] + r * Math.cos(a) - z * Math.sin(a), c[1] + r * Math.sin(a) + z * Math.cos(a)]; q += vieleck([p(20, -5), p(100, -5), p(100, 5), p(20, 5)], INK, 2) + vieleck([p(94, -8), p(146, -14), p(146, 4), p(94, 10)], WEISS, 5); } s += q + kreis(...c, 26, INK, 5) + kreis(...c, 9, WEISS, 3); }
    // 3 Mahlstein mit Furchen, Mehl rieselt auf den Sockel
    { const c = [X[2], Y - 250], v = w[2] * Math.PI / 180, l = f - an[1]; let q = ""; if (l > 12) { const h = Math.min((l - 12) * .55, 34); q += vieleck([[c[0] + 66, Y - 98], [c[0] + 112, Y - 98 - h], [c[0] + 158, Y - 98]], WEISS, 5); let d = ""; for (let i = 0; i < 9; i++) { const u = (f * .05 + i / 9) % 1; d += `M${r1(c[0] + 112 + 13 * (zufall(i) - .5))},${r1(c[1] + 34 + (118 - h) * u * u)}v7`; } q += strich(d, 5); }
      q += kreis(...c, 118, INK, 5); for (let i = 0; i < 12; i++) { const a = v + i * Math.PI / 6; q += hell(`M${ecken([[c[0] + 44 * Math.cos(a), c[1] + 44 * Math.sin(a)]])}L${ecken([[c[0] + 106 * Math.cos(a + .3), c[1] + 106 * Math.sin(a + .3)]])}`, 5); } s += q + kreis(...c, 30, WEISS, 5) + kreis(...c, 9, INK, 3); }
    // 4 Backofen: die Klappe geht auf, das Brot schiebt sich heraus
    { const x = X[3], y = Y - 98, l = f - an[2], auf = weich(l, 14, 12), raus = weich(l, 24, 20), puls = l > 0 ? 3 * Math.sin(f * .5) : 0;
      s += rechteck(x + 60, y - 306, 46, 90, WEISS, 5) + rechteck(x + 48, y - 318, 70, 18, WEISS, 5) + vieleck([[x - 140, y], [x - 140, y - 170], [x - 96, y - 220], [x + 96, y - 220], [x + 140, y - 170], [x + 140, y]], WEISS, 5) + strich(`M${x - 140},${y - 170}H${x + 140}M${x - 40},${y - 220}v50M${x + 50},${y - 220}v50`, 3.5) + rechteck(x - 96, y - 142, 192, 112, INK, 5);
      if (l > 0) for (const i of [0, 1, 2]) s += `<path d="M${x - 54 + i * 54 - 16},${y - 32}q-10,-24 14,${r1(-44 - puls * (i - 1) * 3)}q20,22 14,44Z" fill="${WEISS}"${linie(3.5)}/>`;
      if (raus > 0) s += am(x, mische(y - 40, y - 2, raus), `<path d="M-84,0Q-98,-62 0,-68Q98,-62 84,0Z" fill="${l > 24 ? GRUEN : WEISS}"${linie(5)}/>` + strich("M-44,-50l16,28M-6,-58l16,32M34,-54l14,28", 5), ` scale(${r1(100 * mische(.8, 1.08, raus)) / 100})`);
      s += rechteck(x - 96, y - 142 + 112 * auf, 192, 112 * (1 - auf) + 6 * auf, WEISS, 5) + (auf < .6 ? strich(`M${x - 34},${y - 118 + 112 * auf}h68`, 8) : "");
      if (l > 6) for (let i = 0; i < 3; i++) { const v = (f * .018 + i / 3) % 1; if (v * 55 < l) s += NATUR.wolke(x + 83 + 46 * v, y - 330 - 120 * v, 54 + 54 * v, { form: i, strich: 5 }); } }
    s += X.map((x, i) => scheibe(x, w[i])).join("");
    // Aufschriften: jede kommt mit ihrer Station
    TEXTE.forEach((t, i) => { const q = plopp(f, i ? an[i - 1] + 6 : 8, 10); if (q > 0) s += am(X[i], B - 66, rechteck(-126, -30, 252, 60, WEISS, 5) + wort(t, 0, 11, 34), ` scale(1 ${q.toFixed(3)})`); });
    setze(this.lauf, s);
    // Riemen: hängt in der Hand durch, senkt sich, sitzt mit einem Ruck
    let R = "", H = "";
    AB.forEach((ab, i) => {
      if (f < ab) return; const a = X[i], b = X[i + 1], t = f - ab, senk = weich(f, ab, SITZT - 6), zu = weich(f, ab + SITZT - 10, 10), y = -640 * (1 - senk) - 34 * (1 - zu), haengt = 74 * (1 - zu) + 9 * feder(f, ab + SITZT, 1.1, 8), P = [], N = 12;
      const g = u => haengt * (2 * u - 1) ** 2, r = u => mische(K, G, u);
      for (let j = 0; j <= N; j++) { const v = Math.PI / 2 + Math.PI * j / N; P.push([a + K * Math.cos(v), Y + y + g(0) + K * Math.sin(v)]); }
      for (let j = 1; j < 20; j++) { const u = j / 20; P.push([mische(a, b, u), Y + y - r(u) + g(u)]); }
      for (let j = 0; j <= N; j++) { const v = -Math.PI / 2 + Math.PI * j / N; P.push([b + G * Math.cos(v), Y + y + g(1) + G * Math.sin(v)]); }
      for (let j = 19; j > 0; j--) { const u = j / 20; P.push([mische(a, b, u), Y + y + r(u) + g(u)]); }
      const d = `M${ecken([P[0]])}L${ecken(P.slice(1))}Z`; R += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="22" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="12" stroke-linejoin="round"/>`;
      if (t > SITZT) { const l = b - a; let m = ""; for (let j = 0; j < 6; j++) { const u = ((j / 6 * l + w[i + 1] * 1.3) % l) / l, u2 = 1 - u; m += `M${r1(a + u * l)},${r1(Y - r(u) - 6)}v12M${r1(a + u2 * l)},${r1(Y + r(u2) - 6)}v12`; } R += strich(m, 3.5); }
      const los = weich(f, ab + SITZT + 1, 8), fort = weich(f, ab + SITZT + 6, 20); if (fort < 1) { const u = .5; H = [(a + b) / 2, Y + y - r(u) + g(u) - 760 * fort - 14 * los, los]; }
    });
    if (H) { const h = handZeichnen({ haltung: handMischen("griff", "offen", H[2] * .7), ansicht: "ruecken", an: "griff", x: H[0], y: H[1], g: .5, dreh: 180, arm: 2600, strich: 5, vor: [0, 1, 2, 3, "daumen"] }); setze(this.riemen, h.ganz + R + (H[2] < .4 ? h.vorn : "")); } else setze(this.riemen, R);
  }
};

/* ---- 929 Kette von rechts nach links -------------------------------------------
   Die Kette hängt rechts am Pfosten. Glied um Glied schwingt von unten herein und hakt sich ein, bis sie den linken Bildrand erreicht. */
const p35kettenglied = (x, y, t = 0, w = 0, m = 1) => am(x, y, `<path fill-rule="evenodd" d="M-190,-86H190L232,-44V44L190,86H-190L-232,44V-44ZM-172,-44L-190,-26V26L-172,44H172L190,26V-26L172,-44Z" fill="${WEISS}"${linie(6)}/>` + strich("M-176,-66H60M100,-66h40", 3.5), ` rotate(${r1(w)}) scale(${m.toFixed(3)})`) + (t || "");
const p35rueckwaerts = {
  n: 216, TEXTE: ["STADTTEIL", "SPRACHTREFF"], X: [1500, 1110, 720, 330, -60], Y: 500, AB: [0, 56, 100, 126, 150],
  baue(svg) { svg.innerHTML = grund("p35k", "<g></g><g></g>"); [this.fest, this.kette] = [...svg.children].slice(-2); setze(this.fest, NATUR.platte(1610, 1880, 850, { tiefe: 60, dicke: 22 }) + rechteck(1716, 240, 60, 610, INK, 5) + rechteck(1690, 214, 112, 30, WEISS, 5)); },
  zeige(f) {
    const { TEXTE, X, Y, AB } = this, SCHWUNG = 22; let hinten = "", vorn = "";
    // jeder neue Haken gibt der Kette einen Ruck, der zum Pfosten hin schwächer wird; das freie Ende hängt ein wenig
    const ort = X.map((x, i) => { const ruck = AB.reduce((s, a, j) => s + (j && f >= a + SCHWUNG ? feder(f, a + SCHWUNG, .8, 7) * Math.max(0, 1 - .22 * (j - i)) * (i <= j) : 0), 0); return [x - 7 * ruck, Y + 13 * ruck, ruck]; });
    X.forEach((x, i) => {
      if (f < AB[i]) return; const t = i ? weich(f, AB[i], SCHWUNG) : 1, a = (1 - t) * 74, [ox, oy, r] = ort[i], halt = [ox + 195, oy], c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), k = [halt[0] - 195 * c - 90 * (1 - t), halt[1] + 195 * s + 520 * (1 - t)];
      const bild = p35kettenglied(k[0], k[1], "", -a + 1.6 * r) ; const T = TEXTE[i], tafel = T ? am(k[0], k[1], rechteck(-164, -34, 328, 68, WEISS, 5) + wort(T, 0, 13, 40), ` rotate(${r1(-a + 1.6 * r)})`) : "";
      hinten = bild + hinten; vorn += tafel;
      // das rechte Ende greift über das Glied davor: oben liegt es davor, unten dahinter
      const o = i ? ort[i - 1] : null; if (o) vorn += `<g clip-path="url(#p35k-o${i})">${p35kettenglied(o[0], o[1], "", 1.6 * o[2])}</g><clipPath id="p35k-o${i}"><rect x="${r1(o[0] - 250)}" y="${r1(o[1])}" width="80" height="120"/></clipPath>`;
    });
    const oese = `<path d="M1700,452h64v96h-64" fill="none" stroke="${INK}" stroke-width="30"/><path d="M1700,452h64v96h-64" fill="none" stroke="${WEISS}" stroke-width="18"/>`;
    setze(this.kette, oese + hinten + vorn);
  }
};

return { p35riemen, p35rueckwaerts };
})();

Object.assign(EFFEKTE, { p35muehle, p35faehre, p35goldwaesche, p35leuchtturm, p35steuermann, p35floss, p35maschen, p35dose, p35dampfer, p35muschel, p35dunkel, p35treppe, p35insel });
Object.assign(EFFEKTE, fassungen);
}
