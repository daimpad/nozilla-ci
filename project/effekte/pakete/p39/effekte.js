/* Paket 39: Sommer, Winter, Nacht und Feuer. Bauweise: EFFEKTE.md. */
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

/* Nacht als Linienraster ohne Grund, w in Zehnteln der Deckung, je Bild einstellbar über linien(svg, id, w).
   Abstand 6: geht bei 1280, 960 und 640 Punkten Breite ganz auf, sonst entstehen beim Verkleinern Streifen. */
const NACHTLINIEN = (id, w = 3) => `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0,3H6" stroke="#000" stroke-width="${r1(w * 0.6)}"/></pattern>`;
const linien = (svg, id, w) => svg.querySelector(`[id="${id}"] path`).setAttribute("stroke-width", r1(Math.max(w * 0.6, 0)));
/* Flamme mit drei Zungen, Fuß bei (x, y), Breite b, Höhe h */
function flamme(x, y, b, h, f, fill = WEISS, w = 6, s = 0) {
  const k = (a, p) => Math.sin(f * a + p + s), a = [x - 0.34 * b + 0.07 * b * k(0.31, 1), y - h * (0.6 + 0.07 * k(0.43, 0))], c = [x + 0.04 * b + 0.1 * b * k(0.23, 2), y - h * (0.95 + 0.05 * k(0.37, 3))], e = [x + 0.38 * b + 0.07 * b * k(0.29, 4), y - h * (0.52 + 0.08 * k(0.47, 5))], v = [x - 0.17 * b, y - 0.4 * h], u = [x + 0.24 * b, y - 0.36 * h];
  const p = (q, m) => ecken([[q[0] + m[0] * b, q[1] + m[1] * h]]);
  return `<path d="M${ecken([[x - 0.3 * b, y]])}C${p([x, y], [-0.62, -0.16])} ${p(a, [-0.16, 0.24])} ${ecken([a])}C${p(a, [0.02, 0.1])} ${p(v, [-0.02, 0.05])} ${ecken([v])}C${p(v, [-0.04, -0.2])} ${p(c, [-0.06, 0.2])} ${ecken([c])}C${p(c, [0.06, 0.18])} ${p(u, [0.05, -0.12])} ${ecken([u])}C${p(u, [0.08, 0])} ${p(e, [0.02, 0.1])} ${ecken([e])}C${p(e, [0.16, 0.2])} ${p([x, y], [0.6, -0.16])} ${ecken([[x + 0.3 * b, y]])}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
}
/* Kerzenflamme, Fuß bei (0, 0) */
const licht = (h, f, fill = WEISS, w = 5) => { const s = 3 * Math.sin(f * 0.27), k = h * (1 + 0.04 * Math.sin(f * 0.41)); return `<path d="M0,0C${r1(-h * 0.44)},${r1(-h * 0.12)} ${r1(-h * 0.3 + s)},${r1(-k * 0.55)} ${r1(s)},${r1(-k)}C${r1(h * 0.3 + s)},${r1(-k * 0.55)} ${r1(h * 0.44)},${r1(-h * 0.12)} 0,0Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; };
const stern = (x, y, r, w = 4, fill = WEISS) => `<path d="M${ecken([[x, y - r]])}L${ecken([[x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]])}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
/* Schneehaufen, Mitte unten bei (x, y) */
function haufen(x, y, b, h, s = 0, fill = WEISS, w = 6) {
  if (h < 3) return ""; const n = 9, p = []; for (let i = 0; i <= n; i++) { const t = i / n; p.push([x + b * (t - 0.5), y - h * Math.pow(Math.sin(Math.PI * t), 0.8) * (0.93 + 0.14 * zufall(i * 3 + s))]); }
  return `<path d="${kurve(p)}Q${r1(x)},${r1(y + 16)} ${r1(x - b / 2)},${r1(y)}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>` + (h > 40 ? strich(`M${r1(x - b * 0.2)},${r1(y - h * 0.42)}q${r1(b * 0.05)},${r1(-h * 0.1)} ${r1(b * 0.11)},${r1(-h * 0.07)}M${r1(x + b * 0.1)},${r1(y - h * 0.6)}q${r1(b * 0.05)},${r1(-h * 0.08)} ${r1(b * 0.1)},0M${r1(x + b * 0.18)},${r1(y - h * 0.24)}h${r1(b * 0.09)}`, 4, rund) : "");
}
/* Tanne mit Schnee */
const tanne = (x, y, g, w = 5) => viereck(x - 9 * g, y - 34 * g, 18 * g, 34 * g, WEISS, w) + [[0, 78], [58, 64], [110, 48]].map(([d, b]) => vieleck([[x - b * g, y - (30 + d) * g], [x, y - (128 + d) * g], [x + b * g, y - (30 + d) * g], [x + b * 0.4 * g, y - (40 + d) * g], [x, y - (28 + d) * g], [x - b * 0.4 * g, y - (40 + d) * g]], WEISS, w)).join("");
/* Teil eines Linienzugs, u von 0 bis 1 */
function zugteil(p, u) {
  if (u <= 0) return ""; const l = []; let s = 0; for (let i = 1; i < p.length; i++) { l.push(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); s += l[i - 1]; }
  let r = s * Math.min(u, 1), d = "M" + ecken([p[0]]); for (let i = 1; i < p.length && r > 0; i++) { const t = Math.min(r / l[i - 1], 1); d += "L" + ecken([[mische(p[i - 1][0], p[i][0], t), mische(p[i - 1][1], p[i][1], t)]]); r -= l[i - 1]; }
  return d;
}

/* ---- 366 Lagerfeuer --------------------------------------------------------- */
const p39feuer = {
  n: 270,
  baue(svg) {
    const Y = 800; this.Y = Y; this.svg = svg;
    svg.innerHTML = grundflaeche("p39f-r") + `<defs>${NACHTLINIEN("p39f-n1")}${NACHTLINIEN("p39f-n2")}</defs>` + huegel(640, 110, 70) + [[150, 1.35], [300, 1.05], [1560, 1], [1720, 1.45], [1870, 1.1]].map(([x, g]) => tanne(x, 668, g)).join("") + wiese(Y - 60, 13, { n: 20 });
    this.nacht = neu(svg, ""); this.sterne = neu(svg, "");
    // Holzstoß rechts: genug für alle, von Anfang an zu sehen
    this.stoss = neu(svg, [0, 1, 2, 3].map(i => this.scheit(1742 + (i % 2) * 10, Y - 14 - i * 54, WEISS)).join("") + viereck(1652, 590, 16, 236, WEISS, 5) + viereck(1822, 590, 16, 236, WEISS, 5));
    this.gruen0 = neu(svg, "");
    // Sitzstämme
    neu(svg, [[360, 210], [650, 200], [1330, 230]].map(([x, b]) => `<rect x="${x - b / 2}" y="${Y - 66}" width="${b}" height="62" rx="0" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><ellipse cx="${x + b / 2}" cy="${Y - 35}" rx="16" ry="31" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><ellipse cx="${x + b / 2}" cy="${Y - 35}" rx="7" ry="15" fill="none" stroke="${INK}" stroke-width="4"/>` + strich(`M${x - b * 0.4},${Y - 46}h${b * 0.3}M${x},${Y - 24}h${b * 0.3}`, 4)).join(""));
    this.a = mensch(svg, "p39feuer-a", 31); this.b = mensch(svg, "p39feuer-b", 31); this.feuer = neu(svg, ""); this.c = mensch(svg, "p39feuer-c", 31); this.holz = neu(svg, "");
  },
  scheit: (x, y, fill, w = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})"><rect x="-76" y="-22" width="150" height="44" fill="${fill}" stroke="${INK}" stroke-width="6"/>${strich("M-56,-7h46M4,8h44", 4)}<ellipse cx="76" rx="12" ry="22" fill="${WEISS}" stroke="${INK}" stroke-width="6"/></g>`,
  zeige(f) {
    const Y = this.Y, X = 985, st = 126, hin = 146, da = 162, ab = 176, zu = 200, legt = 204, brennt = 216;
    // Glut: brennt herunter, bis nachgelegt wird
    const g = (1 - 0.8 * sanft((f - 24) / 90)) * (1 - 0.4 * sanft((f - 114) / 40)) + 0.95 * weg(f, brennt, 26) - 0.12 * weg(f, 1000, 1);
    const R = 330 + 420 * g + 6 * Math.sin(f * 0.5) * g, d = 1 - Math.min(g, 1), rad = (r, m) => { const p = []; for (let i = 0; i < 40; i++) { const w = i * PI2 / 40; p.push([X + r * 1.25 * Math.cos(w), 740 + r * m * Math.sin(w)]); } return "M" + ecken(p.slice(0, 1)) + "L" + ecken(p.slice(1)) + "Z"; };
    linien(this.svg, "p39f-n1", 2.2 + 2.4 * d); linien(this.svg, "p39f-n2", 1 + 1.2 * d);
    this.nacht.innerHTML = `<path d="M0,0H1920V1080H0Z${rad(R * 1.25, 0.86)}" fill="url(#p39f-n1)" fill-rule="evenodd"/><path d="${rad(R * 1.25, 0.86)}${rad(R * 0.86, 0.82)}" fill="url(#p39f-n2)" fill-rule="evenodd"/>`;
    this.sterne.innerHTML = [...Array(15)].map((_, i) => { const x = 60 + 1800 * ((i * 0.381) % 1), y = 50 + 300 * zufall(i * 5 + 2), k = Math.hypot((x - X) / 1.25, (y - 740) / 0.86) > R * 1.12 ? 1 : 0; return k ? stern(x, y, 15 + 9 * zufall(i) + 2 * Math.sin(f / 9 + i * 2)) : ""; }).join("") + `<g transform="translate(330 170)">${mond(58)}</g>`;
    // Feuerstelle: Steine, Scheite, Flamme
    let s = strich(`M${X - 108},${Y - 4}L${X + 90},${Y - 54}M${X + 108},${Y - 4}L${X - 90},${Y - 54}`, 34, rund) + `<path d="M${X - 108},${Y - 4}L${X + 90},${Y - 54}M${X + 108},${Y - 4}L${X - 90},${Y - 54}" stroke="${WEISS}" stroke-width="${22}" stroke-linecap="round"/>`;
    const h = 46 + 330 * g, b = 60 + 190 * g; 
    s += flamme(X, Y - 34, b, h, f) + flamme(X + 4, Y - 32, b * 0.5, h * 0.5, f + 9, "url(#p39f-r)", 5, 2);
    if (f >= legt + 6) s += this.scheit(X, mische(Y - 72, Y - 48, weg(f, legt + 6, 8)), GRUEN, mische(-3, 5, weg(f, legt + 6, 8)));
    s += [-150, -98, -40, 20, 82, 140].map((x, i) => `<path d="M${X + x - 32},${Y + 20}q-4,-32 18,-36t34,2q18,10 12,34Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`).join("");
    // Funken steigen, kräftig beim Nachlegen
    for (let i = 0; i < 12; i++) { const T = 34, t = ((f + i * 11) % T) / T, los = f - t * T, viel = los >= brennt - 4 && los < brennt + 26; if (viel || (i < 4 && g > 0.25)) s += kreis(X + (zufall(i * 3) - 0.5) * b * (0.6 + t) + 14 * Math.sin(t * 9 + i), Y - 60 - h * 0.6 - t * 240, 7 * (1 - 0.6 * t), WEISS, 4); }
    // schmaler Rauch, wenn nur noch Glut da ist
    if (g < 0.32 && f < brennt) s += strich([0, 1].map(i => { const p = []; for (let j = 0; j < 7; j++) p.push([X + (i - 0.5) * 34 + (6 + j * 3) * Math.sin(f * 0.13 - j * 0.9 + i * 2), Y - 110 - j * 36]); return kurve(p); }).join(""), 5, rund);
    this.feuer.innerHTML = s;
    // Personen
    const zit = f > 104 && f < brennt + 8 ? 1.6 * Math.sin(f * 2.2) : 0, sitz = [[0, "warm"], [42, "matt"], [84, "kalt"], [100, "blickt"], [120, "zurueck"], [brennt + 6, "froh"]];
    this.a.setz(f, sitz, 360 + zit, Y - 14); this.b.setz(f, [[0, "warm"], [48, "matt"], [78, "kalt"], [106, "blickt"], [128, "zurueck"], [brennt + 9, "froh"]], 650 - zit, Y - 14);
    let x = 1330, links = false, plan = [[0, "warm"], [45, "matt"], [88, "kalt"], [st, "auf"], [hin, "geht", 1], [da, "greift"]], je = 1.4, y = Y - 14 + 14 * sanft((f - st) / 20);
    if (f >= hin) x = mische(1330, 1640, anteil(f, hin, da - hin)); if (f >= ab) { links = true; x = mische(1640, X + 226, anteil(f, ab, zu - ab)); plan = [[ab, "traegt", 1], [zu, "legt"], [brennt, "freut"]]; je = f < zu ? 0.75 : 1.2; } else if (f >= hin && f < da) je = 0.75;
    const H = this.c.setz(f, plan, x + (f > 96 && f < st ? -zit : 0), y, { links, je });
    // das Scheit: oben auf dem Stoß, in den Händen, im Feuer
    const oben = [1742, Y - 14 - 4 * 46], hand = [(H.l[0] + H.r[0]) / 2 + (links ? -34 : 34), (H.l[1] + H.r[1]) / 2 - 18], n = weg(f, da + 6, 6);
    let q = ""; if (f < da + 6) q = this.scheit(oben[0], oben[1], GRUEN); else if (f < legt + 6) { const e = sanft((f - legt) / 6); q = this.scheit(mische(mische(oben[0], hand[0], n), X, e), mische(mische(oben[1], hand[1], n), Y - 72, e), GRUEN, -3); }
    this.gruen0.innerHTML = f < da + 6 ? q : ""; this.holz.innerHTML = f < da + 6 ? "" : q;
  }
};

/* ---- 369 Sternbild ---------------------------------------------------------- */
const p39stern = {
  n: 240,
  baue(svg) {
    const Y = 800; this.Y = Y; svg.innerHTML = grundflaeche("p39s-r") + `<defs>${NACHTLINIEN("p39s-n", 2.4)}</defs><rect width="1920" height="1080" fill="url(#p39s-n)"/>`;
    this.himmel = neu(svg, ""); this.bild = neu(svg, "");
    neu(svg, `<path d="M-30,700C200,640 420,650 620,730S1000,850 1300,842S1700,800 1950,826V1120H-30Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>` + strich([[120, 800], [330, 860], [560, 830], [760, 910], [1010, 930], [1250, 905], [1480, 960], [1700, 890], [1830, 950], [900, 990], [430, 960]].map(([x, y]) => bueschel(x, y, 1.1)).join(""), 4, rund) + tanne(1640, 836, 0.9) + tanne(1760, 842, 1.25));
    this.a = mensch(svg, "p39stern-a", 31); this.b = mensch(svg, "p39stern-b", 31);
    // sieben Sterne des Wagens, dazu viele andere
    this.S = [[790, 250], [1170, 280], [1130, 500], [830, 490], [1310, 236], [1430, 276], [1570, 190]];
    this.andere = []; for (let i = 0; this.andere.length < 46 && i < 400; i++) { const x = 40 + 1840 * zufall(i * 7 + 1), y = 40 + 600 * zufall(i * 11 + 3); if ((x > 760 || y < 250) && [...this.S, ...this.andere].every(p => Math.hypot(p[0] - x, p[1] - y) > 84)) this.andere.push([x, y, 10 + 13 * zufall(i * 3)]); }
  },
  zeige(f) {
    const Y = this.Y, S = this.S, da = 142, fk = i => 1.8 * Math.sin(f / 8 + i * 1.7);
    this.himmel.innerHTML = this.andere.map((p, i) => stern(p[0], p[1], p[2] + fk(i))).join("");
    const L = [[S[0], S[3], S[2], S[1]], [S[0], S[1]], [S[1], S[4], S[5], S[6]]], ab = [[34, 26], [76, 16], [106, 24]];
    // rollt an, federt aus
    const r = 210 * sanft((f - 160) / 50), hub = f >= 160 && f < 212 ? 7 * Math.abs(Math.sin(f * 0.45)) : 0, k = plopp(f, da, 14); let s = "";
    if (k > 0) {
            const v = sanft((f - da) / 10), o0 = [mische(S[3][0], S[0][0], v), mische(S[3][1], S[0][1], v)], o1 = [mische(S[2][0], S[1][0], v), mische(S[2][1], S[1][1], v)]; s += vieleck([o0, o1, S[2], S[3]], WEISS, 6); if (v >= 1) s += strich([0.33, 0.66].map(t => "M" + ecken([[mische(S[0][0], S[3][0], t), mische(S[0][1], S[3][1], t)]]) + "L" + ecken([[mische(S[1][0], S[2][0], t), mische(S[1][1], S[2][1], t)]])).join("") + [0.28, 0.72].map(t => "M" + ecken([[mische(S[0][0], S[1][0], t), mische(S[0][1], S[1][1], t)]]) + "L" + ecken([[mische(S[3][0], S[2][0], t), mische(S[3][1], S[2][1], t)]])).join(""), 4);
    }
    const zug = (w, farbe) => `<path d="${L.map((p, i) => zugteil(p, anteil(f, ab[i][0], ab[i][1]))).join("")}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (f >= 34) s += zug(24, INK) + zug(13, GRUEN);
    if (k > 0) for (const p of [S[3], S[2]]) { const R = 88 * k, w = r / 88 * 180 / Math.PI; s += `<g transform="translate(${p[0]} ${p[1] + 20 * k}) rotate(${r1(w)})">${kreis(0, 0, R, WEISS, 7)}${kreis(0, 0, R * 0.78, "none", 5)}${strich(strahlen(0, 0, R * 0.2, R * 0.78, 8, 0.2), 7)}</g>`; }
    // Sterne liegen obenauf; wird einer verbunden, springt er kurz größer auf
    const wann = [34, 60, 51, 41, 114, 121, 130]; s += S.map((p, i) => stern(p[0], p[1] + (i === 2 || i === 3 ? 20 * k : 0), 22 + fk(i) + 10 * weg(f, wann[i], 6) + 12 * Math.sin(Math.PI * anteil(f, wann[i], 12)), 5)).join("");
    this.bild.innerHTML = `<g transform="translate(${r1(r)} ${r1(-hub)}) rotate(${r1(f >= da ? 2.4 * Math.sin((f - da) * 0.5) * Math.exp(-(f - da) / 14) : 0)} 980 500)">${s}</g>` + (r > 20 && r < 205 ? strich([0, 1, 2].map(i => `M${r1(690 + r - i * 16)},${430 + i * 50}h${-60 - 26 * i}`).join(""), 6, rund) : "");
    this.a.setz(f, [[0, "schaut"], [24, "eins"], [66, "zwei"], [98, "drei"], [172, "jubelt"]], 290, 690);
    const sp = f >= 178 && f < 214 ? 26 * Math.abs(Math.sin((f - 178) * Math.PI / 18)) : 0; this.b.setz(f, [[0, "schaut"], [56, "denkt"], [da + 2, "staunt"], [174, "jubelt"]], 585, 752 - sp);
  }
};

/* ---- 401 Schneemann im Frühling --------------------------------------------- */
const p39schnee = {
  n: 270,
  baue(svg) {
    const Y = 800; this.Y = Y; svg.innerHTML = grundflaeche("p39m-r") + `<g class="himmel"></g>` + huegel(640, 120, 90) + tanne(1700, 690, 1.3) + tanne(1840, 700, 1) + wiese(Y - 70, 3, { n: 0 });
    this.himmel = svg.querySelector(".himmel"); this.gras = neu(svg, ""); this.bau = neu(svg, ""); this.a = mensch(svg, "p39schnee-a", 31); this.b = mensch(svg, "p39schnee-b", 31); this.hut = neu(svg, ""); this.vorn = neu(svg, "");
    this.gb = [...Array(20)].map((_, i) => [50 + zufall(i * 3 + 2) * 1820, Y - 30 + zufall(i * 5) * 250, zufall(i)]);
  },
  hutbild: () => `<path d="M-56,0L-50,-112Q0,-126 50,-112L56,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-56,0L-54,-34H54L56,0Z" fill="${GRUEN}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-98,0Q0,-18 98,0Q100,18 0,20T-98,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
  zeige(f) {
    const Y = this.Y, X = 1010, u = sanft((f - 96) / 112), hoch = 1 - u;
    // Wolke zieht ab, die Sonne kommt groß heraus
    const wx = 240 - 800 * sanft((f - 62) / 50), gr = 70 + 46 * weg(f, 82, 26); this.himmel.innerHTML = `<g transform="translate(230 200)">${f < 76 ? kreis(0, 0, gr, WEISS, 6) : sonne(gr, f / 50)}</g><g transform="translate(${r1(wx)} 220)">${wolke(13, WEISS, 6)}</g><g transform="translate(${r1(1430 + f * 0.4)} 130)">${wolke(9, WEISS, 5)}</g>`;
    // Wiese kommt unter dem Schnee hervor, zuletzt blüht sie
    this.gras.innerHTML = this.gb.map(([x, y, z], i) => { const g = weg(f, 120 + 70 * z, 30), bl = plopp(f, 196 + 30 * z, 14); if (g <= 0) return ""; let s = strich(bueschel(x, y, (0.7 + 0.6 * z) * g), 4, rund); if (i % 2 && bl > 0 && y < 960) s += strich(`M${r1(x + 26)},${r1(y)}v${r1(-46 * bl)}`, 5) + [0, 1, 2, 3, 4].map(j => kreis(x + 26 + 13 * bl * Math.cos(j * 1.257), y - 50 * bl + 13 * bl * Math.sin(j * 1.257), 9 * bl, WEISS, 4)).join("") + kreis(x + 26, y - 50 * bl, 6 * bl, INK, 0); return s; }).join("");
    // Pfütze wächst
    const pf = sanft((f - 110) / 100), P = pf > 0.02 ? `<path d="${kurve([[X - 420 * pf, Y + 8], [X - 250 * pf, Y - 26 * pf], [X, Y - 34 * pf], [X + 230 * pf, Y - 24 * pf], [X + 330 * pf, Y + 12], [X + 180 * pf, Y + 40 * pf], [X - 90 * pf, Y + 46 * pf], [X - 330 * pf, Y + 34 * pf]], 1)}" fill="url(#p39m-r)" stroke="${INK}" stroke-width="5"/>` + strich(`M${r1(X - 200 * pf)},${Y + 16}h${r1(90 * pf)}M${r1(X + 90 * pf)},${Y + 22}h${r1(80 * pf)}`, 4, rund) : ""; let s = P;
    // Treppe aus Schneeblöcken und Kugeln sacken zusammen
    const stufe = (x, b, h, i) => { const v = Math.max(hoch * 1.1 - 0.1 - 0.06 * i, 0), hh = h * Math.pow(v, 0.8), r = Math.min(8 + 90 * u, hh * 0.9, b / 2), a = 22 * u; return hh < 6 ? "" : `<path d="M${r1(x - a)},${Y}L${r1(x)},${r1(Y - hh + r)}Q${r1(x)},${r1(Y - hh)} ${r1(x + r)},${r1(Y - hh)}H${r1(x + b - r)}Q${r1(x + b)},${r1(Y - hh)} ${r1(x + b)},${r1(Y - hh + r)}L${r1(x + b + a)},${Y}Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + (hh > 60 ? strich(`M${x + 8},${r1(Y - hh * 0.5)}h${b - 16}M${r1(x + b * 0.5)},${r1(Y - hh * 0.5)}v${r1(hh * 0.4)}`, 4) : ""); };
    s += stufe(560, 100, 78, 2) + stufe(660, 100, 154, 1) + stufe(760, 110, 230, 0);
    const K = [[150, 138], [108, 352], [78, 512]].map(([r, h], i) => { const v = Math.max(1 - u * (1.02 + 0.05 * i), 0); return { r: r * (0.32 + 0.68 * v) * (v > 0.03 ? 1 : 0), y: Y - h * Math.pow(v, 1.05) * (v < 0.3 ? 0.9 : 1), x: X + (i * 10) * Math.sin(u * 5), q: 1 - 0.42 * u }; });
    for (const [i, k] of K.entries()) if (k.r > 0) s += `<ellipse cx="${r1(k.x)}" cy="${r1(Math.min(k.y, Y - k.r * k.q * 0.75))}" rx="${r1(k.r * (1 + 0.22 * u))}" ry="${r1(k.r * k.q)}" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>` + (i < 2 ? strich(`M${r1(k.x - k.r * 0.7)},${r1(k.y + k.r * 0.4 * k.q)}q${r1(k.r * 0.1)},${r1(k.r * 0.2)} ${r1(k.r * 0.24)},${r1(k.r * 0.28)}`, 4, rund) : "");
    const kopf = K[2], rumpf = K[1], ky = Math.min(kopf.y, Y - 40), ab = (t, n = 14) => { const v = Math.max((f - t) / n, 0); return Math.min(v * v, 1); };
    // Besen und Astarm, Knöpfe, Rübe, Kohlen: fallen nacheinander
    const teile = [], fall = (x, y, z, t, d, bild) => { const v = ab(t, 12), yy = mische(y, z, v); teile.push(`<g transform="translate(${r1(x)} ${r1(yy)}) rotate(${r1(d[0] + (d[1] - d[0]) * v)})">${bild}</g>`); };
    const bes = ab(146, 16); s += `<g transform="translate(${r1(rumpf.x + 170 + 90 * bes)} ${Y + 4}) rotate(${r1(6 - 86 * bes)})">${viereck(-7, -430, 14, 420, WEISS, 5)}${vieleck([[-18, -420], [18, -420], [48, -540], [-48, -540]], WEISS, 6)}${strich("M-14,-440L-28,-530M0,-440V-532M14,-440L28,-530M-22,-424H22", 5)}</g>`;
    const am = ab(134, 14); s += `<g transform="translate(${r1(rumpf.x - 92 * hoch - 60 * am)} ${r1(mische(rumpf.y - 16, Y + 22, am))}) rotate(${r1(-26 + 22 * am)})">${strich("M0,0L-128,-14M-84,-9l-24,-34M-100,-11l-30,24", 11, rund)}</g>`;
    if (rumpf.r > 0) s += strich(`M${r1(rumpf.x + rumpf.r * 0.8)},${r1(rumpf.y - 8)}L${r1(rumpf.x + 178 + 30 * bes)},${r1(mische(rumpf.y - 40, Y - 10, bes))}`, 11, rund);
    [[0, -46], [0, 0], [0, 46]].forEach(([, dy], i) => fall(rumpf.x + 26 + i * 40 * ab(152 + i * 7), rumpf.y + dy * hoch, Y + 14 + i * 5, 152 + i * 7, [0, 200], kreis(0, 0, 10, INK, 0)));
    [-1, 1].forEach(v => fall(kopf.x + 14 + v * 26, ky - 14 + 16 * u, Y + 6 + v * 8, 168 + v * 5, [0, 120], kreis(0, 0, 9, INK, 0)));
    fall(kopf.x + 22 + 70 * ab(158), ky + 8, Y + 10, 158, [mische(0, 40, u), 172], `<path d="M0,-14L86,0L0,14Q-10,0 0,-14Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${strich("M22,-8v9M42,-3v8", 4)}`);
    if (f < 172) s += strich(`M${r1(kopf.x - 8)},${r1(ky + mische(34, 40, u))}q30,${r1(mische(22, -24, sanft((f - 96) / 40)))} 58,-6`, 6, rund);
    // Tropfen laufen ab
    if (f > 98 && f < 206) for (let i = 0; i < 9; i++) { const T = 16, t = ((f + i * 5) % T) / T, x = X - 190 + 48 * i, y0 = Y - (i < 2 || i > 6 ? 60 : 330) * hoch; const y = mische(y0, Y, t * t); if (y0 < Y - 20) s += tropfen(x + 10 * Math.sin(i * 4), y, 9, WEISS, 4); }
    this.bau.innerHTML = s + teile.join("");
    // Hut: in der Hand, auf dem Kopf, zuletzt auf der Pfütze
    // drei Sprünge die Stufen hinab, je 12 Bilder, dazwischen in den Knien
    const TR = [[815, Y - 230], [710, Y - 154], [610, Y - 78], [450, Y]], nr = Math.min(Math.max(Math.floor((f - 36) / 12), 0), 2), sp = anteil(f, 36 + nr * 12 + 2.5, 7.5), von = TR[nr], zu = TR[nr + 1], x = mische(von[0], zu[0], sp), y = mische(von[1], zu[1], sp) - 88 * sp * (1 - sp);
    const H = this.a.setz(f, [[0, "setzt"], ...(f >= 24 && f < 36 ? [[24, "kehrt"]] : f >= 36 && f < 72 ? [[36 + nr * 12, "springt"]] : []), ...(f >= 72 ? [[72, "stolz"]] : []), [92, "dreht"], [106, "erschrickt"], [138, "rauft"], [196, "truebe"]], x, y, { je: f < 24 ? 1.6 : f < 36 ? 1.2 : f < 72 ? 1.34 : f < 92 ? 1.5 : 1.6 });
    this.b.setz(f, f < 86 ? [[0, "klatscht", 1]] : [[86, "stutzt"], [150, "zuckt"], [204, "truebe"]], 1500, Y, { je: f < 86 ? 1.5 : 2 });
    const auf = weg(f, 2, 14), hx = mische(H.r[0] + 84, kopf.x + 6, auf), hy = mische(H.r[1] - 40, ky - 62 * (0.25 + 0.75 * hoch) , auf), sink = sanft((f - 196) / 16), sw = 5 * Math.sin((f - 206) / 9) * sink; this.hut.innerHTML = `<g transform="translate(${r1(mische(hx, X + 6, sink))} ${r1(mische(hy, Y - 2 + sw * 0.6, sink))}) rotate(${r1(mische(mische(-16, -5, auf), 7 * Math.sin(u * 9), u) * (1 - sink) + (sw * 0.7 - 5) * sink)})">${this.hutbild()}</g>`;
    this.vorn.innerHTML = sink > 0.4 ? strich(`M${r1(X - 130)},${Y + 20}q30,-12 60,0M${r1(X + 80)},${Y + 22}q30,-12 60,0`, 4, rund) : "";
  }
};

/* ---- 431 Kerze an Kerze ------------------------------------------------------- */
const p39kerze = {
  n: 240,
  baue(svg) {
    const Y = 830; this.Y = Y; this.svg = svg;
    svg.innerHTML = grundflaeche("p39k-r") + `<defs>${NACHTLINIEN("p39k-n1", 3.6)}${NACHTLINIEN("p39k-n2", 1.7)}<mask id="p39k-m1" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><rect width="1920" height="1080" fill="#fff"/><g class="m1"></g></mask><mask id="p39k-m2" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><rect width="1920" height="1080" fill="#fff"/><g class="m2"></g></mask></defs>` + `<path d="M-30,330C260,210 560,200 900,250S1500,210 1950,170V1100H-30Z" fill="${PAPIER}" stroke="${INK}" stroke-width="5"/>`;
    this.m = [svg.querySelector(".m1"), svg.querySelector(".m2")];
    this.dorf = neu(svg, ""); neu(svg, wiese(Y - 60, 44, { n: 16 })); this.nacht = neu(svg, `<rect width="1920" height="1080" fill="url(#p39k-n1)" mask="url(#p39k-m1)"/><rect width="1920" height="1080" fill="url(#p39k-n2)" mask="url(#p39k-m2)"/>`); this.fenster = neu(svg, "");
    this.l = ["a", "b", "c"].map(n => mensch(svg, "p39kerze-" + n, 34)); this.kerzen = neu(svg, "");
    // Orte so, dass sich die Dochte beim Weitergeben genau treffen
    const M = MASS["p39kerze-a-hand"], N = MASS["p39kerze-b-hand"], g = M.gibt[M.gibt.length - 1], n = N.nimmt[N.nimmt.length - 1], sp = (h, i, w) => [h[i] + 96 * Math.sin(w), h[i + 1] - 96 * Math.cos(w)], a = sp(g, 2, 0.62), b = sp(n, 0, -0.2); this.dx = a[0] - b[0] + 34; this.dy = a[1] - b[1]; const X = 960; this.X = [X - this.dx, X, X + this.dx];
    this.H = [[80, 306], [236, 256], [410, 226], [590, 218], [770, 236], [960, 254], [1140, 250], [1330, 232], [1540, 212], [1760, 200]];
  },
  zeige(f) {
    const Y = this.Y, z1 = 52, z2 = 132;
    const h = [
      this.l[0].setz(f, [[0, "still"], [24, "gibt"], [z1 + 6, "laesst"], [150, "stolz"]], this.X[0], Y),
      this.l[1].setz(f, [[0, "links"], [24, "nimmt"], [z1 + 6, "froh"], [z1 + 28, "dreht"], [z1 + 44, "wendet"], [106, "gibt"], [z2 + 6, "laesst"], [170, "stolz"]], this.X[1], Y),
      this.l[2].setz(f, [[0, "links"], [106, "nimmt"], [z2 + 6, "froh"]], this.X[2], Y)];
    const w = [36 * (weg(f, 26, 18) - weg(f, z1 + 6, 18)), f < 90 ? -11 * (weg(f, 26, 18) - weg(f, z1 + 6, 18)) : 36 * (weg(f, 108, 18) - weg(f, z2 + 6, 18)), -11 * (weg(f, 108, 18) - weg(f, z2 + 6, 18))];
    const um = sanft((f - z1 - 36) / 12), G = [h[0].r, [mische(h[1].l[0], h[1].r[0], um), mische(h[1].l[1], h[1].r[1], um)], h[2].l], an = [1, plopp(f, z1, 16), plopp(f, z2, 16)]; let k = "", m1 = "", m2 = "";
    G.forEach((p, i) => {
      const a = w[i] * Math.PI / 180, o = [p[0] + 96 * Math.sin(a), p[1] - 96 * Math.cos(a)];
      k += `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(w[i])})">${viereck(-17, -78, 34, 132, WEISS, 6)}<path d="M-17,-78q8,10 6,26t8,6q0,-12 8,-14t12,-18Z" fill="${WEISS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${strich("M0,-78V-94", 6, rund)}</g>` + (an[i] > 0 ? `<g transform="translate(${r1(o[0])} ${r1(o[1] + 8)})">${licht(100 * an[i], f + i * 23, i ? WEISS : GRUEN, 6)}</g>` + strich([0, 1, 2, 3, 4].map(j => { const v = -2.7 + j * 0.57, r = 84 + 26 * Math.min(an[i], 1); return `M${r1(o[0] + 84 * Math.cos(v))},${r1(o[1] - 44 + 84 * Math.sin(v))}L${r1(o[0] + r * Math.cos(v))},${r1(o[1] - 44 + r * Math.sin(v))}`; }).join(""), 5, rund) : "");
      const R = (250 + 5 * Math.sin(f * 0.4 + i)) * an[i]; if (R > 0) { m1 += `<circle cx="${r1(o[0])}" cy="${r1(o[1] - 20)}" r="${r1(R * 1.55)}" fill="#000"/>`; m2 += `<circle cx="${r1(o[0])}" cy="${r1(o[1] - 20)}" r="${r1(R)}" fill="#000"/>`; }
    });
    this.kerzen.innerHTML = k; this.m[0].innerHTML = m1; this.m[1].innerHTML = m2;
    // Dorf im Hintergrund: ein Fenster nach dem anderen wird hell
    this.dorf.innerHTML = this.H.map(([x, y], i) => { const g = 0.7 + 0.2 * zufall(i); return `<g transform="translate(${x} ${y}) scale(${r1(g * 10) / 10})">${viereck(-46, -78, 92, 100, WEISS, 6)}${vieleck([[-60, -78], [0, -134], [60, -78]], "url(#p39k-r)", 6)}</g>`; }).join("");
    this.fenster.innerHTML = this.H.map(([x, y], i) => { const g = 0.7 + 0.2 * zufall(i), t = 156 + 6 * [4, 1, 3, 0, 2, 2, 0, 3, 1, 4][i] + i, u = plopp(f, t, 10); return u <= 0 ? "" : `<g transform="translate(${x} ${y - 30 * g}) scale(${r1(g * u * 100) / 100})">${viereck(-19, -22, 38, 44, WEISS, 6)}${strich("M0,-22V22M-19,0H19", 4)}${strich(strahlen(0, 0, 38, 56, 8, 0.39), 5, rund)}</g>`; }).join("");
  }
};

/* ---- 437 Schnur an der Sonne --------------------------------------------------- */
const p39schnur = {
  n: 116,
  baue(svg) {
    const Y = 810; this.Y = Y; this.svg = svg; svg.innerHTML = grundflaeche("p39l-r") + `<defs>${NACHTLINIEN("p39l-n", 3.4)}</defs>` + huegel(660, 130, 90) + [[250, 1.2], [1650, 1.5]].map(([x, g]) => `<g transform="translate(${x} 690)">${viereck(-10, -70, 20, 80, WEISS, 5)}${krone(0, -120 * g, 78 * g, 70 * g, { w: 5, striche: 5 })}</g>`).join("") + wiese(Y - 50, 61, { n: 18 });
    this.wolken = neu(svg, ""); this.nacht = neu(svg, `<rect width="1920" height="1080" fill="url(#p39l-n)"/>`); this.sterne = neu(svg, ""); this.fig = mensch(svg, "p39schnur", 33); this.sonne = neu(svg, "");
    this.st = [...Array(22)].map((_, i) => [60 + 1800 * ((i * 0.618) % 1), 50 + 470 * zufall(i * 7 + 4), 12 + 12 * zufall(i)]).filter(p => Math.hypot(p[0] - 1080, p[1] - 176) > 210 && Math.hypot(p[0] - 960, p[1] - 560) > 190);
  },
  zeige(f) {
    const Y = this.Y, X = 930, aus = 44, nacht = f >= aus, h = this.fig.setz(f, [[0, "schaut"], [18, "greift"], [36, "zieht"], [50, "laesst"], [60, "ruht"], [80, "gaehnt"], [96, "zufrieden"]], X, Y, { je: f < 36 ? 1.9 : 1.6 });
    // die Schnur hängt dort, wo die Hand sie erreicht
    const M = MASS["p39schnur-hand"].greift, e = M[M.length - 1], sx = X + e[2] + 4, ky = Y - 33 + e[3], zieht = f >= 36 && f < 52, zug = zieht ? h.r[1] - ky : f >= 52 ? 26 * Math.cos((f - 52) * 0.8) * Math.exp(-(f - 52) / 9) : 0, pendel = f < 30 ? 7 * Math.sin(f / 7) * (1 - sanft((f - 14) / 16)) : f >= 52 ? 16 * Math.sin((f - 52) * 0.28) * Math.exp(-(f - 52) / 26) : 0;
    const sy = 176 + (zieht ? zug * 0.3 : zug * 0.6), kx = (zieht ? h.r[0] : sx) + pendel, k = ky + zug;
    const r = 104, bild = nacht ? kreis(0, 0, r, "url(#p39l-r)", 7) + strich("M-52,-30a22,22 0 1 0 30,-22M40,26a26,26 0 1 1 -34,30M44,-54a14,14 0 1 0 18,16", 5, rund) : sonne(r, f / 60, 7);
    this.sonne.innerHTML = `<path d="M${sx},${r1(sy + r)}Q${r1(sx + pendel * 0.4)},${r1((sy + r + k) / 2)} ${r1(kx)},${r1(k - 20)}" fill="none" stroke="${INK}" stroke-width="7"/>` + `<g transform="translate(${sx} ${r1(sy)})">${viereck(-20, r - 6, 40, 20, WEISS, 6)}${bild}</g>` + kreis(kx, k + (zieht || (f > 30 && f < 52) ? 0 : 0), 21, GRUEN, 6) + (f >= aus && f < aus + 9 ? strich(strahlen(kx, k, 42, 42 + 5 * (f - aus + 1), 8, 0.4), 6, rund) : "");
    zeig(this.nacht, nacht); zeig(this.wolken, true); this.wolken.innerHTML = `<g transform="translate(${r1(420 + f * 0.5)} 210)">${wolke(11, WEISS, 6)}</g><g transform="translate(${r1(1560 + f * 0.4)} 330)">${wolke(9, WEISS, 6)}</g>`;
    this.sterne.innerHTML = nacht ? this.st.map((p, i) => { const g = plopp(f, aus + 4 + i * 1.1, 10); return g > 0 ? stern(p[0], p[1], (p[2] + 1.6 * Math.sin(f / 8 + i)) * g) : ""; }).join("") : "";
  }
};

/* ---- 442 Handtuch auf der Liege -------------------------------------------------- */
const p39tuch = {
  n: 270,
  baue(svg) {
    const Y = 810; this.Y = Y; this.svg = svg; this.X = [70, 420, 770, 1120];
    svg.innerHTML = grundflaeche("p39h-r") + `<defs>${NACHTLINIEN("p39h-n", 2)}</defs><g class="himmel"></g>`; this.himmel = svg.querySelector(".himmel");
    neu(svg, `<path d="M-30,520H1950V700H-30Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`); this.meer = neu(svg, "");
    neu(svg, `<path d="${kurve([[-30, 660], [300, 640], [760, 662], [1240, 636], [1950, 664]])}V1120H-30Z" fill="${PAPIER}" stroke="${INK}" stroke-width="6"/>` + strich([...Array(46)].map((_, i) => `M${r1(30 + 1860 * zufall(i))},${r1(700 + 340 * zufall(i * 3 + 1))}h7`).join(""), 7, rund) + `<path d="M1530,930q22,-40 44,0q22,-40 44,0q-10,30 -44,30t-44,-30Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`);
    this.a = mensch(svg, "p39tuch-a", 30); this.stapel = neu(svg, ""); this.b = mensch(svg, "p39tuch-b", 30); this.ring = neu(svg, "");
    neu(svg, this.X.map(x => `<g transform="translate(${x} 0)">${strich(`M40,${Y - 86}V${Y + 6}M212,${Y - 86}V${Y + 6}M262,${Y - 120}L292,${Y + 6}`, 13)}${vieleck([[0, Y - 104], [236, Y - 104], [330, Y - 236], [352, Y - 220], [250, Y - 76], [0, Y - 76]], WEISS, 6)}${strich(`M56,${Y - 104}v28M112,${Y - 104}v28M168,${Y - 104}v28M264,${Y - 142}l22,18M296,${Y - 188}l22,18`, 4)}</g>`).join(""));
    this.tuecher = neu(svg, ""); this.vorn = neu(svg, ""); this.svg = svg; this.schatten = neu(svg, "");
  },
  ringbild: (x, y, a, b) => { let s = `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${a}" ry="${b}" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`; for (const w of [-0.8, -0.3, 0.3, 0.8]) s += strich(`M${r1(x + a * w)},${r1(y - b * Math.sqrt(1 - w * w))}q${r1(w * 12)},${r1(b * 0.8)} 0,${r1(2 * b * Math.sqrt(1 - w * w))}`, 5); return s; },
  zeige(f) {
    const Y = this.Y, X = this.X;
    // ein ganzer Tag: Dämmerung, Mittag, Abend
    const t = f < 60 ? 0.05 + 0.0006 * f : 0.086 + 0.885 * sanft((f - 60) / 196), a = Math.PI * t, sx = 960 - 880 * Math.cos(a), sy = 560 - 480 * Math.sin(a), dun = Math.max(1 - sanft((t - 0.06) / 0.16), sanft((t - 0.8) / 0.12));
    linien(this.svg, "p39h-n", 2.8 * dun); this.himmel.innerHTML = `<rect width="1920" height="600" fill="url(#p39h-n)" ${dun < 0.05 ? 'display="none"' : ""}/><g transform="${ort(sx, sy)}">${sonne(64, f / 50)}</g>` + [[400, 150, 8], [1250, 230, 10]].map(([x, y, g]) => `<g transform="translate(${r1(x + f * 0.9)} ${y})">${wolke(g, WEISS, 5)}</g>`).join("");
    this.meer.innerHTML = strich([0, 1, 2].map(j => [...Array(9)].map((_, i) => `M${r1(-60 + i * 240 + j * 90 + 26 * Math.sin(f / 16 + j * 2))},${552 + j * 32}q24,-14 48,0t48,0`).join("")).join(""), 4, rund);
    // morgens: jemand eilt durch und wirft im Laufen
    const A0 = 6, A1 = 92, xa = mische(-160, 1960, anteil(f, A0, A1 - A0)), v = 2120 / (A1 - A0); zeig(this.a.g, f >= A0 && f < A1); let s = "", st = "";
    const wurfab = X.map(x => A0 + (x + 40 + 160) / v);
    const wirft = wurfab.some(w => f >= w - 3 && f < w + 5), ha = this.a.setz(f, [[0, wirft ? "wirft" : "eilt", 1]], xa, Y - 26, { je: 0.62 });
    const rest = wurfab.filter(w => f < w).length; if (f >= A0 && f < A1 && rest) for (let i = 0; i < rest; i++) st += viereck(ha.l[0] - 26, ha.l[1] - 22 - i * 24, 92, 24, WEISS, 5) + strich(`M${r1(ha.l[0] + 48)},${r1(ha.l[1] - 20 - i * 24)}v20`, 5); this.stapel.innerHTML = st;
    X.forEach((x, i) => {
      const w = wurfab[i], u = (f - w) / 15; if (u < 0) return; const x0 = x + 40 + 70, e = Math.min(u, 1), lx = mische(x0, x + 122, e), ly = mische(Y - 300, Y - 112, e * e) - 110 * 4 * e * (1 - e) * 0.6, auf = sanft(e * 1.3), nach = u > 1 ? Math.exp(-(u - 1) * 2.4) * Math.sin((u - 1) * 9) : 0;
      // Tuch: liegt über der Liege, vorn hängt es herunter
      const b = 150 * mische(0.3, 1, auf), hg = 78 * auf + 10 * nach, wl = (1 - e) * 26 * Math.sin(e * 9);
      s += `<g transform="translate(${r1(lx)} ${r1(ly)}) rotate(${r1((1 - e) * 200)})"><path d="M${r1(-b / 2)},0Q${r1(-b / 4)},${r1(-8 + wl)} 0,-2T${r1(b / 2)},0L${r1(b / 2 + 4)},${r1(hg)}Q${r1(b / 4)},${r1(hg + 9 + wl)} 0,${r1(hg + 2)}T${r1(-b / 2 - 4)},${r1(hg)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${auf > 0.6 ? strich(`M${r1(-b / 2 - 3)},${r1(hg * 0.62)}H${r1(b / 2 + 3)}`, 4) + `<path d="M${r1(-b / 2 - 3)},${r1(hg * 0.7)}H${r1(b / 2 + 3)}V${r1(hg * 0.86)}H${r1(-b / 2 - 3)}Z" fill="url(#p39h-r)" stroke="${INK}" stroke-width="4"/>` + strich([-0.42, -0.25, -0.08, 0.09, 0.26, 0.43].map(q => `M${r1(q * b)},${r1(hg + 4)}v10`).join(""), 4) : ""}</g>`;
    }); this.tuecher.innerHTML = s;
    // vormittags: jemand sucht eine freie Liege und findet keine
    const B0 = 98; zeig(this.b.g, f >= B0); let x, plan, je = 1.6, r = "";
    if (f < 126) { x = mische(-120, 372, anteil(f, B0, 28)); plan = [[B0, "geht", 1]]; je = 0.76; }
    else if (f < 146) { x = 372; plan = [[126, "stutzt"], [134, "schaut"]]; }
    else if (f < 150) { x = 372; plan = [[146, "wendet"]]; je = 0.8; }
    else if (f < 206) { x = mische(372, 1600, anteil(f, 150, 56)); plan = [[150, "sucht", 1]]; je = 0.58; }
    else { x = 1600; plan = [[206, "stutzt"], [212, "setzt"], [234, "seufzt"]]; je = 1.9; }
    if (f >= B0) {
      const si = sanft((f - 214) / 14), hy = f >= 206 ? Y - 10 * si : Y - 26, H = this.b.setz(f, plan, x, mische(Y - 26, Y - 8, f >= 206 ? si : 0), { je });
      // Schwimmreifen am Arm, am Ende sitzt sie darauf
      if (f < 212) { const mx = x + (f < 126 || (f >= 150 && f < 206) ? -4 : 0); r = this.ringbild(mx, H.l[1] + 6, 104, 28); }
      this.ring.innerHTML = r; const ab = sanft((f - 206) / 8); this.vorn.innerHTML = "";
      if (f >= 212) this.ring.innerHTML = "";
      if (!this.sitz) { this.sitz = neu(this.svg, "", this.b.g); }
      this.sitz.innerHTML = f >= 212 ? this.ringbild(1600, mische(H.l[1] + 6, Y - 42, sanft((f - 212) / 8)), 124, 36) : "";
    } else { this.ring.innerHTML = ""; if (this.sitz) this.sitz.innerHTML = ""; }
  }
};

/* ---- 443 Schnee zum Nachbarn ------------------------------------------------------- */
const p39schipp = {
  n: 270,
  baue(svg) {
    const Y = 810; this.Y = Y; svg.innerHTML = grundflaeche("p39n-r") + `<g transform="translate(960 150)">${wolke(11, WEISS, 5)}</g>` + huegel(620, 70, 90);
    const hausbild = (x, s) => `<g transform="translate(${x} 0) scale(${s} 1)">${viereck(-190, 350, 380, 420, WEISS, 6)}${viereck(-190, 350, 40, 420, "url(#p39n-r)", 6)}${viereck(70, 180, 50, 130, WEISS, 6)}${vieleck([[-236, 356], [-60, 190], [100, 190], [236, 356]], WEISS, 6)}<path d="M-244,350L-64,178H104L244,350Q214,378 186,352T120,350T50,352T-20,350T-90,352T-160,350T-244,350Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${viereck(-130, 420, 110, 110, WEISS, 6)}${strich("M-75,420V530M-130,475H-20", 5)}<path d="M-140,420q20,-22 60,-16t70,16Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>${viereck(40, 470, 116, 300, WEISS, 6)}${viereck(58, 490, 80, 90, "url(#p39n-r)", 4)}${kreis(60, 640, 8, WEISS, 5)}</g>`;
    neu(svg, hausbild(250, 1) + hausbild(1670, -1) + wiese(Y - 40, 5, { n: 0, welle: 6 }));
    // Wege: Platten, die unter dem Schnee liegen
    const platten = (x0, x1) => { let s = ""; const n = 6; for (let i = 0; i < n; i++) { const a = mische(x0, x1, i / n), b = mische(x0, x1, (i + 0.86) / n); s += vieleck([[a, Y - 12], [b, Y - 12], [b - 18, Y + 34], [a - 18, Y + 34]], "url(#p39n-r)", 5); } return s; };
    neu(svg, platten(330, 880) + platten(1060, 1610)); this.haufen = neu(svg, "");
    const latte = x => vieleck([[x, Y + 22], [x, Y - 130], [x + 15, Y - 154], [x + 30, Y - 130], [x + 30, Y + 22]], WEISS, 5) + `<path d="M${x - 5},${Y - 128}q2,-34 20,-36t20,36Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    this.zaun = neu(svg, viereck(896, Y - 100, 150, 18, WEISS, 5) + viereck(896, Y - 30, 150, 18, WEISS, 5) + [902, 946, 990].map(latte).join("")); this.a = mensch(svg, "p39schipp-a", 31); this.b = mensch(svg, "p39schipp-b", 31); this.vorn = neu(svg, "");
  },
  // Schippe durch beide Hände; das Blatt liegt vorn
  schippe(h, links, last, steht) {
    const s = links ? -1 : 1, a = h.l, b = h.r; let w = Math.atan2(b[1] - a[1], s * (b[0] - a[0])) * 180 / Math.PI; w = Math.max(w, -72);
    if (steht) return `<g transform="translate(${r1(b[0])} ${r1(b[1])}) scale(${s} 1) rotate(4)">${viereck(-6, -70, 12, 200, WEISS, 5)}${viereck(-28, -84, 56, 16, WEISS, 5)}${vieleck([[-44, 116], [44, 116], [50, 216], [-50, 216]], WEISS, 6)}${strich("M-20,128V204M20,128V204", 4)}</g>`;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return `<g transform="translate(${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2)}) scale(${s} 1) rotate(${r1(w)}) translate(${r1(-l / 2)} 0)">${viereck(-58, -6, l + 128, 12, WEISS, 5)}${viereck(-70, -24, 14, 48, WEISS, 5)}<path d="M${r1(l + 60)},-34L${r1(l + 66)},16Q${r1(l + 110)},34 ${r1(l + 186)},14L${r1(l + 184)},2Q${r1(l + 120)},10 ${r1(l + 92)},-6L${r1(l + 80)},-38Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${last ? `<path d="M${r1(l + 80)},-4q-6,-46 28,-48t44,8q26,8 22,46Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` : ""}</g>`;
  },
  zeige(f) {
    const Y = this.Y, XA = 420, XB = 1500, LA = 690, LB = 1230, FL = 17;
    // Takte: [Beginn, Bilder je Pose, wer]; der Wurf löst sich beim neunten Bild der Folge
    const T = [[12, 1.35, 0], [35, 1.35, 0], [58, 1.35, 0], [106, 1.15, 1], [126, 1.15, 1], [146, 1.05, 1], [147, 1.05, 0], [166, 1, 1], [165, 1, 0], [184, 0.9, 1], [184, 0.9, 0]];
    const W = T.map(([t, je, wer]) => ({ ab: t + 9 * je, wer })), m = [3, 0, 0], mitteAb = 180; let flug = "";
    W.forEach((w, i) => {
      if (f < w.ab) return; m[w.wer] -= 1; const t = (f - w.ab) / FL, mitte = w.ab > mitteAb;
      if (t >= 1) { m[mitte ? 2 : 1 - w.wer] += 1; return; }
      const s = w.wer ? -1 : 1, x0 = (w.wer ? XB : XA) + s * 262, x1 = mitte ? 960 - s * 6 : w.wer ? LA : LB, y0 = Y - 330, y1 = mitte ? Y - 250 : Y - 90, x = mische(x0, x1, t), y = mische(y0, y1, t) - 4 * (mitte ? 90 : 150) * t * (1 - t);
      flug += [[0, 0, 34], [-40 * s, 14, 24], [30 * s, 20, 20], [-70 * s, 34, 14], [-16 * s, 36, 16]].map(([dx, dy, r], j) => kreis(x + dx * (0.6 + 0.8 * t), y + dy * (0.6 + t), r, WEISS, 5)).join("");
    });
    // der Rest fällt am Ende auch in die Mitte: links und rechts bleibt nichts liegen als ein Rand
    const an = (i, ab) => { const w = W[i]; return anteil(f, w.ab + ab, 10); }, groesse = v => v <= 0 ? 0 : 0.3 + 0.233 * v;
    const weich = [3, 0, 0]; W.forEach(w => { const mitte = w.ab > mitteAb; weich[w.wer] -= weg(f, w.ab - 9, 9); weich[mitte ? 2 : 1 - w.wer] += weg(f, w.ab + FL - 1, 7); });
    const q = v => Math.sqrt(Math.max(v, 0) / 3), rutsch = sanft((f - 214) / 12), L = q(weich[0] * (1 - rutsch)), Rr = q(weich[1] * (1 - rutsch)), Mi = q(weich[2] + (weich[0] + weich[1]) * rutsch);
    this.haufen.innerHTML = haufen(LA, Y + 26, 420 * L, 210 * L, 3) + haufen(LB, Y + 26, 420 * Rr, 210 * Rr, 8);
    this.vorn.innerHTML = "";
    // Personen
    const je = t => { let q = 1.5; for (const [a, j, w] of T) if (w === t && f >= a && f < a + 17 * j) q = j; return q; };
    const plan = (w, vor, nach) => [...vor, ...T.filter(t => t[2] === w).map(t => [t[0], "schippt"]), ...nach].sort((a, b) => a[0] - b[0]);
    const pa = plan(0, [[0, "steht"], [5, "sticht"]], [[82, "fertig"], [116, "staunt"], [139, "greift"], [202, "matt"]]), pb = plan(1, [[0, "steht"], [36, "staunt"], [72, "boese"], [97, "greift"]], [[202, "matt"]]);
    const ha = this.a.setz(f, pa, XA, Y, { je: je(0) }), hb = this.b.setz(f, pb, XB, Y, { je: je(1), links: true });
    const jetzt = p => { let e = p[0]; for (const x of p) if (f >= x[0]) e = x; return e; }, werkzeug = (p, h, li, w) => { const e = jetzt(p), aktiv = ["schippt", "greift", "sticht"].includes(e[1]) && !(["greift", "sticht"].includes(e[1]) && f - e[0] < 4) || (["fertig", "matt"].includes(e[1]) && f - e[0] < 5), t = T.find(t => t[2] === w && f >= t[0] && f < t[0] + 17 * t[1]); return this.schippe(h, li, t && f < t[0] + 9 * t[1] && f > t[0] + 1, !aktiv); };
    // der Haufen in der Mitte deckt den Zaun zu
    this.vorn.innerHTML = werkzeug(pa, ha, false, 0) + werkzeug(pb, hb, true, 1) + haufen(962, Y + 34, 800 * Mi, 300 * Mi, 5) + flug;
  }
};

/* ---- 444 Erst mit dem Stock ------------------------------------------------------------- */
const p39eis = {
  n: 270,
  baue(svg) {
    svg.innerHTML = grundflaeche("p39e-r") + `<defs>${DUNKEL("p39e-d")}</defs><g transform="translate(1480 150)">${sonne(52, 0.3)}</g><g transform="translate(560 170)">${wolke(9, WEISS, 5)}</g>` + huegel(520, 140, 110) + [[130, 1.2], [270, 0.9], [760, 0.8], [880, 1], [1600, 0.9], [1800, 1.3]].map(([x, g]) => tanne(x, 540, g)).join("");
    // See: gerastertes Eis zwischen zwei verschneiten Ufern
    neu(svg, `<path d="${kurve([[-30, 560], [400, 540], [900, 552], [1400, 538], [1950, 556]])}V1120H-30Z" fill="url(#p39e-r)" stroke="${INK}" stroke-width="6"/>` + strich([[620, 610], [980, 596], [1260, 640], [700, 900], [1180, 930], [820, 970], [1420, 900], [560, 1010], [1040, 1030]].map(([x, y]) => `M${x},${y}l44,-26M${x + 34},${y + 6}l64,-38`).join(""), 4, rund));
    this.loch = neu(svg, ""); this.spur = neu(svg, "");
    neu(svg, `<path d="M-30,590Q180,566 330,612T420,730Q470,800 420,880T470,1120H-30Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M1950,590Q1700,566 1580,620T1510,740Q1460,800 1520,880T1470,1120H1950Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich("M60,900q40,-20 80,0M200,980q40,-20 80,0M250,680q30,-16 60,0M1640,930q40,-20 80,0M1780,840q40,-20 80,0M1620,680q30,-16 60,0", 4, rund));
    this.fc = mensch(svg, "p39eis-c", 26); this.fb = mensch(svg, "p39eis-b", 26); this.fa = mensch(svg, "p39eis-a", 26); this.stock = neu(svg, "");
    // Weg über den See: erst gerade, dann oben am Loch vorbei
    this.P = [[380, 764], [470, 768], [600, 772], [700, 768], [790, 730], [880, 694], [990, 684], [1110, 694], [1210, 730], [1310, 760], [1450, 768], [1640, 762], [1760, 758]];
    const N = 240, p = this.P, cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); this.W = [[...p[0], 0]];
    for (let i = 1; i <= N; i++) { const u = i / N * (p.length - 1), k = Math.min(Math.floor(u), p.length - 2), t = u - k, q = j => p[Math.min(Math.max(j, 0), p.length - 1)], x = cr(q(k - 1)[0], q(k)[0], q(k + 1)[0], q(k + 2)[0], t), y = cr(q(k - 1)[1], q(k)[1], q(k + 1)[1], q(k + 2)[1], t), v = this.W[i - 1]; this.W.push([x, y, v[2] + Math.hypot(x - v[0], y - v[1])]); }
  },
  bei(s) { const W = this.W; if (s <= 0) return [W[0][0] + s, W[0][1]]; let i = 1; while (i < W.length - 1 && W[i][2] < s) i++; const t = Math.min((s - W[i - 1][2]) / (W[i][2] - W[i - 1][2]), 1); return [mische(W[i - 1][0], W[i][0], t), mische(W[i - 1][1], W[i][1], t)]; },
  zeige(f) {
    // Weg der ersten Person: gehen, klopfen, bricht ein, zurück, außen herum
    const v = 11.2, bruch = 62, s1 = 290, s = f < 14 ? 20 : f < 48 ? mische(20, s1, anteil(f, 14, 34)) : f < bruch + 4 ? s1 : f < 92 ? s1 - 40 * weg(f, bruch + 4, 10) : Math.min(s1 - 40 + (f - 92) * v, 1390), an = 92 + (1440 - s1 + 40) / v;
    const zu = f >= 92 && f < an, q = this.bei(s), ha = this.fa.setz(f, f < 14 ? [[0, "klopft"]] : [[14, "geht", 1], [48, "klopft"], [bruch + 2, "schreckt"], [76, "denkt"], [86, "los"], [92, "geht", 1], [an, "dreht"], [an + 10, "winkt"]], q[0], q[1], { je: f < 14 || (f >= 48 && f < bruch) ? 0.95 : zu || (f >= 14 && f < 48) ? 1.05 : 1.6 });
    // Stock: von der Hand schräg nach vorn auf das Eis; beim Gehen klopft er im Takt
    const klopf = zu || (f >= 14 && f < 48) ? 16 * Math.abs(Math.sin(f * 0.42)) : 0, hand = ha.r, sn = 1; const M = MASS["p39eis-a-hand"].klopft[0];
    const bis = [hand[0] + sn * 78, hand[1] + (26 - M[3]) - klopf], ob = [hand[0] - sn * 26, hand[1] - 70];
    this.stock.innerHTML = `<path d="M${ecken([ob])}L${ecken([bis])}" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M${ecken([ob])}L${ecken([bis])}" stroke="${GRUEN}" stroke-width="9" stroke-linecap="round"/>`;
    // Loch: Risse, dann kippen Schollen
    const X = 850, Y = 800, r = anteil(f, bruch - 2, 8), o = weg(f, bruch + 5, 14); let d = "";
    if (r > 0) { const risse = [[0, 210], [0.7, 150], [1.5, 60], [2.4, 150], [3.2, 200], [4, 120], [4.9, 60], [5.6, 130]].map(([w, n]) => { const p = [[X, Y]]; for (let j = 1; j <= 3; j++) p.push([X + n * j / 3 * Math.cos(w + (j % 2 ? 0.16 : -0.12)), Y + n * 0.42 * j / 3 * Math.sin(w + (j % 2 ? 0.16 : -0.12))]); return zugteil(p, r); }); d += strich(risse.join(""), 6); }
    if (o > 0) {
      const rand = []; for (let i = 0; i < 12; i++) { const w = i * PI2 / 12, k = (i % 2 ? 1 : 0.8) * o; rand.push([X + 150 * k * Math.cos(w), Y + 52 * k * Math.sin(w)]); }
      d += vieleck(rand, "url(#p39e-d)", 6) + [[-62, -8, 50, 12], [30, 14, 58, -9], [70, -16, 34, 16]].map(([x, y, b, k], i) => { const sw = 3 * Math.sin(f / 9 + i * 2); return `<g transform="translate(${r1(X + x * o)} ${r1(Y + y * o + sw)}) rotate(${r1(k * (0.4 + 0.6 * o) + sw)})">${vieleck([[-b, 0], [-b * 0.4, -13], [b * 0.7, -11], [b, 3], [b * 0.2, 15]], WEISS, 5)}</g>`; }).join("");
      for (let i = 0; i < 7; i++) { const t = (f - bruch - 5 - (i % 3)) / 18; if (t > 0 && t < 1) d += tropfen(X + (i - 3) * 34 * (0.5 + t), Y - 20 - (170 + 60 * zufall(i)) * 4 * t * (1 - t) * 0.7, 10, WEISS, 5); }
    }
    this.loch.innerHTML = d;
    // Spur im Schnee auf dem Eis
    let sp = ""; for (let i = 1; i * 54 < Math.min(Math.max(f >= 92 ? s : Math.min(s, s1), f >= bruch ? s1 - 40 : 0), 1150) - 6; i++) { const p = this.bei(i * 54), z = this.bei(i * 54 + 6), w = Math.atan2(z[1] - p[1], z[0] - p[0]) * 180 / Math.PI; if (p[0] < 450) continue; sp += `<g transform="translate(${r1(p[0])} ${r1(p[1] + (i % 2 ? 12 : -12))}) rotate(${r1(w)}) scale(1.35)"><path d="M-17,0Q-17,-7 -8,-7H8Q19,-7 19,0T8,7H-8Q-17,7 -17,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="4"/></g>`; } this.spur.innerHTML = sp;
    // zwei folgen in der Spur
    const folgt = (fig, ab, x0, sEnd, y0) => { const sv = f < ab ? x0 : Math.min(x0 + (f - ab) * 12.4, sEnd), da = ab + (sEnd - x0) / 12.4, p = this.bei(sv); fig.setz(f, f < ab ? [[0, "wartet"], [bruch + 4, "bangt"], [118, "traut"]] : f < da ? [[ab, "geht", 1]] : [[da, "froh"]], p[0], p[1] + (sv < 0 ? y0 * Math.min(-sv / 60, 1) : 0), { je: f >= ab && f < da ? 0.95 : 1.8 }); return da; };
    folgt(this.fb, 122, -130, 1190, -14); folgt(this.fc, 142, -270, 975, -30);
  }
};

/* ---- 445 Sandburg mit Graben ----------------------------------------------------------------- */
const p39burg = {
  n: 270,
  baue(svg) {
    const Y = 800; this.Y = Y; svg.innerHTML = grundflaeche("p39b-r") + `<g transform="translate(1560 170)">${sonne(66, 0.1)}</g><g transform="translate(900 150)">${wolke(9, WEISS, 5)}</g>` + `<path d="M-30,500H1950V640H-30Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><path d="M1090,500l30,-62l74,0l24,62Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M1156,430V320l64,96Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    this.meer = neu(svg, ""); neu(svg, `<path d="${kurve([[-30, 640], [400, 612], [900, 632], [1400, 606], [1950, 628]])}V1120H-30Z" fill="${PAPIER}" stroke="${INK}" stroke-width="6"/>` + strich([...Array(60)].map((_, i) => `M${r1(30 + 1860 * zufall(i * 3))},${r1(670 + 370 * zufall(i * 7 + 1))}h6`).join(""), 7, rund));
    this.graben = neu(svg, ""); this.a = mensch(svg, "p39burg-a", 30); this.gross = neu(svg, ""); this.klein = neu(svg, ""); this.b = mensch(svg, "p39burg-b", 30); this.welle = neu(svg, ""); this.vorn = neu(svg, "");
  },
  // Turm aus Sand mit Zinnen; u lässt ihn zerfließen
  turm(x, y, b, h, u, i = 0) {
    const hh = h * (1 - u), bb = b * (1 + 0.7 * u), n = 3, z = 15 * Math.max(1 - 2.4 * u, 0), r = Math.min(b * 0.5 * Math.min(u * 2, 1), hh); if (hh < 5) return "";
    let d = `M${r1(x - bb / 2 - 14 * u)},${y}L${r1(x - b / 2)},${r1(y - hh + r)}Q${r1(x - b / 2)},${r1(y - hh)} ${r1(x - b / 2 + r)},${r1(y - hh)}`;
    if (z > 1 && u < 0.05) { d = `M${r1(x - bb / 2)},${y}L${r1(x - b / 2)},${r1(y - hh)}`; const s = b / (2 * n - 1); for (let j = 0; j < n; j++) { d += `v${r1(-z)}h${r1(s)}v${r1(z)}`; if (j < n - 1) d += `h${r1(s)}`; } }
    d += u >= 0.05 ? `H${r1(x + b / 2 - r)}Q${r1(x + b / 2)},${r1(y - hh)} ${r1(x + b / 2)},${r1(y - hh + r)}L${r1(x + bb / 2 + 14 * u)},${y}Z` : `L${r1(x + bb / 2)},${y}Z`;
    return `<path d="${d}" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + (u < 0.25 ? `<path d="M${r1(x - 9)},${r1(y - hh * 0.5)}v-18a9,9 0 0 1 18,0v18Z" fill="${INK}"/>` : "") + strich([0.2, 0.75].map((t, j) => `M${r1(x + (j ? -0.3 : 0.12) * b)},${r1(y - hh * t)}h7M${r1(x + (j ? 0.2 : -0.2) * b)},${r1(y - hh * (t - 0.08))}h7`).join(""), 6, rund);
  },
  fahne: (x, y, g, fill, f, w = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${strich(`M0,0V${-g}`, 6, rund)}<path d="M0,${-g}Q${r1(g * 0.35)},${r1(-g + 7 * Math.sin(f / 5))} ${r1(g * 0.8)},${r1(-g * 0.76)}Q${r1(g * 0.35)},${r1(-g * 0.62 + 7 * Math.sin(f / 5 + 1))} 0,${r1(-g * 0.5)}Z" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`,
  zeige(f) {
    const Y = this.Y, G = 690, K = 1400;
    this.meer.innerHTML = strich([0, 1, 2].map(j => [...Array(9)].map((_, i) => `M${r1(-60 + i * 240 + j * 90 + 30 * Math.sin(f / 16 + j * 2))},${530 + j * 28}q24,-14 48,0t48,0`).join("")).join(""), 4, rund);
    // Welle: kommt von links, läuft aus, zieht sich zurück
    const hin = sanft((f - 100) / 62), her = sanft((f - 184) / 44), xf = mische(-120, 1800, hin) - 1980 * her, hw = mische(200, 26, sanft((f - 104) / 52)) * (1 - 0.6 * her);
    // große Burg: Mauer und fünf Türme
    const u = i => 0.76 * sanft((f - 128 - i * 5) / 30), flach = sanft((f - 132) / 40); let s = "";
    s += this.turm(G, Y - 8, 92, 330, u(2)) + this.turm(G - 84, Y - 4, 80, 250, u(1)) + this.turm(G + 84, Y - 4, 80, 262, u(3));
    const mh = 128 * (1 - 0.6 * flach), mb = 330 + 90 * flach, zi = f < 132 ? [...Array(5)].map((_, i) => `h24v18h${i < 4 ? 40 : 24}v-18`).join("") : ""; s += f < 132 ? `<path d="M${G - 165},${Y + 8}V${Y - 128}h28v18h32v-18h28v18h32v-18h30v18h30v-18h30v18h32v-18h28v18h32v-18h28V${Y + 8}Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` : haufen(G, Y + 8, mb, mh, 12);
    if (f < 136) s += `<path d="M${G - 34},${Y + 8}v-52a34,34 0 0 1 68,0v52Z" fill="${INK}"/>` + strich(`M${G - 120},${Y - 70}h22M${G - 90},${Y - 46}h22M${G + 80},${Y - 74}h22M${G + 108},${Y - 44}h22`, 5, rund);
    s += this.turm(G - 180, Y + 12, 88, 190, u(0)) + this.turm(G + 180, Y + 12, 88, 196, u(4));
    // Fahne: wird aufgesteckt, kippt am Ende um
    const ha = this.a.setz(f, [[0, "steckt"], [40, "lacht"], [78, "ruht"], [100, "erschrickt"], [113, "springt"], [127, "steht"], [148, "rauft"], [196, "truebe"]], 336, Y - 336 * anteil(f, 115.5, 9.5) * (1 - anteil(f, 115.5, 9.5)), { je: f >= 113 && f < 127 ? 1.5 : 1.7 });
    const auf = weg(f, 4, 12), ks = [G - 180, mische(Y + 12 - 190, Y - 20, u(0) / 0.76)], kip = sanft((f - 134) / 22);
    s += this.fahne(mische(ha.r[0] + 26, ks[0], auf), mische(ha.r[1] + 12, ks[1] + 6, auf), 92, WEISS, f, mische(12, 0, auf) - 66 * kip); this.gross.innerHTML = s;
    // kleine Burg mit Graben
    const gr = Math.min(f / 62, 1), zugt = 0.25 + 0.75 * gr, voll = weg(f, 156, 14) * (1 - 0.25 * her), a0 = 0.35; let g = "";
    const pkt = (r, m, w) => [K + r * Math.cos(w), Y + 8 + m * Math.sin(w)], bog = (r, m, bis) => { const p = []; for (let i = 0; i <= 40; i++) p.push(pkt(r, m, a0 - bis * PI2 * i / 40)); return p; };
    const aussen = bog(236, 66, zugt), innen = bog(168, 40, zugt).reverse(); g += zugt > 0.995 ? `<ellipse cx="${K}" cy="${Y + 8}" rx="236" ry="66" fill="url(#p39b-r)" stroke="${INK}" stroke-width="6"/>` + (voll > 0.02 ? `<ellipse cx="${K}" cy="${Y + 8}" rx="${r1(168 + 68 * voll)}" ry="${r1(40 + 26 * voll)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` : "") + `<ellipse cx="${K}" cy="${Y + 8}" rx="168" ry="40" fill="${PAPIER}" stroke="${INK}" stroke-width="6"/>` : vieleck([...aussen, ...innen], "url(#p39b-r)", 6);
    if (voll > 0.9) g += strich([0.5, 1.2, 2, 2.7, 3.6, 5.6].map((w, i) => { const p = pkt(202, 53, w + 0.02 * Math.sin(f / 9 + i)); return `M${r1(p[0] - 20)},${r1(p[1])}q10,-8 20,0t20,0`; }).join(""), 4, rund);
    this.graben.innerHTML = g;
    this.klein.innerHTML = this.turm(K, Y + 2, 84, 150, 0) + this.turm(K - 72, Y + 16, 64, 96, 0) + this.turm(K + 72, Y + 16, 64, 96, 0) + this.fahne(K, Y - 160, 78, GRUEN, f);
    // gräbt, bis der Kreis geschlossen ist
    const xb = 1716, hb = this.b.setz(f, f < 64 ? [[0, "graebt", 1]] : [[64, "auf"], [108, "schaut"], [184, "froh"], [214, "stolz"]], xb, Y + 6, { links: true, je: f < 64 ? 1.4 : 1.8 });
    let v = ""; if (f < 68) { const m = [hb.l[0] - 6, hb.l[1] + 4]; v += `<g transform="translate(${r1(m[0])} ${r1(m[1])}) rotate(${r1(28 + 8 * Math.sin(f * 0.37))})">${viereck(-6, -34, 12, 54, WEISS, 5)}<path d="M-20,18H20L16,58Q0,76 -16,58Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`; for (let i = 0; i < 5; i++) { const T = 18, t = ((f + i * 3.6) % T) / T; v += kreis(m[0] + 20 + (60 + 16 * i) * t, m[1] + 30 - 130 * t * (1 - t) * 2.4, 6, WEISS, 4); } }
    // Wasser: Blatt über dem Sand, vorn ein Schaumrand
    if (f >= 100 && f < 230 && xf > -100) {
      const sperre = xf > K - 236, x1 = Math.min(xf, K - 226), top = x => Y + 26 - hw * Math.pow(Math.max((x + 60) / (x1 + 60), 0), 1.4) - 5 * Math.sin(x / 60 + f / 4), P = []; for (let i = 0; i <= 14; i++) { const x = mische(-60, x1, i / 14); P.push([x, top(x)]); }
      const nase = her > 0 ? 20 : hw * 0.42; v += `<path d="${kurve(P)}Q${r1(x1 + nase)},${r1(Y + 26 - hw * 0.8)} ${r1(x1 + nase * 0.8)},${r1(Y + 30 - hw * 0.4)}T${r1(x1 + nase * 1.1)},${Y + 44}Q${r1(x1 * 0.6)},${Y + 78} -60,${Y + 70}Z" fill="url(#p39b-r)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
      if (sperre) { const y1 = Math.min(xf, 1880), vx = Math.max(y1, K - 200); v += `<path d="M${K - 240},${Y + 40}Q${K - 150},${Y + 84} ${K},${Y + 86}T${r1(vx)},${Y + 70}Q${r1(vx + 26)},${Y + 86} ${r1(vx - 10)},${Y + 102}Q${K},${Y + 122} ${K - 260},${Y + 72}Z" fill="url(#p39b-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; }
      const ku = her > 0 ? 0.5 : 1; for (let i = 0; i < 9; i++) { const t = i / 8, x = x1 + nase * (0.5 + 0.5 * Math.sin(t * 5 + f * 0.3)) - 26 * (1 - t), y = mische(Y + 20 - hw * 0.9, Y + 50, t), r = (12 + 12 * zufall(i)) * ku * (0.6 + hw / 330); v += kreis(x, y, r, WEISS, 5); }
    }
    if (f > 123 && f < 135) for (let i = 0; i < 6; i++) { const t = (f - 123) / 12, d = [-1, 1][i % 2] * (0.5 + 0.25 * i); v += tropfen(336 + d * (40 + 70 * t), Y - 40 - 4 * (70 + 14 * i) * t * (1 - t) + 40 * t * t, 9, WEISS, 4); }
    this.welle.innerHTML = v;
    // Pfützen bleiben zurück
    const pf = sanft((f - 206) / 20); this.vorn.innerHTML = pf > 0 ? [[230, 60, 90], [560, 66, 120], [930, 50, 100]].map(([x, dy, b]) => `<ellipse cx="${x}" cy="${Y + dy}" rx="${r1(b * pf)}" ry="${r1(15 * pf)}" fill="url(#p39b-r)" stroke="${INK}" stroke-width="5"/>`).join("") : "";
  }
};

/* ---- 459 Horizont als Rollo --------------------------------------------------------------------- */
const p39rollo = {
  n: 250,
  baue(svg) {
    const B = 690; this.B = B; this.Y = 830; svg.innerHTML = grundflaeche("p39r-r") + `<defs>${NACHTLINIEN("p39r-l", 1.4)}</defs>`;
    // dahinter: Fluss, Berge, Stadt, Meer, wieder ein Horizont mit Griff
    this.weit = neu(svg, `<g transform="translate(1390 330)">${sonne(92, 0.2, 7)}</g><g transform="translate(200 235)">${wolke(9, WEISS, 5)}</g><g transform="translate(980 250)">${wolke(7, WEISS, 5)}</g>` +
      `<path d="M-30,560L160,330L250,420L420,190L600,410L700,320L900,540L1950,540V720H-30Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + `<path d="M420,190L372,255L404,282L430,254L462,284L486,270ZM160,330L122,376L160,392L196,364ZM700,320L664,350L700,376L732,360Z" fill="url(#p39r-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich("M430,300l40,70l-20,50M200,430l40,50M720,400l40,60M560,420l-40,60", 4) +
      `<path d="M860,470H1950V600H860Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + strich("M960,500q20,-12 40,0t40,0M1500,496q20,-12 40,0t40,0M1720,520q20,-12 40,0t40,0M1240,524q20,-12 40,0t40,0", 4, rund) + `<path d="M1660,470q60,-70 150,-46t110,46Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` +
      `<path d="M-30,560C300,500 640,540 960,530S1500,540 1950,520V740H-30Z" fill="${PAPIER}" stroke="${INK}" stroke-width="6"/>` + [[1080, 60, 110], [1140, 50, 170], [1194, 70, 90], [1264, 44, 210], [1312, 64, 130], [1380, 56, 80]].map(([x, b, h], i) => viereck(x, 556 - h, b, h, i % 2 ? "url(#p39r-r)" : WEISS, 5) + (i % 2 ? "" : strich(`M${x + b * 0.35},${570 - h}v${h - 34}M${x + b * 0.68},${570 - h}v${h - 34}`, 4))).join("") + vieleck([[1256, 346], [1286, 290], [1316, 346]], WEISS, 5) +
      `<path transform="translate(190 0)" d="M700,740C900,690 560,640 760,600S900,560 860,532H886C930,566 830,590 850,612S1090,690 1010,740Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + strich("M990,700q20,-10 40,0M980,650q16,-9 32,0M1050,716q20,-10 40,0", 4, rund) + [[250, 640, 0.8], [340, 660, 1], [470, 636, 0.7], [1600, 640, 0.9], [1710, 660, 1.1]].map(([x, y, g]) => tanne(x, y, g)).join(""));
    this.rad = neu(svg, ""); this.rollo = neu(svg, ""); this.rohr = neu(svg, "");
    // das Bild auf dem Rollo: ein einfacher Hügel mit Haus
    this.rbild = `<rect x="-20" y="-60" width="1960" height="${B + 60}" fill="${PAPIER}" stroke="${INK}" stroke-width="7"/><g transform="translate(1500 210)">${sonne(66, 0, 6)}</g><g transform="translate(700 200)">${wolke(10, WEISS, 6)}</g><path d="M-20,560C300,430 620,440 960,540S1600,560 1940,470V${B}H-20Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>${viereck(360, 400, 130, 90, WEISS, 6)}${vieleck([[340, 402], [425, 330], [510, 402]], "url(#p39r-r)", 6)}${viereck(408, 440, 34, 50, WEISS, 5)}` + tanne(610, 500, 0.9) + tanne(1650, 560, 1.1) + strich([[180, 620], [560, 640], [900, 610], [1240, 640], [1500, 630], [1800, 600]].map(([x, y]) => bueschel(x, y, 1)).join(""), 4, rund);
    neu(svg, `<path d="M-30,${B + 14}H1950V1120H-30Z" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>` + strich([[90, 790], [330, 900], [520, 800], [1180, 880], [1380, 790], [1560, 920], [1790, 810], [860, 960], [240, 1000], [1700, 1010]].map(([x, y]) => bueschel(x, y, 1.2)).join(""), 4, rund)); this.stange = neu(svg, ""); this.fig = mensch(svg, "p39rollo", 32);
  },
  zeige(f) {
    const Y = this.Y, B = this.B, x1 = 820, da = 42, he = 58, st = 92, los = 97;
    const x = mische(190, x1, anteil(f, 6, da - 6)), h = this.fig.setz(f, f < 6 ? [[0, "geht"]] : [[6, "geht", 1], [da, "buckt"], [he, "hebt"], [st, "stoesst"], [118, "staunt"], [164, "froh"]], x, Y, { je: f < da ? 1.15 : f < he ? 1.8 : 1.75 });
    // Stange: hängt am Boden, folgt den Händen, schnellt dann hoch und schlägt nach
    const hy = (h.l[1] + h.r[1]) / 2, fass = f >= he - 3 && f < los; const M = MASS["p39rollo-hand"], e = M.stoesst[M.stoesst.length - 1], yo = Y - 32 + (e[1] + e[3]) / 2, y0 = Y - 32 + (M.hebt[0][1] + M.hebt[0][3]) / 2;
    let y = B; if (fass) y = mische(B, hy, sanft((f - he + 3) / 6)); else if (f >= los) { const t = Math.min((f - los) / 13, 1); y = mische(yo, 74, t * t); if (f >= los + 13) y = 74 + 46 * Math.abs(Math.sin((f - los - 13) * 0.34)) * Math.exp(-(f - los - 13) / 11); }
    this.rollo.innerHTML = `<g transform="translate(0 ${r1(y - B)})">${this.rbild}</g>`; const ziel = 74, wick = anteil(B - y, 0, B - ziel), R = 20 + 22 * wick;
    // Welle, auf die sich das Bild wickelt
    const dr = (B - y) * 1.6; this.rohr.innerHTML = `<rect x="-20" y="${r1(26 - R)}" width="1960" height="${r1(2 * R)}" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>` + strich([...Array(4)].map((_, i) => { const a = ((dr / 40 + i * 1.57) % PI2), c = Math.cos(a); return Math.sin(a) > 0 ? `M-20,${r1(26 - R * c)}H1940` : ""; }).join(""), 3);
    const gx = x1 + 78; this.stange.innerHTML = `<rect x="-20" y="${r1(y - 9)}" width="1960" height="20" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>` + strich(`M${gx - 34},${r1(y + 8)}v16M${gx + 34},${r1(y + 8)}v16`, 6) + `<rect x="${gx - 56}" y="${r1(y + 20)}" width="112" height="22" fill="${GRUEN}" stroke="${INK}" stroke-width="6"/>` + (f >= los && f < los + 12 ? strich([-420, -200, 260, 480].map(d => `M${gx + d},${r1(y + 40)}v${70}`).join(""), 6, rund) : "");
    // Windrad dreht sich in der neuen Landschaft
    this.rad.innerHTML = [[1500, 560, 1], [1620, 590, 1.25]].map(([wx, wy, g], i) => `<g transform="translate(${wx} ${wy}) scale(${g})"><path d="M-5,0L-3,-130H3L5,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><g transform="translate(0 -130) rotate(${r1(f * 3 + i * 40)})">${[0, 120, 240].map(a => `<path d="M-4,0Q-10,-30 0,-66Q8,-30 4,0Z" transform="rotate(${a})" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`).join("")}${kreis(0, 0, 6, INK, 0)}</g></g>`).join("");
  }
};

Object.assign(EFFEKTE, { p39feuer, p39stern, p39schnee, p39kerze, p39schnur, p39tuch, p39schipp, p39eis, p39burg, p39rollo });
}
