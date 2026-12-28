/* Metaphern, Paket 116: Schablone, Haus, Taxi und Socke (1160 bis 1169). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1160 Karotte aus Nudeln -------------------------------------------- */
const p116karotte = (() => {
  const B = 960, T = 806, G = 4.6, FX = 610, KX = 742, KY = 664, KR = 52, MX = 1040, MY = 640, DUESE = 1236, FRAGT = 104, KURBEL = 132, AB = 192, DA = 199, TX = 1440;
  const LADUNG = [14, 42, 70];
  const nudel = (art, w = 1) => art === 0 ? form("M-26,-9L22,-9L30,9L-18,9Z", WEISS, 4) + `<ellipse cx="25" cy="0" rx="5" ry="9" fill="${INK}"/>` : art === 1 ? strich("M-32,0q8,-16 16,0t16,0t16,0t16,0", 13) + strich("M-32,0q8,-16 16,0t16,0t16,0t16,0", 6, WEISS) : strich("M-40,0L40,4", 11) + strich("M-39,0L39,4", 4.5, WEISS);
  const LANG = 260;
  /* Karotte aus Nudeln, Spitze rechts bei LANG, Kraut links; bis: so weit ist sie schon heraus */
  const halb = x => 52 * Math.pow(Math.max(0, 1 - x / LANG), 0.62) * (x < 24 ? 0.72 + 0.28 * x / 24 : 1);
  const karotte = () => {
    let s = "", k = "";
    for (const [a, l] of [[-34, 92], [-14, 112], [8, 116], [30, 96]]) { let d = "M0,0"; const n = 7; for (let i = 0; i < n; i++) d += `q${-l / n / 2},${i % 2 ? 13 : -13} ${-l / n},0`; k += `<g transform="translate(6 ${a * 0.5}) rotate(${a})">` + strich(d, 15) + strich(d, 7, GRUEN) + "</g>"; }
    const lin_ = []; for (const q of [-1, -0.66, -0.33, 0, 0.33, 0.66, 1]) { const p = []; for (let i = 0; i <= 12; i++) { const x = 4 + (LANG - 8) * i / 12; p.push([x, q * halb(x) + 2.4 * Math.sin(i * 1.7 + q * 5)]); } lin_.push(kurve(p)); }
    s += form(`M4,-36Q60,-58 ${LANG},0Q60,58 4,36Z`, INK, 6); for (const d of lin_) s += strich(d, 17) + strich(d, 10, WEISS);
    for (const x of [32, 74, 116, 156, 194]) { const h = halb(x) + 7, d = `M${x - 8},${-h}Q${x + 20},0 ${x - 4},${h}`; s += strich(d, 19) + strich(d, 11, WEISS); }
    return k + s;
  };
  const bild = () => bei(66, 14, kiste(-84, -128, 168, 128, WEISS, 5) + form("M-26,-86Q26,-98 62,-40Q0,-34 -34,-62Q-38,-76 -26,-86Z", WEISS, 5) + strich("M-4,-84l8,12M18,-74l6,12M6,-48l8,-9", 3.5) + strich("M-32,-78Q-52,-104 -66,-98M-34,-72Q-58,-82 -70,-72M-34,-66Q-52,-58 -66,-48", 5));
  return film("p116k", 264, function (f, R, S) {
    if (!S.t) { S.t = handZeichnen({ x: 0, y: 0, g: 0.52, haltung: "greift", ansicht: "seite", an: "daumen", dreh: -62, arm: 2600, strich: 6.5 }).ganz; S.k = karotte(); }
    const [cx, cy, k] = lauf(f, [[0, [1100, 545, 1.06]], [40, [1100, 540, 1.08]], [88, [1090, 550, 1.08]], [FRAGT + 8, [850, 600, 1.75]], [KURBEL, [860, 600, 1.75]], [KURBEL + 20, [1180, 620, 1.55]], [AB - 4, [1260, 650, 1.62]], [DA + 8, [1400, 700, 1.9]], [226, [1400, 700, 1.9]], [252, [1090, 640, 1.3]]]); sicht(k);
    let s = steg(120, 1880, B - 50, B + 40, 60, 24);
    /* Kalender: drei Wochen, jeden Tag Nudeln */
    const tage = LADUNG.reduce((a, t) => a + Math.floor(7 * lin(f, t + 2, 22)), 0);
    s += kiste(1386, 262, 392, 226, WEISS, 5) + kiste(1386, 262, 392, 40, INK, 5) + ring(1470, 262, 9, WEISS, 4) + ring(1694, 262, 9, WEISS, 4);
    for (let i = 0; i < 21; i++) { const x = 1408 + (i % 7) * 50, y = 320 + Math.floor(i / 7) * 52; s += kiste(x, y, 44, 44, WEISS, 3) + (i < tage ? strich(`M${x + 7},${y + 24}q5,-13 10,0t10,0t10,0`, 5) : ""); }
    /* Tisch */
    s += kiste(692, T, 1100, 30, WEISS, 6) + kiste(730, T + 30, 34, B - T - 30, INK, 4) + kiste(1720, T + 30, 34, B - T - 30, INK, 4);
    /* Teller */
    const tel = form(`M${TX - 190},${T - 20}H${TX + 190}L${TX + 130},${T - 2}H${TX - 130}Z`, WEISS, 5);
    /* Kurbelwinkel */
    const dreh1 = 0.34 * (klemm(f, 10, 98) - 10) + 0.36 * (klemm(f, KURBEL + 4, AB) - KURBEL - 4), w = -0.6 + dreh1, griff = [KX + KR * Math.cos(w), KY + KR * Math.sin(w)], laeuft = (f > 10 && f < 98) || (f > KURBEL + 4 && f < AB);
    /* Figur, zeigt das Bild */
    const zeig = sanft(lin(f, FRAGT - 8, 14)), P = { wer: "tolle", x: FX, y: B, g: G, blick: 90, saat: 5 };
    Object.assign(P, miene(f, [[0, "ruhig", { mund: "laecheln", seh: [0.5, 0.2] }], [22, "muehe", { seh: [0.6, 0] }], [98, "ruhig", { seh: [0.6, -0.2] }], [FRAGT, "ruft", { seh: [0.6, 0] }], [KURBEL - 4, "ruhig", { mund: "laecheln", brauen: "hoch", seh: [0.7, 0] }], [KURBEL + 18, "muehe", { seh: [0.7, 0] }], [AB + 2, "staunt", { seh: [0.7, 0.2] }], [226, "ratlos", { seh: [0.7, 0.3] }], [240, "ratlos", { seh: [0.5, -0.5] }], [250, "ernst", { mund: "schief", brauen: "hoch", seh: [0.8, 0.1] }]]));
    P.lehne = 4 + (laeuft ? 4 * Math.sin(w + 1) : 0); const hoch = [mische(FX + 60, FX + 124, zeig), mische(B - 150, B - 372 + (f > FRAGT + 6 && f < KURBEL - 6 ? 8 * Math.sin((f - FRAGT) * 0.6) : 0), zeig)];
    P.arme = [{ zu: griff, hand: "faust", haelt: true, lage: "vorn" }, zeig > 0 ? { zu: hoch, hand: "faust", haelt: true } : {}];
    const fig = mit(P, h => zeig > 0.12 ? gedreht(h[1][0], h[1][1] - 6, 8 * (1 - zeig), bild()) : "");
    /* Fleischwolf */
    const satt = 0.13 * LADUNG.reduce((a, t) => a + sanft(lin(f, t + 8, 14)), 0) * (1 - 0.8 * sanft(lin(f, KURBEL + 10, 50))), bebt = f > KURBEL + 4 && f < AB ? 3 * Math.sin(f * 2.4) : laeuft ? 1.2 * Math.sin(f * 1.9) : 0;
    let m = strich(`M${KX},${KY}L${MX - 100},${MY + 10}`, 26) + strich(`M${KX + 4},${KY}L${MX - 100},${MY + 10}`, 12, WEISS);
    m += eck([[MX - 44, MY + 70], [MX + 44, MY + 70], [MX + 60, T - 20], [MX + 96, T - 20], [MX + 96, T], [MX - 96, T], [MX - 96, T - 20], [MX - 60, T - 20]], INK, 5) + kiste(MX - 78, T + 28, 36, 60, INK, 5) + kiste(MX - 92, T + 74, 64, 16, WEISS, 4);
    const by = 1 + satt, r_ = (x, y) => [MX + bebt + (x - MX) * (1 + satt * 0.35), MY + (y - MY) * by];
    /* Nudeln, die fallen; sie verschwinden im Trichter */
    let fall_ = ""; for (const [q, t] of LADUNG.entries()) for (let i = 0; i < 14; i++) { const n = f - t - 2 - i * 1.4; if (n < 0) continue; const y = 214 + 1.6 * n * n + 6 * n, x = MX + 6 + 74 * Math.sin(i * 2.3 + q); if (y < 452) fall_ += gedreht(mische(MX + 30, x, lin(n, 0, 9)), y, i * 47 + n * 13, nudel((i + q) % 3), 0.95); }
    m += eck([r_(MX - 156, 396), r_(MX + 156, 396), r_(MX + 156, 430), r_(MX + 62, MY - 70), r_(MX - 62, MY - 70), r_(MX - 156, 430)], WEISS, 6) + strich(`M${ecken([r_(MX - 156, 430)])}H${r1(r_(MX + 156, 430)[0])}`, 4);
    m += eck([r_(MX - 118, MY - 84), r_(MX + 104, MY - 84), r_(MX + 150, MY - 62), r_(MX + 150, MY + 62), r_(MX + 104, MY + 84), r_(MX - 118, MY + 84), r_(MX - 140, MY + 40), r_(MX - 140, MY - 40)], INK, 5) + strich(`M${ecken([r_(MX - 96, MY - 56)])}H${r1(r_(MX + 70, 0)[0])}M${ecken([r_(MX - 96, MY - 38)])}H${r1(r_(MX + 10, 0)[0])}`, 5, WEISS);
    /* die Karotte kommt mit der Spitze zuerst heraus und fällt */
    const heraus = LANG * 1.36 * lin(f, KURBEL + 12, AB - KURBEL - 12) - 0;
    let kar = ""; const land = [TX - 104, T - 74];
    if (f > KURBEL + 12 && f < AB) kar = `<clipPath id="p116kd"><rect x="${DUESE - 4}" y="${MY - 130}" width="900" height="260"/></clipPath><g clip-path="url(#p116kd)">` + bei(DUESE + heraus - LANG, MY + bebt * 0.8, S.k) + "</g>";
    else if (f >= AB) { const u = lin(f, AB, DA - AB), v = u * u; kar = gedreht(mische(DUESE + 108, land[0], u), mische(MY, land[1] + 8, v) + (f > DA ? -Math.abs(feder(f - DA, 26, 0.42, 7)) : 0), 5 * Math.sin(Math.PI * u) - (f > DA ? feder(f - DA, 5, 0.6, 6) : 0), S.k, 1, f >= DA ? 1 - 0.12 * Math.exp(-(f - DA) / 3) : 1); }
    const duese = kiste(DUESE - 46 + bebt, MY - 72, 40, 144, WEISS, 5) + strich([-48, -24, 0, 24, 48].map(y => `M${DUESE - 38 + bebt},${MY + y}h24`).join(""), 5);
    s += tel + fig.svg + fall_ + m + kar + duese;
    /* eine Nudel springt ab */
    if (f >= DA) { const n = f - DA, x = TX + 110 + Math.min(n, 15) * 11, y = n < 15 ? T - 60 - 15 * n + 1.28 * n * n : T - 8; s += gedreht(x, Math.min(y, T - 9), n < 15 ? n * 27 : 0, nudel(0)); }
    if (f >= DA && f < DA + 9) s += schlag(f - DA, TX, T - 30, 200, 9, -2.9, -0.25, 44, 6);
    /* Kurbel vor der Figur-Hand */
    s += strich(`M${KX},${KY}L${ecken([griff])}`, 20) + strich(`M${KX},${KY}L${ecken([griff])}`, 9, WEISS) + ring(KX, KY, 14, INK, 0);
    s += ring(griff[0], griff[1], 21, WEISS, 5);
    /* große Hand mit der Tüte */
    for (const t of LADUNG) { const v = sanft(lin(f, t - 12, 12)) * (1 - sanft(lin(f, t + 20, 9))); if (v > 0) { const x = MX + 118 + 620 * (1 - v), y = 150 - 170 * (1 - v), n = f - t; s += gedreht(x, y, -112 * v + 4 * Math.sin(n * 1.1) * v, form("M-74,0L-64,-190L-46,-176L-28,-194L-10,-178L8,-194L26,-178L46,-192L64,-178L74,0Z", WEISS, 6) + bei(0, -84, kiste(-46, -36, 92, 72, INK, 0) + strich("M-28,0q7,-17 14,0t14,0t14,0t14,0", 7, WEISS))) + bei(x + 62, y - 26, S.t); } }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1161 Stift über den Blattrand -------------------------------------- */
const p116schablone = (() => {
  const ECK = [[740, 800], [740, 480], [960, 280], [1180, 480], [1180, 800], [740, 800]], L_ = ECK.slice(1).map((p, i) => Math.hypot(p[0] - ECK[i][0], p[1] - ECK[i][1])), SUM = L_.reduce((a, b) => a + b, 0);
  const T1 = 10, N1 = 44, HOCH1 = 58, WEG1 = 68, NEU = 78, LEG = 92, T2 = 106, N2 = 84, HOCH2 = 194, ZIEHT = 214;
  const punkt = u => { let r = klemm(u, 0, 1) * SUM; for (let i = 0; i < L_.length; i++) { if (r <= L_[i]) return [mische(ECK[i][0], ECK[i + 1][0], r / L_[i]), mische(ECK[i][1], ECK[i + 1][1], r / L_[i])]; r -= L_[i]; } return ECK[5]; };
  const spur = u => { if (u <= 0) return ""; let r = klemm(u, 0, 1) * SUM, d = `M${ecken([ECK[0]])}`; for (let i = 0; i < L_.length && r > 0; i++) { d += `L${ecken([r >= L_[i] ? ECK[i + 1] : punkt(u)])}`; r -= L_[i]; } return d + (u >= 1 ? "Z" : ""); };
  const schablone = () => form("M752,788V486L960,297L1168,486V788Z", INK, 4) + `<path d="M892,650H1028V700H892Z" fill="${PAPIER}"/>` + strich("M776,770V494L960,327L1144,494V770Z", 3, WEISS);
  const ZETTEL = [560, 372, 372, 520];
  const toast = () => form("M1096,520Q1078,470 1126,456Q1200,440 1284,456Q1330,470 1310,520V648H1096Z", INK, 5) + form("M1112,512Q1104,480 1136,472Q1200,460 1274,472Q1304,482 1294,512V632H1112Z", WEISS, 4) + strich("M1136,500h10M1262,496h12M1222,520h8M1150,606h12M1236,602h12M1276,566h8M1132,556h7M1210,480h9", 4);
  return film("p116t", 262, function (f, R, S) {
    if (!S.h) { S.h = stifthand({ g: 0.62, dreh_: -26, farbe: GRUEN }); S.l = handZeichnen({ x: 0, y: 0, g: 0.66, haltung: "flach", ansicht: "ruecken", an: "mitte", links: true, dreh: 38, arm: 2600, strich: 6.5 }).ganz; }
    const u1 = fahrt(f, T1, N1, 0.12), u2 = fahrt(f, T2, N2, 0.08);
    const [cx, cy, k] = lauf(f, [[0, [960, 560, 1.22]], [54, [960, 560, 1.22]], [T2, [930, 570, 1.24]], [T2 + 22, [880, 480, 1.7]], [T2 + 40, [1060, 470, 1.95]], [T2 + 58, [1170, 590, 1.95]], [T2 + N2 - 4, [1000, 620, 1.6]], [HOCH2 + 12, [960, 575, 1.24]], [246, [950, 575, 1.2]]]); sicht(k);
    /* Tischplatte in Aufsicht mit Maserung, Tasse */
    let s = strich("M-200,170H2200M-200,960H2200", 4) + strich("M-100,90h420M520,120h300M1300,80h520M60,1030h360M700,1010h260M1180,1040h400M1500,330h260M120,420h220M1540,900h190M90,760h260", 3);
    s += ring(1530, 700, 108, WEISS, 5) + ring(1530, 700, 66, WEISS, 5) + ring(1530, 700, 54, INK, 0) + strich("M1594,680L1650,640", 24) + strich("M1594,680L1648,642", 13, WEISS);
    s += toast();
    /* Blatt eins mit dem fertigen Haus, danach das kleinere */
    const ab1 = sanft(lin(f, WEG1, 12));
    if (ab1 < 1) s += bei(-1500 * ab1, 0, kiste(604, 196, 712, 730, WEISS, 5) + strich(spur(u1), 7));
    const her = sanft(lin(f, NEU, 12)), zug = sanft(lin(f, ZIEHT, 20)), linie = strich(spur(u2), 7);
    if (f >= T2) s += `<clipPath id="p116tt"><path clip-rule="evenodd" d="M-400,-400H2400V1500H-400ZM${ZETTEL[0]},${ZETTEL[1]}V${ZETTEL[1] + ZETTEL[3]}H${ZETTEL[0] + ZETTEL[2]}V${ZETTEL[1]}Z"/></clipPath><g clip-path="url(#p116tt)">${linie}</g>`;
    if (f >= NEU) { const zx = -1000 * (1 - her) - 210 * zug, zy = 30 * zug; s += `<g transform="translate(${r1(zx)} ${r1(zy)}) rotate(${r1(-5 * zug)} ${ZETTEL[0]} ${ZETTEL[1]})">` + kiste(...ZETTEL, WEISS, 5) + `<clipPath id="p116tz"><rect x="${ZETTEL[0]}" y="${ZETTEL[1]}" width="${ZETTEL[2]}" height="${ZETTEL[3]}"/></clipPath><g clip-path="url(#p116tz)">${f >= T2 ? linie : ""}</g></g>`; }
    /* Schablone mit der Hand darauf */
    const weg = f < HOCH1 ? 0 : f < LEG ? sanft(lin(f, HOCH1, 10)) * (1 - sanft(lin(f, LEG - 10, 12))) : sanft(lin(f, HOCH2, 12)), dr = 1.5 * Math.sin(f * 0.6) * (f > T1 && f < T1 + N1 || f > T2 && f < T2 + N2 ? 1 : 0);
    const liegt = svg => bei(-420 * weg, 760 * weg, gedreht(960, 660, -14 * weg, bei(-960, -660, svg), 1 + 0.12 * Math.sin(Math.PI * Math.min(weg, 0.5))));
    if (weg < 1) s += liegt(schablone() + bei(884 + dr, 640, S.l));
    /* das Toastbrot krümelt unter dem Stift */
    const p = f < LEG ? punkt(u1) : punkt(u2), schreibt = (f >= T1 && f < T1 + N1) || (f >= T2 && f < T2 + N2);
    const aufToast = f >= T2 && p[0] > 1150 && p[1] > 470 && p[1] < 640;
    if (f >= T2) for (let i = 0; i < 9; i++) { const y = 480 + i * 18, da = u2 * SUM > L_[0] + L_[1] + L_[2] + (y - 480); if (da) s += ring(1180 + (i % 2 ? 24 : -26) + 9 * Math.sin(i * 5), y + 6 * Math.cos(i * 3), 5 - (i % 3), INK, 0); }
    const hebt = f < T1 + N1 ? 0 : f < T2 ? sanft(lin(f, T1 + N1, 8)) * (1 - sanft(lin(f, T2 - 12, 11))) : sanft(lin(f, T2 + N2, 10)), rauh = aufToast ? 3 * Math.sin(f * 2.6) : 0;
    s += bei(p[0] + rauh + 250 * hebt, p[1] + 90 * hebt, S.h);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1162 Kochen aus dem Gedächtnis ------------------------------------- */
const p116blind = (() => {
  const X = 960, B = 1080, G = 6.4, TH = 806, PX = 1196, FACH = [[742, TH], [812, TH], [882, TH]], TAUSCH = 56, G1 = 14, G2 = 74, G3 = 120, KOST = 160, BUCH = 190;
  const RX = 1440, RY = 470;
  /* Zutaten, Nullpunkt unten Mitte */
  const lauch = () => form("M-13,0L-11,-96H11L13,0Z", WEISS, 5) + strich("M-8,0l-5,12M0,0v14M8,0l5,12", 3.5) + form("M-11,-92L-34,-168L-14,-158L-6,-184L4,-160L22,-182L30,-150L11,-92Z", INK, 4);
  const zwiebel = () => form("M0,-4Q-46,-4 -44,-42Q-40,-74 -6,-84L-2,-108H6L8,-84Q42,-72 44,-42Q44,-4 0,-4Z", WEISS, 5) + strich("M-22,-12Q-34,-46 -4,-82M22,-12Q34,-46 6,-82M0,-6V-80", 3);
  const pfeffer = () => kiste(-20, -62, 40, 62, WEISS, 5) + form("M-20,-62L-14,-98H14L20,-62Z", INK, 5) + strich("M-8,-40h16M-8,-24h16", 3.5);
  const wecker = (f, laut) => { const w = laut ? 7 * Math.sin(f * 2.5) : 0; return `<g transform="rotate(${r1(w)})">` + strich("M-22,-8L-32,4M22,-8L32,4", 9) + ring(-26, -84, 15, INK, 4) + ring(26, -84, 15, INK, 4) + ring(0, -46, 42, WEISS, 7) + strich("M0,-46V-70M0,-46L16,-38", 5) + strich("M0,-92V-104M-10,-104H10", 5) + "</g>"; };
  const topf = () => kiste(PX - 118, TH - 128, 236, 128, INK, 6) + kiste(PX - 150, TH - 104, 34, 20, WEISS, 5) + kiste(PX + 116, TH - 104, 34, 20, WEISS, 5) + strich(`M${PX - 96},${TH - 104}V${TH - 28}`, 6, WEISS);
  const buch = (f, m) => kiste(-58, -214, 116, 214, WEISS, 6) + strich("M-40,-210V-4", 4) + kiste(-22, -196, 66, 48, INK, 4) + form("M-14,-168H36M-8,-176Q11,-196 30,-176", "none", 0) + strich("M-10,-166H32L28,-156H-6ZM11,-190v10", 4, WEISS) + form("M20,0V34L30,24L40,34V0Z", GRUEN, 4) + GESICHT.miene(10, -84, 0.92, m, {});
  return film("p116b", 266, function (f, R, S) {
    if (!S.h) S.h = handZeichnen({ x: 0, y: 0, g: 0.56, haltung: "greift", ansicht: "seite", an: "daumen", dreh: 62, links: true, arm: 2600, strich: 6.5 }).ganz;
    const [cx, cy, k] = lauf(f, [[0, [1060, 620, 1.14]], [30, [1040, 640, 1.2]], [TAUSCH + 4, [900, 690, 1.6]], [G2 + 6, [980, 660, 1.45]], [G3 + 10, [1010, 640, 1.6]], [KOST - 4, [1060, 600, 1.45]], [KOST + 18, [1070, 570, 1.45]], [BUCH + 6, [1400, 390, 2.1]], [BUCH + 26, [1400, 390, 2.1]], [250, [1120, 580, 1.2]]]); sicht(k);
    /* Wand mit Kacheln, Brett, Haken */
    let s = ""; { let d = ""; for (let y = 560; y < 806; y += 62) d += `M200,${y}H1800`; for (let x = 200; x <= 1800; x += 62) d += `M${x},560V806`; s += strich(d, 2); }
    s += kiste(1140, RY, 560, 22, INK, 5) + strich(`M1200,${RY + 22}v34M1640,${RY + 22}v34`, 9);
    for (const [x, h, d] of [[1196, 96, 1], [1274, 124, 0], [1568, 88, 0], [1644, 118, 1]]) s += kiste(x - 32, RY - h, 64, h, WEISS, 5) + kiste(x - 26, RY - h - 18, 52, 18, d ? INK : WEISS, 5) + (d ? strich(`M${x - 18},${RY - h / 2}h36M${x - 18},${RY - h / 2 + 12}h24`, 3.5) : strich(`M${x - 32},${RY - h * 0.6}h64`, 3.5));
    const weckt = f >= G3 + 37, m = GESICHT.mime(["schlaeft"], [[BUCH - 2, 6, ["skeptisch", { bx: -1, by: 0.9 }]], [BUCH + 16, 6, ["muede"]], [BUCH + 24, 8, ["schlaeft"]]], 4)(f);
    s += bei(1420, RY, buch(f, m));
    s += strich("M430,560V410H720V560", 7) + [[480, 0], [560, 1], [640, 2]].map(([x, i]) => strich(`M${x},410V470`, 7) + (i === 0 ? form(`M${x - 28},470H${x + 28}V500Q${x},530 ${x - 28},500Z`, INK, 5) : i === 1 ? kiste(x - 22, 470, 44, 62, WEISS, 5) + strich(`M${x - 8},480V522M${x + 8},480V522`, 4) : kiste(x - 26, 470, 52, 30, INK, 5))).join("");
    /* Wer kocht: Augen verbunden, jeder Griff aus dem Kopf */
    const gang = (ab, von) => { const n = f - ab; if (n < 0 || n > 46) return null; const hin = [von[0], von[1] - 66], oben = [PX - 66, TH - 214], a = sanft(lin(n, 0, 10)), b = sanft(lin(n, 13, 12)), c = sanft(lin(n, 32, 13)); const u = n < 12 ? a : n < 32 ? 1 + b : 2 + c; return { u, hin, oben, hat: n >= 10 && n < (ab === G1 ? 45 : 27), wurf: n - 27 }; };
    const ruhe = [X - 118, TH - 46], lage = f < G2 - 6 ? gang(G1, FACH[2]) : f < G3 - 6 ? gang(G2, FACH[0]) : gang(G3, FACH[1]);
    let L = ruhe; if (lage) { const { u, hin, oben } = lage; L = u <= 1 ? punkt(ruhe, hin, u) : u <= 2 ? [mische(hin[0], oben[0], u - 1), mische(hin[1], oben[1], u - 1) - 120 * Math.sin(Math.PI * (u - 1)) * 0.7] : punkt(oben, ruhe, u - 2); }
    const kost = sanft(lin(f, KOST - 10, 11)) * (1 - sanft(lin(f, KOST + 14, 11))), ruehr = f < KOST - 10 || f > KOST + 25, w = f < 246 ? f * 0.3 : 246 * 0.3, Rr = [mische(PX + 22 + 34 * Math.cos(w), X + 86, kost), mische(TH - 186 + 7 * Math.sin(w), B - 70 * G + 8, kost)];
    const schuettel = 0;
    const P = { wer: "dutt", x: X, y: B, g: G, blick: 0, saat: 6, augen: "zu", brauen: undefined, mund: f < KOST - 2 ? "laecheln" : f < KOST + 12 ? "o" : f < KOST + 24 ? "welle" : "froh", lehne: 0, kopf: { neig: (lage && lage.u < 1.4 ? -5 : 0) + 4 * kost } };
    P.huefte = [lage ? (lage.u < 1.5 ? -3 : 4) * Math.sin(Math.PI * Math.min(lage.u / 2, 1)) : 0, 0];
    P.arme = [{ zu: L, hand: lage && lage.hat ? "faust" : "offen", haelt: !!(lage && lage.hat), lage: "vorn" }, { zu: Rr, hand: "faust", haelt: true, lage: "vorn" }];
    const ding = f < G2 - 6 ? pfeffer() : f < G3 - 6 ? lauch() : wecker(f, false), hoch = f < G2 - 6 ? 16 : f < G3 - 6 ? 50 : 14;
    const gewuerz = f < G2 - 6;   /* der Pfeffer kommt zurück, Lauch und Wecker bleiben im Topf */
    const korn = lage && gewuerz ? 1 : 0, q = stelle(P), kp = q.kopf;
    const ruehrer = gedreht(Rr[0], Rr[1], mische(14, -62, kost), strich("M0,-70V120", 17) + strich("M0,-70V120", 8, WEISS));
    s += q.svg;
    /* Augenbinde */
    { const [hx, hy] = Array.isArray(kp) ? kp : [X + 2, B - 80 * G]; S.kopf = [hx, hy]; const r = 14.4 * G, a = -3.6 * G, b = 3.2 * G, xa = Math.sqrt(r * r - a * a), xb = Math.sqrt(r * r - b * b); s += form(`M${r1(hx + xa)},${r1(hy + a)}l44,-20l-6,24l30,14l-52,4Z`, INK, 4) + form(`M${r1(hx - xa)},${r1(hy + a)}Q${r1(hx)},${r1(hy + a + 12)} ${r1(hx + xa)},${r1(hy + a)}L${r1(hx + xb)},${r1(hy + b)}Q${r1(hx)},${r1(hy + b + 14)} ${r1(hx - xb)},${r1(hy + b)}Z`, INK, 5); }
    /* Herd und Arbeitsplatte verdecken den Körper */
    s += kiste(560, TH, 860, 34, WEISS, 6) + kiste(590, TH + 34, 800, 400, WEISS, 6) + kiste(PX - 150, TH + 60, 300, 220, INK, 5) + strich(`M${PX - 120},${TH + 86}H${PX + 120}`, 7, WEISS) + strich(`M860,${TH + 34}V1240M720,${TH + 70}h40M930,${TH + 70}h40`, 6);
    /* was steht: Lauch, Zwiebel oder Wecker, Pfeffer */
    const im = (ab) => f >= ab + 11; if (!im(G2)) s += bei(FACH[0][0], TH - 12, lauch());
    const t1 = lin(f, TAUSCH - 14, 12), t2 = lin(f, TAUSCH, 12);
    if (f < TAUSCH) s += bei(FACH[1][0], TH, zwiebel());
    if (f >= TAUSCH + 13 && !im(G3)) s += bei(FACH[1][0], TH, wecker(f, false));
    const pf = f - G1; if (pf < 11 || pf > 45) s += bei(FACH[2][0], TH, pfeffer());
    /* Dampf, Wurf in den Topf */
    s += strich([0, 1, 2].map(i => { const p = []; for (let j = 0; j <= 8; j++) p.push([PX - 56 + i * 56 + 8 * Math.sin(j * 0.9 - Math.min(f, 246) * 0.2 + i), TH - 150 - j * 11]); return kurve(p); }).join(""), 4);
    s += ruehrer;
    if (lage && !gewuerz && lage.wurf >= 0 && lage.wurf < 10) { const n = lage.wurf, y = TH - 214 + 90 + 2.6 * n * n; s += `<clipPath id="p116bt"><rect x="0" y="-200" width="1920" height="${TH - 128 + 200}"/></clipPath><g clip-path="url(#p116bt)">` + gedreht(PX - 66 + n * 5, y, n * 9, ding) + "</g>"; }
    const rapp = weckt && f < 246 ? 3 * Math.sin(f * 2.3) : 0; s += bei(rapp, 0, topf());
    if (lage && !gewuerz && lage.wurf >= 9 && lage.wurf < 20) { const n = lage.wurf - 9; for (let i = 0; i < 6; i++) { const a = -2.5 + i * 0.38; s += ring(PX - 40 + Math.cos(a) * 16 * n, TH - 134 + Math.sin(a) * 26 * n + 1.7 * n * n, 9 - (i % 3) * 2, WEISS, 4); } }
    if (weckt && f < 246) { const n = (f - G3) % 12, o = 10 * Math.sin(n / 12 * Math.PI); s += strich([-1, 1].map(q => [0, 1].map(i => { const x = PX + q * (176 + i * 30 + o), h = 30 + i * 16; return `M${r1(x)},${TH - 70 - h}Q${r1(x + q * 22)},${TH - 70} ${r1(x)},${TH - 70 + h}`; }).join("")).join(""), 6); }
    /* Was er hält, liegt vor dem Arm; die Hand davor */
    if (lage && lage.hat) { const n = f - (gewuerz ? G1 : 0), streut = gewuerz && lage.u > 1.75; s += gedreht(L[0], L[1], gewuerz ? 135 * sanft(lin(n, 16, 6)) * (1 - sanft(lin(n, 31, 6))) + (n > 21 && n < 31 ? 10 * Math.sin(n * 1.8) : 0) : 6 * Math.sin(f * 0.5), bei(0, hoch, ding)) + ring(L[0], L[1], 3.4 * G, WEISS, 5); }
    if (gewuerz) { let d = ""; for (let i = 0; i < 12; i++) { const n = f - G1 - 22 - i * 0.8; if (n > 0 && n < 9) d += ring(PX - 14 + 9 * Math.sin(i * 7), TH - 168 + 5 * n, 3.5, INK, 0); } s += d; }
    /* große Hand tauscht */
    if (t1 > 0 && f < TAUSCH + 26) { const v = f < TAUSCH ? sanft(t1) : f < TAUSCH + 13 ? Math.abs(1 - 2 * sanft(lin(f, TAUSCH, 13))) : 1 - sanft(lin(f, TAUSCH + 14, 11)), hx = FACH[1][0] - 760 * (1 - v), hy = TH - 100 - 230 * (1 - v); const traegt = f >= TAUSCH && f < TAUSCH + 13 ? (lin(f, TAUSCH, 13) < 0.5 ? zwiebel() : wecker(f, false)) : ""; s += bei(hx, hy + 100, traegt) + bei(hx, hy, S.h); }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1163 Haus ohne Tür ------------------------------------------------- */
const p116haus = (() => {
  const B = 900, G = 4.1, HX = 960, HB = 520, HH = 420, X0 = 470, W1 = HX - HB / 2 - 52, HAUS = 46, KLOPF = 86, UM = 116, DA2 = 158, TUER = 186, TX = 1500, GEHT = 200, AUF = 222;
  const schluessel = () => ring(0, 0, 13, GRUEN, 5) + ring(0, 0, 4, PAPIER, 3) + strich("M13,0H50M38,0v13M48,0v11", 11) + strich("M13,0H49M38,0v11M48,0v9", 4, GRUEN);
  const haus_ = () => kiste(HX - HB / 2, B - HH, HB, HH, WEISS, 6) + eck([[HX - HB / 2 - 44, B - HH], [HX, B - HH - 220], [HX + HB / 2 + 44, B - HH]], INK, 6) + kiste(HX + 110, B - HH - 220, 56, 130, WEISS, 5) + eck([[HX - HB / 2 - 44, B - HH], [HX, B - HH - 220], [HX + HB / 2 + 44, B - HH]], INK, 6)
    + [-1, 1].map(q => { const x = HX + q * 138; return kiste(x - 66, B - 330, 132, 132, WEISS, 6) + strich(`M${x},${B - 330}v132M${x - 66},${B - 264}h132`, 5) + kiste(x - 78, B - 198, 156, 16, WEISS, 5); }).join("") + strich([[-230, -40], [-150, -86], [-214, -130], [40, -52], [190, -100], [130, -36], [-40, -130], [186, -386], [-228, -376], [20, -372]].map(([a, b]) => `M${HX + a},${B + b}h34M${HX + a + 12},${B + b + 14}h34`).join(""), 3) + ring(HX, B - HH - 92, 32, WEISS, 5) + strich(`M${HX - 32},${B - HH - 92}h64M${HX},${B - HH - 124}v64`, 4);
  const tuer = u => { const w = 176, h = 474, sp = 92 * u; return kiste(TX - w / 2 - 22, B - h - 22, w + 44, h + 22, WEISS, 6) + kiste(TX - w / 2, B - h, w, h, INK, 5) + "@@" + (() => { const l = TX - w / 2, x1 = l + w * (1 - u) - 60 * u, dy = 26 * u; return eck([[l, B - h], [x1, B - h - dy], [x1, B + dy * 0.8], [l, B]], WEISS, 6) + (u < 0.7 ? eck([[mische(l, x1, 0.18), B - h + 40 - dy * 0.2], [mische(l, x1, 0.82), B - h + 40 - dy * 0.8], [mische(l, x1, 0.82), B - 270], [mische(l, x1, 0.18), B - 270]], WEISS, 4) + eck([[mische(l, x1, 0.18), B - 210], [mische(l, x1, 0.82), B - 210], [mische(l, x1, 0.82), B - 40 + dy * 0.5], [mische(l, x1, 0.18), B - 40]], WEISS, 4) : ""); })(); };
  const blase = (x, y, u, was) => u <= 0 ? "" : gedreht(x, y, 0, eck([[-110, -210], [110, -210], [110, -40], [30, -40], [4, 0], [-6, -40], [-110, -40]], WEISS, 6) + bei(0, -58, was), u);
  const zeichenHaus = () => eck([[-52, 0], [-52, -66], [0, -118], [52, -66], [52, 0]], WEISS, 7), zeichenTuer = () => kiste(-32, -124, 64, 122, WEISS, 7) + ring(16, -60, 6, INK, 0);
  const seil = (y, x, f, los) => { const h = -400 * sanft(lin(f, los, 12)); return bei(0, h, strich(`M${x},-900V${y - 46}`, 6) + kiste(x - 20, y - 60, 40, 34, INK, 5) + strich(`M${x},${y - 28}v14q22,4 18,24q-8,18 -28,10`, 8)); };
  return film("p116h", 266, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [600, 610, 1.35]], [24, [610, 600, 1.35]], [HAUS - 2, [860, 560, 1.0]], [66, [860, 560, 1.02]], [KLOPF + 2, [740, 660, 1.55]], [UM - 6, [760, 660, 1.5]], [DA2 - 14, [1140, 590, 1.1]], [TUER, [1200, 570, 1.04]], [AUF, [1240, 590, 1.08]], [250, [1250, 600, 1.12]]]); sicht(k);
    let s = steg(100, 1880, B - 46, B + 60, 60, 24) + [[260, 210, 300, 0], [1180, 110, 240, 1], [1720, 250, 280, 2]].map(([x, y, b, i]) => NATUR.wolke(x + f * 0.35, y, b, { form: i })).join("");
    const fh = f < HAUS ? -900 * (1 - lin(f, HAUS - 14, 14) ** 2) : 0, ft = f < TUER ? -900 * (1 - lin(f, TUER - 13, 13) ** 2) : 0;
    /* Figur */
    const P0 = { wer: "pferdeschwanz", g: G, saat: 5 }, y0 = B + 6, X2 = HX + HB / 2 + 76; let P, hinter = false;
    if (f < 58) { const weg = sanft(lin(f, HAUS - 1, 7)); P = { ...P0, x: X0 - 26 * weg, y: y0, blick: 90, lehne: -9 * weg * (1 - sanft(lin(f, HAUS + 8, 8))) }; }
    else if (f < KLOPF - 4) P = { ...P0, ...wandert(f, { punkte: [[X0 - 26, y0], [W1, y0]], ab: 58, dauer: KLOPF - 4 - 58, g: G, fest: 90 }) };
    else if (f < UM) P = { ...P0, x: W1, y: y0, blick: 90 };
    else if (f < DA2 - 14) { P = { ...P0, ...wandert(f, { punkte: [[W1, y0], [W1 + 60, y0 - 42], [X2 - 60, y0 - 42], [X2, y0]], ab: UM, dauer: DA2 - 14 - UM, g: G, fest: 90 }) }; hinter = true; }
    else if (f < GEHT) P = spiel(f, { ...P0, x: X2, y: y0, blick: 90 }, [[DA2 - 12, 9, { blick: 270 }], [TUER + 2, 9, { blick: 90 }]]);
    else if (f < AUF - 4) P = { ...P0, ...wandert(f, { punkte: [[X2, y0], [X2 + 70, y0 - 40], [TX, y0 - 40]], ab: GEHT, dauer: AUF - 4 - GEHT, g: G, fest: 90 }) };
    else P = { ...P0, x: TX, y: y0 - 6, blick: 0 };
    Object.assign(P, miene(f, [[0, "ruhig", { mund: "laecheln", seh: [0.5, 0] }], [6, "ruft"], [34, "ruhig", { seh: [0.4, -0.9], brauen: "hoch" }], [HAUS, "staunt", { seh: [0.6, -0.3] }], [HAUS + 12, "froh"], [KLOPF, "ruhig", { seh: [0.7, 0.1] }], [KLOPF + 12, "ratlos", { seh: [0.7, 0.3] }], [KLOPF + 22, "ratlos", { seh: [0.7, -0.4] }], [UM, "ernst"], [DA2 - 4, "sorge", { seh: [0.6, 0] }], [DA2 + 6, "ruft"], [TUER - 6, "ruhig", { brauen: "hoch", seh: [-0.4, 0] }], [TUER, "staunt"], [TUER + 14, "froh"], [GEHT, "froh"], [AUF, "froh", { augen: "punkt", mund: "laecheln" }], [AUF + 12, "ruhig", { seh: [-0.9, 0] }], [AUF + 20, "ratlos", { seh: [-0.9, 0] }]]));
    /* Schlüssel in der nahen Hand, tastet die Wand ab */
    const tast = sanft(lin(f, KLOPF - 6, 8)) * (1 - sanft(lin(f, UM - 6, 6))), wo = f < KLOPF + 9 ? [0, 0] : f < KLOPF + 17 ? [0, -86] : [0, 52], um = f < KLOPF + 9 ? 0 : sanft(lin(f, KLOPF + (f < KLOPF + 17 ? 9 : 17), 6)), vorig = f < KLOPF + 17 ? 0 : -86, tipp = 9 * Math.max(0, Math.sin((f - KLOPF) * 0.9));
    const zeigt = f < 58 ? sanft(lin(f, 2, 7)) * (1 - sanft(lin(f, 30, 8))) : f > DA2 - 6 && f < TUER ? sanft(lin(f, DA2 - 4, 7)) * (1 - sanft(lin(f, DA2 + 22, 7))) : 0;
    const traegt = f < AUF - 4;
    if (f >= AUF - 4) P.arme = [{ winkel: [mische(6, 30, sanft(lin(f, AUF + 16, 9))), mische(10, 72, sanft(lin(f, AUF + 16, 9)))], hand: "offen" }, { winkel: [mische(6, 30, sanft(lin(f, AUF + 16, 9))), mische(10, 72, sanft(lin(f, AUF + 16, 9)))], hand: "offen" }];
    else { const naechst = P.blick > 180 || (P.blick > 90 && P.blick < 270) ? 1 : 0, q = P.blick > 180 ? -1 : 1; const halt = { zu: [P.x + q * 74, P.y - 40 * G], hand: "faust", haelt: true, lage: "vorn" }; const A = [{}, {}];
      A[naechst] = tast > 0 ? { von: { zu: halt.zu }, nach: { zu: [W1 + 34 + tipp * 0.3 - 26, B - 236 + mische(vorig, wo[1], um)] }, t: tast, hand: "faust", haelt: true, lage: "vorn" } : halt; if (zeigt > 0) A[1 - naechst] = { von: {}, nach: { winkel: [104, 10], hand: "zeigen" }, t: zeigt, hand: "zeigen" }; if (P.arme && !tast && f >= 58 && zeigt === 0 && (f < KLOPF - 4 || f >= UM)) A[1 - naechst] = P.arme[1 - naechst]; P.arme = A; }
    const nah = P.blick > 180 ? 1 : 0, fig = traegt ? mit(P, h => { const [a, b] = h[P.blick > 180 || (P.blick > 90 && P.blick < 270) ? 1 : 0]; return f > AUF - 10 ? "" : gedreht(a, b, P.blick > 180 ? 180 : -8 * (1 - tast), bei(16, 0, schluessel())); }).svg : stelle(P).svg;
    const auf = sanft(lin(f, AUF - 6, 11));
    const haus1 = f >= HAUS - 14 ? gedreht(HX, B + fh, 0, bei(-HX, -B, haus_()), 1, f >= HAUS ? 1 - 0.05 * Math.exp(-(f - HAUS) / 4) * Math.cos((f - HAUS) * 0.9) : 1) + seil(B - HH - 216 + fh, HX, f, HAUS + 5) : "";
    let tuer1 = ""; if (f >= TUER - 13) { const [a, b] = tuer(auf).split("@@"); const drin = f >= AUF - 4; tuer1 = gedreht(TX, B + ft, 0, bei(-TX, -B, a + (drin ? fig : "") + b + (auf > 0.5 ? bei(TX - 88 + 176 * (1 - auf) - 60 * auf + 8, B - 230, gedreht(0, 0, 90, schluessel(), 0.8)) : ring(TX + 62, B - 220, 9, INK, 0)) ), 1, f >= TUER ? 1 - 0.04 * Math.exp(-(f - TUER) / 4) * Math.cos((f - TUER) * 0.9) : 1) + seil(B - 494 + ft, TX, f, TUER + 5); }
    s += hinter ? fig + haus1 : haus1 + (traegt && f >= GEHT ? fig : ""); s += tuer1; if (!hinter && traegt && f < GEHT) s += fig;
    for (const [t, x, b] of [[HAUS, HX, HB / 2 + 30], [TUER, TX, 120]]) if (f >= t && f < t + 16) s += [-1, 1].map(q => [0, 1, 2].map(i => ring(x + q * (b + (f - t) * (5 + 2 * i)), B - 14 - 20 * i, 26 * Math.sin(Math.PI * lin(f, t, 16)) + 2, WEISS, 4)).join("")).join("");
    if (tast > 0.9 && tipp > 7) s += strich(`M${HX - HB / 2 + 12},${B - 262 + mische(vorig, wo[1], um)}l20,-14M${HX - HB / 2 + 14},${B - 236 + mische(vorig, wo[1], um)}h24M${HX - HB / 2 + 12},${B - 210 + mische(vorig, wo[1], um)}l20,14`, 5);
    s += blase(X0 + 118, B - 420, haus(lin(f, 5, 7)) * (1 - haus(lin(f, 34, 5))), zeichenHaus()) + blase(X2 + 70, B - 440, haus(lin(f, DA2 + 1, 7)) * (1 - haus(lin(f, TUER - 8, 5))), zeichenTuer());
    if (f > KLOPF + 24 && f < UM + 4) s += gedreht(W1 - 90, B - 470, 0, `<text x="0" y="0" font-family="'Space Mono',monospace" font-weight="700" font-size="110" text-anchor="middle" fill="${INK}">?</text>`, haus(lin(f, KLOPF + 24, 6)) * (1 - haus(lin(f, UM - 1, 5))) + 0.001);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1164 Taxi ans Meer -------------------------------------------------- */
const p116taxi = (() => {
  const B = 830, G = 4.4, AB = 26, AN = 200, NACHT = [112, 152], ENDE = 9200, UFER = ENDE + 60, FY = -46;
  /* Weg des Taxis: anfahren, fahren, im Wasser ausrollen */
  const weg = f => { const t = f - AB, n = AN - AB, a = 22, b = 26, v = ENDE / (n - (a + b) / 2); return t <= 0 ? 0 : t < a ? v * t * t / (2 * a) : t < n - b ? v * (t - a / 2) : t < n ? ENDE - v * (n - t) ** 2 / (2 * b) : ENDE; };
  const rad = (x, w) => ring(x, -78, 78, INK, 5) + ring(x, -78, 42, WEISS, 5) + strich([0, 1, 2, 3].map(i => { const a = w + i * Math.PI / 4; return `M${ecken([[x - 38 * Math.cos(a), -78 - 38 * Math.sin(a)]])}L${ecken([[x + 38 * Math.cos(a), -78 + 38 * Math.sin(a)]])}`; }).join(""), 4) + ring(x, -78, 11, INK, 0);
  const haus1 = (x, i) => { const h = 300 + (i * 137) % 260, b = 220 + (i * 53) % 90; let s = kiste(x, B - 40 - h, b, h, i % 4 === 2 ? INK : WEISS, 5), c = i % 4 === 2 ? WEISS : INK; const d = []; for (let y = B - h + 10; y < B - 130; y += 74) for (let q = 0; q < 3; q++) d.push(`M${x + 28 + q * (b - 90) / 2},${y}h34v42h-34z`); s += strich(d.join(""), 4, c); return s + (i % 3 === 0 ? eck([[x - 14, B - 40 - h], [x + b / 2, B - 130 - h], [x + b + 14, B - 40 - h]], i % 4 === 2 ? WEISS : INK, 5) : kiste(x + 30, B - 74 - h, 44, 34, WEISS, 5)); };
  const baum1 = (x, i) => kiste(x - 9, B - 190, 18, 150, INK, 4) + ring(x, B - 250 - (i % 2) * 20, 80 + (i % 3) * 10, WEISS, 5) + strich(`M${x - 30},${B - 270}q20,-26 44,-14M${x - 10},${B - 220}q20,12 40,-6`, 3.5);
  const rad_ = (x, f, i) => { const y = B - 520; let s = form(`M${x - 13},${B - 40}L${x - 6},${y}H${x + 6}L${x + 13},${B - 40}Z`, WEISS, 5); for (let q = 0; q < 3; q++) { const a = f * 0.09 + i + q * PI2 / 3; s += eck([[x, y], [x + 60 * Math.cos(a - 0.12), y + 60 * Math.sin(a - 0.12)], [x + 200 * Math.cos(a), y + 200 * Math.sin(a)], [x + 40 * Math.cos(a + 0.12), y + 40 * Math.sin(a + 0.12)]], WEISS, 5); } return s + ring(x, y, 14, INK, 0); };
  const schirm = x => strich(`M${x},${B + 24}L${x + 26},${B - 330}`, 9) + form(`M${x - 170},${B - 290}Q${x - 90},${B - 470} ${x + 30},${B - 440}Q${x + 160},${B - 420} ${x + 200},${B - 246}Z`, WEISS, 6) + form(`M${x - 52},${B - 276}Q${x - 28},${B - 420} ${x + 30},${B - 440}Q${x + 72},${B - 400} ${x + 78},${B - 262}Z`, INK, 5);
  const geste = (f, ab) => { const n = f - ab; return n < 0 || n > 26 ? 0 : sanft(lin(n, 0, 6)) * (1 - sanft(lin(n, 19, 7))); };
  return film("p116x", 266, function (f, R) {
    const w = weg(f), dunkel = f >= NACHT[0] && f < NACHT[1], faehrt = f > AB && f < AN, X = 900 + w;
    const [ox, cy, k] = lauf(f, [[0, [0, 520, 1.5]], [AB, [0, 520, 1.5]], [56, [90, 520, 0.98]], [92, [60, 520, 1.02]], [NACHT[0] + 4, [20, 510, 1.42]], [NACHT[1] - 4, [20, 510, 1.46]], [AN - 6, [130, 530, 0.94]], [AN + 14, [30, 520, 1.3]], [234, [10, 510, 1.52]], [256, [150, 540, 0.98]]]); sicht(k);
    const cx = X + ox, li = cx - 1050 / k, re = cx + 1050 / k; let s = "";
    s += ohne(li, -400, re - li, B + 360, dunkel ? R : PAPIER);
    /* fern: Wolken oder Mond */
    if (dunkel) s += `<circle cx="${r1(cx + 420 / k)}" cy="210" r="62" fill="${PAPIER}" stroke="${INK}" stroke-width="5"/>`;
    for (let i = 0; i < 5; i++) { const sp = 760, o = w * 0.82, n = Math.floor((li - 900 - o) / sp) + i, x = n * sp + 900 + o + 300; s += NATUR.wolke(x, 190 + 70 * ((n % 3 + 3) % 3), 300, { form: (n % 3 + 3) % 3 }); }
    /* was vorbeizieht: Stadt, Allee, Windräder, Dünen, Meer */
    for (let i = 0; i < 12; i++) { const x = 60 + i * 300; if (x < re && x + 330 > li) s += haus1(x, i); }
    for (let i = 0; i < 8; i++) { const x = 3800 + i * 250; if (x < re + 100 && x + 100 > li) s += baum1(x, i); }
    for (let i = 0; i < 5; i++) { const x = 5900 + i * 420; if (x < re + 210 && x + 210 > li) s += rad_(x, f, i); }
    if (re > 8000) s += form(`M8000,${B - 38}Q8160,${B - 160} 8330,${B - 130}Q8440,${B - 200} 8620,${B - 120}Q8760,${B - 90} 8900,${B - 38}Z`, WEISS, 5) + strich([8110, 8300, 8480, 8590, 8700].map((x, i) => `M${x},${B - 104 - (i % 3) * 22}q-4,-40 -20,-56M${x + 6},${B - 104 - (i % 3) * 22}q2,-46 14,-62M${x + 12},${B - 104 - (i % 3) * 22}q10,-30 26,-40`).join(""), 4);
    /* Straße, am Ende Strand */
    const sand = 8950; s += kiste(li, B - 40, Math.max(0, Math.min(re, sand) - li), 110, WEISS, 5) + strich(Array.from({ length: 40 }, (_, i) => { const x = Math.floor(li / 170) * 170 + i * 170; return x < re && x < sand - 120 && x > li - 100 ? `M${x},${B + 36}h90` : ""; }).join(""), 7) + ohne(li, B + 70, re - li, 800, WEISS) + strich(`M${li},${B + 70}H${Math.min(re, sand)}`, 5);
    if (re > sand) { s += ohne(sand, B - 40, re - sand + 20, 900, WEISS) + strich(`M${sand},${B - 40}Q${sand + 60},${B - 46} ${sand + 120},${B - 34}H${UFER + 150}`, 5) + strich(Array.from({ length: 24 }, (_, i) => `M${sand + 60 + (i * 97) % 760},${B + 16 + (i * 41) % 190}h8`).join(""), 6) + schirm(9420); }
    /* Taxi */
    const wank = faehrt ? 3 * Math.sin(f * 0.9) + 1.6 * Math.sin(f * 2.1) : 0, nick = f >= AN - 24 ? 1.6 * sanft(lin(f, AN - 24, 12)) * (1 - sanft(lin(f, AN + 1, 7))) + 0 : f > AB && f < AB + 20 ? -1.6 * Math.sin(Math.PI * lin(f, AB, 20)) : 0, tief = 26 * sanft(lin(f, AN - 26, 26));
    const wg = Math.max(geste(f, 8), geste(f, 78), geste(f, 126)), pump = 14 * Math.sin(f * 0.75) * wg, frage = sanft(lin(f, 222, 9)), schlaf = f >= 104 && f < 176;
    const innen = q => bei(0, wank, q);
    let c = eck([[-360, -250], [-290, -528], [170, -528], [290, -250]], PAPIER, 6) + strich("M-60,-528V-250", 5);
    c += kiste(-330, -390, 60, 200, INK, 4) + kiste(-20, -390, 54, 200, INK, 4);
    /* Gast hinten, Fahrer vorn */
    const gast = { wer: "melone", x: -214, y: FY, g: G, blick: frage > 0.5 || f < 222 ? 90 : 90, saat: 8, beine: undefined };
    Object.assign(gast, miene(f, [[0, "ernst"], [40, "ruhig", { seh: [-0.4, 0] }], [104, "ruhig", { augen: "zu", mund: "klein" }], [176, "staunt", { seh: [0.6, 0] }], [190, "staunt", { seh: [0.7, 0.3] }], [222, "ratlos", { seh: [0.8, 0] }]]));
    gast.kopf = { neig: schlaf ? 16 + 3 * Math.sin(f * 0.16) : 0 };
    const gz = [gast.x + 134 + pump, FY - 300 + (schlaf ? 12 : 0)];
    gast.arme = [frage > 0 ? { von: {}, nach: { winkel: [42, 96], hand: "offen" }, t: frage, hand: "offen" } : wg > 0 ? { von: {}, nach: { zu: gz }, t: wg, hand: "zeigen" } : {}, {}];
    const dreh = f < AN + 8 ? 90 : 90 + 180 * sanft(lin(f, AN + 8, 12)), fahrer = { wer: "schirmmuetze", x: 96, y: FY, g: G, blick: dreh > 180 ? 270 : dreh > 90 ? Math.round(dreh) : 90, saat: 3 };
    Object.assign(fahrer, miene(f, [[0, "ruhig", { seh: [-0.5, 0] }], [16, "ruhig", { mund: "laecheln", seh: [0.6, 0] }], [NACHT[0], "muehe"], [NACHT[1], "ruhig", { seh: [0.6, 0] }], [AN - 14, "staunt", { seh: [0.6, 0.4] }], [AN + 14, "ratlos", { seh: [0.7, 0] }]]));
    const lenkt = 1 - sanft(lin(f, AN + 6, 8)), lr = [214, -292];
    fahrer.arme = lenkt > 0 ? [{ von: {}, nach: { zu: [lr[0] - 12, lr[1] - 16 + 4 * Math.sin(f * 0.5)] }, t: lenkt, hand: "faust", haelt: true }, { von: {}, nach: { zu: [lr[0] - 6, lr[1] + 14] }, t: lenkt, hand: "faust", haelt: true }] : (u => [{ von: {}, nach: { winkel: [42, 96], hand: "offen" }, t: u, hand: "offen" }, { von: {}, nach: { winkel: [42, 96], hand: "offen" }, t: u, hand: "offen" }])(sanft(lin(f, AN + 18, 9)));
    c += innen(`<clipPath id="p116xk"><rect x="-460" y="-900" width="900" height="790"/></clipPath><g clip-path="url(#p116xk)">` + stelle(gast).svg + stelle(fahrer).svg + "</g>") + strich(`M${lr[0] + 16},${lr[1] - 44}L${lr[0] - 14},${lr[1] + 40}`, 9) + strich(`M${lr[0]},${lr[1]}L${lr[0] + 46},-240`, 7);
    /* Karosserie mit Karoband, Dachlicht */
    c += form("M-470,-90V-214Q-468,-250 -430,-252H300L430,-226Q478,-214 480,-170V-90Z", WEISS, 6) + form("M-470,-90V-120H480V-90Z", INK, 4) + strich("M-374,-252L-298,-536H176L304,-252M-60,-534V-252M-60,-250V-120M-330,-250V-160M250,-250V-120", 6);
    for (let i = 0; i < 26; i++) for (const q of [0, 1]) if ((i + q) % 2) c += ohne(-450 + i * 34, -196 + q * 17, 34, 17, INK); c += strich("M-452,-196H434M-452,-162H434", 3.5);
    c += strich("M-96,-226h-34M214,-226h-34", 8) + kiste(446, -206, 30, 36, WEISS, 5) + kiste(-472, -200, 18, 40, INK, 4) + kiste(-112, -572, 104, 40, GRUEN, 6);
    s += `<g transform="translate(${r1(X)} ${r1(B + 6 + tief)}) rotate(${r1(nick)})">` + bei(0, wank * 0.6, c) + form("M-404,-92A98,98 0 0 1 -208,-92Z", INK, 4) + form("M206,-92A98,98 0 0 1 402,-92Z", INK, 4) + rad(-306, w / 78) + rad(304, w / 78) + "</g>";
    if (faehrt && !dunkel && f > AB + 6) s += strich([0, 1, 2].map(i => { const u = ((f * 1.7 + i * 5) % 14) / 14; return `M${r1(X - 520 - 120 * u)},${B - 300 + i * 90}h${r1(-60 - 40 * u)}`; }).join(""), 5);
    /* Meer: Der Bug steht drin */
    if (re > UFER) { const flut = 26 * Math.sin((Math.min(f, 246) - AN) * 0.16); s += `<clipPath id="p116xm"><path d="M${r1(UFER + 156 + flut)},${B - 60}Q${r1(UFER + 60 + flut)},${B + 60} ${r1(UFER - 80 + flut)},${B + 140}L${UFER - 260 + flut},${B + 600}H${r1(re + 100)}V${B - 300}H${UFER + 156 + flut}Z"/></clipPath><g clip-path="url(#p116xm)">` + bei(UFER - 600, 0, NATUR.wasser("p116xw", Math.min(f, 246), { oben: B - 44, unten: B + 900, links: 0, rechts: 3200, welle: 8 })) + "</g>" + strich(`M${r1(UFER + 156 + flut)},${B - 40}Q${r1(UFER + 60 + flut)},${B + 60} ${r1(UFER - 80 + flut)},${B + 140}L${r1(UFER - 260 + flut)},${B + 600}`, 6); }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1165 Dinge stellen sich zueinander --------------------------------- */
const p116saal = (() => {
  const B = 880, H = 58;   /* H: Höhe der Beine */
  /* Dinge, Nullpunkt an der Hüfte; jedes hat sein Gesicht dort, wo es am breitesten ist */
  const loeffel = m => form("M-17,0L-11,-190Q-14,-214 -40,-236Q-78,-272 -70,-330Q-58,-398 0,-398Q58,-398 70,-330Q78,-272 40,-236Q14,-214 11,-190L17,0Z", WEISS, 6) + GESICHT.miene(0, -318, 0.86, m, { mund: 34 });
  const gabel = m => form("M-17,0L-11,-180Q-14,-204 -46,-216Q-66,-228 -66,-256V-400H-46V-300H-32V-400H-10V-300H10V-400H32V-300H46V-400H66V-256Q66,-228 46,-216Q14,-204 11,-180L17,0Z", WEISS, 6) + GESICHT.miene(0, -258, 0.74, m, { mund: 26 });
  const hammer = m => kiste(-17, -250, 34, 250, WEISS, 6) + strich("M-6,-30V-220M6,-60V-190", 3) + form("M-118,-356H40L112,-330V-300L40,-262H-118Z", INK, 6) + kiste(-112, -344, 150, 70, WEISS, 4) + GESICHT.miene(-37, -310, 0.8, m, { mund: 20, ab: 22 });
  const nagel = m => form("M-26,-250H26V-60L0,0L-26,-60Z", WEISS, 6) + kiste(-66, -286, 132, 36, INK, 6) + strich("M-26,-96H26M-26,-80H26", 3.5) + GESICHT.miene(0, -186, 0.52, m, { mund: 30 });
  /* Klappspaten: Blatt am Gelenk oben, knick 0 gerade wie ein Löffel, 90 quer wie ein Hammer */
  const spaten = (m, knick) => kiste(-15, -210, 30, 176, WEISS, 6) + kiste(-46, -36, 92, 28, GRUEN, 6) + gedreht(0, -214, knick, form("M-60,-14L-66,-120Q-54,-176 0,-206Q54,-176 66,-120L60,-14Z", INK, 6) + gedreht(0, -92, -knick, bei(0, 0, kiste(-46, -44, 92, 84, WEISS, 4) + GESICHT.miene(0, -8, 0.74, m, { mund: 30, ab: 24 })))) + ring(0, -214, 19, WEISS, 5) + ring(0, -214, 6, INK, 0);
  const beine = (weg, dir, geht, breit = 13) => [0, 1].map(q => { const ph = weg / 40 + q * Math.PI, dx = geht * 24 * Math.cos(ph) * dir, dy = geht * Math.max(0, Math.sin(ph)) * 18, x = q ? breit : -breit; return strich(`M${x},4L${r1(x + dx * 0.5 + 4 * dir * geht)},${r1(H * 0.5 - dy * 0.6)}L${r1(x + dx)},${r1(H - 8 - dy)}`, 8) + form(`M${r1(x + dx - (dir > 0 ? 10 : 18))},${r1(H - dy)}q0,-16 14,-16h2q12,2 12,16Z`, INK, 3); }).join("");
  /* Wege: [ab, dauer, von, nach], Reihe von hinten nach vorn */
  const LEUTE = [
    { d: gabel, y: -16, w: [[34, 54, 1240, 352]], m: [["ruhig", { bx: 0.5 }], [[26, 6, ["froh", { bx: 1 }]], [40, 6, ["ruhig", { bx: -1 }]], [90, 6, ["froh", { bx: 1 }]], [122, 6, ["skeptisch", { bx: 1, by: 0.1 }]], [150, 7, ["froh", { bx: 1 }]], [206, 7, ["skeptisch", { bx: 1 }]]]] },
    { d: nagel, y: -16, w: [[52, 50, 650, 1560]], m: [["ruhig", { bx: 1 }], [[44, 6, ["froh", { bx: -1 }]], [54, 6, ["ruhig", { bx: 1 }]], [102, 6, ["froh", { bx: -1 }]], [166, 6, ["staunt", { bx: -1 }]], [190, 7, ["froh", { bx: -1 }]], [206, 7, ["skeptisch", { bx: -1 }]]]] },
    { d: loeffel, y: 10, w: [[26, 58, 1500, 520], [128, 10, 520, 504], [222, 16, 504, 566]], m: [["ruhig", { bx: -0.6 }], [[18, 6, ["froh", { bx: -1 }]], [112, 6, ["staunt", { bx: 1 }]], [126, 6, ["skeptisch", { bx: 1 }]], [150, 7, ["froh", { bx: -1 }]], [206, 7, ["skeptisch", { bx: 1 }]]]] },
    { d: hammer, y: 10, w: [[46, 52, 420, 1384], [168, 10, 1384, 1398], [226, 16, 1398, 1340]], m: [["ruhig", { bx: 0.6 }], [[38, 6, ["froh", { bx: 1 }]], [150, 6, ["staunt", { bx: -1 }]], [166, 6, ["skeptisch", { bx: -1 }]], [190, 7, ["froh", { bx: 1 }]], [206, 7, ["skeptisch", { bx: -1 }]]]] },
    { d: null, y: 30, w: [[98, 18, 960, 690], [136, 24, 690, 1160], [174, 18, 1160, 780], [196, 14, 780, 1100], [212, 10, 1100, 960]], m: [["ruhig", { bx: -0.3 }], [[24, 6, ["ruhig", { bx: 0.9 }]], [44, 6, ["ruhig", { bx: -0.9 }]], [66, 6, ["staunt", { bx: 0.9 }]], [84, 6, ["traurig", { bx: -0.8, by: 0.2 }]], [98, 5, ["froh", { bx: -1 }]], [130, 6, ["verlegen", { bx: 0.8 }]], [140, 5, ["froh", { bx: 1 }]], [170, 6, ["angst", { bx: -1 }]], [198, 5, ["angst", { bx: 1 }]], [216, 6, ["verlegen", { bx: -1, by: 0.1 }]], [232, 7, ["verlegen", { bx: 1, by: 0.1 }]], [246, 7, ["verlegen", { bx: 0, by: 0 }]]]] } ];
  const MIME = LEUTE.map((l, i) => GESICHT.mime(l.m[0], l.m[1], i * 5 + 2));
  const ort = (w, f) => { let x = w[0][2], weg = 0, dir = 1, geht = 0; for (const [ab, n, a, b] of w) { if (f < ab) break; const u = fahrt(f, ab, n, 0.2); x = mische(a, b, u); weg += Math.abs(b - a) * u; dir = Math.sign(b - a); geht = u < 1 ? Math.min(1, lin(f, ab, 5), 1 - lin(f, ab + n - 5, 5) + 0.001) : 0; } return { x, weg, dir, geht }; };
  return film("p116d", 266, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [960, 580, 1.0]], [22, [960, 580, 1.02]], [92, [960, 590, 1.04]], [116, [680, 620, 1.5]], [134, [690, 620, 1.52]], [160, [1190, 620, 1.5]], [174, [1190, 620, 1.5]], [196, [960, 610, 1.28]], [222, [960, 610, 1.5]], [250, [960, 590, 1.1]]]); sicht(k);
    /* Saal: Wand mit hohen Fenstern, Vorhang, Leuchter, Dielen */
    let s = strich("M60,640H1860", 4);
    for (const x of [250, 640, 1280, 1670]) s += kiste(x - 92, 150, 184, 420, WEISS, 5) + strich(`M${x},150V570M${x - 92},290H${x + 92}M${x - 92},430H${x + 92}`, 4) + form(`M${x - 128},122H${x - 66}Q${x - 74},330 ${x - 118},420L${x - 128},600Z`, INK, 4) + form(`M${x + 128},122H${x + 66}Q${x + 74},330 ${x + 118},420L${x + 128},600Z`, INK, 4) + kiste(x - 142, 102, 284, 22, WEISS, 5);
    s += strich("M960,-300V160", 5) + strich("M840,214V178H1080V214M960,160V214", 7) + [840, 960, 1080].map(x => kiste(x - 9, 214, 18, 12, INK, 3) + kiste(x - 26, 226, 52, 46, WEISS, 5)).join("");
    s += steg(160, 1760, B - 110, B + 70, 110, 26) + strich([[300, 1560, -70], [220, 1500, -28], [420, 1720, 14], [180, 1600, 48]].map(([a, b, y]) => `M${a},${B + y}h340M${a + 520},${B + y}h260M${b - 160},${B + y}h170`).join(""), 3);
    LEUTE.forEach((l, i) => {
      const o = ort(l.w, f), wipp = 4 * Math.sin(o.weg / 40 + 1.57) * o.geht, hoch = 5 * Math.abs(Math.sin(o.weg / 40)) * o.geht, m = MIME[i](f);
      /* Knick des Spatens: links gerade, rechts quer, in der Mitte halb */
      const kn = l.d ? 0 : f < 98 ? 45 : lauf(f, [[98, [45]], [114, [0]], [136, [0]], [158, [90]], [174, [90]], [191, [8]], [196, [8]], [209, [84]], [222, [45]]])[0] + (f > 222 ? feder(f - 222, 9, 0.8, 7) : 0);
      s += bei(o.x, B + l.y - H, beine(o.weg, o.dir, o.geht, i === 1 ? 10 : 13) + gedreht(0, -hoch, wipp + (o.geht ? 3 * o.dir * o.geht : 0), l.d ? l.d(m) : spaten(m, kn)));
    });
    if (f >= 222 && f < 230) s += schlag(f - 222, 960, B - 330, 130, 7, -2.6, -0.5, 34, 5);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1166 Haus zieht um ------------------------------------------------- */
const p116umzug = (() => {
  const P = 200, HB = 62, HH = 118, AB = 58, AN = 178, SITZ = 204;
  /* Dinge auf den Dächern, Maß 100 breit, Nullpunkt unten Mitte */
  /* Linien der Dinge so dick wie die der Häuser (Q je Ding gesetzt); Stäbe wachsen mit dem Ding: Breite / Q */
  const mitQ = (q, zeichne) => { const alt = Q; Q = q; const s = zeichne(); Q = alt; return s; };
  const D = {
    krone: () => form("M-46,0L-54,-62L-26,-34L0,-76L26,-34L54,-62L46,0Z", GRUEN, 6) + strich("M-44,-14H44", 4) + ring(-54, -66, 7, WEISS, 4) + ring(0, -80, 7, WEISS, 4) + ring(54, -66, 7, WEISS, 4),
    thron: () => kiste(-44, -128, 88, 128, WEISS, 6) + kiste(-30, -112, 60, 58, INK, 4) + kiste(-56, -56, 112, 20, WEISS, 6) + strich("M-40,-34V0M40,-34V0", 5) + form("M-44,-128L-30,-150L-14,-130L0,-156L14,-130L30,-150L44,-128Z", WEISS, 5),
    zepter: () => gedreht(0, 0, 16, kiste(-7, -120, 14, 120, WEISS, 5) + ring(0, -138, 20, INK, 5) + strich("M0,-160V-184M-11,-173H11", 6) + strich("M-7,-30H7M-7,-86H7", 4)),
    ring: () => ring(0, -44, 38, WEISS, 6) + ring(0, -44, 25, PAPIER, 5) + eck([[-24, -92], [-12, -110], [12, -110], [24, -92], [0, -70]], WEISS, 5) + strich("M-24,-92H24", 3.5),
    zahn: m => form("M-58,-124Q-64,-160 -30,-158Q0,-146 30,-158Q64,-160 58,-124Q54,-88 44,-66Q40,-6 22,0Q8,0 8,-40Q0,-56 -8,-40Q-8,0 -22,0Q-40,-6 -44,-66Q-54,-88 -58,-124Z", WEISS, 6) + GESICHT.miene(0, -106, 0.62, m, { mund: 30 }),
    buerste: () => gedreht(0, 0, -12, kiste(-9, -170, 18, 170, WEISS, 5) + kiste(9, -166, 26, 58, INK, 4) + strich("M9,-152h26M9,-138h26M9,-124h26", 3, WEISS)),
    tube: () => form("M-30,-20L-38,-140H38L30,-20Z", WEISS, 6) + kiste(-16, -20, 32, 20, INK, 5) + strich("M-37,-128H37M-24,-96H24M-22,-80H10", 4),
    becher: () => form("M-40,-96H40L32,0H-32Z", WEISS, 6) + strich("M-37,-64H37M-35,-46H35", 4),
    schirm: () => strich("M0,0V-104", 7 / Q) + form("M-66,-84Q-56,-150 0,-152Q56,-150 66,-84Q44,-98 22,-84Q0,-98 -22,-84Q-44,-98 -66,-84Z", INK, 5),
    birne: () => ring(0, -92, 42, WEISS, 6) + kiste(-18, -50, 36, 34, INK, 4) + strich("M-12,-78L-4,-104L4,-104L12,-78", 4), leiter: () => strich("M-26,0L-18,-156M26,0L18,-156M-24,-32H24M-22,-66H22M-21,-100H21M-19,-132H19", 7 / Q),
    schluessel: () => gedreht(0, 0, 0, ring(0, -122, 30, WEISS, 6) + ring(0, -122, 12, PAPIER, 4) + kiste(-7, -92, 14, 92, INK, 4) + kiste(7, -26, 22, 12, INK, 4) + kiste(7, -50, 16, 12, INK, 4)),
    tasse: () => strich("M40,-66H64V-26H36", 7 / Q + 10) + strich("M40,-66H64V-26H36", 7 / Q, WEISS) + form("M-44,-88H44L36,0H-36Z", WEISS, 6), buch: () => kiste(-44, -124, 88, 124, INK, 5) + kiste(-30, -106, 60, 36, WEISS, 4) + strich("M-36,-8H38", 4, WEISS),
    hammer: () => kiste(-9, -110, 18, 110, WEISS, 5) + form("M-52,-150H24L52,-130L24,-110H-52Z", INK, 5), stuhl: () => strich("M-30,0V-140M30,0V-64M-30,-66H30M-30,-140H-10M-30,-108H-10", 10 / Q) , uhr: () => ring(0, -62, 56, WEISS, 6) + strich("M0,-62V-96M0,-62L22,-50", 6),
    glocke: () => form("M-50,-14Q-38,-30 -36,-74Q-34,-118 0,-120Q34,-118 36,-74Q38,-30 50,-14Z", WEISS, 6) + ring(0, -8, 9, INK, 0) + ring(0, -126, 8, INK, 0), brief: () => kiste(-60, -86, 120, 86, WEISS, 6) + strich("M-58,-84L0,-36L58,-84", 5), baum: () => kiste(-7, -50, 14, 50, INK, 4) + ring(0, -96, 50, WEISS, 6), pilz: () => kiste(-16, -60, 32, 60, WEISS, 5) + form("M-60,-54Q-52,-128 0,-130Q52,-128 60,-54Z", INK, 5) + ring(-20, -88, 8, WEISS, 0) + ring(18, -96, 10, WEISS, 0), schere: () => strich("M-22,-150L16,-46M22,-150L-16,-46", 9 / Q) + ring(-22, -24, 19, WEISS, 6) + ring(22, -24, 19, WEISS, 6),
  };
  /* Stadtplan: Reihen von vorn nach hinten; k0 ist der alte Platz der Krone, frei der neue */
  const PLAN = [["zepter", "thron", "k0", "ring", "tasse", "leiter", "becher", "glocke"], ["buch", "schirm", null, null, null, null, null, "tube"], ["birne", "pilz", "stuhl", "brief", null, "buerste", "frei", "zahn"], ["baum", "hammer", "schluessel", "tasse", null, "schere", "birne", "schirm"], ["glocke", "buch", "leiter", "uhr", null, "pilz", "brief", "baum"]];
  const ALT = [2 * P, 0], NEU = [6 * P, 2 * P];
  const lauf2 = u => { const S_ = [ALT, [2 * P, P * 0.98], [4 * P, P], [6 * P, P], [6 * P, 1.98 * P]], L = [0]; for (let i = 1; i < S_.length; i++) L.push(L[i - 1] + Math.hypot(S_[i][0] - S_[i - 1][0], S_[i][1] - S_[i - 1][1])); let s = u * L[L.length - 1], i = 1; while (i < L.length - 1 && s > L[i]) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1]); return [mische(S_[i - 1][0], S_[i][0], t), mische(S_[i - 1][1], S_[i][1], t), s]; };
  const ZM = GESICHT.mime(["ruhig"], [[150, 7, ["ruhig", { bx: -1, by: -0.2 }]], [SITZ - 20, 6, ["staunt", { bx: -0.9, by: -0.3 }]], [SITZ - 6, 5, ["kneift"]], [SITZ + 10, 7, ["froh", { bx: 0, by: -0.7 }]], [240, 8, ["selig"]]], 3);
  return film("p116u", 266, function (f, R) {
    const u = fahrt(f, AB, AN - AB, 0.16), [zx, zz, zs] = lauf2(u);
    const ort = RAUM.bahn(f, [[0, [230, 340, -520]], [36, [250, 345, -520]], [96, [620, 900, -760]], [140, [900, 860, -560]], [SITZ - 6, [1190, 420, -60]], [230, [1230, 330, 10]], [252, [1210, 400, -90]]]), ziel = RAUM.bahn(f, [[0, [340, 120, 60]], [36, [350, 120, 60]], [96, [700, 60, 260]], [140, [980, 60, 340]], [SITZ - 6, [1270, 150, 420]], [230, [1290, 160, 420]], [252, [1270, 150, 420]]]);
    const K = RAUM.auge({ ort, ziel }, { F: 1250, mass: 1.6 }), q = p => K.p(p);
    const w = (m, b = 5) => b * klemm(Math.pow(m / 1.6, 0.35), 0.45, 1.5);
    const fl = (p, fu, b = 5) => { const a = p.map(q); return p.some(e => K.tief(e) < 20) ? "" : eck(a, fu, w(a[0][2], b)); };
    /* Boden mit Straßen */
    let s = ""; const [X0, X1, Z0, Z1] = [-130, 7 * P + 130, -110, 4 * P + 120], platz = (a, b, c, d) => [[a, 0, c], [b, 0, c], [b, 0, d], [a, 0, d]];
    s += fl(platz(X0, X1, Math.max(Z0, ort[2] + 60), Z1), WEISS) + fl([[X0, 0, Z0], [X1, 0, Z0], [X1, -26, Z0], [X0, -26, Z0]], WEISS);
    const striche = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) striche.push([[i * P + P / 2, 0, Z0 + 20 + j * 108], [i * P + P / 2, 0, Z0 + 70 + j * 108]]); for (let j = 0; j < 4; j++) for (let i = 0; i < 14; i++) striche.push([[X0 + 30 + i * 118, 0, j * P + P / 2], [X0 + 84 + i * 118, 0, j * P + P / 2]]);
    for (const [a, b] of striche) if (K.tief(a) > 30 && K.tief(b) > 30) { const c = q(a), d = q(b); s += strich(`M${ecken([c])}L${ecken([d])}`, w(c[2], 3)); }
    /* Häuser von hinten nach vorn */
    const alle = []; PLAN.forEach((r, j) => r.forEach((n, i) => { if (n && n !== "k0" && n !== "frei") alle.push({ x: i * P, z: j * P, n, i: i * 3 + j }); }));
    const hub = 20 * sanft(lin(f, AB - 14, 10)) * (1 - sanft(lin(f, AN + 1, 8))), faehrt = f > AB && f < AN; alle.push({ x: zx, z: zz, n: "krone", y: hub + (faehrt ? 2 * Math.sin(f * 1.3) : 0), zug: 1, i: 1 });
    const sprung = lin(f, SITZ - 16, 16), auf = f >= SITZ - 16;
    alle.sort((a, b) => Math.hypot(b.x - ort[0], b.z - ort[2]) - Math.hypot(a.x - ort[0], a.z - ort[2]));
    let kr = "";
    for (const h of alle) {
      const y = h.y || 0, a = HB, H_ = HH + (h.zug ? 0 : (h.i * 37) % 40), k = (x, yy, z) => [h.x + x, y + yy, h.z + z]; if (K.tief([h.x, 60, h.z - a]) < 60) continue;
      const vorn = ort[2] < h.z - a, links = ort[0] < h.x - a, rechts = ort[0] > h.x + a, schwarz = h.i % 7 === 5 && !h.zug, F = schwarz ? INK : WEISS, C = schwarz ? WEISS : INK;
      if (h.zug && hub > 1) for (const [rx, rz] of [[-40, 40], [40, 40], [-40, -a], [40, -a]]) { const p = Array.from({ length: 16 }, (_, i) => q([h.x + rx + 15 * Math.cos(i * PI2 / 16), hub * 0.75 + 15 * Math.sin(i * PI2 / 16) + (hub < 20 ? 0 : 0), h.z + rz])); s += eck(p, INK, w(p[0][2], 3)); const n = q([h.x + rx, hub * 0.75, h.z + rz]), e = q([h.x + rx + 10 * Math.cos(-zs / 15), hub * 0.75 + 10 * Math.sin(-zs / 15), h.z + rz]); s += strich(`M${ecken([n])}L${ecken([e])}`, w(n[2], 4), WEISS); }
      const seite = (g, o) => { s += fl(g([[-a, 0], [a, 0], [a, H_], [-a, H_]]), F); if (!o) { s += fl(g([[-16, 0], [16, 0], [16, 62], [-16, 62]]), C, 3.5) + [-40, 40].map(e => fl(g([[e - 13, 66], [e + 13, 66], [e + 13, 96], [e - 13, 96]]), F === INK ? WEISS : PAPIER, 3.5)).join(""); } else s += [-30, 30].map(e => fl(g([[e - 14, 50], [e + 14, 50], [e + 14, 90], [e - 14, 90]]), F === INK ? WEISS : PAPIER, 3.5)).join(""); };
      if (links) seite(l => l.map(([b, c]) => k(-a, c, b)), 1); if (rechts) seite(l => l.map(([b, c]) => k(a, c, b)), 1); if (vorn) seite(l => l.map(([b, c]) => k(b, c, -a)), 0);
      s += fl([k(-a - 6, H_, -a - 6), k(a + 6, H_, -a - 6), k(a + 6, H_, a + 6), k(-a - 6, H_, a + 6)], WEISS);
      const [px, py, m] = q(k(0, H_, 0)), sk = m * 0.86;
      if (h.zug) { const t = { x: px, y: py, s: sk, w: w(m) }; kr = t; if (!auf) s += gedreht(px, py, faehrt ? 3 * Math.sin(f * 0.6) : 0, mitQ(w(m) / 5 / sk, () => D.krone()), sk); }
      else s += gedreht(px, py, 0, mitQ(w(m) / 5 / sk, () => h.n === "zahn" ? D.zahn(ZM(f)) : D[h.n]()), sk * (h.n === "zahn" ? 1.12 : 1), sk * (h.n === "zahn" ? 1.12 * (1 - 0.1 * Math.exp(-Math.max(0, f - SITZ) / 4) * (f >= SITZ ? Math.cos((f - SITZ) * 0.9) : 0)) : 1));
      if (h.n === "zahn") h.t = { x: px, y: py - 146 * sk * 1.12, s: sk }, s += "", alle.zahn = h.t;
    }
    if (auf) { const a = kr, b = alle.zahn, v = sprung, x = mische(a.x, b.x, v), y = mische(a.y, b.y, v) - 4 * v * (1 - v) * 150 * a.s; s += gedreht(x, y + (f >= SITZ ? 9 * b.s : 0) + feder(f - SITZ, 6, 0.9, 5) * 0.6, 360 * v + (f >= SITZ ? feder(f - SITZ, 6, 0.7, 6) : 0), mitQ(a.w / 5 / mische(a.s, b.s * 0.98, v), () => D.krone()), mische(a.s, b.s * 0.98, v)); if (f >= SITZ && f < SITZ + 9) s += schlag(f - SITZ, b.x, b.y - 30 * b.s, 90 * b.s, 9, -2.9, -0.25, 40, 6); }
    if (faehrt) for (let i = 0; i < 3; i++) { const v = ((f * 1.2 + i * 6) % 18) / 18, b = lauf2(Math.max(0, u - 0.03 - 0.05 * v)); const c = q([b[0], 14 + 20 * v, b[1] - 20]); if (K.tief([b[0], 14, b[1]]) > 60 && zs > 60) s += ring(c[0], c[1], 20 * c[2] * Math.sin(Math.PI * v) + 1, WEISS, 4); }
    return s;
  });
})();
/* ---- 1167 Erst ins Lager, dann antworten -------------------------------- */
const p116lager = (() => {
  const B = 930, G = 4.5, W = 740, AX = 1030, BX = 1450, LX = 436, LUFT = 16, GEHT = 42, DORT = 82, NIMMT = 100, ZUR = 110, DA = 152, SAGT = 166, LOS = 200, WEG = 242;
  const zeichen = (z, x, y, s, farbe = INK) => `<text x="${r1(x)}" y="${r1(y + s * 0.34)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${s}" text-anchor="middle" fill="${farbe}">${z}</text>`;
  const blase = (x, y, u, was, unten = 1, b = 62) => u <= 0.02 ? "" : gedreht(x, y, 0, eck(unten > 0 ? [[-b, -166], [b, -166], [b, -40], [22, -40], [2, 0], [-10, -40], [-b, -40]] : [[-b, -166], [b, -166], [b, -40], [22, -40], [2, 0], [-10, -40], [-b, -40]], WEISS, 6) + was, u);
  const rein = (f, ab) => haus(lin(f, ab, 6)) + feder(f - ab - 6, 0.08, 0.9, 5), raus = (f, ab) => 1 - haus(lin(f, ab, 5));
  const blatt = (haken) => kiste(-36, -92, 72, 92, WEISS, 5) + strich("M-22,-74H22M-22,-58H22M-22,-42H4", 4) + (haken ? strich("M-6,-20L6,-6L32,-38", 13) + strich("M-6,-20L6,-6L32,-38", 6, GRUEN) : "");
  const schalter = x => kiste(x - 170, B - 236, 340, 236, WEISS, 6) + kiste(x - 190, B - 262, 380, 30, INK, 5) + strich(`M${x - 140},${B - 200}H${x + 140}V${B - 34}H${x - 140}Z`, 4) + strich(`M${x - 100},${B - 180}V${B - 54}M${x - 50},${B - 180}V${B - 54}M${x},${B - 180}V${B - 54}M${x + 50},${B - 180}V${B - 54}M${x + 100},${B - 180}V${B - 54}`, 3) + kiste(x - 150, B - 288, 70, 26, WEISS, 5) + kiste(x - 140, B - 300, 50, 12, WEISS, 4);
  return film("p116l", 266, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [1240, 640, 1.42]], [GEHT, [1230, 640, 1.42]], [DORT - 4, [470, 610, 1.42]], [NIMMT, [390, 580, 1.7]], [ZUR + 4, [420, 600, 1.55]], [DA - 4, [1180, 630, 1.32]], [SAGT + 8, [1150, 620, 1.45]], [LOS, [1230, 620, 1.34]], [250, [1180, 620, 1.26]]]); sicht(k);
    let s = steg(-60, 1900, B - 60, B + 70, 60, 24);
    /* Lager: Regale voller Mappen bis zur Decke */
    s += kiste(-30, 130, W + 30, B - 190, WEISS, 6);
    for (let j = 0; j < 5; j++) { const y = 262 + j * 134; let d = ""; for (let i = 0; i < 17; i++) { const n = i * 5 + j * 3, h = 74 + (n * 17) % 34, x = 6 + i * 38 + (n % 3) * 2; if (j === 3 && i === 9) continue; d += kiste(x, y - h, 30 - (n % 4) * 3, h, n % 6 === 2 ? INK : WEISS, 4) + (n % 6 === 2 ? kiste(x + 6, y - h + 14, 12, 20, WEISS, 0) : strich(`M${x + 6},${y - h + 16}h12M${x + 6},${y - h + 24}h12`, 3)); } s += d + kiste(-10, y, 672, 14, INK, 4); }
    const MAP = [6 + 9 * 38, 664], zieht = f < NIMMT ? 0 : 1; if (!zieht) s += kiste(MAP[0], MAP[1] - 96, 28, 96, WEISS, 4) + strich(`M${MAP[0] + 6},${MAP[1] - 80}h14M${MAP[0] + 6},${MAP[1] - 72}h14`, 3);
    /* Wand mit Durchgang, dahinter ist es dunkel */
    s += kiste(W - 20, 60, 40, 330, INK, 5) + kiste(W - 34, 384, 68, 22, WEISS, 5);
    s += strich("M800,240H1880M1240,240V190", 5) + [AX, BX].map(x => strich(`M${x},120V160`, 5) + kiste(x - 62, 160, 124, 60, INK, 5) + strich(x === AX ? `M${x},176v28` : `M${x - 12},176v28M${x + 12},176v28`, 8, WEISS)).join("");
    /* Schalter eins: Luft holen, innehalten, nachsehen, antworten */
    const y0 = B - 8, L = lin(f, LUFT, 20), P0 = { wer: "vollbart", g: G, saat: 4 }; let P;
    if (f < GEHT) P = spiel(f, { ...P0, x: AX, y: y0, blick: 0 }, [[GEHT - 7, 7, { blick: 270 }]]);
    else if (f < DORT) P = { ...P0, ...wandert(f, { punkte: [[AX, y0], [LX + 30, y0]], ab: GEHT, dauer: DORT - GEHT, g: G, fest: 270 }) };
    else if (f < ZUR) P = spiel(f, { ...P0, x: LX + 30, y: y0, blick: 270 }, [[DORT, 7, { blick: 180 - 1 + 1 }], [ZUR - 7, 7, { blick: 90 }]]);
    else if (f < DA) P = { ...P0, ...wandert(f, { punkte: [[LX + 30, y0], [AX, y0]], ab: ZUR, dauer: DA - ZUR, g: G, fest: 90 }) };
    else P = spiel(f, { ...P0, x: AX, y: y0, blick: 90 }, [[DA, 7, { blick: 0 }]]);
    const wegA = f > GEHT && f < DORT || f > ZUR && f < DA;
    Object.assign(P, miene(f, [[0, "ruhig", { mund: "laecheln" }], [LUFT, "ruft", { brauen: "hoch", mund: "o" }], [LUFT + 14, "ernst", { mund: "gepresst", brauen: "hoch", seh: [0.6, -0.7] }], [GEHT, "ruhig"], [ZUR, "froh", { augen: "punkt", mund: "laecheln" }], [SAGT, "ruft", { brauen: undefined }], [SAGT + 22, "ruhig", { mund: "laecheln" }], [LOS - 4, "ruhig", { mund: "laecheln", seh: [0.8, 0] }], [LOS + 14, "ruhig", { mund: "laecheln", seh: [-0.8, 0] }], [WEG, "ruhig", { mund: "laecheln" }]]));
    if (f < GEHT) { const auf = sanft(lin(f, LUFT, 9)) * (1 - sanft(lin(f, LUFT + 13, 7))); P.huefte = [0, -7 * auf]; const fing = sanft(lin(f, LUFT + 8, 8)) * (1 - sanft(lin(f, GEHT - 6, 6))); P.arme = [{}, fing > 0 ? { von: {}, nach: { zu: [AX + 106, y0 - 79 * G] }, t: fing, hand: "zeigen" } : {}]; }
    let mitBlatt = "";
    if (f >= DORT && f < ZUR) { const u = sanft(lin(f, DORT + 5, 9)) , v = sanft(lin(f, NIMMT + 1, 7)), seit_ = P.blick > 135 ? -1 : 1, z = [mische(MAP[0] - 90, MAP[0] + 14, sanft(lin(f, DORT + 12, 8))), MAP[1] - 50]; P.arme = [{ von: {}, nach: { zu: [mische(z[0], P.x + 66 * seit_, v), mische(z[1], y0 - 46 * G, v)] }, t: u, hand: f < NIMMT ? "zeigen" : "faust", haelt: f >= NIMMT }, {}]; if (P.blick > 135) P.arme.reverse(); }
    const traegt = f >= NIMMT;
    if (f >= ZUR && f < DA) P.arme = [{ zu: [P.x + 78, y0 - 46 * G], hand: "faust", haelt: true, lage: "vorn" }, P.arme ? P.arme[1] : {}];
    if (f >= DA) { const u = sanft(lin(f, SAGT - 8, 9)), v = sanft(lin(f, WEG - 30, 9)); P.arme = [{}, { zu: [mische(P.x + 78, P.x + 96, u), mische(y0 - 46 * G, y0 - 72 * G, u) + 30 * v], hand: "faust", haelt: true, lage: "vorn" }]; if (P.blick > 45) P.arme = [P.arme[1], {}]; }
    const figA = traegt ? mit(P, h => { const i = f < ZUR ? (P.blick > 135 ? 1 : 0) : f < DA ? 0 : P.blick > 45 ? 0 : 1; return bei(h[i][0], h[i][1] - 4, blatt(true)); }).svg : stelle(P).svg;
    /* Schalter zwei: sofort, dann Rückfragen, dann doch ins Lager */
    let Q_; if (f < LOS + 4) Q_ = spiel(f, { wer: "tolle", g: G, saat: 9, x: BX, y: y0, blick: 0 }, [[LOS - 5, 9, { blick: 270 }]]);
    else Q_ = { wer: "tolle", g: G, saat: 9, ...wandert(f, { punkte: [[BX, y0], [BX - 120, y0 - 34], [AX - 60, y0 - 34], [W - 120, y0 - 34]], ab: LOS + 4, dauer: WEG - LOS - 4, g: G, fest: 270 }) };
    Object.assign(Q_, miene(f, [[0, "ruhig", { mund: "laecheln" }], [LUFT - 4, "froh", { augen: "punkt", mund: "lachen" }], [56, "froh"], [DA - 24, "sorge", { seh: [0, 0.8] }], [SAGT + 4, "staunt", { seh: [-0.9, 0] }], [LOS - 8, "sorge", { seh: [-0.6, 0] }], [LOS + 4, "ernst"]]));
    if (f < LOS + 4) { const u = sanft(lin(f, LUFT - 5, 6)) * (1 - sanft(lin(f, 52, 8))), v = sanft(lin(f, 100, 8)) * (1 - sanft(lin(f, LOS - 8, 8))); Q_.arme = u > 0 ? [{ von: {}, nach: { winkel: [36, 92] }, t: u, hand: "offen" }, { von: {}, nach: { winkel: [36, 92] }, t: u, hand: "offen" }] : v > 0 ? anKopf(BX, y0, G).map(a => ({ von: {}, nach: { zu: a.zu }, t: v, hand: "offen", lage: "vorn" })) : [{}, {}]; }
    s += (f >= LOS + 4 ? (f < WEG ? stelle(Q_).svg : "") : "") + (f >= LOS + 4 && f > WEG - 14 ? kiste(W - 20, 60, 40, 330, INK, 5) + kiste(W - 34, 384, 68, 22, WEISS, 5) : "") + figA + (f < LOS + 4 ? stelle(Q_).svg : "") + schalter(AX) + schalter(BX);
    /* Fragen von vorn, Antworten von hinten */
    s += blase(AX + 104, B - 96, rein(f, 5) * raus(f, SAGT + 12), zeichen("?", 0, -103, 104));
    s += blase(BX + 104, B - 96, rein(f, 5) * raus(f, 34), zeichen("?", 0, -103, 104));
    s += blase(BX + 104, y0 - 86 * G, rein(f, LUFT - 2) * raus(f, 50), zeichen("!", 0, -103, 104));
    for (const [i, x, t] of [[0, -96, 58], [1, 104, 80], [2, 4, 104]]) { const n = f - 140 - i * 5, wank = f > 128 && f < 240 ? 5 * Math.sin(f * 0.5 + i * 2) : 0; s += gedreht(BX + x, B - 96 + (i === 2 ? 60 : 0), wank, blase(0, 0, rein(f, t), zeichen("?", 0, -103, 104))); }
    s += blase(AX - 120, y0 - 84 * G, rein(f, SAGT) * raus(f, WEG - 22), bei(0, -58, blatt(true)));
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1168 Finger auf der Zeile ------------------------------------------ */
const p116finger = (() => {
  const XS = [806, 938, 1070, 1202, 1334], YZ = 500, UNTER = 74, RUTSCH = 62, WEG = 78, KEKS = 112, SUCHT = 132, WIEDER = 146, K = [1590, 850];
  const Z = {
    haus: () => eck([[-36, 34], [-36, -10], [0, -42], [36, -10], [36, 34]], WEISS, 6) + kiste(-10, 6, 20, 28, INK, 3), schluessel: () => ring(-26, 0, 18, WEISS, 7) + strich("M-8,0H42M28,0v16M42,0v18", 8), schirm: () => strich("M0,-6V30q0,12 12,10", 6) + form("M-42,-2Q-36,-42 0,-42Q36,-42 42,-2Q28,-12 14,-2Q0,-12 -14,-2Q-28,-12 -42,-2Z", INK, 4),
    baum: () => kiste(-6, 6, 12, 34, INK, 3) + ring(0, -12, 28, WEISS, 6), brief: () => kiste(-42, -28, 84, 58, WEISS, 6) + strich("M-40,-26L0,6L40,-26", 5), tasse: () => strich("M24,-14H42V14H22", 7) + form("M-32,-26H28L22,32H-26Z", WEISS, 6), stuhl: () => strich("M-20,38V-42M22,38V2M-20,0H22", 9), blume: () => strich("M0,40V0M0,24q18,-2 22,-16", 6) + ring(0, -18, 22, INK, 0) + ring(0, -18, 8, WEISS, 0),
    keks: () => form("M-38,-4Q-42,-38 -4,-40Q38,-40 40,-2Q38,38 0,38Q-36,38 -38,-4Z", WEISS, 6) + [[-16, -14], [12, -20], [18, 10], [-10, 14], [2, -2]].map(([x, y]) => ring(x, y, 5, INK, 0)).join(""), krakel: () => strich("M-42,6L-30,-22L-20,20L-6,-28L4,24L16,-18L26,22L42,-6", 7), };
  const SATZ = ["haus", "schirm", "baum", "brief", "schluessel"], OBEN = ["tasse", "stuhl", "haus", "blume", "brief"], DRUNTER = ["baum", "brief", "tasse", "schirm", "stuhl"];
  /* Fingerspitze: [Bild, x, y] */
  const WEGE = [[0, [XS[0] - 60, YZ + UNTER + 150]], [8, [XS[0], YZ + UNTER]], [20, [XS[0], YZ + UNTER]], [28, [XS[1], YZ + UNTER]], [38, [XS[1], YZ + UNTER]], [46, [XS[2], YZ + UNTER]], [RUTSCH - 4, [XS[2] + 6, YZ + UNTER]], [WEG, [1532, 900]], [84, [1518, 912]], [100, [1524, 906]], [KEKS, [K[0] - 6, K[1] + 26]], [124, [K[0] - 6, K[1] + 26]], [SUCHT + 6, [1390, 760]], [WIEDER, [XS[0], YZ + UNTER + 8]], [WIEDER + 5, [XS[0], YZ + UNTER]], [WIEDER + 24, [XS[2], YZ + UNTER]], [180, [XS[3], YZ + UNTER]], [192, [XS[3], YZ + UNTER]], [202, [XS[4], YZ + UNTER]], [240, [XS[4], YZ + UNTER]]];
  return film("p116f", 264, function (f, R, S) {
    if (!S.h) S.h = handZeichnen({ x: 0, y: 0, g: 0.6, haltung: "zeigt", ansicht: "ruecken", an: "zeigefinger", dreh: -14, arm: 2600, strich: 6.5 }).ganz;
    const [cx, cy, k] = lauf(f, [[0, [880, 540, 1.04]], [30, [740, 520, 1.3]], [RUTSCH - 4, [750, 520, 1.32]], [WEG + 6, [880, 620, 1.1]], [KEKS, [880, 625, 1.12]], [SUCHT, [870, 620, 1.12]], [WIEDER + 10, [740, 525, 1.3]], [204, [760, 525, 1.3]], [246, [850, 545, 1.08]]]); sicht(k);
    const [tx, ty0] = lauf(f, WEGE), tippt = f > KEKS && f < 126 ? 12 * Math.abs(Math.sin((f - KEKS) * 0.5)) : 0, ty = ty0 + tippt, aufZeile = Math.abs(ty0 - YZ - UNTER) < 14 && tx < XS[4] + 34;
    /* Tisch von oben */
    let s = strich("M-200,30H2200M-200,360H700M-200,700H700M1476,560H2200M-200,1040H2200", 4) + strich("M60,180h240M380,220h180M120,860h300M40,980h200M1700,300h260M1760,420h140M420,1000h160", 3);
    s += kiste(612, 96, 876, 880, INK, 6) + kiste(640, 110, 826, 852, WEISS, 5) + strich("M1476,130V950", 3) + strich("M700,110V962", 4) + strich("M664,130V940M680,130V940", 3);
    /* Zeilen: Zeichen und Balken */
    for (const [y, l] of [[YZ - 210, OBEN], [YZ, SATZ], [YZ + 210, DRUNTER]]) s += l.map((z, i) => bei(XS[i], y, gedreht(0, 0, 0, Z[z](), 1.12))).join("") + strich(`M750,${y + 104}H1392`, 3);
    s += strich("M750,180H1090M750,860H1392M750,890H1250", 10, INK).replace(/stroke-linecap="round"/, 'stroke-linecap="butt"');
    /* grüner Strich unter dem Wort, solange der Finger auf der Zeile ist */
    const wort = XS.reduce((a, x, i) => (Math.abs(x - tx) < Math.abs(XS[a] - tx) ? i : a), 0); if (aufZeile && f >= 8) s += kiste(XS[wort] - 50, YZ + 56, 100, 15, GRUEN, 4);
    /* Keks auf dem Teller */
    s += ring(K[0], K[1], 104, WEISS, 5) + ring(K[0], K[1], 78, WEISS, 4) + gedreht(K[0], K[1], 12, Z.keks(), 1.3) + [[1530, 942], [1678, 800], [1662, 930]].map(([x, y]) => ring(x, y, 5, INK, 0)).join("");
    /* Rutschspur */
    if (f > RUTSCH - 2 && f < 100) s += strich(`M${XS[2] + 40},${YZ + UNTER + 24}L${r1(mische(XS[2] + 40, 1440, lin(f, RUTSCH - 2, 14)))},${r1(mische(YZ + UNTER + 24, 822, lin(f, RUTSCH - 2, 14)))}M${XS[2] + 80},${YZ + UNTER + 20}L${r1(mische(XS[2] + 80, 1400, lin(f, RUTSCH, 14)))},${r1(mische(YZ + UNTER + 20, 760, lin(f, RUTSCH, 14)))}`, 5);
    /* Sprechblase von unten: Sie sagt, worauf der Finger liegt */
    const pop = ab => f < ab ? 0 : haus(lin(f, ab, 5)) + feder(f - ab - 5, 0.12, 0.9, 5), punkte = f >= 86 && f < KEKS + 2, irr = f >= 116 && f < SUCHT + 4 ? 5 * Math.sin((f - 116) * 1.1) * (1 - lin(f, 116, 20)) : 0;
    let b = eck([[-300, -150], [300, -150], [300, 110], [-60, 110], [-150, 240], [-130, 110], [-300, 110]], WEISS, 6);
    const platz = i => [-228 + i * 114, -20];
    const faellt = (z, i, ab, weg_) => { if (f < ab) return ""; const n = f - weg_, [x, y] = platz(i); return n < 0 ? gedreht(x, y, 0, Z[z](), pop(ab)) : n < 26 ? gedreht(x + n * 3, y - 9 * n + 1.5 * n * n, n * 13, Z[z]()) : ""; };
    [10, 30, 48].forEach((t, i) => { const nach = f >= WIEDER + 5 + i * 9 && f < WIEDER + 13 + i * 9 ? 0.16 * Math.sin(Math.PI * lin(f, WIEDER + 5 + i * 9, 8)) : 0; b += gedreht(...platz(i), 0, Z[SATZ[i]](), pop(t) + (f >= t ? nach : 0)); });
    if (f >= 182) b += gedreht(...platz(3), 0, Z[SATZ[3]](), pop(182)); if (f >= 204) b += gedreht(...platz(4), 0, Z[SATZ[4]](), pop(204));
    if (punkte) b += [0, 1, 2].map(i => f > 86 + i * 6 ? ring(platz(4)[0] - 28 + i * 28, 10, 8, INK, 0) : "").join("");
    s += gedreht(306, 560, irr, b, 0.95) + gedreht(306, 560, 0, faellt("krakel", 3, RUTSCH + 4, 178) + faellt("keks", 4, KEKS + 4, 198), 0.95);
    if (f >= 206 && f < 214) s += schlag(f - 206, 306 + platz(4)[0] * 0.95, 541, 58, 9, 0, PI2, 26, 5);
    s += bei(tx, ty, S.h);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1169 Gerahmte Socke ------------------------------------------------ */
const p116socke = (() => {
  const B = 930, MX = 960, TOP = -640, STEG = -560, G = 4.1, AB = 24, P1 = 108, P2 = 122, RAHMEN = 136, RAUS = 170, DA = 202;
  const FX = 690, RY = -800, LUKE = [MX, -330], PRESSE = [MX, 50], NISCHE = [MX, 470];
  /* Socke: alt hängt sie durch, gebügelt ist sie gerade; Nullpunkt Mitte des Bunds oben. Der grüne Flicken bleibt derselbe */
  const socke = g => {
    const p = (a, b) => a.map((q, i) => [mische(q[0], b[i][0], g), mische(q[1], b[i][1], g)]);
    const alt = [[-36, 2], [0, -6], [36, 4], [32, 50], [40, 96], [66, 112], [100, 128], [112, 156], [92, 178], [50, 172], [10, 176], [-28, 160], [-42, 122], [-30, 62]], neu_ = [[-34, 0], [0, 0], [34, 0], [34, 50], [34, 96], [62, 100], [98, 106], [116, 134], [100, 164], [54, 166], [4, 166], [-30, 152], [-34, 112], [-34, 56]];
    const u = p(alt, neu_), loch = [[86, 134], [98, 128], [106, 140], [98, 152], [86, 149]];
    return form(MENSCH.rund(u), WEISS, 5) + strich(zieh(p([[-34, 24], [0, 18], [33, 26]], [[-34, 22], [0, 22], [34, 22]])) + zieh(p([[-32, 40], [0, 34], [32, 42]], [[-34, 38], [0, 38], [34, 38]])), 8) + form(MENSCH.rund(loch), INK, 3) + strich(`M106,130l${r1(mische(18, 8, g))},${r1(mische(-14, -6, g))}M108,148l${r1(mische(20, 9, g))},${r1(mische(8, 3, g))}`, 3)
      + eck(p([[-30, 116], [2, 112], [8, 146], [-22, 152]], [[-26, 116], [6, 116], [6, 148], [-26, 148]]), GRUEN, 4) + strich("M-20,109v12M-4,108v12M12,122h-12M12,138h-12", 3) + (g < 0.5 ? strich("M-14,62q14,8 30,0M-8,80q12,8 26,2", 3) : strich("M0,52V104", 3));
  };
  const mief = (x, y, f, u, n = 3) => u <= 0 ? "" : strich(Array.from({ length: n }, (_, i) => { const X = x + (i - (n - 1) / 2) * 34, p = []; for (let k = 0; k <= 10; k++) p.push([X + 9 * Math.sin(k * 0.9 - f * 0.22 + i * 1.4), y - 8 - k * 8 * u]); return kurve(p); }).join(""), 4);
  const zahnrad = (x, y, r, w, n = 10) => { let p = []; for (let i = 0; i < n * 4; i++) { const a = w + i * PI2 / (n * 4), q = i % 4 < 2 ? r : r * 0.8; p.push([x + q * Math.cos(a), y + q * Math.sin(a)]); } return eck(p, WEISS, 5) + ring(x, y, r * 0.42, INK, 0) + ring(x, y, r * 0.16, WEISS, 0); };
  const saeule = x => { let s = kiste(x - 46, -520, 92, 1330, WEISS, 5) + strich([-22, 0, 22].map(d => `M${x + d},-490V780`).join(""), 3) + kiste(x - 62, -566, 124, 46, WEISS, 5) + kiste(x - 74, -600, 148, 36, INK, 4) + kiste(x - 62, 800, 124, 44, WEISS, 5) + kiste(x - 74, 844, 148, 66, INK, 4); return s; };
  const uhrglas = (x, y, r, w) => ring(x, y, r, WEISS, 5) + strich([-2, -1, 0, 1, 2].map(i => { const a = -Math.PI / 2 + i * 0.55; return `M${ecken([[x + r * 0.7 * Math.cos(a), y + r * 0.7 * Math.sin(a)]])}L${ecken([[x + r * 0.86 * Math.cos(a), y + r * 0.86 * Math.sin(a)]])}`; }).join(""), 3) + strich(`M${x},${y}L${ecken([[x + r * 0.62 * Math.cos(w), y + r * 0.62 * Math.sin(w)]])}`, 5) + ring(x, y, 6, INK, 0);
  const rahmen = (innen, offen = 0) => { const b = 168, h = 158, e = 34 + offen; const ecke = (sx, sy) => { const x = sx * (b + offen), y = sy * (h + offen); return eck([[x, y], [x - sx * 168, y], [x - sx * 134, y - sy * 34], [x - sx * 34, y - sy * 34], [x - sx * 34, y - sy * 124], [x, y - sy * 158]], INK, 4) + strich(`M${x - sx * 150},${y - sy * 13}H${x - sx * 13}V${y - sy * 142}`, 4, WEISS) + ring(x - sx * 13, y - sy * 13, 13, WEISS, 4); };
    return (offen < 40 ? kiste(-134, -124, 268, 248, WEISS, 4) : "") + (offen < 2 ? `<path fill-rule="evenodd" d="M-168,-158H168V158H-168ZM-134,-124V124H134V-124Z" fill="${INK}"/>` : "") + innen + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(q => ecke(...q)).join(""); };
  return film("p116s", 268, function (f, R) {
    const an = f >= AB + 12 && f < DA, zit = an ? 2.2 * Math.sin(f * 2.3) : 0, fx = f - AB;
    const [cx, cy, k] = lauf(f, [[0, [650, -700, 1.42]], [30, [660, -700, 1.42]], [62, [940, -330, 1.5]], [84, [960, -290, 1.5]], [108, [960, 45, 1.6]], [142, [960, 60, 1.6]], [172, [1010, 640, 1.5]], [204, [1040, 650, 1.5]], [230, [1060, 660, 1.72]], [267, [1060, 662, 1.74]]]); sicht(k);
    let s = "";
    /* Gerüst mit Treppe für den, der einwirft */
    s += strich("M250,-560V930M470,-560V930M250,-300L470,-40M470,-300L250,-40M250,240L470,500M470,240L250,500", 9) + steg(230, 500, STEG - 26, STEG + 16, 26, 20) + strich("M236,-590V-760M236,-756H330", 7);
    s += steg(60, 1860, B - 60, B + 40, 60, 24);
    /* Aufsatz: Trichter, Giebel, Schornstein, Zahnräder an der Seite */
    s += zahnrad(1452, 180, 92, f * (an ? 0.09 : 0) || 0) + zahnrad(1470, 330, 64, -f * (an ? 0.13 : 0), 7) + kiste(1396, 60, 40, 400, INK, 4);
    const dampf = an ? [0, 1, 2].map(i => { const t = ((f + i * 11) % 33) / 33; return t < 0.04 ? "" : ring(1240 + 60 * t * (i - 0.6), -960 - 210 * t, 18 + 40 * Math.sin(Math.PI * Math.min(t * 1.1, 1)), WEISS, 4); }).join("") : "";
    s += dampf + kiste(1190, -940, 100, 330, INK, 5) + kiste(1174, -966, 132, 36, WEISS, 5) + strich("M1200,-880H1280M1200,-860H1280", 4, WEISS);
    const schluck = fx > 9 && fx < 24 ? 10 * Math.sin((fx - 9) * Math.PI / 7.5) * (1 - (fx - 9) / 15) : 0;
    /* Socke fällt in den Trichter */
    const st0 = { wer: "schirmmuetze", x: 440, y: STEG, g: G, blick: 90, saat: 3 }, los = sanft(lin(f, AB + 8, 12)), hin = f < AB ? 1 : 1 - los, P = { ...st0, ...(f < AB + 10 ? { augen: "kneifen", brauen: "sorge", mund: "welle" } : { ...MIENE.ruhig, seh: [0.2, 0.7] }), lehne: -4 + 10 * (1 - hin), kopf: { neig: -10 * hin + 12 * (1 - hin) } };
    P.arme = [greif([FX - 128, -936 + 3 * Math.sin(f * 0.3)], hin, { hand: f < AB ? "faust" : "offen", haelt: f < AB }), {}];
    const socke1 = f < AB ? 0 : 0.55 * fx * fx + 2 * fx, sx = FX - 128 + Math.min(fx > 0 ? fx * 9 : 0, 100), faellt = f < AB + 16;
    const hoch = svg => svg;
    if (f >= AB && faellt) s += `<clipPath id="p116st"><rect x="300" y="-1600" width="800" height="${1600 + RY + 50}"/></clipPath><g clip-path="url(#p116st)">` + gedreht(sx, -930 + socke1, 8 - 3 * fx, socke(0), 1.05) + "</g>";
    s += form(`M${FX - 170 - schluck},${RY + 60}L${FX - 60},${TOP + 40}H${FX + 60}L${FX + 170 + schluck},${RY + 60}Z`, INK, 5) + kiste(FX - 190 - schluck, RY + 36, 380 + 2 * schluck, 30, WEISS, 5) + strich(`M${FX - 110},${RY + 90}L${FX - 40},${TOP + 20}M${FX},${RY + 90}V${TOP + 20}M${FX + 110},${RY + 90}L${FX + 40},${TOP + 20}`, 4, WEISS);
    s += f < AB ? mit(P, h => mief(h[0][0] + 6, h[0][1] - 20, f, 0.8) + gedreht(h[0][0], h[0][1] - 4, 3 * Math.sin(f * 0.3), socke(0), 1.05)).svg : stelle(P).svg;
    /* Gehäuse: schwarze Felder zwischen weißen Säulen */
    let m = eck([[560, TOP], [1360, TOP], [1360, B - 20], [560, B - 20]], INK, 5) + eck([[520, TOP + 6], [1400, TOP + 6], [1400, TOP - 30], [520, TOP - 30]], WEISS, 5) + form(`M830,${TOP - 30}Q960,${TOP - 170} 1090,${TOP - 30}Z`, WEISS, 5) + form(`M925,${TOP - 98}L912,${TOP - 156}L942,${TOP - 132}L960,${TOP - 170}L978,${TOP - 132}L1008,${TOP - 156}L995,${TOP - 98}Z`, INK, 5) + kiste(925, TOP - 98, 70, 18, WEISS, 4);
    m += strich([[-560, -110], [-90, 210], [240, 430]].map(([a, b]) => `M664,${a}H1256V${b}H664Z`).join(""), 3.5, WEISS);
    for (const y of [-548, -122, -78, 198, 252]) m += [700, 1220].map(x => ring(x, y, 7, WEISS, 0)).join("");
    /* Bullauge: Die Socke wirbelt */
    const [lx, ly] = LUKE, tr = f - (AB + 18), w = tr * 14, drin1 = tr >= 0 && f < 92, raus1 = f > 84 ? (f - 84) ** 2 * 3 : 0;
    m += ring(lx, ly, 176, WEISS, 6) + `<clipPath id="p116sl"><circle cx="${lx}" cy="${ly}" r="146"/></clipPath><g clip-path="url(#p116sl)">` + ohne(lx - 160, ly - 160, 320, 320, PAPIER) + (drin1 ? gedreht(lx + 46 * Math.cos(w * 0.0175 * 1.3), ly + 46 * Math.sin(w * 0.0175 * 1.3) + raus1 - (tr < 8 ? (8 - tr) * 26 : 0), w, bei(-20, -85, socke(0)), 0.92) : "");
    m += form(zieh([[lx - 170, ly + 180], ...Array.from({ length: 24 }, (_, i) => { const x = lx - 170 + i * 15; return [x, ly + 62 + (an && f < 96 ? 14 : 2) * Math.sin(i * 0.7 - f * 0.4)]; }), [lx + 180, ly + 180]]) + "Z", R, 4) + (drin1 ? [0, 1, 2, 3, 4, 5, 6].map(i => { const t = ((f * 1.3 + i * 9) % 40) / 40; return ring(lx - 110 + i * 36 + 8 * Math.sin(f * 0.3 + i), ly + 90 - 190 * t, 7 + 9 * zufall(i), WEISS, 3); }).join("") : "") + "</g>" + ring(lx, ly, 146, "none", 5) + Array.from({ length: 8 }, (_, i) => { const a = i * PI2 / 8 + 0.39; return ring(lx + 161 * Math.cos(a), ly + 161 * Math.sin(a), 6, INK, 0); }).join("");
    /* Presse: zweimal zu, dann vier Ecken */
    const [px, py] = PRESSE, stoss = t => { const d = f - t; return d < -7 ? 0 : d < 0 ? ((d + 7) / 7) ** 2 : 1 - sanft(lin(d, 2, 9)); }, pr = Math.max(stoss(P1), stoss(P2)), glatt = f < P1 ? 0 : f < P2 ? 0.5 : 1, kommt = f < 94 ? 1 : 0, rz = f < RAHMEN - 8 ? 1 : 1 - haus(lin(f, RAHMEN - 8, 8)), ab_ = f > 146 ? 0.9 * (f - 146) ** 2 : 0;
    m += kiste(px - 276, py - 158, 552, 330, WEISS, 6) + `<clipPath id="p116sp"><rect x="${px - 256}" y="${py - 138}" width="512" height="290"/></clipPath><g clip-path="url(#p116sp)">` + ohne(px - 260, py - 140, 520, 300, PAPIER) + kiste(px - 220, py + 128, 440, 40, WEISS, 5);
    const inPresse = f >= 88 && f < 164 ? gedreht(px, py + 6 + ab_ - (f < 98 ? 26 * (98 - f) : 0), 0, f < RAHMEN - 8 ? gedreht(0, 0, 0, bei(-22, -66, socke(glatt)), 0.92, 0.92 * (1 - 0.1 * pr)) : rahmen(bei(-24, -74, socke(1)), 150 * rz), f < RAHMEN - 8 ? 1.35 : mische(1.35, 0.72, haus(lin(f, RAHMEN - 8, 8)))) : "";
    const presse = f < RAHMEN - 6 ? bei(px, py - 330 + 196 * pr, kiste(-26, -200, 52, 200, WEISS, 5) + form("M-170,0H170L196,60H-196Z", INK, 5) + strich("M-150,30H150", 5, WEISS)) : "";
    m += inPresse + presse;
    for (const t of [P1, P2]) if (f >= t && f < t + 16) m += [-1, 1].map(q => [0, 1, 2].map(i => ring(px + q * (150 + (f - t) * (7 + 3 * i)), py + 70 - 26 * i, 24 * Math.sin(Math.PI * lin(f, t, 16)) + 2, WEISS, 4)).join("")).join("");
    if (f >= RAHMEN && f < RAHMEN + 8) m += schlag(f - RAHMEN, px, py, 150, 12, 0, PI2, 34, 5);
    m += "</g>" + kiste(px - 256, py - 138, 512, 290, "none", 5);
    /* Anzeigen */
    m += uhrglas(790, 338, 62, -Math.PI / 2 + (an ? 0.9 * Math.sin(f * 0.21) : -1.2)) + uhrglas(1130, 338, 62, -Math.PI / 2 + (an ? 0.5 + 0.7 * Math.sin(f * 0.33) : -1.2)) + [0, 1, 2].map(i => ring(910 + i * 50, 338, 17, an && Math.floor(f / 11) % 3 === i ? WEISS : INK, 0) + `<circle cx="${910 + i * 50}" cy="338" r="17" fill="none" stroke="${WEISS}" stroke-width="4"/>`).join("");
    /* Nische: Das Bild kommt aus dem Schlitz auf das Polster */
    const [nx, ny] = NISCHE, ruck = f < RAUS ? 0 : (haus(lin(f, RAUS, 9)) + haus(lin(f, RAUS + 11, 9)) + haus(lin(f, RAUS + 22, 10))) / 3, by = ny - 150 + 354 * ruck + feder(f - DA, 5, 0.9, 5);
    m += kiste(nx - 224, ny - 4, 448, 450, WEISS, 6) + `<clipPath id="p116sn"><rect x="${nx - 204}" y="${ny + 26}" width="408" height="420"/></clipPath>` + ohne(nx - 204, ny + 26, 408, 412, PAPIER) + strich(`M${nx - 204},${ny + 26}V${ny + 438}M${nx + 204},${ny + 26}V${ny + 438}`, 4);
    m += form(`M${nx - 170},${ny + 384}Q${nx},${ny + 366} ${nx + 170},${ny + 384}Q${nx + 190},${ny + 410} ${nx + 170},${ny + 436}Q${nx},${ny + 446} ${nx - 170},${ny + 436}Q${nx - 190},${ny + 410} ${nx - 170},${ny + 384}Z`, INK, 5) + strich(`M${nx - 150},${ny + 410}Q${nx},${ny + 422} ${nx + 150},${ny + 410}`, 4, WEISS) + [-1, 1].map(q => ring(nx + q * 186, ny + 410, 9, WEISS, 4)).join("");
    const bild = gedreht(nx, by, 0, rahmen(bei(-24, -80, socke(1))));
    if (f >= RAUS - 2) m += `<g clip-path="url(#p116sn)">${bild}</g>`; m += kiste(nx - 190, ny + 10, 380, 24, INK, 4);
    m += saeule(600) + saeule(1320);
    s += bei(zit, 0, m);
    /* Glanz läuft über das Bild, dann der Geruch */
    if (f >= DA && f < DA + 8) s += schlag(f - DA, nx, by, 210, 11, Math.PI * 1.08, Math.PI * 1.92, 40, 6);
    const gl = lin(f, DA + 6, 14); if (gl > 0 && gl < 1) { const x = nx - 200 + 400 * gl; s += `<clipPath id="p116sg"><rect x="${nx - 134}" y="${r1(by - 124)}" width="268" height="248"/></clipPath><g clip-path="url(#p116sg)">` + strich(`M${x - 40},${by + 130}L${x + 40},${by - 130}M${x - 12},${by + 130}L${x + 68},${by - 130}`, 7) + "</g>"; }
    s += mief(nx + 84, by + 22, f, 1.05 * sanft(lin(f, 222, 16)), 2);
    /* unten: staunt, tritt heran, riecht, nickt trotzdem */
    if (f > 140) {
      const nah = sanft(lin(f, 208, 14)), riecht = sanft(lin(f, 234, 6)), nick = f > 246 ? Math.max(0, Math.sin((f - 246) * 0.5)) * (f < 259 ? 1 : 0) : 0;
      const K = { wer: "runde-brille", x: 1300, y: B + 6, g: 4.3, blick: 270, saat: 8, ...(f < DA ? { ...MIENE.ruhig, seh: [-0.4, -0.4] } : f < 234 ? { ...MIENE.staunt, mund: f < 214 ? "staunen" : "froh", brauen: "hoch" } : { augen: "punkt", brauen: f < 246 ? "sorge" : "hoch", mund: f < 246 ? "welle" : "gepresst" }), lehne: 13 * nah - 9 * riecht, kopf: { neig: 6 * nah - 8 * riecht + 11 * nick } };
      K.arme = [{}, { von: {}, nach: { winkel: [58, 96], hand: "offen" }, t: sanft(lin(f, DA + 2, 9)), hand: f > DA + 6 ? "offen" : "locker" }];
      s += stelle(K).svg;
    }
    return kamera(cx, cy, k, s);
  });
})();

Object.assign(EFFEKTE, { p116karotte, p116schablone, p116blind, p116haus, p116taxi, p116saal, p116umzug, p116lager, p116finger, p116socke });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p116karotte", [
  ["tolle", "reicht0", 0, 12],
  ["tolle", "reicht0", 27, 31],
  ["tolle", "reicht0", 46, 49],
  ["tolle", "reicht0", 64, 68],
  ["tolle", "reicht0", 83, 86],
  ["tolle", "hand1", 94, 97],
  ["tolle", "reicht0", 139, 142],
  ["tolle", "reicht0", 157, 160],
  ["tolle", "reicht0", 174, 177],
  ["tolle", "reicht0", 192, 197],
  ["tolle", "reicht0", 234, 263],
]);
ruhig("p116blind", [
  ["dutt", "hand0", 111, 117],
  ["dutt", "hand0", 134, 138],
]);
ruhig("p116haus", [
  ["pferdeschwanz", "hand1", 117, 121],
  ["pferdeschwanz", "hand1", 140, 144],
  ["pferdeschwanz", "reicht0", 150, 152],
  ["pferdeschwanz", "reicht1", 150, 152],
  ["pferdeschwanz", "hand1", 152, 157],
  ["pferdeschwanz", "hand0", 154, 159],
  ["pferdeschwanz", "hand1", 189, 195],
  ["pferdeschwanz", "hand0", 194, 199],
  ["pferdeschwanz", "hand1", 196, 200],
  ["pferdeschwanz", "ganz", 213, 222],
]);
ruhig("p116taxi", [
  ["schirmmuetze", "ganz", 210, 219],
]);
ruhig("p116lager", [
  ["vollbart", "hand0", 38, 42],
  ["vollbart", "hand0", 104, 110],
  ["vollbart", "hand1", 104, 110],
  ["vollbart", "hand0", 155, 163],
  ["tolle", "hand1", 199, 203],
  ["tolle", "reicht1", 204, 213],
  ["tolle", "reicht1", 215, 222],
  ["tolle", "reicht1", 224, 232],
  ["tolle", "reicht1", 234, 241],
]);
