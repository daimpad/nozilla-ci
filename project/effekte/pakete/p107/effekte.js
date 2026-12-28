/* Metaphern, Paket 107: Zaun, Sand, Kekse und Hocker (1070 bis 1079). Aus dem Glossar der Daten- und KI-Sprache.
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
      const e = z[z.length - 1]; P = { ...rest, x: e[0], y: e[1], blick: s.blick, lehne: 0, arme: mehr.arme || HAENGT, beine: s.beine };
    } else {
      const u = MENSCH.weich(anteil(f, ab, n)), Z = { ...P, ...q }, um = !q.beine && (Z.blick !== P.blick || Z.x !== P.x || Z.y !== P.y); if (um) delete Z.beine;
      if (u >= 1) { P = Z; continue; }
      const M = MENSCH.misch(P, Z, u); if (Math.abs((Z.blick - P.blick + 540) % 360 - 180) > 20) M.arme = drehArme(P, Z, M, u);
      if (um) {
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

/* ---- 1070 Schrank über den Zaun ------------------------------------------- */
/* Bretterzaun von vorn, y0 oben, y1 unten; die Latten sind verschieden hoch. Auch für 1071 */
const p107zaun = (x0, x1, y0, y1, R, b = 74) => {
  let s = kiste(x0, y0 + 70, x1 - x0, 30, WEISS, 5) + kiste(x0, y1 - 96, x1 - x0, 30, WEISS, 5);
  for (let x = x0, i = 0; x < x1; x += b, i++) { const h = 16 * zufall(i * 1.7 + 3), o = y0 + h, m = y1 + 6 * zufall(i + 9); s += eck([[x + 3, o + 22], [x + b / 2, o], [x + b - 3, o + 22], [x + b - 3, m], [x + 3, m]], WEISS, 5) + strich(`M${x + 20},${r1(o + 70 + 90 * zufall(i))}q6,${r1(50 + 40 * zufall(i * 2))} 0,${r1(120 + 60 * zufall(i * 3))}` + (i % 2 ? `M${x + 50},${r1(m - 190)}q-7,60 0,120` : `M${x + 52},${r1(o + 60)}v60`), 3) + (i % 4 === 2 ? `<ellipse cx="${x + 38}" cy="${r1(o + 210)}" rx="8" ry="12" fill="${INK}"/>` : "") + `<circle cx="${x + b / 2}" cy="${y0 + 85}" r="4" fill="${INK}"/><circle cx="${x + b / 2}" cy="${y1 - 81}" r="4" fill="${INK}"/>`; }
  return s;
};
const p107schrank = (() => {
  const G = 4, BO = 890, OB = 350, X = 960, A = [16, 28], B = [54, 28], KIPP = 132, AUF = 152, KEY = 182;
  const karton = (g, w) => gedreht(0, 0, w, bei(0, -80, kiste(-110, -80, 220, 160, WEISS, 5.5) + eck([[-110, -80], [-84, -108], [136, -108], [110, -80]], WEISS, 5) + eck([[110, -80], [136, -108], [136, 48], [110, 80]], WEISS, 5) + strich("M-14,-80V-20M14,-80V-20M-14,-20l9,-8l9,8l10,-8M-14,-80L12,-108M14,-80L40,-108", 3.5) + strich("M50,48v-36M50,12l-10,12M50,12l10,12M78,48v-36M78,12l-10,12M78,12l10,12", 4.5)), g);
  /* Wurf über den Zaun: kommt von hinten, wird im Flug größer; k: 0 bis 1 */
  const flug = (f, [ab, n], x0, x1, hoch) => { const t = lin(f, ab, n), y = mische(560, BO, t) - hoch * 4 * t * (1 - t) * 1.2; return { t, x: mische(x0, x1, t), y, g: mische(0.62, 1, t), hinten: t < 0.42 }; };
  const kescher = (h, w, voll) => gedreht(h[0], h[1], w, strich("M0,26V-92", 9) + strich("M0,26V-92", 3, WEISS) + form(`M-34,-112Q-26,-${voll ? 40 : 56} 0,-${voll ? 34 : 50}Q26,-${voll ? 40 : 56} 34,-112Z`, WEISS, 4) + strich("M-20,-112L6,-54M0,-112L20,-66M-8,-54L18,-112M-24,-74L2,-112", 2.5) + `<ellipse cx="0" cy="-112" rx="34" ry="11" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>`);
  const schluessel = (x, y, w) => gedreht(x, y, w, ring(0, -20, 15, GRUEN, 4.5) + ring(0, -20, 5, WEISS, 3.5) + form("M-4,-6H4V34H18V26H4V20H16V12H4", GRUEN, 4));
  /* Schrank, Fußpunkt (0, 0), 470 × 640; tuer 0 zu bis 1 offen */
  const schrank = (R, tuer, innen) => {
    let s = kiste(-250, -650, 500, 30, WEISS, 6) + kiste(-235, -620, 470, 596, tuer > 0 ? INK : WEISS, 6) + kiste(-245, -34, 490, 30, WEISS, 6);
    if (tuer > 0) s += strich("M-226,-560H226", 7, WEISS) + [-170, -120, 130, 184].map((x, i) => gedreht(x, -560, feder(innen - 4, 14, 0.5, 14) * (i % 2 ? 1 : -1), strich("M0,0q10,14 0,22L-34,48H34L0,22", 4, WEISS))).join("");
    return s;
  };
  const tueren = (R, tuer) => { const c = Math.cos(tuer * 2.35), z = v => { const e = v * 235, i = v * 2, x = k => e + (i - e) * c * k; const sch = 26 * Math.sin(Math.min(tuer * 2.35, Math.PI)); return eck([[e, -614], [x(1), -614 - sch], [x(1), -40 + sch], [e, -40]], WEISS, 6) + (tuer < 0.55 ? eck([[mische(e, x(1), 0.16), -580 - sch * 0.16], [mische(e, x(1), 0.84), -580 - sch * 0.84], [mische(e, x(1), 0.84), -350 + sch * 0.3], [mische(e, x(1), 0.16), -350]], WEISS, 3.5) + eck([[mische(e, x(1), 0.16), -310], [mische(e, x(1), 0.84), -310 + sch * 0.2], [mische(e, x(1), 0.84), -76 + sch * 0.84], [mische(e, x(1), 0.16), -76]], WEISS, 3.5) : "") + ring(mische(e, x(1), 0.92), -330, 8, INK, 2); }; return z(-1) + z(1); };
  return film("p107s", 260, function (f, R, S) {
    if (!S.z) S.z = p107zaun(-150, 2070, OB, 800, R) + steg(-60, 1980, 800, 985, 80, 24) + [[190, 846], [360, 940], [1660, 934], [1780, 850], [1290, 962]].map(([x, y]) => strich(`M${x},${y}q-4,-20 -14,-26M${x + 8},${y}v-32M${x + 16},${y}q4,-18 14,-22`, 4)).join("");
    const kam = lauf(f, [[0, [960, 560, 1.06]], [40, [860, 570, 1.12]], [76, [1050, 570, 1.12]], [100, [960, 470, 1.18]], [KIPP, [960, 420, 1.12]], [AUF, [960, 520, 1]], [178, [960, 560, 1.24]], [212, [960, 600, 1.62]], [251, [960, 600, 1.62]]]); sicht(kam[2]);
    const a = flug(f, A, 760, 470, 330), b = flug(f, B, 1180, 1470, 350), stoss = [A[0] + A[1], B[0] + B[1]].reduce((s, t) => s + feder(f - t, 10, 1.6, 4), feder(f - AUF, 30, 1.5, 6));
    const zau = f > 84 && f < KIPP + 4 ? 3 * Math.sin(f * 1.7) * sanft(lin(f, 84, 6)) * (1 - lin(f, KIPP, 4)) : 0;
    let s = "", fl = (o, w, d = "") => bei(o.x, o.y, karton(o.g, w));
    const drehA = 300 * (1 - a.t) * (a.t < 1 ? 1 : 0), drehB = -320 * (1 - b.t) * (b.t < 1 ? 1 : 0);
    /* der Schrank steigt ruckweise hinter dem Zaun hoch, kippt über die Kante und fällt */
    const steigt_ = lin(f, 88, 40), rucke = Math.floor(steigt_ * 4) / 4 + sanft(ganz(steigt_ * 4, 1) * 1.8) / 4, hy = 1010 - 560 * Math.min(rucke, 1), u = lin(f, KIPP, AUF - KIPP), sw = f < KIPP ? 7 * Math.sin(f * 0.35) * sanft(lin(f, 90, 10)) : 0;
    const sg = mische(0.72, 1, u * u), sy = f < KIPP ? hy : mische(450, BO + 40, u * u) - 90 * Math.sin(Math.PI * Math.min(1, u * 1.1)), hint = f < KIPP + 7, fliegt = f >= 86 && f < AUF, neigt = f < KIPP ? sw : mische(sw, 0, u) + 10 * Math.sin(Math.PI * u);
    const rest = f >= AUF ? 9 * Math.abs(feder(f - AUF, 1, 0.75, 5)) : 0, tuer = sanft(lin(f, AUF + 7, 10)) + feder(f - AUF - 17, 0.06, 0.7, 5);
    if (a.t > 0 && a.hinten) s += fl(a, drehA); if (b.t > 0 && b.hinten) s += fl(b, drehB);
    if (fliegt && hint) s += gedreht(X + 10, sy, neigt, schrank(R, 0) + tueren(R, 0), sg);
    s = NATUR.wolke(420 + f * 0.25, 210, 230) + NATUR.wolke(1530 + f * 0.2, 160, 170, { form: 1 }) + s + bei(zau, 0, S.z);
    if (a.t >= 1) s += fl(a, 0); if (b.t >= 1) s += fl(b, 0);
    /* Figur: rennt mit dem Kescher hin und her */
    const inn = f >= AUF, xs = inn ? X : 0;
    let p = spiel(f, { wer: "bommelmuetze", x: X + 40, y: BO, g: G, blick: 330, saat: 4, arme: [{}, {}] }, [[22, "geh", 800, { dauer: 20 }], [62, "geh", 1130, { dauer: 24 }], [94, "geh", X, { dauer: 24 }], [122, 9, { blick: 0 }]]);
    if (inn) p = { wer: "bommelmuetze", x: X, y: BO - 26, g: G, blick: 0, lid: MENSCH.lid(f, 4), beine: fussstand(X, BO - 26, G, 0) };
    const hop = [A, B].reduce((q, [ab, n], i) => { const t = lin(f, ab + n - 8, 14); return t > 0 && t < 1 ? [Math.sin(Math.PI * t), i ? 1 : -1] : q; }, [0, 0]);
    if (hop[0]) { p.lehne = 8 * hop[0]; }
    Object.assign(p, miene(f, [[0, "ruhig", { seh: [-0.3, -0.7] }], [18, "muehe"], [44, "staunt"], [54, "muehe"], [82, "staunt"], [96, "ratlos", { seh: [0, -0.9] }], [122, "staunt", { seh: [0, -0.9] }], [AUF, "staunt"], [KEY - 4, "staunt", { seh: [0.6, -0.8] }], [KEY + 17, "froh", { seh: [0.5, 0] }]]));
    const st = p.blick > 180 ? -1 : 1, fang = [KEY, 18], kz = f > 118 && f < AUF ? sanft(lin(f, 118, 8)) : inn ? 1 - 0.55 * sanft(lin(f, AUF + 14, 12)) : 0, ho = Math.max(hop[0], kz), nah = p.blick > 90 && p.blick < 271 || p.blick >= 271 && p.blick < 330 ? 0 : 1;
    const hp = [p.x + (20 * st + 9 * st * hop[0]) * G * (kz > 0 ? 1 : 1), p.y - (38 + 40 * ho) * G], wi = st * (12 + 34 * hop[0] - 6 * kz) + feder(f - KEY - 18, 10, 0.7, 6), kh = [hp[0], hp[1]];
    p.arme = [{}, {}]; p.arme[1] = { zu: kh, hand: "faust", haelt: true };
    if (st < 0) p.arme = [{ zu: kh, hand: "faust", haelt: true }, {}];
    const figur = stelle({ ...p, ding: kescher(kh, wi, f >= KEY + 18) }).svg;
    if (!inn) { s += figur; if (a.t > 0 && a.t < 1 && !a.hinten) s += fl(a, drehA); if (b.t > 0 && b.t < 1 && !b.hinten) s += fl(b, drehB); if (fliegt && !hint) s += gedreht(X + 10 * (1 - u), sy, neigt, schrank(R, 0) + tueren(R, 0), sg); }
    else { const T = tuer; s += gedreht(X, BO + 40 - rest, 0, schrank(R, Math.max(T, 0.001), f - AUF - 7)); if (T > 0.02) s += figur; s += gedreht(X, BO + 40 - rest, 0, tueren(R, T)); }
    s += staub(f - A[0] - A[1], 470, BO + 6, 1) + staub(f - B[0] - B[1], 1470, BO + 6, 1) + staub(f - AUF, X - 230, BO + 44, 1.5, 7, 22) + staub(f - AUF, X + 230, BO + 44, 1.5, 7, 22);
    /* der Schlüssel zum Schrank kommt hinterher und landet im Kescher */
    if (f >= KEY) { const r = wi * Math.PI / 180, netz = [kh[0] + 80 * Math.sin(r), kh[1] - 80 * Math.cos(r)], t = lin(f, KEY, 18); s += t < 1 ? schluessel(mische(1330, netz[0], t), mische(170, netz[1], t) - 280 * 4 * t * (1 - t) * 0.5, f * 24) : schluessel(netz[0] + 2, netz[1] - 24, 24 + wi); if (t >= 1) s += schlag(f - KEY - 18, netz[0], netz[1] - 20, 60, 8, 0, PI2, 26, 5); }
    return kamera(kam[0], kam[1] + stoss, kam[2], s);
  });
})();
/* ---- 1071 Fenster im Zaun ------------------------------------------------- */
const p107fenster = (() => {
  const G = 4, BO = 890, X0 = 862, X1 = 1066, Y0 = 436, Y1 = 616, AN = 14, BIS = 84, KLAPP = 90, LEGT = 122, TOPF = 146, NIMMT = 182;
  const ECK = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1], [X0, Y0]], LANG = [204, 180, 204, 180], GES = 768;
  const bei_ = u => { let r = u * GES; for (let i = 0; i < 4; i++) { if (r <= LANG[i] || i === 3) return [...punkt(ECK[i], ECK[i + 1], Math.min(1, r / LANG[i])), i]; r -= LANG[i]; } };
  const spur = u => { let r = u * GES, l = [ECK[0]]; for (let i = 0; i < 4; i++) { if (r <= LANG[i]) { l.push(punkt(ECK[i], ECK[i + 1], r / LANG[i])); break; } l.push(ECK[i + 1]); r -= LANG[i]; } return zieh(l); };
  /* Topf mit Untersetzer, Fußpunkt (0, 0) */
  const deckchen = (k = 1) => gedreht(0, 0, 0, `<ellipse cx="0" cy="4" rx="70" ry="15" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(4.5 * Q)}"/><ellipse cx="0" cy="-1" rx="70" ry="15" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(4.5 * Q)}"/>`, k);
  const topf = f => strich("M-56,-62H-78V-44H-56M56,-62H78V-44H56", 9) + form("M-58,-86H58V-12Q56,2 40,4H-40Q-56,2 -58,-12Z", INK, 5) + strich("M-42,-70v44", 4, WEISS) + form("M-64,-86Q0,-118 64,-86Z", WEISS, 5) + ring(0, -110, 9, INK, 3) + [0, 1].map(i => { const t = ganz(f / 42 + i * 0.5, 1); return strich(`M${-22 + 44 * i + 6 * Math.sin(t * 6)},${r1(-122 - 60 * t)}q10,-11 0,-22q-10,-11 0,-22`, 4 * Math.sin(Math.PI * t)); }).join("");
  /* Kelle: hängt am Griff, der Schöpfer unten */
  const kelle = strich("M0,-14V92", 10) + strich("M0,-14V92", 3.5, WEISS) + form("M-30,88H30Q30,122 0,122Q-30,122 -30,88Z", WEISS, 5) + `<ellipse cx="0" cy="88" rx="30" ry="9" fill="${INK}"/>`;
  return film("p107f", 264, function (f, R, S) {
    if (!S.z) { S.z = p107zaun(-150, 2070, 330, 800, R) + steg(-60, 1980, 800, 985, 80, 24) + [[190, 846], [640, 930], [1660, 934], [1500, 850], [1330, 962]].map(([x, y]) => strich(`M${x},${y}q-4,-20 -14,-26M${x + 8},${y}v-32M${x + 16},${y}q4,-18 14,-22`, 4)).join("");
      const h = q => handZeichnen({ x: 0, y: 0, g: 0.21, strich: 4, arm: 900, ...q }).ganz; S.leg = h({ haltung: "flach", ansicht: "ruecken", dreh: 216 }); S.greift = h({ haltung: "griff", ansicht: "ruecken", dreh: 214 }); }
    const kam = lauf(f, [[0, [1010, 560, 1.12]], [22, [1040, 560, 1.3]], [50, [1010, 540, 1.75]], [84, [990, 540, 1.7]], [110, [990, 560, 1.5]], [LEGT + 4, [966, 580, 2.5]], [160, [970, 570, 2.35]], [194, [1080, 610, 1.4]], [222, [1090, 620, 1.42]], [250, [1080, 600, 1.5]], [255, [1080, 600, 1.5]]]); sicht(kam[2]);
    let s = NATUR.wolke(420 + f * 0.25, 210, 230) + NATUR.wolke(1530 + f * 0.2, 160, 170, { form: 1 }) + S.z;
    const u = lin(f, AN, BIS - AN), [sx, sy, seite] = bei_(u), kl = f < KLAPP ? 0 : Math.PI / 2 * Math.min(1, fall(f, KLAPP, 12)), offen = f >= KLAPP;
    /* Öffnung mit der Nachbarin dahinter */
    if (offen) {
      const da = sanft(lin(f, KLAPP + 4, 14)), nx = 922 + 190 * (1 - da), blickt = f > NIMMT ? 32 : f > LEGT - 6 && f < NIMMT - 6 ? 4 : 24;
      const N = { wer: "kopftuch", x: nx, y: 902, g: 4, blick: blickt, lid: MENSCH.lid(f, 9), ...miene(f, [[0, "froh"], [LEGT - 6, "ruhig", { seh: [0, 0.9] }], [LEGT + 16, "ernst", { seh: [0, 0.9] }], [TOPF + 24, "froh"], [NIMMT + 22, "ruhig", { seh: [0.8, 0.3] }], [NIMMT + 40, "froh"]]), arme: [{}, {}] }, reicht = haus(lin(f, NIMMT + 41, 12)), hoch = sanft(lin(f, NIMMT + 32, 10));
      /* zum Schluss beugt sie sich vor und reicht mit dem eigenen Arm die Kelle über die Kante */
      N.y -= 46 * hoch; N.x += 14 * hoch; if (f > NIMMT + 40) { const wi = 9 * Math.sin((f - NIMMT - 53) * 0.42) * (f > NIMMT + 53 ? Math.exp(-(f - NIMMT - 53) / 18) : 0), z = [mische(990, 1096, reicht), mische(640, 536, reicht)]; N.arme[1] = { zu: z, hand: "faust", haelt: true, lage: "vorn" }; N.ding = "@@"; const st = stelle(N), hd = st.haende[1]; N.fertig = st.svg.replace("@@", gedreht(hd[0], hd[1], wi, kelle)); }
      const aussen = f > NIMMT + 40 ? `M${X0},${Y0}H${X1}V${Y0 + 24}H1500V${Y1 + 90}H${X1}V${Y1}H${X0}Z` : `M${X0},${Y0}H${X1}V${Y1}H${X0}Z`;
      s += `<clipPath id="p107fo"><path d="M${X0},${Y0}H${X1}V${Y1}H${X0}Z"/></clipPath><g clip-path="url(#p107fo)">${ohne(X0, Y0, 204, 180, PAPIER) + NATUR.wolke(1020, 490, 70, { strich: 3.5 }) + strich("M850,574q30,-26 60,0q26,-30 60,0q30,-26 60,0q24,-20 60,0", 4) + (N.fertig ? "" : stelle(N).svg)}</g>`;
      s += strich(zieh(ECK) + "Z", 6) + strich(`M${X0 + 7},${Y1}V${Y0 + 7}H${X1}`, 3); if (N.fertig) S.nach = `<clipPath id="p107fk"><path d="${aussen}"/></clipPath><g clip-path="url(#p107fk)">${N.fertig}</g>`;
      // das gesägte Stück klappt nach vorn und wird zur Ablage
      const c = Math.cos(kl), t = Math.sin(kl), oy = Y1 - 180 * c + 52 * t, v = 16 * t, P = [[X0, Y1], [X1, Y1], [X1 + v, oy], [X0 - v, oy]];
      s += eck(P, WEISS, 5.5) + [0.33, 0.66].map(q => strich(`M${r1(mische(X0, X1, q))},${Y1}L${r1(mische(X0 - v, X1 + v, q))},${r1(oy)}`, 3)).join("") + (t > 0.5 ? kiste(X0 - v, oy, X1 - X0 + 2 * v, 12, WEISS, 5) + strich(`M${X0 + 4},${Y1 - 90}L${X0 - v + 6},${oy}M${X1 - 4},${Y1 - 90}L${X1 + v - 6},${oy}`, 3.5) : "");
      s += staub(f - KLAPP - 12, 964, 672, 0.5, 5, 12);
    } else if (f >= AN) {
      s += strich(spur(u), 7) + strich(spur(u), 2, WEISS);
      const zug = 0.5 + 0.5 * Math.sin(f * 1.45), l = 46 + 62 * zug, [rx, ry] = [[1, 0], [0, 1], [-1, 0], [0, -1]][seite], w = [16, 24, 16, 24][seite], px = sx, py = sy, d = [l * 0.72, l * 0.6], zz = []; for (let i = 0; i <= 6; i++) { const q = i / 6; zz.push([px + d[0] * q + rx * w, py + d[1] * q + ry * w]); if (i < 6) zz.push([px + d[0] * (q + 1 / 12) + rx * (w + 9), py + d[1] * (q + 1 / 12) + ry * (w + 9)]); }
      s += eck([[px - rx * 5, py - ry * 5], [px + d[0] - rx * 5, py + d[1] - ry * 5], ...zz.reverse()], WEISS, 4);
      let sp = ""; for (let i = 0; i < 10; i++) { const t = ganz(f / 20 + zufall(i), 1); sp += `M${r1(px + 30 * (zufall(i * 3) - 0.3))},${r1(py + 10 + 300 * t * t)}l${r1(6 * Math.sin(i + f))},7`; } s += strich(sp, 4);
    }
    const spaene = sanft(lin(f, AN + 10, 70)); if (spaene > 0) s += form(`M${964 - 80 * spaene},812Q${940},${812 - 30 * spaene} 964,${812 - 34 * spaene}Q${1000},${812 - 26 * spaene} ${964 + 86 * spaene},812Z`, R, 4);
    /* Untersetzer, Topf und Kelle kommen durch die Öffnung */
    const FL = 652, zone = inh => `<clipPath id="p107fz"><path d="M${X0},${Y0}H${X1}V${Y1}L${X1 + 300},${Y1}V900H${X0 - 60}V${Y1}H${X0}Z"/></clipPath><g clip-path="url(#p107fz)">${inh}</g>`;
    const weg_ = f >= NIMMT + 8, legt = haus(lin(f, LEGT - 10, 12)), dy = 150 * (1 - legt), ruck = f > LEGT + 1 && f < LEGT + 9 ? 5 * Math.sin((f - LEGT - 1) * 0.78) : 0;
    let vor = ""; if (f > LEGT - 11 && !weg_) { const h = sanft(lin(f, LEGT + 9, 8)); vor += bei(964 + ruck + 8 * (1 - legt), FL - dy, deckchen()); if (h < 1) vor += bei(976 + ruck, FL - 46 - dy - 190 * h, S.leg); }
    if (f > TOPF - 12 && !weg_) { const t = haus(lin(f, TOPF - 12, 13)), h = sanft(lin(f, TOPF + 5, 10)), ty = FL - 6 - 150 * (1 - t); vor += bei(964, ty, topf(f)); if (h < 1) vor += bei(964, ty - 124 - 170 * h, S.greift); }
    s += zone(vor); if (f >= TOPF + 1 && f < TOPF + 9) s += strich(`M876,${FL - 14}h-${16 + 3 * (f - TOPF)}M1052,${FL - 14}h${16 + 3 * (f - TOPF)}`, 5);
    /* Figur davor */
    let p = spiel(f, { wer: "bommelmuetze", x: 1330, y: BO, g: G, blick: 30, saat: 4, arme: [{}, {}] }, [[16, 9, { blick: 300 }], [LEGT + 30, "geh", 1172, { dauer: 24 }], [NIMMT + 14, "geh", 1236, { dauer: 14, fest: 270 }], [NIMMT + 30, 10, { blick: 335 }]]);
    Object.assign(p, miene(f, [[0, "ruhig"], [15, "staunt"], [40, "ratlos"], [KLAPP, "staunt"], [KLAPP + 18, "ruhig"], [TOPF + 4, "froh"], [NIMMT - 6, "ruhig"], [NIMMT + 32, "froh"], [NIMMT + 44, "staunt", { seh: [-0.9, 0] }], [NIMMT + 58, "froh"]]));
    const hin = sanft(lin(f, NIMMT - 10, 14)), trag = weg_ ? sanft(lin(f, NIMMT + 8, 16)) : 0, vorn = koerperpunkt(p, 0, 27, 36), T = weg_ ? punkt([964, FL - 6], [vorn[0], vorn[1] + 18], trag) : [964, FL - 6];
    if (hin > 0) p.arme = [greif([T[0] - (trag > 0.5 && p.blick > 300 ? 62 : -58), T[1] - 10], hin, { hand: "faust", haelt: true }), greif([T[0] + 62, T[1] - 14], hin, { hand: "faust", haelt: true })];
    p.lehne = (p.lehne || 0) + 6 * hin * (1 - trag);
    s += stelle({ ...p, ding: weg_ ? bei(T[0], T[1], deckchen(1) + topf(f)) : "" }).svg;
    if (f > NIMMT + 40) s += S.nach;
    return kamera(...kam, s);
  });
})();
/* ---- 1072 Sandbild und Steine --------------------------------------------- */
const p107sand = (() => {
  /* Boot in einem Zug: Mast, Segel, Rumpf */
  const P = [[960, 640], [960, 330], [1190, 580], [960, 580], [960, 640], [1270, 640], [1150, 780], [770, 780], [650, 640], [960, 640]], L = [0]; P.forEach((p, i) => i && L.push(L[i - 1] + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])));
  const GES = L[L.length - 1], wo = s => { s = klemme(s, 0, GES); let i = 1; while (i < P.length - 1 && s > L[i]) i++; return punkt(P[i - 1], P[i], (s - L[i - 1]) / (L[i] - L[i - 1])); };
  const N = 37, MAL = 66, LEG = [106, 46], W1 = 72, W2 = 160, FEHLT = 15;
  const steine = Array.from({ length: N }, (_, i) => { const p = wo((i + 0.5) / N * GES); return { p, g: 26 + 6 * zufall(i * 2.3), w: 360 * zufall(i), a: 0.72 + 0.2 * zufall(i * 5), dk: i % 9 === 4 }; }).filter((q, i, l) => !l.slice(0, i).some(o => Math.hypot(o.p[0] - q.p[0], o.p[1] - q.p[1]) < 34));
  const stein = (q, fuell) => gedreht(q.p[0], q.p[1], q.w, `<ellipse cx="0" cy="0" rx="${r1(q.g)}" ry="${r1(q.g * q.a)}" fill="${fuell}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>` + strich(`M${r1(-q.g * 0.5)},${r1(-q.g * 0.25)}Q${r1(-q.g * 0.2)},${r1(-q.g * 0.5)} ${r1(q.g * 0.15)},${r1(-q.g * 0.42)}`, 3, fuell === INK ? WEISS : INK));
  const saum = (f, Y, tief = 1) => { const p = []; for (let x = -200; x <= 2120; x += 40) p.push([x, Y + tief * (46 * Math.sin(x / 190 + f * 0.05) + 22 * Math.sin(x / 83 - f * 0.08) + 30 * Math.sin(x / 410 + 1))]); return p; };
  return film("p107a", 260, function (f, R, S) {
    if (!S.h) { S.h = handZeichnen({ x: 0, y: 0, g: 0.6, haltung: "zeigt", ansicht: "ruecken", dreh: -14, arm: 1500, strich: 7, an: "zeigefinger" }).ganz; S.l = handZeichnen({ x: 0, y: 0, g: 0.6, haltung: "tippt", ansicht: "ruecken", dreh: -10, arm: 1500, strich: 7, an: "zeigefinger" }).ganz; S.o = handZeichnen({ x: 0, y: 0, g: 0.6, haltung: "offen", ansicht: "ruecken", dreh: -6, arm: 1500, strich: 7, an: "zeigefinger" }).ganz;
      S.sand = Array.from({ length: 230 }, (_, i) => `M${r1(-150 + 2220 * zufall(i * 1.37))},${r1(120 + 1050 * zufall(i * 2.91 + 5))}h${i % 3 ? 2 : 9}`).join(""); }
    const kam = lauf(f, [[0, [960, 480, 1.95]], [26, [1040, 520, 1.75]], [58, [960, 560, 1.12]], [98, [960, 550, 1.06]], [118, [990, 540, 1.4]], [148, [960, 560, 1.12]], [184, [960, 540, 1]], [206, [1100, 620, 1.75]], [226, [1080, 620, 1.75]], [250, [960, 560, 1.16]], [252, [960, 560, 1.16]]]); sicht(kam[2]);
    /* Wasserstand: Ruhe am oberen Rand, zwei Wellen */
    const welle = (ab, tief, hin, her) => { const a = sanft(lin(f, ab, hin)), b = sanft(lin(f, ab + hin + 2, her)); return tief * a * (1 - b); }, Y = 150 + 14 * Math.sin(f * 0.09) + welle(W1, 760, 15, 18) + welle(W2, 1010, 17, 24);
    const strich_ = 0.06 + 0.94 * fahrt(f, 2, MAL - 4, 0.08), weg_ = f >= W1 + 14;
    let s = strich(S.sand, 4);
    // nasser Rand der letzten Welle
    if (f > W1 + 15 && f < W2 + 8) s += `<path d="${zieh(saum(W1 + 16, 905))}" fill="none" stroke="${INK}" stroke-width="${r1(3 * Q)}" stroke-dasharray="26 18"/>`;
    if (!weg_) { const l = []; const bis = strich_ * GES; for (let i = 0; i < P.length && L[i] < bis; i++) l.push(P[i]); l.push(wo(bis)); const d = zieh(l); s += strich(d, 24) + strich(d, 15, WEISS) + `<path d="${d}" fill="none" stroke="${R}" stroke-width="${r1(15 * Q)}" stroke-linejoin="round" stroke-linecap="round"/>`; }
    /* Steine in rascher Folge */
    const n = lin(f, ...LEG) * (steine.length + 0.5); steine.forEach((q, i) => { if (i === FEHLT) { if (f >= W2 + 17) s += stein({ ...q, g: 31, a: 0.8 }, GRUEN); return; } if (i < Math.floor(n)) s += stein(q, q.dk ? INK : WEISS); });
    /* Welle: Wasser, Schaumkante, Bläschen */
    const p = saum(f, Y), q = saum(f - 9, Y - 58), geht = Y > 200;
    s += NATUR.moire("p107mo", f, { tempo: 1.2 }) + `<path d="${kurve(p)}V-700H-200Z" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(6 * Q)}" stroke-linejoin="round"/><path d="${kurve(q)}V-700H-200Z" fill="url(#p107mo)" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>`;
    s += p.filter((_, i) => i % 3 === 1).map((a, i) => ring(a[0] + 20, a[1] - 26 - 10 * zufall(i), 5 + 7 * zufall(i * 3), WEISS, 3.5)).join("");
    if (geht) s += strich([0.3, 0.55, 0.78].map((u, i) => { const l = saum(f + 40 * i, 150 + (Y - 150) * u, 0.7).filter(a => Math.abs(a[0] - 500 - 460 * i) < 210); return kurve(l); }).join(""), 5, WEISS);
    /* Hand */
    if (f < MAL + 14) { const a = wo(strich_ * GES), u = sanft(lin(f, MAL - 1, 13)); s += bei(a[0] + 60 * u, a[1] + 900 * u, S.h); }
    if (f > LEG[0] - 12 && f < LEG[0] + LEG[1] + 22) { const i = klemme(Math.floor(n), 0, steine.length - 1), a = steine[i].p, b = steine[Math.min(i + 1, steine.length - 1)].p, v = ganz(n, 1), z = punkt(a, b, sanft(v)), rein = 1 - haus(lin(f, LEG[0] - 12, 12)), raus = sanft(lin(f, LEG[0] + LEG[1] + 8, 13)), halt = lin(f, LEG[0] + LEG[1], 8), Z = steine[FEHLT].p, z2 = halt > 0 ? punkt(z, [Z[0] + 30, Z[1] + 60], sanft(halt)) : z;
      s += bei(z2[0] + 100 * (rein + raus), z2[1] + 10 - (halt > 0 ? 0 : 26 * Math.sin(Math.PI * v)) + 900 * (rein + raus), halt >= 0.6 ? S.o : S.l); }
    if (f >= W2 + 42) s += schlag(f - W2 - 42, ...steine[FEHLT].p, 54, 9, 0, PI2, 28, 6);
    return kamera(...kam, s);
  });
})();
/* ---- 1073 Gedanke am Nagel ------------------------------------------------ */
const p107gedanke = (() => {
  const G = 4.4, BO = 890, X = 470, NAGEL = [965, 268], HOLT = 78, SCH = [104, 114, 124], HAENGT_ = 134;
  /* Inhalt: Fahrrad mit Segel */
  const rad = f => { const w = f * 0.12, r = x => ring(x, 0, 30, WEISS, 5) + strahlen(x, 0, 5, 27, 6, 3, w); return r(-52) + r(52) + strich("M-52,0L-22,-42H34L52,0M-22,-42L-4,0L34,-42M-52,0H-4M-28,-52H-10M34,-42L30,-60L44,-66", 5.5) + strich("M-4,-20V-142", 5) + form("M2,-140Q58,-104 48,-62L2,-62Z", INK, 4) + form("M-10,-126Q-46,-96 -44,-66L-10,-66Z", WEISS, 4); };
  const andere = [strich("M-26,18V-22L0,-44L26,-22V18Z", 5) + ring(0, -8, 8, INK, 2), strich("M-30,14Q-30,-34 0,-34T30,14ZM-6,-34v-14h12v14", 5), strich("M-34,8H34M-24,8V-20H24V8M-10,-20V-38H10V-20", 5), strich("M-28,10L0,-40L28,10ZM-14,-14H14", 5)];
  const wolke = (x, y, g, inhalt, w = 0, form_ = 0) => gedreht(x, y, w, NATUR.wolke(0, 0, 400, { form: form_, strich: 6 * Q }) + bei(0, -58, inhalt), g);
  return film("p107g", 264, function (f, R, S) {
    if (!S.f) { const h = q => handZeichnen({ x: 0, y: 0, g: 0.6, strich: 7, arm: 1500, ...q }).ganz; S.f = h({ haltung: "greift", ansicht: "seite", dreh: -76, an: "zeigefinger" }); S.hm = h({ haltung: "griff", ansicht: "ruecken", dreh: 118 }); S.n = h({ haltung: "greift", ansicht: "seite", dreh: 236, g: 0.5, an: "zeigefinger" }); }
    const kam = lauf(f, [[0, [560, 460, 1.75]], [22, [590, 440, 1.7]], [54, [820, 480, 1.2]], [80, [1000, 480, 1.1]], [104, [960, 390, 1.6]], [126, [960, 390, 1.6]], [146, [900, 480, 1.3]], [188, [860, 500, 1.35]], [222, [990, 520, 1]], [256, [990, 520, 1]]]); sicht(kam[2]);
    let s = steg(-60, 1980, 800, 980, 70, 24);
    // Fenster, offen: draußen ziehen die früheren Gedanken davon
    const FX = 1340, FY = 170, FB = 400, FH = 430; s += `<clipPath id="p107gf"><rect x="${FX}" y="${FY}" width="${FB}" height="${FH}"/></clipPath>` + kiste(FX, FY, FB, FH, PAPIER, 6) + `<g clip-path="url(#p107gf)">` + strich(`M${FX},${FY + 370}q60,-50 130,-16q70,-60 150,-10q50,-40 130,-6V${FY + 440}H${FX}Z`, 5) + [0, 1, 2, 3].map(i => { const z = [[90, 300, 0.36], [250, 236, 0.3], [150, 130, 0.24], [320, 90, 0.18]][i]; return wolke(FX + z[0] + (f - 200) * 0.22 * (1 + i * 0.2), FY + z[1] - (f - 200) * 0.14, z[2], bei(0, 0, andere[i], " scale(1.7)"), 0, i % 3); }).join("") + `</g>` + strich(`M${FX},${FY}H${FX + FB}V${FY + FH}H${FX}Z`, 9) + kiste(FX - 26, FY + FH, FB + 52, 22, WEISS, 5) + eck([[FX, FY], [FX - 116, FY - 34], [FX - 116, FY + FH + 40], [FX, FY + FH]], WEISS, 6) + eck([[FX - 14, FY + 26], [FX - 102, FY + 2], [FX - 102, FY + 196], [FX - 14, FY + 200]], PAPIER, 4) + eck([[FX - 14, FY + 224], [FX - 102, FY + 224], [FX - 102, FY + FH + 8], [FX - 14, FY + FH - 24]], PAPIER, 4);
    s += kiste(1330, 742, 420, 26, INK, 5) + kiste(1360, 768, 30, 104, WEISS, 5) + kiste(1690, 768, 30, 104, WEISS, 5) + [0, 1, 2].map(i => kiste(1450 + 10 * i, 712 - 30 * i, 190 - 16 * i, 30, i === 1 ? R : WEISS, 5)).join("");
    /* Weg der Wolke: entsteht, treibt zum Fenster, wird geholt, hängt */
    const auf = haus(lin(f, 6, 14)), t = fahrt(f, 22, HOLT - 22, 0.2), frei = [mische(700, 1190, t), mische(352, 330, t) - 60 * Math.sin(Math.PI * t) + 7 * Math.sin(f * 0.16)], holt = haus(lin(f, HOLT + 4, 16)), haelt = [NAGEL[0] + 4, NAGEL[1] + 300], haengt = haus(lin(f, HAENGT_ - 6, 8)), HY = NAGEL[1] + 212;
    let w = punkt(frei, haelt, holt); w = [w[0], mische(w[1], HY, haengt)]; const los = f >= HAENGT_ + 2, sw = los ? feder(f - HAENGT_ - 2, 15, 0.34, 20) + 4 * (1 - sanft(lin(f, 186, 8))) * sanft(lin(f, 150, 14)) : (f > HOLT && f < HAENGT_ ? 5 * Math.sin(f * 0.7) * Math.exp(-(f - HOLT) / 14) : 0);
    const nagel = (tief) => strich(`M${NAGEL[0] + 26 * (1 - tief)},${NAGEL[1] - 20 * (1 - tief)}L${NAGEL[0]},${NAGEL[1]}`, 8) + ring(NAGEL[0] + 30 * (1 - tief) + 3, NAGEL[1] - 23 * (1 - tief) - 2, 13, GRUEN, 4.5);
    const tief = SCH.reduce((a, b) => a + 0.3 * lin(f, b, 1), 0) + 0.1;
    // Haken der Wolke: eine Schnur bildet sich, wenn sie festgehalten wird
    const schnur = sanft(lin(f, HOLT + 8, 12)), bild = strich(`M-96,-126L0,${-126 - 88 * schnur}L96,-126`, 5);
    if (f > 5) { if (los) s += gedreht(NAGEL[0], NAGEL[1], sw, bei(0, HY - NAGEL[1], bild) + wolke(0, HY - NAGEL[1], 1, rad(f))); else s += gedreht(w[0], w[1], sw, (schnur > 0 ? bild : "") + wolke(0, 0, auf, rad(f), 4 * Math.sin(f * 0.11))); }
    /* Figur */
    let p = spiel(f, { wer: "igel", x: X, y: BO, g: G, blick: 25, saat: 6, arme: [{}, {}] }, [[34, 8, { blick: 90 }], [44, "geh", 640, { dauer: 20 }], [96, 10, { blick: 50 }], [HAENGT_ + 22, "geh", 668, { dauer: 10, fest: 50 }], [198, "geh", 560, { dauer: 14, fest: 50 }]]);
    Object.assign(p, miene(f, [[0, "ruhig", { seh: [0.4, -0.8] }], [16, "froh"], [34, "staunt"], [60, "sorge"], [HOLT + 6, "staunt"], [SCH[0], "muehe"], [SCH[2] + 6, "ruhig", { seh: [0.5, -0.8] }], [172, "ernst", { seh: [0.6, -0.8] }], [194, "froh"]]));
    const denkt = sanft(lin(f, -10, 6)) * (1 - sanft(lin(f, 26, 8))), greift_ = sanft(lin(f, 54, 10)) * (1 - sanft(lin(f, 82, 10))), kopf = stelle({ ...p, ding: "@@" }).kopf;
    if (denkt > 0) p.arme = [{}, greif([kopf[0] + 9 * G, kopf[1] + 13 * G], denkt, { hand: "faust" })];
    if (greift_ > 0) { p.arme = [greif([p.x + 22 * G, p.y - 96 * G], greift_, { hand: "offen" }), greif([p.x + 30 * G, p.y - 88 * G], greift_, { hand: "offen" })]; }
    const rueckt = sanft(lin(f, 176, 8)) * (1 - sanft(lin(f, 192, 8))); if (rueckt > 0) p.arme = [{}, greif([NAGEL[0] - 216, HY + 12 - 10 * sanft(lin(f, 186, 5))], rueckt, { hand: "offen" })];
    if (f < 30) { const k = [kopf[0] + 80, kopf[1] - 76], z = 1 - sanft(lin(f, 23, 6)); s += [[0, 0, 10, 0], [40, -34, 16, 4]].map(([a, b, r, ab]) => { const u = haus(lin(f, ab, 7)) * z; return u > 0 ? ring(k[0] + a, k[1] + b, r * u, WEISS, 5) : ""; }).join(""); }
    s += stelle(p).svg;
    /* Hände: eine holt die Wolke, eine hält den Hammer */
    if (f > SCH[0] - 12) s += nagel(Math.min(tief, 1));
    if (f > HOLT - 10 && f < HAENGT_ + 14) { const u = 1 - haus(lin(f, HOLT - 8, 12)), v = sanft(lin(f, HAENGT_ + 2, 12)), q = [w[0] + 172, w[1] - 44]; s += bei(q[0] + 1000 * (u + v), q[1] - 60 * (u + v), S.f); }
    if (f > SCH[0] - 16 && f < SCH[2] + 18) { const u = 1 - haus(lin(f, SCH[0] - 16, 11)), v = sanft(lin(f, SCH[2] + 5, 12)); let a = 38; for (const b of SCH) { const n = f - b; if (n > -7 && n <= 0) a = mische(38, 0, lin(n, -4, 4) ** 2); else if (n > 0 && n < 4) a = mische(4, 38, sanft(n / 4)); }
      s += gedreht(NAGEL[0] - 330 - 700 * (u + v), NAGEL[1] + 26 - 260 * (u + v), -a, strich("M-20,-10H300", 30) + strich("M-20,-10H300", 19, WEISS) + form("M270,-62H330V38H270Q262,-10 270,-62Z", INK, 6) + S.hm); }
    for (const b of SCH) if (f >= b && f < b + 5) s += schlag(f - b, NAGEL[0] + 10, NAGEL[1], 34, 6, -1.2, 1.4, 26, 6);
    return kamera(...kam, s);
  });
})();
/* ---- 1074 Kekse unter dem Kopfkissen -------------------------------------- */
const p107kekse = (() => {
  const G = 4.6, FX = 800, FY = 668, BO = 880, KU = 5350, ALT = 166, BEISST = 188;
  const keks = (x, y, r, w, biss = 0) => { const id = `p107kb`, p = []; for (let i = 0; i < 40; i++) { const a = i * PI2 / 40; let q = r; p.push([q * Math.cos(a), q * Math.sin(a)]); } const l = p.map(([a, b]) => { for (let j = 0; j < biss; j++) { const c = [r * 0.86, -r * 0.5 + j * r * 0.5], d = Math.hypot(a - c[0], b - c[1]); if (d < r * 0.42) return [c[0] - (r * 0.42) * 0.8 + (a - c[0]) * 0.1, b]; } return [a, b]; }); return gedreht(x, y, w, eck(l, WEISS, 5) + [[-0.4, -0.35], [0.1, 0.3], [-0.3, 0.42], [0.05, -0.55], [-0.62, 0.1], [0.12, -0.1]].map(([a, b], i) => ring(a * r, b * r, r * (0.1 + 0.03 * (i % 3)), INK, 2)).join("")); };
  /* Keks vom letzten Jahr: Bart, Spinnweben, ein grüner Fleck */
  const greis = (x, y, r, w, m, f, R) => gedreht(x, y, w, form(`M${-r * 0.82},${r * 0.2}Q${-r * 0.9},${r * 1.2} ${-r * 0.42},${r * 1.75}Q${-r * 0.2},${r * 1.6} ${r * 0.02 + 3 * Math.sin(f * 0.15)},${r * 2.25}Q${r * 0.24},${r * 1.62} ${r * 0.46},${r * 1.75}Q${r * 0.92},${r * 1.2} ${r * 0.82},${r * 0.2}Z`, WEISS, 5) + strich(`M${-r * 0.45},${r * 0.95}q${r * 0.02},${r * 0.4} ${r * 0.14},${r * 0.6}M0,${r * 1.05}v${r * 0.8}M${r * 0.42},${r * 0.95}q0,${r * 0.4} ${-r * 0.14},${r * 0.6}`, 3) + ring(0, 0, r, WEISS, 5.5) + [[-0.68, -0.42], [0.5, -0.66], [0.78, 0.16], [-0.8, 0.16]].map(([a, b], i) => ring(a * r, b * r, r * 0.09, INK, 2)).join("") + ring(-r * 0.16, -r * 0.7, r * 0.15, GRUEN, 3.5) + ring(r * 0.06, -r * 0.8, r * 0.07, GRUEN, 3) + strich(`M${r * 0.6},${-r * 0.8}L${r * 1.3},${-r * 1.1}M${r * 0.95},${-r * 0.3}L${r * 1.3},${-r * 1.1}M${r * 0.3},${-r * 0.95}L${r * 1.3},${-r * 1.1}M${r * 0.62},${-r * 0.98}q${r * 0.14},${r * 0.12} ${r * 0.16},${r * 0.28}q${r * 0.16},${r * 0.06} ${r * 0.3},${r * 0.22}`, 2.5) + GESICHT.miene(0, 0, r / 66, m, { raster: R }) + form(`M${-r * 0.5},${r * 0.42}Q${-r * 0.2},${r * 0.2} 0,${r * 0.34}Q${r * 0.2},${r * 0.2} ${r * 0.5},${r * 0.42}Q${r * 0.2},${r * 0.62} 0,${r * 0.46}Q${-r * 0.2},${r * 0.62} ${-r * 0.5},${r * 0.42}Z`, WEISS, 4));
  const haus_ = R => {
    let s = ohne(-600, 60, KU + 2400, 800, R) + steg(-500, KU + 1700, 856, 1010, 60, 24) + strich(`M-600,60H${KU + 1800}`, 6);
    // Flur: Türen, Bilder, Lampen
    for (let i = 0, x = 1620; x < KU - 300; i++, x += 520) { s += kiste(x, 330, 230, 528, WEISS, 5.5) + kiste(x + 34, 368, 162, 190, WEISS, 4) + kiste(x + 34, 590, 162, 220, WEISS, 4) + ring(x + 206, 610, 9, INK, 2) + kiste(x + 312, 380 + 20 * (i % 2), 120, 150 - 40 * (i % 2), WEISS, 5) + (i % 3 ? strich(`M${x + 330},${480 - 6 * (i % 2)}l34,-46l26,30l18,-20l12,36`, 4) : ring(x + 372, 440, 26, INK, 3)); }
    // Küche: Schrank, Herd, Keksdose
    s += kiste(KU, 560, 760, 300, WEISS, 6) + kiste(KU - 14, 540, 788, 26, INK, 5) + [0, 1, 2, 3].map(i => kiste(KU + 18 + i * 186, 586, 166, 254, WEISS, 4) + ring(KU + 40 + i * 186, 700, 7, INK, 2)).join("") + kiste(KU + 60, 170, 520, 170, WEISS, 5.5) + strich(`M${KU + 320},170V340`, 5) + kiste(KU + 830, 250, 300, 610, INK, 6) + strich(`M${KU + 830},430H${KU + 1130}M${KU + 860},300v90M${KU + 860},470v130`, 6, WEISS);
    s += form(`M${KU + 250},540V400Q${KU + 250},374 ${KU + 276},374H${KU + 404}Q${KU + 430},374 ${KU + 430},400V540Z`, WEISS, 6) + kiste(KU + 262, 344, 156, 32, WEISS, 5) + bei(KU + 340, 460, keks(0, 0, 46, 10)) + kiste(KU + 520, 470, 90, 70, WEISS, 5) + strich(`M${KU + 610},486q34,0 28,24q-4,16 -28,14`, 5);
    // Schlafzimmer
    s += kiste(1010, 190, 300, 330, WEISS, 6) + kiste(994, 520, 332, 18, WEISS, 5);
    return s;
  };
  return film("p107k", 264, function (f, R, S) {
    if (!S.h) { S.h = haus_(R); S.m = GESICHT.mime("schlaeft", [[BEISST + 8, 5, ["grimmig", { bx: 0, by: 0.8 }]], [BEISST + 24, 8, ["skeptisch", { bx: -0.3, by: 0.9 }]], [BEISST + 40, 8, "gaehnt"], [BEISST + 58, 8, ["muede", { bx: -0.2, by: 0.8 }]]], 4); }
    const kam = lauf(f, [[0, [560, 600, 1.35]], [14, [600, 590, 1.25]], [40, [KU + 420, 540, 1.05]], [50, [KU + 430, 520, 1.2]], [74, [560, 590, 1.35]], [104, [700, 540, 1.12]], [150, [700, 540, 1.12]], [ALT, [560, 590, 1.4]], [BEISST + 12, [440, 540, 2.1]], [BEISST + 36, [440, 540, 2.1]], [BEISST + 60, [500, 560, 1.7]], [256, [500, 560, 1.7]]]); sicht(kam[2]);
    let s = S.h;
    /* Fenster: Mondphasen, am Ende Schnee; Abreißkalender daneben */
    const nacht = f < 104 ? 0 : f < 150 ? 1 + Math.floor((f - 104) / 15.4) : 4, nu = f < 104 ? 0.5 : f < 150 ? ganz((f - 104) / 15.4, 1) : Math.min(0.55, lin(f, 150, 14) * 0.55), mx = 1010 + 300 * nu, my = 330 - 90 * Math.sin(Math.PI * nu) + 60 * (nu < 0.1 || nu > 0.9);
    s += `<clipPath id="p107kf"><rect x="1014" y="194" width="292" height="322"/></clipPath><g clip-path="url(#p107kf)">${ohne(1010, 190, 300, 330, R)}${ring(mx, my, 40, WEISS, 5)}${nacht ? form(`M${r1(mx)},${r1(my - 40)}A40,40 0 0 1 ${r1(mx)},${r1(my + 40)}Q${r1(mx + [0, 40, 16, -10, 30][nacht])},${r1(my)} ${r1(mx)},${r1(my - 40)}Z`, INK, 3) : ""}${f > 150 ? Array.from({ length: 22 }, (_, i) => ring(1014 + 292 * ganz(zufall(i) + 0.03 * Math.sin(f * 0.1 + i), 1), 194 + 322 * ganz(zufall(i * 3) + f / 70, 1), 5, WEISS, 2.5)).join("") + form("M1010,520V492Q1060,470 1120,486T1240,480T1310,494V520Z", WEISS, 4) : ""}</g>` + strich("M1160,190V520M1010,350H1310", 6);
    s += kiste(820, 270, 120, 140, WEISS, 5) + kiste(820, 270, 120, 32, INK, 4) + `<text x="880" y="384" font-family="'Space Mono',monospace" font-weight="700" font-size="70" text-anchor="middle" fill="${INK}">${[3, 9, 17, 26, 31][nacht]}</text>`;
    if (f > 102 && f < 176) for (let i = 0; i < 9; i++) { const t = lin(f, 104 + i * 5, 24); if (t > 0 && t < 1) s += gedreht(880 + 110 * Math.sin(t * 5 + i) * t, 340 + 520 * t, 60 * Math.sin(t * 7 + i), kiste(-50, -48, 100, 96, WEISS, 4) + strich("M-24,0H24M-24,16H10", 4)); }
    /* Bett */
    s += kiste(170, 430, 44, 440, INK, 6) + kiste(1000, 600, 36, 270, INK, 6) + kiste(210, 740, 792, 74, WEISS, 6) + form("M232,742Q214,690 246,664Q330,640 430,668Q458,694 440,742Q330,752 232,742Z", WEISS, 5.5);
    /* Person liegt auf dem Rücken: aufrecht gezeichnet, dann gekippt */
    const lokal = q => [FY - q[1], q[0] - FX], welt = q => [FX + q[1], FY - q[0]];
    /* ein Griff: unter das Kissen, zum Mund, abbeißen; u von 0 bis 1 */
    const mund = [396, 578], unter = [286, 728], weit = [430, 520];
    const griffe = [[70, 40]].concat([0, 1, 2].map(i => [104 + i * 15.4, 15.4])); let hand = null, hk = null, biss = 0, kaut = false;
    for (const [ab, n] of griffe) { const u = (f - ab) / n; if (u < 0 || u >= 1) continue; const a = sanft(u / 0.25), b = sanft((u - 0.34) / 0.24), c = sanft((u - 0.86) / 0.14); let q = punkt(punkt([560, 640], unter, a), [mund[0] + 26, mund[1] - 40], b); q = [mische(q[0], 560, c), mische(q[1], 640, c) - 50 * Math.sin(Math.PI * klemme(b))]; hand = q; if (u > 0.3 && u < 0.92) { biss = Math.floor(klemme((u - 0.58) / 0.1, 0, 3)); hk = biss < 3 ? "neu" : null; kaut = u > 0.58; } }
    if (f >= ALT) { const a = sanft(lin(f, ALT, 7)), b = sanft(lin(f, ALT + 9, 11)), c = sanft(lin(f, BEISST + 10, 14)); let q = punkt(punkt([560, 640], unter, a), [mund[0] + 20, mund[1] - 62], b); q = punkt(q, [488, 430], c); q[1] -= 40 * Math.sin(Math.PI * b); hand = q; if (f > ALT + 8) hk = "alt"; }
    const p = { wer: "zerzaust", x: 0, y: 0, g: G, blick: 90, lid: MENSCH.lid(f, 5), arme: [{ winkel: [4, 4] }, {}], beine: fussstand(0, 0, G, 90) };
    Object.assign(p, miene(f, [[0, "ruhig"], [10, "sorge"], [70, "ruhig"], [96, "froh"], [ALT, "ruhig"], [BEISST - 2, "muehe"], [BEISST + 4, "schwindel"], [BEISST + 16, "staunt"], [BEISST + 58, "ratlos"]])); if (kaut) { p.mund = ganz(f, 6) < 3 ? "gepresst" : "ruhig"; }
    if (hand) p.arme[1] = { zu: lokal(hand), hand: "faust", haelt: true };
    if (f > 150 && f < ALT + 4 || f < 70) p.lid = f < 70 ? p.lid : 0.55;
    const st = stelle(p), hw = st.haende && st.haende[1] ? welt(st.haende[1]) : hand;
    let ding = ""; if (hk === "neu") ding = keks(hw[0] - 36, hw[1] + 6, 40, 60, biss); if (hk === "alt") { const c = sanft(lin(f, BEISST + 10, 14)), r = 46 + 14 * c; ding = greis(hw[0] - r * 0.95, hw[1] - r * mische(0.12, 0.4, c), r, 4 + feder(f - BEISST - 24, 5, 0.6, 8), S.m(f), f, R); }
    const decke = form(`M470,752V640Q480,606 540,612Q700,${596 + 3 * Math.sin(f * 0.1)} 860,600Q960,560 1000,620V752Z`, WEISS, 6) + form(`M470,690V640Q480,606 540,612V700Q500,716 470,690Z`, R, 5) + strich("M600,640q90,14 180,-6M700,700q120,10 220,-14", 3.5);
    const tiefe = hw && hw[1] > 662 && hw[0] < 470;
    s += (tiefe ? "" : ding) + gedreht(FX, FY, -90, st.svg) + decke + (tiefe ? form("M232,742Q214,712 246,700Q340,684 436,702Q458,716 440,742Q330,752 232,742Z", WEISS, 5.5) : "");
    if (f >= BEISST && f < BEISST + 12) s += staub(f - BEISST, mund[0] + 4, mund[1] - 6, 0.6, 7, 12);
    if (hk && f >= BEISST - 3 && f < BEISST + 4) s += strich("M372,548l-20,-16M362,574h-24", 5);
    return kamera(...kam, s);
  });
})();
/* ---- 1075 Vorgekochte Teller ---------------------------------------------- */
const p107teller = (() => {
  const G = 4.2, BO = 900, TX = 700, TB = 760, TO = 636, DX = 960, DY = 210, DB = 380, DH = 300, KX = DX + DB / 2, KY = DY + DH / 2;
  /* Teller von der Seite mit Essen darauf: 0 Quadrat, 1 Dreieck */
  const teller = (x, y, art, k = 1, mehr = "") => bei(x, y, strich("M-22,0H22", 6) + form("M-74,-20Q-66,0 -34,0H34Q66,0 74,-20Z", WEISS, 5) + (art ? eck([[-34, -20], [0, -80], [34, -20]], mehr || GRUEN, 5) : ohne(-28, -69, 56, 49, WEISS) + kiste(-23, -64, 46, 44, mehr || INK, 5)), ` scale(${r1(k * 100) / 100})`);
  const gast = (f, wer, ab, x0, nimmt, weg) => { /* kommt von links, nimmt, geht mit Teller zurück */
    let p = spiel(f, { wer, x: x0, y: BO, g: G, blick: 90, saat: x0, arme: [{}, {}] }, [[ab, "geh", TX - 96, { dauer: nimmt - ab - 8 }], [nimmt + 16, 10, { blick: 270 }], [nimmt + 24, "geh", weg, { dauer: 34 }]]);
    return p; };
  return film("p107v", 266, function (f, R, S) {
    const kam = lauf(f, [[0, [830, 560, 1.35]], [16, [830, 570, 1.4]], [70, [830, 560, 1.4]], [92, [KX, KY, 2.6]], [106, [KX, KY + 10, 5]]]), innen = f >= 106 && f < 176, kam2 = lauf(f, [[106, [900, 520, 1.5]], [120, [860, 500, 1.15]], [134, [620, 380, 2.1]], [150, [620, 380, 2.1]], [164, [1000, 520, 1.35]], [176, [1010, 520, 1.4]]]), kam3 = lauf(f, [[176, [KX, KY + 60, 2.3]], [192, [KX - 20, 480, 1.9]], [212, [960, 520, 1.45]], [236, [890, 560, 1.3]], [258, [890, 560, 1.3]]]);
    let s = "";
    /* Stapel: steht auf der Theke, kommt am Ende auf das Brett der Durchreiche */
    const SX = TX + 190, ab_ = sanft(lin(f, 216, 20)), ST = [mische(SX, DX + 66, ab_), mische(TO - 2, DY + DH - 2, ab_) - 40 * Math.sin(Math.PI * ab_)];
    if (innen) {
      /* Küche: Herd, Wandkarte mit dem geänderten Rezept, volle Platte mit Dreiecken */
      sicht(kam2[2]); s += steg(-60, 1980, 846, 1000, 60, 24);
      s += kiste(440, 190, 360, 380, WEISS, 6) + ring(620, 190, 14, INK, 3) + strich("M480,500H760M480,530H690", 5);
      const u = lin(f, 126, 10), v = haus(lin(f, 136, 12)); s += kiste(500, 256, 100, 100, INK, 6) + (u > 0 ? strich(`M${480},${376}L${r1(480 + 140 * u)},${r1(376 - 140 * u)}`, 24, WEISS) + strich(`M${480},${376}L${r1(480 + 140 * u)},${r1(376 - 140 * u)}`, 11) : "") + (v > 0 ? bei(700, 320, eck([[-58, 48], [0, -58], [58, 48]], GRUEN, 6), ` scale(${r1(v * 100) / 100})`) : "") + strich("M618,310H636M628,300l10,10l-10,10", 6);
      s += strich("M480,410H760M480,440H730M480,470H750", 4);
      // Herd und Platte mit frischen Tellern
      s += kiste(1000, 640, 620, 230, INK, 6) + [0, 1, 2, 3].map(i => ring(1070 + i * 80, 690, 15, WEISS, 3)).join("") + kiste(1400, 720, 180, 110, WEISS, 5) + kiste(980, 616, 660, 26, WEISS, 6);
      s += [0, 1, 2].map(i => teller(1230 + i * 150, 614, 1, 0.9)).join("") + [0, 1].map(i => teller(1305 + i * 150, 540, 1, 0.9)).join("");
      s += [0, 1, 2].map(i => { const t = ganz(f / 34 + i / 3, 1); return strich(`M${1230 + i * 150 + 8 * Math.sin(t * 6)},${520 - 40 * i % 2 - 50 * t}q12,-14 0,-28t0,-28`, 4); }).join("");
      let p = spiel(f, { wer: "kochmuetze", x: 880, y: 930, g: 5, blick: 290, saat: 4, arme: [{}, {}] }, [[142, 10, { blick: 60 }]]);
      Object.assign(p, miene(f, [[0, "ruhig", { seh: [-0.4, -0.5] }], [136, "froh", { seh: [-0.4, -0.5] }], [146, "froh"], [166, "staunt", { seh: [0.9, 0] }]]));
      const zeig = sanft(lin(f, 122, 8)) * (1 - sanft(lin(f, 142, 8))), hat = sanft(lin(f, 148, 9));
      const c = zeig > 0 ? [mische(790, 760, lin(f, 136, 8)), 356 + 14 * Math.sin(f * 0.8) * (f < 146)] : null;
      if (c) { p.arme = [{}, greif(c, zeig, { hand: "faust", haelt: true })]; }
      if (hat > 0) { const t = [1030, mische(640, 690, 0)]; p.arme = [greif([t[0] - 10, 640], hat, { hand: "faust", haelt: true }), greif([t[0] + 6, 650], hat, { hand: "faust", haelt: true })]; }
      const st = stelle({ ...p, ding: "@@" }), h = st.haende[1]; let d = ""; if (c && zeig > 0.3) d = gedreht(h[0], h[1], -50, kiste(-8, -58, 16, 62, INK, 4)); if (hat > 0.6) d = teller(h[0] + 40, h[1] + 4, 1, 1);
      s += st.svg.replace("@@", d);
      return kamera(...kam2, s);
    }
    const k = f < 106 ? kam : kam3, spaet = f >= 176; sicht(k[2]);
    s += steg(-60, 1980, 800, 1000, 70, 24);
    // Durchreiche: Öffnung schwarz, Rahmen, Klappe hochgestellt
    s += kiste(DX - 26, DY - 26, DB + 52, DH + 52, WEISS, 6) + kiste(DX, DY, DB, DH, INK, 6);
    s += kiste(TX + TB + 60, 260, 200, 260, WEISS, 5) + strich(`M${TX + TB + 90},310h140M${TX + TB + 90},410h140`, 4) + kiste(TX + TB + 136, 330, 48, 48, INK, 5) + kiste(TX + TB + 136, 436, 48, 48, INK, 5);
    s += kiste(DX - 44, DY + DH, DB + 88, 26, WEISS, 6);
    if (spaet) { let p = { wer: "kochmuetze", x: KX + 10, y: DY + DH + 210 + 90 * (1 - haus(lin(f, 178, 10))), g: 4.4, blick: 340, lid: MENSCH.lid(f, 4), arme: [{}, {}], beine: undefined };
      Object.assign(p, miene(f, [[0, "froh"], [188, "staunt", { seh: [-0.8, 0.3] }], [202, "sorge", { seh: [-0.6, 0.8] }], [226, "ernst", { seh: [-0.8, 0.6] }]]));
      const zr = [KX + 40, DY + DH - 14], stap = sanft(lin(f, 204, 10)), ziel = [ST[0] + 66, ST[1] - 14];
      p.arme = [{ zu: punkt([KX - 70, DY + DH - 14], ziel, stap), hand: f < 208 ? "flach" : "faust", haelt: f >= 208 }, { zu: zr, hand: "faust", haelt: true }];
      s += `<clipPath id="p107vk"><path d="M${DX},${DY - 40}h${DB}V${DY + DH}H${DX + 90}V${TO}H${DX - 330}V${DY}H${DX}Z"/></clipPath><g clip-path="url(#p107vk)">${stelle(p).svg}</g>`; }
    if (spaet) s += teller(KX + 100, DY + DH - 2 - 40 * (1 - haus(lin(f, 180, 10))), 1, 0.9);
    /* Theke mit Stapel */
    const weg1 = f >= 40, weg2 = f >= 84, n = 4 - weg1 - weg2;
    let t = Array.from({ length: n }, (_, i) => teller(ST[0] + 4 * Math.sin(i * 2.1), ST[1] - i * 64, 0)).join("");
    /* Gäste */
    const zug = (wer, ab, x0, nimmt, weg, saat) => { let p = gast(f, wer, ab, x0, nimmt, weg), art = 0; const hin = sanft(lin(f, nimmt - 8, 8)), her = sanft(lin(f, nimmt, 9)); const oben = [SX - 72, TO - 14 - (nimmt > 60 ? 2 : 3) * 64]; if (hin > 0) { const dr = p.blick > 180 || p.blick < 0 ? -1 : 1, q = Math.cos((p.blick - 90) * Math.PI / 180), z = punkt(oben, [p.x + 74 * q, p.y - 52 * G], her); p.arme = [greif([z[0] - 8, z[1]], hin * her, { hand: "faust", haelt: true }), greif(z, hin, { hand: "faust", haelt: true })]; }
      Object.assign(p, miene(f, [[0, "ruhig"], [nimmt - 4, "froh"]])); const st = stelle({ ...p, ding: "@@" }), h = st.haende[1], q = Math.cos((p.blick - 90) * Math.PI / 180); return st.svg.replace("@@", f >= nimmt ? teller(h[0] + mische(72, 46 * q, her), h[1] - 2, 0) : ""); };
    s += t + kiste(TX, TO, TB, 26, INK, 6) + kiste(TX + 24, TO + 26, TB - 48, BO - TO - 60, WEISS, 6) + strich(`M${TX + 24 + 236},${TO + 26}V${BO - 34}M${TX + 24 + 472},${TO + 26}V${BO - 34}`, 4);
    if (f < 106) s += zug("seitenscheitel", -20, 420, 40, 250, 1) + zug("stirnband", 46, 300, 84, 300, 2);
    else { /* der zweite Gast isst noch das alte Quadrat, daneben der erste */
      let p = { wer: "stirnband", x: 560, y: BO, g: G, blick: 60, lid: MENSCH.lid(f, 2), beine: fussstand(560, BO, G, 60) }; Object.assign(p, miene(f, [[0, "froh", { seh: [0, 0.6] }], [192, "ratlos", { seh: [0.7, -0.5] }], [214, "staunt", { seh: [0.7, -0.4] }], [240, "sorge", { seh: [0.2, 0.9] }]]));
      p.arme = [{ zu: [p.x + 24, p.y - 50 * G], hand: "faust", haelt: true }, { zu: [p.x + 40, p.y - 50 * G], hand: "faust", haelt: true }]; const st = stelle({ ...p, ding: "@@" }), h = st.haende[1]; s += st.svg.replace("@@", teller(h[0] + 22, h[1] - 2, 0)); }
    return kamera(...k, s);
  });
})();
/* ---- 1076 Roboter vor dem Tabellenfoto ------------------------------------ */
const p107roboter = (() => {
  const TY = 690, RX = 500, SITZ = 760, RK = [1110, TY], STELLT = 106, SORT = 122, JE = 6, G = 4.4;
  /* 12 Klötze: Form 0 Quadrat, 1 Dreieck, 2 Kreis; Größe 1 bis 4 */
  const START = [[1, 3], [0, 2], [2, 4], [0, 4], [2, 1], [1, 1], [0, 1], [1, 4], [2, 2], [1, 2], [2, 3], [0, 3]];
  const zielPlatz = ([f, g]) => f * 4 + g - 1, folge = (() => { const l = START.map(a => a), t = []; for (let i = 0; i < 12; i++) while (zielPlatz(l[i]) !== i) { const j = zielPlatz(l[i]); t.push([i, j]); [l[i], l[j]] = [l[j], l[i]]; } return t; })();
  const ENDE = SORT + folge.length * JE, platz = i => [RK[0] + 62 + (i % 4) * 104, RK[1] - 14 - Math.floor(i / 4) * 128];
  const klotz = ([x, y], [f, g], w = 0) => { const a = 21 + g * 8; return gedreht(x, y - a, w, f === 0 ? kiste(-a, -a, 2 * a, 2 * a, WEISS, 5) : f === 1 ? eck([[-a * 1.1, a], [0, -a], [a * 1.1, a]], INK, 5) : ring(0, 0, a, WEISS, 5) + ring(0, 0, a * 0.3, INK, 2)); };
  const foto = (x, y, w, s = 1) => gedreht(x, y, w, kiste(-170, -130, 340, 260, INK, 6) + kiste(-150, -110, 300, 220, WEISS, 4) + kiste(-150, -110, 300, 44, PAPIER, 4) + strich("M-150,-22H150M-150,22H150M-150,66H150M-75,-110V110M0,-110V110M75,-110V110", 4) + [[4, 1, 7, 3], [2, 9, 5, 8], [6, 3, 1, 4], [8, 5, 2, 9]].map((z, i) => z.map((q, j) => `<text x="${-112 + j * 75}" y="${10 + i * 44 - 44 + 2}" font-family="'Space Mono',monospace" font-weight="700" font-size="32" text-anchor="middle" fill="${INK}">${q}</text>`).join("")).join("") + strich("M-134,-88h42M-59,-88h42M16,-88h42M91,-88h42", 8) + strich("M70,-110L20,110M100,-110L70,20", 3), s);
  /* Zweigelenk-Arm: Schulter, Ziel, Biegung */
  const arm = (a, b, L, seite, zu, wink) => { let d = Math.hypot(b[0] - a[0], b[1] - a[1]); L = Math.max(150, 0.54 * d); let k = Math.min(d, 2 * L - 2), w = Math.atan2(b[1] - a[1], b[0] - a[0]), q = Math.acos(k / (2 * L)) * seite, e = [a[0] + L * Math.cos(w + q), a[1] + L * Math.sin(w + q)], z = [a[0] + k * Math.cos(w), a[1] + k * Math.sin(w)], u = wink ?? Math.atan2(z[1] - e[1], z[0] - e[0]) * 180 / Math.PI;
    const d_ = zieh([a, e, z]); return strich(d_, 34) + strich(d_, 23, WEISS) + ring(e[0], e[1], 20, INK, 4) + ring(e[0], e[1], 7, WEISS, 2) + ring(a[0], a[1], 24, WEISS, 5) + gedreht(z[0], z[1], u, kiste(-16, -22, 26, 44, INK, 4) + gedreht(6, -14, 26 * zu - 34, kiste(0, -7, 46, 14, WEISS, 5)) + gedreht(6, 14, 34 - 26 * zu, kiste(0, -7, 46, 14, WEISS, 5))); };
  const brille = (x, y, w, f = WEISS, s = 1) => gedreht(x, y, w, `<g fill="${f === INK ? WEISS : "none"}" stroke="${f}" stroke-width="${r1(7 * Q)}" stroke-linejoin="round"><path d="M-78,-8H-14V20Q-14,30 -24,30H-68Q-78,30 -78,20ZM14,-8H78V20Q78,30 68,30H24Q14,30 14,20ZM-14,0Q0,-12 14,0"/></g>`, s);
  return film("p107r", 266, function (f, R, S) {
    const kam = lauf(f, [[0, [800, 470, 2.3]], [44, [800, 475, 2.2]], [68, [720, 500, 1.3]], [90, [820, 520, 1.12]], [STELLT, [980, 540, 1.05]], [SORT + 4, [1080, 500, 1.45]], [ENDE - 6, [1080, 490, 1.45]], [ENDE + 14, [900, 480, 1.2]], [ENDE + 34, [760, 500, 1.7]], [240, [1010, 530, 1.02]], [258, [1010, 530, 1.02]]]); sicht(kam[2]);
    let s = steg(-60, 1980, 820, 1000, 70, 24);
    /* Drehwinkel des Fotos in Rucken, der Kopf neigt sich mit */
    const dreh = [[12, 90], [26, 90], [40, 180], [78, -90]].reduce((a, [b, w]) => a + w * haus(lin(f, b, 7)), 0), kipp = lauf(f, [[0, [0]], [14, [14]], [28, [-16]], [42, [22]], [60, [4]], [70, [0]], [80, [-20]], [96, [-8]], [STELLT + 2, [6]], [SORT, [0]], [ENDE, [0]], [ENDE + 14, [-10]], [ENDE + 30, [0]], [258, [0]]])[0];
    const steht = haus(lin(f, STELLT - 4, 10)), F0 = [800, 470 + (f > 58 && f < 74 ? 14 * Math.abs(Math.sin((f - 58) * 0.8)) : 0)], FO = [mische(F0[0], 800, steht), mische(F0[1], TY - 134, steht)], fw = mische(dreh, 270, steht), blickX = f < STELLT ? 1 : 1;
    /* Person bringt das Regal */
    let p = spiel(f, { wer: "zwei-flechtzoepfe", x: 2240, y: 920, g: G, blick: 270, saat: 7, arme: [{}, {}] }, [[66, "geh", 1700, { dauer: STELLT - 72, fest: 270 }], [STELLT + 10, "geh", 1765, { dauer: 14, fest: 270 }]]);
    const rx = Math.max(0, p.x - 1700) * (f < STELLT), ry = f < STELLT ? 30 * sanft(lin(STELLT - f, 0, 6)) : 0;
    /* Regal und Klötze */
    const REG = [RK[0] + rx, RK[1] - ry], hopp = f >= STELLT ? 16 * Math.abs(Math.sin((f - STELLT) * 0.6)) * Math.exp(-(f - STELLT) / 4) : 0;
    let l = START.map(a => a), z = null; const n = (f - SORT) / JE; folge.forEach(([i, j], k) => { if (k + 1 <= n) [l[i], l[j]] = [l[j], l[i]]; else if (k <= n) z = [i, j, sanft(n - k)]; });
    let r = kiste(REG[0], REG[1] - 402, 436, 402, WEISS, 6) + [0, 1, 2].map(i => kiste(REG[0] + 12, REG[1] - 14 - i * 128, 412, 12, INK, 3)).join("");
    const hd = [null, null]; const kl = l.map((q, i) => { let a = platz(i), w = 0; if (z && (z[0] === i || z[1] === i)) { const b = platz(z[0] === i ? z[1] : z[0]); a = [mische(a[0], b[0], z[2]) + (z[0] === i ? -36 : 36) * Math.sin(Math.PI * z[2]), mische(a[1], b[1], z[2]) - 20 * Math.sin(Math.PI * z[2])]; hd[z[0] === i ? 0 : 1] = [a[0], a[1] - 21 - q[1] * 8]; } return [klotz([a[0] + rx, a[1] - ry - hopp], q, w), z && (z[0] === i || z[1] === i)]; });
    r += kl.filter(q => !q[1]).map(q => q[0]).join("") + kl.filter(q => q[1]).map(q => q[0]).join("");
    /* Roboter */
    const an = f >= SORT - 4, KX = RX + 10, KY = 300 + (z ? 4 * Math.sin(f * 1.2) : 0), los = ENDE + 10, ab = sanft(lin(f, los, 14)), BR = f < los ? null : punkt([KX + 8, KY + 20], [800, TY - 122], ab);
    const seh = f < 60 ? [16 + 5 * Math.sin(f * 0.9), 10] : f < 92 ? [16, 8] : f < STELLT + 4 ? [20, 0] : z ? [18, hd[0] ? (hd[0][1] - 480) / 14 : 0] : f > los && f < los + 26 ? [18, 14] : [19, 2];
    let ro = kiste(RX - 90, SITZ, 180, 24, WEISS, 6) + kiste(RX - 74, SITZ + 24, 22, 140, WEISS, 5) + kiste(RX + 52, SITZ + 24, 22, 140, WEISS, 5) + kiste(RX - 30, SITZ - 20, 200, 44, INK, 5) + kiste(RX + 126, SITZ + 20, 44, 124, INK, 5) + kiste(RX + 116, SITZ + 140, 96, 30, INK, 5);
    ro += kiste(RX - 26, 384, 56, 60, WEISS, 5) + strich(`M${RX - 26},404h56M${RX - 26},424h56`, 4) + kiste(RX - 104, 440, 214, 310, INK, 6) + kiste(RX - 74, 520, 154, 90, WEISS, 4) + strich(an ? `M${RX - 62},${590}` + [0, 1, 2, 3, 4, 5].map(i => `h12V${r1(590 - 14 * (i + 1) * (f < ENDE ? 0.5 + 0.5 * Math.sin(f * 0.8 + i) : 1))}h10V590`).join("") : `M${RX - 62},555` + [0, 1, 2, 3, 4, 5, 6].map(i => `l9,${i % 2 ? 7 + 4 * Math.sin(f * 0.9 + i) : -7 - 4 * Math.sin(f * 0.7 + i)}l9,0`).join(""), 4.5) + [0, 1, 2].map(i => ring(RX - 50 + i * 40, 660, 11, WEISS, 3)).join("") + strich(`M${RX - 70},706h146`, 5, WEISS);
    const kopf = gedreht(KX, KY + 96, kipp, strich("M-70,-190V-236", 7) + ring(-70, -246, 14, an ? GRUEN : WEISS, 5) + kiste(-120, -190, 256, 178, INK, 6) + kiste(-140, -140, 20, 70, WEISS, 5) + [-46, 62].map(x => ring(x, -112, 43, WEISS, 5) + ring(x + seh[0], -112 + klemme(seh[1], -18, 18), 19, INK, 2) + ring(x + seh[0] + 6, -118 + klemme(seh[1], -18, 18), 5, WEISS, 1)).join("") + [0, 1, 2, 3, 4].map(i => strich(`M${-34 + i * 22},-46v18`, 5, WEISS)).join("") + (f < los ? brille(8, -92 + (f > 50 && f < 58 ? -8 * Math.sin((f - 50) * 0.4) : 0), 0) : ""));
    /* Hände: am Foto, am Klotz, an der Brille */
    const S1 = [RX + 3, 480], S2 = [RX + 34, 474], bg = q => { const a = q * Math.PI / 180; return [FO[0] + 188 * Math.cos(a), FO[1] + 148 * Math.sin(a)]; };
    let h1 = bg(-12), h2 = bg(168); const nimmt = sanft(lin(f, STELLT + 8, 8)); const ru1 = [980, 560], ru2 = [700, 640];
    let a1 = punkt(h1, ru1, nimmt), a2 = punkt(h2, ru2, nimmt); if (z) { a1 = [hd[1][0] - 40, hd[1][1]]; a2 = [hd[0][0] - 40, hd[0][1]]; } else if (f >= ENDE) { const u = sanft(lin(f, ENDE, 9)), kb = BR || [KX + 8, KY + 20]; a1 = punkt([1050, 520], [kb[0] + 92 + 46 * ab, kb[1] + 10], u); a2 = punkt([1000, 520], [690, TY - 30], u); if (f > los + 16) a1 = punkt(a1, [716, TY - 40], sanft(lin(f, los + 16, 10))); }
    const armL = 330, z1 = z || f < STELLT + 6 ? 1 : 0.5;
    s += kiste(640, TY, 1010, 26, INK, 6) + kiste(700, TY + 26, 34, 200, WEISS, 5) + kiste(1560, TY + 26, 34, 200, WEISS, 5);
    s += arm(S2, a2, armL, 1, z1) + ro + kopf + (f >= STELLT + 10 ? foto(FO[0], FO[1], 0 + fw + 90, 1) : "");
    /* Figur und Regal */
    Object.assign(p, miene(f, [[0, "ruhig"], [STELLT + 6, "froh"], [SORT + 6, "staunt", { seh: [0.5, -0.5] }], [ENDE, "froh"], [los + 18, "ernst", { seh: [0.9, 0] }], [los + 34, "froh"]]));
    const hebt = 1 - sanft(lin(f, STELLT + 1, 9)); if (hebt > 0) p.arme = [greif([REG[0] + 440, REG[1] - 150], hebt, { hand: "offen" }), greif([REG[0] + 440, REG[1] - 60], hebt, { hand: "offen" })];
    s += r + stelle(p).svg;
    if (f < STELLT + 10) s += foto(FO[0], FO[1], fw + 0 + 90 * steht, 1);
    s += (BR ? brille(BR[0], BR[1], mische(kipp, 0, ab), ab > 0.35 ? INK : WEISS, 1 + 0.6 * ab) : "") + arm(S1, a1, armL, 1, z1);
    if (f >= STELLT) s += schlag(f - STELLT, RK[0] + 218, TY + 4, 240, 5, Math.PI + 0.2, PI2 - 0.2, 20, 6);
    return kamera(...kam, s);
  });
})();
/* ---- 1077 Gemaltes und echtes Regal --------------------------------------- */
const p107regal = (() => {
  const B = 640, H = 760, Y0 = 130, XL = 250, XR = 1040, V = [456, 480];
  const vase = (x, y, echt, R) => bei(x, y, form("M-26,-190H26Q22,-150 48,-104Q66,-50 34,0H-34Q-66,-50 -48,-104Q-22,-150 -26,-190Z", WEISS, 6) + form("M-51,-96Q0,-82 51,-96L57,-66Q0,-50 -57,-66Z", echt ? GRUEN : R, 4) + strich("M-32,-190H32", 9));
  const innen = (R, ohneVase) => { let s = kiste(0, 0, B, H, WEISS, 7) + kiste(26, 26, B - 52, 214, INK, 5) + kiste(26, 266, B - 52, 214, INK, 5) + kiste(26, 506, B - 52, 226, INK, 5);
    s += [[60, 40, 170], [104, 34, 150], [142, 52, 180], [198, 36, 160]].map(([x, b, h], i) => kiste(x, 240 - h, b, h, i === 1 ? R : WEISS, 5) + strich(`M${x + 8},${240 - h + 26}h${b - 16}`, 4)).join("") + gedreht(262, 240, 12, kiste(0, -150, 34, 150, WEISS, 5));
    s += ring(470, 160, 76, WEISS, 6) + strich("M470,160V108M470,160L506,178", 7) + strich("M470,92v8M470,220v8M402,160h8M530,160h8", 5) + kiste(420, 230, 100, 10, WEISS, 4);
    s += form("M74,480V396H196V480ZM196,412Q236,410 232,440Q228,462 196,460", WEISS, 6) + strich("M96,424q16,-14 34,0t34,0", 5) + kiste(270, 452, 100, 28, WEISS, 5) + kiste(282, 424, 84, 28, R, 5);
    s += kiste(66, 590, 230, 142, WEISS, 6) + strich("M66,630H296M150,612h62", 6) + form("M384,732Q356,650 402,630Q440,612 476,630Q524,652 494,732Z", WEISS, 6) + strich("M440,626Q436,580 470,556M440,600Q410,586 396,560M456,570Q490,574 508,552", 7, WEISS) + strich("M392,672H486", 5);
    return s + (ohneVase ? "" : vase(...V, false, R)); };
  return film("p107p", 262, function (f, R, S) {
    if (!S.h) { const h = q => handZeichnen({ x: 0, y: 0, g: 0.62, strich: 7, arm: 1500, an: "zeigefinger", ...q }); S.o = h({ haltung: "offen", ansicht: "ruecken", dreh: -62 }).ganz; S.g = h({ haltung: "greift", ansicht: "seite", dreh: -74 }).ganz; S.k = h({ haltung: "faust", ansicht: "ruecken", dreh: -62 }).ganz; S.f = h({ haltung: "flach", ansicht: "ruecken", dreh: -58 }).ganz; S.v = handZeichnen({ haltung: "griff", ansicht: "flaeche", an: "griff", x: 0, y: 0, g: 0.52, strich: 7, arm: 1500, dreh: -90, vor: [0, 1, 2, 3, "daumen"] }); S.i = innen(R, false); S.e = innen(R, true); }
    const kam = lauf(f, [[0, [XL + 420, Y0 + 370, 2.5]], [24, [XL + 430, Y0 + 370, 2.35]], [64, [XL + 430, Y0 + 370, 2.2]], [92, [965, 510, 1.06]], [112, [965, 510, 1.06]], [138, [XR + 400, Y0 + 370, 1.75]], [164, [XR + 380, Y0 + 370, 1.75]], [182, [XR + 200, Y0 + 170, 1.15]], [196, [920, 400, 1.02]], [212, [920, 380, 1.02]], [234, [XR + 340, Y0 + 100, 1.2]], [254, [XR + 340, Y0 + 100, 1.2]]]); sicht(kam[2]);
    const T1 = 26, T2 = 46, KL = [60, 67], VL = [XL + V[0], Y0 + V[1]], VR = [XR + V[0], Y0 + V[1]];
    const beult = Math.max(0, ...[[T1, 1], [T2, 1.4], [KL[0], 0.8], [KL[1], 0.8]].map(([b, a]) => f >= b ? a * Math.exp(-(f - b) / 7) * Math.cos((f - b) * 0.9) : 0));
    let s = steg(-80, 2000, 890, 1010, 90, 24);
    /* gemaltes Regal: Blatt mit Klebestreifen, am Ende von unten aufgerollt */
    const roll = sanft(lin(f, 189, 18)), weg = f >= 208, HB = (H + 60) * (1 - roll), ecke = haus(lin(f, 96, 9)) * (1 - sanft(lin(f, 112, 10)));
    if (!weg) { const w = 7 * beult, u = Y0 - 30, bl = (x, y) => [x, y]; s += `<clipPath id="p107pb"><rect x="${XL - 40}" y="${u - 10}" width="${B + 90}" height="${r1(Math.max(0, HB) + 10)}"/></clipPath>` + `<g clip-path="url(#p107pb)">` + form(`M${XL - 30},${u}H${XL + B + 30}Q${r1(XL + B + 30 + w)},${u + 400} ${XL + B + 30},${r1(u + H + 60 - 130 * ecke)}L${r1(XL + B + 30 - 130 * ecke)},${u + H + 60}H${XL - 30}Q${r1(XL - 30 - w)},${u + 400} ${XL - 30},${u}Z`, WEISS, 5) + `<clipPath id="p107pc"><path d="M${XL - 30},${u}H${XL + B + 30}V${r1(u + H + 60 - 130 * ecke)}L${r1(XL + B + 30 - 130 * ecke)},${u + H + 60}H${XL - 30}Z"/></clipPath><g clip-path="url(#p107pc)">` + bei(XL, Y0, S.i) + `</g>` + (ecke > 0.02 ? form(`M${XL + B + 30},${r1(u + H + 60 - 130 * ecke)}Q${r1(XL + B - 60 * ecke)},${r1(u + H + 50 - 150 * ecke)} ${r1(XL + B + 30 - 112 * ecke)},${r1(u + H + 60 - 112 * ecke)}Q${r1(XL + B + 10 - 130 * ecke)},${r1(u + H + 60 - 50 * ecke)} ${r1(XL + B + 30 - 130 * ecke)},${u + H + 60}Z`, WEISS, 5) : "") + `</g>`;
      if (Math.abs(beult) > 0.06) { const c = [VL[0] + 12, VL[1] - 150]; s += [34, 58, 84].map((r, i) => strich(`M${c[0] - r},${c[1] + r * 0.3}Q${c[0] - r * 0.5},${c[1] - r * 0.9 * Math.abs(beult)} ${c[0] + r * 0.2},${c[1] - r * 0.9}M${c[0] + r},${c[1] + r * 0.1}Q${c[0] + r * 0.6},${c[1] + r * Math.abs(beult)} ${c[0] - r * 0.1},${c[1] + r}`, 4, i ? R.replace ? INK : INK : INK)).join(""); }
      if (roll > 0) { const d = 26 + 26 * roll; s += kiste(XL - 34, u + HB - d, B + 68, 2 * d, WEISS, 6) + ring(XL + B + 34, u + HB, d, WEISS, 6) + ring(XL + B + 34, u + HB, d * 0.5, INK, 3); }
      s += [[XL - 30, u, -40], [XL + B + 30, u, 40]].map(([x, y, w]) => gedreht(x, y, w, kiste(-46, -15, 92, 30, PAPIER, 4))).join(""); }
    /* echtes Regal steht, hat Füße und Tiefe */
    s += eck([[XR + B, Y0], [XR + B + 46, Y0 - 26], [XR + B + 46, Y0 + H - 26], [XR + B, Y0 + H]], R, 6) + eck([[XR, Y0], [XR + 46, Y0 - 26], [XR + B + 46, Y0 - 26], [XR + B, Y0]], WEISS, 6) + bei(XR, Y0, S.e) + kiste(XR + 30, Y0 + H, 50, 26, INK, 4) + kiste(XR + B - 80, Y0 + H, 50, 26, INK, 4);
    /* echte Vase: heraus, einmal gewendet, zurück */
    const nimm = lauf(f, [[138, [0, 0, 0]], [150, [60, 70, 0]], [158, [60, 70, 26]], [166, [60, 70, -18]], [182, [-40, -490, 0]], [254, [-40, -490, 0]]]), W = [VR[0] + nimm[0], VR[1] + nimm[1]], gr = 1 + 0.0016 * Math.max(0, nimm[1]);
    const rollig = f >= 208, rein = haus(lin(f, 218, 14)), RO = rollig ? [mische(mische(XL + 320, W[0], sanft(lin(f, 208, 12))), W[0] + 6, rein), mische(mische(Y0 - 10, W[1] - 250, sanft(lin(f, 208, 12))), W[1] - 60, rein)] : null, rw = rollig ? mische(90, 10, sanft(lin(f, 209, 13))) : 0;
    const rolle = rollig ? gedreht(RO[0], RO[1], rw, kiste(-24, -260, 48, 270, WEISS, 5) + `<ellipse cx="0" cy="-260" rx="24" ry="9" fill="${INK}" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>` + strich("M-24,-180H24M-24,-160H24", 4)) : "";
    if (rollig) s += rolle;
    /* Die Hand umfasst den Hals der Vase, der Arm kommt von rechts: Handfläche hinten, Finger vorn */
    const fasst = f >= 124 && f < 192, zu_ = f < 138 ? 1 - sanft(lin(f, 124, 13)) : sanft(lin(f, 184, 8)), hv = [620 * zu_, 30 * zu_];
    s += gedreht(W[0], W[1] - 100, nimm[2], (fasst ? bei(hv[0], -62 + hv[1], S.v.ganz) : "") + bei(0, 100, vase(0, 0, true, R)) + (fasst ? bei(hv[0], -62 + hv[1], S.v.vorn) : ""), gr);
    /* Hand */
    const hals = [VL[0] + 34, VL[1] - 158]; let h = null, form_ = "g";
    const weg_ = [[-10, [hals[0] + 420, hals[1] + 260]], [10, [hals[0] + 150, hals[1] + 90]], [T1, hals], [T1 + 8, [hals[0] + 60, hals[1] + 30]], [T2 - 7, [hals[0] + 90, hals[1] + 40]], [T2, [hals[0] - 4, hals[1] + 6]], [T2 + 8, [hals[0] + 40, hals[1] + 20]], [KL[0] - 3, [hals[0] + 50, hals[1] + 6]], [KL[0], [hals[0] + 6, hals[1]]], [KL[0] + 4, [hals[0] + 48, hals[1] + 6]], [KL[1], [hals[0] + 6, hals[1]]], [KL[1] + 6, [hals[0] + 60, hals[1] + 20]], [88, [XL + B + 60, Y0 + H + 10]], [96, [XL + B + 24, Y0 + H + 20]], [106, [XL + B - 90, Y0 + H - 90]], [114, [XL + B - 60, Y0 + H - 60]], [126, [XL + B + 700, Y0 + H + 500]], [138, [XL + B + 700, Y0 + H + 500]]];
    if (f < 138) { h = lauf(f, weg_); form_ = f < T1 - 6 ? "o" : f >= T2 + 9 && f < 74 ? "k" : f >= 74 && f < 94 ? "o" : "g"; }
    else if (f < 184) h = null;
    else if (f < 208) h = lauf(f, [[184, [XL + B + 700, Y0 + H + 400]], [190, [XL + B + 40, Y0 + H + 10]], [206, [XL + B - 20, Y0 - 4]], [208, [XL + B - 20, Y0 - 4]]]), h = f > 191 ? [XL + B - 20, Y0 - 30 + HB] : h;
    else if (f < 252) { const a = rw * Math.PI / 180, q = [RO[0] + 215 * Math.sin(a) + 20, RO[1] - 215 * Math.cos(a)], u = sanft(lin(f, 233, 14)); h = [q[0] + 900 * u, q[1] + 500 * u]; form_ = u > 0.02 ? "o" : "g"; }
    if (h) s += bei(h[0], h[1], S[form_]);
    for (const [b, r] of [[T1, 40], [T2, 52], [KL[0], 40], [KL[1], 40]]) if (f >= b && f < b + 5) s += schlag(f - b, hals[0] - 6, hals[1], r, 7, Math.PI * 0.7, Math.PI * 1.9, 26, 6);
    return kamera(...kam, s);
  });
})();
/* ---- 1078 Hocker auf eine Höhe -------------------------------------------- */
const p107hocker = (() => {
  const G = 6.2, BO = 880, ZH = 190, TX = 760, TB = 300, OB = 400;
  /* Höhe, Beine, Sitzbreite, Art, Farbe der Sitzfläche */
  const H = [{ h: 400, n: 3, b: 120, art: 0 }, { h: 250, n: 4, b: 190, art: 1 }, { h: 300, n: 3, b: 150, art: 2 }, { h: 128, n: 4, b: 150, art: 3 }], AB = [2, 38, 74, 106], ZIEL = [1240, 1400, 1560, 1720].reverse();
  /* ein Hocker läuft: Beine schwingen, der Sitz wippt */
  const hocker = (x, y, o, h, takt, geht, klotz = 0) => { const auf = geht ? 12 * Math.abs(Math.sin(takt)) : 0, t = h - 26, X = [-0.42, -0.12, 0.14, 0.42].map(q => q * o.b), l = o.n === 3 ? [X[0], 0, X[3]] : X; let s = "";
    l.forEach((q, i) => { const ph = takt + (i % 2 ? Math.PI : 0), dx = geht ? 0.17 * t * Math.sin(ph) : 0, dy = geht ? Math.max(0, 16 * Math.cos(ph)) : 0, sx = q * 0.7, fx = q * (o.art === 0 ? 1.25 : 1.05) + dx, w = 9, fy = y - dy - (i >= 0 ? klotz : 0); s += eck([[x + sx - w, y - h + 20 - auf], [x + sx + w, y - h + 20 - auf], [x + fx + w * 0.7, fy], [x + fx - w * 0.7, fy]], WEISS, 5); if (klotz) s += kiste(x + fx - 20, y - klotz, 40, klotz, INK, 3); });
    if (h > 210) s += strich(`M${r1(x - o.b * 0.36)},${r1(y - h * 0.4 - auf)}H${r1(x + o.b * 0.36)}`, 8);
    const Y = y - h - auf; s += o.art === 1 ? kiste(x - o.b / 2, Y, o.b, 28, INK, 5) : o.art === 2 ? form(`M${x - o.b / 2},${Y + 28}V${Y + 10}Q${x},${Y - 8} ${x + o.b / 2},${Y + 10}V${Y + 28}Z`, WEISS, 5) + strich(`M${x - o.b * 0.3},${Y + 16}H${x + o.b * 0.3}`, 4) : o.art === 3 ? kiste(x - o.b / 2, Y, o.b, 26, WEISS, 5) + strich(`M${x - o.b / 2 + 20},${Y}v26M${x},${Y}v26M${x + o.b / 2 - 20},${Y}v26`, 4) : kiste(x - o.b / 2, Y, o.b, 22, WEISS, 5) + kiste(x - o.b / 2 - 8, Y - 6, o.b + 16, 14, INK, 4); return s; };
  const haufen = (x, y, g, w) => { if (g <= 0) return ""; const a = 34 + 70 * g, h = 14 + 92 * g; return form(`M${x - a},${y}Q${x - a * 0.5},${y - h * 0.35} ${x - a * 0.16},${y - h}Q${x + a * 0.1},${y - h * 1.06} ${x + a * 0.26},${y - h * 0.8}Q${x + a * 0.6},${y - h * 0.24} ${x + a},${y}Z`, WEISS, 5) + strich(Array.from({ length: Math.round(5 + 12 * g) }, (_, i) => { const u = zufall(i + w), v = zufall(i * 3 + w); return `M${r1(x + (u - 0.5) * a * 1.1 * (1 - v * 0.7))},${r1(y - 6 - v * h * 0.7)}q5,-7 10,0`; }).join(""), 3.5); };
  return film("p107h", 264, function (f, R, S) {
    const kam = lauf(f, [[0, [520, 640, 1.5]], [18, [640, 600, 1.35]], [50, [860, 560, 1.12]], [118, [900, 560, 1.06]], [134, [900, 740, 1.95]], [152, [1000, 740, 1.95]], [172, [1440, 620, 1.25]], [214, [1400, 600, 1.3]], [240, [1130, 560, 1.03]], [256, [1130, 560, 1.03]]]); sicht(kam[2]);
    const WAND = [0, 1, 2, 3], IN = 22, RAUS = 34;
    let s = steg(-80, 2300, 790, 1000, 80, 24);
    /* Weg: herein bis zur Tür, drinnen, heraus zum Platz */
    const drin = [], vorn = [], raus = []; let saegt = 0; const HAUF = [];
    H.forEach((o, i) => { const t = f - AB[i], x0 = 300 - i * 190, tx = TX + 40; const von = i === 0 ? -20 : AB[i] - 30, x = mische(x0, TX + 30, fahrt(f, von, AB[i] + IN - von, 0.1)), dr = t - IN, r = dr - 12; if (dr < 0) vorn.push(hocker(x, BO, o, o.h, f * 0.75 + i, f > von)); else if (r >= 0) { const dau = 30, X = mische(TX + TB - 40, ZIEL[i], fahrt(r, 0, dau, 0.12)); raus.push([X, hocker(X, BO, { ...o, b: Math.min(o.b, 150) }, ZH, f * 0.8, r < dau, i === 3 ? ZH - 128 : 0)]); } if (dr >= 0 && dr < 13) saegt = 1;
      HAUF.push(sanft(lin(dr, 1, 12)) * [0.95, 0.3, 0.52, 0][i]); });
    /* Werkhäuschen mit zwei Öffnungen; Säge steht als Zeichen über der Tür */
    const rk = saegt ? 5 * Math.sin(f * 2.4) : 0;
    s += bei(rk, 0, eck([[TX - 30, 330], [TX + TB / 2, 210], [TX + TB + 30, 330]], INK, 6) + kiste(TX, 330, TB, BO - 330, WEISS, 6) + kiste(TX, OB + 30, 92, BO - OB - 30, INK, 6) + kiste(TX + TB - 92, OB + 30, 92, BO - OB - 30, INK, 6)
      + gedreht(TX + TB / 2, 372, 0, kiste(-70, -16, 92, 26, WEISS, 4) + strich("M-70,10" + Array.from({ length: 9 }, () => "l5,9l5,-9").join(""), 4) + form("M22,-22H58V16H22ZM34,-10V4H46V-10Z", INK, 3)) + strich(`M${TX + 116},${OB + 60}h68M${TX + 116},${OB + 90}h68`, 4)
      + kiste(TX + 112, 560, 76, 76, INK, 5) + ring(TX + 150, 598, 22, saegt || f > 140 ? GRUEN : WEISS, 5) + gedreht(TX + 150, 598, f * (saegt ? 40 : 0), strich("M-12,0H12M0,-12V12", 4)));
    if (saegt) s += Array.from({ length: 12 }, (_, i) => { const t = ganz(f / 9 + zufall(i), 1); return gedreht(TX + 46 - (40 + 130 * zufall(i * 2)) * t, BO - 60 - 190 * t * (1 - t) * 2 * (0.4 + zufall(i * 5)) + 50 * t, i * 40 + f * 20, strich("M-7,0q7,-9 14,0", 4)); }).join("") + schlag(f % 6, TX + TB / 2, 210, 110, 5, Math.PI + 0.6, PI2 - 0.6, 24, 6);
    /* vier Häufchen vor der Tür, der Größe nach verschieden */
    HAUF.forEach((g, i) => { s += haufen([480, 640, 250, 0][i], BO + 26, g, i * 7); });
    s += vorn.reverse().join("") + raus.map(q => q[1]).join("");
    /* Jemand schiebt ein Brett auf die Reihe und setzt sich darauf */
    const LY = BO - ZH - 24, L = 700, RE = 1830, AN = 190, SX = 1400;
    if (f >= 146) {
      let p = spiel(f, { wer: "baskenmuetze", x: 2560, y: BO + 6, g: G, blick: 270, saat: 3, arme: [{}, {}] }, [[148, "geh", RE + 128, { dauer: AN - 148, fest: 270 }], [AN + 5, "geh", SX, { dauer: 24 }], [AN + 30, 7, { blick: 330 }]]);
      const bx = RE - L + Math.max(0, p.x - RE - 128) * (f < AN), by = LY - 16 * sanft(lin(AN + 1 - f, 0, 5)), hebt = 1 - sanft(lin(f, AN + 1, 6)), si = sanft(lin(f, AN + 37, 10));
      if (hebt > 0) p.arme = [greif([bx + L - 16, by + 26], hebt, { hand: "faust", haelt: true }), greif([bx + L + 4, by + 24], hebt, { hand: "faust", haelt: true })];
      if (si > 0) { const steh = { ...p, huefte: [0, 0], lehne: 0, beine: fussstand(SX, BO + 6, G, 330) }, sz = { ...steh, huefte: [0, -3], beine: [{ fuss: [SX - 84, BO - 16] }, { fuss: [SX - 26, BO - 6] }], arme: [{ zu: [SX - 78, LY - 12], hand: "flach" }, { zu: [SX + 78, LY - 10], hand: "flach" }] }; p = MENSCH.misch(steh, sz, si); p.huefte = [0, -3 * si + feder(f - AN - 47, 1, 0.8, 4) - 3 * Math.sin(Math.PI * si)]; }
      Object.assign(p, miene(f, [[0, "muehe"], [AN + 4, "froh"], [AN + 24, "ruhig"], [AN + 48, "froh"]]), { lid: MENSCH.lid(f, 3) });
      s += kiste(bx, by, L, 24, WEISS, 6) + strich(`M${bx + 40},${by + 12}h120M${bx + 260},${by + 12}h180M${bx + 520},${by + 12}h90`, 3) + stelle(p).svg;
      if (f >= AN) s += schlag(f - AN, 1480, LY + 6, 330, 6, Math.PI + 0.3, PI2 - 0.3, 20, 6);
    }
    return kamera(...kam, s);
  });
})();
/* ---- 1079 Ein Schild statt vieler Zettel ---------------------------------- */
const p107schild = (() => {
  const G = 4.4, BO = 900, NX = 520, NN = 8, SCH = [790, 210], REI = 128, HAENGT = 92;
  const BR = [430, 590], platz = i => [600 + (i % 4) * 190, BR[Math.floor(i / 4)]];
  const uhr = (x, y, r, h, m = 0) => ring(x, y, r, WEISS, 5) + strich([0, 1, 2, 3].map(i => { const a = i * Math.PI / 2; return `M${r1(x + r * 0.8 * Math.cos(a))},${r1(y + r * 0.8 * Math.sin(a))}L${r1(x + r * 0.95 * Math.cos(a))},${r1(y + r * 0.95 * Math.sin(a))}`; }).join(""), 3) + strich(`M${x},${y}L${r1(x + r * 0.5 * Math.sin(h * PI2 / 12))},${r1(y - r * 0.5 * Math.cos(h * PI2 / 12))}`, r > 40 ? 9 : 5.5) + strich(`M${x},${y}L${r1(x + r * 0.76 * Math.sin(m * PI2 / 60))},${r1(y - r * 0.76 * Math.cos(m * PI2 / 60))}`, r > 40 ? 6 : 4);
  const becher = (x, y, w = 0) => gedreht(x, y, w, kiste(-46, -100, 92, 100, WEISS, 5) + strich("M46,-78Q82,-78 80,-48Q78,-22 46,-24M46,-62Q64,-62 63,-48Q62,-38 46,-40", 5));
  const zettel = (x, y, w, h, neu = 0) => gedreht(x, y, w, eck([[-32, -36], [34, -34], [32, 34], [-34, 32]], PAPIER, 4) + (neu ? strich("M-24,-24L24,24", 6) + "" : "") + uhr(0, -2, 23, h));
  return film("p107s", 262, function (f, R, S) {
    const kam = lauf(f, [[0, [645, 370, 2.6]], [12, [650, 375, 2.5]], [42, [900, 520, 1.15]], [74, [860, 520, 1.12]], [HAENGT + 4, [900, 400, 1.35]], [REI - 6, [900, 480, 1.15]], [REI + 24, [900, 500, 1.1]], [178, [940, 270, 1.9]], [206, [940, 270, 1.9]], [230, [900, 510, 1.08]], [254, [900, 510, 1.08]]]); sicht(kam[2]);
    let s = steg(-80, 2000, 800, 1000, 70, 24);
    const zeitWechsel = 26, WH = f < zeitWechsel ? 9 : 10;
    /* Regal mit zwei Brettern */
    s += kiste(520, 310, 24, 480, INK, 5) + kiste(1290, 310, 24, 480, INK, 5) + BR.map(y => kiste(500, y, 834, 22, WEISS, 5)).join("") + kiste(500, 770, 834, 22, WEISS, 5) + [0, 1, 2].map(i => kiste(570 + i * 240, 668, 200, 100, i === 1 ? R : WEISS, 5) + strich(`M${640 + i * 240},700h60`, 6)).join("");
    /* Schild fällt an seinen Nagel */
    const da = f >= HAENGT, traegt = f < HAENGT, STRICH = [186, 194];
    const schild = (x, y, w) => gedreht(x, y, w, strich("M-80,24L0,-34L80,24", 5) + kiste(-190, 20, 380, 150, WEISS, 7) + kiste(-176, 34, 352, 122, WEISS, 3) + uhr(-96, 95, 52, f >= STRICH[1] ? 11 : 10) + becherK(90, 140));
    const becherK = (x, y) => bei(x, y, becher(0, 0) + strich("M-20,-118q10,-12 0,-24M8,-118q10,-12 0,-24", 4), " scale(0.78)");
    const ruck = f > REI && f < REI + 8 ? 6 : 0;
    /* Becher und Zettel */
    const F = Array.from({ length: NN }, (_, i) => { const [x, y] = platz(i), n = f - REI - (i % 4) * 1.4; const wk = n > 0 ? feder(n, 7, 0.9, 8) : 0; return { i, x, y, n, wk }; });
    s += F.map(q => becher(q.x, q.y, q.wk)).join("");
    const kn = [[]]; let zz = ""; const durch = lin(f, 44, 26) * 2.6;
    F.forEach(q => { const zx = q.x - 2, zy = q.y - 48; if (q.n <= 0) { const wackel = 3 * Math.sin(q.i * 2.2); zz += zettel(zx, zy, wackel, q.i < Math.floor(durch) ? 10 : 9, 0); } });
    if (f >= HAENGT - 8) s += ring(SCH[0] + 130, SCH[1] - 60, 9, INK, 3);
    const NG = [SCH[0] + 130, SCH[1] - 60];
    if (da) s += bei(NG[0], NG[1], schild(0, 34, feder(f - HAENGT, 9, 0.42, 14)));
    /* Schnur: alle Zettel hängen an einem Faden, ein Ruck */
    s += zz;
    /* zweite Person: soll jeden Zettel neu schreiben */
    let b = spiel(f, { wer: "igel", x: 440, y: BO, g: G, blick: 90, saat: 5, arme: [{}, {}] }, [[74, 8, { blick: 45 }], [REI + 6, 8, { blick: 60 }]]);
    Object.assign(b, miene(f, [[0, "ruhig"], [zeitWechsel, "sorge", { seh: [0.8, 0] }], [44, "muehe", { seh: [0.8, 0.3] }], [76, "ratlos", { seh: [0.8, -0.6] }], [HAENGT, "staunt", { seh: [0.8, -0.8] }], [REI + 2, "froh"], [186, "ruhig", { seh: [0.6, -0.8] }], [204, "froh"]]));
    /* erste Person trägt das Schild herein */
    let a = spiel(f, { wer: "grau-gewellt", x: 2050, y: BO, g: G, blick: 270, saat: 8, arme: [{}, {}] }, [[46, "geh", 1130, { dauer: 32, fest: 270 }], [HAENGT + 10, "geh", 1420, { dauer: 16 }], [HAENGT + 27, 6, { blick: 290 }], [150, "geh", 1010, { dauer: 24 }], [206, "geh", 1470, { dauer: 26 }], [234, 8, { blick: 290 }]]);
    Object.assign(a, miene(f, [[0, "ruhig"], [HAENGT, "froh"], [REI - 8, "muehe"], [REI + 6, "froh"], [180, "ruhig", { seh: [0.8, -0.8] }], [200, "froh"]]));
    const heb = sanft(lin(f, 78, HAENGT - 78)), los = 1 - sanft(lin(f, HAENGT + 1, 7));
    if (f < HAENGT + 8) { const P = [mische(a.x - 40, NG[0], heb), mische(560, NG[1] + 34, heb)]; if (traegt) { a.arme = [{ zu: [P[0] + 150, P[1] + 172], hand: "faust", haelt: true }, { zu: [P[0] + 60, P[1] + 174], hand: "faust", haelt: true }]; } else a.arme = [greif([P[0] + 150, P[1] + 172], los, { hand: "offen" }), greif([P[0] + 60, P[1] + 174], los, { hand: "offen" })]; S.P = P; if (traegt) s += schild(P[0], P[1], 0); }
    /* Faden: läuft über alle Zettel, Griff rechts */
    const zieht = f >= REI ? haus(lin(f, REI, 14)) : 0, greifF = sanft(lin(f, HAENGT + 24, 8)), ende = [1330 + 30, 520]; const hand = [mische(ende[0], ende[0] + 60, zieht), ende[1] + 10 * zieht];
    if (f >= REI) { /* die abgezogenen Zettel fliegen als Traube zur Hand und in den Korb */
      F.forEach(q => { if (q.n <= 0) return; const t = klemme(q.n / 14), e = t * t * (3 - 2 * t), korb = [1660, 850], z1 = [mische(q.x, hand[0] + 20 + 20 * Math.sin(q.i), e), mische(q.y - 48, hand[1] - 20 + 24 * Math.cos(q.i * 2), e) - 90 * Math.sin(Math.PI * t)], w = sanft(lin(f, REI + 22 + q.i, 12)), z2 = [mische(z1[0], korb[0] + 14 * Math.sin(q.i * 3), w), mische(z1[1], korb[1], w) - 160 * Math.sin(Math.PI * w)]; if (w < 1) s += zettel(z2[0], z2[1], 60 * Math.sin(q.i * 2 + q.n * 0.4) * (t + w), 9); }); }
    s += eck([[1590, 790], [1730, 790], [1712, 940], [1608, 940]], INK, 6) + strich("M1606,830H1714M1610,870H1710M1614,910H1706", 4, WEISS);
    if (greifF > 0 && f < REI + 26) { const l = 1 - sanft(lin(f, REI + 20, 8)); a.arme = [greif([hand[0] - 10, hand[1] + 16], greifF * l, { hand: "faust", haelt: true }), greif(hand, greifF * l, { hand: "faust", haelt: true })]; }
    if (f >= HAENGT + 20 && f < REI + 3) { const u = haus(lin(f, HAENGT + 20, 12)), l = F.map(q => [q.x + 26, q.y - 74]); const pk = [...l.slice(0, 4), [ende[0] - 40, 440], ende], p2 = [...l.slice(4), ende]; s += `<path d="${zieh(pk)}M${zieh(p2).slice(1)}" fill="none" stroke="${INK}" stroke-width="${r1(3.5 * Q)}" pathLength="1" stroke-dasharray="${r1(u * 100) / 100} 1"/>`; }
    /* eine Änderung: ein Strich am Schild */
    const sch = sanft(lin(f, 176, 9)) * (1 - sanft(lin(f, 198, 9))); let stift = "";
    if (sch > 0) { const z = [NG[0] - 60 + 14 * Math.sin(f * 0.9) * (f > STRICH[0] && f < STRICH[1] + 2), NG[1] + 150]; a.arme = [{}, greif(z, sch, { hand: "faust", haelt: true })]; }
    const sa = stelle({ ...a, ding: "@@" }); if (sch > 0.3) { const h = sa.haende[1], z = [mische(h[0] - 30, 846, sch) + 12 * Math.sin(f * 0.9) * (f > STRICH[0] && f < STRICH[1] + 2), mische(h[1] - 130, 300, sch)], w = Math.atan2(z[1] - h[1], z[0] - h[0]); stift = `<path d="M${r1(h[0] - 50 * Math.cos(w))},${r1(h[1] - 50 * Math.sin(w))}L${r1(z[0])},${r1(z[1])}" stroke="${INK}" stroke-width="${r1(13 * Q)}" fill="none"/>` + strich(`M${r1(h[0] - 48 * Math.cos(w))},${r1(h[1] - 48 * Math.sin(w))}L${r1(mische(h[0], z[0], 0.82))},${r1(mische(h[1], z[1], 0.82))}`, 6, WEISS); }
    s += sa.svg.replace("@@", stift);
    /* Schreibarbeit der zweiten Person */
    const sb = sanft(lin(f, 36, 8)) * (1 - sanft(lin(f, 78, 8))); if (sb > 0) { b.arme = [{}, greif([mische(570, 575, durch), 392 + 10 * Math.sin(f * 1.1)], sb, { hand: "faust", haelt: true })]; }
    const st = stelle({ ...b, ding: "@@" }); s += st.svg.replace("@@", sb > 0.3 ? gedreht(st.haende[1][0], st.haende[1][1], 40, kiste(-6, -40, 12, 46, INK, 3)) : "");
    /* Wanduhr am rechten Rand gibt die neue Zeit vor */
    s += uhr(1560, 250, 84, f < zeitWechsel ? 9 : f < 170 ? 10 : 11, 0) + ring(1560, 250, 9, GRUEN, 3) + (f >= zeitWechsel ? schlag(f - zeitWechsel, 1560, 250, 100, 8, 0, PI2, 24, 6) : "") + (f >= 170 ? schlag(f - 170, 1560, 250, 100, 8, 0, PI2, 24, 6) : "");
    if (da) s += schlag(f - HAENGT, NG[0], NG[1], 30, 6, Math.PI, PI2, 26, 6);
    return kamera(...kam, s);
  });
})();

Object.assign(EFFEKTE, { p107schrank, p107fenster, p107sand, p107gedanke, p107kekse, p107teller, p107roboter, p107regal, p107hocker, p107schild });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p107schrank", [
  ["bommelmuetze", "hand1", 24, 28],
  ["bommelmuetze", "hand1", 58, 65],
  ["bommelmuetze", "hand0", 64, 72],
  ["bommelmuetze", "hand1", 100, 106],
  ["bommelmuetze", "hand1", 124, 128],
  ["bommelmuetze", "hand1", 128, 131],
  ["bommelmuetze", "hand0", 130, 138],
]);
ruhig("p107fenster", [
  ["bommelmuetze", "hand0", 214, 220],
  ["bommelmuetze", "reicht0", 217, 220],
]);
ruhig("p107kekse", [
  ["zerzaust", "hand1", 65, 70],
  ["zerzaust", "hand1", 100, 109],
  ["zerzaust", "hand1", 116, 122],
  ["zerzaust", "hand1", 131, 137],
  ["zerzaust", "hand1", 161, 166],
]);
ruhig("p107teller", [
  ["kochmuetze", "reicht0", 210, 222],
]);
ruhig("p107hocker", [
  ["baskenmuetze", "reicht0", 187, 191],
]);
