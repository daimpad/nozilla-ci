/* Paket 48: Miteinander. Zehn Metaphern mit zwei oder drei Personen, Bauweise siehe EFFEKTE.md. */
"use strict";
{
/* ---- Hilfen (wie in den Paketen 10, 29 und 30) ---- 
   SPUR["pNN-…"][name][i] liegt gepackt vor (bauhilfe.py, klein): hier wieder als SVG. */
const P = "p48-", fertig = new Map();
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
function figur(k, name, i = 0) {
  const l = SPUR[P + k][name], j = Math.min(Math.max(Math.floor(i), 0), l.length - 1), s = k + name + j;
  if (!fertig.has(s)) fertig.set(s, l[j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`));
  return fertig.get(s);
}
/* Rahmen eines Figurenbilds [x, y, b, h], Fußpunkt bei (0, 0) */
function rahmen(svg, k, name, i = 0) { const g = neu(svg, figur(k, name, i)), b = g.getBBox(); g.remove(); return [b.x, b.y, b.width, b.height]; }
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.bild !== svg) { g.bild = svg; g.innerHTML = svg; } }
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => g.setAttribute("display", an ? "inline" : "none");
/* Bild im Doppelschritt (12 Bilder): im Profil aus dem Weg in Bildpunkten, auf den Bodenachsen aus Bodeneinheiten */
const ganz = (x, n) => ((x % n) + n) % n;
const gangP = (weit, z) => ganz(weit / (40.73 * 1.44 * z), 1) * 12;
const gangB = weit => ganz(weit / 0.864, 1) * 12;
/* Bild einer Folge, die ab a in n Bildern hin- und ab b wieder zurückläuft (je zwei Filmbilder eins) */
const hinZurueck = (f, a, b, lang) => f < b ? (f - a) / 2 : lang - 1 - (f - b) / 2;
const linie = (w = 4) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const rechteck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${linie(w)}${mehr}/>`;
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const teil = (name, id) => TEILE[P + name].replaceAll("server-raster", id);
const ort = (r, l, z, s) => { const p = ipw(r, l, z, s); return `translate(${r1(p[0])} ${r1(p[1])})`; };
/* Ding aus TEILE (Maß s0) an einer Stelle der Bodenfläche im Maß s */
const stelle = (name, id, r, l, z, s, s0 = 4, mehr = "") => `<g transform="${ort(r, l, z, s)}${s === s0 ? "" : ` scale(${(s / s0).toFixed(3)})`}"${mehr}>${teil(name, id)}</g>`;
/* Zeichnen auf Boden (x entlang r, y entlang l), linker Wand (x entlang l, y nach oben) und rechter Wand (x entlang r) */
const boden = (r, l, z, s) => { const p = ipw(r, l, z, s); return `matrix(${24 * s} ${12 * s} ${-24 * s} ${12 * s} ${r1(p[0])} ${r1(p[1])})`; };
const wandLinks = (l, z, s, r = 0) => { const p = ipw(r, l, z, s); return `matrix(${24 * s / 40} ${-12 * s / 40} 0 ${s} ${r1(p[0])} ${r1(p[1])})`; };
const wandRechts = (r, z, s, l = 0) => { const p = ipw(r, l, z, s); return `matrix(${24 * s / 40} ${12 * s / 40} 0 ${s} ${r1(p[0])} ${r1(p[1])})`; };
const flaeche = (p, s, fill = WEISS, w = 4, mehr = "") => vieleck(p.map(q => ipw(q[0], q[1], q[2] || 0, s)), fill, w, mehr);
/* leerer Raum: Platte a × b, zwei Wände der Höhe h, die rechte im Raster; dielen: Fugen auf dem Boden */
function raum(id, a, b, h, s, dielen = true) {
  const d = 0.25; let g = kasten(-d, -d, -12, a + d, b + d, 12, s, `url(#${id})`, PAPIER);
  if (dielen) { let p = ""; for (let i = 1; i < b * 2; i++) p += `M${ecken([ipw(0, i / 2, 0, s)])}L${ecken([ipw(a, i / 2, 0, s)])}`; for (let i = 0; i < b * 2; i++) for (let j = 0; j < 3; j++) { const r = (j + zufall(i * 5 + j)) * a / 3; p += `M${ecken([ipw(r, i / 2, 0, s)])}L${ecken([ipw(r, i / 2 + 0.5, 0, s)])}`; } g += strich(p, 1.6); }
  return g + flaeche([[0, b, 0], [0, 0, 0], [0, 0, h], [0, b, h]], s) + flaeche([[0, 0, 0], [a, 0, 0], [a, 0, h], [0, 0, h]], s, `url(#${id})`) +
    flaeche([[-d, b, h], [-d, -d, h], [a, -d, h], [a, 0, h], [0, 0, h], [0, b, h]], s) + flaeche([[-d, b, 0], [0, b, 0], [0, b, h], [-d, b, h]], s, `url(#${id})`) + flaeche([[a, -d, 0], [a, 0, 0], [a, 0, h], [a, -d, h]], s);
}
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
/* Ziffern und Zeichen aus Zilla Slab als Umriss, mittig auf x, Grundlinie y, g = Schriftgröße */
function schrift(text, x, y, g, fill = INK) {
  const Z = MASS[P + "zeichen"]; let b = 0, d = ""; for (const c of text) b += Z[c][1];
  let u = -b / 2; for (const c of text) { d += `<path transform="translate(${u} 0)" d="${Z[c][0]}"/>`; u += Z[c][1]; }
  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${(g / 1000).toFixed(4)})" fill="${fill}">${d}</g>`;
}
/* kantige Rauchwolke: Achteck mit ungleichen Ecken, Mitte (0, 0) */
const wolke = (r, k, fill = WEISS, w = 4) => { const p = []; for (let i = 0; i < 8; i++) { const a = i * PI2 / 8 + 0.3 * zufall(k), q = r * (0.82 + 0.3 * zufall(k * 9 + i)); p.push([q * Math.cos(a), q * Math.sin(a) * 0.86]); } return vieleck(p, fill, w); };
/* Schriftstück von vorn, Mitte (0, 0), Breite b */
function papier(b, h, zeilen = 5, w = 5, k = 1) { let d = ""; for (let i = 0; i < zeilen; i++) { const y = -h / 2 + h * (i + 1) / (zeilen + 1); d += `M${r1(-b * 0.34)},${r1(y)}h${r1(b * 0.68 * (i === zeilen - 1 ? 0.55 : 0.8 + 0.2 * zufall(i + k)))}`; } return rechteck(-b / 2, -h / 2, b, h, WEISS, w) + strich(d, w * 0.9); }
/* Sprechblase, Spitze bei (0, 0), Mitte bei (x, y), halbe Maße a und b */
const blase = (x, y, a, b, w = 5) => `<path d="M0,0L${r1(x - a * 0.6)},${r1(y + b * 0.8)}A${a},${b} 0 1 1 ${r1(x - a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}"${linie(w)}/>`;
/* nur die Dinge und Figuren einer Szene, ohne ihre Platte; Ursprung wie ipw(0, 0) */
function inhalt(name, id) {
  const g = document.createElementNS(NS, "svg"); g.innerHTML = szene(P + name, id);
  return [...weltIn(g).children].filter(e => e.dataset.id).map(e => e.outerHTML).join("").replaceAll(`${id}-raster`, id);
}
/* ---- Hilfen dieses Pakets -------------------------------------------------- */
/* Orte im Figurenbild: [Hand links x, y, Hand rechts x, y, Fuß links x, y, Fuß rechts x, y] */
function orte(k, name, i = 0) { const l = MASS[P + k][name]; return l[Math.min(Math.max(Math.floor(i), 0), l.length - 1)]; }
/* Figur nach einem Ablauf [[ab, Haltung, je Filmbild ein Figurenbild oder Funktion], …]; die letzte begonnene gilt */
function haltung(k, plan, f) { let q = plan[0]; for (const e of plan) if (f >= e[0]) q = e; const t = f - q[0], i = typeof q[2] === "function" ? q[2](f) : t * (q[2] ?? 0.5); return [figur(k, q[1], i), orte(k, q[1], i)]; }
const faust = (x, y, g) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(g)}" fill="${WEISS}"${linie(5)}/>`;
const wurf = (a, b, u, h) => [mische(a[0], b[0], u), mische(a[1], b[1], u) - h * 4 * u * (1 - u)];
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
/* gedämpftes Nachschwingen nach einem Stoß im Bild ab */
const feder = (f, ab, takt = 0.7, zaeh = 7) => f < ab ? 0 : Math.exp(-(f - ab) / zaeh) * Math.sin((f - ab) * takt);
/* Staub nach einem Tritt oder Fall */
function staub(f, ab, x, y, breit = 90, n = 6, g = 26) { const t = f - ab; if (t < 0 || t > 17) return ""; let q = ""; for (let j = 0; j < n; j++) { const s = j % 2 ? 1 : -1, u = haus(t / 17); q += `<g transform="translate(${r1(x + s * breit * (0.35 + 0.75 * u * (0.5 + 0.5 * zufall(j + ab))))} ${r1(y - 10 - 26 * u * zufall(j * 3 + 1))})">${wolke(g * (1 - t / 18) * (0.6 + 0.6 * zufall(j + 7)) + 1, j)}</g>`; } return q; }
const himmelwolke = (x, y, g) => `<path transform="translate(${r1(x)} ${r1(y)}) scale(${g})" d="M-90,30H96V6H62V-18H18V-38H-34V-12H-66V8H-90Z" fill="${WEISS}"${linie(5)}/>`;
const strahlen = (x, y, r, l, n, von = 0, bis = 360, w = 6) => { let d = ""; for (let i = 0; i < n; i++) { const a = (von + (bis - von) * i / (bis - von < 360 ? n - 1 : n)) * Math.PI / 180; d += `M${ecken([[x + r * Math.cos(a), y + r * Math.sin(a)]])}L${ecken([[x + (r + l) * Math.cos(a), y + (r + l) * Math.sin(a)]])}`; } return strich(d, w); };
const lage = (x, y, mehr = "") => `translate(${r1(x)} ${r1(y)})${mehr}`;

/* ---- 322 Ballon an einem Faden --------------------------------------------- */
const p48Ballon = {
  n: 246,
  baue(svg) {
    const id = "p48a-r"; let g = "";
    // Hügel, Häuserzeile, Weg: der Ort steht schon im ersten Bild
    g += `<path d="M-900,905V700L-520,560L-160,690L180,590L560,720L980,600L1420,710L1780,570L2160,690L2560,600L2900,690V905Z" fill="url(#${id})"${linie(5)}/>`;
    for (const [x, b, h] of [[-330, 170, 150], [-160, 130, 210], [70, 190, 130], [1560, 150, 220], [1710, 200, 140], [1960, 150, 190], [2200, 210, 150]]) { g += rechteck(x, 905 - h, b, h, WEISS, 5) + vieleck([[x - 14, 905 - h], [x + b / 2, 905 - h - 62], [x + b + 14, 905 - h]], WEISS, 5); for (let i = 0; i < 2; i++) for (let j = 0; j < (h > 180 ? 2 : 1); j++) g += rechteck(x + 26 + i * (b - 82), 905 - h + 28 + j * 66, 30, 36, WEISS, 4); }
    svg.innerHTML = grund(id, `<g></g><g></g>`); [this.wolken, this.w] = svg.querySelectorAll("svg > g");
    this.wolken.innerHTML = himmelwolke(260, 250, 1.25) + himmelwolke(1640, 170, 1.5) + himmelwolke(1300, 420, 0.9);
    neu(this.w, g + `<rect x="-1200" y="905" width="4400" height="700" fill="${PAPIER}"/><path d="M-1200,905H3200"${linie(7)}/>` + strich("M-300,965h210M120,1000h260M700,960h150M1180,1010h240M1620,962h190M2020,1000h150", 4));
    this.hinten = neu(this.w, ""); this.a = neu(this.w, ""); this.b = neu(this.w, ""); this.c = neu(this.w, ""); this.vorn = neu(this.w, "");
  },
  zeige(f) {
    const B = 905, LOS = 38, FANG = 96, FUSS = 120, UNTEN = 168, X0 = 960 + 94, z = 2.1;
    // Seilende (Hand am Seil): erst bei A, dann steigt es, mit B daran; C holt beide zurück
    let y = B - 244, x = X0; const zieh = 4 * Math.sin(f * 0.13);
    if (f >= LOS) y -= 245 * weich(f, LOS, FANG - LOS + 12) * (f < FANG ? 1 : 1); if (f >= FANG) y = mische(B - 244 - 235, B - 244 - 262, weg(f, FANG, 24)) + 16 * feder(f, FANG, 0.5, 9);
    if (f >= FUSS) y += -10 * feder(f, FUSS, 0.55, 12) + (f < UNTEN ? 0 : 0);
    const runter = weich(f, 142, UNTEN - 142); y = mische(y, B - 244, runter) + (f > UNTEN ? 0 : 0); x += 34 * Math.sin((f - LOS) * 0.055) * anteil(f, LOS, 30) * (1 - runter);
    const L = 385, sch = f < LOS ? 0 : 7 * Math.sin((f - LOS) * 0.11) * (1 - 0.6 * runter), bx = x + 24 + sch * 3 + 9 * Math.sin(f * 0.07), by = y - L + zieh * (f < LOS || runter > 0.9 ? 1 : 0.4) - 10 * feder(f, UNTEN, 0.6, 9);
    // Kamera weicht zurück, wenn der Ballon steigt
    const k = 1.12 - 0.3 * weich(f, LOS, 44) + 0.27 * weich(f, 146, 40); this.w.setAttribute("transform", `translate(${r1(960 - 960 * k)} ${r1(948 - B * k)}) scale(${k.toFixed(4)})`);
    // Ballon mit Glühbirne, hell erst, wenn alle ihn halten
    const an = f >= UNTEN + 4, end = f < LOS ? 118 : f < FANG ? 118 : 118, wind = 26 * Math.sin(f * 0.16) * (f < LOS ? 0.3 : 1);
    this.hinten.innerHTML = `<path d="M${r1(bx)},${r1(by + 222)}Q${r1((bx + x) / 2 - 20)},${r1((by + y) / 2 + 150)} ${r1(x)},${r1(y)}Q${r1(x + 6 + wind * 0.4)},${r1(y + end * 0.6)} ${r1(x + wind)},${r1(y + end)}"${linie(6)} fill="none"/>` +
      `<g transform="rotate(${r1(sch)} ${r1(bx)} ${r1(by)})">${vieleck([[bx - 20, by + 226], [bx + 20, by + 226], [bx, by + 196]], WEISS, 6)}<path d="M${r1(bx)},${r1(by + 202)}C${r1(bx - 120)},${r1(by + 130)} ${r1(bx - 178)},${r1(by + 40)} ${r1(bx - 178)},${r1(by - 30)}A178,178 0 0 1 ${r1(bx + 178)},${r1(by - 30)}C${r1(bx + 178)},${r1(by + 40)} ${r1(bx + 120)},${r1(by + 130)} ${r1(bx)},${r1(by + 202)}Z" fill="${WEISS}"${linie(8)}/>` +
      strich(`M${r1(bx - 138)},${r1(by - 60)}A146,146 0 0 1 ${r1(bx - 80)},${r1(by - 148)}`, 6) +
      `<circle cx="${r1(bx)}" cy="${r1(by - 36)}" r="66" fill="${an ? GRUEN : WEISS}"${linie(7)}/>${rechteck(bx - 28, by + 26, 56, 44, `url(#p48a-r)`, 6)}${strich(`M${r1(bx - 28)},${r1(by + 48)}h56M${r1(bx - 24)},${r1(by - 30)}l16,-18l8,18l8,-18l16,18M${r1(bx - 14)},${r1(by + 26)}V${r1(by - 30)}M${r1(bx + 14)},${r1(by + 26)}V${r1(by - 30)}`, 5)}` + (an ? strahlen(bx, by - 36, 84, 22 + 5 * Math.sin(f * 0.3), 9, 160, 380, 7) : "") + "</g>";
    // A: hält, lässt los und geht mit dem Koffer in den Urlaub
    const ax = 960 + 15 * Math.max(f - 48, 0), [A, h] = haltung("ballon-a", [[0, "haelt"], [20, "schaut"], [LOS, "los"], [48, "geht", () => gangP((ax - 960) * 0.55, z)], [74, "winkt", () => gangP((ax - 960) * 0.55, z)]], f);
    zeig(this.a, ax < 2700); setze(this.a, A + `<g transform="${lage(h[0], h[1] + 4, ` rotate(${r1(f < 48 ? 0 : 5 * Math.sin(f * 0.5))})`)}">${strich("M-20,8V-6H20V8", 7)}${rechteck(-58, 8, 116, 78, WEISS, 6)}${strich("M-34,8V86M34,8V86", 5)}${faust(0, -4, 11)}</g>`); schiebe(this.a, ax, B);
    // B: läuft, springt und hängt am Seil
    const lauf = weich(f, 62, 22), bx1 = f < FANG ? mische(430, X0 - 94 - 24, lauf) : x - 94, luft = f < 86 ? 0 : f < FANG ? mische(0, B - 244 - y, haus((f - 86) / 10)) : Math.max(B - 244 - y, 0);
    const [Bf, hb] = haltung("ballon-b", [[0, "da"], [42, "staunt"], [62, "rennt", () => gangP((bx1 - 430) * 0.7, z)], [82, "duckt", 0.7], [87, "springt"], [FANG, "haengt", g => ((g - FANG) * 0.45) % 8], [UNTEN - 3, "zieht"], [178, "froh"]], f);
    const by1 = B - (f >= 87 ? luft : 0); schiebe(this.b, bx1, by1); setze(this.b, Bf);
    // C: rennt herbei, packt B am Fuß und zieht; dann greift auch C ans Seil
    const cz = weich(f, 92, 26), c0 = 1500, fx = bx1 + 27 + 94, cx = f < FUSS ? mische(c0, fx, cz) : mische(fx, x + 94, weich(f, 150, 18)), hub = f < FUSS ? 0 : Math.max(0, (B - 244) - (by1 - 14) - 0) * (1 - weich(f, 142, 12));
    const [Cf] = haltung("ballon-c", [[0, "da"], [46, "staunt"], [92, "rennt", () => gangP((c0 - cx) * 0.7, z)], [FUSS - 5, "packt", 0.8], [FUSS, "haengt", g => ((g - FUSS) * 0.6) % 8], [142, "zieht"], [178, "froh"]], f);
    const cy = B - (f >= FUSS && f < 154 ? Math.max(0, B - 244 - (by1 - 14)) : 0); schiebe(this.c, cx, Math.min(cy, B)); setze(this.c, Cf);
    // Fäuste liegen über Seil und Fuß
    let v = ""; if (f < LOS) v += faust(x, y, 13); if (f >= FANG) v += faust(x, y, 13); if (f >= UNTEN - 3) v += faust(x, y + 24, 13);
    v += staub(f, UNTEN - 2, x - 94, B) + staub(f, UNTEN - 4, x + 94, B); this.vorn.innerHTML = v;
  }
};

/* ---- 355 Das letzte Puzzleteil --------------------------------------------- */
const p48Puzzle = {
  n: 276, TB: 216, TH: 196, X: 130, Y: 96,
  // Umriss eines Teils mit Nasen; Ecke links oben bei (0, 0)
  teil(c, r) {
    const { TB, TH } = this, nase = (x0, y0, x1, y1, s) => { if (!s) return `L${x1},${y1}`; const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = uy * s, ny = -ux * s, p = (a, b) => `${r1(x0 + ux * a + nx * b)},${r1(y0 + uy * a + ny * b)}`, m = l / 2; return `L${p(m - 17, 0)}C${p(m - 8, 12)} ${p(m - 34, 18)} ${p(m - 28, 34)}C${p(m - 22, 52)} ${p(m + 22, 52)} ${p(m + 28, 34)}C${p(m + 34, 18)} ${p(m + 8, 12)} ${p(m + 17, 0)}L${x1},${y1}`; };
    const quer = (c, r) => r < 0 || r > 1 ? 0 : (c + r) % 2 ? 1 : -1, hoch = (c, r) => c < 0 || c > 3 ? 0 : (c * 2 + r) % 3 ? 1 : -1;
    return `M0,0${nase(0, 0, TB, 0, quer(c, r - 1))}${nase(TB, 0, TB, TH, hoch(c, r))}${nase(TB, TH, 0, TH, -quer(c, r))}${nase(0, TH, 0, 0, -hoch(c - 1, r))}Z`;
  },
  baue(svg) {
    const id = "p48b-r", { TB, TH, X, Y } = this, b = TB * 5, h = TH * 3, u = X + 2 * TB, o = Y + 2 * TH, S = o + 78; this.S = S;
    // Bild: ein Fluss teilt das Land, nur das fehlende Teil trägt die Brücke
    let d = `<rect x="${X}" y="${Y}" width="${b}" height="${h}" fill="${PAPIER}"/>` + `<circle cx="${X + 890}" cy="${Y + 110}" r="52" fill="${WEISS}"${linie(5)}/>` + strahlen(X + 890, Y + 110, 66, 24, 12, 0, 360, 5) + himmelwolke(X + 250, Y + 95, 0.95) + himmelwolke(X + 610, Y + 150, 0.7) +
      vieleck([[X, Y + 360], [X + 190, Y + 235], [X + 360, Y + 330], [X + 560, Y + 210], [X + 760, Y + 330], [X + 930, Y + 250], [X + b, Y + 340], [X + b, S], [X, S]], `url(#${id})`, 5);
    for (const [x, q, k] of [[X + 60, 96, 1], [X + 180, 78, 0], [X + 790, 84, 0], [X + 900, 104, 1]]) d += rechteck(x, S - q, 84, q, WEISS, 5) + vieleck([[x - 10, S - q], [x + 42, S - q - 46], [x + 94, S - q]], WEISS, 5) + rechteck(x + 16, S - q + 18, 20, 22, WEISS, 4) + rechteck(x + 48, S - 40, 22, 40, k ? WEISS : `url(#${id})`, 4);
    const ufer = (x0, x1, l) => vieleck(l ? [[x0, S], [x1, S], [x1 - 34, Y + h], [x0, Y + h]] : [[x0, S], [x1, S], [x1, Y + h], [x0 + 34, Y + h]], WEISS, 5);
    d += ufer(X, u + 16, 1) + ufer(u + TB - 16, X + b, 0) + strich(`M${u + 4},${Y + h - 52}q20,-14 40,0t40,0t40,0t40,0t40,0M${u - 14},${Y + h - 22}q22,-14 44,0t44,0t44,0t44,0t44,0t34,0`, 4);
    const strasse = strich(`M${X},${S}H${u + 18}M${u + TB - 18},${S}H${X + b}`, 9);
    // das Teil: eine Brücke auf grünem Grund
    this.stueck = `<path d="${this.teil(2, 2)}" fill="${GRUEN}"${linie(7)}/><path d="M0,78H${TB}M0,96H${TB}" stroke="${INK}" stroke-width="7"/><path d="M14,96V150Q${TB / 2},62 ${TB - 14},150V96" fill="${WEISS}"${linie(6)}/><path d="M0,40H${TB}M24,40V78M66,40V78M108,40V78M150,40V78M192,40V78"${linie(5)} fill="none"/>`;
    let k = ""; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) if (c !== 2 || r !== 2) k += `<path transform="translate(${X + c * TB} ${Y + r * TH})" d="${this.teil(c, r)}" fill="none"${linie(4)}/>`;
    const loch = `<path transform="translate(${u} ${o})" d="${this.teil(2, 2)}" fill="url(#${id})"${linie(7)}/>`;
    svg.innerHTML = grund(id, `<g>${rechteck(X - 34, Y - 34, b + 68, h + 68, WEISS, 7)}${d}${strasse}${k}${rechteck(X, Y, b, h, "none", 6)}${loch}<path d="M0,862H1920"${linie(6)}/><path d="M0,862V1080H1920V862Z" fill="${PAPIER}"/><path d="M0,862H1920"${linie(6)}/>${strich("M80,1010H420M620,1048H900M1240,1012H1500M1610,1050H1850", 3)}</g><g></g><g></g><g></g><g></g><g></g>`);
    const g = svg.querySelectorAll("svg > g"); [, this.wagen, this.fern, this.a, this.b, this.c] = g; this.mitte = [u + TB / 2, o + TH / 2]; this.id = id;
    neu(svg.querySelectorAll("svg > g")[0], `<path d="M1500,150V60H1800V150" fill="none"${linie(4)}/>${rechteck(1470, 150, 360, 250, WEISS, 6)}${strich("M1650,150V400M1470,275H1830", 6)}`);
  },
  zeige(f) {
    const z = 2.1, B = 962, G = 122, KOMMT = 140, DA = 196, setzt = f >= DA + 8, M = this.mitte;
    // A und B suchen überall, nur nicht bei C
    const ax = 380 - 60 * weich(f, 168, 20), [A] = haltung("puzzle-a", [[0, "hin"], [26, "dreht", 0.4], [36, "ratlos"], [78, "dreht", () => 1], [81, "hin"], [110, "dreht", () => 1], [113, "merkt"], [DA - 20, "schaut", () => 0], [DA + 14, "dreht", () => 2], [DA + 18, "froh"]], f);
    schiebe(this.a, ax, B); setze(this.a, A);
    const bx = 950 + 120 * weich(f, 150, 22), geht = f >= 150 && f < 172; const [Bf] = haltung("puzzle-b", [[0, "hin"], [30, "dreht", 0.4], [40, "sucht", g => g < 58 ? (g - 40) / 3 : g < 88 ? 4 : 4 - (g - 88) / 3], [104, "dreht", () => 3], [108, "dreht", () => 2], [111, "dreht", () => 0], [114, "merkt"], [172, "dreht", () => 1], [DA + 14, "dreht", () => 2], [DA + 18, "froh"]], f);
    schiebe(this.b, bx, B + 26); setze(this.b, Bf);
    if (geht) setze(this.b, figur("puzzle-b", "merkt", 3));
    // C meldet sich, zieht das Teil aus der Tasche, bringt es
    const ziel = M[0] + 78, cx = mische(1590, ziel, weich(f, KOMMT, DA - KOMMT)), plan = [[0, "da"], [34, "meldet"], [48, "wartet"], [96, "nimmt"], [110, "zeigt"], [KOMMT, "geht", () => gangP((1590 - cx) * 0.7, z)], [DA - 2, "setzt"], [DA + 16, "froh"]], [C, h] = haltung("puzzle-c", plan, f);
    const hoch = f >= 48 && f < 96 ? 5 * Math.abs(Math.sin(f * 0.25)) : 0; schiebe(this.c, cx, B + 12 - hoch);
    // Umhängetasche an der Hüfte, das Teil steckt darin
    const vorn = f >= 96 && f < KOMMT || f >= DA + 16, tx = vorn ? -62 : 30, ty = -112, teil = (x, y, s, w) => `<g transform="${lage(x, y, ` rotate(${r1(w)}) scale(${s.toFixed(3)}) translate(${-this.TB / 2} ${-this.TH / 2})`)}">${this.stueck}</g>`;
    const tasche = `<path d="M${tx},${ty}L${vorn ? 34 : -10},-190" fill="none"${linie(8)}/>` + (f < 106 ? teil(tx, ty - 26 - (f >= 96 ? 60 * haus((f - 96) / 10) : 0), 0.4, 14) : "") + rechteck(tx - 50, ty, 100, 76, WEISS, 6) + `<path d="M${tx - 50},${ty}h100v26l-50,16l-50,-16Z" fill="url(#${this.id})"${linie(5)}/>`;
    // das Teil: aus der Tasche, in die Höhe, an seinen Platz
    let lose = ""; if (f >= 106 && f < DA) { const [x, y] = f < KOMMT ? [h[2], h[3]] : [(h[0] + h[2]) / 2 - 10, Math.min(h[1], h[3]) - 20], s = mische(0.4, 0.62, weg(f, 106, 14)) + 0.12 * feder(f, 116, 0.5, 8), w = f < KOMMT ? 14 - 14 * weg(f, 106, 14) + 5 * Math.sin(f * 0.3) : 4 * Math.sin(f * 0.4), u = f < KOMMT ? weg(f, 106, 12) : 1, k = f < KOMMT ? 1 : 1; lose = teil(mische(tx, x, u) * k, mische(ty - 86, y - (f < KOMMT ? 46 : 0), u), s, w) + (f < KOMMT ? "" : faust(h[0], h[1], 12)); }
    setze(this.c, C + tasche + lose);
    // einsetzen: wächst auf volle Größe, rastet mit einem Ruck ein
    let e = ""; if (f >= DA) { const u = haus((f - DA) / 8), hx = cx + (h[0] + h[2]) / 2, hy = B + Math.min(h[1], h[3]) - 20; e = teil(mische(cx - 100, M[0], u), mische(B - 230, M[1], u), mische(0.62, 1, u) + (setzt ? 0.05 * feder(f, DA + 8, 0.8, 4) : 0), 0); if (setzt && f < DA + 22) e += strahlen(M[0], M[1], 150 + 3 * (f - DA - 8), 34, 12, 0, 360, 8); }
    setze(this.wagen, e);
    // jetzt fährt etwas von einem Ufer zum anderen
    if (f >= DA + 22) { const x = mische(this.X + 170, this.X + 860, weich(f, DA + 22, 48)), y = this.S - 4 + 1.5 * Math.sin(f); setze(this.fern, `<g transform="${lage(x, y)}">${rechteck(-52, -58, 70, 42, WEISS, 5)}${vieleck([[18, -46], [40, -46], [54, -28], [54, -16], [18, -16]], WEISS, 5)}<circle cx="-30" cy="-12" r="12" fill="${WEISS}"${linie(5)}/><circle cx="32" cy="-12" r="12" fill="${WEISS}"${linie(5)}/></g>`); } else setze(this.fern, "");
  }
};

/* ---- 356 Eimerkette mit Lücke ---------------------------------------------- */
const p48Eimer = {
  n: 288,
  baue(svg) {
    const id = this.id = "p48c-r"; let g = `<path d="M0,820L240,690L520,790L860,660L1180,780L1500,680L1920,800V905H0Z" fill="url(#${id})"${linie(5)}/>` + himmelwolke(640, 250, 1.4) + himmelwolke(1240, 170, 1.1) + `<circle cx="1560" cy="260" r="92" fill="${WEISS}"${linie(6)}/>`;
    g += `<rect x="0" y="905" width="1920" height="175" fill="${PAPIER}"/><path d="M0,905H1920"${linie(7)}/>`;
    // Brunnen links, Kübel rechts
    g += `${rechteck(150, 330, 46, 420, WEISS, 7)}<path d="M173,360H262V420" fill="none"${linie(34)}/><path d="M173,360H262V424" fill="none" stroke="${WEISS}" stroke-width="20"/>`;
    svg.innerHTML = grund(id, `<g transform="translate(-50 -84) scale(1.1)"><g>${g}</g><g></g><g></g><g></g><g></g><g></g><g></g></g>`); const w = svg.querySelector("svg > g"); [, this.fern, this.a, this.b, this.c, this.eimer, this.vorn] = w.children;
    this.sonne = neu(w.firstChild, strahlen(1560, 260, 112, 34, 14, 0, 360, 7));
  },
  kuebel(x, y, w, voll, s = 1) { return `<g transform="${lage(x, y, ` rotate(${r1(w)}) scale(${s})`)}"><path d="M-46,52C-44,-14 44,-14 46,52" fill="none"${linie(6)}/>${vieleck([[-52, 48], [52, 48], [38, 142], [-38, 142]], WEISS, 7)}${voll ? `<path d="M-52,48H52L48,72Q24,60 0,72T-48,72Z" fill="url(#${this.id})"${linie(5)}/>` : ""}${strich("M-44,100H44", 5)}</g>`; },
  zeige(f) {
    const z = 2.35, B = 905, id = this.id, XA = 470, XB = 756, XC = 1430, NAH = XB + 288, T = [-10, 44, 98], tief = o => Math.min(Math.max(o[1], o[3]), -140), hx = o => (o[0] + o[2]) / 2;
    const GEHT = 116, DA = 150, NIMMT = 154, RUECK = 168, GIESST = 212;
    // A: schöpfen (270), drehen, reichen (90); B ebenso 16 Bilder später
    const takt = (t, dreh0) => t < 0 ? 0 : t < 10 ? t / 10 * 4 : t < 20 ? 4 : t < 30 ? 4 - (t - 20) / 10 * 4 : 0;
    let j = 0; for (let i = 0; i < 3; i++) if (f >= T[i]) j = i; const ta = f - T[j], ia = takt(ta - 6), tb = f - T[j] - 20; let ib = takt(tb - 6); if (j === 2 && tb > 16) ib = f < NIMMT + 4 ? 4 : takt(f - NIMMT - 4 + 20);
    if (j < 2 && tb < 0 && j > 0) ib = takt(f - T[j - 1] - 26);
    const Af = f >= 236 ? figur("eimer-a", "froh", (f - 236) / 2) : figur("eimer-a", "reicht", Math.round(ia)), oa = orte("eimer-a", "reicht", Math.round(ia)); schiebe(this.a, XA, B); setze(this.a, Af);
    const PL = T.slice(0, 2).map(t => t + 20 + 20), plats = PL.findIndex(p => f >= p && f < p + 20), schreck = plats >= 0 && f >= PL[plats] + 8; let Bf = figur("eimer-b", "reicht", Math.round(ib)), ob = orte("eimer-b", "reicht", Math.round(ib)); if (schreck) Bf = figur("eimer-b", "erschrickt", (f - PL[plats] - 8) / 2); if (f >= RUECK + 12) Bf = figur("eimer-b", "winkt", (f - RUECK - 12) / 2); schiebe(this.b, XB, B); setze(this.b, Bf);
    // C: greift ins Leere, kommt dann selbst einen Schritt näher
    const cx = f < DA ? mische(XC, NAH, weich(f, GEHT, DA - GEHT)) : mische(NAH, XC - 20, weich(f, RUECK, GIESST - RUECK)), i3 = f < NIMMT ? 0 : (f - NIMMT) / 12 * 4;
    const [Cf, oc] = haltung("eimer-c", [[0, "reicht", () => 0], [PL[0] + 12, "leer"], [PL[0] + 34, "reicht", () => 0], [PL[1] + 12, "leer"], [GEHT, "geht", () => gangP((XC - cx) * 0.75, z)], [DA, "reicht", () => Math.min(i3, 4)], [RUECK, "traegt", () => gangP((cx - NAH) * 0.75, z)], [GIESST, "giesst"], [246, "froh"]], f); schiebe(this.c, cx, B); setze(this.c, Cf);
    // die Eimer
    let e = "", v = ""; const griff = (X, o) => [X + hx(o), B + tief(o) - 4];
    T.forEach((t0, i) => {
      const t = f - t0; if (t < 0) return; const ha = griff(XA, oa), hb = griff(XB, ob), hc = griff(cx, oc); let p, w = 0, voll = true;
      const U1 = 21, U2 = PL[i] ?? 1e3;
      if (t < 5) { p = [ha[0], ha[1]]; voll = t > 2; } else if (t < U1) { p = ha; w = 8 * Math.sin(t * 0.6); } else if (t < U1 + 6) { p = [mische(ha[0], hb[0], (t - U1) / 6), mische(ha[1], hb[1], (t - U1) / 6)]; }
      else if (i < 2) { if (f < U2) { p = hb; w = 8 * Math.sin(t * 0.6); } else { const u = (f - U2) / 13, zx = 1082 + i * 96; if (u < 1) { p = [mische(XB + 98, zx, u), B - 160 + 60 * u * 1 - 90 * 4 * u * (1 - u) * 0.6 + 88 * u * u]; w = 70 * u; } else { const q = Math.min((f - U2 - 13) / 7, 1); p = [zx + 30 * q, B - 14 - 26 * 4 * q * (1 - q)]; w = 90; voll = false; } } }
      else if (f < NIMMT) { p = hb; w = 5 * Math.sin(t * 0.3); } else if (f < NIMMT + 5) { p = [mische(hb[0], hc[0], (f - NIMMT) / 5), mische(hb[1], hc[1], (f - NIMMT) / 5)]; } else if (f < 246) { p = hc; w = f < GIESST ? 6 * Math.sin(f * 0.5) : -0 + 62 * weg(f, GIESST, 12); voll = f < GIESST + 26; if (f >= GIESST) p = [hc[0] + 6, hc[1]]; } else { p = [XC - 90, B - 142]; voll = false; }
      const liegt = i < 2 && w === 90; e += `<g>${liegt ? this.kuebel(p[0] - 70, p[1] - 38, 90, false, 0.95) : this.kuebel(p[0], p[1], w, voll)}${!liegt && f < 246 && !(i < 2 && f >= U2) ? faust(p[0], p[1] - 2, 13) : ""}</g>`;
      // Platsch
      if (i < 2 && f >= U2 + 12 && f < U2 + 34) { const q = f - U2 - 12; for (let k = 0; k < 11; k++) { const a = -Math.PI * (0.12 + 0.76 * k / 10), s = 13 + 9 * zufall(k + i * 20), x = 1090 + i * 90 + Math.cos(a) * s * q, y = B - 8 + Math.sin(a) * s * q * 1.5 + 1.05 * q * q; if (y < B + 14) v += `<g transform="${lage(x, y, ` rotate(${r1(Math.atan2(Math.sin(a) * s * 1.5 + 2.1 * q, Math.cos(a) * s) * 57.3 - 90)}) scale(${r1(0.8 + 0.7 * zufall(k))})`)}"><path d="M0,-26C6,-10 14,-4 14,6A14,14 0 0 1 -14,6C-14,-4 -6,-10 0,-26Z" fill="${WEISS}"${linie(5)}/></g>`; } }
    });
    // Pfütze wächst mit jedem Eimer
    const pf = 0.55 * weg(f, PL[0] + 12, 18) + 0.45 * weg(f, PL[1] + 12, 18), lache = pf > 0.02 ? `<ellipse cx="1140" cy="938" rx="${r1(235 * pf)}" ry="${r1(25 * pf + 3)}" fill="url(#${id})"${linie(5)}/>` : "";
    // Wasserstrahl aus dem Rohr, Bottich; Pflanze richtet sich auf
    const auf = weich(f, GIESST + 16, 34) + 0.12 * feder(f, GIESST + 46, 0.45, 8), PX = 1655, gr = f >= GIESST + 22; let s = strich(`M254,424V842M270,424V842`, 5) + `<path d="M262,${424 + (f * 14) % 60}V842" stroke="${INK}" stroke-width="4" stroke-dasharray="26 34"/>` + `<path d="M196,842Q262,826 330,842" fill="none"${linie(5)}/>` + vieleck([[70, 780], [380, 780], [356, 930], [94, 930]], WEISS, 7) + `<path d="M70,780H380L376,806Q340,792 300,806T225,806T150,806T74,806Z" fill="url(#${id})"${linie(5)}/>` + strich("M88,872H362", 6);
    const bl = (x, y, w, g) => `<path transform="${lage(x, y, ` rotate(${r1(w)}) scale(${g})`)}" d="M0,0C26,-26 74,-30 104,0C74,26 26,22 0,0Z" fill="${gr ? GRUEN : WEISS}"${linie(5)}/>`, hoehe = 90 + 170 * auf, neig = (1 - auf) * 118, sx = PX + neig, sy = 806 - hoehe + (1 - auf) * 70;
    s += lache; setze(this.fern, s); let pfl = `<path d="M${PX},806Q${PX},${r1(806 - hoehe)} ${r1(sx)},${r1(sy)}" fill="none"${linie(9)}/>` + bl(PX + neig * 0.08, 760 - 20 * auf, mische(62, -24, auf), 0.95) + bl(PX + neig * 0.1, 740 - 40 * auf, mische(118, 206, auf), 0.95) + bl(PX + neig * 0.3, 720 - 90 * auf, mische(76, -34, auf), 0.85) + bl(PX + neig * 0.3, 716 - 104 * auf, mische(104, 214, auf), 0.85) + bl(sx, sy, mische(96, -90, auf), 0.9);
    pfl += vieleck([[PX - 82, 800], [PX + 82, 800], [PX + 58, 930], [PX - 58, 930]], WEISS, 7) + rechteck(PX - 92, 776, 184, 36, WEISS, 7);
    if (f >= GIESST + 8 && f < GIESST + 30) { const [hx1, hy1] = griff(cx, oc), q = f - GIESST - 8; v += `<path d="M${r1(hx1 + 92)},${r1(hy1 + 66)}Q${PX - 22},${r1(hy1 + 78)} ${PX - 12},786" fill="none"${linie(26)}/><path d="M${r1(hx1 + 92)},${r1(hy1 + 66)}Q${PX - 22},${r1(hy1 + 78)} ${PX - 12},792" fill="none" stroke="${WEISS}" stroke-width="14"/>`; }
    setze(this.eimer, pfl + e); setze(this.vorn, v);
  }
};

/* ---- 363 Menschenturm ------------------------------------------------------ */
const p48Turm = {
  n: 270, MH: 545,
  baue(svg) {
    const id = this.id = "p48d-r", MH = this.MH; svg.innerHTML = `<defs>${RASTER(id)}<clipPath id="p48d-c"><rect x="-1200" y="0" width="2400" height="900"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g></g>`; [this.see, this.w] = svg.querySelectorAll("svg > g");
    // Mauer aus Quadern, nicht jeder ist gezeichnet; oben eine Abdeckung
    let g = `<rect x="-1500" y="${-MH}" width="3000" height="${MH}" fill="${WEISS}"/>`, d = "", ra = ""; const h = MH / 9;
    for (let r = 0; r < 9; r++) { d += `M-1500,${r1(-MH + r * h)}H1500`; for (let c = -13; c < 13; c++) { const x = c * 118 + (r % 2 ? 59 : 0); d += `M${x},${r1(-MH + r * h)}v${r1(h)}`; if (zufall(r * 31 + c + 40) > 0.8) ra += `<rect x="${x}" y="${r1(-MH + r * h)}" width="118" height="${r1(h)}" fill="url(#${id})"/>`; } }
    g += ra + strich(d, 3.4) + rechteck(-1500, -MH - 26, 3000, 34, WEISS, 5) + `<rect x="-1500" y="0" width="3000" height="600" fill="${PAPIER}"/><path d="M-1500,0H1500"${linie(6)}/>` + strich("M-700,46h180M-380,80h120M-60,50h220M330,86h150M560,44h190", 3);
    neu(this.w, g); this.g = {}; for (const n of ["c", "b", "a"]) this.g[n] = neu(this.w, "");
    this.r = neu(this.w, "");
  },
  zeige(f) {
    const Z = 1.9 * 1.44, S = 64 * Z, SPB = 66, SPC = 96, u = weich(f, 70, 62), k = mische(1.86, 1.12, u), gy = mische(1010, 985, u), sy = y => gy + y * k;
    this.w.setAttribute("transform", `translate(960 ${r1(gy)}) scale(${k.toFixed(4)})`);
    // das Meer steigt mit dem Auge der Kamera über die Mauerkante
    const kante = sy(-this.MH - 26), hor = mische(kante + 30, 200, weich(f, 92, 46)), da = hor < kante; let m = "";
    if (da) {
      const seg = weich(f, 118, 150), sx = mische(420, 1290, seg), wip = 3 * Math.sin(f * 0.12); m += himmelwolke(230, hor - 110, 0.9) + `<circle cx="1530" cy="${r1(hor - 8)}" r="84" fill="${WEISS}"${linie(6)}/>` + strahlen(1530, hor - 8, 102, 30, 9, 190, 350, 6);
      m += `<rect x="0" y="${r1(hor)}" width="1920" height="${r1(kante - hor + 20)}" fill="${WEISS}"/><path d="M0,${r1(hor)}H1920"${linie(6)}/>`; let d = ""; for (let r = 0; r < 7; r++) for (let c = 0; c < 9 - r; c++) { const y = hor + 20 + r * (11 + r * 5), b = 34 + r * 15, x = ((c * (230 + r * 26) + r * 97 + f * (0.5 + r * 0.35)) % 2150) - 130; if (y < kante) d += `M${r1(x)},${r1(y)}q${r1(b / 2)},${r1(-8 - r * 2)} ${b},0t${b},0`; } m += strich(d, 4);
      m += `<g transform="${lage(sx, hor + 62 + wip, ` rotate(${r1(2.5 * Math.sin(f * 0.09))}) scale(0.95)`)}">${vieleck([[6, -36], [6, -214], [118, -44]], GRUEN, 6)}${vieleck([[-8, -44], [-8, -180], [-78, -44]], WEISS, 6)}<path d="M0,-226V-30"${linie(7)}/><path d="M-104,-32H132L96,12H-72Z" fill="${WEISS}"${linie(7)}/></g>`;
    }
    setze(this.see, m);
    const setz = (n, x, y, s) => { schiebe(this.g[n], x, y); setze(this.g[n], s); }, H2 = (n, p) => haltung("turm-" + n, p, f)[0];
    // Hüpfen am Boden: allein reicht es nicht
    const hopp = (ab, h, n) => { const t = (f - ab) / n; return t > 0 && t < 1 ? -h * 4 * t * (1 - t) : 0; }, wackel = f > SPC + 16 ? 5 * feder(f, SPC + 16, 0.32, 26) : f > SPB + 16 ? 4 * feder(f, SPB + 16, 0.4, 9) : 0;
    const la = f >= SPB + 14, lc = f >= SPC + 17; const druck = q => 9 * Math.max(feder(f, q, 0.35, 5), 0);
    const ya = 0, A = H2("a", [[0, "rueck"], [36, "links", 0.3], [48, "rechts", () => 0], [50, "rechts", () => 1], [57, "traegt", 0.7], [SPB + 14, "last", 1], [SPB + 22, "last", () => 0], [SPC + 17, "last", 1], [SPC + 27, "last", () => 1]]); setz("a", 0, ya, A);
    // B springt auf die Schultern von A, C auf die von B
    const tb = anteil(f, SPB, 14), pb = wurf([-262, 0], [0, -S], tb, 90), dr = la ? druck(SPB + 14) + druck(SPC + 17) : 0;
    const B = H2("b", [[0, "rueck"], [12, "reckt", 1], [30, "rueck"], [36, "rechts", 0.3], [SPB - 8, "hockt", 0.6], [SPB, "springt"], [SPB + 14, "landet"], [SPB + 24, "oben", 0.7], [SPC + 17, "last", 1], [SPC + 27, "last", () => 1]]); setz("b", la ? wackel : pb[0], (la ? -S + dr * 1.6 : pb[1]) + hopp(14, 58, 15), B);
    const tc = anteil(f, SPC, 17), pc = wurf([262, 0], [0, -2 * S], tc, 120);
    const C = H2("c", [[0, "rueck"], [22, "reckt", 1], [40, "links", 0.3], [SPB + 6, "links", () => 0], [SPC - 8, "hockt", 0.6], [SPC, "springt"], [SPC + 17, "landet"], [SPC + 32, "sieht"], [176, "ruft", 0.4]]); setz("c", lc ? wackel * 2.6 : pc[0], (lc ? -2 * S + druck(SPC + 17) * 2.4 : pc[1]) + hopp(24, 64, 15), C);
    this.r.innerHTML = staub(f, SPB, -262, 0, 60, 5, 16) + staub(f, SPC, 262, 0, 60, 5, 16);
  }
};

/* ---- 385 Schritt zur Seite ------------------------------------------------- */
const p48Seite = {
  n: 120,
  baue(svg) {
    const s = this.s = 4.3, id = this.id = "p48e-r"; this.X = 1180; this.Y = 610; svg.innerHTML = grund(id, `<g transform="translate(${this.X} ${this.Y}) scale(1.28)"></g>`); const w = svg.querySelector("svg > g");
    // Weg quer durch das Bild, Randsteine, Fliesen
    let d = ""; for (let r = -16; r < 14; r++) d += `M${ecken([ipw(r, -0.9, 0, s)])}L${ecken([ipw(r, 0.9, 0, s)])}`; let v = ""; for (let l = -7; l < 7; l++) if (l !== 0 && l !== -1 && l !== 1) v += `M${ecken([ipw(-16, l * 1.5, 0, s)])}L${ecken([ipw(16, l * 1.5, 0, s)])}`; for (let r = -11; r < 11; r++) v += `M${ecken([ipw(r * 1.5, -11, 0, s)])}L${ecken([ipw(r * 1.5, -0.95, 0, s)])}M${ecken([ipw(r * 1.5, 0.95, 0, s)])}L${ecken([ipw(r * 1.5, 11, 0, s)])}`;
    neu(w, strich(v, 1.6) + flaeche([[-18, -0.95], [16, -0.95], [16, 0.95], [-18, 0.95]], s, WEISS, 6) + strich(d, 3));
    this.pfeil = neu(w, `<path transform="${boden(0, 0, 0, s)}" d="M-0.62,-0.2H0.1V-0.5L0.72,0L0.1,0.5V0.2H-0.62Z" fill="${GRUEN}" stroke="${INK}" stroke-width="0.055" stroke-linejoin="round"/>`);
    this.reihe = neu(w, ""); this.a = neu(w, ""); this.vorn = neu(w, ""); this.K = [[0.82, 0.9, 30], [0.95, 1.05, 18], [0.7, 0.8, 46], [0.9, 1.0, 26], [0.78, 0.9, 38], [1.0, 1.1, 14]];
  },
  zeige(f) {
    const s = this.s, id = this.id, SCHRITT = 34, LOS = 48, VOR = 1.15; let hinten = "", vorn = "";
    const los = weich(f, SCHRITT, 13), L = 1.75 * los, [px, py] = ipw(0, L, 0, s);
    // endlose Reihe: Pakete, Ordner, Kisten auf Beinen, jedes setzt sich einen Augenblick nach dem vor ihm in Gang
    const T = 0.118; for (let i = 17; i >= 0; i--) {
      const t0 = LOS + i * 2.6, t = f - t0, weit = t <= 0 ? 0 : t < 8 ? T * t * t / 16 : T * (t - 4), draengt = f < LOS ? 0.05 * Math.max(0, Math.sin(f * 0.42 - i * 0.9)) : 0, r = -VOR - i * 1.28 + weit + draengt * (t <= 0 ? 1 : 0), [a, b, h] = this.K[i % 6], geht = t > 0;
      if (r > 11 || r < -13) continue; const ph = r * 5.2, hub = geht ? 3 * Math.abs(Math.sin(ph)) : 2.2 * Math.max(0, Math.sin(f * 0.42 - i * 0.9)), z = 11 + hub, r0 = r - a / 2, l0 = -b / 2; let g = "";
      for (const [q, w] of [[-0.24, 0], [0.24, Math.PI]]) { const c = geht ? 0.2 * Math.cos(ph + w) : 0, hb = geht ? 4 * Math.max(0, Math.sin(ph + w)) : 0, o = ipw(r, q, z + 1, s), u = ipw(r + c, q, hb + 1, s); g += `<path d="M${ecken([o])}L${ecken([u])}l17,7"${linie(9)} fill="none" stroke-linecap="round"/>`; }
      g += kasten(r0, l0, z, a, b, h, s, WEISS, WEISS, `url(#${id})`, 5); const e = q => ecken([ipw(...q, s)]);
      const m = i % 3; if (m === 0) g += strich(`M${e([r0 + a / 2, l0, z + h])}L${e([r0 + a / 2, l0 + b, z + h])}L${e([r0 + a / 2, l0 + b, z + h * 0.6])}`, 5); else if (m === 1) for (let j = 1; j < 4; j++) g += strich(`M${e([r0, l0 + b, z + h * j / 4])}L${e([r0 + a, l0 + b, z + h * j / 4])}`, 3.5); else g += strich(`M${e([r0 + a * 0.25, l0 + b, z + h * 0.75])}L${e([r0 + a * 0.75, l0 + b, z + h * 0.75])}M${e([r0 + a * 0.25, l0 + b, z + h * 0.55])}L${e([r0 + a * 0.6, l0 + b, z + h * 0.55])}`, 4.5);
      hinten += `<g>${g}</g>`;
    }
    setze(this.reihe, hinten);
    // die Figur liest, wird angestupst, geht einen Schritt zur Seite, und alles läuft
    const [A, h] = haltung("seite", [[0, "liest"], [16, "merkt"], [26, "dreht", 0.25], [SCHRITT, "geht", g => gangB((g - SCHRITT) * 0.135)], [47, "schaut", 0.3], [62, "staunt"]], f), stups = 7 * feder(f, 15, 0.8, 4); schiebe(this.a, px + stups, py + stups / 2);
    const tel = f < 34 ? `<g transform="${lage(h[2] + 4, h[3] - 16, " rotate(8)")}">${rechteck(-15, -27, 30, 54, WEISS, 5)}${strich("M-7,-14H7M-7,-3H7", 4)}</g>${faust(h[2], h[3] + 4, 11)}` : ""; setze(this.a, A + tel);
    setze(this.vorn, f >= 14 && f < 24 ? `<g transform="${lage(-70, -150)}">${strahlen(0, 0, 26, 26, 5, 170, 300, 7)}</g>` : "");
  }
};

/* ---- 406 In fremden Schuhen ------------------------------------------------ */
const p48Schuhe = {
  n: 288,
  baue(svg) {
    const id = this.id = "p48f-r"; let g = "";
    // Flur im Amt: Tür, Wartestuhl, Aushang, Boden
    g += rechteck(120, 250, 250, 655, WEISS, 7) + rechteck(150, 284, 190, 270, WEISS, 5) + rechteck(150, 590, 190, 270, WEISS, 5) + `<circle cx="338" cy="585" r="12" fill="${WEISS}"${linie(5)}/>`;
    for (let i = 0; i < 3; i++) g += rechteck(1480 + i * 124, 250 + (i % 2) * 22, 100, 134, WEISS, 5) + strich(`M${1500 + i * 124},${290 + (i % 2) * 22}h60M${1500 + i * 124},${316 + (i % 2) * 22}h44M${1500 + i * 124},${342 + (i % 2) * 22}h56`, 5);
    g += strich("M430,300H1430", 0) + `<path d="M0,820H120M370,820H1920"${linie(5)}/><rect x="0" y="905" width="1920" height="175" fill="url(#${id})"/><path d="M0,905H1920"${linie(7)}/>`;
    svg.innerHTML = grund(id, `<g></g>`); this.w = svg.querySelector("svg > g"); neu(this.w, g); this.b = neu(this.w, ""); this.a = neu(this.w, ""); this.stiefel = neu(this.w, ""); this.vorn = neu(this.w, "");
  },
  // schwerer Stiefel, unter der Sohle klebt ein Stapel Formulare; Knöchel bei (0, 0)
  schuh(x, y, w, fern) { let s = ""; for (let i = 0; i < 4; i++) { const v = [6, -5, 9, -2][i]; s += rechteck(-76 + v, 34 + i * 9, 178, 9, WEISS, 4); } return `<g transform="${lage(x, y, ` rotate(${r1(w)})`)}">${s}<path d="M-52,-96H40V-34C76,-30 106,-14 106,18V34H-68V8Z" fill="${fern ? `url(#${this.id})` : WEISS}"${linie(8)}/><path d="M-68,16H106"${linie(6)}/><path d="M-60,-96H48V-72H-60Z" fill="${WEISS}"${linie(6)}/><path d="M2,-62L38,-52M4,-40L46,-30M10,-20L62,-14" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M2,-62L38,-52M4,-40L46,-30M10,-20L62,-14" stroke="${GRUEN}" stroke-width="8" stroke-linecap="round"/></g>`; },
  zeige(f) {
    const z = 2.4, HB = 60, B = 905, SX = 560, T1 = 88, T2 = 122, FALL = 172, LIEGT = 184, SITZ = 206;
    // Stiefel stehen bereit; A steigt hinein, macht zwei Schritte, der dritte bleibt aus
    const ein = [34, 44], stoss = Math.max(0, feder(f, T1, 0.9, 5)) + Math.max(0, feder(f, T2, 0.9, 5)) + 1.4 * Math.max(0, feder(f, LIEGT, 0.9, 6)); this.w.setAttribute("transform", `translate(-190 ${r1(-206 + 15 * stoss)}) scale(1.25)`);
    let nah = [SX, B - HB - 8, 0], fern = [SX + 40, B - HB - 18, 0]; const schritt = (p, ab, bis, X) => { const u = anteil(f, ab, bis - ab); if (u <= 0) return p; const v = haus(u * 0.9 + 0.1 * u), uu = u < 0.75 ? Math.sin(u / 0.75 * Math.PI / 2) * 0.62 : 0.62 + 0.38 * haus((u - 0.75) / 0.25), hub = u < 0.72 ? 40 * Math.sin(u / 0.72 * Math.PI / 2) : 40 * (1 - Math.pow((u - 0.72) / 0.28, 2)); return [mische(p[0], X, uu), p[1] - hub, u < 1 ? -9 * Math.sin(Math.PI * u) : 0]; };
    const zitter = f > 132 && f < FALL ? Math.sin(f * 1.9) * 2.2 : 0;
    fern = schritt(fern, 64, T1, SX + 200); nah = schritt(nah, 96, T2, SX + 360); if (f >= 130) fern = [fern[0] + zitter, fern[1] - Math.abs(zitter), f < FALL ? 7 * weg(f, 132, 20) * (0.6 + 0.4 * Math.sin(f * 0.5)) : 0];
    // Körper über den Stiefeln
    const mitte = (nah[0] + fern[0]) / 2 - 16, hoch = 725; let ax, ay = hoch, A, dreh = 0;
    if (f < 30) { ax = 290; ay = B; A = haltung("schuhe-a", [[0, "da"], [8, "sieht"]], f)[0]; }
    else if (f < 48) { const u = (f - 30) / 16, v = Math.min(u, 1); ax = mische(290, mitte, weich(f, 30, 16)); ay = mische(B, hoch, weich(f, 30, 14)) - 70 * Math.abs(Math.sin(v * Math.PI * 2)) * (1 - 0.3 * v); A = v < 1 ? figur("schuhe-a", "steigt", v * 5) : figur("schuhe-a", "stolz", 0); }
    else if (f < 64) { ax = mitte; A = figur("schuhe-a", "stolz", f < 62 ? (f - 48) / 2 : 0); }
    else if (f < 128) { ax = mitte; A = figur("schuhe-a", "hebt", (f - 64) / 2); }
    else if (f < 156) { ax = mitte; A = figur("schuhe-a", "zieht", (f - 128) / 5 + (f > 146 ? Math.sin(f) : 0)); }
    else if (f < FALL) { ax = mitte; A = figur("schuhe-a", "rudert", (f - 156) / 4); }
    else if (f < SITZ - 8) { const u = anteil(f, FALL, LIEGT - FALL); dreh = 46 + 44 * u * u; ax = mitte + 160 * weich(f, FALL, 12) + 40 * weg(f, LIEGT, 8); ay = mische(hoch, B - 52, u * u) - 14 * Math.max(0, Math.sin(anteil(f, LIEGT, 7) * Math.PI)); A = figur("schuhe-c", "flach", f < LIEGT ? 0 : 1); }
    else if (f < SITZ) { ax = mitte + 250; ay = B - 44; A = figur("schuhe-c", "hoch", (f - SITZ + 8) / 3); }
    else { ax = mitte + 250; ay = B; A = haltung("schuhe-a", [[SITZ, "sitzt", g => g > 214 && g < 218 ? 1 : 0], [244, "schaut"]], f)[0]; }
    // sitzt auf dem Boden, dem Stiefelpaar gegenüber
    const sitzt = f >= SITZ; schiebe(this.a, ax, ay, dreh ? ` rotate(${r1(dreh)})` : ""); setze(this.a, A);
    const S = this.schuh(fern[0], fern[1], fern[2], true), N = this.schuh(nah[0], nah[1], nah[2], false); setze(this.stiefel, S + N);
    // B sieht zu, erschrickt, kommt und reicht die Hand
    const X1 = 1500, bx = f < 214 ? X1 : mische(X1, 1330, weich(f, 214, 24)); const [Bf] = haltung("schuhe-b", [[0, "da"], [4, "zeigt"], [30, "da"], [50, "skeptisch"], [158, "sorgt"], [214, "geht", () => gangP((X1 - bx) * 0.75, z)], [240, "reicht"]], f); schiebe(this.b, bx, B); setze(this.b, Bf);
    this.vorn.innerHTML = staub(f, T1, SX + 210, B, 120, 8, 30) + staub(f, T2, SX + 370, B, 120, 8, 30) + staub(f, LIEGT, ax + 60, B, 190, 10, 34) + (f > 134 && f < 156 ? [0, 1, 2].map(i => { const t = (f * 0.09 + i / 3) % 1; return `<path transform="${lage(mitte + 60 + i * 26 + 40 * t, hoch - 330 - 50 * t + 60 * t * t)}" d="M0,-16C4,-6 9,-2 9,4A9,9 0 0 1 -9,4C-9,-2 -4,-6 0,-16Z" fill="${WEISS}"${linie(4)}/>`; }).join("") : "");
  }
};

/* ---- 411 Kaugummi am Schuh ------------------------------------------------- */
const p48Kaugummi = {
  n: 120,
  baue(svg) {
    const id = this.id = "p48g-r"; svg.innerHTML = grund(id, `<g></g><g></g>`); [this.fern, this.w] = svg.querySelectorAll("svg > g"); let g = "";
    for (let i = 0; i < 9; i++) { const x = -300 + i * 330, h = 250 + 220 * zufall(i + 3), b = 230; g += rechteck(x, 780 - h, b, h, i % 2 ? `url(#${id})` : WEISS, 5); for (let r = 0; r < Math.floor(h / 90); r++) for (let c = 0; c < 3; c++) g += rechteck(x + 26 + c * 66, 780 - h + 28 + r * 84, 40, 44, WEISS, 4); }
    neu(this.fern, g); neu(this.w, `<rect x="-900" y="780" width="5000" height="500" fill="${WEISS}"/><path d="M-900,780H4100"${linie(6)}/><path d="M-900,905H4100"${linie(3)}/>` + strich([...Array(26)].map((_, i) => `M${-800 + i * 190},780l-60,300`).join(""), 3));
    this.zug = neu(this.w, ""); this.pc = neu(this.w, ""); this.a = neu(this.w, ""); this.vorn = neu(this.w, "");
  },
  zeige(f) {
    const z = 2.5, B = 930, GEHT = 58, HALT = 60, SCHNALZ = 82, TREFF = 91, X0 = 640;
    const V = t => t < 40 ? 15.5 * t : 620 + 15.5 * (t - 40) - 0.32 * (t - 40) * (t - 40), x = X0 + V(Math.min(f, GEHT)) + (f >= TREFF ? 34 * weg(f, TREFF, 10) : 0), xe = X0 + V(GEHT);
    // der alte Rechner: erst rutscht er mit, dann schnellt er heran
    const zieht = 90 * weich(f, 24, 34), u = anteil(f, SCHNALZ, TREFF - SCHNALZ), P0 = [380 + zieht, B], Z1 = [xe - 150, B - 8]; let q = u > 0 ? [mische(P0[0], Z1[0], u * u), mische(P0[1], Z1[1], u) - 150 * 4 * u * (1 - u)] : P0, w = u > 0 ? 360 * u * u : (f > 24 ? 7 * weich(f, 24, 34) : 0) + (f > HALT && f < SCHNALZ ? 2.5 * Math.sin(f * 1.6) : 0); if (f >= TREFF) { q = [x - 168, B]; w = 5 * feder(f, TREFF, 0.8, 6); }
    const rechner = `<g transform="${lage(q[0], q[1], ` translate(0 -110) rotate(${r1(w)}) translate(0 110)`)}">${rechteck(-118, -46, 236, 46, WEISS, 7)}${strich("M20,-22H96M-96,-22H-60", 6)}${vieleck([[-60, -46], [60, -46], [44, -66], [-44, -66]], WEISS, 6)}<path d="M-108,-66V-236H108V-66Z" fill="${WEISS}"${linie(8)}/><path d="M-84,-90V-212H84V-90Z" fill="url(#${this.id})"${linie(6)}/>${rechteck(-62, -192, 30 + 34 * 0, 22, f % 20 < 12 || f > TREFF ? GRUEN : WEISS, 4)}</g>`;
    setze(this.pc, rechner);
    const [A, o] = haltung("gummi", [[0, "geht", () => gangP((x - X0) * 0.62, z)], [28, "schwer", () => gangP((x - X0) * 0.62, z)], [HALT, "dreht"], [64, "schaut", 0.34], [72, "sieht"], [TREFF, "getroffen", 0.35], [102, "steht", g => g > 108 && g < 112 ? 1 : 0]], f); const hub = f >= TREFF ? -26 * Math.max(0, Math.sin(anteil(f, TREFF, 10) * Math.PI)) : 0; schiebe(this.a, x, B + hub); setze(this.a, A);
    // Gummi: oben und unten dick, in der Mitte dünn, je länger, desto dünner; darunter hängende Nebenfäden
    const nah = 4, fx = x + o[nah], fy = B + hub + o[nah + 1] - 2, sx = q[0] + 104, sy = q[1] - 70, L = Math.max(fx - sx, 1); let g = "";
    if (f < TREFF) { const dick = mische(48, 13, anteil(L, 60, 760)), durch = f > SCHNALZ ? 10 : mische(20, 86, anteil(L, 100, 500)) * (1 - 0.86 * weich(f, 36, 24)) + (f > HALT ? 5 * Math.sin(f * 1.7) : 0), pt = v => [mische(sx, fx, v), mische(sy, fy, v) + durch * 4 * v * (1 - v)], br = v => dick * 0.5 + 34 * Math.pow(Math.abs(2 * v - 1), 5) + 0.12 * dick * Math.sin(v * 19), ob = [], un = [];
      for (let i = 0; i <= 24; i++) { const v = i / 24, [X, Y] = pt(v); ob.push([X, Math.min(Y - br(v) * 0.6, B + 6)]); un.push([X, Math.min(Y + br(v) * 0.7, B + 14)]); }
      g += `<path d="M${ecken(ob)}L${ecken(un.reverse())}Z" fill="${WEISS}"${linie(6)}/>`;
      if (L > 220) for (const [a, b, t] of [[0.02, 0.36, 46], [0.6, 0.98, 58]]) { const p = pt(a), r = pt(b), m = pt((a + b) / 2); g += `<path d="M${ecken([p])}Q${r1(m[0])},${r1(Math.min(m[1] + t * (1 - 0.6 * weich(f, 36, 24)), B + 40))} ${ecken([r])}" fill="none"${linie(5)}/>`; } }
    setze(this.zug, g);
    // Klecks: der Schuh steckt im Rechner fest
    setze(this.vorn, f >= TREFF ? `<path d="M${r1(x - 150)},${B + 6}C${r1(x - 130)},${B - 66} ${r1(x - 70)},${B - 26} ${r1(x - 48)},${B - 40}C${r1(x - 10)},${B - 54} ${r1(x + 34)},${B - 30} ${r1(x + 58)},${B + 2}C${r1(x + 70)},${B + 24} ${r1(x - 160)},${B + 26} ${r1(x - 150)},${B + 6}Z" fill="${WEISS}"${linie(6)}/>` + (f < TREFF + 12 ? `<g>${strahlen(x - 60, B - 90, 120 + 5 * (f - TREFF), 44, 9, 170, 370, 9)}</g>` : "") : "");
    const cam = Math.max(0, weich(f, 14, 52) * (xe - 1260)); this.w.setAttribute("transform", `translate(${r1((-cam - 150 * weich(f, SCHNALZ, 18)) * 1.2 - 130)} ${r1(-930 * 0.2 + 10)}) scale(1.2)`); this.fern.setAttribute("transform", `translate(${r1(-cam * 0.5 - 90 * weich(f, SCHNALZ, 18))} -30)`);
  }
};

/* ---- 434 Zwei Enden einer Bank --------------------------------------------- */
const p48Bank = {
  n: 276,
  baue(svg) {
    const id = this.id = "p48h-r"; let g = `<path d="M0,640L300,560L640,630L1010,540L1420,625L1920,550V840H0Z" fill="url(#${id})"${linie(5)}/><rect x="0" y="838" width="1920" height="242" fill="${PAPIER}"/><path d="M0,838H1920"${linie(6)}/>`;
    // ein Baum in der Mitte, Laternen außen
    g += `<path d="M905,838C925,700 918,560 900,440H1020C1002,560 996,700 1016,838Z" fill="${WEISS}"${linie(7)}/><path d="M960,300C960,360 940,380 944,440M900,470L800,380M1012,480L1120,390" fill="none"${linie(12)}/><path d="M480,330C420,250 520,150 620,170C640,70 800,40 870,100C940,20 1110,30 1140,110C1250,60 1400,130 1370,230C1480,270 1440,400 1330,400C1290,460 1170,460 1120,410C1050,470 870,470 800,415C740,465 610,455 580,400C500,410 460,380 480,330Z" fill="${WEISS}"${linie(7)}/>`;
    g += strich("M640,250q26,-24 52,0M790,180q26,-24 52,0M930,270q26,-24 52,0M1080,190q26,-24 52,0M1210,280q26,-24 52,0M720,340q26,-24 52,0M1040,360q26,-24 52,0", 5);
    for (const x of [150, 1770]) g += `<path d="M${x},838V330"${linie(16)}/><path d="M${x},838V330" stroke="${WEISS}" stroke-width="6"/>${vieleck([[x - 40, 330], [x + 40, 330], [x + 28, 236], [x - 28, 236]], WEISS, 6)}${vieleck([[x - 46, 236], [x + 46, 236], [x, 196]], WEISS, 6)}`;
    svg.innerHTML = grund(id, `<g>${g}</g><g></g><g></g><g></g><g></g><g></g>`); [, this.lehne, this.a, this.b, this.sitz, this.vorn] = svg.querySelectorAll("svg > g");
  },
  zeige(f) {
    const z = 2.5, Z = z * 1.44, B = 905, SITZ = B - 15 * Z, XA = 330, XB = 1590, HA = [128, 146, 164, 182, 200], HB = [137, 155, 173, 191, 207], NAH = 214;
    // Hopser: rutschen in fünf kleinen Sätzen
    const rutsch = (T, ziel) => { let x = 0, y = 0; for (const t of T) { const u = anteil(f, t, 7); x += ziel / 5 * (u * u * (3 - 2 * u)); if (u > 0 && u < 1) y = -26 * 4 * u * (1 - u); } return [x, y]; }, [dx, hy] = rutsch(HA, 505), [ex, ky] = rutsch(HB, -505);
    const kommt = f < 46, bx = kommt ? mische(2080, XB, anteil(f, 0, 46)) : XB + ex, laeuft = T => T.some(t => f >= t - 2 && f < t + 8);
    // Bank: die Bretter geben unter jedem Satz etwas nach
    const last = [...HA, ...HB].reduce((s, t) => s + 7 * Math.max(0, feder(f, t + 7, 0.9, 3)), 0) + 10 * Math.max(0, feder(f, 64, 0.8, 5)), brett = (y, h) => `<path d="M150,${y}Q960,${r1(y + last * 2)} 1770,${y}V${y + h}Q960,${r1(y + h + last * 2)} 150,${y + h}Z" fill="${WEISS}"${linie(6)}/>`; let l = ""; for (const x of [250, 960, 1670]) l += rechteck(x - 15, SITZ - 118, 30, 210, WEISS, 6); setze(this.lehne, l + brett(SITZ - 128, 34) + brett(SITZ - 78, 34) + brett(SITZ - 16, 30));
    const A = haltung("bank-a", [[0, "fern"], [58, "sitzt"], [64, "blickt"], [76, "fern"], [104, "blickt"], [118, "schielt"], ...HA.flatMap(t => [[t - 2, "rueckt", 1], [t + 8, "schielt"]]), [NAH, "nah"], [222, "gibt"], [246, "froh"]], f)[0]; schiebe(this.a, XA + dx, B - 6 + hy); setze(this.a, A);
    const [Bf] = haltung("bank-b", [[0, "geht", () => gangP((2080 - bx) * 0.72, z)], [46, "steht", 0.4], [54, "setzt", 0.6], [68, "fern"], [90, "blickt"], [102, "fern"], [114, "schielt"], ...HB.flatMap(t => [[t - 2, "rueckt", 1], [t + 8, "schielt"]]), [NAH + 2, "nah"], [228, "gibt"], [246, "froh"]], f); schiebe(this.b, bx, f < 54 ? B + 20 : B - 6 + ky); setze(this.b, Bf);
    // Vorderkante der Sitzfläche liegt hinter den Beinen: nur die Füße der Bank stehen davor
    let s = ""; for (const x of [210, 1710]) s += rechteck(x - 15, SITZ + 14 + last * 0.2, 30, B - SITZ + 18, WEISS, 6); setze(this.sitz, s);
    // Becher aus der Thermoskanne: der erste Schluck geht an die Nachbarin
    let v = ""; if (f >= 222) { const oa = orte("bank-a", "gibt", (f - 222) / 2), ob = orte("bank-b", "gibt", 5), a = [XA + dx + oa[2] - 4, B - 6 + oa[3]], b = [bx + ob[0] + 4, B - 6 + ob[1]], fr = orte("bank-b", "froh", 4), u = weich(f, 234, 10), h = f < 246 ? [mische(a[0], b[0], u), mische(a[1], b[1], u)] : [bx + orte("bank-b", "froh", (f - 246) / 2)[0], B - 6 + orte("bank-b", "froh", (f - 246) / 2)[1]];
      v += `<g transform="${lage(h[0], h[1] - 20)}">${vieleck([[-26, -32], [26, -32], [20, 28], [-20, 28]], GRUEN, 6)}${strich(`M-10,-46q-9,-14 0,-28t0,-28M12,-46q-9,-14 0,-28t0,-28`, 4.5)}</g>` + faust(h[0], h[1] + 6, 13); }
    // ein Blatt fällt, solange nichts geschieht
    const t = anteil(f, 66, 74); if (t > 0 && f < 175) { const x = 1000 + 120 * Math.sin(t * 9), y = mische(420, 930, t); v += `<g transform="${lage(x, y, ` rotate(${r1(t < 1 ? 40 * Math.cos(t * 9) : 0)})`)}"><path d="M-24,0C-10,-18 12,-18 26,0C12,16 -10,16 -24,0ZM-34,0H20" fill="${WEISS}"${linie(4)}/></g>`; }
    setze(this.vorn, v);
  }
};

/* ---- 454 Rucksack voller Steine -------------------------------------------- */
const p48Rucksack = {
  n: 276,
  baue(svg) {
    const id = this.id = "p48i-r"; svg.innerHTML = grund(id, `<g></g><g></g>`); [this.fern, this.w] = svg.querySelectorAll("svg > g");
    this.fern.innerHTML = `<path d="M-200,905V620L160,430L480,640L860,390L1240,650L1600,470L2000,660L2440,420L2900,640V905Z" fill="url(#${id})"${linie(5)}/>${himmelwolke(420, 200, 1.2)}${himmelwolke(1280, 260, 1.4)}${himmelwolke(2050, 180, 1.1)}`;
    this.St = [830, 1330, 1830]; this.KANTE = 2560; this.HK = 236; const K = this.KANTE, HK = this.HK;
    let g = `<path d="M-400,905H${K}V${905 - HK}H${K + 1800}V1400H-400Z" fill="${PAPIER}"/><path d="M-400,905H${K}V${905 - HK}H${K + 1800}" fill="none"${linie(8)}/>` + strich(`M-200,960h200M260,1000h300M900,956h180M1400,1004h260M1900,958h200M2300,1000h170M${K + 60},${905 - HK + 60}h220M${K + 40},${905 - HK + 130}h120M${K + 420},${905 - HK + 90}h260`, 4);
    // Stationen: Kasten mit Stempelbogen und Rutsche
    for (const x of this.St) g += `<path d="M${x + 60},905V420"${linie(26)}/><path d="M${x + 60},905V420" stroke="${WEISS}" stroke-width="13"/>${rechteck(x - 50, 250, 230, 190, WEISS, 7)}<g transform="translate(${x + 96} 344)">${papier(96, 130, 5, 5, x)}</g>${schrift("§", x - 6, 380, 118)}${vieleck([[x - 50, 372], [x - 50, 438], [x - 132, 476], [x - 132, 416]], `url(#${id})`, 6)}`;
    // oben: die Hütte am Ziel
    const y = 905 - HK; g += rechteck(K + 420, y - 210, 260, 210, WEISS, 7) + vieleck([[K + 390, y - 210], [K + 550, y - 320], [K + 710, y - 210]], WEISS, 7) + rechteck(K + 520, y - 130, 70, 130, `url(#${id})`, 6);
    neu(this.w, g); this.fahne = neu(this.w, ""); this.stufe = neu(this.w, ""); this.a = neu(this.w, ""); this.vorn = neu(this.w, "");
    this.steine = [[[-50, 14], [-34, -34], [16, -46], [52, -18], [48, 28], [-6, 40], [-44, 36]], [[-54, 8], [-30, -40], [28, -38], [56, 4], [36, 38], [-32, 40]], [[-46, 24], [-52, -18], [-8, -44], [44, -30], [54, 16], [18, 40]]];
  },
  stein(i, x, y, g, w = 0) { return `<g transform="${lage(x, y, ` rotate(${r1(w)}) scale(${g.toFixed(3)})`)}">${vieleck(this.steine[i], WEISS, 7)}${strich(["M-18,-14L8,-22L26,-6", "M-22,-8L4,-18M10,8L30,2", "M-20,2L2,-20L22,-12"][i], 5)}</g>`; },
  zeige(f) {
    const z = 2.15, B = 905, St = this.St, K = this.KANTE, HK = this.HK, T = [22, 57, 92], PAUSE = 9, DA = 146, IDEE = 164, BAU = [176, 187, 198], AUF = 212, OBEN = 238;
    // Weg: von Station zu Station, unter der Last langsamer
    const X0 = 470, Q = [[0, X0], [T[0], St[0] - 60], [T[0] + PAUSE, St[0] - 60], [T[1], St[1] - 60], [T[1] + PAUSE, St[1] - 60], [T[2], St[2] - 60], [T[2] + PAUSE, St[2] - 60], [DA, K - 330], [AUF, K - 330], [OBEN, K + 170], [400, K + 170]]; let x = X0, steht = false; for (let i = 0; i < Q.length - 1; i++) if (f >= Q[i][0]) { const u = anteil(f, Q[i][0], Q[i + 1][0] - Q[i][0]); x = mische(Q[i][1], Q[i + 1][1], u); steht = Q[i][1] === Q[i + 1][1]; }
    let n = 0; for (const t of T) if (f >= t + 5) n++; let y = B; const S1 = K - 210, S2 = K - 78;       // Kanten der beiden Stufen
    if (f >= AUF && f < OBEN) { const h = [[K - 330, 0], [K - 160, 84], [K - 60, 166], [K + 50, HK]]; let q = 0; for (let i = 0; i < 3; i++) if (x >= h[i][0]) { const u = Math.min((x - h[i][0]) / (h[i + 1][0] - h[i][0]), 1); q = mische(h[i][1], h[i + 1][1], u) + 46 * 4 * u * (1 - u); } if (x > K + 50) q = HK; y = B - q; } else if (f >= OBEN) y = B - HK;
    const weit = (x - X0) * 0.62, plan = steht && f < DA ? ["s" + n, 0] : f < DA ? ["g" + n, gangP(weit, z)] : null; let F, o, lehn = [0, 7, 15, 23][n];
    const bau = BAU.findIndex(t => f >= t && f < t + 11); let trag = null;
    if (plan) { const seit = T.findIndex(t => f >= t + 5 && f < t + 10); if (seit >= 0) { F = figur("rucksack", "ruckt", (f - T[seit] - 5) / 3); lehn = 6; } else F = figur("rucksack", ...plan); }
    else if (f < IDEE - 8) { [F] = haltung("rucksack", [[DA, "hoch"]], f); lehn = mische(23, 0, haus((f - DA) / 10)); } else if (f < IDEE) { F = figur("rucksack", "denkt", (f - IDEE + 8) / 2); lehn = 0; } else if (f < BAU[0]) { F = figur("rucksack", "idee", (f - IDEE) / 2); lehn = 0; }
    else if (f < AUF) { const t = bau >= 0 ? f - BAU[bau] : 11; lehn = 0; if (t < 3) F = figur("rucksack", "buecken", t * 1.4), o = orte("rucksack", "buecken", t * 1.4); else if (t < 7) F = figur("rucksack", "traegt", t - 2), o = orte("rucksack", "traegt", t - 2); else F = figur("rucksack", "legt", (t - 7) * 1.1), o = orte("rucksack", "legt", (t - 7) * 1.1); trag = bau >= 0 && t >= 2 && t < 10 ? bau : null; }
    else if (f < OBEN) { F = figur("rucksack", "steigt", gangP((x - K) * 0.7, z)); lehn = 0; } else { F = figur("rucksack", "oben", (f - OBEN - 2) / 2); lehn = 0; }
    // der Rucksack: er beult mit jedem Stein aus; beim Bauen steht er offen am Boden
    const raus = f < BAU[0] ? 0 : BAU.filter(t => f >= t + 2).length, voll = n - raus, g = [0.62, 0.86, 1.1, 1.36][Math.max(voll, 0)] + (n > 0 && f < DA ? 0.12 * feder(f, T[n - 1] + 5, 0.8, 5) : 0), beule = q => q < voll;
    const sack = `<path d="M-52,60C-78,50 ${-70 - voll * 6},-30 -52,-54C-30,-76 34,-74 46,-50C58,-20 60,46 44,60Z" fill="${WEISS}"${linie(7)}/>${strich("M-56,-24C-20,-6 20,-8 52,-22", 5)}${rechteck(-26, 4, 48, 34, `url(#${this.id})`, 5)}${voll > 0 ? strich("M-60,-2q-10,14 2,28", 5) : ""}${voll > 1 ? strich("M-20,-52q18,-14 34,0", 5) : ""}`;
    const amRuecken = f < IDEE + 6, breit = 34 + 46 * g;
    const s0 = amRuecken ? `<g transform="rotate(${r1(lehn)} 0 -80)"><g transform="${lage(-breit + 8, -150)} scale(${g.toFixed(3)})">${sack}</g></g>` : "", gurt = amRuecken ? `<g transform="rotate(${r1(lehn)} 0 -80)">${strich("M-34,-186C2,-200 26,-176 20,-140C14,-112 -10,-104 -34,-108", 8)}</g>` : "";
    schiebe(this.a, x, y); setze(this.a, s0 + F + gurt); let v = "", st = ""; const rx = K - 520;
    if (!amRuecken && f < 400) { const u = weg(f, IDEE + 6, 8); st += `<g transform="${lage(mische(K - 420, rx, u), mische(B - 160, B - 60 * g - 4, u))} scale(${g.toFixed(3)})">${sack}</g>`; }
    // die Steine: aus der Rutsche in den Rucksack
    T.forEach((t, i) => { const u = (f - t + 4) / 9; if (u > 0 && u < 1) v += this.stein(i, mische(St[i] - 100, St[i] - 60 - 84, u), 440 + (B - 250 - 440) * u * u, 0.8 + 0.1 * i, 200 * u); });
    // und wieder heraus: zwei unten, einer darauf wird zur Stufe
    const platz = [[K - 58, B - 44, 1.18, 0], [K - 172, B - 40, 1.08, 0], [K - 56, B - 124, 1.05, 180]]; BAU.forEach((t, i) => { if (f >= t + 10) st += this.stein(i, platz[i][0], platz[i][1], platz[i][2], platz[i][3]); else if (f >= t + 2) { const q = f - t, w = q < 7 ? 0 : (q - 7) / 3, hx = x + (o[0] + o[2]) / 2 + 0, hy = y + Math.max(o[1], o[3]) - 22, zx = w > 0 ? mische(hx, platz[i][0], w) : hx, zy = w > 0 ? mische(hy, platz[i][1], w * w) : hy; v += this.stein(i, zx, zy, mische(0.86, platz[i][2], w), platz[i][3] * w); } });
    BAU.forEach((t, i) => { v += staub(f, t + 10, platz[i][0], B, 60, 5, 18); }); if (f >= IDEE && f < IDEE + 12) v += strahlen(x + 6, y - 330, 20, 30, 5, 200, 340, 8);
    setze(this.stufe, st); setze(this.vorn, v);
    // Fahne neben der Hütte, grün, wenn das Ziel erreicht ist
    const fx = K + 330, fy = B - HK, w1 = 10 * Math.sin(f * 0.22), w2 = 10 * Math.sin(f * 0.22 - 1.4); setze(this.fahne, `<path d="M${fx},${fy}V${fy - 300}"${linie(12)}/><path d="M${fx},${fy - 296}Q${fx + 50},${r1(fy - 296 + w1)} ${fx + 130},${r1(fy - 280 + w2)}V${r1(fy - 210 + w2)}Q${fx + 50},${r1(fy - 216 + w1)} ${fx},${fy - 206}Z" fill="${f >= OBEN ? GRUEN : WEISS}"${linie(7)}/>`);
    // Kamera
    const m = f < DA ? x + 360 : f < AUF ? mische(x + 360, K - 40, weich(f, DA, 20)) : mische(K - 40, K + 190, weich(f, AUF, 30)), h = 130 * weich(f, AUF, 28); this.w.setAttribute("transform", `translate(${r1(960 - m)} ${r1(h)})`); this.fern.setAttribute("transform", `translate(${r1(120 - m * 0.18)} ${r1(h * 0.4)})`);
  }
};

/* ---- 456 Zwei Regentropfen ------------------------------------------------- */
const p48Tropfen = {
  n: 264,
  baue(svg) {
    const id = this.id = "p48j-r", X = this.X = 590, Y = this.Y = 70, B = this.B = 1250, Hh = this.Hh = 800;
    // draußen steht ein Haus; davor die beschlagene Scheibe, frei nur dort, wo Tropfen liefen
    let g = `<rect x="${X}" y="${Y}" width="${B}" height="${Hh}" fill="${PAPIER}"/>`; { const b = 124, x = 1148, h = 372; g += rechteck(x, Y + Hh - h, b, h, WEISS, 6) + vieleck([[x - 10, Y + Hh - h], [x + b / 2, Y + Hh - h - 52], [x + b + 10, Y + Hh - h]], WEISS, 6); for (let r = 0; r < Math.floor(h / 78); r++) for (let c = 0; c < 2; c++) g += rechteck(x + 20 + c * 42, Y + Hh - h + 24 + r * 70, 26, 34, WEISS, 5); }
    svg.innerHTML = `<defs>${RASTER(id)}<mask id="p48j-m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><g></g></mask><clipPath id="p48j-s"><rect x="${X}" y="${Y}" width="${B}" height="${Hh}"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>` +
      `<g>${strich("M0,240H520M0,720H520", 0)}</g><g clip-path="url(#p48j-s)">${g}<rect x="${X}" y="${Y}" width="${B}" height="${Hh}" fill="url(#${id})" mask="url(#p48j-m)"/><g></g></g><g></g><g></g><g></g>`;
    this.spur = svg.querySelector("mask g"); const q = svg.querySelectorAll("svg > g"); this.tropfen = q[1].lastElementChild; [, , this.rahmen, this.a, this.vorn] = q;
    this.rahmen.innerHTML = `<path d="M${X - 46},${Y - 46}H${X + B + 46}V${Y + Hh + 20}H${X - 46}ZM${X},${Y}V${Y + Hh}H${X + B}V${Y}Z" fill="${WEISS}" fill-rule="evenodd"${linie(8)}/>`;
    this.vorn.innerHTML = rechteck(-20, Y + Hh, 1980, 44, WEISS, 8) + `<rect x="-20" y="${Y + Hh + 44}" width="1980" height="200" fill="${WEISS}"${linie(6)}/>` + strich("M480,1002H1440V1090M480,1002V1090", 5) + `<path d="M486,800h34q30,4 24,30t-40,22" fill="none"${linie(7)}/>` + vieleck([[404, 780], [496, 780], [482, 872], [418, 872]], WEISS, 7);
  },
  zeige(f) {
    const { X, Y, B, Hh } = this, TREFF = 132, LOS = 142, UNTEN = 196, MX = 1210;
    // jeder für sich: kriechen, stocken, ausweichen
    const kriech = (t, k) => 0.9 * t + 26 * (Math.floor(t / 34) + haus((t % 34) / 12)) * 0.9 + 3 * Math.sin(t * 0.2 + k), yl = t => Y + 78 + kriech(t, 0) * 1.18, yr = t => Y + 46 + kriech(t + 14, 2) * 1.2, xl = t => mische(MX - 176, MX - 44, weich(t, 84, 46)) + 26 * Math.sin(t * 0.062), xr = t => mische(MX + 190, MX + 44, weich(t, 88, 42)) + 24 * Math.sin(t * 0.055 + 2);
    const YM = (yl(TREFF) + yr(TREFF)) / 2, ende = Y + Hh - 74, ut = anteil(f, LOS, UNTEN - LOS), ym = mische(YM, ende, ut * ut * (1.6 - 0.6 * ut)), xm = MX + 20 * Math.sin(ut * 7) * (1 - ut) * 1;
    const tr = (x, y, r, l = 1, b = 1, fill = WEISS) => `<g transform="${lage(x, y, ` scale(${(r * b).toFixed(2)} ${(r * l).toFixed(2)})`)}"><path d="M0,-1.75C0.22,-1.05 1,-0.62 1,0.1A1,1 0 0 1 -1,0.1C-1,-0.62 -0.22,-1.05 0,-1.75Z" fill="${fill}"/></g><path transform="${lage(x, y)}" d="M0,${r1(-1.75 * r * l)}C${r1(0.22 * r * b)},${r1(-1.05 * r * l)} ${r1(r * b)},${r1(-0.62 * r * l)} ${r1(r * b)},${r1(0.1 * r * l)}A${r1(r * b)},${r1(r * l)} 0 0 1 ${r1(-r * b)},${r1(0.1 * r * l)}C${r1(-r * b)},${r1(-0.62 * r * l)} ${r1(-0.22 * r * b)},${r1(-1.05 * r * l)} 0,${r1(-1.75 * r * l)}Z" fill="none"${linie(Math.max(4, r * 0.13))}/><path transform="${lage(x, y)}" d="M${r1(-0.55 * r * b)},${r1(0.12 * r * l)}A${r1(0.58 * r)},${r1(0.58 * r)} 0 0 0 ${r1(-0.12 * r * b)},${r1(0.62 * r * l)}" fill="none"${linie(Math.max(3, r * 0.1))} stroke-linecap="round"/>`;
    // andere Tropfen: sie hängen fest oder kommen kaum voran
    const andere = [[700, 190, 20, 0], [800, 420, 27, 0.35], [905, 250, 17, 0], [760, 660, 22, 0], [960, 560, 30, 0.45], [1440, 330, 24, 0], [1530, 200, 30, 0.4], [1620, 520, 21, 0], [1730, 300, 26, 0.3], [1500, 680, 18, 0], [1760, 700, 24, 0], [1070, 760, 16, 0], [1370, 600, 19, 0]]; let s = "", g = "";
    for (const [x, y, r, v] of andere) { const Yy = y + v * f; if (v) s += `<path d="M${x},${y - 130}V${r1(Yy)}" stroke="#000" stroke-width="${r * 1.5}" stroke-linecap="round" fill="none"/>`; s += `<circle cx="${x}" cy="${r1(Yy)}" r="${r}" fill="#000"/>`; g += tr(x, Yy, r); }
    const bahn = (fx, fy, bis, w) => { let d = ""; for (let t = 0; t <= bis; t += 3) d += `${t ? "L" : "M"}${r1(fx(t))},${r1(t ? fy(t) : Y - 20)}`; d += `L${r1(fx(bis))},${r1(fy(bis))}`; return `<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
    const bis = Math.min(f, TREFF); s += bahn(xl, yl, bis, 58) + bahn(xr, yr, bis, 54);
    if (f < TREFF) { const nah = weich(f, 108, 24), st = t => 1 + 0.12 * Math.sin(t * 0.37); g += tr(xl(f), yl(f), 45, st(f), 1 / st(f) + 0.1 * nah) + tr(xr(f), yr(f), 41, st(f + 14), 1 / st(f + 14) + 0.1 * nah); }
    else { // zusammen: erst ein Beben, dann die freie Fahrt
      const beb = feder(f, TREFF, 0.75, 7), v = ut > 0 && ut < 1 ? 0.5 * Math.min(ut * 4, 1) : 0, platt = f >= UNTEN ? 0.55 * Math.max(0, feder(f, UNTEN, 0.6, 6)) + 0.12 : 0; let d = `M${r1(MX)},${r1(YM)}`; for (let i = 1; i <= 20; i++) { const u = ut * i / 20; d += `L${r1(MX + 20 * Math.sin(u * 7) * (1 - u))},${r1(mische(YM, ende, u * u * (1.6 - 0.6 * u)))}`; }
      s += `<path d="${d}" fill="none" stroke="#000" stroke-width="${r1(196 * weg(f, TREFF, 8))}" stroke-linecap="round" stroke-linejoin="round"/>`; g += tr(xm, ym + 24 * platt, 74, 1 + v - platt - 0.22 * beb, 1 - v * 0.3 + platt * 0.6 + 0.26 * beb, GRUEN); if (f < TREFF + 12) g += strahlen(MX, YM - 10, 112 + 5 * (f - TREFF), 30, 12, 0, 360, 7);
      if (ut > 0.1 && ut < 1) g += strich(`M${r1(xm - 40)},${r1(ym - 190)}v-90M${r1(xm)},${r1(ym - 210)}v-120M${r1(xm + 40)},${r1(ym - 190)}v-90`, 6); }
    this.spur.innerHTML = s; setze(this.tropfen, g);
    // wer zusieht, folgt mit den Augen
    const blick = f < TREFF ? (yl(f) - 200) / 560 * 4 : ym / 900 * 4, zu = [40, 100].some(t => f >= t && f < t + 4); const A = f >= UNTEN + 6 ? figur("regen", "froh", (f - UNTEN - 6) / 2) : zu ? figur("regen", "zu") : figur("regen", f > 104 ? "gespannt" : "schaut", Math.min(Math.max(Math.round(blick), 0), 4)); schiebe(this.a, 270, 1130); setze(this.a, A);
  }
};

Object.assign(EFFEKTE, { p48Ballon, p48Puzzle, p48Eimer, p48Turm, p48Seite, p48Schuhe, p48Kaugummi, p48Bank, p48Rucksack, p48Tropfen });
}
