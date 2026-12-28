/* Metaphern, Paket 123: Zug, Kaktus, Wegweiser und Klinken (1230 bis 1239). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1230 Zug über den Fußweg tragen ------------------------------------ */
const p123zug = (() => {
  const B = 872, G = 3.7, S0 = 60, WEG = [806, 1118], ZIEL = 1066, L = 730, FLUR = 80, TX = [118, 330, 542], GRIFF = -36;
  const AUS = 36, GRIFFAB = 60, HEB = 72, LOS = 82, GEH = 92, AB_ = LOS + GEH, EIN = AB_ + 12, FORT = EIN + 32;
  const wer = ["pferdeschwanz", "runde-brille", "bommelmuetze"];
  const rad = (x, y, w) => ring(x, y, 31, INK, 5) + ring(x, y, 20, WEISS, 0) + strich([0, 1, 2].map(i => { const a = w + i * Math.PI / 3; return `M${ecken([[x + 20 * Math.cos(a), y + 20 * Math.sin(a)]])}L${ecken([[x - 20 * Math.cos(a), y - 20 * Math.sin(a)]])}`; }).join(""), 4) + ring(x, y, 6, INK, 0);
  /* Triebwagen: linke untere Ecke auf der Schiene bei (0, 0); offen: Türen 0 bis 1; haeng: so weit hängen die Räder durch */
  const zug = (weit, offen, koepfe, haeng, paket) => {
    const D = 440; let s = [92, 218, 476, 602].map(x => rad(x, -31 + haeng, weit / 31)).join("") + kiste(70, -64, 170, 20, INK) + kiste(454, -64, 170, 20, INK);
    s += form(`M0,${-D}H${L - 116}Q${L - 60},${-D} ${L - 34},${-FLUR - 150}L${L},${-FLUR - 40}V${-FLUR + 12}H0Z`, WEISS, 6);
    s += form(`M0,${-FLUR - 130}H${L - 30}L${L},${-FLUR - 40}V${-FLUR + 12}H0Z`, INK, 5) + strich(`M14,${-FLUR - 26}H${L - 14}`, 5, WEISS) + ring(L - 26, -FLUR - 58, 13, WEISS, 0);
    s += form(`M${L - 98},${-D + 44}H${L - 82}Q${L - 60},${-D + 60} ${L - 46},${-FLUR - 160}H${L - 98}Z`, `url(#p123z)`, 5) + form(`M-6,${-D}q0,-20 20,-20H${L - 130}q34,0 40,20Z`, INK, 5);
    // Fenster zwischen den Türen, im zweiten liegt das Paket
    [224, 436].forEach((x, i) => { s += kiste(x - 38, -D + 56, 76, 150, WEISS, 5) + (i ? (paket ? kiste(x - 32, -D + 142, 64, 60, GRUEN, 5) + strich(`M${x},${-D + 142}v60M${x - 32},${-D + 170}h64`, 4) : "") : strich(`M${x - 34},${-D + 190}L${x + 20},${-D + 62}M${x - 6},${-D + 200}L${x + 34},${-D + 100}`, 3)); });
    TX.forEach((x, i) => {
      const o = offen[i], b = 128, h = D - 44; s += kiste(x - b / 2, -FLUR - h + 24, b, h - 24, INK, 5);
      if (o < 0.98) s += `<clipPath id="p123zt${i}"><rect x="${x - b / 2}" y="${-FLUR - h + 24}" width="${b}" height="${h - 24}"/></clipPath><g clip-path="url(#p123zt${i})">` + kiste(x - b / 2 - b * o, -FLUR - h + 24, b, h - 24, WEISS, 5) + kiste(x - 50 - b * o, -FLUR - h + 42, 100, 164, koepfe ? WEISS : "url(#p123z)", 4) + (koepfe ? `<clipPath id="p123zk${i}"><rect x="${x - 48 - b * o}" y="${-FLUR - h + 44}" width="96" height="160"/></clipPath><g clip-path="url(#p123zk${i})">${koepfe[i](x)}</g>` + strich(`M${x - 50 - b * o},${-FLUR - h + 42}h100v164h-100Z`, 4) : "") + strich(`M${x + 44 - b * o},${-FLUR - 96}v34`, 7) + "</g>";
      s += strich(`M${x - b / 2},${-FLUR - h + 24}h${b}V${-FLUR}h${-b}Z`, 5);
    });
    // Tragestange unter der Kante
    return s + [28, 224, 436, 690].map(x => kiste(x - 8, -FLUR + 8, 16, -GRIFF + 14, WEISS, 4)).join("") + kiste(-46, GRIFF - 13, L + 92, 26, WEISS, 5.5);
  };
  const gleis = (a, b) => { let s = ""; for (let x = a + 24; x < b - 20; x += 74) s += form(`M${x},${B - 4}h34l10,30h-54Z`, WEISS, 4); return s + kiste(a, B - 2, b - a, 12, INK, 3); };
  const baum = (x, h, r) => kiste(x - 7, B - 40 - h, 14, h, WEISS, 4) + ring(x, B - 40 - h - r * 0.6, r, WEISS, 4) + strich(`M${x - r * 0.4},${B - 40 - h - r * 0.7}q${r * 0.2},${r * 0.24} ${r * 0.5},0M${x},${B - 40 - h - r * 0.2}q${r * 0.2},${r * 0.2} ${r * 0.45},0`, 3);
  const buehne = () => {
    let s = NATUR.wolke(330, 250, 250, { form: 0 }) + NATUR.wolke(1330, 190, 300, { form: 1 }) + NATUR.wolke(980, 330, 170, { form: 2 }) + baum(906, 210, 66) + baum(1030, 150, 50) + baum(1880, 230, 70) + baum(24, 240, 64);
    s += steg(-120, 2040, B - 44, B + 88, 60, 24) + gleis(-160, WEG[0]) + gleis(WEG[1], 2080);
    // Fußweg: Platten, in der Mitte dunkel getreten
    s += form(`M${WEG[0] + 14},${B - 30}H${WEG[1] - 14}L${WEG[1] - 2},${B + 62}H${WEG[0] + 2}Z`, WEISS, 5);
    for (let i = 1; i < 5; i++) s += strich(`M${WEG[0] + 14 + i * 57},${B - 30}L${WEG[0] + 2 + i * 62},${B + 62}`, 3); s += strich(`M${WEG[0] + 10},${B}H${WEG[1] - 10}M${WEG[0] + 6},${B + 30}H${WEG[1] - 6}`, 3);
    return s + [840, 905, 962, 1020, 1076].map((x, i) => `<ellipse cx="${x}" cy="${B + 44 + (i % 2) * 7}" rx="21" ry="6.5" fill="url(#p123z)"/>`).join("");
  };
  return film("p123z", 272, function (f, R, S) {
    if (!S.b) S.b = buehne();
    let s = S.b;
    const an = -330 * (1 - Math.min(1, f / 26)) ** 2, yf = B + 42, stehen = TX.map((x, i) => S0 + x + 6), geh = i => MENSCH.gang(f, { von: stehen[i], bis: stehen[i] + ZIEL, y: yf, ab: LOS, g: G, schritt: 26, takt: GEH / Math.round(ZIEL / (26 * G) + 1), blick: 90 });
    const G0 = geh(1), gx = f < LOS ? 0 : f >= AB_ ? ZIEL : G0.x - stehen[1], hub = sanft(lin(f, HEB, 9)) * (1 - sanft(lin(f, AB_ + 1, 8))), wipp = f > LOS && f < AB_ ? (G0.huefte ? G0.huefte[1] * G * 0.7 : 0) : 0;
    const fort = f < FORT ? 0 : 2.1 * (f - FORT) ** 1.62 * 0.62, zx = S0 + an + gx + fort, zy = -86 * hub + wipp;
    const offen = TX.map((_, i) => sanft(lin(f, 28 + 2 * i, 8)) * (1 - sanft(lin(f, FORT - 9 + i, 7))));
    const kopf = n => x => stelle({ wer: wer[n], x, y: -FLUR + 4, g: G, blick: f > 150 ? 20 : 40, augen: "punkt", mund: n === 1 ? "gerade" : "ruhig", lid: MENSCH.lid(f, n + 2) }).svg;
    const nick = f > 24 ? feder(f - 25, 0.8, 0.8, 5) : 0;
    s += gedreht(zx + L / 2, B + zy, nick + (hub > 0 && hub < 1 ? 0.8 * Math.sin(Math.PI * hub) : 0), bei(-L / 2, 0, zug(an + (f >= FORT ? fort : 0), offen, [0, 1, 2].map(kopf), 12 * hub, true)));
    // Der nächste Zug hält an derselben Stelle, die Türen gehen auf
    if (f > FORT + 4) { const v = -L * 1.15 * (1 - Math.min(1, (f - FORT - 4) / 24)) ** 2; s += bei(S0 + v, B, zug(v, TX.map((_, i) => sanft(lin(f, FORT + 31 + 2 * i, 7))), null, 0, false)); }
    if (f >= AUS && f < FORT - 4) {
      const lagen_ = [2, 1, 0].map(i => {
        const x0 = S0 + TX[i], P = { wer: wer[i], g: G, saat: i + 2, augen: "punkt", mund: i === 1 ? "gerade" : "ruhig", lid: MENSCH.lid(f, i + 2), blick: 0, x: x0, y: B - FLUR + 4, arme: [{}, {}] };
        const ab = AUS + 3 * i, oben = [x0, B - FLUR + 4], unten = [stehen[i], yf], gr = x => [x + 11 * G, B + GRIFF + zy];
        const zeitung = i === 1 ? sanft(lin(f, LOS - 4, 10)) * (1 - sanft(lin(f, AB_ - 6, 8))) : 0;
        let q = P;
        if (f < ab + 16) q = { ...P, ...steigt(f, ab, 16, oben, unten, G, 0, i % 2) };
        else if (f < LOS) { // zur Stange drehen, bücken, anheben
          const t = sanft(lin(f, GRIFFAB - 2 + i, 9)), b = 0.62 * sanft(lin(f, GRIFFAB + 5, 7)) * (1 - hub), z = greif(gr(unten[0]), sanft(lin(f, GRIFFAB + 4, 8)), { hand: "faust" });
          q = { ...spiel(f, { ...P, x: unten[0], y: yf }, [[GRIFFAB - 2 + i, 10, { blick: 90 }]]), ...(b > 0 ? MENSCH.beuge(b, 0.8) : {}) }; q.arme = t > 0.6 ? [z, z] : q.arme; if (b > 0.1 || hub > 0.1) q.mund = hub > 0.02 && hub < 0.95 && i !== 1 ? "gepresst" : P.mund;
        } else if (f < AB_ + 9) {
          const g0 = f < AB_ ? geh(i) : { x: unten[0] + ZIEL, y: yf, blick: 90 }, senk = f >= AB_ ? 0.5 * Math.sin(Math.PI * lin(f, AB_, 10)) : 0, z = { zu: gr(g0.x), hand: "faust" };
          q = { ...P, ...g0, ...(senk ? MENSCH.beuge(senk, 0.8) : {}), beine: g0.beine || fussstand(g0.x, yf, G, 90), arme: [z, zeitung > 0 ? { von: z, nach: { zu: [g0.x + 25 * G, yf - 60 * G + wipp], hand: "faust", lage: "hinten" }, t: zeitung, lage: "hinten" } : z] };
        } else {
          const x1 = unten[0] + ZIEL, a = EIN + 4 + 2 * i, z = { zu: gr(x1), hand: "faust" }, Q = { ...P, x: x1, y: yf, blick: 90 };
          q = f < a ? spiel(f, Q, [[AB_ + 9, 9, { blick: 180 }]]) : { ...P, blick: 180, ...steigt(f, a, 15, [x1, yf], [x1 - 6, B - FLUR + 4], G, 180, i % 2) };
        }
        let r = stelle(q);
        if (zeitung > 0.5) { const [a, b] = r.haende[1]; r = stelle({ ...q, hinten: gedreht(a + 4, b - 24, -8, kiste(-10, -46, 58, 104, WEISS, 4.5) + strich("M0,-30H38M0,-14H38M0,2H38M0,18H26M0,34H38", 3)) }); }
        return r.svg;
      });
      s += lagen_.join("");
    }
    if (f >= AB_ + 8 && f < AB_ + 16) s += schlag(f - AB_ - 8, zx + 150, B + 6, 60, 4, 2.5, 3.4, 26, 5) + schlag(f - AB_ - 8, zx + 560, B + 6, 60, 4, -0.3, 0.6, 26, 5);
    return s;
  });
})();
/* ---- 1231 Wasserglas zwischen zwei Rohren ------------------------------- */
const p123glas = (() => {
  const G = 3.5, YF = 905, YR = 690, D = 40, XL = 640, XR = 1280, SL = 742, SR = 1180;
  const FUELL = [[6, 34], [94, 106], [158, 170]], GUSS = [60, 130];
  const flansch = (x, y, fill = WEISS) => kiste(x - 11, y - D - 16, 22, 2 * D + 32, fill, 5) + [-1, 1].map(d => ring(x, y + d * (D + 4), 4, INK, 0)).join("");
  const rohr = (x0, x1, y, fill = WEISS) => { let s = kiste(x0, y - D, x1 - x0, 2 * D, fill, 5); return s + strich(`M${x0 + 30},${y - D + 16}H${x1 - 40}`, 3.5); };
  const maul = (x, y, d) => `<ellipse cx="${x + d * 11}" cy="${y}" rx="11" ry="${D - 3}" fill="${INK}" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>`;
  const uhr = (x, y, w) => kiste(x - 7, y - 36, 14, 38, WEISS, 4) + ring(x, y - 62, 32, WEISS, 5) + strich(`M${x - 22},${y - 62}h8M${x + 14},${y - 62}h8M${x},${y - 84}v8`, 3) + strich(`M${x},${y - 62}L${ecken([[x + 20 * Math.sin(w), y - 62 - 20 * Math.cos(w)]])}`, 5);
  const stuetze = x => form(`M${x - 34},832L${x - 14},${YR + D}H${x + 14}L${x + 34},832Z`, WEISS, 5) + strich(`M${x - 20},764H${x + 20}`, 4);
  /* Glas: Mitte des Bodens unten, kippt um den Griff; voll 0 bis 1 */
  const glas = (x, y, w, voll, R) => { const b = 25, h = 70, l = mische(h - 4, 8, voll), dx = Math.tan(-w * Math.PI / 180) * 25 * Math.min(1, voll * 3); return gedreht(x, y, w, form(`M${-b},${-h / 2}H${b}L${b - 6},${h / 2}H${-b + 6}Z`, WEISS, 5) + (voll > 0.02 ? form(`M${-b + 6 * l / h + 2},${klemme(-h / 2 + l - dx, -h / 2 + 2, h / 2 - 4)}L${b - 6 * l / h - 2},${klemme(-h / 2 + l + dx, -h / 2 + 2, h / 2 - 4)}L${b - 8},${h / 2 - 3}H${-b + 8}Z`, R, 3.5) : "")); };
  const strahl = (f, yu, breit = 1) => { const xu = XL + 34, a = 13 * breit; let s = form(`M${XL + 14},${YR + 4}Q${XL + 30 + a},${YR + 8} ${xu + a},${YR + 46}V${yu}H${xu - a}V${YR + 60}Q${xu - a - 2},${YR + 30} ${XL + 14},${YR + 30}Z`, WEISS, 4.5); for (let i = 0; i < 6; i++) { const y = YR + 50 + ((i * 37 + f * 11) % 222); if (y + 22 < yu) s += strich(`M${xu + (i % 2 ? 4 : -4) * breit},${r1(y)}v18`, 3.5); } return s; };
  const pflanze = h => { // h 0 hängt, 1 steht
    const x = 1722, y = 838; let s = ""; for (const [d, l, w] of [[-1, 120, 34], [1, 128, 26], [-1, 160, 8], [1, 84, 52]]) { const a = d * mische(w + 62, w, h) * Math.PI / 180, e = [x + l * Math.sin(a) * 0.9, y - 70 - l * Math.max(0.12, Math.cos(a))], c = [x + d * 14, y - 70 - l * 0.75], o = [e[0] + d * mische(10, 26, h), e[1] + mische(42, 4, h)]; s += strich(`M${x},${y - 66}Q${ecken([c])} ${ecken([e])}`, 5) + form(`M${ecken([e])}q${d * 26},${mische(4, -24, h)} ${ecken([[o[0] - e[0], o[1] - e[1]]])}q${-d * 22},${mische(-10, 14, h)} ${ecken([[e[0] - o[0], e[1] - o[1]]])}Z`, WEISS, 4); }
    return s + form(`M${x - 58},${y - 74}H${x + 58}L${x + 44},${y}H${x - 44}Z`, INK, 5) + kiste(x - 66, y - 88, 132, 20, INK, 4) + strich(`M${x - 50},${y - 50}H${x + 50}`, 4, WEISS);
  };
  return film("p123w", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [790, 660, 1.7]], [26, [800, 660, 1.66]], [56, [960, 560, 1.06]], [180, [960, 552, 1.02]], [232, [962, 660, 1.3]], [262, [962, 664, 1.32]]]); sicht(k);
    const da = GUSS.map(g => haus(lin(f, g + 14, 26))), h = 0.12 + 0.24 * da[0] + 0.24 * da[1] + 0.02 * Math.sin(f * 0.07), leer = 34, lache = klemme((f - leer) / 190);
    let s = NATUR.moire("p123wm", f, { tempo: 0.7, dichte: 0.8 }) + kiste(-160, 962, 2240, 24, WEISS, 5);
    /* Kessel links, Leitung nach rechts mit Hahn über der Pflanze */
    s += kiste(40, 330, 300, 500, INK, 6) + form("M40,336Q190,250 340,336Z", INK, 6) + strich("M56,420H324M56,640H324", 5, WEISS) + [80, 190, 300].map(x => ring(x, 420, 6, WEISS, 0) + ring(x, 640, 6, WEISS, 0)).join("") + ring(190, 530, 56, WEISS, 5) + strich(`M190,530L${ecken([[190 + 36 * Math.sin(1.1 + 0.05 * Math.sin(f * 0.5)), 530 - 36 * Math.cos(1.1 + 0.05 * Math.sin(f * 0.5))]])}M150,530h12M218,530h12M190,490v12`, 5);
    s += stuetze(500) + stuetze(1420) + rohr(340, XL - 10, YR) + flansch(354, YR) + flansch(XL, YR) + uhr(470, YR - D, 0.9 + 0.06 * Math.sin(f * 0.9)) + maul(XL, YR, 1);
    const pu = GUSS.reduce((v, g) => v + feder(f - g - 6, 1.1, 0.5, 9), 0); s += rohr(XR + 10, 1730, YR) + flansch(XR, YR) + maul(XR, YR, -1) + uhr(1520, YR - D, -1.2 + Math.max(0, pu));
    s += kiste(1700, YR - 52, 60, 104, WEISS, 5) + kiste(1718, YR + 52, 24, 24, WEISS, 4) + strich(`M1730,${YR - 52}v-26M1702,${YR - 80}h56`, 9); for (const g of GUSS) for (let i = 0; i < 3; i++) { const t = (f - g - 16 - i * 7) / 9; if (t > 0 && t < 1) s += form(`M1730,${r1(YR + 78 + 44 * t * t)}q9,14 0,20q-9,-6 0,-20Z`, WEISS, 3.5); }
    s += pflanze(klemme(h));
    /* das fehlende Stück liegt genau unter der Lücke */
    s += `<g>${rohr(XL + 11, XR - 11, 812)}${flansch(XL + 11, 812, WEISS)}${flansch(XR - 11, 812, WEISS)}${kiste(1128, 812 - D, 34, 2 * D, GRUEN, 5)}</g>` + `<ellipse cx="${XR + 4}" cy="812" rx="8" ry="${D - 5}" fill="${INK}"/>`;
    if (lache > 0) s += `<ellipse cx="${XL + 34}" cy="884" rx="${r1(40 + 180 * Math.sqrt(lache))}" ry="${r1(8 + 24 * Math.sqrt(lache))}" fill="url(#p123wm)" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>`;
    /* die Läuferin */
    const E = 172, SITZ = 200;
    let p = spiel(f, { wer: "stirnband", x: SL, y: YF, g: G, blick: 270, saat: 4, ...MIENE.ernst, arme: HAENGT },
      [[34, "geh", SR, { dauer: 25, lauf: true }], [71, "geh", SL, { dauer: 24, lauf: true }], [106, "geh", SR, { dauer: 22, lauf: true }], [138, "geh", SL, { dauer: 21, lauf: true }], [E, "geh", 960, { dauer: 22 }], [E + 22, 8, { blick: 0 }]]);
    const steht = f < 34 || FUELL.some(([a, b]) => f >= a - 1 && f < b), giesst = GUSS.some(g => f >= g - 2 && f < g + 11), voll = f < 34 ? lin(f, 4, 28) : f < 60 ? 1 : f < 94 ? 1 - lin(f, 62, 8) : f < 106 ? lin(f, 94, 11) : f < 130 ? 1 : f < 158 ? 1 - lin(f, 131, 7) : f < 224 ? lin(f, 158, 12) : 1 - 0.95 * sanft(lin(f, 224, 18));
    const an = GUSS.reduce((v, g) => Math.max(v, sanft(lin(f, g - 4, 5)) * (1 - sanft(lin(f, g + 9, 4)))), 0), unter = Math.max(1 - sanft(lin(f, 34, 5)), ...FUELL.slice(1).map(([a, b]) => sanft(lin(f, a - 5, 5)) * (1 - sanft(lin(f, b, 5))))), trag = koerperpunkt(p, -6, 28, 45);
    let ort = punkt(trag, [XL + 40, 772], unter); ort = punkt(ort, [XR - 34, YR - 14], an); let kipp = 100 * an * (1 - 0) - 6 * Math.sin(f * 1.1) * (p.unterwegs ? 1 : 0);
    p.mund = giesst ? "gepresst" : f > 60 && p.unterwegs ? "gepresst" : "gerade"; let mehr = {};
    const sitzt = sanft(lin(f, SITZ, 11)), trinkt = sanft(lin(f, SITZ + 16, 9)) * (1 - sanft(lin(f, 246, 9)));
    if (f >= SITZ) {
      const hf = MENSCH.HUEFTE; p = { ...p, x: 960, y: YF, blick: 0, beine: fussstand(960, YF, G, 0), vor: 0.35 * Math.sin(Math.PI * sitzt), sitz: undefined, huefte: [0, (hf - 33.5) * 0 + 8.5 * sitzt - feder(f - SITZ - 11, 1.2, 0.9, 4)], augen: trinkt > 0.5 ? "froh" : "punkt", brauen: undefined, mund: trinkt > 0.4 ? "ruhig" : f > 250 ? "ruhig" : "gerade", lid: MENSCH.lid(f, 4) };
      const schoss = [960 - 13 * G, YF - 33 * G], kopf = stelle({ ...p, ding: "@@" }).kopf; ort = punkt(punkt(trag, schoss, sitzt), [kopf[0] - 6, kopf[1] + 34], trinkt); kipp = 26 * trinkt; mehr = trinkt > 0.4 ? { lage: "vorn" } : {};
    }
    const g = glas(ort[0], ort[1], kipp, voll, R), re = f >= SITZ ? { von: {}, nach: { zu: [960 + 24 * G, YF - 26 * G], hand: "faust" }, t: sitzt } : p.arme[1];
    p.arme = [{ zu: [ort[0], ort[1] + 4], hand: "faust", haelt: true, ...mehr }, re];
    const drin = unter > 0.6; s += strahl(f, drin ? ort[1] - 24 : 884, 1);
    if (f < 4) s += "";
    s += stelle({ ...p, ding: g }).svg;
    for (const q of GUSS) if (f >= q + 1 && f < q + 9) s += strich(`M${XR - 4},${YR - 4}q8,2 14,12`, 5);
    if (f > SITZ + 8 && f < SITZ + 16) s += schlag(f - SITZ - 9, 960, 800, 150, 2, -0.2, 0, 20, 5) + schlag(f - SITZ - 9, 960, 800, 150, 2, 3.1, 3.4, 20, 5);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1232 Aufgemalter Trittstein ---------------------------------------- */
const p123stein = (() => {
  const G = 3.6, Y = 800, X = [330, 500, 668, 836], M = 1004, HUPF = [8, 27, 46], TIPP = 88, SETZT = 104, FALL = 113, TIEF = 40 * G;
  const stein = (x, i, f) => { const p = []; for (let k = 0; k < 14; k++) { const a = k * PI2 / 14, m = 0.93 + 0.13 * zufall(k + i * 9); p.push([x + 74 * m * Math.cos(a), Y + 23 * m * Math.sin(a)]); }
    const u = p.map(q => [q[0] * 1.0 + (q[0] - x) * 0.08, q[1] + 26]); return `<ellipse cx="${x}" cy="${Y + 27}" rx="${r1(98 + 3 * Math.sin(f * 0.09 + i))}" ry="${r1(31 + Math.sin(f * 0.09 + i))}" fill="none" stroke="${INK}" stroke-width="${r1(3 * Q)}" stroke-dasharray="70 26" stroke-dashoffset="${r1(-f * 0.6 + i * 31)}"/>` + rundform([...u.slice(0, 8), [x - 80, Y + 4], ...[p[8], p[10], p[12]]], WEISS, 5) + rundform(p, WEISS, 5) + strich(`M${x - 34},${Y - 6}q14,-6 30,-3M${x + 14},${Y + 8}q14,1 24,-5`, 3.5) + strich([-50, -30, 10, 34, 56].map(d => `M${x + d},${Y + 30 - Math.abs(d) * 0.12}l-7,12`).join(""), 3); };
  /* der gemalte Stein: Pinselstriche auf dem Wasser. d(a, m) verschiebt einen Punkt, halb: "h" hinten, "v" vorn, "" ganz; loch: Weite der Öffnung */
  const farbe = (f, riss, loch, halb) => {
    const w = (x, y) => [x + 4 * Math.sin(y * 0.09 + f * 0.13), y + 2.6 * Math.sin(x * 0.055 - f * 0.17)], pol = (a, m) => { const s = 0.94 + 0.12 * zufall(Math.round(a * 14 / PI2) + 5), q = loch + (1 - loch) * m, weit = 1 + 0.42 * loch; return w(M + 76 * s * q * weit * Math.cos(a), Y + 8 + (25 + 11 * loch) * s * q * weit * Math.sin(a)); };
    const teile = halb === "h" ? [[Math.PI, PI2]] : halb === "v" ? [[0, Math.PI]] : [[0, PI2]]; let s = "";
    for (const [a0, a1] of teile) {
      const stuecke = riss > 0.01 ? (halb ? 3 : 6) : 1; for (let j = 0; j < stuecke; j++) {
        const b0 = mische(a0, a1, j / stuecke), b1 = mische(a0, a1, (j + 1) / stuecke), am = (b0 + b1) / 2, dx = 95 * riss * Math.cos(am) * (0.7 + 0.6 * zufall(j + 3)), dy = 34 * riss * Math.sin(am), n = Math.max(3, Math.round((b1 - b0) * 6)), au = [], in_ = [];
        for (let k = 0; k <= n; k++) { const a = mische(b0, b1, k / n); au.push(pol(a, 1)); in_.push(pol(a, 0)); }
        const ganzes = !halb && stuecke === 1; s += bei(dx, dy, (loch > 0.02 || stuecke > 1 || halb ? form(zieh([...au, ...in_.reverse()]) + "Z", GRUEN, 0) : form(zieh(au) + "Z", GRUEN, 0)) + strich(zieh(au) + (ganzes ? "Z" : ""), 5) + (stuecke > 1 ? strich(zieh([au[0], in_[in_.length - 1]]) + zieh([au[n], in_[0]]), 4) : ""));
      }
    }
    /* Pinselspuren und die nur gemalte Kante */
    if (riss < 0.3) { let d = ""; if (halb !== "h") for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.4, p = pol(a, 1), q = [p[0] - 5, p[1] - 11]; d += `M${ecken([p])}L${ecken([q])}`; } s += strich(d, 3.5); if (!halb && loch < 0.02) s += [[-46, -5, 40], [-20, 3, 62], [-34, 11, 44]].map(([a, b, l]) => strich(kurve([w(M + a, Y + 6 + b), w(M + a + l / 2, Y + 5 + b), w(M + a + l, Y + 7 + b)]), 4, WEISS)).join(""); }
    return s;
  };
  const ufer = f => {
    let s = NATUR.wolke(420, 190, 300, { form: 0, strich: 5 * Q }) + NATUR.wolke(1430, 230, 260, { form: 2, strich: 5 * Q });
    s += form("M-60,604H1980V640H-60Z", WEISS, 5); for (let i = 0; i < 26; i++) { const x = -20 + i * 78 + 30 * zufall(i), h = 40 + 60 * zufall(i + 9), v = 5 * Math.sin(f * 0.05 + i); s += strich(`M${r1(x)},606q${r1(v)},${r1(-h * 0.6)} ${r1(v * 2)},${r1(-h)}M${r1(x + 12)},606q${r1(v)},${r1(-h * 0.4)} ${r1(v * 2 + 8)},${r1(-h * 0.7)}`, 4) + (i % 3 ? "" : form(`M${r1(x + v * 2 - 6)},${r1(606 - h)}v-26q6,-8 12,0v26q-6,6 -12,0Z`, INK, 2)); }
    return s;
  };
  const rand = () => {
    let s = form("M-60,1100V640H250Q360,668 402,730Q444,800 400,868Q330,960 380,1100Z", WEISS, 5) + strich("M402,730Q444,800 400,868Q330,960 380,1100M424,742Q470,806 424,880Q360,968 404,1100", 5) + form("M1980,1100V640H1560Q1470,672 1446,740Q1424,806 1466,872Q1530,960 1490,1100Z", WEISS, 5) + strich("M1424,736Q1398,808 1442,880Q1502,964 1466,1100", 5);
    s += [[90, 720], [200, 890], [60, 980], [1720, 940], [1850, 760], [1600, 1020]].map(([x, y]) => strich(`M${x},${y}l-10,-24M${x + 8},${y}v-30M${x + 16},${y}l10,-22`, 4)).join("");
    /* Farbtopf mit Pinsel, auf dem Etikett ein Stein */
    s += `<g transform="translate(1586 812)">` + strich("M-52,-84Q0,-160 52,-84", 5) + form("M-54,-88H54L48,0H-48Z", INK, 5) + `<ellipse cx="0" cy="-88" rx="54" ry="13" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>` + rundform([[-30, -40], [-8, -54], [22, -50], [32, -36], [16, -24], [-20, -24]], WEISS, 0) + form("M-40,-86q4,26 8,26q6,0 6,-22q4,14 8,14q5,0 5,-16Z", WEISS, 4);
    return s + gedreht(64, -88, 22, kiste(-60, -8, 120, 15, WEISS, 5) + kiste(-84, -14, 26, 28, INK, 5) + form("M-84,-14q-26,4 -36,14q14,12 36,14Z", WEISS, 4.5)) + "</g>";
  };
  return film("p123s", 246, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [820, 610, 1.08]], [44, [880, 620, 1.12]], [78, [976, 752, 2.9]], [110, [982, 752, 3]], [134, [1080, 640, 1.18]], [176, [1100, 660, 1.3]], [212, [1160, 700, 1.62]], [246, [1165, 702, 1.64]]]); sicht(k);
    let s = NATUR.moire("p123sm", f, { tempo: 0.6, dichte: 0.85 }) + ufer(f) + `<rect x="-60" y="640" width="2040" height="460" fill="url(#p123sm)"/>`;
    for (let i = 0; i < 9; i++) { const x = 460 + zufall(i + 2) * 960 + 14 * Math.sin(f * 0.05 + i), y = 676 + i * 44; if (Math.abs(y - Y - 10) > 44) s += strich(`M${r1(x)},${y}q16,-9 32,0t32,0`, 4); }
    s += rand() + [500, 668, 836, 1172, 1340].map((x, i) => stein(x, i, f)).join("");
    const P = { wer: "seitenscheitel", g: G, y: Y, blick: 90, saat: 6, lid: MENSCH.lid(f, 6), ...MIENE.ruhig, arme: [{}, {}] };
    let p = { ...P, x: X[0], beine: fussstand(X[0], Y, G, 90) };
    HUPF.forEach((h, i) => { if (f >= h) { const u = Math.min(1, (f - h) / 16), q = MENSCH.sprung(u, 11, { x: X[i], y: Y, g: G, blick: 90, weit: X[i + 1] - X[i] }); p = u < 1 ? { ...P, ...q, mund: "ruhig" } : { ...P, x: X[i + 1], beine: fussstand(X[i + 1], Y, G, 90) }; } });
    /* der Fuß tastet: hoch, tippen, zurück, aufsetzen. Fuß 0 ist der nahe */
    const auf = sanft(lin(f, 70, 11)), tipp = sanft(lin(f, TIPP - 5, 6)) * (1 - sanft(lin(f, TIPP + 4, 6))), setzt = sanft(lin(f, SETZT, 7)), sinkt = lin(f, FALL, 13), nass = f >= FALL + 13;
    if (auf > 0) {
      const a = fussstand(X[3], Y, G, 90), h0 = a[0].fuss, ziel = [M - 34, Y + 2], ho = Math.max(tipp, setzt), z = [mische(h0[0], ziel[0] - 6 * (1 - ho), auf), mische(h0[1], Y - 30 - 34 * (1 - ho) + 32 * ho, auf)], vor = 20 * auf + 30 * setzt + 14 * tipp;
      p = { ...P, x: X[3] + vor, beine: [{ fuss: z, winkel: -16 * auf * (1 - setzt) * (1 - tipp * 1.9) }, { fuss: a[1].fuss, winkel: 34 * setzt }], huefte: [0, 2 * auf + 7 * Math.max(setzt, tipp)], lehne: -3 * auf + 8 * setzt, kopf: { neig: 13 * auf }, arme: [0, 1].map(i => greif([X[3] + vor + (i ? 62 : -58), Y - 52 * G], auf, { hand: "offen" })) };
    }
    let kl = "";
    if (sinkt > 0) {
      const t = Math.min(1, sinkt) ** 1.7, um = sanft(lin(f, FALL + 3, 11)), auftrieb = nass ? feder(f - FALL - 13, 26, 0.42, 9) + 3 * Math.sin(f * 0.08) : 0, y = Y + TIEF * t - auftrieb, hoch = sanft(lin(f, FALL, 5)) * (1 - sanft(lin(f, 138, 14))), x = mische(p.x, M, Math.min(1, t * 1.3)), q0 = { ...P, x: M, y, blick: 0 };
      const ruht = [[M - 27 * G, Y - 4], [M + 27 * G, Y - 4]], b = 90 * (1 - um) + (f > 188 ? 42 * sanft(lin(f, 188, 9)) * (1 - sanft(lin(f, 216, 9))) : 0);
      p = { ...q0, x, blick: b, ...miene(f, [[0, "staunt"], [146, "ernst"], [188, "ratlos"], [216, "ernst"]]), lid: P.lid, beine: undefined, kopf: { neig: 0, dy: f > 150 && f < 184 ? 1.5 * sanft(lin(f, 150, 8)) * (1 - sanft(lin(f, 176, 8))) : 0 }, seh: f > 152 && f < 182 ? [0, 0.9] : undefined, arme: [0, 1].map(i => ({ von: { zu: ruht[i], hand: "offen" }, nach: { winkel: [142 + 8 * Math.sin(f * 0.9 + i * 2), 14], hand: "offen" }, t: hoch })) };
      kl = `<clipPath id="p123sk"><path d="M-100,-200H2100V${Y + 6}H${M + 130}Q${M + 120},${Y + 34} ${M},${Y + 36}Q${M - 100},${Y + 34} ${M - 112},${Y + 30}H-100Z"/></clipPath>`;
    }
    const riss = sinkt > 0.25 ? haus(lin(f, FALL + 5, 12)) * (1 - sanft(lin(f, 150, 34))) : 0, loch = sinkt > 0.25 ? mische(0.45, 0.63, haus(lin(f, FALL + 4, 8))) : 0, fig = stelle(p).svg;
    if (sinkt <= 0.25) {
      s += farbe(f, 0, 0, "") + fig;
      for (const [ab, m] of [[TIPP + 1, 1], [SETZT + 7, 1.4]]) for (let i = 0; i < 2; i++) { const t = (f - ab - i * 5) / 15; if (t > 0 && t < 1) s += `<ellipse cx="${M - 16}" cy="${Y + 6}" rx="${r1((22 + 62 * t) * m)}" ry="${r1((7 + 20 * t) * m)}" fill="none" stroke="${INK}" stroke-width="${r1(4 * Q * (1 - 0.5 * t))}"/>`; }
    } else {
      for (let i = 0; i < 3; i++) { const t = ((f - FALL - 5 - i * 9) / 34); if (t > 0 && t < 1) s += `<ellipse cx="${M}" cy="${Y + 10}" rx="${r1(90 + 190 * t)}" ry="${r1(30 + 56 * t)}" fill="none" stroke="${INK}" stroke-width="${r1(4.5 * Q * (1 - 0.6 * t))}"/>`; }
      s += farbe(f, riss, loch, "h") + kl + `<g clip-path="url(#p123sk)">${fig}</g>` + farbe(f, riss, loch, "v");
      for (let i = 0; i < 13; i++) { const t = (f - FALL - 5) / (20 + 7 * zufall(i)); if (t > 0 && t < 1) { const vx = (i - 6) * 30, h = 150 + 150 * zufall(i + 4); s += gedreht(M + vx * (0.4 + t), Y + 6 - h * 4 * t * (1 - t), Math.atan2(vx / 60, 1 - 2 * t) * 57, form("M0,-15q11,17 0,26q-11,-9 0,-26Z", WEISS, 4), 0.8 + 0.5 * zufall(i + 8)); } }
    }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1233 Zahnlücke im Diagramm ------------------------------------------ */
const p123zahn = (() => {
  const X0 = 250, X1 = 1130, OBEN = 120, UNTEN = 900, AX = 800, B = 74, STELLEN = [0, 1, 2, 3, 4, 5, 6].map(i => 388 + i * 96), LUECKE = 4, H0 = [250, 178, 140, 122, 126, 168, 236], BLITZ = 128, K = [1540, 470];
  const lippe = (x, o) => { const u = (x - 676) / 380; return AX - (118 + 190 * u * u) * o; };
  /* Diagramm mit Gesicht in eigenen Koordinaten; o: Mund auf, w: Balken wachsen, arm: 0 bis 1 Hand vor der Lücke */
  const diagramm = (R, mi, o, w, zunge, arm, nr) => {
    let s = kiste(X0, OBEN, X1 - X0, UNTEN - OBEN, WEISS, 6) + kiste(X0 + 380, OBEN - 26, 120, 44, INK, 5) + ring(X0 + 440, OBEN - 26, 9, WEISS, 0);
    if (o > 0.02) { const l = []; for (let x = 330; x <= 1022; x += 16) l.push([x, lippe(x, o)]); s += form(`${zieh(l)}Q1060,${AX - 60 * o} 1022,${AX}H330Q292,${AX - 60 * o} ${ecken([l[0]])}Z`, INK, 6); }
    if (zunge > 0.02) { const x = STELLEN[LUECKE] - 11, h = 78 * zunge; s += form(`M${x - 28},${AX}V${AX - h}q0,-26 28,-26t28,26V${AX}Z`, R, 5) + strich(`M${x},${AX - 8}V${AX - h + 6}`, 3.5); }
    STELLEN.forEach((x, i) => { if (i !== LUECKE) s += kiste(x - B / 2 - 11 * (1 - 1), AX - H0[i] * w, B, H0[i] * w, WEISS, 5.5) + (o > 0.5 ? strich(`M${x - B / 2 + 14},${AX - H0[i] * w + 16}v${26}`, 4) : ""); });
    s += strich(`M${X0 + 60},${AX}H${X1 - 34}M${X0 + 60},${AX}V${OBEN + 90}`, 7) + strich(`M${X0 + 48},${OBEN + 104}l12,-18l12,18`, 6) + strich([0, 1, 2, 3, 4].map(i => `M${X0 + 46},${AX - 60 - i * 110}h14`).join("") + STELLEN.map(x => `M${x},${AX}v16`).join(""), 5) + STELLEN.map(x => ohne(x - 20, AX + 30, 40, 8, INK)).join("");
    s += GESICHT.miene(676, 330, 2.1, mi, { raster: nr, mund: 400 });
    if (arm > 0.01) { // schmaler Arm um den Rand herum, kleine Hand
      const z = [mische(1230, STELLEN[LUECKE] + 26, arm), mische(560, AX - 58, arm)], e = [mische(1290, 1262, arm), mische(760, 742, arm)];
      s += GESICHT.rohr(`M${X1 + 2},842Q${ecken([[e[0] + 30, 850]])} ${ecken([e])}Q${ecken([[e[0] - 20, mische(660, 716, arm)]])} ${ecken([[z[0] + mische(0, 74, arm), z[1] + mische(80, 14, arm)]])}`, 50, 5.5);
      s += handZeichnen({ x: z[0], y: z[1], g: 0.36, haltung: arm > 0.5 ? "flach" : "offen", ansicht: "ruecken", links: true, dreh: mische(0, -82, arm), arm: 30, strich: 5.5 }).ganz;
    }
    return s;
  };
  const stativ = () => [[-20, -150], [20, 150], [0, 10]].map(([a, b]) => form(`M${K[0] + a - 10},${K[1] + 130}h20L${K[0] + b + 9},980h-18Z`, INK, 3)).join("");
  const kamera_ = (f, licht, blitz) => {
    const [x, y] = K; let s = stativ() + kiste(x - 60, y + 86, 120, 34, WEISS, 5) + kiste(x - 130, y - 90, 270, 180, INK, 5) + kiste(x - 190, y - 62, 62, 124, WEISS, 5) + kiste(x - 222, y - 74, 34, 148, INK, 5) + strich(`M${x - 172},${y - 62}v124M${x - 150},${y - 62}v124`, 4);
    s += kiste(x - 96, y - 158, 120, 68, WEISS, 5) + kiste(x - 112, y - 150, 18, 52, blitz ? WEISS : `url(#p123d)`, 5) + kiste(x + 60, y - 112, 48, 22, WEISS, 5) + ring(x - 86, y - 48, 15, licht ? WEISS : INK, 0) + `<circle cx="${x - 86}" cy="${y - 48}" r="15" fill="none" stroke="${WEISS}" stroke-width="${r1(4 * Q)}"/>`;
    return s + strich(`M${x - 110},${y + 40}h200M${x - 110},${y + 54}h200`, 4, WEISS) + kiste(x - 104, y + 84, 212, 10, WEISS, 4);
  };
  const mime = GESICHT.mime([{ da: 0, mb: 0 }], [[14, 10, { da: 1, auf: 0.9, mb: 0 }], [30, 8, { bx: 0.9, by: 0.1 }], [40, 10, { wange: 0.75, auf: 1 }], [78, 6, { wange: 0.2, bx: 0.1, by: 1, auf: 1 }], [92, 5, { wange: 0, auf: 1.14, bl: 1, bh: 1, braue: -14, bx: 0.1, by: 0.9 }], [106, 8, { auf: 0.85, bl: 1, bh: 0.7, braue: -17, bx: 0.95, by: 0.2, rot: 1 }], [BLITZ, 2, { auf: 0, wange: 0.4, bl: 1, braue: 10, bh: -0.2 }], [BLITZ + 18, 9, { auf: 0.9, wange: 0, braue: -17, bh: 0.6, bx: 0.95, by: 0.55, rot: 1 }], [196, 8, { bx: -0.2, by: -0.9 }], [220, 8, { bx: 0.95, by: 0.6 }]], 5);
  return film("p123d", 252, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [700, 540, 1.16]], [30, [716, 540, 1.16]], [60, [940, 560, 0.98]], [96, [1010, 560, 0.96]], [150, [1030, 560, 0.96]], [186, [1086, 570, 1.05]], [252, [1090, 572, 1.06]]]); sicht(k);
    const m = mime(f), offen = haus(lin(f, 38, 12)) * (1 - 0.3 * haus(lin(f, 92, 8))) , wachs = 1 + 0.1 * haus(lin(f, 40, 12)) + feder(f - 50, 0.05, 0.9, 5) - 0.1 * haus(lin(f, 92, 8)), zunge = sanft(lin(f, 72, 6)) * (1 - sanft(lin(f, 90, 5))) * (1 + 0.16 * Math.sin((f - 72) * 0.7)), arm = haus(lin(f, 97, 13));
    const blink = [58, 74, 90, 104, 114, 122].some(q => f >= q && f < q + 5), blitz = f >= BLITZ && f < BLITZ + 3, zuck = feder(f - 92, 7, 1, 5) + feder(f - BLITZ, 9, 1.1, 6);
    let s = steg(-200, 2200, 860, 1010, 60, 26);
    // Staffelei
    s += form("M400,880L330,1000h26L432,880ZM980,880L1050,1000h-26L948,880Z", INK, 3);
    s += bei(zuck, 0, diagramm(R, m, offen, wachs, zunge, arm, "p123d")) + kiste(X0 - 30, 896, X1 - X0 + 60, 22, INK, 5);
    // das Bild schiebt sich unten aus der Kamera
    const raus = haus(lin(f, BLITZ + 20, 40)), w = feder(f - BLITZ - 60, 3, 0.45, 12);
    if (raus > 0) { const h = 300, y = K[1] + 90 - h * (1 - raus); s += `<clipPath id="p123df"><rect x="${K[0] - 240}" y="${K[1] + 90}" width="480" height="420"/></clipPath>${stativ()}<g clip-path="url(#p123df)">` + gedreht(K[0], K[1] + 90, w, bei(-K[0], -K[1] - 90, kiste(K[0] - 130, y, 260, h, WEISS, 5) + bei(K[0] - 110, y + 20, kiste(0, 0, 220, 214, R, 4) + `<clipPath id="p123dg"><rect x="2" y="2" width="216" height="210"/></clipPath><g clip-path="url(#p123dg)"><g transform="translate(-61 -26) scale(0.25)">${(() => { const q = Q; Q = Q * 2.3; const t = diagramm(WEISS, GESICHT.mimik({ auf: 0.9, bl: 1, bh: 0.7, braue: -17, bx: 0.95, by: 0.2, rot: 0, mb: 0 }), 0.7, 1, 0, 1, ""); Q = q; return t; })()}</g></g>`))) + "</g>"; s += kamera_(f, false, false).replace(stativ(), ""); }
    else s += kamera_(f, blink, blitz);
    if (f >= BLITZ - 1 && f < BLITZ + 7) s += strahlen(K[0] - 104, K[1] - 124, 40 + 14 * (f - BLITZ), 110 + 40 * (f - BLITZ), 14, 7);
    if (blitz) s += `<rect x="-400" y="-300" width="2900" height="1800" fill="${WEISS}" fill-rule="evenodd"/>` + bei(zuck, 0, diagramm(R, m, offen, wachs, zunge, arm, "p123d")) + kamera_(f, true, true) + strahlen(K[0] - 104, K[1] - 124, 40, 170, 16, 8);
    for (const q of [58, 74, 90, 104, 114, 122]) s += schlag(f - q, K[0] - 86, K[1] - 48, 22, 6, 0, PI2, 14, 4).replace(/stroke="[^"]+"/g, `stroke="${WEISS}"`);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1234 Griff in den Kaktus ------------------------------------------- */
const p123kaktus = (() => {
  const B = 972, G = 6.2, X = 640, HX = 905, HY = 604, N1 = 74, T2 = 94, N2 = 124, T3 = 166, AU = T3 + 24;
  const kaktus = () => form("M-38,-4L-30,60H30L38,-4Z", INK, 5) + strich("M-32,14H32", 4, WEISS) + rundform([[-26, -4], [-34, -60], [-30, -118], [0, -142], [30, -118], [34, -60], [26, -4]], GRUEN, 5) + rundform([[30, -54], [58, -54], [66, -84], [82, -84], [80, -40], [56, -30], [31, -32]], GRUEN, 5) + strich("M-13,-120Q-18,-60 -12,-6M11,-122Q17,-60 11,-6", 3) + strich([[-34, -40, -1], [-35, -72, -1], [-31, -104, -1], [-16, -136, -1], [34, -90, 1], [22, -130, 1], [80, -62, 1], [36, -12, 1], [-30, -14, -1]].map(([x, y, s]) => `M${x},${y}l${s * 15},-7M${x},${y}l${s * 15},6`).join("") + "M0,-142v-16M-2,-90l-7,-8M-2,-90l8,-7M0,-50l-7,-8M0,-50l8,-7", 3.4);
  const tasse = () => strich("M30,-52Q66,-54 60,-28Q56,-10 30,-16", 15) + strich("M30,-52Q66,-54 60,-28Q56,-10 30,-16", 6, WEISS) + form("M-36,-70H36L32,0H-32Z", WEISS, 5) + strich("M-36,-56H35", 3);
  const buch = (x, b, h, w = 0, voll) => bei(x, 0, kiste(0, -h, b, h, voll ? INK : WEISS, 5) + strich(`M6,${-h + 24}H${b - 6}M6,-24H${b - 6}`, 3, voll ? WEISS : INK), w ? ` rotate(${w} 0 0)` : "");
  /* Regal: linke Kante bei 0, drei Fächer zu 240; hub: so hoch steht es auf den Beinen; bein: Schritt von −1 bis 1 */
  const regal = (hub, bein, mitTasse, wackel) => {
    const fuss = (x, s) => { const v = Math.max(0, bein * s), d = 26 * bein * (s > 0 ? 1 : -1); return hub < 2 ? kiste(x - 17, 832, 34, 48, INK, 5) : strich(`M${x},836Q${x - 6 + d / 2},${860} ${x + d},${868 + hub - 24 * v}`, 13) + form(`M${x + d - 38},${880 + hub - 24 * v}q0,-20 22,-20h28v20Z`, INK, 5); };
    let s = fuss(66, 1) + fuss(664, -1);
    s += kiste(0, 0, 730, 840, WEISS, 6) + [280, 560].map(y => kiste(14, y - 10, 702, 20, WEISS, 5)).join("") + strich("M14,14H716V826H14Z", 3.5);
    s += [250, 490].map(x => kiste(x - 9, 14, 18, 812, WEISS, 4)).join("");
    // oben: Bücher, Wecker, Schachtel
    s += bei(34, 270, buch(0, 38, 190) + buch(40, 30, 160, 0, 1) + buch(72, 44, 206) + buch(120, 34, 176, 7)) + bei(370, 270, strich("M-34,-12L-46,0M34,-12L46,0", 7) + ring(0, -64, 58) + strich("M0,-64V-100M0,-64L24,-50", 6) + strich("M-40,-122L-22,-134M40,-122L22,-134", 9)) + bei(604, 270, kiste(-76, -96, 152, 96) + kiste(-84, -122, 168, 30) + kiste(-26, -70, 52, 34, INK, 4));
    // Mitte: Tasse, Kaktus, Gläser
    s += (mitTasse ? gedreht(122, 550, wackel, tasse()) : "") + gedreht(365, 490, wackel * 0.6, bei(0, 0, kaktus())) + bei(604, 550, [-44, 44].map((x, i) => form(`M${x - 34},-104H${x + 34}V0H${x - 34}Z`) + kiste(x - 30, -124, 60, 22, INK, 4) + form(`M${x - 28},${i ? -38 : -72}H${x + 28}V-6H${x - 28}Z`, "url(#p123k)", 3)).join(""));
    // unten: Kanne, Bücher, Korb
    s += bei(596, 830, form("M54,-84Q104,-104 92,-128L78,-124Q74,-108 40,-104Z") + strich("M-52,-100Q-96,-100 -84,-54Q-78,-36 -50,-36", 9) + form("M-58,-20Q-66,-104 -34,-122H34Q66,-104 58,-20Q58,0 40,0H-40Q-58,0 -58,-20Z", INK) + strich("M-34,-122H34", 4, WEISS) + ring(0, -134, 11, INK, 3)) + bei(276, 830, buch(0, 44, 200, 0, 1) + buch(46, 52, 176) + buch(100, 36, 214) + buch(140, 40, 190)) + bei(126, 830, form("M-84,-110H84L68,0H-68Z") + strich("M-80,-82H80M-76,-54H76M-72,-28H72M-44,-110L-36,0M0,-110V0M44,-110L36,0", 3.4));
    return s;
  };
  const fenster = (nacht, t) => {
    const bogen = (r) => { const a = Math.PI * (1.06 + 0.88 * r); return [235 + 165 * Math.cos(a), 430 + 230 * Math.sin(a)]; }, [x, y] = bogen(t);
    return kiste(70, 140, 330, 400, WEISS, 6) + ohne(92, 162, 286, 356, nacht ? INK : PAPIER) + `<clipPath id="p123kf"><rect x="92" y="162" width="286" height="356"/></clipPath><g clip-path="url(#p123kf)">` + (nacht ? `<path d="M${r1(x + 14)},${r1(y - 46)}a46,46 0 1 0 32,60a38,38 0 0 1 -32,-60Z" fill="${WEISS}"/>` + [[140, 210], [300, 250], [190, 330], [330, 400], [130, 450], [270, 190]].map(([a, b]) => strich(`M${a - 6},${b}h12M${a},${b - 6}v12`, 3, WEISS)).join("") : ring(x, y, 40) + strahlen(x, y, 54, 76, 10, 5)) + "</g>" + strich("M92,162H378V518H92ZM235,162V518M92,340H378", 5, INK) + (nacht ? strich("M235,164V516M94,340H376", 3, WEISS) : "") + kiste(52, 540, 366, 24, WEISS, 5);
  };
  return film("p123k", 262, function (f) {
    const nacht = f >= N1 && f < T2 || f >= N2 && f < T3;
    // Das Regal steht tagsüber still; nachts hebt es sich auf die Füße und schleicht
    const schritte = [[N1 + 4, 58], [N2 + 3, 62], [N2 + 15, 62], [N2 + 27, 58]]; let v = 0, hub = 0, bein = 0;
    for (const [ab, w] of schritte) { const t = lin(f, ab, 11); v += w * sanft(t); if (t > 0 && t < 1) bein = Math.sin(PI2 * t); }
    const auf = (a, b) => sanft(lin(f, a, 4)) * (1 - sanft(lin(f, b, 4))); hub = 34 * (auf(N1, N1 + 15) + auf(N2, N2 + 38));
    const kipp = 1.1 * bein * (hub > 2 ? 1 : 0), rx = 783 - v;
    let s = nacht ? ohne(0, 0, W, 890, "url(#p123k)") : ""; s += fenster(nacht, f < N1 ? 0.3 + 0.3 * f / N1 : f < T2 ? lin(f, N1, 20) : f < N2 ? 0.2 + 0.3 * (f - T2) / 30 : f < T3 ? ((f - N2) / 14) % 1 : 0.24 + 0.3 * lin(f, T3, 96));
    s += steg(60, 1860, B - 44, B + 40, 40, 22);
    s += kiste(1732, 470, 14, 490) + form("M1672,972q0,-22 22,-22h90q22,0 22,22Z", INK) + form("M1690,270H1788L1836,480H1642Z") + strich("M1702,480v54", 4) + ring(1702, 540, 7, INK, 0);
    /* Tasse: im Fach, solange sie niemand hält */
    const h1 = f >= 27 && f < 63, h2 = f >= T2 + 13 && f < N2, tassenort = [rx + 122, 80 + 550];
    s += gedreht(rx + 365, 80, kipp, bei(-365, -hub, regal(hub, bein, !(h1 || h2), -kipp * 3)));
    if (!nacht) {
      const y = B, k = (p, q, u) => [mische(p[0], q[0], u), mische(p[1], q[1], u)], mund = [X + 62, 512];
      let P = { wer: "zerzaust", x: X, y, g: G, blick: 0, saat: 4, augen: "zu", mund: "ruhig", arme: [{}, {}] }, hand = null, u = 0, art = "locker", dreh_ = 0, faust = false;
      if (f < N1) {
        // Gähnen, blind zugreifen, trinken, zurückstellen
        u = sanft(lin(f, 13, 12)) * (1 - sanft(lin(f, 63, 10))); const z = [HX, HY], m = sanft(lin(f, 28, 12)) * (1 - sanft(lin(f, 50, 12)));
        hand = [mische(z[0], mund[0], m), mische(z[1], mund[1], m) - 60 * Math.sin(Math.PI * m) * 0.5]; dreh_ = -34 * sanft(lin(f, 38, 5)) * (1 - sanft(lin(f, 47, 5))); art = f > 24 && f < 64 ? "faust" : "offen"; faust = h1;
        P.mund = f < 14 ? "staunen" : f > 38 && f < 50 ? "klein" : "laecheln"; P.kopf = { neig: -5 * (1 - lin(f, 10, 8)) };
      } else if (f < N2) {
        const g0 = f - T2; u = sanft(lin(g0, 2, 9)); const m = sanft(lin(g0, 15, 11)), z = [HX - 6, HY + 4];
        hand = [mische(z[0], mund[0] + 20, m), mische(z[1], mund[1], m) - 30 * Math.sin(Math.PI * m)]; art = g0 > 11 ? "faust" : "offen"; faust = h2; dreh_ = -30 * sanft(lin(g0, 24, 5));
        P.brauen = g0 > 10 && g0 < 24 ? "hoch" : undefined; P.mund = g0 > 10 && g0 < 20 ? "schief" : "laecheln";
      } else {
        const g0 = f - T3, zu = sanft(lin(f, AU, 5)); u = sanft(lin(g0, 4, 11)) * (f < AU ? 1 : 1);
        const Z = [HX, HY - 26], tritt_ = tritt(f, AU + 1, 13, X, X - 196, y, G); Object.assign(P, tritt_);
        const nah = [P.x + 104, 548], zitter = f > AU + 8 && f < AU + 44 ? 9 * Math.sin((f - AU) * 1.5) * (1 - lin(f, AU + 8, 36)) : 0;
        hand = k(Z, [nah[0] + zitter, nah[1]], zu); art = g0 < 13 ? "offen" : f < AU ? "faust" : "offen";
        if (f < AU) { P.mund = g0 > 16 ? "gerade" : "laecheln"; P.augen = "zu"; }
        else { Object.assign(P, f < AU + 34 ? MIENE.staunt : f < AU + 48 ? MIENE.sorge : MIENE.ratlos, { mund: f < AU + 34 ? "warnen" : f < AU + 48 ? "welle" : "gepresst", seh: f < AU + 20 ? [0.3, 0.1] : f < AU + 34 ? [0.7, 0.5] : [1, 0.1] }); P.lehne = 0; P.kopf = { neig: 6 * feder(f - AU, 1, 0.5, 8), dy: -1.6 * zu * (1 - lin(f, AU + 20, 14)) }; P.arme[0] = { von: {}, nach: { winkel: [78, 74], hand: "offen" }, t: zu * (1 - sanft(lin(f, AU + 36, 14))), hand: f >= AU + 43 ? "faust" : "offen" }; }
      }
      const andere = f < 24 ? { von: {}, nach: { zu: [X - 74, 470], hand: "faust" }, t: 1 - sanft(lin(f, 12, 9)) } : P.arme[0];
      P.arme = [andere, u > 0.01 ? greif(hand, u, { hand: art, haelt: faust, lage: f > AU ? "vorn" : undefined, handwinkel: faust ? 0 : -8 }) : {}];
      const st = stelle(P), [a, b] = st.haende[1];
      if (faust) { const versetzt = h2 ? -34 : 0; P.ding = gedreht(a + versetzt, b + (h2 ? 28 : 26), dreh_, tasse()); }
      s += stelle(P).svg;
      if (f >= AU + 2) { const st2 = stelle(P).haende[1]; s += strich([[-20, -34, -1.9], [4, -40, -1.5], [24, -26, -0.8], [30, 0, -0.1], [-26, -8, 2.9], [22, 22, 0.8], [-12, -22, -2.3], [12, -14, -1.2]].map(([p, q, w]) => `M${ecken([[st2[0] + p * 0.8, st2[1] + q * 0.8]])}l${ecken([[24 * Math.cos(w), 24 * Math.sin(w)]])}`).join(""), 4); }
      if (f >= AU && f < AU + 8) s += schlag(f - AU, HX, HY - 30, 84, 11, -2.7, 1.2, 46, 6);
    }
    return s;
  });
})();
/* ---- 1235 Zahn zu viel --------------------------------------------------- */
const p123rad = (() => {
  const N1 = 10, N2 = 7, R1 = 250, R2 = 175, C1 = [600, 690], PHI = -47 * Math.PI / 180, A = R1 + R2, C2 = [C1[0] + A * Math.cos(PHI), C1[1] + A * Math.sin(PHI)], T1 = PI2 / N1, T2 = PI2 / N2;
  const NACHT = 52, MORGEN = 104, LOS = 108, HALT = 250, J = 3;
  /* Drehwinkel des großen Rads: läuft, bleibt nachts stehen, läuft weiter und hält, wenn der neue Zahn oben ist */
  const W1 = 0.17, E1 = W1 * (NACHT - 7), REST = PI2 * 4 - ((T1 / 2 + J * T1 + E1) % PI2), W2 = REST / (HALT - LOS - 4 - 8);
  const winkel = f => { if (f < NACHT) { const t = Math.max(0, f - NACHT + 14); return W1 * (f - t * t / 28); } if (f < LOS) return E1; const t = f - LOS, d = HALT - LOS; return E1 + (t < 8 ? W2 * t * t / 16 : t < d - 16 ? W2 * (t - 4) : t < d ? W2 * (t - 4 - (t - d + 16) ** 2 / 32) : REST); };
  /* Zeiten, zu denen der neue Zahn unter dem kleinen Rad durchgeht */
  const TREFF = []; for (let f = LOS, v = T1 / 2 + J * T1 + E1; f <= HALT + 1; f++) { const w = T1 / 2 + J * T1 + winkel(f); if (Math.floor((w + 0.12) / PI2) > Math.floor((v + 0.12) / PI2)) TREFF.push(f); v = w; }
  const hub = f => { let h = 0; TREFF.forEach((t, i) => { const d = f - t, letzt = i === TREFF.length - 1; if (letzt) h += d < -5 ? 0 : d < 0 ? 72 * sanft((d + 5) / 5) : 72 + feder(d, 12, 0.7, 6); else if (d > -4 && d <= 0) h += 74 * (1 - (d / 4) ** 2); else if (d > 0 && d < 7) h += 74 * (1 - (d / 7) ** 2); else if (d >= 7 && d < 12) h += 13 * 4 * ((d - 7) / 5) * (1 - (d - 7) / 5); }); return h; };
  const zahn = (r, a, t, h0 = 34, h1 = 40, k = 1) => { const q = (w, l) => [Math.cos(a + w) * l, Math.sin(a + w) * l]; return [q(-t * 0.29, r - h0), q(-t * 0.27 * k, r - 6), q(-t * 0.15 * k, r + h1), q(t * 0.15 * k, r + h1), q(t * 0.27 * k, r - 6), q(t * 0.29, r - h0)]; };
  const kranz = (n, r, a, w = 6) => { const p = []; for (let i = 0; i < n; i++) p.push(...zahn(r, a + i * PI2 / n, PI2 / n)); return form(zieh(p) + "Z", WEISS, w); };
  const mime = GESICHT.mime("ruhig", [[8, 8, "froh"], [NACHT - 8, 9, "schlaeft"], [MORGEN, 7, "ruhig"], [LOS + 6, 8, "froh"], [TREFF[0] - 3, 3, "staunt"], [TREFF[0] + 14, 6, { by: 0.8, bx: -0.5 }], [TREFF[1] - 3, 3, "angst"], [TREFF[1] + 12, 6, "skeptisch"], [TREFF[2] - 3, 3, "kneift"], [TREFF[2] + 11, 6, "grimmig"], ...(TREFF[4] ? [[TREFF[3] - 3, 3, "kneift"], [TREFF[3] + 10, 6, "grimmig"]] : []), [TREFF[TREFF.length - 1] - 3, 4, "staunt"], [HALT + 2, 8, { ...{ auf: 0.6, bl: 1, braue: 6, bh: 0.1, mb: 14, mk: -0.3, mo: 0 }, bx: -0.7, by: 1 }]], 3);
  return film("p123r", 272, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [960, 550, 0.98]], [54, [960, 550, 0.98]], [74, [650, 650, 1.62]], [98, [650, 650, 1.66]], [116, [960, 540, 1]], [226, [960, 540, 1]], [256, [960, 480, 1.24]], [272, [960, 479, 1.25]]]); sicht(k);
    const nacht = f >= NACHT && f < MORGEN, w = winkel(f), h = hub(f), a1 = PHI + w, a2 = PHI + Math.PI + T2 / 2 - w * N1 / N2, y2 = C2[1] - h, hell = INK, li = (d, b) => strich(d, b, hell);
    let s = nacht ? `<rect x="-300" y="-300" width="2600" height="1800" fill="url(#p123r)"/>` : "";
    /* Fenster: Sonne oder Mond */
    s += kiste(60, 90, 270, 300, nacht ? INK : WEISS, 6).replace(`stroke="${INK}"`, `stroke="${hell}"`) + (nacht ? `<path d="M210,160a56,56 0 1 0 52,86a48,48 0 0 1 -52,-86Z" fill="${WEISS}"/>` + [[100, 140], [128, 330], [290, 330], [286, 128], [104, 240]].map(([x, y], i) => strahlen(x, y, 0, 5 + 3 * Math.sin(f * 0.25 + i), 4, 4).replace(/stroke="[^"]+"/, `stroke="${WEISS}"`)).join("") : ring(180, 236, 46, WEISS, 5) + strahlen(180, 236, 62, 84, 10, 5, f * 0.01)) + li("M195,90V390M60,240H330", 5) + li("M40,402H350", 10);
    /* Gestell: Lagerplatte, Führung für die Achse des kleinen Rads, Papierrolle */
    s += kiste(C1[0] - 46, C1[1] - 20, 92, 340, WEISS, 6) + kiste(300, 1010, 620, 34, WEISS, 6) + kiste(C2[0] - 40, 60, 80, 960, WEISS, 6) + kiste(C2[0] - 13, C2[1] - 130, 26, 170, INK, 4) + kiste(C2[0] - 110, 1010, 240, 34, WEISS, 6) + ring(C2[0], 92, 9, INK, 0);
    const PX = 1330, v = 2.6; s += kiste(1500, C2[1] + 180, 34, 830 - C2[1], WEISS, 6) + kiste(1420, 1010, 200, 34, WEISS, 6) + kiste(1270, C2[1] - 190, 480, 380, WEISS, 6) + kiste(1250, C2[1] - 206, 30, 412, INK, 5) + kiste(1740, C2[1] - 206, 30, 412, INK, 5);
    const lauf_ = g => winkel(g) / W1 * v; let tr = "", raster_ = ""; const jetzt = lauf_(f); for (let i = 0; i < 9; i++) { const x = 1290 + ((i * 56 + jetzt) % 450 + 450) % 450; raster_ += `M${r1(x)},${C2[1] - 176}V${C2[1] + 176}`; } s += strich(raster_, 2.5) + strich(`M1290,${C2[1] + 80}H1734M1290,${C2[1] - 80}H1734`, 2.5);
    for (let g = f; g >= -170; g--) { const x = PX + jetzt - (g < 0 ? g * v : lauf_(g)); if (x > 1732) break; tr += `${tr ? "L" : "M"}${r1(x)},${r1(C2[1] - 1.7 * hub(Math.max(g, 0)))}`; } s += strich(tr, 8);
    const feder_ = C2[1] - 1.7 * h; s += strich(`M${C2[0]},${r1(y2)}H${PX - 80}L${PX},${r1(feder_)}`, 16) + strich(`M${C2[0]},${r1(y2)}H${PX - 80}L${PX},${r1(feder_)}`, 16 - 9 / Math.max(k, 0.9), WEISS) + ring(PX, feder_, 8, INK, 0) + ring(PX - 80, y2, 9, WEISS, 5);
    /* der neue Zahn wächst nachts ruckweise, ein grüner */
    const wuchs = 0.36 * haus(lin(f, 70, 6)) + 0.3 * haus(lin(f, 80, 6)) + 0.34 * haus(lin(f, 90, 7)) + feder(f - 97, 0.12, 0.9, 5), an = a1 + T1 / 2 + J * T1;
    let g1 = wuchs > 0 ? form(zieh(zahn(R1 - 34 + 34 * Math.min(wuchs, 1.1), an, T1 * 0.8, 24, mische(-10, 40, wuchs), 1)) + "Z", GRUEN, 6) : "";
    g1 = g1 + kranz(N1, R1, a1) ; if (wuchs > 0) g1 = kranz(N1, R1, a1) + form(zieh(zahn(R1 + 4, an, T1 * 0.72, mische(38, 36, wuchs), mische(-34, 38, wuchs), 1)) + "Z", GRUEN, 6);
    g1 += ring(0, 0, R1 - 66, WEISS, 5) + Array.from({ length: 5 }, (_, i) => { const a = a1 + i * PI2 / 5, q = (r, d) => [r * Math.cos(a + d), r * Math.sin(a + d)]; return form(`M${ecken([q(82, -0.36)])}L${ecken([q(156, -0.44)])}A156,156 0 0 1 ${ecken([q(156, 0.44)])}L${ecken([q(82, 0.36)])}A82,82 0 0 0 ${ecken([q(82, -0.36)])}Z`, INK, 4); }).join("") + ring(0, 0, 40, WEISS, 6) + ring(0, 0, 13, INK, 0) + strich(`M${ecken([[26 * Math.cos(a1), 26 * Math.sin(a1)]])}L${ecken([[-26 * Math.cos(a1), -26 * Math.sin(a1)]])}`, 5);
    s += bei(C1[0], C1[1], g1); if (nacht) for (const q of [70, 80, 90]) s += bei(C1[0], C1[1], schlag(f - q, (R1 + 20) * Math.cos(an), (R1 + 20) * Math.sin(an), 46, 5, an - 0.9, an + 0.9, 24, 6));
    /* das kleine Rad hüpft; die Scheibe mit dem Gesicht dreht sich nicht mit */
    const st = h > 1 ? 1 + 0.0009 * h : 1, neig = TREFF.reduce((q, t) => q + feder(f - t + 2, 9, 0.6, 7), 0);
    s += `<g transform="translate(${r1(C2[0])} ${r1(y2)}) rotate(${r1(neig)}) scale(${Math.round((2 - st) * 1000) / 1000} ${Math.round(st * 1000) / 1000})">` + kranz(N2, R2, a2 - neig * Math.PI / 180) + ring(0, 0, R2 - 44, WEISS, 6) + GESICHT.miene(0, -26, 1.62, mime(f), { raster: "p123r" }) + "</g>";
    for (const t of TREFF) s += schlag(f - t + 2, C1[0] + (R1 + 20) * Math.cos(PHI), C1[1] + (R1 + 20) * Math.sin(PHI), 66, 4, -0.5, 0.5, 34, 6) + schlag(f - t + 2, C1[0] + (R1 + 20) * Math.cos(PHI), C1[1] + (R1 + 20) * Math.sin(PHI), 66, 4, 2.7, 3.6, 34, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1236 Wegweiser zeigen aufeinander ---------------------------------- */
const p123wegweiser = (() => {
  const { Welt, blicke, auge, bahn, geht, mensch, zahl, stift } = RAUM, PX = 262, R0 = 80, LOS = 30, DA = 150, KEHR = 182, TREFF = 246;
  /* Umriss des Trampelpfads: zwei ausgetretene Kreise, dazwischen ein Streifen; der Rand ist ungleichmäßig */
  const RAND = (() => {
    const p = [], z = (a, i) => a + 7 * (zufall(i) - 0.5) * 2, n = 16;
    for (let i = 0; i <= n; i++) { const a = Math.PI * (0.13 + 1.74 * i / n); p.push([-PX + z(R0, i) * Math.cos(a), 0, z(R0, i) * Math.sin(a)]); }
    for (let x = -150; x <= 150; x += 50) p.push([x, 0, z(-24, x + 3)]);
    for (let i = 0; i <= n; i++) { const a = Math.PI * (1.13 + 1.74 * i / n); p.push([PX + z(R0, i + 40) * Math.cos(a), 0, z(R0, i + 40) * Math.sin(a)]); }
    for (let x = 150; x >= -150; x -= 50) p.push([x, 0, z(24, x + 9)]);
    return p;
  })();
  const INSEL = x => Array.from({ length: 12 }, (_, i) => { const a = i * PI2 / 12, r = 25 + 4 * zufall(i + x); return [x + r * Math.cos(a), 0, r * Math.sin(a)]; });
  const HALME = [];
  for (let i = 0; HALME.length < 330 && i < 2000; i++) { const x = (zufall(i * 3 + 1) - 0.5) * 1900, z = -330 + 1420 * zufall(i * 3 + 2) ** 1.5; if (Math.abs(z) < 38 && Math.abs(x) < 260 || Math.hypot(Math.abs(x) - PX, z) < R0 + 12) continue; if (z > 420 && zufall(i * 5 + 2) < (z - 420) / 620) continue; HALME.push([x, z, zufall(i * 3 + 3)]); }
  // am Rand des Pfads steht das Gras dichter
  for (let i = 0; i < RAND.length; i++) for (const q of [0.25, 0.75]) { const a = RAND[i], b = RAND[(i + 1) % RAND.length], x = mische(a[0], b[0], q), z = mische(a[2], b[2], q), aussen = Math.abs(x) > 175 ? [x - Math.sign(x) * PX, z] : [0, z], l = Math.hypot(...aussen) || 1; HALME.push([x + 9 * aussen[0] / l, z + 9 * aussen[1] / l, zufall(i + q)]); }
  for (const x of [-PX, PX]) for (let i = 0; i < 5; i++) HALME.push([x + 17 * Math.cos(i * 1.3 + 0.4), 17 * Math.sin(i * 1.3 + 0.4), 0.2]);
  const halm = (x, z, q) => [[x, 0, z], K => { const t = K.tief([x, 0, z]); if (t < 110) return ""; const [a, b, m] = K.p([x, 0, z]); if (a < -40 || a > W + 40 || b > H + 60 || b < -20) return ""; const [, c] = K.p([x, 15 + 9 * q, z]), h = b - c, w = K.w(m, 4), l = 5.5 * m; let s = `<path d="M${zahl(a - l * 0.4)},${zahl(b)}Q${zahl(a - l * 0.6)},${zahl(b - h * 0.5)} ${zahl(a - l * 1.5)},${zahl(b - h * 0.75)}M${zahl(a)},${zahl(b)}V${zahl(b - h)}M${zahl(a + l * 0.4)},${zahl(b)}Q${zahl(a + l * 0.6)},${zahl(b - h * 0.5)} ${zahl(a + l * 1.4)},${zahl(b - h * 0.65)}" fill="none"${stift(w)}/>`; if (q > 0.88) s += `<circle cx="${zahl(a)}" cy="${zahl(b - h - 4 * m)}" r="${zahl(4.6 * m)}" fill="#fff"${stift(w)}/>`; return s; }];
  /* Schild: Pfeil aus einem Brett. Vorn steht, wohin es geht: 404, die Adresse, unter der nichts liegt */
  const VIER = u => [[[u + 13, 132], [u + 13, 163], [u, 142], [u + 19, 142]]], NULL_ = u => [[u + 4, 132], [u + 14, 132], [u + 18, 137], [u + 18, 157], [u + 14, 162], [u + 4, 162], [u, 157], [u, 137]];
  const schild = (w, x, s) => {
    const p = [[-26, 122], [84, 122], [112, 147], [84, 172], [-26, 172]].map(([a, b]) => [x + s * a, b]), v = -9, h = -3;
    w.quader([x - 5, x + 5], [0, 188], [-3, 7], { w: 5 });
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; w.flaeche([[...a, v], [...b, v], [...b, h], [...a, h]], { innen: [x + s * 40, 147, (v + h) / 2], w: 4, fuell: WEISS }); }
    for (const z of [v, h]) w.flaeche(p.map(q => [...q, z]), { innen: [x + s * 40, 147, (v + h) / 2], fuell: INK, deko: [...(z === v ? [...VIER(x + (s > 0 ? -16 : -58)), ...VIER(x + (s > 0 ? 40 : -2))].map(p => ({ p: p.map(q => [...q, z]), w: 8, farbe: WEISS })).concat({ p: (n => [...n, n[0], n[1]])(NULL_(x + (s > 0 ? 12 : -30))).map(q => [...q, z]), w: 8, farbe: WEISS }) : [{ p: [[-8, 147], [60, 147]].map(([a, b]) => [x + s * a, b, z]), w: 9, farbe: WEISS }]), { p: [[74, 135], [90, 147], [74, 159]].map(([a, b]) => [x + s * a, b, z]), w: 8, farbe: WEISS }] });
  };
  return RAUM.film("p123w", 276, function (f, R, D, S) {
    const boden = RAUM.fest(S, "b", w => { w.flaeche(RAND, { fuell: D, w: 4.5, rang: 1 }); }), inseln = RAUM.fest(S, "i", w => { for (const x of [-PX, PX]) w.flaeche(INSEL(x), { fuell: PAPIER, w: 4, rang: 1 }); });
    const w = RAUM.fest(S, "w", w => { schild(w, -PX, 1); schild(w, PX, -1); });
    if (!S.halme) S.halme = [...HALME].sort((a, b) => b[1] - a[1]).map(q => halm(...q));
    const ziel = bahn(f, [[0, [-196, 98, 0]], [LOS + 6, [-190, 96, 0]], [DA - 6, [214, 96, 0]], [KEHR - 8, [212, 92, 0]], [KEHR + 46, [0, 34, 0]], [276, [0, 34, 0]]]);
    const ort = bahn(f, [[0, [-150, 116, -322]], [LOS + 6, [-146, 118, -340]], [DA - 6, [168, 122, -330]], [KEHR - 8, [164, 128, -332]], [KEHR + 46, [0, 430, -400]], [276, [0, 430, -400]]]);
    const K = auge(blicke(ort, ziel)), mehr = [], gras = vorn => S.halme.filter(q => q[0][2] < -8 === vorn).map(q => q[1](K)).join("");
    /* Erste Figur: liest, geht dem Pfeil nach, liest wieder, kehrt um */
    const L = -PX + 62, Z = PX - 74, B1 = { ...MIENE.ruhig, wer: "strohhut", lid: MENSCH.lid(f, 2) };
    let a;
    const steht = (x, blick, q) => ({ ort: [x, 0, -8], blick, ...q });
    const drehe = (von, bis, ab, n = 11) => mische(von, bis, sanft(lin(f, ab, n)));
    if (f < LOS) a = steht(L, drehe(212, 90, LOS - 11), { ...B1, seh: [0, -0.6], arme: [{ winkel: [4, 20] }, f > 6 && f < LOS - 6 ? { von: {}, nach: { winkel: [104, 34], hand: "zeigen" }, t: sanft(lin(f, 6, 7)) * (1 - sanft(lin(f, LOS - 12, 7))) } : {}] });
    else if (f < DA) a = { ...B1, mund: "froh", ...geht(f, { von: [L, 0, -8], bis: [Z, 0, -8], ab: LOS, takt: (DA - LOS) / 21, schritt: 19 }) };
    else if (f < KEHR + 6) { const n = f - DA; a = steht(Z, f < DA + 20 ? drehe(90, 40, DA + 4) : drehe(40, -90, KEHR - 9, 14), { ...B1, ...(n < 6 ? MIENE.froh : MIENE.ratlos), augen: n < 6 ? "punkt" : "gross", seh: n < 14 ? [0.6, -0.8] : [-0.4, -0.5], arme: n > 8 && f < KEHR - 4 ? [{}, { von: {}, nach: { winkel: [150, 96], hand: "offen" }, t: sanft(lin(n, 8, 7)) * (1 - sanft(lin(f, KEHR - 12, 7))) }] : [{}, {}] }); }
    else if (f < TREFF) a = { ...B1, ...MIENE.ratlos, ...geht(f, { von: [Z, 0, -8], bis: [34, 0, -8], ab: KEHR + 6, takt: (TREFF - KEHR - 6) / 9, schritt: 18 }) };
    else { const u = sanft(lin(f, TREFF, 9)); a = steht(34, -90, { ...B1, ...MIENE.staunt, blick: mische(-90, -38, u), arme: [{}, { von: {}, nach: { zu: [90, 62, -8], hand: "zeigen" }, t: sanft(lin(f, TREFF + 6, 9)) }] }); }
    mehr.push([a.ort, k => mensch(k, a.ort, a)]);
    /* Zweite Figur: kommt vom anderen Schild und zeigt genau dorthin, wo sie herkommt */
    if (f > KEHR - 12) {
      const q = { ...MIENE.ruhig, mund: "froh", wer: "dutt", lid: MENSCH.lid(f, 5) }; let b;
      if (f < TREFF) b = { ...q, ...geht(f, { von: [L - 6, 0, -8], bis: [-34, 0, -8], ab: KEHR + 6, takt: (TREFF - KEHR - 6) / 9, schritt: 18 }) };
      else b = steht(-34, mische(90, 38, sanft(lin(f, TREFF, 9))), { ...q, ...MIENE.staunt, arme: [{ von: {}, nach: { zu: [-90, 62, -8], hand: "zeigen" }, t: sanft(lin(f, TREFF + 10, 9)) }, {}] });
      mehr.push([b.ort, k => mensch(k, b.ort, b)]);
    }
    return boden.malen(K) + inseln.malen(K) + gras(false) + w.malen(K, mehr) + gras(true);
  });
})();
/* ---- 1237 Tür in den Himmel ---------------------------------------------- */
const p123tuer = (() => {
  const G = 3.5, YL = 700, YF = 692, SB = 62, SH = 40, L0 = 760, L1 = 1250, TX = 905, TB = 236, TY = 668, TH = 408, MX = 1023, N = 27, AUFAB = 98, stufe = i => [L0 - SB * i - SB / 2, YL + SH * (i + 1) - 6];
  const lattich = (x, y, r) => ring(x, y, r, WEISS, 5) + strich(`M${x - r * 0.4},${y - r * 0.3}q${r * 0.2},${r * 0.24} ${r * 0.5},0`, 3.5);
  /* Treppe: gezackter Lauf mit gleich breiter Wange, Geländer auf der Rückseite */
  const treppe = () => {
    const o = [[L0, YL]], u = []; for (let i = 0; i < N; i++) { o.push([L0 - SB * i, YL + SH * (i + 1)], [L0 - SB * (i + 1), YL + SH * (i + 1)]); } const e = o[o.length - 1]; o.push([e[0], e[1] + SH]); u.push([e[0] + 60, e[1] + SH], [L0 + 24, YL + 78]);
    let g = `M${ecken([[L0 + 10, YL - 150]])}L${ecken([[e[0] + 20, e[1] - 110]])}`; for (let i = 1; i < N; i += 3) g += `M${L0 - SB * i - 20},${YL + SH * (i + 1)}v-${132}`;
    return strich(g, 5) + form(zieh([...o, ...u]) + "Z", WEISS, 5) + strich(Array.from({ length: N }, (_, i) => `M${L0 - SB * (i + 1) + 6},${YL + SH * (i + 1) + 9}h${SB - 8}`).join(""), 3);
  };
  const boden = y => {
    let s = steg(-1500, 2500, y - 120, y + 170, 260, 60); s += form(`M${-1000},${y + 10}Q-1300,${y + 60} -1420,${y + 168}H-1180Q-1080,${y + 80} -900,${y + 14}Z`, WEISS, 5);
    for (const [x, h, r] of [[-420, 150, 110], [260, 190, 130], [1300, 160, 120], [1740, 210, 140], [-1420, 170, 110]]) s += kiste(x - 12, y - 80 - h, 24, h + 20, WEISS, 5) + lattich(x, y - 80 - h - r * 0.7, r);
    return s + strich([[600, 60], [900, 110], [1500, 80], [2000, 120], [-300, 120]].map(([x, d]) => `M${x},${y + d}l-14,-34M${x + 12},${y + d}v-42M${x + 24},${y + d}l14,-32`).join(""), 5);
  };
  /* Ziffer aus Wolken: Ballen entlang der Linie, erst der Rand, dann die Füllung */
  const wolkenzahl = (x, y, m) => { const b = [], zug_ = (p, r) => { for (let i = 0; i < p.length - 1; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), n = Math.max(1, Math.round(l / 38)); for (let j = 0; j <= n; j++) b.push([mische(p[i][0], p[i + 1][0], j / n), mische(p[i][1], p[i + 1][1], j / n), r * (0.9 + 0.3 * zufall(b.length * 7 + 3))]); } }; const vier = u => { zug_([[u + 120, 0], [u + 20, 190], [u + 190, 190]], 34); zug_([[u + 140, 110], [u + 140, 300]], 34); }; vier(0); zug_(Array.from({ length: 13 }, (_, i) => [370 + 78 * Math.sin(i * PI2 / 12), 150 - 145 * Math.cos(i * PI2 / 12)]), 34); vier(540); const ball = (d, c) => b.map(([p, q, r]) => `<circle cx="${r1(x + m * p)}" cy="${r1(y + m * q)}" r="${r1(m * r + d)}" fill="${c}"/>`).join(""); return ball(2.5 * Q, INK) + ball(-2.5 * Q, WEISS); };
  /* Klettert unten nach, Stufe für Stufe, und bleibt auf halber Höhe stehen */
  const zweite = f => { const n0 = 21, d = 13, q = Math.min(Math.max(0, f - 96) / d, 8), i = Math.floor(q), a = stufe(n0 - i), b = stufe(n0 - i - 1), steht = q >= 8, s = steht ? { x: a[0], y: a[1], beine: fussstand(a[0], a[1], G, 90) } : steigt(q - i, 0, 1, a, b, G, 90, i % 2); return stelle({ wer: "schirmmuetze", g: G, blick: 90, ...s, augen: "punkt", mund: "ruhig", lid: MENSCH.lid(f, 8), lehne: 5, arme: [{ winkel: steht ? [4, 14] : [20 * Math.sin(q * Math.PI), 20] }, { winkel: steht ? [-2, 12] : [-20 * Math.sin(q * Math.PI), 20] }] }).svg; };
  return film("p123h", 256, function (f, R) {
    const [cx, cy, k] = zoomt(fahrt(f, 128, 76, 0.45), [955 + 30 * sanft(f / 90), 470, 1.55], [560, 1120, 0.49]); sicht(k);
    const auf = sanft(lin(f, AUFAB, 14)) * (1 + 0) - feder(f - AUFAB - 14, 0.05, 0.6, 6), yb = YL + SH * (N + 1);
    let s = wolkenzahl(-1050 + f * 0.5, 330, 1.25) + [[1900, 260, 620, 1], [2200, 900, 440, 2], [250, 20, 460, 2], [1560, 1240, 560, 0], [-1100, 1050, 520, 1], [700, -240, 420, 0]].map(([x, y, b, i]) => NATUR.wolke(x + f * 0.5, y, b, { form: i, strich: 5 * Q })).join("");
    s += boden(yb - 30);
    /* Himmel hinter der Tür: dieselben Wolken, dazu eine, die durch die Tür zieht */
    const wx = 1180 - 100 * lin(f, 80, 60), dr = lin(f, 150, 62), wolke = (x, y, b) => NATUR.wolke(x, y, b, { form: 2, strich: 5 * Q });
    s += NATUR.wolke(1096 - f * 0.12, 560, 150, { form: 0, strich: 5 * Q }) + NATUR.wolke(960 + f * 0.08, 400, 130, { form: 1, strich: 5 * Q });
    if (dr > 0 && dr < 0.42) s += wolke(1080 - 20 * dr, 470, 150);
    s += treppe() + kiste(980, YL + 20, 70, 260, WEISS, 5) + form(`M${L0 + 10},${YL + 40}H${L1 - 10}L1050,${YL + 250}V${yb - 60}H980V${YL + 250}Z`, INK, 5) + kiste(980, YL + 300, 70, yb - YL - 340, WEISS, 5) + kiste(940, yb - 70, 150, 36, WEISS, 5) + zweite(f);
    /* Podest, Wandscheibe mit Öffnung, Türblatt */
    s += eck([[L0 + 30, TY - 14], [L1 - 30, TY - 14], [L1, YL + 10], [L0, YL + 10]], WEISS, 5) + kiste(L0, YL + 10, L1 - L0, 32, WEISS, 5);
    s += `<path fill-rule="evenodd" d="M806,${TY}V186H1236V${TY}ZM${TX},${TY}V${TY - TH}H${TX + TB}V${TY}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}" stroke-linejoin="round"/>` + kiste(790, 164, 462, 24, INK, 4);
    const b = TB * Math.cos(auf * 1.36), t = Math.sin(auf * 1.36) * 34; // Blatt schwingt nach hinten, Band links
    const blatt = [[TX, TY - TH], [TX + b, TY - TH + t], [TX + b, TY - t * 0.7], [TX, TY]], in_ = (u, v) => { const x = TX + b * u, o = TY - TH + t * u, w = TY - t * 0.7 * u; return [x, mische(o, w, v)]; };
    s += eck(blatt, WEISS, 5) + eck([in_(0.16, 0.08), in_(0.84, 0.08), in_(0.84, 0.44), in_(0.16, 0.44)], WEISS, 4) + eck([in_(0.16, 0.56), in_(0.84, 0.56), in_(0.84, 0.92), in_(0.16, 0.92)], WEISS, 4);
    const griff_ = in_(0.9, 0.52), senk = 26 * sanft(lin(f, AUFAB - 6, 5)) * (1 - sanft(lin(f, AUFAB + 6, 6))); if (auf < 0.8) s += ring(griff_[0], griff_[1], 9, INK, 0) + gedreht(griff_[0], griff_[1], -senk, kiste(-40 * (b / TB), -6, 44 * (b / TB), 12, INK, 2));
    s += strich(`M${TX},${TY}V${TY - TH}H${TX + TB}V${TY}`, 9) + kiste(TX - 6, TY - 6, TB + 12, 12, WEISS, 4) + ring(1186, 470, 12, WEISS, 5) + ring(1186, 470, 4, INK, 0) + kiste(1152, 292, 76, 48, WEISS, 4) + strich("M1175,329V303L1162,320H1180M1184,307q0,-4 4,-4h6q4,0 4,4v18q0,4 -4,4h-6q-4,0 -4,-4ZM1215,329V303L1202,320H1220", 4) + form("M846,300h36l10,44h-56Z", INK, 4) + strich("M864,300v-26", 5);
    s += form(`M${MX - 108},${YL - 26}H${MX + 108}L${MX + 124},${YL + 2}H${MX - 124}Z`, GRUEN, 5) + strich([-80, -48, -16, 16, 48, 80].map(d => `M${MX + d},${YL - 21}l${d * 0.1},18`).join(""), 3.5);
    /* die Figur: letzte Stufen, Füße abtreten, öffnen, stehen bleiben */
    const P = { wer: "dutt", g: G, saat: 5, ...MIENE.ruhig, lid: MENSCH.lid(f, 5), arme: [{}, {}] }, MM = MX - 4; let p;
    if (f < 11) p = { ...P, blick: 90, ...steigt(f + 4, 0, 14, stufe(0), [L0 + 28, YF], G, 90, 1) };
    else if (f < 50) p = spiel(f, { ...P, x: L0 + 28, y: YF, blick: 90 }, [[11, "geh", MM, { dauer: 26 }], [38, 10, { blick: 180 }]]);
    else {
      p = { ...P, x: MM, y: YF, blick: 180, beine: fussstand(MM, YF, G, 180) };
      if (f < 86) { const i = Math.floor((f - 50) / 9) % 2, t = ((f - 50) % 9) / 9, e = sanft(lin(f, 50, 3)) * (1 - sanft(lin(f, 83, 3))), z = Math.sin(t * PI2 * 1.5) * e; const q = p.beine[i].fuss; p.beine[i] = { fuss: [q[0] + 5 * z, q[1] - 5 - 9 * z * Math.sin(Math.PI * t) - 2], winkel: 0 }; p.huefte = [(i ? -1 : 1) * -1.6 * Math.sin(Math.PI * t) * e, 0.3]; p.x += (i ? 4 : -4) * Math.sin(Math.PI * t) * e; }
      const gr = sanft(lin(f, 86, 8)) * (1 - sanft(lin(f, AUFAB + 5, 8))); if (gr > 0) { const h = [TX + TB * 0.9 - 26, TY - TH * 0.48]; p.arme = [greif(h, gr, { hand: "faust" }), {}]; }
      /* ein Schritt nach links an den Rahmen, der Fuß tastet ins Leere */
      const S1 = AUFAB + 16, SX = MM - 62; if (f >= S1) { p = { ...p, ...tritt(f, S1, 13, MM, SX, YF, G, 180) }; const halt = sanft(lin(f, S1 + 4, 9)); p.arme = [{}, greif([TX - 8, 470], halt, { hand: "faust" })]; const neig = sanft(lin(f, S1 + 16, 8)); p.vor = 0.16 * neig; p.kopf = { neig: 8 * neig }; p.blick = 180 - 34 * neig * (1 - sanft(lin(f, 214, 9))); }
      if (f >= 214) { p.blick = mische(146, 40, sanft(lin(f, 214, 12))); p.beine = f < 226 ? p.beine : fussstand(SX, YF, G, 40); p.vor = 0.16 * (1 - sanft(lin(f, 214, 8))); p.kopf = { neig: 0 }; const u = sanft(lin(f, 212, 8)); p.arme = f < 226 ? [{}, greif([TX - 8, 470], 1 - u, { hand: "faust" })] : [{}, {}]; }
    }
    s += stelle(p).svg;
    if (dr >= 0.42 && dr < 1 || f >= 212) { const u = lin(f, 176, 70); s += wolke(1070 + 260 * u, 470 - 60 * u, 150 + 130 * u); }
    for (const q of [54, 63, 72, 81]) s += staub(f - q, MM + (q % 2 ? 34 : -34), YF + 2, 0.3, 4, 12);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1238 Klinken auf der anderen Seite --------------------------------- */
const p123klinken = (() => {
  const B = 930, G = 4.7, DX = [300, 930, 1560], TB = 146, TO = 306, KY = 640, KA = 104, TAG = 92, GR = TAG + 34, FUND = TAG + 104;
  const wer = ["dutt", "locken-kurz", "schirmmuetze"], START = [14, 8, 20];
  /* Klinke bei (0, 0) auf der Türmitte; t: Bilder seit dem Aufbruch. Rosette (Kopf mit Augen) und Griff kriechen wie eine Raupe */
  const klinke = (t, wach, blick, farbe = INK) => {
    const n = 4, je = 11, weit = 2 * KA, u = klemme(t / je, 0, n), k = Math.min(Math.floor(u), n - 1), v = u - k, vor = sanft(v * 2), nach = sanft(v * 2 - 1);
    const rx = KA - weit * (k + nach) / n, px = Math.max(KA - 76 - weit * (k + vor) / n, -KA - 34), dreh_ = Math.PI * sanft(lin(t, n * je, 9)), federn = feder(t - n * je - 9, 0.22, 0.9, 5);
    let arm;
    if (t <= n * je) { const hoch = 6 + 46 * Math.max(0, Math.sin(Math.PI * (v < 0.5 ? 0 : (v - 0.5) * 2))) * (t > 0 ? 1 : 0), d = `M${r1(rx)},0C${r1(mische(rx, px, 0.3))},${r1(-hoch * 1.3 + 6)} ${r1(mische(rx, px, 0.7))},${r1(-hoch * 1.3 + 6)} ${r1(px)},0`; arm = strich(d, 19, INK) + (farbe !== INK ? strich(d, 10, farbe) : ""); }
    else { const w = Math.PI + dreh_ + federn, d = `M${r1(rx)},0L${ecken([[rx + 76 * Math.cos(w), 76 * Math.sin(w)]])}`; arm = strich(d, 19, INK) + (farbe !== INK ? strich(d, 10, farbe) : ""); }
    const p = GESICHT.mimik("ruhig", { mb: 0, auf: 1, bx: blick[0], by: blick[1], da: wach });
    return arm + ring(rx, 0, 25, farbe, 5) + (wach > 0.02 ? GESICHT.miene(rx, -2, 0.42, p, { ab: 24, w: 3.2 * Q }) : ring(rx, 5, 4, farbe === INK ? WEISS : INK, 0));
  };
  const tuer = (i, nacht) => { const x = DX[i]; return kiste(x - TB - 24, TO - 24, 2 * TB + 48, B - TO - 22, WEISS, 6) + kiste(x - TB, TO, 2 * TB, B - TO - 46, WEISS, 5) + [[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([s, r]) => kiste(x + (s < 0 ? -TB + 28 : 14), r ? KY + 66 : TO + 34, TB - 42, r ? 146 : 208, WEISS, 3.5)).join("") + kiste(x - TB - 40, B - 48, 2 * TB + 80, 20, WEISS, 5) + strich(`M${x},${TO - 88}V${TO - 66}`, 5) + form(`M${x - 34},${TO - 40}Q${x - 30},${TO - 72} ${x},${TO - 72}T${x + 34},${TO - 40}Z`, INK) + (nacht ? form(`M${x - 13},${TO - 40}a13,11 0 0 0 26,0Z`, WEISS, 4) : ""); };
  const haus_ = nacht => {
    let s = nacht ? ohne(-100, -100, W + 200, B + 60, "url(#p123l)") : "";
    if (nacht) s += DX.map(x => `<path d="M${x - 40},${TO - 40}L${x - 240},${B - 34}H${x + 240}L${x + 40},${TO - 40}Z" fill="${WEISS}"/>`).join("");
    s += DX.map(x => [-1, 0, 1].map(q => { const a = x + q * 128; return kiste(a - 44, 40, 88, 128, WEISS, 5) + ohne(a - 32, 52, 64, 104, nacht ? INK : PAPIER) + strich(`M${a},52V156`, 3.5, nacht ? WEISS : INK); }).join("") + strich(`M${x - 190},186H${x + 190}`, 4)).join("");
    return s + DX.map((_, i) => tuer(i, nacht)).join("") + steg(-200, 2120, B - 30, B + 62);
  };
  return film("p123l", 252, function (f) {
    const nacht = f < TAG, [cx, cy, k] = lauf(f, [[0, [980, 640, 3.1]], [22, [970, 640, 3]], [64, [960, 540, 1]], [80, [960, 540, 1]]]); sicht(k);
    let s = haus_(nacht);
    DX.forEach((x, i) => {
      const t = f - START[i] - 6, wach = nacht ? sanft(lin(f, START[i] - 4, 6)) * (1 - sanft(lin(f, START[i] + 60, 6))) : i === 1 ? sanft(lin(f, FUND - 6, 6)) : 0;
      const seh = nacht ? (t < 0 ? [t < -3 ? 1 : -1, 0] : [-1, 0.1]) : f < FUND + 16 ? [1, -0.4] : [1, -0.7];
      s += bei(x, KY, klinke(t, wach, seh, i === 1 && f >= FUND ? GRUEN : INK));
    });
    if (!nacht) DX.forEach((x, i) => {
      const y = B + 22, ab = TAG + [0, 3, 6][i], g0 = GR + [4, 0, 8][i], X = x + KA + 122, hx = x + KA - 14, hy = KY + 2, r = f - g0 - 8, ENDE = g0 + 58 + i * 3;
      const P0 = { wer: wer[i], x: X + 150, y, g: G, blick: 270, saat: i * 3 + 1, ...MIENE.froh, augen: "punkt", mund: "laecheln", arme: HAENGT };
      let P = spiel(f, P0, [[ab, "geh", X, { dauer: 24 }], [g0 + 10, 4, { ...MIENE.muehe }], [g0 + 40, 6, { ...MIENE.staunt }], [ENDE, 12, { blick: 318, ...MIENE.staunt, seh: [-0.5, 0.7] }], [ENDE + 14, 7, { ...MIENE.ratlos, seh: [i === 2 ? -1 : 1, 0] }],
        ...(i === 1 ? [[FUND - 8, 10, { blick: 290, ...MIENE.staunt, seh: [-1, 0.2] }]] : [[FUND + 12 + i * 5, 9, { ...MIENE.staunt, seh: [i ? -1 : 1, 0.1] }]])]);
      /* zugreifen, ziehen, ins Leere fallen, noch zweimal nachfassen */
      const an = sanft(lin(f, g0, 8)), ruck = r >= 2 ? sanft(lin(r, 2, 4)) * (1 - sanft(lin(r, 9, 8))) : 0, such = r > 18 && r < 46 ? Math.sin((r - 18) * Math.PI / 7) : 0, los = sanft(lin(f, ENDE - 2, 10));
      const zeigt = i === 1 ? sanft(lin(f, FUND - 2, 9)) : 0, leer = koerperpunkt({ ...P }, 14, 23, 47), greift = [hx + 52 * ruck + 10 * such, hy - 5 * ruck + 16 * such];
      if (f >= g0) { P.lehne = -11 * ruck; P.kopf = { neig: 5 * ruck + 3 * such }; const zu = los <= 0 ? greift : punkt(greift, leer, los); P.arme = [{ }, greif(zeigt > 0 ? punkt(zu, [x + 74, KY - 20], zeigt) : zu, an, { hand: zeigt > 0.4 ? "zeigen" : r < 0 || los > 0.5 || r > 18 && such > 0 ? "offen" : "faust" })]; }
      s += stelle(P).svg;
      if (r >= 2 && r < 10) s += schlag(r - 2, hx, hy, 40, 7, 1.9, 4.4, 28, 5);
    });
    if (f >= FUND && f < FUND + 8) s += schlag(f - FUND, DX[1] - KA, KY, 44, 9, 1.8, 5.2, 30, 5);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1239 Schönere Steckdose --------------------------------------------- */
const p123dose = (() => {
  const G = 3.2, YF = 884, SX = 960, SY = 612, FALLT = 30, AB = 62, FX = [330, 640, 960, 1280, 1590], FY = [-330, -80, 170], KABEL = [0, 1, 3, 4], DOSEN = [838, 899, 960, 1021, 1082], LY = 790;
  /* Stecker: Ursprung am Kabelende, Stifte zeigen nach unten (0, 1) */
  const stecker = (x, y, w) => gedreht(x, y, w, kiste(-9, 48, 6, 20, INK, 2) + kiste(3, 48, 6, 20, INK, 2) + form("M-6,0H6L10,12H18V50H-18V12H-10Z", WEISS, 5) + strich("M-9,24V40M0,24V40M9,24V40", 3));
  const stern = (x, y, r, fill = INK) => `<polygon points="${ecken(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }))}" fill="${fill}"/>`;
  const prunk = glanz => {
    const ran = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; let s = "";
    for (const [a, b] of ran) s += `<g transform="translate(${SX + a * 84} ${SY + b * 84}) scale(${a} ${b})">` + form("M-20,6Q10,40 34,18Q50,-4 28,-16Q12,-20 12,-4Q14,6 24,2Q10,14 2,-4Q-2,-20 6,-24Z", WEISS, 4.5) + "</g>";
    s += form(`M${SX - 40},${SY - 96}l-14,-44l26,18l28,-34l28,34l26,-18l-14,44Z`, WEISS, 5) + [[-54, -146], [0, -164], [54, -146]].map(([x, y]) => ring(SX + x, SY + y, 7, WEISS, 4)).join("");
    s += kiste(SX - 98, SY - 98, 196, 196, INK, 6) + kiste(SX - 82, SY - 82, 164, 164, WEISS, 4) + ran.map(([a, b]) => ring(SX + a * 66, SY + b * 66, 7, INK, 0)).join("") + ring(SX, SY, 62, GRUEN, 6) + ring(SX, SY, 50, "none", 3) + stern(SX - 25, SY + 2, 16) + stern(SX + 25, SY + 2, 16);
    return s + (glanz > 0 ? [[-120, -60], [118, -110], [126, 50], [-126, 70]].map(([x, y], i) => { const p = Math.max(0, Math.sin(glanz * 0.24 + i * 1.7)); return p > 0.1 ? strich(`M${SX + x},${r1(SY + y - 15 * p)}V${r1(SY + y + 15 * p)}M${r1(SX + x - 15 * p)},${SY + y}H${r1(SX + x + 15 * p)}`, 4) : ""; }).join("") : "");
  };
  const haus_ = (f, R) => {
    let s = kiste(150, -460, 1620, 1290, WEISS, 6) + eck([[90, -460], [1830, -460], [1690, -600], [230, -600]], INK, 5) + kiste(430, -690, 90, 110, WEISS, 5) + kiste(414, -704, 122, 22, WEISS, 5) + strich("M150,90H1770M150,-160H1770", 4) + kiste(150, 800, 1620, 30, WEISS, 5);
    FY.forEach((y, j) => FX.forEach((x, i) => {
      const aus = f >= AB + 8 + 5 * ((i * 2 + j * 3) % 8) + 2 * j, w = 150, h = 170, y0 = y; s += kiste(x - w / 2, y0 - h / 2, w, h, aus ? INK : WEISS, 5);
      if (!aus) s += strich(`M${x},${y0 - h / 2}v34`, 4) + form(`M${x - 24},${y0 - h / 2 + 34}h48l12,24h-72Z`, WEISS, 4) + strich([-26, 0, 26].map(d => `M${x + d},${y0 - h / 2 + 68}l${d * 0.5},24`).join(""), 3.5) + ((i + j) % 3 === 0 ? kiste(x + 20, y0 + 30, 34, 55, WEISS, 4) + strich(`M${x + 37},${y0 + 30}q-14,-18 -4,-30M${x + 37},${y0 + 30}q12,-14 8,-26`, 4) : (i + j) % 3 === 1 ? kiste(x - 56, y0 + 40, 60, 45, INK, 3) + kiste(x - 48, y0 + 48, 44, 26, WEISS, 0) : "");
      else s += strich(`M${x},${y0 - h / 2 + 6}V${y0 + h / 2 - 6}`, 4, WEISS);
      s += kiste(x - w / 2 - 12, y0 + h / 2, w + 24, 16, WEISS, 5);
    }));
    return s + kiste(1500, 560, 160, 240, WEISS, 5) + kiste(1520, 582, 120, 90, R, 4) + ring(1640, 700, 7, INK, 0) + kiste(1476, 536, 208, 24, INK, 4);
  };
  return film("p123o", 262, function (f, R) {
    const w1 = [SX, 640, 1.62], w2 = [SX, 262, 0.72]; let cam = f < 118 ? zoomt(fahrt(f, 66, 34, 0.45), w1, w2) : f < 186 ? zoomt(fahrt(f, 124, 22, 0.45), w2, [SX - 40, 650, 2.3]) : zoomt(fahrt(f, 190, 34, 0.45), [SX - 40, 650, 2.3], [SX, 372, 0.87]); const [cx, cy, k] = cam; sicht(k);
    let s = NATUR.wolke(-60, -120, 380, { form: 0, strich: 5 * Q }) + NATUR.wolke(2010, -300, 420, { form: 1, strich: 5 * Q }) + steg(-300, 2220, 800, 960, 60, 26) + haus_(f, R);
    /* alte Leiste: fällt ab, die Stecker springen heraus */
    const los = f >= AB, lf = f - AB, ly = los ? Math.min(LY + 0.9 * lf * lf, YF - 2) : LY, lw = los ? -7 * Math.min(1, lf / 9) * (1 - 0) + (lf > 10 ? 7 * Math.min(1, (lf - 10) / 5) : 0) : 0;
    s += prunk(f > FALLT + 12 && f < 230 ? f : 0);
    s += gedreht(SX, ly, lw, kiste(-165, -26, 330, 52, WEISS, 5) + DOSEN.map(x => ring(x - SX, 0, 18, WEISS, 4) + ring(x - SX - 6, 0, 3, INK, 0) + ring(x - SX + 6, 0, 3, INK, 0)).join(""));
    /* Kabel aus den Fenstern: erst in der Leiste, dann hängen sie, zwei liegen in einer Hand */
    const NEHM = [null, 92, 104, null], enden = [[330, 520], [640, 560], [1280, 560], [1590, 430]], kabel = KABEL.map((i, j) => {
      const x = FX[i], dx = DOSEN[j > 1 ? j + 1 : j], t = haus(lin(f, AB + j, 16)), sw = los ? feder(f - AB - 10 - j * 2, 26, 0.22, 26) : 0, e = [mische(dx, enden[j][0] + sw, t), mische(LY - 66, enden[j][1], t) - 60 * Math.sin(Math.PI * t)];
      return { x, e, w: mische(0, sw * -0.5, t), t };
    });
    const zeich = (a, e, w, straff) => { const q = w * Math.PI / 180, r = [e[0] + 40 * Math.sin(q), e[1] - 40 * Math.cos(q)]; return strich(`M${a},262C${a},${r1(mische(262, e[1], 0.5) + straff)} ${r1(r[0] + (r[0] - e[0]) * 1.4)},${r1(r[1] + (r[1] - e[1]) * 1.4)} ${ecken([e])}`, 6.5) + stecker(e[0], e[1], w); };
    (f > 60 ? [0, 3] : [0, 1, 2, 3]).forEach(j => { const q = kabel[j]; s += zeich(q.x, q.e, q.w, q.t < 1 ? 60 : 0); });
    /* Tuch */
    const zt = f - FALLT; if (zt < 16) { const t = Math.max(0, zt) / 16, dy = 330 * t * t, sch = 1 - 0.62 * t, p = []; const o = SY - 184 + dy, u = Math.min(SY + 124 + dy * 1.0, YF + 10), b = 140 + 30 * t; for (let i = 0; i <= 8; i++) p.push([SX - b + 2 * b * i / 8 + 70 * t, u + (i % 2 ? 10 : -8)]); const kr = zt < 0 ? feder(f - FALLT + 9, 0, 1) : 0; s += form(`M${ecken([[SX - 112 + 100 * t, o + 30 + (u - o) * (1 - sch) * 0.4]])}Q${SX - 90 + 90 * t},${r1(o - 4)} ${SX - 40 + 60 * t},${r1(o - 4)}Q${SX + 60 * t},${r1(o - 26 + kr)} ${SX + 40 + 60 * t},${r1(o - 4)}Q${SX + 90 + 40 * t},${r1(o - 4)} ${ecken([[SX + 112 + 20 * t, o + 34 + (u - o) * (1 - sch) * 0.2]])}L${ecken([[SX + b + 70 * t, u - 8]])}${p.reverse().map((q, i) => (i ? "L" : "") + (i ? ecken([q]) : "")).join("")}Z`, WEISS, 5) + strich([-60, -10, 44].map(d => `M${ecken([[SX + d * 0.6 + 60 * t, o + 40]])}Q${ecken([[SX + d + 66 * t, (o + u) / 2]])} ${ecken([[SX + d * 1.4 + 70 * t, u - 34]])}`).join(""), 3.5); }
    else s += form(`M${SX + 30},${YF - 16}q30,-40 80,-22q50,-22 76,14q26,14 6,30H${SX + 26}q-20,-8 4,-22Z`, WEISS, 5) + strich(`M${SX + 70},${YF - 20}q24,-14 46,2M${SX + 136},${YF - 14}q20,-8 34,4`, 3.5);
    /* der Einbauer zieht am Tuch, löst die alte Leiste und poliert am Ende */
    const T = { wer: "bauhelm", g: G, saat: 2, x: 1160, y: YF, lid: MENSCH.lid(f, 2) }, pol = sanft(lin(f, 150, 8)), kreis_ = f * 0.42 * (f < 236 ? 1 : 236 / f);
    let t = spiel(f, { ...T, blick: 300, arme: [{}, {}] }, [[AB + 16, 9, { blick: 0 }], [110, 9, { blick: 270 }], [128, "geh", 1122, { dauer: 14 }]]); const ziehA = lin(f, 6, 10), zup = sanft(lin(f, FALLT - 4, 8));
    if (f < AB + 16) { const a = sanft(ziehA) * (1 - sanft(lin(f, FALLT + 8, 9))), kante = [SX + 118 + 26 * zup, SY + 104 + 60 * zup], b = 0.5 * sanft(lin(f, 46, 9)) * (1 - sanft(lin(f, AB + 1, 10))), l = sanft(lin(f, 47, 9)) * (1 - sanft(lin(f, AB, 9))); t = { ...t, ...(b > 0 ? MENSCH.beuge(b, 0.8) : {}), arme: [{}, a > 0 ? greif(kante, a, { hand: "faust" }) : greif([SX + 166, LY + 4], l, { hand: "faust" })], ...miene(f, [[0, "ruhig"], [FALLT + 4, "froh"], [46, "ruhig"]]) }; }
    else { t = { ...t, ...miene(f, [[0, "froh"], [104, "ruhig"], [150, "froh"]]) }; if (pol > 0) t.arme = [t.arme[0], greif([SX + 96 + 13 * Math.cos(kreis_), SY + 34 + 22 * Math.sin(kreis_)], pol, { hand: "faust" })]; }
    /* zwei aus dem Haus holen sich ihren Stecker */
    const nimmt = (j, wer, saat, x0, xg, xz, ab, seite) => {
      const q = kabel[j], g = NEHM[j], b1 = seite > 0 ? 90 : 270, b = f >= g ? sanft(lin(f, g, 8)) : 0; let p = spiel(f, { wer, g: G, saat, x: x0, y: YF, blick: b1, ...MIENE.ruhig, arme: [{}, {}] }, [[ab, "geh", xg, { dauer: g - ab }], [g + 8, "geh", xz, { dauer: 16 }]]);
      const nah = seite > 0 ? 0 : 1, vor_ = koerperpunkt(p, 0, 25, 48), hin = seite > 0 ? versuch(f) : null; let e = q.e, w = q.w, h = null;
      if (f >= g - 8) { const an = sanft(lin(f, g - 8, 8)), an2 = sanft(lin(f, g, 8)); h = f < g ? [q.e[0], q.e[1] + 30] : punkt([q.e[0], q.e[1] + 30], vor_, an2); if (hin && hin.u > 0) h = punkt(vor_, hin.p, hin.u); if (f >= g) { const ziel = -90 * seite + (hin ? hin.w : 0); w = mische(q.w, ziel, an2); const r = w * Math.PI / 180; e = [h[0] + 26 * Math.sin(r), h[1] - 26 * Math.cos(r)]; } p.arme = p.arme.map((a, i) => i === nah ? greif(h, an, { hand: "faust", haelt: true }, a) : a); }
      if (hin) Object.assign(p, miene(f, [[0, "ruhig"], [150, "staunt"], [158, "ratlos"], [174, "muehe"], [184, "ratlos"]]), { lid: MENSCH.lid(f, saat) }); else if (f > 150) Object.assign(p, MIENE.ratlos);
      return { kab: zeich(q.x, e, w, f > g ? 90 * b : 0), p };
    };
    /* am Loch probieren: tippen, drehen, tippen */
    function versuch(f) { const u = sanft(lin(f, 124, 10)), st = t => sanft(lin(f, t, 4)) * (1 - sanft(lin(f, t + 4, 5))), d = st(148) + st(160) + st(176); return { u, p: [SX - 96 + 16 * d, SY + 8], w: 90 * 0 + 14 * sanft(lin(f, 154, 5)) * (1 - sanft(lin(f, 166, 5))) - 16 * sanft(lin(f, 168, 6)) }; }
    if (f > 60) {
      const L = nimmt(1, "locken-kurz", 4, 380, 575, 792, 66, 1), M = nimmt(2, "halbglatze", 7, 1560, 1345, 1300, 78, -1);
      s += L.kab + M.kab; const zl = stelle(L.p), zm = stelle(M.p); s += zm.svg + stelle(t).svg + zl.svg;
    } else s += stelle(t).svg;
    for (const q of [151, 163, 179]) s += schlag(f - q, SX - 34, SY + 6, 20, 5, 2.2, 4.1, 16, 4);
    if (los) s += DOSEN.filter((_, i) => i !== 2).map(x => schlag(lf, x, LY - 26, 14, 3, -2.2, -0.9, 20, 4)).join("") + staub(f - AB - 11, SX, YF + 6, 0.8, 6);
    if (f >= FALLT + 9 && f < FALLT + 17) s += strahlen(SX, SY, 150 + 6 * (f - FALLT - 9), 190 + 12 * (f - FALLT - 9), 16, 6);
    return kamera(cx, cy, k, s);
  });
})();

Object.assign(EFFEKTE, { p123zug, p123glas, p123stein, p123zahn, p123kaktus, p123rad, p123wegweiser, p123tuer, p123klinken, p123dose });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p123zug", [
  ["pferdeschwanz", "hand0", 63, 67, [184, 914]],
  ["runde-brille", "hand0", 64, 68, [396, 914]],
  ["bommelmuetze", "hand0", 65, 69, [608, 914]],
]);
ruhig("p123stein", [
  ["seitenscheitel", "hand1", 21, 26],
  ["seitenscheitel", "hand1", 40, 45],
  ["seitenscheitel", "hand1", 59, 64],
  ["seitenscheitel", "fuss0", 111, 116],
  ["seitenscheitel", "fuss1", 112, 116],
  ["seitenscheitel", "hand0", 119, 126],
]);
ruhig("p123wegweiser", [
  ["dutt", "fuss1", 241, 250],
  ["strohhut", "fuss1", 243, 248],
  ["dutt", "fuss0", 243, 249],
  ["strohhut", "hand0", 245, 249],
  ["dutt", "hand1", 245, 249],
]);
ruhig("p123tuer", [
  ["dutt", "hand1", 212, 220],
]);
ruhig("p123klinken", [
  ["locken-kurz", "hand0", 199, 203],
  ["locken-kurz", "reicht1", 200, 251],
]);
