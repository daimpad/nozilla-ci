/* Paket 56: Verwandte des Orakels. Feierliche Instanzen mit einer komischen Schwachstelle: erst Würde, Pause, dann die Wendung.
   Alle zehn stehen flach auf einer Platte (NATUR.platte), Figuren aus MENSCH, große Hände aus handZeichnen. */
"use strict";
{
const RUND = Math.PI / 180, B = 792;                              // B: Höhe, auf der Füße und Dinge stehen
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const weich = t => { const u = klemme(t); return u * u * (3 - 2 * u); };
const sanft = (f, ab, n) => weich((f - ab) / n);
const li = (d, w = 3.2, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${mehr}/>`;
const fl = (d, w = 5, fuell = WEISS, mehr = "") => `<path d="${d}" fill="${fuell}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${mehr}/>`;
const re = (x, y, b, h, w = 5, fuell = WEISS, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fuell}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const kr = (x, y, r, w = 5, fuell = WEISS) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(r, 0))}" fill="${fuell}" stroke="${INK}" stroke-width="${w}"/>`;
const um = (x, y, g, innen, dreh = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(dreh)}) scale(${Array.isArray(g) ? g.map(q => q.toFixed(3)).join(" ") : g.toFixed(3)})">${innen}</g>`;
const buehne = (id, l = 120, r = 1800, mehr = {}) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>` + NATUR.platte(l, r, B, { tiefe: 110, dicke: 18, seite: `url(#${id})`, ...mehr });
const setze = (el, svg) => { if (el.p56 !== svg) { el.p56 = svg; el.innerHTML = svg; } };
/* Sprech- oder Denkblase: Ellipse um (x, y), Spitze bei (sx, sy) */
const blase = (x, y, a, b, sx, sy, w = 5) => { const m = Math.atan2((sy - y) / b, (sx - x) / a), d = Math.min(0.3, 26 / Math.min(a, b)), p = q => [x + a * Math.cos(q), y + b * Math.sin(q)]; return fl(`M${ecken([p(m + d)])}A${r1(a)},${r1(b)} 0 1 1 ${ecken([p(m - d)])}L${ecken([[sx, sy]])}Z`, w); };
const plopp = (f, ab, n = 9) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; };
const strahlen = (x, y, r0, r2, a0, a1, n, w = 6) => { let d = ""; for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * (n > 1 ? i / (n - 1) : 0)) * RUND; d += `M${ecken([[x + r0 * Math.cos(a), y + r0 * Math.sin(a)]])}L${ecken([[x + r2 * Math.cos(a), y + r2 * Math.sin(a)]])}`; } return li(d, w); };
const fragezeichen = (x, y, g, w = 11) => um(x, y, g, li("M-17,-22a18,18 0 1 1 26,17q-9,5 -9,17", w / g) + `<circle cx="0" cy="${30}" r="${r1(w / g * 0.68)}"/>`);
/* Figur: Haltungen, Drehen mit umgesetzten Füßen und Gehen aneinandergereiht (wie in p7).
   spiel(f, start, [[ab, dauer, { … }], [ab, "geh", x, { takt, schritt }], …]) */
const fussstand = (x, y, g, blick) => MENSCH.stand(x, y, blick, g);
function spiel(f, start, liste) {
  let P = { g: 3.3, blick: 0, y: B, arme: [{}, {}], mund: "froh", ...start };
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const o = { von: [P.x, P.y], bis: [q, mehr.y ?? P.y], g: P.g, ab, ...mehr }; delete o.y; delete o.arme;
      const s = MENSCH.gang(f, o), d = f - ab, haelt = mehr.arme;
      if (d < s.dauer) { const an = Math.min(d / 8, (s.dauer - d) / 8, 1); return MENSCH.antritt(P, { ...s, arme: [0, 1].map(i => haelt ? haelt[i] || s.arme[i] : ({ von: P.arme[i] || {}, nach: s.arme[i], t: MENSCH.weich(an) })), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) }, d); }
      P = { ...P, x: q, y: mehr.y ?? P.y, blick: s.blick };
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
const mensch = p => MENSCH.stelle(p).svg;
/* Nur die Arme, soweit sie vor dem Körper liegen: über einen Tisch oder ein Ding gezeichnet, das die Figur davor hat */
const arme = p => MENSCH.stelle({ ...p, arme: p.arme.map(a => ({ ...a, lage: "vorn" })), hinten: "", vorn: "", ding: "@@" }).svg.split("@@")[1];

/* ---- 526 Kristallkugel mit Wackelkontakt -------------------------------- */
const p56kugel = {
  n: 255, K: [1255, 345, 212], D: 446,
  baue(svg) {
    const [x, y, r] = this.K;
    svg.innerHTML = buehne("p56k-r", 130, 1620) + `<defs><clipPath id="p56k-c"><circle cx="${x}" cy="${y}" r="${r - 3}"/></clipPath></defs><g></g>`; this.g = svg.lastElementChild;
  },
  /* Die Zukunft: eine Stadt mit Türmen, Fahne und Rakete */
  zukunft(f) {
    const [x, y] = this.K, t = (dx, b, h, dach) => re(x + dx - b / 2, y + 96 - h, b, h, 4) + dach(x + dx, y + 96 - h, b) + li(Array.from({ length: Math.floor((h - 20) / 26) }, (_, i) => `M${r1(x + dx - b * 0.2)},${r1(y + 96 - h + 22 + i * 26)}h${r1(b * 0.4)}`).join(""), 4), rund = (a, b, c) => fl(`M${a - c / 2},${b}a${c / 2},${c / 2} 0 0 1 ${c},0Z`, 4), spitz = (a, b, c) => fl(`M${a - c / 2},${b}L${a},${b - c}L${a + c / 2},${b}Z`, 4), q = Math.sin(f / 9) * 4;
    return `<g transform="translate(${x} ${y}) scale(1.16) translate(${-x} ${-y})">` + strahlen(x, y + 96, 178, 260, 196, 344, 11, 5) + t(-92, 44, 92, spitz) + t(92, 48, 108, rund) + t(-38, 52, 148, rund) + t(38, 40, 112, spitz) + li(`M${x - 38},${y - 78}v-34`, 4) + fl(`M${x - 38},${y - 112}l34,9l-34,11Z`, 3.5)
      + um(x + 104, y - 62 + q, 0.9, fl("M0,-44C24,-22 24,14 14,32H-14C-24,14 -24,-22 0,-44Z", 4) + kr(0, -10, 9, 4) + fl("M-16,14L-32,36L-13,30Z M16,14L32,36L13,30Z", 4) + li("M-7,42v12M7,42v12", 5), 14) + fl(`M${x - 200},${y + 96}H${x + 200}V${y + 200}H${x - 200}Z`, 4) + "</g>";
  },
  zeige(f) {
    const [x, y, r] = this.K, D = this.D;
    // Kontakt: anfangs flackert er und bricht ab, mit der Hand am Stecker hält er, ohne sie nicht
    const flackert = (ab, l) => l.includes(Math.floor((f - ab) / 2)), an = f < 34 || (f < 50 && flackert(34, [1, 2, 4, 7])) || (f >= 162 && f < 172 && flackert(162, [0, 2, 3])) || (f >= 172 && f < 203) || (f >= 217 && f < 223 && flackert(217, [0, 2])) || f >= 223;
    const zeigt = f < 60 ? "zukunft" : "selbst", halt = f >= 160 && f < 203 || f >= 215, zu = [D - 58, 604];
    const p = spiel(f, { x: 830, g: 3.6, blick: 90, augen: "froh", arme: [{ winkel: [34, 62], hand: "offen" }, { winkel: [44, 66], hand: "offen" }], kopf: { neig: -6 }, saat: 4 }, [
      [36, 8, { augen: "gross", brauen: "hoch", mund: "o" }], [52, 8, { augen: "punkt", brauen: "sorge", mund: "klein", arme: [{}, {}], kopf: { neig: 0 } }], [60, 12, { blick: 270 }],
      [72, "geh", 286, { takt: 8, schritt: 21 }], [146, 10, { blick: 90 }], [150, 11, { arme: [{ winkel: [-6, 14] }, { zu, hand: "faust" }], lehne: 5 }],
      [172, 6, { augen: "gross", brauen: "hoch", mund: "froh" }], [186, 10, { augen: "punkt", brauen: "skeptisch", mund: "schief" }], [201, 7, { arme: [{ winkel: [-6, 14] }, { winkel: [38, 70], hand: "offen" }], lehne: 0, brauen: "hoch", mund: "o" }], [209, 7, { arme: [{ winkel: [-6, 14] }, { zu, hand: "faust" }], lehne: 5 }], [226, 10, { brauen: "skeptisch", mund: "gerade" }]]);
    const zieh = halt ? 1 : 0, wackel = halt ? 0 : (f < 60 ? 5 + 3 * Math.sin(f * 0.9) * (f < 50 ? 1 : 0) : 9), sx = D - 52 - (halt ? 0 : 9), sy = 604;
    const stecker = um(sx, sy, 1, li("M24,-9H52M24,9H52", 6) + fl("M-24,-21H12Q26,-21 26,0T12,21H-24Z", 5, GRUEN) + re(-36, -8, 14, 16, 4), wackel);
    const funke = an && !halt && f < 60 || (f >= 34 && f < 50) ? strahlen(D - 20, sy - 22, 8, 28, -140, -40, 3, 4.5) : "";
    const kabel = li(`M${r1(sx - 36)},${sy + (halt ? 0 : -5)}C${r1(sx - 92)},${sy + 4} ${sx - 70},${B - 4} ${D + 40},${B + 14}C${D + 260},${B + 34} ${x - 330},${B - 14} ${x - 120},${B - 12}C${x - 60},${B - 12} ${x - 40},${B - 40} ${x - 40},700`, 8);
    const pfosten = re(D - 14, sy - 26, 16, 52, 4.5) + re(D, 560, 74, B - 560, 5) + re(D - 9, 540, 92, 22, 5) + li(`M${D + 18},590V${B - 24}M${D + 56},590V${B - 24}`, 3);
    // Tisch mit Tuch, Fuß der Kugel
    const tx = x - 205, tuch = fl(`M${tx},600H${x + 205}L${x + 232},706Q${x + 200},742 ${x + 168},706Q${x + 126},752 ${x + 84},706Q${x + 42},752 ${x},706Q${x - 42},752 ${x - 84},706Q${x - 126},752 ${x - 168},706Q${x - 200},742 ${x - 232},706Z`, 5) + li(`M${x - 168},706L${x - 150},620M${x - 84},706L${x - 76},620M${x},706V620M${x + 84},706L${x + 76},620M${x + 168},706L${x + 150},620`, 3.2);
    const tisch = [-1, 1].map(q => fl(`M${x + q * 120},700L${x + q * 142},${B}h${q * -20}L${x + q * 92},700Z`, 5)).join("") + tuch + re(x - 214, 584, 428, 20, 5) + fl(`M${x - 118},584Q${x - 96},548 ${x - 104},520H${x + 104}Q${x + 96},548 ${x + 118},584Z`, 5) + li(`M${x - 100},556H${x + 100}`, 3.2);
    const szene = innen => kabel + tisch + innen + mensch(p) + pfosten + stecker + funke + arme({ ...p, arme: [{ ...p.arme[0], lage: "hinten" }, p.arme[1]] });
    const kugel = (tiefe) => {
      let bild = `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="${an ? WEISS : INK}"/>`;
      if (an && zeigt === "zukunft") bild += this.zukunft(f);
      else if (an) bild += tiefe < 1 ? `<g transform="translate(${x} ${y + 4}) scale(.76) translate(-${D - 92} -632)">${szene(kugel(tiefe + 1))}${li(`M240,${B}H1560`, 5)}</g>` : "";
      return kr(x, y, r, 6) + `<g clip-path="url(#p56k-c)">${bild}</g>` + kr(x, y, r, 6, "none") + li(`M${x - 162},${y - 62}A174,174 0 0 1 ${x - 88},${y - 150}`, 8, an ? "" : ` style="stroke:${WEISS}"`);
    };
    setze(this.g, szene(kugel(0)));
  }
};

/* ---- 527 Sphinx am Eingang ---------------------------------------------- */
const p56sphinx = {
  n: 272,
  baue(svg) { svg.innerHTML = buehne("p56x-r", 130, 1800) + "<g></g>"; this.g = svg.lastElementChild; },
  /* Bilder der Felder, je um (0, 0), rund 60 hoch: 0 Ampel, 1 nur ihr Mast, 2 Baum, 3 Haus, 4 Wolke, 5 Bus, 6 Laterne */
  feld(k) {
    return [() => li("M0,14V32", 5) + re(-13, -30, 26, 46, 4) + kr(0, -20, 5, 3) + kr(0, -7, 5, 3) + kr(0, 6, 5, 3), () => li("M-20,-32V32", 6) + re(-36, -32, 12, 22, 3.6) + li("M-20,-26H4", 5), () => li("M0,8V32", 5) + kr(0, -8, 20, 4), () => fl("M-22,30V-4L0,-26L22,-4V30Z", 4) + re(-7, 10, 14, 20, 3.4), () => NATUR.wolke(0, 14, 58, 30, { strich: 4 }), () => re(-28, -18, 56, 36, 4) + li("M-28,0H28M-10,-18V0M10,-18V0", 3.4) + kr(-14, 20, 7, 4) + kr(14, 20, 7, 4), () => li("M0,-20V32M0,-20H18", 5) + fl("M8,-20h20l-4,12h-12Z", 3.6)][k]();
  },
  /* Taube von der Seite, Füße bei (x, y), schaut nach rechts */
  taube(x, y, g, o) {
    const L = 15, fuss = [0, 1].map(i => { const u = o.weg / (2 * L) + i / 2, k = Math.floor(u), r = u - k, t = o.geht ? klemme((r - 0.5) * 2) : 0; return [(k * 2 * L - i * L) - o.weg + 2 * L * weich(t) + L / 2, -7 * Math.sin(Math.PI * t)]; });
    if (!o.geht && !o.weg) { fuss[0][0] = -4; fuss[1][0] = 5; }
    const beine = fuss.map(([a, b], i) => li(`M${i ? 4 : -3},-20L${r1(a)},${r1(b - 2)}l9,2M${r1(a)},${r1(b - 2)}l-6,2`, 4.5 / g * 1.1)).join(""), w = 5 / g, kx = 24 + o.vor, ky = -74 + o.tief;
    const leib = `M${r1(kx - 11)},${r1(ky + 4)}C${r1(kx - 14)},${r1(-52 + o.tief * 0.3)} -8,-52 -30,-40L-62,-30Q-66,-22 -54,-21L-34,-22C-22,-12 10,-10 23,-22C34,-34 ${r1(kx + 13)},${r1(-50 + o.tief * 0.5)} ${r1(kx + 12)},${r1(ky + 4)}Z`;
    return um(x, y, g, beine + fl(leib, w) + `<g transform="rotate(${r1(o.neig)} ${r1(kx)} ${r1(ky)})">` + fl(`M${r1(kx + 9)},${r1(ky - 3)}L${r1(kx + 25)},${r1(ky + 3)}L${r1(kx + 9)},${r1(ky + 6)}Z`, w * 0.8) + `<circle cx="${r1(kx)}" cy="${r1(ky)}" r="13" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(w)}"/><path d="M${r1(kx - 9.5)},${r1(ky + 7)}L${r1(kx - 3)},${r1(ky + 16)}L${r1(kx + 9.5)},${r1(ky + 7)}Z" fill="${WEISS}"/>` + (o.zu ? li(`M${r1(kx + 1)},${r1(ky - 2)}h7`, w * 0.8) : `<circle cx="${r1(kx + 4)}" cy="${r1(ky - 2)}" r="3"/>`) + "</g>" + li("M-32,-34C-18,-22 4,-24 12,-38C2,-46 -14,-46 -26,-41M-22,-31q12,5 22,-1", w * 0.75) + li(`M${r1(kx - 10)},${r1(ky + 18)}q9,6 20,1`, w * 0.7));
  },
  /* Vorderbein von der Schulter S zur Pfote P mit drei Zehen; kipp dreht die Pfote */
  bein(S, P, kipp, biegt) {
    const m = [(S[0] + P[0]) / 2 + biegt[0], (S[1] + P[1]) / 2 + biegt[1]], d = `M${ecken([S])}Q${ecken([m, P])}`;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="76" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="65" stroke-linecap="round"/>` + um(P[0], P[1], 1, fl("M34,-20C40,2 38,30 18,30H-34C-58,30 -62,2 -44,-10C-34,-18 -32,-24 -30,-32", 5.5), kipp) + `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="65"/>` + um(P[0], P[1], 1, li("M-40,29q-2,-15 8,-21M-18,30q-2,-14 7,-20", 4), kipp);
  },
  zeige(f) {
    const K = [1150, 300], S = [1052, 604], U = [1000, B - 14];
    // Tatze: 0 sperrt, 1 große Geste nach oben, 2 höflich angehoben
    const gross = sanft(f, 14, 14) * (1 - klemme((f - 46) / 7) ** 2), hebt = sanft(f, 166, 9) * (1 - sanft(f, 212, 10)), HO = [884, 342], HB = [930, 640];
    const P = [mische(mische(U[0], HO[0], gross), HB[0], hebt), mische(mische(U[1], HO[1], gross), HB[1], hebt)], kipp = mische(0, 112, gross) + 22 * hebt, biegt = [mische(16, -120, gross) + 20 * hebt, mische(0, 150, gross) - 26 * hebt];
    const bums = f >= 53 && f < 64 ? 7 * Math.exp(-(f - 53) / 3) * Math.cos((f - 53) * 1.7) : 0;
    const zu = MENSCH.lid(f, 9), redet = f >= 18 && f < 46, streng = f >= 64 && f < 158 || f >= 226, mild = f >= 160 && f < 218, bl = f < 60 ? -0.5 : mild ? klemme((TX(f) - K[0]) / 260, -1, 1) : -0.8, unten = mild ? 5 : f >= 60 ? 3 : 0;
    function TX(q) { return q < 74 ? 372 : q < 146 ? 372 + (q - 74) * 7.2 : q < 176 ? 890 : Math.min(890 + (q - 176) * 10.4, 1800); }
    // Leib auf dem Sockel, Kopf von vorn mit Kopftuch
    const sockel = re(1000, 650, 560, B - 640, 5.5) + re(980, 624, 600, 30, 5.5) + li(`M1040,690H1520M1040,${B - 24}H1520`, 3.2) + [0, 1, 2, 3, 4].map(i => { const x = 1130 + i * 88; return [() => kr(x, 726, 16, 4), () => li(`M${x - 20},740l20,-30l20,30Z`, 4), () => li(`M${x - 22},716q11,-12 22,0t22,0M${x - 22},736q11,-12 22,0t22,0`, 4), () => li(`M${x},706v40M${x - 14},718h28`, 4.5), () => li(`M${x - 20},726q20,-24 40,0q-20,24 -40,0Z`, 4) + kr(x, 726, 5, 3)][i](); }).join("");
    const wedel = 10 * Math.sin(f / 9), schwanz = `<path d="M1528,600C1620,600 1640,520 ${r1(1600 + wedel)},470" fill="none" stroke="${INK}" stroke-width="28" stroke-linecap="round"/><path d="M1528,600C1620,600 1640,520 ${r1(1600 + wedel)},470" fill="none" stroke="${WEISS}" stroke-width="18" stroke-linecap="round"/>` + um(1600 + wedel, 462, 1, fl("M-18,14C-30,-14 -10,-40 6,-48C22,-30 28,-6 16,14Z", 5), wedel / 2);
    const leib = schwanz + fl("M1004,624C994,520 1006,430 1046,392H1262C1300,430 1350,470 1420,474C1500,482 1556,520 1556,624Z", 5.5) + li("M1400,624C1386,552 1424,512 1482,518", 4.5) + fl("M1366,624C1358,596 1382,586 1408,588H1496V624Z", 5) + li("M1386,622q-2,-14 8,-20M1410,622q-2,-14 8,-20", 4);
    // Kopf wie aus dem Block gehauen: nur gerade Kanten, fast so groß wie der Leib
    const X = K[0], Y = K[1] + bums, zu_ = l => "M" + l.map(([a, b]) => `${r1(X + a)},${r1(Y + b)}`).join("L"), beide = l => [-1, 1].map(q => zu_(l.map(([a, b]) => [a * q, b]))).join(""), flach = l => [...l, ...l.map(([a, b]) => [-a, b]).reverse()];
    const aussen = b => b < 0 ? 178 + b * 0.146 : b < 110 ? 178 + b * 0.327 : 214 + (b - 110) * 0.09;
    const tuch = fl(zu_([...flach([[-70, -214], [-134, -178], [-164, -96], [-178, 0], [-214, 110], [-226, 244], [-114, 244], [-128, 100]]).slice(0, 8), [128, 100], [114, 244], [226, 244], [214, 110], [178, 0], [164, -96], [134, -178], [70, -214]]) + "Z", 6)
      + li([-48, -4, 40, 84, 128, 172, 214].map(b => beide([[aussen(b) - 4, b], [b < 90 ? 134 : 128 - (b - 100) * 0.1, b + 16]])).join("") + beide([[116, -122], [98, -194]]) + beide([[74, -122], [62, -210]]) + beide([[34, -122], [30, -212]]) + beide([[142, -92], [162, -100]]), 4.2);
    const auge = q => {
      const x = 60, y = -16, zz = Math.max(zu, streng ? 0.5 : mild ? 0.08 : 0.26), P_ = l => l.map(([a, b]) => [q * (x + a), y + b]), oben = [[-34, 4], [-14, -20], [16, -22], [38, 0]], unten_ = [[18, 17], [-16, 17]], lid = [[16, mische(-22, 15, zz)], [-14, mische(-20, 15, zz)]];
      const px = klemme(q * x + bl * 15, q * x - 20 + 2 * q, q * x + 20 + 2 * q);
      return fl(zu_(P_([...oben, ...unten_])) + "Z", 5) + (zz < 0.85 ? `<circle cx="${r1(X + px)}" cy="${r1(Y + y + 1 + unten)}" r="11.5"/>` : "") + fl(zu_(P_([...oben, ...lid])) + "Z", 5) + li(zu_(P_([[-34, 4], ...lid.slice().reverse(), [38, 0]])), 7.5) + li(zu_(P_([[-34, 4], ...unten_.slice().reverse(), [38, 0], [60, 8]])), 5)
        + li(zu_(P_([[-40, streng ? -34 : mild ? -52 : -42], [-6, streng ? -42 : -56], [34, -50], [54, -34]])), 11);
    };
    const auf = redet ? 5 + 11 * Math.abs(Math.sin((f - 18) / 3.8)) : 0, mw = mild ? -7 : streng ? 4 : 0;
    const gesicht = [-1, 1].map(q => fl(zu_([[126, -44], [158, -56], [166, -18], [152, 30], [128, 28]].map(([a, b]) => [a * q, b])) + "Z", 5)).join("") + li(beide([[146, -38], [150, -10], [140, 12]]), 3.6)
      + fl(zu_([[-24, 146], [24, 146], [34, 232 + auf * 0.6], [-34, 232 + auf * 0.6]]) + "Z", 5) + li([176, 200].map(b => zu_([[-27 - (b - 170) * 0.1, b], [27 + (b - 170) * 0.1, b]])).join(""), 4)
      + fl(zu_(flach([[-126, -110], [-134, -8], [-122, 62], [-76, 132], [-42, 156]])) + "Z", 6) + li(beide([[124, 58], [88, 36], [74, 104], [80, 126]]), 4)
      + re(X - 136, Y - 122, 272, 28, 5.5) + fl(zu_(flach([[-15, -96], [-24, -142], [0, -176]].slice(0, 2)).slice(0, 2).concat([[0, -178], [24, -142], [15, -96]])) + "Z", 4.5) + li(zu_([[-8, -140], [-8, -139]]) + zu_([[8, -140], [8, -139]]) + zu_([[-9, -114], [9, -114]]), 4.5)
      + auge(-1) + auge(1) + fl(zu_([[-11, -40], [-17, 34], [-28, 56], [-13, 68], [13, 68], [28, 56], [17, 34], [11, -40]]), 5) + li(beide([[13, 68], [17, 34]]), 3.6)
      + fl(zu_([[-46, 100 + mw], [-17, 92], [0, 97], [17, 92], [46, 100 + mw], [26, 113 + auf * 1.6], [-26, 113 + auf * 1.6]]) + "Z", 5, auf > 6 ? "url(#p56x-r)" : WEISS) + (auf > 6 ? "" : li(zu_([[-46, 100 + mw], [-14, 102], [14, 102], [46, 100 + mw]]), 4.5));
    // Tor hinten rechts
    const tor = fl(`M1604,${B - 60}V420H1784V${B - 60}Z`, 5.5, INK) + re(1580, 392, 228, 34, 5.5) + re(1590, 426, 34, B - 484, 5), pfosten = re(1764, 426, 34, B - 484, 5);
    // Tafel mit neun Feldern: schießt nach dem Tatzenschlag aus dem Boden, tauscht später die Bilder
    const hoch = plopp(f, 56, 13), TY = 470, TXL = 672, z = 74, saetze = [[0, 2, 3, 0, 5, 4, 3, 1, 6], [6, 0, 3, 5, 2, 0, 0, 1, 4]], gewaehlt = f >= 230 ? [] : [[0, 118], [3, 128]].filter(q => f >= q[1]).map(q => q[0]);
    const tafel = hoch <= 0 ? "" : `<g transform="translate(0 ${r1((1 - hoch) * 380)})">` + li(`M${TXL + z * 1.5},${TY + 3 * z}V${B + 30}`, 14) + `<ellipse cx="${TXL + z * 1.5}" cy="${B - 26 - r1((1 - hoch) * 380)}" rx="30" ry="6"/>` + re(TXL - 12, TY - 12, 3 * z + 24, 3 * z + 24, 6) + saetze[0].map((_, i) => { const x = TXL + (i % 3) * z + z / 2, y = TY + Math.floor(i / 3) * z + z / 2, t = klemme((f - 224 - (i % 3) * 2 - Math.floor(i / 3)) / 10), s = Math.abs(Math.cos(Math.PI * t)), k = saetze[t > 0.5 ? 1 : 0][i], an = gewaehlt.includes(i); return um(x, y, [Math.max(s, 0.03), 1], re(-z / 2 + 3, -z / 2 + 3, z - 6, z - 6, an ? 7 : 3.4) + `<g transform="scale(.82)">${this.feld(k)}</g>` + (an ? re(4, 4, 28, 28, 3.6) + li("M10,18l6,7l11,-14", 5) : "")); }).join("") + "</g>", schnitt = `<clipPath id="p56x-c"><rect x="600" y="0" width="400" height="${B - 19}"/></clipPath><g clip-path="url(#p56x-c)">${tafel}</g>`;
    // Figur: kommt an, staunt, tippt Felder an, zögert beim Mast
    const mitte = i => [TXL + (i % 3) * z + z / 2 - (i === 7 ? 24 : 8), TY + Math.floor(i / 3) * z + z / 2 + 8], tipp = i => ({ arme: [{}, { zu: mitte(i), hand: "zeigen" }] });
    const p = spiel(f, { x: 420, y: B + 8, blick: 90, g: 3.4, saat: 2, mund: "klein", kopf: { neig: -7 }, arme: [{}, {}] }, [[16, 8, { augen: "gross", mund: "o" }], [54, 6, { kruemme: 6 }], [64, 8, { kruemme: 0, brauen: "hoch", kopf: { neig: 0 } }], [72, "geh", 594, { takt: 8, schritt: 22 }], [107, 11, tipp(0)], [122, 6, tipp(3)], [134, 8, { ...tipp(7), brauen: "skeptisch", mund: "schief", lehne: 14, augen: "punkt" }], [144, 6, tipp(6)], [152, 7, tipp(7)], [172, 8, { lehne: 4, arme: [{}, { winkel: [34, 74], hand: "locker" }] }], [186, 10, { augen: "gross", mund: "o", brauen: "hoch", arme: [{}, {}], lehne: 0 }], [232, 8, { brauen: "sorge", mund: "welle", augen: "punkt", kruemme: 12, kopf: { neig: 8 } }]]);
    if (f >= 176 && f < 226) p.seh = [1, 0.5];
    // Taube
    const tx = TX(f), geht = (f >= 74 && f < 146) || f >= 176, pickt = f < 74 ? Math.max(Math.sin(f / 5.2), 0) ** 2 : 0, wartet = f >= 146 && f < 176, vor = geht ? 5 * Math.sin(tx / 15 * Math.PI) : 0, ty = f < 176 ? B + 46 : mische(B + 46, B - 52, weich((tx - 1340) / 270));
    const t1 = tx > 1795 ? "" : this.taube(tx, ty, mische(1.45, 1.15, weich((tx - 1340) / 270)), { weg: (tx - 372) / 1.45, geht, vor: vor + pickt * 14, tief: pickt * 42, neig: pickt * 55 + (wartet && f > 154 ? -14 : 0), zu: MENSCH.lid(f, 13) > 0.5 }), drin = tx > 1590;
    setze(this.g, tor + (drin ? `<clipPath id="p56x-t"><rect x="0" y="0" width="1781" height="1080"/></clipPath><g clip-path="url(#p56x-t)">${t1}</g>` : "") + pfosten + sockel + leib + tuch + gesicht + schnitt + mensch(p) + this.bein(S, P, kipp, biegt) + (drin ? "" : t1) + (f >= 53 && f < 63 ? strahlen(U[0] - 10, B + 4, 74, 104, 184, 356, 8, 6) : ""));
  }
};

/* ---- 528 Riesiger Glückskeks -------------------------------------------- */
/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
const p56keks = {
  n: 262, varianten: { daumen: "Auf dem Zettel ein Daumen nach oben", wochen: "Auf jedem Zettel dieselbe Frist" }, TEXTE: { wochen: ["3", "WOCHEN"] },
  baue(svg, v) { this.v = v; svg.innerHTML = buehne("p56g-r", 230, 1690) + "<g></g>"; this.g = svg.lastElementChild; },
  /* Eine Hälfte, s −1 links, 1 rechts; Bruchkante bei x = 0 */
  haelfte(s, offen) {
    const m = p => ecken(p.map(q => [q[0] * s, q[1]])), form = `M${m([[0, -168]])}C${m([[120, -196], [262, -130], [286, -10]])}C${m([[300, 62], [262, 128], [196, 132]])}C${m([[126, 136], [70, 96], [0, 62]])}`, bruch = [[10, 34], [-8, -2], [12, -44], [-10, -88], [14, -128], [0, -168]].map(p => [p[0] * s, p[1]]);
    return (offen ? fl(`${form}L${ecken(bruch)}Z`, 6) + fl(`M${ecken([[0, 62], ...bruch])}L${m([[24, -140], [38, -70], [28, -10], [32, 46]])}Z`, 4, "url(#p56g-r)") : fl(form, 6))
      + li(`M${m([[36, -122]])}C${m([[150, -130], [222, -76], [236, 8]])}M${m([[206, 84]])}Q${m([[128, 84], [44, 22]])}`, 4) + [[150, -60], [110, -20], [176, 20], [70, -80], [120, 40]].map(([a, b]) => `<circle cx="${a * s}" cy="${b}" r="3.4"/>`).join("");
  },
  /* Der Zettel: immer derselbe Daumen */
  zettel: v => v === "wochen" ? re(-78, -104, 156, 208, 5) + wort(p56keks.TEXTE.wochen[0], 0, -36, 104) + wort(p56keks.TEXTE.wochen[1], 0, 42, 37) + li("M-40,84H40", 4) : re(-78, -104, 156, 208, 5) + `<g>${p56keks.daumen}</g>` + li("M-40,84H40", 4),
  zeige(f) {
    if (!p56keks.daumen) p56keks.daumen = handZeichnen({ haltung: "daumen", ansicht: "flaeche", dreh: 270, x: -4, y: 22, g: 0.3, arm: 60, strich: 4.2, an: "mitte" }).ganz;
    const G = 3.4, XL = 640, XR = 1280, mitte = 960, KY = 520, runde = f < 126 ? 0 : 1, t = f - (runde ? 126 : 0) + (runde ? 0 : 20);
    // Zeiten einer Runde: 0 fällt herein, 20 gehalten, 26 bis 48 gezogen, 48 bricht, 52 bis 84 Zettel
    const faellt = klemme(t / 14), kommt = runde ? (1 - faellt ** 2) * -620 : 0, federt = runde && t >= 14 && t < 30 ? 14 * Math.sin((t - 14) / 16 * Math.PI) : 0, zieht = sanft(t, 26, 22), bricht = t >= 48, weg_ = bricht ? 74 * (1 - Math.exp(-(t - 48) / 2)) : 0, bebt = zieht > 0 && !bricht ? 2.5 * zieht * Math.sin(f * 2.4) : 0;
    // Die Schalen fliegen den beiden über die Schulter aus dem Bild
    const w = Math.max(t - 50, 0), flug = [10 * w + 1.1 * w * w, -40 * w + 1.05 * w * w], hy = KY + kommt + federt, dx = 10 * zieht + weg_;
    const keks = bricht ? (w > 31 ? "" : [-1, 1].map(s => um(mitte + s * (dx + flug[0]), hy + flug[1], 1, this.haelfte(s, 1), s * (8 * (1 - Math.exp(-(t - 48) / 4)) + 6 * w))).join("")) : um(mitte + bebt, hy, 1, this.haelfte(-1) + this.haelfte(1) + (zieht > 0.4 ? li(`M0,-168L${zieht > 0.6 ? "14,-128L-10,-88" : "8,-144"}${zieht > 0.8 ? "L12,-44L-8,-2" : ""}`, 4.5) : ""));
    const kruemel = bricht || runde ? Array.from({ length: 9 }, (_, i) => { const v = (zufall(i + 3) - 0.5) * 17, u = -9 - 9 * zufall(i + 20), z = bricht ? t - 48 : 99, y = Math.min(KY - 40 + u * z + 0.95 * z * z, B - 6 + 10 * zufall(i)); return kr(mitte + v * Math.min(z, 21), y, 5 + 5 * zufall(i + 40), 3.5); }).join("") : "";
    // Greifpunkte am Keks: solange er ganz ist und bis zum Loslassen
    const greift = (s, u) => [mitte + s * (252 + dx), hy + u];
    // Zettel der Runde: springt heraus, schaukelt herab in die Hände
    const zz = klemme((t - 48) / 38), ziel = runde ? [XR - 142, 580] : [XL + 142, 580], hoch = t < 48 ? null : t < 62 ? [mitte, mische(KY - 20, 250, 1 - (1 - (t - 48) / 14) ** 2)] : [mische(mitte, ziel[0], weich((t - 62) / 26)) + 40 * Math.sin((t - 62) / 26 * PI2) * (1 - klemme((t - 62) / 26)), mische(250, ziel[1], sanft(t, 62, 26))], kippt = t < 88 ? 14 * Math.sin((t - 48) / 7) * (1 - klemme((t - 60) / 28)) : 0;
    const A = { x: XL, y: B, g: G, blick: 90, wer: "", saat: 2 }, C = { x: XR, y: B, g: G, blick: 270, wer: "p56-dutt", saat: 6 };
    const rand = (z, s) => [[z[0] + s * 78, z[1] - 34], [z[0] + s * 78, z[1] + 40]];
    // eigener Zettel nach der ersten Runde: links am Körper gehalten
    const eigen = [XL - 150, 590], u1 = sanft(f, 112, 16), zA = f < 88 - 20 ? null : runde || f >= 112 ? [mische(XL + 142, eigen[0], u1), mische(580, eigen[1], u1) - 60 * Math.sin(Math.PI * u1)] : null;
    const pA = { ...A, blick: f < 112 ? 90 : mische(90, 40, u1) }, pC = { ...C };
    const ruhe = [{}, {}], fass = sanft(t, runde ? 12 : -9, 8) * (1 - sanft(t, 51, 8)), lesen = sanft(t, 76, 12);
    const arm = (von, nach, u) => u <= 0 ? von : u >= 1 ? nach : { von, nach, t: u, hand: (u > 0.5 ? nach : von).hand };
    // links: beide Hände am Keks, dann am Zettel; in der zweiten Runde hält die hintere Hand den eigenen Zettel
    const hy0 = KY;
    if (!runde) {
      const h = [mitte - 252 - 84, 0]; if (t < 52) h[0] = greift(-1, 0)[0]; const z = hoch;
      pA.arme = t < 52 ? [{ zu: [h[0] + 10, hy + 36], hand: "faust" }, { zu: [h[0] + 22, hy - 30], hand: "faust" }] : z && f < 112 ? [0, 1].map(i => arm(arm({ zu: i ? [h[0] + 22, hy0 - 30] : [h[0] + 10, hy0 + 36], hand: "locker" }, { winkel: [30, 60] }, sanft(t, 51, 9)), { zu: i ? rand(z, -1)[0] : rand(z, -1)[1], hand: "faust" }, lesen)) : [arm({ zu: rand(ziel, -1)[1], hand: "faust" }, { zu: [eigen[0] + 72, eigen[1] + 6], hand: "faust" }, u1), arm({ zu: rand(ziel, -1)[0], hand: "faust" }, {}, u1)];
    } else { const h = greift(-1, 0); pA.arme = [{ zu: [eigen[0] + 72, eigen[1] + 6], hand: "faust" }, arm({}, { zu: [h[0] + 22, hy - 6], hand: "faust" }, fass)]; }
    { const h = greift(1, 0), z = runde && t >= 48 ? hoch : null; pC.arme = [arm(ruhe[0], { zu: [h[0] - 22, hy - 30], hand: "faust" }, runde ? fass : 1 - sanft(t, 51, 8)), arm(ruhe[1], { zu: [h[0] - 10, hy + 36], hand: "faust" }, runde ? fass : 1 - sanft(t, 51, 8))]; if (z && t >= 60) pC.arme = [0, 1].map(i => arm(arm({}, { winkel: [20, 50] }, sanft(t, 62, 10)), { zu: i ? rand(z, 1)[1] : rand(z, 1)[0], hand: "faust" }, lesen)); }
    const lehnt = t < 48 ? -zieht * 11 : t < 66 ? -11 * (1 - sanft(t, 50, 14)) : 0; pA.lehne = lehnt; pC.lehne = lehnt;
    const muehe = { augen: "kneifen", mund: "gepresst" }, freut = { augen: "froh", mund: "froh" }, stutzt = { augen: "gross", brauen: "hoch", mund: "o" }, platt = { augen: "punkt", brauen: "skeptisch", mund: "gerade" };
    Object.assign(pA, f < 28 && zieht > 0.2 && !bricht ? muehe : runde && zieht > 0.2 && !bricht ? muehe : f >= 66 && f < 150 ? freut : f >= 218 ? (f >= 232 ? platt : stutzt) : {});
    Object.assign(pC, zieht > 0.2 && !bricht ? muehe : f >= 80 && f < 124 ? { ...freut } : runde && t >= 80 ? (f >= 226 ? platt : f >= 214 ? stutzt : freut) : {});
    if (f >= 232) { pA.seh = [-0.2, 0.7]; pC.seh = [-0.2, 0.7]; }
    pA.lid = MENSCH.lid(f, 2); pC.lid = MENSCH.lid(f, 6);
    const zettel = (p, w = 0) => um(p[0], p[1], 1, this.zettel(this.v), w), z0 = !runde && t >= 48 && f < 112 ? zettel(hoch, kippt) : "", z1 = runde && t >= 48 ? zettel(hoch, kippt) : "", zE = zA ? zettel(zA, -4) : "";
    setze(this.g, zE + mensch(pA) + mensch(pC) + (t < 56 ? z0 + z1 : "") + kruemel + keks + (t >= 56 ? z0 + z1 : "") + (t < 51 || lesen > 0.6 ? arme({ ...pA, arme: [{ ...pA.arme[0], ...{} }, pA.arme[1]] }) + arme(pC) : ""));
  }
};

/* ---- 529 Kartenlegerin mit Lochkarten ----------------------------------- */
const p56karten = {
  n: 262, T: 606,                                                  // T: Höhe der hinteren Tischkante
  baue(svg) { svg.innerHTML = buehne("p56l-r", 130, 1790) + `<defs>${[0, 1, 2, 3, 4, 5].map(i => `<clipPath id="p56l-c${i}"><rect x="${-150 + (i % 3) * 100}" y="${-112 + Math.floor(i / 3) * 112}" width="100" height="112"/></clipPath>`).join("")}</defs><g></g>`; this.g = svg.lastElementChild; },
  /* Das Bild von gestern und das von morgen: Haus, Regenwolke, Rand der Kaffeetasse */
  bild: () => fl("M-96,96V8L-44,-40L8,8V96Z", 5) + re(-62, 40, 34, 56, 4.5) + li("M-112,20L-44,-42L24,20", 5) + NATUR.wolke(66, -52, 104, 48, { strich: 4.5 }) + li("M40,-14l-8,26M66,-14l-8,26M92,-14l-8,26", 4.5) + li("M-150,96H150", 5) + li("M58,34a44,40 0 1 0 60,-12a44,40 0 0 0 -52,2M64,46a34,30 0 1 0 50,-16", 4),
  /* Lochkarte: abgeschnittene Ecke, Löcher in Reihen */
  karte: (i, b = 100, h = 112) => { let q = ""; for (let r = 0; r < 4; r++) for (let s = 0; s < 5; s++) if (zufall(i * 31 + r * 7 + s * 3) > 0.45) q += `M${r1(-b / 2 + 14 + s * (b - 28) / 4)},${r1(-h / 2 + 24 + r * (h - 44) / 3)}v${r1(h * 0.09)}`; return fl(`M${-b / 2},${-h / 2 + 18}l18,-18H${b / 2}V${h / 2}H${-b / 2}Z`, 4.5) + li(q, 6.5, ' style="stroke-linecap:butt"'); },
  zahl: (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Zilla Slab',serif" font-weight="700" font-size="60">${t}</text>`,
  rahmen: (x, y, innen, z) => re(x - 176, y - 138, 352, 276, 6) + re(x - 154, y - 116, 308, 232, 4) + `<g transform="translate(${x} ${y})">${innen}</g>` + re(x - 154, y - 116, 308, 232, 4, "none") + re(x - 44, y - 196, 88, 72, 5) + p56karten.zahl(x, y - 140, z) + li(`M${x - 22},${y - 206}v18M${x + 22},${y - 206}v18`, 5),
  zeige(f) {
    const X = 960, Y0 = B - 24, T = this.T, L = [400, 372], R = [1520, 372], g = 3.5;
    const platz = i => [X - 262 + i * 104, T + 74 + (i % 2) * 5], ab = i => 14 + i * 13, stapel = [X + 152, T + 22];
    // Karten: liegen im Stapel, werden gelegt, fliegen zum Rahmen und wenden dort
    const flug = i => 150 + i * 6, legt = i => sanft(f, ab(i), 10);
    let tisch = "", luft = "", inRahmen = "";
    for (let i = 0; i < 6; i++) {
      const u = legt(i), a = platz(i), t = anteil(f, flug(i), 22), v = weich(t), z = [R[0] - 100 + (i % 3) * 100, R[1] - 56 + Math.floor(i / 3) * 112];
      if (t >= 1) { const w = sanft(f, 196 + (i % 3) * 3, 12), s = Math.abs(Math.cos(Math.PI * w)); inRahmen += w < 0.5 ? um(z[0] - R[0], z[1] - R[1], [Math.max(s, 0.02), 1], this.karte(i)) : `<g transform="translate(${r1((z[0] - R[0]) * (1 - s))} 0) scale(${s.toFixed(3)} 1)"><g clip-path="url(#p56l-c${i})"><rect x="-150" y="-112" width="300" height="224" fill="${WEISS}"/>${this.bild()}</g></g>`; continue; }
      if (t > 0) { luft += um(mische(a[0], z[0], v), mische(a[1], z[1], v) - 130 * Math.sin(Math.PI * v), [1, mische(0.62, 1, v)], this.karte(i), (1 - v) * 10 * Math.sin(v * 9)); continue; }
      if (u >= 1) tisch += um(a[0], a[1], [1, 0.62], this.karte(i), (zufall(i + 5) - 0.5) * 7);
      else if (u > 0) luft += um(mische(stapel[0], a[0], u), mische(stapel[1], a[1], u) - 24 * Math.sin(Math.PI * u), [1, 0.62], this.karte(i), mische(0, (zufall(i + 5) - 0.5) * 7, u));
    }
    const rest = Math.max(6 - Math.floor((f + 13 - 14) / 13), 0), pack = Array.from({ length: Math.min(rest, 6) }, (_, k) => um(stapel[0], stapel[1] - k * 5, [1, 0.62], this.karte(9))).join("");
    // Die rechte Hand legt, die linke schwebt darüber; dann deuten beide
    const j = klemme(Math.floor((f - 14) / 13), 0, 5), uj = legt(j), griff = f < 14 ? stapel : f < 14 + 6 * 13 ? (f < ab(j) + 10 ? [mische(stapel[0], platz(j)[0], uj), mische(stapel[1], platz(j)[1], uj) - 24 * Math.sin(Math.PI * uj)] : [mische(platz(j)[0], stapel[0], (f - ab(j) - 10) / 3), mische(platz(j)[1], stapel[1], (f - ab(j) - 10) / 3) - 16]) : null;
    const fern = (p) => { const s = [X + 40, Y0 - 56 * g], d = Math.hypot(p[0] - s[0], p[1] - s[1]), m = 31 * g; return d <= m ? p : [s[0] + (p[0] - s[0]) * m / d, s[1] + (p[1] - s[1]) * m / d]; };
    const deut = sanft(f, 94, 10), heb = sanft(f, 144, 10), zeig = sanft(f, 214, 12), kreis = q => [X + q * 78 + 22 * Math.cos(f / 6 + q), T + 26 + 12 * Math.sin(f / 6 + q)], M = (a, b, t) => t <= 0 ? a : t >= 1 ? b : { von: a, nach: b, t, hand: (t > 0.5 ? b : a).hand };
    const links = M(M({ zu: kreis(-1), hand: "offen" }, { winkel: [118, 24], hand: "offen" }, heb), { zu: [X - 104, T + 34], hand: "locker" }, zeig), rechts0 = griff ? { zu: fern([griff[0], griff[1] - 6]), hand: "locker" } : null, rechts = M(M(f < 92 ? rechts0 : M({ zu: fern([stapel[0], stapel[1] - 16]), hand: "locker" }, { zu: kreis(1), hand: "offen" }, deut), { winkel: [118, 24], hand: "offen" }, heb), { winkel: [98, 8], hand: "offen" }, zeig);
    const murmelt = f > 98 && f < 144, p = { x: X, y: Y0, g, blick: 0, wer: "p56-dutt", arme: [links, rechts], beine: fussstand(X, Y0, g, 0), lid: f >= 100 && f < 142 ? 1 : MENSCH.lid(f, 3), kopf: { neig: murmelt ? 4 * Math.sin(f / 7) : f < 94 ? 5 : 0 }, seh: f < 94 ? [klemme(((griff || stapel)[0] - X) / 260, -1, 1), 0.8] : f >= 158 ? [1, -0.2] : [0, 0], brauen: f >= 144 && f < 214 ? "hoch" : "keine", mund: murmelt ? (Math.floor(f / 4) % 2 ? "klein" : "o") : f >= 214 ? "froh" : f >= 144 ? "o" : "gerade", augen: f >= 146 && f < 200 ? "gross" : "punkt" };
    // Sie sitzt hinter dem Tisch: Lehne im Rücken, vorn hängt das Tuch bis zum Boden
    const lehne = re(X - 104, T - 176, 208, 190, 5) + li([-62, -21, 21, 62].map(d => `M${X + d},${T - 156}V${T}`).join(""), 3.2) + re(X - 118, T - 196, 236, 24, 5);
    const zacken = Array.from({ length: 13 }, (_, k) => `L${r1(X - 386 + 32 + k * 64)},${T + 206}L${r1(X - 386 + (k + 1) * 64)},${T + 168}`).join("");
    const tuch = fl(`M${X - 386},${T + 118}H${X + 446}L${X + 462},${B + 24}Q${X + 392},${B + 36} ${X + 324},${B + 24}T${X + 186},${B + 24}T${X + 48},${B + 24}T${X - 90},${B + 24}T${X - 228},${B + 24}T${X - 402},${B + 24}Z`, 5.5) + li([-228, -90, 48, 186, 324].map((d, k) => `M${X + d},${B + 24}q${k % 2 ? 6 : -6},-40 0,-${46 + 12 * (k % 3)}`).join(""), 3.5) + fl(`M${X - 386},${T + 118}V${T + 168}${zacken}V${T + 118}Z`, 5);
    const platte = fl(`M${X - 330},${T}H${X + 390}L${X + 446},${T + 112}H${X - 386}Z`, 5.5) + fl(`M${X - 386},${T + 112}H${X + 446}v22H${X - 386}Z`, 5);
    // Gemurmel: Lochreihen in einer kleinen Wolke über dem Tisch
    const mu = plopp(f, 100) * (1 - sanft(f, 140, 6)), mur = mu > 0 ? um(X + 178, 298, mu, kr(-74, 74, 9, 4.5) + kr(-54, 52, 14, 4.5) + NATUR.wolke(20, 0, 190, 96, { strich: 5 }) + li([0, 1, 2, 3, 4].map(k => `M${-34 + k * 26},${r1(-40 + 9 * Math.sin(f / 3 + k * 1.7))}v14`).join(""), 7)) : "";
    setze(this.g, this.rahmen(...L, this.bild(), 24) + this.rahmen(...R, `<rect x="-150" y="-112" width="300" height="224" fill="url(#p56l-r)"/>` + inRahmen, 25) + lehne + mensch(p) + tuch + platte + tisch + pack + arme(p) + luft + mur);
  }
};

/* ---- 530 Wer im Sockel sitzt -------------------------------------------- */
const p56sockel = {
  n: 270, TIEF: 1030,
  baue(svg) { svg.innerHTML = `<defs>${RASTER("p56s-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; this.g = svg.lastElementChild; },
  zeige(f) {
    const S = 1180, F = 560, K = this.TIEF, fahrt = weich((f - 96) / 44), oben = -K * fahrt, hof = 800;
    // Säule: Kapitell, Schaft mit Rillen, Gesicht; darunter der Sockel, der bis in den Raum reicht
    const redet = f >= 48 && f < 100, auf = redet ? 8 + 13 * Math.abs(Math.sin((f - 48) / 4.2)) : 0, wach = f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : MENSCH.lid(f, 5);
    const rille = [-84, -56, 56, 84].map(d => `M${S + d},238V${hof - 70}`).join("") + `M${S - 28},238v32M${S},238v32M${S + 28},238v32M${S - 28},520V${hof - 70}M${S},520V${hof - 70}M${S + 28},520V${hof - 70}`;
    const auge = q => { const x = S + q * 40, y = 352; return `<ellipse cx="${x}" cy="${y}" rx="21" ry="${r1(Math.max(15 * (1 - wach), 0.5))}" fill="${WEISS}" stroke="${INK}" stroke-width="4.5"/>` + (wach < 0.6 ? `<circle cx="${x - 7}" cy="${y + 2}" r="7"/>` : "") + li(`M${x - 27},${y - 30 + (q < 0 ? 0 : -4)}q27,${-14} 54,${q < 0 ? -4 : 4}`, 9); };
    const saeule = re(S - 104, 236, 208, hof - 300, 5.5) + li(rille, 3.2) + fl(`M${S - 104},300H${S + 104}V508H${S - 104}Z`, 4.5) + fl(`M${S - 132},236Q${S - 104},228 ${S - 104},204H${S + 104}Q${S + 104},228 ${S + 132},236Z`, 5) + re(S - 150, 170, 300, 36, 5.5) + auge(-1) + auge(1) + li(`M${S - 4},362q-22,40 -12,52q8,8 26,4`, 5) + fl(`M${S - 42},${450}Q${S},${444 - auf * 0.2} ${S + 42},450Q${S},${456 + auf * 2.4} ${S - 42},450Z`, 5, auf > 5 ? "url(#p56s-r)" : WEISS) + li(`M${S - 58},486q18,20 34,0M${S - 18},492q18,20 36,0M${S + 24},486q18,20 34,0`, 4);
    const sockel = re(S - 134, hof - 66, 268, 30, 5) + re(S - 170, hof - 36, 340, 36, 5.5);
    // Figur stellt die Frage und hört zu
    const p = spiel(f, { x: F, y: hof, blick: 90, g: 3.4, kopf: { neig: -9 }, arme: [{}, {}], brauen: "hoch", mund: "o", saat: 3 }, [[8, 10, { arme: [{}, { winkel: [58, 74], hand: "offen" }] }], [40, 10, { arme: [{ winkel: [24, 96], hand: "locker" }, { winkel: [24, 96], hand: "locker" }], mund: "klein" }], [70, 10, { mund: "froh", augen: "froh" }]]);
    const fr = plopp(f, 12) * (1 - sanft(f, 40, 5)), frage = fr > 0 ? um(F + 60, 520, fr, blase(70, -128, 92, 78, 0, 0) + fragezeichen(70, -132, 1.25, 12)) : "";
    // Antwort: feierliche Blase mit Säulenfuß-Zeilen und Punkt
    const an = plopp(f, 50, 12), antwort = an > 0 ? um(S - 118, 448, an, blase(-226, -178, 184, 112, 0, 0) + li(`M-330,-222H-122M-344,-178H-108M-322,-134H-170`, 9) + `<circle cx="-142" cy="-134" r="9"/>`) : "";
    const erde = fl(`M120,${hof}H1800V${hof + 46}H120Z`, 5, "url(#p56s-r)") + li(`M120,${hof}H1800`, 6);
    // Der Raum im Sockel, unter dem Boden
    const RY = hof + 250, l = 540, r = 1740, BO = hof + K + 30, Z = `<g transform="translate(1120 ${BO}) scale(1.24) translate(-1120 ${-BO})">`;
    const raum = `<path d="M120,${hof}H1800V${BO + 70}H120Z" fill="url(#p56s-r)" stroke="${INK}" stroke-width="5"/>` + re(l, RY + 40, r - l, BO - RY - 40, 6) + li(`M${l},${BO}H${r}`, 6);
    const lampe = sanft(f, 150, 1) * (f < 178 && Math.floor((f - 150) / 5) % 2 ? 0 : 1), gluehl = [S + 230, RY + 128];
    const rohr = fl(`M${S - 26},${hof - 2}V${RY + 190}Q${S - 26},${RY + 236} ${S - 70},${RY + 236}h-8v44h16Q${S + 26},${RY + 280} ${S + 26},${RY + 210}V${hof - 2}Z`, 5) + fl(`M${S - 78},${RY + 228}L${S - 126},${RY + 204}V${RY + 312}L${S - 78},${RY + 288}Z`, 5);
    const ruf = li(`M${gluehl[0]},${RY + 40}V${gluehl[1] - 30}`, 5) + re(gluehl[0] - 22, gluehl[1] - 34, 44, 18, 4.5) + kr(gluehl[0], gluehl[1] + 6, 24, 5, lampe ? GRUEN : WEISS) + (lampe ? strahlen(gluehl[0], gluehl[1] + 6, 38, 58, -20, 200, 7, 5) : "");
    // Person am Karteikasten; blättert, stockt, trinkt, verzieht das Gesicht, sucht weiter
    const PX = 922, TX = 1090, TY = BO - 180, g = 3.4, hektik = f < 172 || f >= 226, takt = f * 0.95, trinkt = sanft(f, 176, 10) * (1 - sanft(f, 214, 8)), schluck = f >= 188 && f < 200, bah = f >= 200 && f < 222;
    const kasten = [TX - 60, TY], h1 = [kasten[0] + 6 + 20 * Math.sin(takt), TY - 92 - 12 * Math.abs(Math.cos(takt))], tasse0 = [TX - 102, TY - 26];
    const A = MENSCH.stelle({ x: PX, y: BO, g, blick: 90, sitz: [PX - 6, BO - 66], ding: "@@" }), kopf = A.kopf;
    const tz = [mische(tasse0[0], kopf[0] + 46, trinkt), mische(tasse0[1], kopf[1] + 34, trinkt)], kippt = schluck ? 34 : 0;
    const q = { x: PX, y: BO, g, blick: 90, wer: "p56-schnauz", sitz: [PX - 6, BO - 66], beine: [{ fuss: [PX + 52, BO] }, { fuss: [PX + 66, BO] }], lehne: hektik ? 13 : 3, kopf: { neig: schluck ? -14 : hektik ? 6 + 3 * Math.sin(takt * 0.7) : 0 }, arme: [{ zu: [kasten[0] + 16, TY - 74 - 10 * Math.abs(Math.sin(takt))], hand: "locker" }, ((u, c) => u <= 0 ? { zu: h1, hand: "locker" } : { zu: [mische(h1[0], c[0], u), mische(h1[1], c[1], u)], hand: u > 0.8 ? "faust" : "locker" })(sanft(f, 164, 11) * (1 - sanft(f, 222, 11)), [tz[0] - 6, tz[1] + 4])], lid: bah ? 0 : MENSCH.lid(f, 7), augen: bah ? "kneifen" : hektik ? "gross" : "punkt", brauen: hektik ? "sorge" : "keine", mund: bah ? "welle" : schluck ? "klein" : "gepresst", seh: hektik ? [0.4, 0.9] : [0.6, 0] };
    const tasse = um(tz[0], tz[1], 1, li("M-20,-10q-22,0 -18,16q4,12 18,8", 5) + fl("M-20,-24H20L16,24H-16Z", 5) + li("M-10,-4H10", 3.5), -kippt);
    const hocker = re(PX - 62, BO - 62, 108, 18, 5) + li(`M${PX - 46},${BO - 44}L${PX - 56},${BO}M${PX + 30},${BO - 44}L${PX + 40},${BO}`, 6), tischb = re(TX - 140, TY, 400, 22, 5.5) + re(TX - 116, TY + 22, 22, BO - TY - 22, 5) + re(TX + 214, TY + 22, 22, BO - TY - 22, 5);
    const blaetter = Array.from({ length: 9 }, (_, i) => { const w = hektik ? 26 * Math.sin(takt - i * 0.7) : 4 - i; return um(kasten[0] + 26 + i * 18, TY - 10, 1, re(-3, -92 - (i % 3) * 7, 62, 90, 3.6), w * 0.5 - 6); }).join(""), kastenVorn = re(kasten[0], TY - 62, 214, 62, 5.5) + re(kasten[0] + 72, TY - 46, 70, 26, 4);
    const fliegt = Array.from({ length: 5 }, (_, i) => { const st = 142 + i * 17 + (i > 1 ? 34 : 0), t = f - st; if (t < 0) return ""; const x0 = kasten[0] + 90, vx = (zufall(i + 60) - 0.2) * 9, y = TY - 110 - 9 * t + 0.42 * t * t, lieg = BO - 8 + (i % 2) * 5, da = y > lieg && t > 10; const tt = da ? (9 + Math.sqrt(81 + 1.68 * (lieg - TY + 110))) / 0.84 : t; return um(x0 + vx * tt, Math.min(y, lieg), [1, da ? 0.16 : 1], re(-31, -44, 62, 88, da ? 3 : 3.6) + li("M-18,-22H18M-18,-4H18", 4), da ? 0 : t * 11); }).join("");
    const zettelwand = [[690, 0], [764, 1], [690, 2]].map(([x, i]) => re(x, RY + 90 + (i === 2 ? 96 : 0), 56, 74, 4) + li(`M${x + 12},${RY + 112 + (i === 2 ? 96 : 0)}h32M${x + 12},${RY + 130 + (i === 2 ? 96 : 0)}h24`, 4)).join("");
    const schrank = re(1440, BO - 330, 150, 330, 5.5) + [0, 1, 2, 3].map(i => re(1454, BO - 318 + i * 80, 122, 66, 4.5) + li(`M1498,${BO - 285 + i * 80}h34`, 6)).join("");
    const keller = raum + zettelwand + rohr + ruf + Z + schrank + hocker + mensch(q) + blaetter + kastenVorn + tischb + tasse + arme({ ...q, arme: [{ ...q.arme[0] }, q.arme[1]] }) + fliegt + "</g>";
    setze(this.g, `<g transform="translate(0 ${r1(oben)})">${keller}${erde}${saeule}${sockel}${mensch(p)}${frage}${antwort}</g>`);
  }
};

/* ---- 531 Pendel im Luftzug ---------------------------------------------- */
const p56pendel = {
  n: 256,
  baue(svg) { svg.innerHTML = `<defs>${RASTER("p56p-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; this.g = svg.lastElementChild; },
  zeige(f) {
    // Die Kamera fährt nach rechts und nimmt den Ventilator auf; danach steht alles im Bild
    const fahrt = weich((f - 70) / 40), dx = mische(255, -330, fahrt), P = [940, 190], L = 372, AUS = 176;
    const laeuft = 1 - sanft(f, AUS, 40), dreh = f < AUS ? f * 47 : AUS * 47 + 47 * 18 * (1 - Math.exp(-(f - AUS) / 18));
    const a = f < AUS ? 27 * Math.sin(f / 30 * PI2) + 3 * Math.sin(f / 13) : (27 * Math.sin(f / 30 * PI2) + 3 * Math.sin(f / 13)) * Math.exp(-(f - AUS) / 13) * (f > 238 ? 0 : 1), w = a * RUND, Q = [P[0] + L * Math.sin(w), P[1] + L * Math.cos(w)];
    // Gestell mit Tafel: links Haken, rechts Kreuz, dazwischen ein Strich
    const gestell = fl(`M${P[0] - 330},${P[1] - 26}H${P[0] + 330}v26H${P[0] - 330}Z`, 5.5) + [-1, 1].map(q => fl(`M${P[0] + q * 300 - 12},${P[1]}h24V${B}h-24Z`, 5) + re(P[0] + q * 300 - 52, B - 16, 104, 20, 5)).join("") + kr(P[0], P[1] + 4, 11, 5);
    const tafel = re(P[0] - 246, 604, 492, 150, 6) + li(`M${P[0]},604V754`, 4.5) + li(`M${P[0] - 210},754V${B}M${P[0] + 210},754V${B}`, 9) + li(`M${P[0] - 168},680l32,32L${P[0] - 78},640`, 19) + li(`M${P[0] - 168},680l32,32L${P[0] - 78},640`, 11).replace(`stroke="${INK}"`, `stroke="${GRUEN}"`) + li(`M${P[0] + 90},648l64,64M${P[0] + 154},648l-64,64`, 15);
    const lot = li(`M${P[0]},${P[1] + 4}L${ecken([Q])}`, 4.5) + um(Q[0], Q[1], 1, fl("M0,-30C30,-22 36,8 0,52C-36,8 -30,-22 0,-30Z", 5.5, INK) + li("M-20,2Q0,12 20,2", 4, ` style="stroke:${WEISS}"`) + re(-9, -42, 18, 14, 4.5), -a);
    // Ventilator rechts am Rand, Kopf auf das Pendel gerichtet
    const V = [1830, 470], stand = re(V[0] - 74, B - 22, 176, 24, 5.5) + re(V[0] + 4, V[1] + 40, 20, B - 62 - V[1], 5) + fl(`M${V[0]},${V[1] - 44}H${V[0] + 66}q22,44 0,88H${V[0]}Z`, 5.5, INK) + re(V[0] - 6, 586, 42, 62, 5), druck = f >= AUS ? 8 : 0, knopf = re(V[0] + 36, 606, 18 - druck, 22, 4.5);
    const blaetter = [0, 120, 240].map(k => { const b = (dreh + k) * RUND, s = Math.cos(b); return fl(`M${V[0] - 22},${V[1]}Q${V[0] - 50},${r1(V[1] + s * 74)} ${V[0] - 26},${r1(V[1] + s * 116)}Q${V[0] - 2},${r1(V[1] + s * 74)} ${V[0] - 22},${V[1]}Z`, 4); }).join("");
    const korb = `<ellipse cx="${V[0] - 26}" cy="${V[1]}" rx="42" ry="140" fill="${WEISS}" stroke="${INK}" stroke-width="5.5"/>` + blaetter + `<ellipse cx="${V[0] - 26}" cy="${V[1]}" rx="16" ry="140" fill="none" stroke="${INK}" stroke-width="3.2"/>` + li(`M${V[0] - 66},${V[1] - 44}Q${V[0] - 26},${V[1] - 36} ${V[0] + 14},${V[1] - 44}M${V[0] - 66},${V[1] + 44}Q${V[0] - 26},${V[1] + 36} ${V[0] + 14},${V[1] + 44}`, 3.2) + kr(V[0] - 34, V[1], 13, 4.5);
    const wind = laeuft > 0.45 ? [0, 1, 2, 3].map(i => { const t = (f * 1.0 + i * 17) % 66, x = V[0] - 100 - t * 9.4, y = 372 + i * 58, b = 84 * Math.min(t / 8, 1, (66 - t) / 8); return b > 6 ? li(`M${r1(x)},${y}q${r1(-b / 4)},-14 ${r1(-b / 2)},0t${r1(-b / 2)},0`, 4.5) : ""; }).join("") : "";
    // Die eine staunt, die andere kommt mit Unterlagen vorbei und schaltet im Vorübergehen aus
    const p = spiel(f, { x: 492, blick: 90, g: 3.4, arme: [{ winkel: [38, 100], hand: "locker" }, { winkel: [38, 100], hand: "locker" }], kopf: { neig: -5 }, augen: "gross", mund: "o", saat: 2 }, [[192, 10, { augen: "punkt", brauen: "hoch", mund: "klein" }], [216, 12, { arme: [{}, {}], brauen: "skeptisch", mund: "schief", kopf: { neig: 0 } }]]), folgt = klemme(a / 30, -1, 1); p.seh = f < 216 ? [0.3 + 0.6 * folgt, 0.3] : [0.9, 0];
    const KX = V[0] + 54 - druck, q = spiel(f, { x: 2330, blick: 270, g: 3.4, wer: "p56-knoten", saat: 5, arme: [{}, {}] }, [[102, "geh", 1994, { takt: 9, schritt: 24 }], [166, 9, { arme: [{ zu: [KX + 14, 617], hand: "zeigen" }, {}], lehne: 4 }], [186, 12, { arme: [{}, {}], lehne: 0 }], [204, 10, { mund: "froh", augen: "froh" }]]);
    setze(this.g, `<g transform="translate(${r1(dx)} 0)">${NATUR.platte(330, 2190, B, { tiefe: 110, dicke: 18, seite: "url(#p56p-r)" })}${tafel}${gestell}${lot}${wind}${stand}${korb}${knopf}${mensch(p)}${mensch(q)}</g>`);
  }
};

/* ---- 532 Drei Säulen, drei Antworten ------------------------------------ */
/* Zifferblatt ohne Ziffern in der Sprechblase: Die Figur fragt nach der Uhrzeit */
const uhrblatt = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + li([...Array(12)].map((_, i) => { const a = i * 30 * RUND, r0 = r - (i % 3 ? 11 : 17); return `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + (r - 5) * Math.cos(a))},${r1(y + (r - 5) * Math.sin(a))}`; }).join(""), 4) + li(`M${x},${y}L${x - 18},${y - 14}`, 9) + li(`M${x},${y}L${x + 8},${y - 34}`, 6) + `<circle cx="${x}" cy="${y}" r="5"/>`;
const p56saeulen = {
  n: 258, XS: [560, 960, 1360], varianten: { weg: "fragt nach dem Weg", uhrzeit: "fragt nach der Uhrzeit" },
  baue(svg, v) { this.uhr = v === "uhrzeit"; svg.innerHTML = buehne("p56t-r", 130, 1790) + "<g></g>"; this.g = svg.lastElementChild; },
  /* Eine Säule um ihren Fuß (0, 0): art 0 bärtig, 1 mit Dutt aus Stein, 2 mit Brauen; dreh −1…1 Blick, nick 0…1 */
  saeule(art, o) {
    const h = -470, b = 82, kx = o.dreh * 22, ky = o.nick * 26, auge = q => { const x = q * 32 + kx, y = h + 122 + ky; return `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="17" ry="${r1(Math.max(13 * (1 - o.zu), 0.5))}" fill="${WEISS}" stroke="${INK}" stroke-width="4.5"/>` + (o.zu < 0.6 ? `<circle cx="${r1(x + o.dreh * 7)}" cy="${r1(y + o.nick * 4)}" r="6"/>` : "") + li(`M${r1(x - 20)},${r1(y - 25)}q20,-11 40,${art === 2 ? q * -8 : 0}`, art === 2 ? 11 : 7); };
    const gesicht = auge(-1) + auge(1) + li(`M${r1(kx + o.dreh * 4 - 3)},${r1(h + 132 + ky)}q${o.dreh < 0 ? -18 : 14},32 ${o.dreh < 0 ? -8 : 6},40q8,6 20,2`, 4.5) + fl(`M${r1(kx - 30)},${r1(h + 204 + ky)}Q${r1(kx)},${r1(h + 198 + ky)} ${r1(kx + 30)},${r1(h + 204 + ky)}Q${r1(kx)},${r1(h + 210 + ky + o.auf * 2.2)} ${r1(kx - 30)},${r1(h + 204 + ky)}Z`, 4.5, o.auf > 4 ? "url(#p56t-r)" : WEISS) + (art === 0 ? li(`M${r1(kx - 44)},${r1(h + 232 + ky)}q11,20 22,0q11,20 22,0q11,20 22,0q11,20 22,0`, 4.5) : "");
    const kopf = `<g transform="translate(0 ${r1(ky)}) rotate(${r1(o.nick * o.neig)} 0 ${h + 240})">` + re(-b, h + 60, 2 * b, 200, 5) + fl(`M${-b - 22},${h + 60}Q${-b},${h + 54} ${-b},${h + 34}H${b}Q${b},${h + 54} ${b + 22},${h + 60}Z`, 5) + re(-b - 34, h + 6, 2 * b + 68, 30, 5.5) + (art === 1 ? fl(`M-26,${h + 6}a26,24 0 1 1 52,0Z`, 5) : "") + `<g transform="translate(0 ${r1(-ky)})">${gesicht}</g></g>`;
    return re(-b, h + 250, 2 * b, 180, 5) + li([-54, -28, 0, 28, 54].map(d => `M${d},${h + 286}V-46`).join(""), 3.2) + re(-b - 18, -46, 2 * b + 36, 22, 5) + re(-b - 34, -24, 2 * b + 68, 28, 5.5) + kopf;
  },
  /* Steinarm mit zeigender Hand; z Ziel der Hand, t 0 (anliegend) bis 1 */
  arm(x, y, winkel, laenge, t) {
    if (t <= 0.02) return "";
    const l = laenge * t, a = winkel * RUND, c = Math.cos(a), s = Math.sin(a), e = [x + c * l, y + s * l], hand = handZeichnen({ x: e[0], y: e[1], g: 0.36, haltung: "zeigt", ansicht: "ruecken", dreh: winkel + 90, links: c < 0, arm: 40, an: "gelenk", strich: 5 }).ganz, n = [-s * 17, c * 17], m = [-s * 13, c * 13];
    return fl(`M${ecken([[x + n[0], y + n[1]]])}L${ecken([[e[0] + m[0], e[1] + m[1]], [e[0] - m[0], e[1] - m[1]], [x - n[0], y - n[1]]])}Z`, 5) + hand;
  },
  zeige(f) {
    const X = this.XS, FY = B + 62, ab = [52, 78, 104], ziel = [[205, 168], [-62, 176], [-20, 182]];
    const ein = i => sanft(f, ab[i], 12) * (1 - sanft(f, 150 + i * 3, 14)), nick = i => { let n = 0; for (const [s, e] of [[178, i], [204, i]]) { const t = (f - s - (i === 1 ? 7 : 0)) / 20; if (t > 0 && t < 1) n = Math.sin(Math.PI * t) ** 1.0; } return n; };
    let hinten = "", vorn = "";
    X.forEach((x, i) => {
      const redet = f >= ab[i] + 4 && f < ab[i] + 24, blickt = i === 0 ? 1 : i === 2 ? -1 : (f < 200 ? -1 : 1), z = sanft(f, 164, 10), dreh = mische(i === 0 ? -0.7 * ein(0) : i === 2 ? 0.7 * ein(2) : 0, blickt, z), zu = f < 34 ? 1 - sanft(f, 26 + i * 2, 8) : Math.max(MENSCH.lid(f, 11 + i * 5), nick(i) > 0.5 ? 1 : 0);
      const arm = this.arm(x + (i === 0 ? -60 : i === 2 ? 60 : 50), 570, ziel[i][0], ziel[i][1], ein(i));
      const s = um(x, B - 8, 1, this.saeule(i, { dreh, nick: nick(i), neig: i === 0 ? 5 : i === 2 ? -5 : 0, zu, auf: redet ? 5 + 9 * Math.abs(Math.sin((f - ab[i]) / 3.6)) : 0 }));
      hinten += s; vorn += arm;
    });
    // Die Figur steht vorn mit dem Rücken halb zu uns, fragt und folgt jedem Fingerzeig
    const FX = 760, p = spiel(f, { x: FX, y: FY, g: 3.0, blick: 140, saat: 4, mund: "o", arme: [{}, {}] }, [[10, 10, { arme: [{ winkel: [50, 70], hand: "offen" }, {}] }], [40, 8, { arme: [{}, {}], mund: "klein" }], [56, 10, { blick: 235 }], [82, 10, { blick: 160 }], [108, 10, { blick: 110 }], [146, 12, { blick: 180 }], [212, 14, { blick: 0, mund: "schief", brauen: "skeptisch" }], [230, 10, { arme: [{ winkel: [32, 100], hand: "offen", vor: 0.2 }, { winkel: [32, 100], hand: "offen", vor: 0.2 }], brauen: "hoch", mund: "welle" }]]);
    const t = plopp(f, 14) * (1 - sanft(f, 42, 5)), frage = t > 0 ? um(FX + 36, FY - 286, t, blase(84, -96, 84, 70, 0, 0) + (this.uhr ? uhrblatt(84, -96, 50) : fragezeichen(84, -100, 1.1, 12))) : "";
    setze(this.g, vorn + hinten + mensch(p) + frage);
  }
};

/* ---- 533 Wunschbrunnen mit Quittung ------------------------------------- */
const p56brunnen = {
  n: 252, varianten: { marke: "Münze hinein, Wartemarke heraus", karte: "Blatt hinein, Karte IST DA heraus" }, TEXTE: { karte: ["IST", "DA"] },
  /* Zweite Fassung: ein beschriebenes Blatt statt der Münze, eine Karte statt der Marke, die Tafel mit der Nummer fehlt */
  blatt: fl("M-42,-54H24L42,-36V54H-42Z", 5) + li("M24,-54V-36H42", 4) + li("M-26,-26H12M-26,-6H26M-26,14H26M-26,34H6", 4),
  karte() { return fl("M-100,-66H100V66H-100Z", 5) + this.TEXTE.karte.map((t, i) => `<text x="-22" y="${i ? 44 : -10}" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="48">${t}</text>`).join("") + li("M42,2l14,16l28,-38", 20) + `<path d="M42,2l14,16l28,-38" fill="none" stroke="${GRUEN}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`; },
  baue(svg, v) { this.k = v === "karte"; svg.innerHTML = buehne("p56b-r", 230, 1690) + `<defs><clipPath id="p56b-c"><path d="M950,0H1470V592A180,40 0 0 1 1030,592Z"/></clipPath></defs><g></g>`; this.g = svg.lastElementChild; },
  marke: (z) => fl("M-62,-84H62V84l-15.5,-12l-15.5,12l-15.5,-12l-15.5,12l-15.5,-12l-15.5,12l-15.5,-12l-15.5,12Z", 5, GRUEN) + `<text x="0" y="6" text-anchor="middle" font-family="'Zilla Slab',serif" font-weight="700" font-size="62">${z}</text>` + li("M-38,34H38M-38,-54H38", 4.5),
  zeige(f) {
    const X = 1250, R = 180, r = 40, Y = 592, F = 940, g = 3.5, U = B + 18;
    const stein = [0, 1, 2, 3].map(z => { const y = Y + 62 + z * 42, d = z % 2 ? 26 : 0; return `M${X - R},${y}Q${X},${y + r * 1.9} ${X + R},${y}` + [-128, -70, -8, 54, 112].map(q => { const xx = q + d; if (Math.abs(xx) > 165) return ""; const k = 0.95 * r * (1 - (xx / R) ** 2); return `M${X + xx},${r1(y + k)}v42`; }).join(""); }).join("");
    const mauer = `<clipPath id="p56b-m"><path d="M${X - R},${Y}V${U - 20}A${R},${r} 0 0 0 ${X + R},${U - 20}V${Y}A${R},${r} 0 0 1 ${X - R},${Y}Z"/></clipPath>` + fl(`M${X - R},${Y}V${U - 20}A${R},${r} 0 0 0 ${X + R},${U - 20}V${Y}Z`, 5.5) + `<g clip-path="url(#p56b-m)">${li(stein, 3.2)}</g>`;
    const ring = `<ellipse cx="${X}" cy="${Y}" rx="${R + 14}" ry="${r + 9}" fill="${WEISS}" stroke="${INK}" stroke-width="5.5"/><ellipse cx="${X}" cy="${Y}" rx="${R - 24}" ry="${r - 10}" fill="${INK}" stroke="${INK}" stroke-width="5"/>`;
    const vorne = fl(`M${X - R - 14},${Y}A${R + 14},${r + 9} 0 0 0 ${X + R + 14},${Y}v22A${R + 14},${r + 9} 0 0 1 ${X - R - 14},${Y + 22}Z`, 5.5) + fl(`M${X - R - 14},${Y}A${R + 14},${r + 9} 0 0 0 ${X + R + 14},${Y}H${X + R - 24}A${R - 24},${r - 10} 0 0 1 ${X - R + 24},${Y}Z`, 5);
    // Dach auf zwei Pfosten, Winde mit Eimer, darüber die Anzeige der Wartenummer
    const dach = [-1, 1].map(q => re(X + q * 158 - 11, 270, 22, Y - 268, 5)).join("") + re(X - 150, 356, 300, 20, 5) + li(`M${X + 40},376V432`, 4.5) + fl(`M${X + 8},436H${X + 72}L${X + 64},496H${X + 16}Z`, 5) + li(`M${X + 8},436Q${X + 40},396 ${X + 72},436`, 4.5) + li(`M${X + 30},360v14M${X + 40},360v14M${X + 50},360v14`, 4);
    const first = fl(`M${X - 236},276L${X},128L${X + 236},276Z`, 5.5) + li(`M${X - 196},252H${X + 196}M${X - 148},222H${X + 148}M${X - 100},192H${X + 100}M${X - 52},162H${X + 52}M${X - 120},252v24M${X - 40},252v24M${X + 40},252v24M${X + 120},252v24M${X - 80},222v30M${X},222v30M${X + 80},222v30M${X - 40},192v30M${X + 40},192v30M${X},162v30`, 3.2);
    const zaehlt = f >= 206 ? "004" : "003", klapp = f >= 200 && f < 212 ? Math.max(Math.abs(Math.cos((f - 200) / 12 * Math.PI)), 0.05) : 1, tafel = this.k ? "" : li(`M1600,316V${B - 4}`, 12) + re(1550, B - 12, 100, 18, 5) + re(1500, 200, 200, 122, 6) + `<g transform="translate(1600 262) scale(1 ${klapp.toFixed(3)})"><text x="0" y="26" text-anchor="middle" font-family="'Zilla Slab',serif" font-weight="700" font-size="80">${zaehlt}</text></g>`;
    // Münze: Daumenschnipp, Bogen, verschwindet im Schacht
    const W0 = 38, t = f - W0, hand0 = [F + 88, 560], flug = 24, u = t / flug, mz = t < 0 ? [hand0[0], hand0[1] - 22] : [mische(hand0[0], X, u), hand0[1] - 22 + (Y + 30 - hand0[1]) * u - 4 * 128 * u * (1 - u)], muenze = u < 1.12 ? `<g clip-path="${u > 0.8 ? "url(#p56b-c)" : ""}">${this.k ? um(mz[0], mz[1], .8, this.blatt, t < 0 ? 0 : 200 * u) : um(mz[0], mz[1], [Math.max(Math.abs(Math.cos(t < 0 ? 0 : t * 0.55)), 0.12), 1], kr(0, 0, 21, 5) + kr(0, 0, 12, 3.2))}</g>`.replace(' clip-path=""', "") : "";
    // Plätschern: Tropfen springen über den Rand, runde Ringe
    const PL = 88, pt = f - PL, tropfen = pt >= 0 && pt < 26 ? Array.from({ length: 9 }, (_, i) => { const vx = (i - 4) * 3.4, vy = -17 - 5 * zufall(i + 2), y = Y + vy * pt + 0.95 * pt * pt; return y > Y + 6 ? "" : um(X + vx * pt, y, 1 + 0.6 * zufall(i), fl("M0,-16C7,-4 9,2 9,7A9,9 0 0 1 -9,7C-9,2 -7,-4 0,-16Z", 4), Math.atan2(vx, -(vy + 1.9 * pt)) / RUND); }).join("") : "";
    // Wartemarke: ruckt heraus wie aus dem Spender, hängt kurz, fliegt zur Hand
    const k = Math.min(sanft(f, 134, 7) * 0.35 + sanft(f, 146, 7) * 0.3 + sanft(f, 158, 8) * 0.35, 1), nimmt = sanft(f, 178, 14), M0 = [X - (this.k ? 44 : 92), Y + 96 - 190 * k], MZ = [F + (this.k ? 204 : 122), 548], mp = [mische(M0[0], MZ[0], nimmt), mische(M0[1], MZ[1], nimmt) - 30 * Math.sin(Math.PI * nimmt)], marke = f < 134 ? "" : um(mp[0], mp[1], 1, this.k ? this.karte() : this.marke("127"), mische(f < 170 ? 1.5 * Math.sin(f * 1.4) * (1 - k) : 0, 0, nimmt));
    const greift = { zu: [mp[0] - (this.k ? 98 : 60), mp[1] + 30], hand: "faust" };
    const p = spiel(f, { x: F, blick: 90, g, y: B + 22, saat: 6, arme: [{}, { zu: hand0, hand: "faust" }], augen: "zu", mund: "froh", kopf: { neig: -4 } }, [[30, 8, { augen: "punkt", kopf: { neig: 0 } }], [W0 - 4, 6, { arme: [{}, { zu: [hand0[0] + 8, hand0[1] - 34], hand: "daumen" }] }], [52, 10, { arme: [{ winkel: [34, 96], hand: "locker" }, { winkel: [34, 96], hand: "locker" }] }], [66, 10, { augen: "froh" }], [92, 8, { augen: "gross", mund: "lachen" }], [140, 8, { mund: "o", brauen: "hoch" }], [164, 14, { arme: [{}, { zu: [M0[0] - (this.k ? 98 : 60), Y - 64], hand: "faust" }], lehne: 17 }], [178, 14, { lehne: 0 }], [196, 8, { augen: "punkt", mund: "klein", brauen: "keine" }], [214, 10, { kopf: { neig: -8 }, brauen: "hoch" }], [232, 10, { mund: "gerade", brauen: "sorge", augen: "punkt", kopf: { neig: 0 } }]].map(e => this.k && e[0] >= 214 ? [e[0], e[1], { mund: "lachen", augen: "froh", brauen: "keine", kopf: { neig: 0 } }] : e));
    if (f >= 178) p.arme = [{}, greift]; if (f >= 196) p.seh = f < 214 || f >= 240 ? [0.5, 0.6] : [1, -0.9]; else if (t > 0 && t < flug) p.seh = [0.6, klemme((mz[1] - 420) / 200, -1, 1)];
    const imSchacht = nimmt <= 0 ? `<g clip-path="url(#p56b-c)">${marke}</g>` : "";
    setze(this.g, tafel + mauer + ring + dach + (u >= 0.75 ? muenze : "") + tropfen + imSchacht + vorne + first + mensch(p) + (u < 0.75 ? muenze : "") + (nimmt > 0 ? marke + arme({ ...p, arme: [{ lage: "hinten" }, p.arme[1]] }) : ""));
  }
};

/* ---- 534 Sonnenuhr bei Nacht -------------------------------------------- */
const p56sonnenuhr = {
  n: 276,
  baue(svg) {
    const st = [[330, 180], [520, 300], [700, 150], [1330, 170], [1560, 330], [1230, 300], [1600, 200], [320, 420]];
    const platte = NATUR.platte(130, 1790, B, { tiefe: 110, dicke: 18, seite: "url(#p56n-r)" });
    svg.innerHTML = `<defs>${RASTER("p56n-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><path d="M250,70H1670V760H250Z" fill="url(#p56n-r)" stroke="${INK}" stroke-width="5"/>` + fl("M1500,128a56,56 0 1 0 50,86a46,46 0 1 1 -50,-86Z", 5) + st.slice(0, 8).map(([x, y], i) => i === 4 ? "" : li(`M${x - 11},${y}h22M${x},${y - 11}v22`, 4)).join("") + `${platte}<g></g>`; this.g = svg.lastElementChild;
  },
  zeige(f) {
    const C = [980, 380], R = 214, g = 3.4;
    // Drei Standorte: links, rechts, wieder links (tief); die Lampe leuchtet, der Schatten fällt gegenüber
    const p = spiel(f, { x: 600, blick: 90, g, saat: 3, arme: [{}, { winkel: [66, 14], hand: "faust" }], mund: "klein", kopf: { neig: -8 } }, [
      [78, 8, { arme: [{}, { winkel: [-12, 20], hand: "faust" }], kopf: { neig: 0 } }], [84, "geh", 1360, { takt: 6, schritt: 24, arme: [null, { winkel: [16, 60], hand: "faust" }] }], [154, 9, { blick: 270 }], [158, 8, { arme: [{ winkel: [74, 16], hand: "faust" }, {}], kopf: { neig: -8 } }],
      [184, 8, { arme: [{ winkel: [34, -14], hand: "faust" }, {}], mund: "o", brauen: "hoch" }], [194, "geh", 1214, { takt: 7, schritt: 21, arme: [{ winkel: [34, -14], hand: "faust" }, null] }], [222, 11, { arme: [{ winkel: [52, 6], hand: "faust" }, {}], huefte: [0, 10], lehne: 9 }], [250, 10, { mund: "schief", brauen: "skeptisch" }]]);
    const links = p.blick > 180, s = MENSCH.stelle({ ...p, ding: "@@" }), H0 = s.haende[links ? 0 : 1];
    // Richtung der Lampe: auf die Mitte der Uhr, im Gehen nach vorn unten
    const auf = Math.atan2(C[1] - H0[1], C[0] - H0[0]), an = (f >= 14 && f < 80) || (f >= 162 && f < 194) || f >= 234, w = an || f < 14 ? auf : mische(auf, links ? Math.PI * 0.8 : 0.5, 1), k = [H0[0] + 52 * Math.cos(w), H0[1] + 52 * Math.sin(w)];
    const lampe = um(H0[0], H0[1], 1, re(-34, -11, 66, 22, 5, INK) + fl("M30,-13L54,-22V22L30,13Z", 5, INK), w / RUND);
    const hell = an ? (() => { const d = Math.hypot(C[0] - k[0], C[1] - k[1]), a = Math.asin(Math.min((R - 10) / d, 0.95)), q = Math.sqrt(Math.max(d * d - (R - 10) ** 2, 1)), e = [-1, 1].map(z => [k[0] + q * Math.cos(w + z * a), k[1] + q * Math.sin(w + z * a)]), n = z => [k[0] - z * -20 * Math.sin(w) * -1, k[1] + z * 20 * Math.cos(w)]; return `<path d="M${ecken([n(-1), e[0]])}L${ecken([e[1], n(1)])}Z" fill="${GRUEN}"/>` + li(`M${ecken([n(-1)])}L${ecken([e[0]])}M${ecken([n(1)])}L${ecken([e[1]])}`, 5); })() : "";
    // Uhr: Scheibe mit Stundenstrichen, Gesicht; der Schatten springt mit leichtem Nachfedern in die neue Richtung
    const sch = Math.atan2(C[1] - k[1], C[0] - k[0]), schatten = an ? (() => { const t = f < 80 ? f - 14 : f < 200 ? f - 162 : f - 234, v = sch + 0.3 * Math.exp(-t / 4) * Math.cos(t * 0.9), l = 158 * Math.min(1, (t + 1) / 4), n = [-Math.sin(v), Math.cos(v)]; const sp = [C[0] + l * Math.cos(v), C[1] + l * Math.sin(v)]; return fl(`M${ecken([[C[0] + n[0] * 13, C[1] + n[1] * 13]])}L${ecken([[sp[0] - 26 * Math.cos(v) + n[0] * 9, sp[1] - 26 * Math.sin(v) + n[1] * 9], [sp[0] - 26 * Math.cos(v) + n[0] * 24, sp[1] - 26 * Math.sin(v) + n[1] * 24], sp, [sp[0] - 26 * Math.cos(v) - n[0] * 24, sp[1] - 26 * Math.sin(v) - n[1] * 24], [sp[0] - 26 * Math.cos(v) - n[0] * 9, sp[1] - 26 * Math.sin(v) - n[1] * 9], [C[0] - n[0] * 13, C[1] - n[1] * 13]])}Z`, 3, INK); })() : "";
    const zahlen = [[12, -90], [3, 0], [6, 90], [9, 180]].map(([z, a]) => `<text x="${r1(C[0] + 176 * Math.cos(a * RUND))}" y="${r1(C[1] + 176 * Math.sin(a * RUND) + 13)}" text-anchor="middle" font-family="'Zilla Slab',serif" font-weight="700" font-size="40">${z}</text>`).join(""), striche = li([1, 2, 4, 5, 7, 8, 10, 11].map(h => { const a = (h * 30 - 90) * RUND; return `M${ecken([[C[0] + 166 * Math.cos(a), C[1] + 166 * Math.sin(a)]])}L${ecken([[C[0] + 188 * Math.cos(a), C[1] + 188 * Math.sin(a)]])}`; }).join(""), 6);
    const wach = an ? 1 : 0, stolz = (f >= 26 && f < 78) || (f >= 172 && f < 194) || f >= 242, zu = f < 14 ? 1 : f < 20 ? 1 - (f - 14) / 6 : f < 162 && f >= 82 ? sanft(f, 82, 6) : f >= 162 && f < 168 ? 1 - (f - 162) / 6 : f >= 196 && f < 234 ? sanft(f, 196, 6) : f >= 234 && f < 239 ? 1 - (f - 234) / 5 : [50, 51, 52, 53, 184, 185, 186, 252, 253, 254].includes(f) ? 1 : 0, bl = klemme(Math.cos(sch) * 1.2, -1, 1) * wach;
    const auge = q => { const x = C[0] + q * 58, y = C[1] - 52; return `<ellipse cx="${x}" cy="${y}" rx="21" ry="${r1(Math.max(17 * (1 - zu), 0.5))}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + (zu < 0.6 ? `<circle cx="${r1(x + bl * 9)}" cy="${y + 1}" r="7.5"/>` : "") + li(`M${x - 26},${y - 30 - (stolz ? 7 : 0)}q26,-15 52,0`, 8); };
    const mund = stolz ? fl(`M${C[0] - 50},${C[1] + 62}Q${C[0]},${C[1] + 70} ${C[0] + 50},${C[1] + 62}Q${C[0]},${C[1] + 112} ${C[0] - 50},${C[1] + 62}Z`, 5) : li(`M${C[0] - 34},${C[1] + 74}h68`, 6);
    const fuss = fl(`M${C[0] - 46},${C[1] + 200}H${C[0] + 46}L${C[0] + 62},${B - 40}H${C[0] - 62}Z`, 5.5) + re(C[0] - 96, B - 42, 192, 26, 5) + re(C[0] - 122, B - 18, 244, 28, 5.5) + li(`M${C[0] - 18},${C[1] + 226}L${C[0] - 22},${B - 58}M${C[0] + 18},${C[1] + 226}L${C[0] + 22},${B - 58}`, 3.2);
    const scheibe = kr(...C, R, 6.5) + kr(...C, R - 16, 4, an ? WEISS : "url(#p56n-r)") + striche + zahlen, dorn = fl(`M${C[0] - 9},${C[1] + 26}L${C[0]},${C[1] - 34}L${C[0] + 9},${C[1] + 26}Z`, 5);
    const teile = s.svg.split("@@"), figur = teile[0] + lampe + teile[1];
    setze(this.g, fuss + hell + scheibe + schatten + auge(-1) + auge(1) + mund + dorn + figur);
  }
};

/* ---- 535 Grotte, die zustimmt ------------------------------------------- */
const p56grotte = {
  n: 256, varianten: { ohne: "Ohne Merkmal", kappe: "Mit Schirmmütze" },
  baue(svg, v) { this.wer = v === "kappe" ? { wer: "p56-kappe" } : {}; svg.innerHTML = buehne("p56h-r", 130, 1790) + "<g></g>"; this.g = svg.lastElementChild; },
  /* Der Einfall: ein krummes Haus mit schiefer Fahne, um (0, 0), rund 100 breit */
  einfall: w => li("M-38,34L-34,-6L-2,-34L30,-2L34,36ZM-10,35L-8,10L12,12L13,36", w) + li("M-2,-34L4,-62M4,-62Q22,-66 34,-50Q18,-50 6,-44", w),
  /* Lorbeerkranz: zwei Zweige, unten zusammen */
  kranz(a, b, t) {
    let d = "";
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const u = i / 8; if (u > t) continue; const w = (90 - s * (14 + u * 128)) * RUND, x = a * Math.cos(w), y = b * Math.sin(w), r = w / RUND - s * 90; for (const q of [-1, 1]) d += um(x, y, 1, fl("M0,0C14,-17 38,-17 54,0C38,13 14,13 0,0Z", 4.5, GRUEN) + li("M8,-1H38", 3), r + q * 34 * s); }
    return d;
  },
  zeige(f) {
    // Felsen mit Höhle rechts; beim Antworten bebt er
    const bebt = f >= 96 && f < 128 ? 4 * Math.sin(f * 2.3) * sanft(f, 96, 10) * (1 - sanft(f, 120, 8)) : 0, X = 1430 + bebt;
    const fels = fl(`M${X - 330},${B + 16}C${X - 350},700 ${X - 330},610 ${X - 286},560C${X - 300},460 ${X - 230},380 ${X - 150},360C${X - 120},262 ${X},220 ${X + 90},262C${X + 190},250 ${X + 270},330 ${X + 268},430C${X + 330},500 ${X + 350},640 ${X + 322},${B + 16}Z`, 6)
      + fl(`M${X - 196},${B + 14}C${X - 214},640 ${X - 160},470 ${X - 20},462C${X + 110},466 ${X + 160},640 ${X + 146},${B + 14}Z`, 5.5, "url(#p56h-r)") + fl(`M${X - 100},${B + 12}C${X - 104},690 ${X - 74},572 ${X - 14},566C${X + 52},570 ${X + 76},690 ${X + 70},${B + 12}Z`, 4, INK)
      + `<clipPath id="p56h-c"><path d="M${X - 100},${B + 12}C${X - 104},690 ${X - 74},572 ${X - 14},566C${X + 52},570 ${X + 76},690 ${X + 70},${B + 12}Z"/></clipPath><g clip-path="url(#p56h-c)">${li(Array.from({ length: 0 }, (_, i) => `M${X - 260 + i * 16},${B + 20}l170,-260`).join(""), 4.5)}</g>`
      + li(`M${X - 246},592q30,-20 44,-62M${X - 118},392q42,-10 62,-46M${X + 96},300q40,14 52,50M${X + 214},470q-8,44 26,74M${X - 286},720q22,-14 26,-44M${X + 232},700q20,16 52,12M${X + 60},352q22,16 52,10`, 4);
    const F = 1000, g = 3.5, U = B + 14;
    // Die kleine Blase: aus dem Mund in die Höhle hinein
    const kl = plopp(f, 34, 9), fl0 = weich((f - 58) / 26), K = [mische(F + 128, X - 14, fl0), mische(470, 640, fl0) - 46 * Math.sin(Math.PI * fl0)], kleinS = kl * mische(1, 0.42, fl0);
    const klein = f >= 34 && f < 84 ? um(K[0], K[1], kleinS, (fl0 < 0.1 ? blase(0, -36, 62, 54, -56, 34, 5) : fl(`M-62,-36A62,54 0 1 1 62,-36A62,54 0 1 1 -62,-36Z`, 5)) + `<g transform="translate(0 -32) scale(.72)">${this.einfall(6)}</g>`) : "";
    // Die Antwort: wächst aus der Höhle zur großen Blase über der Figur
    const ga = plopp(f, 124, 24), gx = mische(X - 14, 560, weich((f - 122) / 20)), gy = mische(640, 300, weich((f - 122) / 11));
    const gross = f < 122 ? "" : `<g transform="translate(${r1(gx)} ${r1(gy)}) scale(${Math.max(ga, 0.02).toFixed(3)})">` + blase(0, 0, 372, 226, (X - 60 - gx) / Math.max(ga, 0.2), (490 - gy) / Math.max(ga, 0.2), 6) + this.kranz(214, 168, anteil(f, 142, 18) * (f < 142 ? 0 : 1) - (f < 142 ? 1 : 0)) + `<g transform="translate(0 16) scale(2.3)">${this.einfall(5)}</g></g>`;
    const p = spiel(f, { ...this.wer, x: F, y: U, blick: 90, g, saat: 7, arme: [{}, {}], kopf: { neig: -4 } }, [[14, 14, { lehne: 12, arme: [{ winkel: [44, 112], hand: "offen" }, { winkel: [44, 112], hand: "offen" }], mund: "klein", brauen: "hoch" }], [64, 14, { lehne: 0, arme: [{}, {}], mund: "gerade", brauen: "keine" }], [82, 12, { lehne: 7, arme: [{}, { winkel: [30, 128], hand: "offen" }] }], [104, 8, { augen: "gross", mund: "o", brauen: "hoch", lehne: 0, arme: [{}, {}] }], [136, 14, { arme: [{ winkel: [24, 70], hand: "offen" }, { winkel: [24, 70], hand: "offen" }] }], [156, 10, { augen: "froh", mund: "froh", brauen: "keine" }], [166, 10, { arme: [{ winkel: [14, 86], hand: "offen" }, {}] }]]);
    let q = p;
    if (f >= 178 && f < 236) q = { ...p, ...MENSCH.beuge(f < 210 ? anteil(f, 178, 26) : 1 - anteil(f, 210, 26), 0.95) };
    p.seh = f >= 126 && f < 176 ? [-0.2, -1] : p.seh;
    setze(this.g, fels + klein + gross + mensch(q));
  }
};

Object.assign(EFFEKTE, { p56kugel, p56sphinx, p56keks, p56karten, p56sockel, p56pendel, p56saeulen, p56brunnen, p56sonnenuhr, p56grotte });
}
