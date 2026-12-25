/* Paket 13: Bibliothek, Dritte Orte, Musik. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
const KENNUNG = "p13";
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

/* Bücherwand auf der Fläche r = fest: Reihen mit Rücken, x zählt in Zeichenmaß (24 je Bodeneinheit), Unterkante bei y = 0.
   frei: [x0, x1, z0, z1] bleibt leer. */
function ruecken(breit, reihen, hoch, id, frei = [], start = 1) {
  let t = "", n = start * 100;
  for (let q = 0; q < reihen; q++) {
    const z = q * hoch + 2; let x = 1.2;
    while (x < breit - 3) {
      const b = 2.6 + 2.8 * zufall(n), h = (hoch - 3) * (0.72 + 0.26 * zufall(n + 1)), art = Math.floor(5 * zufall(n + 2)); n += 3;
      const zu = frei.find(e => x + b > e[0] && x < e[1] && z + h > e[2] && z < e[3]);
      if (zu) { x = zu[1] + 0.4; continue; }
      if (x + b > breit - 1) break;
      if (zufall(n + 7) > 0.93) { x += b; continue; }
      t += `<rect x="${r1(x)}" y="${r1(-z - h)}" width="${r1(b)}" height="${r1(h)}" fill="${art === 3 ? `url(#${id})` : WEISS}"${st(0.55)}/>`;
      if (art < 2) t += linie(`M${r1(x)},${r1(-z - h + 2)}h${r1(b)}`, 0.55); else if (art === 2) t += linie(`M${r1(x + b / 2)},${r1(-z - h + 2.5)}v${r1(h * 0.45)}`, 0.8);
      x += b;
    }
  }
  return t;
}

/* ---- 80 Regal wird Treppe ------------------------------------------------- */
const TREPPE = [[2, 5.3], [8, 4.45], [17, 3.6], [23, 2.75], [32, 1.9], [38, 1.05]];
const p13Treppe = {
  n: 270,
  baue(svg) {
    const s = this.s = 4.9, R1 = "url(#p13t-r)", L0 = -0.3, L1 = 6.5, Z = 92, B = (L1 - L0) * 24, P = (r, l, z = 0) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p13t-r", `<g transform="translate(1160 500)"><g class="w"></g><g class="a"></g><g class="s"></g><g class="p"></g></g>`);
    for (const k of "wap") this[k] = svg.querySelector("." + k);
    this.st = svg.querySelector(".s");
    const frei = TREPPE.map(([z, l]) => [(L1 - l - 0.85) * 24 - 0.3, (L1 - l) * 24 + 0.3, z - 1, z + 14]); frei.push([(L1 - 2.2) * 24, (L1 - 0.55) * 24, 47, 100]);
    let bretter = ""; for (let q = 0; q <= 6; q++) bretter += eck(0, -q * 15 - 2, B, 2, WEISS, 0.7);
    // unter jeder Stufe liegen Bücher als Stapel
    let stapel = ""; for (const [z, l] of TREPPE) { const u = Math.floor(z / 15) * 15 + 2, x = (L1 - l - 0.85) * 24; if (z > u) stapel += eck(x, -u - 5.4, 20.4, 5.4, WEISS, 0.6) + linie(`M${r1(x + 2)},${-u - 5.4}v5.400M${r1(x + 18)},${-u - 5.4}v5.400`, 0.6); }
    this.w.innerHTML = vieleck([P(0, L0), P(0, L1), P(3, L1), P(3, L0)], PAPIER, 5) + vieleck([P(0, L1), P(3, L1), P(3, L1, -7), P(0, L1, -7)], R1, 5) + vieleck([P(3, L1), P(3, L0), P(3, L0, -7), P(3, L1, -7)], WEISS, 5) +
      kasten(0, L0, 0, 0.7, L1 - L0, Z, s, R1, WEISS, WEISS, 6) + `<g transform="${aufRechts(0.7, L1, 0, s)}">${bretter}${ruecken(B, 6, 15, "p13t-r", frei)}${stapel}${eck((L1 - 2.15) * 24, -88, 38, 38, WEISS, 1)}</g>`;
  },
  zeige(f) {
    const s = this.s, P = (r, l, z = 0) => ipw(r, l, z, s), R1 = "url(#p13t-r)", L1 = 6.5, zu = f >= 258;
    // Fenster: Läden schwingen auf, draußen liegt ein grünes Feld
    const auf = zu ? 0 : feder(f, 196, 20, 0.9), x0 = (L1 - 2.15) * 24;
    let fe = "";
    if (auf > 0) fe = eck(x0 + 2, -86, 34, 34, PAPIER, 0.9) + `<path d="M${r1(x0 + 2)},-52V-62L${r1(x0 + 14)},-69L${r1(x0 + 24)},-63L${r1(x0 + 36)},-71V-52z" fill="${GRUEN}"${st(0.9)}/>` + `<circle cx="${r1(x0 + 27)}" cy="-78" r="3.4" fill="${WEISS}"${st(0.8)}/>`;
    const kl = Math.cos(Math.min(auf, 1.15) * Math.PI * 0.62) * 19, lf = (x, r) => { const q = kl * r, k = Math.abs(19 - Math.abs(kl)) * 0.28; return `<g transform="translate(${r1(x)} 0)">${vieleck([[0, -88], [q, -88 - k], [q, -50 + k], [0, -50]], WEISS, 1)}${[0, 1, 2, 3].map(i => linie(`M${r1(q * 0.18)},${-80 + i * 7.5}L${r1(q * 0.82)},${-80 + i * 7.5}`, 0.8)).join("")}</g>`; };
    setze(this.a, `<g transform="${aufRechts(0.7, L1, 0, s)}">${fe}${lf(x0, 1)}${lf(x0 + 38, -1)}</g>`);
    // Stufen: liegende Bücher schieben sich nacheinander aus der Wand
    let t = "";
    for (let i = 5; i >= 0; i--) {
      const [z, l] = TREPPE[i], u = zu ? 0 : feder(f, 14 + i * 9, 18, 1.1), a = 1.15 * u, g = `<g transform="${aufRechts(0.7 + a, l + 0.85, z + 5.4, s)}">${eck(2, 0, 2.4, 5.4, INK, 0)}${linie("M7,2.700h8", 0.8)}</g>`;
      t += (a > 0.02 ? kasten(0.7, l, z, a, 0.85, 5.4, s, R1, WEISS, WEISS, 4.5) : `<g transform="${aufRechts(0.7, l + 0.85, z + 5.4, s)}">${eck(0, 0, 20.4, 5.4, WEISS, 0.9)}</g>`) + g;
    }
    setze(this.st, t);
    // Die Person steigt hinauf, Stufe für Stufe
    const M = 0.62, geh = zu ? 0 : anteil(f, 74, 112), i = geh * 7, k = Math.min(Math.floor(i), 6), v = i - k, orte = [[6.55, 0], ...TREPPE.map(([z, l]) => [l + 0.42, z + 5.4])], a = orte[k], b = orte[Math.min(k + 1, 6)];
    const h = haus(Math.min(v * 1.25, 1)), l = mische(a[0], b[0], v), z = mische(a[1], b[1], h) + (k < 6 ? 3.4 * Math.sin(Math.PI * Math.min(v * 1.25, 1)) : 0), [x, y] = P(1.32, geh >= 1 ? orte[6][0] : l, geh >= 1 ? orte[6][1] : z);
    const [n, j] = zu || f < 74 ? ["steht135", 0] : geh < 1 ? ["geht135", (i * 6) % 12] : haltung(f, [[186, "steht135"], [206, "steht135>freut135"]]);
    fig(this.p, n, j, x, y, M, { w: 1.5, sp: geh >= 1 && f >= 190 && !zu });
  }
};

/* ---- 81 Buch leiht Mensch aus ------------------------------------------------ */
const p13Verleih = {
  n: 270,
  baue(svg) {
    const R1 = "url(#p13v-r)", F = 884; let r = "";
    // Regal mit drei Fächern, darüber eine Reihe Bücher
    r += eck(100, 196, 960, 660, WEISS, 8) + eck(100, 856, 960, 28, INK, 0);
    for (let i = 0; i < 3; i++) r += eck(122 + i * 312, 336, 292, 498, R1, 5) + eck(122 + i * 312 + 96, 846, 100, 26, WEISS, 4) + linie(`M${122 + i * 312 + 112},859h${[60, 44, 68][i]}`, 5);
    r += `<g transform="translate(112 330) scale(5.6)">${ruecken(167, 1, 22, "p13v-r", [], 5)}</g>`;
    // Tresen
    const th = eck(1290, 640, 380, 244, WEISS, 7) + eck(1262, 612, 436, 34, WEISS, 7) + linie("M1330,700h300M1330,740h300", 4);
    svg.innerHTML = blatt0("p13v-r", `${linie(`M60,${F}H1860`, 5)}${r}<g class="k"></g><g class="a"></g><g class="b"></g>${th}<g class="t"></g><g class="m"></g><g class="p"></g>`);
    for (const k of "kabtmp") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    const F = 884, zu = f >= 256;
    // Das Buch: Deckel mit Gesicht, zwei Beine, ein Arm
    const bx = zu ? 2120 : bahn(f, 2120, [6, 60, 960], [146, 54, 1440], [200, 48, 2160]), geht = (f >= 6 && f < 62) || (f >= 146 && f < 196) || (f >= 200 && f < 248), hin = f < 146, a = f * 0.5, wi = geht ? 0.55 * Math.sin(a) : 0;
    const zeig0 = f >= 84 && f < 118, oy = geht ? -10 * Math.abs(Math.sin(a)) : 0, r = hin ? -1 : 1, by = F - 92 + oy;
    let t = "";
    for (const q of [-1, 1]) t += bein(bx + q * 50, by, bx + q * 50 + q * wi * 70, F - 8 + (geht ? -14 * Math.max(0, Math.sin(a + (q > 0 ? Math.PI : 0))) : 0), r, 11);
    const sch = f >= 62 && f < 146 ? 2 * Math.sin(f * 0.08) : geht ? 3 * Math.sin(a) : 0;
    t += `<g transform="translate(${r1(bx)} ${r1(by)}) rotate(${r1(sch)})"><rect x="-102" y="-318" width="228" height="330"/>${eck(-114, -330, 228, 330, WEISS, 8)}${eck(-114, -330, 34, 330, INK, 0)}${linie("M-56,-46H86M-56,-28H40", 5)}${gesicht(r * 14 + 18, -210, 1.15, f >= 118 ? "froh" : "ruhig", hin ? (f >= 62 && f < 84 ? -0.9 * Math.cos((f - 62) * 0.28) : -0.7) : 0.7, f >= 62 && f < 84 ? 0 : -0.1, f % 70 > 66)}</g>`;
    // Arm: zeigt auf die mittlere Person, reicht ihr dann die Hand
    const px = zu ? 580 : bahn(f, 580, [122, 24, 740], [146, 54, 1190], [200, 48, 1910]), raus = zu ? 0 : weg(f, 122, 24), py = mische(834, F, raus) + (f >= 122 && f < 146 ? -30 * Math.sin(Math.PI * anteil(f, 122, 24)) : 0);
    const sx = bx + (hin ? -114 : -114), sy = by - 150;
    if (zeig0) { const u = weg(f, 84, 10); t += arm([[sx, sy], [mische(sx - 30, sx - 80, u), mische(sy + 70, sy - 10, u)], [mische(sx - 20, sx - 170, u), mische(sy + 130, sy - 40, u)]], 18, 17); }
    else if (f >= 128 && !zu) t += arm([[sx, sy], [(sx + px + 80) / 2 + 6, sy + 44], [Math.min(px + 84, sx - 14), py - 120]], 18, 17);
    else t += arm([[sx + 4, sy], [sx - 30, sy + 66], [sx - 16, sy + 124]], 18, 17);
    setze(this.m, t);
    // Drei Personen im Regal; die mittlere meldet sich und wird mitgenommen
    const andere = (g, wer, x) => { const [n, i] = haltung(zu ? 0 : f, [[0, "stramm0"], [70, "stramm0>schielt0"], [214, "schielt0>zuckt0"]]); fig(g, n, i, x, 834, 1.06, { wer }); };
    andere(this.a, "p13-a", 268); andere(this.b, "p13-b", 892);
    const laeuft = !zu && ((f >= 146 && f < 198) || f >= 202), [n, i] = laeuft ? ["gehtfroh45", ((px - 740) / 300 * 12) % 12] : f >= 122 && !zu ? ["froh45", 0] : haltung(zu ? 0 : f, [[0, "stramm0"], [88, "stramm0>meldet0"]]);
    fig(this.p, n, i, px, py, 1.06, { wer: "p13-c" });
    // Leihschein: hängt am Tresen, bekommt den Stempel; im leeren Fach bleibt ein Zettel
    const st1 = !zu && f >= 228, h = zu ? -150 : f < 216 ? -150 : f < 228 ? mische(-150, 0, haus(anteil(f, 216, 12))) : mische(0, -150, weg(f, 232, 14));
    setze(this.t, `${eck(1388, 440, 184, 172, WEISS, 6)}${linie("M1412,474h136M1412,500h92", 5)}${st1 ? eck(1446, 524, 66, 66, GRUEN, 6) + haken(1479, 558, 50, 10) : eck(1446, 524, 66, 66, WEISS, 4, ' stroke-dasharray="8 7"')}<g transform="translate(1479 ${r1(524 + h)})">${h > -140 || (f > 210 && f < 246) ? eck(-40, -34, 80, 34, WEISS, 6) + eck(-12, -92, 24, 58, WEISS, 6) + eck(-26, -118, 52, 28, INK, 0) : ""}</g>`);
    const zet = zu ? 0 : feder(f, 150, 14);
    setze(this.k, zet > 0 ? `<g transform="translate(580 ${r1(mische(300, 520, Math.min(zet, 1.1)))}) rotate(${r1(5 * Math.sin(f * 0.07))})">${linie("M0,-184V-50", 4)}${eck(-70, -50, 140, 170, WEISS, 6)}${linie("M-44,-16h88M-44,14h60", 6)}<circle cx="0" cy="62" r="20" fill="none"${st(6)}/>${linie("M-34,104q34,-34 68,0", 6)}</g>` : "");
  }
};

/* ---- 82 Wohnzimmer entrollt sich ------------------------------------------------ */
const p13Teppich = {
  n: 270,
  baue(svg) {
    const s = this.s = 5.6, R1 = "url(#p13w-r)", P = (r, l, z = 0) => ipw(r, l, z, s); let fugen = "";
    for (let i = 0; i < 7; i++) fugen += `M${P(i, 0).map(r1)}L${P(i, 5.4).map(r1)}`; for (let i = 1; i < 6; i++) fugen += `M${P(-1, i * 0.9).map(r1)}L${P(7, i * 0.9).map(r1)}`;
    svg.innerHTML = blatt0("p13w-r", `<g transform="translate(924 250) scale(.93)">${vieleck([P(-1, 0), P(-1, 5.4), P(7, 5.4), P(7, 0)], PAPIER, 5)}${linie(fugen, 1.6)}${vieleck([P(-1, 5.4), P(7, 5.4), P(7, 5.4, -7), P(-1, 5.4, -7)], R1, 5)}${vieleck([P(7, 5.4), P(7, 0), P(7, 0, -7), P(7, 5.4, -7)], WEISS, 5)}<g class="t"></g><g class="a"></g><g class="d"></g><g class="m"></g><g class="p"></g><g class="r"></g></g>`);
    for (const k of "tadmrp") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    const s = this.s, P = (r, l, z = 0) => ipw(r, l, z, s), R1 = "url(#p13w-r)", zu = f >= 262, LA = 0.7, LB = 3.9, K = (r, l, z, a, b, h, o = WEISS, w = 5) => kasten(r, l, z, a, b, h, s, R1, o, WEISS, w);
    // Teppich: Fläche wächst, die Rolle wird dünner
    const u = zu ? 0 : weg(f, 16, 104), rr = mische(1.05, 5.9, u), ra = mische(0.36, 0.1, u);
    if (u > 0.005) {
      const e = rr - 0.05;
      const rand = e > 1.2 ? linie(`M${P(0.75, LA + 0.22).map(r1)}L${P(0.75, LB - 0.22).map(r1)}M${P(0.75, LA + 0.22).map(r1)}L${P(e, LA + 0.22).map(r1)}M${P(0.75, LB - 0.22).map(r1)}L${P(e, LB - 0.22).map(r1)}`, 3) : "";
      let muster = ""; for (let q = 1.35; q < e - 0.3; q += 0.75) for (const l of [1.5, 2.3, 3.1]) muster += vieleck([P(q - 0.16, l), P(q, l + 0.16), P(q + 0.16, l), P(q, l - 0.16)], WEISS, 2.5);
      let fr = ""; for (let l = LA + 0.1; l < LB; l += 0.2) fr += `M${P(0.5, l).map(r1)}L${P(0.36, l).map(r1)}`;
      setze(this.t, vieleck([P(0.5, LA), P(0.5, LB), P(e, LB), P(e, LA)], R1, 5) + rand + muster + linie(fr, 3));
    } else setze(this.t, "");
    // Rolle: Körper längs l mit Spirale an der Stirn
    const N = 16, ring = q => Array.from({ length: N }, (_, i) => { const w = PI2 * i / N; return [rr + q * Math.cos(w), (ra + q * Math.sin(w)) * 24]; });
    let sp = ""; const dreh = -(rr - 1.05) / 0.25; for (let i = 0; i <= 40; i++) { const w = dreh + i * 0.36, q = ra * (1 - i / 44); sp += (i ? "L" : "M") + P(rr + q * Math.cos(w), LB, (ra + q * Math.sin(w)) * 24).map(r1); }
    // Umriss der Rolle: beide Stirnkreise und die Verbindungen als Hülle aus Vierecken
    let ro = ""; const K0 = ring(ra); for (let i = 0; i < N; i++) { const [a1, b1] = K0[i], [a2, b2] = K0[(i + 1) % N]; ro += `<polygon points="${ecken([P(a1, LB, b1), P(a2, LB, b2), P(a2, LA, b2), P(a1, LA, b1)])}" fill="${WEISS}" stroke="${WEISS}" stroke-width="1"/>`; }
    const pr = K0.map(([a, b]) => [P(a, LB, b), P(a, LA, b)]), quer = pr.map(q => q[0][0] * 0.4472 + q[0][1] * 0.8944), i1 = quer.indexOf(Math.min(...quer)), i2 = quer.indexOf(Math.max(...quer));
    const rolle = ra > 0 ? ro + `<polygon points="${ecken(K0.map(([a, b]) => P(a, LA, b)))}" fill="none"${st(5)}/>` + `<polygon points="${ecken([pr[i1][0], pr[i1][1], pr[i2][1], pr[i2][0]])}" fill="${WEISS}"/>` + linie(`M${pr[i1][0].map(r1)}L${pr[i1][1].map(r1)}M${pr[i2][0].map(r1)}L${pr[i2][1].map(r1)}`, 5) + `<polygon points="${ecken(K0.map(([a, b]) => P(a, LB, b)))}" fill="${WEISS}"${st(5)}/>` + linie(sp, 3) : "";
    setze(this.r, zu || u < 0.995 ? rolle : "");
    // Möbel klappen aus dem Teppich hoch, sobald die Rolle vorbei ist
    const h = ab => zu ? 0 : feder(f, ab, 17, 1.2); let d = "", v = "";
    const hl = h(52), hs = h(66), hp = h(84), ht = h(98), an = f >= 126 && !zu;
    if (hl > 0) d += K(1.0, 0.86, 0, 0.42, 0.42, 3 * hl, INK, 4) + linie(`M${P(1.21, 1.07, 3 * hl).map(r1)}L${P(1.21, 1.07, 42 * hl).map(r1)}`, 6) + K(0.96, 0.82, 40 * hl, 0.5, 0.5, 15 * hl, WEISS, 5) + (an ? `<polygon points="${ecken([P(0.96, 1.32, 40), P(1.46, 1.32, 40), P(1.46, 1.32, 55), P(0.96, 1.32, 55)])}" fill="${GRUEN}"${st(5)}/><polygon points="${ecken([P(1.46, 1.32, 40), P(1.46, 0.82, 40), P(1.46, 0.82, 55), P(1.46, 1.32, 55)])}" fill="${GRUEN}"${st(5)}/>` : "");
    if (hs > 0) d += K(0.95, 1.55, 0, 0.28, 1.9, 36 * hs) + K(1.2, 1.55, 0, 0.8, 0.24, 25 * hs) + K(1.2, 1.79, 0, 0.8, 1.42, 17 * hs) + linie(`M${P(2, 2.5, 0).map(r1)}L${P(2, 2.5, 17 * hs).map(r1)}L${P(1.23, 2.5, 17 * hs).map(r1)}`, 3.5);
    setze(this.a, d);
    if (hs > 0) v += K(1.2, 3.21, 0, 0.8, 0.24, 25 * hs);
    if (hp > 0) { const [x, y] = P(3.3, 1.15, 12 * hp); v += K(3.1, 0.95, 0, 0.4, 0.4, 12 * hp, INK) + [[-42, -96], [44, -92], [-14, -132], [20, -126]].map(([a, b]) => `<path d="M${r1(x)},${r1(y)}q${r1(a * 1.1)},${r1(b * 0.3 * hp)} ${a},${r1(b * hp)}q${r1(-a * 0.1 + 10)},${r1(-b * 0.5 * hp)} ${-a},${r1(-b * hp)}z" fill="${WEISS}"${st(4.5)}/>`).join(""); }
    if (ht > 0) { const z = 13 * ht; for (const [a, b] of [[2.75, 1.95], [2.75, 3.05], [3.4, 3.05], [3.4, 1.95]]) v += linie(`M${P(a, b).map(r1)}L${P(a, b, z).map(r1)}`, 5); v += K(2.65, 1.85, z, 0.85, 1.3, 2.5) + K(2.95, 2.55, z + 2.5, 0.2, 0.2, 5 * ht, INK, 4) + K(2.85, 2.05, z + 2.5, 0.34, 0.24, 2.4 * ht, WEISS, 3.5); }
    setze(this.m, v);
    // Wer ausrollt, geht hinter der Rolle her und lädt am Ende ein
    const M = 0.86, r0 = rr - mische(1.2, 0.75, u), [n, i] = zu || f < 16 ? ["ab45", 0] : f < 118 ? ["rollt45", gangbild(r0, 0.86 * 0.864)] : haltung(f, [[118, "ab45"], [126, "ab45>laedt45"]]), [x, y] = P(zu ? -0.15 : r0, 2.3);
    fig(this.p, n, i, x, y, M);
    // Jemand kommt vorbei, setzt sich und winkt
    const l = bahn(f, 7.4, [128, 62, 2.5]), da = f >= 128 && !zu, sitz = f >= 198;
    if (da) { const [a, b] = sitz ? P(1.95, 2.5, 0) : P(2.35, l), [n2, i2] = f < 190 ? ["geht135", gangbild(7.4 - l, M * 0.864)] : haltung(f, [[190, "steht45"], [198, "sitzt45"], [216, "sitzt45>sitztfroh45"]]); fig(this.d, n2, i2, a, b, M, { wer: "p13-a" }); }
    zeig(this.d, da);
    // Reihenfolge: gehende Person vor den Möbeln, sitzende hinter dem Tisch
    const vorn = da && f < 190 && l > 3.3; if (vorn !== this.vorn) { this.vorn = vorn; this.m.parentNode.insertBefore(this.d, vorn ? this.r : this.m); }
  }
};

/* ---- 110 Psst mit Wirkung ------------------------------------------------------ */
/* Punkte eines Elements im eigenen Maß: [[geschlossen, [[x, y], …]], …], Strecken in Stücke von rund 60 Bildpunkten geteilt */
function punkte(e, g) {
  const aus = [], zahl = t => (t.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []).map(Number), att = n => +e.getAttribute(n) || 0, teil = (l, a, b) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * g / 60)); for (let i = 1; i <= n; i++) l.push([mische(a[0], b[0], i / n), mische(a[1], b[1], i / n)]); };
  const zug0 = (p, zu) => { const l = [p[0]]; for (let i = 1; i < p.length; i++) teil(l, p[i - 1], p[i]); if (zu) { teil(l, p.at(-1), p[0]); l.pop(); } aus.push([zu, l]); };
  if (e.tagName === "polygon" || e.tagName === "polyline") { const v = zahl(e.getAttribute("points")), p = []; for (let i = 0; i < v.length; i += 2) p.push([v[i], v[i + 1]]); if (p.length > 1) zug0(p, e.tagName === "polygon"); return aus; }
  if (e.tagName === "line") { zug0([[att("x1"), att("y1")], [att("x2"), att("y2")]], false); return aus; }
  if (e.tagName === "rect") { const x = att("x"), y = att("y"), b = att("width"), h = att("height"); zug0([[x, y], [x + b, y], [x + b, y + h], [x, y + h]], true); return aus; }
  let x = 0, y = 0, x0 = 0, y0 = 0, l = null;
  for (const [, c, r] of e.getAttribute("d").matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const C = c.toUpperCase(), rel = c !== C, v = zahl(r), n = { M: 2, L: 2, T: 2, H: 1, V: 1, Q: 4, C: 6, Z: 0 }[C];
    if (n === undefined || C === "T") return null;
    if (C === "Z") { if (l) { teil(l, [x, y], [x0, y0]); l.pop(); aus.push([true, l]); l = null; } x = x0; y = y0; continue; }
    for (let i = 0; i < v.length; i += n) {
      const q = v.slice(i, i + n).map((w, k) => C === "V" ? (rel ? y : 0) + w : (rel ? (k % 2 ? y : x) : 0) + w), a = [x, y];
      if (C === "M" && i === 0) { if (l) aus.push([false, l]); [x, y] = q; x0 = x; y0 = y; l = [[x, y]]; continue; }
      if (!l) l = [[x, y]];
      if (C === "Q" || C === "C") {
        const p = C === "Q" ? [a, [q[0], q[1]], [q[2], q[3]]] : [a, [q[0], q[1]], [q[2], q[3]], [q[4], q[5]]], N = 6;
        for (let k = 1; k <= N; k++) { let s = p; while (s.length > 1) s = s.slice(1).map((w, j) => [mische(s[j][0], w[0], k / N), mische(s[j][1], w[1], k / N)]); l.push(s[0]); }
        [x, y] = p.at(-1);
      } else { x = C === "V" ? x : q[0]; y = C === "H" ? y : C === "V" ? q[0] : q[1]; teil(l, a, [x, y]); }
    }
  }
  if (l) aus.push([false, l]);
  return aus;
}
const p13Psst = {
  n: 230, vorlage: { bild: "ausleihe" },
  baue(svg, v, o) {
    svg.innerHTML = `<g class="s">${szene(o.bild, "p13p")}</g><g class="z"></g><g class="p"></g><g class="q"></g>`;
    for (const k of "szpq") this[k] = svg.querySelector("." + k);
    // Jede Linie der Szene als Punktfolge; das Wellenfeld liegt über dem ganzen Bild, damit Kanten und Flächen verbunden bleiben
    this.l = [];
    for (const e of this.s.querySelectorAll("polygon,polyline,path,line,rect")) {
      if (e.closest("defs,clipPath,pattern")) continue;
      const m = new DOMMatrix(); for (let p = e; p !== svg; p = p.parentNode) { const t = p.transform && p.transform.baseVal.consolidate(); if (t) m.preMultiplySelf(new DOMMatrix([t.matrix.a, t.matrix.b, t.matrix.c, t.matrix.d, t.matrix.e, t.matrix.f])); }
      if (e.tagName === "rect" && +e.getAttribute("width") >= W) continue;
      const g = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)), p = punkte(e, g); if (!p || !p.length) continue;
      const u = m.inverse();
      this.l.push({ e, zug: p.map(([zu, l]) => [zu, l.map(([x, y]) => [x, y, m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f])]), u: [u.a, u.b, u.c, u.d] });
    }
    // Nur Pfade lassen sich verbiegen: Flächen und Linien werden zu Pfaden mit denselben Angaben
    for (const q of this.l) if (q.e.tagName !== "path") {
      const n = document.createElementNS(NS, "path"); for (const a of q.e.attributes) if (!["points", "x", "y", "width", "height", "x1", "y1", "x2", "y2"].includes(a.name)) n.setAttribute(a.name, a.value);
      if (q.e.tagName === "polyline" && !n.hasAttribute("fill")) n.setAttribute("fill", "none");
      q.e.replaceWith(n); q.e = n;
    }
    // Lärmzeichen über bis zu sieben Dingen
    const [ox, oy] = versatz(weltIn(this.s)), alle = [...this.s.querySelectorAll("[data-id]")].map(mitteVon).map(([x, y, b, h]) => [x + ox, y + oy - h / 2 - 34, b, h]).filter(q => q[2] > 30 && q[0] > 120 && q[0] < W - 120 && q[1] > 40 && q[1] < 720);
    this.laerm = []; for (const q of alle) if (this.laerm.length < 7 && this.laerm.every(a => Math.hypot(a[0] - q[0], a[1] - q[1]) > 210)) this.laerm.push(q);
    this.stand = -1;
  },
  zeige(f) {
    // Unruhe wächst, reißt beim „Psst“ ab
    const still = 112, A = f < still ? 7 * weg(f, 8, 50) : 7 * Math.max(0, 1 - (f - still) / 4), w = f * 0.23, key = A < 0.05 ? "ruhe" : f;
    if (key !== this.stand) {
      this.stand = key;
      for (const q of this.l) {
        let d = "";
        for (const [zu, l] of q.zug) {
          for (let i = 0; i < l.length; i++) {
            const [x, y, X, Y] = l[i];
            if (A < 0.05) { d += (i ? "L" : "M") + r1(x) + " " + r1(y); continue; }
            const dx = A * (Math.sin(Y * 0.031 + w) + 0.5 * Math.sin(X * 0.043 - w * 1.4 + 1)), dy = A * (Math.sin(X * 0.034 - w * 0.9 + 2) + 0.5 * Math.sin(Y * 0.047 + w * 1.3));
            d += (i ? "L" : "M") + r1(x + q.u[0] * dx + q.u[2] * dy) + " " + r1(y + q.u[1] * dx + q.u[3] * dy);
          }
          if (zu) d += "Z";
        }
        q.e.setAttribute("d", d);
      }
    }
    // Zacken: springen im Takt auf, werden beim „Psst“ zu geraden Strichen und verschwinden
    const flach = f < still ? 1 : Math.max(0, 1 - (f - still) / 5), kurz = 1 - weg(f, still + 12, 16);
    setze(this.z, f > 12 && kurz > 0.01 ? this.laerm.map(([x, y], i) => {
      const g = f < still ? feder(f, 14 + i * 7, 10) : 1, h = 26 * flach * (0.75 + 0.25 * Math.sin(f * 0.5 + i * 2)), b = 21 * g * kurz; if (b < 1) return "";
      const p = [-3, -2, -1, 0, 1, 2, 3].map(k => [x + k * b, y - 10 + (k % 2 ? -h : h * 0.5)]); return zug(p, 20, PAPIER) + `<polyline points="${ecken(p)}" fill="none"${st(8)}/>`;
    }).join("") : "");
    // Die Person taucht vorn auf und legt den Finger an die Lippen
    const M = 2.5, x = 1400, hoch = bahn(f, 0, [66, 24, 1], [186, 26, 0]), y = mische(2150, 1520, hoch), n = f < 98 ? "ruft0" : f < 164 ? "psst0" : "still0";
    zeig(this.p, hoch > 0); zeig(this.q, hoch > 0);
    if (hoch > 0) {
      fig(this.p, n, 0, x, y, M, { w: 2.6 });
      // Eigener Arm: die Hand liegt am Kinn, der Zeigefinger quer über dem Mund
      const u = weg(f, 88, 16) * (1 - weg(f, 162, 16)), P = (a, b) => [x + a * M, y + b * M], hx = mische(82, 15, u), hy = mische(-128, -286, u) , h = P(hx, hy), s0 = P(62, -262), e = P(mische(100, 122, u), mische(-200, -176, u)), d = `M${ecken([s0])}Q${ecken([e])} ${ecken([h])}`;
      const v = weg(f, 96, 8) * (1 - weg(f, 160, 6)), sp = [mische(h[0], x - 4 * M, v), mische(h[1], y - 338 * M, v)], K = 21 * M;
      setze(this.q, [[34 * M + 9, INK], [34 * M, WEISS]].map(([w, c]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join("") + `<circle cx="${r1(h[0])}" cy="${r1(h[1])}" r="${K}" fill="${WEISS}"${st(4.5)}/>` + (v > 0 ? zug([h, sp], 15 * M + 9, INK) + zug([[h[0] + 2, h[1] + 4], sp], 15 * M, WEISS) : "") + (u > 0.7 ? linie(`M${ecken([P(hx - 12, hy + 3)])}q14,9 30,3M${ecken([P(hx - 9, hy + 11)])}q12,8 26,2`, 4.5) : ""));
    }
  }
};

/* ---- 111 Bibliothek der Dinge ----------------------------------------------------- */
const p13Dinge = {
  n: 300,
  baue(svg) {
    const s = this.s = 4.3, R1 = "url(#p13d-r)", P = (r, l, z = 0) => ipw(r, l, z, s), L1 = 5.2, B = L1 * 24;
    svg.innerHTML = blatt0("p13d-r", `<defs><clipPath id="p13d-c"><rect x="16.800" y="-200" width="400" height="400"/></clipPath></defs><g transform="translate(908 356)">${vieleck([P(0, 0), P(0, 5.9), P(7, 5.9), P(7, 0)], PAPIER, 5)}${vieleck([P(0, 5.9), P(7, 5.9), P(7, 5.9, -7), P(0, 5.9, -7)], R1, 5)}${vieleck([P(7, 5.9), P(7, 0), P(7, 0, -7), P(7, 5.9, -7)], WEISS, 5)}<g class="w"></g><g class="a"></g><g class="p"></g><g class="b"></g></g>`);
    for (const k of "wapb") this[k] = svg.querySelector("." + k);
    // Drei Fächer für Bohrmaschine, Leiter und Kanu, mit Schild
    const F = this.f = [[3.9, 0.45, 32, 12], [2.55, 0.9, 17, 6], [0.75, 1.15, 2, 12]], x = (l, b) => (L1 - l - b) * 24;
    let t = ""; for (let q = 0; q <= 5; q++) t += eck(0, -q * 15 - 2, B, 2, WEISS, 0.7);
    t += ruecken(B, 5, 15, "p13d-r", F.map(([l, b, z, h]) => [x(l, b) - 0.3, x(l, b) + b * 24 + 0.3, z - 1, z + 14]), 3);
    t += F.map(([l, b, z, h]) => eck(x(l, b), -z - h, b * 24, h, R1, 1) + eck(x(l, b) + b * 12 - 4, -z + 0.2, 8, 2.6, WEISS, 0.6)).join("");
    this.w.innerHTML = kasten(0, 0, 0, 0.7, L1, 77, s, R1, WEISS, WEISS, 6) + `<g transform="${aufRechts(0.7, L1, 0, s)}">${t}</g>`;
  },
  kanu(r0, l, z, ab = 0.7) {
    // Kanu längs r: Rand als Linse, Rumpf darunter; nur der Teil vor der Regalwand
    const s = this.s, LG = 4.7, N = 24, kl = [], oben = [], unten = [], mitte = l + 0.5;
    for (let i = 0; i <= N; i++) { const t = i / N, r = r0 + t * LG; if (r < ab) continue; const b = 0.5 * Math.pow(Math.sin(Math.PI * t), 0.62), h = z + 9.5 + 4.5 * Math.pow(Math.abs(2 * t - 1), 2.4); oben.push(ipw(r, mitte - b, h, s)); unten.push(ipw(r, mitte + b, h, s)); kl.push(ipw(r + 0.12 * (1 - 2 * t), mitte + b * 0.55, z + 1.2 * Math.pow(Math.abs(2 * t - 1), 4), s)); }
    if (oben.length < 2) return "";
    let q = ""; for (const t of [0.3, 0.68]) { const r = r0 + t * LG; if (r > ab) q += vieleck([ipw(r, mitte - 0.44, z + 9.3, s), ipw(r + 0.2, mitte - 0.44, z + 9.3, s), ipw(r + 0.2, mitte + 0.44, z + 9.3, s), ipw(r, mitte + 0.44, z + 9.3, s)], WEISS, 4); }
    const streif = unten.map((p, i) => [mische(p[0], kl[i][0], 0.3), mische(p[1], kl[i][1], 0.3)]);
    return { hinten: vieleck([...oben, ...[...kl].reverse()], WEISS, 5) + vieleck([...oben, ...[...unten].reverse()], "url(#p13d-r)", 5) + q, vorn: vieleck([...unten, ...[...kl].reverse()], WEISS, 5) + linie("M" + streif.map(p => p.map(r1)).join("L"), 3) };
  },
  zeige(f) {
    const s = this.s, P = (r, l, z = 0) => ipw(r, l, z, s), R1 = "url(#p13d-r)", zu = f >= 290, M = 0.76, SCH = M * 0.864 * 6 / s, t = zu ? 0 : f;
    // Bohrmaschine
    const bo = bahn(t, 0, [26, 16, 1]), ab1 = weg(t, 46, 18), br = 0.85 + 1.15 * bo + 0.35 * ab1, bl = mische(4.35, 5.35, ab1), bz = mische(33, 9, ab1) + 26 * Math.sin(Math.PI * ab1);
    const bohr = `<g transform="${aufLinks(0, bl, bz, s)}"${ab1 > 0 ? "" : ' clip-path="url(#p13d-c)"'}><g transform="translate(${r1(br * 24)} 0)">${vieleck([[-26, -9], [-8, -9], [-4, -7], [-4, -2], [-8, 0], [-17, 0], [-19, 8], [-26, 8], [-24, 0], [-26, 0]], WEISS, 1)}${eck(-27.500, 8, 11, 3, WEISS, 1)}${linie("M-4,-4.500H5", 1.4)}${linie("M-22,-6.500h8M-22,-3.500h8", 0.7)}</g></g>`;
    // Leiter: liegt erst im Fach, wird herausgezogen und auf den Boden gelegt
    const le = bahn(t, 0, [82, 34, 1]), ab2 = weg(t, 120, 16), LL = 2.9, r1_ = 0.86 + LL * le + 0.5 * ab2, r0 = Math.max(0.7, r1_ - LL), ll = mische(2.62, 3.95, ab2), lz = mische(18, 0, ab2) + 20 * Math.sin(Math.PI * ab2);
    let lt = ""; for (let i = 0; i < 8; i++) { const r = r1_ - 0.2 - i * 0.36; if (r > 0.72) lt += kasten(r, ll + 0.07, lz + 0.8, 0.07, 0.66, 1.6, s, R1, WEISS, WEISS, 3); }
    const leiter = kasten(r0, ll, lz, r1_ - r0, 0.08, 3, s, WEISS, WEISS, WEISS, 3.5) + lt + kasten(r0, ll + 0.72, lz, r1_ - r0, 0.08, 3, s, WEISS, WEISS, WEISS, 3.5);
    // Kanu
    const kz = bahn(t, 0, [160, 72, 1]), K0 = 0.9 - 4.7 + 4.95 * kz, frei = weg(t, 226, 8), k = this.kanu(K0, 0.8, mische(3, 0, frei)), nase = P(K0 + 4.7, 1.3, mische(3, 0, frei) + 13);
    const zettel = kz > 0 ? `<g transform="translate(${nase.map(r1).join(" ")}) rotate(${r1(8 * Math.sin(f * 0.3) * (kz < 1 ? 1 : 0))})">${linie("M0,0V20", 3)}${eck(-17, 20, 34, 44, GRUEN, 4)}${linie("M-9,34h18M-9,46h12", 3)}</g>` : "";
    // Die Person: greift, geht weiter, zieht rückwärts, dann mit aller Kraft vorwärts
    let n = "steht135", i = 0, sp = true, r = 1.75, l = 4.35, z = 0;
    if (t < 60) { [n, i] = haltung(t, [[0, "steht135"], [16, "steht135>greift135"], [44, "steht135"]]); r = 1.75 + 1.05 * bo; }
    else if (t < 76) { const u = anteil(t, 60, 16); r = mische(2.8, 1.75, u); l = mische(4.35, 3.0, u); n = "geht135"; i = u * 12 % 12; sp = false; }
    else if (t < 136) { [n, i] = haltung(t, [[76, "steht135>greift135"], [118, "steht135"]]); l = 3.0; r = 1.75 + LL * le; if (le > 0 && le < 1) z = 1.5 * Math.abs(Math.sin(t * 0.5)); }
    else if (t < 158) { const u = anteil(t, 136, 20); r = mische(1.75 + LL, 1.6, u); l = mische(3.0, 1.3, u); n = u < 1 ? "geht135" : "steht135"; i = u * 24 % 12; sp = true; }
    else if (t < 234) { r = K0 + 4.7 + 0.42; l = 1.3; n = "zieht45"; sp = false; i = gangbild(r, SCH); }
    const innen = t >= 246, sprung = anteil(t, 234, 12);
    if (t >= 234) { sp = false; r = mische(K0 + 5.12, K0 + 2.3, haus(sprung)); l = 1.3; z = innen ? 5.5 + 1.2 * Math.abs(Math.sin((t - 246) * 0.22)) : 5.5 * sprung + 60 * sprung * (1 - sprung); [n, i] = innen ? haltung(t, [[246, "sitzt45"], [252, "sitzt45>sitztjubel45"]]) : ["steht45", 0]; }
    const [x, y] = P(r, l, z); fig(this.p, n, i, x, y, M, { w: 1.5, sp });
    const w = kz > 0 && kz < 1 ? 1.5 * Math.sin(f * 1.1) : 0; this.w.setAttribute("transform", `translate(${r1(w)} 0)`);
    // Seil vom Bug zur Hand
    let seil = ""; if (n === "zieht45") { const h = hand(n, i, x, y, M, 0); seil = linie(`M${nase.map(r1)}L${h.map(r1)}`, 5); }
    setze(this.a, k.hinten + (innen || sprung > 0.6 ? "" : k.vorn + zettel) + leiter + (t < 60 ? "" : bohr));
    setze(this.b, (t < 60 ? bohr : "") + seil + (innen || sprung > 0.6 ? k.vorn + zettel : ""));
  }
};
/* ---- 89 Orchester der Geräte ------------------------------------------------------ */
/* Einsätze der drei Geräte: erst jedes für sich, ab Bild 150 gemeinsam alle 24 Bilder */
const TAKT = [[10, 41, 67, 108, 131], [22, 52, 83, 99, 140], [4, 33, 74, 91, 122]].map(q => [...q, ...[0, 1, 2, 3, 4].map(i => 150 + i * 24)]);
const p13Orchester = {
  n: 280,
  baue(svg) {
    svg.innerHTML = blatt0("p13o-r", `<g class="l"></g><g class="v"></g><g class="g"></g>`);
    for (const k of "lvg") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    const R1 = "url(#p13o-r)", zu = f >= 272, t = zu ? 0 : f, X = 640, Y = [205, 505, 805], stoss = i => { let r = 0; for (const e of TAKT[i]) if (t >= e && t < e + 12) r = 1 - (t - e) / 12; return r; }, eins = t >= 150, k = TAKT.map((_, i) => stoss(i));
    // Bahnen und Einsätze: jeder Einsatz wandert nach rechts
    let l = Y.map(y => linie(`M${X + 34},${y}H1860`, 4)).join("");
    TAKT.forEach((q, i) => q.forEach(e => { const x = X + 66 + (t - e) * 7.2; if (t >= e && x < 1830) { const s = 1 + 0.35 * k[i] * (t - e < 12 ? 1 : 0); l += `<g transform="translate(${r1(x)} ${Y[i]}) scale(${r1(s * 10) / 10}) rotate(-14)">${eck(-26, -19, 52, 38, INK, 0)}</g>`; } }));
    // Gemeinsamer Einsatz: ein Hals verbindet die drei Köpfe zum Akkord
    for (let i = 0; i < 5; i++) { const e = 150 + i * 24, x = X + 66 + (t - e) * 7.2 + 23, u = weg(t, e + 2, 10); if (t >= e + 2 && x < 1850) l += linie(`M${r1(x)},${Y[2] - 8}V${r1(mische(Y[2] - 8, Y[0] - 96, u))}`, 8) + (u > 0.95 ? `<path d="M${r1(x)},${Y[0] - 96}l44,34v34l-44,-34z"/>` : ""); }
    setze(this.l, l);
    // Taktbalken am Ausgang der Geräte: wird grün, wenn alle zugleich einsetzen
    setze(this.v, eck(X, 84, 34, 830, eins ? GRUEN : WEISS, 6) + Y.map((y, i) => k[i] > 0.3 && !eins ? eck(X, y - 34, 34, 68, INK, 0) : "").join(""));
    const froh = eins ? "froh" : "ruhig", blick = i => eins ? [0, 0] : [[0, 0.6], [0.6, 0], [0, -0.6]][i], hub = i => -16 * k[i];
    // Drucker: Blatt springt heraus
    const p = k[0], pz = zu ? 0 : p;
    let g = `<g transform="translate(330 ${r1(Y[0] + hub(0) * 0.4)})">${eck(-120, -140 - 26 * pz, 240, 90, WEISS, 6)}${linie("M-90,-112h120M-90,-92h70", 5)}${eck(-190, -84, 380, 172, WEISS, 8)}${eck(-190, -84, 380, 34, R1, 6)}${gesicht(-70, -14, 0.8, froh, ...blick(0), f % 80 > 76)}${eck(60, -26, 96, 20, WEISS, 5)}${eck(30, 34, 130, 14, INK, 0)}<g transform="translate(95 40)">${eck(-54, 0, 108, 12 + 74 * pz, WEISS, 6)}${pz > 0.4 ? linie(`M-34,${r1(22 + 30 * pz)}h68`, 5) : ""}</g></g>`;
    // Tastatur: Tasten springen
    const q = k[1], tasten = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 7 - (r === 2 ? 4 : 0); c++) { const an = q > 0 && (r === 2 ? c === 1 : (c * 3 + r * 5 + Math.floor((t - 4) / 24)) % 4 === 0), b = r === 2 && c === 1 ? 190 : 42; tasten.push(eck((r === 2 ? [-172, -120, 80][c] : -172 + c * 50), -30 + r * 42 - (an ? 26 * q : 0), b, 34, an ? R1 : WEISS, 5)); }
    g += `<g transform="translate(330 ${r1(Y[1] + hub(1) * 0.3)})">${eck(-200, -112, 400, 214, WEISS, 8)}${gesicht(0, -80, 0.62, froh, ...blick(1), (f + 30) % 80 > 76)}${tasten.join("")}</g>`;
    // Telefon: Hörer hüpft
    const h = k[2], w = h > 0 ? 7 * Math.sin(t * 1.5) * h : 0;
    g += `<g transform="translate(330 ${Y[2]})">${vieleck([[-120, -46], [120, -46], [176, 96], [-176, 96]], WEISS, 8)}${eck(-92, -66, 30, 22, INK, 0)}${eck(62, -66, 30, 22, INK, 0)}${gesicht(0, 8, 0.85, froh, ...blick(2), (f + 50) % 80 > 76)}<g transform="translate(0 ${r1(-78 - 58 * h)}) rotate(${r1(w)})">${vieleck([[-176, -46], [176, -46], [176, 18], [104, 18], [92, -8], [-92, -8], [-104, 18], [-176, 18]], WEISS, 8)}</g><path d="M-168,-52q-60,60 -34,110t34,20" fill="none"${st(5)}/></g>`;
    setze(this.g, g);
  }
};

/* ---- 90 Falscher Ton ---------------------------------------------------------------- */
const TON = [[470, 4], [650, 2], [830, 3], [1010, 1], [1190, 3], [1370, 2], [1550, 5]], FALSCH = 4;
const p13Ton = {
  n: 270,
  baue(svg) {
    svg.innerHTML = blatt0("p13f-r", `<g class="s"></g><g class="q"></g><g class="b"></g>`);
    for (const k of "sqb") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    const zu = f >= 262, t = zu ? 0 : f, Y0 = 250, D = 84, ruhe = t >= 78 && t < 214, L = i => Y0 + i * D;
    // Linien: schwingen, solange gespielt wird, und erstarren
    const A = t < 62 ? 5 * Math.sin(Math.PI * anteil(t, 0, 124)) : t < 78 ? 5 * (1 - anteil(t, 66, 8)) : t >= 214 ? 5 * weg(t, 214, 10) * (1 - weg(t, 248, 12)) : 0;
    let s = ""; for (let i = 0; i < 5; i++) { let d = ""; for (let x = 130; x <= 1800; x += 30) d += (d ? "L" : "M") + x + "," + r1(L(i) + A * Math.sin(x * 0.012 - t * 0.3 + i * 0.7) * Math.sin(Math.PI * (x - 130) / 1670)); s += linie(d, 5); }
    s += eck(172, L(0) + 30, 26, 4 * D - 60, INK, 0) + eck(218, L(0) + 30, 26, 4 * D - 60, INK, 0) + linie(`M130,${L(0) - 2}V${L(4) + 2}`, 8) + linie(`M1770,${L(0)}V${L(4)}`, 6) + eck(1784, L(0) - 2, 18, 4 * D + 4, INK, 0);
    setze(this.s, s);
    // Fallbahn der einen Note
    const [fx, fr] = TON[FALSCH], fy = L(4) - fr * D / 2, boden = 905, fl = fall(t, 62, 18), zur = t >= 188 && t < 262 ? weg(t, 188, 22) : 0, liegt = t >= 80 && t < 188;
    const ort = i => [TON[i][0], L(4) - TON[i][1] * D / 2];
    const nx = t < 62 ? fx : t < 188 ? mische(fx, fx + 40, Math.min(1, anteil(t, 62, 26))) : mische(fx + 40, fx, zur), ny = t < 62 ? fy : t < 188 ? mische(fy, boden, fl) : mische(boden, fy, zur) - 60 * Math.sin(Math.PI * zur);
    const dr = t < 52 ? 0 : t < 62 ? 12 * Math.sin((t - 52) * 1.3) : t < 188 ? mische(0, 74, Math.min(1, anteil(t, 62, 18))) - 74 * weg(t, 146, 12) : 0;
    // Noten mit Augen: hüpfen reihum, danach sehen alle auf die gefallene
    const kopf = (x, y, w, bx, by, art, lid, hoch) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${linie(hoch ? "M54,-8V-196" : "M-54,8V196", 10)}${hoch ? '<path d="M50,-200l62,44v46l-62,-44z"/>' : '<path d="M-58,200l62,-44v-46l-62,44z"/>'}<g transform="rotate(-12)">${eck(-64, -48, 128, 96, WEISS, 9)}</g>${lid ? linie("M-38,-2h26M12,-10h26", 7) : [[-25, 2], [25, -8]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="19" fill="${WEISS}"${st(5)}/><circle cx="${r1(a + 9 * bx)}" cy="${r1(b + 9 * by)}" r="9"/>`).join("")}${art === "o" ? '<rect x="-9" y="22" width="18" height="16"/>' : art === "schief" ? linie("M-14,34q14,-12 28,0", 6) : linie("M-16,24q18,14 32,-5", 6)}</g>`;
    let g = "";
    TON.forEach((_, i) => {
      if (i === FALSCH) return; const [x, y] = ort(i), dran = !ruhe && t < 78 ? (t >= i * 14 - 2 && t < i * 14 + 12 && i < FALSCH ? Math.sin(Math.PI * anteil(t, i * 14, 12)) : 0) : t >= 214 ? Math.max(0, Math.sin(Math.PI * anteil(t, 214 + i * 6, 12))) : 0;
      const sieht = t >= 66 + Math.abs(i - FALSCH) * 3 && t < 214, zx = nx - x, zy = ny - y, q = Math.hypot(zx, zy) || 1, hoch = _[1] < 4;
      g += kopf(x, y - 58 * dran, sieht ? 5 * Math.sign(zx) * weg(t, 82, 10) * (1 - weg(t, 188, 12)) : 0, sieht ? zx / q : 0.5, sieht ? zy / q : 0, sieht && t < 188 ? "o" : "", !sieht && (t + i * 17) % 90 > 86, hoch);
    });
    setze(this.q, g);
    // Lücke im Notenbild, Häkchen nach der Rückkehr, Aufprall
    let b = t >= 70 && t < 206 ? `<g transform="translate(${fx} ${r1(fy)}) rotate(-12)">${eck(-64, -48, 128, 96, "none", 5, ' stroke-dasharray="14 12"')}</g>` : "";
    if (t >= 80 && t < 92) b += linie(`M${nx - 100},${boden + 30}l-46,-22M${nx + 100},${boden + 30}l46,-22M${nx - 90},${boden - 40}l-36,-36`, 8);
    if (t >= 212 && t < 262) { const u = feder(t, 212, 12); b += `<g transform="translate(${fx + 6} ${r1(L(0) - 122)}) scale(${r1(u * 100) / 100})">${eck(-42, -42, 84, 84, GRUEN, 7)}${haken(0, 2, 60, 13)}</g>`; }
    const blick = t < 100 ? [0, 0] : t < 118 ? [-0.9, -0.5] : t < 136 ? [0.9, -0.5] : [0, -1], dran = t < 62 && t >= 56 ? 0.4 : 0;
    b += kopf(nx, ny - 58 * dran + (liegt ? 0 : t >= 214 ? -46 * Math.max(0, Math.sin(Math.PI * anteil(t, 214 + FALSCH * 6, 12))) : 0), dr, ...(liegt ? blick : [0.5, 0]), t >= 56 && t < 84 ? "o" : liegt ? "schief" : "", liegt && t % 30 > 26, true);
    setze(this.b, b);
  }
};

/* ---- 118 Schaltkreis als Partitur ------------------------------------------------------ */
const p13Partitur = {
  n: 270,
  baue(svg) {
    // Fünf Leiterbahnen mit je zehn Punkten: erst verwinkelt, dann Notenlinien
    this.b = [
      [[250, 250], [470, 250], [530, 190], [760, 190], [820, 250], [1010, 250], [1070, 190], [1230, 190], [1290, 250], [1390, 250]],
      [[250, 370], [400, 370], [460, 310], [700, 310], [760, 370], [900, 370], [960, 310], [1120, 310], [1180, 370], [1390, 370]],
      [[250, 490], [360, 490], [420, 430], [560, 430], [620, 490], [860, 490], [920, 550], [1140, 550], [1200, 490], [1390, 490]],
      [[250, 610], [480, 610], [540, 550], [720, 550], [780, 610], [980, 610], [1040, 670], [1180, 670], [1240, 610], [1390, 610]],
      [[250, 730], [430, 730], [490, 670], [640, 670], [700, 730], [900, 730], [960, 790], [1130, 790], [1190, 730], [1390, 730]]
    ];
    // Bauteile: Ort auf der Platine, Ort als Note (x, Stufe von unten), Maß und Art
    this.t = [[580, 190, 440, 1, 0], [600, 430, 560, 4, 1], [650, 610, 680, 2, 2], [860, 370, 800, 6, 0], [900, 610, 920, 5, 1], [1010, 490, 1040, 3, 2], [1140, 250, 1160, 7, 0], [1220, 670, 1280, 4, 1]];
    svg.innerHTML = blatt0("p13s-r", `<rect x="124" y="104" width="1700" height="800"/>${eck(110, 90, 1700, 800, WEISS, 9)}${[[150, 130], [1770, 130], [150, 850], [1770, 850]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${PAPIER}"${st(5)}/>`).join("")}<g class="l"></g><g class="c"></g><g class="t"></g><g class="h"></g><g class="k"></g>`);
    for (const k of "lcthk") this[k + "g"] = svg.querySelector("." + k);
  },
  zeige(f) {
    const zu = f >= 262, t = zu ? 0 : f, um = i => weg(t, 26 + i * 7, 34), NY = i => 330 + i * 80, R1 = "url(#p13s-r)", px = t >= 104 ? mische(330, 1400, anteil(t, 104, 126)) : 0, spielt = t >= 104 && t < 240;
    setze(this.lg, this.b.map((q, i) => { const u = um(i); return `<polyline points="${ecken(q.map(([x, y], j) => [mische(x, 250 + j * 1140 / 9, u), mische(y, NY(i), u)]))}" fill="none"${st(mische(11, 6, u))}/>` + [q[0], q[9]].map(([x], e) => { const y = mische(q[e ? 9 : 0][1], NY(i), u); return eck(x - 13, y - 13, 26, 26, WEISS, 6); }).join(""); }).join(""));
    // Der Baustein links wird zum Schlüssel: zwei Balken
    const c = weg(t, 40, 34);
    setze(this.cg, `<g>${eck(mische(190, 292, c), mische(300, NY(0) + 40, c), mische(130, 26, c), mische(380, 240, c), INK, 0)}${eck(mische(210, 338, c), mische(320, NY(0) + 40, c), mische(90, 26, c), mische(340, 240, c), c > 0.12 ? INK : WEISS, 0)}${c < 0.12 ? linie("M232,350h46M232,376h30", 6) : ""}</g>`);
    // Bauteile werden Noten und hüpfen, wenn die Abspielmarke sie erreicht
    let g = "";
    this.t.forEach(([x0, y0, x1, r, art], i) => {
      const u = weg(t, 44 + i * 5, 32), x = mische(x0, x1, u), y1 = NY(4) - r * 40, z = spielt ? (px - x1) / 8.5 : -9, hub = z >= 0 && z < 12 ? Math.sin(Math.PI * z / 12) : 0, y = mische(y0, y1, u) - 60 * Math.sin(Math.PI * u) - 34 * hub, hoch = r < 5, b = mische([92, 74, 84][art], 60, u), h = mische([40, 74, 40][art], 44, u);
      if (u > 0.6) { const v = (u - 0.6) / 0.4; g += linie(hoch ? `M${r1(x + 27)},${r1(y - 4)}v${r1(-150 * v)}` : `M${r1(x - 27)},${r1(y + 4)}v${r1(150 * v)}`, 8); if (v > 0.95 && i % 3 !== 2) g += hoch ? `<path d="M${r1(x + 23)},${r1(y - 158)}l46,34v34l-46,-34z"/>` : `<path d="M${r1(x - 31)},${r1(y + 158)}l46,-34v-34l-46,34z"/>`; }
      g += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(-14 * u)})">${eck(-b / 2, -h / 2, b, h, u > 0.55 ? INK : [WEISS, R1, WEISS][art], 6)}${u < 0.55 ? [linie("M-24,-20v40M-8,-20v40M12,-20v40", 7), linie("M-18,0h36M0,-18v36", 6), linie("M-14,-20v40", 12)][art] : ""}</g>`;
    });
    setze(this.tg, g);
    // Abspielmarke: der eine grüne Fleck
    setze(this.hg, spielt ? `<g transform="translate(${r1(px)} 0)">${eck(-9, NY(0) - 84, 18, 4 * 80 + 168, GRUEN, 5)}</g>` : "");
    // Lautsprecher rechts: Membran schlägt mit jeder Note, Töne steigen heraus
    const an = this.t.reduce((m, q) => { const z = (px - q[2]) / 8.5; return spielt && z >= 0 && z < 10 ? Math.max(m, 1 - z / 10) : m; }, 0), w = an * 6 * Math.sin(t * 2.1);
    let k = `<g transform="translate(${r1(1590 + w * 0.5)} 490)">${eck(-150, -270, 300, 540, WEISS, 8)}<circle r="${r1(104 + 10 * an)}" cy="96" fill="${R1}"${st(8)}/><circle r="${r1(46 + 14 * an)}" cy="96" fill="${WEISS}"${st(7)}/>${gesicht(0, -150, 1.25, spielt ? "froh" : t >= 240 ? "froh" : "zu")}</g>`;
    setze(this.kg, k);
    if (spielt) { k = ""; this.t.forEach((q, i) => { const z = (px - q[2]) / 8.5; if (z >= 0 && z < 34) { const u = z / 34; k += `<g transform="translate(${r1(1590 + [-60, 40, 90][i % 3] + 20 * Math.sin(z * 0.25))} ${r1(204 - 84 * haus(u))}) rotate(${[-10, 6, 12][i % 3]})">${note(0.85 * Math.min(1, z / 5) * (u > 0.8 ? (1 - u) / 0.2 : 1) + 0.01, i % 2 === 0)}</g>`; } }); setze(this.kg, this.kg.alt + k); }
  }
};

/* ---- 119 Solo mit Lücke ------------------------------------------------------------------ */
/* Arm einer Bühnenfigur von der Schulter zur Hand; bg biegt den Ellbogen */
function spielarm(sx, sy, hx, hy, bg = 40, w = 2) {
  const mx = (sx + hx) / 2, my = (sy + hy) / 2, l = Math.hypot(hx - sx, hy - sy) || 1, e = [mx - (hy - sy) / l * bg, my + (hx - sx) / l * bg], d = `M${r1(sx)},${r1(sy)}Q${r1(e[0])},${r1(e[1])} ${r1(hx)},${r1(hy)}`;
  return [[35 + 2 * w, INK], [35, WEISS]].map(([b, c]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round"/>`).join("") + `<circle cx="${r1(hx)}" cy="${r1(hy)}" r="22" fill="${WEISS}"${st(w * 1.7)}/>`;
}
const p13Solo = {
  n: 290,
  baue(svg) {
    const F = 850; let br = ""; for (let x = 150; x < 1800; x += 150) br += `M${x},${F}v92`;
    svg.innerHTML = blatt0("p13g-r", `<g class="n"></g>${eck(90, F, 1740, 92, WEISS, 7)}${linie(br, 3)}${eck(90, F + 92, 1740, 16, INK, 0)}<g class="s"></g><g class="a"></g><g class="A"></g><g class="b"></g><g class="B"></g><g class="p"></g><g class="i"></g><g class="P"></g>`);
    for (const k of "nsaAbBpiP") this["g" + k] = [...svg.querySelectorAll("g")].find(e => e.getAttribute("class") === k);
  },
  zeige(f) {
    const F = 850, zu = f >= 282, t = zu ? 0 : f, R1 = "url(#p13g-r)", T = 18, schlag = q => Math.max(0, Math.sin(PI2 * (t / (2 * T) + q))), X = 960, da = t >= 168, alle = t >= 184;
    // Notenzeile: links und rechts klingt etwas, in der Mitte bleibt eine Lücke
    const xs = Array.from({ length: 14 }, (_, i) => 300 + i * 102), stufe = [1, 3, 2, 4, 2, 3, 4, 6, 5, 3, 4, 2, 3, 1], luecke = i => i >= 5 && i <= 8, kopf = zu ? 0 : ((t % 90) / 90) * 14;
    let n = ""; for (let i = 0; i < 5; i++) n += linie(`M230,${108 + i * 30}H730M${1190},${108 + i * 30}H1690` + (alle ? `M730,${108 + i * 30}H1190` : ""), 4);
    xs.forEach((x, i) => { const y = 228 - stufe[i] * 15 - 14 * Math.max(0, 1 - Math.abs(kopf - i - 0.5) * 1.3); if (luecke(i)) { const u = feder(t, 184 + (i - 5) * 9, 12); if (alle && u > 0) n += `<g transform="translate(${x} ${r1(y)})">${note(0.8 * u, false).replaceAll("<polygon ", `<polygon fill="${GRUEN}" `)}</g>`; } else n += `<g transform="translate(${x} ${r1(y)})">${note(0.8, i % 3 === 0)}</g>`; });
    if (!alle) n += eck(752, 92, 416, 152, "none", 5, ` stroke-dasharray="16 14" stroke-dashoffset="${r1(-t * 0.7)}"`);
    setze(this.gn, n);
    // Links Cajón, rechts Tasteninstrument
    const M = 1.12, blick = t >= 60 && t < 168, l1 = -26 * schlag(0), l2 = -26 * schlag(0.5);
    setze(this.gs, eck(285, F - 138, 260, 138, WEISS, 7) + linie(`M303,${F - 120}h224M303,${F - 18}h224`, 4));
    fig(this.ga, alle ? "sjubel0" : blick ? "swartet0" : "sspielt0", 0, 415, F, M, { wer: "p13-a" });
    setze(this.gA, spielarm(415 - 64, F - 256, 312, F - 146 + l1, 24) + spielarm(415 + 64, F - 256, 518, F - 146 + l2, -24));
    const kx = 1500, ky = F - 262;
    fig(this.gb, alle ? "jubel0" : blick ? "wartet0" : "spielt0", 0, kx, F, M, { wer: "p13-b" });
    let ta = eck(kx - 200, ky, 400, 60, WEISS, 7); for (let i = 1; i < 14; i++) ta += linie(`M${r1(kx - 200 + i * 400 / 14)},${ky + 24}V${ky + 60}`, 3.5); for (const i of [1, 2, 4, 5, 6, 8, 9, 11, 12, 13]) ta += eck(kx - 200 + i * 400 / 14 - 7, ky + 2, 14, 32, INK, 0);
    const hx1 = kx - 90 + 24 * Math.sin(t * 0.09), hx2 = kx + 96 + 24 * Math.sin(t * 0.07 + 1);
    setze(this.gB, linie(`M${kx - 130},${ky + 60}L${kx + 110},${F}M${kx + 130},${ky + 60}L${kx - 110},${F}`, 12) + ta + spielarm(kx - 66, F - 308, hx1, ky - 14 - 20 * schlag(0.25), 40) + spielarm(kx + 66, F - 308, hx2, ky - 14 - 20 * schlag(0.75), -40));
    // Die freie Gitarre: schwebt und dreht sich langsam, bis jemand sie nimmt
    const nimm = weg(t, 150, 18), gy = mische(F - 304 + 14 * Math.sin(PI2 * t / 94), F - 236, nimm), gx = X, gw = mische(-54 + 8 * Math.sin(PI2 * t / 94), -24, nimm) + (alle ? 1.5 * Math.sin(PI2 * t / T) : 0);
    const git = `<g transform="translate(${gx} ${r1(gy)}) rotate(${r1(gw)})">${eck(60, -15, 250, 30, WEISS, 6)}${eck(304, -24, 62, 48, WEISS, 6)}${linie("M318,-34v12M338,-34v12M358,-34v12M318,34v-12M338,34v-12", 7)}${eck(-96, -66, 164, 132, WEISS, 7)}${eck(-96, -66, 26, 132, R1, 5)}<circle cx="16" cy="0" r="25" fill="${INK}"/>${linie(`M-54,-8H304M-54,0H304M-54,8H304`, 2.5)}${eck(-58, -22, 12, 44, INK, 0)}${linie("M96,-15v30M136,-15v30M172,-15v30M206,-15v30M238,-15v30", 3)}</g>`;
    const schw = nimm < 0.1 ? linie(`M${X - 70},${F - 26}h140M${X - 40},${F - 12}h80`, 5) + linie(`M${X - 150},${r1(gy + 96)}q-24,30 0,60M${X + 150},${r1(gy + 96)}q24,30 0,60`, 5) : "";
    // Jemand kommt aus dem Publikum von vorn auf die Bühne, zögert und greift zu
    const komm = t >= 74 && !zu, wx = bahn(t, 640, [78, 26, 700], [122, 22, 960]), wy = bahn(t, 1560, [74, 34, F + 6], [122, 22, F]), geht = (t >= 74 && t < 106) || (t >= 122 && t < 144);
    zeig(this.gp, komm);
    if (komm) { const [q, i] = da ? [alle ? "jubel0" : "wartet0", 0] : geht ? ["geht45", (t * 0.55) % 12] : t >= 144 ? ["wartet0", 0] : haltung(t, [[74, "steht45"], [106, "steht45>fragt45"]]); fig(this.gp, q, i, wx, wy, M); }
    setze(this.gi, (zu || t < 144 ? schw : "") + git);
    const c = Math.cos(gw * Math.PI / 180), s = Math.sin(gw * Math.PI / 180), an = (x, y) => [gx + x * c - y * s, gy + x * s + y * c], zup = alle ? 26 * Math.sin(PI2 * t / T) : 0, ruh = [[X - 84, F - 150], [X + 84, F - 150]], h1 = an(16, 6 + zup), h2 = an(205 + (alle ? 34 * Math.round(Math.sin(t * 0.07)) : 0), 4), mm = (a, b) => [mische(a[0], b[0], nimm), mische(a[1], b[1], nimm)], a1 = mm(ruh[0], h1), a2 = mm(ruh[1], h2);
    setze(this.gP, komm && t >= 144 ? spielarm(X - 66, F - 306, ...a1, mische(24, 60, nimm)) + spielarm(X + 66, F - 306, ...a2, mische(-24, -50, nimm)) : "");
  }
};

/* ---- 136 Stadt aus der Spieldose ----------------------------------------------------------- */
/* Lochstreifen: [Abstand in Schritten, Reihe]; jede Reihe spielt ein Haus */
const LOCH = Array.from({ length: 30 }, (_, i) => [i, [0, 2, 4, 1, 3, 2, 0, 3, 1, 4][i % 10]]).concat([[2, 3], [7, 0], [11, 4], [17, 2], [22, 1], [27, 0]]);
const p13Spieldose = {
  n: 280,
  baue(svg) {
    svg.innerHTML = blatt0("p13m-r", `${linie("M60,884H1860", 5)}<g class="h"></g><g class="s"></g><g class="d"></g><g class="t"></g><g class="p"></g><g class="k"></g>`);
    for (const k of "hsdtpk") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    const zu = f >= 272, t = zu ? 0 : f, R1 = "url(#p13m-r)", BX = 560, BB = 800, BY = 600, KX = 640, SW = 92, lauf = t < 16 ? 0 : t < 26 ? (t - 16) * (t - 16) / 20 : t < 236 ? 5 + (t - 26) : 215 + 10 * haus(anteil(t, 236, 14)), weit = lauf * 5.4;
    // Streifen: Fahrplan mit Uhr und Haltestellen, Löcher in fünf Reihen
    const y0 = 660, rh = 30, xl = i => KX - 60 - i * SW + weit; let s = "";
    const links = Math.max(xl(31), -60), rechts = Math.min(xl(0) + 90, 1980);
    s += eck(links, y0 - 46, rechts - links, 5 * rh + 56, WEISS, 6) + linie(`M${r1(links)},${y0 - 6}H${r1(rechts)}`, 3);
    for (let i = 0; i < 31; i++) { const x = xl(i) + SW / 2; if (x > -40 && x < 1960 && x < rechts - 10) s += linie(`M${r1(x)},${y0 + 2}v${5 * rh - 4}`, 2); const u = xl(i); if (i % 2 === 0 && u > -40 && u < 1960) { const a = i * 0.52, m = a * 12; s += eck(u - 14, y0 - 40, 28, 28, WEISS, 3.5) + linie(`M${r1(u + 6 * Math.sin(a))},${r1(y0 - 26 - 6 * Math.cos(a))}L${r1(u)},${y0 - 26}L${r1(u + 10 * Math.sin(m))},${r1(y0 - 26 - 10 * Math.cos(m))}`, 3); } }
    for (const [i, r] of LOCH) { const x = xl(i); if (x > -40 && x < 1960) s += eck(x - 15, y0 + r * rh + 5, 30, 20, INK, 0); }
    setze(this.s, s);
    // Kasten vor dem Streifen, mit Schlitz links und rechts
    setze(this.d, eck(BX + 14, BY + 14, BB, 270, INK, 0) + eck(BX, BY, BB, 270, WEISS, 9) + eck(BX, BY, BB, 34, R1, 6) + eck(KX + 36, y0 + 4, 500, 142, WEISS, 6) + [0, 1, 2, 3, 4].map(r => { const an = LOCH.some(([i, q]) => q === r && Math.abs(xl(i) - KX) < 34) && !zu && t > 16; return linie(`M${KX + 520},${y0 + 20 + r * rh * 0.9 - 8}h${an ? -420 : -460}`, 1) + eck(KX + 62, y0 + 14 + r * rh * 0.88 + (an ? 5 * Math.sin(t * 2.4) : 0), 440 - r * 46, 12, WEISS, 5); }).join("") + eck(BX - 12, y0 - 56, 24, 5 * rh + 78, INK, 0) + eck(BX + BB - 12, y0 - 56, 24, 5 * rh + 78, INK, 0));
    // Stadt auf dem Deckel: jedes Haus springt, wenn sein Loch am Kamm vorbeikommt
    const hub = r => { let m = 0; for (const [i, q] of LOCH) if (q === r) { const z = (xl(i) - KX) / 5.4; if (z >= 0 && z < 15 && t > 16) m = Math.max(m, Math.sin(Math.PI * z / 15) * (1 - z / 40)); } return zu ? 0 : m; };
    const fe = (x, y, sp, ze, an) => { let q = ""; for (let i = 0; i < sp; i++) for (let j = 0; j < ze; j++) q += eck(x + i * 38, y + j * 46, 22, 28, an ? INK : WEISS, 4); return q; };
    const H = [
      (a) => vieleck([[-66, 0], [-66, -130], [0, -190], [66, -130], [66, 0]], WEISS, 7) + linie("M-80,-118L0,-192L80,-118", 9) + fe(-42, -112, 2, 1, a) + eck(-18, -52, 36, 52, WEISS, 5),
      (a) => eck(-60, -300, 120, 300, WEISS, 7) + eck(-60, -300, 24, 300, R1, 5) + fe(-22, -278, 2, 5, a) + linie("M20,-300v-46", 6),
      (a) => eck(-86, -170, 172, 170, WEISS, 7) + vieleck([[-98, -170], [0, -222], [98, -170]], WEISS, 7) + `<circle cy="-190" r="13" fill="${WEISS}"${st(4)}/>` + [-62, -24, 14, 52].map(x => eck(x - 6, -140, 16, 126, a ? INK : WEISS, 4)).join(""),
      (a) => eck(-54, -238, 108, 238, WEISS, 7) + vieleck([[-54, -238], [54, -238], [54, -288]], R1, 6) + fe(-30, -214, 2, 4, a),
      (a) => eck(-52, -150, 104, 150, WEISS, 7) + vieleck([[-52, -150], [52, -150], [0, -330]], WEISS, 7) + fe(-11, -124, 1, 2, a) + linie("M0,-330v-34", 6)
    ];
    let h = ""; const X = [650, 800, 966, 1130, 1268];
    H.forEach((q, r) => { const u = hub(r); h += `<g transform="translate(${X[r]} ${r1(BY - 58 * u)})">${eck(-10, 0, 20, 58 * u + 4, INK, 0)}${q(u > 0.35)}</g>`; });
    setze(this.h, h);
    // Töne steigen über den Häusern auf; die Straßenbahn fährt über den Deckel
    let n = ""; const oben = [-200, -350, -230, -296, -370];
    for (const [i, r] of LOCH) { const z = (xl(i) - KX) / 5.4 - 4; if (z > 0 && z < 40 && t > 16 && !zu) { const u = z / 40; n += `<g transform="translate(${r1(X[r] + 16 * Math.sin(z * 0.2 + r))} ${r1(BY + oben[r] - 40 - 120 * haus(u))}) rotate(${(i % 3 - 1) * 10})">${note(0.72 * Math.min(1, z / 5) * (u > 0.8 ? (1 - u) * 5 : 1) + 0.01, i % 2 === 0)}</g>`; } }
    const bx = zu ? 700 : 700 + 520 * (0.5 - 0.5 * Math.cos(Math.PI * weg(t, 40, 90))) - 520 * weg(t, 150, 90), ho = t > 16 && !zu ? 3 * Math.abs(Math.sin(t * 0.35)) : 0;
    n += `<g transform="translate(${r1(bx)} ${r1(BY - ho)})">${linie("M-20,-66l20,-22l20,22", 5)}${eck(-92, -66, 184, 52, GRUEN, 6)}${[-78, -38, 2, 42].map(x => eck(x, -56, 30, 22, WEISS, 4)).join("")}<circle cx="-52" cy="-9" r="9" fill="${WEISS}"${st(5)}/><circle cx="52" cy="-9" r="9" fill="${WEISS}"${st(5)}/></g>`;
    setze(this.t, n);
    // Die Person dreht die Kurbel
    const w = lauf * 0.18 - 0.9, kx = BX + BB + 74, ky = 700, gx = kx + 62 * Math.cos(w), gy = ky + 62 * Math.sin(w), PX = 1640;
    fig(this.p, "kurbelt90", 0, PX, 880 - 5 * Math.sin(w), 1.12, { sp: true });
    setze(this.k, linie(`M${BX + BB},${ky}H${kx}`, 16) + linie(`M${kx},${ky}L${r1(gx)},${r1(gy)}`, 16) + `<circle cx="${kx}" cy="${ky}" r="13" fill="${WEISS}"${st(6)}/>` + spielarm(PX - 4, 880 - 5 * Math.sin(w) - 268, gx + 6, gy, -34));
  }
};

Object.assign(EFFEKTE, { p13Treppe, p13Verleih, p13Teppich, p13Psst, p13Dinge, p13Orchester, p13Ton, p13Partitur, p13Solo, p13Spieldose });
}
