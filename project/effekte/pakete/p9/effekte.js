/* Paket 9: Beteiligung. Acht Entwürfe, Prototyp, nicht Teil des CI.
   Bauweise siehe pipeline/LIESMICH.md, Figurenbilder aus quelle.py und posen.py. */
"use strict";
{
const K = "p9";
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
const papierfrei = id => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>`;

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
/* gleicht Strichstärken an: Umrisse 5, innen 3,5; g ist das Maß, in dem das Stück später steht */
const linien = (s, g = 1, grenze = 6.5) => s.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${((w >= grenze ? 5 : 3.5) / g).toFixed(2)}"`);
const megafon = {
  n: 226,
  baue(svg) { svg.innerHTML = papierfrei("p9m-r") + boden(70, 1850, 850, 130) + "<g></g><g></g><g></g>"; [this.haus, this.f, this.vorn] = [...svg.children].slice(-3); },
  zeige(f) {
    const g = 4.6, X = 330, B = 850, H0 = 1330, u = MENSCH.weich(anteil(f, 88, 24)), kipp = Math.sin(Math.PI * anteil(f, 88, 24));
    // Drei Rufe, dann drehen, dann leise in die weite Öffnung sprechen
    const stoss = [10, 34, 58].map(t => f >= t && f < t + 20 ? (f - t) / 20 : -1), druck = Math.max(0, ...stoss.map(v => v < 0 ? 0 : Math.sin(Math.PI * Math.min(v * 1.3, 1)))), spricht = f >= 122 && f < 206, silbe = spricht && f % 14 < 7;
    const hin = MENSCH.weich(anteil(f, 128, 18)), nick = f > 150 ? 1.1 * Math.sin((f - 150) * .22) * (1 - anteil(f, 196, 12)) : 0;
    const p = { x: X, y: B, g, blick: 90, lehne: 5 * druck + 5 * hin, kopf: { neig: 3 * druck + 3 * hin }, mund: druck > .15 ? "lachen" : f < 84 ? "warnen" : f < 122 ? "gerade" : silbe ? "o" : "laecheln", augen: druck > .15 ? "kneifen" : "punkt", brauen: f < 84 ? "aerger" : f < 122 ? "hoch" : undefined, lid: f < 84 ? 0 : MENSCH.lid(f, 3), beine: fussstand(X, B, g, 90) };
    // Der Trichter sitzt immer am Mund: schmales Ende, solange gerufen wird, danach das weite
    const K = MENSCH.stelle(p).kopf, mx = K[0] + 14.5 * g, my = K[1] + 6 * g, L = 330, c = Math.cos(Math.PI * u), r0 = 22, r2 = 100, cx = mx + mische(L / 2 + 8, L / 2 + 14, u) - 84 * kipp + 10 * kipp, zit = 5 * Math.sin(f * 1.7) * druck, my2 = my + 26 * kipp + zit;
    const P = (x, y) => [cx + (x - L / 2) * c, my2 + y], q = 24 * Math.abs(Math.sin(Math.PI * u));
    const mund = (x, r, w) => `<ellipse cx="${r1(P(x, 0)[0])}" cy="${r1(my2)}" rx="${r1(Math.max(q * r / 60, 8))}" ry="${r}" fill="${x > 100 ? "url(#p9m-r)" : WEISS}" stroke="${INK}" stroke-width="${w}"/>`;
    const griff = P(78, 0)[0], m = rechteck(griff - 11, my2 + 20, 22, 78, WEISS, 5) + (c > 0 ? "" : mund(L - 8, r2, 5)) + flaeche([P(14, -r0), P(L - 8, -r2), P(L - 8, r2), P(14, r0)], INK, 5) + rechteck(P(0, 0)[0] - 10, my2 - 32, 20, 64, WEISS, 5) + strich(`M${ecken([P(130, -48)])}V${r1(my2 + 48)}M${ecken([P(156, -54)])}V${r1(my2 + 54)}`, 4).replace(INK, WEISS) + (c > 0 ? mund(L - 8, r2, 5) : "");
    // Die nahe Hand hält den Griff, nach dem Drehen den Trichter von der Seite; die ferne stützt von unten
    const hA = [mx + 78, my2 + 62], hB = [mx + 74, my2 + 40];
    p.ding = m; p.arme = [{ zu: [mische(hA[0], hB[0], u), mische(hA[1], hB[1], u)], hand: "faust", haelt: true }, { zu: [mische(mx + 104, mx + 92, u), my2 + mische(60, 74, u)], hand: "offen", lage: "hinten" }];
    setze(this.f, MENSCH.zeichne(p));
    // Rathaus: schließt die Läden und weicht mit dem First zurück; später Ohr und Neigung zur Figur
    const zu = Math.min(weg(f, 16, 6) * .4 + weg(f, 38, 6) * .35 + weg(f, 60, 6) * .25, 1) * (1 - weg(f, 132, 12)), ohr = plopp(f, 140, 12), schlag = stoss.reduce((s, v) => s + (v > .25 ? Math.sin((v - .25) / .75 * Math.PI) : 0), 0);
    let h = `<g transform="translate(${H0} ${B}) skewX(${r1(-4 * schlag + 5.5 * hin + nick)})">` + linien(rathaus({ laden: zu, blick: -.9 * hin, tief: .4 * hin, zu: f > 160 && f % 46 < 4, r: "url(#p9m-r)" }));
    if (ohr > .01) h += `<g transform="translate(-300 -262) scale(${ohr.toFixed(3)})"><path d="M8,-84Q-92,-112 -104,-28Q-110,30 -66,52Q-46,64 -48,86Q-46,118 -4,112L8,100Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${strich("M-8,-56Q-66,-72 -72,-20Q-72,8 -46,22M-14,-24Q-38,-22 -34,4Q-28,22 -12,30Q-22,52 -14,74", 3.5, RUND)}</g>`;
    setze(this.haus, h + "</g>");
    // Schall: laut als Zacken, leise als kleine Bögen, die aus dem schmalen Ende ins Ohr laufen
    let v = ""; stoss.forEach(w0 => { if (w0 < 0) return; for (let k = 0; k < 3; k++) { const w = w0 * 1.25 - k * .16; if (w <= 0 || w >= 1) continue; const x = mx + L + 24 + 200 * w, hh = 80 + 110 * w; let d = ""; for (let j = 0; j <= 8; j++) d += `${j ? "L" : "M"}${r1(x + (j % 2 ? 22 : 0) - 40 * ((j - 4) / 4) ** 2)},${r1(my - hh + hh * j / 4)}`; v += strich(d, 7, ' stroke-linejoin="round"'); } });
    if (f >= 146 && f < 214) for (let k = 0; k < 6; k++) { const t = (f - 146) / 40 - k / 6, w = ((t % 1) + 1) % 1; if (t < 0 || f - w * 40 > 204) continue; const x0 = mx + L + 34, x = mische(x0, H0 - 372, w); v += strich(`M${r1(x)},${r1(my + 60 * w * w - 14)}q9,14 0,28`, 5, RUND); }
    setze(this.vorn, v);
  }
};

/* ---- 69 Briefkasten ohne Boden ---- */
const ohneBoden = {
  n: 256,
  baue(svg) {
    svg.innerHTML = papierfrei("p9b-r") + boden(200, 1720, 850, 150) + `<defs><clipPath id="p9b-s"><rect x="-200" y="-200" width="2400" height="616"/><rect x="-200" y="400" width="1000" height="700"/><rect x="1120" y="400" width="1000" height="700"/></clipPath></defs>` + "<g></g><g></g><g></g><g></g><g></g><g></g><g></g>"; [this.pf, this.bl, this.korb, this.kasten, this.fa, this.fb, this.ob] = [...svg.children].slice(-7);
    this.wurf = Array.from({ length: 12 }, (_, k) => 22 + k * 12);
    this.lage = [[-46, 812, -9], [40, 808, 12], [-6, 786, 78], [52, 770, -14], [-50, 766, 16], [4, 748, -6], [-40, 730, -22], [48, 728, 20], [2, 706, 8], [-172, 868, -8], [178, 868, 10], [10, 682, -16]];
    this.pf.innerHTML = rechteck(826, 560, 14, 262, WEISS, 5) + rechteck(1080, 560, 14, 262, WEISS, 5) + flaeche([[858, 694], [1062, 694], [1038, 846], [882, 846]], "url(#p9b-r)", 5);
    let k = ""; for (let i = 1; i < 7; i++) k += `M${r1(mische(858, 1062, i / 7))},700L${r1(mische(882, 1038, i / 7))},846`; for (let i = 1; i < 4; i++) { const u = i / 4; k += `M${r1(mische(858, 882, u))},${r1(mische(694, 846, u))}H${r1(mische(1062, 1038, u))}`; }
    this.korb.innerHTML = strich(k, 3.5) + strich("M858,694L882,846H1038L1062,694", 5, ' stroke-linejoin="round"') + rechteck(846, 684, 228, 16, WEISS, 5);
    // Kasten mit Schlitz im Dach, unten abgerissen; der Boden hängt an einem Scharnier
    this.kasten.innerHTML = flaeche([[822, 552], [838, 552], [816, 656], [800, 652]], WEISS, 5) + `<path d="M812,448H1108V556l-30,-16l-26,14l-28,-12l-26,14l-28,-14l-26,16l-30,-14l-24,14l-28,-16l-26,12l-24,-14Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + flaeche([[800, 448], [848, 378], [1072, 378], [1120, 448]], WEISS, 5) + rechteck(876, 408, 168, 16, INK, 2) + `<circle cx="826" cy="550" r="8" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/><g transform="translate(960 494) scale(1.35)">${linien(idee("birne").replace(/<rect[^>]*\/>/, ""), 1.35, 1)}</g>`;
  },
  zettel: (k, x, y, w, g = .9) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${g})">${linien(idee(IDEEN[k % 6]), g, 9)}</g>`,
  person(f, q) {
    // Zieht einen Zettel vom Stapel in der fernen Hand, hebt ihn, wirft; bückt sich später, ohne die Füße zu bewegen
    const g = 4.1, Y = 862, s = q ? -1 : 1, X = q ? 1330 : 590, nah = q ? 1 : 0, p = { x: X, y: Y, g, blick: q ? 270 : 90, wer: q ? "dutt" : "", mund: "laecheln", lid: MENSCH.lid(f, 2 + q) };
    const R = (a, b) => [X + s * a * g, Y - b * g], meine = this.wurf.filter((_, k) => k % 2 === q), t = meine.find(t => f < t + 9), stapel = R(20, 45), oben = R(20, 82), los = R(31, 70), noch = meine.filter(t => f < t - 9).length;
    let hand = R(9, 44), k = -1; if (t !== undefined) { const m = (a, b, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u)], w = MENSCH.weich; hand = f < t - 9 ? m(R(17, 47), stapel, w(anteil(f, t - 14, 4))) : f < t - 3 ? m(stapel, oben, w(anteil(f, t - 9, 6))) : f < t + 2 ? m(oben, los, anteil(f, t - 3, 5)) : m(los, R(17, 47), w(anteil(f, t + 2, 7))); if (f >= t - 9 && f < t) k = this.wurf.indexOf(t); }
    const ab = 164 + 12 * q, b = MENSCH.weich(anteil(f, ab, 18)) - (q ? 0 : MENSCH.weich(anteil(f, 200, 16))), fern = R(21, 42), h0 = { zu: hand, hand: "faust", haelt: true }, h1 = { zu: fern, hand: "faust", haelt: true }, knie = [{ zu: R(20, 24), hand: "locker" }, { zu: R(17, 23), hand: "locker" }], u = MENSCH.weich(anteil(f, ab, 14));
    if (f >= ab) { const e = MENSCH.beuge(b, .62); Object.assign(p, e, { augen: "gross", brauen: "hoch", mund: "klein" }); }
    p.arme = [0, 1].map(i => { const a = i === nah ? h0 : h1; return u > 0 ? { von: a, nach: knie[i === nah ? 0 : 1], t: u } : a; });
    if (!q && f >= 200) { const d = MENSCH.weich(anteil(f, 200, 16)); p.blick = mische(90, 50, d); p.brauen = "skeptisch"; p.mund = "schief"; p.augen = "punkt"; p.arme = [0, 1].map(i => ({ von: knie[i], nach: { winkel: i ? [40, 78] : [34, 92], hand: "offen" }, t: d })); }
    p.beine = fussstand(X, Y, g, p.blick);
    let d = ""; for (let j = 0; j < Math.min(noch, 4); j++) d += this.zettel(meine.indexOf(t) * 2 + q + 2 * j, fern[0] + s * (8 + 3 * j), fern[1] - 20 - 4 * j, s * (8 - 5 * j), .72); if (k >= 0) d += this.zettel(k, hand[0] + s * 20, hand[1] - 22, -8 * s);
    p.ding = u < .1 ? d : ""; return [p, k >= 0 ? null : null];
  },
  zeige(f) {
    const S = [0, 1].map(q => this.person(f, q)[0]); setze(this.fa, MENSCH.zeichne(S[0])); setze(this.fb, MENSCH.zeichne(S[1]));
    // Zettel: Bogen zum Schlitz, taucht ein, fällt unten heraus in den Korb oder daneben
    let g = "", oben = "";
    this.wurf.forEach((t, k) => {
      if (f < t) return; const s = k % 2 ? -1 : 1, d = f - t, X = s > 0 ? 590 : 1330, x0 = X + s * (27 * 4.1 + 20), y0 = 862 - 76 * 4.1 - 22, ein = 13, durch = 15, [lx, ly, w] = this.lage[k];
      if (d < ein) { const u = d / ein; oben += this.zettel(k, mische(x0, 960, u), mische(y0, 440, u) - 175 * 4 * u * (1 - u), s * mische(-8, 88, u)); return; }
      const q = Math.min((d - ein) / durch, 1), nach = d - ein - durch, hop = nach > 0 && nach < 8 ? 9 * Math.sin(Math.PI * nach / 8) : 0; let x = 960 + lx * q ** 1.4, y = mische(500, ly, q * q);
      if (Math.abs(lx) > 150) { const z = Math.max(0, (q - .5) / .5); x = 960 + mische(lx * .15 * Math.min(q * 2, 1), lx, z); y = q < .5 ? mische(500, 668, (q * 2) ** 2) : mische(668, ly, z * z) - 70 * Math.sin(Math.PI * z); }
      g += this.zettel(k, x, y - hop, mische(90, w, q));
    });
    setze(this.bl, g); const fr = plopp(f, 214, 8); setze(this.ob, `<g clip-path="url(#p9b-s)">${oben}</g>` + (fr > .01 ? `<g transform="translate(470 440) scale(${fr.toFixed(3)})">${zeichen("?", 0, 0, 170)}</g>` : ""));
  }
};

/* ---- 70 Ehrenamt als Jonglage ---- */
const jonglage = {
  n: 350,
  baue(svg) { svg.innerHTML = papierfrei("p9j-r") + boden(180, 1990, 850, 140) + "<g></g><g></g><g></g>"; [this.a, this.b, this.v] = [...svg.children].slice(-3); this.ab = [-1, -1, 34, 54, 74, 92, 108]; },
  // Dinge des Ehrenamts: Schlüssel, Kanne, Ordner, Ball, Topfpflanze, Kasse, Megafon
  dinge: [
    () => `<path d="M-6,10H6V58H-6ZM6,34H20V44H6ZM6,50H16V58H6Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M0,-42A26,26 0 1 1 -.1,-42ZM0,-28A12,12 0 1 0 .1,-28Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" fill-rule="evenodd"/>`,
    () => `<path d="M34,-18Q70,-16 62,16Q56,30 38,28" fill="none" stroke="${INK}" stroke-width="14"/><path d="M34,-18Q70,-16 62,16Q56,30 38,28" fill="none" stroke="${WEISS}" stroke-width="5"/><path d="M-32,-2L-66,-30L-56,-38L-28,-20Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-30,-34H30L38,44H-38Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + rechteck(-20, -48, 40, 14, WEISS, 5) + strich("M-22,-18H24", 3.5),
    () => rechteck(-34, -48, 68, 96, WEISS, 5) + strich("M-16,-48V48", 3.5) + rechteck(-4, -30, 28, 28, PAPIER, 3.5) + `<circle cx="10" cy="24" r="8" fill="none" stroke="${INK}" stroke-width="3.5"/>`,
    () => `<circle r="42" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + flaeche([[0, -17], [16, -5], [10, 14], [-10, 14], [-16, -5]], INK, 1) + strich("M0,-17V-40M16,-5L38,-13M10,14L24,33M-10,14L-24,33M-16,-5L-38,-13", 3.5),
    () => `<path d="M0,4Q-42,-10 -34,-44Q-6,-40 0,4Q2,-46 32,-52Q42,-16 0,4Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + flaeche([[-26, 8], [26, 8], [19, 50], [-19, 50]], WEISS, 5) + rechteck(-32, 0, 64, 14, WEISS, 5),
    () => strich("M-20,-26V-44H20V-26", 5) + rechteck(-48, -26, 96, 60, WEISS, 5) + strich("M-48,-4H48", 3.5) + rechteck(-10, -13, 20, 18, WEISS, 3.5),
    () => strich("M-16,12L-8,44", 12) + strich("M-16,12L-8,40", 4).replace(INK, WEISS) + flaeche([[-44, -12], [30, -40], [30, 40], [-44, 12]], WEISS, 5) + rechteck(30, -44, 10, 88, WEISS, 5)
  ],
  /* Phase des Kreislaufs: 1 = eine Runde; schneller, solange eine Person allein ist, ruhig zu zweit */
  phase(f) { const a = 1 / 46, b = 1 / 34, c = 1 / 76, t = 188; if (f <= 20) return f * a; if (f <= t) { const u = (f - 20) / (t - 20); return f * a + (b - a) * (t - 20) * u * u / 2; } const p = this.phase(t), u = Math.min((f - t) / 26, 1); return p + 26 * (b * u - (b - c) * u * u / 2) + Math.max(f - t - 26, 0) * c; },
  zeige(f) {
    const g = 4.2, Y = 850, XA = 590, XB = 1330, tausch = 190, viel = this.ab.filter(t => f >= t).length, p = this.phase(f);
    const not = MENSCH.weich(anteil(f, 78, 16)) * (1 - MENSCH.weich(anteil(f, 200, 14))), dr = MENSCH.weich(anteil(f, 258, 14)), schwank = not * Math.sin(f * .23);
    // Hände: jede fängt und wirft im Wechsel, sieben Mal je Runde; der Griff gibt nach und schnellt hoch
    const wurf = i => Math.cos((p * 7 + i * .5) * PI2), a = { x: XA, y: Y, g, blick: mische(0, 44, dr), huefte: [2.6 * schwank, 1.4 * not + .5 * wurf(0)], lehne: 3.4 * schwank, kopf: { neig: -5 * schwank, dy: -.6 }, seh: [.8 * Math.sin(p * PI2), -.8 * (1 - dr)], beine: fussstand(XA, Y, g, 0), saat: 1, lid: MENSCH.lid(f, 1) };
    Object.assign(a, not > .5 ? { augen: "gross", brauen: "sorge", mund: "welle" } : f > 200 ? { augen: "froh", mund: "lachen" } : { mund: "froh" });
    if (dr > 0) { const A = fussstand(XA, Y, g, 0), E = fussstand(XA, Y, g, 44); a.beine = A.map((q, i) => { const t = MENSCH.weich(anteil(f, 258 + 5 * i, 8)); return { fuss: [mische(q.fuss[0], E[i].fuss[0], t), mische(q.fuss[1], E[i].fuss[1], t) - 9 * Math.sin(Math.PI * t)] }; }); }
    const hA = [-1, 1].map((s, i) => [mische(XA + s * 128, XA + (i ? 122 : 74), dr), Y - mische(205, i ? 212 : 196, dr) - 14 * wurf(i)]); a.arme = hA.map(z => ({ zu: z, hand: "offen" })); setze(this.a, MENSCH.zeichne(a));
    // Die zweite Person kommt von rechts, bleibt stehen, dreht sich halb nach vorn und fängt mit
    const b = spiel(f, { x: 2050, y: Y, g, blick: 270, wer: "dutt", mund: "froh", saat: 4 }, [[84, "geh", XB, { schritt: 20, takt: 10 }], [186, 10, { blick: 316, mund: "lachen", augen: "froh" }]]); zeig(this.b, f >= 84);
    const an = MENSCH.weich(anteil(f, 176, 14)); if (an > 0) { const hB = [0, 1].map(i => ({ zu: [XB - (i ? 74 : 122), Y - (i ? 196 : 212) - 14 * wurf(i + 1)], hand: "offen" })); b.arme = [0, 1].map(i => an < 1 ? { von: b.arme[i], nach: hB[i], t: an } : hB[i]); if (f > 196) b.huefte = [0, .5 * wurf(1)]; }
    setze(this.b, MENSCH.zeichne(b));
    // Dinge: allein im Bogen von Hand zu Hand, zu zweit im Bogen von Person zu Person; das Ding liegt über der Handfläche
    let v = ""; const qT0 = this.phase(tausch); this.ab.forEach((t0, k) => {
      if (f < t0) return; const q0 = p + k / 7, wechsel = Math.ceil(qT0 + k / 7), u = ((q0 % 1) + 1) % 1, zwei = f >= tausch && q0 >= wechsel, hin = u < .5, s = hin ? u * 2 : u * 2 - 1, H = 42; let x, y;
      if (!zwei) { const [L, R] = hA, A = hin ? L : R, E = hin ? R : L; x = mische(A[0], E[0], s) + (hin ? -1 : 1) * 150 * Math.sin(PI2 * s) * (hin ? 1 : .8); y = Y - 205 - H - (hin ? 500 : 285) * 4 * s * (1 - s); }
      else { const l = XA + 110, r = XB - 110, erst = q0 - wechsel < .5; x = mische(hin ? (erst ? hA[0][0] : l) : r, hin ? r : l, hin && erst ? s ** 1.9 : s); y = Y - 212 - H - (hin ? (erst ? 480 : 395) : 215) * 4 * s * (1 - s); }
      if (t0 > 0) { const e = anteil(f, t0, 18); x = mische(k % 2 ? XA + 560 : XA - 480, x, e); y = mische(-160, y, e * e); }
      v += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1((q0 * 360 * (k % 2 ? 1 : -1)) % 360)})">${this.dinge[k]()}</g>`;
    });
    if (not > .3) for (let k = 0; k < 4; k++) { const u = ((f + k * 6) % 24) / 24, s = k % 2 ? 1 : -1; v += `<path d="M0,-13Q10,0 0,9Q-10,0 0,-13Z" transform="translate(${r1(XA + s * (78 + 46 * u))} ${r1(Y - 385 - 40 * u + 100 * u * u)})" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>`; }
    setze(this.v, v);
  }
};

/* ---- 100 Zettel werden Dach ---- */
const zettelDach = {
  n: 232,
  baue(svg) {
    svg.innerHTML = papierfrei("p9z-r") + boden(70, 1870, 850, 130) + "<g></g><g></g><g></g><g></g><g></g><g></g><g></g>"; [this.regen, this.tafel, this.wolke, this.a, this.b, this.c, this.dach] = [...svg.children].slice(-7);
    this.tafel.innerHTML = strich("M190,560L150,846M590,560L630,846", 15, RUND) + strich("M190,560L150,846M590,560L630,846", 6, RUND).replace(INK, WEISS) + rechteck(110, 210, 560, 380, WEISS, 5) + rechteck(100, 584, 580, 18, WEISS, 5);
    this.M = 1290; this.T = 285; const s = this.sitz = [], bx = 440, st = .43;     // First, halbe Breite, Gefälle
    for (let r = 0; r < 2; r++) for (let q = 0; q < 5; q++) for (const d of [-1, 1]) { const u = (q + .5) / 5, x = this.M + d * bx * u, y = this.T + bx * u * st + r * 46 - 20; s.push({ x, y, w: d * Math.atan(st) * 180 / Math.PI, ab: 74 + (1 - u) * 52 + (d > 0 ? 3 : 0) + (r ? -6 : 8) }); }
    s.forEach((e, k) => { e.vx = 170 + (k % 5) * 110; e.vy = 262 + Math.floor(k / 5) * 88; }); this.bx = bx; this.st = st;
  },
  dachY(x) { const d = Math.abs(x - this.M); return d > this.bx + 46 ? 1e4 : this.T - 62 + d * this.st; },
  zeige(f) {
    const g = 3.6, Y = 850, wolk = weg(f, 6, 24), regnet = f >= 24, dicht = f >= 146, wx = this.M, wy = mische(-20, 176, wolk);
    setze(this.wolke, NATUR.wolke(wx, wy, 600, { form: 0, fuell: "url(#p9z-r)" }));
    // Regen: fällt bis zum Dach, wenn dort schon ein Zettel liegt, sonst bis zum Boden; läuft am Dach ab
    let r = ""; if (regnet) for (let k = 0; k < 66; k++) {
      const x = wx - 270 + ((k * 137) % 540), u = ((f * .052 + zufall(k)) % 1); if (f - 24 <= u * 20) continue; const y = mische(wy + 6, 850, u), auf = this.sitz.some(e => Math.abs(e.x - x) < 46 && f >= e.ab + 24), ende = auf ? this.dachY(x) + 6 : 846;
      if (y < ende - 34) r += `M${r1(x)},${r1(y)}l-4,34`; else if (y < ende + 40) r += `M${r1(x - 12)},${r1(ende - 12)}l-9,-11M${r1(x + 8)},${r1(ende - 12)}l9,-11`;
    }
    if (dicht) for (const d of [-1, 1]) { for (let k = 0; k < 5; k++) { const u = ((f * .03 + k / 5) % 1), x = this.M + d * (this.bx + 52) * Math.min(u * 1.6, 1), ab = u * 1.6 - 1; r += ab < 0 ? `M${r1(x)},${r1(this.dachY(x) - 4)}l${d * 30},${r1(30 * this.st)}` : `M${r1(x + d * 14)},${r1(mische(this.dachY(this.M + d * this.bx) + 40, 816, ab / .6))}v30`; } const q = 1 + .12 * Math.sin(f * .5); r += `M${r1(this.M + d * 508 - 50 * q)},858h${r1(100 * q)}M${r1(this.M + d * 508 - 30)},870h60`; }
    setze(this.regen, strich(r, 5, RUND));
    // Gruppe: zieht die Köpfe ein und hält die Hände darüber; unter dem Dach strecken sich alle, dann fassen sie sich an den Händen
    const x = [this.M - 225, this.M, this.M + 225], wer = ["dutt", "", "schirmmuetze"];
    [this.a, this.b, this.c].forEach((e, i) => {
      const X = x[i], v = [3, 0, 6][i], nass = MENSCH.weich(anteil(f, 34 + v, 12)) - MENSCH.weich(anteil(f, 146 + v, 12)), hebt = MENSCH.weich(anteil(f, 144 + v, 10)), fasst = MENSCH.weich(anteil(f, 164 + v, 14)), zit = nass > .9 ? .5 * Math.sin(f * .9 + i) : 0, H = s => ({ zu: [X + s * 14 * g, Y - 90 * g], hand: "offen" });
      const p = { x: X, y: Y, g, blick: 0, wer: wer[i], huefte: [zit, 2.6 * nass], kopf: { neig: 2.5 * zit + (nass > 0 ? 0 : 3 * Math.sin(f * .12 + i) * fasst), dy: 2 * nass }, beine: fussstand(X, Y, g, 0), lid: MENSCH.lid(f, i + 2), seh: f >= 146 && f < 170 ? [0, -.9] : [f < 24 ? .4 * (1 - i) : 0, 0] };
      Object.assign(p, nass > .5 ? { augen: "kneifen", mund: "welle" } : f < 34 ? { mund: "laecheln" } : f < 172 ? { mund: "staunen", augen: "gross", brauen: "hoch" } : { mund: "lachen", augen: "froh" });
      p.arme = [-1, 1].map((s, k) => { const aussen = (i === 0 && k === 0) || (i === 2 && k === 1), nachbar = aussen ? {} : { zu: [X + s * 112.5, Y - 34 * g], hand: "faust" }; const hoch = hebt <= 0 ? MENSCH.weich(anteil(f, 34 + v, 14)) : 1 - hebt, W = [[17, 30], [21, 60], [15, 90]], j = hoch < .45 ? 0 : 1, w = j ? (hoch - .45) / .55 : hoch / .45, weg2 = { zu: [X + s * mische(W[j][0], W[j + 1][0], w) * g, Y - mische(W[j][1], W[j + 1][1], w) * g], hand: "offen", lage: hoch > .1 && hoch < .8 ? "vorn" : undefined }; return hoch < .2 && hebt <= 0 ? { von: {}, nach: weg2, t: hoch / .2 } : fasst <= 0 ? weg2 : { von: { zu: [X + s * 17 * g, Y - 30 * g] }, nach: nachbar, t: fasst }; });
      setze(e, MENSCH.zeichne(p));
    });
    // Zettel: hängen an der Tafel, fliegen im Bogen und werden Schindeln; der letzte am First ist grün
    let z = ""; this.sitz.forEach((e, k) => {
      const q = weg(f, e.ab, 24), t = anteil(f, e.ab, 24), flatt = t > 0 && t < 1 ? Math.sin(f * .9 + k) * 16 : 0, X = mische(e.vx, e.x, q), y = mische(e.vy, e.y, q) - 190 * 4 * t * (1 - t) * (.6 + .4 * zufall(k)), nass = q >= 1 && f > 146 ? 1.2 * Math.sin(f * 1.1 + k * 2) : 0;
      z += `<g transform="translate(${r1(X)} ${r1(y + nass)}) rotate(${r1(e.w * q + (1 - q) * (zufall(k + 3) - .5) * 9 + flatt)}) scale(${mische(.98, 1.2, q).toFixed(3)} ${mische(.98, .95, q).toFixed(3)})">${linien(idee(IDEEN[k % 6]), 1, 9)}</g>`;
    });
    const gr = plopp(f, 142, 10); if (gr > .01) z += `<g transform="translate(${this.M} ${this.T - 34}) scale(${gr.toFixed(3)})">${flaeche([[-86, 36], [0, -6], [86, 36], [86, 72], [0, 30], [-86, 72]], GRUEN, 5)}</g>`;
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
    let g = kasten(-1.2, -1.2, -7, A + 2.4 + 1.2, L + 7.6, 7, s, R, PAPIER, WEISS, 5);
    g += kasten(0, 0, 0, A, L, H2, s, WEISS, WEISS, R, 5) + front(3, 20, L) + front(66, 23, L);
    // Öffnung der offenen Lade
    g += flaeche(P([0.25, L, z0], [A - 0.25, L, z0], [A - 0.25, L, z0 + zh + 13], [0.25, L, z0 + zh + 13]), d > 0.02 ? INK : WEISS, 6);
    const l1 = L + d, li = 0.5, re = A - 0.5; let lade = "";
    lade += flaeche(P([li, L, z0 + 2], [re, L, z0 + 2], [re, l1, z0 + 2], [li, l1, z0 + 2]), WEISS, 5);          // Boden
    lade += flaeche(P([li, L, z0 + 2], [li, l1, z0 + 2], [li, l1, z0 + zh], [li, L, z0 + zh]), PAPIER, 5);        // Innenseite links
    // Akten in der Lade und das Protokoll, wenn es liegt
    const liegt = f >= 131, sinkt = weg(f, 131, 10); let innen = "";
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
    if (f < 131) {
      const an = anteil(f, 0, 46), x = mische(-160, fuss[0], an), ga = f >= 52 && f < 88 ? Math.sin(Math.PI * anteil(f, 52, 36)) : 0, sp = haus(anteil(f, 100, 26)), sy = anteil(f, 100, 26), klein = 1;
      const X = mische(x, ziel[0], sp), Y2 = mische(fuss[1], ziel[1], sp) - 200 * 4 * sy * (1 - sy), dreh = 0, sch = f >= 126 ? 1 - 0.8 * anteil(f, 126, 5) : 1, streck = f >= 94 && f < 100 ? 0.92 : 1;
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
/* Sprung von einem Ort zum anderen, auch schräg in den Raum: Knie, Absprung, Flug, Landung aus MENSCH.sprung() */
const springt = (u, hoch, von, bis, g, blick) => { const s = MENSCH.sprung(u, hoch, { x: von[0], y: von[1], g, blick, weit: bis[0] - von[0] }), dy = (bis[1] - von[1]) * Math.min(Math.max((u - .34) / .4, 0), 1); return { ...s, g, y: s.y + dy, beine: s.beine.map(b => ({ ...b, fuss: [b.fuss[0], b.fuss[1] + dy] })) }; };
const durchsRaster = {
  n: 246,
  baue(svg) {
    svg.innerHTML = papier("p9r-r") + `<defs><clipPath id="p9r-c"><polygon points="0,0"/></clipPath></defs><g transform="translate(960 190)"></g><g></g><g clip-path="url(#p9r-c)"><g></g></g><g></g><g></g>`;
    const k = [...svg.children]; [this.boden, this.a, this.cg, this.b, this.v] = k.slice(-5); this.c = this.cg.firstChild; this.clip = svg.querySelector("#p9r-c polygon"); this.s = 3.75; this.o = [960, 190];
    this.kast = []; for (let r = 0; r < 4; r++) for (let l = 0; l < 4; l++) this.kast.push([.55 + r * 2.2, .55 + l * 2.2]); this.loch = 10;
  },
  mitte(k) { const [r, l] = this.kast[k]; return this.ort(r + .8, l + .8); },
  ort(r, l) { const q = ipw(r, l, 0, this.s); return [this.o[0] + q[0], this.o[1] + q[1]]; },
  zeige(f) {
    const s = this.s, P = (...q) => q.map(e => ipw(...e, s)), g = 3, L = 9.1, R = "url(#p9r-r)", offen = f >= 172, wack = f >= 156 && f < 172 ? 1.6 * Math.sin(f * 2.4) : 0;
    // Formular als Platte aus Kästchen; zwei Wege führen darauf
    let b = linien(kasten(7.05, -9, -7, 1.8, 9, 7, s, R, WEISS) + kasten(-12, 4.85, -7, 12, 4, 7, s, R, WEISS) + kasten(0, 0, -7, L, L, 7, s, R, WEISS), 1, 1).replace(/stroke-width="3.50"/g, 'stroke-width="5"');
    this.kast.forEach(([r, l], k) => { const p = P([r, l, 0], [r + 1.6, l, 0], [r + 1.6, l + 1.6, 0], [r, l + 1.6, 0]); b += k === this.loch && offen ? flaeche(p, INK, 5) + flaeche(P([r, l, 0], [r + 1.6, l, 0], [r + 1.6, l, -7], [r, l, -7]), R, 3.5) + flaeche(P([r, l, 0], [r, l + 1.6, 0], [r, l + 1.6, -7], [r, l, -7]), WEISS, 3.5) : flaeche(k === this.loch ? p.map(q => [q[0], q[1] + wack]) : p, PAPIER, 5); });
    setze(this.boden, b);
    // Zwei gehen auf ihr Kästchen, es passt
    const zA = this.mitte(12), zB = this.mitte(3), a0 = this.ort(7.95, -4.6), b0 = this.ort(-6.4, 7.95), zufrieden = { arme: [{ winkel: [38, 100], hand: "faust" }, { winkel: [38, 100], hand: "faust" }], mund: "lachen", augen: "froh" };
    // Der Gang ist zu Ende, wenn das Nächste beginnt: Beginn rückwärts aus der Ankunft an gerechnet
    const kommt = (von, z, blick, takt, an) => [an - MENSCH.gang(0, { von, bis: z, g, ab: 0, blick, schritt: 20, takt }).dauer, "geh", z[0], { y: z[1], blick, schritt: 20, takt }];
    const A = spiel(f, { x: a0[0], y: a0[1], g, blick: 315, wer: "dutt", mund: "laecheln", saat: 2 }, [kommt(a0, zA, 315, 9, 98), [98, 8, { blick: 0 }], [107, 10, zufrieden]]);
    const B = spiel(f, { x: b0[0], y: b0[1], g, blick: 45, wer: "schirmmuetze", mund: "laecheln", saat: 3 }, [kommt(b0, zB, 45, 9, 118), [118, 8, { blick: 0 }], [127, 10, zufrieden]]);
    const fertigA = 12, w = f > 178 ? 1 : 0; for (const p of [A, B]) if (w) { const u = MENSCH.weich(anteil(f, 178, 10)); p.arme = [0, 1].map(i => ({ von: zufrieden.arme[i], nach: { winkel: [60, 112], hand: "offen" }, t: u })); Object.assign(p, { augen: "gross", brauen: "hoch", mund: "o" }); }
    if (this.hoerer) this.beruhigt(f, A, B);
    setze(this.a, MENSCH.zeichne(A)); setze(this.b, MENSCH.zeichne(B));
    // Die dritte Person geht auf das erste Kästchen, springt weiter nach vorn, passt nirgends und fällt durch
    const c0 = this.ort(-6.6, 5.75), k2 = this.mitte(2), k6 = this.mitte(6), k10 = this.mitte(10); let C;
    const zuckt = { arme: [{ winkel: [36, 88], hand: "offen" }, { winkel: [36, 88], hand: "offen" }], mund: "schief", brauen: "skeptisch", kopf: { neig: 6 } };
    if (f < 84) C = spiel(f, { x: c0[0], y: c0[1], g, blick: 45, mund: "laecheln", saat: 5 }, [kommt(c0, k2, 45, 8, 84)]);
    else {
      const steht = (z, t, n) => { const u = MENSCH.weich(anteil(f, t, 8)) * (1 - MENSCH.weich(anteil(f, t + n - 7, 7))); return { x: z[0], y: z[1], g, blick: 45, beine: fussstand(z[0], z[1], g, 45), arme: [0, 1].map(i => ({ von: {}, nach: zuckt.arme[i], t: u })), kopf: { neig: 6 * u }, mund: u > .5 ? "schief" : "laecheln", brauen: u > .5 ? "skeptisch" : undefined }; };
      C = f < 104 ? steht(k2, 84, 20) : f < 126 ? { ...springt((f - 104) / 22, 13, k2, k6, g, 45), mund: "froh" } : f < 144 ? steht(k6, 126, 18) : f < 166 ? { ...springt((f - 144) / 22, 13, k6, k10, g, 45), mund: "froh" } : null;
      if (!C) { const u = Math.min(MENSCH.weich(anteil(f, 168, 8)), 1), T = Math.max(f - 174, 0), y = k10[1] + 1.35 * T * T, z = [k10[0], y], q = fussstand(z[0], z[1], g, 45), st = T * .55; C = { x: z[0], y, g, blick: 45, beine: T > 0 ? [0, 1].map(i => ({ winkel: [14 + (i ? 1 : -1) * 16 * Math.sin(st), 26 + 14 * Math.sin(st + i)] })) : fussstand(z[0], y, g, 45), arme: [0, 1].map(i => ({ von: {}, nach: { winkel: [(i ? 118 : 150) + 12 * Math.sin(st + i * 2), i ? 30 : -6], hand: "offen", lage: i ? undefined : "hinten" }, t: u })), mund: "staunen", augen: "gross", brauen: "hoch", lid: 0 }; }
      else C.lid = MENSCH.lid(f, 5);
    }
    setze(this.c, this.hoerer ? this.hoerer(f, C) : f > 206 ? "" : MENSCH.zeichne(C));
    // Beschnitt: im Loch verschwindet, was unter den vorderen Kanten liegt
    const [r, l] = this.kast[this.loch], q = P([r, l + 1.6, 0], [r + 1.6, l + 1.6, 0], [r + 1.6, l, 0]).map(e => [e[0] + this.o[0], e[1] + this.o[1]]); this.clip.setAttribute("points", ecken(f >= 175 && !(f > this.frei) ? [[q[0][0] - 300, -400], [q[0][0] - 300, q[0][1]], q[0], q[1], q[2], [q[2][0] + 300, q[2][1]], [q[2][0] + 300, -400]] : [[-900, -400], [2400, -400], [2400, 1400], [-900, 1400]]));
    // Zeichen über den Köpfen, Fragezeichen über dem Loch
    let v = ""; const tafel = (x, y, u, art) => u > .01 ? `<g transform="translate(${r1(x)} ${r1(y)}) scale(${u.toFixed(3)})">${rechteck(-42, -42, 84, 84, WEISS, 5)}${art}</g>` : ""; v += tafel(zA[0], zA[1] - 390, plopp(f, 114, 8), haken(-2, 2, 56, 11)) + tafel(zB[0], zB[1] - 380, plopp(f, 134, 8), haken(-2, 2, 56, 11));
    for (const [z, ab, bis] of [[k2, 88, 102], [k6, 130, 142]]) v += tafel(z[0] + 96, z[1] - 330, plopp(f, ab, 7) * (1 - weg(f, bis, 5)), kreuz(0, 0, 44, 11));
    const fr = this.hoerer ? 0 : plopp(f, 206, 9); if (fr > .01) v += `<g transform="translate(${r1(k10[0])} ${r1(k10[1] - 52)}) scale(${fr.toFixed(3)})">${zeichen("?", 0, 0, 190)}</g>`;
    setze(this.v, v);
  }
};

/* ---- 890 Durchs Raster, aber der Hörer ist da ----
   Bis zum Sturz wie 122. Dann kommt ein Telefonhörer an langer Schnur, holt die Person herauf und setzt sie daneben ab. */
const hoererFaengt = {
  ...durchsRaster, n: 306, frei: 262,
  beruhigt(f, A, B) { const u = MENSCH.weich(anteil(f, 236, 14)); if (u > 0) for (const p of [A, B]) { p.arme = [0, 1].map(i => ({ von: { winkel: [60, 112], hand: "offen" }, nach: { winkel: [9, 8] }, t: u })); if (u > .5) Object.assign(p, { augen: "punkt", brauen: "keine", mund: "laecheln" }); } },
  // Hörer waagerecht, die Muscheln nach oben: (x, y) ist die Mitte des Griffs, dort stehen die Füße
  muschel(x, y, w) { const m = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`, seite = v => `<polygon points="${ecken([[v * 74, 0], [v * 84, -46], [v * 70, -66], [v * 142, -66], [v * 128, -40], [v * 124, 18], [v * 100, 34]])}" fill="${GRUEN}" ${m}/><rect x="${v * 106 - 42}" y="-80" width="84" height="16" fill="${INK}" ${m}/>`; return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})"><polygon points="-104,0 104,0 104,34 -104,34" fill="${GRUEN}" ${m}/>${seite(-1)}${seite(1)}<path d="M-97,3H97V31H-97Z" fill="${GRUEN}"/></g>`; },
  hoerer(f, C) {
    const g = 3, k = this.mitte(10), z = this.mitte(11), w = MENSCH.weich, hoch = w(anteil(f, 222, 38)), rueber = w(anteil(f, 256, 26)), sitzt = w(anteil(f, 270, 16)), TIEF = k[1] + 420;
    // erst leer ins Loch, dann mit der Person herauf und zur Seite; nach dem Ruck federt die Schnur
    const ruck = f >= 210 ? 18 * Math.exp(-(f - 210) / 6) * Math.cos((f - 210) * .9) : 0, schwung = f >= 210 ? 9 * Math.sin((f - 210) * .13) * Math.min(1, (f - 210) / 10) * (1 - w(anteil(f, 262, 20))) : 0;
    const X = mische(k[0], z[0], rueber) + schwung, Y = f < 210 ? mische(-60, TIEF, anteil(f, 180, 28) ** 1.4) : mische(mische(TIEF, k[1] - 70, hoch), z[1] - 60, rueber) + 60 * sitzt + ruck, kipp = -schwung * .5;
    const an = [X + 106, Y - 82], oben = mische(k[0], z[0], rueber * .8) + 106, n = 26, weit = 5 + 5 * sitzt;
    const schnur = `<path d="M${r1(oben)},-30` + [...Array(n)].map((_, i) => { const t = (i + 1) / n, y = mische(-30, an[1], t), x = mische(oben, an[0], t); return `Q${r1(x + (i % 2 ? 1 : -1) * weit)},${r1(y - (an[1] + 30) / n / 2)} ${r1(x)},${r1(y)}`; }).join("") + `" fill="none" stroke="${INK}" stroke-width="6"/>`;
    const teil = schnur + this.muschel(X, Y, kipp);
    if (f < 210) return (f < 196 ? MENSCH.zeichne(C) : "") + (f >= 180 ? teil : "");
    const tief = 1 - w(anteil(f, 226, 30)), froh = f >= 262, hand = [an[0], Y - 212];
    const p = { x: X, y: Y + 4, g, blick: 0, lid: MENSCH.lid(f, 5), mund: froh ? "laecheln" : "o", augen: froh ? "punkt" : "gross", brauen: froh ? "keine" : "hoch", huefte: [0, 9 * tief], lehne: kipp * .6, beine: fussstand(X, Y + 4, g, 0), arme: [{ von: { winkel: [64, 20], hand: "offen" }, nach: { winkel: [12, 10] }, t: w(anteil(f, 256, 20)) }, { zu: hand, hand: "faust", haelt: true }] };
    return teil + MENSCH.zeichne(p);
  }
};

/* ---- 123 Den Stein ins Rollen bringen ---- */
const steinRollt = {
  n: 296,
  baue(svg) {
    svg.innerHTML = papierfrei("p9s-r") + `<g>${boden(90, 3560, 850, 150)}<g></g><g></g></g>`; this.welt = svg.lastElementChild; [this.st, this.f] = [...this.welt.children].slice(-2);
    const stein = (R, n, k) => { const p = []; for (let i = 0; i < n; i++) { const a = Math.PI / 2 - Math.PI / n + i * PI2 / n, r = R * (.92 + .16 * zufall(k * 7 + i)); p.push([r * Math.cos(a), r * Math.sin(a)]); } const m = Math.max(p[0][1], p[1][1]); p[0][1] = p[1][1] = m; return p.map(q => [q[0], q[1] - m]); };
    this.steine = [[20, 7, 490], [38, 7, 640], [68, 8, 860], [108, 8, 1140]].map(([R, n, x], k) => ({ R, x, p: stein(R, n, k + 1) }));
    this.g = .64; this.h = [[-320, 0], [-330, -340], [0, -640], [330, -340], [320, 0]].map(q => [q[0] * this.g, q[1] * this.g]); this.hx = 1660;
  },
  zeige(f) {
    // Alles rollt auf derselben Linie Y; die Figur geht davor, ihre Füße stehen auf derselben Platte
    const S = this.steine, ab = [40, 54, 76, 104, 138], weite = [], Y = 838, FY = 872, G = 4.2;
    S.forEach((s, k) => { const n = S[k + 1], ziel = n ? n.x - n.R * .95 - s.R * .9 : this.hx - 330 * this.g - s.R * .95; weite.push(ziel - s.x); });
    let g = ""; S.forEach((s, k) => {
      const u = anteil(f, ab[k], ab[k + 1] - ab[k]), v = u * (.7 + .3 * u), umfang = s.p.reduce((a, q, i) => a + Math.hypot(q[0] - s.p[(i + 1) % s.p.length][0], q[1] - s.p[(i + 1) % s.p.length][1]), 0), [x, y, d] = rolle(s.p, v * weite[k] / umfang * PI2);
      g += `<g transform="translate(${r1(s.x + x)} ${r1(Y + y)}) rotate(${r1(d)})">${flaeche(s.p, WEISS, 5)}${strich(`M${r1(-s.R * .5)},${r1(-s.R * 1.25)}L${r1(-s.R * .15)},${r1(-s.R * .95)}L${r1(-s.R * .3)},${r1(-s.R * .6)}M${r1(s.R * .3)},${r1(-s.R * .5)}l${r1(s.R * .25)},${r1(-s.R * .2)}`, 3.5, RUND)}</g>`;
      if (f >= ab[k + 1] && f < ab[k + 1] + 9) { const t = (f - ab[k + 1]) / 9, zx = s.x + weite[k] + s.R * .95; g += strahlen(zx, Y - s.R * 1.1, s.R * (.5 + .5 * t) + 10, s.R * (.9 + .8 * t) + 24, -2.3, -.8, 4, 5); }
    });
    // Rathaus: ruckt, kippt, rollt einmal ganz herum und steht wieder
    const zoeg = f < 160 ? .1 * Math.sin(Math.PI * anteil(f, 138, 12)) : 0, t = anteil(f, 152, 92), rollt = t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t), [x, y, d] = rolle(this.h, Math.max(rollt * PI2 * .99999, zoeg)), rund = f > 152 && f < 244;
    g += `<g transform="translate(${r1(this.hx + x)} ${r1(Y + y)}) rotate(${r1(d)}) scale(${this.g})">${linien(rathaus({ blick: rund ? Math.sin(f * .4) : f >= 244 ? -.8 : 0, zu: f < 138, tief: 0, r: "url(#p9s-r)" }), this.g, 6)}</g>`;
    if (f >= 244 && f < 254) g += strich(`M${r1(this.hx + x - 214)},826l-40,-24M${r1(this.hx + x + 214)},826l40,-24M${r1(this.hx + x - 226)},838h-50M${r1(this.hx + x + 226)},838h50`, 5);
    setze(this.st, g);
    // Figur geht in die Hocke, stupst mit dem Finger, sieht nach, läuft hinterher und freut sich mit Armen und Kopf
    const X0 = 356, Z = 2470, tief = MENSCH.weich(anteil(f, 8, 22)) - MENSCH.weich(anteil(f, 52, 18)), stups = MENSCH.weich(anteil(f, 34, 6)) - MENSCH.weich(anteil(f, 46, 8));
    let p = spiel(f, { x: X0, y: FY, g: G, blick: 90, mund: "laecheln", saat: 7 }, [[72, 8, { mund: "staunen", augen: "gross", brauen: "hoch" }], [105, "geh", Z, { lauf: true, takt: 8, schritt: 28 }], [257, 8, { mund: "froh", augen: "froh", brauen: "gerade" }]]);
    if (f < 72) { const zeh = [X0 + (18 + 5.2 * stups) * G, FY - (17 - 1 * tief) * G]; p = { ...p, ...MENSCH.beuge(tief, .9), huefte: [-5 * tief, 9 * tief], arme: [{ von: {}, nach: { zu: zeh, hand: "zeigen" }, t: tief }, { von: {}, nach: { winkel: [-26, 50] }, t: tief }], augen: "punkt" }; }
    if (f >= 257) { const F = MENSCH.freude(f - 257, { blick: 90 }), u = MENSCH.weich(anteil(f, 257, 10)); p = { ...p, kopf: F.kopf, huefte: F.huefte, mund: "froh", augen: "froh", arme: F.arme.map(a => ({ von: {}, nach: a, t: u })) }; }
    setze(this.f, MENSCH.zeichne(p));
    schiebe(this.welt, -1790 * haus(anteil(f, 134, 114)), 0);
  }
};

/* ---- 139 Website zur Anprobe ---- */
const anprobe = {
  n: 250,
  baue(svg) {
    svg.innerHTML = papierfrei("p9a-r") + boden(120, 1800, 850, 160) + "<g></g><g></g><g></g><g></g><g></g>"; [this.pod, this.fen, this.a, this.b, this.v] = [...svg.children].slice(-5);
    this.pod.innerHTML = rechteck(716, 782, 488, 50, WEISS, 5) + strich("M716,798H1204", 3.5);
    // Nadeln: Bild, Seite, Höhe im Stoff
    this.nadel = [[34, -1, .62], [50, 1, .6], [70, -1, .75], [86, 1, .77], [106, -1, .88], [122, 1, .9]]; this.maß = [466, 1454];
  },
  // Nadel mit Kopf: Spitze bei (x, y), Richtung s
  stecknadel: (x, y, s) => strich(`M${r1(x)},${r1(y)}l${-s * 60},${-9}`, 3.5, RUND) + `<circle cx="${r1(x - s * 66)}" cy="${r1(y - 10)}" r="8"/>`,
  zeige(f) {
    // Fenster: zu weit und zu lang, nach dem Abstecken passt es
    const zu = plopp(f, 144, 14), q = Math.min(zu, 1), sitzt = this.nadel.map(e => weg(f, e[0], 7)), eng = sitzt.reduce((s, v) => s + v, 0) / 6;
    const B2 = mische(620 - 60 * eng, 430, zu), H2 = mische(500, 396, zu), X = 960, F = 782, bein = mische(62, 110, zu), y1 = F - bein, y0 = y1 - H2, froh = f >= 162, dreh = froh ? 2.2 * Math.sin((f - 162) * .16) * (1 - anteil(f, 208, 14)) : 0;
    const zupft = (u, s) => this.nadel.reduce((a, e, k) => e[1] === s ? a + 30 * Math.exp(-(((u - e[2]) / .06) ** 2)) * (sitzt[k] - .55 * (weg(f, e[0] - 9, 7) - weg(f, e[0] - 1, 5))) : a, 0);
    const halb = (u, s) => B2 / 2 + 24 * u * (1 - q) + (1 - q) * 12 * Math.sin(u * 9 + s * 2 + f * .05) * (1 - .4 * eng) - (1 - q) * zupft(u, s), yb = u => y0 + 60 + (H2 - 60) * u;
    const rand = s => Array.from({ length: 41 }, (_, i) => [X + s * halb(i / 40, s), yb(i / 40)]), li = rand(-1), re = rand(1), saum = []; for (let i = 1; i < 14; i++) { const u = i / 14; saum.push([mische(re[40][0], li[40][0], u), y1 + (1 - q) * 11 * Math.sin(u * 20 + f * .05)]); }
    let g = ""; for (const s of [-1, 1]) g += strich(`M${X + s * 66},${r1(y1 - 6)}V${F - 8}h${s * 32}`, 11, RUND);
    const arm = s => { const a = [X + s * B2 / 2 * .97, y0 + 120], z = MENSCH.weich(anteil(f, 160, 10)), w = [[mische(88, 54, z), mische(12, 48, z)], [mische(166, 6, z), mische(4, 100, z)]].map(e => [s * e[0], e[1]]); return strich(`M${ecken([a])}L${ecken([[a[0] + w[0][0], a[1] + w[0][1]]])}L${ecken([[a[0] + w[1][0], a[1] + w[1][1]]])}`, 11, RUND) + `<circle cx="${r1(a[0] + w[1][0])}" cy="${r1(a[1] + w[1][1])}" r="14" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; };
    g += arm(-1) + arm(1) + flaeche([...li, ...saum.slice().reverse(), ...re.slice().reverse()], WEISS, 5) + rechteck(X - B2 / 2, y0, B2, 60, WEISS, 5) + [0, 1, 2].map(k => rechteck(X - B2 / 2 + 22 + k * 32, y0 + 20, 20, 20, WEISS, 3.5)).join("");
    const gx = X + 20, piekt = !froh && this.nadel.some(e => f >= e[0] - 1 && f < e[0] + 8), schaut = f < 140 ? (Math.floor((f + 4) / 18) % 2 ? 5 : -5) : 0;
    g += froh ? strich(`M${gx - 34},${r1(y0 + 30)}q9,-12 18,0M${gx + 24},${r1(y0 + 30)}q9,-12 18,0M${gx - 8},${r1(y0 + 36)}q12,14 24,0`, 4, RUND) : piekt ? strich(`M${gx - 34},${r1(y0 + 20)}l16,7l-16,7M${gx + 42},${r1(y0 + 20)}l-16,7l16,7`, 4, RUND) + `<ellipse cx="${gx + 4}" cy="${r1(y0 + 42)}" rx="6" ry="7"/>` : `<circle cx="${gx - 24 + schaut}" cy="${r1(y0 + 27)}" r="6"/><circle cx="${gx + 32 + schaut}" cy="${r1(y0 + 27)}" r="6"/>` + strich(`M${gx - 8},${r1(y0 + 44)}h24`, 4, RUND);
    const I = (a, b) => a.map((v, k) => mische(v, b[k], q)), bild = I([-240, 96, 200, 124], [-180, 88, 150, 116]), z1 = I([30, 176, 220], [0, 104, 178]), z2 = I([-20, 256, 170], [0, 138, 178]), z3 = I([-200, 290, 150], [0, 172, 120]), kn = I([20, 380, 210, 58], [-90, 288, 180, 64]);
    g += `<g transform="translate(${X} ${r1(y0)})">${rechteck(bild[0], bild[1], bild[2], bild[3], "url(#p9a-r)", 3.5)}${strich(`M${r1(bild[0] + 14)},${r1(bild[1] + bild[3] - 12)}l${r1(bild[2] * .3)},${r1(-bild[3] * .5)}l${r1(bild[2] * .22)},${r1(bild[3] * .3)}l${r1(bild[2] * .14)},${r1(-bild[3] * .2)}l${r1(bild[2] * .2)},${r1(bild[3] * .4)}`, 3.5)}${[z1, z2, z3].map(z => strich(`M${r1(z[0])},${r1(z[1])}h${r1(z[2])}`, 6)).join("")}${rechteck(kn[0], kn[1], kn[2], kn[3], q > .9 ? GRUEN : WEISS, 5)}${strich(`M${r1(kn[0] + 34)},${r1(kn[1] + kn[3] / 2)}h112`, 6)}</g>`;
    const ort = (s, u) => [X + s * (halb(u, s) - 34), yb(u)];
    if (q < .5) { for (const s of [-1, 1]) g += strich(`M${r1(X + s * (B2 / 2 - 60))},${r1(y1 - 90)}q${-s * 10},40 ${s * 4},74M${r1(X + s * (B2 / 2 - 120))},${r1(y1 - 60)}q${-s * 8},24 ${s * 4},46`, 3.5, RUND); for (const [t, s, u] of this.nadel) if (f >= t) { const p = ort(s, u); g += this.stecknadel(p[0], p[1], -s); } }
    setze(this.fen, `<g transform="rotate(${r1(dreh)} ${X} ${F})">${g}</g>`);
    // Zwei Personen: Nadel aus dem Kissen ziehen, Stoff mit der fernen Hand raffen, stecken, prüfen; hoch, mittig und gebückt
    [-1, 1].forEach((s, i) => {
      const G = 4.1, FY = 868, w = -s, x = this.maß[i] + (i ? 0 : 0), meine = this.nadel.filter(e => e[1] === s), nah = i ? 1 : 0, R = (a, b) => [x + w * a * G, FY - b * G], W = MENSCH.weich, M = (a, b, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u)];
      let j = meine.findIndex(e => f < e[0] + 12); if (j < 0) j = 2; const [t, , u] = meine[j], z = ort(s, u), ziel = [z[0] + s * 64, z[1] - 10], haltX = [z[0] + s * 30, z[1] + 40];
      // Haltung je Höhe, dazwischen fließend
      const hal = [[9, 0, 0], [14, 6, 2.5], [22, 15, 6]], h0 = hal[Math.max(j - 1, 0)], h1 = hal[j], hu = j ? W(anteil(f, t - 20, 14)) : 1, hx = h0.map((v, k) => mische(v, h1[k], hu)), auf = W(anteil(f, 138, 16)), ruht = 1 - auf;
      const schritt0 = x + w * 0, atm = Math.sin(f * .13 + i);
      const kissen = R(17 + hx[0] * .5, 45 - hx[1] * .5), hol = W(anteil(f, t - 18, 6)), hin = W(anteil(f, t - 11, 10)), zur = W(anteil(f, t + 2, 9)), hand = hin <= 0 ? M(R(20 + hx[0] * .5, 50 - hx[1] * .5), [kissen[0], kissen[1] - 14], hol) : zur <= 0 ? M([kissen[0], kissen[1] - 14], ziel, hin) : M(ziel, R(20 + hx[0] * .5, 50 - hx[1] * .5), zur), rafft = W(anteil(f, t - 9, 7)) - W(anteil(f, t + 3, 8)), fern = M(kissen, haltX, rafft * 0);
      const p = { x: schritt0, y: FY, g: G, blick: i ? 270 : 90, wer: i ? "dutt" : "", lehne: hx[0] * ruht + 1.2 * atm, kruemme: hx[1] * ruht, huefte: [-hx[2] * .5 * ruht, hx[2] * ruht], kopf: { neig: hx[0] * .25 * ruht + (auf > 0 ? 4 * Math.sin((f - 150) * .16 + i) * auf : 0) }, mund: f < t - 12 ? "laecheln" : "gerade", lid: MENSCH.lid(f, 3 + i), beine: fussstand(schritt0, FY, G, i ? 270 : 90) };
      const nadelH = f >= t - 12 && f < t, ak = { zu: hand, hand: "faust", haelt: true }, fk = { zu: fern, hand: "offen", lage: "hinten" };
      p.arme = []; p.arme[nah] = ak; p.arme[1 - nah] = fk;
      p.ding = auf < .2 ? (nadelH ? strich(`M${r1(hand[0] - w * 4)},${r1(hand[1])}l${w * 62},9`, 3.5, RUND) + `<circle cx="${r1(hand[0] - w * 14)}" cy="${r1(hand[1] - 3)}" r="8"/>` : "") : "";
      const kn2 = `<path d="M${r1(kissen[0] - 24)},${r1(kissen[1] - 2)}q0,-30 24,-30t24,30Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich(`M${r1(kissen[0] - 12)},${r1(kissen[1] - 26)}l-7,-16M${r1(kissen[0] + 10)},${r1(kissen[1] - 27)}l7,-16`, 3.5) + `<circle cx="${r1(kissen[0] - 20)}" cy="${r1(kissen[1] - 44)}" r="5"/><circle cx="${r1(kissen[0] + 18)}" cy="${r1(kissen[1] - 45)}" r="5"/>`;
      if (f < 160) p.ding = kn2 + p.ding;
      if (auf > 0) { // zurücklehnen, ansehen, freuen: eine klatscht, eine stemmt die Hände in die Hüften
        const bl = W(anteil(f, 156, 12)), kl = 1.8 * Math.sin((f - 160) * .55); p.blick = i ? mische(270, 312, bl) : mische(90, 48, bl); p.beine = fussstand(schritt0, FY, G, p.blick); p.mund = f > 152 ? "lachen" : "staunen"; p.augen = f > 158 ? "froh" : "gross";
        const Z = i ? [{ winkel: [40, 104], hand: "faust" }, { winkel: [-40, 100], hand: "faust" }] : [{ zu: R(18 - kl, 48), hand: "offen" }, { zu: R(23 + kl, 50), hand: "offen" }]; p.arme = p.arme.map((a, k) => ({ von: a, nach: Z[k], t: W(anteil(f, 152, 14)) })); }
      setze([this.a, this.b][i], MENSCH.zeichne(p));
    });
    setze(this.v, f >= 146 && f < 162 ? strahlen(X, 400, 320 + 6 * (f - 146), 366 + 8 * (f - 146), -3.0, -.14, 9, 6) : "");
  }
};

Object.assign(EFFEKTE, { megafon, ohneBoden, jonglage, zettelDach, protokollSchlaeft, durchsRaster, hoererFaengt, steinRollt, anprobe });
}
