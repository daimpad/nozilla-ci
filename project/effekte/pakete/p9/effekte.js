/* Paket 9: Beteiligung. Acht Entwürfe, Prototyp, nicht Teil des CI.
   Bauweise siehe pipeline/LIESMICH.md, Figurenbilder aus quelle.py und posen.py. */
"use strict";
{
const K = "p9";
/* ---- Hilfen (in den Paketen 7 bis 10 gleich) ---------------------------- */
/* Figurenbilder: SPUR[K][name][i] liegt gepackt vor (posen.py), hier wieder als SVG.
   g = 1 heißt etwa 270 Bildpunkte hoch, w ist die Strichstärke des Umrisses im Bild. */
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
const platz = (name, i) => Math.min(Math.max(Math.floor(i || 0), 0), SPUR[K][name].length - 1);
function figur(name, i = 0, g = 1, w = 5) {
  const j = platz(name, i), s = name + "|" + j + "|" + g + "|" + w;
  if (!fertig.has(s)) fertig.set(s, SPUR[K][name][j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, q) => `stroke-width="${(q * w / 2.5 / g).toFixed(2)}"`));
  return fertig.get(s);
}
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g._bild !== svg) { g._bild = svg; g.innerHTML = svg; } }
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
/* Figur stellen: Fußpunkt x, y, Größe g, sp = −1 spiegelt */
function stelle(e, name, i, x, y, g = 1, sp = 1, w = 5, mehr = "") { setze(e, figur(name, i, g, w)); schiebe(e, x, y, `${mehr} scale(${sp * g} ${g})`); }
/* Ort einer Hand im Bild (n: 0 links, 1 rechts) für dieselben Angaben */
const hand = (name, i, n, x, y, g = 1, sp = 1) => { const m = MASS[K][name][platz(name, i)]; return [x + sp * g * m[2 * n], y + g * m[2 * n + 1]]; };
/* Weg eines Doppelschritts und das Bild des Gangs nach dem zurückgelegten Weg */
const SCHRITT = 117;
const schritt = (weit, g = 1) => (((weit / (SCHRITT * g)) % 1 + 1) % 1) * 12;
/* Ablauf: [[ab, name, Bild, Bilder je f], …] → [name, Bild] */
function ablauf(l, f) { let q = l[0]; for (const e of l) if (f >= e[0]) q = e; return [q[1], (q[2] || 0) + (f - q[0]) * (q[3] === undefined ? 0.5 : q[3])]; }
/* Weg durch Wegpunkte [Bild, Dauer, x, y, Sprunghöhe] auf der Hauskurve */
function lauf(p, f) {
  let [, , x, y] = p[0];
  for (const [ab, n, zx, zy, h = 0] of p.slice(1)) {
    if (f < ab) break;
    const u = h ? anteil(f, ab, n) : weg(f, ab, n), t = anteil(f, ab, n);
    x = mische(x, zx, u); y = mische(y, zy, u) - 4 * h * t * (1 - t);
  }
  return [x, y];
}
const rechteck = (x, y, b, h, fill = WEISS, w = 6, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 6, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const flaeche = (p, fill = WEISS, w = 6, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const RUND = ' stroke-linecap="round" stroke-linejoin="round"';
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
/* Zeichen ! und ? in der Schrift des Hauses */
const zeichen = (t, x, y, g, fill = INK) => `<text x="${r1(x)}" y="${r1(y)}" font-family="'Zilla Slab',serif" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}">${t}</text>`;
/* Sprechblase: Spitze bei (0, 0), Mitte bei (x, y), halbe Maße a und b */
const blase = (x, y, a, b, w = 6) => { const s = x < 0 ? -1 : 1; return `<path d="M0,0L${r1(x - s * a * 0.62)},${r1(y + b * 0.79)}A${a},${b} 0 1 ${s > 0 ? 1 : 0} ${r1(x - s * a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; };
/* Strahlen um einen Punkt zwischen den Winkeln a0 und a1 */
const strahlen = (x, y, r0, r2, a0, a1, n, w = 8) => { let d = ""; for (let i = 0; i < n; i++) { const a = mische(a0, a1, n > 1 ? i / (n - 1) : 0); d += `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + r2 * Math.cos(a))},${r1(y + r2 * Math.sin(a))}`; } return strich(d, w); };
/* vierzackiger Stern, das Zeichen für KI */
const stern = (x, y, r, fill = WEISS, w = 6) => { const p = []; for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.3 : r, a = i * Math.PI / 4 - Math.PI / 2; p.push([x + q * Math.cos(a), y + q * Math.sin(a)]); } return flaeche(p, fill, w); };
const papier = (id, boden) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>` + (boden ? strich(`M0,${boden}H${W}`, 5) : "");
/* federt nach einem Stoß bei Bild ab aus: 1, −…, 0 */
const feder = (f, ab, dauer = 6, tempo = 0.9) => f < ab ? 0 : Math.exp(-(f - ab) / dauer) * Math.cos((f - ab) * tempo);
/* wächst von 0 auf 1 und schießt kurz darüber hinaus */
const plopp = (f, ab, n = 9) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; };
/* isometrische Ebene als Matrix: x läuft entlang r (oder l), y nach unten */
const ebene = (art, r, l, z, s) => { const [x, y] = ipw(r, l, z, s), a = 24 * s, b = 12 * s; return `matrix(${art === "r" ? `1 .5 0 1 ${r1(x)} ${r1(y)}` : art === "l" ? `1 -.5 0 1 ${r1(x)} ${r1(y)}` : `${a / 100} ${b / 100} ${-a / 100} ${b / 100} ${r1(x)} ${r1(y)}`})`; };
/* Rathaus von vorn: Fuß bei (0, 0), 640 breit, 640 hoch bis zur Turmspitze.
   o: { laden: 0 offen … 1 zu, blick: −1 … 1 (Fenster als Augen) oder null, zu: Augen geschlossen, r: Raster } */
function rathaus(o = {}) {
  const r = o.r || WEISS, l = o.laden || 0, F = [[-245, -262], [-125, -262], [65, -262], [185, -262]], b = 70, h = 104;
  let g = rechteck(-66, -560, 132, 130, WEISS, 8) + flaeche([[-86, -560], [86, -560], [0, -640]], r, 8) + `<circle cy="-498" r="42" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>` + strich("M0,-526V-498L18,-486", 6);
  g += rechteck(-300, -340, 600, 320, WEISS, 8) + flaeche([[-330, -340], [330, -340], [0, -450]], WEISS, 8) + strich("M-232,-362L0,-428L232,-362Z", 5) + rechteck(-320, -22, 640, 22, WEISS, 7);
  F.forEach(([x, y], i) => {
    g += rechteck(x - 0, y, b - 10, h, PAPIER, 6);
    if (o.blick != null && (i === 1 || i === 2)) g += o.zu ? strich(`M${x + 8},${y + 56}q22,18 44,0`, 6, RUND) : `<circle cx="${r1(x + 30 + 13 * o.blick)}" cy="${y + 50 + 10 * (o.tief || 0)}" r="13"/>`; else g += strich(`M${x + 30},${y}v${h}M${x},${y + 50}h60`, 4);
    if (l > 0.02) { const q = (b - 10) / 2 * l; for (const [a, s] of [[x, 1], [x + 60, -1]]) { g += rechteck(s > 0 ? a : a - q, y, q, h, WEISS, 5); if (l > 0.6) for (let k = 1; k < 6; k++) g += strich(`M${r1(s > 0 ? a : a - q)},${y + k * 17}h${r1(q)}`, 3); } }
    g += rechteck(x - 8, y + h, b + 6, 12, WEISS, 5);
  });
  g += rechteck(-46, -160, 92, 138, r, 7) + strich("M0,-160V-22", 5) + `<circle cx="-12" cy="-88" r="5"/><circle cx="12" cy="-88" r="5"/>` + flaeche([[-64, -160], [64, -160], [0, -196]], WEISS, 7);
  return g;
}
/* Zettel mit Idee: Mitte bei (0, 0), 92 × 74 */
const idee = (art, fill = WEISS, w = 5) => rechteck(-46, -37, 92, 74, fill, w) + `<g transform="translate(0 1)">${{
  birne: `<path d="M-9,22V13Q-20,4 -18,-8A18,18 0 0 1 18,-8Q20,4 9,13V22Z" fill="${WEISS}" stroke="${INK}" stroke-width="4.5"/>` + strich("M-9,17H9", 4),
  baum: `<circle cy="-8" r="17" fill="${WEISS}" stroke="${INK}" stroke-width="4.5"/>` + strich("M0,-4V25M-12,25H12", 5),
  rad: `<g fill="none" stroke="${INK}" stroke-width="4.5"><circle cx="-18" cy="9" r="13"/><circle cx="18" cy="9" r="13"/><path d="M-18,9L-6,-12H10L18,9M-6,-12L2,9H-18M2,9L10,-12M-11,-17h10"/></g>`,
  bank: strich("M-28,4H28M-28,-10H28M-20,4V22M20,4V22M-24,-18V4M24,-18V4", 5),
  herz: `<path d="M0,22L-22,-1Q-26,-20 -11,-20Q-3,-20 0,-9Q3,-20 11,-20Q26,-20 22,-1Z" fill="${INK}"/>`,
  haus: strich("M-26,-2L0,-23L26,-2M-18,-7V22H18V-7M-5,22V6H5V22", 5),
  zeile: strich("M-30,-16H30M-30,0H22M-30,16H8", 6)
}[art]}</g>`;
const IDEEN = ["birne", "baum", "rad", "bank", "herz", "haus"];
/* Rollen eines Vielecks auf der Geraden y = 0: p konvex, im Uhrzeigersinn (Bild), Winkel w ≥ 0 → [Weg, Matrix-Angabe] */
function rolle(p, w) {
  let x = 0, k = p.reduce((b, q, i) => q[1] > p[b][1] + 0.01 || (Math.abs(q[1] - p[b][1]) < 0.01 && q[0] > p[b][0]) ? i : b, 0), rest = w, gedreht = 0;
  const n = p.length, dr = (q, a) => [q[0] * Math.cos(a) - q[1] * Math.sin(a), q[0] * Math.sin(a) + q[1] * Math.cos(a)];
  let kx = p[k][0];                                     // Ort der Ecke, die gerade aufliegt
  for (let i = 0; i < 400; i++) {
    const v = (k + n - 1) % n, d = [p[v][0] - p[k][0], p[v][1] - p[k][1]], a = Math.atan2(d[1], d[0]);   // nächste Kante nach rechts
    let noch = -(a + gedreht); while (noch < -1e-6) noch += PI2; while (noch >= PI2 - 1e-6) noch -= PI2;
    if (rest <= noch) { gedreht += rest; break; }
    gedreht += noch; rest -= noch; kx += Math.hypot(...d); k = v;
  }
  const e = dr(p[k], gedreht); return [kx - e[0], -e[1], gedreht * 180 / Math.PI];
}

/* ---- 67 Megafon verkehrt herum ---- */
const megafon = {
  n: 240,
  baue(svg) { svg.innerHTML = papier("p9m-r", 850) + "<g></g><g></g><g></g><g></g>"; [this.haus, this.f, this.meg, this.vorn] = [...svg.children].slice(-4); },
  zeige(f) {
    const G = 1.55, X = 330, Y = 822, H0 = 1350, B = 850, ruft = f < 78, dreh = weg(f, 84, 20) - weg(f, 218, 16);
    // Drei Rufe, dann drehen, dann leise in die weite Öffnung sprechen
    const stoss = [10, 34, 58].map(t => f >= t && f < t + 20 ? (f - t) / 20 : -1), laut = stoss.some(u => u >= 0 && u < 0.7);
    const spricht = f >= 116 && f < 214, silbe = spricht && f % 14 < 7;
    const [n, i] = ruft ? ["ruft", laut ? 1 : 0] : ["spricht", silbe ? 1 : 0];
    stelle(this.f, n, i, X, Y, G);
    // Rathaus: schließt die Läden und weicht zurück; später Ohr und Neigung zur Figur
    const zu = Math.min(weg(f, 16, 6) * 0.4 + weg(f, 38, 6) * 0.35 + weg(f, 60, 6) * 0.25, 1) * (1 - weg(f, 122, 12)), ohr = plopp(f, 130, 12) * (1 - weg(f, 214, 10)), hin = weg(f, 128, 16) - weg(f, 214, 14);
    const schlag = stoss.reduce((s, u) => s + (u > 0.25 ? Math.sin((u - 0.25) / 0.75 * Math.PI) : 0), 0), nick = f > 160 && f < 210 ? 1.2 * Math.sin((f - 160) * 0.25) : 0;
    let h = `<g transform="translate(${r1(H0 - 110 * hin)} ${B}) skewX(${r1(-4 * schlag + 5 * hin + nick)})">` + rathaus({ laden: zu, blick: -0.9 * hin, tief: 0.4 * hin, zu: f > 170 && f % 46 < 4, r: "url(#p9m-r)" });
    if (ohr > 0.01) h += `<g transform="translate(-300 -262) scale(${ohr.toFixed(3)})"><path d="M8,-84Q-92,-112 -104,-28Q-110,30 -66,52Q-46,64 -48,86Q-46,118 -4,112L8,100Z" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>${strich("M-8,-56Q-66,-72 -72,-20Q-72,8 -46,22M-14,-24Q-38,-22 -34,4Q-28,22 -12,30Q-22,52 -14,74", 6, RUND)}</g>`;
    setze(this.haus, h + "</g>");
    // Megafon: schmales Ende links (dreh 0), weites Ende links (dreh 1)
    const mx = X + 72, my = Y - 300, L = 330, c = Math.cos(Math.PI * dreh), cx = mx + L / 2 + 6, p = (x, y) => [cx + (x - L / 2) * c, my + y + 6 * Math.sin(f * 1.7) * (laut ? 1 : 0)], q = 22 * Math.abs(Math.sin(Math.PI * dreh));
    const r0 = 24, r2 = 104; let m = "";
    const kegel = flaeche([p(18, -r0), p(L - 8, -r2), p(L - 8, r2), p(18, r0)], WEISS, 8), mund = (x, r, w) => `<ellipse cx="${r1(p(x, 0)[0])}" cy="${r1(p(x, 0)[1])}" rx="${r1(Math.max(q * r / 60, 9))}" ry="${r}" fill="${x > 100 ? "url(#p9m-r)" : WEISS}" stroke="${INK}" stroke-width="${w}"/>`;
    m += kegel + rechteck(...(c > 0 ? p(-4, -34) : p(26, -34)), 30 * Math.max(Math.abs(c), 0.3), 68, WEISS, 7) + strich(`M${ecken([p(120, -52)])}L${ecken([p(120, 52)])}M${ecken([p(150, -60)])}L${ecken([p(150, 60)])}`, 5) + mund(L - 8, r2, 8);
    // Griff zur Hand
    const a = hand(n, i, 1, X, Y, G); m = strich(`M${r1(a[0] + 6)},${r1(a[1] + 14)}L${r1(a[0] + 12)},${r1(my + 30)}`, 26, RUND) + strich(`M${r1(a[0] + 6)},${r1(a[1] + 14)}L${r1(a[0] + 12)},${r1(my + 30)}`, 13, RUND).replace(INK, WEISS) + m;
    setze(this.meg, m);
    // Schall: laut als Zacken, leise als Punkte, die aus dem schmalen Ende ins Ohr laufen
    let v = ""; stoss.forEach(u => { if (u < 0) return; for (let k = 0; k < 3; k++) { const w = u * 1.25 - k * 0.16; if (w <= 0 || w >= 1) continue; const x = mx + L + 26 + 250 * w, hh = 90 + 130 * w; let d = ""; for (let j = 0; j <= 8; j++) d += `${j ? "L" : "M"}${r1(x + (j % 2 ? 24 : 0) - 40 * ((j - 4) / 4) ** 2)},${r1(my - hh + hh * j / 4)}`; v += strich(d, 11, ' stroke-linejoin="round"'); } });
    if (f >= 134 && f < 214) for (let k = 0; k < 7; k++) { const u = ((f - 134) / 34 - k / 7), w = ((u % 1) + 1) % 1; if (u < 0) continue; const x = mx + L + 14 + w * 96; v += strich(`M${r1(x)},${r1(my + 12 + 40 * w * w - 15)}q9,15 0,30`, 7, RUND); }
    setze(this.vorn, v);
  }
};

/* ---- 69 Briefkasten ohne Boden ---- */
const ohneBoden = {
  n: 280,
  baue(svg) {
    svg.innerHTML = papier("p9b-r", 850) + "<g></g><g></g><g></g><g></g><g></g><g></g><g></g><g></g>"; [this.pf, this.hin, this.hin2, this.bl, this.korb, this.kasten, this.fa, this.fb] = [...svg.children].slice(-8);
    this.wurf = Array.from({ length: 12 }, (_, k) => 14 + k * 13);
    // Lage im Korb: erst unten, dann hoch hinaus und daneben
    this.lage = [[-52, 806, -9], [44, 802, 12], [-6, 776, 78], [60, 752, -14], [-58, 748, 16], [4, 722, -6], [-46, 694, -22], [56, 692, 20], [2, 662, 8], [-190, 812, -8], [196, 812, 10], [10, 628, -16]];
    this.pf.innerHTML = rechteck(822, 470, 14, 380, WEISS, 6) + rechteck(1084, 470, 14, 380, WEISS, 6);
    const korbHinten = flaeche([[846, 640], [1074, 640], [1046, 846], [874, 846]], "url(#p9b-r)", 7);
    // Korb vorn als Gitter, Kasten mit Schlitz und Glühbirne, unten offen
    let k = ""; for (let i = 1; i < 7; i++) k += `M${r1(mische(846, 1074, i / 7))},640L${r1(mische(874, 1046, i / 7))},846`; for (let i = 1; i < 4; i++) { const u = i / 4; k += `M${r1(mische(846, 874, u))},${r1(mische(640, 846, u))}H${r1(mische(1074, 1046, u))}`; }
    const korbVorn = strich(k, 4) + strich("M846,640L874,846H1046L1074,640", 8) + rechteck(836, 632, 248, 16, WEISS, 6);
    this.hin.innerHTML = korbHinten; this.korb.innerHTML = korbVorn; this.hin2.innerHTML = korbHinten + korbVorn;
    this.kasten.innerHTML =
      flaeche([[800, 270], [848, 200], [1072, 200], [1120, 270]], WEISS, 8) + rechteck(886, 222, 148, 18, INK, 3) + strich("M812,270V520M1108,270V520", 9) + `<rect x="812" y="270" width="296" height="222" fill="${WEISS}"/>` + strich("M812,270H1108", 8) + strich("M812,270V520M1108,270V520", 9) +
      // abgerissener Boden: gezackte Kante und eine Klappe, die herunterhängt
      `<path d="M812,492l24,-12l26,16l28,-14l24,12l30,-16l26,16l28,-14l26,14l28,-16l26,14l30,-12" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + flaeche([[812, 500], [828, 500], [806, 604], [790, 600]], WEISS, 6) + `<circle cx="819" cy="498" r="9" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + `<g transform="translate(960 380) scale(2.3)">${idee("birne").replace(/<rect[^>]*\/>/, "")}</g>`;
  },
  zeige(f) {
    const G = 1.5, Y = 823, S = 1.08;
    const hoch = t => { const u = f - t; return u >= -9 && u < 0 ? (u + 9) / 9 * 5 : u >= 0 && u < 6 ? 5 - u / 6 * 5 : 0; };
    const seite = q => { const aus = this.wurf.filter((_, k) => k % 2 === q), t = aus.find(t => f < t + 6), i = t === undefined ? 0 : hoch(t); return [t, i]; };
    const figurAn = (e, q, sp, X, wer) => {
      const [t, i] = seite(q); let n = "wirft" + wer, j = i;
      if (f >= 164 && (q ? f >= 178 : true)) [n, j] = ablauf(q ? [[178, "bueckt2", 0, 0.5], [232, "bueckt2", 6, -0.7], [241, "wirft2", 0, 0]] : [[164, "bueckt", 0, 0.5], [196, "bueckt", 6, -0.7], [205, "ratlos", 0, 0.5], [238, "ratlos", 5, -0.6], [262, "wirft", 0, 0]], f);
      stelle(e, n, j, X, Y, G, sp);
      if (n.startsWith("wirft") && t !== undefined && f >= t - 13 && f < t) { const h = hand(n, j, 1, X, Y, G, sp), k = this.wurf.indexOf(t), u = anteil(f, t - 13, 4); return `<g transform="translate(${r1(h[0] + sp * 34)} ${r1(h[1] - 26)}) rotate(${sp * -8}) scale(${(u * S).toFixed(2)})">${idee(IDEEN[k % 6])}</g>`; } return "";
    };
    // Zum Schluss fährt der volle Korb nach rechts hinaus, ein leerer kommt von links
    const raus = 1300 * anteil(f, 238, 30) ** 1.6, rein = f >= 250 ? -1150 * (1 - haus(anteil(f, 250, 28))) : -3000; for (const e of [this.hin, this.bl, this.korb]) schiebe(e, raus, 0); schiebe(this.hin2, rein, 0);
    const vorn = figurAn(this.fa, 0, 1, 640, "") + "", vorn2 = figurAn(this.fb, 1, -1, 1280, "2");
    this.fa._bild = this.fb._bild = null; if (vorn) this.fa.insertAdjacentHTML("beforeend", ""); 
    let g = "", oben = "";
    this.wurf.forEach((t, k) => {
      if (f < t) return; const sp = k % 2 ? -1 : 1, u = f - t, [lx, ly, w] = this.lage[k], ein = 7, durch = 16;
      let x, y, a = 0;
      if (u < ein) { const q = u / ein; x = mische(960 - sp * 170, 960, q); y = mische(300, 215, q) - 120 * 4 * q * (1 - q) * 0.5; a = sp * 90 * q; const stueck = `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(a)}) scale(${S})">${idee(IDEEN[k % 6])}</g>`; oben += stueck; return; }
      const q = Math.min((u - ein) / durch, 1); x = 960 + lx * q ** 1.4 - (Math.abs(lx) > 150 ? 0 : 0); y = mische(330, ly, q * q); a = w * q + 90 * (1 - q); const nach = u - ein - durch, hop = nach > 0 && nach < 7 ? 14 * Math.sin(Math.PI * nach / 7) : 0;
      if (Math.abs(lx) > 150 && q > 0.55) { const z = (q - 0.55) / 0.45; y = mische(620, ly, z * z) - 60 * Math.sin(Math.PI * z); x = 960 + mische(lx * 0.25, lx, z); }
      g += `<g transform="translate(${r1(x)} ${r1(y - hop)}) rotate(${r1(a)}) scale(${S})">${idee(IDEEN[k % 6])}</g>`;
    });
    setze(this.bl, g); if (!this.ob) this.ob = neu(this.bl.parentNode, "<g></g>"); setze(this.ob, oben + vorn + vorn2 + (f >= 178 && f < 236 ? `<g transform="translate(560 ${Y - 455}) scale(${plopp(f, 206, 8).toFixed(3)})">${zeichen("?", 0, 0, 190)}</g>` : ""));
  }
};

/* ---- 70 Ehrenamt als Jonglage ---- */
const jonglage = {
  n: 384,
  baue(svg) { svg.innerHTML = papier("p9j-r", 850) + "<g></g><g></g><g></g>"; [this.a, this.b, this.v] = [...svg.children].slice(-3); this.ab = [-1, -1, 40, 62, 84, 104, 122]; },
  // Dinge des Ehrenamts: Schlüssel, Kanne, Ordner, Ball, Topfpflanze, Kasse, Megafon
  dinge: [
    () => strich("M0,12V52M0,36h18M0,50h14", 12) + `<circle cy="-14" r="26" fill="${WEISS}" stroke="${INK}" stroke-width="12"/>`,
    () => `<path d="M-30,-34H30L38,44H-38Z" fill="${WEISS}" stroke="${INK}" stroke-width="7"/><path d="M34,-18Q70,-16 62,16Q56,30 38,28M-32,-10L-62,-28" fill="none" stroke="${INK}" stroke-width="9"/>` + rechteck(-18, -50, 36, 14, INK, 2),
    () => rechteck(-34, -48, 68, 96, WEISS, 7) + strich("M-16,-48V48", 6) + rechteck(-2, -28, 24, 26, PAPIER, 5) + `<circle cx="10" cy="26" r="7" fill="none" stroke="${INK}" stroke-width="5"/>`,
    () => `<circle r="42" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>` + flaeche([[0, -17], [16, -5], [10, 14], [-10, 14], [-16, -5]], INK, 2) + strich("M0,-17V-40M16,-5L38,-13M10,14L24,33M-10,14L-24,33M-16,-5L-38,-13", 5),
    () => flaeche([[-30, 4], [30, 4], [22, 48], [-22, 48]], WEISS, 7) + `<path d="M0,4Q-42,-10 -34,-44Q-6,-40 0,4Q2,-46 32,-52Q42,-16 0,4Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
    () => rechteck(-48, -26, 96, 60, WEISS, 7) + strich("M-20,-26V-44H20V-26M-48,-6H48", 7) + rechteck(-10, -14, 20, 18, WEISS, 5),
    () => flaeche([[-44, -12], [36, -42], [36, 42], [-44, 12]], WEISS, 7) + strich("M-20,14L-10,44", 12)
  ],
  /* Phase des Kreislaufs: 1 = eine Runde; schneller, solange eine Person allein ist */
  phase(f) { const a = 1 / 46, b = 1 / 34, c = 1 / 76, t = 170; if (f <= 20) return f * a; if (f <= t) { const u = (f - 20) / (t - 20); return 20 * a + (f - 20) * a + (b - a) * (t - 20) * u * u / 2; } const p = this.phase(t), u = Math.min((f - t) / 26, 1); return p + 26 * (b * u - (b - c) * u * u / 2) + Math.min(Math.max(f - t - 26, 0), this.E - t - 26) * c + (f > this.E ? this.nach(f) : 0); },
  /* nach dem Zusammenspiel: gleichmäßig schneller, bis bei Bild n wieder eine ganze Runde voll ist */
  E: 286, nach(f) { const N = this.n - this.E, x = f - this.E, c = 1 / 76, z = this.phase(this.E), rest = Math.ceil(z + 1.55) - z; return c * x + (rest - c * N) * (x / N) ** 2; },
  zeige(f) {
    const G = 1.5, Y = 823, XA = 590, E = 286, viel = this.ab.filter(t => f >= t).length, schwank = f > 84 && f < 170 ? 6 * Math.sin(f * 0.23) * anteil(f, 84, 30) * (1 - anteil(f, 150, 20)) : 0;
    const p = this.phase(f), takt = (p * 7) % 2, i = (takt < 1 ? takt : 2 - takt) * 6.9, gem = f >= 214 && f < 330;
    const X = XA + schwank, na = gem ? "ruhig" : viel >= 5 && f < 176 ? "rudert" : "jongliert"; stelle(this.a, na, i, X, Y, G);
    // Die zweite Person kommt von rechts und fängt mit
    const fort = f >= 326, XB = fort ? mische(1330, 2110, anteil(f, 326, 56)) : mische(2080, 1330, anteil(f, 104, 70)); zeig(this.b, f >= 104); stelle(this.b, f < 174 || fort ? "kommt" : "ruhig2", f < 174 || fort ? schritt(Math.abs(2080 - XB), G) : 6.9 - i, XB, Y, G, fort ? 1 : -1);
    // Dinge: allein im Bogen von Hand zu Hand, zu zweit im Bogen von Person zu Person
    let v = ""; this.ab.forEach((t0, k) => {
      if (f < t0) return; const q0 = p + k / 7, tausch = 172, qT = this.phase(tausch) + k / 7, wechsel = Math.ceil(qT), u = ((q0 % 1) + 1) % 1, qE = this.phase(E) + k / 7, zurueck = Math.ceil(qE), zwei = f >= tausch && q0 >= wechsel && !(k < 2 && f >= E && q0 >= zurueck);
      let x, y, s = u < 0.5 ? u * 2 : u * 2 - 1;
      if (!zwei) { const hin = u < 0.5; x = X + (hin ? -1 : 1) * (135 + 215 * Math.sin(Math.PI * s)) * Math.cos(Math.PI * s); y = Y - 215 - (hin ? 520 : 290) * 4 * s * (1 - s); }
      else { const l = XA + 128, r = 1330 - 128, hin = u < 0.5; x = mische(hin ? l : r, hin ? r : l, s); y = Y - 230 - (hin ? 400 : 215) * 4 * s * (1 - s);
        if (q0 - wechsel < 0.5) { x = mische(X - 135, r, s) - 270 * Math.sin(Math.PI * s) * (1 - s); y = Y - 222 - 520 * 4 * s * (1 - s); } }   // erster Wurf noch aus der linken Hand
      // Zurück zu zwei Dingen: die beiden bleiben bei der ersten Person, die übrigen fliegen davon
      if (k < 2 && f >= E && q0 >= zurueck && q0 < zurueck + 0.5) { x = X + 135 + 110 * Math.sin(Math.PI * s); y = Y - 215 - 330 * 4 * s * (1 - s); }
      if (k >= 2 && f >= E) { const e = anteil(f, E + (k - 2) * 7, 20); if (e >= 1) return; x += 260 * e * (k % 2 ? 1 : 0.3); y -= 1150 * e * e; }
      // Neues fliegt von oben herein
      if (t0 > 0) { const e = anteil(f, t0, 16); x = mische(k % 2 ? X + 620 : X - 620, x, e); y = mische(-160, y, e * e); }
      v += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1((q0 * 360 * (k % 2 ? 1 : -1)) % 360)}) scale(1.12)">${this.dinge[k]()}</g>`;
    });
    if (viel >= 5 && f < 172) for (let k = 0; k < 4; k++) { const u = ((f + k * 6) % 24) / 24, s = k % 2 ? 1 : -1; v += `<path d="M0,-13Q10,0 0,9Q-10,0 0,-13Z" transform="translate(${r1(X + s * (74 + 50 * u))} ${r1(Y - 400 - 40 * u + 100 * u * u)})" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; }
    setze(this.v, v);
  }
};

/* ---- 100 Zettel werden Dach ---- */
const zettelDach = {
  n: 252,
  baue(svg) {
    svg.innerHTML = papier("p9z-r", 850) + "<g></g><g></g><g></g><g></g><g></g><g></g><g></g>"; [this.regen, this.tafel, this.a, this.b, this.c, this.dach, this.wolke] = [...svg.children].slice(-7);
    this.tafel.innerHTML = strich("M190,560L150,850M590,560L630,850", 12) + rechteck(110, 210, 560, 380, WEISS, 9) + rechteck(100, 584, 580, 18, WEISS, 6);
    this.M = 1290; this.T = 285; this.N = 20; const s = this.sitz = [], bx = 440, st = 0.43;     // First, halbe Breite, Gefälle
    for (let r = 0; r < 2; r++) for (let q = 0; q < 5; q++) for (const d of [-1, 1]) { const u = (q + 0.5 + (r ? 0.0 : 0)) / 5, x = this.M + d * bx * u, y = this.T + bx * u * st + r * 46 - 20; s.push({ x, y, w: d * Math.atan(st) * 180 / Math.PI, ab: 74 + (1 - u) * 52 + (d > 0 ? 3 : 0) + (r ? -6 : 8) }); }
    s.forEach((e, k) => { e.vx = 170 + (k % 5) * 110; e.vy = 262 + Math.floor(k / 5) * 88; }); this.bx = bx; this.st = st;
  },
  dachY(x) { const d = Math.abs(x - this.M); return d > this.bx + 46 ? 1e4 : this.T - 62 + d * this.st; },
  zeige(f) {
    const G = 1.25, Y = 828, zuende = f >= 232 ? weg(f, 232, 18) : 0, wolk = weg(f, 6, 24) - zuende, regnet = f >= 24 && f < 236, dicht = f >= 146;
    // Wolke
    const wx = this.M, wy = mische(-190, 100, wolk); setze(this.wolke, `<path d="M-330,60Q-420,60 -410,-10Q-396,-66 -320,-56Q-300,-140 -190,-116Q-130,-190 -20,-150Q80,-196 150,-120Q270,-150 300,-60Q400,-70 408,0Q410,60 330,60Z" transform="translate(${wx} ${r1(wy)}) scale(.95 .7)" fill="url(#p9z-r)" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`);
    // Regen: fällt bis zum Dach, wenn dort schon ein Zettel liegt, sonst bis zum Boden; läuft am Dach ab
    let r = ""; if (regnet) for (let k = 0; k < 66; k++) {
      const x = wx - 380 + ((k * 137) % 760), u = ((f * 0.052 + zufall(k)) % 1), da = f - 24 > u * 20 ? 1 : 0; if (!da) continue; const y = mische(wy + 40, 850, u), auf = this.sitz.some(e => Math.abs(e.x - x) < 46 && f >= e.ab + 24), ende = auf ? this.dachY(x) + 6 : 846;
      if (y < ende - 34) r += `M${r1(x)},${r1(y)}l-4,34`; else if (y < ende + 40) r += `M${r1(x - 12)},${r1(ende - 12)}l-9,-11M${r1(x + 8)},${r1(ende - 12)}l9,-11`;
    }
    if (dicht && regnet) for (const d of [-1, 1]) for (let k = 0; k < 5; k++) { const u = ((f * 0.03 + k / 5) % 1), x = this.M + d * (this.bx + 52) * Math.min(u * 1.6, 1), ab = u * 1.6 - 1; r += ab < 0 ? `M${r1(x)},${r1(this.dachY(x) - 4)}l${d * 30},${r1(30 * this.st)}` : `M${r1(x + d * 14)},${r1(mische(this.dachY(this.M + d * this.bx) + 40, 846, ab / 0.6))}v30`; }
    if (dicht && regnet) for (const d of [-1, 1]) { const p = 1 + 0.12 * Math.sin(f * 0.5); r += `M${r1(this.M + d * 508 - 60 * p)},850h${r1(120 * p)}M${r1(this.M + d * 508 - 34)},862h70`; }
    setze(this.regen, strich(r, 6, RUND));
    // Gruppe
    const figurAn = (e, w, x, v) => { const [n, i] = ablauf([[0, "nass-" + w, 0, 0], [34 + v, "nass-" + w, 0, 0.6], [142 + v, "trocken-" + w, 0, 0.5], [236, "trocken-" + w, 6, 0]], f); if (f >= 240) stelle(e, "nass-" + w, 0, x, Y, G); else stelle(e, n, i, x, Y - (n[0] === "n" && i > 4 ? 3 * Math.abs(Math.sin(f * 0.7 + v)) : 0), G); };
    figurAn(this.a, "a", this.M - 235, 3); figurAn(this.c, "c", this.M + 235, 6); figurAn(this.b, "b", this.M, 0);
    // Zettel: hängen an der Tafel, fliegen im Bogen und werden Schindeln; der letzte am First ist grün
    let z = ""; this.sitz.forEach((e, k) => {
      const u = weg(f, e.ab, 24), t = anteil(f, e.ab, 24), zur = zuende > 0 ? weg(f, 230 + (k % 5), 16) : 0, q = u - zur, tq = zur > 0 ? 1 - zur : t, flatt = tq > 0 && tq < 1 ? Math.sin(f * 0.9 + k) * 16 : 0;
      const x = mische(e.vx, e.x, q), y = mische(e.vy, e.y, q) - 190 * 4 * tq * (1 - tq) * (0.6 + 0.4 * zufall(k)), nass = u >= 1 && zur === 0 && f > 146 ? 1.5 * Math.sin(f * 1.1 + k * 2) : 0;
      z += `<g transform="translate(${r1(x)} ${r1(y + nass)}) rotate(${r1(e.w * q + (1 - q) * (zufall(k + 3) - 0.5) * 9 + flatt)}) scale(${mische(0.98, 1.2, q).toFixed(3)} ${mische(0.98, 0.95, q).toFixed(3)})">${k > 9 ? rechteck(-46, -37, 92, 74) + `<g transform="scale(1)">${idee(IDEEN[k % 6])}</g>` : idee(IDEEN[k % 6])}</g>`;
    });
    const gr = plopp(f, 142, 10) * (1 - weg(f, 228, 8)); if (gr > 0.01) z += `<g transform="translate(${this.M} ${this.T - 34}) scale(${gr.toFixed(3)})">${flaeche([[-86, 36], [0, -6], [86, 36], [86, 72], [0, 30], [-86, 72]], GRUEN, 7)}</g>`;
    setze(this.dach, z);
  }
};

/* ---- 101 Protokoll schläft ein ---- */
const protokollSchlaeft = {
  n: 264,
  baue(svg) {
    svg.innerHTML = papier("p9p-r") + `<defs><clipPath id="p9p-c"><polygon points="0,0"/></clipPath></defs><g transform="translate(1200 480)"></g><g></g><g></g>`;
    this.s = 4.7; this.w = svg.children[svg.children.length - 3]; this.f = svg.children[svg.children.length - 2]; this.v = svg.children[svg.children.length - 1]; this.c = svg.querySelector("#p9p-c polygon");
  },
  /* Protokoll als Blatt mit Beinen: Fuß bei (0, 0), 230 hoch */
  blatt(o) {
    const p = o.geh, bein = (x, q) => { const s = p == null ? 0 : Math.sin(q), h = p == null ? 0 : Math.max(Math.cos(q), 0); return strich(`M${x},-60L${r1(x + 22 * s)},${r1(-8 - 16 * h)}h20`, 12, ' stroke-linejoin="round"'); };
    const arm = (s, e, h) => strich(`M${s * 92},-190L${s * e[0]},${e[1]}L${s * h[0]},${h[1]}`, 12, RUND) + `<circle cx="${s * h[0]}" cy="${h[1]}" r="13" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`;
    const y = o.gaehnt || 0, au = o.zu || y > 0.35;
    return bein(-32, (p || 0) + Math.PI) + bein(26, p || 0) + `<path d="M-92,-56V-330H56L92,-294V-56Z" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + strich("M56,-330V-294H92", 6) +
      (au ? strich("M-46,-258q12,10 24,0M18,-258q12,10 24,0", 6, RUND) : `<circle cx="-34" cy="-256" r="7"/><circle cx="30" cy="-256" r="7"/>` + strich("M-48,-265h28M16,-265h28", 6)) + `<ellipse cx="-2" cy="${r1(-222 + 6 * y)}" rx="${r1(9 + 13 * y)}" ry="${r1(3 + 22 * y)}" fill="${y > 0.2 ? INK : INK}"/>` + strich("M-62,-168H60M-62,-144H60M-62,-120H60M-62,-96H20", 7) +
      (y > 0.2 ? arm(-1, [126, -160], [150, -120]) + arm(1, [mische(126, 128, y), mische(-160, -246, y)], [mische(150, 34, y), mische(-120, -224, y)]) : arm(-1, [116, -150], [112, -108]) + arm(1, [116, -150], [112, -108]));
  },
  zeige(f) {
    const s = this.s, R = "url(#p9p-r)", P = (...q) => q.map(e => ipw(...e, s)), A = 4.4, L = 3.2, H2 = 92, z0 = 25, zh = 24;     // Schrank: Breite entlang r, Tiefe l, Höhe; offene Lade
    // Lade: offen, zuziehen in drei Rucken, atmet danach
    const auf = weg(f, 8, 18), zu = weg(f, 172, 9) * 0.36 + weg(f, 184, 9) * 0.34 + weg(f, 196, 9) * 0.3, atem = f > 212 ? 0.09 * (1 - Math.cos((f - 212) * PI2 / 26)) : 0, d = 3.1 * (auf - zu) + atem;
    const front = (z, h, l) => flaeche(P([0.25, l, z], [A - 0.25, l, z], [A - 0.25, l, z + h], [0.25, l, z + h]), WEISS, 6) + `<g transform="${ebene("r", 0, l, z + h, s)}">${rechteck(24 * s * A / 2 - 62, 10 * s * 0.4, 124, 40, PAPIER, 5)}${strich(`M${24 * s * A / 2 - 40},${h * s - 40}v16h80v-16`, 8)}</g>`;
    let g = kasten(-1.2, -1.2, -7, A + 2.4 + 1.2, L + 7.6, 7, s, R, PAPIER);
    g += kasten(0, 0, 0, A, L, H2, s, WEISS, WEISS, R) + front(3, 20, L) + front(66, 23, L);
    // Öffnung der offenen Lade
    g += flaeche(P([0.25, L, z0], [A - 0.25, L, z0], [A - 0.25, L, z0 + zh + 13], [0.25, L, z0 + zh + 13]), d > 0.02 ? R : WEISS, 6);
    const l1 = L + d, li = 0.5, re = A - 0.5; let lade = "";
    lade += flaeche(P([li, L, z0 + 2], [re, L, z0 + 2], [re, l1, z0 + 2], [li, l1, z0 + 2]), WEISS, 5);          // Boden
    lade += flaeche(P([li, L, z0 + 2], [li, l1, z0 + 2], [li, l1, z0 + zh], [li, L, z0 + zh]), PAPIER, 5);        // Innenseite links
    // Akten in der Lade und das Protokoll, wenn es liegt
    const liegt = f >= 128, sinkt = weg(f, 128, 12); let innen = "";
    if (liegt) {
      const lb = L + d - 0.15, la = lb - 2.75, zz = z0 + mische(24, 17, sinkt) + (f > 150 && f < 200 ? 0.8 * Math.sin(f * 0.3) : 0), q = (r, l) => ipw(r, l, zz, s), mat = (() => { const o = q(0.75, la), a = q(A - 0.75, la), b = q(0.75, lb); return `matrix(${r1((a[0] - o[0]) / 1.84) / 100} ${r1((a[1] - o[1]) / 1.84) / 100} ${r1((b[0] - o[0]) / 2.74) / 100} ${r1((b[1] - o[1]) / 2.74) / 100} ${r1(o[0])} ${r1(o[1])})`; })();
      const decke = weg(f, 146, 14);
      // Kopf hinten am Schrank, Decke von vorn heraufgezogen
      innen = `<g transform="${mat}">${rechteck(0, 0, 184, 274, WEISS, 8)}${strich("M46,74q12,10 24,0M112,74q12,10 24,0", 7, RUND)}<ellipse cx="92" cy="104" rx="${f % 26 < 13 ? 10 : 7}" ry="${f % 26 < 13 ? 9 : 5}"/>${strich("M28,150H156M28,176H156M28,202H156", 7)}${decke > 0.02 ? `<rect x="-10" y="${r1(mische(274, 128, decke))}" width="204" height="${r1(mische(0, 150, decke))}" fill="${PAPIER}" stroke="${INK}" stroke-width="8"/>` + strich(`M-10,${r1(mische(274, 152, decke))}H194`, 6) : ""}</g>`;
      // nur, was außerhalb des Schranks liegt
      this.c.setAttribute("points", ecken(P([-2, L, -30], [A + 2, L, -30], [A + 2, L + 9, -30], [-2, L + 9, 400]).concat(P([-2, L, 200], [A + 2, L, 200])).slice(0, 0).concat([[ipw(0.25, L, 0, s)[0], 900], [ipw(0.25, L, z0 + zh + 13, s)[0], ipw(0.25, L, z0 + zh + 13, s)[1]], [ipw(A - 0.25, L, z0 + zh + 13, s)[0], ipw(A - 0.25, L, z0 + zh + 13, s)[1]], [ipw(A - 0.25, L, 0, s)[0], 900], [-2000, 900], [-2000, -900], [ipw(0.25, L, 0, s)[0], -900]])));
    }
    const vorn = flaeche(P([re, L, z0 + 2], [re, l1, z0 + 2], [re, l1, z0 + zh], [re, L, z0 + zh]), WEISS, 6) + front(z0, 39 - 1, l1);
    // Seite rechts der Lade liegt vor dem Inhalt
    setze(this.w, g + (d > 0.005 ? lade : "") + `<g clip-path="url(#p9p-c)">${innen}</g>` + (d > 0.005 ? vorn : front(z0, 38, L)));
    // Das Protokoll kommt, gähnt, steigt ein
    const o = [1200, 480], fuss = [440, 880], q = ipw(A / 2, L + 1.7, z0 + 20, s), ziel = [o[0] + q[0], o[1] + q[1] + 60]; let v = "";
    if (f < 134) {
      const an = anteil(f, 0, 46), x = mische(-160, fuss[0], an), ga = f >= 52 && f < 88 ? Math.sin(Math.PI * anteil(f, 52, 36)) : 0, sp = haus(anteil(f, 100, 26)), sy = anteil(f, 100, 26), klein = 1;
      const X = mische(x, ziel[0], sp), Y2 = mische(fuss[1], ziel[1], sp) - 200 * 4 * sy * (1 - sy), dreh = 0, sch = f >= 126 ? 1 - 0.55 * anteil(f, 126, 7) : 1, streck = f >= 94 && f < 100 ? 0.92 : 1;
      v = `<g transform="translate(${r1(X)} ${r1(Y2)}) rotate(${dreh}) scale(${0.95 * klein} ${(0.95 * sch * streck * (1 + 0.05 * ga)).toFixed(3)})">${this.blatt({ geh: an < 1 ? x * 0.034 : null, gaehnt: ga, zu: f > 84 && f < 96 })}</g>`;
    }
    setze(this.f, v);
    // schläft: Blase mit Mond, Lade atmet
    let b = ""; const m = plopp(f, 216, 10) * (1 - weg(f, 254, 9)); if (m > 0.01) { const p = ipw(0.6, L, z0 + 34, s); b = `<g transform="translate(${r1(o[0] + p[0] - 26)} ${r1(o[1] + p[1])}) scale(${m.toFixed(3)})"><circle cx="-34" cy="-26" r="11" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><circle cx="-72" cy="-62" r="18" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><ellipse cx="-190" cy="-165" rx="118" ry="88" fill="${WEISS}" stroke="${INK}" stroke-width="7"/><path d="M-176,-220A56,56 0 1 0 -134,-140A48,48 0 0 1 -176,-220Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>${stern(-140, -196, 18, INK, 2)}</g>`; }
    if (f >= 172 && f < 208) { const k = [172, 184, 196].map(t => anteil(f, t, 9)).filter(u => u > 0 && u < 1)[0]; if (k !== undefined) { const p = ipw(0, l1, z0 + 20, s); b += strich(`M${r1(o[0] + p[0] - 60 - 30 * k)},${r1(o[1] + p[1] + 20)}h-50M${r1(o[0] + p[0] - 50 - 30 * k)},${r1(o[1] + p[1] - 20)}h-36`, 7); } }
    setze(this.v, b);
  }
};

/* ---- 122 Durchs Raster fallen ---- */
const durchsRaster = {
  n: 246,
  baue(svg) {
    svg.innerHTML = papier("p9r-r") + `<defs><clipPath id="p9r-c"><polygon points="0,0"/></clipPath></defs><g transform="translate(960 190)"></g><g></g><g></g><g clip-path="url(#p9r-c)"><g></g></g><g></g>`;
    const k = [...svg.children]; [this.boden, this.a, this.b, this.cg, this.v] = k.slice(-5); this.c = this.cg.firstChild; this.clip = svg.querySelector("#p9r-c polygon"); this.s = 3.75; this.o = [960, 190];
    // Kästchen des Formulars: Breite 1.5, Abstand 2.2
    this.kast = []; for (let r = 0; r < 4; r++) for (let l = 0; l < 4; l++) this.kast.push([0.55 + r * 2.2, 0.55 + l * 2.2]);
    this.loch = 10; this.ja = [[8, 8], [7, 32]];
  },
  mitte(k) { const [r, l] = this.kast[k], q = ipw(r + 0.8, l + 0.8, 0, this.s); return [this.o[0] + q[0], this.o[1] + q[1]]; },
  ort(r, l) { const q = ipw(r, l, 0, this.s); return [this.o[0] + q[0], this.o[1] + q[1]]; },
  zeige(f) {
    const s = this.s, P = (...q) => q.map(e => ipw(...e, s)), G = 1.02, L = 9.1, R = "url(#p9r-r)", offen = weg(f, 152, 7) - weg(f, 228, 12), wack = f >= 138 && f < 152 ? 4 * Math.sin(f * 2.4) : 0;
    // Formular als Platte: Kopfzeile fehlt, nur Kästchen
    // Drei Stege führen vom Bildrand auf die Platte, damit niemand über leerem Grund steht
    let g = kasten(4.85, -9, -7, 1.8, 9, 7, s, R, WEISS) + kasten(-9, 7.05, -7, 9, 1.8, 7, s, R, WEISS) + kasten(0, 0, -7, L, L, 7, s, R, WEISS) + kasten(7.05, L, -7, 1.8, 7, 7, s, R, WEISS);
    this.kast.forEach(([r, l], k) => {
      const loch = k === this.loch, p = P([r, l, 0], [r + 1.6, l, 0], [r + 1.6, l + 1.6, 0], [r, l + 1.6, 0]);
      if (loch && offen > 0.02) { // Klappe nach unten, dahinter die Wände des Schachts
        g += flaeche(p, INK, 6) + flaeche(P([r, l, 0], [r + 1.6, l, 0], [r + 1.6, l, -7], [r, l, -7]), R, 4) + flaeche(P([r, l, 0], [r, l + 1.6, 0], [r, l + 1.6, -7], [r, l, -7]), WEISS, 4);
        g = g + `<g></g>`;
      } else g += flaeche(p, PAPIER, loch && wack ? 9 : 6);
      const j = this.ja.find(e => e[0] === k); if (j && f >= j[1] + 26 && f < 234) { const u = plopp(f, j[1] + 26, 8); g += ""; }
    });
    this.boden._bild === g || setze(this.boden, g);
    // Zwei finden ihr Kästchen: sie kommen gesprungen
    const spring = (e, w, k, ab, von) => { const [x, y] = this.mitte(k), u = anteil(f, ab, 22), weg2 = f >= 224 ? anteil(f, 224, 21) : 0, t = u - weg2, hop = 70 * Math.abs(Math.sin(3 * Math.PI * t)), X = mische(von[0], x, t), Y = mische(von[1], y, t) - hop, land = f > ab + 22 && f < ab + 30 ? 1 - 0.07 * Math.sin(Math.PI * (f - ab - 22) / 8) : 1; zeig(e, u > 0 && weg2 < 1); const [n, i] = ablauf([[0, "steht-" + w, 0, 0], [ab + 28, "steht-" + w, 0, 0.5]], f); setze(e, figur(n, i, G, 5)); schiebe(e, X, Y, ` scale(${G * ((von[0] > 960) !== (weg2 > 0) ? -1 : 1)} ${(G * land).toFixed(3)})`); };
    spring(this.a, "a", 8, 8, this.ort(5.75, -7.4)); spring(this.b, "b", 7, 32, this.ort(-4.6, 7.95));
    // Die dritte probiert zwei Kästchen, passt nirgends und fällt durch
    const p0 = this.ort(8.3, 18.2), stat = [[64, 15, 28], [104, 14, 14], [130, 10, 14]]; let x = p0[0], y = p0[1], h = 0, vorher = p0, land = 0;
    // Wege: von links vorn auf Kästchen, jeweils mit einem Sprung; steht zwischen den Linien
    for (const [ab, k, n] of stat) { const z = this.mitte(k), u = anteil(f, ab, n); const ziel = k === this.loch ? z : [z[0] + 58, z[1] + 29]; if (u > 0) { x = mische(vorher[0], ziel[0], u); y = mische(vorher[1], ziel[1], u); h = n > 20 ? 70 * Math.abs(Math.sin(3 * Math.PI * u)) : 130 * 4 * u * (1 - u); land = ab + n; } vorher = ziel; }
    const faellt = f >= 153, u = Math.max(f - 153, 0), yy = y - h + (f < 156 ? 0 : 1.5 * (f - 156) ** 2); zeig(this.cg, f >= 64 && f < 200);
    let [n, i] = f < 92 || (h > 0) ? ["steht-c", 0] : f < 144 ? ["fragt", (f - land) * 0.6] : ["fragt", 5]; if (faellt) [n, i] = ["faellt", f % 8 < 4 ? 0 : 1];
    stelle(this.c, n, i, x, yy, G);
    // Beschnitt: im Loch verschwindet, was unter den vorderen Kanten liegt
    const [r, l] = this.kast[this.loch], q = P([r, l + 1.6, 0], [r + 1.6, l + 1.6, 0], [r + 1.6, l, 0]).map(e => [e[0] + this.o[0], e[1] + this.o[1]]); this.clip.setAttribute("points", ecken(faellt ? [[q[0][0], -400], q[0], q[1], q[2], [q[2][0], -400]].map((e, j) => j === 0 ? [e[0] - 300, -400] : j === 4 ? [e[0] + 300, -400] : e) : [[-400, -400], [2400, -400], [2400, 1400], [-400, 1400]]));
    // Kreuz an den falschen Kästchen, Fragezeichen über dem Loch
    let v = ""; for (const [k, ab] of this.ja) { const z = this.mitte(k), u2 = plopp(f, ab + 24, 8) * (1 - weg(f, 222, 6)); if (u2 > 0.01) v += `<g transform="translate(${r1(z[0])} ${r1(z[1] - (k === 8 ? 385 : 372))}) scale(${u2.toFixed(3)})">${rechteck(-46, -46, 92, 92, WEISS, 7)}${haken(-2, 2, 62, 14)}</g>`; } for (const [ab, k] of [[92, 15], [118, 14]]) { const z = this.mitte(k), u2 = plopp(f, ab, 7) * (1 - weg(f, ab + 16, 5)); if (u2 > 0.01) v += `<g transform="translate(${r1(z[0] + 58)} ${r1(z[1] - 335)}) scale(${u2.toFixed(3)})">${rechteck(-46, -46, 92, 92, WEISS, 7)}${kreuz(0, 0, 50, 14)}</g>`; }
    const fr = plopp(f, 176, 9) * (1 - weg(f, 222, 8)); if (fr > 0.01) { const z = this.mitte(this.loch); v += `<g transform="translate(${r1(z[0])} ${r1(z[1] - 62)}) scale(${fr.toFixed(3)})">${zeichen("?", 0, 0, 210)}</g>`; }
    if (f >= 156 && f < 176) { const z = this.mitte(this.loch); v += strahlen(z[0], z[1] - 20, 90 + 3 * (f - 156), 125 + 4 * (f - 156), -2.7, -0.44, 5, 8); }
    setze(this.v, v);
  }
};

/* ---- 123 Den Stein ins Rollen bringen ---- */
const steinRollt = {
  n: 366,
  baue(svg) {
    svg.innerHTML = papier("p9s-r", 850) + `<g><g></g><g></g></g>`; this.welt = svg.lastElementChild; [this.st, this.f] = this.welt.children;
    // Steine: Vielecke, unten flach; Größe, Ort
    const stein = (R, n, k) => { const p = []; for (let i = 0; i < n; i++) { const a = Math.PI / 2 - Math.PI / n + i * PI2 / n, r = R * (0.92 + 0.16 * zufall(k * 7 + i)); p.push([r * Math.cos(a), r * Math.sin(a)]); } const m = Math.max(p[0][1], p[1][1]); p[0][1] = p[1][1] = m; return p.map(q => [q[0], q[1] - m]); };
    this.steine = [[20, 7, 470], [38, 7, 630], [68, 8, 860], [108, 8, 1140]].map(([R, n, x], k) => ({ R, x, p: stein(R, n, k + 1) }));
    // Hülle des Rathauses in der gezeichneten Größe
    this.g = 0.64; this.h = [[-320, 0], [-330, -340], [0, -640], [330, -340], [320, 0]].map(q => [q[0] * this.g, q[1] * this.g]); this.hx = 1660;
  },
  zeige(f) {
    // Anstoß: jeder Stein rollt bis zum nächsten, der größere rollt weiter
    const S = this.steine, ab = [36, 50, 72, 100, 134], weite = [], Y = 850, G = 1.45;
    S.forEach((s, k) => { const n = S[k + 1], ziel = n ? n.x - n.R * 0.95 - s.R * 0.9 : this.hx - 330 * this.g - s.R * 0.95; weite.push(ziel - s.x); });
    let g = ""; S.forEach((s, k) => {
      const u = anteil(f, ab[k], ab[k + 1] - ab[k]), v = u * (0.7 + 0.3 * u), umfang = s.p.reduce((a, q, i) => a + Math.hypot(q[0] - s.p[(i + 1) % s.p.length][0], q[1] - s.p[(i + 1) % s.p.length][1]), 0), w = v * weite[k] / umfang * PI2; const [x, y, d] = rolle(s.p, w);
      g += `<g transform="translate(${r1(s.x + x)} ${r1(Y + y)}) rotate(${r1(d)})">${flaeche(s.p, k % 2 ? WEISS : WEISS, 7)}${strich(`M${r1(-s.R * 0.5)},${r1(-s.R * 1.25)}L${r1(-s.R * 0.15)},${r1(-s.R * 0.95)}L${r1(-s.R * 0.3)},${r1(-s.R * 0.6)}M${r1(s.R * 0.3)},${r1(-s.R * 0.5)}l${r1(s.R * 0.25)},${r1(-s.R * 0.2)}`, Math.min(6, s.R / 7), RUND)}</g>`;
      if (f >= ab[k + 1] && f < ab[k + 1] + 9) { const t = (f - ab[k + 1]) / 9, zx = s.x + weite[k] + s.R * 0.95; g += strahlen(zx, Y - s.R * 1.1, s.R * (0.5 + 0.5 * t) + 10, s.R * (0.9 + 0.8 * t) + 24, -2.3, -0.8, 4, 7); }
    });
    // Rathaus: ruckt, kippt, rollt einmal ganz herum und steht wieder
    const zoeg = f < 156 ? 0.10 * Math.sin(Math.PI * anteil(f, 134, 12)) + 0.2 * Math.sin(Math.PI * anteil(f, 146, 12)) * 0 : 0, t = anteil(f, 148, 92), rollt = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t), [x, y, d] = rolle(this.h, Math.max(rollt * PI2 * 0.99999, zoeg));
    const wach = f >= 134, rund = f > 148 && f < 240; g += `<g transform="translate(${r1(this.hx + x)} ${r1(Y + y)}) rotate(${r1(d)}) scale(${this.g})">${rathaus({ blick: rund ? Math.sin(f * 0.4) : 0, zu: !wach, tief: 0, r: "url(#p9s-r)" })}</g>`;
    if (f >= 240 && f < 250) g += strich(`M${r1(this.hx + x - 200)},838l-40,-24M${r1(this.hx + x + 200)},838l40,-24M${r1(this.hx + x - 215)},846h-50M${r1(this.hx + x + 215)},846h50`, 7);
    // Danach geht es weiter zur nächsten Reihe: dieselben Steine, dasselbe Rathaus, um P versetzt
    const P = 3320; if (f >= 270) g += S.map(s => `<g transform="translate(${s.x + P} ${Y})">${flaeche(s.p, WEISS, 7)}${strich(`M${r1(-s.R * 0.5)},${r1(-s.R * 1.25)}L${r1(-s.R * 0.15)},${r1(-s.R * 0.95)}L${r1(-s.R * 0.3)},${r1(-s.R * 0.6)}M${r1(s.R * 0.3)},${r1(-s.R * 0.5)}l${r1(s.R * 0.25)},${r1(-s.R * 0.2)}`, Math.min(6, s.R / 7), RUND)}</g>`).join("") + `<g transform="translate(${this.hx + P} ${Y}) scale(${this.g})">${rathaus({ blick: 0, zu: true, tief: 0, r: "url(#p9s-r)" })}</g>`;
    setze(this.st, g);
    // Figur stupst, jubelt, läuft hinterher
    const G2 = G, l0 = 330 + 13.6 * Math.max(Math.min(f, 246) - 92, 0), lx = f < 278 ? l0 : mische(l0, 330 + P, anteil(f, 278, 84)); let n, i;
    if (f < 92) [n, i] = ablauf([[0, "stupst", 0, 0], [16, "stupst", 0, 0.32], [44, "stupst", 6, -0.4], [60, "jubelt", 0, 0]], f); else if (f < 246) [n, i] = ["rennt", schritt(lx - 330, G2)]; else if (f < 278) [n, i] = ["jubelt", f < 270 ? Math.min((f - 246) * 0.6, 5) : 5 - (f - 270) * 0.6]; else if (f < 362) [n, i] = ["rennt", schritt(lx - 330, G2)]; else [n, i] = ["stupst", 0];
    stelle(this.f, n, i, lx, Y - 24, G2);
    // Kamera folgt
    const kam = 1810 * haus(anteil(f, 134, 114)) + (P - 1810) * (1 - Math.cos(Math.PI * anteil(f, 278, 88))) / 2; schiebe(this.welt, -kam, 0);
  }
};

/* ---- 139 Website zur Anprobe ---- */
const anprobe = {
  n: 252,
  baue(svg) {
    svg.innerHTML = papier("p9a-r", 850) + "<g></g><g></g><g></g><g></g>"; [this.pod, this.fen, this.a, this.b] = [...svg.children].slice(-4); this.v = neu(svg, "<g></g>");
    this.pod.innerHTML = rechteck(700, 780, 520, 70, WEISS, 8) + rechteck(740, 728, 440, 56, WEISS, 8) + strich("M700,800H1220", 5);
    // Nadeln: Bild, Seite, Höhe
    this.nadel = [[44, -1, 0.30], [58, 1, 0.34], [72, -1, 0.52], [86, 1, 0.56], [100, -1, 0.74], [114, 1, 0.78]];
  },
  zeige(f) {
    // Fenster: zu weit und zu lang, nach dem Abstecken passt es
    const zu = plopp(f, 138, 14) * (f >= 234 ? 1 - weg(f, 234, 14) : 1), eng = this.nadel.reduce((s, e) => s + weg(f, e[0] + 4, 6), 0) / 6 * (1 - Math.min(zu, 1)) * (f < 200 ? 1 : 0);
    const B2 = mische(640 - 70 * eng, 440, zu), H2 = mische(520, 400, zu), X = 960, F = 728, bein = mische(70, 122, zu), y1 = F - bein, y0 = y1 - H2, froh = f >= 156 && f < 234, dreh = froh ? 2.4 * Math.sin((f - 156) * 0.16) * (1 - anteil(f, 206, 12)) : 0;
    const wab = (u, s) => (1 - Math.min(zu, 1)) * (13 * Math.sin(u * 9 + s * 2 + f * 0.05) * (1 - 0.4 * eng) - s * 0), rand = s => { const p = []; for (let i = 0; i <= 14; i++) { const u = i / 14; let x = B2 / 2 + 26 * u * (1 - Math.min(zu, 1)) + wab(u, s); for (const e of this.nadel) if (e[1] === s && f >= e[0] && f < 200) x -= 34 * Math.exp(-(((u - e[2]) / 0.07) ** 2)) * weg(f, e[0], 6) * (1 - Math.min(zu, 1)); p.push([X + s * x, y0 + 64 + (H2 - 64) * u]); } return p; };
    const li = rand(-1), re = rand(1), saum = []; for (let i = 1; i < 12; i++) { const u = i / 12; saum.push([mische(re[14][0], li[14][0], u), y1 + (1 - Math.min(zu, 1)) * 12 * Math.sin(u * 20 + f * 0.05)]); }
    let g = ""; for (const s of [-1, 1]) g += strich(`M${X + s * 70},${r1(y1 - 6)}V${F - 12}h${s > 0 ? 34 : -34}`, 15, ' stroke-linejoin="round"');
    const arm = (s) => { const a = [X + s * B2 / 2 * 0.97, y0 + 130], w = froh ? [[s * 56, 50], [s * 6, 104]] : [[s * 92, 14], [s * 176, 8]]; return strich(`M${ecken([a])}L${ecken([[a[0] + w[0][0], a[1] + w[0][1]]])}L${ecken([[a[0] + w[1][0], a[1] + w[1][1]]])}`, 14, RUND) + `<circle cx="${r1(a[0] + w[1][0])}" cy="${r1(a[1] + w[1][1])}" r="15" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`; };
    g += arm(-1) + arm(1);
    g += flaeche([...li, ...saum.slice().reverse(), ...re.slice().reverse()], WEISS, 8) + rechteck(X - B2 / 2, y0, B2, 64, WEISS, 8) + [0, 1, 2].map(k => rechteck(X - B2 / 2 + 22 + k * 32, y0 + 22, 20, 20, WEISS, 5)).join("");
    // Gesicht in der Kopfzeile
    const gx = X + 20; g += (froh ? strich(`M${gx - 34},${r1(y0 + 32)}q9,-12 18,0M${gx + 24},${r1(y0 + 32)}q9,-12 18,0M${gx - 8},${r1(y0 + 38)}q12,14 24,0`, 6, RUND) : `<circle cx="${gx - 24}" cy="${r1(y0 + 28)}" r="6"/><circle cx="${gx + 32}" cy="${r1(y0 + 28)}" r="6"/>` + strich(`M${gx - 8},${r1(y0 + 46)}h24`, 5, RUND));
    // Inhalt: erst verstreut und abgeschnitten, dann geordnet
    const q = Math.min(zu, 1), I = (a, b) => a.map((v, k) => mische(v, b[k], q)), bild = I([-250, 100, 210, 130], [-180, 92, 150, 118]), z1 = I([40, 190, 240], [0, 108, 178]), z2 = I([-40, 262, 180], [0, 142, 178]), z3 = I([-250, 300, 150], [0, 176, 120]), kn = I([60, 410, 220, 60], [-90, 292, 180, 66]);
    g += `<g transform="translate(${X} ${r1(y0)})">${rechteck(bild[0], bild[1], bild[2], bild[3], "url(#p9a-r)", 6)}${strich(`M${r1(bild[0] + 14)},${r1(bild[1] + bild[3] - 12)}l${r1(bild[2] * 0.3)},${r1(-bild[3] * 0.5)}l${r1(bild[2] * 0.22)},${r1(bild[3] * 0.3)}l${r1(bild[2] * 0.14)},${r1(-bild[3] * 0.2)}l${r1(bild[2] * 0.2)},${r1(bild[3] * 0.4)}`, 6)}${[z1, z2, z3].map(z => strich(`M${r1(z[0])},${r1(z[1])}h${r1(z[2])}`, 11)).join("")}${rechteck(kn[0], kn[1], q > 0.5 ? kn[2] : Math.min(kn[2], B2 / 2 - kn[0] - 4), kn[3], q > 0.9 ? GRUEN : WEISS, 7)}${strich(`M${r1(kn[0] + 34)},${r1(kn[1] + kn[3] / 2)}h${q > 0.5 ? 112 : 80}`, 9)}</g>`;
    // Falten und Nadeln
    if (q < 0.5) { for (const s of [-1, 1]) g += strich(`M${r1(X + s * (B2 / 2 - 34))},${r1(y0 + 250)}q${-s * 22},60 ${s * 6},130M${r1(X + s * (B2 / 2 - 84))},${r1(y1 - 90)}q${-s * 10},40 ${s * 4},74`, 5, RUND); for (const [t, s, u] of this.nadel) { if (f < t || f > 200) continue; const p = [X + s * (B2 / 2 + 26 * u - 30), y0 + 64 + (H2 - 64) * u]; g += strich(`M${r1(p[0] - s * 40)},${r1(p[1] + 8)}L${r1(p[0] + s * 34)},${r1(p[1] - 10)}`, 5) + `<circle cx="${r1(p[0] + s * 38)}" cy="${r1(p[1] - 11)}" r="9"/>`; } }
    setze(this.fen, `<g transform="rotate(${r1(dreh)} ${X} ${F})">${g}</g>`);
    // Zwei Personen: links steckt ab, rechts säumt
    const G = 1.45, Y = 826, zeigt = f >= 146 && f < 238, wer = (e, s, x, nn, fertigN) => { const t = this.nadel.filter(n => n[1] === s).map(n => n[0]).find(t => f < t + 7), i = t === undefined ? 0 : f < t - 7 ? 0 : f < t ? (f - t + 7) / 7 * 4 : 4 - (f - t) / 7 * 4, geht = weg(f, 128, 14) - weg(f, 236, 12), X2 = x + s * 70 * geht; if (zeigt) stelle(e, fertigN, (f - 146) * 0.5, X2, Y, G, -s); else stelle(e, nn, i, X2, Y, G, -s); return zeigt ? null : hand(nn, i, 1, X2, Y, G, -s); };
    const h1 = wer(this.a, -1, 440, "steckt", "zufrieden"), h2 = wer(this.b, 1, 1545, "saeumt", "zufrieden2"); let v = "";
    // Maßband der linken Person, Nadel der rechten
    if (h1) v += strich(`M${r1(h1[0] + 6)},${r1(h1[1] - 34)}l44,-12`, 5) + `<circle cx="${r1(h1[0] + 2)}" cy="${r1(h1[1] - 33)}" r="9"/>`; if (h2) v += strich(`M${r1(h2[0] - 6)},${r1(h2[1] - 34)}l-44,-12`, 5) + `<circle cx="${r1(h2[0] - 2)}" cy="${r1(h2[1] - 33)}" r="9"/>`;
    if (f >= 140 && f < 156) v += strahlen(X, 420, 330 + 6 * (f - 140), 380 + 8 * (f - 140), -3.0, -0.14, 9, 9);
    setze(this.v, v);
  }
};

Object.assign(EFFEKTE, { megafon, ohneBoden, jonglage, zettelDach, protokollSchlaeft, durchsRaster, steinRollt, anprobe });
}
