/* Metaphern, Paket 82: Karte, Tür, Säulenland, Stadtplan, Etiketten (974 bis 983).
   Aufbau: EFFEKTE.md, Bauweise. Dinge kommen aus den Requisiten (kern/requisiten-*.js). */
"use strict";
{
const klemm = (x, a, b) => Math.min(Math.max(x, a), b), ganz = (x, n) => ((x % n) + n) % n;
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
function spiel(f, start, liste) {
  let P = { g: 3, blick: 0, arme: [{}, {}], ...start };
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const z = Array.isArray(q) ? (Array.isArray(q[0]) ? q : [q]) : [[q, P.y]], punkte = [[P.x, P.y], ...z], s = wandert(f, { punkte, ab, g: P.g, ...mehr }), d = f - ab, { beine, ...rest } = P;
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
const setze = (g, svg) => { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } };
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const sanft = t => { t = klemme(t); return t * t * (3 - 2 * t); };
const lin = (f, ab, n) => klemme((f - ab) / n);
/* gleichmäßiger Weg mit weichem Anfang und Ende */
const fahrt = (f, ab, n, k = 0.18) => { const t = lin(f, ab, n), v = 1 / (1 - k); return t < k ? v * t * t / (2 * k) : t > 1 - k ? 1 - v * (1 - t) * (1 - t) / (2 * k) : v * (t - k / 2); };
const feder = (n, a = 1, w = 0.8, d = 6) => n < 0 ? 0 : a * Math.exp(-n / d) * Math.sin(n * w);
const strich = (d, w = 4.5, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const form = (d, fill = WEISS, w = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const eck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const kiste = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const ring = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const ohne = (x, y, b, h, fill) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"/>`;
const bei = (x, y, svg, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr}">${svg}</g>`;
const dreh = w => ` rotate(${r1(w)})`;
const zieh = p => "M" + ecken(p).replace(/ /g, "L");
/* weiche Kurve durch Punkte */
function kurve(p) {
  const q = i => p[klemme(i, 0, p.length - 1)]; let d = "M" + ecken([p[0]]);
  for (let i = 0; i < p.length - 1; i++) { const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; d += "C" + ecken([[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]); }
  return d;
}
/* kurze Striche rund um einen Punkt, wachsen in 8 Bildern nach außen */
function schlag(n, x, y, r = 40, m = 7, von = 0, bis = PI2, lang = 30, w = 5) {
  if (n < 0 || n >= 8) return ""; let d = "";
  for (let i = 0; i < m; i++) { const a = von + (bis - von) * i / (m - (bis - von > 6 ? 0 : 1)), q = r + n * 6, l = lang * (1 - n / 10); d += `M${ecken([[x + q * Math.cos(a), y + q * Math.sin(a)]])}L${ecken([[x + (q + l) * Math.cos(a), y + (q + l) * Math.sin(a)]])}`; }
  return strich(d, w);
}
/* Staub: ein paar weiße Ballen, wachsen und schrumpfen */
function staub(n, x, y, g = 1, m = 6, dauer = 18) {
  if (n < 0 || n >= dauer) return ""; const t = n / dauer; let s = "";
  for (let i = 0; i < m; i++) { const a = Math.PI * (1 + (i + 0.5) / m), q = g * (30 + 110 * haus(t)) * (0.7 + 0.5 * zufall(i + x)), r = g * (16 + 14 * zufall(i * 3 + 1)) * Math.sin(Math.PI * Math.min(t * 1.25 + 0.12, 1)); if (r > 1) s += ring(x + q * Math.cos(a) * 1.3, y + q * Math.sin(a) * 0.5, r, WEISS, 4); }
  return s;
}
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const lagen = (svg, id, n = 1, mehr = "") => { svg.innerHTML = grund(id, mehr) + "<g></g>".repeat(n); return [...svg.children].slice(-n); };
const vieleck = eck;
/* Wert über die Zeit: Anfang, dann [ab, dauer, ziel] auf der Hauskurve */
const bahn = (f, a, ...p) => { let v = a; for (const [ab, n, z] of p) { if (f < ab) break; v = mische(v, z, weg(f, ab, n)); } return v; };
/* Aufprall: 0 bis 1 mit zwei kleinen Sprüngen */
const fall = (f, ab, n) => { const t = (f - ab) / n; if (t <= 0) return 0; if (t < 1) return t * t; const u = (t - 1) / 0.6, v = (t - 1.6) / 0.35; return u < 1 ? 1 - 0.55 * u * (1 - u) : v < 1 ? 1 - 0.16 * v * (1 - v) : 1; };
/* Platte statt Horizontlinie: hinten y0, vorn y1, darunter die Kante */
const steg = (x0, x1, y0, y1, rand = 60, d = 22, w = 5) => vieleck([[x0 - rand, y1], [x1 + rand, y1], [x1 + rand, y1 + d], [x0 - rand, y1 + d]], WEISS, w) + vieleck([[x0, y0], [x1, y0], [x1 + rand, y1], [x0 - rand, y1]], WEISS, w);
/* Figur mit einem Ding, dessen Ort aus den Händen folgt: ding(haende, stand) */
const mit = (p, ding, wo = "ding") => stelle({ ...p, [wo]: ding(stelle({ ...p, ding: "@@" }).haende) });
/* Hand im Körpermaß: seit nach rechts (von vorn gesehen), vor, hoch; stimmt bei jeder Blickrichtung */
const koerperpunkt = (p, seit, vor, hoch) => { const a = p.blick * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [p.x + (seit * c + vor * s) * p.g, p.y + (0.18 * (vor * c - seit * s) - hoch) * p.g]; };
/* Miene mit der Zeit: [[ab, Miene, mehr], …] */
const miene = (f, l) => { let r = l[0]; for (const q of l) if (f >= q[0]) r = q; return { ...MIENE[r[1]], seh: undefined, ...(r[2] || {}) }; };
/* Arm von der Ruhe zu einem Punkt: u 0 hängt, 1 liegt an; mehr: hand, ellbogen, lage, haelt */
const greif = (q, u = 1, mehr = {}, von = {}) => u <= 0 ? { ...von } : u >= 1 ? { zu: q, ...mehr } : { von, nach: { zu: q, ...mehr }, t: u, hand: mehr.hand, lage: mehr.lage, haelt: mehr.haelt };
/* ---- Dinge aus dem Bestand und der Figur ein Stück näher ----------------- */
/* Requisit (kern/requisit.js), Fußpunkt bei (x, y), k Bildpunkte je Maß; o: Werte und Texte */
const RQ = (name, x, y, k, o = {}, q = {}) => { const R = REQUISIT[name], d = R.zeichne(requisitStift(k, { name, ...q }), { ...R.werte, ...o, gruen: q.gruen }); return bei(x, y, Array.isArray(d) ? d.join("") : d, (q.dreh ? dreh(q.dreh) : "") + (q.sx !== undefined ? ` scale(${r1(q.sx * 100) / 100} 1)` : "")); };
const wort = (t, x, y, gr, farbe = INK, anker = "middle") => `<text x="${r1(x)}" y="${r1(y + gr * 0.34)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${r1(gr)}" fill="${farbe}" text-anchor="${anker}">${requisitStift.rein(t)}</text>`;
/* Klemmbrett vor der Brust oder am Arm, Mitte bei (x, y) */
const brett = (x, y, g, w = 0) => bei(x, y, kiste(-10 * g, -13 * g, 20 * g, 27 * g, WEISS, 5) + kiste(-4.5 * g, -15.5 * g, 9 * g, 5 * g, INK, 0) + strich(`M${r1(-6 * g)},${r1(-4 * g)}h${r1(12 * g)}M${r1(-6 * g)},${r1(1 * g)}h${r1(12 * g)}M${r1(-6 * g)},${r1(6 * g)}h${r1(7 * g)}`, 3.5), dreh(w));
/* Tritt für Tritt über Stufen: orte sind die Stellen der Füße, der letzte Tritt schließt auf; die Figur schaut nach rechts */
function tritte(f, { orte, ab, takt, g }) {
  const m = orte.length - 1, t = klemm((f - ab) / takt, 0, m), j = Math.min(Math.floor(t), m - 1), u = t - j, v = MENSCH.weich(u), am = i => orte[klemm(i, 0, m)], F = [];
  /* Fuß j % 2 schwingt von Stelle j - 1 nach j + 1, der andere steht auf Stelle j */
  const zu = j === m - 1 ? j + 1 : j + 1, a = am(j - 1), b = am(zu), s = am(j), hoch = 4 * g * Math.sin(Math.PI * u) + Math.max(0, a[1] - b[1]) * 0.35 * Math.sin(Math.PI * u);
  F[j % 2] = { fuss: [mische(a[0], b[0], v), mische(a[1], b[1], Math.min(1, v * 1.5)) - hoch], winkel: 22 * Math.sin(Math.PI * u) }; F[(j + 1) % 2] = { fuss: [...s] };
  const lauf = t > 0 && t < m, k = sanft(Math.min(t, m - t) * 1.2), c = [mische(a[0], s[0], 0.5), Math.max(a[1], s[1])], d = [mische(s[0], b[0], 0.5), Math.max(s[1], b[1])], w = 24 * k * (j % 2 ? 1 : -1) * Math.cos(Math.PI * u);
  return { x: mische(c[0], d[0], u), y: mische(c[1], d[1], sanft(u * 1.15)), g, blick: 90, beine: F, lehne: 7 * k, arme: [{ winkel: [w, 16] }, { winkel: [-w, 16] }], lauf };
}
const RD = requisitStift.defs;
/* alle Wörter im Bild, austauschbar über o in baue(el, variante, o) nur dort, wo es dabeisteht */
const TEXTE = { knoten: "KÄMMEREI", fragen: ["EINHEIT?", "ORT?", "WETTER?"], messstelle: "AMTLICH", feld: "STAAT UND VERWALTUNG", zahl: "41", schild: "HIER" };

/* ---- Eine Figur läuft die Wege der Karte ab (974) ------------------------
   kurz: erst der lange, dann der kurze Weg;  gruss: weitere Wege, jeder führt am schwarzen Punkt vorbei, beim dritten Mal grüßt sie. */
const p82wege = (() => {
  const id = "p82w", G = 2.1, A = [190, 490], B = [1730, 490], P = [960, 560], C = [540, 300], D = [1380, 300], T = [[520, 690], [960, 770], [1400, 690]];
  const PUNKTE = [A, B, C, D, ...T], WEGE = [[A, T[0]], [T[0], T[1]], [T[1], T[2]], [T[2], B], [C, P], [D, P], [A, C], [D, B]];
  const Q = 25, karte = () => strich(WEGE.map(zieh).join(""), 4.5) + strich(zieh([A, P, B]), 4.5);
  const knoten = (nick, zahl) => bei(P[0], P[1] - 30, kiste(-44, -88, 88, 88, INK) + wort(TEXTE.knoten, 0, -124, 34) + [0, 1, 2].map(i => i < zahl ? bei(66 + i * 22, -14, kiste(-6, -58, 12, 58, i === 2 ? GRUEN : INK, i === 2 ? 4 : 0)) : "").join(""), dreh(nick));
  const LAUF = {
    kurz: [[10, "geh", [...T, B], { dauer: 138, lauf: true }], [160, "geh", [[P[0], P[1]], A], { dauer: 124 }]],
    gruss: [[6, "geh", [P, D], { dauer: 100 }], [112, "geh", [P, C], { dauer: 100 }], [218, "geh", [[800, 461]], { dauer: 50 }], [276, 8, { seh: [0.7, 0] }], [282, 10, { arme: [{ winkel: [146, 26], hand: "offen" }, {}], ...MIENE.froh }], [312, 10, { arme: HAENGT, ...MIENE.ruhig }]]
  };
  return {
    n: 330, varianten: { kurz: "erst der lange, dann der kurze Weg", gruss: "immer wieder vorbei, beim dritten Mal ein Gruß" },
    baue(svg, v) { this.v = LAUF[v] ? v : "kurz"; [this.g] = lagen(svg, id, 1, RD); },
    zeige(f) {
      const gr = this.v === "gruss", p = spiel(f, { wer: "runde-brille", x: A[0], y: A[1], g: G, blick: gr ? 90 : 60, saat: 3, ...MIENE.ruhig }, LAUF[this.v]);
      if (f > 286 && f < 312) p.arme = [{ winkel: [146, 26 + 26 * Math.sin((f - 286) * 0.62)], hand: "offen" }, {}];
      if (!gr) { if (f > 208 && f < 250) p.seh = [0.8, -0.8]; } else { const nah_ = [[48, 76], [154, 182]].findIndex(q => f > q[0] && f < q[1]); if (nah_ >= 0) p.seh = [0.8, -0.7]; }
      const zahl = gr ? (f > 60) + (f > 166) + (f > 274) : 0, nick = gr ? feder(f - 296, 9, 0.6, 10) : 0;
      const spur = gr ? "" : (() => { const u = lin(f, 160, 124), x = mische(B[0], A[0], fahrt(f, 160, 124, 0.06)); return u > 0 ? strich(zieh(x > P[0] ? [B, [x, mische(B[1], P[1], (B[0] - x) / (B[0] - P[0]))]] : [B, P, [x, mische(P[1], A[1], (P[0] - x) / (P[0] - A[0]))]]), 15) + strich(zieh(x > P[0] ? [B, [x, mische(B[1], P[1], (B[0] - x) / (B[0] - P[0]))]] : [B, P, [x, mische(P[1], A[1], (P[0] - x) / (P[0] - A[0]))]]), 7, GRUEN) : ""; })();
      setze(this.g, karte() + spur + PUNKTE.map(([x, y]) => kiste(x - Q, y - Q, 2 * Q, 2 * Q)).join("") + knoten(nick, zahl) + stelle({ ...p, strich: 4 }).svg);
    }
  };
})();

/* ---- Tür mit zwei Klinken (975) ------------------------------------------ */
const p82klinken = (() => {
  const id = "p82k", B = 900, G = 4.7, X = 960, TB = 340, TH = 600, L = 648, R = 1272, HY = B - 262;
  const EIN = [{ winkel: [46, 34], hand: "offen" }, { winkel: [8, 14] }], EIN_ = [EIN[1], EIN[0]];
  const tuer = (u, d1, d2) => {
    const w = 74 * u * Math.PI / 180, c = Math.cos(w), k = 60 * Math.sin(w), x0 = X - TB / 2, q = x => x0 + (x - x0) * c, y = B - 6;
    const klinke = (x, s, d, gr) => bei(q(x), HY + k * 0.1, kiste(-13 * c, -30, 26 * c, 92, WEISS, 4) + bei(0, 0, kiste(s > 0 ? -8 : -62 * c, -9, 70 * c, 18, gr ? GRUEN : INK, gr ? 4 : 0), dreh(s * d)));
    return kiste(x0 - 28, y - TH - 28, TB + 56, TH + 28) + kiste(x0, y - TH, TB, TH, INK) + eck([[x0, y - TH], [q(x0 + TB), y - TH - k], [q(x0 + TB), y + k * 0.6], [x0, y]]) + strich(zieh([[q(x0 + 74), y - TH + 60 - k * 0.2], [q(x0 + TB - 74), y - TH + 60 - k * 0.7], [q(x0 + TB - 74), y - 340 - k * 0.2], [q(x0 + 74), y - 340]]) + "Z" + zieh([[q(x0 + 74), y - 190], [q(x0 + TB - 74), y - 190 + k * 0.2], [q(x0 + TB - 74), y - 50 + k * 0.4], [q(x0 + 74), y - 50 + k * 0.2]]) + "Z", 3.5) + klinke(x0 + 34, 1, d1, false) + klinke(x0 + TB - 34, -1, d2, true);
  };
  return {
    n: 300,
    baue(svg) { [this.g] = lagen(svg, id); this.boden = steg(220, 1700, B - 40, B + 34); },
    zeige(f) {
      const griff = (x, s) => ({ zu: [x + s * 176, HY - 4], hand: "locker" });
      const hin = [[14, 13], [150, 13]], a = (s, inv, spaet) => {
        const nah_ = s > 0 ? 0 : 1, paar = e => nah_ ? [{}, e] : [e, {}], x = s > 0 ? L : R, EINL = s > 0 ? EIN : EIN_;
        return [[hin[0][0] + spaet, 13, { arme: paar(griff(x, s)), lehne: 5 }], [40, 6, { ...MIENE.staunt, seh: [0.6, 0] }], [48, 10, { arme: HAENGT, lehne: -4, ...MIENE.ruhig }], [inv, 13, { arme: EINL, lehne: 6, ...MIENE.froh, augen: "punkt" }], [128, 10, { arme: HAENGT, lehne: 0, ...MIENE.ruhig }],
          [hin[1][0], 13, { arme: paar(griff(x, s)), lehne: 5 }], [168, 9, { arme: HAENGT, lehne: -5, ...MIENE.ratlos }], [186 + spaet, 13, { arme: EINL, lehne: 6, ...MIENE.froh, augen: "punkt" }], [236, 8, { seh: [0.9, -0.1], lehne: 2, ...MIENE.staunt }], [262, 10, { ...MIENE.froh, augen: "punkt", lehne: 7, seh: [0.6, 0] }]];
      };
      const l = spiel(f, { wer: "runde-brille", x: L, y: B, g: G, blick: 90, saat: 1, ...MIENE.ruhig }, a(1, 66, 0)), r = spiel(f, { wer: "schnauzer", x: R, y: B, g: G, blick: 270, saat: 4, ...MIENE.ruhig }, a(-1, 88, 3));
      const d = [26, 162].reduce((q, t) => q + 13 * (sanft(lin(f, t, 5)) - sanft(lin(f, t + 20 - (t > 100 ? 14 : 0), 5))), 0), auf = sanft(lin(f, 212, 30)) * 0.9 + 0.1 * feder(Math.max(0, f - 240), 0.6, 0.5, 8);
      setze(this.g, this.boden + tuer(auf, d, d) + stelle(l).svg + stelle(r).svg);
    }
  };
})();

/* ---- Säulenland mit Berg (976, 977) --------------------------------------
   Flaches Land aus niedrigen Säulen, mittendrin eine einzelne hohe. */
const p82land = (() => {
  const Y = 850, B_ = 60, BERG = [70, 118, 178, 262, 372, 690, 350, 240, 170, 110, 66], AB = 18;
  const hoehe = i => i >= AB && i < AB + BERG.length ? BERG[i - AB] : 22 + 34 * zufall(i * 7 + 3);
  const land = (gruen = true) => { let s = ""; for (let i = 0; i < 33; i++) { const h = hoehe(i); s += kiste(-30 + i * B_, Y - h, B_, h, i === AB + 5 && gruen ? GRUEN : WEISS); } return s; };
  return { Y, B_, land, AB, spitze: [-30 + (AB + 5.5) * B_, Y - 690] };
})();
const p82berg = (() => {
  const id = "p82b", G = 4.3, B = 920, X = 640, boden = () => ohne(0, p82land.Y, W, 140, WEISS) + strich(`M0,${p82land.Y}H${W}M0,${B + 40}H${W}M0,${B + 60}H${W}`, 5);
  return {
    n: 260, varianten: { blick: "eine Person legt den Kopf in den Nacken", misst: "eine zweite kommt mit der Mappe und misst, die erste klappt sie zu" },
    baue(svg, v) { this.v = v === "misst" ? v : "blick"; [this.g] = lagen(svg, id, 1, RD); this.land = p82land.land() + boden(); },
    zeige(f) {
      const m = this.v === "misst", h = [X + (m ? 20 : 0) + 11 * G, B - 47 * G];
      const HALT = { zu: [h[0] - 3 * G, h[1] + 9 * G], hand: "locker", lage: "vorn" };
      const p = spiel(f, { wer: "locken-kurz", x: X + (m ? 20 : 0), y: B, g: G, blick: 90, saat: 2, ...MIENE.ruhig, arme: [HALT, {}], kopf: { neig: m ? -24 : 8 }, lehne: m ? -7 : 0, seh: m ? [0.7, -1] : [0.7, 0.5] }, m
        ? [[84, 14, { kopf: { neig: 0 }, lehne: 0, seh: [0.8, 0] }], [186, 8, MIENE.ernst], [226, 10, MIENE.froh]]
        : [[28, 8, { kopf: { neig: 0 }, seh: [0.8, 0], ...MIENE.ruhig }], [52, 44, { kopf: { neig: -26 }, lehne: -8, seh: [0.7, -1] }], [100, 8, MIENE.staunt], [150, 10, { ...MIENE.ratlos, seh: [0.7, -1] }], [184, 16, { kopf: { neig: 10 }, lehne: 0, seh: [0.7, 0.8], ...MIENE.ruhig }], [214, 18, { kopf: { neig: -26 }, lehne: -8, seh: [0.7, -1], ...MIENE.staunt }]]);
      const br = brett(h[0], h[1], G, 6);
      let s = this.land + (() => { const q = { ...p, strich: 5 }; q.ding = br; return stelle(q).svg; })();
      if (m) {
        /* die zweite geht vorbei, hält die Mappe vor den Berg, einmal quer, einmal hoch, und dreht sich um; da klappt die erste sie zu */
        const Z = 950, R = spiel(f, { wer: "bob-mit-pony", x: 180, y: B + 26, g: G, blick: 90, saat: 5, ...MIENE.ruhig }, [[0, "geh", Z, { dauer: 76 }], [84, 14, { kopf: { neig: -16 }, seh: [0.7, -0.9], lehne: 3 }], [122, 8, MIENE.muehe], [158, 8, { ...MIENE.ratlos }], [170, 16, { blick: 270, kopf: { neig: 0 }, lehne: 0, seh: [0.6, -0.1] }]]);
        const hoch = sanft(lin(f, 80, 14)) - sanft(lin(f, 156, 14)), quer = sanft(lin(f, 112, 12)) - sanft(lin(f, 144, 10)), zu = sanft(lin(f, 212, 12)), um = Math.cos(Math.PI * sanft(lin(f, 170, 16))), hx = R.x + (17 + 7 * hoch) * G * um, hy = R.y - (39 + 27 * hoch) * G;
        const am = { zu: [hx, hy], hand: "locker", lage: "vorn" }, am2 = { zu: [hx + 4 * G * um, hy - 4 * G], hand: "locker" }; R.arme = f < 178 ? [am, am2] : [am2, am];
        const auf = f < 212 ? sanft(lin(f, 72, 10)) : 1 - zu, mappe = bei(hx + 42 * um, hy, RQ("mappe", 0, 58, 1.35, { offen: auf, voll: 0 }), dreh(-90 * quer));
        if (f > 194) { const greift = sanft(lin(f, 196, 14)), los = sanft(lin(f, 228, 12)); p.arme = [greif([hx - 92, hy - 70 + 52 * zu], greift - los, { hand: "offen", lage: "vorn" }, p.arme[0]), p.arme[1]]; s = this.land + stelle({ ...p, ding: br }).svg; }
        s += stelle({ ...R, ding: mappe }).svg;
      }
      setze(this.g, s);
    }
  };
})();
const p82aufstieg = (() => {
  const id = "p82a", G = 2.75, Y = 880, SB = 58, SH = 44, X0 = 250, ORTE = [[X0 - 60, Y], [X0 - 4, Y]], PLATT = []; let x = X0, y = Y;
  const SAEULEN = [];
  for (let k = 0; k < 3; k++) { for (let i = 0; i < 3; i++) { y -= SH; SAEULEN.push([x, y, i < 2 ? SB : SB + 170]); ORTE.push([x + SB / 2 + 6, y]); x += SB; } PLATT.push([x - SB, y, ORTE.length]); ORTE.push([x + 50, y], [x + 106, y]); x += 170; }
  const SPITZE = [x, 160], teil = k => ORTE.slice(k ? 1 + k * 5 : 0, 7 + k * 5), TAKT = 8, AB = [8, 96, 178], DAUER = [48, 40, 40];
  const flach = (a, b) => { let s = ""; for (let i = 0, q = a; q < b; i++, q += 46) { const h = 14 + 20 * zufall(i * 5 + a); s += kiste(q, Y - h, 46, h, WEISS, 4); } return s; };
  const berg2 = u => { const H_ = [90, 170, 280, 520, 300, 190, 100], b = 58, x0 = 1470; let s = ""; H_.forEach((h, i) => { const q = h * sanft(lin(u, i * 0.07, 0.55)); if (q > 1) s += kiste(x0 + i * b, Y - q, b, q, i === 3 ? GRUEN : WEISS); }); return s; };
  return {
    n: 330,
    baue(svg) { [this.g] = lagen(svg, id); this.berg = flach(1300, 1470) + kiste(SPITZE[0], SPITZE[1], 74, Y - SPITZE[1]) + [[300, 0], [210, 1], [120, 2]].map(([h, i]) => kiste(SPITZE[0] + 74 + i * 46, Y - h, 46, h)).join("") + SAEULEN.map(([a, b, c]) => kiste(a, b, c, Y - b)).join("") + PLATT.map(([a, b], k) => wort((TEXTE.fragen)[k], a + (170 + SB) / 2, b + 66 , 34)).join(""); this.boden = steg(60, 1860, Y, Y + 60); },
    zeige(f) {
      const k = f < AB[1] - 2 ? 0 : f < AB[2] - 2 ? 1 : 2, o = k === 0 ? ORTE.slice(0, 7) : k === 1 ? ORTE.slice(5, 12) : ORTE.slice(10, 17), t = tritte(f, { orte: o, ab: AB[k], takt: TAKT, g: G });
      const an = AB[k] + 6 * TAKT, h = f - an, denkt = h > 4 && f < (AB[k + 1] ?? 999), p = { wer: "locken-kurz", saat: 2, ...MIENE.ruhig, seh: [0.7, 0], ...t, lid: MENSCH.lid(f, 2) };
      if (denkt && k < 2) { const u = sanft(lin(h, 4, 8)) - sanft(lin(h, 26, 7)); Object.assign(p, { ...MIENE.ratlos, seh: [0.7, 0.8], kopf: { neig: 12 * u } }); }
      if (k === 2 && h > 4) { const u = sanft(lin(f, 238, 12)); Object.assign(p, f < 262 ? { ...MIENE.ratlos, seh: [0.7, -1], kopf: { neig: -22 * u } } : { ...MIENE.staunt, seh: [0.9, -0.3], kopf: { neig: -22 + 18 * sanft(lin(f, 262, 10)) } }); }
      const hx = p.x + (8 + (p.lehne || 0) * 0.4) * G, hy = p.y - 45 * G; p.arme = [{ zu: [hx - 2 * G, hy + 7 * G], hand: "locker", lage: "vorn" }, p.arme[1]];
      const u2 = lin(f, 250, 44);
      setze(this.g, this.boden + (u2 > 0 ? berg2(u2) : flach(1470, 1870)) + this.berg + stelle({ ...p, strich: 4, ding: brett(hx, hy, G * 0.95, 6) }).svg + (u2 > 0 ? bei(1673, 0, kiste(-150, 796, 300, 84, WEISS) + wort(TEXTE.messstelle, 0, 838, 46), "") : ""));
    }
  };
})();

/* ---- Ein Kabel läuft durch drei Räume, im letzten geht das Leselicht aus (979) */
const p82kabel = (() => {
  const id = "p82l", Y = 838, OBEN = 250, X = [120, 680, 1240, 1800], G = 3.5, ZUG = 40, AUS = 128;
  return {
    n: 230,
    baue(svg) { [this.g] = lagen(svg, id, 1, RD); },
    zeige(f) {
      const u = lin(f, ZUG, 8), aus = f >= AUS, T = f - ZUG;
      /* die Welle im Kabel: vom Stecker nach rechts */
      const kabel = (x0, x1) => { const p = []; for (let x = x0; x <= x1; x += 14) { const q = T * 19 + 330, d = x - q, w = T > 0 ? 44 * Math.exp(-d * d / 9000) : 0; p.push([x, Y - 14 - Math.abs(w) - 3 * Math.sin(x / 47)]); } return strich(zieh(p), 9); };
      let s = kiste(X[0] - 26, OBEN - 26, X[3] - X[0] + 52, Y - OBEN + 78) + X.slice(0, 3).map((x, i) => kiste(x, OBEN, 560 - (i < 2 ? 18 : 0), Y - OBEN, i === 2 && aus ? INK : PAPIER)).join("");
      s += kiste(X[0], Y, X[3] - X[0], 26, WEISS);
      /* Raum 1: Steckdose, jemand zieht */
      const DOSE = [204, 668], P = spiel(f, { wer: "schnauzer", x: 420, y: Y, g: G, blick: 270, saat: 2, ...MIENE.ruhig, seh: [0.7, 0.2] }, [[12, 12, { lehne: 14, arme: [{}, { zu: [DOSE[0] + 62, DOSE[1]], hand: "faust" }] }], [30, 8, { ...MIENE.muehe }], [ZUG, 7, { lehne: -8, arme: [{}, { zu: [DOSE[0] + 128, DOSE[1] - 26], hand: "faust" }], ...MIENE.froh }], [64, 14, { lehne: 0, arme: [{}, { zu: [DOSE[0] + 150, DOSE[1] + 20], hand: "faust" }], ...MIENE.ruhig }]]);
      const S = stelle(P), H_ = S.haende[1], st = f < 24 ? [DOSE[0] + 62, DOSE[1]] : H_;
      s += RQ("steckdose", DOSE[0], DOSE[1] + 46, 0.84) + strich(`M${ecken([[st[0] + 10, st[1]]])}C${ecken([[st[0] + 120, st[1] + 20], [st[0] + 60, Y - 16], [500, Y - 14]])}`, 9) + bei(st[0] - 26, st[1], kiste(-14, -20, 44, 40, GRUEN) + strich("M-14,-9h-20M-14,9h-20", 6));
      /* Raum 2: ein Tisch mit Pflanze, die Welle hebt ihn an */
      const w2 = T > 0 ? Math.exp(-Math.pow((T * 19 + 330 - 950) / 120, 2)) : 0;
      s += kabel(500, 1500);
      s += bei(950, Y - 26 * w2, RQ("tisch", 0, 0, 0.66, { b: 420 }) + RQ("pflanze", 80, -116 - 14 * w2, 0.8, {}, { dreh: 8 * w2 }) + RQ("tasse", -70, -116 - 30 * w2, 0.8, { dampf: 1, f }));
      /* Raum 3: Sessel, Stehlampe, eine Person liest */
      const dunkel = aus, LX = 1650, licht = f < AUS - 6 || (f > AUS - 4 && f < AUS);
      if (!dunkel) {
        s += eck([[LX - 52, 420], [LX - 28, 350], [LX + 28, 350], [LX + 52, 420]], licht ? WEISS : INK) + strich(`M${LX},420V${Y}M${LX - 40},${Y}H${LX + 40}`, 9) + (licht ? strich(`M${LX - 70},446l-34,30M${LX - 30},450l-14,40M${LX + 30},450l14,40`, 4) : "") + strich(`M1500,${Y - 14}Q1580,${Y - 18} ${LX - 6},${Y - 10}`, 9);
        const q = { wer: "bob-mit-pony", x: 1440, y: Y, g: G, blick: 0, sitz: [1440, Y - 100], beine: [{ fuss: [1412, Y] }, { fuss: [1468, Y] }], ...MIENE.ruhig, seh: [0, 0.8], kopf: { neig: 0, dy: 2 }, lid: MENSCH.lid(f, 4), arme: [{ zu: [1400, Y - 168], hand: "locker" }, { zu: [1480, Y - 168], hand: "locker" }] };
        s += RQ("sessel", 1440, Y, 1.12) + stelle({ ...q, ding: eck([[1396, Y - 208], [1440, Y - 198], [1484, Y - 208], [1484, Y - 142], [1440, Y - 132], [1396, Y - 142]]) + strich(`M1440,${Y - 198}V${Y - 132}`, 3.5) }).svg;
      } else {
        const t = f - AUS, zu = t % 58 > 24 && t % 58 < 28, r = t < 18 ? 0 : t < 62 ? -7 : t < 100 ? 7 : 0, au = (x) => zu ? strich(`M${x - 13},${Y - 322}h26`, 5, WEISS) : ring(x, Y - 322, 15, WEISS, 0) + ring(x + r, Y - 322 + (t < 18 ? 4 : t > 100 ? 0 : -2), 7, INK, 0);
        s += au(1418) + au(1464) + strich(`M${LX - 52},420L${LX - 28},350H${LX + 28}L${LX + 52},420Z`, 3, WEISS);
      }
      s += [X[1], X[2]].map(x => kiste(x - 18, OBEN, 18, Y - OBEN, WEISS) + kiste(x - 18, Y - 34, 18, 34, INK, 0)).join("") + strich(`M${X[1] - 24},${Y - 15}h30M${X[2] - 24},${Y - 15}h30`, 9, INK);
      setze(this.g, s + S.svg);
    }
  };
})();

/* ---- Stadtplan aus acht Feldern, eines klappt auf (979) ------------------- */
const p82plan = (() => {
  const id = "p82p", FB = 380, FH = 330, X0 = 145, Y0 = 118, DX = 418, DY = 372, WAHL = 1, HALT = [28, 62, 92];
  const feld = i => [X0 + (i % 4) * DX, Y0 + Math.floor(i / 4) * DY];
  const BILD = [["buch", 1.5], null, ["klavier", 0.72], ["baum", 0.66], ["auto", 0.62], ["kochtopf", 1.15], ["koffer", 1.35], ["glocke", 1.55]];
  const rathaus = f => {
    const winkt = f > 40, fen = (x, y, b = 66, h = 104) => kiste(x - b / 2, y, b, h, INK) + strich(`M${x},${y}v${h}M${x - b / 2},${y + h / 2}h${b}`, 3.5, WEISS);
    let s = kiste(-62, -470, 124, 190) + eck([[-78, -470], [0, -548], [78, -470]], INK) + ring(0, -404, 36, f > 0 ? GRUEN : WEISS) + strich(`M0,-404V-430M0,-404H18`, 5) + eck([[-310, -286], [-262, -352], [262, -352], [310, -286]]) + kiste(-290, -286, 580, 286);
    s += [-232, -132, 132, 232].map(x => fen(x, -246)).join("") + [-232, 232].map(x => fen(x, -112, 66, 78)).join("") + kiste(-58, -112, 116, 112, INK) + kiste(-90, -14, 180, 14);
    /* das mittlere Fenster: darin steht die Person selbst */
    const p = { wer: "kopftuch", x: 0, y: -70, g: 1.9, blick: 0, saat: 2, ...(f > 26 && f < 46 ? MIENE.staunt : f >= 46 ? MIENE.froh : MIENE.ruhig), lid: MENSCH.lid(f, 2), beine: fussstand(0, -70, 1.9, 0), arme: [{}, winkt ? { von: {}, nach: { winkel: [150, 24 + 22 * Math.sin((f - 40) * 0.5)], hand: "offen" }, t: sanft(lin(f, 40, 8)) } : {}] };
    return s + `<clipPath id="${id}f"><rect x="-62" y="-264" width="124" height="124"/></clipPath>` + kiste(-62, -264, 124, 124, PAPIER) + `<g clip-path="url(#${id}f)">${stelle({ ...p, strich: 4 }).svg}</g>` + strich("M-62,-264h124v124h-124Z", 6) + kiste(-76, -140, 152, 14);
  };
  return {
    n: 250, varianten: { ganz: "Plan, Hand und Rathaus", plan: "nur der Plan, ohne Hand" },
    baue(svg, v) { this.v = v; [this.g] = lagen(svg, id, 1, RD); this.hand = {}; for (const [k, q] of Object.entries({ zeigt: { haltung: "zeigt" } })) this.hand[k] = handZeichnen({ g: 0.62, ansicht: "ruecken", dreh: -40, x: 0, y: 0, an: "zeigefinger", strich: 6, arm: 2600, ...q }).ganz; },
    zeige(f) {
      const ruhig = this.v === "plan", zoom = ruhig ? 0 : sanft(lin(f, 122, 26)), auf = ruhig ? 0 : sanft(lin(f, 150, 26)), tipp = ruhig ? 0 : sanft(lin(f, 104, 5)) - sanft(lin(f, 110, 6));
      let s = strich(`M${X0 - 19},${Y0 - 60}V900M` + [1, 2, 3].map(i => `${X0 + i * DX - 19},60V900`).join("M") + `M100,${Y0 + DY - 21}H1820`, 0) + "", wahl = "";
      for (let i = 0; i < 8; i++) {
        const [x, y] = feld(i), da = ruhig || true, w = i === WAHL;
        if (!w) { const q = BILD[i]; s += kiste(x, y, FB, FH) + RQ(q[0], x + FB / 2, y + FH - 62, q[1]); continue; }
        const k = mische(1, 2.5, zoom) * (1 - 0.03 * tipp), cx = mische(x + FB / 2, 960, zoom), cy = mische(y + FH / 2, 452, zoom), b = FB * k * mische(1, 0.98, zoom), h = FH * k * 0.98, L = cx - b / 2, O = cy - h / 2;
        const c = Math.cos(auf * 150 * Math.PI / 180), z = 90 * Math.sin(auf * 150 * Math.PI / 180);
        wahl = kiste(L, O, b, h) + (auf > 0.02 ? `<g transform="translate(${r1(cx)} ${r1(O + h - 40)}) scale(1.28)">${rathaus(f - 168)}</g>` : "") + (auf < 1 || c < 0 ? eck([[L, O], [L + b, O], [L + b + z, O + h * c], [L - z, O + h * c]], this.v !== "plan" && f > 106 && c > 0 ? GRUEN : WEISS) : "");
        if (c > 0.3) wahl += `<g transform="translate(${r1(cx)} ${r1(O + h * c / 2)}) scale(${r1(k * 100) / 100} ${r1(k * c * 100) / 100})">${wort("STAAT", 0, -62, 50)}${wort("UND", 0, 0, 50)}${wort("VERWALTUNG", 0, 62, 50)}</g>`;
      }
      if (!ruhig) {
        /* die Hand fährt über den Plan, hält kurz über zwei Feldern und tippt */
        const P = (i, dx = 60, dy = 90) => { const [x, y] = feld(i); return [x + FB / 2 + dx, y + FH / 2 + dy]; }, W_ = [[[1500, 1500], P(7), 4, 24], [P(7), P(2), 40, 20], [P(2), P(1, 90, 70), 76, 18], [P(1, 90, 70), [1500, 1560], 116, 22]]; let h = W_[0][0]; for (const [a, b, ab, n] of W_) if (f >= ab) h = punkt(a, b, sanft(lin(f, ab, n)));
        if (f < 140) wahl += bei(h[0] - 8 * tipp, h[1] - 14 * tipp, this.hand.zeigt);
      }
      setze(this.g, s + wahl);
    }
  };
})();

/* ---- Ein Blatt wird zu zwei, vier, acht (980) ------------------------------ */
const p82blatt = (() => {
  const id = "p82v", G = 4.7, B = 890, X = 430, LOS = 26, TEIL = [54, 78, 100], ZIEH = 122;
  const O = [X + 25 * G, B - 54 * G];
  /* Platz von Blatt i in der Stufe s: Reihen zu zwei, dann vier Spalten */
  const platz = (i, s) => { const n = 2 ** s, sp = s < 2 ? n : s === 2 ? 2 : 4, ze = n / sp; return [O[0] + 60 + (s ? 150 * (s === 3 ? 0.9 : 1) : 40) + (i % sp) * 200 + 24 * (Math.floor(i / sp) % 2), 470 + (Math.floor(i / sp) - (ze - 1) / 2) * 250]; };
  return {
    n: 220,
    baue(svg) { [this.g] = lagen(svg, id, 1, RD); this.boden = steg(180, 1500, B - 40, B + 34); },
    zeige(f) {
      const p = spiel(f, { wer: "bob-mit-pony", x: X, y: B, g: G, blick: 90, saat: 3, ...MIENE.ruhig, seh: [0.8, 0.1], arme: [{ zu: O, hand: "locker", lage: "vorn" }, { zu: [O[0] + 6, O[1] - 10], hand: "locker" }] }, [[LOS, 8, { arme: [{ zu: [O[0] - 26, O[1] - 22], hand: "offen", lage: "vorn" }, { zu: [O[0] - 18, O[1] - 34], hand: "offen" }], seh: [0.8, 0.5] }], [40, 8, { ...MIENE.ratlos, seh: [0.8, 0] }], [TEIL[0] + 4, 8, { ...MIENE.staunt, seh: [0.9, -0.1] }], [ZIEH + 10, 26, { arme: HAENGT, seh: [1, -0.3] }], [188, 12, { ...MIENE.ratlos, seh: [0.7, 0.9], arme: [{ winkel: [40, 66], hand: "offen" }, { winkel: [44, 62], hand: "offen" }], kopf: { neig: 10 } }]]);
      const s = TEIL.filter(t => f >= t).length, n = 2 ** s, t0 = s ? TEIL[s - 1] : LOS, u = sanft(lin(f, t0, 15)), fall_ = f < LOS ? 0 : 1; let bl = "";
      for (let i = 0; i < n; i++) {
        const z = platz(i, s), a = s ? platz(i >> 1, s - 1) : [O[0] + 38, O[1] - 20], q = f < LOS ? a : punkt(a, z, s ? u : sanft(lin(f, LOS, 12))), los = Math.max(0, f - ZIEH - (3 - i % 4) * 4), w = 5 * Math.sin(f / 9 + i * 1.7) * fall_ + (f < LOS ? -6 : 0) + Math.min(los, 30) * 0.4;
        const x = q[0] + 1.4 * los + 0.42 * los * los, y = q[1] + 9 * Math.sin(f / 13 + i) * fall_ - los * 1.6; if (x < W + 160) bl += bei(x, y, RQ("blatt", 0, 84, 1.4, {}, { gruen: false }) + (i === 0 ? kiste(-46, 48, 30, 20, GRUEN, 4) : ""), dreh(w));
      }
      setze(this.g, this.boden + (f < LOS + 4 ? stelle({ ...p, ding: bl }).svg : stelle(p).svg + bl));
    }
  };
})();

/* ---- Etiketten verhaken sich vor dem Regal (981) --------------------------- */
const p82haken = (() => {
  const id = "p82h", RX = 1470, Y = 880, F = [];
  /* Form, Größe, Ankunft, Platz im Knäuel, Drehung */
  const FORMEN = [
    (b, h) => eck([[-b / 2, 0], [-b / 2 + 26, -h / 2], [b / 2, -h / 2], [b / 2, h / 2], [-b / 2 + 26, h / 2]]) + ring(-b / 2 + 26, 0, 8, INK, 0), (b, h) => kiste(-b / 2, -h / 2, b, h) + strich(`M${-b / 2},${-h / 4}H${b / 2}`, 3.5) + ring(-b / 2 + 16, h / 2 - 16, 7, INK, 0),
    (b, h) => eck([[0, -h / 2], [b / 2, -h / 6], [b / 2, h / 2], [-b / 2, h / 2], [-b / 2, -h / 6]]) + ring(0, -h / 2 + 24, 8, INK, 0), (b, h) => eck([[-b / 2, -h / 2], [b / 2 - 24, -h / 2], [b / 2, 0], [b / 2 - 24, h / 2], [-b / 2, h / 2], [-b / 2 + 22, 0]])];
  const L = [[0, 330, 120, 8, 1120, 470, -14], [1, 170, 230, 22, 1010, 590, 9], [3, 300, 90, 36, 1150, 330, 22], [2, 150, 180, 50, 960, 380, -28], [0, 210, 90, 64, 1130, 650, -7], [1, 260, 110, 78, 880, 500, 31], [2, 120, 260, 92, 1040, 760, 74], [3, 200, 130, 106, 860, 680, -16], [0, 380, 80, 122, 960, 250, 12]];
  return {
    n: 230,
    baue(svg) { [this.g] = lagen(svg, id, 1, RD); this.boden = steg(300, 1760, Y - 30, Y + 34); },
    zeige(f) {
      const stoss = L.reduce((q, l) => q + feder(f - l[3] - 24, 1, 0.75, 7), 0) + 2.4 * feder(f - 184, 1, 0.75, 9); let s = "", faden = "";
      L.forEach(([a, b, h, ab, x, y, w], i) => {
        const u = lin(f, ab, 24); if (u <= 0) return; const v = u * (1.25 - 0.25 * u), ax = -260, ay = 180 + 520 * zufall(i * 11 + 2), px = mische(ax, x, v) + 7 * stoss * (1 - i * 0.05), py = mische(ay, y, v) - 120 * Math.sin(Math.PI * u) + 4 * stoss * (i % 2 ? 1 : -1), dr = mische(-70 + 140 * zufall(i * 5), w, sanft(u)) + 2.4 * stoss * (i % 3 - 1);
        /* die Fäden schlingen sich um das vorige Etikett */
        if (i && u >= 1) { const q = L[i - 1]; faden += strich(kurve([[px, py], [mische(px, q[4], 0.3) + 46, mische(py, q[5], 0.4) - 60], [mische(px, q[4], 0.7) - 40, mische(py, q[5], 0.6) + 50], [q[4] + 7 * stoss, q[5]]]), 4); }
        s += bei(px, py, FORMEN[a](b, h) + strich(zieh([[-b * 0.18, 2], [b * 0.3, 2]]) + zieh([[-b * 0.18, 20], [b * 0.12, 20]]), 4), dreh(dr));
      });
      /* ein kleines kommt noch, prallt ab und bleibt oben liegen */
      const u = lin(f, 160, 24), v = f - 184; if (u > 0) { const x = v < 0 ? mische(-120, 800, u) : 800 - 60 * sanft(lin(f, 184, 16)), y = v < 0 ? mische(620, 420, u) : 420 + 400 * Math.min(1, Math.pow(Math.max(0, v) / 22, 2)); s += bei(x, y, eck([[-46, 0], [-30, -24], [46, -24], [46, 24], [-30, 24]], GRUEN) + ring(-28, 0, 6, INK, 0), dreh(v < 0 ? 200 * u - 200 : -16 * Math.min(1, v / 22) * 1.1)); }
      setze(this.g, this.boden + RQ("fachregal", RX, Y, 1.72) + faden + s);
    }
  };
})();

/* ---- Umbau um den Topf (982) ------------------------------------------------ */
const p82umbau = (() => {
  const id = "p82u", Y = 790, G = 4.3, OBEN = 90, TX = 960, WECHSEL = [[34, 72], [142, 72]];
  /* drei Wände, je 1500 breit, auf Rollen */
  const rollen = x => [-640, 0, 640].map(d => ring(d, Y + 2, 17, INK) + bei(d, Y + 2, strich("M0,-9V9", 4, WEISS), dreh(x / 17 * 57))).join("");
  const wand = (k, x) => bei(x, 0, kiste(-740, OBEN, 1480, Y - OBEN - 16) + [
    RQ("fenster", -440, 520, 1.5) + ring(330, 330, 88) + strich("M330,330V268M330,330L376,352", 8) + kiste(-740, Y - 70, 1480, 54, WEISS, 4) + kiste(560, 330, 110, Y - 346, INK),
    RQ("regal", -430, Y - 18, 1.35) + kiste(210, 230, 420, 260) + strich("M250,430l90,-120l70,70l60,-90l110,140Z", 5) + Array.from({ length: 13 }, (_, i) => strich(`M${-740 + i * 123},${OBEN}V${OBEN + 70}`, 3.5)).join("") + strich(`M-740,${OBEN + 70}H740`, 3.5),
    RQ("tuer", 430, Y - 18, 1.3) + RQ("pinnwand", -400, 540, 1.1) + [0, 1, 2].map(i => kiste(-560 + i * 120, 330 + (i % 2) * 40, 80, 90, WEISS, 4)).join("")][k] + rollen(x));
  return {
    n: 250,
    baue(svg) { [this.g] = lagen(svg, id, 1, RD); this.boden = steg(-100, 2020, Y - 10, Y + 90, 60); },
    zeige(f) {
      const u = WECHSEL.map(([a, n]) => fahrt(f, a, n, 0.2)), T = 1900; let s = "";
      const X_ = [960 - T * u[0], 960 + T * (1 - u[0]) - T * u[1], 960 + T * (1 - u[1])];
      X_.forEach((x, k) => { if (x > -800 && x < W + 800) s += wand(k, x); });
      /* die Schiebenden gehen am hinteren Rand der Wand mit */
      const wehen = WECHSEL.reduce((q, [a, n]) => q + Math.sin(f * 0.35) * 5 * Math.sin(Math.PI * lin(f, a + 10, n)), 0);
      const topf = RQ("pflanze", TX, Y + 56, 1.45, { wachs: 0.75 }, { dreh: 0 }) + bei(TX, Y + 20, strich("M46,-44L92,-20", 3) + kiste(86, -34, 126, 50, GRUEN) + wort(TEXTE.schild, 149, -9, 36));
      let leute = ""; WECHSEL.forEach(([a, n], i) => { const x = X_[i + 1] + 860; if (f >= a - 4 && x < W + 240) { const m = MENSCH.gang(f, { von: [960 + T + 860, Y + 40], bis: [960 + 860, Y + 40], ab: a, g: G, takt: n / 17, schritt: T / 16 / G, blick: 270 }); leute += stelle({ ...m, x: m.x, wer: i ? "pferdeschwanz" : "schnauzer", ...MIENE.muehe, lehne: -12, arme: [{ zu: [m.x - 24 * G, Y - 40 * G], hand: "offen" }, { zu: [m.x - 24 * G, Y - 46 * G], hand: "offen" }] }).svg; } });
      setze(this.g, this.boden + s + `<g transform="rotate(${r1(wehen * 0.5)} ${TX} ${Y + 56})">${topf}</g>` + leute);
    }
  };
})();

/* ---- Eine Welle spült eine Zahl an (983) -------------------------------------- */
const p82zahl = (() => {
  const id = "p82z", G = 4.6, B = 800, X = 620, AN = [30, 66], ZURUECK = [84, 40];
  const strand = "M-20,760L300,776L820,800C1000,812 1100,850 1240,900L1500,1000L1700,1100H-20Z";
  return {
    n: 330, varianten: { zahl: "eine Zahl, sonst nichts", linie: "danach zieht die Person mit dem Stock eine Linie und bleibt auf ihrer Seite" },
    baue(svg, v, o = {}) { this.v = v === "linie" ? v : "zahl"; this.t = o.text || TEXTE.zahl; [this.g] = lagen(svg, id, 1, RD); },
    zeige(f0) {
      const zwei = this.v === "linie", f = zwei ? f0 + 150 : f0, kommt = sanft(lin(f, AN[0], AN[1] - AN[0])), weg_ = sanft(lin(f, ZURUECK[0], ZURUECK[1])), flut = kommt - weg_ + 0.05 * Math.sin(f / 17) * (1 - Math.abs(kommt - weg_));
      const ober = 912 - 96 * flut, ZX = mische(1560, 905, kommt), ZY = mische(890, 806, kommt) - (kommt > 0 && kommt < 1 ? 10 * Math.sin(f / 5) : 0);
      const tafel = f < AN[0] - 6 ? "" : bei(ZX, ZY, kiste(-84, -96, 168, 96, GRUEN) + wort(this.t, 0, -48, 74), dreh(mische(-16, 3, kommt) + (kommt < 1 ? 8 * Math.sin(f / 7) : 0)));
      /* hocken: Knie gebeugt, Rumpf nach vorn; später steht sie auf */
      const hoch = zwei ? sanft(lin(f0, 0, 20)) : 0, tief = 1 - hoch, x = X, st = MENSCH.stand(x, B, 90, G);
      const bei_ = { huefte: [-7 * tief, 11 * tief], lehne: 24 * tief, kruemme: 14 * tief };
      let p = { wer: "locken-kurz", x, y: B, g: G, blick: 90, saat: 2, lid: MENSCH.lid(f, 2), beine: st, ...bei_, ...MIENE.ruhig, seh: [0.7, 0.4], arme: [{ winkel: [36, 40] }, { winkel: [40, 36] }] };
      if (!zwei) { if (f > 74) Object.assign(p, MIENE.staunt, { seh: [0.7, 0.9], kopf: { neig: 8 } }); if (f > 130) Object.assign(p, MIENE.ratlos, { seh: [1, -0.3], kopf: { neig: -6 * sanft(lin(f, 130, 12)) } }); if (f > 190) Object.assign(p, MIENE.ruhig, { seh: [0.7, 0.9], kopf: { neig: 8 * sanft(lin(f, 190, 12)) } }); }
      let linie = "", stock = "";
      if (zwei) {
        const L0 = [800, 792], L1 = [716, 930], u = sanft(lin(f0, 52, 60)), nimmt = sanft(lin(f0, 24, 16)), sp = punkt([780, 720], punkt(L0, L1, u), sanft(lin(f0, 36, 14))), ab = sanft(lin(f0, 122, 16)), hand = [mische(sp[0] - 78, x + 26 * G * 0.8, ab), mische(sp[1] - 170, B - 40 * G, ab)];
        linie = u > 0 ? strich(kurve([0, 0.25, 0.5, 0.75, 1].filter(t => t <= u).concat([u]).map(t => { const q = punkt(L0, L1, t); return [q[0] + 5 * Math.sin(t * 9), q[1]]; })), 11) : "";
        const fuss = ab > 0 ? [mische(sp[0], hand[0] + 6, ab), mische(sp[1], B, ab)] : sp; stock = nimmt > 0 ? strich(zieh([[mische(hand[0], fuss[0], -0.55), mische(hand[1], fuss[1], -0.55)], fuss]), 13) + strich(zieh([[mische(hand[0], fuss[0], -0.55), mische(hand[1], fuss[1], -0.55)], fuss]), 5, WEISS) : "";
        p = { ...p, lehne: 24 * tief + 14 * (sanft(lin(f0, 36, 14)) - ab), arme: [nimmt > 0 ? greif(hand, nimmt, { hand: "faust", lage: "vorn", haelt: true }) : {}, {}], seh: [0.7, 0.8], ...(f0 > 140 ? { ...MIENE.froh, augen: "punkt", seh: [0.8, 0] } : {}) };
      }
      const wasser = NATUR.wasser(id + "w", f, { oben: ober, links: 560, rechts: W + 20, welle: 9 + 10 * Math.abs(kommt - weg_) * (kommt < 1 ? 1 : 0.4) });
      const sand = form(strand) + strich("M120,840h36M260,900h28M420,860h44M560,960h30M200,1000h40M700,1010h36", 4);
      setze(this.g, NATUR.wolke(330, 260, 260, { form: 0 }) + NATUR.wolke(1500, 210, 200, { form: 2 }) + wasser + sand + linie + tafel + stelle({ ...p, ding: stock }).svg);
    }
  };
})();

Object.assign(EFFEKTE, { p82wege, p82klinken, p82berg, p82aufstieg, p82kabel, p82plan, p82blatt, p82haken, p82umbau, p82zahl });
}
