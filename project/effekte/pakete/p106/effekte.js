/* Metaphern, Paket 106: Klavier, Teppich, Koffer und Löffel (1060 bis 1069). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1060 Klavier in Umschlägen ------------------------------------------ */
const p106klavier = (() => {
  const G = 3.7, YF = 916, KX = 1010, KY = 880, FX = 1500, SCHLITZ = [262, 640], N = 15, TB = 36, T0 = -N * TB / 2, LUECKE = 9, POST = 192, DA = 238;
  const tx = i => T0 + i * TB;
  /* Teile des Klaviers von unten nach oben, Fußpunkt der Mitte bei (0, 0); c: Mitte des Teils */
  const TEILE_ = (() => {
    const l = [], neu_ = (c, svg) => l.push({ c, svg });
    neu_([-262, -14], kiste(-300, -26, 76, 26, INK)); neu_([262, -14], kiste(224, -26, 76, 26, INK));
    neu_([0, -112], kiste(-262, -200, 524, 178, INK) + strich("M-230,-172H230V-50H-230Z", 3.5, WEISS));
    neu_([-28, -36], form("M-40,-46h24v22h-24Z", WEISS, 4)); neu_([28, -36], form("M16,-46h24v22h-24Z", WEISS, 4));
    neu_([-284, -120], kiste(-300, -214, 40, 190, INK)); neu_([284, -120], kiste(260, -214, 40, 190, INK));
    neu_([0, -206], kiste(-306, -222, 612, 26, INK));
    for (let i = 0; i < N; i++) if (i !== LUECKE) neu_([tx(i) + TB / 2, -252], taste(i));
    neu_([-150, -270], halb(0, 7)); neu_([150, -270], halb(7, N));
    neu_([-289, -258], kiste(-306, -300, 36, 82, INK)); neu_([289, -258], kiste(270, -300, 36, 82, INK));
    neu_([0, -384], kiste(-290, -474, 580, 176, INK) + kiste(-252, -452, 504, 132, WEISS, 4));
    neu_([0, -484], kiste(-310, -496, 620, 24, INK));
    neu_([-222, -520], form("M-244,-498V-520Q-262,-556 -230,-560H-214Q-182,-556 -200,-520V-498Z", WEISS, 5) + strich("M-246,-538H-198", 3.5));
    return l;
  })();
  function taste(i, fuell = WEISS) { return form(`M${tx(i)},-292H${tx(i) + TB}V-220H${tx(i)}Z`, fuell, 4); }
  function halb(a, b) { let s = ""; for (let i = a; i < b; i++) if (![2, 6, 9, 13].includes(i % 14) && i < N - 1 && i !== LUECKE - 1) s += kiste(tx(i + 1) - 10, -292, 20, 40, INK, 2); return s; }
  const umschlag = (auf, w = 4.5) => (auf > 0.05 ? form(`M-50,-32L0,${r1(-32 - 44 * auf)}L50,-32Z`, WEISS, w) : "") + form("M-50,-32H50V34H-50Z", WEISS, w) + (auf > 0.05 ? form("M-44,-32H44L0,-18Z", INK, 2) + strich("M-50,34L-8,0M50,34L8,0", 3.5) : strich("M-50,-32L0,6L50,-32M-50,34L-14,-4M50,34L14,-4", 3.5));
  const zeit = i => 14 + i * 2.9;
  const zimmer = R => {
    let s = steg(40, 1880, 850, 985, 70, 24);
    // Tür mit Briefschlitz
    s += kiste(120, 250, 284, 604, WEISS, 5) + kiste(140, 272, 244, 582, WEISS, 5) + strich("M172,304H352V560H172ZM172,712H352V824H172Z", 3.5) + ring(362, 690, 13, INK, 4);
    s += kiste(1620, 270, 200, 260, WEISS, 5) + strich("M1720,270V530M1620,400H1820", 4) + kiste(1600, 530, 240, 18, WEISS, 5);
    // Stehlampe
    s += kiste(1728, 640, 10, 226, INK, 2) + form("M1690,640L1704,560H1762L1776,640Z", WEISS, 5) + form("M1694,874Q1733,848 1772,874Z", INK, 4);
    s += form("M508,884V800H520V884ZM628,884V800H640V884Z", INK, 3) + kiste(490, 782, 168, 20, WEISS, 5) + form("M548,782L540,736H610L602,782Z", INK, 4) + strich("M575,736V690M575,716Q540,706 536,676M575,704Q606,694 612,664", 5) + form("M575,692q-22,-22 0,-52q22,30 0,52Z", WEISS, 4) + form("M536,680q-26,-8 -22,-42q28,10 22,42Z", WEISS, 4) + form("M612,668q24,-10 18,-42q-26,12 -18,42Z", WEISS, 4);
    return s;
  };
  const uhr = z => ring(1500, 300, 66, WEISS, 5) + strich(Array.from({ length: 12 }, (_, i) => { const a = i * PI2 / 12; return `M${ecken([[1500 + 50 * Math.sin(a), 300 - 50 * Math.cos(a)]])}L${ecken([[1500 + 56 * Math.sin(a), 300 - 56 * Math.cos(a)]])}`; }).join(""), 3) + strich(`M1500,300L${ecken([[1500 + 28 * Math.sin(z * PI2 / 12), 300 - 28 * Math.cos(z * PI2 / 12)]])}M1500,300L${ecken([[1500 + 44 * Math.sin(z * PI2), 300 - 44 * Math.cos(z * PI2)]])}`, 6);
  /* Bahn aus dem Schlitz über einen Bogen; der Umschlag wird erst flach, dann ganz sichtbar */
  const flug = (t, a, b, hoch) => [mische(a[0], b[0], t), mische(a[1], b[1], t) - 4 * hoch * t * (1 - t)];
  return film("p106k", 276, function (f, R, S) {
    if (!S.z) S.z = zimmer(R);
    const kam = lauf(f, [[0, [380, 610, 1.9]], [14, [390, 610, 1.86]], [48, [960, 590, 1.02]], [124, [960, 590, 1.02]], [148, [1130, 610, 1.62]], [178, [1130, 610, 1.62]], [200, [900, 600, 1.06]], [232, [960, 600, 1.1]], [256, [1130, 640, 1.66]], [275, [1130, 640, 1.68]]]); sicht(kam[2]);
    const warten = sanft(lin(f, 158, 32)), z = 9.6 + 7 * warten;
    let s = S.z + uhr(z);
    /* Klappe des Schlitzes */
    const klapp = f < zeit(TEILE_.length) ? (f > 10 ? 0.6 + 0.4 * Math.sin(f * 1.9) : f > 6 ? (f - 6) / 5 : 0) : f > POST - 5 && f < POST + 9 ? 1 : 0;
    s += kiste(SCHLITZ[0] - 66, SCHLITZ[1] - 22, 132, 42, WEISS, 5) + kiste(SCHLITZ[0] - 52, SCHLITZ[1] - 10, 104, 20, INK, 0) + form(`M${SCHLITZ[0] - 54},${SCHLITZ[1] - 11}H${SCHLITZ[0] + 54}L${SCHLITZ[0] + 54 + 8 * klapp},${r1(SCHLITZ[1] + 11 - 26 * klapp)}H${SCHLITZ[0] - 54 - 8 * klapp}Z`, WEISS, 4);
    /* Klavier: gelandete Teile, darüber die fliegenden */
    const stoss = f >= DA ? feder(f - DA, 5, 0.9, 5) : 0, fertig_ = 14 + 2.9 * TEILE_.length + 28;
    let steht = "", fliegt = "", haufen = "", vorne = "";
    if (f > zeit(8) + 30) steht += kiste(T0 + 2, -292, N * TB - 4, 72, INK, 0);
    const lage = TEILE_.map((q, i) => ({ q, i, t: f - zeit(i) }));
    for (const { q, i, t } of lage) {
      if (t < 0) continue;
      const ziel = [KX + q.c[0], KY + q.c[1]], oben = [ziel[0] * 0.86 + KX * 0.14 + 90 * (zufall(i) - 0.5), Math.min(ziel[1] - 150, 470) - 120 * zufall(i + 40)], an = 19;
      if (t >= 30) steht += q.svg;
      else if (t > 20) { const u = haus((t - 20) / 10), k = mische(0.14, 1, u), p = punkt([oben[0], oben[1] - 40], ziel, u ** 1.4); fliegt += gedreht(p[0], p[1], 220 * (1 - u) * (i % 2 ? 1 : -1), bei(-q.c[0], -q.c[1], q.svg), k); }
      // der Umschlag: hinaus, hinauf, auf, leer hinunter
      const am = [KX - 430 + 720 * zufall(i * 7 + 3), KY + 40 + 56 * zufall(i + 13)], dreh_ = 30 * (zufall(i + 5) - 0.5);
      if (t < an) { const u = t / an, p = flug(1 - (1 - u) ** 1.5, SCHLITZ, oben, 150 + 120 * zufall(i + 9)), k = Math.min(1, 0.35 + t / 7); vorne += gedreht(p[0], p[1], mische(0, 360 * (i % 3 ? 1 : -1) + dreh_ * 0.4, u), umschlag(0), k, k * Math.min(1, 0.2 + t / 5)); }
      else { const v = fall(t, an + 9, 17), p = [mische(oben[0], am[0], Math.min(1, lin(t, an + 9, 17))), mische(oben[1], am[1], v)], st = gedreht(p[0], p[1], dreh_ * (1 + 2 * Math.sin(Math.PI * Math.min(1, v)) * (v < 1 ? 1 : 0)), umschlag(sanft(lin(t, an - 3, 5))), 1, mische(1, 0.62, v)); if (t >= an + 26) haufen += st; else vorne += st; }
    }
    /* Gesicht: Die Tasten sind die Zähne */
    const g = GESICHT.mime({ da: 0, auf: 0 }, [[126, 10, ["froh", { da: 1 }]], [146, 7, ["staunt", { bx: 0.5, by: 1 }]], [160, 8, ["traurig", { bx: 0.9, by: 0.2 }]], [178, 6, ["traurig", { bx: 0.95, by: -0.2 }]], [POST + 3, 6, ["staunt", { bx: -1, by: -0.3 }]], [POST + 28, 8, ["staunt", { bx: 0.2, by: 0.7 }]], [DA + 4, 8, ["lacht", { bx: 0, by: 0 }]]], 3)(f);
    const lach = sanft(lin(f, 128, 8)) * (1 - 0.8 * sanft(lin(f, 146, 8))) + 0.8 * sanft(lin(f, DA + 3, 6));
    let klavier = steht;
    if (f > 126) { /* beim Lächeln hebt sich die Reihe der Tasten an den Enden */
      const dy = i => r1(-26 * lach * ((tx(i) + TB / 2) / 260) ** 2 + 5 * lach); klavier += kiste(T0 - 2, -300, N * TB + 4, 84, INK, 0); for (let i = 0; i < N; i++) if (i !== LUECKE || f >= DA) klavier += bei(0, dy(i), taste(i, i === LUECKE ? GRUEN : WEISS));
      for (let i = 0; i < N - 1; i++) if (![2, 6, 9, 13].includes(i % 14) && i !== LUECKE - 1) klavier += kiste(tx(i + 1) - 10, -292 + (dy(i) + dy(i + 1)) / 2, 20, 40, INK, 2); }
    if (f > 126) klavier += GESICHT.miene(0, -386, 1.75, { ...g, mb: 0 }, { raster: "p106k" }) + strich(`M-288,-262Q-292,${r1(-262 - 26 * lach)} -276,${r1(-268 - 30 * lach)}M288,-262Q292,${r1(-262 - 26 * lach)} 276,${r1(-268 - 30 * lach)}`, 6, WEISS);
    s += gedreht(KX, KY, stoss * 0.25, steht) + fliegt + (f > 126 ? gedreht(KX, KY, stoss * 0.25, klavier.slice(steht.length)) : "") + haufen;
    /* Figur */
    const loch = [KX + tx(LUECKE) + TB / 2 + 10, KY - 236];
    const p = spiel(f, { wer: "dutt", x: FX, y: YF, g: G, blick: 285, saat: 3, arme: [{}, {}] }, [
      [30, 8, { arme: [{ winkel: [38, 88], hand: "offen" }, { winkel: [38, 88], hand: "offen" }], lehne: -5 }], [96, 10, { arme: HAENGT, lehne: 0 }], [118, "geh", KX + 390, { dauer: 24 }],
      [150, 8, { ...MENSCH.beuge(0.34, 0.6) }], [172, 9, { huefte: [0, 0], lehne: 0, kruemme: 0, kopf: undefined, blick: 330, arme: ZUCKT }], [190, 9, { blick: 280, arme: HAENGT }]]);
    Object.assign(p, miene(f, [[0, "ruhig"], [22, "staunt"], [100, "froh"], [148, "staunt"], [172, "ratlos"], [POST + 6, "staunt"], [DA + 2, "froh"]]));
    const z1 = sanft(lin(f, 150, 8)) * (1 - sanft(lin(f, 166, 7)));
    if (z1 > 0) p.arme[1] = greif([KX + 282, KY - 240], z1, { hand: "zeigen" }, {});
    if (f > DA + 6) { const j = sanft(lin(f, DA + 6, 8)); p.arme = MENSCH.freude(f - DA - 6, { blick: 280 }).arme || p.arme; p.arme = p.arme.map(a => ({ von: {}, nach: a, t: j })); }
    s += stelle(p).svg + vorne;
    /* die nächste Post */
    if (f >= POST) {
      const t = f - POST, ob = [KX + tx(LUECKE) + 18, KY - 590];
      if (t < 26) { const u = t / 26, q = flug(1 - (1 - u) ** 1.35, SCHLITZ, ob, 170), k = Math.min(1.25, 0.35 + t / 7); s += gedreht(q[0], q[1], -360 * u, umschlag(0), k, k * Math.min(1, 0.2 + t / 5)); }
      else { const v = fall(t, 48, 18), q = [ob[0] - 330 * sanft(lin(t, 38, 24)), mische(ob[1], KY + 92, v)], h = 6 * Math.sin(t * 0.35) * (1 - lin(t, 44, 4)), raus = sanft(lin(t, 32, 7)), ab = fall(t, 39, 7);
        if (t < 46) { const ty = mische(ob[1] - 6 + h, ob[1] - 100, raus) + (KY - ob[1] + 100 - 256) * ab, um = gedreht(q[0], q[1] + h, 0, umschlag(sanft(lin(t, 27, 5))), 1.25); const ta = bei(ob[0] - tx(LUECKE) - TB / 2, ty + 256, taste(LUECKE, GRUEN)); s += raus < 1 ? `<clipPath id="p106kc"><rect x="0" y="0" width="1920" height="${r1(q[1] + h - 38)}"/></clipPath>` + um + `<g clip-path="url(#p106kc)">${ta}</g>` : um + ta; }
        else s += gedreht(q[0], q[1], 24 * v, umschlag(1), 1.25, 1.25 * mische(1, 0.62, v)); }
    }
    s += schlag(f - DA, KX + tx(LUECKE) + 18, KY - 256, 62, 9, 0, PI2, 34, 6);
    return kamera(...kam, s);
  });
})();
/* ---- 1061 Bild in kleinen Wagen ------------------------------------------- */
const p106wagen = (() => {
  const T = 150, LX = 290, RX = 1640, MY = 540, K0 = 0.56, YS = [170, 315, 460, 605, 750, 895];
  /* Straßen: Stützpunkte je Wagen, der letzte dreht zwei Runden im Kreisel */
  const KREISEL = [1010, 800, 82], runde = Array.from({ length: 19 }, (_, i) => { const a = (165 + i * 45 - (i === 18 ? 10 : 0)) * Math.PI / 180; return [KREISEL[0] + KREISEL[2] * Math.cos(a), KREISEL[1] + KREISEL[2] * Math.sin(a)]; });
  const WEGE = [
    [[500, 170], [660, 140], [850, 88], [1120, 84], [1300, 150], [1420, 315]], [[500, 315], [650, 330], [760, 470], [900, 560], [1090, 520], [1230, 350], [1420, 170]], [[500, 460], [640, 450], [760, 300], [930, 220], [1130, 250], [1270, 400], [1420, 460]],
    [[500, 605], [650, 610], [800, 640], [1000, 600], [1180, 610], [1290, 720], [1420, 750]], [[500, 750], [610, 800], [690, 940], [880, 998], [1150, 996], [1320, 960], [1420, 895]], [[500, 895], [640, 890], [780, 868], ...runde, [1190, 850], [1310, 760], [1420, 605]]].map(p => {
    const l = [], q = i => p[klemme(i, 0, p.length - 1)]; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < 14; j++) { const t = j / 14, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; l.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } l.push(p[p.length - 1]);
    const s = [0]; for (let i = 1; i < l.length; i++) s.push(s[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return { l, s, lang: s[s.length - 1] }; });
  const wo = (w, u) => { const z = klemme(u) * w.lang; let i = 1; while (i < w.l.length - 1 && z > w.s[i]) i++; const t = (z - w.s[i - 1]) / (w.s[i] - w.s[i - 1] || 1), a = w.l[i - 1], b = w.l[i], c = w.l[Math.min(i + 3, w.l.length - 1)], d = w.l[Math.max(i - 4, 0)]; return [mische(a[0], b[0], t), mische(a[1], b[1], t), Math.atan2(c[1] - d[1], c[0] - d[0]) * 180 / Math.PI]; };
  /* Teil i: Spalte, Zeile; an: Abfahrt, n: Dauer der Fahrt. Die Ankunft folgt keiner Ordnung */
  const FAHRT = [{ weg: 1, an: 52, n: 92 }, { weg: 0, an: 48, n: 62 }, { weg: 3, an: 46, n: 70 }, { weg: 2, an: 78, n: 92 }, { weg: 4, an: 46, n: 88 }, { weg: 5, an: 54, n: 156 }];
  const platz = (i, x, luft = 0) => [x + ((i % 2) - 0.5) * (T + luft), MY + (Math.floor(i / 2) - 1) * (T + luft)];
  const ziffer = (t, x, y, g, farbe = INK) => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${farbe}">${t}</text>`;
  const stadt = R => {
    const alle = WEGE.flatMap(w => w.l); let s = "", d = WEGE.map(w => zieh(w.l)).join("") + "M430,170V895M1490,170V895"; 
    s += strich(d, 96) + strich(d, 86, WEISS) + `<path d="${WEGE.map(w => zieh(w.l)).join("")}" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="16 20"/>` + ring(KREISEL[0], KREISEL[1], 36, WEISS, 5) + strich(`M${KREISEL[0] - 16},${KREISEL[1] + 6}q16,-26 32,0M${KREISEL[0] - 8},${KREISEL[1] + 14}q10,-14 20,0`, 3.5);
    // Dächer und Bäume, wo keine Straße liegt
    let n = 0; for (let y = 40; y < 1080; y += 34) for (let x = 545; x < 1400; x += 38) { const h = Math.min(...alle.map(q => Math.hypot(q[0] - x, q[1] - y))); if (h < 74) continue; const z = zufall(x * 0.7 + y * 1.3); if (h > 90 && z > 0.12 && !S_.some(q => Math.abs(q[0] - x) < 112 && Math.abs(q[1] - y) < 88)) { S_.push([x, y]); const b = 82 + 16 * zufall(n), t = 58 + 12 * zufall(n + 7), dk = n % 5 === 2; s += kiste(x - b / 2, y - t / 2, b, t, dk ? INK : WEISS, 4.5) + (dk ? strich(`M${r1(x - b / 2 + 8)},${y}H${r1(x + b / 2 - 8)}`, 3, WEISS) : strich(`M${r1(x - b / 2)},${y}H${r1(x + b / 2)}`, 3.5) + kiste(x - b / 2 + 14, y - t / 2 + 8, 14, 12, INK, 0) + (n % 2 ? ohne(x - b / 2 + 3, y + 2, b - 6, t / 2 - 4, R) : "")); n++; } }
    for (let y = 40; y < 1080; y += 40) for (let x = 540; x < 1400; x += 44) { if (Math.min(...alle.map(q => Math.hypot(q[0] - x, q[1] - y))) < 72 || S_.some(q => Math.abs(q[0] - x) < 78 && Math.abs(q[1] - y) < 62) || zufall(x + y * 3) < 0.4) continue; s += ring(x, y, 17, WEISS, 4) + strich(`M${x - 8},${y + 3}q0,-10 9,-11M${x + 2},${y + 8}q6,-1 7,-7`, 3); }
    return s;
  }, S_ = [];
  const rahmen = (x, voll) => { const b = T * 2 + 24, h = T * 3 + 24; return kiste(x - b / 2 - 22, MY - h / 2 - 22, b + 44, h + 44, INK, 5) + kiste(x - b / 2, MY - h / 2, b, h, WEISS, 4) + strich(`M${x - b / 2 - 22},${MY - h / 2 - 22}l22,22M${x + b / 2 + 22},${MY - h / 2 - 22}l-22,22M${x - b / 2 - 22},${MY + h / 2 + 22}l22,-22M${x + b / 2 + 22},${MY + h / 2 + 22}l-22,-22`, 3, WEISS); };
  /* Bildnis: 300 × 450 um (0, 0) */
  const bildnis = (R, m) => { const o = ohne(-T, -T * 1.5, 2 * T, 3 * T, R); return o + stelle({ wer: "strohhut", x: 0, y: 720, g: 7.7, blick: 0, strich: 7, arme: [{}, {}], ...m }).svg + bei(58, -92, ring(0, 0, 0.01, INK, 0) + [0, 1, 2, 3, 4].map(i => { const a = i * PI2 / 5 - 1.57; return ring(17 * Math.cos(a), 17 * Math.sin(a), 12, GRUEN, 4); }).join("") + ring(0, 0, 9, WEISS, 4)); };
  const teil_ = (i, x, y, k, w, bild, rand = 5) => { const c = [((i % 2) - 0.5) * T, (Math.floor(i / 2) - 1) * T]; return gedreht(x, y, w, `<clipPath id="p106w${i}"><rect x="${-T / 2}" y="${-T / 2}" width="${T}" height="${T}"/></clipPath><g clip-path="url(#p106w${i})">${bei(-c[0], -c[1], bild)}</g>` + (rand ? `<rect x="${-T / 2}" y="${-T / 2}" width="${T}" height="${T}" fill="none" stroke="${INK}" stroke-width="${r1(rand / k * Math.min(1, k * 1.2))}"/>` : ""), k); };
  const wagen = nr => [[-34, -46], [30, -46], [-34, 38], [30, 38]].map(([a, b]) => kiste(a - 11, b, 26, 9, INK, 3)).join("") + kiste(-66, -40, 132, 80, INK, 4) + kiste(38, -34, 40, 68, WEISS, 4.5) + strich("M66,-26V26", 6);
  return film("p106w", 262, function (f, R, S) {
    if (!S.s) { S_.length = 0; S.s = stadt(R); }
    const da = i => FAHRT[i].an + FAHRT[i].n + 8, ganz_ = da(5) + 9;
    const kam = lauf(f, [[0, [420, 540, 1.75]], [22, [430, 540, 1.7]], [62, [900, 540, 1.04]], [128, [1000, 540, 1.04]], [176, [1080, 700, 1.5]], [206, [1330, 640, 1.42]], [234, [1560, 540, 1.75]], [261, [1570, 540, 1.78]]]); sicht(kam[2]);
    let s = S.s + rahmen(LX) + rahmen(RX);
    // leere Plätze mit Nummern
    for (let i = 0; i < 6; i++) { const [x, y] = platz(i, RX); if (f < da(i) + 9) s += kiste(x - T / 2, y - T / 2, T, T, WEISS, 3) + ziffer(i + 1, x, y, 64); const [a, b] = platz(i, LX); if (f > 26) s += kiste(a - T / 2, b - T / 2, T, T, R, 3); }
    const froh = f > ganz_ + 4, bild = bildnis(R, { augen: froh ? "froh" : "punkt", mund: froh ? "lachen" : "ruhig", seh: f > 20 && f < 200 ? [0.6, 0] : [0, 0] });
    let bilder_ = "", autos = "";
    const spalt = 13 * sanft(lin(f, 14, 6));
    for (let i = 0; i < 6; i++) {
      const q = FAHRT[i], w = WEGE[q.weg], lad = 24 + i * 2, u = lin(f, q.an, q.n), v = fahrt(f, q.an, q.n, 0.12), [x, y, a] = f < q.an + 1 ? [...w.l[0], 0] : wo(w, v), parkt = haus(lin(f, 8 + i * 2, 16)), ax = f < q.an ? mische(500 - 0, x, 1) : x, ay = f < q.an ? mische(y < 540 ? -140 : 1240, y, parkt) : y, rich = f < q.an ? mische(y < 540 ? 90 : -90, 0, sanft(lin(f, 18 + i * 2, 6))) : f > q.an + q.n - 6 ? mische(a, 0, sanft(lin(f, q.an + q.n - 6, 6))) : a;
      const holp = u > 0 && u < 1 ? 1.4 * Math.sin(f * 1.9 + i) : 0, bett = [ax - 14 * Math.cos(rich * Math.PI / 180), ay - 14 * Math.sin(rich * Math.PI / 180)];
      autos += gedreht(ax, ay + holp, rich, wagen(i)) + ziffer(i + 1, ax + 48 * Math.cos(rich * Math.PI / 180) , ay + holp + 48 * Math.sin(rich * Math.PI / 180), 32);
      const los = platz(i, LX, spalt), t1 = haus(lin(f, lad, 14)), t2 = lin(f, da(i), 10), ziel = platz(i, RX);
      if (f < q.an) { const p = punkt(los, bett, t1); bilder_ += teil_(i, p[0], p[1] - 50 * Math.sin(Math.PI * t1), mische(1, K0, t1), 0, bild, f < 14 ? 0 : 5); }
      else if (t2 <= 0) autos += teil_(i, bett[0], bett[1] + holp, K0, rich, bild);
      else { const e = haus(t2), p = punkt(bett, ziel, e); bilder_ += teil_(i, p[0], p[1] - 60 * Math.sin(Math.PI * e), mische(K0, 1, e) + 0.05 * Math.sin(Math.PI * klemme(t2)), 0, bild, f >= ganz_ ? 0 : 5); }
    }
    if (f < 14 || f >= ganz_) bilder_ = `<clipPath id="p106wg"><rect x="${-T}" y="${-1.5 * T}" width="${2 * T}" height="${3 * T}"/></clipPath>` + bei(f < 14 ? LX : RX, MY, `<g clip-path="url(#p106wg)">${bild}</g>`);
    s += autos + bilder_;
    if (f >= ganz_) s += schlag(f - ganz_, RX, MY, 300, 14, 0, PI2, 40, 7);
    return kamera(...kam, s);
  });
})();
/* ---- 1062 Beule unter dem Teppich ----------------------------------------- */
const p106teppich = (() => {
  const G = 3.5, V = 934, T = 132, L0 = 330, L1 = 1610, REIN = 30, UNTER = 66, RAUS = 196, WEG_ = 226;
  const glocke = (x, b, s) => Math.exp(-(((x - b) / s) ** 2));
  /* Ort der Beule: kriecht in Zügen, die Höhe atmet mit */
  const ort = f => { const u = lin(f, UNTER, RAUS - UNTER), t = u * 9; return mische(L0 + 70, L1 - 70, (Math.floor(t) + sanft(ganz(t, 1) * 1.15)) / 9 * 0.5 + u * 0.5); };
  const hoch = f => (f < UNTER - 10 || f > RAUS + 12) ? 0 : 152 * sanft(lin(f, UNTER - 10, 14)) * (1 - sanft(lin(f, RAUS - 2, 12))) * (0.92 + 0.08 * Math.cos(ganz(lin(f, UNTER, RAUS - UNTER) * 9, 1) * PI2));
  const hoehe = f => { const b = ort(f), A = hoch(f); return x => A * (0.82 * glocke(x, b - 22, 118) + 0.36 * glocke(x, b + 74, 62)); };
  /* Ende, das jemand anhebt: links zum Hineinkriechen, rechts zum Herauskommen */
  const kante = f => { const a = 212 * sanft(lin(f, REIN + 6, 12)) * (1 - sanft(lin(f, UNTER + 1, 13))), b = 205 * sanft(lin(f, RAUS - 8, 12)) * (1 - fall(f, WEG_ - 6, 9)); return x => a * Math.exp(-Math.max(0, x - L0) / 96) + b * Math.exp(-Math.max(0, L1 - x) / 96); };
  const teppich = (f, R) => {
    const h = hoehe(f), k = kante(f), y = (x, z) => V - T * z - k(x) - h(x) * Math.sin(Math.PI * Math.min(1, z * 1.02 + 0.02)) ** 0.8, X = []; for (let x = L0; x <= L1; x += 10) X.push(x);
    const Z = Array.from({ length: 21 }, (_, i) => i / 20), min = X.map(x => { let m = 1e9; return Z.map(z => m = Math.min(m, y(x, z))); }), grat = (x, z) => { const i = Math.round((x - L0) / 10); return min[klemme(i, 0, X.length - 1)][Math.floor(z * 20)]; };
    const vorn = X.map(x => [x, y(x, 0)]), oben = X.map((x, i) => [x, min[i][20]]);
    // unter dem angehobenen Rand ist es dunkel
    let dunkel = ""; if (k(L0) > 3) { const p = X.filter(x => x < L0 + 420); dunkel += form(zieh([[L0, V], ...p.map(x => [x, y(x, 0)]), [L0 + 420, V]]) + "Z", INK, 3); } if (k(L1) > 3) { const p = X.filter(x => x > L1 - 420); dunkel += form(zieh([[L1 - 420, V], ...p.map(x => [x, y(x, 0)]), [L1, V]]) + "Z", INK, 3); }
    let s = `<path d="${zieh([...vorn, ...oben.slice().reverse()])}Z" fill="${R}" stroke="${INK}" stroke-width="${r1(5 * Q)}" stroke-linejoin="round"/>`;
    const linie = z => { let d = "", an = false; X.forEach(x => { const v = y(x, z); if (v <= grat(x, z) + 1.5) { d += (an ? "L" : "M") + r1(x) + "," + r1(v); an = true; } else an = false; }); return strich(d, 3.5); };
    s += linie(0.12) + linie(0.88);
    for (let m = L0 + 64; m < L1 - 30; m += 96) { const e = [[m - 38, 0.5], [m, 0.24], [m + 38, 0.5], [m, 0.76]], p = []; e.forEach((a, i) => { const b = e[(i + 1) % 4]; for (let j = 0; j < 6; j++) { const x = mische(a[0], b[0], j / 6), z = mische(a[1], b[1], j / 6); p.push([x, Math.min(y(x, z), y(x, z) > grat(x, z) ? grat(x, z) : 1e9)]); } }); s += `<path d="${zieh(p)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(3 * Q)}" stroke-linejoin="round"/>`; }
    // Fransen
    let fr = ""; for (let i = 0; i <= 8; i++) { const z = i / 8; fr += `M${L0},${r1(y(L0, z))}l-24,${r1(5 + 0.06 * k(L0))}M${L1},${r1(y(L1, z))}l24,${r1(5 + 0.06 * k(L1))}`; } return [dunkel, s + strich(fr, 4), h];
  };
  const mappe = (x, y, w = 0) => gedreht(x, y, w, kiste(-46, 0, 92, 62, INK, 4) + strich("M-46,24H46", 3.5, WEISS) + strich("M-16,0V-14H16V0", 5) + kiste(-9, 17, 18, 15, GRUEN, 3));
  const raum = R => {
    let s = steg(-60, 1980, 760, 1000, 60, 24);
    // Theke, Regal, Fenster, Lampen
    s += kiste(560, 150, 330, 250, WEISS, 5) + strich("M725,150V400M560,262H890", 4) + kiste(540, 400, 370, 18, WEISS, 5) + NATUR.wolke(660, 232, 110, { strich: 3.5 });
    s += kiste(1130, 210, 330, 14, INK, 2) + kiste(1130, 330, 330, 14, INK, 2) + [1160, 1222, 1284, 1346, 1408].map((x, i) => i % 2 ? form(`M${x - 18},210V178H${x + 18}V210Z`, WEISS, 4) + strich(`M${x + 18},186q16,0 14,10q-2,10 -14,8`, 4) : form(`M${x - 13},210V170L${x - 7},158V146H${x + 7}V158L${x + 13},170V210Z`, i ? WEISS : INK, 4)).join("") + [1168, 1240, 1312, 1392].map(x => kiste(x - 24, 288, 48, 42, WEISS, 4) + strich(`M${x - 24},302H${x + 24}`, 3.5)).join("");
    s += kiste(1700, 330, 190, 432, WEISS, 5) + kiste(1718, 348, 154, 414, INK, 4) + kiste(80, 210, 150, 190, WEISS, 5) + strich("M106,360L144,300L170,334L190,312L208,360Z", 4) + ring(176, 262, 14, WEISS, 4);
    return s;
  };
  const lampe = (x, w) => gedreht(x, -30, w, strich("M0,0V210", 5) + form("M-70,270Q-66,210 0,206Q66,210 70,270Z", INK, 4) + form("M-24,270Q0,296 24,270Z", WEISS, 4));
  return film("p106t", 268, function (f, R, S) {
    if (!S.r) S.r = raum(R);
    const kam = lauf(f, [[0, [300, 690, 1.62]], [30, [330, 690, 1.58]], [74, [760, 600, 1.12]], [110, [960, 610, 1.3]], [150, [1010, 610, 1.32]], [186, [1330, 600, 1.12]], [226, [1420, 650, 1.36]], [267, [1300, 610, 1.12]]]); sicht(kam[2]);
    const [dunkel, tep, h] = teppich(f, R), b = ort(f), A = hoch(f);
    let s = S.r + lampe(960, feder(f - 126, 3, 0.35, 14));
    /* Wer hinein- und wieder herausgeht */
    const wer = "fedora", hinein = f < UNTER + 6, y0 = V - 44;
    let C = "";
    if (hinein) {
      const u = sanft(lin(f, REIN - 4, 12)), w = lin(f, REIN + 14, 26);
      let p = spiel(f, { wer, x: 128, y: y0, g: G, blick: 40, saat: 5, arme: [{}, {}] }, [[8, 7, { blick: 320 }], [20, 8, { blick: 90 }]]);
      if (w > 0) { const g0 = MENSCH.gang(f, { von: 128, bis: 470, y: y0, ab: REIN + 14, g: G, schritt: 15, takt: 5, blick: 90 }); p = { ...p, x: g0.x, beine: g0.beine }; }
      const be = MENSCH.beuge(u, 0.9 + 0.35 * w); if (u > 0) { Object.assign(p, be); p.huefte = [be.huefte[0], be.huefte[1] + 5 * w]; }
      Object.assign(p, miene(f, [[0, "ernst"], [REIN, "muehe"]])); const [hx, hy] = [L0 - 4, V - T * 0.4 - kante(f)(L0)];
      const an = sanft(lin(f, REIN, 7)), traeg = koerperpunkt(p, 0, 7, 25);
      p.arme = [{ zu: u > 0 ? [mische(traeg[0], p.x + 22 * G, u), mische(traeg[1], y0 - 32 * G, u)] : traeg, hand: "faust" }, an > 0 ? greif([hx + 6, hy + 6], an, { hand: "faust" }, {}) : {}];
      const q = stelle(p); C = (f < 39 ? stelle({ ...p, vorn: mappe(q.haende[0][0], q.haende[0][1] + 12) }).svg : "") || `<clipPath id="p106tl"><path d="M-400,-200H${L0 + 2}V1300H-400Z"/></clipPath><g clip-path="url(#p106tl)">${stelle({ ...p, vorn: mappe(q.haende[0][0], q.haende[0][1] + 12) }).svg}</g>`;
    }
    if (f >= RAUS - 6) {
      const w = lin(f, RAUS, 24), u = 1 - sanft(lin(f, RAUS + 10, 20)), g0 = MENSCH.gang(f, { von: 1500, bis: 1742, y: y0, ab: RAUS - 6, g: G, schritt: 16, takt: 6, blick: 90 });
      let p = { wer, g: G, y: y0, x: g0.x, blick: 90, beine: g0.beine, saat: 5, lid: MENSCH.lid(f, 5), arme: g0.arme.map(q => ({ ...q })) };
      if (f >= WEG_ + 2) p = spiel(f, { wer, x: 1742, y: y0, g: G, blick: 90, saat: 5, arme: [{}, {}] }, [[WEG_ + 2, 10, { blick: 330 }]]);
      const be = MENSCH.beuge(u, 1.1); if (u > 0) Object.assign(p, be, { huefte: [be.huefte[0], be.huefte[1] + 4 * u] });
      Object.assign(p, miene(f, [[0, "muehe"], [WEG_, "ernst"], [WEG_ + 22, "froh"]]));
      const traeg = koerperpunkt(p, f >= WEG_ + 2 ? -17 : 0, f >= WEG_ + 2 ? 3 : 8, 25), hutZu = sanft(lin(f, WEG_ + 14, 8)) * (1 - sanft(lin(f, WEG_ + 30, 8)));
      const kp = stelle({ ...p, ding: "@@" }).kopf; p.arme[0] = { zu: u > 0 ? [mische(traeg[0], p.x + 20 * G, u), mische(traeg[1], y0 - 30 * G, u)] : traeg, hand: "faust" }; if (hutZu > 0) p.arme[1] = greif([kp[0] + 13 * G, kp[1] - 7 * G], hutZu, { hand: "faust" }, {});
      const q = stelle(p); C = `<clipPath id="p106tr"><path d="M2400,-200H${L1 - 2}V1300H2400Z"/></clipPath><g clip-path="url(#p106tr)">${stelle({ ...p, vorn: mappe(q.haende[0][0], q.haende[0][1] + 12) }).svg}</g>`;
    }
    s += dunkel + (f < 39 ? tep + C : C + tep);
    /* Kaffeetisch: Hocker und Tisch reiten über die Beule, niemand unterbricht den Schluck */
    const reit = (x, breit) => { const a = h(x - breit), c = h(x + breit), m = Math.max((a + c) / 2, h(x) * 0.94); return [m, Math.atan2(a - c, 2 * breit) * 180 / Math.PI * 0.55]; };
    const Y = V - 58, gast = (x, blick, wer_, takt, saat) => {
      const [m, w] = reit(x, 40), f_ = blick < 180 ? 1 : -1, sy = Y - 16 * G, tr = 0.5 - 0.5 * Math.cos(PI2 * klemme(ganz(f + takt, 74) / 34, 0, 1)), u = sanft(tr);
      const p = { wer: wer_, x, y: Y, g: G, blick, sitz: [x, sy], beine: [0, 1].map(i => ({ fuss: [x + f_ * (15 + 3 * i) * G, Y + (i ? -4 : 2)], winkel: 0 })), augen: u > 0.5 ? "froh" : "punkt", mund: "ruhig", lid: MENSCH.lid(f, saat), arme: [{}, {}], kopf: { neig: -9 * u } };
      const k = stelle({ ...p, ding: "@@" }).kopf, unten = [x + f_ * 24 * G, sy - 26 * G], mund = [k[0] + f_ * 17.5 * G, k[1] + 5.5 * G], t = punkt(unten, mund, u), nah = blick < 180 ? 0 : 1;
      p.arme[nah] = { zu: [t[0] + f_ * 1.5 * G, t[1] + 2 * G], hand: "faust", haelt: true }; p.arme[1 - nah] = { zu: [x + f_ * 15 * G, sy - 7 * G] };
      p.ding = gedreht(t[0], t[1], -f_ * 34 * u, form("M-20,-22H20L15,18H-15Z", WEISS, 4.5) + strich(f_ > 0 ? "M-19,-14q-17,2 -13,14q3,9 16,8" : "M19,-14q17,2 13,14q-3,9 -16,8", 4.5));
      const hocker = kiste(x - 40, sy + 4, 80, 14, WEISS, 5) + strich(`M${x - 30},${sy + 18}L${x - 36},${Y}M${x + 30},${sy + 18}L${x + 36},${Y}M${x - 33},${sy + 36}H${x + 33}`, 5);
      return gedreht(x, Y - m, w, bei(-x, -Y, hocker + stelle(p).svg));
    };
    const [mt, wt] = reit(960, 70), kanne = bei(0, -150, form("M-26,0L-34,-52Q-30,-74 0,-76Q30,-74 34,-52L26,0Z", WEISS, 4.5) + strich("M33,-50q26,0 20,24q-4,16 -24,16M-33,-44q-22,-6 -28,-24", 5) + kiste(-7, -88, 14, 12, INK, 2));
    const dampf = [0, 1].map(i => { const t = ganz(f / 40 + i * 0.5, 1); return strich(`M${-54 + 4 * Math.sin(t * 6)},${r1(-226 - 60 * t)}q10,-10 0,-20q-10,-10 0,-20`, 3.5 * Math.sin(Math.PI * t)); }).join("");
    s += gast(724, 90, "bob-mit-pony", 30, 2) + gast(1196, 270, "runde-brille", 2, 7) + gedreht(960, Y - mt + 4, wt, strich("M0,0V-140", 9) + form("M-54,0Q0,-20 54,0Z", INK, 4) + kiste(-104, -150, 208, 16, INK, 4) + kanne + dampf);
    return kamera(...kam, s);
  });
})();
/* ---- 1063 Stofftunnel über den Platz -------------------------------------- */
const p106tunnel = (() => {
  const R_ = 104, G = 3.1, BODEN = 878, EIN = [330, BODEN - R_], AUS = [1540, BODEN - R_], REIN = 26, INNEN = 82, RAUS = 172;
  const WEG_ = (() => { const p = [EIN, [480, 776], [640, 742], [800, 662], [960, 632], [1110, 676], [1250, 748], [1390, 776], AUS], l = []; const q = i => p[klemme(i, 0, p.length - 1)];
    for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < 12; j++) { const t = j / 12, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; l.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } l.push(AUS); return l; })();
  const quer = i => { const a = WEG_[Math.max(i - 1, 0)], b = WEG_[Math.min(i + 1, WEG_.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  /* Hülle aus Ringen: Rippen sind Reifen im Stoff, dazwischen fällt er etwas ein */
  const tunnel = (f, R, luft) => {
    const n = WEG_.length - 1, rad = i => R_ * (0.955 + 0.045 * Math.cos(i / 4 * PI2)) * (1 + 0.02 * Math.sin(f * 0.07 + i * 0.4) * luft), rand = (i, s) => { const [x, y] = WEG_[i], [a, b] = quer(i), r = rad(i) * s; return [x - b * r, y + a * r]; };
    let s = "";
    for (let i = 0; i < n; i += 4) { const ob = [], un = []; for (let j = i; j <= i + 4; j++) { ob.push(rand(j, -1)); un.push(rand(j, 1)); } const bo = (j, a, b) => { const [tx, ty] = quer(j), w = 40; return `C${ecken([[a[0] + tx * w, a[1] + ty * w], [b[0] + tx * w, b[1] + ty * w], b])}`; };
      s += `<path d="${zieh(ob)}${bo(i + 4, ob[4], un[4])}${un.slice(0, 4).reverse().map(q => "L" + ecken([q])).join("")}${bo(i, un[0], ob[0])}Z" fill="${i / 4 % 2 ? R : WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}" stroke-linejoin="round"/>`; }
    return s;
  };
  const mund = (p, r = R_) => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${r1(r * 0.4)}" ry="${r}" fill="${INK}" stroke="${INK}" stroke-width="${r1(6 * Q)}"/><ellipse cx="${p[0]}" cy="${p[1]}" rx="${r1(r * 0.4 + 6)}" ry="${r + 5}" fill="none" stroke="${INK}" stroke-width="${r1(5 * Q)}"/><ellipse cx="${p[0]}" cy="${p[1]}" rx="${r1(r * 0.4 + 1)}" ry="${r}" fill="none" stroke="${WEISS}" stroke-width="${r1(5 * Q)}"/>`;
  const mappe = (x, y, w = 0, k = 1) => gedreht(x, y, w, kiste(-44, 0, 88, 60, INK, 4) + strich("M-44,24H44", 3.5, WEISS) + strich("M-15,0V-13H15V0", 5) + kiste(-9, 17, 18, 15, GRUEN, 3), k);
  const platz = R => {
    let s = steg(20, 1900, 520, 990, 70, 22);
    const haus_ = (x, b, h, n, dach) => { let t = kiste(x, 546 - h, b, h, WEISS, 5); if (dach) t += eck([[x - 14, 546 - h], [x + b / 2, 546 - h - 92], [x + b + 14, 546 - h]], INK, 5); else t += kiste(x - 12, 546 - h - 20, b + 24, 22, WEISS, 5); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const a = x + b * (i + 0.5) / n; t += kiste(a - 21, 546 - h + 34 + j * 88, 42, 58, (i + j) % 3 === 1 ? R : WEISS, 3.5) + strich(`M${a},${546 - h + 34 + j * 88}v58`, 3); } return t; };
    s += haus_(120, 280, 330, 3, 1) + haus_(420, 230, 270, 2, 0) + haus_(670, 330, 380, 4, 0) + haus_(1024, 230, 290, 2, 1) + haus_(1276, 300, 350, 3, 0) + haus_(1596, 220, 280, 2, 1);
    // Läden im Erdgeschoss: Markisen und Türen
    for (const [x, b] of [[142, 150], [700, 180], [1300, 170]]) { let m = ""; const n = 6; for (let i = 0; i < n; i++) m += form(`M${x + b * i / n},432H${x + b * (i + 1) / n}L${x - 12 + (b + 24) * (i + 1) / n},470q${-(b + 24) / n / 2},16 ${-(b + 24) / n},0Z`, i % 2 ? INK : WEISS, 3.5); s += kiste(x, 470, b, 76, WEISS, 4) + m; }
    s += [340, 520, 940, 1130, 1510, 1700].map(x => kiste(x - 24, 460, 48, 86, x === 340 || x === 940 ? INK : WEISS, 4)).join("");
    // Laterne, Baum im Kübel
    s += strich("M560,600V330", 9) + kiste(536, 262, 48, 66, WEISS, 4.5) + eck([[528, 262], [560, 234], [592, 262]], INK, 4) + kiste(540, 594, 40, 14, INK, 3);
    s += strich("M1350,640V520", 10) + ring(1350, 440, 84, WEISS, 5) + strich("M1300,430q10,-34 44,-40M1372,476q26,-6 32,-32M1330,470q14,10 30,6", 3.5) + eck([[1306, 612], [1394, 612], [1382, 668], [1318, 668]], WEISS, 5);
    return s;
  };
  const brunnen = (f, R) => { let t = "", d = ""; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const u = ganz(f / 26 + i / 5, 1), x = 960 + s * 104 * u, y = 706 - 118 * u * (1.05 - u) * 1.6 + 118 * u * u; t += `M${r1(x)},${r1(y)}l${r1(s * 5)},${r1(-12 + 40 * u)}`; }
    d = kiste(944, 716, 32, 128, WEISS, 5) + form("M912,704H1008Q1000,738 960,740Q920,738 912,704Z", WEISS, 5);
    return `<ellipse cx="960" cy="848" rx="170" ry="40" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/><ellipse cx="960" cy="848" rx="150" ry="29" fill="${R}" stroke="${INK}" stroke-width="${r1(3.5 * Q)}"/>` + d + strich(t, 4.5) + form("M790,848C790,902 1130,902 1130,848V892C1130,952 790,952 790,892Z", WEISS, 5) + strich("M850,884V932M930,896V944M1010,894V942M1084,880V926", 3); };
  /* Blick aus dem Inneren: Reifen ziehen vorbei, vorn schiebt eine Hand die Tasche, die andere greift nach */
  const innen = (f, R, S) => {
    Q = 1; const n = f - INNEN, zug = n / 15, vor = (Math.floor(zug) + sanft(ganz(zug, 1) * 1.3)) * 1.25, kurve_ = d => [230 * Math.sin((vor + d) * 0.52 + 0.4), -70 * Math.sin((vor + d) * 0.4)];
    const c0 = kurve_(0), ORT = d => { const k = 1 / (0.42 + d * 0.42), c = kurve_(d); return [960 + (c[0] - c0[0]) * Math.min(k, 1.2) * 1.15, 500 + (c[1] - c0[1]) * Math.min(k, 1.2), 480 * k]; };
    const endeAn = 7.9, rest = endeAn - vor; let s = ohne(0, 0, W, H, WEISS), i0 = Math.floor(vor);
    for (let i = i0; i < i0 + 13; i++) { const d = i - vor; if (d < -0.75 || i > endeAn) continue; const [x, y, r] = ORT(Math.max(d, -0.8)); s += ring(x, y, Math.min(r, 3000), i % 2 ? R : WEISS, klemme(4 + r / 130, 4, 9)); if (d < 5) s += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r * 0.965)}" ry="${r1(r * 0.965)}" fill="none" stroke="${INK}" stroke-width="3"/>`; }
    if (rest < 12) { const [x, y, r] = ORT(Math.max(rest, -0.6)); s += `<clipPath id="p106ta"><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.92)}"/></clipPath>` + ring(x, y, r * 0.92, PAPIER, 7) + `<g clip-path="url(#p106ta)">${bei(x, y, kiste(-300, -300, 210, 330, WEISS, 9) + kiste(-250, -230, 60, 80, WEISS, 6) + kiste(-250, -90, 60, 118, INK, 6) + kiste(-60, -210, 400, 240, WEISS, 9) + [0, 110, 220].map(a => kiste(a - 20, -160, 56, 80, WEISS, 6)).join("") + kiste(-900, 30, 1800, 700, WEISS, 9), ` scale(${Math.round(r / 420 * 1e3) / 1e3})`)}</g>`; }
    const wipp = 14 * Math.sin(zug * Math.PI), h = (links, ph) => { const t = ganz(zug / 2 + ph, 1), auf = t < 0.5 ? 1 - sanft(t * 2) : sanft(t * 2 - 1), hoch = t < 0.5 ? 0 : 46 * Math.sin(Math.PI * (t * 2 - 1)); return [auf, hoch]; };
    const [a, ah] = h(true, 0), [b, bh] = h(false, 0.5);
    const T = [1050 + 10 * wipp / 14, 640 + 90 * (1 - b)];
    s += gedreht(T[0], T[1], -4 + 3 * Math.sin(zug * 3), `<g>${eck([[-150, 0], [150, 0], [172, 178], [-172, 178]], INK, 7) + strich("M-158,72H158", 7, WEISS) + strich("M-64,0V-40H64V0", 14) + kiste(-26, 50, 52, 46, GRUEN, 6)}</g>`, 0.94 + 0.12 * (1 - b));
    if (!S.hl) { S.hl = handZeichnen({ haltung: "flach", ansicht: "ruecken", links: true, g: 0.62, arm: 1500, strich: 7, dreh: 10 }).ganz; S.hr = handZeichnen({ haltung: "griff", ansicht: "ruecken", an: "griff", g: 0.56, arm: 1500, strich: 7, dreh: -26 }).ganz; }
    return s + bei(620 + 26 * (1 - a), 700 + 150 * (1 - a) - ah, S.hl, ` scale(${r1(100 * (0.82 + 0.26 * (1 - a))) / 100})`) + gedreht(T[0], T[1] - 38, 0, S.hr, 0.94 + 0.12 * (1 - b));
  };
  return film("p106n", 264, function (f, R, S) {
    if (f >= INNEN && f < RAUS) return innen(f, R, S);
    if (!S.p) { Q = 1; S.p = platz(R); }
    const kam = lauf(f, f < INNEN ? [[0, [960, 560, 1]], [18, [900, 565, 1.02]], [58, [400, 720, 1.95]], [66, [350, 762, 2.4]], [81, [EIN[0], EIN[1], 11]]] : [[RAUS, [AUS[0] + 40, 730, 2.5]], [196, [1600, 680, 1.9]], [220, [1560, 640, 1.55]], [252, [960, 555, 1.01]], [263, [960, 555, 1.01]]]); sicht(kam[2]);
    let s = S.p, hinten = "", vorn = "";
    const steht = BODEN - 10;
    if (f < INNEN) {
      const x0 = 168, u = sanft(lin(f, REIN + 2, 12)), w = lin(f, REIN + 12, 30);
      let p = spiel(f, { wer: "melone", x: x0, y: steht, g: G, blick: 30, saat: 4, arme: [{}, {}] }, [[6, 7, { blick: 320 }], [17, 8, { blick: 90 }]]);
      if (w > 0) { const g0 = MENSCH.gang(f, { von: x0, bis: 470, y: steht, ab: REIN + 12, g: G, schritt: 15, takt: 5, blick: 90 }); p = { ...p, x: g0.x, beine: g0.beine }; }
      const be = MENSCH.beuge(u, 1.15 + 0.2 * w); if (u > 0) Object.assign(p, be, { huefte: [be.huefte[0], be.huefte[1] + 5 * w] });
      Object.assign(p, miene(f, [[0, "ernst"], [REIN, "muehe"]]));
      const tr = koerperpunkt(p, p.blick > 80 && p.blick < 100 ? 0 : -17, 6, 25); p.arme = [{ zu: u > 0 ? [mische(tr[0], p.x + 66 * G, u), mische(tr[1], steht - 23 * G, u) - 5 * G * Math.sin(Math.PI * u)] : tr, hand: "faust" }, u > 0 ? greif([p.x + 42 * G, steht - 14 * G], u, { hand: "offen" }) : {}];
      const q = stelle(p); vorn = `<clipPath id="p106tl"><path d="M-400,-200H${EIN[0]}V${EIN[1] - R_}A${R_ * 0.4},${R_} 0 0 1 ${EIN[0]},${EIN[1] + R_}V1300H-400Z"/></clipPath><g clip-path="url(#p106tl)">${stelle({ ...p, vorn: mappe(q.haende[0][0], q.haende[0][1] + 11) }).svg}</g>`;
    } else {
      const u = 1 - sanft(lin(f, RAUS + 18, 18)), w = lin(f, RAUS, 34), g0 = MENSCH.gang(f, { von: 1440, bis: 1654, y: steht, ab: RAUS - 6, g: G, schritt: 15, takt: 6, blick: 90 }), DA = RAUS + 40;
      let p = { wer: "melone", g: G, y: steht, x: g0.x, blick: 90, beine: g0.beine, saat: 4, lid: MENSCH.lid(f, 4), arme: g0.arme.map(q => ({ ...q })) };
      if (f >= DA) p = spiel(f, { wer: "melone", x: 1654, y: steht, g: G, blick: 90, saat: 4, arme: [{}, {}] }, [[DA, 9, { blick: 40 }]]);
      const be = MENSCH.beuge(u, 1.3); if (u > 0) Object.assign(p, be, { huefte: [be.huefte[0], be.huefte[1] + 5 * u] });
      Object.assign(p, miene(f, [[0, "muehe"], [RAUS + 30, "ernst"], [DA + 12, "froh"]]));
      const tr = koerperpunkt(p, f >= DA ? -17 : 0, 6, 25), rad = Math.sin(lin(f, DA + 8, 14) * Math.PI * 3) * 5 * (1 - lin(f, DA + 8, 14)); p.arme[0] = { zu: u > 0 ? [mische(tr[0], p.x + 66 * G, u), mische(tr[1], steht - 23 * G, u) - 5 * G * Math.sin(Math.PI * u)] : tr, hand: "faust" };
      if (u > 0) p.arme[1] = greif([p.x + 30 * G, steht - 18 * G], u, { hand: "offen" }); else if (f >= DA + 6 && f < DA + 26) p.arme[1] = greif([p.x + 3 * G, steht - 44 * G + rad], sanft(lin(f, DA + 6, 6)) * (1 - sanft(lin(f, DA + 20, 6))), { hand: "offen" });
      const q = stelle(p); vorn = `<clipPath id="p106tr"><path d="M2400,-200H${AUS[0]}V${AUS[1] - R_}A${R_ * 0.4},${R_} 0 0 0 ${AUS[0]},${AUS[1] + R_}V1300H2400Z"/></clipPath><g clip-path="url(#p106tr)">${stelle({ ...p, vorn: mappe(q.haende[0][0], q.haende[0][1] + 11) }).svg}</g>`;
    }
    /* Passantin mit Eis: schlendert hinter dem Tunnel vorbei, später steht sie am Ausgang */
    const eis = (x, y) => gedreht(x, y, 0, form("M-9,-6L0,26L9,-6Z", WEISS, 3.5) + ring(0, -15, 13, WEISS, 4) + ring(0, -33, 11, INK, 3));
    { const steh = f >= RAUS, schl = steh && ganz(f - RAUS, 44) < 20 ? Math.sin(Math.PI * ganz(f - RAUS, 44) / 20) : 0, gx = f < INNEN ? 1010 + f * 2.3 : 1866;
      let p = { wer: "zwei-knoten", g: steh ? 3 : 2.5, x: gx, y: steh ? 850 : 640, blick: steh ? 270 : 90, lid: MENSCH.lid(f, 9), arme: [{}, {}] };
      if (!steh) { const g0 = MENSCH.gang(f, { von: 1010, bis: 1200, y: 640, ab: -4, g: 2.5, takt: 11, blick: 90 }); p = { ...p, x: g0.x, beine: g0.beine, arme: g0.arme.map(q => ({ ...q })) }; } else p.beine = fussstand(p.x, p.y, p.g, 270);
      Object.assign(p, steh ? miene(f, [[0, "ruhig"], [RAUS + 20, "staunt"], [RAUS + 44, "ruhig"]]) : MIENE.froh);
      const v = steh ? -1 : 1, z = [p.x + v * (22 - 3 * schl) * p.g, p.y - (52 + 9 * schl) * p.g]; p.arme[steh ? 1 : 0] = { zu: z, hand: "faust", haelt: true }; p.ding = eis(z[0], z[1] - 8);
      if (steh) vorn = stelle(p).svg + vorn; else hinten = stelle(p).svg; }
    s += hinten + tunnel(f, R, 1) + mund(EIN) + mund(AUS) + brunnen(f, R) + vorn;
    return kamera(...kam, s);
  });
})();
/* ---- 1064 Koffer durch viele Hände ---------------------------------------- */
const p106koffer = (() => {
  const TISCH = 800, HALB = 150, ZIEL = 2860, OFFEN = 222;
  const ort = f => lauf(f, [[0, [520, 560, 0]], [44, [520, 560, 0]], [60, [930, 560, 0]], [70, [930, 556, 0]], [92, [1560, 556, 0]], [128, [1560, 556, 0]], [138, [1700, 520, 0]], [150, [2160, 530, 0]], [170, [2160, 530, 0]], [186, [ZIEL, 600, 0]], [194, [ZIEL, TISCH - HALB, 0]]]);
  /* Neigung um den Griff: Schütteln, danach schwingt er bei jedem Halt etwas nach */
  const neig = f => 17 * Math.sin((f - 8) * 0.62) * sanft(lin(f, 8, 5)) * (1 - sanft(lin(f, 38, 8))) + (f < 62 ? 9 * Math.sin(Math.PI * lin(f, 44, 16)) : 0) + 8 * Math.sin(Math.PI * lin(f, 136, 16)) + feder(f - 152, -5, 0.6, 7) + 9 * Math.sin(Math.PI * lin(f, 170, 18));
  const RAD = Math.PI / 180, GRIFF = -HALB - 62;
  const kopfkarte = (x, y, w, h, dreh_, t = "") => gedreht(x, y, dreh_, kiste(-w / 2, -h, w, h, WEISS, 4) + t);
  /* Kartenhaus: drei Stockwerke aus schräg gestellten und liegenden Karten */
  const kartenhaus = (zitter = 0) => { const L = 74, a = 20, h = L * Math.cos(a * RAD), b = 2 * L * Math.sin(a * RAD) + 6; let s = ""; const lehn = (x, y, v, dk) => strich(`M${r1(x)},${r1(y)}L${r1(x + v * L * Math.sin(a * RAD))},${r1(y - h)}`, 12) + strich(`M${r1(x)},${r1(y)}L${r1(x + v * L * Math.sin(a * RAD))},${r1(y - h)}`, 5, WEISS);
    for (let e = 0; e < 3; e++) { const n = 3 - e, y = -e * (h + 9), w = (e + 1) * zitter; for (let i = 0; i < n; i++) { const m = (i - (n - 1) / 2) * b + w; s += lehn(m - b / 2 + 2, y, 1) + lehn(m + b / 2 - 2, y, -1); } if (n > 1) s += kiste(-(n - 1) * b / 2 - 12 + w, y - h - 8, (n - 1) * b + 24, 7, WEISS, 3); }
    return s; };
  /* Koffer um seine Mitte; auf: Klappe fällt nach vorn */
  const koffer = (R, auf, inhalt) => {
    const b = 230, h = HALB; let s = strich(`M-62,${-h}V${-h - 44}Q-62,${-h - 62} -44,${-h - 62}H44Q62,${-h - 62} 62,${-h - 44}V${-h}`, 26) + strich(`M-62,${-h}V${-h - 44}Q-62,${-h - 62} -44,${-h - 62}H44Q62,${-h - 62} 62,${-h - 44}V${-h}`, 15, WEISS);
    const zier = y => kiste(-150, -h, 34, 2 * h, WEISS, 4) + kiste(116, -h, 34, 2 * h, WEISS, 4) + [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => eck([[p * b, q * h], [p * (b - 44), q * h], [p * b, q * (h - 44)]], WEISS, 4)).join("");
    s += kiste(-b, -h, 2 * b, 2 * h, INK, 7);
    if (auf <= 0) return s + zier();
    s += kiste(-b + 14, -h + 14, 2 * b - 28, 2 * h - 28, WEISS, 5) + ohne(-b + 17, -h + 17, 2 * b - 34, 62, R) + bei(0, h - 16, inhalt);
    const t = Math.cos(Math.PI * Math.min(auf, 1) * 0.62);   // 1 zu, unter 0 liegt sie vorn
    if (Math.abs(t) > 0.02) s += `<g transform="translate(0 ${h}) scale(${r1((1 + 0.12 * auf) * 100) / 100} ${Math.round(t * 1e3) / 1e3}) translate(0 ${-h})">${kiste(-b, -h, 2 * b, 2 * h, t > 0 ? INK : WEISS, 7) + (t > 0 ? zier() : ohne(-b + 24, -h + 24, 2 * b - 48, 2 * h - 48, R))}</g>`;
    return s;
  };
  const schloss = (R, bügel, dreh_) => strich(`M-26,-8V-34Q-26,-62 0,-62Q26,-62 26,-34V${bügel > 0 ? -20 : -8}`, 17) + strich(`M-26,-8V-34Q-26,-62 0,-62Q26,-62 26,-34V${bügel > 0 ? -20 : -8}`, 7, WEISS);
  const koerper = dreh_ => kiste(-42, -12, 84, 74, WEISS, 6) + ring(0, 18, 11, INK, 2) + gedreht(0, 18, dreh_, form("M-6,0H6L9,28H-9Z", INK, 2));
  const schluessel = dreh_ => gedreht(0, 0, 0, `<g transform="scale(1 ${r1(Math.max(0.24, Math.abs(Math.cos(dreh_ * RAD))) * 100) / 100})">${form("M-4,-9H92V9H40V26H24V9H12V26H-4Z", GRUEN, 5) + ring(122, 0, 36, GRUEN, 5) + ring(126, 0, 15, PAPIER, 4)}</g>`);
  return film("p106k", 270, function (f, R, S) {
    if (!S.h) { const z = q => { const h = handZeichnen({ x: 0, y: 0, strich: 7, arm: 1500, ...q }); return h.ganz; };
      S.h = { griff: z({ haltung: "griff", ansicht: "ruecken", g: 0.62, dreh: 180 }), auf: z({ haltung: "offen", ansicht: "ruecken", g: 0.62, dreh: 180 }), traegt: (h => ({ hinten: h.ganz, vorn: h.vorn }))(handZeichnen({ x: 0, y: 0, strich: 7, arm: 1500, haltung: "offen", ansicht: "flaeche", g: 0.78, vor: ["daumen"] })), rohr: z({ haltung: "greift", ansicht: "seite", g: 0.62, dreh: -72, an: "zeigefinger" }), klopf: z({ haltung: "zeigt", ansicht: "ruecken", g: 0.58, dreh: -58, an: "zeigefinger" }), key: z({ haltung: "greift", ansicht: "seite", g: 0.62, dreh: -84, an: "zeigefinger" }) }; }
    const [x, y] = ort(f), w = neig(f), a = w * RAD, ruht = f > 194, gx = x + (f > 8 && f < 46 ? 34 * Math.sin((f - 8) * 0.62 + 0.5) * (1 - sanft(lin(f, 38, 8))) * sanft(lin(f, 8, 5)) : 0), gy = y + GRIFF;
    const kam = lauf(f, [[0, [560, 500, 1.42]], [36, [600, 500, 1.3]], [60, [930, 540, 1.2]], [92, [1600, 540, 1.3]], [112, [1650, 545, 1.5]], [132, [1690, 520, 1.2]], [150, [2170, 510, 1.32]], [166, [2210, 530, 1.46]], [188, [2830, 560, 1.12]], [210, [2900, 630, 1.75]], [236, [2885, 660, 1.42]], [258, [2870, 650, 1.62]]]); sicht(kam[2]);
    let s = "";
    // Pfosten zwischen den Stellen
    for (const p of [1210, 1890, 2510]) { let t = kiste(p - 20, -200, 40, 1500, WEISS, 5); for (let i = 0; i < 12; i++) t += eck([[p - 20, -160 + i * 124], [p + 20, -200 + i * 124], [p + 20, -138 + i * 124], [p - 20, -98 + i * 124]], INK, 3); s += t; }
    s += kiste(2440, TISCH, 1100, 34, WEISS, 6) + kiste(2520, TISCH + 34, 40, 500, WEISS, 6) + kiste(3330, TISCH + 34, 40, 500, WEISS, 6);
    const auf = sanft(lin(f, OFFEN, 16)), stk = f > OFFEN + 4 ? 9 * Math.sin((f - OFFEN) * 0.6) * Math.exp(-(f - OFFEN - 4) / 10) : 0;
    const inh = bei(0, 0, kartenhaus(stk), ' scale(1.12)');
    /* Hand von unten: der Koffer steht auf den Fingerspitzen */
    const trag = f < 52 || f > 150 ? 1 : f < 62 ? 1 - haus(lin(f, 50, 12)) : f < 130 ? 0 : sanft(lin(f, 130, 12)); const tx = f < 62 ? 930 : f < 130 ? x : 1560;
    if (trag < 1) s += bei(tx - 30, 556 + HALB + 66 + 720 * trag, S.h.traegt.hinten);
    const kippe = f > 194 ? 0 : w; s += gedreht(gx, gy, kippe, bei(0, -GRIFF, koffer(R, auf, inh))); if (trag < 1) s += bei(tx - 30, 556 + HALB + 66 + 720 * trag, S.h.traegt.vorn);
    /* Hand am Griff: erst A, dann D */
    const hand = (ab, bis, x0) => { if (f > bis + 16 || f < ab - 14) return ""; const kommt = 1 - haus(lin(f, ab - 14, 12)), geht = f > bis ? sanft(lin(f, bis + 2, 13)) : 0, los = kommt > 0 ? kommt : geht, px = f > bis ? ort(bis)[0] : f < ab ? ort(ab)[0] : gx, py = (f > bis ? ort(bis)[1] : f < ab ? ort(ab)[1] : y) + GRIFF; return gedreht(px, py + 30 - 700 * los, w * 0.35, f > ab - 4 && f <= bis ? S.h.griff : S.h.auf); };
    s += hand(-20, 62) + hand(130, 195);
    if (f > 10 && f < 40) { const n = ganz(f - 10, 5); if (n < 3) s += [-1, 1].map(v => strich(`M${r1(gx + v * 285)},${y - 60}q${v * 26},50 0,110M${r1(gx + v * 325)},${y - 30}q${v * 16},26 0,56`, 6)).join(""); }
    /* Schloss hängt vorn an der Lasche */
    if (f < OFFEN + 10) { const sp = lin(f, 212, 4), weg_ = f > 216 ? (f - 216) * (f - 216) * 2.4 : 0, sw = f > 194 ? 0 : -w * 0.9; if (weg_ < 700) s += gedreht(gx, gy, kippe, bei(0, -GRIFF - 20, kiste(-26, -84, 52, 44, WEISS, 5) + gedreht(0, -40, sw, bei(0, 40 + weg_, schloss(R, sp) + koerper(90 * sanft(lin(f, 203, 8)))) + strich("M-13,-22H13", 8)))); }
    /* Hörrohr */
    if (f > 86 && f < 134) { const u = haus(lin(f, 88, 12)) * (1 - sanft(lin(f, 118, 13))), px = mische(2560, x + 150, u), py = mische(300, y + 42, u), n = ganz(f - 100, 9);
      s += strich(`M${px + 40},${py}C${px + 200},${py + 170} ${px + 120},${py - 330} ${px + 460},${py - 240}S${px + 640},${py - 700} ${px + 700},${py - 900}`, 20) + strich(`M${px + 40},${py}C${px + 200},${py + 170} ${px + 120},${py - 330} ${px + 460},${py - 240}S${px + 640},${py - 700} ${px + 700},${py - 900}`, 9, WEISS) + bei(px + 62, py + 6, S.h.rohr) + ring(px, py, 58, WEISS, 6) + ring(px, py, 40, R, 4); if (f > 101 && f < 118 && n < 5) s += strich(`M${px - 72},${py - 34}q-18,34 0,68M${px - 96},${py - 50}q-26,50 0,100`, 6, WEISS); }
    /* Klopfen */
    if (f > 138 && f < 184) { const u = haus(lin(f, 142, 9)) * (1 - sanft(lin(f, 169, 12))), k = f > 150 && f < 170 ? Math.abs(Math.sin((f - 151) * Math.PI / 6)) : 1, px = x + 120 + 70 * k * u + 900 * (1 - u), py = y + 70 + 34 * k * u + 420 * (1 - u); s += bei(px, py, S.h.klopf); if (f > 150 && f < 170 && k < 0.6) s += strich(`M${x + 88},${y + 40}l-26,-30M${x + 76},${y + 72}h-40M${x + 112},${y + 24}l-6,-38`, 7, WEISS); }
    /* Schlüssel */
    if (f > 190) { const u = haus(lin(f, 191, 10)) * (1 - 0.62 * sanft(lin(f, 214, 14))), d = 90 * sanft(lin(f, 203, 8)) * (1 - sanft(lin(f, 214, 8))), px = ZIEL + 4 + 620 * (1 - u) + 40 * sanft(lin(f, 214, 14)), py = TISCH - HALB - 2 + 40 * (1 - u); s += bei(px, py, schluessel(d)) + gedreht(px + 152, py + 8, 5 * Math.sin(d * RAD), S.h.key); if (f >= 212 && f < 220) s += schlag(f - 212, ZIEL, TISCH - HALB - 20, 84, 9, 0, PI2, 34, 7); }
    return kamera(...kam, s);
  });
})();
/* ---- 1065 Verhüllte Skulptur auf Reisen ----------------------------------- */
const p106skulptur = (() => {
  const G = 3.5, WEGY = 868, V0 = 640, V1 = 1790, TOR = 1960, INNEN = 176, ZUG = 200;
  /* Umriss des Tuchs über Kopf und erhobenem Arm, Nullpunkt auf der Ladefläche */
  const PROFIL = [[-178, 0], [-182, -90], [-184, -170], [-164, -258], [-124, -334], [-92, -398], [-30, -418], [34, -416], [84, -402], [112, -380], [126, -404], [144, -464], [184, -520], [236, -514], [264, -456], [252, -350], [230, -240], [208, -120], [196, 0]];
  const FALTEN = [[[-70, -396], [-84, -250], [-104, -120], [-112, -14]], [[8, -404], [-6, -260], [-30, -130], [-34, -14]], [[84, -384], [70, -250], [50, -110], [46, -14]], [[112, -366], [122, -230], [124, -110], [120, -14]], [[196, -470], [188, -320], [170, -160], [168, -14]]];
  const tuch = (f, wind, u = 0, hand = [0, 0]) => {
    const um = p => { const h = -p[1] / 420, x = p[0] + wind * (5 * Math.sin(f * 0.23 + p[1] * 0.012) * h + 4 * Math.sin(f * 0.31 + p[0] * 0.03) * (1 - h)), y = p[1]; if (u <= 0) return [x, y]; const d = klemme((p[0] + 170) / 410) * 0.45, t = sanft((u - d) / 0.55), bogen = Math.sin(Math.PI * t) * 150 * klemme(-p[1] / 300, 0.15, 1); const zx = hand[0] + p[0] * 0.24, zy = hand[1] + 36 + p[1] * 0.1 + (p[1] > -5 ? 120 : 0); return [mische(x, zx, t), mische(y, zy, t) - bogen]; };
    const o = PROFIL.map(um), saum = []; for (let i = 1; i < 10; i++) { const x = 194 - 362 * i / 10; saum.push(um([x, i % 2 ? 9 : -5])); }
    const p = [...o, ...saum]; return rundform(p, WEISS, 5.5) + strich(FALTEN.map(l => kurve(l.map(um))).join(""), 3.5);
  };
  const statue = (f, R, S, mime) => {
    if (!S.w) { S.w = handZeichnen({ haltung: "offen", ansicht: "flaeche", g: 0.3, x: 0, y: 0, arm: 210, strich: 5, dreh: 6 }).ganz; S.z = handZeichnen({ haltung: "zeigt", ansicht: "ruecken", links: true, g: 0.27, x: 0, y: 0, arm: 250, strich: 5, dreh: 52, an: "zeigefinger" }).ganz; }
    return kiste(-150, -34, 326, 34, WEISS, 5) + eck([[-96, -34], [118, -34], [100, -190], [-80, -190]], WEISS, 5.5) + eck([[100, -190], [118, -34], [138, -50], [120, -196]], R, 4) + kiste(-34, -222, 78, 40, WEISS, 5)
      + eck([[-76, -188], [-88, -112], [-160, -128], [-140, -196]], WEISS, 5) + bei(186, -388, S.w) + eck([[84, -176], [100, -112], [214, -262], [160, -290]], WEISS, 5)
      + eck([[-86, -400], [92, -400], [92, -214], [-86, -214]], WEISS, 6) + eck([[92, -400], [112, -384], [112, -226], [92, -214]], R, 4.5) + strich("M-86,-352L-60,-364L-40,-350M60,-214L70,-232", 3)
      + GESICHT.miene(2, -322, 1.35, mime(f), { raster: R }) + bei(2, -262, S.z);
  };
  const wagen = (rad, f) => { const r = 44, sp = x => ring(x, -r, r, WEISS, 6) + strahlen(x, -r, 8, r - 5, 6, 4, rad) + ring(x, -r, 9, INK, 2); return kiste(-190, -r - 48, 400, 26, INK, 4) + sp(-120) + sp(140); };
  const schild = w => gedreht(0, 0, w, strich("M0,0V22", 4) + kiste(-17, 22, 34, 40, GRUEN, 4) + ring(0, 32, 4, WEISS, 3));
  const kordel = (y, f, wind) => strich(`M-180,${y}Q30,${y + 34} 220,${y}`, 6) + bei(20, y + 16, schild(9 * wind * Math.sin(f * 0.25)));
  const blase = (n, x, y, ding, seite) => { const u = haus(lin(n, 8, 8)); let s = [[0, 0, 9], [seite * 16, -30, 14]].map(([a, b, r], i) => n > i * 4 ? ring(x + a, y + b, r * haus(lin(n, i * 4, 6)), WEISS, 4.5) : "").join(""); if (u > 0) s += gedreht(x + seite * 34, y - 58, 0, NATUR.wolke(0, 0, 270) + ding, u); return s; };
  const kaktus = bei(0, -34, form("M-20,0V-96Q-20,-118 0,-118Q20,-118 20,-96V0Z", WEISS, 5) + strich("M20,-34H42Q50,-34 50,-44V-74M-20,-22H-40Q-48,-22 -48,-32V-54", 17) + strich("M20,-34H42Q50,-34 50,-44V-74M-20,-22H-40Q-48,-22 -48,-32V-54", 8, WEISS) + strich("M-6,-92v10M8,-70v10M-8,-52v10M7,-28v10", 3.5) + eck([[-34, 0], [34, 0], [26, 22], [-26, 22]], INK, 4));
  const kanne = bei(0, -28, form("M-44,10L-38,-66Q0,-84 38,-66L44,10Z", WEISS, 5) + strich("M42,-10Q66,-14 66,-50L80,-74", 15) + strich("M42,-10Q66,-14 66,-50L80,-74", 6, WEISS) + strich("M-42,-50Q-82,-54 -76,-22Q-70,2 -44,-4", 6) + form("M-26,-74Q0,-96 26,-74Z", INK, 4) + ring(0, -93, 7, INK, 2));
  const rakete = gedreht(0, -72, 16, form("M-24,44V-20Q-22,-54 0,-76Q22,-54 24,-20V44Z", WEISS, 5) + eck([[-24, 14], [-48, 50], [-24, 44]], INK, 4) + eck([[24, 14], [48, 50], [24, 44]], INK, 4) + ring(0, -16, 11, WEISS, 4.5) + strich("M-10,56v16M4,56v24M14,56v12", 5));
  const strasse = R => {
    let s = steg(-200, 2700, 690, 960, 60, 24);
    const h = (x, b, hoch, n, etagen, dach) => { let t = kiste(x, 700 - hoch, b, hoch, WEISS, 5) + (dach ? eck([[x - 16, 700 - hoch], [x + 40, 630 - hoch], [x + b - 40, 630 - hoch], [x + b + 16, 700 - hoch]], INK, 5) : kiste(x - 12, 684 - hoch, b + 24, 20, WEISS, 5)); for (let i = 0; i < n; i++) for (let j = 0; j < etagen; j++) { const a = x + b * (i + 0.5) / n, y = 700 - hoch + 44 + j * 132; t += kiste(a - 32, y, 64, 82, (i * 2 + j) % 5 === 1 ? R : WEISS, 4) + strich(`M${a},${y}v82M${a - 32},${y + 34}h64`, 3); } return t + kiste(x + b * 0.5 - 34, 580, 68, 120, WEISS, 4.5) + ring(x + b * 0.5 + 20, 642, 4, INK, 2); };
    s += h(-160, 380, 520, 3, 3, 1) + h(236, 330, 450, 3, 2, 0) + h(582, 420, 560, 4, 3, 1) + h(1018, 360, 480, 3, 2, 0) + h(1394, 300, 540, 2, 3, 1);
    // Museum: Stufen, Säulen, Giebel
    s += kiste(1730, 250, 620, 450, WEISS, 5.5) + eck([[1700, 250], [2040, 96], [2380, 250]], WEISS, 6) + eck([[1790, 232], [2040, 124], [2290, 232]], R, 4) + kiste(1700, 250, 680, 34, WEISS, 5) + kiste(1840, 312, 400, 388, INK, 5) + [1752, 2264].map(x => kiste(x, 284, 64, 416, WEISS, 5) + strich(`M${x + 20},300V690M${x + 44},300V690`, 3) + kiste(x - 10, 284, 84, 22, WEISS, 4.5) + kiste(x - 10, 680, 84, 22, WEISS, 4.5)).join("");
    return s;
  };
  const saal = R => { let s = steg(120, 1800, 700, 980, 110, 26) + kiste(120, 60, 1680, 640, WEISS, 5) + strich("M120,640H1800", 3.5);
    s += [[260, 170, 250, 320], [1400, 150, 290, 220]].map(([x, y, b, h], i) => kiste(x, y, b, h, INK, 5) + kiste(x + 20, y + 20, b - 40, h - 40, WEISS, 4) + (i ? strich(`M${x + 40},${y + h - 50}l60,-70l40,44l44,-60l50,86Z`, 4.5) + ring(x + 210, y + 66, 15, WEISS, 4) : ring(x + b / 2, y + 130, 48, R, 4) + strich(`M${x + 50},${y + h - 50}Q${x + b / 2},${y + 160} ${x + b - 50},${y + h - 50}`, 5))).join("");
    return s + kiste(1420, 470, 150, 60, WEISS, 4.5) + strich("M1440,490h110M1440,508h70", 3.5); };
  return film("p106s", 272, function (f, R, S) {
    if (f < INNEN) {
      if (!S.s) S.s = strasse(R);
      const n = 150, g0 = MENSCH.gang(f, { von: V0, bis: V1, y: WEGY, ab: -9, g: G, schritt: 21, takt: 9.6, blick: 90 }), x = Math.min(g0.x, 3000), wx = x - 330;
      const kam = lauf(f, [[0, [560, 560, 1.12]], [30, [700, 520, 1.14]], [80, [1090, 510, 1.1]], [128, [1580, 540, 1.02]], [160, [1960, 540, 1.32]], [INNEN - 1, [2060, 510, 6]]]); sicht(kam[2]);
      let s = S.s;
      // Zuschauende
      const da = (wer, px, py, g, ab) => { const u = (wx + 90 - px), bl = klemme(180 - 0, 0, 1); let p = { wer, x: px, y: py, g, blick: u < -60 ? 300 : u > 60 ? 50 : 0, lid: MENSCH.lid(f, px), arme: [{}, {}], ...(f > ab ? MIENE.ratlos : MIENE.ruhig) }; p = spiel(f, { ...p, blick: 310 }, [[Math.max(ab + 8, 1), 14, { blick: 50 }]]); const k = stelle({ ...p, ding: "@@" }).kopf, t = sanft(lin(f, ab, 9)); p.arme = [{}, greif([k[0] + 8 * g, k[1] + 13 * g], t, { hand: "faust" })]; return stelle({ ...p, ...(f > ab ? MIENE.ratlos : MIENE.ruhig) }); };
      const A = da("afro", 420, 764, 2.9, 8), B = da("vollbart", 1210, 764, 2.9, 78);
      s += A.svg + B.svg;
      if (f > 10 && f < 90) s += blase(f - 10, A.kopf[0] + 46, A.kopf[1] - 62, kaktus, 1);
      if (f > 84) s += blase(f - 84, B.kopf[0] - 40, B.kopf[1] - 58, kanne, -1);
      // Rakete aus dem offenen Fenster
      if (f > 44 && f < 150) { const o = 740; s += kiste(o - 32, 316, 64, 82, INK, 4); s += blase(f - 50, o + 30, 340, rakete, 1); }
      const zug = bei(wx, WEGY + 4 + 1.6 * Math.sin(f * 0.8), bei(0, -92, tuch(f, 1) + kordel(-190, f, 1)) + wagen(wx / 44, f));
      let p = { wer: "schiebermuetze", g: G, y: WEGY, x, blick: 90, beine: g0.beine, lehne: 5, lid: MENSCH.lid(f, 3), arme: g0.arme.map(q => ({ ...q })), ...MIENE[f > 60 && f < 110 ? "froh" : "ruhig"] };
      const gr = [x - 20 * G, WEGY - 31 * G]; p.arme[0] = { zu: gr, hand: "faust" };
      const deichsel = strich(`M${wx + 205},${WEGY - 74}L${gr[0] - 4},${gr[1]}`, 13) + strich(`M${wx + 205},${WEGY - 74}L${gr[0] - 4},${gr[1]}`, 5, WEISS);
      s += deichsel + zug + stelle(p).svg;
      return kamera(...kam, s);
    }
    if (!S.i) { S.i = saal(R); S.m = GESICHT.mime("ruhig", [[ZUG + 16, 6, "kneift"], [ZUG + 28, 8, ["froh", { bx: -0.6, by: 0 }]], [ZUG + 50, 8, ["selig"]]], 3); }
    const kam = lauf(f, [[INNEN, [930, 560, 1.02]], [ZUG, [900, 560, 1.08]], [ZUG + 26, [930, 520, 1.25]], [ZUG + 60, [1010, 480, 1.72]], [271, [1010, 480, 1.72]]]); sicht(kam[2]);
    const B = [1010, 850]; let s = S.i;
    const u = lin(f, ZUG, 24), px = 640, geht = f < ZUG - 14;
    let p = spiel(f, { wer: "schiebermuetze", x: 560, y: 880, g: 4, blick: 90, saat: 3, arme: [{}, {}] }, [[INNEN + 2, "geh", 722, { dauer: 14 }], [ZUG - 2, 12, { blick: 90, x: 650 }], [ZUG + 26, 9, { blick: 60 }]]);
    const zieht = sanft(lin(f, ZUG - 8, 7)), ruck = sanft(lin(f, ZUG, 14)), saumort = [B[0] - 166, B[1] - 60], ruhe = [p.x + 26 * p.g, p.y - 42 * p.g], ziel = punkt(saumort, ruhe, ruck);
    p.arme = [greif([ziel[0] - 4, ziel[1] + 6], zieht, { hand: "faust" }), greif([ziel[0] + 4, ziel[1] - 14], zieht, { hand: "faust" })]; Object.assign(p, { lehne: (p.lehne || 0) - 9 * Math.sin(Math.PI * lin(f, ZUG - 2, 22)) }, miene(f, [[0, "ruhig"], [ZUG - 6, "muehe"], [ZUG + 18, "staunt"], [ZUG + 42, "froh"]]));
    const sockel = kiste(-196, -46, 420, 50, INK, 5);
    s += bei(...B, sockel + bei(0, -46, (u > 0 ? statue(f, R, S, S.m) : "")));
    const T = bei(B[0], B[1] - 46, tuch(f, 0.4, u, [ziel[0] - B[0], ziel[1] - B[1] + 46]));
    s += T + (f < ZUG ? bei(B[0], B[1] - 46, kordel(-190, f, 0.4)) : bei(B[0] + 14, B[1] - 246, strich(`M${-34 - 160 * (1 - haus(lin(f, ZUG, 14)))},6Q0,30 ${36 + 160 * (1 - haus(lin(f, ZUG, 14)))},4`, 5) + bei(0, 12, schild(feder(f - ZUG, 24, 0.5, 14))))) + stelle(p).svg;
    if (f >= ZUG + 22) s += schlag(f - ZUG - 22, B[0] + 20, B[1] - 330, 210, 11, Math.PI, PI2, 40, 7);
    return kamera(...kam, s);
  });
})();
/* ---- 1066 Zwei Gläser, ein Schlauch --------------------------------------- */
const p106glaeser = (() => {
  const BODEN = 872, L = [430, 270, 560], RE = [1150, 390, 500], AUF = 104, TRINK = 200;   // links, Breite, Höhe
  const SCHLAUCH = "M700,806C800,806 830,806 872,760C930,690 1010,700 1010,770C1010,838 900,838 900,768C900,712 940,650 990,650C1060,650 1050,806 1150,806";
  /* Stände: gegossen wird links, ab AUF pendeln beide auf dieselbe Höhe, beim Trinken sinken sie gemeinsam */
  const stand = f => {
    const voll = 60 + 420 * fahrt(f, 18, 66, 0.12), rechts = 110, V = 270 * voll + 390 * rechts, h = V / 660; if (f < AUF) return [voll, rechts];
    const n = f - AUF, d = (voll - rechts) * Math.exp(-n / 21) * Math.cos(n * 0.105) * (1 - sanft(lin(f, 176, 14))), schluck = [0, 1, 2].reduce((a, i) => a + 30 * sanft(lin(f, TRINK + 6 + i * 13, 9)), 0);
    return [h + d * 390 / 660 - schluck, h - d * 270 / 660 - schluck];
  };
  const glas = (x, b, h, st, f, R, m, neig) => {
    const y = BODEN - 26, o = y - st, w = 9 * neig, p = []; for (let i = 0; i <= 12; i++) { const u = i / 12; p.push([x + 8 + (b - 16) * u, o + w * (u - 0.5) * 6 + (3 + Math.abs(neig) * 3) * Math.sin(u * 9 + f * 0.35)]); }
    return kiste(x, BODEN - h, b, h, WEISS, 7) + `<path d="${zieh(p)}L${x + b - 8},${y}L${x + 8},${y}Z" fill="${R}"/>` + strich(zieh(p), 5) + kiste(x, y, b, 26, WEISS, 6) + strich(`M${x + 24},${BODEN - h + 40}V${BODEN - h + 150}M${x + b - 24},${BODEN - 190}v90`, 4) + m;
  };
  const krug = (w, S) => gedreht(0, 0, w, strich("M-214,64Q-316,60 -312,140Q-308,226 -222,220", 40) + strich("M-214,64Q-316,60 -312,140Q-308,226 -222,220", 27, WEISS) + form("M-226,0H-34L0,-16L-20,44V262Q-20,282 -40,282H-206Q-226,282 -226,262Z", INK, 7) + strich("M-200,40V230", 5, WEISS) + bei(-306, 146, S.griff));
  const hahn = w => kiste(944, 626, 92, 48, WEISS, 6) + kiste(976, 598, 28, 30, WEISS, 5) + gedreht(990, 596, w, kiste(-52, -13, 104, 24, GRUEN, 5) + ring(0, -1, 7, WEISS, 4));
  return film("p106g", 270, function (f, R, S) {
    if (!S.griff) { S.griff = handZeichnen({ haltung: "griff", ansicht: "ruecken", g: 0.62, x: 0, y: 0, arm: 1500, strich: 7, dreh: 66, links: false }).ganz; S.dreht = handZeichnen({ haltung: "greift", ansicht: "seite", g: 0.62, x: 0, y: 0, arm: 1500, strich: 7, dreh: 196, an: "zeigefinger" }).ganz;
      S.ml = GESICHT.mime("ruhig", [[8, 8, { bx: -0.3, by: -0.9 }], [34, 10, ["froh", { bx: 0, by: 0.2 }]], [68, 10, ["selig"]], [AUF + 10, 7, ["staunt", { bx: 0.2, by: 0.9 }]], [140, 8, ["skeptisch", { bx: 0.9, by: 0.2 }]], [172, 10, ["froh", { bx: 0.9, by: 0 }]], [TRINK + 12, 6, ["staunt", { bx: 0.1, by: 0.9 }]], [TRINK + 36, 8, ["skeptisch", { bx: 0.95, by: 0.1 }]]], 2);
      S.mr = GESICHT.mime("ruhig", [[40, 10, ["traurig", { bx: -0.9, by: -0.2 }]], [AUF + 12, 7, ["staunt", { bx: -0.2, by: 0.8 }]], [140, 10, ["froh", { bx: -0.8, by: 0.1 }]], [172, 10, ["froh", { bx: -0.9, by: 0 }]], [TRINK - 4, 7, ["staunt", { bx: 0.2, by: -0.9 }]], [TRINK + 34, 9, ["traurig", { bx: -0.9, by: 0.1 }]]], 5); }
    const kam = lauf(f, [[0, [620, 500, 1.42]], [40, [640, 520, 1.36]], [74, [800, 540, 1.2]], [96, [985, 640, 2.1]], [AUF + 6, [985, 640, 2.06]], [130, [960, 570, 1.08]], [186, [960, 570, 1.12]], [214, [1120, 560, 1.3]], [244, [970, 570, 1.14]], [262, [970, 570, 1.14]]]); sicht(kam[2]);
    const [hl, hr] = stand(f), [vl] = stand(f + 1), n = vl - hl, neig = klemme(n / 6, -1, 1);
    let s = steg(150, 1770, 820, 960, 90, 30, 6);
    // Schlauch: Wasser darin wandert mit
    const weg_ = -(hl - 60) * 1.5; s += strich(SCHLAUCH, 62) + strich(SCHLAUCH, 49, WEISS) + `<path d="${SCHLAUCH}" fill="none" stroke="${R}" stroke-width="${r1(49 * Q)}"/>` + `<path d="${SCHLAUCH}" fill="none" stroke="${WEISS}" stroke-width="${r1(9 * Q)}" stroke-linecap="round" stroke-dasharray="34 62" stroke-dashoffset="${r1(f < AUF ? 0 : (hl - 480) * 2.6)}"/>`;
    s += hahn(90 * (1 - sanft(lin(f, AUF, 9))));
    // Strahl aus dem Krug
    const giesst = f > 14 && f < 88, w = 62 * sanft(lin(f, 2, 14)) * (1 - sanft(lin(f, 82, 10))), kx = 636, ky = 250 - 620 * sanft(lin(f, 88, 14));
    if (giesst) { const o = f < 20 ? mische(ky + 10, BODEN - 26 - hl, lin(f, 14, 6) ** 2) : BODEN - 26 - hl, u = f > 82 ? mische(ky, BODEN - 26 - hl, lin(f, 82, 6)) : ky - 4; S.strahl = `<path d="M${kx - 14},${r1(u)}Q${kx + 12},${r1(u + 40)} ${kx + 8},${r1(o)}H${kx + 38}Q${kx + 40},${r1(u + 20)} ${kx + 4},${r1(u - 10)}Z" fill="${R}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>`; }
    // Halm im rechten Glas
    const hu = haus(lin(f, TRINK - 12, 14)), hy = -900 * (1 - hu), halm = "M1478,836L1500,250L1640,150L1700,-700"; const HALM = f > TRINK - 13 ? bei(0, hy, strich(halm, 44) + strich(halm, 32, WEISS) + `<path d="${halm}" fill="none" stroke="${INK}" stroke-width="${r1(32 * Q)}" stroke-dasharray="16 40" stroke-dashoffset="4"/>`) : "";
    const gl = GESICHT.miene(L[0] + L[1] / 2, 640, 1.75, S.ml(f), { raster: R }), gr = GESICHT.miene(RE[0] + RE[1] / 2, 640, 1.75, S.mr(f), { raster: R });
    s += glas(...L, hl, f, R, (giesst ? S.strahl : "") + (giesst && f > 20 ? [0, 1, 2].map(i => ring(kx + 20 + 34 * Math.sin(f * 1.3 + i * 2.2), BODEN - 26 - hl - 10 * Math.abs(Math.sin(f * 0.8 + i)), 7 + 2 * i, WEISS, 3.5)).join("") : "") + gl, neig) + kiste(686, 780, 30, 52, WEISS, 5);
    s += glas(...RE, hr, f, R, HALM + gr, f < AUF ? 0 : -neig) + kiste(1134, 780, 30, 52, WEISS, 5);
    s += bei(kx, ky, krug(w, S));
    // Hand am Hahn
    if (f > 84 && f < 134) { const u = haus(lin(f, 86, 11)) * (1 - sanft(lin(f, AUF + 14, 14))), d = sanft(lin(f, AUF, 9)); s += gedreht(990 + 34 * (1 - d) * 0 + 8 + 30 * d, 556 + 26 * d - 760 * (1 - u), 14 * d, S.dreht); }
    if (f >= 172 && f < 180) s += [L, RE].map(q => strich(`M${q[0] - 60},${BODEN - 26 - hl}h-${20 + 5 * (f - 172)}M${q[0] + q[1] + 60},${BODEN - 26 - hl}h${20 + 5 * (f - 172)}`, 7)).join("");
    return kamera(...kam, s);
  });
})();
/* ---- 1067 Tanz durch die Wand --------------------------------------------- */
const p106tanz = (() => {
  const G = 4.3, BO = 862, XL = 500, XR = 1370, HALT = 138, WEITER = 208, T0 = 147;
  const wk = (a, b, hand) => ({ winkel: [a, b], ...(hand ? { hand } : {}) }), mw = (a, b, u) => a.map((q, i) => ({ winkel: [mische(q[0], b[i][0], u), mische(q[1], b[i][1], u)] }));
  const ARME = { tief: [[16, 22], [16, 22]], rechts: [[62, 30], [142, 14]], links: [[142, 14], [62, 30]], kranz: [[162, 32], [162, 32]], weit: [[104, -10], [104, -10]] };
  /* Ein Tanz für beide: t Tanzzeit, eine Runde dauert 92 Bilder. Drehung nach links, damit sie bei einem Viertel zur Wand schaut */
  const tanz = (t, x, y) => {
    const n = ganz(t, 92), S = 21 * G, st = [[0, 15, 0, S], [16, 15, S, 0], [32, 15, 0, -S], [46, 12, -S, 0]]; let p = { x, y, beine: fussstand(x, y, G, 0) };
    for (const [a, d, v, b] of st) if (n >= a) p = { y, ...tritt(n, a, d, x + v, x + b, y, G, 0) };
    const PL = [[0, "links"], [16, "rechts"], [32, "links"], [47, "kranz"], [79, "weit"], [90, "links"]]; let arme = ARME.weit; for (const [a, k] of PL) { const u = sanft(lin(n, a - 1, 10)); if (u > 0) arme = mw(arme.map(q => q.winkel || q), ARME[k], u); } if (!arme[0].winkel) arme = arme.map(q => wk(...q));
    const u = sanft(lin(n, 54, 7)) * (1 - sanft(lin(n, 78, 6))), dr = sanft(lin(n, 55, 26)), blick = ganz(-360 * dr, 360);
    if (n >= 58) p = { x, y, beine: fussstand(x, y, G, 0) };
    if (u > 0) { const b = p.beine; p.beine = [{ fuss: [mische(b[0].fuss[0], x - 1.5 * G, u), b[0].fuss[1]], winkel: 0 }, { fuss: [mische(b[1].fuss[0], x + 3 * G * Math.cos(blick * Math.PI / 180) + 9 * G * Math.sin(blick * Math.PI / 180), u), mische(b[1].fuss[1], y - 15 * G, u)], winkel: 0 }]; }
    return { ...p, blick, arme, huefte: [0, n < 58 ? 2.6 * Math.abs(Math.sin(n * Math.PI / 15.5)) : 0], lehne: n < 58 ? 4 * Math.sin(n * Math.PI / 16) : 0 };
  };
  const zimmer = (R, b0) => {
    let s = "";
    s += kiste(120, 210, 1680, 652, WEISS, 6) + eck([[84, 210], [960, 40], [1836, 210]], INK, 6) + kiste(60, BO + 14, 1800, 40, INK, 5) + kiste(1420, 60, 74, 90, WEISS, 5) + eck([[1410, 60], [1504, 60], [1504, 78], [1410, 78]], INK, 3);
    // links: Fenster, Regal, Pflanze
    s += kiste(180, 310, 190, 230, WEISS, 5) + strich("M275,310V540M180,420H370", 4) + NATUR.wolke(236, 390, 70, { strich: 3.5 }) + kiste(168, 540, 214, 16, WEISS, 5) + kiste(640, 330, 220, 14, INK, 2) + [660, 690, 716, 752, 790].map((x, i) => kiste(x, 330 - [80, 96, 74, 88, 62][i], [26, 22, 30, 30, 40][i], [80, 96, 74, 88, 62][i], i % 3 ? WEISS : R, 4)).join("");
    s += eck([[790, 862], [860, 862], [872, 790], [778, 790]], WEISS, 5) + strich("M824,790C820,700 780,690 764,640M826,790C828,680 850,660 880,630M824,790C824,690 820,650 822,590", 5) + form("M764,640q-34,-6 -40,-44q38,4 40,44M880,630q4,-36 40,-40q0,38 -40,40M822,590q-24,-24 0,-58q24,34 0,58", WEISS, 4.5);
    // rechts: Bild, Stehlampe, Sessel
    s += kiste(1130, 300, 250, 180, INK, 5) + kiste(1150, 320, 210, 140, WEISS, 4) + strich("M1160,446l54,-66l40,42l36,-48l58,72Z", 4) + ring(1320, 350, 14, WEISS, 4);
    s += strich("M1730,862V420", 7) + eck([[1690, 420], [1770, 420], [1750, 340], [1710, 340]], R, 5) + kiste(1700, 850, 60, 12, INK, 3);
    return s + kiste(1560, 330, 80, 80, WEISS, 5) + ring(1600, 370, 30, WEISS, 4) + strich("M1600,370V350M1600,370l12,8", 4);
  };
  const skate = (x, y, w, rad) => gedreht(x, y, w, form("M-46,-22V-86Q-30,-94 -8,-86V-56Q22,-54 42,-40Q50,-34 48,-22Z", INK, 5) + strich("M-6,-70L-24,-66M-4,-58L-22,-54", 4, WEISS) + kiste(-50, -24, 102, 9, WEISS, 4) + [-34, 34].map((a, i) => ring(a, -6, 13, i ? GRUEN : WEISS, 4.5) + strich(`M${a},-6l${r1(9 * Math.cos(rad))},${r1(9 * Math.sin(rad))}`, 3.5)).join(""), -1, 1);
  const noten = (f, x, y, an) => an ? [0, 1].map(i => { const t = ganz(f / 44 + i * 0.5, 1); return gedreht(x + 30 * Math.sin(t * 5 + i), y - 120 * t, 8 * Math.sin(t * 7), strich("M8,0V-38Q24,-34 26,-20", 4.5) + `<ellipse cx="0" cy="0" rx="10" ry="7" fill="${INK}"/>`, Math.min(1, 5 * t, 5 * (1 - t))); }).join("") : "";
  return film("p106z", 272, function (f, R, S) {
    if (!S.z) S.z = zimmer(R);
    const kam = lauf(f, [[0, [960, 520, 1]], [40, [960, 540, 1.06]], [112, [900, 560, 1.12]], [134, [450, 700, 1.95]], [150, [420, 710, 1.95]], [166, [560, 640, 1.65]], [182, [1330, 610, 1.85]], [196, [1330, 610, 1.85]], [214, [960, 550, 1.12]], [240, [960, 520, 1.01]], [264, [960, 520, 1.01]]]); sicht(kam[2]);
    const t = f < HALT + 8 ? f : f < WEITER ? T0 + 7 * sanft(lin(f, HALT + 8, 12)) : T0 + 7 + (f - WEITER) * 1.05;
    let s = S.z, end = f > 243;
    /* rechts: wartet auf einem Bein */
    { const wart = f > HALT + 14 && f < WEITER, wk_ = wart ? Math.sin(f * 0.42) : 0, p = tanz(Math.min(t, 182), XR, BO);
      if (wart) { p.lehne = 3.5 * wk_; p.arme = p.arme.map((q, i) => ({ winkel: [q.winkel[0] + (i ? 5 : -5) * wk_, q.winkel[1]] })); }
      if (t > 176) { const e = tanz(176, XR, BO); Object.assign(p, e); }
      Object.assign(p, { wer: "schnauzer", g: G, lid: MENSCH.lid(f, 8) }, miene(f, [[0, "froh"], [HALT + 6, "staunt"], [HALT + 26, "ruhig"], [HALT + 44, "muehe"], [WEITER + 2, "froh"]])); if (f > HALT + 44 && f < WEITER) s += strich([0, 1].map(i => { const u = ganz(f / 20 + i / 2, 1); return `M${XR + 86 + 16 * u + 10 * i},${BO - 400 + 60 * i - 30 * u}l${8 + 4 * u},-12`; }).join(""), 5);
      s += stelle(p).svg; }
    /* links: tritt auf den Rollschuh, sitzt, steht auf, nimmt die Haltung wieder ein */
    const RS = [XL - 166, BO - 4], roll = f > HALT - 1 ? 1 - Math.pow(1 - lin(f, HALT - 1, 30), 2) : 0, sx = RS[0] - 118 * roll;
    let L;
    if (f < HALT) L = tanz(t, XL, BO);
    else {
      const a = tanz(HALT, XL, BO), z = tanz(T0 + 7, XL, BO), sitz = { x: XL - 62, y: BO, blick: 270, huefte: [0, 21.5], lehne: -8, arme: [wk(-34, 6, "offen"), wk(-26, 6, "offen")], beine: [{ fuss: [XL - 62 - 27 * G, BO - 3 * G], winkel: -40 }, { fuss: [XL - 62 - 30 * G, BO - 2 * G], winkel: -40 }] };
      const flug = { ...sitz, huefte: [0, 6], lehne: -24, arme: [wk(150, 6, "offen"), wk(70, 16, "offen")], beine: [{ fuss: [XL - 150, BO - 17 * G], winkel: -40 }, { fuss: [XL - 100, BO - 9 * G], winkel: -30 }] };
      if (f < HALT + 8) { const u = lin(f, HALT, 8); const v = { ...a, blick: a.blick < 90 ? a.blick + 360 : a.blick, wer: "zwei-flechtzoepfe", g: G }; L = { ...MENSCH.misch(v, flug, u) }; L.arme = drehArme(v, { ...flug, wer: v.wer, g: G }, L, u); }
      else if (f < 182) { const u = lin(f, HALT + 8, 6), v = feder(f - HALT - 14, 1.6, 0.9, 5); L = MENSCH.misch(flug, sitz, u * u); if (u >= 1) L.huefte = [0, 21.5 - Math.abs(v)]; }
      else { const hoch = { ...z, blick: 0, beine: fussstand(XL, BO, G, 0), arme: ARME.tief.map(q => wk(...q)), huefte: [0, 0], lehne: 0 }, h2 = { ...hoch, huefte: [0, 13], lehne: 22, blick: 290 }; const u = sanft(lin(f, 182, 7)), v = sanft(lin(f, 188, 8)), w = sanft(lin(f, 196, 11)); L = f < 188 ? MENSCH.misch(sitz, h2, u) : f < 196 ? MENSCH.misch(h2, { ...hoch, blick: 360 }, v) : f < WEITER ? (() => { const v = { ...hoch, blick: 360, wer: "zwei-flechtzoepfe", g: G }, M = MENSCH.misch(v, z, w); M.arme = drehArme(v, { ...z, wer: v.wer, g: G }, M, w); return M; })() : tanz(Math.min(t, 176), XL, BO); }
    }
    Object.assign(L, { wer: "zwei-flechtzoepfe", g: G, lid: MENSCH.lid(f, 3) }, miene(f, [[0, "froh"], [HALT, "staunt"], [HALT + 14, "schwindel"], [174, "ernst"], [WEITER, "froh"]]));
    s += (f < HALT ? "" : skate(sx, RS[1] + 4, 0, roll * 16)) + stelle(L).svg + (f < HALT ? skate(sx, RS[1] + 4, 0, 0) : "") + staub(f - HALT - 13, XL - 62, BO, 0.8);
    // Wand dazwischen, im Schnitt
    s += kiste(934, 210, 52, 652, INK, 5);
    s += noten(f, 890, 420, f < HALT || f > WEITER + 4) + noten(f, 1050, 420, f < HALT || f > WEITER + 4);
    if (f >= 238 && f < 246) s += schlag(f - 238, XL, BO - 230, 250, 9, Math.PI * 1.05, PI2 * 0.975, 34, 7) + schlag(f - 238, XR, BO - 230, 250, 9, Math.PI * 1.05, PI2 * 0.975, 34, 7);
    return kamera(...kam, s);
  });
})();
/* ---- 1068 Dreiecke und Sterne --------------------------------------------- */
const p106formen = (() => {
  const G = 5, BO = 905, XA = 470, XB = 1450, TI = 668, KOMMT = 108, STEHT = 126, SX = 960;
  const FORM = {
    dreieck: r => eck([[0, -r * 1.1], [r, r * 0.72], [-r, r * 0.72]], WEISS, 5), stern: r => eck(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r * 1.12; return [q * Math.cos(a), q * Math.sin(a)]; }), INK, 4),
    quadrat: (r, hell = 1) => kiste(-r * 0.92, -r * 0.92, r * 1.84, r * 1.84, hell ? WEISS : INK, 5) };
  const teil_ = (art, x, y, r, w, hell) => r < 1 ? "" : gedreht(x, y, w, FORM[art](r, hell));
  /* Wurf von a nach b mit Bogen h */
  const wurf = (a, b, h, t) => [mische(a[0], b[0], t), mische(a[1], b[1], t) - 4 * h * t * (1 - t)];
  /* Blase aus neun Formen: Mitte (x, y), sie wachsen aus dem Mund an ihren Platz */
  const blase = (f, ab, zu, art, mund, x, y, saat, geordnet = 0) => {
    let s = ""; for (let i = 0; i < 9; i++) { const t = haus(lin(f, ab + i * 3, 11)), w = 1 - sanft(lin(f, zu + i, 7)); if (t <= 0 || w <= 0) continue;
      const sp = i % 3 - 1, ze = Math.floor(i / 3) - 1, wild = [sp * 84 + 26 * (zufall(saat + i) - 0.5), ze * 74 + 30 * (zufall(saat * 2 + i) - 0.5)], ziel = [x + mische(wild[0], sp * 76, geordnet), y + mische(wild[1], ze * 76, geordnet)], p = wurf(mund, ziel, 30, t);
      s += teil_(art, p[0], p[1] + (geordnet ? 0 : 5 * Math.sin(f * 0.3 + i * 2)), mische(10, 41, t) * w, geordnet ? 0 : (zufall(saat * 3 + i) - 0.5) * 70 + 8 * Math.sin(f * 0.22 + i), (i + (saat > 20 ? 1 : 0)) % 2); }
    return s;
  };
  const tasse = (x, y) => kiste(x - 30, y - 50, 60, 50, WEISS, 5) + strich(`M${x + 30},${y - 40}q26,-2 22,16q-4,16 -22,14`, 5);
  return film("p106f", 270, function (f, R, S) {
    if (!S.hand) S.hand = handZeichnen({ haltung: "greift", ansicht: "seite", g: 0.62, x: 0, y: 0, arm: 1500, strich: 7, dreh: 184, an: "zeigefinger" }).ganz;
    const kam = lauf(f, [[0, [820, 500, 1.2]], [30, [1000, 480, 1.25]], [46, [1200, 465, 1.45]], [62, [1200, 460, 1.4]], [84, [730, 460, 1.4]], [104, [960, 500, 1.06]], [134, [960, 540, 1.42]], [158, [1000, 540, 1.7]], [186, [940, 500, 1.3]], [212, [960, 455, 1.06]], [262, [960, 455, 1.06]]]); sicht(kam[2]);
    const redA = (f < 40) || (f > 128 && f < 158), redB = (f > 46 && f < 88) || (f > 150 && f < 182), auf = Math.sin(f * 0.9) > 0;
    let s = steg(150, 1770, 820, 960, 80, 24) + bei(0, -330 * sanft(lin(f, 192, 16)), strich(`M${SX},-300V96`, 6) + form(`M${SX - 92},170Q${SX - 84},96 ${SX},92Q${SX + 84},96 ${SX + 92},170Z`, INK, 5) + form(`M${SX - 26},170Q${SX},196 ${SX + 26},170Z`, WEISS, 4));
    /* Köpfe zucken, wenn etwas sie trifft */
    const TB = [44, 51, 58], TA = [80, 87, 94], stoss = (l, v) => l.reduce((a, b) => a + (f >= b ? v * Math.exp(-(f - b) / 5) * Math.sin((f - b) * 0.7 + 0.5) : 0), 0);
    const rampe = l => Math.max(0, ...l.map(([a, b]) => sanft(lin(f, a - 7, 8)) * (1 - sanft(lin(f, b - 2, 9))))), uA = rampe([[2, 40], [128, 158]]), uB = rampe([[46, 88], [150, 182]]);
    const hebt = (w, t) => t <= 0 ? {} : { von: {}, nach: { winkel: w, hand: "offen" }, t, hand: t > 0.3 ? "offen" : undefined };
    const rede = (t, i) => [hebt([38 + 10 * Math.sin(f * 0.35 + i), 74 + 12 * Math.sin(f * 0.5 + i)], t), hebt([24 + 8 * Math.sin(f * 0.3 + 2), 60], t)];
    const zuck = sanft(lin(f, 98, 8)) * (1 - sanft(lin(f, 116, 8))), arm = l => zuck > 0 ? l.map(() => hebt([30, 76], zuck)) : l;
    const mf = (l, red) => { const m = miene(f, l); return red ? { ...m, mund: auf ? "lachen" : "gerade" } : m; };
    const A = { wer: "locs", x: XA, y: BO, g: G, blick: 90, lid: MENSCH.lid(f, 2), arme: arm(rede(uA, 0)), lehne: 4 * uA, kopf: { neig: stoss(TA, -9) + (f > 162 && f < 184 ? 5 * Math.sin((f - 162) * 0.55) : 0) }, ...mf([[0, "ruhig"], [44, "ruhig"], [66, "ratlos"], [80, "staunt"], [98, "ratlos"], [116, "staunt"], [128, "ruhig"], [160, "froh"]], redA) };
    const B = { wer: "eckige-brille", x: XB, y: BO, g: G, blick: 270, lid: MENSCH.lid(f, 7), arme: arm(rede(uB, 1)), lehne: 4 * uB, kopf: { neig: stoss(TB, -9) + (f > 144 && f < 160 ? 5 * Math.sin((f - 144) * 0.55) : 0) }, ...mf([[0, "ruhig"], [16, "ratlos"], [44, "staunt"], [60, "ernst"], [98, "ratlos"], [116, "staunt"], [140, "froh"]], redB) };
    const qa = stelle(A), qb = stelle(B), ma = [qa.kopf[0] + 18 * G, qa.kopf[1] + 5 * G], mb = [qb.kopf[0] - 18 * G, qb.kopf[1] + 5 * G];
    s += qa.svg + qb.svg;
    // Tisch
    s += kiste(SX - 28, TI + 26, 56, 214, WEISS, 5.5) + kiste(SX - 130, 872, 260, 22, WEISS, 5.5) + kiste(SX - 290, TI, 580, 28, INK, 6) + tasse(760, TI);
    /* Erster Versuch: alles prallt ab und bleibt liegen */
    const leg = (i, l) => [l[i], TI - 26], wisch = sanft(lin(f, 232, 14));
    TB.forEach((t, i) => { const ab = t - 17; if (f < ab) return; const kopf = [XB - 19 * G, 438 + i * 14], z = leg(i, [1096, 1180, 1132]); if (i === 2) z[1] -= 46; const u = lin(f, ab, 17), v = lin(f, t, 15), p = u < 1 ? wurf([XA + 110, 460], kopf, 40, u) : wurf(kopf, z, 60, v); s += teil_("dreieck", p[0], p[1], 32, f < t + 15 ? f * 14 + i * 40 : [0, 0, 180][i] * 0 + Math.round(((t + 15) * 14 + i * 40) / 120) * 120); });
    TA.forEach((t, i) => { const ab = t - 17; if (f < ab) return; const kopf = [XA + 19 * G, 438 + i * 14], z = i === 1 ? [760, TI - 58] : leg(i, [846, 0, 690]), u = lin(f, ab, 17), v = lin(f, t, 15), p = u < 1 ? wurf([XB - 110, 460], kopf, 40, u) : wurf(kopf, z, 60, v); const st = teil_("stern", p[0], p[1], 32, f < t + 15 ? -f * 14 : [-12, 20, 8][i]); s += st; if (i === 1 && f >= t + 13) { s += tasse(760, TI); const n = f - t - 13; if (n < 9) s += strich(`M728,${612 - n * 5}l-10,-14M760,${600 - n * 6}v-16M792,${612 - n * 5}l10,-14`, 5); } });
    /* Schablone: von einer großen Hand auf den Tisch gestellt */
    const sch = haus(lin(f, KOMMT, STEHT - KOMMT)), sy = mische(-560, TI, sch), weg_ = sanft(lin(f, STEHT + 2, 14));
    // Rahmen schräg von der Seite: die Öffnung bleibt frei
    const HW = 96, IW = 68, sch_ = x => -0.42 * x, q_ = (x, y) => [SX + x, sy + y + sch_(x) - 40];
    const rahmenH = eck([q_(-HW, -262), q_(HW, -262), q_(HW, -216), q_(-HW, -216)], INK, 5) + eck([q_(IW, -262), q_(HW, -262), q_(HW, 0), q_(IW, 0)], INK, 5);
    const rahmenV = eck([q_(-HW, -262), q_(-IW, -262), q_(-IW, 0), q_(-HW, 0)], INK, 5) + eck([q_(-HW, -80), q_(HW, -80), q_(HW, 0), q_(-HW, 0)], INK, 5) + ring(SX, sy - 80, 13, GRUEN, 4) + strich(zieh([q_(-IW, -80), q_(-IW, -216), q_(IW, -216), q_(IW, -80), q_(-IW, -80)]), 5, WEISS);
    if (f >= KOMMT) s += rahmenH;
    /* Zweiter Versuch: durch die Öffnung, dahinter ist es ein Quadrat */
    const LOCH = [SX, TI - 188], durch = (ab, i, von, nach, art) => { const u = lin(f, ab, 16), v = lin(f, ab + 16, 16); if (u <= 0 || v >= 1) return ""; const p = u < 1 ? wurf(von, LOCH, 46, u) : wurf(LOCH, nach, 26, v), neu_ = u >= 1; return teil_(neu_ ? "quadrat" : art, p[0], p[1], (neu_ ? 32 + 8 * Math.exp(-v * 5) : 32) * (v > 0.85 ? (1 - v) / 0.15 : 1), neu_ ? 90 * sanft(v) : (1 - u) * (i % 2 ? 200 : -200), i % 2 === 0); };
    [128, 135, 142].forEach((a, i) => s += durch(a, i, ma, [XB - 17 * G, 440], "dreieck")); [152, 159, 166].forEach((a, i) => s += durch(a, i + 1, mb, [XA + 17 * G, 440], "stern"));
    if (f >= KOMMT) s += rahmenV; if (weg_ < 1 && f > KOMMT - 2) s += bei(SX + 6, sy - 296 - 760 * weg_, S.hand);
    /* Blasen: erst jede für sich, am Ende ein gemeinsames Raster */
    s += blase(f, 2, 92, "dreieck", [XA + 90, 460], 690, 215, 3) + blase(f, 50, 96, "stern", [XB - 90, 460], 1230, 215, 11);
    const zus = haus(lin(f, 210, 12)) + feder(f - 222, 0.05, 0.9, 4), xl = mische(690, SX - 114, zus), xr = mische(1230, SX + 114, zus);
    s += blase(f, 172, 999, "quadrat", ma, xl, 200, 3, 1) + blase(f, 180, 999, "quadrat", mb, xr, 200, 23, 1);
    if (f >= 220) s += schlag(f - 220, SX, 200, 250, 12, 0, PI2, 40, 7);
    return kamera(...kam, s);
  });
})();
/* ---- 1069 Zwei Löffel, ein Messbecher ------------------------------------- */
const p106loeffel = (() => {
  const BO = 868, SACK = 960, OBEN = 500, RAD = Math.PI / 180, STRICH_ = 118, BX = 960, ACHT = [134, 5.2];
  const KL = { r: 42, L: 190 }, GR = { r: 128, L: 430 };
  /* Kopf (x, y) und Neigung w; die Hand folgt am Stiel */
  const loeffel = (S, z, [x, y, w], m, haufen, R, links) => {
    const { r, L } = z, hx = x - L * Math.sin(w * RAD), hy = y + L * Math.cos(w * RAD), st = r * 0.2 + 5;
    const kopf = `<ellipse cx="0" cy="0" rx="${r}" ry="${r * 1.24}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(6 * Q)}"/><path d="M${-r * 0.72},${-r * 0.5}Q${-r * 0.5},${-r * 1.02} 0,${-r * 1.06}" fill="none" stroke="${INK}" stroke-width="${r1(3.5 * Q)}" stroke-linecap="round"/>`;
    let s = gedreht(x, y, w, form(`M${-st * 0.62},${r}L${-st},${L + 90}Q0,${L + 90 + st} ${st},${L + 90}L${st * 0.62},${r}Z`, WEISS, 5.5) + kopf + bei(0, r * 0.06, "@@"));
    /* das Gesicht bleibt halbwegs aufrecht, damit es lesbar ist */
    s = s.replace("@@", gedreht(0, 0, -w * 0.62, GESICHT.miene(0, 0, r / 62, m, { raster: R })));
    if (haufen > 0) { const b = r * 1.02 * Math.sqrt(haufen), h = r * 0.95 * haufen; s += form(`M${x - b},${y - r * 0.62}Q${x - b * 0.4},${y - r * 0.62 - h * 1.5} ${x},${y - r * 0.62 - h}Q${x + b * 0.5},${y - r * 0.62 - h * 1.35} ${x + b},${y - r * 0.62}Q${x},${y - r * 0.3} ${x - b},${y - r * 0.62}Z`, R, 5); }
    return s + gedreht(hx, hy + 10, w * 0.8, links ? S.hl : S.hr);
  };
  const glas = (x, st, R, ueber = 0) => { const b = 190, h = 230, y = BO; let s = kiste(x - b / 2, y - h, b, h, WEISS, 5.5); const hh = Math.min(st, h - 14); if (st > 0) s += form(`M${x - b / 2 + 6},${y - 8}V${y - 8 - hh * 0.72}Q${x - 20},${y - 8 - hh * 1.5} ${x + 12},${y - 8 - hh * 1.2}Q${x + 60},${y - 8 - hh} ${x + b / 2 - 6},${y - 8 - hh * 0.72}V${y - 8}Z`, R, 4); if (ueber > 0) s += form(`M${x - b / 2 - 6},${y - h + 6}Q${x - 60},${y - h - 60 * ueber} ${x},${y - h - 118 * ueber}Q${x + 60},${y - h - 60 * ueber} ${x + b / 2 + 6},${y - h + 6}Z`, R, 5) + [-1, 1].map(v => form(`M${x + v * (b / 2 + 2)},${y + 6}V${y - 60 * ueber}Q${x + v * (b / 2 + 50)},${y - 66 * ueber} ${x + v * (b / 2 + 60 + 90 * ueber)},${y + 6}Z`, R, 5)).join(""); return s + strich(`M${x + b / 2 - 22},${y - h + 26}v70`, 3.5); };
  const becher = (x, y, w, st, R) => gedreht(x, y, w, strich("M104,-176H150V-66H104", 26) + strich("M104,-176H150V-66H104", 14, WEISS) + form("M-112,-226H108L104,0H-104V-206Z", WEISS, 6) + (st > 0 ? form(`M-101,-4V${-st}Q-40,${-st - 7} 0,${-st}T101,${-st}V-4Z`, R, 4) : "") + strich("M-104,-40h26M-104,-79h26M-104,-157h26M-104,-196h26", 4) + kiste(-104, -STRICH_ - 7, 132, 13, GRUEN, 3.5));
  const riesel = (x, y0, y1, b, n) => { let d = ""; for (let i = 0; i < 9; i++) { const u = ganz(n / 7 + zufall(i), 1); d += `M${r1(x + (zufall(i * 3) - 0.5) * b)},${r1(mische(y0, y1, u))}v${r1(8 + 8 * u)}`; } return strich(d, 5); };
  const sagt = (f, ab, zu, x, y, seite, gross) => { const u = haus(lin(f, ab, 9)) * (1 - sanft(lin(f, zu, 6))); if (u <= 0) return ""; const b = 118; return gedreht(x, y, 0, eck([[-seite * 30, 66], [-seite * 74, 124], [-seite * 82, 66]], WEISS, 5) + kiste(-b, -74, 2 * b, 142, WEISS, 5) + kiste(-seite * 56 - 25, 62, 50, 10, WEISS, 0).replace(/stroke="[^"]+"/, 'stroke="none"') + `<text x="-46" y="34" font-family="'Space Mono',monospace" font-weight="700" font-size="104" text-anchor="middle" fill="${INK}">1</text>` + gedreht(48, 4, 24, `<ellipse cx="0" cy="-26" rx="17" ry="23" fill="${INK}"/>` + strich("M0,-6V48", 9)), u); };
  return film("p106o", 270, function (f, R, S) {
    if (!S.hl) { const z = q => handZeichnen({ haltung: "griff", ansicht: "flaeche", g: 0.5, x: 0, y: 0, arm: 1800, strich: 6.5, ...q }).ganz; S.hl = z({}); S.hr = z({ links: true, g: 0.62 }); S.h = handZeichnen({ haltung: "griff", ansicht: "ruecken", g: 0.56, x: 0, y: 0, arm: 1800, strich: 6.5, dreh: 215 }).ganz;
      S.mk = GESICHT.mime("ruhig", [[4, 8, ["froh", { bx: 0.8, by: 0 }]], [30, 6, ["ruhig", { bx: 0.6, by: 0.8 }]], [68, 8, ["froh", { bx: 0.2, by: 0.9 }]], [86, 6, ["staunt", { bx: 0.95, by: 0.1 }]], [112, 6, ["ruhig", { bx: 0.8, by: 0.4 }]], [130, 5, "kneift"], [178, 8, ["muede", { bx: 0.8, by: 0.6 }]], [226, 8, ["froh", { bx: 0.9, by: 0.7 }]]], 3);
      S.mg = GESICHT.mime("ruhig", [[8, 8, ["froh", { bx: -0.8, by: 0.2 }]], [40, 6, ["ruhig", { bx: -0.6, by: 0.8 }]], [84, 8, ["selig"]], [102, 6, ["verlegen", { bx: -0.8, by: 0.6, rot: 0 }]], [120, 8, ["ruhig", { bx: -0.8, by: 0.6 }]], [150, 8, ["skeptisch", { bx: -0.8, by: 0.5 }]], [198, 6, ["ruhig", { bx: -0.6, by: 0.8 }]], [226, 8, ["froh", { bx: -0.8, by: 0.8 }]]], 8); }
    const kam = lauf(f, [[0, [960, 540, 1.02]], [30, [960, 540, 1.04]], [62, [760, 600, 1.4]], [78, [1180, 560, 1.18]], [98, [1130, 560, 1.12]], [130, [900, 620, 1.62]], [172, [900, 640, 1.7]], [200, [1010, 560, 1.12]], [222, [1000, 620, 1.42]], [246, [960, 550, 1.04]], [262, [960, 550, 1.04]]]); sicht(kam[2]);
    // Weg des kleinen Löffels, später im Laufschritt zwischen Sack und Becher
    const n8 = (f - ACHT[0]) / ACHT[1], ruheK = [345, 420, -10];
    let k; if (f < 128) k = lauf(f, [[0, ruheK], [28, ruheK], [42, [850, 508, 112]], [47, [850, 512, 100]], [58, [600, 510, 66]], [63, [585, 520, 66]], [68, [592, 560, 138]], [84, ruheK], [127, ruheK]]);
    else if (f < 180) { const u = n8 <= 0 ? 0 : n8 >= 8 ? 1 : ganz(n8, 1), v = u < 0.5 ? sanft(u * 2) : 1 - sanft(u * 2 - 1), a = [846, 505, 110], b = [880, 590, 142], von = f < ACHT[0] ? sanft(lin(f, 127, 7)) : 1 - sanft(lin(f, ACHT[0] + 8 * ACHT[1], 8)); const p = a.map((q, i) => mische(q, b[i], v)); p[1] -= 40 * Math.sin(Math.PI * v); k = ruheK.map((q, i) => mische(q, p[i], von)); }
    else k = ruheK;
    k = [k[0], k[1] + (f < 28 || f > 84 && f < 127 || f > 184 ? 5 * Math.sin(f * 0.3) : 0), k[2]];
    const ruheG = [1610, 330, 9], g = lauf(f, [[0, ruheG], [32, ruheG], [50, [1064, 498, -106]], [56, [1064, 498, -92]], [72, [1330, 420, -58]], [76, [1322, 420, -58]], [86, [1330, 470, -130]], [94, [1330, 470, -130]], [108, ruheG], [196, ruheG], [206, [1064, 498, -104]], [209, [1064, 498, -90]], [217, [1110, 470, -72]], [220, [1096, 520, -104]], [224, [1096, 520, -100]], [236, ruheG], [262, ruheG]]);
    const hk = f >= 43 && f < 66 ? 1 : f >= ACHT[0] && n8 < 8 ? (ganz(n8, 1) < 0.42 ? 1 : 0) : 0, hg = f >= 52 && f < 82 ? 1 : f >= 82 && f < 90 ? 1 - (f - 82) / 8 : f >= 207 && f < 219 ? 1 : f >= 219 && f < 226 ? mische(1, 0.62, lin(f, 219, 6)) : f >= 226 ? 0.62 : 0;
    const stK = f > 66 ? 26 * sanft(lin(f, 67, 8)) : 0, stG = 250 * sanft(lin(f, 82, 8)), ueb = sanft(lin(f, 86, 9));
    let st = 0; if (f >= ACHT[0]) st = STRICH_ * Math.min(8, Math.floor(Math.max(0, n8) + 0.4)) / 8; const KIPP = 180; if (f > KIPP + 6) st = STRICH_ * (1 - sanft(lin(f, KIPP + 6, 7))); if (f > 216) st = STRICH_ * sanft(lin(f, 219, 6));
    let s = steg(90, 1830, 800, 960, 70, 26, 6);
    // Sack mit Mehl
    const berg = form(`M${SACK - 176},${OBEN + 30}Q${SACK - 120},${OBEN - 40} ${SACK - 20},${OBEN - 62}Q${SACK + 90},${OBEN - 50} ${SACK + 176},${OBEN + 30}Z`, R, 5), sack = form(`M${SACK - 190},${OBEN + 24}Q${SACK},${OBEN + 74} ${SACK + 190},${OBEN + 24}L${SACK + 214},${BO - 60}Q${SACK + 210},${BO - 22} ${SACK + 160},${BO - 24}H${SACK - 160}Q${SACK - 210},${BO - 22} ${SACK - 214},${BO - 60}Z`, INK, 6) + form(`M${SACK - 200},${OBEN + 6}Q${SACK},${OBEN + 62} ${SACK + 200},${OBEN + 6}L${SACK + 206},${OBEN + 48}Q${SACK},${OBEN + 106} ${SACK - 206},${OBEN + 48}Z`, WEISS, 5);
    const imSack = p => p[1] > 470 && Math.abs(p[0] - SACK) < 130 && Math.abs(p[2]) > 86, K = loeffel(S, KL, k, S.mk(f), hk, R, true), D = loeffel(S, GR, g, S.mg(f), hg, R, false);
    const hinter = imSack(g) && f < 212; if (hinter) s += D; if (imSack(k) && f < 128) s += K; s += berg + sack;
    s += glas(520, stK, R) + glas(1400, stG, R, ueb);
    // Becher und die Hand, die ihn bringt und leert
    const da = haus(lin(f, 112, 13)), leer = sanft(lin(f, KIPP - 2, 8)) * (1 - sanft(lin(f, KIPP + 13, 8))), bx = BX + 60 * leer, by = mische(BO - 900, BO + 14, da) - 320 * leer, bw = -96 * leer;
    if (f >= 111) { const a = bw * RAD, gx = bx + 150 * Math.cos(a) + 121 * Math.sin(a), gy = by + 150 * Math.sin(a) - 121 * Math.cos(a), fort = f < 176 ? sanft(lin(f, 127, 10)) * (1 - haus(lin(f, 168, 9))) : sanft(lin(f, 203, 10)); 
      s += becher(bx, by, bw, st, R) + (fort < 1 ? gedreht(gx + 700 * fort, gy - 700 * fort, bw * 0.45, S.h) : ""); if (f > KIPP + 5 && f < KIPP + 14) s += riesel(bx - 236, by - 40, OBEN - 40, 90, f); }
    if (!imSack(k) || f >= 128) s += K; if (!hinter) s += D;
    if (f > 64 && f < 74) s += riesel(545, 590, BO - 20, 24, f); if (f > 79 && f < 93) s += riesel(1400, 500, 660, 150, f) + riesel(1400, 480, 650, 100, f + 3); if (f > 218 && f < 226) s += riesel(985, 560, 740, 60, f);
    for (const t of [176, 226]) if (f >= t && f < t + 8) s += strich(`M${BX - 130},${BO + 14 - STRICH_}h-${26 + 6 * (f - t)}M${BX - 128},${BO - 24 - STRICH_}l-${20 + 5 * (f - t)},-14M${BX - 128},${BO + 52 - STRICH_}l-${20 + 5 * (f - t)},14`, 6);
    s += sagt(f, 5, 30, 640, 250, 1) + sagt(f, 12, 33, 1210, 230, -1);
    return kamera(...kam, s);
  });
})();

Object.assign(EFFEKTE, { p106klavier, p106wagen, p106teppich, p106tunnel, p106koffer, p106skulptur, p106glaeser, p106tanz, p106formen, p106loeffel });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p106teppich", [
  ["fedora", "reicht0", 0, 26],
  ["fedora", "hand1", 24, 28],
  ["fedora", "reicht1", 37, 49],
  ["fedora", "reicht0", 59, 71],
  ["fedora", "reicht1", 65, 71],
  ["fedora", "reicht0", 228, 267],
]);
ruhig("p106tunnel", [
  ["melone", "reicht0", 193, 195],
  ["melone", "reicht0", 212, 263],
]);
ruhig("p106skulptur", [
  ["schiebermuetze", "reicht0", 199, 212],
  ["schiebermuetze", "reicht1", 199, 212],
  ["schiebermuetze", "reicht0", 232, 271],
]);
