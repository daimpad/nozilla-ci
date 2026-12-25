/* Paket 12: Open Source und Open Hardware. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
const KENNUNG = "p12";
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

/* ---- 77 Suppe für alle ---------------------------------------------------- */
const GEMUESE = {
  moehre: vieleck([[0, 60], [-22, -20], [-12, -34], [12, -34], [22, -20]], WEISS, 6) + linie("M0,-34L-18,-64M0,-34V-70M0,-34L18,-64M-17,0h16M12,18h-12", 5),
  lauch: vieleck([[-13, 62], [-13, -10], [-34, -62], [-12, -66], [0, -34], [12, -66], [34, -62], [13, -10], [13, 62]], WEISS, 6) + linie("M0,-34V10M-13,46h26M-8,62v10M0,62v12M8,62v10", 4),
  salz: vieleck([[-24, 54], [-30, -24], [30, -24], [24, 54]], WEISS, 6) + vieleck([[-30, -24], [-20, -52], [20, -52], [30, -24]], "url(#p12s-r)", 6) + `<circle cx="-8" cy="-40" r="3.5"/><circle cx="8" cy="-40" r="3.5"/><circle cx="0" cy="-32" r="3.5"/>`
};
const p12Suppe = {
  n: 250,
  baue(svg) {
    let holz = ""; for (const [x, y, w] of [[840, 866, 8], [1080, 866, -8], [960, 860, 0]]) holz += `<g transform="translate(${x} ${y}) rotate(${w})">${eck(-120, -16, 240, 32, WEISS, 6)}${linie("M-90,-4h60M-10,6h70M80,-5h22", 4)}</g>`;
    svg.innerHTML = blatt0("p12s-r", `${linie("M60,884H1860", 5)}<g class="r"></g><g class="m"></g><g class="k"></g><g class="i"></g><g class="t"></g>${holz}<g class="a"></g><g class="b"></g><g class="f"></g><g class="v"></g>`);
    for (const k of "rmkitfabv") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    const TX = 960, TY = 590, B = 280;
    // Rezept: zwei Zutaten, die dritte kommt nach dem Kosten dazu
    const neu1 = f >= 134 && f < 242, u3 = neu1 ? feder(f, 134, 12) : 0, kl = q => `<g transform="scale(.52)">${GEMUESE[q]}</g>`;
    setze(this.r, `<g transform="translate(1390 44) rotate(2)"><rect x="12" y="12" width="400" height="300"/>${eck(0, 0, 400, 300, WEISS, 6)}${eck(160, -14, 80, 28, INK, 0)}${["moehre", "lauch"].map((q, i) => `<g transform="translate(70 ${72 + i * 82})">${kl(q)}</g>${linie(`M130,${72 + i * 82}h${[190, 150][i]}`, 10)}`).join("")}${u3 > 0 ? `<g transform="translate(70 238) scale(${u3.toFixed(2)})">${kl("salz")}</g>${linie(`M130,238h${r1(110 * weg(f, 140, 10))}`, 10)}` : ""}${f >= 150 && neu1 ? eck(300, 212, 54, 54, GRUEN, 6) + haken(324, 244, 40, 9) : ""}</g>`);
    // Topf mit Feuer
    const br = [0, 1, 2, 3, 4].map(i => { const x = 760 + i * 100, h = 62 + 16 * Math.sin(f * 0.21 + i * 2.1), s = 6 * Math.sin(f * 0.16 + i); return vieleck([[x - 24, 862], [x - 16 + s, 862 - h * 0.6], [x - 4 + s, 862 - h * 0.42], [x + 6 + s, 862 - h], [x + 24, 862]], WEISS, 5); }).join("");
    const platsch = [[34, -1], [66, 1], [186, 0]].find(q => f >= q[0] && f < q[0] + 12), wa = platsch ? 4 * Math.sin((f - platsch[0]) * 1.4) * (1 - (f - platsch[0]) / 12) : 0;
    setze(this.t, `<g transform="translate(0 ${r1(wa)})">${linie(`M${TX - B},${TY + 80}h-46v60h46M${TX + B},${TY + 80}h46v60h-46`, 12)}${vieleck([[TX - B, TY], [TX + B, TY], [TX + B - 20, 806], [TX - B + 20, 806]], WEISS, 8)}<polygon points="${ecken([[TX + B - 96, TY + 6], [TX + B - 6, TY + 6], [TX + B - 24, 802], [TX + B - 100, 802]])}" fill="url(#p12s-r)"/>${eck(TX - B - 14, TY - 10, 2 * B + 28, 24, WEISS, 7)}</g>` + br);
    let sp = "";
    if (platsch) { const z = f - platsch[0]; for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.2 + 0.12 * i), q = 30 + z * 9; sp += eck(TX + platsch[1] * 110 + Math.cos(a) * q - 6, TY - 20 + Math.sin(a) * q + z * z * 0.7, 12, 12, WEISS, 4); } }
    // Dampf
    sp += [0, 1, 2].map(i => { const u = ((f / 50 + i / 3) % 1), x = TX + [-225, 190, 245][i]; return u < 0.86 ? linie(`M${r1(x)},${r1(TY - 40 - 130 * u)}q18,-20 0,-40t0,-40`, 6) : ""; }).join("");
    setze(this.v, sp);
    // Zutaten fliegen in den Topf
    const wurf = (ab, x0, y0, art, sx) => { const u = anteil(f, ab, 18); return u > 0 && u < 1 ? `<g transform="translate(${r1(mische(x0, TX + sx * 110, u))} ${r1(mische(y0, TY + 30, u) - 4 * 230 * u * (1 - u))}) rotate(${r1(-sx * 300 * u)})">${GEMUESE[art]}</g>` : ""; };
    const haelt = (bis, x, y, art) => f < bis ? `<g transform="translate(${x} ${y}) rotate(12)">${GEMUESE[art]}</g>` : "";
    setze(this.i, wurf(20, 560, 560, "moehre", -1) + wurf(52, 1360, 560, "lauch", 1) + wurf(170, 1090, 330, "salz", 0));
    // Personen links und rechts werfen, die mittlere rührt, kostet und ändert das Rezept
    const seit = (g, wer, x, ab, sp1) => { const [n, i] = haltung(f, [[0, "steht45"], [ab - 6, "steht45>wirft45"], [ab + 26, "steht45"], [204, "steht45>freut45"], [242, "steht45"]]); fig(g, n, i, x, 866 - (f >= 210 && f < 240 ? 18 * Math.abs(Math.sin((f - 210) * 0.21)) : 0), 1.12, { wer, sp: sp1 }); return n; };
    const h1 = seit(this.a, "p12-a", 430, 20, false), h2 = seit(this.b, "p12-b", 1490, 52, true);
    const vor = (h, x, sp1, art, ab) => { if (f >= ab || f < 0) return ""; const [n, i] = haltung(f, [[0, "steht45"], [ab - 6, "steht45>wirft45"]]), [hx, hy] = hand(n, i, x, 866, 1.12, 1, sp1); return `<g transform="translate(${r1(hx)} ${r1(hy - 30)}) rotate(${sp1 ? -14 : 14})">${GEMUESE[art]}</g>`; };
    setze(this.f, vor(h1, 430, false, "moehre", 20) + vor(h2, 1490, true, "lauch", 52));
    const M = 1.2, mx = 960, my = 748, [n, i] = haltung(f, [[0, "steht0>ruehrt0"], [84, "ruehrt0>kostet0"], [106, "kostet0>denkt0"], [128, "denkt0>zeigt0"], [158, "zeigt0>ruehrt0"], [192, "ruehrt0>kostet0"], [206, "kostet0>freut0"], [242, "steht0>ruehrt0"]]), i2 = f < 20 || f >= 242 ? 9 : i;
    fig(this.m, n, i2, mx, my, M);
    const [hx, hy] = hand(n, i2, mx, my, M);
    // Kelle: im Topf beim Rühren, am Mund beim Kosten
    const kost = f >= 88 && f < 108 || f >= 194 && f < 208, r = Math.sin(f * 0.16), im = !kost && !(f >= 128 && f < 166) && !(f >= 206 && f < 242);
    setze(this.k, kost ? zug([[hx + 130, hy + 60], [hx + 6, hy - 6]], 14, INK) + zug([[hx + 130, hy + 60], [hx + 6, hy - 6]], 4, WEISS) + vieleck([[hx - 36, hy - 22], [hx + 16, hy - 22], [hx + 8, hy + 8], [hx - 28, hy + 8]], WEISS, 5) : im && f < 84 || im && f >= 166 ? zug([[hx, hy - 46], [hx + 40 * r + 30, TY + 70]], 14, INK) + zug([[hx, hy - 46], [hx + 40 * r + 30, TY + 70]], 4, WEISS) : "");
    const kn = this.k.parentNode; void kn; void h1; void h2;
  }
};

/* ---- 78 Turm auf einem Klötzchen -------------------------------------------- */
const p12Turm = {
  n: 210,
  baue(svg) {
    const s = this.s = 4.3, R1 = "url(#p12t-r)";
    svg.innerHTML = blatt0("p12t-r", `<g class="p" transform="translate(960 812)">${kasten(-2.8, -2.8, -8, 5.2, 5.2, 8, s, R1, PAPIER, WEISS, 5)}</g><g class="k" transform="translate(960 812)"></g><g class="t"></g><g class="f"></g><g class="z"></g>`);
    for (const k of "fktz") this[k] = svg.querySelector("." + k);
    this.k.innerHTML = kasten(-0.42, -0.42, 0, 0.84, 0.84, 22, s, GRUEN, GRUEN, GRUEN, 6);
    // Lagen von unten nach oben: [r, l, Höhe über dem Klötzchen, Maße, Zeichnung]; Mitte bei (0, 0)
    const rechts = (r, l, z, d, w = 1) => `<g transform="${aufRechts(r, l, z, s)}">${linie(d, w)}</g>`, links = (r, l, z, d, w = 1) => `<g transform="${aufLinks(r, l, z, s)}">${linie(d, w)}</g>`;
    const K = (r, l, z, a, b, h) => kasten(r, l, z, a, b, h, s, R1, WEISS, WEISS, 5);
    const fenster = (n, m, dx, dy) => { let d = ""; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) d += `M${4 + i * dx},${5 + j * dy}h4v5h-4z`; return d; };
    const lagen = [];
    lagen.push([0, K(-0.6, -0.6, 0, 1.2, 1.2, 7)]);
    lagen.push([7, K(-0.75, -0.75, 7, 1.5, 1.5, 24) + rechts(0.75, 0.75, 31, "M4,5h28v5h-28zM4,13h28v5h-28zM7,7.5h9M7,15.5h14M28,7.5h1M28,15.5h1")]);
    lagen.push([31, K(-1.45, -1.45, 31, 2.9, 2.9, 7)]);
    // Zwei Säulen und dazwischen ein Haus
    lagen.push([38, K(-1.3, -1.3, 38, 0.9, 0.9, 32) + K(0.45, -1.3, 38, 0.9, 0.9, 32) + rechts(1.35, -0.4, 70, "M4,6h13M4,12h13M4,18h13M4,24h13", 1.4) + K(-1.3, 0.45, 38, 0.9, 0.9, 32) + K(0.3, 0.3, 38, 1.05, 1.05, 32) + rechts(1.35, 1.35, 70, fenster(2, 3, 10, 9)) + links(0.3, 1.35, 70, "M5,8h15M5,14h15M5,20h15", 1.4)]);
    lagen.push([70, K(-1.75, -1.75, 70, 3.5, 3.5, 8) + rechts(1.75, 1.75, 78, "M5,4h8M18,4h30M54,4h6M66,4h12", 1.8)]);
    lagen.push([78, K(-1.5, -1.5, 78, 1.3, 1.3, 40) + K(0.2, -1.5, 78, 1.4, 1.2, 26) + K(-1.5, 0.2, 78, 1.2, 1.4, 22) + links(-1.5, 1.6, 100, "M5,6h20M5,12h14", 1.4) + K(0.2, 0.2, 78, 1.4, 1.4, 34) + rechts(1.6, 1.6, 112, fenster(3, 3, 9.5, 9)) + rechts(1.6, -0.3, 104, "M5,5h18v12h-18zM8,13l4,-4l4,3l4,-5", 1.2)]);
    lagen.push([112, K(-1.3, -1.3, 118, 0.9, 0.9, 8) + linie(`M${ipw(-0.85, -0.85, 126, s).map(r1)}v-78M${ipw(-0.85, -0.85, 138, s).map(r1)}l-22,-14M${ipw(-0.85, -0.85, 138, s).map(r1)}l22,-14`, 5) + K(0.45, 0.45, 112, 0.9, 0.9, 12)]);
    this.lagen = lagen;
    this.l = neu(this.t, lagen.map(() => "<g></g>").join("")).children;
    lagen.forEach((q, i) => { this.l[i].innerHTML = q[1]; });
  },
  zeige(f) {
    const s = this.s;
    // Wanken: leise, dann ein Windstoß, dann gefangen; am Ende wieder leise (die Schleife schließt)
    const wind = weg(f, 56, 16) * (1 - weg(f, 112, 60)), w = 1.1 * Math.sin(PI2 * f / 70) + wind * 5.2 * Math.sin(PI2 * (f - 56) / 42);
    [...this.l].forEach((g, i) => { const h = this.lagen[i][0]; schiebe(g, 960 + w * h * 0.06, 812 - 22 * s, ` rotate(${r1(w * 0.62 * 10) / 10})`); });
    const [n, i] = haltung(f, [[0, "haelt90"], [62, "haelt90>schaut90"], [78, "schaut90>stemmt90"], [160, "stemmt90>haelt90"]]);
    const zit = f >= 82 && f < 158 ? 2.2 * Math.sin(f * 2.3) : 0;
    fig(this.f, n, i, 960 - 226 + zit, 912, 0.92);
    let z = "";
    if (f >= 60 && f < 104) { const u = f - 60; for (const [y, L, d] of [[180, 260, 0], [300, 200, 6], [430, 230, 3]]) { const a = Math.max(u - d, 0) * 34, x0 = 40 + a, x1 = Math.min(x0 + L, 640); if (x0 < 640 && a > 0) z += linie(`M${r1(x0)},${y}H${r1(x1)}${x1 < 600 ? "q34,0 30,-30q-6,-22 -26,-12" : ""}`, 6); } }
    if (f >= 84 && f < 160) for (let k = 0; k < 3; k++) { const u = ((f - 84) / 26 + k / 3) % 1; z += `<path d="M0,-14l8,14a8.500,8.500 0 1 1 -16,0z" transform="translate(${r1(740 - 60 * u - k * 14)} ${r1(520 - 50 * Math.sin(u * 3) + 40 * u + k * 12)}) rotate(${-30 + 50 * u})" fill="${WEISS}"${st(4)}/>`; }
    setze(this.z, z);
  }
};

/* ---- 79 Gerät zerlegt sich geordnet ------------------------------------------- */
const zahnrad = (g, z = 9, riss = false, farbe = WEISS) => { const p = []; for (let i = 0; i < z; i++) for (const [q, r] of [[-0.3, 0.76], [-0.2, 1], [0.2, 1], [0.3, 0.76]]) { const a = PI2 * (i + q) / z; p.push([g * r * Math.cos(a), g * r * Math.sin(a)]); } return [p, `<circle r="${r1(g * 0.24)}" fill="${WEISS}"/>`, riss, farbe]; };
const p12Zerlegt = {
  n: 250,
  baue(svg) {
    this.s = 5.2;
    svg.innerHTML = blatt0("p12z-r", `<g class="g" transform="translate(960 560)"></g><g class="z"></g>`);
    this.g = svg.querySelector(".g"); this.z = svg.querySelector(".z");
  },
  zeige(f) {
    const s = this.s, A = 2.3, B = 3.1, R1 = "url(#p12z-r)", auf = weg(f, 36, 40), zu = weg(f, 168, 36), e = auf * (1 - zu), P = (r, l, z) => ipw(r, l, z, s);
    const ganz = f >= 206 && f < 242, defekt = f < 122, tanz = ganz ? Math.abs(Math.sin((f - 206) * 0.26)) : 0, stoss = f >= 10 && f < 34 && f % 12 < 5 ? 3 * Math.sin(f * 2.6) : 0;
    const boden = -24 * e, schweb = i => e * 2.2 * Math.sin(f * 0.07 + i);
    const K = (r, l, z, a, b, h, o = WEISS) => kasten(r, l, z, a, b, h, s, R1, o, WEISS, 5);
    // Höhe jedes Teils: zusammengesetzt und schwebend
    const H = [[0, -30], [3, -13], [7, 8], [11, 44], [0, 0]].map(([a, b], i) => a + (b - a) * e + schweb(i));
    let t = "";
    const lot = (z0, z1) => e > 0.3 ? linie([[0.15, B - 0.15], [A - 0.15, B - 0.15], [A - 0.15, 0.15]].map(([r, l]) => `M${P(r, l, z0).map(r1)}L${P(r, l, z1).map(r1)}`).join(""), 3, ' stroke-dasharray="12 10"') : "";
    if (e < 0.02) {
      // Gerät als Ganzes: Lautsprecher, Anzeige, Griff
      const dz = 5 * tanz; t = `<g transform="translate(${r1(stoss)} ${r1(-dz * s * 0.6)}) ${ganz ? `rotate(${r1(2 * Math.sin((f - 206) * 0.26))} 0 100)` : ""}">${K(0, 0, 0, A, B, 26)}${this.front(26, ganz)}${this.knoepfe(26)}</g>`;
    } else {
      // Bodenwanne
      const z0 = H[0]; t += vieleck([P(0, 0, z0 + 3), P(A, 0, z0 + 3), P(A, B, z0 + 3), P(0, B, z0 + 3)], WEISS, 5) + kasten(0, 0, z0 - 3, A, B, 6, s, R1, WEISS, WEISS, 5) + vieleck([P(0.18, 0.18, z0 + 3), P(A - 0.18, 0.18, z0 + 3), P(A - 0.18, B - 0.18, z0 + 3), P(0.18, B - 0.18, z0 + 3)], R1, 4);
      t += lot(z0 + 3, H[1]);
      // Platine mit Bauteilen
      const z1 = H[1]; t += K(0.2, 0.2, z1, A - 0.4, B - 0.4, 2) + K(0.5, 0.5, z1 + 2, 0.7, 0.8, 3) + K(0.5, 1.9, z1 + 2, 0.5, 0.7, 4) + K(1.4, 0.5, z1 + 2, 0.4, 0.4, 5) + `<g transform="${aufOben(0, 0, z1 + 2, s)}">${linie("M31,20h7v14M14,33v10M26,56h10v8M36,14v-4", 0.8)}</g>`;
      t += lot(z1 + 2, H[2]);
      // Zahnrad: das gebrochene geht, das neue grüne kommt
      const z2 = H[2], rad = (dx, dy, riss, farbe, w) => { const [p, n] = zahnrad(23, 9), q = p.map(x => [x[0] * Math.cos(w) - x[1] * Math.sin(w), x[0] * Math.sin(w) + x[1] * Math.cos(w)]), M = z => { const c = P(A / 2, B / 2, z); return `matrix(${s} ${s / 2} ${-s} ${s / 2} ${r1(c[0] + dx)} ${r1(c[1] + dy)})`; }; return `<g transform="${M(z2)}"><polygon points="${ecken(q)}"${st(1)}/></g><g transform="${M(z2 + 3)}"><polygon points="${ecken(q)}" fill="${farbe}"${st(0.9)}/>${n.replace("/>", st(0.8) + "/>")}${riss ? `<path d="M5,2l5,-4l3,6l6,-3l5,5" fill="none"${st(1.6)}/><path d="M-5,-4l-6,-2l-2,-6l-7,-3" fill="none"${st(1.2)}/>` : ""}</g>`; };
      const raus = Math.pow(anteil(f, 92, 26), 1.7), rein = weg(f, 118, 30);
      if (f < 118) t += rad(1150 * raus, 420 * raus * raus - 120 * Math.sin(Math.PI * raus), true, WEISS, 2.2 * raus);
      if (f >= 118) t += rad(-1150 * (1 - rein), -60 * (1 - rein), false, GRUEN, -3 * (1 - rein) + (e > 0.5 ? (f - 148 > 0 ? 0.03 * (f - 148) : 0) : 0.6));
      t += lot(z2 + 4, H[3]);
      // Haube
      const z3 = H[3], h = 26 - 11 + 11; t += K(0, 0, mische(0, z3, e > 0 ? 1 : 0) * (1) - 11 * (1 - e), A, B, h - 0) + this.front(z3 - 11 * (1 - e) + h, f > 150, e > 0.4) + this.knoepfe(z3 - 11 * (1 - e) + h);
      // Schrauben drehen sich heraus
      const z4 = z3 - 11 * (1 - e) + h, sh = 14 * Math.max(0, e * 1.6 - 0.6) + 0.2;
      for (const [r, l] of [[0.25, 0.25], [A - 0.25, 0.25], [0.25, B - 0.25], [A - 0.25, B - 0.25]]) { const a = P(r, l, z4 + sh), w = e * 9; if (sh > 1) t += linie(`M${P(r, l, z4).map(r1)}L${a.map(r1)}`, 3, ' stroke-dasharray="8 7"') + linie(`M${a.map(r1)}v-26M${r1(a[0] - 7)},${r1(a[1] - 8)}l14,-5M${r1(a[0] - 7)},${r1(a[1] - 17)}l14,-5`, 5); t += `<ellipse cx="${r1(a[0])}" cy="${r1(a[1] - (sh > 1 ? 30 : 0))}" rx="15" ry="8.500" fill="${WEISS}"${st(4)}/>` + linie(`M${r1(a[0] - 11 * Math.cos(w))},${r1(a[1] - (sh > 1 ? 30 : 0) - 6 * Math.sin(w))}L${r1(a[0] + 11 * Math.cos(w))},${r1(a[1] - (sh > 1 ? 30 : 0) + 6 * Math.sin(w))}`, 4); }
    }
    setze(this.g, t); this.g.setAttribute("transform", `translate(960 ${r1(mische(470, 545, e))}) scale(${(1.4 - 0.4 * e).toFixed(3)})`);
    let z = "";
    if (f < 34 && f >= 6) z += zeichen("?", 960 + 14 * Math.sin(f * 0.2), 262, 170);
    if (ganz) { const k = (f - 206) / 36; z += [[620, 420, 0], [1290, 330, 0.4], [1360, 540, 0.75]].map(([x, y, d]) => { const u = (k * 1.6 + d) % 1; return `<g transform="translate(${x} ${r1(y - 90 * u)}) rotate(${r1(10 * Math.sin(u * 9))})">${note(0.9)}</g>`; }).join(""); }
    if (f >= 146 && f < 158) z += linie("M560,560l-40,-16M600,480l-34,-34M1360,560l40,-16M1320,480l34,-34", 8);
    setze(this.z, z); void defekt; void boden;
  },
  front(z, an, leer) {
    const s = this.s; let loch = ""; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) loch += `<circle cx="${44 + i * 6.2}" cy="${5.500 + j * 5}" r="1.4"/>`;
    return `<g transform="${aufRechts(2.3, 3.1, z, s)}"><rect x="6" y="4" width="30" height="17" fill="${WEISS}"${st(1)}/>${leer ? linie("M10,12.500h22", 1.2) : an ? gesicht(21, 10.4, 0.16, "froh", 0, 0, false, 50) : gesicht(21, 10.6, 0.16, "traurig", 0, 0, false, 50)}${loch}</g>`;
  },
  knoepfe(z) { const s = this.s; return kasten(0.7, 0.6, z, 0.5, 0.5, 4, s, "url(#p12z-r)", WEISS, WEISS, 4) + kasten(0.7, 1.35, z, 0.5, 0.5, 4, s, "url(#p12z-r)", WEISS, WEISS, 4) + kasten(0.7, 2.1, z, 0.5, 0.5, 4, s, "url(#p12z-r)", WEISS, WEISS, 4); }
};
/* ---- 108 Schraube mit Geheimnis ------------------------------------------------ */
const p12Schraube = {
  n: 270,
  baue(svg) {
    this.C = [1370, 440];
    // Köpfe der Schraubendreher, je um (0, 0): Schlitz, Kreuz, Sechskant, Fragezeichen
    const sechs = [...Array(6)].map((_, i) => [40 * Math.cos(i * PI2 / 6), 40 * Math.sin(i * PI2 / 6)]);
    this.kopf = [eck(-46, -9, 92, 18, INK, 0), `<path d="M-46,-11H-11V-46H11V-11H46V11H11V46H-11V11H-46Z"/>`, `<polygon points="${ecken(sechs)}"/>`];
    this.frage = "M-26,-22C-26,-58 28,-58 28,-24C28,0 0,0 0,26M0,44V58";
    svg.innerHTML = blatt0("p12h-r", `${linie("M60,884H1860", 5)}<rect x="1016" y="96" width="740" height="788"/>${eck(1000, 80, 740, 804, WEISS, 8)}${[[1050, 130], [1690, 130], [1050, 834], [1690, 834]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="${WEISS}"${st(5)}/>`).join("")}<g class="i"></g><g class="k"></g><g class="s"></g><g class="p"></g><g class="w"></g><g class="v"></g>`);
    for (const k of "ikspwv") this[k] = svg.querySelector("." + k);
    const [p1] = zahnrad(74, 10), [p2] = zahnrad(52, 8);
    this.i.innerHTML = eck(1110, 180, 520, 520, "url(#p12h-r)", 8) + `<g transform="translate(1290 480)"><polygon points="${ecken(p1)}" fill="${WEISS}"${st(6)}/><circle r="20" fill="${WEISS}"${st(6)}/></g><g transform="translate(1402 392)"><polygon points="${ecken(p2)}" fill="${WEISS}"${st(6)}/><circle r="14" fill="${WEISS}"${st(6)}/></g>` + eck(1470, 520, 110, 110, GRUEN, 7) + haken(1520, 584, 84, 17);
  },
  zeige(f) {
    const [cx, cy] = this.C, G = 1.3, FY = 862, arm1 = (n, i, x) => { const h = hand(n, i, x, FY, G), c = Math.cos(22 * Math.PI / 180), q = Math.sin(22 * Math.PI / 180); return [h[0] + 395 * c, h[1] - 395 * q]; }, dreh = 400 * weg(f, 196, 30), raus = Math.pow(anteil(f, 222, 14), 1.6), klappe = weg(f, 232, 14), zu = f >= 264, S = 1.7;
    // Platte mit der Schraube; am Ende klappt sie weg und zeigt das Innere
    setze(this.k, zu || klappe <= 0 ? eck(1110, 180, 520, 520, WEISS, 8) + linie("M1140,214h90M1140,236h60M1510,664h90M1540,642h60", 6) : klappe < 1 || true ? vieleck([[1110, 180], [mische(1630, 1016, klappe), 180 - 60 * Math.sin(klappe * 2.6)], [mische(1630, 1016, klappe), 700 + 60 * Math.sin(klappe * 2.6)], [1110, 700]], WEISS, 8) : "");
    const w = zu ? 0 : dreh, sx = zu ? 0 : raus;
    setze(this.s, sx >= 1 ? "" : `<g transform="translate(${r1(cx + 260 * sx)} ${r1(cy + 640 * sx * sx - 160 * sx)}) rotate(${r1(w + 200 * sx)}) scale(${S})"><circle r="86" fill="${WEISS}"${st(4.5)}/><circle r="70" fill="none"${st(2)}/><path d="${this.frage}" fill="none"${st(24)}/></g>`);
    // Versuche: Schlitz, Kreuz, Sechskant. Danach zeichnet sich die Person das passende Werkzeug
    let t = "", v = "";
    const geraet = (x, y, wi, kopf, u = 1, w0 = 0) => {                 // Kopf vorn bei (x, y), Schaft und Griff nach links unten
      const L = 330, ps = `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(wi)})">${zug([[-30, 0], [-L * u, 0]], 26, INK)}${zug([[-30, 0], [-L * u, 0]], 14, WEISS)}${u >= 1 ? eck(-L - 150, -34, 170, 68, WEISS, 6) + `<rect x="${-L - 146}" y="4" width="162" height="26" fill="url(#p12h-r)"/>` + linie(`M${-L - 130},-14h130`, 5) : ""}</g>`;
      return ps + `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w0)})"><circle r="74" fill="${WEISS}"${st(6)}/>${kopf}</g>`;
    };
    const AB = [14, 52, 90], HX = 1370 - (arm1("steht90>dreht90", 9, 0)[0]);
    let px = 560;
    AB.forEach((ab, k) => {
      if (f < ab || f >= ab + 38) return;
      const hin = weg(f, ab + 6, 12), z = f - ab - 18, nein = z >= 0 && z < 11, ab2 = Math.max(z - 12, 0), x = mische(560, HX - 96, hin) - 0;
      px = ab2 > 0 ? mische(HX - 96, 560, weg(f, ab + 30, 8)) : x;
      const [tx, ty] = arm1("steht90>setzt90", (Math.min(f, ab + 30) - ab) / 2, x);
      if (ab2 > 0) { t += `<g transform="translate(${r1(-ab2 * 7)} ${r1(ab2 * ab2 * 5.5)}) rotate(${-ab2 * 3} 900 600)">${geraet(tx, ty, -22, this.kopf[k])}</g>`; return; }
      t += geraet(tx + (nein ? 9 * Math.sin(z * 1.7) : 0), ty, -22, this.kopf[k], 1, nein ? 16 * Math.sin(z * 1.7) : 0);
      if (z >= 0) v += kreuz(1566, 246, 90, 22);
    });
    if (f >= 128 && f < 146) v += zeichen("?", 610, 330, 170);
    // Zeichnen: erst der Kopf, dann Schaft und Griff als Strich, dann gefüllt
    if (f >= 146 && f < 180) {
      const u = anteil(f, 148, 28), teil = (a, b) => Math.min(Math.max((u - a) / (b - a), 0), 1), O = [1000 - 90, 470];
      const d = [["M74,0A74,74 0 1 1 74,-1", 0, 0.35], [this.frage, 0.35, 0.62], ["M-70,28L-306,124M-60,54L-296,150M-300,106L-460,172L-434,236L-272,170Z", 0.62, 1]];
      let sp = [0, 0];
      t += `<g transform="translate(${O[0]} ${O[1]})">` + d.map(([p, a, b], i) => { const q = teil(a, b); return q > 0 ? `<path d="${p}" fill="none"${st(i === 1 ? 20 : 7)} pathLength="100" stroke-dasharray="${r1(100 * q)} 200"/>` : ""; }).join("") + "</g>";
      const a1 = teil(0, 0.35), a2 = teil(0.35, 0.62), a3 = teil(0.62, 1);
      sp = a2 <= 0 ? [74 * Math.cos(PI2 * a1), 74 * Math.sin(PI2 * a1)] : a3 <= 0 ? [mische(-26, 0, a2) + 40 * Math.sin(a2 * Math.PI), mische(-40, 56, a2)] : [mische(-70, -440, a3) + 20 * Math.sin(a3 * 22), mische(40, 195, a3) + 26 * Math.cos(a3 * 22)];
px = mische(560, 250, a3);
      const tip = [O[0] + sp[0], O[1] + sp[1]], hd = hand("steht45>zeichnet45", 9, px, FY, G), wi = Math.atan2(hd[0] - tip[0], tip[1] - hd[1]) * 180 / Math.PI;
      t += `<g transform="translate(${r1(tip[0])} ${r1(tip[1])}) rotate(${r1(wi)})">${vieleck([[0, 0], [-13, -34], [13, -34]], WEISS, 5)}<polygon points="0,0 -5,-13 5,-13"/>${eck(-13, -190, 26, 156, WEISS, 5)}${linie("M0,-34V-190", 3)}${eck(-13, -210, 26, 20, INK, 0)}</g>`;
    }
    const passt = f >= 180 && f < 236;
    if (passt) {
      const hin = weg(f, 184, 10), los = f >= 224 ? f - 224 : 0;
      px = mische(f < 184 ? 250 : 250, HX, hin); t += geraet(mische(910, cx, hin) - los * 16, mische(470, cy, hin) + los * los * 0.8, -22, `<path d="${this.frage}" fill="none"${st(20)}/>`, 1, f < 224 ? dreh : 400);
      if (f >= 196 && f < 222) v += linie(`M${cx - 176},${cy - 60}A186,186 0 0 1 ${cx - 40},${cy - 182}m-34,-14l34,14l-18,30`, 9);
      if (los) px = HX;
    }
    setze(this.w, t); setze(this.v, v);
    const [n, i] = haltung(f, [[0, "steht90"], [14, "steht90>setzt90"], [44, "steht90"], [52, "steht90>setzt90"], [82, "steht90"], [90, "steht90>setzt90"], [118, "steht45>zuckt45"], [130, "steht45>denkt45"], [146, "denkt45>zeichnet45"], [182, "steht90>dreht90"], [226, "steht45>freut45"], [262, "steht90"]]);
    fig(this.p, n, i, f >= 236 ? (f >= 264 ? 560 : mische(HX, 640, weg(f, 236, 12))) : px, FY, G);
  }
};

/* ---- 109 Gabelung ---------------------------------------------------------------- */
const p12Gabel = {
  n: 250,
  baue(svg) {
    this.s = 3.6;
    svg.innerHTML = blatt0("p12g-r", `<g transform="translate(900 160)">${kasten(0, 0, -12, 11, 8.6, 12, this.s, "url(#p12g-r)", PAPIER, WEISS, 5)}<g class="w"></g><g class="b1"></g><g class="h"></g><g class="b2"></g></g>`);
    for (const k of ["w", "b1", "h", "b2"]) this[k] = svg.querySelector("." + k);
  },
  /* Haus mit First längs r; teil: 0 ganz, -1 nur die Hälfte bei kleinem l, 1 nur die bei großem l */
  haus(r, l, a, b, h, teil, stock = 1) {
    const s = this.s, P = (...q) => ipw(...q, s), D = 20, m = l + b / 2, R1 = "url(#p12g-r)", z1 = h * stock;
    const l0 = teil === 1 ? m : l, l1 = teil === -1 ? m : l + b, hoch = q => z1 + D * (1 - Math.abs(q - m) / (b / 2)), ro = r + a;
    let t = "";
    if (teil !== 1) t += vieleck([P(r - 0.12, l - 0.12, z1 - 2), P(ro + 0.12, l - 0.12, z1 - 2), P(ro + 0.12, m, z1 + D), P(r - 0.12, m, z1 + D)], WEISS, 5);
    // Giebel zur rechten Seite
    const g = [P(ro, l1, 0), P(ro, l0, 0), P(ro, l0, hoch(l0))]; if (teil === 0) g.push(P(ro, m, z1 + D)); g.push(P(ro, l1, hoch(l1)));
    t += vieleck(g, WEISS, 5);
    // Wand vorn links, bei der linken Hälfte ist sie der offene Schnitt mit Zimmern
    if (teil === -1) t += vieleck([P(r, m, 0), P(ro, m, 0), P(ro, m, z1 + D), P(r, m, z1 + D)], R1, 5) + linie(`M${P(r, m, z1).map(r1)}L${P(ro, m, z1).map(r1)}M${P(r + a / 2, m, 0).map(r1)}L${P(r + a / 2, m, z1).map(r1)}`, 5);
    else { t += vieleck([P(r, l1, 0), P(ro, l1, 0), P(ro, l1, z1), P(r, l1, z1)], R1, 5); for (let k = 0; k < stock; k++) { const zf = z1 - k * h - 6; t += `<g transform="${aufLinks(r, l1, zf, s)}">${[0.18, 0.6].map(q => `<rect x="${r1(q * a * 24)}" y="0" width="${r1(a * 5.6)}" height="${r1(h * 0.42)}" fill="${PAPIER}"${st(1.3)}/><path d="M${r1(q * a * 24 + a * 2.8)},0v${r1(h * 0.42)}" fill="none"${st(1)}/>`).join("")}</g>`; } t += vieleck([P(r - 0.12, l + b + 0.12, z1 - 2), P(ro + 0.12, l + b + 0.12, z1 - 2), P(ro + 0.12, m, z1 + D), P(r - 0.12, m, z1 + D)], WEISS, 5) + linie([0.33, 0.66].map(q => `M${P(r - 0.12, mische(m, l + b, q), z1 + D * (1 - q)).map(r1)}L${P(ro + 0.12, mische(m, l + b, q), z1 + D * (1 - q)).map(r1)}`).join(""), 3); }
    // Tür und Fenster auf dem Giebel, geteilt mit dem Haus
    const M = aufRechts(ro, l + b, z1, s), B = b * 24, c = B / 2, id = `p12g-c${teil + 1}${Math.round(b * 10)}`, x0 = teil === -1 ? c : 0, x1 = teil === 1 ? c : B;
    let d = ""; for (let k = 0; k < stock; k++) { const y = 6 + k * h; if (k === stock - 1) d += `<rect x="${c - 5}" y="${z1 - 17}" width="10" height="17" fill="${WEISS}"${st(1.3)}/>`; else d += `<rect x="${c - 5}" y="${y}" width="10" height="${r1(h * 0.42)}" fill="${PAPIER}"${st(1.3)}/>`; d += [0.14, 0.7].map(q => `<rect x="${r1(q * B)}" y="${y}" width="${r1(B * 0.17)}" height="${r1(h * 0.42)}" fill="${PAPIER}"${st(1.3)}/>`).join(""); }
    t += `<clipPath id="${id}"><rect x="${x0}" y="-40" width="${x1 - x0}" height="${z1 + 40}"/></clipPath><g transform="${M}"><g clip-path="url(#${id})">${d}</g></g>`;
    return t;
  },
  zeige(f) {
    const s = this.s, P = (r, l, z = 0) => ipw(r, l, z, s), R1 = "url(#p12g-r)";
    // Der Weg liegt von Anfang an vor dem Haus, gabelt sich mit ihm, und beide Arme laufen bis zum Rand der Platte
    const v = f >= 244 ? 0 : weg(f, 44, 44), L = 4.3, br = 0.75, rg = 3.6, rk = rg + 2.2 * v, re = 11;
    const arme = [mische(L, 6.55, v), mische(L, 2.05, v)].map(a => ecken([[0, L - br], [rg, L - br], [rk, a - br], [re, a - br], [re, a + br], [rk, a + br], [rg, L + br], [0, L + br]].map(q => P(...q))));
    setze(this.w, arme.map(p => `<polygon points="${p}" fill="none"${st(9)}/>`).join("") + arme.map(p => `<polygon points="${p}" fill="${WEISS}"/>`).join(""));
    // Haus fährt den Weg entlang und teilt sich
    const A = 2.0, B = 2.2, h = 20, start = 0.35, hr = mische(start, 1.55, f >= 244 ? 0 : weg(f, 18, 26)), t = f >= 244 ? 0 : weg(f, 46, 44), rr = hr + 4.4 * t, d1 = 2.25 * t;
    const wach = f >= 244 ? 0 : 1, ruck = f >= 40 && f < 48 ? 2.5 * Math.sin(f * 2.2) : 0;
    let b = "", v1 = "", v2 = "";
    if (t <= 0.001) b = `<g transform="translate(${r1(ruck)} 0)">${this.haus(hr, L - B / 2, A, B, h, 0)}</g>` + (f >= 40 && f < 48 ? linie(`M${P(hr + A, L, 34).map(r1)}l-7,14l12,10l-10,14l9,14`, 6) : "");
    else {
      // hinten rechts: bekommt eine flache, breite Ergänzung mit Garten; vorn links: wächst in die Höhe
      const e1 = wach * weg(f, 104, 22), l2 = L - B / 2 - d1, m2 = l2 + B / 2, breit = 1.1 * e1;
      const stock = f < 104 ? 1 : f < 124 ? 1 : f < 142 ? 2 : f < 160 ? 3 : 4, l3 = L - B / 2 + d1, m3 = l3 + B / 2, hops = [124, 142, 160].reduce((q, x) => f >= x && f < x + 8 ? 5 * Math.sin(Math.PI * (f - x) / 8) : q, 0);
      // Hälfte bei kleinem l, danach ihr Anbau davor
      v1 += this.haus(rr, l2, A, B, h, -1);
      if (e1 > 0.03) { v1 += kasten(rr, m2, 0, A, breit, h + 4, s, R1, WEISS, WEISS, 5) + (e1 > 0.9 ? `<g transform="${aufLinks(rr, m2 + breit, h, s)}"><rect x="7" y="0" width="34" height="13" fill="${PAPIER}"${st(1.3)}/><path d="M18.300,0v13M29.600,0v13" fill="none"${st(1.1)}/></g>` : ""); }
      const an2 = weg(f, 132, 18), an3 = weg(f, 150, 18); if (an2 > 0.03 && wach) v1 += kasten(rr + A, l2 + 0.25, 0, 1.6 * an2, 1.5, 14, s, R1, WEISS, WEISS, 5) + (an2 > 0.95 ? `<g transform="${aufRechts(rr + A + 1.6, l2 + 1.75, 14, s)}"><rect x="6" y="3" width="24" height="8" fill="${PAPIER}"${st(1.2)}/></g>` : "");
      if (an3 > 0.03 && wach) { const [x, y] = P(rr + 0.7, l2 - 0.35); b = `<g transform="translate(${r1(x)} ${r1(y)}) scale(${(0.42 * an3).toFixed(3)}) translate(-126 -80)">${TEIL("p12-baum", "p12g-r", 2.6)}</g>`; }
      // Hälfte bei großem l; im Rücken schließt eine gerade Wand
      const e3 = wach * weg(f, 104, 16);
      if (e3 > 0.03) v2 += kasten(rr, m3 - 0.75 * e3, 0, A, 0.75 * e3, h * stock + 18, s, R1, WEISS, WEISS, 5);
      v2 += `<g transform="translate(0 ${r1(-hops)})">${this.haus(rr, l3, A, B, h, 1, stock)}</g>`;
      if (stock === 4 && wach) { const q = weg(f, 172, 14); v2 += linie(`M${P(rr + 0.5, m3 - 0.4, h * 4 + 18).map(r1)}v${r1(-90 * q)}`, 5) + (q > 0.9 ? `<g transform="translate(${P(rr + 0.5, m3 - 0.4, h * 4 + 18).map(r1).join(" ")})">${vieleck([[0, -90], [56 + 4 * Math.sin(f * 0.2), -78 + 3 * Math.sin(f * 0.2)], [0, -58]], WEISS, 4)}</g>` : ""); }
    }
    setze(this.b1, b); setze(this.h, v1); setze(this.b2, v2);
  }
};

/* ---- 121 Das Rad neu erfinden ------------------------------------------------------ */
const speichen = (R, n, w = 6) => { let d = ""; for (let i = 0; i < n; i++) { const a = PI2 * i / n; d += `M${r1(R * 0.2 * Math.cos(a))},${r1(R * 0.2 * Math.sin(a))}L${r1(R * Math.cos(a))},${r1(R * Math.sin(a))}`; } return linie(d, w); };
const RAEDER = [
  R => `<circle r="${R}" fill="${WEISS}"${st(7)}/><circle r="${r1(R * 0.84)}" fill="${WEISS}"${st(4)}/>${speichen(R * 0.84, 10, 4)}<circle r="${r1(R * 0.14)}" fill="${WEISS}"${st(5)}/>`,
  R => `<circle r="${R}"/><circle r="${r1(R * 0.62)}" fill="${WEISS}"/>${speichen(R * 0.62, 5, 7)}<circle r="${r1(R * 0.18)}" fill="${WEISS}"${st(5)}/>`,
  R => `<circle r="${R}" fill="${WEISS}"${st(7)}/><path d="M${r1(-R * 0.45)},${r1(-R * 0.89)}V${r1(R * 0.89)}M${r1(R * 0.45)},${r1(-R * 0.89)}V${r1(R * 0.89)}M0,${-R}V${R}" fill="none"${st(5)}/><rect x="${r1(-R * 0.72)}" y="${r1(-R * 0.16)}" width="${r1(R * 1.44)}" height="${r1(R * 0.32)}" fill="${WEISS}"${st(5)}/><circle r="${r1(R * 0.1)}"/>`
];
const p12Rad = {
  n: 260,
  baue(svg) {
    svg.innerHTML = blatt0("p12r-r", `${linie("M0,336H1920", 5)}<g class="h"></g>${linie("M0,884H1920", 5)}<g class="s"></g><g class="q"></g><g class="t"></g><g class="p"></g><g class="v"></g>`);
    for (const k of "hsqtpv") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    // Hinten rollen ununterbrochen runde Räder vorbei (sechs je Schleife, von rechts nach links)
    let h = "";
    for (let i = 0; i < 6; i++) { const R = [92, 66, 80, 104, 58, 86][i], weit = 2400, x = 2160 - (((f / 130 + i / 6) % 1) * weit), n = Math.max(Math.round(weit / (PI2 * R)), 1); h += `<g transform="translate(${r1(x)} ${336 - R}) rotate(${r1(-360 * n * (((f / 130 + i / 6) % 1)))})">${RAEDER[i % 3](R)}</g>`; }
    setze(this.h, h);
    // Das eckige Rad: Kante 270, kippt zweimal über die Ecke
    const K = 270, X0 = 1130, Y = 884, kipp1 = (ab) => { const t = anteil(f, ab, 20); return t < 0.6 ? 45 * Math.pow(t / 0.6, 0.7) : 45 + 45 * Math.pow((t - 0.6) / 0.4, 2); };
    const auf = f < 52 ? 0 : 1, k1 = f >= 252 ? 0 : kipp1(132), k2 = f >= 252 ? 0 : kipp1(170), stufe = k2 > 0 ? 1 : 0, w = stufe ? k2 : k1, ex = X0 + K / 2 + stufe * K;
    const sockel = eck(X0 - 190, 0, 0, 0, WEISS, 0);
    const rad = `<g transform="translate(${ex} ${Y}) rotate(${r1(w)}) translate(${-K / 2} ${-K / 2}) rotate(${stufe * 90})">${eck(-K / 2, -K / 2, K, K, WEISS, 10)}${eck(-K / 2 + 26, -K / 2 + 26, K - 52, K - 52, WEISS, 5)}${linie(`M0,${-K / 2 + 26}V${K / 2 - 26}M${-K / 2 + 26},0H${K / 2 - 26}M${-K / 2 + 26},${-K / 2 + 26}L${K / 2 - 26},${K / 2 - 26}M${K / 2 - 26},${-K / 2 + 26}L${-K / 2 + 26},${K / 2 - 26}`, 6)}${eck(-30, -30, 60, 60, WEISS, 6)}<rect x="-9" y="-9" width="18" height="18"/></g>`;
    setze(this.q, sockel + rad);
    // Tuch: liegt über dem Rad und wird nach links gezogen
    const z = weg(f, 40, 20), fort = f >= 62 && f < 252, m = "steht45>zieht45";
    let t = "";
    if (!fort) {
      const u = f >= 252 ? 0 : z, zu = [830, 640], ob = [[-190, 0], [-150, -K - 6], [-130, -K - 22], [130, -K - 22], [150, -K - 6], [190, 0], [140, -14], [90, 0], [40, -14], [-10, 0], [-60, -14], [-120, 0]].map(([x, y]) => [X0 + x, Y + y]);
      const p = ob.map(([x, y], i) => { const v = Math.min(Math.max(u * 1.7 - 0.7 * (x - X0 + 190) / 380 * 1, 0), 1); return [mische(x, zu[0] + (i % 3) * 26 - 20, v), mische(y, zu[1] + (i % 4) * 34, v) - 120 * Math.sin(Math.PI * v)]; });
      t = vieleck(p, "url(#p12r-r)", 7) + (u < 0.05 ? linie(`M${X0 - 60},${Y - K}L${X0 - 84},${Y - 40}M${X0 + 40},${Y - K + 10}L${X0 + 56},${Y - 40}M${X0 + 110},${Y - K + 20}L${X0 + 130},${Y - 50}`, 5) : "");
    } else if (f < 252) { const y = mische(640, 868, fall(f, 62, 12)); t = f < 74 || true ? vieleck([[600, y + 16], [640, y - 22], [700, y - 10], [742, y - 34], [800, y - 14], [850, y - 24], [880, y + 16]], "url(#p12r-r)", 6) + linie(`M650,${r1(y - 4)}l40,12M752,${r1(y - 14)}l36,18`, 5) : ""; if (f >= 128) t = t; }
    setze(this.t, t);
    // Strahlen, solange die Person stolz ist
    const st1 = bahn(f, 0, [56, 12, 1], [116, 8, 0]); let q = "";
    if (st1 > 0.03) for (let i = 0; i < 11; i++) { const a = Math.PI * (1.3 + 0.66 * i / 10) + 0.04 * Math.sin(f * 0.1), r2 = 236 + (i % 2 ? 70 : 110) * st1; q += `M${r1(X0 + 222 * Math.cos(a))},${r1(Y - 135 + 222 * Math.sin(a))}L${r1(X0 + r2 * Math.cos(a))},${r1(Y - 135 + r2 * Math.sin(a))}`; }
    let v = linie(q, 9);
    for (const ab of [152, 190]) if (f >= ab && f < ab + 9) { const x = X0 + K / 2 + (ab > 160 ? 2 : 1) * K; v += linie(`M${x + 20},860l40,-22M${x + 26},876h52M${x - K - 24},860l-34,-22`, 8); }
    setze(this.v, v);
    void auf; void m;
    // Person: zieht das Tuch, ist stolz, schiebt, sieht sich um, zuckt
    const px = bahn(f, 800, [120, 10, 800], [134, 18, 870], [172, 18, 1130]), [n, i] = haltung(f, [[0, "steht45"], [32, "steht45>zieht45"], [66, "zieht45>stolz45"], [122, "steht90>schiebt90"], [154, "steht90"], [164, "steht90>schiebt90"], [196, "steht45>sieht45"], [222, "steht0>zuckt0"], [252, "steht45"]]);
    fig(this.p, n, i, f >= 252 ? 800 : px, 862, 1.12, { sp: f >= 196 && f < 222 });
  }
};

/* ---- 138 Toaster im Wartezimmer ------------------------------------------------------ */
const p12Toaster = {
  n: 250,
  baue(svg) {
    const s = this.s = 7.2, R1 = "url(#p12w-r)", P = (r, l, z = 0) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p12w-r", `<g transform="translate(990 352)"><g class="w"></g><g class="a"></g><g class="k"></g><g class="t"></g><g class="p"></g><g class="b"></g></g>`);
    for (const k of "waktpb") this[k] = svg.querySelector("." + k);
    // Wand hinten links mit Aushang, Wand hinten rechts mit offener Tür
    const h = 50;
    this.w.innerHTML = vieleck([P(0, 0), P(0, 4.5), P(3.3, 4.5), P(3.3, 0)], PAPIER, 6) + vieleck([P(0, 4.5), P(3.3, 4.5), P(3.3, 4.5, -7), P(0, 4.5, -7)], R1, 6) + vieleck([P(3.3, 4.5), P(3.3, 0), P(3.3, 0, -7), P(3.3, 4.5, -7)], WEISS, 6) + vieleck([P(0, 0), P(0, 4.5), P(0, 4.5, h), P(0, 0, h)], WEISS, 6) + vieleck([P(0, 0), P(3.3, 0), P(3.3, 0, h), P(0, 0, h)], R1, 6) +
      `<g transform="${aufRechts(0, 4.35, 47, s)}"><rect width="19" height="24" fill="${WEISS}"${st(0.8)}/>${linie("M4,6h11M4,10h8", 1)}<path d="M5,20l6,-6M9.500,12.500a3,3 0 1 0 3,3M4,19l2,2" fill="none"${st(1.3)}/></g>`;
    this.stuehle = [0.35, 1.8, 3.25].map(l => `<g transform="translate(${P(0.3, l).map(r1).join(" ")})">${TEIL("p12-stuhl", "p12w-r", 1.7)}</g>`);
    this.a.innerHTML = this.stuehle.join("");
    // Die anderen Wartenden: eine Lampe mit Verband und ein Radio mit Pflaster
    this.warte = [
      (nick) => `<g transform="translate(${P(0.72, 0.72, 17).map(r1).join(" ")}) rotate(${r1(nick)})">${linie("M0,0V-104", 9)}${vieleck([[-40, 4], [0, 24], [40, 4], [0, -16]], WEISS, 5)}${vieleck([[-34, -176], [34, -176], [62, -104], [-62, -104]], WEISS, 6)}${eck(-13, -76, 26, 38, WEISS, 5)}${linie("M-13,-62l26,-10M-13,-48l26,-10", 4)}${gesicht(0, -146, 0.62, "traurig")}</g>`,
      (nick) => `<g transform="translate(0 ${r1(nick)})">${kasten(0.42, 3.3, 17, 0.42, 0.75, 17, s, R1, WEISS, WEISS, 6)}<g transform="${aufRechts(0.84, 4.05, 34, s)}">${gesicht(9, 6, 0.17, "zu")}<rect x="10" y="-1" width="9" height="3.600" transform="rotate(32 14 1)" fill="${WEISS}"${st(0.6)}/></g>${linie(`M${P(0.5, 3.4, 34).map(r1)}l24,-92`, 5)}</g>`
    ];
  },
  zeige(f) {
    const s = this.s, P = (r, l, z = 0) => ipw(r, l, z, s), R1 = "url(#p12w-r)", dran = f >= 112 && f < 244;
    // Anzeige: Nummer wird grün, wenn der Toaster dran ist
    const wechsel = f >= 40 && f < 112 ? 1 : dran ? 2 : 0;
    setze(this.k, `<g transform="${aufRechts(0, 2.75, 50, s)}"><rect width="30" height="16" fill="${dran ? GRUEN : WEISS}"${st(1)}/>${linie(["M7,4h5v4h-5v4h5M18,4v8", "M7,4h5v4h-5v4h5M16,4h5v4h-5v4h5", "M7,4h5v4h-5v4h5M16,4h5v8h-5M16,8h5"][wechsel], 1.5)}</g>` + (f >= 112 && f < 126 ? `<g transform="translate(${P(0, 2.1, 60).map(r1).join(" ")})">${linie("M-150,150h-44M-146,84l-40,-18M-150,216l-40,18", 8)}</g>` : "") + this.warte[0](2 * Math.sin(PI2 * f / 125)) + this.warte[1](f % 125 < 60 ? 0 : 2));
    // Der Toaster: seufzt, Toast hebt sich halb und sinkt; wird aufgerufen, hüpft vom Stuhl und geht
    const seufz = Math.max(Math.sin(Math.PI * anteil(f, 14, 34)), Math.sin(Math.PI * anteil(f, 64, 34))), froh = f >= 118 && f < 244, sprung = anteil(f, 126, 16), gehT = anteil(f, 146, 50), a = f * 0.55;
    const r = f >= 244 ? 0.42 : mische(0.42, 1.75, sprung) + 0.75 * gehT * 0, l = f >= 244 ? 1.88 : 1.88 + 0 * gehT, z0 = f >= 244 ? 17 : mische(17, 8, sprung) + 4 * 22 * sprung * (1 - sprung), geht = gehT > 0 && gehT < 1, da = f < 146 || f >= 244, rr = da ? r : 1.75 + 0.2 * gehT, ll = da ? l : mische(1.88, 0.95, gehT);
    const [ox, oy] = [0, geht ? -9 * Math.abs(Math.sin(a)) : 0], A = 0.5, B = 0.86, Hh = 21, atm = 1.2 * seufz;
    const toast = froh ? (f < 134 ? 26 * Math.sin(Math.PI * anteil(f, 118, 16)) : 0) + (f >= 200 ? 24 * Math.abs(Math.sin((f - 200) * 0.2)) * (f < 232 ? 1 : 0) : 0) + 4 : 6 * seufz + 1;
    let t = `<g transform="translate(${r1(ox)} ${r1(oy)})">`;
    // Kabel als Schwanz
    const k0 = P(rr, ll + B * 0.5, z0 + 5), wed = froh ? 18 * Math.sin(f * 0.6) : 0; t += `<path d="M${r1(k0[0] - 60)},${r1(k0[1] + 6)}q-${froh ? 60 : 34},${froh ? -50 : 30} -${froh ? 96 : 44},${r1((froh ? -20 : 92) + wed)}" fill="none"${st(7)}/><g transform="translate(${r1(k0[0] - (froh ? 160 : 104))} ${r1(k0[1] + (froh ? -14 : 110) + wed)}) rotate(${froh ? -30 : -84})">${eck(-24, -13, 28, 26, WEISS, 5)}${linie("M-24,-6h-14M-24,6h-14", 5)}</g>`;
    // Beine baumeln vom Stuhl oder laufen
    const bz = da && sprung <= 0 || f >= 244, b1 = q => { const p = P(rr + A, ll + B * q, z0), an = bz ? 0.12 * Math.sin(f * 0.12 + q * 4) : geht ? 0.6 * Math.sin(a + (q > 0.5 ? Math.PI : 0)) : 0, Lb = 8 * s; return linie(`M${p.map(r1)}l${r1(-Lb * Math.sin(an) * 0.6)},${r1(Lb * Math.cos(an) * (sprung > 0 && sprung < 1 ? 0.7 : 1))}l${r1(18)},8`, 9, ' stroke-linecap="round"'); };
    const beine = b1(0.25) + b1(0.72);
    if (!bz) t += beine;
    // Toastscheiben hinter der Oberkante
    const sch = q => { const o = P(rr + q, ll + B - 0.14, z0 + Hh + toast), u = P(rr + q, ll + B - 0.14, z0 + Hh - 1), o2 = P(rr + q, ll + 0.14, z0 + Hh + toast), u2 = P(rr + q, ll + 0.14, z0 + Hh - 1); return toast > 1.2 ? vieleck([u, o, o2, u2], WEISS, 5) + linie(`M${r1(mische(o[0], o2[0], 0.2))},${r1(mische(o[1], o2[1], 0.2) + 14)}L${r1(mische(o[0], o2[0], 0.8))},${r1(mische(o[1], o2[1], 0.8) + 14)}`, 4) : ""; };
    t += kasten(rr, ll, z0, A, B, Hh - atm, s, R1, WEISS, WEISS, 7);
    for (const q of [0.15, 0.34]) t += linie(`M${P(rr + q, ll + B - 0.12, z0 + Hh - atm).map(r1)}L${P(rr + q, ll + 0.12, z0 + Hh - atm).map(r1)}`, 9) + sch(q);
    const lid = f % 60 > 55, wie = froh ? "froh" : "traurig";
    t += `<g transform="${aufRechts(rr + A, ll + B, z0 + Hh - atm, s)}">${gesicht(8.8, 7.6, 0.165, wie, froh ? 0 : 0.4 * Math.sin(f * 0.05), 0.5, lid)}${eck(18, 4 + (froh ? 0 : 5), 2.4, 3.4, WEISS, 0.7)}</g>`;
    if (bz) t += beine;
    if (!froh && f < 112) { const u = anteil(f, 84, 26); if (u > 0 && u < 1) { const p = P(rr + A, ll + B * 0.72, z0 + 11); t += `<path d="M0,-15l9,15a9.500,9.500 0 1 1 -18,0z" transform="translate(${r1(p[0] - 6)} ${r1(p[1] + 60 * u)})" fill="${WEISS}"${st(4)}/>`; } if (seufz > 0.4) { const p = P(rr + A, ll, z0 + 16); t += linie(`M${r1(p[0] + 20)},${r1(p[1] - 10)}q24,-18 44,-4t40,-10`, 5); } }
    setze(this.t, t + "</g>");
    // Die Person aus der Werkstatt kommt herein und winkt
    const da2 = f >= 122 && f < 244, hin = weg(f, 122, 26);
    if (da2) { const [x, y] = P(2.9, mische(-2.2, 0.5, hin)), [n, i] = f < 148 ? ["steht45", 0] : f < 158 ? ["steht45>winkt45", (f - 148) / 2] : ["winkt45>winktb45", 1.5 + 1.8 * Math.sin((f - 158) * 0.35)]; fig(this.p, n, i, x, y - (hin < 0.98 ? 10 * Math.abs(Math.sin(f * 0.5)) : 0), 1.02, { wer: "p12-c", sp: true }); zeig(this.p, true); } else zeig(this.p, false);
  }
};

Object.assign(EFFEKTE, { p12Suppe, p12Turm, p12Zerlegt, p12Schraube, p12Gabel, p12Rad, p12Toaster });
}
