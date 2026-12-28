/* Metaphern, Paket 102: Rohdaten, Freigabe, neues Öl, Datenschatz, offen als Standard (1020 bis 1029). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1020 Kuchenfoto statt Mehl ----------------------------------------- */
const p102foto = (() => {
  const B = 940, G = 5.2, TH = 748, KX = 476, WX = 1010, HB = 112, HH = 90, SCH = 676, AB = 48, AUF = 82, UEB = 98, NAH = 124, WEND = 156, REIN = 196, RUEHR = 214;
  const aehre = (x, y, s = 1) => bei(x, y, strich("M0,34V-30" + [-18, -4, 10].map(q => `M0,${q + 8}q-16,-2 -17,-17q15,1 17,17M0,${q + 8}q16,-2 17,-17q-15,1 -17,17`).join("") + "M0,-26q-9,-9 0,-20q9,11 0,20", 3.6), ` scale(${s})`);
  const sack = (x, y, gruen) => bei(x, y, form("M-66,0Q-82,-70 -58,-138H58Q82,-70 66,0Q0,8 -66,0Z") + form("M-58,-138Q-70,-170 -48,-176L-18,-166L0,-178L20,-166L48,-176Q70,-168 58,-138Z") + strich("M-60,-138H60", 8) + aehre(0, -66, 1.15) + (gruen ? form("M34,-138L52,-104L66,-112L58,-140Z", GRUEN, 4) + ring(46, -136, 11, GRUEN, 4) : ""));
  const torte = () => form("M-88,62H88L70,76H-70Z", WEISS, 4) + kiste(-68, 6, 136, 56, WEISS, 4) + kiste(-46, -40, 92, 46, INK, 4) + form("M-68,6H68V22q-9,12 -17,0q-8,14 -17,0q-8,16 -17,0q-8,12 -17,0q-9,16 -17,0q-8,12 -17,0q-9,14 -17,0q-8,10 -17,0Z", WEISS, 3.5) + form("M-48,-40H48V-28q-8,12 -16,0q-8,14 -16,0q-8,12 -16,0q-8,14 -16,0q-8,12 -16,0q-8,12 -16,0Z", WEISS, 3.5) + ring(0, -54, 12, INK, 3) + strich("M2,-64q4,-12 16,-14M-40,44h10M-10,48h10M24,42h10", 3.5);
  /* Bild im Rahmen, Mitte (0, 0); u: 1 von vorn, −1 von hinten */
  const bild = u => { const a = Math.max(Math.abs(u), 0.05); return `<g transform="scale(${a.toFixed(3)} 1)">` + (u > 0 ? kiste(-HB, -HH, 2 * HB, 2 * HH, INK, 5) + ohne(-HB + 17, -HH + 17, 2 * HB - 34, 2 * HH - 34, WEISS) + bei(0, 1, torte(), " scale(0.92 0.88)") : kiste(-HB, -HH, 2 * HB, 2 * HH, WEISS, 5) + kiste(-HB + 17, -HH + 17, 2 * HB - 34, 2 * HH - 34, WEISS, 3.5) + strich([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([p, q]) => `M${p * (HB - 26)},${q * 30}h${-p * 18}M${p * 50},${q * (HH - 26)}v${-q * 16}`).join("") + `M-60,-46Q0,-78 60,-46`, 4) + ring(0, -62, 6, INK, 0)) + "</g>"; };
  const schuessel = { hinten: `<ellipse cx="${SCH}" cy="658" rx="108" ry="15" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`, vorn: form(`M${SCH - 108},658C${SCH - 104},724 ${SCH - 62},${TH} ${SCH - 40},${TH}H${SCH + 40}C${SCH + 62},${TH} ${SCH + 104},724 ${SCH + 108},658A108,15 0 0 1 ${SCH - 108},658Z`, INK) + strich(`M${SCH - 84},694Q${SCH - 70},722 ${SCH - 48},732`, 5, WEISS) };
  const loeffel = (x, y) => { const fx = SCH + (x - 612) * -0.3 + 12, fy = 700; return strich(`M${fx},${fy}L${x},${y}`, 17) + strich(`M${fx},${fy}L${x},${y}`, 8, WEISS); };
  const laden = () => {
    let s = kiste(1300, 214, 520, B - 214 - 40, WEISS, 6) + kiste(1284, 196, 552, 24, WEISS, 5) + [500, 742].map(y => kiste(1312, y, 496, 16, WEISS, 4.5)).join("");
    s += sack(1392, 500, true) + sack(1562, 500) + sack(1728, 500);
    s += [1370, 1470].map((x, i) => form(`M${x - 36},742V642H${x + 36}V742Z`) + kiste(x - 30, 624, 60, 20, INK, 4) + ohne(x - 33, i ? 680 : 700, 66, i ? 59 : 39, "url(#p102f)")).join("") + kiste(1540, 672, 110, 70) + strich("M1540,694H1650M1595,672V742", 3.5) + kiste(1562, 630, 70, 42) + form("M1692,742q-12,-70 34,-72t34,72Z", INK);
    s += kiste(96, 250, 300, 420, WEISS, 6) + ohne(118, 272, 256, 376, PAPIER) + strich("M118,272H374V648H118ZM118,400H374M246,272V648", 5) + kiste(76, 670, 340, 22) + form("M84,250L112,176H380L408,250q-27,30 -54,0q-27,30 -54,0q-27,30 -54,0q-27,30 -54,0q-27,30 -54,0q-27,30 -54,0Z") + strich("M138,250L154,176M192,250L200,176M246,250V176M300,250L292,176M354,250L338,176", 3.5);
    return s + strich("M1010,-60V110", 6) + form("M930,190Q936,110 1010,110T1090,190Z", INK) + form("M982,190a28,20 0 0 0 56,0Z");
  };
  const tresen = () => kiste(600, TH + 24, 640, B - TH - 24, WEISS, 6) + [0, 1, 2].map(i => kiste(622 + i * 204, TH + 50, 188, B - TH - 76, WEISS, 3.5)).join("") + kiste(578, TH, 684, 26, WEISS, 6);
  return film("p102f", 274, function (f) {
    const [cx, cy, k] = lauf(f, [[0, [980, 560, 1]], [NAH - 22, [960, 560, 1.02]], [NAH + 2, [700, 552, 2.5]], [NAH + 20, [690, 552, 2.56]], [WEND + 6, [760, 600, 1.34]], [RUEHR, [830, 600, 1.3]], [264, [900, 578, 1.12]]]); sicht(k);
    const fx = bahn(f, WX, [UEB, 16, 796], [UEB + 17, 14, 676]), fy = bahn(f, 652, [UEB, 16, 600], [UEB + 17, 14, 556], [REIN - 12, 10, 520]);
    /* Bäcker hinter der Theke: hört zu, taucht ab, kommt mit dem Bild wieder hoch */
    const tief = sanft(lin(f, AB, 13)) * (1 - sanft(lin(f, AUF, 13))), hat = f >= AB + 13 && f < UEB + 19;
    let V = { wer: "schiebermuetze", x: WX, y: B - 26 + tief * 400, g: G, blick: 0, lid: MENSCH.lid(f, 7), ...miene(f, [[0, "ruhig", { seh: [-0.8, 0], mund: "laecheln" }], [20, "ruhig", { seh: [1, -0.8], mund: "laecheln" }], [36, "froh", { augen: "punkt", seh: [-0.8, 0] }], [AUF, "froh"], [UEB, "froh", { augen: "punkt", seh: [-0.9, 0.2] }], [REIN + 8, "froh"]]), arme: [{}, {}] };
    if (f > 36 && f < AB) V.kopf = { neig: 0, dy: 2.4 * Math.sin((f - 36) * 0.9) };
    if (hat) { const u = sanft(lin(f, UEB - 2, 14)), y0 = 652 + tief * 400, X = f < UEB ? WX : fx, Y = f < UEB ? y0 : fy; const los = sanft(lin(f, UEB + 13, 8)); V.arme = [greif([X + mische(-HB, 44, u), Y + mische(20, HH, u)], 1 - los, { hand: "faust", haelt: true }), greif([X + HB, Y + 24], 1 - los, { hand: "faust", haelt: true })]; V.lehne = 0; V.x = WX - 20 * u * (1 - los); if (f < UEB) V.ding = bei(X, Y, bild(1)); }
    const dau = sanft(lin(f, REIN + 8, 10)); if (dau > 0) V.arme = [{}, greif([WX + 116, B - 26 - 54 * G], dau, { hand: "daumen", handwinkel: 0, ellbogen: 1 })];
    /* Kundin: zeigt auf den Sack, nimmt das Bild, sucht hinten, stellt es in die Schüssel, rührt */
    const zeig = sanft(lin(f, 2, 9)) * (1 - sanft(lin(f, 34, 9))), nimm = sanft(lin(f, UEB + 2, 11)), lo = sanft(lin(f, REIN - 1, 7)), ru = sanft(lin(f, RUEHR - 12, 10)), w = f > RUEHR ? (Math.min(f, 256) - RUEHR) * 0.3 : 0, lx = 612 + 26 * Math.sin(w), ly = 566 - 9 * Math.cos(w) + 9;
    let K = { wer: "dutt", x: KX, y: B, g: G, blick: 62, lid: f > 250 ? 0 : MENSCH.lid(f, 4), ...miene(f, [[0, "ruhig", { mund: "laecheln" }], [UEB, "froh", { augen: "punkt" }], [UEB + 24, "staunt", { seh: [0.6, 0] }], [WEND, "ratlos", { seh: [0.7, 0] }], [REIN + 2, "ernst", { seh: [0.8, 0.5] }], [250, "ratlos", { mund: "gerade", seh: [-0.5, 0] }]]) };
    K.blick = mische(62, 26, sanft(lin(f, 240, 10)));
    const u = f < WEND ? 1 : f < WEND + 26 ? Math.cos(Math.PI * sanft(lin(f, WEND, 12))) : -Math.cos(Math.PI * sanft(lin(f, WEND + 26, 11)));
    const sitz = sanft(lin(f, REIN - 3, 1)), faellt = Math.min(1, ((f - REIN) / 7) ** 2 * (f > REIN ? 1 : 0)), bx = f < REIN - 12 ? fx : mische(676, SCH + 14, sanft(lin(f, REIN - 12, 10))), by = f < REIN ? fy : 520 + 82 * faellt - 7 * Math.abs(feder(f - REIN - 7, 1, 0.7, 4)), kipp = f < REIN ? 0 : 5 * faellt + feder(f - REIN - 7, 3, 0.8, 5);
    const b = Math.max(Math.abs(u), 0.12), h0 = [bx - (f < UEB + 17 ? HB : mische(HB, 92 * b, sanft(lin(f, UEB + 17, 12)))), by + (f < UEB + 17 ? 40 : mische(40, HH, sanft(lin(f, UEB + 17, 12))))], h1 = [bx - 30 * b, by + HH];
    const r0 = [KX - 10, B - 30 * G];
    K.arme = [greif(h0, sanft(lin(f, UEB + 6, 10)) * (1 - lo), { hand: "faust", haelt: true }), zeig > 0 ? greif(reichbar(K, [KX + 160, B - 72 * G]), zeig, { hand: "zeigen" }) : ru > 0 ? greif([lx, ly], ru, { hand: "faust", haelt: true }) : greif(f < UEB + 17 ? [fx - HB + 26, fy + HH] : [mische(fx - HB + 26, h1[0], sanft(lin(f, UEB + 17, 12))), h1[1]], nimm * (1 - lo), { hand: "faust", haelt: true })];
    if (f < UEB + 17 && f >= UEB) K.arme[0] = {};
    if (f >= RUEHR) K.lehne = 2 * Math.sin(w);
    const imTopf = f >= REIN, beiK = f >= UEB && !imTopf, gross = gedreht(bx, by, kipp, bild(u));
    let s = laden() + steg(40, 1880, B - 34, B + 46, 40, 22) + `<clipPath id="p102fb"><rect x="0" y="-200" width="1920" height="${B + 180}"/></clipPath><g clip-path="url(#p102fb)">${stelle(V).svg}</g>` + tresen() + schuessel.hinten;
    if (f >= AB + 14 && f < AUF - 2) s += [0, 1, 2].map(i => { const n = (f - AB - 14 - i * 6) % 18; return n >= 0 && n < 8 ? schlag(n, WX - 60 + i * 60, TH - 10, 20, 3, -2.1, -1.0, 24, 5) : ""; }).join("");
    const stiel = loeffel(lx, ly);
    if (imTopf) s += gross + stiel; else s += stiel;
    s += schuessel.vorn;
    if (beiK) K.ding = gross;
    if (ru > 0.5) { K.ding = `<clipPath id="p102fl"><rect x="0" y="0" width="1920" height="655"/></clipPath><g clip-path="url(#p102fl)">${stiel}</g>`; }
    s += stelle(K).svg + schlag(f - REIN - 7, SCH + 10, 640, 118, 8, -2.9, -0.2, 34, 5);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1021 Stein mit Kerben ----------------------------------------------- */
const p102kerben = (() => {
  const B = 936, G = 4.2, PY = 768, HAMMER = [20, 40, 60, 80, 100, 120, 138], ERTAPPT = 150, KOMMT = 152, AX = 632, MX = 1312, KY = [494, 574, 654], KANTE = 1138;
  /* Rohling: links gebrochen, rechts drei Kerben im Umriss; die unterste wächst mit jedem Schlag */
  const stein = u => {
    const kerbe = (y, t) => t < 0.03 ? `L${KANTE},${y}` : `L${KANTE + 1},${r1(y - 17 * (0.5 + 0.5 * t))}L${r1(KANTE - 82 * t)},${y + 2}L${KANTE + 1},${r1(y + 18 * (0.5 + 0.5 * t))}`;
    return form(`M806,${PY + 8}L776,706L790,640L766,566L786,470L822,404L846,336L912,302L968,312L1030,298L1086,352L1108,410L${KANTE - 4},452${kerbe(KY[0], 1)}${kerbe(KY[1], 1)}${kerbe(KY[2], u)}L1126,722L1104,${PY + 8}Z`)
      + strich(`M846,336L884,392L872,470L904,540L880,620M912,302L884,392M968,312L996,372L1046,390L1086,352M996,372L980,452M766,566L812,590L836,668L790,640M836,668L828,740M872,470L822,404M1046,390L1064,446M904,540L950,566M1010,700L1050,682L1070,730`, 3.6)
      + KY.map((y, i) => (i < 2 ? 1 : u) > 0.2 ? strich(`M${r1(KANTE - 82 * (i < 2 ? 1 : u))},${y + 2}l-20,7`, 3) : "").join("");
  };
  const latte = R => kiste(1010, 424, 34, PY - 424, WEISS, 4.5) + strich(Array.from({ length: 20 }, (_, i) => `M1010,${440 + i * 16}h${i % 5 ? 11 : 20}`).join(""), 3) + form(`M1006,${KY[2] - 9}H1050L1068,${KY[2] + 2}L1050,${KY[2] + 13}H1006Z`, GRUEN, 4);
  const SPLITTER = [[1176, PY + 160], [1210, B + 8], [1156, B + 20], [1236, B + 26], [1190, B + 32], [1258, B + 2], [1136, B + 4]];
  const splitter = (x, y, r, w, i) => gedreht(x, y, w, eck([[-r, r * 0.4], [-r * 0.3, -r * 0.8], [r * 0.9, -r * 0.4], [r * 0.6, r * 0.7]], WEISS, 3.5));
  return film("p102k", 268, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [610, 620, 1.94]], [84, [640, 620, 1.9]], [134, [1130, 610, 1.62]], [ERTAPPT + 8, [1130, 610, 1.6]], [196, [1080, 600, 1.36]], [252, [1090, 600, 1.42]]]); sicht(k);
    let s = steg(240, 1700, B - 66, B + 74, 46, 24);
    const zahl = HAMMER.filter(t => f >= t).length, letzt = [...HAMMER].reverse().find(t => f >= t) ?? -99, u = 0.1 + 0.9 * zahl / HAMMER.length, bebt = 3 * feder(f - letzt, 1, 2.4, 3);
    /* Podest, Stein, Messlatte: Ihre Marke zeigt auf die Kerbe, die gerade entsteht */
    s += kiste(782, PY + 30, 356, B + 2 - PY - 30, INK) + eck([[752, PY], [1168, PY], [1168, PY + 32], [752, PY + 32]]) + bei(bebt, 0, stein(u)) + latte(R);
    if (f < 100) s += schlag(f - letzt, 1064, 330, 26, 4, -1.3, -0.1, 34, 5);
    /* Splitter springen ab und bleiben liegen; einer fällt erst, als alle still sind */
    [...HAMMER, 238].forEach((t, i) => { const n = f - t; if (n < 0) return; const z = SPLITTER[i % 7], w = lin(n, 0, 13), x = i === 7 ? KANTE - 6 : KANTE - 40; s += splitter(mische(x, i === 7 ? 1180 : z[0], w), mische(KY[2] + 8, i === 7 ? B + 12 : z[1], w * w) - 120 * (i === 7 ? 0.2 : 1) * w * (1 - w), 13 + (i % 3) * 3, 260 * w + 40 * i, i); });
    s += schlag(f - 251, 1180, B + 8, 22, 4, -2.8, -0.3, 18, 4);
    /* Steinmetz: ferne Hand am Meißel, nahe Hand am Schlägel; ertappt dreht er sich nach vorn, Werkzeug hinter dem Rücken */
    let hol = 0.4; if (f < ERTAPPT) { hol = 0.55; for (const t of HAMMER) { if (f >= t - 11 && f < t - 4) hol = mische(0.55, 1, sanft(lin(f, t - 11, 6))); else if (f >= t - 4 && f < t) hol = 1 - lin(f, t - 4, 4) ** 2; else if (f >= t && f < t + 9) hol = 0.55 * sanft(lin(f, t + 1, 8)); } }
    const dr = sanft(lin(f, ERTAPPT + 5, 13)), ver = sanft(lin(f, ERTAPPT + 3, 14)), pfeift = f > 196 ? Math.sin((f - 196) * 0.3) : 0, blick = mische(272, 374, dr);
    const M = { wer: "bauhelm", x: MX, y: B + 14, g: G, blick, lid: f > 252 ? 0 : MENSCH.lid(f, 8), ...miene(f, [[0, "muehe", { mund: "ruhig" }], [ERTAPPT, "staunt", { seh: [-1, 0] }], [190, "ruhig", { mund: "staunen", brauen: "hoch", seh: [0.6, -0.9] }], [240, "ruhig", { mund: "staunen", brauen: "hoch", seh: [-0.9, 0.9] }], [252, "ruhig", { mund: "staunen", brauen: "hoch", seh: [0.7, -0.9] }]]), lehne: 7 * (1 - dr) - 3 * hol * (1 - dr), kopf: { neig: 5 * pfeift * dr } };
    M.beine = [0, 1].map(i => { const a = fussstand(MX, B + 14, G, 272)[i], b = fussstand(MX, B + 14, G, 14)[i], t = sanft(lin(f, ERTAPPT + 5 + 6 * (1 - i), 8)); return { fuss: [mische(a.fuss[0], b.fuss[0], t), mische(a.fuss[1], b.fuss[1], t) - 10 * Math.sin(Math.PI * t)] }; });
    const spitze = [KANTE - 82 * u + 8 - 10 * (1 - sanft(lin(f - letzt, 0, 3))) * (f - letzt < 4 ? -1 : 0), KY[2] + 2], meis = [spitze[0] + 74, KY[2] + 4], kopf = [spitze[0] + 132, KY[2] + 2];
    /* holt von unten aus, der Schlägel bleibt unter dem Gesicht */
    const ham = [mische(kopf[0] + 30, MX + 62, hol) + 10 * Math.sin(Math.PI * hol), mische(kopf[1] + 92, B - 33 * G, hol)], hw = mische(-1, 96, hol);
    const ruecken = [[MX - 6 * G, B - 32 * G], [MX + 7 * G, B - 34 * G]], arm = (zu, z, lage) => ver >= 1 ? { zu: z, hand: "faust", lage: "hinten" } : ver > 0 ? { von: { zu, hand: "faust" }, nach: { zu: z, hand: "faust" }, t: ver, hand: "faust", lage: dr > 0.45 ? "hinten" : lage } : { zu, hand: "faust", lage };
    M.arme = [arm(meis, ruecken[0], "vorn"), arm(ham, ruecken[1], "vorn")];
    const schlaegel = (x, y, w) => gedreht(x, y, w, kiste(-7, -86, 14, 112, WEISS, 4.5) + form("M-42,-116H30V-68H-42Z", INK) + strich("M-32,-104V-80", 4, WEISS)), meissel = (x, y, w) => gedreht(x, y, w, form("M-74,0L-52,-9H48V9H-52Z", WEISS, 4.5) + kiste(46, -12, 13, 24, WEISS, 4.5));
    const HA = stelle({ ...M, ding: "@@" }).haende;
    /* hinter dem Rücken schaut der Schlägel hervor */
    if (ver < 0.5) { M.hinten = meissel(HA[0][0], HA[0][1], -40 * ver); M.ding = schlaegel(HA[1][0], HA[1][1], hw + 60 * ver); } else M.hinten = meissel(HA[0][0], HA[0][1], mische(-20, -128, ver)) + schlaegel(HA[1][0] + 6, HA[1][1], mische(hw + 30, 66, ver));
    /* Bewunderer: staunt von links, kommt nach vorn herum, entdeckt die Kerben */
    const Z = 880, Y1 = B + 60, P0 = { wer: "melone", x: AX, y: B + 14, g: G, blick: 88, saat: 4, ...MIENE.froh, augen: "punkt", seh: [0.6, -0.8], arme: HAENGT, kopf: { neig: -10 } };
    let A = spiel(f, P0, [[KOMMT - 6, 6, { kopf: { neig: 0 }, ...MIENE.ruhig }], [KOMMT, "geh", [[AX + 90, Y1 - 6], [Z, Y1]], { dauer: 40 }], [KOMMT + 41, 8, { blick: 78, ...MIENE.staunt, seh: [0.9, -0.5] }], [226, 8, { ...MIENE.ratlos, seh: [1, -0.8] }], [246, 8, { ...MIENE.ratlos, seh: [0.9, 0.8] }]]);
    if (f < KOMMT) { const z1 = sanft(lin(f, 8, 12)) * (1 - sanft(lin(f, KOMMT - 14, 11))), wipp = 5 * Math.sin(f * 0.16); A.arme = [{ von: {}, nach: { winkel: [62 + wipp, 34], hand: "offen" }, t: z1, hand: "offen" }, { von: {}, nach: { winkel: [92 - wipp, 26], hand: "offen" }, t: z1, hand: "offen" }]; A.lehne = -4 * z1; }
    const zeigt = sanft(lin(f, 204, 12)) * (1 - 0.85 * sanft(lin(f, 238, 12))); if (f >= KOMMT + 42) { A.lehne = 8 * sanft(lin(f, 198, 12)); A.arme = [{}, greif(reichbar(A, [1028, KY[2] + 40], 32), zeigt, { hand: "zeigen" })]; }
    s += stelle(M).svg + stelle(A).svg;
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1022 Boot im Trockendock -------------------------------------------- */
const p102dock = (() => {
  const BO = 930, KAI = 420, L = 210, RE = 1720, G = 2.9, LOCH = [786, 768], ZU = [86, 98, 110], NAH = 66, WEIT = 124, FLUT = 138, DA = 206, KL = [10, 26, 42, 58];
  const seh = GESICHT.mime(["skeptisch", { bx: -0.8, by: 0.3 }], [...KL.flatMap(t => [[t, 3, ["kneift"]], [t + 7, 4, ["skeptisch", { bx: -0.8, by: 0.4 }]]]), [WEIT, 8, ["ruhig", { bx: 0.8, by: 0.2 }]], [FLUT + 4, 6, ["staunt", { bx: 0.6, by: 0.8 }]], [FLUT + 42, 8, ["froh", { bx: 0.2, by: 0 }]], [DA + 8, 8, ["selig"]], [DA + 34, 8, ["froh", { bx: 0.4, by: -0.2 }]]], 9);
  const rumpf = (R, zu, f) => { const haut = "M-560,-150L-500,-150L470,-150L640,-196L590,-70Q560,60 420,96H-430Q-520,70 -560,-150Z"; return kiste(-330, -330, 300, 180, WEISS, 5.5) + [-300, -220, -140].map(x => kiste(x, -300, 54, 60, INK, 4)).join("") + kiste(-352, -352, 344, 26, INK, 4) + kiste(-270, -430, 66, 80, WEISS, 5) + kiste(-270, -406, 66, 22, INK, 3) + strich("M120,-150V-430", 14) + strich("M120,-150V-430", 5, WEISS) + form("M127,-424L216,-396L127,-368Z", WEISS, 5) + form(haut, WEISS, 6) + strich("M-548,-96L598,-96M-536,-40H574M-514,16H540", 4) + form("M-560,-150L-500,-150L470,-150L640,-196L632,-170L474,-124H-556Z", INK, 4) + strich("M-300,-96v56M-60,-96v56M180,-96v56M-420,-40v56M-180,-40v56M60,-40v56M300,-40v56M-330,16v76M-90,16v80M150,16v80", 4); };
  return film("p102d", 268, function (f, R, S) {

    const [cx, cy, k] = lauf(f, [[0, [960, 640, 1.08]], [NAH - 8, [940, 640, 1.12]], [NAH + 14, [LOCH[0] + 50, LOCH[1] - 6, 2.6]], [WEIT - 6, [LOCH[0] + 50, LOCH[1] - 6, 2.6]], [WEIT + 20, [960, 560, 0.93]], [256, [960, 545, 0.94]]]); sicht(k);
    const steig = sanft(lin(f, FLUT + 4, DA - FLUT - 8)), sp = mische(BO + 2, 560, steig), heb = Math.max(0, 800 - sp - 0), auf_ = steig > 0.27, hub = auf_ ? (steig - 0.27) * 372 : 0, wog = auf_ ? 5 * Math.sin(f * 0.13) : 0, nei = auf_ ? 1.6 * Math.sin(f * 0.1) * Math.min(1, hub / 60) : 0, BX = 900, BY = 790 - hub + wog;
    /* Dock als Schnitt: Boden, Stufen links, Schieber rechts */
    let s = kiste(-700, KAI, 700 + L, 800) + kiste(RE, KAI, 1100, 800) + kiste(-700, BO, 3300, 300) + kiste(L - 4, BO + 5, RE - L + 8, 292, WEISS, 0) + strich(`M${L - 700},${KAI + 80}H${L}M${L - 700},${KAI + 160}H${L}M${L - 700},${KAI + 240}H${L}M${L - 700},${KAI + 320}H${L}M${L - 700},${KAI + 400}H${L}M${RE},${KAI + 160}h700M${RE},${KAI + 240}h700M${RE},${KAI + 320}h700M${RE},${KAI + 400}h700` + `M${L - 120},${KAI + 80}v80M${L - 120},${KAI + 240}v80M${L - 60},${KAI + 160}v80M${L - 60},${KAI + 320}v80M${RE + 60},${KAI + 160}v80M${RE + 60},${KAI + 320}v80M${RE + 120},${KAI + 240}v80`, 4) + kiste(-700, KAI - 22, 700 + L + 18, 26, INK, 4) + kiste(RE - 18, KAI - 22, 1100, 26, INK, 4);
    /* Rohr mit Schieber */
    const sch = sanft(lin(f, FLUT - 8, 8)) * (1 - sanft(lin(f, DA - 12, 8))); s += kiste(RE - 40, KAI + 86, 52, 96, INK, 5) + kiste(RE - 52, KAI + 72 - 74 * sch, 26, 116, WEISS, 5) + strich(`M${RE - 39},${KAI + 72 - 74 * sch}V${KAI - 60 - 74 * sch}`, 9) + kiste(RE - 72, KAI - 84 - 74 * sch, 66, 22, WEISS, 5);
    /* Böcke */
    s += [560, 1210].map(x => eck([[x - 74, BO], [x + 74, BO], [x + 44, 884], [x - 44, 884]], INK, 5)).join("");
    /* Wasser hinter dem Boot */
    if (f >= FLUT) { const n = f - FLUT; if (sch > 0.05) { const u = Math.min(1, n / 9), y1 = mische(KAI + 100, sp + 20, u * u); s += form(`M${RE - 40},${KAI + 92}Q${RE - 130},${KAI + 96} ${RE - 150},${y1}H${RE - 78}Q${RE - 74},${KAI + 180} ${RE - 40},${KAI + 92 + 84 * sch}Z`, R, 5) + strich([0, 1, 2].map(i => { const v = ganz(f * 14 + i * 90, 260); return `M${RE - 132 + i * 20},${Math.min(KAI + 150 + v, y1 - 34)}v30`; }).join(""), 4); } }
    const see = { oben: sp, welle: 7 * Math.min(1, steig * 6), laenge: 260, tempo: 1.4, links: L + 1, rechts: RE - 1, unten: BO + 4, strich: 5 * Q };
    if (steig > 0.01) s += NATUR.wasser("p102dw", f, see);
    /* Boot */
    const stoss = KL.reduce((a, t) => a + feder(f - t, 2.2, 1.6, 4), 0) + ZU.reduce((a, t) => a + feder(f - t, 1.2, 1.6, 4), 0);
    const zu = sanft(lin(f, NAH + 8, 8)), schl = ZU.filter(t => f >= t).length, tief = f < ZU[0] ? 0 : schl / 3;
    const loch = bei(LOCH[0] - BX, LOCH[1] - 790, form("M-26,-6L-14,-24L8,-22L25,-8L20,16L-4,25L-22,14Z", INK, 4)), pfropf = f < NAH + 8 ? "" : bei(LOCH[0] - BX, LOCH[1] - 790, eck([[-21 - 5 * tief, -21 - 5 * tief], [21 + 5 * tief, -21 - 5 * tief], [21 + 5 * tief, 21 + 5 * tief], [-21 - 5 * tief, 21 + 5 * tief]], GRUEN, 4) + strich("M-10,-12V12M4,-14V10", 3));
    s += gedreht(BX, BY, nei, bei(stoss, 0, rumpf(R) + GESICHT.miene(400, -36, 1.35, seh(f), { ab: 42, w: 5 }) + loch + (f < NAH + 24 ? "" : pfropf)));
    if (steig > 0.27) { const x0 = BX - 520, x1 = BX + 560; s += `<clipPath id="p102dk"><rect x="${x0 - 90}" y="${r1(sp + 14)}" width="${x1 - x0 + 200}" height="${r1(Math.max(1, BO - sp - 12))}"/></clipPath><g clip-path="url(#p102dk)" opacity="1">${ohne(x0 - 90, sp, x1 - x0 + 200, BO - sp + 4, "url(#p102dw)")}</g>` + strich(`M${BX - 556},${r1(sp + 14)}q40,-10 80,0t80,0t80,0t80,0t80,0t80,0t80,0t80,0t80,0t80,0t80,0t80,0t80,0`, 4.5); }
    /* Drei prüfen den Rumpf, zwei von vorn, eine in der Hocke am Loch */
    const WER = [["bauhelm", 470, 1], ["zerzaust", 676, 1], ["warn", 1120, -1]], wer = ["bauhelm", "strohhut", "beanie"];
    if (f < WEIT - 2) [446, 702, 1130].forEach((x, i) => { const r = i === 2 ? -1 : 1, bl = r > 0 ? 70 : 290, P = { wer: wer[i], x, y: BO + 28, g: G, blick: bl, saat: i + 2, lid: MENSCH.lid(f, i + 2), beine: fussstand(x, BO + 28, G, bl), ...miene(f, [[0, "ruhig"], [44, i === 1 ? "staunt" : "ruhig"]]), arme: [] }, tk = KL.map(t => t + [0, 5, 9][i]), nah = i === 1 && f > 40; let v = 1; for (const t of tk) { if (f >= t - 7 && f < t) v = 1 - lin(f, t - 4, 4) ** 2; else if (f >= t && f < t + 7) v = sanft(lin(f, t + 1, 6)); }
      let vz = 1; for (const t of ZU) { if (f >= t - 5 && f < t) vz = 1 - lin(f, t - 5, 5) ** 2; else if (f >= t && f < t + 6) vz = sanft(lin(f, t + 1, 5)); }
      const setzt = i === 1 && f >= NAH, h = setzt ? [LOCH[0] - mische(36, 40, vz), LOCH[1] + mische(40, 26, vz)] : nah ? [x + 80, BO - 156] : [x + r * mische(86, 74, v), BO - mische(128, 148, v)], w = setzt ? mische(40, -34, vz) : nah ? 0 : r * mische(58, 10, v); const arm = greif(reichbar(P, h), 1, { hand: nah && !setzt ? "zeigen" : "faust", haelt: !nah || setzt }); P.arme = r > 0 ? [{}, arm] : [arm, {}]; if (setzt && f < ZU[1]) { const an = sanft(lin(f, NAH + 2, 16)); P.arme[0] = greif(reichbar(P, [mische(LOCH[0] - 100, LOCH[0] - 30, an), mische(LOCH[1] + 100, LOCH[1] + 4, an)]), sanft(lin(f, NAH, 6)) * (1 - sanft(lin(f, ZU[0] + 3, 7))), { hand: "faust", haelt: true }); } if (!nah || setzt) { const q = reichbar(P, h); P.ding = gedreht(q[0], q[1], w, strich("M0,20V-46", 9) + kiste(-24, -66, 48, 26, INK, 4)); }
      s += stelle(P).svg; if (!nah) tk.forEach(t => { s += schlag(f - t, x + r * 128, BO - 178, 22, 5, r > 0 ? -1.4 : 1.8, r > 0 ? 1.4 : 4.5, 22, 5); }); });
    /* Nahaufnahme: Der Pfropfen kommt in das Loch, drei Schläge */
    if (f >= NAH && f < WEIT + 8) { const an = sanft(lin(f, NAH + 2, 16)); if (f < NAH + 24) s += bei(mische(-70, 0, an), mische(96, 0, an), bei(BX, 790, pfropf || bei(LOCH[0] - BX, LOCH[1] - 790, eck([[-21, -21], [21, -21], [21, 21], [-21, 21]], GRUEN, 4) + strich("M-10,-12V12M4,-14V10", 3))));
      ZU.forEach(t => { s += schlag(f - t, LOCH[0], LOCH[1], 36, 10, 0, PI2, 18, 4); }); }
    /* Danach stehen alle drei oben auf dem Kai und winken */
    if (f >= WEIT - 2) [[20, 0, 74], [140, 1, 74], [RE + 100, 2, 290]].forEach(([x, i, bl]) => { const jub = sanft(lin(f, DA + 6 + i * 4, 9)), P = { wer: wer[i], x, y: KAI - 6, g: G, blick: bl, saat: i + 2, lid: f > 248 ? 0 : MENSCH.lid(f, i + 2), beine: fussstand(x, KAI - 6, G, bl), ...miene(f, [[0, "ruhig", { seh: [0.5, 0.8] }], [DA + 4 + i * 4, "froh"]]), arme: [{}, {}] }, a = { winkel: [150 + 8 * Math.sin(f * 0.5 + i), 14], hand: "offen" }; if (jub > 0) P.arme = P.arme.map((q, j) => (j === (bl > 180 ? 0 : 1) ? { von: {}, nach: a, t: jub, hand: "offen" } : {})); s += stelle(P).svg; });
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1023 Drei Schlüssel, ein Tor ---------------------------------------- */
const p102tor = (() => {
  const SX = [620, 960, 1300], SY = 640, L = 330, RE = 1590, O = 330, U = 1010, EINZEL = 46, ZWEI = [92, 104], ALLE = 156, AUF = 172;
  const seh = GESICHT.mime(["muede", { bx: 0, by: 0.2 }], [[10, 7, ["skeptisch", { bx: -0.8, by: 0.7 }]], [EINZEL + 4, 6, ["grimmig", { bx: -0.6, by: 0.6 }]], [74, 7, ["skeptisch", { bx: 0.6, by: 0.7 }]], [ZWEI[1] + 4, 6, ["grimmig", { bx: 0.5, by: 0.6 }]], [128, 8, ["ruhig", { bx: 0, by: 0.8 }]], [ALLE, 5, ["staunt", { bx: 0, by: 0.8 }]], [AUF + 6, 8, ["froh", { bx: 0, by: 0.5 }]]], 4);
  return film("p102t", 262, function (f, R, S) {
    if (!S.h) S.h = [0, 1, 2].map(i => handZeichnen({ x: 0, y: 0, g: 0.62, haltung: "greift", ansicht: "flaeche", dreh: 0, an: "daumen", vor: ["daumen"], arm: 1600, links: i === 0, strich: 6 }));
    const [cx, cy, k] = lauf(f, [[0, [880, 520, 1.18]], [56, [900, 530, 1.16]], [110, [960, 580, 1.12]], [ALLE + 2, [960, 580, 1.12]], [214, [960, 560, 0.94]], [250, [960, 560, 0.94]]]); sicht(k);
    const kopf = f > EINZEL + 6 && f < EINZEL + 30 ? 9 * Math.sin((f - EINZEL - 6) * 0.65) * (1 - lin(f, EINZEL + 20, 10)) : f > ZWEI[1] + 6 && f < ZWEI[1] + 30 ? 9 * Math.sin((f - ZWEI[1] - 6) * 0.65) * (1 - lin(f, ZWEI[1] + 20, 10)) : 0, ruck = 3.4 * (feder(f - EINZEL - 5, 1, 1.7, 4) + feder(f - ZWEI[1] - 5, 1, 1.7, 4)), offen = f < AUF ? 0 : sanft(lin(f, AUF, 26)) + 0.03 * feder(f - AUF - 26, 1, 0.7, 6);
    let s = steg(-100, 2020, U - 26, U + 60, 60, 24);
    /* Pfosten, Sturz mit Gesicht, dahinter schwarz */
    s += ohne(L, O, RE - L, U - O, INK);
    /* Blätter mit Zahlenreihen kommen aus dem Dunkel */
    const blatt = (x, y, g, w) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${r1(g * 100) / 100})">${kiste(-46, -60, 92, 120, WEISS, 4.5) + strich("M-28,-34H28M-28,-12H16M-28,10H28M-28,32H6", 5)}</g>`;
    const bl = Array.from({ length: 13 }, (_, i) => { const n = f - AUF - 10 - i * 4.2; if (n < 0) return null; const u = Math.min(1, n / 26), e = haus(u), a = (i * 2.4) % PI2, zx = 960 + ((i * 5) % 13 - 6) * 104, zy = i < 9 ? U + 24 - 30 * zufall(i + 3) : 380; return { i, u, x: mische(960 + 120 * Math.sin(a), zx, e), y: mische(700, i < 9 ? U + 30 * zufall(i + 3) : U + 20, u * u) - 300 * Math.sin(Math.PI * u) * (0.6 + 0.5 * zufall(i + 11)), g: mische(0.22, 1.35, e), w: mische(-60, (zufall(i + 20) - 0.5) * 50, e), liegt: u >= 1 }; }).filter(Boolean);
    const zeig = q => q.liegt || q.u > 0.75 ? `<g transform="translate(${r1(q.x)} ${r1(q.y)}) scale(1 ${r1(mische(1, 0.34, lin(q.u, 0.75, 0.25)) * 100) / 100}) translate(${r1(-q.x)} ${r1(-q.y)})">${blatt(q.x, q.y, q.g, q.w)}</g>` : blatt(q.x, q.y, q.g, q.w);
    s += bl.filter(q => q.u < 0.3).map(zeig).join("");
    /* zwei Torflügel, öffnen sich nach außen; Riegel über die Mitte */
    const br = (RE - L) / 2, fluegel = d => { const c = mische(1, 0.2, offen), v = 54 * Math.sin(Math.PI * Math.min(1, offen) * 0.5), x0 = d < 0 ? L : RE, x1 = x0 - d * br * c, X = u => mische(x0, x1, u), Y = (u, y) => y + (y > 670 ? 1 : -1) * v * u * Math.abs(y - 670) / 340, P = (u, y) => [X(u), Y(u, y)]; let g = eck([P(0, O), P(1, O), P(1, U), P(0, U)], WEISS, 6); g += strich([0.25, 0.5, 0.75].map(u => `M${ecken([P(u, O)])}L${ecken([P(u, U)])}`).join(""), 4) + [O + 70, U - 110].map(y => eck([P(0, y), P(0.9, y), P(0.9, y + 40), P(0, y + 40)], INK, 4)).join(""); return g; };
    s += bei(ruck, 0, fluegel(-1) + fluegel(1));
    s += kiste(L - 130, 300, 134, U - 290) + kiste(RE - 4, 300, 134, U - 290) + strich(`M${L - 130},480H${L}M${L - 130},660H${L}M${L - 130},840H${L}M${RE},480h130M${RE},660h130M${RE},840h130`, 4) + gedreht(960, 210, kopf * 0.16, bei(-960 + kopf * 0.8, -210, kiste(L - 176, 96, RE - L + 352, 228) + kiste(L - 200, 74, RE - L + 400, 30, INK, 4) + GESICHT.miene(960, 200, 1.9, seh(f), { ab: 46, w: 6 })));
    /* Lampe geht an, sobald alle drei drehen */
    s += kiste(1380, 168, 84, 84, INK, 5) + ohne(1396, 184, 52, 52, f >= ALLE + 5 ? GRUEN : WEISS) + strich("M1396,184h52v52h-52Z", 4) + schlag(f - ALLE - 5, 1422, 210, 62, 10, 0, PI2, 34, 6);
    /* Balken mit drei Schlössern */
    const fall_ = f < AUF - 4 ? 0 : lin(f, AUF - 4, 14), bw = 26 * fall_, by = SY + 700 * fall_ * fall_; if (fall_ < 1) s += gedreht(960 + ruck, by, bw, kiste(-520, -78, 1040, 156, INK, 6) + SX.map(x => kiste(x - 960 - 62, -62, 124, 124, WEISS, 5) + strich(`M${x - 960 - 48},-48l0,0M${x - 960 + 48},-48l0,0M${x - 960 - 48},48l0,0M${x - 960 + 48},48l0,0`, 11)).join(""));
    /* Hände: kommen von unten, drehen, lassen los */
    const kom = [14, 78, 124], dreh = (i) => { let w = 0; const z = (a, n = 9, r = 14) => { w = Math.max(w, sanft(lin(f, a, n)) * (1 - sanft(lin(f, a + r, 9)))); }; if (i === 0) { z(EINZEL, 6); z(ZWEI[0], 6); } if (i === 1) z(ZWEI[1], 6); return Math.max(w, sanft(lin(f, ALLE - 4, 8))); };
    SX.forEach((x, i) => { const an = haus(lin(f, kom[i], 18)), ab = sanft(lin(f, AUF - 6, 12)); if (an <= 0 || ab >= 1) return; const w = 62 * dreh(i) * (dreh(i) > 0.45 && f < ALLE - 4 ? 0.42 / dreh(i) + 0.0 : 1), y = SY + 640 * (1 - an) + 900 * ab * ab, X = x + ruck; s += gedreht(X, y, w * 0.45, bei(0, 40, S.h[i].ganz)) + gedreht(X, y, w, kiste(-46, -56, 92, 92, INK, 5) + ohne(-24, -36, 48, 44, WEISS) + strich("M-24,-36h48v44h-48Z", 4)) + gedreht(X, y, w * 0.45, bei(0, 40, S.h[i].vorn)); if (an >= 1 && f < ALLE) s += schlag(f - kom[i] - 18, x, SY, 74, 6, 0, PI2, 18, 5); s += schlag(f - ALLE - 3, x, SY, 84, 9, 0, PI2, 30, 6); });
    s += bl.filter(q => q.u >= 0.3).map(zeig).join("");
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1024 Bohrturm im Vorgarten ----------------------------------------- */
const p102turm = (() => {
  const B = 930, G = 4.2, TX = 470, MX = 806, TH = B - 150, GX = [1785, 1675, 1565, 1455, 1345], V0 = 66, JE = 23, ZU = 212, NX = 996;
  /* Turm: Fachwerk aus Tinte, oben die Rolle, in der Mitte das Gestänge */
  const turm = (hub, zitter) => {
    const y0 = B - 30, y1 = -330, b0 = 170, b1 = 34, breit = y => b0 + (b1 - b0) * (y0 - y) / (y0 - y1), x = (y, s) => s * breit(y); let d = "";
    const st = [y0, 760, 620, 490, 370, 260, 158, 64, -22, -100, -172, -238, y1];
    for (let i = 1; i < st.length; i++) d += `M${r1(x(st[i], -1))},${st[i]}H${r1(x(st[i], 1))}` + (i > 1 ? `M${r1(x(st[i - 1], -1))},${st[i - 1]}L${r1(x(st[i], 1))},${st[i]}M${r1(x(st[i - 1], 1))},${st[i - 1]}L${r1(x(st[i], -1))},${st[i]}` : "");
    return bei(TX + zitter, 0, strich(d, 8) + strich(`M${-b0},${y0}L${-b1},${y1}M${b0},${y0}L${b1},${y1}`, 19) + kiste(-56, y1 - 40, 112, 44, INK) + strich(`M0,${y1}V${470 + hub}`, 4) + kiste(-26, 470 + hub, 52, 62, INK) + strich(`M-14,${490 + hub}H14M-14,${510 + hub}H14`, 4, WEISS) + kiste(-9, 532 + hub, 18, y0 - 540 - hub, WEISS, 5) + strich([0, 1, 2, 3, 4, 5].map(i => { const y = 560 + ((i * 60 + hub * 2.4) % 340 + 340) % 340; return y < y0 - 20 ? `M-9,${r1(y)}l18,-12` : ""; }).join(""), 3.5) + kiste(-46, y0 - 26, 92, 30, INK));
  };
  const motor = (f, rauch) => { const x = 160, y = B - 26, q = 4 * Math.sin(f * 1.3); return kiste(x - 74, y - 96 + q * 0.4, 148, 96, INK) + ring(x + 30, y - 48, 26, WEISS, 5) + gedreht(x + 30, y - 48, f * 24, strich("M-22,0H22M0,-22V22", 5)) + kiste(x - 54, y - 136 + q, 20, 42, WEISS, 5) + strich(`M${x - 50},${y - 70}H${x - 14}M${x - 50},${y - 52}H${x - 14}M${x - 50},${y - 34}H${x - 14}`, 4, WEISS) + [0, 1, 2].map(i => { const n = (f + i * 11) % 33; return ring(x - 44 - n * 1.6 + 8 * Math.sin(n * 0.3 + i), y - 150 - n * 5.2, 6 + n * 0.75 * (1 - Math.max(0, n - 25) / 9), WEISS, 4); }).join("") + strich(`M${x + 74},${y - 30}C${x + 130},${y - 30} ${TX - 210},${y - 6} ${TX - 60},${y - 14}`, 14) + strich(`M${x + 74},${y - 30}C${x + 130},${y - 30} ${TX - 210},${y - 6} ${TX - 60},${y - 14}`, 5, WEISS); };
  const haeuschen = (x, y, b, h, s) => kiste(x - b / 2, y - h, b, h, WEISS, 4.5) + eck([[x - b / 2 - 26, y - h], [x + b / 2 + 26, y - h], [x + b / 2 - 40, y - h - 120], [x - b / 2 + 40, y - h - 120]], WEISS, 4.5) + kiste(x + s * b * 0.26 - 40, y - 170, 80, 170, INK, 4) + kiste(x - s * b * 0.2 - 52, y - 180, 104, 90, WEISS, 4) + strich(`M${x - s * b * 0.2},${y - 180}v90M${x - s * b * 0.2 - 52},${y - 135}h104`, 4);
  const baum = (x, y, h, r) => kiste(x - 9, y - h, 18, h, WEISS, 4) + ring(x, y - h - r * 0.7, r, WEISS, 4.5) + strich(`M${x - r * 0.4},${y - h - r * 0.8}q${r * 0.2},${r * 0.24} ${r * 0.5},0M${x},${y - h - r * 0.3}q${r * 0.2},${r * 0.2} ${r * 0.45},0`, 3.2);
  const zaun = () => [1096, 1128, 1160].map((x, i) => form(`M${x - 11},${B + 6}V${B - 118}L${x},${B - 136}L${x + 11},${B - 118}V${B + 6}Z`, WEISS, 4.5)).join("") + kiste(1078, B - 98, 100, 14, WEISS, 4.5) + kiste(1078, B - 44, 100, 14, WEISS, 4.5);
  /* Krug, Griff rechts, Ausguss links; Mitte des Bodens (0, 0). Der Spiegel bleibt waagerecht und immer gleich hoch */
  const KRUG = "M-40,0H40L46,-116L-50,-116L-72,-134L-52,-96Z";
  const krug = (x, y, w, R) => { const a = w * Math.PI / 180, um = (p, q) => [x + p * Math.cos(a) - q * Math.sin(a), y + p * Math.sin(a) + q * Math.cos(a)], [ax, ay] = um(-56, -110), [mx, my] = um(0, -92), sp = mische(my, ay + 3, sanft(-w / 40)), g = d => gedreht(x, y, w, d);
    return g(strich("M44,-98C104,-104 96,-14 41,-20", 19) + strich("M44,-98C104,-104 96,-14 41,-20", 9, WEISS) + form(KRUG, WEISS, 0)) + `<clipPath id="p102tk"><path d="${KRUG}" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})"/></clipPath><g clip-path="url(#p102tk)">` + ohne(x - 200, sp, 400, 300, R) + ohne(x - 200, sp, 400, 13, GRUEN) + strich(`M${x - 200},${sp}h400M${x - 200},${sp + 13}h400`, 3.4) + "</g>" + g(form(KRUG, "none", 5)); };
  const glas = (x, y, voll, R) => { const h = 62 * voll; return form(`M${x - 25},${y - 78}H${x + 25}L${x + 20},${y}H${x - 20}Z`, WEISS, 0) + (voll > 0.02 ? form(`M${x - 20 - 5 * h / 78},${r1(y - h - 3)}H${x + 20 + 5 * h / 78}L${x + 19},${y - 3}H${x - 19}Z`, R, 3) : "") + form(`M${x - 25},${y - 78}H${x + 25}L${x + 20},${y}H${x - 20}Z`, "none", 4.5); };
  return film("p102t", 278, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [560, 470, 0.98]], [34, [590, 480, 1]], [74, [1700, 660, 1.36]], [98, [1650, 660, 1.4]], [150, [1470, 670, 1.46]], [178, [1330, 650, 1.36]], [232, [1130, 640, 1.3]], [262, [1030, 560, 0.99]]]); sicht(k);
    const an = f < 236 ? 1 : 1 - sanft(lin(f, 236, 14)), hub = 30 * Math.sin(f * 0.24) * an, zitter = 2.2 * Math.sin(f * 2.1) * an;
    /* Nachbarin: ein Schritt nach links, ein Glas; zum Schluss reicht sie eines über den Zaun */
    const NY = B - 34, xs = GX.map(x => x + 200); let Nx = xs[0], beine = null;
    for (let i = 1; i < 5; i++) { const ab = V0 + i * JE - 5; if (f >= ab) { const t = tritt(f, ab, 11, xs[i - 1], xs[i], NY, G); Nx = t.x; beine = t.beine; } }
    const E0 = V0 + 5 * JE; for (const [ab, von, bis] of [[E0 + 1, xs[4], 1432], [E0 + 14, 1432, 1318]]) if (f >= ab) { const t = tritt(f, ab, 12, von, bis, NY, G); Nx = t.x; beine = t.beine; }
    const i = klemme(Math.floor((f - V0 + 5) / JE), 0, 4), n = f - V0 - i * JE, giesst = f >= V0 - 8 && f < E0 ? sanft(lin(n, 0, 5)) * (1 - sanft(lin(n, 14, 4))) : 0, w = -58 * giesst, fuell = j => sanft(lin(f - V0 - j * JE, 4, 11));
    const kp = [Nx - 14 - 36 * giesst, TH - 62 - 28 * giesst], ka = w * Math.PI / 180, griff = [kp[0] + 82 * Math.cos(ka) + 34 * Math.sin(ka), kp[1] + 82 * Math.sin(ka) - 34 * Math.cos(ka)];
    const greift = sanft(lin(f, E0 + 8, 8)), gibt = sanft(lin(f, E0 + 17, 13)), da = f >= ZU + 14, ZG = [1134, B - 208], glasort = [mische(GX[4], ZG[0], gibt), mische(TH, ZG[1] + 40, gibt) - 60 * Math.sin(Math.PI * gibt)];
    const N = { wer: "strohhut", x: Nx, y: NY, g: G, blick: f < E0 ? -18 : mische(-18, -42, sanft(lin(f, E0, 8))), lid: f > 258 ? 0 : MENSCH.lid(f, 5), ...miene(f, [[0, "ruhig", { mund: "laecheln", seh: [-0.5, 0.7] }], [E0, "froh", { augen: "punkt", seh: [-0.9, 0] }], [ZU + 16, "froh"]]), ...(beine ? { beine } : {}) };
    const los = sanft(lin(f, ZU + 16, 9));
    N.arme = [greif([glasort[0] + 18, glasort[1] - 40], greift * (1 - los), { hand: "faust", haelt: true }), { zu: griff, hand: "faust", haelt: true }];
    /* Nachbar am Turm: wartet, bekommt einen Tropfen, schaut hinüber, geht zum Zaun */
    const TR = 44, trinkt = sanft(lin(f, ZU + 24, 11)), P0 = { wer: "schnauzer", x: MX, y: B, g: G, blick: 272, saat: 8, ...MIENE.froh, augen: "punkt", seh: [-0.6, -0.9], arme: HAENGT };
    let M = spiel(f, P0, [[TR + 2, 6, { ...MIENE.staunt, seh: [-0.4, 1], kopf: { neig: 14 } }], [150, 12, { blick: 90, ...MIENE.staunt, kopf: { neig: 0 } }], [172, "geh", NX, { dauer: ZU - 174 }], [ZU + 34, 6, MIENE.froh]]);
    if (f < 150) M.arme = f < TR - 4 ? [{ von: {}, nach: { winkel: [118, 40], hand: "offen" }, t: 0.5 + 0.5 * Math.min(1, lin(f, 0, 10)) }, { winkel: [96, 46], hand: "offen" }] : [{ von: { winkel: [118, 40], hand: "offen" }, nach: {}, t: sanft(lin(f, TR + 2, 12)) }, { von: { winkel: [96, 46], hand: "offen" }, nach: {}, t: sanft(lin(f, TR + 2, 12)) }];
    const mund = [M.x + 62, B - 72 * G], halt = [mische(ZG[0] - 18, mund[0] + 6, trinkt), mische(ZG[1], mund[1] + 34, trinkt)];
    if (f >= ZU + 2) { M.arme = [{}, greif(reichbar(M, halt), sanft(lin(f, ZU + 2, 10)), { hand: f < ZU + 11 ? "offen" : "faust", haelt: true })]; M.kopf = { neig: -10 * trinkt }; }
    let s = NATUR.wolke(980, 60, 300, { form: 1, strich: 5 * Q }) + NATUR.wolke(1700, 190, 260, { form: 0, strich: 5 * Q }) + NATUR.wolke(2080, 40, 260, { form: 2, strich: 5 * Q });
    s += haeuschen(300, B - 44, 400, 300, -1) + haeuschen(1880, B - 44, 420, 300, 1) + baum(2140, B - 44, 250, 78);
    s += steg(20, 2230, B - 46, B + 40, 40, 22);
    s += turm(hub, zitter) + motor(f * an, 1);
    /* Eimer unter dem Hahn, ein Tropfen fällt hinein */
    const ex = TX + 212, ey = B + 4, tf = f - TR + 14; s += strich(`M${TX + 40},${B - 40}H${ex - 26}Q${ex},${B - 40} ${ex},${B - 98}`, 0) + strich(`M${TX + 20},${B - 176}H${ex - 14}Q${ex},${B - 176} ${ex},${B - 150}`, 24) + strich(`M${TX + 20},${B - 176}H${ex - 14}Q${ex},${B - 176} ${ex},${B - 152}`, 12, WEISS);
    s += tf >= 0 && tf < 14 ? form(`M${ex},${B - 158 + 0.55 * tf * tf}q-11,18 0,24q11,-6 0,-24Z`, INK, 0) : "";
    s += form(`M${ex - 46},${ey - 78}H${ex + 46}L${ex + 34},${ey}H${ex - 34}Z`, WEISS) + `<ellipse cx="${ex}" cy="${ey - 78}" rx="46" ry="10" fill="${INK}"/>` + strich(`M${ex - 46},${ey - 78}Q${ex - 60},${ey - 20} ${ex},${ey - 22}T${ex + 46},${ey - 78}`, 4) + schlag(f - TR, ex, ey - 82, 16, 3, -2.3, -0.8, 18, 4);
    const nk = krug(kp[0], kp[1], w, R), strahl = giesst > 0.7 && n > 3 && n < 16 ? (() => { const a = ka, x = kp[0] - 72 * Math.cos(a) + 134 * Math.sin(a), y = kp[1] - 72 * Math.sin(a) - 134 * Math.cos(a), z = TH - 62 * fuell(i) - 4; return strich(`M${x},${y}Q${GX[i] + 2},${y + 6} ${GX[i]},${z}`, 13) + strich(`M${x},${y}Q${GX[i] + 2},${y + 6} ${GX[i]},${z}`, 5, WEISS); })() : "";
    N.ding = nk; const inHand = greift > 0.9;
    const gl = glas(glasort[0], glasort[1], 1, R);
    s += zaun();
    const tisch = [1300, 1830].map(x => kiste(x - 9, TH + 10, 18, B - TH - 4, WEISS, 4.5)).join("") + kiste(1272, TH, 586, 20);
    s += stelle({ ...N, ding: inHand && f < ZU + 14 ? gl + nk : nk }).svg + tisch + GX.map((x, j) => j === 4 && inHand ? "" : glas(x, TH, fuell(j), R)).join("") + strahl;
    if (f >= ZU + 13) { const h = stelle(M).haende[1]; M.ding = gedreht(h[0], h[1], -24 * trinkt, bei(0, 38, glas(0, 0, 1 - 0.5 * sanft(lin(f, ZU + 36, 14)), R))); }
    s += stelle(M).svg;
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1025 Fass voller Listen --------------------------------------------- */
const p102fass = (() => {
  const B = 900, G = 4.1, FX = 960, FO = 650, HEB = 26, NIMM = [66, 112, 156], N = [5, 9, 15, 26], STEIG = 188;
  const seh = GESICHT.mime(["angst", { bx: -0.8, by: 0 }], [[HEB, 5, ["kneift"]], [HEB + 14, 7, ["skeptisch", { bx: -0.9, by: -0.2 }]], [NIMM[0] + 6, 6, ["staunt", { bx: 0, by: -1 }]], [NIMM[0] + 26, 7, ["ruhig", { bx: 0.9, by: 0 }]], [NIMM[1] + 8, 6, ["staunt", { bx: 0, by: -1 }]], [NIMM[1] + 26, 7, ["froh", { bx: -0.8, by: 0 }]], [NIMM[2] + 14, 7, ["lacht"]], [226, 8, ["froh", { bx: 0, by: -0.4 }]]], 8);
  const liste = (b = 74, h = 100) => kiste(-b / 2, -h, b, h, WEISS, 4.5) + strich([0.2, 0.4, 0.6, 0.8].map((v, i) => `M${-b / 2 + 12},${r1(-h + h * v)}h8M${-b / 2 + 28},${r1(-h + h * v)}h${[30, 20, 32, 16][i] * b / 74}`).join(""), 4);
  return film("p102l", 272, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [930, 700, 1.55]], [40, [940, 690, 1.5]], [100, [960, 640, 1.22]], [NIMM[2], [960, 620, 1.16]], [222, [960, 510, 0.92]], [262, [960, 508, 0.93]]]); sicht(k);
    let s = steg(180, 1740, B - 40, B + 60, 50, 24);
    /* Was im Fass steckt: Bei jedem Griff springen mehr Listen nach, als fehlen */
    const da = []; for (let i = 0; i < N[3] + 14; i++) { const j = i < N[0] ? -1 : i < N[1] ? 0 : i < N[2] ? 1 : 2, t = j < 0 ? -20 : j < 2 ? NIMM[j] + 12 + (i - N[j]) * 2.4 : NIMM[2] + 12 + (i - N[2]) * 2.3; if (f < t) continue; const u = lin(f, t, 9), e = haus(u), q = zufall(i * 5 + 2), st = Math.max(0, i - 4), hoehe = 6 + 15.5 * st, br = 118 * (1 - 0.35 * Math.min(1, st / 34)); da.push({ i, x: FX + (q - 0.5) * 2 * br, y: FO + 40 - hoehe * e - 110 * Math.sin(Math.PI * u) * (j >= 0 ? 1 : 0), w: (zufall(i + 60) - 0.5) * 46 * (st > 0 ? 1 : 0.7) + (1 - u) * 90 * (j >= 0 ? 1 : 0) * (q > 0.5 ? 1 : -1) }); }
    const wank = 2.2 * Math.sin(f * 0.16) * lin(f, STEIG, 20);
    const deckel = HEB, auf_ = sanft(lin(f, deckel, 7)), weg_ = lin(f, deckel + 5, 20);
    s += `<ellipse cx="${FX}" cy="${FO + 8}" rx="158" ry="24" fill="${INK}" stroke="${INK}" stroke-width="5"/>`;
    const hol = NIMM.map(t => sanft(lin(f, t, 8)));
    if (f > deckel + 1) s += gedreht(FX, FO + 40, wank, bei(-FX, -FO - 40, da.map(q => gedreht(q.x, q.y + 20, q.w, liste())).join("")));
    /* Fass aus Dauben, eckig geschnitten, zwei schwarze Reifen */
    const prall = [HEB, ...NIMM.map(t => t + 12)].reduce((a, t) => a + feder(f - t, 0.05, 0.8, 6), 0), fass = eck([[-160, -258], [160, -258], [194, -184], [194, -76], [160, 0], [-160, 0], [-194, -76], [-194, -184]], WEISS, 6) + strich("M-96,-258L-116,-184V-76L-96,0M96,-258L116,-184V-76L96,0M-32,-258L-38,-184V-76L-32,0M32,-258L38,-184V-76L32,0", 3) + eck([[-172, -232], [172, -232], [184, -204], [-184, -204]], INK, 4) + eck([[-184, -54], [184, -54], [172, -26], [-172, -26]], INK, 4) + ohne(-108, -196, 216, 136, WEISS) + GESICHT.miene(0, -142, 1.35, seh(f), { ab: 40, w: 5.5 });
    s += `<g transform="translate(${FX} ${B + 8}) scale(${r1((1 + prall) * 1000) / 1000} ${r1((1 - prall) * 1000) / 1000})">${fass}</g>` + strich(`M${FX - 158},${FO + 10}A158,24 0 0 0 ${FX + 158},${FO + 10}`, 5);
    /* Deckel springt ab */
    if (weg_ < 1) s += gedreht(FX + 300 * weg_, FO - 6 - 26 * auf_ - 380 * Math.sin(Math.PI * Math.min(1, weg_ * 0.9)) + 330 * weg_ * weg_, -10 * auf_ + 420 * weg_, kiste(-168, -14, 336, 28, INK, 5) + kiste(-24, -34, 48, 20, WEISS, 4.5)); else s += "";
    if (f >= deckel + 25) s += gedreht(1300, B - 8, 0, kiste(-168, 22, 336, 18, INK, 5) + eck([[-140, -12], [140, -12], [168, 22], [-168, 22]], WEISS, 5) + strich("M-70,-12L-84,22M0,-12V22M70,-12L84,22", 3) + kiste(-24, -10, 48, 16, INK, 4));
    s += schlag(f - deckel - 2, FX, FO, 190, 9, -2.8, -0.3, 40, 7);
    /* Drei greifen zu, jede geht mit einer Liste und das Fass wird voller */
    const wer = [["vollbart", 1, 560, 330], ["dutt", -1, 1354, 1590], ["beanie", 1, 560, 560]];
    wer.forEach(([w, r, x0, x1], i) => {
      const t = NIMM[i], kom = i === 0 ? -60 : t - 34, von = i === 2 ? 60 : i === 1 ? 1940 : x0, geh = t + 24; if (f < kom) return;
      const nr = r > 0 ? 82 : 278, platz = x0 + (r > 0 ? 160 : -160); let P = spiel(f, { wer: w, x: i ? von : platz, y: B + 34 + i * 6, g: G, blick: nr, saat: i + 3 }, [...(i ? [[kom, "geh", platz, { dauer: 26, blick: nr }]] : []), ...(i < 2 ? [[geh, "geh", x1, { dauer: 24, rueckwaerts: false }], [geh + 26, 12, { blick: nr }]] : [[geh, "geh", platz - 60, { dauer: 14 }], [geh + 16, 10, { blick: nr }]])]);
      P = { ...P, arme: [...P.arme], ...miene(f, [[0, "ruhig"], [t, "froh", { augen: "punkt" }], [t + 16, "staunt", { seh: [0.6, -0.6] }], [geh + 4, "froh", { augen: "punkt" }], [STEIG + 14, "staunt", { seh: [0.7, -0.9] }], [238, "froh"]]), lid: f > 252 ? 0 : MENSCH.lid(f, i + 3) };
      const ar = r > 0 ? 1 : 0, an = sanft(lin(f, t - 9, 9)), zu = sanft(lin(f, t + 2, 12)), ziel = [mische(FX - r * 132, P.x + r * 92, zu), mische(FO - 40, B - 46 * G, zu)], gr = reichbar(P, ziel, 33);
      if (i === 0 && f < 50) { const he = sanft(lin(f, 4, 10)), h = [FX - 176, FO - 4 - 34 * auf_], lo = sanft(lin(f, deckel + 6, 10)); P.arme = [greif(reichbar(P, [h[0] - 18, h[1] + 22], 34), he * (1 - lo), { hand: "faust", haelt: true }), greif(reichbar(P, h, 34), he * (1 - lo), { hand: "faust", haelt: true })]; const st = greifHand(P); P.ding = he * (1 - lo) > 0.9 ? gedreht(st[0], st[1], 24 - 30 * auf_, kiste(-90, -7, 150, 14, WEISS, 4.5)) : ""; }
      else if (an > 0) { P.arme[ar] = greif(gr, an, { hand: "faust", haelt: true }); if (f >= t) P.ding = gedreht(gr[0] + r * 8, gr[1] + 26, r * mische(14, -5, zu), liste() + (i === 2 ? kiste(11, -100, 26, 26, GRUEN, 4) : "")); }
      s += stelle(P).svg;
    });
    NIMM.forEach(t => { s += schlag(f - t - 14, FX, FO - 90, 190, 8, -2.7, -0.44, 36, 6); });
    return kamera(cx, cy, k, s);
  });
  function greifHand(P) { return stelle({ ...P, ding: "@@" }).haende[1]; }
})();
/* ---- 1026 Bürste in der Schatztruhe -------------------------------------- */
const p102truhe = (() => {
  const B = 880, G = 4.1, LX = 1180, RX = 1180, RY = 250, ZUEGE = [4, 25, 46, 67], GX = 692, SCHW = 90, STEHT = 108, AUF = 130, ROLL = 154, TX = 900, FX = 560;
  const kasten = (offen, R) => { const d = offen * 104; return { hinten: ohne(-118, -86, 236, 30, INK), deckel: `<g transform="translate(0 -84) scale(1 ${r1((1 - 1.75 * offen) * 100) / 100})">` + eck([[-128, 0], [-128, -44], [-96, -76], [96, -76], [128, -44], [128, 0]], offen > 0.57 ? INK : WEISS, 5.5) + (offen > 0.57 ? "" : strich("M-70,0V-76M70,0V-76", 5)) + "</g>", vorn: kiste(-128, -86, 256, 86, WEISS, 5.5) + kiste(-84, -86, 26, 86, INK, 4) + kiste(58, -86, 26, 86, INK, 4) + kiste(-24, -92, 48, 44, INK, 4) + ohne(-6, -76, 12, 14, WEISS) }; };
  return film("p102b", 266, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [900, 600, 1.06]], [84, [900, 600, 1.1]], [STEHT + 6, [840, 660, 1.4]], [AUF + 14, [850, 700, 1.72]], [ROLL + 6, [840, 700, 1.66]], [ROLL + 46, [700, 650, 1.12]], [252, [720, 650, 1.14]]]); sicht(k);
    /* Zug für Zug kommt die Truhe hoch */
    const zug = ZUEGE.reduce((a, t) => a + sanft(lin(f, t + 8, 12)) / 4, 0), sack = ZUEGE.reduce((a, t) => a + 0.05 * Math.sin(Math.PI * lin(f, t + 20, 8)), 0), ty0 = mische(B + 330, B - 60, zug - sack), tx = mische(LX, TX, sanft(lin(f, SCHW, 14))), ty = f < SCHW ? ty0 : f < SCHW + 14 ? mische(B - 60, B - 46, lin(f, SCHW, 14)) - 30 * Math.sin(Math.PI * lin(f, SCHW, 14)) : mische(B - 46, B + 22, lin(f, SCHW + 14, 4) ** 2), pend = f < SCHW ? 2.4 * Math.sin(f * 0.21) : 9 * Math.sin(Math.PI * lin(f, SCHW, 16));
    let s = "";
    /* Boden im Schnitt mit Schacht */
    const erd = `M-600,${B + 6}H${LX - 160}V1300H-600Z`, erd2 = `M${LX + 160},${B + 6}H2600V1300H${LX + 160}Z`;
    s += ohne(LX - 160, B + 6, 320, 460, INK) + form(erd, WEISS, 6) + form(erd2, WEISS, 6) + strich([[-60, 960], [120, 1010], [330, 950], [500, 1030], [690, 960], [880, 1020], [1420, 950], [1560, 1020], [1760, 960], [1930, 1030]].map(([x, y]) => `M${x},${y}h46m16,0h14`).join(""), 4);
    /* Dreibein mit Rolle */
    s += strich(`M${RX},${RY}L${RX - 250},${B + 4}M${RX},${RY}L${RX + 250},${B + 4}`, 20) + strich(`M${RX},${RY}L${RX - 250},${B + 4}M${RX},${RY}L${RX + 250},${B + 4}`, 9, WEISS) + kiste(RX - 34, RY - 34, 68, 30, INK, 5) + strich(`M${RX},${RY - 4}V${RY + 40}`, 9) + ring(RX, RY + 48, 30, WEISS, 6) + ring(RX, RY + 48, 8, INK, 2);
    /* Figur zieht am Seil, hängt sich hinein */
    const zieht = ZUEGE.reduce((a, t) => a + sanft(lin(f, t + 6, 11)) * (1 - sanft(lin(f, t + 20, 8))), 0), seil = f < STEHT, loest = sanft(lin(f, STEHT - 2, 10));
    let P = { ...spiel(f, { wer: "locken-kurz", x: FX, y: B + 26, g: G, blick: 82, saat: 3 }, [[STEHT + 4, "geh", GX, { dauer: 16, blick: 82 }]]), lid: f > 246 ? 0 : MENSCH.lid(f, 3), ...miene(f, [[0, "muehe"], [STEHT, "froh"], [AUF + 12, "staunt"], [AUF + 22, "ratlos", { seh: [0.9, 0.7] }], [ROLL + 6, "staunt", { seh: [0.5, 0.9] }], [ROLL + 34, "staunt", { seh: [-0.4, 0.9] }], [ROLL + 56, "ernst"], [226, "ratlos", { seh: [0.9, 0.4] }]]) };
    if (f < STEHT + 4) P.lehne = (-15 * zieht + 5) * (1 - loest);
    const g0 = [FX + mische(98, 64, zieht), B - mische(214, 150, zieht)], g1 = [g0[0] - 26, g0[1] + 24];
    if (f < STEHT + 4) P.arme = [greif(reichbar(P, g1, 34), 1 - loest, { hand: "faust", haelt: true }), greif(reichbar(P, g0, 34), 1 - loest, { hand: "faust", haelt: true })];
    const st0 = stelle(P).haende;
    if (seil || loest < 0.4) s += strich(`M${RX - 20},${RY + 26}L${r1(st0[1][0])},${r1(st0[1][1])}L${r1(st0[0][0])},${r1(st0[0][1])}Q${r1(st0[0][0] - 30)},${B - 40} ${FX + 80},${B + 22}q60,16 90,2t-60,-16`, 7);
    /* Truhe am Seil, dann am Boden, Deckel klappt hoch */
    const offen = sanft(lin(f, AUF, 10)) + 0.08 * feder(f - AUF - 9, 1, 0.9, 5), T = kasten(offen, R), haengt = f < SCHW + 18;
    if (haengt) { const sx = tx, sy = ty - 160; s += strich(`M${RX + (f >= SCHW ? 0 : 22)},${RY + 60}L${sx},${sy - 30}M${sx},${sy - 30}L${sx - 104},${ty - 80}M${sx},${sy - 30}L${sx + 104},${ty - 80}`, 6); }
    const setz = feder(f - SCHW - 18, 5, 1.4, 4), inn = f >= AUF + 3;
    let tr = T.hinten; if (offen > 0.57) tr += T.deckel;
    const hebt = haus(lin(f, AUF + 6, 14)), nimm = sanft(lin(f, 220, 14));
    /* Bürste, Lappen und die zusammengerollte Liste */
    const buerste = kiste(-58, -14, 116, 24, GRUEN, 5) + strich("M-50,14v24M-36,14v26M-22,14v24M-8,14v26M6,14v24M20,14v26M34,14v24M48,14v26", 6);
    if (inn && f < 220) tr += gedreht(-62, -86 - 34 * hebt, -24, buerste);
    if (inn) tr += form(`M26,${-60 - 40 * hebt}q14,-34 40,-22t44,-6q8,30 -8,60H24Z`, R, 5) + strich(`M44,${-66 - 40 * hebt}q10,20 4,40M78,${-70 - 40 * hebt}q-6,20 4,44`, 4);
    tr += T.vorn; if (offen <= 0.57) tr += T.deckel;
    s += haengt ? `<g transform="translate(${r1(tx)} ${r1(ty)}) rotate(${r1(pend)})">${tr}</g>` : bei(tx, ty - setz, tr);
    /* Erde vor dem Schacht verdeckt nichts: Truhe hängt im Schwarzen */

    if (f >= STEHT + 20 && f < ROLL) { const an = sanft(lin(f, AUF - 9, 8)) * (1 - sanft(lin(f, AUF + 10, 9))), m = sanft(lin(f, AUF, 10)); P.lehne = 13 * an; P.arme = [{}, greif(reichbar(P, [TX - mische(112, 96, m), B - mische(66, 190, m)], 34), an, { hand: "faust", haelt: true })]; }
    if (f >= 206) { const an = sanft(lin(f, 206, 13)), h = reichbar(P, [mische(TX - 66, GX + 104, nimm), mische(B - 100, B - 44 * G, nimm)], 34); P.lehne = 17 * an * (1 - nimm); P.arme = [{}, greif(h, an, { hand: "faust", haelt: true })]; if (f >= 220) P.ding = gedreht(h[0], h[1], mische(-24, -74, nimm), bei(mische(0, 34, nimm), 0, buerste)); }
    s += stelle(P).svg;
    const ZEIG = f >= ROLL; if (ZEIG) { const y = B + 30, lang = 1640 * fahrt(f, ROLL, 58, 0.15), x0 = TX - 60, xe = x0 - Math.min(lang, 860), rand = lang - 860; let l = ""; const dicke = 62;
      /* nach links an der Figur vorbei über den Boden, Zeilen und Kästchen in der Schräge */
      const e2 = Math.max(0, rand), xk = x0 - 860; s += form(`M${x0 - 30},${B - 70}H${x0 + 44}V${y + 4}L${x0 + 14},${y + dicke}H${r1(xe - 24)}L${r1(xe)},${y}H${x0 - 30}Z`, WEISS, 5); for (let q = 60; q < Math.min(lang, 860) - 30; q += 46) l += `M${r1(x0 - q)},${y + 10}l-10,16M${r1(x0 - q - 14)},${y + 32}l-12,18`; s += strich(l, 5) + strich(`M${x0 - 18},${B - 44}h40M${x0 - 18},${B - 22}h28M${x0 - 18},${B}h40`, 5);
      const rr = 40 - 20 * lin(f, ROLL, 58); s += ring(xe - 14, y + 24 - rr + 20, rr, WEISS, 5) + strich(`M${r1(xe - 14 + rr * 0.55)},${r1(y + 44 - rr)}a${r1(rr * 0.55)},${r1(rr * 0.55)} 0 1 1 ${r1(-rr * 0.5)},${r1(-rr * 0.5)}`, 4); }

    s += schlag(f - AUF - 6, TX, B - 150, 170, 8, -1.95, -0.24, 40, 7) + schlag(f - SCHW - 18, TX, B + 26, 150, 6, -3.1, -0.04, 26, 5);

    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1027 Truhe an der Kette --------------------------------------------- */
const p102kette = (() => {
  const SEE = 860, KAI = 800, KX = 700, MX = 250, HX = 1230, OBEN = -930, ABST = 430, TB = 400, TH = 262, WACH = [30, 92, 126, 176];
  const plan = [
    GESICHT.mime(["schlaeft"], [[24, 6, ["staunt", { bx: 0, by: 0 }]], [44, 7, ["froh", { bx: -0.9, by: 0.2 }]], [66, 7, ["skeptisch", { bx: 0, by: 1 }]], [96, 6, ["staunt", { bx: 0, by: 1 }]], [186, 8, ["lacht"]], [214, 8, ["froh", { bx: -0.9, by: 0.5 }]]], 3),
    GESICHT.mime(["schlaeft"], [[WACH[1], 6, ["staunt", { bx: 0, by: -1 }]], [WACH[1] + 20, 7, ["froh", { bx: 0, by: -0.9 }]], [140, 7, ["staunt", { bx: 0, by: 1 }]], [196, 8, ["froh", { bx: -0.6, by: 0.6 }]]], 5),
    GESICHT.mime(["schlaeft"], [[WACH[2], 6, ["angst", { bx: 0, by: 1 }]], [WACH[2] + 26, 7, ["skeptisch", { bx: -0.8, by: -0.6 }]], [204, 8, ["froh", { bx: 0, by: 0.9 }]]], 7),
    GESICHT.mime(["schlaeft"], [[WACH[3], 9, ["gaehnt"]], [WACH[3] + 26, 8, ["ruhig", { bx: 0, by: -0.9 }]], [226, 8, ["froh", { bx: 0, by: -1 }]]], 9)];
  /* Kette aus eckigen Gliedern, abwechselnd von vorn und von der Seite */
  const glieder = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 34)), w = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI; let s = ""; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; s += gedreht(mische(x0, x1, u), mische(y0, y1, u), w, i % 2 ? kiste(-25, -5, 50, 10, INK, 4) : `<path d="M-27,-14H27V14H-27ZM-14,-4V4H14V-4Z" fill="${WEISS}" fill-rule="evenodd" stroke="${INK}" stroke-width="${r1(5 * Q)}" stroke-linejoin="round"/>`); } return s; };
  const truhe = (p, i) => eck([[-TB / 2 - 6, -TH + 96], [-TB / 2 - 6, -TH + 44], [-TB / 2 + 40, -TH], [TB / 2 - 40, -TH], [TB / 2 + 6, -TH + 44], [TB / 2 + 6, -TH + 96]], WEISS, 6) + kiste(-TB / 2, -TH + 96, TB, TH - 96, WEISS, 6) + eck([[-150, -TH + 9], [-104, -TH], [-104, -TH + 96], [-150, -TH + 96]], INK, 4) + eck([[150, -TH + 9], [104, -TH], [104, -TH + 96], [150, -TH + 96]], INK, 4) + kiste(-TB / 2, -26, 50, 26, INK, 4) + kiste(TB / 2 - 50, -26, 50, 26, INK, 4) + kiste(-26, -TH + 70, 52, 44, i ? INK : GRUEN, 5) + GESICHT.miene(0, -90, 1.9, p, { ab: 42, w: 5.5 * Q / 1.9 * 1.4 });
  return film("p102q", 270, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [940, 560, 0.98]], [40, [980, 500, 0.9]], [66, [980, 480, 0.88]], [104, [960, 330, 0.68]], [136, [960, 230, 0.58]], [186, [960, 76, 0.468]], [252, [960, 72, 0.465]]]); sicht(k);
    /* Der Haken steigt, bei jeder neuen Truhe stockt der Zug */
    const [hy] = lauf(f, [[0, [760]], [6, [756]], [38, [372]], [60, [386]], [96, [-40]], [104, [-26]], [132, [-430]], [142, [-416]], [182, [-836]], [252, [-832]]]), ruck = (f > 40 && f < 62 || f > 98 && f < 106 || f > 134 && f < 144) ? 1 : 0, last = ruck * Math.sin(f * 2.4) * 5;
    const T = [0, 1, 2, 3].map(i => { const a = 0.7 + 0.35 * i, x = HX + 13 * a * Math.sin(f * 0.105 - i * 0.55) * lin(f, 0, 30), w = 2.6 * Math.cos(f * 0.105 - i * 0.55) * (1 - 0.1 * i); return { x, w, y: hy + 84 + TH + ABST * i + (i ? 0 : 0) }; });
    let s = NATUR.wolke(1750, -330, 420, { form: 1, strich: 5 * Q }) + NATUR.wolke(1660, 330, 300, { form: 2, strich: 5 * Q }) + NATUR.wolke(720, -240, 300, { form: 0, strich: 5 * Q });
    /* Kran: Gittermast, Ausleger, Gegengewicht */
    let g = ""; for (let y = KAI; y > OBEN + 80; y -= 130) g += `M${MX - 62},${y}L${MX + 62},${y - 130}M${MX - 62},${y - 130}H${MX + 62}`;
    const bieg = 6 * ruck + last * 0.4;
    s += kiste(MX - 62, OBEN + 40, 124, KAI - OBEN - 40, WEISS, 7) + strich(g, 5);
    let a = ""; for (let x = MX + 62; x < HX + 60; x += 110) a += `M${x},${OBEN + 40}l55,-70l55,70`;
    s += gedreht(MX, OBEN, bieg * 0.12, bei(-MX, -OBEN, kiste(MX - 330, OBEN - 34, 330, 78, WEISS, 7) + kiste(MX - 330, OBEN - 34, 130, 190, INK, 6) + kiste(MX, OBEN - 34, HX - MX + 130, 78, WEISS, 7) + strich(a, 5) + eck([[MX - 62, OBEN - 34], [MX + 62, OBEN - 34], [MX + 20, OBEN - 170], [MX - 20, OBEN - 170]], WEISS, 6) + strich(`M${MX},${OBEN - 164}L${HX - 160},${OBEN - 34}M${MX},${OBEN - 164}L${MX - 290},${OBEN - 34}`, 6)));
    /* Seil, Haken, Truhen und Ketten: was unter Wasser liegt, deckt der See zu */
    const oy = OBEN + 44 + bieg * 2; s += strich(`M${HX - 9},${oy}L${r1(HX - 9 + (T[0].x - HX) * 0.8)},${hy - 40}M${HX + 9},${oy}L${r1(HX + 9 + (T[0].x - HX) * 0.8)},${hy - 40}`, 5) + kiste(HX - 34, oy - 16, 68, 34, INK, 5);
    const hx = HX + (T[0].x - HX) * 0.8; s += kiste(hx - 32, hy - 44, 64, 46, INK, 5) + strich(`M${hx},${hy + 2}v22h22v20h-40v-12`, 11) + strich(`M${hx},${hy + 42}L${r1(T[0].x - 120)},${r1(T[0].y - TH + 6)}M${hx},${hy + 42}L${r1(T[0].x + 120)},${r1(T[0].y - TH + 6)}`, 6);
    for (let i = 3; i >= 0; i--) { const t = T[i]; if (t.y - TH > SEE + 60) continue; if (i < 3) { const n = T[i + 1]; s += glieder(t.x, t.y + last, n.x, n.y - TH); } s += gedreht(t.x, t.y - TH, t.w, bei(0, TH + (i ? last : 0), truhe(plan[i](f), i))); }
    /* Tropfen von jeder Unterkante über dem Wasser */
    T.forEach((t, i) => { const frei = SEE - t.y; if (frei < 20) return; for (let j = 0; j < 4; j++) { const n = ganz(f + j * 7 + i * 5, 22), y = t.y + 10 + 1.3 * n * n; if (y < SEE - 10 && f < WACH[i] + 70) s += eck([[t.x - 150 + j * 96, y - 16], [t.x - 142 + j * 96, y], [t.x - 150 + j * 96, y + 10], [t.x - 158 + j * 96, y]], WEISS, 4); } });
    s += NATUR.wasser("p102qw", f, { oben: SEE, welle: 11, laenge: 330, tempo: 0.8, links: KX - 20, rechts: 3200, unten: 1500, kanten: false, strich: 6 * Q });
    /* Wo etwas durch die Fläche bricht, spritzt es */
    [14, 76, 116, 156].forEach(t => { const n = f - t; if (n < 0 || n > 20) return; for (let j = 0; j < 8; j++) { const v = (j - 3.5) * 13, x = HX + (j < 4 ? -210 : 210) + v * n * 0.55, y = SEE - (17 + 9 * zufall(j + t)) * n + 1.15 * n * n; if (y < SEE) s += kiste(x - 9, y - 9, 18, 18, WEISS, 4.5); } });
    /* Kai und Führerhaus */
    let fug = ""; for (let j = 0; j < 6; j++) { fug += `M-1400,${KAI + 34 + j * 110}H${KX}`; for (let i = 0; i < 9; i++) fug += `M${KX - 120 - i * 230 - (j % 2) * 115},${KAI + 34 + j * 110}v110`; }
    s += kiste(-1400, KAI, KX + 1400, 800, WEISS, 7) + strich(fug, 4) + kiste(-1400, KAI, KX + 1430, 34, INK, 5);
    const CX = 470, CY = KAI - 6, G = 5.2; s += kiste(CX - 190, CY - 560, 380, 560, WEISS, 7) + kiste(CX - 150, CY - 510, 300, 290, PAPIER, 6);
    let P = { wer: "schirmmuetze", x: CX - 24, y: CY + 6, g: G, blick: 74, arme: [{}, {}], lid: f > 246 ? 0 : MENSCH.lid(f, 6), ...miene(f, [[0, "froh", { augen: "punkt" }], [40, "muehe"], [62, "staunt", { seh: [0.7, 0] }], [104, "muehe"], [112, "staunt", { seh: [0.7, -0.4] }], [136, "sorge", { seh: [0.7, -0.6] }], [188, "staunt", { seh: [0.6, -1] }]]) }; P.lehne = -7 * ruck * lin(f, 42, 4);
    const heb = mische(24, -22, (Math.sin(f * 0.18) + 1) / 2 * (f < 186 ? 1 : 0)), hand = reichbar(P, [CX + 92, CY - 236], 32); P.arme = [{}, greif(hand, 1, { hand: "faust", haelt: true })]; s += stelle(P).svg + strich(`M${r1(hand[0])},${r1(hand[1] - 26)}L${CX + 100},${CY - 190}`, 13);
    s += kiste(CX - 190, CY - 222, 380, 222, WEISS, 7) + `<path d="M${CX - 190},${CY - 560}h380v340h-380ZM${CX - 150},${CY - 520}v300h300v-300Z" fill="${WEISS}" fill-rule="evenodd" stroke="${INK}" stroke-width="${r1(7 * Q)}"/>` + kiste(CX - 214, CY - 590, 428, 40, INK, 6);
    /* Seiltrommel dreht sich, solange gezogen wird */
    const dreh = (760 - hy) * 0.5; s += ring(CX, CY - 108, 76, INK, 6) + ring(CX, CY - 108, 46, WEISS, 6) + gedreht(CX, CY - 108, dreh, strich("M-44,0H44M0,-44V44", 8));
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1028 Stein vor der offenen Tür -------------------------------------- */
const p102stein = (() => {
  const B = 880, G = 3.9, TX = 960, TB = 236, TO = 400, ZU1 = [18, 34], ZU2 = [74, 90], GEHT = 113, KOMMT = 140, ANSCH = 184, AB = 200, SPRING = 226;
  const seh = GESICHT.mime(["froh", { bx: -0.8, by: 0.6 }], [[ZU1[0], 8, ["skeptisch", { bx: -0.5, by: 1 }]], [50, 7, ["lacht"]], [66, 6, ["froh", { bx: -0.6, by: 0.9 }]], [ZU2[0], 8, ["kneift"]], [104, 7, ["lacht"]], [122, 7, ["ruhig", { bx: -1, by: 0.2 }]], [KOMMT + 8, 7, ["staunt", { bx: -1, by: 0.7 }]], [ANSCH, 6, ["kneift"]], [AB + 6, 7, ["grimmig", { bx: 0, by: 1 }]], [SPRING + 2, 6, ["lacht"]], [246, 6, ["froh", { bx: -0.4, by: 0.8 }]]], 4);
  /* Türwinkel: 0 zu, 1 ganz offen; sie schwingt von selbst wieder auf und wippt nach */
  const offen = f => { const zu = (a, b) => sanft(lin(f, a, b - a)), auf = t => sanft(lin(f, t, 12)) + 0.07 * feder(f - t - 11, 1, 0.55, 9); if (f < 50) return 1 - zu(...ZU1); if (f < ZU2[0]) return auf(50); if (f < 102) return 1 - zu(...ZU2); if (f < ANSCH - 8) return auf(102); return 1 - zu(ANSCH - 8, ANSCH + 10); };
  const STEIN = (s = 1) => eck([[-98, 0], [-118, -52], [-84, -128], [-10, -158], [70, -138], [114, -70], [96, 0]].map(([x, y]) => [x * s, y * s]), INK, 6) + `<path d="M${-60 * s},${-104 * s}L${-14 * s},${-124 * s}M${40 * s},${-108 * s}L${72 * s},${-66 * s}M${-70 * s},${-40 * s}L${-52 * s},${-62 * s}" fill="none" stroke="${WEISS}" stroke-width="${r1(5 * Q)}" stroke-linecap="round"/>`;
  return film("p102s", 268, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [950, 580, 1.14]], [40, [950, 584, 1.18]], [110, [940, 584, 1.17]], [KOMMT, [880, 580, 1.04]], [AB, [990, 584, 1.18]], [SPRING - 4, [1010, 584, 1.17]], [SPRING + 24, [1000, 560, 1.0]], [256, [1000, 558, 1.0]]]); sicht(k);
    let s = steg(120, 1880, B - 30, B + 74, 50, 24);
    /* Haus: Giebel mit Gesicht, Tür und Fenster */
    const zitt = 3 * feder(f - AB, 1, 1.6, 5) + 3 * feder(f - SPRING, 1, 1.4, 5);
    s += bei(0, zitt, eck([[560, 340], [1080, 96], [1600, 340], [1600, B - 6], [560, B - 6]], WEISS, 6) + eck([[510, 356], [1080, 84], [1650, 356], [1622, 392], [1080, 134], [538, 392]], INK, 5) + GESICHT.miene(1080, 286, 2.0, seh(f), { ab: 42, w: 5.5 * Q / 1.2 }) + strich("M600,520h52M640,700h46M1500,620h52M1480,470h40M1520,800h44M720,440h50", 4));
    /* Fensteröffnung schwarz, zwei Läden springen auf */
    const fe = sanft(lin(f, SPRING, 6)) + 0.12 * feder(f - SPRING - 5, 1, 0.8, 7), FX = 1300, FY = 500, FB = 190, FH = 200;
    s += kiste(FX - 12, FY - 12, FB + 24, FH + 24, WEISS, 6) + kiste(FX, FY, FB, FH, INK, 5);
    [[FX, 1], [FX + FB, -1]].forEach(([x, r]) => { const a = fe * 2.35, b = FB / 2 * Math.cos(a), d = 26 * Math.sin(a), xe = x + r * b; s += eck([[x, FY], [xe, FY - d * 0.6], [xe, FY + FH + d], [x, FY + FH]], WEISS, 5) + strich([0.2, 0.35, 0.5, 0.65, 0.8].map(v => `M${r1(x + r * b * 0.18)},${r1(FY + FH * v)}L${r1(x + r * b * 0.82)},${r1(FY + FH * v + d * (v - 0.4))}`).join(""), 4); });
    s += kiste(FX - 22, FY + FH + 12, FB + 44, 20, INK, 4);
    /* Tür: Öffnung schwarz, das Blatt hängt links */
    const o = offen(f), a = o * 1.95, bx = TB * Math.cos(a), d = 40 * Math.sin(a), T0 = B - 6 - TO, tuer = eck([[TX, T0], [TX + bx, T0 - d * 0.6], [TX + bx, B - 6 + d], [TX, B - 6]], WEISS, 6) + strich((Math.abs(bx) < 50 ? [] : [[0.18, 0.12, 0.46], [0.18, 0.54, 0.9]]).map(([u, v0, v1]) => { const p = (q, v) => { const x = TX + bx * q, y0 = T0 - d * 0.6 * q, y1 = B - 6 + d * q; return `${r1(x)},${r1(mische(y0, y1, v))}`; }; return `M${p(u, v0)}L${p(1 - u, v0)}L${p(1 - u, v1)}L${p(u, v1)}Z`; }).join(""), 4), kl = [TX + bx * 0.88, mische(T0, B, 0.52) + d * 0.2];
    s += kiste(TX - 20, T0 - 22, TB + 40, TO + 22, WEISS, 6) + kiste(TX, T0, TB, TO, INK, 5) + tuer + kiste(kl[0] - 10, kl[1] - 24, 20, 48, GRUEN, 4.5) + kiste(TX - 34, B - 8, TB + 68, 20, WEISS, 5);
    /* Figur: schließen, loslassen, noch einmal, dann den Stein holen */
    const Y = B + 30, stein = f >= KOMMT, X0 = 720, X1 = 860;
    let P = !stein ? spiel(f, { wer: "tolle", x: X0, y: Y, g: G, blick: 78, saat: 5 }, [[ZU1[0], "geh", X1, { dauer: 16, blick: 82 }], [40, 9, { blick: 20 }], [56, 8, { blick: 80 }], [62, "geh", X0 + 6, { dauer: 12, blick: 82, rueckwaerts: true }], [ZU2[0], "geh", X1, { dauer: 16, blick: 82 }], [106, 7, { blick: 300 }], [GEHT, "geh", -190, { dauer: 26, lauf: true }]])
      : spiel(f, { wer: "tolle", x: -190, y: Y, g: G, blick: 90, saat: 5 }, [[KOMMT, "geh", 838, { dauer: ANSCH - KOMMT + 10, blick: 88 }], [AB + 14, 9, { blick: 40 }], [SPRING + 6, 8, { blick: 88 }]]);
    P = { ...P, lid: f > 250 ? 0 : MENSCH.lid(f, 5), ...miene(f, [[0, "ernst"], [40, "froh"], [54, "staunt", { seh: [0.8, 0] }], [64, "ernst"], [92, "ernst", { seh: [0.9, 0] }], [106, "ratlos"], [KOMMT, "muehe"], [AB + 8, "froh"], [SPRING + 4, "staunt", { seh: [0.9, -0.3] }]]) };
    const druck = (ab, bis, los) => { const an = sanft(lin(f, ab - 8, 8)) * (1 - sanft(lin(f, los, 7))); if (an <= 0) return; const h = [Math.min(P.x + 31 * G, Math.max(P.x + 60, TX + bx * 0.6)), B - 46 * G]; P.lehne = (P.lehne || 0) + 7 * an; P.arme = [greif(reichbar(P, [h[0], h[1] + 26], 33), an, { hand: "offen" }), greif(reichbar(P, h, 33), an, { hand: "offen" })]; };
    if (f < 50) druck(ZU1[0], ZU1[1], 38); else if (f < GEHT) druck(ZU2[0], ZU2[1], 97);
    let vorn = "";
    if (stein) { const ab = lin(f, AB - 8, 8), weg_ = f >= AB, wx = weg_ ? 1050 : P.x + mische(118, 212, sanft(ab)), wy = weg_ ? B + 44 : mische(Y - 118 - 8 * Math.abs(Math.sin(f * 0.5)) * (f < ANSCH ? 1 : 0), B + 44, ab ** 2), los = sanft(lin(f, AB, 9)); P.lehne = (P.lehne || 0) - 11 * (1 - sanft(lin(f, AB - 8, 8))) + 20 * sanft(lin(f, AB - 8, 8)) * (1 - los); const h = reichbar(P, [wx - 66, wy - 44], 33); if (los < 1) P.arme = [greif(reichbar(P, [wx - 40, wy - 14], 33), 1 - los, { hand: "offen", haelt: true }), greif(h, 1 - los, { hand: "offen", haelt: true })]; const st = bei(wx, wy, STEIN(1.12)); if (weg_) s += st; else P.ding = st; }
    s += stelle(P).svg + vorn;
    for (let i = 0; i < 7; i++) s += staub(f, KOMMT + 6 + i * 6, 120 + i * 110, Y, 0.8);
    s += schlag(f - AB, 1050, B + 44, 150, 8, -3.1, -0.04, 34, 7) + schlag(f - ZU1[1], TX + TB, B - 200, 60, 5, -0.9, 0.9, 24, 6) + schlag(f - ZU2[1], TX + TB, B - 200, 60, 5, -0.9, 0.9, 24, 6) + schlag(f - SPRING - 1, FX + FB / 2, FY + FH / 2, 200, 12, 0, PI2, 44, 8);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1029 Eine versiegelte Schublade ------------------------------------- */
const p102siegel = (() => {
  const { auge, blicke, bahn: rb, mensch, lin: ln, feld, fest, geht, welt3, stift, pfad } = RAUM, NX = 11, NY = 6, SB = 44, SH = 30, X0 = -286, Y0 = 8, ZI = 6, ZJ = 1, ZX = X0 + ZI * SB, ZY = Y0 + ZJ * SH, ZUG = [92, 106, 120], NEIN = [98, 128], GREIF = 190;
  const seh = GESICHT.mime(["ruhig", { bx: 0.9, by: 0 }], [[78, 6, ["skeptisch", { bx: 0.8, by: 0.2 }]], [ZUG[0], 5, ["kneift"]], [ZUG[2] + 8, 7, ["grimmig", { bx: 0.6, by: 0 }]], [160, 8, ["ruhig", { bx: 0, by: 0.8 }]], [178, 8, ["froh", { bx: 0.9, by: 0 }]], [226, 8, ["selig"]]], 6);
  const raus = (i, j) => 10 + 24 * zufall(i * 7 + j * 13 + 3), front = (w, x, y, z, R) => { w.quader([x + 1.5, x + SB - 1.5], [y + 1.5, y + SH - 3], [z - 2.5, z], { w: 4, ohne: "uh", deko: { v: [feld(SB / 2 - 9, 11, 15, 4, INK, 2)] } }); };
  const wand = R => w => { w.quader([-420, 420], [-9, 0], [-330, 60], { w: 5, rang: 1 }); w.quader([X0 - 8, X0 + NX * SB + 8], [0, Y0 + NY * SH + 8], [0.6, 46], { w: 5, seite: { l: R, r: R } }); w.quader([X0 - 14, X0 + NX * SB + 14], [Y0 + NY * SH + 8, Y0 + NY * SH + 18], [-6, 50], { w: 5, fuell: INK });
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { if (i === ZI && j === ZJ) continue; const x = X0 + i * SB, y = Y0 + j * SH, z = -raus(i, j);
      w.flaeche([[x + 1.5, y + 1.5, 0], [x + SB - 1.5, y + 1.5, 0], [x + SB - 1.5, y + SH - 2, 0], [x + 1.5, y + SH - 2, 0]], { fuell: INK, w: 4, innen: [x + SB / 2, y + 10, 5] });
      w.quader([x + 3, x + SB - 3], [y + 2, y + SH - 11], [z, -0.4], { w: 3.5, ohne: "uh", seite: { l: R, r: R, o: INK } }); front(w, x, y, z, R);
      /* Blätter stehen in den Laden */
      const n = 2 + Math.floor(2 * zufall(i + j * 3)); for (let b = 0; b < n; b++) { const zz = z + 4 + b * Math.min(6, (raus(i, j) - 6) / n), h = 13 + 9 * zufall(i * 3 + b * 5 + j), xb = x + 6 + 9 * zufall(b + i + j * 7); w.flaeche([[xb, y + 6, zz], [xb + 24, y + 6, zz], [xb + 24, y + 9 + h, zz], [xb, y + 9 + h, zz]], { w: 3, innen: [xb, y, zz + 3] }); } } };
  /* Zeichnung flach auf eine Fläche der Welt legen: Ursprung p, Maß e je Bildpunkt */
  const klebe = (k, p, e, svg) => { const a = k.p(p), b = k.p([p[0] + e * 100, p[1], p[2]]), c = k.p([p[0], p[1] - e * 100, p[2]]); return `<g transform="matrix(${[(b[0] - a[0]) / 100, (b[1] - a[1]) / 100, (c[0] - a[0]) / 100, (c[1] - a[1]) / 100].map(v => v.toFixed(4)).join(" ")} ${r1(a[0])} ${r1(a[1])})">${svg}</g>`; };
  return RAUM.film("p102v", 268, function (f, R, D, S) {
    const K = auge({ ...blicke(rb(f, [[0, [-318, 84, -62]], [66, [-92, 66, -92]], [96, [-58, 66, -128]], [132, [-34, 60, -118]], [156, [-15, 56, -92]], [172, [-15, 56, -92]], [204, [-20, 92, -250]], [250, [-26, 112, -330]]]), rb(f, [[0, [-60, 78, -10]], [66, [20, 56, -10]], [96, [6, 54, -6]], [132, [2, 54, -4]], [156, [-3, 52, 0]], [172, [-3, 52, 0]], [204, [-14, 78, 0]], [250, [-24, 88, 0]]])) }, { F: 1100, mass: 5 }), mehr = [];
    /* die eine geschlossene Lade: Gesicht, Siegel, Grund */
    const zerr = ZUG.reduce((a, t) => a + sanft(lin(f, t, 5)) * (1 - sanft(lin(f, t + 6, 4))), 0), nein = f >= NEIN[1] && f < NEIN[1] + 26 ? 2.4 * Math.sin((f - NEIN[1]) * 0.72) * (1 - lin(f, NEIN[1] + 12, 14)) : 0, zz = -2 - 2.2 * zerr, sx = ZX + nein;
    mehr.push([[ZX + SB / 2, ZY + 12, -6], k => welt3(w => w.quader([sx + 1.5, sx + SB - 1.5], [ZY + 1.5, ZY + SH - 3], [zz - 2.5, 0], { w: 5, ohne: "uh" })).malen(k) + klebe(k, [sx + SB / 2, ZY + SH / 2 - 1, zz - 2.7], 0.2, GESICHT.miene(22, -24, 1.0, seh(f), { ab: 46, w: 5.5 }) + kiste(46, 40, 38, 13, INK, 4))]);
    const pend = 9 * feder(f - ZUG[0], 1, 0.35, 16) + 9 * feder(f - ZUG[2], 1, 0.35, 16) + nein * 4;
    mehr.push([[ZX + 10, ZY + 8, -9], k => klebe(k, [sx + 9, ZY + SH - 3, zz - 3.4], 0.2, gedreht(0, 0, pend, eck([[-14, 0], [14, 0], [14, 78], [-14, 78]], WEISS, 5) + strich("M-5,2V60M5,2V60", 3) + eck([[-34, 66], [-24, 56], [24, 56], [34, 66], [34, 114], [24, 124], [-24, 124], [-34, 114]], GRUEN, 5.5) + wort("§", 0, 90, 56)))]);
    /* Figur zieht, gibt auf, nimmt ein Blatt aus der offenen Lade daneben */
    const o0 = [ZX + SB + 27, 0, -52], N = [ZX + SB, ZY], nz = -raus(ZI + 1, ZJ), hol = sanft(lin(f, GREIF, 12)), hoch = sanft(lin(f, GREIF + 14, 14));
    const P = { wer: "dutt", lid: f > 250 ? 0 : MENSCH.lid(f, 9), ...miene(f, [[0, "ernst"], [ZUG[0] - 4, "muehe"], [NEIN[1] + 4, "staunt"], [178, "ratlos"], [GREIF + 16, "froh"]]), arme: [{}, {}] };
    P.blick = mische(228, 318, sanft(lin(f, GREIF + 14, 16))); P.lehne = -9 * zerr;
    const griff = [sx + SB - 8, ZY + 8, zz - 5], an = sanft(lin(f, 74, 10)) * (1 - sanft(lin(f, NEIN[1] + 6, 9))), blatt = [N[0] + 20, ZY + 24, nz + 4], halt = [o0[0] - 20, 46, o0[2] - 26];
    P.arme = f < GREIF - 8 ? [{}, { von: {}, nach: { zu: griff, hand: "faust" }, t: an, hand: "faust", haelt: true }] : [{}, { von: {}, nach: { zu: hoch > 0 ? [0, 1, 2].map(i => mische(blatt[i], halt[i], hoch)) : blatt, hand: "faust" }, t: hol, hand: "faust", haelt: true }];
    if (f >= GREIF + 12) P.vorn = (st, g) => { const [x, y] = st.haende[1]; return gedreht(x, y - 4 * g, -8, kiste(-9 * g, -17 * g, 18 * g, 24 * g, WEISS, 5) + strich(`M${r1(-6 * g)},${r1(-12 * g)}h${r1(12 * g)}M${r1(-6 * g)},${r1(-7 * g)}h${r1(9 * g)}M${r1(-6 * g)},${r1(-2 * g)}h${r1(11 * g)}`, 4.5)); };
    mehr.push([[o0[0], 14, o0[2]], k => mensch(k, o0, P)]);
    let s = fest(S, "w", wand(R)).malen(K, mehr);
    for (const t of ZUG) { const q = K.p([sx + SB - 8, ZY + 8, -8]); s += schlag(f - t - 2, q[0], q[1], 13 * q[2], 7, 0, PI2, 7 * q[2], 5); }
    return s;
  });
})();

Object.assign(EFFEKTE, { p102foto, p102kerben, p102dock, p102tor, p102turm, p102fass, p102truhe, p102kette, p102stein, p102siegel });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p102foto", [
  ["schiebermuetze", "hand0", 57, 61],
  ["schiebermuetze", "hand1", 57, 61],
  ["dutt", "hand0", 107, 115],
  ["dutt", "reicht1", 111, 116],
  ["dutt", "reicht0", 115, 118],
  ["dutt", "reicht0", 161, 163],
  ["dutt", "reicht0", 186, 189],
]);
ruhig("p102dock", [
  ["strohhut", "hand1", 64, 68],
]);
ruhig("p102turm", [
  ["schnauzer", "reicht1", 154, 157],
  ["schnauzer", "reicht0", 155, 158],
]);
ruhig("p102fass", [
  ["dutt", "hand1", 84, 89],
  ["vollbart", "reicht0", 121, 124],
  ["dutt", "reicht0", 138, 140],
  ["beanie", "hand0", 140, 145],
  ["dutt", "reicht1", 167, 170],
]);
ruhig("p102truhe", [
  ["locken-kurz", "hand0", 109, 114],
  ["locken-kurz", "hand1", 109, 115],
  ["locken-kurz", "ganz", 126, 133],
]);
ruhig("p102stein", [
  ["tolle", "hand0", 62, 66],
  ["tolle", "hand1", 66, 69],
  ["tolle", "reicht1", 75, 78],
  ["tolle", "hand0", 115, 119],
  ["tolle", "reicht1", 196, 200],
]);
