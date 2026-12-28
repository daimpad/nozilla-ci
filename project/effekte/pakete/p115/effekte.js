/* Metaphern, Paket 115: Perlen, Treppe, Podest und Ringwurf (1150 bis 1159). Aus dem Glossar der Daten- und KI-Sprache.
   Aufbau: EFFEKTE.md, Bauweise. */
"use strict";
{
/* ---- Werkzeug ---- aus Paket 66: Spielplan der Figur, Formen, Zeit. Q: Strichdicke im Bild, wenn die Kamera heranfährt oder zurückgeht */
let Q = 1;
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
const stelle = p => MENSCH.stelle({ strich: 5 * Q, ...p });

/* ---- Kleine Helfer ------------------------------------------------------ */
const setze = (g, svg) => { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } };
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const sanft = t => { t = klemme(t); return t * t * (3 - 2 * t); };
const lin = (f, ab, n) => klemme((f - ab) / n);
/* gleichmäßiger Weg mit weichem Anfang und Ende */
const fahrt = (f, ab, n, k = 0.18) => { const t = lin(f, ab, n), v = 1 / (1 - k); return t < k ? v * t * t / (2 * k) : t > 1 - k ? 1 - v * (1 - t) * (1 - t) / (2 * k) : v * (t - k / 2); };
const feder = (n, a = 1, w = 0.8, d = 6) => n < 0 ? 0 : a * Math.exp(-n / d) * Math.sin(n * w);
const strich = (d, w = 4.5, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${r1(w * Q)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const form = (d, fill = WEISS, w = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w * Q)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const eck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w * Q)}" stroke-linejoin="round"/>`;
const kiste = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w * Q)}" stroke-linejoin="round"/>`;
const ring = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w * Q)}"/>`;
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

/* Kamera im flachen Bild: Punkt (x, y) der Bühne liegt in der Bildmitte, k Vergrößerung. Die Linie wächst nur halb mit (Q setzt sicht) */
const sicht = k => { Q = Math.pow(k, -0.55); return k; };
const kamera = (x, y, k, svg) => `<g transform="translate(${r1(960 - x * k)} ${r1(540 - y * k)}) scale(${Math.round(k * 1e4) / 1e4})">${svg}</g>`;
/* Fahrt durch Stützstellen [Bild, [x, y, k]] ohne Halt dazwischen */
function lauf(f, l) {
  const n = l.length - 1; if (f <= l[0][0]) return l[0][1]; if (f >= l[n][0]) return l[n][1];
  let i = 0; while (f > l[i + 1][0]) i++; const h = l[i + 1][0] - l[i][0], u = (f - l[i][0]) / h, d = (a, b, k) => (l[b][1][k] - l[a][1][k]) / (l[b][0] - l[a][0]);
  const st = (j, k) => { if (!j || j === n) return 0; const p = d(j - 1, j, k), q = d(j, j + 1, k); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
  return l[i][1].map((v, k) => (2 * u ** 3 - 3 * u * u + 1) * v + (u ** 3 - 2 * u * u + u) * h * st(i, k) + (3 * u * u - 2 * u ** 3) * l[i + 1][1][k] + (u ** 3 - u * u) * h * st(i + 1, k));
}
const gedreht = (x, y, w, svg, s = 1, t = s) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${Math.round(w * 100) / 100})${s !== 1 || t !== 1 ? ` scale(${Math.round(s * 1e3) / 1e3} ${Math.round(t * 1e3) / 1e3})` : ""}">${svg}</g>`;
/* Umriss, der mit seiner Fläche wächst: weiche geschlossene Form durch Punkte */
const rundform = (p, fill = WEISS, w = 5) => `<path d="${MENSCH.rund(p)}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w * Q)}" stroke-linejoin="round"/>`;
const strahlen = (x, y, r0, r1_, n, w = 5, dreh_ = 0) => strich(Array.from({ length: n }, (_, i) => { const a = dreh_ + i * PI2 / n; return `M${ecken([[x + r0 * Math.cos(a), y + r0 * Math.sin(a)]])}L${ecken([[x + r1_ * Math.cos(a), y + r1_ * Math.sin(a)]])}`; }).join(""), w);
const film = (id, n, male, mehr = "") => ({ n, baue(svg) { Q = 1; [this.g] = lagen(svg, id, 1, mehr); this.S = {}; }, zeige(f) { Q = 1; setze(this.g, male.call(this, f, `url(#${id})`, this.S)); } });
/* Seitschritt im Stand: beide Füße setzen nacheinander um, von x0 nach x1; gibt { x, beine } */
function tritt(f, ab, n, x0, x1, y, g, blick = 0) {
  const a = fussstand(x0, y, g, blick), b = fussstand(x1, y, g, blick), erst = x1 > x0 ? 1 : 0, um = Math.cos(blick * Math.PI / 180) < 0 ? 1 - erst : erst;
  return { x: mische(x0, x1, sanft(lin(f, ab, n))), beine: a.map((p, i) => { const t = sanft(lin(f, ab + (i === um ? 0 : n * 0.42), n * 0.58)); return { fuss: [mische(p.fuss[0], b[i].fuss[0], t), mische(p.fuss[1], b[i].fuss[1], t) - 3 * g * Math.sin(Math.PI * t)], winkel: 0 }; }) };
}
/* Stufe hinauf oder hinunter von p nach q: erst ein Fuß, dann der Körper, dann der andere */
function steigt(f, ab, n, p, q, g, blick = 0, erst = 0) {
  const a = fussstand(p[0], p[1], g, blick), b = fussstand(q[0], q[1], g, blick), auf = q[1] < p[1], u = sanft(lin(f, ab + n * 0.22, n * 0.56)), k = Math.sin(Math.PI * u) * 5;
  const beine = a.map((r, i) => { const t = sanft(lin(f, ab + (i === erst ? 0 : n * 0.46), n * 0.54)); return { fuss: [mische(r.fuss[0], b[i].fuss[0], t), mische(r.fuss[1], b[i].fuss[1], auf ? Math.min(1, t * 1.5) : t * t) - 3 * g * Math.sin(Math.PI * t)], winkel: 0 }; });
  return { x: mische(p[0], q[0], u), y: mische(p[1], q[1], u), huefte: [0, k * 0.5], beine };
}
/* Zoom mit festem Punkt: Was in beiden Einstellungen im Bild ist, bleibt auch dazwischen im Bild */
const zoomt = (u, a, b) => { const v = mische(1 / a[2], 1 / b[2], u), t = (v - 1 / a[2]) / (1 / b[2] - 1 / a[2]); return [mische(a[0], b[0], t), mische(a[1], b[1], t), 1 / v]; };
/* Große Hand mit Stift, die Spitze liegt im Nullpunkt; einmal rechnen, dann verschieben */
const stifthand = ({ g = 0.7, dreh_ = -34, lang = 520, vorn = 150, w = 7, arm = 2400, farbe = INK } = {}) => {
  const h = handZeichnen({ x: 0, y: 0, haltung: "stift", ansicht: "seite", g, dreh: dreh_, arm, strich: w }), a = Math.abs(h.stift.winkel) > 7 ? h.stift.winkel * Math.PI / 180 : h.stift.winkel, d = 15 * g / 0.7;
  const S0 = [h.stift.x - vorn * Math.cos(a), h.stift.y - vorn * Math.sin(a)], stift_ = `<g transform="translate(${r1(S0[0])} ${r1(S0[1])}) rotate(${r1(a * 180 / Math.PI)})"><polygon points="0,0 ${3 * d},${-d} ${3 * d},${d}" fill="${WEISS}" stroke="${INK}" stroke-width="${w * 0.7}" stroke-linejoin="round"/><polygon points="0,0 ${1.3 * d},${-0.45 * d} ${1.3 * d},${0.45 * d}" fill="${INK}"/><rect x="${3 * d}" y="${-d}" width="${lang}" height="${2 * d}" fill="${farbe}" stroke="${INK}" stroke-width="${w * 0.7}" stroke-linejoin="round"/></g>`;
  return `<g transform="translate(${r1(-S0[0])} ${r1(-S0[1])})">${stift_}${h.ganz}</g>`;
};

/* ---- Gesicht für Dinge ---- aus Paket 65: mime (Spielplan) und miene (Zeichnung) */
const GESICHT = (() => {
const weichU = u => MENSCH.weich(u);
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
return { mimik, mime, miene, rohr, hell };
})();

/* ---- 1150 Perlen mit Nummern -------------------------------------------- */
const p115perlen = (() => {
  const G = 9, X = 760, Y = 1250, TY = 1046, XM = 1850, RISS = 32, T0 = 92, TAKT = 9, ZURUECK = 184, AN = 214, N = 9;
  /* Vorher spiegelgleich: klein, gestreift, schwarz, groß, Tropfen, groß, … Nachher in der Folge, in der die Perlen beim Stempel ankommen */
  const ART = [0, 1, 2, 3, 4, 3, 2, 1, 0], RAD_ = [15, 20, 24, 32, 35], FOLGE = [3, 8, 4, 6, 0, 7, 2, 1, 5], rang = ART.map((_, i) => FOLGE.indexOf(i)), rad = i => RAD_[ART[i]];
  const ziffer = (x, y, n, gr, farbe = INK) => `<text x="${r1(x)}" y="${r1(y + gr * 0.34)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${gr}" text-anchor="middle" fill="${farbe}">${n}</text>`;
  const perle = (i, x, y, w, n, R) => {
    const a = ART[i], r = rad(i); let s = "";
    if (a === 4) s = form(`M0,${-r - 16}C${r * 0.7},${-r * 0.5} ${r},${-r * 0.1} ${r},${r * 0.24}A${r},${r * 0.86} 0 1 1 ${-r},${r * 0.24}C${-r},${-r * 0.1} ${-r * 0.7},${-r * 0.5} 0,${-r - 16}Z`, GRUEN, 5);
    else s = ring(0, 0, r, a === 2 ? INK : a === 3 ? R : WEISS, 5) + (a === 1 ? strich(`M${-r * 0.55},${-r * 0.8}V${r * 0.8}M${r * 0.55},${-r * 0.8}V${r * 0.8}`, 4) : a === 3 ? ring(0, 0, r * 0.68, WEISS, 4) : "");
    return gedreht(x, y, w, s) + (n ? ziffer(x, y + (a === 4 ? 8 : 0), n, [23, 27, 32, 36, 42][a], a === 2 ? WEISS : INK) : "");
  };
  /* Kette um den Hals: Orte der Perlen entlang eines Bogens, der Reihe nach */
  const kette = (folge, sx = 0, auf = 0) => {
    const a = 11.4 * G, b = 27 * G, y0 = Y - 69.4 * G, p = []; let L = [0];
    for (let k = 0; k <= 120; k++) { const t = Math.PI * k / 120; p.push([X - a * Math.cos(t) * (1 - 0.08 * Math.sin(t)) + sx * Math.sin(t), y0 + b * Math.sin(t) ** 0.8 - auf]); if (k) L.push(L[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])); }
    const ganz_ = L[120], sum = folge.reduce((s, i) => s + 2 * rad(i) + 1, 0); let q = (ganz_ - sum) / 2; const orte = [];
    for (const i of folge) { const z = q + rad(i); let k = 1; while (k < 120 && L[k] < z) k++; const u = (z - L[k - 1]) / (L[k] - L[k - 1]); orte[i] = [mische(p[k - 1][0], p[k][0], u), mische(p[k - 1][1], p[k][1], u) + (ART[i] === 4 ? 20 : 0)]; q += 2 * rad(i) + 1; }
    return { orte, faden: zieh(p) };
  };
  const ALT = ART.map((_, i) => i), HER = ALT.map(i => T0 + rang[i] * TAKT);
  const REIHE = (() => { let x = 2560; const z = []; for (const i of FOLGE) { x -= rad(i); z[i] = x; x -= rad(i) + 1; } return z; })();
  return film("p115p", 264, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [X, 676, 1.3]], [RISS - 6, [X, 684, 1.34]], [58, [X + 260, 800, 1.16]], [90, [XM - 60, 884, 1.66]], [T0 + 8 * TAKT + 4, [XM + 190, 884, 1.6]], [ZURUECK + 20, [X + 20, 700, 1.2]], [AN + 14, [X, 690, 1.36]], [252, [X, 694, 1.42]]]); sicht(k);
    let s = "";
    /* Figur hinter dem Tisch */
    const eigen = f < 100, P = { wer: "bob-mit-pony", x: X, y: Y, g: G, blick: 0, saat: 5 };
    Object.assign(P, miene(f, [[0, "ruhig", { mund: "laecheln", seh: [0, 0.8] }], [RISS, "staunt", { seh: [0, 0.9] }], [RISS + 16, "sorge", { seh: [0.6, 0.9] }], [ZURUECK, "ruhig", { mund: "laecheln" }], [AN + 10, "ruhig", { seh: [0, 0.9] }], [AN + 18, "ratlos", { seh: [-0.3, 0.9], mund: "schief" }], [AN + 34, "ernst", { seh: [0, 0], mund: "gepresst", brauen: "hoch" }]]));
    if (f > AN + 40 && f < AN + 45) P.lid = 1;
    if (eigen) { const u = 1 - sanft(lin(f, RISS - 10, 8)), v = sanft(lin(f, RISS + 1, 6)); P.arme = [v > 0 ? { von: {}, nach: { winkel: [36, 92], hand: "offen" }, t: v, hand: "offen" } : {}, u > 0 ? greif([X + 74, Y - 32 * G + 6 * Math.sin(f * 0.35)], u, { hand: "offen", lage: "vorn" }) : v > 0 ? { von: {}, nach: { winkel: [36, 92], hand: "offen" }, t: v, hand: "offen" } : {}]; }
    else { const v = 1 - sanft(lin(f, AN - 4, 12)); P.arme = [-1, 1].map(q => greif([X + q * 118, Y - 66 * G], v, { hand: "offen", lage: "vorn" })); }
    const alt = kette(ALT, 0), neu_ = kette(FOLGE, feder(f - AN, 16, 0.42, 9), 26 * (1 - sanft(lin(f, AN - 6, 8))));
    const st = stelle(P); s += st.svg;
    if (f < RISS) s += strich(alt.faden, 4) + ALT.map(i => perle(i, ...alt.orte[i], 0, 0, R)).join("");
    if (f >= ZURUECK) s += strich(neu_.faden, 4) + FOLGE.map((i, n) => perle(i, ...neu_.orte[i], 0, n + 1, R)).join("");
    if (f >= RISS && f < RISS + 14) { const t = f - RISS; s += [-1, 1].map(q => strich(kurve([[X + q * 90, Y - 57 * G + t * t * 1.6], [X + q * (100 + 6 * t), Y - 46 * G + t * t * 2], [X + q * (70 + 12 * t), Y - 36 * G + t * t * 2.2]]), 4)).join("") + schlag(t, X, Y - 40 * G, 90, 9, -2.6, -0.5, 44, 6); }
    /* Tisch, Stempelwerk */
    s += steg(300, 3100, TY - 44, TY + 60, 60, 34);
    const j = Math.floor((f - T0 + 4) / TAKT), d = f - T0 - Math.round((f - T0) / TAKT) * TAKT, aktiv = f > T0 - 5 && f < T0 + 8 * TAKT + 5, druck = aktiv ? Math.max(0, 1 - Math.abs(d) / 3.2) : 0;
    s += eck([[240, TY + 94], [3160, TY + 94], [3160, 1700], [240, 1700]], WEISS, 5) + kiste(XM - 150, 700, 40, TY - 720, INK, 5) + kiste(XM + 110, 700, 40, TY - 720, INK, 5) + kiste(XM - 172, TY - 34, 84, 26, INK, 5) + kiste(XM + 88, TY - 34, 84, 26, INK, 5);
    const ji = FOLGE[klemm(Math.round((f - T0) / TAKT), 0, 8)], sy = 780 + druck * (TY + 4 - 2 * rad(ji) - 84 - 780 - (ART[ji] === 4 ? 12 : 0)); s += kiste(XM - 22, 680, 44, sy - 680, WEISS, 5) + kiste(XM - 78, sy, 156, 62, INK, 5) + kiste(XM - 50, sy + 62, 100, 22, WEISS, 5);
    s += kiste(XM - 190, 600, 380, 130, INK, 5) + strich(`M${XM - 168},618H${XM + 168}V712H${XM - 168}Z`, 4, WEISS) + kiste(XM - 62, 624, 124, 82, WEISS, 5) + ziffer(XM, 665, klemm(f < T0 ? 1 : Math.floor((f - T0) / TAKT + 0.4) + 1, 1, 9), 72);
    /* Faden mit Nadel, darauf die Reihe */
    const zieht = f > T0 + 8 * TAKT + 4 ? 26 * (f - T0 - 8 * TAKT - 4) : 0;
    if (f >= 60) s += strich(`M${XM + 176},${TY}H2660`, 4) + form(`M2660,${TY - 7}L2790,${TY}L2660,${TY + 7}Z`, WEISS, 4);
    /* Perlen: fallen, springen, rollen in die Schlange, ein Stoß, eine Nummer */
    if (f >= RISS && f < ZURUECK) {
      const vorn = klemme(f < T0 ? 0 : Math.floor((f - T0) / TAKT) + sanft(lin((f - T0) % TAKT, 3, 5)), 0, 9);
      for (const i of [...ALT].sort((a, b) => rang[b] - rang[a])) {
        const n = rang[i], r = rad(i), [x0, y0] = alt.orte[i], t = f - RISS - Math.abs(i - 4) * 0.7, xl = X + 60 + (8 - n) * 42 + 60 * zufall(i), boden = TY - r + 6, hoch = boden - y0, tf = Math.sqrt(hoch / 1.5);
        let x, y, w; const u = lin(t, 0, tf + 16); x = mische(x0, xl, u); y = t <= 0 ? y0 : t < tf ? y0 + 1.5 * t * t : boden - Math.max(0, 74 * (1 - ((t - tf - 6) / 6) ** 2)) * (t < tf + 12 ? 1 : 0) - (t >= tf + 12 ? Math.max(0, 22 * (1 - ((t - tf - 15.5) / 3.5) ** 2)) : 0);
        const q = haus(lin(f, 54 + n * 1.5, 34)), schl = XM - 88 * (n - vorn), fertig = vorn > n; let xq = schl; if (fertig) xq = mische(XM, REIHE[i], sanft(lin(f, HER[i] + 3, 12)));
        x = mische(x, xq, q); if (q > 0.02) y = mische(y, boden, klemme(q * 5)); w = (x - x0) / r * 57.3; if (f > HER[i] - 5) w = 0; else w *= 1 - sanft(lin(f, HER[i] - 9, 4)) * 0; if (ART[i] === 4) w = f < 56 ? 0 : 14 * Math.sin(x * 0.03) * (f < HER[i] - 4 ? 1 : 0);
        s += perle(i, x, y, w, f >= HER[i] ? n + 1 : 0, R);
        if (f >= HER[i] && f < HER[i] + 5) s += schlag(f - HER[i], XM, TY - 30, 66, 4, Math.PI * 1.02, Math.PI * 1.22, 26, 5) + schlag(f - HER[i], XM, TY - 30, 66, 4, Math.PI * 1.78, Math.PI * 1.98, 26, 5);
      }
    }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1151 Kleiner Tisch, viele Blätter ---------------------------------- */
const p115tisch = (() => {
  const G = 5.6, FX = 800, FY = 1010, QX = 1300, QY = 1040, TL = 560, TR = 1040, T0 = 700, T1 = 806, S = 116, N = 4, NEU = [58, 92, 122], NACH = 11, FR1 = 6, FR2 = 146, HOCH = 184;
  /* Zeichen auf den Blättern, je um den Nullpunkt, rund 70 breit */
  const ZEICHEN = {
    schluessel: g => form("M-6,-8H38V8H28V22H16V8H8V16H-4V8H-6Z", g, 4.5) + ring(-20, 0, 19, g, 4.5) + ring(-20, 0, 7, WEISS, 4),
    haus: () => form("M-30,30V-6L0,-34L30,-6V30Z", WEISS, 4.5) + kiste(-9, 4, 18, 26, INK, 3),
    sonne: () => ring(0, 0, 14, WEISS, 4.5) + strahlen(0, 0, 21, 33, 8, 4.5),
    tasse: () => strich("M16,-10Q36,-12 32,4Q28,16 12,14", 5) + form("M-26,-18H18L14,24H-22Z", WEISS, 4.5),
    schirm: () => strich("M0,-8V26q0,10 10,8", 5) + form("M-36,-2Q-32,-36 0,-36Q32,-36 36,-2Q24,-12 12,-2Q0,-12 -12,-2Q-24,-12 -36,-2Z", INK, 4),
    leiter: () => strich("M-15,-34V34M15,-34V34M-15,-22H15M-15,-7H15M-15,8H15M-15,23H15", 5),
    gabel: () => strich("M0,-4V36M-13,-34V-14Q-13,-3 0,-3Q13,-3 13,-14V-34M0,-34V-4", 6) };
  const FOLGE = ["schluessel", "haus", "sonne", "tasse", "schirm", "leiter", "gabel"];
  const blatt = z => kiste(-54, -54, 108, 108, WEISS, 5) + ZEICHEN[z](GRUEN);
  /* liegend: nach hinten verkürzt und mit der Tischfläche geschert */
  const liegt = (x, y, svg, v = 0.84, w = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(1 ${Math.round(v * 100) / 100})">${svg}</g>`;
  const blase = (x, y, u, z, frage) => u <= 0 ? "" : gedreht(x, y + 70, 0, bei(0, -70, eck([[-120, -84], [120, -84], [120, 70], [30, 70], [4, 112], [-14, 70], [-120, 70]], WEISS, 5) + bei(-34, -8, z) + strich("M46,-32q2,-20 22,-20q22,0 22,18q0,14 -20,24v10", 9) + ring(70, 22, 4, INK, 4)), u);
  return film("p115t", 266, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [930, 620, 1.24]], [30, [900, 630, 1.3]], [NEU[0], [860, 690, 1.24]], [NEU[2] + 26, [840, 700, 1.24]], [FR2 + 14, [940, 640, 1.22]], [HOCH, [900, 650, 1.2]], [224, [850, 656, 1.2]], [252, [850, 657, 1.21]]]); sicht(k);
    let s = steg(150, 1620, 960, 1066, 60, 30);
    const schub = NEU.reduce((a, t) => a + haus(lin(f, t, NACH)), 0), platz = i => TL + 62 + (i - schub) * S, hand2 = NEU.findIndex(t => f >= t - 22 && f < t + 14);
    /* Blatt i: liegt auf dem Tisch, kippt links über die Kante, segelt auf den Boden */
    const ZIEL = [[455, 1018, -8], [320, 996, 12], [270, 1046, -14]], fliegt = i => { const t = f - NEU[i] - 8, D = 32, u = lin(t, 0, D), a = platz(i); if (t <= 0) return liegt(platz(i), (T0 + T1) / 2, blatt(FOLGE[i])); const [zx, zy, zw] = ZIEL[i], x = mische(TL - 54, zx, sanft(u)) + 60 * Math.sin(u * Math.PI * 2.2) * (1 - u), y = mische((T0 + T1) / 2, zy, u * u * 0.6 + u * 0.4), w = mische(0, zw, u) - 34 * Math.sin(u * Math.PI * 2.2) * (1 - u); return liegt(x, y, blatt(FOLGE[i]), mische(0.84, 0.5, sanft(u)), w); };
    let boden = "", oben = ""; [0, 1, 2].forEach(i => { if (f > NEU[i] + 20) boden += fliegt(i); else oben += fliegt(i); });
    /* Figur hinter dem Tisch: antwortet, sucht, antwortet mit dem, was da ist */
    const zeigt = sanft(lin(f, FR1 + 12, 9)) * (1 - sanft(lin(f, 42, 10))), hebt = sanft(lin(f, HOCH - 14, 9)), hoch = haus(lin(f, HOCH - 4, 14)), sucht = f >= FR2 + 10 && f < HOCH - 8;
    const P = { wer: "halbglatze", x: FX, y: FY, g: G, blick: 0, saat: 6, vor: sucht ? 0.4 * sanft(lin(f, FR2 + 10, 8)) : 0.4 * (1 - sanft(lin(f, HOCH - 8, 8))) * (f >= HOCH - 8 ? 1 : 0), ...miene(f, [[0, "ruhig", { seh: [0.7, 0] }], [FR1 + 12, "froh", { augen: "punkt", mund: "lachen", seh: [-0.6, 0.6] }], [44, "ruhig", { mund: "laecheln", seh: [0.8, 0.2] }], [NEU[0], "ruhig", { mund: "laecheln", seh: [0.5, 0.9] }], [FR2, "ruhig", { seh: [0.8, 0] }], [FR2 + 10, "ratlos", { seh: [-0.8, 0.9] }], [FR2 + 17, "ratlos", { seh: [0, 0.9] }], [FR2 + 23, "ratlos", { seh: [0.8, 0.9] }], [HOCH - 12, "froh", { augen: "punkt", brauen: "hoch", seh: [0.3, 0.6] }], [HOCH, "froh", { seh: undefined }], [228, "froh", { augen: "punkt", seh: [0.8, 0.1] }]]) };
    const zi = 4, bx = platz(zi), ziel = [FX + 4, 668], bl = [mische(bx, ziel[0], hoch), mische((T0 + T1) / 2, ziel[1], hoch) + 3 * Math.sin(f * 0.25) * hoch];
    P.arme = hebt > 0 ? [-1, 1].map(q => greif([bl[0] + q * (56 + 18 * hoch), bl[1] + 26], hebt, { hand: "faust", lage: hebt > 0.6 ? "vorn" : undefined, haelt: hebt > 0.6 })) : [zeigt > 0 ? greif([platz(0) + 16, T0 + 18 + 5 * Math.max(0, Math.sin((f - 26) * 0.7))], zeigt, { hand: "zeigen", lage: zeigt > 0.6 ? "vorn" : undefined }) : {}, {}];
    if (f >= FR2 && f < FR2 + 6) P.kopf = { neig: 0 };
    /* Tisch, klein */
    let t = [[TL + 24, 40], [TR - 24, 40]].map(([x]) => kiste(x - 13, T1 + 20, 26, 1040 - T1 - 20, INK, 5)).join("") + eck([[TL + 40, T0], [TR - 40, T0], [TR, T1 + 24], [TL, T1 + 24]], WEISS, 6) + kiste(TL, T1 + 24, TR - TL, 26, WEISS, 6);
    let auf = ""; for (let i = 3; i < 7; i++) { const n = i - 4, gelegt = i === 3 ? 0 : NEU[n]; if (i === zi && f >= HOCH - 4) continue; if (i > 3 && f < gelegt) continue; auf += liegt(platz(i), (T0 + T1) / 2, blatt(FOLGE[i])); }
    /* Der Tisch steht vor dem Körper, die Hände liegen vor dem Tisch */
    const gehalten = f >= HOCH - 4 ? `<g transform="translate(${r1(bl[0])} ${r1(bl[1])}) scale(${r1(100 + 32 * hoch) / 100} ${r1(84 + 48 * hoch) / 100})">${blatt(FOLGE[zi])}</g>` : "";
    s += stelle({ ...P, ding: t + oben + auf + gehalten }).svg + boden;
    /* Wer fragt */
    const legt = hand2 >= 0 ? NEU[hand2] : 0, hin = legt ? sanft(lin(f, legt - 14, 14)) * (1 - sanft(lin(f, legt + 3, 10))) : 0, hol = legt ? sanft(lin(f, legt - 22, 8)) : 0, slot = TL + 62 + 3 * S;
    const Z = { wer: "locken-kurz", x: QX, y: QY, g: G, blick: 270, saat: 11, ...miene(f, [[0, "ruhig", { mund: "klein" }], [20, "ruhig", { mund: "laecheln" }], [FR2 - 6, "ruhig", { mund: "klein" }], [HOCH + 8, "staunt", { seh: [-0.6, 0] }], [HOCH + 26, "ratlos", { seh: [-0.8, 0.9] }], [HOCH + 46, "ernst", { brauen: "hoch", mund: "gepresst", seh: [-0.6, 0] }]]), lehne: 12 * hin };
    const hz = [mische(QX - 96, slot + 54, hin), mische(806, (T0 + T1) / 2 + 4, hin) - 26 * Math.sin(Math.PI * hin)], traegt = legt && f < legt && f >= legt - 22;
    const zeigt2 = sanft(lin(f, HOCH + 30, 9));
    Z.arme = [legt ? greif(hz, Math.max(hol, hin), { hand: "offen", lage: "vorn" }) : zeigt2 > 0 ? { von: {}, nach: { winkel: [44, 6], hand: "zeigen" }, t: zeigt2, hand: "zeigen" } : {}, {}];
    if (traegt) s += liegt(hz[0] - 50, hz[1] - 4, blatt(FOLGE[4 + hand2]), 0.84);
    s += stelle(Z).svg;
    const auf_ = (a, b) => haus(lin(f, a, 7)) * (1 - sanft(lin(f, b, 6)));
    s += blase(QX + 40, 330, auf_(FR1, 44) || auf_(FR2, 236) * 1, ZEICHEN.schluessel(WEISS));
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1152 Löffel oder Zange --------------------------------------------- */
const p115loeffel = (() => {
  const B = 960, G = 4.9, KX = 430, WX = 1490, MX = 960, HAND = [628, 640], HANDW = [1292, 640], L1 = 34, L2 = 84, AUF = 138, OHNE = 176, LEER = 196;
  const topf = f => kiste(-92, -128, 184, 128, INK, 5) + kiste(-104, -142, 208, 20, WEISS, 5) + strich("M-104,-92H-128M104,-92H128", 11) + strich("M-70,-24H70", 4, WEISS);
  const vorne = () => kiste(-92, -128, 184, 128, INK, 5) + kiste(-104, -142, 208, 20, WEISS, 5) + strich("M-70,-24H70", 4, WEISS);
  const loeffel = () => form("M-7,-130H7L6,30Q30,44 28,78Q24,112 0,112Q-24,112 -28,78Q-30,44 -6,30Z", WEISS, 5) + strich("M-15,66Q-12,52 0,50", 3.5);
  const zange = (g = WEISS) => form("M-4,-6Q-44,20 -36,112L-20,112Q-22,40 8,14Z", g, 5) + form("M4,-6Q44,20 36,112L20,112Q22,40 -8,14Z", g, 5) + form("M-20,2Q-34,-44 -8,-78L-2,-78L-2,-30L2,-30L2,-78L8,-78Q34,-44 20,2Q0,16 -20,2Z", INK, 5) + ring(0, -6, 8, WEISS, 4);
  /* Kulisse: bemalte Wand auf einem Rahmen, hängt an zwei Seilen */
  const wand = (x, y, innen) => bei(x, y, strich("M-300,-700V-1900M300,-700V-1900", 6) + ring(-300, -700, 9) + ring(300, -700, 9) + kiste(-400, -690, 800, 690, WEISS, 6) + innen);
  const kueche = kiste(-360, -560, 330, 18, INK, 4) + bei(-300, -560, form("M-34,-66H34V0H-34Z") + kiste(-30, -84, 60, 18, INK, 4)) + bei(-205, -560, form("M-34,-88H34V0H-34Z") + kiste(-30, -106, 60, 18, INK, 4) + strich("M-22,-44H22", 4)) + bei(-105, -560, strich("M26,-42Q56,-44 52,-22Q48,-8 24,-12", 8) + form("M-34,-58H30L26,0H-30Z")) + form("M80,-690V-600L10,-500H330L260,-600V-690Z", WEISS, 5) + strich("M10,-500V-478H330V-500M80,-600H260", 5)
    + strich(Array.from({ length: 5 }, (_, i) => `M-400,${-330 + i * 66}H400`).join("") + Array.from({ length: 9 }, (_, i) => `M${-320 + i * 80},-330V0`).join(""), 2.6) + strich("M-370,-420H-40", 6) + strich("M-330,-420v20M-270,-420v20M-210,-420v20", 4) + bei(-330, -400, strich("M0,0V50", 6) + ring(0, 66, 18)) + bei(-270, -400, strich("M0,0V40", 6) + form("M-18,40H18L14,84H-14Z", INK, 4)) + bei(-210, -400, strich("M0,0V84M-12,40V84M12,40V84M-12,40H12", 5));
  const werk = kiste(-350, -630, 520, 330, WEISS, 5) + Array.from({ length: 5 }, (_, j) => Array.from({ length: 9 }, (_, i) => ring(-320 + i * 60, -602 + j * 66, 3.4, INK, 0)).join("")).join("") + bei(-290, -590, strich("M0,0V150", 13) + form("M-46,-8H40V32H-46Z", INK, 4)) + bei(-180, -590, form("M-8,0H8L10,60H-10Z", INK, 4) + strich("M0,60V176", 7)) + bei(-60, -590, form("M-34,0H34L58,40V190L-34,40Z", WEISS, 5) + strich("M-20,48l10,8l2,12l12,8l2,12l12,8l2,12l12,8l2,12l12,8", 3)) + bei(80, -590, ring(0, 30, 34) + ring(0, 30, 18) + kiste(-9, 62, 18, 110, WEISS, 5) + ring(0, 182, 24) + ring(0, 182, 12))
    + strich("M250,-690V-420Q250,-380 290,-380H400M310,-690V-460Q310,-440 330,-440H400", 6) + kiste(236, -560, 88, 34, INK, 5) + strich(Array.from({ length: 6 }, (_, i) => `M-400,${-250 + i * 50}H400`).join("") + Array.from({ length: 24 }, (_, i) => `M${-370 + (i % 6) * 140 + (Math.floor(i / 6) % 2) * 60},${-250 + Math.floor(i / 6) * 50}v50`).join(""), 2.6);
  const herd = f => bei(KX - 170, B, kiste(-120, -214, 240, 214, WEISS, 6) + kiste(-128, -232, 256, 24, INK, 5) + kiste(-86, -146, 172, 112, INK, 5) + strich("M-64,-124H64", 5, WEISS) + [-70, -24, 24, 70].map(x => ring(x, -180, 13)).join(""));
  const bock = f => bei(WX + 190, B, kiste(-130, -290, 260, 40, WEISS, 6) + kiste(-112, -250, 30, 250, INK, 5) + kiste(82, -250, 30, 250, INK, 5) + kiste(-82, -110, 164, 22, WEISS, 5));
  return film("p115l", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [470, 590, 1.5]], [L1 + 12, [560, 590, 1.5]], [70, [1400, 590, 1.5]], [L2 + 16, [1370, 590, 1.5]], [AUF - 4, [960, 560, 1.0]], [OHNE, [960, 600, 1.0]], [LEER + 14, [960, 620, 1.3]], [250, [960, 622, 1.33]]]); sicht(k);
    let s = "";
    const zug = (ab) => { const t = f - ab; return t < 0 ? 0 : -(14 * sanft(lin(t, 0, 5)) * (1 - lin(t, 5, 6)) * -1) - 1500 * haus(lin(t, 6, 34)) ** 1; };
    const z1 = zug(AUF), z2 = zug(AUF + 6);
    s += steg(20, 1900, B - 74, B + 34, 60, 26);
    if (z1 > -1400) s += wand(KX - 10, B - 60 + z1, kueche);
    if (z2 > -1400) s += wand(WX + 10, B - 60 + z2, werk);
    /* Möbel fahren zur Seite hinaus */
    const m1 = -900 * sanft(lin(f, AUF + 2, 26)), m2 = 900 * sanft(lin(f, AUF + 8, 26));
    const ruehr = t => [Math.cos(t * 0.45) * 18, Math.sin(t * 0.45) * 5];
    const dampf = z1 < -20 ? "" : [0, 1].map(i => { const p = []; for (let j = 0; j < 9; j++) p.push([KX - 200 + i * 60 + 8 * Math.sin(j * 0.9 - f * 0.2 + i), B - 384 - j * 13]); return strich(kurve(p), 4); }).join("");
    s += bei(m1, 0, herd(f)) + bei(m2, 0, bock(f));
    const ZIEL = [WX + 146, B - 352];
    /* tropfendes Rohr auf dem Bock */
    const fest_ = f >= L2 + 26, spritzt = !fest_ && f < AUF; const rohr = bei(WX + 190, B - 290, strich("M-150,-70H-30", 34) + strich("M-150,-70H-30", 22, WEISS) + strich("M30,-70H150", 34) + strich("M30,-70H150", 22, WEISS) + kiste(-36, -102, 72, 64, INK, 5) + strich("M-18,-102V-38M18,-102V-38", 4, WEISS) + kiste(-120, -46, 24, 46, INK, 4) + kiste(96, -46, 24, 46, INK, 4) + (spritzt ? strich([0, 1, 2, 3].map(i => { const a = -Math.PI / 2 + (i - 1.5) * 0.55, q = 40 + ((f * 5 + i * 17) % 50); return `M${ecken([[q * Math.cos(a), -96 + q * Math.sin(a)]])}l${ecken([[22 * Math.cos(a), 22 * Math.sin(a)]])}`; }).join(""), 6) : ""));
    s += bei(m2, 0, rohr + (f >= L2 + 24 ? gedreht(ZIEL[0], ZIEL[1], 62, bei(0, -64, zange())) : ""));
    /* wer kocht: rührt mit der einen Hand, die andere bittet nach hinten, ohne hinzusehen */
    const bitte = (ab, bis) => sanft(lin(f, ab, 8)) * (1 - sanft(lin(f, bis, 8))), h1 = f < L1 + 60 ? bitte(8, L1 + 5) : bitte(L1 + 74, 400), h2 = f < L2 + 60 ? bitte(L2 - 32, L2 + 5) : bitte(L2 + 24, 400), L_ = L1 + 62;
    const TOPF = [KX - 170, B - 232], ruh = ruehr(f), Ka = { wer: "kochmuetze", x: KX, y: B, g: G, blick: 270, saat: 4, ...miene(f, [[0, "ruhig", { seh: [-0.4, 0.7] }], [L1 + 2, "ruhig", { mund: "laecheln", seh: [-0.4, 0.7] }], [AUF + 14, "staunt", { seh: [0, -0.6] }], [OHNE - 8, "ruhig", { seh: [-0.6, 0] }], [LEER + 20, "ernst", { seh: [-0.6, 0.2] }]]) };
    const rueck = [HAND[0], HAND[1] + (f > LEER ? 5 * Math.sin((f - LEER) * 0.7) * (f < 244 ? 1 : 0) : 0)];
    Ka.arme = [{}, f >= L1 + 4 && f < L1 + 62 ? { zu: (u => [[0, rueck[0], KX + 40, TOPF[0] + 52 + ruh[0]], [0, rueck[1], B - 560, TOPF[1] - 168 + ruh[1]]].map(([, a, b, c]) => (1 - u) ** 2 * a + 2 * u * (1 - u) * b + u * u * c))(sanft(lin(f, L1 + 4, 14))), hand: "faust", haelt: true, lage: "vorn" } : f < 8 ? {} : { zu: [mische(KX + 40, rueck[0], h1), mische(B - 150, rueck[1], h1)], hand: "offen", lage: "vorn" }];
    s += bei(m1, 0, bei(TOPF[0], TOPF[1], topf(f)) + dampf + (f >= L_ ? gedreht(TOPF[0] + 40, TOPF[1] - 168, 8, bei(0, 40, loeffel())) + bei(TOPF[0], TOPF[1], vorne()) : ""));
    const ks = f >= L1 && f < L1 + 62 ? mit(Ka, h => { const [a, b] = h[1], u = sanft(lin(f, L1 + 4, 14)); return gedreht(a, b, mische(200, 360, u), bei(0, mische(56, 40, u), loeffel())); }) : stelle(Ka);
    s += ks.svg; if (f >= L1 + 15 && f < L1 + 62) s += bei(m1, 0, bei(TOPF[0], TOPF[1], vorne()));
    /* wer schraubt: dieselbe Geste, gespiegelt */
    const Wa = { wer: "beanie", x: WX, y: B, g: G, blick: 90, saat: 9, ...miene(f, [[0, "muehe", { seh: [0.4, 0.5] }], [L2 + 24, "ruhig", { mund: "laecheln", seh: [0.4, 0.5] }], [AUF + 18, "staunt", { seh: [0, -0.6] }], [OHNE - 6, "ruhig", { seh: [0.6, 0] }], [LEER + 20, "ernst", { seh: [0.6, 0.2] }]]) };
    const rw = [HANDW[0], HANDW[1] + (f > LEER ? 5 * Math.sin((f - LEER) * 0.7) * (f < 244 ? 1 : 0) : 0)];
    const mitZ = f >= L2 && f < L2 + 24;
    Wa.arme = [mitZ ? { von: { zu: rw }, nach: { zu: [ZIEL[0], ZIEL[1] + 6 * Math.sin(f * 0.9)] }, t: sanft(lin(f, L2 + 4, 10)), hand: "faust", haelt: true, lage: "vorn" } : { zu: (z => [mische(ZIEL[0], mische(WX - 40, rw[0], h2), z), mische(ZIEL[1], mische(B - 150, rw[1], h2), z)])(f < L2 + 24 ? 1 : sanft(lin(f, L2 + 23, 9))), hand: "offen", lage: "vorn" }, {}];
    s += (mitZ ? mit(Wa, h => { const [a, b] = h[0], u = sanft(lin(f, L2 + 4, 10)); return gedreht(a, b, mische(-160, 62, u), bei(0, -64, zange())); }) : stelle(Wa)).svg;
    /* Mitte: reicht, was zum Ort passt */
    const hol1 = sanft(lin(f, L1 - 14, 13)) * (1 - sanft(lin(f, L1 + 2, 9))), hol2 = sanft(lin(f, L2 - 14, 13)) * (1 - sanft(lin(f, L2 + 2, 9)));
    let P = spiel(f, { wer: "igel", x: MX, y: B + 14, g: G, blick: 270, saat: 14 }, [[L1 + 12, 14, { blick: 90 }], [AUF - 26, 14, { blick: 0 }]]);
    Object.assign(P, miene(f, [[0, "ruhig", { mund: "laecheln" }], [AUF + 4, "staunt", { seh: [0, -0.8] }], [OHNE, "ruhig", { seh: [-0.9, 0] }], [LEER, "ratlos", { seh: [0.9, 0] }], [LEER + 16, "sorge", { seh: [-0.9, 0] }], [LEER + 30, "ratlos", { seh: [0, 0], mund: "gepresst" }]]));
    let ding = "";
    if (f < L1 + 11) { P.arme = [{ zu: [mische(MX - 90, HAND[0] + 60, hol1), mische(B - 250, HAND[1] - 74, hol1)], hand: "faust", haelt: true, lage: "vorn" }, {}]; if (f < L1) ding = "l"; }
    else if (f >= L1 + 26 && f < L2 + 11) { const u = sanft(lin(f, L1 + 26, 8)); P.arme = [{}, {}]; P.arme[0] = { von: {}, nach: { zu: [mische(MX + 90, HANDW[0] - 60, hol2), mische(B - 250, HANDW[1] - 74, hol2)] }, t: u, hand: "faust", haelt: true, lage: "vorn" }; if (f < L2) ding = "z"; }
    else if (f >= AUF - 19) { const u = sanft(lin(f, OHNE - 12, 12)), v = f > LEER ? 9 * Math.sin((f - LEER) * 0.36) * (f < 244 ? 1 : 0) : 0; P.arme = [-1, 1].map((q, i) => ({ von: {}, nach: { zu: [MX + q * 142, B - 330 + q * v] }, t: u, hand: "faust", haelt: true, lage: "vorn" })); ding = "b"; }
    P.lehne = (P.lehne || 0) + (f < L1 + 11 ? 9 * hol1 : 9 * hol2);
    s += (ding ? mit(P, h => ding === "l" ? gedreht(h[0][0], h[0][1], mische(40, 214, hol1), bei(0, 30, loeffel())) : ding === "z" ? gedreht(h[0][0], h[0][1], mische(-30, -150, hol2), bei(0, 10, zange())) : gedreht(h[0][0], h[0][1], 180, bei(0, 40, loeffel())) + gedreht(h[1][0], h[1][1], 0, bei(0, -56, zange(GRUEN)))) : stelle(P)).svg;
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1153 Straße entsteht beim Gehen ------------------------------------ */
const p115strasse = (() => {
  const Y = 760, G = 3.3, VON = 470, BIS = 2010, AB = 26, TAKT = 7.4, UFER = 1500, DRUEBEN = 2560, WASSER = 1130;
  const gang = f => MENSCH.gang(f, { von: VON, bis: BIS, y: Y, ab: AB, g: G, schritt: 24, takt: TAKT, blick: 90 }), DA = AB + gang(0).dauer;
  const land = R => {
    const halme = (x, y) => `M${x},${y}l-7,-20M${x},${y}l2,-26M${x},${y}l10,-18`; let h = ""; for (let i = 0; i < 13; i++) { const x = -260 + i * 132 + 60 * zufall(i); if (x < UFER - 60) h += halme(x, 838 + 100 * zufall(i + 9)); } for (let i = 0; i < 9; i++) h += halme(DRUEBEN + 120 + i * 118, 850 + 110 * zufall(i + 30));
    return form(`M-700,742H${UFER - 40}Q${UFER + 10},744 ${UFER + 24},800T${UFER + 90},1000T${UFER + 130},1400H-700Z`) + form(`M3900,742H${DRUEBEN + 40}Q${DRUEBEN - 10},744 ${DRUEBEN - 24},800T${DRUEBEN - 90},1000T${DRUEBEN - 130},1400H3900Z`) + strich(h, 3.4) + [[DRUEBEN + 210, 742, 1.1], [DRUEBEN + 400, 742, 1.5], [DRUEBEN + 640, 742, 1.2]].map(([x, y, s]) => baum(x, y, s)).join("");
  };
  const baum = (x, y, s) => gedreht(x, y, 0, kiste(-9, -110, 18, 112, WEISS, 5) + ring(0, -160, 72) + strich("M-34,-170q14,16 34,2M4,-130q14,14 32,0M-12,-200q12,10 26,0", 3), s);
  const laterne = kiste(-6, -330, 12, 330, INK, 4) + strich("M0,-326Q4,-364 58,-360", 9) + form("M44,-366H112L98,-342H56Z", INK) + kiste(-16, -26, 32, 26, INK, 4);
  const stein = kiste(-24, -62, 48, 62) + strich("M-10,-44L10,-32L-10,-20", 5);
  const pfeil = kiste(-6, -210, 12, 210) + eck([[-70, -214], [54, -214], [92, -178], [54, -142], [-70, -142]], INK) + strich("M-48,-178H50M28,-198L50,-178L28,-158", 7, WEISS);
  /* Ding wächst aus dem Boden, sobald die Straße dort ist */
  const waechst = (x, y, e, svg) => { const u = lin(e, x, 150); if (u <= 0) return ""; const h = haus(u) * (1 + 0.1 * Math.sin(Math.PI * Math.min(u * 1.6, 1)) * (1 - u)); return gedreht(x, y, 0, svg, 1, Math.max(h, 0.02)); };
  /* e: bis hierhin ist die Straße gezeichnet */
  const strasse = (e, R, ende, unten) => {
    const h = Y - 62, v = Y + 34, d = 30; let s = "";
    /* Pfeiler und Bögen, sobald die Fahrbahn darüber ist */
    const feld = 250, x0 = UFER + 70;
    for (let i = 0; i < 3; i++) {
      const a = x0 + i * feld, u = haus(lin(e, a + 20, 150)); if (u <= 0) continue;
      s += kiste(a - 24, v + d, 48, (WASSER - v + 130) * u, WEISS, 5) + (u > 0.4 ? strich(Array.from({ length: Math.floor(u * 8) }, (_, k) => `M${a - 24},${v + d + 40 + k * 46}H${a + 24}`).join(""), 3) : "");
      const w = lin(e, a + 20, feld - 40); if (w > 0) { const p = []; for (let k = 0; k <= 24 * w; k++) { const t = k / 24; p.push([a + 24 + (feld - 48) * t, v + d + 118 - 118 * Math.sin(Math.PI * t) + 12]); } if (p.length > 1) s += strich(zieh(p), 5); }
    }
    s += unten + waechst(980, h + 4, e, laterne) + waechst(1480, h + 4, e, laterne) + waechst(1240, h - 6, e, baum(0, 0, 1.15)) + waechst(720, h - 8, e, baum(0, 0, 0.9)) + waechst(1100, h + 2, e, stein) + waechst(610, h + 2, e, pfeil);
    /* hinteres Geländer */
    const gel = (y, w) => { const a = UFER + 20; if (e < a + 10) return ""; let g = ""; for (let x = a; x < e - 6; x += 62) { const u = haus(lin(e, x, 60)); g += kiste(x - 5, y - 84 * u, 10, 84 * u, WEISS, 4); } return g + strich(`M${a},${y - 84}H${r1(e - 14)}M${a},${y - 48}H${r1(e - 30)}`, w); };
    s += gel(h + 4, 6);
    const l = -760; s += eck([[l, v], [e, v], [e, v + d], [l, v + d]], WEISS, 5) + eck([[l, h], [e - 34, h], [e, v], [l, v]], R, 5) + strich(`M${l},${h + 12}H${r1(e - 34)}`, 3);
    let m = ""; for (let x = -700; x < e - 60; x += 118) m += `<polygon points="${ecken([[x, Y - 20], [Math.min(x + 62, e - 24), Y - 20], [Math.min(x + 68, e - 18), Y - 6], [x + 6, Y - 6]])}" fill="${WEISS}" stroke="${INK}" stroke-width="3"/>`; s += m;
    /* lose Enden: So weit ist schon gestrichelt */
    if (!ende) s += strich(`M${r1(e - 34)},${h}h64M${r1(e)},${v}h46M${r1(e)},${v + d}h22`, 4);
    else s += strich(`M${r1(e - 34)},${h}h40m14,0h16M${r1(e)},${v}h30m12,0h12M${r1(e)},${v + d}h16`, 4);
    return s;
  };
  const koffer = strich("M-22,8V-4Q-22,-10 -16,-10H16Q22,-10 22,-4V8", 7) + kiste(-56, 8, 112, 84, INK) + strich("M-32,12V88M32,12V88", 4, WEISS);
  return film("p115s", 268, function (f, R) {
    const a = gang(f), b = MENSCH.gang(f, { von: VON - 250, bis: BIS - 250, y: Y + 4, ab: AB + 5, g: G, schritt: 24, takt: TAKT, blick: 90 }), HALT = DA - 6;
    const e = Math.min(Math.max(a.x + 128, 600), BIS + 38), ruhe = f >= DA;
    const [cx, cy, k] = lauf(f, [[0, [560, 600, 1.55]], [26, [580, 600, 1.55]], [60, [930, 610, 1.4]], [150, [1720, 640, 1.3]], [DA, [1960, 640, 1.6]], [DA + 28, [1960, 650, 1.64]], [DA + 54, [2020, 752, 1.02]], [267, [2020, 752, 1.01]]]); sicht(k);
    let s = NATUR.wolke(700, 330, 300, { form: 1, strich: 5 * Q }) + NATUR.wolke(1330, 250, 230, { form: 0, strich: 5 * Q }) + NATUR.wolke(2160, 290, 330, { form: 2, strich: 5 * Q }) + NATUR.wolke(2820, 360, 240, { form: 1, strich: 5 * Q });
    const wasser = NATUR.wasser("p115w", f, { oben: WASSER, unten: 1420, links: UFER + 60, rechts: DRUEBEN - 60, welle: 9, laenge: 200, strich: 5 * Q }); s += strasse(e, R, f > DA + 8, wasser + land(R));
    /* Steinchen vom Rand */
    const fallT = f - (DA + 12); if (fallT >= 0 && fallT < 16) s += gedreht(BIS + 62 + fallT * 1.5, Y + 60 + 1.35 * fallT * fallT, fallT * 21, kiste(-10, -8, 20, 16, WEISS, 4)); if (fallT >= 16 && fallT < 24) s += schlag(fallT - 16, BIS + 86, WASSER, 16, 5, -2.6, -0.5, 40, 5);
    /* hinten die, die vertraut */
    const stock = (q, X, Yy) => kiste(-4, -150, 8, 170, INK, 3) + form(`M4,-148C28,${r1(-162 + 6 * Math.sin(X))} 48,${r1(-136 + 6 * Math.sin(X + 1))} 74,${r1(-148 + 7 * Math.sin(X + 2))}V${r1(-100 + 7 * Math.sin(X + 2))}C48,${r1(-88 + 6 * Math.sin(X + 1))} 28,${r1(-114 + 6 * Math.sin(X))} 4,-100Z`, GRUEN, 5);
    const guckt = sanft(lin(f, DA + 18, 12)), zurueck = lin(f, DA + 40, 12);
    const Q_ = { wer: "bommelmuetze", g: G, blick: 90, ...b, saat: 5, ...(f < DA + 10 ? MIENE.froh : MIENE.staunt), augen: f < DA + 10 ? "punkt" : "gross", mund: f < DA + 10 ? "laecheln" : guckt > 0.5 ? "warnen" : "staunen", seh: guckt > 0 ? [0.3, 0.9 * guckt] : undefined, lehne: (b.lehne || 0) + 15 * guckt, kopf: { neig: 14 * guckt } };
    Q_.arme = [{ winkel: [f < AB + 5 ? 3 : 5 + 4 * Math.sin(f * PI2 / (2 * TAKT)), 4], hand: "faust", haelt: true }, f < DA ? b.arme[1] : { von: b.arme[1], nach: { winkel: [-30, 60], hand: "offen" }, t: guckt }];
    s += mit(Q_, h => gedreht(h[0][0], h[0][1] + 4, 3 * Math.sin(f * PI2 / (2 * TAKT)), koffer, 0.84)).svg;
    /* vorn, die den Weg weiß: Zeigearm und Fähnchen. Am Ende tritt der Fuß ins Leere */
    const n = f - DA, wank = n >= 0 ? sanft(lin(n, 0, 6)) * (1 - sanft(lin(n, 22, 12))) : 0, schwank = wank * Math.sin(n * 0.5);
    const P = { wer: "schnauzer", g: G, blick: 90, ...a, saat: 2, augen: "punkt", mund: "froh", brauen: undefined };
    const zeig = f < 8 ? 0 : sanft(lin(f, 8, 10)), an = n >= 0 ? sanft(lin(n, 34, 14)) : 0;
    P.arme = [{ von: { von: {}, nach: { winkel: [86, 6], hand: "zeigen" }, t: zeig, hand: "zeigen" }, nach: { winkel: [58 + 44 * Math.sin(n * 0.5), 20], hand: "offen" }, t: wank, hand: wank > 0.3 ? "offen" : zeig > 0.4 ? "zeigen" : "locker" }, { winkel: [128 + 5 * Math.sin(f * 0.42) + 10 * schwank, 24], hand: "faust", haelt: true }];
    if (n >= 0) {
      const F = fussstand(BIS, Y, G, 90), t = sanft(lin(n, -2, 7)) * (1 - sanft(lin(n, 20, 10))), vorn = F[0].fuss[0] > F[1].fuss[0] ? 0 : 1; P.beine = F.map((q, i) => i === vorn ? { fuss: [q.fuss[0] + 56 * t, q.fuss[1] - 26 * Math.sin(Math.PI * t) + 46 * t * wank], winkel: -14 * t } : { ...q, winkel: 18 * t });
      P.lehne = 10 * schwank - 6 * wank; P.huefte = [6 * t, 1.5 * t]; Object.assign(P, n > 2 && n < 34 ? { ...MIENE.staunt, seh: [0.4, 0.9] } : n < 48 && n > 2 ? { augen: "punkt", brauen: "hoch", mund: "gepresst", seh: [0.4, 0.8] } : { augen: "sanft", mund: "froh", brauen: undefined, seh: undefined }); P.kopf = { neig: 12 * wank };
    }
    const st = stelle({ ...P, hinten: "@@" }).haende[1]; P.hinten = gedreht(st[0], st[1], 8 + 14 * schwank, stock(0, -f * 0.36));
    s += stelle(P).svg;
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1154 Treppe in die Decke ------------------------------------------- */
const p115treppe = (() => {
  const B = 960, DECKE = 150, SX = 420, T = 146, H_ = 100, N = 8, G = 3.05, AB = 8, TAKT = 15, FERTIG = AB + N * TAKT, START = 34, DUMM = 116, KLOPF = 142, GELAND = 158, DAUMEN = 208;
  const P = []; for (let i = 0; i < N; i++) P.push([SX + i * T, B - i * H_], [SX + i * T, B - (i + 1) * H_]); P.push([SX + N * T, B - N * H_]);
  /* Weg des Stifts: Setzstufe hoch, Trittstufe nach rechts; vor jeder Ecke hält er kurz an */
  const feld = (f, von = AB) => { const q = (f - von) / TAKT, i = klemm(Math.floor(q), 0, N - 1), u = klemme(q - i), s = u < 0.45 ? sanft(u / 0.42) : 1 + sanft((u - 0.5) / 0.46); return 2 * i + s; };
  const bis = s => { const i = Math.min(Math.floor(s), 2 * N - 1), u = s - i, z = [mische(P[i][0], P[i + 1][0], u), mische(P[i][1], P[i + 1][1], u)]; return { zug: [...P.slice(0, i + 1), z], z }; };
  const tuer = () => kiste(-70, -330, 140, 330, INK, 5) + form("M-70,-330L-132,-300V26L-70,0Z", WEISS, 5) + ring(-118, -130, 8);
  return film("p115s", 262, function (f, R, S) {
    if (!S.h) { S.h = stifthand({ g: 0.62, dreh_: -30, vorn: 140, lang: 480 }); S.d = handZeichnen({ x: 0, y: 0, haltung: "daumen", ansicht: "flaeche", g: 0.62, dreh: -90, arm: 2400, an: "mitte", strich: 7 }).ganz; }
    const [cx, cy, k] = lauf(f, [[0, [640, 860, 1.95]], [16, [640, 850, 1.95]], [52, [760, 730, 1.45]], [98, [1000, 560, 1.36]], [DUMM + 4, [1130, 480, 1.4]], [KLOPF, [1130, 470, 1.4]], [GELAND + 34, [960, 545, 1]], [250, [960, 545, 1]]]); sicht(k);
    let s = "";
    /* Zimmer im Schnitt */
    s += kiste(80, DECKE - 74, 1760, 74, R, 6) + kiste(80, B, 1760, 60, WEISS, 6) + kiste(40, DECKE - 74, 44, B - DECKE + 134, WEISS, 6) + kiste(1836, DECKE - 74, 44, B - DECKE + 134, WEISS, 6);
    s += bei(250, B, tuer()) + strich("M84,936H112M388,936H1836", 4) + strich(`M700,${DECKE}V${DECKE + 90}`, 4) + form(`M660,${DECKE + 150}Q664,${DECKE + 90} 700,${DECKE + 90}Q736,${DECKE + 90} 740,${DECKE + 150}Z`, INK, 4) + ring(700, DECKE + 158, 16);
    s += bei(1700, B, kiste(-34, -76, 68, 76, INK, 4) + kiste(-42, -92, 84, 20, INK, 4) + [[-60, -70], [-34, -130], [0, -160], [36, -130], [62, -74]].map(([x, y]) => form(`M0,-92Q${x * 0.2 - 14},${y - 80} ${x},${y - 92}Q${x * 0.4 + 16},${y - 50} 0,-92Z`, WEISS, 4)).join(""));
    /* Treppe: Fläche, sobald eine Stufe steht */
    const sF = f < AB ? 0 : f >= FERTIG ? 2 * N : feld(f), { zug, z } = bis(sF), ganzeN = Math.floor(sF / 2);
    if (ganzeN) { const e = SX + ganzeN * T, u = P.slice(0, 2 * ganzeN + 1), o = B - ganzeN * H_; s += `<polygon points="${ecken([...u, [e, Math.min(B, o + 130)], [SX + 190, B]].filter(p => ganzeN > 1 || p[0] !== SX + 190))}" fill="${WEISS}"/>` + strich(`M${SX + 190},${B}L${ecken([[Math.max(e, SX + 190), ganzeN > 1 ? o + 130 : B]])}`, 5); }
    if (sF > 0) s += strich(zieh(zug), 7) + (ganzeN ? strich(`M${SX},${B}H${SX + Math.min(ganzeN * T, 190)}`, 5) : "") + (sF >= 2 * N ? strich(`M${SX + N * T},${B - N * H_}v130`, 5) : "");
    /* oberste Stufe bekommt eine Fußmatte */
    const matte = sanft(lin(f, GELAND - 16, 9)); if (matte > 0) s += kiste(SX + 7 * T + 14, B - 8 * H_ - 13, 118 * matte, 13, GRUEN, 4);
    /* Figur: tritt ein, steigt Stufe für Stufe, stößt an */
    const stufe = i => [SX + 62 + (i - 1) * T, B - i * H_]; let F = { wer: "pferdeschwanz", g: G, blick: 90, saat: 6 };
    if (f < START + 14) F = { ...F, ...wandert(f, { punkte: [[180, B], [SX - 74, B]], ab: 12, dauer: START + 2, g: G, fest: 90 }), ...MIENE.froh, augen: "punkt" };
    else {
      const j = klemm(Math.floor((f - START - 14) / 14), 0, 4), ab = START + 14 + j * 14, p = j ? stufe(j) : [SX - 74, B], q = stufe(j + 1), v = steigt(f, ab, 14, p, q, G, 90, j % 2);
      const st = f >= DUMM - 2 ? { x: stufe(5)[0], y: stufe(5)[1] } : v; F = { ...F, ...st, ...MIENE.froh, augen: "punkt", seh: [0.4, -0.5], arme: [{ winkel: [18 + 14 * Math.sin((f - ab) / 14 * PI2), 24] }, { winkel: [16 - 14 * Math.sin((f - ab) / 14 * PI2), 24] }] };
    }
    if (f >= DUMM - 4) {
      const duck = haus(lin(f, DUMM, 7)) , kn = 13 * duck + feder(f - DUMM, 3, 0.8, 5), ob = sanft(lin(f, KLOPF - 12, 9));
      F.huefte = [-3 * duck, kn]; F.lehne = 26 * duck; F.kopf = { neig: 20 * duck, dx: 3 * duck };
      Object.assign(F, miene(f, [[0, "froh", { augen: "punkt" }], [DUMM, "schwindel"], [DUMM + 14, "ratlos", { seh: [0.3, -0.9] }], [KLOPF + 18, "sorge", { seh: [0.6, -0.6] }], [GELAND + 22, "ratlos", { seh: [0.9, -0.4], mund: "schief" }], [DAUMEN + 10, "ernst", { mund: "gepresst", brauen: "hoch", seh: [0.9, 0.1] }]]));
      F.arme = [{ von: {}, nach: { zu: [stufe(5)[0] + 44, DECKE + 92], hand: "offen" }, t: ob, hand: "offen", lage: "vorn" }, {}];
    }
    s += stelle(F).svg;
    if (f >= DUMM && f < DUMM + 8) s += schlag(f - DUMM, stufe(5)[0] + 18, DECKE + 6, 40, 7, 0.1, Math.PI - 0.1, 34, 6);
    if (f >= DUMM && f < DUMM + 26) { const t = f - DUMM; s += [-1, 1, 0].map((q, i) => { const y = DECKE + 10 + 0.9 * t * t * (1 + 0.2 * i); return y < B - 520 ? eck([[stufe(5)[0] + q * (44 + t * 2), y], [stufe(5)[0] + q * (44 + t * 2) + 16, y + 4], [stufe(5)[0] + q * (44 + t * 2) + 5, y + 16]], WEISS, 4) : ""; }).join(""); }
    /* Geländer: Die Hand zieht es noch in einem Strich an die Decke */
    const gl = fahrt(f, GELAND, 34), g0 = [SX + 40, B - 260], g1 = [SX + 40 + 4.6 * T, DECKE], gz = [mische(g0[0], g1[0], gl), mische(g0[1], g1[1], gl)];
    if (f >= GELAND) { for (let i = 0; i < 4; i++) { const x = SX + 74 + i * T, u = (x - g0[0]) / (g1[0] - g0[0]); if (u < gl) s += strich(`M${x},${r1(mische(g0[1], g1[1], u))}V${B - (i + 1) * H_}`, 5); } s += strich(zieh([g0, gz]), 11); }
    /* Hand */
    let hz = z, weg_ = 0; if (f < AB) hz = [P[0][0] + 5 * (AB - f), P[0][1] - 6 * (AB - f)];
    if (f >= FERTIG) { const a = sanft(lin(f, FERTIG, 12)), m0 = [SX + 7 * T + 14, B - 8 * H_ - 8]; hz = f < GELAND - 6 ? [mische(z[0], m0[0], a) + 118 * matte, mische(z[1], m0[1], a)] : f < GELAND ? [mische(m0[0] + 118, g0[0], sanft(lin(f, GELAND - 7, 7))), mische(m0[1], g0[1], sanft(lin(f, GELAND - 7, 7)))] : gz; weg_ = sanft(lin(f, GELAND + 36, 12)); }
    if (weg_ < 1) s += bei(hz[0] + 900 * weg_, hz[1] + 500 * weg_, S.h);
    if (f >= DAUMEN - 14) { const u = haus(lin(f, DAUMEN - 14, 14)); s += bei(1500 + 900 * (1 - u), 640 + 120 * (1 - u) + feder(f - DAUMEN, 8, 0.6, 7), S.d); }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1155 Podest mit hundert Stufen ------------------------------------- */
const p115podest = (() => {
  const SB = 440, SH = 128, G = 4.3, L1 = 6, W2 = 26, W3 = 66, KANTE = 104, HALT = 120, UM = 152, ZIEH = 160;
  const sx = n => (n - 1) * SB, sy = n => (n - 1) * SH;
  const stiefel = (fuell = WEISS) => form("M-34,-150H22V-52Q26,-42 60,-38Q84,-32 84,0H-34Z", fuell, 5) + kiste(-40, -166, 68, 22, WEISS, 5) + kiste(-38, -4, 126, 14, INK, 4) + strich("M-34,-60H20", 4);
  /* Dinge: Umriss, Ort des Gesichts [x, y, Maß], Schultern */
  const DINGE = {
    vase: [form("M-26,-200H26L18,-160Q66,-120 52,-50Q44,0 26,0H-26Q-44,0 -52,-50Q-66,-120 -18,-160Z", WEISS, 5) + strich("M-24,-182H24", 4), [0, -92, 0.8], 54, -96],
    kanne: [strich("M58,-120Q104,-130 98,-76Q92,-44 54,-46", 13) + form("M-56,-92L-104,-134L-84,-146L-52,-120Z", WEISS, 5) + form("M-62,-130H62Q74,-60 50,0H-50Q-74,-60 -62,-130Z", WEISS, 5) + form("M-54,-130Q0,-172 54,-130Z", INK, 5) + ring(0, -160, 11, WEISS, 4), [0, -66, 0.85], 62, -76],
    uhr: [strich("M-34,-16L-50,0M34,-16L50,0", 10) + ring(0, -74, 66) + ring(-44, -140, 20, INK, 4) + ring(44, -140, 20, INK, 4) + strich("M0,-128v12M0,-32v12M-54,-74h10M54,-74h-10", 4), [0, -74, 0.85], 66, -70],
    lampe: [kiste(-8, -110, 16, 104, INK, 4) + form("M-46,0Q-46,-22 0,-22Q46,-22 46,0Z", INK, 5) + form("M-42,-200H42L70,-96H-70Z", WEISS, 5), [0, -138, 0.75], 58, -120],
    buch: [kiste(-56, -170, 112, 170, WEISS, 5) + strich("M-38,-170V0", 4) + kiste(-24, -150, 66, 18, INK, 3), [8, -76, 0.75], 56, -80],
    topf: [strich("M-74,-84H-96M74,-84H96", 12) + form("M-74,-110H74V-14Q74,0 58,0H-58Q-74,0 -74,-14Z", WEISS, 5) + kiste(-82, -124, 164, 18, INK, 4) + ring(0, -136, 11, WEISS, 4), [0, -58, 0.85], 74, -50],
    flasche: [form("M-16,-210H16V-150Q46,-130 46,-96V0H-46V-96Q-46,-130 -16,-150Z", WEISS, 5) + kiste(-20, -226, 40, 20, INK, 4), [0, -72, 0.8], 46, -80],
    kissen: [form("M-76,-116Q0,-100 76,-116Q62,-58 76,-2Q0,-14 -76,-2Q-62,-58 -76,-116Z", WEISS, 5), [0, -58, 0.85], 68, -60] };
  const REIHE = ["vase", "kanne", "uhr", "stiefel", "lampe", "buch", "topf", "flasche", "kissen", "uhr", "lampe", "kanne", "buch", "flasche", "topf", "vase", "kissen", "lampe"];
  const armZ = (x, y, q, hoch, f, n) => { const w = q * (hoch ? 150 + 20 * Math.sin(f * 0.5 + n) : 24) * Math.PI / 180, e = [x + 34 * Math.sin(w * 0.86), y + 34 * Math.cos(w * 0.86)], h = [e[0] + 40 * Math.sin(w), e[1] + 40 * Math.cos(w)]; return strich(`M${ecken([[x, y]])}L${ecken([e])}L${ecken([h])}`, 7) + ring(h[0], h[1], 13, WEISS, 4.5); };
  return film("p115o", 268, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [250, -110, 1.35]], [W2, [320, -90, 1.3]], [W3, [760, 30, 1.25]], [HALT, [1230, 170, 1.32]], [UM, [1290, 190, 1.32]], [188, [2100, 520, 0.8]], [226, [1840, 440, 0.44]], [252, [1832, 436, 0.437]]]); sicht(k);
    let s = "";
    /* Licht nur für die ersten drei: schräger Kegel von oben, der Rest im Raster */
    const LX = 560, LY = -760, l = [[LX - 60, LY], [LX + 60, LY], [3 * SB - 6, sy(3)], [3 * SB - 6, 3000], [-150, 3000], [-150, sy(1) + 40]];
    s += ohne(-3000, -3000, 12000, 8000, R) + `<polygon points="${ecken(l)}" fill="${PAPIER}"/>` + strich(`M${LX - 60},${LY}L-150,${40}M${LX + 60},${LY}L${3 * SB - 6},${sy(3)}`, 4);
    s += strich(`M${LX},${LY - 900}V${LY - 90}`, 6) + form(`M${LX - 84},${LY + 6}Q${LX - 80},${LY - 100} ${LX},${LY - 104}Q${LX + 80},${LY - 100} ${LX + 84},${LY + 6}Z`, INK, 5) + ring(LX, LY + 8, 26, WEISS, 5);
    /* Stufen, von hinten nach vorn unwichtig: Jede ist ein Block bis unten */
    for (let n = 18; n >= 1; n--) { const x = sx(n), y = sy(n); s += kiste(x, y, SB, 3600 - y, WEISS, 6) + (n > 3 ? ohne(x + 3, y + 3, SB - 6, 3500 - y, R) : "") + strich(`M${x},${y + 24}H${x + SB}`, 4) + kiste(x + SB / 2 - 46, y + 44, 92, 72, WEISS, 4) + `<text x="${x + SB / 2}" y="${y + 99}" font-family="'Space Mono',monospace" font-weight="700" font-size="${n > 9 ? 52 : 56}" text-anchor="middle" fill="${INK}">${n}</text>`; }
    /* die Bewohner; ab Stufe vier winken alle */
    REIHE.forEach((name, i) => {
      const n = i + 1, x = sx(n) + (n < 4 ? 336 : 290), y = sy(n) - 3, wink = n > 3 && f > 30 + (n > 4 ? 90 + n * 3 : 0), ruht = n === 4 && f > 236;
      let [svg, g, ax, ay] = name === "stiefel" ? [stiefel(GRUEN), [-6, -96, 0.62], 40, -112] : DINGE[name]; const nah = Math.abs(x - cx) < 1300 / k; if (!nah) return;
      const wipp = wink && !ruht ? 4 * Math.sin(f * 0.5 + n) : 0;
      const mi = GESICHT.mimik(n < 4 ? "selig" : n === 4 ? (f < UM + 6 ? "froh" : ruht ? "traurig" : "staunt") : "froh", { bx: n === 4 ? -1 : -0.7, by: -0.2, ...(n < 4 && f > (n - 1) * 40 && f < n * 40 + 6 ? { auf: 0.9, bx: -0.7 } : {}) });
      s += gedreht(x, y, wipp, (name === "stiefel" ? "" : armZ(-ax + 4, ay, -1, wink && !ruht, f, n)) + svg + GESICHT.miene(g[0], g[1], g[2], mi, {}) + (name === "stiefel" ? armZ(-34, -112, -1, !ruht && f > 30, f, n) + armZ(22, -112, 1, !ruht && f > 30, f, n + 2) : armZ(ax - 4, ay, 1, wink && !ruht && n % 2 === 0, f, n + 1)));
    });
    /* wer sucht: vergleicht den einen Stiefel mit allem, was im Licht steht */
    const ST = (n, d = 120) => [sx(n) + d, sy(n) + 20], P0 = { wer: "bommelmuetze", g: G, blick: 90, saat: 5 };
    const gehtZu = (ab, n) => { /* von Stufe n auf n + 1: am Ding vorbei bis zur Kante, dann hinunter */ const a = ST(n), e = ST(n, SB - 40), q = ST(n + 1, 60), z = ST(n + 1); if (f < ab + 17) return wandert(f, { punkte: [a, e], ab, dauer: 17, g: G, fest: 90 }); if (f < ab + 28) return { ...steigt(f, ab + 17, 11, e, q, G, 90, 0), blick: 90 }; return wandert(f, { punkte: [q, z], ab: ab + 28, dauer: 8, g: G, fest: 90 }); };
    let P;
    if (f < W2) P = { ...P0, x: ST(1)[0], y: ST(1)[1] };
    else if (f < W2 + 36) P = { ...P0, ...gehtZu(W2, 1) };
    else if (f < W3 + 6) P = { ...P0, x: ST(2)[0], y: ST(2)[1] };
    else if (f < W3 + 42) P = { ...P0, ...gehtZu(W3 + 6, 2) };
    else if (f < UM) P = { ...P0, ...(f < HALT ? { x: ST(3)[0], y: ST(3)[1] } : wandert(f, { punkte: [ST(3), ST(3, 360)], ab: HALT, dauer: 13, g: G, fest: 90 })) };
    else if (f < UM + 10) P = spiel(f, { ...P0, x: ST(3, 360)[0], y: ST(3, 360)[1] }, [[UM, 10, { blick: 270 }]]);
    else P = { ...P0, ...wandert(f, { punkte: [ST(3, 360), ST(3, 100)], ab: UM + 10, dauer: 20, g: G, fest: 270 }), blick: 270 };
    /* zurück im Licht: sucht noch einmal bei der Vase von vorn */
    const sucht = (ab, bis) => sanft(lin(f, ab, 7)) * (1 - sanft(lin(f, bis, 7))), v = Math.max(sucht(L1, W2 - 6), sucht(W2 + 34, W3 + 1), sucht(W3 + 40, HALT - 5)), spaeht = sucht(HALT + 11, UM - 14), zuckt = sucht(UM - 11, UM - 1), ende = f > UM + 30;
    const nein = v > 0.9 ? 1 : 0; Object.assign(P, miene(f, [[0, "ernst", { seh: [0.7, 0] }], [W2 - 8, "sorge", { augen: "punkt" }], [W2 + 36, "ernst", { seh: [0.7, 0] }], [W3, "sorge", { augen: "punkt" }], [W3 + 44, "ernst", { seh: [0.7, 0] }], [HALT - 6, "sorge", { augen: "punkt" }], [HALT + 11, "ernst", { seh: [0.8, 0] }], [UM - 12, "ratlos"], [UM + 30, "ratlos", { seh: [-0.6, 0] }]]));
    const g0 = [P.x, P.y], vor = P.blick > 180 ? -1 : 1, trag = [g0[0] + vor * 52, g0[1] - 34 * G], halte = [g0[0] + vor * 118, g0[1] - 52 * G];
    const hand = [mische(trag[0], halte[0], v), mische(trag[1], halte[1], v)], nahI = vor > 0 ? 0 : 1, fernI = 1 - nahI;
    P.arme = [{}, {}]; P.arme[nahI] = { zu: hand, hand: "faust", haelt: true, lage: "vorn" };
    if (spaeht > 0) P.arme[fernI] = { von: {}, nach: { zu: [g0[0] + 62, g0[1] - 88 * G], hand: "offen" }, t: spaeht, hand: "offen", lage: "vorn" }; else if (zuckt > 0) P.arme[fernI] = { von: {}, nach: { winkel: [42, 90], hand: "offen" }, t: zuckt, hand: "offen" };
    P.lehne = (P.lehne || 0) + 12 * spaeht;
    s += mit(P, h => { const [a, b] = h[nahI]; return gedreht(a, b, 0, bei(0, 158, stiefel()), 0.78 * vor, 0.78); }).svg;
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1156 Regal sortiert sich um ---------------------------------------- */
const p115regal = (() => {
  const Y = 690, X0 = 330, X1 = 1590, SCHILD = [960, 250], WENDE = 40, AUF = 62, GEHT = 84, SITZT = 150, BRETT = 172, STUETZE = 204;
  /* Bücher nach Größe: Höhe, Dicke, Gewicht; das kleine schwarze ist das schwerste */
  const B = [[380, 104, 6, WEISS], [340, 92, 3, "r"], [306, 118, 5, WEISS], [270, 74, 2, INK], [238, 126, 7, WEISS], [204, 84, 4, "r"], [172, 100, 8, WEISS], [138, 124, 9, INK]];
  const START = (() => { let x = X0 + 74; return B.map(([, b]) => { const m = x + b / 2; x += b + 30; return m; }); })();
  const FOLGE = B.map((_, i) => i).sort((a, b) => B[b][2] - B[a][2]), PLATZ = (() => { let x = X0 + 24; const z = []; for (const i of FOLGE) { z[i] = x + B[i][1] / 2; x += B[i][1] + 16; } return z; })();
  const SPAET = i => FOLGE.indexOf(i) * 4, N = 44;
  const buch = (i, R, g) => {
    const [h, b, , art] = B[i], F = art === "r" ? WEISS : art, hell = art === INK ? WEISS : INK, m = Math.min(1, b / 118), y = -h * 0.56;
    let s = kiste(-b / 2, -h, b, h, F, 5) + strich(`M${-b / 2 + 4},${-h + 26}H${b / 2 - 4}M${-b / 2 + 4},${-20}H${b / 2 - 4}`, 4, hell);
    if (h > 220) s += art === "r" ? ohne(-b / 2 + 3, -h + 34, b - 6, 40, R) + strich(`M${-b / 2 + 4},${-h + 76}H${b / 2 - 4}`, 4) : kiste(-b / 2 + 18, -h + 44, b - 36, 34, art === INK ? WEISS : INK, 3);
    return s + (art === INK ? kiste(-b / 2 + 9, y - 34 * m, b - 18, 74 * m, WEISS, 4) : "") + GESICHT.miene(0, y, 0.92 * m, g, { mund: 36, ab: 27 });
  };
  /* Beinchen: Hüfte unter dem Buch, Schritt aus dem zurückgelegten Weg */
  const beine = (x, hub, weg_, dir, gehtB) => { if (hub < 1) return ""; return [0, 1].map(q => { const ph = weg_ / 34 + q * Math.PI, dx = gehtB ? 17 * Math.cos(ph) * dir : 0, dy = gehtB ? Math.max(0, Math.sin(ph)) * 13 : 0, hx = x + (q ? 14 : -14); return strich(`M${hx},${-hub - 4}L${hx + dx * 0.5 + 3 * dir},${-hub * 0.5 - dy * 0.6}L${hx + dx},${-6 - dy}`, 7) + form(`M${hx + dx - 9},${-dy}q0,-13 13,-13h${7}q7,2 7,13Z`, INK, 3).replace(/^/, "") ; }).join(""); };
  const lineal = strich("M-92,-26H92V30H-92Z", 6) + strich(Array.from({ length: 9 }, (_, i) => `M${-72 + i * 18},-26v${i % 2 ? 16 : 28}`).join(""), 4.5);
  const gewicht = strich("M-28,-34Q-30,-66 0,-66Q30,-66 28,-34", 13) + form("M-46,-34H46L64,50H-64Z", GRUEN, 6);
  const mime = i => GESICHT.mime(["schlaeft"], [[WENDE - 22, 6, ["ruhig", { by: -0.8, bx: (960 - START[i]) / 700 }]], [WENDE + 6, 5, ["staunt", { by: -0.8, bx: (960 - START[i]) / 700 }]], [AUF + 6, 6, [B[i][2] > 6 ? "froh" : "skeptisch", { bx: PLATZ[i] < START[i] ? -1 : 1, by: 0 }]], [SITZT - 6, 7, ["froh", { bx: 0, by: 0 }]], [BRETT, 5, ["staunt", { bx: -1 }]], [BRETT + 12, 5, B[i][2] > 6 ? ["kneift"] : ["angst", { bx: -0.8, by: 0.4 }]], [STUETZE + 4, 7, ["skeptisch", { bx: 1, by: 0.7 }]], [STUETZE + 24, 8, i === 7 ? ["froh", { bx: 0, by: 0 }] : ["verlegen", { bx: 1, by: 0.6 }]]], i * 3 + 1), MIME = B.map((_, i) => mime(i));
  return film("p115r", 262, function (f, R, S) {
    if (!S.h) { const h = q => handZeichnen({ x: 0, y: 0, arm: 2400, strich: 7, ...q }); S.h = h({ haltung: "greift", ansicht: "flaeche", an: "daumen", dreh: 150, g: 0.52, vor: ["daumen"] }); S.z = h({ haltung: "zeigt", ansicht: "ruecken", links: true, an: "zeigefinger", dreh: 0, g: 0.66 }).ganz; }
    const [cx, cy, k] = lauf(f, [[0, [960, 430, 1.12]], [WENDE + 6, [960, 440, 1.16]], [AUF + 8, [900, 540, 1.38]], [112, [860, 560, 1.42]], [SITZT, [820, 560, 1.36]], [BRETT + 4, [880, 540, 1.12]], [STUETZE, [940, 560, 1.03]], [246, [940, 560, 1.02]]]); sicht(k);
    /* Das Brett hängt an zwei Winkeln; der linke gibt nach */
    const kipp = 8.5 * fall(f, BRETT, 13) - 3.4 * haus(lin(f, STUETZE - 2, 10)) , DRX = X1 - 60;
    let s = "";
    /* Regel am Haken: Tafel wendet um die Hochachse */
    const w = lin(f, WENDE, 12), sxw = Math.cos(Math.PI * haus(w)), pend = feder(f - WENDE - 10, 5, 0.45, 9);
    s += strich(`M${SCHILD[0]},-300V90`, 5) + gedreht(SCHILD[0], 90, pend, strich("M0,0L-110,64M0,0L110,64", 5) + ring(0, 0, 10, INK, 0) + `<g transform="translate(0 160) scale(${Math.round(Math.max(Math.abs(sxw), 0.02) * 1000) / 1000} 1)">` + kiste(-150, -100, 300, 200, WEISS, 6) + (sxw > 0 ? lineal : gewicht) + "</g>");
    /* Hand an der Tafel */
    const ho = f < WENDE + 13 ? sanft(lin(f, WENDE - 20, 14)) : 1 - sanft(lin(f, WENDE + 13, 12)); if (ho > 0) { const x = SCHILD[0] + 150 * Math.max(-1, Math.min(1, Math.cos(Math.PI * haus(w)))) * (f < WENDE ? 1 : 1); const p = [mische(1900, f < WENDE + 13 ? x : SCHILD[0] - 150, ho), mische(-300, 290, ho)]; s += bei(p[0], p[1], S.h.ganz + S.h.vorn); }
    /* Winkel an der Wand */
    const winkel = (x, los) => gedreht(x, Y + 34, los, strich("M0,0V150M0,130L90,6", 15) + strich("M0,0V150M0,130L90,6", 5, WEISS)) + ring(x, Y + 60, 6, WEISS, 3);
    s += winkel(X0 + 110, -(f < BRETT ? 0 : 26 * fall(f, BRETT, 10))) + winkel(X1 - 210, 0);
    let r = "";
    /* Bücher: aufstehen, umgehen, hinsetzen; wer nach vorn muss, geht vorn vorbei */
    const reihe = [...B.keys()].sort((a, b) => (START[a] > PLATZ[a] ? 1 : 0) - (START[b] > PLATZ[b] ? 1 : 0));
    for (const i of reihe) {
      const ab = GEHT + SPAET(i), u = fahrt(f, ab, N), x0 = START[i], x1 = PLATZ[i], weg_ = Math.abs(x1 - x0) * u, dir = Math.sign(x1 - x0) || 1, laeuft = u > 0 && u < 1 && Math.abs(x1 - x0) > 8, hub = 34 * haus(lin(f, AUF + i * 1.5, 8)) * (1 - sanft(lin(f, ab + N + 2, 6))), vorn = dir < 0 ? 26 : 0, tiefe = vorn * (1 - sanft(lin(f, ab + N - 4, 10))) * sanft(lin(f, ab - 6, 8));
      const rutsch = f > BRETT + 3 ? -Math.min(24, 0.6 * (f - BRETT - 3) ** 1.6) * 0.8 : 0, lehnt = f > BRETT ? -2.5 * sanft(lin(f, BRETT + 2, 8)) : 0, wippe = laeuft ? 3 * Math.sin(weg_ / 34 + Math.PI / 2) : 0, stampf = i === 7 && laeuft ? 5 * Math.abs(Math.sin(weg_ / 34)) : 0;
      const x = mische(x0, x1, u) + rutsch;
      r += bei(0, tiefe, beine(x, hub, weg_, dir, laeuft) + gedreht(x, -hub + stampf - (laeuft ? 5 * Math.abs(Math.sin(weg_ / 34)) : 0), wippe + lehnt, buch(i, R, MIME[i](f))));
      if (i === 7 && f >= ab + N + 7) r += staub(f - ab - N - 7, x, 2, 0.9);
    }
    const brett = kiste(X0 - DRX, 0, X1 - X0, 34, WEISS, 6) + strich(`M${X0 - DRX + 14},20H${X1 - DRX - 14}`, 3);
    s += gedreht(DRX, Y, -kipp, brett + bei(-DRX, 0, r));
    if (f >= BRETT && f < BRETT + 8) s += schlag(f - BRETT, X0 + 110, Y + 60, 50, 7, 1.7, 4.4, 40, 6);
    if (f >= BRETT) { const t = f - BRETT; if (t < 26) s += ring(X0 + 110 - 3 * t, Y + 60 - 9 * t + 1.1 * t * t, 7, INK, 0); }
    /* ein Finger hält das Brett */
    if (f > STUETZE - 14) { const u = haus(lin(f, STUETZE - 14, 13)), a = -kipp * Math.PI / 180, px = X0 + 210, py = Y + (px - DRX) * Math.sin(a) + 40; s += bei(px, py + 700 * (1 - u), S.z); }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1157 Ringwurf auf Schraube ----------------------------------------- */
const p115ringwurf = (() => {
  const B = 900, PX = 1240, NEU = 1450, PH = 330, AX = 470, AY = 470, LANG = 210, FLUG = 17, RH = 25, SCHR = [330, 690], SCHUB = 178;
  /* Wurf: Bild des Abwurfs, wo der Ring liegen bleibt, wie viele schon darunter liegen */
  const WURF = [[18, "boden", 960], [62, "boden", 1640], [96, "prall", 1240], [120, "pflock", 0], [133, "pflock", 1], [145, "pflock", 2], [156, "pflock", 3], [208, "alt", 0], [219, "alt", 1], [230, "alt", 2], [241, "alt", 3]];
  const DREHT = [[36, 14], [78, 10], [107, 7]];
  const reif = (x, y, w, kipp, r = 74) => { const b = Math.max(7, r * Math.abs(kipp)); return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})"><ellipse rx="${r}" ry="${r1(b)}" fill="none" stroke="${INK}" stroke-width="27"/><ellipse rx="${r}" ry="${r1(b)}" fill="none" stroke="${WEISS}" stroke-width="17"/></g>`; };
  /* liegender Ring in zwei Hälften, damit der Pflock hindurchgeht */
  const halb = (x, y, vorn) => { const d = `M${x - 74},${y}A74,15 0 0 ${vorn ? 0 : 1} ${x + 74},${y}`; return strich(d, 27) + strich(d, 17, WEISS); };
  const pflock = (x, h) => kiste(x - 13, B - PH - h, 26, PH - 20, WEISS, 5) + kiste(x - 17, B - PH - 22 - h, 34, 34, GRUEN, 5);
  const fuss = (x, h) => kiste(x - 38, B - 34 - h, 76, 36, INK, 5);
  return film("p115w", 264, function (f, R, S) {
    if (!S.h) {
      const h = q => handZeichnen({ x: 0, y: 0, arm: 2600, strich: 6.5, ...q });
      const a = h({ haltung: "griff", ansicht: "ruecken", an: "griff", dreh: 32, g: 0.5, vor: [0, 1, 2, 3] });
      S.dreher = w => kiste(-7, -8, 14, 190, WEISS, 5) + form("M-7,8L-11,-10H11L7,8Z", INK, 3); S.h = a; S.p = h({ haltung: "greift", ansicht: "seite", an: "daumen", dreh: -70, g: 0.6 });
    }
    const [cx, cy, k] = lauf(f, [[0, [900, 560, 1.06]], [30, [900, 560, 1.08]], [42, [430, 640, 1.9]], [50, [430, 640, 1.9]], [66, [930, 540, 1.05]], [116, [930, 540, 1.08]], [160, [1000, 560, 1.2]], [SCHUB, [1120, 590, 1.25]], [204, [960, 550, 1.1]], [230, [1040, 590, 1.24]], [254, [1060, 600, 1.27]]]); sicht(k);
    let s = steg(150, 1700, B - 30, B + 50, 60, 26);
    /* Pflock */
    const hoch = 185 * sanft(lin(f, SCHUB, 9)) * (1 - sanft(lin(f, SCHUB + 17, 7))), px = mische(PX, NEU, sanft(lin(f, SCHUB + 8, 10)));
    const auf = WURF.filter(w => w[1] === "pflock" && f >= w[0] + FLUG).length, ry = i => B - 6 - i * RH;
    for (let i = 0; i < auf; i++) s += halb(PX, ry(i), false); s += fuss(px, hoch) + pflock(px, hoch); for (let i = 0; i < auf; i++) s += halb(PX, ry(i), true);
    /* Ringe, die liegen oder fliegen */
    const [ex, ey] = [AX + LANG * Math.cos(-0.95), AY + LANG * Math.sin(-0.95)];
    let fl = "";
    for (const [t, art, wo] of WURF) {
      const n = f - t; if (n < 0) continue; const zx = art === "boden" ? wo : PX, zy = art === "pflock" ? B - PH - 40 : art === "prall" ? B - PH - 26 : art === "alt" ? ry(4 + wo) : B - 6, v = lin(n, 0, art === "pflock" ? FLUG - 4 : FLUG), hoch = 330;
      if (v < 1) { fl += reif(mische(ex, zx, v), mische(ey, zy, v * v * 0.55 + v * 0.45) - hoch * 4 * v * (1 - v) * 0.55, 30 * (1 - v), 0.2 + 0.7 * Math.abs(Math.cos(v * 7)) * (1 - v)); continue; }
      if (art === "pflock") { if (n < FLUG) { const y = mische(zy, ry(wo), ((n - FLUG + 4) / 4) ** 2); fl += halb(PX, y, false) + kiste(PX - 13, y - 16, 26, 30, WEISS, 5) + halb(PX, y, true); } }
      else if (art === "alt") fl += halb(PX, zy + feder(n - FLUG, 5, 1, 4), false) + halb(PX, zy + feder(n - FLUG, 5, 1, 4), true);
      else if (art === "prall") { const m = n - FLUG, q = lin(m, 0, 17); fl += m < 17 ? reif(PX - 150 * q, zy - 90 * 4 * q * (1 - q) * 0.6 + (B - zy + 10) * q * q, 50 * q, 0.2 + 0.5 * Math.abs(Math.sin(m * 0.4))) : halb(PX - 150, B + 10 + feder(m - 17, 6, 1, 4), false) + halb(PX - 150, B + 10 + feder(m - 17, 6, 1, 4), true); }
      else { const m = n - FLUG, x = zx + 34 * haus(lin(m, 0, 12)); fl += halb(x, zy + 12 - Math.abs(feder(m, 24, 0.5, 6)), false) + halb(x, zy + 12 - Math.abs(feder(m, 24, 0.5, 6)), true); }
      if (art === "prall" && n - FLUG < 8) fl += schlag(n - FLUG, PX, B - PH - 20, 50, 7, -2.8, -0.3, 34, 5);
    }
    /* Apparat: Kasten auf Füßen, Schirm mit Gesicht, Wurfarm */
    const naechst = WURF.find(w => f < w[0] + 8), n0 = naechst ? f - naechst[0] : 99, arm = n0 < -9 ? -2.5 : n0 < 0 ? mische(-2.5, -0.95, ((n0 + 9) / 9) ** 3) : n0 < 4 ? -0.95 + 0.2 * lin(n0, 0, 4) : mische(-0.75, -2.5, sanft(lin(n0, 4, naechst && naechst[0] > 115 ? 4 : 8))) , rueck = n0 >= 0 && n0 < 8 ? feder(n0, 7, 0.7, 4) : 0;
    const ende = [AX + LANG * Math.cos(arm), AY + LANG * Math.sin(arm)], treffer = f > 137;
    let m = kiste(250, B - 40, 60, 44, INK, 5) + kiste(530, B - 40, 60, 44, INK, 5) + kiste(220, 450, 400, 420, INK, 6) + kiste(240, 470, 360, 380, "none", 4).replace(`stroke="${INK}"`, `stroke="${WEISS}"`) + kiste(272, 498, 296, 150, WEISS, 5);
    const g = GESICHT.mime(["ruhig"], [[18, 6, { bx: 1, by: -0.4 }], [36, 6, ["traurig", { bx: 0.7, by: 0.5 }]], [42, 6, ["kneift"]], [54, 6, ["ruhig", { bx: 1 }]], [80, 6, ["kneift"]], [92, 6, ["ruhig", { bx: 1 }]], [114, 5, ["skeptisch", { bx: 1, by: 0.2 }]], [138, 6, ["froh", { bx: 1, by: 0.2 }]], [160, 8, ["selig"]], [204, 6, ["froh", { bx: 1, by: 0.3 }]], [246, 7, ["selig"]]], 3)(f);
    m += GESICHT.miene(420, 560, 1.35, g, { mund: 34 });
    /* Schraube auf ihrer Skala */
    const wd = DREHT.reduce((a, [t, d], i) => a + (i === 1 ? -50 : i === 2 ? 14 : 90) * sanft(lin(f, t, d)), -30) * Math.PI / 180;
    m += ring(SCHR[0], SCHR[1] + 60, 46, WEISS, 5) + strich([-120, -90, -60, -30, 0].map(a => { const c = (a - 30) * Math.PI / 180; return `M${ecken([[SCHR[0] + 34 * Math.cos(c), SCHR[1] + 60 + 34 * Math.sin(c)]])}L${ecken([[SCHR[0] + 43 * Math.cos(c), SCHR[1] + 60 + 43 * Math.sin(c)]])}`; }).join(""), 3) + ring(SCHR[0], SCHR[1] + 60, 15, INK, 0) + strich(`M${ecken([[SCHR[0] - 11 * Math.cos(wd), SCHR[1] + 60 - 11 * Math.sin(wd)]])}L${ecken([[SCHR[0] + 11 * Math.cos(wd), SCHR[1] + 60 + 11 * Math.sin(wd)]])}`, 5, WEISS);
    m += strich([0, 1, 2, 3].map(i => `M430,${712 + i * 28}H560`).join(""), 6, WEISS);
    /* Arm mit Ring in der Gabel; Vorrat an der Stange */
    const laedt = n0 < 0 && n0 > -14;
    let a_ = strich(`M${AX},${AY}L${ecken([ende])}`, 24) + strich(`M${AX},${AY}L${ecken([ende])}`, 13, WEISS) + ring(AX, AY, 34, WEISS, 6) + ring(AX, AY, 11, INK, 0);
    if (laedt) a_ += reif(ende[0], ende[1] - 6, arm * 57 + 90, 0.22); else a_ += "";
    a_ += strich(`M${ecken([[ende[0] - 26, ende[1] - 20]])}Q${ecken([[ende[0], ende[1] + 22]])} ${ecken([[ende[0] + 26, ende[1] - 20]])}`, 10);
    s += bei(rueck * -1, 0, a_ + m) + fl;
    /* Hand mit Schraubendreher */
    for (const [t, d] of DREHT) { const v = sanft(lin(f, t - 12, 11)) * (1 - sanft(lin(f, t + d, 10))); if (v > 0) { const w = 16 * Math.sin(lin(f, t, d) * Math.PI * 2), x = SCHR[0], y = SCHR[1] + 60; s += `<g transform="translate(${r1(x - 500 * (1 - v))} ${r1(y + 620 * (1 - v))}) rotate(32)">` + S.dreher() + "</g>" + bei(x - 500 * (1 - v) - 104, y + 620 * (1 - v) + 166, `<g transform="rotate(${r1(w * 0.35)})">${S.h.ganz + `<g transform="rotate(32)">${kiste(-20, -64, 40, 150, INK, 5) + strich("M-8,-48V70M8,-48V70", 3, WEISS)}</g>` + S.h.vorn}</g>`); } }
    /* Hand schiebt den Pflock eine Handbreit weiter */
    const hv = sanft(lin(f, SCHUB - 13, 12)) * (1 - sanft(lin(f, SCHUB + 26, 12))); if (hv > 0) s += bei(px + 900 * (1 - hv) + 16, B - PH + 60 - hoch - 260 * (1 - hv), S.p.ganz);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1158 Tausend Tassen, eine Schüssel --------------------------------- */
const p115tasse = (() => {
  const X = 1010, B = 846, POP = 188, STEH = 206;
  /* halbe Breite des Tons in sieben Höhen, dazu die Höhe selbst */
  const KLUMPEN = [[150, 186, 200, 196, 182, 160, 128], 180], SCHUESSEL = [[96, 170, 226, 262, 286, 300, 306], 210], MITTE = [[104, 142, 164, 178, 186, 192, 198], 262], TASSE = [[118, 124, 128, 131, 134, 136, 138], 300];
  const misch = (a, b, u) => [a[0].map((w, i) => mische(w, b[0][i], u)), mische(a[1], b[1], u)];
  const wand = ([w, h], wackel) => { const p = w.map((v, i) => [v + wackel * Math.sin(i * 1.3), -h * i / 6]), r = p.concat([...p].reverse().map(([x, y], i) => [-x + 2 * wackel * Math.sin((6 - i) * 1.3), y])); return r; };
  const glatt = (p) => { let d = `M${ecken([p[0]])}`; for (let i = 1; i < p.length - 1; i++) { const m = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; d += `Q${ecken([p[i]])} ${ecken([i === p.length - 2 ? p[i + 1] : m])}`; } return d; };
  const tasse = (x, y, art) => { const h = 100 + 14 * (art % 3), w = 44 + 5 * (art % 2); return strich(`M${x + w - 2},${y - h * 0.78}H${x + w + 30}V${y - h * 0.28}H${x + w - 4}`, 17) + strich(`M${x + w - 2},${y - h * 0.78}H${x + w + 30}V${y - h * 0.28}H${x + w - 4}`, 7, WEISS) + form(`M${x - w},${y - h}H${x + w}L${x + w - 5},${y}H${x - w + 5}Z`, art % 5 === 3 ? INK : WEISS, 5) + (art % 5 === 1 ? strich(`M${x - w + 3},${y - h * 0.62}H${x + w - 3}`, 4) : art % 5 === 2 ? strich(`M${x - w + 4},${y - h * 0.4}H${x + w - 4}M${x - w + 4},${y - h * 0.26}H${x + w - 4}`, 3.5) : ""); };
  /* Weg der Reihen: anfahren, ziehen, bremsen */
  const weg = f => { let s = 0; for (let i = 0; i < f; i++) s += 38 * sanft(lin(i, 50, 40)) * (1 - sanft(lin(i, 172, STEH - 172))); return s; };
  return film("p115t", 266, function (f, R, S) {
    if (!S.r) { const q = { x: 0, y: 0, g: 0.62, haltung: "flach", ansicht: "seite", an: "daumen", arm: 2600, strich: 6.5 }; S.r = handZeichnen({ ...q, dreh: -20 }).ganz; S.l = handZeichnen({ ...q, dreh: 20, links: true }).ganz; }
    const [cx, cy, k] = lauf(f, [[0, [900, 700, 1.45]], [36, [905, 700, 1.5]], [74, [960, 560, 1.04]], [140, [960, 560, 1.06]], [176, [1000, 660, 1.42]], [POP + 14, [1010, 670, 1.5]], [250, [940, 640, 1.28]]]); sicht(k);
    let s = "";
    /* zwei Reihen Tassen auf Brettern */
    const w = weg(f); for (const [y, dir, o] of [[196, 1, 0], [404, 1, 85]]) { const sp = 170, v = (w * (y < 300 ? 1 : 0.86) + o), n0 = Math.floor((v - 200) / sp); for (let i = n0; i < n0 + 15; i++) s += tasse(i * sp - v + 60, y, ((i * 7) % 15 + 15) % 15); s += kiste(-200, y, 2400, 16, INK, 4); }
    /* Tisch, Skizze */
    s += kiste(120, B + 52, 1700, 40, WEISS, 6) + strich("M300,938V1300M1640,938V1300", 6);
    s += gedreht(420, B + 50, -4, kiste(-150, -250, 300, 250, WEISS, 5) + form("M-104,-168H104Q92,-62 40,-56H-40Q-92,-62 -104,-168Z", WEISS, 5) + strich("M-104,-206H104M-104,-216V-196M104,-216V-196", 3.5) + kiste(-14, -262, 28, 24, INK, 0));
    /* Ton */
    const druck = Math.sin(Math.PI * lin(f, 110, 30)), u1 = sanft(lin(f, 14, 48)), u2 = sanft(lin(f, 84, 34)) , u3 = sanft(lin(f, 138, 42));
    let t = misch(misch(misch(KLUMPEN, SCHUESSEL, u1), MITTE, u2), TASSE, u3); if (druck > 0) t = misch(t, SCHUESSEL, 0.42 * druck);
    const still = 1 - sanft(lin(f, POP - 14, 24)), z = 3.2 * still * Math.sin(f * 0.9), plop = f >= POP ? 1 + feder(f - POP, 0.05, 0.9, 5) : 1;
    /* Henkel springt heraus */
    const hk = f >= POP ? 1 + feder(f - POP, 0.35, 0.8, 5) - (f - POP < 3 ? 0.6 - 0.2 * (f - POP) : 0) : 0, vor = 18 * sanft(lin(f, POP - 16, 14)) * (f < POP ? 1 : 0) * (0.7 + 0.3 * Math.sin(f * 1.6));
    let ton = ""; if (hk > 0) { const d = `M120,-236H${r1(120 + 98 * hk)}V-88H112`; ton += strich(d, 44) + strich(d, 33, GRUEN); }
    const pkt = wand(t, z), re = glatt(pkt.slice(0, 7)), li = glatt([...pkt.slice(7)]);
    const beule = vor > 0 ? `<ellipse cx="${r1(t[0][3])}" cy="${r1(-t[1] * 0.54)}" rx="${r1(vor + 10)}" ry="58" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` : "";
    const oben = pkt[6], links = pkt[7];
    const umriss = re + `Q${r1(oben[0] + 2)},${r1(oben[1] - 12)} ${r1(oben[0] - 16)},${r1(oben[1] - 10)}H${r1(links[0] + 16)}Q${r1(links[0] - 2)},${r1(links[1] - 12)} ${r1(links[0])},${r1(links[1])}` + li.replace(/^M/, "L") + "Z";
    ton += beule + form(umriss, WEISS, 6) + form(umriss, R, 0).replace(/stroke="[^"]*"/, 'stroke="none"');
    for (const i of [1, 2, 3, 4, 5]) { const [a, y] = [t[0][i], -t[1] * i / 6 - 6], ph = ((f * 0.21 * still + i * 0.37) % 1), x0 = mische(-a * 0.8, a * 0.5, ph); ton += strich(`M${r1(x0)},${r1(y)}H${r1(Math.min(a * 0.86, x0 + a * 0.5))}`, 3.5); }
    s += gedreht(X, B, 0, ton, 1, plop) + kiste(X - 250, B, 500, 26, INK, 5) + kiste(X - 44, B + 24, 88, 32, INK, 5);
    { const ph = (f * 46 * still) % 160; let d = ""; for (let x = X - 250 + ph; x < X + 240; x += 160) d += `M${r1(x)},${B + 13}h46`; s += strich(d.replace(/h46/g, "h30"), 5, WEISS); }
    if (f >= POP && f < POP + 9) s += schlag(f - POP, X + 226, B - 160, 40, 8, -1.3, 1.3, 46, 6);
    /* Hände: Daumen innen am Rand, Finger außen; beim Henkel fahren sie zurück */
    const los = f < POP ? 0.75 * (1 - sanft(lin(f, 4, 12))) : 1 + feder(f - POP, 0.12, 0.6, 8) - Math.pow(1 - lin(f, POP, 5), 2), rand = t[0][6] - 26, ry = B - t[1] + 26, zit = 4 * Math.sin(f * 0.7) * still;
    s += bei(X + rand + zit + 250 * los, ry + 90 * los, S.r) + bei(X - rand + zit - 160 * los, ry + 110 * los, S.l);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1159 Löffel für den Automaten -------------------------------------- */
const p115automat = (() => {
  const B = 980, FX = 700, G = 5, AX = 1240, SITZ = 850, MUND = [1108, 641], T1 = 20, NAH = 96, WEG_ = 118, REIN = 152, SCHNAPP = 160, RUCK = 172, FAELLT = 200;
  const loeffel = (voll, farbe = GRUEN) => (voll ? kiste(96, -44, 24, 24, WEISS, 4) + kiste(118, -40, 22, 22, INK, 3) + kiste(108, -62, 22, 22, WEISS, 4) : "") + form("M-60,-6L78,-6Q88,-24 116,-24Q152,-24 152,0Q152,24 116,24Q88,24 78,6L-60,6Z", farbe, 5) + strich("M92,-4Q104,8 128,4", 3);
  /* Bahn des Löffels: zwei weite Bögen, ein Anflug mit Abweisung, dann der letzte Anflug */
  const bogen = f => {
    const p = [[0, [806, 722]], [T1, [806, 722]], [T1 + 12, [848, 606]], [T1 + 24, [872, 676]], [T1 + 35, [838, 776]], [T1 + 45, [800, 716]], [T1 + 56, [846, 602]], [T1 + 66, [866, 690]], [NAH + 6, [892, 652]], [WEG_, [880, 646]], [WEG_ + 12, [842, 604]], [WEG_ + 22, [830, 730]], [REIN, [948, 652]], [SCHNAPP + 30, [948, 652]]];
    return lauf(f, p);
  };
  return film("p115a", 262, function (f, R) {
const [cx, cy, k] = lauf(f, [[0, [960, 650, 1.2]], [T1, [960, 650, 1.22]], [T1 + 26, [930, 650, 1.5]], [T1 + 62, [940, 650, 1.52]], [NAH + 4, [1060, 640, 1.8]], [WEG_ + 18, [1010, 640, 1.6]], [SCHNAPP, [1080, 640, 1.85]], [RUCK + 4, [1080, 660, 1.7]], [FAELLT + 12, [1010, 670, 1.42]], [250, [1012, 670, 1.44]]]); sicht(k);
    let s = steg(180, 1660, B - 50, B + 44, 60, 28);
    const auf = f < NAH - 12 ? 0 : f < NAH + 10 ? 0 : f < REIN - 16 ? 0 : f < SCHNAPP ? sanft(lin(f, REIN - 16, 12)) : f < 232 ? 0 : 0.9 * sanft(lin(f, 234, 9)), kaut = f > SCHNAPP + 6 && f < 222 ? Math.abs(Math.sin((f - SCHNAPP) * 0.42)) : 0, ruettel = f > SCHNAPP + 6 && f < 222 ? 1.4 * Math.sin((f - SCHNAPP) * 0.84) : 0;
    const l = bogen(f), l2 = bogen(f - 1), rich = Math.atan2(l[1] - l2[1], l[0] - l2[0]) * 180 / Math.PI, tempo = Math.hypot(l[0] - l2[0], l[1] - l2[1]), neig = (f > T1 && f < REIN - 10) ? klemm((l[1] - l2[1]) * 3.2, -34, 34) * Math.min(1, tempo / 5) : 0;
    /* Hochstuhl */
    s += strich(`M${AX - 120},${SITZ}L${AX - 190},${B}M${AX + 120},${SITZ}L${AX + 190},${B}M${AX - 152},${B - 62}H${AX + 152}`, 24) + strich(`M${AX - 120},${SITZ}L${AX - 190},${B}M${AX + 120},${SITZ}L${AX + 190},${B}M${AX - 152},${B - 62}H${AX + 152}`, 13, WEISS) + kiste(AX - 176, SITZ, 352, 30, INK, 5);
    /* Automat: Kasten mit Gesicht, Schlitz als Mund, Lätzchen, Scheibe im Bauch */
    const blick = [klemm((l[0] + 110 - AX) / 340, -1, 0.3), klemm((l[1] - 600) / 120, -0.6, 1)], trotz = f > NAH - 14 && f < WEG_ + 2;
    let a = strich("M96,-420V-468M96,-468L70,-500M96,-468L124,-500", 6) + ring(70, -504, 9, INK, 0) + ring(124, -504, 9, INK, 0) + kiste(-150, -420, 300, 420, WEISS, 6) + kiste(-150, -420, 300, 44, INK, 5) + [0, 1, 2].map(i => ring(-116 + i * 36, -398, 9, WEISS, 0)).join("") + kiste(150, -330, 26, 120, INK, 5) + ring(163, -180, 18, WEISS, 5);
    const satt = f > 222, mi = GESICHT.mimik(trotz ? "grimmig" : f >= SCHNAPP && f < 222 ? "selig" : satt ? "froh" : "ruhig", { bx: satt ? -1 : blick[0], by: satt ? 0.1 : blick[1], mb: 0, ...(auf > 0.1 && !satt ? { auf: 1.1 } : {}) });
    a += GESICHT.miene(-14, -308, 1.5, { ...mi, mb: 0 }, {});
    const mh = 10 + 74 * auf + 12 * kaut, mx = -150, mw = 190; a += trotz ? strich("M-138,-218Q-90,-238 -20,-218", 9) : `<path d="M${mx + 14},${-232 - mh * 0.35}H${mx + mw}V${-232 + mh * 0.65}H${mx + 14}Z" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + (auf > 0.3 ? kiste(mx + 24, -232 + mh * 0.65 - 18, mw - 40, 12, WEISS, 0) : "");
    /* Bauch: Löffel hinter Glas */
    a += kiste(-116, -152, 232, 128, INK, 5) + `<clipPath id="p115ab"><rect x="-108" y="-144" width="216" height="112"/></clipPath><g clip-path="url(#p115ab)">` + ohne(-110, -146, 220, 116, PAPIER);
    [[-60, -40, 8], [20, -44, 170], [70, -46, 30], [-20, -62, -12], [40, -72, 196], [-70, -74, 24], [10, -84, 4]].forEach(([x, y, w]) => { a += gedreht(x, y, w, bei(-46, 0, loeffel(false, WEISS)), 0.62); });
    if (f >= FAELLT) { const u = fall(f, FAELLT, 11); a += gedreht(0, mische(-220, -98, u), mische(70, -9, Math.min(u, 1)) + feder(f - FAELLT - 11, 9, 0.7, 6), bei(-46, 0, loeffel(false)), 0.62); }
    a += "</g>" + kiste(-108, -144, 216, 112, "none", 4) + strich("M60,-136L20,-40M86,-136L46,-40", 3);
    s += gedreht(AX, SITZ, ruettel * 0.5, a, 0.9);
    /* Tischbrett am Stuhl */
    s += kiste(AX - 236, SITZ - 24, 110, 22, INK, 5);
    /* Flugspur */
    if (f > T1 + 4 && f < SCHNAPP) { let d = ""; const n = 26; for (let i = 2; i < n; i += 2) { const g = f - i, h = g - 1; if (h < T1) break; const p = bogen(g), q = bogen(h); if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 2) continue; d += `M${ecken([[p[0] + 150, p[1]]])}L${ecken([[q[0] + 150, q[1]]])}`; } s += strich(d, 4); }
    /* Figur: ganz bei der Sache */
    const weg2 = f >= SCHNAPP, P = { wer: "dutt", x: FX + (f > NAH - 20 ? 0 : 0), y: B, g: G, blick: 90, saat: 7 };
    const ran = sanft(lin(f, NAH - 14, 12)) * (1 - sanft(lin(f, WEG_, 10))) + sanft(lin(f, REIN - 14, 14)) * (1 - sanft(lin(f, RUCK, 12)));
    Object.assign(P, miene(f, [[0, "ruhig", { mund: "laecheln", seh: [0.6, 0] }], [T1 + 6, "ruft", { brauen: "hoch", mund: "o" }], [NAH, "ruhig", { mund: "laecheln", brauen: "hoch" }], [NAH + 12, "ernst", { mund: "schief" }], [WEG_ + 6, "ruft", { brauen: "hoch", mund: "o" }], [SCHNAPP, "froh", { augen: "punkt" }], [RUCK + 4, "staunt", { seh: [0.4, 0.4] }], [RUCK + 26, "ratlos", { seh: [0.3, 0.7] }], [230, "ratlos", { seh: [0.9, -0.3] }], [246, "ernst", { mund: "gepresst", brauen: "hoch", seh: [0.8, 0] }]]));
    P.lehne = 19 * ran; P.huefte = [6 * ran, 2 * ran];
    const leer = [mische(948, 842, sanft(lin(f, RUCK, 14))), mische(652, 720, sanft(lin(f, RUCK, 14)))];
    P.arme = [{ zu: f < RUCK ? l : leer, hand: f < RUCK ? "faust" : "offen", haelt: f < RUCK, lage: "vorn" }, {}];
    if (f < SCHNAPP) s += mit(P, h => gedreht(h[0][0], h[0][1], neig, bei(52, 0, loeffel(true)))).svg;
    else s += stelle(P).svg;
    if (f >= SCHNAPP && f < SCHNAPP + 8) s += schlag(f - SCHNAPP, MUND[0] - 18, MUND[1], 60, 7, 2.1, 4.2, 40, 6);
    return kamera(cx, cy, k, s);
  });
})();

Object.assign(EFFEKTE, { p115perlen, p115tisch, p115loeffel, p115strasse, p115treppe, p115podest, p115regal, p115ringwurf, p115tasse, p115automat });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p115tisch", [
  ["locken-kurz", "reicht0", 53, 64],
  ["locken-kurz", "hand0", 71, 75],
  ["locken-kurz", "reicht0", 87, 98],
  ["locken-kurz", "reicht0", 117, 128],
  ["locken-kurz", "hand0", 135, 139],
]);
ruhig("p115loeffel", [
  ["kochmuetze", "hand1", 5, 8],
  ["kochmuetze", "reicht1", 15, 46],
  ["igel", "reicht0", 27, 40],
  ["igel", "hand0", 44, 50],
  ["beanie", "reicht0", 59, 83],
  ["igel", "hand0", 91, 99],
  ["kochmuetze", "reicht1", 115, 261],
  ["igel", "hand1", 118, 121],
  ["beanie", "hand0", 139, 148],
  ["beanie", "reicht0", 144, 261],
]);
ruhig("p115treppe", [
  ["pferdeschwanz", "hand0", 46, 50],
  ["pferdeschwanz", "hand1", 46, 50],
  ["pferdeschwanz", "hand0", 110, 114],
  ["pferdeschwanz", "hand1", 110, 114],
]);
ruhig("p115podest", [
  ["bommelmuetze", "reicht0", 156, 158],
  ["bommelmuetze", "hand1", 159, 162],
  ["bommelmuetze", "hand0", 161, 165],
]);
