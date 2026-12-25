/* Paket 44: Bühne und Jahrmarkt. Bauweise siehe EFFEKTE.md. */
"use strict";
{
const KENNUNG = "p44";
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
  const g = gelenk(...h, f[0], f[1] - 14 * m, 46 * m, 46 * m, knie ?? -r), sch = MASS["p44-schuh"][th].map(p => p.map(v => v * m));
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

/* ---- 353 Mikrofon in drei Metern Höhe ---- */
const p44Mikrofon = effekt(240, blatt0("p44a-r", rueckwand("url(#p44a-r)") + buehnenboden("url(#p44a-r)")), f => {
  const R = "url(#p44a-r)", X = 980, F = 868, dreh = bahn(f, 0, [146, 26, 1]), my = mische(196, 508, weg(f, 150, 28)) + 6 * Math.sin((f - 178) * 0.5) * Math.exp(-Math.max(f - 178, 0) / 9) * (f > 178), an = f >= 184;
  // Wer sprechen will
  const s1 = sprung(f, 34, 20, 120), s2 = sprung(f, 64, 22, 150), hoch = s1 + s2, streck = Math.max(weg(f, 24, 8) - weg(f, 94, 12), 0), rauf = f < 178, duck = Math.max(...[30, 60].map(q => Math.sin(Math.PI * anteil(f, q, 8))));
  const A = { bild: hoch > 5 ? "45rauf" : rauf ? (f > 96 && f < 118 ? "45ernst" : "45rauf") : an && f % 26 < 17 && f > 190 ? "45sagt" : "45froh", x: 760, y: F, m: 1.08, hoch: hoch - 16 * duck };
  const ruheB = am(A, 62, -122), ruheA = am(A, -66, -104); A.b = punkt(ruheB, [852, F - 404 - hoch], streck); A.a = punkt(ruheA, am(A, -96, -150), streck); if (!rauf) A.a = punkt(ruheA, am(A, 10, -190), weg(f, 192, 12));
  // Wer die Schraube findet
  const bx = mische(2110, 1184, anteil(f, 84, 46)), geht = f < 130, B = { wer: "a", bild: geht ? "G90ruhig" : f < 144 ? "45runter" : f < 178 ? "45ernst" : "45froh", i: gangbild(2110 - bx, 150), x: bx, y: F + 14, m: 1.02, sp: true };
  const griff = [X + 34 + 5 * Math.cos(dreh * 14), 646 + 9 * Math.sin(dreh * 14)]; if (!geht) { const q = weg(f, 132, 14) - weg(f, 186, 14); B.b = punkt(am(B, 62, -122), griff, q); B.vb = true; }
  // Ständer
  const w = dreh * 14, staender = vieleck([[X - 96, F + 22], [X + 96, F + 22], [X + 60, F - 4], [X - 60, F - 4]], WEISS, 6) + eck(X - 13, 646, 26, F - 646 - 2, WEISS, 6) + eck(X - 6, my + 30, 12, 646 - my - 30, WEISS, 5) + eck(X - 22, 624, 44, 44, WEISS, 6) + eck(X + 22, 636, 16, 20, WEISS, 5) + `<g transform="translate(${X + 46} 646) scale(1 ${r1(0.35 + 0.65 * Math.abs(Math.cos(w)))})">${eck(-8, -22, 16, 44, WEISS, 5)}</g>`;
  const kopf = `<g transform="translate(${X} ${r1(my)}) rotate(-62)">${eck(-17, -4, 34, 62, WEISS, 5)}${eck(-21, -10, 42, 14, an ? GRUEN : WEISS, 5)}<rect x="-27" y="-64" width="54" height="54" fill="${R}"${st(5)}/>${linie("M-27,-37H27M0,-64V-10", 3)}</g>`;
  const ton = an ? [0, 1, 2].map(i => { const t = f - 192 - i * 5; return t > 0 && f % 26 < 20 ? linie(`M${962 - 30 - i * 20},${412 - i * 34}Q${962},${388 - i * 42} ${962 + 30 + i * 20},${412 - i * 34}`, 8) : ""; }).join("") : "";
  const luft = hoch > 70 ? linie(`M836,${r1(F - 452 - hoch)}l-14,-34M862,${r1(F - 458 - hoch)}v-38M888,${r1(F - 452 - hoch)}l14,-34`, 6) : "";
  return staender + puppe(A) + kopf + puppe(B) + luft + ton + portal(R);
});

/* ---- 389 Enthüllung ---- */
const p44Enthuellung = effekt(230, blatt0("p44b-r", rueckwand("url(#p44b-r)") + buehnenboden("url(#p44b-r)")), f => {
  const R = "url(#p44b-r)", F = 868;
  // Tuch: drei Formen mit gleich vielen Punkten, die Hand hält Punkt 0
  const T0 = [[742, 560], [770, 470], [800, 330], [838, 236], [900, 196], [972, 212], [1036, 180], [1100, 226], [1128, 330], [1160, 480], [1196, 660], [1206, 742], [1140, 726], [1070, 750], [990, 728], [910, 752], [830, 730], [738, 748], [728, 660]];
  const T1 = [[560, 470], [610, 400], [676, 330], [742, 262], [820, 240], [886, 280], [938, 300], [1000, 352], [1040, 420], [1072, 500], [1070, 590], [1030, 640], [960, 610], [890, 640], [820, 596], [752, 626], [690, 580], [632, 580], [588, 530]];
  const heb = weg(f, 168, 16), T2 = [[690, 640], [716, 652], [738, 696], [752, 752], [780, 800], [816, 824], [852, 818], [886, 838], [912, 858], [924, 882], [906, 900], [856, 908], [796, 902], [738, 910], [680, 900], [642, 888], [634, 850], [652, 786], [664, 706]].map((p, i) => [p[0] + (i < 5 || i > 16 ? 22 * heb : 0), p[1] - heb * [96, 94, 80, 50, 20][i < 5 ? i : i > 16 ? 19 - i : 9] || p[1]]);
  const u1 = weg(f, 58, 20), u2 = haus(anteil(f, 70, 26)), zug_ = Math.sin(Math.PI * anteil(f, 40, 18)), T = T0.map((p, i) => { const q = punkt(punkt(p, T1[i], u1), T2[i], u2), w = f < 58 ? 3 * Math.sin(f * 0.13 + i) * (i > 10 ? 1 : 0.4) : 0; return [q[0] + w - zug_ * 16 * (i < 3 || i > 16), q[1]]; });
  const falte = (a, b, t) => { const p = punkt(T[a], T[b], 0.12), q = punkt(T[a], T[b], 0.8); return `M${r1(p[0])},${r1(p[1])}Q${r1((p[0] + q[0]) / 2 + t)},${r1((p[1] + q[1]) / 2)} ${r1(q[0])},${r1(q[1])}`; };
  const schatten = [[3, 16, 15], [6, 14, 13], [8, 12, 11]].map(([a, b, c]) => `<path d="M${r1(T[a][0])},${r1(T[a][1] + 20)}L${r1(T[b][0])},${r1(T[b][1] - 8)}L${r1(T[c][0])},${r1(T[c][1] - 8)}Z" fill="${R}"/>`).join("");
  const tuch = flaeche(weich(T), WEISS, 5) + schatten + linie(falte(3, 16, -10) + falte(4, 15, 8) + falte(6, 14, -8) + falte(6, 13, 10) + falte(8, 12, -6) + falte(8, 11, 12) + falte(2, 17, -8), 3.4);
  // Sockel
  const S = 790, B = 360, sockel = eck(S - 26, 806, B + 52, 70, WEISS, 6) + eck(S, 660, B, 146, WEISS, 6) + `<rect x="${S + B - 60}" y="666" width="56" height="136" fill="${R}"/>` + eck(S - 26, 632, B + 52, 30, WEISS, 6) + vieleck([[S - 26, 632], [S + B + 26, 632], [S + B - 6, 596], [S + 6, 596]], WEISS, 6) + eck(S + 96, 686, 130, 74, WEISS, 5) + haken(S + 161, 722, 52, 11);
  // Wer enthüllt
  const suche = weg(f, 168, 14), dreht = f >= 138, P = { wer: "b", bild: f < 38 ? "0froh" : f < 58 ? "45muehe" : f < 72 ? "45froh" : !dreht ? "0froh" : f < 152 ? "45staunt" : suche > 0.4 ? "45zweifel" : "45staunt", x: 580, y: F, m: 1.06, dreh: -9 * zug_ - 5 * (weg(f, 58, 8) - weg(f, 80, 14)) };
  const halt = [T[0][0], T[0][1]]; P.b = halt; P.vb = true;
  if (P.bild === "0froh") { P.a = f < 38 ? am(P, -86, -118) : punkt(am(P, -86, -118), am(P, -150, -300), weg(f, 82, 12)); } else if (dreht) P.a = am(P, -62, -110);
  if (f < 38) P.b = punkt(am(P, 86, -118), halt, weg(f, 14, 18));
  // Wer zuschaut
  const g = f < 62 ? "rauf" : f < 92 ? "staunt" : f < 176 ? "ernst" : "zweifel", vor = Math.sin(Math.PI * anteil(f, 60, 26)) * 4 - 5 * (weg(f, 20, 12) - weg(f, 60, 10));
  const Z1 = { wer: "a", bild: "45" + (g === "zweifel" ? "ernst" : g), x: 1370, y: F - 14, m: 0.98, sp: true, dreh: vor }, Z2 = { bild: "45" + (g === "zweifel" ? "zweifel" : g), x: 1560, y: F + 22, m: 1.02, sp: true, dreh: vor };
  const kl = f > 20 && f < 58 ? 1 : 0; if (kl) Z2.a = am(Z2, 30, -176), Z2.b = am(Z2, 44, -186); if (f >= 176) { const q = weg(f, 176, 14); Z2.a = punkt(am(Z2, -66, -104), am(Z2, 34, -300), q); }
  return sockel + puppe(Z1) + puppe(Z2) + (f < 70 ? tuch + puppe(P) : puppe(P) + tuch + greifarm(am(P, P.bild[0] === "0" ? 57 : 44, P.bild[0] === "0" ? -243 : -240), P.b, P.m)) + portal(R);
});

/* ---- 387 Vorhang zu früh ---- */
const p44Vorhang = (() => {
  const R = "url(#p44c-r)", F = 868, G = [620, 330, 680, 470];
  // Das Gerät von vorn: glatt, mit Häkchen auf dem Schirm
  const vorn = eck(596, 796, 728, 66, WEISS, 6) + eck(...G, WEISS, 6) + `<rect x="1236" y="336" width="58" height="458" fill="${R}"/>` + eck(690, 392, 470, 250, WEISS, 6) + linie("M706,408H1144V626H706Z", 3) + haken(925, 520, 150, 26) + [0, 1, 2, 3].map(i => eck(690 + i * 74, 690, 46, 46, WEISS, 5)).join("") + eck(1016, 690, 144, 46, WEISS, 5) + linie("M1034,713H1142", 5);
  // Blumen, die auf die Bühne fliegen
  const strauss = (x, y, w) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${vieleck([[-24, -6], [24, -6], [7, 56], [-7, 56]], WEISS, 5)}${[[-24, -22], [0, -36], [24, -22]].map(([a, b]) => linie(`M${a / 3},6L${a},${b}`, 4) + kreis(a, b, 14, WEISS, 4.5) + `<circle cx="${a}" cy="${b}" r="4"/>`).join("")}${linie("M-14,20H14", 4)}</g>`;
  const W0 = [[26, 420, 1120, 470, 906, -80], [38, 1500, 1130, 1210, 922, 70], [52, 900, 1130, 790, 926, -100]];
  const blumen = f => W0.map(([ab, x0, y0, x1, y1, w]) => { const t = anteil(f, ab, 24); return t > 0 ? strauss(mische(x0, x1, t), mische(y0, y1, t) - 4 * 330 * t * (1 - t), mische(w - 300, w, t)) : ""; }).join("");
  // Von hinten: offenes Gestell, lose Kabel. Buchsen links, Stecker hängen herab
  const buchse = [[760, 470], [860, 470], [960, 470], [1060, 470], [1160, 470]];
  const kabelweg = (i, p) => `M${1180 - i * 84},736C${1180 - i * 84},${r1(Math.max(p[1] + 60, 600) + 60)} ${r1(p[0])},${r1(p[1] + 130)} ${r1(p[0])},${r1(p[1] + 34)}`;
  const kabel = (i, p, an) => linie(kabelweg(i, p), 13) + `<path d="${kabelweg(i, p)}" fill="none" stroke="${WEISS}" stroke-width="5"/>` + eck(p[0] - 13, p[1], 26, 38, WEISS, 5) + (an ? "" : linie(`M${r1(p[0] - 6)},${r1(p[1])}v-13m12,13v-13`, 5));
  const innen = f => {
    const x = mische(300, 636, anteil(f, 146, 44)), geht = f < 190, q = weg(f, 198, 20), lose = i => { const s = Math.sin(f * 0.09 + i * 1.4) * 5; return [[838, 640], [742, 668], [966, 676], [1050, 640], [1140, 690]][i].map((v, j) => v + (j ? 0 : s)); };
    const P1 = punkt([838, 640], [760, 484], q), an = f >= 220, hin = weg(f, 188, 10), P = { wer: "a", bild: geht ? "G90ernst" : an && f > 226 ? "45froh" : f < 200 ? "45ruhig" : "45ernst", i: gangbild(x, 150), x, y: F + 26, m: 1.1 };
    const los = lose(0), stecker = f < 198 ? los : P1; P.b = geht ? undefined : f < 228 ? punkt(am(P, 62, -122), [stecker[0] - 16, stecker[1] + 26], hin) : punkt([744, 510], am(P, 62, -122), weg(f, 228, 16)); P.vb = !geht;
    if (geht) { P.a = am(P, 20, -92); }
    const koffer = (kx, ky) => eck(kx - 62, ky, 124, 70, WEISS, 6) + linie(`M${r1(kx - 24)},${r1(ky)}v-22h48v22M${r1(kx - 62)},${r1(ky + 26)}h124`, 6), kq = geht ? P.a : [500, 836];
    const rahmen = eck(596, 796, 728, 66, WEISS, 6) + eck(...G, PAPIER, 6) + eck(620, 330, 680, 34, WEISS, 6) + eck(620, 364, 30, 436, WEISS, 6) + eck(1270, 364, 30, 436, WEISS, 6) + eck(690, 402, 540, 92, WEISS, 5) + buchse.map(([a, b], i) => eck(a - 22, b - 40, 44, 34, i === 0 && an ? GRUEN : WEISS, 5) + `<path d="M${a - 6},${b - 30}v14m12,-14v14"${st(5)}/>`).join("") + eck(690, 736, 540, 60, WEISS, 5) + linie("M716,766H1204", 4) + linie("M620,560H520L440,862M1300,560H1400L1480,862", 12);
    return rahmen + [1, 2, 3, 4].map(i => kabel(i, lose(i))).join("") + kabel(0, stecker, an) + (geht ? puppe(P) + koffer(kq[0], kq[1] + 20) + greifarm(am(P, 0, -228), kq, P.m, -1) : koffer(...kq) + puppe(P)) + (an && f < 236 ? funken(760, 430, 58, 84, 0.55, 0.95, 5, 6) : "");
  };
  return effekt(268, `<defs>${RASTER("p44c-r")}</defs><rect width="1920" height="1080" fill="${PAPIER}"/>`, f => {
    const z = weg(f, 122, 26), zu = fall(f, 64, 16), hinten = f >= 122;
    const saum = mische(-60, 900, zu), beben = Math.sin(f * 0.6) * 10 * Math.exp(-Math.max(f - 80, 0) / 10) * (f > 78), auf = 1100 * z;
    // beide Hälften gehen auseinander und werden größer: die Kamera geht hindurch
    const haelfte = s => `<g transform="translate(${r1(960 + s * auf)} ${r1(z * 60)}) scale(${r1(1 + z * 0.5)} ${r1(1 + z * 0.35)}) translate(-960 0)">${s < 0 ? bahnstoff(-30, 966, -30, saum, 17, R, { wehe: beben, tief: 18 }) : bahnstoff(954, 1950, -30, saum, 17, R, { wehe: -beben, tief: 18 })}</g>`;
    const tuecher = f >= 62 && f < 150 ? haelfte(1) + haelfte(-1) : "";
    if (!hinten) {
      const beugt = weg(f, 22, 12) - weg(f, 46, 12), P = { wer: "b", bild: beugt > 0.4 ? "0zu" : "0froh", x: 1470, y: F + 6, m: 1.05 };
      P.hoch = -34 * beugt; P.a = punkt(am(P, -140, -300), am({ ...P, hoch: 0 }, -10, -168), beugt); P.b = punkt(am(P, 140, -300), am({ ...P, hoch: 0 }, 96, -140), beugt);
      const beine = { ...P, bild: "L" + P.bild, fa: [P.x - 26 * 1.05, F + 6], fb: [P.x + 26 * 1.05, F + 6], kna: 1, knb: -1 };
      return rueckwand(R) + buehnenboden(R) + vorn + puppe(beine) + (f < 80 ? blumen(f) : "") + tuecher + (f >= 62 && saum > 700 ? blumen(f) : "") + (f < 62 ? portal(R) : portal(R));
    }
    // dahinter: der Vorhang von hinten, davor das Gerät ohne Rückwand
    return `<g transform="translate(960 600) scale(${r1(100 * mische(0.9, 1, z)) / 100}) translate(-960 -600)">` + bahnstoff(-120, 2040, -80, 780, 30, R, { tief: 12, w: 4 }) + linie("M-120,60H2040M-120,84H2040", 5) + vieleck([[-140, 786], [2060, 786], [2300, 1200], [-380, 1200]], WEISS, 5) + linie(Array.from({ length: 15 }, (_, i) => `M${r1(mische(-140, 2060, i / 14))},786L${r1(mische(-380, 2300, i / 14))},1200`).join(""), 2.5) + innen(f) + "</g>" + tuecher;
  });
})();

/* ---- 458 Triangel ---- */
const p44Triangel = (() => {
  const R = "url(#p44d-r)", F = 868, L = 124, PLING = 178;
  const podest = eck(700, 706, 520, 130, WEISS, 6) + `<rect x="706" y="800" width="508" height="32" fill="${R}"/>` + vieleck([[700, 706], [1220, 706], [1186, 672], [734, 672]], WEISS, 6);
  return effekt(258, blatt0("p44d-r", rueckwand(R) + buehnenboden(R) + podest), f => {
    const laut = f < L, t = laut ? f : L, schlag = q => Math.pow(Math.abs(Math.sin(Math.PI * (t / 20 + q))), 0.7), bebt = laut ? 5 * Math.sin(f * 2.2) : 0, ruhig = weg(f, L, 10), klang = f >= PLING;
    // Pauke links
    const mi = laut ? "froh" : klang ? "zu" : f < L + 16 ? "staunt" : "rechts", A = { wer: "b", bild: "0" + mi, x: 440, y: F - 14, m: 1.02, hoch: laut ? 7 * schlag(0) : 0 }, hl = laut ? 1 - schlag(0) : 0.2, hr = laut ? 1 - schlag(0.5) : 0.2;
    const pauke = `<g transform="translate(440 ${r1(716 + bebt * 0.5)})">${linie("M-120,60L-150,172M120,60L150,172", 10)}<path d="M-168,-30V40C-168,130 168,130 168,40V-30Z" fill="${WEISS}"${st(6)}/><path d="M60,104C140,90 164,70 164,40V-30H60Z" fill="${R}"/><ellipse cx="0" cy="-30" rx="168" ry="38" fill="${WEISS}"${st(6)}/>${linie("M-140,10V46M-70,28V66M0,34V72M70,28V66M140,10V46", 7)}</g>`;
    const kloepp = (h, ziel) => { const q = h; return [mische(ziel[0], ziel[0] + (ziel[0] < 440 ? -30 : 30), q), mische(ziel[1], ziel[1] - 118, q)]; };
    const z1 = kloepp(hl, [388, 676]), z2 = kloepp(hr, [492, 676]); A.a = [z1[0] - 34, z1[1] - 58]; A.b = [z2[0] + 34, z2[1] - 58]; A.va = A.vb = true; A.ka = -1; A.kb = 1;
    const schlegel = [[A.a, z1], [A.b, z2]].map(([h, z]) => linie(`M${r1(h[0])},${r1(h[1])}L${r1(z[0])},${r1(z[1] - 8)}`, 9) + kreis(z[0], z[1] - 12, 17, WEISS, 5)).join("");
    // Becken rechts
    const zus = laut ? Math.pow(Math.abs(Math.cos(Math.PI * t / 20)), 0.6) : 0.55, B = { wer: "a", bild: "0" + (laut ? "froh" : klang ? "zu" : f < L + 16 ? "staunt" : "links"), x: 1490, y: F - 14, m: 1.02, hoch: laut ? 7 * schlag(0.5) : 0 }, ab = mische(18, 118, zus);
    B.a = [1490 - ab, 640 - B.hoch]; B.b = [1490 + ab, 640 - B.hoch]; B.va = B.vb = true; B.ka = -1; B.kb = 1;
    const becken = s => `<g transform="translate(${r1(1490 + s * ab)} ${r1(640 - B.hoch)}) rotate(${r1(s * 8)})"><ellipse cx="${-s * 14}" cy="0" rx="22" ry="104" fill="${WEISS}"${st(6)}/><ellipse cx="${-s * 10}" cy="0" rx="12" ry="66" fill="none"${st(3)}/><path d="M${-s * 4},-32Q${s * 22},0 ${-s * 4},32" fill="${WEISS}"${st(5)}/></g>`;
    // Triangel in der Mitte, erhöht
    const hol = weg(f, 146, 14), stoss = weg(f, PLING - 8, 8), D = { bild: "0" + (laut ? (f % 60 < 30 ? "rechts" : "links") : f < 146 ? "ruhig" : klang ? "froh" : "ernst"), x: 960, y: 690, m: 0.98 };
    D.a = [842, 402]; const an = [886, 516]; D.b = laut ? am(D, 86, -118) : punkt(punkt(am(D, 86, -118), [1052, 452], hol), [992, 500], stoss - weg(f, PLING + 3, 12) * 0.8); D.kb = -1; D.va = false; D.ka = 1;
    const schw = klang ? 5 * Math.sin((f - PLING) * 0.9) * Math.exp(-(f - PLING) / 22) : laut ? 2 * Math.sin(f * 0.3) : 0, stab = punkt([D.b[0], D.b[1]], an, 0.98), li = D.b[0] < 1040 && !laut ? [an[0] + 6 + (1 - stoss) * 50, an[1] - (1 - stoss) * 70] : [D.b[0] - 10, D.b[1] - 92];
    const tri = `<g transform="translate(842 412) rotate(${r1(schw)})">${linie("M0,0V34", 4)}<path d="M-66,150L0,34L66,150H-34" fill="none"${st(klang ? 19 : 13, ' stroke-linecap="round"')}/>${klang ? `<path d="M-66,150L0,34L66,150H-34" fill="none" stroke="${GRUEN}" stroke-width="10" stroke-linecap="round"/>` : `<path d="M-66,150L0,34L66,150H-34" fill="none" stroke="${WEISS}" stroke-width="4" stroke-linecap="round"/>`}</g>`;
    // Lärm: Zacken um Pauke und Becken; Klang: ein ruhiger Ring
    const zacken = (x, y, r0, q) => { const k = Math.floor(f / 3), n = 15; return vieleck(Array.from({ length: n * 2 }, (_, i) => { const w = PI2 * i / (2 * n), r = i % 2 ? r0 : r0 + 56 + 60 * zufall(k * 31 + i + q); return [x + r * 1.08 * Math.cos(w), y + r * 0.92 * Math.sin(w)]; }), "none", 7); };
    const laerm = laut && f > 6 ? zacken(440, 560, 268, 1) + zacken(1490, 560, 268, 7) : "";
    const ring = klang ? [0, 1, 2].map(i => { const u = anteil(f, PLING + i * 9, 40); return u > 0 && (u < 1 || i === 9) ? `<ellipse cx="842" cy="524" rx="${r1(90 + 560 * u)}" ry="${r1(90 + 330 * u)}" fill="none"${st(5 * (1 - u) + 2)}/>` : ""; }).join("") : "";
    const stern = klang ? funken(842, 524, 108, f > PLING + 8 ? 140 : 164, 0, 1, 10, 6) : "";
    return laerm + ring + puppe(D) + tri + stern + linie(`M${r1(D.b[0])},${r1(D.b[1])}L${r1(li[0])},${r1(li[1])}`, 8, ' stroke-linecap="round"') + greifarm(am(D, 57, -243), D.b, D.m, -1) + greifarm(am(D, -57, -243), D.a, D.m, 1) + puppe(A) + pauke + greifarm(am(A, -57, -243), A.a, A.m, -1) + greifarm(am(A, 57, -243), A.b, A.m, 1) + schlegel + kreis(...A.a, 21.5, WEISS, STRICH) + kreis(...A.b, 21.5, WEISS, STRICH) + puppe(B) + becken(-1) + becken(1) + portal(R);
  });
})();

/* ---- 386 Zaubertrick von hinten ---- */
const p44Zaubertrick = (() => {
  const R = "url(#p44e-r)";
  return effekt(258, blatt0("p44e-r", ""), f => {
    const phi = -Math.PI * weg(f, 122, 58), c = Math.cos(phi), s = Math.sin(phi), grad = phi * 180 / Math.PI;
    const P = (X, Y, Z) => [960 + X * c + Z * s, 812 + (-X * s + Z * c) * 0.32 - Y], tiefe = (X, Z) => -X * s + Z * c;
    // Quader in der Manege: vier Seiten, sichtbar ist, was zur Kamera zeigt
    const quader = (X, Z, b, t, y, h, { oben = true, seite = () => WEISS, auf = () => "", w = 6 } = {}) => {
      const e = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => [X + i * b / 2, Z + j * t / 2]), n = [[0, 1], [1, 0], [0, -1], [-1, 0]]; let o = "";
      n.forEach(([nx, nz], i) => { if (tiefe(nx, nz) <= 0.02) return; const p = e[i], q = e[(i + 1) % 4]; o += vieleck([P(p[0], y, p[1]), P(q[0], y, q[1]), P(q[0], y + h, q[1]), P(p[0], y + h, p[1])], seite(i), w) + auf(i, (u, v) => P(p[0] + (q[0] - p[0]) * u, y + h * v, p[1] + (q[1] - p[1]) * u)); });
      return o + (oben ? vieleck(e.map(([a, d]) => P(a, y + h, d)), oben === true ? WEISS : oben, w) : "");
    };
    const rahmen = (E, u0, v0, u1, v1, fill, w = 5) => vieleck([E(u0, v0), E(u1, v0), E(u1, v1), E(u0, v1)], fill, w);
    // Ablauf des Tricks
    const TI = 156, KO = 206, rein = weg(f, 26, 12), zu = weg(f, 44, 10), tuer = weg(f, 78, 10), raus = f >= 60, deckel = 1 - zu;
    const rx = raus ? 0 : -34 * (1 - weg(f, 14, 12)), wy = raus ? mische(TI + 10, 96, fall(f, 60, 14)) : mische(mische(330, TI + KO + 26, weg(f, 8, 14)), TI + 8, rein), wz = raus ? -162 : 0, wuerfel = () => quader(rx, wz, 92, 92, wy, 92, { seite: () => f >= 172 ? GRUEN : WEISS, oben: f >= 172 ? GRUEN : WEISS, w: 5 });
    const teile = [];
    // Tisch mit Tuch, hinten ein Bord
    const tisch = quader(0, 0, 360, 220, 0, TI, { auf: (i, E) => i === 2 ? rahmen(E, 0.06, 0.1, 0.94, 0.86, R) + linie(`M${E(0.06, 0.5).map(r1)}L${E(0.94, 0.5).map(r1)}`, 5) : linie([0.2, 0.4, 0.6, 0.8].map(u => `M${E(u, 0.03).map(r1)}L${E(u, 0.8).map(r1)}`).join(""), 3) + linie(`M${E(0, 0.84).map(r1)}L${E(1, 0.84).map(r1)}`, 4) });
    const bord = quader(0, -166, 250, 112, 66, 26, { w: 5 }), stuetze = quader(0, -166, 40, 40, 0, 66, { w: 5 });
    const kiste = (() => {
      const innenleer = f >= 60, o = quader(0, 0, 300, 180, TI, KO, {
        oben: deckel > 0.02 ? R : WEISS,
        auf: (i, E) => i === 0 ? (tuer > 0 ? rahmen(E, 0.1, 0.08, 0.9, 0.92, R) + linie(`M${E(0.1, 0.08).map(r1)}L${E(0.24, 0.24).map(r1)}V${r1(E(0.24, 0.78)[1])}L${E(0.1, 0.92).map(r1)}M${E(0.9, 0.08).map(r1)}L${E(0.76, 0.24).map(r1)}V${r1(E(0.76, 0.78)[1])}L${E(0.9, 0.92).map(r1)}M${E(0.24, 0.24).map(r1)}L${E(0.76, 0.24).map(r1)}`, 3) : linie(`M${E(0.1, 0.08).map(r1)}L${E(0.9, 0.08).map(r1)}L${E(0.9, 0.92).map(r1)}L${E(0.1, 0.92).map(r1)}Z`, 4) + stern(...E(0.5, 0.5), 52, c)) : i === 2 ? (innenleer ? rahmen(E, 0.12, 0.04, 0.88, 0.8, PAPIER) + linie(`M${E(0.12, 0.04).map(r1)}L${E(0.26, 0.2).map(r1)}L${E(0.74, 0.2).map(r1)}L${E(0.88, 0.04).map(r1)}`, 3) : "") : stern(...E(0.5, 0.5), 44, Math.abs(s))
      });
      // Türblatt vorn, offen nach unten; Klappe hinten, hängt am unteren Scharnier
      const blatt = tuer > 0 && tiefe(0, 1) > 0 ? (() => { const w = tuer * Math.PI * 0.86, z = 92 + 165 * Math.sin(w), y = TI + 18 + 165 * Math.cos(w); return vieleck([P(-120, TI + 18, 92), P(120, TI + 18, 92), P(120, y, z), P(-120, y, z)], WEISS, 5); })() : "";
      const schw = f >= 60 ? 0.16 * Math.sin((f - 172) * 0.32) * Math.exp(-Math.max(f - 172, 0) / 24) : 0, klappe = f >= 60 && tiefe(0, -1) > 0 ? (() => { const w = 2.55 + schw, z = -92 - 176 * Math.sin(w), y = TI + 10 + 176 * Math.cos(w); return [z, vieleck([P(-114, TI + 10, -92), P(114, TI + 10, -92), P(114, y, z), P(-114, y, z)], WEISS, 5) + linie(`M${P(-14, mische(TI + 10, y, 0.8), mische(-92, z, 0.8)).map(r1)}L${P(14, mische(TI + 10, y, 0.8), mische(-92, z, 0.8)).map(r1)}`, 7)]; })() : [0, ""];
      const dw = deckel * 1.9, dz = -90 + 180 * Math.cos(dw), dy = TI + KO + 180 * Math.sin(dw), dk = vieleck([P(-156, TI + KO, -90), P(156, TI + KO, -90), P(156, dy, dz), P(-156, dy, dz)], WEISS, 6);
      return { o, blatt, klappe: klappe[1], dk };
    })();
    function stern(x, y, g, k) { return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(100 * Math.max(Math.abs(k), 0.05)) / 100} 1)">${vieleck(Array.from({ length: 10 }, (_, i) => { const w = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? g * 0.44 : g; return [q * Math.cos(w), q * Math.sin(w)]; }), WEISS, 5)}</g>`; }
    const vornsicht = c > 0;
    const satz = vornsicht ? (raus ? stuetze + bord + wuerfel() : "") + tisch + (deckel > 0.02 ? kiste.dk : "") + (!raus && wy > TI + KO - 60 ? "" : "") + kiste.o + (deckel <= 0.02 ? "" : "") + kiste.blatt : tisch + kiste.o + stuetze + bord + kiste.klappe + wuerfel();
    // Der Würfel über der Kiste: untere Hälfte verdeckt die Vorderwand
    const oben = !raus && f < 44 ? `<clipPath id="p44e-c"><path d="M0,0H1920V${r1(P(0, TI + KO, 90)[1] - 3)}H0Z"/></clipPath><g clip-path="url(#p44e-c)">${wuerfel()}</g>` : "";
    teile.push([0, satz + oben]);
    // Menschen: Blickrichtung dreht mit der Kamera
    const person = (o, X, Z, th, mi) => { let w = ((th + grad + 180) % 360 + 360) % 360 - 180; w = Math.round(w / 45) * 45; const [x, y] = P(X, 0, Z), aw = Math.abs(w), sp = w < 0 && aw < 180; return { ...o, bild: aw >= 135 ? String(aw) : aw + mi, x, y, sp, m: 1 }; };
    const Z = person({ wer: "b" }, -246, 72, 0, f < 60 ? "ruhig" : f < 122 ? "froh" : "ernst"), geste = weg(f, 52, 8) - weg(f, 72, 8), stolz = weg(f, 86, 12) - weg(f, 114, 10);
    if (c > 0.98) {
      const w = P(rx - 44, Math.max(wy, TI + KO + 22) + 30, 46); Z.b = f < 36 ? [w[0] - 12, w[1]] : punkt(punkt(punkt([P(-44, 0, 46)[0] - 12, P(0, TI + KO + 52, 46)[1]], am(Z, 86, -118), weg(f, 36, 12)), am(Z, 132, -190), geste), am(Z, 128, -300), stolz);
      Z.a = punkt(am(Z, -86, -118), am(Z, -140, -300), stolz); Z.vb = true; Z.kb = -1;
    }
    const mi = f < 76 ? "ruhig" : f < 122 ? "staunt" : f < 196 ? "staunt" : "froh", hoch = weg(f, 80, 10) - weg(f, 176, 14), Z1 = person({}, -560, 250, -170, mi), Z2 = person({ wer: "a" }, 540, 262, 170, f >= 196 ? "ernst" : mi);
    for (const [q, d] of [[Z1, 0], [Z2, 3]]) if (hoch > 0 && (q.bild === "180" || q.bild[0] === "0")) { q.a = punkt(am(q, -86, -118), am(q, -122, -288), hoch); q.b = punkt(am(q, 86, -118), am(q, 122, -288), hoch); q.hoch = sprung(f, 80 + d, 12, 26); }
    if (f >= 200) { const q = weg(f, 200, 12); if (Z1.bild[0] === "0") Z1.a = punkt(am(Z1, -86, -118), am(Z1, -128, -170), q); }
    teile.push([tiefe(-246, 72), puppe(Z)], [tiefe(-560, 250), puppe(Z1)], [tiefe(540, 262), puppe(Z2)]);
    teile.sort((a, b) => a[0] - b[0]);
    const v = (-phi * 640) % 124, falten = bahnstoff(-260 + v, 2230 + v, -40, 640, 40, R, { tief: 12, w: 4 });
    return falten + `<ellipse cx="960" cy="812" rx="1120" ry="330" fill="${WEISS}"${st(7)}/><ellipse cx="960" cy="812" rx="1040" ry="296" fill="${PAPIER}"${st(4)}/>` + teile.map(t => t[1]).join("");
  });
})();

/* ---- 388 Reservierte Reihe ---- */
const p44Reihe = (() => {
  const R = "url(#p44f-r)", F = 884, FX = [470, 1450], FY = [96, 596];
  const st5 = (x, y, g) => vieleck(Array.from({ length: 10 }, (_, i) => { const w = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? g * 0.44 : g; return [x + q * Math.cos(w), y + q * Math.sin(w)]; }), WEISS, 4);
  const stuhl = x => linie(`M${x - 84},742V${F + 10}M${x + 84},742V${F + 10}M${x - 66},700V${F - 22}M${x + 66},700V${F - 22}`, 10) + eck(x - 78, 506, 156, 150, WEISS, 6) + linie(`M${x - 62},656V724M${x + 62},656V724`, 10) + `<rect x="${x - 72}" y="${628}" width="144" height="22" fill="${R}"/>` + vieleck([[x - 72, 696], [x + 72, 696], [x + 96, 742], [x - 96, 742]], WEISS, 6) + eck(x - 96, 742, 192, 20, WEISS, 6);
  const schild = x => vieleck([[x - 46, 732], [x + 46, 732], [x + 36, 640], [x - 36, 640]], WEISS, 5) + vieleck([[x + 36, 640], [x + 46, 732], [x + 58, 722], [x + 46, 640]], R, 4) + st5(x, 686, 30);
  const X = [156, 480, 804, 1116, 1440, 1764], kordel = [60, 660, 1260, 1860].map(x => eck(x - 9, 770, 18, 196, WEISS, 5) + kreis(x, 762, 17, WEISS, 5) + vieleck([[x - 50, 986], [x + 50, 986], [x + 34, 962], [x - 34, 962]], WEISS, 5)).join("") + [60, 660, 1260].map(x => `<path d="M${x + 14},790Q${x + 300},930 ${x + 586},790" fill="none" stroke="${INK}" stroke-width="22"/><path d="M${x + 14},790Q${x + 300},930 ${x + 586},790" fill="none" stroke="${WEISS}" stroke-width="13"/>`).join("");
  return effekt(256, blatt0("p44f-r", ""), f => {
    const abend = f >= 128, uhr = weg(f, 98, 56), zeit = 2.2 + 4 * uhr, mitte = anteil(f, 12, 52), x = mische(300, 960, mitte), geht = mitte < 1;
    // draußen: Straße mit Häusern, am Abend im Raster
    const haeuser = eck(430, 250, 250, 360, WEISS, 5) + vieleck([[410, 250], [555, 150], [700, 250]], WEISS, 5) + eck(1180, 210, 330, 400, WEISS, 5) + linie("M1180,210l165,-90l165,90", 5) + [[480, 300], [580, 300], [480, 420], [580, 420], [1230, 270], [1330, 270], [1230, 390], [1330, 390]].map(([a, b]) => eck(a, b, 54, 70, abend && (a + b) % 4 ? PAPIER : WEISS, 4)).join("");
    const P = { bild: geht ? "G90ruhig" : f < 82 ? "0links" : f < 98 ? "0rechts" : f < 160 ? (f % 34 < 17 ? "0ruhig" : "0links") : f < 214 ? "0froh" : "0sorge", i: gangbild(x, 172), x, y: 770, m: 1.24 }, ans = weg(f, 84, 14), blatt = weg(f, 164, 16);
    if (!geht) { P.a = punkt(punkt(am(P, -86, -118), [832, 452], ans), [836, 470], blatt); P.b = punkt(punkt(am(P, 86, -118), [1088, 452], ans), [1084, 470], blatt); P.va = P.vb = true; P.ka = -1; P.kb = 1; if (f < 84) P.va = P.vb = undefined; }
    const by = mische(660, 484, blatt), zettel = blatt > 0 ? eck(838, by - 74, 244, 178, WEISS, 6) + `<g transform="translate(960 ${r1(by)})">${kreis(0, 0, 38, f >= 180 ? GRUEN : WEISS, 6)}${eck(-17, 36, 34, 26, WEISS, 5)}${linie("M-17,49H17", 4)}${linie("M-62,0h-20M62,0h20M-46,-42l-14,-13M46,-42l14,-13M0,-56v-14", 6)}</g>` : "";
    if (blatt > 0) { P.a = [840, by + 6]; P.b = [1080, by + 6]; if (blatt < 0.6) { P.a = punkt([832, 452], P.a, blatt / 0.6); P.b = punkt([1088, 452], P.b, blatt / 0.6); } }
    const aussen = `<clipPath id="p44f-c"><rect x="${FX[0]}" y="${FY[0]}" width="${FX[1] - FX[0]}" height="${FY[1] - FY[0]}"/></clipPath><g clip-path="url(#p44f-c)"><rect x="${FX[0]}" y="${FY[0]}" width="980" height="500" fill="${abend ? R : PAPIER}"/>${abend ? kreis(1080, 170, 34, WEISS, 5) : ""}${haeuser}${puppe(blatt > 0 ? { ...P, davor: "" } : P)}${zettel}${blatt > 0 ? [P.a, P.b].map((h, i) => kreis(...h, 25, WEISS, 5)).join("") : ""}</g>`;
    const spiegel = linie("M520,210l70,-80M540,260l130,-148", 4);
    const fenster = `<path d="M${FX[0] - 26},${FY[0] - 26}H${FX[1] + 26}V${FY[1] + 26}H${FX[0] - 26}ZM${FX[0]},${FY[0]}V${FY[1]}H${FX[1]}V${FY[0]}Z" fill="${WEISS}"${st(6)}/>` + eck(FX[0] - 50, FY[1] + 22, FX[1] - FX[0] + 100, 26, WEISS, 6);
    const wz = zeit / 12 * PI2, wm = (zeit % 1) * PI2, uhrwerk = kreis(236, 250, 104, WEISS, 7) + Array.from({ length: 12 }, (_, i) => linie(`M${r1(236 + 92 * Math.sin(PI2 * i / 12))},${r1(250 - 92 * Math.cos(PI2 * i / 12))}L${r1(236 + 78 * Math.sin(PI2 * i / 12))},${r1(250 - 78 * Math.cos(PI2 * i / 12))}`, i % 3 ? 4 : 8)).join("") + linie(`M236,250L${r1(236 + 48 * Math.sin(wz))},${r1(250 - 48 * Math.cos(wz))}`, 11) + linie(`M236,250L${r1(236 + 72 * Math.sin(wm))},${r1(250 - 72 * Math.cos(wm))}`, 7) + kreis(236, 250, 7, INK, 0);
    return aussen + spiegel + fenster + uhrwerk + `<rect x="0" y="800" width="1920" height="300" fill="${WEISS}"/>` + linie("M0,800H1920M0,776H1920", 5) + linie([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `M${mische(120, 1800, i / 8)},800L${mische(-260, 2180, i / 8)},1080`).join(""), 2.5) + `<g transform="translate(0 34)">${X.map(q => stuhl(q) + schild(q)).join("")}${kordel}</g>`;
  });
})();

/* ---- Festplatz: Himmel, Zelte, Wimpel, Boden ---- */
const wimpel = (x0, y0, x1, y1, durch, n) => { const P = u => [mische(x0, x1, u), mische(y0, y1, u) + 4 * durch * u * (1 - u)]; return linie(weich(Array.from({ length: 13 }, (_, i) => P(i / 12)), false), 4) + Array.from({ length: n }, (_, i) => { const a = P((i + 0.18) / n), b = P((i + 0.82) / n); return vieleck([a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 46]], WEISS, 4); }).join(""); };
const zelt = (x, y, b, h, r) => { const n = 6, d = b / n; let s = ""; for (let i = 0; i < n; i++) s += vieleck([[x, y - h], [x - b / 2 + i * d, y - h * 0.52], [x - b / 2 + (i + 1) * d, y - h * 0.52]], i % 2 ? r : WEISS, 3.5) + eck(x - b / 2 + 14 + i * (d - 28 / n), y - h * 0.46, d - 28 / n, h * 0.46, WEISS, 3.5) + `<path d="M${r1(x - b / 2 + i * d)},${r1(y - h * 0.52)}v${r1(h * 0.07)}Q${r1(x - b / 2 + (i + 0.5) * d)},${r1(y - h * 0.38)} ${r1(x - b / 2 + (i + 1) * d)},${r1(y - h * 0.45)}v${r1(-h * 0.07)}Z" fill="${i % 2 ? r : WEISS}"${st(3.5)}/>`; return s + linie(`M${x},${y - h}v-44`, 4) + vieleck([[x, y - h - 44], [x + 40, y - h - 32], [x, y - h - 20]], WEISS, 3.5); };
const wiese = (y, r) => `<rect x="0" y="${y}" width="1920" height="${1080 - y}" fill="${WEISS}"/>` + linie(`M0,${y}H1920`, 5) + linie(Array.from({ length: 26 }, (_, i) => { const a = 40 + 1840 * zufall(i * 3), b = y + 30 + (1040 - y - 30) * zufall(i * 3 + 1); return `M${r1(a)},${r1(b)}h${r1(24 + 40 * zufall(i * 3 + 2))}`; }).join(""), 3.5);

/* ---- 412 Seiltanz mit Netz ---- */
const p44Seiltanz = (() => {
  const R = "url(#p44g-r)", Y = 392, L = [236, 1684], F = 884;
  const mast = x => linie(`M${x},${Y - 40}V${F}`, 18) + linie(`M${x},${Y - 40}V${F}`, 9).replace(INK, WEISS) + linie(Array.from({ length: 9 }, (_, i) => `M${x - 26},${Y + 56 + i * 50}h52`).join(""), 6) + eck(x - 78, Y + 8, 156, 20, WEISS, 6) + linie(`M${x},${Y - 40}L${x < 960 ? -30 : 1950},${F - 60}`, 4);
  const grund = blatt0("p44g-r", zelt(520, 790, 330, 220, R) + zelt(1410, 790, 380, 250, R) + wiese(790, R) + wimpel(-20, -10, 960, -14, 26, 13) + wimpel(960, -14, 1940, -10, 26, 13) + mast(L[0]) + mast(L[1]));
  /* Füße: [ab, Dauer, Ort] abwechselnd fern und nah */
  const S1 = [[14, 14, 420], [34, 16, 452], [58, 14, 470], [80, 16, 498], [104, 16, 516], [126, 14, 540]], S2 = [[176, 12, 690], [188, 12, 850], [200, 12, 1010], [212, 12, 1170], [224, 12, 1300]];
  const schritte = f => { const p = [396, 420], h = [0, 0], st_ = [...S1, ...S2]; st_.forEach(([ab, n, z], i) => { const j = i % 2; if (f >= ab) { const u = i < 6 ? weg(f, ab, n) : anteil(f, ab, n); h[j] = u < 1 ? (i < 6 ? 16 : 62) * Math.sin(Math.PI * u) : 0; p[j] = mische(p[j], z, u); } }); return { a: [p[0], h[0]], b: [p[1], h[1]] }; };
  return effekt(268, grund, f => {
    const m = 0.78, s = schritte(f), mut = weg(f, 160, 12), zittert = (1 - mut) * (1 - 0.6 * weg(f, 146, 12)), x = (s.a[0] + s.b[0]) / 2, u = (x - L[0]) / (L[1] - L[0]), tief = 26 + 60 * 4 * u * (1 - u) + 3 * Math.sin(f * 0.9) * zittert, seily = q => q < x ? mische(Y, Y + tief, (q - L[0]) / (x - L[0])) : mische(Y + tief, Y, (q - x) / (L[1] - x));
    const kipp_ = zittert * (6 * Math.sin(f * 0.21) + 3 * Math.sin(f * 0.47)), sp = Math.min(s.a[1], s.b[1]), fertigf = weg(f, 244, 12), Fy = q => seily(q[0]) - 29 * m - q[1];
    const P = { bild: "L90" + (f < 22 ? "sorge" : f < 142 ? (f % 50 < 30 ? "sorge" : "runter") : f < 160 ? "runter" : "froh"), x, y: seily(x) - 29 * m, m, dreh: kipp_ + 5 * mut * (1 - fertigf), hoch: -12 * m * zittert + 6 * mut * Math.abs(Math.sin((f - 176) * Math.PI / 12)) * (f > 176 && f < 236) };
    P.fa = [s.a[0], Fy(s.a)]; P.fb = [s.b[0], Fy(s.b)]; P.kippa = -s.a[1] * 0.3; P.kippb = -s.b[1] * 0.3;
    // Stange quer zum Seil: von der Seite verkürzt und schräg im Bild
    const h0 = am(P, 62, -196), h1 = am(P, 0, -352), h = punkt(h0, h1, fertigf), w = (-14 + kipp_ * 2.4 + 6 * Math.sin((f - 176) * 0.26) * mut * (1 - fertigf)) * Math.PI / 180, S = 250, stange = [[h[0] - S * Math.cos(w), h[1] - S * Math.sin(w) + 12], [h[0] + S * Math.cos(w), h[1] + S * Math.sin(w) + 12]];
    const jubelt = fertigf > 0.4, griff = q => [h[0] + q * Math.cos(w), h[1] + q * Math.sin(w) - 2]; if (jubelt) { P.bild = "L0froh"; P.a = griff(-104 * m); P.b = griff(104 * m); P.va = P.vb = true; P.ka = -1; P.kb = 1; P.kna = 1; P.knb = -1; } else { P.a = [h[0] - 10, h[1]]; P.b = [h[0] + 22, h[1] - 4]; P.vb = false; P.va = true; P.ka = 1; P.kb = 1; P.kna = P.knb = -1; } const holm = `<path d="M${stange[0].map(r1)}Q${r1(h[0])},${r1(h[1] - 14)} ${stange[1].map(r1)}" fill="none"${st(13, ' stroke-linecap="round"')}/><path d="M${stange[0].map(r1)}Q${r1(h[0])},${r1(h[1] - 14)} ${stange[1].map(r1)}" fill="none" stroke="${WEISS}" stroke-width="5" stroke-linecap="round"/>`; if (fertigf < 0.4) P.davor = holm;
    const seil_ = linie(`M${L[0]},${Y}L${r1(x)},${r1(Y + tief)}L${L[1]},${Y}`, 9);
    // Netz: 28 Maschenfelder, die Lücke in der Mitte schließt sich
    const NX = [330, 1590], n = 30, zu = Math.min(1, [22, 46, 70, 94, 118].reduce((v, ab) => v + 0.2 * weg(f, ab, 14), 0)), luecke = 4.6 * (1 - zu), fed = f > 118 ? 7 * Math.sin((f - 132) * 0.35) * Math.exp(-Math.max(f - 132, 0) / 16) * (f > 132) : 0;
    const N = (i, v) => { const q = i / n; return [mische(NX[0], NX[1], q) + (v - 0.5) * (q - 0.5) * 90, mische(640, 720, v) + 4 * (34 + fed) * q * (1 - q)]; };
    let mas = "", rand = ""; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { if (i + 1 > 15 - luecke && i < 15 + luecke) continue; mas += `M${N(i, j / 3).map(r1)}L${N(i + 1, (j + 1) / 3).map(r1)}M${N(i, (j + 1) / 3).map(r1)}L${N(i + 1, j / 3).map(r1)}`; }
    for (const v of [0, 1]) { rand += `M${N(0, v).map(r1)}`; for (let i = 1; i <= n; i++) rand += `L${N(i, v).map(r1)}`; }
    const pf = [330, 1590].map((q, i) => linie(`M${q - (i ? -45 : 45)},640V${F - 50}M${q + (i ? -45 : 45) * -0},720`, 0) + linie(`M${N(i * n, 0).map(r1)}V${F - 40}M${N(i * n, 1).map(r1)}V${F + 24}`, 11)).join("");
    const eI = Math.max(luecke, 0.2), hl = N(15 - eI, 0.92), hr = N(15 + eI, 0.92), knuepf = f > 16 && f < 134 ? Math.sin(f * 0.55) : 0, blick = f < 134 ? "ernst" : f < 156 ? "froh" : "rauf", jub = f > 236 ? weg(f, 236, 12) : 0;
    const A = { wer: "b", bild: "45" + (jub ? "froh" : blick), x: 816, y: F + 26, m: 0.86 }, B = { wer: "a", bild: "45" + (jub ? "froh" : blick), x: 1104, y: F + 26, m: 0.86, sp: true }, los = weg(f, 140, 14);
    A.b = punkt(punkt([hl[0] + 6, hl[1] + 6 * knuepf], am(A, 62, -122), los), am(A, 74, -370), jub); A.a = punkt([hl[0] - 34, hl[1] + 8 - 8 * knuepf], am(A, -66, -104), los); A.vb = f < 146;
    B.b = punkt(punkt([hr[0] - 6, hr[1] - 6 * knuepf], am(B, 62, -122), los), am(B, 74, -370), jub); B.a = punkt([hr[0] + 34, hr[1] + 8 + 8 * knuepf], am(B, -66, -104), los); B.vb = f < 146;
    const kn = N(15, 1), knoten = f >= 132 ? `<g transform="translate(${r1(kn[0])} ${r1(kn[1])}) rotate(45)">${eck(-17, -17, 34, 34, GRUEN, 5)}</g>` + (f < 146 ? funken(...kn, 36, 62, 0, 1, 8, 6) : "") : "";
    return pf + linie(mas, 3) + linie(rand, 7) + knoten + seil_ + (fertigf < 0.4 ? "" : holm) + puppe(P) + puppe(A) + puppe(B);
  });
})();

/* ---- 414 Hau den Lukas ---- */
const p44Lukas = (() => {
  const R = "url(#p44h-r)", X = 1120, F = 884, OBEN = 214, UNTEN = 720;
  const skala = Array.from({ length: 9 }, (_, i) => linie(`M${X - 62},${UNTEN - 10 - i * 58}h${i % 2 ? 26 : 40}M${X + 62},${UNTEN - 10 - i * 58}h${i % 2 ? -26 : -40}`, 5)).join("");
  const turm = vieleck([[X - 74, 780], [X + 74, 780], [X + 60, OBEN - 26], [X - 60, OBEN - 26]], WEISS, 6) + vieleck([[X + 34, 778], [X + 72, 778], [X + 58, OBEN - 24], [X + 34, OBEN - 24]], R, 0) + eck(X - 13, OBEN, 26, 540, PAPIER, 5) + skala.replaceAll(`M${X + 62}`, `M${X + 60}`) + eck(X - 150, 780, 300, 96, WEISS, 6) + linie(`M${X - 150},806H${X + 150}`, 4) + `<rect x="${X - 147}" y="846" width="294" height="27" fill="${R}"/>` + eck(X - 90, OBEN - 50, 180, 26, WEISS, 6);
  const grund = blatt0("p44h-r", zelt(300, 790, 420, 300, R) + zelt(1640, 790, 400, 270, R) + wiese(790, R) + wimpel(-20, 60, X - 60, 150, 60, 12) + wimpel(X + 60, 150, 1940, 50, 50, 10) + turm);
  return effekt(258, grund, f => {
    const T1 = 48, T2 = 130, ZUG = 200, KX = 962, KY = 812;                 // Schläge, Zug an der Schnur, Amboss
    const hub = (t, h, auf, ab) => t < 0 ? 0 : t < auf ? h * (1 - Math.pow(1 - t / auf, 2)) : t < auf + 8 ? h : h * (1 - Math.min(Math.pow((t - auf - 8) / ab, 2), 1)), puck = hub(f - T1, 0.52, 20, 22) + hub(f - T2, 0.86, 26, 28), py = mische(UNTEN, OBEN + 30, puck);
    // Hammer: Winkel des Stiels, Hände
    const holt = q => 0.5 - 0.5 * Math.cos(Math.PI * anteil(f, q - 36, 27)), haut = q => Math.pow(anteil(f, q - 7, 7), 2), w1 = f < 84 ? holt(T1) - haut(T1) : holt(T2) - haut(T2), los = weg(f, 162, 18), oben = f < 84 ? holt(T1) : holt(T2), unten = f < 20 ? 0 : 1;
    const ruhe = f < T1 - 7 ? 1 - holt(T1) : f < 84 ? 0 : 0, A = { bild: w1 > 0.05 ? "45muehe" : f < T1 ? "45ernst" : f < 100 ? "45rauf" : f < T2 ? "45ernst" : f < 176 ? "45rauf" : f < ZUG ? "45zweifel" : "45staunt", x: 720, y: F + 10, m: 1.08 };
    A.dreh = -3 * w1 + (f >= T1 && f < 102 ? 8 * (1 - weg(f, 84, 16)) : 0) + (f >= T2 ? 9 * (1 - weg(f, 150, 18)) : 0); A.hoch = w1 > 0 ? 0 : 0;
    const h0 = [828, 700], h1 = [604, 540], u = w1, H = [mische(h0[0], h1[0], u) + 60 * Math.sin(Math.PI * u) * 0.4, mische(h0[1], h1[1], u) - 40 * Math.sin(Math.PI * u)], stehend = weg(f, 152, 20), win = mische(mische(38, -205, u), 74, stehend) * Math.PI / 180, HH = punkt(H, [848, 640], stehend), l = mische(176, 186, stehend);
    const K = [HH[0] + l * Math.cos(win), HH[1] + l * Math.sin(win)], E = [HH[0] - 52 * Math.cos(win), HH[1] - 52 * Math.sin(win)];
    const hammer = linie(`M${E.map(r1)}L${K.map(r1)}`, 19, ' stroke-linecap="round"') + linie(`M${E.map(r1)}L${K.map(r1)}`, 9, ' stroke-linecap="round"').replace(INK, WEISS) + `<g transform="translate(${r1(K[0])} ${r1(K[1])}) rotate(${r1(win * 180 / Math.PI)})">${eck(-42, -70, 84, 140, WEISS, 6)}<rect x="8" y="-66" width="31" height="132" fill="${R}"/>${linie("M-42,-44H42M-42,44H42", 5)}</g>`;
    A.a = [HH[0] - mische(30, 0, u) * Math.cos(win), HH[1] - mische(30, 0, u) * Math.sin(win)]; A.b = [HH[0] + mische(24, -44, u) * Math.cos(win), HH[1] + mische(24, -44, u) * Math.sin(win)]; A.va = true; A.vb = u <= 0.5;
    if (stehend > 0) A.a = punkt(A.a, am(A, -66, -104), stehend);
    A.davor = u > 0.5 ? "" : hammer;
    const amboss = d => vieleck([[KX - 74, KY + d], [KX + 74, KY + d], [KX + 88, KY + 24 + d], [KX - 88, KY + 24 + d]], WEISS, 6) + eck(KX - 50, KY + 24, 100, 40, WEISS, 5) + linie(`M${KX + 60},${KY + 44}H${X - 148}`, 8), druck = Math.max(Math.exp(-Math.abs(f - T1 - 1) / 3) * (f >= T1), Math.exp(-Math.abs(f - T2 - 1) / 3) * (f >= T2)) * 9;
    const stoss = [T1, T2].map(q => f >= q && f < q + 7 ? funken(KX, KY + 6, 92 + (f - q) * 5, 134 + (f - q) * 9, 0.54, 0.96, 7, 8) : "").join("");
    // Glocke und Schnur
    const an = f >= ZUG + 5, t = f - ZUG - 5, schw = an ? 24 * Math.sin(t * 0.62) * Math.exp(-t / 26) : 0, zieht = weg(f, ZUG - 3, 8) - weg(f, ZUG + 14, 14) + 0.7 * (weg(f, ZUG + 30, 8) - weg(f, ZUG + 40, 10));
    const griff = [1292 + 2 * Math.sin(f * 0.07), 590 + 46 * zieht], hebel = [X + 128, OBEN - 78 + 14 * zieht];
    const glocke = linie(`M${X},${OBEN - 50}V${OBEN - 170}M${X},${OBEN - 158}H${X + 60}`, 9) + linie(`M${X + 40},${OBEN - 158}L${hebel.map(r1)}`, 7) + `<g transform="translate(${X} ${OBEN - 168}) rotate(${r1(schw)})"><path d="M-14,4H14V18C52,24 54,66 72,104H-72C-54,66 -52,24 -14,18Z" fill="${an ? GRUEN : WEISS}"${st(6)}/>${linie("M-66,88H66", 4)}<circle cx="${r1(-schw * 0.9)}" cy="112" r="14" fill="${WEISS}"${st(5)}/></g>`;
    const schnur = seil(hebel, griff, 0, 5) + eck(griff[0] - 9, griff[1] - 4, 18, 44, WEISS, 5), klang = an ? [0, 1, 2].map(i => { const v = ((t - i * 5) % 20) / 20; return t > i * 5 && t < 46 ? [-1, 1].map(s => linie(`M${r1(X + s * (104 + i * 34))},${OBEN - 130 - i * 10}Q${r1(X + s * (124 + i * 40))},${OBEN - 104} ${r1(X + s * (104 + i * 34))},${OBEN - 78 + i * 10}`, 8)).join("") : ""; }).join("") : "";
    const C = { wer: "a", bild: "45" + (f < T1 ? "ruhig" : f < 100 ? "rauf" : f < T2 ? "ruhig" : f < 172 ? "rauf" : f < ZUG + 4 ? "ernst" : "froh"), x: 1440, y: F - 6, m: 1.05, sp: true }, fass = weg(f, 176, 16);
    C.b = punkt(am(C, 62, -122), [griff[0] + 4, griff[1] + 20], fass); C.a = f < 176 ? punkt(am(C, -66, -104), am(C, 40, -296), weg(f, 60, 12) - weg(f, 164, 12)) : am(C, -66, -104);
    return glocke + klang + eck(X - 30, py - 15, 60, 30, INK, 0) + eck(X - 24, py - 9, 48, 18, WEISS, 0) + amboss(druck) + (f < 180 ? "" : "") + schnur + puppe(C) + (u > 0.5 ? hammer : "") + puppe(A) + stoss;
  });
})();

/* ---- 373 Riesenrad mit Pedalen ---- */
const p44Riesenrad = (() => {
  const R = "url(#p44i-r)", NX = 1240, NY = 376, RR = 270, F = 884, HALT = 138, KX = 486, KY = 786, m = 1.16;
  const grund = blatt0("p44i-r", zelt(1740, 790, 300, 210, R) + zelt(800, 790, 260, 180, R) + wiese(790, R) + wimpel(-20, 10, 1000, -20, 40, 13));
  const kabine = (x, y, w, innen, haende) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${linie("M0,-4V14M-66,30V150M66,30V150", 5)}${innen}<path d="M-78,140H78L62,228H-62Z" fill="${WEISS}"${st(5)}/>${linie("M-73,164H73", 4)}${haende}${vieleck([[-92, 32], [0, -10], [92, 32]], WEISS, 5)}${[0, 1, 2, 3].map(i => `<path d="M${-92 + i * 46},32h46q-23,32 -46,0Z" fill="${i % 2 ? R : WEISS}"${st(4)}/>`).join("")}</g>`;
  return effekt(270, grund, f => {
    const lauf = q => q < HALT - 24 ? q : HALT - 24 + 24 * (1 - Math.pow(1 - anteil(q, HALT - 24, 28), 2)) * 0.58, t = lauf(f), w = -2.97 + t * 0.0232, k = t * 0.2, steht = f >= HALT + 4;
    const nach = f > HALT - 10 ? 7 * Math.sin((f - HALT + 10) * 0.2) * Math.exp(-(f - HALT + 10) / 34) : 0, gemerkt = f >= 178;
    // Rad
    let sp = "", ring = ""; for (let i = 0; i < 16; i++) { const a = w + i * PI2 / 16; sp += `M${NX},${NY}L${r1(NX + RR * Math.cos(a))},${r1(NY + RR * Math.sin(a))}`; const b = a + PI2 / 16; ring += `M${r1(NX + (RR - 46) * Math.cos(a))},${r1(NY + (RR - 46) * Math.sin(a))}L${r1(NX + RR * Math.cos(b))},${r1(NY + RR * Math.sin(b))}M${r1(NX + RR * Math.cos(a))},${r1(NY + RR * Math.sin(a))}L${r1(NX + (RR - 46) * Math.cos(b))},${r1(NY + (RR - 46) * Math.sin(b))}`; }
    const rad = linie(sp, 5) + linie(ring, 3) + kreis(NX, NY, RR, "none", 8) + kreis(NX, NY, RR - 46, "none", 6);
    const bock = linie(`M${NX},${NY}L${NX - 210},${F}M${NX},${NY}L${NX + 210},${F}`, 24) + linie(`M${NX},${NY}L${NX - 210},${F}M${NX},${NY}L${NX + 210},${F}`, 13).replaceAll(INK, WEISS) + linie(`M${NX - 122},690H${NX + 122}`, 10) + eck(NX - 260, F - 6, 520, 22, WEISS, 6);
    const kab = Array.from({ length: 6 }, (_, i) => {
      const a = w + i * PI2 / 6, x = NX + RR * Math.cos(a), y = NY + RR * Math.sin(a), pend = nach + 2.5 * Math.sin(f * 0.11 + i), g = i === 4 ? "a" : i === 5 ? "b" : null; let innen = "", haende = "";
      if (g !== null) {
        const wink = Math.sin(f * 0.42 + i) * 13, G = { wer: g, bild: "L0" + (!steht ? "froh" : f < 162 + i ? "staunt" : gemerkt ? "runter" : "rauf"), x: 0, y: 262, m: 0.5 }, ruht = weg(f, HALT + 6, 10), s = i === 4 ? -1 : 1;
        const hoch_ = [s * (72 + wink), 74], unten = [s * 46, 140]; G[s < 0 ? "a" : "b"] = punkt(hoch_, unten, ruht); G[s < 0 ? "b" : "a"] = [-s * 46, 140]; G.va = G.vb = false; innen = puppe(G); haende = kreis(-s * 46, 138, 11, WEISS, 4) + (ruht > 0.95 ? kreis(s * 46, 138, 11, WEISS, 4) : "");
      }
      return [y, kabine(x, y, pend, innen, haende)];
    }).sort((a, b) => a[0] - b[0]).map(q => q[1]).join("");
    // Riemen vom Tretrad zur Nabe
    const r0 = 72, r1_ = 46, d = Math.hypot(NX - KX, NY - KY), al = Math.atan2(NY - KY, NX - KX), be = Math.acos((r0 - r1_) / d), T = (x, y, r, a) => [x + r * Math.cos(a), y + r * Math.sin(a)], o0 = T(KX, KY, r0, al - be), o1 = T(NX, NY, r1_, al - be), u0 = T(KX, KY, r0, al + be), u1 = T(NX, NY, r1_, al + be), lauf_ = (t * 12) % 40;
    const riemen = linie(`M${o0.map(r1)}L${o1.map(r1)}M${u1.map(r1)}L${u0.map(r1)}`, 14) + `<path d="M${o0.map(r1)}L${o1.map(r1)}" fill="none" stroke="${WEISS}" stroke-width="6" stroke-dasharray="26 14" stroke-dashoffset="${r1(-lauf_)}"/><path d="M${u1.map(r1)}L${u0.map(r1)}" fill="none" stroke="${WEISS}" stroke-width="6" stroke-dasharray="26 14" stroke-dashoffset="${r1(-lauf_)}"/>`;
    const nabe = kreis(NX, NY, r1_ + 6, WEISS, 7) + kreis(NX, NY, 16, WEISS, 6) + linie([0, 1, 2].map(i => `M${T(NX, NY, 18, w * 1 + i * PI2 / 3).map(r1)}L${T(NX, NY, 46, w + i * PI2 / 3).map(r1)}`).join(""), 5);
    // Tretbock und Person
    const pa = T(KX, KY, 29, k), pb = T(KX, KY, 29, k + Math.PI), an = f >= 186, muede = weg(f, HALT + 6, 14), schnauf = steht ? 4 * Math.sin((f - HALT) * 0.3) * Math.exp(-(f - HALT) / 60) : 0;
    const P = { bild: "L90" + (f < 60 ? "ernst" : f < HALT ? "muehe" : f < 176 ? "zu" : f < 206 ? "ruhig" : "rauf"), x: 436, y: 824 + schnauf, m, dreh: 9 - 7 * muede + (steht ? 0 : 1.6 * Math.sin(k * 2)) };
    P.fa = [pa[0] - 12, pa[1] - 24]; P.fb = [pb[0] - 12, pb[1] - 24]; P.beinvor = true;
    const wisch = weg(f, HALT + 12, 10) - weg(f, 178, 14), griff = [628, 598]; P.a = punkt(griff, am(P, 44, -398), wisch); P.b = [griff[0] + 10, griff[1] - 4]; P.kb = 1; P.ka = wisch > 0.3 ? 1 : undefined;
    const pedal = (p, z) => linie(`M${KX},${KY}L${p.map(r1)}`, 13) + eck(p[0] - 26, p[1] - 6, 52, 13, WEISS, 5);
    const scheibe = kreis(KX, KY, r0, an ? GRUEN : WEISS, 7) + linie([0, 1, 2, 3, 4].map(i => `M${T(KX, KY, 20, k + i * PI2 / 5).map(r1)}L${T(KX, KY, 60, k + i * PI2 / 5).map(r1)}`).join(""), 5) + kreis(KX, KY, 16, WEISS, 5);
    const gestell = linie(`M430,730L${KX},${KY}L622,620M430,730L596,690M430,730L372,${F + 6}M622,620L668,${F + 6}`, 24) + linie(`M430,730L${KX},${KY}L622,620M430,730L596,690M430,730L372,${F + 6}M622,620L668,${F + 6}`, 12).replaceAll(INK, WEISS) + linie(`M622,620V594H650`, 14) + vieleck([[384, 716], [476, 716], [462, 738], [398, 738]], WEISS, 6) + eck(318, F + 2, 404, 24, WEISS, 6);
    const tropfen = f > 70 && f < 176 ? [0, 1].map(i => { const v = ((f + i * 13) % 26) / 26, q = am(P, -52 - 40 * v, -400 + 110 * v * v - 30 * v); return `<path d="M${r1(q[0])},${r1(q[1])}q-9,14 0,18q9,-4 0,-18Z" fill="${WEISS}"${st(4)}/>`; }).join("") : "";
    const blicke = "";
    return bock + rad + riemen + nabe + kab + gestell + pedal(pb) + scheibe.replace("", "") + puppe({ ...P, davor: "" }) + tropfen + blicke;
  });
})();

/* ---- 413 Karussell ---- */
const p44Karussell = (() => {
  const R = "url(#p44j-r)", F = 884, U = 2760, RUNDE = 62;
  // Umgebung: Haus, Zelt, Bäume, Riesenrad, Bude; wiederholt sich je Runde
  const baum = (x, h) => linie(`M${x},790V${790 - h * 0.5}`, 14) + `<path d="${weich([[x - 80, 790 - h * 0.5], [x - 104, 790 - h * 0.72], [x - 62, 790 - h * 0.92], [x, 790 - h], [x + 66, 790 - h * 0.9], [x + 100, 790 - h * 0.7], [x + 78, 790 - h * 0.5], [x, 790 - h * 0.44]])}" fill="${WEISS}"${st(5)}/>`;
  const haus_ = (x, auf, gruen) => eck(x - 170, 470, 340, 330, WEISS, 6) + `<rect x="${x + 104}" y="474" width="62" height="322" fill="${R}"/>` + vieleck([[x - 210, 474], [x, 300], [x + 210, 474]], WEISS, 6) + eck(x + 70, 320, 44, 90, WEISS, 5) + linie(`M${x - 172},456L${x},318L${x + 172},456`, 3) + [-120, 24].map(q => eck(x + q, 520, 92, 82, WEISS, 5) + linie(`M${x + q + 46},520v82M${x + q},561h92`, 4)).join("") + eck(x - 50, 634, 100, 166, auf > 0 ? R : gruen ? GRUEN : WEISS, 6) + (auf > 0 ? vieleck([[x + 50, 634], [x + 50 + 74 * auf, 634 + 26 * auf], [x + 50 + 74 * auf, 800 + 30 * auf], [x + 50, 800]], gruen ? GRUEN : WEISS, 6) : kreis(x - 30, 720, 6, INK, 0)) + eck(x - 72, 800, 144, 16, WEISS, 5);
  const umgebung = (auf, gruen) => haus_(420, auf, gruen) + baum(760, 300) + zelt(1140, 790, 420, 300, R) + baum(1500, 250) + eck(1740, 560, 280, 230, WEISS, 5) + eck(1770, 640, 220, 84, PAPIER, 5) + [0, 1, 2, 3, 4, 5].map(i => `<path d="M${1720 + i * 54},560h54v30q-27,26 -54,0Z" fill="${i % 2 ? R : WEISS}"${st(4)}/>`).join("") + baum(2250, 320) + zelt(2520, 790, 260, 190, R);
  // Wagen am Gestänge, Sitz bei (0, 0), innen: Person
  const wagen = (innen, k) => linie("M0,-420V230", 11) + linie("M0,-420V230", 4).replace(INK, WEISS) + innen + (k ? `<path d="M-128,18H-40V-22H-70L-92,-60H-112L-108,18ZM-128,18L-116,96H112L140,40L70,18Z" fill="${WEISS}"${st(6)}/>` + linie("M-104,58H118", 4) + kreis(-70, 98, 30, WEISS, 6) + kreis(74, 98, 30, WEISS, 6) + kreis(-70, 98, 8, WEISS, 4) + kreis(74, 98, 8, WEISS, 4) : `<path d="M-134,-6L-104,100H92L156,-14L96,12H-100Z" fill="${WEISS}"${st(6)}/>` + linie("M-122,38H132M-112,70H112", 4) + `<path d="M156,-14l-14,-34l34,10Z" fill="${WEISS}"${st(5)}/>`);
  return effekt(270, `<defs>${RASTER("p44j-r")}</defs><rect width="1920" height="1080" fill="${PAPIER}"/>`, f => {
    const AB = 150, STEH = 172, v = U / RUNDE, weit = q => q <= AB ? q * v : AB * v + v * (STEH - AB) * (1 - Math.pow(1 - anteil(q, AB, STEH - AB), 2)) / 2, ziel = weit(STEH), los = weg(f, AB + 4, 34), auf = weg(f, 252, 12);
    const hx = 1470, off = ziel - weit(f) + hx - 420, x0 = ((off % U) + U) % U, bild = f >= STEH ? umgebung(auf, f >= 226) : umgebung(0, false);
    const hinten = [x0 - U, x0, x0 + U].filter(q => q < 1920 + 200 && q > -U - 50).map(q => `<g transform="translate(${r1(q)} 0)">${bild}</g>`).join("");
    // Karussell: Winkel der Sitze, erst mitfahrend (steht im Bild), dann von außen
    const s = mische(1, 0.44, los), cx = mische(960, 372, los), cy = mische(F, 838, los), al = f > AB + 6 ? (f - AB - 6) * 0.052 * Math.min((f - AB - 6) / 20, 1) : 0;
    const aussteigen = f >= AB, bmi = f < 150 ? "froh" : f < 180 ? "staunt" : "froh";
    const sitz = Array.from({ length: 6 }, (_, i) => {
      const a = [0.46, -0.52, -1.55, -2.55, 2.55, 1.5][i] + al, x = 860 * Math.sin(a), t = Math.cos(a), g = 0.8 + 0.2 * t, y = -196 + 74 * t + 30 * Math.sin(f * 0.13 + i * 2.1); let innen = "";
      if (i === 0 && !aussteigen) { const seh = f % RUNDE, na = f > 40 && (x0 > 200 && x0 < 1500); const P = { bild: "L90" + (f < 66 ? "froh" : f < 100 ? (na ? "staunt" : "ruhig") : f < 128 ? "ernst" : "ernst"), x: -6, y: 104, m: 0.96 }; const zeigt = weg(f, 106, 8) - weg(f, 126, 8); P.a = punkt([72, -46], [96, -168], zeigt); P.b = [84, -50]; if (f >= 132) P.hoch = 40 * weg(f, 134, 14); innen = puppe(P); }
      if (i === 1) { const P = { wer: "a", bild: "L90" + bmi, x: -10, y: 108, m: 0.96, sp: false }; P.a = f > 160 && f < 240 ? [40, -230 + 16 * Math.sin(f * 0.5)] : [70, -44]; P.b = [84, -50]; innen = puppe(P); }
      return [t, `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(g * 1000) / 1000})">${wagen(innen, i % 2)}</g>`, i];
    }).sort((a, b) => a[0] - b[0]);
    const saum = Array.from({ length: 16 }, (_, i) => { const a = -1150 + i * 143.75; return `<path d="M${a},-770h143.75v44q-71.9,64 -143.75,0Z" fill="${i % 2 ? R : WEISS}"${st(5)}/>`; }).join("");
    const dach = vieleck([[0, -1210], [-1150, -766], [1150, -766]], WEISS, 6) + [0, 1, 2, 3, 4, 5, 6, 7].filter(i => i % 2).map(i => vieleck([[0, -1210], [-1150 + i * 287.5, -768], [-1150 + (i + 1) * 287.5, -768]], R, 5)).join("") + saum + linie("M0,-1210v-90", 8) + vieleck([[0, -1300], [110, -1268], [0, -1236]], WEISS, 6);
    const saeule = eck(-120, -780, 240, 800, WEISS, 6) + [-1, 0, 1].map(i => eck(i * 76 - 30 + ((al * 60) % 1), -640, 60, 500, i ? PAPIER : WEISS, 4)).join("");
    const boden = `<path d="M-1120,-20V24A1120,124 0 0 0 1120,24V-20Z" fill="${WEISS}"${st(6)}/><ellipse cx="0" cy="-20" rx="1120" ry="118" fill="${WEISS}"${st(6)}/><ellipse cx="0" cy="-20" rx="1060" ry="104" fill="none"${st(3)}/>`;
    const karussell = `<g transform="translate(${r1(cx)} ${r1(cy)}) scale(${r1(s * 1000) / 1000})">${boden}${sitz.filter(q => q[0] < 0).map(q => q[1]).join("")}${saeule}${sitz.filter(q => q[0] >= 0).map(q => q[1]).join("")}${dach}</g>`;
    // Aussteigen, hingehen
    let A = "";
    if (aussteigen) {
      const sx = 960 + 860 * Math.sin(0.46), t1 = anteil(f, AB, 16), gx = bahn(f, sx, [AB, 16, 1290]), dist = 1290, ank = 236, zx = f < 190 ? mische(sx, 1230, weg(f, AB, 18)) : mische(1230, 1372, anteil(f, 190, 42)), y0 = F + 62, y = f < 190 ? mische(F - 90, y0, t1) - 110 * 4 * t1 * (1 - t1) * 0.6 : mische(y0, 842, anteil(f, 190, 42)), m = mische(0.98, 0.84, anteil(f, 190, 42)), geht = f >= 190 && f < 232;
      const P = { bild: f < AB + 18 ? "90ernst" : f < 182 ? "0froh" : f < 190 ? "45ruhig" : geht ? "G90ruhig" : f < 246 ? "135" : "0froh", i: gangbild(zx, 128), x: zx, y: Math.round(y * 10) / 10, m: Math.round(m * 50) / 50 };
      if (f < AB + 16) { P.a = am(P, 60, -250); P.b = am(P, -50, -250); }
      if (P.bild === "135") P.a = punkt(am(P, 66, -104), [1438, 716], weg(f, 234, 8));
      if (f >= 246) { P.b = am(P, 86, -118); P.a = punkt(am(P, -86, -118), am(P, -128, -296 + 14 * Math.sin(f * 0.45)), weg(f, 254, 10)); }
      A = puppe(P);
    }
    return hinten + wiese(790, R) .replace(/<path d="M(?!0,790)[^>]*>/, "") + (f < STEH ? linie(Array.from({ length: 16 }, (_, i) => { const p = (((i * 200 - weit(f) * 1.0) % 3200) + 3200) % 3200 - 300; return `M${r1(p)},${830 + (i * 67) % 200}h130`; }).join(""), 4) : linie(Array.from({ length: 16 }, (_, i) => { const p = (((i * 200 - ziel) % 3200) + 3200) % 3200 - 300; return `M${r1(p)},${830 + (i * 67) % 200}h${r1(mische(130, 40, weg(f, STEH, 1)))}`; }).join(""), 4)) + karussell + A;
  });
})();

Object.assign(EFFEKTE, { p44Mikrofon, p44Enthuellung, p44Vorhang, p44Triangel, p44Zaubertrick, p44Reihe, p44Seiltanz, p44Lukas, p44Riesenrad, p44Karussell });
}
