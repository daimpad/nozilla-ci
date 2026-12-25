/* Paket 30: Verkehr, Baustelle, Kunst. Zehn Entwürfe, Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
/* ---- Hilfen (in den Paketen 29 bis 31 gleich) ----------------------------
   SPUR["pNN-…"][name][i] liegt gepackt vor (bauhilfe.py, klein): hier wieder als SVG. */
const P = "p30-", fertig = new Map();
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
const zeig = (g, an) => { const d = an ? "" : "none"; if (g.style.display !== d) g.style.display = d; };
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

/* ---- 252 Schilderwald ---------------------------------------------------- */
/* Verkehrszeichen von vorn, Mitte (0, 0), etwa 100 breit; nur kantige Formen */
const zeichenbild = [
  () => vieleck([[0, -58], [58, 46], [-58, 46]], WEISS, 6) + `<path d="M0,-24V14M0,24V34"${linie(11)}/>`,
  () => rechteck(-50, -50, 100, 100, WEISS, 6) + strich("M-30,0H26M6,-22L28,0L6,22", 10),
  () => rechteck(-50, -50, 100, 100, WEISS, 6) + strich("M30,0H-26M-6,-22L-28,0L-6,22", 10),
  () => vieleck([[-24, -56], [24, -56], [56, -24], [56, 24], [24, 56], [-24, 56], [-56, 24], [-56, -24]], INK, 0) + `<path d="M-34,0H34" stroke="${WEISS}" stroke-width="20"/>`,
  () => vieleck([[0, -62], [62, 0], [0, 62], [-62, 0]], WEISS, 6) + strich("M0,34V-26M-20,-6L0,-28L20,-6", 9),
  () => vieleck([[0, 58], [58, -46], [-58, -46]], WEISS, 6) + vieleck([[0, 30], [32, -30], [-32, -30]], "none", 5),
  () => rechteck(-50, -50, 100, 100, WEISS, 6) + schrift("?", 0, 34, 104),
  () => vieleck([[-24, -56], [24, -56], [56, -24], [56, 24], [24, 56], [-24, 56], [-56, 24], [-56, -24]], WEISS, 6) + kreuz(0, 0, 50, 12),
  () => vieleck([[-62, -30], [34, -30], [66, 0], [34, 30], [-62, 30]], WEISS, 6) + strich("M-44,-8H26M-44,10H6", 6),
  () => rechteck(-50, -50, 100, 100, "url(#p30a-r)", 6) + strich("M0,34V4C0,-14 -26,-6 -26,-28M0,4C0,-14 26,-6 26,-28M-36,-20L-26,-32L-14,-20M14,-20L26,-32L36,-20", 7),
];
const p30Schilder = {
  n: 246,
  baue(svg) {
    const s = this.s = 3.1, A = 11, B = 7, id = "p30a-r"; let d = "", g = "";
    for (let i = 0; i < 46; i++) { const r = 0.3 + 10.4 * zufall(i), l = zufall(i + 60) < 0.5 ? 0.3 + 2 * zufall(i + 90) : 4.8 + 2 * zufall(i + 90), p = ipw(r, l, 0, s); d += `M${ecken([p])}l-5,-12m5,12l3,-15m-3,15l9,-10`; }
    for (let i = 0; i < 15; i++) d += `M${ecken([ipw(0.3 + i * 0.75, 3.5, 0, s)])}L${ecken([ipw(0.65 + i * 0.75, 3.5, 0, s)])}`;
    svg.innerHTML = grund(id, `<clipPath id="p30a-k"><rect x="-200" y="-600" width="400" height="604"/></clipPath><g transform="translate(812 312)">${kasten(0, 0, -12, A, B, 12, s, `url(#${id})`, PAPIER)}${flaeche([[0, 2.6], [A, 2.6], [A, 4.4], [0, 4.4]], s, WEISS, 3)}${strich(d, 3)}</g>`);
    const w = svg.lastElementChild; this.w = w;
    // Standorte: erst am Rand, dann immer näher an den Weg, zuletzt mitten darauf
    this.t = [];
    for (let i = 0; i < 66; i++) {
      const v = i / 66, r = 0.7 + ((i * 0.618) % 1) * 9.8, seite = i % 2 ? 1 : -1, l = v < 0.5 ? (seite > 0 ? mische(6.4, 4.8, v / 0.5) : mische(0.5, 2.2, v / 0.5)) + 0.5 * (zufall(i + 5) - 0.5) : 2.7 + 1.8 * zufall(i + 11);
      if (Math.hypot(r - 4.6, l - 3.5) < 0.6) continue;
      const e = neu(w, `<g></g>`), h = 38 + 40 * zufall(i + 20), g = 0.78 + 0.34 * zufall(i + 33);
      e.firstChild.innerHTML = `<path d="M0,0V${r1(-h * s)}"${linie(15)}/><path d="M0,-2V${r1(-h * s)}" stroke="${WEISS}" stroke-width="7"/><g transform="translate(0 ${r1(-h * s - 34 * g)}) scale(${g.toFixed(2)})">${zeichenbild[(i * 7 + 1) % 10]()}</g>`;
      e.setAttribute("clip-path", "url(#p30a-k)");
      const p = ipw(r, l, 0, s); schiebe(e, ...p); this.t.push({ hoch: h * s + 100 * g, e: e.firstChild, g: e, y: r + l, ab: 34 + 128 * Math.pow(v, 0.8), k: i });
    }
    // als letztes ein übergroßes Fragezeichen mitten auf dem Weg
    { const e = neu(w, `<g></g>`), r = 6.3, l = 4.3, h = 34; e.setAttribute("clip-path", "url(#p30a-k)"); e.firstChild.innerHTML = `<path d="M0,0V${-h * s}"${linie(24)}/><path d="M0,-2V${-h * s}" stroke="${WEISS}" stroke-width="13"/><g transform="translate(0 ${-h * s - 84}) scale(2.1)">${zeichenbild[6]()}</g>`; schiebe(e, ...ipw(r, l, 0, s)); this.t.push({ hoch: h * s + 210, e: e.firstChild, g: e, y: r + l, ab: 186, k: 70 }); }
    this.fig = neu(w, ""); this.t.push({ g: this.fig, y: 8.1 });
    this.t.sort((a, b) => a.y - b.y).forEach(o => w.append(o.g)); this.t = this.t.filter(o => o.e);
  },
  zeige(f) {
    const s = this.s, weit = Math.min(f * 0.075, 3.5), r = 1.1 + weit;
    for (const o of this.t) {
      const u = anteil(f, o.ab, 9), auf = u < 1 ? 1.06 * haus(u) : 1.06 - 0.06 * weg(f, o.ab + 9, 6), ab = weg(f, 226 + 6 * zufall(o.k + 3), 12), h = auf * (1 - ab);
      zeig(o.g, h > 0.01); if (h > 0.01) o.e.setAttribute("transform", `translate(0 ${r1((1 - h) * o.hoch)}) rotate(${r1(u > 0 && u < 1 ? 5 * Math.sin(u * 9) : 0)})`);
    }
    const heim = f >= 238;
    schiebe(this.fig, ...ipw(heim ? 1.1 : r, 3.5, 0, s));
    setze(this.fig, heim ? figur("wald", "steht") : weit < 3.5 ? figur("wald", "geht", gangB(weit)) : f < 116 ? figur("wald", Math.floor((f - 48) / 14) % 2 ? "links" : "rechts") : figur("wald", "ratlos", f < 230 ? (f - 116) / 2 : (238 - f) / 2));
  }
};

/* ---- 253 Kreisverkehr ---------------------------------------------------- */
const p30Kreis = {
  n: 264,
  baue(svg) {
    const s = this.s = 3.6, id = "p30b-r", M = this.M = 5, N = 10;
    const strasse = (r, l, a, b) => flaeche([[r, l], [r + a, l], [r + a, l + b], [r, l + b]], s, WEISS, 4);
    const ring = (q, fill, w) => `<g transform="${boden(M, M, 0, s)}"><circle r="${q}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/></g>`;
    let striche = ""; for (let i = 0; i < 18; i++) { const a = i * PI2 / 18; striche += `<path d="M${r1(255 * Math.cos(a)) / 100},${r1(255 * Math.sin(a)) / 100}A2.55,2.55 0 0 1 ${r1(255 * Math.cos(a + 0.17)) / 100},${r1(255 * Math.sin(a + 0.17)) / 100}" fill="none" stroke="${INK}" stroke-width=".05"/>`; }
    svg.innerHTML = grund(id, `<g transform="translate(960 118)">${kasten(0, 0, -12, N, N, 12, s, `url(#${id})`, PAPIER)}${strasse(0, 4.2, N, 1.6)}${strasse(4.2, 0, 1.6, N)}${ring(3.5, WEISS, 0.05)}
      ${flaeche([[0, 4.24], [2.6, 4.24], [2.6, 5.76], [0, 5.76]], s, WEISS, 0)}${flaeche([[7.4, 4.24], [N, 4.24], [N, 5.76], [7.4, 5.76]], s, WEISS, 0)}${flaeche([[4.24, 0], [5.76, 0], [5.76, 2.6], [4.24, 2.6]], s, WEISS, 0)}${flaeche([[4.24, 7.4], [5.76, 7.4], [5.76, N], [4.24, N]], s, WEISS, 0)}
      <g transform="${boden(M, M, 0, s)}">${striche}</g>${ring(1.55, "url(#" + id + ")", 0.05)}${ring(1.4, PAPIER, 0.035)}</g>`);
    const w = svg.lastElementChild;
    this.hinten = neu(w, ""); let gras = ""; for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.75 + 0.35 * zufall(i), p = ipw(M + q * Math.cos(a), M + q * Math.sin(a), 0, s); gras += `M${ecken([p])}l-6,-15m6,15l3,-19m-3,19l11,-13`; }
    neu(w, strich(gras, 3.5) + kasten(M - 0.45, M - 0.45, 0, 0.9, 0.9, 12, s, `url(#${id})`)); this.vorn = neu(w, "");
    // Schilder an den Ausfahrten; das Ziel liegt vorn rechts
    this.pf = [[2.0, 3.6], [6.5, 1.7], [3.3, 8.0]];
    const schild = (r, l, k) => `<g transform="${ort(r, l, 0, s)}"><path d="M0,0V-150"${linie(13)}/><path d="M0,-2V-150" stroke="${WEISS}" stroke-width="6"/><g transform="translate(0 -178) scale(.82)">${zeichenbild[k]().replaceAll("p30a-r", id)}</g></g>`;
    this.hinten.before(...[...neu(w, schild(2.0, 3.6, 6) + schild(6.4, 1.6, 7)).children]);
    neu(w, stelle("postfach", id, 9.3, 6.3, 0, s, 3.4)); neu(w, schild(3.4, 8.4, 2));
    this.fig = neu(w, "");
  },
  zeige(f) {
    const s = this.s, M = this.M, T = 132, U = f / T, k = Math.floor(U), a0 = U * PI2;
    // An jeder Ausfahrt zögert der Brief, schert ein Stück aus und fährt doch weiter
    const v = U * 4, i = Math.floor(v), q = v - i, zoegern = Math.sin(PI2 * q) * 0.10, a = -(v + zoegern * 1.2) * Math.PI / 2 + 0.35, aus = Math.pow(Math.max(Math.cos((v - 0.62) * PI2), 0), 5) * 0.62, r = 2.52 + aus;
    const x = M + r * Math.cos(a), y = M + r * Math.sin(a), h = a - Math.PI / 2, hop = 2 * Math.abs(Math.sin(f * 0.9)), c = Math.cos(h), n = Math.sin(h), BL = 0.95, BB = 0.62, welt = (u, w) => [x + u * c - w * n, y + u * n + w * c];
    // Räder, Boden, Umschlag mit Lasche; ein Blinker geht an, wenn er abbiegen will
    const rad = [[-0.55, -BB], [0.55, -BB], [-0.55, BB], [0.55, BB]].map(([u, w]) => { const p = ipw(...welt(u, w), 4, s); return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="14"/><circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="5" fill="${WEISS}"/>`; }).join("");
    let g = rad; const eck = [[-BL, -BB], [BL, -BB], [BL, BB], [-BL, BB]].map(e => welt(...e));
    eck.forEach((e, j) => { const o = eck[(j + 1) % 4]; if ((o[1] - e[1]) - (o[0] - e[0]) > 0) g += flaeche([[...e, 6 + hop], [...o, 6 + hop], [...o, 14 + hop], [...e, 14 + hop]], s, "url(#p30b-r)", 4); });
    g += `<g transform="${boden(x, y, 14 + hop, s)} rotate(${r1(h * 180 / Math.PI)})"><path d="M-.95,-.62H.95V.62H-.95Z" fill="${WEISS}" stroke="${INK}" stroke-width=".05" stroke-linejoin="round"/><path d="M-.95,-.62L0,.14L.95,-.62M-.95,.62L-.22,-.04M.95,.62L.22,-.04" fill="none" stroke="${INK}" stroke-width=".05"/>${aus > 0.12 && Math.floor(f / 6) % 2 ? `<path d="M.62,-.88h.28v.2h-.28Z"/>` : ""}</g>`;
    if (aus > 0.16) { const p = ipw(x, y, 14, s); g += `<g transform="translate(${r1(p[0] + 20)} ${r1(p[1] - 34)})">${blase(56, -76, 50, 44)}${schrift("?", 56, -52, 72)}</g>`; }
    const hinten = x + y < 2 * M; setze(this.hinten, hinten ? g : ""); setze(this.vorn, hinten ? "" : g);
    // Wer am Postfach wartet, winkt, solange der Brief naht, und lässt dann die Arme hängen
    schiebe(this.fig, ...ipw(9.0, 3.0, 0, s));
    const phase = ((v + 0.2) % 4 + 4) % 4, F = phase > 2.6 ? ["w", (phase - 2.6) * T / 4] : phase < 0.5 ? ["w", 99] : phase < 1.7 ? ["e", (phase - 0.5) * T / 4] : ["n", 0];
    setze(this.fig, F[0] === "w" ? (F[1] < 10 ? figur("kreis", "winkt", F[1] / 2) : figur("kreis", "wieder", [0, 1, 2, 1][Math.floor(f / 4) % 4])) : F[0] === "e" ? figur("kreis", "enttaeuscht", F[1] < 28 ? F[1] / 2 : (39 - F[1]) / 2) : figur("kreis", "wartet"));
  }
};

/* ---- 254 Abrissbirne ----------------------------------------------------- */
const p30Birne = {
  n: 240,
  baue(svg) {
    const X = this.X = 960, Y = this.Y = 470, id = "p30c-r"; let d = "";
    for (let j = 0; j < 13; j++) { const y = 154 + j * 58; d += `M330,${y}H1590`; for (let i = 0; i < 13; i++) { const x = 330 + i * 116 - (j % 2) * 58; if (x > 332 && x < 1588) d += `M${x},${y}v58`; } }
    svg.innerHTML = grund(id, `<g><rect x="330" y="154" width="1260" height="754" fill="${WEISS}"/>${strich(d, 3.2)}${rechteck(330, 154, 1260, 754, "none", 7)}${rechteck(296, 110, 1328, 44, "url(#" + id + ")", 7)}<path d="M120,908H1800"${linie(7)}/></g>
      <defs><clipPath id="p30c-l"><path/></clipPath></defs><g clip-path="url(#p30c-l)"><rect x="560" y="200" width="800" height="600" fill="${PAPIER}"/><path d="M560,640H1360"${linie(4)}/><g></g></g><g></g><g></g><g></g><g></g>`);
    this.clip = svg.querySelector("clipPath path"); const g = svg.querySelectorAll("svg > g"); this.wand = g[0]; this.fig = g[1].querySelector("g"); [, , this.rand, this.rahm, this.steine, this.kugel] = g;
    // gezackter Rand des Lochs: folgt den Fugen
    this.zacken = []; const N = 26; for (let i = 0; i < N; i++) { const a = i * PI2 / N, q = i % 2 ? 0.86 + 0.1 * zufall(i) : 1.06 + 0.16 * zufall(i); this.zacken.push([X + 236 * q * Math.cos(a), Y + 206 * q * Math.sin(a)]); }
    this.zug = []; for (let i = 0; i < 24; i++) { const a = zufall(i) * PI2, q = Math.sqrt(zufall(i + 30)); this.zug.push({ x: X + 200 * q * Math.cos(a), y: Y + 170 * q * Math.sin(a), vx: 26 * (zufall(i + 60) - 0.5) + 9 * Math.cos(a), vy: -13 - 15 * zufall(i + 80), dreh: (zufall(i + 7) - 0.5) * 30, ziel: 872 + 84 * zufall(i + 90) }); }
  },
  zeige(f) {
    const X = this.X, Y = this.Y, TR = 62, t = f - TR, offen = t >= 0;
    // Pendel: weit ausholen, treffen, zurückprallen, nach oben aus dem Bild
    let w; if (f < 40) w = mische(24, 46, haus(f / 40)); else if (f < TR) { const u = (f - 40) / 22; w = 46 * Math.cos(u * Math.PI / 2); } else w = 40 * Math.sin(Math.min(t / 20, 1) * Math.PI / 2);
    if (t > 20) w = mische(40, 20, haus((t - 20) / 26));
    const hoch = -1200 * weg(f, 96, 40), L = 1080, a = w * Math.PI / 180, px = X, py = Y - L + hoch, x = px + L * Math.sin(a), y = py + L * Math.cos(a), tief = f >= TR && f < TR + 6 ? 0.9 : 1;
    let kette = ""; const n = 30; for (let i = 0; i < n; i++) { const v = i / n, cx = mische(px, x, v), cy = mische(py, y - 0, v); if (cy > -40 && v < 0.89) kette += `<g transform="translate(${r1(cx)} ${r1(cy)}) rotate(${r1(-w)})">${i % 2 ? `<path d="M0,-4V40"${linie(9)}/>` : `<path d="M-10,0H10V32H-10Z" fill="none"${linie(7)}/>`}</g>`; }
    zeig(this.kugel, f < 140 || f > 230); const herein = f > 230 ? -900 * (1 - weg(f, 230, 9)) : 0;
    const beb = t >= 0 && t < 18 ? 7 * (1 - t / 18) * Math.sin(t * 2.4) : 0;
    setze(this.kugel, `<g transform="translate(0 ${r1(f > 230 ? herein - hoch : 0)})">${kette}<g transform="translate(${r1(x)} ${r1(y)}) scale(${tief})"><g transform="rotate(${r1(-w)})">${rechteck(-26, -148, 52, 40, WEISS, 6)}</g><circle r="116" fill="url(#p30c-r)"${linie(8)}/><path d="M-74,-34A82,82 0 0 1 -20,-78"${linie(9)} fill="none" stroke-linecap="round"/></g></g>`);
    this.wand.setAttribute("transform", `translate(${r1(beb)} 0)`);
    // Loch: erst gezackt, dann rückt es sich zum Fenster zurecht
    const auf = weg(f, TR, 5), fenster = weg(f, 104, 14), zu = weg(f, 226, 10), FB = 236, FH = 190, ecke = [];
    this.zacken.forEach(([zx, zy], i) => { const aa = i * PI2 / 26, c = Math.cos(aa), s = Math.sin(aa), k = Math.min(FB / Math.max(Math.abs(c), 1e-6), FH / Math.max(Math.abs(s), 1e-6)), z = mische(1, 0, zu); ecke.push([X + mische(zx - X, c * k, fenster) * auf * z, Y + mische(zy - Y, s * k, fenster) * auf * z]); });
    const rechtw = fenster >= 1 && zu <= 0, d = !offen || zu >= 1 ? "M0,0" : rechtw ? `M${X - FB},${Y - FH}H${X + FB}V${Y + FH}H${X - FB}Z` : "M" + ecken(ecke) + "Z";
    this.clip.setAttribute("d", d); setze(this.rand, d === "M0,0" ? "" : `<path d="${d}" fill="none"${linie(7)}/>`);
    // Fensterrahmen, Flügel klappen auf, Fensterbrett mit Pflanze
    const r = weg(f, 110, 10), fl = weg(f, 126, 16), z = 1 - zu; let g = "";
    if (r > 0 && z > 0.05) {
      const b = FB, h = FH, br = b * Math.max(Math.cos(fl * 1.9), -0.62), fluegel = q => { const x0 = X + q * -b, x1 = x0 + q * br, sch = 40 * Math.sin(fl * 1.9); return vieleck([[x0, Y - h], [x1, Y - h - sch * 0.4], [x1, Y + h + sch], [x0, Y + h]], fl > 0.45 ? WEISS : "none", 7) + strich(`M${r1((x0 + x1) / 2)},${r1(Y - h - sch * 0.2)}V${r1(Y + h + sch * 0.5)}M${x0},${Y}L${r1(x1)},${r1(Y + sch * 0.3)}`, 5); };
      g = `<g transform="translate(${X} ${Y}) scale(${(r * z).toFixed(3)}) translate(${-X} ${-Y})">${fluegel(1)}${fluegel(-1)}${rechteck(X - b - 14, Y - h - 14, 2 * b + 28, 2 * h + 28, "none", 9)}${rechteck(X - b - 40, Y + h + 10, 2 * b + 80, 26, WEISS, 7)}</g>`;
    }
    setze(this.rahm, g);
    schiebe(this.fig, X, Y + 680 - 260 * weg(f, 114, 12) - 116 * weg(f, 132, 14) + 330 * weg(f, 214, 10)); setze(this.fig, f < 154 ? figur("birne", "staunt") : f < 166 ? figur("birne", "winkt", (f - 154) / 2) : figur("birne", "wieder", [0, 1, 2, 1][Math.floor(f / 4) % 4]));
    // Steine fliegen und bleiben vor der Mauer liegen
    let q = ""; if (offen) for (const o of this.zug) { const T = o.vy, zeit = (-T + Math.sqrt(T * T + 2 * 1.5 * (o.ziel - o.y))) / 1.5, u = Math.min(t, zeit), vx = (Math.min(Math.max(o.x + o.vx * zeit, 230), 1690) - o.x) / zeit, weg2 = weg(f, 224, 10); if (weg2 < 1) q += `<g transform="translate(${r1(o.x + vx * u)} ${r1(o.y + T * u + 0.75 * u * u)}) rotate(${r1(u < zeit ? o.dreh * u : Math.round(o.dreh * zeit / 180) * 180 + 6 * (o.dreh > 0 ? 1 : -1))}) scale(${(1 - weg2).toFixed(2)})">${rechteck(-48, -25, 96, 50, o.dreh > 5 ? "url(#p30c-r)" : WEISS, 5)}</g>`; }
    if (t >= 0 && t < 9) for (let i = 0; i < 10; i++) { const aa = i * PI2 / 10 + 0.3, r0 = 250 + t * 14; q += `<path d="M${r1(X + r0 * Math.cos(aa))},${r1(Y + r0 * 0.86 * Math.sin(aa))}L${r1(X + (r0 + 70) * Math.cos(aa))},${r1(Y + (r0 + 70) * 0.86 * Math.sin(aa))}"${linie(9)}/>`; }
    setze(this.steine, q);
  }
};

/* ---- 255 Kran setzt um --------------------------------------------------- */
const p30Kran = {
  n: 270,
  baue(svg) {
    const s = this.s = 3, id = "p30d-r", A = 3.4, Hz = this.Hz = 56;
    svg.innerHTML = grund(id, `<g transform="translate(0 0)"></g>`);
    const w = svg.lastElementChild, zimmer = n => `${raum(id, A, A, Hz, s, true)}${inhalt("zimmer-" + n, id)}`;
    this.P = [[510, 655], [1410, 655]]; this.oben = Hz * s + 12 * s;
    const plan = ([x, y]) => `<g transform="translate(${x} ${y})">${kasten(-0.9, -0.9, -20, A + 1.8, A + 1.8, 8, s, `url(#${id})`, PAPIER)}</g>`;
    neu(w, plan(this.P[0]) + plan(this.P[1]));
    neu(w, `<g transform="translate(${this.P[0]})">${zimmer("b")}</g>`); neu(w, `<g transform="translate(${this.P[1]})">${zimmer("c")}</g>`);
    this.z = neu(w, `<g>${zimmer("a")}<g></g></g><g></g>`); this.fig = this.z.firstChild.lastElementChild; this.seil = this.z.lastElementChild;
    schiebe(this.fig, ...ipw(2.5, 2.6, 0, s));
    this.staub = neu(w, "");
    const o = [ipw(-0.12, A, Hz, s), ipw(-0.12, -0.12, Hz, s), ipw(A, -0.12, Hz, s)]; this.o = o;
  },
  zeige(f) {
    const s = this.s, [a, b] = this.P, hebt = weg(f, 62, 34), quer = weg(f, 98, 56), senkt = weg(f, 156, 32), hub = 125 * (hebt - senkt);
    const y0 = a[1] - this.oben, ruck = f >= 188 && f < 200 ? 5 * Math.sin((f - 188) * 1.6) * (1 - (f - 188) / 12) : 0;
    const x = mische(a[0], b[0], quer), y = y0 - hub + ruck, v = f >= 96 && f < 190 ? -5 * Math.cos((f - 98) / 56 * Math.PI) * (f < 154 ? 1 : Math.max(1 - (f - 154) / 34, 0)) * Math.min((f - 96) / 6, 1) : 0;
    this.z.setAttribute("transform", `translate(${r1(x)} ${r1(y)}) rotate(${r1(v)} 0 -420)`);
    // Haken kommt herab, drei Ketten spannen sich, am Ende fährt er wieder hinauf
    const ab = weg(f, 14, 30) - weg(f, 206, 26), an = weg(f, 44, 10) - weg(f, 196, 8), hx = 0, hy = -282 - 800 * (1 - ab);
    let g = "";
    if (an > 0) for (const p of this.o) g += `<path d="M${hx},${r1(hy + 40)}L${ecken([[mische(hx, p[0], an), mische(hy + 40, p[1], an)]])}"${linie(7)}/>`;
    g += `<path d="M-13,-2000V${r1(hy - 70)}M13,-2000V${r1(hy - 70)}"${linie(5)}/>${rechteck(-44, hy - 76, 88, 62, WEISS, 6)}<path d="M-28,${r1(hy - 60)}l22,30m8,-30l22,30"${linie(6)}/><path d="M0,${r1(hy - 14)}v22a22,22 0 1 1 -22,22" fill="none"${linie(13)}/>`;
    setze(this.seil, ab > 0.001 ? g : "");
    setze(this.fig, f < 62 ? figur("kran", "ruht") : f < 186 ? figur("kran", "wankt", f < 174 ? (f - 62) / 2 : (186 - f) / 2) : f < 194 ? figur("kran", "ruht") : figur("kran", "froh", f < 252 ? (f - 194) / 2 : (262 - f) / 2));
    // Staub beim Aufsetzen
    let q = ""; for (let i = 0; i < 12; i++) { const t = anteil(f, 187, 26); if (t > 0 && t < 1) { const seite = i % 2 ? 1 : -1, l = (i >> 1) / 6; const p = seite > 0 ? ipw(3.6, 3.6 * l, 0, s) : ipw(3.6 * l, 3.6, 0, s); q += `<g transform="translate(${r1(b[0] + p[0] + seite * 70 * haus(t))} ${r1(y0 + p[1] - 10 + 26 * t)})">${wolke(28 * Math.sin(Math.PI * Math.sqrt(t)), i)}</g>`; } }
    setze(this.staub, q);
  }
};

/* ---- 256 Weiche ---------------------------------------------------------- */
const p30Weiche = {
  n: 212,
  baue(svg) {
    const s = this.s = 3.2, id = "p30e-r";
    svg.innerHTML = grund(id, `<g transform="translate(860 330)"></g><g></g>`);
    const w = this.w = svg.children[2]; this.hand = svg.children[3];
    // Gleis: l als Funktion von r, gerade weiter oder hinüber auf das zweite Gleis
    this.quer = r => { const u = Math.min(Math.max((r - 3.2) / 5.2, 0), 1); return 4.2 - 5.2 * u * u * (3 - 2 * u); };
    const gleis = (g, von, bis) => { let sch = "", d = ["", ""]; for (let r = von; r <= bis; r += 0.62) { const l = g(r); sch += `<polygon points="${ecken([[r - 0.13, l - 1.15], [r + 0.13, l - 1.15], [r + 0.13, l + 1.15], [r - 0.13, l + 1.15]].map(p => ipw(p[0], p[1], 0, s)))}" fill="url(#${id})"${linie(2.5)}/>`; } for (let r = von; r <= bis + 0.01; r += 0.2) [-0.72, 0.72].forEach((q, i) => { d[i] += (d[i] ? "L" : "M") + ecken([ipw(r, g(r) + q, 3, s)]); }); return [sch, d.map(x => `<path d="${x}" fill="none"${linie(12)}/><path d="${x}" fill="none" stroke="${WEISS}" stroke-width="5"/>`).join("")]; };
    const a = gleis(() => 4.2, -16, 9.2), b = gleis(this.quer, 3.2, 17);
    neu(w, a[0] + b[0] + a[1] + b[1]);
    // geradeaus endet das Gleis am Prellbock, das andere führt weiter
    neu(w, kasten(9.4, 3.0, 0, 0.5, 2.4, 34, s, `url(#${id})`) + [0, 1, 2].map(i => flaeche([[9.9, 3.1 + i * 0.8, 6], [9.9, 3.5 + i * 0.8, 6], [9.9, 3.9 + i * 0.8, 28], [9.9, 3.5 + i * 0.8, 28]], s, INK, 0)).join(""));
    this.zunge = neu(w, ""); this.wagen = neu(w, ""); this.dampf = neu(w, "");
    const A = 5, B = 3, rad = (r, l) => `<g transform="${ort(r, l, 7, s)}"><circle class="rad" r="25" fill="${WEISS}"${linie(7)}/><path class="sp" d="M-22,0H22M0,-22V22"${linie(5)}/></g>`;
    this.wagen.innerHTML = `<g>${rad(1.0, B - 0.1)}${rad(3.9, B - 0.1)}</g><g transform="${ort(0, 0, 24, s)}">${kasten(0, 0, -12, A, B, 12, s, `url(#${id})`, PAPIER)}${inhalt("wagen", id)}</g>`;
    this.rad = [...this.wagen.querySelectorAll(".sp")];
    // Hebel
    this.H = ipw(3.4, 8.0, 0, s); neu(w, kasten(2.9, 7.6, 0, 1.0, 0.8, 10, s, `url(#${id})`)); this.hebel = neu(w, "");
    this.O = [860, 330];
  },
  zeige(f) {
    const s = this.s, um = weg(f, 56, 12) - weg(f, 200, 9), l0 = 2.7;
    // Fahrt: heran, über die Weiche, hinüber und hinaus; danach kommt der Wagen neu
    const r = -13.5 + f * 0.135, m = r + 2.5, l = f < 40 ? 4.2 : this.quer(m), ruettel = m > 3 && m < 8.6 ? 1.6 * Math.sin(f * 1.9) : 0.6 * Math.sin(f * 1.3);
    const p = ipw(r, l - 1.5, 0, s), neig = m > 3.2 && m < 8.4 ? -2.2 * Math.sin((m - 3.2) / 5.2 * PI2) : 0;
    this.wagen.setAttribute("transform", `translate(${r1(p[0])} ${r1(p[1] + ruettel)}) rotate(${r1(neig)})`);
    this.rad.forEach(e => e.setAttribute("transform", `rotate(${r1(f * 0.135 * 24 * s * 1.12 / 25 * 180 / Math.PI)})`));
    // Weichenzunge
    const e = q => { let d = ""; for (let i = 0; i <= 10; i++) { const rr = 3.0 + i * 0.22, g = mische(4.2, this.quer(rr + 0.3) - 0.1, um); d += (d ? "L" : "M") + ecken([ipw(rr, g + q, 4, s)]); } return `<path d="${d}" fill="none"${linie(17)}/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="7"/>`; };
    setze(this.zunge, e(-0.72) + e(0.72));
    // Hebel, Griff grün, dazu die Hand
    const w = mische(-34, 34, um), a = w * Math.PI / 180, H = this.H, gx = H[0] + 210 * Math.sin(a), gy = H[1] - 22 - 210 * Math.cos(a);
    setze(this.hebel, `<path d="M${r1(H[0])},${r1(H[1] - 26)}L${r1(gx)},${r1(gy)}"${linie(24)}/><path d="M${r1(H[0])},${r1(H[1] - 26)}L${r1(gx)},${r1(gy)}" stroke="${WEISS}" stroke-width="12"/><g transform="translate(${r1(gx)} ${r1(gy)}) rotate(${r1(w)})">${rechteck(-24, -56, 48, 74, GRUEN, 6)}</g>`);
    const da = weg(f, 26, 24) - weg(f, 74, 22), hx = this.O[0] + gx, hy = this.O[1] + gy - 18;
    setze(this.hand, da > 0.005 ? (([x, y]) => glied([[x + 26, y + 6], [x - 190, y + 150], [x - 900, y + 420]], 84) + [0, 1, 2].map(i => glied([[x - 42, y - 30 + i * 32], [x + 30, y - 34 + i * 32]], 30)).join(""))([hx - 900 * (1 - da), hy + 420 * (1 - da)]) : "");
  }
};

/* ---- 257 Umleitung ------------------------------------------------------- */
const p30Umleitung = {
  n: 336,
  baue(svg) {
    const s = this.s = 3, id = "p30f-r", w0 = 1.0;
    // Wegpunkte auf den Bodenachsen; der letzte ist der erste
    const Q = this.Q = [[1.0, 1.5], [3.0, 1.5], [3.0, 3.4], [11.6, 3.4], [11.6, 5.4], [4.8, 5.4], [4.8, 7.4], [1.0, 7.4], [1.0, 1.5]];
    let g = ""; const stueck = (a, b, fill, rand) => { const r0 = Math.min(a[0], b[0]) - w0 / 2, r1_ = Math.max(a[0], b[0]) + w0 / 2, l0 = Math.min(a[1], b[1]) - w0 / 2, l1 = Math.max(a[1], b[1]) + w0 / 2, q = rand; return flaeche([[r0 - q, l0 - q], [r1_ + q, l0 - q], [r1_ + q, l1 + q], [r0 - q, l1 + q]], s, fill, 0); };
    const alle = [...Q.slice(1).map((b, i) => [Q[i], b]), [[3, 1.5], [10.4, 1.5]]];
    g = alle.map(([a, b]) => stueck(a, b, INK, 0.045)).join("") + alle.map(([a, b]) => stueck(a, b, WEISS, 0)).join("");
    svg.innerHTML = grund(id, `<g transform="translate(785 214)">${kasten(0, 0, -12, 14, 8.4, 12, s, `url(#${id})`, PAPIER)}${g}</g>`);
    const w = svg.lastElementChild; this.spur = neu(w, `<path fill="none"${linie(6)} stroke-dasharray="13 12"/>`).firstChild;
    // das Ziel, wenige Schritte hinter der Sperre
    this.schicht = neu(w, ""); this.o = [];
    const dazu = (r, l, svg_) => { const e = neu(this.schicht, svg_); this.o.push([r + l, e]); return e; };
    dazu(11.5, 1.2, stelle("ziel", id, 10.5, -0.55, 0, s * 0.62, s * 0.62).replace(/transform="[^"]*"/, `transform="${ort(10.6, 0.0, 0, s)}"`));
    this.sperre = dazu(4.4, 2.0, "");
    // Wegweiser an jeder Biegung: Pfeil auf einer Tafel, die auf dem Boden steht
    this.pfeile = [[2.05, 0.55, 1], [3.95, 4.3, 2], [12.6, 2.6, 3], [12.5, 6.3, 4], [3.8, 4.55 + 0.0, 5], [5.7, 8.0, 6], [0.35, 6.4, 7]].map(([r, l, k]) => { const a = Q[k], b = Q[k + 1], p = ipw(a[0], a[1], 0, s), q = ipw(b[0], b[1], 0, s), wi = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; const e = dazu(r, l, `<g transform="${ort(r, l, 0, s)}"><g><path d="M0,0V-70"${linie(12)}/><path d="M0,-2V-70" stroke="${WEISS}" stroke-width="5"/><g transform="translate(0 -96)">${rechteck(-40, -30, 80, 60, WEISS, 5)}<g transform="rotate(${r1(wi)})"><path d="M-26,0H20M4,-15L22,0L4,15"${linie(8)} fill="none"/></g></g></g></g>`); return { e: e.firstChild.firstChild, k }; });
    this.fig = neu(this.schicht, ""); this.fr = [0, this.fig]; this.o.push(this.fr);
    this.L = [0]; Q.slice(1).forEach((b, i) => this.L.push(this.L[i] + Math.abs(b[0] - Q[i][0]) + Math.abs(b[1] - Q[i][1])));
  },
  zeige(f) {
    const s = this.s, Q = this.Q, L = this.L, ganzL = L[8], A = 62;
    // erst geradeaus bis vor die Sperre, dann die ganze Umleitung
    const l = f < A ? L[1] * anteil(f, 8, 34) : L[1] + (ganzL - L[1]) * anteil(f, A, 226); let i = 0; while (i < 7 && L[i + 1] < l) i++;
    const u = (l - L[i]) / (L[i + 1] - L[i]), a = Q[i], b = Q[i + 1], r = mische(a[0], b[0], u), q = mische(a[1], b[1], u), steht = f < 8 || (f >= 42 && f < A) || f >= A + 226;
    const th = b[0] > a[0] ? 45 : b[0] < a[0] ? 225 : b[1] > a[1] ? 315 : 135;
    schiebe(this.fig, ...ipw(r, q, 0, s)); setze(this.fig, f >= 298 && f < 330 ? figur("weg", "zuckt", f < 320 ? (f - 298) / 2 : (329 - f) / 2) : steht ? figur("weg", "steht") : figur("weg", "g" + th, ganz(f * 0.62, 12)));
    // Sperre: fällt von oben auf den geraden Weg
    const z = 420 * Math.pow(1 - anteil(f, 26, 12), 2) + (f >= 38 && f < 46 ? 6 * Math.sin((f - 38) / 8 * Math.PI) : 0), weg_ = f >= 330, S = (r_, l_, z_) => ipw(r_, l_, z_, s);
    if (f < 26 || weg_) setze(this.sperre, ""); else {
      let g = [0.85, 2.15].map(m => `<path d="M${ecken([S(4.2, m, 0)])}L${ecken([S(4.4, m, 30)])}L${ecken([S(4.6, m, 0)])}"${linie(8)} fill="none"/>`).join("") + flaeche([[4.4, 0.7, 20], [4.4, 2.3, 20], [4.4, 2.3, 36], [4.4, 0.7, 36]], s, WEISS, 6);
      for (let j = 0; j < 3; j++) g += flaeche([[4.4, 0.8 + j * 0.52, 20], [4.4, 1.06 + j * 0.52, 20], [4.4, 1.28 + j * 0.52, 36], [4.4, 1.02 + j * 0.52, 36]], s, INK, 0);
      setze(this.sperre, `<g transform="translate(0 ${r1(-z)})">${g}</g>`);
    }
    // Pfeile springen auf, kurz bevor die Figur sie braucht
    for (const p of this.pfeile) { const ab = p.k === 1 ? 46 : A + (L[p.k] - L[1]) / (ganzL - L[1]) * 226 - 26, h = f >= 330 ? 0 : weg(f, ab, 9) * (1 + 0.14 * Math.sin(Math.PI * anteil(f, ab + 4, 10))); zeig(p.e, h > 0.01); p.e.setAttribute("transform", `scale(1 ${Math.max(h, 0.01).toFixed(3)})`); }
    // Spur der Schritte
    let d = ""; if (l > 0 && f < 330) { d = "M" + ecken([ipw(...Q[0], 0, s)]); for (let j = 1; j <= i; j++) d += "L" + ecken([ipw(...Q[j], 0, s)]); d += "L" + ecken([ipw(r, q, 0, s)]); }
    this.spur.setAttribute("d", d);
    this.fr[0] = r + q; this.o.sort((x, y) => x[0] - y[0]).forEach(x => this.schicht.append(x[1]));
  }
};

/* ---- 266 Höhlenmalerei --------------------------------------------------- */
const p30Hoehle = {
  n: 240,
  baue(svg) {
    const id = "p30g-r", fels = (n, y, h, k) => { const p = []; for (let i = 0; i <= n; i++) p.push([i * W / n, y + h * (zufall(i + k) - 0.5)]); return p; };
    const decke = fels(17, 96, 120, 3), boden_ = fels(15, 930, 70, 40); let risse = "";
    for (let i = 0; i < 15; i++) { let x = 120 + 1700 * zufall(i + 70), y = 190 + 620 * zufall(i + 90); risse += `M${r1(x)},${r1(y)}`; for (let j = 0; j < 3; j++) risse += `l${r1(20 + 46 * zufall(i * 5 + j))},${r1((zufall(i * 7 + j) - 0.5) * 56)}`; }
    svg.innerHTML = grund(id, `${vieleck([[-10, -10], ...decke, [W + 10, -10]], "url(#" + id + ")", 7)}${strich(risse, 3)}${vieleck([[-10, H + 10], ...boden_, [W + 10, H + 10]], WEISS, 7)}${vieleck([[1500, 960], [1560, 880], [1690, 860], [1780, 910], [1800, 975]], "url(#" + id + ")", 6)}<g stroke="${INK}" fill="none" stroke-width="15" stroke-linecap="butt" stroke-linejoin="bevel"></g><g></g>`);
    const g = svg.querySelectorAll("svg > g"); this.bild = g[0]; this.fig = g[1];
  },
  zeige(f) {
    // Alles in groben Strichen. Zwei Haltungen je Figur, im Wechsel alle acht Bilder, sobald sie fertig gemalt ist
    const Z = Math.floor(f / 8) % 2, alt = this, teile = [];
    const mal = (ab, n, d, mehr = "") => { const u = anteil(f, ab, n); if (u > 0) teile.push(`<path d="${d}" pathLength="100" ${u < 1 ? `stroke-dasharray="${r1(u * 100)} 200"` : ""}${mehr}/>`); };
    const kopf = (ab, x, y, r = 21) => { if (f >= ab) teile.push(`<circle cx="${x}" cy="${y}" r="${r1(r * Math.min((f - ab + 1) / 4, 1))}" fill="${INK}" stroke="none"/>`); };
    const z = ab => f > ab ? Z : 0;
    // 1 Jagd: zwei mit Speer, ein Wisent
    let q = z(40);
    kopf(6, 226, 330); mal(8, 10, `M224,352L210,430M210,430L${q ? 176 : 196},500M210,430L${q ? 250 : 226},496`); mal(14, 6, `M222,372L282,${q ? 352 : 362}M222,372L178,${q ? 398 : 384}`); mal(18, 6, `M196,${q ? 392 : 400}L352,${q ? 330 : 338}`, ' stroke-width="8"');
    mal(20, 22, `M400,470L396,380C420,320 470,300 520,322C570,336 620,330 640,372L634,470M598,400L596,470M438,408L440,470`); mal(30, 10, `M396,384C366,372 352,396 362,424C376,436 390,426 400,414`, ` fill="${INK}"`); mal(38, 5, `M372,376C356,352 372,336 388,336M640,372L${q ? 672 : 664},${q ? 352 : 396}`, ' stroke-width="9"');
    // 2 Feuer: zwei sitzen, die Flamme flackert
    q = z(76);
    mal(46, 8, `M760,500L850,470M770,470L846,500`); mal(52, 8, `M804,470C770,430 ${q ? 800 : 786},400 ${q ? 816 : 800},366C836,400 846,430 812,470`, ' stroke-width="11"');
    kopf(58, 700, 398); mal(60, 9, `M698,418L684,476L734,486L730,506M696,436L748,${q ? 432 : 444}`); kopf(66, 916, 398); mal(68, 9, `M918,418L932,476L884,486L888,506M920,436L868,${q ? 444 : 432}`);
    // 3 Rad: eine schiebt es
    q = z(110); const w = f > 110 ? f * 0.05 : 0;
    kopf(82, 1062, 338); mal(84, 10, `M1062,360L1050,432M1050,432L${q ? 1012 : 1034},502M1050,432L${q ? 1088 : 1066},500`); mal(90, 6, `M1060,382L1128,${q ? 400 : 392}`);
    mal(94, 14, `M1240,436A56,56 0 1 1 1128,436A56,56 0 1 1 1240,436`); mal(106, 6, [0, 1, 2].map(i => { const a = w + i * Math.PI / 3; return `M${r1(1184 - 50 * Math.cos(a))},${r1(436 - 50 * Math.sin(a))}L${r1(1184 + 50 * Math.cos(a))},${r1(436 + 50 * Math.sin(a))}`; }).join(""), ' stroke-width="8"');
    // 4 Heute: eine sitzt und tippt auf ein Gerät, der Bildschirm ist grün
    q = z(150);
    kopf(118, 1420, 350); mal(120, 12, `M1418,372L1410,456L1484,460L1482,530M1386,460V530M1376,460H1424`);
    if (f >= 140) teile.push(`<path d="M1524,430L1546,330H1668L1646,430Z" fill="${f >= 152 ? GRUEN : PAPIER}" stroke-width="13"/>`); mal(134, 8, `M1500,436H1660M1580,436V530M1530,530H1630`);
    mal(130, 6, `M1416,396L1470,${q ? 424 : 412}L1530,${q ? 420 : 398}`);
    if (f >= 152 && q) teile.push(`<path d="M1500,380l-14,-16M1518,372l-4,-20" stroke-width="7"/>`);
    // Handabdrücke und Sonne als Beiwerk
    if (f >= 44) teile.push(`<path d="M300,232l0,1" stroke-width="62" stroke-linecap="round"/><path d="${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return `M${r1(300 + 48 * Math.cos(a))},${r1(232 + 48 * Math.sin(a))}L${r1(300 + 72 * Math.cos(a))},${r1(232 + 72 * Math.sin(a))}`; }).join("")}" stroke-width="9"/>`);
    setze(this.bild, `<g transform="translate(-108 12) scale(1.16)">${teile.join("")}</g>`);
    // Die Person davor folgt dem Bild von links nach rechts
    schiebe(this.fig, 960, 990); setze(this.fig, f < 52 ? figur("hoehle", "links") : f < 108 ? figur("hoehle", "steht") : f < 176 ? figur("hoehle", "rechts") : f < 180 ? figur("hoehle", "dreht", 0) : f < 230 ? figur("hoehle", "zeigt", f < 220 ? (f - 180) / 2 : (229 - f) / 2) : figur("hoehle", "links"));
  }
};

/* ---- 267 Wandteppich ----------------------------------------------------- */
const p30Teppich = {
  n: 352, leinwand: true,
  baue(c) {
    this.c = c.getContext("2d"); const Z = this.Z = 13, NX = this.NX = 352 * 10 / 13 | 0, NY = this.NY = 56; this.BREIT = 352 * 10;
    const S = this.BREIT / 270; this.S = S; this.nx = 270;
    const F = this.F = new Uint8Array(270 * NY);                       // 0 leer, 1 Kreuzstich, 2 halber Stich, 3 grün
    const setz = (x, y, v) => { if (y >= 0 && y < NY) F[y * 270 + ((x % 270) + 270) % 270] = v; };
    this.setz = setz;
    // Vorlagen werden verkleinert und Feld für Feld ausgezählt
    const stich = (svg, x, boden_, b, h, k, grau) => new Promise(ok => {
      // svg im Kasten b × h Bildpunkte, Fußpunkt unten in der Mitte; k Bildpunkte je Stich
      const i = new Image(), nx = Math.ceil(b / k), ny = Math.ceil(h / k);
      i.onload = () => { const q = document.createElement("canvas"); q.width = nx * 6; q.height = ny * 6; const g = q.getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0, nx * 6, ny * 6); const p = g.getImageData(0, 0, nx * 6, ny * 6).data;
        for (let yy = 0; yy < ny; yy++) for (let xx = 0; xx < nx; xx++) { let ink = 0, an = 0; for (let a = 0; a < 6; a++) for (let e = 0; e < 6; e++) { const o = ((yy * 6 + a) * nx * 6 + xx * 6 + e) * 4; an += p[o + 3] / 255; ink += p[o + 3] / 255 * (255 - p[o + 1]) / 255; } if (ink > 15.5) setz(x + xx - (nx >> 1), boden_ - ny + yy + 1, 1); else if (an > 18) setz(x + xx - (nx >> 1), boden_ - ny + yy + 1, grau && ink > 4 ? 2 : 0); }
        ok(); };
      i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="${NS}" width="${nx * 6}" height="${ny * 6}" viewBox="${-b / 2} ${-h} ${nx * k} ${ny * k}">${svg}</svg>`);
    });
    const fig = (n, x) => stich(figur("stich-" + n, "bild"), x, 45, 140, 164, 5, false);
    const text = (t, x, y) => t.split("|").forEach((z, j) => [...z].forEach((q, i) => { if (q !== " ") setz(x + i, y + j, q === "o" ? 2 : q === "g" ? 3 : 1); }));
    // Rand oben und unten: Rauten und Linien
    for (let x = 0; x < 270; x++) { for (const y of [0, 7, 48, 55]) setz(x, y, 1); const m = x % 10; for (const o of [1, 49]) { setz(x, o + 0 + Math.abs(m - 5) % 6, m % 5 ? 1 : 1); if (m === 0 || m === 9) setz(x, o + 2, 2), setz(x, o + 3, 2); } }
    for (let x = 0; x < 270; x++) if (x % 3) setz(x, 46, 2);
    const baum = x => text("    xxx|  xxoooxx| xoooxooox| xooxoooox|  xxoooxx|    xxx|xx   x   xx|  xx x xx|    xxx|     x|     x|     x|    xxx", x, 33);
    const birne = (x, y) => text("  xxx| x   x|x     x|x     x| x   x|  xxx|  ooo|  xxx", x, y);
    const tisch = (x, b) => { for (let i = 0; i < b; i++) setz(x + i, 34, 1), setz(x + i, 35, 1); for (let j = 36; j < 46; j++) { setz(x + 2, j, 1); setz(x + b - 3, j, 1); } };
    const brief = (x, y) => text("xxxxxxx|x     x|x ooo x|x     x|x ooo x|x     x|xxxxxxx", x, y);
    const turm = x => { for (let k = 0; k < 9; k++) { const o = [0, 1, 0, 2, 1, 0, 1, 2, 0][k]; for (let i = 0; i < 15; i++) { setz(x + i + o, 45 - k * 3, 1); setz(x + i + o, 43 - k * 3, 1); } setz(x + o, 44 - k * 3, 1); setz(x + 14 + o, 44 - k * 3, 1); for (let i = 3; i < 11; i++) setz(x + i + o, 44 - k * 3, 2); } };
    const haken_ = (x, y) => text("ggggggggggg|ggggggggxgg|gggggggxxgg|ggxgggxxggg|ggxxgxxgggg|gggxxxggggg|ggggxgggggg|ggggggggggg", x, y);
    // Chronik: Einfall, Gespräch, Weg zum Rathaus, Aktenberg, Beschluss
    return Promise.all([fig("idee", 22), fig("rede", 66), fig("hoert", 98), fig("traegt", 132), stich(teil("rathaus", "x").replace(/url\(#x\)/g, "#bbb").replace(/stroke-width="[\d.]+"/g, 'stroke-width="9"').replace(/^/, `<g transform="translate(79 -262)">`) + "</g>", 172, 45, 500, 480, 12.5, true), fig("muede", 226 - 12), fig("jubel1", 238 + 4), fig("jubel2", 262 - 1)].slice(0, 8)).then(() => {
      birne(34, 12); baum(42, 0); tisch(74, 16); brief(79, 24); brief(144, 24); turm(192); baum(110, 0);
      haken_(246, 10);
      this.male();
    });
  },
  male() {
    const q = document.createElement("canvas"), Sx = this.BREIT / this.nx, S = Sx; q.width = this.BREIT; q.height = Math.ceil(S * this.NY); const g = q.getContext("2d"); this.hoch = q.height;
    g.lineCap = "round";
    const male = (v, farbe, w) => { g.strokeStyle = farbe; g.lineWidth = w; g.beginPath(); for (let y = 0; y < this.NY; y++) for (let x = 0; x < this.nx; x++) if (this.F[y * this.nx + x] === v) { const a = x * S + 2.4, b = (x + 1) * S - 2.4, o = y * S + 2.4, u = (y + 1) * S - 2.4; g.moveTo(a, u); g.lineTo(b, o); if (v !== 2) { g.moveTo(a, o); g.lineTo(b, u); } } g.stroke(); };
    male(1, INK, 4.6); male(2, INK, 2.2); g.fillStyle = GRUEN; for (let y = 0; y < this.NY; y++) for (let x = 0; x < this.nx; x++) if (this.F[y * this.nx + x] === 3) g.fillRect(x * S, y * S, S + 0.5, S + 0.5);
    g.strokeStyle = GRUEN; this.band = q;
    // Leinen: feines Punktgitter
    const l = this.leinen = document.createElement("canvas"); l.width = this.BREIT; l.height = q.height; const h = l.getContext("2d"); h.fillStyle = WEISS; h.fillRect(0, 0, l.width, l.height); h.fillStyle = INK; for (let y = 0; y <= this.NY; y++) for (let x = 0; x < this.nx; x++) h.fillRect(x * S - 0.8, y * S - 0.8, 1.7, 1.7);
  },
  zeige(f) {
    const c = this.c, y0 = 150, B = this.BREIT, S = B / this.nx, x = -f * 10, NADEL = 1500, h = this.hoch;
    c.fillStyle = PAPIER; c.fillRect(0, 0, W, H);
    for (let k = 0; k < 3; k++) c.drawImage(this.leinen, x + k * B, y0);
    // bis zur Nadel gestickt, dahinter leeres Leinen; die letzte Spalte entsteht Stich für Stich
    c.save(); c.beginPath(); c.rect(0, 0, NADEL - 2 * S, H); const auf = f % 8 < 4 ? (f % 8) / 4 : 2 - (f % 8) / 4, ny = y0 + 20 + (h - 60) * (0.5 - 0.5 * Math.cos(f * PI2 / 32)); c.rect(NADEL - 2 * S - 1, 0, S * 2, ny); c.clip();
    for (let k = 0; k < 3; k++) c.drawImage(this.band, x + k * B, y0); c.restore();
    // Bahnkanten
    c.fillStyle = INK; c.fillRect(0, y0 - 14, W, 8); c.fillRect(0, y0 + h + 6, W, 8); c.fillStyle = WEISS; c.fillRect(0, y0 - 6, W, 6); c.fillRect(0, y0 + h, W, 6);
    // Nadel mit Faden
    const nx = NADEL, hub = 46 * auf; c.lineJoin = c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(nx + 168 + hub, ny - 168 - hub); c.bezierCurveTo(nx + 320, ny - 240, nx + 230, ny + 60, W + 40, 500 + 30 * Math.sin(f * PI2 / 88)); c.stroke();
    const na = (w, farbe) => { c.strokeStyle = farbe; c.lineWidth = w; c.beginPath(); c.moveTo(nx + 6 + hub, ny - 6 - hub); c.lineTo(nx + 180 + hub, ny - 180 - hub); c.stroke(); }; na(17, INK); na(7, WEISS); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(nx + 156 + hub, ny - 156 - hub); c.lineTo(nx + 172 + hub, ny - 172 - hub); c.stroke();
  }
};

/* ---- 268 Mosaik ---------------------------------------------------------- */
const p30Mosaik = {
  n: 260, leinwand: true,
  baue(c) {
    this.c = c.getContext("2d"); const T = this.T = 24, nx = this.nx = W / T, ny = this.ny = H / T;
    const lade = n => new Promise(ok => { const i = new Image(); i.onload = () => { const q = document.createElement("canvas"); q.width = nx * 6; q.height = ny * 6; const g = q.getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0, nx * 6, ny * 6); const p = g.getImageData(0, 0, nx * 6, ny * 6).data, F = new Uint8Array(nx * ny);
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let ink = 0, an = 0; for (let a = 0; a < 6; a++) for (let e = 0; e < 6; e++) { const o = ((y * 6 + a) * nx * 6 + x * 6 + e) * 4; an += p[o + 3] / 255; ink += p[o + 3] / 255 * (255 - p[o + 1]) / 255; } F[y * nx + x] = ink > 13 ? 3 : an > 18 ? 1 : 0; }
      ok(F); }; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="${NS}" width="${nx * 6}" height="${ny * 6}" viewBox="0 0 ${W} ${H}"><g transform="translate(960 1990) scale(1.95)">${figur("mosaik-" + n, "bild")}</g></svg>`); });
    return Promise.all(["auf", "zu", "links", "rechts"].map(lade)).then(([auf, zu, links, rechts]) => { this.F = { auf, zu, links, rechts }; });
  },
  /* ein Stein: ungleiches Viereck; nah heran trägt er ein kleines Zeichen, eine einzelne Angabe */
  zeige(f) {
    const c = this.c, T = this.T, u = weg(f, 34, 96) - weg(f, 224, 30), Z = Math.pow(11, 1 - u), blick = f >= 158 && f < 163 ? "zu" : f >= 168 && f < 186 ? "links" : f >= 186 && f < 204 ? "rechts" : f >= 210 && f < 215 ? "zu" : "auf", F = this.F[blick];
    const fahrt = 60 * Math.sin(anteil(f, 0, 44) * Math.PI / 2), mx = mische(730 + fahrt * 0.9 * (1 - 0), 960, u), my = mische(520, 540, u);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = PAPIER; c.fillRect(0, 0, W, H);
    const X = x => (x - mx) * Z + 960, Y = y => (y - my) * Z + 540, i0 = Math.max(Math.floor((mx - 960 / Z) / T), 0), i1 = Math.min(Math.ceil((mx + 960 / Z) / T), this.nx), j0 = Math.max(Math.floor((my - 540 / Z) / T), 0), j1 = Math.min(Math.ceil((my + 540 / Z) / T), this.ny), t = T * Z;
    const pfad_ = [new Path2D(), new Path2D(), new Path2D(), new Path2D()], z = new Path2D(), hell = new Path2D(), punkte = new Path2D();
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const k = j * this.nx + i, v = F[k], q = (o, s) => (0.045 + 0.075 * zufall(k * 8 + o)) * s * t, x0 = X(i * T), y0 = Y(j * T), P2 = pfad_[v];
      const tone = v === 1 && zufall(k + 0.5) < 0.13 ? 2 : v === 0 && zufall(k + 0.5) < 0.07 ? 2 : v; const p = pfad_[tone];
      p.moveTo(x0 + q(0, 1), y0 + q(1, 1)); p.lineTo(x0 + t + q(2, -1), y0 + q(3, 1)); p.lineTo(x0 + t + q(4, -1), y0 + t + q(5, -1)); p.lineTo(x0 + q(6, 1), y0 + t + q(7, -1)); p.closePath();
      if (tone === 2 && t > 26) { const n = 4; for (let a = 1; a < n; a++) for (let b = 1; b < n; b++) { const r = t * 0.045; punkte.moveTo(x0 + t * a / n + r, y0 + t * b / n); punkte.arc(x0 + t * a / n, y0 + t * b / n, r, 0, PI2); } }
      else if (t > 70) { const g = v === 3 ? hell : z, m = x0 + t / 2, n = y0 + t / 2, e = t * 0.17; zeichen_[k * 13 % zeichen_.length](g, m, n, e); }
    }
    c.lineJoin = "round"; c.lineWidth = Math.min(Math.max(0.9, t * 0.022), 6); c.strokeStyle = INK;
    c.fillStyle = PAPIER; c.fill(pfad_[0]); c.stroke(pfad_[0]); c.fillStyle = WEISS; c.fill(pfad_[1]); c.stroke(pfad_[1]); c.fillStyle = t > 26 ? WEISS : "#d9d9d9"; c.fill(pfad_[2]); c.stroke(pfad_[2]); c.fillStyle = INK; c.fill(pfad_[3]); c.fill(punkte);
    c.lineWidth = t * 0.032; c.stroke(z); c.strokeStyle = WEISS; c.stroke(hell);
  }
};
/* kleine Angaben auf den Steinen: Ort, Uhr, Brief, Wagen, Herzschlag, Haus, Münze, Telefon, Haken */
const linien = (g, m, n, e, ...z) => z.forEach(p => p.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](m + x * e, n + y * e)));
const zeichen_ = [
  (g, m, n, e) => linien(g, m, n, e, [[0, 1.3], [-0.9, -0.2], [-0.5, -1.1], [0.5, -1.1], [0.9, -0.2], [0, 1.3]], [[-0.25, -0.3], [0.25, -0.3]]),
  (g, m, n, e) => { g.moveTo(m + 1.1 * e, n); g.arc(m, n, 1.1 * e, 0, PI2); linien(g, m, n, e, [[0, -0.7], [0, 0], [0.55, 0.3]]); },
  (g, m, n, e) => linien(g, m, n, e, [[-1.2, -0.8], [1.2, -0.8], [1.2, 0.8], [-1.2, 0.8], [-1.2, -0.8], [0, 0.2], [1.2, -0.8]]),
  (g, m, n, e) => linien(g, m, n, e, [[-1.3, -0.9], [-0.8, -0.9], [-0.4, 0.4], [0.9, 0.4], [1.2, -0.5], [-0.7, -0.5]], [[-0.3, 0.9], [-0.1, 0.9]], [[0.7, 0.9], [0.9, 0.9]]),
  (g, m, n, e) => linien(g, m, n, e, [[-1.3, 0.1], [-0.6, 0.1], [-0.3, -0.9], [0.2, 1], [0.5, 0.1], [1.3, 0.1]]),
  (g, m, n, e) => linien(g, m, n, e, [[-1.2, 0], [0, -1.1], [1.2, 0]], [[-0.8, -0.2], [-0.8, 1], [0.8, 1], [0.8, -0.2]]),
  (g, m, n, e) => { g.moveTo(m + e, n); g.arc(m, n, e, 0, PI2); linien(g, m, n, e, [[0.4, -0.45], [-0.1, -0.5], [-0.35, 0], [-0.1, 0.5], [0.4, 0.45]], [[-0.6, -0.12], [0.15, -0.12]], [[-0.6, 0.15], [0.15, 0.15]]); },
  (g, m, n, e) => linien(g, m, n, e, [[-0.65, -1.2], [0.65, -1.2], [0.65, 1.2], [-0.65, 1.2], [-0.65, -1.2]], [[-0.15, 0.85], [0.15, 0.85]]),
  (g, m, n, e) => linien(g, m, n, e, [[-0.9, 0.1], [-0.25, 0.75], [1, -0.8]]),
];

/* ---- 269 Rahmen gesprengt ------------------------------------------------ */
const p30Rahmen = {
  n: 270,
  baue(svg) {
    const id = "p30i-r", R = this.R = { x: 210, y: 150, b: 760, h: 520 }, BODEN = this.BODEN = 850;
    svg.innerHTML = grund(id, `<rect y="${BODEN}" width="${W}" height="${H - BODEN}" fill="${WEISS}"/><path d="M0,${BODEN}H${W}M0,${BODEN - 26}H${W}"${linie(5)}/><path d="M${[0, 1, 2, 3, 4, 5, 6].map(i => `${i * 330 - 60},${H}L${220 + i * 247},${BODEN}`).join("M")}"${linie(2.5)}/>
      <defs><clipPath id="p30i-c"><path/></clipPath></defs><g></g><g clip-path="url(#p30i-c)"><g></g></g><g></g><g></g><g></g><g></g>`);
    this.clip = svg.querySelector("clipPath path"); const g = [...svg.querySelectorAll("svg > g")]; [this.schatten, , this.kante, this.rahmen, this.fig, this.gast] = g; const L = g[1].firstChild;
    // Landschaft: läuft im Gemälde los und reicht bis an den rechten Bildrand
    const baum = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,0V-70"${linie(14)}/><path d="M0,-2V-70" stroke="${WEISS}" stroke-width="6"/><circle cy="-120" r="62" fill="${WEISS}"${linie(5)}/><path d="M-34,-140A40,40 0 0 1 -4,-162M18,-92A40,40 0 0 0 38,-112"${linie(4)} fill="none"/></g>`;
    L.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><circle cx="420" cy="250" r="46" fill="${WEISS}"${linie(5)}/>
      <path d="M100,470L330,340L520,430L760,300L1010,440L1260,330L1500,450L1740,340L2000,460V1100H100Z" fill="url(#${id})"${linie(5)}/><path d="M100,560C330,470 520,560 760,510S1160,470 1420,540S1800,500 2000,560V1100H100Z" fill="${WEISS}"${linie(5)}/>
      <path d="M300,1100C420,880 330,700 470,600C540,560 620,560 640,540" fill="none"${linie(4)}/><path d="M560,1100C640,900 500,720 560,640C600,590 660,570 668,540" fill="none"${linie(4)}/>
      <path d="M100,700C500,640 900,720 1200,690S1700,720 2000,690V1100H100Z" fill="${PAPIER}"${linie(4)}/><path d="M210,646C420,622 640,632 980,650C1300,664 1650,640 2000,668" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="24 16"/>
      ${baum(262, 560, 0.7)}${baum(880, 540, 0.8)}${baum(1130, 640, 1.15)}${baum(1770, 660, 1.35)}<g class="gras"></g>`;
    let d = ""; for (let i = 0; i < 90; i++) { const x = 230 + 1660 * zufall(i), y = 740 + 280 * zufall(i + 100); d += `M${r1(x)},${r1(y)}l-6,-17m6,17l2,-22m-2,22l10,-15`; } L.lastElementChild.innerHTML = strich(d, 3.5);
    this.gx = 1560;
  },
  zeige(f) {
    const { x, y, b, h } = this.R, z = 2.1, BR = 62, K = Math.floor(f / 2) % 12;
    // Weg der Figur: im Bild nach rechts, Schritt über den Rahmen, auf dem Boden weiter
    const im = anteil(f, 6, 62), raus = anteil(f, 76, 22), zieh = anteil(f, 100, 76), zurueck = f >= 256;
    let fx, fy, g = 1, F;
    if (zurueck || f < 6) { fx = 420; fy = 640; g = 0.62; F = figur("rahmen", "steht"); }
    else if (f < 68) { fx = mische(420, 800, im); fy = 640; g = 0.62; F = figur("rahmen", "geht", gangP(380 * im, z * 0.62)); }
    else if (f < 76) { fx = 800; fy = 640; g = 0.62; F = figur("rahmen", "steht"); }
    else if (f < 98) { fx = mische(800, 1030, raus); fy = mische(640, 930, raus * raus) - 90 * Math.sin(Math.PI * raus); g = mische(0.62, 1, raus); F = figur("rahmen", "geht", 3 + 5 * raus); }
    else if (f < 176) { fx = mische(1030, 1330, zieh); fy = 930; F = figur("rahmen", "zieht", gangP(300 * zieh * 1.6, z)); }
    else { fx = 1330; fy = 930; F = figur("rahmen", "vorn", f < 244 ? (f - 178) / 2 : (255 - f) / 2); }
    schiebe(this.fig, fx, fy, ` scale(${g.toFixed(3)})`); setze(this.fig, F);
    // Die Landschaft kommt mit: Ausschnitt ist der Rahmen, dazu ein Tuch bis hinter die Figur, zuletzt das halbe Bild
    const v = zurueck ? 0 : zieh, w = weg(f, 172, 26) * (zurueck ? 0 : 1); let d = `M${x},${y}H${x + b}V${y + h}H${x}Z`;
    if (v > 0) {
      // Bruchkante am Rahmen: steigt erst zum Schluss bis an die Bildränder; davor hängt das Tuch zwischen Rahmen und Hand
      const X1 = fx - 74, ende = mische(X1, W + 60, w), oben = mische(610, -60, w), unten = mische(940, H + 60, w), ro = x + b * 0.7, ru = x + b * 0.66, p = [], zack = (xx, y0, y1, k) => { for (let i = 0; i <= 5; i++) p.push([xx + (i % 5 ? (i % 2 ? 26 : -22) * w : 0) + 6 * (zufall(i + k) - 0.5), mische(y0, y1, i / 5)]); };
      zack(ro, y, mische(y, -60, w), 1); if (w < 1) p.push([x + b, mische(y, -60, w)]);
      const N = 8; for (let i = 1; i <= N; i++) { const u = i / N; p.push([mische(x + b, ende, u), mische(mische(y, -60, w), oben, u) + (26 * Math.sin(Math.PI * u) + 9 * Math.sin(i * 1.7 + f * 0.25)) * (1 - w)]); }
      for (let i = 1; i <= 4; i++) p.push([ende + 12 * Math.sin(i * 1.9 + f * 0.25) * (1 - w), mische(oben, unten, i / 4)]);
      for (let i = N; i >= 0; i--) { const u = i / N; p.push([mische(x + b, ende, u), mische(mische(y + h, H + 60, w), unten, Math.pow(u, 0.7)) + 7 * Math.sin(i * 1.5 + f * 0.25) * (1 - w) * Math.sin(Math.PI * u)]); }
      zack(ru, mische(y + h, H + 60, w), y + h, 9);
      const dd = "M" + ecken(p) + "Z"; d += dd;
      // die Naht im Gemälde selbst bleibt ohne Linie
      const n1 = p.length, offen = "M" + ecken(p.slice(0, n1)); setze(this.kante, `<path d="${offen}" fill="none"${linie(6)}/>`);
    } else setze(this.kante, "");
    this.clip.setAttribute("d", d);
    // Rahmen: links bleibt er stehen, rechts bricht er auf und fällt
    const br = zurueck ? 0 : anteil(f, 80, 26), id = "p30i-r", leiste = (p, k) => vieleck(p, k ? WEISS : `url(#${id})`, 6), r = 46;
    let q = leiste([[x - r, y - r], [x + b * 0.72, y - r], [x + b * 0.7, y], [x, y]], 1) + leiste([[x - r, y - r], [x, y], [x, y + h], [x - r, y + h + r]], 0) + leiste([[x - r, y + h + r], [x, y + h], [x + b * 0.66, y + h], [x + b * 0.69, y + h + r]], 1);
    const st = [[[[x + b * 0.72, y - r], [x + b + r, y - r], [x + b, y], [x + b * 0.7, y]], 1, 1430, 560, 160], [[[x + b, y], [x + b + r, y - r], [x + b + r, y + h * 0.5], [x + b, y + h * 0.46]], 0, 560, 300, 250], [[[x + b, y + h * 0.46], [x + b + r, y + h * 0.5], [x + b + r, y + h + r], [x + b, y + h]], 0, 200, -90, 95], [[[x + b * 0.66, y + h], [x + b, y + h], [x + b + r, y + h + r], [x + b * 0.69, y + h + r]], 1, -120, -40, -20]];
    st.forEach(([p, k, , , dr], i) => { const m = [p.reduce((s, c) => s + c[0], 0) / 4, p.reduce((s, c) => s + c[1], 0) / 4], ziel = [[700, 930], [985, 960], [840, 985], [560, 965]][i], u = br * br; q += `<g transform="translate(${r1((ziel[0] - m[0]) * br)} ${r1((ziel[1] - m[1]) * u - 110 * Math.sin(Math.PI * br))}) rotate(${r1([-186, 74, 262, 9][i] * br)} ${r1(m[0])} ${r1(m[1])})">${leiste(p, k)}</g>`; });
    // bis zum Bruch vier ganze Leisten auf Gehrung, die Bruchlinien erscheinen erst mit dem Schritt hinaus
    if (br <= 0) q = leiste([[x - r, y - r], [x + b + r, y - r], [x + b, y], [x, y]], 1) + leiste([[x - r, y - r], [x, y], [x, y + h], [x - r, y + h + r]], 0) + leiste([[x + b, y], [x + b + r, y - r], [x + b + r, y + h + r], [x + b, y + h]], 0) + leiste([[x - r, y + h + r], [x, y + h], [x + b, y + h], [x + b + r, y + h + r]], 1);
    setze(this.rahmen, q);
    // Wer zuschaut, staunt und steht am Ende selbst in der Landschaft
    schiebe(this.gast, this.gx, 960); setze(this.gast, f < 84 || zurueck ? figur("gast", "schaut") : f < 200 ? figur("gast", "staunt", (f - 84) / 2) : figur("gast", "froh", f < 246 ? (f - 200) / 2 : (255 - f) / 2));
  }
};

Object.assign(EFFEKTE, { p30Schilder, p30Kreis, p30Birne, p30Kran, p30Weiche, p30Umleitung, p30Hoehle, p30Teppich, p30Mosaik, p30Rahmen });
}
