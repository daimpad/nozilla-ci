/* Paket 59, Kochstudio (558 bis 568): ein Tresen, ein Topfregal, alles von vorn gesehen und mit der beweglichen Hausfigur */
"use strict";
{
const B = 884, G = 4.2;                                               // Standlinie, Maß der Figuren
const st = (w = 5, f = "none") => ` fill="${f}" stroke="${INK}" stroke-width="${r1(w * .86)}" stroke-linejoin="round" stroke-linecap="round"`;
const lin = (d, w = 5) => `<path d="${d}"${st(w)}/>`, fl = (d, f = WEISS, w = 5) => `<path d="${d}"${st(w, f)}/>`;
const re = (x, y, b, h, f = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}"${st(w, f)}/>`;
const kr = (x, y, r, f = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(r, 0))}"${st(w, f)}/>`;
const um = (x, y, w, s, m = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${typeof m === "number" ? m.toFixed(3) : m})">${s}</g>`;
const P = (x, y) => r1(x) + " " + r1(y);
const klemme = (v, a, b) => Math.min(Math.max(v, a), b), weich = t => { t = klemme(t, 0, 1); return t * t * (3 - 2 * t); }, sanft = (f, ab, n) => weich((f - ab) / n);
/* Stoffe: Raster, Streifen, Karo, Punkte, Strick; die Muster liegen fest im Bild, damit nichts wandert */
const muster = (id, b, h, s, d = 0, grund = WEISS) => `<pattern id="p58${id}" width="${b}" height="${h}" patternUnits="userSpaceOnUse"${d ? ` patternTransform="rotate(${d})"` : ""}>${grund ? `<rect width="${b}" height="${h}" fill="${grund}"/>` : ""}${s}</pattern>`;
const raster = `<defs>${RASTER("p58r")}${muster("s", 24, 24, `<rect width="8" height="24"/>`)}${muster("t", 24, 24, `<rect width="8" height="24"/>`, 0, "")}${muster("k", 26, 26, `<path d="M0 3H26M3 0V26" stroke="${INK}" stroke-width="4.5"/>`)}${muster("p", 24, 24, `<circle cx="6" cy="6" r="4"/><circle cx="18" cy="18" r="4"/>`)}${muster("m", 22, 18, `<path d="M1 2L11 11L21 2" fill="none" stroke="${INK}" stroke-width="2.2"/>`)}${muster("d", 10, 10, `<rect width="4" height="10"/>`, 45)}</defs>`,
  GRAU = "url(#p58r)", STREIF = "url(#p58s)", STREIFLOS = "url(#p58t)", KARO = "url(#p58k)", PUNKT = "url(#p58p)", STRICK = "url(#p58m)", SCHRAEG = "url(#p58d)";
const blatt = s => `${raster}<rect width="${W}" height="${H}" fill="${PAPIER}"/>${s}`;
const wer = (f, saat, o) => MENSCH.zeichne({ y: B, g: G, strich: 4.3, lid: MENSCH.lid(f, saat), ...o });
const effekt = (n, bild) => ({ n, baue(svg) { this.svg = svg; }, zeige(f) { this.svg.innerHTML = blatt(`<g transform="translate(960 900) scale(1.24) translate(-960 ${-(B + 8)})">${bild(f)}</g>`); } });


const boden = (a = 330, b = 1590) => NATUR.platte(a, b, B + 6, { tiefe: 74, dicke: 18 });
const haken = (x, y, g, k = GRUEN) => g < .02 ? "" : um(x, y, 0, `${re(-34, -34, 68, 68, k, 5)}${lin("M-18 1L-5 15L19 -14", 9)}`, g);
const pop = (f, ab, n = 14) => { const t = (f - ab) / n; return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2; };
const froh = { augen: "froh", mund: "lachen" }, staunt = { augen: "gross", brauen: "hoch", mund: "staunen" }, sorge = { brauen: "sorge", mund: "runter" }, igitt = { augen: "kneifen", brauen: "aerger", mund: "welle" };
/* Faden: grün mit Tintenrand; teil 0 bis 1 zeichnet nur den Anfang */
const faden = (d, teil = 1, b = 6) => teil <= .002 ? "" : [[INK, b + 5], [GRUEN, b]].map(([f, w]) => `<path d="${d}" pathLength="1000" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${teil < 1 ? ` stroke-dasharray="${r1(1000 * teil)} 3000"` : ""}/>`).join("");
/* Stiche: kurze Striche auf dem Stoff */
const stiche = (d, w = 4, f = INK) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-dasharray="14 11"/>`;
/* Haltung einer Person, die nur steht; Wege als Liste { ab, von, bis, lauf } mit Drehung vorher und nachher */
const steht = (x, blick = 0, o = {}) => ({ x, y: B, g: G, blick, lehne: 0, kopf: {}, arme: [{ winkel: [7, 14] }, { winkel: [7, 14] }], ...o });
/* Haus von vorn: Mitte unten */
const haus = (x, y, b, h, f = WEISS, w = 4) => fl(`M${P(x - b / 2, y)}V${r1(y - h * .6)}H${r1(x + b / 2)}V${r1(y)}Z`, f, w) + fl(`M${P(x - b / 2 - b * .1, y - h * .6)}L${P(x, y - h)}L${P(x + b / 2 + b * .1, y - h * .6)}Z`, f === WEISS ? GRAU : f, w);

/* ---- 548 Ein Schal von zwei Seiten --------------------------------------- */
const schal = effekt(290, f => {
  const Y = B - 45 * G, hb = 62, wegL = { von: 420, bis: 786, y: B, g: G, takt: 23, schritt: 14.5, ab: -20 }, wegR = { von: 1500, bis: 1134, y: B, g: G, takt: 23, schritt: 14.5, ab: -8 };
  const l = MENSCH.gang(f, wegL), r = MENSCH.gang(f, wegR), mitte = sanft(f, 166, 58), naht = sanft(f, 224, 22), eL = l.x + 76 + 98 * mitte, eR = r.x - 76 - 98 * mitte, jubel = sanft(f, 246, 14);
  const stueck = (a, b, fuell, durch) => b - a < 2 ? "" : `<path d="M${P(a, Y - hb + durch(a))}Q${P((a + b) / 2, Y - hb + durch((a + b) / 2))} ${P(b, Y - hb + durch(b))}V${r1(Y + hb + durch(b))}Q${P((a + b) / 2, Y + hb + durch((a + b) / 2))} ${P(a, Y + hb + durch(a))}Z"${st(5, fuell)}/>`;
  const dL = x => 26 * Math.sin(Math.PI * klemme((x - 262) / (eL - 262), 0, 1)) * (1 - .6 * mitte), dR = x => 26 * Math.sin(Math.PI * klemme((1658 - x) / (1658 - eR), 0, 1)) * (1 - .6 * mitte), eben = () => 0;
  const pfosten = [262, 1658].map(x => re(x - 9, B - 82 * G, 18, 82 * G) + re(x - 34, B - 4, 68, 12) + kr(x, B - 82 * G, 13)).join("") + [262, 1658].map((x, i) => [-1, 1].map(q => kr(x + (i ? -14 : 14), Y + q * 40, 6, INK, 3)).join("")).join("");
  const mL = 862, mR = 1058, tuch = stueck(262, Math.min(eL, mL), STREIF, dL) + stueck(Math.max(eR, mR), 1658, KARO, dR) + (mitte > 0 ? [[mL, eL], [eR, mR]].map(([a, b]) => stueck(a, b, KARO, eben) + stueck(a, b, STREIFLOS, eben)).join("") : "");
  const zick = "M872 " + (Y) + Array.from({ length: 8 }, (_, i) => `L${884 + i * 22} ${r1(Y + (i % 2 ? 34 : -34))}`).join("") + `L1048 ${Y}`;
  const nadeln = (e, s, saat) => { const t = f < 226 ? 9 * Math.sin(f * .8 + saat) : 0; return [[-26, 1], [22, -1]].map(([w, q]) => um(e - s * 6, Y - 6 + q * 8, s * (w + 44) + q * t, re(-3.5, -84, 7, 116, WEISS, 3.5) + kr(0, 34, 8, INK, 2))).join(""); };
  const wer1 = (q, e, s, name, saat) => {
    const nah = s > 0 ? 0 : 1, hub = 5 * Math.sin(f * .8 + saat);
    let k = { ...q, lehne: (q.lehne || 0) + 10 * mitte, arme: [], seh: [.5, f < 214 ? .7 : .1], mund: f < 150 ? "ruhig" : "schmunzeln" };
    k.arme[nah] = { zu: [e - s * 18, Y + 16 + hub], haelt: true }; k.arme[1 - nah] = { zu: [e - s * 8, Y + 2 - hub] };
    k.ding = f < 238 ? nadeln(e, s, saat) : "";
    if (jubel > 0) { const j = { ...k, lehne: 0, ...froh, arme: [] }; j.arme[nah] = { winkel: [96 + 9 * Math.sin(f * .22 + saat), 40], hand: "offen" }; j.arme[1 - nah] = { zu: [e - s * 8, Y - hb + 6] }; k = MENSCH.misch(k, j, jubel); }
    return wer(f, saat, { ...k, wer: name });
  };
  const knaeuel = (x, s, h) => { const w = x * 1.4; return `<path d="M${P(h[0], h[1])}Q${P(mische(h[0], x, .45), B - 44)} ${P(x + s * 20, B - 52)}" fill="none" stroke="${INK}" stroke-width="3"/>` + um(x, B - 40, w, kr(0, 0, 32, WEISS, 4.5) + lin("M-26 -14Q0 -4 26 -16M-30 4Q0 16 30 2M-12 -28Q-4 0 -14 28M10 -30Q18 0 8 30", 3)); };
  return boden(190, 1730) + pfosten + tuch + faden(zick, naht) + [[l, 1, eL], [r, -1, eR]].map(([q, s, e]) => { const x = q.x - s * 112, fern = sanft(f, 236, 8); return knaeuel(x, s, [mische(e - s * 14, x + s * 58, fern), mische(Y + 30, B - 12, fern ** 2)]); }).join("") + wer1(l, eL, 1, "p58-dutt", 1) + wer1(r, eR, -1, "p58-schnauzer", 2);
});

/* ---- 549 Laufmasche -------------------------------------------------------- */
const streckebis = (p, u) => { const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const z = klemme(u, 0, 1) * l[l.length - 1], aus = [p[0]]; for (let i = 1; i < p.length; i++) { if (l[i] <= z) aus.push(p[i]); else { const t = (z - l[i - 1]) / (l[i] - l[i - 1]); aus.push([mische(p[i - 1][0], p[i][0], t), mische(p[i - 1][1], p[i][1], t)]); break; } } return aus; };
const nadelzu = (g, zu) => um(0, 0, 0, `<path d="M-66 -13H58${zu ? "" : ""}" fill="none"${""} stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M-66 13L58 ${zu ? 13 : 58}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><circle cx="-70" cy="0" r="15" fill="none" stroke="${INK}" stroke-width="13"/><path d="M-66 -13H58M-66 13L58 ${zu ? 13 : 58}" fill="none" stroke="${GRUEN}" stroke-width="6" stroke-linecap="round"/><circle cx="-70" cy="0" r="15" fill="none" stroke="${GRUEN}" stroke-width="6"/>${fl("M52 -26H74Q88 -26 88 0Q88 26 74 26H52Z", GRUEN, 4.5)}`, g);
const laufmasche = effekt(280, f => {
  const N = [452, B - 196], weg = [N, [452, B - 34], [1262, B - 34], [1262, B - 268]], u = f < 50 ? .03 * sanft(f, 36, 10) : .03 + .97 * anteil(f, 50, 104) ** 1.15, da = streckebis(weg, u), d = "M" + da.map(q => P(...q)).join("L"), spitze = da[da.length - 1], zu = f >= 176, bebt = f >= 50 && f < 154 ? 1.5 * Math.sin(f * 2) : 0;
  const stoff = haus(520, B, 270, 420, STRICK, 5) + re(560, B - 120, 58, 120, INK, 4) + re(530, B - 206, 60, 52, PAPIER, 4) +
    re(655, B - 68, 500, 68, STRICK) + lin(`M690 ${B - 52}h50M790 ${B - 52}h50M890 ${B - 52}h50M990 ${B - 52}h50M1090 ${B - 52}h40`, 4) +
    fl(`M1155 ${B}V${B - 330}H1330V${B - 470}L1375 ${B - 545}L1420 ${B - 470}V${B - 330}H1600V${B}Z`, STRICK) + kr(1375, B - 430, 27, WEISS, 4) + lin(`M1375 ${B - 430}V${B - 448}M1375 ${B - 430}H1387`, 4) + fl(`M1340 ${B}V${B - 110}Q1375 ${B - 150} 1410 ${B - 110}V${B}Z`, INK, 4) + [1190, 1470, 1535].map(x => re(x, B - 270, 38, 62, PAPIER, 4)).join("");
  const riss = u <= .001 ? "" : `<path d="${d}" fill="none" stroke="${INK}" stroke-width="44" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${PAPIER}" stroke-width="35" stroke-linejoin="round" stroke-linecap="square"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="35" stroke-dasharray="3.5 15"/>`;
  /* Hammer: zwei Schläge, dann hängt die Schlaufe an der Kralle */
  const schlag = f < 28 ? Math.max(0, Math.cos((f + 3) * PI2 / 13)) : 0, zieht = sanft(f, 30, 14), X = 326, YF = B + 30, lauf = { von: X, bis: 1146, y: YF, g: G, ab: 74, lauf: true }, an = 74 + MENSCH.gang(0, lauf).dauer;
  const hand = [mische(X + 72 - 40 * schlag, X + 46, zieht), mische(N[1] + 46 - 30 * schlag, N[1] + 52, zieht)], hw = mische(-52 * schlag, -18, zieht);
  const hammer = um(hand[0], hand[1], hw, `${re(-6, -34, 12, 84, WEISS, 4.5)}${fl("M-26 -64H26V-30H-26Q-42 -36 -50 -54Z", GRAU, 4.5)}`), kralle = [hand[0] + 24 * Math.cos(hw * Math.PI / 180), hand[1] - 46];
  const schlaufe = f >= 30 && f < 62 ? faden(`M${P(N[0], N[1] - 4)}Q${P((N[0] + kralle[0]) / 2, N[1] + 30 + 40 * sanft(f, 52, 9))} ${P(mische(kralle[0], N[0] - 30, sanft(f, 50, 11)), mische(kralle[1], N[1] + 60, sanft(f, 50, 11)))}Q${P((N[0] + kralle[0]) / 2, N[1] + 50 + 50 * sanft(f, 52, 9))} ${P(N[0], N[1] + 8)}`, 1, 5).replaceAll(GRUEN, WEISS) : "";
  const nagel = lin(`M${N[0] - 26} ${N[1]}H${N[0] - 2}M${N[0] - 27} ${N[1] - 9}V${N[1] + 9}`, 7);
  let k, ding = "";
  const steh = steht(X, 90, { y: YF, arme: [{ zu: hand, haelt: true }, { winkel: [14, 40] }], seh: [.6, 0], mund: f < 30 ? "gepresst" : "ruhig" });
  if (f < 64) { k = { ...steh, lehne: 5 - 7 * schlag - 6 * zieht }; ding = hammer; if (f >= 48) k = { ...k, ...staunt, seh: [.7, .6] }; }
  else if (f < 74) k = { ...steh, lehne: -1, ...staunt };
  else if (f < an) k = { ...MENSCH.gang(f, lauf), augen: "gross", brauen: "aerger", mund: "gepresst" };
  else k = steht(1146, 90, { y: YF });
  const pinO = [1262, B - 262], traeg = sanft(f, 70, 10);
  if (f >= 70) { const vor = f < an ? [k.x + 92, YF - 50 * G + 6 * Math.sin(f * .8)] : [mische(1146 + 92, pinO[0] - 52, sanft(f, an, 16)), mische(YF - 50 * G, pinO[1] + 4, sanft(f, an, 16))]; if (f < 190) k.arme = [{ zu: [mische(X + 60, vor[0], traeg), vor[1]], haelt: true }, k.arme?.[1] || { winkel: [14, 40] }]; ding = um(vor[0] + 52, vor[1], 0, nadelzu(Math.max(pop(f, 70, 10), .01) * .86, zu)); if (f >= an) k = { ...k, brauen: f < 176 ? "aerger" : undefined, mund: f < 176 ? "gepresst" : "laecheln", lehne: 5 * sanft(f, an, 12) * (1 - sanft(f, 184, 12)) }; }
  if (f >= 188) { const vorn = um(pinO[0], pinO[1] + 4, 0, nadelzu(.86, true)); ding = ""; k = MENSCH.wechsel({ ...k, arme: [{ zu: [pinO[0] - 52, pinO[1] + 4] }, { winkel: [14, 40] }] }, steht(1146, 0, { y: YF, arme: [{ winkel: [8, 14] }, { zu: [1146 + 34, YF - 92 * G + 24] }], mund: "froh", augen: "froh", kopf: { neig: 5 } }), (f - 188) / 14); k.vornhin = vorn; }
  const klick = f >= 176 && f < 188 ? [-60, -30, 0, 30, 60].map(w => um(pinO[0], pinO[1], w, lin(`M0 -${r1(56 + 3 * (f - 176))}V-${r1(78 + 3 * (f - 176))}`, 4))).join("") : "";
  return NATUR.platte(230, 1690, B + 26, { tiefe: 110, dicke: 18 }) + um(0, bebt, 0, stoff) + riss + nagel + schlaufe + (k.vornhin || "") + wer(f, 1, { ...k, wer: "p58-zopf", ding }) + klick;
});

/* ---- 550 Webstuhl der Stadt ----------------------------------------------- */
const webstuhl = effekt(290, f => {
  const TAKT = 26, wuerfe = 9, nr = Math.min(Math.floor(f / TAKT), wuerfe), t = f < wuerfe * TAKT ? f - nr * TAKT : 0, hin = nr % 2 === 0, UNT = 772, OBEN = 420, hoehe = 296, flug = klemme(t / 17, 0, 1), voll = Math.min(nr + sanft(t, 17, 8), wuerfe) / wuerfe, yc = UNT - hoehe * voll, y1 = UNT - hoehe * Math.min(nr, wuerfe) / wuerfe - 16, y2 = UNT - hoehe * Math.min(nr + 1, wuerfe) / wuerfe - 16;
  const HL = 428, HR = 1492, sx = mische(hin ? HL : HR, hin ? HR : HL, flug), sy = mische(y1, y2, sanft(t, 17, 9)) - 0, fertig = f >= wuerfe * TAKT;
  const rahmen = re(462, OBEN - 8, 26, B - OBEN + 8) + re(1432, OBEN - 8, 26, B - OBEN + 8) + re(440, OBEN - 22, 1040, 26) + re(462, UNT + 4, 996, 26) + re(436, B - 6, 78, 14) + re(1406, B - 6, 78, 14);
  const haeuser = Array.from({ length: 9 }, (_, i) => { const x = 540 + i * 105, h = [96, 128, 82, 110, 148, 90, 122, 84, 108][i]; return haus(x, OBEN - 22, 66, h, WEISS, 4) + re(x - 9, OBEN - 50, 18, 28, WEISS, 3) + (i === 4 ? kr(x, OBEN - 22 - h * .42, 8, WEISS, 3) : ""); }).join("");
  const kette = Array.from({ length: 27 }, (_, i) => { const x = 505 + i * 35, heb = !fertig && (i % 2 === nr % 2) ? 5 * Math.sin(Math.PI * flug) : 0; return `M${r1(x + heb)} ${OBEN + 4}L${x} ${UNT}`; }).join("");
  /* Stadtplan im Tuch: Straßen bleiben hell, Blöcke gerastert, Fluss und Platz */
  const bloecke = [[500, 480, 120, 90], [640, 480, 170, 60], [830, 480, 90, 90], [1080, 480, 150, 70], [1250, 480, 168, 100], [500, 590, 80, 70], [600, 560, 130, 100], [760, 600, 60, 50], [1120, 570, 110, 90], [1250, 600, 80, 60], [1350, 600, 68, 60], [500, 680, 170, 92], [690, 680, 120, 92], [930, 690, 130, 82], [1080, 680, 150, 92], [1250, 680, 168, 92]].map(([x, y, b, h], i) => re(x, y, b, h, [GRAU, KARO, STREIF, WEISS, GRAU][i % 5], 3.5)).join("");
  const fluss = `<path d="M930 470Q1050 560 960 610T850 780" fill="none" stroke="${INK}" stroke-width="58"/><path d="M930 470Q1050 560 960 610T850 780" fill="none" stroke="${WEISS}" stroke-width="51"/><path d="M918 470Q1038 560 948 610T838 780M942 470Q1062 560 972 610T862 780" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="26 14"/>`;
  const platz = pop(f, 238, 14), tuch = `<g clip-path="url(#p58w)">${re(490, 470, 940, 304)}${bloecke}${fluss}</g>${lin(`M490 ${r1(yc)}H1430`, 5)}${platz > .02 ? um(1175, 616, 0, re(-54, -44, 108, 88, GRUEN, 5) + kr(-20, 4, 15, WEISS, 4) + kr(20, -6, 15, WEISS, 4) + lin("M-20 19V32M20 9V32", 4), platz) : ""}`;
  const schuetz = um(sx, sy, 0, `${fl("M-58 0Q-34 -19 0 -19Q34 -19 58 0Q34 19 0 19Q-34 19 -58 0Z")}${re(-24, -8, 48, 16, STREIF, 3)}`), schuss = fertig ? "" : lin(`M${hin ? 490 : 1430} ${r1(y1 + 14)}L${r1(sx + (hin ? -56 : 56))} ${r1(sy)}`, 3.5);
  const person = (x, s, name, saat, hx) => {
    /* wirft, wenn sie dran ist, und fängt am Ende des Flugs der anderen */
    const dran = fertig ? 0 : (s > 0) === hin ? 1 - sanft(t, 3, 8) : sanft(t, 7, 9), hy = klemme(sy + 4, 540, 770), tief = weich((hy - 640) / 130), nah = s > 0 ? 0 : 1, wurf = (s > 0) === hin ? 9 * Math.sin(Math.PI * klemme(t / 12, 0, 1)) : 0;
    let k = steht(x, s > 0 ? 90 : 270, { lehne: 3 + 13 * tief + wurf, seh: [.6, (hy - 640) / 200], arme: [], mund: "schmunzeln" }), ruhe = { winkel: [30, 62] };
    k.arme[nah] = { von: ruhe, nach: { zu: [hx - s * 10, hy] }, t: weich(dran) }; k.arme[1 - nah] = { winkel: [34, 58] };
    if (fertig) k = MENSCH.misch(k, { ...k, lehne: 0, ...froh, seh: [.6, -.3], arme: MENSCH.freude(f + 9 * saat, { blick: s > 0 ? 90 : 270 }).arme }, sanft(f, 240, 14));
    return wer(f, saat, { ...k, wer: name });
  };
  return `<defs><clipPath id="p58w"><rect x="480" y="${r1(yc)}" width="960" height="${r1(UNT - yc + 10)}"/></clipPath></defs>` + boden(200, 1720) + haeuser + `<path d="${kette}" fill="none" stroke="${INK}" stroke-width="2.6"/>` + tuch + rahmen + schuss + (fertig ? "" : schuetz) + person(322, 1, "p58-brille", 1, HL - 30) + person(1598, -1, "p58-afro", 2, HR + 30) + (!fertig && (t < 4 || t > 15) ? schuetz : "");
});

/* ---- 551 Falsch geknöpft --------------------------------------------------- */
const geknoepft = effekt(280, f => {
  const M = 860, Y0 = B - 142, AB = 56, falsch = [18, 33, 48, 63], auf = [124, 132, 140, 148], richtig = [182, 206, 217, 228, 239];
  const offen1 = f < 124, zuW = falsch.filter(q => f >= q).length - auf.filter(q => f >= q).length, zuR = richtig.filter(q => f >= q).length, versatz = -AB * (1 - sanft(f, 160, 14));
  /* Schlusshöhe der Kante, weich zwischen den Knöpfen */
  const stand = f < 160 ? falsch.reduce((a, q) => a + sanft(f, q - 6, 8), 0) - auf.reduce((a, q) => a + sanft(f, q - 3, 8), 0) : richtig.reduce((a, q) => a + sanft(f, q - 6, 8), 0), hoehe = stand <= 0 ? -60 : (stand - (f < 160 ? 0 : 1)) * AB + 14;
  const weit = y => { const h = Y0 - y; return weich((h - hoehe) / 130); }, kante = (x, s, a) => Array.from({ length: 15 }, (_, i) => { const y = B - 66 - i * (AB * 6.4) / 14; return [x + s * a * Math.max(weit(y), stand < .5 ? .55 * weich(1 + (Y0 - y) / 500) : 0), y]; });
  const puppe = re(M - 7, B - 74, 14, 74) + re(M - 66, B - 8, 132, 14) + fl(`M${P(M - 84, B - 80)}Q${P(M - 70, B - 200)} ${P(M - 104, B - 330)}Q${P(M - 108, B - 392)} ${P(M - 40, B - 410)}V${B - 446}H${M + 40}V${B - 410}Q${P(M + 108, B - 392)} ${P(M + 104, B - 330)}Q${P(M + 70, B - 200)} ${P(M + 84, B - 80)}Z`, GRAU) + kr(M, B - 456, 15);
  const aermel = s => fl(`M${P(M + s * 96, B - 396)}Q${P(M + s * 152, B - 372)} ${P(M + s * 158, B - 300)}L${P(M + s * 172, B - 128)}L${P(M + s * 118, B - 124)}L${P(M + s * 104, B - 270)}Z`) + lin(`M${P(M + s * 170, B - 150)}L${P(M + s * 116, B - 146)}`, 3.5);
  const vorder = (s, k, v) => { const p = k.map(([x, y]) => P(x, y + v)); return fl(`M${p.join("L")}L${P(M + s * 34, B - 432 + v)}Q${P(M + s * 96, B - 412 + v * .4)} ${P(M + s * 124, B - 380 + v * .3)}Q${P(M + s * 116, B - 210)} ${P(M + s * 134, B - 66 + v)}Z`) + fl(`M${P(k[14][0], k[14][1] + v)}L${P(M + s * 30, B - 448 + v)}L${P(M + s * 74, B - 404 + v)}L${P(k[11][0] + s * 26, k[11][1] + v + 8)}Z`, WEISS, 4) + re(M + s * 80 - 26, B - 168 + v, 52, 9, WEISS, 3.5); };
  const kR = kante(M - 20, 1, 74), kL = kante(M + 20, -1, 96), beiKante = (k, y) => { const i = klemme((B - 66 - y) / (AB * 6.4 / 14), 0, 14), a = Math.floor(i), b = Math.min(a + 1, 14); return mische(k[a][0], k[b][0], i - a); };
  const knopf = (x, y, gruen) => kr(x, y, 14, gruen ? GRUEN : WEISS, 4) + [-4, 4].map(q => kr(x + q, y, 1.8, INK, 1.5)).join("");
  const rechts = vorder(1, kR, 0), links = vorder(-1, kL, versatz), knoepfe = [], loecher = [];
  for (let i = 0; i < 5; i++) { const yk = Y0 - i * AB, yl = Y0 - i * AB + versatz, geschl = f < 160 ? i >= 1 && i <= zuW : i < zuR; if (!geschl) knoepfe.push(knopf(beiKante(kR, yk) + 22, yk, false)); const lx = beiKante(kL, yl - versatz) - 20; loecher.push(lin(`M${r1(lx - 13)} ${r1(yl)}H${r1(lx + 13)}`, 5)); }
  const zuK = Array.from({ length: 5 }, (_, i) => (f < 160 ? i >= 1 && i <= zuW : i < zuR) ? knopf(M, Y0 - i * AB, i === 0 && f >= 182) : "").join("");
  /* Hände folgen dem Knopf, der gerade dran ist */
  const ziel = f < 160 ? (f < 76 ? 1 + falsch.reduce((a, q) => a + sanft(f, q + 2, 9), 0) - sanft(f, 65, 9) * 0 : f < 118 ? mische(5, 5.3, .5 + .5 * Math.sin(f * .35)) : 4 - auf.reduce((a, q) => a + sanft(f, q, 7), 0) + sanft(f, 112, 6) * 0) : mische(0, richtig.slice(1).reduce((a, q) => a + sanft(f, q - 9, 9), 0), 1), hy = Y0 - klemme(ziel, 0, 5.4) * AB, tief = weich((hy - 600) / 160), X = 1000;
  let k = steht(X, 270, { lehne: 2 + 20 * tief, kruemme: 10 * tief, seh: [.6, (hy - 600) / 160], arme: [{ zu: [M + 28 + 16 * klemme((580 - hy) / 60, 0, 1), Math.max(hy + 8, 548)] }, { zu: [M + 38 + 16 * klemme((580 - hy) / 60, 0, 1), Math.max(hy + 14, 556)] }], ...(f < 74 ? { mund: "schmunzeln" } : f < 118 ? { augen: "gross", brauen: "hoch", mund: f < 96 ? "klein" : "schief" } : f < 160 ? { brauen: "aerger", mund: "gepresst" } : f < 200 ? { brauen: "hoch", mund: "o" } : { mund: "laecheln" }) });
  if (f >= 250) k = MENSCH.misch(k, { ...k, lehne: 0, kruemme: 0, ...froh, seh: [.3, 0], arme: [{ winkel: [18, 26] }, { winkel: [92, 16], hand: "daumen" }] }, sanft(f, 250, 14));
  const frage = f >= 84 && f < 122 ? um(M - 30, B - 520, 0, `<text text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="92">?</text>`, Math.max(pop(f, 84, 10) * (1 - sanft(f, 114, 8)), .01)) : "";
  return boden(520, 1330) + aermel(-1) + aermel(1) + puppe + rechts + knoepfe.join("") + links + loecher.join("") + zuK + frage + wer(f, 1, { ...k, wer: "p58-dutt" });
});

/* ---- 552 Flicken auf dem Flicken ------------------------------------------- */
const geflickt = effekt(290, f => {
  const C = [862, 548], ab = [10, 62, 110, 154, 194], dauer = [40, 38, 34, 32, 34], halb = [[46, 42], [78, 70], [116, 104], [164, 138], [226, 176]], fuell = [GRAU, STREIF, KARO, PUNKT, STRICK], w = [-4, 5, -3, 4, 0];
  const n = ab.filter(q => f >= q).length, faellt = f < 238 ? 0 : weich((f - 238) / 9) + (f > 247 ? .05 * Math.sin((f - 247) * .5) * Math.exp(-(f - 247) / 8) : 0), dy = (B - 176 - C[1] - 2) * faellt, locker = f < 236 ? 0 : 1;
  const seil = f < 238 ? `M470 316Q${P(862, 316 + 22 + 10 * n)} 1254 316` : `M470 316Q${P(862, 330 + 40 * Math.cos((f - 238) * .4) * Math.exp(-(f - 238) / 16))} 1254 316`;
  const pfosten = [470, 1254].map(x => re(x - 8, 300, 16, B - 300) + re(x - 34, B - 4, 68, 12)).join(""), ys = 338 + 5 * n;
  const hose = um(0, dy + (faellt ? 0 : 5 * n), 0, `${fl(`M768 330H956L974 690H884L862 470L840 690H750Z`, STREIFLOS === "" ? WEISS : WEISS)}${lin("M768 356H956", 4)}${lin("M862 356V430", 3.5)}${lin("M784 372Q800 396 772 404M940 372Q924 396 952 404", 3.5)}${lin("M752 672H841M883 672H973", 3.5)}`);
  const klammern = [796, 928].map((x, i) => { const t = f - 236, y0 = ys - 8; return t < 0 ? re(x - 7, y0 - 16, 14, 40, WEISS, 4) : t > 26 ? "" : um(x + (i ? 5 : -5) * t, y0 - 11 * t + .8 * t * t, (i ? 14 : -14) * t, re(-7, -20, 14, 40, WEISS, 4)); }).join("");
  const loch = (g, i) => g < .02 ? "" : um(C[0] + [0, 10, -14, 12, 0][i], C[1] + [0, 8, -8, 6, 0][i], [0, 30, -20, 12, 0][i], `<path d="M-30 -6L-14 -20L-4 -12L10 -22L30 -4L18 6L24 16L2 12L-12 22L-18 8Z" fill="${INK}"/>`, g);
  let lagen = loch(1, 0), nadel = null, sticht = 0;
  for (let i = 0; i < n; i++) {
    const [a, b] = halb[i], t = f - ab[i], g = pop(t, 0, 9), s = klemme((t - 8) / (dauer[i] - 12), 0, 1), d = `M${a - 13} ${-b + 13}H${-a + 13}V${b - 13}H${a - 13}Z`, um4 = 4 * (a + b - 26), z = s * um4, seiten = [2 * a - 26, 2 * b - 26, 2 * a - 26, 2 * b - 26];
    lagen += um(C[0], C[1], w[i], re(-a, -b, 2 * a, 2 * b, fuell[i]) + (s > 0 ? `<g clip-path="none">${faden(d, i === n - 1 ? s : 1, 4).replace(/stroke-linecap="round"/g, "")}</g>` : ""), Math.max(g, .01));
    if (i === n - 1) { let r = z, j = 0; while (j < 3 && r > seiten[j]) r -= seiten[j++]; nadel = [[a - 13 - r, -b + 13], [-a + 13, -b + 13 + r], [-a + 13 + r, b - 13], [a - 13, b - 13 - r]][j]; sticht = s; }
    if (i < 4) lagen += loch(sanft(f, ab[i + 1] - 9, 6), i + 1);
  }
  /* Person: hält den rechten Rand, die andere Hand führt die Nadel; sie weicht Schritt für Schritt zurück */
  const orte = halb.map(([a]) => C[0] + a + 132); let k = steht(orte[0], 270);
  for (let i = 1; i < 5; i++) { const g0 = { von: orte[i - 1], bis: orte[i], y: B, g: G, blick: 270, takt: 7, schritt: 9, ab: ab[i] - 12 }; if (f >= g0.ab) k = { ...MENSCH.gang(f, g0), blick: 270 }; }
  const i = Math.max(n - 1, 0), [a, b] = halb[i], halt = [C[0] + a + 4, C[1] + dy + Math.min(b * .3, 30)], nd = nadel ? [C[0] + a - 6, C[1] + klemme(nadel[1], -44, 70)] : [C[0] + a, C[1]], naeht = sticht > 0 && sticht < 1, an0 = f - ab[i], zugr = weich(an0 / 9) * (1 - weich((an0 - dauer[i] + 12) / 9)), hx = mische(C[0] + a + 44, nd[0] + 26 + 12 * Math.sin(f * 1.1), zugr), hyy = mische(C[1] + 60, nd[1] + 8 * Math.sin(f * 1.1), zugr);
  k = { ...k, y: B, g: G, lehne: (k.lehne || 0) + 3, seh: [.6, -.2], arme: [{ zu: halt }, { zu: [hx, hyy], haelt: true }], ...(f > ab[Math.min(n, 4)] - 10 && f < ab[Math.min(n, 4)] ? staunt : { brauen: n > 2 ? "sorge" : undefined, mund: n > 2 ? "gepresst" : "ruhig" }) };
  k.ding = f < 236 ? (naeht ? faden(`M${P(C[0] + nadel[0], C[1] + nadel[1])}Q${P((C[0] + nadel[0] + hx) / 2, Math.max(C[1] + nadel[1], hyy) + 14)} ${P(hx - 30, hyy - 3)}`, 1, 3.5) : "") + um(hx, hyy, 0, `${lin("M10 0L-34 -4", 5)}${kr(6, 0, 4, WEISS, 2.5)}`) : "";
  if (f >= 236) { const e = steht(orte[4], 0, { arme: [{ winkel: [28, 92], hand: "offen" }, { winkel: [28, 92], hand: "offen" }], brauen: "hoch", mund: "schief", seh: [-.8, .2], kopf: { neig: -6 } }); k = MENSCH.wechsel({ ...k, ...staunt, ding: "" }, e, (f - 250) / 14); if (f < 250) k = { ...k, ...staunt }; }
  const staub = f > 247 && f < 270 ? [-1, 1].map(s => NATUR.wolke(C[0] + s * (240 + 2 * (f - 247)), B - 6, 60 * Math.sin(Math.PI * anteil(f, 247, 23)) + 1, { form: s > 0 ? 1 : 2, strich: 3.5 })).join("") : "";
  return boden(380, 1500) + pfosten + `<path d="${seil}"${st(4.5)}/>` + hose + klammern + um(0, dy + (faellt ? 0 : 5 * n), 0, lagen) + staub + wer(f, 1, { ...k, wer: "p58-schnauzer" });
});
/* ---- 553 Zelt aus Flicken --------------------------------------------------- */
const zelt = effekt(300, f => {
  const M = 960, orte = [[452, 750], [960, 960], [1468, 1170]], stoff = [STREIF, KARO, PUNKT], wegab = 56, wL = { von: 452, bis: 750, y: B, g: G, takt: 15, schritt: 17, ab: wegab }, wR = { von: 1468, bis: 1170, y: B, g: G, takt: 15, schritt: 17, ab: wegab };
  const an = wegab + MENSCH.gang(0, wL).dauer, l = MENSCH.gang(f, wL), r = MENSCH.gang(f, wR), x = [l.x, M, r.x];
  /* Phasen: Haube über dem Kopf, hochheben, vor die Brust, nähen, aufziehen zum Dach */
  const hoch = sanft(f, an + 4, 9), brust = sanft(f, an + 13, 13), nah = [sanft(f, an + 28, 22), sanft(f, an + 58, 22)], fertig = an + 84, dach = sanft(f, fertig + 6, 46), vorn = f >= an + 13;
  const T = (i, u) => { const q = 2 * u - 1, X = x[i] + 105 * q, haube = B - 95 * G + 98 * q * q * (1 + .15 * q * q), band = 418 + 14 * q * q, br = 636 + 9 * (1 - q * q), dx = M + (i - 1 + u - .5) * 214, d = Math.abs((i + u) / 3 - .5) * 2, dY = 292 + 96 * d ** .92 + 46 * klemme((d - .78) / .22, 0, 1) ** 2; return [mische(X, dx, brust), mische(mische(mische(haube, band, hoch), br, brust), dY, dach) + 6 * dach * Math.sin(f * .13 + u * 3 + i)]; };
  const U = (i, u) => { const [X, y] = T(i, u), q = 2 * u - 1; return [X, mische(mische(mische(B - 64 * G, 500, hoch), y + 92, brust), y + 78, dach)]; };
  const reihe = Array.from({ length: 13 }, (_, i) => i / 12);
  const tuch = [0, 1, 2].map(i => fl("M" + reihe.map(u => P(...T(i, u))).join("L") + "L" + [...reihe].reverse().map(u => P(...U(i, u))).join("L") + "Z", stoff[i])).join("") + [0, 1].map(i => { const a = T(i, 1), b = U(i, 1), z = Array.from({ length: 9 }, (_, j) => { const t = 1 - j / 8; return P(a[0] + (j % 2 ? 9 : -9), mische(a[1] + 6, b[1] - 6, t)); }); return brust > .98 ? faden("M" + z.join("L"), nah[1 - i], 6) : ""; }).join("");
  /* Regen: fällt schräg, endet auf Tuch, Kopf oder Boden */
  const decke = X => { let h = B - 6; for (let i = 0; i < 3; i++) for (let j = 0; j < 12; j++) { const a = T(i, reihe[j]), b = T(i, reihe[j + 1]); if (X >= Math.min(a[0], b[0]) && X <= Math.max(a[0], b[0])) h = Math.min(h, mische(a[1], b[1], (X - a[0]) / (b[0] - a[0] || 1))); } if (vorn && dach < .3) x.forEach((p, i) => { const w = i ? 62 : 92; if (Math.abs(X - p) < w) h = Math.min(h, B - (i ? 93 : 101) * G + (X - p) ** 2 / (i ? 90 : 130)); }); return h; };
  let regen = "", spritz = "";
  for (let i = 0; i < 74; i++) { const z = 23 + i * 7 % 9, t = (f + i * 13.7) / z, rest = t % 1, X0 = 250 + (i * 197.3 + Math.floor(t) * 71) % 1460, y0 = 130, ziel = decke(X0 - 20), y = y0 + rest * 800, X = X0 - (y - y0) * .035; if (y < ziel) regen += `M${P(X, y)}l${r1(-1.2)} ${r1(Math.min(30, ziel - y))}`; else if (y - ziel < 70) { const u = (y - ziel) / 70, e = 5 + 12 * u; spritz += `M${P(X - e, ziel - 4 - 9 * u)}l-5 -5M${P(X + e, ziel - 4 - 9 * u)}l5 -5`; } }
  const mast = re(M - 8, 262, 16, B - 262) + kr(M, 256, 12) + re(M - 4, 268, 92, 11) + kr(M + 78, 276, 9) + re(M - 40, B - 6, 80, 14), PEAK = T(1, .5)[1], zug = f >= fertig ? 26 * Math.abs(Math.sin((f - fertig - 6) * PI2 / 23)) * (1 - sanft(f, fertig + 44, 8)) : 0;
  const griff = (i, u, dy = 4) => { const q = U(i, u); return [q[0], q[1] - 6 + dy]; }, zitt = f < wegab ? 1.6 * Math.sin(f * 1.3) : 0, stimm = f < an + 26 ? { ...sorge, seh: [0, -.7] } : dach > .7 ? { ...froh } : { mund: "schmunzeln" };
  const aussen = (i, g, name, saat) => {
    /* unterwegs von der Seite, beide Hände halten die vordere Kante; angekommen drehen sich beide nach vorn */
    const s = i ? -1 : 1, j = i ? 2 : 0, a = griff(j, 0), b = griff(j, 1), vorne = i ? a : b, X = i ? 1170 : 750;
    const geht = { ...g, x: g.x + (f < wegab ? zitt * s : 0), blick: i ? 270 : 90, ...stimm, seh: [.5, -.2], arme: i ? [{ zu: [vorne[0] + 22, vorne[1] - 14] }, { zu: [vorne[0] + 8, vorne[1]] }] : [{ zu: [vorne[0] - 8, vorne[1]] }, { zu: [vorne[0] - 22, vorne[1] - 14] }] };
    const st1 = steht(X, 0, { ...stimm, seh: vorn && dach < .2 ? [.6 * s, .1] : [0, -.6], arme: [{ zu: [a[0] + 8, a[1]] }, { zu: [b[0] - 8, b[1]] }] });
    if (dach > .02) { const los = { von: st1.arme[i ? 0 : 1], nach: { winkel: [16, 24] }, t: sanft(f, fertig + 4, 16) }, ecke = { zu: [T(j, i ? 1 : 0)[0] + s * 12, U(j, i ? 1 : 0)[1] - 10] }; st1.arme = i ? [los, ecke] : [ecke, los]; }
    return wer(f, saat, { ...(f < an - 6 ? geht : MENSCH.wechsel({ ...geht, x: X }, st1, (f - an + 6) / 10)), wer: name });
  };
  const naht = nah[0] < 1 ? 1 : 0, nt = nah[naht === 1 ? 0 : 1], naeht = f >= an + 28 && f < an + 80, sp = [T(naht, 1), U(naht, 1)], ny = mische(sp[1][1] - 6, sp[0][1] + 6, nt), nx = sp[0][0] + 9 * Math.sin(f * 1.5), rs = naht ? 1 : -1;
  const m = (() => {
    const a = griff(1, 0), b = griff(1, 1); let k = steht(M + zitt, 0, { ...stimm, arme: [{ zu: [a[0] + 8, a[1]] }, { zu: [b[0] - 8, b[1]] }] });
    if (brust > .5) { k.seh = naeht ? [.7 * rs, .6] : [0, .4]; const n = { zu: [nx - rs * 16, ny + 4], haelt: true }, t0 = sanft(f, an + 22, 6), w = sanft(f, an + 50, 8), aus = sanft(f, an + 80, 8);
      if (dach < .001) { k.arme[1] = w < 1 && f < an + 60 ? { von: k.arme[1], nach: { zu: [sp[0][0] - 16, ny + 4] }, t: t0 * (1 - w) } : k.arme[1]; if (f >= an + 50) k.arme[0] = { von: k.arme[0], nach: { zu: [T(0, 1)[0] + 16, ny + 4] }, t: w * (1 - aus) }; } }
    if (f >= fertig) { const t = sanft(f, fertig, 8), an2 = { zu: [M + 76, B - 62 * G + zug], lage: "vorn" }, an1 = { zu: [M + 72, B - 47 * G - zug * .8], lage: "vorn" }; k.arme = [{ von: { winkel: [7, 14] }, nach: an1, t }, { von: { winkel: [7, 14] }, nach: an2, t }]; k.seh = [0, dach > .9 ? 0 : -.7]; if (dach < .9) k.mund = "gepresst"; }
    return wer(f, 2, { ...k, wer: "p58-dutt", ding: f >= fertig ? lin(`M${P(M + 84, 276)}L${P(M + 78, B - 62 * G + zug)}L${P(M + 74, B - 47 * G - zug * .8)}V${r1(B - 22 * G)}`, 3.5) : "" });
  })();
  const nadel = naeht && !(f >= an + 50 && f < an + 58) ? lin(`M${P(nx - rs * 10, ny + 3)}L${P(nx + rs * 18, ny - 7)}`, 5) : "", leine = f >= fertig - 2 ? lin(`M${P(M, 262)}V${r1(PEAK)}`, 3.5) : "";
  const leute = aussen(0, l, "p58-afro", 1) + aussen(1, r, "p58-schnauzer", 3);
  return boden(250, 1670) + mast + (vorn ? leute + (f < fertig ? m + tuch : tuch + leine + m) : tuch + leute + m) + nadel + `<path d="${regen}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="${spritz}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
});

/* ---- 554 Nähmaschine ohne Pause --------------------------------------------- */
const naehmaschine = effekt(280, f => {
  /* Tischplatte schräg von vorn, die Naht läuft auf einer Linie über alles, was darauf liegt */
  const OB = 684, UN = 796, NAHT = 744, li = 330, re2 = 1590, schr = 56, start = 480, stopp = 196, ende = 1218, xm = f < 14 ? start : f < stopp ? mische(start, ende, ((f - 14) / (stopp - 14)) ** 1.12) : ende, an = f >= 14 && f < stopp, stich = an ? Math.abs(Math.sin(f * 1.25)) : 0;
  const tisch = re(li - schr + 22, UN + 18, re2 - li + 2 * schr - 44, B - UN - 10) + lin([1, 2, 3].map(i => `M${li - schr + 22 + i * (re2 - li + 2 * schr - 44) / 4} ${UN + 24}V${B + 8}`).join("") + [0, 1, 2, 3].map(i => `M${li - schr - 14 + (i + .5) * (re2 - li + 2 * schr - 44) / 4 + 22} ${UN + 50}h28`).join(""), 4) + fl(`M${li} ${OB}H${re2}L${re2 + schr} ${UN}H${li - schr}Z`) + re(li - schr, UN, re2 - li + 2 * schr, 22);
  const lage = (a, b, o, u, fuell, w = 4.5) => { const s = y => (y - OB) / (UN - OB) * schr, z = (X, y) => X + (X - 960) / 630 * s(y); return fl(`M${P(z(a, o), o)}L${P(z(b, o), o)}L${P(z(b, u), u)}L${P(z(a, u), u)}Z`, fuell, w); };
  const ding = lage(420, 620, 698, 784, STREIF) + lage(680, 790, 704, 782, WEISS) + lin("M694 720H772M690 734H748M686 770H780", 3.5) + lage(850, 965, 706, 780, WEISS) + lin("M848 708L908 746L965 708", 4) + `<ellipse cx="1072" cy="744" rx="62" ry="27"${st(4.5, WEISS)}/><ellipse cx="1072" cy="741" rx="38" ry="15"${st(3.5, WEISS)}/>` + fl("M1040 736Q1048 708 1078 712Q1108 714 1106 736Q1074 752 1040 736Z", GRAU, 4);
  const naht = xm > start + 6 ? faden(Array.from({ length: Math.floor((xm - start) / 17) + 1 }, (_, i) => `M${r1(start + i * 17)} ${NAHT}h${r1(Math.min(9, xm - start - i * 17))}`).join(""), 1, 6) : "";
  /* Maschine von der Seite, Nadel vorn rechts: sie schiebt sich über den Tisch */
  const rad = an ? f * 34 : 34 * 14, ruck = an ? 2.2 * Math.sin(f * 2.5) : 0, umw = stopp <= f && f < stopp + 10 ? 3 * Math.sin((f - stopp) * 1.4) * (1 - (f - stopp) / 10) : 0;
  const maschine = um(xm, NAHT - 6 + ruck, umw, `${fl("M-250 26H42V44H-250Z")}${fl("M-250 26V-124Q-250 -160 -214 -160H-10Q30 -160 30 -120V-44H-22V-88H-160V26Z", INK)}${kr(-268, -108, 34, GRAU)}${um(-268, -108, rad, lin("M-28 0H28M0 -28V28", 4))}${re(-14, -44, 34, 18)}${lin(`M0 -26V${r1(-2 + 10 * stich)}`, 6)}${re(-20, 12, 40, 8, WEISS, 3.5)}${re(-86, -188, 22, 28, WEISS, 4)}${re(-90, -192, 30, 6, WEISS, 3)}${faden("M-64 -172Q-20 -196 2 -160", 1, 3.5)}${lin("M-212 -128H-122M-212 -108H-150", 4).replace(INK, WEISS)}${kr(-62, -124, 12, WEISS, 4)}`);
  /* Die Person steht hinter dem Tisch; der linke Arm liegt auf der Platte, rechts der Schalter */
  const X = 1376, Y = B - 14, druck = [1500, 758], hau = sanft(f, stopp - 14, 6), zu2 = f >= stopp - 9, frei = sanft(f, stopp + 18, 16);
  const schalter = um(druck[0], druck[1], 0, `${re(-42, -6, 84, 26)}${fl(`M-26 -6V${zu2 ? -12 : -24}Q0 ${zu2 ? -24 : -38} 26 ${zu2 ? -12 : -24}V-6Z`, GRAU)}`);
  const kabel = `<path d="M${P(xm - 236, NAHT - 160)}Q${P(xm - 200, 440)} ${P((xm + X) / 2 - 80, 500)}T${P(X - 30, 660)}" fill="none" stroke="${INK}" stroke-width="5"/>`, zufuhr = lin(`M${P(X + 60, OB + 2)}Q1448 ${OB + 16} 1470 ${druck[1] + 6}`, 5.8);
  const halt = [1494, 616], blick = (x, y, w) => um(x, y, w, `${fl("M-54 -44L0 -32L54 -44V34L0 46L-54 34Z")}${lin("M0 -32V46", 4)}${lin("M-42 -26L-12 -20M-42 -10L-12 -4M-42 6L-12 12M12 -20L42 -26M12 -4L42 -10M12 12L42 6", 3)}`), t = f - 166;
  const buch = t < 0 ? blick(halt[0] + 16, halt[1] - 34, 8 + 1.5 * Math.sin(f * .1)) : t < 20 ? blick(halt[0] + 16 + 5 * t, halt[1] - 34 - 6 * t + 1.05 * t * t, 8 + 8 * t) : "";
  const rechts = t < 0 ? { zu: halt, haelt: true } : { von: { zu: halt }, nach: f < stopp - 14 ? { zu: [druck[0], druck[1] - 120] } : { zu: [druck[0], mische(druck[1] - 120, druck[1] - 14 - (zu2 ? 14 : 28), hau)] }, t: sanft(f, 166, 12), lage: "vorn", hand: "offen" };
  let k = steht(X, 0, { y: Y, vor: .1 * hau * (1 - frei), seh: f < 150 ? [.7, .4] : f < stopp + 24 ? [-.8, .6] : [-.7, -.1], arme: [{ zu: [mische(1262, 1256, frei), mische(738, 604, frei)], lage: "vorn", hand: frei > .5 ? "offen" : "locker" }, rechts], ...(f < 150 ? { mund: "schmunzeln" } : f < stopp + 18 ? staunt : { brauen: "hoch", mund: "schief" }) });
  const strahl = f >= 166 && f < 192 ? [-40, -14, 14, 40].map(w => um(X, Y - 77 * G, w, lin("M0 -84v-28", 4.5))).join("") : "";
  return boden(230, 1690) + kabel + wer(f, 1, { ...k, wer: "p58-brille", ding: tisch + zufuhr + ding + naht + schalter + buch }) + maschine + strahl;
});

/* ---- 555 Seil durchs Nadelöhr ------------------------------------------------ */
const nadeloehr = effekt(330, f => {
  /* Nadel als Pfeiler in der Mitte, das Öhr auf Handhöhe; Seil aus drei Fäden */
  const N = 1080, OY = B - 46 * G, RO = 23, X0 = 690, nah = 860;
  const nadelH = `<path d="M${N - 34} ${B - 4}V${OY + 60}Q${N - 40} ${OY} ${N - 34} ${OY - 60}Q${N - 28} 380 ${N} 300Q${N + 28} 380 ${N + 34} ${OY - 60}Q${N + 40} ${OY} ${N + 34} ${OY + 60}V${B - 4}Z M${N - 16} ${OY}a16 ${RO + 10} 0 1 0 32 0a16 ${RO + 10} 0 1 0 -32 0Z" fill-rule="evenodd"${st(5, WEISS)}/>` + lin(`M${N + 14} 420V${OY - 70}M${N + 14} ${OY + 70}V${B - 70}`, 3) + re(N - 70, B - 14, 140, 20);
  const v1 = { von: X0, bis: nah + 20, y: B, g: G, takt: 13, schritt: 19, ab: 14 }, d1 = MENSCH.gang(0, v1).dauer, stoss1 = 14 + d1, z1 = { von: nah + 20, bis: 720, y: B, g: G, takt: 14, schritt: 16, ab: stoss1 + 18, blick: 90 }, dz = MENSCH.gang(0, z1).dauer, ab2 = stoss1 + 18 + dz + 8, v2 = { von: 720, bis: nah + 20, y: B, g: G, ab: ab2, lauf: true }, d2 = MENSCH.gang(0, v2).dauer, stoss2 = ab2 + d2, dreh = stoss2 + 26, zr = { von: nah + 20, bis: 772, y: B, g: G, takt: 12, schritt: 14, ab: dreh - 14, blick: 90 }, dr = MENSCH.gang(0, zr).dauer, faeden = dreh + dr + 14;
  let k, x; if (f < stoss1 + 18) k = MENSCH.gang(f, v1); else if (f < ab2) { k = { ...MENSCH.gang(f, z1), blick: 90 }; } else if (f < dreh - 14) k = MENSCH.gang(f, v2); else k = { ...MENSCH.gang(f, zr), blick: 90 }; x = k.x;
  const prall = f >= stoss1 && f < stoss1 + 18 ? Math.exp(-(f - stoss1) / 6) * Math.cos((f - stoss1) * .7) : 0, prall2 = f >= stoss2 && f < stoss2 + 24 ? 1.6 * Math.exp(-(f - stoss2) / 7) * Math.cos((f - stoss2) * .6) : 0, stau = Math.abs(prall) + Math.abs(prall2);
  const wackelt = 2.2 * (prall + prall2), auf = sanft(f, dreh, 34), hand = [x + 92, OY + 2], spitz = f < dreh ? Math.min(x + 178, N - 40) : x + 236;
  /* Seil: ein dicker Strang mit Schlag, hinter der Person zum Knäuel am Boden */
  const dick = 58, seilweg = `M${P(spitz, OY)}L${P(hand[0] - 20, OY + 2)}Q${P(x - 10, OY + 20)} ${P(x - 90, B - 70)}T${P(470, B - 30)}`, schlag = Array.from({ length: 10 }, (_, i) => { const a = spitz - 8 - i * 26; return a > x + 34 ? `M${P(a, OY - 26)}q-16 26 -26 52` : ""; }).join("");
  const seil = (w, f2) => `<path d="${seilweg}" fill="none" stroke="${f2}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const rolle = [0, 1, 2].map(i => `<ellipse cx="440" cy="${B - 26 - i * 34}" rx="${104 - 8 * i}" ry="34"${st(5, WEISS)}/>` + Array.from({ length: 6 }, (_, j) => lin(`M${370 + j * 26 + 4 * i} ${B - 6 - i * 34}q10 -10 8 -26`, 3)).join("")).join("") + `<ellipse cx="440" cy="${B - 98}" rx="44" ry="13"${st(4, GRAU)}/>`;
  /* Aufgedröselt: drei Fäden, einer nach dem anderen geht durchs Öhr */
  const lauf = i => sanft(f, faeden + i * 26, 24), strang = [0, 1, 2].map(i => { const t = lauf(i), yo = OY + (i - 1) * 13, sx = spitz, ey = OY + (i - 1) * 74 * auf * (1 - t), ex = mische(sx + 10, N + 250 + 40 * i, t), von = `M${P(hand[0] - 6, OY + (i - 1) * 12)}`, d = t < .02 ? `${von}Q${P(hand[0] + 50, OY + (i - 1) * 14)} ${P(ex, ey)}` : `${von}Q${P((hand[0] + N) / 2, mische(ey, yo, Math.min(1, t * 4)))} ${P(N, yo)}` + (ex > N + 4 ? `Q${P(mische(N, ex, .5), yo + 6)} ${P(ex, yo + 40 * t * (i + 1) * .7 + 12)}` : ""); return { d, i, t }; });
  const zeig = i => (i === 2 ? faden(strang[i].d, 1, 12) : `<path d="${strang[i].d}" fill="none" stroke="${INK}" stroke-width="19" stroke-linecap="round"/><path d="${strang[i].d}" fill="none" stroke="${WEISS}" stroke-width="11" stroke-linecap="round"/>`);
  const durch = strang.map(({ i, t }) => zeig(i)).join("");
  const alle = lauf(2) >= 1, stimm = f < stoss1 ? { mund: "schmunzeln" } : f < ab2 ? { ...staunt } : f < stoss2 ? { brauen: "aerger", mund: "gepresst" } : f < dreh ? { augen: "kneifen", mund: "welle" } : f < faeden + 78 ? { mund: "schmunzeln", brauen: "hoch" } : froh;
  const riegel = 16 * Math.sin(f * .7) * (f >= dreh && f < dreh + 34 ? 1 : 0), schieb = f >= faeden && !alle ? 26 * ((f - faeden) % 26 / 26 < .75 ? Math.sin(Math.PI * ((f - faeden) % 26) / 19.5) : 0) : 0;
  k = { ...k, lehne: (k.lehne || 0) + 6 * (prall + prall2) * -1 + (f >= dreh ? 4 : 0), seh: [.7, 0], ...stimm, arme: [{ zu: [hand[0] - 6 + schieb + (f >= dreh ? 14 : 0), hand[1] + riegel], haelt: true }, { zu: [hand[0] - 34 - schieb * .2, hand[1] + 8 - riegel], haelt: true }] };
  if (alle) { const t = sanft(f, faeden + 80, 14), j = MENSCH.freude(f, { blick: 90 }); k = MENSCH.misch(k, { ...k, lehne: 0, ...froh, arme: [{ zu: [hand[0] - 6, hand[1]] }, j.arme[1]] }, t); }
  const vor = f < dreh ? seil(dick, INK) + seil(dick - 10, WEISS) + `<ellipse cx="${r1(spitz)}" cy="${OY}" rx="${r1(11 + 9 * stau)}" ry="${r1(27 + 9 * stau)}"${st(5, WEISS)}/>` + lin(schlag, 3.5) + [[-1, -9], [-1, 9], [3, 0]].map(([a, b]) => kr(spitz + a, OY + b, 5, GRAU, 2.5)).join("") : "";
  const rest = f >= dreh ? `<path d="M${P(hand[0] - 8, OY + 2)}L${P(hand[0] - 34, OY + 4)}Q${P(x - 10, OY + 20)} ${P(x - 90, B - 70)}T${P(470, B - 30)}" fill="none" stroke="${INK}" stroke-width="${dick}"/><path d="M${P(hand[0] - 5, OY + 2)}L${P(hand[0] - 34, OY + 4)}Q${P(x - 10, OY + 20)} ${P(x - 90, B - 70)}T${P(470, B - 30)}" fill="none" stroke="${WEISS}" stroke-width="${dick - 10}"/>` : "";
  const bum = (a, x1) => f >= a && f < a + 12 ? [-60, -25, 25, 60].map(w => um(N - 40, OY, w - 90, lin(`M0 -${r1(50 + 4 * (f - a))}v-20`, 5))).join("") : "";
  return boden(270, 1650) + rolle + (f >= dreh ? "" : "") + (f >= dreh ? durch : "") + um(N, B, wackelt, um(-N, -B, 0, nadelH)) + (f >= dreh ? `<clipPath id="p58no"><rect x="0" y="0" width="${N}" height="1080"/></clipPath><g clip-path="url(#p58no)">${durch}</g>` + rest : vor) + wer(f, 1, { ...k, wer: "p58-zerzaust" }) + bum(stoss1) + bum(stoss2);
});

/* ---- 556 Schnittmuster auf Reisen -------------------------------------------- */
/* Bis Bild 302 wie gehabt; danach wirft die dritte Person den Bogen zurück, er segelt über die Köpfe und liegt wieder auf dem ersten Tisch */
const schnitt = effekt(376, f => {
  const T = 730, plaetze = [520, 960, 1400], ab = [8, 104, 206], NAEHT = 48;                    // je Platz: nähen, weitergeben, hochheben
  const tisch = x => re(x - 160, T, 320, 24) + re(x - 142, T + 24, 20, B - T - 24) + re(x + 122, T + 24, 20, B - T - 24);
  const bogen = (x, y, w = 0) => um(x, y, w, `${re(-62, -44, 124, 88, WEISS, 4.5)}<path d="M-42 28V-20Q-21 -34 0 -20Q21 -34 42 -20V28Z" fill="none" stroke="${INK}" stroke-width="3.4" stroke-dasharray="9 7"/>${lin("M0 -20V28", 3)}`);
  /* Weg des Bogens: steht links auf dem Tisch, geht von Hand zu Hand zum nächsten Platz */
  const steht1 = i => [plaetze[i] + (i ? -92 : 92), T - 46], mitte = i => [(plaetze[i] + plaetze[i + 1]) / 2, 610], gib = i => ab[i] + NAEHT + (i ? 20 : 4);
  let ort = steht1(0); for (const i of [0, 1]) { const g = gib(i); if (f >= g) { const t1 = sanft(f, g, 18), t2 = sanft(f, g + 22, 16), a = i ? [plaetze[i] + 34, 640] : steht1(0), m = mitte(i), z = steht1(i + 1), p = t2 > 0 ? [mische(m[0], z[0], t2), mische(m[1], z[1], t2)] : [mische(a[0], m[0], t1), mische(a[1], m[1], t1) - 40 * Math.sin(Math.PI * t1)]; ort = p; } if (i === 1 && f >= g - 16 && f < g) { const u = sanft(f, g - 16, 14), a = steht1(1); ort = [mische(a[0], plaetze[1] + 34, u), mische(a[1], 640, u)]; } }
  const HOLT = 306, WIRFT = 326, LANDET = 358, holt = sanft(f, HOLT, 9), aus = sanft(f, HOLT + 9, 9), schwung = sanft(f, WIRFT - 3, 5), WURF = [1216, 470], ZIEL = [636, T - 46]; let kippt = 0;
  if (f >= HOLT + 9) { ort = [mische(1308, 1318, aus), mische(T - 46, 560, aus)]; if (f >= WIRFT - 3) ort = [mische(1318, WURF[0], schwung), mische(560, WURF[1], schwung)]; kippt = 16 * aus - 34 * schwung; }
  if (f >= WIRFT + 2) { const u = klemme((f - WIRFT - 2) / (LANDET - WIRFT - 2), 0, 1), k = 1 - (1 - u) ** 1.25; ort = [mische(WURF[0], ZIEL[0], k), mische(WURF[1], ZIEL[1], u * u) - 900 * u * (1 - u) * (1 - .35 * u) + 14 * Math.sin(u * 13) * (1 - u)]; kippt = -18 * (1 - u) + 13 * Math.sin(u * 13) * (1 - u); }
  const fliegt = f >= WIRFT + 2 && f < LANDET, blick = f < HOLT ? 0 : sanft(f, HOLT + 4, 10);
  /* Mantel, Zelt, Drachen: oben an den Händen, dieselbe grüne Naht in der Mitte; beim Nähen flach auf dem Tisch */
  const naht = (d, t) => faden(d, t, 6);
  const stueck = [
    g => `${fl("M-88 168L-104 40L-52 0H52L104 40L88 168H56L52 82V196H-52V82L-56 168Z", STREIF)}${fl("M-46 0L0 48L46 0Z", WEISS, 4)}${naht("M0 48V192", g)}`,
    g => `${fl("M0 -42L128 186H-128Z", KARO)}${fl("M0 60L40 186H-40Z", PAPIER, 4)}${naht("M0 -38V184", g)}`,
    g => `${fl("M0 -92L86 6L0 150L-86 6Z", PUNKT)}${lin("M-86 6H86", 4)}${naht("M0 -88V146", g)}<path d="M0 150q22 22 0 44" fill="none" stroke="${INK}" stroke-width="3.5"/>${fl("M0 194l-18 -10v20zl18 -10v20z", WEISS, 3)}`], griffe = [[62, 6], [46, 30], [76, 6]], hoehe = [634, 652, 690];
  const person = (i, name, saat) => {
    const X = plaetze[i], naeht = f >= ab[i] && f < ab[i] + NAEHT, g = gib(i), hebt = i < 2 ? gib(i) + 28 : ab[i] + NAEHT + 6, h = sanft(f, hebt, 18), r = Math.sin(f * .75 + i), da = pop(f, ab[i] - 6, 10), teil = klemme((f - ab[i] - 4) / (NAEHT - 6), 0, 1), oben = mische(T - 16, hoehe[i], h), flach = mische(.13, 1, h);
    const platz = i ? 0 : -74 * sanft(f, 322, 20), S = da < .02 ? "" : `<g transform="translate(${platz ? r1(X + platz) : X + 20 * (1 - h)} ${r1(oben)}) scale(${(da * mische(.86, 1, h)).toFixed(3)} ${(da * flach).toFixed(3)})">${stueck[i](teil)}</g>`;
    const ruhe = [{ zu: [X - 70, T - 10], lage: "vorn" }, { zu: [X + 74, T - 10], lage: "vorn" }];
    let a = ruhe.map(q => ({ ...q }));
    if (naeht || (f >= ab[i] - 8 && f < ab[i] + NAEHT + 8)) { const t = sanft(f, ab[i] - 8, 8) * (1 - sanft(f, ab[i] + NAEHT, 8)); a = [{ von: ruhe[0], nach: { zu: [X - 8 - 6 * r, T - 22] }, t, lage: "vorn" }, { von: ruhe[1], nach: { zu: [X + 44 + 8 * r, T - 24 - 12 * Math.abs(r)] }, t, lage: "vorn", haelt: true }]; }
    if (i < 2 && f >= g - 20 && f < g + 36) { const t = sanft(f, g - 5, 6) * (1 - sanft(f, g + 22, 12)); a[1] = { von: a[1], nach: { zu: [Math.min(ort[0] - 40, X + 176), ort[1] + 24] }, t, lage: "vorn" }; if (i) a[0] = { von: a[0], nach: { zu: [ort[0] - 50, ort[1] + 24] }, t: sanft(f, g - 20, 5) * (1 - sanft(f, g - 1, 6)), lage: "vorn" }; }
    if (i > 0) { const g0 = gib(i - 1); if (f >= g0 + 8 && f < g0 + 50) { const t = sanft(f, g0 + 8, 12) * (1 - sanft(f, g0 + 40, 8)); a[0] = { von: a[0], nach: { zu: [Math.max(ort[0] + 46, X - 160), ort[1] + 22] }, t, lage: "vorn" }; } }
    if (h > 0) a = [-1, 1].map((s, j) => ({ von: a[j], nach: { zu: [X + s * griffe[i][0] + platz, oben + griffe[i][1] * flach + 6] }, t: sanft(f, hebt - 6, 7), lage: "vorn" }));
    if (i === 2 && f >= HOLT) { const los = sanft(f, WIRFT + 3, 12), griff1 = [ort[0] + 40, ort[1] + 26]; a[0] = { von: a[0], nach: { zu: f < WIRFT + 2 ? griff1 : [WURF[0] + 40, WURF[1] + 26] }, t: holt * (1 - los), lage: "vorn" }; }
    const nadel = naeht ? lin(`M${P(X + 42 + 8 * r, T - 28 - 12 * Math.abs(r))}L${P(X + 22 + 8 * r, T - 12 - 12 * Math.abs(r))}`, 5) : "", gibt = i < 2 && f >= g - 6 && f < g + 26, nimmt = i > 0 && f >= gib(i - 1) + 2 && f < gib(i - 1) + 44;
    const k = steht(X, 0, { y: B - 14, arme: a, seh: blick > .5 && f < LANDET + 14 ? [klemme((ort[0] - X) / 260, -1, 1), klemme((ort[1] - 420) / 260, -1, 1)] : naeht ? [.1, .8] : gibt ? [.8, .2] : nimmt ? [-.8, .2] : h > .5 ? [0, 0] : [i && f < ab[i] ? -.6 : 0, .2], ...(f >= 272 ? froh : h > .4 ? { mund: "laecheln" } : { mund: "ruhig" }) });
    const B1 = fliegt || f >= WIRFT ? (i === 0 && f >= LANDET ? bogen(...ort) : "") : f >= HOLT ? (i === 2 ? bogen(...ort, kippt) : "") : ort[0] > X - 220 && ort[0] <= X + 220 && (i === 0 ? f < gib(0) + 22 : i === 1 ? f >= gib(0) + 22 && f < gib(1) + 22 : f >= gib(1) + 22) ? bogen(...ort) : "";
    return wer(f, saat, { ...k, wer: name, ding: tisch(X) + B1 + S + nadel });
  };
  return boden(240, 1680) + person(2, "p58-schnauzer", 3) + person(1, "p58-afro", 2) + person(0, "p58-dutt", 1) + (f >= WIRFT && f < LANDET ? bogen(...ort, kippt) : "");
});

/* ---- 557 Klettverschluss ------------------------------------------------------ */
const klett = effekt(180, f => {
  /* Zwei Teile mit Klettband, das dritte mit einem Knopf */
  const Y = 560, haeng = (x, y, w, art, gr) => um(x, y, w, `${re(-150, -120, 300, 240, art === "k" ? WEISS : WEISS, 5.5)}${art === "a" ? lin("M-110 -78H40M-110 -50H70M-110 -22H20", 5) : art === "b" ? `${re(-60, -84, 84, 84, GRAU, 4.5)}${kr(66, 40, 22, WEISS, 4.5)}` : `${lin("M-60 -70H110M-60 -42H70", 5)}`}`);
  const haft = (x, s, gr) => { let q = ""; for (let i = 0; i < 9; i++) q += `M${r1(x)} ${Y - 100 + i * 25}q${s * 16} -4 ${s * 15} 9`; return re(x - (s > 0 ? 26 : 0), Y - 116, 26, 232, gr ? GRUEN : GRAU, 5) + lin(q, 4); };
  const an = 34, t = klemme(f / an, 0, 1) ** 2.2, da = f >= an, wupp = da ? 9 * Math.sin((f - an) * .9) * Math.exp(-(f - an) / 6) : 0, L = mische(330, 794, t) + wupp, R = mische(1590, 1126, t) - wupp, klick = f >= an && f < an + 10;
  /* Teil drei: vier Anläufe von oben rechts, jedes Mal rutscht es an der Kante hinab */
  const runden = [[54, 0], [96, 1], [138, 2]]; let drei = "";
  const kante = R + 150;
  for (const [ab, nr] of runden) { const u = f - ab; if (u < 0 || u >= 42) continue; const hin = klemme(u / 12, 0, 1), rutsch = u > 14 ? (u - 14) / 28 : 0, x = mische(1960, kante + 176, hin ** 1.6) + 10 * Math.sin(rutsch * 5), y = Y + 620 * rutsch ** 2.1, w = 26 * rutsch ** 1.5 * (nr % 2 ? -1 : 1); drei = um(x, y, w, `${re(-150, -120, 300, 240, WEISS, 5.5)}${lin("M-60 -70H110M-60 -42H70", 5)}<circle cx="-160" cy="0" r="27"${st(5, WEISS)}/>${[-8, 8].map(a => [-8, 8].map(b => kr(-160 + a, b, 3, INK, 2)).join("")).join("")}`) + (u >= 12 && u < 20 ? [-50, 0, 50].map(q => um(kante + 6, Y, q + 90, lin(`M0 -${44 + 3 * (u - 12)}v-16`, 5))).join("") : ""); }
  const strahl = klick ? [-1, 1].map(s => [-24, 0, 24].map(q => um(960, Y + s * 124, q + (s > 0 ? 180 : 0), lin(`M0 -${r1(14 + 5 * (f - an))}v-26`, 6))).join("")).join("") : "";
  return um(960, Y, 0, um(-960, -Y, 0, haeng(L, Y, 0, "a") + haeng(R, Y, 0, "b") + haft(L + 150 + (da ? 0 : 0), 1, da) + haft(R - 150, -1, da) + haft(kante, 1, false) + drei + strahl), 1.12);
});
Object.assign(EFFEKTE, { p58Schal: schal, p58Laufmasche: laufmasche, p58Webstuhl: webstuhl, p58Geknoepft: geknoepft, p58Geflickt: geflickt, p58Zelt: zelt, p58Naehmaschine: naehmaschine, p58Nadeloehr: nadeloehr, p58Schnitt: schnitt, p58Klett: klett });
}
