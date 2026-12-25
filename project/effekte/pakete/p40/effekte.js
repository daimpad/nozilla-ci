/* Paket 40: Küche und Tisch. Bauweise siehe EFFEKTE.md. */
"use strict";
{
const KENNUNG = "p40";
/* ---- Hilfen (gleich in Paket 11, 12 und 13) ----------------------------- */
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
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
/* Figur: Name und Nummer des Bildes, Fußpunkt (x, y), Größe m (1 = rund 430 Punkte hoch), sp spiegelt, w Strichmaß */
function fig(g, name, i, x, y, m = 1, { w = 1.7, sp = false, dreh = 0, wer } = {}) {
  const l = SPUR[wer || KENNUNG][name], j = Math.min(Math.max(Math.floor(i), 0), l.length - 1), s = (wer || "") + name + "/" + j + "/" + m + "/" + w;
  if (!fertig.has(s)) fertig.set(s, l[j].b.replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${r1(v * w / m)}"`));
  setze(g, fertig.get(s));
  g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${dreh ? ` rotate(${r1(dreh)})` : ""} scale(${sp ? -m : m} ${m})`);
}
/* Hand der Figur im Bild: seite 0 links am Körper, 1 rechts */
function hand(name, i, x, y, m = 1, seite = 1, sp = false, wer) {
  const l = SPUR[wer || KENNUNG][name], h = l[Math.min(Math.max(Math.floor(i), 0), l.length - 1)].h[seite];
  return [x + (sp ? -1 : 1) * m * h[0], y + m * h[1]];
}
/* Haltung zum Zeitpunkt f aus [[ab, name, Bilder je Bild], …] */
const haltung = (f, l) => { let r = l[0]; for (const q of l) if (f >= q[0]) r = q; return [r[1], (f - r[0]) / (r[2] || 2)]; };
/* Gang: Nummer des Bildes nach zurückgelegtem Weg; SCHRITT45 = Einheiten je Doppelschritt längs einer Bodenachse bei Maß s der Szene und Größe m */
const gangbild = (weit, schritt) => (((weit / schritt) % 1 + 1) % 1) * 12;
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
/* Wert über die Zeit: Anfang, dann [ab, dauer, ziel] auf der Hauskurve */
const bahn = (f, a, ...p) => { let v = a; for (const [ab, n, z] of p) { if (f < ab) break; v = mische(v, z, weg(f, ab, n)); } return v; };
/* Wert mit Nachschwingen, 0 bis 1 */
const feder = (f, ab, n = 16, k = 1.5) => { const t = (f - ab) / n; return t <= 0 ? 0 : t >= 2.4 ? 1 : 1 - Math.exp(-3.2 * t) * Math.cos(t * PI2 * k / 1.5); };
/* Aufprall: 0 bis 1 mit zwei kleinen Sprüngen */
const fall = (f, ab, n) => { const t = (f - ab) / n; if (t <= 0) return 0; if (t < 1) return t * t; const u = (t - 1) / 0.6, v = (t - 1.6) / 0.35; return u < 1 ? 1 - 0.55 * u * (1 - u) : v < 1 ? 1 - 0.16 * v * (1 - v) : 1; };
const st = (w = 5, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="miter"${mehr}`;
const eck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${st(w)}${mehr}/>`;
const linie = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${st(w)}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${st(w)}${mehr}/>`;
const haken = (x, y, g, w = 12) => linie(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 12) => linie(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const zeichen = (t, x, y, g) => `<text x="${r1(x)}" y="${r1(y)}" font-family="'Zilla Slab',serif" font-weight="700" font-size="${g}" text-anchor="middle">${t}</text>`;
const blatt0 = (id, innen) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const TEIL = (name, id, w = 1) => { const t = TEILE[name].replaceAll("server-raster", id); return w === 1 ? t : t.replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${r1(v * w)}"`); };
/* Zeichnen auf den Flächen der Isometrie: x nach rechts, y nach unten, 24 je Bodeneinheit */
const matrix = (a, b, c, d, p) => `matrix(${a} ${b} ${c} ${d} ${r1(p[0])} ${r1(p[1])})`;
const aufRechts = (r, l, z, s) => matrix(s, -s / 2, 0, s, ipw(r, l, z, s));     // Fläche r = fest, von l (links) nach kleinerem l
const aufLinks = (r, l, z, s) => matrix(s, s / 2, 0, s, ipw(r, l, z, s));       // Fläche l = fest
const aufOben = (r, l, z, s) => matrix(s, s / 2, -s, s / 2, ipw(r, l, z, s));   // Boden
/* Gesicht für ein Ding: Mitte (x, y), Größe g, Stimmung, Blick (-1 bis 1) */
function gesicht(x, y, g, wie = "ruhig", bx = 0, by = 0, zu = false, ab = 34) {
  const a = ab * g, w = g < 0.4 ? 5 * g : 6 * Math.sqrt(g), auge = q => {
    const cx = x + q * a, r = (wie === "gross" ? 17 : 12) * g;
    if (zu || wie === "zu") return linie(`M${r1(cx - 14 * g)},${r1(y)}h${r1(28 * g)}`, w);
    if (wie === "froh") return linie(`M${r1(cx - 14 * g)},${r1(y + 6 * g)}Q${r1(cx)},${r1(y - 18 * g)} ${r1(cx + 14 * g)},${r1(y + 6 * g)}`, w);
    if (wie === "gross") return `<circle cx="${r1(cx)}" cy="${r1(y)}" r="${r1(25 * g)}" fill="${WEISS}"${st(w * 0.8)}/><circle cx="${r1(cx + bx * 12 * g)}" cy="${r1(y + by * 12 * g)}" r="${r1(10 * g)}"/>`;
    return `<circle cx="${r1(cx + bx * 9 * g)}" cy="${r1(y + by * 9 * g)}" r="${r1(r)}"/>`;
  };
  const braue = { traurig: [[-52, -26, -20, -42]], wuetend: [[-54, -42, -14, -24]] }[wie], m = y + 44 * g;
  let t = auge(-1) + auge(1);
  if (braue) for (const s of [-1, 1]) t += linie(`M${r1(x + s * (ab - 34 - braue[0][0]) * g)},${r1(y + braue[0][1] * g)}L${r1(x + s * (ab - 34 - braue[0][2]) * g)},${r1(y + braue[0][3] * g)}`, w);
  const X = q => r1(x + q * g), Y = q => r1(m + q * g);
  t += { ruhig: linie(`M${X(-16)},${Y(0)}Q${X(0)},${Y(12)} ${X(16)},${Y(0)}`, w), froh: linie(`M${X(-24)},${Y(-6)}Q${X(0)},${Y(26)} ${X(24)},${Y(-6)}`, w), traurig: linie(`M${X(-20)},${Y(10)}Q${X(0)},${Y(-10)} ${X(20)},${Y(10)}`, w), wuetend: linie(`M${X(-22)},${Y(6)}L${X(-8)},${Y(-4)}L${X(8)},${Y(6)}L${X(22)},${Y(-4)}`, w), gross: `<ellipse cx="${X(0)}" cy="${Y(8)}" rx="${r1(9 * g)}" ry="${r1(12 * g)}"/>`, zu: linie(`M${X(-14)},${Y(2)}h${r1(28 * g)}`, w), gerade: linie(`M${X(-16)},${Y(2)}h${r1(32 * g)}`, w) }[wie] || "";
  return t;
}
/* Arm oder Bein eines Dings, dazu eine Hand oder ein Fuß */
const arm = (p, b = 20, r = 17) => zug(p, b + 10, INK) + zug(p, b, WEISS) + `<circle cx="${r1(p.at(-1)[0])}" cy="${r1(p.at(-1)[1])}" r="${r}" fill="${WEISS}"${st(5)}/>`;
const bein = (x, y, x2, y2, richtung = 1, b = 9) => linie(`M${r1(x)},${r1(y)}L${r1((x + x2) / 2 + richtung * 8)},${r1((y + y2) / 2)}L${r1(x2)},${r1(y2)}h${r1(richtung * 24)}`, b, ' stroke-linecap="round"');
/* Note mit eckigem Kopf, Kopfmitte bei (0, 0); hoch: Hals nach oben */
const note = (g = 1, fahne = true, hoch = true, w = 6) => { const s = hoch ? 1 : -1; return `<polygon points="${ecken([[-22 * g, 6 * g], [-10 * g, -15 * g], [22 * g, -6 * g], [10 * g, 15 * g]])}"${st(w * 0.6)}/>` + linie(`M${r1(s * 17 * g)},${r1(-3 * s * g)}V${r1(-s * 96 * g)}${fahne ? `l${r1(30 * g)},${r1(s * 26 * g)}v${r1(s * 22 * g)}` : ""}`, w * g < 3 ? 3 : w); };
/* Kurze Striche rund um einen Punkt, für Aufprall und Staunen */
const funken = (x, y, r0, r2, von = 0, bis = 1, n = 7, w = 7) => { let d = ""; for (let i = 0; i < n; i++) { const a = PI2 * mische(von, bis, n > 1 ? i / (n - (bis - von >= 1 ? 0 : 1)) : 0); d += `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + r2 * Math.cos(a))},${r1(y + r2 * Math.sin(a))}`; } return linie(d, w); };
/* Körper mit festem Querschnitt [r, z] (rechtsherum), längs l gezogen: sichtbare Seiten und die Stirn vorn links */
function prisma(q, l0, l1, s, { stirn = WEISS, seite = WEISS, w = 5, mehr = () => "" } = {}) {
  let t = ""; const n = q.length;
  for (let i = 0; i < n; i++) {
    const a = q[i], b = q[(i + 1) % n], nr = -(b[1] - a[1]), nz = (b[0] - a[0]) * 24;            // Normale nach außen
    if (-nr + nz * 0.9 <= 0.01) continue;
    t += vieleck([ipw(a[0], l1, a[1], s), ipw(b[0], l1, b[1], s), ipw(b[0], l0, b[1], s), ipw(a[0], l0, a[1], s)], typeof seite === "function" ? seite(i) : seite, w) + mehr(i);
  }
  return t + vieleck(q.map(p => ipw(p[0], l1, p[1], s)), stirn, w);
}
/* Punkt (r, z) um (r0, z0) gedreht, w in Grad, positiv nach +r */
const kipp = (r, z, r0, z0, w) => { const a = w * Math.PI / 180, x = (r - r0) * 24, y = z - z0; return [r0 + (x * Math.cos(a) + y * Math.sin(a)) / 24, z0 - x * Math.sin(a) + y * Math.cos(a)]; };
/* ---- Figur aus Körper, Armen und Beinen ----------------------------------
   Der Körper kommt aus szenen.js (quelle.py), Arme und Beine rechnet diese Datei: Hände und Füße liegen genau dort, wo
   sie zugreifen oder stehen. Alle Orte sind Bildpunkte, m = 1 ist eine Figur von rund 430 Punkten Höhe. */
const STRICH = 4.3;
function koerper(wer, bild, i, m) {
  const k = KENNUNG + (wer ? "-" + wer : ""), l = SPUR[k][bild], j = ((Math.floor(i) % l.length) + l.length) % l.length, s = k + bild + "/" + j + "/" + m;
  if (!fertig.has(s)) fertig.set(s, l[j].b.replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${r1(v * STRICH / 2.5 / m)}"`));
  return fertig.get(s);
}
/* zwei Knochen von (x0, y0) nach (x1, y1); seite 1 oder -1: wohin das Gelenk ausweicht, 0: nach unten */
function gelenk(x0, y0, x1, y1, a, b, seite) {
  const d = Math.max(Math.hypot(x1 - x0, y1 - y0), 0.01), z = d > (a + b) * 0.995 ? d / (a + b) * 1.005 : 1, A = a * z, B = b * z;
  const D = Math.max(d, Math.abs(A - B) + 1), u = (A * A - B * B + D * D) / (2 * D), h = Math.sqrt(Math.max(A * A - u * u, 0)), ux = (x1 - x0) / d, uy = (y1 - y0) / d;
  const p = [x0 + ux * u - uy * h, y0 + uy * u + ux * h], q = [x0 + ux * u + uy * h, y0 + uy * u - ux * h];
  return seite > 0 ? p : seite < 0 ? q : p[1] > q[1] ? p : q;
}
const rohr = (p, g, q, b) => {
  const e = (v, l) => { const n = Math.hypot(v[0] - g[0], v[1] - g[1]) || 1, t = Math.min(l / n, 0.8); return [g[0] + (v[0] - g[0]) * t, g[1] + (v[1] - g[1]) * t]; }, a = e(p, b * 0.45), c = e(q, b * 0.45);
  const d = `M${r1(p[0])},${r1(p[1])}L${r1(a[0])},${r1(a[1])}Q${r1(g[0])},${r1(g[1])} ${r1(c[0])},${r1(c[1])}L${r1(q[0])},${r1(q[1])}`;
  return [[b + STRICH, INK], [b - STRICH, WEISS]].map(([w, f]) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
};
/* Arm von der Schulter zur Hand, daumen: 1 oder -1 (Seite), 0 ohne */
/* ohne Angabe liegt der Daumen oben und zur Blickseite vor (r) */
function greifarm(s, h, m, seite = 0, daumen, r = 1) {
  const g = gelenk(...s, ...h, 68 * m, 74 * m, seite), n = Math.hypot(h[0] - g[0], h[1] - g[1]) || 1, u = [(h[0] - g[0]) / n, (h[1] - g[1]) / n]; daumen ??= -u[1] * r * 0.7 - u[0] * 0.8 > 0 ? 1 : -1;
  const t = [u[0] * 0.35 - u[1] * daumen, u[1] * 0.35 + u[0] * daumen], w = [h[0] - u[0] * 17 * m, h[1] - u[1] * 17 * m];
  const dau = daumen ? [[19 * m + STRICH, INK], [19 * m - STRICH, WEISS]].map(([b, c]) => `<path d="M${r1(h[0])},${r1(h[1])}L${r1(h[0] + t[0] * 26 * m)},${r1(h[1] + t[1] * 26 * m)}" stroke="${c}" stroke-width="${r1(b)}" stroke-linecap="round"/>`) : ["", ""];
  return rohr(s, g, w, 38 * m) + dau[0] + `<circle cx="${r1(h[0])}" cy="${r1(h[1])}" r="${r1(21.5 * m)}" fill="${WEISS}" stroke="${INK}" stroke-width="${STRICH}"/>` + dau[1];
}
/* Bein von der Hüfte zum Fußpunkt; r Blickrichtung 1 oder -1, th Ansicht des Schuhs, kipp Drehung des Schuhs */
function stehbein(h, f, m, r = 1, th = 90, kippe = 0, knie) {
  const g = gelenk(...h, f[0], f[1] - 14 * m, 46 * m, 46 * m, knie ?? -r), sch = MASS["p40-schuh"][th].map(p => p.map(v => v * m));
  return rohr(h, g, [f[0], f[1] - 14 * m], 48 * m) + `<g transform="translate(${r1(f[0])} ${r1(f[1])}) rotate(${r1(kippe)}) scale(${r} 1)"><polygon points="${ecken(sch)}" fill="${WEISS}" stroke="${INK}" stroke-width="${STRICH}" stroke-linejoin="round"/></g>`;
}
const SCHULTERN = { 0: [[-57, -243], [57, -243]], 45: [[-46, -226], [44, -240]], 90: [[0, -228], [8, -236]], 135: [[46, -226], [-44, -240]], 180: [[-57, -243], [57, -243]] };
const RUHE = { 0: [[-86, -118], [86, -118]], 45: [[-66, -104], [62, -122]], 90: [[12, -98], [22, -108]], 135: [[66, -104], [-62, -122]], 180: [[-86, -118], [86, -118]] };
/* o: wer, bild, i, x, y, m, sp (nach links), dreh (Grad um den Fußpunkt), hoch (über dem Fußpunkt),
   a / b: Hände im Bild (a nah oder links, b fern oder rechts), ka / kb: Seite des Ellbogens, va / vb: Arm vor dem Körper,
   fa / fb: Fußpunkte bei Bildern ohne Beine, kippa / kippb; davor: Zeichnung zwischen Körper und vorderem Arm */
function puppeTeile(o) {
  const { wer = "", bild, i = 0, x, y, m = 1, sp = false, dreh = 0, hoch = 0 } = o, th = +bild.match(/\d+/)[0], s = sp ? -1 : 1, c = Math.cos(dreh * Math.PI / 180), n = Math.sin(dreh * Math.PI / 180);
  const P = ([px, py]) => { const X = s * m * px, Y = m * py; return [x + c * X - n * Y, y - hoch + n * X + c * Y]; }, zurueck = ([wx, wy]) => { const X = wx - x, Y = wy - y + hoch; return [s * (c * X + n * Y) / m, (-n * X + c * Y) / m]; };
  const geht = bild[0] === "G", q = geht ? Math.sin(PI2 * i / 12) : 0, ruhe = geht ? (th === 90 ? [[4 + 44 * q, -106 + 10 * Math.abs(q)], [10 - 44 * q, -112 + 8 * Math.abs(q)]] : [[RUHE[th][0][0] + 26 * q, RUHE[th][0][1]], [RUHE[th][1][0] - 26 * q, RUHE[th][1][1]]]) : RUHE[th];
  const hand = [o.a || P(ruhe[0]), o.b || P(ruhe[1])], ell = [o.ka, o.kb], daum = [o.da, o.db], teil = ["", "", "", ""];
  [0, 1].forEach(j => {
    const [lx, ly] = zurueck(hand[j]); let vor = [o.va, o.vb][j];
    if (vor === undefined) vor = th === 0 ? Math.abs(lx) < 84 && ly > -300 : th === 45 || th === 90 ? j === 0 : th === 135 ? j === 0 : false;
    const aussen = th === 0 || th === 180 ? (j ? -1 : 1) * (hand[j][1] < P(SCHULTERN[th][j])[1] - 20 ? -1 : 1) : 0;
    teil[vor ? 2 + j : j] = greifarm(P(SCHULTERN[th][j]), hand[j], m, ell[j] ?? (th === 90 ? s * (hand[j][1] < P(SCHULTERN[th][j])[1] ? 1 : 1) : th === 45 ? s : aussen), daum[j], th === 0 || th === 180 ? (lx < 0 ? 1 : -1) : s);
  });
  let beine = "", beinvorn = "";
  if (bild[0] === "L") {
    const hu = th === 0 ? [[-24, -96], [24, -96]] : [[-4, -96], [8, -100]], kn = th === 0 ? [[1], [-1]] : [[-s], [-s]];
    const B = (j, f, k) => stehbein(P(hu[j]), f, m, s, th === 0 ? 0 : th, k || 0, [o.kna, o.knb][j] ?? kn[j][0]);
    if (o.fb) beine += B(1, o.fb, o.kippb);
    if (o.fa) { if (o.beinvor) beinvorn = B(0, o.fa, o.kippa); else beine += B(0, o.fa, o.kippa); }
  }
  return [teil[1] + teil[0] + beine + `<g transform="translate(${r1(x)} ${r1(y - hoch)})${dreh ? ` rotate(${r1(dreh)})` : ""} scale(${s * m} ${m})">${koerper(wer, bild, i, m)}</g>` + beinvorn, (o.davor || "") + teil[3] + teil[2]];
}
const puppe = o => puppeTeile(o).join("");
/* Figur hinter einem Tisch: erst puppeOhne, dann der Tisch, dann arme davor */
const puppeOhne = o => puppeTeile(o)[0], arme = o => puppeTeile(o)[1];
/* Ort am Körper in Bildpunkten, für Dinge, die mitgehen */
const am = (o, px, py) => { const w = (o.dreh || 0) * Math.PI / 180, X = (o.sp ? -1 : 1) * (o.m || 1) * px, Y = (o.m || 1) * py; return [o.x + Math.cos(w) * X - Math.sin(w) * Y, o.y - (o.hoch || 0) + Math.sin(w) * X + Math.cos(w) * Y]; };
const punkt = (p, q, u) => [mische(p[0], q[0], u), mische(p[1], q[1], u)];
/* Sprung: Höhe und Stauchung zum Zeitpunkt f, Dauer n */
const sprung = (f, ab, n, h) => { const t = (f - ab) / n; return t <= 0 || t >= 1 ? 0 : 4 * h * t * (1 - t); };
/* weicher geschlossener Zug durch Punkte */
const weich = (p, zu = true) => { const n = p.length; let d = ""; for (let i = 0; i < (zu ? n : n - 1); i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n], A = zu || i > 0 ? a : b, E = zu || i < n - 2 ? e : c; d += (i ? "" : `M${r1(b[0])},${r1(b[1])}`) + `C${r1(b[0] + (c[0] - A[0]) / 6)},${r1(b[1] + (c[1] - A[1]) / 6)} ${r1(c[0] - (E[0] - b[0]) / 6)},${r1(c[1] - (E[1] - b[1]) / 6)} ${r1(c[0])},${r1(c[1])}`; } return d + (zu ? "Z" : ""); };
const flaeche = (d, fill = WEISS, w = 5, mehr = "") => `<path d="${d}" fill="${fill}"${st(w, ' stroke-linejoin="round"')}${mehr}/>`.replace(' stroke-linejoin="miter"', "");
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(r, 0))}" fill="${fill}"${st(w)}/>`;
/* Seil zwischen zwei Punkten mit Durchhang */
const seil = (p, q, durch, w = 6) => linie(`M${r1(p[0])},${r1(p[1])}Q${r1((p[0] + q[0]) / 2)},${r1((p[1] + q[1]) / 2 + 2 * durch)} ${r1(q[0])},${r1(q[1])}`, w);
/* Gerüst eines Effekts: fester Grund, darüber je Bild eine Zeichnung */
const effekt = (n, grund, bild) => ({ n, baue(svg) { svg.innerHTML = grund + "<g></g>"; this.g = svg.lastElementChild; }, zeige(f) { setze(this.g, bild(f)); } });

/* ---- Bühne: Stoffbahn, Rahmen, Boden ------------------------------------ */
/* Stoffbahn von x0 bis x1, y0 bis y1 in n Falten; wehe verschiebt den Saum */
function bahnstoff(x0, x1, y0, y1, n, r, { wehe = 0, w = 5, tief = 14 } = {}) {
  const b = (x1 - x0) / n, X = (i, u) => x0 + b * i + wehe * u * u * (0.5 + 0.5 * Math.sin(i * 1.7)); let saum = "", fl = "", li = "";
  for (let i = n; i > 0; i--) saum += `Q${r1((X(i, 1) + X(i - 1, 1)) / 2)},${r1(y1 + (i % 2 ? tief : -tief * 0.4) * 1.6)} ${r1(X(i - 1, 1))},${r1(y1)}`;
  for (let i = 0; i < n; i++) {
    if (i % 2) fl += `M${r1(X(i, 0))},${r1(y0)}Q${r1(X(i, 0.5))},${r1((y0 + y1) / 2)} ${r1(X(i, 1))},${r1(y1)}L${r1(X(i, 1) + b * 0.42)},${r1(y1 - tief * 0.2)}Q${r1(X(i, 0.5) + b * 0.36)},${r1((y0 + y1) / 2)} ${r1(X(i, 0) + b * 0.3)},${r1(y0)}Z`;
    if (i) li += `M${r1(X(i, 0))},${r1(y0)}Q${r1(X(i, 0.5))},${r1((y0 + y1) / 2)} ${r1(X(i, 1))},${r1(y1)}`;
  }
  const um = `M${r1(x0)},${r1(y0)}L${r1(x1)},${r1(y0)}Q${r1(X(n, 0.5))},${r1((y0 + y1) / 2)} ${r1(X(n, 1))},${r1(y1)}${saum}Q${r1(X(0, 0.5))},${r1((y0 + y1) / 2)} ${r1(x0)},${r1(y0)}Z`;
  return `<path d="${um}" fill="${WEISS}"${st(w)}/><path d="${fl}" fill="${r}"/>` + linie(li, w * 0.6);
}
const BODEN = 770, KANTE = 950;
/* Boden aus Dielen mit Fluchtpunkt, Vorderkante mit Rampenlichtern */
function buehnenboden(r) {
  let d = ""; for (let i = 1; i < 14; i++) d += `M${r1(mische(200, 1720, i / 14))},${BODEN}L${r1(mische(-60, 1980, i / 14))},${KANTE}`;
  let l = ""; for (let i = 0; i < 8; i++) l += vieleck([[150 + i * 232, KANTE + 6], [176 + i * 232, KANTE - 24], [220 + i * 232, KANTE - 24], [246 + i * 232, KANTE + 6]], WEISS, 5);
  return vieleck([[200, BODEN], [1720, BODEN], [1980, KANTE], [-60, KANTE]], WEISS, 5) + linie(d, 2.5) + eck(-20, KANTE, 1960, 150, WEISS, 6) + `<rect x="0" y="${KANTE + 22}" width="1920" height="26" fill="${r}"/>` + l;
}
/* Seitenteile und Schabracke, vor allem anderen */
const portal = r => bahnstoff(-20, 236, -20, 812, 7, r) + bahnstoff(1684, 1940, -20, 812, 7, r) + bahnstoff(-20, 1940, -20, 92, 26, r, { tief: 20, w: 6 }) + linie("M0,8H1920", 7);
const rueckwand = r => `<rect x="200" y="0" width="1520" height="${BODEN}" fill="${PAPIER}"/>` + linie(`M200,${BODEN}H1720M200,${BODEN - 26}H1720`, 4);

/* ---- Küche: Wand, Tisch, Geschirr, Dampf ---- */
const platte = (y0, y1, r, x0 = -40, x1 = 1960) => vieleck([[x0 + (y1 - y0) * 0.5, y0], [x1 - (y1 - y0) * 0.5, y0], [x1, y1], [x0, y1]], WEISS, 6) + eck(x0, y1, x1 - x0, 26, WEISS, 6) + eck(x0 + 40, y1 + 26, x1 - x0 - 80, 300, WEISS, 5) + `<rect x="${x0 + 43}" y="${y1 + 29}" width="${x1 - x0 - 86}" height="16" fill="${r}"/>`;
const kacheln = (x0, x1, y0, y1, g) => { let d = ""; for (let x = x0; x <= x1; x += g) d += `M${x},${y0}V${y1}`; for (let y = y0; y <= y1; y += g) d += `M${x0},${y}H${x1}`; return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${WEISS}"/>` + linie(d, 2.5); };
const bord = (x0, x1, y, r) => eck(x0, y, x1 - x0, 16, WEISS, 5) + [x0 + 40, x1 - 40].map(x => vieleck([[x - 8, y + 16], [x + 8, y + 16], [x + 8, y + 50], [x - 8, y + 34]], WEISS, 4)).join("");
const topfklein = (x, y, b, h, r) => eck(x - b / 2, y - h, b, h, WEISS, 5) + `<rect x="${x + b / 2 - 20}" y="${y - h + 3}" width="17" height="${h - 6}" fill="${r}"/>` + eck(x - b / 2 - 8, y - h - 8, b + 16, 12, WEISS, 5) + eck(x - 10, y - h - 22, 20, 14, WEISS, 4) + linie(`M${x - b / 2},${y - h * 0.66}h-18v16h18M${x + b / 2},${y - h * 0.66}h18v16h-18`, 5);
const tassen = (x, y, n) => Array.from({ length: n }, (_, i) => eck(x + i * 62, y - 40, 38, 40, WEISS, 4.5) + linie(`M${x + 38 + i * 62},${y - 31}h12v20h-12`, 4.5)).join("");
const tellerhoch = (x, y, n) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x + i * 30}" cy="${y - 46}" rx="17" ry="46" fill="${WEISS}"${st(4.5)}/>`).join("");
const fenster = (x, y, b, h) => eck(x, y, b, h, PAPIER, 6) + linie(`M${x + b / 2},${y}v${h}M${x},${y + h / 2}h${b}`, 5) + eck(x - 20, y + h, b + 40, 18, WEISS, 5);
/* Teller in Schrägsicht */
const teller = (x, y, r = 100) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r}" ry="${r1(r * 0.34)}" fill="${WEISS}"${st(5)}/><ellipse cx="${r1(x)}" cy="${r1(y - r * 0.03)}" rx="${r1(r * 0.66)}" ry="${r1(r * 0.2)}" fill="none"${st(3)}/>`;
/* Dampf: Schwaden steigen, werden länger und reißen ab */
const dampf = (x, y, f, { n = 3, breit = 60, hoch = 130, w = 6, staerke = 1 } = {}) => staerke <= 0 ? "" : Array.from({ length: n }, (_, i) => {
  const t = ((f / 34 + i / n) % 1), X = x + (i - (n - 1) / 2) * breit, k0 = Math.max(0, t * 1.5 - 0.5), k1 = Math.min(1, t * 1.5); let d = "";
  for (let j = 0; j <= 8; j++) { const u = mische(k0, k1, j / 8); d += (j ? "L" : "M") + r1(X + 13 * Math.sin(u * 9 + i)) + "," + r1(y - hoch * staerke * u); }
  return k1 - k0 < 0.05 ? "" : `<path d="${d}" fill="none"${st(w, ' stroke-linecap="round"')}/>`.replace('stroke-linejoin="miter"', 'stroke-linejoin="round"');
}).join("");
/* Blase mit eckigem Rand, Spitze nach (zx, zy) */
const blase = (x, y, b, h, zx, zy, innen) => { const s = Math.min(Math.max(zx, x - b / 2 + 40), x + b / 2 - 40); return `<path d="M${r1(x - b / 2)},${r1(y - h / 2)}H${r1(x + b / 2)}V${r1(y + h / 2)}H${r1(s + 18)}L${r1(zx)},${r1(zy)}L${r1(s - 18)},${r1(y + h / 2)}H${r1(x - b / 2)}Z" fill="${WEISS}"${st(6)}/>${innen}`; };
const sanft = (f, ab, n) => 0.5 - 0.5 * Math.cos(Math.PI * anteil(f, ab, n));
/* Hand so nah am Ziel, wie der Arm reicht; j: 0 naher oder linker Arm, 1 der andere */
const reich = (o, j, z, k = 1.04) => { const s = am(o, ...SCHULTERN[+o.bild.match(/\d+/)[0]][j]), d = Math.hypot(z[0] - s[0], z[1] - s[1]), l = 142 * (o.m || 1) * k; return d <= l ? z : punkt(s, z, l / d); };
/* wie effekt, dazu eine Kamera: kam(f) = [Maßstab, Mitte x, Mitte y] */
const gefilmt = (n, grund, bild, kam) => ({ n, baue(svg) { svg.innerHTML = `<g>${grund}<g></g></g>`; this.k = svg.lastElementChild; this.g = this.k.lastElementChild; }, zeige(f) { const [s, x, y] = kam(f); this.k.setAttribute("transform", `translate(${r1(960 - s * x)} ${r1(540 - s * y)}) scale(${Math.round(s * 1000) / 1000})`); setze(this.g, bild(f)); } });
/* Teil eines Vielecks unter der Höhe h und seine Fläche */
const unter = (p, h) => { const q = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (a[1] >= h) q.push(a); if ((a[1] >= h) !== (b[1] >= h)) q.push(punkt(a, b, (h - a[1]) / (b[1] - a[1]))); }); return q; };
const inhalt = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
/* Boden eines Raums mit Fußleiste */
const zimmer = (y = 720) => linie(`M0,${y}H1920M0,${y + 26}H1920`, 4.5);

/* ---- 321 Karte mit einem Gericht ---- */
const p40Karte = (() => {
  const R = "url(#p40a-r)", GER = [
    () => `<path d="M-62,-8Q-58,44 0,46Q58,44 62,-8Z" fill="${WEISS}"${st(5)}/><ellipse cx="0" cy="-8" rx="62" ry="18" fill="${R}"${st(5)}/>` + kreis(-18, -10, 7, WEISS, 3) + kreis(16, -6, 6, WEISS, 3),
    () => flaeche("M-58,10Q-60,-34 -10,-42Q50,-44 58,8Q0,26 -58,10Z") + linie("M-44,0q18,-30 40,-10t38,-8M-34,-18q24,-16 42,2t34,4M-40,10q40,-14 78,-4", 4) + kreis(4, -46, 14, WEISS, 5),
    () => flaeche("M-54,-26Q-50,-66 0,-68Q50,-66 54,-26Z") + eck(-58, -26, 116, 14, R, 5) + flaeche("M-60,-12q15,14 30,0t30,0t30,0t30,0v8H-60Z") + eck(-54, -4, 108, 18, WEISS, 5),
    g => kreis(-34, -14, 27, WEISS, 5) + kreis(34, -14, 27, WEISS, 5) + kreis(0, -34, 28, WEISS, 5) + `<path d="M0,-66q-34,-26 -44,-2q24,16 44,2q34,-26 44,-2q-24,16 -44,2Z" fill="${g ? GRUEN : WEISS}"${st(4.5)}/>`,
    () => vieleck([[-56, 8], [44, -10], [44, -58], [-56, -34]], WEISS, 5) + vieleck([[-56, -34], [44, -58], [20, -70], [-56, -34]], R, 5) + linie("M-56,-12L44,-34", 4) + kreis(24, -76, 9, WEISS, 4),
    () => `<ellipse cx="0" cy="-6" rx="70" ry="24" fill="${WEISS}"${st(5)}/><ellipse cx="0" cy="-9" rx="54" ry="17" fill="${R}"${st(3.5)}/>` + linie("M-54,-9H54M-34,-22L34,4M34,-22L-34,4", 3.5),
    () => vieleck([[-46, 12], [46, 12], [34, -46], [-34, -46]], WEISS, 5) + linie("M-40,-14H40", 4) + flaeche("M-34,-46q-10,-26 14,-26q6,-20 24,-8q26,-6 20,14q14,8 6,20Z")];
  const ORT = [[300, 806], [470, 848], [760, 806], [690, 850], [980, 850], [1010, 800], [1230, 838]], REIHE = [6, 5, 4, 2, 0, 1];
  const grund = blatt0("p40a-r", eck(0, 0, 0, 0) + bord(60, 560, 260, R) + tassen(110, 258, 4) + tellerhoch(420, 258, 4) + fenster(1080, 120, 380, 330) + linie("M0,640H1920M0,664H1920", 4) + eck(700, 150, 230, 250, WEISS, 6) + linie("M730,190h170M730,230h170M730,270h110M730,340h170", 5));
  return gefilmt(268, grund, f => {
    const lesen = 1 - sanft(f, 20, 14), wahl = [[40, 2], [58, 5], [76, 4]], A = { wer: "", bild: "0" + (f < 24 ? "froh" : f < 58 ? "runter" : f < 94 ? "rechts" : f < 128 ? "sorge" : f < 196 ? "rechts" : f < 212 ? "runter" : (f % 26 < 13 ? "zu" : "froh")), x: 600, y: 968, m: 1.16 };
    // Karte: sieben Zeichen, alle angehakt
    const kx = mische(600, 188, sanft(f, 22, 16)), ky = mische(690, 700, sanft(f, 22, 16)), ks = mische(1, 0.62, sanft(f, 22, 16)), karte = `<g transform="translate(${r1(kx)} ${r1(ky)}) scale(${r1(ks * 100) / 100})">${eck(-190, -100, 380, 210, WEISS, 6)}${linie("M0,-100V110", 4)}${[0, 1, 2, 3, 4, 5].map(i => { const x = i < 3 ? -170 : 20, y = -76 + (i % 3) * 62; return kreis(x + 24, y + 18, 19, WEISS, 4) + linie(`M${x + 12},${y + 18}h24M${x + 56},${y + 10}h48M${x + 56},${y + 26}h30`, 4) + eck(x + 116, y + 2, 32, 32, WEISS, 4) + haken(x + 133, y + 18, 30, 7); }).join("")}</g>`;
    // Kellner mit Tablett
    const kommt = anteil(f, 98, 26), weg_ = anteil(f, 200, 30), wx = weg_ > 0 ? mische(1370, 1990, weg_) : mische(1990, 1370, kommt), geht = f >= 98 && (kommt < 1 || weg_ > 0), B = { wer: "b", bild: geht ? "G90ruhig" : f < 190 ? "45ernst" : "45froh", i: gangbild(wx, 156), x: wx, y: 940, m: 1.2, sp: !(weg_ > 0) }, tab = am({ ...B, sp: true }, 128, -262), sum = f > 130 ? 2.4 * Math.sin(f * 0.23) : 0;
    B[weg_ > 0 ? "a" : "b"] = weg_ > 0 ? am(B, 30, -268) : [tab[0] + 6, tab[1] + 18]; B.vb = weg_ > 0 ? undefined : true; const T = weg_ > 0 ? [B.x + 40, tab[1]] : tab;
    // Teller: wer wann geht
    const liegt = [], fliegt = [], stapel = []; let k = 0;
    ORT.forEach(([x, y], i) => {
      const n = REIHE.indexOf(i), ab = 130 + n * 10; if (n < 0) { const z = sanft(f, 212, 16); return liegt.push([y, `<g transform="translate(${r1(mische(x, 640, z))} ${r1(mische(y, 836, z))})">${teller(0, 0, 104)}${GER[i](f >= 214)}</g>`]); }
      const u = sanft(f, ab, 14), ziel = [T[0] + Math.sin(n * 1.9 + f * 0.05) * 2 * n + sum * n * 0.4, T[1] - 20 - n * 50], s = `<g transform="translate(${r1(mische(x, ziel[0], u))} ${r1(mische(y, ziel[1], u) - (n > 3 ? 330 : 90) * Math.sin(Math.PI * u))})">${teller(0, 0, 92)}${GER[i](false)}</g>`;
      if (u <= 0) liegt.push([y, s]); else if (u < 1) fliegt.push(s); else stapel.push([n, s]);
    });
    liegt.sort((a, b) => a[0] - b[0]); stapel.sort((a, b) => a[0] - b[0]);
    // Gabel
    const gz = wahl.reduce((p, [ab, i]) => punkt(p, [ORT[i][0] - (ORT[i][0] > 800 ? ORT[i][0] - 790 : 0) - 6, ORT[i][1] - 96], sanft(f, ab, 12)), [700, 756]), iss = f >= 226 ? 0.5 - 0.5 * Math.cos((f - 226) / 26 * PI2) : 0, ruhe = sanft(f, 118, 12), g0 = punkt(punkt(gz, [742, 766], ruhe), punkt([716, 742], [668, 600], iss), sanft(f, 214, 10));
    A.a = lesen > 0.02 ? punkt(am(A, -78, -150), [420, 700], lesen) : am(A, -78, -160); A.b = lesen > 0.02 ? punkt(g0, [780, 700], lesen) : g0; A.va = A.vb = true; A.ka = -1; A.kb = 1;
    const gw = mische(24, -58, iss), gabel = f > 34 ? `<g transform="translate(${r1(A.b[0])} ${r1(A.b[1])}) rotate(${r1(gw)})">${linie("M0,-44V46M-13,46H13M-13,46V74M0,46V74M13,46V74", 7)}</g>` : "", tisch = platte(752, 884, R);
    return (f >= 98 ? puppe({ ...B, b: weg_ > 0 ? undefined : B.b }) : "") + puppeOhne(A) + tisch + liegt.map(q => q[1]).join("") + (f >= 98 && f < 232 ? `<ellipse cx="${r1(T[0])}" cy="${r1(T[1] - 4)}" rx="118" ry="24" fill="${WEISS}"${st(6)}/>` + stapel.map(q => q[1]).join("") + kreis(T[0], T[1] + 20, 24, WEISS, STRICH) : "") + (lesen <= 0.02 ? karte : "") + gabel + arme(A) + (lesen > 0.02 ? karte + kreis(...A.a, 25, WEISS, STRICH) + kreis(...A.b, 25, WEISS, STRICH) : "") + fliegt.join("");
  }, f => { const u = sanft(f, 206, 40); return [mische(1.2, 1.62, u), mische(810, 640, u), mische(600, 688, u)]; });
})();

/* ---- 345 Deckel sucht Topf ---- */
const p40Deckel = (() => {
  const R = "url(#p40b-r)", PX = 1000, PY = 566, PR = 142;
  // Deckel: Form, Mitte des Randes bei (0, 0)
  const D = [
    () => `<path d="M-92,0Q-80,-44 0,-46Q80,-44 92,0Q0,34 -92,0Z" fill="${WEISS}"${st(6)}/>` + eck(-14, -66, 28, 20, WEISS, 5),
    () => `<path d="M-214,0Q-190,-64 0,-68Q190,-64 214,0Q0,62 -214,0Z" fill="${WEISS}"${st(6)}/>` + eck(-20, -92, 40, 26, WEISS, 5),
    () => vieleck([[-150, 4], [0, -44], [150, 4], [0, 52]], WEISS, 6) + eck(-18, -26, 36, 24, WEISS, 5),
    () => `<path d="M-176,0Q-150,-40 0,-42Q150,-40 176,0Q0,20 -176,0Z" fill="${WEISS}"${st(6)}/>` + linie("M-40,-40v-20h80v20", 8),
    () => vieleck([[-158, 26], [0, -52], [158, 26]], WEISS, 6) + eck(-16, -20, 32, 24, WEISS, 5),
    () => `<path d="M-146,0Q-130,-52 0,-54Q130,-52 146,0L108,16L84,-2L52,24Q0,34 -52,26Q-110,18 -146,0Z" fill="${WEISS}"${st(6)}/>` + kreis(0, -66, 14, WEISS, 5)];
  const grund = blatt0("p40b-r", kacheln(0, 1920, 330, 730, 80) + linie("M0,330H1920", 5) + bord(80, 700, 250, R) + tassen(130, 248, 3) + topfklein(420, 248, 120, 90, R) + tellerhoch(560, 248, 4) + linie("M1060,120H1860", 9) + [1120, 1240, 1360, 1480].map((x, i) => linie(`M${x},120v${50 + i * 8}`, 5) + (i % 2 ? `<ellipse cx="${x}" cy="${206 + i * 8}" rx="26" ry="36" fill="${WEISS}"${st(5)}/>` : eck(x - 24, 170 + i * 8, 48, 66, WEISS, 5) + linie(`M${x - 8},${186 + i * 8}v36m16,-36v36`, 4))).join(""));
  /* Stapel rechts: [x, y, Drehung, Form] */
  const STAPEL = Array.from({ length: 20 }, (_, i) => { const lage = i < 7 ? 0 : i < 12 ? 1 : i < 16 ? 2 : i < 19 ? 3 : 4, n = [7, 5, 4, 3, 1][lage], j = i - [0, 7, 12, 16, 19][lage]; return [1560 + (j - (n - 1) / 2) * 88 + 16 * zufall(i), 800 - lage * 46 + 10 * zufall(i + 40), (zufall(i + 9) - 0.5) * 34, i % 6]; });
  const TAKT = 21, AB = 16;
  return effekt(246, grund, f => {
    const n = Math.floor((f - AB) / TAKT), t = (f - AB) - n * TAKT, probe = f >= AB && n < 6, fertig_ = AB + 6 * TAKT, brett = sanft(f, fertig_ + 26, 16), zu = f >= fertig_ + 42;
    const A = { wer: "c", bild: f < fertig_ ? (f < AB ? "45ruhig" : t < 9 ? "45ernst" : t < 15 ? ["45staunt", "45zweifel", "45muehe"][((n % 3) + 3) % 3] : "45zweifel") : f < fertig_ + 24 ? "45sorge" : zu ? "45froh" : "45ernst", x: 740, y: 960, m: 1.14 };
    const seufz = f >= fertig_ && f < fertig_ + 24 ? 10 * Math.sin(Math.PI * (f - fertig_) / 24) : 0; A.y += seufz;
    let flug = "", tiefer = false, hand_ = am(A, 78, -176), sitz = "";
    const s = { 0: [-10, 18, 24, 0.62], 1: [0, -4, 0, 0.92], 2: [0, -10, 0, 1], 3: [10, -14, -11, 1], 4: [0, -14, 0, 1], 5: [0, -6, 6, 1] };
    if (probe) {
      const [dx, dy, dw] = s[n], g = D[n], ort = [PX + dx, PY + dy], ein = sanft(t, 0, 9), raus = anteil(t, 14, 7), wackel = t > 9 && t < 14 ? 5 * Math.sin((t - 9) * 2.6) : 0;
      if (raus <= 0) { const p = [mische(800, ort[0], ein * ein), mische(980, ort[1], ein) - 60 * Math.sin(Math.PI * ein)], w = mische(-14, dw, ein) + wackel; sitz = `<g transform="translate(${p.map(r1).join(" ")}) rotate(${r1(w)})">${g()}</g>`; hand_ = [p[0] - [70, 176, 118, 150, 124, 120][n], p[1] - 8]; tiefer = p[1] > 700; }
      else { const z = STAPEL[14 + n], u = raus; flug = `<g transform="translate(${r1(mische(ort[0], z[0], u))} ${r1(mische(ort[1], z[1], u) - 4 * 150 * u * (1 - u))}) rotate(${r1(mische(dw, 360 + z[2], u))}) scale(${r1(100 * mische(1, 0.62, u)) / 100})">${g()}</g>`; hand_ = [mische(ort[0] - 90, 850, u), mische(ort[1] - 20, 600, u)]; }
      if (hand_[0] > 880) hand_[0] = 880;
    }
    if (f >= fertig_) { hand_ = am(A, 78, -176); const p = [mische(800, PX, brett * brett), mische(980, PY - 6, brett) - 70 * Math.sin(Math.PI * brett)]; tiefer = p[1] > 700; if (brett > 0) { sitz = `<g transform="translate(${p.map(r1).join(" ")}) rotate(${r1(mische(-28, 0, brett))})">${vieleck([[-186, 20], [-150, -34], [186, -34], [150, 20]], zu ? GRUEN : WEISS, 6)}${vieleck([[-186, 20], [150, 20], [150, 38], [-186, 38]], WEISS, 5)}${`<ellipse cx="128" cy="-20" rx="15" ry="7" fill="${WEISS}"${st(4)}/>`}</g>`; hand_ = punkt([Math.min(p[0] - 170, 860), p[1] + 6], am(A, 78, -176), sanft(f, fertig_ + 48, 12)); } }
    A.b = reich(A, 1, hand_, 1.12); A.a = am(A, -64, -140); A.vb = !tiefer;
    const da = 14 + Math.max(0, Math.min(6, f < AB ? 0 : n)), st_ = STAPEL.slice(0, da).map(([x, y, w, k]) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(.62)">${D[k]()}</g>`).join("");
    const topfh = `<path d="M${PX - PR},${PY}V760Q${PX - PR},790 ${PX},792Q${PX + PR},790 ${PX + PR},760V${PY}Z" fill="${WEISS}"${st(6)}/><path d="M${PX + 74},${PY + 26}V782Q${PX + PR - 4},776 ${PX + PR - 4},760V${PY}Z" fill="${R}"/>` + linie(`M${PX - PR},640h-34v34h34M${PX + PR},640h34v34h-34`, 9), rand = `<ellipse cx="${PX}" cy="${PY}" rx="${PR}" ry="36" fill="${R}"${st(6)}/>`, vorn = `<path d="M${PX - PR},${PY}A${PR},36 0 0 0 ${PX + PR},${PY}" fill="none"${st(6)}/>`;
    const tief = probe && n === 0 && t > 5 && t < 14, klemm = probe && t > 8 && t < 14 ? funken(PX, PY - 20, 214, 246, 0.56, 0.94, 5, 6) : "";
    const herd = eck(PX - 200, 792, 400, 26, WEISS, 6) + [0, 1, 2].map(i => kreis(PX - 90 + i * 90, 1000, 24, WEISS, 5)).join("");
    return puppeOhne(A) + (tiefer ? sitz : "") + platte(736, 850, R) + st_ + herd + rand + dampf(PX, PY - 14, f, { n: 3, breit: 80, hoch: 200, staerke: zu ? 0 : 1 }) + (tief ? sitz + topfh + vorn : topfh + (tiefer ? "" : sitz)) + arme(A) + klemm + flug + (zu && f < fertig_ + 54 ? funken(PX, PY - 40, 200, 236, 0.56, 0.94, 7, 7) : "");
  });
})();

/* ---- 375 Torte aus Pappe ---- */
const p40Torte = (() => {
  const R = "url(#p40c-r)", CX = 930, U = 800;
  const guss = (x0, x1, y, n) => { const b = (x1 - x0) / n; let d = `M${x0},${y}H${x1}`; for (let i = n; i > 0; i--) d += `q${-b * 0.08},${i % 2 ? 52 : 34} ${-b / 2},${i % 2 ? 52 : 34}t${-b / 2},${i % 2 ? -52 : -34}`; return `<path d="${d}Z" fill="${WEISS}"${st(5)}/>`; };
  const vorn = [[-270, 270, -170, 0], [-190, 190, -320, -170], [-112, 112, -450, -320]].map(([a, b, y0, y1], i) => eck(a, y0, b - a, y1 - y0, WEISS, 6) + `<rect x="${b - 40}" y="${y0 + 3}" width="37" height="${y1 - y0 - 6}" fill="${R}"/>` + guss(a, b, y0, 10 - i * 2) + Array.from({ length: 5 - i }, (_, j) => kreis(a + (b - a) * (j + 0.5) / (5 - i), y1 - 34, 11, WEISS, 4)).join("")).join("") + [-60, 0, 60].map(x => eck(x - 7, -506, 14, 56, WEISS, 4.5) + `<path d="M${x},-540q-14,20 0,28q14,-8 0,-28Z" fill="${WEISS}"${st(4)}/>`).join("");
  const umriss = "M-270,0V-170H-190V-320H-112V-450H-67V-506H-53V-450H-7V-506H7V-450H53V-506H67V-450H112V-320H190V-170H270V0Z";
  const hinten = `<path d="${umriss}" fill="${PAPIER}"${st(6)}/>` + linie("M-240,-24L180,-300M240,-24L-180,-300", 26) + linie("M-240,-24L180,-300M240,-24L-180,-300", 15).replaceAll(INK, WEISS) + linie(Array.from({ length: 12 }, (_, i) => `M${-242 + i * 44},-8v-14`).join(""), 4) + eck(-70, -400, 140, 34, GRUEN, 5) + linie("M-50,-392l12,18m14,-18l12,18m14,-18l12,18m14,-18l12,18", 3.5);
  const grund = blatt0("p40c-r", wimpelreihe(-20, 60, 960, 60, 70, 11) + wimpelreihe(960, 60, 1940, 60, 70, 11) + fenster(120, 220, 330, 300) + bord(1440, 1860, 300, R) + tassen(1480, 298, 3) + tellerhoch(1710, 298, 4) + linie("M0,640H1920M0,664H1920", 4));
  function wimpelreihe(x0, y0, x1, y1, d, n) { const P = u => [mische(x0, x1, u), mische(y0, y1, u) + 4 * d * u * (1 - u)]; return linie(weich(Array.from({ length: 13 }, (_, i) => P(i / 12)), false), 4) + Array.from({ length: n }, (_, i) => { const a = P((i + 0.18) / n), b = P((i + 0.82) / n); return vieleck([a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 50]], WEISS, 4); }).join(""); }
  return effekt(250, grund, f => {
    // Das Messer schlägt dreimal auf die unterste Stufe und bleibt stecken, dann dreht die Hand die Torte um
    const T = [62, 86, 104], KX = 236, los = sanft(f, 124, 10), greif = sanft(f, 134, 12), dreht = sanft(f, 150, 34);
    const tock = T.reduce((v, q) => v + (f >= q ? Math.sin((f - q) * 1.5) * Math.exp(-(f - q) / 3.5) : 0), 0), heb = f < 62 ? 150 * (1 - Math.pow(anteil(f, 54, 8), 2)) * (f < 30 ? 1 : 1 + 0.14 * sanft(f, 38, 14)) : f < 86 ? 96 * Math.sin(Math.PI * Math.min(1, anteil(f, 70, 16) ** 0.8)) : 110 * Math.sin(Math.PI * Math.min(1, anteil(f, 90, 14) ** 0.8));
    const c = Math.cos(Math.PI * dreht), sx = Math.sign(c || 1) * Math.max(Math.abs(c), 0.045), wank = tock * 1.4 + (f > 184 ? 3 * Math.sin((f - 184) * 0.5) * Math.exp(-(f - 184) / 10) : 0), tief = f >= 104 ? 16 : 0;
    const M = (x, y) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(-3)">${vieleck([[-196, 14], [-36, 14], [-36, -16], [-176, -16]], WEISS, 5)}${eck(-38, -19, 84, 34, R, 5)}</g>`;
    const hx = CX + KX + 150, hy = U - 186 - heb + tief, stich = f >= 104, messer = stich ? `<g transform="translate(${CX} ${U}) rotate(${r1(wank)}) scale(${r1(sx * 1000) / 1000} 1)">${M(KX + 150, -170)}</g>` : M(hx, hy);
    const torte = Math.abs(sx) < 0.06 ? eck(CX - 13, U - 500, 26, 500, WEISS, 6) + linie(Array.from({ length: 16 }, (_, i) => `M${CX - 13},${U - 480 + i * 30}l26,14`).join(""), 3.5) : `<g transform="translate(${CX} ${U}) rotate(${r1(wank)}) scale(${r1(sx * 1000) / 1000} 1)">${sx > 0 ? vorn : hinten}</g>`;
    const A = { bild: "45" + (f < 54 ? "froh" : f < 62 ? "ernst" : f < 86 ? "staunt" : f < 124 ? "muehe" : f < 164 ? "ernst" : f < 196 ? "staunt" : "zweifel"), x: 1500, y: 950, m: 1.3, sp: true, dreh: f < 124 ? -4 * sanft(f, 50, 10) : 0 };
    const kante = [CX + Math.max(270 * Math.abs(c), 150 * (1 - sanft(f, 176, 10))) + 8, U - 96], ruh = am(A, 74, -140); A.vb = true; A.a = am(A, -62, -136);
    A.b = f < 124 ? [hx + 6, hy + (stich ? tock * 3 : 0)] : punkt(punkt([hx + 6, U - 170], kante, greif), ruh, sanft(f, 170, 14)); A.x -= 90 * (greif - sanft(f, 170, 16)); A.b = reich(A, 1, A.b, 1.12);
    const B = { wer: "b", bild: f < 62 ? "0froh" : f < 88 ? "0rechts" : f < 160 ? "0sorge" : f < 200 ? "0staunt" : "0sorge", x: 400, y: 950, m: 1.3 }, stolz = 1 - sanft(f, 62, 14), kratz = sanft(f, 204, 14);
    B.b = punkt(am(B, 84, -150), am(B, 146, -300), stolz); B.a = punkt(punkt(am(B, -84, -150), am(B, -146, -300), stolz), am(B, -98, -398), kratz); if (kratz > 0) { B.va = false; B.ka = -1; }
    const funk = T.map(q => f >= q && f < q + 6 ? funken(CX + KX, U - 196, 52 + (f - q) * 4, 86 + (f - q) * 7, 0.56, 0.94, 5, 7) : "").join("");
    const fuss = `<ellipse cx="${CX}" cy="${U + 4}" rx="316" ry="40" fill="${WEISS}"${st(6)}/><path d="M${CX - 70},${U + 40}L${CX - 110},${U + 66}H${CX + 110}L${CX + 70},${U + 40}Z" fill="${WEISS}"${st(5)}/>`;
    return puppeOhne(B) + puppeOhne(A) + platte(752, 878, R) + fuss + (sx > 0 ? torte + messer : messer + torte) + arme(B) + arme(A) + funk;
  });
})();

/* ---- 451 Glas halb voll ---- */
const p40Glas = (() => {
  const R = "url(#p40d-r)", GX = 960, GY = 832, S = 0.86, FORM = [[-74, -14], [74, -14], [96, -236], [-96, -236]], GANZ = inhalt(FORM);
  /* Glas mit waagerechtem Spiegel, auch wenn es kippt */
  const glas = ([x, y], w, voll, s = S) => {
    const a = w * Math.PI / 180, F = FORM.map(([px, py]) => [x + s * (px * Math.cos(a) - py * Math.sin(a)), y + s * (px * Math.sin(a) + py * Math.cos(a))]); let o = Math.min(...F.map(p => p[1])), u = Math.max(...F.map(p => p[1]));
    for (let i = 0; i < 18; i++) { const h = (o + u) / 2; inhalt(unter(F, h)) > voll * GANZ * s * s ? o = h : u = h; }
    const nass = voll > 0.012 ? vieleck(unter(F, o), GRUEN, 5) : "";
    return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${s})"><path d="M-96,-236L-74,0H74L96,-236" fill="${WEISS}"${st(6)}/></g>${nass}<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${s})"><path d="M-96,-236L-74,0H74L96,-236M-74,-14H74M68,-214L58,-124" fill="none"${st(6)}/><ellipse cx="0" cy="-236" rx="96" ry="14" fill="none"${st(6)}/></g>`;
  };
  const klein = unten => `${linie("M-34,-46L-26,44H26L34,-46", 6)}<path d="${unten ? "M-30,0L-26,42H26L30,0Z" : "M-34,-44L-30,0H30L34,-44Z"}" fill="${R}"${st(4)}/>${unten ? linie("M64,34V-30m-18,20l18,-20l18,20", 7) : linie("M64,-40V24m-18,-20l18,20l18,-20", 7)}`;
  const grund = blatt0("p40d-r", fenster(790, 60, 340, 320) + bord(250, 640, 330, R) + tassen(290, 328, 3) + tellerhoch(520, 328, 3) + bord(1290, 1680, 330, R) + topfklein(1400, 328, 120, 84, R) + tassen(1510, 328, 2) + linie("M0,640H1920M0,664H1920", 4));
  return gefilmt(262, grund, f => {
    const T = 26, streit = f >= 8 && f < 112, dran = streit ? Math.floor((f - 8) / T) % 2 : -1, puls = streit ? Math.sin(((f - 8) % T) / T * Math.PI) : 0, kommt = anteil(f, 92, 30), geht = anteil(f, 216, 32);
    const miene = j => "45" + (dran === j ? "sagt" : f < 142 ? "ernst" : f < 236 ? "staunt" : "runter");
    const l = { bild: miene(0), x: 590, y: 956, m: 1.14, dreh: dran === 0 ? 4 * puls : 0 }, r = { wer: "a", bild: miene(1), x: 1350, y: 956, m: 1.14, sp: true, dreh: dran === 1 ? -4 * puls : 0 };
    [l, r].forEach((P, j) => { const u = f < 112 ? sanft(f, 6, 10) * (dran === j ? 1 : 0.45) : 0.45 * (1 - sanft(f, 112, 14)); P.b = punkt(am(P, 78, -148), am(P, 148, -226 - 16 * puls * (dran === j)), u); P.vb = true; P.a = am(P, -66, -136); });
    // Die dritte Person kommt hinter dem Tisch vorbei, trinkt aus und geht weiter
    const lauf = f >= 92 && (kommt < 1 || geht > 0), mx = geht > 0 ? mische(1086, -160, geht) : mische(2060, 1086, kommt), m = { wer: "b", bild: lauf ? "G90ruhig" : f < 146 ? "90ernst" : f < 192 ? "90zu" : "90froh", i: gangbild(mx, 150), x: mx, y: 920, m: 1.22, sp: true };
    const nimm = sanft(f, 122, 10), heb = sanft(f, 134, 16) - sanft(f, 192, 14), los = sanft(f, 206, 9), voll = 0.5 * (1 - anteil(f, 152, 34)), w = heb < 1 ? 48 * heb + (f > 180 ? 52 * heb : 0) : mische(48, 100, sanft(f, 150, 36)), a = w * Math.PI / 180, mund = am({ ...m, bild: "90zu" }, 62, -346);
    const an = [mund[0] - S * (96 * Math.cos(a) + 236 * Math.sin(a)), mund[1] - S * (96 * Math.sin(a) - 236 * Math.cos(a))], g = punkt([GX, GY], an, heb), L = (px, py) => [g[0] + S * (Math.cos(a) * px - Math.sin(a) * py), g[1] + S * (Math.sin(a) * px + Math.cos(a) * py)];
    const G = glas(g, w, voll), H = L(84, -122); if (!lauf && f >= 92) { m.a = reich(m, 0, punkt(am(m, 14, -120), H, nimm - los), 1.1); m.b = am(m, 14, -116); m.va = true; m.ka = 1; }
    const bl = streit ? (dran === 0 ? blase(600, 290, 220, 160, 610, 432, `<g transform="translate(576 292)">${klein(true)}</g>`) : blase(1310, 290, 220, 160, 1300, 432, `<g transform="translate(1286 292)">${klein(false)}</g>`)) : "";
    const da = f >= 92;
    return (da && lauf ? puppe(m) : "") + puppeOhne(l) + puppeOhne(r) + (da && !lauf ? puppeOhne(m) : "") + platte(752, 878, R) + arme(l) + arme(r) + G + (da && !lauf ? arme(m) : "") + bl;
  }, () => [1.2, 960, 600]);
})();

/* ---- 346 Socken an der Leine ---- */
const p40Socken = (() => {
  const R = "url(#p40e-r)", FORM = "M-46,0H46V146Q48,168 76,186L112,210Q138,232 120,258Q104,276 74,268L-18,226Q-46,210 -46,176Z";
  const band = (y, h, f = INK) => `<rect x="-46" y="${y}" width="92" height="${h}" fill="${f}"${st(4)}/>`, ferse = `<path d="M-46,150Q-10,160 -4,232L-18,226Q-46,210 -46,176Z" fill="${R}"${st(4)}/>`, spitze = `<path d="M92,196L112,210Q138,232 120,258Q104,276 74,268Q70,226 92,196Z" fill="${R}"${st(4)}/>`;
  // je Paar zwei Fassungen, die fast gleich sind
  const MUSTER = { A: band(44, 16) + band(82, 16), a: band(44, 16) + band(82, 16) + band(120, 12, WEISS), B: ferse + spitze, b: ferse + spitze + band(14, 14, R), C: [[-16, 60], [18, 92], [-16, 124]].map(([x, y]) => kreis(x, y, 11, WEISS, 5)).join("") + ferse, c: [[16, 60], [-18, 92], [16, 124]].map(([x, y]) => kreis(x, y, 11, WEISS, 5)).join("") + ferse, D: linie("M-46,62l23,24l23,-24l23,24l23,-24M-46,96l23,24l23,-24l23,24l23,-24", 7) };
  const FOLGE = ["ACbDaBc", "AaCbDBc", "AaBbCDc", "AaBbCcD"], SPRINGT = ["a", "B", "c"], AB = [44, 84, 124];
  const paar = (p, q) => p !== q && p.toLowerCase() === q.toLowerCase(), orte = s => { let x = 0; const o = {}; [...s].forEach((k, i) => { if (i) x += paar(s[i - 1], k) ? 146 : 208; o[k] = x; }); for (const k in o) o[k] += 1126 - x / 2; return o; }, ORTE = FOLGE.map(orte);
  const leine = x => 176 + 46 * (1 - ((x - 960) / 860) ** 2);
  const grund = blatt0("p40e-r", linie("M0,700C300,664 600,664 900,694S1500,720 1920,676", 5) + [[120, 780], [700, 760], [1180, 806], [1500, 760], [1800, 830], [420, 840], [930, 850]].map(([x, y]) => linie(`M${x},${y}l-8,-22M${x + 9},${y}v-28M${x + 18},${y}l8,-20`, 4)).join("") + [84, 1846].map(x => eck(x - 11, 150, 22, 660, WEISS, 5) + eck(x - 56, 150, 112, 18, WEISS, 5)).join(""));
  const korb = vieleck([[326, 742], [530, 742], [506, 868], [350, 868]], WEISS, 6) + linie("M332,776H524M340,808H516M346,840H510M378,742l6,126M428,742v126M478,742l-6,126", 3.5) + eck(316, 728, 224, 22, WEISS, 5);
  return effekt(252, grund, f => {
    const wind = 2.6 * Math.sin(f * 0.085), allein = f >= 160, socke = k => {
      let x = ORTE[0][k], hoch = 0, kipp = 0, stauch = 1;
      AB.forEach((ab, i) => { const spr = SPRINGT[i] === k, u = spr ? anteil(f, ab, 20) : sanft(f, ab + 2, 18); x += (ORTE[i + 1][k] - ORTE[i][k]) * (spr ? sanft(f, ab, 20) : u); if (spr) { hoch += sprung(f, ab, 20, 120); kipp += 10 * Math.sin(Math.PI * 2 * u); } if (f >= ab + 20 && k.toLowerCase() === SPRINGT[i].toLowerCase()) { const t = f - ab - 20; kipp += (k === FOLGE[3][i * 2] ? -9 : 9) * Math.sin(t * 0.75) * Math.exp(-t / 9); } });
      if (k === "D" && allein) { const t = f - 160; kipp += t < 60 ? 13 * Math.sin(t * 0.21) * Math.min(1, t / 8) : 13 * Math.sin(60 * 0.21) * Math.exp(-(t - 60) / 10); }
      const vor = SPRINGT.includes(k) && AB.some((ab, i) => SPRINGT[i] === k && f >= ab && f < ab + 20), y = leine(x) - hoch, w = wind * (1 + 0.3 * Math.sin(ORTE[0][k])) + kipp;
      return [vor ? 1 : 0, `<g transform="translate(${r1(x)} ${r1(y + 8)}) rotate(${r1(w)}) scale(1.2)">${flaeche(FORM, k === "D" && allein ? GRUEN : WEISS, 6)}${MUSTER[k]}${eck(-46, 0, 92, 20, WEISS, 5)}</g>${[-34, 34].map(d => eck(x + d - 7, y - 20, 14, 48, WEISS, 4)).join("")}`];
    };
    const alle = Object.keys(MUSTER).map(socke).sort((p, q) => p[0] - q[0]).map(q => q[1]).join("");
    let d = `M84,176`; for (let x = 160; x <= 1830; x += 60) d += `L${x},${r1(leine(x))}`; d += "L1846,176";
    const klatsch = AB.map((ab, i) => { const t = f - ab - 20, k = FOLGE[3][i * 2], x = (ORTE[i + 1][k] + ORTE[i + 1][FOLGE[3][i * 2 + 1]]) / 2; return t >= 0 && t < 7 ? funken(x, leine(x) + 40, 86 + t * 4, 116 + t * 7, 0.62, 0.88, 4, 7) : ""; }).join("");
    const freu = AB.some(ab => f >= ab + 18 && f < ab + 36), P = { wer: "c", bild: "45" + (f < 44 ? "ruhig" : allein ? (f < 176 ? "staunt" : "zweifel") : freu ? "froh" : "staunt"), x: 232, y: 872, m: 1.28 }, such = sanft(f, 176, 14), hoch = Math.max(...AB.map(ab => Math.sin(Math.PI * anteil(f, ab + 16, 22))));
    P.b = punkt(punkt(am(P, 62, -122), am(P, 128, -270), Math.max(0, hoch)), am(P, 88, -290), such); P.vb = hoch > 0.05 || such > 0.05 ? true : undefined; if (such > 0) P.kb = 1;
    return linie(d, 6) + alle + klatsch + puppe(P) + korb;
  });
})();

/* ---- 347 Kühlschrank der Daten ---- */
const p40Kuehl = (() => {
  const R = "url(#p40f-r)", X0 = 820, X1 = 1370, Y0 = 118, Y1 = 830, B = X1 - X0;
  const ordner = (x, y, b, h, n = 2) => eck(x, y - h, b, h, WEISS, 5) + eck(x + 8, y - h + 18, b - 16, 30, WEISS, 4) + kreis(x + b / 2, y - 28, 8, WEISS, 4) + linie(Array.from({ length: n }, (_, i) => `M${x + 14},${y - h + 28 + i * 9}H${x + b - 14}`).join(""), 3);
  const fass = (x, y, b, h) => `<path d="M${x - b / 2},${y - h}V${y - 8}Q${x},${y + 14} ${x + b / 2},${y - 8}V${y - h}" fill="${WEISS}"${st(5)}/><ellipse cx="${x}" cy="${y - h}" rx="${b / 2}" ry="13" fill="${WEISS}"${st(5)}/>` + linie([1, 2].map(i => `M${x - b / 2},${y - h + h * i / 3}Q${x},${y - h + h * i / 3 + 20} ${x + b / 2},${y - h + h * i / 3}`).join(""), 4);
  const dose = (x, y, b, h) => eck(x - b / 2, y - h, b, h, WEISS, 5) + eck(x - b / 2 - 6, y - h - 14, b + 12, 16, WEISS, 5) + linie([0.3, 0.55, 0.42].map((v, i) => `M${x - b * 0.26 + i * b * 0.26},${y - 14}v${-h * v}`).join(""), 13);
  const FACH = [292, 470, 648, 816];
  const innen = eck(X0, Y0, B, Y1 - Y0, WEISS, 7) + `<rect x="${X0 + 40}" y="${Y0 + 36}" width="${B - 80}" height="${Y1 - Y0 - 60}" fill="${R}"/>` + linie(`M${X0},${Y0}l40,36M${X1},${Y0}l-40,36M${X0 + 40},${Y0 + 36}H${X1 - 40}V${Y1 - 24}H${X0 + 40}Z`, 4) + kreis(X1 - 90, Y0 + 62, 15, WEISS, 5) + FACH.slice(0, 3).map(y => eck(X0 + 14, y, B - 28, 14, WEISS, 5)).join("") + ordner(X0 + 52, 292, 56, 108) + ordner(X0 + 112, 292, 56, 108) + ordner(X0 + 172, 292, 50, 94) + dose(X0 + 312, 292, 96, 74) + dose(X0 + 436, 292, 80, 54) + fass(X0 + 112, 466, 116, 96) + ordner(X0 + 340, 470, 58, 116) + ordner(X0 + 402, 470, 58, 116) + ordner(X0 + 464, 470, 46, 100) + eck(X0 + 14, 678, B - 28, 146, WEISS, 5) + linie(`M${X0 + B / 2 - 60},730h120`, 9);
  const grund = blatt0("p40f-r", zimmer(724) + bord(70, 440, 300, R) + tassen(110, 298, 3) + topfklein(370, 298, 90, 66, R) + eck(80, 420, 350, 14, WEISS, 5) + [120, 200, 280, 360].map((x, i) => linie(`M${x},434v${34 + i * 6}`, 5) + (i % 2 ? `<ellipse cx="${x}" cy="${494 + i * 6}" rx="22" ry="30" fill="${WEISS}"${st(5)}/>` : eck(x - 20, 468 + i * 6, 40, 56, WEISS, 5))).join("") + eck(X0 - 14, Y0 - 16, B + 28, Y1 - Y0 + 36, WEISS, 7) + eck(X0 + 20, Y1 + 20, 50, 22, WEISS, 5) + eck(X1 - 70, Y1 + 20, 50, 22, WEISS, 5) + innen);
  // Pelz: gezackter Rand, der atmet
  const pelz = (x, y, a, b, f, fill = GRUEN) => { let d = ""; for (let i = 0; i < 44; i++) { const w = PI2 * i / 44, k = 1 + (i % 2 ? 0.13 : -0.03) + 0.035 * Math.sin(f * 0.4 + i * 1.9); d += (i ? "L" : "M") + r1(x + a * k * Math.cos(w)) + "," + r1(y + b * k * Math.sin(w)); } return `<path d="${d}Z" fill="${fill}"${st(6)}/>`; };
  const augen = (x, y, g, auf, dx) => [-1, 1].map(s => auf < 0.12 ? linie(`M${r1(x + s * g * 1.25 - g * 0.8)},${r1(y)}h${r1(g * 1.6)}`, 6) : `<ellipse cx="${r1(x + s * g * 1.25)}" cy="${r1(y)}" rx="${g}" ry="${r1(g * auf)}" fill="${WEISS}"${st(5)}/>` + `<circle cx="${r1(x + s * g * 1.25 + dx * g * 0.45)}" cy="${r1(y)}" r="${r1(g * 0.42 * Math.min(1, auf * 1.4))}" fill="${INK}"/>`).join("");
  return gefilmt(256, grund, f => {
    const auf = sanft(f, 22, 24), zu = Math.pow(anteil(f, 166, 9), 1.6), stoss = [196, 212, 232].map((q, i) => f >= q ? Math.sin((f - q) * 1.1) * Math.exp(-(f - q) / 3) * [1, 1, 0.7][i] : 0).reduce((a, b) => a + b, 0), win = 104 * (auf - (f >= 166 ? zu : 0)) + (f >= 175 ? Math.max(0, stoss) * 5 : 0), a = win * Math.PI / 180;
    const c = Math.cos(a), s = Math.sin(a), V = (u, v) => { const k = 1 + 0.2 * s * u, x = X1 - B * u * c * (1 + 0.1 * s * u), m = 470; return [x, m + (mische(Y0, Y1, v) - m) * k]; };
    const aussen = c > 0, tuer = vieleck([V(0, 0), V(1, 0), V(1, 1), V(0, 1)], WEISS, 7) + (aussen ? linie(`M${V(0, 0.3).map(r1)}L${V(1, 0.3).map(r1)}`, 5) + vieleck([V(0.93, 0.36), V(0.86, 0.36), V(0.86, 0.58), V(0.93, 0.58)], WEISS, 6) + vieleck([V(0.93, 0.12), V(0.86, 0.12), V(0.86, 0.25), V(0.93, 0.25)], WEISS, 6) + vieleck([V(0.6, 0.38), V(0.3, 0.38), V(0.3, 0.6), V(0.6, 0.6)], WEISS, 4) + linie([0.43, 0.48, 0.53].map(v => `M${V(0.55, v).map(r1)}L${V(0.35, v).map(r1)}`).join(""), 4) : [0.2, 0.48, 0.76].map(v => vieleck([V(0.1, v), V(0.92, v), V(0.92, v + 0.08), V(0.1, v + 0.08)], WEISS, 5)).join(""));
    // Hinten im dritten Fach: erst Augen, dann der ganze Bestand
    const da = sanft(f, 74, 8), kommt = sanft(f, 118, 26), blinzel = [92, 100, 146].some(q => f >= q && f < q + 4) ? 0.05 : 1, zitt = f >= 104 && f < 122 ? 3 * Math.sin(f * 2.3) : 0, mx = X0 + 236 + 6 * Math.sin(f * 0.2) * kommt, my = 604 - 26 * kommt, ding = pelz(mx, my, mische(64, 148, kommt), mische(46, 94, kommt), f, kommt > 0 ? GRUEN : WEISS) + augen(mx, my - 6, mische(15, 30, kommt), da * blinzel, f < 104 ? -0.4 : -0.9);
    const fall_ = anteil(f, 124, 15), glas = f < 124 ? dose(X0 + 124 + zitt, 648, 88, 82) : f < 139 ? `<g transform="translate(${r1(mische(X0 + 124, X0 + 40, fall_))} ${r1(mische(648, 868, fall_ * fall_) - 60 * Math.sin(Math.PI * fall_))}) rotate(${r1(-100 * fall_)})">${dose(0, 0, 88, 82)}</g>` : `<g transform="translate(${X0 + 40} 878) rotate(-90)">${dose(0, 40, 88, 82)}</g>`, akten = `<g transform="translate(${r1(zitt * -1 + 70 * kommt)} 0) rotate(${r1(9 * kommt)} ${X0 + 330} 648)">${ordner(X0 + 288, 648, 56, 112)}${ordner(X0 + 348, 648, 56, 112)}</g>`;
    const nass = f >= 139 && f < 146 ? funken(X0 + 40, 872, 60, 96, 0.55, 0.95, 5, 7) : "";
    // Figur: öffnet, sieht hinein, erschrickt, wirft die Tür zu und stemmt sich dagegen
    const vorne = sanft(f, 156, 9) - sanft(f, 166, 9), lehnt = f >= 184, P = { wer: "b", bild: lehnt ? "L0" + (f < 232 ? "sorge" : "links") : "L45" + (f < 46 ? "ruhig" : f < 84 ? "ernst" : f < 122 ? "zweifel" : f < 166 ? "staunt" : f < 176 ? "muehe" : "sorge"), x: lehnt ? 1070 : 640 + 465 * vorne + (f >= 175 ? 260 * sanft(f, 175, 9) : 0) - 24 * (sanft(f, 126, 8) - sanft(f, 156, 8)), y: 872, m: 1.32, dreh: lehnt ? 0 : -7 * (sanft(f, 126, 8) - sanft(f, 156, 8)) };
    const hopp = Math.max(sprung(f, 156, 10, 26), sprung(f, 166, 10, 20), sprung(f, 175, 9, 18)); P.hoch = hopp + (lehnt ? 0 : 0); if (lehnt) { P.x += -4 * Math.max(0, stoss); P.y -= 0; P.hoch = 14 * Math.max(0, stoss); }
    P.fa = [P.x - (lehnt ? 40 : 34), 872 - hopp]; P.fb = [P.x + (lehnt ? 40 : 26), 868 - hopp];
    const griff = V(0.9, 0.47); P.vb = true;
    if (f < 32) P.b = punkt(am(P, 62, -122), griff, sanft(f, 8, 12)); else if (f < 156) P.b = punkt(punkt(V(0.9, 0.47), am(P, 62, -122), sanft(f, 32, 12)), am(P, 96, -300), sanft(f, 126, 7)); else if (f < 175) P.b = punkt(am(P, 96, -300), V(1, 0.47), sanft(f, 156, 8)); else if (!lehnt) P.b = punkt(V(0.9, 0.47), am(P, 110, -230), sanft(f, 175, 8));
    if (lehnt) { P.a = am(P, -128, -210); P.b = am(P, 128, -210); P.va = P.vb = true; } else P.b = reich(P, 1, P.b, 1.1);
    if (f >= 126 && f < 156) P.a = punkt(am(P, -66, -104), am(P, -96, -250), sanft(f, 126, 7));
    const buesch = f >= 174 ? `<g transform="translate(${r1(X0 - 10)} 560)">${pelz(-14 + 4 * Math.sin(f * 0.5), 0, 40 + 8 * Math.max(0, stoss), 34, f)}</g>` : "", knall = f >= 175 && f < 182 ? funken(X0 - 10, 230, 40, 84, 0.36, 0.64, 5, 8) : [196, 212, 232].some(q => f >= q && f < q + 5) ? funken(1070, 250, 60, 92, 0.6, 0.9, 4, 7) : "";
    const drin = win > 1 ? (da > 0 ? ding : "") + akten + (f < 124 ? glas : "") + eck(X0 + 14, 648, B - 28, 14, WEISS, 5) : "";
    return drin + buesch + (f >= 124 ? "" : "") + (win > 0 || f >= 0 ? tuer : "") + (f >= 124 ? glas : "") + nass + puppe(P) + knall;
  }, f => { const u = sanft(f, 58, 18) - sanft(f, 116, 22); return [mische(1, 1.5, u), 960, mische(540, 560, u)]; });
})();

/* ---- 446 Öffner in der Kiste ---- */
const p40Oeffner = (() => {
  const R = "url(#p40g-r)", X0 = 800, X1 = 1470, Y0 = 392, Y1 = 846;
  // Brecheisen: Mitte bei (0, 0), Klaue rechts oben
  const eisen = f => `<path d="M-176,-13H128Q160,-13 160,-42V-62H190V-34Q188,15 134,15H-176L-204,8V-6Z" fill="${f}"${st(6)}/>` + linie("M175,-62v18", 5);
  const nagel = (x, y) => kreis(x, y, 7, WEISS, 4), LATTEN = [[432, 500], [556, 602], [732, 778]];
  const zeichen = (x, y) => eck(x - 104, y - 46, 208, 92, WEISS, 5) + `<g transform="translate(${x - 38} ${y + 6}) scale(.26)"><path d="M-176,-13H128Q160,-13 160,-42V-62H190V-34Q188,15 134,15H-176L-204,8V-6Z" fill="${INK}"/></g>` + linie(`M${x + 24},${y}h22m-10,-10l10,10l-10,10`, 5) + linie(`M${x + 58},${y + 26}v-34h34v34ZM${x + 54},${y - 14}l38,-14`, 5);
  const grund = blatt0("p40g-r", zimmer(724) + bord(90, 470, 270, R) + topfklein(200, 268, 120, 86, R) + tassen(310, 268, 2) + fenster(1550, 130, 280, 330) + eck(X0, Y0 + 20, X1 - X0, Y1 - Y0 - 20, WEISS, 6) + `<rect x="${X0 + 6}" y="${Y0 + 24}" width="${X1 - X0 - 12}" height="${Y1 - Y0 - 30}" fill="${R}"/>`);
  return effekt(246, grund, f => {
    const T = [40, 58, 74], zug = T.map(q => Math.sin(Math.PI * anteil(f, q, 13))).reduce((a, b) => a + b, 0), RUCK = [170, 188, 206, 230], ruck = RUCK.map((q, i) => f >= q ? Math.sin((f - q) * 1.3) * Math.exp(-(f - q) / 3.2) * (i === 3 ? 0.6 : 1) : 0).reduce((a, b) => a + b, 0);
    const wackel = zug > 0 ? 1.2 * zug * Math.sin(f * 1.9) : ruck * 0.9, liest = f >= 94 && f < 122, sieht = f >= 122, reicht = sanft(f, 134, 14), zieht = sanft(f, 154, 14);
    const zurueck_ = RUCK.map((q, i) => i < 3 ? sanft(f, q + 5, 6) - sanft(f, q + 11, 6) : 0).reduce((a, b) => a + b, 0) - (f > 212 ? 0 : 0), ex = mische(1098, 1060, zieht) + 46 * zurueck_ - 5 * ruck, ey = 680, ew = -14 * (1 - zieht);
    const P = { bild: "L45" + (f < 30 ? "ruhig" : f < 90 ? (zug > 0.2 ? "muehe" : "ernst") : liest ? "zweifel" : f < 140 ? "staunt" : f < 166 ? "froh" : f < 214 ? (zurueck_ > 0.3 ? "ernst" : "muehe") : "sorge"), x: 640 - 14 * zug - 16 * sanft(f, 164, 8) - 8 * reicht, y: 866, m: 1.32, dreh: -4 * zug + 2 * reicht - 5 * sanft(f, 164, 8) - 3 * Math.max(0, ruck) };
    P.fa = [600, 868]; P.fb = [700, 862];
    const oben = sanft(f, 26, 12) - sanft(f, 88, 10), lid = [X0 + 14, Y0 + 26 - 5 * zug], tipp = sanft(f, 98, 8) - sanft(f, 120, 8), hand = [ex - 190, ey + 1];
    P.b = punkt(punkt(am(P, 62, -122), lid, oben), am(P, 124, -262), tipp); if (reicht > 0) P.b = punkt(P.b, hand, reicht); P.b = reich(P, 1, P.b, 1.14); P.vb = true; if (oben > 0.1 || reicht > 0) P.kb = 1; P.a = oben > 0.05 ? reich(P, 0, punkt(am(P, -66, -104), [X0 - 8, Y0 + 62], oben), 1.14) : am(P, -66, -104); P.va = oben > 0.05 ? true : undefined;
    const kiste = `<g transform="rotate(${r1(wackel)} ${(X0 + X1) / 2} ${Y1})">` + LATTEN.map(([a, b]) => eck(X0, a, X1 - X0, b - a, WEISS, 6) + linie(`M${X0 + 90},${a + 20}q120,10 240,-2t220,6`, 3) + [X0 + 24, X1 - 24].map(x => nagel(x, a + 18) + nagel(x, b - 18)).join("")).join("") + eck(X0, 806, X1 - X0, Y1 - 806, WEISS, 6) + eck(X0 + 0, Y0 + 30, 50, Y1 - Y0 - 30, WEISS, 6) + eck(X1 - 50, Y0 + 30, 50, Y1 - Y0 - 30, WEISS, 6) + [X0 + 25, X1 - 25].map(x => [466, 580, 756, 826].map(y => nagel(x, y)).join("")).join("") + eck(X0 - 22, Y0 - 5 * zug, X1 - X0 + 44, 40, WEISS, 6) + [0.08, 0.3, 0.5, 0.7, 0.92].map(u => nagel(mische(X0, X1, u), Y0 + 20 - 5 * zug)).join("") + `</g>`;
    const schild = `<g transform="rotate(${r1(wackel)} ${(X0 + X1) / 2} ${Y1})">${zeichen(X0 + 250, 466)}</g>`, drin = `<g transform="translate(${r1(ex)} ${ey}) rotate(${r1(ew)})">${eisen(sieht ? GRUEN : WEISS)}</g>`;
    const klemm = RUCK.slice(0, 3).some(q => f >= q && f < q + 5) ? funken(X0 - 16, 560, 24, 58, 0.42, 0.7, 4, 7) : "", hau = T.some(q => f >= q + 4 && f < q + 10) ? funken(X0 - 10, Y0 + 10, 40, 74, 0.55, 0.8, 4, 6) : "", hell = tipp > 0.6 ? linie(`M${X0 + 126},${540}H${X0 + 374}`, 9) : "";
    const imKasten = reicht > 0.25;
    return drin + (imKasten ? puppeOhne(P) + arme(P) + kiste : kiste + puppe(P)) + schild + hell + klemm + hau;
  });
})();

/* ---- 348 Abwasch nach dem Fest ---- */
const p40Abwasch = (() => {
  const R = "url(#p40h-r)";
  const teil = (k, i) => k === 0 ? `<path d="M-92,-26Q-60,6 0,6Q60,6 92,-26Z" fill="${WEISS}"${st(5)}/><ellipse cx="0" cy="-26" rx="92" ry="13" fill="${WEISS}"${st(5)}/>${i % 3 ? `<path d="M-34,-27q12,-10 26,-2t30,0q10,8 -8,10t-34,0q-18,0 -14,-8Z" fill="${R}"${st(3)}/>` : ""}` : k === 1 ? eck(-34, -62, 68, 62, WEISS, 5) + linie("M34,-48h18v28h-18", 6) + linie("M-34,-44H34", 3) : k === 2 ? `<path d="M-84,-56H84Q78,4 30,4H-30Q-78,4 -84,-56Z" fill="${WEISS}"${st(5)}/><path d="M46,-54H81Q74,-8 40,2Q50,-20 46,-54Z" fill="${R}"/>` + eck(-92, -64, 184, 14, WEISS, 5) : vieleck([[-26, 0], [26, 0], [34, -84], [-34, -84]], WEISS, 5) + linie("M-30,-40H30", 4);
  // Berg: Lagen von unten nach oben, dazu die geworfenen Teile
  const LAGE = [[1330, 822, 0], [1530, 826, 2], [1720, 822, 0], [1420, 800, 0], [1640, 798, 1], [1330, 788, 1], [1530, 764, 0], [1720, 790, 2], [1440, 766, 2], [1630, 734, 0], [1540, 732, 3], [1360, 724, 0], [1720, 724, 0], [1450, 700, 0], [1610, 700, 2]];
  const WURF = [[74, 1400, 690, 1], [86, 1530, 672, 0], [96, 1690, 692, 1], [106, 1470, 640, 2], [116, 1600, 632, 0], [126, 1530, 570, 0], [136, 1620, 598, 3], [146, 1480, 572, 1], [156, 1560, 538, 2], [166, 1550, 472, 0], [176, 1520, 440, 1], [186, 1530, 376, 2], [196, 1540, 306, 0], [224, 1552, 268, 1]], FLUG = 20;
  const grund = blatt0("p40h-r", (() => { let d = "", w = ""; const P = u => [mische(-20, 1240, u), 70 + 280 * u * (1 - u)]; for (let i = 0; i < 12; i++) { const a = P((i + 0.18) / 12), b = P((i + 0.82) / 12); w += vieleck([a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 54]], WEISS, 4); } for (let i = 0; i <= 20; i++) d += (i ? "L" : "M") + P(i / 20).map(r1); return linie(d, 4) + w; })() + kacheln(1260, 1900, 250, 730, 80) + linie("M1260,730V250H1920M0,640H1260M0,664H1260", 5) + bord(1400, 1850, 130, R) + tellerhoch(1660, 128, 5) + linie("M1780,700V560q0,-50 -50,-50h-10v36", 16) + linie("M1780,700V560q0,-50 -50,-50h-10v32", 7).replace(INK, WEISS));
  const proto = f => { const h = sprung(f % 26, 0, 16, f < 66 ? 14 : 0); return `<g transform="translate(560 ${r1(816 - h)})">${eck(-86, -150, 172, 150, WEISS, 6)}${`<rect x="46" y="-147" width="37" height="144" fill="${R}"/>`}${kreis(-20, -92, 34, WEISS, 5)}${linie(`M-20,-92L${r1(-20 + 26 * Math.cos(f * 0.2))},${r1(-92 + 26 * Math.sin(f * 0.2))}`, 6)}${linie("M-60,-34h70M0,-150v-50", 6)}${kreis(0, -208, 13, WEISS, 5)}${eck(-100, -4, 200, 16, WEISS, 5)}</g>`; };
  return effekt(258, grund, f => {
    const jubel = f < 62 ? 1 : 1 - sanft(f, 62, 10), hopp = q => f < 62 ? Math.max(0, Math.sin((f + q) * 0.4)) * 16 : 0, gehtA = anteil(f, 92, 40), gehtB = anteil(f, 104, 52);
    const F = [{ wer: "a", x: 330, ab: 74, gang: gehtA }, { wer: "b", x: 790, ab: 86, gang: gehtB }].map((q, j) => {
      const x = q.x - q.gang * (q.x + 220), lauf = q.gang > 0 && q.gang < 1, P = { wer: q.wer, bild: lauf ? "G90froh" : f < 70 ? "0froh" : f < 100 ? "45froh" : "45froh", i: gangbild(x, 150), x, y: 950 - hopp(j * 5), m: 1.2, sp: lauf };
      if (!lauf) { const holt = sanft(f, q.ab - 12, 9), wirft = sanft(f, q.ab - 3, 6), zu = sanft(f, q.ab + 6, 8); if (P.bild[0] === "0") { P.a = am(P, -100, -330 - 20 * Math.sin(f * 0.4)); P.b = am(P, 104, -326); P.va = P.vb = false; } else { P.b = punkt(punkt(punkt(am(P, 104, -326), am(P, 40, -190), holt), am(P, 130, -290), wirft), am(P, 62, -122), zu); P.vb = true; } }
      return [P, lauf, q.gang >= 1];
    });
    const C = { wer: "c", bild: "45", x: 1130, y: 950, m: 1.2 }, wendet = f >= 70, nass = sanft(f, 196, 14); C.bild = f < 66 ? "0froh" : "45" + (f < 100 ? "ruhig" : f < 150 ? "staunt" : f < 194 ? "sorge" : f < 236 ? "ernst" : "zu"); if (f >= 240) C.bild = "45sorge";
    if (f < 66) { C.a = am(C, -100, -326); C.b = am(C, 104, -330 - 16 * Math.sin(f * 0.4)); C.va = C.vb = false; C.y -= hopp(9); } else { const reib = f >= 212 ? 14 * Math.sin((f - 212) * 0.5) * (f < 240 ? 1 : Math.exp(-(f - 240) / 4)) : 0; C.b = punkt(punkt(am(C, 104, -326), am(C, 62, -122), sanft(f, 66, 10)), [1262 + reib, 742 - reib * 0.5], nass); C.vb = true; }
    const wackel = WURF.map(([ab]) => f >= ab + FLUG ? Math.sin((f - ab - FLUG) * 1.2) * Math.exp(-(f - ab - FLUG) / 4) : 0).reduce((a, b) => a + b, 0);
    const berg = LAGE.map(([x, y, k], i) => `<g transform="translate(${x} ${y}) rotate(${r1((zufall(i + 3) - 0.5) * 10)})">${teil(k, i)}</g>`).join("");
    let oben = "", flug = ""; WURF.forEach(([ab, x, y, k], i) => { const u = anteil(f, ab, FLUG), w = (zufall(i + 60) - 0.5) * 14; if (f < ab) return; const von = i === 0 ? [470, 560] : i === 1 ? [950, 560] : [-120, 420 + 60 * zufall(i)]; if (u < 1) flug += `<g transform="translate(${r1(mische(von[0], x, u))} ${r1(mische(von[1], y, u) - 4 * (i < 2 ? 260 : 300) * u * (1 - u) * (y < 560 ? 0.75 : 1))}) rotate(${r1(mische(-380, w, u))})">${teil(k, i)}</g>`; else oben += `<g transform="translate(${r1(x + wackel * (820 - y) * 0.012)} ${y}) rotate(${r1(w + wackel * 1.5)})">${teil(k, i)}</g>`; });
    const konf = f < 80 ? Array.from({ length: 26 }, (_, i) => { const y = ((zufall(i) * 700 + f * (5 + 3 * zufall(i + 9))) % 760) - 20, x = 60 + zufall(i + 31) * 1160 + 14 * Math.sin(f * 0.15 + i); return y > 700 || f > 40 + y * 0.055 ? "" : `<rect x="${r1(x)}" y="${r1(y)}" width="16" height="10" fill="${i % 3 ? WEISS : INK}"${st(3.5)} transform="rotate(${r1(f * 9 + i * 50)} ${r1(x + 8)} ${r1(y + 5)})"/>`; }).join("") : "";
    const schwamm = nass > 0 ? `<g transform="translate(${r1(C.b[0] + 22)} ${r1(C.b[1] + 4)}) rotate(-12)">${eck(-30, -24, 66, 46, GRUEN, 5)}${kreis(-8, -6, 5, WEISS, 3)}${kreis(16, 6, 5, WEISS, 3)}</g>` : "";
    const sicht = F.filter(q => !q[2]);
    return konf + sicht.map(q => q[1] ? puppe(q[0]) : puppeOhne(q[0])).join("") + puppeOhne(C) + platte(752, 878, R) + proto(f) + berg + oben + sicht.map(q => q[1] ? "" : arme(q[0])).join("") + schwamm + arme(C) + flug;
  });
})();

/* ---- 371 Heiße Kartoffel ---- */
const p40Kartoffel = (() => {
  const R = "url(#p40i-r)", mappe = (offen = 0) => vieleck([[-92, 58], [92, 58], [92, -46], [10, -46], [-6, -66], [-92, -66]], WEISS, 6) + eck(-76, -52 - 22 * offen, 152, 70, WEISS, 4) + linie(`M-58,${-34 - 22 * offen}h96M-58,${-18 - 22 * offen}h70`, 4) + vieleck([[-92, 58], [92, 58], [104, -26], [-80, -26]], WEISS, 6) + linie("M-46,8h70M-48,28h48", 5);
  const grund = blatt0("p40i-r", kacheln(0, 1920, 340, 740, 80) + linie("M0,340H1920", 5) + bord(110, 600, 230, R) + topfklein(230, 228, 130, 90, R) + tassen(340, 228, 3) + eck(780, 60, 360, 190, WEISS, 6) + vieleck([[780, 250], [1140, 250], [1220, 330], [700, 330]], WEISS, 6) + linie("M820,100h280M820,130h280", 4) + bord(1330, 1820, 230, R) + tellerhoch(1390, 228, 5) + topfklein(1680, 228, 140, 80, R));
  // Hände je Person: Mitte der Mappe beim Halten
  const X = [430, 960, 1490], HY = 694, WEGE = [[34, 0, 1], [58, 1, 2], [82, 2, 1], [106, 1, 0], [130, 0, 1], [154, 1, 2]], FL = 15, hoehe = 280;
  return effekt(248, grund, f => {
    let ort = [X[0], HY], dreh = 0, bei = 0, flug = false, an = 12; const wo = f < 14 ? punkt([X[0], 800], [X[0], HY], sanft(f, 8, 10)) : [X[0], HY];
    ort = f < 34 ? punkt([X[0], 794], [X[0], HY], sanft(f, 10, 9)) : wo;
    WEGE.forEach(([ab, p, q]) => { if (f < ab) return; const u = anteil(f, ab, FL); if (u < 1) { flug = true; bei = -1; ort = [mische(X[p], X[q], u), HY - 4 * hoehe * u * (1 - u)]; dreh = 360 * u * Math.sign(q - p); } else { flug = false; bei = q; an = ab + FL; ort = [X[q], HY + 26 * Math.sin(Math.PI * anteil(f, ab + FL, 9))]; dreh = 0; } });
    const legt = sanft(f, 184, 16); if (bei === 2 && f >= 169) ort = [X[2] + (f < 184 ? 0 : 0), mische(ort[1], 774, legt)];
    const zitter = bei >= 0 && !(bei === 2 && f >= 169) && f >= 16 ? 6 * Math.sin(f * 2.4) : 0; ort = [ort[0] + zitter, ort[1]];
    const lappen = f >= 122, holt = sanft(f, 104, 12), hat = sanft(f, 116, 12);
    const P = X.map((x, j) => {
      const heiss = bei === j && f >= 14 && !(j === 2 && f >= 169), weg_ = Math.max(...WEGE.filter(q => q[1] === j).map(q => f >= q[0] && f < q[0] + 22 ? 1 - (f - q[0]) / 22 : 0), 0), wartet = WEGE.find(q => q[2] === j && f >= q[0] - 4 && f < q[0] + FL);
      const p = { wer: ["", "a", "b"][j], bild: "0" + (heiss ? "muehe" : wartet ? (j === 2 && lappen ? "ruhig" : "staunt") : weg_ > 0 ? "sorge" : j === 2 && f >= 169 ? (f < 200 ? "runter" : "froh") : j === 2 && f >= 92 && f < 130 ? "runter" : f >= 169 ? (j ? "rechts" : f < 230 ? "rechts" : "froh") : bei > j || (flug && ort[0] > x) ? "rechts" : bei >= 0 && bei < j || flug ? "links" : "ruhig"), x, y: 960, m: 1.2 };
      const halt = [[-102, 10], [102, 10]], wedel = weg_ > 0 ? 22 * Math.sin(f * 2.1) * weg_ : 0, L = am(p, -84, -190), Q = am(p, 84, -190);
      if (heiss) { p.a = [ort[0] - 98, ort[1] + 20]; p.b = [ort[0] + 98, ort[1] + 20]; } else if (wartet) { const u = sanft(f, wartet[0] - 4, 12); p.a = punkt(L, [x - 98, HY + 20], u); p.b = punkt(Q, [x + 98, HY + 20], u); } else if (weg_ > 0) { p.a = [x - 134 + wedel, HY - 40 - 50 * weg_]; p.b = [x + 134 + wedel, HY - 40 - 50 * weg_]; } else { p.a = L; p.b = Q; }
      if (j === 2) { const lx = 1690, zu = holt - hat; if (f >= 96 && f < 150) { p.b = punkt(p.b, [x + 170, 770], zu); p.a = punkt(p.a, [x + 100, 770], zu); } if (f >= 169) { const los = sanft(f, 204, 12); p.a = punkt([ort[0] - 98, ort[1] + 20], am(p, -110, -200), los); p.b = punkt([ort[0] + 98, ort[1] + 20], am(p, 110, -200), los); } }
      p.va = p.vb = true; p.da = p.db = j === 2 && lappen ? 0 : undefined; p.a = reich(p, 0, p.a, 1.1); p.b = reich(p, 1, p.b, 1.1); return p;
    });
    const lap = ([x, y], w) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${w})">${eck(-38, -38, 76, 76, GRUEN, 5)}${linie("M-38,-12H38M-38,14H38M-12,-38V38M14,-38V38", 3)}${linie("M38,-38q16,-14 20,2t-20,-2", 4)}</g>`;
    const untersetzer = `<ellipse cx="${X[2]}" cy="838" rx="132" ry="22" fill="${WEISS}"${st(5)}/><ellipse cx="${X[2]}" cy="838" rx="84" ry="12" fill="none"${st(4)}/>`, kalt = 1 - sanft(f, 200, 30);
    const M = `<g transform="translate(${r1(ort[0])} ${r1(ort[1])}) rotate(${r1(dreh)})">${mappe(sanft(f, 214, 10))}</g>`, D = dampf(ort[0], ort[1] - 78, f, { n: 2, breit: 216, hoch: 150, w: 6, staerke: kalt < 0.1 ? 0 : kalt }), hand_ = P.map(arme).join(""), hz = flug || bei < 0 ? "" : ""; 
    const lapp = lappen ? lap(P[2].a, 8) + lap(P[2].b, -8) : lap([X[2] + 100, 800], 4) + lap([X[2] + 184, 804], -6), au = bei >= 0 && f - an >= 0 && f - an < 7 && bei !== 2 | (bei === 2 && f < 90 && f - an < 7) ? funken(ort[0], ort[1] + 30, 128, 160, 0.06, 0.44, 5, 7) : "";
    return D + P.map(puppeOhne).join("") + platte(752, 878, R) + untersetzer + (lappen ? "" : lapp) + M + hand_ + (lappen ? lapp : "");
  });
})();

/* ---- 408 Rezept ohne Mengen ---- */
const p40Rezept = (() => {
  const R = "url(#p40j-r)", BODEN_ = 858, TX = [1560, 1790], TY = 226;
  const sack = (x, y, w = 0, s = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${s})">${flaeche("M-52,0Q-66,-70 -40,-124L-50,-150H50L40,-124Q66,-70 52,0Z", WEISS, 6)}${linie("M-40,-124H40", 5)}${linie("M0,-34V-88M0,-52l-14,-12M0,-52l14,-12M0,-70l-14,-12M0,-70l14,-12", 5)}</g>`, ei = (x, y, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${18 * s}" ry="${23 * s}" fill="${WEISS}"${st(5)}/>`;
  const schuessel = (x, y, voll) => (voll ? `<ellipse cx="${x}" cy="${y - 92}" rx="98" ry="26" fill="${WEISS}"${st(5)}/>` : "") + `<path d="M${x - 112},${y - 96}H${x + 112}Q${x + 102},${y} ${x + 48},${y}H${x - 48}Q${x - 102},${y} ${x - 112},${y - 96}Z" fill="${WEISS}"${st(6)}/><path d="M${x + 62},${y - 93}H${x + 108}Q${x + 98},${y - 6} ${x + 50},${y - 4}Q${x + 78},${y - 40} ${x + 62},${y - 93}Z" fill="${R}"/>`;
  const tisch = (a, b) => [a + 26, b - 46].map(x => eck(x, 690, 20, BODEN_ - 690, WEISS, 5)).join("") + eck(a, 664, b - a, 30, WEISS, 6);
  const zettel = g => eck(640, 92, 300, 330, WEISS, 6) + kreis(790, 112, 9, INK, 2) + sack(700, 214, 0, 0.42) + ei(700, 274, 1) + linie("M700,372q-22,-34 0,-48q22,14 0,48M700,372v18", 5) + [184, 274, 356].map(y => eck(770, y - 26, 118, 52, g ? GRUEN : WEISS, 5)).join("");
  const grund = blatt0("p40j-r", zimmer(724) + bord(80, 480, 300, R) + tassen(120, 298, 3) + topfklein(390, 298, 120, 86, R) + eck(TX[0] - 34, TY - 34, TX[1] - TX[0] + 68, BODEN_ - TY + 34, WEISS, 6) + eck(TX[0], TY, TX[1] - TX[0], BODEN_ - TY, PAPIER, 6) + linie(`M${TX[0]},724H${TX[1]}M${TX[0]},750H${TX[1]}`, 4) + `<rect x="${TX[0] + 3}" y="${TY + 3}" width="26" height="${BODEN_ - TY - 6}" fill="${R}"/>` + eck(1010, 130, 330, 14, WEISS, 5) + [1050, 1130, 1210, 1290].map((x, i) => linie(`M${x},144v${36 + i * 6}`, 5) + (i % 2 ? `<ellipse cx="${x}" cy="${208 + i * 6}" rx="22" ry="30" fill="${WEISS}"${st(5)}/>` : eck(x - 20, 180 + i * 6, 40, 56, WEISS, 5))).join(""));
  return effekt(262, grund, f => {
    // links: eine Prise, rechts: der ganze Sack
    const prise = sanft(f, 34, 10) - sanft(f, 62, 10), gies = sanft(f, 32, 12) - sanft(f, 82, 10), ruehr = f >= 76 && f < 111 ? 1 : 0, ruehrB = sanft(f, 94, 8), klein_ = sanft(f, 110, 14);
    const A = { wer: "a", bild: (f < 26 ? "0rechts" : f < 110 ? "0runter" : f < 150 ? "0froh" : f < 206 ? "45staunt" : "45zweifel"), x: 280, y: 886, m: 1.24 }, seite = A.bild[0] === "4";
     A.a = seite ? undefined : am(A, -76, -190); A.b = seite ? am(A, 128, -306) : punkt(punkt(am(A, 76, -190), [424, 560], prise), am(A, 128, -306), klein_); if (f >= 68 && f < 110) A.b = punkt(A.b, [412 + 26 * Math.cos(f * 0.6), 560 + 8 * Math.sin(f * 0.6)], sanft(f, 68, 8)); else if (!seite && f >= 110) A.b = punkt([412 + 26 * Math.cos(f * 0.6), 560 + 8 * Math.sin(f * 0.6)], am(A, 128, -306), klein_); A.vb = true; A.va = seite ? undefined : true;
    const L = klein_ > 0 ? A.b : ruehr ? A.b : null, loeffel = L ? (klein_ > 0 ? `<g transform="translate(${r1(L[0])} ${r1(L[1])}) rotate(${r1(mische(-20, 24, klein_))})">${linie("M0,40V-64", 9)}<ellipse cx="0" cy="-88" rx="32" ry="20" fill="${WEISS}"${st(5)}/>${klein_ > 0.9 ? kreis(0, -106, 17, WEISS, 5) : ""}</g>` : linie(`M${r1(L[0])},${r1(L[1] - 40)}L${r1(L[0] + 6)},${r1(L[1] + 40)}`, 9)) : "", krumen = prise > 0.8 ? [0, 1, 2].map(i => { const u = ((f / 14 + i / 3) % 1); return kreis(426 + i * 7 - 7, mische(572, 606, u), 3.5, INK, 1); }).join("") : "";
    // Kloß rechts: wächst in der Schüssel, fällt vom Tisch, rollt zur Tür und bleibt stecken
    const w1 = sanft(f, 112, 24), w2 = sanft(f, 136, 26), DR = [176, 196, 216, 240], druck = DR.map((q, i) => i < 3 ? Math.sin(Math.PI * anteil(f, q, 14)) : 0).reduce((a, b) => a + b, 0), kr = mische(mische(60, 168, w1), 262, w2), kx = mische(1150, TX[0] - 118, w2) + 16 * druck, ky = w2 <= 0 ? 600 - kr * 0.72 : mische(600 - 168 * 0.72, BODEN_ - kr, w2 < 1 ? 1 - Math.pow(1 - w2, 1.4) : 1) - 40 * Math.sin(Math.PI * w2), sq = 1 - 0.07 * druck, dell = `M${r1(-kr * 0.5)},${r1(-kr * 0.55)}q${r1(kr * 0.16)},-${r1(kr * 0.18)} ${r1(kr * 0.36)},-${r1(kr * 0.2)}`;
    const kloss = f < 112 ? "" : `<g transform="translate(${r1(kx)} ${r1(ky)}) scale(${r1(sq * 1000) / 1000} ${r1(1000 / sq) / 1000}) rotate(${r1(200 * w2)})"><circle r="${r1(kr)}" fill="${WEISS}"${st(7)}/><path d="M${r1(kr * 0.35)},${r1(-kr * 0.9)}A${r1(kr * 0.965)},${r1(kr * 0.965)} 0 0 1 ${r1(kr * 0.1)},${r1(kr * 0.955)}Q${r1(kr * 0.86)},${r1(kr * 0.4)} ${r1(kr * 0.35)},${r1(-kr * 0.9)}Z" fill="${R}" transform="rotate(${r1(-200 * w2)})"/>${linie(dell + `M${r1(-kr * 0.1)},${r1(kr * 0.3)}h${r1(kr * 0.2)}M${r1(kr * 0.2)},${r1(-kr * 0.3)}l${r1(kr * 0.14)},${r1(kr * 0.1)}`, 5)}</g>`;
    const vor = f >= 150, bx = vor ? mische(1000, kx - kr - 96, sanft(f, 150, 22)) : 1000, lauf = f >= 150 && f < 172, B = { wer: "b", bild: vor ? (lauf ? "G90muehe" : f < 236 ? "L90muehe" : "L45zweifel") : f < 26 ? "0links" : f < 112 ? "0froh" : "0staunt", i: gangbild(bx, 160), x: bx, y: vor ? 872 : 886, m: 1.24 };
    const wirft = sanft(f, 84, 5) - sanft(f, 90, 5), griffB = punkt(punkt([1160, 500], [1186, 456], gies), [1196, 440], wirft), HB = punkt(griffB, [1150 + 34 * Math.cos(f * 0.7), 556 + 10 * Math.sin(f * 0.7)], ruehrB);
    if (!vor) { B.b = punkt(HB, am(B, 118, -300), w1); B.a = punkt(am(B, -76, -190), am(B, -118, -300), w1); B.va = B.vb = w1 < 0.3; }
    else if (!lauf) { B.dreh = 10 + 4 * druck; if (f >= 236) B.dreh = 0; const hx = kx - kr * sq; if (f < 236) { B.a = reich(B, 0, [hx + 6, ky - 20], 1.1); B.b = reich(B, 1, [hx + 10, ky - 70], 1.1); } else { B.b = reich(B, 1, [hx + 14, ky - 90], 1.1); B.vb = true; } B.fa = [bx - 78, 874]; B.fb = [bx - 8, 868]; if (f >= 236) { B.fa = [bx - 40, 874]; B.fb = [bx + 26, 868]; } }
    const leer = anteil(f, 89, 16), sackB = leer <= 0 ? sack(griffB[0] + mische(48, 76, gies), griffB[1] + mische(66, 30, gies), -118 * gies, 0.9) : sack(mische(1262, 1470, leer), mische(530, 850, leer * leer) - 130 * Math.sin(Math.PI * leer), mische(0, 90, leer), 0.9), strahl = gies > 0.85 ? linie(Array.from({ length: 5 }, (_, i) => `M${1124 + i * 13},${r1(500 + ((f * 9 + i * 23) % 40))}v26`).join(""), 5) : "";
    const presse = DR.slice(0, 3).some(q => f >= q + 3 && f < q + 10) ? funken(TX[0] - 6, 330, 60, 96, 0.5, 0.86, 4, 7) + funken(TX[0] + 60, 800, 50, 84, 0.86, 1.12, 3, 7) : "";
    const pfosten = eck(TX[0] - 34, TY - 34, 34, BODEN_ - TY + 34, WEISS, 6);
    return zettel(f >= 176) + puppeOhne(A) + (vor ? "" : puppeOhne(B)) + tisch(110, 640) + tisch(870, 1380) + sack(168, 664, 0, 0.8) + ei(552, 640) + ei(596, 640) + (leer >= 1 ? sackB : "") + (ruehr ? loeffel : "") + krumen + schuessel(400, 664, f > 60) + strahl + (w2 <= 0 ? kloss : "") + schuessel(1150, 664, f > 60 && f < 112) + (leer < 1 ? sackB : "") + arme(A) + (klein_ > 0 ? loeffel : "") + (vor ? "" : arme(B)) + (w2 > 0 ? kloss : "") + (vor ? puppe(B) : "") + presse;
  });
})();

Object.assign(EFFEKTE, { p40Karte, p40Deckel, p40Torte, p40Glas, p40Socken, p40Kuehl, p40Oeffner, p40Abwasch, p40Kartoffel, p40Rezept });
}
