/* Metaphern, Paket 122: Kuchen, Bühne, Teig und Haltestelle (1220 bis 1229). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1220 Kuchen mit Fäden ----------------------------------------------- */
const p122kuchen = (() => {
  const CX = 960, YT = 706, OBEN = 500, RX = 236, RY = 46, AUF = 30, STRAFF = 62;
  /* Zutaten von hinten nach vorn: Fuß auf dem Kuchen, Ansatz des Fadens; dazu die Hand am Bildrand: Punkt, Drehung, Ellbogen, Auftritt */
  const HAENDE = [
    { z: [846, 478], a: [846, 346], h: [196, 214], dreh: 38, links: true, ab: 94, tempo: 0.36 },
    { z: [1076, 482], a: [1094, 380], h: [1716, 196], dreh: -40, links: false, ab: 108, tempo: 0.42 },
    { z: [966, 494], a: [966, 392], h: [1322, 96], dreh: -146, links: false, ab: 120, tempo: 0.33 },
    { z: [790, 512], a: [772, 456], h: [176, 640], dreh: 66, links: true, ab: 130, tempo: 0.45 },
    { z: [1146, 516], a: [1160, 462], h: [1752, 610], dreh: -64, links: false, ab: 139, tempo: 0.38 }];
  const faden = (a, b, sack, welle = 0, w = 5) => { const p = [], n = 22, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, qx = -(b[1] - a[1]) / l, qy = (b[0] - a[0]) / l; for (let i = 0; i <= n; i++) { const t = i / n, v = welle ? welle(t) : 0; p.push([mische(a[0], b[0], t) + qx * v, mische(a[1], b[1], t) + qy * v + 4 * sack * t * (1 - t)]); } return strich(kurve(p), w); };
  const schleife = (x, y) => strich(`M${x},${y}q-20,-20 -24,-4q0,14 24,4q20,-20 24,-4q0,14 -24,4M${x},${y}l-10,20M${x},${y}l10,18`, 4);
  const zutat = [
    // Ähre
    (x, y) => strich(`M${x},${y}V${y - 128}`, 5) + [0, 1, 2, 3].map(i => [-1, 1].map(d => form(`M${x},${y - 50 - i * 22}q${d * 26},-6 ${d * 22},-32q${-d * 22},4 ${-d * 22},32Z`, WEISS, 4)).join("")).join("") + form(`M${x},${y - 118}q-13,-18 0,-38q13,20 0,38Z`, WEISS, 4),
    // Zitronenscheibe
    (x, y) => ring(x, y - 44, 56, WEISS, 5) + ring(x, y - 44, 45, WEISS, 3) + strich(Array.from({ length: 8 }, (_, i) => { const a = i * PI2 / 8 + 0.2; return `M${ecken([[x + 8 * Math.cos(a), y - 44 + 8 * Math.sin(a)]])}L${ecken([[x + 40 * Math.cos(a), y - 44 + 40 * Math.sin(a)]])}`; }).join(""), 3.5),
    // Kirsche mit Stiel auf einem Sahnetupfer
    (x, y) => form(`M${x - 46},${y + 10}q-14,-26 14,-32q-4,-22 32,-24q36,2 32,24q28,6 14,32Z`, WEISS, 4.5) + strich(`M${x - 28},${y - 20}q26,12 56,0`, 3.5) + ring(x, y - 60, 29, INK, 4) + strich(`M${x + 9},${y - 74}q8,5 8,13`, 4, WEISS) + strich(`M${x},${y - 88}V${y - 104}`, 5),
    // Erdbeere
    (x, y) => form(`M${x - 38},${y - 36}q-2,-24 38,-24t38,24q-2,38 -38,52q-36,-14 -38,-52Z`, WEISS, 5) + strich([[-18, -30], [0, -22], [18, -30], [-10, -8], [11, -8]].map(([a, b]) => `M${x + a},${y + b}v7`).join(""), 4) + form(`M${x - 34},${y - 56}l18,14l16,-12l16,12l18,-14l-24,-8h-20Z`, INK, 3),
    // Haselnuss
    (x, y) => form(`M${x - 34},${y - 28}q0,38 34,44q34,-6 34,-44Z`, WEISS, 5) + form(`M${x - 40},${y - 24}q-2,-30 40,-34q42,4 40,34q-40,-12 -80,0Z`, INK, 4)];
  const platte = () => {
    let s = form(`M${CX - 46},${YT + 26}Q${CX - 30},${YT + 90} ${CX - 104},${YT + 132}H${CX + 104}Q${CX + 30},${YT + 90} ${CX + 46},${YT + 26}Z`, WEISS, 6) + `<ellipse cx="${CX}" cy="${YT + 132}" rx="104" ry="17" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(6 * Q)}"/>` + form(`M${CX - 44},${YT + 30}Q${CX - 30},${YT + 88} ${CX - 98},${YT + 128}H${CX + 98}Q${CX + 30},${YT + 88} ${CX + 44},${YT + 30}Z`, WEISS, 0);
    s += `<ellipse cx="${CX}" cy="${YT + 16}" rx="330" ry="58" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(6 * Q)}"/><ellipse cx="${CX}" cy="${YT}" rx="330" ry="58" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(6 * Q)}"/><ellipse cx="${CX}" cy="${YT}" rx="296" ry="48" fill="none" stroke="${INK}" stroke-width="${r1(3 * Q)}"/>`;
    return s;
  };
  const kuchen = R => {
    const bogen = (y, d = 0) => `M${CX - RX},${y}A${RX},${RY} 0 0 0 ${CX + RX},${y}`, band = (y, h, fill) => form(`M${CX - RX},${y}A${RX},${RY} 0 0 0 ${CX + RX},${y}v${h}A${RX},${RY} 0 0 1 ${CX - RX},${y + h}Z`, fill, 4);
    let s = form(`M${CX - RX},${OBEN}V${YT - 14}A${RX},${RY} 0 0 0 ${CX + RX},${YT - 14}V${OBEN}Z`, WEISS, 6) + band(OBEN + 78, 24, R) + band(OBEN + 138, 24, R);
    const poren = [[-190, 124], [-120, 146], [-60, 152], [30, 156], [96, 148], [170, 134], [-150, 196], [-84, 214], [-10, 220], [70, 214], [140, 200], [196, 184]]; s += strich(poren.map(([a, b]) => `M${CX + a},${OBEN + b - 10}h9`).join(""), 4);
    // schwarze Glasur läuft über den Rand
    const tr = [44, 70, 38, 84, 52, 76, 40, 62], b = 2 * RX / tr.length; let d = `M${CX - RX},${OBEN}A${RX},${RY} 0 0 1 ${CX + RX},${OBEN}`; for (let i = tr.length - 1; i >= 0; i--) { const xr = CX - RX + (i + 1) * b, xl = xr - b, yy = x => OBEN + RY * Math.sqrt(Math.max(0, 1 - ((x - CX) / RX) ** 2)); d += `L${ecken([[xr, yy(xr) + 14]])}V${r1(yy((xr + xl) / 2) + tr[i] - 22)}Q${ecken([[xr - 2, yy((xr + xl) / 2) + tr[i]]])} ${ecken([[(xr + xl) / 2, yy((xr + xl) / 2) + tr[i]]])}T${ecken([[xl + 8, yy((xr + xl) / 2) + tr[i] - 22]])}Q${ecken([[xl + 6, yy(xl) + 10]])} ${ecken([[xl, yy(xl) + 14]])}`; } s += form(d + "Z", INK, 5);
    return s + `<path d="M${CX - RX + 26},${OBEN + 4}A${RX - 26},${RY - 12} 0 0 0 ${CX + RX - 26},${OBEN + 4}" fill="none" stroke="${WEISS}" stroke-width="${r1(3.5 * Q)}" stroke-linecap="round" stroke-dasharray="120 26 60 30"/>`;
  };
  const haube = () => form(`M${CX - 292},${YT + 8}C${CX - 300},${OBEN - 190} ${CX - 150},${OBEN - 262} ${CX},${OBEN - 262}S${CX + 300},${OBEN - 190} ${CX + 292},${YT + 8}A292,50 0 0 1 ${CX - 292},${YT + 8}Z`, INK, 6) + strich(`M${CX - 238},${OBEN + 60}C${CX - 236},${OBEN - 100} ${CX - 150},${OBEN - 200} ${CX - 60},${OBEN - 220}`, 9, WEISS) + strich(`M${CX - 276},${YT - 26}A276,48 0 0 0 ${CX + 276},${YT - 26}`, 5, WEISS) + kiste(CX - 12, OBEN - 290, 24, 30, INK, 4) + ring(CX, OBEN - 306, 27, WEISS, 6);
  return film("p122k", 246, function (f, R, S) {
    /* jede Hand einmal zeichnen, danach nur drehen; der Faden sitzt am Zeigefinger */
    if (!S.h) { S.h = HAENDE.map(q => { const h = handZeichnen({ x: 0, y: 0, g: 0.44, haltung: "offen", ansicht: "flaeche", links: q.links, arm: 900, strich: 6 }); return { svg: h.ganz, p: q.dreh < -100 ? h.p.zeigefinger : h.p.kleiner }; }); S.klein = (() => { const h = handZeichnen({ x: 0, y: 0, g: 0.2, haltung: "offen", ansicht: "flaeche", links: true, arm: 900, strich: 5 }); return { svg: h.ganz, p: h.p.zeigefinger }; })(); S.heb = handZeichnen({ x: 0, y: 0, g: 0.62, haltung: "greift", ansicht: "ruecken", dreh: 180, links: true, arm: 1500, an: "mitte", strich: 7 }).ganz; }
    const [cx, cy, k] = lauf(f, [[0, [960, 512, 1.3]], [28, [960, 512, 1.3]], [54, [960, 540, 1.6]], [70, [960, 540, 1.58]], [104, [960, 540, 1]], [176, [960, 540, 1]], [214, [960, 556, 1.05]], [246, [960, 556, 1.055]]]); sicht(k);
    const hebt = f < AUF ? 0 : 1100 * sanft(lin(f, AUF, 30)) ** 1.25, ruck = f < AUF ? 4 * sanft(lin(f, 22, 6)) : 0;
    let s = steg(-260, 2180, 806, 960, 60, 26);
    /* Fäden: erst lose unter der Haube hervor über den Tisch, dann straff zur Hand */
    const ruhe = [[-120, 868], [2040, 876], [1500, 1120], [-80, 930], [2060, 930]], ruheA = [[694, 742], [1236, 744], [1070, 764], [760, 756], [1170, 758]];
    const kl = { ab: 184, z: [1030, 536], h: [1262, 884] };
    const lage = HAENDE.map((q, i) => {
      const u = sanft(lin(f, STRAFF + 3 * i, 14)), da = sanft(lin(f, q.ab, 12)), w = f > q.ab + 8 ? 15 * Math.sin((f - q.ab - 8) * q.tempo) * sanft(lin(f, q.ab + 8, 8)) : 0, r = (q.dreh + w) * Math.PI / 180, L = 420 * (q.dreh < -100 ? 0.6 : 1);
      // die Hand dreht um den Ellbogen außerhalb des Bildes
      const g0 = q.dreh * Math.PI / 180, ell = [q.h[0] - L * Math.sin(g0), q.h[1] + L * Math.cos(g0)], weg_ = (1 - da) * 560, m = [ell[0] + L * Math.sin(r) - weg_ * Math.sin(g0), ell[1] - L * Math.cos(r) + weg_ * Math.cos(g0)], p = S.h[i].p, spitze = [m[0] + p[0] * 0.72 * Math.cos(r) - p[1] * 0.72 * Math.sin(r), m[1] + p[0] * 0.72 * Math.sin(r) + p[1] * 0.72 * Math.cos(r)];
      const zug = f > q.ab + 8 ? w / 15 : 0, hops = 7 * zug + feder(f - STRAFF - 3 * i - 9, 10, 0.9, 6);
      return { u, da, w, m, spitze, hops };
    });
    const offen = f >= AUF + 6;
    s += platte();
    const wellen = (i, q) => t => { const n = f - STRAFF - 3 * i - 8, a = n < 0 ? 0 : 26 * Math.exp(-n / 13), z = f > q.ab + 8 ? 7 : 0; return a * Math.sin(t * 9 - n * 0.7) * Math.sin(Math.PI * t) + z * Math.sin(Math.PI * t) * Math.sin(t * 6 - f * q.tempo); };
    const faeden = [], zut = [];
    HAENDE.forEach((q, i) => {
      const l = lage[i], n = Math.max(0, -l.hops), a = [q.a[0], q.a[1] - Math.max(0, l.hops)], za = punkt(ruheA[i], a, l.u), zb = punkt(ruhe[i], l.spitze, l.u);
      faeden[i] = faden(za, zb, mische(14, 0, l.u) - 60 * Math.sin(Math.PI * l.u), l.u >= 1 ? wellen(i, q) : t => 12 * (1 - l.u) * Math.sin(t * 11 + i * 2) * Math.sin(Math.PI * t));
      zut[i] = () => bei(0, -Math.max(0, l.hops), zutat[i](...q.z)) + (l.u > 0.3 ? schleife(za[0], za[1]) : "");
    });
    /* der kleinste: ein Streusel mit eigenem Faden, die Hand kommt von unten */
    const da = sanft(lin(f, kl.ab, 11)), kw = f > kl.ab + 6 ? 26 * Math.sin((f - kl.ab - 6) * 0.8) * (f < 236 ? 1 : 1 - lin(f, 236, 10) * 0.6) : 0, kr = (14 + kw) * Math.PI / 180, km = [kl.h[0] + 120 * Math.sin(kr) - 30, kl.h[1] + 130 - 120 * Math.cos(kr) + 330 * (1 - da)], kp = S.klein.p, ks = [km[0] + kp[0] * 0.72 * Math.cos(kr) - kp[1] * 0.72 * Math.sin(kr), km[1] + kp[0] * 0.72 * Math.sin(kr) + kp[1] * 0.72 * Math.cos(kr)], kh = f > kl.ab + 6 ? 8 * Math.abs(Math.sin((f - kl.ab) * 0.8)) : 0, za = [kl.z[0], kl.z[1] - kh];
    if (offen || f >= 24) {
      s += kuchen(R) + faeden.map((d, i) => (i < 3 ? zut[i]() : "")).join("") + zut[3]() + zut[4]() + gedreht(za[0], za[1], -24 + (kh ? 30 * Math.sin(f) : 0), `<rect x="-17" y="-6" width="34" height="12" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>`);
    }
    { s += faden(za, f >= kl.ab - 20 ? punkt([1180, 1130], ks, sanft(lin(f, kl.ab - 20, 24))) : [1180, 1130], 0, t => 5 * Math.sin(t * 8 - f * 0.4) * Math.sin(Math.PI * t) * (f > kl.ab - 20 ? 1 : 0.3), 3.5) + (f > 44 ? strich(`M${ecken([za])}L${ecken([punkt(za, f >= kl.ab - 20 ? punkt([1180, 1130], ks, sanft(lin(f, kl.ab - 20, 24))) : [1180, 1130], 0.2)])}`, 4, WEISS) : "");
    }
    s += faeden.join("");
    if (hebt < 1090) s += bei(0, -hebt - ruck, haube() ) ;
    HAENDE.forEach((q, i) => { const l = lage[i]; if (l.da > 0) s += gedreht(l.m[0], l.m[1], q.dreh + l.w, S.h[i].svg) + schleife(l.spitze[0], l.spitze[1]); });
    if (da > 0) s += gedreht(km[0], km[1], 14 + kw, S.klein.svg) + schleife(ks[0], ks[1]);
    if (hebt < 1090) { const h0 = 700 * (1 - sanft(lin(f, 4, 14))); s += bei(CX + 4, OBEN - 420 - hebt - ruck - h0, S.heb); }
    if (f >= AUF + 24 && f < AUF + 32) s += strahlen(CX, OBEN + 60, 330 + 6 * (f - AUF - 24), 372 + 10 * (f - AUF - 24), 18, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1221 Wer hinter dem Vorhang steht ---------------------------------- */
const p122vorhang = (() => {
  const G = 3.6, YB = 868, YH = 796, HOCH = 170, SX = 955, RX = 1004, ROLLE2 = 1428, DX = 1362, DY = 606, DR = 58, KURB = 46, AX = 1282, BX = 1536;
  const ZIEH = 58, AUFZU = 70, SEHEN = 92, KLATSCH = 114, LOS = 132, UNTEN = 144, WEGAB = 162, WURF = 176, FANG = 198;
  const kette = (x, y0, y1) => strich(`M${x},${y0}V${y1}`, 5);
  /* Vorhanghälfte zwischen x0 und x1: gleich viele Falten, zusammengeschoben werden sie schmal */
  const stoff = (x0, x1, n, saum, R, wehen = 0) => {
    const b = (x1 - x0) / n, p = []; for (let i = 0; i <= n * 6; i++) { const t = i / 6; p.push([x0 + t * b + wehen * Math.sin(t * 1.3), saum - 9 + 9 * Math.cos(t * PI2)]); }
    let s = form(`M${x0},120H${x1}L${p.reverse().map(q => ecken([q])).join("L")}Z`, WEISS, 5);
    for (let i = 0; i < n; i++) { const x = x0 + i * b, w = wehen * Math.sin(i * 1.3 + 0.8); s += `<path d="M${r1(x + b * 0.62)},120H${r1(x + b * 0.96)}L${r1(x + b * 0.98 + w)},${saum - 2}H${r1(x + b * 0.56 + w)}Z" fill="${R}"/>` + strich(`M${r1(x + b * 0.6)},120L${r1(x + b * 0.54 + w)},${saum - 14}` + (i ? `M${r1(x)},120L${r1(x + w)},${saum - 4}` : ""), 4); }
    return s;
  };
  const rahmen = () => {
    let s = ""; for (const [x, d] of [[210, 1], [1818, -1]]) s += kiste(x - 46, 40, 92, 770, WEISS, 6) + kiste(x - 62, 790, 124, 34, WEISS, 6) + strich(`M${x - 16},84V780M${x + 16},84V780`, 4);
    let d = "M256,40H1772V150"; for (let i = 0; i < 8; i++) d += "a94.75,60 0 0 1 -189.5,0"; s += form(d + "Z", INK, 6) + strich("M262,74H1766", 5, WEISS); for (let i = 1; i < 8; i++) s += form(`M${256 + i * 189.5 - 9},150h18l5,40h-28Z`, WEISS, 4);
    return s + kiste(140, 12, 1750, 40, WEISS, 6);
  };
  /* Winde: Bock, Trommel, Kurbel mit Winkel w */
  const winde = w => {
    const g = [DX + KURB * Math.cos(w), DY + KURB * Math.sin(w)], lage = [0, 1, 2].map(i => `M${ecken([[DX + (DR - 14 * i) * Math.cos(w * 0.3 + i), DY + (DR - 14 * i) * Math.sin(w * 0.3 + i)]])}`);
    let s = form(`M${DX - 84},${YH}L${DX - 14},${DY - 24}h28L${DX + 84},${YH}h-30L${DX},${DY + 40}L${DX - 54},${YH}Z`, WEISS, 5) + strich(`M${DX - 48},${YH - 60}H${DX + 48}`, 5) + kiste(DX - 104, YH - 6, 208, 16, INK, 4);
    s += ring(DX, DY, DR + 10, WEISS, 5) + ring(DX, DY, DR - 4, INK, 4) + strich([0, 1, 2, 3, 4, 5].map(i => { const a = w + i * Math.PI / 3; return `M${ecken([[DX + 22 * Math.cos(a), DY + 22 * Math.sin(a)]])}L${ecken([[DX + 42 * Math.cos(a), DY + 42 * Math.sin(a)]])}`; }).join(""), 5, WEISS);
    return { hinten: s, kurbel: strich(`M${DX},${DY}L${ecken([g])}`, 20) + strich(`M${DX},${DY}L${ecken([g])}`, 10, WEISS) + ring(DX, DY, 13, WEISS, 5) + ring(g[0], g[1], 12, INK, 4), g };
  };
  const schluessel = (x, y, w, l = 150) => gedreht(x, y, w, form(`M-9,30V${-l}h18V30Z`, INK, 4) + form(`M-9,${-l + 10}q-26,-10 -22,-42l14,-14v30h34v-30l14,14q4,32 -22,42Z`, INK, 4) + ring(0, 34, 16, INK, 4) + ring(0, 34, 6, WEISS, 0));
  const strauss = (x, y, w) => gedreht(x, y, w, [[-30, -66], [0, -84], [30, -66], [-14, -52], [16, -50]].map(([a, b]) => strich(`M0,10L${a},${b}`, 4) + form(`M${a},${b + 14}q-22,-6 -16,-24q-2,-16 16,-14q18,-2 16,14q6,18 -16,24Z`, GRUEN, 4)).join("") + form("M-36,-40L0,56L36,-40L18,-30L0,-42L-18,-30Z", WEISS, 4.5) + strich("M-13,20H13", 5));
  return film("p122v", 252, function (f, R, S) {
    if (!S.h) S.h = [false, true].map(links => handZeichnen({ x: 0, y: 0, g: 0.3, haltung: "flach", ansicht: "ruecken", links, arm: 700, strich: 5.5 }).ganz);
    const [cx, cy, k] = lauf(f, [[0, [955, 590, 1.36]], [56, [962, 590, 1.36]], [92, [1190, 540, 1.34]], [128, [1180, 548, 1.3]], [146, [1080, 556, 1.12]], [184, [1080, 552, 1.12]], [222, [1160, 560, 1.22]], [252, [1162, 560, 1.225]]]); sicht(k);
    /* Kurbel und Höhe hängen zusammen: hin und her, dann los */
    const halt = f < LOS ? 0.5 * Math.sin(f * 0.15) * (f > SEHEN ? 1 - lin(f, SEHEN, 10) * 0.8 : 1) : 0.1, frei = f < LOS ? 0 : f < UNTEN ? lin(f, LOS, UNTEN - LOS) ** 2 : 1, winkel = -0.9 + halt - frei * 17 + feder(f - UNTEN, 0.7, 0.6, 9);
    const hoehe = f < LOS ? HOCH - 26 * halt : HOCH * (1 - frei), yf = YB - hoehe, W_ = winde(winkel);
    let s = steg(-160, 2080, 800, 930, 60, 26);
    /* hinter dem Vorhang */
    const auf = haus(lin(f, AUFZU, 26)), xr = 958 + 724 * auf;
    s += `<clipPath id="p122vb"><rect x="256" y="60" width="1516" height="780"/></clipPath><g clip-path="url(#p122vb)"><rect x="256" y="60" width="1516" height="736" fill="${R}"/>` + kiste(240, YH, 1548, 60, WEISS, 5);
    s += NATUR.leiter ? kiste(1130, 250, 12, 546, WEISS, 4) + kiste(1196, 250, 12, 546, WEISS, 4) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => kiste(1142, 290 + i * 64, 54, 11, WEISS, 4)).join("") : "";
    s += kiste(RX - 60, 204, 520, 18, INK, 4);
    // Seil: vom Rücken über zwei Rollen zur Trommel
    const zug = f >= LOS && f < UNTEN + 10 ? 7 * Math.sin(f * 2.2) * (1 - lin(f, UNTEN, 10)) : 0, hak = [SX + 2, yf - 60 * G], seilA = f < UNTEN + 6 ? hak : [RX + 6 * Math.sin((f - UNTEN) * 0.25) * Math.exp(-(f - UNTEN) / 40), 520 - 20 * lin(f, UNTEN + 6, 12)];
    s += strich(`M${RX - 24},244Q${RX - 24 + zug},${r1((244 + seilA[1]) / 2)} ${ecken([seilA])}`, 7) + (f >= UNTEN + 6 ? form(`M${r1(seilA[0] - 9)},${r1(seilA[1])}h18v14h-18Z`, INK, 3) + strich(`M${r1(seilA[0])},${r1(seilA[1] + 14)}v12q14,4 12,-10`, 5) : "");
    s += strich(`M${RX},220H${ROLLE2}M${ROLLE2 + 24},244V${DY}`, 7) + [RX, ROLLE2].map(x => kiste(x - 7, 214, 14, 32, WEISS, 4) + ring(x, 244, 24, WEISS, 5) + ring(x, 244, 6, INK, 0)).join("") + W_.hinten;
    /* die zwei an der Winde */
    const sieht = f > SEHEN, winkt = sanft(lin(f, LOS - 4, 7)), faengt = sanft(lin(f, FANG - 14, 9));
    let a = spiel(f, { wer: "zwei-knoten", x: AX, y: YH + 6, g: G, blick: 80, saat: 3, arme: [{}, {}] }, [[SEHEN, 8, { blick: 38 }], [LOS - 5, 8, { blick: 8 }], [UNTEN + 4, 8, { blick: 320 }], [FANG - 16, 8, { blick: 350 }]]);
    const gr = greif(W_.g, 1, { hand: "faust", haelt: true }), wink = i => ({ zu: [a.x + (i ? 1 : -1) * (29 + 5 * Math.sin(f * 0.75 + i)) * G, a.y - 80 * G], hand: "offen" }), hat = [a.x + 8 * G, a.y - 47 * G];
    a = { ...a, ...miene(f, [[0, "muehe"], [SEHEN + 2, "staunt"], [KLATSCH + 6, "froh"], [UNTEN - 4, "staunt"], [UNTEN + 22, "ruhig"], [FANG, "staunt"], [FANG + 16, "froh"]]), lid: MENSCH.lid(f, 3) };
    a.arme = f < LOS - 4 ? [gr, gr] : [0, 1].map(i => { const nieder = sanft(lin(f, UNTEN + 2, 9)), w1 = { von: { ...gr }, nach: wink(i), t: winkt, hand: "offen" }; if (nieder <= 0) return w1; const st = { von: wink(i), nach: {}, t: nieder, hand: "faust" }; return faengt > 0 ? greif([hat[0] + (i ? 6 : -10), hat[1] + (i ? 4 : 16)], faengt, { hand: "faust", haelt: true, lage: "vorn" }) : st; });
    let b = spiel(f, { wer: "vollbart", x: BX, y: YH + 6, g: G, blick: 280, saat: 6, arme: [{}, {}] }, [[SEHEN + 5, 9, { blick: 345 }]]); const bw = sanft(lin(f, KLATSCH + 12, 9)), dre = 5 * Math.sin(f * 0.24) * (1 - lin(f, SEHEN, 6));
    b = { ...b, ...miene(f, [[0, "muehe"], [SEHEN + 7, "staunt"], [KLATSCH + 12, "froh"], [UNTEN - 2, "staunt"], [UNTEN + 26, "froh"]]), lid: MENSCH.lid(f, 6) };
    const sh = punkt([BX - 76, YH - 150 + dre], [BX + 22 * G + 7 * Math.sin(f * 0.5) * bw, YH - 74 * G], bw), sw = mische(-52 + dre, 14 + 13 * Math.sin(f * 0.5 - 0.6), bw);
    b.arme = [bw > 0.3 ? {} : { von: {}, nach: { zu: [sh[0] + 16, sh[1] + 20], hand: "faust" }, t: 1 - bw / 0.3 }, { zu: sh, hand: "faust", haelt: true }];
    const bs = stelle({ ...b, ding: schluessel(sh[0], sh[1], sw, 118) });
    s += bs.svg; const as = stelle({ ...a, ding: f < LOS ? W_.kurbel : f >= FANG ? strauss(hat[0] - 2, hat[1] - 10, 4 + feder(f - FANG, 8, 0.7, 7)) : "" }); s += (f >= LOS ? W_.kurbel : "") + as.svg + "</g>";
    /* Vorhang, rechte Hälfte wird aufgezogen */
    s += stoff(250, 962, 8, 822, R, 0) + stoff(xr, 1780, 8, 822, R, f > AUFZU ? 10 * Math.sin((f - AUFZU) * 0.3) * Math.exp(-(f - AUFZU) / 26) : 0) + rahmen();
    /* Schnur mit Quaste, an ihr zieht die Figur */
    const ruck = 58 * sanft(lin(f, ZIEH + 2, 7)) * (1 - sanft(lin(f, AUFZU + 6, 10))), schw_ = f > AUFZU + 6 ? 12 * Math.sin((f - AUFZU - 6) * 0.22) * Math.exp(-(f - AUFZU - 6) / 30) : 0, qx = 1072 + schw_, qy = 556 + ruck;
    s += strich(`M1072,190L${ecken([[qx, qy]])}`, 4) + ring(qx, qy + 8, 9, INK, 3) + form(`M${r1(qx - 9)},${r1(qy + 16)}h18l7,44h-32Z`, INK, 3);
    /* vorn auf der Bühne */
    let p;
    if (f < UNTEN + 8) {
      const schw = 3 * Math.sin(f * 0.11), st = fussstand(SX, yf, G, 0), zi = sanft(lin(f, ZIEH - 8, 10)) * (1 - sanft(lin(f, AUFZU + 12, 10))), pl = f >= UNTEN ? Math.exp(-(f - UNTEN) / 5) : 0;
      p = { wer: "zylinder", x: SX, y: yf, g: G, blick: 0, saat: 1, lid: MENSCH.lid(f, 1), ...miene(f, [[0, "froh"], [ZIEH - 8, "ruhig"], [AUFZU + 10, "froh"], [LOS + 2, "staunt"]]), huefte: [0, 9 * pl], beine: st.map((q, i) => ({ fuss: [q.fuss[0] + (i ? 1 : -1) * 3, q.fuss[1] + (f < UNTEN ? (i ? -10 - schw : schw) : 0)], winkel: f < UNTEN ? (i ? 14 : -14) : 0 })) };
      const breit = i => ({ winkel: [70 + 5 * Math.sin(f * 0.13 + i), 14], hand: "offen" }), hoch = { winkel: [128, 12], hand: "offen" }, zeigt = sanft(lin(f, AUFZU + 16, 9)), fl = sanft(lin(f, LOS + 1, 4));
      const hz = [qx, qy - 14];
      p.arme = [fl > 0 ? { von: breit(0), nach: hoch, t: fl, hand: "offen" } : breit(0), fl > 0 ? { von: breit(1), nach: hoch, t: fl, hand: "offen" } : zi > 0 ? greif(hz, zi, { hand: f > ZIEH + 2 && f < AUFZU + 14 ? "faust" : "offen" }, zeigt > 0 ? { winkel: [78, 6], hand: "offen" } : breit(1)) : breit(1)];
    } else {
      p = spiel(f, { wer: "zylinder", x: SX, y: YB, g: G, blick: 0, saat: 1, ...MIENE.schwindel, arme: [{}, {}] }, [[UNTEN + 14, 6, MIENE.ruhig], [WEGAB, "geh", 742, { dauer: 17 }], [WEGAB + 18, 9, { blick: 30 }]]);
      const z = sanft(lin(f, WEGAB + 22, 10)); Object.assign(p, miene(f, [[0, "schwindel"], [UNTEN + 14, "ruhig"], [WEGAB + 22, "froh"]])); if (z > 0) p.arme = [{}, { von: {}, nach: { winkel: [82, 8], hand: "offen" }, t: z, hand: "offen" }];
      if (f < UNTEN + 20) { const t = sanft(lin(f, UNTEN + 8, 9)); p.arme = [0, 1].map(() => ({ von: { winkel: [128, 12] }, nach: {}, t, hand: t < 0.2 ? "offen" : "faust" })); }
      if (f < WEGAB) { const pl = Math.exp(-(f - UNTEN) / 5); p.huefte = [0, 9 * pl]; }
    }
    s += stelle(p).svg + staub(f - UNTEN, SX, YB + 4, 1, 7) + (f >= UNTEN && f < UNTEN + 8 ? schlag(f - UNTEN, SX, YB - 10, 120, 6, 2.7, 6.7, 26, 5) : "");
    /* der Strauß kommt aus dem Saal geflogen */
    if (f >= WURF && f < FANG) { const t = lin(f, WURF, FANG - WURF), q = punkt([700, 1120], [hat[0] - 2, hat[1] - 10], t); s += strauss(q[0], q[1] - 620 * t * (1 - t) - 120 * Math.sin(Math.PI * t), 4 - 360 * (1 - t)); }
    /* Hände im Saal: klatschen, halten an, klatschen schneller */
    const laut = f < ZIEH + 8 ? 1 : f < KLATSCH ? 0 : 1; [[520, 1010, 0.62, 0], [1000, 1040, 0.55, 1.4], [1420, 1000, 0.6, 2.6]].forEach(([x, y, w, ph], i) => {
      const an = i === 1 && f >= WURF - 12 && f < WURF + 24, t = laut ? Math.abs(Math.cos((f + ph * 3) * (f >= KLATSCH ? w * 1.15 : w))) : 0.75, off = 16 + 62 * t, senk = 0;
      for (const d of [-1, 1]) s += gedreht(x + d * off, y + senk - 10 * (1 - t), d * mische(-4, 14, t), S.h[d < 0 ? 1 : 0]);
      if (laut && t < 0.2) s += schlag(2, x, y - 120, 20, 4, 3.9, 5.5, 20, 4);
    });
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1222 Teig bis auf die Straße --------------------------------------- */
const p122teig = (() => {
  /* Schräge Parallelsicht, damit eine Fahrt nach rechts nichts verzerrt: x nach rechts, h hoch, z nach hinten */
  const B = 960, o = (x, h = 0, z = 0) => [x + 0.55 * z, B - h - 0.75 * z], G = 3.6, YF = B - 15, TX = 900, TH = 100, R0 = 23, Z0 = 45, Z1 = 105, ANF = 250;
  const WAND = 1330, STR = [1590, 2420], ENDE_X = 2084, STEHT = 170;
  const flaeche = (x0, x1, h, z0, z1, fill = WEISS, w = 5) => eck([o(x0, h, z0), o(x1, h, z0), o(x1, h, z1), o(x0, h, z1)], fill, w);
  const vorn = (x0, x1, h0, h1, z, fill = WEISS, w = 5) => { const [a, b] = o(x0, h1, z); return kiste(a, b, x1 - x0, h1 - h0, fill, w); };
  /* Leitlinie des Teigs: Tischplatte, über die Kante, hinunter, Boden. s zählt ab ANF; liefert Punkt und Richtung nach außen */
  const R2 = 44, A1 = TX - ANF - 12, B1 = A1 + 12 * Math.PI / 2, C1 = B1 + TH - 12 - R2, D1 = C1 + R2 * Math.PI / 2;
  const leit = s => {
    if (s < A1) return [ANF + s, TH, 0, 1]; if (s < B1) { const a = (s - A1) / 12; return [TX - 12 + 12 * Math.sin(a), TH - 12 + 12 * Math.cos(a), Math.sin(a), Math.cos(a)]; }
    if (s < C1) return [TX, TH - 12 - (s - B1), 1, 0]; if (s < D1) { const a = (s - C1) / R2; return [TX + R2 - R2 * Math.cos(a), R2 - R2 * Math.sin(a), Math.cos(a), Math.sin(a)]; }
    return [TX + R2 + s - D1, 0, 0, 1];
  };
  const sVon = x => x - TX - R2 + D1, dick = (s, L) => Math.max(1.6, 50 * Math.pow(330 / L, 0.55) * (1 - 0.97 * Math.pow(s / L, 0.8)) + 1);
  const LOECHER = [[1716, 66, 15], [1812, 88, 19], [1880, 60, 13], [1945, 82, 24], [2010, 62, 15], [2262, 78, 13]];
  const oval = (x, z, r) => { let d = ""; for (let i = 0; i < 30; i++) { const a = i * PI2 / 30, q = r * (1 + 0.12 * Math.sin(2 * a + x) + 0.07 * Math.sin(3 * a + 2 * x)); d += (i ? "L" : "M") + ecken([o(x + q * 1.25 * Math.cos(a), 1.5, z + q * 0.8 * Math.sin(a))]); } return d + "Z"; };
  const streifen = (fill, z0, z1) => { let s = ""; for (let x = STR[0] + 40; x < STR[1] - 40; x += 112) s += `<polygon points="${ecken([o(x, 0, z0), o(x + 56, 0, z0), o(x + 56, 0, z1), o(x, 0, z1)])}" fill="${fill}"/>`; return s; };
  const LOCHZEIT = x => 138 + (x - 1716) * 0.075;
  const teig = (L, R, weg_, loch) => {
    const v = [], u = [], n = [], SS = [0, 3, 8, 16, 26, ...Array.from({ length: 60 }, (_, i) => (i + 1) * L / 60), ...[0, .25, .5, .75, 1].flatMap(t => [mische(A1, B1, t), mische(C1, D1, t)])].filter(q => q <= L).sort((a, b) => a - b); for (const s of SS) { const [x, h, a, b] = leit(s), d = dick(s, L) * Math.sqrt(klemme((s + 3) / 26)); v.push(o(x + a * d, h + b * d, Z0)); u.push(o(x, h, Z0)); n.push(o(x + a * d, h + b * d, Z1)); }
    const loecher = LOECHER.map(([x, z, r]) => { const t = loch(x); return t > 0.05 ? oval(x, z, r * t) : ""; }).join("");
    let s = `<path fill-rule="evenodd" d="${zieh([...v, ...n.reverse()])}Z${loecher}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}" stroke-linejoin="round"/>`;
    /* wo er dünn ist, scheint der Zebrastreifen durch */
    const xe = leit(L)[0]; if (xe > STR[0]) s += `<clipPath id="p122te"><path clip-rule="evenodd" d="${zieh([o(STR[0], 2, Z0 + 3), o(xe - 6, 2, Z0 + 3), o(xe - 6, 2, Z1 - 3), o(STR[0], 2, Z1 - 3)])}Z${loecher}"/></clipPath><g clip-path="url(#p122te)">${streifen(R, Z0, Z1)}</g>`;
    return s + form(zieh([...v, ...u.reverse()]) + "Z", WEISS, 4.5);
  };
  /* Rolle: Mitte (x, h), Achse nach hinten; w dreht den Stirnkreis */
  const rolle = (x, h, w) => {
    const a = o(x, h, Z0 - 6), b = o(x, h, Z1 + 6), ga = o(x, h, Z0 - 34), gb = o(x, h, Z1 + 32), l = (p, q, d, c) => `<path d="M${ecken([p])}L${ecken([q])}" stroke="${c}" stroke-width="${r1(d)}" fill="none"/>`;
    let s = l(b, gb, 17, INK) + l(b, gb, 17 - 8 * Q, WEISS) + l(a, b, R0 * 2 + 5 * Q, INK) + ring(b[0], b[1], R0, GRUEN, 5) + l(a, b, R0 * 2 - 5 * Q, GRUEN) + ring(a[0], a[1], R0, GRUEN, 5);
    s += ring(a[0] + 14 * Math.cos(w), a[1] + 14 * Math.sin(w), 3, INK, 0) + ring(a[0] - 14 * Math.cos(w), a[1] - 14 * Math.sin(w), 3, INK, 0);
    return s + l(a, ga, 17 + 0 * Q, INK) + l(a, ga, 17 - 8 * Q, WEISS) + ring(ga[0], ga[1], 8.5, WEISS, 4);
  };
  const griffe = (x, h) => [o(x, h, Z0 - 24), o(x, h, Z1 + 22)];
  const topf = (x, y, b, h) => kiste(x, y - h, b, h, WEISS, 4) + kiste(x - 4, y - h - 10, b + 8, 10, WEISS, 4);
  const haus_ = R => {
    const [x0, y0] = o(-50, 0, 135), oben = 330; let s = kiste(x0, oben - 101, WAND - x0 + 74, y0 - oben + 101, WEISS, 5);
    s += eck([[-50, oben], o(-50, B - oben, 135), [x0, y0], [-50, B]], WEISS, 5);
    // Küche: Fenster, Regal, Herd, Lampe, Uhr, Garderobe
    s += kiste(560, 410, 210, 190, WEISS, 5) + strich("M665,410V600M560,505H770", 5) + kiste(546, 600, 238, 16, WEISS, 5) + topf(590, 600, 34, 30) + strich("M607,560q-16,-20 -6,-34M607,560q14,-16 8,-30M607,560v-26", 4);
    s += kiste(110, 500, 300, 14, WEISS, 5) + topf(136, 500, 50, 58) + topf(204, 500, 40, 40) + kiste(262, 432, 44, 68, WEISS, 4) + strich("M272,452h24M272,466h24", 3) + topf(326, 500, 54, 48);
    s += kiste(80, 640, 190, y0 - 640, WEISS, 5) + kiste(104, 700, 142, 110, INK, 5) + strich("M112,684h126", 6) + [120, 158, 196, 230].map(x => ring(x, 660, 6, WEISS, 4)).join("") + kiste(110, 600, 90, 40, WEISS, 5) + strich("M96,612h14M200,612h14", 6);
    s += ring(940, 470, 46, WEISS, 5) + strich("M940,470V440M940,470l20,12", 5);
    s += kiste(1070, 540, 180, 12, WEISS, 4) + strich("M1096,552v22M1160,552v22M1222,552v22", 5) + form("M1086,574h22l16,120h-54Z", WEISS, 4.5) + form("M1206,574q-8,60 4,96q12,-36 12,-96Z", WEISS, 4) + kiste(1080, 806, 160, 12, WEISS, 4) + strich("M1092,818v38M1228,818v38", 5) + form("M1100,806v-24h22l20,12v12Z", WEISS, 4);
    // Türrahmen hinten, Türblatt steht nach außen offen
    const [tx, ty] = o(WAND, 0, 135); s += kiste(tx + 55, ty - 424, 150, 424, WEISS, 5) + kiste(tx + 78, ty - 396, 104, 150, R, 4) + kiste(tx + 78, ty - 200, 104, 160, WEISS, 4) + ring(tx + 190, ty - 214, 7, INK, 0);
    return s + kiste(tx, ty - 530, 55, 530, INK, 4);
  };
  const dach = () => {
    const [x, y] = o(WAND + 55, 430), oben = 330, k = o(WAND + 55, 430, 135);
    return eck([[x, oben], [k[0], oben - 101], [k[0], k[1]], [x, y]], WEISS, 5) + eck([[-110, oben - 40], [WAND + 75, oben - 40], [WAND + 149, oben - 141], [-36, oben - 141]], WEISS, 5) + kiste(300, 60, 90, 176, WEISS, 5) + kiste(288, 44, 114, 24, WEISS, 5)
      + kiste(-110, oben - 40, WAND + 185, 40, INK, 5) + kiste(-90, oben, 40, B - oben, INK, 4) + kiste(WAND, oben, 55, B - 430 - oben, INK, 4);
  };
  const auto = (f, R) => {
    const [x, y] = o(1716, 0, 235), an = f > 150 && (f < 156 || (f > 162 && f < 168)) || f > 236 && f < 242, wisch = 34 * Math.sin(Math.max(0, f - 60) * 0.16);
    let s = kiste(x - 112, y - 34, 40, 38, INK, 4) + kiste(x + 72, y - 34, 40, 38, INK, 4) + eck([[x - 92, y - 118], [x - 70, y - 210], [x + 70, y - 210], [x + 92, y - 118]], WEISS, 5);
    s += `<clipPath id="p122au"><polygon points="${ecken([[x - 80, y - 122], [x - 62, y - 200], [x + 62, y - 200], [x + 80, y - 122]])}"/></clipPath><g clip-path="url(#p122au)">` + ohne(x - 90, y - 210, 180, 100, R) + stelle({ wer: "bob-mit-pony", x: x + 24, y: y + 44, g: 2.5, blick: f > 196 ? 30 : f > 128 ? 0 : -35, augen: "punkt", mund: f > 214 ? "schief" : "gerade", lid: MENSCH.lid(f, 9), arme: [{}, {}] }).svg + "</g>" + eck([[x - 80, y - 122], [x - 62, y - 200], [x + 62, y - 200], [x + 80, y - 122]], "none", 4);
    s += strich([-34, 30].map(d => `M${r1(x + d)},${r1(y - 122)}l${r1(46 * Math.sin((wisch - 8) * 0.0175 * 1.4))},${r1(-52 * Math.cos((wisch - 8) * 0.0175))}`).join(""), 4);
    s += form(`M${r1(x - 122)},${r1(y - 22)}V${r1(y - 96)}q0,-24 24,-24H${r1(x + 98)}q24,0 24,24V${r1(y - 22)}Z`, WEISS, 5) + kiste(x - 44, y - 92, 88, 30, INK, 4) + kiste(x - 128, y - 42, 256, 22, WEISS, 5) + kiste(x - 30, y - 40, 60, 18, WEISS, 3);
    for (const d of [-88, 88]) s += ring(x + d, y - 78, 17, WEISS, 5) + (an ? strahlen(x + d, y - 78, 25, 42, 8, 5) : ring(x + d, y - 78, 7, WEISS, 3));
    return s;
  };
  const baum = (x, y, h, r) => kiste(x - 8, y - h, 16, h, WEISS, 4) + ring(x, y - h - r * 0.7, r, WEISS, 5) + strich(`M${x - r * 0.4},${y - h - r * 0.8}q${r * 0.2},${r * 0.24} ${r * 0.5},0M${x},${y - h - r * 0.3}q${r * 0.2},${r * 0.2} ${r * 0.45},0`, 3);
  const buehne = (f, R) => {
    let s = NATUR.wolke(1740, 150, 330, { form: 1, strich: 5 * Q }) + NATUR.wolke(2300, 300, 240, { form: 0, strich: 5 * Q }) + NATUR.wolke(2120, 20, 200, { form: 2, strich: 5 * Q });
    s += flaeche(STR[0], STR[1], 0, 130, 420, WEISS, 5) + flaeche(STR[1], 2700, 0, 130, 230) + baum(2640, 826, 250, 86);
    s += eck([[-110, B], [2690, B], [2690, B + 26], [-110, B + 26]], WEISS, 5) + flaeche(-110, 2690, 0, 0, 135);
    for (let x = 60; x < WAND; x += 118) s += strich(`M${ecken([o(x, 0, 2)])}L${ecken([o(x, 0, 133)])}`, 3); s += strich(`M${ecken([o(-50, 0, 66)])}H${WAND + 36}`, 3);
    s += flaeche(WAND, WAND + 55, 0, 0, 135, R, 4) + strich([1460, 1525].map(x => `M${ecken([o(x, 0, 2)])}L${ecken([o(x, 0, 133)])}`).join("") + [2500, 2580].map(x => `M${ecken([o(x, 0, 2)])}L${ecken([o(x, 0, 228)])}`).join(""), 3);
    s += STR.map(x => flaeche(x - 9, x + 9, 0, 0, 135, WEISS, 4)).join("") + streifen(INK, 10, 126);
    const [lx, ly] = o(2476, 0, 120); s += haus_(R) + auto(f, R) + kiste(lx - 6, ly - 520, 12, 520, WEISS, 4) + form(`M${lx},${ly - 512}q0,-34 -40,-34h-34`, "none", 8) + form(`M${lx - 116},${ly - 536}q0,-28 34,-28t34,28Z`, INK, 4) + kiste(lx - 14, ly - 60, 28, 60, WEISS, 4);
    // Tisch
    const bein = (x, z) => vorn(x, x + 18, 0, TH - 14, z, WEISS, 4); s += bein(200, 112) + bein(TX - 40, 112) + bein(170, 38) + bein(TX - 44, 38) + flaeche(150, TX, TH, 32, 118) + vorn(150, TX, TH - 18, TH, 32) + eck([o(TX, TH - 18, 32), o(TX, TH, 32), o(TX, TH, 118), o(TX, TH - 18, 118)], WEISS, 4);
    return s + topf(200, o(0, TH, 80)[1], 44, 44);
  };
  return film("p122t", 272, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [610, 660, 1.3]], [40, [760, 665, 1.3]], [76, [960, 690, 1.34]], [104, [1310, 676, 1.25]], [140, [1800, 660, 1.2]], [168, [2090, 650, 1.2]], [186, [2090, 640, 1.18]], [226, [1570, 575, 0.93]], [262, [1580, 578, 0.945]]]); sicht(k);
    /* Wege: am Tisch entlang, dann gebückt durch die Tür */
    const g1 = MENSCH.gang(f, { von: 372, bis: 836, y: YF, ab: 14, g: G, schritt: 24, takt: 44 / 6.4, blick: 90 }), T2 = 84, n2 = Math.round((ENDE_X - 836) / (26 * G)), g2 = MENSCH.gang(f, { von: 836, bis: ENDE_X, y: YF, ab: T2, g: G, schritt: 26, takt: (STEHT - T2) / (n2 + 1), blick: 90 });
    const roll = f < 60 ? 24 * Math.sin((f + 4) * 0.42) * (1 - sanft(lin(f, 46, 14))) : 0, xf = f < T2 ? g1.x : g2.x, tief = sanft(lin(f, 58, 20)) * (1 - sanft(lin(f, STEHT, 9)));
    /* Ort der Rolle auf der Leitlinie: am Tisch vor der Figur, dann über die Kante und auf dem Boden weiter */
    const sA = q => q + 84 - ANF, sPin = f < 58 ? sA(g1.x) + roll : f < T2 ? mische(sA(g1.x) + roll, sVon(836 + 126), fahrt(f, 58, T2 - 58, 0.3)) : sVon(xf + 126) + 74 * haus(lin(f, STEHT - 1, 16));
    let weit = 0; for (let i = 0; i <= Math.min(f, 58); i++) weit = Math.max(weit, sA(MENSCH.gang(i, { von: 372, bis: 836, y: YF, ab: 14, g: G, schritt: 24, takt: 44 / 6.4, blick: 90 }).x) + 24 * Math.sin((i + 4) * 0.42) * (1 - sanft(lin(i, 46, 14))));
    const L = Math.min(Math.max(weit, sPin) + 14, sVon(ENDE_X + 126) + 14), D = f >= STEHT - 1 && sPin > L ? 0 : dick(Math.min(sPin, L), L) * 0.6, [px, ph, na, nb] = leit(sPin), rx = px + na * (R0 + D), rh = ph + nb * (R0 + D), pin = rolle(rx, rh, sPin / R0);
    const xe = leit(L)[0], loch = x => haus(lin(f, LOCHZEIT(x), 14));
    let s = buehne(f, R);
    const Hx = ENDE_X + 40, YH = B - 100, heb = haus(lin(f, 216, 17)), H2 = { wer: "kochmuetze", g: G, saat: 3 };
    s += teig(L, R, 0, loch);
    if (f < STEHT + 9) {
      const [n, h] = griffe(rx, rh), los = sanft(lin(f, STEHT, 7)), G_ = f < T2 ? g1 : g2, b = tief > 0 ? MENSCH.beuge(Math.max(tief, 0.001)) : { lehne: 0, huefte: [0, 0], kopf: { neig: 0 } }, schwung = f < 58 ? roll * 0.22 : 0;
      const arm = (q, i) => los > 0 ? { von: { zu: q, hand: "faust" }, nach: {}, t: los } : { zu: q, hand: "faust", ...(i ? { lage: "hinten" } : {}) };
      const p = { ...H2, ...G_, y: YF, ...(b.kruemme ? { kruemme: b.kruemme } : {}), lehne: (G_.lehne || 0) * (1 - tief) + b.lehne + schwung * (1 - tief) + 5 * (1 - tief) * (1 - los), huefte: [b.huefte[0], (G_.huefte ? G_.huefte[1] : 0) * (1 - 0.4 * tief) + b.huefte[1]], kopf: { neig: b.kopf.neig * 0.5 }, arme: [arm(n, 0), arm(h, 1)], augen: "punkt", brauen: f > 60 && f < STEHT ? "tief" : undefined, mund: f < 60 ? "ruhig" : f < STEHT ? "gepresst" : "gerade", lid: MENSCH.lid(f, 3) };
      s += los > 0 || tief > 0.3 ? pin + stelle(p).svg : stelle({ ...p, ding: pin }).svg; // gebückt liegt der Kopf vor der Rolle
    } else {
      /* steigt über den Teig, dreht sich um, bückt sich und hebt den Rand vor das Gesicht */
      const A = [ENDE_X, YF], Z = [Hx, YH], P = { ...H2, blick: 180, arme: [{}, {}], augen: "punkt", mund: "gerade", lid: MENSCH.lid(f, 3) };
      let q = f < STEHT + 15 ? spiel(f, { ...P, x: A[0], y: YF, blick: 90 }, [[STEHT + 9, 6, { blick: 180 }]]) : f < STEHT + 29 ? { ...P, ...steigt(f, STEHT + 15, 14, A, Z, G, 180, 1) } : spiel(f, { ...P, x: Hx, y: YH }, [[STEHT + 29, 9, { blick: 0 }]]);
      if (f < STEHT + 29) s = s + pin + stelle(q).svg;
      else {
        const nimm = sanft(lin(f, 208, 8)), v = 0.9 * nimm * (1 - sanft(lin(f, 217, 13))), gx = 23 * G, yb = o(0, 0, Z1)[1] - 8, yh = mische(yb, YH - 87 * G, heb), hx = [Hx - gx, Hx + gx], zug = feder(f - 234, 5, 0.6, 8);
        if (nimm > 0) q = { ...P, x: Hx, y: YH, blick: 0, vor: v, huefte: [0, mische(7 * nimm, 9, heb)], kopf: { neig: 0, dy: 2 * heb }, beine: fussstand(Hx, YH, G, 0), arme: [0, 1].map(i => greif([hx[i], Math.min(yh, YH - 14 * G) + zug * 0], nimm, { hand: "faust", haelt: true })), lid: f > 243 && f < 249 ? 1 : 0, augen: heb > 0.9 ? "punkt" : "punkt", brauen: heb > 0.95 ? "hoch" : undefined, mund: f > 250 ? "schief" : "gerade", seh: f > 232 && f < 240 ? [-0.9, 0] : f >= 249 && f < 257 ? [0.9, 0] : undefined };
        let blatt = "";
        if (heb > 0.01) {
          const y0 = o(0, 0, Z0)[1], xl = Hx - 128, xr = Hx + 104, h0 = stelle({ ...q, ding: "@@" }).kopf, r = 44 * sanft(lin(f, 219, 10)), hx_ = h0[0], hy = h0[1] + 7, top = q.arme[0].zu[1] - 4; let d = "";
          for (let i = 0; i < 40; i++) { const a = i * PI2 / 40, q2 = r * (1 + 0.045 * Math.sin(3 * a + 1) + 0.03 * Math.sin(5 * a)); d += (i ? "L" : "M") + ecken([[hx_ + q2 * Math.cos(a), hy + q2 * 0.98 * Math.sin(a)]]); }
          const kl = (x, y, a, b) => { let t = ""; for (let i = 0; i < 30; i++) { const w = i * PI2 / 30, m = 1 + 0.12 * Math.sin(2 * w + x) + 0.08 * Math.sin(3 * w); t += (i ? "L" : "M") + ecken([[Hx + x + a * m * Math.cos(w), mische(yb, y0, 0.5) + (y * (y0 - top)) + b * m * Math.sin(w)]]); } return t + "Z"; };
          const zu = heb > 0.7 ? kl(-52, -0.42, 15 * lin(f, 226, 8), 19 * lin(f, 226, 8)) + kl(48, -0.3, 10 * lin(f, 228, 8), 14 * lin(f, 228, 8)) : "", rand = `M${ecken([[xl, y0]])}C${ecken([[xl + 42, y0 - (y0 - top) * 0.4], [hx[0] - 26, top + 30], [hx[0] - 8, top]])}Q${ecken([[Hx, top + 14], [hx[1] + 8, top]])}C${ecken([[hx[1] + 22, top + 40], [xr - 24, y0 - (y0 - top) * 0.4], [xr, y0]])}Z`;
          blatt = `<path fill-rule="evenodd" d="${rand}${r > 2 ? d + "Z" : ""}${zu}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}" stroke-linejoin="round"/>` + (heb > 0.6 ? strich(`M${ecken([[hx[0] - 4, top + 26]])}Q${ecken([[hx[0] - 14, top + 120], [xl + 66, y0 - 26]])}M${ecken([[hx[1] + 4, top + 30]])}Q${ecken([[hx[1] + 10, top + 130], [xr - 44, y0 - 24]])}`, 3.5) : "");
          blatt += `<ellipse cx="${r1(Hx - 6)}" cy="${r1(y0 - 34 * heb - 6)}" rx="54" ry="${r1(18 * heb + 1)}" fill="${R}"/>`;
        }
        s += pin + stelle({ ...q, ding: blatt || undefined }).svg;
      }
    }
    s += dach();
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1223 Falte an der dritten Schwelle ---------------------------------- */
const p122falte = (() => {
  /* Zimmerflucht in Einheiten der Figur (97 hoch): z 0 ist die Rückwand des ersten Zimmers, die Kamera steht bei großem z und schaut zurück */
  const ZI = 230, SCHW = [ZI, 2 * ZI, 3 * ZI], WX = 190, HO = 236, TB = 76, TH = 176, TE = 42, Z0 = 34, STAU = 3 * ZI - 26, ZIEL = 3 * ZI + 130, KICK = 20, STEHT = 112, FASST = 142, WELLE = 160, FREI = 206;
  const { auge, bahn: rb, mensch, plus, fest, lin: ln, feld } = RAUM, LEUTE = [{ wer: "tolle", x: -61, z: 118, saat: 3 }, { wer: "bob-mit-pony", x: 61, z: 2 * ZI - 74, saat: 5 }, { wer: "schirmmuetze", x: -62, z: 3 * ZI - 78, saat: 2 }];
  /* Weg der Rolle: Stoß, gleichmäßig, Hopser über die Schwellen, Anstoß an der dritten, später weiter */
  const rolle = f => { if (f < KICK) return Z0 + 40; if (f < STEHT) return mische(Z0 + 40, STAU, fahrt(f, KICK, STEHT - KICK, 0.08)); if (f < FREI) return STAU - feder(f - STEHT, 9, 0.6, 5); return mische(STAU, ZIEL, haus(lin(f, FREI, 34))); };
  const radius = z => Math.sqrt(70 + 0.95 * (ZIEL - z)), huepf = z => { let h = 0; for (const s of SCHW) { const t = (z - s + 30) / 66; if (t > 0 && t < 1) h = Math.max(h, 4 * 15 * t * (1 - t)); } return h; };
  const wellenort = f => mische(STAU - 62, -30, fahrt(f, WELLE, 38, 0.1));
  const hoehe = (x, z, f, zr) => {
    let h = 0.6; for (const s of SCHW) h = Math.max(h, 7.5 * sanft(1 - (Math.abs(z - s) - 5) / 9));
    const a = f < STEHT ? 0 : f < WELLE ? 58 * haus(lin(f, STEHT, 14)) + feder(f - STEHT - 8, 9, 0.6, 7) : 58 * (1 - 0.35 * lin(f, WELLE, 38)), zf = f < WELLE ? STAU - 62 : wellenort(f), d = Math.abs(z - zf) / 30; if (d < 1 && a > 0.5) h += a * Math.cos(d * Math.PI / 2) ** 2 * (1.08 - 0.34 * (x / TE) ** 2 + 0.05 * Math.sin(x * 0.12 + 1));
    if (f < WELLE && a > 0) { const e = Math.abs(z - zf + 58) / 24; if (e < 1) h += 0.34 * a * Math.cos(e * Math.PI / 2) ** 2; }
    LEUTE.forEach(p => { const u = hebt(p, f); if (u > 0) { const e = Math.abs(z - p.z) / 62; if (e < 1) h += u * Math.cos(e * Math.PI / 2) ** 2 * (0.42 + 0.58 * Math.sign(p.x) * x / TE); } });
    return Math.max(h, 0.6);
  };
  const an = p => FASST + (3 * ZI - p.z) * 0.012, durch = p => WELLE + 38 * (STAU - 62 - p.z) / (STAU - 26);
  /* so hoch hält jede Figur ihre Kante: anheben, beim Durchlauf hochreißen, ablegen */
  const hebt = (p, f) => { const t = durch(p); return 15 * sanft(lin(f, an(p) + 6, 8)) * (1 - sanft(lin(f, t + 8, 8))) + 34 * sanft(lin(f, t - 7, 6)) * (1 - sanft(lin(f, t + 2, 9))); };
  const raeume = R => W3 => {
    for (let i = 0; i < 4; i++) {
      const a = i * ZI, b = a + ZI, L = []; for (let x = -WX + 38; x < WX; x += 38) L.push(ln([[x, a], [x, b]], 2.5));
      W3.flaeche([[-WX, 0, a], [WX, 0, a], [WX, 0, b], [-WX, 0, b]], { fuell: i % 2 ? R : WEISS, w: 4, deko: i % 2 ? [] : L.map(q => ({ ...q, p: q.p.map(([x, z]) => [x, 0, z]) })) });
      for (const s of [-1, 1]) {
        const w = s * WX, p = (z, y) => [w, y, z], deko = [{ p: [p(a, 14), p(b, 14)], w: 3 }];
        if ((i + (s > 0 ? 1 : 0)) % 2) deko.push({ p: [p(a + 66, 74), p(b - 66, 74), p(b - 66, 176), p(a + 66, 176)], zu: true, fuell: PAPIER, w: 4.5 }, { p: [p(a + ZI / 2, 74), p(a + ZI / 2, 176)], w: 4 }, { p: [p(a + 66, 128), p(b - 66, 128)], w: 4 });
        else deko.push({ p: [p(a + 78, 96), p(b - 78, 96), p(b - 78, 160), p(a + 78, 160)], zu: true, fuell: i % 2 ? WEISS : R, w: 4.5 });
        W3.flaeche([p(a, 0), p(b, 0), p(b, HO), p(a, HO)], { fuell: WEISS, w: 5, deko });
      }
      if (i < 3) { // Wand mit Türöffnung, Schwelle
        for (const [x0, x1, y0, y1] of [[-WX, -TB, 0, HO], [TB, WX, 0, HO], [-TB, TB, TH, HO]]) W3.quader([x0, x1], [y0, y1], [b - 6, b + 6], { w: 5, ohne: "uo", fuell: PAPIER, seite: { l: WEISS, r: WEISS }, deko: { h: y0 ? [] : i === 2 ? (x0 < 0 ? [feld(34, 92, 46, 62, WEISS, 4.5), feld(42, 100, 30, 46, R, 3), ln([[0, 14], [114, 14]], 3)] : [ln([[0, 14], [114, 14]], 3), feld(26, 104, 60, 44, WEISS, 4.5), feld(33, 111, 46, 30, INK, 3)]) : [ln([[0, 14], [114, 14]], 3), feld(x0 < 0 ? 30 : 40, 100, 44, 44, WEISS, 4)] } });
        W3.quader([-TB, TB], [0, 6], [b - 7, b + 7], { fuell: WEISS, seite: i === 2 ? { h: GRUEN } : {}, w: 4 });
      }
    }
    W3.flaeche([[-WX, 0, 0], [WX, 0, 0], [WX, HO, 0], [-WX, HO, 0]], { fuell: PAPIER, w: 5, deko: [feld(-26, 122, 52, 70, WEISS, 4)].map(q => ({ ...q, p: q.p.map(([x, y]) => [x, y, 0]) })) });
    // Möbel: Kommode im zweiten, Regal im dritten, Sessel und Stehlampe
    W3.quader([-188, -140], [0, 74], [ZI + 60, ZI + 170], { w: 4.5, deko: { r: [ln([[0, 36], [110, 36]], 3), ln([[46, 54], [64, 54]], 5), ln([[46, 18], [64, 18]], 5)] } });
    W3.quader([148, 188], [0, 150], [2 * ZI + 50, 2 * ZI + 176], { w: 4.5, deko: { l: [ln([[0, 50], [126, 50]], 4), ln([[0, 100], [126, 100]], 4), feld(12, 50, 14, 36, INK, 3), feld(28, 50, 12, 42, WEISS, 3), feld(42, 50, 16, 34, WEISS, 3), feld(78, 100, 30, 26, WEISS, 3), feld(20, 6, 40, 34, WEISS, 3), feld(76, 0, 14, 40, INK, 3)] } });
  };
  return RAUM.film("p122f", 256, function (f, R, D, S) {
    const zr = rolle(f), cz = rb(f, [[0, 330], [14, 334], [100, 3 * ZI + 210], [134, 3 * ZI + 176], [150, 3 * ZI + 178], [186, 3 * ZI + 260], [256, 3 * ZI + 268]]), cy = rb(f, [[0, 96], [30, 104], [104, 132], [136, 126], [186, 142], [256, 142]]), nick = f > STEHT ? feder(f - STEHT, 0.7, 1, 5) : 0;
    const K = auge({ ort: [0, cy, cz], dreh: 180, neig: rb(f, [[0, -7], [60, -9], [110, -14], [140, -15], [190, -13], [256, -13]]) + nick }, { F: 1240, mass: 4 }), P = (x, y, z) => K.p([x, y, z]);
    let s = `<rect width="${W}" height="${H}" fill="${PAPIER}"/>` + fest(S, "w", raeume(R)).malen(K);
    /* Vase auf ihrem Sockel an der Rückwand: springt, wenn die Falte ankommt */
    const auf = Math.max(0, f - WELLE - 37), vy = auf > 0 ? Math.max(0, 30 * Math.sin(Math.PI * Math.min(auf / 15, 1))) + (auf > 15 ? 7 * Math.max(0, Math.sin(Math.PI * Math.min((auf - 15) / 7, 1))) : 0) : 0;
    { const [x, y, m] = P(0, 0, 14), [, y2] = P(0, 44 + vy, 14); s += kiste(x - 22 * m, P(0, 44, 14)[1], 44 * m, y - P(0, 44, 14)[1], WEISS, 4) + gedreht(x, y2, 12 * Math.sin(auf * 0.5) * Math.exp(-auf / 12), form(`M${r1(-7 * m)},0Q${r1(-20 * m)},${r1(-16 * m)} ${r1(-6 * m)},${r1(-28 * m)}V${r1(-34 * m)}H${r1(6 * m)}V${r1(-28 * m)}Q${r1(20 * m)},${r1(-16 * m)} ${r1(7 * m)},0Z`, INK, 3) + strich(`M0,${r1(-34 * m)}V${r1(-52 * m)}M0,${r1(-34 * m)}L${r1(-9 * m)},${r1(-48 * m)}M0,${r1(-34 * m)}L${r1(9 * m)},${r1(-48 * m)}`, 3)); }
    /* Teppich in Streifen von hinten nach vorn, weiße Borte und Rauten machen die Falte lesbar */
    const teile = [], leute = LEUTE.map((p, i) => [p.z, () => figur(p, i)]);
    const zs = []; for (let z = Z0; z < zr; z += 6) zs.push(z); zs.push(zr);
    for (let i = 1; i < zs.length; i++) teile.push([zs[i] - 3, () => {
      const a = zs[i - 1], b = zs[i]; if (b > cz - 12) return ""; const q = (x, z) => P(x, hoehe(x, z, f, zr), z), m = q(0, b)[2], ha = hoehe(0, a, f, zr), hb = hoehe(0, b, f, zr);
      const XS = [-TE, -TE * 0.6, 0, TE * 0.6, TE], c = Math.min(b + 1.2, zr), kante = [...XS.map(x => [x, a]), ...[...XS].reverse().map(x => [x, c])].map(([x, z]) => q(x, z).slice(0, 2)); let t = `<polygon points="${ecken(kante)}" fill="${INK}"/>`;
      const w = klemme(0.9 * m, 1.6, 5); for (const x of [-TE + 6, TE - 6]) t += `<path d="M${ecken([q(x, a).slice(0, 2)])}L${ecken([q(x, b).slice(0, 2)])}" stroke="${WEISS}" stroke-width="${r1(w)}" stroke-linecap="round"/>`;
      const n = (z, g) => { const v = ((z - Z0) % 36 + 36) % 36; return Math.max(0, 11 - Math.abs(v - 18)); }, ra = n(a), rb_ = n(c); if (ra + rb_ > 0) t += `<polygon points="${ecken([q(-ra * 1.2, a), q(ra * 1.2, a), q(rb_ * 1.2, c), q(-rb_ * 1.2, c)].map(e => e.slice(0, 2)))}" fill="${WEISS}"/>`;
      const grat = ha > 9 && ha >= hb && ha > hoehe(0, a - 6, f, zr); if (grat || hb > 12 && ha - hb > 3) t += `<path d="M${ecken([-1, -0.8, -0.6, -0.3, 0, 0.3, 0.6, 0.8, 1].map(x => q(x * TE * (grat ? 1 : 0.76), a).slice(0, 2))).replace(/ /g, "L")}" fill="none" stroke="${WEISS}" stroke-width="${r1(grat ? 5 : 3)}" stroke-linecap="round"/>`;
      return t;
    }]);
    /* die Rolle: Mantel aus Streifen, die dem Auge zugewandten zuletzt */
    teile.push([zr + 4, () => {
      const r = radius(zr), y = r + huepf(zr) + (f >= STEHT && f < STEHT + 14 ? 5 * Math.abs(Math.sin((f - STEHT) * 0.45)) * (1 - (f - STEHT) / 14) : 0), N = 14, w0 = -zr / 22; if (f >= FREI + 34 && r < 9) { const q = [[-TE, zr], [TE, zr]].map(([x, z]) => P(x, 1, z)); return strich(Array.from({ length: 13 }, (_, i) => { const x = -TE + i * TE / 6; return `M${ecken([P(x, 1, zr).slice(0, 2)])}L${ecken([P(x, 0.5, zr + 8).slice(0, 2)])}`; }).join(""), 5); }
      const fl = Array.from({ length: N }, (_, i) => { const a = i * PI2 / N, b = (i + 1) * PI2 / N, o = (x, t) => P(x, y + r * Math.sin(t), zr + r * Math.cos(t)); return { t: Math.cos((a + b) / 2) * 1 + 0.25 * Math.sin((a + b) / 2), i, p: [o(-TE, a), o(TE, a), o(TE, b), o(-TE, b)], o, a, b }; }).sort((a, b) => a.t - b.t);
      let t = ""; for (const e of fl) t += `<polygon points="${ecken(e.p.map(q => q.slice(0, 2)))}" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
      const w = klemme(0.9 * P(0, 0, zr)[2], 1.6, 5); for (const e of fl) if (e.t > 0.05) for (const x of [-TE + 6, TE - 6]) t += `<path d="M${ecken([e.o(x, e.a).slice(0, 2)])}L${ecken([e.o(x, e.b).slice(0, 2)])}" stroke="${WEISS}" stroke-width="${r1(w)}" stroke-linecap="round"/>`;
      // Rauten wandern mit der Drehung
      for (let j = 0; j < 4; j++) { const a = (((-(zr / r) + j * PI2 / 4) % PI2) + PI2) % PI2, v = Math.sin(a) > -0.6 && Math.cos(a) > 0.05; if (v && r > 9) t += `<polygon points="${ecken([e_(0, a - 0.36), e_(13, a), e_(0, a + 0.36), e_(-13, a)])}" fill="${WEISS}"/>`; } function e_(x, t) { return P(x, y + r * Math.sin(t), zr + r * Math.cos(t)).slice(0, 2); }
      return t;
    }]);
    /* drei Figuren, je eine im Zimmer; sie schauen der Rolle nach, dann fassen alle an */
    const figur = (p, i) => {
      const t0 = an(p), t1 = durch(p), s_ = Math.sign(p.x), zur = s_ > 0 ? 270 : 90, b = 0.72 * sanft(lin(f, t0 - 4, 10)) * (1 - sanft(lin(f, t1 - 6, 7))) + 0.5 * Math.sin(Math.PI * lin(f, t1 + 3, 16)), vorbei = Math.abs(zr - p.z);
      const naht = f < STEHT ? (i === 0 ? 180 : zr < p.z - 40 ? 180 - s_ * -0 : 180) : 180, dreh_ = sanft(lin(f, t0 - 16, 10)) * (1 - sanft(lin(f, t1 + 18, 10))), blick = mische(180 - s_ * (i ? -24 : 0) * 1, zur, dreh_);
      const kante = [p.x - s_ * 23, hoehe(s_ * TE, p.z, f, zr) + 3, p.z + 2], u = sanft(lin(f, t0, 7)) * (1 - sanft(lin(f, t1 + 14, 7)));
      let m = i === 0 ? miene(f, [[0, "froh"], [STEHT + 2, "staunt"], [t0 - 12, "ruhig"], [t1 - 4, "muehe"], [t1 + 14, "froh"]]) : miene(f, [[0, "ruhig"], [KICK + 26 * i, "froh"], [STEHT + 2 + 3 * (2 - i), "staunt"], [t0 - 14, "ratlos"], [t0, "muehe"], [t1 + 14, "froh"]]);
      const q = { wer: p.wer, blick, ...m, lid: MENSCH.lid(f, p.saat), ...(b > 0.01 ? MENSCH.beuge(b, 0.75) : {}) };
      q.arme = [{}, {}].map((_, j) => u > 0 ? { von: {}, nach: { zu: [kante[0], kante[1], kante[2] + (j ? 5 : -5)], hand: "faust" }, t: u, hand: "faust" } : {}); delete q.beine;
      const tritt_ = i === 0 ? Math.sin(Math.PI * lin(f, KICK - 9, 16)) : 0, jubel = sanft(lin(f, 226 + 4 * (2 - i), 9));
      if (tritt_ > 0) { const o = q.blick, w = [p.x + 42 + (f - 12) * 0.5, 52, p.z - 40]; q.blick = o - 36 * tritt_; q.vor = 0.35 * tritt_; q.arme = [{ von: {}, nach: { zu: w, hand: "offen" }, t: tritt_, hand: tritt_ > 0.5 ? "offen" : "faust" }, {}]; }
      if (f >= 226 + 4 * (2 - i)) q.arme = [0, 1].map(j => ({ von: {}, nach: { zu: [p.x + (j ? -1 : 1) * 15.5, 36, p.z + 2], ellbogen: j ? -1 : 1, hand: "faust" }, t: jubel, hand: "faust" }));
      return mensch(K, [p.x, 0, p.z], q);
    };
    s += [...teile, ...leute].sort((a, b) => a[0] - b[0]).map(q => q[1]()).join("");
    { const [x, y] = P(0, 26, STAU); s += schlag(f - STEHT, x, y, 150, 9, 3.4, 6.05, 40, 6); }
    if (auf > 14) { const [x, y] = P(0, 48, 14); s += schlag(auf - 15, x, y, 26, 5, 3.4, 6, 12, 3); }
    return s;
  });
})();
/* ---- 1224 Gekippte Treppe ------------------------------------------------ */
const p122treppe = (() => {
  const G = 4.2, YF = 930, C = [990, 442], B = 372, HB = 242, BODEN = 214, KIPP = 44, HEB = [[74, 11, 11], [94, 11, 24], [114, 13, KIPP]], RUTSCH = 117, KRACH = 137, LOSL = 150, KOMMT = 152, NEIGT = 196;
  const RAD = Math.PI / 180, T0 = [-340, -104], STUFEN = 9, SB = 70, SH = (BODEN + 104) / STUFEN;
  const winkel = f => { let v = 0; for (const [ab, n, z] of HEB) { if (f < ab) break; const u = lin(f, ab, n); v = mische(v, z, u * u * (3 - 2 * u)) + feder(f - ab - n, 1.1, 0.9, 4); } return v + feder(f - KRACH, 1.6, 0.9, 6); };
  const welt = (x, y, w) => { const c = Math.cos(w * RAD), s = Math.sin(w * RAD); return [C[0] + x * c + y * s, C[1] - x * s + y * c]; };
  /* Möbel im eigenen Maß, Fuß bei (0, 0) */
  const DINGE = {
    sofa: () => kiste(-84, -84, 168, 52, WEISS, 5) + kiste(-96, -58, 30, 48, WEISS, 5) + kiste(66, -58, 30, 48, WEISS, 5) + kiste(-66, -40, 66, 22, WEISS, 4.5) + kiste(0, -40, 66, 22, WEISS, 4.5) + kiste(-66, -20, 132, 10, WEISS, 4.5) + kiste(-88, -10, 14, 10, INK, 3) + kiste(74, -10, 14, 10, INK, 3),
    lampe: () => kiste(-3, -186, 6, 180, INK, 2) + form("M-28,0q0,-12 28,-12t28,12Z", INK, 3) + form("M-20,-226H20L38,-166H-38Z", WEISS, 5),
    tisch: () => kiste(-50, -62, 100, 12, WEISS, 5) + strich("M-38,-50V0M38,-50V0", 8),
    schrank: () => kiste(-44, -150, 88, 142, INK, 5) + strich("M0,-146V-14M-10,-86v16M10,-86v16", 4, WEISS) + kiste(-50, -158, 100, 12, INK, 4) + kiste(-40, -8, 12, 8, INK, 2) + kiste(28, -8, 12, 8, INK, 2),
    topf: () => strich("M0,-34V-78M0,-46Q-22,-50 -26,-72M0,-46Q22,-50 26,-72", 5) + form("M-26,-72q-14,-14 4,-22q14,10 -4,22ZM26,-72q14,-14 -4,-22q-14,10 4,22ZM0,-78q-12,-14 0,-26q12,12 0,26Z", WEISS, 4) + form("M-20,-36H20L14,0H-14Z", WEISS, 5),
    stuhl: () => strich("M-20,0V-84M20,0V-40M-20,-40H20", 8) + kiste(-26, -46, 52, 10, WEISS, 4) + strich("M-20,-72h0", 8),
    vase: () => form("M-9,0Q-24,-22 -7,-40V-50H7V-40Q24,-22 9,0Z", INK, 4) };
  /* Anfang [x, y, Drehung] und Ende im Haufen in der linken unteren Ecke, Beginn nach dem Rutsch */
  const treppe_ = i => [T0[0] + i * SB + SB / 2, T0[1] + i * SH];
  const HAUFEN = [
    ["schrank", [84, BODEN, 0], [-302, BODEN, 0], 0, 17], ["sofa", [-60, BODEN, 0], [-156, BODEN - 4, 0], 1, 9],
    ["lampe", [-272, BODEN, 0], [-332, BODEN - 156, -7], 0, 12], ["tisch", [196, BODEN, 0], [-196, BODEN - 92, 158], 3, 17], ["vase", [196, BODEN - 62, 0], [-250, BODEN - 176, -58], 3, 21],
    ["topf", [...treppe_(2), 0], [-318, T0[1] + 0, -20], 2, 10], ["topf", [...treppe_(5), 0], [-116, BODEN - 88, 24], 2, 14], ["stuhl", [322, BODEN, 0], [-92, BODEN - 34, -96], 2, 20]];
  const zimmer = (f, w) => {
    let s = ohne(-B, -HB, 2 * B, 2 * HB, WEISS) + `<rect x="${-B}" y="${BODEN - 62}" width="${2 * B}" height="62" fill="url(#p122g)"/>` + strich(`M${-B},${BODEN - 62}H${B}`, 4) + kiste(-B - 10, BODEN, 2 * B + 20, 40, WEISS, 5);
    s += kiste(176, -176, 124, 128, PAPIER, 5) + strich("M238,-176V-48M176,-112H300", 4) + kiste(166, -48, 144, 12, WEISS, 4);
    // der Pfeil an der Wand läuft neben der Treppe her
    const a = Math.atan2(SH, SB) / RAD; s += gedreht(-60, -62, a, form("M-104,-13H44V-34L104,0L44,34V13H-104Z", GRUEN, 5));
    // Pendelleuchte hängt immer lotrecht
    const pend = w + feder(f - 85, 8, 0.35, 16) + feder(f - 105, 9, 0.35, 16) + (f > RUTSCH ? 20 * Math.sin((f - RUTSCH) * 0.3) * Math.exp(-(f - RUTSCH) / 26) : 0); s += gedreht(70, -HB, pend, strich("M0,0V74", 5) + form("M-34,104Q-30,72 0,70Q30,72 34,104Z", INK, 4) + ring(0, 108, 9, WEISS, 4));
    const teil = [], davor = [];
    HAUFEN.forEach(([art, v, z, warte, n], i) => {
      let q = v; // bei den ersten Rucken kommt alles ein Stück ins Rutschen
      const vor = 5 * lin(f, 84, 4) + 9 * lin(f, 104, 5), t = f < RUTSCH + warte ? 0 : Math.min(1, ((f - RUTSCH - warte) / n) ** 1.7), prall = f - RUTSCH - warte - n; const auf_ = v[1] < BODEN - 1 && art !== "vase" ? 0 : 1;
      const v2 = [v[0] - vor * auf_, v[1], v[2]]; q = [mische(v2[0], z[0], t), mische(v2[1], z[1], art === "tisch" || art === "vase" || art === "stuhl" ? t * t : t) - (["tisch", "vase"].includes(art) ? 40 * Math.sin(Math.PI * t) : 0), mische(v2[2], z[2], t * t)];
      if (prall >= 0) q[2] += feder(prall, 5, 1, 4) * (art === "sofa" || art === "schrank" ? 0.3 : 1);
      (i === 2 ? davor : teil).push(gedreht(q[0], q[1], q[2], DINGE[art]()));
    });
    /* offene Treppe: Wange, Stufen, Geländer */
    const ende = [T0[0] + STUFEN * SB, BODEN]; let tr = form(`M${-B - 20},${T0[1]}H${T0[0] + SB - 8}L${ende[0]},${BODEN - 6}H${ende[0] - 46}L${T0[0] + SB - 24},${T0[1] + 24}H${-B - 20}Z`, WEISS, 5);
    for (let i = 1; i < STUFEN; i++) tr += kiste(T0[0] + i * SB - 4, T0[1] + i * SH - 6, SB + 10, 12, WEISS, 4.5);
    let gel = ""; for (let i = 1; i < STUFEN; i += 2) gel += `M${T0[0] + i * SB + 34},${T0[1] + i * SH - 6}v-74`; gel += `M${T0[0] + SB + 34},${T0[1] + SH - 80}L${T0[0] + (STUFEN - 2) * SB + 34},${T0[1] + (STUFEN - 2) * SH - 80}`;
    return s + davor.join("") + tr + teil.join("") + strich(gel, 6);
  };
  return film("p122g", 256, function (f, R) {
    const w = winkel(f), [cx, cy, k] = lauf(f, [[0, [1030, 470, 2.3]], [22, [1026, 468, 2.26]], [58, [880, 540, 1]], [92, [880, 540, 1]], [134, [930, 516, 0.93]], [196, [985, 516, 0.93]], [226, [985, 516, 0.95]], [256, [985, 516, 0.955]]]); sicht(k);
    let s = steg(-140, 2060, 872, 978, 60, 26);
    /* Bank vor der Wand, Haken mit Schild */
    s += kiste(300, 214, 92, 60, WEISS, 5).repeat(0);
    const rahmen = zimmer(f, w);
    s += `<clipPath id="p122gi"><rect x="${-B}" y="${-HB}" width="${2 * B}" height="${2 * HB}"/></clipPath>` + gedreht(C[0], C[1], -w, kiste(-B - 32, -HB - 32, 2 * B + 64, 2 * HB + 64, INK, 5) + `<g clip-path="url(#p122gi)">${rahmen}</g><rect x="${-B}" y="${-HB}" width="${2 * B}" height="${2 * HB}" fill="none" stroke="${INK}" stroke-width="${r1(5 * Q)}"/><rect x="${-B - 18}" y="${-HB - 18}" width="${2 * B + 36}" height="${2 * HB + 36}" fill="none" stroke="${WEISS}" stroke-width="${r1(4 * Q)}"/>`);
    if (f >= KRACH) { const [ex, ey] = welt(-B, HB, w); s += schlag(f - KRACH, ex, ey, 70, 9, 0.2, 2.9, 36, 6); }
    /* die Figur hängt sich an den linken Rand */
    const griffe = [[-B - 24, 168], [-B - 24, 196]].map(([x, y]) => welt(x, y, w)), X0 = welt(-B - 24, 180, 0)[0] - 24 * G, xb = i => welt(-B - 24, 180, HEB[i][2])[0] - 24 * G;
    let p = spiel(f, { wer: "fedora", x: X0 - 70, y: YF, g: G, blick: 60, saat: 2, arme: [{}, {}] }, [[50, 9, { blick: 90 }], [58, "geh", X0, { dauer: 11 }], ...HEB.map(([ab, n], i) => [ab + 1, "geh", xb(i), { dauer: n + 3 }]), [LOSL, 9, { blick: 270 }], [LOSL + 10, "geh", 372, { dauer: 27 }], [LOSL + 39, 10, { blick: 40 }]]);
    const h = sanft(lin(f, 64, 8)) * (1 - sanft(lin(f, KRACH + 4, 8))), b = 0.9 * sanft(lin(f, 98, 20)) * (1 - sanft(lin(f, KRACH + 3, 9)));
    Object.assign(p, miene(f, [[0, "ernst"], [HEB[0][0] - 2, "muehe"], [KRACH, "staunt"], [KRACH + 14, "ruhig"], [LOSL + 40, "froh"]]), { lid: MENSCH.lid(f, 2) });
    if (b > 0.01) { const be = MENSCH.beuge(b, 0.6); p.lehne = be.lehne; if (!p.unterwegs) p.huefte = be.huefte; if (be.kopf) p.kopf = be.kopf; }
    if (h > 0) p.arme = p.arme.map((a, i) => greif(griffe[i], h, { hand: "faust", haelt: true }, a));
    const z = sanft(lin(f, LOSL + 46, 9)); if (z > 0) p.arme = [{ von: {}, nach: { winkel: [0, 0] }, t: 0 }, { von: {}, nach: { winkel: [104, 6], hand: "offen" }, t: z, hand: z > 0.4 ? "offen" : "faust" }];
    s += stelle(p).svg;
    /* zwei Gäste kommen und legen den Kopf schief */
    const gast = (wer, x0, x1, ab, dauer, saat, mi) => {
      const q = spiel(f, { wer, x: x0, y: YF + (saat > 5 ? 22 : 4), g: G, blick: 270, saat, ...MIENE.ruhig, arme: [{}, {}] }, [[ab, "geh", x1, { dauer }], [ab + dauer + 1, 9, { blick: 318 }]]), n = sanft(lin(f, NEIGT + (saat > 5 ? 5 : 0), 14)) * 1;
      if (n > 0) q.kopf = { neig: 30 * n + feder(f - NEIGT - 14, 2, 0.6, 6) }; Object.assign(q, f > NEIGT + 16 ? MIENE[mi] : f > ab + dauer + 6 ? MIENE.ratlos : {}); return stelle(q).svg;
    };
    if (f >= KOMMT) s += gast("afro", 2010, 1500, KOMMT, 34, 4, "froh") + gast("dutt", 2170, 1660, KOMMT + 2, 34, 7, "froh");
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1225 Turmfrisur für den Balken -------------------------------------- */
const p122turm = (() => {
  const G = 4.5, YF = 912, YP = 868, YS = 706, XS = 660, XP = 1330, B = 130, HK = 150, NB = [[1500, 380], [1666, 285]], FX = 292, KX = 452, KY = 716;
  const WEG = [36, 8, 5], HOCH = 78, WURF = [90, 102, 114, 126, 139], FLUG = 9, RUNTER = 168, ZUR = [178, 9, 5], DA = 223, LAGE = [[158, 60], [146, 58], [130, 56], [112, 54], [92, 52]];
  /* Haarteil: eine Wolke aus Bögen mit hellen Locken, Fuß bei (0, 0) */
  const teil = i => { const [b, h] = LAGE[i], u = b / 2, r = h / 2; let s = form(`M${-u + 12},0C${-u - 14},${-4} ${-u - 14},${-h + 8} ${-u + 14},${-h + 4}Q${-u * 0.5},${-h - 14} ${-u * 0.24},${-h}Q0,${-h - 16} ${u * 0.24},${-h}Q${u * 0.5},${-h - 14} ${u - 14},${-h + 4}C${u + 14},${-h + 8} ${u + 14},-4 ${u - 12},0Q0,10 ${-u + 12},0Z`, INK, 4); const n = 4 - (i > 2 ? 1 : 0); for (let j = 0; j < n; j++) { const x = (j - (n - 1) / 2) * (b - 22) / n; s += strich(`M${r1(x - 11)},${r1(-r - 4)}q5,16 11,8q3,-6 -2,-8M${r1(x + 1)},${r1(-r + 4)}q8,8 12,-6`, 3.5, WEISS); } return s; };
  const schleife = () => form("M0,0L-40,-22V22ZM0,0L40,-22V22Z", GRUEN, 5) + kiste(-9, -11, 18, 22, GRUEN, 5);
  /* wackeln von Kante zu Kante */
  const wackelt = (f, [ab, n, d], x0, x1) => { const t = f - ab; if (t <= 0) return [x0, 0, 0]; if (t >= n * d) return [x1, 0, 0]; const i = Math.floor(t / d), u = (t % d) / d; return [mische(x0, x1, (i + sanft(u)) / n), (i % 2 ? 1 : -1) * 7 * Math.sin(Math.PI * u), 17 * Math.sin(Math.PI * u)]; };
  const klein = f => {
    if (f < HOCH) { const [x, w, h] = wackelt(f, WEG, XP, XS + 118), ab = lin(f, WEG[0], 5); return [x, mische(YP, YF - 12, ab * ab) - h, w]; }
    if (f < HOCH + 11) { const u = lin(f, HOCH + 1, 9); return [mische(XS + 118, XS, u), mische(YF - 12, YS, u) - 120 * Math.sin(Math.PI * u) * (1 - 0.3 * u), -5 * Math.sin(Math.PI * u)]; }
    if (f < RUNTER) return [XS, YS, 0];
    if (f < ZUR[0]) { const u = lin(f, RUNTER, 9); return [mische(XS, XS + 118, u), mische(YS, YF - 12, u * u) - 46 * Math.sin(Math.PI * u), 4 * Math.sin(Math.PI * u)]; }
    const [x, w, h] = wackelt(f, ZUR, XS + 118, XP), auf = lin(f, DA - 6, 4); return [x, mische(YF - 12, YP, auf) - h, w];
  };
  const mk = GESICHT.mime("traurig", [[6, 8, { bx: 0.7, by: -0.9 }], [26, 8, { bx: -0.7, by: 0.1 }], [HOCH + 14, 6, "skeptisch"], [WURF[0] + FLUG + 4, 4, "staunt"], [WURF[0] + FLUG + 6, 5, { by: -0.9 }], [WURF[2] + FLUG + 4, 6, "froh"], [WURF[4] + FLUG + 7, 6, "lacht"], [RUNTER - 2, 5, "froh"], [ZUR[0] + 4, 6, { bx: 0.6 }], [DA + 14, 8, "selig"]], 2);
  const mg = GESICHT.mime("froh", [[8, 8, { bx: -0.8, by: 0.6 }], [ZUR[0] + 14, 5, "staunt"], [ZUR[0] + 18, 6, { bx: -0.9, by: -0.1 }], [DA + 4, 8, { by: -0.9 }], [DA + 16, 8, ["skeptisch", { bx: -0.8, by: -0.9 }]]], 5);
  const mm = GESICHT.mime("ruhig", [[14, 8, { bx: -0.8, by: 0.3 }], [ZUR[0] + 20, 5, "staunt"], [ZUR[0] + 24, 6, { bx: -0.9, by: -0.2 }], [DA + 8, 8, { by: -0.8 }], [DA + 22, 8, ["froh", { bx: -0.8, by: -0.8 }]]], 9);
  const balken = (x, y, w, h, m, sy = 1) => gedreht(x, y, w, `<g transform="scale(${Math.round((2 - sy) * 1000) / 1000} ${Math.round(sy * 1000) / 1000})">` + kiste(-B / 2, -h, B, h, WEISS, 6) + GESICHT.miene(0, -h + 62, 0.92, m, { raster: "p122u", mund: 46 }) + "</g>");
  return film("p122u", 268, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [1480, 660, 1.62]], [30, [1476, 660, 1.58]], [58, [1000, 600, 1.06]], [84, [640, 610, 1.5]], [106, [640, 570, 1.42]], [150, [650, 500, 1.2]], [170, [700, 520, 1.12]], [196, [980, 545, 1.03]], [226, [1400, 596, 1.3]], [268, [1440, 596, 1.34]]]); sicht(k);
    const [x, y, w] = klein(f), n = WURF.filter(a => f >= a + FLUG + 6).length, land = f - (n ? WURF[n - 1] + FLUG + 6 : 999), stauch = 1 - Math.max(0, feder(land, 0.09, 0.9, 5)) * (n && land >= 0 ? 1 : 0) - 0.1 * Math.max(0, feder(f - HOCH - 11, 1, 0.9, 4)) - 0.1 * Math.max(0, feder(f - ZUR[0], 1, 0.9, 4));
    let s = steg(-200, 2500, 872, 978, 60, 26);
    /* Salon: Spiegel, Bord mit Flaschen, Zeichen an der Wand */
    s += kiste(XS - 190, 190, 380, 420, WEISS, 6) + kiste(XS - 170, 210, 340, 380, WEISS, 4) + strich(`M${XS - 146},330L${XS - 60},236M${XS - 146},388L${XS - 100},338M${XS + 90},566L${XS + 146},504`, 5);
    s += kiste(60, 330, 250, 16, WEISS, 5) + [[84, 40, 78, INK], [138, 34, 58, WEISS], [186, 46, 92, WEISS], [246, 34, 70, INK]].map(([a, b, h, c]) => kiste(a, 330 - h, b, h, c, 4.5) + kiste(a + b / 2 - 7, 330 - h - 16, 14, 16, c, 4)).join("");
    s += `<clipPath id="p122us"><rect x="930" y="300" width="44" height="190"/></clipPath>` + kiste(930, 300, 44, 190, WEISS, 5) + `<g clip-path="url(#p122us)">${[...Array(7)].map((_, i) => { const q = 260 + i * 46 + (f * 1.5) % 46; return form(`M926,${r1(q)}l52,-30v20l-52,30Z`, INK, 0); }).join("")}</g>` + `<rect x="930" y="300" width="44" height="190" fill="none" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>` + kiste(920, 284, 64, 16, INK, 4) + kiste(920, 490, 64, 16, INK, 4);
    /* Diagramm mit Messlatte */
    const oben = YP - HK, neu = oben - LAGE.reduce((a, l) => a + l[1] - 6, 0) - 26, arm = f < DA - 5 ? oben - 9 : mische(oben - 9, neu - 9, haus(lin(f, DA - 5, 9))) - 46 * Math.sin(Math.PI * lin(f, DA - 5, 12)) + feder(f - DA - 7, 9, 0.8, 5);
    s += kiste(1206, 868, 580, 52, WEISS, 6) + kiste(1228, 330, 26, 538, WEISS, 5) + strich([...Array(18)].map((_, i) => `M1228,${846 - i * 28}h${i % 4 === 3 ? 22 : 12}`).join(""), 4) + kiste(1222, r1(arm - 17), 38, 34, INK, 4) + kiste(1254, r1(arm - 7), 134, 14, INK, 4);
    const zieht = 0.045 * sanft(lin(f, DA + 14, 8)) * (1 - sanft(lin(f, DA + 32, 6))) - 0.03 * Math.max(0, feder(f - DA - 38, 1, 0.8, 4));
    s += balken(NB[0][0], YP, 0, NB[0][1], mg(f), 1 + zieht) + balken(NB[1][0], YP, 0, NB[1][1], mm(f));
    if (f >= DA - 3) s += schlag(f - DA + 3, 1320, r1(neu - 40), 44, 7, -2.6, -0.5, 30, 6);
    /* Stuhl */
    s += kiste(XS - 24, YS + 26, 48, 140, WEISS, 5) + kiste(XS - 84, 858, 168, 24, INK, 5) + kiste(XS - 86, 588, 172, 122, INK, 5) + kiste(XS - 118, YS - 2, 236, 32, WEISS, 5.5);
    const lehnen = kiste(XS - 126, YS - 76, 28, 88, WEISS, 5.5) + kiste(XS + 98, YS - 76, 28, 88, WEISS, 5.5);
    /* der kleine Balken mit dem Turm, jede Lage schwingt etwas später */
    const sitzt = f > HOCH + 6 && f < RUNTER + 3; let turm = "", zu = "";
    for (let i = 0; i < n; i++) { const g = f - (i + 1) * 2, a = wackelt(g, ZUR, 0, 1)[1], d = -a * 0.75 + (f >= RUNTER ? 1.6 * Math.sin(f * 0.32 - i * 0.7) * Math.exp(-Math.max(0, f - DA) / 14) : 0) + feder(land - i * 0.8, 3, 0.8, 5) * (n < 5 || land < 20 ? 1 : 0) + feder(f - DA - 2 - i, 3.4, 0.7, 8); turm += `<g transform="rotate(${r1(d)})">` + "@"; zu = teil(i) + (i === 4 ? bei(0, -LAGE[4][1] - 6, schleife()) : `<g transform="translate(0 ${-LAGE[i][1] + 6})">` + "#") + zu; }
    /* von unten nach oben verschachteln: obere Lagen liegen vor den unteren */
    const bau = i => { if (i >= n) return ""; const m = /rotate\(([^)]+)\)/g, w_ = [...turm.matchAll(m)][i][1]; return `<g transform="rotate(${w_})">${bau(i + 1) ? `<g transform="translate(0 ${-LAGE[i][1] + 6})">${bau(i + 1)}</g>` : ""}${teil(i)}${i === 4 ? bei(0, -LAGE[4][1] - 6, schleife()) : ""}</g>`; };
    const bk = balken(x, y, w, HK, mk(f), stauch) + gedreht(x, y, w, bei(0, -HK * stauch + 5, bau(0)));
    s += sitzt ? bk + lehnen : lehnen + bk;
    /* Friseur mit Hutschachtel */
    let p = spiel(f, { wer: "haarbueschel", x: FX, y: YF, g: G, blick: 80, saat: 3, arme: [{}, {}] }, []); let ding = "", flug = "";
    Object.assign(p, miene(f, [[0, "ruhig"], [WURF[0], "ernst"], [WURF[4] + 14, "froh"]]), { lid: MENSCH.lid(f, 4) });
    const ruhe = [FX + 96, 700], kiste_ = [KX, KY + 26]; let h = ruhe, an = sanft(lin(f, WURF[0] - 14, 8)) * (1 - sanft(lin(f, WURF[4] + 14, 9)));
    WURF.forEach((a, i) => {
      const t = f - a, ziel = [XS, YS - HK + 5 - LAGE.slice(0, i).reduce((q, l) => q + l[1] - 6, 0)], los = [FX + 138, 566];
      if (t >= -7 && t < 6) { const u = t < -2 ? 0 : sanft((t + 2) / 7); h = t < -3 ? punkt(i ? ruhe : ruhe, kiste_, sanft((t + 7) / 4)) : [mische(kiste_[0], los[0], u), mische(kiste_[1], los[1], u)]; if (t >= -3) { const g = bei(h[0], h[1] - 4, teil(i) + (i === 4 ? bei(0, -LAGE[4][1] - 6, schleife()) : "")); ding = g; } }
      else if (t >= 6 && t < 6 + FLUG) { const u = (t - 6) / FLUG, d = (i % 2 ? 1 : -1) * 0 + 360 * u; h = punkt(los, ruhe, sanft(u) * 0.6); flug += gedreht(mische(los[0], ziel[0], u), mische(los[1], ziel[1], u) - (110 + 16 * i) * 4 * u * (1 - u) * 0.62, -20 * Math.sin(Math.PI * u), teil(i) + (i === 4 ? bei(0, -LAGE[4][1] - 6, schleife()) : "")); }
    });
    const winkt = sanft(lin(f, RUNTER + 4, 8));
    p.arme = [winkt > 0 ? { von: {}, nach: { winkel: [118, 24 + 10 * Math.sin(f * 0.5)], hand: "offen" }, t: winkt, hand: winkt > 0.4 ? "offen" : "faust" } : an > 0 ? greif(h, an, { hand: "faust", haelt: true }, {}) : {}, {}];
    const schachtel = kiste(KX - 78, 852, 156, 14, WEISS, 5) + kiste(KX - 62, 866, 12, 34, INK, 3) + kiste(KX + 50, 866, 12, 34, INK, 3) + kiste(KX - 62, KY + 24, 124, 112, WEISS, 5.5) + strich(`M${KX - 62},${KY + 80}H${KX + 62}`, 5);
    s += kiste(KX - 68, KY + 4, 136, 24, INK, 5) + stelle(p).svg.replace("</svg>", "") + ding + schachtel + flug;
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1226 Leere Haltestelle ---------------------------------------------- */
const p122bus = (() => {
  const PX = 400, PY = 500, BX = 610, L = 1240, DACH = 330, UNT = 836, DA = 118, TUER = 128, ROLLT = 140, KNALL = 158, WIRT = 176, WINKT = 214, RAD = 62;
  const bus = f => f < DA ? BX + 1500 * (1 - lin(f, 50, DA - 50)) ** 2 : BX;
  /* Handschuh: Finger nach oben, Bund bei (0, 0); Drehung um die Stange als Breite */
  const handschuh = (a, neig) => {
    const c = Math.cos(a), d = c < 0 ? -1 : 1, b = Math.max(Math.abs(c), 0.3), w = 5 * Q, q = `stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
    const finger = [[-33, -150, 9], [-12, -168, 3], [10, -164, -2], [31, -142, -8]].map(([x, y, n]) => `<rect x="-12" y="${y}" width="24" height="96" rx="12" transform="translate(${x} 0) rotate(${-n} 0 -76)" fill="${GRUEN}" ${q}/>`).join("");
    return `<g transform="rotate(${r1(neig)}) scale(${Math.round(d * b * 1000) / 1000} 1)">${`<path d="M34,-44C62,-52 70,-78 78,-92C88,-106 72,-116 62,-102C52,-88 44,-84 34,-82Z" fill="${GRUEN}" ${q}/>`}${finger}<path d="M-46,-90Q-50,-40 -36,-26H36Q48,-50 44,-90Q0,-102 -46,-90Z" fill="${GRUEN}" ${q}/><path d="M-40,-88Q0,-100 38,-88" stroke="${GRUEN}" stroke-width="${r1(16)}" fill="none"/><path d="M-22,-84v20M0,-88v22M20,-85v20" fill="none" ${q}/><rect x="-42" y="-30" width="84" height="38" fill="${WEISS}" ${q}/><path d="M-26,-28v34M-9,-28v34M9,-28v34M26,-28v34" fill="none" ${q}/></g>`;
  };
  const note = (x, y, g, doppelt) => bei(x, y, `<g transform="scale(${r1(g * 10) / 10})">` + (doppelt ? form("M-16,0V-46L20,-54V-8", "none", 6) + form("M-16,-46L20,-54V-42L-16,-34Z", INK, 3) + `<ellipse cx="-24" cy="2" rx="11" ry="8" fill="${INK}"/><ellipse cx="12" cy="-6" rx="11" ry="8" fill="${INK}"/>` : strich("M8,0V-48Q22,-40 22,-24", 6) + `<ellipse cx="-1" cy="2" rx="11" ry="8" fill="${INK}"/>`) + "</g>");
  const trichter = (x, y, d, g) => gedreht(x, y, d, `<g transform="scale(${r1(g * 100) / 100})">` + form("M0,-14L-66,-46V46L0,14Z", INK, 5) + `<ellipse cx="-66" cy="0" rx="15" ry="46" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/><ellipse cx="-64" cy="0" rx="5" ry="16" fill="${INK}"/></g>`);
  return film("p122n", 268, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [470, 470, 2.3]], [34, [478, 472, 2.2]], [72, [960, 556, 1.02]], [158, [960, 552, 1.02]], [196, [700, 590, 1.34]], [268, [664, 594, 1.5]]]); sicht(k);
    const x = bus(f), v = x - bus(f + 1), faehrt = f < DA, takt = f % 10.7 / 10.7, musik = f < WIRT + 6, hopp = musik ? 7 * Math.abs(Math.sin(Math.PI * f / 10.7)) : 0, nick = feder(f - DA, 2.2, 0.55, 9);
    let s = `<rect x="-400" y="-300" width="2800" height="1800" fill="${R}"/>`;
    /* Straße, Gehweg */
    s += kiste(-400, 886, 2800, 400, WEISS, 5) + strich("M-400,916H2400", 5);
    /* Bus: fährt hinter der Hausecke hervor */
    let b = kiste(0, DACH, L, UNT - DACH, WEISS, 6) + form(`M0,${DACH + 30}L-26,${DACH + 60}V${UNT}H0Z`, WEISS, 6) + kiste(-26, UNT - 96, L + 26, 96, INK, 6) + strich(`M20,${UNT - 112}H${L}`, 5);
    b += kiste(-34, UNT - 70, 20, 34, WEISS, 5);
    const lichter = i => (Math.floor(f / 12) + i) % 2 === 0 || !musik;
    for (let i = 0; i < 5; i++) { const q = 330 + i * 186; b += kiste(q, 430, 158, 190, PAPIER, 5) + form(`M${q},430H${q + 158}Q${q + 140},476 ${q + 79},440Q${q + 18},476 ${q},430Z`, WEISS, 4) + kiste(q + 24, 560, 48, 60, WEISS, 4.5) + kiste(q + 92, 560, 48, 60, WEISS, 4.5); }
    b += strich("M595,440v34", 4) + ring(595, 496, 24, INK, 3) + strich("M580,486q14,-12 30,0M574,498h42M580,510q14,10 30,0", 3, WEISS);
    /* Tür: zwei Flügel schieben sich auf, dahinter ist es schwarz */
    const auf = haus(lin(f, TUER, 12)), TX = 84, TB = 176; b += kiste(TX, 420, TB, UNT - 420, INK, 6);
    const fluegel = q => { const br = TB / 2 * (1 - 0.86 * auf), l = q < 0 ? TX : TX + TB - br; return kiste(l, 420, br, UNT - 420, WEISS, 5) + (br > 40 ? kiste(l + 14, 446, br - 28, 250, PAPIER, 4.5) : ""); };
    /* Girlande, Wimpel, Lampen */
    let gir = `M-20,${DACH + 20}`; for (let i = 0; i < 8; i++) gir += `q${77},${50} ${154},0`; b += strich(gir, 4);
    for (let i = 0; i < 24; i++) { const u = (i % 3 + 0.5) / 3, q = -20 + (Math.floor(i / 3) + u) * 154, y = DACH + 20 + 100 * u * (1 - u), w = 6 * Math.sin(f * 0.3 + i); b += i % 3 === 1 ? gedreht(q, y, w, form("M-17,0H17L0,34Z", i % 2 ? INK : WEISS, 4)) : ring(q, y + 9, 9, lichter(i) ? PAPIER : INK, 4); }
    for (let i = 0; i < 4; i++) { const q = 170 + i * 300; if (lichter(i)) b += strahlen(q, DACH - 14, 16, 27, 7, 4, 0).replace("NaN", 0); b += ring(q, DACH - 14, 12, lichter(i) ? PAPIER : WEISS, 4.5); }
    b += kiste(300, DACH - 40, 60, 40, WEISS, 5) + kiste(860, DACH - 40, 60, 40, WEISS, 5) + trichter(322, DACH - 54, 14, musik ? 1 + 0.12 * (1 - takt) : 1) + trichter(882, DACH - 54, 14, musik ? 1 + 0.12 * (1 - takt) : 1);
    /* Konfettirohre */
    const ruck = 16 * Math.max(0, 1 - Math.abs(f - KNALL - 2) / 6); b += [60, 660].map(q => gedreht(q, DACH, -24, kiste(-20, -86 + ruck, 40, 90, INK, 5) + kiste(-26, -92 + ruck, 52, 16, WEISS, 5))).join("");
    /* der Fahrer steht in der Tür */
    const kommt = sanft(lin(f, WIRT - 14, 12)); let fahrer = "";
    if (kommt > 0) {
      const p = { x: TX + TB / 2 + 6 + 150 * (1 - kommt), y: UNT - 2, g: 3.7, wer: "schirmmuetze", blick: mische(300, 326, sanft(lin(f, WIRT + 2, 8))), saat: 4, ...miene(f, [[0, "froh"], [WIRT + 6, "staunt"], [WIRT + 24, "ratlos"], [WINKT + 6, "ruhig"], [WINKT + 18, "froh"]]), lid: MENSCH.lid(f, 4), arme: [{}, {}] };
      const w = sanft(lin(f, WINKT, 9)), u = 1 - sanft(lin(f, WIRT + 6, 15)); if (w > 0) p.arme = [{ von: {}, nach: { winkel: [104, 40 + 15 * Math.sin((f - WINKT) * 0.45)], hand: "offen" }, t: w, hand: w > 0.4 ? "offen" : "faust" }, {}]; else if (u > 0) p.arme = [0, 1].map(() => ({ von: {}, nach: { winkel: [128, 16], hand: "offen" }, t: u, hand: u > 0.35 ? "offen" : "faust" }));
      fahrer = stelle(p).svg;
    }
    const rad = q => bei(q, 846, ring(0, 0, RAD, INK, 6) + ring(0, 0, 34, WEISS, 5) + [0, 1, 2, 3, 4].map(i => { const a = -(x / RAD) * -1 + i * PI2 / 5; return ring(21 * Math.cos(a), 21 * Math.sin(a), 5, INK, 0); }).join(""));
    const teilA = `<g transform="translate(${r1(x)} ${r1(-hopp * 0.6)}) rotate(${r1((nick + (faehrt ? 0.5 * Math.sin(f * 0.6) : 0)) * 10) / 10} 500 846)">`;
    if (x < 1980) s += teilA + b + `<clipPath id="p122nt"><rect x="${TX}" y="420" width="${TB}" height="${UNT - 420}"/></clipPath><g clip-path="url(#p122nt)">${f < WIRT ? fahrer : ""}</g>` + fluegel(-1) + fluegel(1) + `<rect x="${TX}" y="420" width="${TB}" height="${UNT - 420}" fill="none" stroke="${INK}" stroke-width="${r1(6 * Q)}"/>${f < WIRT ? "" : fahrer}</g>` + `<g transform="translate(${r1(x)} 0)">${rad(430)}${rad(1040)}</g>`;
    /* Teppich rollt aus der Tür */
    const tu = haus(lin(f, ROLLT, 18)); if (tu > 0) { const y = mische(850, 1000, tu), e = u => [mische(BX + TX + 14, BX + TX - 62, u), mische(BX + TX + TB - 14, BX + TX + TB - 34, u)], o = e(0), z = e(tu), r = 26 * (1 - tu) + 9; s += form(`M${o[0]},842H${o[1]}L${r1(z[1])},${r1(y)}H${r1(z[0])}Z`, WEISS, 5) + strich(`M${o[0] + 18},846L${r1(z[0] + 20)},${r1(y)}M${o[1] - 18},846L${r1(z[1] - 20)},${r1(y)}`, 4) + kiste(z[0] - 6, r1(y - r), z[1] - z[0] + 12, r1(2 * r), WEISS, 5); }
    /* Noten */
    if (f > 38) for (let i = 0; i < 9; i++) { const n0 = 38 + i * 16, t = (f - n0) / 46; if (n0 > WIRT - 6 || t <= 0 || t >= 1) continue; const sx = Math.min(bus(n0) + 250 + (i % 2) * 560, 1720), sy = 250; s += note(sx - 300 * t - 40 * Math.sin(t * 6), sy - 120 * t + 26 * Math.sin(t * 9 + i), 0.9 + 0.5 * Math.min(1, t * 3) - (t > 0.85 ? (t - 0.85) * 8 : 0), i % 2); }
    /* Hausecke */
    s += kiste(1660, -60, 700, 1000, WEISS, 6) + kiste(1640, 640, 740, 24, WEISS, 5) + [[1720, 120], [1720, 380]].map(([a, c]) => kiste(a, c, 130, 180, R, 5) + strich(`M${a + 65},${c}v180M${a},${c + 90}h130`, 5) + kiste(a - 12, c + 180, 154, 14, WEISS, 5)).join("") + kiste(1730, 710, 160, 230, INK, 5);
    if (f < 214) for (let i = 0; i < 3; i++) { const t = ((f * (f > 80 && f < 130 ? 1 : 1) + i * 27) % 81) / 30; if (t < 1) { const y = [430, 350, 560][i], q = PX + 330 - 560 * t; s += strich(`M${r1(q)},${y}q-50,-16 -96,0t-96,0`, 4); } }
    /* Haltestelle: leere Bank, Stange mit Schild und Fahrplan */
    s += kiste(70, 796, 230, 20, WEISS, 5) + kiste(70, 720, 230, 20, WEISS, 5) + strich("M92,740V796M278,740V796", 8) + kiste(88, 816, 16, 126, INK, 3) + kiste(266, 816, 16, 126, INK, 3);
    s += kiste(PX - 8, PY - 40, 16, 470, WEISS, 5) + kiste(PX - 54, 924, 108, 24, INK, 5);
    s += kiste(PX - 62, PY + 24, 124, 112, INK, 5) + bei(PX, PY + 80, form("M-40,-28H40V20H-40Z", WEISS, 0) + kiste(-32, -20, 18, 18, INK, 0) + kiste(-9, -20, 18, 18, INK, 0) + kiste(14, -20, 18, 18, INK, 0) + ring(-20, 22, 9, WEISS, 0) + ring(20, 22, 9, WEISS, 0));
    s += kiste(PX - 40, PY + 160, 80, 104, WEISS, 5) + strich([0, 1, 2, 3, 4].map(i => `M${PX - 28},${PY + 180 + i * 16}h${[52, 40, 54, 30, 46][i]}`).join(""), 4);
    /* Wind dreht den Handschuh: gemächlich, mit dem Bus heftig, am Ende winkt er */
    let a = 0; const E = WINKT - 6, GES = Math.PI * 2 * 5; { const u0 = 0.05 * Math.min(f, 70), s1 = lin(f, 70, E - 70), fest = 0.05 * 70; a = f < 70 ? u0 : fest + (GES - fest) * (1 - (1 - s1) ** 1.9) * 1; }
    const neig = 5 * Math.sin(f * 0.13) * (1 - lin(f, E - 20, 20)) - 14 * Math.exp(-(((f - 104) / 16) ** 2)) + (f > E ? 13 * Math.sin((f - E) * 0.42) * sanft(lin(f, E, 8)) : 0);
    s += bei(PX, PY - 28, handschuh(a, neig));
    /* Konfetti */
    for (let i = 0; i < 70; i++) { const t = f - KNALL - (i % 5); if (t < 0) continue; const q = i % 2 ? 60 : 660, vx = -4 - 15 * zufall(i) + (i % 3) * 5, vy = -15 - 13 * zufall(i + 90), x0 = BX + q - 34, y0 = DACH - 80, boden = 900 + 110 * zufall(i + 40), T = i => i; let X = x0 + vx * 22 * (1 - Math.exp(-t / 22)), Y = y0 + vy * 12 * (1 - Math.exp(-t / 12)) + 9.5 * Math.max(0, t - 6) + 12 * Math.sin(t * 0.3 + i); const liegt = Y >= boden; if (liegt) Y = boden; const dreh = liegt ? 20 * (i % 7) : t * 14 + i * 40, sy = liegt ? 0.5 : Math.max(0.25, Math.abs(Math.cos(t * 0.35 + i))); const tl = liegt ? 1 : 1; if (liegt) { X = x0 + vx * 22 * (1 - Math.exp(-((boden - y0 - vy * 12) / 9.5 + 6) / 22)); } s += `<g transform="translate(${r1(X)} ${r1(Y)}) rotate(${r1(dreh)}) scale(1 ${Math.round(sy * 100) / 100})">${kiste(-9, -7, 18, 14, i % 3 ? WEISS : INK, 3.5)}</g>`; }
    for (const q of [60, 660]) s += schlag(f - KNALL, BX + q - 38, DACH - 92, 50, 7, -2.6, -1.4, 40, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1227 Aufgelegt ------------------------------------------------------ */
const p122hoerer = (() => {
  const G = 3.7, YB = 872, YF = 902, LI = [50, 770], RE = [1130, 1880], TEL = [600, 1262], YT = 706, XL = 410, XR = 1610, SITZT = 168, DREH = 165, LOS = 180, NIMMT = 206, TUT = 222;
  const hoerer = (x, y, w) => gedreht(x, y, w, form("M-46,16V-2Q-44,-16 -28,-16H28Q44,-16 46,-2V16H20V4Q20,0 14,0H-14Q-20,0 -20,4V16Z", INK, 4) + strich("M-24,-8H24", 3.5, WEISS));
  const telefon = (x, y) => form(`M${x - 44},${y - 46}H${x + 44}L${x + 62},${y}H${x - 62}Z`, INK, 5) + kiste(x - 34, y - 60, 12, 18, INK, 3) + kiste(x + 22, y - 60, 12, 18, INK, 3) + ring(x, y - 23, 17, WEISS, 0) + [0, 1, 2, 3, 4, 5, 6].map(i => ring(x + 11 * Math.cos(i * 0.8 + 0.6), y - 23 + 11 * Math.sin(i * 0.8 + 0.6), 2.6, INK, 0)).join("");
  /* Kringelschnur zwischen zwei Punkten, hängt durch */
  const kringel = (a, b, tief, n = 13) => { let d = ""; const N = n * 8; for (let i = 0; i <= N; i++) { const u = i / N, w = u * n * PI2, r = 7 * Math.min(1, 6 * u, 6 * (1 - u)); d += `${i ? "L" : "M"}${r1(mische(a[0], b[0], u) + r * Math.sin(w))},${r1(mische(a[1], b[1], u) + tief * 4 * u * (1 - u) + r * Math.cos(w))}`; } return strich(d, 4); };
  const tisch = (x0, x1) => kiste(x0, YT, x1 - x0, 18, WEISS, 5) + kiste(x0 + 16, YT + 18, 16, YB + 8 - YT - 18, WEISS, 5) + kiste(x1 - 32, YT + 18, 16, YB + 8 - YT - 18, WEISS, 5);
  const blatt = (x, y, w, fuell = WEISS, g = 1) => gedreht(x, y, w, `<g transform="scale(${g} ${g})">` + kiste(-30, -40, 60, 80, fuell, 4.5) + strich("M-17,-20H16M-17,-4H16M-17,12H4", 4) + "</g>");
  const raum = ([a, b], wand = WEISS) => kiste(a, 250, b - a, 640, wand, 6) + form(`M${a},${YB}H${b}V930H${a}Z`, PAPIER, 5) + kiste(a - 16, 226, b - a + 32, 26, INK, 5) + kiste(a - 16, 930, b - a + 32, 24, WEISS, 5);
  const uhr = (x, y, a) => ring(x, y, 50, WEISS, 6) + strich(`M${x},${y - 40}v8M${x},${y + 32}v8M${x - 40},${y}h8M${x + 32},${y}h8`, 4) + strich(`M${x},${y}L${ecken([[x + 21 * Math.sin(a / 12), y - 21 * Math.cos(a / 12)]])}`, 7) + strich(`M${x},${y}L${ecken([[x + 35 * Math.sin(a), y - 35 * Math.cos(a)]])}`, 4.5) + ring(x, y, 5, INK, 0);
  const amOhr = (p, seite) => koerperpunkt(p, seite, 9, 73);
  return film("p122a", 268, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [440, 620, 1.75]], [30, [446, 618, 1.72]], [54, [930, 500, 1.34]], [82, [1520, 620, 1.65]], [122, [1524, 618, 1.66]], [152, [965, 575, 0.985]], [212, [965, 575, 0.985]], [246, [968, 575, 1]], [268, [968, 575, 1.003]]]); sicht(k);
    /* Leitung über zwei Masten */
    let s = "", mast = x => kiste(x - 8, 330, 16, 640, WEISS, 5) + kiste(x - 44, 350, 88, 14, INK, 4) + kiste(x - 38, 334, 10, 16, WEISS, 3.5) + kiste(x + 28, 334, 10, 16, WEISS, 3.5);
    s += kiste(-200, 954, 2320, 26, WEISS, 5) + mast(880) + mast(1030) + strich(`M${LI[1]},420Q820,410 842,336Q930,410 992,336Q1040,430 ${RE[0]},420`, 5);
    /* linker Raum */
    const aus = f >= 221, stern = 0.18 * f + 1; let l = raum(LI, aus ? R : WEISS);
    l += kiste(LI[0] + 24, 470, 150, 402, aus ? WEISS : INK, 5) + (aus ? ring(LI[0] + 152, 680, 8, INK, 0) : "") + kiste(LI[0] + 194, 640, 22, 34, WEISS, 4) + kiste(LI[0] + 201, aus ? 658 : 646, 8, 10, INK, 0) + uhr(300, 380, f < 172 ? stern : stern) + kiste(480, 310, 170, 150, PAPIER, 5) + strich("M565,310v150M480,385h170", 4) + kiste(470, 460, 190, 14, WEISS, 5);
    l += strich(`M${TEL[0] + 50},${YT - 10}Q720,${YT - 10} 716,560V420H${LI[1]}`, 5) + tisch(500, 716) + telefon(TEL[0], YT);
    let p = spiel(f, { wer: "bob-mit-pony", x: XL, y: YF, g: G, blick: 70, saat: 2, arme: [{}, {}] }, [[96, "geh", XL + 74, { dauer: 14 }], [LOS - 4, 9, { blick: 270 }], [LOS + 6, "geh", LI[0] + 262, { dauer: 24 }]]);
    Object.assign(p, miene(f, [[0, "ruhig"], [20, "ratlos"], [140, "muehe"], [SITZT, "ernst"]]), { lid: MENSCH.lid(f, 3) }); if (f > 10 && f < 32) p.seh = [-0.4, -0.9];
    const legt = sanft(lin(f, 150, SITZT - 150)), ab = sanft(lin(f, SITZT + 3, 9)), ohr = amOhr(p, 1), ruht = [TEL[0], YT - 68], H = f < SITZT ? [mische(ohr[0], ruht[0], legt), mische(ohr[1], ruht[1], legt) - 40 * Math.sin(Math.PI * legt)] : ruht, hw = f < SITZT ? mische(-62, 0, legt) : 0, hh = [H[0] - 4, H[1] - 8];
    if (!aus) {
      p.arme = [f < SITZT + 3 ? { zu: hh, hand: "faust", haelt: true } : greif(hh, 1 - ab, { hand: "faust" }, {}), {}];
      if (f > 209) p.arme[1] = greif([LI[0] + 210, 662], sanft(lin(f, 210, 8)), { hand: "faust" }, {}); p.ding = f < SITZT ? hoerer(H[0], H[1], hw) : ""; 
      l += (f < SITZT ? kringel([H[0] + 34 * Math.cos((hw + 180) * Math.PI / 180) * -1 + (legt > 0.9 ? 0 : 0), H[1] + 34 * Math.sin((hw + 180) * Math.PI / 180) * -1 + 12], [TEL[0] - 52, YT - 10], 60 - 20 * legt) : kringel([TEL[0] - 40, YT - 58], [TEL[0] - 52, YT - 10], 16, 5)) + (f >= SITZT ? hoerer(...ruht, 0) : "") + stelle(p).svg;
    } else l += kringel([TEL[0] - 40, YT - 58], [TEL[0] - 52, YT - 10], 16, 5) + hoerer(...ruht, 0);
    l += schlag(f - SITZT, TEL[0], YT - 76, 56, 7, -2.7, -0.45, 34, 6);
    s += l;
    /* rechter Raum: Aktenschränke, offene Schublade */
    let r = raum(RE); const lade = (x, y, zu) => kiste(x, y, 150, 74, INK, 4) + (zu ? kiste(x + 5, y + 5, 140, 64, INK, 0) + `<rect x="${x + 6}" y="${y + 6}" width="138" height="62" fill="none" stroke="${WEISS}" stroke-width="${r1(3.5 * Q)}"/>` + kiste(x + 54, y + 28, 42, 12, WEISS, 0) : "");
    for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) r += lade(1420 + i * 150, 330 + j * 77, true);
    const offen = [[1560, 638], [1710, 561], [1420, 484], [1570, 407]].map(([a, c], i) => kiste(a - 6 + (i === 0 ? 10 : 0), c + 16, 162, 72, WEISS, 5) + strich([0, 1, 2, 3, 4].map(m => `M${a + 14 + m * 30},${c + 16}v-${12 + (m * 7 + i * 5) % 14}h18v${12 + (m * 7 + i * 5) % 14}`).join(""), 4) + kiste(a + 54, c + 46, 42, 12, INK, 0)).join("");
    r += offen;
    r += strich(`M${RE[0]},420H1170V${YT - 10}H${TEL[1] - 50}`, 5) + tisch(1156, 1372);
    /* Blätter fliegen aus der Lade und bleiben liegen */
    let fl = ""; for (let i = 0; i < 16; i++) { const t = f - (i * 9 - 4); if (t < 0 || i * 9 > 134) continue; const u = Math.min(1, t / 24), q = i % 2 ? 1 : -1, x1 = klemme(XR + q * (110 + 210 * zufall(i)), 1410, 1840), y1 = 888 + 30 * zufall(i + 30); fl += `<g transform="translate(${r1(mische(XR, x1, u))} ${r1(mische(640, y1, u * u) - 300 * u * (1 - u))}) rotate(${r1(q * (60 + 300 * zufall(i + 7)) * u)}) scale(1 ${Math.round(mische(1, 0.34, sanft((u - 0.7) / 0.3)) * 100) / 100})">${kiste(-26, -34, 52, 68, WEISS, 4) + strich("M-14,-16H14M-14,-2H14M-14,12H4", 3.5)}</g>`; }
    r += fl;
    let q = spiel(f, { wer: "eckige-brille", x: XR, y: YF, g: G, blick: 176, saat: 5, arme: [{}, {}] }, [[DREH, 9, { blick: 300 }], [LOS + 2, 6, { blick: 270 }], [LOS + 6, "geh", 1392, { dauer: 20, lauf: true }], [NIMMT + 14, 9, { blick: 300 }]]);
    Object.assign(q, miene(f, [[0, "ernst"], [DREH + 2, "froh"], [TUT, "staunt"], [TUT + 14, "ratlos"]]), { lid: MENSCH.lid(f, 7) });
    const fund = sanft(lin(f, 142, 9)), hoch = 1 - sanft(lin(f, TUT + 8, 14)), wuehl = f < DREH + 3 ? 1 : 0;
    const nimmt = sanft(lin(f, NIMMT - 6, 7)), ohrR = sanft(lin(f, NIMMT + 3, 11)), liegt = [TEL[1] + 76, YT - 14], zielR = amOhr(q, -1), Hr = [mische(liegt[0], zielR[0], ohrR), mische(liegt[1], zielR[1], ohrR) - 20 * Math.sin(Math.PI * ohrR)], wr = mische(180, 420, ohrR);
    /* Blatthand: rechts vom Körper; von hinten ist es der andere Arm */
    const oben = koerperpunkt(q, -14, 15 + (f >= LOS + 6 && f < NIMMT ? 13 : 0), 83), unten_ = koerperpunkt(q, -14, 17, 42), wuehlt = i => [XR + (i ? 34 : -34) + 26 * Math.sin(f * 0.8 + i * 2.4), 652 + 12 * Math.sin(f * 1.1 + i * 3)];
    const vonHinten = f < DREH + 5, bl = [mische(unten_[0], oben[0], hoch), mische(unten_[1], oben[1], hoch)], start = [XR + 34, 652], bh = [mische(start[0], bl[0], fund), mische(start[1], bl[1], fund)];
    const bi = 0, arme = [{}, {}]; if (f < DREH) { arme[1 - bi] = f < 150 ? { zu: wuehlt(0), hand: "faust" } : greif(wuehlt(0), 1 - sanft(lin(f, 150, 9)), { hand: "faust" }, {}); arme[bi] = f < 142 ? { zu: wuehlt(1), hand: "faust" } : { zu: bh, hand: "faust", haelt: true }; } else { arme[bi] = { zu: bh, hand: "faust", haelt: true }; if (nimmt > 0) arme[1 - bi] = greif([Hr[0], Hr[1] - 6], nimmt, { hand: "faust", haelt: true }, {}); }
    q.arme = arme;
    r += telefon(TEL[1], YT) + kringel([Hr[0] - 20 + 40 * ohrR, Hr[1] + 14 + 16 * ohrR], [TEL[1] + 52, YT - 10], 18 + 40 * ohrR, 9) + (nimmt >= 1 ? "" : hoerer(...liegt, 180));
    const gruen = fund > 0 ? blatt(bh[0] + 10, bh[1] - 34, 8 + 5 * Math.sin(f * 0.5) * hoch, GRUEN, 1.05) : "";
    if (nimmt >= 1) q.ding = hoerer(...Hr, wr);
    r += (vonHinten && f >= 142 ? gruen : "") + (vonHinten ? "" : gruen) + stelle(q).svg;
    /* aus dem Hörer kommt nur noch das Zeichen */
    if (f >= TUT - 6) { const t = (f - TUT + 6) % 22; if (t < 12) r += [0, 1, 2].map(i => { const a = -2.75 + i * 0.32, m = [zielR[0] - 26, zielR[1] - 6], g0 = 52 + t * 1.6; return strich(`M${ecken([[m[0] + g0 * Math.cos(a), m[1] + g0 * Math.sin(a)]])}L${ecken([[m[0] + (g0 + 22) * Math.cos(a), m[1] + (g0 + 22) * Math.sin(a)]])}`, 5); }).join(""); }
    s += r;
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1228 Eine Kugel pro Atemzug ----------------------------------------- */
const p122eis = (() => {
  const G = 4.2, YF = 906, X = 770, X2 = 1720, STEP = 49, LX = 1052, FL = 9;
  /* Ausatmen: erst ruhig, dann immer schneller */
  const RUHE = 26, SCHNELL = [96, 109, 120, 129]; while (SCHNELL.length < 14) SCHNELL.push(SCHNELL[SCHNELL.length - 1] + 7); const N = SCHNELL.length, VOLL = SCHNELL[N - 1] + FL, KIPP = VOLL + 10, DACH = KIPP + 15, DA = DACH + 14;
  const waffel = (x, y) => form(`M${x - 33},${y - 44}H${x + 33}L${x},${y + 56}Z`, WEISS, 5) + strich(`M${x - 14},${y - 42}L${x + 11},${y + 20}M${x + 12},${y - 42}L${x - 13},${y + 18}`, 3.5) + kiste(x - 38, y - 56, 76, 15, WEISS, 5);
  const kugel = (x, y, i, R, st = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${Math.round((1 + st) * 100) / 100} ${Math.round((1 - st) * 100) / 100})">` + form(`M-38,16C-42,-46 42,-46 38,16Q34,28 26,18Q18,32 8,20Q0,32 -9,20Q-18,31 -26,18Q-34,28 -38,16Z`, [WEISS, INK, R][i % 3], 5) + strich("M-20,-10Q-16,-24 -4,-27", 4, i % 3 === 1 ? WEISS : INK) + "</g>";
  const atem = f => { let v = 0; const z = [[RUHE, 24], ...SCHNELL.map((t, i) => [t, i ? Math.min(12, t - SCHNELL[i - 1]) : 14])]; for (const [t, n] of z) { const d = f - t; if (d > -n * 0.62 && d <= 0) v = Math.max(v, sanft(1 + d / (n * 0.62))); else if (d > 0 && d < n * 0.4) v = Math.max(v, 1 - sanft(d / (n * 0.4))); } return v; };
  const paust = (f, x, y, t) => { const d = f - t; if (d < 0 || d > 9) return ""; const u = d / 9; return [-1, 0, 1].map(i => strich(`M${r1(x + 12 + 96 * u)},${r1(y + i * (9 + 7 * u))}h${r1(30 * (1 - u) + 12)}`, 6)).join(""); };
  return film("p122i", 270, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [860, 620, 1.62]], [36, [864, 620, 1.6]], [66, [900, 600, 1.36]], [104, [900, 580, 1.4]], [128, [900, 500, 1.34]], [VOLL, [900, -20, 1.34]], [KIPP + 2, [910, -60, 1.34]], [DACH + 2, [1180, 330, 0.84]], [DA + 6, [1200, 385, 0.79]], [270, [1200, 385, 0.796]]]); sicht(k);
    let s = "", q = "";
    const wolke = (x, y, g) => bei(x, y, `<g transform="scale(${g})">` + form("M-120,40C-170,38 -168,-18 -122,-18C-120,-70 -48,-84 -26,-46C6,-88 82,-66 78,-14C130,-20 134,38 90,40Z", WEISS, 5 / g) + "</g>");
    s += wolke(500 + f * 0.3, -60, 1.1) + wolke(1360 - f * 0.25, -190, 0.9) + wolke(1980 + f * 0.2, 60, 1);
    s += steg(-700, 3000, 872, 978, 60, 26);
    /* Eisdiele */
    s += kiste(960, 380, 560, 490, WEISS, 6) + kiste(1010, 440, 400, 232, R, 5) + kiste(1010, 672, 400, 0.1, INK, 0) + kiste(1010, 720, 460, 120, PAPIER, 5) + strich("M1125,720v120M1240,720v120M1355,720v120", 4);
    s += [0, 1, 2].map(i => { const x = 1140 + i * 92; return kiste(x, 604, 74, 66, WEISS, 4.5) + kugel(x + 37, 594, i, R).replace("scale(1 1)", "scale(0.8 0.8)"); }).join("") + kiste(1430, 440, 62, 232, WEISS, 4.5) + strich("M1444,470h34M1444,498h34M1444,526h24", 4);
    s += kiste(930, 672, 610, 24, WEISS, 5); let mk = ""; for (let i = 0; i < 8; i++) { const a = 930 + i * 77.5; mk += form(`M${a + 16},330H${r1(a + 61.5 + 16 * (i === 7 ? 0 : 1))}L${r1(a + 77.5)},410Q${r1(a + 38.7)},440 ${a},410Z`, i % 2 ? WEISS : INK, 5); } 
    const dell = Math.max(0, feder(f - DACH, 1, 0.8, 5)); s += bei(0, r1(10 * dell), mk) + kiste(1150, 250, 190, 78, WEISS, 5) + waffel(1200, 294).replace(/^/, "") + kugel(1200, 218, 0, R) + strich("M1244,276h72M1244,300h52", 5);
    /* Fühler mit Klappe: Jeder Atemzug löst genau einen Wurf aus */
    const alle = [RUHE, ...SCHNELL], letzter = alle.filter(t => f >= t).pop() ?? -99, d = f - letzter, klapp = d < 12 ? Math.min(1, d / 2) * Math.exp(-Math.max(0, d - 2) / 3) : 0, wurf = d < 9 ? (d < 2 ? d / 2 : 1 - sanft((d - 2) / 7)) : 0;
    s += kiste(944, 636, 44, 36, WEISS, 5) + kiste(960, 588, 8, 50, INK, 3) + gedreht(964, 590, -66 * klapp, kiste(-5, 0, 10, 40, GRUEN, 4)) + kiste(LX - 34, 648, 60, 24, INK, 5);
    const bald = alle.find(t => t > f); const loeffel = gedreht(LX + 8, 652, 58 * wurf, strich("M0,0L-54,-4", 10) + form("M-84,-12H-44Q-46,12 -64,12Q-82,12 -84,-12Z", WEISS, 5) + (bald && (f - letzter > 5) && bald - f < 40 ? kugel(-64, -24, alle.indexOf(bald), R).replace("scale(1 1)", "scale(0.86 0.86)") : ""));
    s += loeffel;
    /* die Ruhige: eine Kugel, dann zur Seite */
    const atmet = atem(f);
    let a = spiel(f, { wer: "dutt", x: X, y: YF, g: G, blick: 90, saat: 3, arme: [{}, {}] }, [[46, "geh", X2, { dauer: 44 }], [92, 10, { blick: 270 }]]);
    Object.assign(a, miene(f, [[0, "ruhig"], [40, "froh"], [100, "ruhig"], [150, "staunt"], [DA, "froh"]]), { lid: MENSCH.lid(f, 3) }); if (f < 36) a.mund = f >= RUHE - 1 && f < RUHE + 9 ? "o" : "gerade"; if (f > 150 && f < DA) a.seh = [-0.6, -0.9];
    const links = f > 97, hA = koerperpunkt(a, 0, 26, 47), kA = [hA[0], hA[1] - 26]; a.arme = links ? [{}, { zu: hA, hand: "faust", haelt: true }] : [{ zu: hA, hand: "faust", haelt: true }, {}];
    const T1 = RUHE + 2, hatEins = f >= T1 + FL, st1 = feder(f - T1 - FL, 0.2, 0.9, 4), st2 = feder(f - DA, 0.2, 0.9, 4);
    const eisA = (hatEins ? kugel(kA[0], kA[1] - 66, 0, R, st1) : "") + (f >= DA ? kugel(kA[0], kA[1] - 66 - STEP, N, R, st2) : "") + waffel(...kA);
    /* die Ungeduldige */
    let b = spiel(f, { wer: "locken-kurz", x: X - 250, y: YF, g: G, blick: 90, saat: 6, arme: [{}, {}] }, [[58, "geh", X, { dauer: 20 }]]);
    Object.assign(b, miene(f, [[0, "ernst"], [84, "muehe"], [KIPP, "staunt"], [DA + 6, "muehe"]]), { lid: MENSCH.lid(f, 5) }); const lz = f - (SCHNELL.filter(t => f >= t).pop() ?? -99); if (f > 82 && f < VOLL) { b.mund = lz < 4 ? "o" : "gerade"; b.augen = f > 130 ? "kneifen" : "punkt"; }
    if (f > KIPP && f < DA + 4) b.seh = [0.5, -0.9]; const nachluft = f >= VOLL + 6 ? 0.5 + 0.5 * Math.sin((f - VOLL) * 0.42) : 0, bl = f > 80 ? Math.max(atmet, nachluft * 0.7) : 0;
    const hB = koerperpunkt(b, 0, 26, 47), kB = [hB[0], hB[1] - 26]; b.arme = [{ zu: hB, hand: "faust", haelt: true }, f > DA ? { zu: koerperpunkt(b, -4, 6, 40), hand: "faust" } : {}]; b.kopf = { neig: -7 * bl };
    const atme = (fig, u, ding) => { const m = stelle(fig).svg; return u > 0.01 ? `<g transform="translate(${r1(fig.x)} ${fig.y}) scale(${Math.round((1 + 0.075 * u) * 1000) / 1000} ${Math.round((1 + 0.03 * u) * 1000) / 1000}) translate(${r1(-fig.x)} ${-fig.y})">${m}</g>` : m; };
    /* Turm */
    const sch = i => { const amp = klemme((f - 130) / 40) * (1 + 0.8 * klemme((f - VOLL) / 8)) * (f > DACH ? Math.max(0.35, 1 - (f - DACH) / 40) : 1); return amp * (i / N) ** 1.7 * (78 * Math.sin(f * 0.15 - i * 0.1) + (f > VOLL - 4 ? 120 * sanft(lin(f, VOLL - 2, 11)) * (1 - sanft(lin(f, KIPP + 2, 12))) : 0)); };
    const ort = i => [kB[0] + sch(i), kB[1] - 66 - i * STEP], n = SCHNELL.filter(t => f >= t + 2 + FL).length; let turm = "";
    for (let i = 0; i < n; i++) { if (i === N - 1 && f >= KIPP) break; const [x, y] = ort(i); turm += kugel(x, y, i + 1, R, i === n - 1 ? feder(f - SCHNELL[i] - 2 - FL, 0.2, 0.9, 4) : 0); }
    const eisB = turm + waffel(...kB);
    s += (f < 92 ? atme(b, bl) + eisB : "") + atme(a, f < 50 ? atmet : 0) + eisA + (f < 92 ? "" : atme(b, bl) + eisB);
    s += paust(f, X + 15 * G, YF - 69 * G, RUHE) + SCHNELL.map(t => paust(f, X + 15 * G, YF - 69 * G, t)).join("");
    /* fliegende Kugeln */
    alle.forEach((t, i) => { const u = (f - t - 2) / FL; if (u < 0 || u >= 1) return; const ziel = i ? ort(i - 1) : [kA[0], kA[1] - 66], von = [LX - 46, 610], h = 90 + Math.max(0, von[1] - ziel[1]) * 0.12; q += kugel(mische(von[0], ziel[0], u), mische(von[1], ziel[1], 1 - (1 - u) ** 1.6) - h * 4 * u * (1 - u) * 0.8, i, R, -0.08); });
    /* die oberste kippt, springt vom Dach und trifft die andere Waffel */
    if (f >= KIPP && f < DA) { const start = [kB[0] + 150, kB[1] - 66 - (N - 1) * STEP]; const u = lin(f, KIPP, DACH - KIPP), w = lin(f, DACH, DA - DACH), p = f < DACH ? [mische(start[0], 1330, u), mische(start[1], 306, u * u) - 26 * Math.sin(Math.PI * u)] : [mische(1330, kA[0], w), mische(306, kA[1] - 66 - STEP, w * w) - 150 * 4 * w * (1 - w) * 0.6]; q += gedreht(p[0], p[1], f < DACH ? 60 * u : 60 - 60 * w, kugel(0, 0, N, R)); }
    s += q + schlag(f - DACH, 1330, 336, 50, 7, -2.8, -0.35, 36, 6) + schlag(f - DA, kA[0], kA[1] - 66 - STEP, 56, 7, -2.8, -0.35, 34, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1229 Schrank im Drehkreuz ------------------------------------------- */
const p122kreuz = (() => {
  const G = 4.1, YF = 906, KX = 930, KY = 712, XS = 566, BS = 290, H0 = 94, ZIEL = 1168, GONG = [14, 36, 58, 82, 106, 128, 150, 172, 196, 218, 240], AN = 76, TEILE = GONG.slice(4, 8), DURCH = GONG[8], FLUG = 13, KLAV = 236;
  const drehung = f => { let w = 0; for (const t of GONG) { if (f < t) break; const frei = !(t === 82 || t === 240); w += frei ? 120 * haus(lin(f, t, 11)) + feder(f - t - 11, 7, 0.9, 5) : feder(f - t, 17, 1.3, 6); } return w; };
  /* ein Fach mit zwei Schubladen nebeneinander; art 0 Gesims, 3 Füße */
  const fach = (art, zipfel) => {
    let s = ""; if (art === 3) s += kiste(-BS / 2 + 14, -22, 30, 22, WEISS, 5) + kiste(BS / 2 - 44, -22, 30, 22, WEISS, 5); const u = art === 3 ? -22 : 0;
    s += kiste(-BS / 2, u - H0, BS, H0, INK, 6) + [0, 1].map(j => { const x = -BS / 2 + 12 + j * (BS / 2 - 8); return `<rect x="${x}" y="${u - H0 + 13}" width="${BS / 2 - 20}" height="${H0 - 26}" fill="none" stroke="${WEISS}" stroke-width="${r1(4 * Q)}"/>` + kiste(x + BS / 4 - 26, u - H0 / 2 - 6, 32, 12, WEISS, 0); }).join("");
    if (art === 0) s += kiste(-BS / 2 - 18, u - H0 - 22, BS + 36, 24, INK, 5) + strich(`M${-BS / 2 - 6},${u - H0 - 6}H${BS / 2 + 6}`, 4, WEISS);
    if (art === 1) s += gedreht(-74, u - H0 + 78, zipfel, form("M-17,-6H17V46H34Q46,46 46,58Q46,70 34,70H-3Q-17,70 -17,56Z", GRUEN, 5) + strich("M-17,8H17", 4)); return s;
  };
  const hoehe = [H0 + 22, H0, H0, H0 + 22], fussLinks = i => YF - 10 - [22 + 3 * H0, 22 + 2 * H0, 22 + H0, 0][i], fussRechts = i => YF - 10 - hoehe.slice(0, i).reduce((a, b) => a + b, 0), schief = [[0, 0], [9, 1.1], [-8, -1.3], [6, 1.2]];
  const glocke = (x, y, w) => gedreht(x, y, w, form("M-12,0H12Q48,14 50,70L64,92H-64L-50,70Q-48,14 -12,0Z", INK, 5) + strich("M-26,34Q-34,48 -34,68", 5, WEISS) + ring(0, 98, 11, WEISS, 5));
  return film("p122k", 268, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [900, 420, 1.9]], [16, [900, 430, 1.86]], [40, [930, 590, 1.2]], [56, [900, 590, 1.16]], [80, [800, 600, 1.22]], [104, [820, 600, 1.2]], [130, [960, 590, 1.1]], [184, [980, 590, 1.1]], [208, [1060, 590, 1.12]], [240, [1050, 612, 1.13]], [268, [1050, 612, 1.14]]]); sicht(k);
    const letzter = GONG.filter(t => f >= t).pop() ?? -99, d = f - letzter, stoss = f >= AN ? feder(f - AN, 9, 1.1, 5) : 0;
    let s = steg(-300, 2300, 872, 978, 60, 26);
    const person = (p, zusatz) => stelle(Object.assign(p, zusatz)).svg;
    /* A und B gehen durch, B bleibt stehen und sieht zu */
    if (f < 74) s += person(spiel(f, { wer: "schirmmuetze", x: 800, y: YF, g: G, blick: 90, saat: 2, arme: [{}, {}] }, [[15, "geh", 1960, { dauer: 58 }]]), { ...MIENE.ruhig, lid: MENSCH.lid(f, 2) });
    const b = spiel(f, { wer: "zwei-knoten", x: 560, y: YF, g: G, blick: 90, saat: 4, arme: [{}, {}] }, [[16, "geh", 800, { dauer: 16 }], [37, "geh", 1660, { dauer: 40 }], [80, 11, { blick: 292 }]]);
    const gast = person(b, { ...miene(f, [[0, "ruhig"], [92, "staunt"], [TEILE[1] + 12, "ratlos"], [DURCH + 26, "froh"], [KLAV + 8, "staunt"]]), lid: MENSCH.lid(f, 4) });
    /* Eigentümer schiebt */
    const kommt = 1 - (1 - lin(f, 54, AN - 54)) ** 1.25, sx = mische(XS - 900, XS, kommt) + BS / 2, X0 = XS - 86;
    let p = f < AN ? { ...spiel(f, { wer: "vollbart", x: XS - 986, y: YF, g: G, blick: 90, saat: 7, arme: [{}, {}] }, [[54, "geh", X0, { dauer: AN - 54 }]]) } : spiel(f, { wer: "vollbart", x: X0, y: YF, g: G, blick: 90, saat: 7, arme: [{}, {}] }, [[DURCH + 1, "geh", 1066, { dauer: 24 }], [DURCH + 27, 9, { blick: 34 }], [KLAV + 3, 8, { blick: 300 }]]);
    if (f < AN) p.x = sx - BS / 2 - 86;
    Object.assign(p, miene(f, [[0, "muehe"], [AN + 2, "staunt"], [92, "ernst"], [DURCH, "ruhig"], [DURCH + 26, "froh"], [KLAV + 6, "staunt"]]), { lid: MENSCH.lid(f, 6) });
    const naechst = TEILE.findIndex(t => f < t + 5), nr = naechst < 0 ? 4 : naechst, flug = i => lin(f, TEILE[i], FLUG);
    const mitteY = i => fussLinks(i) - H0 / 2 - (i === 3 ? 22 : 0), hand = (i, j) => [XS - 4, klemme(mitteY(i), YF - 86 * G, YF - 30 * G) + (j ? -16 : 18)];
    if (f < DURCH - 14) {
      const i = Math.min(nr, 3), vor = i > 0 ? sanft(lin(f, TEILE[i - 1] + 5, 9)) : 1, schub = i < 4 && f >= TEILE[i] ? 26 * sanft((f - TEILE[i]) / 4) : 0;
      p.arme = [0, 1].map(j => { const a = i > 0 ? hand(i - 1, j) : hand(i, j), z = hand(i, j); const q = i > 0 && vor < 1 ? punkt([a[0] + 26, a[1]], z, vor) : [z[0] + schub, z[1]]; return { zu: f < AN ? [sx - BS / 2 - 4, YF - 62 * G + (j ? -16 : 18)] : f < 98 ? punkt([XS - 4, YF - 62 * G + (j ? -16 : 18)], q, sanft(lin(f, 90, 8))) : q, hand: "faust" }; });
      const tief = klemme((mitteY(i) - (YF - 200)) / 120) * vor + (i > 0 ? klemme((mitteY(i - 1) - (YF - 200)) / 120) * (1 - vor) : 0); if (f >= 98 && tief > 0) { const be = MENSCH.beuge(0.75 * tief, 0.7); p.lehne = be.lehne; p.huefte = be.huefte; } else p.lehne = f < AN ? 9 : 6 + 5 * stoss / 9;
    } else if (f < DURCH + 4) { const u = 1 - sanft(lin(f, DURCH - 14, 10)); p.arme = [0, 1].map(j => greif([XS + 22, hand(3, j)[1]], u, { hand: "faust" }, {})); const be = MENSCH.beuge(0.75 * u, 0.7); p.lehne = be.lehne; if (!p.unterwegs) p.huefte = be.huefte; }
    else if (f > DURCH + 32) p.arme = hueften(p.x, p.y, G).map(h => greif(h.zu, sanft(lin(f, DURCH + 32, 9)) * (1 - sanft(lin(f, KLAV + 1, 10))), { ellbogen: h.ellbogen, hand: "faust" }, {}));
    const eigner = stelle(p).svg;
    /* Schrank links, Turm rechts */
    let links = "", rechts = "", luft = ""; const wippt = 4 * Math.sin(f * 0.4) * kommt * (f < AN ? 1 : 0);
    for (let i = 3; i >= 0; i--) {
      const u = flug(i), z = fach(i, 5 * Math.sin(f * 0.25 + i) + (i === 1 ? -60 * Math.sin(Math.PI * u) : 0)), xl = (f < AN ? sx : XS + BS / 2), yl = fussLinks(i) - (f < AN ? Math.abs(wippt) : 0);
      if (u <= 0) links += gedreht(xl + 0.5 * stoss * (3 - i), yl, 0.25 * stoss + 0.4 * wippt, z);
      else if (u < 1) { const a = [XS + BS / 2, fussLinks(i)], e = [ZIEL + BS / 2 + schief[i][0], fussRechts(i)], hub = 150 + 40 * i; luft += gedreht(mische(a[0], e[0], u), mische(a[1], e[1], u) - hub * 4 * u * (1 - u), 14 * Math.sin(Math.PI * u) + schief[i][1] * u, z); }
      else { const g = f - TEILE[i] - FLUG, oben = TEILE.filter((t, j) => j > i && f >= t + FLUG).map(t => f - t - FLUG).pop() ?? 99; rechts = `<g transform="translate(${r1(ZIEL + BS / 2 + schief[i][0])} ${r1(fussRechts(i))}) rotate(${r1(schief[i][1] + feder(g, 2.2, 0.8, 5) + feder(oben, 0.9 * (i % 2 ? 1 : -1), 0.9, 5))})">${z}</g>` + rechts; }
    }
    s += links + eigner + rechts + gast;
    for (let i = 0; i < 4; i++) s += schlag(f - TEILE[i] - FLUG, ZIEL + BS / 2 - BS / 2 - 14, fussRechts(i), 30, 4, 2.6, 3.9, 30, 6) + schlag(f - TEILE[i] - FLUG, ZIEL + BS + 14, fussRechts(i), 30, 4, -0.75, 0.55, 30, 6);
    /* zuletzt rückt ein Klavier nach */
    if (f > 214) { const u = 1 - (1 - lin(f, 214, KLAV - 214)) ** 1.25, x = mische(-240, 430, u) + 6 * Math.max(-1, Math.min(1, feder(f - KLAV, 1, 1.1, 5))), y = YF - 14; let t = kiste(x + 14, y - 330, 392, 22, INK, 5) + kiste(x + 24, y - 308, 372, 300, INK, 6) + `<rect x="${r1(x + 48)}" y="${y - 286}" width="324" height="96" fill="none" stroke="${WEISS}" stroke-width="${r1(4 * Q)}"/>` + kiste(x + 6, y - 162, 408, 44, WEISS, 5); let ta = "", sw = ""; for (let i = 1; i < 14; i++) { ta += `M${r1(x + 6 + i * 29.2)},${y - 162}v44`; if (![3, 7, 10].includes(i)) sw += kiste(x + 6 + i * 29.2 - 8, y - 162, 16, 26, INK, 0); } t += strich(ta, 3.5) + sw + kiste(x, y - 118, 420, 18, INK, 5) + kiste(x + 14, y - 100, 24, 86, WEISS, 5) + kiste(x + 382, y - 100, 24, 86, WEISS, 5) + kiste(x + 190, y - 30, 40, 8, WEISS, 0) + ring(x + 26, y, 13, WEISS, 5) + ring(x + 394, y, 13, WEISS, 5); s += t; s += schlag(f - KLAV, 862, KY - 20, 40, 7, 2.4, 3.9, 34, 6); }
    /* Sperre: Pfosten, Kreuz mit drei Armen, Glocke am Galgen */
    const w = drehung(f);
    s += kiste(KX - 12, 300, 24, 420, WEISS, 5) + kiste(KX - 150, 286, 176, 22, INK, 5) + strich(`M${KX - 12},370L${KX - 80},306`, 9) + kiste(KX - 44, KY - 40, 88, 226, INK, 6) + `<rect x="${KX - 30}" y="${KY + 62}" width="60" height="104" fill="none" stroke="${WEISS}" stroke-width="${r1(4 * Q)}"/>`;
    /* die Achse liegt schräg: ein Arm ragt immer quer in den Weg, zwei hängen zurück */
    s += [0, 1, 2].map(i => { const a = (w + i * 120 - 90) * Math.PI / 180, l = 122; return [Math.sin(a), strich(`M${KX},${KY}L${r1(KX + l * Math.cos(a))},${r1(KY + 0.86 * l * Math.sin(a))}`, 24) + strich(`M${KX},${KY}L${r1(KX + l * Math.cos(a))},${r1(KY + 0.86 * l * Math.sin(a))}`, 24 - 10 / Math.max(k, 0.9), WEISS)];}).sort((a, b) => a[0] - b[0]).map(q => q[1]).join("") + ring(KX, KY, 30, WEISS, 6) + ring(KX, KY, 9, INK, 0);
    const sw = d < 20 ? 15 * Math.sin(d * 0.85) * Math.exp(-d / 8) : 0; s += strich(`M${KX - 112},306v16`, 7) + glocke(KX - 112, 322, sw) + schlag(d, KX - 112, 372, 82, 5, -3.5, -2.6, 36, 7) + schlag(d, KX - 112, 372, 82, 5, -0.55, 0.36, 36, 7) + luft;
    if (f >= AN) s += schlag(f - AN, 862, KY - 60, 36, 7, 2.4, 3.9, 34, 6);
    return kamera(cx, cy, k, s);
  });
})();

Object.assign(EFFEKTE, { p122kuchen, p122vorhang, p122teig, p122falte, p122treppe, p122turm, p122bus, p122hoerer, p122eis, p122kreuz });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p122vorhang", [
  ["zwei-knoten", "reicht0", 89, 127],
  ["vollbart", "reicht1", 102, 127],
  ["zylinder", "hand0", 184, 187],
  ["zylinder", "hand1", 184, 188],
]);
ruhig("p122teig", [
  ["kochmuetze", "reicht1", 0, 20],
  ["kochmuetze", "reicht1", 24, 35],
  ["kochmuetze", "reicht1", 39, 70],
  ["kochmuetze", "reicht0", 52, 170],
  ["kochmuetze", "reicht1", 160, 170],
]);
ruhig("p122falte", [
  ["bob-mit-pony", "hand0", 169, 178],
  ["bob-mit-pony", "hand1", 169, 178],
]);
ruhig("p122treppe", [
  ["fedora", "reicht1", 102, 108],
  ["fedora", "reicht1", 120, 141],
  ["fedora", "reicht0", 153, 155],
  ["fedora", "reicht1", 154, 156],
]);
ruhig("p122turm", [
  ["haarbueschel", "reicht0", 86, 91],
  ["haarbueschel", "hand0", 92, 98],
  ["haarbueschel", "hand0", 104, 110],
  ["haarbueschel", "hand0", 116, 122],
  ["haarbueschel", "reicht0", 122, 127],
  ["haarbueschel", "hand0", 128, 135],
  ["haarbueschel", "reicht0", 129, 131],
  ["haarbueschel", "hand0", 153, 156],
]);
ruhig("p122bus", [
  ["schirmmuetze", "hand1", 181, 188],
]);
ruhig("p122hoerer", [
  ["eckige-brille", "hand1", 167, 171],
  ["bob-mit-pony", "hand1", 177, 181],
  ["bob-mit-pony", "hand0", 181, 185],
  ["bob-mit-pony", "hand1", 181, 185],
  ["eckige-brille", "hand0", 204, 208],
]);
ruhig("p122eis", [
  ["locken-kurz", "hand1", 245, 248],
]);
ruhig("p122kreuz", [
  ["vollbart", "fuss0", 68, 77],
]);
