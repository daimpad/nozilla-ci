/* Metaphern, Paket 83: Tore, Felder, Stände, Kacheln, Mosaik (984 bis 993).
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
/* alle Wörter im Bild */
const TEXTE = { tag: "1", felder: ["MUSS", "SOLL", "KANN"], wege: ["KOPIEREN", "VEREINBAREN"], rand: ["RECHT", "ORGANISATION"], reihe: ["FORMATE", "DATENRAUM", "REGELN", "RECHT"] };

/* Ein Ding springt auf: 0 bis 1, kurz darüber hinaus */
const plopp = n => n <= 0 ? 0 : Math.max(0, sanft(n / 7) + feder(n - 5, 0.16, 0.7, 5));

/* ---- Ein Zettel geht durch drei Tore, am letzten hängt ein Haken (984) ---- */
const p83tore = (() => {
  const id = "p83t", B = 810, T = [[470, 560, 250], [990, 420, 180], [1420, 290, 118]];
  /* Tor quer zum Weg, von links gesehen: nah liegt rechts unten, fern links oben */
  const S = 0.42, P = (X, u, v) => [X + u * 0.62, B - v + u * S];
  const tor = (X, h, b, gr) => {
    const d = 26, r = 34 + b * 0.06, q = (u, v, e = 0) => [P(X, u, v)[0] + e, P(X, u, v)[1]], a = b / 2, A = a + r;
    const pfosten = (u0, u1) => eck([q(u1, 0), q(u1, h), q(u1, h, d), q(u1, 0, d)], INK) + eck([q(u0, 0), q(u1, 0), q(u1, h), q(u0, h)]);
    return pfosten(-A, -a) + eck([q(-A, h + r), q(A, h + r), q(A, h + r, d), q(-A, h + r, d)], INK) + eck([q(A, h), q(A, h + r), q(A, h + r, d), q(A, h, d)], INK) + pfosten(a, A) + eck([q(-A, h), q(A, h), q(A, h + r), q(-A, h + r)]);
  };
  /* Der Zettel steht quer zum Weg: k macht ihn kleiner gefaltet, k = 1 ganz, 0.5 einmal gefaltet */
  const zettel = (x, y, k, w, gr) => { const b = 100, h = 230, e = [[-b, 0], [b, 0], [b, -h * k], [-b, -h * k]].map(([u, v]) => [x + u * 0.62, y + v + u * S]); const z = (v, l) => { const q = [[-b * 0.72, v], [b * l, v]].map(([u, t]) => [x + u * 0.62, y + t + u * S]); return zieh(q); }; return bei(0, 0, eck(e, gr ? GRUEN : WEISS) + strich([0.82, 0.66, 0.5, 0.34, 0.18].filter(t => t < k).map((t, i) => z(-h * t, i === 4 ? 0.1 : 0.72)).join(""), 5) + (k < 0.98 ? strich(zieh([e[3], e[2]]), 9) : "")); };
  return {
    n: 250,
    baue(svg) { [this.g] = lagen(svg, id, 1, RD); },
    zeige(f) {
      /* anlaufen, durch; am zweiten kurz stocken; vor dem dritten falten; dann zum Haken */
      const x = bahn(f, 90, [0, 34, 330], [34, 26, 760], [66, 14, 880], [92, 24, 1270], [138, 24, 1545], [174, 18, 1640]);
      const k = 1 - 0.5 * sanft(lin(f, 122, 10)) + 0.5 * sanft(lin(f, 168, 12)), an = sanft(lin(f, 186, 14)), schwebt = 8 * Math.sin(f / 8) * (1 - an), stoss = -26 * Math.max(0, feder(f - 80, 1, 0.5, 8));
      const y = B - 46 + schwebt - (f > 66 ? 6 : 0);
      const nachTor = i => x > T[i][0] + 6, z = zettel(x + stoss, y - 40 * an, k, 0, false); let s = "", drin = false;
      s += strich(`M120,${B + 6}H1800`, 0);
      for (let i = 2; i >= 0; i--) {
        if (!drin && nachTor(i)) { s += z; drin = true; }
        const [X, h, b] = T[i], r = 34 + b * 0.06; s += tor(X, h + 40, b);
        if (i === 2) { const [hx, hy] = [X + 210, 350], sw = 9 * feder(f - 190, 1, 0.4, 16); /* Ausleger mit Haken und Kalender */
          s = eck([[X - 40, hy - 18], [hx + 40, hy - 18], [hx + 40, hy], [X - 40, hy]], INK) + strich(`M${X + 14},${hy + 90}L${X + 100},${hy}`, 12) + s;
          s += strich(`M${hx},${hy}v26q0,18 16,18t16,-18`, 8) + bei(hx + 16, hy + 40, strich("M0,0L-54,40M0,0L54,40", 4) + RQ("kalender", 0, 176, 1.25, { text: TEXTE.tag }, { gruen: false }) + kiste(-65, 41, 130, 38, f > 200 ? GRUEN : INK, 5), dreh(sw)); }
      }
      if (!drin) s += z;
      setze(this.g, s);
    }
  };
})();

/* ---- Aufgaben auf drei Feldern, eine Hand schiebt zwei weiter (985) --------- */
const p83felder = (() => {
  const id = "p83f", Y0 = 600, Y1 = 862, FX = [360, 960, 1560], BF = 540;
  /* Ziel nach dem Einlaufen, danach Feld; alle wollen auf das erste */
  const A = [[0, 200, 740], [6, 390, 710], [14, 290, 830], [24, 450, 820], [36, 545, 760], [52, 1040, 790]], SCHUB = [[4, 96, 860, 760], [3, 142, 1530, 800]];
  const zettel = (x, y, f, laeuft, i, gr) => { const p = f * 0.7 + i, hub = laeuft ? Math.abs(Math.sin(p)) * 9 : 0, b = [Math.sin(p), Math.sin(p + Math.PI)].map(v => laeuft ? v : 0); return strich([-24, 24].map((d, j) => { const fx = x + d + b[j] * 22, fy = y - Math.max(0, Math.cos(p + j * Math.PI)) * (laeuft ? 14 : 0); return `M${r1(x + d)},${r1(y - 62 - hub)}L${r1(fx)},${r1(fy)}h16`; }).join(""), 8) + bei(x, y - 58 - hub, eck([[-62, -130], [62, -130], [62, 0], [-62, 0]], gr ? GRUEN : WEISS) + strich(`M-38,-98h76M-38,-70h76M-38,-42h${30 + 13 * (i % 4)}`, 5), dreh(laeuft ? 5 : 0)); };
  return {
    n: 220, varianten: { hand: "eine große Hand schiebt zwei weiter", felder: "nur die drei Felder, leer" },
    baue(svg, v, o = {}) { this.v = v; this.t = o.text || TEXTE.felder; [this.g] = lagen(svg, id, 1, RD); this.hand = handZeichnen({ haltung: "flach", ansicht: "seite", dreh: 128, x: 0, y: 0, g: 0.5, arm: 3400, an: "mitte", strich: 6 }).ganz; },
    zeige(f) {
      let s = FX.map((x, i) => { const m = 960 + (x - 960) * 0.9, h = BF / 2; return eck([[m - h * 0.9, Y0], [m + h * 0.9, Y0], [x + h, Y1], [x - h, Y1]]) + kiste(m - 150, Y0 - 330, 300, 104, i === 0 ? INK : WEISS) + strich(`M${m - 90},${Y0 - 226}V${Y0}M${m + 90},${Y0 - 226}V${Y0}`, 8) + wort(this.t[i], m, Y0 - 278, 70, i === 0 ? WEISS : INK); }).join("");
      if (this.v === "felder") return setze(this.g, s);
      const Q = A.map(([ab, x, y], i) => { const n = Math.round((x + 200) / 17), u = lin(f, ab, n); let px = mische(-200, x, u), py = y, geht = u > 0 && u < 1; for (const [j, a, zx, zy] of SCHUB) if (j === i) { const w = sanft(lin(f, a, 28)); px = mische(px, zx, w); py = mische(py, zy, w); geht = geht || (w > 0 && w < 1); } return { x: px, y: py, geht, i }; });
      /* gedrängelt wird auf dem ersten Feld */
      const eng = f > 60 && f < 92 ? 5 * Math.sin(f * 0.9) : 0; let h = "";
      s += Q.sort((a, b) => a.y - b.y).map(q => zettel(q.x + (q.i < 5 ? eng * (q.i % 2 ? 1 : -1) : 0), q.y, f, q.geht, q.i, q.i === 0 && f > 176)).join("");
      for (const [j, a] of SCHUB) { const q = Q.find(e => e.i === j), rein = sanft(lin(f, a - 16, 15)), raus = sanft(lin(f, a + 30, 16)), u = rein - raus; if (u > 0) h += bei(q.x - 120 - 760 * (1 - u), q.y - 150 - 700 * (1 - u), this.hand); }
      setze(this.g, s + h);
    }
  };
})();

/* ---- Rücken an Rücken an zwei Ständen (986) ----------------------------------- */
const p83stand = (() => {
  const id = "p83s", G = 4.1, B = 850, TW = { l: [40, 78, 122, 160], r: [54, 104, 146] }, NL = [4, 5, 6, 7, 8], NR = [4, 5, 6, 7];
  const zweig = (f, vz, t, wer, saat, nr, ruht) => {
    const X = 960 - vz * 118, sitz = [X, B - 90 * 1.33 * 0.98], n = t.filter(a => f >= a).length, tx = 960 - vz * 400, eilt = !ruht && Math.sin(f * 1.1 + saat) * 7;
    const hx = tx + vz * 84, hy = B - 252, p = { wer, x: X, y: B, g: G, blick: vz > 0 ? 270 : 90, saat, sitz, lehne: ruht ? 0 : 9, lid: MENSCH.lid(f, saat), ...MIENE.ruhig, seh: [vz > 0 ? 0.7 : 0.7, 0.3], beine: [0, 1].map(i => ({ fuss: [X - vz * (19 + 9 * i) * G, B] })) };
    const nah = { zu: [hx + eilt, hy - Math.abs(eilt) * 0.8], hand: "locker", lage: "vorn" }, fern = { zu: [hx - vz * 24 - eilt, hy - 6], hand: "locker" }; p.arme = vz > 0 ? [fern, nah] : [nah, fern];
    const stuhl = RQ("stuhl", X, B, 1.33, {}, { sx: vz > 0 ? -1 : 1 }), tisch = kiste(tx - 170, B - 232, 340, 26) + kiste(tx - 150, B - 206, 18, 206) + kiste(tx + 132, B - 206, 18, 206), laptop = eck([[tx - vz * 30, B - 232], [tx - vz * 72, B - 390], [tx - vz * 90, B - 390], [tx - vz * 48, B - 232]], INK) + kiste(Math.min(tx - vz * 40, tx + vz * 92), B - 246, 132, 14, INK);
    return stuhl + stelle(p).svg + tisch + laptop;
  };
  const datei = (x, y, k, n, gr = false) => bei(x, y, eck([[-70, -170], [36, -170], [70, -136], [70, 0], [-70, 0]], gr ? GRUEN : WEISS) + strich("M36,-170V-136H70", 4) + wort(String(n), 0, -72, 96), ` scale(${r1(k * 100) / 100})`);
  return {
    n: 270, varianten: { getrennt: "zwei Stände, die Nummern laufen auseinander", hoechste: "danach rückt die höchste Nummer nach vorn und bekommt den Haken" },
    baue(svg, v) { this.v = v; [this.g] = lagen(svg, id, 1, RD); this.boden = steg(230, 1690, B - 26, B + 40); },
    zeige(f) {
      const zwei = this.v === "hoechste", ruht = zwei && f > 184; let s = "";
      const reihe = (vz, t, N) => N.map((n, i) => { const da = i === 0 ? 1 : lin(f, t[i - 1], 9); if (da <= 0) return ""; const x0 = 960 - vz * (150 + i * 165), hoch = n === 8 && zwei ? sanft(lin(f, 196, 18)) : 0, weg_ = zwei && n !== 8 ? sanft(lin(f, 190, 18)) : 0, k = da < 1 ? 0.82 * (0.6 + 0.4 * plopp(f - t[i - 1])) : 0.82; return [n === 8 ? 1 : 0, datei(mische(x0, 960, hoch), mische(mische(B - 260, 360, sanft(da)), 316, hoch) - 22 * weg_, mische(k, 1.45, hoch) * (1 - 0.3 * weg_), n)]; }).filter(Boolean);
      const alle = [...reihe(1, TW.l, NL), ...reihe(-1, TW.r, NR)].sort((a, b) => a[0] - b[0]).map(e => e[1]).join("");
      const haken = zwei && f > 222 ? bei(1086, 150, `<g transform="scale(${r1(100 * plopp(f - 222)) / 100})">${RQ("haken", 0, 40, 1.5, {}, { gruen: true })}</g>`) : "";
      s = this.boden + zweig(f, 1, TW.l, "zwei-knoten", 3, NL, ruht) + zweig(f, -1, TW.r, "seitenscheitel", 5, NR, ruht) + alle + haken + (zwei ? "" : kiste(955, B - 300, 10, 300, GRUEN, 4));
      setze(this.g, s);
    }
  };
})();

/* ---- Briefkasten, aus dem überall Papier ragt (987) ----------------------------- */
const p83kasten = (() => {
  const id = "p83k", G = 4.6, B = 850, X = 1240, Y = 330, BK = 330, HK = 300, ZUG = [[50, 60], [128, 66]];
  /* Papier: Ansatz am Kasten, Richtung, Länge */
  const R = [[-120, 0, -100, 120], [-60, 0, -74, 150], [10, 0, -96, 180], [76, 0, -62, 130], [126, 0, -80, 100], [-100, 1, 102, 120], [-30, 1, 84, 150], [60, 1, 96, 110], [118, 1, 70, 90], [-1, 2, 176, 110], [-1, 3, 8, 150], [-2, 3, -14, 120]];
  const blatt = (l, i, gr) => kiste(-20, -44, l + 20, 88, gr ? GRUEN : WEISS, 5) + strich(`M${l - 34},-26v52M${l - 56},-26v52` + (l > 90 ? `M${l - 78},-26v${20 + 8 * (i % 4)}` : ""), 4);
  return {
    n: 240,
    baue(svg) { [this.g] = lagen(svg, id, 1, RD); this.boden = steg(260, 1660, B - 26, B + 40); },
    zeige(f) {
      /* gezogen wird an 9, dabei verschwindet 10 auf der anderen Seite */
      const u = 0.62 * sanft(lin(f, 50, 34)) - 0.62 * sanft(lin(f, 104, 14)) + 1 * sanft(lin(f, 128, 40)), ruck = f > 50 && f < 88 || f > 128 && f < 170 ? 2.5 * Math.sin(f * 1.3) : 0, L9 = 130 + 150 * u, L10 = 170 - 150 * u;
      const HX = X - BK / 2 - L9 + 24, HY = Y + 190; let s = kiste(X - 18, Y + HK, 36, B - Y - HK, INK);
      R.forEach(([p, seite, w, l], i) => { const zit = ruck * (i % 2 ? 1 : -1) * 0.6; const a = seite === 0 ? [X + p, Y + 14] : seite === 1 ? [X + p, Y + HK - 10] : seite === 2 ? [X - BK / 2 + 14, HY] : [X + BK / 2 - 14, p === -1 ? HY - 20 : HY + 84]; s += bei(a[0], a[1], blatt(i === 9 ? L9 : i === 10 ? L10 : l, i, i === 10), dreh((i === 9 ? 180 : w) + zit)); });
      s += bei(X, Y, kiste(-BK / 2, 0, BK, HK) + eck([[-BK / 2 - 16, 0], [-BK / 2 + 30, -46], [BK / 2 - 30, -46], [BK / 2 + 16, 0]], INK) + kiste(-96, 60, 192, 26, INK, 0) + strich("M-60,140H60V220H-60ZM-60,140L0,186L60,140", 5), dreh(ruck * 0.35));
      const px = HX - 32 * G, zieht = f > 40 && f < 100 || f > 120 && f < 176;
      const p = spiel(f, { wer: "locs", x: px - 130 * u * 0, y: B, g: G, blick: 90, saat: 2, ...MIENE.ruhig, seh: [0.8, 0.2] }, [[28, 14, { ...MIENE.muehe }], [96, 8, { ...MIENE.ratlos, seh: [0.9, -0.2] }], [120, 10, MIENE.muehe], [172, 10, { ...MIENE.staunt, seh: [1, -0.1] }], [200, 10, { ...MIENE.ratlos, seh: [0.8, 0.3] }]]);
      const greifen = sanft(lin(f, 18, 16)); p.lehne = zieht ? -9 * Math.min(1, u * 1.6) : 2; p.x = 700; p.beine = fussstand(700, B, G, 90);
      const q = [HX, HY]; p.arme = [greif(q, greifen, { hand: "locker", lage: "vorn", haelt: true }), greif([HX + 8, HY + 16], greifen, { hand: "locker", haelt: true })];
      setze(this.g, this.boden + s + stelle(p).svg);
    }
  };
})();

/* ---- Eine schwere Kiste von einem Schild zum anderen (988) ------------------------ */
const p83kiste = (() => {
  const id = "p83q", G = 4.4, B = 830, KB = 420, KH = 400, X0 = 620, X1 = 1340, RUCK = [[24, 34], [70, 34], [116, 34], [162, 34]];
  return {
    n: 260,
    baue(svg, v, o = {}) { this.t = o.text || TEXTE.wege; [this.g] = lagen(svg, id, 1, RD); this.boden = steg(120, 1800, B - 30, B + 34); },
    zeige(f) {
      /* vier Rucke; zwischen zweien verschnaufen beide */
      const u = RUCK.reduce((q, [a, n]) => q + sanft(lin(f, a, n)) / 4, 0), K = mische(X0, X1, u), schiebt = RUCK.some(([a, n]) => f >= a - 5 && f < a + n), fertig = f > 200, kippt = RUCK.reduce((q, [a, n]) => q + 1.6 * Math.sin(Math.PI * lin(f, a, n)), 0);
      const schild = (x, t, gr) => kiste(x - 9, B - 640, 18, 620, INK) + kiste(x - 190, B - 740, 380, 104, gr ? GRUEN : WEISS) + wort(t, x, B - 688, 56);
      let s = this.boden + schild(X0, this.t[0], false) + schild(X1, this.t[1], f > 200);
      s += bei(K, B, kiste(-KB / 2, -KH, KB, KH, INK) + strich(`M${-KB / 2 + 26},${-KH + 26}H${KB / 2 - 26}V-26H${-KB / 2 + 26}ZM${-KB / 2 + 26},-26L${KB / 2 - 26},${-KH + 26}M${-KB / 2 + 26},${-KH + 86}H${KB / 2 - 26}M${-KB / 2 + 26},-86H${KB / 2 - 26}`, 4, WEISS), `rotate(${r1(-kippt * 0.5)} ${KB / 2} 0)`);
      const figur = (ab, wer, saat, hinten) => {
        const hand = K - KB / 2 - 2, weg_ = mische(X0, X1, u) - X0, sw = 26 * G, takt = weg_ + ab * 0.5; /* Füße: jeder steht, bis die Kiste ihn eine Schrittweite hinter sich lässt */
        const zweite = ab > 200, x = hand - ab, F = [0, 1].map(i => { const pos = (weg_ + i * sw / 2) / sw, k = Math.floor(pos), r = pos - k, vor = sanft(klemm((r - 0.5) * 2, 0, 1)); return { fuss: [x - weg_ + (k + vor) * sw - i * sw / 2 - 6 * G, B + (hinten ? -14 : 4) - (vor > 0 && vor < 1 ? 16 * Math.sin(Math.PI * vor) : 0)] }; });
        const l = schiebt ? 26 : fertig ? 4 : 14, p = { wer, x, y: B + (hinten ? -14 : 4), g: G, blick: 90, saat, lid: MENSCH.lid(f, saat), lehne: l, ...(schiebt ? MIENE.muehe : fertig ? MIENE.froh : MIENE.ernst), seh: [0.8, 0], beine: F, kopf: { neig: schiebt ? -10 : fertig ? -4 : 6 } };
        const hoehe = B - (zweite ? 46 : 62) * G, zx = zweite ? hand - 128 + (schiebt ? 22 : 0) : hand; p.arme = [{ zu: [zx, hoehe], hand: "offen", lage: "vorn" }, { zu: [zx, hoehe - 34], hand: "offen" }]; return stelle(p).svg;
      };
      setze(this.g, s + figur(112, "pferdeschwanz", 2, true) + figur(292, "eckige-brille", 5, false));
    }
  };
})();

/* ---- Ein Blatt wandert höflich im Kreis (989) ----------------------------------- */
const p83hoeflich = (() => {
  const id = "p83h", G = 4.7, TY = 640, X = [430, 960, 1490], WER = ["beanie", "eckige-brille", "schirmmuetze"];
  /* Weg des Blatts: von wem zu wem; 3 ist die Mitte */
  const ORT = [[560, 735], [960, 712], [1360, 735], [960, 770]], W_ = [[26, 3, 1, 1], [50, 1, 0, 1], [96, 0, 2, 0], [142, 2, 1, 2], [186, 1, 3, 1]];
  return {
    n: 250,
    baue(svg) { [this.g] = lagen(svg, id, 1, RD); },
    zeige(f) {
      let q = ORT[3], wer = -1, blickt = 3; for (const [ab, a, b, w] of W_) if (f >= ab) { q = punkt(ORT[a], ORT[b], fahrt(f, ab, 24)); wer = f < ab + 26 ? w : -1; blickt = b; }
      const blatt = (x, y) => { const w = (x - 960) * 0.02; return eck([[x - 92 + w, y - 34], [x + 92 + w, y - 34], [x + 112, y + 34], [x - 112, y + 34]], WEISS) + (f > 214 ? kiste(x - 26, y - 8, 52, 12, GRUEN, 4) : ""); };
      let s = "", vorn = "";
      X.forEach((x, i) => {
        const dran = wer === i, gleich = W_.some(([ab, , , w]) => w === i && f >= ab - 12 && f < ab), d = klemm((q[0] - x) / 500, -1, 1), bekam = W_.some(([ab, , b]) => b === i && f >= ab + 24 && f < ab + 40);
        const p = { wer: WER[i], x, y: 930, g: G, blick: 0, saat: i * 3 + 1, lid: MENSCH.lid(f, i + 1), ...(dran ? MIENE.froh : bekam ? MIENE.staunt : MIENE.ruhig), seh: [d, 0.75], kopf: { neig: 4 * d + (dran ? 7 * Math.sin(Math.PI * klemm((f - W_.find(e => e[3] === i && f < e[0] + 26)[0]) / 26, 0, 1)) : 0) } };
        const ruhe = s_ => ({ zu: [x + s_ * 12 * G, 706], hand: "locker", lage: "vorn" });
        const seite = q[0] >= x ? 1 : 0, hin = [q[0] + (q[0] > x ? -92 : q[0] < x ? 92 : 40), q[1] - 8], weit_ = Math.hypot(hin[0] - (x + (seite ? 15 : -15) * G), hin[1] - (930 - 55 * G)) > 36 * G, u = gleich ? sanft(lin(f, W_.find(e => e[3] === i && f < e[0])[0] - 12, 12)) : dran && !weit_ ? 1 : 0;
        p.arme = [ruhe(-1), ruhe(1)]; if (u > 0) p.arme[seite] = greif(hin, u, { hand: "offen", lage: "vorn" }, p.arme[seite]);
        const bild = stelle({ ...p, ding: "@@" }); const [a, b] = bild.svg.split("@@"); s += a; vorn += b || "";
      });
      const tisch = eck([[250, 660], [1670, 660], [1790, 826], [130, 826]]) + kiste(130, 826, 1660, 124) + kiste(130, 826, 1660, 24, INK);
      setze(this.g, s + tisch + blatt(...q) + vorn);
    }
  };
})();

/* ---- Drei halten einen Riesenstift (990) -------------------------------------------- */
const p83stift = (() => {
  const id = "p83r", G = 4.2, B = 730, X0 = 300, X1 = 780, AB = 24, N = 190, WI = 19.5, C = Math.cos(WI * Math.PI / 180), S = Math.sin(WI * Math.PI / 180);
  const zug_ = t => 16 * Math.sin(t * 21) * (1 - 0.6 * t) + 9 * Math.sin(t * 47) * (1 - t);
  return {
    n: 250,
    baue(svg) { [this.g] = lagen(svg, id, 1, RD); },
    zeige(f) {
      const u = lin(f, AB, N), x = mische(X0, X1, u), y = 812 + zug_(u), blatt = eck([[170, 690], [1700, 690], [1830, 864], [60, 864]]);
      let linie = ""; const n = Math.ceil(u * 90); if (n > 1) linie = strich(kurve(Array.from({ length: n + 1 }, (_, i) => { const t = Math.min(i / 90, u); return [mische(X0, X1, t), 812 + zug_(t)]; })), 11);
      const am = d => [x + d * C, y - d * S];
      const stift = bei(x, y, `<g transform="rotate(${-WI})">` + eck([[0, 0], [120, -48], [120, 48]]) + eck([[0, 0], [44, -18], [44, 18]], INK) + kiste(120, -48, 860, 96, GRUEN) + strich("M120,-16H980M120,16H980", 4) + kiste(980, -48, 40, 96, INK) + eck([[1020, -44], [1080, -44], [1080, 44], [1020, 44]]) + "</g>");
      const leute = [[330, "beanie", 2, "schmal"], [600, "grau-gewellt", 4], [820, "schirmmuetze", 6]].map(([d, wer, saat], i) => {
        const px = d * C - 8, m = MENSCH.gang(f, { von: [X0 + px, B + 0], bis: [X1 + px, B + 0], ab: AB, g: G, takt: N / 8, schritt: (X1 - X0) / 7 / G, blick: 90 }), h = am(d), a = [h[0] - 10, h[1] + 44], b = [h[0] + 46, h[1] + 24];
        const tief = i === 0 ? 1 : 0;
        return { hin: stelle({ ...m, wer, ...(u < 1 ? MIENE.muehe : MIENE.froh), seh: [-0.2, 0.7], lehne: 6 + 14 * tief, arme: [{ zu: a, hand: "faust", lage: "vorn", haelt: true }, { zu: b, hand: "faust", haelt: true }], ding: "@@" }).svg.split("@@") };
      });
      setze(this.g, blatt + linie + leute.map(l => l.hin[0]).join("") + stift + leute.map(l => l.hin[1] || "").join(""));
    }
  };
})();

/* ---- Drei Hände, ein Stift, alle höflich (991) ------------------------------------------ */
const p83haende = (() => {
  const id = "p83a", Z = [960, 470];
  /* Ruheort, Zielort, Anfang und Ende jedes Vorstoßes mit Weite */
  const H_ = [{ von: [300, 330], zu: [700, 440], dreh: 78, z: [[16, 34, 1], [100, 122, 0.55], [168, 184, 0.35]] }, { von: [1660, 300], zu: [1230, 440], dreh: -80, links: true, z: [[22, 36, 1], [90, 118, 0.9], [172, 186, 0.3]] }, { von: [1000, 1060], zu: [980, 690], dreh: 4, z: [[28, 38, 1], [104, 124, 0.5], [150, 182, 0.9]] }];
  return {
    n: 240,
    baue(svg) { [this.g] = lagen(svg, id, 1, RD); this.h = H_.map(h => handZeichnen({ haltung: "offen", ansicht: "ruecken", dreh: h.dreh, links: !!h.links, x: 0, y: 0, g: 0.72, arm: 2400, an: "mitte", strich: 7 }).ganz); },
    zeige(f) {
      const roll = 7 * feder(f - 40, 1, 0.5, 9);
      let s = RQ("riesenstift", Z[0], Z[1] + 42 * 0.92, 0.92, {}, { gruen: true, dreh: roll * 0.4 });
      H_.forEach((h, i) => { const u = h.z.reduce((q, [a, b, w]) => Math.max(q, w * (sanft(lin(f, a, 14)) - sanft(lin(f, b + 6, 20)))), 0), p = punkt(h.von, h.zu, u); s += bei(p[0], p[1], this.h[i]); });
      setze(this.g, s);
    }
  };
})();

/* ---- Kacheln von oben, zehn Anordnungen (992) -------------------------------------------- */
const p83kacheln = (() => {
  const id = "p83c", K = 1.9, D = 150 * K, M = [960, 440], ZE = ["vogel", "traktor", "grenze", "wolke"];
  const kach = (x, y, o = {}, k = K, w = 0) => bei(x, y, RQ("kachel", 0, 75 * k, k, o, { gruen: o.gr }), w ? dreh(w) : "");
  const viereck = (k = K) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [M[0] + a * 75 * k, M[1] + b * 75 * k]), FERN = [[330, 230], [1570, 260], [390, 670], [1530, 650]];
  /* vier Kacheln fahren von a nach b */
  const vier = (f, a, b, k = K, ab = 14, o = {}) => ZE.map((z, i) => { const u = fahrt(f, ab + i * 5, 34); return kach(...punkt(a[i], b[i], u), { zeichen: z, ...o }, k, (1 - u) * (a === b ? 0 : [-9, 7, 6, -8][i])); }).join("");
  const V = {
    verstreut: f => ZE.map((z, i) => kach(FERN[i][0] + 10 * Math.sin(f / 19 + i), FERN[i][1] + 7 * Math.sin(f / 23 + i * 2), { zeichen: z, gr: i === 0 }, K, [-9, 7, 6, -8][i])).join(""),
    zusammen: f => vier(f, FERN, viereck(), K, 8) + (f > 58 ? `<g transform="translate(${M[0]} ${M[1]}) scale(${r1(125 * plopp(f - 58)) / 100})">${RQ("kachel", 0, 75, 1, { zeichen: "nest" }, { gruen: true })}</g>` : ""),
    umrisse: f => kach(960 - 1.5 * 340, 450, { zeichen: "vogel", gr: true }) + [1, 2, 3].map(i => { const u = lin(f, 10 + i * 18, 14); return u > 0 ? kach(960 + (i - 1.5) * 340, 450 - 90 * (1 - sanft(u)), { umriss: true }) : ""; }).join(""),
    kanten: f => { const u = fahrt(f, 14, 30), st = 10 * feder(f - 44, 1, 0.9, 5); return kach(mische(560, 960 - 165, u) - st, M[1], { zeichen: "vogel" }, 2.2) + kach(mische(1360, 960 + 165, u) + st, M[1], { zeichen: "traktor" }, 2.2) + (u >= 1 ? strich(`M960,${M[1] - 235}v52M960,${M[1] + 183}v52`, 12, INK) + strich(`M960,${M[1] - 231}v44M960,${M[1] + 187}v44`, 6, GRUEN) : ""); },
    raster: f => { const u = sanft(lin(f, 12, 26)), s = D + 70, y0 = M[1] - s; let g = ""; for (let i = 0; i <= 4; i++) { const v = sanft(lin(f, 8 + i * 4, 18)); g += `M${960 - 2 * s + i * s},${y0}V${r1(y0 + 2 * s * v)}`; } for (let j = 0; j <= 2; j++) { const v = sanft(lin(f, 12 + j * 5, 24)); g += `M${960 - 2 * s},${y0 + j * s}H${r1(960 - 2 * s + 4 * s * v)}`; } const P = [[-1.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [1.5, 0.5]].map(([a, b]) => [960 + a * s, M[1] + b * s]); return strich(g, 9) + ZE.map((z, i) => { const v = fahrt(f, 26 + i * 7, 22); return kach(P[i][0] + [34, -30, 26, -36][i] * (1 - v), P[i][1] + [-26, 30, 28, -22][i] * (1 - v), { zeichen: z, gr: i === 0 && v >= 1 }, K, [-8, 9, 7, -6][i] * (1 - v)); }).join(""); },
    umriss: f => { const P = [[420, 300], [700, 150], [1010, 190], [1330, 130], [1560, 330], [1500, 610], [1220, 760], [880, 710], [560, 770], [390, 560], [420, 300]], u = lin(f, 14, 70) * 10, n = Math.floor(u), q = P.slice(0, n + 1); if (n < 10) q.push(punkt(P[n], P[n + 1], u - n)); return ZE.map((z, i) => kach(...[[650, 340], [1230, 320], [700, 570], [1260, 570]][i], { zeichen: z }, 1.45, [-4, 5, 3, -5][i])).join("") + (u > 0.1 ? strich(kurve(q), 26) + strich(kurve(q), 14, GRUEN) : ""); },
    rand: (f, t) => vier(f, viereck(), viereck()) + [0, 1].map(i => { const v = fahrt(f, 18 + i * 22, 30), x = i ? mische(2150, M[0] + D + 200, v) : mische(-230, M[0] - D - 200, v), b = i ? 380 : 260; return kiste(x - b / 2 + (i ? 40 : 0), M[1] - 66, b, 132, i ? WEISS : GRUEN) + wort(t[i], x + (i ? 40 : 0), M[1], 46); }).join(""),
    spalt: f => { const a = fahrt(f, 14, 30), z = sanft(lin(f, 54, 16)), n = fahrt(f, 74, 18), st = 12 * feder(f - 44, 1, 0.8, 6) + 8 * feder(f - 92, 1, 0.8, 6), k = 2.2, d = 75 * k + 26 * k / 2, u = a - 0.35 * z + 0.35 * n; return kach(mische(520, 960 - d, u) - st, M[1], { zeichen: "vogel", rechts: "zacke" }, k) + kach(mische(1400, 960 + d, u) + st, M[1], { zeichen: "traktor", links: "kerbe-tief" }, k); },
    greift: f => { const u = fahrt(f, 14, 34), st = 5 * feder(f - 48, 1, 0.9, 5), k = 2.2, d = 75 * k; return kach(mische(1400, 960 + d, u) + st, M[1], { zeichen: "traktor", links: "kerbe" }, k) + kach(mische(520, 960 - d, u) - st, M[1], { zeichen: "vogel", rechts: "zacke", gr: u >= 1 }, k); },
    reihe: (f, t) => t.map((w, i) => { const v = fahrt(f, 8 + i * 14, 24), b = 390, x = 960 + (i - 1.5) * b; return bei(x, mische(-260, M[1], v), kiste(-b / 2, -b / 2, b, b, i === 3 && f > 80 ? GRUEN : WEISS) + wort(w, 0, 0, 52), dreh((1 - v) * (i % 2 ? 14 : -12))); }).join(""),
    waechst: f => { const v = [fahrt(f, 24, 28), fahrt(f, 66, 28)], y = M[1] + 40; return kach(960 - D / 2 * v[0], y, { zeichen: "vogel", gr: true }) + (v[0] > 0 ? kach(mische(2080, 960 + D / 2, v[0]), y, { zeichen: "traktor" }) : "") + (v[1] > 0 ? kach(960 - D / 2, mische(-240, y - D, v[1]), { zeichen: "wolke" }) : ""); }
  };
  return {
    n: 130, varianten: { verstreut: "vier Kacheln weit auseinander, die Mitte ist leer", zusammen: "Kante an Kante, in der Mitte das Nest", umrisse: "eine Kachel, daneben drei leere Umrisse", kanten: "zwei stoßen mit geraden Kanten aneinander", raster: "ein Raster liegt darunter, jede in ihrem Feld", umriss: "eine einzige Linie um alle", rand: "zwei kleine Tafeln rücken an den Rand", spalt: "Zacke und Kerbe passen nicht, es bleibt ein Spalt", greift: "Zacke und Kerbe greifen ineinander", reihe: "vier Kacheln mit Wörtern nebeneinander", waechst: "an eine Kachel legen sich eine zweite und eine dritte" },
    baue(svg, v, o = {}) { this.v = V[v] ? v : "verstreut"; this.t = o.text || TEXTE[this.v]; [this.g] = lagen(svg, id, 1, RD); },
    zeige(f) { setze(this.g, V[this.v](f, this.t)); }
  };
})();

/* ---- Mosaik auf dem Boden, Menschen darum herum (993) ---------------------------------------- */
const p83mosaik = (() => {
  const id = "p83m", M = [960, 640], K = 1.6, G = 3.7;
  /* Bodenebene: x nach rechts unten, y nach links unten */
  const boden = s => `<g transform="matrix(.866 .42 -.866 .42 ${M[0]} ${M[1]})">${s}</g>`, dick = (n, h) => { const a = 75 * K * n, P = [[-a, a], [a, a], [a, -a]].map(([x, y]) => [M[0] + 0.866 * (x - y), M[1] + 0.42 * (x + y)]); return eck([P[0], P[1], [P[1][0], P[1][1] + h], [P[0][0], P[0][1] + h]], WEISS) + eck([P[1], P[2], [P[2][0], P[2][1] + h], [P[1][0], P[1][1] + h]], INK); };
  const mosaik = nest => dick(2, 20) + boden([["vogel", -1, -1], ["traktor", 1, -1], ["grenze", -1, 1], ["wolke", 1, 1]].map(([z, a, b]) => RQ("kachel", a * 75 * K, b * 75 * K + 75 * K, K, { zeichen: z })).join("") + (nest ? RQ("kachel", 0, 75 * 1.15, 1.15, { zeichen: "nest" }, { gruen: true }) : ""));
  return {
    n: 240, varianten: { schief: "drei stehen darum herum, jede sieht es anders", einig: "alle sehen hin, niemand legt den Kopf schief", allein: "eine einzelne Kachel, eine Person geht darum herum" },
    baue(svg, v) { this.v = v; [this.g] = lagen(svg, id, 1, RD); },
    zeige(f) {
      if (this.v === "allein") {
        const KR = Array.from({ length: 25 }, (_, i) => { const a = (200 + i * 15) * Math.PI / 180; return [M[0] + 480 * Math.cos(a), M[1] + 30 + 200 * Math.sin(a)]; });
        const p = spiel(f, { wer: "pferdeschwanz", x: KR[0][0], y: KR[0][1], g: G, blick: 0, saat: 3, ...MIENE.ruhig }, [[8, "geh", KR.slice(1), { dauer: 200 }], [214, 12, { ...MIENE.ratlos, blick: 90, seh: [0.8, 0.7], kopf: { neig: 8 } }]]);
        const k = dick(1, 20) + boden(RQ("kachel", 0, 75 * K, K, { zeichen: "vogel" }, { gruen: true })), fig = stelle(p).svg; return setze(this.g, p.y < M[1] ? fig + k : k + fig);
      }
      const einig = this.v === "einig", PL = [[470, 680, 90, "eckige-brille", 2, -1], [1450, 680, 270, "beanie", 4, 1], [960, 424, 0, "schirmmuetze", 6, 1]];
      const L = PL.map(([x, y, b, wer, saat, sg], i) => { const ab = 26 + i * 30, w = einig ? 0 : 17 * (sanft(lin(f, ab, 14)) - 1.7 * sanft(lin(f, ab + 92, 16))) * sg, froh = einig && f > 60 + i * 16; return [y, stelle({ wer, x, y, g: G, blick: b, saat, lid: MENSCH.lid(f, saat), ...(einig ? (froh ? MIENE.froh : MIENE.ruhig) : f > ab ? MIENE.ratlos : MIENE.ruhig), seh: [b ? 0.7 : 0, 0.9], kopf: { neig: w + (b && einig ? 6 * sanft(lin(f, 20, 16)) : 0) }, beine: fussstand(x, y, G, b), arme: [{}, {}] }).svg]; });
      setze(this.g, L[2][1] + mosaik(einig || true) + L[0][1] + L[1][1]);
    }
  };
})();

Object.assign(EFFEKTE, { p83tore, p83felder, p83stand, p83kasten, p83kiste, p83hoeflich, p83stift, p83haende, p83kacheln, p83mosaik });
}
