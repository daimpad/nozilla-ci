/* Paket 10: Zivilgesellschaft und Gemeinwohl. Acht Entwürfe, Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
/* ---- Hilfen (in den Paketen 29 bis 31 gleich) ----------------------------
   SPUR["pNN-…"][name][i] liegt gepackt vor (bauhilfe.py, klein): hier wieder als SVG. */
const P = "p10-", fertig = new Map();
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

/* ---- 71 Unsichtbare Stützen ---------------------------------------------- */
const p10Stuetzen = {
  n: 264,
  baue(svg) {
    const s = this.s = 2.9, A = this.A = 8, id = "p10a-r", Z = this.Z = 1.5;
    this.X = 960; this.Y = 178; this.tief = 188;                       // Abstand Stadt zu Boden in Bildpunkten
    const B = this.Y + this.tief + 40;
    let fugen = ""; for (let i = 1; i < 9; i++) fugen += `M${ecken([ipw(i, 0, 0, s)])}L${ecken([ipw(i, 9.4, 0, s)])}M${ecken([ipw(0, i, 0, s)])}L${ecken([ipw(9.4, i, 0, s)])}`;
    svg.innerHTML = grund(id, `<g transform="translate(${this.X} ${B - 26})">${kasten(0, 0, -10, 9.4, 9.4, 10, s, `url(#${id})`, WEISS)}${strich(fugen, 1.6)}</g><g></g><g></g><g></g><g></g>`);
    const g = svg.querySelectorAll("svg > g"); [, this.stadt, this.pfosten, this.leute, this.brocken] = g;
    // die Stadt: Platte mit Straßenkreuz und Häusern, jedes für sich beweglich
    const weg_ = (r, l, a, b) => flaeche([[r, l], [r + a, l], [r + a, l + b], [r, l + b]], s, WEISS, 0);
    let m = ""; for (let i = 0; i < 16; i++) if (i < 7 || i > 8) m += `M${ecken([ipw(4, i / 2 + 0.1, 0, s)])}L${ecken([ipw(4, i / 2 + 0.36, 0, s)])}M${ecken([ipw(i / 2 + 0.1, 4, 0, s)])}L${ecken([ipw(i / 2 + 0.36, 4, 0, s)])}`;
    let rand = ""; for (const [p, q] of [[3.4, 3.4], [3.4, 4.6], [4.6, 3.4], [4.6, 4.6]]) rand += `M${ecken([ipw(p, q < 4 ? 0 : 8, 0, s)])}L${ecken([ipw(p, q, 0, s)])}L${ecken([ipw(p < 4 ? 0 : 8, q, 0, s)])}`;
    neu(this.stadt, kasten(0, 0, -14, A, A, 14, s, `url(#${id})`, PAPIER) + weg_(3.4, 0.03, 1.2, 7.94) + weg_(0.03, 3.4, 7.94, 1.2) + strich(rand, 3.5) + strich(m, 3));
    const orte = [["wohnhaus", 0.6, 0.6], ["wohnblock", 2.0, 0.7], ["baum-klein", 0.8, 2.6], ["wohnhaus", 5.1, 0.7], ["hochhaus", 6.6, 0.7], ["baum-klein", 6.9, 2.5], ["wohnhaus", 0.7, 5.1], ["hochhaus", 2.1, 5.2], ["baum-klein", 2.5, 7.0], ["wohnhaus", 5.1, 5.1], ["baum-klein", 6.9, 5.2], ["wohnhaus", 6.5, 6.4], ["baum-klein", 5.2, 7.0]];
    this.haus = orte.sort((a, b) => a[1] + a[2] - b[1] - b[2]).map(([k, r, l], i) => { const e = neu(this.stadt, stelle(k, id, r, l, 0, s, s)), q = ipw(r + 0.55, l + 0.6, 0, s); return { e, q, i, hoch: k === "hochhaus" ? 1 : k === "baum-klein" ? 1.6 : 0.7 }; });
    // Tragende: links, rechts und vorn an der Ecke
    this.p = [["a", 1.9, 8.0], ["c", 8.0, 1.9], ["b", 8.0, 8.0]].map(([n, r, l]) => { const q = ipw(r, l, 0, s); return { n, x: this.X + q[0], y0: this.Y + q[1] + 14 * s, u: (r + l) / 16 }; });
    for (const p of this.p) { p.fuss = p.y0 + 133 * Z + 6; p.g = neu(this.leute, ""); schiebe(p.g, p.x, p.fuss); }
    this.becher = neu(this.leute, stelle("tasse", id, -0.18, -0.3, 0, 3, 3)); this.id = id;
  },
  zeige(f) {
    const s = this.s, Z = this.Z, LOS = 48, ZU = 178, R = 16 * 12 * s;
    // die vordere Ecke sackt weg und schwingt nach, die hintere hebt sich
    const d = f < LOS + 6 ? 0 : f < ZU ? 40 * (1 - Math.exp(-(f - LOS - 6) / 5) * Math.cos((f - LOS - 6) * 0.42)) + 5 * Math.sin((f - LOS) * 0.38) * anteil(f, LOS + 20, 20) : 40 * (1 - weg(f, ZU, 16)), k = d / (0.38 * R);
    this.k = k; const senk = u => k * R * (u - 0.62);
    this.stadt.setAttribute("transform", `matrix(1 0 0 ${(1 + k).toFixed(4)} ${this.X} ${r1(this.Y - 0.62 * R * k)})`);
    const wackelt = f < LOS + 6 ? 0 : f < ZU ? anteil(f, LOS + 6, 10) : 1 - anteil(f, ZU, 26);
    for (const h of this.haus) h.e.setAttribute("transform", wackelt ? `rotate(${r1(wackelt * 5.5 * h.hoch * Math.sin(f * 0.38 + h.i * 1.9))} ${r1(h.q[0])} ${r1(h.q[1])})` : "");
    // Figuren; Pfosten reichen von der Hand bis an die Unterkante der Platte
    const druck = f < LOS + 6 ? 0 : f < ZU ? 5 : 5 - (f - ZU) / 4, [a, c, b] = this.p; let g = "";
    const steht = druck > 0.5 ? 1 : 0;
    setze(a.g, druck > 0 ? figur("stuetze-a", "traegt", druck) : figur("stuetze-a", "traegt", 0)); setze(c.g, druck > 0 ? figur("stuetze-c", "traegt", druck) : figur("stuetze-c", "traegt", 0));
    const frei = f >= LOS && f < ZU - 8;
    schiebe(b.g, b.x + 0, b.fuss + (frei ? 26 * weg(f, LOS, 10) * (1 - weg(f, 160, 8)) : 0));
    setze(b.g, f < LOS ? figur("stuetze-b", "los") : f < 152 ? figur("stuetze-b", "los", (f - LOS) / 2) : f < 164 ? figur("stuetze-b", "schreck", (f - 152) / 2) : f < 200 ? figur("stuetze-b", "packt", (f - 164) / 2.4) : figur("stuetze-b", "ok", (f - 200) / 2));
    for (const p of this.p) for (const q of [-1, 1]) {
      const x = p.x + q * 48 * Z, uk = p.y0 - Math.abs(x - p.x) * 0 + (p.n === "a" ? (x - p.x) * 0.5 : p.n === "c" ? -(x - p.x) * 0.5 : -Math.abs(x - p.x) * 0.5) + senk(p.u), hand = p.fuss - 108 * Z + steht * 4;
      if (p.n !== "b" || !frei) g += `<path d="M${r1(x)},${r1(hand)}V${r1(uk + 2)}"${linie(24)}/><path d="M${r1(x)},${r1(hand)}V${r1(uk + 4)}" stroke="${WEISS}" stroke-width="13"/>`;
      else { // abgelegt: die Pfosten liegen neben ihm
        const u = weg(f, LOS, 11), v = weg(f, ZU - 16, 8), t = u * (1 - v), X = x + q * 74 * t, Y = mische(hand - 26, p.fuss + 10, t); g += `<g transform="translate(${r1(X)} ${r1(Y)}) rotate(${r1(q * 90 * t)})"><path d="M0,-32V32"${linie(24)}/><path d="M0,-26V26" stroke="${WEISS}" stroke-width="13"/></g>`; }
    }
    setze(this.pfosten, g);
    const tr = f >= LOS + 10 && f < 160; zeig(this.becher, tr); if (tr) schiebe(this.becher, b.x + 34 * Z * 0.5 - 22, b.fuss + 26 - 76 * Z - 16 * Math.max(Math.sin((f - 70) * 0.09), 0));
    // Brocken fallen von der vorderen Kante
    let q = ""; for (let i = 0; i < 9; i++) { const t = f - LOS - 8 - i * 9; if (t > 0 && t < 24) { const seite = i % 2 ? 1 : -1, w = 40 + 330 * zufall(i), x = this.X + seite * w, y = this.Y + R + 14 * s - w * 0.5 + 0.9 * t * t; q += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(t * 14 * seite)})">${rechteck(-9, -7, 18, 14, WEISS, 4)}</g>`; } }
    setze(this.brocken, q);
  }
};

/* ---- 72 Wachsender Kuchen ------------------------------------------------- */
const p10Kuchen = {
  n: 276,
  baue(svg) {
    const id = "p10b-r";
    svg.innerHTML = grund(id, `<path d="M110,962H1810"${linie(6)}/><path d="M640,812V962M1280,812V962"${linie(30)}/><path d="M640,812V959M1280,812V959" stroke="${WEISS}" stroke-width="18"/>${rechteck(560, 786, 800, 34, `url(#${id})`, 6)}<g></g><g></g><g></g><g></g>`);
    [this.torte, this.a, this.b, this.fern] = svg.querySelectorAll("svg > g"); schiebe(this.a, 300, 962); schiebe(this.b, 1620, 962); this.id = id;
  },
  // Punkt auf dem Rand in Schräge: Winkel in Grad, 90 ist vorn
  p(R, a, z) { const w = a * Math.PI / 180; return [R * Math.cos(w), 0.34 * R * Math.sin(w) - z]; },
  bogen(R, a, b, z, erst = "M") { let d = ""; const n = Math.max(Math.ceil(Math.abs(b - a) / 6), 1); for (let i = 0; i <= n; i++) d += (i ? "L" : erst) + ecken([this.p(R, a + (b - a) * i / n, z)]); return d; },
  mantel(R, h, a, b) { // sichtbare Außenseite zwischen zwei Winkeln: Teig, Füllung im Raster, gezackter Guss
    if (b - a < 0.5) return ""; const q = (z0, z1, fill, w) => `<path d="${this.bogen(R, a, b, z1)}${this.bogen(R, b, a, z0, "L")}Z" fill="${fill}"${linie(w)}/>`;
    let g = q(0, h, WEISS, 6) + q(h * 0.26, h * 0.36, `url(#${this.id})`, 3.5) + q(h * 0.56, h * 0.66, `url(#${this.id})`, 3.5), d = this.bogen(R, a, b, h); const st = 9, n = Math.max(Math.round((b - a) / st), 1); for (let i = n; i >= 0; i--) d += "L" + ecken([this.p(R, a + (b - a) * i / n, h * (i % 2 ? 0.75 : 0.88))]);
    return g + `<path d="${d}Z" fill="${WEISS}"${linie(5)}/>`;
  },
  sahne(R, h, a, k) { const [x, y] = this.p(R * 0.8, a, h); return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k.toFixed(2)})"><path d="M-17,4L-12,-12L-5,-13L0,-30L6,-13L12,-12L17,4L0,10Z" fill="${WEISS}"${linie(4.5)}/></g>`; },
  stueck(R, h, w) { return this.mantel(R, h, 90 - w, 90 + w) + `<path d="M0,${r1(-h)}${this.bogen(R, 90 - w, 90 + w, h, "L")}Z" fill="${WEISS}"${linie(5)}/>`; },
  zeige(f) {
    const NIMMT = [18, 68, 118, 168], WINKEL = [126, 54, 126, 54], G = 25, FLUG = 24;
    // Größe: nach jedem Stück eine Stufe mehr, mit kurzem Überschwingen
    const GR = [[130, 86], [184, 134], [240, 196], [298, 270], [366, 372]]; let st = 0; for (const t of NIMMT) { const u = anteil(f, t + 20, 14); st += u <= 0 ? 0 : u >= 1 ? 1 : haus(u) + 0.22 * Math.sin(Math.PI * u); }
    st *= 1 - weg(f, 254, 14); const i = Math.min(Math.floor(st), 3), u = st - i, R = mische(GR[i][0], GR[i + 1][0], u), h = mische(GR[i][1], GR[i + 1][1], u);
    let luecke = 0, mitte = 90; NIMMT.forEach((t, j) => { if (f >= t && f < t + 34) { luecke = G * (1 - weg(f, t + 20, 10)); mitte = WINKEL[j]; } });
    let g = `<path d="M-34,14H34L22,-8H-22Z" fill="${WEISS}"${linie(5)}/><ellipse cy="0" rx="${r1(R + 34)}" ry="${r1(0.34 * R + 18)}" fill="${WEISS}"${linie(6)}/>`;
    const a = mitte - luecke, b = mitte + luecke;
    if (luecke > 0.3) { // Schnittflächen: Schichten sind innen zu sehen
      for (const w of [a, b]) { const [x, y] = this.p(R, w, 0), z = v => `M0,${r1(-h * v)}L${r1(x)},${r1(y - h * v)}`; g += `<path d="M0,0L${r1(x)},${r1(y)}V${r1(y - h)}L0,${r1(-h)}Z" fill="${WEISS}"${linie(5)}/><path d="M0,${r1(-h * 0.26)}L${r1(x)},${r1(y - h * 0.26)}v${r1(-h * 0.1)}L0,${r1(-h * 0.36)}ZM0,${r1(-h * 0.56)}L${r1(x)},${r1(y - h * 0.56)}v${r1(-h * 0.1)}L0,${r1(-h * 0.66)}Z" fill="url(#${this.id})"${linie(3)}/>`; }
      g += this.mantel(R, h, 0, a) + this.mantel(R, h, b, 180) + `<path d="M0,${r1(-h)}${this.bogen(R, b, a + 360, h, "L")}Z" fill="${WEISS}"${linie(6)}/>`;
    } else g += this.mantel(R, h, 0, 180) + `<ellipse cy="${r1(-h)}" rx="${r1(R)}" ry="${r1(0.34 * R)}" fill="${WEISS}"${linie(6)}/>`;
    const N = 8 + 2 * Math.round(st), kr = 0.75 + 0.13 * st, sa = []; for (let j = 0; j < N; j++) { const w = 360 * j / N + 12; if (luecke < 0.3 || Math.abs(w - mitte) > luecke + 4) sa.push(w); }
    g += sa.sort((p, q) => Math.sin(p * Math.PI / 180) - Math.sin(q * Math.PI / 180)).map(w => this.sahne(R, h, w, kr)).join("");
    setze(this.torte, `<g transform="translate(960 762)">${g}</g>`);
    // Teller in beiden Händen; Stücke fliegen im Bogen dorthin und stapeln sich
    const teller = x => `<path d="M${x - 78},728L${x - 52},746H${x + 52}L${x + 78},728Z" fill="${WEISS}"${linie(5)}/>`, SK = [150, 78, 24], ziel = [[448, 726], [1472, 726], [448, 652], [1472, 652]]; let da = teller(448) + teller(1472), flug = "";
    NIMMT.forEach((t, j) => { if (f < t || f >= 254) return; const v = anteil(f, t, FLUG), e = haus(v) * 0.5 + v * 0.5, w = WINKEL[j] * Math.PI / 180, x0 = 960 + 40 * Math.cos(w), y0 = 762 + 14 * Math.sin(w), R0 = GR[j][0], h0 = GR[j][1], k = Math.min(e * 1.3, 1), rr = mische(R0, SK[0], k), hh = mische(h0, SK[1], k);
      const s = `<g transform="translate(${r1(mische(x0, ziel[j][0], e))} ${r1(mische(y0, ziel[j][1] - 0.34 * SK[0], e) - 190 * Math.sin(Math.PI * e))})">${this.stueck(rr, hh, mische(G, SK[2], k))}${this.sahne(rr * 0.8, hh, 90, 0.8)}</g>`; if (v >= 1) da += s; else flug += s; });
    setze(this.fern, da + flug);
    const mimik = (n, t1, t2) => { const L = t => (f - t - 20) / 2; return f >= 254 ? figur(n, "da") : f >= t2 + 40 ? figur(n, "staunt", (f - t2 - 40) / 2) : f >= t2 + 20 ? figur(n, "froh", L(t2)) : f >= t1 + 42 ? figur(n, "da") : f >= t1 + 20 ? figur(n, "froh", L(t1)) : figur(n, "da"); };
    setze(this.a, mimik("kuchen-a", 18, 118)); setze(this.b, mimik("kuchen-b", 68, 168));
  }
};

/* ---- 73 Förderantrag als Hürdenlauf --------------------------------------- */
const p10Huerden = {
  n: 396,
  baue(svg) {
    const id = "p10c-r"; svg.innerHTML = grund(id, `<g></g><g></g>`); [this.w, this.vorn] = svg.querySelectorAll("svg > g");
    // Hürde: ein Formular als Latte, mit jedem Mal mehr Felder
    this.H = [[1000, 120, 1], [1800, 235, 2], [2720, 400, 4], [3820, 640, 7]];
    let g = `<path d="M-900,0H6200"${linie(7)}/>`; for (let i = 0; i < 36; i++) g += `<path d="M${-700 + i * 190},34h${60 + 60 * zufall(i)}"${linie(4)}/>`;
    // Ziel: Bogen, davor auf einem Sockel die Münze
    g += `<path d="M4860,0V-560M5330,0V-560"${linie(28)}/><path d="M4860,0V-560M5330,0V-560" stroke="${WEISS}" stroke-width="15"/>${rechteck(4830, -640, 530, 90, WEISS, 7)}${[...Array(14)].map((_, i) => `<rect x="${4833 + i * 37.5}" y="${i % 2 ? -595 : -637}" width="37.5" height="42" fill="${INK}"/>`).join("")}${rechteck(5055, -96, 90, 96, `url(#${id})`, 6)}${rechteck(5040, -112, 120, 18, WEISS, 6)}`;
    neu(this.w, g); this.hinter = neu(this.w, ""); this.fig = neu(this.w, ""); this.huerden = neu(this.w, "");
    this.H.forEach(([x, h, n], j) => { const q = Math.min(h - 40, 90 + n * 62), b = 150 + n * 14; let z = ""; for (let i = 0; i < n + 1; i++) { const y = -h + 24 + i * (q - 34) / (n + 1); z += rechteck(x - b / 2 + 16, y, 20, 20, WEISS, 4) + strich(`M${x - b / 2 + 50},${r1(y + 11)}h${r1((b - 76) * (0.7 + 0.3 * zufall(i + j * 5)))}`, 5); }
      neu(this.huerden, `<path d="M${x - b / 2 + 12},0V${-h + 20}M${x + b / 2 - 12},0V${-h + 20}M${x - b / 2 - 26},0h76M${x + b / 2 + 26},0h-76"${linie(14)}/>${rechteck(x - b / 2, -h, b, q, WEISS, 7)}${z}`); });
    // Sprünge: Absprung, Landung, Scheitel über der Hürde
    this.S = [[830, 1190, 200], [1590, 2010, 320], [2470, 2970, 500], [3500, 4140, 760]];
    // Zeitplan: Strecke je Bild, müde wird es langsamer
    this.Q = []; let x = 420; for (let f = 0; f < 400; f++) { this.Q.push(x); const s = this.S.find(s => x >= s[0] && x < s[1]); x = Math.min(x + (s ? 15 : x < 3000 ? 14.5 : x < 4100 ? 13 : 10.5), 4900); }
  },
  zeige(f) {
    const z = 1.9, x = this.Q[Math.min(f, 399)], i = this.S.findIndex(s => x >= s[0] && x < s[1]), s = this.S[i], u = s ? (x - s[0]) / (s[1] - s[0]) : 0, y = s ? -s[2] * 4 * u * (1 - u) : 0, da = x >= 4900, F0 = this.Q.indexOf(4900);
    // Kamera: rückt ab, je höher die nächste Hürde ist, und am Ende nah an die Münze
    const P = [[420, 1.05], [900, 1.05], [1500, 0.95], [2300, 0.8], [3200, 0.62], [4000, 0.62], [4560, 0.95], [4900, 1.25]]; let Z = P[7][1]; for (let j = 0; j < 7; j++) if (x >= P[j][0] && x <= P[j + 1][0]) { const v = (x - P[j][0]) / (P[j + 1][0] - P[j][0]); Z = mische(P[j][1], P[j + 1][1], v * v * (3 - 2 * v)); }
    const links = mische(620, 830, anteil(x, 4100, 700)); this.w.setAttribute("transform", `translate(${r1(links - x * Z)} 890) scale(${Z.toFixed(4)})`);
    let F, hx = 56 * z, hy = -82 * z;
    if (s) { F = u > 0.94 ? figur("huerde", "landet") : figur("huerde", i > 1 ? "schwer" : "springt"); }
    else if (!da) { if (x > 2970) hx = 62 * z, hy = -70 * z; F = figur("huerde", x > 2970 ? "muede" : "rennt", gangP((x - 420) * 0.72, z)); }
    else { const t = f - F0; F = t < 30 ? figur("huerde", "schaut") : t < 60 ? figur("huerde", "fragt", (t - 30) / 2) : figur("huerde", "fragt", 4); if (t >= 30) hx = 50 * z, hy = -78 * z; else hx = 14 * z, hy = -42 * z; }
    schiebe(this.fig, x, y); setze(this.fig, `${F}<g transform="translate(${r1(hx)} ${r1(hy)}) rotate(${da ? 8 : r1(-12 + 8 * Math.sin(f * 0.8))})">${rechteck(-6, -50, 58, 76, WEISS, 5)}${strich("M6,-34H38M6,-20H38M6,-6H28", 4)}</g>`);
    // Staub bei der Landung
    let q = ""; for (const s of this.S) { const d = x - s[1]; if (d >= 0 && d < 170) for (let j = 0; j < 5; j++) q += `<g transform="translate(${r1(s[1] + (j - 2) * (26 + d * 0.32))} ${r1(-16 - d * 0.1)})">${wolke(26 * (1 - d / 170) * (0.6 + 0.6 * zufall(j)) + 1, j)}</g>`; }
    // die Münze: klein, dreht sich
    const w = Math.cos(f * 0.11); q += `<g transform="translate(5100 -150) scale(${(Math.abs(w) < 0.16 ? 0.16 : Math.abs(w)).toFixed(3)} 1)"><circle r="25" fill="${GRUEN}"${linie(5)}/><path d="M0,-12V12" stroke="${INK}" stroke-width="6"/></g>`;
    setze(this.hinter, q);
  }
};

/* ---- 102 Staffelstab ohne Hand -------------------------------------------- */
const p10Stab = {
  n: 330,
  baue(svg) {
    const id = "p10d-r"; svg.innerHTML = grund(id, `<g></g><g></g>`); [this.fern, this.w] = svg.querySelectorAll("svg > g");
    // Wimpelkette und Bande laufen langsamer mit als die Bahn
    let g = ""; for (let i = 0; i < 8; i++) { const x = i * 560 - 200; g += `<path d="M${x},170Q${x + 280},290 ${x + 560},170" fill="none"${linie(4)}/><path d="M${x},170V560"${linie(7)}/>`; for (let j = 1; j < 8; j++) { const u = j / 8, X = x + 560 * u, Y = 170 + 240 * u * (1 - u); g += vieleck([[X - 24, Y - 2], [X + 24, Y - 2], [X, Y + 52]], j % 2 ? `url(#${id})` : WEISS, 4); } }
    this.fern.innerHTML = g + rechteck(-400, 560, 5200, 150, WEISS, 6) + [...Array(18)].map((_, i) => `<path d="M${-200 + i * 280},560V710"${linie(4)}/>`).join("");
    // Bahn mit zwei Übergabezonen; in der zweiten warten nur Fußabdrücke
    const zone = x => `<path d="M${x - 330},770L${x - 400},1000M${x + 250},770L${x + 180},1000"${linie(9)}/>${`<path d="M${x - 330},770V600"${linie(9)}/>`}${vieleck([[x - 330, 604], [x - 220, 634], [x - 330, 664]], WEISS, 6)}`;
    this.Z = [1560, 3560]; const fuss = x => `<g fill="none"${linie(5)} stroke-dasharray="11 9"><path d="M${x - 40},930h54l22,-12v-22h-76ZM${x + 30},964h54l22,-12v-22h-76Z"/></g>`;
    neu(this.w, `<rect x="-600" y="770" width="6200" height="230" fill="${WEISS}"/><path d="M-600,770H5600M-600,1000H5600"${linie(7)}/><path d="M-600,846H5600" stroke="${INK}" stroke-width="4" stroke-dasharray="60 40"/>${this.Z.map(zone).join("")}${fuss(this.Z[1] + 70)}`);
    this.a = neu(this.w, ""); this.b = neu(this.w, ""); this.stab = neu(this.w, "");
  },
  zeige(f) {
    const z = 2.2, B = 950, [Z1, Z2] = this.Z, xb0 = Z1 - 60, V = 16.5, TA = 62, xaE = xb0 - 215, xa = f < TA ? xaE - (TA - f) * V : xaE + 70 * weg(f, TA, 14);
    // Übergabe eins gelingt, dann läuft die zweite Person allein weiter bis zur leeren Zone
    const TB = 74, xbE = Z2 - 190, TE = TB + (xbE - xb0) / V, xb = f < TB ? xb0 : f < TE ? xb0 + (f - TB) * V : xbE;
    const t = f - TE; setze(this.a, f < TA ? figur("stab-a", "rennt", gangP(xa * 0.62, z)) : f < 78 ? figur("stab-a", "haelt") : figur("stab-a", "fertig", (f - 78) / 2)); schiebe(this.a, xa, B);
    let F; if (f < TA) F = figur("stab-b", "wartet"); else if (f < TB) F = figur("stab-b", "haelt"); else if (t < 0) F = figur("stab-b", "rennt", gangP((xb - xb0) * 0.62, z)); else if (t < 12) F = figur("stab-b", "haelt"); else if (t < 38) F = figur("stab-b", "sucht", (t - 12) / 2); else if (t < 50) F = figur("stab-b", "los", (t - 38) / 2); else if (t < 66) F = figur("stab-b", "links"); else if (t < 82) F = figur("stab-b", "rechts"); else F = figur("stab-b", "ratlos", (t - 82) / 2);
    schiebe(this.b, xb, B); setze(this.b, F);
    // Stab: in der Hand, dann ohne Hand in der Luft, schließlich fällt er
    const ha = f < TA ? [xa + 61 * z, B - 84 * z] : [xa + 46 * z, B - 95 * z], hb = t < 0 && f >= TB ? [xb + 61 * z, B - 84 * z] : [xb + 46 * z, B - 95 * z]; let x, y, w = -8 + 3 * Math.sin(f * 0.7);
    if (f < TA) [x, y] = ha; else if (t < 0) { const u = weg(f, TA + 2, 9); x = mische(ha[0], hb[0], u); y = mische(ha[1], hb[1], u) - 14 * Math.sin(Math.PI * u); } else [x, y] = [xbE + 46 * z, B - 95 * z];
    if (t >= 0) w = -8; if (t >= 12 && t < 38) { x += 9 * Math.sin((t - 12) * 0.72) + 10 * weg(t, 12, 8); }
    const FALL = 66; if (t >= 38) { x = xbE + 46 * z + 12; w = -8 + (t < FALL ? 2.5 * Math.sin(t * 0.55) : 0); if (t >= FALL) { const q = t - FALL, H0 = 95 * z - 14, T = Math.sqrt(H0 / 1.1); if (q < T) { y += 1.1 * q * q; w = -8 + q * 7; } else { const p = Math.min((q - T) / 16, 1), k = Math.min((q - T - 16) / 9, 1); y = B - 14 - 74 * 4 * p * (1 - p) - (k > 0 ? 20 * 4 * k * (1 - k) : 0); x += 80 * p + (k > 0 ? 22 * k : 0); w = mische(-8 + T * 7, 180, p); } } }
    setze(this.stab, `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${rechteck(-26, -15, 156, 30, GRUEN, 6)}<path d="M8,-15V15M98,-15V15"${linie(5)}/>${(f < TA + 6 || (f > TA + 6 && t < 38)) ? glied([[-13, 2], [10, 2]], 26) : ""}</g>`);
    // Kamera geht mit und blickt am Ende auf die leere Zone; dann beginnt der Lauf neu
    const m = f < TA ? xa + 360 : f < TE ? mische(xa + 360, xb + 330, weg(f, TA, 34)) : xb + mische(330, 280, weg(f, TE, 20));
    this.w.setAttribute("transform", `translate(${r1(960 - m)} 0)`); this.fern.setAttribute("transform", `translate(${r1(200 - m * 0.45)} 0)`);
  }
};

/* ---- 103 Brunnen auf dem Platz -------------------------------------------- */
const p10Brunnen = {
  n: 240,
  baue(svg) {
    const s = this.s = 3.2, id = "p10e-r", A = 11.6, B = 10.2, U = [4.6, 3.4, 3.4, 3.4]; this.U = U; let d = "";
    for (let i = 1; i < A; i++) d += `M${ecken([ipw(i, 0, 0, s)])}L${ecken([ipw(i, B, 0, s)])}`; for (let i = 1; i < B; i++) d += `M${ecken([ipw(0, i, 0, s)])}L${ecken([ipw(A, i, 0, s)])}`;
    svg.innerHTML = grund(id, `<g transform="translate(905 190)">${kasten(0, 0, -12, A, B, 12, s, `url(#${id})`, PAPIER)}${strich(d, 1.6)}${stelle("bank", id, 8.8, 0.5, 0, s, s)}</g>`);
    const w = svg.lastElementChild, [r, l, a, b] = U, k = 0.35; this.rohr = neu(w, "");
    // Becken: Wand außen, Wasser innen etwas tiefer
    neu(w, `${kasten(r, l, 0, a, b, 20, s, `url(#${id})`, WEISS)}${flaeche([[r + k, l + k, 20], [r + a - k, l + k, 20], [r + a - k, l + b - k, 20], [r + k, l + b - k, 20]], s, WEISS, 4)}${flaeche([[r + k, l + k, 20], [r + a - k, l + k, 20], [r + a - k, l + k, 13], [r + k, l + k, 13]], s, WEISS, 3)}${flaeche([[r + k, l + k, 20], [r + k, l + b - k, 20], [r + k, l + b - k, 13], [r + k, l + k, 13]], s, `url(#${id})`, 3)}`);
    this.wasser = neu(w, ""); this.M = [r + a / 2, l + b / 2];
    neu(w, kasten(this.M[0] - 0.3, this.M[1] - 0.3, 13, 0.6, 0.6, 52, s, `url(#${id})`) + kasten(this.M[0] - 0.55, this.M[1] - 0.55, 65, 1.1, 1.1, 7, s, `url(#${id})`)); this.strahl = neu(w, "");
    this.pumpe = neu(w, ""); this.p = neu(w, ""); this.hebel = neu(w, ""); this.a = neu(w, ""); this.b = neu(w, "");
  },
  zeige(f) {
    const s = this.s, id = "p10e-r", T = 24, ph = ganz(f, T) / T, druck = 0.5 - 0.5 * Math.cos(ph * PI2), [r, l, a, b] = this.U, [mr, ml] = this.M, S = (x, y, z) => ipw(x, y, z, s);
    // wer pumpt: Hebel auf und ab, ohne Pause
    const F = [1.3, 7.7], o = S(...F, 0), u = druck, i = Math.round(u * 7), hx = o[0] + mische(114, 143, u), hy = o[1] - mische(118, 90, u);
    schiebe(this.p, ...o); setze(this.p, figur("pumpe", "pumpt", i));
    const P = [3.3, 7.7], q = S(P[0], P[1], 44), hin = Math.atan2(hy - q[1], hx - q[0]), ex = q[0] - 46 * Math.cos(hin), ey = q[1] - 46 * Math.sin(hin);
    setze(this.pumpe, kasten(P[0] - 0.42, P[1] - 0.42, 0, 0.84, 0.84, 6, s, `url(#${id})`) + kasten(P[0] - 0.22, P[1] - 0.22, 6, 0.44, 0.44, 40, s, `url(#${id})`));
    setze(this.hebel, `<path d="M${r1(hx - 14)},${r1(hy)}L${r1(ex)},${r1(ey)}"${linie(17)}/><path d="M${r1(hx - 10)},${r1(hy)}L${r1(ex)},${r1(ey)}" stroke="${WEISS}" stroke-width="7"/><circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="9" fill="${WEISS}"${linie(5)}/>${glied([[hx - 9, hy + 1], [hx + 5, hy + 1]], 22)}`);
    // Rohr zum Becken: jeder Hub läuft als Beule hindurch
    const A = S(P[0] + 0.3, P[1], 3), K = S(6.3, P[1], 3), E = S(6.3, l + b, 3), L1 = Math.hypot(K[0] - A[0], K[1] - A[1]), L2 = Math.hypot(E[0] - K[0], E[1] - K[1]), auf = t => t < L1 ? [mische(A[0], K[0], t / L1), mische(A[1], K[1], t / L1)] : [mische(K[0], E[0], (t - L1) / L2), mische(K[1], E[1], (t - L1) / L2)], rohr = `M${ecken([A])}L${ecken([K])}L${ecken([E])}`; let beulen = "", innen = "";
    for (let j = 0; j < 2; j++) { const t = (ph + j) / 2 * (L1 + L2 + 60) - 30; if (t > 12 && t < L1 + L2 - 6) { const [x, y] = auf(t); beulen += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="27" ry="21"${linie(5)} fill="${WEISS}"/>`; innen += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="24" ry="18" fill="${WEISS}"/>`; } }
    setze(this.rohr, `<path d="${rohr}" fill="none"${linie(27)}/>${beulen}<path d="${rohr}" fill="none" stroke="${WEISS}" stroke-width="17" stroke-linejoin="round"/>${innen}`);
    // Wasser: vier Strahlen, ihre Weite folgt dem Hub; Ringe im Becken
    const k = 0.35; let w = flaeche([[r + k, l + k, 13], [r + a - k, l + k, 13], [r + a - k, l + b - k, 13], [r + k, l + b - k, 13]].map(p => p), s, `url(#${id})`, 0), st = "";
    const weite = 1.02 + 0.22 * druck; [[-1, 0], [0, -1], [1, 0], [0, 1]].forEach(([x, y]) => { const p0 = S(mr + x * 0.5, ml + y * 0.5, 72), p1 = S(mr + x * weite * 0.8, ml + y * weite * 0.8, 92 + 10 * druck), p2 = S(mr + x * weite, ml + y * weite, 13), dd = `M${ecken([p0])}Q${ecken([p1])} ${ecken([p2])}`; st += `<path d="${dd}" fill="none"${linie(19)}/><path d="${dd}" fill="none" stroke="${WEISS}" stroke-width="10"/><path d="${dd}" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="16 14" stroke-dashoffset="${r1(-ganz(f, 10) * 3)}"/>`;
      for (let j = 0; j < 2; j++) { const g = (ph + j) / 2, R = 0.12 + 0.3 * g; w += `<g transform="${boden(mr + x * weite, ml + y * weite, 13, s)}"><circle r="${R.toFixed(3)}" fill="none" stroke="${INK}" stroke-width="${(0.045 * (1 - g) + 0.012).toFixed(3)}"/></g>`; } });
    setze(this.wasser, w); setze(this.strahl, st);
    // zwei schöpfen im Wechsel: kommen, tauchen den Eimer ein, gehen
    const gast = (g, n, t, hinT, wegT, ort_, hand, handW) => {
      const N = 240, x = ganz(t, N), geht = 72, weit = x < geht ? 1 - x / geht : x < 128 ? 0 : (x - 128) / 72, auf = x < geht ? 0 : x < 100 ? Math.sin(Math.PI * Math.min((x - geht) / 28, 1)) : 0, da = x < 200;
      zeig(g, da); if (!da) return; const [R, L] = ort_(weit), kehrt = x >= 114, m = kehrt ? handW : hand, voll = x >= 86, D = 3.6;
      const [px, py] = S(R, L, 0), fall = auf > 0.01; schiebe(g, px, py);
      const eimer = `<g transform="translate(${r1(m[0] * (1 + 0.16 * auf))} ${r1(m[1] + 46 * auf)})"><path d="M-22,6C-20,-20 20,-20 22,6" fill="none"${linie(4)}/>${vieleck([[-25, 6], [25, 6], [18, 52], [-18, 52]], WEISS, 5)}${voll ? `<path d="M-25,6h50l-2,12h-46Z" fill="url(#${id})"${linie(4)}/>` : ""}</g>`, fi = fall ? figur(n, "taucht", auf * 5) : x < geht ? figur(n, "g" + hinT, gangB(D * x / geht)) : kehrt ? figur(n, "g" + wegT, x < 128 ? 0 : gangB(D * (x - 128) / 72)) : figur(n, "taucht", 0);
      setze(g, hinT === 225 && !kehrt ? eimer + fi : fi + eimer);
    };
    gast(this.a, "schoepft-a", f + 60, 225, 45, u => [r + a + 0.75 + 3.6 * u, ml - 0.2], [-106, -120], [106, -112]);
    gast(this.b, "schoepft-b", f + 180, 135, 315, u => [mr + 0.9, l + b + 0.75 + 3.6 * u], [100, -138], [-106, -112]);
    // am Rand der Platte treten sie auf und ab
  }
};

/* ---- 104 Flickenteppich --------------------------------------------------- */
const p10Flicken = {
  n: 270,
  baue(svg) {
    const id = "p10f-r", B = this.B = 344, Hh = this.Hh = 252; svg.innerHTML = grund(id, `<g></g><g></g><g></g>`); const [g, naht, nadel] = svg.querySelectorAll("svg > g"); this.naht = naht; this.nadel = nadel;
    const namen = ["pflanze", "fahrrad", "buch", "mikrofon", "werkzeugkiste", "glas", "laptop", "waage", "wohnhaus", "traktor", "tischtennisplatte", "nest"];
    // Stoffe: glatt, Raster, Streifen, Karo aus Haarlinien
    const stoff = j => { let d = ""; if (j === 2) for (let x = -B / 2 + 22; x < B / 2; x += 24) d += `M${x},${-Hh / 2}V${Hh / 2}`; if (j === 3) { for (let x = -B / 2 + 28; x < B / 2; x += 36) d += `M${x},${-Hh / 2}V${Hh / 2}`; for (let y = -Hh / 2 + 18; y < Hh / 2; y += 36) d += `M${-B / 2},${y}H${B / 2}`; } return rechteck(-B / 2, -Hh / 2, B, Hh, j === 1 ? `url(#${id})` : j === 0 ? WEISS : PAPIER, 6) + (d ? strich(d, 2) : ""); };
    // Reihenfolge der Nadel: Zeile für Zeile, hin und zurück
    this.f = namen.map((n, k) => { const y = k >> 2, x = y % 2 ? 3 - k % 4 : k % 4, e = neu(g, stoff([0, 1, 2, 3, 2, 0, 3, 1, 3, 2, 1, 0][k])), m = neu(e, rechteck(-108, -104, 216, 208, WEISS, 4) + `<g>${teil("flick-" + n, id)}</g>`), t = m.lastElementChild, q = t.getBBox(), sk = Math.min(184 / q.width, 176 / q.height); t.setAttribute("transform", `scale(${sk.toFixed(3)}) translate(${r1(-q.x - q.width / 2)} ${r1(-q.y - q.height / 2)})`);
      return { e, x: (x - 1.5) * B, y: (y - 1) * Hh, X: (x - 1.5) * B * 1.27 + 46 * (zufall(k) - 0.5), Y: (y - 1) * Hh * 1.33 + 34 * (zufall(k + 20) - 0.5), w: 16 * (zufall(k + 40) - 0.5), k, sp: x, z: y }; });
  },
  zeige(f) {
    const { B, Hh } = this, T = k => 14 + k * 15, zurueck = weg(f, 246, 20), MX = 960, MY = 486; let g = "";
    const lage = p => { const u = p.k ? weg(f, T(p.k) - 9, 13) : weg(f, 8, 13), v = u * (1 - zurueck), welle = f > 198 && f < 246 ? 16 * Math.sin((f - 198) / 48 * Math.PI) * Math.sin((f - 198) * 0.3) : 0; return [MX + mische(p.X, p.x, v), MY + mische(p.Y, p.y, v) + welle, mische(p.w, 0, v), v]; };
    const O = this.f.map(lage); this.f.forEach((p, k) => schiebe(p.e, O[k][0], O[k][1], ` rotate(${r1(O[k][2])})`));
    // Nahtstücke: jedes gehört zu zwei Flicken und wird gestickt, wenn die Nadel dort ist
    const stich = (x0, y0, x1, y1, u, quer) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 30); let d = ""; for (let i = 0; i < n; i++) if ((i + 0.6) / n <= u) { const x = mische(x0, x1, (i + 0.5) / n), y = mische(y0, y1, (i + 0.5) / n); d += quer ? `M${r1(x - 9)},${r1(y - 16)}l18,32` : `M${r1(x - 16)},${r1(y - 9)}l32,18`; } return d; };
    let d = "", spitze = null; const finde = (sp, z) => this.f.findIndex(p => p.sp === sp && p.z === z);
    this.f.forEach((p, k) => { if (!k) return; const a = T(k), [x, y] = O[k], r = p.z % 2 ? 1 : -1, oben = p.z > 0;
      // seitliche Naht zum Vorgänger, dann die Naht zur Zeile darüber
      const seit = this.f[k - 1].z === p.z, t1 = seit ? 7 : 0, u1 = seit ? anteil(f, a, t1) : 1, u2 = oben ? anteil(f, a + t1, 15 - t1 - 1) : 0;
      if (seit) { const X = x + r * B / 2, y0 = y + (oben ? 1 : -1) * Hh / 2 * 0.94, y1 = y - (oben ? 1 : -1) * Hh / 2 * 0.94; if (u1 > 0) d += stich(X, y0, X, y1, u1, false); if (f >= a && f < a + t1) spitze = [X, mische(y0, y1, u1)]; }
      if (oben) { const Y = y - Hh / 2, x0 = x + r * B / 2 * 0.94, x1 = x - r * B / 2 * 0.94; if (u2 > 0) d += stich(x0, Y, x1, Y, u2, true); if (f >= a + t1 && f < a + 15) spitze = [mische(x0, x1, u2), Y]; }
      else if (f >= a + t1 && f < a + 15) { const v = (f - a - t1) / (15 - t1); spitze = [mische(x + r * B / 2, x - r * B / 2, v), y + Hh / 2 * mische(0.94, k === 3 ? 1 : -0.94, v) * (1)]; } });
    const E = T(11) + 15, wegU = zurueck; setze(this.naht, d && wegU < 0.02 ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="13"/><path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="6"/>` : "");
    // Nadel mit Faden, taucht im Takt der Stiche
    if (f < T(1)) { const u = weg(f, 2, T(1) - 2), z = [O[0][0] + B / 2, O[0][1] - Hh / 2]; spitze = [mische(2300, z[0], u), mische(-200, z[1], u)]; } else if (f >= E) { const u = weg(f, E, 22), p = O[11]; spitze = [mische(p[0] + B / 2 * 0.94, 2400, u), mische(p[1] - Hh / 2, -260, u)]; }
    if (!spitze || f > E + 24) { setze(this.nadel, ""); return; }
    const hub = 20 * Math.abs(Math.sin(f * 1.05)), [x, y] = [spitze[0] + hub, spitze[1] - hub], faden = `M${r1(x + 206)},${r1(y - 206)}C${r1(x + 330)},${r1(y - 250)} ${r1(x + 250)},${r1(y + 40 + 30 * Math.sin(f * 0.2))} ${r1(x + 420)},${r1(y - 90)}S${r1(x + 700)},${r1(y - 420)} ${r1(x + 1100)},${r1(y - 520)}`;
    setze(this.nadel, `<path d="${faden}" fill="none"${linie(13)}/><path d="${faden}" fill="none" stroke="${GRUEN}" stroke-width="6"/><g transform="translate(${r1(x)} ${r1(y)}) rotate(45)">${vieleck([[0, 0], [-13, -70], [-13, -290], [0, -308], [13, -290], [13, -70]], WEISS, 6)}<path d="M0,-284V-248"${linie(8)}/></g>`);
  }
};

/* ---- 126 Auf Sand gebaut --------------------------------------------------- */
const p10Sand = {
  n: 330,
  baue(svg) {
    const id = "p10g-r", X = this.X = 700, Y = this.Y = 520, H2 = this.H2 = 420, W2 = this.W2 = 330, E = this.E = 15;
    svg.innerHTML = grund(id, `<defs><clipPath id="p10g-o"><path/></clipPath><clipPath id="p10g-u"><path/></clipPath></defs><path d="M110,980H1810"${linie(6)}/><g></g><g clip-path="url(#p10g-o)"><g></g><g></g></g><g clip-path="url(#p10g-u)"><g></g></g><g></g><g></g>`);
    this.clip = [...svg.querySelectorAll("clipPath path")]; const g = [...svg.querySelectorAll("svg > g")]; this.glas = g[0]; [this.haus, this.oben] = g[1].children; this.unten = g[2].firstChild; this.rahmen = g[3]; this.fig = g[4]; schiebe(this.fig, 1440, 980); this.id = id;
    // Portal von vorn: Stufen, vier Säulen, Giebel, Fahne; Fuß bei (0, 0), 270 breit
    const saeule = x => rechteck(x - 13, -150, 26, 112, WEISS, 4) + rechteck(x - 18, -158, 36, 12, WEISS, 4) + strich(`M${x - 4},-142V-42M${x + 5},-142V-42`, 2);
    this.portal = [-1, 0, 1].map((_, i) => rechteck(-140 + i * 9, -13 * (i + 1), 280 - i * 18, 13, i % 2 ? `url(#${id})` : WEISS, 4)).join("") + rechteck(-108, -150, 216, 112, `url(#${id})`, 4) + rechteck(-27, -128, 54, 89, WEISS, 4) + strich("M0,-128V-40", 4) + [-100, -50, 50, 100].map(saeule).join("") + rechteck(-128, -178, 256, 20, WEISS, 5) + vieleck([[-138, -178], [138, -178], [0, -240]], WEISS, 5) + vieleck([[-74, -188], [74, -188], [0, -222]], `url(#${id})`, 3) + `<path d="M0,-240V-272"${linie(5)}/>` + vieleck([[0, -272], [40, -262], [0, -250]], WEISS, 4);
  },
  /* Glashälfte als Punktliste, gedreht um die Taille; q = −1 oben, 1 unten */
  haelfte(q, w) { const { X, Y, H2, W2, E } = this, c = Math.cos(w), s = Math.sin(w); return [[-E, 0], [E, 0], [W2, q * H2], [-W2, q * H2]].map(([x, y]) => [X + x * c - y * s, Y + x * s + y * c]); },
  zeige(f) {
    const { X, Y, H2, W2, id } = this, RINNT = 24, ENDE = 214, DREH = 252, t = anteil(f, RINNT, ENDE - RINNT), dr = f >= DREH ? weg(f, DREH, 34) : 0, w = dr * Math.PI, ruht = f >= DREH + 34, v = ruht ? 1 : 1 - t;
    const o = this.haelfte(-1, ruht ? 0 : w), u = this.haelfte(1, ruht ? 0 : w), wort = p => "M" + ecken(p) + "Z"; this.clip[0].setAttribute("d", wort(o)); this.clip[1].setAttribute("d", wort(u));
    const sand = (p, mehr = "") => `<path d="${p}" fill="url(#${id})"${linie(5)}/>${mehr}`;
    // oben: Trichter im Sand; unten: Haufen
    const hO = 165 * Math.sqrt(v), yO = Y - hO, tr = v > 0 && v < 1 ? 26 * Math.sqrt(v) : 0; setze(this.oben, v > 0.002 ? sand(`M${X - 400},${r1(yO)}L${X - 60},${r1(yO + 2)}L${X},${r1(yO + tr)}L${X + 60},${r1(yO + 2)}L${X + 400},${r1(yO)}V${Y + 40}H${X - 400}Z`) : "");
    const hoehe = ruht ? 0 : 112 * t; let un = "";
    if (dr > 0 && !ruht) { const y = mische(Y + H2 - 80, Y - 165, dr); un = sand(`M${X - 700},${r1(y)}L${X},${r1(y - 30 * (1 - dr))}L${X + 700},${r1(y)}V${Y + 900}H${X - 700}Z`); }
    else if (hoehe > 0) { const sp = Math.min(60 + hoehe * 3.2, 400); un = sand(`M${r1(X - sp)},${r1(Y + H2 + 30 - hoehe * 0.62)}L${X},${r1(Y + H2 - 6 - hoehe)}L${r1(X + sp)},${r1(Y + H2 + 30 - hoehe * 0.62)}V${Y + H2 + 40}H${r1(X - sp)}Z`); }
    // Strahl aus Körnern
    if (t > 0 && t < 1) { const ziel = Y + H2 - 6 - hoehe; un = `<path d="M${X},${Y - 10}V${r1(ziel)}" stroke="${INK}" stroke-width="9" stroke-dasharray="7 9" stroke-dashoffset="${-(f * 8 % 16)}"/><path d="M${X - 7},${Y + 30}V${r1(ziel)}M${X + 7},${Y + 60}V${r1(ziel)}" stroke="${INK}" stroke-width="3.5" stroke-dasharray="5 19" stroke-dashoffset="${-(f * 9 % 24)}"/>` + un; for (let i = 0; i < 6; i++) { const q = ganz(f * 0.09 + i / 6, 1), a = (zufall(i) - 0.5) * 150; un += `<rect x="${r1(X + a * q)}" y="${r1(ziel - 34 * 4 * q * (1 - q) * zufall(i + 5) + 40 * q * q)}" width="6" height="6"/>`; } }
    setze(this.unten, un);
    // Portal sinkt mit dem Sand, tiefer als er selbst, und kippt; Körner lösen sich von den Stufen
    const neu_ = ruht ? weg(f, DREH + 40, 16) : 1, sink = ruht ? 250 * (1 - neu_) : 12 + 290 * Math.pow(t, 1.8), kipp = ruht ? 0 : 17 * Math.pow(t, 1.5) + (t > 0 && t < 0.9 ? 0.7 * Math.sin(f * 0.6) : 0), weg2 = !ruht && t >= 0.97; let h = weg2 ? "" : `<g transform="translate(${r1(X + 20 * t)} ${r1(yO + sink)}) rotate(${r1(kipp)})">${this.portal}</g>`;
    if (t > 0 && t < 0.93) for (let i = 0; i < 16; i++) { const q = ganz(f * 0.055 + zufall(i), 1), seite = i % 2 ? 1 : -1, x = X + seite * (60 + 80 * zufall(i + 9)) * (1 - 0.5 * t) + seite * 26 * q; h += `<rect x="${r1(x)}" y="${r1(yO - (60 + 90 * zufall(i + 3)) * (1 - t) * (1 - q * q))}" width="8" height="8"/>`; }
    setze(this.haus, h);
    // Gestell und Glas
    const grad = r1(ruht ? 0 : w * 180 / Math.PI), pl = y => rechteck(-W2 - 50, y, 2 * W2 + 100, 36, WEISS, 7); setze(this.rahmen, `<g transform="translate(${X} ${Y}) rotate(${grad})">${pl(-H2 - 36)}${pl(H2)}<path d="M${-W2 - 22},${-H2}V${H2}M${W2 + 22},${-H2}V${H2}"${linie(20)}/><path d="M${-W2 - 22},${-H2 + 3}V${H2 - 3}M${W2 + 22},${-H2 + 3}V${H2 - 3}" stroke="${WEISS}" stroke-width="8"/><path d="M${-W2},${-H2}L-15,0L${-W2},${H2}M${W2},${-H2}L15,0L${W2},${H2}" fill="none"${linie(8)}/></g>`);
    setze(this.glas, `<path d="${wort(o)}${wort(u)}" fill="${WEISS}"/>`);
    setze(this.fig, f < 74 ? figur("sand", "stolz") : f < 138 ? figur("sand", "merkt", (f - 74) / 2) : f < 232 ? figur("sand", "kopf", (f - 138) / 2) : f < 300 ? figur("sand", "wartet") : figur("sand", "stolz"));
  }
};

/* ---- 141 Marktplatz aus dem Laptop ----------------------------------------- */
const p10Markt = {
  n: 300,
  baue(svg) {
    const s = this.s = 2.4, id = this.id = "p10h-r", A = this.A = 6.9, B = this.B = 10; let t = "";
    // Tasten sind das Pflaster des Platzes
    for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) { if (i === 5 && j > 3 && j < 8) continue; const r = 0.75 + i * 0.86, l = 0.42 + j * 0.77; t += `<polygon points="${ecken([[r, l], [r + 0.72, l], [r + 0.72, l + 0.63], [r, l + 0.63]].map(p => ipw(p[0], p[1], 0, s)))}"/>`; }
    svg.innerHTML = grund(id, `<g transform="translate(1050 500)">${kasten(0, 0, -13, A, B, 13, s, `url(#${id})`, PAPIER)}<g fill="${WEISS}"${linie(2.2)}>${t}${`<polygon points="${ecken([[5.05, 3.5], [5.77, 3.5], [5.77, 6.44], [5.05, 6.44]].map(p => ipw(p[0], p[1], 0, s)))}"/>`}</g></g>`);
    const w = svg.lastElementChild; this.deckelH = neu(w, "");
    // Stände: Tisch, vier Stangen, gestreiftes Dach; dazu, was dort angeboten wird
    const stand = (l, k) => { const r = 1.0, a = 1.1, b = 2.3, st = (x, y, h) => `<path d="M${ecken([ipw(x, y, 0, s)])}V${r1(ipw(x, y, h, s)[1])}"${linie(9)}/><path d="M${ecken([ipw(x, y, 0, s)])}V${r1(ipw(x, y, h, s)[1])}" stroke="${WEISS}" stroke-width="3"/>`; let g = st(r, l + 0.05, 84) + st(r, l + b - 0.05, 84) + kasten(r, l, 0, a, b, 24, s, `url(#${id})`) + k.map(([n, y]) => stelle("markt-" + n, id, r + 0.2, l + y, 24, s, 2.6)).join("") + st(r + a, l + 0.05, 68) + st(r + a, l + b - 0.05, 68); const N = 6; for (let i = 0; i < N; i++) { const y0 = l - 0.12 + i * (b + 0.24) / N, y1 = l - 0.12 + (i + 1) * (b + 0.24) / N, fi = i % 2 ? `url(#${id})` : WEISS; g += flaeche([[r - 0.15, y0, 86], [r - 0.15, y1, 86], [r + a + 0.25, y1, 66], [r + a + 0.25, y0, 66]], s, fi, 4) + flaeche([[r + a + 0.25, y0, 66], [r + a + 0.25, y1, 66], [r + a + 0.25, (y0 + y1) / 2, 56]], s, fi, 4); } return g; };
    this.staende = [[0.5, [["pflanze", 0.3], ["glas", 1.4]], 62], [3.75, [["werkzeugkiste", 0.6]], 70], [7.0, [["buch", 0.3], ["laptop", 1.2]], 78]].map(([l, k, ab], i) => { const e = neu(w, `<clipPath id="p10h-k${i}"><path/></clipPath><g clip-path="url(#p10h-k${i})"><g>${stand(l, k)}</g></g>`), c = [[1.0 - 0.6, l - 0.6], [2.1 + 0.5, l - 0.6], [2.1 + 0.5, l + 2.9], [1.0 - 0.6, l + 2.9]].map(p => ipw(p[0], p[1], 0, s)); e.querySelector("path").setAttribute("d", `M${ecken([c[3]])}L${ecken([c[2]])}L${ecken([c[1]])}V-700H${r1(c[3][0])}Z`); return { e, g: e.lastElementChild.firstChild, ab }; });
    this.P = [["a", 3.9, 8.7, 92], ["b", 3.9, 5.0, 98], ["c", 4.3, 1.5, 104]].map(([n, r, l, ab], i) => { const q = ipw(r, l, 0, s), e = neu(w, `<clipPath id="p10h-f${i}"><rect x="-200" y="-420" width="400" height="432"/></clipPath><g clip-path="url(#p10h-f${i})"><g></g></g>`); schiebe(e, ...q); return { n, q, e, g: e.lastElementChild.firstChild, ab }; });
    this.uhr = neu(w, "");
  },
  zeige(f) {
    const s = this.s, A = this.A, B = this.B, id = this.id, ZU = 262, zu = weg(f, ZU, 14), auf = weg(f, 14, 34) - weg(f, 272, 22), w = mische(0.012, 1.86, auf), Lg = 6.7, E = 27;
    // Deckel: dreht um die hintere Kante, geschlossen liegt er auf der Tastatur
    const e = (u, l, d = 0) => ipw(Lg * u * Math.cos(w) - d * Math.sin(w), l, Lg * u * Math.sin(w) * E + d * Math.cos(w) * E + 2, s), innen = w > 0.52; let g = "";
    const ganz_ = vieleck([e(0, 0), e(1, 0), e(1, B), e(0, B)], innen ? WEISS : `url(#${id})`, 6), dick = 0.3;
    if (innen) { const q = (u0, u1, l0, l1, fill, wi) => vieleck([e(u0, l0), e(u1, l0), e(u1, l1), e(u0, l1)], fill, wi); g = vieleck([e(0, 0, -dick), e(1, 0, -dick), e(1, 0), e(0, 0)], `url(#${id})`, 5) + ganz_ + q(0.07, 0.94, 0.35, B - 0.35, PAPIER, 4);
      // Häuserzeile auf dem Bildschirm, sie wächst nach dem Öffnen
      const h = weg(f, 44, 18) * (1 - zu); if (h > 0.01) [[0.8, 1.5, 0.46, 1], [2.3, 1.3, 0.62, 0], [3.6, 1.9, 0.5, 1], [5.5, 1.2, 0.68, 0], [6.7, 1.6, 0.44, 1], [8.3, 1.2, 0.58, 0]].forEach(([l, b, hh, gi]) => { const o = 0.07 + hh * h; g += vieleck(gi ? [e(0.07, l), e(o, l), e(o + 0.1 * h, l + b / 2), e(o, l + b), e(0.07, l + b)] : [e(0.07, l), e(o, l), e(o, l + b), e(0.07, l + b)], WEISS, 4); if (h > 0.8) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) g += q(o - 0.14 - i * 0.15, o - 0.06 - i * 0.15, l + b * (0.2 + 0.36 * j), l + b * (0.42 + 0.36 * j), `url(#${id})`, 2.5); });
    } else g = vieleck([e(1, 0, dick), e(1, B, dick), e(1, B), e(1, 0)], WEISS, 5) + vieleck([e(0, B, dick), e(1, B, dick), e(1, B), e(0, B)], `url(#${id})`, 5) + vieleck([e(0, 0, dick), e(1, 0, dick), e(1, B, dick), e(0, B, dick)], WEISS, 6);
    setze(this.deckelH, g);
    // Stände und Leute steigen aus den Tasten
    const steig = ab => { const u = anteil(f, ab, 14); return (u <= 0 ? 0 : haus(u) + 0.06 * Math.sin(Math.PI * u)) * (1 - zu); };
    for (const o of this.staende) { const u = steig(o.ab); zeig(o.e, u > 0.01); o.g.setAttribute("transform", `translate(0 ${r1((1 - u) * 330)})`); }
    // Getauscht wird Zeit: eine Uhr wandert reihum, ihr Zeiger läuft bei jeder Station weiter
    const T0 = 122, D = 30, k = Math.floor((f - T0) / D), v = anteil(ganz(f - T0, D), 7, 17), laeuft = f >= T0 && f < T0 + 4 * D, H = [[62, -122], [60, -106], [-62, -122]];
    this.P.forEach((p, i) => { const u = steig(p.ab); zeig(p.e, u > 0.01); p.g.setAttribute("transform", `translate(0 ${r1((1 - u) * 280)})`);
      // Arme vor, solange die Uhr kommt, da ist oder gerade geht
      let F = 0; for (let j = -1; j < 5; j++) if ((j % 3 + 3) % 3 === i) { const an = T0 + j * D - 12, ab = T0 + j * D + D * 0.62; if (f >= an && f < ab + 10) F = Math.max(F, f < an + 10 ? (f - an) / 2 : f > ab ? 5 - (f - ab) / 2 : 5); }
      const E_ = T0 + 4 * D + 4; if (f >= E_ && i !== 1) setze(p.g, figur("markt-" + p.n, "winkt", (f - E_) / 2)); else setze(p.g, F > 0.4 ? figur("markt-" + p.n, "gibt", F) : figur("markt-" + p.n, "da")); });
    const an = weg(f, T0 - 12, 9) * (1 - zu); if (an < 0.02) { setze(this.uhr, ""); return; }
    const st = laeuft ? k : f < T0 ? 0 : 4, i = st % 3, j = (st + 1) % 3, von = this.P[i], nach = this.P[j], e2 = laeuft ? haus(v) * 0.4 + v * 0.6 : 0, x = mische(von.q[0] + H[i][0], nach.q[0] + H[j][0], e2), y = mische(von.q[1] + H[i][1], nach.q[1] + H[j][1], e2) - 150 * Math.sin(Math.PI * e2), z = (st + e2) * 360;
    setze(this.uhr, `<g transform="translate(${r1(x)} ${r1(y - 38)}) scale(${(an * 0.86).toFixed(3)}) rotate(${r1(14 * Math.sin(PI2 * e2))})">${rechteck(-44, -44, 88, 88, GRUEN, 6)}<path d="M0,-38V-28M0,38V28M-38,0H-28M38,0H28"${linie(5)}/><path d="M0,0V-26" transform="rotate(${r1(z)})"${linie(6)}/><path d="M0,0V-18" transform="rotate(${r1(90 + z / 12)})"${linie(8)}/></g>`);
  }
};

Object.assign(EFFEKTE, { p10Stuetzen, p10Kuchen, p10Huerden, p10Stab, p10Brunnen, p10Flicken, p10Sand, p10Markt });
}
