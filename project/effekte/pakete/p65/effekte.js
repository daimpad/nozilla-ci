/* Paket 65: Dinge bekommen ein Gesicht (626 bis 636). Erst ein gewöhnliches Ding, dann schlägt es die Augen auf.
   Mimik aus miene(): Lider, Brauen, Blick und Mund laufen stufenlos. Personen aus MENSCH, große Hände aus handZeichnen. */
"use strict";
{
const strichArt = (w, fill = "none") => ` fill="${fill}" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
const linie = (d, w = 5, fill = "none") => `<path d="${d}"${strichArt(w, fill)}/>`;
const eck = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(b, 0))}" height="${r1(Math.max(h, 0))}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"` : ""}/>`;
const vieleck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"` : ""}/>`;
/* helle Linie auf schwarzer Fläche */
const hell = (d, w = 5) => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(r, 0))}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ""}/>`;
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const an = (x, y, innen, dreh = 0, sx = 1, sy = sx) => `<g transform="translate(${r1(x)} ${r1(y)})${dreh ? ` rotate(${dreh.toFixed(2)})` : ""}${sx !== 1 || sy !== 1 ? ` scale(${sx.toFixed(4)} ${sy.toFixed(4)})` : ""}">${innen}</g>`;
/* Rohr, Kabel oder Stiel: heller Zug mit Tinte zu beiden Seiten */
const rohr = (d, b, w = 5, fill = WEISS) => `<path d="${d}"${strichArt(b)}/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${b - 2 * w}" stroke-linejoin="round" stroke-linecap="round"/>`;

/* ---- Mimik ----
   Eine Miene ist ein Satz Zahlen, jede läuft stufenlos: auf (Lider, 0 zu bis 1), bx, by (Blick), wange (unteres Lid, 1 lacht),
   braue (Winkel, + zornig, − besorgt), bl (Länge der Braue, 0 keine), bh (Höhe), mb (halbe Breite des Munds), mk (Bogen, + lächelt),
   mo (offen 0 bis 1), rot (Wangen im Raster), da (0 kein Gesicht, 1 da). */
const RUHIG = { auf: .86, bx: 0, by: 0, wange: 0, braue: 0, bl: 0, bh: 0, mb: 17, mk: .25, mo: 0, rot: 0, da: 1, aufl: 1 };
const MIENE = {
  ruhig: {}, froh: { wange: .5, mk: .85, mb: 23, auf: 1 }, lacht: { auf: 0, wange: 1, mk: .9, mb: 26, mo: .85 }, selig: { auf: 0, wange: 1, mk: .7, mb: 20 },
  staunt: { auf: 1.12, bl: 1, bh: 1, mb: 9, mk: 0, mo: .7 }, angst: { auf: 1.15, bl: 1, braue: -20, bh: .7, mb: 18, mk: -.8, mo: .35 }, kneift: { auf: 0, wange: .35, bl: 1, braue: 12, bh: -.5, mb: 20, mk: -.5 },
  grimmig: { auf: .62, bl: 1, braue: 18, bh: -.35, mb: 20, mk: -.55 }, traurig: { auf: .66, bl: 1, braue: -18, bh: .2, mb: 15, mk: -.7 }, skeptisch: { auf: .55, bl: 1, braue: 4, bh: .1, mb: 14, mk: -.1 },
  verlegen: { auf: .8, bl: 1, braue: -14, bh: .5, mb: 11, mk: -.25, rot: 1 }, muede: { auf: .34, mb: 12, mk: -.15 }, schlaeft: { auf: 0, mb: 9, mk: .15 }, gaehnt: { auf: 0, wange: .2, mb: 15, mk: 0, mo: 1.25, bl: 1, bh: .8, braue: -8 }, singt: { auf: 0, wange: .9, mb: 12, mk: .1, mo: 1, bl: 1, bh: .7, braue: -8 }
};
const mimik = (...t) => Object.assign({}, RUHIG, ...t.map(q => typeof q === "string" ? { bl: 0, bh: 0, braue: 0, mo: 0, wange: 0, rot: 0, ...MIENE[q] } : q));
/* Spielplan: mime(Anfang, [[ab, Dauer, "froh" | {…} | f => ({…})], …]); jede Angabe geht aus der vorigen hervor. Dazu der Lidschlag */
function mime(anfang, plan, saat = 1) {
  return f => {
    let p = mimik(...[].concat(anfang));
    for (const [ab, n, z] of plan) { if (f < ab) break; const q = typeof z === "function" ? z(f) : z, ziel = Array.isArray(q) ? mimik({ da: 1 }, ...q) : typeof q === "string" ? mimik({ bx: p.bx, by: p.by, da: 1 }, q) : { ...p, ...q }, u = n ? weichU((f - ab) / n) : 1; const m = {}; for (const k in ziel) m[k] = mische(p[k], ziel[k], u); p = m; }
    const b = (f + 41 * saat) % 97; if (b < 5) p = { ...p, auf: p.auf * [.5, .05, 0, .2, .7][Math.floor(b)] };
    return p;
  };
}
/* Teil einer Kreisscheibe zwischen zwei Höhen: So schieben sich die Lider über Auge und Pupille */
function scheibe(cx, cy, r, yo, yu, bo = 0, bu = 0) {
  const o = Math.min(Math.max(yo - cy, -r), r), u = Math.min(Math.max(yu - cy, -r), r); if (u - o < .4) return "";
  const xo = Math.sqrt(Math.max(r * r - o * o, 0)), xu = Math.sqrt(Math.max(r * r - u * u, 0)), z = v => Math.round(v * 10) / 10;
  return `M${z(cx - xo)} ${z(cy + o)}A${z(r)} ${z(r)} 0 0 0 ${z(cx - xu)} ${z(cy + u)}Q${z(cx)} ${z(cy + u - 2 * bu)} ${z(cx + xu)} ${z(cy + u)}A${z(r)} ${z(r)} 0 0 0 ${z(cx + xo)} ${z(cy + o)}Q${z(cx)} ${z(cy + o - 2 * bo)} ${z(cx - xo)} ${z(cy + o)}Z`;
}
/* Gesicht: (x, y) Mitte zwischen den Augen, g Größe (1: Augen 44 breit), ab halber Augenabstand; raster: Kennung für die Wangen */
function miene(x, y, g, p, { ab = 31, w = Math.max(4.6 * Math.sqrt(g), 2.6), raster, mund = 44, r: R0 = 21, fill = WEISS } = {}) {
  const da = Math.min(p.da, 1); if (da <= .02) return "";
  const r = R0 * g * Math.min(1, .55 + .45 * da) * (p.auf > 1 ? p.auf : 1); let s = "";
  for (const q of [-1, 1]) {
    const cx = x + q * ab * g, auf = Math.min(p.auf * (q < 0 ? p.aufl : 1), 1) * weichU((da - .25) / .75), dw = -q * p.braue * .7, yo = -r + 2 * r * (1 - auf) * .64, yu = r - 2 * r * (1 - auf) * .36 - p.wange * .5 * r;
    if (p.rot > .05 && raster) s += `<ellipse cx="${r1(cx + q * 12 * g)}" cy="${r1(y + 34 * g)}" rx="${r1(15 * g * p.rot)}" ry="${r1(9 * g * p.rot)}" fill="url(#${raster})"/>`;
    if (yu - yo < .2 * r) s += linie(`M${r1(cx - .92 * r)},${r1(y + .1 * r)}Q${r1(cx)},${r1(y + mische(.75, -1.5, weichU(p.wange)) * r)} ${r1(cx + .92 * r)},${r1(y + .1 * r)}`, w * 1.15);
    else { const c = Math.cos(-dw * Math.PI / 180), n = Math.sin(-dw * Math.PI / 180), px = p.bx * .5 * r, py = p.by * .5 * r, qx = px * c - py * n, qy = px * n + py * c, bo = .16 * r * Math.min((yo + r) / (.4 * r), 1), bu = .2 * r * Math.min((r - yu) / (.4 * r), 1), pu = scheibe(qx, qy, r * .46, yo - bo * .8, yu - bu * .8); s += an(cx, y, `<path d="${scheibe(0, 0, r, yo, yu, bo, bu)}"${strichArt(w, fill)}/>${pu ? `<path d="${pu}" fill="${INK}"/>` : ""}`, dw); }
    if (p.bl > .05) { const a = -q * p.braue * Math.PI / 180, l = 19 * g * p.bl * da, by = y - r - (9 + 9 * p.bh) * g; s += linie(`M${r1(cx - l * Math.cos(a))},${r1(by - l * Math.sin(a))}Q${r1(cx)},${r1(by - 5 * g)} ${r1(cx + l * Math.cos(a))},${r1(by + l * Math.sin(a))}`, w * 1.25); }
  }
  if (p.mb < .5) return s;
  const X = x + 5 * g * p.bx, Y = y + mund * g + 2 * g * p.by, b = p.mb * g * da, k = p.mk * 17 * g, o = p.mo * 27 * g * da, y0 = Y - k * .5;
  if (o < 2.5 * g) s += linie(`M${r1(X - b)},${r1(y0)}Q${r1(X)},${r1(y0 + 2 * k)} ${r1(X + b)},${r1(y0)}`, w * 1.1);
  else { const oo = y0 + Math.min(k, 6 * g) * .3 - o * .35, uu = y0 + 1.2 * Math.max(k, 0) + o * 1.25; s += `<path d="M${r1(X - b)},${r1(y0)}C${r1(X - b * .8)},${r1(oo)} ${r1(X + b * .8)},${r1(oo)} ${r1(X + b)},${r1(y0)}C${r1(X + b)},${r1(uu)} ${r1(X - b)},${r1(uu)} ${r1(X - b)},${r1(y0)}Z"${strichArt(w, INK)}/>`; if (o > 11 * g && b > 13 * g) s += `<ellipse cx="${r1(X)}" cy="${r1(y0 + .75 * (uu - y0) - 6 * g)}" rx="${r1(b * .48)}" ry="${r1(Math.min(o, 26 * g) * .17)}" fill="${WEISS}"/>`; }
  return s;
}

/* ---- Körper der Dinge ---- */
/* Dünner Arm mit Fäustling: a Schulter, e Hand, q Seite (−1 links, 1 rechts), bieg Durchhang des Ellbogens */
function arm(a, e, q = 1, w = 6, bieg = 1, hand = 10) {
  const l = Math.hypot(e[0] - a[0], e[1] - a[1]), m = [(a[0] + e[0]) / 2 + q * Math.max(18 - l * .08, 3) * bieg, (a[1] + e[1]) / 2 + Math.max(28 - l * .12, 4) * bieg];
  return linie(`M${ecken([a])}Q${ecken([m])} ${ecken([e])}`, w) + (hand ? kreis(e[0], e[1], hand, WEISS, w * .75) : "");
}
/* Zwei Füße zum zurückgelegten Weg s: Der stehende Fuß bleibt am Ort. S Schrittlänge, hub Höhe, an_ 0 bis 1 blendet zum Stand; gibt je Fuß [dx, hoch] */
const tritte = (s, S, hub, an_ = 1) => [0, .5].map(v => { let p = (s / (2 * S) + v + .25) % 1; if (p < 0) p += 1; return p < .5 ? [an_ * (S / 2 - 2 * S * p), 0] : [an_ * (S * weichU((p - .5) * 2) - S / 2), an_ * hub * Math.sin(Math.PI * (p - .5) * 2)]; });
/* Bein mit Schuh: h Hüfte, e Sohle, r Richtung des Schuhs (−1 bis 1), heb hebt die Ferse */
const bein = (h, e, r = 1, w = 6) => linie(`M${ecken([h])}Q${ecken([[(h[0] + e[0]) / 2 + 5 * r, (h[1] + e[1]) / 2]])} ${ecken([[e[0], e[1] - 6]])}`, w) + `<path d="M${r1(e[0] - 9 + 3 * r)},${r1(e[1])}h${r1(18 + 6 * Math.abs(r))}q3,-11 -9,-12h-9q-9,1 -9,12Z" transform="${r < 0 ? `translate(${r1(2 * e[0])} 0) scale(-1 1)` : ""}"${strichArt(w * .7, WEISS)}/>`;
/* Weg mit Anlauf und Auslauf bei gleichmäßiger Mitte: Anteil 0 bis 1 */
const fahrt = (u, r = .12) => { u = Math.min(Math.max(u, 0), 1); const v = 1 / (1 - r); return u < r ? v * u * u / (2 * r) : u > 1 - r ? 1 - v * (1 - u) ** 2 / (2 * r) : v * (u - r / 2); };
/* Ding auf zwei Beinen: koerper zeichnet um (0, 0) unten Mitte; arme [[x, y] | null] zum Körper; weg zurückgelegte Strecke, geht 0 bis 1 */
function wesen({ x, y, b, h, koerper, vorn = "", beinl = 40, weg: s = 0, S = 46, hub = 14, geht = 0, dir = 1, hoch = 0, neig = 0, arme, schulter = .5, spreiz = .24, w = 6, sy = 1, sx = 1, bieg = [1, 1], tief = 0 }) {
  const yb = y - beinl - hoch + tief - 3 * geht * Math.abs(Math.cos(s / S * Math.PI)), t = geht > 0 ? tritte(s, S, hub, geht) : [[0, 0], [0, 0]], B = b * sx, Hh = h * sy;
  const be = [-1, 1].map((q, i) => bein([x + q * spreiz * B, yb - 3], [x + q * spreiz * B + dir * t[i][0], y - hoch - t[i][1]], dir, w)).join("");
  const ar = arme ? arme.map((z, i) => { const q = i ? 1 : -1, pend = 16 * geht * Math.sin(s / S * Math.PI + i * Math.PI); return arm([q * B / 2, -Hh * schulter], z || [q * (B / 2 + 17) + pend, -Hh * schulter + 46], q, w, bieg[i]); }).join("") : "";
  return be + `<g transform="translate(${r1(x)} ${r1(yb)}) rotate(${neig.toFixed(2)})"><g transform="scale(${sx.toFixed(3)} ${sy.toFixed(3)})">${koerper}</g>${ar}${vorn}</g>`;
}
/* kurze Striche rund um einen Stoß oder ein Staunen */
const knall = (x, y, r, t, n = 6, a0 = 0, a1 = PI2, w = 5) => t <= 0 || t >= 1 ? "" : linie([...Array(n)].map((_, i) => { const a = a0 + (a1 - a0) * (i + .5) / n, i0 = r * (1 + .5 * t), i1 = i0 + r * .55 * (1 - t); return `M${r1(x + i0 * Math.cos(a))},${r1(y + i0 * Math.sin(a))}L${r1(x + i1 * Math.cos(a))},${r1(y + i1 * Math.sin(a))}`; }).join(""), w);
/* Tropfen, Spitze oben */
const tropfen = (x, y, r, w = 3.5, fill = WEISS) => `<path transform="translate(${r1(x)} ${r1(y)})" d="M0,${r1(-1.7 * r)}C${r1(.5 * r)},${r1(-.8 * r)} ${r1(r)},${r1(-.4 * r)} ${r1(r)},${r1(.1 * r)}A${r1(r)},${r1(r)} 0 0 1 ${r1(-r)},${r1(.1 * r)}C${r1(-r)},${r1(-.4 * r)} ${r1(-.5 * r)},${r1(-.8 * r)} 0,${r1(-1.7 * r)}Z"${strichArt(w, fill)}/>`;
/* Häkchen, Mitte (x, y), Breite b; t zeichnet es auf; als Band mit Tinte zu beiden Seiten */
const haken = (x, y, b, t = 1, fill = GRUEN, w = 5, dick = 26) => { if (t <= 0) return ""; const p = [[x - .5 * b, y + .02 * b], [x - .14 * b, y + .36 * b], [x + .5 * b, y - .38 * b]], l1 = .5, l2 = .98, l = t * (l1 + l2), z = l < l1 ? [p[0], [mische(p[0][0], p[1][0], l / l1), mische(p[0][1], p[1][1], l / l1)]] : [p[0], p[1], [mische(p[1][0], p[2][0], (l - l1) / l2), mische(p[1][1], p[2][1], (l - l1) / l2)]]; return rohr("M" + z.map(q => ecken([q])).join("L"), dick, w, fill).replaceAll('stroke-linecap="round"', 'stroke-linecap="butt"').replaceAll('stroke-linejoin="round"', 'stroke-linejoin="miter"'); };
/* Note */
const note = (x, y, g = 1, dreh = 0) => an(x, y, `<ellipse cx="0" cy="0" rx="13" ry="10" transform="rotate(-18)"/>` + linie("M11,-4V-52q4,14 20,20", 5), dreh, g);
function setze(g, svg) { if (g.bild !== svg) { g.bild = svg; g.innerHTML = svg; } }
const ueber = (a, b, t) => ({ von: a, nach: b, t });
const sitzend = (p, u, { vor = 48, sitz = 40 } = {}) => { const fr = Math.sin(p.blick * Math.PI / 180) < 0 ? -1 : 1; return { ...p, huefte: [mische(p.huefte[0], -fr * vor / p.g, u), mische(p.huefte[1], 21.6 - sitz / p.g, u)], lehne: (p.lehne || 0) + 30 * Math.sin(Math.PI * u) }; };
/* n leere Gruppen übereinander */
const lagen = (svg, n) => [...Array(n)].map(() => neu(svg, ""));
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

/* ---- 626 Kitzliges Formular ------------------------------------------------ */
const p65Formular = {
  n: 262, B: 640, OBEN: 84, HOCH: 760, varianten: { drei: "Drei Felder bleiben", sechs: "Elf Felder, sechs fallen, fünf bleiben" },
  baue(svg, variante) {
    svg.innerHTML = grund("p65a-r", NATUR.platte(110, 1810, 1010, { tiefe: 110 }));
    [this.feld, this.blatt, this.vorn, this.hand] = lagen(svg, 4);
    // Hand mit Stift: einmal gezeichnet, danach nur verschoben; der Nullpunkt ist die Spitze
    const h = handZeichnen({ haltung: "stift", ansicht: "seite", g: .74, dreh: -34, strich: 6 }), w = h.stift.winkel, a = Math.abs(w) > 7 ? w * Math.PI / 180 : w, L = 150, c = Math.cos(a), s = Math.sin(a), sp = [h.stift.x - L * c, h.stift.y - L * s], q = (l, b) => [sp[0] + l * c - b * s, sp[1] + l * s + b * c];
    this.stift = an(-sp[0], -sp[1], h.ganz + vieleck([q(4, 0), q(44, -15), q(430, -15), q(430, 15), q(44, 15)], WEISS, 5) + linie(`M${ecken([q(44, -15)])}L${ecken([q(44, 15)])}M${ecken([q(400, -15)])}L${ecken([q(400, 15)])}`, 3.5) + vieleck([q(4, 0), q(18, -6), q(18, 6)], INK, 0) + h.vorn);
    this.stift2 = null; const v = handZeichnen({ haltung: "stift", ansicht: "seite", g: .74, dreh: -34, strich: 6, vor: ["daumen"] }); this.stift = this.stift.replace(/<\/g>$/, v.vorn + "</g>");
    // Felder: x, y, Breite, Höhe; drei bleiben am Schluss, neu geordnet
    this.felder = [[-270, 262, 250, 46], [20, 262, 250, 46], [-270, 336, 120, 46], [-130, 336, 120, 46], [20, 336, 250, 46], [-270, 410, 540, 46], [-270, 484, 170, 46], [-80, 484, 170, 46], [110, 484, 160, 46], [-270, 558, 250, 46], [20, 558, 110, 46], [150, 558, 120, 46], [-270, 632, 540, 46]];
    this.rest = [[-270, 286, 540, 78], [-270, 416, 540, 78], [-270, 546, 540, 78]];
    this.sechs = variante === "sechs";
    if (this.sechs) {   // elf Felder zum Nachzählen; PL: Feld, das fällt, und wo es liegen bleibt
      this.felder = [[-270, 262, 540, 46], [-270, 336, 250, 46], [20, 336, 250, 46], [-270, 410, 250, 46], [20, 410, 250, 46], [-270, 484, 250, 46], [20, 484, 250, 46], [-270, 558, 250, 46], [20, 558, 250, 46], [-270, 632, 250, 46], [20, 632, 250, 46]];
      this.rest = [[-270, 262, 540, 58], [-270, 352, 540, 58], [-270, 442, 540, 58], [-270, 532, 540, 58], [-270, 622, 540, 58]];
      this.fallen = [[320, 978, -5, 2], [1600, 975, 6, 4], [640, 992, 4, 5], [1280, 990, -6, 7], [470, 930, 5, 8], [1445, 926, -5, 9]];
    }
    this.mime = mime(["ruhig", { da: 0 }], [[34, 9, ["staunt", { bx: .9, by: .9 }]], [58, 5, ["kneift", { mk: .5 }]], [66, 6, "lacht"], [92, 5, ["lacht", { mo: .5, mb: 20 }]], [150, 8, ["froh", { bx: 0, by: 0 }]], [170, 8, ["skeptisch", { bx: .9, by: .7 }]], [186, 6, ["kneift", { mk: .2, aufl: 1 }]], [208, 8, ["staunt", { bx: -.2, by: 1, mk: .5 }]], [222, 9, ["froh", { bx: .3, by: .3 }]]], 3);
  },
  zeige(f) {
    const { B, OBEN, HOCH } = this, auf = weich(f, 72, 14) * (1 - weich(f, 140, 18)), hh = mische(HOCH, 268, auf) - 14 * Math.sin(Math.PI * anteil(f, 60, 14)), rollt = Math.min(auf * 6, 1), R = 20 + 34 * auf;
    // Kichern: das Blatt windet sich, oben hält es die Klammer
    const kich = (weich(f, 46, 10) * .45 + .55 * weich(f, 62, 8)) * (1 - weich(f, 128, 16)) + .4 * weich(f, 186, 5) * (1 - weich(f, 200, 8)), sch = weich(f, 94, 6) * (1 - weich(f, 126, 12)), wind = y => kich * 15 * Math.sin(y / 120 - f * .62) * Math.min(y / 160, 1) + 5 * Math.sin(y / 260 - f * .08) * Math.min(y / 700, 1) * (1 - auf), dreh = sch * 5.5 * Math.sin(f * .95) + kich * 1.3 * Math.sin(f * .5);
    const rand = [...Array(17)].map((_, i) => i / 16 * hh), l = rand.map(y => [-B / 2 + wind(y), y]), r = rand.map(y => [B / 2 + wind(y), y]).reverse();
    const neuF = f >= 118, liste = neuF ? this.rest : this.felder, kopf = f < 34 ? 1 : 1 - weich(f, 34, 5);
    let q = vieleck([...l, ...r], WEISS, 6) + (rollt < .1 && !neuF ? "" : "");
    // Kopfzeile des Formulars, wo gleich das Gesicht erscheint
    if (kopf > .02) q += [[-270, 66, 300], [-270, 108, 210], [-270, 150, 250]].map(([x, y, b]) => linie(`M${r1(x + b / 2 * (1 - kopf) + wind(y))},${y}h${r1(b * kopf)}`, 9)).join("") + (kopf > .98 ? eck(150 + wind(90), 56, 110, 110, WEISS, 4) : "");
    let fl = ""; liste.forEach(([x, y, b, h], i) => { if (y > hh + 10) return; fl += eck(x + wind(y + h / 2), y, b, h, WEISS, 4) + (neuF ? "" : linie(`M${r1(x + 4 + wind(y + h / 2))},${y - 11}h${r1(30 + 50 * zufall(i))}`, 4)); });
    // erste Zeile: der Strich des Stifts, der alles auslöst
    const zg = anteil(f, 22, 12); if (!neuF && zg > 0) fl += linie(`M${r1(-250 + wind(285))},288` + [...Array(Math.ceil(zg * 12))].map((_, i) => `l9,${i % 2 ? 14 : -14}`).join(""), 5);
    if (neuF) fl += haken(-214, this.sechs ? 292 : 322, this.sechs ? 62 : 84, weich(f, 200, 12), GRUEN, 5, this.sechs ? 21 : 28);
    q += `<clipPath id="p65a-k"><rect x="-460" y="180" width="920" height="${r1(Math.max(hh - 180, 1))}"/></clipPath><g clip-path="url(#p65a-k)">${fl}</g>`;
    q += miene(wind(110), 104, 1.75, this.mime(f), { raster: "p65a-r" });
    if (rollt > .02) { const x = wind(hh), Rr = R * rollt; q += eck(-B / 2 + x - 8, hh - Rr * .4, B + 16, Rr * 2, WEISS, 6) + linie(`M${r1(-B / 2 + x + 20)},${r1(hh + Rr * .5)}h${r1(B - 90)}M${r1(-B / 2 + x + 90)},${r1(hh + Rr * 1.05)}h${r1(B - 130)}`, 3.5) + [-1, 1].map(s => `<ellipse cx="${r1(x + s * (B / 2 + 8))}" cy="${r1(hh + Rr * .6)}" rx="${r1(11 * rollt)}" ry="${r1(Rr)}"${strichArt(5, WEISS)}/>` + `<path d="M${r1(x + s * (B / 2 + 8))},${r1(hh + Rr * .1)}a${r1(5 * rollt)},${r1(Rr * .5)} 0 1 1 -${r1(3 * rollt)},${r1(Rr * .8)}"${strichArt(3.5)}/>`).join(""); }
    // Klammer an der Schiene
    setze(this.blatt, eck(560, 34, 800, 26, WEISS, 5) + an(960, OBEN, q, dreh) + eck(842, OBEN - 40, 236, 54, INK, 5) + eck(900, OBEN - 58, 118, 26, WEISS, 5));
    // überflüssige Felder fallen aus der Rolle, prallen auf und bleiben liegen
    let ab = ""; const PL = [[430, 975, -7], [1290, 968, 9], [640, 988, 4], [1130, 985, -12], [860, 972, 6], [980, 996, -3], [300, 990, 12], [1480, 988, -6], [740, 965, -10], [1210, 1000, 3]];
    (this.sechs ? this.fallen : PL).forEach(([zx, zy, w, nr], i) => { const t0 = 96 + i * (this.sechs ? 4 : 3.1), t = f - t0; if (t < 0) return; const F = this.felder[nr ?? (i * 4 + 1) % 13], b = Math.min(F[2], 250), n = 15, u = Math.min(t / 26, 1), x0 = 960 + (zufall(i) - .5) * 420, y0 = OBEN + 300, hoehe = fall(t, n, zy - 23 - y0, .16), x = mische(x0, zx, Math.min(t / 22, 1)), dr = w + (x0 < zx ? -1 : 1) * 200 * Math.max(1 - t / 22, 0) ** 1.5 * (i % 2 ? 1 : .6); ab += an(x, zy - 23 - hoehe, eck(-b / 2, -23, b, 46, WEISS, 4.5), dr); void u; });
    setze(this.feld, ab);
    // Hand: schreibt, kitzelt, weicht zurück, kommt vorsichtig wieder
    const pf = [[0, 1140, 640], [20, 710, 372], [34, 818, 372], [44, 905, 520], [50, 1010, 560], [56, 930, 600], [62, 1040, 560], [68, 960, 620], [74, 1030, 600], [92, 1420, 560], [160, 1420, 560], [184, 860, 470], [192, 800, 430], [199, 704, 408], [204, 734, 436], [212, 788, 374], [218, 806, 380], [240, 1400, 640]];
    let i = 0; while (i < pf.length - 2 && f >= pf[i + 1][0]) i++; const [a, b] = [pf[i], pf[i + 1]], u = weichU((f - a[0]) / (b[0] - a[0])), kritzel = f > 21 && f < 34 ? 7 * Math.sin(f * 1.9) : 0;
    setze(this.hand, an(mische(a[1], b[1], u), mische(a[2], b[2], u) + kritzel - 26 * Math.sin(Math.PI * u) * (b[0] - a[0] > 14 ? 1 : 0), this.stift));
  }
};

/* ---- 627 Stempel mit Höhenangst -------------------------------------------- */
const p65Stempel = {
  n: 258,
  baue(svg) {
    svg.innerHTML = grund("p65b-r"); [this.luft, this.boden, this.mass, this.hinten, this.koerper, this.vorn, this.oben] = lagen(this.alle = neu(svg, ""), 7);
    this.mime = mime(["ruhig", { da: 0 }], [[34, 9, ["ruhig", { by: -.4 }]], [46, 6, ["ruhig", { bx: 0, by: 1 }]], [54, 8, ["angst", { by: 1 }]], [70, 5, ["angst", { by: -1, bx: .2 }]], [79, 5, ["angst", { by: 1 }]], [87, 6, ["kneift", { mo: .3, mb: 24 }]], [108, 12, ["kneift", { mb: 8, mk: 0, mo: .5, bh: .6, braue: -8 }]], [124, 6, ["grimmig", { by: .8, bh: -.1 }]], [133, 4, ["angst", { mo: 1, mb: 22 }]], [147, 3, ["kneift", {}]], [160, 7, ["skeptisch", { aufl: 0, bx: 0, by: .9, bh: .7 }]], [170, 6, ["staunt", { bx: -1, by: .5 }]], [184, 8, ["verlegen", { bx: -.6, by: .2 }]], [196, 8, ["ruhig", { bx: .8 }]], [226, 9, ["froh", { bx: -1, by: .7 }]]], 2);
    const mach = h => handZeichnen({ haltung: h, ansicht: "vorn", an: "griff", x: 0, y: 0, g: .6, dreh: 180, strich: 6, arm: 1700 });
    this.zu = mach("greift"); this.offen = [0, .25, .5, .75, 1].map(u => mach(handMischen("greift", "offen", u * .7)));
  },
  zeige(f) {
    const GR = 905, hebt = weich(f, 18, 12), v = f < 132 ? weich(f, 50, 15) : 1 - anteil(f, 132, 13) ** 2, tief = f >= 145, X0 = 960;
    // Höhe über dem Papier: in Wahrheit 70 Bildpunkte, ein Zentimeter; mit den Augen des Stempels ein Abgrund
    const real = f < 132 ? 70 * hebt : 70 * (1 - anteil(f, 132, 13) ** 2), prall = 7 * feder(f, 145, .9, 4), y = mische(GR - real, 500, v), gy = mische(GR, 950, v), gs = mische(1, .13, v);
    const wat = weich(f, 198, 28), schr = wat * 4, x = X0 + 375 * wat, neig = (f >= 198 && f < 226 ? 8 * Math.sin(schr * Math.PI) : 0) + (f < 145 ? hebt * 1.5 * Math.sin(f * .16) : 0), huepf = f >= 198 && f < 226 ? 9 * Math.abs(Math.sin(schr * Math.PI)) : 0;
    const Z = mische(1.42, 1, v); this.alle.setAttribute("transform", `translate(${r1(945 - 945 * Z)} ${r1(985 - 985 * Z)}) scale(${Z.toFixed(4)})`);
    const zitt = v * (f < 118 ? weich(f, 60, 8) : 1 - weich(f, 118, 8)) * 3.2 * Math.sin(f * 2.3);
    // Wolken ziehen erst im Schwindel auf, neben und unter ihm
    setze(this.luft, v < .03 ? "" : [[250, 350, 330, 0], [1610, 520, 380, 1], [420, 720, 230, 2], [1420, 800, 190, 0], [700, 860, 120, 1], [1190, 880, 90, 2]].map(([a, b, g, k], i) => { const u = haus(Math.min(Math.max(v * 1.5 - i * .08, 0), 1)), fl = f >= 132 ? 900 * anteil(f, 132, 13) ** 2 : 0; return u < .02 ? "" : NATUR.wolke(a + f * (.5 + g / 700), b - fl * g / 200, g * u, { form: k }); }).join(""));
    const pap = vieleck([[-330, -62], [330, -62], [372, 26], [-372, 26]], WEISS, 5 / Math.sqrt(gs)), ab = f >= 145 ? an(0, -18, haken(0, 0, 190, 1, GRUEN, 6, 52), 0, 1, .42) : "";
    setze(this.boden, an(960, gy + prall * .5, an(0, 0, NATUR.platte(-600, 640, 40, { tiefe: 130, dicke: 26, strich: 5 / Math.sqrt(gs) }) + pap + ab), 0, gs));
    // Lineal: steht neben dem Papier; im Schwindel läuft es in die Tiefe
    const LX = 490, n = 60, yt = i => mische(GR - i * 7, 950 - 1060 * (i / n) ** 1.9, v), bt = i => mische(92, 14 + 170 * (i / n) ** 1.6, v), xt = i => mische(LX, 860 - 480 * (i / n) ** 1.6, v), L = i => [xt(i) - bt(i) / 2, yt(i)], R = i => [xt(i) + bt(i) / 2, yt(i)], reihe = [...Array(n + 1)].map((_, i) => i);
    setze(this.mass, vieleck([...reihe.map(L), ...reihe.slice().reverse().map(R)], WEISS, 5) + reihe.slice(1, n).map(i => { const l = i % 10 ? i % 5 ? .22 : .34 : .5; if (v > .3 && i < 12 && i % 5) return ""; return linie(`M${ecken([R(i)])}h${r1(-bt(i) * l)}`, i % 10 ? 2.5 : 4); }).join("") + [1, 2, 3, 4, 5].map(k => { const g = bt(k * 10) / 92; return `<text x="${r1(L(k * 10)[0] + 10 * g)}" y="${r1(yt(k * 10) + 11 * g)}" font-family="Space Mono, monospace" font-weight="700" font-size="${r1(32 * g)}">${k}</text>`; }).join("") + (f >= 166 && f < 200 ? `<g>${linie(`M${LX + 62},${GR - 4}h26m-13,0v-62m-13,0h26`, 5)}</g>` : ""));
    // Stempel: Griff, Hals, Körper mit Gesicht, Platte; Luft holen dehnt ihn
    const holt = weich(f, 108, 14) * (1 - weich(f, 128, 6)), st = feder(f, 145, .9, 4), sx = 1 + .07 * holt + .1 * st, sy = 1 + .06 * holt - .12 * st, m = this.mime(f);
    const klam = weich(f, 60, 7) * (1 - weich(f, 128, 5)), flat = f >= 132 && f < 145 ? 1 : 0, armDa = weich(f, 56, 6);
    const A = q => { const s = [q * 104, -150], ruh = [q * 132, -84], fest = [q * 62, -366 + 6 * q], frei = [q * 190, -262 + 24 * Math.sin(f * 1.7 + q)], stolz = [q * 124, -100]; let e = [0, 1].map(k => mische(ruh[k], fest[k], klam)); if (flat) e = [0, 1].map(k => mische(e[k], frei[k], weich(f, 131, 4))); if (f >= 145) e = [0, 1].map(k => mische(frei[k], stolz[k], weich(f, 145, 10))); return arm(s, [mische(s[0], e[0], armDa), mische(s[1], e[1], armDa)], q, 7, klam > .5 ? .8 : 1, 13 * armDa); };
    const fest = vieleck([[-40, -352], [40, -352], [30, -262], [-30, -262]], INK, 6), leib = eck(-22, -264, 44, 56, "url(#p65b-r)", 6) + eck(-108, -212, 216, 180, WEISS, 6) + eck(-142, -34, 284, 34, INK, 6) + miene(0, -138, 1.5, m, { raster: "p65b-r" });
    const T = s => an(x + zitt, y - huepf, s, neig, sx, sy), arme = armDa > 0 ? A(-1) + A(1) : "";
    // Hand: greift von oben, hält, bleibt nach dem Sprung oben und zieht sich zurück
    const greift = weich(f, 0, 14), los = anteil(f, 128, 5), hy = f < 132 ? y - 356 - 420 * (1 - greift) : 500 - 356 - 760 * weich(f, 136, 22), h = f < 128 ? this.zu : this.offen[Math.min(Math.round(los * 4), 4)], hx = X0 + (f < 132 ? 8 : 8), gr = f < 9 ? this.offen[Math.max(3 - Math.floor(f / 3), 1)] : h;
    // Der Knauf steckt in der Hand: Alle Finger liegen vor ihm, unten schaut er heraus
    setze(this.koerper, T(fest + leib)); setze(this.vorn, hy < -700 ? "" : an(hx, hy, gr.ganz)); setze(this.oben, T(arme) + (f >= 145 ? knall(X0 - 0, GR - 10, 190, (f - 145) / 9, 8, Math.PI, PI2) : ""));
  }
};

/* ---- 628 Der Neue im Regal ------------------------------------------------- */
const p65Regal = {
  n: 270, BODEN: 846,
  baue(svg) {
    const { BODEN } = this;
    // Regal: Rahmen, Rückwand im Raster, zwei Böden; oben und unten angeschnittene Fächer
    svg.innerHTML = grund("p65c-r", eck(150, -20, 1620, 1130, "url(#p65c-r)", 6)); neu(svg, [[250, 1], [420, .8], [600, 1.1], [1180, .9], [1350, 1.05], [1520, .85]].map(([x, h], i) => eck(x, 90 - 150 * h, 130, 150 * h, WEISS, 5) + linie(`M${x + 22},${60 - i % 2 * 12}h86`, 5)).join(""));
    [this.ordner, this.neuer, this.vorn] = lagen(svg, 3);
    neu(svg, eck(150, 88, 1620, 40, WEISS, 6) + eck(150, BODEN, 1620, 44, WEISS, 6) + eck(118, -20, 56, 1130, WEISS, 6) + eck(1746, -20, 56, 1130, WEISS, 6));
    neu(svg, [[270, 500], [830, 380], [1300, 300]].map(([x, b], i) => eck(x, BODEN + 122, b, 200, WEISS, 5) + linie(`M${x + 40},${BODEN + 170}h${b * .5}`, 6)).join(""));
    // Ordner: Breite, Höhe, Ausgangsort (linke Kante), Schild; ganz rechts bleibt Platz für den Neuen
    this.O = [[172, 590, 196], [150, 545, 372], [186, 610, 526], [158, 560, 716], [176, 596, 878], [160, 540, 1058]];
    const blick = (ab, n, x, y = .3) => [ab, n, { bx: x, by: y }];
    this.mimen = this.O.map((o, i) => mime(["grimmig", { da: 0, auf: .5 }], [[24 + (5 - i) * 4, 8, ["grimmig", { bx: .9, by: .5, auf: .55 + .1 * (i % 2) }]], [92 + i, 8, ["skeptisch", { bx: .95 - .06 * i, by: .7, braue: i % 2 ? 14 : -6, bl: 1 }]], ...(i === 4 ? [[132, 8, ["verlegen", { rot: 0, bx: -.9, by: 0 }]], [146, 7, ["ruhig", { bx: .9, by: .7 }]], [160, 8, ["froh", { bx: .6, by: .7 }]]] : [[150 + (5 - i) * 2, 6, ["staunt", { bx: i > 4 ? -.9 : .9, by: .1 }]]]), [i === 4 ? 212 : 176 + (5 - i) * 6, 9, ["ruhig", { bx: i > 4 ? -.9 : .9, by: .6 }]], [214 + i * 2, 9, ["froh", { bx: i > 4 ? -.7 : .7, by: .6 }]]], i + 1));
    this.stick = mime(["ruhig", { da: 0 }], [[20, 7, ["froh", { bx: -.8 }]], [62, 8, ["staunt", { bx: -.7, by: -.8 }]], [86, 8, ["verlegen", { bx: -.5, by: .7 }]], [112, 8, ["verlegen", { bx: .4, by: .8 }]], [140, 7, ["staunt", { bx: -.9, by: -.4 }]], [166, 8, ["froh", { bx: -.8, by: -.3 }]], [222, 9, ["selig", {}]], [246, 8, ["froh", { bx: 0 }]]], 7);
  },
  zeige(f) {
    const { BODEN, O } = this;
    // Der fünfte Ordner rückt zuerst, dann rücken alle nach links zusammen; der sechste nach rechts: Mitten in der Reihe wird Platz
    const rueck = i => i === 4 ? -18 * weich(f, 146, 9) - 24 * weich(f, 184, 10) : i === 5 ? 330 * 0 + 34 * weich(f, 176, 10) + 226 * weich(f, 188, 16) : [-14, -16, -20, -22][i] * weich(f, 198 - i * 5, 10);
    const eng = i => 1 - (i < 4 ? .035 * weich(f, 200 - i * 5, 10) : 0), atem = i => 1 + .006 * Math.sin(f * .07 + i);
    let q = ""; O.forEach(([b, h, x], i) => {
      const m = this.mimen[i](f), wach = weich(f, 24 + (5 - i) * 4, 8), ruck = feder(f, i === 4 ? 155 : i === 5 ? 204 : 208 - i * 5, .8, 5) * (i === 5 ? 3 : -2.5), nk = i === 4 ? -5 * Math.sin(Math.PI * anteil(f, 144, 16)) : i === 5 ? 6 * Math.sin(Math.PI * anteil(f, 184, 24)) : 0, beugt = (i > 1 ? 1 : .6) * 3.2 * weich(f, 70 + i * 3, 10) * (1 - weich(f, 128, 12)), B = b * eng(i), X = x + rueck(i), dreh = nk + ruck + (i < 5 ? beugt : -0) , pv = dreh > 0 ? B : 0;
      const gg = Math.min(b / 172, 1) * 1.12, kopf = -h + 128;
      const s = eck(0, -h, B, h, WEISS, 6) + linie(`M14,${-h + 8}V-8M${r1(B - 14)},${-h + 8}V-8`, 3) + `<g>${wach > .02 ? miene(B / 2, kopf, gg, m, { ab: 29, raster: "p65c-r" }) : ""}</g>` + eck(26, -h + 236, B - 52, 190, WEISS, 5) + linie(`M44,${-h + 274}h${r1((B - 88) * (.6 + .4 * zufall(i)))}M44,${-h + 304}h${r1((B - 88) * (.5 + .5 * zufall(i + 9)))}M44,${-h + 334}h${r1((B - 88) * .6)}`, 6) + kreis(B / 2, -76, 27, "url(#p65c-r)", 5) + kreis(B / 2, -76, 15, INK, 0);
      q += an(X + pv, BODEN - 3, an(-pv, 0, s, 0, 1, atem(i)), dreh);
    });
    setze(this.ordner, q);
    // Der Neue: ein kleiner Datenträger, kommt von rechts, wartet, tritt in die Lücke
    const w1 = 1660 - 1330, w2 = 1330 - 1148, u1 = anteil(f, 22, 44), u2 = anteil(f, 206, 26), s = w1 * fahrt(u1) + w2 * fahrt(u2), x = 1660 - s, geht = Math.max(Math.min(u1 * 8, (1 - u1) * 8, 1), Math.min(u2 * 8, (1 - u2) * 8, 1), 0), m = this.stick(f), klein = weich(f, 90, 10) * (1 - weich(f, 160, 10));
    const wink = weich(f, 66, 7) * (1 - weich(f, 90, 8)), led = f >= 234, sprz = feder(f, 234, .8, 5), da = weich(f, 14, 8), bh = 178, bb = 132;
    const koerper = eck(-40, -bh - 54, 80, 56, "url(#p65c-r)", 5) + eck(-24, -bh - 38, 16, 16, INK, 0) + eck(8, -bh - 38, 16, 16, INK, 0) + eck(-bb / 2, -bh, bb, bh, WEISS, 6) + miene(0, -bh + 56, 1.1, m, { ab: 27, raster: "p65c-r" }) + (led ? eck(-21, -34, 42, 18, GRUEN, 4) : eck(-21, -34, 42, 18, WEISS, 3.5));
    setze(this.neuer, wesen({ x, y: BODEN - 3, b: bb, h: bh, koerper, beinl: 34 * da, weg: s, S: 40, hub: 12, geht, dir: -1, neig: -2 * geht + 1.5 * sprz, sy: 1 - .09 * klein + .04 * sprz, arme: da < .3 ? null : [[mische(-bb / 2 - 14, -bb / 2 - 52, wink) + 9 * wink * Math.sin(f * .7), mische(-30, -bh - 6, wink)], [bb / 2 + 14 - 40 * klein, -30 - 8 * klein]], schulter: .46 }) + (led ? knall(x, BODEN - 140, 112, (f - 234) / 12, 8) : ""));
  }
};

/* ---- 629 Beleidigter Drucker ----------------------------------------------- */
const p65Drucker = {
  n: 288, BODEN: 968, TISCH: 800,
  baue(svg) {
    const { BODEN, TISCH } = this;
    svg.innerHTML = grund("p65d-r", );
    svg = neu(svg, ""); svg.setAttribute("transform", "translate(-525 -268) scale(1.26)"); neu(svg, NATUR.platte(500, 1860, BODEN, { tiefe: 100 }));
    // Tisch, daneben ein Stapel frisches Papier auf einem Hocker
    neu(svg, eck(956, TISCH, 560, 28, WEISS, 6) + [984, 1460].map(x => eck(x, TISCH + 30, 28, BODEN - TISCH - 48, WEISS, 6)).join("") + eck(970, 900, 532, 18, WEISS, 5));
    [this.blaetter, this.drucker, this.mensch, this.vorn] = lagen(svg, 4);
    neu(svg, "");
    this.A = person({ wer: "locke", g: 5.6, x: 832, y: BODEN - 18, blick: 90, saat: 2, haltung: [[0, 0, { mund: "ruhig", seh: [.4, .1] }], [8, 8, { brauen: "aerger", mund: "gepresst", lehne: 9 }], [54, 8, { brauen: "hoch", augen: "gross", mund: "klein", lehne: -3 }], [112, 10, { brauen: "sorge", augen: "punkt", mund: "runter", seh: [.3, .3] }], [134, 10, { brauen: "keine", mund: "laecheln", lehne: 13, seh: [.4, .1] }], [176, 10, { lehne: 21 }], [200, 12, { lehne: 2 }], [218, 10, { brauen: "keine", augen: "froh", mund: "froh", lehne: 0 }]] });
    this.mime = mime(["ruhig", { da: 0 }], [[36, 7, ["staunt", { bx: -1, by: -.3 }]], [52, 7, ["grimmig", { bx: -1, by: -.1 }]], [72, 8, ["grimmig", { bx: 1, by: -.4, auf: .4 }]], [90, 7, ["grimmig", { bx: -1, by: 0, mb: 26 }]], [130, 9, ["skeptisch", { bx: -.9, by: -.5, mk: -.4 }]], [152, 10, ["selig", { bx: -.6, rot: 1 }]], [176, 10, ["ruhig", { bx: -.7, by: -.7, rot: .7 }]], [198, 7, ["staunt", { bx: 0, by: -.9 }]], [212, 8, ["grimmig", { braue: 10, mk: .7, bx: 0, by: .4, auf: .9 }]], [262, 9, ["froh", { bx: -.7 }]]], 5);
  },
  zeige(f) {
    const { BODEN, TISCH } = this, B = 420, D = 300, Hh = 254, CX = 1220;
    // Drehung: weg von der Person, auf ein Streicheln wieder zurück. Front und Seite in Parallelsicht
    const w = (58 * weich(f, 68, 16) - 58 * weich(f, 152, 20)) * Math.PI / 180, c = Math.cos(w), s = Math.sin(w), fb = B * c, sb = D * s, L = CX - (fb + sb) / 2;
    const hieb = feder(f, 35, 1.1, 5) + .8 * feder(f, 47, 1.1, 5), ruckt = f >= 212 && f < 264 ? 3.5 * Math.sin(f * 2.1) : 0, hock = 9 * hieb + ruckt, bebt = 2.2 * Math.sin(f * 1.9) * weich(f, 54, 6) * (1 - weich(f, 90, 8));
    // Die Seite erscheint links (der Person zugewandt), die Front dreht nach rechts weg
    const y0 = TISCH - 3, h = Hh - hock, m = this.mime(f), FX = L + sb, zunge = weich(f, 92, 7) * (1 - weich(f, 140, 9));
    let q = "";
    // Papierfach oben: das frische Papier steckt schräg darin und wird beim Drucken weniger
    const bx = FX + fb * .13, bb = fb * .68, drin = f >= 198, sinkt = 1 - .6 * anteil(f, 214, 50), Hp = 150 * sinkt;
    q += vieleck([[bx - 14 * c, y0 - h + 4], [bx + bb + 14 * c, y0 - h + 4], [bx + bb + 22 * c, y0 - h - 66], [bx - 6 * c, y0 - h - 66]], "url(#p65d-r)", 5);
    if (drin) q += eck(bx + 18, y0 - h - Hp - 14, 250, Hp + 30, WEISS, 5) + eck(bx + 10, y0 - h - Hp, 250, Hp + 16, WEISS, 5);
    q += eck(L, y0 - h, sb, h, INK, 6) + (sb > 30 ? hell([.3, .42, .54].map(k => `M${r1(L + sb * .25)},${r1(y0 - h * k)}h${r1(sb * .5)}`).join(""), 4) : "");
    q += eck(FX, y0 - h, fb, h, WEISS, 6) + eck(L - 8 * Math.min(s * 3, 1), y0 - h - 8, fb + sb + 16 * Math.min(s * 3, 1), 26, INK, 6);
    // Front im Maß der Drehung: Gesicht, Tasten, Ausgabeschlitz
    const sch = -h + 204, front = eck(-150, sch - 9, 300, 20, INK, 0) + eck(136, -h + 40, 40, 24, f >= 212 && Math.floor(f / 5) % 2 ? "url(#p65d-r)" : WEISS, 4) + miene(-14, -h + 86, 1.6, { ...m, mo: 0 }, { ab: 33, raster: "p65d-r", mund: 46 });
    q += `<g transform="translate(${r1(FX + fb / 2 + bebt)} ${r1(y0)}) scale(${c.toFixed(4)} 1)">${front}</g>`;
    // Papier als Zunge: läuft aus dem Schlitz, hängt über und flattert
    if (zunge > .02) { const l = 190 * zunge, fl = 9 * Math.sin(f * .9) * zunge, zx = FX + fb / 2 + bebt, bz = 86 * c + 34, e = -46 * zunge; q += `<path d="M${r1(zx - bz)},${r1(y0 + sch)}C${r1(zx - bz - 16)},${r1(y0 + sch + l * .4)} ${r1(zx - bz + e - fl)},${r1(y0 + sch + l * .7)} ${r1(zx - bz + e + fl)},${r1(y0 + sch + l)}Q${r1(zx + e + fl)},${r1(y0 + sch + l * 1.17)} ${r1(zx + bz + e + fl)},${r1(y0 + sch + l)}C${r1(zx + bz + e - fl)},${r1(y0 + sch + l * .7)} ${r1(zx + bz - 16)},${r1(y0 + sch + l * .4)} ${r1(zx + bz)},${r1(y0 + sch)}Z"${strichArt(5.5, WEISS)}/>` + linie(`M${r1(zx - 4)},${r1(y0 + sch + 14)}Q${r1(zx - 10)},${r1(y0 + sch + l * .4)} ${r1(zx + e * .7)},${r1(y0 + sch + l * .78)}`, 4); }
    setze(this.drucker, q);
    // Druck mit Schwung: Blätter schießen heraus, segeln auf einen Stapel vor dem Tisch; das letzte trägt das Häkchen
    let bl = "", vo = ""; const seite = (i, w_, h_) => eck(-w_ / 2, -h_ / 2, w_, h_, WEISS, 5) + (i === 4 ? haken(0, 0, 92, 1, GRUEN, 5, 28) : linie(`M${-w_ / 2 + 26},${-h_ / 2 + 34}h${w_ - 90}M${-w_ / 2 + 26},${-h_ / 2 + 62}h${w_ - 60}M${-w_ / 2 + 26},${-h_ / 2 + 90}h${w_ - 110}`, 5));
    for (let i = 0; i < 5; i++) { const t0 = 212 + i * 11, t = f - t0; if (t < 0) continue; const a = Math.min(t / 9, 1), z = i === 4; const Lx = 1220; if (z) { const lx = haus(t / 14); vo += `<clipPath id="p65d-k"><rect x="900" y="${r1(y0 + sch)}" width="760" height="400"/></clipPath><g clip-path="url(#p65d-k)">${an(Lx, y0 + sch - 86 + 170 * lx, seite(i, 250, 172), 0)}</g>`; } else { const flug = Math.max(t - 5, 0), rechts = i % 2 ? 1 : -1, zx = 1220 + rechts * (70 + 40 * i) + 130, zy = BODEN - 34 - i * 7, u = Math.min(flug / 17, 1), x = mische(Lx, zx, u), y = mische(y0 + sch + 60 * a, zy, u * u) - 60 * Math.sin(Math.PI * Math.min(u * 1.2, 1)); const platt = weichU((u - .55) / .45); const st = an(x, y, seite(i, 250, 172), mische(rechts * 26 * Math.sin(Math.PI * u), [-5, 4, -3, 6][i], u), 1, mische(1, .3, platt)); if (u >= 1) bl += st; else vo += t < 5 ? `<clipPath id="p65d-l${i}"><rect x="900" y="${r1(y0 + sch)}" width="760" height="400"/></clipPath><g clip-path="url(#p65d-l${i})">${an(Lx, y0 + sch - 80 + 32 * t, seite(i, 250, 172))}</g>` : st; } }
    // Person: zwei Hiebe mit der flachen Hand, Schreck, Tätscheln, dann neues Papier von oben
    let p = this.A(f); const top = y0 - h - 6, bk = weich(f, 160, 12) * (1 - weich(f, 174, 12)); if (bk > 0) p = MENSCH.misch(p, { ...p, ...MENSCH.beuge(1, .8), mund: "ruhig" }, bk);
    const ruh = MENSCH.stelle({ ...p, arme: [{ winkel: [6, 14] }, { winkel: [2, 14] }] }).haende, zieh = (a, b, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u)];
    let arme = [{ winkel: [6, 14] }, { winkel: [2, 14] }], ding = "";
    // Hiebe von oben, Aufprall in Bild 35 und 47
    if (f < 66) { const hoch = [998, 462], drauf = [1044, top - 6], pl = [[8, ruh[0]], [24, hoch], [31, hoch], [35, drauf], [38, drauf], [43, [1000, 470]], [47, drauf], [52, drauf], [65, ruh[0]]]; let i = 0; while (i < pl.length - 2 && f >= pl[i + 1][0]) i++; const [a, b] = [pl[i], pl[i + 1]], u = anteil(f, a[0], b[0] - a[0]); if (f >= 8) arme[0] = { zu: zieh(a[1], b[1], b[1] === drauf ? u * u : weichU(u)), hand: "offen", lage: "vorn" }; }
    // Tätscheln: die Hand liegt auf und streicht
    if (f >= 130 && f < 162) { const u = weich(f, 130, 10) * (1 - weich(f, 152, 9)), st = Math.sin((f - 140) * .5); arme[0] = { zu: zieh(ruh[0], [1034 + 24 * st, top - 6 - 5 * Math.max(Math.cos((f - 140) * .5), 0)], u), hand: "locker", lage: "vorn" }; }
    // neues Papier: vom unteren Boden aufgenommen, aufgerichtet, von oben ins Fach gesteckt
    const auf = weich(f, 175, 14), steckt = anteil(f, 190, 8) ** 2, loslassen = weich(f, 200, 12), Px = mische(988, bx + 10, auf), Py = mische(mische(866, y0 - h - 74 - 128, auf), y0 - h - 150, steckt), Ph = mische(34, 130, auf);
    const stoss = f >= 198 ? "" : eck(Px + 8, Py - 14 * auf, 250, Ph, WEISS, 5) + eck(Px, Py, 250, Ph, WEISS, 5) + (auf < .3 ? linie(`M${r1(Px)},${r1(Py + 12)}h250M${r1(Px)},${r1(Py + 23)}h250`, 3) : "");
    if (f >= 162 && f < 214) { const u = weich(f, 162, 10), g1 = [Px + 8, Py + Ph - 12], g2 = [Px + 44, Py + Ph - 2]; arme = [{ zu: zieh(ruh[0], g1, u * (1 - loslassen)), hand: "faust", lage: "vorn", haelt: true }, { zu: zieh(ruh[1], g2, u * (1 - loslassen)), hand: "offen" }]; }
    if (f >= 172 && f < 198) ding = stoss;
    if (f >= 224) { const u = weich(f, 224, 10), w = 4 * Math.sin(f * .3) * (1 - weich(f, 262, 14)); arme[0] = ueber(arme[0], { winkel: [38 + w, 78 + w], hand: "daumen" }, u); }
    setze(this.mensch, MENSCH.zeichne({ ...p, arme, ding })); setze(this.blaetter, f < 172 ? stoss : ""); setze(this.vorn, vo + bl);
  }
};

/* ---- 630 Stecker beim Rendezvous ------------------------------------------- */
const p65Stecker = {
  n: 282, BODEN: 952, TISCH: 640,
  baue(svg) {
    const { BODEN } = this;
    svg.innerHTML = grund("p65e-r", `<defs>${`<pattern id="p65e-n" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0,4H8" stroke="${INK}" stroke-width="1.6"/></pattern>`}</defs>`); this.nacht = neu(svg, ""); svg = neu(svg, ""); svg.setAttribute("transform", "translate(-154 -160) scale(1.16)"); neu(svg, NATUR.platte(300, 2300, BODEN, { tiefe: 120 }));
    [this.lampe, this.kellner, this.stuehle, this.gaeste, this.tisch, this.haende, this.kerze] = lagen(svg, 7);
    this.a = mime(["ruhig", { da: 0 }], [[16, 9, ["froh", { bx: .9 }]], [44, 7, ["selig", { rot: 1 }]], [58, 7, ["froh", { bx: .9, rot: .6 }]], [76, 4, ["kneift", {}]], [88, 7, ["staunt", { bx: .9, by: -.2 }]], [100, 6, ["skeptisch", { bx: .9 }]], [113, 4, ["kneift", {}]], [124, 9, ["traurig", { bx: -.6, by: .8 }]], [166, 8, ["staunt", { bx: .8, by: -.8 }]], [186, 8, ["ruhig", { bx: .8, by: -.5 }]], [216, 6, ["staunt", { bx: .6, by: -1 }]], [234, 9, ["selig", { rot: 1 }]], [256, 9, ["froh", { bx: .9, rot: 1 }]]], 1);
    this.b = mime(["ruhig", { da: 0 }], [[24, 9, ["froh", { bx: -.9 }]], [46, 7, ["verlegen", { bx: -.7, by: .5 }]], [62, 7, ["froh", { bx: -.9, rot: .6 }]], [76, 4, ["kneift", {}]], [88, 7, ["staunt", { bx: -.9, by: .2 }]], [102, 6, ["ruhig", { bx: -.9 }]], [113, 4, ["kneift", {}]], [126, 9, ["traurig", { bx: .6, by: .8 }]], [168, 8, ["staunt", { bx: -.8, by: -.8 }]], [188, 8, ["ruhig", { bx: -.8, by: -.5 }]], [216, 6, ["staunt", { bx: -.6, by: -1 }]], [236, 9, ["selig", { rot: 1 }]], [258, 9, ["froh", { bx: -.9, rot: 1 }]]], 4);
    this.c = mime(["ruhig", { bx: -.8 }], [[164, 8, ["ruhig", { bx: -.8, by: .4 }]], [178, 7, ["froh", { bx: .8, by: .4 }]], [194, 8, ["ruhig", { bx: 0, by: .3, bl: 1, bh: .5 }]], [222, 8, ["selig", {}]], [246, 8, ["froh", { by: .2 }]]], 6);
  },
  zeige(f) {
    const { BODEN, TISCH } = this, CX = 960, hell = f >= 216, flack = f >= 208 && f < 216 && (f % 4 < 2), an_ = hell || flack;
    // Nacht als feine Linien; geht die Lampe an, weicht sie dem Lichtkegel
    setze(this.nacht, `<rect width="1920" height="1080" fill="url(#p65e-n)"/>` + (an_ ? `<path d="M850,170L288,880H1632L1070,170Z" fill="${PAPIER}"/>` : kreis(CX, 500, 420 + 7 * Math.sin(f * .31) + 4 * Math.sin(f * .83), PAPIER, 0)));
    const wipp = 2.2 * Math.sin(f * .045), Lx = CX + wipp;
    setze(this.lampe, linie(`M${CX},100L${r1(Lx)},172`, 6) + an(0, 54,  vieleck([[Lx - 34, 118], [Lx + 34, 118], [Lx + 122, 226], [Lx - 122, 226]], WEISS, 6) + `<path d="M${r1(Lx - 42)},226a42,42 0 0 0 84,0Z"${strichArt(6, an_ ? GRUEN : WEISS)}/>` + (hell ? linie([-62, -34, 34, 62].map(w => { const a = w * Math.PI / 180, k = 1 + .06 * Math.sin(f * .3); return `M${r1(Lx + 78 * Math.sin(a) * k)},${r1(226 + 78 * Math.cos(a) * k)}L${r1(Lx + 118 * Math.sin(a) * k)},${r1(226 + 118 * Math.cos(a) * k)}`; }).join(""), 6) : "")));
    // Stühle im Profil und das Kabel des Steckers
    const stuhl = (x, q) => rohr(`M${x - q * 92},${TISCH - 130}L${x - q * 80},${BODEN - 14}`, 20, 5) + rohr(`M${x + q * 66},${BODEN - 176}V${BODEN - 14}`, 18, 5) + eck(x - 92, BODEN - 196, 184, 24, WEISS, 5);
    const xa = 648, xb = 1272, SITZ = BODEN - 196;
    setze(this.stuehle, stuhl(xa, 1) + stuhl(xb, -1));
    // Annäherung: zweimal beugen sie sich über den Tisch, zweimal stoßen Stifte auf glatte Fläche
    const nah = Math.max(weich(f, 64, 12) * (1 - weich(f, 82, 9)), 1.0 * weich(f, 101, 11) * (1 - weich(f, 119, 10))), stoss = 9 * (feder(f, 77, 1.2, 4) + feder(f, 113, 1.2, 4)), matt = weich(f, 126, 12) * (1 - weich(f, 168, 10)), froh = weich(f, 232, 12), wieg = 2.2 * froh * Math.sin((f - 232) * .16);
    const na = 15 * nah - 6 * matt + wieg, vor = 116 * nah - stoss, sack = 14 * matt;
    // Stecker: Körper mit Gesicht, zwei Stifte nach rechts (zur Dose), Kabel aus dem Rücken
    const sa = m => rohr("M-104,-120C-190,-110 -210,40 -150,190", 22, 5) + eck(-104, -236, 190, 236, WEISS, 6) + eck(-126, -176, 24, 112, "url(#p65e-r)", 5) + eck(84, -196, 62, 22, WEISS, 5) + eck(84, -136, 62, 22, WEISS, 5) + miene(-6, -152, 1.55, m, { raster: "p65e-r", ab: 29 });
    // Dose: Kasten mit Rahmen, drei schmale Schlitze an der Stirn, die für andere Stifte gemacht sind
    const sb = m => eck(-92, -236, 200, 236, WEISS, 6) + eck(-116, -214, 26, 192, "url(#p65e-r)", 5) + eck(-122, -186, 12, 34, INK, 0) + eck(-122, -136, 12, 34, INK, 0) + eck(-122, -84, 12, 34, INK, 0) + miene(14, -152, 1.55, m, { raster: "p65e-r", ab: 29 });
    const ma = this.a(f), mb = this.b(f), Pa = [xa + vor, SITZ - 2 + sack * .4], Pb = [xb - vor, SITZ - 2 + sack * .4];
    const beine = (x, q) => linie(`M${x - 34},${SITZ - 6}Q${x + q * 60},${SITZ - 12} ${x + q * 74},${SITZ + 90}M${x + 34},${SITZ - 6}Q${x + q * 92},${SITZ - 12} ${x + q * 106},${SITZ + 84}`, 7) + [[74, 96], [106, 90]].map(([a, b]) => `<path d="M${x + q * a - 12 + q * 4},${SITZ + b}h30q3,-13 -12,-14h-8q-10,1 -10,14Z"${strichArt(4.5, WEISS)} transform="${q < 0 ? `translate(${2 * (x + q * a)} 0) scale(-1 1)` : ""}"/>`).join("");
    const nachS = (P, w, p) => { const a = w * Math.PI / 180; return [P[0] + p[0] * Math.cos(a) - p[1] * Math.sin(a), P[1] + p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
    setze(this.gaeste, beine(xa, 1) + beine(xb, -1) + an(...Pa, sa(ma), na, 1, 1 - .05 * matt) + an(...Pb, sb(mb), -na, 1, 1 - .05 * matt) + (f >= 77 && f < 87 ? knall(CX, 588, 40, (f - 77) / 10, 7) : "") + (f >= 113 && f < 123 ? knall(CX, 588, 40, (f - 113) / 10, 7) : ""));
    // Tisch: Decke, Fuß, Kerze
    const fl = 1 + .08 * Math.sin(f * .7), neigF = 5 * Math.sin(f * .23) + 24 * (feder(f, 77, .8, 7) + feder(f, 113, .8, 7));
    setze(this.tisch, rohr(`M${CX},${TISCH + 40}V${BODEN - 26}`, 34, 6) + eck(CX - 90, BODEN - 34, 180, 24, WEISS, 6) + vieleck([[CX - 172, TISCH], [CX + 172, TISCH], [CX + 186, TISCH + 96], [CX + 150, TISCH + 74], [CX + 105, TISCH + 100], [CX + 56, TISCH + 76], [CX, TISCH + 102], [CX - 56, TISCH + 76], [CX - 105, TISCH + 100], [CX - 150, TISCH + 74], [CX - 186, TISCH + 96]], WEISS, 6));
    // Adapter: kommt als Kellner von rechts hinter den Tisch, Tuch über dem Arm, und reicht beiden die Hand
    const u = anteil(f, 128, 42), weit = 1900 - CX, s = weit * fahrt(u, .16), kx = 1900 - s, geht = Math.max(Math.min(u * 9, (1 - u) * 9, 1), 0), reicht = weich(f, 190, 12), verb = f >= 206, mk = this.c(f), dien = 7 * Math.sin(Math.PI * anteil(f, 172, 18)), bb = 176, bh = 236, bl = 322, auf = kx < 1890;
    const ad = eck(-88, -236, 176, 236, WEISS, 6) + eck(-112, -176, 26, 96, "url(#p65e-r)", 5) + eck(-110, -156, 14, 20, INK, 0) + eck(-110, -120, 14, 20, INK, 0) + [-168, -134, -100].map(y => eck(86, y, 34, 12, WEISS, 4)).join("") + miene(0, -158, 1.45, mk, { ab: 29 }) + vieleck([[0, -46], [-36, -64], [-36, -28]], "url(#p65e-r)", 5) + vieleck([[0, -46], [36, -64], [36, -28]], "url(#p65e-r)", 5) + kreis(0, -46, 8, WEISS, 4);
    const yk = BODEN - 34, zk = Math.sin(f * 2.2) * (f >= 206 && f < 222 ? 2.5 : 0);
    setze(this.kellner, auf ? wesen({ x: kx + zk, y: yk, b: bb, h: bh, koerper: ad, beinl: bl, weg: s, S: 104, hub: 26, geht, dir: -1, neig: -2.5 * geht + 0 * dien, w: 7, tief: dien * 1.4 }) : "");
    // Hände: Gäste und Kellner. Die Verbindung läuft durch die Arme bis zur Lampe
    const ks = [kx + zk, yk - bl], sL = [ks[0] - 88, ks[1] - 92], sR = [ks[0] + 88, ks[1] - 92], ruhA = nachS(Pa, na, [88, -70]), ruhB = nachS(Pb, -na, [-92, -70]), griffA = [804, TISCH - 40], griffB = [1116, TISCH - 40], tischA = [CX - 120, TISCH - 8], tischB = [CX + 120, TISCH - 8];
    const zu = (a, b, v) => [mische(a[0], b[0], v), mische(a[1], b[1], v)], legt = weich(f, 40, 10) * (1 - weich(f, 62, 8)), da = weich(f, 14, 8), puls = froh * 3 * Math.sin((f - 232) * .32);
    const hA = zu(zu(zu([ruhA[0] - 4, ruhA[1]], [ruhA[0] + 34, ruhA[1] + 50 + 10 * matt], da), tischA, legt), [griffA[0], griffA[1] + puls], reicht), hB = zu(zu(zu([ruhB[0] + 4, ruhB[1]], [ruhB[0] - 34, ruhB[1] + 50 + 10 * matt], da), tischB, legt), [griffB[0], griffB[1] + puls], reicht);
    const kL = zu([sL[0] - 14 + 14 * geht * Math.sin(s / 104 * Math.PI), sL[1] + 62], [griffA[0] + 14, griffA[1] + puls], reicht), kR = zu([sR[0] + 6, sR[1] + 20], [griffB[0] - 14, griffB[1] + puls], reicht);
    // Tuch über dem Unterarm, bis er die Hand reicht: dann liegt es auf dem Tisch
    const tuch = auf && reicht < .5 ? an(kR[0] + 22, kR[1] - 6, vieleck([[-34, 0], [30, 0], [34, 78], [-30, 72]], WEISS, 5) + linie("M-20,58h42", 3.5), 3 * Math.sin(s / 104 * Math.PI) * geht) : "";
    setze(this.haende, (auf ? arm(sL, kL, -1, 7, 1 - .7 * reicht, 13) + arm(sR, kR, 1, 7, reicht > 0 ? 1 - .7 * reicht : 1.2, 13) + tuch : "") + (da > .05 ? arm(ruhA, hA, 1, 7, .5, 13 * da) + arm(ruhB, hB, -1, 7, .5, 13 * da) : "") + (verb ? knall(griffA[0] + 7, griffA[1], 30, (f - 206) / 10, 8) + knall(griffB[0] - 7, griffB[1], 30, (f - 206) / 10, 8) : ""));
    setze(this.kerze, eck(CX - 34, TISCH - 14, 68, 14, "url(#p65e-r)", 5) + eck(CX - 13, TISCH - 50, 26, 38, WEISS, 5) + an(CX, TISCH - 52, linie("M0,0v-8", 4) + `<path d="M0,-6C-20,-22 -10,-40 0,-62C10,-40 20,-22 0,-6Z"${strichArt(5, WEISS)}/>`, neigF, 1, fl));
  }
};

/* ---- 631 Balken im Chor ---------------------------------------------------- */
const p65Chor = {
  n: 268, NULL: 1250,
  baue(svg) {
    svg.innerHTML = grund("p65f-r"); this.welt = neu(svg, ""); [this.achse, this.balken, this.vorn] = lagen(this.welt, 3);
    // Mitte, Höhe, Breite; der vierte ist der kleinste
    this.B = [[330, 830], [630, 960], [930, 700], [1230, 296], [1530, 1010]];
    const g = (i, x) => mime(["ruhig", { da: 0 }], [[12 + i * 3, 8, ["ruhig", {}]], [26, 6, "singt"], [106 + i, 6, ["singt", { mo: .7 }]], [176 + i * 2, 7, ["ruhig", { bx: x, by: .2 }]], [190 + i * 2, 8, ["staunt", { bx: x, by: 1 }]], [216 + i * 3, 8, ["skeptisch", { bx: x, by: i === 4 ? .5 : .4, bl: 1 }]]], i + 2);
    this.m = [g(0, .9), g(1, .9), g(2, .9), mime(["ruhig", { da: 0 }], [[20, 8, ["staunt", { by: -.9 }]], [40, 7, ["traurig", { by: -.7 }]], [58, 6, ["grimmig", { by: .9, mk: .5 }]], [72, 6, ["froh", { bx: -.9 }]], [84, 6, ["grimmig", { by: .9, mk: .5 }]], [97, 6, ["froh", { bx: .9 }]], [110, 6, ["grimmig", { by: .9, mk: .5 }]], [124, 7, ["ruhig", { bx: -.9, bl: 1, bh: .8 }]], [136, 7, ["singt", { mo: 1.25, mb: 18 }]], [184, 6, ["staunt", { bx: 0, mo: 1 }]], [198, 7, ["angst", { bx: -.9, by: -.1, mo: 0 }]], [213, 6, ["angst", { bx: .9, by: -.1, mo: 0 }]], [228, 9, ["verlegen", { mk: .9, mb: 28, bx: -.4, by: .1 }]]], 9), g(4, -.9)];
  },
  zeige(f) {
    const N = this.NULL, k = weich(f, 158, 28), s = mische(1, .8, k), cy = mische(86, N - 905 / .8, k); this.welt.setAttribute("transform", `translate(${r1(mische(0, 960 - 960 * .8, k))} ${r1(-cy * s)}) scale(${s.toFixed(4)})`);
    // Achsen mit Teilstrichen
    setze(this.achse, linie(`M128,120V${N}H1790M100,152L128,112L156,152M1758,${N - 28}L1798,${N}L1758,${N + 28}`, 8) + linie([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => `M108,${N - i * 100}h40`).join(""), 5));
    // Der Kleinste kommt in drei Rucken nach oben; die Kisten sieht man erst, wenn die Kamera nach unten fährt
    const ruck = [66, 92, 118], KH = 172, hebt = ruck.reduce((a, t) => a + KH * weich(f, t, 8) + 14 * Math.sin(Math.PI * anteil(f, t, 12)), 0), nach = ruck.reduce((a, t) => a + feder(f, t + 8, .9, 4), 0);
    let q = "", vo = ""; const takt = f - 26, singt = f >= 30 && f < 178;
    const kipp = f >= 196 ? 2.6 * Math.exp(-(f - 196) / 34) * Math.sin((f - 196) * .3) : 0;
    this.B.forEach(([x, h], i) => {
      const klein = i === 3, m = this.m[i](f), sing = klein ? f >= 138 && f < 184 : singt, w = klein ? .34 : .34, ph = takt * w + i * 1.25, auf = Math.max(Math.sin(ph), 0), an_ = sing ? 1 : 0, dehn = an_ * 13 * Math.sin(ph) * (i % 2 ? 1 : .8) + (klein ? -10 * nach : 0), H = h + dehn, sch = an_ * 1.1 * Math.sin(takt * .085 + (klein ? .5 : i * .1)) * (klein ? 1 : 200 / h * 2.4);
      const mm = sing ? { ...m, mo: m.mo * (.35 + .75 * auf) } : m, lehnt = klein ? 0 : (x < 1230 ? 1 : -1) * 1.5 * weich(f, 190 + i * 2, 10), y0 = N - (klein ? hebt : 0), bb = 224;
      const wank = klein ? kipp * 1.4 : 0;
      let g = eck(-bb / 2, -H, bb, H, WEISS, 6) + miene(0, -H + 92, 1.72, mm, { raster: "p65f-r", ab: 31 });
      if (klein) {
        const a1 = weich(f, 54, 6) * (1 - weich(f, 128, 8)), halt = weich(f, 199, 7) * (1 - weich(f, 232, 12)), heik = weich(f, 228, 10);
        const drueckt = Math.max(...ruck.map(t => anteil(f, t - 8, 6) * (1 - weich(f, t, 7))), 0), hz = q => [mische(q * 132, q * (150 - 24 * drueckt), a1), mische(mische(-H + 210, -80 + 46 * drueckt, a1), -H + 118, halt)].map((v, j) => j ? v : mische(v, q * 186, halt)), da = weich(f, 48, 8);
        if (da > .02) g += [-1, 1].map(q => { const e = hz(q), a = [q * bb / 2, -H + 158]; return arm(a, [mische(a[0], heik > 0 && q > 0 ? mische(e[0], 104, heik) : e[0], da), mische(a[1], heik > 0 && q > 0 ? mische(e[1], -H - 6, heik) : e[1], da)], q, 7, q > 0 ? 1 + 3 * heik : 1, 13 * da); }).join("");
        if (f >= 206) { const t = (f - 206) % 34; g += t < 24 ? tropfen(98, -H + 40 + t * 2.4, 9 * Math.min(t / 5, 1)) : ""; }
      }
      if (klein && hebt > 1) {
        // Kisten: Bretter mit Rahmen, leicht versetzt gestapelt; die jüngste liegt unten
        const v = [10, -13, 7], st = ruck.map((t, j) => f >= t - 6 ? weich(f, t - 6, 8) : 0); let kist = ""; const zahl = st.filter(u => u > 0).length;
        for (let j = 0; j < zahl; j++) { const yy = N - hebt + j * KH; kist += an(x + v[j] + kipp * (3 - j) * 2.2, Math.min(yy, N - KH), eck(-104, 0, 208, KH, GRUEN, 6) + linie(`M-104,${r1(KH / 3)}h208M-104,${r1(KH * 2 / 3)}h208`, 4) + eck(-104, 0, 26, KH, GRUEN, 5) + eck(78, 0, 26, KH, GRUEN, 5), 0); }
        q += kist;
      }
      q += an(x + (klein ? kipp * 7 : 0), y0, g, sch + lehnt * (h > 300 ? .55 : 0) + wank);
      // Noten steigen aus jedem Mund, jede Stimme in ihrer Höhe
      if (sing) for (let j = 0; j < 9; j++) { const t0 = (klein ? 140 : 32 + i * 5) + j * 19, t = f - t0; if (t < 0 || t > 30 || t0 > (klein ? 170 : 166)) continue; const e = Math.min(t / 6, 1) * (t > 24 ? (30 - t) / 6 : 1), r = (i + j) % 2 ? 1 : -1; vo += e > .05 ? note(x + r * (96 + t * 1.1) + 8 * Math.sin(t * .25), N - (klein ? hebt : 0) - h - 22 - t * 2.6 + (r > 0 ? 0 : 26), 1.15 * e, 7 * Math.sin(t * .3)) : ""; }
      if (!klein && f >= 192 + i * 2 && f < 204 + i * 2) vo += knall(x, N - h - 6, 62, (f - 192 - i * 2) / 12, 3, Math.PI * 1.25, Math.PI * 1.75, 6);
    });
    setze(this.balken, q); setze(this.vorn, vo);
  }
};

/* ---- 632 Offene Tabs auf dem Sofa ------------------------------------------ */
const p65Tabs = {
  n: 312, BODEN: 944, BLEIBT: 16,
  baue(svg) {
    const { BODEN } = this;
    svg.innerHTML = grund("p65g-r"); svg = this.welt = neu(svg, ""); neu(svg, NATUR.platte(40, 1880, 1000, { tiefe: 120 }));
    // An der Wand: ein Bild über dem Sofa, ein Fenster mit Mond über dem Bett
    neu(svg, eck(330, 190, 420, 290, WEISS, 6) + eck(356, 216, 368, 238, WEISS, 4) + linie("M356,410L456,300L520,366L600,268L724,410", 5) + eck(1366, 130, 400, 360, WEISS, 6) + eck(1390, 154, 352, 312, "url(#p65g-r)", 5) + `<path d="M1600,220a64,64 0 1 0 50,104a76,76 0 0 1 -50,-104Z"${strichArt(5, WEISS)}/>` + linie("M1566,154V466M1390,310H1742", 9) + eck(1346, 490, 440, 22, WEISS, 6));
    // Sofa: Lehne, Armlehnen, Sitz; Bett von vorn mit Kopfteil und Matratze
    this.lehne = neu(svg, eck(120, 640, 960, 260, "url(#p65g-r)", 6)); this.h = lagen(svg, 1)[0];
    neu(svg, eck(150, 858, 900, 62, WEISS, 6) + linie("M450,858v62M750,858v62", 5) + eck(76, 742, 78, 190, WEISS, 6) + eck(1046, 742, 78, 190, WEISS, 6) + [110, 1070].map(x => eck(x, 932, 24, 20, WEISS, 5)).join(""));
    [this.bett, this.mensch, this.vorn] = lagen(svg, 3);
    // Plätze: sieben auf der Lehne, sieben dahinter gedrängt, sechs vorn; Nummer 16 bleibt übrig
    this.P = [...Array(20)].map((_, i) => i < 7 ? [190 + i * 137, 650, -4 + 8 * zufall(i)] : i < 14 ? [176 + (i - 7) * 143, 770, -6 + 12 * zufall(i + 3)] : [228 + (i - 14) * 148, 864, -3 + 6 * zufall(i + 5)]);
    this.art = [...Array(20)].map((_, i) => i === 16 ? "singt" : ["redet", "gaehnt", "redet", "schaut", "redet", "lacht", "schaut"][(i * 3) % 7]);
    this.folge = [...Array(20).keys()].filter(i => i !== 16).sort((a, b) => this.P[b][0] - this.P[a][0] + 260 * (zufall(a) - zufall(b)));
    this.A = person({ wer: "brille", g: 4.5, x: 1194, y: BODEN, blick: 292, saat: 3, wege: [{ ab: 22, dreh: 345, n: 9 }, { ab: 46, dreh: 292, n: 9 }, { ab: 170, dreh: 14, n: 12 }, { ab: 206, dreh: 270, n: 12 }, { ab: 219, geh: 846, takt: 9, schritt: 20, blick: 270 }], haltung: [[0, 0, { mund: "ruhig", seh: [-.6, .3] }], [26, 8, { mund: "runter", brauen: "sorge", kopf: { neig: -4 } }], [50, 9, { mund: "laecheln", brauen: "keine", kopf: { neig: 0 } }], [186, 10, { mund: "laecheln", seh: [.4, .5] }], [204, 8, { seh: [-.6, .3] }], [276, 10, { mund: "froh", seh: [-.6, .4], kopf: { neig: 7 } }]] });
    this.letzt = mime(["ruhig", { da: 0 }], [[22, 8, "singt"], [204, 9, ["staunt", { bx: -.6 }]], [222, 8, ["ruhig", { bx: .9, by: -.2 }]], [262, 9, ["verlegen", { bx: .8, by: -.6 }]], [286, 9, ["froh", { bx: .7, by: -.6 }]]], 5);
  },
  // Browserfenster als Wesen: Leiste mit drei Kästchen, darunter das Gesicht; (0, 0) unten Mitte
  fenster(m, i, gruen = 0) { return eck(-72, -118, 144, 118, WEISS, 5) + linie("M-72,-90h144", 4) + eck(-62, -111, 14, 14, gruen ? GRUEN : i % 3 ? WEISS : "url(#p65g-r)", 3.5) + linie(`M-38,-104h${40 + 40 * zufall(i)}`, 4) + miene(0, -58, .92, m, { ab: 28, mund: 38, raster: "p65g-r" }); },
  miene(f, i, schlaf) {
    const da = weich(f, 14 + 10 * zufall(i * 3), 7), a = this.art[i], t = f * .42 + i * 2.1, u = Math.max(Math.sin(t) * Math.sin(t * .37 + i), 0), bx = Math.sin(f * .05 + i * 2) > 0 ? .8 : -.8;
    const p = a === "redet" ? mimik("ruhig", { mo: .9 * u, bx, mb: 15 }) : a === "gaehnt" ? mimik(["muede", "gaehnt"][Math.sin(f * .07 + i) > .2 ? 1 : 0], { mo: 1.2 * Math.max(Math.sin(f * .07 + i) - .2, 0) }) : a === "lacht" ? mimik("lacht", { mo: .5 + .5 * u }) : mimik("staunt", { bx, by: .2, mo: .4 });
    const r = {}; const s = mimik("schlaeft"); for (const k in p) r[k] = mische(p[k], s[k], schlaf); r.da = da; return r;
  },
  zeige(f) {
    const { BODEN, P } = this; let hinten = "", vorn = ""; { const k = weich(f, 48, 22) * (1 - weich(f, 206, 34)), e = weich(f, 206, 34), s = mische(mische(1.46, 1.52, e), 1, k), x = mische(mische(690, 720, e), 960, k), y = mische(712, 540, k); this.welt.setAttribute("transform", `translate(${r1(960 - x * s)} ${r1(540 - y * s)}) scale(${s.toFixed(4)})`); }
    const im = this.folge.map((i, k) => { const ab = 58 + k * 4.7, x0 = P[i][0], xl = Math.max(x0 + 70, 230), lauf = Math.max((1262 - xl) / 23, 6), t1 = ab + 11, t2 = t1 + lauf, zeile = Math.floor(k / 7), sp = k % 7, zx = [1330, 1336, 1336][zeile] + sp * [80, 80, 80][zeile], zy = 792 + zeile * 58; return { i, k, ab, x0, xl, t1, t2, t3: t2 + 13, zeile, zx, zy, lauf }; });
    // auf dem Sofa: es wird gerückt, gehüpft, geredet
    const rest = new Map(im.map(q => [q.i, q]));
    for (let i = 0; i < 20; i++) { const q = rest.get(i); if (q && f >= q.ab) continue; const [x, y, w] = P[i], da = weich(f, 18, 10), ruhe = i === 16 ? 1 - weich(f, 196, 12) : 1; const m = i === 16 ? this.letzt(f) : this.miene(f, i, 0), dr = da * ruhe * 7 * Math.sin(f * .11 + i * 1.7), hu = da * ruhe * 9 * Math.max(Math.sin(f * .23 + i * 2.3), 0) ** 2, mo = i === 16 && f < 204 ? { ...m, mo: m.mo * (.4 + .8 * Math.max(Math.sin(f * .3), 0)) } : m;
      hinten += an(x + dr, y - hu, this.fenster(mo, i, i === 16 && f >= 286), w * (i === 16 ? 1 - weich(f, 200, 12) : 1) + da * ruhe * 3 * Math.sin(f * .17 + i), 1, 1 + .04 * da * ruhe * Math.sin(f * .23 + i)); }
    if (f < 206 && f > 30) for (let j = 0; j < 9; j++) { const t = f - 34 - j * 19; if (t > 0 && t < 30) hinten += note(P[16][0] + (j % 2 ? 70 : -58) + 7 * Math.sin(t * .25), P[16][1] - 128 - t * 3.4, Math.min(t / 6, (30 - t) / 6, 1) * 1.05, 6 * Math.sin(t * .3)); }
    // unterwegs: herunterspringen, laufen, ins Bett hüpfen
    const LY = 984; for (const q of im) {
      if (f < q.ab || f >= q.t3) continue; const m = this.miene(f, q.i, anteil(f, q.t2, 13) * .8); let s = "";
      if (f < q.t1) { const u = (f - q.ab) / 11, x = mische(q.x0, q.xl, u), y0 = P[q.i][1], y = mische(y0, LY - 26, u * u) - 70 * Math.sin(Math.PI * u) * (1 - .4 * u); s = wesen({ x, y: y + 26 * u, b: 144, h: 118, koerper: this.fenster(m, q.i), beinl: 26 * u, neig: 9 * Math.sin(Math.PI * u), w: 5 }); vorn += s; }
      else if (f < q.t2) { const u = f - q.t1, weit = (q.xl - 0) + 23 * u, st = Math.min(u / 3, 1); s = wesen({ x: weit, y: LY - 8 * (q.k % 3), b: 144, h: 118, koerper: this.fenster(m, q.i), beinl: 26, weg: 23 * u, S: 74, hub: 14, geht: st, neig: 5, w: 5, spreiz: .2 }); vorn += s; }
      else { const u = (f - q.t2) / 13, xa = q.xl + 23 * q.lauf, x = mische(xa, q.zx, u), y = mische(LY - 26 - 8 * (q.k % 3), q.zy, u) - 190 * Math.sin(Math.PI * u) * (1 - .15 * u), g = mische(1, .56, u); vorn += an(x, y, this.fenster(m, q.i), 14 * Math.sin(Math.PI * u), g); }
    }
    // Bett: Kopfteil, drei Reihen, je Reihe ein Streifen Decke; zum Schluss zieht die Person die Decke hoch
    let b = eck(1276, 640, 592, 330, "url(#p65g-r)", 6) + eck(1262, 618, 620, 34, WEISS, 6) + eck(1290, 700, 564, 250, WEISS, 5); const zieht = weich(f, 190, 12);
    for (const z of [0, 1, 2]) {
      b += eck(1296, 744 + z * 58, 552, 60, WEISS, 4);
      for (const q of im) if (q.zeile === z && f >= q.t3) { const t = f - q.t3, sch = 1 + .02 * Math.sin(f * .09 + q.k); b += an(q.zx, q.zy + 5 * Math.exp(-t / 4) * Math.sin(t * .9), this.fenster(this.miene(f, q.i, weich(t, -3, 9)), q.i), 0, .56, .56 * sch); }
      b += eck(1290, 780 + z * 58 + (z < 2 ? 0 : 0) - 8 * zieht, 564, 40 + 8 * zieht, WEISS, 4);
    }
    const dy = mische(916, 878, zieht); b += eck(1282, dy, 580, 984 - dy, WEISS, 6) + linie(`M1282,${r1(dy + 24)}h580`, 4) + [0, 1, 2, 3, 4, 5].map(i => linie(`M${1330 + i * 97},${r1(dy + 50)}v${r1(Math.max(960 - dy - 40, 8))}`, 3.5)).join("") + eck(1262, 960, 620, 26, WEISS, 6);
    if (f > 214) for (let j = 0; j < 3; j++) { const t = (f - 214 - j * 26) % 78; if (t > 0 && t < 60) b += linie(`M${1500 + j * 110 + t * .5},${r1(604 - t * 1.5)}h${r1(20 * Math.min(t / 10, 1))}l${r1(-20 * Math.min(t / 10, 1))},${r1(22 * Math.min(t / 10, 1))}h${r1(20 * Math.min(t / 10, 1))}`, 5.5); }
    setze(this.bett, b); setze(this.h, hinten); setze(this.vorn, vorn);
    // Person: Hände an den Ohren, dann winkt sie, deckt zu, geht zum Sofa und setzt sich
    let p = this.A(f); const ohr = weich(f, 28, 8) * (1 - weich(f, 48, 8)), wink = weich(f, 54, 8) * (1 - weich(f, 160, 9)), sitz = weich(f, 264, 16), dreh = weich(f, 260, 12);
    if (f >= 260) p = { ...p, blick: 270 + 22 * dreh, beine: steh(846, BODEN, 270 + 22 * dreh, 4.5) };
    const dk = weich(f, 182, 9) * (1 - weich(f, 199, 8)); if (dk > 0) p = { ...p, huefte: [2.5 * dk, 9 * dk], kopf: { neig: 7 * dk, dreh: 0 } };   // geht von vorn gesehen leicht in die Knie
    const ruh = [{ winkel: [4, 14] }, { winkel: [6, 16] }], S0 = MENSCH.stelle({ ...p, arme: ruh }); let arme = p.unterwegs ? p.arme : ruh;
    if (ohr > 0) arme = [{ zu: [mische(S0.haende[0][0], S0.haende[0][0] < S0.haende[1][0] ? 1110 : 1272, ohr), mische(S0.haende[0][1], 566, ohr)], hand: "offen", lage: "vorn" }, { zu: [mische(S0.haende[1][0], S0.haende[0][0] < S0.haende[1][0] ? 1272 : 1110, ohr), mische(S0.haende[1][1], 566, ohr)], hand: "offen", lage: "vorn" }];
    if (wink > 0) arme = [ruh[0], ueber(ruh[1], { winkel: [72 + 10 * Math.sin(f * .3), 34 + 26 * Math.sin(f * .3 - .6)], hand: "offen" }, wink)];
    if (dk > 0) arme = [ruh[0], { zu: [mische(S0.haende[1][0], 1312, dk), mische(S0.haende[1][1], dy + 6, dk)], hand: "faust", lage: "vorn" }];
    p = sitzend(p, sitz, { vor: 66, sitz: 74 }); if (sitz > 0) arme = [ueber(ruh[0], { winkel: [30, 52] }, sitz), ueber(ruh[1], { winkel: [mische(34, 62, weich(f, 276, 12)), 44], hand: "offen" }, sitz)];
    setze(this.mensch, MENSCH.zeichne({ ...p, arme }));
  }
};

/* ---- 633 Server mit Fieber ------------------------------------------------- */
const p65Server = {
  n: 296, BODEN: 962,
  baue(svg) {
    const { BODEN } = this;
    svg.innerHTML = grund("p65h-r", NATUR.platte(60, 1860, BODEN + 14, { tiefe: 130 }));
    // Fenster rechts, der Flügel schwenkt nach innen
    neu(svg, `<g transform="translate(0 84)">` + eck(1330, 170, 420, 470, WEISS, 7) + eck(1352, 192, 376, 426, PAPIER, 5) + NATUR.wolke(1600, 380, 190, { form: 1 }) + `<path d="M1420,618V520q0,-46 46,-46t46,46v98"${strichArt(5, WEISS)}/>` + linie("M1466,618v-74", 5) + eck(1306, 640, 468, 26, WEISS, 6) + "</g>");
    [this.fluegel, this.kabel, this.schrank, this.mensch, this.vorn] = lagen(svg, 5); this.fluegel.setAttribute("transform", "translate(0 84)");
    this.A = person({ wer: "dutt", g: 4.9, x: 1140, y: BODEN, blick: 290, saat: 2, wege: [{ ab: 62, dreh: 90, n: 12 }, { ab: 74, geh: 1272, takt: 9, schritt: 12, blick: 90 }, { ab: 124, dreh: 270, n: 12 }, { ab: 136, geh: 1080, takt: 9, schritt: 16, blick: 270 }], haltung: [[0, 0, { mund: "ruhig", seh: [-.6, 0] }], [30, 8, { mund: "klein", augen: "gross", brauen: "sorge" }], [66, 8, { mund: "gepresst", augen: "punkt", brauen: "keine" }], [128, 8, { mund: "ruhig", brauen: "sorge" }], [206, 8, { brauen: "keine" }], [262, 10, { mund: "froh", augen: "froh" }]] });
    this.mime = mime(["muede", { da: 0, auf: .4 }], [[18, 10, ["muede", { bx: .6, bl: 1, braue: -16, mk: -.4 }]], [42, 8, ["traurig", { bx: .9, auf: .5 }]], [100, 8, ["muede", { bx: .9, bl: 1, braue: -14 }]], [152, 9, ["schlaeft", { bl: 1, braue: -12, mk: .1 }]], [186, 8, ["muede", { bx: .8, auf: .5 }]], [214, 8, ["staunt", { bx: .4, by: .7, auf: .9, mo: .2 }]], [232, 12, ["schlaeft", { mb: 12, mo: .7 }]], [254, 10, ["ruhig", { bx: .8 }]], [268, 9, ["froh", { bx: .8 }]]], 4);
  },
  zeige(f) {
    const { BODEN } = this, X = 330, B = 540, OB = 214, UN = BODEN - 40, krank = 1 - weich(f, 214, 26), heiss = weich(f, 0, 1) * krank;
    // Fenster: geht auf, danach strömt Luft herein
    const auf = weich(f, 98, 16), c = Math.cos(auf * 1.25), L = 1728; setze(this.fluegel, vieleck([[L, 192], [L - 376 * c, 192 + 46 * Math.sin(auf * 1.25)], [L - 376 * c, 618 + 40 * Math.sin(auf * 1.25)], [L, 618]].map((p, i) => p), auf > .02 ? WEISS : "none", 6) + vieleck([[L - 34 * c, 226], [L - 342 * c, 226 + 40 * Math.sin(auf * 1.25)], [L - 342 * c, 584 + 36 * Math.sin(auf * 1.25)], [L - 34 * c, 584]], auf > .02 ? "url(#p65h-r)" : "none", 4) + eck(L - 366 * c, 392 + 40 * auf, 12, 48, WEISS, 4));
    // Kabel: vier dicke Bündel links hinab und nach rechts zur Leiste; drei davon zieht die Person ab
    const los = i => weich(f, 214 + i * 11, 9), LX = 990, LY = BODEN - 6; let k = eck(LX - 104, LY - 34, 252, 40, WEISS, 6), stecker = "";
    [0, 1, 2, 3].forEach(i => { const u = i < 3 ? los(i) : 0, zx = LX - 70 + i * 58, ex = mische(zx, 742 + i * 46, u), ey = mische(LY - 32, LY - 10 + i * 4, u * u) - 60 * Math.sin(Math.PI * u), hx = X + B - 6, hy = UN - 330 + i * 62; k += rohr(`M${hx},${hy}C${hx + 90 + i * 14},${hy + 10} ${r1(mische(zx, ex + 60, u))},${r1(mische(LY - 190 + i * 18, LY - 90, u))} ${r1(ex)},${r1(ey - 28)}`, 17, 4.5) + an(ex, ey, eck(-17, -34, 34, 34, i === 3 ? WEISS : WEISS, 5) + (u > .02 ? linie("M-8,2v12M8,2v12", 5) : ""), 74 * u); });
    setze(this.kabel, k); void stecker;
    // Schrank: wankt im Fieber, atmet am Schluss tief aus
    const zitter = heiss * 2.4 * Math.sin(f * 1.7) * (.5 + .5 * Math.sin(f * .13)), wank = heiss * 1.1 * Math.sin(f * .09), tief = Math.sin(Math.PI * anteil(f, 218, 34)) * 1, sx = 1 + .02 * heiss * Math.sin(f * .2) + .045 * tief, m = this.mime(f), kopf = OB + 176;
    let s = eck(X + 30, UN, 56, 34, WEISS, 6) + eck(X + B - 86, UN, 56, 34, WEISS, 6), g = eck(-B / 2, OB - UN, B, UN - OB, WEISS, 7) + eck(-B / 2 + 26, OB - UN + 26, B - 52, 306, WEISS, 5);
    // Einschübe mit Lämpchen; im Fieber flackern alle, zuletzt ruhig, eines grün
    for (let i = 0; i < 4; i++) { const y = OB - UN + 354 + i * 82; g += eck(-B / 2 + 26, y, B - 52, 66, INK, 5) + hell([0, 1, 2, 3, 4, 5].map(j => `M${-B / 2 + 52 + j * 22},${y + 18}v30`).join(""), 5) + [0, 1, 2, 3].map(j => { const an_ = heiss > .3 ? zufall(Math.floor(f / 4) * 7 + i * 5 + j) > .45 : (Math.floor(f / 22) + i + j) % 3 === 0; return eck(B / 2 - 178 + j * 34, y + 22, 21, 21, i === 0 && j === 3 && f >= 244 ? GRUEN : an_ ? WEISS : INK, 0) + hell(`M${B / 2 - 178 + j * 34},${y + 22}h21v21h-21Z`, 3); }).join(""); }
    const fy = kopf - UN + 6; g += miene(0, fy, 2.15, m, { raster: "p65h-r", ab: 32, mund: 47 });
    if (heiss > .05 && f > 14) { const da = weich(f, 14, 8) * krank; g += [-1, 1].map(q => `<ellipse cx="${q * 158}" cy="${r1(fy + 74)}" rx="${r1(46 * da)}" ry="${r1(27 * da)}" fill="url(#p65h-r)"/>`).join(""); }
    // Wickel um die Stirn, Knoten rechts
    g += `<path d="M${-B / 2 - 12},${r1(OB - UN + 34)}Q0,${r1(OB - UN + 70)} ${B / 2 + 12},${r1(OB - UN + 34)}V${r1(OB - UN + 92)}Q0,${r1(OB - UN + 128)} ${-B / 2 - 12},${r1(OB - UN + 92)}Z"${strichArt(6, WEISS)}/>` + linie(`M${-B / 2 + 40},${r1(OB - UN + 66)}Q0,${r1(OB - UN + 98)} ${B / 2 - 60},${r1(OB - UN + 62)}`, 3.5) + vieleck([[B / 2 + 2, OB - UN + 58], [B / 2 + 66, OB - UN + 28 + 5 * Math.sin(f * .2)], [B / 2 + 58, OB - UN + 76]], WEISS, 5) + vieleck([[B / 2 + 2, OB - UN + 66], [B / 2 + 54, OB - UN + 118 + 5 * Math.sin(f * .2 + 1)], [B / 2 + 14, OB - UN + 116]], WEISS, 5) + kreis(B / 2 + 4, OB - UN + 62, 15, WEISS, 5);
    // Thermometer im Mund: die Säule fällt, dann rutscht es heraus
    const weg_ = anteil(f, 236, 16), saeule = mische(1, .3, weich(f, 206, 26)), tx = 22 + 30 * weg_, ty = fy + 98 + weg_ * weg_ * 620, tw = -24 + 74 * weg_ + 2 * zitter;
    if (weg_ < 1) g += an(tx, ty, eck(-10, -12, 196, 24, WEISS, 5) + `<rect x="8" y="-4" width="${r1(166 * saeule)}" height="8" fill="${INK}"/>` + linie("M60,-12v8M90,-12v8M120,-12v8M150,-12v8", 3), tw);
    s += an(X + B / 2 + zitter, UN, g, wank, sx, 1 - .03 * tief);
    // Hitze steigt auf, am Schluss ein langer Atem
    if (f > 6) for (let i = 0; i < 5; i++) { const t = (f + i * 17) % 50, u = t / 50, w = 58 * Math.sin(Math.PI * u) * (f < 6 + 50 ? weich(f, 6, 20) : 1) * krank; if (w > 4) s += linie(`M${r1(X + 70 + i * 100)},${r1(OB - 20 - 62 * u)}` + "q14,-15 0,-30t0,-30".replace(/14|-15|-30/g, v => r1(+v * w / 58)), 6); }
    if (f >= 234 && f < 268) { const u = (f - 234) / 34; s += [0, 1, 2].map(i => { const v = Math.min(Math.max(u * 1.5 - i * .2, 0), 1); return v > 0 && v < 1 ? NATUR.wolke(X + B / 2 + 110 + 420 * haus(v), kopf + 60 + i * 44 - 30 * v, 190 * Math.sin(Math.PI * Math.min(v * 1.1, 1)) * (1 - i * .2), { form: i, strich: 4.5 }) : ""; }).join(""); }
    if (heiss > .3 && f > 22) s += [0, 1].map(i => { const t = (f + i * 29) % 56; return t < 40 ? tropfen(X + (i ? B - 54 : 60), kopf - 40 + t * 3, 12 * Math.min(t / 6, 1) * krank) : ""; }).join("");
    setze(this.schrank, s);
    // Person: erschrickt, öffnet das Fenster, fächelt mit einer Mappe, zieht dann drei Kabel
    let p = this.A(f), v = ""; const ruh = [{ winkel: [4, 14] }, { winkel: [4, 14] }]; let arme = p.unterwegs ? p.arme : ruh, ding;
    const buck = weich(f, 200, 12) * (1 - weich(f, 248, 14)); if (buck > 0) p = MENSCH.misch(p, { ...p, ...MENSCH.beuge(1, .95) }, buck);
    const S0 = MENSCH.stelle({ ...p, arme: ruh }), h0 = S0.haende, zu = (a, b, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u)];
    const griff = [L - 366 * c + 6, 508 + 40 * auf];
    if (f >= 90 && f < 126) { const u = weich(f, 90, 8) * (1 - weich(f, 103, 14)); arme = [{ zu: zu(h0[0], griff, u), hand: "faust", lage: "vorn" }, ruh[1]]; }
    if (f >= 146 && f < 204) { const u = weich(f, 146, 10) * (1 - weich(f, 194, 9)), w = Math.sin((f - 152) * .62), M = [p.x - 128 + 14 * w, BODEN - 262 - 34 * w]; arme = [ruh[0], { zu: zu(h0[1], M, u), hand: "faust", haelt: true, lage: "vorn" }]; const m2 = zu(h0[1], M, u); ding = an(m2[0], m2[1], eck(-62, -126, 124, 134, WEISS, 5) + vieleck([[-62, -126], [-62, -144], [-12, -144], [-2, -126]], WEISS, 5) + linie("M-36,-92h72M-36,-66h52", 5), mische(20, -34 + 26 * w, u), Math.max(u, .01)); if (u > .8) v += [0, 1, 2].map(i => { const t = (f - 150 + i * 6) % 18, q = t / 18; return linie(`M${r1(p.x - 230 - 110 * q)},${r1(BODEN - 540 + i * 62)}q-22,-12 -44,0t-44,0`, 5 * Math.sin(Math.PI * q) + .5); }).join(""); }
    if (f >= 200 && f < 250) { const i = Math.min(Math.max(Math.floor((f - 209) / 11), 0), 2), t = f - 209 - i * 11, zx = LX - 70 + i * 58, vx = i ? LX - 70 + (i - 1) * 58 : zx, pos = i && t < 5 ? [mische(vx - 20, zx, weichU(t / 5)), LY - 96 + 32 * weichU(t / 5)] : [zx, LY - 64 - 50 * weichU((t - 5) / 5)], u = weich(f, 200, 9) * (1 - weich(f, 240, 9)); arme = [ruh[0], { zu: zu(h0[1], pos, u), hand: "faust", lage: "vorn" }]; }
    if (f >= 262) arme = [ruh[0], ueber(ruh[1], { winkel: [44, 74], hand: "daumen" }, weich(f, 262, 10))];
    const q = MENSCH.stelle({ ...p, arme, ding });
    setze(this.mensch, q.svg); setze(this.vorn, v);
  }
};

/* ---- 634 Postkarte zieht sich an ------------------------------------------- */
const p65Post = {
  n: 292, BODEN: 936,
  baue(svg) {
    const { BODEN } = this; svg.innerHTML = grund("p65i-r"); this.welt = neu(svg, ""); const w = this.welt;
    neu(w, NATUR.platte(60, 3900, BODEN + 30, { tiefe: 110 }));
    // zwei Hausfronten mit Jalousie, Briefkasten, zwei Laternen, dazwischen eine Kleiderstange mit Umschlägen
    const haus_ = (x, b) => eck(x, 214, b, BODEN - 256, WEISS, 6) + vieleck([[x - 34, 214], [x + 40, 96], [x + b - 40, 96], [x + b + 34, 214]], "url(#p65i-r)", 6) + eck(x - 14, BODEN - 66, b + 28, 24, WEISS, 5);
    neu(w, haus_(610, 560) + haus_(2620, 560)); [this.leute, this.stange, this.karte] = lagen(w, 3);
    this.fenster = [[890, 400, 0], [2900, 400, 1]];
    this.mime = mime(["ruhig", { da: 0 }], [[14, 9, ["ruhig", { by: .3 }]], [26, 8, ["froh", { bx: .7 }]], [98, 7, ["staunt", { bx: -.8, by: -.4 }]], [112, 7, ["angst", { bx: .8, by: -.8 }]], [124, 8, ["verlegen", { bx: .1, by: .6 }]], [136, 7, ["angst", { bx: .8, rot: 1 }]], [160, 6, ["froh", { bx: .7, by: -.3, rot: .5 }]], [174, 5, "kneift"]], 7);
    this.mime2 = mime(["staunt", { da: 0 }], [[186, 8, ["staunt", { by: -.6 }]], [198, 8, ["froh", { by: -.7 }]], [216, 8, ["selig"]], [230, 8, ["froh", { bx: .7, by: -.1 }]]], 2);
  },
  // Postkarte, (0, 0) unten Mitte: Gruß in Zeilen, Marke, Anschrift; der Gruß zeigt, dass jeder mitlesen kann
  bild(m) { return eck(-215, -310, 430, 310, WEISS, 6) + eck(118, -290, 76, 88, "url(#p65i-r)", 5) + linie("M136,-226l18,-34l12,18l10,-14l10,30", 4) + linie("M70,-276q14,10 28,0t28,0M70,-256q14,10 28,0t28,0", 3.5) + linie([-112, -86, -60, -34].map((y, i) => `M-190,${y}q11,-14 22,0t22,0t22,0t22,0${i < 3 ? "t22,0t22,0" : ""}`).join(""), 4.5) + linie("M22,-124V-24", 4) + linie("M46,-96h146M46,-66h146M46,-36h96", 4) + miene(-46, -226, 1.45, m, { raster: "p65i-r", ab: 36, mund: 45 }); },
  huelle(m, klappe, siegel) { const v = eck(-232, -330, 464, 330, WEISS, 6) + linie("M-229,-3L-46,-150M229,-3L46,-150", 4) + miene(0, -104, 1.5, m, { ab: 36, mund: 45 }), y = -330 + mische(-178, 150, klappe); return v + (klappe > .5 ? vieleck([[-232, -330], [232, -330], [0, y]], WEISS, 6) : "") + (siegel > 0 ? an(0, -330 + 146, kreis(0, 0, 30, GRUEN, 5) + linie("M-13,1l9,11l17,-22", 6.5), -8, siegel) : ""); },
  // Augen zwischen den Lamellen
  jalousie([x, y], p) { const auf = weichU(Math.min(p.da, 1)); let s = eck(x - 180, y - 130, 360, 300, "url(#p65i-r)", 6) + miene(x, y + 6, 1.7, { ...p, mb: 0 }, { ab: 44 }); for (let i = 0; i < 11; i++) { const v = y - 128 + i * 27.4, d = i < 5 ? -Math.max(i - 1.6, 0) * 7.4 * auf : i > 5 ? Math.max(8.4 - i, 0) * 7.4 * auf : 0; if (i === 5 && auf > .4) continue; s += eck(x - 176, v + d, 352, i === 5 ? 24 * (1 - auf) : 21, WEISS, 4); } return s + eck(x - 196, y - 146, 392, 24, WEISS, 6) + eck(x - 202, y + 168, 404, 24, WEISS, 6); },
  laterne(x, beug, p, q = 1) { const K = this.BODEN - 20, o = 210, kx = x + q * 190 * beug, ky = o + 150 * beug * beug, d = q * 58 * beug; return rohr(`M${x},${K}V${o + 330}Q${x},${r1(o + 60 - 20 * beug)} ${r1(kx)},${r1(ky)}`, 28, 6) + eck(x - 34, K - 14, 68, 26, WEISS, 6) + an(kx, ky, vieleck([[-58, 0], [58, 0], [82, 132], [-82, 132]], WEISS, 6) + eck(-66, -24, 132, 26, "url(#p65i-r)", 6) + miene(0, 70, 1.25, { ...p, mb: 0 }, { ab: 32 }), d); },
  zeige(f) {
    const { BODEN } = this, g1 = fahrt((f - 34) / 66), lauf1 = 1030 * g1, g2 = fahrt((f - 138) / 24), lauf2 = 430 * g2, g3 = fahrt((f - 230) / 54), lauf3 = 800 * g3;
    const x1 = 420 + lauf1 + lauf2, rein = weich(f, 166, 1), X3 = 2160 + lauf3, wo = f < 166 ? x1 : f < 182 ? mische(1880, 2160, weichU((f - 166) / 16)) : X3;
    // Kamera geht mit, erst knapp hinterher
    const kam = mische(720, 900, 0) + (f < 34 ? 0 : 1020 * weichU((f - 36) / 74)) + 460 * weich(f, 140, 34) + 800 * weich(f, 232, 56); this.welt.setAttribute("transform", `translate(${r1(960 - kam * 1.18)} ${r1(-.18 * 1010)}) scale(1.18)`);
    const blick = (x, y) => { const a = Math.atan2(BODEN - 260 - y, wo - x); return { bx: .95 * Math.cos(a), by: .95 * Math.sin(a) }; };
    // Zuschauer: erwachen, sobald die Karte vorbeikommt, lesen Zeile für Zeile mit, wenden sich am Schluss ab
    const lese = .35 * Math.sin(f * .55), p1 = mimik("ruhig", blick(890, 400), { da: weich(f, 50, 9) }), enttaeuscht = weich(f, 258, 12);
    let s = this.jalousie(this.fenster[0], { ...p1, bx: p1.bx + lese * .5 }); const b2 = blick(2900, 400), p2 = mimik("ruhig", { bx: mische(b2.bx, -.9, enttaeuscht), by: mische(b2.by, -.7, enttaeuscht), da: weich(f, 232, 9), auf: mische(.95, .4, enttaeuscht) }); s += this.jalousie(this.fenster[1], p2);
    const l1 = weich(f, 78, 18) * (1 - .55 * weich(f, 206, 20)), bl1 = blick(1500, 420), p3 = mimik("ruhig", { ...bl1, da: weich(f, 74, 8), auf: 1 }); s += this.laterne(1700, l1, { ...p3, bx: p3.bx + lese }, -1);
    const wach = weich(f, 244, 8), l2 = weich(f, 246, 14) * (1 - weich(f, 262, 16)), p4 = mimik("ruhig", { ...(enttaeuscht > .5 ? { bx: .8, by: -.8 } : blick(3300, 380)), da: wach, auf: mische(1, .42, enttaeuscht) }); s += this.laterne(3420, l2, p4, -1);
    // Briefkasten: die Klappe hebt sich, dahinter zwei Augen
    { const da = weich(f, 62, 8), bb = blick(1270, 620), kl = da * (1 - weich(f, 214, 10)); s += eck(1262, 640, 26, BODEN - 660, WEISS, 5) + eck(1184, 440, 182, 214, WEISS, 6) + eck(1206, 476, 138, 66, "url(#p65i-r)", 5) + miene(1275, 509, .95, { ...mimik("ruhig", bb, { da: kl, bx: bb.bx + lese }), mb: 0 }, { ab: 32 }) + (kl < .5 ? eck(1206, 476, 138, 66 * (1 - kl), WEISS, 5) : vieleck([[1206, 476], [1344, 476], [1354, 476 - 40 * kl], [1196, 476 - 40 * kl]], WEISS, 5)) + eck(1228, 578, 94, 48, WEISS, 5) + linie("M1244,602h62", 4); }
    setze(this.leute, s);
    // Kleiderstange mit drei Umschlägen auf Bügeln, der mittlere wird genommen
    const RX = 2160, nimm = weich(f, 160, 9); let k = ""; const haengt = (x, w_, voll) => an(x, 262, linie("M0,4v-16q0,-14 13,-14t11,13", 5) + (voll ? vieleck([[-66, 40], [0, 4], [66, 40]], "none", 5) + eck(-104, 40, 208, 150, WEISS, 5) + linie("M-104,40L0,122L104,40", 5) : vieleck([[-66, 40], [0, 4], [66, 40]], "none", 5)), w_);
    k += rohr(`M${RX - 330},${BODEN - 20}V236H${RX + 330}V${BODEN - 20}`, 22, 5.5) + linie(`M${RX - 390},${BODEN - 16}h120M${RX + 270},${BODEN - 16}h120`, 14); [-220, 0, 220].forEach((d, i) => { const w_ = i === 1 ? 14 * nimm * Math.exp(-(f - 160) / 14) * Math.sin((f - 160) * .5) : 2 * Math.sin(f * .07 + i); k += haengt(RX + d, w_, i !== 1 || f < 160); });
    setze(this.stange, k);
    // die Karte selbst
    let t = ""; const m = this.mime(f), auf = weich(f, 22, 9);
    if (f < 166) { const geht = f < 120 ? weich(f, 33, 4) * (1 - weich(f, 96, 5)) : weich(f, 137, 3) * (1 - weich(f, 158, 4)), scham = weich(f, 122, 9), schau = 4 * Math.sin((f - 104) * .5) * weich(f, 104, 5) * (1 - weich(f, 120, 5)), hebt = weich(f, 158, 6);
      const deck = [[-24, -62], [30, -108]], frei = [[-250, -96 + 12 * Math.sin(f * .2)], [250, -96 - 12 * Math.sin(f * .2)]], z = [0, 1].map(i => [mische(frei[i][0], deck[i][0], scham), mische(frei[i][1], deck[i][1], scham)]); if (hebt > 0) z[1] = [mische(z[1][0], 236, hebt), mische(z[1][1], -360, hebt)];
      const haelt = scham > .05, steh_ = auf; t = wesen({ x: x1, y: BODEN, b: 430, h: 310, koerper: this.bild(m), beinl: 96 * steh_, weg: lauf1 + lauf2, S: f < 120 ? 120 : 104, hub: 34, geht, neig: 3 * geht + schau + (1 - auf) * 0 - 3 * scham * (1 - weich(f, 136, 6)), w: 7.5, spreiz: .2, sy: 1 - .06 * scham * (1 - hebt) + .05 * Math.sin(Math.PI * anteil(f, 22, 9)), arme: auf > .6 && !haelt ? [null, null] : undefined });
      if (haelt) t = t.replace(/<\/g>$/, "") + [0, 1].map(i => arm([(i ? 1 : -1) * 213, -150], z[i], i ? 1 : -1, 7.5, 1, 15)).join("") + "</g>"; }
    // der Umschlag kommt vom Bügel, steht offen da, die Karte springt hinein
    if (f >= 160) { const u = weichU((f - 160) / 9), fall_ = u, gr = mische(.45, 1, fall_), yU = mische(302 + 150, BODEN - 4, fall_ * fall_), x = f < 224 ? 2160 : X3, drin = f >= 182, beine_ = weich(f, 184, 8), zu_ = weich(f, 200, 12), siegel = f < 212 ? 0 : mische(1.7, 1, weich(f, 212, 6)), wackel = drin ? 5 * Math.exp(-(f - 182) / 7) * Math.sin((f - 182) * .9) : 0, geht = weich(f, 229, 4) * (1 - weich(f, 280, 5));
      // Rückwand mit offener Lasche liegt hinter der Karte
      const hoch = drin ? 96 * beine_ : 0, lasche = zu_ < .5 ? an(x, yU - hoch, vieleck([[-232, -330], [232, -330], [0, r1(-330 - 178 * Math.cos(zu_ * Math.PI))]], "url(#p65i-r)", 6), wackel, gr) : "";
      let h = lasche; if (f >= 166 && f < 192) { const v = (f - 166) / 16, kx = mische(1880, 2160, weichU(Math.min(v * 1.15, 1))), ky = v < 1 ? mische(BODEN, BODEN - 12, v) - 400 * Math.sin(Math.PI * Math.min(v, 1)) - (v < .5 ? 0 : 0) : BODEN - 12 - hoch; const st = v < 1 ? wesen({ x: kx, y: ky, b: 430, h: 310, koerper: this.bild(m), beinl: 96 * (1 - weich(f, 174, 7)), w: 7.5, spreiz: .2, neig: 9 * Math.sin(Math.PI * v), arme: [[-236, -330 + 60 * v], [236, -330 + 60 * v]], schulter: .6 }) : an(kx, ky, this.bild(m), wackel); h += st; }
      const m2 = this.mime2(f), koerper = this.huelle(m2, zu_, siegel);
      if (!drin) h += an(x, yU, koerper, 0, gr); else { const zieht = weich(f, 194, 6) * (1 - weich(f, 216, 8)), ty = -330 + mische(-168, 146, zu_), za = [-1, 1].map(q => [mische(q * 266, q * mische(60, 46, zu_), zieht), mische(-110, ty * 1, zieht)]), stolz = weich(f, 218, 10); h += wesen({ x, y: BODEN, b: 464, h: 330, koerper, beinl: 96 * beine_, weg: lauf3, S: 124, hub: 34, geht, neig: wackel - 1.5 * stolz, w: 7.5, spreiz: .2, sy: 1 + .035 * stolz + .04 * Math.sin(Math.PI * anteil(f, 212, 8)), arme: beine_ > .6 && zieht < .02 ? [null, null] : undefined, vorn: zieht >= .02 ? [0, 1].map(i => arm([(i ? 1 : -1) * 229, -165], za[i], i ? 1 : -1, 7.5, 1, 15)).join("") : "" }); if (f >= 217 && f < 230) h += knall(x, yU - hoch - 184, 62, (f - 217) / 13, 10); }
      t += h; }
    setze(this.karte, t);
  }
};

/* ---- 635 Geräte im Ruhestand ----------------------------------------------- */
/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
const p65Bank = {
  n: 296, SITZ: 716, BODEN: 930, varianten: { handy: "Ein fast neues Handy setzt sich dazu", rechner: "Ein junger Rechner mit Kursprogramm setzt sich dazu" }, TEXTE: { rechner: "KURSPROGRAMM" },
  baue(svg, v) {
    this.rechner_ = v === "rechner"; this.NB = this.rechner_ ? 236 : 168; this.NH = this.rechner_ ? 262 : 316;
    const { SITZ, BODEN } = this; svg.innerHTML = grund("p65j-r"); const w = this.welt = neu(svg, "");
    neu(w, NATUR.platte(30, 1890, BODEN + 20, { tiefe: 130 }) + NATUR.wolke(420, 150, 230, { form: 0 }) + NATUR.wolke(1240, 110, 170, { form: 2 }));
    // Bank: Lehne aus drei Latten hinten, Sitz vorn; rechts ein Laternenmast mit Kalender
    neu(w, [430, 490, 550].map(y => eck(150, y + 16, 1290, 40, WEISS, 5)).join("") + [250, 1310].map(x => eck(x, 420, 30, 300, WEISS, 5)).join(""));
    neu(w, eck(1628, -300, 34, BODEN + 290, WEISS, 6) + eck(1602, BODEN - 24, 86, 26, WEISS, 6)); [this.kalender, this.beine_, this.geraete] = lagen(w, 3);
    neu(this.beine_, eck(120, SITZ, 1350, 44, WEISS, 6) + [210, 1340].map(x => eck(x, SITZ + 44, 34, BODEN - SITZ - 44, WEISS, 6)).join("")); this.vorn = neu(w, "");
    const alt = (saat, ...p) => mime(["ruhig", { da: 0 }], p, saat);
    this.M = [
      alt(3, [16, 8, ["ruhig", { bx: .7 }]], [34, 8, ["froh", { bx: .8, by: -.7 }]], [60, 8, ["lacht", { bx: .8 }]], [92, 8, ["ruhig", { bx: .95 }]], [134, 8, ["froh", { bx: .95 }]], [168, 7, ["staunt", { bx: .95 }]], [206, 8, ["staunt", { bx: .95, by: -.5 }]], [232, 9, ["traurig", { bx: .9 }]], [270, 10, ["ruhig", { bx: .9 }]]),
      alt(5, [22, 8, ["ruhig", { bx: -.7 }]], [40, 8, ["froh", { bx: .7, by: -.7 }]], [66, 8, ["lacht"]], [94, 8, ["ruhig", { bx: .9 }]], [138, 8, ["froh", { bx: .9 }]], [170, 7, ["skeptisch", { bx: .95, by: 0 }]], [200, 8, ["staunt", { bx: .95, by: -.6 }]], [236, 9, ["traurig", { bx: .9 }]], [268, 10, ["ruhig", { bx: .9 }]]),
      alt(8, [28, 8, ["ruhig", { bx: -.8 }]], [46, 8, ["froh", { bx: -.7, by: -.7 }]], [72, 8, ["lacht"]], [90, 8, ["ruhig", { bx: .9 }]], [130, 8, ["froh", { bx: .9 }]], [166, 7, ["skeptisch", { bx: .95, by: .1 }]], [196, 8, ["staunt", { bx: .9, by: -.8 }]], [230, 9, ["traurig", { bx: .9, by: 0 }]], [262, 10, ["froh", { bx: .9 }]])];
    this.neu_ = mime(["froh", { bx: -.8 }], [[128, 8, ["froh", { bx: -.9 }]], [146, 8, ["froh", { bx: -.8, by: -.6 }]], [174, 7, ["ruhig", { bx: -.8 }]], [186, 8, ["verlegen", { bx: -.3, by: .8 }]], [208, 8, ["staunt", { bx: .95, by: -.6 }]], [226, 9, ["traurig", { bx: -.1, by: .8 }]], [264, 10, ["ruhig", { bx: -.9, by: -.1 }]], [276, 9, ["froh", { bx: -.9, by: -.1 }]]], 11);
  },
  // Foto mit Torte und vielen Kerzen: je Jahr eine
  foto(n, f) { const R = Math.min(n, 9), z = Math.ceil(n / 9); let s = eck(-74, -78, 148, 156, WEISS, 5) + eck(-61, -65, 122, 106, PAPIER, 3.5) + eck(-46, 8, 92, 28, WEISS, 4) + linie("M-46,18q8,9 15,0t15,0t16,0t15,0t15,0t16,0", 3.5) + (n > 3 ? eck(-34, -14, 68, 22, WEISS, 4) : ""); const o = n > 3 ? -14 : 8; for (let r = 0; r < z; r++) { const k = r < z - 1 ? 9 : n - 9 * (z - 1); for (let i = 0; i < k; i++) { const x = (i - (k - 1) / 2) * 7.4 * (n < 4 ? 2.4 : 1) + (r % 2 ? 3 : 0), y = o - r * 9; s += linie(`M${r1(x)},${y}v-11`, 3) + kreis(x, y - 15 + .8 * Math.sin(f * .5 + i), 1.6, INK, 0); } } return s; },
  telefon(m, f) { return eck(-120, -190, 240, 190, WEISS, 6) + `<path d="M-140,-196q-6,-52 40,-52h200q46,0 40,52h-58v-16h-164v16Z"${strichArt(6, WEISS)}/>` + [0, 1, 2, 3, 4, 5].map(i => eck(-60 + (i % 3) * 44, -66 + Math.floor(i / 3) * 30, 32, 21, WEISS, 4)).join("") + miene(0, -138, 1.02, m, { ab: 32, mund: 42 }); },
  roehre(m, f) { return linie("M-40,-262L-96,-352M40,-262L88,-344", 6) + kreis(-96, -352, 8, WEISS, 5) + kreis(88, -344, 8, WEISS, 5) + eck(-166, -262, 332, 262, WEISS, 6) + `<path d="M-142,-226Q-142,-240 -128,-240Q-22,-248 82,-240Q96,-240 96,-226Q102,-134 96,-44Q96,-30 82,-30Q-22,-22 -128,-30Q-142,-30 -142,-44Q-148,-134 -142,-226Z"${strichArt(5, WEISS)}/>` + linie("M-118,-206l28,-16M-118,-184l58,-34", 4) + kreis(130, -206, 15, WEISS, 5) + kreis(130, -160, 15, WEISS, 5) + linie("M118,-104h26M118,-88h26M118,-72h26M118,-56h26", 5) + miene(-22, -150, 1.45, m, { ab: 32, mund: 45 }); },
  kassette(m, f) { const d = f * 5, spule = x => kreis(x, -56, 23, WEISS, 4.5) + an(x, -56, linie("M0,-14V14M-12,-7L12,7M-12,7L12,-7", 4.5), d); return linie("M-120,-206v-42h240v42", 9) + eck(-160, -208, 320, 208, WEISS, 6) + eck(-84, -92, 168, 72, "url(#p65j-r)", 5) + spule(-46) + spule(46) + [-122, 122].map(x => kreis(x, -56, 25, "url(#p65j-r)", 5)).join("") + miene(0, -156, 1.12, m, { ab: 33, mund: 40 }); },
  // Handy: schmal, blank, aber mit Sprüngen im Glas
  handy(m, risse) { if (this.rechner_) return this.rechner(m, risse); let s = eck(-84, -316, 168, 316, WEISS, 6) + eck(-71, -290, 142, 254, WEISS, 4.5) + eck(-18, -308, 36, 9, INK, 0) + miene(0, -188, 1.02, m, { ab: 32, mund: 45, raster: "p65j-r" }); if (risse > 0) { const w = 4 + 1.6 * Math.max(Math.sin(risse), 0); s += linie("M71,-262L38,-248L44,-232L18,-240L4,-262L-14,-256M38,-248L30,-272L44,-290M44,-232L62,-214L71,-216M18,-240L14,-228M-71,-78L-44,-92L-30,-72L-4,-82M-44,-92L-50,-116M-30,-72L-34,-50L-22,-36M-34,-50L-60,-44", w * .8); } return s; },
  // Rechner: aufgeklappt, der Bildschirm ist das Gesicht und hat Falten auf der Stirn, um die Augen und am Mund; auf der Kante steht, was er kann
  rechner(m, risse) { const w = 4 + (risse > .02 ? 1.2 * Math.max(Math.sin(risse), 0) : 0); return eck(-118, -262, 236, 206, WEISS, 6) + eck(-103, -248, 206, 178, PAPIER, 4.5) + miene(0, -152, 1.12, m, { ab: 36, mund: 44, raster: "p65j-r" }) + linie("M-46,-232q12,-8 23,0t23,0t23,0t23,0M-34,-219q9,-6 17,0t17,0t17,0t17,0M-92,-164l17,7M-94,-151h18M-92,-138l17,-7M92,-164l-17,7M94,-151h-18M92,-138l-17,-7M-44,-112q-9,11 -5,24M44,-112q9,11 5,24", w * .82) + eck(-124, -56, 248, 56, WEISS, 6) + wort(this.TEXTE.rechner, 0, -28, 31); },
  sitzt(x, y, koerper, f, i, { b = 300, bau = 1, neig = 0, arme = "", sx = 1, sy = 1 } = {}) { const S = this.SITZ, p = 13 * Math.sin(f * .1 + i * 1.9) * bau; const be = [-1, 1].map(q => { const hx = x + q * b * .2, fx = hx + p * (q < 0 ? 1 : -.8), L = 118 * bau; return L > 8 ? linie(`M${r1(hx)},${S + 6}q${r1(4)},${r1(L * .5)} ${r1(fx - hx)},${r1(L)}`, 7) + an(fx, S + 12 + L, `<path d="M-13,6h30q4,-15 -11,-16h-9q-10,1 -10,16Z"${strichArt(5, WEISS)}/>`, (q < 0 ? 1 : -.8) * p * -.5) : ""; }).join(""); return [an(x, y, koerper + arme, neig, sx, sy), be]; },
  zeige(f) {
    const { SITZ, BODEN } = this, zu = weich(f, 142, 26) * (1 - weich(f, 190, 20)), S = 1.08 + .36 * zu, cx = mische(960, 1150, zu), cy = mische(620, 540, zu); this.welt.setAttribute("transform", `translate(${r1(960 - cx * S)} ${r1(mische(620, 540, zu) - cy * S)}) scale(${S.toFixed(4)})`);
    // Kalender am Mast: erst zwei Tage gestrichen, der dritte ist grün
    { const w_ = 1.6 * Math.sin(f * .08) + 5 * weich(f, 200, 6) * Math.exp(-Math.max(f - 206, 0) / 9) * Math.sin((f - 200) * .6), gr = 1 + .1 * weich(f, 200, 9); let k = linie("M0,-20L-70,26M0,-20L70,26", 5) + eck(-128, 24, 256, 300, WEISS, 6) + eck(-128, 24, 256, 58, "url(#p65j-r)", 6) + [-70, 0, 70].map(x => eck(x - 7, 10, 14, 34, WEISS, 4.5)).join(""); for (let i = 0; i < 20; i++) { const x = -112 + (i % 5) * 45.4, y = 100 + Math.floor(i / 5) * 53; k += eck(x, y, 41, 45, i === 2 && f >= 200 ? GRUEN : WEISS, 4) + (i < 2 ? linie(`M${x + 9},${y + 10}l23,25m0,-25l-23,25`, 5) : ""); } setze(this.kalender, kreis(1645, 262, 9, INK, 0) + an(1645, 280, k, w_, gr)); }
    // Fotos werden herumgezeigt, danach hält das neue Handy seines hoch
    const lachen = weich(f, 58, 9) * (1 - weich(f, 90, 9)), hu = i => 5 * lachen * Math.abs(Math.sin(f * .42 + i * 1.3)), da = weich(f, 18, 10), foto = i => weich(f, 32 + i * 7, 10) * (1 - weich(f, 108 + i * 3, 10));
    const wechsel_ = weich(f, 50, 9), beug = weich(f, 158, 10) * (1 - weich(f, 186, 9)), hin = weich(f, 198, 10) * (1 - weich(f, 228, 10)); let oben = "", unten = "", arme = "";
    const geraet = [[336, "telefon", 240, 33], [640, "roehre", 332, 27], [985, "kassette", 320, 30]];
    const trost = weich(f, 246, 14);
    geraet.forEach(([x, art, b, kerzen], i) => {
      const u = foto(i), h = [190, 262, 208][i], nei = (i < 2 ? 1 : 1) * (4 + i) * beug + 3 * hin + (i === 2 ? 5 * trost : 0) + 2 * lachen * Math.sin(f * .42 + i), q = 1, ruh = s => [s * (b / 2 + 14), -36], fx = x + [142, 192, 190][i] + 7 * Math.sin(f * .13 + i), fy = SITZ - [292, 300, 292][i] + 6 * Math.sin(f * .19 + i);
      const rad = nei * Math.PI / 180, dreh_ = (a, c) => [x + a * Math.cos(rad) - c * Math.sin(rad), SITZ - hu(i) + a * Math.sin(rad) + c * Math.cos(rad)];
      const [o, be] = this.sitzt(x, SITZ - hu(i), this[art](this.M[i](f), f), f, i, { b, bau: da, neig: nei, sy: 1 + .012 * Math.sin(f * .13 + i) }); oben += o; unten += be;
      for (const s of [-1, 1]) { if (da < .5) continue; const sch = dreh_(s * b / 2, -h * .46), r0 = dreh_(...ruh(s)); let e = r0; const hfoto = s === q; if (hfoto && u > 0) e = [mische(r0[0], fx, u), mische(r0[1], fy, u)]; if (i === 2 && s === 1 && trost > 0) { const T = [1240 + 0, SITZ - 96]; e = [mische(r0[0], T[0] + 6, trost), mische(r0[1], T[1], trost)]; } const lachH = !hfoto && lachen > 0 ? 16 * Math.sin(f * .42 + i) : 0; if (hfoto && u > .02) arme += an(e[0] + 2, e[1] - 84 * u, this.foto(kerzen, f), q * 5 + 4 * Math.sin(f * .11 + i), Math.max(u, .02) * 1.24); arme += arm(sch, [e[0], e[1] + lachH], s, 7, .6, 14); }
    });
    // das neue Handy: kommt von rechts, springt hinauf, zeigt zwei Kerzen
    if (f >= 84) { const L = this.rechner_ ? 616 : 640, u = fahrt((f - 84) / 38), xw = 1980 - L * u, mm = this.neu_(f), X = this.rechner_ ? 1296 : 1272, { NB, NH } = this, sh = this.rechner_ ? 130 : 150;
      if (f < 124) unten += wesen({ x: xw, y: BODEN + 6, b: NB, h: NH, koerper: this.handy(mm, .01), beinl: 74, weg: L * u, S: 92, hub: 26, geht: 1 - weich(f, 119, 4), dir: -1, neig: -4, w: 7, spreiz: .2, arme: [null, null] });
      else if (f < 138) { const v = (f - 124) / 14, x = mische(X + 68, X, v), y = mische(BODEN + 6 - 74, SITZ, v) - 170 * Math.sin(Math.PI * v); unten += wesen({ x, y: y + 74, b: NB, h: NH, koerper: this.handy(mm, .01), beinl: 74, neig: -8 * Math.sin(Math.PI * v), w: 7, spreiz: .2, arme: [[-36 - NB / 2, -NH + 86], [36 + NB / 2, -NH + 86]] }); }
      else { const t = f - 138, sq = .09 * Math.exp(-t / 4) * Math.cos(t * .8), kopfh = weich(f, 224, 12) * (1 - weich(f, 268, 12)), nei = 5 * kopfh - 3 * weich(f, 270, 12) + 4 * hin, [o, be] = this.sitzt(X, SITZ, this.handy(mm, beug > .2 ? f * .5 : .01), f, 4, { b: NB, neig: nei, sx: 1 + sq, sy: 1 - sq }); oben += o; unten += be; const v = weich(f, 144, 10) * (1 - weich(f, 184, 10)), e = [mische(X - 14 - NB / 2, X - 34 - NB / 2, v), mische(SITZ - 40, SITZ - 300, v)]; if (v > .02) arme += an(e[0] + 4, e[1] - 84 * v, this.foto(2, f), -5, Math.max(v, .02) * 1.24); if (trost < .5 || v > 0) arme += arm([X + 2 - NB / 2, SITZ - sh], e, -1, 7, .6, 14); arme += arm([X - 2 + NB / 2, SITZ - sh], [X + 16 + NB / 2, SITZ - 44], 1, 7, .6, 14); }
    }
    setze(this.geraete, oben + arme); setze(this.vorn, unten);
  }
};

/* ---- 636 Kekse an der Haustür ---------------------------------------------- */
const p65Kekse = {
  n: 300, BODEN: 930, TUER: 900,
  baue(svg) {
    const { BODEN, TUER } = this; svg.innerHTML = grund("p65k-r"); const w = this.welt = neu(svg, ""); this.fern = neu(w, "");
    neu(w, NATUR.platte(-900, 5200, BODEN + 26, { tiefe: 96 }));
    // Haus im Schnitt: Boden, Decke, Wand mit Türöffnung, darin Tisch mit Teller und Garderobe
    neu(w, eck(-60, 120, 1000, BODEN - 100, WEISS, 6) + eck(-90, 84, 1064, 54, "url(#p65k-r)", 6) + eck(-60, BODEN, 1000, 26, "url(#p65k-r)", 6) + eck(TUER, 138, 40, 250, "url(#p65k-r)", 6) + eck(-60, 138, 34, BODEN - 138, "url(#p65k-r)", 6));
    neu(w, eck(190, 230, 250, 18, WEISS, 5) + [225, 315, 405].map(x => linie(`M${x},248v20q0,14 14,14`, 6)).join("") + `<path d="M225,282q-46,16 -42,132h84q4,-116 -42,-132Z"${strichArt(5, WEISS)}/>` + eck(170, 690, 260, 22, WEISS, 5) + linie(`M196,712V${BODEN}M404,712V${BODEN}`, 13)); 
    neu(w, eck(TUER + 40, BODEN - 4, 210, 18, "url(#p65k-r)", 5) + eck(TUER + 44, 520, 18, 54, WEISS, 5)); this.klingel = neu(w, "");
    [this.tuer, this.mensch, this.vorn] = lagen(w, 3); this.schild = neu(w, "");
    this.A = person({ wer: "schnauz", g: 5.2, x: 545, y: BODEN, blick: 66, saat: 6, wege: [{ ab: 56, geh: 672, takt: 9, schritt: 13, blick: 90 }, { ab: 264, dreh: 292, n: 14 }], haltung: [[0, 0, { mund: "ruhig", seh: [.3, .2] }], [40, 8, { mund: "klein", brauen: "hoch", seh: [.7, 0] }], [98, 8, { mund: "ruhig", brauen: "keine" }], [122, 7, { mund: "klein", augen: "gross", brauen: "sorge" }], [180, 9, { mund: "ruhig", augen: "punkt", brauen: "keine" }], [262, 10, { mund: "laecheln" }]] });
    // Schokostückchen: je Keks ein eigenes Muster
    this.form = [...Array(6)].map((_, k) => { let s = `<path d="M${[...Array(26)].map((_, i) => { const a = i / 26 * PI2, r = 92 * (1 + .035 * (zufall(i + k * 31) - .5) * 2); return `${r1(r * Math.cos(a))},${r1(r * Math.sin(a))}`; }).join("L")}Z"${strichArt(6, WEISS)}/>`; for (let i = 0; i < 9; i++) { const a = i / 9 * PI2 + k, r = 62 + 14 * zufall(i * 3 + k), x = r * Math.cos(a), y = r * Math.sin(a); if (Math.abs(x) < 50 && y > -34 && y < 52) continue; s += an(x, y, `<path d="M-11,3q1,-13 12,-12t10,11t-11,8t-11,-7Z" fill="${INK}"/>`, 40 * i); } return s; });
    // Menge draußen: Reihen, die nach hinten kleiner werden
    this.menge = []; for (let r = 5; r >= 0; r--) for (let i = 0; i < 24 + r * 4; i++) this.menge.push({ r, x: TUER + 960 + r * 28 + i * (196 - r * 20) * 1 + 44 * zufall(i * 7 + r), k: (i * 5 + r) % 6, p: zufall(i * 3 + r * 11) * 6, g: 1 - r * .095 });
    this.sym = this.form.map((s, k) => `<symbol id="p65k-k${k}" overflow="visible">${s}</symbol>`).join(""); neu(w, `<defs>${this.sym}</defs>`);
  },
  keks(k, m, g = 1.18) { return `<use href="#p65k-k${k}"/>` + miene(0, -8, g, m, { ab: 28, mund: 40, r: 20 }); },
  // Keks auf Beinen, (x, y) Fußpunkt
  geher(x, y, k, m, { g = 1, bein_ = 1, ...q } = {}) { return an(x, y, wesen({ x: 0, y: 0, b: 184, h: 184, koerper: an(0, -92, this.keks(k, m)), beinl: 52 * bein_, S: 70, hub: 22, w: 7, spreiz: .17, schulter: .5, ...q }), 0, g); },
  zeige(f) {
    const { BODEN, TUER } = this, weit = weich(f, 126, 28) * (1 - weich(f, 172, 24)), nah = weich(f, 0, 1) * (1 - weit), S = mische(1.16, .56, weit), cx = mische(960, 1900, weit), cy = mische(560, 560, weit); this.welt.setAttribute("transform", `translate(${r1(960 - cx * S)} ${r1(mische(560, 640, weit) - cy * S)}) scale(${S.toFixed(4)})`);
    // Tür: Angel an der Wand; Breite im Bild wächst beim Öffnen nach innen
    const auf = weich(f, 80, 14), klemm = weich(f, 112, 7), frei = weich(f, 188, 10), schluss = weich(f, 238, 12), stoss = f >= 119 && f < 134 ? 14 * Math.exp(-(f - 119) / 4) * Math.cos((f - 119) * 1.1) : 0;
    const B = mische(mische(mische(mische(26, 250, auf), 96, klemm), 250, frei), 26, schluss) + stoss; let t = eck(TUER - B + 20, 388, B, BODEN - 388, WEISS, 6);
    if (B > 70) t += eck(TUER - B + 20 + B * .16, 420, B * .68, 190, "none", 4.5) + eck(TUER - B + 20 + B * .16, 650, B * .68, 240, "none", 4.5); t += `<ellipse cx="${r1(TUER - B + 20 + Math.min(B * .1, 16))}" cy="636" rx="${r1(8 + 3 * Math.min(B / 200, 1))}" ry="11"${strichArt(5, WEISS)}/>`; setze(this.tuer, t);
    // Klingel mit Schlägel innen über der Tür
    const laeut = f >= 34 && f < 62 ? Math.sin(f * 2.6) * (1 - anteil(f, 52, 10)) : 0; setze(this.klingel, an(760, 262, `<path d="M-52,26q4,-66 52,-66t52,66Z"${strichArt(5, WEISS)}/>` + linie("M-62,28h124", 7) + kreis(0, 40, 9, INK, 0), 13 * laeut) + kreis(TUER + 53, 547, f >= 34 && f < 42 ? 5 : 7, INK, 0) + (f >= 34 && f < 60 ? knall(760, 250, 80, ((f - 34) % 13) / 13, 7, Math.PI, PI2) : ""));
    // Menge: erst nur Rand, bei weitem Blick Hunderte
    if (f > 118) { const schub = 640 * fahrt((f - 142) / 66), tr = f > 142 && f < 208 ? 1 : 0; let s = ""; const enttaeuscht = weich(f, 250, 10); for (const q of this.menge) { const y = BODEN + 20 - q.r * 82, hebt = 8 * Math.max(Math.sin(f * .3 + q.p), 0), da = weich(f, 92, 1); if (!da) continue; const winkt = q.p < 2; const ph = f * .7 + q.p, h1 = tr * 14 * Math.max(Math.sin(ph), 0), h2 = tr * 14 * Math.max(-Math.sin(ph), 0); s += an(q.x - schub, y, linie(`M-24,-50V${r1(-8 - h1)}M24,-50V${r1(-8 - h2)}`, 8) + linie(`M-32,${r1(-6 - h1)}h18M16,${r1(-6 - h2)}h18`, 9) + an(0, -138, `<use href="#p65k-k${q.k}"/>` + (winkt ? arm([80, 0], [118, -66 + 12 * Math.sin(f * .5 + q.p)], 1, 7, .5, 12) : "") + miene(0, -8, 1.18, { ...mimik(enttaeuscht > .5 ? "traurig" : "froh", { bx: -.8 }), auf: (f + Math.floor(q.p * 31)) % 90 < 4 ? 0 : 1 }, { ab: 28, mund: 40, r: 20 }), 4 * Math.sin(f * .3 + q.p)), 0, q.g); } setze(this.fern, `<g>${s}</g>`); } else setze(this.fern, "");
    // Kekse vorn: Auf der Matte liegt ein Stapel, dann schlägt einer nach dem anderen die Augen auf
    let v = ""; const nett = (f0, d = 0) => mimik(f < f0 ? { da: 0 } : "froh", { da: weich(f, f0, 7), bx: -.9, mb: 27, mk: 1.05, wange: .5 + .2 * Math.sin(f * .2 + d) });
    const platz = [1052, 1262, 1462], stapel = [[1050, 0], [1190, 0], [1120, -58]];
    // dritter und zweiter stehen auf und reihen sich ein; der erste klingelt
    [2, 1].forEach(i => { const ab = 26 + i * 9, u = weichU((f - ab) / 14), x = mische(stapel[i][0], platz[i], u), traurig = weich(f, 250, 9), m0 = nett(16 + i * 5, i), m = traurig > 0 ? mimik("traurig", { bx: -.8 }) : m0, vor = 66 * weich(f, 214 + i * 5, 12); if (u <= 0) v = an(x, BODEN + 10 - 30 + stapel[i][1], an(0, 0, this.keks(i, { ...m, da: m.da }), 0, 1, .34)) + v; else v += this.geher(x - (f > 210 ? vor * 1 : 0), BODEN + 14 - 150 * Math.sin(Math.PI * Math.min(u, 1)), i, m, { bein_: u, sy: mische(.34, 1, weichU(u * 1.6)), sx: 1, arme: u > .7 ? [[-128, -96 - 10 * Math.sin(f * .3 + i)], [128, -96 + 10 * Math.sin(f * .3 + i)]] : undefined, neig: 3 * Math.sin(f * .3 + i), weg: vor, geht: f > 214 + i * 5 && f < 226 + i * 5 ? 1 : 0, dir: -1 }); });
    // Erster Keks: klingelt, grinst, setzt den Fuß in die Tür, darf am Ende allein hinein
    { const u = weichU((f - 20) / 12), hin = weich(f, 104, 10), rein = fahrt((f - 200) / 40), auftisch = anteil(f, 240, 14), x = mische(mische(1050, 1062, u), 1030, hin) + (-(1030 - 480) * rein), drueckt = klemm * (1 - frei), m1 = f < 104 ? nett(10) : f < 196 ? mimik("froh", { bx: -.9, by: -.35, mb: 27, mk: 1.05, wange: .5, ...(stoss ? { auf: .5 } : {}) }) : mimik("selig", { mb: 24 });
      if (u <= 0) v = an(1050, BODEN - 20, an(0, 0, this.keks(0, m1), 0, 1, .34)) + v;
      else if (auftisch <= 0) { const druck = weich(f, 30, 5) * (1 - weich(f, 44, 6)), fuss = hin * (1 - weich(f, 190, 8)); let armL = [mische(-124, -98, druck), mische(-100, -176, druck)]; if (f >= 92 && f < 200) armL = [-126, -128 + 12 * Math.sin(f * .4)];
        const dk = 150 * Math.sin(Math.PI * Math.min(u, 1)) * .8, yb = BODEN + 6; let s = "";
        if (fuss > .02) { // ein Bein weit nach vorn über die Schwelle
          const fx = mische(x - 30, TUER - 46, fuss), wackel = stoss * .3; s = bein([x - 28, yb - 66], [fx, yb - 26 * Math.sin(Math.PI * Math.min(hin, 1)) * (hin < 1 ? 1 : 0)], -1.6, 9) + bein([x + 34, yb - 66], [x + 38, yb], -1, 8) + an(x + wackel, yb - 62, an(0, -92, this.keks(0, m1)) + arm([-92, -92], armL, -1, 7, 1, 12) + arm([92, -92], [128, -104], 1, 7, 1, 12), -5 * fuss + wackel * .3);
        } else s = this.geher(x, yb - dk, 0, m1, { bein_: u, sy: mische(.34, 1, weichU(u * 1.6)), weg: 550 * rein, geht: f >= 200 && f < 240 ? Math.min((f - 199) / 4, (241 - f) / 4, 1) : 0, dir: -1, arme: u > .7 ? (f >= 200 ? [null, null] : [armL, [126, -100]]) : undefined, neig: f >= 200 ? -3 : 0 });
        v += s; }
      else { const p = auftisch, xx = mische(480, 300, p), yy = mische(BODEN + 6, 694, p) - 130 * Math.sin(Math.PI * p); v += this.geher(xx, yy, 0, mimik("froh", { bx: .7 }), { bein_: 1 - .75 * weich(f, 250, 8), arme: p < 1 ? [[-120, -170], [120, -170]] : [null, null] }); }
    }
    setze(this.vorn, v);
    // Person: horcht, öffnet, drückt gegen den Fuß, zeigt eins, schließt
    let p = this.A(f); const ruh = [{ winkel: [4, 14] }, { winkel: [5, 15] }]; let arme = p.unterwegs ? p.arme : ruh; const zurueck = weich(f, 192, 12) * (1 - weich(f, 232, 10)); if (zurueck > 0) p = { ...p };
    const S0 = MENSCH.stelle({ ...p, arme: ruh }), h0 = S0.haende, zu = (a, b, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u)], griff = [Math.max(TUER - B + 34, 796), 624];
    if (f >= 76 && f < 206) { const u = weich(f, 76, 6) * (1 - weich(f, 196, 9)); arme = [{ zu: zu(h0[0], griff, u), hand: "faust", lage: "vorn" }, arme[1]]; if (klemm > 0 && f < 190) { const d = klemm * (1 - weich(f, 180, 8)); p = MENSCH.misch(p, { ...p, ...MENSCH.beuge(.28, .4) }, d); } }
    const eins = weich(f, 186, 9) * (1 - weich(f, 216, 10)); if (eins > 0) arme = [arme[0], { zu: zu(h0[1], [846, 520], eins), hand: "zeigen" }];
    if (f >= 226 && f < 262) { const u = weich(f, 226, 8) * (1 - weich(f, 243, 10)); arme = [{ zu: zu(h0[0], griff, u), hand: "faust", lage: "vorn" }, arme[1]]; }
    if (f >= 264) { const k = weich(f, 264, 14); p = { ...p, beine: p.beine.map((b, i) => ({ ...b, fuss: [mische(b.fuss[0], i ? 640 : 706, k), mische(b.fuss[1], i ? BODEN : BODEN - 14, k)] })) }; }   // steht am Ende breiter, ein Fuß vor dem anderen
    setze(this.mensch, MENSCH.zeichne({ ...p, arme }));
    // Plakette: genau einer
    const g = f < 268 ? 0 : mische(1.8, 1, weich(f, 268, 6)); setze(this.schild, g ? an(392, 640, kreis(0, 0, 34, GRUEN, 5) + linie("M-15,1l10,13l20,-26", 7), 0, g) : "");
  }
};

Object.assign(EFFEKTE, { p65Formular, p65Stempel, p65Regal, p65Drucker, p65Stecker, p65Chor, p65Tabs, p65Server, p65Post, p65Bank, p65Kekse });
}
