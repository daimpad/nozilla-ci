/* Paket 11: Open Data, Open Access, Open Science. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
const KENNUNG = "p11";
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
  const a = ab * g, w = 6 * Math.sqrt(g), auge = q => {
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

/* ---- 74 Gefangene Tabelle ------------------------------------------------ */
const p11Gitter = {
  n: 210,
  baue(svg) {
    const x0 = 520, x1 = 1400, y0 = 44, y1 = 884, e = 120;
    let zeilen = ""; for (const [y, b] of [[130, 420], [176, 560], [222, 500], [268, 600]]) zeilen += eck(620, y - 7, b, 14, INK, 0);
    this.F = [620, 330, 680, 470];
    const [fx, fy, fb, fh] = this.F;
    svg.innerHTML = blatt0("p11g-r", `<defs><clipPath id="p11g-c"><rect x="${fx}" y="${fy}" width="${fb}" height="${fh}"/></clipPath></defs><g><polygon points="${ecken([[x0 + 16, y0 + 16], [x1 + 16, y0 + 16 + e], [x1 + 16, y1 + 16], [x0 + 16, y1 + 16]])}"/>
      ${vieleck([[x0, y0], [x1 - e, y0], [x1, y0 + e], [x1, y1], [x0, y1]], WEISS, 7)}${vieleck([[x1 - e, y0], [x1 - e, y0 + e], [x1, y0 + e]], "url(#p11g-r)", 7)}${zeilen}
      <rect x="${fx}" y="${fy}" width="${fb}" height="${fh}" fill="url(#p11g-r)"/><g clip-path="url(#p11g-c)"><g class="t"></g></g><g class="s"></g>${eck(fx, fy, fb, fh, "none", 12)}<g class="h"></g></g><g class="z"></g>`);
    this.seite = svg.querySelector("g"); this.t = svg.querySelector(".t"); this.s = svg.querySelector(".s"); this.h = svg.querySelector(".h"); this.z = svg.querySelector(".z");
  },
  zeige(f) {
    const [fx, fy, fb, fh] = this.F, an = (a, b) => f >= a && f < b ? Math.min((f - a) / 5, (b - f) / 5, 1) : 0;
    const wut = an(16, 56) + an(78, 124), ruck = wut * Math.sin(f * 0.95), sack = bahn(f, 0, [56, 10, 0.12], [70, 8, 0], [128, 40, 1], [180, 22, 0]);
    this.seite.setAttribute("transform", `translate(${r1(5 * ruck)} 0) rotate(${(0.35 * ruck).toFixed(2)} 960 884)`);
    // Die Tabelle: Kopfzeile mit Gesicht, darunter Zellen
    const cx = 960 + 30 * ruck, cy = 440 + 150 * sack, B = 460, KZ = 150, ZH = 44, x = cx - B / 2, fort = f >= 108;
    let t = eck(x, cy - 60, B, KZ, WEISS, 6);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) {
      const da = !(i === 2 && j === 1 && fort);
      t += eck(x + i * B / 5, cy - 60 + KZ + j * ZH, B / 5, ZH, da ? (i === 2 && j === 1 ? GRUEN : WEISS) : "url(#p11g-r)", 4);
      if (da) t += linie(`M${r1(x + i * B / 5 + 18)},${r1(cy - 60 + KZ + (j + 0.5) * ZH)}h${r1(22 + 34 * zufall(i * 7 + j * 3))}`, 6);
    }
    const lid = f % 70 > 64, wie = wut > 0.3 ? "wuetend" : f >= 124 && f < 184 ? "traurig" : f >= 108 && f < 124 ? "gross" : "traurig";
    const nach = f >= 112 && f < 184 ? [0.1, 1] : [Math.sin(f * 0.09), 0.1];
    t += gesicht(cx, cy - 4, 1.5, wie, nach[0], nach[1], lid, 65);
    setze(this.t, `<g transform="rotate(${r1(2.2 * ruck)} 960 560)">${t}</g>`);
    // Stäbe: die beiden gepackten biegen sich mit
    const griff = 500 + 130 * sack, H1 = [1, 4];
    let s = ""; const biegt = i => (H1.includes(i) ? 26 : 5) * ruck, bx = i => fx + fb * (i + 1) / 7;
    for (let i = 0; i < 6; i++) { const d = `M${r1(bx(i))},${fy}Q${r1(bx(i) + 2 * biegt(i))},${r1(griff)} ${r1(bx(i))},${fy + fh}`; s += linie(d, 26) + `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="14"/>`; }
    // Arme greifen von den Seiten der Tabelle nach vorn um die Stäbe
    let h = "";
    for (const [i, q] of [[1, -1], [4, 1]]) {
      const hx = bx(i) + biegt(i), hy = griff + 6, sx = cx + q * (B / 2 - 4), sy = cy + 70;
      s = zug([[sx, sy], [sx + q * 26, sy + 56], [hx + q * 20, hy + 14]], 34, INK) + zug([[sx, sy], [sx + q * 26, sy + 56], [hx + q * 20, hy + 14]], 22, WEISS) + s;
      h += `<g transform="translate(${r1(hx)} ${r1(hy)})">` + [-33, -11, 11, 33].map(y => `<rect x="-27" y="${y - 11}" width="54" height="22" rx="11" fill="${WEISS}"${st(5)}/>`).join("") + "</g>";
    }
    setze(this.s, s); setze(this.h, h);
    // Eine Zelle rutscht zwischen den Stäben hindurch und ist frei
    let z = "";
    if (fort) {
      const u = fall(f, 110, 22), v = weg(f, 108, 30), px = mische(960, 1010, v), py = mische(cy + 135, 860, u), dreh = f < 132 ? 190 * anteil(f, 110, 22) : 190 - 10 * weg(f, 132, 6);
      const weiter = f >= 176 ? Math.pow(anteil(f, 176, 34), 1.4) * 1000 : 0, hops = f >= 176 ? 46 * Math.abs(Math.sin((f - 176) * 0.37)) : 0, fr = f >= 150;
      z = `<g transform="translate(${r1(px + weiter)} ${r1(py - 26 - hops)}) rotate(${r1(fr ? 0 : dreh)})">${eck(-46, -24, 92, 48, GRUEN, 5)}${fr ? gesicht(0, -6, 0.5, "froh") + (f >= 172 ? linie("M-20,24v18h10M20,24v18h10", 5) : "") : linie("M-26,0h44", 6)}</g>`;
      if (f >= 132 && f < 140) z += funken(px, 872, 60, 92, -0.95, -0.55 + 0.5, 5);
    }
    if (wut > 0.5) z += linie("M470,470l-46,-20M462,560h-52M470,650l-46,20M1450,470l46,-20M1458,560h52M1450,650l46,20", 7);
    setze(this.z, z);
  }
};

/* ---- 75 Bezahlschranke mit Umweg ----------------------------------------- */
const p11Schranke = {
  n: 252,
  baue(svg) {
    const s = this.s = 3.6;
    let halme = ""; for (let i = 0; i < 70; i++) { const r = 0.4 + 10 * zufall(i), l = 0.4 + 7 * zufall(i + 90); if (l > 1.3 && l < 4.1 || r > 8.6 && l < 4.4 || r < 2 && l > 6) continue; const [x, y] = ipw(r, l, 0, s); halme += `M${r1(x)},${r1(y)}l-7,-15M${r1(x)},${r1(y)}v-19M${r1(x)},${r1(y)}l7,-15`; }
    const P = (r, l, z = 0) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p11s-r", `<g transform="translate(850 186)">${kasten(0, 0, -14, 10.8, 7.8, 14, s, "url(#p11s-r)", PAPIER, WEISS, 5)}${vieleck([P(0, 1.5), P(10.8, 1.5), P(10.8, 3.9), P(0, 3.9)], WEISS, 5)}${linie(halme, 3.5)}<g></g><g></g><g></g><g></g><g></g></g>`);
    const w = svg.lastElementChild, g = [...w.children].slice(-5); [this.baum, this.hinten, this.schranke, this.vorn, this.ziel] = g;
    const [tx, ty] = P(1.0, 6.9), [bx, by] = P(10.1, 0.5);
    this.baum.innerHTML = `<g transform="translate(${r1(tx - 40)} ${r1(ty - 60)}) scale(.6)">${TEIL("p11-baum", "p11s-r", 2.4)}</g><g transform="translate(${r1(bx)} ${r1(by - 40)}) scale(.5)">${TEIL("p11-baum", "p11s-r", 2.4)}</g>`;
    // Ziel: das Blatt auf seinem Ständer
    this.ziel.innerHTML = kasten(8.7, 1.9, 0, 1.8, 0.9, 8, s, "url(#p11s-r)", WEISS, WEISS, 5) + kasten(8.9, 2.25, 8, 1.4, 0.14, 44, s, WEISS, WEISS, "url(#p11s-r)", 5) +
      `<g transform="${aufLinks(8.9, 2.39, 52, s)}">${linie("M5,8h16M5,13h23M5,18h19", 1.6)}<rect x="9" y="23" width="15" height="15" fill="${GRUEN}"${st(1.3)}/>${haken(15.6, 31, 11, 2.4)}</g>`;
    this.weg = [[0.7, 2.7]];
    // [ab, dauer, r, l] mit gleichmäßigem Schritt
    this.st = [[0, 34, 3.1, 2.7], [92, 32, 3.1, 5.6], [124, 58, 7.9, 5.6], [182, 14, 7.9, 4.4]];
  },
  zeige(f) {
    const s = this.s, m = s / 6 * 1.12, schritt = 0.864 * 1.12;
    let [r, l] = this.weg[0], weit = 0, richtung = 0, geht = false;
    for (const [ab, n, zr, zl] of this.st) { if (f < ab) break; const u = anteil(f, ab, n), nr = mische(r, zr, u), nl = mische(l, zl, u); weit += Math.hypot(nr - r, nl - l); richtung = zr !== r ? 45 : zl > l ? 315 : 135; r = nr; l = nl; geht = u < 1; if (geht) break; }
    const hinten = r < 4.4 && l < 4.9, g = hinten ? this.hinten : this.vorn;
    setze(hinten ? this.vorn : this.hinten, "");
    const [x, y] = ipw(r, l, 0, s);
    if (geht) fig(g, richtung === 135 ? "geht135" : "geht45", gangbild(weit, schritt), x, y, m, { sp: richtung === 315 });
    else { const [n, i] = haltung(f, [[34, "steht45"], [40, "steht45>denkt45"], [74, "denkt45>zeigt45"], [196, "steht45>freut45"]]); fig(g, n, i, x, y, m, { sp: f >= 70 && f < 100 }); }
    // Schranke an einem Kasten mit Münzschlitz; sie öffnet erst, als niemand mehr davor steht
    const w = bahn(f, 0, [212, 14, 64], [240, 10, 0]) * Math.PI / 180, P = (d, h) => ipw(4.5, 1.05 + d * Math.cos(w), 30 + h + d * 24 * Math.sin(w), s);
    let t = kasten(4.1, 0.6, 0, 0.8, 0.8, 40, s, "url(#p11s-r)", WEISS, WEISS, 5);
    t += `<g transform="${aufRechts(4.9, 1.4, 40, s)}"><rect x="4" y="4" width="11.2" height="13" fill="${WEISS}"${st(1.3)}/>${linie("M12.6,7.5a3.6,3.6 0 1 0 0,6M5.6,9.4h5.4M5.6,11.6h5.4", 1.4)}${linie("M9.6,21v7", 2.4)}</g>`;
    const N = 9, L = 3.7;
    let stange = "";
    for (let i = 0; i < N; i++) stange += vieleck([P(0.35 + L * i / N, -3), P(0.35 + L * (i + 1) / N, -3), P(0.35 + L * (i + 1) / N, 4), P(0.35 + L * i / N, 4)], i % 2 ? INK : WEISS, 4);
    t += kasten(4.35, 4.3, 0, 0.3, 0.3, 26, s, "url(#p11s-r)", WEISS, WEISS, 5) + stange;
    setze(this.schranke, t);
    // Gedankenblase vor der Schranke: Münze? Dann der Blick zur Wiese
    if (!this.b) { this.b = neu(this.ziel.parentNode, ""); }
    const an = f >= 46 && f < 72;
    setze(this.b, an ? `<g transform="translate(${r1(x + 96)} ${r1(y - 330)})"><circle cx="-46" cy="66" r="9" fill="${WEISS}"${st(4)}/><circle cx="-26" cy="44" r="13" fill="${WEISS}"${st(4)}/><ellipse cx="46" cy="-20" rx="82" ry="56" fill="${WEISS}"${st(5)}/>${linie("M66,-42a30,30 0 1 0 0,44M10,-28h42M10,-10h42", 8)}</g>` : "");
  }
};

/* ---- 76 Gläsernes Labor --------------------------------------------------- */
const kolben = (x, y, g, voll, blasen = 0) => { const q = [[-12, -78], [12, -78], [12, -48], [40, 0], [-40, 0], [-12, -48]].map(p => [x + p[0] * g, y + p[1] * g]), h = voll * 44, b = 40 - h * 28 / 48; return vieleck(q, WEISS, 4) + vieleck([[x - 40 * g, y], [x - b * g, y - h * g], [x + b * g, y - h * g], [x + 40 * g, y]], INK, 2) + linie(`M${r1(x - 18 * g)},${r1(y - 78 * g)}h${r1(36 * g)}`, 5) + (blasen ? [0, 1, 2].map(i => { const u = (blasen + i / 3) % 1; return eck(x - 5 + 9 * Math.sin(i * 2 + u * 5), y - 92 * g - u * 60, 10 * (1 - u) + 3, 10 * (1 - u) + 3, WEISS, 3); }).join("") : ""); };
const p11Labor = {
  n: 240,
  baue(svg) {
    const s = this.s = 3.45;
    svg.innerHTML = blatt0("p11l-r", `<g transform="translate(920 262)">${kasten(-0.6, -0.6, -12, 10.4, 9, 12, s, "url(#p11l-r)", PAPIER, WEISS, 5)}<g></g><g></g><g></g><g></g><g></g><g></g></g>`);
    const g = [...svg.lastElementChild.children].slice(-6); [this.innen, this.a, this.tisch, this.w, this.dach, this.p] = g;
    this.p1 = neu(this.p, ""); this.p2 = neu(this.p, "");
    const P = (r, l, z) => ipw(r, l, z, s);
    // Rückwände, Boden, Tafel
    this.innen.innerHTML = vieleck([P(0, 0, 0), P(0, 5, 0), P(0, 5, 62), P(0, 0, 62)], WEISS, 5) + vieleck([P(0, 0, 0), P(5.4, 0, 0), P(5.4, 0, 62), P(0, 0, 62)], "url(#p11l-r)", 5) + vieleck([P(0, 0, 0), P(5.4, 0, 0), P(5.4, 5, 0), P(0, 5, 0)], WEISS, 5) +
      `<g transform="${aufRechts(0, 4.4, 54, s)}"><rect width="58" height="28" fill="${WEISS}"${st(1.4)}/>${linie("M6,22l12,-9l10,4l12,-11l10,3", 1.6)}</g>` + `<g transform="${aufLinks(1.2, 0, 56, s)}"><rect width="70" height="3" fill="${WEISS}"${st(1.4)}/><rect x="6" y="-14" width="9" height="14" fill="${WEISS}"${st(1.2)}/><rect x="20" y="-10" width="12" height="10" fill="${WEISS}"${st(1.2)}/><rect x="40" y="-16" width="8" height="16" fill="${WEISS}"${st(1.2)}/></g>`;
    this.fluegel = (seite, w) => {                               // Wand, die nach außen klappt: w = 0 steht, 90 liegt
      const a = w * Math.PI / 180, h = 62, z = h * Math.cos(a), d = h / 24 * Math.sin(a), Q = seite ? [[5.4, 5, 0], [5.4, 0, 0], [5.4 + d, 0, z], [5.4 + d, 5, z]] : [[0, 5, 0], [5.4, 5, 0], [5.4, 5 + d, z], [0, 5 + d, z]];
      const p = Q.map(q => P(...q)), o = p[3], ux = [(p[2][0] - p[3][0]) / 100, (p[2][1] - p[3][1]) / 100], uy = [(p[0][0] - p[3][0]) / 100, (p[0][1] - p[3][1]) / 100];
      const M = `matrix(${ux.map(x => x.toFixed(3)).join(" ")} ${uy.map(x => x.toFixed(3)).join(" ")} ${r1(o[0])} ${r1(o[1])})`;
      const bild = w < 45 ? (seite ? `<path d="M38,100V38H62V100" fill="${WEISS}"/><path d="M38,100V38H62V100M42,48H58V66H42Z" fill="none" stroke="${INK}" stroke-width="1.4"/><circle cx="57" cy="74" r="1.5"/>` : `<path d="M45,30h10M47,30v16l-13,28h32l-13,-28v-16M39,63h22" fill="none" stroke="${INK}" stroke-width="2"/>`) : `<path d="M0,25H100M0,50H100M0,75H100" fill="none" stroke="${INK}" stroke-width=".8"/>`;
      return vieleck(p, seite || w > 45 ? WEISS : "url(#p11l-r)", 5) + `<g transform="${M}">${bild}</g>`;
    };
  },
  zeige(f) {
    const s = this.s, m = s / 6 * 1.1, auf = fall(f, 40, 26) * 90, zu = weg(f, 222, 16), w = auf * (1 - zu), P = (r, l, z = 0) => ipw(r, l, z, s);
    // Dach hebt ab wie ein Bühnenvorhang, dann fallen beide Wände nach vorn
    const hoch = 900 * (weg(f, 16, 40) ** 2) * (1 - zu);
    setze(this.dach, hoch > 850 ? "" : `<g transform="translate(0 ${r1(-hoch)})">${kasten(-0.15, -0.15, 62, 5.7, 5.3, 6, s, "url(#p11l-r)", WEISS, WEISS, 5)}${kasten(2.2, 1.6, 68, 1, 1, 12, s, "url(#p11l-r)", WEISS, WEISS, 5)}</g>`);
    setze(this.w, this.fluegel(0, w) + this.fluegel(1, w) + (f >= 66 && f < 76 ? linie(`M${P(8.4, -0.4).map(r1)}l34,-20M${P(8.7, 1).map(r1)}l44,-4M${P(1, 8.1).map(r1)}l-44,-4M${P(-0.2, 7.8).map(r1)}l-34,-20`, 6) : ""));
    // Reihenfolge: liegende Wände gehören unter alles, stehende davor
    const w0 = this.w.parentNode; if (w > 45) { if (this.w.nextSibling !== this.innen) w0.insertBefore(this.w, this.innen); } else if (this.w.nextSibling !== this.dach) w0.insertBefore(this.w, this.dach);
    const da = w < 5 && hoch < 1; [this.innen, this.a, this.tisch].forEach(g => zeig(g, !da));
    const misst = f >= 150 && f < 214, wert = misst ? Math.min(anteil(f, 152, 22), 1) : 0;
    const [n, i] = haltung(f, [[0, "steht45"], [74, "steht45>freut45"], [100, "steht45>zeigt45"], [176, "steht45>freut45"]]);
    fig(this.a, n, i, ...P(1.35, 2.5), m);
    let t = kasten(2.3, 0.9, 0, 1.15, 3.2, 24, s, "url(#p11l-r)", WEISS, WEISS, 5);
    const T = (r, l) => P(r, l, 24);
    t += kolben(...T(2.85, 3.5), 0.85, 0.6, f / 40 % 1 || 0.01) + kolben(...T(2.75, 1.3), 0.7, 0.35);
    // Messgerät: Zeiger geht hoch, dann Häkchen
    t += kasten(2.6, 1.95, 24, 0.35, 1.0, 22, s, "url(#p11l-r)", WEISS, WEISS, 5) + `<g transform="${aufRechts(2.95, 2.95, 46, s)}"><rect x="3" y="3" width="18" height="16" fill="${wert >= 1 ? GRUEN : WEISS}"${st(1.2)}/>${wert >= 1 ? haken(12, 11.5, 12, 2.6) : linie(`M12,17L${r1(12 - 9 * Math.cos(Math.PI * (0.15 + 0.7 * wert)))},${r1(17 - 11 * Math.sin(Math.PI * (0.15 + 0.7 * wert)))}`, 1.8)}</g>`;
    setze(this.tisch, t);
    // Publikum: eine Person bleibt stehen, eine kommt herein und misst mit
    const schritt = 0.864 * 1.1, start = [9.2, 3.0], hin = anteil(f, 92, 52), rueck = weg(f, 214, 1), r = mische(start[0], 4.35, hin), x = f >= 236 ? start[0] : r;
    const [px, py] = P(x, 2.55);
    if (hin > 0 && hin < 1) fig(this.p1, "geht135", gangbild(start[0] - r, schritt), px, py, m, { sp: true });
    else if (f >= 144 && f < 236) fig(this.p1, "steht135>greift135", (f - 144) / 2, px, py, m, { sp: true });
    else fig(this.p1, "steht135", 0, px, py, m, { sp: true });
    fig(this.p2, "steht135", 0, ...P(8.9, 6.0), m, { sp: true });
  }
};

/* ---- 105 Schatz mit Rost -------------------------------------------------- */
const p11Schatz = {
  n: 236,
  baue(svg) {
    svg.innerHTML = blatt0("p11t-r", `${linie("M0,884H1920", 5)}<g class="s"></g><g transform="translate(1090 486)"><g class="d"></g><g class="i"></g><g class="v"></g></g><g class="p"></g><g class="m"></g>`);
    for (const k of "sdivpm") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    const s = 6.7, A = 1.7, B = 2.9, h = 17, w = -122 * (bahn(f, 0, [22, 8, 0.05], [38, 40, 1], [218, 12, 0]));
    const kante = q => ipw(q[0], q[1], q[2], s);
    // Deckel: gewölbter Querschnitt, Scharnier hinten oben; Bänder und Rostflecken aus Raster
    const pr = [[0, h], [0, h + 5], [0.35, h + 11], [1.35, h + 11], [A, h + 5], [A, h]].map(p => kipp(p[0], p[1], 0, h, w)), offen = w < -6;
    const deckel = prisma(pr, 0, B, s, { w: 6, stirn: "url(#p11t-r)", seite: i => i === 5 ? "url(#p11t-r)" : WEISS, mehr: i => i === 5 ? "" : [0.45, 2.2].map(l => { const a = pr[i], b = pr[(i + 1) % 6]; return vieleck([kante([a[0], l + 0.28, a[1]]), kante([b[0], l + 0.28, b[1]]), kante([b[0], l, b[1]]), kante([a[0], l, a[1]])], WEISS, 4); }).join("") });
    const innen = vieleck([[0, 0, h], [A, 0, h], [A, B, h], [0, B, h]].map(kante), "url(#p11t-r)", 6) + vieleck([[0, 0, h], [0, B, h], [0, B, 4], [0, 0, 4]].map(kante), WEISS, 4);
    const vorn = vieleck([[0, B, 0], [A, B, 0], [A, B, h], [0, B, h]].map(kante), "url(#p11t-r)", 6) + vieleck([[A, B, 0], [A, 0, 0], [A, 0, h], [A, B, h]].map(kante), WEISS, 6) +
      [0.45, 2.2].map(l => vieleck([[A, l + 0.28, 0], [A, l, 0], [A, l, h], [A, l + 0.28, h]].map(kante), WEISS, 4)).join("") +
      `<g transform="${aufRechts(A, 1.75, h - 1, s)}"><rect width="8" height="9" fill="${WEISS}"${st(0.7)}/><circle cx="4" cy="3.6" r="1.3"/><path d="M4,4v3" stroke="${INK}" stroke-width="1"/></g><g transform="${aufRechts(A, B, h, s)}"><path d="M1.5,16l2,-4l3,1.5l1,3.5zM55,17l3,-5l3,1l3,-3v7zM22,17l1.5,-2.5l3,1l.5,1.5z" fill="url(#p11t-r)"${st(0.35)}/></g>`;
    setze(this.d, offen ? deckel + innen : ""); setze(this.v, vorn + (offen ? "" : deckel));
    // Strahlen hinter der Truhe, feierlich, solange niemand den Inhalt sieht
    const st1 = bahn(f, 0, [50, 24, 1], [122, 5, 0]), C = [1130, 330];
    let q = "";
    if (st1 > 0.02) for (let i = 0; i < 17; i++) { const a = Math.PI * (1.02 + 0.96 * i / 16) + 0.05 * Math.sin(f * 0.08), l = (i % 2 ? 330 : 430) * st1, b = 0.03; q += vieleck([[C[0] + 270 * Math.cos(a - b), C[1] + 210 * Math.sin(a - b)], [C[0] + (250 + l) * Math.cos(a), C[1] + (210 + l) * Math.sin(a)], [C[0] + 250 * Math.cos(a + b), C[1] + 210 * Math.sin(a + b)]], WEISS, 4); }
    setze(this.s, q);
    // Die Tabelle steigt auf: löchrig, mit Spinnweben, eine Ecke fällt ab
    const u = weg(f, 64, 44) * (1 - weg(f, 206, 14)), ruck = f >= 128 && f < 134 ? 3 * Math.sin(f * 2.5) : 0, tx = 40 + ruck, ty = mische(130, -170, u), L = 380, Hh = 300;
    const hin = f >= 134;
    let t = "";
    if (offen && u > 0.02) {
      const ecke = [[L / 2, Hh / 2], [L / 2 - 116, Hh / 2], [L / 2 - 92, Hh / 2 - 40], [L / 2 - 40, Hh / 2 - 56], [L / 2 - 22, Hh / 2 - 104], [L / 2, Hh / 2 - 112]];
      const form = [[-L / 2, -Hh / 2 + 30], [-L / 2 + 26, -Hh / 2 + 22], [-L / 2 + 40, -Hh / 2], [40, -Hh / 2], [54, -Hh / 2 + 24], [74, -Hh / 2], [L / 2, -Hh / 2], ecke[5], ecke[4], ecke[3], ecke[2], ecke[1], [-60, Hh / 2], [-76, Hh / 2 - 20], [-96, Hh / 2], [-L / 2, Hh / 2]];
      let gitter = ""; for (let i = 1; i < 5; i++) gitter += `M${-L / 2 + i * L / 5},${-Hh / 2}V${Hh / 2}`; for (let j = 1; j < 6; j++) gitter += `M${-L / 2},${-Hh / 2 + j * Hh / 6}H${L / 2}`;
      const punkte = [...Array(20)].map((_, k) => { const i = k % 5, j = 1 + Math.floor(k / 5); return `M${-L / 2 + i * L / 5 + 14},${-Hh / 2 + (j + 0.5) * Hh / 6}h${r1(20 + 26 * zufall(k))}`; }).join("");
      const inhalt = `<rect x="${-L / 2}" y="${-Hh / 2}" width="${L}" height="${Hh / 6}" fill="url(#p11t-r)"/>` + linie(gitter, 4) + linie(punkte, 6);
      const netz = (x, y, g, sx, sy) => { let d = ""; const w3 = [0, 0.4, 0.8, 1.2, 1.57]; w3.forEach(a => d += `M${x},${y}L${r1(x + sx * g * Math.cos(a))},${r1(y + sy * g * Math.sin(a))}`); for (const k of [0.35, 0.62, 0.9]) w3.slice(1).forEach((a, i) => { const b = w3[i]; d += `M${r1(x + sx * g * k * Math.cos(b))},${r1(y + sy * g * k * Math.sin(b))}Q${r1(x + sx * g * k * 0.86 * Math.cos((a + b) / 2))},${r1(y + sy * g * k * 0.86 * Math.sin((a + b) / 2))} ${r1(x + sx * g * k * Math.cos(a))},${r1(y + sy * g * k * Math.sin(a))}`; }); return linie(d, 3); };
      const id = "p11t-";
      t = `<defs><clipPath id="${id}a"><polygon points="${ecken(form)}"/></clipPath><clipPath id="${id}b"><polygon points="${ecken(ecke)}"/></clipPath><clipPath id="${id}k"><path d="M-900,-1400H900V${r1(kante([A, B, h])[1] - 0)}L${kante([A, B, h]).map(r1).join(" ")}L${kante([0, B, h]).map(r1).join(" ")}H-900ZM${kante([A, B, h]).map(r1).join(" ")}L${kante([A, 0, h]).map(r1).join(" ")}V-1400H${kante([A, B, h]).map(r1)[0]}Z"/></clipPath></defs>`;
      const s1 = `<g transform="translate(${r1(tx)} ${r1(ty)}) rotate(${r1(3 * Math.sin(f * 0.05))})">${vieleck(form, WEISS, 6)}<g clip-path="url(#${id}a)">${inhalt}</g>${netz(-L / 2, Hh / 2, 130, 1, -1)}${netz(L / 2, -Hh / 2, 96, -1, 1)}${vieleck([[-60, -30], [-36, -46], [-12, -34], [-20, -8], [-48, -2]], PAPIER, 4)}`;
      const v = fall(f, 134, 26), dreh = 150 * anteil(f, 134, 26);
      const s2 = `<g transform="translate(${r1(hin ? 300 * anteil(f, 134, 26) : 0)} ${r1(hin ? v * (290 - ty) : 0)}) rotate(${r1(dreh)} ${L / 2 - 50} ${Hh / 2 - 50})">${vieleck(ecke, WEISS, 6)}<g clip-path="url(#${id}b)">${inhalt}</g></g></g>`;
      t += u > 0.75 ? s1 + s2 : `<g clip-path="url(#${id}k)">${s1 + s2}</g>`;
    }
    setze(this.i, t);
    // Motte und Staub
    let o = "";
    if (f >= 74 && f < 200) { const z = f - 74, mx = 1230 + z * 4.6 + 40 * Math.sin(z * 0.16), my = 330 - z * 1.6 + 46 * Math.sin(z * 0.27), fl = 10 + 18 * Math.abs(Math.sin(z * 0.8)); o += `<g transform="translate(${r1(mx)} ${r1(my)}) rotate(20)">${vieleck([[0, 0], [-fl, -30], [-fl - 8, 6]], WEISS, 4)}${vieleck([[0, 0], [fl, -30], [fl + 8, 6]], WEISS, 4)}${linie("M0,-12V16M0,-12l-6,-12M0,-12l6,-12", 5)}</g>`; }
    if (f >= 158 && f < 192) for (let i = 0; i < 9; i++) { const z = anteil(f, 158 + i, 24), a = PI2 * i / 9; if (z > 0 && z < 1) o += `<circle cx="${r1(1500 + Math.cos(a) * (60 + 110 * z))}" cy="${r1(850 - Math.abs(Math.sin(a)) * 90 * z)}" r="${r1(20 * (1 - z) + 4)}" fill="${WEISS}"${st(4)}/>`; }
    setze(this.m, o);
    // Die Person daneben: erst Jubel, dann Husten
    const [n, i] = haltung(f, [[0, "steht45"], [44, "steht45>freut45"], [122, "freut45>staunt45"], [164, "staunt45>hustet45"], [196, "hustet45>schlapp45"], [226, "steht45"]]);
    fig(this.p, n, i, 400, 862 + (f >= 168 && f < 194 ? 5 * Math.abs(Math.sin(f * 0.7)) : f >= 52 && f < 116 ? -26 * Math.abs(Math.sin((f - 52) * 0.2)) : 0), 0.98);
  }
};
/* ---- 106 Dosen ohne Etikett ----------------------------------------------- */
/* Dinge aus der Dose, Fuß bei (0, 0), rund 170 hoch */
const FISCH = linie("M0,0V-34", 5) + vieleck([[0, -34], [34, -70], [34, -118], [0, -160], [-34, -118], [-34, -70]], WEISS, 6) + vieleck([[0, -36], [-30, -6], [30, -6]], WEISS, 6) + `<circle cx="12" cy="-126" r="6"/>` + linie("M-34,-104Q0,-84 34,-104M-14,-76l14,10l14,-10M-14,-60l14,10l14,-10", 4);
const INHALT = {
  graete: linie("M0,-10V-118M-34,-46L0,-34L34,-46M-40,-72L0,-60L40,-72M-34,-98L0,-86L34,-98", 8) + vieleck([[0, -168], [30, -128], [16, -112], [-16, -112], [-30, -128]], WEISS, 6) + linie("M-14,-140l12,12M-2,-140l-12,12", 4) + vieleck([[0, -16], [-26, 6], [26, 6]], WEISS, 6),
  socke: vieleck([[-34, -168], [22, -168], [22, -76], [62, -44], [52, -6], [6, -12], [-34, -56]], WEISS, 6) + linie("M-34,-146H22M-34,-128H22M36,-64L28,-10", 5) + vieleck([[-20, -100], [2, -104], [6, -82], [-16, -78]], "url(#p11d-r)", 4),
  dose: eck(-48, -122, 96, 122, WEISS, 6) + eck(-54, -132, 108, 14, WEISS, 6) + eck(-54, -10, 108, 14, WEISS, 6) + linie("M-48,-88H48M-48,-62H48M-48,-36H48", 4) + zeichen("?", 0, -146, 74),
  fisch: FISCH
};
const p11Dosen = {
  n: 250,
  baue(svg) {
    svg.innerHTML = blatt0("p11d-r", `<g class="p"></g>${eck(120, 640, 1680, 40, WEISS, 6)}${eck(160, 680, 1600, 230, WEISS, 6)}<rect x="163" y="683" width="1594" height="22" fill="url(#p11d-r)"/>${linie("M480,680V910M800,680V910M1120,680V910M1440,680V910M40,910H1880", 5)}<g class="i"></g><g class="d"></g><g class="v"></g>`);
    for (const k of "pidv") this[k] = svg.querySelector("." + k);
  },
  zeige(f) {
    const X = [500, 860, 1220, 1580], AB = [24, 74, 124, 184], art = ["graete", "socke", "dose", "fisch"], B = 154, Y = 640, HO = 214, zu = f >= 244;
    let i1 = "", d = "";
    X.forEach((x, k) => {
      const auf = zu ? 0 : weg(f, AB[k], 7), w = 96 * auf, raus = zu ? 0 : feder(f, AB[k] + 5, 12), a = Y - HO, wackel = f >= AB[k] - 8 && f < AB[k] ? 3 * Math.sin(f * 2.2) : 0;
      if (auf > 0) i1 += `<g transform="translate(${x} ${r1(a + 176 - 176 * raus)})">${k === 2 ? "" : ""}${INHALT[art[k]]}</g>`;
      d += `<g transform="translate(${r1(x + wackel)} 0)">`;
      d += eck(-B / 2, a, B, HO, WEISS, 7) + `<rect x="${B / 2 - 44}" y="${a + 3}" width="40" height="${HO - 6}" fill="url(#p11d-r)"/>` + linie([0.16, 0.24, 0.76, 0.84].map(q => `M${-B / 2},${r1(a + HO * q)}H${B / 2}`).join(""), 4) + eck(-B / 2 - 8, a - 6, B + 16, 18, WEISS, 6) + eck(-B / 2 - 8, Y - 18, B + 16, 18, WEISS, 6);
      // die letzte Dose trägt ein Etikett: Bild des Inhalts und ein Häkchen
      if (k === 3) d += eck(-B / 2, a + 58, B, 100, WEISS, 6) + `<g transform="translate(-34 ${a + 150}) scale(.46)">${INHALT.fisch}</g>` + eck(8, a + 84, 48, 48, GRUEN, 5) + haken(29, a + 111, 36, 8);
      // Deckel klappt rechts nach oben weg, Lasche obenauf
      d += `<g transform="translate(${B / 2 + 4} ${a - 8}) rotate(${r1(w)})">${eck(-B - 8, -11, B + 8, 11, WEISS, 5)}${linie(`M${-B + 26},-11l10,-15h34`, 6)}</g></g>`;
      if (f >= AB[k] + 3 && f < AB[k] + 11) d += linie(`M${x - 100},${a - 40}l-34,-26M${x - 66},${a - 80}l-18,-38`, 7);
    });
    setze(this.i, i1); setze(this.d, d);
    // Die Person geht hinter dem Tresen von Dose zu Dose
    const O = X.map(x => x - 172), x = bahn(f, O[0], [54, 16, O[1]], [104, 16, O[2]], [158, 18, O[3]], [238, 1, O[0]]), geht = [[54, 66], [104, 116], [158, 171]].some(q => f >= q[0] && f < q[1]);
    const [n, i] = haltung(f, [[0, "steht45"], [14, "steht45>zeigt45"], [28, "steht45>staunt45"], [54, "steht45"], [68, "steht45>zeigt45"], [78, "steht45>staunt45"], [104, "steht45"], [118, "steht45>zeigt45"], [128, "steht45>staunt45"], [144, "staunt45>schlapp45"], [158, "steht45"], [174, "steht45>zeigt45"], [192, "steht45>freut45"], [240, "steht45"]]);
    fig(this.p, n, i, x, 850 - (geht ? 14 * Math.abs(Math.sin(f * 0.5)) : 0), 1.32);
  }
};

/* ---- 107 Experiment als Kochsendung ---------------------------------------- */
const ZUTAT = [
  vieleck([[-40, 0], [-46, -78], [-30, -104], [30, -104], [46, -78], [40, 0]], WEISS, 6) + linie("M-30,-104L-24,-84H24L30,-104M-22,-46H22M-14,-30H14", 5),                        // Mehl
  vieleck([[-24, 0], [-24, -72], [-10, -92], [-10, -118], [10, -118], [10, -92], [24, -72], [24, 0]], WEISS, 6) + eck(-24, -56, 48, 34, "url(#p11k-r)", 4) + eck(-12, -128, 24, 12, INK, 0),   // Flasche
  vieleck([[0, 4], [-24, -70], [-14, -84], [14, -84], [24, -70]], WEISS, 6) + linie("M0,-84L-18,-116M0,-84V-122M0,-84L18,-116M-20,-58h20M14,-40h-14", 5)                                      // Möhre
];
const KUCHEN = eck(-84, -52, 168, 52, WEISS, 6) + eck(-60, -100, 120, 48, WEISS, 6) + eck(-36, -142, 72, 42, WEISS, 6) + linie("M-84,-36l14,14l14,-14l14,14l14,-14l14,14l14,-14l14,14l14,-14l14,14l14,-14l14,14l14,-14M-60,-84l15,12l15,-12l15,12l15,-12l15,12l15,-12l15,12l15,-12M0,-142v-26", 4) + vieleck([[0, -198], [9, -178], [0, -168], [-9, -178]], WEISS, 4);
const STIEFEL = vieleck([[-52, -178], [24, -178], [24, -74], [86, -46], [86, -16], [-52, -16]], WEISS, 6) + eck(-58, -16, 150, 16, INK, 0) + linie("M-52,-156H24M-4,-126h28M-4,-104h28M-4,-82h30", 5) + linie("M-52,-60l22,0l0,44", 4);
const p11Koch = {
  n: 250,
  baue(svg) {
    const pfeil = linie("M0,0h44m-16,-16l16,16l-16,16", 7);
    svg.innerHTML = blatt0("p11k-r", `<g class="l"></g><g transform="translate(110 150) rotate(-2)"><rect x="12" y="12" width="470" height="190"/>${eck(0, 0, 470, 190, WEISS, 6)}${ZUTAT.map((z, i) => `<g transform="translate(${56 + i * 82} 142) scale(.72)">${z}</g>`).join("")}<g transform="translate(268 98)">${pfeil}</g><g transform="translate(396 150) scale(.62)">${KUCHEN}</g>${eck(205, -14, 60, 26, INK, 0)}</g>
      <g class="p"></g>${eck(80, 660, 1760, 40, WEISS, 6)}${eck(120, 700, 1720 - 40, 210, WEISS, 6)}<rect x="123" y="703" width="1674" height="22" fill="url(#p11k-r)"/>${linie("M540,700V910M960,700V910M1380,700V910M20,910H1900", 5)}<g class="z"></g><g class="t"></g><g class="e"></g><g class="k"></g>`);
    for (const k of "lpztek") this[k] = svg.querySelector("." + k);
    this.l.innerHTML = [760, 1300].map((x, i) => linie(`M${x},0V60`, 8) + `<g transform="translate(${x} 74) rotate(${i ? 24 : -24})">${vieleck([[-34, -24], [34, -24], [46, 44], [-46, 44]], WEISS, 6)}${eck(-54, 44, 108, 14, INK, 0)}</g>`).join("");
  },
  zeige(f) {
    const zw = f >= 118, t = zw ? f - 118 : f, Y = 660, TX = 1090, T0 = 74, ende = f >= 242;
    // Klappe: erster und zweiter Versuch
    const kx = 1 - weg(t, 0, 10) + weg(t, 22, 10), kl = 24 * (1 - (t < 13 ? 0 : weg(t, 13, 3)));
    setze(this.k, kx > 0.99 || ende ? "" : `<g transform="translate(${r1(1560 + 620 * kx)} 150)"><rect x="12" y="12" width="290" height="200"/>${eck(0, 0, 290, 200, WEISS, 6)}<g transform="rotate(${r1(-kl)} 0 0)">${eck(0, -44, 290, 44, WEISS, 6)}${[0, 1, 2, 3].map(i => `<polygon points="${ecken([[14 + i * 72, 0], [50 + i * 72, 0], [74 + i * 72, -44], [38 + i * 72, -44]])}"/>`).join("")}</g>${linie(zw ? "M118,50V150M172,50V150" : "M145,50V150", 20)}</g>`);
    // Zutaten: jedes Mal dieselben drei, in derselben Reihenfolge
    let z = "";
    ZUTAT.forEach((q, i) => {
      const ab = 30 + i * 11, u = anteil(t, ab, 13), x0 = 330 + i * 130, x = mische(x0, TX, u), y = mische(Y, Y - 150, u) - 4 * 170 * u * (1 - u);
      if (u < 1 && !ende) z += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(220 * u)} 0 -50)">${q}</g>`;
      else if (t > 104 || ende) z += `<g transform="translate(${x0} ${r1(Y)})">${q}</g>`;
    });
    // Ergebnis springt aus dem Topf auf seinen Teller
    const PX = [1400, 1690], heraus = (ab, x, svg) => { const u = anteil(f, ab, 18); return u > 0 && !ende ? `<g transform="translate(${r1(mische(TX, x, u))} ${r1(mische(Y - 120, Y - 14, u) - 4 * 190 * u * (1 - u))}) scale(${r1(10 * Math.min(0.5 + u, 1)) / 10})">${svg}</g>` : ""; };
    let e = PX.map(x => eck(x - 112, Y - 12, 224, 12, WEISS, 5)).join("");
    const eins = heraus(T0 + 14, PX[0], KUCHEN), zwei = heraus(118 + T0 + 14, PX[1], STIEFEL), a1 = anteil(f, T0 + 14, 18), a2 = anteil(f, 118 + T0 + 14, 18);
    setze(this.z, z + (a1 < 0.5 ? eins : "") + (a2 < 0.5 ? zwei : ""));
    e += (a1 >= 0.5 ? eins : "") + (a2 >= 0.5 ? zwei : "");
    if (f >= 228 && !ende) e += linie(`M${1520},${Y - 262}h56M${1520},${Y - 238}h56M${1566},${Y - 284}l-36,68`, 10);
    setze(this.e, e);
    // Topf: rüttelt, Dampf, Deckel springt
    const kocht = t >= 66 && t < 84, r = kocht ? 6 * Math.sin(f * 2.1) : 0, dk = t >= 84 && t < 108 ? Math.sin(Math.PI * anteil(t, 84, 24)) : 0, dAuf = t >= 28 && t < 62 ? Math.min(anteil(t, 28, 5), 1 - anteil(t, 57, 5)) : 0;
    let p = `<g transform="translate(${r1(TX + r)} ${Y})">${eck(-120, -140, 240, 140, WEISS, 7)}<rect x="70" y="-136" width="46" height="132" fill="url(#p11k-r)"/>${linie("M-120,-108h-34v34h34M120,-108h34v34h-34", 8)}${eck(-130, -148, 260, 16, WEISS, 6)}
      <g transform="translate(${r1(20 * dAuf)} ${r1(-148 - 200 * dk - 230 * dAuf - (kocht ? 7 * Math.abs(Math.sin(f * 1.4)) : 0))}) rotate(${r1(30 * dk + 10 * dAuf)})">${vieleck([[-126, 0], [-104, -28], [104, -28], [126, 0]], WEISS, 6)}${eck(-18, -46, 36, 18, WEISS, 6)}</g></g>`;
    if (kocht) p += [0, 1, 2].map(i => { const u = ((f / 16 + i / 3) % 1), x = TX - 70 + i * 70, y = Y - 210 - 70 * u; return linie(`M${x},${r1(y)}q14,-16 0,-32t0,-32`, 6); }).join("");
    setze(this.t, p);
    const [n, i] = haltung(f, [[0, "steht0"], [28, "steht0>wirft0"], [64, "steht0>haelt0"], [90, "steht0>praesent0"], [118, "steht0"], [146, "steht0>wirft0"], [182, "steht0>haelt0"], [212, "steht0>staunt0"], [230, "staunt0>zuckt0"], [242, "steht0"]]);
    fig(this.p, n, i, 790, 862, 1.36, { wer: "p11-k" });
  }
};

/* ---- 140 Dasselbe Notenblatt ------------------------------------------------ */
const p11Noten = {
  n: 240,
  baue(svg) {
    this.X = [80, 690, 1300]; this.B = 540;
    svg.innerHTML = blatt0("p11n-r", `<defs><clipPath id="p11n-c"><rect x="0" y="330" width="${this.B}" height="534"/></clipPath></defs>` + this.X.map(x => `<g transform="translate(${x} 0)"><rect x="12" y="342" width="${this.B}" height="534"/>${eck(0, 330, this.B, 534, WEISS, 6)}<g clip-path="url(#p11n-c)"><g class="p"></g><rect x="-10" y="744" width="560" height="22" fill="${WEISS}"${st(6)}/><rect x="-10" y="766" width="560" height="110" fill="url(#p11n-r)"${st(6)}/><g class="k"></g><g class="a"></g></g><g class="b"></g>${eck(0, 330, this.B, 534, "none", 6)}</g>`).join("") + `<g class="n"></g>`);
    const alle = k => [...svg.querySelectorAll("." + k)];
    this.p = alle("p"); this.k = alle("k"); this.a = alle("a"); this.b = alle("b"); this.n1 = svg.querySelector(".n");
  },
  zeige(f) {
    const AB = 74, eins = f >= 116, O = weg(f, 108, 26) * (1 - weg(f, 226, 13)), wer = ["p11-l", "p11-m", "p11"], Y0 = 70, D = 34;
    // Melodie: zwölf Noten, je Labor vier; in der Mitte des Films laufen alle nach demselben Blatt
    const MEL = [4, 3, 1, 2], TAKT = 24;
    const jetzt = eins ? Math.floor((f - 116) / 9) : -1;
    // Notenlinien: erst drei wirre Knäuel, dann eine Zeile über alle drei Labore
    let n = "";
    const lin = (k, j, u) => {
      const x = this.X[k] + 20 + u * 500, xz = 80 + (k + u) * 1680 / 3, gerade = Y0 + 20 + j * D, amp = [26, 40, 15][k], q = [9, 5, 17][k];
      const wirr = Y0 + 40 + j * [22, 44, 30][k] + amp * Math.sin(u * q + j * [0.4, 1.9, 0.9][k] + f * [0.13, 0.07, 0.19][k]) + [30, -34, 10][k] * (u - 0.5) * 2;
      return [mische(x, xz, O), mische(wirr, gerade, O)];
    };
    for (let k = 0; k < 3; k++) for (let j = 0; j < 5; j++) { const p = []; for (let i = 0; i <= 26; i++) p.push(lin(k, j, i / 26)); n += linie("M" + ecken(p).replace(/ /g, "L"), 4); }
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) {
      const u = (i + 0.5) / 4, stufe = mische([[0, 4, 1, 3], [3, 0, 2, 4], [2, 4, 0, 1]][k][i], MEL[i], O), a = lin(k, Math.floor(stufe), u), b = lin(k, Math.min(Math.floor(stufe) + 1, 4), u), t = stufe - Math.floor(stufe);
      const an = eins ? jetzt % 12 === k * 4 + i : false, h = eins && f < 226 ? (an ? 22 * Math.sin(Math.PI * ((f - 116) % 9) / 9) : 0) : 16 * Math.abs(Math.sin(f * [0.31, 0.17, 0.43][k] + i)) * (1 - O);
      const w = (1 - O) * (50 * Math.sin(i * 3 + k * 2 + f * [0.09, 0.05, 0.12][k]));
      n += `<g transform="translate(${r1(mische(a[0], b[0], t))} ${r1(mische(a[1], b[1], t) - h)}) rotate(${r1(w)})">${note(0.86, i % 2 === 1, stufe >= 2 || O < 0.5)}</g>`;
    }
    if (O > 0.98) n += linie(`M80,${Y0 + 20}v${4 * D}M1760,${Y0 + 20}v${4 * D}M1746,${Y0 + 20}v${4 * D}`, 6) + eck(1786, Y0 + 58, 60, 60, GRUEN, 6) + haken(1812, Y0 + 92, 44, 9);
    setze(this.n1, n);
    for (let k = 0; k < 3; k++) {
      // Schläge: vorher jedes Labor in seinem Tempo, danach alle zugleich
      const T = eins && f < 226 ? 18 : [13, 31, 22][k], ph = eins ? f - 116 : f + k * 7, s = ph % T, links = Math.floor(ph / T) % 2, liest = f >= 84 && f < 114, auf = Math.min(s < T / 2 ? s : T - s, 5) * 0.8;
      let na = "haelt0>schlaegt0", i = 3 - auf;
      if (links) na = "haelt0>schlaegtb0";
      if (liest) { na = "steht0>liest0"; i = (f - 84) / 2; }
      const px = 190, py = 880, m = 1.02;
      fig(this.p[k], na, Math.max(i, 0), px, py, m, { wer: wer[k] });
      // Kolben, unterschiedlich gefüllt, klingen beim Anschlag
      const Kx = [330, 410, 488], voll = [0.3, 0.6, 0.9], trifft = liest ? -1 : (Math.floor(ph / T) * (eins ? 1 : [1, 2, 1][k])) % 3;
      let q = "";
      Kx.forEach((x, j) => { const an = j === trifft && s < 6; q += `<g transform="rotate(${an ? r1(5 * Math.sin(s * 2)) : 0} ${x} 742)">${kolben(x, 742, 0.92, voll[(j + (eins ? 0 : k)) % 3])}</g>`; if (an) q += linie(`M${x - 26},${650}l-12,-20M${x},${644}v-24M${x + 26},${650}l12,-20`, 5); });
      setze(this.k[k], q); setze(this.a[k], "");
      // Dasselbe Blatt für alle drei
      const fa = fall(f, AB + k * 5, 18), weg0 = weg(f, 228, 12), y = mische(-260, 372, fa) - 700 * weg0;
      let b = "";
      if (f >= AB && weg0 < 1) { let d = ""; for (let j = 0; j < 5; j++) d += `M20,${40 + j * 17}h190`; b = `<g transform="translate(296 ${r1(y)}) rotate(${r1(4 * Math.sin((1 - fa) * 6))} 115 0)"><rect x="8" y="8" width="230" height="180"/>${eck(0, 0, 230, 180, WEISS, 5)}${linie(d, 3)}${MEL.map((v, j) => `<g transform="translate(${46 + j * 46} ${40 + v * 17})">${note(0.42, j % 2 === 1, v >= 2, 5)}</g>`).join("")}${linie("M20,152h150", 6)}</g>`; }
      setze(this.b[k], b);
    }
  }
};

/* ---- 143 Ausbruch aus dem Tresor -------------------------------------------- */
const p11Ausbruch = {
  n: 240,
  baue(svg) {
    const s = 9;
    svg.innerHTML = blatt0("p11a-r", `<g transform="translate(800 446)">${kasten(-0.35, -0.5, -46, 2.0, 2.2, 46, 6, "url(#p11a-r)", WEISS, WEISS, 6)}</g><g class="t"></g><g class="s"></g><g class="b"></g>`);
    this.t = svg.querySelector(".t"); this.s = svg.querySelector(".s"); this.b = svg.querySelector(".b");
    this.t.innerHTML = `<g transform="translate(816 414)">${TEIL("p11-tresor", "p11a-r", 1.8)}</g>`;
  },
  zeige(f) {
    const oben = [890, 330], N = 7, L = 520, lang = L * weg(f, 4, 26), ab = [[34, 0.16], [56, 0.34], [78, 0.52], [100, 0.72], [122, 0.93]];
    let u = 0.02; for (const [a, z] of ab) if (f >= a) u = mische(u, z, 1 - Math.pow(1 - anteil(f, a, 16), 2.2));
    const amSeil = f >= 24 && f < 144, schw = amSeil ? 9 * Math.sin(f * 0.11) * Math.min((f - 24) / 20, 1) : 3 * Math.sin(f * 0.11) * Math.exp(-(f - 144) / 30), P = d => [oben[0] + 40 + d * Math.sin(schw * Math.PI / 180) + 60 * Math.min(d / 120, 1), oben[1] + d];
    // Seil aus zusammengeknoteten Seiten
    let s = ""; const g = lang / N;
    for (let i = 0; i < N; i++) { const a = P(i * g), b = P((i + 1) * g), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = i % 2 ? 1 : 0.82; if (g > 8) s += vieleck([[a[0] - 7, a[1]], [a[0] + 7, a[1]], [m[0] + 30 * q, m[1] - g * 0.16], [m[0] + 27 * q, m[1] + g * 0.2], [b[0] + 7, b[1]], [b[0] - 7, b[1]], [m[0] - 28 * q, m[1] + g * 0.18], [m[0] - 30 * q, m[1] - g * 0.2]], WEISS, 4) + linie(`M${r1(m[0] - 16)},${r1(m[1] - g * 0.1)}h${r1(30)}M${r1(m[0] - 16)},${r1(m[1] + 2)}h${r1(24)}M${r1(m[0] - 16)},${r1(m[1] + g * 0.12)}h${r1(30)}`, 3); }
    for (let i = 1; i <= N; i++) { const b = P(i * g); if (g > 8) s += vieleck([[b[0] - 13, b[1] - 9], [b[0] + 12, b[1] - 11], [b[0] + 14, b[1] + 8], [b[0] - 11, b[1] + 10]], WEISS, 4) + linie(`M${r1(b[0] - 10)},${r1(b[1] + 8)}l${r1(20)},-17`, 3); }
    setze(this.s, s);
    // Das Buch: seilt sich ab, sichert, schleicht davon
    const hy = P(u * L), rennt = f >= 184, unten = f >= 144, lx = P(0.93 * L)[0], x = unten ? lx + (rennt ? 6.6 * (f - 184) + 0.16 * (f - 184) ** 2 : 0) + 30 * weg(f, 144, 8) : hy[0], y = unten ? mische(hy[1] + 158, 800, fall(f, 138, 8)) : hy[1] + 158;
    const sicht = f >= 14, bx = f >= 150 && f < 166 ? -1 : f >= 166 && f < 184 ? 1 : amSeil ? Math.sin(f * 0.08) : 1, a = f * 0.55, hopp = rennt ? -14 * Math.abs(Math.sin(a)) : 0, dreh = amSeil ? -schw * 1.1 : rennt ? 7 + 3 * Math.sin(a) : 0;
    let b = "";
    if (sicht) {
      const klein = weg(f, 14, 16);
      // Beine
      const F1 = unten ? (rennt ? [-24 + 46 * Math.sin(a), 112 - 22 * Math.max(Math.cos(a), 0)] : [-26, 112]) : [-30 + 5 * Math.sin(f * 0.3), 112 - 12 * Math.abs(Math.sin(f * 0.14))], F2 = unten ? (rennt ? [24 - 46 * Math.sin(a), 112 - 22 * Math.max(-Math.cos(a), 0)] : [26, 112]) : [30, 104 + 12 * Math.sin(f * 0.14)];
      let q = bein(-26, 68, F1[0], F1[1]) + bein(26, 68, F2[0], F2[1]);
      const arm2 = (sx, hx, hy2) => arm([[sx, -14], [(sx + hx) / 2 + (sx > 0 ? 26 : -26), (hy2 - 14) / 2 + 6], [hx, hy2]], 14, 15);
      // Einband mit Seitenblock und grünem Lesezeichen
      const buch = `${vieleck([[-62, -80], [62, -80], [78, -92], [-46, -92]], WEISS, 5)}${linie("M-56,-84H66M-51,-88H71", 2.5)}${vieleck([[62, -80], [78, -92], [78, 64], [62, 76]], "url(#p11a-r)", 5)}${eck(-62, -80, 124, 156, WEISS, 6)}${linie("M-42,-80V76", 5)}<path d="M26,74v34l10,-10l10,10v-34z" fill="${GRUEN}"${st(4)}/>`;
      q = (amSeil ? "" : "") + buch.replace(/^/, "") + gesicht(12, -26, 0.82, f >= 24 && f < 34 || f >= 144 && f < 184 ? "gross" : rennt ? "froh" : "ruhig", bx, amSeil ? 0.5 : 0) + q;
      if (amSeil) q += arm2(-58, -6, -124 + 16 * Math.sin(f * 0.14)) + arm2(58, 8, -152 - 16 * Math.sin(f * 0.14));
      else if (rennt) q += arm2(-58, -84 + 14 * Math.sin(a), 24) + arm2(58, 92 + 14 * Math.sin(a), 4);
      else q += arm2(-58, -84, 40) + (f >= 156 ? arm2(58, 40, 6) + "" : arm2(58, 84, 40));
      b = `<g transform="translate(${r1(x)} ${r1(y + hopp)}) rotate(${r1(dreh)}) scale(${(1.25 * klein).toFixed(2)})">${q}</g>`;
      if (f >= 145 && f < 153) b += linie(`M${r1(x - 110)},930l-34,-14M${r1(x + 110)},930l34,-14`, 6);
    }
    setze(this.b, b);
  }
};

Object.assign(EFFEKTE, { p11Gitter, p11Schranke, p11Labor, p11Schatz, p11Dosen, p11Koch, p11Noten, p11Ausbruch });
}
