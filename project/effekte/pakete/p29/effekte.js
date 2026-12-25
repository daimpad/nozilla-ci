/* Paket 29: Labor, Weltraum, Sport. Acht Entwürfe, Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
/* ---- Hilfen (in den Paketen 29 bis 31 gleich) ----------------------------
   SPUR["pNN-…"][name][i] liegt gepackt vor (bauhilfe.py, klein): hier wieder als SVG. */
const P = "p29-", fertig = new Map();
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

/* ---- 241 Start mit Countdown -------------------------------------------- */
const p29Start = {
  n: 216,
  baue(svg) {
    const s = this.s = 3.9, A = 7, B = 5.2, Hw = 96, [a, b, h] = MASS["p29-schrank"], R = this.R = 3.4;
    svg.innerHTML = grund("p29a-r", `<g transform="translate(860 545)">${raum("p29a-r", A, B, Hw, s)}</g>`);
    const w = svg.lastElementChild; w.setAttribute("transform", "translate(880 430)");
    // Anzeige des Countdowns an der linken Wand
    this.anzeige = neu(w, "");
    // heller Fleck, wo der Schrank stand, dazu ein Staubrand am Boden
    this.fleck = neu(w, flaeche([[R, 0, 0], [R + a, 0, 0], [R + a, 0, h], [R, 0, h]], s, WEISS, 3.5) + `<path d="M${ecken([ipw(R, 0, 0, s), ipw(R, b, 0, s), ipw(R + a, b, 0, s), ipw(R + a, 0, 0, s)])}" fill="none"${linie(3.5)} stroke-dasharray="11 9"/>`);
    this.boden = [R, a, b, h];
    this.rauchHinten = neu(w, ""); this.flamme = neu(w, "");
    this.schrank = neu(w, `<g></g><g transform="translate(0 0)">${teil("schrank", "p29a-r")}</g>`);
    this.rauch = neu(w, "");
    neu(w, stelle("pflanze", "p29a-r", 0.35, 4.1, 0, s));
    this.fig = neu(w, ""); this.fall = neu(w, "<g></g>".repeat(7)).children;
  },
  zeige(f) {
    const s = this.s, [R, a, b, h] = this.boden, START = 84, t = Math.max(f - START, 0);
    const z = f < START ? 0 : 0.055 * t * t, da = z < 260, bebt = f > 60 && da ? (f < START ? 0.6 + (f - 60) / 14 : 2.2) : 0;
    const dx = bebt * Math.sin(f * 2.4), dy = bebt * 0.5 * Math.sin(f * 3.1);
    // Ziffern 3, 2, 1, dann die grüne Null
    const k = f < 18 ? "" : f < 40 ? "3" : f < 62 ? "2" : f < START ? "1" : f < 150 ? "0" : "";
    setze(this.anzeige, `<g transform="${wandLinks(4.1, 78, s)}">${rechteck(0, 0, 84, 56, WEISS, 1.2)}${k === "0" ? rechteck(5, 5, 74, 46, GRUEN, 0.8) : ""}${k ? schrift(k, 42, 45, 52) : `<path d="M28,28h28"${linie(3)}/>`}</g>`);
    zeig(this.schrank, da); schiebe(this.schrank, ...((p) => [p[0] + dx, p[1] + dy])(ipw(R, 0, z, s)));
    // Leitwerk klappt vor dem Start aus
    const u = weg(f, 44, 12), L = [ipw(0, b, 0, s), ipw(a, b, 0, s), ipw(a, 0, 0, s)], fl = (p, q) => vieleck([[p[0], p[1] - 95], [p[0] + q * 70 * u, p[1] - 6 + 22 * u], [p[0] + q * 70 * u, p[1] + 34 * u], [p[0], p[1] - 14]], INK, 4);
    setze(this.schrank.firstChild, u > 0 ? fl(L[0], -1) + fl(L[2], 1) : "");
    // Flammen: drei kantige Zungen unter der Bodenplatte
    let g = "";
    if (f >= 72 && da) {
      const lang = (f < START ? 10 + (f - 72) * 1.6 : 34 + Math.min(t * 6, 150)), m = Math.floor(f / 3), P0 = (r, l) => { const p = ipw(R + r, l, z, s); return [p[0] + dx, p[1] + dy]; };
      [[0.05, b * 0.55, 0.8], [a * 0.98, 0.25, 0.85], [a * 0.75, b * 0.8, 1.2]].forEach(([r, l, q], i) => {
        const p = P0(r, l), br = 40 * q, ho = lang * q * (0.8 + 0.35 * zufall(m * 3 + i)), e = [[-br, 0], [-br * 0.72, ho * 0.62], [-br * 0.42, ho * 0.4], [6 * (zufall(m + i) - 0.5), ho], [br * 0.36, ho * 0.44], [br * 0.74, ho * 0.7], [br, 0]];
        g += vieleck(e.map(c => [p[0] + c[0], p[1] + c[1]]), WEISS, 5) + vieleck(e.map(c => [p[0] + c[0] * 0.45, p[1] + c[1] * 0.5]), INK, 0);
      });
    }
    setze(this.flamme, g);
    // Rauch quillt am Boden auseinander und zieht sich wieder zusammen
    const wolken = (von, bis) => { let q = ""; for (let i = von; i < bis; i++) { const ab = 70 + (i % 12) * 3.2, v = anteil(f, ab, 80); if (v <= 0 || v >= 1) continue; const w = i * 2.4, weit = (0.5 + 3.0 * haus(v)) * (0.55 + 0.45 * zufall(i)), gr = (44 + 46 * zufall(i + 40)) * Math.sin(Math.PI * Math.pow(v, 0.6)); const p = ipw(Math.min(Math.max(R + a / 2 + weit * Math.cos(w), 0.2), 6.6), Math.min(Math.max(b / 2 + weit * Math.abs(Math.sin(w)) * 1.0, 0.25), 4.8), 6 + 26 * v * zufall(i + 9), s); q += `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(i * 40 + 40 * v)})">${wolke(gr, i)}</g>`; } return q; };
    setze(this.rauchHinten, wolken(0, 8)); setze(this.rauch, wolken(8, 26));
    // Wer zuschaut: duckt sich, sieht hinterher, zuckt mit den Schultern
    schiebe(this.fig, ...ipw(1.5, 3.6, 0, s));
    setze(this.fig, f < 62 ? figur("start", "ruhig") : f < 104 ? figur("start", "duckt", (f - 62) / 2) : f < 170 ? figur("start", "hoch", (f - 104) / 2) : figur("start", "zuckt", (f - 172) / 2));
    // Was herausfiel, segelt nach
    [...this.fall].forEach((e, i) => {
      const ab = 98 + i * 7, v = anteil(f, ab, 40 + 10 * zufall(i)); zeig(e, v > 0); if (v <= 0) return;
      const p = ipw(R - 0.6 + 2.6 * zufall(i + 3), 1.1 + 2.6 * zufall(i + 8), 0, s);
      schiebe(e, p[0] + 50 * Math.sin(v * 8 + i) * (1 - v), p[1] - 900 * (1 - v)); setze(e, blatt(i + 2 * v, v < 1 ? (1 - v) * 7 + 0.9 : 0.9, 0.95));
    });
  }
};

/* ---- 242 Umlaufbahn ------------------------------------------------------ */
const p29Bahn = {
  n: 300,
  baue(svg) {
    const M = this.M = [960, 500], n = this.n;
    this.bahnen = [[300, 88], [545, 172], [800, 262]];                 // Halbachsen: innen, Mitte, außen
    svg.innerHTML = grund("p29b-r", `<g transform="translate(${M})"></g>`);
    const w = svg.lastElementChild, tempo = [3, 2, 1];
    this.hinten = neu(w, ""); this.fig = neu(w, ""); this.vorn = neu(w, "");
    // [Ding, Größe, Bahn zu Beginn, Phase, Bahn nach dem Tausch]
    this.d = [["telefon", 1.15, 0, 0.1, 2], ["kalender", 0.95, 1, 0.2, 1], ["tasse", 1.3, 1, 0.7, 1], ["umschlag", 1.35, 2, 0.05, 0], ["ordner", 1.1, 2, 0.34, 2], ["buch", 1.15, 2, 0.58, 2], ["pflanze", 0.95, 2, 0.8, 2]].map(([k, g, a, ph, b]) => {
      const e = neu(this.vorn, `<g><g>${teil(k, "p29b-r")}</g></g>`), m = mitteVon(e.firstChild.firstChild);
      e.firstChild.firstChild.setAttribute("transform", `translate(${r1(-m[0])} ${r1(-m[1])})`);
      if (k === "umschlag") neu(e.firstChild, `<g transform="translate(20 -14)">${rechteck(-22, -22, 44, 44, GRUEN, 4)}${haken(0, 0, 30, 6)}</g>`);
      // Lage zwischen den Bahnen und aufsummierter Winkel, damit das Tempo mit der Bahn wechselt
      const lage = f => mische(a, b, weg(f, 86, 34) - weg(f, 236, 34)), winkel = [0];
      for (let f = 0; f < n; f++) { const q = lage(f + 0.5), i = Math.min(Math.floor(q), 1); winkel.push(winkel[f] + mische(tempo[i], tempo[i + 1], q - i) * PI2 / n); }
      const rest = Math.round(winkel[n] / PI2) * PI2 / winkel[n];
      return { e, k, g, lage, winkel: winkel.map(x => x * rest + ph * PI2) };
    });
    this.linien = neu(w, "", this.hinten);
  },
  zeige(f) {
    const im = (q, a) => { const i = Math.min(Math.floor(q), 1), v = q - i; return [mische(this.bahnen[i][0], this.bahnen[i + 1][0], v) * Math.cos(a), mische(this.bahnen[i][1], this.bahnen[i + 1][1], v) * Math.sin(a)]; };
    let g = "", v = "";
    this.bahnen.forEach(([a, b], i) => { const st = ` fill="none"${linie([6, 4, 3][i])} stroke-dasharray="${["26 14", "16 14", "6 14"][i]}"`; g += `<path d="M${-a},0A${a},${b} 0 0 1 ${a},0"${st}/>`; v += `<path d="M${a},0A${a},${b} 0 0 1 ${-a},0"${st}/>`; });
    setze(this.linien, g + v);
    let brief = 0;
    const folge = this.d.map(o => { const w = o.winkel[f], p = im(o.lage(f), w), t = p[1] / 262; if (o.k === "umschlag") brief = w; schiebe(o.e, p[0], p[1] - 22, ` scale(${(o.g * (1 + 0.22 * t)).toFixed(3)})`); return [p[1], o.e]; });
    folge.sort((a, b) => a[0] - b[0]).forEach(([y, e]) => { const z = y < 0 ? this.hinten : this.vorn; z.append(e); });
    // Die Figur sieht dem grünen Brief nach und freut sich, solange er nah ist
    schiebe(this.fig, 0, 222);
    const x = Math.cos(brief), y = Math.sin(brief), nah = f > 122 && f < 236;
    const r = y > 0 || Math.abs(x) > 0.6 ? (x > 0.8 ? "r90" : x > 0.25 ? "r45" : x < -0.8 ? "r270" : x < -0.25 ? "r315" : "r0") : x > 0 ? "r90" : "r270";
    setze(this.fig, nah ? figur("bahn", "winkt", f < 224 ? (f - 122) / 2 : (235 - f) / 2) : figur("bahn", r));
  }
};

/* ---- 244 Unter dem Mikroskop --------------------------------------------- */
const p29Mikroskop = {
  n: 270,
  baue(svg) {
    const X = this.X = 1290, Y = this.Y = 470, R = this.R = 408, s = this.s = 3;
    svg.innerHTML = grund("p29c-r", `<defs><clipPath id="p29c-l"><circle cx="${X}" cy="${Y}" r="${R}"/></clipPath><clipPath id="p29c-i"><circle r="1"/></clipPath></defs>
      <path d="M452,716L${X - 214},${Y - 348}M452,722L${X - 150},${Y + 380}"${linie(4)} stroke-dasharray="14 12"/>
      <g></g><g clip-path="url(#p29c-l)"><rect x="${X - R}" y="${Y - R}" width="${2 * R}" height="${2 * R}" fill="${WEISS}"/><g></g><g transform="translate(${X} ${Y})"><circle/><g clip-path="url(#p29c-i)"><rect x="-500" y="-500" width="1000" height="1000" fill="${PAPIER}"/><g></g></g></g></g>
      <circle cx="${X}" cy="${Y}" r="${R}" fill="none" stroke="${INK}" stroke-width="30"/><circle cx="${X}" cy="${Y}" r="${R}" fill="none" stroke="${WEISS}" stroke-width="17"/>`);
    const g = svg.querySelectorAll("svg > g"), q = g[1].children;
    this.mikro = g[0]; this.fasern = q[1]; this.punkt = q[2].children[0]; this.innen = q[2].children[1].children[1]; this.loch = svg.querySelector("#p29c-i circle");
    // Mikroskop von der Seite: Fuß, Arm, Tisch mit Blatt, Tubus
    this.mikro.innerHTML = `<g transform="translate(400 0)">${vieleck([[-190, 850], [180, 850], [180, 800], [70, 786], [-190, 786]], "url(#p29c-r)", 6)}${vieleck([[-176, 786], [-176, 430], [-96, 330], [30, 330], [30, 392], [-66, 392], [-112, 452], [-112, 786]], WEISS, 6)}
      ${rechteck(-112, 736, 260, 26, WEISS, 6)}<path d="M52,784V762M20,784H84"${linie(6)}/><g class="b">${rechteck(-30, 720, 160, 15, WEISS, 5)}<rect x="40" y="712" width="24" height="9"/></g>
      <g class="t">${rechteck(16, 214, 72, 300, WEISS, 6)}${rechteck(6, 170, 92, 46, "url(#p29c-r)", 6)}${rechteck(4, 514, 96, 46, INK, 6)}${vieleck([[22, 560], [82, 560], [70, 640], [34, 640]], WEISS, 6)}${rechteck(40, 640, 24, 34, "url(#p29c-r)", 5)}</g>
      <g class="k"><circle r="40" fill="${WEISS}"${linie(6)}/><path d="M0,-40V-18M35,20L16,9M-35,20L-16,9"${linie(6)}/></g></g>`;
    this.tubus = this.mikro.querySelector(".t"); this.knopf = this.mikro.querySelector(".k");
    let d = ""; for (let i = 0; i < 26; i++) { const x = (zufall(i) - 0.5) * 900, y = (zufall(i + 50) - 0.5) * 900, w = zufall(i + 90) * 6; d += `M${r1(x)},${r1(y)}q${r1(40 * Math.cos(w))},${r1(40 * Math.sin(w))} ${r1(76 * Math.cos(w + 0.5))},${r1(76 * Math.sin(w + 0.5))}`; }
    this.fasern.innerHTML = `<g><path d="${d}" fill="none"${linie(2.5)} stroke-linecap="round"/></g>`;
    // die kleine Werkstatt: zwei Förderbänder, Schreibtisch, Stempelplatz, Wagen
    const i = this.innen, id = "p29c-r", band = l => kasten(-9, l, 0, 18, 0.9, 13, s, `url(#${id})`, WEISS);
    let fugen = ""; for (let r = -8; r < 9; r += 1) for (let l = -8; l < 9; l += 2) fugen += `M${ecken([ipw(r, l + (r % 2 ? 1 : 0), 0, s)])}l14,7`;
    i.innerHTML = `${strich(fugen, 2)}${stelle("regal", id, -4.4, -3.4, 0, s, 3)}${stelle("server", id, -5.0, 0.7, 0, s, 3)}<g></g>${band(-1.9)}<g></g><g></g>${stelle("tisch", id, -2.2, 0.6, 0, s, 3)}${stelle("laptop", id, -1.5, 0.8, 24, s, 3)}<g></g>${band(3.4)}<g></g><g></g><g></g>`;
    const k = [...i.children].filter(e => e.tagName === "g" && !e.hasAttribute("transform")); [this.bote, this.blA, this.stempler, this.tippt, this.blB, this.karton, this.presse] = k;
  },
  zeige(f) {
    // Zoom auf den Punkt, am Ende springt das Bild zurück
    const u = weg(f, 34, 74), rueck = weg(f, 246, 22), v = u * (1 - rueck), Z = Math.pow(46, v), rp = 11 * Z, rand = Math.min(rp, 5 + 0.075 * rp), r = Math.max(rp - rand, 0.01), s = this.s, T = f % 270;
    this.fasern.setAttribute("transform", `translate(${this.X} ${this.Y}) scale(${r1(0.8 * Math.pow(Z, 0.8) * 10) / 10})`);
    this.punkt.setAttribute("r", r1(rp)); this.loch.setAttribute("r", rp < 30 ? 0.01 : r1(r));
    this.innen.setAttribute("transform", `scale(${Math.max(Z / 46, 0.02).toFixed(4)})`);
    this.tubus.setAttribute("transform", `translate(0 ${r1(26 * v)})`); schiebe(this.knopf, -134, 600, ` rotate(${r1(300 * v)})`);
    // Bänder: Blätter hin, Kartons her
    let a = "", b = "";
    for (let i = 0; i < 9; i++) { const q = -9 + ((i * 2 + T / 15) % 18), fertigB = q > 1.0; a += `<g transform="${boden(q, -1.75, 13, s)}"><path d="M0,0H.8V.6H0Z" fill="${WEISS}" stroke="${INK}" stroke-width=".04"/><path d="M.12,.2H.6M.12,.4H.4" stroke="${INK}" stroke-width=".05"/>${fertigB ? `<path d="M.48,.12h.24v.24h-.24Z"/>` : ""}</g>`; }
    for (let i = 8; i >= 0; i--) { const q = 9 - ((i * 2 + T / 15) % 18); b = stelle("karton", "p29c-r", q, 3.5, 13, s, 3) + b; }
    setze(this.blA, a); setze(this.blB, [...Array(9).keys()].map(i => 9 - ((i * 2 + T / 15) % 18)).sort((x, y) => x - y).map(q => stelle("karton", "p29c-r", q, 3.5, 13, s, 3)).join(""));
    // stempeln im Takt des Bands, tippen, Wagen schieben
    const takt = T % 30, hieb = takt < 8 ? takt / 2 : takt < 12 ? 3 : Math.max(3 - (takt - 12) / 3, 0);
    schiebe(this.stempler, ...ipw(0.2, -2.6, 0, s)); setze(this.stempler, "");
    const p = ipw(0.95, -1.45, 13 + 30 * (1 - Math.min(hieb / 3, 1)), s);
    setze(this.presse, "");
    setze(this.stempler, `<g transform="translate(${r1(p[0] - ipw(0.2, -2.6, 0, s)[0])} ${r1(p[1] - ipw(0.2, -2.6, 0, s)[1])})"><path d="M0,-260V-60"${linie(16)}/><path d="M0,-260V-60" stroke="${WEISS}" stroke-width="8"/>${kasten(-0.3, -0.3, 0, 0.6, 0.6, 12, s, INK, WEISS, WEISS, 3)}</g>`);
    schiebe(this.tippt, ...ipw(-0.6, 2.5, 0, s)); setze(this.tippt, figur("mikro", "tippt", Math.floor(T / 5) % 2));
    const q = -6 + ((T / 27.77 + 5.5) % 13.5), g = ipw(q, 5.4, 0, s); schiebe(this.karton, ...g);
    setze(this.karton, figur("mikro", "geht", gangB(T / 27.77)) + stelle("wagen", "p29c-r", 0.75, -0.6, 0, s, 3));
    const q2 = 7 - ((T / 27.77 + 3) % 13.5); schiebe(this.bote, ...ipw(q2, -3.2, 0, s)); setze(this.bote, figur("mikro", "kommt", gangB(T / 27.77)));
  }
};

/* ---- 245 Reagenzglas ----------------------------------------------------- */
const p29Reagenz = {
  n: 264,
  baue(svg) {
    svg.innerHTML = grund("p29d-r", `<defs><pattern id="p29d-s" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="${WEISS}"/><rect width="5" height="18"/></pattern>
      <pattern id="p29d-m" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="${WEISS}"/><rect width="4" height="18"/><rect width="18" height="4"/></pattern>
      <clipPath id="p29d-k"><path d="M905,330V470L730,800H1190L1015,470V330Z"/></clipPath></defs>
      <path d="M300,836H1620"${linie(6)}/><g></g><g></g><g></g><g></g><g></g>`);
    [this.kolben, this.werk, this.schaum, this.links, this.rechts] = svg.querySelectorAll("svg > g");
    // das neue Ding: Laptop, auf dem Bildschirm das Rathaus
    const k = linie(1.7), saeulen = [18, 28, 68, 78].map(x => `<rect x="${x}" y="33" width="4.5" height="17" fill="${WEISS}"${k}/>`).join("");
    this.werk.innerHTML = `${teil("laptop", "p29d-r")}<g transform="matrix(1.531 -.766 .242 1.497 -219.1 -68.2)"><path d="M43,18V5H57V18" fill="${WEISS}"${k}/><circle cx="50" cy="10.5" r="3.2" fill="none"${k}/><path d="M10,30L50,15L90,30Z" fill="url(#p29d-r)"${k}/><path d="M13,30H87V52H13Z" fill="${WEISS}"${k}/>${saeulen}<path d="M41,52V37H59V52Z" fill="${GRUEN}"${k}/><path d="M50,37V52M8,55H92"${k}/></g>`;
    this.l = MASS["p29-laptop"];
    // Schaumblasen: Haufen über dem Kolben, dann über die Schultern hinab
    this.b = []; for (let i = 0; i < 150; i++) { const q = zufall(i), t = i / 150, seite = i % 2 ? 1 : -1; this.b.push({ t, x: 960 + seite * (20 + (60 + 320 * t) * Math.sqrt(q)) * (0.5 + 0.7 * t), y: mische(330, 800, Math.pow(zufall(i + 200), 0.8) * Math.min(t * 1.6, 1)) - 60 * (1 - t) * zufall(i + 9), r: 22 + 34 * zufall(i + 400), k: i }); }
    for (let i = 0; i < 90; i++) { const v = zufall(i + 700); this.b.push({ t: 0.35 + 0.5 * v, x: 960 + (zufall(i + 800) - 0.5) * (260 + 460 * v), y: 520 + 310 * v, r: 34 + 26 * zufall(i + 900), k: i + 300 }); }
    this.b.forEach(o => { o.y = Math.min(o.y, 836 - o.r); }); this.b.sort((a, b) => a.y - b.y);
  },
  glas(seite, f) {
    // Hand mit Reagenzglas: kommt herein, kippt, geht wieder; Mündung bei (0, 0)
    const da = weg(f, 4 + seite * 6, 22) - weg(f, 112 + seite * 6, 20), kipp = weg(f, 40 + seite * 14, 18) - weg(f, 96 + seite * 6, 14), q = seite ? 1 : -1;
    const w = mische(12, 112, kipp), leer = anteil(f, 52 + seite * 14, 40), muster = seite ? "p29d-s" : "p29d-r", rad = w * Math.PI / 180;
    // Glas in eigener Lage: Mündung oben bei (0, 0), Länge 300, Breite 76; der Spiegel bleibt waagerecht
    const L = 300, B = 38, ho = L * (1 - leer) * 0.72 + 2, inhalt = [];
    const rohr = [[-B, 0], [-B, L - 30], [-B + 22, L], [B - 22, L], [B, L - 30], [B, 0]], n = [Math.sin(rad), Math.cos(rad)];   // n: „unten“ im Glas
    // Schnitt des Rohrs mit der Halbebene unterhalb des Spiegels
    const wert = p => p[0] * n[0] + p[1] * n[1]; let lo = -400, hi = 400; const schnitt = c => { const a = []; rohr.forEach((p, i) => { const r = rohr[(i + 1) % rohr.length], u = wert(p) - c, v = wert(r) - c; if (u >= 0) a.push(p); if (u * v < 0) { const t = u / (u - v); a.push([mische(p[0], r[0], t), mische(p[1], r[1], t)]); } }); return a; };
    const inh = a => Math.abs(a.reduce((s, p, i) => { const r = a[(i + 1) % a.length]; return s + p[0] * r[1] - r[0] * p[1]; }, 0) / 2), ziel = ho * 2 * B;
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (inh(schnitt(m)) > ziel) lo = m; else hi = m; }
    const fl = schnitt(lo), arm = [[-20, 190], [-330, 330], [-1300, 420]];
    // Mündung über dem Hals des Kolbens
    const mx = 960 + q * mische(150, 34, kipp) + q * 900 * (1 - da), my = mische(230, 262, kipp) - 60 * (1 - da);
    const hand = `<g transform="rotate(${r1(w * 0.86)} 0 170)">${glied([[36, 176], [300, 236], [1500, 380]], 92)}</g>`, finger = [0, 1, 2].map(i => glied([[-52, 128 + i * 44], [34, 124 + i * 44]], 36)).join("");
    return { svg: da > 0.01 ? `<g transform="translate(${r1(mx)} ${r1(my)}) scale(${-q} 1) scale(-1 1) scale(1 1)"><g transform="rotate(${r1(-w)}) translate(0 0)">${hand}${vieleck(rohr, WEISS, 6)}${leer < 1 ? vieleck(fl, `url(#${muster})`, 4) : ""}${strich(`M-50,0H50`, 12)}<path d="M-24,40V230"${linie(4)}/>${finger}</g></g>` : "", giesst: kipp > 0.93 && leer > 0 && leer < 1, mx, my, muster };
  },
  zeige(f) {
    const a = this.glas(0, f), b = this.glas(1, f); setze(this.links, a.svg); setze(this.rechts, b.svg);
    const voll = 0.34 * anteil(f, 56, 40) + 0.34 * anteil(f, 70, 40), kocht = anteil(f, 100, 24), y = mische(800, 420, Math.min(voll * 1.25 + 0.25 * kocht, 1)), misch = anteil(f, 72, 30);
    const zeigt = f < 150, wackel = f > 104 && f < 150 ? 5 * Math.sin(f * 1.9) * kocht : 0;
    let g = "";
    if (zeigt) {
      const fuell = m => { let p = `M700,${r1(y)}`; for (let i = 0; i <= 10; i++) p += `L${700 + i * 52},${r1(y + (i % 2 ? 1 : -1) * (3 + 9 * kocht) * Math.sin(f * 0.8 + i))}`; return `<path clip-path="url(#p29d-k)" d="${p}V830H700Z" fill="url(#${m})"${linie(5)}/>`; };
      g += `<path d="M905,330V470L730,800H1190L1015,470V330Z" fill="${WEISS}"/>` + (voll > 0 ? fuell(misch > 0 ? "p29d-m" : "p29d-r") : "");
      for (const o of [a, b]) if (o.giesst) g += `<path d="M${r1(o.mx - 8 + (o === a ? 4 : -4))},${r1(o.my + 6)}L${o === a ? 948 : 972},${r1(o.my + 60)}V${r1(y)}" fill="none" stroke="${INK}" stroke-width="28"/><path d="M${r1(o.mx - 8 + (o === a ? 4 : -4))},${r1(o.my + 6)}L${o === a ? 948 : 972},${r1(o.my + 60)}V${r1(y)}" fill="none" stroke="url(#${o.muster})" stroke-width="18"/>`;
      if (voll > 0.05) for (let i = 0; i < 12; i++) { const v = (f / 26 + zufall(i)) % 1, by = mische(785, y + 14, v), x = 960 + (zufall(i + 30) - 0.5) * 300 * (by - 380) / 420; g += `<circle cx="${r1(x)}" cy="${r1(by)}" r="${r1(7 + 12 * zufall(i + 60) * (0.4 + kocht))}" fill="${WEISS}"${linie(4)}/>`; }
      g += `<path d="M905,330V470L730,800H1190L1015,470V330"${linie(8)} fill="none"/><path d="M888,330H1032"${linie(14)}/><path d="M876,560h40M838,632h40M800,704h40"${linie(5)}/>`;
      g = `<g transform="rotate(${r1(wackel * 0.4)} 960 836)">${g}</g>`;
    }
    setze(this.kolben, g);
    zeig(this.werk, !zeigt);
    if (!zeigt) {
      const auf = 1 + 0.06 * Math.sin(Math.PI * anteil(f, 168, 14)), s = 11, [la, lb, lh] = this.l, m = ipw(la / 2, lb / 2, 0, s);
      schiebe(this.werk, 960, 836, ` scale(${(1.45 * auf).toFixed(3)}) translate(${r1(-m[0])} ${r1(-m[1] - 78)})`);
    }
    // Schaum: quillt heraus, begräbt den Kolben, fällt in sich zusammen
    let q = "";
    for (const o of this.b) { const auf = weg(f, 112 + 34 * o.t, 14), ab = weg(f, 156 + 40 * (1 - o.t) + 10 * zufall(o.k + 70), 12), r = o.r * auf * (1 - ab); if (r > 1) q += `<circle cx="${r1(mische(960, o.x, auf))}" cy="${r1(mische(330, o.y, auf) + 3 * Math.sin(f * 0.5 + o.k))}" r="${r1(r)}" fill="${WEISS}"${linie(4.5)}/>`; }
    setze(this.schaum, q);
  }
};

/* ---- 248 Tauziehen ------------------------------------------------------- */
const p29Tauziehen = {
  n: 252,
  baue(svg) {
    const B = this.B = 826;
    svg.innerHTML = grund("p29e-r", `<g></g><g></g><g></g><g></g><g></g>`);
    const g = svg.querySelectorAll("svg > g"); [this.zimmer, this.blatt, this.a, this.b] = g; this.vor = g[4];
    // Zimmer im Schnitt mit zwei Türöffnungen
    this.zimmer.innerHTML = `${rechteck(300, 190, 1320, B - 190, WEISS, 0)}<path d="M0,${B}H1920"${linie(7)}/><g transform="translate(960 330)">${rechteck(-120, -84, 240, 168, PAPIER, 6)}<path d="M0,-84V84M-120,0H120"${linie(5)}/><path d="M-140,92H140"${linie(9)}/></g>
      <path d="M460,192v70"${linie(5)}/>${vieleck([[424, 300], [496, 300], [478, 262], [442, 262]], WEISS, 5)}<path d="M1460,192v70"${linie(5)}/>${vieleck([[1424, 300], [1496, 300], [1478, 262], [1442, 262]], WEISS, 5)}`;
    this.vor.innerHTML = [260, 1620].map(x => rechteck(x, 150, 44, 226, "url(#p29e-r)", 6)).join("") + rechteck(236, 116, 1448, 44, WEISS, 6) + `<path d="M260,376V${B}M304,376V${B}M1620,376V${B}M1664,376V${B}"${linie(3)} stroke-dasharray="4 13"/>`;
    this.hand = -238; this.reicht = {};
    for (const n of ["steht", "zieht", "geht", "fliegt"]) this.reicht[n] = SPUR[P + "zug-a"][n].map((_, i) => { const r = rahmen(svg, "zug-a", n, i); return r[0] + r[2] - 46; });
  },
  zeige(f) {
    // halber Abstand der Hände: Ringen, dann immer schneller auseinander, am Ende schnellt alles zurück
    const ring = 34 * Math.sin(f * 0.2) * anteil(f, 8, 10) * (1 - anteil(f, 60, 20)), lang = 1050 * Math.pow(anteil(f, 62, 118), 1.35), zurueck = weg(f, 206, 13);
    const halb = 130 + lang * (1 - zurueck), m = 960 + (f < 90 ? ring : 0), y = this.B + this.hand, prall = f >= 206 && f < 232;
    const stand = f < 8 ? ["steht", 0] : f < 62 ? ["zieht", 2.5 + 2.5 * Math.sin(f * 0.2)] : f < 184 ? ["geht", 11 - gangP(lang, 2.5) % 12] : f < 206 ? ["zieht", 3 + 2 * Math.sin(f * 0.5)] : prall ? ["fliegt", 0] : ["steht", 0];
    const st2 = f >= 8 && f < 62 ? ["zieht", 2.5 - 2.5 * Math.sin(f * 0.2)] : stand;
    setze(this.a, figur("zug-a", ...stand)); setze(this.b, figur("zug-b", ...st2));
    const weit = ([n, i]) => this.reicht[n][Math.min(Math.max(Math.floor(i), 0), this.reicht[n].length - 1)];
    schiebe(this.a, m - halb - weit(stand), this.B + 14); schiebe(this.b, m + halb + weit(st2), this.B + 14);
    // das Dokument: immer mehr Text kommt zum Vorschein, straff und leicht zitternd
    const h = 236 - 40 * Math.min(lang * (1 - zurueck) / 700, 1), zit = f > 20 && f < 206 ? 3 * Math.sin(f * 1.7) : 0, x0 = m - halb, x1 = m + halb, wel = prall ? 26 * Math.cos((f - 206) * 0.9) * (1 - anteil(f, 210, 22)) : 0;
    const Q = (dy) => `M${r1(x0)},${r1(y + dy)}Q${r1(m)},${r1(y + dy + wel + zit)} ${r1(x1)},${r1(y + dy)}`;
    let z = "", zeilen = 5;
    for (let i = 0; i < zeilen; i++) { const yy = y - h / 2 + h * (i + 1) / (zeilen + 1) + zit * 0.5 + wel * 0.5; for (let k = -12; k < 12; k++) { const a = m + k * 190 + 20, e = a + 150 * (0.55 + 0.45 * zufall(k * 7 + i + 90)); const p = Math.max(a, x0 + 26), q = Math.min(e, x1 - 26); if (q > p) z += `M${r1(p)},${r1(yy)}H${r1(q)}`; } }
    setze(this.blatt, `<path d="${Q(-h / 2)}V${r1(y + h / 2)}Q${r1(m)},${r1(y + h / 2 + wel + zit)} ${r1(x0)},${r1(y + h / 2)}Z" fill="${WEISS}"${linie(6)}/>${strich(z, 6)}`);
  }
};

/* ---- 249 Punkttafel ------------------------------------------------------ */
const p29Punkte = {
  n: 246,
  baue(svg) {
    svg.innerHTML = grund("p29f-r", `<g></g><g></g><g></g><g></g>`);
    const g = [...svg.querySelectorAll("svg > g")]; this.p = g.slice(0, 3); this.X = [430, 940, 1450];
    g[3].innerHTML = `${rechteck(150, 716, 1620, 44, WEISS, 7)}${rechteck(190, 760, 1540, 170, "url(#p29f-r)", 7)}<path d="M703,760V930M1217,760V930"${linie(5)}/>`;
    this.p.forEach(q => { q.innerHTML = "<g></g><g></g>"; });
    const r = rahmen(svg, "jury-a", "zeigt", 4); this.hand = [r[0] + r[2] - 34, r[1] + 58];
  },
  zeige(f) {
    const AB = [26, 48, 74], WEG = [212, 216, 220], T = ["9", "9", "9"];
    this.p.forEach((q, i) => {
      schiebe(q, this.X[i], 878);
      const N = "jury-" + "abc"[i], hoch = weg(f, AB[i], 14) - weg(f, WEG[i], 14), dreh = i === 2 ? 180 * (1 - weg(f, 164, 14)) : 0, runter = i === 2 ? weg(f, 152, 10) - weg(f, 172, 10) : 0;
      let s;
      if (f < AB[i]) s = figur(N, "ruht"); else if (f >= WEG[i]) s = figur(N, "zeigt", 4 - (f - WEG[i]) / 2.4);
      else if (i < 2 && f >= 100 && f < 176) s = figur(N, "schaut"); else if (i === 2 && f >= 132 && f < 176) s = figur(N, "merkt", (f - 132) / 2); else if (f >= 180) s = figur(N, "lacht", f < WEG[i] - 12 ? (f - 180) / 2 : (WEG[i] - f) / 2.4);
      else s = figur(N, "zeigt", (f - AB[i]) / 2.4);
      if (f >= 238) s = figur(N, "ruht");
      setze(q.children[1], s);
      // Tafel am Stiel; die dritte steht auf dem Kopf, der Strich gehört unter die Ziffer
      const [hx, hy] = this.hand, y = hy + 620 * (1 - hoch) + 60 * runter, wipp = hoch > 0.98 ? 1.5 * Math.sin(f * 0.12 + i * 2) : 0;
      const karte = `${rechteck(-98, -124, 196, 248, WEISS, 8)}${schrift(T[i], 0, 44, 250)}<path d="M-52,104H52"${linie(9)}/>`;
      setze(q.children[0], ""); if (!q.k) q.k = neu(q, "");
      zeig(q.k, hoch > 0.01);
      setze(q.k, `<path d="M0,6V-96"${linie(22)}/><path d="M0,6V-96" stroke="${WEISS}" stroke-width="11"/><g transform="translate(0 -190) rotate(${r1(dreh)}) scale(${(Math.abs(Math.cos(0)) || 1)} 1)">${karte}</g>${glied([[-15, 4], [15, 0]], 26)}`);
      schiebe(q.k, hx, y, ` rotate(${r1(8 + wipp)})`);
    });
  }
};

/* ---- 250 Tischtennis mit einem Vorgang ----------------------------------- */
const p29Tennis = {
  n: 240,
  baue(svg) {
    const s = this.s = 4.5, id = "p29g-r";
    svg.innerHTML = grund(id, `<g transform="translate(960 205)">${kasten(0, 0, -12, 6.9, 6.9, 12, s, `url(#${id})`, PAPIER)}</g>`);
    const w = svg.lastElementChild; this.c = neu(w, ""); this.a = neu(w, ""); this.b = neu(w, "");
    neu(w, stelle("tisch3", id, 1.5, 4.1, 0, s, 3) + stelle("tisch3", id, 3.9, 1.7, 0, s, 3) + stelle("buch", id, 1.55, 4.55, 24, s) + stelle("tasse", id, 3.05, 4.5, 24, s) + stelle("tasse", id, 5.45, 2.1, 24, s) + stelle("buch", id, 3.95, 2.15, 24, s)); this.schatten = neu(w, ""); this.akte = neu(w, "");
    this.sa = neu(w, ""); this.sb = neu(w, "");
    this.A = ipw(0.8, 5.9, 0, s); this.B = ipw(5.9, 0.8, 0, s); this.C = ipw(1.65, 1.65, 0, s);
    const r = rahmen(svg, "tennis-a", "schlaegt", 3); this.hand = [r[0] + r[2], -238];
  },
  zeige(f) {
    const D = 24, T = f % this.n, k = Math.floor(T / D), u = (T % D) / D, hin = k % 2 === 0, lob = k === 7 || k === 4, x0 = this.A[0] + this.hand[0] + 34, x1 = this.B[0] - this.hand[0] - 34, y = this.A[1] + this.hand[1];
    // Flug: Schlag, Aufsetzer auf dem Tisch gegenüber, weiter zum Schläger
    const v = u < 0.68 ? u / 0.68 : (u - 0.68) / 0.32, p0 = hin ? x0 : x1, p1 = hin ? x1 : x0, mitte = mische(p0, p1, 0.74), tisch = y + 104;
    const x = u < 0.68 ? mische(p0, mitte, v) : mische(mitte, p1, v), h = lob ? 300 : 108, yy = u < 0.68 ? mische(y, tisch, v * v) - h * 4 * v * (1 - v) * 0.8 : mische(tisch, y, v) - 40 * 4 * v * (1 - v) * 0.6;
    const wx = (hin ? 1 : -1) * 360 * (u < 0.68 ? v : 1 + 0.4 * v);
    setze(this.akte, `<g transform="translate(${r1(x)} ${r1(yy - 26)}) rotate(${r1(wx)})">${vieleck([[-46, -36], [-14, -36], [-6, -26], [46, -26], [46, 36], [-46, 36]], "url(#p29g-r)", 5)}${rechteck(-37, -15, 74, 46, WEISS, 4)}<path d="M-26,-1H24M-26,14H8"${linie(5)}/></g>${u >= 0.68 && u < 0.86 ? strich(`M${r1(mitte - 34)},${tisch + 4}l-24,-12M${r1(mitte + 34)},${tisch + 4}l24,-12`, 5) : ""}`);
    // Schläge: ausholen, treffen, zurück; Schläger sind Klemmbretter
    const schlag = (wer, ab) => { const t = ((T - ab) % (2 * D) + 2 * D) % (2 * D), q = t >= 2 * D - 8 ? (t - 2 * D + 8) / 2 : t < 8 ? 3 - t / 2 : -1; return q < 0 ? [figur(wer, "ruht"), 0] : [figur(wer, "schlaegt", q), Math.min((q + 1) / 4, 1)]; };
    const [fa, ua] = schlag("tennis-a", 0), [fb, ub] = schlag("tennis-b", D);
    setze(this.a, fa); schiebe(this.a, ...this.A); setze(this.b, fb); schiebe(this.b, ...this.B);
    const brett = (g, P0, q, u) => { const e = [mische(88, this.hand[0] - 6, u), mische(-210, this.hand[1] + 2, u)]; schiebe(g, P0[0] + q * e[0], P0[1] + e[1], ` scale(${q} 1) rotate(${r1(mische(-14, 14, u))})`); setze(g, `<path d="M0,14V-26"${linie(16)}/>${rechteck(-26, -122, 52, 98, WEISS, 5)}${rechteck(-13, -128, 26, 16, INK, 3)}${strich("M-15,-92H15M-15,-74H15M-15,-56H4", 4)}${glied([[-7, 4], [7, 2]], 16)}`); };
    brett(this.sa, this.A, 1, ua); brett(this.sb, this.B, -1, ub);
    // Wer auf den Vorgang wartet, schaut hin und her
    schiebe(this.c, ...this.C);
    const l = (x - this.A[0]) / (this.B[0] - this.A[0]);
    setze(this.c, k === 8 || k === 9 ? figur("tennis-c", "zuckt", T < 218 ? (T - 192) / 2 : (236 - T) / 2) : lob && u > 0.1 && u < 0.6 ? figur("tennis-c", "hoch") : figur("tennis-c", l < 0.38 ? "links" : l > 0.62 ? "rechts" : "mitte"));
  }
};

/* ---- 251 Hochsprung ------------------------------------------------------ */
const p29Hochsprung = {
  n: 270,
  baue(svg) {
    const s = this.s = 3.3, id = "p29h-r", O = this.O = [560, 300];
    svg.innerHTML = grund(id, `<g transform="translate(${O})">${kasten(0, 0, -12, 13, 5, 12, s, `url(#${id})`, PAPIER)}</g>`);
    const w = svg.lastElementChild; let d = ""; for (let i = 0; i < 6; i++) d += `M${ecken([ipw(0.8 + i * 0.75, 2.5, 0, s)])}L${ecken([ipw(1.15 + i * 0.75, 2.5, 0, s)])}`;
    neu(w, strich(d, 5)); this.R = 5.9; this.L = [0.7, 4.3];
    this.hinten = neu(w, this.staender(this.L[0])); this.matte = neu(w, kasten(6.6, 1.1, 0, 3.1, 2.8, 13, s, `url(#${id})`) + flaeche([[6.6, 2.5, 13], [9.7, 2.5, 13]], s, "none", 3));
    this.fh = neu(w, ""); this.latte = neu(w, ""); this.vorn = neu(w, this.staender(this.L[1])); this.fv = neu(w, ""); this.lampe = neu(w, "");
    // Matte liegt hinter der Latte: Reihenfolge ist Ständer, Figur davor, Latte, Ständer, Matte, Figur danach
    w.insertBefore(this.matte, this.fv);
  },
  staender(l) {
    const s = this.s, R = this.R, p = z => ipw(R, l, z, s); let d = ""; for (let z = 10; z < 118; z += 10) { const q = p(z); d += `M${r1(q[0])},${r1(q[1])}h${z % 30 ? 12 : 22}`; }
    return kasten(R - 0.45, l - 0.35, 0, 0.9, 0.7, 5, s, `url(#p29h-r)`) + kasten(R - 0.07, l - 0.07, 5, 0.14, 0.14, 115, s, INK, WEISS, WEISS, 3.5) + strich(d, 3);
  },
  zeige(f) {
    const s = this.s, R = this.R, z = 44 + 24 * weg(f, 26, 16) + 32 * weg(f, 70, 18) - 56 * weg(f, 246, 18), wackelt = f > 88 && f < 100 ? 2 * Math.sin(f * 2) : 0;
    // Latte: weiß mit Tintenfeldern
    const [l0, l1] = this.L, q = l => ipw(R + 0.12, l, z, s); let g = `<path d="M${ecken([q(l0 - 0.35)])}L${ecken([q(l1 + 0.35)])}"${linie(18)}/><path d="M${ecken([q(l0 - 0.3)])}L${ecken([q(l1 + 0.3)])}" stroke="${WEISS}" stroke-width="9"/>`;
    for (let i = 0; i < 4; i++) g += `<path d="M${ecken([q(l0 + 0.15 + i * 0.95)])}L${ecken([q(l0 + 0.6 + i * 0.95)])}" stroke="${INK}" stroke-width="12"/>`;
    setze(this.latte, g); this.latte.setAttribute("transform", `translate(0 ${r1(wackelt)})`);
    for (const [e, l] of [[this.hinten, l0], [this.vorn, l1]]) { if (!e.k) e.k = neu(e, ""); setze(e.k, kasten(R - 0.16, l - 0.16, z - 5, 0.32, 0.32, 6, s, INK, WEISS, WEISS, 3)); }
    // Die Figur sieht zu, überlegt und geht darunter durch, über die Matte und hinaus auf die andere Seite
    const los = 126, je = 0.072, w = Math.min(Math.max(f - los, 0) * je, 9.2), r = 1.7 + w, steigt = 13 * (weg(f, los + (6.5 - 1.7) / je - 3, 8) - weg(f, los + (9.6 - 1.7) / je - 2, 8)), geht = f >= los && w < 9.2;
    const heim = f >= 262, F = heim ? figur("sprung", "steht") : geht ? figur("sprung", "geht", gangB(w * 1.0)) : f < 30 ? figur("sprung", "steht") : f < 48 ? figur("sprung", "schaut", (f - 30) / 2) : f < 56 ? figur("sprung", "steht") : f < 72 ? figur("sprung", "denkt", (f - 56) / 2) : f < 100 ? figur("sprung", "schaut", (f - 74) / 2) : f < 126 ? figur("sprung", "denkt", f < 116 ? (f - 100) / 2 : (125 - f) / 2) : figur("sprung", "vorn");
    const davor = heim || r < R, p = ipw(heim ? 1.7 : r, 2.5, heim ? 0 : steigt, s), z2 = davor ? this.fh : this.fv;
    setze(this.fh, davor ? F : ""); setze(this.fv, davor ? "" : F); schiebe(z2, ...p);
    // Kampfgericht: ein Schild mit Haken springt auf
    const ok = weg(f, 206, 8) - weg(f, 254, 6), m = ipw(R, l0, 122, s);
    setze(this.lampe, ok > 0.02 ? `<g transform="translate(${r1(m[0])} ${r1(m[1])}) scale(${ok.toFixed(3)})"><path d="M0,0V-20"${linie(7)}/>${rechteck(-46, -112, 92, 92, GRUEN, 6)}${haken(0, -66, 62, 12)}</g>` : "");
  }
};

Object.assign(EFFEKTE, { p29Start, p29Bahn, p29Mikroskop, p29Reagenz, p29Tauziehen, p29Punkte, p29Tennis, p29Hochsprung });
}
