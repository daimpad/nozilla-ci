/* Metaphern, Paket 100: Erheben, abgreifen, einspeisen, harvesten, bereitstellen (1000 bis 1009). Aus dem Glossar der Daten- und KI-Sprache.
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
/* Ziel einer Hand in Reichweite holen: von der Schulter (Standort p) aus höchstens `weit` Einheiten entfernt */
const reichbar = (p, q, weit = 31) => { const s = [p.x + Math.sin((p.lehne || 0) * Math.PI / 180) * 30 * p.g * (Math.sin((p.blick || 0) * Math.PI / 180) < 0 ? -1 : 1), p.y - 56 * p.g], d = Math.hypot(q[0] - s[0], q[1] - s[1]), m = weit * p.g; return d <= m ? q : [s[0] + (q[0] - s[0]) * m / d, s[1] + (q[1] - s[1]) * m / d]; };

/* Ziffern und Zeichen, Mitte (x, y) */
const wort = (t, x, y, g = 32, fill = INK) => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${r1(g)}" text-anchor="middle" fill="${fill}">${t}</text>`;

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

/* ---- 1000 Die zweite Spur ------------------------------------------------ */
const p100spur = (() => {
  const { auge, blicke, bahn: rb, mensch, plus, lin: ln, feld, fest, teil } = RAUM;
  const FX = -34, FZ = 14, TX = 16, STRICH = [48, 98, 208], V = 10, ZURUECK = 112;
  /* Fahrzeuge in Einheiten der Figur (97 hoch), Fahrt nach +x; s −1 fährt nach links */
  const rad = (w, x, y, r, z, s) => { const p = R => Array.from({ length: 12 }, (_, i) => [x + R * Math.cos(i * PI2 / 12), y + R * Math.sin(i * PI2 / 12), z]); w.flaeche(p(r), { fuell: INK, w: 3, innen: [x, y, 0], deko: [{ p: p(r * 0.42), zu: true, fuell: WEISS, w: 0 }] }); };
  const wagen = (art, s) => w => {
    const X = (a, b) => s > 0 ? [a, b] : [-b, -a], v = ln, r = (x, y = 8, q = 8.5) => { rad(w, s * x, y, q, -16.4, s); };
    if (art === 0) { w.quader(X(-34, 34), [7, 27], [-15, 15], { w: 4 }); w.quader(X(-22, 14), [27, 44], [-13, 13], { w: 4, deko: { v: [feld(4, 3, 13, 11, INK, 0), feld(19, 3, 13, 11, INK, 0)], o: [] } }); r(-20); r(20); }
    else if (art === 1) { w.quader(X(-44, 22), [8, 66], [-16, 16], { w: 4, deko: { v: [ln([[0, 14], [66, 14]], 3)] } }); w.quader(X(22, 42), [8, 42], [-16, 16], { w: 4, deko: { v: [feld(5, 16, 11, 14, INK, 0)] } }); r(-28); r(28); }
    else if (art === 2) { w.quader(X(-66, 66), [8, 68], [-16, 16], { w: 4, deko: { v: [0, 1, 2, 3, 4].map(i => feld(7 + i * 25, 26, 19, 22, INK, 0)) } }); r(-44); r(44); }
    else if (art === 3) { w.quader(X(-62, 26), [14, 80], [-16, 16], { w: 4, fuell: INK }); w.quader(X(30, 54), [8, 58], [-16, 16], { w: 4, deko: { v: [feld(6, 26, 12, 16, INK, 0)] } }); r(-48, 9, 9.5); r(-28, 9, 9.5); r(40, 9, 9.5); }
    else { w.quader(X(-34, 34), [7, 25], [-15, 15], { w: 4, fuell: INK }); w.quader(X(-16, 18), [25, 42], [-13, 13], { w: 4, deko: { v: [feld(3, 3, 12, 11, INK, 0), feld(18, 3, 12, 11, INK, 0)] } }); r(-20); r(20); }
  };
  const LANG = [80, 102, 146, 130, 80];
  /* dichter Verkehr hinter der Wand: zwei Reihen, Stoßstange an Stoßstange */
  const reihe = (saat, n) => { let x = 0; const l = []; for (let i = 0; i < n; i++) { const a = [0, 2, 4, 1, 3, 0, 1, 4, 2, 0, 3, 4, 1][(i + saat) % 13]; l.push([x + LANG[a] / 2, a]); x += LANG[a] + 12; } return [l, x]; };
  const R1 = reihe(0, 19), R2 = reihe(6, 19);
  const baum = (x, z, h) => w => { w.walze(x, z, 3.4, 0, h * 0.5, { n: 8, w: 4 }); };
  const orte = R => w => {
    const strasse = (a, b) => { w.flaeche([[-1500, 0, a], [1500, 0, a], [1500, 0, b], [-1500, 0, b]], { fuell: R, w: 5, rang: 1 }); };
    strasse(46, 122); strasse(222, 346);
    for (let x = -1440; x < 1500; x += 70) w.flaeche([[x, 0.3, 282], [x + 36, 0.3, 282], [x + 36, 0.3, 286], [x, 0.3, 286]], { fuell: WEISS, w: 2.5, rang: 1 });
    /* Wand zwischen den Spuren, höher als die Figur */
    const fug = []; for (let x = 90; x < 3000; x += 90) fug.push(ln([[x, 0], [x, 110]], 3.5)); w.quader([-1500, 1500], [0, 110], [140, 148], { w: 5, deko: { v: [...fug, ln([[0, 14], [3000, 14]], 3)], h: fug } });
  };
  return RAUM.film("p100s", 268, function (f, R, D, S) {
    const ort = rb(f, [[0, [18, 74, -330]], [ZURUECK, [4, 80, -345]], [164, [-10, 430, -430]], [212, [-6, 610, -330]], [268, [-6, 618, -334]]]), ziel = rb(f, [[0, [14, 64, 100]], [ZURUECK, [6, 66, 100]], [164, [0, 30, 130]], [212, [14, 0, 262]], [268, [14, 0, 262]]]);
    const K = auge(blicke(ort, ziel)), mehr = [], hinter = f > ZURUECK;
    /* die Spur, die sie sieht: ab und zu ein Fahrzeug */
    [[STRICH[0] - 14, 0], [STRICH[1] - 14, 1], [152, 4], [STRICH[2] - 12, 0], [262, 1]].forEach(([t, a]) => { const x = (f - t) * V; if (Math.abs(x) < 900) mehr.push([[x, 26, 84], k => RAUM.welt3(w => w.bei({ ort: [x, 0, 84] }, wagen(a, 1))).malen(k)]); });
    /* die andere */
    [[R1, 252, -3.4], [R2, 316, -2.6]].forEach(([[l, L], z, v]) => l.forEach(([x0, a]) => { const x = ganz(x0 + f * v, L) - L / 2; if (Math.abs(x) < (hinter ? 1150 : 0)) mehr.push([[x, 26, z], k => RAUM.welt3(w => w.bei({ ort: [x, 0, z] }, wagen(a, -1))).malen(k)]); }));
    /* Abgaswölkchen verraten sie schon am Anfang */
    for (let i = 0; i < 6; i++) { const n = (f + i * 21) % 42, o = [((i * 97) % 340) - 150 - n * 0.6, 106 + n * 1.6, 170], r = 13 * Math.sin(Math.PI * Math.min(1, n / 40 + 0.06)); if (f < 170 && r > 1) mehr.push([o, k => { const [x, y, m] = k.p(o); return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * m)}" fill="${WEISS}"${RAUM.stift(k.w(m, 4))}/>`; }]); }
    for (const [x, z, h] of [[-560, 410, 120], [-330, 432, 105], [-90, 412, 130], [170, 434, 110], [400, 410, 120], [640, 430, 110]]) mehr.push([[x, 60, z], k => { const [a, b, m] = k.p([x, 0, z]), [, c] = k.p([x, h, z]); return `<path d="M${r1(a)},${r1(b)}V${r1(c)}" fill="none"${RAUM.stift(7 * m)}/><circle cx="${r1(a)}" cy="${r1(c)}" r="${r1(36 * m)}" fill="${WEISS}"${RAUM.stift(k.w(m))}/>`; }]);
    /* Tafel mit Strichen */
    const zahl_ = STRICH.filter(t => f >= t + 6).length, zieht = STRICH.findIndex(t => f >= t && f < t + 7), st = i => TX + 13 + i * 12, wort_ = [];
    for (let i = 0; i < 3; i++) { const u = lin(f, STRICH[i], 7); if (u > 0) wort_.push({ p: [[13 + i * 12, 38], [13 + i * 12, 38 - 24 * u]], w: 9, farbe: i === 2 ? GRUEN : WEISS }); }
    mehr.push([[TX + 26, 60, FZ + 6], k => RAUM.welt3(w => { w.quader([TX + 4, TX + 8], [0, 52], [FZ + 7, FZ + 10], { w: 4 }); w.quader([TX + 46, TX + 50], [0, 52], [FZ + 7, FZ + 10], { w: 4 }); w.quader([TX, TX + 54], [42, 92], [FZ + 4, FZ + 8], { w: 4, fuell: WEISS, seite: { v: INK }, deko: { v: [feld(3, 3, 48, 44, "none", 0), ...wort_] } }); }).malen(k)]);
    /* Figur: schaut auf ihre Spur, macht einen Strich, ist zufrieden */
    let blick = 132, arme = [{}, {}], m = miene(f, [[0, "ruhig"], [STRICH[0], "ernst"], [STRICH[0] + 12, "froh", { augen: "punkt" }], [STRICH[1], "ernst"], [STRICH[1] + 12, "froh", { augen: "punkt" }], [STRICH[2], "ernst"], [STRICH[2] + 14, "froh"]]);
    for (const t of STRICH) { const u = sanft(lin(f, t - 12, 9)) * (1 - (t === STRICH[2] ? 0 : sanft(lin(f, t + 20, 10)))); if (u > 0) { blick = mische(132, 60, u); const n = lin(f, t, 7), z = sanft(lin(f, t - 7, 7)) * (1 - sanft(lin(f, t + 10, 8))), i = STRICH.indexOf(t); if (z > 0) arme = [{}, { von: {}, nach: { zu: [TX + 13 + i * 12 - 3, 80 - 24 * n, FZ], hand: "faust" }, t: z, hand: "faust" }]; } }
    const stolz = sanft(lin(f, STRICH[2] + 22, 10)); if (stolz) { blick = mische(60, 20, stolz); arme = [0, 1].map(j => ({ von: {}, nach: { zu: [FX + (j ? 15.5 : -15.5), 36, FZ - 3], ellbogen: j ? 1 : -1, hand: "faust" }, t: stolz, hand: "faust" })); }
    const fx = FX + 6 * Math.max(...STRICH.map((t, i) => sanft(lin(f, t - 10, 8)) * (1 - sanft(lin(f, t + 12, 8))) * i));
    mehr.push([[fx, 14, FZ], k => mensch(k, [fx, 0, FZ], { wer: "bommelmuetze", blick, ...m, lid: f > 252 ? 0 : MENSCH.lid(f, 4), arme })]);
    return fest(S, "w", orte(R)).malen(K, mehr);
  });
})();
/* ---- 1001 Pfütze vermessen ---------------------------------------------- */
const p100pfuetze = (() => {
  const CX = 960, CY = 770, HM = 236, M = [16, 88, 146], ZAHL = ["120", "140", "160", "?"], AUF = 196;
  /* Die Pfütze wächst die ganze Zeit gleichmäßig weiter */
  const weit = f => 300 + 3.05 * f + 0.0035 * f * f, rand = (r, a) => [CX + r * (1 + 0.05 * Math.sin(3 * a + 0.6) + 0.035 * Math.sin(5 * a)) * Math.cos(a), CY + (0.25 * r + 8) * (1 + 0.07 * Math.sin(2 * a + 1)) * Math.sin(a)];
  const links = f => rand(weit(f), Math.PI)[0], rechts = f => rand(weit(f), 0)[0];
  const TR = Array.from({ length: 130 }, (_, i) => ({ x: CX + (zufall(i) - 0.5) * 3300, y: CY + (zufall(i + 300) - 0.42) * 660, t: Math.floor(zufall(i + 700) * 26), d: zufall(i + 900) }));
  const seh = GESICHT.mime(["froh", { bx: 0.6, by: 0.1 }], [[M[0] + 18, 7, ["selig"]], [52, 8, ["ruhig", { bx: 0.9, by: 0.3 }]], [66, 8, ["staunt", { bx: 1, by: 0.4 }]], [M[1] - 6, 6, ["grimmig", { bx: 0.8, by: 0 }]], [M[1] + 22, 8, ["froh", { bx: 0.6, by: 0.2 }]], [126, 7, ["angst", { bx: 1, by: 0.4 }]], [M[2] - 4, 6, ["kneift"]], [M[2] + 18, 8, ["skeptisch", { bx: 0.9, by: 0.2 }]], [180, 8, ["staunt", { bx: -0.2, by: 1 }]], [216, 12, ["muede", { auf: 0.5, bx: 0, by: 0.2, mk: -0.6, mb: 18, bl: 1, bh: 0.1, braue: -4 }]]], 2);
  return film("p100p", 270, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [930, 640, 1.42]], [60, [950, 640, 1.2]], [130, [960, 640, 0.92]], [196, [960, 650, 0.7]], [212, [960, 650, 0.72]], [254, [940, 676, 1.5]]]); sicht(k);
    /* Das Gehäuse steht am linken Rand und rückt nach, sobald das Wasser an ihm steht */
    const gx = bahn(f, links(0) - 44, [M[1], 16, links(M[1] + 16) - 34], [M[2], 14, links(M[2] + 14) - 30]), treibt = sanft(lin(f, AUF - 14, 30)), tr = f - AUF;
    const x = mische(gx, CX - 40, sanft(lin(f, AUF, 62))), y = CY + 18 + treibt * (6 + 7 * Math.sin(f * 0.13)), kipp = treibt * (-7 + 5 * Math.sin(f * 0.1)) + (f > M[1] && f < M[1] + 16 ? 5 * Math.sin((f - M[1]) * 0.8) : 0) + (f > M[2] && f < M[2] + 14 ? 6 * Math.sin((f - M[2]) * 0.9) : 0);
    /* Der Haken fährt aus und bleibt liegen, wo eben noch der Rand war */
    const h0 = rechts(M[0] + 18) + 8, h1 = rechts(M[1] + 18) + 8, h2 = rechts(M[2] + 16) + 8, hx = bahn(f, links(0) + 92, [M[0], 18, h0], [M[1], 18, h1], [M[2], 16, h2], [AUF + 4, 40, x + 300]), hub = [M[0], M[1], M[2]].reduce((a, t, i) => a + Math.sin(Math.PI * lin(f, t, 18)) * (i ? 74 : 46), 0);
    const teich = Array.from({ length: 28 }, (_, i) => rand(weit(f), i * PI2 / 28)), stufe = f < M[1] + 18 ? 0 : f < M[2] + 16 ? 1 : f < 222 ? 2 : 3;
    let s = rundform(teich, R, 5.5), tropfen = "", ringe = "";
    const imTeich = (a, b) => { const w = Math.atan2((b - CY) / 0.25, a - CX), q = rand(weit(f), w); return Math.hypot(a - CX, (b - CY) / 0.25) < Math.hypot(q[0] - CX, (q[1] - CY) / 0.25) * 0.93; };
    const dicht = 0.3 + 0.6 * lin(f, 20, 170);
    for (const q of TR) {
      const n = ganz(f + q.t, 26); if (q.d > dicht || f + q.t - n < 0 && f < 4) continue;
      if (n < 13) { const h = (13 - n) * 74; tropfen += `M${r1(q.x + h * 0.1)},${r1(q.y - h)}l-6,58`; }
      else if (imTeich(q.x, q.y)) { const m = n - 13; if (m < 12) ringe += `<ellipse cx="${r1(q.x)}" cy="${r1(q.y)}" rx="${r1(10 + m * 6)}" ry="${r1((10 + m * 6) * 0.27)}" fill="none" stroke="${INK}" stroke-width="${r1(4 * Q * (1 - m / 14))}"/>`; }
      else if (n < 18) { const m = n - 12; tropfen += `M${r1(q.x - 6 - m * 3)},${r1(q.y - m * 3)}l-7,-7M${r1(q.x + 6 + m * 3)},${r1(q.y - m * 3)}l7,-7`; }
    }
    s += `<g>${ringe}</g>`;
    /* Band: weiß, Teilung hängt am Haken; beim Schlag nach rechts wölbt es sich */
    const a = [x + 78, y - 22], b = [hx, CY + 6 - hub + treibt * (10 + 4 * Math.sin(f * 0.15))], n = Math.max(2, Math.round((b[0] - a[0]) / 26)), bo = 30 * hub / 74 + (treibt ? -16 * treibt : 0), P = t => [mische(a[0], b[0], t), mische(a[1], b[1], t) - bo * Math.sin(Math.PI * t) + treibt * 9 * Math.sin(t * 9 + f * 0.14) * Math.sin(Math.PI * t)];
    const o = Array.from({ length: 25 }, (_, i) => P(i / 24)), band = form(zieh([...o, ...[...o].reverse().map(([p, q]) => [p, q + 30])]) + "Z", WEISS, 4.5);
    let teil = ""; for (let i = 1; i <= (b[0] - a[0] - 16) / 24; i++) { const q = P(1 - i * 24 / (b[0] - a[0])); teil += `M${ecken([q])}v${i % 5 ? 9 : 18}`; }
    const haken = bei(b[0], b[1], form("M-10,-8H12V44H-2V32H-10Z", GRUEN, 4.5));
    const kasten = gedreht(x, y, kipp, kiste(-120, -HM, 208, HM, INK) + form(`M88,-52H104V10H72V-20Z`, INK, 4) + kiste(-104, -HM + 18, 176, 126, WEISS, 4) + GESICHT.miene(-16, -HM + 66, 1.0, seh(f), { ab: 36, w: 5 }) + kiste(-84, -72, 136, 50, WEISS, 4) + wort(ZAHL[stufe], -16, -47, 44));
    s += band + strich(teil, 3.4) + haken + kasten;
    /* Wasser vor dem treibenden Gehäuse */
    if (treibt > 0) s += `<clipPath id="p100pw"><rect x="${r1(x - 190)}" y="${r1(CY - 6 + 20 * (1 - treibt) + 12)}" width="380" height="90"/></clipPath><g clip-path="url(#p100pw)">${rundform(teich.map(p => p), R, 0)}</g>` + strich(`M${r1(x - 158)},${r1(CY + 10 + 20 * (1 - treibt))}q18,-9 38,0M${r1(x + 92)},${r1(CY + 12 + 20 * (1 - treibt))}q18,-9 38,0` + `M${r1(x - 110)},${r1(CY + 24)}q50,14 190,-2`, 4);
    s += [0, 1, 2].map(i => schlag(f - M[i] - (i === 2 ? 16 : 18), b[0], b[1], 34, 6, -2.4, 0.9, 26, 5)).join("");
    s += strich(tropfen, 4);
    s += NATUR.wolke(520, 90, 620, { form: 1, strich: 5 * Q }) + NATUR.wolke(1420, 60, 700, { form: 0, strich: 5 * Q }) + NATUR.wolke(-260, 40, 600, { form: 2, strich: 5 * Q }) + NATUR.wolke(2180, 50, 600, { form: 2, strich: 5 * Q });
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1002 Griff ans Förderband ------------------------------------------ */
const p100griff = (() => {
  const BY = 760, V = 6, AB = 392, PB = 284, PH = 296, X0 = 420, FASST = 34, HEBT = 42, DRUCK = 82, WEG = 96, SENKT = 104, STEHT = 130, HANG = 176, LEINE = -130, NEU = 238;
  const ort = f => X0 + V * f, lage = [-3, -2, -1, 0, 1, 2, 3, 4].map(i => i * AB);
  const ZETTEL = [[4, 3], [9, 2], [6, 4], [14, 6], [6, 3], [10, 5], [4, 3], [12, 4], [5, 5], [8, 3], [4, 4], [12, 3], [6, 0]];
  const strichcode = (() => { let x = -56, s = ""; for (const [b, l] of ZETTEL) { if (x + b > 58) break; s += ohne(x, -26, b, 42, INK); x += b + l; } return s; })();
  const etikett = (gruen = false, h = 1) => kiste(-72, -44, 144, 88, WEISS, 4) + strichcode + strich("M-56,30H10", 4) + (gruen ? form("M72,44H34L72,6Z", GRUEN, 4) : "");
  /* Paket: Mitte unten (0, 0); art: Form der Öffnung und des Klebebands */
  const paket = (mitte = "", art = 0) => kiste(-PB / 2, -PH, PB, PH) + (art % 2 ? strich(`M-26,${-PH}V${-PH + 38}l8,-7l9,7l9,-7l9,7l9,-7l8,7V${-PH}`, 3.6) : ohne(-PB / 2 + 2, -PH + 3, PB - 4, 24, INK)) + bei(56, -58, etikett()) + mitte;
  const seh = GESICHT.mime([{ da: 0, auf: 0, mb: 0 }], [[HEBT + 4, 8, ["staunt", { bx: -0.2, by: 1 }]], [66, 7, ["angst", { bx: 0.9, by: 0.2 }]], [DRUCK - 3, 5, ["kneift"]], [WEG, 7, ["staunt", { bx: 1, by: 0.1 }]], [SENKT + 14, 8, ["verlegen", { bx: -0.9, by: 0, rot: 0 }]], [152, 8, ["verlegen", { bx: 0.9, by: -0.2, rot: 0 }]], [172, 8, { auf: 0, bl: 0, mb: 9, mk: 0 }], [184, 6, { da: 0 }]], 1);
  const naechstes = GESICHT.mime([{ da: 0, auf: 0, mb: 0 }], [[NEU + 5, 8, ["staunt", { bx: -0.2, by: 1 }]]], 3);
  const nachbar = GESICHT.mime([{ da: 0, auf: 0, mb: 0 }], [[STEHT + 6, 8, ["skeptisch", { bx: 1, by: 0 }]], [166, 6, { auf: 0, bl: 0 }], [174, 6, { da: 0 }]], 5);
  const hand = (q, n) => handZeichnen({ x: 0, y: 0, g: 0.62, arm: 1500, strich: 6.5, ...q });
  return film("p100b", 270, function (f, R, S) {
    if (!S.g) { S.g = hand({ haltung: "greift", ansicht: "vorn", dreh: 180, an: "griff" }).ganz; S.o = hand({ haltung: "offen", ansicht: "vorn", dreh: 180, an: "griff" }).ganz; S.k = hand({ haltung: "greift", ansicht: "seite", dreh: -90, an: "griff", vor: ["daumen"] }); }
    const [cx, cy, k] = lauf(f, [[0, [960, 560, 1]], [30, [960, 560, 1.02]], [80, [1000, 500, 1.12]], [104, [1010, 490, 1.1]], [140, [960, 450, 0.98]], [190, [960, 372, 0.84]], [262, [960, 372, 0.84]]]); sicht(k);
    const rund = (x, i) => { const a = -f * V / 34; return ring(x, BY + 56, 34, WEISS, 5) + strich([0, 1, 2].map(j => `M${ecken([[x + 24 * Math.cos(a + j * Math.PI / 3), BY + 56 + 24 * Math.sin(-(a + j * Math.PI / 3))]])}L${ecken([[x - 24 * Math.cos(a + j * Math.PI / 3), BY + 56 - 24 * Math.sin(-(a + j * Math.PI / 3))]])}`).join(""), 3.5) + ring(x, BY + 56, 7, INK, 0); };
    let s = "";
    /* Leine mit allen Zetteln, die schon früher abgeschrieben wurden */
    const durch = x => LEINE + 46 * Math.sin(Math.PI * klemme((x + 480) / 2880)), Z = 1610, neuDa = f >= HANG;
    s += strich(kurve(Array.from({ length: 13 }, (_, i) => [-480 + i * 240, durch(-480 + i * 240)])), 5) + Array.from({ length: 11 }, (_, i) => -350 + i * 196).filter(x => x < Z - 60).map((x, i) => gedreht(x, durch(x), 3 * Math.sin(f * 0.05 + i * 1.7), bei(0, 66, etikett()) + kiste(-7, -12, 14, 44, INK, 3))).join("");
    if (neuDa) s += gedreht(Z, durch(Z), feder(f - HANG, 13, 0.32, 16), bei(0, 66, etikett(true)) + kiste(-7, -12, 14, 44, INK, 3));
    /* Band und Pakete laufen gleichmäßig */
    s += [...Array(12)].map((_, i) => rund(-560 + i * 270, i)).join("") + kiste(-900, BY, 3800, 24, INK) + strich([...Array(44)].map((_, i) => { const x = -900 + ganz(i * 90 + f * V, 3960); return `M${x},${BY + 12}h34`; }).join(""), 5, WEISS) + kiste(-900, BY + 92, 3800, 28) + [-300, 420, 1140, 1860].map(x => kiste(x - 22, BY + 120, 44, 700)).join("");
    const heb = f < HEBT ? 0 : 330 * sanft(lin(f, HEBT, 22)) * (1 - sanft(lin(f, SENKT, 26))), ruck = f < STEHT ? 0 : 5 * Math.abs(feder(f - STEHT, 1, 0.8, 4)), px = ort(f), im = f >= FASST && f < STEHT + 4;
    for (let i = -7; i < 6; i++) if (i) { const x = px + i * AB; if (x > -900 && x < 2900) s += bei(x, BY - (i === -2 ? 210 * sanft(lin(f, NEU, 20)) : 0), paket(i === -1 || i === -2 ? GESICHT.miene(-10, -PH + 122, 0.92, (i === -1 ? nachbar : naechstes)(f), { ab: 34, w: 4.8 }) : "", Math.abs(i))); }
    const druck = f >= DRUCK && f < WEG ? 1 : 0, w = im && heb > 4 ? 2.2 * Math.sin((f - HEBT) * 0.16) * Math.min(1, heb / 200) : 0;
    const eigen = GESICHT.miene(-10, -PH + 122, 0.92, seh(f), { ab: 34, w: 4.8 });
    /* Paket am Griff: oben offene Lasche, die Finger liegen davor */
    s += gedreht(px, BY - heb + ruck, w, paket(eigen, 0));
    /* zweite Hand mit dem leeren Zettel: drückt ihn auf das Etikett und nimmt die Abschrift mit zur Leine */
    if (f > 56 && f < HANG + 34) {
      const ziel = [px + 56, BY - heb - 58], a = f < DRUCK ? sanft(lin(f, 58, DRUCK - 58)) : 1, r = [2350, 340]; let q = [mische(r[0], ziel[0], a), mische(r[1], ziel[1], a)];
      if (f >= WEG) { const u = sanft(lin(f, WEG, 24)), v = sanft(lin(f, 138, HANG - 138)); q = [mische(ort(WEG) + 56, 1560, u), mische(BY - 330 - 58, 250, u)]; q = [mische(q[0], Z, v), mische(q[1], durch(Z) + 66, v)]; }
      const los = f < HANG ? 0 : sanft(lin(f, HANG + 2, 30)), h = [q[0] + 1300 * los, q[1] - 40 * los], kopie = f >= WEG;
      if (f < HANG) s += bei(q[0], q[1], (kopie ? etikett(true) : kiste(-72, -44, 144, 88, WEISS, 4)));
      s += bei(h[0] + 78, h[1] + 4, S.k.ganz);
      if (druck) s += schlag(f - DRUCK, ziel[0], ziel[1], 92, 9, 0, PI2, 34, 6);
    }
    /* Hand von oben */
    { const an = sanft(lin(f, 8, FASST - 8)), ab = sanft(lin(f, STEHT + 5, 28)), y = BY - heb - PH - 66 - 900 * (1 - an) - 900 * ab, x = px + (f < STEHT ? 0 : 0); if (f > 6 && f < STEHT + 34) s += gedreht(x - 6, y + ruck, w, f < FASST - 3 || f > STEHT + 5 ? S.o : S.g); }
    /* und schon das nächste */
    if (f > NEU - 30) { const u = sanft(lin(f, NEU - 30, 26)); s += bei(px - 2 * AB - 6, BY - PH - 66 - 1100 * (1 - u) - 210 * sanft(lin(f, NEU, 20)), f < NEU - 3 ? S.o : S.g); }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1003 Zapfhahn am Baum ---------------------------------------------- */
const p100zapf = (() => {
  const B = 900, SX = 700, HX = 936, HY = 560, TAKT = 13, VOLL = 74, WECHSEL = 82, NEU = 112, G = 3.6, FX = 1122;
  const RISSE = [[-128, -300, 300, 7], [-96, 120, 330, 5], [-120, 520, 250, 6], [-20, -140, 260, 4], [10, 210, 330, 7], [-34, 610, 210, 5], [62, -330, 290, 5], [84, 60, 260, 4], [70, 400, 380, 6], [122, -120, 240, 5], [126, 250, 200, 4], [118, 560, 250, 6]];
  const stamm = [[SX - 210, -420], [SX - 172, -100], [SX - 164, 320], [SX - 178, 640], [SX - 236, 820], [SX - 400, 912], [SX - 250, 902], [SX - 120, 928], [SX + 20, 906], [SX + 150, 930], [SX + 270, 900], [SX + 400, 906], [SX + 232, 812], [SX + 176, 640], [SX + 164, 320], [SX + 176, -100], [SX + 220, -420]];
  const krone = (() => { const l = [], n = 17; for (let i = 0; i < n; i++) { const a = i * PI2 / n + 0.2; l.push([SX + 980 * Math.cos(a), -900 + 640 * Math.sin(a), 270 + 60 * zufall(i)]); } return l; })();
  const laub = krone.map(([x, y, r]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"/>`).join("");
  /* Glas mit dickem Boden: Rand und Spiegel als Ellipsen, die Wand leicht geschwungen */
  const LAUB = Array.from({ length: 34 }, (_, i) => { const a = i * 2.399 + 0.5, r = Math.sqrt((i + 1) / 35); return [Math.round(960 * r * Math.cos(a)), Math.round(-930 + 560 * r * Math.sin(a)), Math.round(50 * zufall(i + 7) - 25), r1(0.9 + 0.5 * zufall(i + 31))]; }).filter(([x, y]) => Math.abs(x) > 470 || y < -960);
  const glas = (fuell, u) => { const h = 14 + 106 * u, b = y => 40 + 17 * Math.pow(y / 150, 1.5), rand = `<ellipse cx="0" cy="-150" rx="57" ry="9" fill="none" stroke="${INK}" stroke-width="${r1(3.5 * Q)}"/>`; return form("M-57,-150C-52,-100 -42,-50 -40,-8Q-38,4 0,5Q38,4 40,-8C42,-50 52,-100 57,-150A57,9 0 0 1 -57,-150Z", WEISS, 4.5) + (u > 0 ? form(`M${r1(-b(h))},${r1(-h)}C${r1(-b(h * 0.66))},${r1(-h * 0.66)} -40,-40 -38,-14Q0,-6 38,-14C40,-40 ${r1(b(h * 0.66))},${r1(-h * 0.66)} ${r1(b(h))},${r1(-h)}Z`, fuell, 3) + `<ellipse cx="0" cy="${r1(-h)}" rx="${r1(b(h))}" ry="7" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(3 * Q)}"/>` : strich("M-38,-14Q0,-6 38,-14", 3)) + rand + strich("M-43,-128C-39,-100 -34,-74 -31,-46", 3.5); };
  const stumpf = () => form(`M${HX - 96},${B - 92}C${HX - 92},${B - 50} ${HX - 94},${B - 10} ${HX - 122},${B + 22}Q${HX - 70},${B + 20} ${HX - 44},${B + 34}Q${HX + 4},${B + 22} ${HX + 50},${B + 36}Q${HX + 84},${B + 20} ${HX + 124},${B + 20}C${HX + 96},${B - 10} ${HX + 93},${B - 50} ${HX + 96},${B - 92}Z`) + strich(`M${HX - 66},${B - 62}q8,36 -4,66M${HX - 14},${B - 58}q-7,30 2,58M${HX + 34},${B - 60}q8,40 0,72M${HX + 70},${B - 58}q-5,22 4,44`, 3.5) + `<ellipse cx="${HX}" cy="${B - 92}" rx="96" ry="20" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/><ellipse cx="${HX}" cy="${B - 92}" rx="66" ry="12.5" fill="none" stroke="${INK}" stroke-width="${r1(3 * Q)}"/><ellipse cx="${HX + 4}" cy="${B - 91}" rx="36" ry="6" fill="none" stroke="${INK}" stroke-width="${r1(2.6 * Q)}"/>`;
  const GL = Array.from({ length: 11 }, (_, i) => [1500 + i * 150, B + 6 + (i % 2) * 34]);
  return film("p100z", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [930, 640, 2.5]], [66, [940, 640, 2.4]], [104, [1010, 640, 1.5]], [150, [1120, 560, 1.12]], [208, [1300, -410, 0.375]], [262, [1310, -420, 0.37]]]); sicht(k);
    let s = "";
    /* Krone: ein Umriss um viele Ballen, dahinter die Äste */
    s += `<g fill="${WEISS}" stroke="${INK}" stroke-width="${r1(11 * Q)}">${laub}</g><g fill="${WEISS}">${laub}<ellipse cx="${SX}" cy="-900" rx="960" ry="620"/></g>`;
    /* Laub: Büschel aus Bögen und einzelne Blätter, gestreut statt gereiht */
    s += LAUB.map(([x, y, w, g], i) => i % 3 ? bei(SX + x, y, strich("M-60,14q14,-40 46,-30q10,-30 44,-18q26,-14 40,18", 5), ` rotate(${w}) scale(${g})`) : bei(SX + x, y, form("M0,0C12,-34 44,-44 78,-36C66,-4 38,14 0,0Z", WEISS, 5) + strich("M0,0L48,-22", 4), ` rotate(${w}) scale(${g})`)).join("");
    s += steg(120, 3100, B - 50, B + 86, 70, 30);
    s += form(`M${SX - 210},-420C${SX - 230},-560 ${SX - 420},-610 ${SX - 540},-800C${SX - 450},-720 ${SX - 420},-700 ${SX - 372},-694C${SX - 384},-760 ${SX - 380},-800 ${SX - 366},-860C${SX - 346},-770 ${SX - 330},-690 ${SX - 268},-650C${SX - 210},-620 ${SX - 140},-600 ${SX - 92},-566C${SX - 70},-680 ${SX - 96},-790 ${SX - 40},-960C${SX - 30},-860 ${SX - 24},-800 ${SX + 6},-760C${SX + 20},-820 ${SX + 50},-860 ${SX + 90},-890C${SX + 54},-800 ${SX + 40},-690 ${SX + 76},-580C${SX + 180},-640 ${SX + 280},-690 ${SX + 350},-850C${SX + 352},-790 ${SX + 350},-760 ${SX + 342},-726C${SX + 400},-740 ${SX + 440},-770 ${SX + 500},-830C${SX + 440},-660 ${SX + 250},-580 ${SX + 220},-420Z`);
    s += form(kurve(stamm) + "Z") + ohne(SX - 206, -432, 422, 26, WEISS);
    /* Rinde: Schuppen, die auslaufen, zum Fuß hin auseinander; Astloch mit Wulst */
    s += RISSE.map(([x, y, l, w], i) => { const b = i % 2 ? 1 : -1, u = SX + x * (y + l > 700 ? 1.06 : 1); return `<path d="M${u},${y}C${u + b * 16},${y + l * 0.3} ${u - b * 12},${y + l * 0.62} ${u + b * 5},${y + l}C${u - b * 4 - b * w},${y + l * 0.64} ${u + b * 16 + b * w},${y + l * 0.34} ${u},${y}Z" fill="${INK}" stroke="${INK}" stroke-width="${r1(2 * Q)}" stroke-linejoin="round"/>` + strich(`M${u + b * 22},${y + l * 0.2}q${b * 9},${r1(l * 0.16)} ${-b * 1},${r1(l * 0.34)}`, 3); }).join("");
    s += form(`M${SX - 66},372C${SX - 108},376 ${SX - 112},494 ${SX - 68},502C${SX - 22},498 ${SX - 24},378 ${SX - 66},372Z`, WEISS, 4) + `<path d="M${SX - 68},394C${SX - 92},400 ${SX - 92},476 ${SX - 66},482C${SX - 44},474 ${SX - 42},402 ${SX - 68},394Z" fill="${INK}"/>`;
    s += strich([[-330, 0], [-296, 1], [300, 0], [336, 1]].map(([x, q]) => `M${SX + x},${B + 6 + q * 12}q-4,-26 -16,-38M${SX + x},${B + 6 + q * 12}q0,-30 4,-48M${SX + x},${B + 6 + q * 12}q6,-22 20,-32`).join(""), 4);
    /* Hahn: steckt im Stamm, grüner Griff */
    s += form(`M${SX + 156},${HY - 40}Q${SX + 190},${HY - 34} ${SX + 190},${HY}Q${SX + 190},${HY + 34} ${SX + 156},${HY + 40}Z`, INK, 4) + form(`M${SX + 188},${HY - 15}C${SX + 206},${HY - 15} ${SX + 206},${HY - 24} ${HX - 58 - 22},${HY - 24}H${HX - 38}C${HX - 28},${HY - 17} ${HX - 20},${HY - 17} ${HX - 10},${HY - 15}C${HX + 14},${HY - 8} ${HX + 20},${HY + 10} ${HX + 20},${HY + 36}H${HX + 25}V${HY + 50}H${HX - 25}V${HY + 36}H${HX - 19}C${HX - 19},${HY + 22} ${HX - 26},${HY + 17} ${HX - 40},${HY + 19}C${HX - 52},${HY + 26} ${HX - 68},${HY + 26} ${HX - 80},${HY + 18}C${SX + 206},${HY + 14} ${SX + 200},${HY + 15} ${SX + 188},${HY + 15}Z`, WEISS, 4.5) + strich(`M${HX - 19},${HY + 36}H${HX + 20}`, 3) + form(`M${HX - 69},${HY - 24}L${HX - 65},${HY - 54}H${HX - 53}L${HX - 49},${HY - 24}Z`, INK, 3) + form(`M${HX - 104},${HY - 70}C${HX - 90},${HY - 78} ${HX - 74},${HY - 72} ${HX - 59},${HY - 72}C${HX - 44},${HY - 72} ${HX - 28},${HY - 78} ${HX - 14},${HY - 70}C${HX - 12},${HY - 56} ${HX - 34},${HY - 54} ${HX - 59},${HY - 52}C${HX - 84},${HY - 54} ${HX - 106},${HY - 56} ${HX - 104},${HY - 70}Z`, GRUEN, 4.5);
    /* Tropfen: alle 13 Bilder einer, der Pegel springt mit jedem */
    const n = f % TAKT, nr = Math.floor(f / TAKT), aus = [HX, HY + 52], offen = f < WECHSEL + 6 || f > NEU - 8, pegel = (von, m) => klemme((Math.floor((f - von) / TAKT + 0.35)) / m);
    const stand1 = Math.min(1, 0.34 + 0.11 * Math.floor((f + 4) / TAKT)), stand2 = Math.min(0.6, 0.12 * Math.max(0, Math.floor((f + 4 - NEU) / TAKT)));
    const wartet = f < WECHSEL + 6 ? stand1 : stand2, ty = B - 92 - 118 * wartet;
    s += stumpf();
    if (n < 6) s += form(`M${aus[0]},${aus[1] - 4}q${-4 - n * 1.6},${8 + n * 2.6} 0,${12 + n * 3.4}q${4 + n * 1.6},${-3.4 - n * 0.8} 0,${-12 - n * 3.4}Z`, R, 3.5);
    /* Figur: tauscht volle Gläser gegen leere, schaut nach oben, ob dem Baum etwas fehlt */
    const u1 = sanft(lin(f, WECHSEL - 8, 9)), weg1 = sanft(lin(f, WECHSEL + 2, 13)), reicht = sanft(lin(f, NEU - 16, 12)), los = sanft(lin(f, NEU, 9));
    let P = spiel(f, { wer: "schiebermuetze", x: FX + 420, y: B + 34, g: G, blick: 270, saat: 5 }, [[34, "geh", FX, { dauer: 38 }]]); if (f >= NEU + 8) { const t = tritt(f, NEU + 8, 18, FX, FX + 104, B + 34, G, 270); P.x = t.x; P.beine = t.beine; }
    P = { ...P, ...miene(f, [[0, "ruhig", { mund: "laecheln" }], [WECHSEL + 14, "froh", { augen: "punkt" }], [NEU + 8, "sorge", { seh: [-0.5, -1], mund: "schief" }], [196, "ratlos", { seh: [-0.4, -1], mund: "ruhig" }], [226, "froh"]]) };
    const g1 = [mische(HX, P.x - 88, weg1), mische(B - 92, B - 78, weg1) - 60 * Math.sin(Math.PI * weg1)], trag = [P.x - 46, B + 34 - 27 * G + 62], g2 = [mische(trag[0], HX, reicht), mische(trag[1], B - 92, reicht) - 70 * Math.sin(Math.PI * reicht)];
    const kopfhoch = sanft(lin(f, NEU + 6, 12)); if (kopfhoch) P.kopf = { neig: -12 * kopfhoch, dy: 0 };
    const haelt1 = f >= WECHSEL, glasHand = haelt1 ? g1 : [HX, B - 92];
    P.arme = [greif([glasHand[0] + 46, glasHand[1] - 70], u1 * (f < 176 ? 1 : 1), { hand: "faust", haelt: haelt1 }), greif([g2[0] + 48, g2[1] - 62], 1 - los, { hand: "faust", haelt: f < NEU })];
    if (!haelt1) s += bei(HX, B - 92, glas(R, stand1));
    if (n >= 6 && offen) { const y = aus[1] + 12 + 2.6 * (n - 6) ** 2 * 1.9; if (y < ty - 14) s += form(`M${aus[0]},${r1(y - 14)}q-13,20 0,26q13,-6 0,-26Z`, R, 3.5); }
    if (n < 6 && nr && (f < WECHSEL || f > NEU)) s += schlag(n, HX, ty, 14, 3, -2.3, -0.8, 12, 4);
    if (f >= NEU) s += bei(HX, B - 92, glas(R, stand2));
    /* die Reihe der vollen Gläser hinter der Figur */
    s += GL.map(([x, y]) => bei(x, y + 22, glas(R, 1))).join("");
    const voll = haelt1 ? bei(g1[0], g1[1], glas(R, 1)) : "", leer = f < NEU ? bei(g2[0], g2[1], glas(R, 0)) : ""; P.hinten = voll; P.ding = leer; /* das leere Glas bringt die Figur mit: nahe Hand; das volle nimmt die ferne */
    s += stelle(P).svg;
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1004 Windrad und Fenster -------------------------------------------- */
const p100kabel = (() => {
  const B = 900, G = 3.5, MX = 420, LOS = 30, AN = 146, STADT = 3280, FX = 3700, FY = 330, ZX = 3350;
  const haus_ = (x, b, h, sp, z, i) => {
    let s = kiste(x, B - 30 - h, b, h, i % 3 === 1 ? INK : WEISS, 5) + (i % 2 ? kiste(x + b * 0.3, B - 30 - h - 44, b * 0.26, 44, WEISS, 5) : ""); const fb = b / sp, fh = 116;
    for (let q = 0; q < z; q++) for (let p = 0; p < sp; p++) { const X = x + p * fb + fb * 0.22, Y = B - 30 - h + 46 + q * fh; if (Math.abs(X - FX) < 30 && Math.abs(Y - FY) < 40) continue; s += kiste(X, Y, fb * 0.56, 66, i % 3 === 1 ? "url(#p100kd)" : INK, 4); }
    return s;
  };
  /* Felder als einzelne Schollen mit verschiedenen Mustern */
  const feld_ = (x, b, art, R) => {
    const o = [[x + 60, B - 96], [x + b + 60, B - 96], [x + b, B + 40], [x, B + 40]], q = (u, v) => [mische(mische(o[0][0], o[1][0], u), mische(o[3][0], o[2][0], u), v), mische(o[0][1], o[3][1], v)]; let s = eck([o[3], o[2], [o[2][0], o[2][1] + 26], [o[3][0], o[3][1] + 26]]) + eck(o, art === 1 ? R : WEISS), d = "";
    if (art === 0) for (let i = 1; i < 11; i++) d += zieh([q(i / 11, 0), q(i / 11, 1)]);
    if (art === 2) for (let v = 0; v < 3; v++) for (let i = 0; i < 9; i++) { const [a, c] = q((i + 0.5 + (v % 2) * 0.4) / 10, 0.14 + v * 0.24); d += `M${r1(a)},${r1(c)}q-4,-16 -16,-20M${r1(a)},${r1(c)}v-26M${r1(a)},${r1(c)}q4,-16 16,-20`; }
    if (art === 3) for (let i = 1; i < 5; i++) d += zieh([q(0, i / 5), q(1, i / 5)]);
    s += strich(d, 3.6);
    if (art === 1) s += [[0.26, 0.2], [0.6, 0.12], [0.82, 0.3]].map(([u, v]) => { const [a, c] = q(u, v); return ring(a, c - 34, 38, WEISS, 5) + strich(`M${r1(a)},${r1(c - 34)}m-22,0a22,22 0 1 1 22,22m-10,-22a10,10 0 1 1 10,10`, 3.4); }).join("");
    if (art === 3) s += [[0.2, 0.02], [0.75, 0.05]].map(([u, v]) => { const [a, c] = q(u, v); return strich(`M${r1(a)},${r1(c)}v-90`, 11) + ring(a, c - 130, 62, WEISS, 5) + strich(`M${r1(a - 26)},${r1(c - 138)}q12,-14 26,0M${r1(a + 4)},${r1(c - 112)}q12,-14 26,0`, 3.4); }).join("");
    return s;
  };
  const FELDER = [[900, 540, 0], [1480, 600, 1], [2120, 520, 2], [2680, 540, 3]];
  const KABEL = [[MX, B + 6], [MX + 120, B + 24], [MX + 330, B + 16], [900, B + 26], [1300, B + 16], [1700, B + 28], [2150, B + 16], [2600, B + 26], [3000, B + 18], [3240, B + 24], [ZX + 160, B + 16], [3560, B + 8], [3590, B - 40]];
  const kabelY = x => { for (let i = 1; i < KABEL.length; i++) if (x < KABEL[i][0]) { const u = (x - KABEL[i - 1][0]) / (KABEL[i][0] - KABEL[i - 1][0]); return mische(KABEL[i - 1][1], KABEL[i][1], sanft(u)); } return B; };
  return film("p100k", 268, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [620, 560, 1.12]], [LOS, [660, 570, 1.12]], [84, [1750, 560, 0.8]], [AN, [3380, 560, 0.95]], [172, [3600, 420, 1.5]], [198, [3660, 400, 1.7]], [240, [2370, 330, 0.41]], [264, [2370, 330, 0.405]]]); sicht(k);
    let s = "";
    s += NATUR.wolke(1000, 150, 420, { form: 0, strich: 5 * Q }) + NATUR.wolke(2250, 60, 520, { form: 1, strich: 5 * Q }) + NATUR.wolke(3000, 230, 360, { form: 2, strich: 5 * Q }) + NATUR.wolke(150, -130, 460, { form: 2, strich: 5 * Q });
    /* Vorgarten mit Haus und kleinem Windrad */
    s += steg(20, 860, B - 60, B + 60, 40, 26) + kiste(70, 560, 250, B - 50 - 560) + form("M36,570L195,410L354,570Z", INK) + kiste(110, 640, 70, 80, WEISS, 4) + strich("M145,640V720M110,680H180", 3.4) + kiste(226, 690, 66, B - 50 - 690, INK, 4);
    s += [600, 660, 720, 780].map(x => form(`M${x - 14},${B - 30}V${B - 104}L${x},${B - 124}L${x + 14},${B - 104}V${B - 30}Z`, WEISS, 4)).join("") + strich(`M576,${B - 82}H804M576,${B - 54}H804`, 6);
    /* Stadt: alle Fenster dunkel, eines leuchtet */
    s += steg(STADT - 40, 4560, B - 60, B + 60, 40, 26);
    s += [[4210, 260, 520, 3, 4, 2], [3990, 200, 760, 2, 6, 1], [ZX - 20, 190, 560, 2, 4, 3], [3590, 330, 680, 3, 5, 4], [4400, 160, 360, 2, 2, 1]].map(([x, b, h, sp, z, i]) => haus_(x, b, h, sp, z, i)).join("");
    /* Kabel */
    const hand = f > LOS - 14 && f < AN + 6 ? sanft(lin(f, LOS - 14, 10)) * (1 - sanft(lin(f, AN - 4, 8))) : 0;
    let P = spiel(f, { wer: "kurz", x: MX + 150, y: B + 36, g: G, blick: 250, saat: 6, ...MIENE.ruhig }, [[10, 9, { blick: 90 }], [LOS, "geh", ZX, { dauer: AN - LOS, lauf: true }]]);
    const hx = P.x + 60, hy = B + 36 - 34 * G, pfad = []; for (let x = MX; x <= 3560; x += 26) { const d = Math.abs(x - hx), y0 = kabelY(x), u = d < 190 ? (1 - d / 190) ** 1.6 : 0; pfad.push([x, mische(y0, hy + 8, u * hand)]); }
    s += FELDER.map(q => feld_(...q, R)).join("");
    /* Windrad */
    const w = f * 7.5 + 40 * haus(lin(f, 200, 40)) * 3, turm = [MX, 520];
    s += form(`M${MX - 9},${turm[1]}L${MX - 15},${B + 6}H${MX + 15}L${MX + 9},${turm[1]}Z`) + kiste(MX - 34, B - 14, 68, 26, INK, 4) + [0, 120, 240].map(a => gedreht(turm[0], turm[1], a + w, form("M-7,-8C-26,-60 -20,-150 0,-186C10,-140 12,-60 7,-8Z"))).join("") + ring(turm[0], turm[1], 17, INK);
    const kab = zieh(pfad) + `L3588,${B - 10}V${FY + 96}H${FX - 8}`; s += strich(kab, 11);
    /* Das eine Fenster */
    { const flack = 1, lx = FX, ly = FY; s += kiste(lx - 12, ly - 12, 148, 124, WEISS, 5) + `<clipPath id="p100kf"><rect x="${lx}" y="${ly}" width="124" height="100"/></clipPath>` + ohne(lx, ly, 124, 100, WEISS);
      const lese = { wer: "runde-brille", x: lx + 90, y: ly + 178, g: 1.75, blick: f > 206 ? 0 : 300, lid: f > 206 && f < 212 ? 0 : MENSCH.lid(f, 9), ...miene(f, [[0, "ruhig", { seh: [-0.6, 0.8] }], [186, "froh", { augen: "punkt" }]]), arme: [{}, {}] };
      lese.blick = mische(300, 330, sanft(lin(f, 182, 8))); lese.vorn = form(`M${lx + 6},${ly + 98}L${lx + 14},${ly + 66}L${lx + 38},${ly + 74}L${lx + 60},${ly + 64}L${lx + 58},${ly + 98}Z`, WEISS, 3.4) + strich(`M${lx + 38},${ly + 74}V${ly + 98}`, 3);
      s += `<g clip-path="url(#p100kf)">${stelle(lese).svg}</g>` + strich(`M${lx + 32},${ly}V${ly + 14}`, 4) + form(`M${lx + 10},${ly + 36}L${lx + 22},${ly + 12}H${lx + 42}L${lx + 54},${ly + 36}Z`, GRUEN, 4) + `<rect x="${lx}" y="${ly}" width="124" height="100" fill="none" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>`;
      s += strahlen(lx + 62, ly + 50, 104, 104 + 34 + 6 * Math.sin(f * 0.2), 16, 8, 0.1).replace(INK, WEISS); }
    /* Figur mit dem Kabel in der Hand */
    if (hand > 0) P.arme = [P.arme && P.arme[0] || {}, greif([hx, hy], hand, { hand: "faust", haelt: true }, (P.arme || [])[1])];
    Object.assign(P, miene(f, [[0, "ratlos", { seh: [0.4, -1] }], [22, "ruhig", { mund: "laecheln" }], [AN + 4, "staunt", { seh: [0.6, -1] }], [178, "froh", { augen: "punkt", seh: [0.6, -1] }]]));
    if (f > AN + 4) { const u = sanft(lin(f, AN + 4, 10)); P.kopf = { neig: -14 * u, dy: 0 }; const z = sanft(lin(f, AN + 14, 10)); P.arme = [{}, greif([P.x + 82, B + 36 - 82 * G], z, { hand: "zeigen" })]; }
    s += stelle(P).svg;
    return kamera(cx, cy, k, s);
  }, `<defs><pattern id="p100kd" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6"/><circle cx="3" cy="3" r="1.1" fill="#fff"/></pattern></defs>`);
})();
/* ---- 1005 Höflicher Trichter -------------------------------------------- */
const p100trichter = (() => {
  const B = 930, PY = 770, FX = 560, G = 4.4, TX = 1060, HALS = 640, RAND = 392, W1 = [16, 28], W2 = [70, 82], W3 = [122, 136], BUECK = 176, GIBT = 194, DANK = 226;
  const seh = GESICHT.mime(["ruhig", { bx: -0.9, by: -0.2 }], [[W1[1] - 6, 5, ["staunt", { bx: -0.1, by: -1, mo: 0.5 }]], [W1[1] + 3, 6, ["selig"]], [46, 7, ["froh", { bx: -0.9, by: -0.1 }]], [W2[1] - 6, 5, ["staunt", { bx: -0.1, by: -1, mo: 0.5 }]], [W2[1] + 3, 6, ["selig"]], [100, 7, ["froh", { bx: -0.9, by: -0.1 }]], [W3[1] - 5, 5, ["angst", { bx: 0, by: -1 }]], [146, 5, ["kneift"]], [166, 7, ["verlegen", { rot: 0, bx: 0, by: -1 }]], [BUECK + 6, 8, ["froh", { bx: -1, by: 0 }]], [GIBT + 8, 8, ["selig"]], [DANK + 2, 8, ["froh", { bx: -0.9, by: 0 }]]], 3);
  const klotz = (g = 46) => kiste(-g, -2 * g, 2 * g, 2 * g, WEISS, 5) + strich(`M${-g * 0.5},${-g * 1.5}H${g * 0.5}M${-g * 0.5},${-g}H${g * 0.5}M${-g * 0.5},${-g * 0.5}H${g * 0.2}`, 4);
  const stern = () => form("M-78,-150H-26V-190H34V-150H86V-92H122V-40H86V0H30V34H-30V0H-78V-46H-116V-104H-78Z", INK) + form("M-52,-124H60V-26H-52Z", WEISS, 4) + strich("M-30,-98H38M-30,-74H38M-30,-50H10", 4.5) + ohne(-30, -190 + 8, 56, 14, GRUEN) + strich("M-26,-168H34", 4);
  return film("p100t", 266, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [900, 610, 1.12]], [60, [960, 620, 1.12]], [W3[0], [930, 600, 1.16]], [150, [1010, 520, 1.6]], [170, [980, 530, 1.5]], [GIBT + 4, [860, 560, 1.3]], [256, [880, 590, 1.18]]]); sicht(k);
    /* Verbeugung: der Kelch dreht sich um den Balg am Hals */
    const beugt = 34 * sanft(lin(f, BUECK, 14)) * (1 - sanft(lin(f, GIBT + 6, 18))) + 15 * Math.sin(Math.PI * sanft(lin(f, DANK, 20))), wackelt = f > W3[1] && f < 168 ? 2.6 * Math.sin((f - W3[1]) * 0.9) * lin(f, W3[1], 8) : 0, w = -beugt + wackelt;
    /* Gestell und Rohr neigen sich mit: Die Füße stehen, die Streben kippen aus dem Boden, der Hals wandert, der Kelch dreht sich dort weiter */
    const kippt = Math.tan(w * 0.42 * Math.PI / 180), neigt = ([x, y]) => [x - (B - y) * -kippt, y], NX = neigt([TX, HALS])[0];
    const um = ([x, y]) => { const a = w * Math.PI / 180, dx = x - TX, dy = y - HALS; return [NX + dx * Math.cos(a) - dy * Math.sin(a), HALS + dx * Math.sin(a) + dy * Math.cos(a)]; };
    /* Schlucken: eine Beule läuft den Kelch und das Rohr hinunter */
    const beule = [W1[1], W2[1]].map(t => lin(f, t + 2, 22)).find(u => u > 0 && u < 1) || 0, drueckt = f > 140 && f < 166 ? 14 * Math.abs(Math.sin((f - 140) * 0.24)) : 0;
    let s = steg(90, 1840, B - 40, B + 46, 40, 22);
    s += kiste(FX - 150, PY - 8, 290, B - PY + 8) + strich(`M${FX - 150},${PY + 62}H${FX + 140}`, 4) + kiste(FX - 170, PY - 30, 330, 24, INK, 4);
    /* Kiste mit dem, was durchgeht */
    const KX = 1480, fertig = [W1[1] + 34, W2[1] + 34];
    const rohr = [um([TX, HALS + 24]), um([TX, HALS + 62]).map((v, i) => i ? v : mische(v, neigt([TX, 700])[0], 0.3)), [mische(TX, neigt([TX, 760])[0], 0.8), 760], [TX + 40 + 110 * kippt, 800], [TX + 130, 800], [TX + 270, 800], [KX - 96, 804]];
    s += kiste(KX - 130, B - 132, 300, 146) + [KX - 90, KX - 10, KX + 72].map((x, i) => i < 1 ? bei(x + 10, B - 126, klotz(38)) : "").join("");
    fertig.forEach((t, i) => { const u = lin(f, t - 6, 8); if (u > 0) s += bei(mische(KX - 74, KX + 10 + i * 82, u), mische(812, B - 126, u * u) + (u >= 1 ? 6 * Math.abs(feder(f - t - 2, 1, 0.9, 4)) : 0), klotz(38)); });
    s += kiste(KX - 130, B - 116, 300, 146) + strich(`M${KX - 130},${B - 66}H${KX + 170}M${KX - 130},${B - 18}H${KX + 170}`, 3.5);
    const strebe = (x, y, b, h) => eck([[x, y], [x + b, y], [x + b, y + h], [x, y + h]].map(neigt));
    s += [-190, 190].map(d => strebe(TX + d - 13, HALS - 60, 26, B - HALS + 60)).join("") + strebe(TX - 204, HALS + 40, 408, 24);
    const d = kurve(rohr); s += strich(d, 74) + strich(d, 64, WEISS);
    if (beule > 0.35) { const v = (beule - 0.35) / 0.65, i = Math.min(5, Math.floor(v * 6)), q = punkt(rohr[i], rohr[i + 1], v * 6 - i); s += ring(q[0], q[1], 50) + ohne(q[0] - 1, q[1] - 1, 2, 2, WEISS) + strich(d, 60, WEISS) + `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(47.5)}" fill="${WEISS}"/>`; }
    s += kiste(KX - 118, 762, 26, 84, INK, 4);
    /* Klotz im Kelch */
    const flug = (t, a, b, hoch) => { const u = lin(f, t[0], t[1] - t[0]); return [mische(a[0], b[0], u), mische(a[1], b[1], u) - 4 * hoch * u * (1 - u)]; };
    const start = [FX + 104, PY - 250], maul = [TX, RAND + 40];
    let hinten = "", inHand = "", hx = null;
    const wurf = [[W1, 46], [W2, 46]].map(([t, g]) => { if (f < t[0] || f > t[1] + 5) return ""; const q = f < t[1] ? flug(t, start, maul, 150) : [maul[0], maul[1] + (f - t[1]) * 26]; return gedreht(q[0], q[1], (f - t[0]) * 14, bei(0, g, klotz(g))); }).join("");
    let gross = "";
    if (f >= W3[0]) {
      if (f < W3[1]) { const q = flug(W3, start, [TX, RAND + 34], 170); gross = gedreht(q[0], q[1], 30 * lin(f, W3[0], 14) - 30, stern()); }
      else if (f < GIBT) { const u = sanft(lin(f, BUECK + 5, GIBT - BUECK - 5)), q = um([TX - 236 * u, RAND + 34 - 24 * u + 10 * Math.abs(feder(f - W3[1], 1, 0.9, 5)) - drueckt * 0.4]); gross = gedreht(q[0], q[1], w * 0.6 * (1 - u) + (f - W3[1] < 30 ? feder(f - W3[1], 7, 0.8, 6) : 0), stern()); }
    }
    /* Kelch mit Gesicht */
    const dick = beule > 0 && beule < 0.4 ? 22 * Math.sin(Math.PI * beule / 0.4) : 0, backe = drueckt * 1.4;
    const kelchH = `<ellipse cx="0" cy="${RAND - HALS}" rx="262" ry="44" fill="${INK}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>`;
    const kelchV = form(`M-262,${RAND - HALS}Q${-190 - backe - dick},${-120} ${-52 - dick * 0.5},0H${52 + dick * 0.5}Q${190 + backe + dick},-120 262,${RAND - HALS}A262,44 0 0 1 -262,${RAND - HALS}Z`) + strich(`M-262,${RAND - HALS}A262,44 0 0 0 262,${RAND - HALS}`, 13) + GESICHT.miene(0, -146, 1.32, seh(f), { ab: 38, w: 5.4 });
    s += gedreht(NX, HALS, w, kelchH) + wurf + (f < GIBT - 9 ? gross : "") + gedreht(NX, HALS, w, kelchV) + (f >= GIBT - 9 ? gross : "");
    s += [0, 1, 2].map(i => gedreht(...um([TX, HALS + i * 13]), w, kiste(-58 + i * 5, -6, 116 - i * 10, 13, INK, 4))).join("");
    /* Figur auf dem Podest: wirft, wartet, bekommt zurück */
    const P0 = { wer: "seitenscheitel", x: FX, y: PY - 20, g: G, blick: 90, saat: 6 }; let P = { ...P0, lid: f > 250 ? 0 : MENSCH.lid(f, 6), ...miene(f, [[0, "ruhig", { mund: "laecheln" }], [W1[1], "froh", { augen: "punkt" }], [W2[1], "froh", { augen: "punkt" }], [W3[1] + 2, "staunt"], [150, "sorge"], [BUECK + 4, "ruhig"], [GIBT + 4, "ratlos", { seh: [0.6, 0.6] }], [DANK + 8, "ruhig", { mund: "schief" }]]), beine: fussstand(FX, PY - 20, G, 90), arme: [{}, {}] };
    const holt = [[-6, W1], [44, W2], [94, W3]].find(([a, t]) => f >= a && f < t[1] + 6);
    if (holt) {
      const [a, t] = holt, u = sanft(lin(f, a + 6, 12)), wf = sanft(lin(f, t[0] - 4, 8)), r = sanft(lin(f, t[0] + 3, 10)), dritt = t === W3, g = dritt ? 0 : 46, tief = [FX + 116, PY - 100], h = [mische(tief[0], start[0], u), mische(tief[1], start[1], u)], zu = f < t[0] ? h : [start[0] + 26 * wf, start[1] - 40 * wf];
      if (f >= a + 6 && f < t[0]) P.ding = bei(h[0] + (dritt ? 10 : 0), h[1] + (dritt ? 74 * (1 - sanft(lin(f, t[0] - 6, 6))) : 0), dritt ? stern().replace("", "") : bei(0, 46, klotz(46)));
      const e = f < a + 6 ? sanft(lin(f, a - 2, 8)) : 1 - r, da_ = f < a + 6 ? tief : zu; P.arme = [greif([da_[0] - (dritt ? 60 : 30), da_[1] + (dritt ? 40 : 30)], e, { hand: "faust", haelt: true }), greif([da_[0] - 26, da_[1] + (dritt ? 74 : 44)], e, { hand: "faust", haelt: true })];
      P.lehne = f < a + 6 ? 10 * e : mische(10, 0, u) + 8 * Math.sin(Math.PI * lin(f, t[0] - 4, 12));
    }
    if (f >= BUECK + 6) { const u = sanft(lin(f, BUECK + 6, 14)), q0 = um([TX - 236, RAND + 10]), v = sanft(lin(f, GIBT, 14)), q = [mische(q0[0], FX + 118, v), mische(q0[1], PY - 140, v)]; if (f >= GIBT) P.ding = gedreht(q[0], q[1], mische(-20, 0, v), stern()); const z = f < GIBT ? [mische(FX + 60, FX + 112, u), mische(PY - 200, q0[1] + 10, u)] : q; P.arme = [greif(reichbar(P, [z[0] - 60, z[1] - 10], 32), u, { hand: "faust", haelt: true }), greif(reichbar(P, [z[0] - 22, z[1] + 26], 32), u, { hand: "faust", haelt: true })]; P.lehne = 9 * u * (1 - v); }
    /* Vorrat neben ihr */
    s += (f < 50 ? bei(FX + 118, PY - 30, klotz(46)) : "") + (f < 0 ? "" : "");
    s += stelle(P).svg + schlag(f - W3[1], TX, RAND - 60, 150, 8, -2.9, -0.24, 34, 6) + schlag(f - fertig[0] + 2, KX + 10, B - 170, 40, 5, -2.8, -0.3, 22, 5) + schlag(f - fertig[1] + 2, KX + 92, B - 170, 40, 5, -2.8, -0.3, 22, 5);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1006 Ernte der Pflanzschilder -------------------------------------- */
const p100ernte = (() => {
  const B = 950, G = 4, BEET = 812, PF = [390, 760, 1190, 1640], SX = [246, 620, 936, 1504], ST = SX.map(x => x - 104), T = [8, 60, 128, 196], ZIEL = 2030;
  const WINKEL = [-62, -43, -24, -6], FUSS = [-36, -18, 0, 16];
  /* Umrisse der vier Pflanzen im Maß des Schilds */
  const ZEICHEN = [
    "M-24,8a24,22 0 1 1 48,0a24,18 0 0 1 -48,0ZM0,24V-4M0,12Q-12,8 -14,-6M0,12Q12,8 14,-6",
    "M-9,-6H9L0,28ZM0,-6V-24M-2,-8Q-14,-12 -14,-24M2,-8Q14,-12 14,-24",
    "M0,-14C-40,-22 -40,26 -10,24H10C40,26 40,-22 0,-14ZM0,-14Q0,-24 8,-26M-10,-14Q-20,6 -8,24M10,-14Q20,6 8,24",
    "M-9,22Q-14,-26 0,-28Q14,-26 9,22ZM-9,20Q-24,6 -22,-12Q-10,0 -9,20M9,20Q24,6 22,-12Q10,0 9,20M-10,-8H10M-10,4H10"];
  const schild = i => form("M-6,-166H6V-8L0,4L-6,-8Z", WEISS, 4) + kiste(-48, -236, 96, 76, i === 2 ? GRUEN : WEISS, 5) + bei(0, -198, strich(ZEICHEN[i], 4));
  const kohl = () => bei(PF[0], BEET - 8, form("M-40,-20Q-150,-10 -136,-96Q-116,-128 -84,-104ZM40,-20Q150,-10 136,-96Q116,-128 84,-104Z") + form("M-96,-70Q-120,-190 0,-198Q120,-190 96,-70Q86,4 0,6Q-86,4 -96,-70Z") + strich("M0,4Q-8,-90 -2,-150M-3,-40Q-50,-60 -62,-116M-3,-70Q-34,-100 -36,-150M0,-34Q46,-56 60,-110M-2,-74Q30,-96 38,-146", 3.4) + strich("M-96,-70Q-60,-20 -14,-6M96,-70Q60,-20 14,-6", 3.4));
  const moehren = () => [[-70, 0], [16, 6], [98, 1]].map(([d, h]) => bei(PF[1] + d, BEET - 4 + h, strich([[-52, -150], [-26, -186], [4, -200], [32, -178], [54, -140]].map(([a, b]) => `M0,-26Q${a * 0.2},${b * 0.7} ${a},${b}` + [0.55, 0.75, 0.95].map(t => `M${a * t * t},${-26 + (b + 26) * t}l-15,-13M${a * t * t},${-26 + (b + 26) * t}l15,-13`).join("")).join(""), 4) + form("M-30,8Q-34,-30 0,-32Q34,-30 30,8Z") + strich("M-22,-12H-4M6,-4H20", 3))).join("");
  const mais = () => [[-64, 0, 1], [58, 5, -1]].map(([d, h, s]) => bei(PF[3] + d, BEET - 4 + h, kiste(-7, -400, 14, 402) + strich("M0,-400v-46M0,-408l-20,-34M0,-408l20,-34M0,-396l-32,-20M0,-396l32,-20", 4) + [[-60, -1], [-120, 1], [-290, -1], [-330, 1]].map(([y, r]) => form(`M${r * 7},${y}Q${r * 46},${y - 92} ${r * 112},${y - 34}Q${r * 60},${y - 48} ${r * 7},${y + 26}Z`, WEISS, 4.5)).join("") + gedreht(s * 16, -180, s * 15, form("M-24,0Q-30,-104 0,-112Q30,-104 24,0Z") + strich("M-22,-28H22M-24,-48H24M-23,-68H23M-16,-90H16M-9,-6V-104M9,-6V-104", 3) + form("M-28,8Q-44,-46 -24,-76Q-14,-40 0,-12Q14,-40 24,-76Q44,-46 28,8Z", WEISS, 4)))).join("");
  const kuerbis = (p, zuck) => gedreht(PF[2], BEET - 2, 0, form("M-14,-232Q-20,-282 -52,-290L-34,-314Q12,-300 18,-232Z", INK) + rundform([[-60, 0], [-168, -6], [-206, -110], [-176, -216], [-80, -244], [0, -226], [80, -244], [176, -216], [206, -110], [168, -6], [60, 0], [0, 6]]) + strich("M-66,-242Q-128,-190 -128,-112Q-124,-40 -78,-4M66,-242Q128,-190 128,-112Q124,-40 78,-4", 3.5) + strich("M0,-226V-206M0,-26V2", 3.5) + GESICHT.miene(0, -136, 1.45, p, { ab: 34, w: 5 }), 1 + zuck * 0.035, 1 - zuck * 0.05);
  const beet = R => {
    const l = 90, r = 1850;
    let s = kiste(l - 24, BEET + 26, r - l + 48, 62) + strich(`M${l - 24},${BEET + 56}H${r + 24}`, 3) + [0, 1, 2, 3, 4].map(i => kiste(l - 34 + i * (r - l + 44) / 4, BEET + 14, 24, 84, INK, 4)).join("");
    s = eck([[l + 30, BEET - 52], [r - 30, BEET - 52], [r + 24, BEET + 26], [l - 24, BEET + 26]], R, 5) + s;
    return s;
  };
  const krume = [[-26, -8, 5], [22, -6, 6], [-12, -14, 4], [34, 2, 4], [-38, 2, 4]];
  const seh = GESICHT.mime([{ da: 0, auf: 0, mb: 0 }], [[92, 9, ["ruhig", { bx: -0.8, by: -0.3, mb: 14 }]], [106, 8, ["angst", { bx: -0.9, by: -0.5 }]], [118, 6, ["kneift"]], [150, 7, { auf: 0.9, aufl: 0, bl: 1, bh: 0.6, braue: -6, bx: 0.2, by: -0.4, mk: -0.2, mb: 14 }], [162, 8, ["skeptisch", { auf: 0.95, bh: 0.7, bx: -0.7, by: 0.5 }]], [184, 8, ["ruhig", { bx: 0.9, by: -0.2 }]], [222, 10, ["froh", { bx: 1, by: -0.2 }]]], 1);
  return film("p100e", 276, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [430, 660, 1.36]], [40, [560, 660, 1.34]], [84, [880, 650, 1.4]], [108, [1040, 655, 1.62]], [156, [1040, 655, 1.6]], [204, [1470, 610, 1.18]], [246, [1100, 610, 0.88]], [264, [1090, 606, 0.87]]]); sicht(k);
    const P0 = { wer: "locken-kurz", x: ST[0], y: B, g: G, blick: 90, saat: 3, ...MIENE.ruhig, mund: "laecheln" };
    const wege = [[T[0] + 22, "geh", ST[1], { dauer: T[1] - T[0] - 22 }], [T[1] + 22, "geh", ST[2], { dauer: 32 }], [T[2] + 24, "geh", ST[3], { dauer: T[3] - T[2] - 24 }], [T[3] + 20, "geh", ZIEL, { dauer: 44 }]];
    let P = spiel(f, P0, wege);
    if (f >= T[3] + 64) P = { ...P, ...MIENE.froh, augen: "punkt" };
    /* Ziehen: greifen, rütteln, heben, über die Schulter in die Kiepe werfen */
    let lage = SX.map(x => ({ x, y: BEET + 44, w: 0, wo: "beet" })), arm = null, schmutz = "";
    const kx = P.x - 98, ky = B - 92 + ((P.huefte || [0, 0])[1]) * G * 0.8, inKorb = i => { const a = WINKEL[i] * Math.PI / 180; return { x: kx + FUSS[i], y: ky - 34, w: WINKEL[i], wo: "korb", a }; };
    T.forEach((t, i) => {
      const n = f - t, hoch = 162, griff = [SX[i], BEET + 44 - 150]; if (n < -10) return;
      const rein = i ? sanft(lin(n, -9, 9)) : 1, heb = 118 * sanft(lin(n, 2, 8)), rueck = sanft(lin(n, 9, 7)), hand = reichbar(P, [mische(griff[0], P.x + 14, rueck), mische(griff[1] - heb, B - 87 * G, rueck) - 60 * Math.sin(Math.PI * rueck)]);
      if (n < 16) { const w = -80 * rueck + (n > 0 && n < 4 ? (n % 2 ? 3 : -3) : 0); lage[i] = n < 2 ? { ...lage[i], w } : { x: hand[0] + 150 * Math.sin(-w * Math.PI / 180), y: hand[1] + 150 * Math.cos(w * Math.PI / 180), w, wo: "hand" }; }
      else { const u = lin(n, 16, 11), z = inKorb(i), a0 = -80, x0 = P.x + 14 + 150 * Math.sin(80 * Math.PI / 180), y0 = B - 87 * G + 150 * Math.cos(80 * Math.PI / 180); if (u >= 1) lage[i] = { ...z, w: z.w + feder(n - 27, 9, 0.9, 5) }; else lage[i] = { x: mische(x0, z.x, u), y: mische(y0, z.y, u * u) - 450 * u * (1 - u), w: mische(a0, z.w, u), wo: "flug" }; }
      if (n < 26) { arm = greif(hand, n < 16 ? rein : 1 - sanft(lin(n, 16, 9)), { hand: (n >= -1 || !i) && n < 16 ? "faust" : "offen", haelt: false }); P.lehne = (P.lehne || 0) - 7 * sanft(lin(n, 2, 5)) * (1 - sanft(lin(n, 14, 8))); if (n > 16) P.mund = "laecheln"; }
      if (n > 3 && n < 18) schmutz += krume.map(([a, b, r], j) => { const v = n - 3; return ring(SX[i] + a + a * v * 0.12, BEET + 34 + b - 9 * v + 0.75 * v * v > BEET + 30 ? BEET + 30 + b : BEET + 34 + b - 9 * v + 0.75 * v * v, r, INK, 0); }).join("");
    });
    if (arm) P.arme = [P.arme && P.arme[0] || {}, arm];
    const zeig = i => gedreht(lage[i].x, lage[i].y, lage[i].w, schild(i)), wo = w => [3, 2, 1, 0].filter(i => lage[i].wo === w).map(zeig).join("");
    let s = NATUR.wolke(330, 260, 260, { form: 0, strich: 5 * Q }) + NATUR.wolke(1000, 190, 330, { form: 1, strich: 5 * Q }) + NATUR.wolke(2020, 270, 300, { form: 2, strich: 5 * Q });
    s += steg(-90, 2120, B - 70, B + 50, 40, 24) + beet(R) + kohl() + moehren() + mais() + kuerbis(seh(f), sanft(lin(f, 116, 6)) * (1 - sanft(lin(f, 148, 8))));
    s += SX.map((x, i) => `<ellipse cx="${x}" cy="${BEET + 16}" rx="24" ry="7" fill="${INK}"/>`).join("");
    s += `<clipPath id="p100eb"><rect x="-200" y="-400" width="3000" height="${BEET + 416}"/></clipPath><g clip-path="url(#p100eb)">${wo("beet")}</g>` + schmutz;
    /* Kiepe: Rückwand, Schilder darin, Vorderwand; sie hängt an einem Gurt */
    const korb = strich(`M${kx - 58},${ky - 142}Q${kx},${ky - 158} ${kx + 58},${ky - 142}`, 5) + wo("korb") + form(`M${kx - 60},${ky - 142}H${kx + 60}L${kx + 46},${ky}H${kx - 46}Z`) + strich([-104, -70, -36].map(d => `M${kx - 57 - d * 0.02},${ky + d}H${kx + 57}`).join("") + [-28, 0, 28].map(d => `M${kx + d * 1.2},${ky - 126}L${kx + d},${ky - 2}`).join(""), 3) + kiste(kx - 64, ky - 146, 128, 18);
    P.hinten = korb; P.ding = strich(`M${P.x - 48},${ky - 118}Q${P.x + 6},${ky - 196} ${P.x + 40},${ky - 130}Q${P.x + 44},${ky - 84} ${P.x - 46},${ky - 46}`, 9);

    const tief = T.some(t => f >= t && f < t + 10);
    s += (tief ? `<g clip-path="url(#p100eb)">${wo("hand")}</g>` : wo("hand")) + stelle(P).svg + wo("flug");
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1007 Erntewagen bei Nacht ------------------------------------------- */
const p100nacht = (() => {
  const B = 900, GX = [900, 2100, 3300], HALT = [0, 104, 190], RAUS = 232, WAG = -500;
  /* Der Wagen: Mitte zwischen den Rädern bei x; der Greifer sitzt vor der Ladefläche und reicht nach hinten zum Gartentor */
  const fahr = f => bahn(f, GX[0] + WAG, [52, 48, GX[1] + WAG], [142, 44, GX[2] + WAG], [RAUS, 36, 3980]);
  const korb = (inhalt, gruen) => inhalt + form("M-62,-74H62L46,0H-46Z") + strich("M-57,-50H57M-52,-26H52M-30,-72L-22,-2M0,-72V-2M30,-72L22,-2", 3.4) + kiste(-68, -84, 136, 16, WEISS, 4.5) + strich("M-52,-84C-50,-156 50,-156 52,-84", 13) + strich("M-52,-84C-50,-156 50,-156 52,-84", 5, gruen ? GRUEN : WEISS);
  const RUEBE = "M0,0C-34,-4 -30,-46 0,-46C30,-46 34,-4 0,0Z", gemuese = art => art === 0 ? [-34, 0, 34].map((x, i) => bei(x, -70 - (i === 1 ? 12 : 0), form(RUEBE, GRUEN) + strich("M0,-46q-3,-14 -12,-20M0,-46q3,-14 12,-20", 4))).join("") : [-36, -10, 18, 40].map((x, i) => gedreht(x, -66, -16 + i * 10, form("M-11,0Q-12,-54 0,-72Q12,-54 11,0Z", GRUEN) + strich("M0,-72q-10,-12 -8,-24M0,-72q8,-12 12,-20", 4))).join("");
  const seh = GESICHT.mime(["ruhig", { bx: 0.8, by: 0.1 }], [[36, 8, ["froh", { bx: 0, by: 0 }]], [54, 8, ["ruhig", { bx: 0.9, by: 0 }]], [96, 8, ["ruhig", { bx: 0.9, by: 0.2 }]], [118, 7, ["froh", { bx: -0.6, by: 0 }]], [180, 8, ["ruhig", { bx: 0.9, by: 0.2 }]], [203, 7, ["staunt", { bx: 0.9, by: -0.4 }]], [217, 7, ["skeptisch", { bx: 0.9, by: 0.6 }]], [226, 7, ["muede", { bx: 0, by: 0.2, auf: 0.5 }]], [236, 9, ["traurig", { bx: 0.9, by: 0.2 }]]], 4);
  return film("p100n", 274, function (f, R) {
    const wx = fahr(f), [cx, cy, k] = lauf(f, [[0, [600, 590, 1.16]], [52, [660, 590, 1.12]], [104, [1800, 590, 1.12]], [142, [1850, 590, 1.12]], [188, [3010, 600, 1.18]], [RAUS - 8, [3040, 600, 1.34]], [260, [3560, 540, 0.9]]]); sicht(k);
    const nacht = `<rect width="${W}" height="${H}" fill="url(#p100nd)"/>`, mond = [[1500, 210, 74, 0.86]].map(([x, y, r]) => ring(x - (cx - 900) * 0.04, y, r, WEISS, 5) + ring(x - 22 - (cx - 900) * 0.04, y - 14, 13, "none", 3.5) + ring(x + 26 - (cx - 900) * 0.04, y + 22, 9, "none", 3.5)).join("") + Array.from({ length: 26 }, (_, i) => { const x = ganz(zufall(i) * 2100 - cx * 0.04, 2000), y = 40 + zufall(i + 60) * 330, r = 5 + 5 * zufall(i + 9); return `<path d="M${r1(x - r)},${r1(y)}H${r1(x + r)}M${r1(x)},${r1(y - r)}V${r1(y + r)}" stroke="${WEISS}" stroke-width="4" stroke-linecap="round"/>`; }).join("");
    let s = "";
    /* Weg aus einzelnen Platten */
    s += Array.from({ length: 30 }, (_, i) => { const x = -200 + i * 190, d = 8 * zufall(i + 3); return eck([[x + 22, B - 8], [x + 176, B - 8], [x + 160 + d, B + 62], [x, B + 62]]); }).join("");
    GX.forEach((g, i) => {
      s += steg(g - 480, g + 400, B - 150, B - 40, 44, 20);
      const hx = g + 40; s += kiste(hx, B - 420, 270, 310) + form(`M${hx - 34},${B - 410}L${hx + 135},${B - 560}L${hx + 304},${B - 410}Z`, INK) + [36, 164].map(q => kiste(hx + q, B - 356, 70, 76, INK, 4) + strich(`M${hx + q + 35},${B - 356}v76M${hx + q},${B - 318}h70`, 3.4, WEISS)).join("") + kiste(hx + 100, B - 236, 70, 126, WEISS, 4) + ring(hx + 156, B - 170, 5, INK, 0);
      /* Beete: im letzten Garten steht nichts */
      for (let q = 0; q < 4; q++) { const x = g - 400 + q * 78; s += `<ellipse cx="${x}" cy="${B - 92}" rx="32" ry="9" fill="${INK}"/>` + (i === 2 ? (q === 1 ? strich(`M${x},${B - 94}q-4,-26 6,-34q12,-4 14,10`, 5) : "") : strich(i ? `M${x},${B - 94}q-20,-30 -30,-34M${x},${B - 94}v-52M${x},${B - 94}q20,-30 30,-34` : `M${x},${B - 94}q-28,-8 -34,-34q26,2 34,34q28,-8 34,-34q-26,2 -34,34M${x},${B - 94}v-40`, 4.5)); }
      s += kiste(g - 172, B - 118, 104, 104) + strich(`M${g - 172},${B - 84}h104M${g - 172},${B - 48}h104`, 3.6);
    });
    /* Greifer: Arm mit Haken holt den Korb, kippt ihn über die Ladefläche, stellt ihn zurück */
    const dran = GX.findIndex((g, i) => f < [52, 142, 999][i]), t0 = [-14, 100, 188][dran], n = f - t0, gx = GX[dran], ruh = [wx + 70, B - 430], hol = [gx - 120, B - 118 - 138], leer = dran === 2;
    const runter = sanft(lin(n, 0, 10)), hoch = leer ? sanft(lin(n, 11, 8)) * (1 - sanft(lin(n, 34, 8))) : sanft(lin(n, 11, 8)) * (1 - sanft(lin(n, 32, 8))), zurueck = sanft(lin(n, leer ? 42 : 40, 8)), ueber = leer ? [gx - 120, B - 560] : [wx - 150, B - 470];
    let h = [mische(ruh[0], hol[0], runter), mische(ruh[1], hol[1], runter)]; h = [mische(h[0], ueber[0], hoch), mische(h[1], ueber[1], hoch)]; h = [mische(h[0], ruh[0], zurueck), mische(h[1], ruh[1], zurueck)];
    const kipp = leer ? 180 * sanft(lin(n, 19, 6)) * (1 - sanft(lin(n, 30, 6))) : -128 * sanft(lin(n, 17, 6)) * (1 - sanft(lin(n, 28, 6))), schuett = leer && n > 22 && n < 32 ? 9 * Math.sin((n - 22) * 1.9) : 0, haengt = n >= 10 && n < (leer ? 42 : 40);
    GX.forEach((g, i) => { if (i === dran && haengt) return; const geleert = i < dran || i === dran && n >= 24; s += bei(g - 120, B - 118, korb(i < 2 && !geleert ? gemuese(i) : "", false)); });
    /* Wagen */
    const roll = wx / 62, rum = [52, 142, RAUS].some((a, i) => f > a && f < a + [48, 44, 46][i]) ? 2.4 * Math.sin(f * 1.3) : 0, RY = B + 6;
    const ladung = [[0, -262, 0], [0, -206, 0], [0, -150, 0], [1, -244, 90], [1, -190, 90], [1, -136, 90]].map(([a, d, m], j) => { const da = a === 0 ? lin(f, 8 + (j % 3) * 2, 9) : lin(f, 122 + (j % 3) * 2, 9); if (da <= 0) return ""; const y = B - 176 - (a ? 40 : 0) - 260 * (1 - da * da); return gedreht(wx + d, y, a ? 74 + j * 6 : j * 20 - 20, a ? form("M-11,0Q-12,-54 0,-72Q12,-54 11,0Z", GRUEN) + strich("M0,-72q-10,-12 -8,-24M0,-72q8,-12 12,-20", 4) : form(RUEBE, GRUEN) + strich("M0,-46q-3,-14 -12,-20M0,-46q3,-14 12,-20", 4)); }).join("");
    let w = ladung + form(`M${wx - 320},${B - 210}H${wx - 40}L${wx - 56},${B - 66}H${wx - 304}Z`) + strich(`M${wx - 316},${B - 176}H${wx - 44}M${wx - 311},${B - 138}H${wx - 48}M${wx - 307},${B - 100}H${wx - 53}`, 3.6) + [-250, -180, -110].map(d => kiste(wx + d - 7, B - 216, 14, 156, WEISS, 4)).join("");
    /* Mast mit Arm */
    const M = [wx - 6, B - 470], el = [mische(M[0], h[0], 0.5) + 10, Math.min(M[1], h[1]) - 110], arm = zieh([M, el, h]);
    w += kiste(wx - 24, B - 470, 36, 390) + kiste(wx - 34, B - 84, 60, 22, INK, 4);
    w += kiste(wx + 34, B - 330, 230, 262, WEISS, 5) + kiste(wx + 22, B - 350, 254, 24, INK, 4) + GESICHT.miene(wx + 152, B - 226, 1.25, seh(f), { ab: 38, w: 5.2 }) + kiste(wx + 264, B - 140, 44, 72, WEISS, 5) + ring(wx + 306, B - 116, 14, WEISS, 5) + strich(`M${wx + 332},${B - 124}l26,-8M${wx + 334},${B - 112}h28M${wx + 332},${B - 100}l26,8`, 5) + kiste(wx - 326, B - 74, 636, 24, INK, 4);
    w += [-232, 170].map(d => ring(wx + d, RY - 48, 62, INK, 5) + ring(wx + d, RY - 48, 34, WEISS, 4) + strich([0, 1, 2].map(j => { const a = roll + j * Math.PI / 3; return `M${ecken([[wx + d + 30 * Math.cos(a), RY - 48 + 30 * Math.sin(a)]])}L${ecken([[wx + d - 30 * Math.cos(a), RY - 48 - 30 * Math.sin(a)]])}`; }).join(""), 4) + ring(wx + d, RY - 48, 9, INK, 0)).join("");
    w += strich(arm, 30) + strich(arm, 20, WEISS) + ring(M[0], M[1], 20, INK, 4) + ring(el[0], el[1], 16, WEISS, 5) + strich(`M${h[0]},${h[1]}v16a17,17 0 1 1 -20,16`, 12);
    if (haengt) w += gedreht(h[0] + schuett, h[1] + 24, kipp + feder(n - 10, 5, 0.7, 6), bei(0, 114, korb(dran < 2 && n < 24 ? gemuese(dran) : "", false)));
    /* aus dem leeren Korb fällt ein einziges Blatt */
    if (leer && n > 25 && n < 74) { const t = n - 25, y = Math.min(ueber[1] + 60 + t * 9.5, B - 70); w += gedreht(gx - 120 + 26 * Math.sin(t * 0.28) * (y < B - 72 ? 1 : 0.3), y, 40 * Math.sin(t * 0.28), form("M-18,0Q0,-16 18,0Q0,16 -18,0ZM-18,0H12", WEISS, 3.5)); }
    s += bei(0, rum, w) ;
    return nacht + mond + kamera(cx, cy, k, s);
  }, `<defs><pattern id="p100nd" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><circle cx="1.5" cy="1.5" r="1.3"/><circle cx="4.5" cy="4.5" r="1.3"/></pattern></defs>`);
})();
/* ---- 1008 Kiste bekommt einen Griff -------------------------------------- */
const p100henkel = (() => {
  const B = 930, G = 4.3, KX = 960, PY = 850, KB = 122, KH = 130, RUTSCHT = 62, SCHRAUBT = 142, FERTIG = 178, NIMMT = 208;
  const griff = "M-76,0V-30Q-76,-58 -48,-58H48Q76,-58 76,-30V0";
  const loser = strich(griff, 22) + strich(griff, 12, GRUEN);
  const kist = (mitGriff, g = 1) => (mitGriff ? bei(0, -KH, loser) + kiste(-94, -KH - 8, 36, 12, WEISS, 4) + kiste(58, -KH - 8, 36, 12, WEISS, 4) : "") + kiste(-KB, -KH, 2 * KB, KH) + strich(`M${-KB},${-KH + 34}H${KB}`, 4) + [[-60, 30], [-20, 56], [20, 42], [60, 70]].map(([x, h]) => kiste(x - 13, -22 - h, 26, h, x === 60 ? INK : WEISS, 3.5)).join("");
  return film("p100h", 268, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [960, 600, 1.08]], [50, [960, 600, 1.12]], [RUTSCHT + 10, [980, 610, 1.3]], [110, [960, 600, 1.2]], [SCHRAUBT, [950, 610, 1.62]], [FERTIG, [950, 610, 1.6]], [NIMMT + 6, [990, 590, 1.2]], [256, [1010, 580, 1.08]]]); sicht(k);
    let s = "";
    /* Haus mit Tür und Podest */
    s += kiste(620, 130, 700, B - 40 - 130, WEISS, 6) + form("M560,150L970,-40L1380,150Z", WEISS, 6) + kiste(800, 300, 320, B - 40 - 300, WEISS, 5) + kiste(826, 326, 268, B - 40 - 326, INK, 5) + form(`M826,326L700,290V${B - 6}L826,${B - 40}Z`, WEISS, 5) + strich(`M726,330V560L804,566V352ZM726,620V${B - 60}L804,${B - 80}V624Z`, 3.5) + ring(722, 598, 9, INK, 0) + kiste(1180, 330, 100, 130, WEISS, 5) + strich("M1230,330V460M1180,395H1280", 4) + kiste(1166, 460, 128, 16, WEISS, 4);
    s += steg(110, 1810, B - 40, B + 56, 50, 22);
    s += kiste(KX - 150, PY + 24, 300, B - PY - 10) +  kiste(KX - 176, PY, 352, 26, INK, 4);
    /* wer nur vorbeigeht */
    let A = f < 62 ? spiel(f, { wer: "beanie", x: 560, y: B + 40, g: G, blick: 90, saat: 2, ...MIENE.ruhig }, [[-10, "geh", 1980, { dauer: 78 }]]) : null; if (A && f > 14 && f < 46) A.seh = [mische(0.8, -0.8, lin(f, 14, 30)), 0];
    /* wer es versucht: greift zu, rutscht ab */
    let Z = f > 16 && f < 128 ? spiel(f, { wer: "schnauzer", x: 1900, y: B + 26, g: G, blick: 270, saat: 5, ...MIENE.ruhig }, [[16, "geh", KX + 226, { dauer: 36 }], [92, 10, { blick: 450 - 360 }], [100, "geh", 2100, { dauer: 40 }]]) : null, hoch = 0, schief = 0;
    if (Z) {
      const an = sanft(lin(f, 50, 7)), zug = sanft(lin(f, 58, RUTSCHT - 58 + 6)), ab = lin(f, RUTSCHT + 6, 5); hoch = 34 * zug * (1 - ab * ab); schief = 5 * zug * (1 - ab) + feder(f - RUTSCHT - 11, 3, 0.9, 5);
      if (f < 92) { const los = sanft(lin(f, RUTSCHT + 5, 5)), t = [KX + KB - 6 + 40 * los, PY - 26 - hoch - 30 * los], t2 = [KX + KB - 6 + 34 * los, PY - 72 - hoch - 46 * los], r = sanft(lin(f, 78, 10)); Z.arme = [greif(reichbar(Z, t), an * (1 - r), { hand: los > 0.4 ? "offen" : "faust" }), greif(reichbar(Z, t2), an * (1 - r), { hand: los > 0.4 ? "offen" : "faust" })]; if (f > 48) Z.lehne = 10 * an * (1 - los) - 9 * los * (1 - r); Object.assign(Z, miene(f, [[0, "ruhig"], [50, "froh", { augen: "punkt" }], [57, "muehe"], [RUTSCHT + 6, "staunt"], [80, "ratlos"]])); }
      else Object.assign(Z, MIENE.ratlos);
    }
    /* wer den Griff bringt */
    let H = f > 92 ? spiel(f, { wer: "dutt", x: -60, y: B + 14, g: G, blick: 90, saat: 3, ...MIENE.ruhig, mund: "laecheln" }, [[88, "geh", KX - 226, { dauer: 40 }], [NIMMT + 26, 10, { blick: 60 }]]) : null, griffDa = f >= SCHRAUBT - 2, lose = "";
    if (H) {
      const hin = sanft(lin(f, 126, 12)), dreht = f > SCHRAUBT + 2 && f < FERTIG - 6, r = sanft(lin(f, FERTIG - 6, 12)), q0 = [H.x + 112, B - 30 * G], ziel = [KX - 20, PY - KH], gq = [mische(q0[0], ziel[0] + 20, hin), mische(q0[1], ziel[1], hin) - 40 * Math.sin(Math.PI * hin)], dr = [KX - 76, PY - KH - 6], wackel = dreht ? 5 * Math.sin(f * 1.1) : 0;
      const da = sanft(lin(f, 88, 6));
      if (!griffDa) { H.arme = [H.arme[0], greif([gq[0] - 76, gq[1] - 34], 1, { hand: "faust", haelt: true })]; H.ding = bei(gq[0], gq[1], loser); }
      else { const sp = [dr[0] - 2 + wackel * 0.4, dr[1] - 56], u = sanft(lin(f, SCHRAUBT - 2, 6)); H.arme = [greif([KX - KB + 4, PY - KH + 40], u * (1 - r), { hand: "faust" }), greif([mische(gq[0] - 76, sp[0], u), mische(gq[1] - 34, sp[1] - 4, u)], 1 - r, { hand: "faust", haelt: true })]; if (f > SCHRAUBT + 3 && r < 0.5) H.ding = strich(`M${sp[0]},${sp[1]}L${dr[0]},${dr[1]}`, 15) + strich(`M${sp[0]},${sp[1]}L${dr[0]},${dr[1]}`, 7, WEISS) + kiste(sp[0] - 12, sp[1] - 40, 24, 56, WEISS, 4); H.lehne = 9 * hin * (1 - r); }
      const klatsch = sanft(lin(f, NIMMT + 30, 10)); if (klatsch) H.arme = [greif([H.x + 70, B - 50 * G], klatsch, { hand: "daumen", handwinkel: 0, ellbogen: 1 }), {}];
      Object.assign(H, miene(f, [[0, "ruhig", { mund: "laecheln" }], [SCHRAUBT, "muehe"], [FERTIG - 4, "froh", { augen: "punkt" }], [NIMMT + 30, "froh"]]));
    }
    /* die Nächste trägt sie fort */
    let N = f > 160 ? spiel(f, { wer: "afro", x: 1980, y: B + 26, g: G, blick: 270, saat: 7, ...MIENE.ruhig }, [[162, "geh", KX + 146, { dauer: 40 }], [NIMMT + 8, 11, { blick: 90 }], [NIMMT + 18, "geh", 1560, { dauer: 34 }]]) : null, getragen = false, kistenort = [KX, PY - hoch], w = schief;
    if (N) {
      const an = sanft(lin(f, NIMMT - 8, 8)), hebt = sanft(lin(f, NIMMT, 8)), rum = sanft(lin(f, NIMMT + 6, 14)); getragen = f >= NIMMT;
      if (getragen) { const s1 = 7 * Math.sin((f - NIMMT - 18) * 0.42) * lin(f, NIMMT + 18, 6) * (1 - lin(f, NIMMT + 48, 8)); kistenort = [mische(KX, N.x + 10, rum), mische(PY, B - 41 * G + 188, rum) - 46 * Math.sin(Math.PI * Math.min(hebt, 1) * 0.5) * (1 - rum)]; w = s1; const h = [kistenort[0] + mische(26, 0, rum), kistenort[1] - KH - 58]; N.arme = [greif(reichbar(N, h, 32), 1, { hand: "faust", haelt: true }), N.arme[1] || {}]; if (rum < 1) N.arme[1] = {}; }
      else if (an) N.arme = [greif([KX + 26, PY - KH - 58], an, { hand: "faust", haelt: true }), {}];
      Object.assign(N, miene(f, [[0, "ruhig", { mund: "laecheln" }], [NIMMT, "froh", { augen: "punkt" }], [NIMMT + 40, "froh"]]));
    }
    if (N && f >= NIMMT - 8 && f < NIMMT + 8) N.lehne = 8 * sanft(lin(f, NIMMT - 8, 8)) * (1 - sanft(lin(f, NIMMT, 8)));
    const kast = gedreht(kistenort[0], kistenort[1], 0, gedreht(0, -188, w, bei(0, 188, kist(griffDa))));
    if (!getragen) s += kast;
    if (A) s += stelle(A).svg;
    if (H) s += stelle(H).svg;
    if (Z) s += stelle(Z).svg;
    if (N) { if (getragen) N.ding = kast; s += stelle(N).svg; }
    s += schlag(f - RUTSCHT - 11, KX, PY - 10, 150, 6, -3.0, -0.1, 26, 5) + schlag(f - FERTIG + 8, KX, PY - KH - 40, 66, 7, -2.9, -0.24, 24, 5);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1009 Löffel fehlen -------------------------------------------------- */
const p100loeffel = (() => {
  const B = 960, TY = 640, TV = 772, G = 4.4, SX = [480, 960, 1440], LEGT = [34, 84, 138], LX = 150, KOPF = ["tolle", "dutt", "eckige-brille"], AUF = 142;
  const napf = x => `M${x - 74},${TY + 18}C${x - 70},${TY + 50} ${x - 44},${TY + 68} ${x - 28},${TY + 70}Q${x},${TY + 75} ${x + 28},${TY + 70}C${x + 44},${TY + 68} ${x + 70},${TY + 50} ${x + 74},${TY + 18}`;
  const teller = x => `<ellipse cx="${x}" cy="${TY + 60}" rx="108" ry="29" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/><path d="M${x - 88},${TY + 66}A90,22 0 0 0 ${x + 88},${TY + 66}" fill="none" stroke="${INK}" stroke-width="${r1(3 * Q)}"/>` + form(napf(x) + "Z", INK) + `<ellipse cx="${x}" cy="${TY + 18}" rx="74" ry="18" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/><ellipse cx="${x}" cy="${TY + 21}" rx="60" ry="12" fill="url(#p100l)" stroke="${INK}" stroke-width="${r1(3 * Q)}"/>`;
  /* vordere Wand des Napfs: liegt über dem Löffel, der in die Suppe taucht */
  const wand = x => `<path d="${napf(x)}A74,18 0 0 1 ${x - 74},${TY + 18}Z" fill="${INK}" stroke="${INK}" stroke-width="${r1(5 * Q)}" stroke-linejoin="round"/>`;
  /* Serviette und Gabel liegen auf dem Tisch, also verkürzt; das Wasserglas steht */
  const gabel = x => eck([[x - 30, TY + 34], [x + 38, TY + 34], [x + 28, TY + 98], [x - 46, TY + 98]], WEISS, 4) + strich(`M${x - 40},${TY + 90}L${x + 30},${TY + 90}`, 2.6) + strich(`M${x - 6},${TY + 88}L${x + 3},${TY + 60}M${x - 5},${TY + 44}C${x - 7},${TY + 58} ${x - 2},${TY + 61} ${x + 3},${TY + 60}C${x + 9},${TY + 61} ${x + 13},${TY + 58} ${x + 15},${TY + 44}M${x + 5},${TY + 44}L${x + 3},${TY + 60}`, 4.5);
  const wasser = x => form(`M${x - 24},${TY - 46}L${x - 19},${TY + 22}Q${x},${TY + 30} ${x + 19},${TY + 22}L${x + 24},${TY - 46}Z`, WEISS, 4) + form(`M${x - 22},${TY - 18}L${x - 18},${TY + 16}Q${x},${TY + 23} ${x + 18},${TY + 16}L${x + 22},${TY - 18}Z`, "url(#p100l)", 2.8) + `<ellipse cx="${x}" cy="${TY - 46}" rx="24" ry="5.5" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(3.6 * Q)}"/>`;
  const loeffel = gruen => form("M-5.5,34C-7,16 -3.4,-6 -3.4,-30H3.4C3.4,-6 7,16 5.5,34Q0,40 -5.5,34Z", gruen ? GRUEN : WEISS, 4) + form("M0,-76C12,-76 17,-60 16,-49C15,-37 8,-29 0,-28C-8,-29 -15,-37 -16,-49C-17,-60 -12,-76 0,-76Z", gruen ? GRUEN : WEISS, 4) + strich("M-7,-60Q-9,-50 -5,-40", 2.6);
  const SAUM = [118, 86, 104, 132, 92, 110, 84, 126, 98, 116, 88, 122, 96, 108, 130, 130].map((b, i) => [b, 20 + 9 * (i % 3)]), FALTEN = (() => { let x = 1830, d = ""; SAUM.slice(0, -1).forEach(([b], i) => { x -= b; const o = 40 + 26 * zufall(i + 11), v = (x - 960) * 0.012; d += `M${r1(x)},${TV + 134}C${r1(x - v)},${TV + 110} ${r1(x - v * 0.6 + (i % 2 ? 4 : -4))},${TV + o + 24} ${r1(x - v * 1.6)},${r1(TV + o)}`; }); return d; })();
  const LIEGT = 0.56, stuhl = x => form(`M${x - 88},${TY + 90}C${x - 92},${TY - 60} ${x - 96},${TY - 150} ${x - 104},${TY - 240}H${x - 82}C${x - 76},${TY - 150} ${x - 70},${TY - 60} ${x - 66},${TY + 90}ZM${x + 88},${TY + 90}C${x + 92},${TY - 60} ${x + 96},${TY - 150} ${x + 104},${TY - 240}H${x + 82}C${x + 76},${TY - 150} ${x + 70},${TY - 60} ${x + 66},${TY + 90}Z`) + [[-166, 78, 25], [-108, 74, 23]].map(([y, b, d]) => form(`M${x - b},${TY + y}Q${x},${TY + y - 12} ${x + b},${TY + y}V${TY + y + d}Q${x},${TY + y + d - 12} ${x - b},${TY + y + d}Z`, WEISS, 4)).join("") + form(`M${x - 114},${TY - 226}C${x - 112},${TY - 262} ${x - 60},${TY - 284} ${x},${TY - 284}C${x + 60},${TY - 284} ${x + 112},${TY - 262} ${x + 114},${TY - 226}Q${x + 100},${TY - 214} ${x + 84},${TY - 218}Q${x},${TY - 236} ${x - 84},${TY - 218}Q${x - 100},${TY - 214} ${x - 114},${TY - 226}Z`);
  /* Unterarme liegen über der Tischkante: die Figur noch einmal, auf die Umrisse der Arme beschnitten */
  const ueber = (P, n, seiten) => { const q = stelle(P), arm = i => { const a = q.ellbogen[i], b = q.haende[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = 5.3 * G, x = -(b[1] - a[1]) / l * w, y = (b[0] - a[0]) / l * w, r = 9 * G, e = 6 * G; return `M${r1(a[0] - e)},${r1(a[1])}a${e},${e} 0 1 0 ${2 * e},0a${e},${e} 0 1 0 ${-2 * e},0ZM${ecken([[a[0] + x, a[1] + y]])}L${ecken([[b[0] + x, b[1] + y]])}L${ecken([[b[0] - x, b[1] - y]])}L${ecken([[a[0] - x, a[1] - y]])}ZM${r1(b[0] - r)},${r1(b[1])}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z`; }; return `<clipPath id="p100lu${n}${seiten}"><path d="${arm(seiten)}"/></clipPath><g clip-path="url(#p100lu${n}${seiten})">${q.svg}</g>`; };
  const dampf = (x, f, i, h) => { let d = ""; for (const q of [-22, 14]) { const t = f * 0.09 + i + q; d += `M${x + q},${TY + 2}` + [1, 2, 3].map(j => `q${r1(13 * Math.sin(t + j * 1.6))},${-h / 6} ${r1(3 * Math.sin(t * 0.6 + j))},${-h / 3}`).join(""); } return strich(d, 3.5); };
  return film("p100l", 262, function (f, R, S) {
    if (!S.h) S.h = handZeichnen({ x: 0, y: 0, g: 0.46, haltung: "greift", ansicht: "seite", dreh: 192, arm: 1700, an: "daumen", vor: ["daumen"], strich: 5.5 });
    const [cx, cy, k] = lauf(f, [[0, [560, 620, 1.9]], [44, [580, 620, 1.9]], [86, [1000, 610, 1.75]], [124, [1290, 610, 1.6]], [AUF - 4, [1300, 610, 1.55]], [168, [960, 600, 1.1]], [252, [960, 620, 1.18]]]); sicht(k);
    let s = "", tisch = "", davor = "";
    s += NATUR.platte(120, 1800, B - 6, { tiefe: 120, dicke: 20, strich: 5 * Q });
    /* drei Stühle hinter dem Tisch, die Lehnen ragen darüber */
    s += SX.map(stuhl).join("");
    /* Gäste: spähen erst über die Kante, dann sitzen alle auf einmal */
    const gaeste = SX.map((x, i) => {
      const spaeht = 0.86 * sanft(lin(f, 50 + i * 5, 9)) * (1 - sanft(lin(f, 68 + i, 5))) + 0.86 * sanft(lin(f, 100 + i * 4, 9)) * (1 - sanft(lin(f, 122 + i, 5))), auf = f >= AUF + i * 2 ? haus(lin(f, AUF + i * 2, 11)) + feder(f - AUF - i * 2 - 8, 0.05, 0.8, 5) : 0, da = Math.max(spaeht, auf); if (da < 0.02) return "";
      const y = B - 60 + 420 * (1 - da), isst = f - 186 - i * 0, u = isst > 0 ? 0.5 - 0.5 * Math.cos(isst * PI2 / 34) : 0, nimmt = sanft(lin(f, 160 + i * 3, 10)), T = [x + 74, TY - 30], M = [x + 16, y - 72 * G], h = [mische(T[0], M[0] + 58, u), mische(T[1], M[1] + 26, u) - 10 * Math.sin(Math.PI * u)];
      let P = { wer: KOPF[i], x, y, g: G, blick: 0, lid: f > 246 ? 0 : MENSCH.lid(f, 3 + i * 2), ...miene(f, [[0, "ruhig", { augen: "gross", seh: [0.5, 0] }], [AUF, "froh"], [186, "ruhig", { mund: u > 0.7 ? "staunen" : "laecheln", seh: [0.2, 0.7] }], [240, "froh"]]), arme: [{}, {}] };
      if (nimmt > 0) { const auf_ = sanft(lin(nimmt, 0, 0.5)), hin = sanft(lin(nimmt, 0.5, 0.5)), ueberKante = (q, d) => greif([mische(x + d, q[0], hin), mische(TY - 34, q[1], hin)], auf_, { hand: "faust", lage: "vorn" }); P.arme = [ueberKante([x - 88, TY + 34], -96), ueberKante(h, 96)]; }
      const l = nimmt >= 1 ? gedreht(h[0], h[1], mische(-138, -80, u), bei(0, -20, loeffel(i === 2))) : ""; if (nimmt >= 1) P.vorn = "";
      return { svg: stelle(P).svg, l, u, vor: nimmt >= 0.5, P };
    });
    s += `<clipPath id="p100lk"><rect x="0" y="-200" width="1920" height="${TV + 340}"/></clipPath><g clip-path="url(#p100lk)">${gaeste.map(g => g && g.svg || "").join("")}</g>`;
    /* Tisch mit Tuch */
    s += kiste(180, TV + 130, 34, B - TV - 120, INK, 4) + kiste(1706, TV + 130, 34, B - TV - 120, INK, 4) + eck([[196, TY - 6], [1724, TY - 6], [1812, TV + 6], [108, TV + 6]]) + form(`M108,${TV + 6}H1812C1816,${TV + 60} 1822,${TV + 96} 1830,${TV + 136}${SAUM.map(([b, t]) => `q${-b / 2},${t} ${-b},0`).join("")}C98,${TV + 96} 104,${TV + 60} 108,${TV + 6}Z`) + strich(FALTEN, 3.5);
    const g_ = i => gaeste[i] && f >= AUF;
    SX.forEach((x, i) => {
      s += wasser(x + 158) + gabel(x - 168) + (gaeste[i] && gaeste[i].vor ? ueber(gaeste[i].P, i, 0) : "") + teller(x) + (g_(i) ? "" : dampf(x, f, i * 2, mische(74, 26, sanft(lin(f, AUF - 6, 8)))));
      const n = f - LEGT[i], g = gaeste[i], weg_ = g && f >= 170 + i * 3; if (f >= LEGT[i] && !weg_) { const kippt = sanft(lin(n, 0, 7)); s += bei(x + LX, TY + 76, loeffel(i === 2), dreh(10 + feder(n - 5, 7, 0.9, 4)) + ` scale(1.15 ${r1(100 * mische(1.6, LIEGT * 1.15, kippt)) / 100})`); }
      if (f < LEGT[i] || !weg_ && f < LEGT[i]) s += "";
      s += schlag(n - 5, x + LX, TY + 66, 46, 6, 0, PI2, 18, 4);
    });
    /* Löffel in der Hand der Gäste vor dem Tisch */
    s += gaeste.map((g, i) => !g || !g.vor ? "" : g.l + (g.u < 0.3 && g.l ? wand(SX[i]) : "") + ueber(g.P, i, 1)).join("");
    /* die große Hand bringt einen nach dem anderen */
    const letzte = LEGT.findIndex(t => f < t + 6), j = letzte < 0 ? 2 : letzte, t = LEGT[j], z = [SX[j] + LX, TY + 76], kommt = f < t - 12 ? 1 - sanft(lin(f, t - (j ? 36 : 40), 28)) * 0.86 : 0.14 * (1 - sanft(lin(f, t - 12, 12))), raus = f > t ? sanft(lin(f, t + 2, j === 2 ? 14 : 4) ) * (j === 2 ? 1 : 0.1) : 0, a = Math.max(kommt, raus);
    if (a < 0.995) { const q = [z[0] + (j === 2 ? 60 : 30) * a, z[1] - 900 * a], v = f < t; s += v ? S.h.ganz && bei(q[0], q[1] - 6, S.h.ganz) + "" : ""; s += v ? bei(q[0], q[1], loeffel(j === 2), dreh(10) + " scale(1.15 1.6)") + bei(q[0], q[1] - 6, S.h.vorn) : bei(q[0], q[1] - 6, S.h.ganz); }
    return kamera(cx, cy, k, s);
  });
})();

Object.assign(EFFEKTE, { p100spur, p100pfuetze, p100griff, p100zapf, p100kabel, p100trichter, p100ernte, p100nacht, p100henkel, p100loeffel });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p100zapf", [
  ["schiebermuetze", "reicht0", 83, 86],
  ["schiebermuetze", "reicht1", 107, 112],
]);
ruhig("p100trichter", [
  ["seitenscheitel", "reicht0", 0, 5],
  ["seitenscheitel", "reicht1", 0, 7],
  ["seitenscheitel", "reicht0", 50, 55],
  ["seitenscheitel", "reicht1", 50, 57],
  ["seitenscheitel", "reicht0", 100, 105],
  ["seitenscheitel", "reicht1", 100, 109],
  ["seitenscheitel", "hand0", 192, 196],
  ["seitenscheitel", "hand1", 192, 196],
  ["seitenscheitel", "reicht1", 203, 265],
]);
ruhig("p100ernte", [
  ["locken-kurz", "hand1", 47, 52],
  ["locken-kurz", "hand1", 220, 224],
]);
ruhig("p100loeffel", [
  ["tolle", "reicht1", 170, 261],
  ["dutt", "reicht1", 173, 261],
  ["eckige-brille", "reicht1", 176, 261],
  ["tolle", "hand1", 193, 197],
  ["dutt", "hand1", 193, 197],
  ["eckige-brille", "hand1", 193, 197],
  ["tolle", "hand1", 210, 214],
  ["dutt", "hand1", 210, 214],
  ["eckige-brille", "hand1", 210, 214],
  ["tolle", "hand1", 227, 231],
  ["dutt", "hand1", 227, 231],
  ["eckige-brille", "hand1", 227, 231],
  ["tolle", "hand1", 244, 248],
  ["dutt", "hand1", 244, 248],
  ["eckige-brille", "hand1", 244, 248],
]);
