/* Spezialeffekte, Paket 43: Sportplatz und Spielplatz (324, 352, 390 bis 392, 425 bis 429). Aufbau: EFFEKTE.md, Bauweise */
"use strict";
{
/* ---- Figuren ------------------------------------------------------------
   spiel(f, start, [[ab, dauer, { … }], [ab, "geh", Weg, { … }], …]) → Angaben für MENSCH.stelle(). Jeder Eintrag ändert nur, was er nennt.
   Weg ist ein Ziel x, [x, y] oder eine Liste von Punkten; dauer legt fest, wie viele Bilder der Gang braucht. Kein Fuß rutscht:
   Beim Drehen setzt die Figur die Füße um, beim Gehen auf einer Kurve steht jeder Fuß auf dem Weg, bis er wieder schwingt. */
const fussstand = (x, y, g, blick) => MENSCH.stand(x, y, blick, g);
const richt = (dx, dy) => ganz(Math.atan2(dx, dy * 2.2) * 180 / Math.PI, 360);
function wandert(f, { punkte, ab, dauer, g, fest, lauf = false, schritt = lauf ? 36 : 20 }) {
  const L = [0]; for (let i = 1; i < punkte.length; i++) L.push(L[i - 1] + Math.hypot(punkte[i][0] - punkte[i - 1][0], 2.2 * (punkte[i][1] - punkte[i - 1][1])));
  const lang = L[L.length - 1], ort = s => { let i = 1; while (i < L.length - 1 && s > L[i]) i++; const u = klemm((s - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1); return [0, 1].map(k => mische(punkte[i - 1][k], punkte[i][k], u)); };
  const blick = s => { if (fest !== undefined) return fest; const a = ort(Math.max(0, s - 30)), b = ort(Math.min(lang, s + 30)); return richt(b[0] - a[0], b[1] - a[1]); };
  const n = Math.max(1, Math.round(lang / (schritt * g))) + 1, G = MENSCH.gang(f, { von: [0, 0], bis: [lang, 0], ab, g, lauf, schritt, takt: dauer / n, blick: 90 }), [x, y] = ort(G.x), th = blick(G.x);
  const beine = G.beine.map((b, i) => { const s = i ? 1 : -1, hoch = b.fuss[1] - (i ? -3 * g : 0), a = blick(b.fuss[0]) * Math.PI / 180, q = ort(b.fuss[0]); return { fuss: [q[0] + s * 7.5 * Math.cos(a) * g, q[1] + hoch - (s * Math.sin(a) < 0 ? 0 : 3 * Math.abs(Math.sin(a)) * g)], winkel: b.winkel }; });
  if (punkte.length < 3) return { ...G, x, y, blick: th, beine };
  /* auf einer Kurve dreht sich die Figur: Die Hände schwingen in Laufrichtung, der Ort im Bild folgt aus der Drehung */
  const RAD = Math.PI / 180, c = Math.cos(th * RAD), s_ = Math.sin(th * RAD), arme = G.arme.map((q, i) => { const s = i ? 1 : -1, [a, b] = q.winkel, vor = 15.6 * Math.sin(a * RAD) + 17 * Math.sin((a + b) * RAD) + 30 * Math.sin(G.lehne * RAD), hoch = 56.5 - 15.6 * Math.cos(a * RAD) - 17 * Math.cos((a + b) * RAD), z = vor * c - s * 17 * s_; return { zu: [x + (s * 17 * c + vor * s_) * g, y + (G.huefte[1] - hoch + 0.18 * z) * g], hand: q.hand }; });
  return { ...G, x, y, blick: th, beine, arme };
}
/* Beim Drehen laufen die Hände von Ort zu Ort, sonst springen sie, wenn aus vorn die Seite wird */
const drehArme = (P, Z, M, u) => { const o = q => MENSCH.stelle({ ...q, beine: undefined, ding: "@@" }).haende, a = o(P), b = o(Z); return [0, 1].map(i => { const p = P.arme[i] || {}, z = Z.arme[i] || {}, h = q => q.hand || (q.nach || {}).hand; return { zu: [mische(a[i][0], b[i][0], u), mische(a[i][1], b[i][1], u)], hand: u < 0.5 ? h(p) : h(z), lage: u < 0.5 ? p.lage : z.lage }; }); };
/* Hin und her in einem Zug: an jeder Umkehr eine Wendung ohne Halt */
const kehrt = (f, { dauer, ...o }) => MENSCH.weg(f, { ...o, takt: dauer / MENSCH.weg(o.ab, { ...o, takt: 1 }).dauer });
function spiel(f, start, liste) {
  let P = { g: 3, blick: 0, arme: [{}, {}], ...start };
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const z = Array.isArray(q) ? (Array.isArray(q[0]) ? q : [q]) : [[q, P.y]], punkte = [[P.x, P.y], ...z], s = (mehr.kehre ? kehrt : wandert)(f, { punkte, ab, g: P.g, ...mehr }), d = f - ab, { beine, ...rest } = P;
      if (d < mehr.dauer) { const an = Math.min(d / 7, (mehr.dauer - d) / 7, 1); return MENSCH.antritt(rest, { ...s, lehne: mische(P.lehne || 0, s.lehne, Math.min(d / 7, 1)), arme: [0, 1].map(i => mehr.arme && mehr.arme[i] ? mehr.arme[i] : { von: d < 8 ? P.arme[i] || {} : {}, nach: s.arme[i], t: MENSCH.weich(an) }), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) }, d); }
      const e = z[z.length - 1]; P = { ...rest, x: e[0], y: e[1], blick: s.blick, lehne: 0, arme: mehr.arme || HAENGT };
    } else {
      const u = MENSCH.weich(anteil(f, ab, n)), Z = { ...P, ...q };
      if (u >= 1) { P = Z; if (!q.beine && q.blick !== undefined) delete P.beine; continue; }
      const M = MENSCH.misch(P, Z, u); if (Math.abs((Z.blick - P.blick + 540) % 360 - 180) > 20) M.arme = drehArme(P, Z, M, u);
      if (Z.blick !== P.blick && !Z.beine) {
        const a = P.beine || fussstand(P.x, P.y, P.g, P.blick), b = fussstand(Z.x, Z.y, Z.g, Z.blick);
        M.beine = a.map((p, i) => { if (!p.fuss) return b[i]; const t = MENSCH.weich(anteil(f, ab + (i ? n * 0.4 : 0), n * 0.6)); return { fuss: [mische(p.fuss[0], b[i].fuss[0], t), mische(p.fuss[1], b[i].fuss[1], t) - 2.4 * P.g * Math.sin(Math.PI * t)] }; });
      } else if (Z.beine && !P.beine) M.beine = MENSCH.misch({ beine: fussstand(P.x, P.y, P.g, P.blick) }, { beine: Z.beine }, u).beine;
      P = M;
    }
  }
  return { ...P, beine: P.beine || fussstand(P.x, P.y, P.g, P.blick), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) };
}
const MIENE = {
  ruhig: { augen: "punkt", brauen: undefined, mund: "ruhig" }, ernst: { augen: "punkt", brauen: "tief", mund: "gerade" }, froh: { augen: "froh", brauen: undefined, mund: "lachen" }, staunt: { augen: "gross", brauen: "hoch", mund: "staunen" },
  sorge: { augen: "gross", brauen: "sorge", mund: "welle" }, muehe: { augen: "punkt", brauen: "tief", mund: "gepresst" }, ratlos: { augen: "punkt", brauen: "hoch", mund: "schief" }, ruft: { augen: "punkt", brauen: "tief", mund: "lachen" }, schwindel: { augen: "kneifen", brauen: undefined, mund: "welle" } };
/* Haltungen der Arme: zuckt, breit, Hände in den Hüften, am Kopf */
const ZUCKT = [{ winkel: [32, 74], hand: "offen" }, { winkel: [32, 74], hand: "offen" }], BREIT = [{ winkel: [74, 8], hand: "offen" }, { winkel: [74, 8], hand: "offen" }], HAENGT = [{}, {}];
const hueften = (x, y, g) => [[-15.5, -1], [15.5, 1]].map(([d, e]) => ({ zu: [x + d * g, y - 36 * g], ellbogen: e, hand: "faust" }));
const anKopf = (x, y, g, blick = 0) => { const s = Math.sin(blick * Math.PI / 180); return (Math.abs(s) > 0.5 ? (s > 0 ? [[-13, 87], [9, 97]] : [[-9, 97], [13, 87]]) : [[-17, 86], [17, 86]]).map(([d, h]) => ({ zu: [x + d * g, y - h * g], hand: "offen" })); };
const punkt = (a, b, t) => [mische(a[0], b[0], t), mische(a[1], b[1], t)];
const stelle = p => MENSCH.stelle({ strich: 5, ...p });

/* ---- Kleine Helfer ------------------------------------------------------ */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const strich = (d, w = 3.8, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const flaeche = (p, fill = WEISS, w = 3.8, farbe = INK) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round"/>`;
const linie = (...p) => "M" + ecken(p).replace(/ /g, "L");
const kurve = p => { let d = "M" + ecken([p[0]]); for (let i = 1; i < p.length - 1; i++) d += `Q${ecken([p[i]])} ${ecken([i < p.length - 2 ? [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2] : p[i + 1]])}`; return d; };
const huepf = (f, ab, n, h) => { const u = anteil(f, ab, n); return 4 * h * u * (1 - u); };
const ohneBuehne = svg => svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));

/* ---- Gemeinsames des Pakets --------------------------------------------- */
const grund = (id, innen) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const vieleck = (p, fill = WEISS, w = 3.8) => flaeche(p, fill, w);
const rechteck = (x, y, b, h, fill = WEISS, w = 3.8) => flaeche([[x, y], [x + b, y], [x + b, y + h], [x, y + h]], fill, w);
const kreis = (x, y, r, fill = WEISS, w = 3.8) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const klemm = (x, a, b) => Math.min(Math.max(x, a), b);
const spur = (f, p) => {                                        // Wert aus Stützpunkten [Bild, Wert], dazwischen gerade
  if (f <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (f <= p[i][0]) return mische(p[i - 1][1], p[i][1], (f - p[i - 1][0]) / (p[i][0] - p[i - 1][0]));
  return p[p.length - 1][1];
};
const ganz = (x, n) => ((x % n) + n) % n;
const kamera = (g, x, y, s) => g.setAttribute("transform", `translate(${r1(W / 2 - s * x)} ${r1(H / 2 - s * y)}) scale(${s.toFixed(4)})`);
const tanne = (x, y, h) => strich(linie([x, y], [x, y - h * 0.2]), 7) + vieleck([[x - h * 0.24, y - h * 0.16], [x, y - h * 0.62], [x + h * 0.24, y - h * 0.16]]) + vieleck([[x - h * 0.18, y - h * 0.46], [x, y - h], [x + h * 0.18, y - h * 0.46]]);
const wolke = (x, y, s, form = 0) => NATUR.wolke(x, y, 210 * s, { form, strich: 4 });
const halme = (n, x0, x1, y0, y1, keim) => { let d = ""; for (let i = 0; i < n; i++) { const x = mische(x0, x1, zufall(keim + i)), y = mische(y0, y1, zufall(keim + 50 + i)); d += `M${r1(x - 9)},${r1(y - 11)}L${r1(x)},${r1(y)}L${r1(x + 2)},${r1(y - 16)}M${r1(x)},${r1(y)}L${r1(x + 11)},${r1(y - 9)}`; } return strich(d, 2.4); };
/* Rasen: gleichmäßig gerastert, mit Grasbüscheln und Vorderkante; ecke hinten links, hinten rechts, vorn rechts, vorn links. Darauf nur weiße Linien ohne Kontur */
const rasen = (id, e, n = 46, keim = 7) => {
  const auf = (u, v) => punkt(punkt(e[0], e[1], u), punkt(e[3], e[2], u), v); let d = "";
  for (let i = 0; i < n; i++) { const [x, y] = auf(0.02 + 0.96 * zufall(keim + i * 1.7), 0.06 + 0.9 * zufall(keim + 40 + i * 2.3)); d += `M${r1(x - 9)},${r1(y - 11)}L${r1(x)},${r1(y)}L${r1(x + 2)},${r1(y - 16)}M${r1(x)},${r1(y)}L${r1(x + 11)},${r1(y - 9)}`; }
  return rechteck(e[3][0], e[3][1], e[2][0] - e[3][0], 22, WEISS, 5) + vieleck(e, `url(#${id})`, 5) + strich(d, 2.4);
};
const weisslinie = p => `<polygon points="${ecken(p)}" fill="${WEISS}"/>`;
const bande = (x0, x1, y, h, feld) => { let g = rechteck(x0, y - h, x1 - x0, h); for (let x = x0 + feld; x < x1; x += feld) g += strich(linie([x, y - h], [x, y]), 3); return g; };
/* Fußball: Kreis mit Fünfecken, dreht sich mit dem Weg */
function ball(r, farbe = WEISS) {
  const eck = (n, d, w) => [0, 1, 2, 3, 4].map(i => { const a = w + i * PI2 / 5; return [d * Math.cos(a) * r, d * Math.sin(a) * r]; });
  let g = kreis(0, 0, r, farbe, 4) + `<polygon points="${ecken(eck(5, 0.36, 0))}" fill="${INK}"/>`;
  for (let i = 0; i < 5; i++) { const a = i * PI2 / 5, c = w => [Math.cos(a + w) * r, Math.sin(a + w) * r]; g += strich(linie(c(0).map(q => q * 0.36), c(0).map(q => q * 0.7)), 2.6) + `<polygon points="${ecken([c(0).map(q => q * 0.7), c(0.3).map(q => q * 0.96), c(-0.3).map(q => q * 0.96)])}" fill="${INK}"/>`; }
  return g;
}
const rollt = (g, x, y, weit, r) => schiebe(g, x, y, ` rotate(${r1(weit / r * 57.3)})`);
/* Tor in Schrägsicht: hinterer Pfosten a, vorderer b, Höhe h, Tiefe t nach rechts */
const torKanten = (a, b, h) => [a, [a[0], a[1] - h], [b[0], b[1] - h], b];

/* ---- 324 Sprint auf der Langstrecke --------------------------------------
   Nah am Läufer: Start, Zielband, Jubel. Dann fährt das Bild auf, und die Bahn läuft in Kehren bis zu einem Ziel in der Ferne weiter. */
const YH = 310, bodenP = (X, Z) => [960 + 1000 * X / Z, YH + 550 / Z];
const p43sprint = {
  n: 240,
  baue(svg) {
    // Mittellinie der Bahn auf dem Boden (X, Z), Kehren als Halbkreise
    const m = [], gerade = (x0, x1, z0, z1, n) => { for (let i = 0; i < n; i++) m.push([mische(x0, x1, i / n), mische(z0, z1, i / n)]); };
    const kehre = (x, z0, z1, aus) => { for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + Math.PI * i / 26, r = (z1 - z0) / 2; m.push([x + aus * r * Math.cos(a), (z0 + z1) / 2 + r * Math.sin(a)]); } };
    gerade(-2.4, 0.5, 1.12, 1.12, 40); kehre(0.5, 1.12, 1.85, 1); gerade(0.5, -0.95, 1.85, 1.85, 30); kehre(-0.95, 1.85, 3.1, -1); gerade(-0.95, 1.7, 3.1, 3.1, 30); kehre(1.7, 3.1, 5.4, 1); gerade(1.7, -1.6, 5.4, 5.4, 30); kehre(-1.6, 5.4, 9.4, -1); gerade(-1.6, 3.4, 9.4, 11, 20); m.push([3.4, 11]);
    const B = 0.15, rand = q => m.map((p, i) => { const a = m[Math.max(i - 1, 0)], b = m[Math.min(i + 1, m.length - 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return bodenP(p[0] - dz / l * B * q, p[1] + dx / l * B * q); });
    let g = "";
    // Von hinten nach vorn: Stücke der Bahn, damit die Kehren sauber übereinander liegen
    const l = rand(1), r = rand(-1);
    g += `<path d="${linie(...l)}L${ecken([...r].reverse()).replace(/ /g, "L")}Z" fill="${WEISS}"/>` + strich(linie(...l)) + strich(linie(...r));
    g += strich(linie(...rand(0.33)), 1.8) + strich(linie(...rand(-0.33)), 1.8);
    for (const [X, Z, h] of [[-3.6, 8, 1300], [-2.6, 7, 1200], [3.7, 7.6, 1200], [4.6, 7, 1300], [-2.3, 3.9, 900], [2.6, 2.7, 800], [2.25, 2.5, 640], [-1.45, 1.55, 560]]) { const [x, y] = bodenP(X, Z); g += tanne(x, y, h / Z * 0.62); }
    g += wolke(420, 170, 1.1) + wolke(1500, 210, 0.9, 1);
    // Gras zwischen den Kehren, Startblock und Startlinie
    { let d = ""; for (const [X, Z] of [[-0.55, 1.5], [-0.2, 1.42], [0.3, 1.52], [0.62, 1.45], [-0.75, 2.35], [-0.1, 2.5], [0.7, 2.3], [1.25, 2.6], [-0.4, 4.1], [0.9, 3.9], [1.75, 4.3], [-2.1, 2.2], [2.1, 1.75]]) { const [x, y] = bodenP(X, Z), s = 1.5 / Z; d += `M${r1(x - 13 * s)},${r1(y - 15 * s)}L${r1(x)},${r1(y)}L${r1(x + 3 * s)},${r1(y - 22 * s)}M${r1(x)},${r1(y)}L${r1(x + 15 * s)},${r1(y - 12 * s)}`; } g += strich(d, 2.4); }
    g += vieleck([[214, 745], [226, 745], [196, 875], [182, 875]], INK, 2) + vieleck([[74, 818], [146, 818], [146, 806], [112, 806], [92, 776], [80, 780]], INK, 3) + strich("M96,790L108,808", 2.6, WEISS);
    // das wirkliche Ziel, weit hinten
    const [zx, zy] = bodenP(3.0, 10.87); g += strich(`M${r1(zx)},${r1(zy + 8)}V${r1(zy - 74)}`, 4) + `<g id="p43sprint-fahne"></g><g></g>`; this.fahne = [zx, zy - 74];
    // Ziel nach hundert Metern: Ziellinie als Schachbrett, hinterer Pfosten mit Tafel, Läufer, vorderer Pfosten
    const zielX = 850, hx = zielX + 15, vx = zielX - 14, pf = (x, y, h) => strich(`M${x},${y}V${y - h}`, 14); this.pf = [hx, vx];
    const q = (i, j) => punkt([hx - 22 + i * 19, 747], [vx - 28 + i * 22, 873], j / 6); g += vieleck([q(0, 0), q(2, 0), q(2, 6), q(0, 6)], WEISS, 3); for (let j = 0; j < 6; j++) { const i = j % 2; g += `<polygon points="${ecken([q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)])}"/>`; }
    g += pf(hx, 743, 230) + vieleck([[hx - 62, 446], [hx + 62, 446], [hx + 62, 518], [hx - 62, 518]], INK, 4) + strich(`M${hx - 40},468L${hx - 30},459V505M${hx - 14},459h22v46h-22ZM${hx + 24},459h22v46h-22Z`, 7, WEISS) + `<g></g><g></g>` + pf(vx, 884, 260);
    g += `<g></g>`;
    svg.innerHTML = grund("p43sprint-r", `<g>${g}</g>`);
    this.w = svg.lastElementChild; const k = [...this.w.children].filter(e => e.tagName === "g");
    [this.fl, this.schn, this.fig, this.band, this.staub] = k; this.zielX = zielX;
  },
  zeige(f) {
    const y = 806, g = 2.35, blick = u => ({ blick: 90, seh: [0, -0.8 * u], kopf: { neig: -10 * u } });
    const P = spiel(f, { wer: "stirnband", x: 150, y, g, blick: 90, ...MIENE.muehe, lehne: 16, kruemme: 10, huefte: [2, 4], arme: [{ winkel: [38, 62], hand: "faust" }, { winkel: [-42, 48], hand: "faust" }] }, [
      [14, 6, { lehne: 20 }], [20, "geh", 1040, { lauf: true, dauer: 62, schritt: 31 }], [72, 8, { ...MIENE.froh }], [82, 9, { blick: 0, kruemme: 0, huefte: [0, 0], ...MENSCH.freude(f) }],
      [146, 10, { ...MIENE.staunt, arme: HAENGT, kopf: { neig: 0 }, huefte: [0, 0] }], [160, 12, { ...blick(1) }], [186, 12, { ...MIENE.sorge, seh: [0, -0.5], arme: anKopf(1040, y, g, 90) }]]), X = P.x;
    setze(this.fig, stelle(P).svg);
    // Zielband: gespannt, dann um die Brust, dann fällt es
    const bruch = 63, [hx, vx] = this.pf; let d;
    if (f < bruch) d = `M${hx},592L${vx},730`;
    else { const c = X + 34 + 14 * anteil(f, 80, 10), t = anteil(f, 80, 22), yy = mische(692, 838, t * t), p = []; for (let j = 0; j <= 12; j++) p.push([c - j * mische(15, 19, t), yy + (j ? Math.sin(j * 0.9 - f * (f < 102 ? 0.7 : 0) - (f < 102 ? 0 : 71.4)) * mische(5 + j * 1.6, 5, t) : 0)]); d = kurve(p); }
    setze(this.band, strich(d, 13) + strich(d, 6, WEISS));
    zeig(this.band, true);
    let s = ""; if (f >= 24 && f < 80) for (let j = 0; j < 4; j++) { const a = ganz(f + j * 3, 12) / 12, sx = X - 70 - a * 90; s += strich(`M${r1(sx)},${r1(y + 8 - 22 * a - j * 4)}h${r1(-22 * (1 - a) - 6)}`, 3.4); }
    setze(this.staub, s);
    // Die Schnecke kriecht auf der letzten Geraden vor ihm, das Haus rückt nach, wenn der Leib sich streckt
    const sx = 1008 + 0.62 * (f - 100) + 2 * Math.sin(f / 26 * PI2), c = 7 * Math.sin(f / 26 * PI2 + 1.2), zu = ganz(f, 61) > 57;
    setze(this.schn, `<g transform="translate(${r1(sx)} ${r1(368 - 8.5 * (sx - 790) / 479)}) scale(.95)">${strich(`M${r1(44 + c)},-32L${r1(40 + c * 1.3)},-54M${r1(52 + c)},-32L${r1(57 + c * 1.4)},-53`, 3.4)}<path d="M${r1(-50 - c)},0C-38,-4 -26,-12 -10,-13C10,-14 22,-11 ${r1(29 + c)},-16C${r1(35 + c)},-20 ${r1(36 + c)},-35 ${r1(47 + c)},-36C${r1(60 + c)},-37 ${r1(63 + c)},-25 ${r1(56 + c)},-15C${r1(52 + c)},-8 ${r1(55 + c)},-3 ${r1(54 + c)},0Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>${zu ? strich(`M${r1(35 + c * 1.3)},-55h10M${r1(52 + c * 1.4)},-54h10`, 3) : `<circle cx="${r1(40 + c * 1.3)}" cy="-55" r="4.6"/><circle cx="${r1(57 + c * 1.4)}" cy="-54" r="4.6"/>`}<circle cx="${r1(-5 - c * 0.3)}" cy="-28" r="25"/>${strich(`M${r1(-21 - c * 0.3)},-16a19,19 0 1 1 27,2a13,13 0 1 1 -16,-20a8,8 0 1 1 6,13`, 3, WEISS)}</g>`);
    const w = 5 * Math.sin(f * 0.22), [a, b] = this.fahne; setze(this.fl, vieleck([[a, b], [a + 62, b + 10 + w * 0.6], [a, b + 34]], GRUEN, 3.4));
    const e = weg(f, 118, 46), s0 = 2.05; kamera(this.w, mische(klemm(X + 130, 520, 1100), 960, e), mische(692, 540, e), mische(s0, 1, e));
  },
};

/* ---- 352 Stuhltanz andersherum -------------------------------------------
   Die Musik spielt, drei gehen um die Stühle; hört sie auf, setzt sich, wer kann. Nach jeder Runde kommt ein Stuhl dazu. */
const stuhl = sitz => { const t = (x, y, b, h, fill = INK) => rechteck(x, y, b, h, fill, 3); return t(-62, -140, 12, 80) + t(50, -140, 12, 80) + t(-62, -236, 124, 96) + strich("M-54,-204H54M-54,-172H54", 3.4, WEISS) + t(-58, -56, 13, 62) + t(45, -56, 13, 62) + vieleck([[-60, -92], [60, -92], [72, -62], [-72, -62]], sitz, 3) + t(-72, -62, 144, 14, sitz) + strich("M-68,-62H68", 3, sitz === INK ? WEISS : INK) + t(-70, -48, 14, 72) + t(56, -48, 14, 72); };
const PLATZ = [585, 835, 1085, 1335], SY = 740;
const p43stuhl = {
  n: 270,
  baue(svg) {
    let g = vieleck([[170, 560], [1750, 560], [1890, 960], [30, 960]], WEISS, 5) + rechteck(30, 960, 1860, 22, WEISS, 5);
    for (let i = 1; i < 14; i++) g += strich(linie([mische(170, 1750, i / 14), 560], [mische(30, 1890, i / 14), 960]), 1.8);
    // Sprossenwand und Fenster der Turnhalle
    for (const x of [330, 620, 1010, 1300]) { g += rechteck(x, 150, 14, 350) + rechteck(x + 246, 150, 14, 350); for (let j = 0; j < 9; j++) g += rechteck(x + 14, 172 + j * 36, 232, 9, WEISS, 3); }
    for (let i = 0; i < 5; i++) g += rechteck(150 + i * 340, 40, 260, 74) + strich(linie([280 + i * 340, 40], [280 + i * 340, 114]), 3);
    g += strich("M200,560V812M160,820L200,790L240,820", 6) + `<g></g>`;
    svg.innerHTML = grund("p43stuhl-r", g);
    this.laut = svg.lastElementChild; this.w = neu(svg, ""); this.noten = neu(svg, "");
    this.st = PLATZ.map((x, i) => neu(this.w, stuhl(i === 3 ? GRUEN : INK))); this.fi = ["a", "b", "c"].map(() => neu(this.w, ""));
    // je Person die Runden: [Beginn, Ende, Winkel am Beginn, Winkel am Ende, Platz oder null]
    this.weg = [
      [[0, 44, 205, 102, 1], [80, 120, 102, -8, 2], [156, 194, -8, -30, 2]],
      [[0, 44, 85, -18, null], [80, 120, -18, -132, null], [156, 194, -132, -232, 1]],
      [[0, 44, -35, -138, null], [80, 120, -138, -252, 1], [156, 194, 102, -225, 0]],
    ];
  },
  ort(a) { const r = a * Math.PI / 180; return [960 + 560 * Math.cos(r), 745 + 118 * Math.sin(r)]; },
  zeige(f) {
    const g = 2.95, spielt = f < 44 || f >= 80 && f < 120 || f >= 156 && f < 194, ab = [0, 66, 138, 212], ordnung = [], VORN = SY + 24;
    [1, 2, 0, 3].forEach((p, i) => {                                       // Stühle fallen ein: schneller werdend, kurzer Nachhüpfer
      const g = this.st[p], t = f - ab[i], y = i === 0 ? 0 : t < 12 ? -900 * (1 - (Math.max(t, 0) / 12) ** 2) : -huepf(f, ab[i] + 12, 7, 26);
      zeig(g, i === 0 || t >= 0); schiebe(g, PLATZ[p], SY + y, " scale(.78)"); ordnung.push([SY - 20, g]);
    });
    this.weg.forEach((runden, k) => {
      const o = this.fi[k], liste = [], start = this.ort(runden[0][2]); let sitzt = false;
      const setzt = p => ({ blick: 0, sitz: [PLATZ[p], SY - 48], beine: [-1, 1].map(s => ({ fuss: [PLATZ[p] + s * 10 * g, VORN] })), ...MIENE.froh });
      runden.forEach(([a0, a1, w0, w1, platz], j) => {
        const punkte = []; for (let i = 0; i <= 14; i++) punkte.push(this.ort(mische(w0, w1, i / 14))); if (j === 0) punkte.shift();
        if (platz !== null) { const e = punkte[punkte.length - 1], z = [PLATZ[platz], VORN]; if (e[1] < SY) punkte.push([e[0] < 960 ? 490 : 1430, SY - 10]); punkte.push(z); }
        if (sitzt) liste.push([a0 - 7, 7, { sitz: undefined, beine: undefined, blick: 0, ...MIENE.ruhig, arme: HAENGT }]);
        const lang = platz === null ? 0 : 10; liste.push([a0, "geh", punkte, { dauer: a1 - a0 + lang, schritt: 24 }]);
        if (platz === null) liste.push([a1, 8, { blick: 0, ...MIENE.ratlos }], [a1 + 10, 8, { arme: ZUCKT }], [a1 + 26, 8, { arme: HAENGT }]);
        else liste.push([a1 + lang, 9, setzt(platz)]);
        sitzt = platz !== null;
      });
      liste.push([236 + 3 * k, 8, k === 0 ? { arme: [{}, { winkel: [66, 10], hand: "offen" }], seh: [0.6, 0], mund: "lachen", augen: "punkt" } : { arme: MENSCH.freude(f + 7 * k).arme }]);
      const P = spiel(f, { wer: ["dutt", "runde-brille", "vollbart"][k], x: start[0], y: start[1], g, blick: 90, saat: k + 2, ...MIENE.froh }, liste);
      setze(o, stelle(P).svg); ordnung.push([P.y, o]);
    });
    ordnung.sort((a, b) => a[0] - b[0]).forEach(([, g], i) => { if (this.w.children[i] !== g) this.w.insertBefore(g, this.w.children[i]); });
    const p = spielt ? 5 * Math.abs(Math.sin(f * 0.42)) : 0;
    setze(this.laut, rechteck(110 - p, 330 - p, 180 + 2 * p, 236 + 2 * p, INK) + kreis(200, 480, 58 + p) + kreis(200, 480, 20 + p, INK) + kreis(200, 380, 24));
    let s = ""; if (spielt) for (let i = 0; i < 3; i++) { const a = ganz(f + i * 14, 42) / 42, x = 320 + a * 150, y = 400 - a * 130 + 16 * Math.sin(a * 9 + i), q = Math.min(1, a * 6, (1 - a) * 6); s += `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(q)})"><ellipse rx="15" ry="11" transform="rotate(-18)"/>${strich("M13,-3V-58l24,12", 6)}</g>`; }
    setze(this.noten, s);
  },
};

/* ---- 390 Elfmeter ohne Tor -----------------------------------------------
   Anlauf, Schuss, Jubel. Das Bild fährt auf: Der Torwart steht auf der Linie, um ihn herum steht nichts. */
const p43elf = {
  n: 234,
  baue(svg) {
    let g = "";
    for (let i = 0; i < 8; i++) g += tanne(230 + i * 250 + 60 * zufall(i + 3), 742, 250 + 120 * zufall(i + 8));
    g += bande(150, 2090, 850, 130, 310) + rasen("p43elf-r", [[40, 850], [1990, 850], [2314, 1390], [364, 1390]], 60) ;
    // Linien des Strafraums, schräg nach vorn
    const schraeg = (x, y0, y1, d = 24) => weisslinie([[x + (y0 - 850) * 0.6, y0], [x + (y1 - 850) * 0.6, y1], [x + (y1 - 850) * 0.6 + d, y1], [x + (y0 - 850) * 0.6 + d, y0]]);
    g += schraeg(1560, 852, 1387) + weisslinie([[470, 892], [1585, 892], [1594, 908], [479, 908]]) + schraeg(445, 892, 1387);
    g += `<ellipse cx="792" cy="1156" rx="36" ry="13" fill="${WEISS}"/>`;
    // Bodenhülsen: Hier fehlen die Pfosten
    const a = this.a = [1637, 960], b = this.b = [1835, 1290];
    g += [a, b].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="19" ry="8" fill="${INK}"/>`).join("");
    svg.innerHTML = grund("p43elf-r", `<g>${g}</g>`);
    this.w = svg.lastElementChild; this.tor = neu(this.w, ""); this.hu = neu(this.w, ""); this.ba = neu(this.w, ball(44)); this.fi = neu(this.w, ""); this.st = neu(this.w, "");
    this.umriss = torKanten(a, b, 560); this.tiefe = torKanten(a, b, 520).map(q => [q[0] + 170, q[1]]);
  },
  zeige(f) {
    const y = 1130, g = 3.6, AX = 690, schuss = (a, b, w) => ({ blick: 90, beine: [{ fuss: [AX, y] }, { winkel: [a, b], fusswinkel: w }] });
    const P = spiel(f, { wer: "pferdeschwanz", x: 300, y, g, blick: 90, ...MIENE.ernst, arme: hueften(300, y, g) }, [
      [14, "geh", AX, { lauf: true, dauer: 32, schritt: 25 }], [44, 4, { ...schuss(-38, 62, 30), lehne: 10, arme: [{ winkel: [52, 30] }, { winkel: [-46, 20] }] }], [48, 4, { ...schuss(62, 8, -20), lehne: -12, arme: [{ winkel: [-52, 20] }, { winkel: [58, 24] }], ...MIENE.muehe }],
      [56, 9, { lehne: 0, beine: fussstand(AX, y, g, 90), ...MIENE.froh, ...MENSCH.freude(f, { blick: 90 }) }], [118, 9, { ...MIENE.staunt, arme: HAENGT, kopf: { neig: 0 }, huefte: [0, 0] }], [170, 12, { ...MIENE.sorge, arme: anKopf(AX, y, g, 90) }]]);
    setze(this.fi, stelle(P).svg);
    // Ball: flach geschossen, springt zweimal auf, rollt aus
    const t = f - 49, u = anteil(f, 49, 92), bx = t < 0 ? 792 : 792 + 1240 * (1 - Math.pow(1 - u, 2.1)), hoch = t < 0 ? 0 : t < 26 ? 4 * 150 * (t / 26) * (1 - t / 26) : t < 40 ? huepf(f, 75, 14, 46) : huepf(f, 89, 8, 14);
    rollt(this.ba, bx, 1112 - hoch, bx, 44);
    // Der Torwart steht auf der Linie, der Ball läuft davor an seinen Füßen vorbei
    const HX = 1716, HY = 1086, H = spiel(f, { wer: "schiebermuetze", x: HX, y: HY, g, blick: 315, saat: 3, ...MIENE.muehe, arme: BREIT, lehne: 6, huefte: [f < 88 ? 2.2 * Math.sin(f * 0.32) : 0, 4], beine: [-1, 1].map(s => ({ fuss: [HX + s * 13 * g, HY - (s > 0 ? 3 * g : 0)] })) }, [
      [92, 10, { ...MIENE.staunt, huefte: [0, 0], lehne: 0, arme: HAENGT }], [126, 12, { blick: 45, ...MIENE.ratlos }], [138, 9, { arme: ZUCKT }]]);
    setze(this.hu, stelle(H).svg);
    let s = ""; if (t >= 5 && t < 18) for (let j = 0; j < 3; j++) s += strich(`M${r1(bx - 72)},${r1(1112 - hoch + j * 22 - 22)}h${-60 - 30 * (j % 2)}`, 4);
    setze(this.st, s);
    // Wo das Tor stehen müsste
    const p = this.umriss, t2 = this.tiefe, teile = [], kante = (u, v, d) => { const m = Math.round(Math.hypot(v[0] - u[0], v[1] - u[1]) / 46); for (let q = 0; q < m; q++) teile.push([d, ...[0, 0.58].map(o => [mische(u[0], v[0], (q + o) / m), mische(u[1], v[1], (q + o) / m)])]); };
    for (let j = 0; j < 3; j++) kante(p[j], p[j + 1], 10); kante(p[1], t2[1], 5); kante(p[2], t2[2], 5); kante(t2[1], t2[2], 5); kante(t2[2], t2[3], 5); kante(p[3], t2[3], 5);
    setze(this.tor, teile.slice(0, Math.round(teile.length * anteil(f, 142, 26))).map(([d, ...q]) => strich(linie(...q), d)).join(""));
    const e = weg(f, 70, 46); kamera(this.w, mische(790, 1180, e), mische(890, 830, e), mische(1.3, 0.83, e));
  },
};

/* ---- 391 Schiedsrichter am Ball ------------------------------------------
   Der Schiedsrichter pfeift, legt sich den Ball selbst zurecht, läuft an und trifft. Die beiden Spielerinnen sehen zu. */
const p43schiri = {
  n: 222,
  baue(svg) {
    let g = ""; for (let i = 0; i < 7; i++) g += tanne(210 + i * 230 + 50 * zufall(i + 21), 452, 210 + 90 * zufall(i + 30));
    g += bande(110, 1810, 540, 100, 240) + rasen("p43schiri-r", [[24, 540], [1630, 540], [1896, 930], [290, 930]], 44, 23) ;
    g += wolke(500, 130, 1) + wolke(1150, 130, 0.8, 1); g += weisslinie([[1480, 543], [1502, 543], [1766, 927], [1742, 927]]) + weisslinie([[300, 574], [1502, 574], [1512, 588], [310, 588]]) + weisslinie([[290, 574], [312, 574], [554, 927], [530, 927]]);
    g += `<ellipse cx="1010" cy="838" rx="36" ry="13" fill="${WEISS}"/><g></g>`;
    svg.innerHTML = grund("p43schiri-r", g); this.netz = svg.lastElementChild;
    this.sb = neu(svg, ""); this.sa = neu(svg, ""); this.ba = neu(svg, ball(44)); this.sr = neu(svg, ""); this.pf = neu(svg, ""); this.vorn = neu(svg, "");
  },
  zeige(f) {
    const y = 806, g = 3.6, pf = x => ({ zu: [x + 17 * g, y - 77 * g], hand: "faust", ellbogen: 1 }), SX = 906, buecken = { ...MENSCH.beuge(1, 1.05), arme: [{ zu: [968, 768], hand: "offen" }, { zu: [1012, 755], hand: "offen" }] }, rueckt = 14 * weg(f, 54, 5) - 8 * weg(f, 61, 4);
    if (f >= 52 && f < 68) buecken.arme = [{ zu: [968 + rueckt, 768], hand: "offen" }, { zu: [1012 + rueckt, 755], hand: "offen" }];
    const KX = 900, schuss = (a, b, w) => ({ blick: 90, beine: [{ fuss: [KX, y] }, { winkel: [a, b], fusswinkel: w }] });
    const P = spiel(f, { wer: "locken-kurz", x: 740, y, g, blick: 90 }, [
      [4, 8, { arme: [{}, pf(740)], ...MIENE.ernst, mund: "o" }], [24, "geh", SX, { dauer: 24, schritt: 18 }], [44, 9, { ...buecken, ...MIENE.ruhig }], [66, 9, { kopf: { neig: 0 }, kruemme: 0, lehne: 0, huefte: [0, 0], arme: HAENGT }],
      [74, "geh", 640, { dauer: 24, schritt: 24 }], [96, 7, { blick: 90, ...MIENE.ernst, arme: hueften(640, y, g) }], [104, "geh", KX, { lauf: true, dauer: 20, schritt: 25 }],
      [123, 4, { ...schuss(-38, 62, 30), lehne: 10, arme: [{ winkel: [52, 30] }, { winkel: [-46, 20] }] }], [127, 4, { ...schuss(62, 8, -20), lehne: -12, arme: [{ winkel: [-52, 20] }, { winkel: [58, 24] }], ...MIENE.muehe }],
      [135, 8, { lehne: 0, beine: fussstand(KX, y, g, 90), arme: [{}, pf(KX)], mund: "o", augen: "froh", brauen: undefined }], [166, 10, { blick: 0, ...MIENE.froh, ...MENSCH.freude(f) }]]), x = P.x;
    setze(this.sr, stelle(P).svg);
    // Pfeife am Mund, Töne als Striche
    const bl = f >= 10 && f < 25 ? [x + 66, y - 281, 1] : f >= 143 && f < 165 ? [x + 66, y - 281, 1] : null; let s = "";
    if (bl) { const [px, py] = bl, a = ganz(f, 6) / 6; s = `<g transform="translate(${r1(px)} ${r1(py)})">${vieleck([[-6, -9], [26, -9], [26, 3], [14, 3], [14, 14], [-6, 14]], INK, 3)}${[[-26, 1], [0, 1.15], [26, 1]].map(([w, l]) => `<g transform="rotate(${w})">${strich(`M${r1(44 + 26 * a)},-3h${r1(30 * l)}`, 6)}</g>`).join("")}</g>`; }
    setze(this.pf, s);
    // Ball: zweimal zurechtgerückt, dann der Schuss ins Netz
    const t = f - 128, rueck = rueckt, u = anteil(f, 128, 12), fall = anteil(f, 142, 14);
    const bx = t < 0 ? 1000 + rueck : t < 14 ? mische(1006, 1764, u) : mische(1764, 1722, fall), by = t < 0 ? 794 : t < 14 ? 794 - 230 * u - 60 * u * (1 - u) : mische(564, 826, fall * fall) - huepf(f, 156, 10, 26);
    rollt(this.ba, bx, by, bx + (t < 0 ? 0 : t * 6 * (1 - fall)), 44);
    // Tor mit Netz, die Rückwand gibt nach
    const beule = t < 10 ? 0 : 62 * Math.exp(-(t - 10) / 16) * Math.cos((t - 10) * 0.35) + 8 * anteil(f, 138, 6);
    const a = [1530, 616], b = [1672, 842], h = 400, tief = 150, ab = (q, z, d) => { const bx_ = mische(a[0], b[0], q), by_ = mische(a[1], b[1], q), wölb = Math.sin(q * Math.PI) * Math.sin(klemm(z, 0, 1) * Math.PI) * beule; return [bx_ + d * tief + d * wölb * 1.4, by_ - z * h + d * (z > 0.99 ? 34 : 0)]; };
    let netz = ""; for (let q = 0; q <= 8; q++) { netz += kurve([0, 0.2, 0.4, 0.6, 0.8, 1].map(z => ab(q / 8, z, 1))); netz += linie(ab(q / 8, 1, 1), ab(q / 8, 1, 0)); } for (let z = 0; z <= 6; z++) { netz += kurve([0, 0.2, 0.4, 0.6, 0.8, 1].map(q => ab(q, z / 6, 1))); netz += linie(ab(0, z / 6, 0), ab(0, z / 6, 1)); }
    for (let d = 1; d < 4; d++) netz += linie(ab(0, 0, d / 4), ab(0, 1, d / 4)) + linie(ab(0, 1, d / 4), ab(1, 1, d / 4));
    setze(this.netz, strich(netz, 2.2) + strich(linie(ab(0, 0, 0), ab(0, 1, 0)), 20) + strich(linie(ab(0, 0, 0), ab(0, 1, 0)), 12, WEISS));
    const l = [ab(0, 1, 0), ab(1, 1, 0), ab(1, 0, 0)]; let seite = ""; for (let z = 0; z <= 6; z++) seite += linie(ab(1, z / 6, 0), ab(1, z / 6, 1)); for (let d = 1; d <= 4; d++) seite += linie(ab(1, 0, d / 4), ab(1, 1, d / 4));
    setze(this.vorn, strich(seite, 2.2) + strich(linie(...l), 20) + strich(linie(...l), 12, WEISS));
    const A = spiel(f, { wer: "afro", x: 480, y: 852, g, blick: 90, saat: 2, ...MIENE.ruhig }, [[52, 8, MIENE.staunt], [78, "geh", 452, { dauer: 20, schritt: 14, fest: 90 }], [98, 8, { blick: 90 }], [172, 10, { blick: 45, ...MIENE.ratlos, arme: ZUCKT }]]);
    const B = spiel(f, { wer: "zwei-knoten", x: 215, y: 776, g, blick: 90, saat: 5, ...MIENE.ruhig }, [[58, 8, MIENE.staunt], [156, 10, { ...MIENE.sorge, arme: anKopf(215, 776, g, 90) }]]);
    setze(this.sa, stelle(A).svg); setze(this.sb, stelle(B).svg);
  },
};

/* ---- 392 Zwei Trainer ----------------------------------------------------
   Links ruft es vor, rechts zurück. Die Spielerin läuft hin und her, dann dreht sie sich auf der Stelle. Der Ball bleibt liegen. */
const p43trainer = {
  n: 228,
  baue(svg) {
    let g = ""; for (let i = 0; i < 7; i++) g += tanne(230 + i * 235 + 50 * zufall(i + 61), 474, 200 + 90 * zufall(i + 70));
    g += bande(110, 1810, 560, 96, 240) + rasen("p43trainer-r", [[110, 560], [1810, 560], [1870, 960], [50, 960]], 50, 31) ;
    g += weisslinie([[102, 612], [1818, 612], [1820, 627], [100, 627]]) + `<ellipse cx="960" cy="790" rx="560" ry="118" fill="none" stroke="${WEISS}" stroke-width="17"/>`;
    svg.innerHTML = grund("p43trainer-r", g);
    this.rille = neu(svg, ""); this.li = neu(svg, ""); this.re = neu(svg, ""); this.fi = neu(svg, ""); this.kopf = neu(svg, ""); this.ba = neu(svg, ball(42, GRUEN)); schiebe(this.ba, 1120, 872, " rotate(14)"); this.bl = neu(svg, ""); this.br = neu(svg, "");
  },
  zeige(f) {
    const rufL = [14, 62, 100, 128], rufR = [36, 82, 114, 142], letzter = l => l.filter(q => q <= f).pop(), y = 806, g = 3.3;
    // läuft hin und her, dann dreht sie sich mit kleinen Schritten auf der Stelle, immer schneller
    const T = klemm(f - 98, 0, 62), wi = 2.6 * T + (648.8 / 3844) * T * T, trippelt = f >= 98 && f < 160, arg = f * 0.95, kreis_ = b => [-1, 1].map(s => { const w = b * Math.PI / 180, z = -s * Math.sin(w), r = 24 + 12 * weg(f, 104, 20); return { zu: [960 + s * r * Math.cos(w) * g, y - (50 + 5 * Math.sin(f * 0.6 + s) - 0.2 * r * z) * g], hand: "offen", lage: z > 0.3 ? "vorn" : z < -0.3 ? "hinten" : undefined }; });
    const wankt = Math.sin((f - 160) * 0.24) * (1 - weg(f, 186, 14));
    const P = spiel(f, { wer: "dutt", x: 960, y, g }, [
      [16, "geh", [[1210, y], [850, y], [1120, y], [960, y]], { dauer: 82, lauf: true, schritt: 26, kehre: true }],
      ...(f >= 98 ? [[98, 6, { blick: 270 }]] : [])]);
    if (trippelt) { const b = 270 + wi, s = fussstand(960, y, g, b); Object.assign(P, { x: 960, blick: b % 360, arme: kreis_(b).map((q, i) => f < 104 ? { von: {}, nach: q, t: weg(f, 98, 6) } : q), beine: s.map((q, i) => ({ fuss: [q.fuss[0], q.fuss[1] - Math.max(0, Math.sin(arg + i * Math.PI)) * 2.6 * g] })), ...MIENE.staunt }); }
    if (f >= 160) { const u = weg(f, 192, 12); Object.assign(P, { x: 960, blick: 0, beine: fussstand(960, y, g, 0), lehne: 0, vor: 0, huefte: [4 * wankt, 0.6 * Math.abs(wankt)], kopf: { neig: 13 * wankt }, ...(f < 192 ? MIENE.schwindel : MIENE.ratlos), arme: [0, 1].map(i => { const q = { von: { winkel: [58 + (i ? 26 : -26) * wankt, 14], hand: "offen" }, nach: ZUCKT[i], t: u }; return f < 168 ? { von: kreis_(0)[i], nach: q.von, t: weg(f, 159, 9) } : q; }) }); }
    const X = P.x; setze(this.fi, stelle(P).svg);
    // ausgetretene Rille unter den Füßen, sie wächst mit den Drehungen
    const r = weg(f, 104, 60); let s = "";
    if (f >= 98) for (let j = 0; j < 3; j++) { const rx = (58 + j * 26) * mische(0.5, 1, r), l = Math.PI * rx * 1.3; s += `<ellipse cx="960" cy="${y + 12}" rx="${r1(rx)}" ry="${r1(rx * 0.26)}" fill="${j ? "none" : PAPIER}" stroke="${INK}" stroke-width="${3 + j % 2}" stroke-dasharray="${r1(l * 0.55)} ${r1(l * 0.12)}" stroke-dashoffset="${r1(-Math.min(f, 160) * (9 + j * 3))}"/>`; }
    setze(this.rille, s);
    // Drehstriche neben dem Körper, danach Sterne um den Kopf
    let k = ""; if (f >= 112 && f < 160) for (const [h, l] of [[-250, 150], [-160, 170], [-70, 150]]) { const o = ganz(f * 23 + h, 60); k += strich(`M${r1(X - l + 10)},${y + h + o * 0.1}q${l - 10},${46} ${2 * l - 20},0`, 3.4); }
    if (f >= 164) for (let j = 0; j < 3; j++) { const a = Math.min(f, 216) * 0.13 + j * PI2 / 3, sx = X + 118 * Math.cos(a), sy = y - 408 + 24 * Math.sin(a), p = []; for (let m = 0; m < 10; m++) { const rr = m % 2 ? 8 : 20, w = m * Math.PI / 5 - Math.PI / 2; p.push([sx + rr * Math.cos(w), sy + rr * Math.sin(w)]); } k += vieleck(p, WEISS, 3.4); }
    setze(this.kopf, k);
    // Trainer und ihre Rufe: ein Pfeil in der Blase, er stößt bei jedem Ruf an
    for (const [g, b, l, key, x, bx, vz] of [[this.li, this.bl, rufL, "l", 265, 500, 1], [this.re, this.br, rufR, "r", 1655, 1420, -1]]) {
      const a = letzter(l), t = a === undefined ? 0 : f - a;
      const T0 = l[0], stoss = a === undefined ? 0 : Math.sin(Math.PI * anteil(f, a, 11)), hoch = weg(f, T0, 9), q = { winkel: [mische(74, 90, stoss), 10 - 10 * stoss], hand: "zeigen" }, arme = vz > 0 ? [{}, { von: {}, nach: q, t: hoch }] : [{ von: {}, nach: q, t: hoch }, {}];
      setze(g, stelle({ wer: vz > 0 ? "halbglatze" : "lang-gewellt", x, y: 828, g: 3.65, blick: vz > 0 ? 45 : 315, beine: fussstand(x, 828, 3.65, vz > 0 ? 45 : 315), lid: MENSCH.lid(f, vz + 3), lehne: 3 + 6 * stoss, huefte: [vz * 1.5 * stoss, 0], ...(a === undefined ? MIENE.ernst : MIENE.ruft), arme }).svg);
      zeig(b, a !== undefined); if (a === undefined) continue;
      const s0 = l[0] === a ? weg(f, a, 9) : 1 + 0.14 * Math.sin(Math.PI * anteil(f, a, 9)), w = 14 * Math.sin(Math.PI * anteil(f, a, 9)) * vz;
      setze(b, `<path d="${vz > 0 ? "M-150,-88H150V78H-40L-128,140L-96,78H-150Z" : "M-150,-88H150V78H96L128,140L40,78H-150Z"}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><g transform="translate(${r1(w)} -5) scale(${vz} 1)"><polygon points="-100,-19 14,-19 14,-56 104,0 14,56 14,19 -100,19"/></g>`);
      schiebe(b, bx, 270, ` translate(${-vz * 128} 140) scale(${s0.toFixed(3)}) translate(${vz * 128} -140)`);
    }
  },
};

/* ---- 425 Wippe -----------------------------------------------------------
   Links liegt ein Berg Akten, rechts hängt eine Person in der Luft. Zwei steigen dazu, die Wippe kippt, der Berg rutscht ab. */
const akte = (b, h) => rechteck(-b / 2, -h, b, h) + strich(`M${-b / 2 + 14},${-h}V0M${-b / 2 + 26},${-h * 0.68}H${b / 2 - 16}M${-b / 2 + 26},${-h * 0.34}H${b / 2 - 34}`, 3);
const p43wippe = {
  n: 232,
  baue(svg) {
    let g = "";
    // Spielplatz: Zaun, Bäume, Klettergerüst
    for (let i = 0; i < 5; i++) g += tanne(210 + i * 350 + 70 * zufall(i + 91), 640, 300 + 110 * zufall(i + 97));
    for (let i = 0; i < 34; i++) { const x = 118 + i * 50; g += vieleck([[x, 640], [x, 548], [x + 18, 526], [x + 36, 548], [x + 36, 640]], WEISS, 2.6); } g += rechteck(110, 566, 1700, 13, WEISS, 2.6) + rechteck(110, 612, 1700, 13, WEISS, 2.6);
    g += vieleck([[110, 640], [1810, 640], [1900, 930], [20, 930]], WEISS, 5) + rechteck(20, 930, 1880, 22, WEISS, 5) + halme(16, 80, 1840, 672, 730, 25) + halme(12, 60, 1860, 890, 920, 5);
    svg.innerHTML = grund("p43wippe-r", g);
    this.bock = neu(svg, vieleck([[884, 838], [944, 622], [976, 622], [1036, 838]], WEISS, 7) + `<polygon points="966,626 975,626 1031,834 996,834" fill="${INK}"/>` + rechteck(862, 830, 196, 20, WEISS, 7));
    this.br = neu(svg, ""); this.akten = []; this.a = neu(svg, ""); this.b = neu(svg, ""); this.c = neu(svg, "");
    // Aktenberg auf dem linken Ende: Ort auf dem Brett (längs, Höhe), danach Ort auf dem Boden
    const reihen = [[-690, 4], [-690 + 24, 4], [-690 + 60, 3], [-690 + 84, 3], [-690 + 130, 2], [-690 + 150, 2], [-690 + 205, 1]], ziel = [[110, 0], [225, 0], [340, 0], [455, 0], [570, 0], [168, 1], [282, 1], [398, 1], [512, 1], [225, 2], [340, 2], [455, 2], [282, 3], [398, 3], [690, 0], [340, 4], [110, 1.0], [630, 1], [570, 2]];
    let i = 0; reihen.forEach(([s0, n], r) => { for (let j = 0; j < n; j++, i++) { const z = ziel[i % ziel.length]; this.akten.push({ g: neu(svg, akte(106, 54)), s: s0 + 53 + j * 110, h: r * 56, x: z[0] + 10 * zufall(i), y: 846 - z[1] * 55, w: (zufall(i + 40) - 0.5) * 14, r }); } });
  },
  winkel(f) {                                                     // Neigung des Bretts in Grad, negativ: rechts oben
    const A = 16.2, wackelt = t => t < 0 ? 0 : 3.4 * Math.exp(-t / 9) * Math.sin(t * 0.55);
    if (f < 124) return -A + Math.max(0, wackelt(f - 80)) + (f < 80 ? 0.5 * (1 + Math.sin(f * 0.16)) * 0.6 : 0);
    const u = anteil(f, 124, 15); return u < 1 ? -A + 2 * A * u * u : A - Math.abs(huepf(f, 139, 9, 2.6)) - Math.abs(huepf(f, 148, 6, 0.8));
  },
  zeige(f) {
    const w = this.winkel(f) * Math.PI / 180, c = Math.cos(w), s = Math.sin(w), P = (l, h) => [960 + l * c + h * s, 620 + l * s - h * c], grad = w * 57.3;
    setze(this.br, vieleck([P(-730, 15), P(730, 15), P(730, -15), P(-730, -15)], INK, 7) + strich(linie(P(-712, 5), P(712, 5)), 4, WEISS) + vieleck([P(604, 27), P(712, 27), P(712, 15), P(604, 15)], WEISS, 6) + kreis(960, 620, 17, WEISS, 7) + strich(linie(P(592, 15), P(592, 96)), 12) + strich(linie(P(568, 96), P(616, 96)), 14));
    // Wer sitzt: Hände am Griff, die Beine baumeln und setzen unten auf
    const g = 2.6, unten = weg(f, 128, 10), auf = P(592, 96), S = P(652, 27), b = [0, 1].map(i => 9 * Math.sin(f * 0.17 + i * 1.3) * (1 - unten));
    const A = spiel(f, { wer: "dutt", x: S[0], y: S[1] + 60, g, blick: 270, sitz: S, lehne: 6 - grad * 0.2, arme: [0, 1].map(i => ({ zu: [auf[0] + (i ? 10 : -10), auf[1]], hand: "faust" })), beine: [0, 1].map(i => ({ winkel: [mische(74, 84, unten) + b[i] * 0.4, mische(74, 40, unten) + b[i]] })), ...MIENE.sorge }, [
      [80, 6, MIENE.staunt], [96, 8, MIENE.sorge], [122, 6, MIENE.staunt], [158, 9, { ...MIENE.froh, arme: MENSCH.freude(f, { blick: 270 }).arme }]]);
    setze(this.a, stelle(A).svg);
    // Zwei kommen von rechts, springen ans Brett, ziehen sich hoch und stehen auf
    for (const [o, wer, ab, los, l, k] of [[this.b, "runde-brille", 4, 48, 100, 0], [this.c, "afro", 34, 82, 262, 1]]) {
      const bodenY = 838, H = [P(l - 13, 15), P(l + 13, 15)], M = P(l, 15), x1 = M[0] + 4 * g, griff = H.map(h => ({ zu: h, hand: "faust", lage: "vorn" }));
      const fest = { x: M[0] + 4 * g, y: M[1], beine: [-1, 1].map(s => ({ fuss: P(l + 4 * g + s * 8 * g, 15) })) }, fern = 86 * g;
      const Q = spiel(f, { wer, x: 2060, y: bodenY, g, blick: 270, saat: k + 4, ...MIENE.ruhig }, [
        [ab, "geh", x1, { dauer: los - ab, schritt: 19 }], [los, 5, { huefte: [0, 6], lehne: 12, arme: [{ winkel: [-34, 10] }, { winkel: [-34, 10] }], seh: [0, -0.7], ...MIENE.muehe }],
        [los + 5, 8, { huefte: [0, 0], lehne: 0, y: M[1] + fern, arme: griff, beine: [0, 1].map(i => ({ fuss: [x1 + (i ? 3 : 7) * g, M[1] + fern - (i ? 3 : 0) * g], winkel: 26 })) }],
        [los + 14, 8, { y: M[1] + 27 * g, seh: [0, 0], beine: [0, 1].map(i => ({ fuss: [x1 + (i ? 4 : 9) * g, M[1] + 27 * g - (i ? 2 : 0) * g], winkel: 24 })) }],
        [los + 22, 8, { ...fest, huefte: [5, 14], lehne: 40, kruemme: 26 }], [los + 30, 8, { ...fest, huefte: [0, 0], lehne: 0, kruemme: 0, arme: HAENGT, ...MIENE.ruhig }],
        [122, 6, { ...fest, huefte: [0, 4], lehne: grad * 0.3, arme: [{ winkel: [62 + 10 * Math.sin(f * 0.5), 12], hand: "offen" }, { winkel: [-58 + 10 * Math.sin(f * 0.5 + 1), 10], hand: "offen" }], ...MIENE.staunt }],
        [148, 8, { ...fest, huefte: [0, 0], lehne: 0, arme: HAENGT }], [162 + 6 * k, 9, { ...fest, ...MIENE.froh, ...MENSCH.freude(f + 8 * k, { blick: 270 }) }]]);
      setze(o, stelle(Q).svg);
    }
    // Akten: liegen auf, dann vom hochschnellenden Ende geworfen; jede in eigenem Bogen
    const T = 135;
    this.akten.forEach((k, i) => {
      const ruckel = f >= 80 && f < 102 ? huepf(f, 80 + k.r, 8, 5) : 0, start = T + (6 - k.r) * 0.72;
      if (f < start) { const [x, y] = P(k.s, 13 + k.h + ruckel); schiebe(k.g, x, y, ` rotate(${r1(grad)})`); return; }
      const w0 = this.winkel(start) * Math.PI / 180, x0 = 960 + k.s * Math.cos(w0) + (13 + k.h) * Math.sin(w0), y0 = 620 + k.s * Math.sin(w0) - (13 + k.h) * Math.cos(w0), G = 1.9, vy = -13 - 3 * zufall(i + 7), t = f - start;
      const lang = (-vy + Math.sqrt(vy * vy + 2 * G * Math.max(k.y - y0, 1))) / G, u = Math.min(t / lang, 1), nach = u < 1 ? 0 : huepf(f, start + lang, 6, 9);
      schiebe(k.g, mische(x0, k.x, u), u < 1 ? y0 + vy * t + G * t * t / 2 : k.y - nach, ` rotate(${r1(mische(w0 * 57.3, k.w - 360 * (zufall(i + 3) > 0.5 ? 1 : 0), u))} 0 -27)`);
    });
  },
};

/* ---- 426 Schaukel --------------------------------------------------------
   Drei kräftige Schübe gegen den Schwung bremsen nur. Dann ein kleiner im Umkehrpunkt, und die Schaukel schwingt. */
const p43schaukel = {
  n: 258,
  baue(svg) {
    let g = ""; for (let i = 0; i < 6; i++) g += tanne(170 + i * 290 + 60 * zufall(i + 121), 650, 280 + 130 * zufall(i + 127));
    g += vieleck([[90, 650], [1830, 650], [1900, 930], [20, 930]], WEISS, 5) + rechteck(20, 930, 1880, 22, WEISS, 5) + `<polygon points="650,730 1500,730 1580,890 570,890" fill="url(#p43schaukel-r)" stroke="${INK}" stroke-width="3.8"/>` + halme(9, 80, 380, 690, 900, 35) + halme(6, 1720, 1850, 690, 900, 38);
    // Rutsche hinten rechts
    g += `<g transform="translate(1905 640) scale(.85) translate(-1905 -640)">` + vieleck([[1560, 640], [1586, 360], [1604, 360], [1578, 640]]) + vieleck([[1640, 640], [1640, 360], [1658, 360], [1658, 640]]) + [0, 1, 2, 3, 4].map(i => rechteck(1580 - i * 4 + 6, 400 + i * 48, 62 + i * 3, 10, WEISS, 3)).join("") + rechteck(1572, 346, 100, 16) + vieleck([[1658, 350], [1850, 610], [1905, 610], [1905, 634], [1836, 634], [1646, 374]]) + `</g>`;
    // Gerüst: zwei Böcke, einer hinter und einer vor der Schaukel, oben verbunden durch den Balken; die Schaukel hängt in der Mitte des Balkens
    const bock = (x, y, w) => strich(`M${x - 548},${y + 720}L${x},${y}L${x + 548},${y + 720}M${x - 107},${y + 140}H${x + 107}`, w) + [-548, 548].map(d => strich(`M${x + d - 26},${y + 720}h52`, w)).join("");
    g += bock(1142, 74, 14);
    svg.innerHTML = grund("p43schaukel-r", g);
    this.fi = neu(svg, ""); this.an = neu(svg, ""); this.zei = neu(svg, "");
    neu(svg, strich("M1018,150L1142,74", 24) + [[-20, 12], [20, -12]].map(([a, b]) => rechteck(1080 + a - 9, 112 + b - 17, 18, 34, WEISS, 3) + kreis(1080 + a, 112 + b + 24, 8, WEISS, 4)).join("") + bock(1018, 150, 18));
  },
  winkel(f) {                                                    // Grad, positiv: nach rechts, weg vom Anschubser
    if (f < 126) { const t = f % 42; return t < 26 ? 9 * Math.sin(t / 26 * Math.PI * 1.62) : (t < 28 ? mische(-7.5, 3, (t - 26) / 2) : 3.4 * Math.exp(-(t - 28) / 5) * Math.cos((t - 28) * 1.15)); }
    if (f < 162) return -8 * (1 - Math.cos((f - 126) / 36 * Math.PI)) / 2;
    const t = Math.min(f, 246) - 162; return -mische(8, 27, Math.pow(anteil(t, 0, 84), 1.5)) * Math.cos(t / 56 * PI2);
  },
  zeige(f) {
    const w = this.winkel(f), L = 604, px = 1080, py = 112, g = 3.3, B_ = (u, v, wi = w) => { const a = wi * Math.PI / 180; return [px + u * Math.cos(a) + (L - v) * Math.sin(a), py - u * Math.sin(a) + (L - v) * Math.cos(a)]; };
    const v = (this.winkel(f + 1) - this.winkel(f - 1)) / 2, t = f % 42, stoss = f < 126 && t >= 26, vor = f < 164 ? 0.3 + w / 30 : klemm(0.5 + (f < 246 ? v * 0.24 : 0) + w / 80, 0, 1), ruck = stoss ? Math.exp(-(t - 26) / 6) : 0;
    // Zwei Seile, jedes an seiner Schelle: das hintere läuft hinter der Schaukelnden, das vordere vor ihr. Jede Hand hält ihr Seil
    const T = [[20, -12], [-20, 12]], bieg = 16 * ruck * Math.sin((t - 26) * 1.3), B2 = (i, u, v) => { const q = B_(u, v); return [q[0] + T[i][0], q[1] + T[i][1]]; }, seil = i => { const o = [px + T[i][0], py + T[i][1] + 32], u = B2(i, 12, 0), m = [(o[0] + u[0]) / 2 + bieg, (o[1] + u[1]) / 2]; return strich(`M${ecken([o])}Q${ecken([m])} ${ecken([u])}`, 7); };
    const brett = vieleck([B2(1, -100, 0), B2(0, -100, 0), B2(0, 46, 0), B2(0, 46, -13), B2(1, 46, -13), B2(1, -100, -13)], INK, 4) + strich(linie(B2(1, -96, 0), B2(1, 46, 0), B2(0, 42, 0)), 2.6, WEISS);
    const Q = { wer: "zwei-flechtzoepfe", x: B_(-58, 0)[0], y: B_(0, 0)[1] + 80, g, blick: 90, saat: 3, sitz: B_(-58, 12), lehne: -w - 8 - 10 * (vor - 0.4) + 9 * ruck, kopf: { neig: 6 - 12 * ruck }, ...(f >= 170 ? MIENE.froh : ruck > 0.25 ? MIENE.muehe : { ...MIENE.ruhig, mund: "gerade" }),
      beine: [0, 1].map(i => ({ winkel: [mische(78, 92, vor) + w - 4 * i, mische(88, 16, vor) + 5 * i] })), arme: [{ zu: B2(1, 12, 100), hand: "faust" }, { zu: B2(0, 12, 100), hand: "faust" }], hinten: seil(0) + brett, ding: seil(1), haelt: true };
    setze(this.fi, stelle(Q).svg);
    // Anschubsen: Die Hände liegen am Rücken der Sitzenden, die Füße bleiben stehen
    const ruecken = (wi, h = 104) => B_(-104, h, wi), y = 834, FX = ruecken(-7.5)[0] - 27 * g, hin = [{ zu: ruecken(w, 92), hand: "offen" }, { zu: ruecken(w, 116), hand: "offen" }], bereit = [{ winkel: [34, 92], hand: "offen" }, { winkel: [40, 94], hand: "offen" }], A = [];
    for (let k = 0; k < 3; k++) { const o = k * 42; A.push([o + 21, 5, { arme: hin, lehne: 10, huefte: [2, 1], ...MIENE.muehe }], [o + 28, 5, { arme: [{ winkel: [70, 40], hand: "offen" }, { winkel: [82, 44], hand: "offen" }], lehne: -13, huefte: [-3, 1.5], ...MIENE.staunt }], [o + 36, 7, { arme: k < 2 ? bereit : HAENGT, lehne: 0, huefte: [0, 0], ...MIENE.ernst }]); }
    const P = spiel(f, { wer: "schirmmuetze", x: FX, y, g, blick: 90, ...MIENE.ernst, arme: bereit }, [...A,
      [126, 9, { ...MIENE.ratlos, arme: [{ zu: [FX - 13 * g, y - 88 * g], hand: "offen" }, {}] }], [144, 8, { ...MIENE.ruhig, brauen: "hoch", arme: HAENGT }], [153, 7, { arme: [hin[0], {}], lehne: 5 }], [162, 6, { arme: [{ zu: ruecken(Math.min(w, -3), 92), hand: "offen" }, {}], lehne: 8, mund: "laecheln" }],
      [169, 8, { lehne: 0, arme: HAENGT, brauen: undefined }], [174, "geh", 392, { dauer: 54, schritt: 17, fest: 90 }], [230, 10, { ...MIENE.froh }]]);
    setze(this.an, stelle(P).svg);
    // Wucht der falschen Schübe als Zacken, der richtige als ein kleiner Strichkranz
    let s = ""; const [zx, zy] = ruecken(w); if (stoss && t < 31) { const q = 1 + (t - 26) * 0.05, p = []; for (let k = 0; k < 14; k++) { const r = k % 2 ? 26 : 62, b = k * PI2 / 14; p.push([zx - 8 + r * q * Math.cos(b), zy + r * q * Math.sin(b)]); } s = vieleck(p, WEISS, 4.4); }
    if (f >= 162 && f < 174) { const q = f - 162, [zx, zy] = ruecken(this.winkel(162)); for (let k = 0; k < 6; k++) { const b = k * PI2 / 6 + 0.3; s += strich(linie([zx + (34 + q * 3) * Math.cos(b), zy + (34 + q * 3) * Math.sin(b)], [zx + (50 + q * 3.6) * Math.cos(b), zy + (50 + q * 3.6) * Math.sin(b)]), 6, INK); } }
    setze(this.zei, s);
  },
};

/* ---- 427 Schach gegen sich selbst ----------------------------------------
   Ein Zug, um den Tisch laufen, der Gegenzug, zurück, der nächste Zug: gewonnen. Gegenüber steht niemand. */
const FIGUREN = {
  turm: "M-28,0H28V-14H20L17,-72H-17L-20,-14H-28ZM-25,-72H25V-104H13V-94H6V-104H-6V-94H-13V-104H-25Z",
  dame: "M-30,0H30V-14H20L11,-84H-11L-20,-14H-30ZM-18,-84H18V-94H-18ZM-20,-94L-30,-134L-13,-114L0,-142L13,-114L30,-134L20,-94Z",
  koenig: "M-32,0H32V-14H22L13,-94H-13L-22,-14H-32ZM-21,-94H21V-105H-21ZM-19,-105L-27,-140H27L19,-105ZM-5,-140V-150H-15V-160H-5V-172H5V-160H15V-150H5V-140Z",
};
const stein = (art, dunkel) => `${dunkel ? `<path d="${FIGUREN[art]}" fill="none" stroke="${WEISS}" stroke-width="13" stroke-linejoin="round"/>` : ""}<path d="${FIGUREN[art]}" fill="${dunkel ? INK : WEISS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + (dunkel ? strich({ turm: "M-14,-30H14M-14,-60H14", dame: "M-14,-28H14M-11,-74H11", koenig: "M-16,-28H16M-13,-82H13" }[art], 3, WEISS) : "");
const p43schach = {
  n: 250,
  baue(svg) {
    let g = "";
    // Park: Hecke, Bäume, Laternen
    for (let i = 0; i < 7; i++) g += tanne(190 + i * 250 + 50 * zufall(i + 151), 560, 330 + 120 * zufall(i + 157));
    g += rechteck(150, 540, 1620, 90, "url(#p43schach-r)", 4) + vieleck([[110, 630], [1810, 630], [1900, 950], [20, 950]], WEISS, 5) + rechteck(20, 950, 1880, 22, WEISS, 5);
    const LY = u => 630 + 320 * u * (0.55 + 0.45 * u), LX_ = (q, yy) => 960 + (q - 0.5) * 2 * mische(850, 940, (yy - 630) / 320); for (let i = 1; i < 5; i++) g += strich(linie([LX_(0, LY(i / 5)), LY(i / 5)], [LX_(1, LY(i / 5)), LY(i / 5)]), 1.8);
    for (let i = 0; i < 5; i++) for (let j = 1; j < 10; j++) { const q = (j + (i % 2) * 0.5) / 10, a = LY(i / 5), b = LY((i + 1) / 5); if (q < 1) g += strich(linie([LX_(q, a), a], [LX_(q, b), b]), 1.8); }
    svg.innerHTML = grund("p43schach-r", g);
    this.fi = neu(svg, "");
    // Tisch mit Brett in Schrägsicht: Feld (s, r), s 0..8 nach rechts, r 0..5 nach vorn
    const F = this.F = (s, r) => [mische(735, 1185, s / 6) + (s / 6 - 0.5) * r * 24, 584 + r * 26];
    let t = rechteck(716, 640, 22, 104) + rechteck(1182, 640, 22, 104) + rechteck(660, 750, 30, 150) + rechteck(1230, 750, 30, 150) + vieleck([[690, 562], [1230, 562], [1284, 734], [636, 734]]) + rechteck(636, 734, 648, 28);
    for (let r = 0; r < 5; r++) for (let s = 0; s < 6; s++) t += `<polygon points="${ecken([F(s, r), F(s + 1, r), F(s + 1, r + 1), F(s, r + 1)])}" fill="${(r + s) % 2 ? "url(#p43schach-r)" : WEISS}" stroke="${INK}" stroke-width="1.8"/>`;
    t += strich(linie(F(0, 0), F(6, 0), F(6, 5), F(0, 5)) + "Z", 4);
    this.ti = neu(svg, t); this.br = neu(svg, "");
    // [Art, dunkel, Feld, Reihe]
    this.steine = [["koenig", 0, 2.4, 0.3], ["turm", 0, 1.3, 0.9], ["dame", 0, 0.1, 3.9], ["turm", 1, 5.9, 2.4], ["koenig", 1, 3.15, 3.9]].map(([a, d, s, r]) => ({ a, d, s, r, g: neu(this.br, stein(a, d)) }));
  },
  zeige(f) {
    const g = 3.6, LX = 560, RX = 1362, y = 822, hinten = 690;
    // Züge: Die Hand greift die Figur, hebt sie und setzt sie ein Feld weiter. [Zug ab, Zug bis, Figur, Feld davor, danach]
    const DS = [0.1, 0.55, 1.0], TS = [5.9, 5.45], ZUG = [[20, 30, 0, DS[0], DS[1]], [92, 101, 1, TS[0], TS[1]], [156, 167, 0, DS[1], DS[2]]], jetzt = [DS[0], TS[0]], hub = [0, 0]; let haelt = -1;
    for (const [an, zu, was, s0, s1] of ZUG) if (f >= an) { jetzt[was] = mische(s0, s1, weg(f, an, zu - an)); hub[was] = 26 * Math.sin(Math.PI * anteil(f, an, zu - an)); if (f < zu + 2) haelt = was; }
    const k = anteil(f, 170, 13), kipp = k * k * 88 - (f > 183 ? huepf(f, 183, 7, 7) : 0), H = [0, 1].map(was => { const [a, b] = this.F(jetzt[was], (was ? 2.4 : 3.9) + 0.35); return [a, b - hub[was] - (was ? 84 : 112)]; });
    const greift = (was, l) => ({ lehne: l, kruemme: 10, arme: was ? [{ zu: H[1], hand: "offen", lage: "vorn" }, {}] : [{}, { zu: H[0], hand: "offen", lage: "vorn" }], seh: [0, 0.4] }), auf = { lehne: 0, kruemme: 0, arme: HAENGT };
    const P = spiel(f, { wer: "runde-brille", x: LX, y, g, blick: 90, ...MIENE.ernst, arme: [{}, { winkel: [38, 128] }] }, [
      [9, 10, greift(0, 17)], [32, 9, auf], [42, "geh", [[600, hinten + 10], [660, hinten], [1262, hinten], [1322, hinten + 10], [RX, y]], { lauf: true, dauer: 40, schritt: 27 }], [82, 9, { blick: 270, ...greift(1, 17) }], [103, 8, auf],
      [112, "geh", [[1322, hinten + 10], [1262, hinten], [660, hinten], [600, hinten + 10], [LX, y]], { lauf: true, dauer: 35, schritt: 27 }], [147, 9, { blick: 90, ...greift(0, 24) }], [168, 9, { ...auf, ...MIENE.staunt }],
      [182, 9, { blick: 45, ...MIENE.froh, ...MENSCH.freude(f, { blick: 45 }) }], [208, 9, { blick: 90, ...MIENE.staunt, arme: HAENGT, kopf: { neig: 0 }, huefte: [0, 0] }], [226, 9, { blick: 45, ...MIENE.ratlos, arme: ZUCKT }]]);
    setze(this.fi, stelle(P).svg); this.lupf = haelt < 0 ? null : [haelt, hub[haelt], true];
    this.steine.forEach((q, j) => {
      let s = q.s, r = q.r, hoch = 0, dreh = 0;
      if (j === 2) { s = jetzt[0]; if (this.lupf && !this.lupf[0]) hoch = this.lupf[1]; }
      if (j === 3) { s = jetzt[1]; if (this.lupf && this.lupf[0]) hoch = this.lupf[1]; }
      if (j === 4) dreh = kipp;
      const [px, py] = this.F(s, r + 0.35); schiebe(q.g, px, py - hoch, ` rotate(${r1(dreh)} 28 0)`); q.o = py;
      if (j === 2) { const p = q.g.firstElementChild, c = f >= 168 ? GRUEN : WEISS; if (p.getAttribute("fill") !== c) p.setAttribute("fill", c); }
    });
    const held = this.lupf && this.lupf[2] ? this.steine[this.lupf[0] ? 3 : 2] : null; if (!this.oben) this.oben = neu(this.br.parentNode, ""); if (held && held.g.parentNode !== this.oben) this.oben.append(held.g);
    this.steine.filter(q => q !== held).sort((a, b) => a.o - b.o).forEach((q, j) => { if (this.br.children[j] !== q.g) this.br.insertBefore(q.g, this.br.children[j]); });
    // Neben dem Tisch reicht der Arm über Brett und Figuren, dahinter verdeckt der Tisch die Person
    const vorn = P.y > 760; if (vorn ? this.br.nextSibling !== this.fi : this.fi.nextSibling !== this.ti) this.ti.parentNode.insertBefore(this.fi, vorn ? this.br.nextSibling : this.ti);
    // Aufschlag des Königs
    if (!this.auf) this.auf = neu(this.br.parentNode, "");
    const [ax, ay] = this.F(5.5, 4); setze(this.auf, f >= 182 && f < 192 ? [-50, -10, 30].map(w => `<g transform="translate(${r1(ax + 20)} ${r1(ay - 20)}) rotate(${w})">${strich(`M${40 + (f - 182) * 4},0h26`, 5)}</g>`).join("") : "");
  },
};

/* ---- 428 Papierdrachen ---------------------------------------------------
   Losgelassen trudelt der Drachen zu Boden. Erst als jemand die Schnur hält, steigt er. */
const p43drachen = {
  n: 228,
  baue(svg) {
    let g = wolke(1480, 190, 1.2) + wolke(330, 170, 0.9, 1);
    g += tanne(250, 740, 210) + tanne(1010, 740, 170) + tanne(1690, 740, 240) + tanne(1580, 740, 180);
    g += vieleck([[100, 734], [1820, 734], [1900, 940], [20, 940]], WEISS, 5) + rechteck(20, 940, 1880, 22, WEISS, 5);
    svg.innerHTML = grund("p43drachen-r", g); this.gras = neu(svg, ""); this.wind = neu(svg, ""); this.sch = neu(svg, ""); this.a = neu(svg, ""); this.dr = neu(svg, ""); this.b = neu(svg, ""); this.ro = neu(svg, "");
    let gr = []; for (let i = 0; i < 34; i++) gr.push([70 + 1780 * zufall(i + 211), 770 + 150 * zufall(i + 251)]); this.halm = gr;
  },
  zeige(f) {
    const AX = 430, y = 846, g = 2.9, BX = 1290;
    // Drachen: in den Händen, trudelt in Schleifen, liegt, steigt am Zug der Schnur
    let x, yy, w;
    if (f < 18) [x, yy, w] = [AX + 106, 556 + 3 * Math.sin(f * 0.5), 14 + 3 * Math.sin(f * 0.6)];
    else if (f < 80) { const u = (f - 18) / 62; x = AX + 106 + 342 * u - 105 * Math.sin(u * Math.PI * 3) * (1 - u * 0.45); yy = 556 - 200 * Math.sin(Math.min(u * 3.4, 1) * Math.PI) * (u < 0.294 ? 1 : 0) + 260 * Math.max(0, (u - 0.2) / 0.8) ** 1.7; w = 14 + 620 * u ** 1.25; }
    else if (f < 122) { [x, yy, w] = [AX + 448, 816, 634]; }
    else { const u = weg(f, 122, 52), v = anteil(f, 122, 52); x = mische(AX + 448, 800, u) + 60 * Math.sin(v * Math.PI * 2) * (1 - v) + 14 * Math.sin((f - 122) * 0.11) * v; yy = mische(816, 250, u) + 12 * Math.sin((f - 122) * 0.17) * v; w = mische(634, 720 + 22, weg(f, 122, 18)) + 7 * Math.sin((f - 122) * 0.15) * v; }
    const flach = f >= 76 && f < 122 ? mische(1, 0.42, anteil(f, 76, 5)) : f >= 122 ? mische(0.42, 1, anteil(f, 122, 9)) : 1;
    // Schwanz: eine Welle hinter der unteren Spitze
    const wr = w * Math.PI / 180, P = (a, b) => [x + a * Math.cos(wr) - b * Math.sin(wr), yy + (a * Math.sin(wr) + b * Math.cos(wr)) * flach], s0 = P(0, 138), sw = [s0], zug = f >= 122 ? [-0.55, 1] : f < 18 ? [-0.35, 1] : f < 80 ? [mische(-0.35, Math.sin(wr) * 0.4 + 0.3, weg(f, 18, 14)) - 0.9 * Math.sin(Math.PI * weg(f, 18, 14)), mische(1, -1 + 0.7 * anteil(f, 18, 62), weg(f, 18, 14))] : null;
    let sch = ""; for (let j = 1; j <= 9; j++) { if (zug) { const l = Math.hypot(...zug), q = 13 * Math.sin(j * 0.95 - f * 0.45) * Math.min(j / 3, 1); sw.push([s0[0] + zug[0] / l * j * 24 + q * zug[1] / l, s0[1] + zug[1] / l * j * 24 - q * zug[0] / l]); } else sw.push([s0[0] - j * 21, 838 + 9 * Math.sin(j * 1.3)]); }
    for (let j = 1; j < sw.length; j++) sw[j][1] = Math.min(sw[j][1], 862);
    sch += strich(kurve(sw), 3.8); for (const j of [3, 5, 7, 9]) { const q = sw[j], v = [q[0] - sw[j - 1][0], q[1] - sw[j - 1][1]], b = Math.atan2(v[1], v[0]) * 57.3; sch += `<g transform="translate(${r1(q[0])} ${r1(q[1])}) rotate(${r1(b)})">${vieleck([[0, 0], [-11, -19], [11, -19]], INK, 2)}${vieleck([[0, 0], [-11, 19], [11, 19]], INK, 2)}</g>`; }
    const k = [P(0, -112), P(84, -22), P(0, 138), P(-84, -22)], m = P(0, -22);
    setze(this.dr, sch + vieleck(k, WEISS, 5) + `<polygon points="${ecken([k[0], k[1], m])}" fill="url(#p43drachen-r)"/><polygon points="${ecken([k[2], k[3], m])}" fill="url(#p43drachen-r)"/>` + strich(linie(k[0], k[2]) + linie(k[1], k[3]), 3.4) + vieleck(k, "none", 5));
    // Rolle mit der Schnur: liegt grün im Gras, wird aufgehoben und mit beiden Händen gehalten
    const heb = weg(f, 101, 13), zieh = weg(f, 114, 12), LIEGT = [BX - 27 * g, y - 8], BRUST = [BX - 23 * g + 10 * g * zieh, y - 46 * g - 3 * g * zieh], R = punkt(LIEGT, BRUST, heb), dr = -20 * heb, c = Math.cos(dr / 57.3), s_ = Math.sin(dr / 57.3), an = d => [R[0] + d * c, R[1] + d * s_];
    const rolle = `<g transform="translate(${r1(R[0])} ${r1(R[1])}) rotate(${r1(dr)})">${rechteck(-46, -5, 92, 10, WEISS, 4)}${rechteck(-20, -18, 40, 36, GRUEN, 5)}${strich("M-8,-18V18M4,-18V18", 3)}</g>`, fasst = [{ zu: an(-36), hand: "faust" }, { zu: an(36), hand: "faust" }];
    const A = spiel(f, { wer: "bommelmuetze", x: AX, y, g, blick: 90, ...MIENE.froh, mund: "laecheln", augen: "punkt", seh: [0.3, -0.6], arme: [{ zu: P(-60, 40), hand: "offen" }, { zu: P(-20, 100), hand: "offen" }] }, [
      [16, 8, { arme: [{ winkel: [96, 14], hand: "offen" }, { winkel: [112, 10], hand: "offen" }], ...MIENE.staunt, seh: [0, -0.7] }], [44, 14, { ...MIENE.sorge, seh: [0, 0.6], arme: HAENGT }], [138, 14, { ...MIENE.staunt, seh: [0, -0.7], kopf: { neig: -8 } }], [182, 9, { ...MIENE.froh, seh: [0, 0], ...MENSCH.freude(f, { blick: 90 }) }]]);
    setze(this.a, stelle(A).svg);
    const buck = MENSCH.beuge(1, 0.92), Q = spiel(f, { wer: "locken-kurz", x: 2010, y, g, blick: 270, saat: 4, ...MIENE.ruhig }, [
      [22, "geh", BX, { dauer: 66, schritt: 18 }], [88, 11, { ...buck, arme: fasst }], [101, 12, { kopf: { neig: 0 }, kruemme: 0, lehne: 0, huefte: [0, 0], arme: fasst, ...MIENE.ernst }],
      [114, 12, { arme: fasst, lehne: -14, huefte: [3, 2], seh: [0, -0.7], ...MIENE.muehe }], [172, 12, { arme: fasst, lehne: -8, huefte: [1, 0.5], ...MIENE.froh }]]);
    const haelt = f >= 97; setze(this.b, stelle({ ...Q, ding: haelt ? rolle : "", arme: haelt ? [{ ...Q.arme[0], lage: "hinten" }, { ...Q.arme[1], lage: "vorn" }] : Q.arme }).svg); setze(this.ro, haelt ? "" : rolle);
    const v = weg(f, 112, 14); let d;
    if (f < 104) { const p = [m]; for (let j = 1; j < 8; j++) p.push([mische(m[0], R[0], j / 8) + (j % 2 ? 26 : -26) * (f < 80 ? 0.6 : 1), Math.min(858, mische(m[1], y + 4, Math.min(1, (j / 8) * 2.4)) + (j % 2 ? 9 : -4))]); p.push(R); d = kurve(p); }
    else { const durch = mische(120, 34, v), mx = (m[0] + R[0]) / 2, my = Math.min((m[1] + R[1]) / 2 + durch, 852); d = `M${r1(m[0])},${r1(m[1])}Q${r1(mx)},${r1(my)} ${r1(R[0])},${r1(R[1])}`; }
    setze(this.sch, strich(d, 3));
    // Wind von rechts nach links, das Gras legt sich mit
    let s = ""; for (let j = 0; j < 5; j++) { const q = ganz(f * (15 + j * 2) + j * 470, 2500), wx = 2150 - q, wy = 200 + j * 88 + 20 * Math.sin(q * 0.004 + j); s += strich(`M${r1(wx)},${r1(wy)}q-50,-16 -100,0t-100,0${j % 2 ? "q-34,-2 -30,-26q8,-18 24,-8" : ""}`, 3); } setze(this.wind, s);
    let h = ""; this.halm.forEach(([hx, hy], j) => { const b = 13 + 5 * Math.sin(f * 0.25 + hx * 0.01); h += `M${r1(hx)},${r1(hy)}q-2,-14 ${r1(-b)},-22m${r1(b + 9)},22q0,-10 ${r1(-b * 0.7)},-17`; }); setze(this.gras, strich(h, 2.6));
  },
};

/* ---- 429 Trockenschwimmen ------------------------------------------------
   Drei liegen auf Hockern und üben die Armzüge. Das Bild fährt auf: Zehn Schritte weiter liegt der See. */
/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
const p43schwimmen = {
  n: 216, varianten: { trocken: "Drei üben auf Hockern, weit weg vom See", ufer: "Sie tragen die Hocker ans Ufer, ein Fuß geht ins Wasser", schwimmt: "Die Ersten schwimmen, ein Hocker schwimmt hinterher" },
  TEXTE: { schild: ["4 WOCHEN,", "JE 2 STUNDEN"] },
  baue(svg, v) {
    this.v = v === "ufer" || v === "schwimmt" ? v : "";
    let g = ""; for (const [x, h] of [[-250, 330], [-60, 260], [120, 340], [330, 270], [560, 330], [800, 280], [980, 220]]) g += tanne(x, 372, h);
    // Berge hinter dem See, Ufer, Wasser
    g += `<path d="M1000,372L1230,190L1370,292L1560,130L1760,300L1850,240L2100,372Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>` + strich("M1560,130L1530,190L1562,214L1540,262M1230,190L1214,236L1240,256", 3);
    g += halme(46, -200, 900, 410, 1040, 301);
    g += `<g></g><path d="M1230,372Q1090,470 1140,600T1080,820T1150,1180H2300V372Z" fill="url(#p43schwimmen-w)" stroke="${INK}" stroke-width="5"/>`;
    // Steg mit Leiter, grüne Fahne: Baden erlaubt
    g += [[1330, 640], [1500, 640], [1330, 714], [1500, 714]].map(([x, y]) => rechteck(x, y, 14, 70)).join("") + vieleck([[1040, 588], [1560, 588], [1590, 676], [1040, 676]]) + rechteck(1040, 676, 550, 16); for (let x = 1090; x < 1560; x += 50) g += strich(linie([x, 588], [x + (x - 1010) * 0.05, 676]), 2.4);
    g += strich("M1548,560q0,-34 26,-34t26,34V770M1604,560q0,-34 26,-34t26,34V770M1600,640h56M1600,680h56M1600,720h56", 7) + strich("M1096,600V330", 8) + `<g></g>`;
    // zehn Trittsteine
    for (let i = 0; i < 10; i++) { const x = 752 + i * 28, y = 712 - i * 4 + (i % 2 ? 22 : -6); g += `<polygon points="${ecken([[x - 13, y - 5], [x + 9, y - 8], [x + 15, y + 2], [x + 4, y + 8], [x - 12, y + 6]])}" fill="${PAPIER}" stroke="${INK}" stroke-width="3"/>`; }
    // Schild am Steg: wie lange und wie oft
    if (this.v) g += strich("M1318,588V500M1482,588V500", 9) + rechteck(1238, 396, 324, 132, WEISS, 5) + wort(this.TEXTE.schild[0], 1400, 436, 40) + wort(this.TEXTE.schild[1], 1400, 488, 40);
    svg.innerHTML = grund("p43schwimmen-r", (this.v ? `<defs>${[0, 1, 2].map(i => `<clipPath id="p43schwimmen-c${i}"><rect x="-600" y="-900" width="1200" height="900"/></clipPath>`).join("")}</defs>` : "") + `<g>${g}</g>`); this.w = svg.lastElementChild;
    const G = [...this.w.children].filter(e => e.tagName === "g"); this.wellen = G[0]; this.fahne = G[1];
    const hocker = (x, y) => rechteck(x - 46, y - 104, 13, 108) + rechteck(x + 33, y - 104, 13, 108) + rechteck(x - 40, y - 44, 80, 9, WEISS, 3) + rechteck(x - 62, y - 118, 124, 17);
    this.ort = [[545, 560], [270, 735], [545, 922]]; this.hocker = hocker(0, 0); this.fi = this.ort.map(() => neu(this.w, ""));
  },
  /* Fahne, Wellen und Bildausschnitt der beiden Fassungen am Ufer */
  rahmen(f, x, y, k) { setze(this.wellen, NATUR.moire("p43schwimmen-w", f)); const w = 7 * Math.sin(f * 0.24); setze(this.fahne, vieleck([[1100, 332], [1160, 340 + w * 0.5], [1222, 334 + w], [1222, 384 + w], [1160, 388 + w * 0.5], [1100, 382]], GRUEN)); kamera(this.w, x, y, k); },
  ringe: (x, y, f, ab, gross = 1) => [0, 1, 2].map(i => { const t = ((f - ab) / 40 + i / 3) % 1; return f < ab || (f - ab) / 40 < i / 3 ? "" : `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1((26 + 74 * t) * gross)}" ry="${r1((9 + 25 * t) * gross)}" fill="none" stroke="${INK}" stroke-width="${r1(4.4 - 2.6 * t)}"/>`; }).join(""),
  /* Alle drei kommen mit ihren Hockern ans Ufer und stellen sie ab; eine hält den Fuß hinein */
  ufer(f) {
    const g = 3.07, WER = ["runde-brille", "dutt", "schnauzer"], ZIEL = [[640, 612], [1038, 742], [610, 884]], AB = [6, 0, 12], WEG_ = 520, n = 74;
    [0, 1, 2].forEach(j => {
      const [zx, y] = ZIEL[j], an = AB[j] + n, stellt = weg(f, an + 4, 16), hoch = weg(f, an + 20, 14), b = stellt - hoch;
      const p = spiel(f, { x: zx - WEG_, y, g, blick: 90, wer: WER[j], mund: "ruhig" }, [[AB[j], "geh", zx, { dauer: n }]]), beugt = b > 0 ? MENSCH.beuge(0.62 * b) : {}, x = p.x, hebt = stellt <= 0 ? 4 * Math.abs(Math.sin(f * 0.34 + j)) * (f > AB[j] && f < an ? 1 : 0) : 0;
      // Der Hocker hängt vor dem Bauch und steht am Ende neben ihr; wer ins Wasser will, stellt ihn hinter sich ab
      const vor = [x + 84, y - 44 - hebt], steht = [x + 112, y + 2], hk = [mische(vor[0], steht[0], stellt), mische(vor[1], steht[1], stellt)], griff = [[hk[0] - 46, hk[1] - 104], [hk[0] + 6, hk[1] - 122]], los = weg(f, an + 20, 12), ruhe = [{ winkel: [6, 10] }, { winkel: [6, 10] }];
      const q = { ...p, ...beugt, saat: j + 2, lid: MENSCH.lid(f, j + 2), arme: [0, 1].map(i => los <= 0 ? { zu: griff[i], hand: "faust" } : { von: { zu: griff[i], hand: "faust" }, nach: ruhe[i], t: los, hand: los > 0.5 ? "locker" : "faust" }) };
      let ding_ = "@@", nach = "", wasser = "";
      if (j === 1) {
        // Fuß hinein, zurück, noch einmal hinein
        const T1 = 112, T2 = 158, tief = weg(f, T1, 14) * (1 - weg(f, T1 + 20, 6)) + weg(f, T2, 18), hebt_ = weg(f, T1 - 8, 12) * (1 - weg(f, T1 + 22, 10)) + weg(f, T2 - 10, 12), S_ = MENSCH.stand(x, y, 90, g), hx = 74;
        if (f >= T1 - 8) { q.beine = [{ ...S_[0], fuss: [mische(S_[0].fuss[0], x + hx, hebt_), mische(S_[0].fuss[1], y - 34, hebt_) + 52 * tief], winkel: 14 * hebt_ * (1 - tief) }, S_[1]]; const arm = { winkel: [64, 12], hand: "offen" }; q.arme = [{ von: { winkel: [6, 10] }, nach: { winkel: [-58, -12], hand: "offen" }, t: hebt_ }, { von: { winkel: [6, 10] }, nach: arm, t: hebt_ }]; q.lehne = -9 * hebt_; const kalt = f >= T1 + 13 && f < T1 + 34; Object.assign(q, kalt ? { augen: "kneifen", mund: "gepresst", brauen: "sorge" } : f >= T2 + 16 ? { mund: "froh", brauen: "keine", seh: [0.5, 0.8] } : { seh: [0.5, 0.9], mund: "klein", brauen: "hoch" }); }
        wasser = this.ringe(x + hx + 8, y + 16, f, T1 + 12, tief > 0.4 ? 1 : 0.8) + (tief > 0.55 ? "" : "");
      } else if (f > 118) { const u = weg(f, 118 + 6 * j, 12); q.seh = [0.8 * u, 0.3 * u]; q.kopf = { neig: 5 * u }; if (f > 126) Object.assign(q, { brauen: "hoch", mund: f > 172 ? "froh" : "klein" }); }
      const hinter = j === 1 ? stellt : 0, HK = [hk[0] - 262 * weg(f, an + 6, 18) * (j === 1 ? 1 : 0), hk[1] - 34 * Math.sin(Math.PI * weg(f, an + 6, 18)) * (j === 1 ? 1 : 0)];
      if (j === 1 && f >= an + 4 && f < an + 34) { const u = weg(f, an + 24, 10); q.arme = [0, 1].map(i => ({ von: { zu: [HK[0] + (i ? 6 : -46), HK[1] - (i ? 122 : 104)], hand: "faust" }, nach: ruhe[i], t: u, hand: u > 0.5 ? "locker" : "faust" })); Object.assign(q, { blick: 90, huefte: undefined, lehne: 0, kruemme: 0 }); }
      const hocker_ = `<g transform="translate(${r1(HK[0])} ${r1(HK[1])})">${this.hocker}</g>`, vorne = j !== 1 || f < an + 4;
      setze(this.fi[j], wasser + (vorne ? "" : hocker_) + MENSCH.zeichne({ ...q, ding: vorne ? hocker_ : "" }) + nach);
    });
    this.rahmen(f, 1010, 640, 1.3);
  },
  /* Zwei schwimmen, ein Hocker treibt mit den Beinen nach oben hinterher; am Ufer winkt die dritte Person */
  schwimmt(f) {
    const g = 3.07, zyklus = this.zyklus, wert = (u, k) => { let i = 1; while (u > zyklus[i][0]) i++; const a = zyklus[i - 1], b = zyklus[i]; return mische(a[k], b[k], MENSCH.weich((u - a[0]) / (b[0] - a[0]))); };
    const bahn_ = f - 24 * weg(f, 176, 48) * Math.max(f - 176, 0) / 48, hub = (x, y, j) => 5 * Math.sin(f * 0.13 + j * 2), nass = (x, y, b, j, s) => { const r = (d, k) => `<ellipse cx="${r1(d)}" cy="${r1(4 + 3 * Math.sin(f * 0.2 + j))}" rx="${r1(b * k)}" ry="${r1(17 * k)}" fill="none" stroke="${INK}" stroke-width="${k > 1 ? 3 : 4}"/>`; return `<g transform="translate(${r1(x)} ${r1(y)})">${r(0, 1.16)}<g clip-path="url(#p43schwimmen-c${j})">${s}</g><path d="M${r1(-b)},2Q${r1(-b * 0.5)},${r1(9 + 3 * Math.sin(f * 0.3))} 0,2T${r1(b)},2" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/></g>`; };
    [[0, 1500, 812, 1.1], [1, 1385, 952, 1.5]].forEach(([j, x0, y, v], i) => {
      const halt = 170 + 8 * i, T = 36, u = f >= halt + 0 ? 0 : ganz((f + j * 13 - ganz(halt + j * 13, T)) / T, 1), arm = d => ({ winkel: [wert(ganz(u + d, 1), 1), wert(ganz(u + d, 1), 2)], hand: "offen" }), bein = d => ({ winkel: [wert(u, 3) + d, wert(u, 4) + d], fusswinkel: 50 }), x = x0 + v * bahn_ + 10 * Math.sin(u * PI2);
      const s = MENSCH.zeichne({ wer: j ? "dutt" : "runde-brille", x: 0, y: 0, g, blick: 90, saat: j + 2, lid: MENSCH.lid(f, j + 2), arme: [{ ...arm(0), lage: "vorn" }, { ...arm(0.03), lage: "hinten" }], beine: [bein(0), bein(5)], kopf: { neig: -64 }, mund: u > 0.5 && u < 0.85 ? "o" : "froh" });
      const teil_ = nass(x, y + hub(x, y, j), 170, j, `<g transform="translate(${r1(-62 * g)} -2) rotate(90)">${s}</g>`);
      // Der Hocker hängt eine Schwimmerlänge zurück
      const hx = x - 288, h = i ? "" : nass(hx, y + 26 + hub(hx, y, 5), 84, 2, `<g transform="translate(${r1(4 * Math.sin(f * 0.1))} -112) rotate(${r1(171 + 7 * Math.sin(f * 0.11))}) translate(0 0)"><g transform="translate(0 0) scale(1.15)">${this.hocker}</g></g>`);
      setze(this.fi[i ? 2 : 1], h + teil_);
    });
    const wink = weg(f, 30, 14), q = { x: 905, y: 742, g, blick: 60, wer: "schnauzer", lid: MENSCH.lid(f, 4), beine: MENSCH.stand(905, 742, 60, g), seh: [0.6, 0], mund: "froh", brauen: "hoch", arme: [{ winkel: [6, 10] }, { von: { winkel: [6, 10] }, nach: { winkel: [140, 16 + 16 * Math.sin(f * 0.3) * (1 - weg(f, 180, 20))], hand: "offen" }, t: wink, hand: "offen" }] };
    setze(this.fi[0], `<g transform="translate(700 800)">${this.hocker}</g>` + MENSCH.zeichne(q));
    this.rahmen(f, 1235, 650, 1.32);
  },
  zyklus: [[0, 168, 4, 2, 4], [0.36, 96, 14, 2, 4], [0.62, 58, 118, 44, 96], [0.8, 110, 96, 30, 60], [1, 168, 4, 2, 4]],
  zeige(f) {
    if (this.v) return this[this.v](f);
    // Brustschwimmen: strecken, zur Seite ziehen, anhocken. Der ferne Arm liegt hinter dem Hocker, der nahe davor
    const g = 3.07, zyklus = [[0, 168, 4, 2, 4], [0.36, 96, 14, 2, 4], [0.62, 58, 118, 44, 96], [0.8, 110, 96, 30, 60], [1, 168, 4, 2, 4]], wert = (u, k) => { let i = 1; while (u > zyklus[i][0]) i++; const a = zyklus[i - 1], b = zyklus[i]; return mische(a[k], b[k], MENSCH.weich((u - a[0]) / (b[0] - a[0]))); };
    this.ort.forEach(([x, y], j) => {
      const halt = [180, 180, 120][j], u = f >= halt ? 0 : ganz((f + j * 5 - ganz(halt + j * 5, 30)) / 30, 1), schaut = j === 2 ? weg(f, 124, 14) : 0, arm = d => ({ winkel: [mische(wert(ganz(u + d, 1), 1), 112, schaut), mische(wert(ganz(u + d, 1), 2), 16, schaut)], hand: "offen" }), bein = d => ({ winkel: [wert(u, 3) + d, wert(u, 4) + d], fusswinkel: 50 });
      const teile = stelle({ wer: ["runde-brille", "dutt", "schnauzer"][j], x: 0, y: 0, g, blick: 90, saat: j + 2, lid: MENSCH.lid(f, j + 2), arme: [{ ...arm(0), lage: "vorn" }, { ...arm(0.03), lage: "hinten" }], beine: [bein(0), bein(5)], kopf: { neig: -30 - 14 * schaut }, ...(schaut > 0.5 ? MIENE.staunt : u > 0.5 && u < 0.85 ? { ...MIENE.muehe, mund: "o" } : MIENE.muehe), ding: "@@" }).svg.split("@@");
      const lage = s => `<g transform="translate(${r1(x - 34 * g)} ${r1(y - 144 - 14.4 * g + 2 * Math.sin(Math.min(f, halt) * 0.35 + j))}) rotate(90)">${s}</g>`;
      setze(this.fi[j], lage(teile[0]) + `<g transform="translate(${x} ${y}) scale(1.22)">${this.hocker}</g>` + lage(teile[1]));
    });
    setze(this.wellen, NATUR.moire("p43schwimmen-w", f));
    const w = 7 * Math.sin(f * 0.24); setze(this.fahne, vieleck([[1100, 332], [1160, 340 + w * 0.5], [1222, 334 + w], [1222, 400 + w], [1160, 404 + w * 0.5], [1100, 398]], GRUEN));
    const e = weg(f, 92, 44); kamera(this.w, mische(440, 960, e), mische(616, 540, e), mische(1.72, 1, e));
  },
};
/* ---- 806 Internetseite als Drachen ---------------------------------------
   Die Seite steht am Himmel, ihre Schnur ist das Netzkabel. Eine Bö zieht den Stecker halb heraus, die Seite wird leer und sackt ab;
   das Kabel wird schlaff, der Stecker rutscht zurück, und alles steht wieder da. */
const p43seite = {
  n: 252,
  baue(svg) {
    let g = wolke(1560, 200, 1.1) + wolke(300, 210, 0.9, 1) + tanne(210, 740, 200) + tanne(330, 740, 150) + tanne(1700, 740, 230) + tanne(1590, 740, 170);
    g += vieleck([[100, 734], [1820, 734], [1900, 940], [20, 940]], WEISS, 5) + rechteck(20, 940, 1880, 22, WEISS, 5);
    svg.innerHTML = grund("p43seite-r", g); this.g = neu(svg, ""); this.halm = Array.from({ length: 30 }, (_, i) => [90 + 1740 * zufall(i + 311), 770 + 150 * zufall(i + 351)]).filter(([x]) => Math.abs(x - 1235) > 130);
  },
  /* Fenster der Seite um (0, 0), 440 breit, 300 hoch; an sagt, ob sie geladen ist */
  seite(an) {
    let s = rechteck(-220, -150, 440, 300, WEISS, 6) + strich("M-220,-104H220", 5) + [-196, -170, -144].map(x => rechteck(x - 7, -134, 14, 14, WEISS, 4)).join("") + rechteck(-116, -138, 312, 22, WEISS, 3.5);
    if (an) s += rechteck(-196, -82, 170, 122, `url(#p43seite-r)`, 4.5) + strich("M-190,34L-140,-26L-104,8L-74,-18L-32,34", 4.5) + strich("M0,-70H190", 12) + strich("M0,-38H176M0,-12H190M0,14H150", 5) + strich("M-196,68H-20M-196,94H-50M-196,120H-30", 4.5) + rechteck(40, 62, 150, 56, GRUEN, 5) + strich("M72,90H158", 6);
    else s += strich("M-24,-6V20", 7) + strich("M24,-6V20", 7) + strich("M-34,66Q0,42 34,66", 7);
    return s;
  },
  zeige(f) {
    const boe = weg(f, 62, 26) * (1 - weg(f, 104, 20)), aus = f >= 92 && f < 146, sack = weg(f, 96, 34) * (1 - weg(f, 148, 34)), nach = f >= 182 ? 10 * Math.sin((f - 182) * .3) * Math.exp(-(f - 182) / 16) : 0;
    const x = 700 - 150 * boe + 60 * sack + 16 * Math.sin(f * .07), y = 330 - 70 * boe + 190 * sack + 12 * Math.sin(f * .11) + nach, w = -9 - 9 * boe + 24 * sack + 3 * Math.sin(f * .09 + 1), wr = w * Math.PI / 180, P = (a, b) => [x + a * Math.cos(wr) - b * Math.sin(wr), y + a * Math.sin(wr) + b * Math.cos(wr)];
    // Schwanz mit Schleifen wie am Papierdrachen
    const s0 = P(-220, 150), sw = [s0]; for (let j = 1; j <= 8; j++) { const q = 13 * Math.sin(j * .95 - f * .45) * Math.min(j / 3, 1); sw.push([s0[0] - j * (17 - 9 * sack) + q * .8, s0[1] + j * (15 + 8 * sack) + q * .5]); }
    let s = strich(kurve(sw), 3.8); for (const j of [2, 4, 6, 8]) { const q = sw[j], b = Math.atan2(q[1] - sw[j - 1][1], q[0] - sw[j - 1][0]) * 57.3; s += `<g transform="translate(${r1(q[0])} ${r1(q[1])}) rotate(${r1(b)})">${vieleck([[0, 0], [-11, -19], [11, -19]], INK, 2)}${vieleck([[0, 0], [-11, 19], [11, 19]], INK, 2)}</g>`; }
    // Steckdose an einem Pfosten, zwei Plätze; rechts ist frei
    const SX = 1180, SY = 700, zieht = 34 * weg(f, 84, 7) * (1 - anteil(f, 138, 6) ** 2), dose = (dx) => `<circle cx="${SX + dx}" cy="${SY}" r="40" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><circle cx="${SX + dx - 14}" cy="${SY}" r="6" fill="${INK}"/><circle cx="${SX + dx + 14}" cy="${SY}" r="6" fill="${INK}"/>`;
    s += rechteck(SX + 25, SY + 50, 60, 190, WEISS, 6) + rechteck(SX - 60, SY - 62, 230, 124, WEISS, 6) + dose(0) + dose(110);
    // Stecker und Kabel: Der Stecker rutscht schräg nach oben aus der Dose
    const st_ = [SX - .5 * zieht, SY - zieht], kab = [st_[0] - 16, st_[1] - 42], m = P(0, 150), straff = boe, durch = mische(150, 14, straff) + 170 * sack;
    s += (zieht > 2 ? strich(`M${SX - 14},${SY}L${r1(st_[0] - 14)},${r1(st_[1])}M${SX + 14},${SY}L${r1(st_[0] + 14)},${r1(st_[1])}`, 7) : "") + `<path d="M${r1(m[0])},${r1(m[1])}C${r1(mische(m[0], kab[0], .3))},${r1(mische(m[1], kab[1], .3) + durch)} ${r1(mische(m[0], kab[0], .75))},${r1(Math.min(mische(m[1], kab[1], .75) + durch, 850))} ${r1(kab[0])},${r1(kab[1])}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`
      + `<g transform="translate(${r1(st_[0])} ${r1(st_[1])})">${vieleck([[-32, 26], [32, 26], [32, -20], [2, -40], [-32, -40]], WEISS, 6)}${strich("M-16,12V-14M0,12V-14M16,12V-14", 4)}</g>`;
    if (f >= 144 && f < 154) s += strich(`M${SX - 78},${SY - 30}l-26,-14M${SX - 80},${SY + 4}h-30M${SX - 74},${SY + 38}l-24,14`, 5);
    s += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${this.seite(!aus)}</g>`;
    // Wind, das Gras legt sich mit
    let wi = ""; for (let j = 0; j < 4; j++) { const q = ganz(f * (12 + j * 2) + j * 610, 2500), wx = 2150 - q, wy = 170 + j * 120 + 20 * Math.sin(q * .004 + j); wi += `M${r1(wx)},${r1(wy)}q-50,-16 -100,0t-100,0`; }
    let h = ""; this.halm.forEach(([hx, hy]) => { const b = 9 + 9 * boe + 4 * Math.sin(f * .2 + hx * .01); h += `M${r1(hx)},${r1(hy)}q-2,-14 ${r1(-b)},-22m${r1(b + 9)},22q0,-10 ${r1(-b * .7)},-17`; });
    setze(this.g, strich(wi, 3) + strich(h, 2.6) + s);
  },
};
/* ---- Fassungen für einzelne Folgen, mit den Hilfen aus Paket 48 in einem eigenen Block ---- */
const fassungen = (() => {
const linie = (w = 4) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const rechteck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${linie(w)}${mehr}/>`;
const am = (x, y, innen, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr}">${innen}</g>`;
function setze(g, svg) { if (g.bild !== svg) { g.bild = svg; g.innerHTML = svg; } }
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const plopp = (f, ab, n = 9) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; };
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

/* ---- 930 Vier Rufe (Fortsetzung von 392) ---------------------------------------
   Gerufen wird von links, rechts, oben und unten. gleichzeitig: Die Spielerin dreht sich nach jedem Ruf, der Ball bleibt liegen.
   nacheinander: Jede Richtung ist einmal dran, dann nimmt sie den Ball mit und läuft los. */
const p43rufe = {
  varianten: { gleichzeitig: "alle rufen durcheinander", nacheinander: "einer nach dem anderen" }, n: 236, X: 960, Y: 566, G: 3,
  // Ort der Blase, Spitze der Blase zum Bildrand, Richtung des Pfeils, Blickrichtung der Spielerin
  RUFE: [{ x: 330, y: 330, sp: [-1, 0], pf: 0, blick: 270 }, { x: 1590, y: 330, sp: [1, 0], pf: 180, blick: 90 }, { x: 960, y: 146, sp: [0, -1], pf: 90, blick: 180 }, { x: 960, y: 774, sp: [0, 1], pf: -90, blick: 0 }],
  baue(svg, variante) {
    this.nach = variante === "nacheinander"; const { X, Y, G } = this, e = [[330, 430], [1590, 430], [1710, 650], [210, 650]];
    let d = ""; for (let i = 0; i < 40; i++) { const u = zufall(i + 7), v = .08 + .84 * zufall(i + 50), x = mische(mische(330, 210, v), mische(1590, 1710, v), .02 + .96 * u), y = mische(430, 650, v); d += `M${r1(x - 9)},${r1(y - 11)}L${r1(x)},${r1(y)}L${r1(x + 2)},${r1(y - 16)}M${r1(x)},${r1(y)}L${r1(x + 11)},${r1(y - 9)}`; }
    svg.innerHTML = grund("p43v", rechteck(210, 650, 1500, 24, WEISS, 5) + vieleck(e, "url(#p43v)", 5) + strich(d, 3.5) + `<ellipse cx="960" cy="556" rx="430" ry="76" fill="none" stroke="${WEISS}" stroke-width="16"/><g></g><g></g><g></g><g></g>`);
    [this.rille, this.fig, this.kugel, this.blasen] = [...svg.querySelectorAll("svg > g")].slice(-4);
    this.zeit = this.nach ? [[8], [44], [80], [116]] : [[8, 74, 118, 146], [30, 88, 126, 153], [52, 101, 133, 160], [63, 110, 140, 167]];
    // Blickfolge: je Ruf eine Drehung auf der Stelle über die kürzere Seite, im Durcheinander immer schneller
    const plan = this.zeit.flatMap((l, i) => l.map(t => [t + 5, i])).sort((a, b) => a[0] - b[0]), dauer = plan.map((q, i) => Math.min(14, (plan[i + 1]?.[0] ?? 999) - q[0]));
    this.A = person({ wer: "dutt", g: G, x: X, y: Y, blick: 0, saat: 3, wege: [...plan.map((q, i) => ({ ab: q[0], dreh: this.RUFE[q[1]].blick, n: dauer[i] })), ...(this.nach ? [{ ab: 144, dreh: 90, n: 12 }, { ab: 158, geh: 1430, lauf: true, takt: 7, schritt: 32 }] : [{ ab: 186, dreh: 0, n: 14 }])] });
    this.plan = plan;
  },
  zeige(f) {
    const { X, Y, G, RUFE, nach } = this, wirr = nach ? 0 : weich(f, 74, 40) * (1 - weich(f, 204, 20)); let p = this.A(f);
    if (nach) { const dran = f > 12 && f < 150, los = f >= 150; p = { ...p, mund: dran ? "klein" : los ? "froh" : "laecheln", augen: f > 196 ? "froh" : "punkt", brauen: dran ? "hoch" : "keine", kopf: { ...(p.kopf || {}), neig: (p.kopf?.neig || 0) + (dran ? 5 * RUFE.reduce((s, q, i) => s + weich(f, this.zeit[i][0] + 20, 6) - weich(f, this.zeit[i][0] + 28, 6), 0) : 0) } }; }
    else { const w = 26 * wirr, u = weich(f, 194, 14), wankt = Math.sin(f * .24) * (f > 180 ? 1 - weich(f, 206, 16) : 0); p = { ...p, augen: f > 52 && f < 196 ? "gross" : "punkt", brauen: f > 30 ? f > 196 ? "sorge" : "hoch" : "keine", mund: f > 196 ? "schief" : f > 52 ? "o" : f > 8 ? "klein" : "laecheln", huefte: [(p.huefte?.[0] || 0) + 3 * wankt, p.huefte?.[1] || 0], kopf: { neig: 10 * wankt }, arme: MENSCH.misch({ arme: [{ winkel: [-6 + w, 14] }, { winkel: [-6 + w, 14] }] }, { arme: [{ winkel: [30, 80], hand: "offen" }, { winkel: [30, 80], hand: "offen" }] }, u).arme }; }
    setze(this.fig, mal(p));
    // Rille im Rasen, sie kommt vom vielen Drehen
    const r = nach ? 0 : weich(f, 74, 90); setze(this.rille, r > 0 ? [0, 1].map(j => { const rx = (64 + j * 30) * mische(.5, 1, r), l = Math.PI * rx * 1.3; return `<ellipse cx="${X}" cy="${Y + 6}" rx="${r1(rx)}" ry="${r1(rx * .25)}" fill="${j ? "none" : PAPIER}" stroke="${INK}" stroke-width="3.5" stroke-dasharray="${r1(l * .55)} ${r1(l * .12)}"/>`; }).reverse().join("") : "");
    // Ball: liegt; im zweiten Bild rollt er vor den Füßen her und bekommt bei jedem zweiten Schritt einen Stoß
    let bx = 1105, by = 604, weit = 0; if (nach && f > 158) { const v = Math.max(0, p.x + 92 - bx), t = (f - 158) / 14; weit = Math.max(0, v) + (v > 0 ? 34 * Math.abs(Math.sin(Math.PI * t)) : 0); bx += weit; by = mische(604, 582, weich(f, 158, 24)); }
    const eck = (n, d, w) => [...Array(n)].map((_, i) => { const a = w + i * PI2 / n; return [d * Math.cos(a), d * Math.sin(a)]; }), R = 38; let b = `<circle r="${R}" fill="${GRUEN}"${linie(5)}/><polygon points="${ecken(eck(5, 14, 0))}" fill="${INK}"/>`; for (const [x, y] of eck(5, 1, 0)) b += strich(`M${r1(x * 14)},${r1(y * 14)}L${r1(x * 27)},${r1(y * 27)}`, 3.5) + `<polygon points="${ecken([[x * 27, y * 27], [x * 35 - y * 11, y * 35 + x * 11], [x * 35 + y * 11, y * 35 - x * 11]])}" fill="${INK}"/>`;
    setze(this.kugel, am(bx, by, b, ` rotate(${r1(14 + weit / R * 57.3)})`));
    // Rufe: die Blase ploppt auf, stößt bei jedem Ruf an, der Pfeil zeigt, wohin es gehen soll
    let s = ""; RUFE.forEach((q, i) => {
      const l = this.zeit[i], a = l.filter(t => t <= f).pop(); if (a === undefined) return; const weg_ = nach ? weich(f, a + 32, 8) : weich(f, 190 + i * 4, 8), g = (a === l[0] ? plopp(f, a, 9) : 1 + .14 * Math.sin(Math.PI * anteil(f, a, 9))) * (1 - weg_); if (g < .02) return;
      const [sx, sy] = q.sp, b = 126, h = 66, k = 16 * Math.sin(Math.PI * anteil(f, a + 2, 10)), ri = q.pf * Math.PI / 180, S = [sx * (b + 62), sy * (h + 56)];
      const rand = sx < 0 ? [[-b, 26], S, [-b, -26], [-b, -h], [b, -h], [b, h], [-b, h]] : sx > 0 ? [[b, -26], S, [b, 26], [b, h], [-b, h], [-b, -h], [b, -h]] : sy < 0 ? [[-26, -h], S, [26, -h], [b, -h], [b, h], [-b, h], [-b, -h]] : [[26, h], S, [-26, h], [-b, h], [-b, -h], [b, -h], [b, h]];
      const lg = sx ? 1 : .62; s += am(q.x + S[0], q.y + S[1], am(-S[0], -S[1], vieleck(rand, WEISS, 6) + am(k * Math.cos(ri), k * Math.sin(ri), `<polygon points="-88,-17 10,-17 10,-48 92,0 10,48 10,17 -88,17" fill="${INK}"/>`, ` rotate(${q.pf}) scale(${lg})`)), ` scale(${g.toFixed(3)})`);
    });
    setze(this.blasen, s);
  }
};

return { p43rufe };
})();

Object.assign(EFFEKTE, fassungen);
Object.assign(EFFEKTE, { p43seite, p43sprint, p43stuhl, p43elf, p43schiri, p43trainer, p43wippe, p43schaukel, p43schach, p43drachen, p43schwimmen });
}
