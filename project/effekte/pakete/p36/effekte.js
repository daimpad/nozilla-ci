/* Spezialeffekte, Paket 36: Berge und Wege. Aufbau: EFFEKTE.md, Bauweise. Figuren aus kern/mensch.js */
"use strict";
{
/* ---- Figur: Haltungen nacheinander, Kurzformen für Arme ---- */
const M = MENSCH;
/* [[Beginn, Dauer, {Haltung}], …]: jede geht weich in die nächste über */
const folge = (f, p) => { let h = p[0][2]; for (const [ab, n, z] of p.slice(1)) if (f > ab) h = M.misch(h, z, M.weich((f - ab) / n)); return h; };
/* Arme nach nah und fern statt links und rechts */
const paar = (blick, nah, fern) => Math.sin(blick * Math.PI / 180) < -0.01 ? [fern, nah] : [nah, fern];
/* Hände an den Kopf (seitlich) oder eine Hand ans Kinn; h: Haltung mit x, y, g, blick */
const kopfHalten = h => { const [x, y] = M.stelle(h).kopf, g = h.g || 3, r = Math.sin((h.blick || 0) * Math.PI / 180), st = Math.abs(r); return [-1, 1].map(s => { const nah = s * r < 0; return { zu: [x + s * (17 - (nah ? 0 : 3) * st) * g, y - (3 + (nah ? 5 : 0) * st) * g], hand: "offen", handwinkel: nah ? -28 * st : 0 }; }); };
const kinn = h => { const [x, y] = M.stelle(h).kopf, g = h.g || 3, r = Math.sin((h.blick || 0) * Math.PI / 180); return { zu: [x + 9 * r * g, y + 16 * g], lage: "vorn" }; };
const GROSS = { augen: "gross", brauen: "hoch" }, STAUNT = { augen: "gross", brauen: "hoch", mund: "staunen" }, SORGE = { augen: "gross", brauen: "sorge", mund: "klein" }, FROH = { augen: "froh", mund: "lachen" };
/* Schweiß springt wie bei einem Springbrunnen gleichmäßig nach beiden Seiten vom Kopf: Mitte k, Halbmesser r */
function schweiss([x, y], r, f, g = 1) {
  let s = ""; for (let i = 0; i < 6; i++) { const u = ((f + i * 6) % 20) / 20, sd = i % 2 ? 1 : -1, a = 0.35 + 0.32 * (i >> 1), px = x + sd * (r * 0.92 + 14 * g + 88 * g * u * Math.cos(a)), py = y - r * 0.62 - 120 * g * u * Math.sin(a) + 135 * g * u * u; s += `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(sd * (60 + 80 * u))}) scale(${(g * (1.15 - 0.4 * u)).toFixed(2)})"><path d="M0,-18Q14,6 0,13Q-14,6 0,-18Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/></g>`; }
  return s;
}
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
    } else if (n === "spring") {                                  // [ab, "spring", x, { n, hoch, y, arme }]: in die Knie, Flug, Landung bei x
      const d = mehr.n || 20, u = (f - ab) / d, yz = mehr.y ?? P.y;
      if (u < 1) { const s = MENSCH.sprung(u, mehr.hoch || 12, { x: P.x, y: mische(P.y, yz, Math.min(Math.max((u - .34) / .4, 0), 1)), g: P.g, blick: P.blick, weit: q - P.x }), an = Math.min(u / .32, (1 - u) / .32, 1); return { ...P, ...s, arme: mehr.arme || [0, 1].map(i => ({ von: P.arme[i] || {}, nach: s.arme[i], t: MENSCH.weich(an) })), lid: 0 }; }
      P = { ...P, x: q, y: yz };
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

/* Hüte sind weiß gefüllt: schwarze Hüte aus dem Bestand werden Umriss mit schwarzem Band */
function weisserHut(...namen) {
  for (const n of namen) { const l = KOPF[n]; if (!l || l.weiss) continue; for (const b of Object.keys(l)) l[b] = l[b].map(t => t.replace(/fill="(#0{6}|#F{6})"/g, (_, c) => c === "#000000" ? `fill="${WEISS}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"` : `fill="${INK}"`)); Object.defineProperty(l, "weiss", { value: true }); }
}

/* ---- Kleine Helfer ------------------------------------------------------ */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
/* Liniendicken: 5 für Umrisse, 3,5 innen; dicker nur, was selbst ein Ding ist (Mast, Seil) */
const dick = w => w < 4.3 ? 3.5 : w <= 7 ? 5 : w;
const strich = (d, w = 3.5, farbe = INK, mehr = "") => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${farbe === INK ? dick(w) : w}" stroke-linejoin="round" stroke-linecap="round"${mehr}/>`;
const rechteck = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}" stroke-linejoin="round"/>`;
const flaeche = (p, fill = WEISS, w = 3.5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}" stroke-linejoin="round"/>`;
const linie = (...p) => "M" + ecken(p).replace(/ /g, "L");
const sanft = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
/* Raster: id mittel, id + "l" hell, id + "d" dunkel (Decks) */
const blatt0 = (id, innen) => `<defs>${RASTER(id)}<pattern id="${id}l" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#fff"/><circle cx="4.5" cy="4.5" r=".9"/></pattern><pattern id="${id}d" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><circle cx="4" cy="4" r="3.1"/></pattern></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const am = (x, y, innen, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr}">${innen}</g>`;
/* Striche mit dehnbarer Breite: --k an der Gruppe hält sie bei einer Kamerafahrt gleich stark */
const dehnbar = svg => svg.replace(/stroke-width="([\d.]+)"/g, (_, w) => `style="stroke-width:calc(${w}px*var(--k,1))"`);
/* Wellenlinie von x0 bis x1 auf der Höhe y: a Höhe, l Länge, ph Verschiebung nach rechts */
function welle(x0, x1, y, a, l, ph = 0) {
  const q = l / 2, s = ((ph % l) + l) % l; let x = x0 - l + s, d = `M${r1(x)},${r1(y)}`;
  for (; x < x1; x += l) d += `q${r1(q / 2)},${-a} ${r1(q)},0q${r1(q / 2)},${a} ${r1(q)},0`;
  return d;
}
/* Wasser mit Moiré, vom Spiegel y bis unten; kante: geschlossener Umriss unten, für Becken im Schnitt */
function wasser(id, f, y, { x0 = -20, x1 = 1940, a = 9, l = 130, v = 1.2, unten = 1100, tinte = 1, kante = false } = {}) {
  const w = welle(x0, x1, y, a, l, f * v), k = `${id}-w${Math.round(x0)}x${Math.round(y)}`;
  return NATUR.moire(k, f, { tinte }) + `<clipPath id="${k}c"><path d="M${x0},-200H${x1}V1300H${x0}Z"/></clipPath><g clip-path="url(#${k}c)"><path d="${w}V${unten}H${x0 - l}Z" fill="url(#${k})"/>${strich(w, 5)}</g>` + (kante ? strich(`M${x0},${unten}H${x1}`, 5) : "");
}
/* Rumpf eines Ruderboots, Mitte an der Wasserlinie bei (0, 0), Bug rechts */
const rumpf = (b, h, fill = WEISS) => `<path d="M${-b / 2},${-h}L${b / 2 + h * 0.35},${-h * 1.25}Q${b / 2 - h * 0.1},${h * 0.2} ${b / 2 - h * 0.9},${h * 0.6}H${-b / 2 + h * 0.5}Z" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich(`M${-b / 2 + h * 0.12},${-h * 0.62}L${b / 2 + h * 0.13},${-h * 0.8}`, 3.5);
const wolke = (x, y, b, form = Math.round(b / 20) % 3) => NATUR.wolke(x, y + b / 10, b, { form });
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}"/>`;
const vieleck = (d, fill = WEISS, w = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
/* Spritzer: Tropfen fliegen von (x, y) nach oben auseinander; u 0…1 */
const spritzer = (x, y, u, g = 1, n = 7) => u <= 0 || u >= 1 ? "" : Array.from({ length: n }, (_, i) => { const a = Math.PI * (0.18 + 0.64 * (i + 0.5) / n), v = 0.75 + 0.5 * zufall(i + n), px = x + Math.cos(a) * 95 * g * v * u, py = y - Math.sin(a) * 210 * g * v * u + 190 * g * u * u; return `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(g * (6.5 - 3 * u))}" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>`; }).join("");
/* Seil zwischen zwei Punkten, durch: Durchhang */
const seil = (a, b, durch) => `M${r1(a[0])},${r1(a[1])}Q${r1((a[0] + b[0]) / 2)},${r1((a[1] + b[1]) / 2 + durch * 2)} ${r1(b[0])},${r1(b[1])}`;
const strahlen = (x, y, r0, r1_, n, u = 1, w = 5, von = 0, bis = PI2) => { let d = ""; for (let i = 0; i < n; i++) { const a = von + (bis - von) * i / (bis - von > 6.2 ? n : n - 1); d += `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + mische(r0, r1_, u) * Math.cos(a))},${r1(y + mische(r0, r1_, u) * Math.sin(a))}`; } return strich(d, w); };
/* Ufer im Schnitt: ein Block mit Rand, oben begehbar */
const ufer = (x0, x1, y, unten = 900) => vieleck(`M${x0},${y}H${x1}V${unten}H${x0}Z`, WEISS, 5) + strich(Array.from({ length: Math.ceil((x1 - x0) / 130) }, (_, i) => `M${r1(x0 + 30 + i * 130 + 50 * zufall(i + x0))},${r1(y + 40 + (unten - y - 70) * zufall(i * 3 + 1))}h${r1(34 + 30 * zufall(i))}`).filter(d => +d.slice(1).split(",")[0] < x1 - 70).join(""), 3.5);


/* Gehen auf einer gekrümmten Bahn: pt(d) gibt den Ort nach d Bildpunkten, mass(d) die Größe; die Füße setzen auf der Bahn auf */
function bahngang(f, { pt, L, ab, g, takt = 8, schritt = 18, lauf = false, mass = () => 1, blick }) {
  const s = MENSCH.gang(f, { von: [0, 0], bis: [L, 0], blick: 90, ab, g, takt, schritt, lauf }), a = pt(Math.max(s.x - 26, 0)), b = pt(Math.min(s.x + 26, L)), th = blick ?? (Math.atan2(b[0] - a[0], (b[1] - a[1]) * 1.7) * 180 / Math.PI + 360) % 360, m = mass(s.x), o = pt(s.x), q = 7.5 * Math.cos(th * Math.PI / 180) * g * m;
  return { ...s, x: o[0], y: o[1], g: g * m, blick: th, weg: s.x, beine: s.beine.map((e, i) => { const p = pt(Math.min(Math.max(e.fuss[0], 0), L)); return { fuss: [p[0] + (i ? 1 : -1) * q, p[1] + e.fuss[1] * m], winkel: e.winkel }; }) };
}
/* Bahn aus Ecken, gerundet: gibt pt(d) und die Länge */
function bahn(P) {
  const p = []; for (let i = 0; i < P.length - 1; i++) { const A = P[Math.max(i - 1, 0)], B = P[i], C = P[i + 1], D = P[Math.min(i + 2, P.length - 1)]; for (let s = 0; s < 16; s++) { const t = s / 16; p.push([0, 1].map(k => .5 * (2 * B[k] + (C[k] - A[k]) * t + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * t * t + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * t ** 3))); } } p.push(P.at(-1));
  const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], (p[i][1] - p[i - 1][1]) * 1.4));
  return { L: l.at(-1), pt: d => { let i = 1; while (i < l.length - 1 && l[i] < d) i++; const v = Math.min(Math.max((d - l[i - 1]) / (l[i] - l[i - 1] || 1), 0), 1); return [mische(p[i - 1][0], p[i][0], v), mische(p[i - 1][1], p[i][1], v)]; } };
}
const zettel = (x, y, w = 0, m = 1) => am(x, y, rechteck(-20, -27, 40, 54, WEISS, 5) + strich("M-11,-14H11M-11,-2H11M-11,10H4", 3.5), ` rotate(${r1(w)}) scale(${r1(m * 100) / 100})`);
const haken = (x, y, g, w = 14, farbe = INK) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w, farbe);

/* ---- 317 Trampelpfad ------------------------------------------------------------------ */
const p36pfad = {
  n: 325,
  baue(svg) {
    svg.innerHTML = blatt0("p36a", "<g></g>"); const w = svg.lastElementChild;
    // Wiese als Raute: links die Haustür, rechts die Haltestelle, der Pflasterweg führt unten herum
    const A = [250, 560], B = [960, 915], C = [1670, 560], D = [960, 205], b = 46; this.A = A; this.B = B; this.C = C;
    const mitte = (p, q, v) => [mische(p[0], q[0], v), mische(p[1], q[1], v)], platten = (p, q, n) => { const d = [q[0] - p[0], q[1] - p[1]], s = Math.sign(d[1]); let t = ""; for (let i = 0; i < n; i++) { const a = mitte(p, q, i / n), c = mitte(p, q, (i + 1) / n), o = [b * (s > 0 ? -1 : 1) * 1.0, b * 0.5]; t += flaeche([[a[0] - o[0], a[1] - o[1]], [c[0] - o[0], c[1] - o[1]], [c[0] + o[0], c[1] + o[1]], [a[0] + o[0], a[1] + o[1]]], (i % 2 ? WEISS : "url(#p36al)"), 4); } return t; };
    w.innerHTML = flaeche([[A[0] - 60, A[1]], [B[0], B[1] + 30], [C[0] + 60, C[1]], [D[0], D[1] - 30]], WEISS, 5) + platten([A[0], A[1]], [B[0], B[1]], 13) + platten([B[0], B[1]], [C[0], C[1]], 13) + vieleck(`M${B[0]},${B[1] - 46}L${B[0] + 92},${B[1]}L${B[0]},${B[1] + 46}L${B[0] - 92},${B[1]}Z`, WEISS, 4) + strich(`M${A[0] - b},${A[1] + b / 2}L${B[0]},${B[1] + b}L${C[0] + b},${C[1] + b / 2}`, 5);
    this.gras = neu(w, ""); this.pfad = neu(w, "");
    // Haus und Haltestelle
    neu(w, vieleck("M20,560V300L150,365V625Z", "url(#p36al)", 5) + vieleck("M150,625V365L280,300V560Z", WEISS, 5) + vieleck("M150,170L-6,300L150,378Z", "url(#p36a)", 5) + vieleck("M150,170L306,300L150,378Z", WEISS, 5) + strich("M150,248L212.4,222M150,318L259,261", 3.5) + vieleck("M188,606V452L248,422V576Z", INK, 5) + kreis(200, 524, 5, WEISS, 1) + vieleck("M52,470V396L108,424V498Z", PAPIER, 4) + strich("M80,410V484M52,433L108,461", 3.5));
    neu(w, strich("M1700,560V240", 10) + kreis(1700, 220, 44, WEISS, 6) + strich("M1676,206h48v26h-48zM1676,218h48M1684,240v4M1716,240v4", 4) + vieleck("M1740,600L1860,540V570L1740,630Z", "url(#p36a)", 5) + vieleck("M1740,600L1720,590L1840,530L1860,540Z", WEISS, 5) + strich("M1748,626v34M1852,574v34", 7));
    this.leute = neu(w, ""); this.steine = neu(w, "");
    this.G = Array.from({ length: 330 }, (_, i) => { const u = zufall(i), v = zufall(i + 400), r = u * 2 - 1, l = v * 2 - 1; return [960 + (r - l) * 335, 560 + (r + l) * 168, zufall(i + 900)]; }).filter(q => { const d = (Math.abs(q[0] - 960) / 710 + Math.abs(q[1] - 560) / 355); return d < 0.86; }).sort((a, b) => a[1] - b[1]);
  },
  zeige(f) {
    const A = this.A, B = this.B, C = this.C, x0 = 300, x1 = 1640, g = 2.1, PF = 178, mittl = x => 560 + 26 * Math.sin((x - 300) * 0.0052), ZURUECK = 214;
    const lauf = [["dutt", 10, 8], ["bommel", 52, -8]].map(([wer, ab, dy]) => ({ wer, ab, ...bahngang(f, { pt: d => [x0 + d, mittl(x0 + d) + dy], L: x1 - x0, ab, g, lauf: true, takt: 8, schritt: 40, blick: 90 }) }));
    // Wie weit der Pfad an der Stelle x ausgetreten ist: jeder Lauf tritt ihn tiefer
    const tritt = x => lauf.reduce((s, q) => s + (f > q.ab && q.x > x ? 0.5 : 0), 0);
    let r = ""; for (const [x, y, k] of this.G) { const t = tritt(x), d = Math.abs(y - mittl(x)), platt = d < 10 + 44 * t && t > 0; if (platt && d < 34 * t) continue; const h = platt ? 5 : 15 + 8 * k; r += `M${r1(x - 7)},${r1(y - h * 0.7)}L${r1(x)},${r1(y)}L${r1(x + (platt ? 14 : 1))},${r1(y - h)}M${r1(x)},${r1(y)}L${r1(x + 8)},${r1(y - h * 0.75)}`; } setze(this.gras, strich(r, 3.5));
    let o = [], u = []; for (let x = x0; x <= x1; x += 20) { const t = tritt(x), b = 31 * t + (t ? 3 * Math.sin(x * 0.11) : 0); if (t) { o.push([x, mittl(x) - b]); u.unshift([x, mittl(x) + b]); } }
    let p = o.length > 1 ? `<polygon points="${ecken(o.concat(u))}" fill="url(#p36a)"/>` + strich(linie(...o) + linie(...u), 3.5) : ""; for (let i = 0; i < 46; i++) { const x = x0 + 30 + i * 29; if (tritt(x) > 0.3 && f < PF + 90) p += `<ellipse cx="${r1(x)}" cy="${r1(mittl(x) + (i % 2 ? 9 : -9))}" rx="8" ry="3.6"/>`; } setze(this.pfad, p);
    // Am Ende: Platten auf den Pfad, eine nach der anderen
    let s = ""; const N = 18, br = (x1 - x0 + 10) / N; for (let i = 0; i < N; i++) { const ab = PF + i * 4, v = anteil(f, ab, 10); if (f < ab) continue; const x = x0 + i * br, y = -230 * (1 - v * v) - (v >= 1 ? 7 * Math.exp(-(f - ab - 10) / 3) * Math.abs(Math.sin((f - ab - 10) * 0.6)) : 0), a = mittl(x), c = mittl(x + br); s += flaeche([[x + 14, a - 30 + y], [x + br + 11, c - 30 + y], [x + br - 17, c + 30 + y], [x - 14, a + 30 + y]], GRUEN, 5); } setze(this.steine, "");
    // Eine Person hält sich an den Weg, sie kommt als Letzte an
    const L = [], seite = (p, q) => Array.from({ length: 9 }, (_, i) => [mische(p[0], q[0], i / 8), mische(p[1], q[1], i / 8)]), weit = bahn([...seite([A[0] + 40, A[1] + 20], [B[0] - 80, B[1] - 36]), [B[0], B[1] - 14], ...seite([B[0] + 80, B[1] - 36], [C[0] - 30, C[1] + 14])]); const brav = bahngang(f, { ...weit, ab: 0, g, takt: 7, schritt: 21 }); L.push([brav.y, M.zeichne({ ...brav, wer: "hut", lid: M.lid(f, 1), mund: "ruhig" })]);
    for (const q of lauf) if (f > q.ab - 14 && q.x < x1 - 2 && !(q.wer === "dutt" && f >= ZURUECK - 14)) L.push([q.y, M.zeichne({ ...q, blick: 90, mund: "lachen", lid: M.lid(f, q.ab) })]);
    if (f >= ZURUECK) { let h = spiel(f, { x: x0 - 40, y: mittl(x0), g, blick: 90, wer: "dutt", mund: "laecheln", saat: 3 }, []); const D = 440, w = bahngang(f, { pt: d => [x0 - 40 + d, mittl(x0 - 40 + d) + 4], L: D, ab: ZURUECK, g, takt: 7, schritt: 20, blick: 90 }), an = f - ZURUECK - w.dauer; h = an < 0 ? { ...h, ...w } : spiel(f, { ...h, x: x0 - 40 + D, y: mittl(x0 - 40 + D) + 4 }, [[ZURUECK + w.dauer, 9, { blick: 45, ...FROH }]]); if (an > 9) h = { ...h, ...M.misch({ arme: [{}, {}] }, M.freude(f, { blick: 45 }), weg(f, ZURUECK + w.dauer + 9, 10)) }; L.push([h.y, M.zeichne(h)]); }
    L.sort((a, b) => a[0] - b[0]); setze(this.leute, s + L.map(q => q[1]).join(""));
  }
};

/* ---- 325 Funkelnder Abzweig ------------------------------------------------------------- */
const p36abzweig = {
  n: 345,
  baue(svg) {
    weisserHut("melone"); svg.innerHTML = blatt0("p36b", "<g></g>"); const w = svg.lastElementChild;
    // Hauptweg waagerecht, der Nebenweg schwingt sich nach rechts oben
    this.bahn = v => [mische(900, 1800, v), 830 - 520 * v * v * (1.5 - 0.5 * v) - 40 * Math.sin(v * 5) * v];
    const o = [], u = []; for (let i = 0; i <= 30; i++) { const v = i / 30, [x, y] = this.bahn(v), b = 44 - 26 * v; o.push([x - b * 0.5, y - b]); u.unshift([x + b * 0.5, y + b]); }
    w.innerHTML = vieleck("M-20,640Q300,420 620,560T1240,420T1960,120V1100H-20Z", WEISS, 5) + wolke(300, 190, 300) + strich([[180, 640], [420, 600], [700, 610], [1040, 560], [1500, 640], [1700, 660], [1320, 700]].map(([x, y]) => `M${x - 9},${y - 14}L${x},${y}L${x + 1},${y - 20}M${x},${y}L${x + 10},${y - 15}`).join(""), 3.4) + vieleck("M-20,790H1940V880H-20Z", PAPIER, 5) + `<polygon points="${ecken(o.concat(u))}" fill="${PAPIER}"/>` + strich(linie(...o.slice(2)) + linie(...u.slice(0, 28)), 5) + strich("M60,836h90M330,850h70M620,828h80M1240,846h90M1560,830h80M1780,850h70", 3.6);
    this.glitzer = neu(w, ""); neu(w, strich("M846,800V500", 12) + vieleck("M800,520H980L1016,552L980,584H800Z", WEISS, 5) + strich("M830,552H960", 4) + vieleck("M812,600L960,574L996,600L968,634L820,660Z", "url(#p36b)", 5));
    this.leute = neu(w, "");
  },
  stern: (x, y, g, d, fill = WEISS) => am(x, y, vieleck(`M0,${-g}L${r1(g * 0.24)},${r1(-g * 0.24)}L${g},0L${r1(g * 0.24)},${r1(g * 0.24)}L0,${g}L${r1(-g * 0.24)},${r1(g * 0.24)}L${-g},0L${r1(-g * 0.24)},${r1(-g * 0.24)}Z`, fill, 4), ` rotate(${r1(d)})`),
  zeige(f) {
    const HALT = 152, ZUR = 196; let t = ""; const aus = 1 - 0.75 * weg(f, HALT + 20, 30), g = 2.6;
    for (let i = 0; i < 30; i++) { const v = 0.1 + 0.9 * zufall(i), [x, y] = this.bahn(v), puls = Math.pow(Math.abs(Math.sin(f * 0.075 + i * 1.9)), 0.8); const gr = (12 + 26 * zufall(i + 40)) * puls * aus * (1.1 - 0.4 * v); if (gr > 4) t += this.stern(x + 150 * (zufall(i + 9) - 0.5), y - 20 - 120 * zufall(i + 70), gr, 20 * Math.sin(f * 0.05 + i)); }
    const [ex, ey] = this.bahn(1); setze(this.glitzer, strahlen(ex - 10, ey - 40, 30, 110 * aus, 12, 0.8 + 0.2 * Math.sin(f * 0.25), 5) + this.stern(ex - 10, ey - 40, 44 * aus * (0.85 + 0.15 * Math.sin(f * 0.3)), f * 2) + t);
    // Drei Personen: staunen an der Gabelung, biegen ab, hören das Klopfen, kehren um und folgen dem Kompass
    const ast = v => { const [x, y] = this.bahn(v); return [x, y + 14]; }, L = [["melone", 620, 0.36, 1290, 0], ["locken", 480, 0.21, 1150, 5], ["brille", 340, 0.07, 1010, 10]].map(([wer, start, v1, ziel, z], i) => {
      const weg0 = bahn([[start, 846], [900 - i * 6, 846], ast(0.04), ast(v1 * 0.6 + 0.03), ast(v1 + 0.01)]), hin = bahngang(f, { ...weg0, ab: 14 + z, g, takt: 7, schritt: 19 }), oben = weg0.pt(weg0.L), basis = { x: oben[0], y: oben[1], g, wer, saat: i + 1, blick: 90 };
      if (f < 14 + z + hin.dauer) return { ...hin, wer, lid: M.lid(f, i + 1), ...(hin.x > 640 ? { ...GROSS, mund: "lachen" } : { mund: "ruhig" }) };
      const R0 = ZUR + 8 - z, rueck = bahn([oben, ast(v1 * 0.5 + 0.02), [930 - i * 105, 846]]), zu = bahngang(f, { ...rueck, ab: R0, g, takt: 7, schritt: 19 }), Z1 = R0 + zu.dauer, unten = [930 - i * 105, 846];
      if (f < R0) return spiel(f, basis, [[HALT + 8 + z / 2, 10, { ...STAUNT, arme: [{}, {}] }], [HALT + 18 + z / 2, 12, { blick: 270 }], [HALT + 30, 8, { arme: paar(270, { winkel: [30, 118], hand: "offen" }, {}), brauen: "sorge", mund: "klein" }], [R0 - 9, 8, { arme: [{}, {}] }]]);
      if (f < Z1) return { ...zu, wer, brauen: "sorge", mund: "schief", lid: M.lid(f, i + 1) };
      const F = Math.max(Z1 + 12, 262 + i * 5), fort = M.gang(f, { von: [unten[0], 846], bis: [ziel, 846], ab: F, g, takt: 7, schritt: 21 });
      if (f >= F && f < F + fort.dauer) return { ...fort, g, wer, mund: "laecheln", lid: M.lid(f, i + 1) };
      return spiel(f, { ...basis, x: f < F ? unten[0] : ziel, y: 846, blick: f < F ? 270 : 90, mund: f < F ? "schief" : "laecheln" }, f < F ? [[Z1, 11, { blick: 90, mund: "laecheln" }]] : []);
    });
    // Der Kompass auf kurzen Beinen bleibt an der Gabelung stehen und klopft von innen ans Glas
    const KOMMT = 144, kd = Math.min(-170 + f * 810 / KOMMT, 640), steht = kd >= 640, kf = Math.min(f > ZUR + 26 ? (f - ZUR - 26) * 8 : 0, 840), kx = kd + kf, lauf = !steht || kf > 0 && kf < 840, R = 104, hop = lauf ? 8 * Math.abs(Math.sin(f * 0.42)) : 0, KL = [154, 164, 176, 186], schlag = KL.reduce((s, q) => s + (f >= q && f < q + 8 ? Math.sin(Math.PI * (f - q) / 8) : 0), 0), nadel = 90 + (lauf ? 14 * Math.sin(f * 0.3) : f < 150 ? 16 * Math.sin((f - 144) * 0.5) : 0), ky = 866 - 34 - R - hop;
    const bein = m => { const w = lauf ? Math.sin(f * 0.42 + m * Math.PI) : 0, h = lauf ? Math.max(0, Math.cos(f * 0.42 + m * Math.PI)) * 14 : 0, x = (m ? 34 : -34) + 30 * w; return strich(`M${m ? 34 : -34},${R - 12}L${r1(x)},${r1(R + 28 + hop - h)}h24`, 13) + strich(`M${m ? 34 : -34},${R - 12}L${r1(x)},${r1(R + 28 + hop - h)}h22`, 5, WEISS); };
    const ks = am(kx + schlag * 7, ky, bein(0) + bein(1) + vieleck(`M-18,${-R - 8}h36v-22h-36Z`, "url(#p36b)", 5) + kreis(0, -R - 44, 17, "none", 5) + kreis(0, 0, R, WEISS, 5) + kreis(0, 0, R - 18, WEISS, 3.5) + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return strich(`M${r1((R - 30) * Math.cos(a))},${r1((R - 30) * Math.sin(a))}L${r1((R - 22) * Math.cos(a))},${r1((R - 22) * Math.sin(a))}`, i % 3 ? 3.5 : 5); }).join("") + `<g transform="rotate(${r1(nadel)}) translate(0 ${r1(-15 * schlag)})">${vieleck("M-15,0L0,-66L15,0Z", GRUEN, 5)}${vieleck("M-15,0L0,58L15,0Z", WEISS, 5)}</g>` + kreis(0, 0, 7, INK, 1)) + (schlag > 0.25 ? strahlen(kx + R + 4, ky, 14, 14 + 60 * schlag, 5, 1, 5, -0.9, 0.9) : "");
    const Z = L.map(q => [q.y, M.zeichne(q)]); Z.push([858, ks]); Z.sort((a, b) => a[0] - b[0]); setze(this.leute, Z.map(q => q[1]).join(""));
  }
};

/* ---- 334 Seilbahn mit einer Gondel --------------------------------------------------------- */
const p36seilbahn = {
  n: 300,
  baue(svg) {
    svg.innerHTML = blatt0("p36c", "<g></g>"); const w = svg.lastElementChild;
    const zacke = (d, i) => vieleck(d, WEISS, 6) + strich(i, 4);
    w.innerHTML = wolke(960, 170, 300) + vieleck("M500,1100L760,820L860,870L980,740L1120,880L1200,840L1440,1100Z", WEISS, 4) + zacke("M-20,1100V640H470L520,720L500,800L590,900L570,980L650,1100Z", "M470,640L440,740L480,830L430,930L470,1010M200,760L240,860L190,960") + zacke("M1940,1100V640H1450L1400,720L1420,800L1330,900L1350,980L1270,1100Z", "M1450,640L1480,740L1440,830L1490,930L1450,1010M1720,760L1680,860L1730,960");
    this.seile = neu(w, ""); this.gondeln = neu(w, "");
    const mast = (x, m) => am(x, 640, `<g transform="scale(${m} 1)">` + vieleck("M-24,0L-12,-330H12L24,0Z", WEISS, 5) + strich("M-20,-60L16,-120M20,-60L-16,-120M-16,-150L13,-210M16,-150L-13,-210", 4) + vieleck("M-60,-330H70V-350H-60Z", "url(#p36c)", 5) + "</g>"); neu(w, mast(430, 1) + mast(1490, -1)); this.raeder = neu(w, ""); this.stapel = neu(w, ""); this.leute = neu(w, ""); this.flug = neu(w, "");
  },
  zeige(f) {
    // Seil 1 mit der einen Gondel, Seil 2 kommt als Lasso herüber und spannt sich
    const NEU = 128, FEST = 150, A1 = [430, 316], B1 = [1490, 316], A2 = [430, 474], B2 = [1490, 474], punkt = (a, b, v, d) => [mische(a[0], b[0], v), mische(a[1], b[1], v) + 4 * d * v * (1 - v)];
    // Gondelfahrt: hin 12–72, zurück 80–120, dann viele
    const hin = v => v * v * (3 - 2 * v); let g1 = f < 12 ? 0 : f < 74 ? hin(anteil(f, 12, 62)) : f < 84 ? 1 : f < 146 ? 1 - hin(anteil(f, 84, 62)) : 0;
    const kabine = (x, y, voll, w) => am(x, y, strich("M0,0V34", 6) + kreis(0, 0, 10, WEISS, 4.6) + vieleck("M-58,34H58L48,116H-48Z", INK, 5) + vieleck("M-64,34H64V22H-64Z", WEISS, 4.4) + rechteck(-40, 48, 80, 36, PAPIER, 4) + (voll ? rechteck(-14, 54, 28, 24, WEISS, 3.5) + strich("M-8,62H8M-8,70H4", 3.5) : ""), ` rotate(${r1(w)})`);
    const v2 = weg(f, NEU, FEST - NEU), viele = f >= FEST; let s = "", g = "";
    const d1 = 46; const s1 = `M${A1}Q960,${316 + 2 * d1} ${B1}`; s += strich(s1, 6);
    if (f >= NEU) { const sp = punkt(A2, B2, v2, -160 * (1 - v2)), durch = v2 < 1 ? 60 : 46 + 30 * Math.exp(-(f - FEST) / 7) * Math.cos((f - FEST) * 0.9), d = `M${A2}Q${r1((A2[0] + sp[0]) / 2)},${r1((A2[1] + sp[1]) / 2 + 2 * durch * v2)} ${r1(sp[0])},${r1(sp[1])}`; s += strich(d, 14) + strich(d, 6.4, GRUEN); }
    setze(this.seile, s);
    // Vor der Wende eine Gondel, danach laufen sie oben hin und unten zurück
    const N = 5, umlauf = Math.max(0, f - FEST - 6) * 0.02; if (!viele) { const p = punkt(A1, B1, 0.045 + 0.91 * g1, d1); g += kabine(p[0], p[1], f < 80, (g1 > 0 && g1 < 1 ? 3 : 1) * Math.sin(f * 0.22)); }
    else { for (let i = 0; i < N; i++) { const lang = 0.045 + umlauf - i / N, v = lang % 1; if (lang < 0.045 || v < 0.03 || v > 0.965) continue; const p = punkt(A2, B2, v, 46); g += kabine(p[0], p[1], true, 3 * Math.sin(f * 0.2 + i)); }
      const t = umlauf * 0.7 % 2, h = hin(t < 1 ? t : 2 - t), p1 = punkt(A1, B1, 0.045 + 0.91 * h, d1); g = kabine(p1[0], p1[1], t < 1, 2 * Math.sin(f * 0.2)) + g; }
    setze(this.gondeln, g);
    const dr = (viele ? umlauf * 1400 : g1 * 700); setze(this.raeder, [[430, 316, 1], [1490, 316, 1], ...(f >= NEU ? [[430, 474, -1], [1490, 474, -1]] : [])].map(([x, y, m]) => kreis(x, y, 30, WEISS, 5) + am(x, y, strich("M-22,0H22M0,-22V22", 4.4), ` rotate(${r1(dr * m)})`) + kreis(x, y, 6, INK, 1)).join(""));
    // Stapel links wächst, rechts liegt fast nichts; danach kehrt es sich um
    const stapel = (x, n, w, seed) => { let t = ""; for (let i = 0; i < Math.floor(n); i++) { const dx = 9 * (zufall(i + seed) - 0.5) * 2 + w * Math.pow(i / 40, 2) * 60; t += am(x + dx, 640 - 11 * i, vieleck("M-66,0H66V-11H-66Z", i % 9 === 4 ? "url(#p36c)" : WEISS, 3.4)); } return t; };
    const nl = f < NEU ? 18 + 30 * anteil(f, 6, NEU - 10) : 48 - 40 * weg(f, FEST + 6, 90) * 1, nr = f < 80 ? 0 : f < FEST + 58 ? 1 : 1 + 38 * anteil(f, FEST + 58, 52), wank = f < FEST ? Math.sin(f * 0.13) * (0.3 + 0.7 * anteil(f, 40, 80)) : 0.3 * Math.sin(f * 0.1) * (1 - weg(f, FEST, 40)); setze(this.stapel, stapel(110, nl, wank, 1) + stapel(1810, nr, 0, 60));
    // Blätter fallen von oben auf den linken Stapel, solange er wächst
    let fl = ""; if (f < NEU) for (let i = 0; i < 6; i++) { const ab = 4 + i * 20, v = anteil(f, ab, 20), h = 640 - 11 * (18 + 30 * anteil(ab + 20, 6, NEU - 10)); if (v > 0 && v < 1) fl += am(110 + 60 * Math.sin(v * 7 + i) * (1 - v), mische(-60, h, v), zettel(0, 0, 57 * (0.4 * Math.sin(v * 8)))); }
    if (viele) for (let i = 0; i < 9; i++) { const ab = FEST + 4 + i * 6, v = anteil(f, ab, 12); if (v > 0 && v < 1) fl += am(mische(130, 440, v), mische(300 + i * 24, 470, v) - 620 * v * (1 - v), zettel(0, 0, 57 * (v * 3))); const v3 = anteil(f, ab + 48, 12); if (v3 > 0 && v3 < 1) fl += am(mische(1480, 1800, v3), mische(470, 620 - i * 32, v3) - 220 * v3 * (1 - v3), zettel(0, 0, 57 * (v3 * -3))); }
    setze(this.flug, fl);
    // Links wird eingelegt, gestaut, das zweite Seil geworfen und weitergereicht; rechts wird gewartet und entnommen
    const m = 2.5, k = Math.sin(f * 0.34), links = { winkel: [70 + 26 * k, 16], hand: "offen" }, l = spiel(f, { x: 372, y: 642, g: m, blick: 90, wer: "schirm", saat: 1, mund: "ruhig", arme: [{ zu: [440, 462], hand: "offen" }, {}] }, [[8, 9, { arme: [{}, {}] }], [26, 12, { blick: 270 }], [40, 9, { arme: paar(270, { winkel: [34, 116], hand: "faust" }, {}), brauen: "skeptisch", mund: "schief", kopf: { neig: -6 } }], [66, 9, { arme: [{ winkel: [-6, 4] }, { winkel: [-6, 4] }], ...SORGE, kopf: { neig: -10 }, lehne: -5 }], [NEU - 30, 11, { blick: 450, lehne: 0, kopf: { neig: 0 }, mund: "gepresst", brauen: "tief", augen: "punkt" }], [NEU - 18, 9, { arme: paar(90, { winkel: [-150, 30], hand: "faust" }, { winkel: [20, 40], hand: "faust" }), lehne: -9 }], [NEU - 3, 6, { arme: paar(90, { winkel: [104, 6], hand: "offen" }, { winkel: [30, 30] }), lehne: 13, mund: "o" }], [NEU + 12, 10, { arme: [{}, {}], lehne: 0, ...FROH }], [FEST + 6, 10, { blick: 360 }]]);
    const lh = f > FEST + 18 ? { ...l, ...M.misch({ arme: [{}, {}] }, M.misch({ arme: [{ winkel: [96 + 16 * k, 14], hand: "offen" }, { winkel: [96 - 16 * k, 14], hand: "offen" }], kopf: { neig: 5 * k } }, M.freude(f, { blick: 0 }), weg(f, FEST + 74, 12)), weg(f, FEST + 18, 10)) } : l;
    const hat = f >= 78 && f < NEU - 4, r = spiel(f, { x: 1560, y: 642, g: m, blick: 270, wer: "bob", saat: 2, mund: "schief", arme: paar(270, { winkel: [30, 100], hand: "faust" }, {}), kopf: { neig: 8 } }, [[58, 9, { arme: [{}, {}], kopf: { neig: -4 }, ...GROSS, mund: "klein" }], [70, 8, { arme: paar(270, { zu: [1492, 462], hand: "faust", haelt: true }, {}) }], [80, 9, { arme: paar(270, { winkel: [46, 66], hand: "faust", haelt: true }, {}), kopf: { neig: 7 }, augen: "punkt", brauen: "keine", mund: "laecheln" }], [NEU - 8, 7, { arme: [{}, {}] }], [NEU + 6, 8, { ...STAUNT, kopf: { neig: 0 }, arme: paar(270, { winkel: [92, 20], hand: "offen" }, { winkel: [80, 30], hand: "offen" }) }], [FEST + 8, 9, { arme: [{}, {}], ...FROH }], [FEST + 18, 10, { blick: 360 }]]);
    const rh = f > FEST + 30 ? { ...r, ...M.misch({ arme: [{}, {}] }, M.freude(f + 9, { blick: 0 }), weg(f, FEST + 30, 10)) } : r, rs = M.stelle(rh), nah = rs.haende[1];
    setze(this.leute, M.zeichne(lh) + (hat ? M.zeichne({ ...rh, ding: zettel(nah[0] - 4, nah[1] - 24, -6) }) : rs.svg));
  }
};

/* ---- 335 Wanderkarte von gestern -------------------------------------------------------------- */
/* Laubbaum: Stamm von y bis zur Krone, die Krone aus Kreisen mit gemeinsamem Rand */
const laubbaum = (x, y, ky, r) => { const l = [[-0.62, 0.16, 0.46], [0.62, 0.16, 0.46], [-0.36, -0.36, 0.5], [0.38, -0.34, 0.5], [0, -0.08, 0.72], [0, 0.34, 0.44]]; return vieleck(`M${x - 20},${y}L${x - 15},${ky}H${x + 15}L${x + 20},${y}Z`, WEISS, 5) + l.map(q => `<circle cx="${r1(x + q[0] * r)}" cy="${r1(ky + q[1] * r)}" r="${r1(q[2] * r + 2.5)}"/>`).join("") + l.map(q => `<circle cx="${r1(x + q[0] * r)}" cy="${r1(ky + q[1] * r)}" r="${r1(q[2] * r - 2.5)}" fill="${WEISS}"/>`).join("") + strich(`M${r1(x - 0.34 * r)},${r1(ky + 0.1 * r)}q${r1(0.14 * r)},${r1(0.16 * r)} ${r1(0.3 * r)},0M${r1(x + 0.16 * r)},${r1(ky - 0.24 * r)}q${r1(0.14 * r)},${r1(0.16 * r)} ${r1(0.3 * r)},0`, 3.5); };
const p36karte = {
  n: 290, varianten: { standard: "Strohhut", baeume: "an den Bäumen drüben hängt die alte Karte", gedreht: "die Karte wird gedreht, nichts wird nachgetragen" },
  baue(svg, v) {
    this.v = v; this.wer = v === "baeume" ? "locken" : "stroh";
    svg.innerHTML = blatt0("p36d", "<g></g>"); const w = svg.lastElementChild; this.w = w;
    // Hochfläche, davor die Schlucht, drüben geht der Weg weiter
    const kante = "M-20,800H1010L1040,830L1016,900L1060,960L1040,1100H-20Z", drueben = "M1940,800H1500L1470,836L1496,910L1450,980L1470,1100H1940Z";
    w.innerHTML = vieleck("M1000,800L1090,700L1150,740L1290,560L1400,690L1460,650L1600,800Z", WEISS, 4) + strich("M1290,560L1270,640L1310,700M1460,650L1450,710", 3.4) + vieleck(kante, WEISS, 6) + vieleck(drueben, WEISS, 6) + strich("M1010,800L980,860L1000,930L960,1010M900,880L930,960L890,1040M1500,800L1540,870L1510,950L1550,1020M1640,880L1610,960", 4) + strich("M40,832h90M260,850h70M520,832h100M760,850h60M1620,832h80M1790,850h70", 3.8) + am(1720, 800, strich("M0,0V-170", 11) + vieleck("M-20,-160H90L116,-132L90,-104H-20Z", WEISS, 5));
    if (v === "baeume") neu(w, [[1580, 372, 128], [1835, 404, 118]].map(([x, y, r]) => laubbaum(x, 800, y, r) + am(x, 566, rechteck(-58, -44, 116, 88, WEISS, 5) + strich("M-29,-44V44M0,-44V44M29,-44V44", 3.5) + strich("M-48,20q26,-34 48,-8t46,-14", 5, INK, ' stroke-dasharray="9 9"') + `<circle cx="0" cy="-36" r="5"/>`)).join(""));
    this.tief = neu(w, ""); this.blatt = neu(w, ""); this.fig = neu(w, "");
    this.K = [70, 26, 700, 336];
  },
  zeige(f) {
    const wendet = this.v === "gedreht", kipp = wendet ? 180 * (weg(f, 150, 16) + weg(f, 192, 16)) : 0, g = 3.6, AB = 104, x0 = 330, x1 = 985, ZE = wendet ? 900 : 168, FERT = wendet ? 990 : 236, zur = f > 134 ? 60 * weg(f, 134, 24) : 0, fest = [{ winkel: [36, 66], hand: "faust", haelt: true }, { winkel: [40, 60], hand: "faust" }], gang0 = M.gang(f, { von: [x0, 804], bis: [x1, 804], ab: 0, g, takt: 9, schritt: 18 }), gu = (Math.min(Math.max(gang0.x, x0), x1) - x0) / (x1 - x0), GEHT = gang0.dauer;
    // Steine bröckeln in die Schlucht
    let t = ""; [[100, 1010, 13], [106, 1024, 9], [114, 1016, 11], [119, 1030, 7]].forEach(([ab, sx, g], i) => { const u = f - ab; if (u > 0 && u < 34) t += am(sx + u * 1.6, 806 + 0.36 * u * u, vieleck(`M${-g},0L${-g * 0.3},${-g}L${g},${-g * 0.4}L${g * 0.6},${g * 0.8}Z`, "url(#p36d)", 4), ` rotate(${r1(u * 14 * (i % 2 ? 1 : -1))})`); }); setze(this.tief, t);
    let H; if (f < GEHT) H = { ...gang0, g, arme: fest, seh: [0.3, 0.7], mund: "ruhig" }; else { const w = f - GEHT, wank = Math.exp(-w / 14) * Math.sin(w * 0.34); H = spiel(f, { x: x1, y: 804, g, blick: 90, arme: fest, seh: [0.3, 0.7], mund: "ruhig" }, [[GEHT, 5, { ...STAUNT, seh: [0.4, 1], kopf: { neig: 10 } }], [134, "geh", x1 - 60, { blick: 90, takt: 10, arme: fest }], [wendet ? 154 : ZE - 14, 8, { seh: [0.3, 0.8], augen: "punkt", brauen: "skeptisch", mund: "schief", kopf: { neig: 8 } }], [FERT, 10, { ...FROH, seh: [0, 0], kopf: { neig: -3 } }]]); if (w < 34) H.lehne = 15 * wank; }
    const malt = weg(f, ZE - 8, 8) * (1 - weg(f, FERT - 4, 9)), q0 = M.stelle({ ...H, g, wer: this.wer }), Kp = [q0.haende[0][0] + 26, q0.haende[0][1] - 20]; if (malt > 0) H.arme = [fest[0], { von: fest[1], nach: { zu: [Kp[0] + 18 + 8 * Math.sin(f * 0.5), Kp[1] - 14 + 14 * Math.sin(f * 0.23)], hand: "faust", lage: "vorn" }, t: malt }];
    const s1 = M.stelle({ ...H, g, wer: this.wer, lid: M.lid(f, 1), ding: am(...Kp, vieleck("M-46,-34L-16,-42L16,-34L48,-42V24L16,32L-16,24L-46,32Z", WEISS, 5) + strich("M-16,-42V24M16,-34V32", 3.5), kipp ? ` rotate(${r1(kipp)} 0 -5)` : "") }), X = s1.haende[0][0] - 10, m = [20, s1.haende[0][1] - 804 - 24], st1 = s1.haende[1];
    setze(this.fig, s1.svg + (malt > 0.6 ? strich(linie([st1[0] + 14, st1[1] - 26], [st1[0] - 8, st1[1] + 16]), 7) : ""));
    // Die Karte groß: Falze, Höhenlinien, gestrichelter Weg, wandernder Punkt
    const [kx, ky, kb, kh] = this.K, P = (u, v) => [kx + u * kb, ky + v * kh + 12 * Math.abs(((u * 4) % 2) - 1)], poly = ps => ecken(ps.map(q => P(...q))), auf = weg(f, 8, 14); if (auf <= 0) { setze(this.blatt, ""); return; }
    const reihe = v => [0, 0.25, 0.5, 0.75, 1].map(u => [u, v]), wegp = u => [u, 0.62 - 0.1 * Math.sin(u * 5)], strecke = []; for (let q = 0.06; q <= 0.94; q += 0.02) strecke.push(P(...wegp(q)));
    let k = `<polygon points="${poly(reihe(0).concat(reihe(1).reverse()))}" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich([0.25, 0.5, 0.75].map(u => linie(P(u, 0), P(u, 1))).join(""), 3.4) + `<polygon points="${poly([[0.25, 0], [0.5, 0], [0.5, 1], [0.25, 1]])}" fill="url(#p36dl)"/><polygon points="${poly([[0.75, 0], [1, 0], [1, 1], [0.75, 1]])}" fill="url(#p36dl)"/>`;
    const ring = (u, v, a, b) => { const c = P(u, v); return [1, 0.66, 0.34].map(g => `<path d="M${r1(c[0] - a * g)},${r1(c[1])}Q${r1(c[0] - a * g)},${r1(c[1] - b * g)} ${r1(c[0])},${r1(c[1] - b * g * 0.9)}T${r1(c[0] + a * g)},${r1(c[1])}T${r1(c[0])},${r1(c[1] + b * g * 0.8)}T${r1(c[0] - a * g)},${r1(c[1])}Z" fill="none" stroke="${INK}" stroke-width="3.4"/>`).join(""); };
    const baum = (u, v) => { const c = P(u, v); return vieleck(`M${r1(c[0])},${r1(c[1] - 40)}l17,34h-34Z`, WEISS, 4) + strich(`M${r1(c[0])},${r1(c[1] - 6)}v12`, 5); };
    k += ring(0.24, 0.28, 92, 60) + ring(0.82, 0.3, 74, 52) + [[0.42, 0.24], [0.47, 0.3], [0.16, 0.86], [0.22, 0.9], [0.86, 0.86]].map(q => baum(...q)).join("") + strich(`M${ecken([P(0.93, 0.78)])}m-14,0l28,0m-14,-22v44`, 4);
    // Strichelung des Wegs von Hand, damit sie ruhig steht
    let sd = ""; for (let q = 0; q < strecke.length - 1; q += 2) sd += linie(strecke[q], strecke[q + 1]); k += strich(sd, 8);
    const zi = wegp(0.94), zp = P(...zi); k += strich(`M${r1(zp[0] - 15)},${r1(zp[1] - 15)}l30,30m0,-30l-30,30`, 9);
    const pu = 0.1 + 0.46 * gu - (zur / 60) * 0.03, pp = P(...wegp(pu)); k += vieleck(`M${r1(pp[0])},${r1(pp[1] - 4)}l-22,-42a24,24 0 1 1 44,0Z`, "url(#p36d)", 5);
    // Nachgetragen: die Schlucht, der Stift zieht sie von oben nach unten
    const zz = [[0.6, 0.05], [0.63, 0.18], [0.6, 0.3], [0.65, 0.42], [0.61, 0.56], [0.655, 0.7], [0.62, 0.82], [0.65, 0.95]], u = anteil(f, ZE, FERT - ZE - 6); if (u > 0) { const teilz = (off, a) => { const n_ = a * (zz.length - 1), ps = []; for (let q = 0; q <= Math.floor(n_); q++) ps.push(P(zz[q][0] + off, zz[q][1])); const q = Math.floor(n_); if (q < zz.length - 1) ps.push(P(mische(zz[q][0], zz[q + 1][0], n_ - q) + off, mische(zz[q][1], zz[q + 1][1], n_ - q))); return ps; }; const a = Math.min(u * 2, 1), b = Math.max(u * 2 - 1, 0), l1 = teilz(0, a), l2 = b > 0 ? teilz(0.075, b) : null; for (const l of [l1, l2]) if (l && l.length > 1) k += strich(linie(...l), 19) + strich(linie(...l), 10, GRUEN); if (u < 1) { const s = (l2 || l1).at(-1); k += am(s[0], s[1], vieleck("M0,0L10,-30L26,-22Z", INK, 3) + vieleck("M10,-30L74,-158L90,-150L26,-22Z", WEISS, 5) + strich("M66,-142L82,-134", 4), " rotate(6)"); } }
    const c = [kx + kb, ky + kh]; setze(this.blatt, `<g transform="translate(${r1((1 - auf) * (X + m[0]))} ${r1((1 - auf) * (804 + m[1]))}) scale(${r1(auf * 1000) / 1000})${kipp ? ` rotate(${r1(kipp)} ${r1(kx + kb / 2)} ${r1(ky + kh / 2 + 6)})` : ""}">${k}</g>`);
  }
};

/* ---- 365 Brücke mit Versatz ------------------------------------------------------------------- */
const p36bruecke = {
  n: 300,
  baue(svg) {
    svg.innerHTML = blatt0("p36e", "<g></g>"); const w = svg.lastElementChild;
    w.innerHTML = wolke(420, 180, 300) + wolke(1480, 150, 340) + vieleck("M300,860Q620,640 900,760T1640,700V900H300Z", WEISS, 4); this.fluss = neu(w, ""); this.br = neu(w, "");
    neu(w, vieleck("M-20,620H330L370,650L340,760L390,850L360,940L400,1100H-20Z", WEISS, 6) + vieleck("M1940,620H1590L1550,650L1580,760L1530,850L1560,940L1520,1100H1940Z", WEISS, 6) + strich("M330,620L290,720L320,820L270,930M1590,620L1630,720L1600,820L1650,930M120,700h70M60,780h50M1730,700h80M1810,790h50", 4)); this.leute = neu(w, "");
  },
  zeige(f) {
    const VER = 74, bau = 108, HEB = 206, OBEN = 230, H = VER * (1 - sanft(f, HEB, OBEN - HEB)), N = 6, B = 101; setze(this.fluss, wasser("p36e", f, 890, { x0: 330, x1: 1590, a: 9, l: 130, v: 2 }));
    // Jede Seite schiebt ihre Teile vor, sechs je Ufer, sie enden in der Mitte
    const teil_ = m => vieleck(`M0,0H${B}V26H0Z`, WEISS, 5) + strich(`M0,26L${B / 2},86L${B},26M${B / 2},26V86`, 5) + strich(`M0,0V-64M${B},0V-64M0,-64H${B}`, 4.4), l = Array.from({ length: N }, (_, i) => { const u = weg(f, 4 + i * 16, 14), v = i === 0 ? 1 : u; return v; });
    let s = ""; const kl = (f >= OBEN && f < OBEN + 12 ? 4 * Math.sin((f - OBEN) * 1.4) * (1 - (f - OBEN) / 12) : 0); for (let i = N - 1; i >= 0; i--) { if (l[i] <= 0) continue; const vor = i ? (1 - l[i]) * -B : 0; s += am(354 + i * B + vor, 620, teil_(1)) + am(1566 - i * B - vor, 620 + H + kl, `<g transform="scale(-1 1)">${teil_(1)}</g>`); }
    // Heber unter der rechten Seite
    if (f >= HEB - 16) { const a = weg(f, HEB - 16, 12), y = 620 + H + 86; s += vieleck(`M1190,${r1(mische(930, y, a))}H1230V930H1190Z`, WEISS, 5) + strich(Array.from({ length: 8 }, (_, i) => { const yy = 925 - i * 28; return yy > mische(930, y, a) + 8 ? `M1190,${yy}L1230,${yy - 14}` : ""; }).join(""), 4) + vieleck(`M1150,${r1(mische(930, y, a) + 4)}H1270V${r1(mische(930, y, a) - 10)}H1150Z`, "url(#p36e)", 5); }
    if (f >= OBEN) { s += vieleck("M930,616H990V650H930Z", WEISS, 5) + [942, 978].map(x => kreis(x, 633, 5, INK, 1)).join(""); if (f < OBEN + 14) s += strahlen(960, 630, 44, 100, 12, weg(f, OBEN, 8), 6); }
    setze(this.br, s);
    // Personen auf ihrer Hälfte: Links kommt die Messlatte mit, an der Fuge wird sie aufgerichtet
    const g = 2.6, xl = 858, xr = 1062, y0 = 624, y1 = 624 + H + kl, AUF = bau + 48, STEHT = AUF + 16, trag = { winkel: [6, 10], hand: "faust", haelt: true }, a = weg(f, AUF, 16), ho = 470;
    let l1 = spiel(f, { x: 270, y: y0, g, blick: 90, wer: "helm", saat: 1, mund: "ruhig", arme: [trag, {}] }, [[8, "geh", xl, { takt: 7, schritt: 20, arme: [trag, null] }], [bau, 8, { ...STAUNT, kopf: { neig: 14 }, seh: [0.3, 1], lehne: 6 }], [bau + 20, 9, { kopf: { neig: 0 }, lehne: 0, seh: [0, 0], brauen: "sorge", mund: "schief", arme: [trag, { winkel: [58, 60], hand: "offen" }] }], [bau + 38, 8, { arme: [trag, {}], brauen: "keine", augen: "punkt", mund: "gepresst" }]]);
    const r1_ = spiel(f, { x: 1650, y: 624, g, blick: 270, wer: "dutt", saat: 2, mund: "ruhig" }, [[4, "spring", 1530, { n: 18, hoch: 5, y: 698 }], [22, "geh", xr, { takt: 7, schritt: 20 }], [bau, 8, { ...STAUNT, kopf: { neig: -8 }, seh: [0.3, -1] }], [bau + 20, 9, { kopf: { neig: 0 }, seh: [0, 0], brauen: "sorge", mund: "schief", arme: paar(270, { winkel: [50, 62], hand: "offen" }, { winkel: [50, 62], hand: "offen" }) }], [bau + 38, 8, { arme: [{}, {}], brauen: "keine", augen: "punkt", mund: "gepresst" }]]);
    // Die rechte Hälfte liegt tiefer: Die Person tritt auf dem Brett um VER tiefer auf
    const tief = f > 24 ? y1 - 698 : 0, rechts = { ...r1_, y: r1_.y + tief, beine: r1_.beine.map(b => ({ ...b, fuss: [b.fuss[0], b.fuss[1] + tief] })) };
    const s0 = M.stelle(l1).haende[0], M0 = f < AUF ? s0 : [mische(s0[0], 960, a), mische(s0[1], ho, a)], w = mische(-84, 0, a), griff = (d, an, los) => ({ von: los, nach: { zu: [960 + d, ho + (d < 0 ? 0 : 64)], hand: "faust", lage: "vorn" }, t: an });
    if (f >= AUF) { const los = weg(f, OBEN + 8, 10), h = a; l1.arme = [{ zu: [M0[0], M0[1]], hand: "faust", lage: "vorn" }, {}]; l1.lehne = 5 * h; const n = weg(f, STEHT - 4, 10) * (1 - los); rechts.arme = paar(270, griff(2, n, {}), {}); if (los > 0) { Object.assign(rechts, FROH); Object.assign(l1, FROH); rechts.arme = paar(270, griff(2, n, {}), {}).map((x, i) => los < 1 ? x : [0, 1].map(j => ({ von: {}, nach: M.freude(f, { blick: 270 }).arme[j], t: weg(f, OBEN + 18, 10) }))[i]); l1.kopf = { neig: 4 * Math.sin(f * 0.24) }; } }
    const latte = am(...M0, vieleck("M-13,-120H13V236H-13Z", GRUEN, 5) + strich(Array.from({ length: 12 }, (_, i) => `M-13,${-98 + i * 28}h${i % 3 ? 9 : 17}`).join(""), 3.5), ` rotate(${r1(w)})`);
    let t = ""; if (f >= bau && f < bau + 46) { const u = weg(f, bau, 10), m = 960; t += strich(`M${m - 34},620h68M${m - 34},${620 + VER}h68M${m},${r1(620 + VER / 2 - (VER / 2 - 6) * u)}V${r1(620 + VER / 2 + (VER / 2 - 6) * u)}M${m - 10},634l10,-12l10,12M${m - 10},${620 + VER - 14}l10,12l10,-12`, 5); }
    setze(this.leute, M.zeichne({ ...l1, ding: latte }) + M.zeichne(rechts) + t);
  }
};

/* ---- 379 Navi am See ------------------------------------------------------------------------- */
const p36navi = {
  n: 365,
  baue(svg) {
    svg.innerHTML = blatt0("p36f", "<g></g>"); const w = svg.lastElementChild;
    const baum = (x, y, g) => vieleck(`M${x - 9 * g},${y}h${18 * g}v${-40 * g}h${-18 * g}Z`, WEISS, 4) + vieleck(`M${x - 58 * g},${y - 36 * g}L${x},${y - 130 * g}L${x + 58 * g},${y - 36 * g}Z`, WEISS, 5) + vieleck(`M${x - 44 * g},${y - 92 * g}L${x},${y - 178 * g}L${x + 44 * g},${y - 92 * g}Z`, "url(#p36f)", 5);
    w.innerHTML = vieleck("M-20,470Q300,360 640,440T1300,400T1960,450V1100H-20Z", WEISS, 5) + wolke(1560, 170, 340) + baum(150, 500, 0.9) + baum(330, 470, 0.7) + baum(1780, 500, 0.9) + baum(1100, 440, 0.6) + baum(1190, 446, 0.75);
    // Uferweg hinter dem See herum, See als Fläche
    neu(w, strich("M-20,790H560C640,790 520,560 760,540H1300C1640,540 1500,800 1640,800H1940", 74) + strich("M-20,790H560C640,790 520,560 760,540H1300C1640,540 1500,800 1640,800H1940", 64, PAPIER));
    const see = "M640,780Q600,650 800,614T1240,606Q1470,640 1480,770T1300,960Q1000,1040 780,960T640,780Z"; this.see = see; neu(w, vieleck(see, INK, 5) + `<clipPath id="p36fs"><path d="${see}"/></clipPath>`);
    this.wellen = neu(w, ""); this.hinten = neu(w, ""); neu(w, strich([[610, 850], [596, 880], [1500, 850], [1524, 880]].map(([x, y]) => `M${x},${y}q-4,-40 -16,-70M${x + 8},${y}v-90M${x + 16},${y}q6,-34 18,-58`).join(""), 5)); this.fig = neu(w, ""); this.pfeil = neu(w, "");
  },
  zeige(f) {
    const g = 2.8, AN = 92, LOS = 160;
    // Im See steckt schon einer, der dem Pfeil geglaubt hat: ein Auto bis zum Dach
    const hy = 3 * Math.sin(f * 0.1), blub = [0, 1, 2].map(i => { const v = (f * 0.02 + i / 3) % 1; return kreis(1010 + 26 * Math.sin(i * 3 + v * 5), 736 - 60 * v, 5 + 5 * v, WEISS, 3.6); }).join("");
    // Der See ist schwarz, Wellen sind weiße Striche; Fische ziehen ihre Kreise, einer sitzt längst am Steuer
    const hell = (d, w = 3.5) => strich(d, w, WEISS), fisch = (x, y, g, m, k) => { const s = Math.sin(f * 0.34 + k) * 9; return am(x, y, `<path d="M52,0Q20,-30 -28,-6L${r1(-62)},${r1(-22 + s)}Q-52,${r1(s)} -62,${r1(22 + s)}L-28,6Q20,30 52,0Z" fill="${WEISS}"/>` + strich("M22,-13Q12,0 22,13M-6,-6v12M-18,-4v8", 3.5) + kreis(34, -4, 4, INK, 1), ` scale(${r1(g * m * 100) / 100} ${g})`); };
    const zieht = (cx, cy, rx, ry, takt, k, g) => { const a = f * PI2 / takt + k, c = Math.cos(a), m = -Math.sin(a), q = Math.sign(m || 1) * Math.max(Math.abs(Math.min(Math.max(m * 2.2, -1), 1)), .12); return fisch(cx + rx * c, cy + ry * Math.sin(a), g, q, k * 5); };
    let wl = ""; for (const [x, y, k] of [[770, 690, 1], [1130, 660, 2], [1330, 730, 3], [700, 800, 4], [1290, 870, 5], [900, 905, 6], [1090, 980, 7], [1200, 640, 8]]) { const v = 5 * Math.sin(f * .07 + k); wl += `M${r1(x + v)},${y}q12,-9 24,0t24,0t24,0`; }
    const auto = am(1050, 780 + hy, vieleck("M-118,0L-96,-70Q-90,-84 -70,-84H50Q66,-84 78,-70L118,0Z", WEISS, 6) + vieleck("M-88,-8L-74,-62H-14V-8ZM4,-8V-62H52L82,-8Z", PAPIER, 4.4) + `<g transform="translate(26 ${r1(-30 + 2 * Math.sin(f * .16))}) scale(.52)"><path d="M52,0Q20,-34 -30,-6L-62,-24Q-52,0 -62,24L-30,6Q20,34 52,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>${kreis(26, -6, 5, INK, 1)}</g>` + strich("M58,-12L50,-34", 5) + strich("M-40,-84V-108M20,-108V-84", 5, WEISS) + vieleck("M-60,-108H44V-124H-60Z", WEISS, 4.4), " rotate(-9)");
    const w0 = `M900,${r1(784 + hy)}q24,14 48,0t48,0t48,0t48,0t48,0t48,0`;
    setze(this.wellen, `<g clip-path="url(#p36fs)">${hell(wl)}${auto}<path d="${w0}V836H900Z" fill="${INK}"/>${hell(w0, 5)}${zieht(1010, 900, 240, 34, 260, 1.2, 1)}${zieht(1335, 745, 80, 40, 190, 3.6, .8)}${blub}</g>`);
    // Weg der Person: bis ans Wasser, dann hinten um den See
    const um = bahn([[620, 800], [604, 700], [660, 584], [780, 546], [1040, 545], [1300, 546], [1450, 590], [1520, 700], [1590, 790], [1690, 806]]), mass = d => mische(1, 0.74, Math.min(Math.max((800 - um.pt(d)[1]) / 250, 0), 1)), halt = { winkel: [34, 92], hand: "faust", haelt: true, lage: "vorn" }, arme = [halt, {}], start = { x: 110, y: 800, g, blick: 90, wer: "maehne", saat: 1, mund: "ruhig", arme, seh: [0.3, 0.6] };
    const lauf = bahngang(f, { ...um, ab: LOS, g, lauf: true, takt: 8, schritt: 37, mass }), ZIEL = LOS + lauf.dauer; let h = spiel(f, start, [[0, "geh", 612, { takt: 8, schritt: 18, arme: [halt, null] }], [AN, 7, { ...STAUNT, seh: [0.4, 0.6], lehne: -7 }], [AN + 18, 8, { lehne: 0, augen: "punkt", brauen: "skeptisch", mund: "schief", kopf: { neig: 9 }, seh: [0.2, 1] }], [AN + 34, 8, { kopf: { neig: 0 }, brauen: "hoch", mund: "klein", seh: [1, 0.2] }], [AN + 46, 8, { kopf: { neig: 9 }, seh: [0.2, 1], brauen: "tief" }], [AN + 56, 9, { arme: [{}, {}], kopf: { neig: 0 }, seh: [0, 0], brauen: "keine", mund: "laecheln" }]]);
    if (f >= LOS) h = f < ZIEL ? M.antritt(h, { ...lauf, mund: "laecheln" }, f - LOS) : spiel(f, { ...start, x: 1690, y: 806, arme: [{}, {}], seh: [0, 0], blick: 70 }, [[ZIEL, 10, { blick: 45, ...FROH }], [ZIEL + 12, 10, { arme: [{}, { winkel: [62, 96], hand: "daumen" }] }]]);
    const s = M.stelle({ ...h, lid: M.lid(f, 1) }), hh = s.haende[0], x = h.x, y = h.y, hb = [0, hh[1] - y], hinten = y < 700, ger = f < AN + 58 ? am(hh[0] + 6, hh[1] - 26, rechteck(-19, -34, 38, 66, WEISS, 5) + rechteck(-12, -26, 24, 44, "url(#p36f)", 3.5), " rotate(8)") : ""; const bild = ger ? M.zeichne({ ...h, lid: M.lid(f, 1), ding: ger }) : s.svg; setze(this.hinten, hinten ? bild : ""); setze(this.fig, hinten ? "" : bild);
    // Der Pfeil steht groß über dem Gerät und zeigt geradeaus ins Wasser, bis er überstimmt wird
    const auf = weg(f, 6, 10) * (1 - weg(f, LOS - 4, 8)), dring = f > AN ? 1 + 0.12 * Math.abs(Math.sin((f - AN) * 0.16)) : 1, px = x + 250 + (f > AN && f < LOS ? 26 * Math.abs(Math.sin((f - AN) * 0.16)) : 0), py = y - 330; let p = ""; if (auf > 0.25) p = strich(linie([hh[0] + 26, hh[1] - 62], [px - 130 * auf, py + 70 * auf]), 4) + am(px, py, `<g transform="scale(${r1(auf * dring * 100) / 100})">` + vieleck("M-150,-86H150V86H-150Z", WEISS, 6) + vieleck("M-100,-24H20V-62L104,0L20,62V24H-100Z", GRUEN, 6) + "</g>");
    if (f > ZIEL + 12) { const v = weg(f, ZIEL + 12, 10); p += am(1826, 540, `<g transform="scale(${r1(v * 100) / 100})">` + haken(0, 0, 96, 34) + haken(0, 0, 96, 20, GRUEN) + "</g>"); } setze(this.pfeil, p);
  }
};

/* ---- 393 Gipfel mit Fortsetzung ----------------------------------------------------------------- */
const p36gipfel = {
  n: 310,
  baue(svg) {
    svg.innerHTML = blatt0("p36g", "<g></g>"); this.w = svg.lastElementChild; const w = this.w;
    // Weit hinten ein Gebirge, davor ziehen Wolken am eigentlichen Berg entlang; er überragt alles
    const tann = (x, y, g) => `M${x - 20 * g},${y}L${x},${y - 54 * g}L${x + 20 * g},${y}Z`;
    neu(w, vieleck("M-700,1700V330L-560,210L-470,270L-300,60L-190,190L-90,140L80,360L230,250L420,480L600,900V1700ZM1300,1700V900L1480,420L1640,190L1720,250L1860,20L1990,170L2080,110L2260,330L2400,250L2700,520V1700Z", "url(#p36gl)", 5) + strich("M-300,60L-270,170L-320,250M80,360L60,440M1860,20L1890,130L1840,220M1640,190L1660,300M2260,330L2240,420", 3.5) +
      vieleck("M-700,1700V560L-480,430L-330,520L-120,360L40,500L190,430L420,700L500,1000V1700ZM1420,1700V1000L1620,560L1760,470L1880,560L2080,400L2230,540L2380,470L2700,700V1700Z", WEISS, 5) + strich("M-120,360L-100,470L-150,560M190,430L170,540M1760,470L1780,590M2080,400L2050,510L2100,600", 3.5) + NATUR.wolke(-60, 40, 420, { form: 1 }) + NATUR.wolke(1960, -90, 480, { form: 2 }));
    neu(w, vieleck("M-200,1500L200,900L520,420L600,450L760,120L820,160L960,-420L1050,-330L1120,-380L1300,40L1370,10L1520,360L1600,330L1960,900L2360,1500Z", WEISS, 8) + vieleck("M960,-420L1050,-330L1120,-380L1210,-170L1130,-120L1070,-190L1000,-90L940,-170L880,-130Z", "url(#p36g)", 6) + strich("M760,120L790,260L720,380L770,520M1300,40L1270,190L1340,330L1290,470M960,-60L1010,60L950,190L1000,330M520,420L540,540M1520,360L1500,480L1550,560M1130,40L1110,140", 5));
    this.guertel = neu(w, ""); this.wolken = neu(w, "");
    const pf = "M-600,1300L-200,1010L140,900L330,860L620,700L760,668L900,600H1060L1180,660L1330,690L1600,850L1980,930L2500,1300Z"; neu(w, vieleck(pf, WEISS, 6) + strich("M620,700L650,780L600,850M900,600L870,690L920,770L880,860M1060,600L1100,700L1060,800M1330,690L1300,780L1350,850M330,860L350,930M1600,850L1580,930M740,820L760,900M1190,830L1230,920", 4) + vieleck([[120, 960, 1.1], [180, 985, 1.4], [60, 990, 1.2], [1700, 930, 1.2], [1770, 960, 1.5], [1850, 975, 1.2], [-80, 1010, 1.4], [2000, 1000, 1.4]].map(q => tann(...q)).join(""), INK, 3.5)); this.fahne = neu(w, ""); this.fig = neu(w, "");
  },
  zeige(f) {
    const g = 3, OB = 74, ST = 96, WO = 130, SCH = 158, zo = sanft(f, SCH, 60), s = mische(1.42, 0.68, zo), cy = mische(560, 330, zo); this.w.setAttribute("transform", `translate(${r1(960 - 975 * s)} ${r1(540 - cy * s + mische(90, 62, zo))}) scale(${r1(s * 1000) / 1000})`);
    // Aufstieg, Fahne, Jubel, Umdrehen, weiter
    const hang = q => q < 620 ? mische(860, 700, (q - 330) / 290) : q < 760 ? mische(700, 668, (q - 620) / 140) : q < 900 ? mische(668, 600, (q - 760) / 140) : q < 1060 ? 600 : q < 1180 ? mische(600, 660, (q - 1060) / 120) : 660, x0 = 560, x1 = 930, LOS = 252;
    const auf = bahngang(f, { pt: d => [x0 + d, hang(x0 + d) + 6], L: x1 - x0, ab: 0, g, takt: 9, schritt: 17, blick: 90 }), fort = bahngang(f, { pt: d => [x1 + d, hang(x1 + d) + 6], L: 230, ab: LOS, g, takt: 9, schritt: 17, blick: 90 });
    let h = f < auf.dauer ? auf : f >= LOS ? { ...fort, arme: fort.arme } : spiel(f, { x: x1, y: 606, g, blick: 90 }, [[ST + 16, 11, { blick: 45 }], [SCH + 4, 16, { blick: 180, mund: "o" }], [LOS - 14, 13, { blick: 90 }]]);
    h = { ...h, g, wer: "bommel", lid: M.lid(f, 1), mund: "gerade" }; const steckt = f >= OB - 6 && f < ST + 14, oben = weg(f, SCH + 10, 26);
    // Fahne: Die Stange sitzt in der Faust, dann mit beiden Händen in den Gipfel gestoßen
    const u = weg(f, OB - 4, 12), stoss = Math.pow(anteil(f, ST - 7, 7), 2), wippe = f >= ST ? 7 * Math.exp(-(f - ST) / 7) * Math.sin((f - ST) * 1.1) : 0, tragArm = { winkel: [40, 74], hand: "faust", haelt: true }, hoch = 62 * u * (1 - stoss);
    if (f < OB - 4) h.arme = [tragArm, h.arme[1]]; const s0 = M.stelle(h).haende[0], fuss = f < OB - 4 ? [s0[0] + 14, s0[1] + 92] : (() => { const v = M.stelle({ ...h, arme: [tragArm, {}] }).haende[0]; return [mische(v[0] + 14, 1006, u), mische(v[1] + 92, 604, u) - hoch]; })(), w = (f < OB - 4 ? -8 : -8 * (1 - u)) + wippe, auf_ = d => [fuss[0] + d * Math.sin(w * Math.PI / 180), fuss[1] - d * Math.cos(w * Math.PI / 180)];
    if (f >= OB - 4 && f < ST + 16) { const los = weg(f, ST + 4, 11), eins = weg(f, OB - 4, 7), p1 = { zu: auf_(mische(93, 104, u)), hand: "faust", haelt: true }, p2 = { zu: auf_(138), hand: "faust", haelt: true }; h.arme = [los > 0 ? { von: p1, nach: {}, t: los } : { von: tragArm, nach: p1, t: eins }, los > 0 ? { von: p2, nach: {}, t: los } : { von: {}, nach: p2, t: eins }]; h.lehne = 9 * stoss * (1 - los) - 5 * u * (1 - stoss); h.mund = stoss ? "gepresst" : "gerade"; h.brauen = "tief"; }
    if (f >= ST + 26 && f < SCH + 4) Object.assign(h, M.misch({ arme: [{}, {}], kopf: { neig: 0 } }, M.freude(f, { blick: 45 }), weg(f, ST + 26, 15) * (1 - weg(f, SCH - 12, 14))), FROH);
    if (f >= SCH + 20 && f < LOS - 14) { const kr = weg(f, SCH + 32, 18) * (1 - weg(f, LOS - 34, 17)); h.kopf = { neig: 7 * oben * (1 - weg(f, LOS - 26, 10)), dy: 0 }; h.arme = [{}, { von: {}, nach: { winkel: [-150, -118 + 9 * Math.sin(f * 0.8)], hand: "offen", lage: "vorn" }, t: kr }]; }
    if (f >= LOS) h.mund = "laecheln"; if (f >= LOS + 4) h.brauen = "tief";
    const fl = q => 7 * Math.sin(f * 0.3 + q), tuch = `M0,-236q34,${r1(-10 + fl(0))} 66,0t66,${r1(fl(1))}v72q-32,${r1(9 - fl(0))} -66,0t-66,0Z`, fahne = am(...fuss, strich("M0,0V-240", 9) + vieleck(tuch, GRUEN, 5), ` rotate(${r1(w)})`);
    setze(this.fahne, (f >= ST + 16 ? fahne : "") + (f >= ST && f < ST + 12 ? strahlen(1006, 600, 20, 58, 7, weg(f, ST, 8), 5, Math.PI, PI2) : "")); setze(this.fig, M.zeichne({ ...h, ding: f < ST + 16 ? fahne : "" }));
    // Wolken liegen wie ein Gürtel um den Berg, die Spitze steht darüber
    setze(this.guertel, f < WO ? "" : NATUR.wolke(470 + 20 * Math.sin(f * .02), 330, 560, { form: 0 }) + NATUR.wolke(1500 - 26 * Math.sin(f * .02), 240, 620, { form: 1 }) + NATUR.wolke(720 - 18 * Math.sin(f * .025), 20, 330, { form: 2 }));
    // Wolkenbank zieht nach beiden Seiten weg
    const v = sanft(f, WO, 74), bank = (m, dy) => { let d = "M0,-1300", x = 40, i = 0; for (let y = -1300; y < 900; i++) { const h = 130 + 90 * zufall(i + (m > 0 ? 3 : 40)), dx = y > 420 ? -150 - 60 * zufall(i) : 70 * (zufall(i + 9) - 0.5), r = Math.hypot(dx, h) * 0.56; d += `a${r1(r)},${r1(r)} 0 0 1 ${r1(dx)},${r1(h)}`; y += h; x += dx; } d += "H-2200V-1300Z"; const locken = [[-420, -160, 150], [-700, 210, 180], [-300, 250, 130], [-880, -220, 170], [-620, 520, 150], [-240, -480, 140]].map(([X, Y, b]) => `M${X - b},${Y}a${b * 0.34},${b * 0.34} 0 0 1 ${b * 0.5},${-b * 0.34}a${b * 0.5},${b * 0.5} 0 0 1 ${b * 0.9},${b * 0.05}a${b * 0.3},${b * 0.3} 0 0 1 ${b * 0.42},${b * 0.3}`).join(""); return am(975 + m * (2300 * v) + 8 * Math.sin(f * 0.03 + m) + m * -70, dy, `<g transform="scale(${-m} 1)">` + vieleck(d, "url(#p36gl)", 5) + strich(locken, 5) + "</g>"); }; setze(this.wolken, v < 1 ? bank(1, 30) + bank(-1, 0) : "");
  }
};

/* ---- 394 Seilschaft --------------------------------------------------------------------------- */
const p36seilschaft = {
  n: 360,
  baue(svg) {
    svg.innerHTML = blatt0("p36h", "<g></g>"); const w = svg.lastElementChild;
    // Hang steigt nach rechts, links bricht er ab
    this.hang = x => x < 620 ? 800 - (x - 480) * 0.12 : x < 1100 ? 783 - (x - 620) * 0.34 : 620 - (x - 1100) * 0.42;
    const h = []; for (let x = 480; x <= 1960; x += 74) h.push([x, this.hang(x) + (zufall(x) - 0.5) * 8]);
    w.innerHTML = wolke(330, 190, 320) + vieleck("M-20,900L160,700L240,740L400,540L520,660L700,480L900,700V1100H-20Z", WEISS, 4) + strich("M400,540L420,640M700,480L680,590L730,680M160,700L170,780", 3.4) + `<path d="M${ecken(h).replace(/ /g, "L")}V1100H560L530,1010L560,930L500,870Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich("M600,840L640,920L600,1000M820,760L860,850L810,930L850,1020M1100,680L1140,780L1090,880M1380,560L1420,670L1370,780L1410,890M1650,460L1690,570L1650,680", 4);
    this.hinten = neu(w, ""); this.seil = neu(w, ""); this.leute = neu(w, ""); this.staub = neu(w, "");
  },
  zeige(f) {
    const HALTE = { winkel: [22, 56], hand: "faust", haelt: true }, g = 2.5, R = 62, HALT = 90, ZUG = 142, OBEN = 200, AUF = OBEN + 16, WEITER = 312, W1 = 172, W2 = 130, hang = q => this.hang(Math.max(q, 480)) + 6;
    // Die beiden Vorderen: gehen, werden ein Stück zurückgerissen, stemmen sich ein, ziehen Hand über Hand
    const zug = sanft(f, ZUG, OBEN - ZUG), rutsch = 62 * Math.pow(anteil(f, R + 12, HALT - R - 12), 2), ziehen = f >= ZUG && f < OBEN ? Math.sin((f - ZUG) * PI2 / 14) : 0;
    const L = [["helm", 1258, 1], ["knoten", 948, 2]].map(([wer, x0, saat], i) => {
      const pt = d => [x0 + d, hang(x0 + d)], a = bahngang(f, { pt, L: W1, ab: 0, g, takt: 11, schritt: 17, blick: 90 }); let h;
      const bauch = [{ winkel: [26, 62], hand: "faust", haelt: true }, { winkel: [34, 54], hand: "faust", haelt: true }];
      if (f < R) h = { ...a, arme: bauch, mund: "ruhig" };
      else { const X = x0 + W1 - rutsch, zw = hang(X), los = weg(f, OBEN + 4, 12), stemm = weg(f, R + 6, 10) * (1 - los), fuesse = [[X - 24 * stemm - 6, 0], [X + 26 * stemm + 6, 0]].map(([q], j) => ({ fuss: [q, hang(q) - (j ? 3 * g : 0)], winkel: 0 }));
        h = spiel(f, { x: X, y: zw, g, blick: 90, arme: bauch, mund: "ruhig" }, [[R + 2, 8, { ...STAUNT }], [R + 14, 8, { augen: "kneifen", brauen: "tief", mund: "gepresst" }], [OBEN + 2, 8, { augen: "punkt", brauen: "keine", mund: "laecheln", arme: [{}, HALTE] }], [OBEN + 10, 13, { blick: 270 }], [AUF + 62, 9, { ...FROH }], [WEITER - 16, 13, { blick: 450, augen: "punkt", mund: "ruhig" }]]);
        if (stemm > 0) { h.beine = fuesse; h.lehne = 14 * stemm + 7 * ziehen; h.huefte = [2 * stemm + 1.5 * ziehen, 3.5 * stemm]; if (f < OBEN + 1) h.arme = bauch.map((b, j) => ({ ...b, winkel: [b.winkel[0] + (j ? 16 : -16) * ziehen, b.winkel[1]] })); }
        if (f >= AUF + 60 && f < WEITER - 16) { const w = weg(f, AUF + 60, 10) * (1 - weg(f, WEITER - 28, 10)); h.arme = [{ von: {}, nach: M.freude(f, { blick: 270 }).arme[0], t: w }, HALTE]; }
        if (f >= WEITER) h = { ...bahngang(f, { pt: d => [X + d, hang(X + d)], L: W2, ab: WEITER, g, takt: 11, schritt: 17, blick: 90 }), arme: bauch.map((a, i) => ({ von: i ? HALTE : {}, nach: a, t: weg(f, WEITER, 10) })), mund: "ruhig" }; }
      return { ...h, g, wer, lid: M.lid(f, saat) };
    });
    // Die letzte Person: rutscht aus, fällt über die Kante, pendelt, klettert am Seil herauf, zieht sich über den Rand, kommt auf die Beine
    const seilArm = [{ winkel: [26, 62], hand: "faust", haelt: true }, { winkel: [34, 54], hand: "faust", haelt: true }], xE = 610; let c, dreh = 0;
    const ruck = f >= HALT ? Math.exp(-(f - HALT) / 9) * Math.cos((f - HALT) * 0.5) : 0, griff = [446 + 0 * f, mische(884, 846, zug) + 14 * ruck];
    // Haltung am Seil; ihr letztes Bild ist auch der Anfang des Wegs über den Rand
    const amSeil = f => { let c; const b = M.haengt([[griff[0] - 2, griff[1]], [griff[0] + 4, griff[1] - 34]], f - HALT, { g, blick: 90, weit: 13 * Math.exp(-(f - HALT) / 60) + 2, takt: 46 }), kl = (f - ZUG) / 13, st = f >= ZUG ? weg(f, ZUG, 6) : 0; c = { ...b, arme: b.arme.map(e => ({ ...e, zu: [e.zu[0] + 40, e.zu[1]] })), ...SORGE, mund: f < ZUG ? "welle" : "gepresst" };
      if (st) { const hoch = 250 * Math.pow(anteil(f, ZUG, OBEN - 14 - ZUG), 1.1); c = { ...c, y: b.y - hoch * 0.52, beine: b.beine.map((e, i) => ({ fuss: [e.fuss[0] + 22 * st + 14 * Math.sin(kl * Math.PI + i * Math.PI), e.fuss[1] - hoch * 0.52 - 26 * st - 24 * st * Math.sin(kl * Math.PI + i * Math.PI)], winkel: 20 })), arme: b.arme.map((e, i) => ({ ...e, zu: [e.zu[0] + 40, e.zu[1] - hoch * 0.52 - 16 * Math.max(0, Math.sin(kl * Math.PI + i * Math.PI))] })) }; } return c; };
    if (f < R) c = { ...bahngang(f, { pt: d => [540 + d, hang(540 + d)], L: W1, ab: 0, g, takt: 11, schritt: 17, blick: 90 }), arme: seilArm, mund: "ruhig" };
    else if (f < HALT) { const u = anteil(f, R, HALT - R), v = Math.min(u / 0.5, 1), w = Math.max((u - 0.5) / 0.5, 0), x = w ? mische(500, 440, Math.min(w * 1.3, 1)) : mische(712, 500, v * v), y = w ? 800 + 270 * w * w : hang(x), st = Math.sin(f * 0.9);
      c = { x, y, blick: 90, ...STAUNT, lehne: -26 * Math.min(u * 4, 1) + 10 * w, huefte: [0, 3 * (1 - w)], arme: [{ winkel: [120 + 40 * st, 20], hand: "offen" }, { von: HALTE, nach: { zu: [mische(x + 46, 488, w), mische(y - 100, 842, w)], hand: "faust", haelt: true }, t: Math.min(u * 4, 1) }], beine: w > 0.15 ? [{ winkel: [44 + 26 * st, 40] }, { winkel: [16 - 30 * st, 34] }] : [{ fuss: [x + 34, y - 6 - 10 * Math.abs(st)], winkel: -22 }, { fuss: [x - 10, y], winkel: -10 }] }; }
    else if (f < OBEN - 14) c = amSeil(f);
    else c = null;
    if (!c) { // über den Rand auf die Knie, aufstehen, zurückschauen, Staub abklopfen, jubeln, weiter
      const boden_ = hang(xE), knie = { x: 566, y: boden_ + 0, huefte: [0, 13], lehne: 52, kruemme: 20, kopf: { neig: -26 } }, u = weg(f, OBEN - 14, 16), auf = weg(f, AUF, 20), kopfRunter = 1 - u;
      const hx = mische(470, 566, u), stuetz_ = [{ zu: [hx + 92, hang(hx + 92) - 6], hand: "offen" }, { zu: [hx + 110, hang(hx + 110) - 10], hand: "offen" }], beineK = [{ fuss: [hx - 44, mische(900, hang(hx - 44) - 4, u)], winkel: 58 * (1 - auf) }, { fuss: [hx - 14, mische(880, hang(hx - 14) - 8, u)], winkel: 40 * (1 - auf) }];
      const steh = fussstand(xE, boden_, g, 90), hebf = Math.sin(Math.PI * auf); c = { x: mische(hx, xE, auf), y: mische(mische(880, boden_, u), boden_, auf), blick: 90, huefte: [0, 13 * (1 - auf)], lehne: 52 * (1 - auf), kruemme: 20 * (1 - auf), kopf: { neig: -26 * (1 - auf) }, arme: stuetz_.map((a, i) => ({ von: i ? { ...a, hand: "faust", haelt: true } : a, nach: i ? HALTE : {}, t: auf })), beine: beineK.map((b, i) => ({ fuss: [mische(b.fuss[0], steh[i].fuss[0], auf), mische(b.fuss[1], steh[i].fuss[1], auf) - 14 * hebf * (i ? 1 : 0.4)], winkel: b.winkel })), ...SORGE, mund: "welle" };
      if (f >= AUF + 20) { const kl = Math.sin(f * 0.9), S0 = AUF + 20; c = spiel(f, { x: xE, y: boden_, g, blick: 90, arme: [{}, HALTE], ...SORGE, mund: "welle" }, [[S0, 11, { blick: 270 }], [S0 + 10, 9, { kopf: { neig: 18 }, lehne: 16, kruemme: 12, seh: [0.3, 1], ...STAUNT }], [S0 + 24, 9, { kopf: { neig: 0 }, lehne: 0, kruemme: 0, seh: [0, 0] }], [S0 + 32, 12, { blick: 405, augen: "zu", brauen: "keine", mund: "welle" }], [S0 + 44, 8, { arme: [{ winkel: [70, 122], hand: "offen", lage: "vorn" }, HALTE], kopf: { neig: 6 } }], [S0 + 54, 8, { arme: [{}, HALTE], ...FROH, kopf: { neig: 0 } }], [WEITER - 16, 12, { blick: 450, augen: "punkt", mund: "laecheln" }]]); const ju = weg(f, S0 + 60, 9) * (1 - weg(f, WEITER - 24, 8)); if (ju > 0) Object.assign(c, M.misch({ arme: [{}, {}], kopf: { neig: 0 }, huefte: [0, 0] }, M.freude(f, { blick: 45, takt: 20 }), ju), { arme: [{ von: {}, nach: M.freude(f, { blick: 45, takt: 20 }).arme[0], t: ju }, HALTE] }); }
      if (f >= WEITER) c = { ...bahngang(f, { pt: d => [xE + d, hang(xE + d)], L: W2, ab: WEITER, g, takt: 11, schritt: 17, blick: 90 }), mund: "laecheln", arme: seilArm.map((a, i) => ({ von: i ? HALTE : {}, nach: a, t: weg(f, WEITER, 10) })) };
    }
    if (f >= OBEN - 14 && f < OBEN - 2) c = M.misch({ ...amSeil(OBEN - 15), g }, { ...c, g }, weg(f, OBEN - 15, 13));
    c = { ...c, g, wer: "bart", lid: c.lid ?? M.lid(f, 5) };
    // Seil: von Bauch zu Bauch, spannt sich beim Sturz, läuft über die Kante in die Hände
    const s = L.map(h => M.stelle(h)), C = M.stelle(c), mitte = h => [(h.haende[0][0] + h.haende[1][0]) / 2, (h.haende[0][1] + h.haende[1][1]) / 2], hand = (h, u) => { const m = mitte(h), z = h.haende[1]; return [mische(m[0], z[0], u), mische(m[1], z[1], u)]; }, frei = f < WEITER ? 1 : 1 - weg(f, WEITER, 10);
    const los = f < OBEN + 2 ? 0 : f < WEITER ? weg(f, OBEN + 2, 8) : frei, B = [hand(s[0], los), hand(s[1], los), hand(C, f < R ? 0 : f < WEITER ? weg(f, R, 5) : frei)], locker = f < R ? 1 : f < OBEN ? Math.max(0, 1 - anteil(f, R + 8, 14)) : anteil(f, OBEN + 10, 20), K = [500, 794], ueber = B[2][0] < 505 && B[2][1] > 836, e = 5 * ruck * Math.sin(f * 2.2);
    let d = seil(B[0], B[1], 34 * locker + 2 + e); d += ueber ? `M${r1(B[1][0])},${r1(B[1][1])}L${K[0] + 14},${K[1] - 4}Q${K[0] - 14},${K[1] - 6} ${r1(mische(K[0] - 8, B[2][0], 0.3))},${K[1] + 26}L${r1(B[2][0])},${r1(B[2][1])}` : seil(B[1], B[2], 40 * locker + 2); if (f >= HALT && f < OBEN - 14) d += `M${r1(C.haende[1][0])},${r1(C.haende[1][1])}L${r1(C.haende[0][0])},${r1(C.haende[0][1])}q14,50 4,96`;
    const seilS = strich(d, 14) + strich(d, 6.4, GRUEN), vorn = [0, 1].map(i => strich(`M${r1(s[i].haende[0][0] - 9)},${r1(s[i].haende[0][1])}h18`, 0.01)).join(""); setze(this.seil, ""); setze(this.leute, s.map(x => x.svg).join("") + (f >= R && f < HALT || f >= OBEN - 14 && f < WEITER + 10 ? seilS + C.svg : f < R || f >= WEITER + 10 ? C.svg + seilS : seilS + C.svg)); void vorn;
    let t = "", st = ""; if (f > R + 12 && f < HALT + 26) for (const h of L) for (let q = 0; q < 4; q++) { const v = ((f - R) * 0.06 + q / 4) % 1; t += kreis(h.x - 40 - 60 * v, h.y - 8 - 80 * v * (1 - v) + 20 * v, 5 + 8 * v, WEISS, 3.5); } for (let q = 0; q < 6; q++) { const v = f - R - 14 - q * 3; if (v > 0 && v < 30) st += am(486 - v * 2 - q * 6, 806 + 0.42 * v * v, vieleck("M-10,0L-3,-9L9,-4L6,8Z", "url(#p36h)", 5), ` rotate(${v * 13})`); } setze(this.hinten, st);
    if (f >= R + 1 && f < R + 16) t += strahlen(C.kopf[0], C.kopf[1], 60, 96, 7, weg(f, R + 1, 6), 5, Math.PI * 1.15, Math.PI * 1.85); if (f >= AUF + 24 && f < AUF + 60) t += schweiss(C.kopf, 15.5 * g, f, 0.7); setze(this.staub, t);
  }
};

/* ---- 397 Wetterhahn und Kompass ------------------------------------------------------------------ */
const p36hahn = {
  n: 270,
  baue(svg) {
    svg.innerHTML = blatt0("p36i", "<g></g>"); const w = svg.lastElementChild;
    this.himmel = neu(w, "");
    let zi = ""; for (let r = 0; r < 5; r++) for (let i = -1; i < 26; i++) { const y = 790 + r * 62, x = i * 80 + (r % 2) * 40; zi += `M${x},${y}v34q40,34 80,0v-34`; }
    neu(w, vieleck("M-20,770H1940V1100H-20Z", WEISS, 6) + `<clipPath id="p36id"><rect x="-20" y="788" width="1980" height="320"/></clipPath><g clip-path="url(#p36id)">${strich(zi, 4)}</g>` + vieleck("M-20,744H1940V790H-20Z", "url(#p36i)", 6) + strich(Array.from({ length: 16 }, (_, i) => `M${60 + i * 124},744q10,23 0,46`).join(""), 4) + vieleck("M1290,744V560H1630V744Z", WEISS, 6) + vieleck("M1264,560V528H1656V560Z", "url(#p36i)", 6) + strich("M1290,620H1630M1290,684H1630M1400,560V620M1520,560V620M1340,620V684M1460,620V684M1580,620V684M1400,684V744M1520,684V744", 4));
    this.hahn = neu(w, ""); this.komp = neu(w, ""); this.fig = neu(w, "");
  },
  zeige(f) {
    // Böen: [ab, Richtung in Vierteldrehungen, Stärke]; der Hahn jagt jeder nach
    const BOE = [[14, 1, 0], [44, -1, 1], [70, 1, 2], [92, -1, 3], [110, 1, 4], [126, -1, 5], [140, 1, 6]], WILD = 154, STILL = 196; let w = -Math.PI, l = -1; for (const [ab, m] of BOE) if (f >= ab) { const u = f - ab, vor = l > 0 ? 0 : Math.PI, ziel = m > 0 ? 0 : Math.PI; const e = 1 - Math.exp(-u / 6) * Math.cos(u * 0.42); w = vor + (ziel - vor) * e; l = m; }
    if (f >= WILD) { const u = Math.min(f, STILL) - WILD, t = STILL - WILD; w = 0 + 9 * PI2 / 2 * (u / t) * (2 - u / t) * 1.0 + 0.5 * Math.PI * 0 ; } const cw = Math.cos(w), tau = f > STILL ? 5 * Math.sin((f - STILL) * 0.2) * Math.exp(-(f - STILL) / 26) : 0, knick = 12 * sanft(f, WILD + 20, 26);
    // Wolken und Windstriche laufen mit der Bö
    let b = ""; const bo = BOE.filter(q => f >= q[0]).at(-1); if (bo && f < WILD + 34) { const u = (f - bo[0]) / 26, m = bo[1]; for (let i = 0; i < 7; i++) { const v = ((f - bo[0]) * 0.034 + i / 7) % 1, x = m > 0 ? mische(-300, 1500, v) : mische(1500, -300, v), y = 90 + i * 84, g = 150 + 60 * zufall(i); if (u < 1.15 || f > 110) b += `M${r1(x)},${y}h${r1(g * m)}q${50 * m},0 ${50 * m},-26q0,-22 ${-24 * m},-20q${-18 * m},4 ${-12 * m},20`; } }
    setze(this.himmel, wolke(1010 + 30 * Math.sin(f * 0.03), 170, 280) + wolke(1760 + 20 * Math.sin(f * 0.03 + 1), 200, 240) + strich(b, 5));
    // Hahn aus Blech auf seiner Stange
    const flug = Math.abs(Math.sin(w)), sx = Math.abs(cw) < 0.1 ? 0.1 * (cw < 0 ? -1 : 1) : cw, hahn = vieleck("M-40,40Q-120,40 -150,-30Q-190,-40 -236,-150Q-190,-130 -180,-170Q-130,-150 -128,-190Q-80,-150 -70,-60Q-10,-70 20,-130Q30,-190 66,-206Q60,-236 80,-236Q84,-256 100,-244Q116,-262 126,-238Q144,-240 138,-212Q152,-196 150,-184L186,-170L150,-160Q150,-140 138,-120L146,-86Q134,-74 124,-92Q120,-20 60,24Q30,42 -40,40Z", INK, 7) + strich("M-150,-30Q-140,-90 -180,-120M-120,-20Q-110,-90 -128,-150M-60,-20Q-20,16 40,-22Q-10,-8 -20,-40M-50,-2Q-20,28 30,8", 5, WEISS) + kreis(118, -186, 11, WEISS, 5) + kreis(120, -186, f > WILD ? 2.5 : 4.5, INK, 1) + (f > STILL ? strich("M109,-195l18,18m0,-18l-18,18", 5) : "");
    let h = strich("M420,744V330", 15) + vieleck("M372,744L400,700H440L468,744Z", "url(#p36i)", 5) + strich("M250,470H590", 8) + [[232, -1], [608, 1]].map(([x, m]) => vieleck(`M${x},${470 - 24}l${22 * m},24l${-22 * m},24Z`, INK, 3)).join("") + kreis(420, 470, 15, WEISS, 6) + am(420, 336, `<g transform="rotate(${r1(knick + tau)})"><g transform="scale(${r1(sx * 1000) / 1000} 1)">${strich("M-190,40H190", 9) + vieleck("M190,16L236,40L190,64Z", WEISS, 6)}${hahn}</g></g>`) + kreis(420, 378, 11, WEISS, 5);
    if (f > WILD && f < STILL) h += `<path d="M${r1(420 - 270)},420A270,54 0 0 0 690,420" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="70 34" stroke-dashoffset="${r1(-f * 22)}"/><path d="M200,170A220,44 0 0 1 640,170" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="60 34" stroke-dashoffset="${r1(-f * 22)}"/>`;
    if (f > STILL) for (let i = 0; i < 3; i++) { const a = f * 0.09 + i * PI2 / 3, x = 470 + 84 * Math.cos(a), y = 96 + 20 * Math.sin(a); h += vieleck(`M${r1(x)},${r1(y - 17)}l5,12l12,5l-12,5l-5,12l-5,-12l-12,-5l12,-5Z`, WEISS, 4); }
    const fe = [[118, -1], [148, 1], [166, -1], [174, 1]]; fe.forEach(([ab, m], i) => { const u = (f - ab) / 60; if (u > 0 && u < 1) h += am(420 + m * (120 + 170 * u) + 40 * Math.sin(u * 9 + i), 300 + 430 * u, vieleck("M0,-34Q20,-10 0,34Q-20,-10 0,-34Z", WEISS, 4) + strich("M0,-30V44", 3.4), ` rotate(${r1(60 * Math.sin(u * 9 + i))})`); }); setze(this.hahn, h);
    // Kompass steht auf dem Schornstein; die Nadel zittert nicht
    const C = [1460, 350], R = 168; setze(this.komp, vieleck("M1380,528L1410,494H1510L1540,528Z", WEISS, 6) + kreis(...C, R, WEISS, 8) + kreis(...C, R - 26, WEISS, 3.5) + Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12; return strich(`M${r1(C[0] + (R - (i % 6 ? 42 : 58)) * Math.cos(a))},${r1(C[1] + (R - (i % 6 ? 42 : 58)) * Math.sin(a))}L${r1(C[0] + (R - 32) * Math.cos(a))},${r1(C[1] + (R - 32) * Math.sin(a))}`, i % 6 ? 4 : 8); }).join("") + am(...C, vieleck("M-22,0L0,-104L22,0Z", GRUEN, 5.4) + vieleck("M-22,0L0,104L22,0Z", WEISS, 5.4) + kreis(0, 0, 10, INK, 1), " rotate(24)"));
    // Wer dazwischen sitzt, sieht erst dem Hahn nach und dann zur Nadel
    // Sitzt auf einer Kiste am First, dreht sich vom Hahn weg zur Nadel
    const g = 2.9, X = 930, F = 744, S = F - 50, hahn_ = f > 14 && f < WILD ? -6 * cw : 0, wirr = f >= WILD && f < STILL ? 11 * Math.sin((f - WILD) * 0.42) : 0;
    const links = { blick: 285, beine: [{ fuss: [X - 46, F - 6] }, { fuss: [X - 54, F] }], arme: [{ winkel: [34, 30] }, { winkel: [38, 26] }] }, vorn = { blick: 360, beine: [{ fuss: [X - 24, F + 4] }, { fuss: [X + 24, F + 4] }], arme: [{ winkel: [10, 12] }, { winkel: [10, 12] }] }, rechts = { blick: 435, beine: [{ fuss: [X + 54, F] }, { fuss: [X + 46, F - 6] }], arme: [{ winkel: [38, 26] }, { winkel: [34, 30] }] };
    const sitzt = folge(f, [[0, 1, { ...links, mund: "ruhig", seh: [0.4, -0.5] }], [12, 12, { ...links, ...GROSS, mund: "klein", seh: [0.6, -0.6] }], [WILD, 10, { ...links, ...STAUNT, seh: [0.6, -0.6] }], [STILL + 4, 12, { ...vorn, brauen: "sorge", mund: "schief", seh: [0, 0] }], [STILL + 18, 13, { ...rechts, ...GROSS, mund: "klein", seh: [0.6, -0.6] }], [STILL + 34, 11, { ...rechts, arme: [rechts.arme[0], { winkel: [122, 8], hand: "zeigen" }], ...FROH, seh: [0, 0] }]]);
    setze(this.fig, rechteck(X - 44, S + 6, 88, F - S - 6, WEISS, 5) + strich(`M${X - 44},${S + 27}h88`, 3.5) + M.zeichne({ x: X, y: F, g, wer: "schieber", sitz: [X, S], lid: M.lid(f, 2), ...sitzt, kopf: { neig: -8 + hahn_ + wirr + (f > STILL + 30 ? 4 * Math.sin(f * 0.2) : 0) } }));
  }
};

/* ---- 433 Wanderung im Nebel ------------------------------------------------------------------------ */
const p36nebel = {
  n: 285,
  baue(svg) {
    weisserHut("beanie"); svg.innerHTML = blatt0("p36k", "<g></g>"); const w = svg.lastElementChild; this.w = w; this.welt = neu(w, "");
    // Trittsteine über einem Grund, den man nicht sieht: Abstand 300, leicht steigend
    this.S = Array.from({ length: 9 }, (_, i) => [330 + i * 300, 800 - i * 34 + (i % 2 ? 14 : -10)]);
    const g = this.S.map(([x, y], i) => vieleck(`M${x - 108},${y}L${x - 80},${y - 22}H${x + 84}L${x + 110},${y}L${x + 78},${y + 60}L${x + 50},${y + 1100}H${x - 44}L${x - 70},${y + 66}Z`, WEISS, 6) + strich(`M${x - 108},${y}L${x - 40},${y + 12}H${x + 50}L${x + 110},${y}M${x - 30},${y + 40}L${x - 10},${y + 130}M${x + 34},${y + 60}L${x + 22},${y + 180}`, 4)).join("");
    const berg = "M-400,900L100,520L300,640L700,360L1000,600L1400,300L1800,560L2300,240L2800,600L3400,900V2200H-400Z", hx = 330 + 8 * 300 + 60, hy = 800 - 8 * 34;
    neu(this.welt, vieleck(berg, WEISS, 4) + strich("M700,360L720,470L680,560M1400,300L1380,420L1430,520M2300,240L2280,360L2330,470", 3.6) + vieleck(`M${hx - 60},${hy - 6}H${hx + 700}V${hy + 1500}H${hx - 20}L${hx - 60},${hy + 200}Z`, WEISS, 6) + am(hx + 250, hy - 6, vieleck("M-150,0V-170H150V0Z", WEISS, 6) + vieleck("M-190,-160L0,-300L190,-160Z", "url(#p36k)", 6) + vieleck("M-40,0V-110H40V0Z", "url(#p36k)", 5) + rechteck(74, -120, 50, 50, PAPIER, 5) + vieleck("M80,-240V-310H120V-212Z", WEISS, 5)));
    this.stein = neu(this.welt, g); this.neu_ = neu(this.welt, ""); this.fig = neu(this.welt, ""); this.nebel = neu(w, "");
  },
  zeige(f) {
    // Vier Schritte: tasten, treten, der nächste Stein tritt hervor
    // Echte Sprünge von Stein zu Stein: tasten, in die Knie, fliegen, landen
    const T = [44, 88, 132, 176], D = 24, g = 3.5, START = 1; let pos = START; for (let q = 0; q < T.length; q++) if (f >= T[q]) pos = START + q + M.weich(Math.min(Math.max(((f - T[q]) / D - 0.3) / 0.46, 0), 1));
    const END = T[3] + D + 6, plan = []; T.forEach((t, q) => { const S = this.S[START + q + 1]; plan.push([t - 26, 9, { ...M.beuge(1, 0.5), ...GROSS, mund: "klein", seh: [0.4, 0.9], arme: [{ winkel: [-24, 20] }, { winkel: [62, 10], hand: "offen" }] }], [t - 9, 8, { kopf: { neig: 0 }, kruemme: 0, lehne: 0, huefte: [0, 0], arme: [{}, {}], brauen: "tief", augen: "punkt", mund: "gepresst" }], [t, "spring", S[0], { n: D, hoch: 15, y: S[1] - 4 }], [t + D, 6, { mund: "laecheln", brauen: "keine" }]); }); plan.push([END, 10, { blick: 45, ...FROH }]);
    let H = spiel(f, { x: this.S[START][0], y: this.S[START][1] - 4, g, blick: 90, wer: "beanie", saat: 1, mund: "klein", seh: [0.4, 0.8] }, plan); if (f > END + 10) H = { ...H, ...M.misch({ arme: [{}, {}] }, M.freude(f, { blick: 45 }), weg(f, END + 10, 10)) };
    const a = Math.min(Math.floor(pos), 7), v = pos - a, x = mische(this.S[a][0], this.S[a + 1][0], v), y = mische(this.S[a][1], this.S[a + 1][1], v) - 8, auf = sanft(f, END, 44);
    // Die Kamera geht mit und öffnet sich am Schluss
    const kam = sanft(f, 0, 1) * 0 + x, s = mische(1.12, 0.56, auf), cx = mische(kam + 170, 1720, auf), cyy = mische(y - 130, 620, auf); this.welt.setAttribute("transform", `translate(${r1(960 - cx * s)} ${r1(mische(600, 620, auf) - cyy * s)}) scale(${r1(s * 1000) / 1000})`);
    setze(this.fig, M.zeichne(H)); 
    // Der nächste Schritt ist grün, sobald er sichtbar wird
    const naechst = Math.floor(pos + 0.02) + 1 + (v > 0.5 ? 0 : 0), [sx, sy] = this.S[Math.min(naechst, 8)], frisch = v > 0.02 ? 0 : 1; setze(this.neu_, v <= 0.02 || v > 0.6 ? (() => { const q = v > 0.6 ? Math.min(naechst + 1, 8) : Math.min(naechst, 8), [ax, ay] = this.S[q]; return vieleck(`M${ax - 108},${ay}L${ax - 80},${ay - 22}H${ax + 84}L${ax + 110},${ay}L${ax + 50},${ay + 12}H${ax - 40}Z`, GRUEN, 6); })() : vieleck(`M${sx - 108},${sy}L${sx - 80},${sy - 22}H${sx + 84}L${sx + 110},${sy}L${sx + 50},${sy + 12}H${sx - 40}Z`, GRUEN, 6));
    // Nebel: eine helle Fläche mit einem Loch um die Person, Rand aus Schwaden
    const zeigt = 1, mx = 960 - 60, my = 520, rx = mische(430, 2100, auf), ry = mische(400, 1700, auf), st = 40, rand = k => { const ps = []; for (let q = 0; q < st; q++) { const w = q / st * PI2, e = 1 + 0.055 * Math.sin(w * 5 + f * 0.05 + k) + 0.04 * Math.sin(w * 9 - f * 0.07 + k * 2); ps.push([mx + (rx + k * 46) * e * Math.cos(w) + 60, my + (ry + k * 40) * e * Math.sin(w)]); } return ps; }, weich = ps => { let d = ""; for (let q = 0; q < ps.length; q++) { const a = ps[q], b = ps[(q + 1) % ps.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += q ? `Q${ecken([a])} ${ecken([m])}` : `M${ecken([m])}`; } const a = ps[0], b = ps[1]; return d + `Q${ecken([a])} ${ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]])}Z`; };
    if (auf >= 1) { setze(this.nebel, ""); return; } const voll = "M-40,-40H1960V1120H-40Z"; let t = `<path fill-rule="evenodd" d="${voll}${weich(rand(0))}" fill="${WEISS}"/><path fill-rule="evenodd" d="${voll}${weich(rand(1))}" fill="url(#p36kl)"/><path fill-rule="evenodd" d="${voll}${weich(rand(2.4))}" fill="url(#p36k)"/>`;
    let sw = ""; for (let q = 0; q < 22; q++) { const y0 = 40 + q * 48, l = 200 + 220 * zufall(q), x0 = ((2300 * zufall(q + 30) + f * (1 + 1.6 * zufall(q + 60)) + 4000) % 2400) - 300, dx = Math.abs(x0 + l / 2 - mx - 60) / (rx + 130), dy = Math.abs(y0 - my) / (ry + 60); if (dx * dx + dy * dy < 1.25) continue; sw += `M${r1(x0)},${y0}q${r1(l / 4)},-22 ${r1(l / 2)},0t${r1(l / 2)},0`; } setze(this.nebel, t + strich(sw, 5) + strich(weich(rand(0)), 4));
  }
};

/* ---- 768 Nachgetragen, überall ------------------------------------------------------------------
   Drei Bäume, an jedem dieselbe Karte. Eine Person zeichnet die Schlucht ein, und im selben Augenblick steht sie auf allen Karten. */
const KARTENTEXTE = { datum: "12. MAI" };
const zickzack = [[0.52, 0.03], [0.56, 0.17], [0.51, 0.3], [0.57, 0.43], [0.52, 0.56], [0.58, 0.7], [0.53, 0.83], [0.56, 0.97]];
const p36alle = {
  n: 176,
  baue(svg) {
    svg.innerHTML = blatt0("p36k", "<g></g>"); const w = svg.lastElementChild; this.X = [430, 1010, 1590]; this.B = 310; this.H = 204; this.Y = 556;
    w.innerHTML = NATUR.wolke(700, 170, 190, { form: 1 }) + NATUR.wolke(1310, 130, 160, { form: 2 }) + boden(60, 1860, 800) + this.X.map((x, i) => laubbaum(x, 800, 262 - 14 * (i % 2), 230)).join("") + this.X.map(x => this.karte(x)).join("");
    this.neu = neu(w, ""); this.leute = neu(w, "");
  },
  ort(x, u, v) { return [x - this.B / 2 + u * this.B, this.Y - this.H / 2 + v * this.H + 5 * Math.abs(((u * 4) % 2) - 1)]; },
  karte(x) {
    const P = (u, v) => this.ort(x, u, v), l = [0, 0.25, 0.5, 0.75, 1]; let d = ""; for (let u = 0.07; u < 0.9; u += 0.08) d += linie(P(u, 0.62 - 0.1 * Math.sin(u * 5)), P(u + 0.045, 0.62 - 0.1 * Math.sin((u + 0.045) * 5)));
    const huegel = (u, v, a, b) => { const c = P(u, v); return [1, 0.55].map(m => `<ellipse cx="${r1(c[0])}" cy="${r1(c[1])}" rx="${r1(a * m)}" ry="${r1(b * m)}" fill="none" stroke="${INK}" stroke-width="3.5"/>`).join(""); }, z = P(0.93, 0.6);
    return `<polygon points="${ecken(l.map(u => P(u, 0)).concat([...l].reverse().map(u => P(u, 1))))}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich([0.25, 0.5, 0.75].map(u => linie(P(u, 0), P(u, 1))).join(""), 3.5) + huegel(0.24, 0.27, 36, 21) + huegel(0.79, 0.27, 32, 19) + strich(d, 5) + strich(`M${r1(z[0] - 7)},${r1(z[1] - 7)}l14,14m0,-14l-14,14`, 5) + `<circle cx="${x}" cy="${r1(P(0.5, 0)[1] + 11)}" r="6"/>`;
  },
  zeige(f) {
    const AB = 32, u = anteil(f, AB, 58), n = zickzack.length - 1, teil = (x, off, a) => { const p = [], m = a * n, q = Math.floor(m); for (let i = 0; i <= Math.min(q, n); i++) p.push(this.ort(x, zickzack[i][0] + off, zickzack[i][1])); if (q < n) p.push(this.ort(x, mische(zickzack[q][0], zickzack[q + 1][0], m - q) + off, mische(zickzack[q][1], zickzack[q + 1][1], m - q))); return p; };
    let s = "", stift = null; const a = Math.min(u / 0.4, 1), b = Math.max((u - 0.6) / 0.4, 0), um = M.weich((u - 0.4) / 0.2);
    if (u > 0) this.X.forEach((x, i) => { for (const l of [teil(x, -0.05, a), b > 0 ? teil(x, 0.06, b) : null]) if (l && l.length > 1) { s += i ? strich(linie(...l), 9) : strich(linie(...l), 15) + strich(linie(...l), 8, GRUEN); if (!i) stift = l.at(-1); } });
    if (u > 0.4 && u < 0.6) { const p = this.ort(this.X[0], zickzack[n][0] - 0.05, zickzack[n][1]), q = this.ort(this.X[0], zickzack[0][0] + 0.06, zickzack[0][1]); stift = [mische(p[0], q[0], um) + 14 * Math.sin(Math.PI * um), mische(p[1], q[1], um)]; }
    // zuletzt bekommt jede Karte ihr Datum in die Ecke
    this.X.forEach((x, i) => { const d = haus(anteil(f, 104 + i * 3, 9)); if (d > 0) { const q = this.ort(x, 0.76, 0.87); s += am(q[0], q[1], rechteck(-66, -19, 132, 38, WEISS, 5) + `<text x="0" y="10" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="28">${KARTENTEXTE.datum}</text>`, ` scale(${r1(d * 100) / 100})`); } });
    setze(this.neu, s);
    const g = 4, Y = 812, start = this.ort(this.X[0], 0.47, 0.03), mal = weg(f, 14, 16) * (1 - weg(f, 90, 12)), ziel = stift || start, spitze = [ziel[0], ziel[1]], halt = [spitze[0] - 44, spitze[1] + 40];
    let A = { x: 236, y: Y, g, blick: 90, wer: "locken", lid: M.lid(f, 1), seh: [0.6, 0], kopf: { neig: mal > 0.5 ? 2 : -3 }, mund: f > 96 ? "froh" : "ruhig", lehne: 5 * mal, arme: [{ winkel: [8, 14] }, { von: { winkel: [10, 40], hand: "faust" }, nach: { zu: halt, hand: "faust", lage: "vorn" }, t: mal, hand: "faust" }] };
    const st = M.stelle(A), h = st.haende[1], w = mal > 0.5 ? 0 : 1 - mal; const pinsel = `<g transform="translate(${r1(h[0])} ${r1(h[1])}) rotate(${r1(mische(42, 0, mal))})">${vieleck("M-18,8L30,-38L42,-28L-8,18Z", WEISS, 5)}${vieleck("M30,-38L46,-42L42,-28Z", INK, 3.5)}</g>`;
    A = M.zeichne({ ...A, ding: pinsel });
    const andere = [1, 2].map(i => { const q = 46 + i * 7; return M.zeichne({ x: this.X[i] + 226, y: Y, g, blick: 270, wer: i === 1 ? "dutt" : "brille", lid: M.lid(f, 3 + i * 4), ...folge(f, [[0, 1, { seh: [0.5, 0.2], mund: "ruhig", kopf: { neig: 4 }, lehne: 2, arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }] }], [q, 9, { ...STAUNT, seh: [0.7, 0], kopf: { neig: -3 }, lehne: -5, arme: [{ winkel: [8, 14] }, { winkel: [38, 64], hand: "offen" }] }], [116 + i * 4, 12, { ...FROH, kopf: { neig: 0 }, lehne: 0, arme: [{ winkel: [8, 14] }, { winkel: [66, 78], hand: "daumen" }] }]]) }); });
    setze(this.leute, A + andere.join(""));
  }
};

/* ---- 769 Eine Karte, drei Ziele ------------------------------------------------------------------
   Drei Leute stehen mit derselben Karte beisammen, gehen in drei Richtungen, und alle drei kommen an. */
const p36ziele = {
  n: 236,
  baue(svg) {
    svg.innerHTML = blatt0("p36z", "<g></g>"); const w = svg.lastElementChild;
    this.pfad = bahn([[960, 846], [1010, 800], [1130, 735], [1090, 668], [900, 612], [850, 556], [935, 508], [1030, 462], [1010, 420], [960, 392]]);
    const spur = []; for (let d = 60; d < this.pfad.L; d += 26) spur.push(this.pfad.pt(d));
    const breite = y => mische(16, 52, (y - 390) / 460), rand = s => spur.map(p => [p[0] + s * breite(p[1]), p[1]]);
    w.innerHTML = NATUR.wolke(420, 190, 230, { form: 0 }) + NATUR.wolke(1480, 160, 200, { form: 1 }) + vieleck("M390,860Q560,840 690,640T900,396Q960,360 1022,396T1240,640T1540,860Z", WEISS, 5) + `<polygon points="${ecken(rand(-1).concat(rand(1).reverse()))}" fill="${PAPIER}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` + strich("M640,770q24,-14 48,0M1290,740q24,-14 48,0M760,700q18,-12 36,0M1180,600q16,-10 32,0", 3.5) + boden(60, 1860, 846, 120)
      // Ziele links und rechts: Hütte und Bank unter dem Baum
      + rechteck(120, 640, 200, 206, WEISS, 5) + vieleck("M92,640L220,540L348,640Z", "url(#p36z)", 5) + rechteck(236, 720, 62, 126, INK, 5) + rechteck(144, 700, 62, 56, PAPIER, 5) + laubbaum(1746, 846, 470, 170) + rechteck(1590, 770, 130, 16, WEISS, 5) + rechteck(1604, 786, 14, 60, WEISS, 5) + rechteck(1692, 786, 14, 60, WEISS, 5) + rechteck(1590, 716, 130, 26, WEISS, 5) + strich("M1610,742V770M1700,742V770", 5);
    this.fahne = neu(w, ""); this.leute = neu(w, "");
  },
  zeige(f) {
    const g = 3.7, Y = 862, AB = 40, karte = (h, m = 1, w = 0) => am(h[0], h[1], vieleck("M-46,-34L-16,-42L16,-34L48,-42V24L16,32L-16,24L-46,32Z", WEISS, 5 / m) + strich("M-16,-42V24M16,-34V32", 3.5 / m) + strich("M-36,8q14,-22 28,-6M22,-6L36,-14", 3.5 / m), ` rotate(${r1(w)}) scale(${r1(m * 100) / 100})`);
    const an = [196, 176, 186], jubel = i => weg(f, an[i], 12), traegt = i => [{ winkel: [30, 62], hand: "faust" }, { winkel: [12, 20] }], hoch = 6 * Math.sin((f - 180) * 0.3);
    const seite = (i, von, bis, wer, blick0) => { const links = bis < von, th = links ? 270 : 90, G = M.gang(f, { von: [von, Y], bis: [bis, Y], ab: AB + 12, g, takt: 9.2, schritt: 18 }), dreh = weg(f, AB - 8, 20), j = jubel(i);
      let p = f < AB + 12 ? { x: von, y: Y, lehne: 0 } : f < AB + 12 + G.dauer ? G : { x: bis, y: Y, lehne: 0 };
      p = { ...p, g, wer, lid: M.lid(f, i * 4 + 2), kopf: { neig: f < AB ? 9 : 0 }, mund: j > 0.5 ? "lachen" : "ruhig", augen: j > 0.5 ? "froh" : "punkt", arme: (l => links ? l : [l[1], l[0]])([{ von: traegt()[0], nach: { winkel: [142 + hoch, 12], hand: "faust" }, t: j }, (p.arme || [])[links ? 1 : 0] || { winkel: [10, 16] }]) };
      p = f < AB + 12 ? M.wendet(p, blick0, th, dreh) : { ...p, blick: th }; const s = M.stelle(p); return M.zeichne({ ...p, ding: karte(s.haende[links ? 0 : 1], 0.8, j > 0 ? -8 * j : 0) }); };
    // die mittlere Person steigt den Weg hinauf und wird dabei kleiner
    const mass = d => mische(1, 0.42, d / this.pfad.L), Z = bahngang(f, { pt: this.pfad.pt, L: this.pfad.L, ab: AB + 10, g, takt: 6.6, schritt: 20, mass }), j = jubel(1), oben = f >= AB + 10 + Z.dauer, m = f < AB + 10 ? 1 : oben ? 0.42 : mass(Z.weg);
    let q = f < AB + 10 ? { x: 960, y: 846, g, kopf: { neig: 6 }, arme: [{ winkel: [26, 70], hand: "faust" }, { winkel: [26, 70], hand: "faust" }] } : oben ? { x: this.pfad.pt(this.pfad.L)[0], y: this.pfad.pt(this.pfad.L)[1], g: g * 0.42, arme: [{ von: { winkel: [10, 16] }, nach: { winkel: [150 + hoch, 10], hand: "faust" }, t: j }, { winkel: [10, 16] }] } : { ...Z };
    q = { ...q, wer: "brille", strich: Math.max(5 * m, 3.4), lid: M.lid(f, 9), mund: j > 0.5 ? "lachen" : "ruhig", augen: j > 0.5 ? "froh" : "punkt" };
    if (f < AB + 10) q = M.wendet(q, 0, 180, weg(f, AB - 4, 14)); else if (oben) q = M.wendet(q, (this.b0 = 180), 360, weg(f, AB + 10 + Z.dauer, 12));
    const sq = M.stelle(q), vornKarte = f < AB + 2; let mitte = M.zeichne({ ...q, ...(vornKarte ? { ding: "" } : {}) }); if (vornKarte) mitte += karte([(sq.haende[0][0] + sq.haende[1][0]) / 2, sq.haende[0][1]], 0.8 * (1 - weg(f, AB - 6, 6)) || 0.01); else if (j > 0) mitte += karte(sq.haende[0], 0.34 * j);
    const we = 8 * Math.sin(f * 0.2); setze(this.fahne, strich("M1012,404V250", 8) + `<path d="M1012,252q34,${r1(-14 + we)} 62,0t52,${r1(we * 0.6)}v52q-28,${r1(12 - we)} -56,0t-58,0Z" fill="${GRUEN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`);
    setze(this.leute, mitte + seite(0, 770, 400, "locken", 90) + seite(2, 1150, 1520, "dutt", 270));
  }
};

/* ---- Fassungen für einzelne Folgen, mit den Hilfen aus Paket 48 in einem eigenen Block ---- */
const fassungen = (() => {
const linie = (w = 4) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const rechteck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${linie(w)}${mehr}/>`;
const hell = (d, w = 3.5, mehr = "") => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;   // Linie auf einer schwarzen Fläche
const am = (x, y, innen, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr}">${innen}</g>`;
const wort = (t, x, y, g = 32, farbe = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" fill="${farbe}"${mehr}>${t}</text>`;
function setze(g, svg) { if (g.bild !== svg) { g.bild = svg; g.innerHTML = svg; } }
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const weichU = u => MENSCH.weich(u);
const feder = (f, ab, takt = 0.7, zaeh = 7) => f < ab ? 0 : Math.exp(-(f - ab) / zaeh) * Math.sin((f - ab) * takt);
const mitte = (a, b, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u)];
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
const steh = MENSCH.stand;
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
const mal = (p, halte) => MENSCH.zeichne(halte ? { ...p, ...halte(MENSCH.stelle(p)) } : p);
function steige(f, { ab, takt = 12, orte, g = 3, blick = 90, hub = 5 }) {
  const n = orte.length, l = [...orte, orte[n - 1]], N = n, t = Math.min(Math.max((f - ab) / takt, 0), N), k = Math.min(Math.floor(t), N - 1), u = t - k, fr = Math.sin(blick * Math.PI / 180) < 0 ? -1 : 1, o = i => l[Math.min(Math.max(i, 0), n)], nah = fr > 0 ? 0 : 1;
  const beine = [0, 1].map(i => { const mein = (k + 1) % 2 === i, ruht = mein ? o(k - 1) : o(k), v = mein ? weichU((u - .08) / .8) : 0, z = o(k + 1), hoch = Math.max(ruht[1] - z[1], 0), bogen = hub * g * Math.sin(Math.PI * v) + hoch * .25 * Math.sin(Math.PI * v); return { fuss: [mische(ruht[0], z[0], hoch ? v * v * .6 + v * .4 : v), mische(ruht[1], z[1], hoch ? Math.sin(v * Math.PI / 2) : v) - bogen - (i === nah ? 0 : 3 * g)], winkel: mein ? 24 * Math.sin(Math.PI * Math.min(v * 1.5, 1)) * (v < .67 ? 1 : 0) - 8 * Math.sin(Math.PI * Math.max(v - .67, 0) / .33) : 0 }; });
  const m = i => i < 1 ? o(0)[0] : (o(i - 1)[0] + o(i)[0]) / 2, y = mische(o(k - 1)[1], o(k)[1], weichU(u * 1.25)), sch = Math.cos(Math.PI * t) * 18 * Math.min(t, 1, N - t);
  return { x: mische(m(k), m(k + 1), weichU(u)), y, blick, beine, huefte: [0, 0], lehne: 7 * Math.min(1, t, N - t), arme: [{ winkel: [sch, 20] }, { winkel: [-sch, 20] }], dauer: N * takt, unterwegs: t > 0 && t < N };
}

/* ---- 931 Fahne auf dem kleinen Hügel (Anfang und Mitte von 393) ---------------
   Mit großer Geste steckt sie die Fahne in einen Hügel, der bis zum Knie reicht. nichts: Die Fahne weht zur Seite, dahinter ist nichts.
   berg: Die Wolke zieht weg, dahinter steht der eigentliche Berg. Sie sieht hinauf und holt das Seil aus dem Rucksack. */
const p36huegel = {
  varianten: { nichts: "dahinter ist nichts", berg: "dahinter steht der Berg" }, n: 256, TEXTE: { fahne: "ZUKUNFT" }, G: 3.4, B: 800, HX: 1060, OBEN: 716, STECKT: 78,
  baue(svg, variante) {
    this.berg = variante === "berg"; svg.innerHTML = grund("p36z", `<g></g><g></g><g></g><g></g><g></g>`); [this.hinten, this.wolken, this.huegel, this.fahne, this.leute] = svg.querySelectorAll("svg > g");
    const { HX, B, OBEN } = this; let h = NATUR.platte(200, 1800, B, { tiefe: 70, dicke: 22 }) + `<path d="M${HX - 190},${B + 6}Q${HX - 120},${OBEN} ${HX},${OBEN}T${HX + 190},${B + 6}Z" fill="${WEISS}"${linie(5)}/>` + strich(`M${HX - 96},${B - 26}l8,-14M${HX - 84},${B - 24}l2,-16M${HX + 96},${B - 34}l8,-14M${HX + 108},${B - 32}l2,-16M${HX - 40},${OBEN + 40}l6,-12M${HX - 30},${OBEN + 41}l2,-13`, 3.5); setze(this.huegel, h);
    if (this.berg) { const f = `M350,770L520,470L590,500L800,190L860,230L1010,-130L1090,-60L1150,-100L1330,250L1400,220L1530,500L1590,480L1710,770Z`; setze(this.hinten, `<path d="${f}" fill="${WEISS}"${linie(7)}/><path d="M930,60L1010,-130L1090,-60L1150,-100L1240,75L1180,40L1120,110L1060,50L990,120Z" fill="url(#p36z)"${linie(5)}/>` + strich("M800,190L830,320L780,430L820,560M1330,250L1300,390L1370,520M520,470L540,600M1530,500L1510,620M1050,160L1090,300L1040,420L1080,560", 5)); }
    const { G } = this; this.A = person({ wer: "bob", g: G, x: 520, y: B + 24, blick: 90, saat: 2, wege: [{ ab: 0, geh: HX - 25 * G, takt: 10, schritt: 19 }, ...(this.berg ? [{ ab: 128, dreh: 135, n: 14 }] : [{ ab: 170, dreh: 45, n: 14 }])] });
  },
  zeige(f) {
    const { G, B, HX, OBEN, STECKT, TEXTE, berg } = this, hol = weich(f, 48, 18), stoss = f < STECKT - 7 ? 0 : anteil(f, STECKT - 7, 7) ** 2, los = weich(f, STECKT + 5, 13); let p = this.A(f);
    // Stange: beim Gehen geschultert, dann hoch über den Kopf und mit beiden Händen in den Hügel
    const fuss0 = [p.x + 15 * G, p.y - 22 * G], fuss1 = [Math.min(HX - 4, p.x + 23 * G), OBEN - 62], fuss2 = [HX, OBEN + 14], w0 = -10, w = mische(w0, 0, hol) + (f >= STECKT ? 5 * feder(f, STECKT, .95, 8) : 0), fu = mitte(mitte(fuss0, fuss1, hol), fuss2, stoss), a = w * Math.PI / 180, an = d => [fu[0] + d * Math.sin(a), fu[1] - d * Math.cos(a)], G1 = mische(24 * G, 98, hol), G2 = 142;
    const griff = { zu: an(G1), hand: "faust", lage: "vorn" }, zwei = { zu: an(G2), hand: "faust", lage: "vorn" }, frei = p.arme;
    p = { ...p, lehne: (p.lehne || 0) - 8 * hol * (1 - stoss) + 12 * stoss * (1 - los), mund: f > STECKT - 10 && f < STECKT + 4 ? "gepresst" : f > STECKT ? "froh" : "laecheln", brauen: f > STECKT - 12 && f < STECKT + 4 ? "tief" : "keine",
      arme: los > 0 ? MENSCH.misch({ arme: [griff, zwei] }, { arme: [{ winkel: [-4, 16] }, { winkel: [-4, 16] }] }, los).arme : [griff, MENSCH.misch({ arme: [{}, frei[1]] }, { arme: [{}, zwei] }, hol).arme[1]] };
    let vorn = "", hintenAm = "";
    // Rucksack am Rücken
    if (!berg) {
      const stolz = weich(f, STECKT + 16, 14) * (1 - weich(f, 168, 12)), fragt = weich(f, 196, 14);
      p = { ...p, ...(stolz > 0 ? { arme: MENSCH.misch(p, { ...p, arme: [{ winkel: [128, 12], hand: "offen" }, { winkel: [-30, 100], hand: "faust" }] }, stolz).arme } : {}), seh: f > 168 ? [.9, -.1] : [.3, 0] };
      if (f > 174) p = { ...p, mund: f > 196 ? "schief" : "klein", brauen: "hoch", augen: "punkt", kopf: { neig: 5 * fragt }, arme: MENSCH.misch({ arme: [{ winkel: [-4, 16] }, { winkel: [-4, 16] }] }, { arme: [{ winkel: [26, 86], hand: "offen" }, { winkel: [26, 86], hand: "offen" }] }, fragt).arme };
    } else {
      const auf = weich(f, 138, 18), greift = weich(f, 178, 14), zieht = weich(f, 196, 22);
      p = { ...p, seh: [.3, -.9 * auf], kopf: { neig: -10 * auf * (1 - zieht) }, augen: f > 136 && f < 188 ? "gross" : "punkt", mund: f > 140 && f < 186 ? "o" : f > 200 ? "gerade" : p.mund, brauen: f > 140 ? "hoch" : p.brauen };
      this.greift = greift; this.zieht = zieht;
      if (greift > 0) { const h0 = MENSCH.stelle(p).haende[0], hinten = [p.x - 17 * G, p.y - 42 * G], unten = [p.x + 1 * G, p.y - 33 * G], vor = [p.x + 21 * G, p.y - 50 * G], z = zieht <= 0 ? mitte(h0, hinten, greift) : zieht < .5 ? mitte(hinten, unten, zieht * 2) : mitte(unten, vor, zieht * 2 - 1); p = { ...p, arme: [{ zu: z, hand: "faust", lage: "vorn" }, p.arme[1]] }; }
    }
    const sack = q => { if (!berg) return ""; const s = Math.sin(p.blick * Math.PI / 180), [kx, ky] = q.schulter?.[0] ? [(q.schulter[0][0] + q.schulter[1][0]) / 2, (q.schulter[0][1] + q.schulter[1][1]) / 2] : [p.x, p.y - 64 * G]; return am(kx - s * 15 * G, ky + 14 * G, rechteck(-9 * G, -13 * G, 18 * G, 32 * G, INK, 5) + hell(`M${-9 * G + 6},${-2 * G}H${9 * G - 6}M${-4 * G},${5 * G}h${8 * G}v${8 * G}h${-8 * G}Z`, 3.5)); };
    const S = MENSCH.stelle(p), seil = berg && this.zieht > .12 ? (() => { const [x, y] = S.haende[0]; const ring = (b, l) => { const d = `M0,0C${-b},12 ${-b},${l} 0,${l + 4}S${b},12 0,0Z`; return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="19"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="10"/>`; }; return am(x, y + 4, ring(66, 104) + ring(46, 86) + ring(26, 66) + rechteck(-13, -12, 26, 30, WEISS, 5) + strich("M-12,-2H12M-12,8H12", 3.5)); })() : "";
    // Tuch: hängt an der Stange, weht nach rechts; bei „nichts“ dreht der Wind es über die Stange zur anderen Seite
    const um = berg ? 0 : weich(f, 140, 26), s = 1 - 2 * um, fl = q => 9 * Math.sin(f * .3 + q), L = 292 * s, top = 384, H = 104, P0 = an(top), tuch = `M0,0q${r1(L * .25)},${r1(-14 + fl(0))} ${r1(L / 2)},0t${r1(L / 2)},${r1(fl(1.4))}v${H}q${r1(-L * .25)},${r1(12 - fl(1.4))} ${r1(-L / 2)},0t${r1(-L / 2)},0Z`;
    const flagge = am(fu[0], fu[1], strich(`M0,0V${-top - 14}`, 11) + `<path d="M0,2V${-top - 10}" stroke="${WEISS}" stroke-width="3" fill="none"/>`, ` rotate(${r1(w)})`) + am(P0[0], P0[1], `<path d="${tuch}" fill="${GRUEN}"${linie(5)}/>` + (Math.abs(s) > .25 ? wort(TEXTE.fahne, L / 2, H / 2 + 15 + fl(.7) * .4, 52, INK, ` transform="translate(${r1(L / 2)} 0) scale(${Math.abs(s).toFixed(3)} 1) translate(${r1(-L / 2)} 0)"`) : ""), ` rotate(${r1(w)})`);
    const vorHand = f < STECKT + 12; setze(this.leute, mal(p, q => vorHand ? { ding: "", hinten: flagge } : { hinten: sack(q) }) + seil); if (berg && vorHand) this.leute.innerHTML = this.leute.bild = sack(S) + this.leute.bild;
    setze(this.fahne, (vorHand ? "" : flagge) + (f >= STECKT && f < STECKT + 17 ? staub(f, STECKT, HX, OBEN + 8, 70, 6, 26) : ""));
    // Wolken: hinter der Fahne eine Bank; sie zieht mit dem Wind davon
    const v = berg ? weich(f, 112, 44) : weich(f, 134, 60), zug = 1700 * v; let c = "";
    if (berg) { if (v < 1) c = NATUR.wolke(1010 + zug, 420, 1240, { form: 0 }) + NATUR.wolke(1030 - zug, 752, 1560, { form: 1 }); }
    else c = NATUR.wolke(1240 - zug, 470, 520, { form: 0 }) + NATUR.wolke(620 - zug * 1.15, 330, 300, { form: 2 });
    setze(this.wolken, c);
  }
};

/* ---- 932 Sechs flache Stufen am Berg (Ende von 393) --------------------------
   Am Fuß des eigentlichen Berges liegen sechs flache Stufen. Sie sieht hinauf, dann nach unten und steigt auf die erste. */
const p36stufen = {
  n: 176, G: 3.2, B: 850, X0: 560, STUFE: [150, 26], ab: 74,
  baue(svg) {
    svg.innerHTML = grund("p36s", `<g></g><g></g>`); const [hin, leute] = [...svg.children].slice(-2); this.leute = leute; const { B, X0, STUFE: [b, h] } = this;
    let s = NATUR.wolke(300, 330, 330, { form: 1 }) + NATUR.wolke(720, 210, 200, { form: 2 });
    // Der Berg steht rechts und ragt aus dem Bild; die Stufen führen in seinen Weg hinein
    s += `<path d="M880,${B}L1010,610L1090,640L1250,330L1320,360L1500,-60H2100V${B}Z" fill="${WEISS}"${linie(7)}/><path d="M1500,-60L1445,70L1520,40L1590,130L1680,50L1760,120L1840,40L1960,110V-60Z" fill="url(#p36s)"${linie(5)}/>` + strich("M1250,330L1290,450L1240,560M1500,200L1540,340L1490,470L1530,600M1010,610L1030,700M1720,210L1700,360L1760,500", 5);
    s += NATUR.platte(170, 2100, B, { tiefe: 66, dicke: 22 });
    for (let i = 5; i >= 0; i--) { const x = X0 + 190 + i * b, y = B - (i + 1) * h; s += vieleck([[x, B + 8], [x, y + 8], [x + 24, y - 22], [2050, y - 22], [2050, y + 8], [2050, B + 8]], WEISS, 5) + vieleck([[x, y + 8], [x + 24, y - 22], [x + b + 24, y - 22], [x + b, y + 8]], i % 2 ? "url(#p36s)" : WEISS, 5); }
    s += strich(`M${X0 + 190 + 6 * b + 24},${B - 6 * h - 14}Q1760,640 1660,560T1720,400T1650,270`, 5, ' stroke-dasharray="18 16"'); setze(hin, s);
    const g = this.G; this.A = person({ wer: "bob", g, x: X0 - 260, y: B, blick: 90, saat: 5, wege: [{ ab: 0, geh: X0 + 96, takt: 11, schritt: 18 }] });
  },
  zeige(f) {
    const { G, B, X0, STUFE: [b, h], ab } = this, x = X0 + 96, y1 = B - h; let p = this.A(f);
    if (f >= ab + 26) { const orte = [[x, B], [X0 + 190 + b * .52, y1 - 6]], q = steige(f, { ab: ab + 26, takt: 17, orte, g: G }); p = { ...p, ...q, y: q.y }; }
    const auf = weich(f, 48, 12) * (1 - weich(f, ab, 12)), ab_ = weich(f, ab + 2, 10) * (1 - weich(f, ab + 62, 12)), fertig = weich(f, ab + 64, 14);
    p = { ...p, seh: [.5, -.9 * auf + .7 * ab_ - .7 * fertig], kopf: { ...(p.kopf || {}), neig: (p.kopf?.neig || 0) - 12 * auf + 8 * ab_ - 6 * fertig }, mund: auf > .5 ? "o" : fertig > .5 ? "froh" : "laecheln", augen: auf > .5 ? "gross" : "punkt", brauen: auf > .3 ? "hoch" : fertig > .3 ? "tief" : "keine" };
    if (fertig > 0) p = { ...p, arme: MENSCH.misch(p, { ...p, arme: [{ winkel: [-26, 74], hand: "faust" }, { winkel: [-26, 74], hand: "faust" }] }, fertig).arme };
    const gurt = q => { const m = q.schulter ? (q.schulter[0][1] + q.schulter[1][1]) / 2 : p.y - 64 * G, k = q.schulter ? (q.schulter[0][0] + q.schulter[1][0]) / 2 : p.x; return am(k - 15 * G, m + 14 * G, rechteck(-9 * G, -13 * G, 18 * G, 32 * G, INK, 5) + hell(`M${-9 * G + 6},${-2 * G}H${9 * G - 6}M${-4 * G},${5 * G}h${8 * G}v${8 * G}h${-8 * G}Z`, 3.5)); };
    setze(this.leute, mal(p, q => ({ hinten: gurt(q) })));
  }
};

return { p36huegel, p36stufen };
})();

Object.assign(EFFEKTE, { p36alle, p36ziele, p36pfad, p36abzweig, p36seilbahn, p36karte, p36bruecke, p36navi, p36gipfel, p36seilschaft, p36hahn, p36nebel });
/* Ruhige Strecken laufen doppelt so schnell; Bildnummern oben im Code gelten vor dem Straffen */
Object.assign(EFFEKTE, fassungen);
EFFEKTE.p36seilschaft = gestrafft(EFFEKTE.p36seilschaft, [[96, 140], [227, 274]]);
EFFEKTE.p36navi = gestrafft(EFFEKTE.p36navi, [[101, 111], [120, 147], [173, 184], [288, 324]]);
}
