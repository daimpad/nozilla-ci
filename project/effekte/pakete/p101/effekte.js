/* Metaphern, Paket 101: Schürfen, abkratzen, funken, einpflegen, Schublade (1010 bis 1019). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1010 Stollen aus Tabellen ------------------------------------------- */
const p101stollen = (() => {
  const { auge, bahn: rb, mensch, plus, lin: ln, feld, fest, welt3 } = RAUM, XB = 118, HO = 172, LOCH = [16, 58, 40, 32], HAU = [58, 78, 98], FAELLT = 100, HAELT = 122, KNACK = 176;
  /* Wand als Tabelle: Spaltenlinien, Zeilen, in den Zellen Balken statt Zahlen */
  const tabelle = (b, h, sp, z, saat) => {
    const d = [], cb = b / sp, ch = h / z; for (let i = 1; i < sp; i++) d.push(ln([[i * cb, 0], [i * cb, h]], 3)); for (let j = 1; j < z; j++) d.push(ln([[0, j * ch], [b, j * ch]], j === z - 1 ? 6 : 3));
    for (let i = 0; i < sp; i++) for (let j = 0; j < z; j++) { const q = zufall(i * 7 + j * 13 + saat); if (q < 0.12) continue; const x = i * cb + cb * 0.16, y = j * ch + ch * 0.5; if (j === z - 1) d.push(feld(x, y - ch * 0.16, cb * (0.4 + 0.25 * q), ch * 0.32, INK, 0)); else d.push(ln([[x, y], [x + cb * (0.2 + 0.46 * q), y]], 4.5)); }
    return d;
  };
  const stollen = R => w => {
    for (let i = 0; i < 6; i++) { const a = i * 170, b = a + 170;
      w.flaeche([[-XB, 0, a], [XB, 0, a], [XB, 0, b], [-XB, 0, b]], { fuell: i % 2 ? WEISS : R, w: 3.5, rang: 1 });
      for (const s of [-1, 1]) w.flaeche([[s * XB, 0, a], [s * XB, 0, b], [s * XB, HO, b], [s * XB, HO, a]], { fuell: WEISS, w: 4, deko: tabelle(170, HO, 3, 6, i * 5 + s).map(q => ({ ...q, p: q.p.map(([u, v]) => [s * XB, v, a + u]) })) });
      w.flaeche([[-XB, HO, a], [XB, HO, a], [XB, HO, b], [-XB, HO, b]], { fuell: R, w: 3.5 });
      for (const s of [-1, 1]) w.quader(s > 0 ? [XB - 15, XB - 2] : [-XB + 2, -XB + 15], [0, HO - 14], [b - 10, b + 2], { w: 4, fuell: i % 2 ? INK : WEISS }); w.quader([-XB + 2, XB - 2], [HO - 15, HO - 1], [b - 11, b + 3], { w: 4, ohne: "", fuell: i % 2 ? INK : WEISS });
    }
    w.flaeche([[-XB, 0, 0], [XB, 0, 0], [XB, HO, 0], [-XB, HO, 0]], { fuell: WEISS, w: 5, deko: tabelle(2 * XB, HO, 6, 6, 3).map(q => ({ ...q, p: q.p.map(([u, v]) => [u - XB, v, 0]) })) });
    for (const x of [-22, 22]) w.quader([x - 3, x + 3], [0, 4], [150, 1000], { w: 3.5, rang: 1 });
  };
  return RAUM.film("p101s", 262, function (f, R, D, S) {
    const nah = sanft(lin(f, 138, 34)), K = auge({ ort: rb(f, [[0, [-46, 92, 640]], [50, [-30, 92, 330]], [100, [-14, 92, 268]], [136, [-10, 92, 262]], [172, [-1, 70, 128]], [214, [-1, 70, 126]], [246, [-5, 80, 176]], [262, [-5, 80, 176]]]), dreh: rb(f, [[0, 176], [50, 178], [136, 178], [172, 180], [262, 180]]), neig: rb(f, [[0, -3], [136, -6], [172, -4], [212, -4], [246, -5]]) }, { F: 1240, mass: 4 }), mehr = [];
    const n = HAU.filter(t => f >= t).length, offen = f >= FAELLT, ruck = HAU.reduce((a, t) => a + feder(f - t, 1.2, 1.1, 4), 0);
    const [lx, ly, lb, lh] = LOCH;
    /* Loch und Risse in der Rückwand */
    mehr.push([[lx + lb / 2, ly, 1], k => { let s = ""; const q = (a, b) => k.p([a, b, 0.4]).slice(0, 2); if (offen) s += `<path d="${RAUM.pfad([q(lx - 2, ly), q(lx + lb + 3, ly - 3), q(lx + lb, ly + lh + 2), q(lx + 2, ly + lh)])}Z" fill="${INK}"/>`; else if (n) { s += k.linie([[lx, ly + lh, 0.4], [lx + 12, ly + lh - 9, 0.4], [lx + 20, ly + lh + 5, 0.4], [lx + lb, ly + lh, 0.4]].slice(0, 2 + n), 7); if (n > 1) s += k.linie([[lx, ly + lh, 0.4], [lx + 5, ly + 14, 0.4], [lx - 2, ly, 0.4], [lx + 20, ly + 3, 0.4], [lx + lb, ly, 0.4]], 7); } return s; }]);
    /* Brocken: fällt in die Hände, wird ins Licht gehalten, springt auf */
    const HX = -4, auf = sanft(lin(f, KNACK, 16)), bo = [HX + 1.5 * feder(f - KNACK, 1, 1.2, 4), 41 + 6 * sanft(lin(f, HAELT + 4, 16)), 46], u = lin(f, FAELLT, 15);
    const ort = f < FAELLT ? null : f < FAELLT + 15 ? [mische(lx + lb / 2, HX, u), mische(ly + 4, 40, u) + 34 * u * (1 - u), mische(6, 46, u)] : bo;
    /* Figur mit Spitzhacke, dann mit dem Brocken */
    const dreht = sanft(lin(f, FAELLT + 2, 13)), P = { wer: "bauhelm", blick: f < FAELLT ? 128 : mische(128, 180, dreht), ...miene(f, [[0, "ruhig"], [40, "muehe"], [FAELLT, "staunt"], [HAELT + 6, "ruhig", { seh: [0, 0.8], mund: "laecheln" }], [KNACK + 6, "froh", { augen: "gross", seh: [0, 0.8] }], [236, "froh", { augen: "punkt", seh: [0.5, -0.2] }]]), lid: MENSCH.lid(f, 5), arme: [{}, {}] }, ox = f < FAELLT ? -28 : mische(-28, HX, dreht);
    const schwung = f < FAELLT ? (() => { let a = f < 34 ? 0 : 0.0; for (const t of HAU) { if (f >= t - 13 && f < t) a = f < t - 4 ? sanft(lin(f, t - 13, 9)) : 1 - lin(f, t - 4, 4) ** 2; } return a; })() : 0, traegt = f < FAELLT + 2;
    if (traegt) { const griff = [mische(4, -6, schwung), mische(64, 92, schwung), 24], w = mische(74, -34, schwung); P.arme = [{ zu: [griff[0] - 9, griff[1] - 11, 30], hand: "faust", haelt: true }, { zu: griff, hand: "faust", haelt: true }]; P.lehne = 7 * (1 - schwung) - 4 * schwung; if (f < 40) { }
      P.ding = (st, g) => { const [a, b] = st.haende, x = b[0], y = b[1], r = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(mische(-8, 84, schwung))}) scale(${r1(-g * 100) / 100} ${r1(g * 100) / 100})">` + `<path d="M-26,0H34" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M-26,0H34" stroke="${WEISS}" stroke-width="4.4" stroke-linecap="round"/><path d="M30,-24Q42,0 32,26Q36,0 30,-24Z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`; }; }
    else { const a = 14 + 15 * auf; P.arme = [{ zu: [ox + a, ort[1] - 1, 44], hand: "faust", haelt: true }, { zu: [ox - a, ort[1] - 1, 44], hand: "faust", haelt: true }]; if (f < FAELLT + 12) P.arme = P.arme.map((q, i) => ({ von: {}, nach: q, t: sanft(lin(f, FAELLT + 2, 10)), hand: "offen" })); }
    mehr.push([[ox, 14, 28], k => mensch(k, [ox, 0, 28], P)]);
    if (ort) mehr.push([[ort[0], ort[1], 74], k => welt3(w => {
      const g = tabelle(26, 26, 3, 4, 3), T = (dx, X0, X1) => { w.quader([ort[0] + X0 + dx, ort[0] + X1 + dx], [ort[1] - 13, ort[1] + 13], [ort[2] - 6, ort[2] + 8], { w: 4.5, seite: { r: R, l: R, o: R }, deko: { h: g.map(q => ({ ...q, p: q.p.map(([a, b]) => [a - (13 - X1), b]) })).filter(q => q.p.every(e => e[0] >= -0.1 && e[0] <= X1 - X0 + 0.1)) } }); };
      if (auf < 0.02) T(0, -13, 13); else { T(-10.5 * auf, -13, 0); T(10.5 * auf, 0, 13); }
      if (auf > 0.02) { const b = 9.2 * auf; w.quader([ort[0] - b, ort[0] + b], [ort[1] - 9.5, ort[1] + 9.5], [ort[2] - 3, ort[2] + 9.5], { w: 4, deko: { h: [...[1, 2, 3].map(i => ln([[i * b / 2, 0], [i * b / 2, 19]], 3)), ...[1, 2, 3, 4].map(i => ln([[0, i * 3.8], [2 * b, i * 3.8]], i === 4 ? 6 : 3)), feld(b, 7.6, b / 2, 3.8, GRUEN, 3), ...[0, 1, 2, 3].map(i => feld(i * b / 2 + b * 0.12, 16.3, b * 0.26, 1.6, INK, 0)), ...[[0, 0], [1, 0], [3, 0], [0, 1], [2, 1], [0, 2], [1, 2], [3, 2], [1, 3], [2, 3], [3, 1]].map(([i, j]) => ln([[i * b / 2 + b * 0.12, j * 3.8 + 1.9], [i * b / 2 + b * (0.2 + 0.18 * zufall(i + j * 3)), j * 3.8 + 1.9]], 4))] } }); }
    }).malen(k)]);
    /* Splitter */
    HAU.forEach((t, j) => { const m = f - t; if (m >= 0 && m < 16) for (let i = 0; i < 6; i++) { const o = [lx + lb / 2 + (zufall(i + j * 9) - 0.5) * 5 * m, ly + 20 + 3.4 * m * zufall(i + 4) - 0.32 * m * m, 4 + 2.4 * m * zufall(i + 7)]; mehr.push([o, k => { const [x, y, g] = k.p(o), r = (2.2 + 2 * zufall(i)) * g; return `<rect x="${r1(x - r)}" y="${r1(y - r * 0.7)}" width="${r1(2 * r)}" height="${r1(1.4 * r)}" fill="${i % 3 ? WEISS : INK}"${RAUM.stift(k.w(g, 3.5))} transform="rotate(${r1(m * 20 + i * 40)} ${r1(x)} ${r1(y)})"/>`; }]); } });
    let s = `<g transform="translate(${r1(ruck * 5)} ${r1(ruck * 4)})">` + fest(S, "w", stollen(R)).malen(K, mehr) + "</g>";
    if (f >= HAU[0]) { const [x, y] = K.p([lx + lb / 2 - 8, ly + lh / 2 + 6, 6]); s += HAU.map(t => schlag(f - t, x, y, 60, 8, 0, PI2, 40, 6)).join(""); }
    { const [x, y] = K.p([ort ? ort[0] : 0, ort ? ort[1] : 0, 55]); s += schlag(f - KNACK - 8, x, y, 250, 14, 0, PI2, 54, 7); }
    return s;
  });
})();
/* ---- 1011 Drei Karren Stein ---------------------------------------------- */
const p101karren = (() => {
  const B = 900, G = 3.4, KIPP = [30, 66, 102], HX = 1190, FUND = 142, NAH = 170, ZOOM = 226;
  const fels = (x, y, r, i, fill = WEISS) => { const n = 7, p = Array.from({ length: n }, (_, j) => { const a = j * PI2 / n + i, q = r * (0.78 + 0.34 * zufall(i * 5 + j)); return [x + q * Math.cos(a), y + 0.82 * q * Math.sin(a)]; }); return eck(p, fill, 4.5) + strich(`M${ecken([p[1]])}L${r1(x + r * 0.1)},${r1(y + r * 0.05)}L${ecken([p[4]])}`, 3); };
  /* Halde: Steine von hinten nach vorn, je Karren kommen vierzehn dazu */
  const HALDE = (() => { const l = []; for (let i = 0; i < 54; i++) { const u = (i + 0.5) / 54, h = Math.floor(3 * u), br = 150 + 70 * h; l.push([HX + (zufall(i * 3) - 0.5) * 2 * br * (0.5 + 0.5 * u), B - 24 - (1 - Math.abs((zufall(i * 3) - 0.5) * 2)) * (70 + 105 * h) * (0.3 + 0.7 * zufall(i + 50)), 34 + 22 * zufall(i + 9), i]); } return l; })();
  /* Gleis aus der Tiefe: u 0 am Mundloch, 1 vor der Halde, unter 0 im Berg; [x, y, Maß] */
  const gleis = u => [430 + 370 * (u > 0 ? u ** 1.7 : 0), B - 118 + 152 * u, 0.46 + 0.54 * u], VOR = 0.34;
  const schwelle = u => { const [x, y, m] = gleis(u), a = 96 * m, h = 9 * m; return eck([[x - a, y], [x + a, y], [x + a + 3, y + h], [x - a - 3, y + h]], INK, 2); };
  const schiene = d => { let p = []; for (let i = -3; i <= 16; i++) { const [x, y, m] = gleis(i / 14); p.push([x + d * m, y]); } return kurve(p); };
  const mund = (m, y0) => `M${r1(430 - 118 * m)},${y0}V${r1(y0 - 150 * m)}Q${r1(430 - 100 * m)},${r1(y0 - 236 * m)} 430,${r1(y0 - 240 * m)}Q${r1(430 + 100 * m)},${r1(y0 - 236 * m)} ${r1(430 + 118 * m)},${r1(y0 - 150 * m)}V${y0}Z`;
  return film("p101k", 272, function (f, R, S) {
    if (!S.h) S.h = handZeichnen({ x: 0, y: 0, g: 0.95, haltung: "flach", ansicht: "flaeche", dreh: -64, arm: 1500, strich: 6.5 });
    const gross = f >= NAH && f < ZOOM;
    let s = "";
    const [cx, cy, k] = lauf(f, [[0, [760, 600, 1.12]], [60, [900, 600, 1.1]], [136, [1330, 650, 1.6]], [NAH, [1420, 650, 2.3]], [NAH + 1, [1420, 650, 2.3]], [ZOOM, [1420, 650, 2.3]], [256, [960, 520, 0.92]]]); sicht(k);
    /* Berg mit Stollen: Das Gleis kommt aus der Tiefe auf den Betrachter zu */
    const BY = B - 100;
    s += steg(-200, 2140, BY - 24, B + 86, 60, 28);
    s += form(`M-460,${BY}C-420,640 -330,560 -262,420C-226,330 -160,300 -96,236C-60,196 -40,150 0,120C36,140 48,172 84,196C130,150 160,60 214,20C262,40 288,120 340,166C372,172 398,150 428,146C470,180 480,260 520,330C560,392 600,420 628,500C652,560 700,620 712,680C730,730 760,770 790,${BY}Z`);
    s += strich("M0,120C-6,190 24,240 4,310C-14,350 -56,360 -70,420M214,20C220,90 262,130 250,210C240,260 196,280 206,350M428,146C420,220 452,260 440,320M-262,420C-236,480 -250,540 -286,590M84,196C70,240 90,270 76,320M628,500C606,540 620,590 600,640C590,670 606,700 598,730M-96,236C-110,300 -84,330 -100,380M340,166C352,220 336,250 350,300", 3.6) + strich("M-330,700l40,-34l46,20M-160,640l34,-30l30,18M150,470l44,-26l30,30M560,560l-24,40M640,720l30,-22l28,24M-40,520l30,-18M690,770l20,-14", 3.4);
    s += form(mund(1.06, BY + 4), INK, 5) + [0.78, 0.6].map((m, i) => strich(`M${430 - 118 * m},${BY - 14 - i * 8}V${r1(BY - 160 * m - 26)}H${r1(430 + 118 * m)}V${BY - 14 - i * 8}`, 3.4 - i, WEISS)).join("");
    /* Zimmerung: zwei Stempel und eine Kappe aus Rundholz, leicht schief */
    s += form(`M288,${BY + 12}L300,${BY - 214}L328,${BY - 214}L320,${BY + 12}ZM572,${BY + 12}L560,${BY - 214}L532,${BY - 214}L540,${BY + 12}Z`) + form(`M270,${BY - 246}Q430,${BY - 256} 592,${BY - 244}V${BY - 210}Q430,${BY - 220} 270,${BY - 212}Z`) + strich(`M304,${BY - 20}L311,${BY - 150}M556,${BY - 40}L549,${BY - 160}M300,${BY - 232}Q400,${BY - 238} 470,${BY - 236}`, 3);
    s += [-0.1, 0.02, 0.14, 0.27, 0.41, 0.56, 0.72, 0.89, 1.07].map(schwelle).join("") + strich(schiene(-70), 6) + strich(schiene(70), 6);
    /* Lore von vorn: kommt dreimal heraus, wird größer, kippt zur Seite aus und rollt zurück */
    const RAUS = 10, zug = KIPP.map((t, i) => { const a = i ? KIPP[i - 1] + 20 : -26; return f < a ? null : f < t ? mische(-VOR, 1, lin(f, a, t - a) ** 1.35) : f < t + RAUS ? 1 : f < t + 20 || i === 2 ? mische(1, -VOR, sanft(lin(f, t + RAUS, i === 2 ? 36 : 10))) : null; });
    const wo = [2, 1, 0].map(i => zug[i]).find(v => v !== null) ?? -VOR, wer = KIPP.findIndex(t => f < t + 5), kippt = KIPP.reduce((a, t) => a + sanft(lin(f, t - 1, 5)) * (1 - sanft(lin(f, t + 6, 4))), 0), voll = wer >= 0 && f > (wer ? KIPP[wer - 1] + 20 : -30), [lx, ly, lm] = gleis(wo), rollt = zug.some(v => v !== null && v < 1), ruck = rollt ? 3 * Math.sin(f * 2.1) : 0;
    const kasten = (voll ? [[-92, -168, 30], [-52, -186, 36], [6, -178, 40], [62, -166, 34], [-24, -156, 34], [34, -150, 34], [-70, -146, 30], [84, -146, 26]].map(([a, b, r], i) => fels(a, b, r, i + 3)).join("") : "") + eck([[-118, -142], [-158, -168], [-138, -62], [-88, -30]], WEISS, 4.5) + form("M-118,-142H118L90,-30H-90Z", INK) + strich("M-104,-116H104M-62,-116L-54,-34M62,-116L54,-34", 4, WEISS) + ring(0, -76, 17, WEISS, 4) + ring(0, -76, 8, INK, 0);
    const lore = bei(lx, ly + ruck * lm, [-70, 70].map(d => form(`M${d - 12},-22Q${d - 13},-46 ${d},-46Q${d + 13},-46 ${d + 12},-22V0Q${d + 13},8 ${d},8Q${d - 13},8 ${d - 12},0Z`, WEISS, 4.5)).join("") + kiste(-84, -34, 168, 13, INK, 3) + gedreht(96, -30, 58 * kippt, bei(-96, 30, kasten)), ` scale(${r1(lm * 100) / 100})`);
    if (wo > -0.3) s += wo < 0.12 ? `<clipPath id="p101kl"><path d="${mund(1.0, BY + 60)}"/></clipPath><g clip-path="url(#p101kl)">${lore}</g>` : lore;
    if (wo < 0.12) s += form(`M532,${BY - 214}L560,${BY - 214}L572,${BY + 12}L540,${BY + 12}Z`) + strich(`M556,${BY - 40}L549,${BY - 160}`, 3);
    /* Halde wächst, Steine rollen nach */
    s += HALDE.map(([x, y, r, i]) => { const c = Math.floor(i / 18), t0 = KIPP[c] + 2 + (i % 18) * 0.7, u = lin(f, t0, 10); if (u <= 0) return ""; const X = mische(930, x, u), Y = mische(B - 70, y, u * u) - 190 * u * (1 - u); return gedreht(X, Y, (1 - u) * 260, fels(0, 0, r, i, i % 9 === 4 ? INK : WEISS)); }).join("");
    /* Figur sucht vor der Halde und wirft über die Schulter, bis etwas passt */
    /* steht am Fuß der Halde und weicht Schritt für Schritt zurück, während sie wächst */
    const Y = B + 50, wege = [[-9, 1, 1392, 1392], [72, 13, 1392, 1446], [106, 13, 1446, 1496]], w = wege.filter(q => f >= q[0]).pop(), t = tritt(f, w[0], w[1], w[2], w[3], Y, G, 286), FX = t.x;
    let P = { wer: "bauhelm", x: FX, y: Y, g: G, blick: 286, saat: 4, lid: f > 246 ? 0 : MENSCH.lid(f, 4), beine: t.beine, ...miene(f, [[0, "ruhig"], [30, "muehe"], [FUND - 8, "staunt"], [FUND + 6, "froh", { augen: "punkt", seh: [-0.6, -0.4] }], [ZOOM, "froh"]]), arme: [{}, {}] };
    let flug = ""; const WURF = [38, 53, 68, 83, 98, 113], ruht = [18, 24, 20, 16, 25, 19, 22], ziel = i => [1700 + 58 * i - (i % 2) * 30, B + 30 + (i % 3) * 14];
    /* Wühlen: abwechselnd links und rechts tief in die Steine, aus der Hüfte aufrichten, über die Schulter werfen */
    WURF.forEach((t, i) => {
      const n = f - t, d = (WURF[i + 1] || 139) - t; if (n < -3 || n > 34) return;
      const u = sanft(lin(n, -3, 6)), v = sanft(lin(n, 5, 6)), letzt = i === WURF.length - 1, aus = letzt ? sanft(lin(n, 11, 8)) : 0, an = i ? sanft(lin(n, -3, 6)) : 1, seite = i % 2, wuehlt = n > 1 && n < 5 ? 8 * Math.sin(n * 2.2) : 0, tief = [P.x - 104 + wuehlt, B - 40 - 34 * (i % 3)], HOCH = q => q ? [P.x + 84, B - 40 * G] : [P.x + 46, B - 78 * G], hoch = HOCH(seite);
      if (n < d - 3) {
        const m = [mische(P.x - 74, tief[0], u), mische(B - 52 * G, tief[1], u)], h = [mische(m[0], hoch[0], v), mische(m[1], hoch[1], v) + (seite ? 14 : -40) * Math.sin(Math.PI * v)], beugt = u * (1 - v);
        Object.assign(P, MENSCH.beuge(0.86 * beugt, 0.7)); P.lehne = (P.lehne || 0) - 13 * (v * (1 - aus) + 1 - an);
        /* Der Arm, der eben warf, senkt sich aus der Höhe in die Stütze, der andere greift aus der Stütze zu: nichts springt */
        const stuetze = reichbar(P, [P.x - 78, mische(B - 42 * G, B - 70, beugt)], 32), offen = { hand: "offen" }, h_ = reichbar(P, h, 32), los = sanft(lin(n, -3, 10));
        const wirft = i && an < 1 ? { von: greif(stuetze, 0.35, offen), nach: { zu: h_ }, t: an, hand: "faust" } : greif(h_, i ? 1 - aus : u * (1 - aus), { hand: n < 11 ? "faust" : "offen" });
        const stuetzt_ = greif(stuetze, Math.max(beugt, 0.35 * (1 - aus) * (i ? 1 : u)), offen), stuetzt = i && los < 1 ? { von: { zu: reichbar(P, HOCH(!seite), 32) }, nach: stuetzt_, t: los, hand: "offen" } : stuetzt_;
        P.arme = seite ? [stuetzt, wirft] : [wirft, stuetzt];
        if (n > 3 && n < 12) { const q = reichbar(P, h, 32), st = gedreht(q[0] - 8 * (1 - v), q[1] - 12, 60 * v, fels(0, 0, ruht[i], i + 20)); if (seite) P.vorn = st; else P.hinten = st; }
      }
      if (n >= 12) { const w = lin(n, 12, 17), z = ziel(i); if (w < 1) flug += gedreht(mische(hoch[0], z[0], w), mische(hoch[1] - 8, z[1], w * w) - 260 * w * (1 - w), w * 460, fels(0, 0, ruht[i], i + 20)); }
      s += n > 1 && n < 9 ? [0, 1, 2].map(j => { const v = n - 1, x = tief[0] - 20 + 22 * j; return ring(x + (j - 1) * 5 * v, tief[1] - 12 - 11 * v + 1.5 * v * v, 5 + j, WEISS, 3); }).join("") : "";
    });
    s += WURF.map((t, i) => f >= t + 29 ? fels(...ziel(i), ruht[i], i + 20) : "").join("");
    if (f >= FUND - 10) { const u = sanft(lin(f, FUND - 10, 8)), v = sanft(lin(f, FUND, 14)); Object.assign(P, MENSCH.beuge(0.86 * u * (1 - v), 0.7)); const h = reichbar(P, [mische(P.x - 104, P.x - 86, v), mische(B - 60, B - 58 * G, v)], 32); P.arme = [{}, greif(h, u, { hand: "offen", handwinkel: 90 * v })]; P.vorn = P.hinten = undefined; if (u > 0.6) P.vorn = ring(h[0] - 14, h[1] - 14, 9, GRUEN, 4); }
    s += stelle(P).svg + flug + schlag(f - FUND - 14, P.x - 98, B - 63 * G, 26, 7, -3, -0.1, 18, 4);
    let bild = kamera(cx, cy, k, s);
    /* Nahaufnahme: der Kiesel liegt in der Hand und blinzelt */
    if (gross) {
      Q = 1; const n = f - NAH, ein = haus(lin(f, NAH, 10)), aus = 0, hy = 1500 * (1 - ein) * 0.35 + 900 * aus, seh = GESICHT.mime([{ da: 0, auf: 0, mb: 0 }], [[NAH + 14, 8, ["ruhig", { bx: -0.6, by: 0 }]], [NAH + 28, 6, { bx: 0.7 }], [NAH + 38, 7, ["froh", { bx: 0, by: -0.2 }]], [NAH + 47, 4, { aufl: 0 }], [NAH + 53, 4, { aufl: 1 }]], 6);
      const wipp = 10 * Math.sin(n * 0.12); bild += ohne(0, 0, W, H, PAPIER) + bei(980, 720 + hy + wipp, S.h.ganz);
      bild += bei(930, 640 + hy + wipp, rundform([[-104, 20], [-84, -66], [0, -96], [88, -70], [112, 14], [70, 74], [-30, 84], [-86, 66]], GRUEN, 6) + GESICHT.miene(0, -14, 1.1, seh(f), { ab: 32, w: 5 }));
      bild += schlag(n - 12, 930, 600 + hy, 150, 11, -3.1, 0, 44, 6);
    }
    return bild;
  });
})();
/* ---- 1012 Kacheln mit der Spachtel --------------------------------------- */
const p101kachel = (() => {
  const B = 930, G = 4.3, WX = 640, WY = 330, KB = 150, SP = 4, ZL = 3, LOEST = [18, 62, 104], WALZE = 132, NEUER = 196, RUTSCH = 208;
  /* Zeichen auf den Kacheln: Kreis, Dreieck, Balken, Welle … keine Wörter */
  const ZEI = ["M-30,0a30,30 0 1 0 60,0a30,30 0 1 0 -60,0", "M0,-32L32,26H-32Z", "M-28,28V0M0,28V-26M28,28V-12", "M-36,6q12,-26 24,0t24,0t24,0", "M-26,-26H26V26H-26Z", "M0,-34V34M-34,0H34", "M-30,20L-8,-10L8,8L32,-24", "M-24,-24L24,24M24,-24L-24,24", "M-30,-16H30M-30,16H30", "M0,-34L10,-10L34,-10L14,6L22,32L0,16L-22,32L-14,6L-34,-10L-10,-10Z", "M-32,0L0,-32L32,0L0,32Z", "M-28,-28H28M0,-28V30"];
  const kachel = (i, g = 1) => kiste(-KB / 2 + 5, -KB / 2 + 5, KB - 10, KB - 10, i === 9 ? GRUEN : WEISS, 5) + strich(ZEI[i], 7);
  const orte = [8, 9, 10], wand = i => [WX + (i % SP + 0.5) * KB, WY + (Math.floor(i / SP) + 0.5) * KB];
  const BX = 640, boden = i => { const c = i % SP, r = Math.floor(i / SP), y = B + 26 + r * 34 - 34, s = 1 + (y - B) * 0.0016; return [BX + 40 + (c + 0.5) * 128 - r * 22, y]; };
  return film("p101w", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [900, 590, 1.12]], [60, [900, 600, 1.12]], [WALZE, [930, 580, 1.08]], [176, [940, 570, 1.02]], [RUTSCH - 4, [900, 560, 1.42]], [226, [880, 580, 1.4]], [254, [900, 610, 1.16]]]); sicht(k);
    let s = "";
    s += kiste(500, 130, 920, B - 40 - 130, WEISS, 6) + kiste(480, 104, 960, 34, INK, 4) + steg(200, 1760, B - 40, B + 96, 50, 22);
    /* gelöste Kacheln, neu gestrichene Wand */
    const rx = f < WALZE ? 300 : 1700 - (1700 - 380) * fahrt(f, WALZE, 52, 0.12), weg_ = LOEST.map((t, i) => f >= t + 14);
    let kach = ""; for (let i = 0; i < SP * ZL; i++) { const j = orte.indexOf(i), [x, y] = wand(i); if (j >= 0 && weg_[j]) kach += ohne(x - KB / 2 + 5, y - KB / 2 + 5, KB - 10, KB - 10, R) + strich(`M${x - 50},${y - 40}l30,24M${x + 6},${y + 40}l34,-20M${x - 36},${y + 34}l16,-12`, 3.5); else { const lo = j >= 0 ? sanft(lin(f, LOEST[j] + 2, 11)) : 0; kach += gedreht(x - 60 * 0 , y, 0, gedreht(-KB / 2, KB / 2, -7 * lo, bei(KB / 2, -KB / 2, kachel(i)))); } }
    const rahmen = kiste(WX - 14, WY - 14, SP * KB + 28, ZL * KB + 28, WEISS, 5);
    s += f < WALZE ? rahmen + kach : `<clipPath id="p101wc"><rect x="0" y="0" width="${r1(Math.max(rx - 0, 1))}" height="1200"/></clipPath><g clip-path="url(#p101wc)">${rahmen + kach}</g>`;
    /* frischer Anstrich mit nassem Rand */
    if (f >= WALZE) { const l = Math.max(rx, 503); if (l < 1417) s += ohne(l, 142, 1417 - l, 560, WEISS) + strich(`M${l},142Q${l - 14},300 ${l},420T${l},702`, l > 510 ? 5 : 0.01) + strich([0.2, 0.5, 0.8].map(u => { const x = mische(l, 1417, u); return `M${x},${702}v${20 + 24 * zufall(Math.floor(u * 9))}`; }).join("") + `M${l},702H1417`, 5); if (f > WALZE + 52) { const n = sanft(lin(f, WALZE + 52, 14)); s += strich(`M${620 + 60},${220}h${90 * n}M${1100},${330}h${110 * n}M${760},${560}h${70 * n}`, 4); } }
    /* Bodentabelle */
    s += eck([[BX + 30, B - 22], [BX + 570, B - 22], [BX + 510, B + 82], [BX - 30, B + 82]], WEISS, 4) + strich([1, 2, 3].map(c => `M${BX + 30 + c * 135},${B - 22}L${BX - 30 + c * 135},${B + 82}`).join("") + [1, 2].map(r => `M${BX + 30 - r * 20},${B - 22 + r * 34.7}H${BX + 570 - r * 20}`).join(""), 3);
    const platz = i => { const c = i % SP, r = Math.floor(i / SP), u = (r + 0.5) / 3; return [BX + 30 - 60 * u + (c + 0.5) * 135, B - 22 + 104 * u]; }, liegt = i => { const [x, y] = platz(i); return `<g transform="matrix(0.8 0 ${-60 / 104 * 0.21 * 1} 0.205 ${r1(x)} ${r1(y)})">${kachel(i)}</g>`; };
    /* Figur vor der Wand */
    const nr = LOEST.findIndex(t => f < t + 36), t = nr < 0 ? LOEST[2] : LOEST[nr], j = nr < 0 ? 2 : nr, X = [470, 620, 770], n = f - t;
    let form_ = "", P = spiel(f, { wer: "undercut", x: X[0], y: B + 6, g: G, blick: 90, saat: 3 }, [[LOEST[0] + 32, "geh", X[1], { dauer: 14 }], [LOEST[1] + 30, "geh", X[2], { dauer: 14 }], [WALZE - 4, "geh", 470, { dauer: 24 }], [WALZE + 26, 10, { blick: 60 }], [NEUER - 14, "geh", 560, { dauer: 12 }]]);
    const spach = (h, w) => gedreht(h[0], h[1], w, kiste(-12, -9, 44, 18, INK, 3) + form("M32,-9L78,-24V24L32,9Z", WEISS, 4.5));
    let wink = 64, vorn = "", unten = LOEST.map((t, i) => f >= t + 30 ? liegt(orte[i]) : "").join("");
    P = { ...P, ...miene(f, [[0, "ruhig"], [LOEST[0], "muehe"], [LOEST[0] + 14, "froh", { augen: "punkt" }], [LOEST[1], "muehe"], [LOEST[1] + 14, "froh", { augen: "punkt" }], [LOEST[2], "muehe"], [LOEST[2] + 14, "froh", { augen: "punkt" }], [WALZE + 4, "staunt", { seh: [0.8, -0.8] }], [NEUER - 12, "ernst"], [RUTSCH, "staunt"], [236, "ratlos", { seh: [0.5, 0.6] }]]) };
    if (nr >= 0 || f < WALZE - 4) {
      const [kx, ky] = wand(orte[j]), an = sanft(lin(n, -14, 9)), hebel = lin(n, 2, 11), fall_ = lin(n, 14, 16), ab = sanft(lin(n, 22, 9));
      if (n < 36) { const h = [kx - KB / 2 - 70 + 14 * sanft(hebel), ky + 30 + 14 * Math.sin(hebel * 9)], z = reichbar(P, h, 32); P.arme = [{}, greif(z, an * (1 - ab), { hand: "faust", haelt: true })]; wink = mische(64, -8 + 10 * Math.sin(hebel * 9), an * (1 - ab)); }
      if (n >= 14 && n < 30) { const p = platz(orte[j]), u = fall_; vorn = `<g transform="translate(${r1(mische(kx, p[0], u))} ${r1(mische(ky, p[1], u * u) - 60 * u * (1 - u))}) scale(${r1(mische(1, 0.8, u) * 100) / 100} ${r1(mische(1, 0.22, sanft(lin(u, 0.55, 0.45))) * 100) / 100}) rotate(${r1(u * 12 * (1 - u))})">${kachel(orte[j])}</g>`; }
    }
    /* Der zweite Versuch: die Spachtel rutscht ab und biegt sich */
    if (f >= NEUER - 2) { const an = sanft(lin(f, NEUER - 2, 9)), rut = sanft(lin(f, RUTSCH, 5)), h0 = [P.x + 116, B - 66 * G], h1 = [P.x + 118, B - 40 * G], ab = sanft(lin(f, 234, 14)), z0 = [mische(h0[0], h1[0], rut), mische(h0[1], h1[1], rut)], z = [mische(z0[0], P.x + 92, ab), mische(z0[1], B - 58 * G, ab)]; P.arme = [{}, greif(z, an, { hand: "faust", haelt: true })]; P.lehne = 9 * an * (1 - ab) + 8 * rut * (1 - ab); wink = mische(mische(64, -6, an), -52, ab); form_ = kiste(-12, -9, 44, 18, INK, 3) + (rut > 0.4 ? form("M32,-9Q60,-14 74,-46L104,-24Q86,14 32,9Z", WEISS, 4.5) : form("M32,-9L78,-24V24L32,9Z", WEISS, 4.5)); }
    { const h = stelle(P).haende[1]; P.ding = form_ ? gedreht(h[0], h[1], wink, form_) : spach(h, wink); }
    s += unten;
    if (rut_(f)) s += strich(`M${P.x + 196},${B - 66 * G}q8,60 -4,${20 + 90 * lin(f, RUTSCH, 6)}`, 4);
    s += stelle(P).svg + vorn;
    LOEST.forEach((t, i) => { const p = platz(orte[i]); s += schlag(f - t - 30, p[0], p[1] - 6, 70, 6, -2.9, -0.2, 22, 5) + schlag(f - t - 13, wand(orte[i])[0] - 70, wand(orte[i])[1] + 40, 26, 6, 0, PI2, 20, 5); });
    s += schlag(f - RUTSCH - 3, P.x + 200, B - 54 * G, 40, 8, -2.6, 1.4, 30, 6);
    /* große Farbwalze */
    if (f > WALZE - 14 && f < WALZE + 74) { const x = f < WALZE ? mische(2300, 1700, sanft(lin(f, WALZE - 14, 14))) : f < WALZE + 52 ? rx : rx - 0, y = 422 - 1100 * sanft(lin(f, WALZE + 54, 20)); s += bei(x, y, strich("M0,300V360H150V520H150V1500", 46) + strich("M0,300V360H150V520H150V1500", 34, WEISS) + kiste(-52, -290, 104, 580, WEISS, 6) + strich([-240, -160, -80, 0, 80, 160, 240].map((q, i) => { const v = ganz(q + 290 + f * 0, 580) - 290; return `M-40,${v}q40,16 80,0`; }).join(""), 3.5) + kiste(-30, -304, 60, 16, INK, 4) + kiste(-30, 288, 60, 16, INK, 4)); }
    return kamera(cx, cy, k, s);
  });
  function greifOrt(P, z, u) { return stelle({ ...P, ding: "@@" }).haende[1]; }
  function rut_(f) { return f >= RUTSCH && f < RUTSCH + 14; }
})();
/* ---- 1013 Langer Löffel, volles Glas ------------------------------------- */
const p101glas = (() => {
  const B = 930, G = 3.6, GX = 640, GY = 330, VX = 1560, LX = 352, LY = 440, SY = B - 50, SCHWENK = 118, SCHOEPFT = 150, SIEHT = 196;
  const glasH = (x, g = 1) => form(`M${x - 170},${GY + 60}Q${x - 210},${GY + 90} ${x - 210},${GY + 140}V${B - 30}Q${x - 210},${B + 14} ${x - 160},${B + 14}H${x + 160}Q${x + 210},${B + 14} ${x + 210},${B - 30}V${GY + 140}Q${x + 210},${GY + 90} ${x + 170},${GY + 60}Z`, WEISS, 6) + `<ellipse cx="${x}" cy="${GY + 30}" rx="176" ry="26" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(6 * Q)}"/>`;
  const glasV = x => strich(`M${x - 176},${GY + 30}V${GY + 62}A176,26 0 0 0 ${x + 176},${GY + 62}V${GY + 30}A176,26 0 0 1 ${x - 176},${GY + 30}`, 6) + strich(`M${x - 170},${GY + 190}V${GY + 330}M${x - 170},${GY + 364}V${GY + 392}`, 6);
  return film("p101g", 268, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [600, 800, 2.3]], [34, [590, 760, 1.9]], [74, [580, 520, 1.08]], [SCHWENK, [680, 520, 1.08]], [SCHOEPFT, [1360, 520, 1.12]], [SIEHT - 6, [1340, 520, 1.12]], [226, [980, 560, 0.98]], [258, [990, 560, 0.96]]]); sicht(k);
    let s = steg(60, 2080, B - 50, B + 70, 50, 24);
    /* Rühren: Die Spitze läuft auf einer Ellipse im Rest am Boden, der Spiegel schwappt hinterher */
    const kr = Math.min(f, SIEHT) * 0.3, tx = GX + 14 + 104 * Math.sin(kr), ty = SY + 9 * Math.cos(kr), klingt = f < SIEHT ? 1 : Math.exp(-(f - SIEHT) / 14), kippt = -2.6 * klingt * Math.sin(kr - 0.7 + Math.max(0, f - SIEHT) * 0.3);
    /* Stehleiter hinter dem Glas: vorn Holme mit Sprossen, hinten die Stütze, oben die Trittfläche; die Figur lehnt am Bügel */
    const O = [LX - 62, LX + 62], U = [LX - 104, LX + 62], hol = (a, u) => [mische(O[a], U[a] + (a ? 34 : 0), u), mische(LY + 14, B + 30, u)];
    s += strich(`M${LX + 30},${LY + 10}L${LX + 128},${B - 24}M${LX - 22},${LY + 10}L${LX + 44},${B - 24}`, 21) + strich(`M${LX + 30},${LY + 10}L${LX + 128},${B - 24}M${LX - 22},${LY + 10}L${LX + 44},${B - 24}`, 11, WEISS) + strich(`M${LX - 66},${B - 214}L${LX + 82},${B - 214}`, 4);
    for (let i = 1; i < 7; i++) { const a = hol(0, i / 7), b = hol(1, i / 7); s += eck([[a[0], a[1] - 8], [b[0], b[1] - 8], [b[0], b[1] + 8], [a[0], a[1] + 8]], WEISS, 4); }
    s += [0, 1].map(a => { const p = hol(a, 0), q = hol(a, 1); return eck([[p[0] - 12, p[1]], [p[0] + 12, p[1]], [q[0] + 13, q[1]], [q[0] - 13, q[1]]]); }).join("") + kiste(LX - 92, LY, 184, 22, INK, 4);
    s += glasH(GX);
    /* Flüssigkeit: Körper bis zum Boden, darüber der Spiegel als Ellipse mit Wirbel */
    const spiegel = (x, y, b, h, w) => gedreht(x, y, w, `<ellipse cx="0" cy="0" rx="${b}" ry="${h}" fill="${INK}" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>`), a0 = kippt * Math.PI / 180, dy = 196 * Math.sin(a0);
    s += form(`M${GX - 199},${r1(SY - dy)}L${GX + 199},${r1(SY + dy)}V${B - 30}Q${GX + 199},${B + 7} ${GX + 158},${B + 7}H${GX - 158}Q${GX - 199},${B + 7} ${GX - 199},${B - 30}Z`, INK, 3) + spiegel(GX, SY, 197, 21, kippt);
    const wirbel = [0.82, 0.55].map((q, i) => { const w = kr * 57.3 * -1 + i * 70, l = PI2 * q * 60; return gedreht(GX, SY, kippt, `<ellipse cx="0" cy="0" rx="${r1(180 * q)}" ry="${r1(17 * q)}" fill="none" stroke="${WEISS}" stroke-width="${r1(3 * Q)}" stroke-linecap="round" pathLength="360" stroke-dasharray="78 102" stroke-dashoffset="${r1(w)}"/>`); }).join(""); s += wirbel;
    /* Löffel: von der Hand durch die Öffnung bis in den Rest; was unter dem Spiegel liegt, ist nicht zu sehen */
    const hand0 = [LX + 116 - (tx - GX) * 0.1, LY - 44 * G + 8 * Math.cos(kr)], LANG = 690;
    const stiel = (h, a, l) => gedreht(h[0], h[1], a * 180 / Math.PI, form(`M-92,-7Q-100,0 -92,7L${l - 6},9V-9Z`) + form(`M${l - 8},-9C${l + 14},-12 ${l + 22},-32 ${l + 58},-30C${l + 96},-26 ${l + 96},26 ${l + 58},30C${l + 22},32 ${l + 14},12 ${l - 8},9Z`) + strich(`M${l + 32},-14Q${l + 60},-20 ${l + 74},-6`, 3));
    const w0 = Math.atan2(ty - hand0[1], tx - hand0[0]), l0 = Math.hypot(tx - hand0[0], ty - hand0[1]), los = f >= SIEHT + 16, u = lin(f, SIEHT + 16, 13), fu = u * u;
    /* losgelassen rutscht er hinein und lehnt am Rand der Öffnung */
    const ruht = [GX + 128, B - 26], wR = Math.atan2(ruht[1] - (GY + 30), ruht[0] - (GX - 160)), l1 = l0 - 20, hR = [ruht[0] - (l1 + 46) * Math.cos(wR), ruht[1] - (l1 + 46) * Math.sin(wR)], hz = [mische(hand0[0], hR[0], fu), mische(hand0[1], hR[1], fu) + (u >= 1 ? 7 * Math.abs(feder(f - SIEHT - 29, 1, 0.9, 5)) : 0)], ein = los ? [mische(tx, ruht[0] - 26, fu), SY + 6] : [tx, ty];
    s += `<clipPath id="p101gl"><path d="M-400,-600H2600V${r1(ein[1] + 1)}H-400Z"/></clipPath><g clip-path="url(#p101gl)">${stiel(hz, los ? mische(w0, wR, fu) : w0, los ? l1 : l0 - 24)}</g>`;
    s += `<ellipse cx="${r1(ein[0])}" cy="${r1(ein[1] + 1)}" rx="${r1(30 + 5 * Math.sin(f * 0.6) * klingt)}" ry="7" fill="none" stroke="${WEISS}" stroke-width="${r1(3 * Q)}"/>`;
    if (f < SIEHT) { const n = f % 21, m = Math.floor(f / 21), t = n / 14; if (t < 1) s += [-1, 1].map(d => ring(tx + d * (34 + 40 * t), SY - 90 * t * (1.25 - t) - 6, 5.5 - 2 * t, INK, 0)).join(""); }
    s += glasV(GX) + schlag(f - SIEHT - 30, GX - 150, GY + 30, 50, 7, -2.8, -0.2, 26, 5);
    /* Das volle Glas daneben: offen, Deckel lehnt daran, eine Treppe führt hin */
    const ST = [[1150, 110], [1212, 220], [1274, 330], [1336, 440]]; s += ST.map(([x, h]) => kiste(x - 50, B + 10 - h, 1370 - x - 4 + 10, h, WEISS, 5)).join("");
    const VOLL = GY + 104;
    s += glasH(VX) + form(`M${VX - 184},${VOLL}H${VX + 184}Q${VX + 202},${VOLL + 14} ${VX + 199},${GY + 144}V${B - 32}Q${VX + 199},${B + 7} ${VX + 158},${B + 7}H${VX - 158}Q${VX - 199},${B + 7} ${VX - 199},${B - 32}V${GY + 144}Q${VX - 202},${VOLL + 14} ${VX - 184},${VOLL}Z`, INK, 3) + spiegel(VX, VOLL, 183, 22, 0) + kiste(VX - 86, GY + 250, 172, 190, WEISS, 5) + strich(`M${VX - 40},${GY + 300}H${VX + 40}M${VX - 40},${GY + 340}H${VX + 40}M${VX - 40},${GY + 380}H${VX + 10}`, 6);
    s += form(`M${VX + 250},${B + 26}L${VX + 214},${B - 262}Q${VX + 230},${B - 290} ${VX + 256},${B - 264}L${VX + 292},${B + 24}Q${VX + 272},${B + 36} ${VX + 250},${B + 26}Z`, GRUEN, 5) + strich(`M${VX + 236},${B - 264}L${VX + 270},${B + 20}`, 3.5);
    /* Nachbar: taucht die Kelle durch die Öffnung in den vollen Spiegel, hebt sie voll heraus, prostet hinüber */
    const oben = B + 10 - 440;
    if (f > 60) {
      const t1 = sanft(lin(f, SCHOEPFT, 11)), t2 = sanft(lin(f, SCHOEPFT + 15, 13)), n0 = { wer: "schirmmuetze", x: 1326, y: oben, g: G, blick: 90, saat: 6, lid: f > 250 ? 0 : MENSCH.lid(f, 6), ...miene(f, [[0, "ruhig", { mund: "laecheln" }], [SCHOEPFT + 18, "froh", { augen: "punkt" }], [SIEHT + 4, "froh", { augen: "punkt" }], [248, "froh"]]), beine: fussstand(1326, oben, G, 90), arme: [{}, {}] };
      if (f > SIEHT + 16) { const v = sanft(lin(f, SIEHT + 16, 13)); n0.blick = 90 - 78 * v; n0.beine = [0, 1].map(i => { const a = fussstand(1326, oben, G, 90)[i], b = fussstand(1322, oben, G, 12)[i], t = sanft(lin(f, SIEHT + 16 + 5 * i, 8)); return { fuss: [mische(a.fuss[0], b.fuss[0], t), mische(a.fuss[1], b.fuss[1], t) - 8 * Math.sin(Math.PI * t)] }; }); n0.seh = [-0.9 * v, 0]; } n0.lehne = (5 + 9 * t1 * (1 - t2)) * (n0.blick / 90); const z = reichbar(n0, [1446 - 10 * t2, oben - 50 * G + 84 * t1 * (1 - t2) - 24 * G * t2], 32), K = [z[0] + 40, z[1] + 72], drin = t1 * (1 - t2);
      const kelle = form(`M${K[0] - 40},${K[1] - 6}H${K[0] + 40}C${K[0] + 40},${K[1] + 26} ${K[0] + 22},${K[1] + 42} ${K[0]},${K[1] + 42}C${K[0] - 22},${K[1] + 42} ${K[0] - 40},${K[1] + 26} ${K[0] - 40},${K[1] - 6}Z`) + `<ellipse cx="${r1(K[0])}" cy="${r1(K[1] - 6)}" rx="40" ry="9" fill="${f > SCHOEPFT + 13 ? INK : WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>` + strich(`M${z[0] - 8},${z[1] - 34}C${z[0] + 6},${z[1] + 10} ${K[0] - 34},${K[1] - 40} ${K[0] - 30},${K[1] - 4}`, 13) + strich(`M${z[0] - 8},${z[1] - 34}C${z[0] + 6},${z[1] + 10} ${K[0] - 34},${K[1] - 40} ${K[0] - 30},${K[1] - 4}`, 4.5, WEISS);
      s += K[1] + 42 > VOLL ? `<clipPath id="p101gk"><rect x="0" y="-600" width="2600" height="${600 + VOLL + 4}"/></clipPath><g clip-path="url(#p101gk)">${kelle}</g><ellipse cx="${r1(K[0])}" cy="${VOLL + 4}" rx="${r1(48 + 8 * drin)}" ry="8" fill="none" stroke="${WEISS}" stroke-width="${r1(3 * Q)}"/>` : kelle;
      const n = f - SCHOEPFT - 24; if (n >= 0 && n < 26) s += [0, 9, 17].map((a, i) => { const v = n - a, y = K[1] + 44 + 1.1 * v * v; return v < 0 || y > VOLL ? "" : form(`M${r1(K[0] - 12 + 12 * i)},${r1(y - 12)}q-9,14 0,19q9,-5 0,-19Z`, INK, 0); }).join("");
      const gr = sanft(lin(f, SIEHT + 32, 12)); n0.arme = [gr ? greif(reichbar(n0, [n0.x - 96 + 9 * Math.sin((f - SIEHT) * 0.42) * gr, oben - 80 * G], 32), gr, { hand: "offen" }) : {}, greif(z, 1, { hand: "faust", haelt: true })];
      s += glasV(VX) + stelle(n0).svg;
    } else s += glasV(VX);
    /* Figur mit dem langen Löffel */
    const lo = sanft(lin(f, SIEHT + 12, 10));
    let P = { wer: "schnauzer", x: LX - 6, y: LY, g: G, blick: 90, saat: 2, lid: MENSCH.lid(f, 2), ...miene(f, [[0, "muehe"], [SIEHT, "ernst", { seh: [0.8, 0] }], [SIEHT + 8, "staunt", { seh: [0.9, 0] }], [238, "ratlos", { seh: [0.9, 0.4] }]]), beine: fussstand(LX - 6, LY, G, 90) };
    P.lehne = (11 + 4 * Math.sin(kr)) * (1 - lo); P.kopf = { neig: 12 * (1 - lo) };
    const unten = reichbar(P, hand0, 32), oberhalb = reichbar(P, [hand0[0] - 26, hand0[1] - 48], 32);
    P.arme = [greif(oberhalb, 1 - lo, { hand: lo > 0.3 ? "offen" : "faust", lage: "hinten" }), greif(unten, 1 - lo, { hand: lo > 0.3 ? "offen" : "faust" })];
    s += stelle(P).svg;
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1014 Pfahl ruft über das Wasser ------------------------------------- */
const p101pfahl = (() => {
  const PX = 400, KY = 400, SEE = { oben: 850, welle: 9, laenge: 260, tempo: 1.4 }, RUF = [10, 50, 90], AUS = 130, SPAET = 204, FLUG = 24, B = 800, G = 4, FX = 1654, ZX = 1478, ZB = 58;
  const rufe = [...RUF, SPAET], kommt = t => t + FLUG;
  const seh = GESICHT.mime(["froh", { bx: 1, by: 0 }], [...RUF.flatMap(t => [[t - 6, 5, ["singt", { bx: 1, by: 0 }]], [t + 12, 6, ["ruhig", { bx: 1, by: 0.1 }]]]), [108, 8, ["muede", { bx: 0.4, by: 0.4 }]], [122, 8, ["gaehnt"]], [142, 9, ["schlaeft"]], [194, 4, ["staunt", { bx: 0, by: 0 }]], [SPAET - 3, 4, ["singt", { bx: 1, by: 0 }]], [SPAET + 20, 8, ["verlegen", { bx: 0.8, by: 0.3 }]]], 7);
  return film("p101h", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [560, 560, 1.5]], [18, [600, 570, 1.4]], [58, [960, 580, 1]], [146, [960, 580, 1]], [168, [1420, 600, 2.05]], [186, [1420, 600, 2.05]], [204, [960, 580, 1]], [240, [960, 590, 1.02]]]); sicht(k);
    let s = NATUR.wolke(760, 210, 300, { form: 1, strich: 5 * Q }) + NATUR.wolke(1240, 150, 220, { form: 2, strich: 5 * Q });
    /* Pfahl mit Kasten: Trichter nach rechts, oben die Lampe */
    const ruft = rufe.reduce((a, t) => a + (f >= t && f < t + 12 ? Math.sin(Math.PI * (f - t) / 12) : 0), 0), schief = 7 * sanft(lin(f, 138, 12)) * (1 - sanft(lin(f, 192, 5))) + 1.4 * Math.sin(f * 0.07) - 5 * ruft;
    const holz = kiste(-26, 90, 52, 500) + [130, 210, 290, 370, 450].map(y => kiste(-26, y, 52, 40, INK, 3)).join("");
    const kopf = kiste(-14, -132, 28, 26, WEISS, 4) + kiste(-26, -112, 52, 14, INK, 3) + eck([[96, -22], [170 + 14 * ruft, -64 - 8 * ruft], [170 + 14 * ruft, 64 + 8 * ruft], [96, 22]], INK, 5) + form(`M${170 + 14 * ruft},${-64 - 8 * ruft}Q${196 + 14 * ruft},0 ${170 + 14 * ruft},${64 + 8 * ruft}Q${150 + 14 * ruft},0 ${170 + 14 * ruft},${-64 - 8 * ruft}Z`, GRUEN, 5) + kiste(-104, -98, 206, 192) + GESICHT.miene(0, -8, 1.5, seh(f), { ab: 40, w: 5.5 });
    s += gedreht(PX, 1000, schief, bei(0, KY - 1000, holz + kopf));
    /* Atemblase, während der Pfahl schläft */
    if (f > 146 && f < 192) { const r = 17 + 11 * Math.sin((f - 146) * 0.16); s += ring(PX + 118, KY + 40 + 4, r, WEISS, 4); }
    /* Schall: drei Bögen laufen in gleichem Tempo hinüber */
    for (const t of rufe) for (let i = 0; i < 3; i++) { const n = f - t - i * 4; if (n < 0 || n > FLUG) continue; const u = n / FLUG, r = mische(20, 1130, u), w = mische(0.62, 0.075, Math.min(1, u * 1.35)); s += strich(`M${r1(PX + 200 + r * Math.cos(w))},${r1(KY + 120 * u - r * Math.sin(w) - 0)}A${r1(r)},${r1(r)} 0 0 1 ${r1(PX + 200 + r * Math.cos(w))},${r1(KY + 120 * u + r * Math.sin(w))}`, 7); }
    s += NATUR.wasser("p101hw", f, { ...SEE, links: -40, rechts: 1210, unten: 1016, kanten: true, strich: 5 * Q });
    s += strich([0, 1].map(i => { const x = PX + (i ? 62 : -62), y = NATUR.wellenhoehe(f, x, SEE); return `M${x - 22},${r1(y + 22)}q22,${i ? -8 : 8} 44,0`; }).join(""), 4);
    /* Ufer aus Quadern mit dem Schreibpult */
    s += kiste(1210, B + 40, 760, 176) + strich(`M1210,${B + 98}H1970M1210,${B + 156}H1970M1400,${B + 40}v58M1640,${B + 40}v58M1860,${B + 40}v58M1300,${B + 98}v58M1520,${B + 98}v58M1750,${B + 98}v58M1420,${B + 156}v60M1660,${B + 156}v60`, 4) + eck([[1240, B - 16], [1940, B - 16], [1970, B + 40], [1210, B + 40]]);
    s += kiste(1300, 740, 22, B - 724) + kiste(1520, 740, 22, B - 724) + kiste(1262, 618, 316, 136, INK, 5);
    /* Papierstreifen rückt in festen Schritten weiter, auch wenn kein Ruf kommt */
    const takte = [...RUF, AUS, 170, SPAET - 0].map(kommt), vor = [...RUF.map(t => kommt(t) + 8), kommt(AUS) + 34].reduce((a, t) => a + sanft(lin(f, t, 9)), 0);
    let zell = ""; for (let i = -7; i < 9; i++) zell += `M${r1(ZX - (vor + i + 0.5) * ZB)},636V736`;
    const strichAn = (i, t) => { const n = lin(f, kommt(t), 6); return n <= 0 ? "" : `M${r1(ZX - (vor - i) * ZB)},654V${r1(654 + 64 * n)}`; };
    s += `<clipPath id="p101hc"><rect x="1276" y="630" width="288" height="112"/></clipPath>` + kiste(1276, 636, 288, 100, WEISS, 5) + `<g clip-path="url(#p101hc)">` + strich(zell, 3) + strich(RUF.map((t, i) => strichAn(i, t)).join("") + strichAn(4, SPAET), 13) + `</g>`;
    /* Schreiberin: Stift setzt auf, wenn der Ruf ankommt, sonst wartet er über dem Blatt */
    const auf = rufe.reduce((a, t) => a + sanft(lin(f, kommt(t) - 5, 5)) * (1 - sanft(lin(f, kommt(t) + 7, 6))), 0), zieht = rufe.reduce((a, t) => a + (f >= kommt(t) ? lin(f, kommt(t), 6) * (1 - sanft(lin(f, kommt(t) + 7, 6))) : 0), 0), wart = sanft(lin(f, 148, 6)) * (1 - sanft(lin(f, 212, 6))), sp = [ZX + 12 * (1 - auf), 654 + 64 * zieht - 26 * (1 - auf) + wart * 7 * Math.sin(f * 0.5)], h = [sp[0] + 46, sp[1] - 18];
    const P = { wer: "dutt", x: FX, y: B + 22, g: G, blick: 298, saat: 5, lid: f > 246 ? 0 : MENSCH.lid(f, 5), beine: fussstand(FX, B + 22, G, 298), lehne: 5 + 4 * wart, ...miene(f, [[0, "froh", { augen: "punkt" }], [AUS + 16, "ruhig", { seh: [-0.8, 0.5] }], [158, "ratlos", { seh: [-0.9, 0] }], [SPAET + 14, "staunt", { seh: [-0.9, -0.2] }], [232, "ratlos", { seh: [-0.9, -0.1] }]]), arme: [] };
    P.arme = [greif(reichbar(P, h, 34), 1, { hand: "faust", haelt: true }), {}];
    P.vorn = strich(`M${sp[0]},${sp[1]}L${sp[0] + 78},${sp[1] - 40}`, 15) + strich(`M${sp[0] + 14},${sp[1] - 7}L${sp[0] + 78},${sp[1] - 40}`, 7, WEISS);
    const st = stelle(P); s += st.svg + ring(st.haende[0][0], st.haende[0][1], 6.6 * G, WEISS, 5);
    if (wart > 0.5) s += strich([0, 1, 2].map(i => { const q = (f - 154) / 34 * 3 - i; return q > 0 ? `M${1424 + i * 0},0` : ""; }).join(""), 0.01);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1015 Wecker auf der Boje -------------------------------------------- */
const p101boje = (() => {
  const SEE = { oben: 800, welle: 74, laenge: 1500, tempo: 1.05 }, BX = 470, T = [14, 44, 74, 104, 134, 164, 194], X0 = 1210, DX = 74, FUSS = 850, BOGEN = 212, wh = f => NATUR.wellenhoehe(f, BX, SEE);
  const hoch = T.map(t => FUSS - 90 - (875 - wh(t)) * 2.3), sx = i => X0 + i * DX;
  const seh = GESICHT.mime(["ruhig", { bx: 0.6, by: 0 }], [...T.slice(0, 6).flatMap(t => [[t - 2, 3, ["singt"]], [t + 11, 5, ["ruhig", { bx: 1, by: -0.1 }]]]), [T[6] - 2, 3, ["singt"]], [T[6] + 11, 6, ["staunt", { bx: 1, by: -0.2 }]], [BOGEN + 24, 7, ["froh", { bx: 1, by: -0.2 }]]], 5);
  return film("p101b", 270, function (f, R, S) {
    if (!S.h) { S.h = handZeichnen({ x: 0, y: 0, g: 0.62, haltung: "stift", ansicht: "seite", dreh: -28, arm: 1400, strich: 6 }); }
    const [cx, cy, k] = lauf(f, [[0, [560, 600, 1.75]], [30, [620, 600, 1.6]], [84, [960, 580, 1]], [200, [960, 580, 1]], [258, [980, 580, 1.02]]]); sicht(k);
    let s = NATUR.wolke(300, 210, 280, { form: 0, strich: 5 * Q }) + NATUR.wolke(860, 150, 220, { form: 2, strich: 5 * Q });
    /* Boje mit Wecker, liegt auf der Welle und neigt sich mit ihr */
    const y = wh(f), nei = Math.atan2(NATUR.wellenhoehe(f, BX + 90, SEE) - NATUR.wellenhoehe(f, BX - 90, SEE), 180) * 180 / Math.PI * 1.3 + 3 * Math.sin(f * 0.11), kl = T.find(t => f >= t && f < t + 11), laut = kl !== undefined, zit = laut ? 4 * Math.sin(f * 2.6) : 0;
    const ziff = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, c = Math.cos(a), d = Math.sin(a), m = 1 / Math.max(Math.abs(c), Math.abs(d)); return `M${r1(100 * c * m)},${r1(100 * d * m)}L${r1((i % 3 ? 86 : 78) * c * m)},${r1((i % 3 ? 86 : 78) * d * m)}`; }).join("");
    const min = (f * 6) % 360, glocke = x => form(`M${x - 44},-128L${x - 30},-172H${x + 30}L${x + 44},-128Z`, INK, 5), hammer = (laut ? 26 * Math.sin(f * 2.1) : 0);
    const uhr = strich("M-70,126L-92,156M70,126L92,156", 14) + strich("M-60,-124V-134M60,-124V-134", 8) + glocke(-68) + glocke(68) + gedreht(0, -124, hammer, strich("M0,0V-44", 7) + kiste(-19, -66, 38, 24, GRUEN, 5)) + kiste(-118, -124, 236, 250, INK, 5) + kiste(-104, -110, 208, 222, WEISS, 4) + bei(0, 1, strich(ziff, 5)) + GESICHT.miene(0, -44, 1.25, seh(f), { ab: 38, w: 5, mund: 84 });
    /* Die Zeiger sitzen als Schnurrbart unter den Augen */
    const mz = laut ? 6 * Math.sin(f * 2.6) : 0, zeiger = strich(`M0,16L${r1(-60)},${r1(42 + mz)}M0,16L44,${r1(34 - mz)}`, 11) + ring(0, 16, 8, INK, 3);
    s += gedreht(BX, y, nei, bei(zit, -26, bei(0, -150, uhr + zeiger)) + form("M-150,-26H150L112,84H-112Z", WEISS, 5) + form("M-137,14H137L125,48H-125Z", INK, 3) + strich("M0,84V150", 9));
    /* Klingeln */
    for (const t of T) for (let i = 0; i < 2; i++) { const n = f - t - i * 4; if (n < 0 || n > 13) continue; for (const d of [-1, 1]) { const r = 60 + n * 11; s += gedreht(BX, y - 330, d * 42 + nei, strich(`M${-r * 0.5},${-r * 0.87 + 0}A${r},${r} 0 0 1 ${r * 0.5},${-r * 0.87}`, 6)); } }
    s += NATUR.wasser("p101bw", f, { ...SEE, links: -40, rechts: 1060, unten: 1020, kanten: true, strich: 5 * Q });
    s += form(`M${BX - 128},${r1(y + 30)}q30,-14 58,0t60,0t60,0t70,0`, "none", 4);
    /* Kaimauer als Schreibfläche: Strich bis zur Höhe der Welle */
    s += kiste(1060, 236, 1000, 784) + kiste(1040, 206, 1040, 34, INK, 4) + strich(`M1060,${FUSS + 70}H2060M1180,${FUSS + 70}v100M1420,${FUSS + 70}v100M1660,${FUSS + 70}v100M1860,${FUSS + 70}v100`, 4) + strich(`M${X0 - 60},${FUSS}H${sx(6) + 60}`, 6);
    let spitze = [sx(0) - 0, FUSS - 40], d = "";
    T.forEach((t, i) => { const a = t + 3, u = sanft(lin(f, a, 9)); if (f >= a) d += `M${sx(i)},${FUSS - 8}V${r1(mische(FUSS - 8, hoch[i], u))}`; if (f >= t - 9) { const an = sanft(lin(f, t - 9, 11)); const start = i ? [sx(i - 1) + 14, hoch[i - 1] - 20] : [sx(0), FUSS - 8]; spitze = f < a ? [mische(start[0], sx(i), an), mische(start[1], FUSS - 8, an)] : [sx(i), mische(FUSS - 8, hoch[i], u)]; } });
    s += strich(d, 22);
    /* Zum Schluss ein Zug über alle Spitzen: Es ist die Welle */
    if (f >= BOGEN - 10) { const p = T.map((_, i) => [sx(i), hoch[i] - 26]), w = 6 * sanft(lin(f, BOGEN, 24)), an = sanft(lin(f, BOGEN - 10, 10)), pkt = q => { const i = Math.min(5, Math.floor(q)), u = q - i, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(6, i + 2)]; return [0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * u ** 3)); };
      if (f >= BOGEN) { const l = []; for (let q = 0; q <= w; q += 0.1) l.push(pkt(q)); l.push(pkt(w)); s += strich("M" + l.map(q => ecken([q])).join("L"), 9); }
      spitze = f < BOGEN ? [mische(spitze[0], p[0][0], an), mische(spitze[1], p[0][1], an)] : pkt(w); const weg_ = sanft(lin(f, BOGEN + 28, 16)); spitze = [spitze[0] + 420 * weg_, spitze[1] + 300 * weg_]; }
    const q = S.h.stift, zx = spitze[0], zy = spitze[1], L = 150, w = q.winkel * Math.PI / 180, ox = zx + L * Math.cos(w) - q.x, oy = zy + L * Math.sin(w) - q.y;
    s += gedreht(zx, zy, q.winkel, form("M0,0L34,-13V13Z", INK, 4) + kiste(34, -13, 330, 26, WEISS, 5) + kiste(330, -13, 34, 26, INK, 4)) + bei(ox, oy, S.h.ganz);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1016 Tabelle als Beet ----------------------------------------------- */
const p101beet = (() => {
  const { auge, blicke, bahn: rb, mensch, lin: ln, fest, geht } = RAUM, SX = [-81, -27, 27, 81], SZ = [0, 72, 144], WERT = ["7", "3", "5", "2", "4", "8", "1", "6", "9", "2", "7", "4"], G1 = 18, G2 = 62, LAUF = 84, G3 = 150, FLOP = 186;
  const erde = R => w => { SZ.forEach((z, j) => { w.quader([-112, 112], [0, 9], [z - 17, z + 17], { w: 5, seite: { o: R }, deko: { o: [1, 2, 3].map(i => ln([[i * 56 - 2 + (i - 2) * -1, 0], [i * 56 - 2 + (i - 2) * -1, 34]], 5)), v: [1, 2, 3].map(i => ln([[i * 56, 0], [i * 56, 9]], 4)) } }); }); };
  /* Zahl als Pflanze: Stiel, zwei Blätter, Ziffer; w 0 steht, 1 hängt */
  const pflanze = (x, z, t, w, gruen, wipp = 0) => [[x, 20, z], k => { const [px, py, g] = k.p([x, 9, z]), S = v => r1(v * g), a = w * 112 + wipp, r = a * Math.PI / 180, st = 17 - 3 * w, ex = 9 * Math.sin(Math.min(r, 1.6)) * (w > 0.05 || wipp ? 1 : 0) + 3 * w, ey = -st - 6 * Math.cos(r) + 2 * w, b = 14 * (1 - w) - 6 * w;
    const blatt = d => `<path d="M0,${S(-3)}Q${S(d * 9)},${S(-b - 6)} ${S(d * 15)},${S(-b + 5 * w)}Q${S(d * 9)},${S(-b * 0.2 + 2)} 0,${S(-3)}Z" fill="${WEISS}"${RAUM.stift(k.w(g, 4))}/>`;
    return `<g transform="translate(${r1(px)} ${r1(py)})"><path d="M0,0Q0,${S(-st)} ${S(ex)},${S(ey)}" fill="none"${RAUM.stift(Math.max(3, 2.4 * g))}/>${blatt(-1)}${blatt(1)}<g transform="translate(${S(ex)} ${S(ey)}) rotate(${r1(a)})">` + (gruen ? `<path d="M${S(-8)},${S(1)}H${S(8)}V${S(5)}H${S(-8)}Z" fill="${GRUEN}"${RAUM.stift(k.w(g, 3.5))}/>` : "") + `<text x="0" y="${S(0)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${S(27)}" text-anchor="middle" fill="${WEISS}" stroke="${WEISS}" stroke-width="${S(4.6)}" stroke-linejoin="round">${t}</text><text x="0" y="0" font-family="'Space Mono',monospace" font-weight="700" font-size="${S(27)}" text-anchor="middle" fill="${INK}" stroke="${INK}" stroke-width="${S(1)}">${t}</text></g></g>`; }];
  const kanne = (h, g, w, d, voll) => `<g transform="translate(${r1(h[0])} ${r1(h[1])}) scale(${r1(d * g * 100) / 100} ${r1(g * 100) / 100}) rotate(${r1(w)})"><path d="M10,18L31,3L35,8L12,30Z" fill="${WEISS}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M29,-1L38,8L34,11L26,3Z" fill="${INK}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-13,8V32H13V8Z" fill="${INK}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-10,8V0H10V8" fill="none" stroke="${INK}" stroke-width="3"/></g>`;
  return RAUM.film("p101t", 268, function (f, R, D, S) {
    const K = auge({ ...blicke(rb(f, [[0, [-30, 122, -176]], [74, [0, 140, -186]], [128, [56, 150, -70]], [172, [50, 128, -26]], [212, [-96, 150, -196]], [250, [-104, 146, -190]]]), rb(f, [[0, [-24, 32, 14]], [74, [12, 28, 34]], [128, [84, 26, 130]], [172, [90, 38, 146]], [212, [-4, 22, 50]], [250, [-4, 22, 50]]])) }, { F: 1250, mass: 7 }), mehr = [];
    /* Zustand je Zahl: welk, bis das Wasser ankommt */
    const auf = t => 1 - sanft(lin(f, t, 9)), fe = t => 26 * feder(f - t - 7, 1, 0.75, 7);
    const zu = Array.from({ length: 12 }, (_, i) => [0, 0]); zu[1] = [0.62 * auf(G1 + 8), fe(G1 + 8)]; zu[2] = [0.8 * auf(G2 + 8), fe(G2 + 8)]; zu[11] = [1 * auf(G3 + 10), fe(G3 + 10)]; const wk = lin(f, FLOP, 7); zu[0] = [wk * wk, 14 * feder(f - FLOP - 7, 1, 0.9, 6)];
    WERT.forEach((t, i) => mehr.push(pflanze(SX[i % 4], SZ[Math.floor(i / 4)], t, zu[i][0], i === 11, zu[i][1])));
    /* Figur: gießt vorn, läuft außen herum nach hinten, gießt die letzte */
    const wo = [[G1, SX[1] - 40, -27, 90], [G2, SX[2] - 40, -27, 90], [G3, SX[3] + 44, SZ[2] - 6, 270]], P = { wer: "strohhut", arme: [{}, {}], lid: f > 254 ? 0 : MENSCH.lid(f, 9), ...miene(f, [[0, "ruhig", { mund: "laecheln" }], [LAUF, "muehe"], [G3 + 16, "froh", { augen: "punkt" }], [FLOP + 5, "staunt"], [226, "ernst"]]) };
    let ort, kante = null, giesst = 0, d = 1;
    const gang1 = [G1 + 26, G2 - 4], gehe = (o) => { ort = o.ort; Object.assign(P, { vor3: o.vor3, beine: o.beine, huefte: o.huefte, lehne: o.lehne }); P.arme = o.arme; };
    const g1 = f >= gang1[0] && f < gang1[1], pf = [[wo[1][1], -27], [SX[3] + 8, -30], [136, -14], [142, 50], [138, 124], [SX[3] + 44, SZ[2] - 6]];
    if (g1) gehe(geht(f, { von: [wo[0][1], 0, -27], bis: [wo[1][1], 0, -27], ab: gang1[0], takt: (gang1[1] - gang1[0]) / 4 }));
    else if (f >= LAUF && f < G3 - 8) { const L = [0]; for (let i = 1; i < pf.length; i++) L.push(L[i - 1] + Math.hypot(pf[i][0] - pf[i - 1][0], pf[i][1] - pf[i - 1][1])); const lang = L[L.length - 1], an = s => { s = klemm(s, 0, lang); let i = 1; while (i < pf.length - 1 && s > L[i]) i++; const u = (s - L[i - 1]) / (L[i] - L[i - 1]); return [mische(pf[i - 1][0], pf[i][0], u), mische(pf[i - 1][1], pf[i][1], u)]; }, pfad = s => { const a = an(s - 14), b = an(s + 14), c = an(s), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { ort: [c[0], 0, c[1]], vor: [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l], hoch: [0, 1, 0] }; }; gehe(geht(f, { pfad, lang, ab: LAUF, lauf: true, schritt: 30, takt: (G3 - 8 - LAUF) / (Math.round(lang / 30) + 1) })); }
    else { const i = f < gang1[0] ? 0 : f < LAUF ? 1 : 2, [t, x, z, b] = wo[i]; ort = [x, 0, z]; P.blick = b; d = b > 180 ? -1 : 1; giesst = sanft(lin(f, t - 2, 7)) * (1 - sanft(lin(f, t + 18, 6)));
      if (i === 2 && f > FLOP) { P.blick = mische(270, 322, sanft(lin(f, FLOP + 6, 10))); P.lehne = 8 * sanft(lin(f, 224, 14)); } const h = [x + d * mische(17, 24, giesst), mische(30, 47, giesst), z - 3]; const u = i === 2 ? sanft(lin(f, G3 - 8, 6)) : i === 1 ? sanft(lin(f, gang1[1], 5)) * (1 - sanft(lin(f, LAUF - 6, 6))) : 1 - sanft(lin(f, gang1[0] - 6, 6)); const arm = greif(h, Math.max(0.001, u), { hand: "faust", haelt: true }); P.arme = d > 0 ? [{}, arm] : [arm, {}]; P.lehne = (P.lehne || 0) + 5 * giesst; }
    /* Kanne hängt immer an der Hand, das Wasser fällt vor der Brause */
    P.ding = (st, g) => { const h = st.haende[d > 0 ? 1 : 0], w = 40 * giesst; return kanne(h, g, w, P.vor3 && P.vor3[0] < 0 ? -1 : d); };
    P.vorn = (st, g) => { if (giesst < 0.7) return ""; const h = st.haende[d > 0 ? 1 : 0], r = 40 * Math.PI / 180, bx = h[0] + d * g * (35 * Math.cos(r) - 5 * Math.sin(r)), by = h[1] + g * (35 * Math.sin(r) + 5 * Math.cos(r)); let l = ""; for (let i = 0; i < 7; i++) { const n = ganz(f * 1.0 + i * 4, 9), q = (i - 3) * 1.5; l += `M${r1(bx + d * g * (q * 0.5 + n * 0.8 + q * n * 0.05))},${r1(by + g * n * 2.4)}l${r1(d * g * 0.8)},${r1(g * 3.6)}`; } return `<path d="${l}" fill="none"${RAUM.stift(Math.max(3, g * 0.8))}/>`; };
    mehr.push([[ort[0], 14, ort[2]], k => mensch(k, ort, P)]);
    let s = fest(S, "w", erde(R)).malen(K, mehr);
    const pk = (x, y, z) => K.p([x, y, z]), a = pk(SX[0], 12, 0); s += schlag(f - FLOP - 6, a[0] + 16 * a[2], a[1] - 4 * a[2], 14 * a[2], 6, -0.6, 1.8, 8 * a[2], 6);
    for (const [t, i] of [[G1 + 14, 1], [G2 + 14, 2], [G3 + 16, 11]]) { const q = pk(SX[i % 4], 48, SZ[Math.floor(i / 4)]); s += schlag(f - t, q[0], q[1], 17 * q[2], 7, -3, -0.14, 8 * q[2], 6); }
    return s;
  });
})();
/* ---- 1017 Staub auf den Zahlen ------------------------------------------- */
const p101staub = (() => {
  const G = 4.3, B = 950, BL = 168, X0 = 783, ALT = ["1", "2", "3", "4", "5"], NEU = ["7", "5", "8", "9", "2"], ALT2 = ["6", "7", "8", "9", "0"], NEU2 = ["3", "1", "4", "0", "6"], WISCH = [16, 62, 104], HATSCHI = 146, Y1 = 790, Y0 = 490, bx = i => X0 + i * 186;
  const seh = GESICHT.mime([{ da: 0, auf: 0, mb: 0 }], [[WISCH[2] + 8, 6, ["kneift"]], [WISCH[2] + 20, 7, ["gaehnt"]], [HATSCHI - 3, 3, ["kneift"]], [HATSCHI + 14, 8, ["staunt", { bx: -0.8, by: 0 }]], [212, 8, ["froh", { bx: -0.8, by: -0.1 }]]], 3);
  /* Klotz: verstaubt mit alter Ziffer oder sauber mit neuer */
  const haufen = (i, b = 1) => rundform([[-92, 6], [-84, -16 - 8 * zufall(i)], [-46, -30], [-10, -22 - 12 * zufall(i + 3)], [30, -34], [70, -20], [92, -8], [90, 8], [40, 12 + 8 * zufall(i + 5)], [0, 6], [-40, 14]].map(([x, y]) => [x * b, y * b]), WEISS, 4.5);
  const klotz = (x, y, alt, neu, u, i, R, ges) => { const h = BL / 2; let s = bei(x, y - h, kiste(-h, -h, BL, BL, WEISS)); const inh = (t, st) => (st ? ohne(-h + 3, -h + 3, BL - 6, BL - 6, R) : "") + `<text x="0" y="${ges ? -4 : 42}" font-family="'Space Mono',monospace" font-weight="700" font-size="${ges ? 74 : 124}" text-anchor="middle" fill="${st ? WEISS : INK}" stroke="${INK}" stroke-width="${st ? 4 : 3}">${t}</text>`;
    /* u: Grenze zwischen Staub (rechts) und sauber (links) */
    const id = `p101u${i}`, g = -h + BL * u; if (u <= 0) return s + bei(x, y - h, inh(alt, true) + bei(0, -h, haufen(i))); if (u >= 1) return s + bei(x, y - h, inh(neu, false));
    return s + bei(x, y - h, `<clipPath id="${id}a"><rect x="${-h - 20}" y="-160" width="${r1(BL * u + 20)}" height="320"/></clipPath><clipPath id="${id}b"><rect x="${r1(g)}" y="-160" width="300" height="320"/></clipPath><g clip-path="url(#${id}a)">${inh(neu, false)}</g><g clip-path="url(#${id}b)">${inh(alt, true) + bei(0, -h, haufen(i))}</g>` + strich(`M${r1(g)},${-h}q8,14 0,28t0,28t0,28t0,28t0,28t0,26`, 4)); };
  const wolke = (x, y, r, R, i) => rundform(Array.from({ length: 9 }, (_, j) => { const a = j * PI2 / 9 + i, q = r * (j % 2 ? 1.08 : 0.86); return [x + q * Math.cos(a), y + 0.86 * q * Math.sin(a)]; }), R, 4.5);
  return film("p101d", 268, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [700, 690, 1.75]], [48, [760, 690, 1.65]], [98, [960, 690, 1.5]], [138, [1040, 700, 1.6]], [HATSCHI, [1040, 690, 1.6]], [HATSCHI + 14, [1010, 590, 1.02]], [200, [1010, 590, 1.02]], [250, [960, 600, 1.16]]]); sicht(k);
    const nie = f - HATSCHI, weit = nie >= 7;
    let s = steg(420, 1760, B - 40, B + 46, 40, 24) + kiste(640, 200, 1030, B - 190, WEISS, 6) + kiste(660, 226, 990, 264, R, 4) + kiste(660, 526, 990, 264, R, 4) + kiste(640, Y0, 1030, 36) + kiste(640, Y1, 1030, 36) + kiste(640, 186, 1030, 26, INK, 4) + kiste(660, Y1 + 36, 990, B - Y1 - 40, INK, 4);
    /* obere Reihe wird erst durch das Niesen sauber */
    ALT2.forEach((a, i) => { s += klotz(bx(i), Y0, a, NEU2[i], weit ? 1 : 0, i + 10, R); });
    const u = WISCH.map(t => sanft(lin(f, t, 24))); ALT.forEach((a, i) => { if (i === 2) return; s += klotz(bx(i), Y1, a, NEU[i], weit ? 1 : i < 2 ? u[i] : 0, i, R); });
    { const luft = f < HATSCHI ? sanft(lin(f, WISCH[2] + 18, 20)) : 0, st = nie >= 0 && nie < 9 ? Math.sin(Math.PI * nie / 9) : 0; s += `<g transform="translate(${bx(2)} ${Y1}) scale(${r1((1 + 0.1 * luft - 0.02 * st) * 100) / 100} ${r1((1 + 0.12 * luft - 0.2 * st) * 100) / 100}) translate(${-bx(2)} ${-Y1})">` + klotz(bx(2), Y1, ALT[2], NEU[2], weit ? 1 : 0.32 * u[2], 2, R, f >= WISCH[2] + 8) + GESICHT.miene(bx(2), Y1 - 56, 0.86, seh(f), { ab: 24, w: 4.6 }) + "</g>"; }
    /* Figur mit Staubwedel */
    let P = spiel(f, { wer: "kurz", x: bx(0) - 252, y: B + 6, g: G, blick: 82, saat: 6 }, [[WISCH[0] + 28, "geh", bx(1) - 236, { dauer: 16 }], [WISCH[1] + 26, "geh", bx(2) - 236, { dauer: 14 }], [HATSCHI + 1, "geh", bx(0) - 262, { dauer: 16, blick: 82 }]]);
    P = { ...P, ...miene(f, [[0, "ruhig", { mund: "laecheln" }], [WISCH[0] + 20, "staunt"], [WISCH[1], "ruhig"], [WISCH[1] + 20, "staunt"], [WISCH[2], "ernst"], [WISCH[2] + 12, "staunt"], [HATSCHI, "muehe", { augen: "zu" }], [196, "staunt"], [238, "ratlos"]]), lid: f > 236 ? 0 : MENSCH.lid(f, 6) };
    const j = f < WISCH[0] + 28 ? 0 : f < WISCH[1] + 26 ? 1 : 2, n = f - WISCH[j], an = sanft(lin(n, -12, 9)) * (1 - sanft(lin(n, j < 2 ? 19 : 14, 8))), wi = j < 2 ? u[j] : 0.32 * u[2], ziel = [bx(j) - 84 - 96 + BL * wi * 0.62, Y1 - 78 + 26 * Math.sin(n * 0.75) * (n > 0 && n < 24 ? 1 : 0)], steht = f < WISCH[0] + 28 || f >= WISCH[1] - 14 && f < WISCH[1] + 26 || f >= WISCH[2] - 12 && f < HATSCHI + 1;
    if (steht) P.arme = [{}, greif(reichbar(P, ziel, 33), an, { hand: "faust", haelt: true })]; else if (f > HATSCHI + 30) { const a = sanft(lin(f, HATSCHI + 32, 12)); P.arme = [{}, greif(reichbar(P, [P.x + 90, B - 40 * G]), a, { hand: "faust", haelt: true })]; }
    { const h = stelle(P).haende[1], w = steht ? mische(40, -6 + 16 * Math.sin(n * 0.75), an) : f > HATSCHI + 30 ? mische(30, -48, sanft(lin(f, HATSCHI + 32, 12))) : 30; P.ding = gedreht(h[0], h[1], w, kiste(-34, -8, 66, 16, GRUEN, 4.5) + rundform([[26, 0], [36, -26], [62, -40], [92, -34], [112, -14], [114, 10], [96, 32], [64, 38], [36, 24]], INK, 4) + strich("M48,-18L70,-24M50,0H84M48,16L74,22M88,-16L100,-10M90,14L100,8", 3.5, WEISS)); }
    const st = stelle(P); s += st.svg;
    if (f > HATSCHI + 26) { const y = P.y - 97 * G, q = P.x + 4; s += bei(q, y + 16, NATUR.wolke(-4, 10, 146, { form: 1, strich: 4.5 * Q })) + strich(`M${q - 60},${y + 70}l12,4M${q - 30},${y + 200}l14,-5M${q + 10},${y + 250}l14,4`, 3.5); }
    /* Staub: Krümel beim Wischen, dann die Wolke */
    WISCH.forEach((t, i) => { for (let m = 0; m < 9; m++) { const a = f - t - 3 - m * 2.4; if (a < 0 || a > 17) continue; const x = bx(i) - 80 + BL * lin(t + 3 + m * 2.4, t, 24) * (i < 2 ? 1 : 0.32) + 5 * a, y = Y1 - 40 - 90 * zufall(m + i * 9) - 7 * a + 0.62 * a * a; s += ring(x, y, (15 - 0.6 * a) * (0.7 + 0.5 * zufall(m)), m % 2 ? R : WEISS, 3.5); } });
    if (nie >= 0 && nie < 52) for (let i = 0; i < 40; i++) { const a = zufall(i) * PI2, w = 120 + 800 * zufall(i + 40), v = haus(lin(nie, 0, 15)), r = (70 + 110 * zufall(i + 80)) * Math.min(1, nie / 4) * (1 - sanft(lin(nie, 18 + 16 * zufall(i + 9), 18))); if (r > 3) s += NATUR.wolke(bx(2) - 110 + w * Math.cos(a) * v * 0.98, Y1 - 100 + 0.5 * w * Math.sin(a) * v - 1.2 * nie, r * 2.6, { form: i % 3, strich: 4.5 * Q, fuell: i % 3 ? WEISS : R }); }
    s += schlag(nie, bx(2), Y1 - 80, 130, 14, 0, PI2, 90, 8);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1018 Stadtplan aus der Schublade ------------------------------------ */
const p101plan = (() => {
  const { auge, blicke, bahn: rb, mensch, lin: ln, feld, fest, geht, welt3, stift, pfad } = RAUM, RUECK = [22, 50, 74], SPRUNG = 98, PL = 44, ZV = 40, LADE = [-24, 24, 8, 34], AUF = 104, HAUS = 158;
  const schrank = R => w => { w.quader([-82, 82], [0, 118], [ZV + 0.6, ZV + 52], { w: 5, seite: { l: R, r: R } }); w.quader([-86, 86], [118, 124], [ZV - 4, ZV + 54], { w: 5, fuell: INK }); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { if (i === 1 && j === 0) continue; const x = -52 + i * 52, y = 8 + j * 37; w.flaeche([[x - 23, y, ZV], [x + 23, y, ZV], [x + 23, y + 31, ZV], [x - 23, y + 31, ZV]], { w: 4, innen: [x, y + 15, ZV + 5], deko: [feld(-7, 0, 14, 0, INK, 0)].slice(1).concat([{ p: [[x - 8, y + 17, ZV], [x + 8, y + 17, ZV], [x + 8, y + 21, ZV], [x - 8, y + 21, ZV]], zu: true, fuell: INK, w: 3 }]) }); } };
  /* Plan: fünf Spalten, vier Reihen Felder zum Aufklappen, Straßen an den Kanten, ein Fluss quer */
  const HAEUSER = []; for (let r = 0; r < 4; r++) for (let c = -2; c <= 2; c++) for (let h = 0; h < 2; h++) { const q = zufall(r * 31 + c * 7 + h * 3 + 40), eng = r === 1; if (q < 0.1 || eng && h) continue; HAEUSER.push({ c, r, x: c * PL + (eng ? 9 * (q - 0.5) : h ? 10 : -10), z: -10 - (r + 0.5) * PL + (eng ? -11 : h ? 6 - 12 * q : -6 + 8 * q), b: 7 + 1.4 * zufall(h + r * 5 + c), t: 7.5 + 4 * zufall(h * 3 + c * 5 + r) * (eng ? 0.3 : 1), hoch: 10 + 22 * q * (1 + 0.6 * zufall(r + c * 3)), i: HAEUSER.length, s: q > 0.86 }); }
  return RAUM.film("p101o", 270, function (f, R, D, S) {
    const raus = f < SPRUNG ? 0 : 1 - Math.exp(-(f - SPRUNG) / 3.2) + 0.09 * feder(f - SPRUNG, 1, 0.9, 6), K = auge({ ...blicke(rb(f, [[0, [-26, 62, -150]], [70, [-18, 58, -128]], [96, [-18, 58, -128]], [128, [20, 140, -320]], [180, [56, 236, -340]], [252, [92, 200, -306]]]), rb(f, [[0, [-14, 40, 40]], [70, [-20, 42, 40]], [96, [-20, 42, 40]], [128, [-22, 30, -30]], [180, [-20, 14, -62]], [252, [-16, 8, -76]]])) }, { F: 1200, mass: 5 }), mehr = [];
    const druck = RUECK.reduce((a, t, i) => a + 0.33 * sanft(lin(f, t, 7)), 0) * (f < SPRUNG ? 1 : 0), ruck = RUECK.reduce((a, t) => a + feder(f - t, 1, 1.6, 5), 0) + (f > 84 && f < SPRUNG ? 0.5 * Math.sin(f * 2.3) : 0);
    const [x0, x1, y0, y1] = LADE;
    if (f < SPRUNG) mehr.push([[0, 20, ZV - 8], k => { /* Front beult sich: Rand fest, Mitte wölbt sich vor */
      const b = 15 * druck + 1.6 * Math.max(0, ruck), pt = (u, v) => k.p([mische(x0, x1, u) + Math.sin(Math.PI * u) * Math.sin(Math.PI * v) * 0.0 + (u - 0.5) * b * 0.55 * Math.sin(Math.PI * v), mische(y0, y1, v) + (v - 0.5) * b * 0.55 * Math.sin(Math.PI * u) + ruck * 0.5, ZV - 0.5 - b * Math.sin(Math.PI * u) * Math.sin(Math.PI * v)]), r = [], n = 12; for (let i = 0; i <= n; i++) r.push(pt(i / n, 0)); for (let i = 1; i <= n; i++) r.push(pt(1, i / n)); for (let i = n - 1; i >= 0; i--) r.push(pt(i / n, 1)); for (let i = n - 1; i > 0; i--) r.push(pt(0, i / n));
      const g = r[0][2], zug = (a, w) => `<path d="${pfad(a)}" fill="none"${stift(k.w(g, w))}/>`, kn = [[0.36, 0.42], [0.64, 0.42], [0.64, 0.58], [0.36, 0.58]].map(([u, v]) => pt(u, v)); let s = `<path d="${pfad([k.p([x0 - 1, y0 - 1, ZV]), k.p([x1 + 1, y0 - 1, ZV]), k.p([x1 + 1, y1 + 1, ZV]), k.p([x0 - 1, y1 + 1, ZV])])}Z" fill="${INK}"${stift(k.w(g, 4))}/>` + `<path d="${pfad(r)}Z" fill="${WEISS}"${stift(k.w(g, 5))}/>`;
      if (druck > 0.2) s += [0.16, 0.84].map(u => zug([0.24, 0.4, 0.5, 0.6, 0.76].map(v => pt(u + (u < 0.5 ? 0.05 : -0.05) * Math.sin(Math.PI * v), v)), 3)).join("") + (druck > 0.6 ? zug([0.3, 0.4, 0.5, 0.6, 0.7].map(u => pt(u, 0.86)), 3) : "");
      return s + `<path d="${pfad(kn)}Z" fill="${INK}"${stift(k.w(g, 4))}/>`; }]);
    else mehr.push([[0, 14, ZV - 20], k => welt3(w => { const z = ZV - 46 * raus; w.flaeche([[x0, y0, ZV], [x1, y0, ZV], [x1, y1, ZV], [x0, y1, ZV]], { fuell: INK, w: 4 }); w.quader([x0 + 1, x1 - 1], [y0, y1 - 3], [z, ZV], { ohne: "uoh", w: 4.5, seite: { l: R, r: R } }); w.flaeche([[x0 + 1, y0 + 9, z], [x1 - 1, y0 + 9, z], [x1 - 1, y0 + 9, ZV], [x0 + 1, y0 + 9, ZV]], { fuell: INK, w: 3 }); w.quader([x0, x1], [y0, y1], [z - 3, z], { w: 5, deko: { v: [feld(16, 11, 16, 4.5, INK, 3)] } }); }).malen(k)]);
    /* Felder klappen nacheinander auf: erst die Mitte nach vorn, dann nach beiden Seiten */
    const wann = (c, r) => AUF + r * 8 + Math.abs(c) * 11, phi = (c, r) => Math.PI * (1 - sanft(lin(f, wann(c, r), 11))), liegt = (c, r) => f >= wann(c, r) + 11, tafeln = [];
    for (let r = 0; r < 4; r++) for (let c = -2; c <= 2; c++) { if (f < wann(c, r)) continue; const p = phi(c, r), co = Math.cos(p), si = Math.sin(p), za = -10 - r * PL; let T;
      if (!c) T = (u, v) => [(u - 0.5) * PL, 1.5 + PL * v * si, za - PL * v * co]; else { const d = Math.sign(c), xi = d * (Math.abs(c) - 0.5) * PL; T = (u, v) => { const q = d > 0 ? u : 1 - u; return [xi + d * PL * q * co, 1.5 + PL * q * si, za - PL * v]; }; }
      const L = (a, w = 3) => ({ p: a.map(([u, v]) => T(u, v)), w }), F_ = (a, fu, w = 3) => ({ p: a.map(([u, v]) => T(u, v)), zu: true, fuell: fu, w }), deko = [L([[0.06, 0.06], [0.94, 0.06], [0.94, 0.94], [0.06, 0.94], [0.06, 0.06]], 2.5)];
      if (r === 1) { const y = u => 0.27 + 0.09 * Math.sin((c + u) * 2.1), o = [0, 0.25, 0.5, 0.75, 1]; deko.push(F_([...o.map(u => [u, y(u) - 0.13]), ...[...o].reverse().map(u => [u, y(u) + 0.13])], D, 4)); if (c === 0 || c === -2) deko.push(F_([[0.42, 0.04], [0.58, 0.04], [0.58, 0.5], [0.42, 0.5]], WEISS, 3)); }
      for (const h of HAEUSER) if (h.c === c && h.r === r) { const u = h.x / PL - c + 0.5, v = (za - h.z) / PL, b = h.b / PL, t = h.t / PL; deko.push(F_([[u - b, v - t], [u + b, v - t], [u + b, v + t], [u - b, v + t]], WEISS, 2.5)); }
      tafeln.push([liegt(c, r), Math.sin(p), w => w.flaeche([T(0, 0), T(1, 0), T(1, 1), T(0, 1)], { w: 4.5, deko, rueck: R, rang: 1 }), [c * PL, si * 20 + 1, za - PL / 2]]); }
    if (tafeln.length) mehr.push([[0, 0.5, -100], k => welt3(w => tafeln.filter(t => t[0]).forEach(t => t[2](w))).malen(k) + tafeln.filter(t => !t[0]).map(t => welt3(t[2]).malen(k)).join("")]);
    /* Häuser richten sich vom Schrank her auf */
    if (f >= HAUS) mehr.push([[0, 15, -100], k => welt3(w => HAEUSER.forEach(h => { const t = HAUS + h.r * 8 + Math.abs(h.c) * 5 + 3 * zufall(h.i), u = sanft(lin(f, t, 9)) + 0.16 * feder(f - t - 8, 1, 0.9, 5); if (u <= 0.02) return; const gr = h.i === 14; const n = Math.max(2, Math.round(h.hoch / 7)), fen = []; for (let j = 0; j < n; j++) for (let i = 0; i < 2; i++) fen.push(feld(2 * h.b * (0.2 + 0.38 * i), h.hoch * u * (j + 0.35) / n, 2 * h.b * 0.22, h.hoch * u * 0.36 / n, h.s ? WEISS : INK, 0)); w.quader([h.x - h.b, h.x + h.b], [1.5, 1.5 + h.hoch * u], [h.z - h.t, h.z + h.t], { w: 4, fuell: h.s ? INK : WEISS, seite: { o: gr ? GRUEN : h.s ? INK : WEISS, l: h.s ? INK : R, r: h.s ? INK : R }, deko: u > 0.5 ? { v: fen } : {} }); })).malen(k)]);
    /* Figur weicht zurück, staunt, beugt sich über die Stadt */
    const g1 = [SPRUNG + 1, 20], u = lin(f, ...g1), P = { wer: "tolle", arme: [{}, {}], lid: f > 250 ? 0 : MENSCH.lid(f, 8), ...miene(f, [[0, "ruhig"], [RUECK[0], "staunt"], [RUECK[2] + 6, "ernst"], [SPRUNG, "staunt"], [HAUS + 4, "staunt"], [212, "froh", { augen: "gross" }]]) }; let ort = [-74, 0, 6];
    if (u > 0 && u < 1) { const o = geht(f, { von: [-74, 0, 6], bis: [-150, 0, -56], ab: g1[0], lauf: true, schritt: 26, takt: 5 }); ort = o.ort; Object.assign(P, { beine: o.beine, huefte: o.huefte, lehne: o.lehne, arme: o.arme, vor3: undefined, blick: mische(80, 292, sanft(lin(f, SPRUNG, 7))) }); }
    else if (u >= 1) { ort = [-150, 0, -56]; P.blick = mische(292, 78, sanft(lin(f, g1[0] + 22, 12))); P.lehne = 7 * sanft(lin(f, 196, 16)); }
    else { P.blick = 74; const z = sanft(lin(f, 80, 8)); P.arme = [greif([-52, 46, 18], z, { hand: "offen" }), greif([-56, 40, 6], z, { hand: "offen" })]; }
    mehr.push([[ort[0], 14, ort[2]], k => mensch(k, ort, P)]);
    let s = fest(S, "w", schrank(R)).malen(K, mehr);
    for (const t of RUECK) { const q = K.p([0, 21, ZV - 10]); s += schlag(f - t, q[0], q[1], 32 * q[2], 10, 0, PI2, 9 * q[2], 6); }
    { const q = K.p([0, 26, 0]); s += schlag(f - SPRUNG, q[0], q[1], 30 * q[2], 14, 0, PI2, 26 * q[2], 8); }
    return s;
  });
})();
/* ---- 1019 Hand aus der Kommode ------------------------------------------- */
const p101kommode = (() => {
  const B = 900, G = 4.1, AB = 520, X0 = 420, BR = 300, HO = 392, N = 5, KLOPF = [12, 60, 108], GEHT = 156, ZIEHT = 172, ARM = 182, TIPP = [204, 212], NIMMT = 238, kx = i => X0 + i * AB;
  const lade = (y, b = BR - 40, h = 74) => kiste(-b / 2, y, b, h, WEISS, 4.5) + kiste(-26, y + h / 2 - 7, 52, 14, INK, 3);
  const kommode = (offen = 0) => kiste(-BR / 2 + 16, -22, 26, 22, INK, 4) + kiste(BR / 2 - 42, -22, 26, 22, INK, 4) + kiste(-BR / 2, -HO + 20, BR, HO - 42) + kiste(-BR / 2 - 12, -HO, BR + 24, 26, INK, 4) + [0, 1, 2, 3].map(j => { const y = -HO + 44 + j * 80; return j === 1 && offen > 0 ? kiste(-BR / 2 + 20, y, BR - 40, 74, INK, 4.5) : lade(y); }).join("");
  const vorn = (offen, j = 1) => { const y = -HO + 44 + j * 80, m = 1 + 0.13 * offen, d = 40 * offen; return [eck([[-(BR - 40) / 2 + 4, y + 8 + d * 0.5], [(BR - 40) / 2 - 4, y + 8 + d * 0.5], [(BR - 40) / 2 * m, y + 26 + d], [-(BR - 40) / 2 * m, y + 26 + d]], INK, 4), `<g transform="translate(0 ${r1(y + 26 * offen + d)}) scale(${r1(m * 100) / 100})">${lade(0)}</g>`]; };
  return film("p101m", 272, function (f, R, S) {
    if (!S.h) S.h = handZeichnen({ x: 0, y: 0, g: 0.3, haltung: "greift", ansicht: "flaeche", dreh: -90, arm: 40, an: "daumen", vor: ["daumen"], strich: 5 });
    const L = 3, [cx, cy, k] = lauf(f, [[0, [560, 640, 1.35]], [22, [600, 640, 1.35]], [66, [1080, 640, 1.35]], [112, [1560, 640, 1.35]], [150, [1420, 630, 1.38]], [196, [1270, 620, 1.42]], [NIMMT, [1270, 620, 1.42]], [262, [1340, 610, 1.16]]]); sicht(k);
    const T = 2, offen = sanft(lin(f, ZIEHT, 10)) + 0.12 * feder(f - ZIEHT - 9, 1, 1, 4);
    let s = steg(40, 2900, B - 44, B + 66, 40, 22);
    /* Flur gleicher Kommoden, dahinter Bilderrahmen als Takt */
    for (let i = 0; i < N; i++) { const wack = i <= T ? [0, 7, 14].reduce((a, q) => a + feder(f - KLOPF[i] - q, 1.1, 2, 2.5), 0) : 0; s += bei(kx(i) + wack * 3, B - 6, kommode(i === T ? offen : 0)); }
    /* Figur: klopft, lauscht, geht weiter; an der dritten gibt sie auf */
    const st = i => kx(i) - BR / 2 - 124;
    let P = spiel(f, { wer: "schiebermuetze", x: st(0), y: B + 34, g: G, blick: 84, saat: 3 }, [[KLOPF[0] + 24, "geh", st(1), { dauer: 24 }], [KLOPF[1] + 24, "geh", st(2), { dauer: 24 }], [GEHT - 12, 10, { blick: 276 }], [GEHT, "geh", st(2) - 150, { dauer: 20 }], [TIPP[1] + 6, 12, { blick: 84 }]]);
    P = { ...P, ...miene(f, [[0, "ruhig"], [KLOPF[0] + 16, "ratlos"], [KLOPF[0] + 26, "ruhig"], [KLOPF[1] + 16, "ratlos"], [KLOPF[1] + 26, "ruhig"], [KLOPF[2] + 18, "ernst"], [TIPP[0], "staunt", { augen: "gross" }], [TIPP[1] + 14, "staunt"], [NIMMT + 8, "froh"]]), lid: f > 246 ? 0 : MENSCH.lid(f, 3) };
    for (const [i, t] of KLOPF.entries()) if (f > t - 10 && f < t + 26) { const an = sanft(lin(f, t - 10, 8)) * (1 - sanft(lin(f, t + 16, 8))), h = [0, 7, 14].reduce((a, q) => Math.max(a, 1 - Math.abs(f - t - q) / 3), 0); P.arme = [{}, greif([kx(i) - BR / 2 - 6 - 22 * (1 - Math.max(0, h)), B - 176], an, { hand: "faust" })]; P.lehne = 5 * an; [0, 7, 14].forEach(q => { s += schlag(f - t - q, kx(i) - BR / 2, B - 176, 24, 5, -1.2, 1.2, 24, 5); }); }
    /* Arm aus der Lade: wächst, tippt auf die Schulter, reicht die Karte */
    let karte = "", arm = "";
    if (f >= ZIEHT) {
      const a0 = [kx(T) + 10, B - 6 - HO + 44 + 80 + 30], schulter = [st(2) - 150 + 104, B + 34 - 60 * G], raus = sanft(lin(f, ARM, 16)), tipp = TIPP.reduce((a, t) => a + Math.sin(Math.PI * lin(f, t - 3, 7)), 0), reicht = sanft(lin(f, TIPP[1] + 8, 12)), zurueck = sanft(lin(f, NIMMT + 6, 18));
      let z = [mische(a0[0], schulter[0] + 26, raus), mische(a0[1] + 78, schulter[1] - 14, raus) - 90 * Math.sin(Math.PI * raus) * 0.6]; z = [z[0] - 30 * tipp, z[1] + 10 * tipp]; z = [mische(z[0], st(2) - 150 + 196, reicht), mische(z[1], B - 61 * G, reicht)]; const da = raus * (1 - zurueck); if (zurueck) z = [mische(a0[0], z[0], da), mische(a0[1] + 78, z[1], da) - 54 * Math.sin(Math.PI * da)]; /* zurück auf demselben Weg */
      /* Handgelenk liegt rechts unter der Daumenkuppe; der Arm steigt aus der Lade, biegt weich um und wird zur Hand hin schmaler */
      const w0 = [z[0] + 92, z[1] + 31], h1 = r1(a0[1] - 210 * da), q0 = [a0[0], a0[1] + 110], q1 = [a0[0] + 26 * da, h1], q2 = [w0[0] + 150, w0[1]], bez = t => [0, 1].map(i => (1 - t) ** 3 * q0[i] + 3 * t * (1 - t) ** 2 * q1[i] + 3 * t * t * (1 - t) * q2[i] + t ** 3 * w0[i]);
      const mitte = Array.from({ length: 15 }, (_, i) => bez(i / 14)), rand = [1, -1].map(v => mitte.map((q, i) => { const a = mitte[Math.max(0, i - 1)], b = mitte[Math.min(14, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = mische(37, 30, i / 14) * v; return [q[0] - (b[1] - a[1]) / l * m, q[1] + (b[0] - a[0]) / l * m]; })), schlauch = kurve(rand[0]) + "L" + kurve(rand[1].reverse()).slice(1);
      if (raus > 0.02 && zurueck < 0.98) arm = `<path d="${schlauch}" fill="${WEISS}"/>` + strich(kurve(rand[0]) + kurve(rand[1]), 5 / Q) + bei(z[0], z[1], S.h.ganz) + `<path d="${schlauch}" fill="${WEISS}"/>`;
      const kart = (x, y, w) => gedreht(x, y, w, kiste(-70, -44, 104, 82, WEISS, 5) + strich("M-54,-22H-6M-54,0H12M-54,20H-14", 5) + form("M10,-44H34V-20Z", GRUEN, 4));
      const nimmt = sanft(lin(f, NIMMT - 8, 9)); if (f < NIMMT + 2) karte = raus > 0.02 ? kart(z[0] - 34, z[1], -6) + bei(z[0], z[1], S.h.vorn) : "";
      if (f >= NIMMT - 8) { const q = [st(2) - 150 + 100, mische(B - 61 * G, B - 44 * G, sanft(lin(f, NIMMT + 6, 12)))]; P.arme = [greif([q[0] - 26, q[1] + 22], nimmt, { hand: "offen", haelt: true, handwinkel: 90 }), greif([q[0] - 4, q[1] + 20], nimmt, { hand: "offen", haelt: true, handwinkel: 90 })]; if (f >= NIMMT + 2) P.ding = kart(mische(st(2) - 150 + 166, q[0] + 40, sanft(lin(f, NIMMT + 2, 10))), q[1] - 6, -6 - 6 * sanft(lin(f, NIMMT + 2, 10))); }
      TIPP.forEach(t => { s += schlag(f - t - 1, schulter[0] - 20, schulter[1] - 20, 30, 5, -2.4, -0.2, 20, 5); });
    }
    const [slot, lad] = offen > 0.02 ? vorn(offen).map(q => bei(kx(T), B - 6, q)) : ["", ""];
    /* Arm kommt hinter der Ladenfront hervor */
    s += slot; if (arm) s += `<clipPath id="p101mk"><path d="M-200,-400H3200V${B - 170}H${kx(T) - 146}V1300H-200Z"/></clipPath><g clip-path="url(#p101mk)">${arm}</g>` + lad + (f >= NIMMT + 2 ? "" : karte); else s += lad;
    s += stelle(P).svg;
    return kamera(cx, cy, k, s);
  });
})();

Object.assign(EFFEKTE, { p101stollen, p101karren, p101kachel, p101glas, p101pfahl, p101boje, p101beet, p101staub, p101plan, p101kommode });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p101stollen", [
  ["bauhelm", "reicht1", 0, 101],
  ["bauhelm", "hand0", 101, 106],
  ["bauhelm", "hand1", 101, 105],
  ["bauhelm", "hand1", 105, 112],
]);
ruhig("p101kachel", [
  ["undercut", "hand1", 50, 57],
  ["undercut", "hand1", 94, 102],
  ["undercut", "hand0", 132, 136],
  ["undercut", "hand0", 137, 142],
  ["undercut", "hand1", 137, 142],
]);
ruhig("p101glas", [
  ["schirmmuetze", "reicht1", 219, 224],
  ["schirmmuetze", "hand0", 221, 225],
]);
ruhig("p101beet", [
  ["strohhut", "reicht1", 0, 18],
  ["strohhut", "reicht0", 44, 57],
  ["strohhut", "reicht0", 84, 89],
  ["strohhut", "reicht0", 94, 99],
  ["strohhut", "reicht1", 139, 141],
  ["strohhut", "hand1", 141, 144],
  ["strohhut", "reicht0", 148, 150],
  ["strohhut", "reicht0", 173, 267],
]);
ruhig("p101plan", [
  ["tolle", "reicht0", 88, 99],
  ["tolle", "hand0", 99, 105],
  ["tolle", "hand1", 99, 105],
  ["tolle", "ganz", 114, 123],
  ["tolle", "hand1", 122, 130],
  ["tolle", "hand0", 123, 132],
]);
ruhig("p101kommode", [
  ["schiebermuetze", "hand0", 48, 52],
  ["schiebermuetze", "hand1", 48, 52],
  ["schiebermuetze", "hand0", 96, 100],
  ["schiebermuetze", "hand1", 96, 100],
  ["schiebermuetze", "reicht0", 148, 150],
  ["schiebermuetze", "reicht1", 148, 150],
  ["schiebermuetze", "reicht0", 223, 226],
  ["schiebermuetze", "reicht1", 223, 225],
]);
ruhig("p101karren", [
  ["bauhelm", "hand1", 65, 73],
  ["bauhelm", "hand1", 95, 103],
]);
