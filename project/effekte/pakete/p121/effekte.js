/* Metaphern, Paket 121: Treppe, Teller, Fenster und Markt (1210 bis 1219). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1210 Nur drei Stufen sichtbar --------------------------------------- */
const p121stufen = (() => {
  const G = 3.7, SB = 98, SH = 54, HALT = 4, D = 11, LOS = 12, PFLANZ = 78, B0 = 92, BD = 9, SCHNELL = 5, KIPP = 7, ENDE = 24;
  const stufe = i => [i * SB, -i * SH];
  /* Zeitpunkt, zu dem B auf Stufe i ankommt */
  const an = i => i <= KIPP ? B0 + i * BD : B0 + KIPP * BD + 4 + (i - KIPP) * SCHNELL;
  /* eine Stufe klappt auf, sobald jemand drei Stufen darunter ankommt */
  const da = i => i <= 3 ? -99 : i <= HALT + 3 ? LOS + (i - 4) * D + 3 : an(i - 3) - 3;
  const platte = (i, f) => { const u = haus(lin(f, da(i), 8)); if (u <= 0) return ""; const [x, y] = stufe(i); return `<g transform="translate(${r1(x)} ${r1(y - 9 - 46 * (1 - u))}) scale(${Math.round(mische(0.2, 1, u) * 1000) / 1000})">` + kiste(-49, 0, 98, 54, INK, 5) + kiste(-54, 0, 108, 20, WEISS, 5) + "</g>"; };
  const fahne = (x, y, w, f) => gedreht(x, y, w, kiste(-4, -236, 8, 240, WEISS, 4) + ring(0, -242, 8, INK, 0) + form(`M4,-230Q${r1(40)},${r1(-238 + 7 * Math.sin(f * 0.25))} 92,${r1(-200 + 7 * Math.sin(f * 0.25 + 1))}Q40,${r1(-186 + 6 * Math.sin(f * 0.25 + 0.6))} 4,-168Z`, GRUEN, 5));
  const wolke = (x, y, g) => bei(x, y, `<g transform="scale(${g})">` + form("M-120,40C-170,38 -168,-18 -122,-18C-120,-70 -48,-84 -26,-46C6,-88 82,-66 78,-14C130,-20 134,38 90,40Z", WEISS, 5 / g) + "</g>");
  const gang = (f, wer, saat, i0, ankunft, dauer, bis, mehr) => { // steht auf i0, steigt bis zur Stufe bis
    let i = i0; while (i < bis && f >= ankunft(i + 1) ) i++; const t0 = ankunft(i + 1) - dauer(i + 1), P = { wer, g: G, blick: 90, lid: MENSCH.lid(f, saat), ...mehr }; const [x, y] = stufe(i);
    return i < bis && f >= t0 ? { ...P, ...steigt(f, t0, dauer(i + 1), [x, y], stufe(i + 1), G, 90, i % 2) } : { ...P, x, y, beine: fussstand(x, y, G, 90) };
  };
  return film("p121s", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [130, -110, 1.7]], [14, [140, -120, 1.68]], [LOS + 4 * D, [470, -330, 1.55]], [PFLANZ + 20, [480, -340, 1.42]], [an(HALT + 1), [520, -350, 1.36]], [an(KIPP + 1), [640, -420, 1.2]], [240, [1390, -800, 0.575]], [262, [1390, -800, 0.58]]]); sicht(k);
    let s = wolke(300 + 0.3 * f, -1420, 1.6) + wolke(1240 - 0.3 * f, -1660, 1.3) + wolke(2500 + 0.2 * f, -420, 1.7) + wolke(1900 - 0.2 * f, -90, 1.2);
    /* Absatz, von dem die Treppe losgeht */
    s += kiste(-1400, -9, 1350, 20, WEISS, 5) + kiste(-1400, 11, 1345, 34, INK, 5);
    for (let i = ENDE + 4; i >= 0; i--) s += platte(i, f);
    /* A trägt die Fahne für das Ziel und hält nach der vierten Stufe */
    const ankA = i => LOS + i * D, a = gang(f, "bauhelm", 3, 0, ankA, () => D, HALT, {}), oben = f >= ankA(HALT);
    if (oben) { const q = spiel(f, { wer: "bauhelm", x: a.x, y: a.y, g: G, blick: 90, saat: 3, arme: [{}, {}] }, [[PFLANZ + 14, 9, { blick: 34 }], [an(HALT) + 1, 9, { blick: 76 }]]); a.blick = q.blick; a.beine = q.beine || a.beine; }
    Object.assign(a, miene(f, [[0, "ernst"], [ankA(HALT) + 5, "ruhig"], [PFLANZ + 9, "froh"], [an(HALT) + 1, "ratlos"], [an(HALT + 1) + 4, "staunt"]]));
    if (oben && f < PFLANZ) a.seh = [0.5, -0.9]; if (f > an(HALT + 1)) a.kopf = { neig: -9 * sanft(lin(f, an(HALT + 1), 14)) };
    const setzt = sanft(lin(f, PFLANZ - 10, 14)), jubelt = sanft(lin(f, PFLANZ + 12, 9)) * (1 - sanft(lin(f, an(HALT) + 2, 12))), hand0 = koerperpunkt(a, 0, 17, 47), fuss = [stufe(HALT + 1)[0] - 14, stufe(HALT + 1)[1] - 6], griff = 118;
    const trag = 17 + 3 * Math.sin(f * 0.55) * (oben ? 0 : 1), w = mische(trag, 0, setzt) + feder(f - PFLANZ - 4, 5, 1, 5), rad = w * Math.PI / 180, basis = [mische(hand0[0] - 96 * Math.sin(rad), fuss[0], setzt), mische(hand0[1] + 96 * Math.cos(rad), fuss[1], setzt) - 34 * Math.sin(Math.PI * setzt)];
    const h = [basis[0] + mische(96, griff, setzt) * Math.sin(rad), basis[1] - mische(96, griff, setzt) * Math.cos(rad)], los = f > PFLANZ + 5 ? 1 - sanft(lin(f, PFLANZ + 5, 7)) : 1;
    const hoch = j => ({ von: {}, nach: { winkel: [j ? 142 : 136, 14], hand: "offen" }, t: jubelt, hand: jubelt > 0.4 ? "offen" : "faust" });
    a.arme = los > 0 ? [greif(h, los, { hand: "faust", haelt: true }, {}), jubelt > 0 ? hoch(1) : {}] : [jubelt > 0 ? hoch(0) : {}, jubelt > 0 ? hoch(1) : {}];
    const flagge = fahne(basis[0], basis[1], w, f); s += flagge + stelle(a).svg + schlag(f - PFLANZ - 4, fuss[0], fuss[1] - 4, 26, 5, 3.3, 6.1, 26, 5);
    /* B steigt einfach weiter */
    if (f > B0 - 44) {
      let b;
      if (f < B0) b = spiel(f, { wer: "melone", x: -560, y: 0, g: G, blick: 90, saat: 6, ...MIENE.ruhig, arme: [{}, {}] }, [[B0 - 44, "geh", 0, { dauer: 44 }]]);
      else { b = gang(f, "melone", 6, 0, an, i => i <= KIPP ? BD : SCHNELL, ENDE, {}); const sw = 24 * Math.sin((f - B0) * Math.PI / (f < an(KIPP) ? BD : SCHNELL)); b.arme = [{ winkel: [sw, 12] }, { winkel: [-sw, 12] }]; }
      Object.assign(b, MIENE.ruhig, { lid: MENSCH.lid(f, 6) }); s += stelle(b).svg;
    }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1211 Leerer Teller, freundliches Nicken ----------------------------- */
const p121haube = (() => {
  const G = 8, YF = 962, X = 960, YP = 812, KANTE = 706, STEHT = 58, NICK = [72, 212, 226, 240];
  const HAUBEN = [1, 0.7, 0.47, 0.3, 0.17], AB = [88, 112, 134, 154, 172], ZIEL = [[1450, 800], [470, 800], [1570, 906], [420, 902], [1424, 946]], HUB = 11, WEG = 10, LEER = AB[4] + 10;
  const teller = (x, y, zeichen) => `<ellipse cx="${x}" cy="${y + 8}" rx="262" ry="66" fill="${INK}"/><ellipse cx="${x}" cy="${y}" rx="262" ry="64" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(6 * Q)}"/><ellipse cx="${x}" cy="${y + 2}" rx="176" ry="38" fill="none" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>` + (zeichen ? form(`M${x - 66},${y}L${x - 40},${y - 9}L${x - 14},${y + 9}L${x + 52},${y - 20}L${x + 76},${y - 11}L${x - 10},${y + 27}Z`, GRUEN, 4) : "");
  /* Haube mit Fuß bei (0, 0), Spiegelung eines Fensters */
  const haube = (x, y, s, R, w = 0) => { const v = 1 / Math.sqrt(s); return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${s})">` + form("M-226,-14C-226,-196 -120,-286 0,-286C120,-286 226,-196 226,-14Z", WEISS, 6 * v) + `<path d="M226,-14C226,-196 120,-286 0,-286C96,-270 150,-190 150,-14Z" fill="${R}" stroke="${INK}" stroke-width="${r1(4 * v * Q)}" stroke-linejoin="round"/>` + form("M-176,-70C-168,-150 -126,-206 -76,-232L-52,-190C-92,-168 -122,-128 -130,-76Z", INK, 0) + strich("M-150,-112L-88,-124M-116,-176L-70,-204", 7 * v, WEISS) + kiste(-240, -20, 480, 26, WEISS, 6 * v) + kiste(-11, -308, 22, 26, WEISS, 5 * v) + ring(0, -326, 24, INK, 0) + strich("M-9,-333q3,-7 9,-8", 5 * v, WEISS) + "</g>"; };
  const knauf = (x, y, s) => [x, y - 326 * s];
  return film("p121h", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [960, 600, 1.22]], [44, [960, 590, 1.16]], [100, [960, 560, 1.1]], [124, [960, 610, 1.3]], [148, [960, 690, 1.75]], [170, [960, 760, 2.5]], [192, [960, 780, 2.6]], [212, [960, 572, 1.2]], [262, [960, 566, 1.2]]]); sicht(k);
    /* Gaststube: Schwingtür mit Bullaugen, Lampe */
    let s = kiste(1430, 150, 380, 620, INK, 6) + strich("M1620,150V770", 5, WEISS) + ring(1525, 330, 48, WEISS, 0) + ring(1715, 330, 48, WEISS, 0) + kiste(120, 210, 300, 210, WEISS, 6) + `<rect x="146" y="236" width="248" height="158" fill="${R}" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>` + strich("M640,-200V120", 5) + form("M560,190Q570,112 640,112Q710,112 720,190Z", INK, 5) + ring(640, 196, 17, WEISS, 5);
    /* Kellner */
    const komm = sanft(lin(f, 4, 44)), steht = f >= 48, dreh = sanft(lin(f, 40, 12)); let x = mische(2360, X, komm); const wipp = steht ? 0 : 7 * Math.abs(Math.sin(f * 0.34)) * (1 - lin(f, 40, 8));
    const nick = NICK.reduce((a, t) => a + Math.sin(Math.PI * lin(f, t, 14)), 0), p = { wer: "zwirbelbart", x, y: YF - wipp, g: G, blick: mische(270, 360, dreh), beine: undefined, ...miene(f, [[0, "ruhig"], [NICK[0], "froh"], [NICK[0] + 14, "ruhig"], [NICK[1] - 6, "froh"]]), lid: Math.max(MENSCH.lid(f, 3), nick > 0.5 ? 1 : 0), kopf: { neig: 0, dy: 5.5 * nick }, vor: 0.28 * nick };
    p.beine = fussstand(x, YF, G, p.blick); if (f > AB[0] && f < LEER) p.seh = [0, 0.8];
    /* Tisch */
    const tisch = form(`M-200,${KANTE}H2120V1400H-200Z`, WEISS, 6) + strich(`M-200,${KANTE + 16}H2120`, 4) + gedreht(640, 862, 5, kiste(-7, -10, 14, 110, WEISS, 5) + form("M-22,-92V-34Q-22,-10 0,-10Q22,-10 22,-34V-92H12V-44H5V-92H-5V-44H-12V-92Z", WEISS, 4.5)) + gedreht(1286, 862, -5, kiste(-9, 4, 18, 96, INK, 4) + form("M-9,4V-92Q14,-70 12,4Z", WEISS, 5));
    const trag = [x - 32 * G, YF - 37 * G], setz = sanft(lin(f, 46, STEHT - 46)), ort = [mische(trag[0], X, setz), mische(trag[1], YP, setz) - 60 * Math.sin(Math.PI * setz)];
    const ruhe = [[X - 25 * G, KANTE + 6], [X + 25 * G, KANTE + 6]];
    if (f < 52) { // trägt den Teller auf der Hand, geht hinter dem Tisch
      p.arme = [{}, {}]; const last = teller(ort[0], ort[1], false).replace(/ry="6[46]"/g, 'ry="34"') + haube(ort[0], ort[1] - 4, 1, R); p.arme = [{ zu: [ort[0] + 74, ort[1] + 26], hand: "faust", haelt: true }, {}]; p.ding = last; p.kopf.neig = 0;
      s += stelle(p).svg + tisch;
    } else {
      let t = tisch, h = [ruhe[0], ruhe[1]], vor = "";
      const n = AB.filter(a => f >= a).length; t += teller(ort[0], ort[1], n > 4 || f >= AB[4]);
      const haende = [0, 1].map(j => { let q = f < STEHT ? punkt([ort[0] + (j ? 150 : -150), ort[1] + 10], [ort[0] + (j ? 150 : -150), ort[1] + 10], 1) : punkt([X + (j ? 150 : -150), YP + 10], ruhe[j], sanft(lin(f, STEHT + 1, 9))); return q; });
      HAUBEN.forEach((g, i) => {
        const a = AB[i], j = i % 2 ? 0 : 1; if (i && f < AB[i - 1]) return; // die nächste steckt darunter
        const u = sanft(lin(f, a, HUB)), v = haus(lin(f, a + HUB, WEG)), hoch = [X + (j ? 1 : -1) * 120 * u, YP - 4 - (110 + 40 * g) * u], ab = [X + (j ? 1 : -1) * 215, mische(YP, ZIEL[i][1], 0.4)]; const w1 = Math.min(1, v * 1.6), w2 = klemme((v - 0.45) / 0.55);
        let o = f < a ? [ort[0], ort[1] - 4] : f < a + HUB ? hoch : [mische(mische(hoch[0], ab[0], w1), ZIEL[i][0], w2), mische(mische(hoch[1], ab[1], w1), ZIEL[i][1], w2)];
        const z = haube(o[0], o[1], g, R, (j ? 9 : -9) * Math.sin(Math.PI * Math.min(1, u * 0.5 + v * 0.5))); if (f < a + HUB) vor = z + vor; else t += z;
        const greift = sanft(lin(f, a - 8, 7)), los = sanft(lin(f, a + HUB + 4, 8)); if (greift > 0 && los < 1) { const kn = knauf(o[0], o[1], g), q = los > 0 ? punkt(knauf(...ab, g), ruhe[j], los) : kn; haende[j] = greift < 1 ? punkt(ruhe[j], kn, greift) : q; }
      });
      if (f >= LEER) t += [0, 1].map(i => { const u = lin(f, LEER + 4 + i * 9, 16), g = 34 * Math.sin(Math.PI * u), q = [[1118, 778], [812, 830]][i]; return u > 0 && u < 1 ? form(`M${q[0]},${r1(q[1] - g)}Q${q[0]},${q[1]} ${r1(q[0] + g * 0.7)},${q[1]}Q${q[0]},${q[1]} ${q[0]},${r1(q[1] + g)}Q${q[0]},${q[1]} ${r1(q[0] - g * 0.7)},${q[1]}Q${q[0]},${q[1]} ${q[0]},${r1(q[1] - g)}Z`, WEISS, 4) : ""; }).join("");
      p.ding = t + vor; p.arme = haende.map((q, j) => ({ zu: q, hand: "faust", haelt: true, lage: "vorn", ellbogen: j ? 1 : -1 }));
      s += stelle(p).svg;
    }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1212 Pforte mit Zahlentafeln ---------------------------------------- */
const p121pforte = (() => {
  const G = 3.4, YF = 940, HA = 560, HB = 1900, TOR = 1010, TB = 300, VOR = 310, FY = 742, FH = 312, FB = 460, LOS = 136, DA = 184;
  const bogen = (cx, cy, rx, ry, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const w = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(w), cy + ry * Math.sin(w)]; });
  const Z = { 0: [bogen(0, 0, 0.42, 0.8, 0, 360, 22)], 1: [[[-0.3, -0.45], [0.08, -0.8], [0.08, 0.8]]], 2: [[...bogen(0, -0.35, 0.44, 0.45, -165, 35), [-0.46, 0.8], [0.48, 0.8]]], 3: [[...bogen(-0.03, -0.41, 0.42, 0.39, -150, 90), ...bogen(-0.03, 0.39, 0.47, 0.41, -90, 150)]], 4: [[[0.2, 0.8], [0.2, -0.8], [-0.46, 0.32], [0.48, 0.32]]] };
  const zahl = (t, x, y, h) => strich([...t].map((z, i) => Z[z].map(l => "M" + l.map(q => `${r1(x + (i - 1) * h * 0.78 + q[0] * h / 1.6)},${r1(y + q[1] * h / 1.6)}`).join("L")).join("")).join(""), h * 0.15 / Q);
  /* Kelle mit Zahl, Griff bei (0, 0) */
  const kelle = (x, y, w, t, pfeil) => gedreht(x, y, w, kiste(-7, -70, 14, 104, WEISS, 4) + kiste(-104, -190, 208, 126, WEISS, 5) + `<rect x="-94" y="-180" width="188" height="106" fill="none" stroke="${INK}" stroke-width="${r1(3 * Q)}"/>` + zahl(t, 0, pfeil ? -142 : -127, pfeil ? 48 : 66) + (pfeil ? form("M-58,-101H26V-113L60,-95L26,-77V-89H-58Z", INK, 3) : ""));
  const blase = (x, y, u, n) => { if (u <= 0.02) return ""; return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${Math.round(u * 1000) / 1000})">` + form("M0,0L22,-52C-22,-66 -26,-160 62,-164C160,-166 166,-54 76,-46Q46,-44 38,-46Z", WEISS, 5) + strich("M44,-122C46,-146 90,-146 90,-122C90,-104 68,-104 68,-84M68,-68v1", 10) + "</g>"; };
  const auf = (f, ab, bis) => haus(lin(f, ab, 9)) * (1 - sanft(lin(f, bis, 7)));
  /* Klappe in der Wand: Rahmen, Tiefe, Brett davor */
  const klappe = (x, u, innen) => { // u: 1 offen, 0 zu
    let s = kiste(x - FB / 2 - 18, FY - FH - 18, FB + 36, FH + 18, WEISS, 5) + ohne(x - FB / 2, FY - FH, FB, FH, INK) + innen;
    if (u < 1) { const h = FH * (1 - u); s += kiste(x - FB / 2, FY - FH, FB, h, WEISS, 5); let l = ""; for (let y = FY - FH + h - 26; y > FY - FH; y -= 39) l += `M${x - FB / 2},${r1(y)}h${FB}`; s += strich(l, 4) + (h > 40 ? kiste(x - 34, FY - FH + h - 20, 68, 12, INK, 0) : ""); }
    return s + `<rect x="${x - FB / 2}" y="${FY - FH}" width="${FB}" height="${FH}" fill="none" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>` + kiste(x - FB / 2 - 40, FY, FB + 80, 26, WEISS, 5) + kiste(x - FB / 2 - 6, FY + 26, 24, 34, INK, 4) + kiste(x + FB / 2 - 18, FY + 26, 24, 34, INK, 4);
  };
  const ziegel = (x, y, n) => { let s = ""; for (let i = 0; i < n; i++) s += kiste(x + (i % 3) * 64 + (i > 2 ? 32 : 0), y + (i > 2 ? 34 : 0), 64, 34, WEISS, 4); return s; };
  return film("p121p", 272, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [800, 600, 1.08]], [28, [700, 600, 1.2]], [44, [640, 590, 1.42]], [62, [860, 600, 1.22]], [88, [800, 600, 1.2]], [116, [600, 590, 1.45]], [LOS + 2, [660, 590, 1.4]], [LOS + 20, [1080, 600, 1.2]], [DA, [1690, 590, 1.35]], [212, [1810, 590, 1.62]], [238, [1846, 584, 1.86]], [272, [1846, 584, 1.88]]]); sicht(k);
    let s = steg(-500, 3000, 912, 1010, 60, 26);
    s += ziegel(20, 330, 5) + ziegel(1440, 610, 4) + ziegel(2290, 400, 5) + ziegel(880, 250, 4) + ziegel(150, 700, 2) + ziegel(2330, 760, 3);
    /* Regenrohr und Lampe zwischen den Klappen */
    s += kiste(1385, 60, 26, 850, WEISS, 5) + kiste(1376, 300, 44, 16, INK, 4) + kiste(1376, 700, 44, 16, INK, 4);
    /* Tor mit Rollladen und Lampe */
    const offen = sanft(lin(f, 51, 9)) * (1 - sanft(lin(f, 94, 8))), th = 470, ty = YF - 14 - th;
    s += kiste(TOR - 24, ty - 24, TB + 48, th + 24, WEISS, 5) + ohne(TOR, ty, TB, th, INK) + kiste(TOR + TB / 2 - 26, ty - 72, 52, 36, f >= 50 && f < 96 ? GRUEN : WEISS, 5);
    /* Pförtner: erst an der einen Klappe, dann an der anderen */
    const B = f >= LOS + 12, HX = B ? HB : HA, px = HX - 84, hoch = B ? haus(lin(f, DA - 6, 11)) : 1 - sanft(lin(f, LOS + 1, 9)), y0 = YF - 78 + 330 * (1 - hoch);
    const nr = B ? 2 : f < 90 ? 0 : 1, AN = [41, 119, 208][nr], WEG = [84, LOS - 6, 999][nr], u = haus(lin(f, AN, 8)) * (1 - sanft(lin(f, WEG, 8))), griff = [HX + 86, mische(y0 + 210, FY - 42, u)];
    const p = { wer: "schiebermuetze", x: px, y: y0, g: G, blick: B ? 336 : 340, beine: fussstand(px, y0, G, 340), ...miene(f, [[0, "ruhig"], [LOS + 12, "muehe"], [DA + 8, "ruhig"], [216, "ratlos"]]), lid: MENSCH.lid(f, 9), arme: [{}, { zu: griff, hand: "faust", haelt: true }] };
    p.arme[1] = greif(griff, sanft(lin(f, AN - 9, 7)) * (1 - sanft(lin(f, WEG + 5, 7))), { hand: "faust", haelt: true }, {});
    const zuckt = B ? sanft(lin(f, 229, 9)) : 0; let tafel = "";
    if (u > 0.01) tafel = kelle(...griff, B ? 0 : -3 + feder(f - AN - 6, 5, 0.9, 5), ["200", "301", "404"][nr], nr === 1);
    if (B && f > 219) { // Kelle steht jetzt im Brett, beide Hände frei
      const q = { winkel: [30, 84], hand: "offen" }; p.arme = [{ von: {}, nach: q, t: zuckt, hand: zuckt > 0.4 ? "offen" : "faust" }, zuckt < 1 ? { zu: punkt(griff, [px + 27 * G, y0 - 62 * G], zuckt), hand: zuckt > 0.6 ? "offen" : "faust" } : q];
      p.kopf = { neig: 9 * zuckt, dy: 3.2 * zuckt }; p.brauen = "sorge";
    }
    if (B && f < 206) p.kopf = { neig: 0, dy: 1.6 * Math.abs(Math.sin((f - DA) * 0.42)) * (1 - lin(f, 200, 6)) };
    const c = `p121c${B ? 2 : 1}`, drin = `<clipPath id="${c}"><rect x="${HX - FB / 2}" y="${FY - FH}" width="${FB}" height="${FH}"/></clipPath><g clip-path="url(#${c})">` + (hoch > 0.01 ? tafel + stelle(p).svg : "") + "</g>";
    /* Gäste */
    let gast1 = "", gast2 = "";
    if (f < 104) {
      const a = spiel(f, { wer: "strohhut", x: 20, y: YF, g: G, blick: 90, saat: 2, arme: [{}, {}] }, [[2, "geh", HA - VOR, { dauer: 24 }], [57, "geh", [[TOR + 60, YF], [TOR + TB / 2, YF - 20]], { dauer: 32, lauf: true }]]);
      Object.assign(a, miene(f, [[0, "ruhig"], [27, "ratlos"], [47, "froh"]])); gast1 = stelle(a).svg;
    }
    if (f > 82) {
      const a = spiel(f, { wer: "lang-gewellt", x: -240, y: YF, g: G, blick: 90, saat: 5, arme: [{}, {}] }, [[82, "geh", HA - VOR, { dauer: 26 }], [LOS, "geh", HB - VOR, { dauer: DA - LOS, lauf: true }]]);
      Object.assign(a, miene(f, [[0, "ruhig"], [108, "ratlos"], [126, "staunt"], [LOS - 2, "froh"], [DA + 4, "ratlos"], [213, "staunt"], [236, "sorge"]])); if (f > 236) a.kopf = { neig: -5 * sanft(lin(f, 236, 10)), dy: 2 * sanft(lin(f, 236, 10)) };
      gast2 = stelle(a).svg;
    }
    /* Gast 1 steht im Tor, der Rollladen kommt vor ihm herunter */
    const laden = () => { const h = th * (1 - offen); if (h < 1) return ""; let l = ""; for (let y = ty + h - 30; y > ty; y -= 47) l += `M${TOR},${r1(y)}h${TB}`; return kiste(TOR, ty, TB, h, WEISS, 5) + strich(l, 4) + (h > 60 ? kiste(TOR + TB / 2 - 40, ty + h - 24, 80, 14, INK, 0) : ""); };
    if (f > 86) s += gast1; s += laden() + `<rect x="${TOR}" y="${ty}" width="${TB}" height="${th}" fill="none" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>`;
    s += klappe(HA, B ? 1 - sanft(lin(f, LOS + 8, 8)) : 1, B ? "" : drin) + klappe(HB, sanft(lin(f, DA - 12, 8)), B ? drin : "");
    if (f <= 86) s += gast1; s += gast2;
    s += blase(HA - VOR + 34, YF - 105 * G, auf(f, 28, 52)) + blase(HA - VOR + 34, YF - 105 * G, auf(f, 110, 128)) + blase(HB - VOR + 34, YF - 105 * G, auf(f, DA + 6, 214));
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1213 Meer im Hausfenster -------------------------------------------- */
const p121meer = (() => {
  const G = 3.1, YF = 944, WX = 1000, WY = 490, WB = 520, WH = 400, HER = 60, SITZT = 82, TIEF = [104, 138], ZURUECK = [178, 204], GUSS = 216, LB = WX - WB / 2, LH = WY - WH / 2;
  const glanz = (x, y) => strich(`M${x + 60},${y + 170}L${x + 200},${y + 40}M${x + 110},${y + 180}L${x + 190},${y + 106}`, 5);
  /* Fensterrahmen, linke obere Ecke des Glases bei (0, 0) */
  const rahmen = (x, y) => `<path d="M${r1(x - 26)},${r1(y - 26)}h${WB + 52}v${WH + 52}h${-WB - 52}ZM${r1(x)},${r1(y)}v${WH}h${WB}v${-WH}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}" stroke-linejoin="round"/>` + kiste(x + WB + 6, y + WH / 2 - 30, 12, 60, INK, 3);
  const ziegel = (x, y, n) => { let s = ""; for (let i = 0; i < n; i++) s += kiste(x + (i % 3) * 64 + (i > 2 ? 32 : 0), y + (i > 2 ? 34 : 0), 64, 34, WEISS, 4); return s; };
  /* Ein Dampfer, Wasserlinie bei y = 0, Mitte bei x = 0 */
  const dampfer = (f, w) => {
    let s = kiste(-74, -84, 124, 34, WEISS, 4) + kiste(-34, -112, 62, 28, WEISS, 4) + form("M-12,-112L-8,-160H18L22,-112Z", INK, 4) + form("M-10.4,-131L-9,-147H18.900L20.300,-131Z", GRUEN, 3); for (let i = 0; i < 4; i++) s += ring(-56 + i * 29, -67, 7, WEISS, 3.5);
    s += form("M-150,-52H168L132,18H-128Z", INK, 4) + strich("M-138,-38H152", 4, WEISS) + strich("M66,-52V-78M94,-52V-78M122,-52V-78M150,-52V-78M66,-78H150", 3) + strich("M-142,-52V-90", 4) + form(`M-142,-90Q-160,${r1(-96 + 4 * Math.sin(f * 0.3))} -178,-88V-68Q-160,${r1(-76 + 4 * Math.sin(f * 0.3))} -142,-70Z`, WEISS, 3.5);
    const wink = 22 * Math.sin(f * 0.42), g = 0.66, p = { wer: "bommelmuetze", x: 104, y: -50, g, blick: 20, strich: 3.6 * Q, ...MIENE.froh, arme: [{}, { winkel: [142 + wink * 0.4, 20 + wink], hand: "offen" }] };
    return `<g transform="rotate(${r1(w)})">` + stelle(p).svg + s + "</g>";
  };
  const wolke = (x, y, g) => bei(x, y, `<g transform="scale(${g})">` + form("M-120,40C-170,38 -168,-18 -122,-18C-120,-70 -48,-84 -26,-46C6,-88 82,-66 78,-14C130,-20 134,38 90,40Z", WEISS, 5 / g) + "</g>");
  return film("p121m", 266, function (f, R) {
    const weit = lauf(f, [[0, [960, 580, 1.12]], [140, [960, 580, 1.12]], [150, [1000, 640, 1.5]], [262, [1000, 640, 1.52]]]), nah = [WX, WY + 6, 4.1], z = sanft(lin(f, TIEF[0], TIEF[1] - TIEF[0])) * (1 - sanft(lin(f, ZURUECK[0], ZURUECK[1] - ZURUECK[0]))), [cx, cy, k] = zoomt(z, weit, nah); sicht(k); const Q0 = Q;
    const sx = x => W / 2 + (x - cx) * k, sy = y => H / 2 + (y - cy) * k;
    let s = steg(-400, 2400, 918, 1012, 60, 26);
    s += ziegel(90, 210, 5) + ziegel(1400, 190, 4) + ziegel(420, 760, 5) + ziegel(1450, 760, 2) + ziegel(560, 170, 2);
    /* Nachbarfenster mit Gardine und die Haustür */
    s += kiste(150, 380, 250, 300, WEISS, 5) + ohne(172, 402, 206, 256, INK) + form("M172,402H262Q250,520 172,590Z", WEISS, 4) + form("M378,402H288Q300,520 378,590Z", WEISS, 4) + kiste(130, 680, 290, 20, WEISS, 5);
    s += kiste(1560, 400, 260, 530, WEISS, 5) + kiste(1586, 426, 208, 504, WEISS, 4) + kiste(1614, 456, 152, 150, WEISS, 4) + kiste(1614, 640, 152, 220, WEISS, 4) + kiste(1764, 640, 14, 46, INK, 2);
    /* Öffnung, dahinter erst nichts, dann das Meer */
    const sitzt = f >= SITZT;
    if (!sitzt) s += ohne(LB - 14, LH - 14, WB + 28, WH + 28, INK);
    let wand = kamera(cx, cy, k, s), meer = "";
    if (sitzt) {
      const mx = sx(WX), my = sy(WY), sk = e => 1.12 * (k / 1.12) ** e, ebene = (e, malt) => { const m = sk(e); sicht(m); return `<g transform="translate(${r1(mx)} ${r1(my)}) scale(${Math.round(m * 1000) / 1000})">${malt()}</g>`; };
      const auf = f - SITZT, xs = -430 + 3.05 * (f - SITZT), wog = 5 * Math.sin(f * 0.13);
      meer = `<clipPath id="p121mc"><rect x="${r1(sx(LB))}" y="${r1(sy(LH))}" width="${r1(WB * k)}" height="${r1(WH * k)}"/></clipPath><g clip-path="url(#p121mc)">` + ohne(sx(LB), sy(LH), WB * k, WH * k, WEISS)
        + ebene(0.55, () => wolke(-150 + 0.2 * f, -110, 0.62) + wolke(190 + 0.12 * f, -150, 0.45) + wolke(-420 + 0.2 * f, -170, 0.5))
        + ebene(0.7, () => NATUR.wasser("p121ma", f, { oben: 46, unten: 420, links: -900, rechts: 900, welle: 5, laenge: 120, tempo: 0.6, strich: 4 * Q }))
        + ebene(0.82, () => bei(xs, 84 + wog, dampfer(f, 2.4 * Math.sin(f * 0.1))) + [0, 1, 2, 3].map(i => { const u = ganz(f / 44 + i / 4, 1); return ring(xs + 4 - 120 * u, -84 + wog - 66 * u - 20, 9 + 22 * u, WEISS, 4); }).join(""))
        + ebene(0.95, () => NATUR.wasser("p121mb", f + 40, { oben: 104 - 26 * Math.sin(Math.PI * lin(f, GUSS - 14, 26)), unten: 460, links: -900, rechts: 900, welle: 9, laenge: 170, tempo: 1.1, strich: 4 * Q })) + "</g>";
      Q = Q0;
    }
    /* davor: Fensterbank, Fenster, Leute */
    s = kiste(LB - 60, LH + WH + 26, WB + 120, 24, WEISS, 5);
    const trag = f < SITZT, geh = (x0) => [[0, "geh", x0, { dauer: HER }]], heb = sanft(lin(f, HER, SITZT - HER - 4)), ab = 1160;
    const A = spiel(f, { wer: "lockenmaehne", x: 670 - ab, y: YF, g: G, blick: 90, saat: 2, arme: [{}, {}] }, [...geh(670), [HER + 4, 8, { blick: 128 }], [SITZT + 8, 8, { blick: 118 }], [140, 9, { blick: 90 }], [150, "geh", WX - 60, { dauer: 24 }], [175, 9, { blick: 180 }], [GUSS + 17, 9, { blick: 14 }]]);
    const B = spiel(f, { wer: "eine-locke", x: 1330 - ab, y: YF, g: G, blick: 90, saat: 5, arme: [{}, {}] }, [...geh(1330), [HER + 1, 13, { blick: 232 }], [SITZT + 8, 8, { blick: 240 }], [150, 9, { blick: 270 }], [GUSS + 14, 9, { blick: 300 }]]);
    const lauf1 = 1 - sanft(lin(f, HER, 6)), gx = A.x + 330 - (f < HER ? 0 : 0), fx = mische(gx - WB / 2, LB, heb), wipp = f < HER ? 5 * Math.sin(f * 0.5) : 0, fy = mische(YF - 30 - WH - 26 - 22, LH, heb) + wipp + (f >= SITZT - 4 && f < SITZT ? -6 : 0);
    if (trag) {
      const griffA = [fx - 14, mische(YF - 46 * G, fy + WH + 30, heb) + wipp], griffB = [fx + WB + 14, griffA[1]];
      A.arme = [{ zu: [griffA[0], griffA[1] + 10], hand: "faust", haelt: true }, { zu: [griffA[0], griffA[1] - 14], hand: "faust", haelt: true }]; B.arme = [{ zu: [griffB[0], griffB[1] + 10], hand: "faust", haelt: true }, { zu: [griffB[0], griffB[1] - 14], hand: "faust", haelt: true }];
    } else { const los = 1 - sanft(lin(f, SITZT + 2, 9)); if (los > 0) { A.arme = [10, -14].map(d => greif([LB - 14, LH + WH + 30 + d], los, { hand: "faust" }, {})); B.arme = [10, -14].map(d => greif([LB + WB + 14, LH + WH + 30 + d], los, { hand: "faust" }, {})); } }
    const nass = f >= GUSS + 5; if (nass) A.wer = "lang-mittelscheitel";
    Object.assign(A, miene(f, [[0, "muehe"], [SITZT + 4, "staunt"], [GUSS + 12, "ratlos"]]), { lid: f > GUSS + 26 && f < GUSS + 31 || f > GUSS + 36 && f < GUSS + 41 ? 1 : 0 }); Object.assign(B, miene(f, [[0, "muehe"], [SITZT + 4, "staunt"], [150, "froh"], [GUSS + 2, "staunt"], [GUSS + 22, "froh"]]), { lid: MENSCH.lid(f, 5) });
    if (f >= 184 && f < GUSS + 17) { const u = sanft(lin(f, 184, 8)) * (1 - sanft(lin(f, GUSS + 4, 9))); A.arme = [1, -1].map(d => greif([A.x + d * 52, LH + WH + 34], u, { hand: "faust" }, {})); }
    if (f >= GUSS + 28) { const u = sanft(lin(f, GUSS + 28, 9)); A.arme = [0, 1].map(() => ({ von: {}, nach: { winkel: [38, 22], hand: "offen" }, t: u, hand: u > 0.4 ? "offen" : "faust" })); }
    const fenster = (trag ? glanz(fx, fy) : "") + rahmen(fx, fy);
    s += (trag ? stelle(B).svg.replace(/^/, "") : "");
    s = (trag ? "" : "") + s + fenster + (trag ? "" : stelle(B).svg) + stelle(A).svg;
    if (sitzt) s += schlag(f - SITZT, LB - 26, LH - 26, 30, 4, 3.3, 4.5, 40, 7) + schlag(f - SITZT, LB + WB + 26, LH - 26, 30, 4, 4.9, 6.1, 40, 7) + (f > SITZT + 10 && f < 110 ? glanz(LB + 200 * lin(f, SITZT + 10, 14), LH) : "");
    /* Eine Welle schwappt über die Fensterbank */
    const n = f - GUSS;
    if (n >= 0) {
      const x = WX - 60, oben = n < 6 ? mische(LH + WH, LH + WH - 118, Math.sin(Math.PI / 2 * lin(n, 0, 5))) : mische(LH + WH - 118, YF + 6, lin(n, 6, 9) ** 1.5), unten = mische(LH + WH + 30, YF + 14, lin(n, 1, 9) ** 1.6), b = 138 + 26 * lin(n, 2, 8);
      if (n < 15) { // Schwall: Kamm mit drei Buckeln, unten Zungen von verschiedener Länge
        const h = i => 30 * Math.sin(i * 2.1 + n * 0.5), m = (oben + unten) / 2; let d = `M${r1(x - b)},${r1(oben + 40)}C${r1(x - b - 6)},${r1(oben - 24 + h(1))} ${r1(x - b * 0.42)},${r1(oben - 30 + h(1))} ${r1(x - b * 0.36)},${r1(oben + 12)}C${r1(x - b * 0.3)},${r1(oben - 44 + h(2))} ${r1(x + b * 0.34)},${r1(oben - 40 + h(2))} ${r1(x + b * 0.4)},${r1(oben + 14)}C${r1(x + b * 0.5)},${r1(oben - 20 + h(3))} ${r1(x + b + 8)},${r1(oben - 10 + h(3))} ${r1(x + b)},${r1(oben + 46)}Q${r1(x + b - 22)},${r1(m)} ${r1(x + b + 8)},${r1(unten - 12)}`; const z = 5, e = 2 * (b + 8) / z;
        for (let i = 0; i < z; i++) { const x0 = x + b + 8 - i * e, l = [30, 74, 40, 84, 34][i] * Math.min(1, (YF + 34 - unten) / 80 + 0.25); d += `C${r1(x0 + 2)},${r1(unten + l)} ${r1(x0 - e + 8)},${r1(unten + l)} ${r1(x0 - e)},${r1(unten - 12)}`; }
        s += form(d + `Q${r1(x - b + 24)},${r1(m)} ${r1(x - b)},${r1(oben + 40)}Z`, R, 6);
        for (let i = 0; i < 8; i++) { const q = i % 2 ? 1 : -1, t = n - 1 - i * 0.4; if (t > 0) s += ring(x + q * (b * 0.7 + (7 + 5 * zufall(i + 20)) * t), LH + WH - 60 - (15 + 9 * zufall(i + 30)) * t + 1.7 * t * t, 6 + 6 * zufall(i + 40), WEISS, 4); } }
      const pf = sanft(lin(n, 7, 10)); if (pf > 0.3) { const l = form(`M${r1(x - 230 * pf)},${YF + 24}C${r1(x - 240 * pf)},${YF - 2} ${r1(x - 90 * pf)},${YF + 2} ${x},${YF - 2}C${r1(x + 150 * pf)},${YF - 6} ${r1(x + 250 * pf)},${YF + 8} ${r1(x + 226 * pf)},${YF + 28}C${r1(x + 180 * pf)},${YF + 50} ${r1(x - 200 * pf)},${YF + 54} ${r1(x - 230 * pf)},${YF + 24}Z`, R, 5); s = l + s; }
      for (let i = 0; i < 12; i++) { const a = -2.9 + i * 0.235, v = 13 + 8 * zufall(i + 3), t = n - 9; if (t > 0 && t < 15) s += ring(x + 150 * Math.cos(a) + Math.cos(a) * v * t, YF - 6 + Math.sin(a) * v * t + 0.95 * t * t, 9 * (1 - t / 17) + 3, WEISS, 4); }
      for (let i = 0; i < 6; i++) { const t = ganz(n - 16 - i * 5, 26); if (n > 18 + i * 5 && t < 13) s += ring(x + [-64, 62, -108, 110, -72, 70][i], YF - [40, 44, 26, 28, 36, 40][i] * G + 0.9 * t * t, 6, WEISS, 4); }
    }
    return wand + meer + kamera(cx, cy, k, s);
  });
})();
/* ---- 1214 Hand staubt von hinten ----------------------------------------- */
const p121staub = (() => {
  const { auge, blicke, bahn: rb, mensch, plus, lin: ln, feld, fest, geht, zahl, stift } = RAUM;
  /* Einheiten der Figur (97 hoch). Die Wand steht frei bei z 0 wie im Puppenhaus: vorn (kleines z) das Wohnzimmer, hinten die Werkstatt */
  const X0 = -270, X1 = 72, HO = 206, TUER = 34, RAUS = 40, KOPF = 100, UM = [128, 164], ZIEHT = 168, KLOPF = [178, 184, 190], REIN = 200, SEITE = [204, 232], HX = 2, HY = 120, BX = -46, BZ = -50, STIEL = 38;
  const raeume = R => w => {
    const bretter = []; for (let z = 40; z < 230; z += 38) bretter.push(ln([[0, z], [X1 - X0, z]], 2.5));
    w.quader([X0, X1], [-9, 0], [-236, -6], { fuell: WEISS, rang: 1, deko: { o: bretter } }); w.quader([X0, X1], [-9, 0], [6, 200], { fuell: WEISS, seite: { o: R }, rang: 1 });
    /* Wand: vorn glatt, hinten rohe Ziegel, am Schnitt schwarz */
    const zg = []; for (const [x, y, n] of [[26, 150, 3], [92, 112, 2], [38, 40, 2], [286, 34, 2], [300, 160, 2], [210, 172, 2]]) for (let i = 0; i < n; i++) zg.push(feld(x + i * 21, y, 21, 11, WEISS, 3), feld(x + 10 + i * 21, y + 11, 21, 11, WEISS, 3));
    w.quader([X0, X1], [0, HO], [-6, 6], { fuell: PAPIER, seite: { h: PAPIER, r: INK, o: INK }, deko: { v: [ln([[0, 13], [X1 - X0, 13]], 3), feld(52, 104, 46, 58, WEISS, 4.5), feld(60, 112, 30, 42, R, 3)], h: zg } });
    /* Das Bild: Haus auf dem Hügel, die gemalte Tür ist echt */
    w.quader([-46, 50], [92, 164], [-11, -6], { fuell: INK, w: 4, deko: { v: [feld(6, 6, 84, 60, WEISS, 0), { p: [[6, 12], [22, 18], [40, 21], [60, 21], [78, 16], [90, 10], [90, 6], [6, 6]], zu: true, fuell: R, w: 3 }, feld(28, 19, 40, 24, WEISS, 3.5), { p: [[23, 43], [48, 60], [73, 43]], zu: true, fuell: R, w: 3.5 }, feld(31, 28, 7, 8, R, 2.5), feld(80, 14, 3, 12, INK, 0), { p: [[74, 24], [81.5, 42], [89, 24]], zu: true, fuell: WEISS, w: 3 }, feld(39, 19, 18, 21, INK, 3)] } });
    w.quader([-46, 50], [92, 164], [6, 10], { fuell: WEISS, w: 4, deko: { h: [feld(8, 8, 80, 56, WEISS, 3.5), ln([[8, 36], [37, 36]], 5), ln([[59, 36], [88, 36]], 5), feld(37, 14, 22, 28, INK, 3)] } });
    /* Wohnzimmer: Sessel, Stehlampe */
    w.quader([-236, -166], [0, 34], [-112, -40], { w: 4.5 }); w.quader([-236, -166], [34, 84], [-54, -40], { w: 4.5 }); w.quader([-244, -230], [0, 52], [-114, -40], { w: 4.5, fuell: INK }); w.quader([-172, -158], [0, 52], [-114, -40], { w: 4.5, fuell: INK });
    w.walze(-120, -34, 10, 0, 4, { w: 4 }); w.walze(-120, -34, 1.6, 4, 116, { w: 4, n: 6 }); w.walze(-120, -34, 22, 108, 140, { r2: 13, w: 4.5, fuell: WEISS });
    /* Werkstatt: Tritt mit zwei Stufen, Eimer, Regal mit Töpfen */
    w.quader([-24, 28], [0, 52], [12, 40], { w: 4.5, deko: { h: [feld(10, 8, 32, 12, INK, 0)] } }); w.quader([-24, 28], [0, 26], [40, 62], { w: 4.5 });
    w.walze(62, 44, 11, 0, 24, { r2: 14, w: 4.5, deckel: R });
    w.quader([-230, -130], [0, 96], [7, 34], { w: 4.5, deko: { h: [ln([[0, 32], [100, 32]], 4), ln([[0, 64], [100, 64]], 4), feld(10, 64, 18, 20, INK, 3), feld(36, 64, 14, 14, WEISS, 3), feld(60, 64, 24, 24, WEISS, 3), feld(14, 32, 24, 22, WEISS, 3), feld(56, 32, 16, 24, INK, 3), feld(20, 0, 50, 20, WEISS, 3)] } });
  };
  /* Staubwedel von a (Hand) nach b (Spitze) */
  const wedel = (K, a, b, f) => { const A = K.p(a), B = K.p(b), m = B[2], w = Math.atan2(B[1] - A[1], B[0] - A[0]); let s = `<path d="M${zahl(A[0] - 7 * m * Math.cos(w))},${zahl(A[1] - 7 * m * Math.sin(w))}L${zahl(B[0])},${zahl(B[1])}" ${stift(3.4 * m)}/><path d="M${zahl(A[0] - 7 * m * Math.cos(w))},${zahl(A[1] - 7 * m * Math.sin(w))}L${zahl(B[0])},${zahl(B[1])}" ${stift(Math.max(3.4 * m - 7, 1), WEISS)}/>`; let k = "", l = "";
    for (let i = 0; i < 7; i++) { const t = -0.95 + i * 1.9 / 6, r = (17 - 3 * Math.abs(t)) * m, q = w + t * 0.95 + 0.1 * Math.sin(f * 0.7 + i), x = B[0] - 7 * m * Math.cos(w), y = B[1] - 7 * m * Math.sin(w), e = [x + r * Math.cos(q), y + r * Math.sin(q)]; k += `<path d="M${zahl(x)},${zahl(y)}L${zahl(e[0])},${zahl(e[1])}" ${stift(9.5 * m)}/>`; if (i % 2) l += `M${zahl(mische(x, e[0], 0.45))},${zahl(mische(y, e[1], 0.45))}L${zahl(e[0])},${zahl(e[1])}`; }
    return s + k + `<path d="${l}" fill="none"${stift(1.1 * m, WEISS)}/>`; };
  const laenge = a => Math.hypot(...a);
  return RAUM.film("p121f", 272, function (f, R, D, S) {
    const ort = rb(f, [[0, [-70, 128, -430]], [24, [-60, 124, -400]], [46, [-20, 122, -270]], [78, [-14, 122, -258]], [102, [-34, 112, -240]], [UM[0] - 6, [-30, 112, -240]], [146, [258, 128, -110]], [UM[1], [96, 128, 262]], [SEITE[0], [90, 128, 262]], [SEITE[1], [272, 116, 14]], [272, [266, 114, 13]]]);
    const ziel = rb(f, [[0, [-84, 92, 0]], [24, [-74, 94, 0]], [46, [-14, 116, 0]], [78, [-10, 116, 0]], [102, [-30, 100, -20]], [UM[0] - 6, [-30, 100, -20]], [146, [0, 100, 0]], [UM[1], [4, 96, 10]], [SEITE[0], [4, 98, 10]], [SEITE[1], [0, 86, -10]], [272, [0, 87, -10]]]);
    const K = auge(blicke(ort, ziel)), mehr = [], vornSeite = ort[2] < -6;
    /* Spitze des Wedels vor der Wand */
    const kreisel = 7 * Math.sin(f * 0.62), polier = [BX + 7 + 1.5 * kreisel, 104 - 1.2 * Math.abs(Math.sin(f * 0.62)), BZ + 6 + 3 * Math.cos(f * 0.62)];
    let spitze = rb(f, [[RAUS, [2, 150, -18]], [48, [-20, 156, -26]], [53, [-34, 166, -22]], [60, [36, 168, -22]], [67, [-34, 168, -22]], [74, [36, 168, -22]], [79, [52, 148, -24]], [84, [52, 112, -24]], [89, [52, 140, -24]], [96, [6, 150, -36]], [KOPF + 4, polier]]); if (f > KOPF + 4) spitze = polier;
    const drin = f >= RAUS - 4 && f < ZIEHT + 5 || f >= REIN - 4, hin = f < ZIEHT ? sanft(lin(f, RAUS - 4, 9)) : f < REIN ? 1 - sanft(lin(f, ZIEHT - 4, 8)) : sanft(lin(f, REIN - 4, 9)), loch = [HX, HY, -8];
    if (drin) {
      const d = plus(spitze, loch, -1), l = laenge(d) || 1, weg_ = Math.max(l - STIEL, 9) * hin, h = plus(loch, d, weg_ / l), t = plus(h, d, STIEL * mische(0.3, 1, hin) / l); if (h[2] > -13) { h[2] = -13; }
      mehr.push([[HX, HY, -13 - 0.2 * Math.abs(d[2])], () => { if (ort[2] > -6 && ort[0] < X1) return ""; const xy = Math.hypot(d[0], d[1]) || 1, a = K.p([HX - 7 * hin * d[0] / xy, HY - 7 * hin * d[1] / xy, -7]), b = K.p(h), m = b[2]; let s = wedel(K, h, t, f); const arm = (w, c) => `<path d="M${zahl(a[0])},${zahl(a[1])}L${zahl(b[0])},${zahl(b[1])}" fill="none" stroke="${c}" stroke-width="${r1(w)}"/>`; s = arm(9.4 * m + 5, INK) + arm(9.4 * m - 5, WEISS) + s + `<circle cx="${zahl(b[0])}" cy="${zahl(b[1])}" r="${r1(6.6 * m)}" fill="${WEISS}"${stift(K.w(m))}/><path d="M${zahl(b[0] - 4.6 * m)},${zahl(b[1] - 1.2 * m)}q${r1(4.2 * m)},${r1(-4.4 * m)} ${r1(8.4 * m)},${r1(-0.6 * m)}" fill="none"${stift(K.w(m, 4))}/>`; return s; }]);
    }
    /* Die gemalte Tür geht auf */
    { const u = sanft(lin(f, TUER, 7)), w = u * 2.35, b = 18, x0 = -46 + 39, e = [x0 + b * Math.cos(w), -11.3 - b * Math.sin(w)]; mehr.push([[x0 - 4, 122, -11.6 - 0.2 * u], () => { if (ort[2] > -12) return ""; const p = [[x0, 111, -11.3], [e[0], 111, e[1]], [e[0], 132, e[1]], [x0, 132, -11.3]].map(q => K.p(q)); const kn = K.p([mische(x0, e[0], 0.8), 120, mische(-11.3, e[1], 0.8)]); return `<path d="${RAUM.pfad(p)}Z" fill="${GRUEN}"${stift(K.w(p[0][2], 3.5))}/>` + `<circle cx="${zahl(kn[0])}" cy="${zahl(kn[1])}" r="${r1(1.3 * kn[2])}"/>`; }]); }
    /* Staub */
    const wolke = (t, q, saat) => { if (t < 0 || t > 20) return; for (let i = 0; i < 5; i++) { const a = zufall(saat + i) * PI2, r = 3 + 9 * haus(t / 20), o = [q[0] + Math.cos(a) * r * 1.6, q[1] + Math.sin(a) * r * 0.8 - 0.05 * t * t * 0.5, q[2] - 3 * zufall(i + saat + 9)]; mehr.push([o, () => { const [x, y, m] = K.p(o), g = (4.6 + 2 * zufall(saat + i + 5)) * (1 - t / 21) * m; return `<circle cx="${zahl(x)}" cy="${zahl(y)}" r="${r1(g)}" fill="${WEISS}"${stift(K.w(m, 3.5))}/>`; }]); } };
    if (vornSeite) [[52, -34, 168], [60, 36, 170], [67, -34, 170], [74, 36, 170], [83, 54, 112]].forEach(([t, x, y], i) => wolke(f - t, [x, y, -26], i * 13)); KLOPF.forEach((t, i) => wolke(f - t, [44, 124, 52], i * 17 + 3));
    /* Bewohner */
    { const an = 26, P = { wer: "halbglatze", lid: MENSCH.lid(f, 3) }; let a;
      if (f < an) a = { ...P, ...MIENE.ruhig, ...geht(f, { von: [-144, 0, -74], bis: [BX - 8, 0, BZ - 12], ab: -6, takt: 32 / 6, schritt: 18 }) };
      else { const dr = sanft(lin(f, an, 9)), schreck = haus(lin(f, RAUS, 6)) * (1 - sanft(lin(f, 58, 14))), o = [BX - 8 + 8 * sanft(lin(f, 88, 10)) - 9 * schreck, 0, BZ - 12 + 12 * sanft(lin(f, 88, 10)) - 6 * schreck], wohl = sanft(lin(f, KOPF + 6, 8)) * (f < 160 || f > REIN ? 1 : 0);
        a = { ...P, ort: o, blick: f > 140 ? 176 : mische(110, 150, dr) - 26 * sanft(lin(f, KOPF, 10)), ...miene(f, [[0, "ruhig"], [RAUS, "staunt"], [66, "ruhig"], [KOPF + 6, "froh"]]), lehne: -6 * schreck, kopf: { neig: 0, dx: 0.9 * wohl * Math.sin(f * 0.62), dy: 1.4 * wohl }, arme: [0, 1].map(i => ({ von: {}, nach: { winkel: [48, 74], hand: "offen" }, t: schreck, hand: schreck > 0.4 ? "offen" : "faust" })) }; if (wohl > 0.5) a.lid = 1; }
      mehr.push([[a.ort[0], 14, a.ort[2]], () => mensch(K, a.ort, a)]); }
    /* Wer das Bild pflegt: steht hinter der Wand auf dem Tritt */
    { const o = [-12, 52, 27], raus = sanft(lin(f, ZIEHT, 8)) * (1 - sanft(lin(f, REIN - 8, 8))), kl = KLOPF.reduce((a, t) => a + Math.sin(Math.PI * lin(f, t - 4, 7)), 0), sch = drin && f > KOPF ? kreisel / 7 : 0, vorn3 = [HX + 1.2 * sch, HY + 0.8 * sch, 8], frei = [22, 100 - 7 * kl, 48], zu = [0, 1, 2].map(i => mische(vorn3[i], frei[i], raus));
      const q = { wer: "baskenmuetze", blick: mische(0, -34, sanft(lin(f, ZIEHT + 2, 9)) * (1 - sanft(lin(f, REIN - 9, 8)))) + 10, ...miene(f, [[0, "ruhig"], [ZIEHT + 4, "muehe"], [REIN - 6, "froh"]]), lid: MENSCH.lid(f, 7), kopf: { neig: 0, dx: 0.7 * sch }, arme: [{}, {}] };
      q.arme[1] = { zu, hand: "faust", haelt: true };
      mehr.push([[o[0], 64, o[2]], () => ort[2] < -6 && ort[0] < X1 ? "" : (raus > 0.35 ? "" : "") + mensch(K, o, q)]);
      if (raus > 0.05 && f >= ZIEHT + 3 && f < REIN - 1) { const h = zu, sp = plus(h, [6 + 3 * kl, STIEL * (0.95 - 0.12 * kl), 4 + 5 * kl], mische(0.4, 1, raus)); mehr.push([plus(h, [0, 0, -2]), () => ort[2] < 0 ? "" : wedel(K, h, sp, f)]); }
    }
    return fest(S, "w", raeume(R)).malen(K, mehr);
  });
})();
/* ---- 1215 Brotkorb am Seil ----------------------------------------------- */
const p121korb = (() => {
  const G = 3.1, YF = 930, WAND = 900, TX = 1240, ROLLE = [1300, 506], SEIL = 0.105, FX = 1392, HANG = 176, RAND = 0, AN = [44, 90, 124, 164], GREIF = [51, 94, 128, 213], WEG = [61, 97, 131, 226], WURF = 7, FLUG = 11, NACHT = [[79, 84], [115, 120], [149, 154]], NAH = [174, 190, 200, 212], REGAL = 700, SX = 1590;
  const seilY = x => ROLLE[1] - (ROLLE[0] - x) * SEIL;
  /* Ware mit Boden bei (0, 0) */
  const ware = t => t === 0 ? form("M-88,-6C-108,-44 -74,-92 0,-94C74,-92 108,-44 88,-6Q0,4 -88,-6Z", WEISS, 5) + strich("M-46,-78Q-30,-58 -36,-34M-8,-84Q8,-62 2,-36M32,-80Q46,-60 40,-38", 5)
    : t === 1 ? [[-38, 0], [36, 0], [0, -34]].map(([x, y]) => form(`M${x - 38},${y - 4}C${x - 46},${y - 44} ${x + 46},${y - 44} ${x + 38},${y - 4}Q${x},${y + 4} ${x - 38},${y - 4}Z`, WEISS, 5) + strich(`M${x - 14},${y - 26}Q${x},${y - 18} ${x + 14},${y - 26}`, 4)).join("")
    : t === 2 ? [[-26, -16], [10, 5], [36, 22]].map(([x, w]) => gedreht(x, 0, w, form("M-17,0V-128Q-14,-150 0,-150Q14,-150 17,-128V0Z", WEISS, 5) + strich("M-10,-116L9,-128M-10,-84L9,-96M-10,-52L9,-64", 4))).join("")
    : form("M-7,0L-10,-7L-3,-13L6,-11L10,-4L6,0Z", WEISS, 4.5) + strich("M-3,-13L0,-6L6,0", 3.5);
  const vorn = ({ 3: "" });
  /* Korb: Haken bei (0, 0) am Seil */
  const korb = (x, w, t) => { const y = seilY(x); let s = strich(`M0,0V60M0,60Q-86,66 -84,${HANG}M0,60Q86,66 84,${HANG}`, 5); s += form("M-4,64L26,70L22,104L4,96L-10,104Z", GRUEN, 4); if (t !== null) s += bei(0, HANG + (t === 3 ? 0 : 14), ware(t)); // Zettel am Henkel
    if (t === 3 || t === null) s = s + form(`M-84,${HANG + 4}Q-60,${HANG - 8} -30,${HANG}T30,${HANG}T84,${HANG + 4}V${HANG + 12}H-84Z`, WEISS, 4) + (t === 3 ? bei(-4, HANG - 3, ware(3)) : "");
    s += form(`M-94,${HANG + 2}H94L80,${HANG + 70}H-80Z`, WEISS, 5); let l = ""; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const a = -80 + i * 19 + (r % 2 ? 9 : 0); l += `M${a},${HANG + 20 + r * 17}q8,-9 14,0`; } s += strich(l, 3.5) + kiste(-98, HANG - 2, 196, 13, WEISS, 5);
    return ring(x, y - 9, 13, INK, 0) + gedreht(x, y, w, s); };
  const haus_ = (x, b, h, dach) => kiste(x, 1080 - h, b, h + 400, WEISS, 5) + form(`M${x - 18},${1080 - h}L${x + b / 2},${1080 - h - dach}L${x + b + 18},${1080 - h}Z`, dach % 2 ? INK : WEISS, 5) + kiste(x + b * 0.18, 1080 - h + 34, b * 0.22, 44, INK, 4) + kiste(x + b * 0.6, 1080 - h + 34, b * 0.22, 44, WEISS, 4);
  const HAEUSER = []; for (let i = 0; i < 17; i++) HAEUSER.push([-2100 + i * 178 + 24 * zufall(i), 120 + 40 * zufall(i + 9), 150 + 150 * zufall(i + 5), 60 + 2 * Math.round(20 * zufall(i + 2)) + (i % 3 === 0 ? 1 : 0)]);
  const wolke = (x, y, g) => bei(x, y, `<g transform="scale(${g})">` + form("M-120,40C-170,38 -168,-18 -122,-18C-120,-70 -48,-84 -26,-46C6,-88 82,-66 78,-14C130,-20 134,38 90,40Z", WEISS, 5 / g) + "</g>");
  return film("p121k", 274, function (f, R) {
    const kr = [TX - 4, seilY(TX) + HANG - 3], kx = x => x;
    const kommt = f < AN[0] ? mische(-1080, TX, 1 - (1 - lin(f, -8, AN[0] + 8)) ** 1.7) : 0;
    const steht = [1330, 590, 1.24], [cx, cy, k] = f < NAH[0] ? lauf(f, [[0, [-560, 560, 1.3]], [12, [-240, 560, 1.12]], [34, [900, 580, 1.08]], [AN[0] + 6, steht], [NAH[0], steht]]) : f < NAH[2] ? zoomt(sanft(lin(f, NAH[0], NAH[1] - NAH[0])), steht, [kr[0], kr[1] - 8, 9]) : zoomt(1 - sanft(lin(f, NAH[2], NAH[3] - NAH[2])), f < NAH[3] ? steht : steht, [kr[0], kr[1] - 8, 9]);
    const E = sanft(lin(f, 224, 22)), kam = f >= 224 ? [mische(steht[0], 1640, E), mische(steht[1], 716, E), mische(steht[2], 2.35, E)] : [cx, cy, k]; sicht(kam[2]);
    const nacht = NACHT.some(([a, b]) => f >= a && f < b), tag = NACHT.filter(([, b]) => f >= b).length;
    let s = nacht ? ohne(-3000, -600, 6000, 2600, R) : ""; const par = 0.35 * (kam[0] - 1330);
    s += nacht ? form("M640,150A74,74 0 1 0 712,262A62,62 0 1 1 640,150Z", WEISS, 5) : bei(620 + par, 240, ring(0, 0, 58, WEISS, 5) + strich(Array.from({ length: 10 }, (_, i) => { const a = i * PI2 / 10 + f * 0.01; return `M${r1(78 * Math.cos(a))},${r1(78 * Math.sin(a))}L${r1(104 * Math.cos(a))},${r1(104 * Math.sin(a))}`; }).join(""), 6));
    if (!nacht) s += wolke(-900 + par, 230, 1) + wolke(120 + par, 420, 0.7) + wolke(-1700 + par, 330, 0.8);
    s += HAEUSER.map(h => haus_(...h)).join("");
    /* Zimmer im Schnitt: Boden, Decke, Wand mit Fensteröffnung */
    s += ohne(WAND, 130, 1300, 800, nacht ? R : WEISS) + kiste(WAND - 22, 100, 1340, 34, INK, 0) + kiste(WAND - 22, YF, 1340, 34, INK, 0) + kiste(WAND - 22, 100, 34, 330, INK, 0) + kiste(WAND - 22, 818, 34, 140, INK, 0) + kiste(WAND - 46, 800, 82, 20, WEISS, 5);
    s += form(`M${WAND + 14},430H${WAND + 130}V812H${WAND + 14}`, "none", 0) + kiste(WAND + 14, 418, 150, 12, WEISS, 4) + form(`M${WAND + 24},430Q${WAND + 70},600 ${WAND + 24},770Z`, WEISS, 4);
    /* Regal: Jedes Stück fliegt in hohem Bogen hinauf */
    s += kiste(SX, REGAL, 560, 20, WEISS, 5) + kiste(SX + 40, REGAL + 20, 16, 40, INK, 3) + kiste(SX + 480, REGAL + 20, 16, 40, INK, 3);
    const PLATZ = [420, 280, 172], stueck = t => bei(SX + PLATZ[t], REGAL - 2, `<g transform="scale(${[0.72, 0.72, 0.78][t]})">${ware(t)}</g>`);
    for (let t = 0; t < tag; t++) s += stueck(t);
    const teller = [SX + 62, REGAL - 2]; s += form(`M${teller[0] - 50},${teller[1] - 12}H${teller[0] + 50}Q${teller[0] + 38},${teller[1]} ${teller[0] + 26},${teller[1]}H${teller[0] - 26}Q${teller[0] - 38},${teller[1]} ${teller[0] - 50},${teller[1] - 12}Z`, WEISS, 4);
    /* Tisch */
    s += kiste(1120, 776, 220, 18, WEISS, 5) + kiste(1136, 794, 16, 136, INK, 0) + kiste(1308, 794, 16, 136, INK, 0);
    /* Seil und Rolle */
    s += strich(`M-3200,${r1(seilY(-3200))}L${ROLLE[0]},${ROLLE[1]}`, 5) + kiste(ROLLE[0] - 8, 134, 16, ROLLE[1] - 160, WEISS, 4) + ring(ROLLE[0], ROLLE[1] - 4, 24, WEISS, 5) + ring(ROLLE[0], ROLLE[1] - 4, 6, INK, 0);
    /* Korb des Tages */
    const i = tag, an = AN[i], ab = i < 3 ? NACHT[i][0] - 9 : 999, genommen = f >= GREIF[i] + 5, dn = [44, 16, 16, 26][i];
    let bx = i === 0 && f < an ? kommt : f < an ? mische(560, TX, 1 - (1 - lin(f, an - dn, dn)) ** 1.8) : TX; if (f >= ab - 3 && i < 3) bx = mische(TX, 500, lin(f, ab - 3, 14) ** 1.6);
    const sw = f < an ? (i === 0 ? 9 - 4 * Math.sin(f * 0.3) : 9) * (1 - 0.6 * lin(f, an - 8, 8)) : feder(f - an, i === 3 ? 7 : 12, 0.42, 9) - 9 * lin(f, ab - 3, 5) * (i < 3 ? 1 : 0);
    const korb_ = f >= an - dn ? korb(bx, sw, genommen ? null : i) : "";
    /* Figur */
    const p = i < 3 ? spiel(f, { wer: "zwei-flechtzoepfe", x: FX, y: YF, g: G, blick: i ? 270 : 262, saat: 4, arme: [{}, {}] }, [[WEG[i], 7, { blick: 62 }]]) : spiel(f, { wer: "zwei-flechtzoepfe", x: FX, y: YF, g: G, blick: 270, saat: 4, arme: [{}, {}] }, [[WEG[3], "geh", 1578, { dauer: 17 }], [WEG[3] + 29, 11, { blick: 34, x: 1526 }]]);
    let fliegt = ""; const zuKorb = [[TX + 74, seilY(TX) + HANG - 8], [TX + 60, seilY(TX) + HANG - 30]], g0 = GREIF[i];
    if (i < 3) {
      Object.assign(p, miene(f, [[0, "ruhig"], [an - 10, "froh"]]));
      const u = sanft(lin(f, g0 - 7, 7)), z = sanft(lin(f, g0 + 4, 6)), kp = koerperpunkt(p, 0, 23, 40), ab_ = WEG[i] + WURF, holt = sanft(lin(f, ab_ - 6, 4)) * (1 - lin(f, ab_ - 2, 2)), wirft = lin(f, ab_ - 2, 3), WO = [FX + 96, YF - 70 * G], tr = punkt([mische(TX, kp[0], z) - 10 * holt, mische(seilY(TX) + HANG + 14, kp[1] + 34, z) + 26 * holt], WO, wirft), geworfen = f >= ab_, griffe = [[tr[0] + (i === 2 ? 14 : 58), tr[1] - 18], [tr[0] - (i === 2 ? 14 : 52) * z + 58 * (1 - z), tr[1] - 34]];
      if (u > 0 && !geworfen) p.arme = griffe.map(q => greif(q, u, { hand: "faust", haelt: true }, {})); if (genommen && !geworfen) p.ding = bei(tr[0], tr[1], ware(i));
      if (geworfen) { const r = 1 - sanft(lin(f, ab_ + 4, 9)), v = lin(f, ab_, FLUG), zl = [SX + PLATZ[i], REGAL - 2], g = mische(1, [0.72, 0.72, 0.78][i], v), dreht = 360 * v; p.arme = [[8, 6], [-4, -16]].map(q => greif([WO[0] + q[0], WO[1] + q[1]], r, { hand: "offen" }, {})); if (r <= 0) p.arme = [{}, {}];
        fliegt = gedreht(mische(WO[0], zl[0], v), mische(WO[1], zl[1], v) - 190 * 4 * v * (1 - v) - 40 * g * Math.sin(Math.PI * v), dreht, bei(0, 0, ware(i)), g) + (v >= 1 ? schlag(f - ab_ - FLUG, zl[0], zl[1] - 40, 74, 5, -2.8, -0.3, 26, 6) : ""); }
    } else {
      Object.assign(p, miene(f, [[0, "ruhig"], [an - 12, "froh"], [an + 4, "staunt"], [NAH[2], "ratlos"], [GREIF[3] - 2, "ernst"], [250, "froh"]]));
      const vorb = sanft(lin(f, an - 12, 9)) * (1 - sanft(lin(f, an + 6, 8))), neig = sanft(lin(f, an + 4, 9)) * (1 - sanft(lin(f, GREIF[3] + 6, 8))); if (neig > 0 && f < WEG[3]) { const be = MENSCH.beuge(0.42 * neig, 0.5); p.lehne = be.lehne; p.huefte = be.huefte; p.seh = [0.4, -0.8 * neig]; }
      if (vorb > 0) p.arme = zuKorb.map((q, j) => greif([q[0] + 14, q[1] - 50 + 30 * j], vorb, { hand: "offen" }, {}));
      const u = sanft(lin(f, GREIF[3] - 8, 8)), hebt = sanft(lin(f, GREIF[3] + 3, 9)), leg = sanft(lin(f, WEG[3] + 16, 9)), los = sanft(lin(f, 251, 7));
      if (u > 0 && f > NAH[2]) {
        const trag = koerperpunkt(p, 0, 26, 60), a = [kr[0] + 10, kr[1] - 8], b = [mische(a[0], trag[0], hebt), mische(a[1], trag[1], hebt)], ziel = [teller[0] - 12, teller[1] - 12], h = punkt(b, ziel, leg), nah = f < WEG[3] ? 1 : 0;
        p.arme[nah] = greif(h, u * (1 - los), { hand: "greifen", haelt: true }, {});
        if (f >= GREIF[3] + 2) { const im = f < 250 ? [h[0] + (f < WEG[3] ? -17 : 19), h[1] - 8] : [teller[0] + 7, teller[1] - 12]; p.ding = bei(im[0], im[1] + (f < 250 ? 6 : 0), `<g transform="scale(1.25)">${ware(3)}</g>`); }
      }
    }
    const fig = stelle(p).svg + fliegt;
    s += i < 3 ? (genommen ? korb_ + fig : fig + korb_) : (genommen ? korb_ + fig : fig + korb_);
    if (f < 90 || i === 3) s += schlag(f - an, ROLLE[0], ROLLE[1] - 4, 36, 5, -1.9, 0.6, 30, 6);
    /* Glasglocke über dem Krümel */
    { const u = i === 3 ? haus(lin(f, 252, 10)) : 0, y = teller[1] - 12 - 96 * (1 - u); if (u > 0) s += form(`M${teller[0] - 42},${r1(y)}V${r1(y - 50)}Q${teller[0] - 40},${r1(y - 92)} ${teller[0]},${r1(y - 92)}Q${teller[0] + 40},${r1(y - 92)} ${teller[0] + 42},${r1(y - 50)}V${r1(y)}Z`, "none", 4.5) + ring(teller[0], y - 101, 9, INK, 0) + strich(`M${teller[0] - 28},${r1(y - 46)}Q${teller[0] - 26},${r1(y - 70)} ${teller[0] - 10},${r1(y - 78)}`, 4); }
    return kamera(...kam, s);
  });
})();
/* ---- 1216 Knoten in der Schnur ------------------------------------------- */
const p121knoten = (() => {
  const Y = 770, WX = 1500, HX = 610, D = [0, 340, 640, 930, 1990], LIEST = [44, 76, 106, 134, 206], RUCK = [160, 170, 180], PLOPP = 188, HAUS = [1010, 520], STOCK = [216, 221, 226, 231, 236, 241];
  const weg_ = WX - HX, S_ = [[0, 60], [LIEST[0], weg_], [LIEST[0] + 11, weg_], [LIEST[1], weg_ + D[1]], [LIEST[1] + 11, weg_ + D[1]], [LIEST[2], weg_ + D[2]], [LIEST[2] + 11, weg_ + D[2]], [LIEST[3], weg_ + D[3]], [LIEST[3] + 11, weg_ + D[3]], [158, D[4] - 60], [PLOPP - 2, D[4] - 60], [LIEST[4], weg_ + D[4]], [270, weg_ + D[4]]];
  const lauf1 = f => { let i = 0; while (i < S_.length - 2 && f >= S_[i + 1][0]) i++; const [a, u] = S_[i], [b, v] = S_[i + 1]; return mische(u, v, i ? sanft(lin(f, a, b - a)) : 1 - (1 - lin(f, a, b - a)) ** 1.35); };
  const wl = d => strich(d, 5, WEISS);
  /* Knoten bei (0, 0), Schnur 26 dick */
  const KNOTEN = [
    () => form("M-44,-6C-46,-40 -14,-50 4,-42C38,-52 50,-14 44,8C48,38 18,50 -4,42C-34,52 -48,24 -44,-6Z", INK, 4) + wl("M-26,28C-34,-6 -6,-34 22,-26M-6,34C-10,8 10,-12 34,-8"),
    () => [-38, 38].map(x => bei(x, 0, form("M-40,-4C-42,-44 -10,-52 4,-46C36,-54 46,-16 40,8C44,42 14,54 -4,46C-32,54 -44,24 -40,-4Z", INK, 4) + wl("M-22,30C-28,-6 -2,-34 20,-28M0,34C-2,10 12,-10 30,-10"))).join(""),
    () => strich("M0,0C-30,-120 -150,-110 -118,-34C-100,4 -40,14 0,0C30,-120 150,-110 118,-34C100,4 40,14 0,0", 24) + wl("M-28,-64C-60,-94 -106,-86 -104,-54M28,-64C60,-94 106,-86 104,-54") + ring(0, -2, 32, INK, 4) + wl("M-14,14C-16,-8 0,-20 14,-16"),
    () => form("M-24,-2C-26,-24 -6,-30 4,-26C24,-28 28,-6 24,6C24,26 6,30 -4,26C-20,28 -26,14 -24,-2Z", INK, 4) + wl("M-10,14C-14,-4 0,-16 12,-12"),
    () => strich("M-20,-90C-96,-214 56,-226 40,-96M70,-80C150,-150 196,-60 104,-34M96,60C176,90 120,170 50,104M-30,100C-40,190 -140,170 -84,76M-96,-30C-176,-60 -160,20 -108,24", 22) + form("M-118,-14C-128,-86 -70,-128 -18,-112C44,-140 124,-92 116,-24C140,40 92,116 26,110C-40,138 -122,86 -118,-14Z", INK, 5) + wl("M-92,34C-104,-40 -44,-100 26,-88M-66,66C-84,-10 -20,-70 56,-62M-34,86C-54,30 10,-34 90,-26M10,92C-6,60 40,10 96,16M-96,-10C-50,20 20,70 60,80M-60,-66C-20,-20 60,30 88,46")];
  const fenster = (x, y, b, h, licht) => kiste(x - b / 2, y - h, b, h, licht || WEISS, 4) + strich(`M${x},${y - h}V${y}M${x - b / 2},${y - h / 2}H${x + b / 2}`, 3);
  const pop = (x, y, u, svg) => u <= 0.01 ? "" : `<g transform="translate(${x} ${y}) scale(${Math.round((0.6 + 0.4 * u) * 1000) / 1000} ${Math.round(u * 1000) / 1000})">${svg}</g>`;
  /* Turmgeschosse: Breite, Höhe, Versatz, Inhalt */
  const TURM = [[250, 118, 14, b => fenster(-62, -30, 50, 56) + fenster(60, -30, 50, 56) + kiste(-b / 2 - 46, -16, 60, 12, INK, 3) + strich(`M${-b / 2 - 40},-16v-44M${-b / 2 - 20},-16v-44M${-b / 2 - 46},-60h46`, 4)], [190, 104, -18, () => ring(0, -54, 30, WEISS, 5) + strich("M0,-54V-74M0,-54L13,-46", 5)], [300, 112, 10, () => fenster(-96, -30, 44, 50) + fenster(0, -30, 44, 50) + fenster(96, -30, 44, 50)], [160, 116, 34, () => kiste(-26, -76, 52, 76, INK, 4) + ring(12, -36, 4, WEISS, 0) + kiste(-60, -8, 170, 12, WEISS, 4)], [236, 104, -12, () => fenster(-52, -28, 46, 50) + fenster(52, -28, 46, 50) + strich("M118,-60H176V-30", 6) + kiste(160, -30, 32, 40, INK, 3)], [170, 110, 12, () => fenster(0, -30, 64, 56)]];
  const bauwerk = (f, u) => {
    let s = "", y = 0;
    s += pop(-214, 0, u[2], kiste(-9, -60, 18, 60, INK, 3) + ring(0, -96, 54, WEISS, 5) + strich("M-22,-84Q-12,-76 -2,-84M8,-108Q18,-100 28,-108", 4));
    s += kiste(-130, -164, 260, 164, WEISS, 5) + kiste(-92, -106, 58, 106, INK, 4) + ring(-48, -52, 5, WEISS, 0) + fenster(56, -54, 72, 66); y = -164;
    if (u[1] > 0) { const h = 124 * u[1]; s += kiste(-118, y - h, 236, h, WEISS, 5) + (u[1] > 0.6 ? fenster(-52, y - 34 * u[1], 56, 60 * Math.min(1, u[1]), u[3] > 0.5 ? GRUEN : 0) + fenster(52, y - 34 * u[1], 56, 60 * Math.min(1, u[1])) : ""); y -= h; }
    let dx = 0; TURM.forEach(([b, h, v, inhalt], i) => { const w = haus(lin(f, STOCK[i], 8)); if (w <= 0) return; s += `<g transform="translate(${r1(v)} ${r1(y)}) scale(1 ${Math.round(w * 1000) / 1000})">` + kiste(-b / 2, -h, b, h, WEISS, 5) + inhalt(b) + "</g>"; y -= h * w; dx = v; });
    s += pop(64 + dx, r1(y - 40), u[0], kiste(-20, -92, 40, 100, INK, 4) + kiste(-27, -100, 54, 16, WEISS, 4));
    s += form(`M${-156 + dx},${r1(y)}L${dx},${r1(y - 116)}L${156 + dx},${r1(y)}Z`, WEISS, 5);
    return [s, y, dx];
  };
  return film("p121q", 270, function (f, R, S) {
    if (!S.h) { S.h = [0, 0.16, 0.34, 0.52].map(m => handZeichnen({ haltung: m ? handMischen("greift", "offen", m) : "greift", ansicht: "flaeche", x: 0, y: 0, g: 0.62, dreh: 16, arm: 1500, an: "daumen", vor: ["daumen"], strich: 6.5 })); S.g = handZeichnen({ haltung: "griff", ansicht: "flaeche", x: 0, y: 0, g: 0.66, dreh: -6, arm: 1500, an: "griff", vor: [0, 1, 2, 3, "daumen"], strich: 6.5 }); }
    const [cx, cy, k] = lauf(f, [[0, [1400, 760, 2.7]], [10, [1290, 750, 2.4]], [36, [900, 600, 1.16]], [52, [940, 556, 1.06]], [142, [960, 552, 1.05]], [160, [1190, 640, 1.34]], [PLOPP, [1200, 650, 1.38]], [206, [900, 590, 1.1]], [214, [930, 530, 1.02]], [240, [870, 160, 0.62]], [270, [870, 160, 0.63]]]); sicht(k);
    const ruck = RUCK.reduce((a, t) => a + Math.sin(Math.PI * lin(f, t, 9)), 0), halt = f >= 150 && f < PLOPP, weit = f >= 146 && f < 198, s0 = lauf1(f) + (halt ? 13 * ruck : 0), los = f - PLOPP;
    const u = [lin(f, LIEST[0] + 3, 10), lin(f, LIEST[1] + 3, 10), lin(f, LIEST[2] + 3, 10), lin(f, LIEST[3] + 4, 6)].map(haus);
    let s = "";
    /* Haus auf seiner Platte */
    s += NATUR.platte(HAUS[0] - 330, HAUS[0] + 330, HAUS[1] + 10, { strich: 5 * Q });
    const wackel = LIEST.slice(0, 4).reduce((a, t) => a + feder(f - t - 3, 1.2, 0.8, 6), 0), [bau, dach, dx] = bauwerk(f, u); s += gedreht(HAUS[0], HAUS[1], wackel + feder(f - STOCK[5] - 6, 1.6, 0.6, 9), bau);
    if (u[0] > 0.9) for (let i = 0; i < 4; i++) { const v = ganz(f / 50 + i / 4, 1); if (f - LIEST[0] - 12 > 50 * v) s += ring(HAUS[0] + 64 + dx + 70 * v, HAUS[1] + dach - 150 - 110 * v, 10 + 24 * v, WEISS, 4.5); }
    LIEST.slice(0, 4).forEach((t, i) => { const q = [[74, -330], [150, -290], [-214, -170], [-52, -320]][i]; s += schlag(f - t - 5, HAUS[0] + q[0], HAUS[1] + q[1], 48, 6, 3.5, 5.9, 36, 6); });
    /* Schnur mit Knoten */
    const zug = halt ? 5 * ruck : 0, schlaff = los >= 0 && los < 18 ? 30 * Math.sin(los * 0.9) * Math.exp(-los / 7) : 0;
    let c = `<path d="M-700,${r1(Y + schlaff)}Q${r1(300)},${r1(Y - schlaff)} ${HX},${Y}T${WX + 10},${Y}" fill="none" stroke="${INK}" stroke-width="26"/>`, z = ""; for (let i = -20; i < 48; i++) { const x = WX - ganz(s0, 46) - i * 46; if (x > WX - 8 || x < -700) continue; z += `M${r1(x - 9)},${Y + 8}L${r1(x + 9)},${Y - 8}`; } c += strich(z, 4.5, WEISS);
    /* Wand rechts, im Loch steckt der letzte Knoten fest */
    let wand = kiste(WX, -1300, 1500, 3200, WEISS, 6), l = ""; for (let r = -40; r < 60; r++) { const y = 740 + r * 60 - 30; if (y < -1300 || y > 1800) continue; l += `M${WX},${y}h1500`; for (let i = 0; i < 11; i++) l += `M${WX + 130 * i + (r % 2 ? 65 : 0)},${y}v60`; } wand += strich(l, 4);
    const beule = halt ? 16 * ruck + 10 * lin(f, 158, 20) : 0, offen = los >= 0;
    wand += offen ? form(`M${WX - 3},640L${WX + 60},628L${WX + 120},690L${WX + 96},750L${WX + 134},812L${WX + 70},900L${WX - 3},908Z`, INK, 6) : !halt ? form(`M${WX},726Q${WX + 34},770 ${WX},814Z`, INK, 5) : form(`M${WX},620Q${r1(WX - 1.9 * beule)},770 ${WX},920L${WX + 130},890V650Z`, WEISS, 6) + strich([680, 740, 800, 860].map(y => `M${r1(WX - 1.9 * beule * (1 - ((y - 770) / 150) ** 2) * 0.5)},${y}H${WX + 130}`).join(""), 4) + form(`M${r1(WX - beule)},726Q${r1(WX + 34 - beule)},770 ${r1(WX - beule)},814Z`, INK, 5);
    if (halt && f > RUCK[0] + 4) wand += strich(`M${WX + 130},700l${r1(26 + beule)},-26l14,-40M${WX + 130},840l${r1(30 + beule)},22l8,40` + (f > RUCK[1] + 4 ? `M${WX + 40},650l-8,-44l30,-34M${WX + 50},894l4,46l-22,36` : ""), 6);
    /* Knoten zwischen Fingern und Daumen */
    const kn = D.map((d, i) => { const x = WX - s0 + d; if (x > WX + (i === 4 ? 40 : 30) || x < -500) return ""; if (i === 4 && !offen) return ""; return bei(x, Y + (i === 4 ? schlaff : 0), i === 4 ? gedreht(0, 0, -(WX - x) * 0.12, KNOTEN[4]()) : KNOTEN[i]()); }).join("");
    s += c + wand + kn;
    /* Brocken */
    if (los >= 0 && los < 26) for (let i = 0; i < 6; i++) { const a = 2.5 + i * 0.24, v = 24 + 12 * zufall(i + 2); s += gedreht(WX - 10 + Math.cos(a) * v * los, Y - 60 + i * 24 - Math.abs(Math.sin(a)) * v * 0.5 * los + 1.5 * los * los, (i % 2 ? 1 : -1) * 13 * los, kiste(-34, -18, 68, 36, WEISS, 5)); }
    if (los >= 0) s += schlag(los, WX - 10, Y, 130, 9, 1.9, 4.4, 70, 8);
    /* die Hand liest: gibt nach, wenn ein Knoten durchläuft */
    const nah = Math.max(...D.slice(0, 4).map((d, i) => klemme(1 - Math.abs(WX - s0 + d - HX) / [90, 120, 110, 60][i]) * [0.8, 1, 0.7, 0.4][i])), stufe = Math.min(3, Math.round(nah * 3)), tast = LIEST.slice(0, 4).reduce((a, t) => a + Math.sin(PI2 * lin(f, t, 11)) * (f >= t && f < t + 11 ? 1 : 0), 0);
    let H; const auf5 = f >= 198;
    if (weit) { const q = S.g; H = [HX - 40 * sanft(lin(f, 150, 8)) - 34 * ruck - (los >= 0 ? 70 * Math.sin(Math.PI * lin(los, 0, 10)) : 0), Y, q]; } else H = [HX + 13 * tast + (auf5 ? -30 + 16 * Math.sin((f - 206) * 0.5) * Math.exp(-(f - 206) / 16) : 0), Y + (auf5 ? 74 : 26 * nah), S.h[auf5 ? 3 : stufe]];
    if (H) s = s.replace(c, "@@") && s; // Hand hinter, Schnur dazwischen, Daumen davor
    const hinten = bei(H[0], H[1], H[2].ganz), vorn = bei(H[0], H[1], H[2].vorn); s = s.replace("@@", c); const i0 = s.indexOf(c); s = s.slice(0, i0) + hinten + s.slice(i0) + vorn;
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1217 Leiter, Regal, Zaun -------------------------------------------- */
const p121leiter = (() => {
  const G = 3.2, YF = 900, L = 460, D0 = 110, R0 = 500, PER = 2 * L + 2 * D0, BX = R0 + 230, CX = R0 + L + D0 + 128, AX2 = R0 + PER + 128, FALL = [30, 44], ROLL = [106, 124], HOCH = [158, 172], REIN = 54, RAUS = 94, ZAUN = [116, 128], SPR = i => 44 + 62 * i;
  const PFLUECK = [6, 236];
  /* Das Holz: zwei Holme, sieben Sprossen; oben und unten stehen sie als Latten über */
  const holz = (D, vorn, hinten, spitz) => { // vorn: Überstand zur Seite x < 0, hinten: x > 0
    let s = [-1, 1].map(q => kiste(q * D / 2 - 9, -L / 2, 18, L, WEISS, 5)).join("");
    for (let i = 0; i < 7; i++) { const y = L / 2 - SPR(i), a = -D / 2 - 9 - vorn, b = D / 2 + 9 + hinten, h = 10 + 9 * spitz; s += form(`M${r1(a)},${r1(y - h)}H${r1(b)}L${r1(b + 24 * spitz)},${r1(y)}L${r1(b)},${r1(y + h)}H${r1(a)}Z`, i === 3 ? GRUEN : WEISS, 5); }
    return s;
  };
  const BUECHER = [[[17, 122, 0], [27, 104, 1]], [[25, 134, 1], [20, 112, 0]], [[14, 98, 0], [15, 126, 1], [15, 110, 0]], [[30, 118, 0], [15, 134, 1]], [[21, 108, 1], [24, 128, 0]], [[15, 130, 0], [16, 102, 1], [14, 118, 0]]];
  const buendel = i => { let x = -23, s = ""; for (const [b, h, z] of BUECHER[i]) { s += kiste(x, -h, b, h, z ? INK : WEISS, 4) + strich(`M${x + b / 2 - 4},${-h + 18}h8`, 4, z ? WEISS : INK); x += b; } return s; };
  const apfel = (x, y) => form(`M${x},${y - 14}C${x + 26},${y - 26} ${x + 28},${y + 20} ${x},${y + 20}C${x - 28},${y + 20} ${x - 26},${y - 26} ${x},${y - 14}Z`, WEISS, 4.5) + strich(`M${x},${y - 14}q1,-10 8,-14`, 4);
  const baum = (x, R, weg_) => form(`M${x - 26},${YF - 4}Q${x - 14},760 ${x - 20},560H${x + 20}Q${x + 14},760 ${x + 30},${YF - 4}Z`, INK, 4) + form(`M${x - 150},560C${x - 250},540 ${x - 250},400 ${x - 160},370C${x - 170},250 ${x - 40},210 ${x + 10},270C${x + 90},210 ${x + 190},290 ${x + 160},370C${x + 240},420 ${x + 210},550 ${x + 120},552C${x + 60},600 ${x - 80},600 ${x - 150},560Z`, R, 5) + apfel(x - 120, 470) + apfel(x - 40, 350) + apfel(x + 30, 500) + apfel(x + 66, 370) + (weg_ ? "" : apfel(x + 128, 466));
  /* auf der Leiter: n Schritte getan, Fuß j%2 tritt auf Sprosse j */
  const kletter = (x, n) => { const h = s => s < 1 ? 0 : SPR(Math.round(s) - 1) + 10, fuss = i => { let a = 0, b = 0, u = 0; for (let j = 0; j < 5; j++) if (j % 2 === i && n > j) { a = b; b = j + 1; u = sanft(klemme(n - j)); } return [mische(h(a), h(b), u) + (u < 1 && u > 0 ? 12 * Math.sin(Math.PI * u) : 0), b]; }; const [a] = fuss(0), [b] = fuss(1); return { y: YF - (a + b) / 2, beine: [{ fuss: [x + 8.5 * G, YF - a] }, { fuss: [x - 8.5 * G, YF - b] }] }; };
  return film("p121l", 270, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [420, 590, 1.55]], [26, [450, 600, 1.52]], [48, [640, 640, 1.5]], [100, [640, 640, 1.48]], [128, [1080, 650, 1.42]], [152, [1100, 650, 1.42]], [178, [1470, 600, 1.45]], [214, [1452, 570, 1.5]], [270, [1448, 566, 1.5]]]); sicht(k);
    let s = steg(-500, 2900, 872, 968, 60, 26) + baum(240, R, f >= PFLUECK[0] + 5) + baum(240 + PER, R, f >= PFLUECK[1] + 5);
    /* Lage des Holzes: kippt immer nach rechts über seine Ecke */
    let P, Wi, ecke, D = D0, a = 0, b = 0, sp = 0, hebe = 0;
    const breit = haus(lin(f, REIN - 8, 9)) * (1 - sanft(lin(f, RAUS + 4, 8))); D = D0 + 62 * breit;
    const z = haus(lin(f, ZAUN[0], 10)) * (1 - sanft(lin(f, HOCH[0] - 6, 7)));
    if (f < ROLL[0]) { P = [R0, YF]; ecke = [1, 1]; Wi = 90 * lin(f, FALL[0], FALL[1] - FALL[0]) ** 2 - (f >= FALL[1] ? Math.abs(feder(f - FALL[1], 7, 0.55, 5)) : 0); }
    else if (f < HOCH[0]) { const w = 90 + 180 * (lin(f, ROLL[0], ROLL[1] - ROLL[0]) ** 1.25); if (w < 180) { P = [R0 + L, YF]; ecke = [1, -1]; } else { P = [R0 + L + D0, YF]; ecke = [-1, -1]; } Wi = w; if (f >= ROLL[1]) Wi -= Math.abs(feder(f - ROLL[1], 4, 0.6, 4)); }
    else { P = [R0 + 2 * L + D0, YF]; ecke = [-1, 1]; Wi = 270 + 90 * sanft(lin(f, HOCH[0], HOCH[1] - HOCH[0])) + feder(f - HOCH[1], 3, 0.7, 6); }
    hebe = 30 * z * (f >= ROLL[0] ? 1 : 0); const ding = `<g transform="translate(${r1(P[0])} ${r1(P[1] - hebe - 8)}) rotate(${r1(Wi)}) translate(${r1(-ecke[0] * D / 2)} ${r1(-ecke[1] * L / 2)})">${holz(D, 30 * z, 66 * z, z)}</g>`;
    const nick = (q, t, n = 18) => { const u = Math.sin(Math.PI * lin(f, t, n)); if (u > 0) { const be = MENSCH.beuge(0.95 * u, 0.3); q.lehne = be.lehne; q.huefte = be.huefte; q.lid = u > 0.5 ? 1 : 0; } }, wink = (q, i, t, n = 26) => { const u = sanft(lin(f, t, 7)) * (1 - sanft(lin(f, t + n, 7))); if (u > 0) q.arme[i] = { von: {}, nach: { winkel: [108 + 7 * Math.sin(f * 0.6), 34 + 18 * Math.sin(f * 0.6)], hand: "offen" }, t: u, hand: u > 0.4 ? "offen" : "faust" }; };
    /* A pflückt, springt ab, gibt der Leiter einen Schubs */
    const LX = R0 - D0 / 2; let A = null;
    if (f < 104) {
      const S1 = 16, S2 = 27, x1 = LX - 122;
      if (f < S1) { const kl = kletter(LX, 4); A = { wer: "schirmmuetze", x: LX, g: G, blick: 180, ...kl, arme: [{ zu: [LX + 40, YF - SPR(6)], hand: "faust", haelt: true }, {}], lid: 0 }; const t = [368, 470], h = f < PFLUECK[0] ? punkt([LX - 60, 560], t, sanft(lin(f, -4, 9))) : punkt(t, [LX - 74, 590], sanft(lin(f, PFLUECK[0] + 4, 7))); A.arme[1] = { zu: h, hand: "faust", haelt: true }; if (f >= PFLUECK[0] + 5) A.ding = apfel(h[0], h[1] - 20); }
      else if (f < S2) { const u = lin(f, S1, S2 - S1), y0 = kletter(LX, 4).y, x = mische(LX, x1, u), y = mische(y0, YF, u) - 150 * u * (1 - u) * 1.6; A = { wer: "schirmmuetze", x, y, g: G, blick: mische(180, 90, sanft(u)), ...MIENE.froh, arme: [{ winkel: [70, 20], hand: "offen" }, { winkel: [60, 20], hand: "faust" }], beine: [-1, 1].map(q => ({ fuss: [x + 6 * G * q + 10, y - (10 + 26 * Math.sin(Math.PI * u)) * (1 - u) - (q < 0 ? 0 : 6 * (1 - u))] })) }; }
      else { A = spiel(f, { wer: "schirmmuetze", x: x1, y: YF, g: G, blick: 90, saat: 3, arme: [{}, {}] }, [[S2, 1, {}]]); const land = Math.sin(Math.PI * lin(f, S2, 7)); A.huefte = [0, 14 * land]; Object.assign(A, miene(f, [[0, "froh"], [44, "staunt"], [60, "froh"]]), { lid: MENSCH.lid(f, 3) }); const u = sanft(lin(f, 28, 4)) * (1 - sanft(lin(f, 35, 8))); if (u > 0) A.arme = [0, 1].map(i => greif([LX - 58 + 16 * lin(f, 30, 6), YF - 58 * G - 10 * i], u, { hand: "faust" }, {})); wink(A, 0, 76, 22); }
    }
    /* B bringt Bücher, C will einen Zaun, A braucht wieder die Leiter */
    const B = spiel(f, { wer: "runde-brille", x: BX, y: YF - 14, g: G, blick: 330, saat: 5, arme: [{}, {}] }, [[70, 7, { blick: 292 }], [92, 8, { blick: 20 }], [128, 9, { blick: 66 }]]);
    Object.assign(B, miene(f, [[0, "ruhig"], [32, "staunt"], [52, "froh"], [RAUS, "ruhig"], [108, "staunt"], [128, "froh"]]), { lid: MENSCH.lid(f, 5) });
    const C = spiel(f, { wer: "dutt", x: CX, y: YF - 14, g: G, blick: 320, saat: 8, arme: [{}, {}] }, [[134, 8, { blick: 292 }], [156, 9, { blick: 60 }]]);
    Object.assign(C, miene(f, [[0, "ruhig"], [104, "staunt"], [128, "froh"], [158, "staunt"], [174, "froh"]]), { lid: MENSCH.lid(f, 8) });
    /* Bücher: Stapel auf B's Armen, hüpfen in die Fächer und wieder heraus */
    let stapel = "", fach = ""; const last = Math.max(1 - lin(f, REIN, 16), lin(f, RAUS, 12)), traeg = f < 72 || f > 90;
    { const sx = koerperpunkt(B, 0, 17, 0)[0], sy = YF - 14 - 40 * G; for (let i = 0; i < 6; i++) { const t1 = REIN + (5 - i) * 2.6, t2 = RAUS + i * 1.6, u = f < 80 ? lin(f, t1, 8) : 1 - lin(f, t2, 8), auf = [sx, sy - 12 - i * 23], rein = [R0 + 75 + 62 * i, YF - 18 - 8], w = mische(-90, 0, sanft(u)), m = mische(0.5, 1, sanft(u)), q = [mische(auf[0] + 30, rein[0], u), mische(auf[1], rein[1], u) - 190 * u * (1 - u)]; const g = `<g transform="translate(${r1(q[0])} ${r1(q[1])}) rotate(${r1(w)}) scale(${r1(m * 100) / 100})">${buendel(i)}</g>`; if (u <= 0) stapel += g; else fach += g; }
      const voll = f < REIN + 14 ? 1 - sanft(lin(f, REIN + 10, 8)) : f > RAUS - 6 ? sanft(lin(f, RAUS - 6, 7)) : 0; if (voll > 0) B.arme = [-1, 1].map(q => greif([sx + q * 30, sy + 2], voll, { hand: "faust", haelt: true }, {})); B.ding = stapel; }
    nick(B, 77); wink(B, 0, 138, 14); if (B.arme[0].nach && f > 130 && f < 160) B.arme[1] = B.arme[1];
    nick(C, 142, 16);
    /* C stützt sich auf den Zaun */
    { const u = sanft(lin(f, 128, 7)) * (1 - sanft(lin(f, 138, 5))); if (u > 0) C.arme = [-1, 1].map(q => greif([C.x + q * 17 * G, YF - 208], u, { hand: "faust" }, {})); wink(C, 0, 186, 16); }
    let A2 = null;
    if (f > 118) {
      const x2 = R0 + PER - D0 / 2, ST = 196, SN = 8;
      if (f < ST - 6) { A2 = spiel(f, { wer: "schirmmuetze", x: AX2 + 560, y: YF, g: G, blick: 270, saat: 3, arme: [{}, {}] }, [[118, "geh", AX2, { dauer: 36 }], [ST - 16, "geh", x2 + 44, { dauer: 10 }]]); Object.assign(A2, miene(f, [[0, "ruhig"], [158, "staunt"], [172, "froh"]])); if (f < ST - 16) nick(A2, 176, 5 + 9); }
      else { const n = 4 * lin(f, ST, 4 * SN), kl = kletter(x2, n), an = sanft(lin(f, ST - 6, 6)); A2 = { wer: "schirmmuetze", x: x2, g: G, blick: mische(270, 180, an), ...kl, lid: 0 }; if (an < 1) { A2.x = mische(x2 + 44, x2, an); delete A2.beine; A2.beine = fussstand(A2.x, YF, G, A2.blick); }
        const spr = q => { const z = klemme(Math.floor(n + q * 0.999) / 1, 0, 4), u = sanft(klemme((n - Math.floor(n)) * 1.4)), r = Math.min(3 + z, 6); return r; }, hy = Math.max(YF - SPR(6), A2.y - 70 * G);
        A2.arme = [{ zu: [A2.x + 40, hy], hand: "faust", haelt: true }, { zu: [A2.x - 40, hy + 14], hand: "faust", haelt: true }]; if (an < 1) A2.arme = A2.arme.map(q => greif(q.zu, an, { hand: "faust" }, {}));
        const t = [368 + PER, 470], r0 = [x2 - 40, hy + 14]; if (f > PFLUECK[1] - 9) { const h = f < PFLUECK[1] + 4 ? punkt(r0, t, sanft(lin(f, PFLUECK[1] - 9, 9))) : punkt(t, [x2 - 96, 520], sanft(lin(f, PFLUECK[1] + 5, 9))); A2.arme[1] = { zu: h, hand: "faust", haelt: true }; if (f >= PFLUECK[1] + 5) A2.ding = apfel(h[0], h[1] - 20); }
        A2.blick = f > PFLUECK[1] + 8 ? mische(180, 214, sanft(lin(f, PFLUECK[1] + 8, 9))) : A2.blick; Object.assign(A2, MIENE.froh); }
    }
    s += (f < 175 ? stelle(B).svg : "") + (f > 96 ? stelle(C).svg : "") + fach + ding + (A ? stelle(A).svg : "") + (A2 ? stelle(A2).svg : "");
    s += schlag(f - FALL[1], R0 + L + 14, YF - 40, 30, 5, -1.2, 0.5, 36, 6) + schlag(f - ROLL[1], R0 + 2 * L + D0 + 20, YF - 50, 30, 5, -1.2, 0.5, 36, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1218 Zwei Marktstände ----------------------------------------------- */
const p121markt = (() => {
  const G = 3.2, YF = 930, SA = 300, SB = 1390, BR = 520, TH = 770, RR = 26, VX = 176, WX = 1290, CX = 1650, ZUG = 36, FALL = 45, ROLLT = [64, 98], SCHALE = 1560, DREH = 1482, LEGT = [134, 146], FRAGE = [108, 124], ANTW = [118, 150], TUETE = 158, GIBT = 184, GEHT = 200;
  const ruebe = (x, y, w, s = 1, z = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${s})">` + form("M-4,-22C-16,-44 -30,-46 -34,-40C-26,-38 -18,-32 -10,-20M0,-22C-4,-44 4,-56 12,-54C8,-44 8,-34 6,-20M6,-20C14,-36 30,-40 36,-32C26,-32 18,-26 12,-18", INK, 3.5) + form("M-26,-4C-28,-24 28,-24 26,-4C26,14 10,22 3,24L0,34L-3,24C-10,22 -26,14 -26,-4Z", WEISS, 4.5) + strich("M-14,4q6,5 12,5M4,12q6,0 10,-4", 3) + "</g>";
  /* Haufen auf dem Tresen: Reihen von unten nach oben; HAUFEN[i] = [x, y, Drehung] */
  const HAUFEN = [], reihen = [10, 9, 8, 7, 6, 5, 3]; let nr = 0; reihen.forEach((n, r) => { for (let i = 0; i < n; i++, nr++) HAUFEN.push([SA + BR / 2 + (i - (n - 1) / 2) * 49 + 9 * (zufall(nr) - 0.5), TH - 24 - r * 40, 340 * zufall(nr + 50)]); });
  const N = HAUFEN.length, BLEIBT = 13, ZIEL = []; { const z = [9, 8, 7, 6, 4, 1]; let q = 0; z.forEach((n, r) => { for (let i = 0; i < n; i++, q++) ZIEL.push([VX + 16 + (i - (n - 1) / 2) * 49 + 9 * (zufall(q + 90) - 0.5), YF + 14 - 24 - r * 41, 340 * zufall(q + 70)]); }); }
  const stand = (x, tuch) => { let s = kiste(x + 6, 380, 16, 400, WEISS, 5) + kiste(x + BR - 22, 380, 16, 400, WEISS, 5); return [s, () => { let t = kiste(x - 6, TH, BR + 12, 22, WEISS, 5) + kiste(x + 8, TH + 22, BR - 16, YF - TH - 26, WEISS, 5); let l = ""; for (let i = 1; i < 6; i++) l += `M${x + 8 + i * (BR - 16) / 6},${TH + 22}V${YF - 4}`; return t + strich(l, 3.5); }, () => { let d = ""; const n = 8, b = (BR + 80) / n; for (let i = 0; i < n; i++) { const a = x - 40 + i * b, o = x - 6 + i * (BR + 12) / n, o2 = x - 6 + (i + 1) * (BR + 12) / n; d += form(`M${r1(o)},290H${r1(o2)}L${r1(a + b)},376Q${r1(a + b)},404 ${r1(a + b / 2)},404Q${r1(a)},404 ${r1(a)},376Z`, i % 2 ? INK : WEISS, 5); } return d; }]; };
  const blase = (x, y, u, inhalt, sp = 1) => { if (u <= 0.02) return ""; return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${Math.round(u * 1000) / 1000})">` + `<g transform="scale(${sp} 1)">` + form("M0,0L22,-52C-22,-66 -26,-160 62,-164C160,-166 166,-54 76,-46Q46,-44 38,-46Z", WEISS, 5) + "</g>" + bei(66 * sp, -105, inhalt) + "</g>"; };
  const frage = strich("M-22,-17C-20,-41 24,-41 24,-17C24,1 2,1 2,21M2,37v1", 10), haken = form("M-36,2L-24,-10L-8,7L26,-28L38,-16L-8,31Z", GRUEN, 4);
  const auf = (f, ab, n = 20) => haus(lin(f, ab, 8)) * (1 - sanft(lin(f, ab + n, 6)));
  const tuete = (x, y, voll, w = 0) => gedreht(x, y, w, (voll > 0 ? ruebe(-16, -92, -14, 0.8) + (voll > 1 ? ruebe(17, -92, 18, 0.8) : "") : "") + form("M-40,0L-44,-88L-33,-80L-22,-90L-11,-80L0,-90L11,-80L22,-90L33,-80L44,-88L40,0Z", WEISS, 5) + strich("M-26,-52H26M-26,-38H14", 4));
  return film("p121z", 272, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [820, 610, 1.02]], [16, [640, 610, 1.1]], [36, [440, 630, 1.38]], [62, [430, 640, 1.38]], [ROLLT[1], [1390, 650, 1.4]], [112, [1480, 620, 1.6]], [190, [1470, 620, 1.6]], [234, [942, 600, 0.93]], [272, [942, 598, 0.93]]]); sicht(k);
    let s = steg(-500, 2500, 890, 1006, 60, 26);
    const a = stand(SA), b = stand(SB);
    /* Linker Stand: nur ein Haufen */
    s += a[0] + a[1]();
    const wack = f > ZUG && f < FALL + 10 ? 5 * Math.sin((f - ZUG) * 1.1) * lin(f, ZUG, 6) : 0; let vorn = "", hinten = "";
    /* Kundin am Haufen */
    const V = spiel(f, { wer: "zwei-knoten", x: -300, y: YF, g: G, blick: 90, saat: 3, arme: [{}, {}] }, [[-10, "geh", VX + 24, { dauer: 38 }], [120, 10, { blick: 62 }]]);
    Object.assign(V, miene(f, [[0, "ruhig"], [30, "froh"], [FALL, "staunt"], [80, "schwindel"], [96, "ratlos"], [212, "staunt"], [240, "sorge"]])); if (f < 78 || f > 100) V.lid = MENSCH.lid(f, 3);
    const duck = sanft(lin(f, FALL + 6, 9)) * (1 - haus(lin(f, 80, 10))); V.huefte = [0, 24 * duck]; if (f > 100) V.kopf = { neig: 5 * Math.sin(f * 0.09) };
    { const u = sanft(lin(f, 28, 7)) * (1 - sanft(lin(f, FALL + 8, 8))), h0 = [SA + 22, TH - 20], zieh = sanft(lin(f, ZUG, 7)), h = [h0[0] - 62 * zieh, h0[1] - 14 * zieh]; if (u > 0) { V.arme = [greif(h, u, { hand: "faust", haelt: true }, {}), greif([h[0] - 6, h[1] + 12], u, { hand: "faust", haelt: true }, {})]; if (f >= ZUG) V.ding = ruebe(h[0] + 14, h[1], 70); } }
    const kundin = stelle(V).svg;
    for (let i = 0; i < N; i++) {
      const [x0, y0, w0] = HAUFEN[i]; if (i === 0 && f >= ZUG) continue; const j = i - BLEIBT; // unten bleibt eine Lage liegen
      if (j < 0) { hinten += ruebe(x0 + 0.4 * wack, y0, w0); continue; }
      const m = N - 1 - i, t0 = FALL + 0.42 * m, u = lin(f, t0, 15), q = ZIEL[m]; if (!q || u <= 0) { hinten += ruebe(x0 + wack * (1 + (TH - y0) / 160), y0, w0); continue; }
      const p = [mische(x0, q[0], u), mische(y0, q[1], u * u) - 90 * u * (1 - u) - 14 * Math.abs(Math.sin(Math.PI * lin(f, t0 + 15, 7)))]; const g = ruebe(p[0], p[1], mische(w0, q[2] - 360, u)); vorn += g;
    }
    s += hinten + kundin + vorn; if (f > 84) s += ruebe(VX + 22 + (V.kopf ? V.kopf.neig * 0.9 : 0), YF - 97 * G - 22 + 24 * duck, 4 * Math.sin(f * 0.09), 0.9);
    s += a[2]();
    /* Rechter Stand: dieselbe Ware, dazu Waage, Tüte und jemand, der antwortet */
    s += b[0]; const rechts = f > 40;
    const C = { ...spiel(f, { wer: "schiebermuetze", x: CX, y: YF - 20, g: G, blick: 320, saat: 6, arme: [{}, {}] }, [[LEGT[0] - 14, 7, { blick: 40 }], [LEGT[1] + 4, 8, { blick: 300 }], [214, 9, { blick: 316 }]]) };
    Object.assign(C, miene(f, [[0, "ruhig"], [ROLLT[1], "staunt"], [ANTW[0] - 4, "froh"], [LEGT[0] - 8, "ruhig"], [ANTW[1], "froh"]]), { lid: MENSCH.lid(f, 6) });
    const drauf = [ROLLT[1] + 10, ...LEGT].filter(t => f >= t).length, tz = [ROLLT[1] + 10, ...LEGT].filter(t => f >= t).pop() ?? -99, leer = f >= TUETE + 14;
    const last = f >= TUETE + 2 ? Math.max(0, 3 - Math.floor((f - TUETE - 2) / 4)) : drauf, neig = [-15, -8, -4, 0][last] + feder(f - tz, 7, 0.55, 8) + (f > TUETE + 2 ? 0 : 0), rad = neig * Math.PI / 180, dy = 78 * Math.sin(rad);
    const pan = [SCHALE, 716 + dy];
    /* Kisten auf dem Tresen, sauber sortiert */
    const kisten = [0, 1].map(i => { const x = SB + BR - 178 + i * 86 - 6; return ruebe(x + 21, TH - 58, -8, 0.8) + ruebe(x + 58, TH - 58, 10, 0.8) + (i === 0 && f >= LEGT[0] - 6 ? "" : ruebe(x + 40, TH - 88, 2, 0.8)) + kiste(x, TH - 50, 78, 48, WEISS, 5) + strich(`M${x},${TH - 26}h78`, 3.5); }).join("");
    /* C legt zwei Rüben dazu und packt ein */
    let getragen = ""; const kr = [SB + BR - 178 + 34, TH - 92];
    for (const t of LEGT) if (f >= t - 13 && f < t + 6) { const u = sanft(lin(f, t - 7, 7)), h = f < t - 7 ? kr : [mische(kr[0], pan[0] + 10, u), mische(kr[1], pan[1] - 40, u) - 60 * Math.sin(Math.PI * u)], v = Math.min(sanft(lin(f, t - 13, 6)), 1 - sanft(lin(f, t, 6))), n_ = f < t - 7 ? 0 : 1; if (f >= t - 7 && f < t) getragen = ruebe(h[0], h[1] + 10, 0, 0.8); C.arme[1] = greif(h, v, { hand: "faust", haelt: true }, {}); if (f < t - 7 && f >= t - 9) getragen = ruebe(h[0], h[1] + 10, 0, 0.8); }
    const tu = lin(f, TUETE - 8, 8), tx = mische(CX - 60, SB + 14, sanft(lin(f, TUETE + 18, 12))), hat = f >= GIBT + 4; if (f >= TUETE - 8 && f < GIBT + 6) { const v = sanft(lin(f, TUETE - 8, 7)) * (1 - sanft(lin(f, TUETE + 24, 8))); C.arme = [-1, 1].map(q => greif([Math.max(tx, CX - 92) + q * 38, TH - 44], v, { hand: "faust", haelt: true }, {})); }
    if (f > 222) { const u = sanft(lin(f, 222, 9)); C.arme = [{ von: {}, nach: { winkel: [132 + 6 * Math.sin(f * 0.5), 16 + 16 * Math.sin(f * 0.5)], hand: "offen" }, t: u, hand: u > 0.4 ? "offen" : "faust" }, {}]; }
    if (rechts || f < 40) s += stelle(C).svg + b[1]() + kisten;
    /* Waage */
    { const l = 78 * Math.cos(rad), py = 612, L_ = [DREH - l, py - dy], P_ = [DREH + l, py + dy]; let w = kiste(DREH - 44, TH - 14, 88, 14, INK, 4) + kiste(DREH - 6, py, 12, TH - 14 - py, WEISS, 4) + strich(`M${r1(L_[0])},${r1(L_[1])}L${r1(P_[0])},${r1(P_[1])}`, 12) + ring(DREH, py, 11, WEISS, 5);
      const schale = (q, last_) => strich(`M${r1(q[0])},${r1(q[1])}L${r1(q[0] - 46)},${r1(q[1] + 104)}M${r1(q[0])},${r1(q[1])}L${r1(q[0] + 46)},${r1(q[1] + 104)}`, 3.5) + last_ + form(`M${r1(q[0] - 56)},${r1(q[1] + 102)}H${r1(q[0] + 56)}Q${r1(q[0] + 40)},${r1(q[1] + 124)} ${r1(q[0])},${r1(q[1] + 124)}Q${r1(q[0] - 40)},${r1(q[1] + 124)} ${r1(q[0] - 56)},${r1(q[1] + 102)}Z`, WEISS, 4.5);
      w += schale(L_, kiste(L_[0] - 22, L_[1] + 62, 44, 40, INK, 4) + kiste(L_[0] - 7, L_[1] + 48, 14, 14, INK, 3)) + schale(P_, [[-22, 84, -10], [20, 84, 8], [0, 56, 0]].slice(0, last).map(q => ruebe(P_[0] + q[0], P_[1] + q[1], q[2], 0.8)).join("")); s += w; }
    /* drei Rüben hüpfen in die Tüte */
    if (f >= TUETE - 8 && !hat) { for (let i = 0; i < 3; i++) { const u = lin(f, TUETE + 2 + i * 4, 9); if (u > 0 && u < 1) s += ruebe(mische(SCHALE, tx, u), mische(680, TH - 70, u) - 230 * u * (1 - u), 200 * u, 0.8); } s += `<g transform="translate(${r1(tx)} ${TH}) scale(1 ${Math.round(haus(tu) * 100) / 100})">${tuete(0, 0, f > TUETE + 14 ? 2 : f > TUETE + 9 ? 1 : 0)}</g>`; }
    s += getragen + b[2]();
    /* W fragt zweimal, bekommt zwei Antworten und eine Tüte */
    const Wq = spiel(f, { wer: "monokel", x: WX, y: YF, g: G, blick: 90, saat: 8, arme: [{}, {}] }, [[GEHT, "geh", 930, { dauer: 30 }]]);
    Object.assign(Wq, miene(f, [[0, "ruhig"], [ROLLT[1] - 6, "staunt"], [FRAGE[0], "ratlos"], [ANTW[1] + 4, "froh"], [236, "staunt"]]), { lid: MENSCH.lid(f, 8) });
    if (f > GIBT - 8) { const u = sanft(lin(f, GIBT - 8, 9)), nimm = sanft(lin(f, GIBT + 4, 10)), kp = koerperpunkt(Wq, 0, 24, 46), h = [mische(SB + 14 - 40, kp[0], nimm), mische(TH - 52, kp[1], nimm)], seite = Math.sin(Wq.blick * Math.PI / 180) > 0 ? 1 : -1; Wq.arme = [greif([h[0], h[1]], u, { hand: "faust", haelt: true }, {}), greif([h[0] + 6 * seite, h[1] + 22], u, { hand: "faust", haelt: true }, {})]; if (hat) Wq.ding = tuete(h[0] + 40 * mische(1, seite, nimm), h[1] + 52, 2); }
    s += stelle(Wq).svg;
    /* eine Rübe rollt hinüber und springt auf die Waage */
    if (f >= ROLLT[0] && f < ROLLT[1] + 10) { const u = lin(f, ROLLT[0], ROLLT[1] - ROLLT[0]), v = lin(f, ROLLT[1], 10), x = v > 0 ? mische(1386, SCHALE - 20, v) : mische(330, 1386, u), y = v > 0 ? mische(YF - 6, 690, v) - 560 * v * (1 - v) : YF + 22 - Math.abs(Math.sin(u * 13)) * 34 * (1 - u) - 24; s += ruebe(x, y, (x - 330) * 1.9, 0.9); }
    s += blase(WX + 34, YF - 104 * G, auf(f, FRAGE[0]), frage) + blase(CX - 30, YF - 20 - 100 * G, auf(f, ANTW[0] + 4, 12), haken, -1) + blase(CX - 30, YF - 20 - 100 * G, auf(f, ANTW[1], 24), haken, -1);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1219 Karton mit Klingel ---------------------------------------------- */
const p121klingel = (() => {
  const MX = 960, BO = 860, B = 700, H = 430, FACH = [1100, 760], GRIFF = 34, HEFT = 62, KNOPF = 92, WACH = 100;
  const DRUCK = [[112, 1], [150, -1], [172, 1], [184, -1], [196, 1], [244, 1]], GIBT = [[136, 1], [166, -1], [212, 1]], LINKS = [MX - 552, 372], RECHTS = [MX + 552, 372];
  /* Blatt mit Tabelle, Nullpunkt Mitte der Oberkante */
  const blatt = (b, h, n) => { let l = ""; for (let i = 2; i * 34 < h - 20; i++) l += `M${-b / 2 + 18},${i * 34}H${b / 2 - 18}`; for (let i = 0; i <= n; i++) l += `M${r1(-b / 2 + 18 + i * (b - 36) / n)},34V${Math.floor((h - 22) / 34) * 34}`; return kiste(-b / 2, 0, b, h, WEISS, 5) + kiste(-b / 2 + 18, 24, b - 36, 22, INK, 3) + strich(l, 3); };
  const klappe = (x, y, q, a) => gedreht(x, y, q * a, kiste(q > 0 ? 0 : -216, -9, 216, 18, WEISS, 5));
  /* hinten: Klappen und Blätter; vorn: Wand mit Aufdruck */
  const hinten = (n, a = [32, 32], mehr = "") => { let s = klappe(MX - B / 2 + 6, BO - H + 8, -1, a[0]) + klappe(MX + B / 2 - 6, BO - H + 8, 1, a[1]); for (let i = 0; i < 6; i++) { const z = q => zufall(n * 17 + i * 5 + q); s += gedreht(MX - 236 + i * 94 + 24 * (z(0) - 0.5), BO - H - 60 - 110 * z(1), 16 * (z(2) - 0.5) + (i - 2.5) * 2.4, blatt(196 + 40 * z(3), 256, 3 + Math.floor(3 * z(4)))); } return s + mehr; };
  const pfeile = strich("M-50,34V-34M-74,-8L-50,-36L-26,-8M22,34V-34M-2,-8L22,-36L46,-8M-80,54H52", 7);
  const wand = kiste(MX - B / 2, BO - H, B, H, WEISS, 7) + kiste(MX - 34, BO - H, 68, 46, WEISS, 4) + kiste(MX - 34, BO - 46, 68, 42, WEISS, 4) + bei(MX - 226, BO - 250, pfeile);
  const buegel = strich("M4,-86H-58Q-72,-86 -72,-72V72Q-72,86 -58,86H4", 34) + strich("M4,-86H-58Q-72,-86 -72,-72V72Q-72,86 -58,86H4", 23, WEISS) + kiste(-4, -108, 26, 44, INK, 4) + kiste(-4, 64, 26, 44, INK, 4);
  /* Anleitung: aufgeschlagenes Heft mit drei Bildern, ohne Worte */
  const heft = kiste(-84, -104, 168, 208, WEISS, 5) + strich("M-84,-34H84M-84,34H84", 3.5) + kiste(-50, -84, 34, 30, WEISS, 4) + strich("M4,-69h38M28,-84l16,15l-16,15", 5) + ring(-34, 0, 16, WEISS, 4) + ring(-34, 0, 6, INK, 0) + strich("M6,-12q10,12 0,24M22,-20q16,20 0,40", 5) + kiste(-52, 50, 38, 42, WEISS, 4) + strich("M-46,62h26M-46,72h26M-46,82h26", 3) + strich("M4,70l14,14l28,-30", 7);
  const klingel = d => kiste(-46, -46, 92, 92, WEISS, 5) + ring(0, 0, 32, INK, 0) + ring(0, 0, 25 - 3 * d, GRUEN, 4) + [[-34, -34], [34, -34], [-34, 34], [34, 34]].map(p => ring(p[0], p[1], 4, INK, 0)).join("");
  const mime = GESICHT.mime([{ da: 0, mb: 0 }], [[WACH, 7, ["staunt", { da: 1, by: 0.2 }]], [WACH + 8, 4, { by: 1, bx: 0.1 }], [112, 3, "kneift"], [122, 6, "staunt"], [130, 7, ["froh", { bx: 0.9, by: -0.6 }]], [146, 4, { bx: -0.8, by: 0.3 }], [150, 3, "kneift"], [157, 6, ["froh", { bx: -0.9, by: -0.6 }]], [172, 3, "staunt"], [179, 4, { bx: -0.9, by: 0.5 }], [184, 3, "kneift"], [190, 4, ["skeptisch", { bx: 0.9, by: 0.5 }]], [196, 3, "kneift"], [204, 7, ["froh", { bx: 0.9, by: -0.7 }]], [244, 3, "singt"], [259, 7, "selig"]], 3);
  const neid = [GESICHT.mime([{ da: 0, mb: 0 }], [[222, 7, ["staunt", { da: 1, bx: 1 }]], [238, 8, ["skeptisch", { bx: 1, by: 0.1 }]]], 7), GESICHT.mime([{ da: 0, mb: 0 }], [[229, 7, ["muede", { da: 1, bx: -1 }]], [246, 6, ["traurig", { bx: -1, by: 0.1 }]]], 12)];
  return film("p121k", 272, function (f, R, S) {
    if (!S.h) {
      const h = q => handZeichnen({ x: 0, y: 0, arm: 3200, strich: 7, ...q });
      S.h = { griff: h({ haltung: "griff", ansicht: "ruecken", an: "griff", dreh: 90, g: 0.62, vor: [0, 1, 2, 3] }), setzt: h({ haltung: "greift", ansicht: "flaeche", an: "daumen", dreh: -74, g: 0.6, vor: ["daumen"] }), r: h({ haltung: "tippt", ansicht: "ruecken", links: true, an: "zeigefinger", dreh: -68, g: 0.52 }), l: h({ haltung: "tippt", ansicht: "ruecken", an: "zeigefinger", dreh: 68, g: 0.52 }),
        nr: h({ haltung: "greift", ansicht: "flaeche", links: true, an: "daumen", dreh: 4, g: 0.52, vor: ["daumen"] }), nl: h({ haltung: "greift", ansicht: "flaeche", an: "daumen", dreh: -4, g: 0.52, vor: ["daumen"] }) };
      let r = ""; for (const [i, j] of [[-1, 0], [1, 0], [-1, -1], [0, -1], [1, -1], [-1, 1], [0, 1], [1, 1]]) r += bei(i * FACH[0], j * FACH[1], hinten(5 + i * 3 + j * 7) + wand); S.r = r;
      let g = ""; for (let i = -2; i < 3; i++) g += kiste(MX - FACH[0] / 2 + i * FACH[0] - 17, -1500, 34, 4200, WEISS, 6); for (let j = -2; j < 3; j++) g += kiste(-2400, BO + j * FACH[1], 6800, 34, WEISS, 6); S.g = g;
    }
    const [cx, cy, k] = lauf(f, [[0, [960, 560, 0.6]], [8, [960, 560, 0.6]], [30, [930, 590, 1.12]], [92, [980, 590, 1.16]], [108, [960, 640, 1.62]], [124, [960, 636, 1.62]], [140, [990, 570, 1.12]], [204, [960, 570, 1.12]], [230, [960, 560, 0.72]], [272, [960, 558, 0.725]]]); sicht(k);
    let s = S.g + S.r; const m = mime(f), da = klemme(m.da);
    /* Klingeln: Der Karton zittert, die Klappen schlagen */
    let zit = 0, dr = 0, luft = 0; for (const [t] of DRUCK) { const d = f - t; if (d >= 0 && d < 22) { const a = 1 - lin(d, 10, 12); zit += 1.5 * a * Math.sin(d * 2.1); luft += a * (20 + 9 * Math.sin(d * 1.6)); } if (d >= 0 && d < 8) dr = Math.max(dr, 1); }
    const reicht = q => GIBT.reduce((a, [t, z]) => z === q ? a + Math.sin(Math.PI * lin(f, t - 12, 24)) : a, 0), stoss = feder(f - GRIFF, -1.2, 0.7, 7) + feder(f - HEFT, 0.7, 0.7, 7) + feder(f - KNOPF, 0.6, 0.7, 7);
    /* Blätter wandern aus dem Karton in die Hände */
    let raus = "", halt = "", vorn = "";
    GIBT.forEach(([t, q], i) => { const z = q > 0 ? RECHTS : LINKS, h = q > 0 ? S.h.nr : S.h.nl, u = sanft(lin(f, t - 14, 14)), bleibt = i > 0, weg_ = bleibt ? 0 : sanft(lin(f, t + 8, 12)), her = sanft(lin(f, t - 13, 12)), hy = 1100 * (1 - her) + 1200 * weg_; if (f < t - 14 || weg_ >= 1) return;
      const p = [mische(MX + q * 170, z[0] - q * 40, u), mische(BO - H - 120, z[1] - 232, u) - 60 * Math.sin(Math.PI * u) + (f >= t ? hy : 0) + (f >= t ? feder(f - t, 9, 0.6, 7) : 0)], b = gedreht(p[0], p[1], q * (6 * u + 10 * Math.sin(Math.PI * u)), blatt(210, 262, 4)); const lang = u < 0.42;
      if (lang) raus += b; halt += bei(z[0], z[1] + hy, h.ganz) + (lang ? "" : b) + bei(z[0], z[1] + hy, h.vorn); });
    const oben = hinten(5, [32 - 52 * reicht(-1) - luft, 32 - 52 * reicht(1) - luft], raus);
    let box = oben + wand;
    if (f >= GRIFF) box += bei(MX - B / 2, BO - 210, buegel);
    if (f >= HEFT) box += bei(MX + 240, BO - 292, heft);
    if (f >= KNOPF) box += bei(MX, BO - 196, klingel(dr));
    if (da > 0) box += GESICHT.miene(MX, BO - 296, 1.75, m, { raster: "p121k", mund: 109, ab: 34 });
    s += gedreht(MX, BO, zit + stoss, bei(-MX, -BO, box));
    neid.forEach((g, i) => { s += GESICHT.miene(MX + (i ? 1 : -1) * FACH[0], BO - 250, 1.75, g(f), { raster: "p121k", mund: 62, ab: 34 }); });
    s += halt;
    /* drei Handgriffe */
    const bringt = (t, z, von, ding, h, an) => { const u = haus(lin(f, t - 15, 15)), w = sanft(lin(f, t + 8, 12)); if (f < t - 15 || w >= 1) return ""; const d = [von[0] * (1 - u + w), von[1] * (1 - u + w)]; return bei(z[0] + d[0] + an[0], z[1] + d[1] + an[1], h.ganz) + (f < t ? bei(z[0] + d[0], z[1] + d[1], ding) : "") + (f < t + 8 ? "" : "") + bei(z[0] + d[0] + an[0], z[1] + d[1] + an[1], h.vorn); };
    if (f < GRIFF + 9) { const t = GRIFF, u = haus(lin(f, t - 15, 15)), d = -900 * (1 - u); if (f >= t - 15) s += bei(MX - B / 2 + d - 66, BO - 210, S.h.griff.ganz + bei(66, 0, buegel) + S.h.griff.vorn); } else if (f < GRIFF + 22) { const w = sanft(lin(f, GRIFF + 9, 13)); s += bei(MX - B / 2 - 66 - 1000 * w, BO - 210 + 40 * w, S.h.griff.ganz + S.h.griff.vorn); }
    s += bringt(HEFT, [MX + 240, BO - 292], [1000, 260], heft, S.h.setzt, [78, 60]) + bringt(KNOPF, [MX, BO - 196], [1100, 300], klingel(0), S.h.setzt, [44, 20]);
    /* Es klingelt */
    for (const [t, q] of DRUCK) { const letzt = t === 244, u = sanft(lin(f, t - 9, 9)) * (letzt ? 1 : 1 - sanft(lin(f, t + 8, 9))); if (u > 0) { const w = 1 - u, h = q > 0 ? S.h.r : S.h.l, tief = letzt && f > t + 10 ? 10 * (0.5 - 0.5 * Math.cos((f - t - 10) * 0.35)) * 0 : 0; s += bei(MX + q * (8 + 1000 * w + tief), BO - 190 + 420 * w, h.ganz); }
      for (const v of [0, 7, 14]) for (const w of [0, Math.PI]) s += schlag(f - t - v, MX, BO - 196, 80 + v * 3, 3, w - 0.42, w + 0.42, 44, 7); }
    return kamera(cx, cy, k, s);
  });
})();

Object.assign(EFFEKTE, { p121stufen, p121haube, p121pforte, p121meer, p121staub, p121korb, p121knoten, p121leiter, p121markt, p121klingel });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p121stufen", [
  ["bauhelm", "hand0", 97, 103],
]);
ruhig("p121haube", [
  ["zwirbelbart", "reicht0", 20, 41],
  ["zwirbelbart", "hand1", 48, 52],
  ["zwirbelbart", "hand0", 49, 55],
  ["zwirbelbart", "reicht0", 54, 64],
  ["zwirbelbart", "reicht1", 55, 64],
  ["zwirbelbart", "hand1", 101, 106],
  ["zwirbelbart", "hand0", 125, 130],
  ["zwirbelbart", "hand1", 143, 153],
  ["zwirbelbart", "hand0", 163, 173],
  ["zwirbelbart", "reicht0", 168, 171],
  ["zwirbelbart", "reicht1", 170, 174],
  ["zwirbelbart", "reicht1", 185, 192],
  ["zwirbelbart", "hand1", 186, 190],
]);
ruhig("p121pforte", [
  ["schiebermuetze", "hand1", 237, 240],
]);
ruhig("p121meer", [
  ["eine-locke", "reicht0", 66, 70],
]);
ruhig("p121staub", [
  ["halbglatze", "reicht0", 0, 25],
  ["halbglatze", "ganz", 136, 145],
]);
ruhig("p121korb", [
  ["zwei-flechtzoepfe", "ganz", 80, 88],
  ["zwei-flechtzoepfe", "ganz", 116, 124],
  ["zwei-flechtzoepfe", "ganz", 150, 158],
  ["zwei-flechtzoepfe", "hand0", 218, 226],
  ["zwei-flechtzoepfe", "hand1", 221, 230],
]);
ruhig("p121leiter", [
  ["schirmmuetze", "fuss1", 13, 18],
  ["schirmmuetze", "hand0", 15, 21],
  ["schirmmuetze", "hand1", 15, 18],
  ["schirmmuetze", "hand1", 18, 24],
  ["schirmmuetze", "hand0", 22, 31],
  ["schirmmuetze", "hand1", 24, 31],
  ["runde-brille", "hand1", 65, 70],
  ["schirmmuetze", "hand0", 189, 198],
  ["schirmmuetze", "reicht1", 226, 230],
]);
ruhig("p121markt", [
  ["zwei-knoten", "reicht0", 35, 37],
  ["zwei-knoten", "reicht1", 35, 37],
  ["schiebermuetze", "hand1", 132, 140],
  ["schiebermuetze", "hand1", 146, 153],
]);
