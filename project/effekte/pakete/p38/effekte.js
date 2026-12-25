/* Paket 38: Garten und Wetter. Bauweise: EFFEKTE.md. */
"use strict";
{
/* ---- Figurenbilder: SPUR[k][name][i] liegt gepackt vor (figuren.py), hier wieder als SVG ---- */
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
function figur(k, name, i = 0) {
  const l = SPUR[k][name], j = Math.min(Math.max(Math.floor(i), 0), l.length - 1), s = k + name + j;
  if (!fertig.has(s)) fertig.set(s, l[j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`));
  return fertig.get(s);
}
/* Folge von Haltungen: [[ab, "name"], [ab, "-name" rückwärts], …], ein Bild der Folge je zwei Bilder; im Stand blinzelt die Figur */
function akt(k, f, plan, je = 2) {
  let q = plan[0]; for (const p of plan) if (f >= p[0]) q = p;
  const rueck = q[1][0] === "-", n = rueck ? q[1].slice(1) : q[1], L = SPUR[k][n].length, i = Math.floor((f - q[0]) / je), t = f - q[0];
  if (!rueck && i >= L && SPUR[k][n + "~"] && t % 80 >= 44 && t % 80 < 49) return figur(k, n + "~");
  return figur(k, n, rueck ? L - 1 - i : i);
}
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.stand !== svg) { g.stand = svg; g.innerHTML = svg; } }

/* ---- Zeichnen ---- */
const st = (w = 6, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}`;
const viereck = (x, y, b, h, fill = WEISS, w = 6, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 6, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const rund = ' stroke-linecap="round"';
const vieleck = (p, fill = WEISS, w = 6, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const flaeche = (d, fill = WEISS, w = 6, mehr = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const kreis = (x, y, r, fill = WEISS, w = 6) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const ort = (x, y, mehr = "") => `translate(${r1(x)} ${r1(y)})${mehr}`;
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", ort(x, y, mehr));
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const grundflaeche = (id = "") => `${id ? `<defs>${RASTER(id)}</defs>` : ""}<rect width="${W}" height="${H}" fill="${PAPIER}"/>`;
/* einzelnes Ding der Bibliothek, Mitte seines Umrisses bei (0, 0), Höhe oder Breite h; braucht eine Seite, die schon steht */
const teil = (name, raster) => TEILE[name].replaceAll("server-raster", raster);
function dingBei(eltern, name, raster, mass, am = 0.5) {
  const g = neu(eltern, `<g>${teil(name, raster)}</g>`), b = g.firstChild.getBBox(), q = mass / Math.max(b.width, b.height);
  g.firstChild.setAttribute("transform", `scale(${q.toFixed(3)}) translate(${r1(-b.x - b.width / 2)} ${r1(-b.y - b.height * am)})`);
  g.mass = [b.width * q, b.height * q]; return g;
}
/* weiche Kurve durch Punkte (Catmull-Rom) */
function kurve(p, zu) {
  const n = p.length, q = i => zu ? p[(i + n) % n] : p[Math.min(Math.max(i, 0), n - 1)];
  let d = "M" + ecken([p[0]]);
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    d += "C" + ecken([[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]);
  }
  return d + (zu ? "Z" : "");
}
/* Sprechblase, Spitze bei (0, 0), Mitte bei (x, y), halbe Maße a und b */
const blase = (x, y, a, b, w = 6) => { const s = x < 0 ? -1 : 1, d = s * a; return `<path d="M0,0L${r1(x - d * 0.62)},${r1(y + b * 0.78)}A${a},${b} 0 1 ${s > 0 ? 1 : 0} ${r1(x - d * 0.24)},${r1(y + b * 0.97)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; };
/* Gedankenblase: zwei kleine Kreise vom Kopf (0, 0) zur Mitte (x, y) */
const gedanke = (x, y, a, b, w = 6) => { const s = Math.hypot(x, y); return kreis(x * 0.14, y * 0.14, 11, WEISS, w) + kreis(x * 0.32, y * 0.32, 19, WEISS, w) + `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${WEISS}" stroke="${INK}" stroke-width="${w}"/>`; };
/* Auftritt aus einem Punkt mit kleinem Überschwung */
const plopp = (f, ab, n = 12) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : haus(t) + 0.09 * Math.sin(Math.PI * t); };
const sanft = t => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };
/* Weg durch Wegpunkte [Bild, Dauer, x, y, Sprunghöhe] auf der Hauskurve */
function lauf(p, f) {
  let [, , x, y] = p[0];
  for (const [ab, n, zx, zy, h = 0] of p.slice(1)) {
    if (f < ab) break;
    const t = anteil(f, ab, n), u = h ? t : haus(t);
    x = mische(x, zx, u); y = mische(y, zy, u) - 4 * h * t * (1 - t);
  }
  return [x, y];
}

/* ---- Natur: Boden, Himmel, Wetter, Pflanzen (Pakete 38 und 39) ---- */
/* Person: Bild der Folge, Ort und Hände in Bildpunkten der Szene. y ist der Boden, der Fußpunkt liegt etwas höher. */
function mensch(el, k, y0 = 0) {
  const g = neu(el, ""), hand = MASS[k + "-hand"];
  return { g, setz(f, plan, x, y, o = {}) {
    const je = o.je || 2, s = o.links ? -1 : 1, q = o.q || 1;
    let p = plan[0]; for (const e of plan) if (f >= e[0]) p = e;
    const rueck = p[1][0] === "-", n = rueck ? p[1].slice(1) : p[1], L = SPUR[k][n].length, ii = Math.floor((f - p[0]) / je);
    const i = Math.min(Math.max(p[2] ? ii % L : rueck ? L - 1 - ii : ii, 0), L - 1), t = f - p[0];
    setze(g, !rueck && !p[2] && ii >= L && SPUR[k][n + "~"] && t % 80 >= 44 && t % 80 < 49 ? figur(k, n + "~") : figur(k, n, i));
    g.setAttribute("transform", ort(x, y - y0, ` rotate(${r1(o.dreh || 0)}) scale(${s * q} ${q})`));
    const h = hand[n][i], a = (o.dreh || 0) * Math.PI / 180, w = (hx, hy) => [x + s * q * hx * Math.cos(a) - q * hy * Math.sin(a), y - y0 + s * q * hx * Math.sin(a) + q * hy * Math.cos(a)];
    return { l: w(h[0], h[1]), r: w(h[2], h[3]) };
  } };
}
const bueschel = (x, y, g = 1) => `M${r1(x - 13 * g)},${r1(y)}q${r1(-2 * g)},${r1(-15 * g)} ${r1(-11 * g)},${r1(-22 * g)}M${r1(x)},${r1(y)}q${r1(2 * g)},${r1(-18 * g)} ${r1(-1 * g)},${r1(-33 * g)}M${r1(x + 13 * g)},${r1(y)}q${r1(2 * g)},${r1(-14 * g)} ${r1(11 * g)},${r1(-20 * g)}`;
/* Boden: leicht bewegte Kante bei y, darunter Büschel und Steine; frei: [von, bis] bleibt ohne Büschel an der Kante */
function wiese(y, seed = 1, o = {}) {
  const p = []; for (let i = 0; i <= 8; i++) p.push([-30 + i * 247.5, y + (zufall(seed + i) - 0.5) * (o.welle === undefined ? 14 : o.welle)]);
  let d = "", s = "";
  for (let i = 0; i < (o.n === undefined ? 22 : o.n); i++) {
    const x = 40 + zufall(seed * 3 + i) * 1840, v = zufall(seed * 5 + i * 3), yy = y + 46 + v * (1040 - y);
    if (i % 4 === 3) s += `<path d="M${r1(x - 20)},${r1(yy)}l8,-13h20l12,13z" fill="${WEISS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`; else d += bueschel(x, yy, 0.8 + 0.5 * v);
  }
  return `<path d="${kurve(p)}V1120H-30Z" fill="${o.fill || WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich(d, 4, rund) + s;
}
const huegel = (y, a, b, w = 4) => `<path d="M-30,${y}C260,${y - a} 520,${y - a} 860,${y - 20}S1500,${y - b} 1950,${y - b * 0.5}V1100H-30Z" fill="${PAPIER}" stroke="${INK}" stroke-width="${w}"/>`;
const WOLKE = [[-20, 4], [20, 4], [20, -6], [14, -6], [14, -11], [4, -11], [4, -13], [-12, -13], [-12, -6], [-20, -6]];
const wolke = (g, fill = WEISS, w = 6, bx = 1) => `<polygon points="${ecken(WOLKE.map(p => [p[0] * g * bx, p[1] * g]))}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const strahlen = (x, y, innen, aussen, n = 8, dreh = 0) => { let d = ""; for (let i = 0; i < n; i++) { const a = dreh + i * PI2 / n; d += `M${r1(x + innen * Math.cos(a))},${r1(y + innen * Math.sin(a))}L${r1(x + aussen * Math.cos(a))},${r1(y + aussen * Math.sin(a))}`; } return d; };
const sonne = (r = 56, dreh = 0, w = 6) => kreis(0, 0, r, WEISS, w) + strich(strahlen(0, 0, r * 1.35, r * 1.8, 8, dreh), w);
const mond = (r = 50, w = 6) => `<path d="M${r1(r * 0.35)},${r1(-r * 0.94)}A${r},${r} 0 1 0 ${r1(r * 0.35)},${r1(r * 0.94)}A${r1(r * 0.95)},${r1(r * 0.95)} 0 0 1 ${r1(r * 0.35)},${r1(-r * 0.94)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
/* Regen: Striche fallen schräg, dach(x) = Höhe, auf der sie enden (dort ein kleiner Spritzer) */
function regen(f, x0, x1, y0, dach, n, o = {}) {
  const v = o.v || 46, l = o.l || 44, sx = o.schraeg || 0; let d = "", s = "";
  for (let i = 0; i < n; i++) {
    const r = zufall(i * 3.7 + 5), lang = o.weg || 900, T = lang / v + 5, t = (f + r * T + i * 0.37) % T, zyk = Math.floor((f + r * T + i * 0.37) / T);
    const ab = f - t; if (o.von !== undefined && ab < o.von) continue; if (o.bis !== undefined && ab > o.bis) continue;
    const x = mische(x0, x1, zufall(i * 11 + zyk * 31 + 2)), xe = x + 0, y = y0 + v * t - 30, b = dach(xe);
    if (b === null) continue;
    if (y < b) d += `M${r1(x + sx * (y - b) / 100)},${r1(y)}L${r1(x + sx * (Math.max(y - l, y0) - b) / 100)},${r1(Math.max(y - l, y0))}`;
    else if (y < b + v * 4) { const g = (y - b) / (v * 4); s += `M${r1(x - 7 - 12 * g)},${r1(b - 5 - 16 * g * (1 - g) * 4)}l-7,-7M${r1(x + 7 + 12 * g)},${r1(b - 5 - 16 * g * (1 - g) * 4)}l7,-7`; }
  }
  return (d ? strich(d, o.w || 5, rund) : "") + (s ? strich(s, 4, rund) : "");
}
/* Tropfen, Spitze oben, Mitte bei (x, y) */
const tropfen = (x, y, r, fill = WEISS, w = 5) => `<path d="M${r1(x)},${r1(y - 1.7 * r)}C${r1(x + 0.5 * r)},${r1(y - 0.8 * r)} ${r1(x + r)},${r1(y - 0.4 * r)} ${r1(x + r)},${r1(y + 0.15 * r)}A${r1(r)},${r1(r)} 0 0 1 ${r1(x - r)},${r1(y + 0.15 * r)}C${r1(x - r)},${r1(y - 0.4 * r)} ${r1(x - 0.5 * r)},${r1(y - 0.8 * r)} ${r1(x)},${r1(y - 1.7 * r)}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
/* Blatt: Ansatz (x, y), Länge l, Richtung w in Grad (0 = rechts, -90 = oben) */
const blatt1 = (x, y, l, w, fill = WEISS, st = 4, b = 0.3) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})"><path d="M0,0Q${r1(l * 0.45)},${r1(-l * b * 1.5)} ${r1(l)},0Q${r1(l * 0.45)},${r1(l * b * 1.5)} 0,0Z" fill="${fill}" stroke="${INK}" stroke-width="${st}" stroke-linejoin="round"/><path d="M${r1(l * 0.12)},0H${r1(l * 0.66)}" stroke="${INK}" stroke-width="${st * 0.7}"/></g>`;
/* Stiel als weiches Band: Punkte, Breite unten und oben */
function band(p, a, b, fill = WEISS, w = 5) {
  const n = p.length, L = [], R = [];
  for (let i = 0; i < n; i++) { const q = p[Math.max(i - 1, 0)], s = p[Math.min(i + 1, n - 1)], dx = s[0] - q[0], dy = s[1] - q[1], l = Math.hypot(dx, dy) || 1, h = mische(a, b, i / (n - 1)) / 2; L.push([p[i][0] - dy / l * h, p[i][1] + dx / l * h]); R.unshift([p[i][0] + dy / l * h, p[i][1] - dx / l * h]); }
  return `<path d="${kurve(L)}L${kurve(R).slice(1)}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
}
/* Baumkrone: Bogenrand um eine Ellipse, dazu Blattstriche; phase bewegt den Rand im Wind */
function krone(cx, cy, a, b, o = {}) {
  const n = o.n || 11, p = []; for (let i = 0; i < n; i++) { const w = i * PI2 / n + (o.seed || 0) * 0.3, r = 0.93 + 0.13 * zufall(i * 7 + (o.seed || 0)); p.push([cx + a * r * Math.cos(w), cy + b * r * Math.sin(w)]); }
  let d = "M" + ecken([p[0]]); for (let i = 0; i < n; i++) { const q = p[(i + 1) % n], r = Math.hypot(q[0] - p[i][0], q[1] - p[i][1]) * 0.56; d += `A${r1(r)},${r1(r)} 0 0 1 ${ecken([q])}`; }
  let s = ""; for (let i = 0; i < (o.striche === undefined ? 9 : o.striche); i++) { const w = zufall(i * 5 + (o.seed || 0)) * PI2, r = 0.75 * Math.sqrt(zufall(i * 3 + 1 + (o.seed || 0))), x = cx + a * r * Math.cos(w), y = cy + b * r * Math.sin(w), g = Math.min(a, b) * 0.13; s += `M${r1(x - g)},${r1(y)}A${r1(g)},${r1(g)} 0 0 0 ${r1(x + g)},${r1(y)}`; }
  return `<path d="${d}Z" fill="${o.fill || WEISS}" stroke="${INK}" stroke-width="${o.w || 6}" stroke-linejoin="round"/>` + strich(s, 4, rund);
}
/* Holzbrett mit Maserung */
const brett = (x, y, b, h, w = 5) => viereck(x, y, b, h, WEISS, w) + strich(b > h ? `M${r1(x + b * 0.08)},${r1(y + h * 0.36)}h${r1(b * 0.3)}M${r1(x + b * 0.55)},${r1(y + h * 0.66)}h${r1(b * 0.34)}` : `M${r1(x + b * 0.36)},${r1(y + h * 0.08)}v${r1(h * 0.3)}M${r1(x + b * 0.66)},${r1(y + h * 0.55)}v${r1(h * 0.34)}`, 3);
const ausruf = (x, y, h, w = 14) => strich(`M${r1(x)},${r1(y - h)}V${r1(y - h * 0.32)}M${r1(x)},${r1(y - h * 0.14)}V${r1(y)}`, w);
const DUNKEL = id => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><path d="M0,2H8M0,6H8" stroke="#000" stroke-width="2"/></pattern>`;

/* ---- 339 Gießkanne mit Loch --------------------------------------------- */
const p38giesskanne = {
  n: 270,
  baue(svg) {
    const Y = 800; this.Y = Y; this.beet = 1330;
    svg.innerHTML = grundflaeche("p38g-r") + `<g class="himmel"></g>${huegel(660, 90, 120)}` +
      // Zaun im Hintergrund
      strich(`M-20,640H1960M-20,712H1960`, 4) + [...Array(17)].map((_, i) => vieleck([[20 + i * 118, 760], [20 + i * 118, 606], [40 + i * 118, 582], [60 + i * 118, 606], [60 + i * 118, 760]], WEISS, 4)).join("") + wiese(Y - 24, 4, { n: 0 });
    neu(svg, strich([[90, 900], [330, 960], [520, 905], [760, 985], [980, 930], [1220, 975], [1460, 925], [1690, 985], [1840, 915]].map(([x, y]) => bueschel(x, y, 1.1)).join(""), 4, rund));
    this.spur = neu(svg, ""); this.pflanzen = neu(svg, "");
    // Regentonne mit Hahn
    neu(svg, vieleck([[70, 470], [330, 470], [318, 640], [330, Y], [70, Y], [82, 640]], WEISS, 6) + `<path d="M70,470L82,640L70,${Y}H128L134,640L128,470Z" fill="url(#p38g-r)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` +
      strich(`M74,540H326M74,730H326`, 12) + `<ellipse cx="200" cy="470" rx="130" ry="24" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>` + strich(`M118,470Q150,462 182,470T246,470T290,468`, 4) + viereck(322, 648, 52, 22, WEISS, 5) + viereck(356, 662, 18, 26, WEISS, 5) + strich(`M340,648V628M322,628H358`, 7));
    // Hochbeet mit Erde
    const B = this.beet; neu(svg, `<path d="${kurve([[B + 6, 700], [B + 90, 684], [B + 200, 692], [B + 330, 680], [B + 474, 700]])}V730H${B + 6}Z" fill="url(#p38g-r)" stroke="${INK}" stroke-width="5"/>` + strich(`M${B + 62},694l16,16l-10,14M${B + 172},690l-12,16l18,16M${B + 286},686l14,20l-8,16M${B + 404},690l-12,18l12,14`, 4));
    this.setzlinge = neu(svg, ""); neu(svg, brett(B, 722, 480, 40, 6) + brett(B, 762, 480, 40, 6) + viereck(B - 12, 706, 26, 104, WEISS, 6) + viereck(B + 466, 706, 26, 104, WEISS, 6));
    this.fig = mensch(svg, "p38giesskanne", 32); this.kanne = neu(svg, ""); this.nass = neu(svg, ""); this.himmel = svg.querySelector(".himmel");
    // Blumen am Weg: Ort, Endhöhe, Art
    this.blumen = [[470, 250, 0], [548, 400, 1], [640, 300, 2], [728, 470, 0], [812, 330, 1], [896, 430, 2], [980, 290, 0], [1062, 480, 1], [1146, 340, 2], [1226, 270, 0]].map(([x, h, a], i) => ({ x, h, a, i }));
  },
  weg(f) { return lauf([[0, 0, 430, 0], [8, 1, 430, 0]], f)[0]; },
  zeige(f) {
    const Y = this.Y, A = 430, B = 1190, n = (a, b) => Math.min(Math.max((f - a) / (b - a), 0), 1);
    // Weg: hin, zurück, hin
    let x, links = false, plan, je = 1.25;
    if (f < 108) { x = mische(A, B, n(8, 72)); plan = [[0, "steht"], [8, "geht", 1], [72, "giesst"], [88, "stutzt"], [101, "senkt"]]; }
    else if (f < 150) { x = mische(B, A, n(110, 148)); links = true; plan = [[108, "eilt", 1], [148, "steht"]]; je = 0.95; }
    else { x = mische(A, B, n(154, 192)); plan = [[150, "steht"], [154, "eilt", 1], [192, "giesst"], [207, "schaut"], [228, "dreht"]]; je = f >= 154 && f < 192 ? 0.95 : 1.4; }
    const h = this.fig.setz(f, plan, x, Y, { links, je }), s = links ? -1 : 1, G = f >= 235 ? h.r : h.l;
    // Kanne: hängt am Griff, kippt beim Gießen
    const kipp = Math.max(weg(f, 72, 14) - weg(f, 101, 10), weg(f, 192, 14) - weg(f, 208, 12)), schau = weg(f, 208, 12) - weg(f, 230, 10), pendel = (f > 8 && f < 72) || (f > 108 && f < 148) || (f > 154 && f < 192) ? 5 * Math.sin(f * 0.5) : 0;
    const w = 40 * kipp - 62 * schau + pendel, gs = f >= 236 ? -1 : s;
    const voll = f < 108 ? 1 - weg(f, 8, 70) : f < 150 ? 0 : 1 - weg(f, 154, 40);
    this.kanne.innerHTML = `<g transform="translate(${r1(G[0])} ${r1(G[1])}) scale(${gs} 1) rotate(${r1(w)})">
      <path d="M-46,52C-58,-14 44,-16 40,50" fill="none" stroke="${INK}" stroke-width="22"/><path d="M-46,52C-58,-14 44,-16 40,50" fill="none" stroke="${WEISS}" stroke-width="10"/>
      ${vieleck([[58, 118], [58, 92], [128, 36], [142, 50]], WEISS, 6)}${vieleck([[116, 28], [140, 8], [170, 42], [148, 62]], WEISS, 6)}${strich(`M130,24L156,50`, 4)}
      ${vieleck([[-58, 50], [58, 50], [66, 142], [-66, 142]], WEISS, 6)}<path d="M-58,50H-26L-32,142H-66Z" fill="url(#p38g-r)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M0,142l-9,-11l5,-9l-6,-9l15,4l9,-8l1,14l9,6l-9,13Z" fill="${INK}"/></g>`;
    // Leck: Tropfen fallen aus dem Loch
    const lw = w * Math.PI / 180, L = [G[0] + gs * (0 * Math.cos(lw) - 140 * Math.sin(lw)), G[1] + 140 * Math.cos(lw)]; let t = "";
    const br = [G[0] + gs * (160 * Math.cos(lw) - 60 * Math.sin(lw)), G[1] + 160 * Math.sin(lw) + 60 * Math.cos(lw)], leckt = (f >= 0 && f < 84) || (f >= 150 && f < 200);
    if (leckt) for (let i = 0; i < 4; i++) { const u = ((f + i * 3) % 12) / 12, y = L[1] + 8 + 8 * u + (Y - L[1]) * u * u; if (y < Y - 6) t += tropfen(L[0] - s * 7 * 12 * u * (kipp > 0.2 ? 0 : 0.8), y, 8, WEISS, 4); }
    // Füllen aus der Tonne: Strahl, solange die Person dort steht
    if (f < 3 || (f >= 148 && f < 154)) t += "";
    // letzter Tropfen aus der Brause
    for (const a of [84, 201]) { const u = (f - a) / 14; if (u > 0 && u < 1) { t += tropfen(br[0], br[1] + 14 + (672 - br[1]) * u * u, 11, WEISS, 5); } else if (u >= 1 && u < 1.6) t += strich(`M${r1(br[0] - 14)},688l-14,-12M${r1(br[0] + 14)},688l14,-12`, 4, rund); }
    this.nass.innerHTML = t;
    // nasse Spur
    const bis = f < 108 ? Math.max(x, A) : B, d = Math.max(bis - A, 0); this.spur.innerHTML = d > 10 ? `<path d="M${A - 40},${Y + 4}Q${A - 10},${Y - 12} ${A + 30},${Y - 8}H${r1(A + d - 20)}Q${r1(A + d + 30)},${Y - 8} ${r1(A + d + 40)},${Y + 6}Q${r1(A + d)},${Y + 26} ${r1(A + d - 40)},${Y + 22}H${A}Q${A - 30},${Y + 20} ${A - 40},${Y + 4}Z" fill="url(#p38g-r)" stroke="${INK}" stroke-width="4"/>` : "";
    // Blumen wachsen in drei Schüben, jedes Mal wenn Wasser gefallen ist
    let p = ""; for (const b of this.blumen) {
      const da = 8 + 64 * (b.x - A) / (B - A), da2 = 154 + 38 * (b.x - A) / (B - A), u = 0.42 * plopp(f, da + 6, 26) + 0.22 * weg(f, 108 + b.i * 2, 40) + 0.36 * plopp(f, da2 + 6, 30); if (u <= 0.01) continue;
      const hh = b.h * u, q = 6 * Math.sin(f / 14 + b.i) * u, k = [b.x + q, Y - 18 - hh], auf = weg(f, da2 + 14, 24), kn = 0.35 + 0.65 * auf;
      p += band([[b.x, Y - 12], [b.x - 6 + q * 0.3, Y - 18 - hh * 0.5], k], 11, 8, WEISS, 5) + blatt1(b.x, Y - 18 - hh * 0.25, 26 + 60 * u, -34, WEISS, 4) + blatt1(b.x - 2, Y - 18 - hh * 0.42, 26 + 56 * u, 214, WEISS, 4);
      const R = 46 * kn * Math.min(u * 1.6, 1);
      if (R > 5) { if (b.a === 0) { for (let i = 0; i < 8; i++) p += `<ellipse cx="${r1(R * 0.82)}" rx="${r1(R * 0.46)}" ry="${r1(R * 0.24)}" transform="translate(${r1(k[0])} ${r1(k[1])}) rotate(${i * 45 + 10})" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`; p += kreis(k[0], k[1], R * 0.4, "url(#p38g-r)", 5); }
        else if (b.a === 1) p += `<path d="M${r1(k[0] - R * 0.7)},${r1(k[1] - R * 1.3)}l${r1(R * 0.35)},${r1(R * 0.45)}l${r1(R * 0.35)},${r1(-R * 0.55)}l${r1(R * 0.35)},${r1(R * 0.55)}l${r1(R * 0.35)},${r1(-R * 0.45)}C${r1(k[0] + R * 0.9)},${r1(k[1] + R * 0.3)} ${r1(k[0] - R * 0.9)},${r1(k[1] + R * 0.3)} ${r1(k[0] - R * 0.7)},${r1(k[1] - R * 1.3)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
        else for (let i = 0; i < 5; i++) { const y = k[1] + (i - 1.5) * R * 0.52, g = R * (0.24 + 0.09 * i); p += kreis(k[0] - g * 0.9, y, g, WEISS, 4) + kreis(k[0] + g * 0.9, y, g, WEISS, 4); } }
    }
    this.pflanzen.innerHTML = p;
    // Setzlinge lassen die Köpfe hängen, von Mal zu Mal mehr
    const welk = 0.35 + 0.25 * weg(f, 90, 50) + 0.4 * weg(f, 196, 40); p = "";
    [[62, 96], [176, 112], [300, 100], [414, 92]].forEach(([dx, hh], i) => {
      const x0 = this.beet + dx, a = [x0, 694], m = [x0 - 6, 694 - hh * (1 - 0.25 * welk)], e = [x0 + 44 * welk + 8, 694 - hh * (1.15 - 0.85 * welk)], F = i === 1 ? GRUEN : WEISS;
      p += band([a, m, [mische(m[0], e[0], 0.6), Math.min(m[1], e[1]) - 10], e], 10, 7, F, 5) + blatt1(m[0], m[1] + 34, 46, 30 + 50 * welk, F, 4) + blatt1(m[0], m[1] + 22, 42, 150 - 50 * welk, F, 4) + blatt1(e[0], e[1] - 2, 36, 60 + 30 * welk, F, 4);
    });
    this.setzlinge.innerHTML = p;
    // ein ganzer Tag
    const u = f / 262, a = Math.PI * (0.17 + 0.75 * Math.min(u, 1)); this.himmel.innerHTML = `<g transform="${ort(960 - 860 * Math.cos(a), 640 - 480 * Math.sin(a))}">${sonne(62, f / 60)}</g>`;
  }
};

/* ---- 340 Vogelscheuche ---------------------------------------------------- */
const p38scheuche = {
  n: 270,
  baue(svg) {
    svg.innerHTML = grundflaeche("p38v-r") + `<defs>${DUNKEL("p38v-d")}</defs><g class="himmel"></g><g class="welt">${huegel(700, 120, 60)}</g>`;
    const w = this.welt = svg.querySelector(".welt"); this.himmel = svg.querySelector(".himmel");
    // Ackerfurchen laufen auf die Scheuche zu
    neu(w, wiese(800, 9, { n: 0, welle: 6 }) + strich([-700, -300, 60, 420, 780, 1140, 1500, 1860, 2300, 2700].map(x => `M${r1(1120 + (x - 1120) * 0.62)},806Q${r1(1120 + (x - 1120) * 0.8)},900 ${r1(1120 + (x - 1120) * 1.5)},1130`).join(""), 4) + strich([[180, 850], [420, 905], [640, 850], [900, 900], [1480, 858], [1700, 910], [1230, 925]].map(([x, y]) => bueschel(x, y, 1.2)).join(""), 4, rund));
    this.sch = neu(w, ""); this.fig = mensch(w, "p38scheuche", 33); this.hut = neu(w, "");
    this.S = [1330, 802];
  },
  zeige(f) {
    const dunkel = f < 132, wut = 1 - weg(f, 120, 26), sink = 158 * sanft((f - 128) / 16) - 10 * Math.sin(Math.PI * anteil(f, 144, 10)), [X] = this.S, BO = this.S[1], Y = BO + sink, wind = Math.sin(f * 0.42) * 16 * wut, F = dunkel ? "url(#p38v-d)" : WEISS;
    // Wolke vor der Sonne, sie zieht ab
    const wx = 1330 + 900 * sanft((f - 96) / 76);
    this.himmel.innerHTML = `<g transform="translate(1330 210)">${dunkel ? kreis(0, 0, 118, WEISS, 6) : sonne(104, f / 70)}</g><g transform="translate(${r1(wx)} 250)">${wolke(15, "url(#p38v-r)", 6, 1.1)}</g><g transform="translate(${r1(330 + f * 0.35)} 170)">${wolke(9, WEISS, 5)}</g>`;
    // Kamera: am Anfang die ganze Weite, am Ende dicht dran
    const z = 1 + 0.2 * sanft((f - 90) / 110), cx = 960 + 190 * sanft((f - 90) / 110); this.welt.setAttribute("transform", `translate(${r1(960 - cx * z)} ${r1(800 - 800 * z + 10 * (z - 1))}) scale(${r1(z * 1000) / 1000})`);
    // Mantel: mit Wind breit und gezackt, ohne Wind hängt er schlaff
    const g = [[-26, -430], [-150, -448], [-330, -520], [-392, -470], [-344, -420], [-372, -330], [-290, -352], [-300, -230], [-214, -262], [-226, -120], [-140, -170], [-96, -60], [-40, -128], [0, -40], [46, -126], [104, -54], [146, -166], [236, -112], [216, -256], [312, -224], [288, -346], [380, -322], [346, -414], [398, -462], [330, -514], [150, -448], [26, -430]];
    const r = [[-22, -418], [-90, -414], [-196, -410], [-204, -386], [-200, -330], [-168, -330], [-166, -372], [-96, -362], [-92, -300], [-96, -240], [-92, -190], [-90, -150], [-50, -146], [0, -150], [50, -146], [90, -150], [92, -190], [96, -240], [92, -300], [96, -362], [166, -372], [168, -330], [200, -330], [204, -386], [196, -410], [90, -414], [22, -418]];
    const m = g.map((p, i) => [X + mische(r[i][0], p[0] + wind * (Math.abs(p[0]) / 200) * (p[1] > -400 ? 1 : 0.4), wut), Y + mische(r[i][1], p[1] + wind * 0.5 * Math.sin(i), wut)]);
    // Krallen: in Wirklichkeit zwei kleine Harken
    const kralle = s => { const a = mische(204, 402, wut), b = mische(-398, -492, wut), k = mische(0.62, 1.5, wut); return `<g transform="translate(${r1(X + s * a)} ${r1(Y + b)}) scale(${r1(s * k * 100) / 100} ${r1(k * 100) / 100}) rotate(${r1(mische(24, -12 + wind * 0.4, wut))})">${strich("M-46,0H22M22,-34V34M22,-34H56M22,-11H62M22,12H62M22,34H56", dunkel ? 10 : 8)}</g>`; };
    const stock = viereck(X - 9, Y - 470, 18, 474 - sink, F, 5) + viereck(X - 208, Y - 407, 416, 15, F, 5);
    // Kopf: Reisigbesen, die Borsten nach oben; im Dunkeln sieht das wie Haar und Augen aus
    const borsten = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map(i => `M${r1(X + i * 9)},${Y - 500}Q${r1(X + i * 14)},${Y - 560} ${r1(X + i * (18 + 4 * wut) + (zufall(i + 9) - 0.5) * 14 + wind * 0.5)},${r1(Y - 622 - 26 * zufall(i + 20) - 14 * wut)}`).join("");
    const kopf = `<path d="M${X - 34},${Y - 474}L${X - 96},${Y - 610}Q${X},${Y - 660} ${X + 96},${Y - 610}L${X + 34},${Y - 474}Z" fill="${F}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich(borsten, 5, rund) + strich(`M${X - 52},${Y - 512}Q${X},${Y - 498} ${X + 52},${Y - 512}M${X - 42},${Y - 490}Q${X},${Y - 478} ${X + 42},${Y - 490}`, 7) + (dunkel ? vieleck([[X - 62, Y - 566], [X - 14, Y - 542], [X - 52, Y - 534]], WEISS, 5) + vieleck([[X + 62, Y - 566], [X + 14, Y - 542], [X + 52, Y - 534]], WEISS, 5) : "");
    const knoepfe = dunkel ? "" : strich(`M${X},${Y - 414}V${Y - 150}`, 4) + kreis(X + 16, Y - 360, 7, WEISS, 4) + kreis(X + 16, Y - 296, 7, WEISS, 4) + kreis(X + 16, Y - 232, 7, WEISS, 4) + viereck(X - 74, Y - 262, 44, 50, "url(#p38v-r)", 4, ` transform="rotate(-4 ${X - 52} ${Y - 236})"`) + strich(`M${X - 80},${Y - 250}h10M${X - 38},${Y - 250}h12M${X - 76},${Y - 222}h10M${X - 36},${Y - 224}h10`, 4);
    this.sch.innerHTML = stock + kralle(-1) + kralle(1) + kopf + vieleck(m, F, 6) + (dunkel ? vieleck([[X - 9, Y - 100], [X + 9, Y - 100], [X + 9, BO + 2], [X - 9, BO + 2]], F, 5) : knoepfe);
    // Person: bangt, schleicht, stutzt, geht hin, hebt den Hut
    const x = mische(mische(250, 560, anteil(f, 34, 62)), 1104, anteil(f, 148, 44));
    const h = this.fig.setz(f, f < 34 ? [[0, "bangt", 1]] : [[34, "schleicht", 1], [96, "bangt", 1], [124, "stutzt"], [148, "geht", 1], [192, "greift"], [212, "hebt"]], x, BO, { je: f < 34 || (f >= 96 && f < 124) ? 1.5 : f < 96 ? 3.1 : f >= 148 && f < 192 ? 1.25 : 1.5 });
    const huepf = f < 34 || (f >= 96 && f < 124) ? 2 * Math.sin(f * 2.1) : 0; if (huepf) this.fig.g.setAttribute("transform", ort(x + huepf, BO - 33));
    // Hut: sitzt schief auf den Borsten, dann in der Hand
    const ab = weg(f, 208, 16), H = [h.l[0] + mische(112, 20, weg(f, 224, 14)), h.l[1] - mische(16, 34, weg(f, 224, 14))], q = 1 - ab;
    const hx = mische(H[0], X, q), hy = mische(H[1], Y - 604, q) - 40 * Math.sin(Math.PI * ab);
    this.hut.innerHTML = `<g transform="translate(${r1(hx)} ${r1(hy)}) rotate(${r1(mische(-8 + wind * 0.3, 10 - 22 * weg(f, 224, 14), ab))})"><path d="M-74,0L-52,-104Q-20,-84 4,-98Q32,-112 50,-98L74,0Z" fill="${F}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-79,0L-73,-28H73L79,0Z" fill="${dunkel ? F : INK}" stroke="${INK}" stroke-width="5"/><path d="M-150,6Q-80,-14 0,-6T150,2Q110,30 0,24T-150,6Z" fill="${F}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/></g>`;
  }
};

/* ---- 341 Samentütchen über den Zaun --------------------------------------- */
const p38samen = {
  n: 250,
  baue(svg) {
    const Y = 800; this.Y = Y; svg.innerHTML = grundflaeche("p38s-r") + `<g transform="translate(1660 150)">${sonne(58, 0.2)}</g><g transform="translate(300 190)">${wolke(9, WEISS, 5)}</g><g transform="translate(1040 130)">${wolke(7, WEISS, 5)}</g>` + huegel(640, 80, 130) + wiese(Y - 30, 21, { n: 0 });
    // drei Gärten: gemähter Rasen, wilde Wiese, Kiesbeet mit Platten
    let d = ""; for (let i = 0; i < 9; i++) d += `M${20 + i * 66},${Y + 34 + (i % 2) * 6}h34M${50 + i * 62},${Y + 92}h40M${16 + i * 66},${Y + 156}h46`;
    neu(svg, strich(d, 4) + strich([...Array(17)].map((_, i) => bueschel(676 + zufall(i + 3) * 570, Y + 24 + zufall(i * 5) * 170, 1 + zufall(i) * 0.7)).join(""), 4, rund) + [...Array(5)].map((_, i) => vieleck([[1330 + i * 122, Y + 34], [1424 + i * 122, Y + 34], [1440 + i * 134, Y + 74], [1336 + i * 134, Y + 74]], "url(#p38s-r)", 4)).join("") + strich([...Array(16)].map((_, i) => `M${1310 + zufall(i) * 580},${Y + 100 + zufall(i * 3) * 100}h12`).join(""), 8));
    this.beete = neu(svg, ""); this.pf = [neu(svg, ""), neu(svg, ""), neu(svg, "")];
    // Zäune: Latten, Hecke aus Pfählen mit Seil, Brett an Brett
    const latte = (x, y, b, h) => vieleck([[x, y], [x, y - h], [x + b / 2, y - h - 22], [x + b, y - h], [x + b, y]], WEISS, 5);
    neu(svg, viereck(596, 640, 92, 18, WEISS, 5) + viereck(596, 736, 92, 18, WEISS, 5) + [0, 1, 2].map(i => latte(598 + i * 32, Y + 4, 24, 210)).join("") + viereck(1240, 610, 26, 196, WEISS, 5) + viereck(1300, 610, 26, 196, WEISS, 5) + strich(`M1253,640Q1283,672 1313,640M1253,716Q1283,748 1313,716`, 9));
    this.tuete0 = neu(svg, ""); this.leute = ["a", "b", "c"].map(n => mensch(svg, "p38samen-" + n, 33)); this.tuete = neu(svg, ""); this.X = [150, 790, 1428];
  },
  // Tütchen: gefaltete Papiertüte mit einer Blüte darauf, Mitte (0, 0)
  tuetchen: g => `<g transform="scale(${g})">${vieleck([[-34, -48], [34, -48], [38, 48], [-38, 48]], GRUEN, 6)}${vieleck([[-34, -48], [34, -48], [30, -26], [-30, -26]], WEISS, 6)}${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-13" rx="7" ry="11" transform="translate(0 14) rotate(${a})" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`).join("")}<circle cx="0" cy="14" r="6"/></g>`,
  // eine Art, drei Formen: gleiche Blätter, gleicher Stiel, andere Blüten
  pflanze(art, x, y, u, f) {
    if (u <= 0.01) return ""; const q = (d, k = 0) => 7 * d * Math.sin(f / 17 + art * 2 + k); let s = "";
    const bl = (x0, y0, l, w) => blatt1(x0, y0, l * Math.min(u * 1.3, 1), w, WEISS, 5, 0.34), auf = plopp(u * 100, 62, 38);
    if (art === 0) { const h = 440 * u; s += band([[x, y], [x + 5, y - h * 0.5], [x + q(1), y - h]], 15, 10) + bl(x + 3, y - h * 0.3, 96, -28) + bl(x + 3, y - h * 0.42, 96, 208);
      if (auf > 0) { const k = [x + q(1), y - h]; for (let i = 0; i < 10; i++) s += `<ellipse cx="${r1(62 * auf)}" rx="${r1(32 * auf)}" ry="${r1(16 * auf)}" transform="translate(${r1(k[0])} ${r1(k[1])}) rotate(${i * 36})" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; s += kreis(k[0], k[1], 30 * auf, "url(#p38s-r)", 5); } }
    if (art === 1) { const h = 350 * u, sp = [[-104, 0.9], [0, 1.2], [96, 0.82]]; for (const [dx, m] of sp) s += band([[x, y - h * 0.1], [x + dx * 0.35, y - h * 0.5], [x + dx * u + q(1, dx), y - h * m]], 14, 9); s += viereck(x - 7, y - h * 0.14, 14, h * 0.14, WEISS, 5) + bl(x - 10, y - h * 0.26, 90, 200) + bl(x + 10, y - h * 0.26, 90, -20);
      if (auf > 0) for (const [dx, m] of sp) { const a = 52 * auf, kx = x + dx * u + q(1, dx), ky = y - h * m; s += `<path d="M${r1(kx - a)},${r1(ky - a * 1.1)}l${r1(a * 0.5)},${r1(a * 0.5)}l${r1(a * 0.5)},${r1(-a * 0.75)}l${r1(a * 0.5)},${r1(a * 0.75)}l${r1(a * 0.5)},${r1(-a * 0.5)}Q${r1(kx + a)},${r1(ky + a * 0.6)} ${r1(kx)},${r1(ky + a * 0.6)}Q${r1(kx - a)},${r1(ky + a * 0.6)} ${r1(kx - a)},${r1(ky - a * 1.1)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich(`M${r1(kx - a * 0.4)},${r1(ky - a * 0.2)}V${r1(ky + a * 0.3)}M${r1(kx + a * 0.4)},${r1(ky - a * 0.2)}V${r1(ky + a * 0.3)}`, 4); } }
    if (art === 2) { const h = 540 * u; s += band([[x, y], [x + 22, y - h * 0.34], [x - 18, y - h * 0.67], [x + q(1), y - h]], 15, 9) + bl(x + 18, y - h * 0.24, 104, -24) + bl(x + 14, y - h * 0.34, 96, 206);
      if (auf > 0) for (let i = 0; i < 7; i++) { const v = i / 6, g = (52 - 30 * v) * auf, by = y - h * (0.52 + 0.5 * v), sx = i % 2 ? 1 : -1, mx = x + (i < 6 ? sx * g * 0.72 : 0) - 14 * Math.sin(v * 3) + q(v); s += `<path d="M${r1(mx)},${r1(by)}m${r1(-g)},0a${r1(g)},${r1(g)} 0 0 1 ${r1(2 * g)},0l${r1(-g * 0.35)},${r1(g * 0.75)}l${r1(-g * 0.65)},${r1(-g * 0.35)}l${r1(-g * 0.65)},${r1(g * 0.35)}Z" fill="${i % 2 ? WEISS : "url(#p38s-r)"}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; } }
    return s;
  },
  zeige(f) {
    const Y = this.Y, X = this.X, P = [436, 1086, 1722], w1 = 22, w2 = 122, F = 26;                       // Würfe
    this.beete.innerHTML = P.map((x, i) => `<path d="M${x - 84},${Y - 2}Q${x - 50},${Y - 26} ${x},${Y - 28}T${x + 84},${Y - 2}Q${x},${Y + 20} ${x - 84},${Y - 2}Z" fill="url(#p38s-r)" stroke="${INK}" stroke-width="5"/>`).join("");
    const u = [1, sanft((f - (w1 + F + 30)) / 40), sanft((f - (w2 + F + 30)) / 40)]; P.forEach((x, i) => { this.pf[i].innerHTML = this.pflanze(i, x, Y - 16, u[i], f); });
    const o = { je: 1.4 }, S1 = w1 + F, S2 = w2 + F;
    const h = [
      this.leute[0].setz(f, [[0, "haelt"], [w1 - 14, "wirft"], [w1 + 18, "ruht"]], X[0], Y, o),
      this.leute[1].setz(f, [[0, "wartet"], [S1 - 9, "faengt"], [S1 + 6, "saet"], [S1 + 19, "schuettelt"], [S1 + 44, "staunt"], [w2 - 24, "nimmt"], [w2 - 14, "wirft"], [w2 + 18, "ruht"]], X[1], Y, o),
      this.leute[2].setz(f, [[0, "wartet"], [S2 - 9, "faengt"], [S2 + 6, "saet"], [S2 + 19, "schuettelt"], [S2 + 48, "staunt"], [S2 + 66, "zeigt"]], X[2], Y, o)];
    // Weg des Tütchens: Hand, Bogen über den Zaun, Hand
    let q, dreh = 0; const fang = i => f < [0, S1, S2][i] + 8 ? h[i].l : h[i].r;
    const wurf = (ab, i) => { const t = (f - ab) / F; if (!this["a" + i]) this["a" + i] = 1; const a = [X[i] + 86, Y - 400], b = [X[i + 1] - 68, Y - 430]; dreh = 360 * t; return [mische(a[0], b[0], t), mische(a[1], b[1], t) - 4 * 215 * t * (1 - t)]; };
    if (f < w1) q = h[0].r; else if (f < S1) q = wurf(w1, 0); else if (f < w2) q = fang(1); else if (f < S2) q = wurf(w2, 1); else q = fang(2);
    // beim Säen kippt es, drei Körner fallen
    let korn = ""; for (const [ab, i] of [[S1, 1], [S2, 2]]) { const k = weg(f, ab + 14, 8) - weg(f, ab + 32, 8); if (f >= ab + 8 && f < ab + 44) dreh = 128 * k; for (let j = 0; j < 4; j++) { const t = (f - ab - 19 - j * 3) / 12; if (t > 0 && t < 1) korn += `<ellipse cx="${r1(mische(h[i].r[0] + 44, P[i] - 18 + j * 10, t))}" cy="${r1(mische(h[i].r[1] + 40, Y - 20, t * t))}" rx="8" ry="5" transform="rotate(${j * 40} ${P[i]} ${Y - 200})" fill="${INK}"/>`; } }
    const hinter = [w1, w2].some(w => f >= w - 13 && f < w), bild = `<g transform="translate(${r1(q[0] + (hinter ? 58 : 0) + (Math.abs(dreh) > 1 && Math.abs(dreh) < 200 ? 10 : 4))} ${r1(q[1] - (Math.abs(dreh) > 1 ? 0 : 34))}) rotate(${r1(dreh)})">${this.tuetchen(1.2)}</g>`; this.tuete0.innerHTML = hinter ? bild : ""; this.tuete.innerHTML = korn + (hinter ? "" : bild);
  }
};

/* ---- 342 Kompost ------------------------------------------------------------ */
const p38kompost = {
  n: 260,
  baue(svg) {
    const Y = 810; this.Y = Y; svg.innerHTML = grundflaeche("p38k-r") + `<defs>${DUNKEL("p38k-d")}</defs><g class="himmel"></g>` + huegel(650, 60, 110) + wiese(Y - 40, 33, { n: 18 });
    this.himmel = svg.querySelector(".himmel");
    const X = 900, B = 640; this.X = X; this.B = B;
    // Rückwand und Pfosten hinten
    neu(svg, viereck(X + 14, 500, B - 28, 330, "url(#p38k-d)", 6) + brett(X + 14, 486, B - 28, 26, 5));
    this.ranke = neu(svg, ""); this.haufen = neu(svg, ""); this.flug = neu(svg, "");
    // vorn: Latten mit Lücken, dazwischen sieht man die Schichten
    neu(svg, [590, 690, 790].map(y => brett(X - 14, y, B + 28, 38, 6)).join("") + viereck(X - 26, 500, 44, 330, WEISS, 6) + viereck(X + B - 18, 500, 44, 330, WEISS, 6) + `<rect x="${X - 26}" y="500" width="16" height="330" fill="url(#p38k-r)" stroke="${INK}" stroke-width="5"/><rect x="${X + B - 18}" y="500" width="16" height="330" fill="url(#p38k-r)" stroke="${INK}" stroke-width="5"/>` + strich([bueschel(X - 60, Y + 26, 1.2), bueschel(X + B + 60, Y + 20, 1.3), bueschel(X + 210, Y + 34, 1)].join(""), 4, rund));
    this.dampf = neu(svg, ""); this.stapel = neu(svg, ""); this.fig = mensch(svg, "p38kompost", 32); this.hand = neu(svg, "");
  },
  // gescheiterte Vorhaben: Plan mit Kreuz, gerissener Bildschirm, zerbrochene Lampe
  ding(i) {
    if (i === 0) return `<g transform="rotate(-6)">${vieleck([[-62, -78], [44, -78], [64, -56], [64, 78], [-62, 78]], WEISS, 6)}${strich("M-40,-52H16M-40,48H36M-40,64H10", 5)}${kreuz(0, 2, 62, 12)}</g>`;
    if (i === 1) return viereck(-82, -62, 164, 108, WEISS, 7) + viereck(-66, -47, 132, 76, "url(#p38k-r)", 4) + strich("M-20,-47l16,26l-22,14l30,36M-4,-21l40,10l14,40", 5) + vieleck([[-26, 46], [26, 46], [36, 74], [-36, 74]], WEISS, 6);
    return `<g transform="rotate(16)"><path d="M-26,34C-30,6 -60,0 -58,-32A58,58 0 0 1 -14,-88L0,-54L18,-78L34,-50L56,-58A58,58 0 0 1 58,-32C60,0 30,6 26,34Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${viereck(-25, 34, 50, 30, "url(#p38k-r)", 5)}${strich("M-25,48H25M-12,72H12", 5)}${strich("M-10,34V6L-22,-14M10,34V6L20,-8", 4)}</g>`;
  },
  zeige(f) {
    const X = this.X, Y = this.Y, B = this.B, W3 = [30, 66, 102], x = 610;                // Würfe
    // Person und der Stapel neben ihr
    const plan = [[0, "truebe"], [8, "greift"], [W3[0] - 4, "wirft"], [W3[0] + 8, "nochmal"], [W3[1] - 4, "wirft"], [W3[1] + 8, "nochmal"], [W3[2] - 4, "wirft"], [W3[2] + 14, "wartet"], [176, "staunt"], [222, "jubelt"]];
    const h = this.fig.setz(f, plan, x, Y, { je: 1.6 }), nr = f < W3[0] ? 0 : f < W3[1] ? 1 : f < W3[2] ? 2 : 3, L = [[360, Y - 58], [330, Y - 190], [390, Y - 300]];
    const griff = [16, W3[0] + 16, W3[1] + 16], ruhe = [2, 1, 0]; let s = "", hin = "";
    s += viereck(236, Y - 16, 260, 22, WEISS, 6) + viereck(262, Y + 6, 30, 16, WEISS, 5) + viereck(440, Y + 6, 30, 16, WEISS, 5);
    const lage = [[366, Y - 238], [366, Y - 90], [470, Y - 96]], dre = [-8, 0, -20];
    for (const i of [1, 2, 0]) if (f < griff[i]) s += `<g transform="translate(${[352, 300, 440][i]} ${[Y - 168, Y - 92, Y - 84][i]}) rotate(${dre[i]})">${this.ding(i)}</g>`;
    this.stapel.innerHTML = s;
    // in der Hand, im Flug, im Kasten
    const ziel = [[X + 200, 520], [X + 420, 520], [X + 310, 500]]; let fl = "", ha = "";
    for (let i = 0; i < 3; i++) {
      if (f >= griff[i] && f < W3[i]) { const u = weg(f, griff[i], 6), v = [[352, 300, 440][i], [Y - 168, Y - 92, Y - 84][i]]; ha += `<g transform="translate(${r1(mische(v[0], h.r[0] - 6, u))} ${r1(mische(v[1], h.r[1] - 40, u))}) rotate(${r1(-20 * u)})">${this.ding(i)}</g>`; }
      const t = (f - W3[i]) / 22; if (t >= 0 && t < 1) fl += `<g transform="translate(${r1(mische(x + 110, ziel[i][0], t))} ${r1(mische(Y - 400, 640, t * t) - 4 * 120 * t * (1 - t))}) rotate(${r1(200 * t)})">${this.ding(i)}</g>`;
    }
    this.hand.innerHTML = ""; this.flug.innerHTML = fl; this.stapel.innerHTML += ha;
    // Haufen: wächst mit jedem Wurf, sackt danach zusammen und wird zu Krume
    const n = W3.reduce((a, w) => a + weg(f, w + 18, 8), 0), rott = sanft((f - 126) / 46), top = 740 - 56 * n + 66 * rott - 8 * [0, 1, 2].reduce((a, i) => a + Math.sin(Math.PI * anteil(f, W3[i] + 20, 10)), 0);
    let g = `<path d="${kurve([[X + 14, top + 34], [X + 130, top - 6], [X + 260, top - 24], [X + 400, top - 14], [X + 530, top + 4], [X + B - 14, top + 38]])}V${Y + 10}H${X + 14}Z" fill="url(#p38k-r)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`, z = "";
    for (let i = 0; i < 3; i++) if (f >= W3[i] + 22) { const e = 1 - 0.55 * rott, y0 = top + [6, 10, -8][i] + 70 * rott; g += `<g transform="translate(${ziel[i][0]} ${r1(y0)}) rotate(${[24, -16, 60][i] + 18 * rott}) scale(${r1(e * 100) / 100} ${r1((1 - 0.8 * rott) * 100) / 100})">${rott < 0.96 ? this.ding(i) : ""}</g>`; }
    for (let i = 0; i < 46; i++) { const kx = X + 30 + zufall(i) * (B - 60), ky = top + 50 + zufall(i * 3 + 1) * (Y - top - 60); if (zufall(i * 7) < 0.35 + 0.65 * rott) z += `M${r1(kx)},${r1(ky)}l${r1(10 + 9 * zufall(i * 2))},${r1(-5 + 10 * zufall(i * 5))}`; }
    // im Kasten bleibt alles hinter den Latten
    this.haufen.innerHTML = g + strich(z, 6);
    // Wärme steigt auf, solange es arbeitet
    let d = ""; for (let i = 0; i < 4; i++) { const t = ((f - 122 - i * 9) % 36) / 36; if (f > 122 + i * 9 && f < 196) { const wx = X + 130 + i * 126, wy = top - 30 - 130 * t, l = 60 * Math.sin(Math.PI * t); d += `M${wx},${r1(wy)}q-16,${r1(-l * 0.4)} 0,${r1(-l * 0.8)}t0,${r1(-l * 0.8)}`; } }
    this.dampf.innerHTML = d ? strich(d, 6, rund) : "";
    // Himmel: Tag, Nacht, Tag, Nacht, Tag
    const tg = f < 118 ? 0.4 + 0.1 * f / 118 : 0.5 + (f - 118) / 34, k = Math.min(tg, 4.45), a = Math.PI * (k % 1), nacht = Math.floor(k) % 2; this.himmel.innerHTML = `<g transform="${ort(1000 - 1060 * Math.cos(a), 700 - 560 * Math.sin(a))}">${nacht ? mond(58) : sonne(60, f / 60)}</g>`;
    // aus der Krume wächst das nächste Vorhaben: Blätter, Knospe, Lampe
    const u = sanft((f - 160) / 56), au = plopp(f, 206, 18), rx = X + 330; let r = "";
    if (u > 0.01) {
      const hh = 430 * u, wi = 6 * Math.sin(f / 13) * u, p = [[rx, top + 10], [rx - 24, top - hh * 0.35], [rx + 20, top - hh * 0.7], [rx + wi, top - hh]];
      r += band(p, 22, 12, WEISS, 6); [[0.22, -26, 0], [0.32, 206, 1], [0.52, -30, 2], [0.62, 212, 3]].forEach(([v, w, i]) => { const m = weg(f, 168 + i * 8, 22); if (m > 0.02) r += blatt1(rx - 18 * Math.sin(v * 6), top - hh * v, 128 * m, w + 4 * Math.sin(f / 15 + i), WEISS, 5, 0.32); });
      const kx = rx + wi, ky = top - hh;
      if (au < 0.05) r += `<path d="M${r1(kx)},${r1(ky + 8)}q-26,-20 0,-62q26,42 0,62Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`;
      else r += `<g transform="translate(${r1(kx)} ${r1(ky)}) scale(${r1(au * 100) / 100})">${strich(strahlen(0, -86, 96, 128, 9, -Math.PI / 2 + 0), 7)}<rect x="-90" y="-26" width="180" height="60" fill="none"/>${viereck(-24, -28, 48, 30, WEISS, 6)}${strich("M-24,-13H24", 5)}<path d="M-24,-28C-28,-54 -62,-60 -60,-98A60,60 0 0 1 60,-98C62,-60 28,-54 24,-28Z" fill="${GRUEN}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>${strich("M-10,-28V-60L-24,-84M10,-28V-60L24,-84", 5)}</g>`;
    }
    this.ranke.innerHTML = r;
  }
};

/* ---- 343 Blitzableiter ------------------------------------------------------ */
const p38blitz = {
  n: 262,
  baue(svg) {
    const Y = 810; this.Y = Y; svg.innerHTML = grundflaeche("p38b-r") + `<defs>${DUNKEL("p38b-d")}</defs>` + huegel(660, 70, 90) + wiese(Y - 34, 12, { n: 20 });
    this.blasen = neu(svg, ""); this.wolke = neu(svg, ""); this.kabel = neu(svg, ""); this.stange = neu(svg, ""); this.schein = neu(svg, "");
    this.r = mensch(svg, "p38blitz-rechts", 31); this.m = mensch(svg, "p38blitz-mitte", 31); this.l = mensch(svg, "p38blitz-links", 31); this.stangeV = neu(svg, ""); this.blitz = neu(svg, "");
    // Einschläge: Bild, Ziel (x, y)
    this.schlag = [22, 58, 98, 190, 224];
  },
  // Blitz: breit an der Wolke, ein Knick, spitz am Ziel
  zack(x0, y0, x1, y1, d, w) {
    const m = d % 2 ? -1 : 1, h = y1 - y0;
    return vieleck([[-0.5, 0], [0.75, 0], [0.32, 0.36], [0.95, 0.33], [0, 1], [0.18, 0.55], [-0.6, 0.6]].map(([a, t]) => [mische(x0, x1, t) + m * a * w * 1.9 * (t < 1 ? 1 : 0), y0 + h * t]), WEISS, 7);
  },
  zeige(f) {
    const Y = this.Y, S = this.schlag, trifft = i => f - S[i], X1 = 960, X2 = 1190;
    // Beschwerden steigen als Sprechblasen in die Wolke
    let b = ""; for (let i = 0; i < 9; i++) { const ab = -40 + i * 27, t = (f - ab) / 62; if (t <= 0 || t >= 1) continue; const x = [150, 1790, 300, 1650, 90, 1840, 240, 1720, 180][i], y = mische(700, 150, sanft(t)); b += `<g transform="translate(${r1(x + (x < 960 ? 90 : -90) * t * t)} ${r1(y)}) scale(${r1((0.9 - 0.25 * t) * 100) / 100})">${`<path d="M-58,-46H58V34H${x < 960 ? -6 : 30}L${x < 960 ? -34 : 34},66V34H-58Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`}${ausruf(0, 22, 56, 13)}</g>`; }
    this.blasen.innerHTML = b;
    // Wolke zittert vor jedem Schlag
    let zit = 0; S.forEach(s => { if (f > s - 10 && f < s) zit = 5 * Math.sin(f * 2.4); }); const atmen = 1 + 0.02 * Math.sin(f / 11);
    this.wolke.innerHTML = `<g transform="translate(${r1(960 + zit)} 146) scale(${r1(atmen * 1000) / 1000} 0.52)">${wolke(24, "url(#p38b-r)", 7, 1.55)}${strich("M-560,50H-330M-250,50H-90M40,50H300M390,50H640", 9)}</g>`;
    // Mitte: wird getroffen, weicht aus, wird wieder getroffen
    const xm = f < 72 ? X1 : mische(X1, X2, anteil(f, 72, 24)), k = i => trifft(i) >= 0 && trifft(i) < 9;
    const pm = [[0, "steht"], [S[0], "zuckt"], [S[0] + 9, "rauch"], [S[1], "zuckt"], [S[1] + 9, "rauch"], [72, "geht", 1], [96, "steht"], [S[2], "zuckt"], [S[2] + 9, "rauch"], [S[2] + 40, "duckt"], [S[3] + 6, "schaut"], [S[4] - 12, "froh"]];
    const hoch = i => { const t = trifft(i) / 16; return t > 0 && t < 1 ? 46 * 4 * t * (1 - t) : 0; }, hm = hoch(0) + hoch(1) + hoch(2);
    this.m.setz(f, pm, xm + (k(0) || k(1) || k(2) ? 5 * (f % 2 ? 1 : -1) : 0), Y - hm, { je: f >= 72 && f < 96 ? 1.5 : 1.6 });
    // Rechts schaut nur zu
    this.r.setz(f, [[0, "steht"], [S[0], "erschrickt"], [S[0] + 24, "ruht"], [S[2], "erschrickt"], [S[2] + 26, "ruht"], [S[4] - 4, "froh"]], 1610, Y, { je: 1.6 });
    // Links denkt nach, geht hinaus, kommt mit der Stange
    const XS = 590, geht = f >= 70 && f < 98, kommt = f >= 112 && f < 158, xl = f < 70 ? 330 : f < 98 ? mische(330, -170, anteil(f, 70, 28)) : f < 112 ? -420 : mische(-420, 400, anteil(f, 112, 46));
    const hl = this.l.setz(f, [[0, "steht"], [30, "denkt"], [70, "weg", 1], [98, "traegt", 1], [158, "stellt"], [178, "haelt"], [S[4] - 8, "froh"]], xl, Y, { je: geht || kommt ? 0.9 : 1.6, links: geht });
    // Stange: schräg getragen, dann steht sie; Kugel oben, Erdspieß unten
    const auf = weg(f, 156, 18), da = f >= 98, w = mische(14, 0, auf), fuss = [mische(hl.l[0] - 6, XS, auf), mische(hl.l[1] + 210, Y + 26 - 10 * Math.sin(Math.PI * anteil(f, 168, 8)), auf)], an = trifft(3) >= 0 || trifft(4) >= 0;
    const kopf = an ? GRUEN : WEISS, st1 = `<g transform="translate(${r1(fuss[0])} ${r1(fuss[1])}) rotate(${r1(w)})">${viereck(-8, -440, 16, 440, WEISS, 6)}${strich("M-8,-160h16M-8,-300h16", 5)}${vieleck([[-10, -440], [10, -440], [0, -506]], WEISS, 6)}${kreis(0, -434, 24, kopf, 7)}${vieleck([[-34, -14], [34, -14], [22, 12], [-22, 12]], WEISS, 6)}</g>`;
    this.stange.innerHTML = da ? st1 : ""; this.stangeV.innerHTML = "";
    // Erdleitung zeigt, wohin der Schlag geht: Ableitung in den Boden
    const gl = Math.max(trifft(3) >= 0 && trifft(3) < 26 ? 1 : 0, trifft(4) >= 0 && trifft(4) < 26 ? 1 : 0), er = weg(f, 174, 12); this.kabel.innerHTML = er > 0 ? strich(`M${XS - 70 * er},${Y + 56}h${r1(140 * er)}M${XS - 44 * er},${Y + 76}h${r1(88 * er)}M${XS - 20 * er},${Y + 96}h${r1(40 * er)}`, 7) + (gl ? strich([-1, 1].map(s => `M${XS + s * 96},${Y + 40}l${s * 26},16l${s * -12},10l${s * 30},18`).join(""), 6) : "") : "";
    // Blitze und Rauch
    let z = "", zs = ""; S.forEach((s, i) => { const t = f - s, x = i < 2 ? X1 : i === 2 ? X2 : XS, y = i < 3 ? Y - 462 : Y - 482; if (t >= 0 && t < 10) z += this.zack(i < 3 ? x + [-50, 60, -80][i] : [700, 500][i - 3], 194, x, y - (i < 3 ? 6 : 0), i, t < 5 ? 36 : 24), zs += strich(strahlen(x, y + (i < 3 ? 60 : 40), i < 3 ? 150 : 62, i < 3 ? 210 : 112, i < 3 ? 9 : 8, 0.2 + i), 8);
      if (i < 3 && t >= 10 && t < 40) for (let j = 0; j < 3; j++) { const u = (t - 10 - j * 5) / 22; if (u > 0 && u < 1) z += kreis(xm + (j - 1) * 34 + 12 * Math.sin(u * 5 + j), Y - 450 - 95 * u, 9 + 15 * Math.sin(Math.PI * u), WEISS, 5); } });
    this.blitz.innerHTML = z; this.schein.innerHTML = zs;
  }
};

/* ---- 344 Siebzig Prozent Regen ------------------------------------------------ */
const p38prozent = {
  n: 276,
  baue(svg) {
    const Y = 820; this.Y = Y; svg.innerHTML = grundflaeche("p38p-r") + `<g class="himmel"></g>` + huegel(690, 60, 100) + wiese(Y - 34, 41, { n: 20 });
    this.himmel = svg.querySelector(".himmel");
    // Tafel: zehn gleiche Felder, sieben mit Regen, drei mit Sonne
    const X = 604, B = 780, TY = 250, F = 156; this.X = X; this.TY = TY; this.F = F; this.art = [1, 1, 0, 1, 1, 0, 1, 1, 1, 0].map(x => !!x);
    neu(svg, viereck(X + 90, 590, 26, Y - 570, WEISS, 6) + viereck(X + B - 116, 590, 26, Y - 570, WEISS, 6) + viereck(X - 24, TY - 104, B + 48, 2 * F + 128, WEISS, 7));
    neu(svg, `<text x="${X + B / 2 - 44}" y="${TY - 28}" font-family="Zilla Slab, serif" font-weight="700" font-size="84" text-anchor="middle">70 %</text>${`<g transform="translate(${X + B / 2 + 126} ${TY - 46})">${wolke(1.9, WEISS, 5)}${strich("M-22,16l-6,16M0,16l-6,16M22,16l-6,16", 5, rund)}</g>`}`);
    this.felder = neu(svg, ""); this.a = mensch(svg, "p38prozent-a", 33); this.hinten = neu(svg, ""); this.b = mensch(svg, "p38prozent-b", 33); this.vorn = neu(svg, ""); this.regen = neu(svg, "");
    // hinterer Teil des Reifens gehört hinter die Person
    svg.insertBefore(this.hinten, this.b.g); this.schirm = neu(svg, ""); svg.insertBefore(this.schirm, this.a.g);
  },
  // Rahmen springt über die Felder und wird langsamer; Ende auf Feld z
  spring(f, ab, z) { const t = f - ab, zeit = [0, 4, 8, 12, 17, 22, 28, 35, 43]; if (t < 0) return -1; let i = 0; while (i < 8 && t >= zeit[i + 1]) i++; const folge = [3, 8, 1, 6, 4, 9, 0, 7]; return i >= 8 ? z : folge[i]; },
  zeige(f) {
    const Y = this.Y, X = this.X, F = this.F, TY = this.TY, A1 = 16, E1 = A1 + 43, A2 = 134, E2 = A2 + 43;        // zwei Ziehungen
    const i1 = this.spring(f, A1, 2), i2 = this.spring(f, A2, 4), wahl = i2 >= 0 ? i2 : i1, steht = (f >= E1 && f < A2) || f >= E2;
    let s = ""; this.art.forEach((r, i) => { const x = X + (i % 5) * F, y = TY + Math.floor(i / 5) * F, an = steht && i === wahl; s += viereck(x, y, F, F, an ? GRUEN : r ? "url(#p38p-r)" : WEISS, 5) + `<g transform="translate(${x + F / 2} ${y + F / 2 - (r ? 14 : 0)})">${r ? wolke(2.4, WEISS, 5) + strich("M-24,24l-7,20M2,24l-7,20M28,24l-7,20", 6, rund) : sonne(24, 0.2, 5)}</g>`; });
    if (wahl >= 0) { const x = X + (wahl % 5) * F, y = TY + Math.floor(wahl / 5) * F; s += `<rect x="${x}" y="${y}" width="${F}" height="${F}" fill="none" stroke="${INK}" stroke-width="${steht ? 18 : 14}"/>`; }
    this.felder.innerHTML = s;
    // Himmel: erst offen, dann Sonne, dann ziehen Wolken zu
    const so = plopp(f, E1 + 6, 16) * (1 - weg(f, E2 + 2, 18)), zu = weg(f, E2, 26); let h = so > 0.02 ? `<g transform="translate(1640 170) scale(${r1(so * 100) / 100})">${sonne(92, f / 40)}</g>` : "";
    const wo = [[-250, 130, 13], [-120, 90, 16], [60, 150, 12]], ziel = [[260, 140, 15], [960, 92, 17], [1660, 140, 15]];
    ziel.forEach(([x, y, g], i) => { const sx = i < 2 ? -480 - i * 300 : 2420; h += `<g transform="translate(${r1(mische(sx, x, zu))} ${y})">${wolke(g, "url(#p38p-r)", 6, 1.25)}</g>`; });
    if (f < E1 + 40) h += `<g transform="translate(${r1(1640 + 460 * sanft((f - E1 - 2) / 26))} 180)">${wolke(9, WEISS, 5)}</g><g transform="translate(${r1(250 - 520 * sanft((f - E1 - 2) / 26))} 150)">${wolke(8, WEISS, 5)}</g>`;
    this.himmel.innerHTML = h;
    // links mit Schirm
    const xa = 285, ha = this.a.setz(f, [[0, "steht"], [A1, "schaut"], [E1 + 8, "stutzt"], [E1 + 24, "verlegen"], [A2 - 4, "wieder"], [E2 + 24, "froh"]], xa, Y, { je: 1.7 });
    const g = ha.r, R = 208, kx = 0, ky = -238 - 12 * Math.sin(f / 19); let ri = ""; for (let i = -2; i <= 2; i++) ri += `M0,${ky - 118}Q${i * 62},${ky - 96} ${i * R / 2.5 * 1.0},${ky + (i % 2 ? 6 : 6)}`;
    const rand = [...Array(5)].map((_, i) => `Q${r1(-R + (i + 0.5) * 2 * R / 5)},${ky - 22} ${r1(-R + (i + 1) * 2 * R / 5)},${ky + 6}`).join("");
    this.schirm.innerHTML = `<g transform="translate(${r1(g[0])} ${r1(g[1])}) rotate(-7)">${strich(`M0,${ky - 118}V44`, 16) + `<path d="M0,${ky - 118}V44" stroke="${WEISS}" stroke-width="5"/>`}${strich("M0,40q0,34 -26,34q-24,0 -24,-24", 9)}<path d="M${-R},${ky + 6}Q${-R * 0.92},${ky - 118} 0,${ky - 124}Q${R * 0.92},${ky - 118} ${R},${ky + 6}${rand.replace(/Q([-\d.]+),([-\d.]+) ([-\d.]+),/g, (_, a, b, c) => `Q${-a},${b} ${-c},`)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>${strich([-0.6, -0.2, 0.2, 0.6].map(v => `M0,${ky - 122}Q${r1(v * R * 0.95)},${ky - 104} ${r1(v * R)},${ky + 6}`).join(""), 5)}${viereck(-5, ky - 148, 10, 28, INK, 3)}</g>`;
    const gx = g[0], gy = g[1];
    // rechts mit Schwimmreifen
    const xb = 1668, hub = f >= E1 + 14 && f < A2 - 10 ? -16 * Math.abs(Math.sin((f - E1 - 14) / 6.5)) : 0;
    this.b.setz(f, [[0, "steht"], [A1, "schaut"], [E1 + 8, "jubelt"], [E1 + 22, "wippt", 1], [A2 - 8, "wieder"], [E2 + 26, "nass"], [E2 + 52, "truebe"]], xb, Y + hub, { je: 1.7 });
    const ry = Y - 190 + hub * 0.7, a = 158, t = 46, bo = v => 40 * Math.sqrt(Math.max(1 - v * v, 0));                   // t: halbe Dicke des Schlauchs
    this.hinten.innerHTML = `<path d="M${xb - a + 20},${ry - 20}C${xb - a * 0.6},${ry - 84} ${xb + a * 0.6},${ry - 84} ${xb + a - 20},${ry - 20}V${ry + 20}H${xb - a + 20}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
    const kante = (v0, v1, o) => { const q = []; for (let i = 0; i <= 8; i++) { const v = mische(v0, v1, i / 8); q.push([xb + v * a, ry + bo(v) + o]); } return q; };
    const seg = (v0, v1) => `<polygon points="${ecken([...kante(v0, v1, -t + 3), ...kante(v0 * 1.0, v1 * 1.0, t - 3).reverse()])}" fill="url(#p38p-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    this.vorn.innerHTML = `<path d="${kurve(kante(-0.96, 0.96, -t))}C${xb + a + 44},${ry - t + 14} ${xb + a + 44},${ry + t + 10} ${ecken([kante(0.96, 0.96, t)[0]])}L${kurve(kante(0.96, -0.96, t)).slice(1)}C${xb - a - 44},${ry + t + 10} ${xb - a - 44},${ry - t + 14} ${ecken([kante(-0.96, -0.96, -t)[0]])}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>${seg(-0.8, -0.42)}${seg(-0.14, 0.24)}${seg(0.52, 0.86)}${viereck(xb + 62, ry - 24, 16, 20, WEISS, 5)}`;
    // Regen: bleibt am Schirm und auf der Tafel hängen
    const dach = x => x > gx - R + 26 && x < gx + R + 30 ? gy - 238 - 116 * Math.sqrt(Math.max(1 - ((x - gx - 28) / (R + 6)) ** 2, 0)) : x > X - 24 && x < X + 804 ? TY - 104 : Math.abs(x - xb) < 74 ? Y - 440 : Y + 30 + 150 * zufall(Math.floor(x));
    this.regen.innerHTML = f > E2 + 16 ? regen(f, 20, 1900, 190, dach, 120, { von: E2 + 16, weg: 760 }) : "";
  }
};

/* ---- 358 Schwall oder Wasserhahn ---------------------------------------------- */
const p38hahn = {
  n: 270,
  baue(svg) {
    const Y = 810; this.Y = Y; svg.innerHTML = grundflaeche("p38w-r") + `<g class="himmel"></g>` + huegel(660, 80, 100) + wiese(Y - 34, 52, { n: 20 });
    this.himmel = svg.querySelector(".himmel");
    // Gerüst und Behälter: links oben, mit Schauglas; das Rohr führt über den Topf
    neu(svg, strich(`M150,440V${Y}M620,440V${Y}M150,470L620,770M620,470L150,770M150,620H620`, 20) + `<path d="M150,440V${Y}M620,440V${Y}M150,470L620,770M620,470L150,770M150,620H620" stroke="${WEISS}" stroke-width="8"/>` + viereck(120, 420, 530, 30, WEISS, 6));
    this.zulauf = neu(svg, ""); neu(svg, viereck(150, 130, 470, 290, WEISS, 7) + `<rect x="150" y="130" width="60" height="290" fill="url(#p38w-r)" stroke="${INK}" stroke-width="6"/>` + strich("M150,196H620M150,354H620", 12) + viereck(300, 160, 200, 230, PAPIER, 6));
    this.glas = neu(svg, ""); neu(svg, strich("M500,190h-34M500,230h-22M500,270h-34M500,310h-22M500,350h-34", 5) + viereck(620, 344, 236, 56, WEISS, 7) + `<rect x="620" y="378" width="236" height="22" fill="url(#p38w-r)" stroke="${INK}" stroke-width="5"/>` + viereck(812, 330, 44, 84, WEISS, 7) + viereck(806, 336, 80, 30, WEISS, 0) + `<path d="M812,330H884V430H812Z" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`);
    this.fig = mensch(svg, "p38hahn", 32); this.pfl = neu(svg, ""); this.topf = neu(svg, ""); this.wasser = neu(svg, ""); this.klappe = neu(svg, ""); this.hahn = neu(svg, "");
  },
  zeige(f) {
    const Y = this.Y, X = 848, S = 16, E = 52, voll = 1 - anteil(f, S + 2, E - S - 4) + sanft((f - 98) / 30) - 0.1 * anteil(f, 150, 110);
    // Himmel: Sonne steigt in der Dürre, wandert danach weiter
    const tr = sanft((f - 56) / 30) * (1 - sanft((f - 176) / 40)); this.himmel.innerHTML = `<g transform="translate(${r1(1480 + 60 * sanft(f / 260))} ${r1(210 - 40 * tr)}) scale(${r1((0.8 + 0.5 * tr) * 100) / 100})">${sonne(74, f / 40)}</g>`;
    // Schauglas
    const wy = 390 - 220 * Math.min(Math.max(voll, 0), 1); this.glas.innerHTML = `<path d="M300,${r1(wy)}q25,-9 50,0t50,0t50,0t50,0V390H300Z" fill="url(#p38w-r)" stroke="${INK}" stroke-width="5"/>`;
    // Nachschub kommt von links oben durch ein Rohr
    const zu = f > 92 && f < 132; this.zulauf.innerHTML = viereck(-10, 60, 230, 44, WEISS, 6) + viereck(196, 50, 40, 84, WEISS, 6) + (zu ? strich("M20,82h40M90,82h40M150,82h30".replace(/M(\d+)/g, (_, a) => "M" + r1(((+a + f * 6) % 180))), 6) : "");
    // Person: rechts vom Topf, wird vom Wasser weggeschoben, kommt mit dem Hahn zurück
    const x0 = 1300, schub = 170 * weg(f, 32, 22), kommt = anteil(f, 110, 34), x = mische(x0 + schub, 1062, kommt);
    const h = this.fig.setz(f, [[0, "steht"], [28, "weicht"], [54, "nass"], [74, "denkt"], [96, "idee"], [110, "geht", 1], [144, "setzt"], [158, "dreht"], [186, "froh"]], x, Y, { links: true, je: f >= 110 && f < 144 ? 1.25 : f >= 158 ? 1.6 : 1.7 });
    // Pflanze: erst jung und aufrecht, dann umgeworfen, dann welk, dann groß
    const druck = weg(f, S + 8, 10) - 0.75 * weg(f, E + 4, 14), welk = sanft((f - 62) / 44) * (1 - sanft((f - 168) / 44)), gr = sanft((f - 178) / 62), P0 = [X, 634], hh = 150 - 60 * gr, nei = Math.min(Math.max(druck, 0) * 0.9 + 1.0 * welk, 1.25), wi = 5 * Math.sin(f / 14) * (1 - welk);
    const pk = [P0[0] + hh * Math.sin(nei) * 0.8 + wi, P0[1] - hh * Math.cos(nei) * (1 - 0.2 * welk) + 20 * welk], mi = [P0[0] + hh * 0.16 * Math.sin(nei), P0[1] - hh * 0.5 * Math.cos(nei * 0.55)]; let p = band([P0, mi, pk], 16, 10, WEISS, 6);
    for (const [v, w, l] of [[0.3, -24, 84], [0.42, 204, 84], [0.66, -34, 74], [0.74, 214, 74]]) { const m = v < 0.5 || gr > 0 ? (v < 0.5 ? 1 : gr) : 0; if (m > 0.05) { const q = v < 0.5 ? [mische(P0[0], mi[0], v * 2), mische(P0[1], mi[1], v * 2)] : [mische(mi[0], pk[0], v * 2 - 1), mische(mi[1], pk[1], v * 2 - 1)]; p += blatt1(q[0], q[1], l * m * (1 + 0.25 * gr), w > 90 ? w - 74 * Math.min(nei, 1) : w + 84 * Math.min(nei, 1), WEISS, 5, 0.32); } }
    let zw = ""; [[-150, 132, 206], [14, 52, 220], [-84, 62, 212]].forEach(([dx, hz, ab], i) => {
      const u = sanft((f - ab + 24) / 34); if (u < 0.03) return; const a = [P0[0] + dx * 0.12, P0[1]], c = [X + dx * u + wi, 634 - hz * u - 10], bl = plopp(f, ab + 8, 18);
      zw += band([a, [mische(a[0], c[0], 0.35), mische(a[1], c[1], 0.62)], c], 12, 8, WEISS, 5) + blatt1(mische(a[0], c[0], 0.3), mische(a[1], c[1], 0.5), 58 * u, dx < -100 ? 196 : -20, WEISS, 5, 0.32);
      if (bl > 0.02) { for (let j = 0; j < 9; j++) zw += `<ellipse cx="${r1(38 * bl)}" rx="${r1(22 * bl)}" ry="${r1(12 * bl)}" transform="translate(${r1(c[0])} ${r1(c[1])}) rotate(${j * 40 + i * 13})" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; zw += kreis(c[0], c[1], 19 * bl, "url(#p38w-r)", 5); }
    });
    p = (gr < 0.98 ? p + `<ellipse cx="${r1(pk[0])}" cy="${r1(pk[1])}" rx="13" ry="20" transform="rotate(${r1(nei * 57)} ${r1(pk[0])} ${r1(pk[1])})" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` : p) + zw;
    this.pfl.innerHTML = p;
    const riss = sanft((f - 72) / 30) * (1 - sanft((f - 170) / 24));
    this.topf.innerHTML = `<path d="M${X - 104},640Q${X},616 ${X + 104},640V670H${X - 104}Z" fill="url(#p38w-r)" stroke="${INK}" stroke-width="5"/>` + (riss > 0.05 ? strich(`M${X - 58},632l${r1(12 * riss)},12M${X + 34},628l${r1(-10 * riss)},16l${r1(12 * riss)},8`, 5) : "") + vieleck([[X - 100, 700], [X + 100, 700], [X + 74, Y + 18], [X - 74, Y + 18]], WEISS, 7) + `<path d="M${X - 100},700h44L${X - 42},${Y + 18}H${X - 74}Z" fill="url(#p38w-r)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + viereck(X - 118, 650, 236, 52, WEISS, 7);
    // Wasser: ein Schwall mit Kopf und Ende, breit bis über den Topf, danach eine Welle am Boden
    let w = "";
    if (f >= S && f < E + 10) {
      const k = Math.min(430 + 9 * (f - S) ** 1.75, 640), o = f < E ? 430 : 430 + 3.2 * (f - E) ** 2, z = i => 8 * Math.sin(f * 0.9 + i * 1.7);
      if (k >= 640) w += [-1, 1].map(s => { const q = Math.min((f - S - 8) * 26, Y + 20 - 650) * (f < E + 4 ? 1 : 0); return q > 10 ? `<path d="M${X + s * 92},644C${X + s * 150},640 ${r1(X + s * (156 + z(6 + s)))},${r1(650 + q * 0.5)} ${r1(X + s * (150 + z(8 + s)))},${r1(650 + q)}L${r1(X + s * 84)},${r1(650 + q)}Q${X + s * 104},${r1(650 + q * 0.5)} ${X + s * 92},644Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` : ""; }).join("");
      if (o < 640) w += `<path d="M${X - 34},${r1(o)}C${r1(X - 60 + z(0))},${r1(mische(o, k, 0.35))} ${r1(X - 118 + z(1))},${r1(mische(o, k, 0.6))} ${r1(X - 128 + z(2))},${r1(k)}Q${X},${r1(k + 34)} ${r1(X + 128 + z(3))},${r1(k)}C${r1(X + 116 + z(4))},${r1(mische(o, k, 0.6))} ${r1(X + 62 + z(5))},${r1(mische(o, k, 0.35))} ${X + 34},${r1(o)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + strich([-0.6, -0.2, 0.25, 0.62].map((v, i) => { const a = mische(o, k, 0.2 + 0.18 * ((f * 0.3 + i) % 2)); return `M${r1(X + v * 60)},${r1(a)}L${r1(X + v * 104)},${r1(Math.min(a + 70, k))}`; }).join(""), 5, rund);
    }
    const t = (f - S - 8) / 44; if (t > 0 && t < 1.7) {
      const br = 700 * haus(Math.min(t, 1)), ho = 108 * Math.sin(Math.PI * Math.min(t / 1.7, 1)) ** 0.7, L = [], n = 14; for (let i = 0; i <= n; i++) { const u = i / n; L.push([mische(X - 90 - br * 0.9, X + 90 + br, u), Y + 24 - ho * Math.sin(Math.PI * u) ** 0.5 * (0.72 + 0.28 * Math.sin(f * 0.7 + i * 1.9))]); }
      w += `<path d="${kurve(L)}Q${X},${Y + 62} ${ecken([L[0]])}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + strich([0.2, 0.36, 0.55, 0.7, 0.84].map((u, i) => { const x = mische(L[0][0], L[n][0], u), y = Y + 14 - ho * 0.4 + 5 * Math.sin(f * 0.6 + i); return `M${r1(x - 40)},${r1(y)}q20,-12 40,0t40,0`; }).join(""), 5, rund);
      if (t < 0.9) for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.12 + 0.76 * zufall(i + 4)), v = 13 + 9 * zufall(i * 3), q = (f - S - 10 - i * 3); if (q > 0 && q < 26) w += tropfen(X + Math.cos(a) * v * q + (Math.cos(a) > 0 ? 100 : -100), 650 + Math.sin(a) * v * q + 0.75 * q * q, 11 + 6 * zufall(i), WEISS, 5); }
    }
    // Pfütze versickert
    const pf = weg(f, E + 24, 12) * (1 - sanft((f - 88) / 22)); if (pf > 0.03 && t >= 1.6) w += `<ellipse cx="${X + 40}" cy="${Y + 38}" rx="${r1(420 * pf)}" ry="${r1(24 * pf)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`;
    // stetige Tropfen aus dem Hahn, einer alle 14 Bilder; erst als dünner Faden sichtbar geöffnet
    if (f >= 186) for (let i = 0; i < 2; i++) { const q = (f - 186 - i * 14) % 28, yy = 500 + 1.05 * q * q; if (f >= 186 + i * 14 && q >= 0) { if (yy < 640) w += tropfen(X + 60, yy, 12, WEISS, 5); else if (q < 16 && gr < 0.9) w += strich(`M${X + 46},632l-12,-12M${X + 78},632l12,-12`, 5, rund); } }
    this.wasser.innerHTML = w;
    // Klappe am Rohr: springt auf, hängt; der Hahn kommt später davor
    const auf = weg(f, S - 4, 6), pend = f > S && f < 100 ? 10 * Math.exp(-(f - S) / 30) * Math.sin(f * 0.5) : 0; this.klappe.innerHTML = f < 152 ? `<g transform="translate(${X + 34} 430) rotate(${r1(-104 * auf + pend)})">${viereck(-72, 0, 74, 16, WEISS, 6)}</g>${kreis(X + 34, 432, 9, WEISS, 6)}` : "";
    // Hahn: erst in der Hand, dann am Rohr, Griff dreht sich; grün, weil er die Wendung ist
    const an = weg(f, 146, 12), gd = f >= 160 && f < 188 ? 90 * sanft((f - 160) / 24) : f >= 188 ? 90 : 0, hx = mische(h.r[0], X + 4, an), hy = mische(h.r[1] - 10, 432, an);
    this.hahn.innerHTML = f >= 98 ? `<g transform="translate(${r1(hx)} ${r1(hy)}) rotate(${r1(24 * (1 - an))})">${viereck(-36, 0, 72, 24, GRUEN, 6)}<path d="M-18,24H18V34H76V64H44V56H-18Z" fill="${GRUEN}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${viereck(8, 12, 12, 22, WEISS, 0)}<g transform="translate(-38 44)">${viereck(-10, -7, 22, 14, GRUEN, 5)}<g transform="scale(1 ${r1(Math.max(Math.abs(Math.cos(gd * 2 * Math.PI / 180)), 0.25) * 100) / 100})">${viereck(-24, -34, 16, 68, GRUEN, 6)}</g></g></g>` : "";
  }
};

/* ---- 374 Zwei Bäume im Wind ---------------------------------------------------- */
const p38wurzeln = {
  n: 250,
  baue(svg) {
    const Y = 640; this.Y = Y; svg.innerHTML = grundflaeche("p38t-r") + `<g class="himmel"></g>` + huegel(560, 90, 70);
    this.himmel = svg.querySelector(".himmel"); this.b1 = neu(svg, "");
    // Boden im Schnitt: Kante, Grasnarbe, Schichten; die Wurzeln erscheinen erst später
    neu(svg, `<path d="M-20,${Y}H1940V1100H-20Z" fill="${WEISS}" stroke="${INK}" stroke-width="7"/><path d="M-20,${Y}H1940V${Y + 26}H-20Z" fill="url(#p38t-r)" stroke="${INK}" stroke-width="5"/>` + strich([...Array(30)].map((_, i) => bueschel(20 + i * 66 + 30 * zufall(i), Y, 0.7 + 0.4 * zufall(i * 3))).join(""), 4, rund) + strich([...Array(26)].map((_, i) => `M${r1(30 + zufall(i + 5) * 1860)},${r1(Y + 70 + zufall(i * 3 + 2) * 330)}h${r1(16 + 26 * zufall(i * 7))}`).join(""), 4) + [[250, 930], [980, 820], [1180, 960], [1660, 880], [1500, 770]].map(([x, y]) => vieleck([[x - 34, y + 12], [x - 20, y - 16], [x + 14, y - 20], [x + 36, y + 4], [x + 18, y + 20]], WEISS, 5)).join(""));
    this.w1 = neu(svg, ""); this.b2 = neu(svg, ""); this.fig = mensch(svg, "p38wurzeln", 27); this.wind = neu(svg, "");
    // Wurzeln: Verzweigung fest vorgegeben, wächst vom Stamm nach unten
    this.wz = []; const ast = (x, y, a, l, d, ab, k) => { const p = [[x, y]]; let aa = a; for (let i = 0; i < 4; i++) { aa += (zufall(k + i * 3) - 0.5) * 0.5; x += l / 4 * Math.cos(aa); y += l / 4 * Math.sin(aa); y = Math.min(Math.max(y, Y + 34 + 20 * i), 930 + 20 * zufall(k)); p.push([x, y]); } this.wz.push({ p, d, ab }); if (d > 9) { ast(x, y, aa - 0.5, l * 0.72, d * 0.58, ab + 0.32, k * 2 + 1); ast(x, y, aa + 0.45, l * 0.66, d * 0.52, ab + 0.32, k * 2 + 7); } };
    [[2.72, 200, 26], [2.1, 170, 28], [1.55, 180, 30], [1.02, 170, 28], [0.4, 210, 26]].forEach(([a, l, d], i) => ast(560 + (i - 2) * 26, Y + 6, a, l, d, 0, 11 + i * 13));
  },
  // echter Baum: Stamm biegt sich, Krone lebt
  echt(x, y, b, f) {
    const s = t => [x + b * 210 * t * t, y - 330 * t + 26 * Math.abs(b) * t], A = [0, 0.25, 0.5, 0.75, 1].map(s), k = s(1.24), L = A.map((p, i) => [p[0] - 34 + 12 * i / 4, p[1]]), R = A.map((p, i) => [p[0] + 34 - 12 * i / 4, p[1]]).reverse();
    return `<path d="M${x - 62},${y + 6}Q${x - 38},${y - 14} ${ecken([L[0]])}L${kurve(L).slice(1)}L${kurve(R).slice(1)}Q${x + 38},${y - 14} ${x + 62},${y + 6}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + strich(`M${r1(A[1][0] - 12)},${r1(A[1][1])}q-4,-30 2,-62M${r1(A[2][0] + 8)},${r1(A[2][1] + 30)}q6,-26 0,-56`, 4) +
      krone(k[0] + b * 30, k[1] - 40, 232 * (1 + 0.08 * Math.abs(b)), 168 * (1 - 0.1 * Math.abs(b)), { n: 12, seed: 3 + (Math.abs(b) > 0.25 ? Math.floor(f / 3) % 2 * 0.12 : 0), w: 7, striche: 12 });
  },
  zeige(f) {
    const Y = this.Y, X2 = 1250, AB = 96;                                             // AB: die Kulisse kippt
    // Böen: erst leicht, dann stark
    const st = 0.16 * sanft((f - 14) / 14) * (1 - sanft((f - 40) / 12)) + sanft((f - 60) / 22) * (1 - sanft((f - 128) / 40)), bo = st * (0.72 + 0.09 * Math.sin(f * 0.55)) - 0.12 * Math.exp(-Math.max(f - 150, 0) / 20) * Math.sin(Math.max(f - 150, 0) * 0.28);
    const zieh = f * 1.2 + 260 * sanft((f - 56) / 90); this.himmel.innerHTML = [[200, 130, 10], [900, 90, 8], [1620, 150, 9]].map(([x, y, g]) => `<g transform="translate(${r1(((x + zieh * 1.6 + 300) % 2520) - 300)} ${y})">${wolke(g, WEISS, 5)}</g>`).join("");
    this.b1.innerHTML = this.echt(560, Y + 6, bo, f);
    // Kulisse: Sperrholz mit aufgemaltem Baum, Latte und Fußbrett; steht nur auf dem Boden
    const t = Math.max(f - AB, 0), w0 = f < AB ? 5 * st * Math.abs(Math.sin(f * 0.5)) * (f > 60 ? 1 : 0.4) : 0, wk = 59 * Math.min((t / 22) ** 2.4, 1), prall = t > 22 ? 6 * Math.exp(-(t - 22) / 8) * Math.abs(Math.sin((t - 22) * 0.36)) : 0, w = w0 + wk - prall;
    this.b2.innerHTML = `<g transform="translate(${X2 + 70} ${Y}) rotate(${r1(w)}) translate(-70 0)">${strich("M12,-300L92,-10", 14) + `<path d="M12,-300L92,-10" stroke="${WEISS}" stroke-width="5"/>`}<g transform="translate(11 0)">${vieleck([[-34, 0], [-22, -330], [22, -330], [34, 0]], INK, 7)}${krone(0, -446, 232, 168, { n: 12, seed: 3, w: 7, striche: 0, fill: INK })}</g>${vieleck([[-34, 0], [-22, -330], [22, -330], [34, 0]], WEISS, 7)}${strich("M-12,-82q-4,-30 2,-62M8,-150q6,-26 0,-56", 4)}${krone(0, -446, 232, 168, { n: 12, seed: 3, w: 7, striche: 12 })}${viereck(-84, -22, 160, 22, WEISS, 6)}${kreis(-60, -11, 4, INK, 1)}${kreis(52, -11, 4, INK, 1)}</g>`;
    // Staub beim Aufschlag
    let v = ""; if (t > 21 && t < 42) { const u = (t - 21) / 21; for (let i = 0; i < 6; i++) v += kreis(1590 + i * 62 + 26 * u * (i - 2.5), Y - 14 - 60 * u * (0.4 + 0.6 * zufall(i)), (12 + 16 * zufall(i * 3)) * Math.sin(Math.PI * Math.min(u + 0.15, 1)), WEISS, 5); }
    // Windstriche und Blätter
    let d = ""; const stark = Math.max(st - 0.05, 0); if (stark > 0.02) for (let i = 0; i < 11; i++) { const q = ((f * (26 + 10 * zufall(i)) + i * 397) % 2700) - 400, y = 90 + zufall(i * 5) * 480, l = 260 * Math.min(stark * 1.4, 1); if (zufall(i * 9) < stark + 0.2) d += `M${r1(q)},${r1(y)}q${r1(l * 0.3)},-14 ${r1(l * 0.6)},0t${r1(l * 0.6)},-2`; }
    let bl = ""; for (let i = 0; i < 12; i++) { const q = (f - 64 - i * 7) / 44; if (q > 0 && q < 1) bl += blatt1(620 + 1400 * q ** 1.4, 200 + 200 * zufall(i) + 260 * q * zufall(i * 3) + 40 * Math.sin(q * 9 + i), 40, f * 14 + i * 50, WEISS, 5, 0.4); }
    this.wind.innerHTML = v + (d ? strich(d, 6, rund) : "") + bl;
    // Person lehnt an der Kulisse, verliert den Halt, sieht dann nach unten
    this.fig.setz(f, [[0, "lehnt"], [62, "windet"], [AB + 3, "kippt"], [AB + 26, "schaut"], [150, "dreht"], [206, "zeigt"]], 1052 + 26 * Math.sin(Math.PI * anteil(f, AB + 3, 16)), Y + 6, { je: 1.6 });
    // Wurzeln: der ganze Halt lag die ganze Zeit unter der Erde
    const wu = sanft((f - 158) / 62); let r1a = "", r2a = ""; if (wu > 0) for (const e of this.wz) { const u = anteil(wu, e.ab / 0.32 * 0.25, 0.26); if (u <= 0.02) continue; const n = e.p.length - 1, m = u * n, q = e.p.slice(0, Math.floor(m) + 1); if (m < n) { const a = e.p[Math.floor(m)], b = e.p[Math.floor(m) + 1], c = m - Math.floor(m); q.push([mische(a[0], b[0], c), mische(a[1], b[1], c)]); } if (q.length > 1) { const s = kurve(q); r1a += `<path d="${s}" stroke-width="${r1(e.d + 12)}"/>`; r2a += `<path d="${s}" stroke-width="${r1(e.d)}"/>`; } }
    this.w1.innerHTML = r1a ? `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${INK}">${r1a}</g><g stroke="${GRUEN}">${r2a}</g></g>` : "";
  }
};

/* ---- 376 Schirm ohne Stoff ------------------------------------------------------ */
const p38stoff = {
  n: 270,
  baue(svg) {
    const Y = 800; this.Y = Y; svg.innerHTML = grundflaeche("p38o-r") + `<g class="himmel"></g>` + huegel(640, 60, 90) + wiese(Y - 30, 61, { n: 0 });
    this.himmel = svg.querySelector(".himmel");
    // Podest mit Stufe und Teppich, zwei Pfosten mit Seil, eine Girlande
    neu(svg, vieleck([[330, Y - 14], [1590, Y - 14], [1690, Y + 62], [230, Y + 62]], WEISS, 7) + viereck(230, Y + 62, 1460, 46, WEISS, 7) + `<rect x="230" y="${Y + 62}" width="1460" height="16" fill="url(#p38o-r)" stroke="${INK}" stroke-width="5"/>` + vieleck([[760, Y - 14], [1160, Y - 14], [1196, Y + 62], [724, Y + 62]], "url(#p38o-r)", 5) + vieleck([[724, Y + 62], [1196, Y + 62], [1196, Y + 108], [724, Y + 108]], "url(#p38o-r)", 5) + strich([[120, 940], [300, 985], [1500, 975], [1790, 930], [900, 1000]].map(([x, y]) => bueschel(x, y, 1.2)).join(""), 4, rund));
    neu(svg, [270, 1650].map(x => viereck(x - 9, 230, 18, Y - 200, WEISS, 6) + kreis(x, 220, 20, WEISS, 6)).join("")); this.fahnen = neu(svg, "");
    this.a = mensch(svg, "p38stoff-a", 32); this.papier = neu(svg, ""); this.b = mensch(svg, "p38stoff-b", 32); this.schirm = neu(svg, ""); this.haende = neu(svg, ""); this.regen = neu(svg, "");
  },
  // Schirmgestell: o = 0 zu, 1 offen; Griff bei (0, 0), Stock nach oben; Stoff fehlt
  gestell(o) {
    const L = 300, n = 6, sp = 214, ob = -L; let s = "", v = "";
    for (let i = 0; i < n; i++) { const k = i / (n - 1) * 2 - 1, x = mische(k * 20, k * sp, o), y = mische(ob + 176, ob + 74 + 30 * k * k - 22, o), mx = mische(k * 13, k * sp * 0.62, o), my = mische(ob + 80, ob - 2 + 14 * k * k, o); v += `M0,${ob}Q${r1(mx)},${r1(my)} ${r1(x)},${r1(y)}`; if (Math.abs(k) > 0.1) s += `M0,${r1(mische(ob + 150, ob + 96, o))}L${r1(mische(k * 12, k * sp * 0.52, o))},${r1(mische(ob + 92, ob + 14 + 8 * k * k, o))}`; s += `M${r1(x)},${r1(y)}m-7,0h14`; }
    return strich(`M0,${ob - 34}V58q0,34 -26,34q-24,0 -24,-24`, 17) + `<path d="M0,${ob - 30}V58q0,34 -26,34q-24,0 -24,-24" fill="none" stroke="${WEISS}" stroke-width="6"/>` + strich(s, 5) + strich(v, 10, rund) + viereck(-12, mische(ob + 138, ob + 84, o), 24, 24, WEISS, 5) + viereck(-9, ob - 8, 18, 18, INK, 3);
  },
  schleife: (x, y, g) => `<g transform="translate(${x} ${y}) scale(${g})"><path d="M-6,8L-34,64L-14,58L-6,74L8,12ZM6,8L34,64L14,58L6,74L-8,12Z" fill="${GRUEN}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M0,0C-30,-46 -74,-34 -66,0C-74,34 -30,42 0,0C30,-46 74,-34 66,0C74,34 30,42 0,0Z" fill="${GRUEN}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${viereck(-14, -14, 28, 28, GRUEN, 6)}</g>`,
  zeige(f) {
    const Y = this.Y, U = 34, R = 128, OF = 146;                                        // U: Übergabe, R: Regen, OF: aufspannen
    // Himmel zieht sich zu
    const zu = sanft((f - 84) / 44), sx = 1500 + 120 * zu; this.himmel.innerHTML = `<g transform="translate(1420 170)">${sonne(76, f / 40)}</g>` + [[240, 120, 15, -700], [960, 84, 17, -900], [1650, 130, 16, 2700]].map(([x, y, g, v]) => `<g transform="translate(${r1(mische(v, x, zu))} ${y})">${wolke(g, "url(#p38o-r)", 6, 1.3)}</g>`).join("");
    // Girlande schaukelt, im Regen hängt sie tiefer
    const tief = 70 + 26 * sanft((f - R - 10) / 40), wi = Math.sin(f / 13), P = u => [mische(270, 1650, u), 232 + tief * 4 * u * (1 - u) + 5 * wi * Math.sin(u * 6)]; let g = strich("M" + [...Array(25)].map((_, i) => P(i / 24).map(r1).join(",")).join("L"), 5);
    for (let i = 0; i < 14; i++) { const u = (i + 0.5) / 14, p = P(u); g += `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(7 * Math.sin(f / 9 + i))})">${vieleck([[-26, 0], [26, 0], [0, 56]], i % 2 ? WEISS : "url(#p38o-r)", 5)}</g>`; } this.fahnen.innerHTML = g;
    // links: überreicht, klatscht, rettet sich unter die Urkunde
    const xa = 700, xb = 1200, ha = this.a.setz(f, [[0, "haelt"], [14, "reicht"], [U + 12, "laesst"], [U + 28, "klatscht"], [104, "ruht"], [R + 30, "schuetzt"]], xa, Y, { je: f > U + 28 && f < 104 ? 1.5 : 1.7 });
    // klatschen: die Folge läuft hin und her
    if (f >= U + 28 && f < 104) this.a.setz(0, [[0, "klatscht"]], xa, Y); if (f >= U + 28 && f < 104) setze(this.a.g, figur("p38stoff-a", "klatscht", Math.floor((f - U - 28) / 2) % 8 < 4 ? 4 + Math.floor((f - U - 28) / 2) % 8 % 3 : 6 - Math.floor((f - U - 28) / 2) % 8 % 3));
    const hb = this.b.setz(f, [[0, "steht"], [U - 12, "nimmt"], [U + 14, "stolz"], [OF - 6, "stemmt"], [OF + 26, "schaut"], [OF + 74, "traurig"]], xb, Y, { links: true, je: 1.8 });
    // Schirm: liegt quer auf beiden Händen, wandert, steht dann in der Hand
    const auf = weg(f, U + 12, 18), o = Math.max(plopp(f, OF, 12) + (f > OF + 12 ? 0.07 * Math.exp(-(f - OF - 12) / 8) * Math.sin((f - OF) * 0.9) : 0), 0), ga = [ha.r[0] + 2, ha.r[1]], gb = [hb.r[0], hb.r[1]], u = weg(f, U, 12), p = f < U ? ga : [mische(ga[0], gb[0], u), mische(ga[1], gb[1], u)], w = mische(-9, 0, auf) + (f > OF ? 5 * Math.sin((f - OF) * 0.16) * Math.exp(-(f - OF) / 60) : 0);
    // vor dem Aufrichten liegt der Schwerpunkt des Schirms über den Händen
    const vor = 1 - auf, gx = p[0], gy = p[1];
    this.schirm.innerHTML = `<g transform="translate(${r1(gx)} ${r1(gy)}) rotate(${r1(w)})">${this.gestell(o)}${this.schleife(0, 34, 0.74)}</g>`;
    // Urkunde: geprüft, auf Papier; sie hilft wenigstens als Dach
    const da = weg(f, R + 32, 10), nass = sanft((f - R - 50) / 60); this.papier.innerHTML = f >= R + 32 ? `<g transform="translate(${r1((ha.l[0] + ha.r[0]) / 2)} ${r1(mische(Y - 200, (ha.l[1] + ha.r[1]) / 2 - 34, da))}) scale(${r1(da * 100) / 100})"><path d="M-170,-46H170L190,${r1(14 + 34 * nass)}Q100,${r1(18 - 10 * nass)} 0,14T-190,${r1(14 + 34 * nass)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>${strich("M-140,-24H-20M-144,-6H-40", 6)}${haken(96, -18, 50, 12)}</g>` : "";
    // Regen: fällt durch das Gestell, prasselt auf Papier und Köpfe
    const kopf = (x, r) => x0 => Math.abs(x0 - x) < r, ka = kopf(xa, 185), kb = kopf(xb, 78), ka0 = kopf(xa, 78), dach = x => ka(x) && f > R + 40 ? Y - 478 : ka0(x) ? Y - 462 : kb(x) ? Y - 452 : x > 330 && x < 1600 ? Y + 6 + 46 * zufall(Math.floor(x * 3)) : Y + 40 + 180 * zufall(Math.floor(x));
    let r = f > R ? regen(f, 10, 1910, 150, dach, 130, { von: R, weg: 760 }) : "";
    // Tropfen laufen von Haar und Händen, eine Pfütze wächst
    const pf = sanft((f - R - 30) / 70); if (pf > 0.02) r = `<path d="M${xb - 190 * pf},${Y + 34}q${r1(60 * pf)},${r1(-22 * pf)} ${r1(150 * pf)},${r1(-14 * pf)}t${r1(180 * pf)},${r1(6 * pf)}q${r1(40 * pf)},${r1(14 * pf)} ${r1(-20 * pf)},${r1(24 * pf)}t${r1(-230 * pf)},${r1(4 * pf)}t${r1(-80 * pf)},${r1(-20 * pf)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + r;
    if (f > OF + 30) for (const [dx, dy, i] of [[-92, -374, 0], [94, -370, 1]]) { const q = (f + i * 13) % 26; r += tropfen(xb + dx, Y + dy + 0.9 * q * q * 0.6, 9, WEISS, 4); }
    this.regen.innerHTML = r;
    // Konfetti bei der Übergabe
    let k = ""; for (let i = 0; i < 26; i++) { const q = f - U - 16 - i * 0.8; if (q > 0 && q < 74) k += `<rect x="-8" y="-5" width="16" height="10" transform="translate(${r1(500 + zufall(i) * 900 + 20 * Math.sin(q / 6 + i))} ${r1(-20 + q * (9 + 5 * zufall(i * 3)))}) rotate(${r1(q * 9 + i * 40)})" fill="${i % 3 ? WEISS : INK}" stroke="${INK}" stroke-width="4"/>`; }
    this.haende.innerHTML = k;
  }
};

/* ---- 455 Baum für später ----------------------------------------------------------- */
const p38baum = {
  n: 280,
  baue(svg) {
    const Y = 810; this.Y = Y; svg.innerHTML = grundflaeche("p38a-r") + `<g class="himmel"></g>` + huegel(660, 100, 80) + wiese(Y - 40, 71, { n: 22 });
    this.himmel = svg.querySelector(".himmel"); this.baum = neu(svg, "");
    // Bank von vorn: Lehne, Sitz, Beine
    neu(svg, viereck(236, 588, 24, 150, WEISS, 6) + viereck(620, 588, 24, 150, WEISS, 6) + brett(206, 590, 468, 40, 6) + brett(206, 646, 468, 40, 6)); this.sitz = neu(svg, brett(196, 718, 488, 34, 7) + viereck(226, 752, 28, Y - 740, WEISS, 6) + viereck(626, 752, 28, Y - 740, WEISS, 6));
    this.jung = mensch(svg, "p38baum-jung", 30); this.mittel = mensch(svg, "p38baum-mittel", 30); this.alt = mensch(svg, "p38baum-alt", 30); this.kind = mensch(svg, "p38baum-kind", 26); this.neu = neu(svg, ""); this.laub = neu(svg, "");
  },
  setzling: (x, y, g, w, fill) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${g})">${band([[0, 0], [3, -44], [0, -92]], 11, 7, fill, 5)}${blatt1(1, -44, 52, -28, fill, 5, 0.36)}${blatt1(1, -58, 52, 208, fill, 5, 0.36)}${blatt1(0, -88, 46, -62, fill, 5, 0.36)}${blatt1(0, -88, 42, -128, fill, 5, 0.36)}</g>`,
  zeige(f) {
    const Y = this.Y, X = 960, A = 48, B = 176;                                         // Jahre laufen von A bis B
    // Himmel: ein Bogen je Jahr, zum Schluss steht die Sonne
    const j = f < A ? 0.32 : 0.32 + 5.12 * sanft((f - A) / (B - A)) , a = Math.PI * (0.08 + 0.84 * (j % 1)); this.himmel.innerHTML = `<g transform="${ort(960 - 900 * Math.cos(a), 640 - 500 * Math.sin(a))}">${sonne(62, f / 40)}</g>` + [[300, 130, 9], [1100, 90, 7], [1700, 170, 8]].map(([x, y, g]) => `<g transform="translate(${r1(((x + j * 1500 + 260) % 2440) - 260)} ${y})">${wolke(g, WEISS, 5)}</g>`).join("");
    // Baum wächst
    const u = sanft((f - A + 4) / (B - A)), wi = 5 * Math.sin(f / 17), YB = Y - 8; let s = `<path d="M${X - 90},${Y + 2}Q${X},${Y - 34} ${X + 90},${Y + 2}Q${X},${Y + 26} ${X - 90},${Y + 2}Z" fill="url(#p38a-r)" stroke="${INK}" stroke-width="5"/>`;
    if (u < 0.09) s += this.setzling(X, YB, 1 + 4 * u, 2 * Math.sin(f / 11) + (f > 8 && f < 30 ? 3 * Math.sin(f * 0.6) : 0), GRUEN);
    else {
      const h = mische(150, 385, u), b0 = mische(16, 84, u), b1 = b0 * 0.62, ka = mische(80, 520, u), kb = mische(70, 216, u), ky = YB - h - kb * 0.62, top = YB - h - 20;
      s += `<path d="M${r1(X - b0 * 1.05)},${YB + 6}Q${r1(X - b0 * 0.55)},${r1(YB - 20)} ${r1(X - b0 / 2)},${r1(YB - h * 0.3)}L${r1(X - b1 / 2)},${r1(top)}H${r1(X + b1 / 2)}L${r1(X + b0 / 2)},${r1(YB - h * 0.3)}Q${r1(X + b0 * 0.55)},${r1(YB - 20)} ${r1(X + b0 * 1.05)},${YB + 6}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + strich([0.2, 0.42, 0.6].map((v, i) => `M${r1(X + (i - 1) * b0 * 0.2)},${r1(YB - h * v)}q${i % 2 ? 6 : -6},${r1(-h * 0.07)} 0,${r1(-h * 0.14)}`).join(""), 4);
      if (u > 0.45) s += `<path d="M${r1(X - b1 * 0.4)},${r1(YB - h * 0.74)}L${r1(X - ka * 0.5)},${r1(ky + kb * 0.5)}M${r1(X + b1 * 0.4)},${r1(YB - h * 0.78)}L${r1(X + ka * 0.5)},${r1(ky + kb * 0.5)}" stroke="${INK}" stroke-width="${r1(b0 * 0.42)}"/><path d="M${r1(X - b1 * 0.3)},${r1(YB - h * 0.72)}L${r1(X - ka * 0.5)},${r1(ky + kb * 0.5)}M${r1(X + b1 * 0.3)},${r1(YB - h * 0.76)}L${r1(X + ka * 0.5)},${r1(ky + kb * 0.5)}" stroke="${WEISS}" stroke-width="${r1(b0 * 0.42 - 13)}"/>`;
      s += krone(X + wi, ky, ka, kb, { n: 9 + Math.round(5 * u), seed: 5, w: 7, striche: 5 + Math.round(12 * u) });
    }
    this.baum.innerHTML = s;
    // Blätter fallen, wenn ein Jahr vergeht
    let l = ""; if (u > 0.2) for (let i = 0; i < 9; i++) { const q = (f - 84 - i * 11) / 34; if (q > 0 && q < 1) l += blatt1(X + (zufall(i) - 0.5) * 900 * u + 40 * Math.sin(q * 8 + i), mische(YB - 300, Y + 30, q), 36, 200 * q + i * 60 + 60 * Math.sin(q * 9), WEISS, 5, 0.4); } this.laub.innerHTML = l;
    // dieselbe Person: jung, erwachsen, alt
    const M1 = 88, M2 = 140, ST = 176; zeig(this.jung.g, f < M1); zeig(this.mittel.g, f >= M1 && f < M2); zeig(this.alt.g, f >= M2);
    const xs = X - 118;
    if (f < M1) this.jung.setz(f, [[0, "kniet"], [24, "auf"], [46, "steht"]], xs, Y, { je: 1.7 });
    else if (f < M2) this.mittel.setz(f, [[M1, "steht"]], X - 250, Y);
    else { const si = weg(f, ST - 8, 18); this.alt.setz(f, [[M2, "steht"], [ST - 8, "setzt"], [ST + 10, "sitzt"], [216, "schaut"], [240, "winkt"]], 470, Y - 43 * si, { je: 1.8 }); }
    // ein Kind bringt den nächsten Setzling
    const ab = 182, xk = mische(2010, 1660, anteil(f, ab, 40)); zeig(this.kind.g, f >= ab); let n = "";
    if (f >= ab) {
      const h = this.kind.setz(f, [[ab, "geht", 1], [ab + 40, "kniet"], [ab + 54, "klopft", 1]], xk, Y + 6, { links: true, je: f < ab + 40 ? 1.1 : 1.7 }), e = weg(f, ab + 40, 14), z = [1530, Y + 4];
      if (e > 0.3) n += `<path d="M${z[0] - 74 * e},${Y + 14}Q${z[0]},${Y + 14 - 34 * e} ${z[0] + 74 * e},${Y + 14}Q${z[0]},${Y + 14 + 22 * e} ${z[0] - 74 * e},${Y + 14}Z" fill="url(#p38a-r)" stroke="${INK}" stroke-width="5"/>`;
      n += this.setzling(mische(h.l[0] - 12, z[0], e), mische(h.l[1] + 20, z[1], e), 1.05, mische(6, 0, e) + 2 * Math.sin(f / 11), GRUEN);
    }
    this.neu.innerHTML = n;
  }
};

Object.assign(EFFEKTE, { p38giesskanne, p38scheuche, p38samen, p38kompost, p38blitz, p38prozent, p38hahn, p38wurzeln, p38stoff, p38baum });
}
