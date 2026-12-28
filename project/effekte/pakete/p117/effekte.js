/* Metaphern, Paket 117: Saftpresse, Würfel, Allee und Reißverschluss (1170 bis 1179). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- Raumkamera ---- aus Paket 64: auge, Welt (BSP), Person und Gang im Raum */
const RAUM = (() => {
const RAD = Math.PI / 180, plus = (a, b, t = 1) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t], mal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], eins = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, t) => a.map((v, i) => mische(v, b[i], t)), klemm = (v, a, b) => Math.min(Math.max(v, a), b), weich = t => { t = klemm(t, 0, 1); return t * t * (3 - 2 * t); };
const stift = (w, farbe = INK) => ` stroke="${farbe}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
const zahl = v => r1(klemm(v, -9e4, 9e4)), pfad = l => { let d = ""; for (let i = 0; i < l.length; i++) d += (i ? "L" : "M") + zahl(l[i][0]) + "," + zahl(l[i][1]); return d; };

/* ---- Kamera ---- F Brennweite in Bildpunkten, mass: Bildpunkte je Einheit, bei denen ein Umriss 5 dick ist */
function auge({ ort, dreh = 0, neig = 0, roll = 0, ziel, oben = [0, 1, 0] }, { F = 1300, mass = 4, nah = 6, mx = 960, my = 540 } = {}) {
  const sy = Math.sin(dreh * RAD), cy = Math.cos(dreh * RAD), sp = Math.sin(neig * RAD), cp = Math.cos(neig * RAD), cr = Math.cos(roll * RAD), sr = Math.sin(roll * RAD);
  const t = ziel ? eins(plus(ziel, ort, -1)) : [sy * cp, sp, cy * cp], r0 = ziel ? eins(kreuz(oben, t)) : [cy, 0, -sy], u0 = ziel ? kreuz(t, r0) : [-sy * sp, cp, -cy * sp], r = [0, 1, 2].map(i => r0[i] * cr + u0[i] * sr), u = [0, 1, 2].map(i => u0[i] * cr - r0[i] * sr);
  const v = p => { const d = [p[0] - ort[0], p[1] - ort[1], p[2] - ort[2]]; return [mal(d, r), mal(d, u), mal(d, t)]; }, q = e => { const m = F / e[2]; return [mx + e[0] * m, my - e[1] * m, m]; };
  return { ort, t, r, u, F, nah, v, q, p: p => q(v(p)), tief: p => v(p)[2], w: (m, w = 5) => w * klemm((m / mass) ** .4, .3, 1.5),
    linie(l, w = 5, farbe = INK) { let d = "", m = 0, an = false; const a = l.map(v); for (let i = 1; i < a.length; i++) { let A = a[i - 1], C = a[i], weg = false, neuA = false, neuC = false;
      for (const [x, y, z, e] of [[0, 0, 1, nah], [1, 0, 4, 0], [-1, 0, 4, 0], [0, 1, 4, 0], [0, -1, 4, 0]]) { const g = A[0] * x + A[1] * y + A[2] * z - e, h = C[0] * x + C[1] * y + C[2] * z - e; if (g <= 0 && h <= 0) { weg = true; break; } if (g <= 0) { A = mix(A, C, g / (g - h)); neuA = true; } else if (h <= 0) { C = mix(A, C, g / (g - h)); neuC = true; } }
      if (weg) { an = false; continue; } const P = this.q(A), Q = this.q(C); m = Math.max(m, Math.min(P[2], 40), Math.min(Q[2], 40)); d += (an && !neuA ? "" : `M${zahl(P[0])},${zahl(P[1])}`) + `L${zahl(Q[0])},${zahl(Q[1])}`; an = !neuC; } return d ? `<path d="${d}" fill="none"${stift(this.w(m, w), farbe)}/>` : ""; } };
}
const blicke = (ort, ziel, mehr = {}) => { const d = plus(ziel, ort, -1); return { ort, dreh: Math.atan2(d[0], d[2]) / RAD, neig: Math.atan2(d[1], Math.hypot(d[0], d[2])) / RAD, ...mehr }; };
/* weiche Bahn durch Stützstellen [Bild, Wert]; Werte sind Zahlen oder Listen. Ohne Halt an den Stützstellen, in Ruhe an den Enden (ausser offen) */
function bahn(f, l, offen = false) {
  const n = l.length - 1, lis = Array.isArray(l[0][1]), W = i => lis ? l[i][1] : [l[i][1]], aus = v => lis ? v : v[0]; if (f <= l[0][0]) return l[0][1]; if (f >= l[n][0]) return l[n][1];
  let i = 0; while (f > l[i + 1][0]) i++; const h = l[i + 1][0] - l[i][0], u = (f - l[i][0]) / h;
  const st = (j, k) => { if (!j || j === n) return offen ? (j ? (W(n)[k] - W(n - 1)[k]) / (l[n][0] - l[n - 1][0]) : (W(1)[k] - W(0)[k]) / (l[1][0] - l[0][0])) : 0; const p = (W(j)[k] - W(j - 1)[k]) / (l[j][0] - l[j - 1][0]), q = (W(j + 1)[k] - W(j)[k]) / (l[j + 1][0] - l[j][0]); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
  const h1 = 2 * u ** 3 - 3 * u * u + 1, h2 = u ** 3 - 2 * u * u + u, h3 = -2 * u ** 3 + 3 * u * u, h4 = u ** 3 - u * u;
  return aus(W(i).map((v, k) => h1 * v + h2 * h * st(i, k) + h3 * W(i + 1)[k] + h4 * h * st(i + 1, k)));
}

/* ---- Welt ---- */
const EPS = .02;
/* ein Vieleck an der Ebene (n, d) teilen: [vorn, hinten]; k Kanten: true gezeichnet, false nicht, [n, d] nur als Umriss gegen die Nachbarfläche */
function teile(p, k, n, d) {
  const a = p.map(q => mal(q, n) - d), V = [], KV = [], H = [], KH = [];
  p.forEach((q, i) => { const j = (i + 1) % p.length, A = a[i], C = a[j], e = k[i], vor = A > EPS, hin = A < -EPS, vor2 = C > EPS, hin2 = C < -EPS;
    if (!hin) { V.push(q); KV.push(hin2 && !vor ? false : e); } if (!vor) { H.push(q); KH.push(vor2 && !hin ? false : e); }
    if (vor && hin2 || hin && vor2) { const s = mix(q, p[j], A / (A - C)); V.push(s); KV.push(vor ? false : e); H.push(s); KH.push(hin ? false : e); } });
  return [V.length > 2 ? [V, KV] : null, H.length > 2 ? [H, KH] : null];
}
const teileLinie = (l, n, d) => { const V = [], H = []; for (let i = 1; i < l.length; i++) { const A = l[i - 1], C = l[i], a = mal(A, n) - d, c = mal(C, n) - d; if (a >= -EPS && c >= -EPS) V.push([A, C]); else if (a <= EPS && c <= EPS) H.push([A, C]); else { const s = mix(A, C, a / (a - c)); (a > 0 ? V : H).push([A, s]); (a > 0 ? H : V).push([s, C]); } } return [V, H]; };
class Welt {
  constructor() { this.l = []; this.punkte = []; this.T = p => p; this.baum = undefined; }
  /* alles, was tun() anlegt, wird verschoben, um die Hochachse gedreht (dreh wie bei der Kamera) und vergrößert; oder T: eigene Abbildung */
  bei({ ort = [0, 0, 0], dreh = 0, mass = 1, T }, tun) { const alt = this.T, c = Math.cos(dreh * RAD) * mass, s = Math.sin(dreh * RAD) * mass, neuT = T || (p => [ort[0] + p[0] * c + p[2] * s, ort[1] + p[1] * mass, ort[2] - p[0] * s + p[2] * c]); this.T = p => alt(neuT(p)); tun(this); this.T = alt; return this; }
  /* p Ecken; innen: Punkt hinter der Fläche (dann nur von vorn zu sehen), sonst beidseitig; deko: [{ p, zu, fuell, w }] auf der Fläche */
  flaeche(p, { fuell = WEISS, w = 5, kanten, innen, deko = [], rueck, rang } = {}) {
    if (rang === undefined) { const q = p[0], a = kreuz(plus(p[1], q, -1), plus(p[2], q, -1)); rang = Math.abs(a[1]) > .8 * Math.hypot(...a) ? 1 : 0; }   /* liegende Flächen teilen den Raum zuletzt, sonst schneiden sie Personen durch */
    p = p.map(this.T); let n = [0, 0, 0]; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; n = plus(n, [(a[1] - b[1]) * (a[2] + b[2]), (a[2] - b[2]) * (a[0] + b[0]), (a[0] - b[0]) * (a[1] + b[1])]); } n = eins(n); let d = mal(n, p[0]);
    if (innen && mal(n, this.T(innen)) > d) { n = n.map(v => -v); d = -d; }
    this.l.push({ p, n, d, k: kanten || p.map(() => true), fuell, w, beid: !innen, rueck, rang, deko: deko.map(e => ({ zu: false, w: 3, ...e, p: e.p.map(this.T) })) }); this.baum = undefined; return this;
  }
  /* Quader; seiten: v vorn (kleines z), h hinten, l, r, o oben, u unten. fuell und deko je Seite; deko in Maßen der Seite, u nach rechts und v nach oben, von außen gesehen */
  quader(X, Y, Z, { fuell = WEISS, seite = {}, deko = {}, ohne = "u", w = 5, rang } = {}) {
    const m = [(X[0] + X[1]) / 2, (Y[0] + Y[1]) / 2, (Z[0] + Z[1]) / 2], b = X[1] - X[0], h = Y[1] - Y[0], t = Z[1] - Z[0];
    const S = { v: [b, h, (u, v) => [X[0] + u, Y[0] + v, Z[0]]], h: [b, h, (u, v) => [X[1] - u, Y[0] + v, Z[1]]], r: [t, h, (u, v) => [X[1], Y[0] + v, Z[0] + u]], l: [t, h, (u, v) => [X[0], Y[0] + v, Z[1] - u]], o: [b, t, (u, v) => [X[0] + u, Y[1], Z[0] + v]], u: [b, t, (u, v) => [X[0] + u, Y[0], Z[1] - v]] };
    for (const s in S) if (!ohne.includes(s)) { const [B, C, q] = S[s]; this.flaeche([q(0, 0), q(B, 0), q(B, C), q(0, C)], { fuell: seite[s] || fuell, innen: m, w, rang, deko: (deko[s] || []).map(e => ({ ...e, p: e.p.map(a => q(a[0], a[1])) })) }); }
    return this;
  }
  /* Prisma über einem Vieleck in der Bodenebene [x, z], von y0 bis y1; rund: Kanten der Seiten nur als Umriss */
  saeule(g, y0, y1, { fuell = WEISS, deckel = fuell, boden = false, rund = false, w = 5, dekoO = [], oben = g, rang } = {}) {
    const n = g.length, mx = g.reduce((a, q) => a + q[0], 0) / n, mz = g.reduce((a, q) => a + q[1], 0) / n, m = [mx, (y0 + y1) / 2, mz], a = this.l.length;
    for (let i = 0; i < n; i++) { const p = g[i], q = g[(i + 1) % n], P = oben[i], Q = oben[(i + 1) % n]; this.flaeche([[p[0], y0, p[1]], [q[0], y0, q[1]], [Q[0], y1, Q[1]], [P[0], y1, P[1]]], { fuell, innen: m, w, rang }); }
    if (rund) for (let i = 0; i < n; i++) { const e = this.l[a + i], v = this.l[a + (i + n - 1) % n], z = this.l[a + (i + 1) % n]; e.k = [true, [z.n, z.d], true, [v.n, v.d]]; }
    this.flaeche(oben.map(q => [q[0], y1, q[1]]), { fuell: deckel, innen: m, w, rang, deko: dekoO }); if (boden) this.flaeche(g.map(q => [q[0], y0, q[1]]), { fuell, innen: m, w, rang }); return this;
  }
  walze(x, z, r, y0, y1, o = {}) { const n = o.n || 14, kr = R => Array.from({ length: n }, (_, i) => [x + R * Math.cos(i * PI2 / n), z + R * Math.sin(i * PI2 / n)]); return this.saeule(kr(r), y0, y1, { rund: true, ...o, oben: kr(o.r2 ?? r) }); }
  /* unsichtbare Fläche durch drei Punkte: teilt den Raum zuerst, damit sich zwei Gruppen nicht gegenseitig zerschneiden */
  trenne(a, b, c) { return this.flaeche([a, b, c], { w: 0, fuell: "none", rang: -1 }); }
  linie(p, w = 5, farbe = INK) { p = p.map(this.T); const m = mix(p[0], p[p.length - 1], .5); this.punkte.push([m, K => K.linie(p, w, farbe)]); return this; }
  /* Sonderform: male(K) gibt SVG; ort bestimmt, was davor und dahinter liegt */
  ding(ort, male) { this.punkte.push([this.T(ort), male]); return this; }
  person(ort, q) { const T = this.T, o = T(ort); this.punkte.push([plus(o, q.hoch || [0, 1, 0], 12), K => mensch(K, o, { ...q, T })]); return this; }
  bauen() { this.baum = knoten(this.l); return this; }
  malen(K, mehr = []) {
    if (this.baum === undefined) this.bauen(); const aus = [], c = K.ort, seite = (n, d) => n[0] * c[0] + n[1] * c[1] + n[2] * c[2] - d;
    const eine = e => { const s = seite(e.n, e.d); if (s <= 0 && !e.beid) return; aus.push(zeichneFlaeche(K, e, s > 0, seite)); };
    const lauf = (k, pk) => { if (!k) { if (pk.length) for (const [, q] of pk.map(q => [K.tief(q[0]), q]).sort((a, b) => b[0] - a[0])) if (K.tief(q[0]) > K.nah * .5 || q[2]) aus.push(q[1](K)); return; } const s = seite(k.n, k.d) > 0, A = [], B = []; for (const q of pk) (mal(q[0], k.n) - k.d > 0 ? A : B).push(q); lauf(s ? k.h : k.v, s ? B : A); k.l.forEach(eine); lauf(s ? k.v : k.h, s ? A : B); };
    lauf(this.baum, [...this.punkte, ...mehr]); return aus.join("");
  }
}
function knoten(l) {
  if (!l.length) return null; let wert = 1e9, e = l[0]; const rang = Math.min(...l.map(q => q.rang)), wahl = l.filter(q => q.rang === rang), st = Math.max(1, Math.floor(wahl.length / 9));
  for (let i = 0; i < wahl.length; i += st) { const e1 = wahl[i]; let v = 0, h = 0, t = 0; for (const q of l) { let a = false, b = false; for (const p of q.p) { const s = mal(p, e1.n) - e1.d; if (s > EPS) a = true; else if (s < -EPS) b = true; } if (a && b) t++; else if (a) v++; else if (b) h++; } const g = t * 6 + Math.abs(v - h); if (g < wert) { wert = g; e = e1; } }
  const eben = [], V = [], H = [];
  for (const q of l) { let a = false, b = false; for (const p of q.p) { const s = mal(p, e.n) - e.d; if (s > EPS) a = true; else if (s < -EPS) b = true; } if (q === e || !a && !b) eben.push(q); else if (!b) V.push(q); else if (!a) H.push(q); else { const [x, y] = teile(q.p, q.k, e.n, e.d), dv = [], dh = []; for (const z of q.deko) { if (z.zu) { const [m, o] = teile(z.p, z.k || z.p.map(() => true), e.n, e.d); if (m) dv.push({ ...z, p: m[0], k: m[1] }); if (o) dh.push({ ...z, p: o[0], k: o[1] }); } else { const [m, o] = teileLinie(z.p, e.n, e.d); m.forEach(s => dv.push({ ...z, p: s })); o.forEach(s => dh.push({ ...z, p: s })); } } if (x) V.push({ ...q, p: x[0], k: x[1], deko: dv }); if (y) H.push({ ...q, p: y[0], k: y[1], deko: dh }); } }
  return { n: e.n, d: e.d, l: eben, v: knoten(V), h: knoten(H) };
}
/* Fläche malen: an der Bildebene beschneiden, Füllung, dann nur die Kanten, die zu sehen sind */
function zeichneFlaeche(K, e, vorn, seite) {
  const zug = (p, k, zu, fuell, w) => {
    /* an der Bildebene und weit außerhalb des Bilds beschneiden */
    let a = p.map((q, i) => [K.v(q), k ? k[i] : true]); let m = 0;
    for (const [x, y, z, d] of [[0, 0, 1, K.nah], [1, 0, 4, 0], [-1, 0, 4, 0], [0, 1, 4, 0], [0, -1, 4, 0]]) { const g = a.map(([q]) => q[0] * x + q[1] * y + q[2] * z - d); if (g.every(e => e > 0)) continue; const n = [];
      a.forEach(([q, kk], i) => { const j = (i + 1) % a.length; if (g[i] > 0) n.push([q, kk]); if (g[i] > 0 !== g[j] > 0) n.push([mix(q, a[j][0], g[i] / (g[i] - g[j])), g[i] > 0 ? false : kk]); }); a = n; if (a.length < 3) return ""; }
    const P = a.map(([q, kk]) => [K.q(q), kk]);
    if (P.length < 3) return ""; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [q] of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); m += Math.min(q[2], 30) / P.length; }
    if (x1 < -30 || x0 > W + 30 || y1 < -30 || y0 > H + 30 || (x1 - x0 < 1.2 && y1 - y0 < 1.2)) return "";
    /* Schnittkanten zwischen zwei Teilen einer Fläche werden in der Farbe der Fläche geschlossen */
    const b = w ? K.w(m, w) : 0, alle = b && P.every(q => q[1] === true), d = pfad(P.map(q => q[0])) + "Z"; if (alle) return `<path d="${d}" fill="${fuell}"${stift(b)}/>`;
    let naht = "", s = "", g = ""; P.forEach(([q, kk], i) => { const l = pfad([q, P[(i + 1) % P.length][0]]); if (kk === false) naht += l; else if (b) { if (Array.isArray(kk) && !(seite(kk[0], kk[1]) <= 0)) { naht += l; return; } if (typeof kk === "number") { if (kk > .02) g += `<path d="${l}" fill="none"${stift(b * kk)}/>`; else naht += l; } else s += l; } });
    return (fuell === "none" ? "" : `<path d="${d}" fill="${fuell}"/>` + (naht ? `<path d="${naht}" fill="none" stroke="${fuell}" stroke-width="1.6"/>` : "")) + g + (s ? `<path d="${s}" fill="none"${stift(b)}/>` : "");
  };
  let g = zug(e.p, e.k, true, !vorn && e.rueck || e.fuell, e.w); if (!g && e.fuell !== "none" || !vorn && e.rueck) return g;
  for (const z of e.deko) g += z.zu ? zug(z.p, z.k, true, z.fuell || "none", z.w) : K.linie(z.p, z.w, z.farbe || INK);
  return g;
}
/* zwei Raster als Grau: hell und dunkel; R(id) heller Ton, D(id) dunkler */
const grund = (id, mehr = "") => `<defs>${RASTER(id)}<pattern id="${id}d" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><circle cx="1.5" cy="1.5" r="1.7"/><circle cx="4.5" cy="4.5" r="1.7"/></pattern>${mehr}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`;

/* ---- Personen im Raum ----
   ort der Füße; blick in der Welt: 0 schaut zu kleinem z, 90 nach +x, 180 in die Tiefe. hoch: Richtung nach oben (Würfel).
   Punkte mit drei Werten in arme.zu, beine.fuss, sitz sind Orte der Welt. Von schräg oben wird die Figur kürzer. */
function mensch(K, ort, q) {
  if (K.tief(ort) < 30) return ""; const up = q.hoch || [0, 1, 0], T = q.T || (p => p), [x, y, g] = K.p(ort).map((e, i) => i === 2 ? e * (q.mass || 1) : e), [X, Y] = K.p(plus(ort, up, 40 * (q.mass || 1))), L = Math.hypot(X - x, Y - y), kurz = klemm(L / (40 * g), .35, 1.08), w = Math.atan2(X - x, y - Y);
  if (x < -90 * g || x > W + 90 * g || y < -40 * g || y - 110 * g > H + 40 * g) return "";
  const c = Math.cos(-w), s = Math.sin(-w), um = p => { const e = p.length > 2 ? K.p(T(p)) : p, dx = e[0] - x, dy = e[1] - y; return [x + dx * c - dy * s, y + (dx * s + dy * c) / kurz]; };
  let zu = plus(K.ort, ort, -1); zu = eins(plus(zu, up, -mal(zu, up))); const re = kreuz(zu, up), b = (q.blick || 0) * RAD, vor = q.vor3 || [Math.sin(b), 0, -Math.cos(b)], th = Math.atan2(mal(vor, re), mal(vor, zu)) / RAD, seit = kreuz(up, vor);
  const glied = a => a && ({ ...a, ...(a.zu ? { zu: um(a.zu) } : {}), ...(a.fuss ? { fuss: um(a.fuss) } : {}), ...(a.von ? { von: glied(a.von), nach: glied(a.nach) } : {}) });
  const a = { ...q, x, y, g, blick: ((th + (q.wende || 0)) % 360 + 360) % 360, strich: K.w(g), arme: (q.arme || [{}, {}]).map(glied), ...(q.sitz ? { sitz: um(q.sitz) } : {}) }; delete a.T;
  a.beine = q.beine ? q.beine.map(glied) : [1, -1].map(v => ({ fuss: um0(plus(ort, seit, v * 7.5 * (q.mass || 1))) })); function um0(p) { const e = K.p(p), dx = e[0] - x, dy = e[1] - y; return [x + dx * c - dy * s, y + (dx * s + dy * c) / kurz]; }
  if (typeof q.ding === "function") a.ding = q.ding(MENSCH.stelle({ ...a, ding: "" }), g); if (typeof q.vorn === "function") a.vorn = q.vorn(MENSCH.stelle({ ...a, ding: "", vorn: "" }), g);
  const svg = MENSCH.zeichne(a); return Math.abs(w) < .004 && Math.abs(kurz - 1) < .01 ? svg : `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w / RAD)}) scale(1 ${Math.round(kurz * 1000) / 1000}) translate(${r1(-x)} ${r1(-y)})">${svg}</g>`;
}
/* Gehen im Raum: von, bis (gerade) oder pfad(s) → { ort, vor, hoch } mit lang; die Füße stehen in der Welt. Gibt Angaben für person() */
function geht(f, { von, bis, pfad, lang, ab = 0, takt = 13, lauf = false, schritt = lauf ? 30 : 19, hoch = [0, 1, 0] }) {
  if (!pfad) { const d = plus(bis, von, -1), v = eins(d); lang = Math.hypot(...d); pfad = s => ({ ort: plus(von, v, s), vor: v, hoch }); }
  const G = MENSCH.gang(f, { von: [0, 0], bis: [lang, 0], ab, g: 1, takt, lauf, schritt, blick: 90 }), hier = pfad(G.x + 7 * klemm((G.lehne || 0) / 13, 0, 1)), an = (r, a, s, h) => plus(plus(plus(r.ort, r.vor, a), kreuz(r.hoch, r.vor), s), r.hoch, h);
  const beine = G.beine.map((b, i) => ({ fuss: an(pfad(b.fuss[0]), 0, i ? -7 : 7, Math.max(0, -b.fuss[1] - (i ? 3 : 0))), winkel: b.winkel })), hy = (G.huefte || [0, 0])[1];
  const arme = G.arme.map((q, i) => { const [a, b] = q.winkel || [0, 0], v = 15.6 * Math.sin(a * RAD) + 17 * Math.sin((a + b) * RAD), h = 56.5 - 15.6 * Math.cos(a * RAD) - 17 * Math.cos((a + b) * RAD) - hy; return { zu: an(hier, v + 28 * Math.sin((G.lehne || 0) * RAD), i ? -17 : 17, h), hand: q.hand }; });
  return { ort: hier.ort, vor3: hier.vor, hoch: hier.hoch, beine, arme, huefte: G.huefte, lehne: G.lehne, s: G.x, da: f >= ab + G.dauer, ende: ab + G.dauer, an: (a, s, h) => an(hier, a, s, h) };
}
const setze = (g, svg) => { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } };
/* Film: male(f) gibt [Kamera, Welt, weitere Punkte, davor] oder fertiges SVG */
const film = (id, n, male, mehr = "") => ({ n, baue(svg) { svg.innerHTML = grund(id, mehr); this.g = svg.querySelector("rect ~ g"); this.S = {}; }, zeige(f) { setze(this.g, male.call(this, f, `url(#${id})`, `url(#${id}d)`, this.S)); } });
/* gemerkt: feste Welten nur einmal bauen */
const welt3 = tun => { const w = new Welt(); tun(w); return w; }, fest = (S, name, tun) => S[name] || (S[name] = welt3(tun).bauen());
/* Bewegliches: eigene kleine Welt als Punkt in einer grossen */
const teil = (ort, tun) => [ort, K => welt3(tun).malen(K)];
const lin = (p, w = 3) => ({ p, w }), feld = (x, y, b, h, fuell = "none", w = 3) => ({ p: [[x, y], [x + b, y], [x + b, y + h], [x, y + h]], zu: true, fuell, w });

return { auge, blicke, bahn, Welt, mensch, geht, setze, film, welt3, fest, teil, lin, feld, plus, eins, mix, RAD, zahl, pfad, stift };
})();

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

/* ---- 1170 Steine in der Saftpresse -------------------------------------- */
const p117presse = (() => {
  const T = 890, MX = 820, OBEN = 400, KY = 640, GX = 1196, WIRFT = [12, 26, 40], DRUCK = [70, 98, 126], FLIESST = 150, VOLL = 204, HALM = 222;
  const STEINE = [[-52, 0, 62], [40, -6, 72], [-4, -58, 66]];
  const stein = (r, i) => { const p = []; for (let j = 0; j < 7; j++) { const a = j * PI2 / 7 + i, q = r * (0.8 + 0.24 * ((j * 5 + i * 3) % 4) / 3); p.push([q * Math.cos(a), q * 0.82 * Math.sin(a)]); } return eck(p, i === 1 ? INK : WEISS, 6) + strich(`M${ecken([p[4]])}L${r1(-r * 0.1)},${r1(-r * 0.12)}L${ecken([p[0]])}M${r1(-r * 0.1)},${r1(-r * 0.12)}L${r1(r * 0.08)},${r1(r * 0.4)}`, 4, i === 1 ? WEISS : INK); };
  const orange = (x, y, r) => `<path d="M${x - r},${y}A${r},${r} 0 0 0 ${x + r},${y}Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.3}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + strich([-0.7, -0.35, 0, 0.35, 0.7].map(q => `M${x},${y}L${r1(x + r * q * 1.05)},${r1(y - r * 0.24 * (1 - Math.abs(q) * 0.6))}M${x},${y}L${r1(x + r * q * 1.05)},${r1(y + r * 0.24 * (1 - Math.abs(q) * 0.6))}`).join(""), 3);
  return film("p117p", 268, function (f, R, S) {
    if (!S.h) { const h = q => handZeichnen({ x: 0, y: 0, arm: 2600, strich: 6.5, haltung: "greift", ansicht: "seite", an: "daumen", ...q }); S.h = h({ dreh: -66, g: 0.62 }).ganz; S.g = GESICHT.mime(["froh"], [[10, 7, ["froh", { bx: 0.4, by: -1 }]], [WIRFT[0] + 12, 5, ["staunt", { by: -0.6 }]], [WIRFT[1] + 12, 6, ["angst", { bx: 0.2, by: -0.8 }]], [WIRFT[2] + 14, 6, ["skeptisch", { by: 0.2 }]], [DRUCK[0] - 8, 6, ["grimmig"]], [DRUCK[0], 5, ["kneift"]], [DRUCK[0] + 17, 5, ["muede", { mo: 0.4, mb: 14 }]], [DRUCK[1] - 2, 5, ["kneift"]], [DRUCK[1] + 17, 5, ["muede", { mo: 0.5, mb: 14 }]], [DRUCK[2] - 2, 5, ["kneift", { mb: 26 }]], [FLIESST + 2, 7, ["staunt", { bx: 1, by: 0.5 }]], [FLIESST + 24, 8, ["froh", { bx: 1, by: 0.6 }]], [HALM + 8, 7, ["selig"]], [HALM + 24, 7, ["froh", { bx: 0, by: 0 }]]], 2); }
    const [cx, cy, k] = lauf(f, [[0, [980, 560, 1.04]], [WIRFT[0], [980, 540, 1.04]], [WIRFT[2] + 14, [900, 470, 1.18]], [DRUCK[0], [840, 500, 1.4]], [DRUCK[2] + 10, [840, 520, 1.62]], [FLIESST, [1040, 690, 1.7]], [FLIESST + 14, [1170, 760, 2]], [VOLL - 4, [1170, 760, 2.05]], [HALM - 6, [1120, 690, 1.6]], [256, [1000, 600, 1.2]]]); sicht(k);
    let s = strich("M-200,250H470M1230,250H2200M-200,430H470M1230,430H2200M200,250V430M-60,430V610M1420,250V430M1680,430V610M330,430V610M1880,250V430M-200,610H470M1230,610H2200", 3);
    s += kiste(-300, T, 2600, 60, WEISS, 6) + kiste(-300, T + 60, 2600, 500, INK, 6);
    s += orange(300, T - 92, 92) + orange(470, T - 66, 66);
    /* Arbeitet: drei Anläufe, jeder drückt tiefer */
    const druck = DRUCK.map(t => Math.sin(Math.PI * lin(f, t, 20))), jetzt = Math.max(...druck), tief = 0.24 * sanft(lin(f, DRUCK[0], 8)) + 0.28 * sanft(lin(f, DRUCK[1], 8)) + 0.48 * sanft(lin(f, DRUCK[2], 14)), zit = jetzt * 5 * Math.sin(f * 2.7), auf = sanft(lin(f, WIRFT[2] + 14, 14)), arbeit = f > FLIESST - 4 && f < VOLL ? 2 * Math.sin(f * 2.2) : 0;
    const X = MX + zit + arbeit, b = 190 + 26 * jetzt;
    /* Säule mit Stempel hinter dem Trichter */
    const weg = 1 - auf, sy = OBEN - 190 - 130 * weg + 92 * tief + 34 * sanft(lin(f, DRUCK[2] + 4, 18)), st = [];
    st.push(kiste(MX - 262, 96, 34, T - 130, WEISS, 6) + kiste(MX - 262, 84, 300, 40, INK, 5));
    const spind = strich(`M${MX},120V${sy}`, 36) + strich(`M${MX},124V${sy}`, 24, WEISS) + strich(Array.from({ length: 14 }, (_, i) => 130 + i * 17 + (auf * 60 + tief * 70) % 17).filter(y => y < sy - 6).map(y => `M${MX - 12},${y}L${MX + 12},${y - 8}`).join(""), 4);
    /* Steine fallen hinein und werden kleiner gedrückt */
    let inn = ""; STEINE.forEach(([dx, dy, r], i) => { const n = f - WIRFT[i]; if (n < 0) return; const v = Math.min(n / 11, 1), y1 = OBEN - 78 + dy + 104 * tief + 190 * sanft(lin(f, DRUCK[2] + 4, 18)); inn += gedreht(MX + zit + dx * mische(1.3, 1, v), mische(-60, y1, v * v) - Math.abs(feder(n - 11, 16, 0.6, 5)), 90 * (1 - v) + i * 20, stein(r, i), 1 - 0.3 * tief, 1 - 0.45 * tief); });
    s += st.join("") + spind;
    const tr = eck([[X - 178, OBEN - 150], [X + 178, OBEN - 150], [X + 96, OBEN + 10], [X - 96, OBEN + 10]], WEISS, 6);
    s += kiste(X - 178, OBEN - 164, 356, 14, INK, 4) + `<clipPath id="p117pt"><path d="M-400,-700H2400V${OBEN - 150}H${r1(X + 178)}L${r1(X + 96)},${OBEN + 10}H${r1(X - 96)}L${r1(X - 178)},${OBEN - 150}H-400Z"/></clipPath>` + tr;
    s += `<g clip-path="url(#p117pt)">${inn}${auf > 0 ? kiste(MX - 128 + 33 * tief, sy, 256 - 66 * tief, 46, INK, 6) + kiste(MX - 26, sy - 24, 52, 26, WEISS, 5) : ""}</g>` + strich(`M${r1(X - 178)},${OBEN - 150}L${r1(X - 96)},${OBEN + 10}M${r1(X + 178)},${OBEN - 150}L${r1(X + 96)},${OBEN + 10}`, 6);
    /* Gehäuse mit Gesicht, beult sich unter Druck */
    const q = 34 * jetzt; s += kiste(MX - 150, T - 34, 80, 36, INK, 5) + kiste(MX + 70, T - 34, 80, 36, INK, 5);
    /* Auslauf */
    s += form(`M${X + b - 20},${T - 262}H${X + b + 120}Q${X + b + 212},${T - 262} ${X + b + 212},${T - 180}H${X + b + 128}Q${X + b + 128},${T - 204} ${X + b + 100},${T - 204}H${X + b - 20}Z`, WEISS, 6) + kiste(X + b + 116, T - 190, 108, 22, INK, 5);
    s += form(`M${X - 176},${OBEN + 10}H${X + 176}Q${X + b + q},${KY} ${X + 186},${T - 30}H${X - 186}Q${X - b - q},${KY} ${X - 176},${OBEN + 10}Z`, INK, 6) + form(`M${X - 138},${OBEN + 60}H${X + 138}Q${X + 146 + q},${KY - 60} ${X + 140},${KY + 74}H${X - 140}Q${X - 146 - q},${KY - 60} ${X - 138},${OBEN + 60}Z`, WEISS, 5);
    s += GESICHT.miene(X, KY - 64, 1.75, S.g(f), { mund: 40, w: 5.4 * Q }) + strich(`M${X - 90},${T - 124}H${X + 90}M${X - 90},${T - 98}H${X + 90}M${X - 90},${T - 72}H${X + 90}`, 8, WEISS);
    /* Schrauben springen ab, Staubwolken */
    DRUCK.forEach((t, i) => { const n = f - t - 9, li = i % 2 ? 1 : -1; if (n > 0 && n < 40) { const x = MX + li * (170 + n * 13), y = Math.min(OBEN + 40 + i * 90 - 14 * n + 1.1 * n * n, T - 12); s += gedreht(x, y, n * 31, kiste(-13, -13, 26, 14, WEISS, 5) + kiste(-6, 1, 12, 26, WEISS, 4)); } if (n > 2 && n < 26) for (const e of [-1, 1]) s += NATUR.wolke(MX + e * (214 + n * 6), OBEN + 10 - n * 4 + i * 20, (90 + n * 3) * (n > 18 ? (26 - n) / 8 : Math.min(1, n / 5)), { form: (i + (e > 0)) % 3 }); });
    if (jetzt > 0.5) s += strahlen(MX, KY - 40, 330, 372, 18, 6, f * 0.02);
    WIRFT.forEach((t, i) => { const n = f - t - 11; if (n >= 0 && n < 8) s += schlag(n, MX + STEINE[i][0], OBEN - 160, 120, 7, -2.7, -0.4, 40, 6); });
    /* Glas: erst ein Körnchen, dann feiner Kies */
    const u = lin(f, FLIESST + 14, VOLL - FLIESST - 14), h = 160 * u, gl = [GX - 72, T - 6, 144, 196], boden = T - 14, ob = boden - h, kegel = 30 * Math.min(1, u * 4) * (1 - 0.5 * sanft(lin(f, VOLL, 12)));
    s += kiste(gl[0], gl[1] - gl[3], gl[2], gl[3], WEISS, 6);
    if (u > 0) { let kies = `<clipPath id="p117pk"><path d="M${gl[0] + 5},${boden}V${r1(ob)}L${GX},${r1(ob - kegel)}L${gl[0] + gl[2] - 5},${r1(ob)}V${boden}Z"/></clipPath><g clip-path="url(#p117pk)">` + ohne(gl[0], T - 260, gl[2], 260, R); for (let i = 0; i < 230; i++) { const x = gl[0] + 8 + (i * 47.3) % 130, y = boden - 3 - ((i * 0.83) % 205); if (y < ob - kegel) continue; const r = 2.6 + (i % 4) * 0.9; kies += `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(r * 1.6)}" height="${r1(r * 1.3)}" fill="${i % 3 ? WEISS : INK}" stroke="${INK}" stroke-width="${r1(2 * Q)}" transform="rotate(${(i * 37) % 90} ${r1(x)} ${r1(y)})"/>`; } s += kies + "</g>" + strich(`M${gl[0] + 5},${r1(ob)}L${GX},${r1(ob - kegel)}L${gl[0] + gl[2] - 5},${r1(ob)}`, 4); }
    const auslauf = T - 168; if (f >= FLIESST) { const n = f - FLIESST, y = auslauf + 1.6 * n * n; if (n < 14) s += y < boden - 8 ? gedreht(GX, y, n * 20, kiste(-7, -6, 14, 12, INK, 3)) : gedreht(GX + 10, boden - 8 - Math.abs(feder(n - 9, 40, 0.8, 4)), 0, kiste(-7, -6, 14, 12, INK, 3)); }
    if (f > FLIESST + 12 && f < VOLL + 5) for (let i = 0; i < 34; i++) { const v = ((i / 34) + f * 0.13) % 1, y = auslauf + (ob - kegel - auslauf) * v, los = lin(f, VOLL, 5); if (v < los) continue; s += `<rect x="${r1(GX - 10 + (i * 7.7) % 20)}" y="${r1(y)}" width="${4 + i % 3}" height="${4 + i % 2}" fill="${INK}"/>`; }
    s += strich(`M${gl[0] + 18},${T - 176}V${T - 60}`, 5);
    /* Die Hand steckt einen Strohhalm hinein, er steht von selbst */
    const hv = sanft(lin(f, HALM - 15, 14)) * (1 - sanft(lin(f, HALM + 8, 12))), hal = f < HALM ? [420 * (1 - hv), -300 * (1 - hv)] : [0, 0], w = f >= HALM ? feder(f - HALM - 8, 5, 0.9, 5) : 0;
    if (f >= HALM - 15) { const halm = `<clipPath id="p117ph"><rect x="-200" y="-600" width="800" height="${f >= HALM - 4 ? 546 : 700}"/></clipPath><g clip-path="url(#p117ph)">` + strich("M0,0L22,-226L92,-262", 24) + strich("M0,0L22,-226L92,-262", 13, GRUEN) + strich("M12,-206L32,-212M12,-194L32,-200", 3) + "</g>"; s += gedreht(GX + 4 + hal[0], T - 110 + hal[1], 8 + w, halm); if (hv > 0) s += bei(GX + 60 + hal[0], T - 282 + hal[1], S.h); }
    if (f >= HALM && f < HALM + 9) s += schlag(f - HALM, GX + 6, ob - 20, 46, 7, -3, -0.1, 26, 5);
    s += strich(`M${gl[0]},${T - 202}V${T - 6}H${gl[0] + gl[2]}V${T - 202}`, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1171 Würfel im Würfel ---------------------------------------------- */
const p117wuerfel = (() => {
  const { auge, blicke, bahn: rb, mensch, feld, fest, teil, zahl, stift } = RAUM;
  /* Einheiten der Figur; T Tischhöhe. Drei Würfel, jeder eine Haube über dem nächsten */
  const T = 40, MIT = 2, A = [44, 25, 12], SCHUB = [10, 34], REIN = 36, RAUS = 64, HEB1 = 108, HEB2 = 160, POP = 226, M = 1.25, FZ = 60;
  const weiss = p => ({ p, w: 3.4, farbe: WEISS });
  /* Haube mit Kante a, Mitte (x, z), Unterkante y */
  const haube = (w, a, x, y, z, auf = [0, 0]) => {
    const e = a * 0.07, rand = weiss([[e, e], [a - e, e], [a - e, a - e], [e, a - e], [e, e]]), k = a / 44, luke = o => [weiss([[a / 2 - 11 * k, 0.6], [a / 2 - 11 * k, 23 * k], [a / 2 + 11 * k, 23 * k], [a / 2 + 11 * k, 0.6]]), ...(o ? [] : [weiss([[a / 2 - 11 * k, 8 * k], [a / 2 + 11 * k, 8 * k]]), weiss([[a / 2 - 11 * k, 15.5 * k], [a / 2 + 11 * k, 15.5 * k]])])];
    w.quader([x - a / 2, x + a / 2], [y, y + a], [z - a / 2, z + a / 2], { fuell: INK, w: 4, deko: { v: [rand], h: [rand], o: [rand], l: luke(auf[0]), r: luke(auf[1]) } });
    w.walze(x, z, 3.4 * k, y + a, y + a + 5 * k, { fuell: WEISS, w: 4, n: 10 });
  };
  const tisch = w => { w.quader([-104, 104], [T - 6, T], [-34, 38], { w: 5 }); for (const x of [-96, 88]) w.quader([x, x + 8], [-60, T - 6], [-28, -20], { w: 4.5 }); };
  /* Obst: steht bei (x, y, z), w dreht; Blatt grün */
  const apfel = (K, o, w, s = 1) => { const [x, y, m] = K.p(o), k = m * s; return `<g transform="translate(${zahl(x)} ${zahl(y)}) rotate(${r1(w)}) scale(${r1(k * 100) / 100})"><path d="M0,-6.6C3,-9 9,-8 9,-1.4C9,5 4.6,8 0,6.8C-4.6,8 -9,5 -9,-1.4C-9,-8 -3,-9 0,-6.6Z" fill="${WEISS}"${stift(K.w(m) / k)}/><path d="M0,-6.4Q0.2,-9.6 1.6,-11.4" fill="none"${stift(K.w(m) / k)}/><path d="M1.2,-10Q5,-14 9,-11.6Q6,-7.6 1.2,-10Z" fill="${GRUEN}"${stift(K.w(m, 3.5) / k)}/></g>`; };
  const birne = (K, o, w, s = 1) => { const [x, y, m] = K.p(o), k = m * s; return `<g transform="translate(${zahl(x)} ${zahl(y)}) rotate(${r1(w)}) scale(${r1(k * 100) / 100})"><path d="M0,-13.4C4.4,-13.4 4.2,-8 5.6,-4.6C7.4,-0.8 9,1 9,4C9,8.4 5,10 0,10C-5,10 -9,8.4 -9,4C-9,1 -7.4,-0.8 -5.6,-4.6C-4.2,-8 -4.4,-13.4 0,-13.4Z" fill="${WEISS}"${stift(K.w(m) / k)}/><path d="M0,-13.4Q0,-16.4 -1.6,-18" fill="none"${stift(K.w(m) / k)}/><path d="M-0.6,-15.8Q4,-20.4 8.4,-17.6Q5,-13.4 -0.6,-15.8Z" fill="${GRUEN}"${stift(K.w(m, 3.5) / k)}/></g>`; };
  return RAUM.film("p117w", 268, function (f, R, D, S) {
    const ort = rb(f, [[0, [-92, 100, -196]], [16, [-92, 100, -196]], [36, [-98, 96, -190]], [64, [92, 98, -196]], [86, [94, 98, -194]], [110, [-12, 106, -190]], [134, [-20, 106, -188]], [160, [8, 96, -180]], [186, [6, 86, -168]], [212, [7, 64, -92]], [262, [7, 63, -90]]]);
    const ziel = rb(f, [[0, [-10, 70, 6]], [36, [-12, 70, 6]], [64, [10, 70, 6]], [86, [16, 70, 6]], [110, [-4, 84, 6]], [134, [-14, 82, 6]], [160, [2, 72, 6]], [186, [2, 66, 6]], [212, [-4, 61, 10]], [262, [-4, 61, 10]]]);
    const K = auge(blicke(ort, ziel)), mehr = [];
    /* Apfel hinein, Birne heraus */
    const u = lin(f, SCHUB[0], SCHUB[1] - SCHUB[0]), ax = -60 + 58 * u * u;
    const bx = 14 + 54 * haus(lin(f, RAUS, 22)), bw = f < RAUS + 14 ? 90 + 250 * haus(lin(f, RAUS, 20)) : 0, steht = sanft(lin(f, RAUS + 14, 8));
    const luk = (K, x, id, li, svg) => { const X = zahl(K.p([x, T, MIT - 11 * Math.abs(x) / 22])[0]); return `<clipPath id="${id}"><rect x="${li ? -400 : X}" y="-400" width="${li ? +X + 400 : 2800}" height="2000"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
    if (u < 1) mehr.push([[ax, T + 8, MIT], K => luk(K, -A[0] / 2, "p117wa", true, apfel(K, [ax, T + 8, MIT], (ax + 60) * 6.4))]);
    if (f >= RAUS + 1) { const r = 9.2, w0 = mische(90 + (bx - 14) * 2.2, 360, steht) + feder(f - RAUS - 22, 14, 0.7, 8); mehr.push([[bx, T + 10, MIT], K => bx > 36 ? birne(K, [bx, T + r + 0.8, MIT], w0) : luk(K, A[0] / 2, "p117wb", false, birne(K, [bx, T + r + 0.8, MIT], w0))]); }
    /* Es arbeitet */
    const rat = f >= REIN && f < RAUS + 3 ? 1 - lin(f, RAUS - 4, 7) : 0, hops = rat * Math.abs(Math.sin((f - REIN) * 0.55)) * 3.4, wack = rat * Math.sin((f - REIN) * 0.55) * 1.2;
    /* Hauben: anfassen, heben, daneben stellen */
    const hebt = (ab, z0, z1) => { const h = sanft(lin(f, ab, 12)), q = sanft(lin(f, ab + 11, 14)), t = lin(f, ab + 20, 9); return [mische(z0[0], z1[0], q), T + mische(z0[1], z1[1], h) * (1 - t * t), MIT + z1[2] * q]; };
    const h1 = hebt(HEB1, [0, 0], [-72, 34, 12]), h2 = hebt(HEB2, [0, 0], [40, 17, 0]);
    if (f < HEB1 + 34) mehr.push(teil([h1[0], h1[1] + 20, h1[2]], w => haube(w, A[0], h1[0] + wack, h1[1] + hops, h1[2], [f > SCHUB[1] - 6 && f < REIN + 4, f > RAUS - 2 && f < RAUS + 12]))); else mehr.push(teil([h1[0], T + 20, h1[2]], w => haube(w, A[0], h1[0], T, h1[2])));
    if (f >= HEB1) mehr.push(teil([h2[0], h2[1] + 10, h2[2]], w => haube(w, A[1], h2[0], h2[1], h2[2])));
    const kl = f >= POP - 22 && f < POP + 2 ? Math.abs(Math.sin((f - POP + 22) * 0.6)) * 1.3 : 0;
    if (f >= HEB2) mehr.push(teil([0, T + 5, MIT], w => haube(w, A[2], 0.3 * Math.sin(f * 1.2) * (kl > 0 ? 1 : 0), T + kl, MIT, [false, f >= POP - 1 && f < POP + 12])));
    if (f >= POP) { const q = haus(lin(f, POP, 16)), x = 4 + 15 * q, auf = sanft(lin(f, POP + 10, 8)); mehr.push([[x, T + 2.6, MIT], K => birne(K, [x, T + 2.75, MIT], mische(90 + x * 8, 360, auf) + feder(f - POP - 18, 16, 0.7, 8), 0.27)]); }
    if (f >= POP && f < POP + 8) mehr.push([[8, T + 2, MIT - 3], K => { const [x, y, m] = K.p([7, T + 3, MIT]); return schlag(f - POP, x, y, 3 * m, 5, -1.2, 0.6, 26, 5); }]);
    /* Figur hinter dem Tisch */
    const tief = sanft(lin(f, 184, 20)), P = { wer: "locken-kurz", blick: 0, mass: M, lid: f > 246 && f < 250 ? 1 : MENSCH.lid(f, 4), vor: 0.55 * tief, huefte: [0, 8 * tief], ...miene(f, [[0, "ruhig", { seh: [-0.7, 0.6] }], [REIN + 2, "ruhig", { seh: [0, 0.8], brauen: "hoch" }], [RAUS + 2, "staunt", { seh: [0.7, 0.6] }], [94, "ratlos", { seh: [0, 0.7], mund: "schief" }], [HEB1 + 6, "staunt", { seh: [0, 0.8] }], [HEB1 + 26, "ratlos", { seh: [0, 0.7], mund: "gerade" }], [HEB2 + 8, "staunt", { seh: [0, 0.8], mund: "o" }], [HEB2 + 30, "ratlos", { seh: [0, 0.9], mund: "gerade" }], [POP + 2, "staunt", { seh: [0.4, 0.8] }], [POP + 18, "ratlos", { seh: [0, 0], mund: "gerade", brauen: "hoch" }]]) };
    const arm = (q, t, mehr_ = {}) => t <= 0 ? {} : { zu: q, ...mehr_ }, ruhe = i => [(i ? 1 : -1) * 27, T + 3, 40];
    const zw = (a, b, t) => a.map((v, i) => mische(v, b[i], t)); let L = ruhe(0), Re = ruhe(1), hl = "offen", hr = "offen";
    if (f < 50) { const v = sanft(lin(f, 0, 9)) * (1 - sanft(lin(f, SCHUB[1] - 2, 11))); L = zw(ruhe(0), [Math.min(ax, -30) - 10, T + 10, MIT + 8], v); }
    if (f >= HEB1 - 12 && f < HEB1 + 46) { const v = sanft(lin(f, HEB1 - 12, 10)) * (1 - sanft(lin(f, HEB1 + 33, 11))), q = i => [h1[0] + (i ? 1 : -1) * A[0] / 2, h1[1] + A[0] * 0.62, h1[2] - 2]; L = zw(ruhe(0), q(0), v); const v2 = sanft(lin(f, HEB1 - 12, 10)) * (1 - sanft(lin(f, HEB1 + 31, 10))); Re = zw(ruhe(1), q(1), v2); hl = hr = "offen"; }
    if (f >= HEB2 - 12 && f < HEB2 + 46) { const v = sanft(lin(f, HEB2 - 12, 10)) * (1 - sanft(lin(f, HEB2 + 31, 11))); Re = zw(ruhe(1), [h2[0], h2[1] + A[1] + 3, h2[2] + 1], v); hr = f > HEB2 - 3 && f < HEB2 + 32 ? "faust" : "offen"; }
    P.arme = [{ zu: L, hand: hl, lage: "vorn" }, { zu: Re, hand: hr, lage: "vorn" }];
    if (f >= HEB1 - 4 && f < HEB1 + 34) P.lehne = 0;
    const nahArm = f >= HEB1 - 12 && f < HEB1 + 46 || f >= HEB2 - 12 && f < HEB2 + 46;
    mehr.push([[0, 60, FZ], K => mensch(K, [0, 0, FZ], P)]);
    /* Hände vor den Hauben noch einmal: Finger an der Kante */
    if (nahArm) for (const [q, h, da] of [[L, hl, f < HEB1 + 46], [Re, hr, true]]) if (da && q[2] < 30) mehr.push([[q[0], q[1], q[2] - 30], K => { const [x, y, m] = K.p(q); const s = m * M, i = q === L ? 1 : -1, st = `fill="${WEISS}"${stift(K.w(s) / s)}`; return `<g transform="translate(${zahl(x)} ${zahl(y)}) scale(${r1(s * 100) / 100})"><path d="M${i * 0.5},-3Q${i * 1.6},-9.6 ${i * 4.2},-9.2Q${i * 6.6},-8.6 ${i * 5},-2Z" ${st}/><ellipse cx="0" cy="0" rx="5.8" ry="5.2" ${st}/></g>`; }]);
    return fest(S, "t", tisch).malen(K, mehr);
  });
})();
/* ---- 1172 Lampen vor der schwarzen Tür ---------------------------------- */
const p117lampen = (() => {
  const B = 930, G = 4.6, AX = 420, BX = 1500, T = [760, 190, 400, 700], AUF = 10, AN = [40, 50], ANTWORT = [68, 78], KREIST = 94, BUECKT = 122, AUS = 150, AN2 = 164, SCHREIBT = 178, ZEIGT = 208;
  const lampe = (an) => kiste(-14, -17, 82, 34, INK, 5) + eck([[68, -17], [96, -32], [96, 32], [68, 17]], WEISS, 5) + (an ? "" : strich("M88,-20V20", 4)) + kiste(20, -26, 22, 10, WEISS, 4);
  const mini = (x, y, s, w) => gedreht(x, y, w, kiste(-60, -11, 50, 22, WEISS, 4) + eck([[-10, -11], [8, -21], [8, 21], [-10, 11]], WEISS, 4) + strich("M20,-14L40,-26M24,0H48M20,14L40,26", 4), s);
  return film("p117l", 268, function (f, R, S) {
    const [cx, cy, k] = lauf(f, [[0, [960, 560, 1.06]], [AN[1], [960, 555, 1.08]], [ANTWORT[0] + 4, [960, 520, 1.3]], [KREIST, [960, 530, 1.34]], [AUS - 6, [960, 545, 1.34]], [AN2 + 4, [960, 550, 1.14]], [SCHREIBT + 8, [1340, 600, 1.7]], [ZEIGT - 8, [1340, 600, 1.7]], [ZEIGT + 12, [1160, 560, 1.3]], [258, [1030, 560, 1.13]]]); sicht(k);
    /* Dunkler Gang als Raster, die Tür geht nach innen auf */
    let s = ohne(-800, -400, 3600, 1290, R) + strich("M-800,890H2800", 5) + ohne(-800, 893, 3600, 900, PAPIER) + ohne(-800, 893, 3600, 900, R) + strich("M-800,850H700M1220,850H2800", 4);
    const oeff = sanft(lin(f, AUF, 20));
    /* Lichter: Spitze der Lampe, Ziel; Kreisen und Bücken */
    const kr = f > KREIST && f < BUECKT - 4 ? Math.sin(Math.PI * lin(f, KREIST, BUECKT - 4 - KREIST)) : 0, wi = (f - KREIST) * 0.5, tiefB = sanft(lin(f, BUECKT, 9)) * (1 - sanft(lin(f, AUS - 8, 9)));
    const anA = f >= AN[0] && !(f >= AUS && f < AN2) && f < SCHREIBT + 200, anB = f >= AN[1] && f < SCHREIBT - 8;
    const hA = [AX + 96 + 26 * kr * Math.cos(wi), B - 48 * G + 40 * kr * Math.sin(wi)], runter = sanft(lin(f, SCHREIBT - 12, 10)), hB = [BX - 96, mische(B - 48 * G, B - 26 * G, tiefB)];
    const wA = Math.atan2(560 - hA[1], 880 - hA[0]) * 180 / Math.PI * 0.6 + 14 * kr * Math.sin(wi), wB = 180 + 6 * tiefB;
    const vor = (h, w) => [h[0] + 96 * Math.cos(w * Math.PI / 180), h[1] + 96 * Math.sin(w * Math.PI / 180)];
    const kegel = (h, w, x1) => { const v = vor(h, w), t = Math.tan(w * Math.PI / 180), y = v[1] + (x1 - v[0]) * t; return [[v[0], v[1] - 28], [x1, y - 130], [x1, y + 130], [v[0], v[1] + 28]]; };
    s += kiste(T[0] - 34, T[1] - 34, T[2] + 68, T[3] + 34, WEISS, 6);
    let licht = ""; if (anA) licht += `<polygon points="${ecken(kegel(hA, wA, T[0] + 20))}" fill="${PAPIER}"/>`; if (anB) licht += `<polygon points="${ecken(kegel(hB, wB, T[0] + T[2] - 20))}" fill="${PAPIER}"/>`;
    s += licht + kiste(T[0] - 34, T[1] - 34, T[2] + 68, 34, WEISS, 6) + kiste(T[0] - 34, T[1], 34, T[3], WEISS, 6) + kiste(T[0] + T[2], T[1], 34, T[3], WEISS, 6) + kiste(T[0], T[1], T[2], T[3], INK, 6);
    /* Türblatt schwingt in die Tür hinein */
    if (oeff < 1) { const c = Math.cos(oeff * Math.PI / 2), b = T[2] * c, d = 70 * Math.sin(oeff * Math.PI / 2), x0 = T[0], p = (u, v) => [x0 + b * u, T[1] + T[3] * v + d * u * (1 - 2 * v) * 0.9]; if (b > 4) s += eck([p(0, 0), p(1, 0), p(1, 1), p(0, 1)], WEISS, 6) + eck([p(0.14, 0.08), p(0.86, 0.08), p(0.86, 0.46), p(0.14, 0.46)], WEISS, 4) + eck([p(0.14, 0.54), p(0.86, 0.54), p(0.86, 0.93), p(0.14, 0.93)], WEISS, 4) + ring(...p(0.93, 0.5), 11, INK, 0); }
    /* Zurück kommt das Licht von zwei Taschenlampen */
    const drin = [[T[0] + 104 + 26 * kr * Math.cos(wi), 500 + 40 * kr * Math.sin(wi), f >= ANTWORT[0] && (f < AUS + 4 || f >= AN2 + 4), ANTWORT[0]], [T[0] + 296, mische(500, 640, sanft(lin(f, BUECKT + 5, 9)) * (1 - sanft(lin(f, AUS - 3, 9)))), f >= ANTWORT[1] && f < SCHREIBT - 4, ANTWORT[1]]];
    for (const [x, y, an, t] of drin) if (an) { const g = 0.6 + 0.4 * haus(lin(f, t, 8)); s += `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(g * 100) / 100})">` + `<circle r="46" fill="none" stroke="${WEISS}" stroke-width="5"/><circle r="30" fill="${PAPIER}"/>` + Array.from({ length: 10 }, (_, i) => { const a = i * PI2 / 10 + 0.3, r = 58 + (i % 2) * 5; return strich(`M${r1(r * Math.cos(a))},${r1(r * Math.sin(a))}L${r1((r + 17) * Math.cos(a))},${r1((r + 17) * Math.sin(a))}`, 6, WEISS); }).join("") + "</g>"; }
    /* Zwei Figuren */
    const nick = f > ZEIGT + 18 && f < ZEIGT + 44 ? 9 * Math.max(0, Math.sin((f - ZEIGT - 18) * 0.5)) : 0;
    const A = spiel(f, { wer: "afro", x: AX, y: B, g: G, blick: 90, saat: 3 }, [[SCHREIBT + 200, 8, { blick: 90 }]]), C = spiel(f, { wer: "runde-brille", x: BX, y: B, g: G, blick: 270, saat: 8 }, [[SCHREIBT - 6, 9, { blick: 315 }], [ZEIGT - 8, 9, { blick: 0 }]]);
    Object.assign(A, miene(f, [[0, "ruhig", { seh: [0.7, 0] }], [AN[0], "ernst", { seh: [0.7, 0] }], [ANTWORT[0] + 3, "staunt", { seh: [0.8, 0] }], [KREIST, "ernst", { seh: [0.8, 0], mund: "schief", brauen: "hoch" }], [BUECKT + 4, "staunt", { seh: [0.8, 0.3] }], [AUS, "ernst", { seh: [0.8, 0] }], [AN2 + 6, "ratlos", { seh: [0.8, 0] }], [ZEIGT + 4, "froh", { augen: "punkt", seh: [0.9, 0] }]]));
    Object.assign(C, miene(f, [[0, "ruhig", { seh: [0.7, 0] }], [AN[1], "ernst", { seh: [0.7, 0] }], [ANTWORT[1] + 3, "staunt", { seh: [0.8, 0] }], [KREIST, "ratlos", { seh: [0.8, 0] }], [BUECKT, "ernst", { seh: [0.8, 0] }], [BUECKT + 12, "staunt", { seh: [0.8, 0] }], [SCHREIBT - 10, "ernst", { seh: [0.4, 0.8] }], [ZEIGT - 2, "froh", { augen: "punkt", mund: "laecheln", brauen: "hoch" }]]));
    if (nick) A.kopf = { neig: nick };
    const zielA = lin(f, 26, 11), zielB = lin(f, 34, 11);
    const ga = [mische(AX + 40, hA[0], sanft(zielA)), mische(B - 30 * G, hA[1], sanft(zielA))], gb = [mische(BX - 40, hB[0], sanft(zielB)), mische(B - 30 * G, hB[1], sanft(zielB)) + 0];
    A.arme = [{ zu: ga, hand: "faust", haelt: true, lage: "vorn" }, {}];
    if (tiefB > 0) { C.huefte = [0, 15 * tiefB]; C.vor = 0; C.lehne = 12 * tiefB; }
    /* Protokoll: erst schreiben, dann zeigen */
    const brett = u => { const strichZeigt = f >= SCHREIBT + 6, eins = f >= SCHREIBT + 12, zwei = f >= SCHREIBT + 20, hak = lin(f, ZEIGT, 6); return kiste(-92, -122, 184, 238, INK, 5) + kiste(-78, -98, 156, 202, WEISS, 4) + kiste(-34, -134, 68, 26, WEISS, 5) + (eins ? mini(6, -56, 0.95, 0) : "") + (zwei ? mini(6, -2, 0.95, 0) : "") + (hak > 0 ? strich(`M-34,58L-8,84L${r1(mische(-8, 44, hak))},${r1(mische(84, 32, hak))}`, 21) + strich(`M-34,58L-8,84L${r1(mische(-8, 44, hak))},${r1(mische(84, 32, hak))}`, 10, GRUEN) : ""); };
    let figB;
    if (f < SCHREIBT - 4) { C.arme = C.blick > 200 && C.blick < 300 ? [{}, { zu: gb, hand: "faust", haelt: true, lage: "vorn" }] : [{}, { zu: gb, hand: "faust", haelt: true, lage: "vorn" }]; figB = mit(C, h => gedreht(h[1][0], h[1][1], wB, lampe(anB))).svg; }
    else { const z = haus(lin(f, ZEIGT - 8, 10)), u = sanft(lin(f, SCHREIBT - 4, 9)), q = [mische(BX - 60, BX - 214, z), mische(mische(B - 100, B - 47 * G, u), B - 60 * G, z)], sch = f > SCHREIBT + 5 && f < SCHREIBT + 24; const sti = [q[0] + 26 + (sch ? 14 * Math.sin(f * 1.3) : 0), q[1] - 10 + (sch ? 10 * Math.sin(f * 0.9) + (f - SCHREIBT - 12) * 2 : 40)];
      C.arme = [{ zu: [q[0] + mische(76, 84, z), q[1] + mische(60, 96, z)], hand: "faust", haelt: true, lage: "vorn" }, z < 0.4 ? { zu: sti, hand: "faust", haelt: true, lage: "vorn" } : { winkel: [20, 100], hand: "daumen" }];
      figB = mit(C, h => gedreht(q[0], q[1], -4 * z, brett()) + (z < 0.4 ? gedreht(h[1][0], h[1][1], 28, kiste(-5, -36, 10, 60, WEISS, 4)) : "")).svg; }
    s += mit(A, h => gedreht(h[0][0], h[0][1], wA * sanft(zielA) + 30 * (1 - sanft(zielA)), lampe(anA))).svg + figB;
    for (const [t, h, w] of [[AN[0], hA, wA], [AN[1], hB, wB], [AN2, hA, wA]]) if (f >= t && f < t + 7) { const v = vor(h, w); s += schlag(f - t, v[0], v[1], 40, 6, w * Math.PI / 180 - 1.1, w * Math.PI / 180 + 1.1, 30, 5); }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1173 Der gerade Baum ----------------------------------------------- */
const p117baum = (() => {
  /* Gezeichnet ist die Allee als Hang, auf dem alle Bäume aufrecht stehen; die Kamera war um W0 verdreht und richtet sich am Ende auf */
  const W0 = 14, M = Math.tan(W0 * Math.PI / 180), h = x => -x * M, G = 4.4, AB = 430, HALT = 62, MISS = 74, SCHILD = 122, DREH = 172, DA = 206;
  const krone = (n, w) => { const p = [[-150, -470], [-196, -540], [-172, -626], [-186, -712], [-112, -770], [-30, -826], [58, -804], [140, -764], [178, -682], [170, -600], [192, -530], [138, -464], [60, -440], [-20, -452], [-90, -438]]; return rundform(p.map(([x, y], i) => [x + 7 * Math.sin(w + i * 1.3) + 14 * (zufall(n * 13 + i) - 0.5), y + 5 * Math.cos(w + i * 1.7)]), WEISS, 6) + strich([[-110, -560], [-60, -690], [30, -610], [96, -700], [112, -560], [-20, -520]].map(([x, y]) => `M${x - 24},${y}q12,20 24,4q12,16 24,-4`).join(""), 3.5); };
  const baum = (n, w) => form("M-30,24Q-34,-160 -22,-330L-92,-468L-66,-482L-10,-396L-6,-500H14L16,-384L66,-470L90,-456L26,-330Q32,-160 38,24Z", WEISS, 6) + strich("M-10,-40Q-14,-150 -6,-250M12,-10Q14,-90 10,-170M-12,-286q10,14 20,0", 3.5) + krone(n, w);
  const busch = (x, y) => strich(`M${x - 40},${y + 4}q6,-26 -4,-38M${x - 26},${y + 4}q2,-30 8,-46M${x + 34},${y - 6}q-2,-28 6,-42M${x + 48},${y - 8}q4,-20 16,-30`, 4);
  const laterne = () => kiste(-9, -560, 18, 580, INK, 4) + form("M-44,-640H44L28,-560H-28Z", WEISS, 5) + form("M-54,-640L0,-690L54,-640Z", INK, 5) + ring(0, -600, 13) + kiste(-22, -8, 44, 34, INK, 4);
  const bank = () => kiste(-120, -96, 18, 110, INK, 4) + kiste(102, -96, 18, 60, INK, 4) + kiste(-150, -112, 300, 24, WEISS, 5) + kiste(-150, -216, 300, 26, WEISS, 5) + kiste(-150, -176, 300, 26, WEISS, 5) + strich("M-112,-190V-112M112,-190V-112", 9);
  const latte = () => kiste(-10, -520, 20, 540, INK, 4) + strich(Array.from({ length: 12 }, (_, i) => `M-10,${-490 + i * 42}h${i % 3 ? 9 : 15}`).join(""), 3.5, WEISS);
  const schild = u => strich("M-34,-250Q0,-236 36,-250", 5) + gedreht(0, -240, 0, strich("M0,0V22", 4) + kiste(-40, 22, 80, 96, GRUEN, 5) + strich("M0,42V80", 9) + ring(0, 98, 4, INK, 3), u);
  /* Figur auf dem Hang: Jeder Fuß steht auf seiner Höhe, die Sohle liegt am Boden */
  const amHang = P => ({ ...P, beine: (P.beine || fussstand(P.x, P.y, P.g, P.blick)).map(b => b.fuss ? { ...b, fuss: [b.fuss[0], b.fuss[1] + (P.geht ? 0 : h(b.fuss[0] - P.x))], winkel: (b.winkel || 0) + (P.blick > 180 ? W0 : -W0) } : b) });
  return film("p117b", 268, function (f, R) {
    const roll = W0 * sanft(lin(f, DREH, DA - DREH)) + feder(f - DA, 0.7, 0.5, 6);
    const [cx, cy, k] = lauf(f, [[0, [-860, -90, 0.92]], [14, [-800, -110, 0.92]], [HALT, [-200, -260, 0.94]], [92, [-90, -290, 1.02]], [SCHILD, [-60, -290, 1.06]], [DREH - 4, [0, -290, 1.0]], [DA + 6, [20, -330, 0.72]], [240, [20, -332, 0.71]]]); sicht(k);
    const XB = 2700; let s = "";
    s += [[-1500, -420, 1.1], [-520, -900, 0.9], [500, -1010, 1.1], [1650, -1180, 1], [-2150, 60, 1]].map(([x, y, g], i) => gedreht(x + f * 0.5, y, -roll, NATUR.wolke(0, 0, 330 * g, { form: i % 3 }))).join("");
    /* Weg */
    s += eck([[-XB, h(-XB) - 60], [XB, h(XB) - 60], [XB, h(XB) + 130], [-XB, h(-XB) + 130]], WEISS, 6) + eck([[-XB, h(-XB) + 130], [XB, h(XB) + 130], [XB, h(XB) + 172], [-XB, h(-XB) + 172]], R, 6);
    for (let i = 0; i < 26; i++) { const x = -2600 + i * 208 + 60 * zufall(i); s += strich(`M${r1(x)},${r1(h(x) + 104 - 20 * zufall(i + 7))}l${46},${r1(-46 * M)}`, 3.5); }
    /* Bäume, Laternen, Bank: alle gleich, nur einer nicht */
    for (let i = -5; i <= 5; i++) { const x = i * AB, y = h(x) - 26; s += i ? bei(x, y, baum(i + 9, f * 0.05 + i)) : gedreht(x, y, -W0, baum(9, f * 0.05) + (f >= SCHILD ? schild(1 + 0.25 * feder(f - SCHILD, 1, 0.8, 6)) : "")); s += busch(x, y + 14); }
    for (const x of [-1505, -1075, 1075]) s += bei(x, h(x) - 10, laterne());
    s += bei(645, h(645) - 6, bank());
    /* Wer meldet: geht mit der Messlatte, prüft, hängt das Schild an, zeigt darauf */
    const y1 = x => h(x) + 52, X0 = -1120, X1 = -300, geht = f < HALT; let P = { wer: "schirmmuetze", g: G, saat: 3 };
    const vor = sanft(lin(f, SCHILD - 14, 10)) * (1 - sanft(lin(f, SCHILD + 6, 10)));
    if (geht) P = { ...P, ...wandert(f, { punkte: [[X0, y1(X0)], [X1, y1(X1)]], ab: -14, dauer: HALT + 14, g: G, fest: 90 }), geht: 1, ...MIENE.froh, augen: "punkt", mund: "laecheln" };
    else P = { ...P, x: X1, y: y1(X1), blick: 90, ...miene(f, [[0, "staunt", { seh: [0.6, -0.5] }], [MISS + 4, "ernst", { mund: "schief" }], [MISS + 26, "sorge", { seh: [0.6, -0.4] }], [SCHILD - 14, "ernst"], [SCHILD + 14, "sorge", { seh: [0.8, 0] }], [156, "ernst", { mund: "gepresst", seh: [0.8, -0.3] }]]), lehne: 14 * vor };
    /* Latte: beim Gehen getragen, dann an den Baum gehalten, danach wieder bei Fuß */
    const an = sanft(lin(f, MISS, 12)) * (1 - sanft(lin(f, SCHILD - 22, 10))), lx = mische(P.x + 88, -166, an), lyh = geht ? 26 : 26 * (1 - sanft(lin(f, HALT, 6))) + 8 * Math.sin(Math.PI * lin(f, MISS, 12)) + 8 * Math.sin(Math.PI * lin(f, SCHILD - 22, 10)), ly = y1(lx) - lyh - 18, griffh = 226;
    const zeigt = sanft(lin(f, SCHILD + 14, 8)) * (1 - sanft(lin(f, 160, 10))), nick = f > 212 && f < 240 ? 9 * Math.sin((f - 212) * 0.45) : 0;
    P.arme = [vor > 0 || zeigt > 0 ? { von: {}, nach: vor > 0 ? { zu: [-52, h(0) - 260], hand: "offen" } : { zu: [-96, h(0) - 330], hand: "zeigen" }, t: vor > 0 ? vor : zeigt, hand: vor > 0 ? "offen" : "zeigen", lage: "vorn" } : {}, { zu: [lx - 2, ly - griffh], hand: "faust", haelt: true, lage: "vorn" }];
    P.kopf = { neig: (f > MISS + 14 && f < SCHILD - 20 ? -8 * sanft(lin(f, MISS + 14, 8)) : 0) + nick };
    s += bei(lx, ly, latte());
    s += stelle(amHang(P)).svg;
    /* Wer dazukommt: von oben, besieht das Schild, schüttelt den Kopf */
    const X2 = 300, an2 = 96, da2 = 156;
    if (f >= an2) {
      let Z = { wer: "dutt", g: G, saat: 9 }; if (f < da2) Z = { ...Z, ...wandert(f, { punkte: [[1160, y1(1160)], [X2, y1(X2)]], ab: an2, dauer: da2 - an2, g: G, fest: 270 }), geht: 1, ...MIENE.ruhig };
      else { Z = { ...Z, x: X2, y: y1(X2), blick: 270, ...miene(f, [[0, "staunt", { seh: [-0.7, -0.3] }], [da2 + 14, "sorge", { seh: [-0.7, -0.3] }], [212, "ernst", { mund: "gepresst" }]]) }; const u = sanft(lin(f, da2 + 6, 12)); Z.arme = u > 0 ? [{ von: {}, nach: { winkel: [38, 100], hand: "offen" }, t: u, hand: "offen" }, {}] : HAENGT; Z.kopf = { neig: f > 210 && f < 240 ? 9 * Math.sin((f - 214) * 0.45) : 0 }; }
      s += stelle(amHang(Z)).svg;
    }
    if (f >= SCHILD && f < SCHILD + 8) s += schlag(f - SCHILD, -44, h(0) - 210, 70, 9, 0, PI2, 34, 6);
    return `<g transform="rotate(${Math.round(roll * 100) / 100} 960 540)">${kamera(cx, cy, k, s)}</g>`;
  });
})();
/* ---- 1174 Kamera auf dem kurzen Bein ------------------------------------ */
const p117kurzesbein = (() => {
  const B = 930, G = 4.3, W0 = 6, KX = 420, SITZ = 640, SX0 = 860, SX1 = 1790, SY = 600, KNIPS = [8, 30, 52], BILD = [[112, 1], [310, 2], [508, 3]], NIMMT = 400, BUECK = 108, GEHT = 134, DA = 148, HEBT = 151, KEIL = 176, FOTO = 198, HIN = 216;
  const rad = Math.PI / 180;
  const haus_ = (x, b, h, dach, fuell, fen) => (dach === 0 ? eck([[x - 14, -h], [x + b / 2, -h - 78], [x + b + 14, -h]], fuell === INK ? WEISS : INK, 5) : dach === 1 ? kiste(x - 8, -h - 16, b + 16, 16, WEISS, 5) : eck([[x, -h], [x, -h - 50], [x + b, -h]], WEISS, 5)) + kiste(x, -h, b, h, fuell, 5) + Array.from({ length: fen[0] * fen[1] }, (_, i) => { const c = i % fen[0], r = Math.floor(i / fen[0]); return kiste(x + b * (c + 0.5) / fen[0] - 13, -h + 24 + r * 58, 26, 32, fuell === INK ? WEISS : i % 5 === 3 ? INK : WEISS, 4); }).join("") + kiste(x + b / 2 - 15, -46, 30, 46, fuell === INK ? WEISS : INK, 4);
  /* Stadt: Ursprung links unten auf der Platte */
  const stadt = () => haus_(40, 120, 190, 0, WEISS, [2, 2]) + haus_(180, 110, 300, 1, WEISS, [2, 4]) + haus_(306, 130, 170, 0, INK, [2, 2]) + kiste(462, -330, 84, 330, WEISS, 5) + eck([[450, -330], [504, -430], [558, -330]], INK, 5) + ring(504, -276, 27, WEISS, 5) + strich("M504,-294V-276L516,-268", 5) + kiste(486, -60, 36, 60, INK, 4) + haus_(572, 116, 220, 2, WEISS, [2, 3]) + haus_(704, 150, 150, 1, WEISS, [3, 1]);
  const LANG = SX1 - SX0, platte = kiste(0, 0, LANG, 26, WEISS, 5);
  const foto = (inhalt, w, id) => kiste(-92, 0, 184, 160, WEISS, 5) + `<clipPath id="${id}"><rect x="-80" y="12" width="160" height="112"/></clipPath><g clip-path="url(#${id})">` + ohne(-80, 12, 160, 112, PAPIER) + `<g transform="translate(0 100) rotate(${r1(w)}) scale(0.155) translate(${-LANG / 2} 0)">${inhalt}</g></g>` + strich("M-80,12H80V124H-80Z", 4);
  return film("p117s", 268, function (f, R, S) {
    if (!S.s) { S.s = stadt(); const q = Q; Q = 3.2; S.k = stadt() + kiste(-900, 0, 3000, 40, INK, 5); S.f4 = () => { const q2 = Q; Q = 3.2; const r = S.k; Q = q2; return r; }; Q = q; }
    const [cx, cy, k] = lauf(f, [[0, [960, 560, 1.04]], [10, [960, 560, 1.04]], [28, [500, 420, 1.5]], [68, [510, 400, 1.5]], [86, [960, 560, 1.08]], [98, [900, 580, 1.12]], [BUECK, [640, 680, 1.5]], [BUECK + 14, [680, 660, 1.5]], [HEBT, [1080, 600, 1.24]], [KEIL + 14, [1140, 570, 1.18]], [HIN + 8, [740, 600, 1.75]], [236, [740, 600, 1.75]], [258, [936, 548, 1.02]]]); sicht(k);
    let s = steg(-20, 1880, B - 110, B + 60, 60, 24) + NATUR.wolke(1180, 120, 210, { form: 1 }) + NATUR.wolke(1640, 170, 170, { form: 2 });
    /* Stadt auf ihrer Platte; später hebt der Keil die linke Seite */
    const kipp = f < HEBT ? 0 : f < KEIL ? 7.6 * sanft(lin(f, HEBT, 14)) : W0 + feder(f - KEIL, 1.5, 0.8, 5) + 1.6 * (1 - lin(f, KEIL, 2));
    const kippFoto = 0, auf = p => { const a = kipp * rad, dx = p[0] - SX1, dy = p[1] - SY; return [SX1 + dx * Math.cos(a) - dy * Math.sin(a), SY + dx * Math.sin(a) + dy * Math.cos(a)]; };
    /* Sockel der Stadt */
    s += kiste(SX0 + 90, SY + 26, LANG - 100, B - 110 - SY + 20, WEISS, 5) + strich([0, 1, 2, 3, 4].map(i => `M${SX0 + 230 + i * 150},${SY + 60}V${B - 110}`).join(""), 3);
    /* Wagen und Mülltonne rollen, wenn es schief wird */
    const roll = sanft(lin(f, HEBT + 6, 30)), wx = mische(270, 868, roll * roll);
    const wagen = bei(wx, 0, strich("M-44,-18H44V-46H20L10,-74H-26L-34,-46H-44Z", 0) + form("M-46,-16V-46H-32L-24,-74H16L26,-46H46V-16Z", WEISS, 5) + ring(-24, -13, 12, INK, 4) + ring(24, -13, 12, INK, 4) + strich("M-24,-48H18", 4));
    s += `<g transform="translate(${ecken([auf([SX0, SY])]).replace(",", " ")}) rotate(${r1(kipp)})">` + platte + S.s + wagen + "</g>";
    /* Wäscheleine mit den Bildern */
    s += kiste(-2, 60, 22, B - 130, WEISS, 5) + kiste(616, 60, 22, SITZ - 60, WEISS, 5).replace(/height="[^"]*"/, `height="${B - 130}"`) + strich(`M10,92Q310,${116} 626,92`, 5);
    const haengt = (i, x) => { const n = f - KNIPS[i] - 6, u = haus(lin(n, 0, 14)); if (n < 0) return ""; const x0 = KX + 20, y0 = 380; return gedreht(mische(x0, x, u), mische(y0, 112, u) - 60 * Math.sin(Math.PI * u), feder(n - 12, 9, 0.5, 9), foto(S.k, -W0, "p117s" + i) + (u >= 1 ? kiste(-7, -16, 14, 30, INK, 3) : ""), 0.94 * (0.4 + 0.6 * u)); };
    BILD.forEach(([x], i) => { if (i < 2 || f < NIMMT + 8) s += haengt(i, x); });
    /* Stuhl mit einem kurzen Bein, darauf der Apparat von hinten */
    const wack = KNIPS.concat([FOTO]).reduce((a, t) => a + feder(f - t, 1.4, 1, 5), 0), PIV = [KX - 104, B];
    const stuhl = kiste(KX - 118, SITZ, 236, 28, WEISS, 6) + kiste(KX - 112, SITZ + 28, 24, B - SITZ - 28, WEISS, 5) + kiste(KX + 88, SITZ + 28, 24, B - SITZ - 28 - 22, WEISS, 5) + strich(`M${KX - 88},${SITZ + 170}H${KX + 88}`, 5) + strich(`M${KX - 88},${SITZ + 182}H${KX + 88}`, 5);
    const blitz = KNIPS.concat([FOTO]).some(t => f >= t && f < t + 4), app = kiste(KX - 130, SITZ - 196, 260, 184, INK, 6) + kiste(KX - 50, SITZ - 232, 100, 38, INK, 5) + kiste(KX - 112, SITZ - 216, 44, 22, WEISS, 5) + kiste(KX - 80, SITZ - 12, 160, 12, WEISS, 4) + kiste(KX - 106, SITZ - 172, 212, 136, WEISS, 5) + `<clipPath id="p117sm"><rect x="${KX - 98}" y="${SITZ - 164}" width="196" height="120"/></clipPath><g clip-path="url(#p117sm)"><g transform="translate(${KX} ${SITZ - 66}) rotate(${r1(kipp - W0)}) scale(0.19) translate(${-LANG / 2} 0)">${S.k}</g></g>`;
    s += `<g transform="rotate(${r1(W0 + wack)} ${ecken([PIV]).replace(",", " ")})">` + stuhl + app + (blitz ? strahlen(KX, SITZ - 250, 40, 90, 9, 7, 0.2) : "") + "</g>";
    if (f > 24 && f < NIMMT) s += "";
    /* Der Keil liegt genau neben dem kurzen Bein */
    const y0 = B - 14, X1 = 700, X2 = SX0 - 62, KL = [KX + 170, B - 2], oben = auf([SX0 + 6, SY + 26]), ruht = f >= KEIL - 6;
    const keil = eck([[-46, 0], [-46, -84], [14, -78], [46, 0]], GRUEN, 5);
    const P = spiel(f, { wer: "halbglatze", x: X1, y: y0, g: G, blick: 0, saat: 6 }, [[20, 8, { blick: 270 }], [84, 8, { blick: 90 }], [97, 8, { blick: 270 }], [BUECK + 15, 8, { blick: 90 }], [GEHT, "geh", X2, { dauer: DA - GEHT, fest: 90, arme: undefined }], [KEIL + 12, 8, { blick: 270 }], [HIN, 8, { blick: 0 }]]);
    Object.assign(P, miene(f, [[0, "ruhig", { mund: "laecheln" }], [22, "froh", { augen: "punkt", seh: [0.6, -0.5] }], [54, "ratlos", { seh: [0.7, -0.8] }], [86, "ernst", { seh: [0.8, 0], brauen: "hoch" }], [98, "ratlos", { seh: [0.7, -0.4] }], [BUECK, "ernst", { seh: [0.6, 0.8] }], [GEHT - 6, "froh", { augen: "punkt", mund: "schmunzeln", seh: [0.7, 0] }], [HEBT, "muehe", { seh: [0.7, 0] }], [KEIL + 2, "ruhig", { mund: "laecheln", seh: [0.7, -0.4] }], [KEIL + 14, "ruhig", { brauen: "hoch", seh: [0.8, 0] }], [HIN + 2, "froh"], [246, "froh", { augen: "punkt" }]]));
    const schief = sanft(lin(f, 58, 12)) * (1 - sanft(lin(f, 80, 6))); if (schief > 0) P.kopf = { neig: 15 * schief };
    const bu = sanft(lin(f, BUECK - 6, 10)) * (1 - sanft(lin(f, BUECK + 6, 9))), hatKeil = f >= BUECK + 4;
    if (bu > 0) Object.assign(P, { huefte: [0.10 * 0, 15 * bu], lehne: 52 * bu });
    let hk = null;
    if (f >= BUECK - 6 && f < BUECK + 15) P.arme = [{}, greif([mische(X1 - 70, KL[0] + 20, sanft(lin(f, BUECK - 6, 10)) * (1 - sanft(lin(f, BUECK + 6, 9)))), mische(y0 - 36 * G, KL[1] - 44, bu)], sanft(lin(f, BUECK - 6, 7)), { hand: "faust", haelt: true, lage: "vorn" })];
    else if (f >= BUECK + 15 && f < HEBT) { const t = sanft(lin(f, BUECK + 15, 8)), z = { zu: [P.x + 70, P.y - 40 * G], hand: "faust", haelt: true, lage: "vorn" }; P.arme = f < GEHT ? (P.blick > 180 ? [{}, { zu: [mische(X1 - 70, X1, t * 2), y0 - 36 * G], hand: "faust", haelt: true, lage: "vorn" }] : [{ zu: [mische(X1, X1 + 70, t * 2 - 1), y0 - 38 * G], hand: "faust", haelt: true, lage: "vorn" }, {}]) : [z, (P.arme || [])[1] || {}]; }
    else if (f >= HEBT && f < KEIL + 12) { const v = sanft(lin(f, HEBT, 5)), w = sanft(lin(f, KEIL - 20, 13)), los = sanft(lin(f, KEIL, 8)); P.arme = [los >= 1 ? {} : { von: {}, nach: { zu: [mische(X2 + 70, SX0 + 60, w), mische(y0 - 40 * G, SY - 4, w)] }, t: 1 - los, hand: "faust", haelt: true, lage: "vorn" }, los >= 1 ? {} : { von: {}, nach: { zu: [oben[0], oben[1] - 4] }, t: v * (1 - los), hand: "faust", haelt: true }]; P.huefte = [0, 5 * (1 - lin(f, HEBT, 14)) * v]; }
    /* Das neue Bild kommt in die Hand geflogen */
    const fl = lin(f, FOTO + 4, 12), fz = sanft(lin(f, HIN, 8)), fh = [mische(X2 - 84, X2 - 136, fz), y0 - 50 * G];
    if (f >= FOTO + 6) { const u = sanft(lin(f, FOTO + 6, 9)); P.arme = P.blick > 180 && P.blick < 315 ? [{}, greif(fh, u, { hand: "faust", haelt: true, lage: "vorn" })] : [{ zu: fh, hand: "faust", haelt: true, lage: "vorn" }, { von: {}, nach: { winkel: [24, 100] }, t: sanft(lin(f, HIN + 10, 8)), hand: "daumen" }]; }
    const F4 = foto(S.g || (S.g = S.f4()), kippFoto, "p117s9");
    let fig = mit(P, h => { const i = P.blick > 180 && P.blick < 315 ? 1 : 0; let r = ""; if (hatKeil && !ruht) r += bei(h[i === 1 && f < HEBT ? 1 : 0][0], h[i === 1 && f < HEBT ? 1 : 0][1] + 42, keil); if (f >= FOTO + 16) r += gedreht(h[i][0] - 60 * fz, h[i][1] - 176 + 16 * 0, -3 * fz, F4, 1.18); return r; }).svg;
    if (!hatKeil) s += bei(KL[0], KL[1], keil);
    if (ruht) s += bei(SX0 + 128, SY + 26, keil);
    s += fig; if (f >= FOTO + 4 && f < FOTO + 16) s += gedreht(mische(KX + 20, fh[0], fl), mische(380, fh[1] - 176, fl) - 150 * Math.sin(Math.PI * fl), 200 * (1 - fl), F4, 0.4 + 0.78 * fl);
    if (f >= KEIL && f < KEIL + 9) s += schlag(f - KEIL, SX0 + 128, SY - 20, 90, 8, -3.4, 0.2, 40, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1176 Zehn Klötze zu einem ------------------------------------------ */
const p117kloetze = (() => {
  const T = 800, K = 122, N = 10, X0 = 330, WACK = 6, KLEBT = 34, PRESS = [66, 142], AUF = 156, HEBT = 172, SUCHT = 186, SUCH = [[186, -40, 0], [200, 44, -6], [214, 0, -58], [230, 40, 26]];
  const MIENEN = [["ruhig"], ["froh"], ["skeptisch"], ["muede"], ["selig"], ["staunt"], ["ruhig"], ["grimmig"], ["froh", { bx: -0.6 }], ["verlegen"]];
  /* Zustand der Presse: innere Breite aller Klötze */
  return film("p117z", 268, function (f, R, S) {
    if (!S.h) {
      const h = q => handZeichnen({ x: 0, y: 0, arm: 2600, strich: 6.5, ...q });
      S.z = h({ haltung: "zeigt", ansicht: "ruecken", an: "zeigefinger", dreh: -14, g: 0.6 }).ganz; S.k = h({ haltung: "griff", ansicht: "ruecken", an: "griff", dreh: -58, g: 0.56, vor: [0, 1, 2, 3] });
      S.o = h({ haltung: "offen", ansicht: "flaeche", an: "mitte", links: true, dreh: 74, g: 0.86 });
      S.m = MIENEN.map((m, i) => GESICHT.mime(m, i === WACK ? [[0, 4, ["angst"]], [KLEBT, 5, ["staunt", { by: 0.6 }]], [KLEBT + 14, 8, ["verlegen"]], [PRESS[0] + 8, 6, ["angst", { bx: 0.6 }]], [PRESS[0] + 30, 6, ["kneift"]]] : [[12 + i, 6, [i < WACK ? "ruhig" : "skeptisch", { bx: i < WACK ? 0.9 : -0.9 }]], [KLEBT + 16, 6, m], [PRESS[0] + 4 + (9 - i) * 2, 6, ["staunt", { bx: i > 5 ? 0.9 : -0.3 }]], [PRESS[0] + 30, 6, ["kneift"]]], i + 1));
      S.e = GESICHT.mime(["kneift"], [[AUF + 4, 8, ["ruhig", { auf: 0.7 }]], [SUCHT - 4, 7, ["skeptisch", { bx: -0.8, by: -0.2 }]], [200, 7, ["skeptisch", { bx: 0.8, by: -0.2 }]], [214, 7, ["ruhig", { bx: 0, by: -1 }]], [230, 7, ["ruhig", { bx: 0.8, by: 0.5 }]], [246, 6, ["ruhig", { bx: 0, by: 0, bl: 1, bh: 0.8, mk: -0.1 }]]], 4);
    }
    const [cx, cy, k] = lauf(f, [[0, [960, 640, 1.14]], [18, [960, 650, 1.16]], [KLEBT - 4, [1130, 700, 1.6]], [KLEBT + 14, [1130, 700, 1.6]], [PRESS[0] - 2, [1110, 640, 1.02]], [PRESS[0] + 34, [1100, 650, 1.04]], [PRESS[1] - 24, [860, 660, 1.3]], [PRESS[1], [560, 690, 1.9]], [HEBT - 6, [520, 680, 1.9]], [SUCHT + 6, [715, 505, 1.55]], [256, [725, 500, 1.55]]]); sicht(k);
    let s = strich("M-200,300H2200", 3) + kiste(-300, T + 34, 2600, 70, WEISS, 6) + kiste(-300, T + 104, 2600, 500, WEISS, 6) + [0, 1, 2, 3].map(i => kiste(120 + i * 450, T + 140, 380, 190, WEISS, 5) + kiste(270 + i * 450, T + 170, 80, 20, INK, 4)).join("");
    /* Regal mit Zwingen und Feilen an der Wand */
    s += strich("M260,300V340M420,300V340M1500,300V340M1660,300V340M1580,300V336", 5) + kiste(246, 340, 28, 130, INK, 4) + eck([[246, 470], [274, 470], [260, 560]], WEISS, 5) + kiste(380, 340, 80, 34, INK, 4) + kiste(410, 374, 20, 170, WEISS, 5) + kiste(1482, 340, 36, 90, INK, 4) + kiste(1492, 430, 16, 120, WEISS, 5) + kiste(1636, 340, 48, 48, WEISS, 5) + kiste(1652, 388, 16, 150, WEISS, 5) + kiste(1560, 336, 40, 40, WEISS, 5) + strich("M1580,376V520M1580,520l-14,30M1580,520l14,30", 6);
    /* Presse: Schiene, feste Backe links, Schlitten mit Spindel rechts */
    const u = sanft(lin(f, PRESS[0] + 6, 14)) * 0.03 + 0.97 * fahrt(f, PRESS[0] + 14, PRESS[1] - PRESS[0] - 14, 0.2), voll = N * K, innen = mische(voll + 34, K, u) , backe = X0 + innen + 330 * sanft(lin(f, AUF, 18)), zit = f > PRESS[0] + 12 && f < PRESS[1] ? 2.2 * Math.sin(f * 2.3) * u : 0;
    s += kiste(X0 - 90, T, 1590, 36, INK, 6) + strich(`M${X0 - 60},${T + 18}H${X0 + 1470}`, 4, WEISS);
    const w = u * 26, spX = X0 + 1420;
    s += kiste(spX - 40, T - 170, 50, 172, INK, 6) + strich(`M${backe + 60},${T - 84}H${spX + 90}`, 34) + strich(`M${backe + 60},${T - 84}H${spX + 88}`, 23, WEISS) + strich(Array.from({ length: Math.max(0, Math.floor((spX - backe - 110) / 26)) }, (_, i) => `M${backe + 74 + i * 26},${T - 74}l10,-20`).join(""), 4);
    s += kiste(spX - 40, T - 116, 50, 64, INK, 5) + kiste(X0 - 70, T - 196, 68, 198, INK, 6) + strich(`M${X0 - 52},${T - 176}V${T - 20}`, 5, WEISS);
    /* zehn Klötze, werden schmal und schmaler */
    const hoch = sanft(lin(f, HEBT, 16)), wieder = Math.max(0, innen - (f < AUF ? 0 : 0));
    const frei = mische(17, 0, sanft(lin(f, PRESS[0], 12))), br = (Math.min(innen, voll + 34) - 2 * frei) / N, eins = f >= PRESS[1] - 4;
    let kl = "";
    if (!eins) for (let i = 0; i < N; i++) {
      const wk = i === WACK ? (f < 62 ? 1 : 1 - lin(f, 62, 8)) * 5 * Math.sin(f * 0.62) * (f > KLEBT - 3 && f < KLEBT + 5 ? 0.2 : 1) : 0, x = X0 + frei + br * (i + 0.5), sx = br / K, h = K * mische(1, 1.12, Math.sin(Math.PI * klemm(u * 1.1, 0, 1)));
      let c = kiste(-br / 2 + 1, -h, br - 2, h, WEISS, 5);
      if (sx > 0.3) c += `<g transform="scale(${r1(Math.max(sx, 0.05) * 100) / 100} 1)">` + GESICHT.miene(0, -h * 0.66, 0.86, S.m[i](f), { mund: 46 }) + "</g>"; else c += strich(`M0,${-h + 26}v12M0,${-h + 62}v20`, 4);
      if (i === WACK && f >= KLEBT) c += kiste(-24 * Math.min(1, sx * 1.4), -h + 6, 48 * Math.min(1, sx * 1.4), 15, GRUEN, 4);
      kl += `<g transform="translate(${r1(x + zit)} ${T}) rotate(${r1(wk)} ${wk > 0 ? r1(br / 2) : r1(-br / 2)} 0)">${c}</g>`;
    }
    /* ein Klotz mit einer mittleren Miene, der grüne Streifen ist abgesprungen */
    const ZIEL = [700, 470], ex = mische(X0 + K / 2, ZIEL[0], hoch), ey = mische(T, ZIEL[1] + 60, hoch) - 40 * Math.sin(Math.PI * hoch);
    const wi = f > AUF + 6 ? 0.9 * Math.sin(f * 0.62) : 0, einer = () => kiste(-K / 2, -K, K, K, WEISS, 6) + strich(Array.from({ length: 9 }, (_, i) => `M${r1(-K / 2 + K * (i + 1) / 10)},${-K + 4}v${7 + (i % 3) * 3}M${r1(-K / 2 + K * (i + 1) / 10)},-4v${-6 - (i % 2) * 4}`).join(""), 2.6) + GESICHT.miene(0, -K * 0.62, 0.98, S.e(f), { mund: 42 });
    s += kl; if (eins && hoch < 0.02) s += gedreht(ex + zit, ey, wi, einer(), mische(1, 1, 0), 1 + feder(f - AUF, 0.06, 0.8, 5));
    s += kiste(backe + zit, T - 196, 70, 198, INK, 6) + strich(`M${backe + 52 + zit},${T - 176}V${T - 20}`, 5, WEISS);
    /* Kurbel mit Hand */
    const kv = sanft(lin(f, PRESS[0] - 14, 13)) * (1 - sanft(lin(f, PRESS[1] + 2, 12))), kw = -1.2 + (f < AUF ? w : 26 - 12 * sanft(lin(f, AUF, 18))), kx = spX + 98, ky = T - 84, gx = kx + 26 * Math.cos(kw), gy = ky + 104 * Math.sin(kw);
    s += strich(`M${kx - 8},${ky}L${r1(gx)},${r1(gy)}`, 26) + strich(`M${kx - 8},${ky}L${r1(gx)},${r1(gy)}`, 14, WEISS) + ring(kx - 8, ky, 15, INK, 0);
    const knauf = kiste(gx - 14, gy - 18, 96, 36, INK, 5); s += kv > 0 ? bei(gx + 30 + 600 * (1 - kv), gy + 340 * (1 - kv), S.k.ganz) + bei(600 * (1 - kv) * 0, 0, knauf) + bei(gx + 30 + 600 * (1 - kv), gy + 340 * (1 - kv), S.k.vorn) : knauf;
    /* Ergebnis passt in die Hand */
    if (f >= HEBT - 14) { const an = sanft(lin(f, HEBT - 14, 14)), hx = mische(-760, ex - 84, an), hy = mische(T + 330, ey - 34, an); s += bei(hx, hy, S.o.ganz); if (hoch >= 0.02) s += gedreht(ex, ey + 4, wi, einer()); }
    /* Der grüne Streifen: erst aufgeklebt, am Ende weiß niemand wohin */
    const streif = (x, y, d = 0) => gedreht(x, y, d, kiste(-24, -8, 48, 15, GRUEN, 4)), wx = X0 + frei + K * (WACK + 0.5) + 3;
    if (f < KLEBT + 22) { const v = sanft(lin(f, KLEBT - 22, 20)) * (1 - sanft(lin(f, KLEBT + 5, 15))), x = wx + 360 * (1 - v), y = T - K + 13 + 420 * (1 - v); if (v > 0) { if (f < KLEBT) s += streif(x, y); s += bei(x + 4, y + 13, S.z); } }
    if (f >= PRESS[1] - 20) {
      const n = f - PRESS[1] + 20, v = lin(n, 0, 16), lx = 610, ly = T - 8; if (n < 34) s += streif(mische(X0 + 90, lx, v), mische(T - 130, ly, v * v) - 190 * Math.sin(Math.PI * v) * 0.8, 400 * v + 0);
    }
    if (f >= PRESS[1] + 14) { const st = [[PRESS[1] + 14, [1400, 1300]], [HEBT - 2, [610, T - 6]], [HEBT + 3, [610, T - 6]], ...SUCH.map(([t, dx, dy]) => [t + 8, [ZIEL[0] + dx + 50, ZIEL[1] - 10 + dy]]), [246, [ZIEL[0] + 116, ZIEL[1] - 34]]], [x, y] = lauf(f, st); s += (f >= PRESS[1] + 14 && f < HEBT ? streif(610, T - 8) : streif(x, y, 6 * Math.sin(f * 0.3))) + bei(x + 4, y + 13, S.z); }
    if (f >= PRESS[1] - 4 && f < PRESS[1] + 5) s += schlag(f - PRESS[1] + 4, X0 + K / 2, T - K / 2, 110, 9, -3, -0.1, 40, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1177 Muscheln im Sandhaufen ---------------------------------------- */
const p117muscheln = (() => {
  const B = 930, G = 4.4, FX = 900, SIEBX = 1130, SIEBY = 640, HX = 330, BAND = [1210, 520], BY = 800, FUND = [[40, 0], [104, 1], [160, 2]], REGAL = 1560, ZOOM = 186, ROLLT = 226;
  /* drei Muschelformen, Ursprung unten in der Mitte */
  const faecher = (s, fill = WEISS, w = 5) => form(`M${r1(-9 * s)},0L${r1(-34 * s)},${r1(-30 * s)}Q${r1(-34 * s)},${r1(-62 * s)} 0,${r1(-64 * s)}Q${r1(34 * s)},${r1(-62 * s)} ${r1(34 * s)},${r1(-30 * s)}L${r1(9 * s)},0Z`, fill, w) + strich([-20, 0, 20].map(x => `M0,${r1(-5 * s)}L${r1(x * s)},${r1((x ? -52 : -56) * s)}`).join(""), w * 0.75);
  const spitz = (s, w = 5) => form(`M${r1(-14 * s)},0Q${r1(-34 * s)},${r1(-20 * s)} 0,${r1(-78 * s)}Q${r1(34 * s)},${r1(-20 * s)} ${r1(14 * s)},0Z`, WEISS, w) + strich([[-16, 22], [-26, 15], [-40, 11], [-54, 7]].map(([y, b]) => `M${r1(-b * s)},${r1(y * s)}Q0,${r1((y + 10) * s)} ${r1(b * s)},${r1((y - 5) * s)}`).join(""), w * 0.75);
  const schnecke = (s, w = 5) => form(`M${r1(-34 * s)},0Q${r1(-44 * s)},${r1(-54 * s)} ${r1(2 * s)},${r1(-56 * s)}Q${r1(40 * s)},${r1(-52 * s)} ${r1(36 * s)},${r1(-16 * s)}L${r1(48 * s)},0Z`, WEISS, w) + strich(`M${r1(14 * s)},${r1(-24 * s)}q${r1(-8 * s)},${r1(-14 * s)} ${r1(-20 * s)},${r1(-4 * s)}q${r1(-4 * s)},${r1(18 * s)} ${r1(16 * s)},${r1(16 * s)}q${r1(26 * s)},${r1(-6 * s)} ${r1(16 * s)},${r1(-32 * s)}`, w * 0.75);
  const ART = [s => faecher(s), s => spitz(s), s => schnecke(s)];
  const klein = (i, s, w) => i % 3 === 0 ? faecher(s, WEISS, w) : i % 3 === 1 ? spitz(s, w) : schnecke(s, w);
  const podest = (x, h) => kiste(x - 52, B - h, 104, h - 6, WEISS, 5) + kiste(x - 64, B - h - 20, 128, 22, INK, 4);
  return film("p117m", 268, function (f, R, S) {
    const [cx, cy, k] = lauf(f, [[0, [960, 560, 1.04]], [24, [1080, 580, 1.2]], [FUND[0][0] + 8, [1120, 540, 1.45]], [84, [1200, 560, 1.3]], [118, [1000, 570, 1.12]], [ZOOM - 14, [980, 560, 1.08]], [ZOOM + 12, [420, 600, 1.9]], [ROLLT - 8, [440, 640, 1.9]], [ROLLT + 16, [760, 640, 1.36]], [260, [928, 565, 1.0]]]); sicht(k);
    let s = NATUR.wolke(300, 170, 220, { form: 0 }) + NATUR.wolke(1230, 130, 170, { form: 2 }) + steg(-20, 1880, B - 100, B + 60, 60, 24);
    /* Haufen hinter dem Rücken der Figur, wächst die ganze Zeit */
    const u = 0.12 + 0.88 * Math.pow(lin(f, 6, ZOOM + 10), 0.8), hh = 560 * u, hb = 330 * (0.42 + 0.58 * u), kuppe = [HX, B - hh];
    const rand = `M${HX - hb},${B}Q${r1(HX - hb * 0.5)},${r1(B - hh * 0.36)} ${r1(HX - 26)},${r1(B - hh + 8)}Q${HX},${r1(B - hh - 8)} ${r1(HX + 26)},${r1(B - hh + 8)}Q${r1(HX + hb * 0.5)},${r1(B - hh * 0.36)} ${HX + hb},${B}Z`;
    s += form(rand, WEISS, 6) + `<clipPath id="p117mc"><path d="${rand}"/></clipPath><g clip-path="url(#p117mc)">` + ohne(HX - 400, B - 620, 800, 640, R);
    for (let i = 0; i < 120; i++) { const y = B - 8 - 560 * ((i * 0.5698) % 1), x = HX - 320 + 640 * ((i * 0.7549) % 1); s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${2 + i % 3}" fill="${INK}"/>`; }
    for (let i = 0; i < 40; i++) { const h = 24 + 510 * Math.pow((i * 0.5698 + 0.2) % 1, 1.4), br = 300 * Math.pow(1 - h / 600, 1.25) * 0.84, x = HX + br * (((i * 0.7549 + 0.3) % 1) * 2 - 1), y = B - h; if (h > hh - 46) continue; const da = sanft(lin(hh - 46 - h, 0, 30)); s += gedreht(x, y, (i * 53) % 90 - 45, klein(i, (0.36 + (i % 4) * 0.05) * da, 3.6)); }
    s += "</g>";
    /* es glänzt darin */
    const gl = [[-90, 130], [60, 210], [-20, 330], [120, 90], [-150, 60], [20, 420], [-60, 240]]; gl.forEach(([dx, h], i) => { if (h > hh - 70) return; const n = (f + i * 19) % 46, q = n < 14 ? Math.sin(Math.PI * n / 14) : 0; if (q > 0.05) { const x = HX + dx, y = B - h - 24, a = 24 * q; s += form(`M${r1(x)},${r1(y - a)}Q${x},${y} ${r1(x + a)},${r1(y)}Q${x},${y} ${r1(x)},${r1(y + a)}Q${x},${y} ${r1(x - a)},${r1(y)}Q${x},${y} ${r1(x)},${r1(y - a)}Z`, WEISS, 4); } });
    /* Förderband unter dem Sieb bis zum Haufen */
    const bx0 = HX + 34, by0 = 330, zug = f * 5;
    s += kiste(700, 640, 22, B - 650, INK, 4) + kiste(1230, BY, 22, B - BY - 10, INK, 4);
    const band = [[bx0, by0], [1000, BY - 20], [1290, BY - 20], [1290, BY + 18], [985, BY + 18], [bx0 - 12, by0 + 36]]; s += eck(band, WEISS, 6);
    const pfad = q => { const L1 = 290, L2 = Math.hypot(1000 - bx0, BY - 20 - by0); const d = q; return d < L1 ? [1290 - d, BY - 20] : [mische(1000, bx0, (d - L1) / L2), mische(BY - 20, by0, (d - L1) / L2)]; }, LG = 290 + Math.hypot(1000 - bx0, BY - 20 - by0);
    let rollen = ""; for (const q of [40, 200, 380, 560, 740, 900]) { const p = pfad(q); rollen += ring(p[0] - 4, p[1] + 19, 13, INK, 0) + strich(`M${r1(p[0] - 4)},${r1(p[1] + 19)}l${r1(-9 * Math.cos(f * 0.3))},${r1(9 * Math.sin(f * 0.3))}`, 4, WEISS); } s += rollen;
    for (let i = 0; i < 60; i++) { const q = (i * LG / 60 + zug) % LG; if (q < 90) continue; const p = pfad(q); s += i % 9 === 4 ? gedreht(p[0], p[1] - 2, (i * 40) % 60 - 60, klein(i, 0.36, 3.6)) : `<circle cx="${r1(p[0])}" cy="${r1(p[1] - 6 - (i % 3) * 5)}" r="${3 + i % 3}" fill="${INK}"/>`; }
    for (let i = 0; i < 14; i++) { const v = (i / 14 + f * 0.09) % 1, y = mische(by0 - 6, kuppe[1], v * v); if (kuppe[1] > by0) s += `<circle cx="${r1(bx0 - 14 - 16 * v + (i % 3) * 7)}" cy="${r1(y)}" r="${3 + i % 2}" fill="${INK}"/>`; }
    /* Ausstellung */
    const PL = [[1430, 150], [1590, 220], [1750, 150]]; for (const [x, h] of PL) s += podest(x, h);
    /* Rohr mit Sand */
    s += eck([[SIEBX - 40, -300], [SIEBX + 40, -300], [SIEBX + 40, 236], [SIEBX - 40, 236]], WEISS, 6) + kiste(SIEBX - 54, 228, 108, 28, INK, 5);
    const wackel = 15 * Math.sin(f * 0.75) * (1 - sanft(lin(f, ZOOM + 30, 12))), sx = SIEBX + wackel;
    for (let i = 0; i < 46; i++) { const v = (i / 46 + f * 0.1) % 1; s += `<circle cx="${r1(SIEBX - 26 + (i * 23.7) % 52)}" cy="${r1(mische(258, SIEBY - 26, v * v * 0.6 + v * 0.4))}" r="${3 + i % 3}" fill="${INK}"/>`; }
    for (let i = 0; i < 40; i++) { const v = (i / 40 + f * 0.13) % 1; s += `<circle cx="${r1(sx - 76 + (i * 37.3) % 152)}" cy="${r1(mische(SIEBY + 22, BY - 26, v))}" r="${2.5 + i % 3}" fill="${INK}"/>`; }
    for (let i = 0; i < 2; i++) { const v = (i / 2 + f * 0.035) % 1; s += gedreht(sx - 40 + i * 74, mische(SIEBY + 40, BY - 22, v * v), f * 7 + i * 90, klein(i, 0.34, 3.6)); }
    /* Muschel im Sieb, wird bewundert und ausgestellt */
    let inn = "", hand = null; FUND.forEach(([t, a], i) => { const n = f - t, p = PL[i], dau = i === 0 ? 40 : 28; if (n < -14) return; const q = [sx + 10, SIEBY - 14]; if (n < 0) inn += bei(q[0], q[1] + 24 * (1 - lin(n, -14, 12)), gedreht(0, 0, 8 * Math.sin(f * 0.75), ART[a](0.94))); else if (n >= dau) s += bei(p[0], B - p[1] - 20, gedreht(0, 0, 0, i === 0 ? faecher(1.1, GRUEN) : ART[a](1.05))) ; else hand = [i, n, dau]; });
    /* Figur mit Rücken zum Haufen */
    const P = { wer: "strohhut", x: FX, y: B - 12, g: G, blick: 90, saat: 4 };
    const best = f >= FUND[0][0] + 6 && f < 70 || f >= FUND[1][0] + 5 && f < 124 || f >= FUND[2][0] + 5 && f < 180;
    Object.assign(P, best ? { ...MIENE.staunt, mund: "o", seh: [0.9, -0.2] } : miene(f, [[0, "ruhig", { mund: "laecheln", seh: [0.8, 0.4] }], [70, "froh", { seh: [0.8, 0] }], [84, "ruhig", { mund: "laecheln", seh: [0.8, 0.4] }], [180, "froh", { seh: [0.8, 0] }], [200, "froh", { augen: "punkt", mund: "laecheln", seh: [0.9, 0] }], [ROLLT + 14, "ruhig", { mund: "laecheln", brauen: "hoch", seh: [0.9, 0] }]]));
    const gr = [sx - 100, SIEBY + 6]; P.lehne = 6 + 2 * Math.sin(f * 0.75) * (wackel ? 1 : 0); P.arme = [{ zu: gr, hand: "faust", haelt: true, lage: "vorn" }, { zu: [gr[0] + 8, gr[1] - 6], hand: "faust", haelt: true }];
    let vor = "";
    if (hand) { const [i, n, dau] = hand, m = [FX + 152, B - 12 - 73 * G], a = sanft(lin(n, 0, 9)), q = [sx + 10, SIEBY - 14], ab = sanft(lin(n, dau - 12, 12)), z = [PL[i][0], B - PL[i][1] - 20]; const pos = [mische(mische(q[0], m[0], a), z[0], ab), mische(mische(q[1], m[1], a), z[1], ab) - 260 * Math.sin(Math.PI * ab) * 0.8]; const h = [Math.min(pos[0], FX + 146), ab > 0 ? mische(m[1] + 10, SIEBY, ab) : pos[1] + 6]; P.arme[0] = { zu: h, hand: ab > 0.1 ? "offen" : "faust", haelt: ab < 0.1, lage: "vorn" }; vor = gedreht(pos[0], pos[1], 360 * ab * (i === 1 ? 1 : 0), i === 0 ? faecher(1.05, GRUEN) : ART[FUND[i][1]](1)); if (a >= 1 && ab === 0) vor += strahlen(pos[0], pos[1] - 34, 56, 76, 10, 5, f * 0.03); }
    /* Sieb */
    const sieb = inn + eck([[sx - 104, SIEBY - 34], [sx + 104, SIEBY - 34], [sx + 92, SIEBY + 16], [sx - 92, SIEBY + 16]], WEISS, 6) + strich(Array.from({ length: 11 }, (_, i) => `M${r1(sx - 80 + i * 16)},${SIEBY - 18}v26`).join("") + `M${sx - 90},${SIEBY - 5}H${sx + 90}`, 3.5);
    s += sieb + stelle(P).svg + vor;
    /* Eine kleine Muschel rollt herunter und stößt an die Ferse */
    if (f >= ROLLT - 14) { const v = lin(f, ROLLT - 14, 30), q = v * v * (3 - 2 * v) * 0.4 + v * 0.6, x = mische(HX + 60, FX - 74, q), y = q < 0.45 ? mische(B - 400, B - 40, Math.pow(q / 0.45, 1.3)) : B - 14 - Math.abs(Math.sin((q - 0.45) * 12)) * 26 * (1 - q); s += gedreht(x, y - 14, v < 1 ? v * 720 - 20 : -20 + feder(f - ROLLT - 16, 14, 0.7, 5), bei(0, 16, faecher(0.5, WEISS, 4.5))); if (f >= ROLLT + 16 && f < ROLLT + 24) s += schlag(f - ROLLT - 16, FX - 60, B - 40, 34, 5, 2.4, 4, 24, 5); }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1178 Ecke Himmel --------------------------------------------------- */
const p117himmel = (() => {
  const T = 800, G = 5, FO = [110, 130, 900, 620], LEUTE = [["bob-mit-pony", 1230], ["halbglatze", 1470], ["grau-gewellt", 1710]], RUF = [22, 78, 130], LEGT = [44, 98, 148], REST = 182, NICKT = 202, SIEGEL = 222;
  /* Abdeckungen: x, y, b, h im Foto */
  const ZETTEL = [[-14, 372, 420, 262], [392, 306, 522, 328], [-14, 130, 640, 262], [-22, -22, 664, 226]];
  const foto = R => {
    const [x, y, b, h] = FO, u = y + h; let s = `<clipPath id="p117hf"><rect x="${x}" y="${y}" width="${b}" height="${h}"/></clipPath>` + kiste(x - 34, y - 34, b + 68, h + 68, INK, 5) + kiste(x - 10, y - 10, b + 20, h + 20, WEISS, 4) + ohne(x, y, b, h, PAPIER) + `<g clip-path="url(#p117hf)">`;
    s += NATUR.wolke(x + 780, y + 128, 170, { form: 1 }) + NATUR.wolke(x + 300, y + 90, 130, { form: 2 });
    /* bröckelndes Haus mit Kran */
    s += eck([[x + 70, u - 250], [x + 70, y + 250], [x + 120, y + 210], [x + 150, y + 262], [x + 210, y + 190], [x + 262, y + 230], [x + 300, y + 200], [x + 300, u - 250]], WEISS, 5) + [0, 1, 2].map(i => kiste(x + 94 + i * 68, y + 284, 40, 56, i === 1 ? WEISS : INK, 4)).join("") + strich(`M${x + 162},${y + 284}l40,56M${x + 202},${y + 284}l-40,56M${x + 210},${y + 190}l-14,60l18,30l-12,50`, 4);
    s += strich(`M${x + 420},${u - 240}V${y + 70}H${x + 180}M${x + 420},${y + 70}H${x + 590}M${x + 420},${y + 30}L${x + 200},${y + 70}M${x + 420},${y + 30}L${x + 580},${y + 70}M${x + 420},${y + 70}V${y + 30}`, 8) + strich(`M${x + 226},${y + 70}V${y + 128}`, 4) + ring(x + 226, y + 148, 24, INK, 0) + kiste(x + 560, y + 66, 40, 44, INK, 4);
    /* Straße mit Loch und Schranke, überfüllte Tonnen */
    s += eck([[x - 10, u - 250], [x + b + 10, u - 250], [x + b + 10, u + 10], [x - 10, u + 10]], WEISS, 5) + strich(`M${x},${u - 214}H${x + b}`, 4);
    for (const [i, dx] of [[0, 40], [1, 160], [2, 280]]) s += eck([[x + dx + 6, u - 30], [x + dx - 4, u - 150], [x + dx + 96, u - 150], [x + dx + 84, u - 30]], i === 1 ? INK : WEISS, 5) + gedreht(x + dx + 40, u - 168, -16 + i * 9, kiste(-54, -10, 108, 18, WEISS, 5)) + eck([[x + dx + 10, u - 176], [x + dx + 24, u - 222], [x + dx + 58, u - 206], [x + dx + 84, u - 226], [x + dx + 88, u - 180]], WEISS, 5) + strich(`M${x + dx + 30},${u - 200}l16,12l18,-10`, 4);
    s += eck([[x + 480, u - 60], [x + 520, u - 124], [x + 640, u - 146], [x + 780, u - 120], [x + 830, u - 66], [x + 760, u - 30], [x + 560, u - 24]], INK, 5) + strich(`M${x + 520},${u - 124}l-30,-26M${x + 780},${u - 120}l40,-22M${x + 830},${u - 66}l44,6`, 5);
    s += kiste(x + 540, u - 236, 18, 100, WEISS, 5) + kiste(x + 780, u - 236, 18, 100, WEISS, 5) + kiste(x + 520, u - 250, 300, 44, WEISS, 5) + [0, 1, 2, 3].map(i => eck([[x + 540 + i * 74, u - 206], [x + 570 + i * 74, u - 250], [x + 602 + i * 74, u - 250], [x + 572 + i * 74, u - 206]], INK, 0)).join("");
    return s + "</g>" + strich(`M${x},${y}H${x + b}V${y + h}H${x}Z`, 5);
  };
  return film("p117h", 268, function (f, R, S) {
    if (!S.f) { const h = q => handZeichnen({ x: 0, y: 0, arm: 2600, strich: 6.5, ...q }); S.h = h({ haltung: "flach", ansicht: "ruecken", an: "mitte", links: true, dreh: 40, g: 0.6 }).ganz; S.d = h({ haltung: "zeigt", ansicht: "ruecken", an: "zeigefinger", links: true, dreh: 20, g: 0.56 }).ganz; S.f = foto(R); }
    const [cx, cy, k] = lauf(f, [[0, [960, 540, 1]], [16, [960, 540, 1]], [RUF[0] + 12, [860, 560, 1.16]], [LEGT[0] + 20, [880, 550, 1.12]], [RUF[1] + 6, [1010, 540, 1.1]], [LEGT[1] + 14, [980, 540, 1.1]], [LEGT[2], [900, 520, 1.14]], [REST + 6, [780, 470, 1.4]], [NICKT, [1130, 520, 1.16]], [SIEGEL - 8, [1060, 520, 1.12]], [256, [960, 530, 1.02]]]); sicht(k);
    let s = strich("M560,-100V96M-200,900H2200", 4) + S.f;
    /* Zettel: jeder deckt weg, was gerade gestört hat */
    const ab = [...LEGT, REST - 12]; let hand = "";
    ZETTEL.forEach(([x, y, b, h], i) => { const v = sanft(lin(f, ab[i] - 15, 15)); if (v <= 0) return; const nach = 1 - v, zx = FO[0] + x - 900 * nach, zy = FO[1] + y + 420 * nach, dr = -9 * nach + [-1, 1.2, 0.6, -0.8][i]; s += gedreht(zx + b / 2, zy + h / 2, dr, kiste(-b / 2, -h / 2, b, h, WEISS, 6) + kiste(-b / 2 + 14, -h / 2 - 12, 60, 24, WEISS, 4) + kiste(b / 2 - 74, -h / 2 - 12, 60, 24, WEISS, 4)); const w = sanft(lin(f, ab[i] + 6, 13)); hand += w < 1 ? bei(zx + b * 0.42 - 900 * w, zy + h * 0.56 + 460 * w, S.h) : ""; if (f >= ab[i] && f < ab[i] + 7) hand += schlag(f - ab[i], zx + b * 0.42, zy + h * 0.5, 130, 8, -2.6, 0.4, 34, 5); });
    /* drei Leute am Tisch */
    const ruhe = [0, 1, 2].map(i => f >= [LEGT[0] + 10, LEGT[1] + 10, REST + 2][i]);
    let leute = ""; LEUTE.forEach(([wer, x], i) => {
      const auf = [RUF[0], RUF[1], RUF[2]][i], rauf = sanft(lin(f, auf, 9)) * (1 - sanft(lin(f, [LEGT[0], LEGT[1], LEGT[2]][i] + 8, 9))), P = { wer, x, y: T + 158, g: G, blick: 270, saat: 3 + i * 4 };
      Object.assign(P, miene(f, [[0, ["ernst", "ruhig", "ruhig"][i], { mund: ["runter", "gerade", "gerade"][i], seh: [0.8, -0.2] }], [auf - 6, "ernst", { mund: "runter", seh: [0.8, i === 2 ? -0.5 : 0.2] }], [auf + 6, "ruft", { seh: [0.8, i === 2 ? -0.5 : 0.2], mund: i === 1 ? "warnen" : "sprechen" }], [[LEGT[0], LEGT[1], LEGT[2]][i] + 6, "ruhig", { mund: "laecheln", seh: [0.8, -0.2] }], [i === 2 ? LEGT[2] + 6 : 400, "ernst", { mund: "schief", seh: [0.8, -0.4] }], [NICKT - 14, "ruhig", { mund: "laecheln", seh: [0.8, -0.5] }], [NICKT, "froh", { mund: "laecheln" }], [SIEGEL + 8, "froh", { augen: "punkt", mund: "laecheln", seh: [0.8, -0.4] }]]));
      const nk = f > NICKT && f < NICKT + 44 ? Math.max(0, Math.sin((f - NICKT - i * 3) * 0.42)) * Math.min(1, (NICKT + 44 - f) / 8) : 0; P.kopf = { neig: -21 * nk }; P.lehne = 6 * nk - 3 * rauf;
      const liegt = [x - 100, T - 10], zeigt = [x - 136, T + 158 - 72 * G];
      P.arme = [{ zu: [x - 60, T - 10], hand: "locker", lage: "vorn" }, { zu: punkt(liegt, zeigt, rauf), hand: rauf > 0.4 ? "zeigen" : "offen", lage: "vorn" }];
      leute = stelle(P).svg + leute;
    });
    const tisch = kiste(1040, T, 900, 34, WEISS, 6) + kiste(1070, T + 34, 840, 400, INK, 5) + [1230, 1470, 1710].map(x => kiste(x - 40, T - 26, 70, 26, WEISS, 5) + strich(`M${x - 28},${T - 13}h40`, 3)).join("");
    s += leute + tisch + hand;
    /* Siegel: genehmigt */
    if (f >= SIEGEL - 14) { const v = sanft(lin(f, SIEGEL - 14, 13)) * (1 - sanft(lin(f, SIEGEL + 7, 14))), px = FO[0] + 410, py = FO[1] + 400; if (f >= SIEGEL) { const q = 1 + feder(f - SIEGEL, 0.2, 0.9, 4); s += gedreht(px, py, -6, kiste(-64, -56, 128, 112, GRUEN, 6) + strich("M-32,2L-8,26L36,-26", 15), q); } if (v > 0) s += bei(px - 700 * (1 - v), py + 560 * (1 - v), S.d); if (f >= SIEGEL && f < SIEGEL + 9) s += schlag(f - SIEGEL, px, py, 100, 10, 0, PI2, 36, 6); }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1179 Reißverschluss mit Lücke -------------------------------------- */
const p117verschluss = (() => {
  const M = 960, Y0 = 60, RH = 150, N = 8, FEHLT = 3, ZR = RH / 3, BR = 600, START = 26;
  /* acht Bilder, jede Hälfte steht auf ihrer Seite */
  const bilder = () => [
    form("M-44,-26H34V20Q34,44 10,44H-20Q-44,44 -44,20Z", WEISS, 6) + form("M34,-14H52Q62,-14 62,-2V8Q62,20 50,20H34", "none", 6) + strich("M-20,-52q8,-8 0,-16M8,-52q8,-8 0,-16", 5),
    form("M-46,4V52H46V4Z", WEISS, 6) + eck([[-60, 6], [0, -52], [60, 6]], INK, 6) + kiste(-13, 20, 26, 32, WEISS, 5),
    form("M-60,0Q-56,-52 0,-52Q56,-52 60,0Q46,-14 30,0Q16,-14 0,0Q-16,-14 -30,0Q-46,-14 -60,0Z", INK, 5) + strich("M0,0V38Q0,54 14,54Q26,54 26,42", 6) + strich("M0,-52V-62", 6),
    ring(0, 0, 50, WEISS, 6) + strich("M0,0V-32M0,0L22,14M0,-44V-38M0,44V38M-44,0H-38M44,0H38", 6),
    kiste(-58, -36, 116, 74, WEISS, 6) + strich("M-58,-36L0,12L58,-36", 6),
    form("M-14,18H14V52H-14Z", INK, 5) + rundform([[-46, -10], [-30, -46], [0, -58], [30, -46], [46, -10], [30, 18], [0, 26], [-30, 18]], WEISS, 6),
    kiste(-46, -52, 92, 104, INK, 6) + kiste(-32, -38, 64, 40, WEISS, 5) + kiste(-32, 14, 28, 24, WEISS, 4) + kiste(6, 14, 28, 24, WEISS, 4),
    form("M-40,46V-10H40V46Z", WEISS, 6) + strich("M-24,-10V-30Q-24,-54 0,-54Q24,-54 24,-30V-10", 8) + kiste(-7, 8, 14, 24, INK, 4)];
  const zahn = (x, y, li, w) => gedreht(x, y, w, li ? kiste(-12, -10, 28, 20, INK, 0) + ohne(8, -3, 5, 5, WEISS) : kiste(-16, -10, 28, 20, INK, 0) + ohne(-13, -3, 5, 5, WEISS));
  return film("p117r", 268, function (f, R, S) {
    if (!S.b) { S.b = bilder(); S.h = handZeichnen({ x: 0, y: 0, g: 0.6, haltung: "greift", ansicht: "seite", an: "daumen", dreh: -64, arm: 2600, strich: 6.5 }).ganz; }
    /* Schieber: läuft, stockt an der Lücke, läuft weiter */
    const yL = Y0 + (FEHLT + 0.5) * RH, yE = Y0 + (N - 1) * RH + 20, ruck = 98, los = 126;
    const zy = f < ruck ? mische(Y0 - 40, yL - 6, fahrt(f, START, ruck - START, 0.14)) + feder(f - ruck, 10, 0.9, 5) : f < los ? yL - 6 + 9 * Math.abs(Math.sin((f - ruck) * 0.5)) * lin(f, ruck + 4, 6) * (1 - lin(f, los - 5, 5)) : mische(yL - 6, yE, fahrt(f, los, 78, 0.16));
    const versatz = sanft(lin(f, los - 6, 14)) * RH;
    const [cx, cy, k] = lauf(f, [[0, [960, 540, 1]], [START, [960, 420, 1.1]], [52, [930, 480, 1.5]], [72, [930, 500, 1.55]], [ruck, [930, yL + 10, 1.7]], [los, [930, yL + 20, 1.75]], [150, [960, yL + 150, 1.42]], [196, [960, 890, 1.3]], [216, [960, 880, 1.2]], [250, [960, 665, 0.8]]]); sicht(k);
    /* offener Teil: die Hälften weichen aus */
    const weg = y => { const d = Math.max(0, y - zy); return 26 * (1 - Math.exp(-d / 26)) + 150 * (1 - Math.exp(-d * d / 160000)); };
    const oben = Y0 - 60, unten = Y0 + N * RH + 40;
    const seite = li => {
      const v = li ? -1 : 1, rand = [], n = 34, PB = 30; for (let i = 0; i <= n; i++) { const y = mische(oben, unten, i / n); rand.push([M + v * (4 + weg(y)), y]); }
      let d = zieh(rand), g = `<path d="${d}L${ecken([[M + v * (BR + weg(unten)), unten], [M + v * (BR + weg(unten) * 0.9), (oben + unten) / 2], [M + v * BR, oben]]).replace(/ /g, "L")}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(6 * Q)}" stroke-linejoin="round"/>`;
      /* Band am Rand */
      const band = rand.map(p => [p[0] + v * 30, p[1]]); g += strich(zieh(band), 4);
      /* Zeilen: links rückt nach der Lücke alles um eine Zeile hoch, sobald der Schieber zieht */
      for (let i = 0; i < N; i++) {
        const rutsch = li && i > FEHLT ? versatz : 0, eng = li && i === FEHLT ? 1 - 0.0 : 1, y = Y0 + (i + 0.5) * RH - rutsch, falt = li && i === FEHLT ? versatz / RH : 0, x = M + v * (4 + weg(y));
        const y1 = y + RH / 2, x1 = M + v * (4 + weg(y1)); if (i < N) g += strich(`M${r1(x1 + v * 30)},${r1(y1)}H${r1(M + v * (BR + weg(y1) * 0.95))}`, 4);
        if (falt < 1) { const sy = 1 - falt; g += `<clipPath id="p117r${li ? "a" : "b"}${i}"><rect x="${li ? -400 : 0}" y="-75" width="400" height="150"/></clipPath><g transform="translate(${r1(x + v * 33)} ${r1(y - falt * RH * 0.5)}) scale(1.18 ${r1(Math.max(sy, 0.02) * 118) / 100})"><g clip-path="url(#p117r${li ? "a" : "b"}${i})">${bei(0, 0, S.b[i])}</g></g>`; }
        g += kiste(x + v * 120 - (li ? 330 : 0) , y - 24, 330 - 60 * ((i * 3) % 4) / 2, 12, INK, 0).replace(/x="[^"]*"/, `x="${r1(li ? x - 150 - (330 - 60 * ((i * 3) % 4) / 2) : x + 150)}"`) + strich(li ? `M${r1(x - 150)},${r1(y + 10)}h${-150 - (i * 47) % 110}` : `M${r1(x + 150)},${r1(y + 10)}h${150 + (i * 61) % 110}`, 4);
      }
      /* Zähne: drei je Zeile, links fehlt einer */
      for (let i = 0; i < N * 3; i++) { const z = Math.floor(i / 3), lu = li && i === FEHLT * 3 + 1; const rutsch = li && z > FEHLT ? versatz : li && z === FEHLT ? versatz * (i % 3) / 3 : 0, y = Y0 + (i + 0.5) * ZR - rutsch + (li ? 0 : ZR / 2) * 0.5, x = M + v * (4 + weg(y)); if (li && z === FEHLT && versatz > RH * 0.6) continue; if (lu) { g += strich(`M${r1(x - 14)},${r1(y - 15)}h30v30h-30Z`, 4.5).replace(/\/>$/, ` stroke-dasharray="6 7"/>`); continue; } const zu = y < zy - 10; g += zahn(x, y, li, zu ? 0 : (li ? 1 : -1) * 9); }
      return g;
    };
    let s = strich("M-600,120H-60M-600,520H-60M-600,920H-60M1980,120H2600M1980,520H2600M1980,920H2600", 3);
    s += seite(true) + seite(false);
    /* Falte dort, wo die übrige Zeile bleibt */
    if (versatz > 2) { const u = versatz / RH, y = Y0 + FEHLT * RH; s += form(`M${M - 36},${y - 3}Q${M - 200},${r1(y - 34 * u)} ${M - 330},${y - 2}T${M - BR + 4},${y - 2}V${r1(y + 12 * u)}Q${M - 330},${r1(y + 34 * u)} ${M - 240},${r1(y + 10 * u)}T${M - 36},${r1(y + 6 * u)}Z`, WEISS, 5) + strich(`M${M - 90},${y + 3}H${M - 280}M${M - 340},${y + 5}H${M - 500}`, 3.5); }
    /* Schieber mit grünem Griff */
    s += `<g transform="translate(${M} ${r1(zy)})">` + form("M-54,-50H54L62,-6L34,58H-34L-62,-6Z", INK, 6) + kiste(-13, -34, 26, 40, WEISS, 5) + strich("M-36,-34L-42,-6L-24,40M36,-34L42,-6L24,40", 4, WEISS);
    const zug = f > ruck && f < los ? 6 * Math.sin((f - ruck) * 0.5) : 0, griff = kiste(-17, -8, 34, 150 + Math.max(0, zug), GRUEN, 5) + ring(0, 122, 8, WEISS, 4);
    s += griff + "</g>";
    const da = sanft(lin(f, 6, 14)) * (1 - sanft(lin(f, 214, 16))); if (da > 0) s += bei(M + 6 + 900 * (1 - da), zy + 146 - 200 * (1 - da), S.h);
    if (f >= ruck && f < ruck + 9) s += schlag(f - ruck, M, zy, 96, 9, 2.4, 4, 44, 6);
    /* unten bleibt rechts eine halbe Zeile übrig */
    if (f > 232) s += zeichen_(f, M - 330, Y0 + (N - 0.5) * RH - 10);
    return kamera(cx, cy, k, s);
    function zeichen_(f, x, y) { const u = haus(lin(f, 234, 10)); return `<text x="${r1(x)}" y="${r1(y + 40)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${r1(140 * u)}" text-anchor="middle" fill="${INK}">?</text>`; }
  });
})();

Object.assign(EFFEKTE, { p117presse, p117wuerfel, p117lampen, p117baum, p117kurzesbein, p117kloetze, p117muscheln, p117himmel, p117verschluss });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p117wuerfel", [
  ["locken-kurz", "reicht0", 4, 24],
]);
ruhig("p117lampen", [
  ["runde-brille", "hand1", 170, 177],
  ["runde-brille", "reicht0", 174, 180],
  ["runde-brille", "reicht1", 174, 178],
  ["runde-brille", "hand1", 182, 186],
  ["runde-brille", "hand1", 199, 207],
]);
ruhig("p117kurzesbein", [
  ["halbglatze", "hand0", 101, 105],
  ["halbglatze", "hand1", 126, 133],
  ["halbglatze", "reicht0", 191, 193],
  ["halbglatze", "reicht1", 191, 193],
  ["halbglatze", "hand0", 215, 220],
  ["halbglatze", "hand1", 219, 227],
]);
