/* Paket 54: Gefangene Daten (506 bis 514). Zellen, Ziffern, Balken und Karten als kleine Wesen mit Gesicht, Armen und Beinen.
   Personen aus MENSCH, große Hände aus handZeichnen, Standfläche und Wasser aus NATUR. */
"use strict";
{
const strichArt = (w, fill = "none") => ` fill="${fill}" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
const linie = (d, w = 5, fill = "none") => `<path d="${d}"${strichArt(w, fill)}/>`;
const eck = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"` : ""}/>`;
const vieleck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"` : ""}/>`;
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const an = (x, y, innen, dreh = 0, sx = 1, sy = sx) => `<g transform="translate(${r1(x)} ${r1(y)})${dreh ? ` rotate(${r1(dreh)})` : ""}${sx !== 1 || sy !== 1 ? ` scale(${sx.toFixed(3)} ${sy.toFixed(3)})` : ""}">${innen}</g>`;
/* Rohr oder Stiel: heller Zug mit Tinte zu beiden Seiten */
const rohr = (d, b, w = 5, fill = WEISS) => `<path d="${d}"${strichArt(b)}/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${b - 2 * w}" stroke-linejoin="round" stroke-linecap="round"/>`;
/* Ziffer oder Buchstabe aus Zilla Slab als Umriss, unten in der Mitte bei (0, 0), g = Schriftgröße */
function glyphe(c, g, { fill = WEISS, w = 5 } = {}) { const [d, b] = MASS["p54-zeichen"][c], k = g / 1000; return `<path transform="scale(${k}) translate(${-b / 2} 0)" d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w / k)}" stroke-linejoin="round"/>`; }
/* Gesicht auf einer Fläche: Augen bei y, Abstand ab, Größe g; wie: ruhig, froh, traurig, gross, wuetend, zu */
function gesicht(x, y, g, wie = "ruhig", bx = 0, by = 0, zu = false, ab = 34) {
  const a = ab * g, w = Math.max(6 * Math.sqrt(g), 3), auge = q => {
    const cx = x + q * a;
    if (zu || wie === "zu") return linie(`M${r1(cx - 13 * g)},${r1(y)}h${r1(26 * g)}`, w);
    if (wie === "froh") return linie(`M${r1(cx - 14 * g)},${r1(y + 6 * g)}Q${r1(cx)},${r1(y - 18 * g)} ${r1(cx + 14 * g)},${r1(y + 6 * g)}`, w);
    if (wie === "gross") return `<circle cx="${r1(cx)}" cy="${r1(y)}" r="${r1(24 * g)}" fill="${WEISS}"${strichArt(w * 0.8, WEISS).replace(/ fill="[^"]*"/, "")}/><circle cx="${r1(cx + bx * 11 * g)}" cy="${r1(y + by * 11 * g)}" r="${r1(10 * g)}"/>`;
    return `<circle cx="${r1(cx + bx * 9 * g)}" cy="${r1(y + by * 9 * g)}" r="${r1(12 * g)}"/>`;
  }, m = y + 42 * g, X = q => r1(x + (q + 5 * bx) * g), Y = q => r1(m + q * g), braue = { traurig: [-26, -26, 6, -42], wuetend: [-22, -44, 12, -28] }[wie];
  let t = auge(-1) + auge(1); if (braue) for (const s of [-1, 1]) t += linie(`M${r1(x + s * (a - braue[0] * g))},${r1(y + braue[1] * g)}L${r1(x + s * (a - braue[2] * g))},${r1(y + braue[3] * g)}`, w);
  const mund = { ruhig: `M${X(-15)},${Y(0)}Q${X(0)},${Y(11)} ${X(15)},${Y(0)}`, froh: `M${X(-22)},${Y(-5)}Q${X(0)},${Y(26)} ${X(22)},${Y(-5)}`, traurig: `M${X(-18)},${Y(9)}Q${X(0)},${Y(-9)} ${X(18)},${Y(9)}`, wuetend: `M${X(-20)},${Y(5)}L${X(-7)},${Y(-4)}L${X(7)},${Y(5)}L${X(20)},${Y(-4)}`, zu: `M${X(-14)},${Y(2)}h${r1(28 * g)}` }[wie];
  return t + (mund ? linie(mund, w) : `<ellipse cx="${X(0)}" cy="${Y(8)}" rx="${r1(8 * g)}" ry="${r1(11 * g)}" fill="${INK}"/>`);
}
/* Lidschlag eines Wesens */
const blinzelt = (f, k = 0) => (f + 31 * k) % 83 < 4;
/* Zwei Füße zum zurückgelegten Weg s: Der stehende Fuß bleibt am Ort. S Schrittlänge, hub Höhe, an 0 bis 1 blendet zum Stand; gibt je Fuß [dx, hoch] */
const tritte = (s, S, hub, an_ = 1) => [0, 0.5].map(v => { let p = (s / (2 * S) + v + 0.25) % 1; if (p < 0) p += 1; return p < 0.5 ? [an_ * (S / 2 - 2 * S * p), 0] : [an_ * (S * weichU((p - 0.5) * 2) - S / 2), an_ * hub * Math.sin(Math.PI * (p - 0.5) * 2)]; });
/* Wesen mit Körper beliebiger Form. x, y: Standpunkt; b, h: Körpermaß; koerper(b, h): Zeichnung, Unterkante bei y = 0;
   bein: Beinlänge; beine: aus tritte(); hoch: Sprunghöhe; arme: [[x, y] | null, …] Ziele zum Körper, von der Unterkante gerechnet */
function wesen({ x, y, b, h, koerper, bein = 34, beine = [[0, 0], [0, 0]], hoch = 0, neig = 0, arme = [null, null], w = 5, spreiz = 0.26, schulter = 0.45, vor = "", sx = 1, sy = 1, haengt = 0 }) {
  const yb = y - bein * sy - hoch, B = b * sx, Hh = h * sy, k = Math.sin(neig * Math.PI / 180), huefte = q => [x + q * spreiz * B, yb], fuss = (q, i) => [x + q * spreiz * B + beine[i][0] + haengt * 10 * k, y - hoch - beine[i][1]];
  const bb = [-1, 1].map((q, i) => { const a = huefte(q), e = fuss(q, i); return linie(`M${ecken([[a[0], a[1] - 4]])}Q${ecken([[(a[0] + e[0]) / 2 + 5, (a[1] + e[1]) / 2]])} ${ecken([e])}h${r1(q * 11)}`, w + 1); }).join("");
  const aa = arme.map((z, i) => { const q = i ? 1 : -1, a = [q * B / 2, -Hh * schulter], e = z || [q * (B / 2 + 14), -Hh * schulter + 46], l = Math.hypot(e[0] - a[0], e[1] - a[1]), m = [(a[0] + e[0]) / 2 + q * Math.max(16 - l * 0.08, 3), (a[1] + e[1]) / 2 + Math.max(26 - l * 0.12, 4)]; return linie(`M${ecken([a])}Q${ecken([m])} ${ecken([e])}`, w + 1); }).join("");
  return bb + `<g transform="translate(${r1(x)} ${r1(yb)}) rotate(${r1(neig)})"><g transform="scale(${sx.toFixed(3)} ${sy.toFixed(3)})">${koerper(b, h)}</g>${aa}${vor}</g>`;
}
/* Tabellenzelle: ein Feld mit einer Angabe; das Gesicht steht darin */
const zelle = (fill, wie = "ruhig", { bx = 0, by = 0, zu = false, g = 0.6 } = {}) => (b, h) => eck(-b / 2, -h, b, h, fill, 5) + gesicht(0, -h * 0.64, g, wie, bx, by, zu, 36);
/* kurze Striche rund um einen Stoß */
const knall = (x, y, r, t, n = 6, a0 = 0, a1 = PI2) => t <= 0 || t >= 1 ? "" : linie([...Array(n)].map((_, i) => { const a = a0 + (a1 - a0) * (i + 0.5) / n, i0 = r * (1 + 0.5 * t), i1 = i0 + r * 0.55 * (1 - t); return `M${r1(x + i0 * Math.cos(a))},${r1(y + i0 * Math.sin(a))}L${r1(x + i1 * Math.cos(a))},${r1(y + i1 * Math.sin(a))}`; }).join(""), 5);
/* Tropfen, Spitze oben, (0, 0) in der Mitte */
const tropfen = (x, y, r, w = 3.5) => `<path transform="translate(${r1(x)} ${r1(y)})" d="M0,${r1(-1.7 * r)}C${r1(0.5 * r)},${r1(-0.8 * r)} ${r1(r)},${r1(-0.4 * r)} ${r1(r)},${r1(0.1 * r)}A${r1(r)},${r1(r)} 0 0 1 ${r1(-r)},${r1(0.1 * r)}C${r1(-r)},${r1(-0.4 * r)} ${r1(-0.5 * r)},${r1(-0.8 * r)} 0,${r1(-1.7 * r)}Z"${strichArt(w, WEISS)}/>`;
/* Zeichen als Wesen: Glyphe mit zwei aufgesetzten Augen; (0, 0) unten in der Mitte. bx, by Blick; auf: Augenöffnung 0 bis 1 */
const HOCH = c => "ace".includes(c) ? 0.47 : 0.65;
function zeichenwesen(c, g, { bx = 0, by = 0, zu = false, froh = false, fill = WEISS, w = 5, gross = 1 } = {}) {
  const r = 0.078 * g * gross, y = -HOCH(c) * g + 0.03 * g, a = 0.085 * g * gross;
  return glyphe(c, g, { fill, w }) + [-1, 1].map(q => `<circle cx="${r1(q * a)}" cy="${r1(y)}" r="${r1(r)}"${strichArt(w * 0.8, WEISS)}/>` + (zu ? linie(`M${r1(q * a - r * 0.6)},${r1(y)}h${r1(r * 1.2)}`, w * 0.8) : froh ? linie(`M${r1(q * a - r * 0.55)},${r1(y + r * 0.3)}Q${r1(q * a)},${r1(y - r * 0.8)} ${r1(q * a + r * 0.55)},${r1(y + r * 0.3)}`, w * 0.8) : `<circle cx="${r1(q * a + bx * r * 0.45)}" cy="${r1(y + by * r * 0.45)}" r="${r1(r * 0.42)}"/>`)).join("");
}
function setze(g, svg) { if (g.bild !== svg) { g.bild = svg; g.innerHTML = svg; } }
const zeig = (g, an_) => g.setAttribute("display", an_ ? "inline" : "none");
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const feder = (f, ab, takt = 0.7, zaeh = 7) => f < ab ? 0 : Math.exp(-(f - ab) / zaeh) * Math.sin((f - ab) * takt);
const lage = (x, y, mehr = "") => `translate(${r1(x)} ${r1(y)})${mehr}`;
/* ---- Leute: eine Person mit Wegen und Haltungen, alles aus f gerechnet (Hilfe dieses Pakets, baut auf MENSCH) ----
   const wer = person({ wer, g, x, y, blick, saat, wege: [{ ab, geh: x2, lauf, takt, schritt, blick }, { ab, dreh: 90, n: 12 }],
                        haltung: [[ab, dauer, {…}], [ab, dauer, (f, p) => ({…})], …] });   wer(f) → Angaben für MENSCH
   Eine Haltung ergänzt die vorige; arme: [a, b] mit null = wie im Gang, undefined = wie zuvor. */
const steh = MENSCH.stand;
const gangdauer = (weite, { g = 3, lauf = false, takt = lauf ? 8 : 13, schritt = lauf ? 30 : 17 } = {}) => (Math.max(1, Math.round(Math.abs(weite) / (schritt * g))) + 1) * takt;
function person({ wer = "", g = 3, x: X0, y: Y0, blick = 0, saat = 1, wege = [], haltung = [], strich = 5 }) {
  return f => {
    let x = X0, y = Y0, b = blick, p = null;
    for (const l of wege) {
      if (f < l.ab) break;
      if (l.geh !== undefined) {
        const z = Array.isArray(l.geh) ? l.geh : [l.geh, y], q = MENSCH.gang(f, { ...l, von: [x, y], bis: z, g });
        if (f < l.ab + q.dauer) { p = q; break; }
        x = z[0]; y = z[1]; b = q.blick;
      } else if (l.dreh !== undefined) {
        const n = l.n || 12, u = (f - l.ab) / n, von = steh(x, y, b, g), nach = steh(x, y, l.dreh, g), d = ((l.dreh - b + 540) % 360) - 180;
        if (u < 1) {                                       // erst der eine Fuß, dann der andere
          const erster = d > 0 ? 1 : 0, beine = [0, 1].map(i => { const v = MENSCH.weich((u - (i === erster ? 0 : .42)) / .58), a = von[i].fuss, e = nach[i].fuss; return { fuss: [mische(a[0], e[0], v), mische(a[1], e[1], v) - 2.2 * g * Math.sin(Math.PI * v)], winkel: 0 }; });
          p = { x, y, blick: b + d * MENSCH.weich(u), beine, arme: [{}, {}], huefte: [0, .5 * Math.sin(Math.PI * u)] }; break;
        }
        b = (l.dreh + 360) % 360;
      }
    }
    p = { arme: [{}, {}], ...(p || { x, y, blick: b, beine: steh(x, y, b, g) }) };
    p = { wer, g, strich, mund: "laecheln", lid: MENSCH.lid(f, saat), kopf: {}, lehne: 0, kruemme: 0, huefte: [0, 0], ...p };
    const frei = p.arme;
    for (const [ab, n, h] of haltung) {
      if (f < ab) break;
      const z = typeof h === "function" ? h(f, p) : h, arme = z.arme ? [0, 1].map(i => z.arme[i] === null ? frei[i] : z.arme[i] || p.arme[i]) : p.arme;
      p = MENSCH.misch(p, { ...p, ...z, arme }, n ? MENSCH.weich((f - ab) / n) : 1);
    }
    return p;
  };
}
/* Figur zeichnen; halte(s) bekommt die Orte der Hände und gibt { ding, hinten, vorn } zurück */
const mal = (p, halte) => MENSCH.zeichne(halte ? { ...p, ...halte(MENSCH.stelle(p)) } : p);
/* freier Fall mit Aufprall: Höhe über dem Ziel, h Fallhöhe, n Bilder bis zum Aufprall, danach kleine Hüpfer */
const fall = (t, n, h, prall = .25) => { if (t <= 0) return h; if (t < n) return h * (1 - (t / n) ** 2); let q = t - n, d = 2 * n * Math.sqrt(prall), hh = h * prall; for (let i = 0; i < 4; i++) { if (q < d) { const v = q / d; return hh * 4 * v * (1 - v); } q -= d; d *= Math.sqrt(prall); hh *= prall; } return 0; };
const weichU = u => MENSCH.weich(u);
/* steigen: Fuß k tritt auf orte[k] (Bildpunkte), der Körper folgt, wenn der hintere Fuß sich löst; orte[0] ist der Stand, der letzte Ort wird vom anderen Fuß nachgeholt */
function steige(f, { ab, takt = 12, orte, g = 3, blick = 90, hub = 5 }) {
  const n = orte.length, l = [...orte, orte[n - 1]], N = n, t = Math.min(Math.max((f - ab) / takt, 0), N), k = Math.min(Math.floor(t), N - 1), u = t - k, fr = Math.sin(blick * Math.PI / 180) < 0 ? -1 : 1, o = i => l[Math.min(Math.max(i, 0), n)], nah = fr > 0 ? 0 : 1;
  const beine = [0, 1].map(i => { const mein = (k + 1) % 2 === i, ruht = mein ? o(k - 1) : o(k), v = mein ? weichU((u - .08) / .8) : 0, z = o(k + 1), hoch = Math.max(ruht[1] - z[1], 0), bogen = hub * g * Math.sin(Math.PI * v) + hoch * .25 * Math.sin(Math.PI * v); return { fuss: [mische(ruht[0], z[0], hoch ? v * v * .6 + v * .4 : v), mische(ruht[1], z[1], hoch ? Math.sin(v * Math.PI / 2) : v) - bogen - (i === nah ? 0 : 3 * g)], winkel: mein ? 24 * Math.sin(Math.PI * Math.min(v * 1.5, 1)) * (v < .67 ? 1 : 0) - 8 * Math.sin(Math.PI * Math.max(v - .67, 0) / .33) : 0 }; });
  const m = i => i < 1 ? o(0)[0] : (o(i - 1)[0] + o(i)[0]) / 2, y = mische(o(k - 1)[1], o(k)[1], weichU(u * 1.25)), sch = Math.cos(Math.PI * t) * 18 * Math.min(t, 1, N - t);
  return { x: mische(m(k), m(k + 1), weichU(u)), y, blick, beine, huefte: [0, 0], lehne: 7 * Math.min(1, t, N - t), arme: [{ winkel: [sch, 20] }, { winkel: [-sch, 20] }], dauer: N * takt, unterwegs: t > 0 && t < N };
}
/* Staub: runde Wölkchen, die sich am Boden nach beiden Seiten verziehen und dabei kleiner werden */
function staub(f, ab, x, y, breit = 90, n = 6, g = 26, w = 3.5) {
  const t = f - ab; if (t < 0 || t > 16) return "";
  const u = haus(t / 16); let q = "";
  for (let j = 0; j < n; j++) {
    const s = j % 2 ? 1 : -1, r = g * .62 * (1 - t / 17) * (.7 + .5 * zufall(j + 7)) + .5, X = x + s * breit * (.35 + .75 * u * (.5 + .5 * zufall(j + ab))), Y = y - r - 22 * u * zufall(j * 3 + 1);
    const rund = [[-.8, .15, .62], [0, -.25, .85], [.85, .2, .58]].map(([a, b, c]) => `<circle cx="${r1(X + a * r)}" cy="${r1(Y + b * r)}" r="${r1(c * r)}"`);
    q += rund.map(k => k + ` fill="${INK}" stroke="${INK}" stroke-width="${w * 1.6}"/>`).join("") + rund.map(k => k + ` fill="${WEISS}"/>`).join("");
  }
  return q;
}


/* ---- 506 Zahl im Goldfischglas ------------------------------------------- */
const p54Goldfisch = {
  n: 250, R: 200, Y: 640, X: [290, 736, 1184, 1630],
  baue(svg) {
    const { R, Y, X } = this, id = "p54a-r"; this.OEFF = 128; this.oben = Y - Math.sqrt(R * R - this.OEFF ** 2); this.spiegel = Y - 78;
    const bord = y => eck(-20, y, W + 40, 26, WEISS, 5) + eck(-20, y + 26, W + 40, 16, `url(#${id})`, 5);
    // Glas als ein geschlossener Zug, darüber der Rand
    const { OEFF, oben } = this; this.glas = (x, y0 = 0) => `<path d="M${x - OEFF},${r1(oben + y0)}A${R},${R} 0 1 0 ${x + OEFF},${r1(oben + y0)}"${strichArt(6)}/><path d="M${x - OEFF - 12},${r1(oben - 20 + y0)}h${2 * OEFF + 24}v20h${-2 * OEFF - 24}Z"${strichArt(5, WEISS)}/>` + linie(`M${x - R + 34},${Y + 40 + y0}A${R - 30},${R - 30} 0 0 1 ${x - R + 52},${Y - 82 + y0}`, 3.5);
    const u = Math.sqrt(R * R - 78 * 78), innen = X.map(x => `<path d="M${r1(x - u)},${Y - 78}A${R},${R} 0 1 0 ${r1(x + u)},${Y - 78}Z"/>`).join(""), innenOben = X.map(x => `<path d="M${r1(x - u)},${Y - 78 - 446}A${R},${R} 0 1 0 ${r1(x + u)},${Y - 78 - 446}Z"/>`).join("");
    svg.innerHTML = grund(id, `<defs><clipPath id="p54a-w">${innen}${innenOben}</clipPath></defs>${bord(394)}${bord(840)}
      <g>${X.map(x => `<circle cx="${x}" cy="${Y}" r="${R}" fill="${WEISS}"/><circle cx="${x}" cy="${Y - 446}" r="${R}" fill="${WEISS}"/>`).join("")}</g><g></g><g></g><g>${X.map(x => this.glas(x, -446) + this.glas(x)).join("")}</g><g></g>`);
    const g = [...svg.children].filter(q => q.tagName === "g"); [, this.wasser, this.fische, this.glaeser, this.vorn] = g;
    // Glasrohr: aus dem zweiten Glas hinauf, hinüber und in das dritte hinab
    this.A = X[1] + 72; this.B = X[2] - 72; this.top = 400; this.pfad = (dy, r = 70) => `M${this.A},${Y - 28 + dy}V${this.top + r + dy}Q${this.A},${this.top + dy} ${this.A + r},${this.top + dy}H${this.B - r}Q${this.B},${this.top + dy} ${this.B},${this.top + r + dy}V${Y - 28 + dy}`;
    const p = document.createElementNS(NS, "path"); p.setAttribute("d", this.pfad(0)); this.rohrweg = p; this.lang = p.getTotalLength();
  },
  zeige(f) {
    const { X, Y, R } = this, spiegel = this.spiegel;
    setze(this.wasser, NATUR.moire("p54a-m", f, { tempo: 0.8 }) + `<g clip-path="url(#p54a-w)"><rect width="${W}" height="${H}" fill="url(#p54a-m)"/>${X.map((x, i) => [0, -446].map(d => { let q = ""; for (let v = -R; v <= R; v += 20) q += (q ? "L" : "M") + `${x + v},${r1(spiegel + 5 + d + 4 * Math.sin((v + f * 2.4 + i * 40) / 34))}`; return linie(q, 3.5); }).join("")).join("")}</g>`);
    // Kreisende Ziffern; die Drei nimmt das Rohr, die Sieben wartet auf sie
    const AN = 74, LOS = 96, DA = 160, kreis = (x, k, t, rx = 82) => { const a = t * PI2 / 74 + k * 1.7; return [x + rx * Math.cos(a), Y + 84 + 22 * Math.sin(a), Math.cos(a + Math.PI / 2), 9 * Math.sin(a + 0.6)]; };
    const fisch = (c, x, y, dreh, o = {}, g = 200) => an(x, y, zeichenwesen(c, g, o), dreh);
    let q = ""; [["5", 0, 0], ["8", 3, 0], ["1", 0, -446], ["4", 1, -446], ["6", 2, -446], ["9", 3, -446]].forEach(([c, i, d], k) => { const p = kreis(X[i], k, f + k * 9); q += fisch(c, p[0], p[1] + d, p[3], { bx: p[2], zu: blinzelt(f, k) }); });
    const ruhig3 = kreis(X[1], 2, f), ruhig7 = kreis(X[2], 0.4, f), hin = weich(f, AN, 20); let vorn = "";
    // Wasserblasen
    for (let k = 0; k < 8; k++) { const t = (f + k * 31) % 70, i = k % 4, x = X[i] + 60 * Math.sin(k * 2.3), y = Y + 150 - t * 3; if (y > spiegel + 16) q += `<circle cx="${r1(x + 5 * Math.sin(t / 5))}" cy="${r1(y - (k > 3 ? 446 : 0))}" r="${r1(4 + t / 14)}"${strichArt(3, WEISS)}/>`; }
    // Rohr mit Hand: kommt von oben, taucht ein, die Hand lässt los
    const ein = 1 - weich(f, 22, 34), dy = -760 * ein, handweg = weich(f, 66, 22), rohr_ = `<path d="${this.pfad(dy)}" fill="none" stroke="${INK}" stroke-width="100"/><path d="${this.pfad(dy)}" fill="none" stroke="${f >= AN ? GRUEN : WEISS}" stroke-width="90"/>`;
    const enden = [this.A, this.B].map(x => `<ellipse cx="${x}" cy="${r1(Y - 28 + dy)}" rx="47.5" ry="11"${strichArt(5, WEISS)}/>`).join("");
    const u = weich(f, LOS, DA - LOS), p = this.rohrweg.getPointAtLength(this.lang * u), p2 = this.rohrweg.getPointAtLength(Math.min(this.lang * u + 14, this.lang));
    // Im Rohr macht sie sich schmal; danach schwimmen beide umeinander
    const paar = f - DA, zus = weich(f, DA - 2, 16), a = paar * PI2 / 44, z3 = [X[2] - 68 + 7 * Math.cos(a / 2), Y + 126 - 15 * Math.sin(a)], z7 = [X[2] + 68 - 7 * Math.cos(a / 2), Y + 126 + 15 * Math.sin(a)];
    let d3, d7;
    if (f < LOS) { const e = [this.A, Y + 96]; d3 = [mische(ruhig3[0], e[0], hin), mische(ruhig3[1], e[1], hin), ruhig3[3] * (1 - hin), 200 - 80 * weich(f, AN + 8, 14)]; }
    else if (f < DA) { const w = Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI; d3 = [p.x, p.y + 38, Math.max(Math.min(w, 60), -60) * 0.25 * Math.sin(Math.PI * u), 120]; if (u < 0.12) d3[1] += 38 * (1 - u / 0.12); if (u > 0.88) d3[1] += 38 * (u - 0.88) / 0.12; }
    else d3 = [mische(this.B, z3[0], zus), mische(Y + 96, z3[1], zus), 6 * Math.sin(paar * 0.2) * zus, 120 + 80 * weich(f, DA, 14)];
    const platz = weich(f, LOS + 10, 26); d7 = [mische(ruhig7[0], mische(X[2] + 72, z7[0], zus), platz), mische(ruhig7[1], mische(Y + 126, z7[1], zus), platz), ruhig7[3] * (1 - platz) - 6 * Math.sin(paar * 0.2) * zus];
    const sieben = fisch("7", ...d7, { bx: platz > 0.5 ? -0.9 : ruhig7[2], by: platz > 0.5 && zus < 0.5 ? -0.7 : 0, froh: zus > 0.7, zu: blinzelt(f, 5) }), drei = an(d3[0], d3[1], zeichenwesen("3", 200, { bx: f < AN ? ruhig3[2] : 0.8, by: f > AN - 10 && f < LOS + 20 ? -0.8 : 0, froh: zus > 0.7, zu: blinzelt(f, 6), w: 5 * 200 / d3[3] }), d3[2], d3[3] / 200);
    const imRohr = f >= AN + 6 && f < DA + 4; vorn = f < 22 ? "" : rohr_ + enden + linie(`M${this.A - 30},${r1(Y - 60 + dy)}V${r1(this.top + 78 + dy)}`, 3.5);
    setze(this.fische, q + (sieben + (imRohr ? "" : drei)));
    let hand = ""; if (f >= 22 && handweg < 1) { const x = (this.A + this.B) / 2 + 30, y = this.top + dy - 640 * handweg; const h = handZeichnen({ haltung: "greift", ansicht: "vorn", an: "griff", x, y: y + 6, g: 0.52, dreh: 180, strich: 6, arm: 1700, vor: [0, 1, 2, 3] }); vorn = h.ganz + vorn + h.vorn; hand = ""; }
    setze(this.vorn, vorn + (imRohr ? drei : "") + hand);
  }
};


/* ---- 507 Balken hinter Glas ---------------------------------------------- */
const p54Balken = {
  n: 258, BODEN: 930, GRUND: 652,
  baue(svg) {
    const id = "p54b-r", R = this.R = [330, 96, 1000, 600], r = 44; // Rahmen innen: x, y, b, h
    const [x, y, b, h] = R;
    svg.innerHTML = grund(id, `${NATUR.platte(80, 1840, this.BODEN, { tiefe: 110 })}<g>${linie(`M${x + 120},${y - r}L${x + b / 2},18L${x + b - 120},${y - r}`, 4)}<circle cx="${x + b / 2}" cy="18" r="10"${strichArt(5, WEISS)}/>${eck(x, y, b, h, WEISS, 5)}</g><g></g>
      <g>${vieleck([[x - r, y - r], [x + b + r, y - r], [x + b, y], [x, y]])}${vieleck([[x - r, y - r], [x, y], [x, y + h], [x - r, y + h + r]], `url(#${id})`)}${vieleck([[x + b, y], [x + b + r, y - r], [x + b + r, y + h + r], [x + b, y + h]], `url(#${id})`)}${vieleck([[x - r, y + h + r], [x, y + h], [x + b, y + h], [x + b + r, y + h + r]])}</g><g></g>`);
    const g = [...svg.children].filter(q => q.tagName === "g"); [this.bild, this.innen, this.rahmen, this.vorn] = g.slice(-4);
    this.X = [470, 640, 810, 980, 1160]; this.H = [330, 450, 250, 390, 130];
  },
  zeige(f) {
    const { X, GRUND: G, BODEN, R } = this, [x, y, b, h] = R, RAND = x + b, KANTE = RAND + 22, id = "p54b-r";
    // klopfen: jeder Balken in seinem Takt, bis der kleinste geht
    const wut = Math.min(weich(f, 14, 8), 1 - weich(f, 96, 10)), schau = weich(f, 100, 10);
    const balken = (fill, wie, o = {}) => (B, Hh) => eck(-B / 2, -Hh, B, Hh, fill, 5) + gesicht(o.dx || 0, -Hh + 46, 0.78, wie, o.bx || 0, o.by || 0, o.zu, 34);
    let q = linie(`M${x + 50},${y + 44}V${G}H${RAND - 46}`, 6) + [0.25, 0.5, 0.75].map(v => linie(`M${x + 38},${r1(mische(G, y + 44, v))}h24`, 4)).join("");
    const jubel = weich(f, 214, 12);
    this.H.slice(0, 4).forEach((H0, k) => {
      const takt = 13 + k, t = (f + k * 5) % takt, schlag = wut * (t < 4 ? t / 4 : t < 6 ? 1 : Math.max(1 - (t - 6) / 5, 0)), hand = k % 2, Hs = H0 * (1 + 0.02 * schlag), auf = 0.62 * H0, wi = 10 * Math.sin(f * 0.35 + k);
      const ruhe = [-1, 1].map(s => [s * 74, -auf + 52]), schl = [-1, 1].map((s, i) => [s * (56 - 10 * schlag * (i === hand)), -auf - 34 - (i === hand ? 22 * schlag : 0)]), wink = [-1, 1].map((s, i) => i === 1 ? [s * 84 + wi, -auf - 64] : ruhe[i]), arme = [0, 1].map(i => [0, 1].map(j => mische(mische(ruhe[i][j], schl[i][j], wut), wink[i][j], jubel)));
      q += wesen({ x: X[k], y: G, b: 112, h: Hs, bein: 0, koerper: balken(WEISS, wut > 0.5 ? "wuetend" : jubel > 0.5 ? "froh" : schau > 0.4 ? "gross" : "traurig", { bx: schau * 0.9, by: 0.5 * schau * (f < 190 ? 1 : 0.4), zu: blinzelt(f, k) }), arme, schulter: 0.62, neig: 0 }) + (wut > 0.6 && t >= 4 && t < 9 ? knall(X[k] + (hand ? 1 : -1) * 48, G - auf - 60, 17, (t - 3) / 7, 5, Math.PI, PI2) : "");
      q += an(X[k], G - Hs - 16, glyphe("4638"[k], 92, { fill: INK, w: 0 }));
    });
    // Der kleinste, grün: sieht den Spalt zwischen Glas und Rahmen, wird schmal, kommt heraus, springt hinab
    const L1 = 104, D1 = 126, L2 = 150, SP = 160, geht = weich(f, L1, 20), px = mische(X[4], RAND - 44, geht), quetsch = weich(f, D1, 8) * (1 - weich(f, L2, 8)), rueber = weich(f, D1 + 6, L2 - D1 - 4);
    const sp = anteil(f, SP, 20), gelandet = f >= SP + 20, duck = weich(f, SP - 7, 7) * (1 - weich(f, SP, 4)) + (gelandet ? Math.max(feder(f, SP + 20, 0.5, 5), 0) : 0), zugt = weich(f, 188, 5) * (1 - weich(f, 214, 6));
    let bx = f < D1 ? px : mische(RAND - 44, KANTE + 44, rueber), by = G; if (f >= SP) { bx = mische(KANTE + 44, 1500, sp); by = mische(G, BODEN, sp * sp * 1.5 - sp * 0.5); }
    // seine Zahl hängt an einem Faden: steht erst über ihm, bleibt innen hängen, dann ziehen, flutsch, landet daneben
    const Z = 206, raus = anteil(f, Z, 15), z0 = [X[4] + 0, G - 146], haengt = [RAND - 34, G - 60 + 5 * Math.sin(f * 1.4) * zugt], zf = weich(f, 128, 26), ziel = [1625, BODEN - 4];
    const kl = tritte(px - X[4], 26, 10, f > L1 && f < L1 + 20 ? 1 : 0), schritt = f >= 186 && f < 214 ? 1 : 0;
    const neig = -14 * zugt - 3 * zugt * Math.sin(f * 1.4) + (f >= SP && !gelandet ? 8 * Math.sin(Math.PI * sp) : 0), wieK = f < L1 ? (wut > 0.5 ? "wuetend" : "ruhig") : quetsch > 0.3 ? "zu" : zugt > 0.5 ? "zu" : f > 216 ? "froh" : f >= SP - 8 && !gelandet ? "gross" : "ruhig";
    const Hk = 130, wk = 8 * Math.sin((f - 218) * 0.32), freu = weich(f, 218, 10), t5 = f % 11, sch5 = wut * (t5 < 4 ? t5 / 4 : t5 < 6 ? 1 : Math.max(1 - (t5 - 6) / 5, 0));
    const zahl = raus <= 0 ? [mische(z0[0], haengt[0], zf), mische(z0[1], haengt[1] + 50, zf)] : [mische(haengt[0], ziel[0], raus), mische(haengt[1] + 50, ziel[1], raus * raus) - 150 * Math.sin(Math.PI * raus) * (1 - raus * 0.4)];
    const zs = f < 128 ? 1 : raus > 0 ? 1 : 1, eng = raus > 0 && raus < 0.3 ? 0.45 + raus * 1.8 : 1, armRuhe = [[-70, -34], [70, -34]];
    const faden0 = [zahl[0], zahl[1] - 50], amK = [bx - 40, by - 66]; const armK = zugt > 0 || (f >= D1 && f < Z + 6) ? [mische(-70, -78, zugt), mische(-34, -70, zugt)] : armRuhe[0];
    const klein = wesen({ x: bx, y: by - (schritt ? 0 : 0), b: 112, h: Hk, bein: 30 * (f < L1 ? weich(f, L1 - 8, 8) : 1), beine: f < D1 ? kl : zugt > 0 ? [[-8 * zugt, 0], [16 * zugt, 0]] : [[0, 0], [0, 0]], neig, sx: 1 - 0.72 * quetsch + 0.1 * duck, sy: 1 + 0.35 * quetsch - 0.22 * duck, koerper: balken(GRUEN, wieK, { bx: f < L1 ? 0.8 * weich(f, 92, 8) : f < SP ? 0.8 : zugt > 0 ? 0 : -0.5 * freu, by: f >= SP && !gelandet ? 0.8 : 0, zu: blinzelt(f, 7) }), schulter: 0.4,
      arme: [f < L1 ? [mische(-70, -46 + 0 * sch5, wut), mische(-34, -92 - 16 * sch5, wut)] : freu > 0 ? [mische(armK[0], -76, freu), mische(armK[1], -34, freu)] : armK, freu > 0 ? [mische(70, 80 + wk, freu), mische(-34, -110, freu)] : zugt > 0 ? [mische(70, -66, zugt), mische(-34, -46, zugt)] : f >= SP && !gelandet ? [84, -110] : armRuhe[1]] });
    const nummer = an(zahl[0], zahl[1], glyphe("1", 92, { fill: INK, w: 0 }), raus > 0 ? 360 * raus : 0, eng * zs, 1), hand = [bx + (armK[0]) * Math.cos(neig * Math.PI / 180), by - 30 + armK[1]], durch = 14 * (1 - zugt), schnur = f >= 118 && raus < 1 ? linie(`M${ecken([faden0])}Q${ecken([[(faden0[0] + hand[0]) / 2, (faden0[1] + hand[1]) / 2 + durch * 3]])} ${ecken([hand])}`, 3.5) : "";
    // Glas: zwei schräge Lichter, dahinter alles, was noch gefangen ist
    const glanz = linie(`M${x + 60},${y + 190}L${x + 210},${y + 40}M${x + 60},${y + 260}L${x + 280},${y + 40}M${RAND - 210},${y + h - 40}L${RAND - 60},${y + h - 190}`, 3.5), vorRahmen = f >= D1 + 6;
    setze(this.innen, q + (raus <= 0 ? nummer : "") + (vorRahmen ? "" : klein) + glanz);
    setze(this.vorn, (f >= D1 + 6 ? schnur : "") + (vorRahmen ? klein : "") + (raus > 0 ? nummer : "") + (gelandet ? staub(f, SP + 20, 1500, BODEN + 6, 70, 6, 20) : "")); void id;
  }
};


/* ---- 508 Buchstaben im Eisblock ------------------------------------------ */
const p54Eis = {
  n: 268, BODEN: 900,
  baue(svg) {
    const id = "p54c-r"; this.L = [["a", 610, 330, -14], ["B", 800, 350, 9], ["c", 985, 320, -7], ["D", 640, 590, 12], ["e", 830, 600, -18], ["F", 1010, 580, 8]];
    svg.innerHTML = grund(id, `${NATUR.platte(150, 1790, this.BODEN, { tiefe: 130 })}<g></g><g></g><g></g><g></g>`);
    [this.pfuetze, this.eis, this.buchst, this.lampe] = [...svg.children].filter(q => q.tagName === "g").slice(-4);
  },
  // Oberkante des Eises: sinkt erst langsam, dann schneller
  hoehe(f) { const u = anteil(f, 62, 118); return mische(110, 900, u * (0.55 + 0.45 * u)); },
  zeige(f) {
    const B = this.BODEN, AN = 48, top = this.hoehe(f), u = anteil(f, 62, 118), da = 1 - weich(f, 176, 6);
    // Der Block hat das Format einer Seite; beim Schmelzen rundet und verjüngt er sich nach oben
    const x0 = 500, x1 = 1120, r = 14 + 90 * Math.min(u * 1.6, 1), ein = 60 * Math.min(u * 1.5, 1), h = B - top, k = Math.min(r, h * 0.7), dick = 34;
    const front = `M${x0},${B}L${r1(x0 + ein * 0.4)},${r1(top + k)}Q${r1(x0 + ein * 0.5)},${r1(top)} ${r1(x0 + ein + k)},${r1(top + 5)}Q${r1((x0 + x1) / 2)},${r1(top - 8 * u)} ${r1(x1 - ein - k)},${r1(top + 5)}Q${r1(x1 - ein * 0.5)},${r1(top)} ${r1(x1 - ein * 0.4)},${r1(top + k)}L${x1},${B}Z`;
    let eis = ""; if (f < 180) {
      eis = `<path d="${front}" transform="translate(${dick} -${Math.min(dick * 0.6, h * 0.2)})"${strichArt(5, "url(#p54c-r)")}/><path d="${front}"${strichArt(6, WEISS)}/>`;
      const kante = (d, y) => y > top + 40 ? linie(d, 3.5) : ""; eis += kante("M560,250l60,-70M560,300l105,-120", 180) + kante("M1060,470l-44,52M1074,520l-78,90", 470) + kante("M545,770l80,-92M545,820l120,-138", 690) + kante("M900,240l34,40l-20,44", 240) + kante("M730,480l-30,34l16,36", 480) + kante("M930,760l40,-30l36,24", 740);
    }
    // Pfütze: wächst unter dem Eis, bleibt mit Moiré auf der Fläche liegen
    const pf = weich(f, 70, 100); let P = ""; if (pf > 0.02) P = NATUR.moire("p54c-m", f, { tempo: 0.6 }) + `<path d="M${r1(810 - 380 * pf)},${B + 4}C${r1(810 - 390 * pf)},${r1(B - 26 * pf)} ${r1(810 - 180 * pf)},${r1(B - 24 * pf)} 810,${r1(B - 22 * pf)}S${r1(810 + 400 * pf)},${r1(B - 30 * pf)} ${r1(810 + 390 * pf)},${B + 4}S${r1(810 + 170 * pf)},${r1(B + 30 * pf)} 800,${r1(B + 26 * pf)}S${r1(810 - 370 * pf)},${r1(B + 32 * pf)} ${r1(810 - 380 * pf)},${B + 4}Z"${strichArt(4, "url(#p54c-m)")}/>`;
    setze(this.pfuetze, P);
    // Buchstaben: frieren, bis das Eis unter ihre Mitte sinkt; dann kippen sie heraus, prallen auf, schütteln sich, stellen sich in die Reihe
    const G = 256, reihe = [470, 640, 805, 970, 1140, 1300]; let innen = "", vorn = "", tr = "";
    this.L.forEach(([c, x, y, w], i) => {
      let los = 0; while (los < 260 && this.hoehe(los) < y - 0.38 * G * HOCH(c) / 0.65) los++;
      const t = f - los, seit = i % 3 === 0 ? -1 : i % 3 === 2 ? 1 : 0.35, zx = [300, 960, 1400, 470, 760, 1210][i], n = 17, g0 = B + 22, zitt = t < 0 ? 2.2 * Math.sin(f * 1.9 + i * 2) * (f % 40 < 24 ? 1 : 0) : 0;
      const o = { bx: t < 0 ? 0.9 * weich(f, AN, 8) : 0, by: t < 0 ? -0.8 * weich(f, AN, 8) : t < n ? 0.6 : 0, zu: t < 0 && f < 26 ? f > 8 : blinzelt(f, i), gross: 1.1 };
      if (t < 0) { innen += an(x + zitt, y + 0.3 * G, zeichenwesen(c, G, o), w); return; }
      const v = Math.min(t / n, 1), hop = t > n ? 46 * Math.abs(Math.sin(Math.min((t - n) / 10, 1) * Math.PI)) + 12 * Math.abs(Math.sin(Math.min(Math.max(t - n - 10, 0) / 6, 1) * Math.PI)) : 0, SCH = n + 18, sch = t > SCH && t < SCH + 20 ? Math.sin((t - SCH) * 1.35) * 15 * Math.sin((t - SCH) / 20 * Math.PI) : 0;
      const spaet = Math.max(204, los + SCH + 20), gehn = weich(f, spaet, 22), X = mische(mische(x, zx, v), reihe[i], gehn), Y = mische(y + 0.3 * G - 60 * Math.sin(Math.PI * v) * (1 - v), g0, v * v) - hop - (gehn > 0 && gehn < 1 ? 26 * Math.abs(Math.sin(gehn * Math.PI * 2)) : 0), dr = mische(w + 200 * seit * 0, 0, weich(f, los + n, 8)) + (t < n ? seit * 24 * Math.sin(Math.PI * v) : 0) + sch, druck = t > n && t < n + 5 ? 1 - 0.14 * (1 - Math.abs(t - n - 2.5) / 2.5) : 1;
      vorn += an(X, Y, zeichenwesen(c, G, { ...o, zu: Math.abs(sch) > 2 || o.zu, froh: f > spaet + 20 }), dr, 1, druck);
      if (t > SCH && t < SCH + 26) for (let j = 0; j < 7; j++) { const a = Math.PI * (1.08 + 0.84 * j / 6), e = (t - SCH) / 26, R = 70 + 130 * e; tr += tropfen(X + R * Math.cos(a) * 1.1, Y - 80 + R * Math.sin(a) + 150 * e * e, 7 * (1 - e * 0.6)); }
    });
    // Tauwasser rinnt am Block hinab
    if (f > 58 && f < 178) for (let j = 0; j < 7; j++) { const t = (f + j * 13) % 34, x = 530 + j * 92, y = top + 40 + t * t * 0.75; if (y < B - 20 && y > top + 30) tr += tropfen(x, y, 8); }
    // Textzeiger am Ende der Reihe: Jetzt lässt sich mit den Buchstaben arbeiten
    const z = f >= 236 && (f - 236) % 24 < 16 || f >= 262 ? eck(1398, B - 168, 16, 196, GRUEN, 5) : "";
    setze(this.eis, eis + innen); setze(this.buchst, vorn + tr + z);
    // Lampe: Arm von rechts, der Kopf neigt sich über das Eis, geht an; ihre Strahlen sind Striche
    const heran = weich(f, 14, 26), K = [mische(1560, 1220, heran), mische(330, 190, heran)], wi = mische(28, 52, heran), fuss = [1640, B + 6], ell = [mische(1750, 1640, heran), mische(560, 430, heran)], arm = (a, b) => rohr(`M${ecken([a])}L${ecken([b])}`, 22);
    const an_ = f >= AN && f < 196; let st = ""; if (an_) for (let j = 0; j < 7; j++) { const a = (wi + 90 + (j - 3) * 13) * Math.PI / 180, r0 = 150 + 10 * Math.sin(f * 0.25 + j), l = j % 2 ? 60 : 95; st += `M${r1(K[0] + r0 * Math.cos(a))},${r1(K[1] + r0 * Math.sin(a))}L${r1(K[0] + (r0 + l) * Math.cos(a))},${r1(K[1] + (r0 + l) * Math.sin(a))}`; }
    setze(this.lampe, `<path d="M${fuss[0] - 110},${B + 10}a110,30 0 0 1 220,0v18h-220Z"${strichArt(5, WEISS)}/>` + arm([fuss[0], B - 14], ell) + arm(ell, [K[0] + 24, K[1] - 34]) + `<circle cx="${r1(ell[0])}" cy="${r1(ell[1])}" r="20"${strichArt(5, WEISS)}/>` + an(K[0], K[1], `${an_ ? `<path d="M-46,58a46,46 0 0 0 92,0Z"${strichArt(5, WEISS)}/>` : ""}<path d="M-34,-62h68l62,120h-192Z"${strichArt(6, INK)}/><path d="M-34,-62v-26h68v26"${strichArt(5, "url(#p54c-r)")}/>`, wi) + (st ? linie(st, 5) : ""));
  }
};


/* ---- 509 Einmachglas mit altem Deckel ------------------------------------ */
const p54Deckel = {
  n: 262, BODEN: 910, X: 840,
  baue(svg) {
    const { X, BODEN } = this;
    svg.innerHTML = grund("p54d-r", `${NATUR.platte(130, 1790, BODEN - 4, { tiefe: 130 })}<g></g><g></g><g></g>`);
    [this.glas, this.deckel, this.hand] = [...svg.children].filter(q => q.tagName === "g").slice(-3);
    this.form = `M${X - 190},330V372C${X - 190},420 ${X - 270},430 ${X - 270},500V${BODEN - 50}Q${X - 270},${BODEN} ${X - 220},${BODEN}H${X + 220}Q${X + 270},${BODEN} ${X + 270},${BODEN - 50}V500C${X + 270},430 ${X + 190},420 ${X + 190},372V330Z`;
  },
  // Adresse: Karte mit Ortsmarke und zwei Zeilen
  karte: (wie, o = {}) => (b, h) => eck(-b / 2, -h, b, h, WEISS, 5) + `<path d="M${-b / 2 + 44},${-h + 78}C${-b / 2 + 20},${-h + 50} ${-b / 2 + 16},${-h + 20} ${-b / 2 + 44},${-h + 18}S${-b / 2 + 68},${-h + 50} ${-b / 2 + 44},${-h + 78}Z"${strichArt(4.5, INK)}/><circle cx="${-b / 2 + 44}" cy="${-h + 42}" r="8" fill="${WEISS}"/>` + linie(`M${-b / 2 + 26},${-46}h${b - 92}M${-b / 2 + 26},${-22}h${b - 140}`, 5) + gesicht(34, -h + 52, 0.86, wie, o.bx || 0, o.by || 0, o.zu, 36),
  zeige(f) {
    const { X, BODEN } = this, OBEN = 250, H1 = [[18, -34, 30], [50, 34, 30], [82, 0, 34]], AN = 122, HEBT = 146, PL = 162;
    // Drei vergebliche Griffe: Hand fasst den Deckel, dreht mit Zittern, rutscht ab
    let kipp = 0, dreh = 0, h = "", mueht = 0;
    H1.forEach(([ab, w, n], k) => {
      const t = f - ab; if (t < 0 || t >= n) return;
      const da = weichU(t / 7) - weichU((t - n + 7) / 7), kraft = weichU((t - 7) / 5) * (1 - weichU((t - n + 9) / 3)), z = Math.sin(t * 2.1) * kraft; mueht = Math.max(mueht, kraft);
      kipp += z * 0.9 + (k === 2 ? 0 : (w > 0 ? -1.6 : 1.6) * kraft); dreh += 16 * z; const hoch = k === 2 ? 0 : 0; void hoch;
      const r = 760 * (1 - da), wr = w * Math.PI / 180, gx = X + (k === 2 ? 10 : w > 0 ? 70 : -70) + 6 * z, gy = OBEN + 44;
      const q = handZeichnen({ haltung: "greift", ansicht: k === 1 ? "ruecken" : "vorn", an: "griff", x: gx + r * Math.sin(wr), y: gy - r * Math.cos(wr), g: 0.72, dreh: 180 + w + 5 * z, strich: 6, arm: 1700 });
      h += q.ganz + (kraft > 0.6 && Math.floor(t / 4) % 2 ? knall(gx, gy - 10, 210, 0.45, 9, Math.PI * 0.95, Math.PI * 2.05) : "");
    });
    // Vierte Hand: der Öffner fasst unter den Rand, stützt sich oben auf und hebt
    const da4 = weich(f, AN, 20), w4 = -15 * weich(f, HEBT, PL - HEBT) - 8 * weich(f, PL, 4) + 10 * weich(f, PL + 6, 14), P = [X + 130, OBEN - 8], weg4 = 1 - da4 + 0.32 * weich(f, PL + 8, 22), ox = P[0] + 760 * weg4, oy = P[1] + 150 * weg4;
    if (f >= AN) {
      const stab = `<path d="M-46,-22H640V20H96V84Q96,112 68,112H44V84H60V20H-46Z"${strichArt(5, GRUEN)}/>`;
      const a = w4 * Math.PI / 180, gx = ox + 520 * Math.cos(a), gy = oy + 520 * Math.sin(a), q = handZeichnen({ haltung: "griff", ansicht: "flaeche", an: "griff", x: gx, y: gy, g: 0.62, dreh: -24 + w4 * 0.6, strich: 6, arm: 1500, vor: [0, 1, 2, 3, "daumen"] });
      h += q.ganz + an(ox, oy, stab, w4) + q.vorn;
    }
    setze(this.hand, h);
    const zugK = weich(f, HEBT, PL - HEBT) * (f < PL ? 1 : 0); kipp -= 1.4 * zugK; const nach = f >= PL ? 2.4 * feder(f, PL, 0.5, 8) : 0;
    // Deckel: Rändel wandern beim Drehen, zuletzt fliegt er in hohem Bogen, prallt auf und rollt aus
    const t = f - PL, dk = d => { let q = eck(-206, -78, 412, 78, INK, 6); for (let i = -9; i <= 9; i++) { const x = (i + ((dreh / 20) % 1)) * 21.5; if (Math.abs(x) < 198) q += `<path d="M${r1(x)},-50V-14" stroke="${WEISS}" stroke-width="4" stroke-linecap="round"/>`; } return q + eck(-206, -78, 412, 16, WEISS, 5) + linie(d, 3.5); }, delle = "M-120,-78q26,14 60,0";
    const FL = 34, ZX = 345; let D; if (t < 0) D = an(X, 330, dk(delle), -5 * zugK, 1, 1); else {
      const u = Math.min(t / FL, 1), y0 = 330, y1 = BODEN + 14, v = -560, y = y0 + (y1 - y0) * u * u + v * u * (1 - u) * 1.9, nachp = t > FL ? 34 * Math.abs(Math.sin(Math.min((t - FL) / 12, 1) * Math.PI)) + 9 * Math.abs(Math.sin(Math.min(Math.max(t - FL - 12, 0) / 8, 1) * Math.PI)) : 0;
      D = an(mische(X, ZX, u), y - nachp, dk(delle), -360 * u + (t > FL ? 7 * feder(f, PL + FL, 0.42, 7) : 0));
    }
    // Karte: winkt, hofft bei jedem Griff, springt heraus und steht auf dem Rand
    const SP = PL + 13, FLUG = 26, u = anteil(f, SP, FLUG), drauss = f >= SP + FLUG, duck = weich(f, PL - 8, 8) * (1 - weich(f, SP, 3)) + (drauss ? Math.max(feder(f, SP + FLUG, 0.45, 5), 0) : 0), y0 = BODEN - 16, y1 = 332;
    const ky = f < SP ? y0 : mische(y0, y1, u) - 300 * 4 * u * (1 - u) * (0.5 + 0.5 * u), wk = Math.sin(f * 0.34), ent = H1.some(([ab, , n]) => f >= ab + n - 8 && f < ab + n + 6), hofft = mueht > 0.3 || f >= AN + 10;
    const wie = f >= SP ? (drauss ? "froh" : "gross") : ent ? "traurig" : hofft ? "gross" : "ruhig", hoch = [[-168, -210 + 14 * wk], [168 + 8 * wk, -214]], ruhe = [[-160, -40], [162 + 16 * wk, -196]];
    const arme = f >= SP && !drauss ? [[-176, -200], [176, -200]] : drauss ? hoch : hofft ? [[-120, -210], [120, -210]] : ent ? [[-158, -36], [158, -36]] : ruhe;
    const karte = wesen({ x: X + (drauss ? 0 : 0), y: ky, b: 270, h: 176, bein: 60, spreiz: 0.24, koerper: this.karte(wie, { by: hofft && f < SP ? -0.8 : 0, bx: 0, zu: blinzelt(f, 2) }), arme, sy: 1 - 0.16 * duck, sx: 1 + 0.08 * duck, neig: drauss ? 3 * wk : 0, beine: f >= SP && !drauss ? [[-16, 16], [16, 6]] : [[0, 0], [0, 0]] });
    // Glas: geschlossener Umriss, zwei Lichter; die Karte steht dahinter, bis sie draußen ist
    const glanz = linie(`M${X - 232},520V${BODEN - 110}M${X - 206},520V${BODEN - 250}M${X + 236},${BODEN - 90}V${BODEN - 220}`, 3.5), rand = linie(`M${X - 190},352H${X + 190}`, 3.5), offen = f >= PL;
    const drin = f < SP + 9, stell = (a) => `<g transform="rotate(${r1(kipp + nach)} ${X} ${BODEN})">${a}</g>`;
    setze(this.glas, stell(`<path d="${this.form}" fill="${WEISS}"/>` + (drin ? karte : "") + `<path d="${this.form}"${strichArt(6)}/>` + rand + glanz) + (drin ? "" : karte) + (offen && t < 9 ? knall(X, 300, 250, t / 9, 11, Math.PI * 1.02, Math.PI * 1.98) : ""));
    setze(this.deckel, t < 0 ? stell(D) : D);
  }
};


/* ---- 510 Datensatz im Laufrad -------------------------------------------- */
const p54Laufrad = {
  n: 264, C: [600, 540], R: 300, BODEN: 936, KB: 886,
  baue(svg) {
    const id = "p54e-r", { C, KB } = this, x0 = 200, x1 = 1210, y0 = 150, T0 = 1010; let st = "";
    for (let x = x0 + 58; x < x1 - 10; x += 58) st += `M${x},${y0}V${x > T0 && x < x1 ? 520 : KB}`;
    svg.innerHTML = grund(id, `${NATUR.platte(110, 1870, this.BODEN, { tiefe: 120 })}<g>${linie(st, 3.5)}${eck(T0 - 9, 520, 18, KB - 520, WEISS, 5)}${eck(T0 - 9, 510, x1 - T0 + 18, 18, WEISS, 5)}</g><g></g><g></g>
      <g>${eck(x0 - 14, KB, x1 - x0 + 28, 26, WEISS, 5)}${eck(x0 - 14, y0 - 22, x1 - x0 + 28, 24, WEISS, 5)}${eck(x0 - 9, y0, 18, KB - y0, WEISS, 5)}${eck(x1 - 9, y0, 18, KB - y0, WEISS, 5)}${linie(`M${(x0 + x1) / 2 - 50},${y0 - 22}a50,50 0 0 1 100,0`, 5)}</g><g></g><g></g><g></g>`);
    [this.kaefig, this.rad, this.innen, this.rahmen, this.tafel, this.wer, this.vorn] = [...svg.children].filter(q => q.tagName === "g").slice(-7);
    // offenes Türchen, zum Betrachter geschwenkt: ein schmales Gitter mit Angeln am rechten Pfosten
    const tu = [[x1 + 4, 524], [x1 + 104, 556], [x1 + 104, KB + 40], [x1 + 4, KB]]; this.tuer = vieleck(tu, "none", 5) + linie([0.25, 0.5, 0.75].map(v => `M${r1(mische(tu[0][0], tu[1][0], v))},${r1(mische(524, 556, v))}V${r1(mische(KB, KB + 40, v))}`).join(""), 3.5) + linie(`M${x1 + 88},716h-12v24h12`, 4);
    this.STOPP = 128; this.weg = f => { const v = 15, a = 104, n = 24; return f < a ? v * f : v * a + (t => v * (t - t * t / (2 * n)))(Math.min(f - a, n)); };
    const PX = 1500, G = this.G = 4.1; this.PX = PX; const DR = 212;
    this.pruefer = person({ wer: "schnauz", g: G, x: PX, y: this.BODEN - 6, blick: 90, saat: 3, wege: [{ ab: DR, dreh: 300, n: 14 }], haltung: [[DR + 8, 8, { augen: "gross", brauen: "hoch", mund: "o" }]] }); this.DR = DR;
  },
  zeige(f) {
    const { C, R, BODEN, KB, STOPP } = this, s = this.weg(f), a = s / (R - 20) + (f >= STOPP ? -0.05 * feder(f, STOPP, 0.18, 16) : 0) * -1, lauf = f < 104 ? 1 : 1 - (f - 104) / 24;
    // Laufrad: Reif mit Sprossen, Speichen, Nabe auf dem Ständer
    let sp = "", sr = ""; for (let i = 0; i < 6; i++) { const w = -a + i * PI2 / 6; sp += `M${C[0]},${C[1]}L${r1(C[0] + (R - 14) * Math.cos(w))},${r1(C[1] + (R - 14) * Math.sin(w))}`; } for (let i = 0; i < 30; i++) { const w = -a + i * PI2 / 30; sr += `M${r1(C[0] + (R - 14) * Math.cos(w))},${r1(C[1] + (R - 14) * Math.sin(w))}L${r1(C[0] + R * Math.cos(w))},${r1(C[1] + R * Math.sin(w))}`; }
    setze(this.rad, `${vieleck([[C[0] - 14, C[1]], [C[0] + 14, C[1]], [C[0] + 150, KB], [C[0] + 112, KB], [C[0], C[1] + 60], [C[0] - 112, KB], [C[0] - 150, KB]])}<circle cx="${C[0]}" cy="${C[1]}" r="${R + 5}"${strichArt(5)}/><circle cx="${C[0]}" cy="${C[1]}" r="${R - 16}"${strichArt(5)}/>${linie(sp, 3.5)}${linie(sr, 3.5)}<circle cx="${C[0]}" cy="${C[1]}" r="26"${strichArt(5, WEISS)}/>`);
    // Datensatz: drei Felder, eines grün; rennt, sieht das Türchen, hält an, geht hinaus
    const B0 = C[1] + R - 18, SCHAU = 96, GEH = 142, ZU = 200, ziel = 1180 + 0, u = weich(f, GEH, ZU - GEH), gx = mische(C[0], 1235, 0.5 * u + 0.5 * anteil(f, GEH, ZU - GEH)), ab_ = weich(f, GEH + 8, 9), ab2 = weich(f, ZU - 12, 9), boden_ = mische(mische(B0, KB - 2, ab_), BODEN + 16, ab2), hop = 34 * Math.sin(Math.PI * anteil(f, GEH + 6, 13)) + 30 * Math.sin(Math.PI * anteil(f, ZU - 14, 13)); void ziel;
    const rennt = f < STOPP, fuss = rennt ? tritte(s, 74, 30, Math.max(lauf, 0.0)) : f < GEH || f >= ZU ? [[0, 0], [0, 0]] : tritte(gx - C[0], 56, 18, Math.min(1, (f - GEH) / 6, (ZU - f) / 6)), keucht = f >= STOPP && f < GEH ? Math.sin(f * 0.9) : 0, froh_ = weich(f, ZU + 2, 10), wk = 12 * Math.sin((f - ZU) * 0.33), sch = Math.sin(s / 74 * Math.PI);
    const wie = f < SCHAU ? "traurig" : f < STOPP + 4 ? "gross" : f > ZU ? "froh" : "ruhig", koerper = (b, h) => eck(-b / 2, -h, b, h, WEISS, 5) + eck(-b / 2, -44, b / 3, 44, WEISS, 5) + eck(-b / 6, -44, b / 3, 44, GRUEN, 5) + eck(b / 6, -44, b / 3, 44, WEISS, 5) + linie(`M${-b / 2 + 18},-22h${b / 3 - 40}M${-b / 6 + 18},-22h${b / 3 - 34}M${b / 6 + 16},-22h${b / 3 - 46}`, 5) + gesicht(12, -h + 46, 0.82, wie, f < ZU ? 0.8 : 0.3, 0, blinzelt(f, 1), 40);
    const satz = wesen({ x: gx, y: boden_, hoch: hop + (rennt ? 7 * Math.abs(Math.sin(s / 74 * Math.PI)) * lauf : 0) - 3 * keucht, b: 210, h: 140, bein: 56, koerper, beine: fuss, neig: rennt ? 9 * lauf : 0, spreiz: 0.12, arme: froh_ > 0 ? [[-130, -20], [mische(134, 146 + wk, froh_), mische(-30, -170, froh_)]] : rennt ? [[-128 + 34 * sch * lauf, -44 - 20 * lauf], [128 + 34 * sch * lauf, -44 - 20 * lauf]] : [[-124, -22 + 3 * keucht], [124, -22 + 3 * keucht]] });
    const drin = f < ZU - 20; let schw = ""; if (f > 14 && f < STOPP + 6) for (let j = 0; j < 3; j++) { const t = (f + j * 9) % 27; schw += tropfen(C[0] - 70 - t * 5, B0 - 210 - 40 * Math.sin(t / 27 * Math.PI) + t * 1.6, 7); }
    setze(this.innen, (drin ? satz : "") + schw); setze(this.vorn, this.tuer + (drin ? "" : satz));
    // Strichliste: ein Strich je Runde, auch dann noch, als niemand mehr läuft
    const TX = 1590, TY = 290, ST = i => [TX + 38 + (i % 10) * 20 + (i % 10 > 4 ? 22 : 0), TY + 76 + Math.floor(i / 10) * 100], n0 = 7, TAKT = 21, k = Math.min(Math.floor((f + 9) / TAKT), 9), neu_ = Math.min(n0 + k, 18); let striche = "";
    for (let i = 0; i < neu_; i++) { const [x, y] = ST(i); striche += i % 5 === 4 ? `M${x - 88},${y + 56}L${x - 6},${y + 14}` : `M${x},${y}v66`; }
    setze(this.tafel, linie(`M${TX + 40},${TY + 380}L${TX + 6},${BODEN}M${TX + 210},${TY + 380}L${TX + 244},${BODEN}`, 9) + eck(TX, TY, 250, 400, WEISS, 6) + eck(TX + 75, TY - 16, 100, 32, "url(#p54e-r)", 5) + linie(striche, 6));
    let p = this.pruefer(f); const [zx, zy] = ST(Math.min(n0 + Math.min(Math.floor((f + 9 + TAKT / 2) / TAKT), 9), 17)), ph = ((f + 9) % TAKT) / TAKT, ab3 = Math.sin(Math.PI * ph), dr = weich(f, this.DR, 10);
    // Langer Stift: Die Hand bleibt in Reichweite, die Spitze trifft den Strich
    const spitze = [zx - 10 * ab3, mische(zy + 66, zy + 4, ph < 0.5 ? ph * 2 : 2 - ph * 2)], sH = MENSCH.stelle(p), S0 = sH.schulter[0], wS = Math.atan2(spitze[1] - S0[1], spitze[0] - S0[0]), ziel1 = [S0[0] + 28 * this.G * Math.cos(wS), S0[1] + 28 * this.G * Math.sin(wS)], hand0 = [mische(ziel1[0], sH.schulter[0][0] - 12 * this.G, dr), mische(ziel1[1], sH.schulter[0][1] + 24 * this.G, dr)];
    p = { ...p, arme: [{ zu: hand0, hand: "faust", lage: "vorn", haelt: true }, p.arme[1]], kopf: { neig: (p.kopf && p.kopf.neig || 0) - 4 * (1 - dr) } };
    const LS = Math.hypot(spitze[0] - ziel1[0], spitze[1] - ziel1[1]) * (1 - dr) + 90 * dr;
    setze(this.wer, mal(p, q => { const [hx, hy] = q.haende[0]; return { vorn: "", ding: an(hx, hy, vieleck([[-34, -7], [LS - 18, -7], [LS, 0], [LS - 18, 7], [-34, 7]], WEISS, 4), mische(wS * 180 / Math.PI, 105, dr)) }; }));
  }
};


/* ---- 511 Entlassung mit Papieren ----------------------------------------- */
const p54Entlassung = {
  n: 270, BODEN: 930, WX: 1230,
  baue(svg) {
    const id = "p54f-r", { BODEN, WX } = this, B = BODEN + 34;
    // Schnitt durch das Haus: links der Raum, rechts das Freie; dazwischen die Mauer mit dem Fallgitter
    svg.innerHTML = grund(id, `${NATUR.platte(60, 1870, BODEN, { tiefe: 120 })}<g>${eck(110, 96, WX - 74, 44, `url(#${id})`, 5)}${eck(110, 140, 36, BODEN - 176, `url(#${id})`, 5)}${eck(300, 230, 250, 210, INK, 5)}<path d="M362,233V437M425,233V437M488,233V437" stroke="${WEISS}" stroke-width="13"/></g><g></g><g>${NATUR.wolke(1590, 300, 280, { form: 1 })}<path d="M1756,${BODEN - 28}v-150" ${strichArt(16).trim()}/><path d="M1756,${BODEN - 30}v-148" stroke="${WEISS}" stroke-width="7"/><circle cx="1756" cy="${BODEN - 250}" r="86"${strichArt(5, WEISS)}/>${linie(`M1712,${BODEN - 280}a52,52 0 0 1 34,-26M1780,${BODEN - 200}a52,52 0 0 0 24,-28`, 3.5)}</g><g></g><g></g><g></g>`); void B;
    [this.raum, this.gitter, this.draussen, this.wache, this.spalten, this.papier] = [...svg.children].filter(q => q.tagName === "g").slice(-6);
    this.waechter = person({ wer: "brille", g: 4.3, x: 1040, y: BODEN - 24, blick: 300, saat: 2, wege: [{ ab: 100, dreh: 330, n: 12 }, { ab: 212, dreh: 300, n: 12 }], haltung: [
      [30, 9, { seh: [-0.6, 0.6], kopf: { neig: 6 }, mund: "klein" }], [62, 8, (f) => ({ kopf: { neig: 2 + 6 * Math.max(Math.sin((f - 62) * 0.55), 0) * (f < 86 ? 1 : 0) }, seh: [0, 0], mund: "froh" })]] });
  },
  zeige(f) {
    const { BODEN, WX } = this, B = 108, HK = 84, ZH = 62, HH = HK + 4 * ZH, X0 = 330, AUF = 90, spalte = (k, wie, o = {}) => (b, h) => { let q = ""; for (let j = 0; j < 4; j++) q += eck(-b / 2, -h + HK + j * ZH, b, ZH, WEISS, 5) + linie(`M${-b / 2 + 20},${-h + HK + (j + 0.5) * ZH}h${r1(26 + 40 * zufall(k * 7 + j * 3))}`, 6); return eck(-b / 2, -h, b, HK, WEISS, 5) + q + gesicht(0, -h + 34, 0.74, wie, o.bx || 0, o.by || 0, o.zu, 32) + (o.vorne || ""); };
    // Fallgitter: Zähne unten, hebt sich nach dem Häkchen, senkt sich hinter der letzten Spalte wieder
    const hebt = weich(f, AUF, 16) - weich(f, 222, 14), GY = -440 * hebt + (f > 236 ? 4 * feder(f, 236, 0.8, 4) : 0);
    setze(this.gitter, eck(WX, 96, 60, 344, `url(#p54f-r)`, 5) + an(0, 0, `<clipPath id="p54f-k"><rect x="${WX - 20}" y="440" width="100" height="600"/></clipPath><g clip-path="url(#p54f-k)">${an(0, GY, eck(WX + 16, 420, 28, BODEN - 442, WEISS, 5) + linie([0, 1, 2, 3, 4, 5, 6].map(i => `M${WX + 16},${470 + i * 62}h28`).join(""), 3.5) + vieleck([[WX + 16, BODEN - 22], [WX + 44, BODEN - 22], [WX + 30, BODEN + 4]]))}</g>`));
    // Die Tabelle steht beisammen; die rechte Spalte zeigt die Papiere vor
    const zeigt = weich(f, 14, 12) * (1 - weich(f, 46, 10)), V = 9.6, start = k => [0, 134, 120, 106][k], ziel = k => [0, 1500, 1640, 1780][k]; let q = "";
    for (const k of [0, 1, 2, 3]) {
      const x0 = X0 + k * B; if (k === 0) continue; const weit = ziel(k) - x0, n = weit / V, u = anteil(f, start(k), n), e = u < 0.08 ? u * u / 0.16 : u > 0.92 ? 1 - (1 - u) ** 2 / 0.16 - 0 : u - 0.04, ee = Math.min(Math.max(e / 0.92, 0), 1), x = x0 + weit * ee, geht = u > 0 && u < 1 ? Math.min(1, u * 14, (1 - u) * 14) : 0, da = u >= 1, wk = 9 * Math.sin(f * 0.33 + k), dreht = da ? weich(f, start(k) + n + 2, 8) : 0;
      const arme = k === 3 && u <= 0 ? [null, [mische(B / 2 + 14, B / 2 + 96, zeigt), mische(-HH * 0.45 + 46, -HH * 0.62, zeigt)]] : da ? [[mische(-B / 2 - 14, -B / 2 - 40 + wk, dreht), mische(-HH * 0.45 + 46, -HH * 0.95, dreht)], null] : geht > 0 ? [[-B / 2 - 12 + 22 * Math.sin(x / 62 * Math.PI) * geht, -HH * 0.45 + 44], [B / 2 + 12 + 22 * Math.sin(x / 62 * Math.PI) * geht, -HH * 0.45 + 44]] : [null, null];
      q += wesen({ x, y: BODEN + 14, b: B, h: HH, bein: 52, koerper: spalte(k, f > 78 && f < start(k) ? "froh" : da ? "froh" : u > 0 ? "ruhig" : "ruhig", { bx: da ? -0.8 * dreht : 0.8, zu: blinzelt(f, k) }), beine: geht > 0 ? tritte(x - x0, 60, 18, geht) : [[0, 0], [0, 0]], arme, hoch: geht > 0 ? 4 * Math.abs(Math.sin((x - x0) / 60 * Math.PI)) * geht : 0, neig: 2.5 * geht });
    }
    // Spalte mit Vorhängeschloss: bleibt gern und winkt
    const w0 = weich(f, 150, 12), wi = 11 * Math.sin((f - 150) * 0.33), schloss = `<path d="M-18,${-HH * 0.42}v-22a18,18 0 0 1 36,0v22"${strichArt(8)}/>${eck(-32, -HH * 0.42, 64, 54, `url(#p54f-r)`, 5)}<circle cy="${r1(-HH * 0.42 + 22)}" r="7"/>${linie(`M0,${r1(-HH * 0.42 + 24)}v14`, 5)}`;
    q = wesen({ x: X0, y: BODEN + 14, b: B, h: HH, bein: 52, koerper: spalte(0, w0 > 0.3 ? "froh" : "ruhig", { bx: 0.7, zu: blinzelt(f, 6), vorne: schloss }), arme: [null, [mische(B / 2 + 14, B / 2 + 74 + wi, w0), mische(-HH * 0.45 + 46, -HH + 34, w0)]].map((a, i) => i && f < 128 ? null : a) }) + q;
    setze(this.spalten, q);
    // Papier: wird hingehalten, geprüft, bekommt das Häkchen und bleibt beim Wächter
    const gibt = weich(f, 32, 10), zu = weich(f, 46, 12), nimmt = weich(f, 90, 14), xs = X0 + 3 * B, haelt = [xs + B / 2 + 96 + (830 - xs - B / 2 - 96) * gibt, mische(BODEN + 14 - 52 - HH * 0.62, 640, gibt)]; let p = this.waechter(f);
    const Pp = [mische(mische(mische(xs + 70, haelt[0], weich(f, 14, 12)), 884, zu), 900, nimmt), mische(mische(mische(BODEN - 240, haelt[1], weich(f, 14, 12)), 652, zu), 690, nimmt)];
    // Die abgewandte Hand hält das Blatt von hinten, die andere setzt davor das Häkchen
    const frei = MENSCH.stelle(p).haende, zur = (i, z, t) => [mische(frei[i][0], z[0], t), mische(frei[i][1], z[1], t)], greift = weich(f, 30, 10), hak = weich(f, 52, 9) * (1 - weich(f, 74, 11)), druck = weich(f, 61, 4) * (1 - weich(f, 68, 6));
    const blatt = an(Pp[0], Pp[1], eck(-66, -86, 132, 172, WEISS, 5) + linie("M-42,-58h60M-42,-34h84M-42,-10h70", 5) + (f >= 65 ? an(16, 42, eck(-34, -26, 68, 52, GRUEN, 4) + linie("M-16,0l12,12l22,-24", 7), 0, 1 + 0.25 * (1 - weich(f, 66, 6))) : linie("M-16,16h64v52h-64Z", 3.5)), -4 + 3 * nimmt);
    p = { ...p, ding: f < 13 ? "" : blatt, arme: [greift > 0 ? { zu: zur(0, [Pp[0] + 65, Pp[1] + 28], greift), hand: "faust", lage: "hinten" } : p.arme[0], hak > 0 ? { zu: zur(1, [Pp[0] + 36, Pp[1] + 46 - 30 * (1 - druck)], hak), hand: "zeigen", lage: "vorn" } : p.arme[1]] };
    // Bis zum Abmarsch liegt das Blatt vor der Tabelle, danach gehen die Spalten davor vorbei
    const hinter = f >= 104, W_ = MENSCH.zeichne(p); setze(this.wache, hinter ? W_ : ""); setze(this.papier, hinter ? "" : W_);
  }
};


/* ---- 512 Tunnel mit dem Löffel ------------------------------------------- */
const p54Loeffel = {
  n: 270, ERDE: 480, TA: [205, 1290], B: 140, H: 106, MAUER: 925,
  baue(svg) {
    const { ERDE: E, TA, B, MAUER: M } = this, id = "p54g-r", x0 = this.x0 = TA[0] + 1.5 * B, x1 = this.x1 = TA[1] + 1.5 * B, T = this.T = 742, r = 110;
    this.pfad = `M${x0},${E - 30}V${T - r}Q${x0},${T} ${x0 + r},${T}H${x1 - r}Q${x1},${T} ${x1},${T - r}V${E - 30}`;
    const p = document.createElementNS(NS, "path"); p.setAttribute("d", this.pfad); this.weg = p; this.lang = p.getTotalLength();
    // Schnitt durch den Boden: Erde als begrenzter Block, darüber zwei Tabellen und die Mauer mit offener Tür
    let steine = ""; for (let i = 0; i < 40; i++) { const x = 110 + 1690 * zufall(i + 3), y = E + 60 + 320 * zufall(i + 40), q = 12 + 16 * zufall(i + 9); if (x > x0 - 135 && x < x1 + 135 && y > T - 118 && y < T + 118 || Math.min(Math.abs(x - x0), Math.abs(x - x1)) < 130 && y < T || i % 3 === 2) continue; steine += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(q * 1.4)}" ry="${r1(q)}"${strichArt(3.5, WEISS)}/>`; }
    svg.innerHTML = grund(id, `<defs><clipPath id="p54g-e"><rect x="60" y="${E - 4}" width="1800" height="424"/></clipPath></defs>${eck(60, E, 1800, 420, `url(#${id})`, 5)}<g clip-path="url(#p54g-e)">${steine}<g></g></g>
      <g>${eck(M, 90, 46, 150, `url(#${id})`, 5)}${eck(M - 8, 74, 62, 22, WEISS, 5)}${vieleck([[M + 46, 240], [M + 130, 262], [M + 130, E + 26], [M + 46, E]])}<circle cx="${M + 112}" cy="${E - 98}" r="8"${strichArt(4, WEISS)}/></g><g></g><g></g><g></g>`);
    [this.tunnel] = svg.querySelectorAll("g[clip-path] > g"); [this.mauer, this.hinten, this.tab, this.vorn] = [...svg.children].filter(q => q.tagName === "g").slice(-4);
  },
  zeige(f) {
    const { ERDE: E, TA, B, H: HZ, x0, x1, lang } = this, AB = 34, AN = 168, u = f < AB ? 0 : anteil(f, AB, AN - AB), ruck = 0.05 * Math.sin(f * 0.62), s = Math.min(Math.max((u + ruck * 0.12 * (u > 0 && u < 1 ? 1 : 0)), 0), 1) * lang, p = this.weg.getPointAtLength(s);
    // Der Gang wächst mit der Zelle; ihr Löffel ist immer ein Stück voraus
    const vor = u <= 0 ? 0 : Math.min(s + 34, lang); setze(this.tunnel, vor ? `<path d="${this.pfad}" fill="none" stroke="${INK}" stroke-width="172" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${r1(vor)} 9999"/><path d="${this.pfad}" fill="none" stroke="${PAPIER}" stroke-width="162" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${r1(vor)} 9999"/>` : "");
    // Tabellen: links fehlt bald eine Zelle, rechts wartet ein leeres Feld
    const merkt = weich(f, 178, 8), LAUF = 128, NACHBAR = 5; let t = "";
    TA.forEach((X, k) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const mitte = i === 1 && j === 2, weg_ = k === 0 && i === 2 && j === 2 && f >= LAUF, x = X + (i + 0.5) * B, y = E - (2 - j) * HZ; if (mitte && (k === 1 || f >= AB - 12) || weg_) { t += eck(x - B / 2, y - HZ, B, HZ, WEISS, 5) + linie(`M${x - B / 2 + 18},${y - 16}h20M${x + B / 2 - 38},${y - 16}h20`, 3); continue; } if (mitte) continue;
      const gx = k === 0 ? (f > AB && f < AB + 50 ? [x0 - x, 200] : f >= LAUF ? [300, 30] : [40 * Math.sin(f * 0.05 + i), 0]) : (f > AN - 26 ? [x1 - x, E + 40 - y] : [30 * Math.sin(f * 0.04 + j), 0]), l = Math.hypot(...gx) || 1;
      t += an(x, y, zelle(WEISS, k === 1 && f > AN - 20 && f < AN + 24 ? "gross" : k === 1 && f >= AN + 24 ? "froh" : "ruhig", { bx: gx[0] / Math.max(l, 40), by: gx[1] / Math.max(l, 40), zu: blinzelt(f, i + 3 * j + k), g: 0.56 })(B, HZ)); } }); void NACHBAR;
    setze(this.tab, t);
    // Die grüne Zelle: zieht den Löffel hervor, gräbt, taucht im leeren Feld auf, sieht die Tür
    const hoch = weich(f, AN, 14), graebt = u > 0 && u < 1, senk = weich(f, AB - 12, 12), tiefe = Math.min(p.y + 62, mische(E, E + 400, 1)), y = f < AB ? E + 0 : mische(p.y + 44, E, weich(f, AN - 12, 14)), bein = 34 * (u > 0.03 && f < AN - 8 ? 1 : 0), g = graebt ? f * 0.62 : 0; void senk; void tiefe;
    const richt = u < 0.17 ? 80 : u > 0.86 ? -80 : 0, lw = graebt ? richt + 34 * Math.sin(g) : -58, seite = [B / 2 + 22 + (graebt ? 12 * Math.sin(g) : 0), -44 + (graebt ? 10 * Math.cos(g) : 0)], faellt = weich(f, 190, 3), lz = weich(f, 14, 10);
    const loeffel = an(0, 0, rohr("M-44,0H36", 15, 4) + `<ellipse cx="62" cy="0" rx="32" ry="20"${strichArt(5, WEISS)}/><path d="M46,-6a22,13 0 0 1 30,-3"${strichArt(3)}/>`), mund = f > 186 ? "gross" : f > AN ? "froh" : graebt ? "wuetend" : f > 12 ? "froh" : "ruhig";
    const arme = f < 14 ? [null, null] : f < 190 ? [graebt ? [-B / 2 - 16, -24] : null, [mische(B / 2 + 14, seite[0], lz), mische(-20, seite[1] - (f > AN ? 30 * hoch : 0), lz)]] : [[-B / 2 - 20, -10], [B / 2 + 20, -10]];
    const zeigtL = f >= 14 && f < 190, wes = wesen({ x: f < AB ? x0 : p.x, y: y + (f < AB ? 0 : 0), b: B, h: HZ, bein, beine: graebt ? tritte(s, 30, 9, u > 0.17 && u < 0.86 ? 1 : 0) : [[0, 0], [0, 0]], koerper: zelle(GRUEN, mund, { bx: f > 184 ? -1 : f < 14 ? Math.sin(f * 0.5) : 0.6, by: f > 184 ? -0.1 : 0, zu: blinzelt(f, 5), g: 0.6 }), arme, schulter: 0.3, neig: graebt ? 4 * Math.sin(g) : 0, vor: zeigtL ? an(arme[1][0], arme[1][1], loeffel, lw, lz) : "" });
    // Erdbrocken fliegen vom Löffel nach hinten und bleiben liegen; der Löffel fällt aus der Hand, als sie die Tür sieht
    let br = ""; if (graebt) for (let j = 0; j < 6; j++) { const tt = (f + j * 3) % 18, l = Math.max(s - tt * 1.5, 0), q = this.weg.getPointAtLength(l); br += `<circle cx="${r1(q.x + (richt ? (j - 2.5) * 16 : 70 - tt * 11))}" cy="${r1(q.y - (richt > 0 ? 40 : 0) - 46 * Math.sin(tt / 18 * Math.PI) + 20)}" r="${r1(5 + 4 * zufall(j + Math.floor((f + j * 3) / 18)))}"${strichArt(3.5, WEISS)}/>`; }
    const lf = anteil(f, 190, 13); setze(this.vorn, br + wes + (f >= 190 ? an(x1 + seite[0], mische(E - 74, E + 20, lf * lf) + (lf >= 1 ? -14 * Math.abs(Math.sin(Math.min((f - 203) / 8, 1) * Math.PI)) : 0), loeffel, -58 + 62 * lf) : ""));
    // Nachbarin: spaziert durch die offene Tür
    let n_ = ""; if (f >= LAUF) { const a = TA[0] + 2.5 * B, b = 1184, d = 246 - LAUF, v = anteil(f, LAUF, d), x = mische(a, b, v), geht = Math.min(1, v * 12, (1 - v) * 12), steht = weich(f, 246, 8), wk = 9 * Math.sin(f * 0.33); n_ = wesen({ x, y: E + 14, b: B, h: HZ, bein: 40 * weich(f, LAUF - 1, 6), beine: tritte(x - a, 46, 14, geht), hoch: 3 * Math.abs(Math.sin((x - a) / 46 * Math.PI)) * geht, koerper: zelle(WEISS, "froh", { g: 0.58 }), arme: [[-B / 2 - 14, -10], [mische(B / 2 + 14 + 14 * Math.sin((x - a) / 46 * Math.PI), B / 2 + 22 + wk, steht), mische(-14, -104, steht)]] }); }
    setze(this.hinten, ""); this.tab.after(this.hinten); setze(this.hinten, n_);
  }
};


/* ---- 513 Zahlen aus der Schublade ---------------------------------------- */
const p54Schublade = {
  n: 270, F: [800, 150, 640, 590],
  baue(svg) {
    const id = "p54h-r", [x, y, b, h] = this.F, D = 74;
    // Stadt vor dem Fenster: helle Häuser, hinten kleiner
    let st = ""; const haus_ = (X, Y, B_, H_, art, k) => { let q = eck(X, Y - H_, B_, H_, WEISS, 3.5); q += art === 0 ? vieleck([[X - 8, Y - H_], [X + B_ / 2, Y - H_ - B_ * 0.42], [X + B_ + 8, Y - H_]], `url(#${id})`, 3.5) : art === 1 ? eck(X - 6, Y - H_ - 12, B_ + 12, 12, WEISS, 3.5) : vieleck([[X + B_ * 0.2, Y - H_], [X + B_ * 0.5, Y - H_ - 96], [X + B_ * 0.8, Y - H_]], WEISS, 3.5); for (let j = 0; j < Math.floor((H_ - 20) / 40); j++) for (let i = 0; i < Math.floor((B_ - 14) / 32); i++) q += eck(X + 14 + i * 32, Y - H_ + 18 + j * 40, 16, 22, (i + j + k) % 3 ? WEISS : `url(#${id})`, 3); return q; };
    [[x - 10, 80, 150, 1], [x + 78, 96, 190, 0], [x + 186, 70, 130, 1], [x + 268, 90, 250, 2], [x + 372, 104, 160, 0], [x + 486, 80, 210, 1], [x + 574, 100, 140, 0]].forEach(([X, B_, H_, a], k) => { st += haus_(X, y + h - 40, B_, H_, a, k); });
    [[x + 20, 130, 96, 0], [x + 196, 150, 70, 1], [x + 400, 120, 90, 0], [x + 540, 140, 80, 1]].forEach(([X, B_, H_, a], k) => { st += haus_(X, y + h + 10, B_, H_, a, k + 1); });
    svg.innerHTML = grund(id, `<defs><clipPath id="p54h-f"><rect x="${x}" y="${y}" width="${b}" height="${h}"/></clipPath></defs>${eck(-10, -10, W + 20, D + 4, `url(#${id})`, 5)}${NATUR.platte(60, 1860, 928, { tiefe: 130 })}
      <g clip-path="url(#p54h-f)">${NATUR.wolke(x + 150, y + 130, 150, { form: 0, strich: 3.5 })}${NATUR.wolke(x + 470, y + 90, 120, { form: 2, strich: 3.5 })}${st}<g></g></g>${`<path fill-rule="evenodd" d="M${x - 22},${y - 22}h${b + 44}v${h + 44}h${-b - 44}ZM${x},${y}v${h}h${b}v${-h}Z"${strichArt(5, WEISS)}/>`}${eck(x - 46, y + h + 22, b + 92, 24, WEISS, 5)}<g></g><g></g><g></g><g></g>`);
    this.stadt = svg.querySelector("g[clip-path] > g:last-child"); [this.fluegel, this.schrank, this.zahlen, this.wer] = [...svg.children].filter(q => q.tagName === "g").slice(-4);
    const G = 4.2, X0 = 1790, X1 = 1530; this.G = G; this.AUF = 142; const LOS = 62, d = gangdauer(X0 - X1, { g: G });
    this.person = person({ wer: "dutt", g: G, x: X0, y: 916, blick: 270, saat: 5, wege: [{ ab: LOS, geh: X1 }], haltung: [[30, 9, { seh: [0, -0.9], kopf: { neig: -9 }, augen: "gross", mund: "o", brauen: "hoch" }], [LOS + 6, 10, { augen: "punkt", mund: "laecheln", brauen: "" }], [this.AUF + 34, 12, { mund: "lachen", augen: "froh", kopf: { neig: -6 } }]] }); this.DA = LOS + d;
    // Ziffern: Reihenfolge, Platz an der Decke, Platz über der Stadt
    this.Z = [..."3170529486"].map((c, i) => ({ c, ab: 34 + i * 9, decke: [185 + 124 * ((i * 7 + 2) % 10), 246 + 22 * zufall(i)], raus: [x + 60 + ((i * 233) % 540), y + 120 + ((i * 97) % 190)], frei: 0 })); [...this.Z].sort((a, q) => q.decke[0] - a.decke[0]).forEach((z, i) => { z.frei = this.AUF + 10 + i * 7; });
  },
  zeige(f) {
    const [x, y, b, h] = this.F, { AUF, G } = this, id = "p54h-r", SX = 140, SY = 420, SB = 430, FH = 156, zu = 0;
    // Schrank: die oberste Schublade ruckelt, geht einen Spalt auf, dann weiter
    const ruck = f > 8 && f < 30 ? 3 * Math.sin(f * 2) : 0, auf = 0.45 * weich(f, 24, 8) + 0.55 * weich(f, 52, 14), front = (Y, offen) => { const e = 14 * offen, dy = 62 * offen; return (offen > 0 ? vieleck([[SX + 22, Y + 4], [SX + SB - 22, Y + 4], [SX + SB - 14 + e, Y + dy + 12], [SX + 14 - e, Y + dy + 12]], `url(#${id})`, 5) : ""); }, blende = (Y, offen) => { const e = 14 * offen, dy = 62 * offen; return eck(SX + 18 - e, Y + dy, SB - 36 + 2 * e, FH - 14, WEISS, 5) + eck(SX + SB / 2 - 46, Y + dy + 56, 92, 22, `url(#${id})`, 5); };
    // Ziffern steigen am Faden, stoßen an die Decke, treiben hinaus und werden über der Stadt kleiner
    let hinter = "", drin = "", aussen = "";
    this.Z.forEach((z, i) => {
      const t = f - z.ab; if (t < 0) return; const sx = SX + 90 + ((i * 131) % 260), a = weichU(t / 44), bumm = t > 40 ? 10 * feder(f, z.ab + 40, 0.4, 9) : 0, w = Math.sin(f * 0.09 + i * 1.7), o = anteil(f, z.frei, 46), oo = weichU(o), FX = x + b * 0.45, FY = y + h * 0.42;
      let X = mische(sx, z.decke[0], a * a) + 9 * w, Y = mische(SY + 160, z.decke[1], a) + bumm + 4 * Math.sin(f * 0.11 + i), g = 150;
      if (o > 0) { const v1 = weichU(Math.min(o / 0.55, 1)), v2 = weichU((o - 0.45) / 0.55); X = mische(mische(X, FX + 60 * w, v1), z.raus[0] + 8 * w, v2); Y = mische(mische(Y, FY, v1), z.raus[1] + 6 * Math.sin(f * 0.07 + i), v2); g = mische(150, 74, oo); }
      const k = g / 150, faden = linie(`M0,0q${r1(14 * w)},${r1(34 * k)} ${r1(4 * w)},${r1(62 * k)}t${r1(-8 * w)},${r1(44 * k)}`, 3), q = an(X, Y, faden + zeichenwesen(z.c, g, { fill: z.c === "7" ? GRUEN : WEISS, by: o > 0 ? 0.3 : -0.8, bx: o > 0 ? 0.6 : 0, zu: blinzelt(f, i), froh: o >= 1, w: mische(5, 3.5, oo) }), 7 * w);
      if (o > 0.5) aussen += q; else if (t < 16) hinter += q; else drin += q;
    });
    setze(this.stadt, aussen);
    setze(this.schrank, `<g transform="translate(${r1(ruck)} 0)">${eck(SX, SY, SB, 3 * FH + 22, WEISS, 6)}${eck(SX - 14, SY - 22, SB + 28, 24, WEISS, 5)}${linie(`M${SX + 40},${SY + 3 * FH + 22}v22M${SX + SB - 40},${SY + 3 * FH + 22}v22`, 14)}${blende(SY + 16 + FH, 0)}${blende(SY + 16 + 2 * FH, 0)}${front(SY + 16, auf)}<clipPath id="p54h-s"><rect x="0" y="0" width="${W}" height="${r1(SY + 16 + 62 * auf + 6)}"/></clipPath><g clip-path="url(#p54h-s)">${hinter}</g>${blende(SY + 16, auf)}</g>`);
    setze(this.zahlen, drin);
    // Fensterflügel: links angeschlagen, schwingt in den Raum
    const s = weich(f, AUF, 26), wi = s * 2.0, br = Math.cos(wi), tief = Math.sin(wi), rx = x + b * br * (br < 0 ? 0.62 : 1), e = 46 * tief, P = [[x, y], [rx, y - e], [rx, y + h + e * 0.8], [x, y + h]], inn = (u, v) => [mische(x, rx, u), mische(mische(y, y - e, u), mische(y + h, y + h + e * 0.8, u), v)];
    const griff = inn(0.965, 0.72), ab = Math.max(Math.abs(br), 0.12); setze(this.fluegel, `<path fill-rule="evenodd" d="M${P.map(q => ecken([q])).join("L")}ZM${[[0.06, 0.06], [0.94, 0.06], [0.94, 0.94], [0.06, 0.94]].map(q => ecken([inn(...q)])).join("L")}Z"${strichArt(5, WEISS)}/>` + linie(`M${ecken([inn(0.06, 0.5)])}L${ecken([inn(0.94, 0.5)])}M${ecken([inn(0.5, 0.06)])}L${ecken([inn(0.5, 0.94)])}`, 9) + linie(`M${ecken([inn(0.2, 0.3)])}L${ecken([inn(0.36, 0.16)])}`, 3.5) + (br > 0 || true ? an(griff[0], griff[1], eck(-6, -8, 12, 44, WEISS, 4), 90 * weich(f, AUF - 8, 8) * (1 - s)) : "")); void ab; void zu;
    // Person: staunt, geht ans Fenster, dreht den Griff, stößt den Flügel auf, winkt nach
    let p = this.person(f); const st = MENSCH.stelle(p), fasst = weich(f, this.DA - 2, 10) * (1 - weich(f, AUF + 6, 12)), wink = weich(f, AUF + 40, 12), wk = 0.17 * Math.sin((f - AUF - 40) * 0.32), hg = [griff[0] + 4, griff[1] + 14], sch = st.schulter[1], rw = Math.min(31 * G / Math.hypot(hg[0] - sch[0], hg[1] - sch[1]), 1), hf = [mische(sch[0], hg[0], rw), mische(sch[1], hg[1], rw)], nah = 1, H0 = st.haende[nah];
    if (fasst > 0 || wink > 0) { const w = Math.PI * 0.79 + wk, ziel = fasst > 0 ? hf : [st.schulter[1][0] + 33 * G * Math.cos(w), st.schulter[1][1] - 33 * G * Math.sin(w)], m = Math.max(fasst, wink), arme = [...p.arme]; arme[nah] = { zu: [mische(H0[0], ziel[0], m), mische(H0[1], ziel[1], m)], hand: fasst > 0.5 && f < AUF + 6 ? "faust" : "offen", lage: "vorn" }; p = { ...p, arme }; }
    setze(this.wer, mal(p));
  }
};


/* ---- 514 Post aus der Freiheit ------------------------------------------- */
const p54Karte = {
  n: 246, X0: 500, Y0: 270, B: 230, H: 144,
  baue(svg) {
    const id = "p54i-r", a = 400, b = 1520, o = 30, u = 890, e = 110;
    svg.innerHTML = grund(id, `<g>${vieleck([[a, o], [b - e, o], [b, o + e], [b, u], [a, u]], WEISS, 6)}${vieleck([[b - e, o], [b - e, o + e], [b, o + e]], `url(#${id})`, 6)}${eck(500, 78, 380, 14, INK, 0)}${eck(500, 800, 700, 14, INK, 0)}${eck(500, 838, 560, 14, INK, 0)}${eck(710, 138, 500, 52, WEISS, 5)}</g><g></g><clipPath id="p54i-s"><rect x="0" y="164" width="${W}" height="${H}"/></clipPath><g></g>${`<path d="M734,164H1186"${strichArt(12)}/>`}<g></g>`);
    [this.seite, this.tab, this.schlitz, this.vorn] = [...svg.children].filter(q => q.tagName === "g").slice(-4);
    // Stadtplan: Häuserblocks zwischen Straßen, Fluss, Park; der Weg des grünen Punkts liegt auf den Straßen
    const kx = 480, ky = 310; let k = eck(-kx / 2, -ky / 2, kx, ky, WEISS, 5); const xs = [-226, -150, -62, 34, 122, 226], ys = [-141, -66, 12, 78, 141];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { if (i === 3 && j === 1) { k += eck(xs[i] + 7, ys[j] + 7, xs[i + 1] - xs[i] - 14, ys[j + 1] - ys[j] - 14, `url(#${id})`, 3); continue; } const x = xs[i] + 7, y = ys[j] + 7, w = xs[i + 1] - xs[i] - 14, h = ys[j + 1] - ys[j] - 14; k += (i * 3 + j) % 4 === 0 ? eck(x, y, w * 0.45, h, WEISS, 3) + eck(x + w * 0.55, y, w * 0.45, h, WEISS, 3) : eck(x, y, w, h, WEISS, 3); }
    const fl = "M-240,104C-150,60 -120,120 -40,84S60,150 130,112S210,60 240,70"; k += `<clipPath id="p54i-k"><rect x="${-kx / 2 + 2}" y="${-ky / 2 + 2}" width="${kx - 4}" height="${ky - 4}"/></clipPath><g clip-path="url(#p54i-k)"><path d="${fl}" fill="none" stroke="${INK}" stroke-width="30"/><path d="${fl}" fill="none" stroke="${WEISS}" stroke-width="22"/></g>` + eck(-kx / 2, -ky / 2, kx, ky, "none", 5);
    this.karte = k; this.route = [[-150, 12], [-62, 12], [-62, -66], [34, -66], [34, 12]]; this.frei = [1, 1];
  },
  zeige(f) {
    const { X0, Y0, B, H: HZ, route } = this, EIN = 18, FALL = 44, DA = 76, GR = 100;
    // Karte rutscht durch den Schlitz, segelt pendelnd herab, wird gefasst und nach vorn geholt
    const s = weich(f, EIN, FALL - EIN), v = anteil(f, FALL, DA - FALL), pend = Math.sin(v * Math.PI * 2.4) * (1 - v), gross = weich(f, GR, 22), MX = X0 + 2 * B, MY = Y0 + 1.5 * HZ, kx = MX + 90 * pend, ky = f < FALL ? mische(-10, 330, s) : mische(330, MY + 6, v * v * 0.6 + v * 0.4), kw = f < FALL ? 0 : 13 * Math.cos(v * Math.PI * 2.4) * (1 - v) * Math.min(v * 6, 1) - 3 * gross, kg = 0.92 + 0.38 * gross, atem = f > GR + 22 ? 0.006 * Math.sin((f - GR) * 0.12) : 0;
    // Zellen schauen erst aneinander vorbei, dann alle auf die Karte; sie rücken zusammen und fassen an
    const sieht = weich(f, EIN + 4, 12), eng = weich(f, 84, 24), fass = weich(f, 72, 12), jubel = f > 176; let t = "", arme = "";
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
      let x = X0 + (i + 0.5) * B, y = Y0 + (j + 1) * HZ; const leer = i === 1 && j === 1; if (leer) { t += eck(x - B / 2, y - HZ, B, HZ, "url(#p54i-r)", 5); continue; }
      const dx = kx - x, dy = ky - (y - HZ / 2), l = Math.hypot(dx, dy) || 1, weit = [i === 0 ? -1 : i === 3 ? 1 : 0, j - 1], hebt = jubel ? 7 * Math.max(Math.sin((f - 176) * 0.3 + i * 0.9 + j), 0) : 0;
      x += eng * (weit[0] * (i === 0 || i === 3 ? 46 : 0) + (i === 1 ? -8 : i === 2 ? 8 : 0)); y += eng * weit[1] * 56 - hebt; const kipp = eng * 5 * (weit[0] * (j - 1) * -1 + (i === 1 ? -0.4 : i === 2 ? 0.4 : 0) * (j - 1));
      const traurig = f < EIN + 6, mund = traurig ? (i + j) % 2 ? "traurig" : "ruhig" : f < DA + 26 ? "gross" : f < 150 ? (i + j) % 3 ? "ruhig" : "gross" : "froh", versatz = [0, eng * weit[1] * 26];
      t += an(x, y - HZ / 2, `<g transform="translate(0 ${HZ / 2})">${eck(-B / 2, -HZ, B, HZ, WEISS, 5)}${gesicht(eng * weit[0] * 30, -HZ * 0.62 + versatz[1], 0.8, mund, mische(0.5 * Math.sin(f * 0.06 + i), dx / l, sieht), mische(0, dy / l, sieht), blinzelt(f, i * 2 + j * 5), 40)}</g>`, kipp);
      // Die Nachbarn halten die Karte am Rand: seitlich mit Armen, oben und unten nur mit den Händen
      const rand = 240 * kg, hr = 155 * kg, halt = j === 1 && (i === 0 || i === 3) ? [[weit[0] * (rand - 6), -34], [weit[0] * (rand - 6), 40]] : i === 1 || i === 2 ? j === 1 ? [] : [[(i === 1 ? -1 : 1) * 70, weit[1] * hr], [(i === 1 ? -1 : 1) * 104, weit[1] * hr]] : [];
      if (fass > 0) halt.forEach(([hx, hy], n) => { const a0 = [x + (weit[0] && j === 1 ? -weit[0] * B / 2 : 0), y - HZ / 2 + (j === 1 ? (n ? 34 : -34) : -weit[1] * HZ / 2)], z = [mische(a0[0], kx + hx, fass), mische(a0[1], ky + hy, fass)]; arme += (j !== 1 ? "" : linie(`M${ecken([a0])}Q${ecken([[(a0[0] + z[0]) / 2 + (j === 1 ? 0 : 22), (a0[1] + z[1]) / 2 + (j === 1 ? 16 : 0)]])} ${ecken([z])}`, 6)) + (fass > 0.95 ? `<circle cx="${r1(z[0])}" cy="${r1(z[1])}" r="8"${strichArt(4.5, WEISS)}/>` : ""); });
    }
    setze(this.tab, t);
    // Grüner Punkt: erst ruhig, dann läuft er die Straßen entlang und winkt am Platz
    const LAUF = 128, ENDE = 178, w = route.length - 1, q = weich(f, LAUF, ENDE - LAUF) * w, i = Math.min(Math.floor(q), w - 1), u = q - i, px = mische(route[i][0], route[i + 1][0], u), py = mische(route[i][1], route[i + 1][1], u), hop = f < LAUF || f >= ENDE ? 9 * Math.abs(Math.sin(Math.max(f - DA, 0) * 0.17)) * (f > ENDE + 40 ? 0.4 : 1) * (f > DA ? 1 : 0) : 5 * Math.abs(Math.sin(f * 0.6)), wk = 5 * Math.sin(f * 0.4), win = weich(f, ENDE, 10), R = 25, welle = anteil((f - DA) % 34, 0, 26);
    let spur = `M${route[0]}`; for (let k = 1; k <= i; k++) spur += `L${route[k]}`; spur += `L${r1(px)},${r1(py)}`;
    const punkt = (f > DA && f < LAUF ? `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(R + 26 * welle)}"${strichArt(3.5 * (1 - welle) + 0.5)}/>` : "") + an(px, py - hop, linie(`M-22,6Q-38,${r1(mische(20, 4, win))} ${r1(mische(-40, -42 - wk, win))},${r1(mische(26, -26, win))}M22,6Q38,${r1(mische(20, 4, win))} ${r1(mische(40, 42 + wk, win))},${r1(mische(26, -26, win))}`, 5) + `<circle r="${R}"${strichArt(5, GRUEN)}/>` + gesicht(0, -5, 0.42, win > 0.5 ? "froh" : "ruhig", 0, 0, blinzelt(f, 4), 24));
    const karte = an(kx, ky, this.karte + (f > LAUF ? `<path d="${spur}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="9 8"/>` : "") + punkt, kw, kg + atem);
    const imSchlitz = f < FALL + 2; setze(this.schlitz, imSchlitz && f >= EIN ? `<g clip-path="url(#p54i-s)">${karte}</g>` : ""); setze(this.vorn, imSchlitz ? "" : karte + arme);
  }
};

/* ---- 842 Festgefroren: dieselbe Seite aus Eis, ohne Lampe -------------------------
   schieben: Eine Person drückt gegen einen Buchstaben, keiner bewegt sich. hauchen: Tief im Eis steht ein Wort mit Tippfehler. */
const p54Fest = {
  n: 210, TEXTE: { fehler: "KRUSPLAN" },
  baue(svg, variante) {
    const id = "p54f-r", B = 900, h = this.haucht = variante === "hauchen", x0 = h ? 300 : 380, x1 = h ? 1180 : 1060, top = 130;
    this.x1 = x1; this.wer = {}; let s = NATUR.platte(150, 1790, B, { tiefe: 130 });
    const vorn = `M${x0},${B + 20}V${top + 40}Q${x0},${top} ${x0 + 40},${top}H${x1 - 40}Q${x1},${top} ${x1},${top + 40}V${B + 20}Z`; s += `<path d="${vorn}" transform="translate(40 -26)"${strichArt(5, `url(#${id})`)}/><path d="${vorn}"${strichArt(6, WEISS)}/>`;
    const X = x1 - 40; s += linie(`M${x0 + 40},270l80,-94M${x0 + 40},324l126,-148M${X - 60},470l58,-68M${X - 94},556l92,-108M${x0 + 34},830l84,-98M${x0 + 330},176l30,38l-22,40M${x0 + 420},850l36,-34l34,20`, 3.5);
    svg.innerHTML = grund(id, s + "<g></g><g></g>"); [this.innen, this.g] = [...svg.children].filter(q => q.tagName === "g").slice(-2);
  },
  zeige(f) {
    const B = 924, G = 256, x1 = this.x1; let s = "", v = "";
    if (!this.haucht) {
      const D = [34, 74, 114], druck = D.reduce((a, d) => a + (f >= d && f < d + 24 ? Math.sin(Math.PI * (f - d) / 24) : 0), 0), zitt = i => 1.8 * Math.sin(f * 1.9 + i * 2) * ((f + 9 * i) % 40 < 20 ? 1 : 0), schaut = weich(f, 12, 8);
      [["a", 500, 350, -12], ["B", 690, 380, 8], ["c", 860, 340, -7], ["D", 510, 660, 11], ["e", 700, 690, -15]].forEach(([c, x, y, w], i) => { s += an(x + zitt(i), y + 0.3 * G, zeichenwesen(c, G, { bx: 0.9 * schaut, by: 0.2 * schaut, zu: blinzelt(f, i), gross: 1.1 }), w); });
      // der letzte schaut halb aus dem Eis heraus und sitzt trotzdem fest
      v += an(x1 - 34 + 1.5 * druck * Math.sin(f * 2.2), 700, zeichenwesen("F", 300, { bx: 0.9 * schaut, by: -0.2, zu: druck > 0.3 || blinzelt(f, 7), gross: 1.1 }), 4) + linie(`M${x1 - 128},726q30,-16 62,-4t66,-8M${x1 - 118},492q34,14 60,2t58,6`, 4);
      const XP = x1 + 186, g = 4.3, hand = [[x1 + 62, 600], [x1 + 58, 648]], Y = B + 26;
      this.wer.a ??= person({ wer: "locs", g, x: XP, y: Y, blick: 270, saat: 4, haltung: [[0, 0, { augen: "punkt", mund: "laecheln", arme: hand.map(zu => ({ zu, hand: "offen" })) }], ...D.flatMap(d => [[d, 8, { lehne: 15, augen: "kneifen", mund: "gepresst", brauen: "tief" }], [d + 24, 8, { lehne: 5, augen: "punkt", mund: "o", brauen: "sorge" }]]), [142, 12, { lehne: 0, arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }], mund: "gerade", brauen: undefined }], [168, 12, { arme: [{ winkel: [32, 74], hand: "offen" }, { winkel: [32, 74], hand: "offen" }], augen: "punkt", brauen: "hoch", mund: "schief", seh: [0.6, -0.2] }]], wege: [{ ab: 154, dreh: 330, n: 14 }] });
      v += mal(this.wer.a(f)) + D.map(d => f >= d + 4 && f < d + 18 ? linie(`M${x1 + 40},530l22,-30M${x1 + 72},548l34,-18M${x1 + 10},516l4,-36`, 5) : "").join("");
    } else {
      // das Wort liegt tief: versetzte Kontur dahinter, davor Risse im Eis
      const T = (dx, dy, art) => `<text x="${740 + dx}" y="${590 + dy}" text-anchor="middle" font-family="Space Mono" font-weight="700" font-size="150" letter-spacing="4" ${art}>${this.TEXTE.fehler}</text>`;
      s += T(16, -11, `fill="url(#p54f-r)" stroke="${INK}" stroke-width="3"`) + T(0, 0, `fill="${WEISS}" stroke="${INK}" stroke-width="5"`) + linie("M380,440l64,44l-14,40M1000,700l-60,-34l-46,22M600,720l34,-30l50,16", 3.5);
      const XP = x1 + 170, g = 4.8, Y = B + 26, H1 = 44, mund = [XP - 88, Y - 62 * g];
      // Hauch: Wölkchen ziehen zum Eis, dort bleibt kurz ein Beschlag, der wieder verschwindet
      for (let i = 0; i < 4; i++) { const t = (f - H1 - i * 6) / 24; if (t > 0 && t < 1) v += NATUR.wolke(mische(mund[0], x1 - 30, t), mund[1] + 14 * i * t - 10, 40 + 62 * t, { strich: 4 }); }
      const b = weich(f, H1 + 20, 16) * (1 - weich(f, 116, 40)); if (b > 0.3) s += [[1040, 610, 86], [968, 650, 62], [1096, 560, 64], [1090, 668, 58]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r1(r * b)}" fill="${INK}"/>`).join("") + [[1040, 610, 86], [968, 650, 62], [1096, 560, 64], [1090, 668, 58]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r1(Math.max(r * b - 4, 0))}" fill="${PAPIER}"/>`).join("");
      if (f > 150) { const t = f - 150, y = 700 + 0.5 * t * t; if (y < B - 10) s += tropfen(1030, y, 11); else if (f < 182) s += linie(`M1004,${B - 8}l-14,-16M1056,${B - 8}l14,-16M1030,${B - 14}v-20`, 5); }
      this.wer.b ??= person({ wer: "locs", g, x: XP, y: Y, blick: 270, saat: 4, wege: [{ ab: 172, dreh: 330, n: 14 }], haltung: [[0, 0, { mund: "ruhig", seh: [0.6, 0] }], [18, 14, { lehne: -5, kopf: { neig: -10 }, mund: "o", brauen: "hoch" }], [H1 - 4, 10, { lehne: 13, kopf: { neig: 4 }, mund: "staunen", augen: "zu", brauen: undefined }], [84, 14, { lehne: 0, kopf: { neig: 0 }, mund: "gerade", augen: "punkt", seh: [0.6, 0] }], [104, 14, { arme: [{ zu: [XP - 16.5 * g * 0.3, Y - 36 * g], hand: "faust" }, { winkel: [8, 14] }] }], [150, 8, { seh: [0.5, 0.8], kopf: { neig: 8 } }], [172, 14, { seh: [0, 0], kopf: { neig: 0 }, mund: "schief", brauen: "hoch", arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }] }]] });
      v += mal(this.wer.b(f));
    }
    setze(this.innen, s); setze(this.g, v);
  },
  varianten: { schieben: "Person schiebt an einem Buchstaben", hauchen: "Wort mit Tippfehler tief im Eis" }
};
Object.assign(EFFEKTE, { p54Fest });

Object.assign(EFFEKTE, { p54Goldfisch, p54Balken, p54Eis, p54Deckel, p54Laufrad, p54Entlassung, p54Loeffel, p54Schublade, p54Karte });
}
