/* Paket 11: Open Data, Open Access, Open Science. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
const KENNUNG = "p11";
/* ---- Bewegung der Figuren (gleich in allen nachgebesserten Paketen) ----
   spiel(f, start, [[ab, dauer, { … }], [ab, "geh", x, { takt, schritt, lauf, y }], …]) → Angaben für MENSCH.stelle().
   Jeder Eintrag ändert nur, was er nennt; der Rest bleibt. Gegangen wird in Blickrichtung, beim Drehen setzt die Figur die Füße um. */
const fussstand = (x, y, g, blick) => MENSCH.stand(x, y, blick, g);
function spiel(f, start, liste) {
  let P = { g: 3, blick: 0, arme: [{}, {}], ...start };
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const o = { von: [P.x, P.y], bis: [q, mehr.y ?? P.y], g: P.g, ab, ...mehr }; delete o.y; delete o.arme;
      const s = MENSCH.gang(f, o), d = f - ab, haelt = mehr.arme;
      if (d < s.dauer) { const an = Math.min(d / 8, (s.dauer - d) / 8, 1); return MENSCH.antritt(P, { ...s, arme: [0, 1].map(i => haelt ? haelt[i] || s.arme[i] : ({ von: P.arme[i] || {}, nach: s.arme[i], t: MENSCH.weich(an) })), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) }, d); }
      P = { ...P, x: q, y: mehr.y ?? P.y, blick: s.blick };
    } else {
      const u = MENSCH.weich(anteil(f, ab, n)), Z = { ...P, ...q };
      if (u >= 1) { P = Z; continue; }
      const M = MENSCH.misch(P, Z, u);
      if (Z.blick !== P.blick && !P.beine && !Z.beine) {
        const a = fussstand(P.x, P.y, P.g, P.blick), b = fussstand(Z.x, Z.y, Z.g, Z.blick);
        M.beine = a.map((p, i) => { const t = MENSCH.weich(anteil(f, ab + (i ? n * .4 : 0), n * .6)); return { fuss: [mische(p.fuss[0], b[i].fuss[0], t), mische(p.fuss[1], b[i].fuss[1], t) - 2.4 * P.g * Math.sin(Math.PI * t)] }; });
      }
      P = M;
    }
  }
  return { ...P, beine: P.beine || fussstand(P.x, P.y, P.g, P.blick), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) };
}
/* Standfläche statt Horizontlinie: y ist die Höhe, auf der Füße und Dinge stehen */
const boden = (links, rechts, y, tiefe = 110, mehr = {}) => NATUR.platte(links, rechts, y, { tiefe, dicke: 18, ...mehr });
const papierfrei = id => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>`;

/* ---- Hilfen (gleich in Paket 11, 12 und 13) ----------------------------- */
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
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
      ${vieleck([[x0, y0], [x1 - e, y0], [x1, y0 + e], [x1, y1], [x0, y1]], WEISS, 5)}${vieleck([[x1 - e, y0], [x1 - e, y0 + e], [x1, y0 + e]], "url(#p11g-r)", 5)}${zeilen}
      <rect x="${fx}" y="${fy}" width="${fb}" height="${fh}" fill="${INK}"/><g clip-path="url(#p11g-c)"><g class="t"></g></g><g class="s"></g>${eck(fx, fy, fb, fh, "none", 6)}<g class="h"></g></g><g class="z"></g>`);
    this.seite = svg.querySelector("g"); this.t = svg.querySelector(".t"); this.s = svg.querySelector(".s"); this.h = svg.querySelector(".h"); this.z = svg.querySelector(".z");
  },
  zeige(f) {
    const [fx, fy, fb, fh] = this.F, an = (a, b) => f >= a && f < b ? Math.min((f - a) / 5, (b - f) / 5, 1) : 0;
    const wut = an(16, 56) + an(78, 124), ruck = wut * Math.sin(f * 0.95), sack = bahn(f, 0, [56, 10, 0.12], [70, 8, 0], [128, 40, 1], [180, 22, 0]);
    this.seite.setAttribute("transform", `translate(${r1(5 * ruck)} 0) rotate(${(0.35 * ruck).toFixed(2)} 960 884)`);
    // Die Tabelle: Kopfzeile mit Gesicht, darunter Zellen
    const cx = 960 + 30 * ruck, cy = 440 + 150 * sack, B = 460, KZ = 150, ZH = 44, x = cx - B / 2, fort = f >= 108;
    let t = eck(x, cy - 60, B, KZ, WEISS, 5);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) {
      const da = !(i === 2 && j === 1 && fort);
      t += eck(x + i * B / 5, cy - 60 + KZ + j * ZH, B / 5, ZH, da ? (i === 2 && j === 1 ? GRUEN : WEISS) : INK, 3.5);
      if (da) t += linie(`M${r1(x + i * B / 5 + 18)},${r1(cy - 60 + KZ + (j + 0.5) * ZH)}h${r1(22 + 34 * zufall(i * 7 + j * 3))}`, 5);
    }
    const lid = f % 70 > 64, wie = wut > 0.3 ? "wuetend" : f >= 124 && f < 184 ? "traurig" : f >= 108 && f < 124 ? "gross" : "traurig";
    const nach = f >= 112 && f < 184 ? [0.1, 1] : [Math.sin(f * 0.09), 0.1];
    t += gesicht(cx, cy - 4, 1.5, wie, nach[0], nach[1], lid, 65);
    setze(this.t, `<g transform="rotate(${r1(2.2 * ruck)} 960 560)">${t}</g>`);
    // Stäbe: die beiden gepackten biegen sich mit
    const griff = 500 + 130 * sack, H1 = [1, 4];
    let s = ""; const biegt = i => (H1.includes(i) ? 26 : 5) * ruck, bx = i => fx + fb * (i + 1) / 7;
    for (let i = 0; i < 6; i++) { const d = `M${r1(bx(i))},${fy}Q${r1(bx(i) + 2 * biegt(i))},${r1(griff)} ${r1(bx(i))},${fy + fh}`; s += linie(d, 25) + `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="15"/>`; }
    // Arme greifen von den Seiten der Tabelle nach vorn um die Stäbe
    let h = "";
    for (const [i, q] of [[1, -1], [4, 1]]) {
      const hx = bx(i) + biegt(i), hy = griff + 6, sx = cx + q * (B / 2 - 4), sy = cy + 70;
      s = zug([[sx, sy], [sx + q * 26, sy + 56], [hx + q * 20, hy + 14]], 32, INK) + zug([[sx, sy], [sx + q * 26, sy + 56], [hx + q * 20, hy + 14]], 22, WEISS) + s;
      h += `<g transform="translate(${r1(hx)} ${r1(hy)})">` + [-33, -11, 11, 33].map(y => `<rect x="-27" y="${y - 11}" width="54" height="22" rx="11" fill="${WEISS}"${st(5)}/>`).join("") + "</g>";
    }
    setze(this.s, s); setze(this.h, h);
    // Eine Zelle rutscht zwischen den Stäben hindurch und ist frei
    let z = "";
    if (fort) {
      const u = fall(f, 110, 22), v = weg(f, 108, 30), px = mische(960, 1010, v), py = mische(cy + 135, 860, u), dreh = f < 132 ? 190 * anteil(f, 110, 22) : 190 - 10 * weg(f, 132, 6);
      const weiter = f >= 176 ? Math.pow(anteil(f, 176, 34), 1.4) * 1000 : 0, hops = f >= 176 ? 5 * Math.abs(Math.sin(weiter / 22)) : 0, fr = f >= 150;
      z = `<g transform="translate(${r1(px + weiter)} ${r1(py - 26 - hops)}) rotate(${r1(fr ? 0 : dreh)})">${eck(-46, -24, 92, 48, GRUEN, 5)}${fr ? gesicht(0, -6, 0.5, "froh") + (f >= 172 ? [0, 1].map(q => { const o = (weiter / 70 + q / 2) % 1, a = !weiter ? (q ? 18 : -18) : o < .5 ? mische(17, -17, o * 2) : mische(-17, 17, o * 2 - 1), h = !weiter || o < .5 ? 0 : 12 * Math.sin(Math.PI * (o * 2 - 1)); return linie(`M${q ? 14 : -14},24L${r1((q ? 8 : -8) + a)},${r1(44 + hops - h)}h10`, 5, ' stroke-linecap="round"'); }).join("") : "") : linie("M-26,0h44", 6)}</g>`;
      if (f >= 132 && f < 140) z += funken(px, 872, 60, 92, -0.95, -0.55 + 0.5, 5);
    }
    if (wut > 0.5) z += linie("M470,470l-46,-20M462,560h-52M470,650l-46,20M1450,470l46,-20M1458,560h52M1450,650l46,20", 7);
    setze(this.z, z);
  }
};

/* ---- 75 Bezahlschranke mit Umweg ----------------------------------------- */
/* Ablauf aus Wegen und Haltungen: [["geh", x, y, blick, mehr], [Bilder, Angaben], …] → Liste für spiel(); zeiten nennt den Beginn jedes Eintrags */
const plopp = (f, ab, n = 10) => { const u = anteil(f, ab, n); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; };
function kette(start, ab, teile) {
  const l = [], zeiten = []; let p = [start.x, start.y], f = ab;
  for (const t of teile) {
    zeiten.push(f);
    if (t[0] === "geh") { const o = { takt: 8, schritt: 21, ...t[4], blick: t[3] }; l.push([f, "geh", t[1], { ...o, y: t[2] }]); const { arme, ...q } = o; f += MENSCH.gang(f, { von: p, bis: [t[1], t[2]], g: start.g, ab: f, ...q }).dauer + 1; p = [t[1], t[2]]; }
    else { if (t[1]) l.push([f, t[2] || t[0], t[1]]); f += t[0]; }
  }
  return { l, zeiten, ende: f };
}
const p11Schranke = {
  n: 296,
  baue(svg) {
    const s = this.s = 3.6;
    let halme = ""; for (let i = 0; i < 70; i++) { const r = 0.4 + 10 * zufall(i), l = 0.4 + 7 * zufall(i + 90); if (l > 1.3 && l < 4.1 || r > 8.6 && l < 4.4 || r < 2 && l > 6) continue; const [x, y] = ipw(r, l, 0, s); halme += `M${r1(x)},${r1(y)}l-7,-15M${r1(x)},${r1(y)}v-19M${r1(x)},${r1(y)}l7,-15`; }
    const P = (r, l, z = 0) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p11s-r", `<g transform="translate(850 186)">${kasten(0, 0, -14, 10.8, 7.8, 14, s, "url(#p11s-r)", PAPIER, WEISS, 5)}${vieleck([P(0, 1.5), P(10.8, 1.5), P(10.8, 3.9), P(0, 3.9)], WEISS, 5)}${linie(halme, 3.5)}<g></g><g></g><g></g><g></g><g></g><g></g></g>`);
    const w = svg.lastElementChild, g = [...w.children].slice(-6); [this.baum, this.hinten, this.schranke, this.ziel, this.vorn, this.b] = g;
    const [tx, ty] = P(1.0, 6.9), [bx, by] = P(10.1, 0.5);
    const baum = (x, y, h, r) => eck(x - 9, y - h, 18, h, WEISS, 5) + `<circle cx="${r1(x)}" cy="${r1(y - h - r + 12)}" r="${r}" fill="${WEISS}"${st(5)}/>` + linie(`M${r1(x - r * .4)},${r1(y - h - r * .9)}q${r1(r * .3)},-${r1(r * .5)} ${r1(r * .8)},-${r1(r * .5)}`, 3.5, ' stroke-linecap="round"');
    this.baum.innerHTML = baum(tx, ty, 120, 82) + baum(bx, by, 90, 66);
    this.ziel.innerHTML = kasten(8.7, 1.9, 0, 1.8, 0.9, 8, s, "url(#p11s-r)", WEISS, WEISS, 5) + kasten(8.9, 2.25, 8, 1.4, 0.14, 44, s, WEISS, WEISS, "url(#p11s-r)", 5) +
      `<g transform="${aufLinks(8.9, 2.39, 52, s)}">${linie("M5,8h16M5,13h23M5,18h19", 1.6)}<rect x="9" y="23" width="15" height="15" fill="${GRUEN}"${st(1.3)}/>${haken(15.6, 31, 11, 2.4)}</g>`;
    // Auf dem Weg bis zur Schranke, überlegen, an ihr vorbei über die Wiese, zurück auf den Weg zum Blatt
    const a = P(0.7, 2.7), b = P(3.05, 2.7), c = P(3.05, 5.7), d = P(7.9, 5.7), e = P(7.9, 3.7);
    this.start = { x: a[0], y: a[1], g: 3, blick: 45, mund: "laecheln", saat: 2 };
    const denkt = { arme: [{ winkel: [6, 10] }, { zu: [b[0] + 15 * 1.0, b[1] - 62 * 3], hand: "faust", lage: "vorn" }], brauen: "skeptisch", mund: "schief" };
    // Zwei Wege: bis zur Schranke, dann in einem Zug außen herum; die Figur biegt im Gehen ab und hält nirgends an
    const G = 3, w1 = { punkte: [a, b], g: G, takt: 10, schritt: 21, ab: 4 }, T1 = 4 + MENSCH.weg(0, w1).dauer, T2 = T1 + 40, w2 = { punkte: [b, c, d, e], g: G, takt: 10, schritt: 21, ab: T2 }, T3 = T2 + MENSCH.weg(0, w2).dauer;
    Object.assign(this, { T1, T2, T3, w1, w2, steht: { ...this.start, x: b[0], y: b[1] }, da: { ...this.start, x: e[0], y: e[1], blick: 135 }, denkt });
    this.P = f => {
      const auf = q => ({ ...this.start, ...q, lid: MENSCH.lid(f, 2) }), stand = q => ({ ...q, beine: MENSCH.stand(q.x, q.y, q.blick, G), lid: MENSCH.lid(f, 2) }), ruht = { ...this.steht, arme: [{}, {}], brauen: "gerade", mund: "laecheln" };
      if (f < T1) return f < 4 ? stand(this.start) : auf(MENSCH.weg(f, w1));
      if (f < T2) { const t = MENSCH.weich(anteil(f, T1 + 1, 9)) - MENSCH.weich(anteil(f, T2 - 10, 9)); return MENSCH.misch(stand(ruht), stand({ ...ruht, ...denkt, kopf: { neig: 4 } }), t); }
      if (f < T3) return MENSCH.antritt(stand(ruht), auf(MENSCH.weg(f, w2)), f - T2, 9);
      return MENSCH.wechsel(stand(this.da), stand({ ...this.da, blick: 38 }), anteil(f, T3, 13));
    };
  },
  zeige(f) {
    const s = this.s, E = this.T3 + 13;
    const p = this.P(f);
    if (f >= E) { const F = MENSCH.freude(f - E, { blick: 38 }), u = MENSCH.weich(anteil(f, E, 10)); Object.assign(p, { kopf: F.kopf, huefte: F.huefte, mund: "lachen", augen: "froh", arme: F.arme.map(a => ({ von: {}, nach: a, t: u })) }); }
    // Vor der Schranke steht die Figur dahinter, sobald sie am Pfosten vorbei ist, davor
    const hinten = f < this.T2 || (p.y / 12 - p.x / 24) / s / 2 < 4.95; setze(this.hinten, hinten ? MENSCH.zeichne(p) : ""); setze(this.vorn, hinten ? "" : MENSCH.zeichne(p));
    const w = 64 * weg(f, E - 6, 16) * Math.PI / 180, P = (d, h) => ipw(4.5, 1.05 + d * Math.cos(w), 30 + h + d * 24 * Math.sin(w), s);
    let t = kasten(4.1, 0.6, 0, 0.8, 0.8, 40, s, "url(#p11s-r)", WEISS, WEISS, 5);
    t += `<g transform="${aufRechts(4.9, 1.4, 40, s)}"><rect x="4" y="4" width="11.2" height="13" fill="${WEISS}"${st(1.3)}/>${linie("M12.6,7.5a3.6,3.6 0 1 0 0,6M5.6,9.4h5.4M5.6,11.6h5.4", 1.3)}${linie("M9.6,21v7", 2.4)}</g>`;
    const N = 9, L = 3.7; let stange = "";
    for (let i = 0; i < N; i++) stange += vieleck([P(0.35 + L * i / N, -3), P(0.35 + L * (i + 1) / N, -3), P(0.35 + L * (i + 1) / N, 4), P(0.35 + L * i / N, 4)], i % 2 ? INK : WEISS, 4);
    setze(this.schranke, t + kasten(4.35, 4.3, 0, 0.3, 0.3, 26, s, "url(#p11s-r)", WEISS, WEISS, 5) + stange);
    const an = plopp(f, this.T1 + 6, 8) * (1 - weg(f, this.T2 - 9, 6));
    setze(this.b, an > .02 ? `<g transform="translate(${r1(p.x + 62)} ${r1(p.y - 268)}) scale(${an.toFixed(3)})"><circle cx="0" cy="0" r="9" fill="${WEISS}"${st(5)}/><circle cx="22" cy="-22" r="13" fill="${WEISS}"${st(5)}/><ellipse cx="96" cy="-78" rx="82" ry="54" fill="${WEISS}"${st(5)}/>${linie("M116,-100a30,30 0 1 0 0,44M60,-86h42M60,-68h42", 7)}</g>` : "");
  }
};

/* ---- 76 Gläsernes Labor --------------------------------------------------- */
const kolben = (x, y, g, voll, blasen = 0) => { const q = [[-12, -78], [12, -78], [12, -48], [40, 0], [-40, 0], [-12, -48]].map(p => [x + p[0] * g, y + p[1] * g]), h = voll * 44, b = 40 - h * 28 / 48; return vieleck(q, WEISS, 5) + vieleck([[x - 40 * g, y], [x - b * g, y - h * g], [x + b * g, y - h * g], [x + 40 * g, y]], INK, 2) + linie(`M${r1(x - 18 * g)},${r1(y - 78 * g)}h${r1(36 * g)}`, 5) + (blasen ? [0, 1, 2].map(i => { const u = (blasen + i / 3) % 1; return `<circle cx="${r1(x + 9 * Math.sin(i * 2 + u * 5))}" cy="${r1(y - 92 * g - u * 60)}" r="${r1(6 * (1 - u) + 2)}" fill="${WEISS}"${st(3.5)}/>`; }).join("") : ""); };
const p11Labor = {
  n: 250,
  baue(svg) {
    const s = this.s = 3.45;
    svg.innerHTML = blatt0("p11l-r", `<g transform="translate(920 262)">${kasten(-0.6, -0.6, -12, 10.4, 9, 12, s, "url(#p11l-r)", PAPIER, WEISS, 5)}<g></g><g></g><g></g><g></g><g></g><g></g></g>`);
    [this.innen, this.a, this.tisch, this.w, this.dach, this.p] = [...svg.lastElementChild.children].slice(-6);
    const P = this.P = (r, l, z = 0) => ipw(r, l, z, s);
    this.innen.innerHTML = vieleck([P(0, 0, 0), P(0, 5, 0), P(0, 5, 62), P(0, 0, 62)], WEISS, 5) + vieleck([P(0, 0, 0), P(5.4, 0, 0), P(5.4, 0, 62), P(0, 0, 62)], "url(#p11l-r)", 5) + vieleck([P(0, 0, 0), P(5.4, 0, 0), P(5.4, 5, 0), P(0, 5, 0)], WEISS, 5) +
      `<g transform="${aufRechts(0, 4.4, 54, s)}"><rect width="58" height="28" fill="${WEISS}"${st(1.2)}/>${linie("M6,22l12,-9l10,4l12,-11l10,3", 1.4)}</g>` + `<g transform="${aufLinks(1.2, 0, 44, s)}"><rect width="70" height="3" fill="${WEISS}"${st(1.2)}/><rect x="6" y="-14" width="9" height="14" fill="${WEISS}"${st(1.1)}/><rect x="20" y="-10" width="12" height="10" fill="${WEISS}"${st(1.1)}/><rect x="40" y="-16" width="8" height="16" fill="${WEISS}"${st(1.1)}/></g>`;
    this.fluegel = (seite, w) => {                               // Wand, die nach außen klappt: w = 0 steht, 90 liegt
      const a = w * Math.PI / 180, h = 62, z = h * Math.cos(a), d = h / 24 * Math.sin(a), Q = seite ? [[5.4, 5, 0], [5.4, 0, 0], [5.4 + d, 0, z], [5.4 + d, 5, z]] : [[0, 5, 0], [5.4, 5, 0], [5.4, 5 + d, z], [0, 5 + d, z]];
      const p = Q.map(q => P(...q)), o = p[3], ux = [(p[2][0] - p[3][0]) / 100, (p[2][1] - p[3][1]) / 100], uy = [(p[0][0] - p[3][0]) / 100, (p[0][1] - p[3][1]) / 100];
      const M = `matrix(${ux.map(x => x.toFixed(3)).join(" ")} ${uy.map(x => x.toFixed(3)).join(" ")} ${r1(o[0])} ${r1(o[1])})`;
      // Von außen: Tür und Zeichen; kippt die Wand über die Blickrichtung hinaus, sieht man ihre Innenseite mit Dielen
      const innen = (p[1][0] - p[0][0]) * (p[2][1] - p[1][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[1][0]) > 0;
      const bild = !innen ? (seite ? `<path d="M38,100V38H62V100" fill="${WEISS}"/><path d="M38,100V38H62V100M42,48H58V66H42Z" fill="none" stroke="${INK}" stroke-width="1.7"/><circle cx="57" cy="74" r="1.5"/>` : `<path d="M45,30h10M47,30v16l-13,28h32l-13,-28v-16M39,63h22" fill="none" stroke="${INK}" stroke-width="1.7"/>`) : `<path d="M0,25H100M0,50H100M0,75H100" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
      return vieleck(p, seite || innen ? WEISS : "url(#p11l-r)", 5) + `<g transform="${M}">${bild}</g>`;
    };
    const a = P(9.1, 2.6), b = P(4.35, 2.6);
    this.start = { x: a[0], y: a[1], g: 2.9, blick: 225, saat: 4, mund: "laecheln" }; this.k = kette(this.start, 84, [["geh", ...b, 225, { takt: 8 }]]);
  },
  zeige(f) {
    const s = this.s, w = fall(f, 40, 26) * 90, P = this.P, g = 2.9, an = this.k.ende;
    const hoch = 900 * (weg(f, 12, 42) ** 2);
    setze(this.dach, hoch > 850 ? "" : `<g transform="translate(0 ${r1(-hoch)})">${kasten(-0.15, -0.15, 62, 5.7, 5.3, 6, s, "url(#p11l-r)", WEISS, WEISS, 5)}${kasten(2.2, 1.6, 68, 1, 1, 12, s, "url(#p11l-r)", WEISS, WEISS, 5)}</g>`);
    setze(this.w, this.fluegel(0, w) + this.fluegel(1, w) + (f >= 66 && f < 76 ? linie(`M${P(8.4, -0.4).map(r1)}l34,-20M${P(8.7, 1).map(r1)}l44,-4M${P(1, 8.1).map(r1)}l-44,-4M${P(-0.2, 7.8).map(r1)}l-34,-20`, 5) : ""));
    // Liegende Wände gehören unter alles, stehende davor; solange das Haus zu ist, ist innen nichts gezeichnet
    const w0 = this.w.parentNode; if (w > 60) { if (this.w.nextSibling !== this.innen) w0.insertBefore(this.w, this.innen); } else if (this.w.nextSibling !== this.dach) w0.insertBefore(this.w, this.dach);
    [this.innen, this.a, this.tisch].forEach(q => zeig(q, hoch >= 1));
    const wert = anteil(f, an + 12, 24), fertig1 = an + 38;
    // Person im Labor: freut sich über den Besuch, zeigt auf das Gerät, jubelt beim Ergebnis
    const A = P(1.35, 2.5), geraet = P(2.6, 2.3, 48), ruft = { arme: [{}, { winkel: [150, 14], hand: "offen" }], mund: "lachen", augen: "froh" }, zeigt = { arme: [{}, { zu: [A[0] + 30 * g, A[1] - 46 * g], hand: "offen" }], mund: "sprechen", augen: "punkt" };
    let a = spiel(f, { x: A[0], y: A[1], g, blick: 40, mund: "laecheln", saat: 1 }, [[72, 12, ruft], [104, 12, zeigt], [an + 8, 10, { mund: "klein" }]]);
    if (f >= 80 && f < 104) a.arme = [a.arme[0], { winkel: [150, 14 + 16 * Math.sin((f - 80) * .5) * Math.min((f - 80) / 6, 1, (104 - f) / 6)], hand: "offen" }];
    if (f >= fertig1) { const F = MENSCH.freude(f - fertig1, { blick: 40 }), u = MENSCH.weich(anteil(f, fertig1, 10)); Object.assign(a, { kopf: F.kopf, huefte: F.huefte, mund: "lachen", augen: "froh", arme: F.arme.map((q, i) => ({ von: zeigt.arme[i], nach: q, t: u })) }); }
    setze(this.a, MENSCH.zeichne(a));
    let t = kasten(2.3, 0.9, 0, 1.15, 3.2, 24, s, "url(#p11l-r)", WEISS, WEISS, 5);
    t += kolben(...P(2.75, 1.25, 24), 0.7, 0.35) + kasten(2.6, 1.95, 24, 0.35, 1.0, 22, s, "url(#p11l-r)", WEISS, WEISS, 5) + `<g transform="${aufRechts(2.95, 2.95, 46, s)}"><rect x="3" y="3" width="18" height="16" fill="${wert >= 1 ? GRUEN : WEISS}"${st(1.2)}/>${wert >= 1 ? haken(12, 11.5, 12, 2.6) : linie(`M12,17L${r1(12 - 9 * Math.cos(Math.PI * (0.15 + 0.7 * wert)))},${r1(17 - 11 * Math.sin(Math.PI * (0.15 + 0.7 * wert)))}`, 1.8)}</g>` + kolben(...P(2.85, 3.6, 24), 0.85, 0.6, f / 40 % 1 || 0.01);
    setze(this.tisch, t);
    // Eine Person von draußen kommt über die liegende Wand herein und dreht am Regler mit
    const p = spiel(f, this.start, this.k.l), dreht = MENSCH.weich(anteil(f, an, 10)), ab = MENSCH.weich(anteil(f, fertig1 + 2, 10)), dr = MENSCH.weich(anteil(f, fertig1 + 14, 14));
    if (f >= an) { const kn = P(2.95, 2.1, 32), G = [p.x, p.y]; p.lehne = -6 * dreht * (1 - ab); p.arme = [{ von: {}, nach: { zu: [kn[0] + 4 * Math.sin(f * .3), kn[1] + 8], hand: "faust" }, t: dreht * (1 - ab) }, {}];
      if (dr > 0) { p.blick = mische(225, 318, dr); p.mund = "lachen"; p.augen = "froh"; const q0 = fussstand(...G, g, 225), q1 = fussstand(...G, g, 318); p.beine = q0.map((q, i) => { const u = MENSCH.weich(anteil(f, fertig1 + 14 + 5 * i, 9)); return { fuss: [mische(q.fuss[0], q1[i].fuss[0], u), mische(q.fuss[1], q1[i].fuss[1], u) - 7 * Math.sin(Math.PI * u)] }; }); } }
    setze(this.p, MENSCH.zeichne(p));
  }
};

/* ---- 105 Schatz mit Rost -------------------------------------------------- */
const p11Schatz = {
  n: 250,
  baue(svg) {
    this.s = 5.5; this.o = [980, 262];
    svg.innerHTML = blatt0("p11t-r", `<g transform="translate(${this.o[0]} ${this.o[1]})">${kasten(0, 0, -10, 5.2, 5.6, 10, this.s, "url(#p11t-r)", WEISS, WEISS, 5)}<g class="s"></g><g class="i"></g><g class="d"></g><g class="t"></g><g class="v"></g><g class="p"></g><g class="m"></g></g>`);
    for (const k of "idtvpm") this[k] = svg.querySelector("." + k); this.strahl = svg.querySelector(".s");
  },
  zeige(f) {
    const s = this.s, A = 1.6, B = 2.5, h = 19, R0 = 1.75, L0 = .4, auf = bahn(f, 0, [20, 8, .05], [34, 38, 1]), w = -112 * auf, K = q => ipw(R0 + q[0], L0 + q[1], q[2], s), R = "url(#p11t-r)";
    // Eine Fläche wird nur gezeichnet, wenn sie zum Betrachter zeigt
    const vor = p => p.reduce((a, q, i) => { const n = p[(i + 1) % p.length]; return a + q[0] * n[1] - n[0] * q[1]; }, 0) < 0;
    // Deckel: gewölbter Querschnitt [r, z], Scharnier hinten oben
    const Q = [[0, h], [0, h + 5], [.35, h + 10], [A - .35, h + 10], [A, h + 5], [A, h]].map(p => kipp(p[0], p[1], 0, h, w)), band = [.35, B - .6];
    let d = "";
    for (let i = 0; i < 6; i++) { const a = Q[i], b = Q[(i + 1) % 6], F = l => [K([a[0], l[0], a[1]]), K([b[0], l[0], b[1]]), K([b[0], l[1], b[1]]), K([a[0], l[1], a[1]])], p = F([B, 0]); if (!vor(p)) continue; d += vieleck(p, i === 5 ? R : WEISS, 5); if (i < 5) for (const l of band) d += vieleck(F([l + .26, l]), WEISS, 3.5); else { const m = (u, l) => K([mische(a[0], b[0], u), l, mische(a[1], b[1], u)]); d += vieleck([m(.1, B - .15), m(.9, B - .15), m(.9, .15), m(.1, .15)], WEISS, 3.5); } }
    d += vieleck(Q.map(q => K([q[0], B, q[1]])), R, 5);
    // Truhe: innen Boden und Rückwände, vorn zwei Seiten mit Bändern, Schloss und Rost
    setze(this.i, auf > .001 ? vieleck([K([0, 0, h]), K([A, 0, h]), K([A, B, h]), K([0, B, h])], INK, 5) + vieleck([K([0, 0, h]), K([0, B, h]), K([0, B, 5]), K([0, 0, 5])], WEISS, 3.5) : "");
    setze(this.d, d);
    setze(this.v, vieleck([K([0, B, 0]), K([A, B, 0]), K([A, B, h]), K([0, B, h])], R, 5) + vieleck([K([A, B, 0]), K([A, 0, 0]), K([A, 0, h]), K([A, B, h])], WEISS, 5) + band.map(l => vieleck([K([A, l + .26, 0]), K([A, l, 0]), K([A, l, h]), K([A, l + .26, h])], WEISS, 3.5)).join("") +
      `<g transform="${aufRechts(R0 + A, L0 + B / 2 + .2, h - 2, s)}"><rect width="9" height="10" fill="${WEISS}"${st(.8)}/><circle cx="4.5" cy="4" r="1.4"/><path d="M4.5,4v4" stroke="${INK}" stroke-width="1.1"/></g><g transform="${aufRechts(R0 + A, L0 + B, h, s)}"><path d="M20,19l2,-4l3,1.5l2,2.5zM38,5l3,-2l3,3l-2,3l-4,-1z" fill="${PAPIER}"${st(.64)}/></g>`);
    // Strahlen hinter dem Deckel, solange noch ein Schatz erwartet wird
    const st1 = weg(f, 48, 14) * (1 - weg(f, 118, 10)), C = K([A / 2, B / 2, h]); let q = "";
    if (st1 > .02) for (let i = 0; i < 13; i++) { const a = Math.PI * (1.06 + .88 * i / 12), r0 = 330, l = (i % 2 ? 70 : 120) * st1; q += `M${r1(C[0] + r0 * Math.cos(a))},${r1(C[1] + r0 * .92 * Math.sin(a))}l${r1(l * Math.cos(a))},${r1(l * Math.sin(a))}`; }
    setze(this.strahl, linie(q || "M0,0", 5));
    // Die Tabelle steigt aufrecht in der Ebene der Truhe: Einheiten des Raums, Strich durch s geteilt
    const u = weg(f, 66, 44), Hh = 40, Lh = 52, ruck = f >= 128 && f < 136 ? .5 * Math.sin(f * 2.5) : 0, z = mische(8, h + Hh + 5, u) + (u >= 1 ? .5 * Math.sin((f - 110) * .1) * (1 - anteil(f, 200, 16)) : 0), los = f >= 136, N = v => r1(v / s * 10) / 10;
    let t = "";
    if (f >= 60) {
      const e = [[Lh, Hh], [Lh - 17, Hh], [Lh - 13, Hh - 6], [Lh - 6, Hh - 8], [Lh - 4, Hh - 15], [Lh, Hh - 16]], form = [[0, 4], [4, 3], [6, 0], [28, 0], [30, 3.4], [33, 0], [Lh, 0], e[5], e[4], e[3], e[2], e[1], [20, Hh], [18, Hh - 3], [15, Hh], [0, Hh]];
      let git = ""; for (let i = 1; i < 5; i++) git += `M${r1(i * Lh / 5)},0V${Hh}`; for (let j = 1; j < 6; j++) git += `M0,${r1(j * Hh / 6)}H${Lh}`;
      let pkt = ""; for (let k = 0; k < 25; k++) if (![7, 12, 19].includes(k)) pkt += `M${r1((k % 5) * Lh / 5 + 2)},${r1((1.5 + Math.floor(k / 5)) * Hh / 6)}h${r1(3 + 3 * zufall(k))}`;
      const inh = `<rect width="${Lh}" height="${r1(Hh / 6)}" fill="${PAPIER}"/>` + linie(git, N(3.5)) + linie(pkt, N(5)), netz = (x, y, g, sx, sy) => { let o = ""; const W3 = [0, .52, 1.04, 1.57]; W3.forEach(a => o += `M${x},${y}L${r1(x + sx * g * Math.cos(a))},${r1(y + sy * g * Math.sin(a))}`); for (const k of [.4, .75]) W3.slice(1).forEach((a, i) => { const b = W3[i]; o += `M${r1(x + sx * g * k * Math.cos(b))},${r1(y + sy * g * k * Math.sin(b))}L${r1(x + sx * g * k * Math.cos(a))},${r1(y + sy * g * k * Math.sin(a))}`; }); return linie(o, N(3.5)); };
      const M = aufRechts(R0 + A * .5, L0 + B - .17 + ruck / 24, z, s);
      const blatt = `<clipPath id="p11t-a"><polygon points="${ecken(form)}"/></clipPath><clipPath id="p11t-b"><polygon points="${ecken(e)}"/></clipPath>` + vieleck(form, WEISS, N(5)) + `<g clip-path="url(#p11t-a)">${inh}</g>` + netz(0, Hh, 15, 1, -1) + netz(Lh, 0, 11, -1, 1) + vieleck([[20, 15], [24, 12], [28, 14.5], [26.5, 20], [21.5, 20]], PAPIER, N(3.5));
      const eckstueck = vieleck(e, WEISS, N(5)) + `<g clip-path="url(#p11t-b)">${inh}</g>`;
      // Im Kasten unten beschnitten: nur was über dem vorderen Rand liegt, ist zu sehen
      const rand = [K([0, B, h]), K([A, B, h]), K([A, 0, h])];
      t = `<defs><clipPath id="p11t-k"><polygon points="${ecken([[rand[0][0], -900], rand[0], rand[1], rand[2], [rand[2][0], -900]])}"/></clipPath></defs><g clip-path="url(#p11t-k)"><g transform="${M}">${blatt}${los ? "" : eckstueck}</g></g>`;
      // Die Ecke fällt vor die Truhe auf die Platte
      if (los) { const v = fall(f, 136, 22), x = anteil(f, 136, 22), M2 = aufRechts(R0 + A * .5 + 1.9 * x, L0 + B - .17, mische(z, Hh - 1.5, v), s); this.eck = `<g transform="${M2}"><g transform="rotate(${r1(-44 * x)} ${Lh - 8} ${Hh - 8})">${eckstueck}</g></g>`; }
    }
    setze(this.t, t);
    let o = los && f >= 60 ? this.eck : "";
    if (f >= 76 && f < 220) { const y = f - 76, mx = C[0] + 90 + y * 5.5 + 36 * Math.sin(y * .16), my = C[1] - 190 - y * 3.9 + 34 * Math.sin(y * .27), fl = 12 + 16 * Math.abs(Math.sin(y * .8)); o += `<g transform="translate(${r1(mx)} ${r1(my)}) rotate(20)">${vieleck([[0, 0], [-fl, -30], [-fl - 8, 8]], WEISS, 3.5)}${vieleck([[0, 0], [fl, -30], [fl + 8, 8]], WEISS, 3.5)}${linie("M0,-12V16M0,-12l-6,-12M0,-12l6,-12", 3.5)}</g>`; }
    if (f >= 157 && f < 190) { const c = ipw(R0 + A * .5 + 1.9, L0 + .5, 0, s); for (let i = 0; i < 8; i++) { const y = anteil(f, 157 + i, 22), a = PI2 * i / 8; if (y > 0 && y < 1) o += `<circle cx="${r1(c[0] + Math.cos(a) * (50 + 90 * y))}" cy="${r1(c[1] - 20 - Math.abs(Math.sin(a)) * 80 * y)}" r="${r1(16 * (1 - y) + 4)}" fill="${WEISS}"${st(3.5)}/>`; } }
    setze(this.m, o);
    // Die Person am linken Ende: hofft, jubelt mit Armen und Kopf, stutzt, hustet, lässt die Schultern hängen
    const X = ipw(2.8, 4.7, 0, s), g = 4.6, B0 = 52, F = MENSCH.freude(f - 50, { blick: B0 }), staunt = { winkel: [38, 118], hand: "offen" }, faust = { zu: [X[0] + 13 * g, X[1] - 69 * g], hand: "faust", lage: "vorn" };
    const uF = MENSCH.weich(anteil(f, 50, 10)), uS = MENSCH.weich(anteil(f, 120, 12)), uH = MENSCH.weich(anteil(f, 160, 10)), uE = MENSCH.weich(anteil(f, 194, 14)), hust = f >= 168 && f < 194 ? Math.max(0, Math.sin((f - 168) * .72)) : 0;
    const arm1 = i => uE > 0 ? { von: i ? faust : { winkel: [10, 16] }, nach: { winkel: [4, 8] }, t: uE } : uH > 0 ? { von: staunt, nach: i ? faust : { winkel: [10, 16] }, t: uH } : uS > 0 ? { von: F.arme[i], nach: staunt, t: uS } : uF > 0 ? { von: {}, nach: F.arme[i], t: uF } : {};
    setze(this.p, MENSCH.zeichne({ x: X[0], y: X[1], g, blick: B0, arme: [arm1(0), arm1(1)], beine: fussstand(X[0], X[1], g, B0), huefte: f < 120 ? F.huefte.map(v => v * uF) : [0, 0], lehne: 10 * hust + 5 * uE, kruemme: 8 * hust + 9 * uE, kopf: f < 120 ? Object.fromEntries(Object.entries(F.kopf || {}).map(([k, v]) => [k, typeof v === "number" ? v * uF : v])) : { neig: 9 * uE + 6 * hust },
      mund: f < 48 ? "laecheln" : f < 122 ? "lachen" : f < 164 ? "staunen" : f < 196 ? (hust > .3 ? "o" : "gepresst") : "runter", augen: f >= 54 && f < 122 ? "froh" : f >= 122 && f < 164 ? "gross" : f >= 164 && f < 196 ? "kneifen" : f >= 200 ? "halb" : "punkt", brauen: f >= 122 && f < 164 ? "hoch" : f >= 196 ? "sorge" : undefined, lid: f < 54 || f > 204 ? MENSCH.lid(f, 2) : 0 }));
  }
};

/* ---- 106 Dosen ohne Etikett ----------------------------------------------- */
/* Dinge aus der Dose, Fuß bei (0, 0), rund 170 hoch */
const FISCH = linie("M0,0V-34", 5) + vieleck([[0, -34], [34, -70], [34, -118], [0, -160], [-34, -118], [-34, -70]], WEISS, 5) + vieleck([[0, -36], [-30, -6], [30, -6]], WEISS, 5) + `<circle cx="12" cy="-126" r="6"/>` + linie("M-34,-104Q0,-84 34,-104M-14,-76l14,10l14,-10M-14,-60l14,10l14,-10", 3.5);
const INHALT = {
  graete: linie("M0,-10V-118M-34,-46L0,-34L34,-46M-40,-72L0,-60L40,-72M-34,-98L0,-86L34,-98", 6) + vieleck([[0, -168], [30, -128], [16, -112], [-16, -112], [-30, -128]], WEISS, 5) + linie("M-14,-140l12,12M-2,-140l-12,12", 3.5) + vieleck([[0, -16], [-26, 6], [26, 6]], WEISS, 5),
  socke: vieleck([[-34, -168], [22, -168], [22, -76], [62, -44], [52, -6], [6, -12], [-34, -56]], WEISS, 5) + linie("M-34,-146H22M-34,-128H22M36,-64L28,-10", 3.5) + vieleck([[-20, -100], [2, -104], [6, -82], [-16, -78]], "url(#p11d-r)", 3.5),
  dose: eck(-48, -122, 96, 122, WEISS, 5) + eck(-54, -132, 108, 14, WEISS, 5) + eck(-54, -10, 108, 14, WEISS, 5) + linie("M-48,-88H48M-48,-62H48M-48,-36H48", 3.5) + zeichen("?", 0, -146, 74),
  fisch: FISCH
};
const p11Dosen = {
  n: 270,
  baue(svg) {
    svg.innerHTML = blatt0("p11d-r", `${boden(40, 1880, 866, 90)}<g class="u"></g><g class="p"></g>${eck(120, 640, 1680, 38, WEISS, 5)}${eck(160, 678, 1600, 196, WEISS, 5)}<rect x="163" y="681" width="1594" height="20" fill="url(#p11d-r)"/>${linie("M560,680V874M960,680V874M1360,680V874", 3.5)}<g class="i"></g><g class="d"></g>`);
    for (const k of "upid") this[k] = svg.querySelector("." + k);
    // Vier Halte: hingehen, Deckel heben, staunen
    this.X = [480, 850, 1220, 1590]; const O = this.X.map(x => x - 222), g = this.g = 5.8; this.auf = []; this.start = { x: O[0], y: 852, g, blick: 90, mund: "laecheln", saat: 3 };
    let f = 0; this.weg = []; O.forEach((x, k) => { if (k) { const d = MENSCH.gang(0, { von: [O[k - 1], 852], bis: [x, 852], g, ab: 0, blick: 90, takt: 8, schritt: 21 }).dauer; this.weg.push([f, "geh", x, { takt: 8, schritt: 21 }]); f += d + 1; } this.auf.push(f + (k ? 8 : 16)); f += (k ? 8 : 16) + (k === 3 ? 40 : 30); });
  },
  zeige(f) {
    const { X, auf: AB, g } = this, art = ["graete", "socke", "dose", "fisch"], B = 154, Y = 640, HO = 214; let i1 = "", d = "", unten = "";
    const winkel = k => 96 * (f < AB[k] ? 0 : f < AB[k] + 7 ? .32 * MENSCH.weich(anteil(f, AB[k], 7)) : mische(.32, 1, 1 - (1 - anteil(f, AB[k] + 7, 6)) ** 2)), a = Y - HO;
    X.forEach((x, k) => {
      const w = winkel(k), raus = feder(f, AB[k] + 8, 12);
      if (w > 0) i1 += `<g transform="translate(${x} ${r1(a + 176 - 176 * raus)})">${INHALT[art[k]]}</g>`;
      d += `<g transform="translate(${x} 0)">` + eck(-B / 2, a, B, HO, WEISS, 5) + `<rect x="${B / 2 - 44}" y="${a + 3}" width="40" height="${HO - 6}" fill="url(#p11d-r)"/>` + linie([.16, .24, .76, .84].map(q => `M${-B / 2},${r1(a + HO * q)}H${B / 2}`).join(""), 3.5) + eck(-B / 2 - 8, a - 6, B + 16, 18, WEISS, 5) + eck(-B / 2 - 8, Y - 18, B + 16, 18, WEISS, 5);
      if (k === 3) d += eck(-B / 2, a + 58, B, 100, WEISS, 5) + `<g transform="translate(-34 ${a + 150}) scale(.46)">${INHALT.fisch.replace(/stroke-width="([\d.]+)"/g, 'stroke-width="7.6"')}</g>` + eck(8, a + 84, 48, 48, GRUEN, 5) + haken(29, a + 111, 36, 8);
      const deckel = `<g transform="translate(${B / 2 + 4} ${a - 8}) rotate(${r1(w)})">${eck(-B - 8, -11, B + 8, 11, WEISS, 5)}${linie(`M${-B + 26},-11l10,-15h34`, 5)}</g>`, lose = f >= AB[k] - 10 && w < 40;
      if (lose) unten += `<g transform="translate(${x} 0)">${deckel}</g>`; d += (lose ? "" : deckel) + "</g>";
      if (f >= AB[k] + 9 && f < AB[k] + 16) d += linie(`M${x - 100},${a - 60}l-34,-26M${x - 66},${a - 100}l-18,-38`, 5);
    });
    setze(this.u, unten); setze(this.i, i1); setze(this.d, d);
    // Die Hand fasst den Deckel am Rand, hebt ihn an und gibt ihm Schwung
    const p = spiel(f, this.start, this.weg), k = AB.findIndex((t, j) => f < (AB[j + 1] ?? 1e9) - 34 || j === 3), t = AB[k], w = Math.min(winkel(k), 31) * Math.PI / 180, x = X[k] + B / 2 + 4, rand = [x - (B + 2) * Math.cos(w), a - 14 - (B + 2) * Math.sin(w)];
    const hin = MENSCH.weich(anteil(f, t - 9, 8)), her = MENSCH.weich(anteil(f, t + 8, 10)), nach = MENSCH.weich(anteil(f, t + 26, 8)), gross = f >= t + 9;
    if (f >= t - 9 && (k === 3 || f < t + 30)) {
      const reakt = [{ winkel: [-14, 34] }, { winkel: [30, 110], hand: "offen" }], fern = k === 3 ? { winkel: [24, 118], hand: "offen" } : reakt[1], nah = k === 3 ? { winkel: [34, 104], hand: "offen" } : reakt[0];
      const greift = { zu: rand, hand: "faust" }, zur = k === 3 ? 0 : nach;
      p.arme = [her > 0 ? { von: {}, nach: nah, t: her * (1 - zur) } : {}, her > 0 ? (zur > 0 ? { von: fern, nach: {}, t: zur } : { von: greift, nach: fern, t: her }) : { von: {}, nach: greift, t: hin }];
      p.lehne = 5 * hin * (1 - her) - 4 * her * (1 - zur) + (k === 3 ? 1.5 * Math.sin((f - t) * .2) * her * (1 - anteil(f, t + 36, 14)) : 0);
      if (gross && zur < .5) Object.assign(p, k === 3 ? { mund: "lachen", augen: "froh" } : k === 2 ? { mund: "schief", brauen: "skeptisch" } : { mund: "staunen", augen: "gross", brauen: "hoch", lid: 0 });
    }
    setze(this.p, MENSCH.zeichne(p));
  }
};

/* ---- 107 Experiment als Kochsendung ---------------------------------------- */
const ZUTAT = [
  vieleck([[-40, 0], [-46, -78], [-30, -104], [30, -104], [46, -78], [40, 0]], WEISS, 5) + linie("M-30,-104L-24,-84H24L30,-104M-22,-46H22M-14,-30H14", 3.5),
  vieleck([[-24, 0], [-24, -72], [-10, -92], [-10, -118], [10, -118], [10, -92], [24, -72], [24, 0]], WEISS, 5) + eck(-24, -56, 48, 34, "url(#p11k-r)", 3.5) + eck(-12, -128, 24, 12, INK, 0),
  vieleck([[0, 4], [-24, -70], [-14, -84], [14, -84], [24, -70]], WEISS, 5) + linie("M0,-84L-18,-116M0,-84V-122M0,-84L18,-116M-20,-58h20M14,-40h-14", 3.5)
];
const KUCHEN = eck(-84, -52, 168, 52, WEISS, 5) + eck(-60, -100, 120, 48, WEISS, 5) + eck(-36, -142, 72, 42, WEISS, 5) + linie("M-84,-36l14,14l14,-14l14,14l14,-14l14,14l14,-14l14,14l14,-14l14,14l14,-14l14,14l14,-14M-60,-84l15,12l15,-12l15,12l15,-12l15,12l15,-12l15,12l15,-12M0,-142v-26", 3.5) + vieleck([[0, -198], [9, -178], [0, -168], [-9, -178]], WEISS, 3.5);
const STIEFEL = vieleck([[-52, -178], [24, -178], [24, -74], [86, -46], [86, -16], [-52, -16]], WEISS, 5) + eck(-58, -16, 150, 16, INK, 0) + linie("M-52,-156H24M-4,-126h28M-4,-104h28M-4,-82h30M-52,-60l22,0l0,44", 3.5);
const p11Koch = {
  n: 280,
  baue(svg) {
    const duenn = (t, k) => t.replace(/stroke-width="([\d.]+)"/g, `stroke-width="${r1(3.5 / k)}"`);
    svg.innerHTML = blatt0("p11k-r", `${boden(30, 1890, 866, 90)}<g class="l"></g><g transform="translate(90 170)">${eck(0, 0, 420, 176, WEISS, 5)}${ZUTAT.map((z, i) => `<g transform="translate(${50 + i * 72} 132) scale(.64)">${duenn(z, .64)}</g>`).join("")}${linie("M234,92h40m-15,-15l15,15l-15,15", 5)}<g transform="translate(346 138) scale(.6)">${duenn(KUCHEN, .6)}</g>${eck(182, -13, 56, 24, WEISS, 5)}</g>
      <g class="p"></g>${eck(80, 660, 1760, 38, WEISS, 5)}${eck(120, 698, 1680, 176, WEISS, 5)}<rect x="123" y="701" width="1674" height="20" fill="url(#p11k-r)"/>${linie("M540,700V874M960,700V874M1380,700V874", 3.5)}<g class="z"></g><g class="t"></g><g class="e"></g><g class="h"></g><g class="k"></g>`);
    for (const k of "lpztehk") this[k] = svg.querySelector("." + k);
    this.l.innerHTML = [860, 1330].map((x, i) => linie(`M${x},0V60`, 5) + `<g transform="translate(${x} 74) rotate(${i ? 24 : -24})">${vieleck([[-34, -24], [34, -24], [46, 44], [-46, 44]], WEISS, 5)}${eck(-54, 44, 108, 14, WEISS, 5)}</g>`).join("");
  },
  zeige(f) {
    const zw = f >= 122, t = zw ? f - 122 : f, Y = 660, TX = 1170, X0 = [800, 886, 966], AB = [28, 42, 56], KX = 640, g = 6;
    // Klappe: erster und zweiter Versuch
    const kx = 1 - weg(t, 0, 10) + weg(t, 20, 10), kl = 24 * (1 - (t < 11 ? 0 : weg(t, 11, 3)));
    setze(this.k, kx > .99 ? "" : `<g transform="translate(${r1(1560 + 620 * kx)} 150)">${eck(0, 0, 290, 200, WEISS, 5)}<g transform="rotate(${r1(-kl)} 0 0)">${eck(0, -44, 290, 44, WEISS, 5)}${[0, 1, 2, 3].map(i => `<polygon points="${ecken([[14 + i * 72, 0], [50 + i * 72, 0], [74 + i * 72, -44], [38 + i * 72, -44]])}"/>`).join("")}</g>${linie(zw ? "M118,50V150M172,50V150" : "M145,50V150", 14)}</g>`);
    // Kochende Person: greift jede Zutat, schwingt sie hoch und lässt sie über dem Topf los
    const i = AB.findIndex(a => t < a + 14), W1 = MENSCH.weich, M = (a, b, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u)], ruhe = [KX + 128, Y - 58], griff = k => [X0[k], Y - 66], hoch = [980, 430];
    let hand = null, vorlehnen = 0, flug = [];
    if (i >= 0 && t >= AB[0] - 8) { const a = AB[i], von = i ? hoch : ruhe, u = W1(anteil(t, a - (i ? 4 : 8), i ? 7 : 8)), v = W1(anteil(t, a + 3, 7)); hand = v > 0 ? M(griff(i), hoch, v) : M(von, griff(i), u); vorlehnen = i ? 1 : u; }
    else if (i < 0) { const u = W1(anteil(t, AB[2] + 14, 12)); if (u < 1) hand = M(hoch, ruhe, u); vorlehnen = 1 - u; }
    let z = "", inHand = ""; ZUTAT.forEach((q, k) => {
      const a = AB[k], u = anteil(t, a + 9, 11);
      if (t < a + 3 && zw && t < 11) return;
      if (t < a + 3) z += `<g transform="translate(${X0[k]} ${Y})">${q}</g>`;
      else if (u <= 0) inHand += `<g transform="translate(${r1(hand[0])} ${r1(hand[1] + 66)})">${q}</g>`;
      else if (u < 1) z += `<g transform="translate(${r1(mische(hoch[0], TX, u))} ${r1(mische(hoch[1] + 66, Y - 40, u * u) - 190 * u * (1 - u))}) rotate(${r1(130 * u)} 0 -55)">${q}</g>`;
      
    });
    if (zw && f > 226) z = "";
    // Ergebnis springt aus dem Topf auf seinen Teller
    const PX = [1440, 1690], raus = 96, heraus = (ab, x, svg) => { const u = anteil(f, ab, 18); return u > 0 ? `<g transform="translate(${r1(mische(TX, x, u))} ${r1(mische(Y - 100, Y - 14, u) - 4 * 210 * u * (1 - u))}) scale(${(Math.min(.6 + u, 1)).toFixed(3)})">${svg}</g>` : ""; };
    let e = PX.map(x => eck(x - 112, Y - 12, 224, 12, WEISS, 5)).join(""); const eins = heraus(raus, PX[0], KUCHEN), zwei = heraus(122 + raus, PX[1], STIEFEL), a1 = anteil(f, raus, 18), a2 = anteil(f, 122 + raus, 18);
    setze(this.z, z + (a1 < .4 ? eins : "") + (a2 < .4 ? zwei : "")); e += (a1 >= .4 ? eins : "") + (a2 >= .4 ? zwei : "");
    const un = plopp(f, 244, 9); if (un > .01) e += `<g transform="translate(1566 ${Y - 262}) scale(${un.toFixed(3)})">${linie("M-32,-12h64M-32,14h64M20,-40l-40,80", 9)}</g>`;
    setze(this.e, e);
    // Topf: Blasen und Dampf, dann ein Ruck beim Auswurf
    const kocht = t >= 80 && t < raus, r = kocht ? 3.5 * Math.sin(f * 2.1) : 0; let p = "";
    if (kocht) for (let k = 0; k < 5; k++) { const u = (f / 14 + k * .37) % 1; p += `<circle cx="${r1(TX - 80 + k * 40)}" cy="${r1(Y - 140 - 26 * u)}" r="${r1(9 + 9 * u)}" fill="${WEISS}"${st(3.5)}/>`; }
    p += `<g transform="translate(${r1(TX + r)} ${Y})">${linie("M-120,-108h-32v34h32M120,-108h32v34h-32", 5)}${eck(-120, -140, 240, 140, INK, 5)}${linie("M96,-112V-22M78,-112V-52", 5, ' stroke-linecap="round"').replace(INK, WEISS)}${eck(-130, -148, 260, 16, WEISS, 5)}</g>`;
    if (kocht) p += [0, 1, 2].map(k => { const u = (f / 16 + k / 3) % 1; return linie(`M${TX - 70 + k * 70},${r1(Y - 205 - 70 * u)}q14,-16 0,-32t0,-32`, 5, ' stroke-linecap="round"'); }).join("");
    if (t >= raus && t < raus + 9) p += funken(TX, Y - 150, 150 + 6 * (t - raus), 196 + 9 * (t - raus), -.42, -.08, 6, 5);
    setze(this.t, p);
    const froh = f >= raus + 4 && f < 130, stutzt = zw && t >= raus + 4, uR = f < 140 ? W1(anteil(f, raus + 2, 10)) * (1 - W1(anteil(f, 122, 12))) : W1(anteil(t, raus + 2, 10)), uZ = zw ? W1(anteil(f, 242, 12)) : 0, ablage = [{ zu: [KX - 100, Y - 26], hand: "locker" }, { zu: ruhe, hand: "locker" }], frei = { winkel: [36, 104], hand: "offen" }, wund = { winkel: [30, 128], hand: "offen" };
    const reagiert = k => uZ > 0 ? { von: wund, nach: frei, t: uZ } : uR > 0 ? { von: ablage[k], nach: f > 140 ? wund : frei, t: uR } : null;
    const k0 = { x: KX, y: 862, g, wer: "kochmuetze", huefte: [6 * vorlehnen, 0], lehne: 7 * vorlehnen, seh: t < 24 ? [.2, 0] : i >= 0 ? [.7, .2] : stutzt || froh ? [.9, 0] : [.8, .2], lid: MENSCH.lid(f, 2), arme: [reagiert(0) || ablage[0], hand ? { zu: hand, hand: "faust", haelt: !!inHand } : reagiert(1) || ablage[1]], ding: inHand, kopf: { neig: froh ? 3 * Math.sin((f - 90) * .3) * uR : stutzt ? 7 * uZ : 0 } };
    Object.assign(k0, froh && uR > .3 ? { mund: "lachen", augen: "froh" } : stutzt ? (uZ > .4 ? { mund: "schief", brauen: "skeptisch" } : { mund: "staunen", augen: "gross", brauen: "hoch", lid: 0 }) : { mund: "laecheln" });
    setze(this.p, hand ? "" : MENSCH.zeichne(k0)); setze(this.h, "");
    if (hand) { const q = MENSCH.stelle(k0); setze(this.p, `<g clip-path="none">${q.svg}</g>`); }
  }
};

/* ---- 140 Dasselbe Notenblatt ------------------------------------------------ */
const p11Noten = {
  n: 236,
  baue(svg) {
    this.X = [80, 690, 1300]; this.B = 540;
    svg.innerHTML = blatt0("p11n-r", `<defs><clipPath id="p11n-c"><rect x="0" y="330" width="${this.B}" height="534"/></clipPath></defs>` + this.X.map(x => `<g transform="translate(${x} 0)">${eck(0, 330, this.B, 534, WEISS, 5)}<g clip-path="url(#p11n-c)"><g class="p"></g><rect x="-10" y="744" width="560" height="22" fill="${WEISS}"${st(5)}/><rect x="-10" y="766" width="560" height="110" fill="url(#p11n-r)"${st(5)}/><g class="k"></g><g class="a"></g></g><g class="b"></g>${eck(0, 330, this.B, 534, "none", 5)}</g>`).join("") + `<g class="n"></g>`);
    const alle = k => [...svg.querySelectorAll("." + k)];
    this.p = alle("p"); this.k = alle("k"); this.a = alle("a"); this.b = alle("b"); this.n1 = svg.querySelector(".n");
  },
  zeige(f) {
    const AB = 74, eins = f >= 116, O = weg(f, 108, 26) , wer = ["lockenmaehne", "runde-brille", ""], Y0 = 70, D = 34;
    // Melodie: zwölf Noten, je Labor vier; in der Mitte des Films laufen alle nach demselben Blatt
    const MEL = [4, 3, 1, 2], TAKT = 24;
    const jetzt = eins ? Math.floor((f - 116) / 9) : -1;
    // Notenlinien: erst drei wirre Knäuel, dann eine Zeile über alle drei Labore
    let n = "";
    const lin = (k, j, u) => {
      const x = this.X[k] + 20 + u * 500, xz = 80 + (k + u) * 1680 / 3, gerade = Y0 + 20 + j * D, amp = [26, 30, 15][k], q = [9, 5, 17][k];
      const wirr = Y0 + 40 + j * [22, 32, 30][k] + amp * Math.sin(u * q + j * [0.4, 1.9, 0.9][k] + f * [0.13, 0.07, 0.19][k]) + [30, -34, 10][k] * (u - 0.5) * 2;
      return [mische(x, xz, O), mische(wirr, gerade, O)];
    };
    for (let k = 0; k < 3; k++) for (let j = 0; j < 5; j++) { const p = []; for (let i = 0; i <= 26; i++) p.push(lin(k, j, i / 26)); n += linie("M" + ecken(p).replace(/ /g, "L"), 3.5); }
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) {
      const u = (i + 0.5) / 4, stufe = mische([[0, 4, 1, 3], [3, 0, 2, 4], [2, 4, 0, 1]][k][i], MEL[i], O), a = lin(k, Math.floor(stufe), u), b = lin(k, Math.min(Math.floor(stufe) + 1, 4), u), t = stufe - Math.floor(stufe);
      const an = eins ? jetzt % 12 === k * 4 + i : false, h = eins ? (an ? 22 * Math.sin(Math.PI * ((f - 116) % 9) / 9) : 0) : 16 * Math.abs(Math.sin(f * [0.31, 0.17, 0.43][k] + i)) * (1 - O);
      const w = (1 - O) * (50 * Math.sin(i * 3 + k * 2 + f * [0.09, 0.05, 0.12][k]));
      n += `<g transform="translate(${r1(mische(a[0], b[0], t))} ${r1(mische(a[1], b[1], t) - h)}) rotate(${r1(w)})">${note(0.86, i % 2 === 1, stufe >= 2 || O < 0.5)}</g>`;
    }
    if (O > 0.98) n += linie(`M80,${Y0 + 20}v${4 * D}M1760,${Y0 + 20}v${4 * D}M1746,${Y0 + 20}v${4 * D}`, 6) + eck(1786, Y0 + 58, 60, 60, GRUEN, 6) + haken(1812, Y0 + 92, 44, 9);
    setze(this.n1, n);
    for (let k = 0; k < 3; k++) {
      // Jede Person schlägt mit einem Stab an die Kolben: erst im eigenen Takt, nach dem Blatt alle zugleich
      const T = eins ? 18 : [13, 31, 22][k], ph = eins ? f - 116 : f + k * 7, nr = Math.floor(ph / T), s = ph % T, F = eins ? 1 : [1, 2, 1][k], ziel = j => (((nr + j) * F) % 3 + 3) % 3, px = 180, py = 884, g = 4.5, Kx = [330, 410, 488], voll = [0.3, 0.6, 0.9];
      const liest = MENSCH.weich(anteil(f, 82 + k * 3, 10)) * (1 - MENSCH.weich(anteil(f, 106, 10))), still = MENSCH.weich(anteil(f, 222, 10));
      // Stabspitze: trifft bei s = 0 den Kolbenhals, hebt sich im Bogen und zielt auf den nächsten
      const uS = s / T, spitze = [mische(Kx[ziel(0)], Kx[ziel(1)], MENSCH.weich(uS)) - 14, 684 - 62 * Math.sin(Math.PI * uS) ** .8], ruht = Math.max(liest, still), sp = [mische(spitze[0], 316, ruht), mische(spitze[1], 640, ruht)], hd = [sp[0] - 78, sp[1] - 24 + 20 * ruht], takt = eins ? Math.cos(ph / 18 * PI2) : Math.cos(ph / T * PI2), trifft = s < 6 && ruht < .1 ? ziel(0) : -1;
      setze(this.p[k], MENSCH.zeichne({ x: px, y: py, g, wer: wer[k], blick: 0, arme: [{ zu: [px - 86, 752], hand: "locker" }, { zu: hd, hand: "faust", haelt: true, lage: "vorn" }], ding: linie(`M${r1(hd[0] - 12)},${r1(hd[1] - 4)}L${r1(sp[0])},${r1(sp[1])}`, 9, ' stroke-linecap="round"') + linie(`M${r1(hd[0] - 11)},${r1(hd[1] - 3.7)}L${r1(sp[0] - 1)},${r1(sp[1] - .3)}`, 1).replace(INK, WEISS), huefte: [1.2 * takt * (1 - ruht), 0], kopf: { neig: 3 * takt * (1 - ruht) }, seh: liest > .3 ? [.8, -.7] : [.7, .3], mund: eins ? "froh" : liest > .3 ? "klein" : ["laecheln", "schief", "laecheln"][k], augen: eins && f > 200 ? "froh" : "punkt", brauen: liest > .3 ? "hoch" : undefined, lid: MENSCH.lid(f, k + 1) }));
      let q = "";
      Kx.forEach((x, j) => { const an = j === trifft; q += `<g transform="rotate(${an ? r1(4 * Math.sin(s * 2)) : 0} ${x} 742)">${kolben(x, 742, 0.92, voll[(j + (eins ? 0 : k)) % 3])}</g>`; if (an) q += linie(`M${x + 18},${652}l10,-20M${x + 32},${664}l20,-10`, 5); });
      setze(this.a[k], q); setze(this.k[k], "");
      // Dasselbe Blatt für alle drei
      const fa = fall(f, AB + k * 5, 18), weg0 = 0, y = mische(-260, 372, fa) - 700 * weg0;
      let b = "";
      if (f >= AB && weg0 < 1) { let d = ""; for (let j = 0; j < 5; j++) d += `M20,${40 + j * 17}h190`; b = `<g transform="translate(296 ${r1(y)}) rotate(${r1(4 * Math.sin((1 - fa) * 6))} 115 0)">${eck(0, 0, 230, 180, WEISS, 5)}${linie(d, 3.5)}${MEL.map((v, j) => `<g transform="translate(${46 + j * 46} ${40 + v * 17})">${note(0.42, j % 2 === 1, v >= 2, 5)}</g>`).join("")}${linie("M20,152h150", 5)}</g>`; }
      setze(this.b[k], b);
    }
  }
};

/* ---- 143 Ausbruch aus dem Tresor -------------------------------------------- */
const p11Ausbruch = {
  n: 262,
  baue(svg) {
    svg.innerHTML = blatt0("p11a-r", `<g transform="translate(40 8) scale(.85)"><g transform="translate(800 446)">${kasten(-1, -5, -58, 4, 7.6, 12, 6, "url(#p11a-r)", WEISS, WEISS, 6)}${kasten(-0.35, -0.5, -46, 2.0, 2.2, 46, 6, "url(#p11a-r)", WEISS, WEISS, 6)}</g><g class="t"></g><g class="s"></g><g class="b"></g><g class="h"></g></g>`);
    for (const k of "tbsh") this[k] = svg.querySelector("." + k);
    this.t.innerHTML = `<g transform="translate(816 414)">${TEIL("p11-tresor", "p11a-r", 1.9)}</g>`;
    // Das offene Fach ist innen schwarz, das Regalbrett darin weiß gezeichnet
    const fach = [...this.t.querySelectorAll("polygon")].find(q => q.getAttribute("points").startsWith("102.5,18.8 -18.5")); fach.setAttribute("fill", INK); fach.nextElementSibling.setAttribute("stroke", WEISS);
  },
  zeige(f) {
    const oben = [890, 330], N = 6, L = 450, lang = L * weg(f, 4, 24);
    let u = .02; for (const [a, z] of [[38, .2], [60, .4], [82, .58], [104, .73]]) if (f >= a) u = mische(u, z, 1 - Math.pow(1 - anteil(f, a, 16), 2.2));
    const amSeil = f < 128, schw = amSeil ? 7 * Math.sin((f - 24) * .11) * Math.min(Math.max(f - 24, 0) / 20, 1) : 4 * Math.sin((f - 24) * .11) * Math.exp(-(f - 128) / 26), rad = schw * Math.PI / 180, P = d => [oben[0] + 40 + d * Math.sin(rad) + 60 * Math.min(d / 120, 1), oben[1] + d];
    // Seil aus zusammengeknoteten Seiten: Es läuft hinter dem Buch herunter, über dem Einband greifen beide Hände von vorn darum
    let s = ""; const g = lang / N;
    if (g > 8) { for (let i = 0; i < N; i++) { const a = P(i * g), b = P((i + 1) * g), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = i % 2 ? .9 : .78; s += vieleck([[a[0] - 7, a[1]], [a[0] + 7, a[1]], [m[0] + 30 * q, m[1] - g * .16], [m[0] + 27 * q, m[1] + g * .2], [b[0] + 7, b[1]], [b[0] - 7, b[1]], [m[0] - 28 * q, m[1] + g * .18], [m[0] - 30 * q, m[1] - g * .2]], WEISS, 5.5) + linie(`M${r1(m[0] - 13)},${r1(m[1] - g * .06)}h26M${r1(m[0] - 13)},${r1(m[1] + g * .08)}h20`, 4); }
      for (let i = 0; i <= N; i++) { const b = P(i * g); s += vieleck([[b[0] - 13, b[1] - 9], [b[0] + 12, b[1] - 11], [b[0] + 14, b[1] + 8], [b[0] - 11, b[1] + 10]], WEISS, 5.5); } }
    setze(this.s, s);
    // Das Buch klettert aus dem Fach, hangelt sich ab, sichert nach beiden Seiten, läuft zum Rand der Platte und winkt
    const aus = MENSCH.weich(anteil(f, 14, 20)), seil = P(u * L), land = [P(.73 * L)[0] + 78, 800], t1 = 170, t2 = 224, geht = f >= t1 && f < t2, v = anteil(f, t1, t2 - t1), ziel = [1640, 800 - (1640 - land[0]) / 2], fertig = f >= t2;
    let x, y, dreh = 0; if (amSeil) { const fach = [858, 330], h = [seil[0] - 2, seil[1] + 172]; x = mische(fach[0], h[0], aus); y = mische(fach[1], h[1], aus) - 30 * Math.sin(Math.PI * aus); dreh = -schw * aus; } else { const w = fall(f, 124, 8); x = mische(land[0], ziel[0], v); y = mische(land[1], ziel[1], v); if (f < 136) { x = mische(seil[0] - 2, land[0], w); y = mische(seil[1] + 172, land[1], w); } }
    // Gang: ein Fuß steht auf der Platte, der andere schwingt
    const weit = v * Math.hypot(ziel[0] - land[0], ziel[1] - land[1]), SL = 88, ph = weit / SL, fuss = q => { if (!geht) return [q * 26, 112, 0]; const o = ((ph + (q > 0 ? .5 : 0)) % 1), a = o < .5 ? mische(.25, -.25, o * 2) : mische(-.25, .25, MENSCH.weich(o * 2 - 1)), h = o < .5 ? 0 : 20 * Math.sin(Math.PI * (o * 2 - 1)); return [q * 14 + a * SL / 1.25 * .89, 112 - a * SL / 1.25 * .45 - h, 0]; };
    const bx = f < 128 ? .4 : f < 150 ? -1 : f < t1 ? 1 : fertig ? -1 : .8, wipp = geht ? -4 * Math.abs(Math.sin(ph * PI2)) : 0;
    const F1 = amSeil ? [-20 + 6 * Math.sin(f * .3), 110 - 12 * Math.abs(Math.sin(f * .14))] : fuss(-1), F2 = amSeil ? [32, 104 + 12 * Math.sin(f * .14)] : fuss(1), klein = mische(.62, 1.25, aus);
    const buch = vieleck([[-62, -80], [62, -80], [78, -92], [-46, -92]], WEISS, 4.6) + vieleck([[62, -80], [78, -92], [78, 64], [62, 76]], "url(#p11a-r)", 4.6) + `<path d="M26,72v34l10,-10l10,10v-34z" fill="${GRUEN}"${st(4.6)}/>` + eck(-62, -80, 124, 156, WEISS, 4.6) + linie("M-42,-80V76", 3.2);
    const wie = f >= 128 && f < t1 ? "gross" : f >= t1 ? "froh" : "ruhig", an = (a, w) => `<g transform="translate(${r1(x)} ${r1(y + wipp)}) rotate(${r1(dreh)}) scale(${klein.toFixed(3)})">${a}</g>`;
    const haengt = MENSCH.weich(anteil(f, 14, 16)) * (1 - MENSCH.weich(anteil(f, 120, 10))), arm2 = (sx, hx, hy) => { const q = Math.sign(sx); return arm([[sx, -14], [mische((sx + hx) / 2 + 22 * q, 88 * q, haengt), mische((hy - 14) / 2 + 8, -14 + (hy + 14) * .55, haengt)], [hx, hy]], 13, 14); };
    setze(this.b, f < 14 ? "" : an(bein(-26, 72, F1[0], F1[1] - wipp / klein, 1, 7) + bein(26, 72, F2[0], F2[1] - wipp / klein, 1, 7) + buch + gesicht(12, -26, .8, wie, bx, amSeil ? .5 : 0)));
    // Hände: am Seil abwechselnd, beim Gehen pendelnd, am Ende winkt eine
    let h = "";
    if (f >= 14) {
      if (f < 122) { const hq = aus, k = Math.sin(f * .14), H = (a, b) => [mische(b[0], a[0], hq), mische(b[1], a[1], hq)]; h = arm2(-58, ...H([-1, -118 + 13 * k], [-84, 30])) + arm2(58, ...H([3, -146 - 13 * k], [84, 30])); }
      else { const lo = MENSCH.weich(anteil(f, 122, 10)), win = MENSCH.weich(anteil(f, t2 + 2, 10)), k = Math.sin(ph * PI2) * (geht ? 1 : 0), A = [mische(-1, -84 + 12 * k, lo), mische(-118, 32, lo)], C = [mische(3, 84 + 12 * k, lo), mische(-146, 32, lo)]; h = arm2(-58, ...A) + arm2(58, mische(C[0], 104 + 16 * Math.sin((f - t2) * .5) * (1 - anteil(f, 244, 8)), win), mische(C[1], -78, win)); }
      h = an(h);
    }
    if (f >= 131 && f < 139) h += linie(`M${r1(x - 110)},930l-34,-14M${r1(x + 110)},930l34,-14`, 6);
    setze(this.h, h);
  }
};

Object.assign(EFFEKTE, { p11Gitter, p11Schranke, p11Labor, p11Schatz, p11Dosen, p11Koch, p11Noten, p11Ausbruch });
}
