/* Metaphern, Paket 108: Silo, See, Wolke und Brunnen (1080 bis 1089). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1080 Loch im Silo ---------------------------------------------------- */
const p108silo = (() => {
  const G = 3.3, BO = 880, BR = 380, W = 26, X = [500, 960, 1420], OB = 210, LY = 512, LR = 74, B1 = 104, B2 = 176, L = [500, 452, 836];
  /* Körner als feste Muster: Punkte, Dreiecke, Striche */
  const korn = (i, art) => { let d = "", e = ""; for (let k = 0; k < 330; k++) { const x = X[i] - BR / 2 + 10 + (BR - 20) * zufall(k * 1.7 + i * 40), y = OB + 40 + (BO - OB - 50) * ((k + zufall(k * 3.3)) / 330), w = PI2 * zufall(k * 5.1); if (art === 0) e += `<circle cx="${r1(x)}" cy="${r1(y)}" r="7"/>`; else if (art === 1) e += `<polygon points="${ecken([0, 1, 2].map(q => [x + 11 * Math.cos(w + q * PI2 / 3), y + 11 * Math.sin(w + q * PI2 / 3)]))}"/>`; else d += `M${r1(x - 9 * Math.cos(w))},${r1(y - 9 * Math.sin(w))}L${r1(x + 9 * Math.cos(w))},${r1(y + 9 * Math.sin(w))}`; } return art === 2 ? strich(d, 5) : `<g fill="${art === 0 ? INK : WEISS}" stroke="${INK}" stroke-width="${r1(3.5 * Q)}" stroke-linejoin="round">${e}</g>`; };
  return film("p108a", 266, function (f, R, S) {
    if (!S.k) S.k = [korn(0, 0), korn(1, 1), korn(2, 2), korn(2, 1), korn(1, 0)];
    const kam = lauf(f, [[0, [X[0] + 10, 400, 2.5]], [20, [X[0] + 40, 410, 2.3]], [52, [960, 520, 1.08]], [66, [1100, 540, 1.15]], [88, [1330, 620, 1.75]], [B1 + 8, [1290, 610, 1.7]], [B1 + 44, [1230, 540, 1.35]], [B2 - 14, [860, 480, 1.6]], [B2 + 8, [820, 480, 1.6]], [226, [960, 480, 1.35]], [258, [960, 480, 1.35]]]); sicht(kam[2]);
    /* Pegel: erst fließt es von der Mitte nach rechts, dann von links in die Mitte */
    const u1 = fahrt(f, B1 + 4, 52, 0.2), u2 = fahrt(f, B2 + 4, 40, 0.2);
    const P = [mische(L[0], 588, u2), mische(L[1], 588, u1), mische(mische(L[2], 700, u1), 604, u2)];
    let s = steg(-60, 1980, 850, 990, 70, 24);
    const kegel = (i, y) => `M${X[i] - BR / 2},${BO}V${r1(y + 14)}Q${X[i] - 90},${r1(y + 4)} ${X[i]},${r1(y - 2)}Q${X[i] + 90},${r1(y + 4)} ${X[i] + BR / 2},${r1(y + 14)}V${BO}Z`;
    [0, 1, 2].forEach(i => {
      s += kiste(X[i] - BR / 2, OB, BR, BO - OB, PAPIER, 0) + `<clipPath id="p108s${i}"><path d="${kegel(i, P[i])}"/></clipPath>` + form(kegel(i, P[i]), WEISS, 5) + `<g clip-path="url(#p108s${i})">`;
      if (i === 2) { const g = P[2] < L[2] - 2 ? L[2] : 2000; s += `<clipPath id="p108sa"><rect x="0" y="${L[2]}" width="1920" height="400"/></clipPath><clipPath id="p108sb"><rect x="0" y="0" width="1920" height="${L[2]}"/></clipPath><g clip-path="url(#p108sa)">${S.k[2]}</g><g clip-path="url(#p108sb)">${S.k[3]}</g>`; }
      else if (i === 1 && f > B2 + 4) { const k = 588 + 30 * u2; s += `<clipPath id="p108sc"><rect x="0" y="${r1(k)}" width="1920" height="500"/></clipPath><clipPath id="p108sd"><rect x="0" y="0" width="1920" height="${r1(k)}"/></clipPath><g clip-path="url(#p108sc)">${S.k[1]}</g><g clip-path="url(#p108sd)">${S.k[4]}</g>`; }
      else s += S.k[i];
      s += `</g>`; });
    /* Figuren */
    const sitz = (wer, i, y, blick, mehr = {}) => { const q = Math.sin(blick * Math.PI / 180); return { wer, x: X[i], y, g: G, blick, sitz: [X[i] + (mehr.dx || 0), y - 4], beine: [0, 1].map(j => ({ fuss: [X[i] + (mehr.dx || 0) + (q || 0.3) * (27 + 5 * j) * G, y + 8 + 4 * j] })), lid: MENSCH.lid(f, i * 9), arme: [{}, {}] }; };
    const dreh = (ab, a, b) => mische(a, b, sanft(lin(f, ab, 9)));
    let A = sitz("walrossbart", 0, P[0], f < B2 ? dreh(34, 60, 90) : 90), M = null, C = null;
    Object.assign(A, miene(f, [[0, "ruhig"], [12, "froh"], [40, "ernst"], [B1, "ruhig"], [B2 - 14, "ratlos", { seh: [1, 0.2] }], [B2 + 2, "staunt", { seh: [1, 0.2] }], [B2 + 30, "froh"]]));
    if (f < 40) { const isst = 0.5 + 0.5 * Math.sin(f * 0.55 - 1.2), q = [A.x + 30, P[0] - 34 * G - 0], k = [A.x + 14 * G, P[0] - 12 * G]; A.arme = [{ zu: [A.x - 14, P[0] - 14 * G], hand: "faust" }, { zu: punkt(k, [A.x + 13 * G, P[0] - 34 * G], sanft(isst)), hand: "faust", haelt: true }]; }
    const steigt = f >= B1 + 60, zuM = f > B1 + 58;
    { const wink = f > B2 + 34 ? sanft(lin(f, B2 + 34, 8)) : 0; if (wink) A.arme = [{}, { zu: [A.x + 24 * G, P[0] - 46 * G - 6 * Math.sin(f * 0.7) * (f < B2 + 62)], hand: "offen" }]; }
    /* Mitte: sinkt, schaut nach rechts, bohrt dann nach links */
    { let b = f < B1 ? 30 : f < B1 + 36 ? dreh(B1, 30, 90) : f < B2 + 30 ? dreh(B1 + 36, 90, 270) : 270 + 30 * sanft(lin(f, B2 + 30, 8)); M = sitz("pferdeschwanz", 1, P[1], b, { dx: f > B1 + 30 ? -46 * sanft(lin(f, B1 + 36, 9)) * (1 - sanft(lin(f, B2 + 14, 10))) : 0 });
      Object.assign(M, miene(f, [[0, "ruhig"], [60, "ruhig"], [B1 - 18, "ratlos"], [B1 + 2, "staunt", { seh: [0.6, 0.8] }], [B1 + 40, "froh"], [B1 + 60, "muehe"], [B2 + 6, "froh"]])); }
    /* rechts: steht auf dem Rest, bohrt, wird vom Korn gehoben */
    { const bohrt = f < B1 + 6, hoch = sanft(lin(f, B1 + 14, 12)); const st = { wer: "schiebermuetze", x: X[2] - 70, y: L[2] + 2, g: G, blick: 270, lid: MENSCH.lid(f, 21), beine: fussstand(X[2] - 70, L[2] + 2, G, 270), arme: [{}, {}] };
      const si = sitz("schiebermuetze", 2, P[2], 270 - 0, { dx: 20 }); if (f < B1 + 12) C = st; else if (hoch < 1) { C = MENSCH.misch(st, { ...si, sitz: undefined, x: X[2] + 20, y: P[2] + 60, beine: fussstand(X[2] + 20, P[2] + 70, G, 270) }, hoch); C.y = mische(L[2], P[2] + 60, hoch); C.beine = fussstand(C.x, C.y, G, 270); } else { C = si; }
      Object.assign(C, miene(f, [[0, "sorge", { seh: [0.2, 0.9] }], [70, "ernst"], [80, "muehe"], [B1 + 6, "staunt"], [B1 + 30, "froh"]])); }
    /* Bohrwinde: Spitze an der Wand, Kurbel dreht; u Vorschub */
    const bohrer = (spitze, ri, dreht) => { const x = spitze[0], y = spitze[1], a = dreht * 0.9, k = 34 * Math.cos(a); return strich(`M${x},${y}H${x + ri * 40}`, 9, INK) + strich(`M${x + ri * 40},${y}H${x + ri * 58}V${r1(y - k)}H${x + ri * 92}V${y}H${x + ri * 122}`, 12) + strich(`M${x + ri * 40},${y}H${x + ri * 58}V${r1(y - k)}H${x + ri * 92}V${y}H${x + ri * 122}`, 5, WEISS) + kiste(x + ri * 75 - 15, y - k - 11, 30, 22, INK, 3) + ring(x + ri * 128, y, 17, GRUEN, 5); };
    const WR = [X[1] + BR / 2, X[2] - BR / 2], WL = [X[0] + BR / 2, X[1] - BR / 2]; let bo = "";
    const b1 = f > 72 && f < B1 + 5, b2 = f > B2 - 28 && f < B2 + 5;
    if (b1) { const rein = haus(lin(f, 72, 8)), sp = [WR[1] + 12 + 60 * (1 - rein) - 50 * lin(f, 82, B1 - 82), LY]; bo = bohrer(sp, 1, f > 80 ? f : 0); const k = 34 * Math.cos((f > 80 ? f : 0) * 0.9); C.arme = [greif([sp[0] + 75, sp[1] - k], rein, { hand: "faust", haelt: true }), greif([sp[0] + 128, sp[1]], rein, { hand: "faust", haelt: true })]; }
    const nach = (p, x, ab) => { const u = 1 - sanft(lin(f, ab, 8)); if (u > 0) p.arme = [greif([x + 37, LY], u, { hand: "faust" }), greif([x + 90, LY], u, { hand: "faust" })]; };
    if (f >= B1 + 5 && f < B1 + 13) nach(C, WR[1], B1 + 5); if (f >= B2 + 5 && f < B2 + 13) nach(M, WL[1], B2 + 5);
    if (b2) { const rein = haus(lin(f, B2 - 28, 8)), sp = [WL[1] + 12 + 60 * (1 - rein) - 50 * lin(f, B2 - 20, 20), LY]; bo = bohrer(sp, 1, f > B2 - 20 ? f : 0); const k = 34 * Math.cos((f > B2 - 20 ? f : 0) * 0.9); M.arme = [greif([sp[0] + 75, sp[1] - k], rein, { hand: "faust", haelt: true }), greif([sp[0] + 128, sp[1]], rein, { hand: "faust", haelt: true })]; }
    if (f >= B2 + 5) { const u = sanft(lin(f, B2 + 5, 10)); bo = gedreht(mische(X[1] - 120, X[1] + 60, u), mische(LY, P[1] - 14, u) - 60 * Math.sin(Math.PI * u), 0, bohrer([0, 0], 1, 0)); }
    s += stelle(A).svg + stelle(M).svg + stelle(C).svg + bo;
    /* Wände, Löcher, Dächer */
    const wand = (x, auf) => { const r = LR * auf; return r > 4 ? kiste(x, OB, W, LY - r - OB, INK, 4) + kiste(x, LY + r, W, BO - LY - r, INK, 4) : kiste(x, OB, W, BO - OB, INK, 4); };
    const a1 = haus(lin(f, B1, 5)), a2 = haus(lin(f, B2, 5));
    s += [0, 1, 2].map(i => wand(X[i] - BR / 2 - W, i === 2 ? a1 : i === 1 ? a2 : 0) + wand(X[i] + BR / 2, i === 1 ? a1 : i === 0 ? a2 : 0)).join("");
    for (const [w, a] of [[WL, a2], [WR, a1]]) if (a > 0.05) s += strich(`M${w[0]},${LY - LR * a}H${w[1]}M${w[0]},${LY + LR * a}H${w[1]}`, 7);
    s += X.map((x, i) => eck([[x - BR / 2 - W - 14, OB], [x - 50, OB - 110], [x + 50, OB - 110], [x + BR / 2 + W + 14, OB]], WEISS, 6) + kiste(x - 50, OB - 136, 100, 28, INK, 5) + strich(`M${x - 24},${OB - 108}L${x - 80},${OB - 4}M${x + 24},${OB - 108}L${x + 80},${OB - 4}`, 4) + kiste(x - BR / 2 - W - 10, BO, BR + 2 * W + 20, 26, INK, 4)).join("");
    /* Strahl aus Korn */
    const strahl = (ab, x, unten, art, dau) => { if (f < ab || f > ab + dau + 8) return ""; const n = f - ab, dick = 1 - sanft(lin(f, ab + dau - 14, 20)); let d = ""; const k = Math.round(46 * dick); for (let i = 0; i < k; i++) { const t = ganz(n / 15 + zufall(i * 1.3), 1), T = n / 15; if (t > T) continue; const v = 90 + 90 * zufall(i * 2.7), px = x - 46 + (46 + v) * t, py = LY + LR * (0.95 - 1.5 * zufall(i * 4.1) * dick) + (unten - LY - 40) * t * t; d += art === 1 ? eck([0, 1, 2].map(q => [px + 13 * Math.cos(i + f * 0.2 + q * 2.1), py + 13 * Math.sin(i + f * 0.2 + q * 2.1)]), WEISS, 3.5) : ring(px, py, 8, INK, 2); } return d; };
    s += strahl(B1 + 2, WR[1] + 0, P[2], 1, 56) + strahl(B2 + 2, WL[1], P[1], 0, 40);
    if (f >= B1 && f < B1 + 7) s += schlag(f - B1, WR[1] + 10, LY, 90, 7, -1.3, 1.3, 30, 7);
    if (f >= B2 && f < B2 + 7) s += schlag(f - B2, WL[1] + 10, LY, 90, 7, -1.3, 1.3, 30, 7);
    return kamera(...kam, s);
  });
})();
/* ---- 1081 Rufe von Turm zu Turm ------------------------------------------- */
const p108turm = (() => {
  const G = 3.6, BO = 900, OBEN = [[250, 330], [960, 250], [1670, 330]], FUSS = [[715, BO], [960, BO], [1205, BO]], RU = 168, D = 44;
  const zeichen = (art, r, fuell = WEISS) => art === 0 ? eck([[-r, r * 0.85], [0, -r * 0.95], [r, r * 0.85]], fuell, 5) : art === 1 ? kiste(-r * 0.85, -r * 0.85, r * 1.7, r * 1.7, fuell, 5) : ring(0, 0, r * 0.95, fuell, 5);
  /* Rufblase: eckig, mit Spitze zum Mund, treibt mit dem Wind und wird dabei unsicher */
  const ruf = (n, dau, von, bis, a, b) => { if (n < 0 || n > dau + 6) return ""; const t = fahrt(n, 0, dau, 0.12), u = haus(lin(n, 0, 6)) * (1 - sanft(lin(n, dau, 6))), x = mische(von[0], bis[0], t), y = mische(von[1], bis[1], t) - 60 * Math.sin(Math.PI * t) + 9 * Math.sin(n * 0.9), w = 9 * Math.sin(n * 0.5) * t, z = klemme((t - 0.38) / 0.24); return gedreht(x, y, w, form("M-78,-56L70,-62L80,44L-10,50L-44,82L-40,50L-74,48Z", WEISS, 6) + (z <= 0 || z >= 1 ? bei(0, -6, zeichen(z <= 0 ? a : b, 32)) : gedreht(0, -6, 40 * Math.sin(n), eck(Array.from({ length: 9 }, (_, i) => { const q = i * PI2 / 9, r = 32 * (0.7 + 0.5 * zufall(i + Math.floor(n / 3) * 7)); return [r * Math.cos(q), r * Math.sin(q)]; }), WEISS, 5))), u); };
  return film("p108b", 268, function (f, R, S) {
    const kam = lauf(f, [[0, [330, 110, 1.75]], [22, [390, 110, 1.65]], [50, [930, 50, 1.6]], [70, [990, 50, 1.6]], [100, [1560, 110, 1.65]], [122, [1580, 110, 1.65]], [138, [1400, 420, 1.4]], [158, [960, 760, 1.9]], [RU, [960, 740, 1.7]], [186, [960, 560, 1.08]], [216, [960, 660, 1.5]], [238, [960, 670, 1.6]], [260, [960, 670, 1.6]]]); sicht(kam[2]);
    let s = [[430, 640, 1.1], [1500, 700, 0.9], [640, 90, 0.8], [1290, 110, 1]].map(([x, y, g], i) => bei(x + 10 * Math.sin(f / 60 + i), y, NATUR.wolke(0, 0, 200 * g, { form: i % 3, strich: 4 * Q }))).join("") + steg(300, 1620, 840, 990, 50, 24);
    /* schiefe Türme: oben weit auseinander, unten zwei Schritte */
    const turm = i => { const [o, u] = [OBEN[i], FUSS[i]], dx = u[0] - o[0], dy = u[1] - o[1], n = [dy / Math.hypot(dx, dy), -dx / Math.hypot(dx, dy)], p = t => punkt(o, u, t), q = (t, k) => [p(t)[0] + n[0] * k, p(t)[1] + n[1] * k]; let d = eck([[o[0] - D, o[1] + 20], [o[0] + D, o[1] + 20], [u[0] + D, u[1]], [u[0] - D, u[1]]], WEISS, 6);
      const N = i === 1 ? 9 : 11; for (let k = 1; k < N; k++) { const a = punkt([o[0], o[1] + 20], u, k / N); d += strich(`M${r1(a[0] - D)},${r1(a[1])}H${r1(a[0] + D)}` + (k % 2 ? `M${r1(a[0] - 10)},${r1(a[1])}l${r1(dx / N)},${r1((dy - 20) / N)}` : `M${r1(a[0] - 26)},${r1(a[1])}l${r1(dx / N)},${r1((dy - 20) / N)}M${r1(a[0] + 22)},${r1(a[1])}l${r1(dx / N)},${r1((dy - 20) / N)}`), 3); }
      [0.3, 0.62].forEach(t => { const a = p(t); d += kiste(a[0] - 17, a[1] - 26, 34, 52, INK, 4); });
      d += kiste(o[0] - 96, o[1], 192, 26, INK, 5); return d; };
    s += turm(0) + turm(2) + turm(1) + kiste(FUSS[1][0] - 26, BO - 104, 52, 104, INK, 5);
    /* Rutschen: Weg auf der oberen Kante der schiefen Türme */
    const rutsche = (i, ab) => { const r = i ? -1 : 1, t = klemme((f - ab - 8) / 20), e = t * t * (1.6 - 0.6 * t), a = [OBEN[i][0] + r * D, OBEN[i][1] + 20], b = [FUSS[i][0] + r * D, FUSS[i][1]]; return { t, p: punkt(a, b, e), w: Math.atan2(b[1] - a[1], Math.abs(b[0] - a[0])) * 180 / Math.PI }; };
    const wind = [0, 1, 2].map(i => { const x = ganz(f * 26 + i * 700, 2300) - 200, y = 150 + i * 90; return strich(`M${x},${y}h120q40,-4 34,-26q-14,-16 -26,2`, 4); }).join("");
    const A = (() => { let p; if (f < RU) { p = { wer: "zylinder", x: OBEN[0][0], y: OBEN[0][1], g: G, blick: 90, beine: fussstand(OBEN[0][0], OBEN[0][1], G, 90) }; }
      else { const q = rutsche(0, RU); if (q.t < 1) { const u = sanft(lin(f, RU, 8)), X = mische(OBEN[0][0], q.p[0], u), Y = mische(OBEN[0][1], q.p[1], u); p = { wer: "zylinder", x: X, y: Y, g: G, blick: 90, sitz: u > 0.6 ? [X + 4, Y - 2] : undefined, lehne: -18 * u, beine: u > 0.6 ? [{ fuss: [X + 34 * G * 0.75, Y + 34 * G * 0.62], winkel: 30 }, { fuss: [X + 30 * G * 0.75, Y + 38 * G * 0.62], winkel: 30 }] : fussstand(X, Y, G, 90) }; } else p = spiel(f, { wer: "zylinder", x: 764, y: BO, g: G, blick: 90, saat: 3, arme: [{}, {}] }, [[RU + 30, "geh", 792, { dauer: 6 }]]); } p.arme = [{}, {}]; p.lid = MENSCH.lid(f, 3); return p; })();
    const C = (() => { let p; const ab = RU + 7; if (f < ab) p = { wer: "schirmmuetze", x: OBEN[2][0], y: OBEN[2][1], g: G, blick: 270, beine: fussstand(OBEN[2][0], OBEN[2][1], G, 270) }; else { const q = rutsche(2, ab); if (q.t < 1) { const u = sanft(lin(f, ab, 8)), X = mische(OBEN[2][0], q.p[0], u), Y = mische(OBEN[2][1], q.p[1], u); p = { wer: "schirmmuetze", x: X, y: Y, g: G, blick: 270, sitz: u > 0.6 ? [X - 4, Y - 2] : undefined, lehne: 18 * u, beine: u > 0.6 ? [{ fuss: [X - 34 * G * 0.75, Y + 34 * G * 0.62], winkel: 30 }, { fuss: [X - 30 * G * 0.75, Y + 38 * G * 0.62], winkel: 30 }] : fussstand(X, Y, G, 270) }; } else p = spiel(f, { wer: "schirmmuetze", x: 1156, y: BO, g: G, blick: 270, saat: 5, arme: [{}, {}] }, [[ab + 30, "geh", 1128, { dauer: 6 }]]); } p.arme = [{}, {}]; p.lid = MENSCH.lid(f, 9); return p; })();
    /* Mitte: ruft weiter, kommt am Ende aus der Tür */
    const unten = f >= 204; const M = unten ? { wer: "lockenmaehne", x: 960, y: BO + 8, g: G, blick: 0, beine: fussstand(960, BO + 8, G, 0) } : { wer: "lockenmaehne", x: 960, y: OBEN[1][1], g: G, blick: f < 66 ? 270 : 270 - 180 * sanft(lin(f, 66, 8)), beine: null }; if (!M.beine) M.beine = fussstand(M.x, M.y, G, M.blick); M.arme = [{}, {}]; M.lid = MENSCH.lid(f, 7);
    Object.assign(A, miene(f, [[0, "ruft"], [26, "ruhig"], [100, "ratlos"], [126, "sorge"], [158, "ruhig", { seh: [0.5, 0.9] }], [RU, "froh"], [RU + 28, "ruhig"], [224, "froh"]]));
    Object.assign(M, miene(f, [[0, "ruhig"], [44, "staunt"], [54, "ratlos"], [70, "ruft"], [92, "ruhig"], [204, "staunt", { seh: [-0.4, 0.4] }], [232, "froh"]]));
    Object.assign(C, miene(f, [[0, "ruhig"], [96, "staunt"], [108, "froh"], [RU, "froh"], [RU + 38, "staunt", { seh: [0.8, 0.3] }], [232, "froh"]]));
    /* Hände: Dreieck links, Trichter am Mund, Ball rechts */
    const gibt = sanft(lin(f, 208, 10)), nimmt_ = sanft(lin(f, 222, 6)), hoch = haus(lin(f, 106, 8)) * (1 - sanft(lin(f, 158, 10)));
    const kA = stelle({ ...A, ding: "" }).kopf, kM = stelle({ ...M, ding: "" }).kopf;
    A.arme = f < 28 ? [{ zu: [A.x + 20 * G * 0.6, A.y - 30 * G], hand: "faust", haelt: true }, { zu: [kA[0] + 19 * G, kA[1] + 5 * G], hand: "offen" }] : f >= RU + 30 ? [{ zu: [mische(A.x + 40, 906, gibt), A.y - mische(34, 44, gibt) * G], hand: "faust", haelt: true }, {}] : f >= RU ? [{ zu: [A.x + 13 * G, A.y - (A.sitz ? 14 : 30) * G], hand: "faust", haelt: true }, { zu: [A.x - 6 * G, A.y - (A.sitz ? 40 : 30) * G], hand: "offen" }] : [{ zu: [A.x + 20 * G * 0.6, A.y - 30 * G], hand: "faust", haelt: true }, {}];
    if (nimmt_ >= 1) A.arme = [greif([906, A.y - 44 * G], 1 - sanft(lin(f, 228, 8)), { hand: "offen" }), {}];
    if (!unten) { const w1 = sanft(lin(f, 38, 7)) * (1 - sanft(lin(f, 56, 7))), w2 = sanft(lin(f, 72, 7)) * (1 - sanft(lin(f, 92, 7))); if (w2 > 0) M.arme = [{}, greif([kM[0] + 19 * G, kM[1] + 5 * G], w2, { hand: "offen" })]; if (w1 > 0) M.arme = [greif([kM[0] - 15 * G, kM[1] + 2 * G], w1, { hand: "offen" }), {}]; }
    else { const m = sanft(lin(f, 214, 8)); M.arme = [greif([mische(914, 944, nimmt_), M.y - 45 * G], m, { hand: "faust", haelt: true }), greif([mische(1000, 976, nimmt_), M.y - 45 * G], m, { hand: "faust", haelt: true })]; }
    if (hoch > 0) C.arme = [{}, greif([C.x - 14 * G, C.y - 88 * G], hoch, { hand: "faust", haelt: true })]; else if (f < 170) C.arme = f > 96 ? [{ zu: [C.x - 10, C.y - 32 * G], hand: "faust", haelt: true }, {}] : [{}, {}]; else if (C.sitz) C.arme = [{ zu: [C.x + 6 * G, C.y - 40 * G], hand: "offen" }, {}];
    const sA = stelle({ ...A, ding: "@@" }), sM = stelle(M), sC = stelle({ ...C, ding: "@@" });
    const hA = sA.haende[0], tri = f < 222 ? [hA[0] + 8, hA[1] - 30] : [960, M.y - 48 * G];
    const ball = hoch > 0.4 ? bei(sC.haende[1][0] - 4, sC.haende[1][1] - 34, ring(0, 0, 32, INK, 5) + strich("M-28,-10Q0,8 28,-10M-6,-31Q-14,0 -2,31", 4, WEISS)) : "";
    if (f < 134) s += wind;
    if (f < 160) s += sM.svg;
    s += sC.svg.replace("@@", ball);
    if (unten) s += sM.svg;   /* die Übergabe geschieht vor der mittleren Person: erst sie, dann Arm und Dreieck */
    s += sA.svg.replace("@@", f < 222 ? bei(...tri, zeichen(0, 30, GRUEN)) : "") + (f >= 222 ? bei(...tri, zeichen(0, 30, GRUEN)) + sM.haende.map(h => ring(h[0], h[1], 5 * G, WEISS, 5)).join("") : "");
    s += ruf(f - 10, 34, [OBEN[0][0] + 190, 20], [800, -60], 0, 1) + ruf(f - 74, 28, [1130, -60], [1500, 10], 1, 2);
    if (f >= RU + 28) s += staub(f - RU - 28, 772, BO, 0.8, 9, 12); if (f >= RU + 35) s += staub(f - RU - 35, 1148, BO, 0.8, 9, 12);
    return kamera(...kam, s);
  });
})();
/* ---- 1082 Bojen gehen unter ----------------------------------------------- */
const p108bojen = (() => {
  const G = 4.6, WY = 640, FX = 1120, SINK = [66, 78, 88, 96, 103], ZUG = [168, 188];
  const BO = [[330, 700, 1, 0], [620, 610, 0.72, 1], [840, 760, 1.15, 2], [1420, 620, 0.75, 3], [1640, 740, 1.1, 4]];
  const bild = (i, r) => i === 0 ? eck([[-r, r * 0.8], [0, -r], [r, r * 0.8]], WEISS, 4.5) : i === 1 ? kiste(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6, WEISS, 4.5) : i === 2 ? ring(0, 0, r * 0.9, WEISS, 4.5) + ring(0, 0, r * 0.35, INK, 2) : i === 3 ? strich(`M${-r},0H${r}M0,${-r}V${r}`, 8) : strich(`M${-r},${-r * 0.6}H${r}M${-r},0H${r}M${-r},${r * 0.6}H${r * 0.3}`, 7);
  const boje = (art, w) => gedreht(0, 0, w, form("M-62,18Q-54,-34 -26,-44H26Q54,-34 62,18Q0,40 -62,18Z", INK, 5) + strich("M-57,-6Q0,14 57,-6", 9, WEISS) + strich("M0,-44V-96", 9) + kiste(-54, -200, 108, 106, WEISS, 6) + bei(0, -147, bild(art, 30)) + (art === 2 ? ring(0, -214, 13, GRUEN, 4) : ""));
  const kreise = (x, y, n, g) => [0, 9, 18].map(a => { const t = (n - a) / 30; return t > 0 && t < 1 ? `<ellipse cx="${x}" cy="${y}" rx="${r1((30 + 150 * t) * g)}" ry="${r1((9 + 40 * t) * g)}" fill="none" stroke="${INK}" stroke-width="${r1(4 * (1 - t) * Q + 1)}"/>` : ""; }).join("");
  const halm = (x, y, h, w, art) => { const k = [x + Math.sin(w) * h * 0.35, y - h]; return art ? strich(`M${r1(x)},${r1(y)}Q${r1(x)},${r1(y - h * 0.6)} ${r1(k[0])},${r1(k[1])}`, 5.5) + gedreht(k[0], k[1], w * 24, kiste(-8, -4, 16, 58, INK, 3) + strich("M0,-4V-26", 4)) : form(`M${r1(x - 7)},${r1(y)}Q${r1(x - 4)},${r1(y - h * 0.6)} ${r1(k[0] + 14 * Math.sign(w || 1))},${r1(k[1])}Q${r1(x + 10)},${r1(y - h * 0.5)} ${r1(x + 7)},${r1(y)}Z`, WEISS, 4.5); };
  const HALME = Array.from({ length: 46 }, (_, i) => { const v = zufall(i * 1.9); return { x: -60 + 2040 * ((i + 0.6 * zufall(i)) / 46), y: i % 3 === 0 ? 900 + 60 * v : 560 + 90 * v, h: (i % 3 === 0 ? 240 : 150) + 130 * zufall(i * 4.4), w: (zufall(i * 7.1) - 0.5) * 1.5, art: i % 3 === 1, ab: 98 + 44 * zufall(i * 2.7) }; }).filter(h => !(h.y > 850 && Math.abs(h.x - 1090) < 230));
  return film("p108c", 266, function (f, R, S) {
    const kam = lauf(f, [[0, [840, 650, 2.4]], [18, [850, 650, 2.2]], [50, [960, 560, 1.05]], [110, [960, 560, 1]], [146, [1060, 560, 1.12]], [ZUG[0], [1120, 520, 1.55]], [ZUG[1], [1120, 520, 1.55]], [206, [1080, 610, 1.8]], [232, [1080, 610, 1.8]], [256, [1100, 520, 1.2]], [258, [1100, 520, 1.2]]]); sicht(kam[2]);
    const trueb = sanft(lin(f, 96, 40)), y0 = 520;
    let s = NATUR.wolke(420 - f * 0.3, 210, 300, { strich: 4.5 * Q }) + NATUR.wolke(1500 - f * 0.2, 150, 230, { form: 1, strich: 4.5 * Q });
    /* fernes Ufer, Wasser mit Moiré, später dickes Raster mit Blasen */
    const ufer = form(`M-100,${y0}Q200,${y0 - 60} 520,${y0 - 18}T1100,${y0 - 24}T1700,${y0 - 40}T2060,${y0}V${y0 + 20}H-100Z`, WEISS, 5);
    s += ufer + `<rect x="-100" y="${y0}" width="2160" height="700" fill="${WEISS}"/>` + NATUR.moire("p108mo", f, { tempo: 0.9 }) + `<rect x="-100" y="${y0}" width="2160" height="700" fill="url(#p108mo)" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>`;
    if (trueb > 0) s += Array.from({ length: 13 }, (_, i) => { const x = 60 + i * 150 + 40 * Math.sin(i * 3), y = 600 + 330 * zufall(i * 1.3), a = haus(lin(f, 98 + i * 3, 16)) * (90 + 90 * zufall(i)); return a > 1 ? `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(a * 0.24)}" fill="${i % 2 ? WEISS : R}" stroke="${INK}" stroke-width="${r1(4.5 * Q)}"/>` + strich(`M${r1(x - a * 0.4)},${r1(y)}q14,-9 28,0M${r1(x + a * 0.2)},${r1(y + 5)}q12,-8 24,0`, 3) : ""; }).join("");
    if (trueb < 1) s += strich(Array.from({ length: 12 }, (_, i) => `M${r1(ganz(i * 190 + f * 1.4, 2100) - 80)},${r1(570 + 380 * zufall(i * 2.2))}q20,-10 40,0t40,0`).join(""), 4, WEISS);
    /* Steg vorn links, ganz unten bleibt frei */
    const stegB = eck([[-60, 860], [420, 800], [470, 826], [-60, 900]], WEISS, 6) + strich("M60,846l10,38M170,832l12,38M280,818l14,36M380,805l16,34", 4) + kiste(120, 876, 22, 110, INK, 4) + kiste(400, 832, 22, 90, INK, 4);
    HALME.filter(h => h.y < 800).forEach(h => { const u = haus(lin(f, h.ab, 20)); if (u > 0.02) s += halm(h.x, h.y, h.h * u, h.w + 0.06 * Math.sin(f * 0.08 + h.x), h.art); });
    /* Bojen: schaukeln, kippen, gehen mit Blubbern unter */
    BO.map((b, i) => [b, SINK[[2, 0, 4, 1, 3][i]]]).sort((a, b) => a[0][1] - b[0][1]).forEach(([[x, y, g, art], ab]) => { const t = lin(f, ab, 18), e = t * t, wog = 5 * Math.sin(f * 0.14 + x), id = `p108b${art}`; if (t < 1) s += `<clipPath id="${id}"><rect x="${x - 300}" y="${y - 500}" width="600" height="${500 + 16 * g}"/></clipPath><g clip-path="url(#${id})">${bei(x, y + wog + 250 * g * e, boje(art, 6 * Math.sin(f * 0.11 + x) + 24 * Math.sin(Math.min(t * 3, 1.57)) * (art % 2 ? -1 : 1) * (t > 0)), ` scale(${g})`)}</g>` + strich(`M${x - 76 * g},${y + 16 * g}q${38 * g},14 ${76 * g},0t${76 * g},0`, 5); s += kreise(x, y + 14 * g, f - ab - 5, g); if (f > ab + 14 && f < ab + 46) s += [0, 1, 2, 3].map(k => { const n = (f - ab - 14 - k * 6) / 9; return n > 0 && n < 1 ? ring(x - 24 + k * 16, y + 6 - 10 * n, (4 + 9 * n) * g, WEISS, 4) : ""; }).join(""); });
    if (f > 128) { const n = haus(lin(f, 128, 10)); s += ring(930, 742 - 14 * n + 5 * Math.sin(f * 0.13), 19 * n, GRUEN, 5) + strich(`M894,752q18,10 36,0t36,0`, 4.5) + kreise(930, 752, f - 128, 0.6); }
    /* Person: watet herein, sinkt bis zu den Knien ein, zieht den Stiefel */
    const PY = WY + 190;
    if (f > 108) {
      const x = mische(2020, FX, fahrt(f, 108, 44, 0.2)), watet = f < 152, tief = 25 * G + (watet ? 5 * Math.sin(f * 0.5) : 0) + 3 * sanft(lin(f, 150, 14)) * G;
      const z = sanft(lin(f, 154, 10)), zerrt = f >= ZUG[0] - 6 && f < ZUG[1] ? 5 * Math.sin(f * 1.5) : 0, raus = haus(lin(f, ZUG[1], 9)), kipp = sanft(lin(f, ZUG[0] - 8, 8)) * (1 - raus);
      const greifpunkt = [x - 26 * G, PY - 6], hoch = [x - 36 * G, PY - 33 * G], hd = punkt(greifpunkt, hoch, raus);
      const p = { wer: "strohhut", x, y: PY + tief, g: G, blick: f < 214 ? 270 : 270 + 60 * sanft(lin(f, 214, 9)), lid: MENSCH.lid(f, 4), beine: fussstand(x, PY + tief, G, 270), lehne: (22 * z * (1 - raus) - 14 * raus * (1 - sanft(lin(f, ZUG[1] + 8, 10)))) * -1 + zerrt * 0.6, arme: [{}, {}] };
      if (z > 0) p.arme = [greif([hd[0] + 14, hd[1] + zerrt], z, { hand: "faust", haelt: true }), greif([hd[0], hd[1] + zerrt], z, { hand: "faust", haelt: true })];
      else p.arme = [{ winkel: [50 + 20 * Math.sin(f * 0.25), 30] }, { winkel: [50 - 20 * Math.sin(f * 0.25), 30] }];
      Object.assign(p, miene(f, [[0, "ruhig"], [142, "sorge", { seh: [-0.4, 0.8] }], [ZUG[0] - 8, "muehe"], [ZUG[1], "froh"], [ZUG[1] + 12, "staunt", { seh: [0.6, -0.1] }], [ZUG[1] + 26, "ratlos", { seh: [-0.2, 0.9] }], [ZUG[1] + 46, "ernst", { seh: [0, 0.1] }]]));
      const st = stelle({ ...p, ding: "@@" }), h = st.haende[1]; let d = "";
      const stiefel = w => gedreht(0, 0, w, form("M-34,-18H32L30,74Q34,92 62,98Q92,106 88,132H-36Z", INK, 6) + strich("M-30,2H28", 6, WEISS) + kiste(-40, 130, 132, 13, WEISS, 5));
      if (raus > 0.02) d = bei(h[0], h[1] + 22, stiefel(8 * Math.sin(f * 0.3) * (1 - lin(f, ZUG[1], 40))) + (f < ZUG[1] + 40 ? [0, 1, 2].map(i => { const t = ganz(f / 13 + i / 3, 1); return form(`M${-10 + i * 30},${146 + 130 * t}q-9,14 0,20q9,-6 0,-20Z`, WEISS, 4); }).join("") : ""));
      s += `<clipPath id="p108ck"><rect x="-100" y="-400" width="2300" height="${PY + 400}"/></clipPath><g clip-path="url(#p108ck)">${st.svg.replace("@@", d)}</g>`;
      s += `<ellipse cx="${r1(x)}" cy="${PY}" rx="70" ry="15" fill="none" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>` + strich(`M${r1(x - 100)},${PY + 14}q40,20 100,18t100,-20`, 4);
      if (f >= 154 && f < ZUG[1]) s += strich(`M${r1(hd[0] - 34)},${PY}q34,14 68,0`, 6);
      if (f >= ZUG[1]) { s += kreise(greifpunkt[0], PY, f - ZUG[1], 0.7) + schlag(f - ZUG[1], greifpunkt[0], PY, 50, 7, Math.PI + 0.3, PI2 - 0.3, 34, 7); }
      if (watet) s += kreise(x + 60, PY, ganz(f, 16) + 6, 0.6);
    }
    s += stegB;
    HALME.filter(h => h.y >= 800).forEach(h => { const u = haus(lin(f, h.ab, 20)); if (u > 0.02) s += halm(h.x, h.y + 70, h.h * u, h.w + 0.07 * Math.sin(f * 0.09 + h.x), h.art); });
    return kamera(...kam, s);
  });
})();
/* ---- 1083 Angel im Datensee ----------------------------------------------- */
const p108angel = (() => {
  const G = 4.4, WY = 560, BO = 470, X = 420, HX = 960, FANG = [[8, 34], [66, 92], [128, 154]];
  /* Tabelle auf Karton, nass; art 0 und 1 unterscheiden sich in einer Zahl */
  const ZAHL = [[7, 4, 2], [3, 8, 5], [9, 1, 6]];
  const tabelle = (art, gruen = 0) => kiste(-92, -78, 184, 156, WEISS, 6) + kiste(-92, -78, 184, 34, INK, 4) + strich("M-74,-61h36M-14,-61h30M42,-61h34", 6, WEISS) + (gruen > 0 ? kiste(-27, -4, 54, 38, GRUEN, 0) : "") + strich("M-92,-6H92M-92,35H92M-31,-44V78M31,-44V78", 4) + ZAHL.map((z, i) => z.map((q, j) => `<text x="${-61 + j * 61}" y="${-13 + i * 41}" font-family="'Space Mono',monospace" font-weight="700" font-size="32" text-anchor="middle" fill="${INK}">${i === 1 && j === 1 && art ? 6 : q}</text>`).join("")).join("");
  const reifen = () => ring(0, 0, 84, INK, 6) + ring(0, 0, 40, PAPIER, 5) + strich(Array.from({ length: 14 }, (_, i) => { const a = i * PI2 / 14; return `M${r1(64 * Math.cos(a))},${r1(64 * Math.sin(a))}L${r1(78 * Math.cos(a + 0.1))},${r1(78 * Math.sin(a + 0.1))}`; }).join(""), 5, WEISS);
  const DING = [() => tabelle(0), reifen, () => tabelle(1)];
  return film("p108d", 264, function (f, R, S) {
    if (!S.grund) S.grund = Array.from({ length: 17 }, (_, i) => { const x = 120 + i * 112 + 30 * Math.sin(i * 5), y = 990 - 40 * zufall(i * 3), w = 70 * (zufall(i * 1.7) - 0.5), a = i % 5; if (Math.abs(x - HX) < 60) return ""; return gedreht(x, y, w, a === 0 ? tabelle(i % 2) : a === 1 ? kiste(-60, -50, 120, 100, WEISS, 5) + strich("M-60,-16H60M-20,-34h40", 5) : a === 2 ? reifen() : a === 3 ? form("M-34,-60H34V-40Q44,-20 40,20Q36,60 0,62Q-36,60 -40,20Q-44,-20 -34,-40Z", WEISS, 5) + strich("M-40,0H40", 5) : ring(0, 0, 46, WEISS, 5) + ring(0, 0, 14, INK, 2), 0.72); }).join("");
    const kam = lauf(f, [[0, [HX, 800, 2]], [12, [HX, 800, 2]], [34, [820, 470, 1.15]], [60, [820, 520, 1.05]], [80, [900, 620, 1.12]], [96, [820, 480, 1.1]], [126, [900, 640, 1.15]], [156, [800, 440, 1.15]], [186, [700, 310, 1.9]], [226, [700, 310, 1.9]], [248, [760, 470, 1.12]], [256, [760, 470, 1.12]]]); sicht(kam[2]);
    let s = NATUR.wolke(1500 - f * 0.25, 130, 280, { strich: 4.5 * Q }) + NATUR.wolke(980 - f * 0.2, 40, 200, { form: 2, strich: 4.5 * Q });
    /* Wasser im Schnitt: Moiré, darunter der Grund voller Dinge */
    const wel = (x, k = 1) => WY + k * (7 * Math.sin(x / 70 + f * 0.13) + 4 * Math.sin(x / 31 - f * 0.1)), pw = []; for (let x = -100; x <= 2020; x += 30) pw.push([x, wel(x)]);
    s += NATUR.moire("p108me", f, { tempo: 0.7 }) + `<path d="${kurve(pw)}V1200H-100Z" fill="${WEISS}"/><path d="${kurve(pw)}V1200H-100Z" fill="url(#p108me)" stroke="${INK}" stroke-width="${r1(6 * Q)}"/>` + S.grund;
    /* Steg */
    s += kiste(-100, BO, 700, 30, WEISS, 6) + strich([0, 1, 2, 3, 4, 5].map(i => `M${40 + i * 100},${BO}v30`).join(""), 4) + kiste(120, BO + 30, 34, 700, INK, 4) + kiste(500, BO + 30, 34, 700, INK, 4);
    /* Was schon gefangen ist, liegt auf dem Steg */
    /* Angelzug: Haken unten, Ruck, hoch, zur Seite auf den Steg */
    let hak = [HX, 900], an = -1, hebt = 0;
    FANG.forEach(([a, b], i) => { if (f >= a) { const u = sanft(lin(f, a, b - a)), v = i < 2 ? sanft(lin(f, b + 2, 14)) : sanft(lin(f, b + 2, 12)), w = i < 2 ? sanft(lin(f, b + 20, 16)) : 0; an = f < b + 18 || i === 2 ? i : -1; hebt = u; hak = punkt(punkt([HX, 900], [HX - 60, 300], u), i < 2 ? [300, 250] : [760, 200], v); if (w > 0) hak = punkt(hak, [HX, 900], w); } });
    const ruck = FANG.reduce((q, [a]) => q + (f >= a - 6 && f < a + 6 ? 1 : 0), 0) * 14 * Math.sin(f * 1.7);
    /* Figur mit Rute */
    const zug = FANG.reduce((q, [a, b]) => Math.max(q, sanft(lin(f, a - 4, 10)) * (1 - sanft(lin(f, b + 18, 12)))), 0), p = { wer: "schirmmuetze", x: X, y: BO, g: G, blick: 90, lid: MENSCH.lid(f, 6), lehne: -12 * zug * (f < 160), beine: fussstand(X, BO, G, 90), arme: [{}, {}] };
    const spitze = [mische(HX - 60, HX - 200, zug), mische(150, 40, zug) + ruck * 0.5], griff = [X + 17 * G - 20 * zug, BO - 42 * G], vorn = [griff[0] + 34, griff[1] - 26];
    const schluss = sanft(lin(f, 162, 12)), t0 = [mische(190, 556, schluss), mische(BO - 82, 250, schluss) - 90 * Math.sin(Math.PI * schluss)];
    p.arme = [greif(griff, 1, { hand: "faust", haelt: true }), greif(vorn, 1, { hand: "faust", haelt: true })];
    if (schluss > 0) { const u = schluss; p.arme = [greif(punkt(griff, [t0[0] - 90, t0[1] + 62], u), 1, { hand: "faust", haelt: true }), greif(vorn, 1, { hand: "faust", haelt: true })]; }
    Object.assign(p, miene(f, [[0, "ruhig"], [6, "muehe"], [36, "froh"], [66, "muehe"], [94, "ratlos", { seh: [0.6, -0.4] }], [128, "muehe"], [156, "froh"], [172, "ruhig", { seh: [0.9, -0.1] }], [192, "ratlos", { seh: [0.9, 0.3] }], [212, "ernst", { seh: [0.9, 0] }], [234, "ratlos", { seh: [0, 0] }]]));
    /* Ablage links: Tabelle 1, dann Reifen */
    const lag = []; if (f >= FANG[0][1] + 18 && schluss === 0) { const u = lin(f, FANG[0][1] + 18, 7), y = mische(250 + 30, BO - 82, u * u); lag.push(bei(mische(300, 190, u), y, DING[0]())); } if (f >= FANG[1][1] + 18) { const u = lin(f, FANG[1][1] + 18, 8), y = mische(280, BO - 88, u * u); lag.push(bei(mische(300, 20, u), y, reifen())); }
    s += lag.join("");
    const st = stelle({ ...p, ding: "@@" }), rute = `<path d="M${griff[0] - 50},${griff[1] + 38}L${vorn[0]},${vorn[1]}Q${r1(mische(vorn[0], spitze[0], 0.6))},${r1(mische(vorn[1], spitze[1], 1.0) - 40 * zug)} ${r1(spitze[0])},${r1(spitze[1])}" fill="none" stroke="${INK}" stroke-width="${r1(11 * Q)}" stroke-linecap="round"/>` + ring(griff[0] + 4, griff[1] + 14, 17, WEISS, 5);
    s += st.svg.replace("@@", rute);
    /* Schnur, Haken, Fang */
    const top = [hak[0], hak[1] - (an >= 0 ? 110 : 0)]; s += strich(`M${r1(spitze[0])},${r1(spitze[1])}Q${r1((spitze[0] + top[0]) / 2 + 20)},${r1((spitze[1] + top[1]) / 2)} ${r1(top[0])},${r1(top[1])}`, 3.5) + bei(top[0], top[1], strich("M0,0V20Q0,38 -15,36Q-26,33 -24,20", 6));
    const pendel = 9 * Math.sin(f * 0.22) * (f < 176 ? 1 : 1 - lin(f, 176, 14)), gr = f > 196 ? 1 : 0;
    if (an >= 0) { const m = [hak[0], hak[1]]; s += gedreht(m[0], m[1] - 90, pendel, bei(0, 90 + 10, an === 2 ? tabelle(1, gr) : DING[an]())); if (m[1] < WY - 60 && f < 250) s += [0, 1, 2, 3].map(i => { const t = ganz(f / 14 + i / 4, 1); return t * 200 + m[1] + 100 < WY ? form(`M${r1(m[0] - 60 + i * 40)},${r1(m[1] + 96 + 150 * t)}q-8,13 0,18q8,-5 0,-18Z`, WEISS, 3.5) : ""; }).join(""); }
    if (schluss > 0) { const hl = st.haende[0]; s += bei(t0[0], t0[1], tabelle(0, 0)) + ring(t0[0] - 90, t0[1] + 64, 21, WEISS, 5); }
    /* Lupe über den Unterschied: zwei Striche zucken */
    if (f >= 196) { const n = f - 196; s += schlag(n % 40, 760, 200 + 24, 42, 8, 0, PI2, 20, 5) + (n < 20 || (n > 40 && n < 60) ? schlag(n % 40, t0[0], t0[1] + 12, 42, 8, 0, PI2, 20, 5) : ""); }
    FANG.forEach(([a, b]) => { const n = f - (a + (b - a) * 0.52); if (n >= 0 && n < 16) s += Array.from({ length: 9 }, (_, i) => { const t = n / 16, w = Math.PI + 0.5 + i * 0.27; return ring(HX - 30 + 190 * t * Math.cos(w), WY + 200 * t * Math.sin(w) + 190 * t * t, 9 * (1 - t) + 3, WEISS, 4); }).join(""); });
    /* Blasen unter Wasser */
    s += Array.from({ length: 7 }, (_, i) => { const t = ganz(f / 70 + zufall(i), 1); return ring(200 + 260 * i, 960 - t * (960 - WY - 16), 5 + 5 * zufall(i * 2), WEISS, 3.5); }).join("");
    return kamera(...kam, s);
  });
})();
/* ---- 1084 Wolke mit Mietvertrag ------------------------------------------- */
const p108vertrag = (() => {
  const G = 3.7, Y = 918, DOSE = [1520, 640], HAHN = [1704, 742], STECK = 86, DREHT = 118, AUF = 134, ROLLT = 152, VX = 770, STIFT = 222;
  const garten = R => {
    let s = steg(-20, 1960, 846, 1006, 60, 24);
    // Baum, Beet, Zaun
    s += kiste(108, 640, 22, 226, WEISS, 5) + rundform([[20, 600], [40, 500], [120, 450], [204, 500], [224, 596], [180, 660], [120, 672], [60, 660]], WEISS, 5) + strich("M76,560q16,18 34,0M136,520q16,18 34,0M130,610q16,18 34,0M84,480q14,14 28,0", 3.5);
    for (let i = 0; i < 6; i++) s += form(`M${270 + i * 62},852V724l20,-24l20,24V852Z`, WEISS, 4.5); s = s.replace("@", "") + kiste(258, 752, 376, 16, WEISS, 4.5) + kiste(258, 812, 376, 16, WEISS, 4.5);
    s += [[1010, 0], [1080, 1], [1150, 2], [1222, 0]].map(([x, t]) => strich(`M${x},880V${806 - 14 * t}M${x},858q-22,-4 -26,-24M${x},848q20,-6 24,-26`, 4.5) + (t === 1 ? form(`M${x - 18},${800 - 14 * t}v-30l9,10l9,-14l9,14l9,-10v30q-18,14 -36,0Z`, WEISS, 4.5) : [0, 1, 2, 3, 4].map(i => { const a = i * PI2 / 5 - 1.57; return ring(x + 15 * Math.cos(a), 792 - 14 * t + 15 * Math.sin(a), 10, WEISS, 4); }).join("") + ring(x, 792 - 14 * t, 8, INK, 0))).join("") + form("M968,896q10,-26 34,-22q14,-14 34,0q22,-14 40,2q24,-14 44,0q22,-12 42,2q26,-10 40,4q32,-8 42,14Z", INK, 4);
    // Hauswand mit Fenster, Dose, Hahn
    s += kiste(1420, 230, 620, 640, WEISS, 5) + form("M1370,240L1480,60H2100V240Z", INK, 5) + kiste(1580, 330, 200, 210, WEISS, 5) + strich("M1680,330V540M1580,435H1780", 4) + kiste(1562, 540, 236, 18, WEISS, 5) + strich("M1420,800H1960", 3.5);
    s += strich("M1452,300h36M1452,330h36M1470,300v30M1846,600h36M1846,630h36M1864,600v30M1820,700h30", 3.5);
    s += kiste(DOSE[0] - 34, DOSE[1] - 34, 68, 68, WEISS, 5) + ring(DOSE[0], DOSE[1], 22, WEISS, 4) + ring(DOSE[0] - 8, DOSE[1], 4, INK, 0) + ring(DOSE[0] + 8, DOSE[1], 4, INK, 0);
    return s;
  };
  const schnur = (p, w, hell) => hell ? strich(kurve(p), w + 9) + strich(kurve(p), w - 1, WEISS) : strich(kurve(p), w);
  /* Bahn aus der Wolke bis zum Anschluss: u 0 bis 1 legt das Ende zurück, dahinter hängt die Leitung durch */
  const leitung = (von, l, u, f, k) => {
    const ende = lauf(u * (l.length - 1), l.map((q, i) => [i, [q[0], q[1], 0]])), n = 9, p = [];
    for (let i = 0; i <= n; i++) { const t = i / n, sack = 4 * t * (1 - t), x = mische(von[0], ende[0], t), y = mische(von[1], ende[1], t ** 0.82) + (k * sack) * Math.min(1, u * 2) + 5 * Math.sin(f * 0.13 + t * 7) * sack; p.push([x + 14 * Math.sin(t * 8 + f * 0.1) * sack * (1 - 0.7 * u), Math.min(y, 944)]); }
    p[n] = [ende[0], ende[1]]; return { p, ende };
  };
  return film("p108v", 268, function (f, R, S) {
    if (!S.g) S.g = garten(R);
    const kam = lauf(f, [[0, [600, 520, 1.45]], [36, [640, 510, 1.42]], [70, [1240, 590, 1.35]], [126, [1300, 590, 1.32]], [152, [850, 540, 1.24]], [214, [820, 570, 1.12]], [267, [960, 545, 1]]]); sicht(kam[2]);
    const satt = sanft(lin(f, STECK, 10)) * 0.06 + sanft(lin(f, DREHT + 4, 24)) * 0.12, puls = f > DREHT && f < DREHT + 34 ? 0.02 * Math.sin((f - DREHT) * 0.8) : 0, zuck = feder(f - STECK, 0.05, 1.1, 5), k = 1 + satt + puls + zuck;
    const treibt = 26 * (1 - lin(f, 0, STECK)), wx = 850 - 40 * (1 - sanft(lin(f, 0, STECK))) * 1.5 + 6 * Math.sin(f * 0.05), wy = 372 + 8 * Math.sin(f * 0.08) + treibt * 0;
    let s = NATUR.wolke(330, 210, 200, { form: 2, strich: 5 * Q }) + NATUR.wolke(1290, 170, 160, { form: 0, strich: 5 * Q }) + S.g;
    /* Zähler am Haus: läuft, sobald Strom fließt */
    const lz = f < STECK ? 0 : (f - STECK) * 0.42 + 0.0009 * (f - STECK) ** 2;
    s += kiste(1836, 330, 90, 130, INK, 4) + kiste(1850, 346, 62, 30, WEISS, 3) + ring(1881, 418, 24, WEISS, 3) + strich(`M1881,418L${ecken([[1881 + 18 * Math.sin(lz), 418 - 18 * Math.cos(lz)]])}`, 5) + strich("M1858,361h8M1872,361h8M1886,361h8M1900,361h5", 6);
    /* Wasserschlauch und Stromkabel */
    const uk = haus(lin(f, 44, STECK - 44) * 0.86) * 0 + sanft(lin(f, 40, STECK - 40)), us = sanft(lin(f, STECK + 4, DREHT - STECK - 8));
    const [kv, sv] = [[wx + 218 * k, wy - 10], [wx + 262 * k, wy - 40]];
    const K = leitung(kv, [[wx + 226, wy + 60], [1210, 800], [1400, 760], [DOSE[0] - 74, DOSE[1] + 6], [DOSE[0] - 30, DOSE[1]]], uk, f, 200), SL = leitung(sv, [[wx + 262, wy + 20], [1330, 480], [1600, 900], [HAHN[0], HAHN[1] + 60], [HAHN[0], HAHN[1] + 30]], us, f, 330);
    const steckW = f < STECK - 14 ? 50 * (1 - uk) + 20 * Math.sin(f * 0.25) : 0, stecker = f >= 40 ? gedreht(K.ende[0], K.ende[1], steckW, form("M-46,-16H-12L0,-22V22L-12,16H-46Z", INK, 4) + (f < STECK ? strich("M0,-9H18M0,9H18", 6) : "")) : "";
    // Hahn
    const dr = 200 * sanft(lin(f, DREHT, 14)); s += kiste(HAHN[0] - 60, HAHN[1] - 14, 60, 22, WEISS, 4.5) + kiste(HAHN[0] - 70, HAHN[1] - 28, 14, 50, INK, 3) + form(`M${HAHN[0] - 16},${HAHN[1] - 16}H${HAHN[0] + 18}V${HAHN[1] + 28}H${HAHN[0] - 16}Z`, WEISS, 4.5) + kiste(HAHN[0] - 4, HAHN[1] - 34, 8, 18, INK, 2) + gedreht(HAHN[0], HAHN[1] - 40, 0, kiste(-30, -7, 60, 14, INK, 3), Math.max(0.25, Math.abs(Math.cos(dr * Math.PI / 180))), 1);
    if (f >= STECK + 4) { s += schnur(SL.p, 13, true) + gedreht(SL.ende[0], SL.ende[1], us > 0.9 ? 0 : 60 * (1 - us), kiste(-18, 0, 36, 26, INK, 4));
      // Wasser läuft als Beule den Schlauch hinauf
      if (f > DREHT + 4 && f < DREHT + 40) [0, 9, 18].forEach(d => { const t = lin(f, DREHT + 4 + d, 17); if (t > 0 && t < 1) { const q = SL.p, i = (1 - t) * (q.length - 1), a = Math.min(Math.floor(i), q.length - 2), m = punkt(q[a], q[a + 1], i - a); s += ring(m[0], m[1], 19, WEISS, 4.5); } }); }
    if (f >= 40) s += schnur(K.p, 9) + stecker;
    s += schlag(f - STECK, DOSE[0] + 4, DOSE[1], 48, 9, 0, PI2, 34, 6);
    /* Vertrag: fällt aus der Wolke, am Boden faltet er sich zum Stapel */
    const oben = wy - 30, fallL = 40 + 720 * fall(f, ROLLT, 20) , stapel = 0.96 * Math.max(0, f - ROLLT - 20), h = Math.min(stapel * 2.6, 216) * (1 - 0.04 * Math.abs(feder(f - ROLLT - 104, 1, 0.7, 7))), boden = Y + 14 - h, unten = Math.min(oben + fallL, boden), br = 78, lz2 = f < ROLLT + 20 ? 0 : Math.min((f - ROLLT - 20) * 9.5, 780);
    if (f >= ROLLT - 2) {
      let v = `<clipPath id="p108vk"><rect x="${r1(VX - br - 6)}" y="${r1(oben)}" width="${2 * br + 12}" height="${r1(Math.max(0, unten - oben))}"/></clipPath>`, z = "";
      for (let i = -30; i < 30; i++) { const y = oben + i * 34 + ganz(lz2, 34 * 6); if (y > oben - 20 && y < unten + 20) z += ganz(i, 6) === 0 ? `M${VX - br + 14},${r1(y)}h70` : ganz(i, 6) === 5 ? "" : `M${VX - br + 14},${r1(y)}H${VX + br - 14 - 40 * zufall(ganz(i, 6) + 3)}`; }
      if (h > 0) { let l = ""; const n = Math.max(1, Math.floor(h / 13)); for (let i = 0; i < n; i++) { const y = Y + 14 - i * h / n, d = 8 * (zufall(i) - 0.5); l += form(`M${VX - br - 8 + d},${r1(y)}L${VX + br + 8 + d},${r1(y - h / n * 0.15)}L${VX + br + 2 + d},${r1(y - h / n)}L${VX - br - 4 + d},${r1(y - h / n * 0.85)}Z`, WEISS, 3.5); } v = l + v; }
      v += kiste(VX - br, oben, 2 * br, Math.max(0, unten - oben), WEISS, 5) + `<g clip-path="url(#p108vk)">${strich(z, 4)}</g>`;
      // Siegel am Band
      const sy = Math.min(oben + 250, unten - 40), sw = feder(f - ROLLT - 14, 16, 0.3, 16) + 2 * Math.sin(f * 0.12); if (unten - oben > 120) v += gedreht(VX + br - 34, sy - 40, sw, form("M-16,0H16V74L0,60L-16,74Z", WEISS, 4) + rundform(Array.from({ length: 24 }, (_, i) => { const a = i * PI2 / 24, r = i % 2 ? 35 : 29; return [r * Math.cos(a), 10 + r * Math.sin(a)]; }), GRUEN, 4.5) + ring(0, 10, 15, "none", 3.5));
      s += v;
    }
    /* Stift an der Schnur: bitte hier */
    if (f >= STIFT) { const u = haus(lin(f, STIFT, 16)), y = mische(wy, 640, u), sw = feder(f - STIFT - 8, 9, 0.28, 18), X = 636; s += gedreht(X, wy - 30, sw, strich(`M0,0V${r1(y - wy)}`, 4) + bei(0, y - wy, form("M-9,0H9V78L0,100L-9,78Z", INK, 4) + strich("M-9,66H9", 3, WEISS))); }
    /* die Wolke vor ihren Leitungen */
    s += gedreht(wx, wy, 0, NATUR.wolke(0, 0, 640, { form: 1, strich: 6 * Q / k }), k);
    const ge = GESICHT.mime({ da: 0, auf: 0 }, [[AUF, 10, ["muede", { da: 1, bx: 0, by: 0.6 }]], [AUF + 12, 6, ["froh", { bx: -0.4, by: 0.7 }]], [ROLLT + 22, 6, ["froh", { bx: -0.6, by: 0.9 }]], [STIFT - 6, 8, ["lacht", {}]], [STIFT + 14, 7, ["froh", { bx: -0.75, by: 0.8 }]]], 4)(f);
    s += GESICHT.miene(wx - 20, wy - 128, 2.1, ge, { raster: "p108v" });
    /* Figur: schwärmt, staunt, weicht dem Papier aus */
    const p = spiel(f, { wer: "locken-kurz", x: 470, y: Y, g: G, blick: 60, saat: 2, arme: [{}, {}], kopf: { neig: -10 } }, [
      [6, 10, { arme: [{ winkel: [52, 96], hand: "locker" }, { winkel: [52, 96], hand: "locker" }] }], [44, 10, { blick: 90, arme: HAENGT, kopf: { neig: 0 } }], [AUF, 8, { kopf: { neig: -12 } }],
      [ROLLT + 6, 6, { arme: [{ winkel: [62, 60], hand: "offen" }, { winkel: [70, 50], hand: "offen" }], lehne: -9 }], [ROLLT + 34, 10, { lehne: 14, kopf: { neig: 14 }, arme: [{ winkel: [16, 30] }, { winkel: [22, 24] }] }], [STIFT - 22, 9, { lehne: 0, kopf: { neig: 0 }, blick: 30, arme: ZUCKT }], [STIFT + 14, 9, { blick: 0, arme: HAENGT }]]);
    Object.assign(p, miene(f, [[0, "froh"], [48, "ruhig"], [AUF + 4, "staunt"], [ROLLT + 40, "ratlos"], [STIFT - 20, "ratlos"], [STIFT + 14, "ernst"]]));
    if (f >= STIFT + 16) p.seh = [0.8, -0.1];
    s += stelle(p).svg;
    return kamera(...kam, s);
  });
})();
/* ---- 1085 Koffer hinter dem Huegel ---------------------------------------- */
const p108koffer = (() => {
  const G = 4.4, BO = 890, X1 = 470, X2 = 2210, WO = [1340, 330], WURF = [22, 50, 78, 214], KOMMT = [112, 142, 172], RG = 2220;
  const koffer = (art, w = 0) => gedreht(0, 0, w, strich("M-22,-46V-66H22V-46", 9) + (art === 0 ? kiste(-66, -46, 132, 92, WEISS, 6) + kiste(-46, -46, 16, 92, INK, 2) + kiste(30, -46, 16, 92, INK, 2) + strich("M-4,-46V-10", 3) + kiste(-17, -12, 26, 34, GRUEN, 4) : art === 1 ? kiste(-58, -46, 116, 92, INK, 6) + strich("M-58,-8H58", 5, WEISS) + kiste(-9, -18, 18, 22, WEISS, 2) : kiste(-74, -46, 148, 92, WEISS, 6) + strich("M-74,-12H74M-50,20h30", 5) + ring(40, 18, 15, INK, 2)));
  return film("p108e", 270, function (f, R, S) {
    const kam = lauf(f, [[0, [610, 640, 1.7]], [18, [640, 620, 1.55]], [40, [880, 520, 1.12]], [84, [980, 500, 1.1]], [114, [1960, 540, 1.12]], [130, [2160, 580, 1.3]], [186, [2180, 580, 1.3]], [212, [1390, 560, 0.76]], [262, [1390, 560, 0.76]]]); sicht(kam[2]);
    let s = NATUR.wolke(300, 130, 220, { strich: 4.5 * Q }) + NATUR.wolke(2700, 170, 260, { form: 1, strich: 4.5 * Q });
    /* Boden und Hügel */
    s += form(`M-300,1010V860Q500,852 860,820Q1120,560 1420,560Q1740,560 1960,826Q2200,860 3100,860V1010Z`, WEISS, 6) + strich("M980,770q14,-22 28,0M1200,640q14,-22 28,0M1610,640q14,-22 28,0M1790,760q14,-22 28,0M760,880q14,-22 28,0M1420,700q14,-22 28,0", 4);
    /* Rückseite der Wolke: Bretter, Streben, Rutsche */
    s += strich("M1660,300L1880,790M1560,440L1700,650", 26) + strich("M1660,300L1880,790M1560,440L1700,650", 16, WEISS) + strich("M1712,470L1640,610", 18) + strich("M1712,470L1640,610", 9, WEISS);
    const RT = [[1610, 400], [1900, 560], [2080, 640]], RL = Math.hypot(180, 80), RE = [2080 + 180 / RL * 5.5, 640 + 80 / RL * 5.5]; s += `<path d="${zieh([...RT.slice(0, 2), RE])}" fill="none" stroke="${INK}" stroke-width="${r1(34 * Q)}" stroke-linejoin="round"/><path d="${zieh(RT)}" fill="none" stroke="${WEISS}" stroke-width="${r1(23 * Q)}" stroke-linejoin="round"/>` + strich("M2060,650V862M1905,575V840", 18) + strich("M2060,650V862M1905,575V840", 9, WEISS);
    /* Regal voller fremder Koffer, drei Plätze sind frei */
    const PL = [[2370, 838], [2370, 648], [2370, 458]], IN = [0, 1, 2];
    s += kiste(RG + 60, 330, 640, 540, WEISS, 6) + [350, 540, 730].map(y => kiste(RG + 78, y, 604, 122, INK, 4)).join("") + [[0, 2, 1], [1, 0, 2], [2, 1, 1]].map((z, r) => z.slice(1).map((a, i) => bei(2550 + i * 175, 458 + r * 190 - 38, a === 0 ? koffer(2) : koffer(a), " scale(0.82)")).join("")).join("");
    /* fliegende Koffer */
    let vorn = "", inHand = null; const puff = WURF.reduce((q, a) => q + feder(f - a - 15, 0.05, 0.6, 8), 0);
    const p1 = { wer: "melone", x: X1, y: BO, g: G, blick: 90, lid: MENSCH.lid(f, 3), beine: fussstand(X1, BO, G, 90), arme: [{}, {}] };
    /* Wurf: ausholen unten, loslassen vorn oben */
    const naechst = WURF.findIndex(a => f < a + 4); const wf = naechst < 0 ? -1 : f - WURF[naechst];
    const bahnH = n => { const u = klemme((n + 12) / 12); return n < -12 ? [X1 + 22 * G, BO - 22 * G] : n < -5 ? punkt([X1 + 22 * G, BO - 22 * G], [X1 - 12 * G, BO - 24 * G], sanft((n + 12) / 7)) : punkt([X1 - 12 * G, BO - 24 * G], [X1 + 30 * G, BO - 66 * G], sanft((n + 5) / 5)); };
    const hatK = naechst >= 0 && naechst < 4 && wf < 0 && (naechst === 0 || f >= WURF[naechst - 1] + 12), Hn = hatK || (naechst >= 0 && wf >= 0) ? bahnH(Math.min(wf, 0)) : null;
    if (Hn) { const n1 = naechst === 0 ? 1 : sanft(lin(f, WURF[naechst - 1] + 8, 6)), aus = wf >= 0 ? 1 - wf / 6 : 1; p1.arme = [greif([Hn[0] - 8, Hn[1]], n1 * aus, { hand: "faust", haelt: true }), greif([Hn[0] + 8, Hn[1]], n1 * aus, { hand: "faust", haelt: true })]; p1.lehne = 10 * sanft(lin(wf, -5, 5)) - 6 * sanft(lin(wf, -12, 6)) * (wf < -4); }
    WURF.forEach((a, i) => { const n = f - a; if (n >= 0 && n <= 18) { const t = n / 18, q = [mische(X1 + 30 * G, WO[0] - 90, t), mische(BO - 66 * G + 60, WO[1] + 10, t) - 330 * t * (1 - t)]; vorn += bei(q[0], q[1], koffer(i % 3 || (i ? 1 : 0), 330 * t)); } });
    /* wartende Koffer links */
    const rest = [0, 1, 2, 3].filter(i => f < (i === 0 ? -99 : WURF[i - 1] + 12)); s += rest.map(i => bei(X1 - 190 - (i - 1) * 40 * 0 - (i === 2 ? 0 : i === 3 ? 160 : 10), BO - 46 - (i === 1 ? 118 * (rest.includes(2) ? 1 : 0) : 0), koffer(i % 3 || (i ? 1 : 0)))).join("");
    /* Rutsche und Annahme */
    const p2 = { wer: "stirnband", x: X2, y: BO, g: G, blick: 270, lid: MENSCH.lid(f, 8), beine: null, arme: [{}, {}] }; let k2 = null;
    KOMMT.forEach((a, i) => { const n = f - a; if (n >= 0 && n < 10) { const t = (n / 10) ** 1.5, q = t < 0.6 ? punkt(RT[0], RT[1], t / 0.6) : punkt(RT[1], RT[2], (t - 0.6) / 0.4); vorn += bei(q[0] + 14, q[1] - 58, koffer(i, t < 0.6 ? 29 : 24)); }
      if (n >= 10 && n < 28) { const u = sanft((n - 11) / 9), v = sanft((n - 20) / 7), g0 = [X2 - 32 * G, BO - 44 * G], z = [PL[i][0] - 10, PL[i][1] - 38]; const q = u < 1 ? [g0[0] + (X2 + 28 * G - g0[0]) * u, mische(g0[1], BO - 30 * G, u)] : punkt([X2 + 28 * G, BO - 30 * G], z, v); k2 = { q, i, u, v }; }
      if (n >= 28) s += bei(PL[i][0] - 10, PL[i][1] - 38, koffer(i), " scale(0.82)"); });
    if (f >= 238) { const t = klemme((f - 238) / 10) ** 1.5, q = t < 0.6 ? punkt(RT[0], RT[1], t / 0.6) : punkt(RT[1], RT[2], (t - 0.6) / 0.4 * 0.86); vorn += bei(q[0] + 14, q[1] - 58, koffer(1, t < 0.6 ? 29 : 24)); }
    const warte = KOMMT.reduce((q, a) => Math.max(q, sanft(lin(f, a - 6, 8)) * (f < a + 10)), 0);
    if (k2) { p2.blick = 270 - 180 * k2.u; const q = k2.q; const hk = q[1] - 64 * mische(1, 0.82, k2.v); p2.arme = [{ zu: [q[0] - 6, hk], hand: "faust", haelt: true }, { zu: [q[0] + 8, hk], hand: "faust", haelt: true }]; }
    else { const nach = KOMMT.reduce((q, a) => f >= a + 28 && f < a + 40 ? 1 - sanft(lin(f, a + 28, 8)) : q, 0); p2.blick = 270 - 180 * nach + (f > 210 ? 60 * sanft(lin(f, 210, 10)) : 0); if (warte > 0) p2.arme = [greif([X2 - 32 * G, BO - 58 * G], warte, { hand: "offen" }), greif([X2 - 28 * G, BO - 54 * G], warte, { hand: "offen" })]; }
    p2.beine = fussstand(X2, BO, G, p2.blick);
    Object.assign(p1, miene(f, [[0, "froh"], [16, "muehe"], [26, "froh"], [44, "muehe"], [54, "froh"], [72, "muehe"], [82, "froh"], [208, "muehe"], [218, "froh"]]));
    Object.assign(p2, miene(f, [[0, "ruhig"], [KOMMT[2] + 30, "ernst"], [228, "ratlos", { seh: [-0.5, -0.8] }]]));
    s += stelle(p1).svg; if (Hn && hatK) s += bei(Hn[0], Hn[1] + 60, koffer(naechst % 3 || (naechst ? 1 : 0), -14 * sanft(lin(wf, -12, 7)) * (wf < -4)));
    s += vorn + stelle({ ...p2, ding: "@@" }).svg.replace("@@", k2 ? bei(k2.q[0], k2.q[1], koffer(k2.i), ` scale(${r1(100 * mische(1, 0.82, k2.v)) / 100})`) : "");
    /* Wolke vorn, wird beim Schlucken kurz dicker */
    s += bei(WO[0] + 40, WO[1] + 130, NATUR.wolke(0, 0, 640, { strich: 6.5 * Q }), ` scale(${r1(1000 * (1 + puff)) / 1000})`);
    s += WURF.map(a => schlag(f - a - 16, WO[0] - 130, WO[1] + 10, 110, 7, Math.PI * 0.75, Math.PI * 1.5, 36, 7)).join("");
    return kamera(...kam, s);
  });
})();
/* ---- 1086 Drei Uhren, eine gilt ------------------------------------------- */
const p108uhren = (() => {
  const G = 4.5, BO = 900, UX = [520, 860, 1200], UY = 330, AB = [74, 112], KORB = [1480, 860], EIN = 158, JAL = 198;
  const zeiger = (r, h, m, farbe) => strich(`M0,0L${r1(r * 0.5 * Math.sin(h * PI2 / 12))},${r1(-r * 0.5 * Math.cos(h * PI2 / 12))}`, 11) + strich(`M0,0L${r1(r * 0.78 * Math.sin(m * PI2 / 60))},${r1(-r * 0.78 * Math.cos(m * PI2 / 60))}`, 7) + ring(0, 0, 10, farbe, 4);
  const striche = r => strich(Array.from({ length: 12 }, (_, i) => { const a = i * PI2 / 12, q = i % 3 ? 0.86 : 0.78; return `M${r1(r * q * Math.sin(a))},${r1(-r * q * Math.cos(a))}L${r1(r * 0.93 * Math.sin(a))},${r1(-r * 0.93 * Math.cos(a))}`; }).join(""), 5);
  const uhr = (i, f) => { const zuck = 1.5 * feder(ganz(f, 30), 1, 1.2, 4); return i === 0 ? kiste(-92, -92, 184, 184, INK, 6) + kiste(-76, -76, 152, 152, WEISS, 4) + striche(76) + zeiger(76, 4.4, 24 + zuck, INK) : i === 1 ? ring(0, 0, 100, WEISS, 12) + striche(94) + zeiger(94, 12, 0 + zuck, GRUEN) : eck([[-70, -110], [70, -110], [110, 0], [70, 110], [-70, 110], [-110, 0]], WEISS, 7) + striche(94) + zeiger(94, 7.9, 54 + zuck, INK); };
  return film("p108u", 268, function (f, R, S) {
    const kam = lauf(f, [[0, [UX[0] + 60, UY + 10, 2.7]], [10, [UX[0] + 60, UY + 10, 2.7]], [22, [UX[1], UY + 10, 2.7]], [30, [UX[1], UY + 10, 2.7]], [42, [UX[2], UY + 10, 2.7]], [48, [UX[2], UY + 10, 2.7]], [66, [900, 540, 1.12]], [124, [930, 540, 1.1]], [140, [900, 470, 1.7]], [154, [900, 480, 1.65]], [174, [960, 540, 1.03]], [JAL - 6, [960, 540, 1.03]], [JAL + 14, [1180, 440, 1.35]], [232, [1180, 440, 1.35]], [252, [960, 540, 1.03]], [260, [960, 540, 1.03]]]); sicht(kam[2]);
    let s = steg(-80, 2000, 800, 1000, 70, 24);
    /* Fenster mit Jalousie, dahinter Nacht */
    const auf = haus(lin(f, JAL, 9)), FX = 1450, FY = 170, FB = 330, FH = 380; s += `<clipPath id="p108uf"><rect x="${FX}" y="${FY}" width="${FB}" height="${FH}"/></clipPath>` + kiste(FX, FY, FB, FH, WEISS, 6) + `<g clip-path="url(#p108uf)">` + ohne(FX, FY, FB, FH, R) + form(`M${FX + 210},${FY + 60}A74,74 0 1 0 ${FX + 270},${FY + 180}A62,62 0 0 1 ${FX + 210},${FY + 60}Z`, WEISS, 5) + [[60, 70], [90, 210], [180, 260], [290, 50], [40, 300], [260, 310]].map(([a, b], i) => strahlen(FX + a, FY + b, 0, 9 + 3 * Math.sin(f * 0.2 + i), 4, 4)).join("") + form(`M${FX - 10},${FY + FH}V${FY + 330}l60,-40l60,40V${FY + 350}h60v-60h50v60h120V${FY + FH}Z`, INK, 4) + `</g>`;
    const unten = FY + (FH - 24) * (1 - auf) + 24, la = 16; s += Array.from({ length: la }, (_, i) => { const h = (unten - FY) / la; return kiste(FX + 4, FY + i * h, FB - 8, Math.max(3, h - 2), WEISS, h > 8 ? 3.5 : 2); }).join("") + strich(`M${FX + FB - 30},${FY}V${r1(FY + 470 - 100 * 0)}`, 4) + ring(FX + FB - 30, FY + 476, 11, INK, 2) + strich(`M${FX},${FY}H${FX + FB}V${FY + FH}H${FX}Z`, 9) + kiste(FX - 24, FY + FH, FB + 48, 22, WEISS, 5);
    s += UX.map(x => ring(x, UY - 100, 6, INK, 2)).join("");
    /* wer die Uhren abnimmt */
    let p = spiel(f, { wer: "schirmmuetze", x: 690, y: BO, g: G, blick: 0, saat: 5, arme: [{}, {}] }, [[56, 8, { blick: 330 }], [64, "geh", UX[0] + 74, { dauer: 6, fest: 330 }], [AB[0] + 8, "geh", UX[2] - 74, { dauer: 24 }], [AB[1] + 10, "geh", 1330, { dauer: 7 }], [AB[1] + 20, "geh", 940, { dauer: 14 }], [AB[1] + 35, 5, { blick: 330 }]]);
    p = { ...p, lid: MENSCH.lid(f, 5) };
    const H = i => [UX[i] + (i ? -78 : 66), UY + 70], traegt = f >= AB[0] && f < AB[0] + 30, traegt2 = f >= AB[1] && f < AB[1] + 12; let ding = "", dreh1 = 0;
    const im = (ab, z) => { const u = lin(f, ab, 11); return [mische(z[0], KORB[0], u), mische(z[1], KORB[1] - 10, u) - 260 * u * (1 - u), u]; };
    [1].forEach(i => { s += bei(UX[i], UY, uhr(i, f)); });
    const korb = eck([[KORB[0] - 120, 790], [KORB[0] + 120, 790], [KORB[0] + 96, 950], [KORB[0] - 96, 950]], INK, 6) + strich(`M${KORB[0] - 108},826H${KORB[0] + 108}M${KORB[0] - 104},862H${KORB[0] + 104}M${KORB[0] - 98},900H${KORB[0] + 98}`, 5, WEISS); let korbinhalt = "";
    if (f < AB[0]) s += bei(UX[0], UY, uhr(0, f)); if (f < AB[1]) s += bei(UX[2], UY, uhr(2, f));
    const g1 = sanft(lin(f, AB[0] - 9, 8)), g2 = sanft(lin(f, AB[1] - 9, 8));
    if (g1 > 0 && f < AB[0]) p.arme = [greif([UX[0] + 40, UY + 96], g1, { hand: "faust", haelt: true }), greif([UX[0] + 92, UY + 60], g1, { hand: "faust", haelt: true })];
    if (traegt) { const u = sanft(lin(f, AB[0], 8)), w = sanft(lin(f, AB[0] + 24, 6)), q = [p.x + 26 * G * (p.blick > 180 && p.blick < 340 ? -1 : 1) * sanft(lin(f, AB[0] + 4, 8)), BO - 46 * G - 60 * w], z = punkt([UX[0], UY], q, u); ding = bei(z[0], z[1], uhr(0, f)); p.arme = [{ zu: [z[0] - 30, z[1] + 86], hand: "faust", haelt: true }, { zu: [z[0] - 84 * (u > 0.5 ? 1 : -1), z[1] + 50], hand: "faust", haelt: true }]; }
    if (f >= AB[0] + 30) { const z0 = [p.x, BO - 46 * G - 60]; const q = im(AB[0] + 30, S.z1 || [UX[2] - 74 + 117, BO - 46 * G - 60]); if (q[2] < 1) s += gedreht(q[0], q[1], 200 * q[2], uhr(0, f)); else korbinhalt += gedreht(KORB[0] - 40, 776, -18, uhr(0, f)); }
    if (g2 > 0 && f < AB[1]) p.arme = [greif([UX[2] - 40, UY + 104], g2, { hand: "faust", haelt: true }), greif([UX[2] - 84, UY + 60], g2, { hand: "faust", haelt: true })];
    if (traegt2) { const u = sanft(lin(f, AB[1], 8)), z = punkt([UX[2], UY], [p.x + 26 * G, BO - 64 * G], u); ding = bei(z[0], z[1], uhr(2, f)); p.arme = [{ zu: [z[0] - 40, z[1] + 104], hand: "faust", haelt: true }, { zu: [z[0] - 92, z[1] + 50], hand: "faust", haelt: true }]; }
    if (f >= AB[1] + 12) { const q = im(AB[1] + 12, [1330 + 100, BO - 64 * G]); if (q[2] < 1) s += gedreht(q[0], q[1], 160 * q[2], uhr(2, f)); else korbinhalt = gedreht(KORB[0] + 46, 764, 24, uhr(2, f)) + korbinhalt; }
    s += korbinhalt + korb;
    /* Armbanduhr stellen, später heben alle drei den Arm */
    const band = h => gedreht(h[0], h[1], 0, ring(0, 0, 23, WEISS, 6) + strich("M0,0V-15M0,0V-10", 5));
    const stellt = sanft(lin(f, 146, 6)) * (1 - sanft(lin(f, 164, 8))), gleich = haus(lin(f, EIN + 26, 7)) * (1 - sanft(lin(f, JAL + 2, 8)));
    Object.assign(p, miene(f, [[0, "ratlos", { seh: [0, -0.8] }], [66, "muehe"], [AB[0] + 4, "ruhig"], [AB[1] - 6, "muehe"], [AB[1] + 14, "froh"], [146, "ruhig", { seh: [0.6, 0.8] }], [EIN + 28, "froh"], [JAL + 3, "staunt", { seh: [1, -0.4] }], [JAL + 34, "ratlos", { seh: [0, 0] }], [JAL + 46, "froh"]]));
    const arm = (q, u, r = 1) => { const h = [q.x + r * 15 * G, q.y - 53 * G]; return [greif([h[0] - r * 2 * G, h[1] - 0 * G], u, { hand: "faust" }), h]; };
    if (f > JAL) p.blick = mische(330, 390, sanft(lin(f, JAL + 2, 6))) - 40 * sanft(lin(f, JAL + 36, 8));
    const mitUhr = (q, u, r) => { if (u <= 0.01) return stelle(q).svg; const [a] = arm(q, u, r), z = { ...q, arme: r > 0 ? [{}, a] : [a, {}] }; if (stellt > 0 && q === p) z.arme = [greif([q.x + 8 * G, q.y - 47 * G], stellt, { hand: "faust" }), a]; const st = stelle({ ...z, ding: "@@" }), h = st.haende[r > 0 ? 1 : 0]; return st.svg.replace("@@", "") + (u > 0.5 ? band([h[0] - r * 4, h[1] + 18]) : ""); };
    /* zwei kommen im selben Schritt von beiden Seiten */
    if (f >= EIN - 6) { const gast = (wer, von, zu, r) => { let q = spiel(f, { wer, x: von, y: BO + 10, g: G, blick: r > 0 ? 90 : 270, saat: von, arme: [{}, {}] }, [[EIN - 6, "geh", zu, { dauer: 30 }], [EIN + 25, 5, { blick: r > 0 ? 30 : 330 }]]); Object.assign(q, miene(f, [[0, "ruhig"], [EIN + 28, "froh"], [JAL + 5, "staunt", { seh: [1, -0.4] }], [JAL + 34, "ratlos", { seh: [0, 0] }], [JAL + 46, "froh"]])); if (f > JAL + 2) q.blick = r > 0 ? mische(30, 50, sanft(lin(f, JAL + 2, 6))) : mische(330, 400, sanft(lin(f, JAL + 2, 6))); return mitUhr(q, gleich, r); };
      s += gast("zwei-knoten", -160, 640, 1) + gast("beanie", 2040, 1240, -1); }
    s += (ding ? stelle({ ...p, ding }).svg : mitUhr(p, Math.max(stellt, gleich), 1));
    if (f >= EIN + 26) s += [[640, 1], [940, 1], [1240, -1]].map(([x, r]) => schlag(f - EIN - 28, x + r * 15 * G, BO - 53 * G, 40, 7, 0, PI2, 20, 6)).join("");
    return kamera(...kam, s);
  });
})();
/* ---- 1087 Blatt in drei Brunnen ------------------------------------------- */
const p108brunnen = (() => {
  const QU = [960, 150], TEIL = [960, 380], BX = [370, 960, 1550], BY = 800, BLATT = 26, SEIFE = 164, G = 3.7;
  /* Wege des Wassers: Quelle, Teiler, drei Rinnen, Fall in die Becken */
  const WEG = [[[960, 210], [930, 270], [985, 330], [960, 380], [800, 430], [610, 500], [440, 560], [370, 580], [370, BY - 60]], [[960, 210], [930, 270], [985, 330], [960, 380], [930, 450], [985, 520], [960, 580], [960, BY - 60]], [[960, 210], [930, 270], [985, 330], [960, 380], [1120, 430], [1310, 500], [1480, 560], [1550, 580], [1550, BY - 60]]];
  const LAENGE = WEG.map(w => { const l = [0]; w.forEach((p, i) => i && l.push(l[i - 1] + Math.hypot(p[0] - w[i - 1][0], p[1] - w[i - 1][1]))); return l; });
  const auf = (k, t) => { const w = WEG[k], l = LAENGE[k], s = klemme(t) * l[l.length - 1]; let i = 1; while (i < w.length - 1 && s > l[i]) i++; const u = (s - l[i - 1]) / (l[i] - l[i - 1]); return [...punkt(w[i - 1], w[i], u), Math.atan2(w[i][1] - w[i - 1][1], w[i][0] - w[i - 1][0]) * 180 / Math.PI]; };
  const blatt = (x, y, w, g = 1) => gedreht(x, y, w, form("M-34,0Q-14,-24 34,-3Q-8,26 -34,0Z", GRUEN, 5) + strich("M-52,3L-34,0L18,-2M-12,-1l8,-9M-6,-1l8,8", 3.5), g);
  return film("p108q", 264, function (f, R, S) {
    if (!S.h) { S.h = handZeichnen({ x: 0, y: 0, g: 0.42, haltung: "greift", ansicht: "seite", dreh: 100, arm: 1500, strich: 6, an: "zeigefinger" }).ganz; S.s = handZeichnen({ x: 0, y: 0, g: 0.42, haltung: "griff", ansicht: "ruecken", dreh: 96, arm: 1500, strich: 6 }).ganz; }
    const kam = lauf(f, [[0, [940, 215, 2.4]], [BLATT, [945, 225, 2.4]], [50, [960, 340, 2.1]], [66, [960, 410, 1.7]], [92, [960, 530, 1]], [116, [960, 560, 1.02]], [140, [960, 560, 1.02]], [SEIFE - 10, [930, 230, 2]], [SEIFE + 12, [930, 240, 2]], [198, [960, 540, 1]], [226, [960, 560, 1.03]], [256, [960, 560, 1.03]]]); sicht(kam[2]);
    let s = NATUR.wolke(300 + f * 0.2, 150, 260, { strich: 4.5 * Q }) + NATUR.wolke(1600 + f * 0.15, 200, 230, { form: 1, strich: 4.5 * Q });
    /* Berg */
    s += form("M120,840Q360,640 560,520Q640,300 800,170Q880,70 960,66Q1050,70 1120,170Q1290,310 1360,520Q1570,640 1800,840Z", WEISS, 6) + strich("M700,420l34,-50M1210,400l-30,-44M560,650q24,-20 48,0M1330,660q24,-20 48,0M760,690q24,-20 48,0M1130,700q24,-20 48,0M840,240l24,-34M1080,250l-20,-30", 4.5) + steg(-80, 2000, 820, 1000, 70, 24);
    s += form("M890,212Q884,140 960,136Q1036,140 1030,212Z", INK, 6);
    /* Rinnen: Holz unter dem Wasser, das Wasser läuft in Strichen */
    const rinne = w => zieh(w); [0, 2, 1].forEach(k => { const w = WEG[k].slice(0, -1); s += `<path d="${rinne(w)}" fill="none" stroke="${INK}" stroke-width="${r1(54 * Q)}" stroke-linejoin="round" stroke-linecap="round"/>`; }); [0, 2, 1].forEach(k => { const w = WEG[k].slice(0, -1); s += `<path d="${rinne(w)}" fill="none" stroke="${WEISS}" stroke-width="${r1(43 * Q)}" stroke-linejoin="round" stroke-linecap="round"/>`; });
    [0, 2, 1].forEach(k => { const w = WEG[k].slice(0, -1); s += `<path d="${rinne(w)}" fill="none" stroke="${R}" stroke-width="${r1(28 * Q)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${rinne(w)}" fill="none" stroke="${INK}" stroke-width="${r1(3.5 * Q)}" stroke-dasharray="26 44" stroke-dashoffset="${r1(-f * 7)}"/>`; });
    /* Wasserfall in jedes Becken */
    const schaum = k => haus(lin(f, SEIFE + 44 + k * 0, 26));
    BX.forEach((x, k) => { const fx = x; s += kiste(fx - 26, 560, 52, 24, INK, 5) + `<path d="M${fx - 19},584V${BY - 40}H${fx + 19}V584Z" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(4.5 * Q)}"/>` + `<path d="M${fx - 7},586V${BY - 44}M${fx + 8},586V${BY - 44}" fill="none" stroke="${INK}" stroke-width="${r1(3 * Q)}" stroke-dasharray="22 26" stroke-dashoffset="${r1(-f * 11 - k * 9)}"/>`; });
    /* Blatt: eines oben, nach dem Teiler drei */
    const t = fahrt(f, BLATT, 66, 0.06), an = f >= BLATT + 66; const teil = LAENGE[1][3] / LAENGE[1][7];
    if (f >= BLATT && !an) { const ks = t < LAENGE[0][3] / LAENGE[0][8] ? [1] : [0, 1, 2]; ks.forEach(k => { const q = ks.length === 1 ? auf(1, t * LAENGE[0][8] / LAENGE[1][7]) : auf(k, LAENGE[0][3] / LAENGE[k][LAENGE[k].length - 1] + (1 - LAENGE[0][3] / LAENGE[k][LAENGE[k].length - 1]) * klemme((t * LAENGE[0][8] - LAENGE[0][3]) / (LAENGE[0][8] - LAENGE[0][3]))); s += blatt(q[0], q[1] - 4, q[2] * 0.6 + 14 * Math.sin(f * 0.5), 0.86); }); }
    /* Seifenblasen und Schaum laufen denselben Weg */
    if (f >= SEIFE + 4 && f < SEIFE + 84) for (let i = 0; i < 26; i++) { const n = (f - SEIFE - 4 - i * 1.1) / 42; if (n > 0 && n < 1) { const k = i % 3, q = auf(k, n); s += ring(q[0] + 14 * Math.sin(i * 3), q[1] - 6 + 9 * Math.cos(i * 5), 9 + 9 * zufall(i), WEISS, 4); } }
    if (f >= SEIFE + 30) s += Array.from({ length: 12 }, (_, i) => { const t = ganz(f / 60 + zufall(i * 3), 1), x = BX[i % 3] - 90 + 180 * zufall(i * 1.7) + 14 * Math.sin(t * 9 + i); return f > SEIFE + 44 + 60 * (1 - t) * 0 ? ring(x, BY - 90 - 330 * t, (8 + 13 * zufall(i * 2)) * (t < 0.92 ? 1 : 0.4), WEISS, 4) : ""; }).join("");
    /* Personen an den Becken, dahinter stehend */
    const WER = ["fedora", "zwei-flechtzoepfe", "seitenscheitel"], hebt = haus(lin(f, 112, 9)) * (1 - sanft(lin(f, 146, 8)));
    BX.forEach((x, k) => { const seite = k === 2 ? 1 : k === 0 ? -1 : 1, px = x + seite * 168, p = { wer: WER[k], x: px, y: 880, g: G, blick: seite > 0 ? 300 : 60, lid: MENSCH.lid(f, k * 7), beine: fussstand(px, 880, G, seite > 0 ? 300 : 60), arme: [{}, {}], lehne: 0 };
      Object.assign(p, miene(f, [[0, "ruhig"], [96, "staunt", { seh: [seite > 0 ? -0.6 : 0.6, 0.8] }], [112, "froh"], [150, "ruhig"], [SEIFE + 44, "staunt", { seh: [seite > 0 ? -0.6 : 0.6, 0.7] }], [SEIFE + 62, k === 1 ? "froh" : "ratlos", { seh: [seite > 0 ? -0.5 : 0.5, 0.4] }]]));
      let ding = ""; if (f > 104 && hebt > 0) { const z = [px - seite * 24 * G, mische(BY - 40, 880 - 70 * G, hebt)], a = greif(z, sanft(lin(f, 104, 8)) * (hebt > 0.02 ? 1 : 0), { hand: "faust", haelt: true }); p.arme = seite > 0 ? [a, {}] : [{}, a]; const st = stelle({ ...p, ding: "@@" }), h = st.haende[seite > 0 ? 0 : 1]; ding = blatt(h[0] - seite * 30, h[1] - 22, seite > 0 ? 200 : -20, 0.86); s += st.svg.replace("@@", ding); return; }
      s += stelle(p).svg; });
    /* Becken mit Wasser, schwimmendem Blatt und Schaum */
    BX.forEach((x, k) => { const w = Array.from({ length: 13 }, (_, i) => [x - 120 + i * 20, BY - 28 + 5 * Math.sin(i * 0.9 + f * 0.25 + k)]);
      s += `<path d="${kurve(w)}V${BY + 20}H${x - 120}Z" fill="${R}" stroke="${INK}" stroke-width="${r1(4.5 * Q)}"/>`;
      if (an && hebt <= 0) s += blatt(x + (k === 2 ? 34 : k === 0 ? -34 : 34) * 1 + 8 * Math.sin(f * 0.07 + k), BY - 38 + 5 * Math.sin(f * 0.13 + k), 9 * Math.sin(f * 0.1 + k), 0.86);
      const c = schaum(k); if (c > 0) s += Array.from({ length: 15 }, (_, i) => { const u = (i % 8) / 7, r = 19 + 15 * zufall(i + k * 20); return ring(x - 116 + 232 * u + 6 * Math.sin(i), BY - 34 - (i > 7 ? 34 : 6) * c - 3 * Math.sin(f * 0.1 + i), r * c, WEISS, 4.5); }).join("");
      s += form(`M${x - 140},${BY - 6}H${x + 140}L${x + 112},${BY + 84}H${x - 112}Z`, WEISS, 6) + kiste(x - 152, BY - 18, 304, 24, INK, 5) + strich(`M${x - 118},${BY + 40}H${x + 118}M${x - 50},${BY + 8}V${BY + 40}M${x + 40},${BY + 8}V${BY + 40}M${x - 8},${BY + 42}V${BY + 82}`, 4) + (k === 3 ? "" : ""); });
    /* Hand oben: legt das Blatt hinein, später die Seife */
    if (f < BLATT + 16) { const u = haus(lin(f, -8, 22)), v = sanft(lin(f, BLATT + 3, 12)), q = [mische(820, 950, u) - 260 * v, mische(160, 200, u) - 30 * v]; if (f < BLATT) s += blatt(q[0] + 28, q[1] + 6, -8, 0.86); s += bei(q[0], q[1], S.h); }
    if (f > SEIFE - 16 && f < SEIFE + 26) { const u = haus(lin(f, SEIFE - 16, 12)), v = sanft(lin(f, SEIFE + 12, 12)), sch = 8 * Math.sin(f * 1.3) * (f > SEIFE - 2 && f < SEIFE + 12), q = [mische(560, 870, u) - 420 * v, 140 + sch - 30 * v]; s += gedreht(q[0], q[1], 60, kiste(-44, -112, 88, 150, WEISS, 6) + kiste(-24, -148, 48, 38, INK, 5) + ring(0, -40, 22, WEISS, 4) + ring(16, -62, 10, WEISS, 4)) + bei(q[0] - 30, q[1] + 10, S.s); if (f > SEIFE - 2 && f < SEIFE + 12) s += [0, 1, 2].map(i => { const n = ganz(f / 8 + i / 3, 1); return form(`M${r1(q[0] + 126 - 6)},${r1(q[1] - 70 + 90 * n)}q-8,14 6,20q12,-6 0,-20Z`, WEISS, 4); }).join(""); }
    return kamera(...kam, s);
  });
})();
/* ---- 1088 Doppelt gegossen ------------------------------------------------ */
const p108giessen = (() => {
  const G = 4.5, BO = 900, TX = 960, TY = 822, GB = 300, GH = 262, TAGE = [[0, 40], [40, 72], [72, 98], [98, 120], [120, 138]];
  /* weiße Kanne: Bügelhenkel hinten, langer Hals, Brause; vor der schwarzen Erde hebt ein heller Saum die Linie ab */
  const kanne = (x, y, w, s) => gedreht(x, y, w, strich(`M${s * 40},26L${s * 104},-40`, 25, WEISS) + strich(`M${-s * 42},-30Q${-s * 96},-36 ${-s * 88},8Q${-s * 82},32 ${-s * 42},28`, 15) + strich(`M${-s * 42},-30Q${-s * 96},-36 ${-s * 88},8Q${-s * 82},32 ${-s * 42},28`, 6, WEISS) + strich(`M${s * 44},24L${s * 104},-40`, 18) + strich(`M${s * 44},24L${s * 100},-36`, 8, WEISS) + form(`M${s * 86},-54L${s * 126},-34L${s * 116},-22L${s * 82},-42Z`, WEISS, 5) + form("M-40,-46H40Q48,0 46,44H-46Q-48,0 -40,-46Z", WEISS, 6) + `<ellipse cx="0" cy="-46" rx="40" ry="8" fill="${INK}" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>` + strich("M-45,24Q0,32 45,24", 4));
  return film("p108g", 268, function (f, R, S) {
    if (!S.m) S.m = GESICHT.mime("froh", [[44, 6, "ruhig"], [66, 6, ["skeptisch", { bx: 0.6, by: -0.4 }]], [94, 6, ["staunt", { bx: -0.4, by: 0.3 }]], [120, 6, "angst"], [152, 6, "kneift"], [176, 8, ["muede", { bx: 0, by: -0.6 }]], [214, 8, ["skeptisch", { bx: -0.8, by: -0.1 }]], [234, 8, ["skeptisch", { bx: 0.8, by: -0.1 }]]], 5);
    const kam = lauf(f, [[0, [TX - 90, 620, 1.75]], [20, [TX - 90, 620, 1.7]], [44, [960, 550, 1.16]], [138, [960, 550, 1.16]], [160, [TX, 640, 2.3]], [198, [TX, 620, 2.2]], [222, [960, 560, 1.2]], [260, [960, 560, 1.2]]]); sicht(kam[2]);
    let s = steg(-80, 2000, 800, 1000, 70, 24);
    /* Abreißkalender: das Blatt zeigt nur eine Ziffer */
    const tag = f < 40 ? 1 : f < 72 ? 2 : f < 98 ? 3 : f < 120 ? 4 : f < 206 ? 5 : 6; s += kiste(1310, 150, 170, 200, WEISS, 6) + kiste(1310, 150, 170, 46, INK, 5) + `<text x="1395" y="312" font-family="'Space Mono',monospace" font-weight="700" font-size="110" text-anchor="middle" fill="${INK}">${tag}</text>`;
    [40, 72, 98, 120, 206].forEach((a, i) => { const n = f - a; if (n >= 0 && n < 26) s += gedreht(1395 + 60 * Math.sin(n * 0.2) + n * 2, 270 + n * n * 0.95, 30 * Math.sin(n * 0.3), kiste(-80, -70, 160, 150, WEISS, 5) + `<text x="0" y="42" font-family="'Space Mono',monospace" font-weight="700" font-size="110" text-anchor="middle" fill="${INK}">${i + 1}</text>`); });
    /* Tisch, Glastopf, Erde, Wasser */
    s += kiste(TX - 230, TY, 460, 24, INK, 6) + kiste(TX - 204, TY + 24, 28, BO - TY - 18, WEISS, 5) + kiste(TX + 176, TY + 24, 28, BO - TY - 18, WEISS, 5);
    const gUeber = [[14, 34], [52, 66], [80, 92], [104, 114], [124, 134]], voll = gUeber.reduce((q, [a, b]) => q + 0.2 * lin(f, a + 3, b - a), 0), top = TY - GH, w0 = TY - 56, wy = mische(w0, top + 10, voll) + 3 * Math.sin(f * 0.2);
    /* Pflanze: Stiel, Blätter und ein Gesicht in der Blüte */
    const wieg = 4 * Math.sin(f * 0.08) + (voll > 0.5 ? 5 * Math.sin(f * 0.17) * (voll - 0.5) * 2 : 0), KP = [TX + wieg * 3, TY - 160 + 6 * sanft(lin(f, 120, 20))], g = 1;
    const blatt = (x, y, w, l) => gedreht(x, y, w, form(`M0,0Q${l * 0.3},${-l * 0.38} ${l},${-l * 0.08}Q${l * 0.4},${l * 0.3} 0,0Z`, WEISS, 5) + strich(`M6,-1L${l * 0.8},${-l * 0.06}`, 3.5));
    const haengt = 34 * sanft(voll * 1.2);
    let pf = strich(`M${TX},${TY - 50}Q${TX - 12},${TY - 80} ${r1(KP[0])},${r1(KP[1] + 50)}`, 13) + strich(`M${TX},${TY - 50}Q${TX - 12},${TY - 80} ${r1(KP[0])},${r1(KP[1] + 50)}`, 4, WEISS) + blatt(TX - 4, TY - 62, -24 + haengt * 0.6, 104) + gedreht(TX - 4, TY - 56, 0, blatt(0, 0, 204 - haengt * 0.6, 104)) + blatt(TX, TY - 82, -52 + haengt, 76) + blatt(TX - 4, TY - 82, 232 - haengt, 76);
    const blueten = Array.from({ length: 9 }, (_, i) => gedreht(KP[0], KP[1], i * 40 + wieg, `<ellipse cx="0" cy="-60" rx="21" ry="27" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>`)).join("");
    pf += blueten + ring(...KP, 50, PAPIER, 5.5) + GESICHT.miene(KP[0], KP[1], 0.66, S.m(f), { raster: R });
    s += form(`M${TX - GB / 2 + 8},${TY - 56}Q${TX},${TY - 66} ${TX + GB / 2 - 8},${TY - 56}V${TY - 6}H${TX - GB / 2 + 8}Z`, INK, 4) + strich([0, 1, 2, 3, 4, 5, 6].map(i => `M${TX - 120 + i * 38},${TY - 40 + 18 * (i % 2)}h10`).join(""), 6, WEISS);
    if (voll > 0) { const p = []; for (let x = TX - GB / 2 + 6; x <= TX + GB / 2 - 5; x += 16) p.push([x, wy + 4 * Math.sin(x / 26 + f * 0.25)]); s += `<path d="${kurve(p)}V${TY - 58}H${TX - GB / 2 + 6}Z" fill="${R}" stroke="${INK}" stroke-width="${r1(4.5 * Q)}"/>`; }
    s += pf;
    /* Schnorchel: ein geknickter Halm taucht auf, wenn das Wasser über den Mund steht */
    const sn = haus(lin(f, 172, 10)); if (sn > 0) { const m = [KP[0] + 4, KP[1] + 24], d = `M${m[0]},${m[1]}Q${m[0] + 34},${m[1] + 12} ${m[0] + 74},${m[1] - 10}V${r1(mische(m[1], top - 80, sn))}` + (sn > 0.9 ? `l34,-24` : ""); s += strich(d, 24) + strich(d, 13, GRUEN); if (f > 184) s += [0, 1].map(i => { const t = ganz(f / 22 + i / 2, 1); return strich(`M${r1(m[0] + 120 + 40 * t)},${r1(top - 120 - 46 * t)}q10,-12 22,0t22,0`, 4); }).join(""); }
    if (voll > 0.75) s += Array.from({ length: 6 }, (_, i) => { const t = ganz(f / 34 + i / 6, 1), y = mische(KP[1] + 20, wy + 12, t); return ring(TX - 96 + (i % 2) * 30 + 6 * Math.sin(f * 0.2 + i), y, 5 + 4 * (i % 3), WEISS, 3.5); }).join("");
    s += strich(`M${TX - GB / 2},${top}V${TY - 4}H${TX + GB / 2}V${top}`, 8) + strich(`M${TX - GB / 2 - 10},${top}H${TX - GB / 2 + 12}M${TX + GB / 2 - 12},${top}H${TX + GB / 2 + 10}`, 9) + strich(`M${TX - GB / 2 + 24},${top + 40}V${top + 150}`, 5);
    /* überlaufende Tropfen am Rand */
    if (f > 132) s += [-1, 1].map(q => [0, 1].map(i => { const t = ganz(f / 26 + i / 2 + (q > 0 ? 0.3 : 0), 1); return form(`M${TX + q * (GB / 2 + 14)},${r1(top + 14 + 280 * t * t)}q-10,16 0,24q10,-8 0,-24Z`, WEISS, 4); }).join("")).join("");
    /* zwei Personen: links an ungeraden, rechts an geraden Tagen */
    const person = (wer, r, gaenge) => { const nah = TX - r * 412, weit = TX - r * 1200; let x = weit, geht = 0, giesst = 0, blick = r > 0 ? 90 : 270, beine = null, lauf_ = null;
      for (const [a, b, c, d] of gaenge) { if (f < a || f > d) continue; if (f < b) lauf_ = [a, b, weit, nah]; else if (f <= c) { x = nah; giesst = sanft(lin(f, b, 4)) * (1 - sanft(lin(f, c - 4, 4))); } else lauf_ = [c, d, nah, weit]; }
      if (lauf_) { const [a, b, v, z] = lauf_; const t = fahrt(f, a, b - a, 0.1); x = mische(v, z, t); blick = z > v ? 90 : 270; const ph = Math.abs(x - v) / (17 * G); beine = [0, Math.PI].map(q => { const c = Math.cos(ph * 1.6 + q), h = Math.max(0, Math.sin(ph * 1.6 + q)); return { fuss: [x + (z > v ? 1 : -1) * 13 * G * c, BO - 9 * G * h], winkel: 0 }; }); }
      if (Math.abs(x - weit) < 2) return "";
      const p = { wer, x, y: BO, g: G, blick, lid: MENSCH.lid(f, r > 0 ? 2 : 9), beine: beine || fussstand(x, BO, G, blick), arme: [{}, {}] };
      const ri = blick === 90 ? 1 : -1, hd = [x + ri * mische(20, 21, giesst) * G, BO - mische(30, 82, giesst) * G]; p.arme = [{}, { zu: hd, hand: "faust", haelt: true }]; if (giesst > 0) p.arme[0] = {};
      Object.assign(p, miene(f, r > 0 ? [[0, "ruhig"], [16, "froh"], [210, "ruhig"], [228, "staunt", { seh: [0.9, 0] }], [244, "ratlos", { seh: [0.9, 0] }]] : [[0, "froh"], [210, "ruhig"], [228, "staunt", { seh: [0.9, 0] }], [244, "ratlos", { seh: [0.9, 0] }]]));
      const st = stelle({ ...p, ding: "@@" }), h = st.haende[1], w = ri * 30 * giesst; let wasser = ""; if (giesst > 0.8) { /* das Wasser fällt aus der Brause ins Glas, gefüllt wie das Wasser darin */ const a = w * Math.PI / 180, lx = ri * 116, ly = -30, o = [h[0] + ri * 88 + lx * Math.cos(a) - ly * Math.sin(a), h[1] + 6 + lx * Math.sin(a) + ly * Math.cos(a)], z = [o[0] + ri * 22, Math.max(wy, o[1] + 16)], bogen = d => [[o[0], o[1] + d * 0.3], [o[0] + ri * 13, o[1] + 14 + d * 0.2], [z[0] + d * 0.4, mische(o[1], z[1], 0.5)], [z[0] + d * 0.4, z[1]]], p = kurve(bogen(-13)) + "L" + kurve(bogen(13).reverse()).slice(1) + "Z"; wasser = form(p, WEISS, 4) + form(p, R, 4); }
      return wasser + st.svg.replace("@@", kanne(h[0] + ri * 88, h[1] + 6, w, ri)); };
    s += person("dutt", 1, [[-26, 12, 38, 50], [70, 80, 94, 102], [116, 124, 138, 150], [202, 222, 400, 401]]) + person("bob-mit-pony", -1, [[40, 52, 68, 80], [94, 104, 116, 124], [202, 222, 400, 401]]);
    return kamera(...kam, s);
  });
})();
/* ---- 1089 Zwei Baeume, einer faellt um ------------------------------------ */
const p108baum = (() => {
  const G = 4.4, BO = 880, K1 = 62, K2 = 124, KL = [172, 180, 206, 214], FALL = 217, B1 = 700, B2 = 1250;
  /* Baum: Krone aus runden Bögen, Stamm mit Astloch */
  const krone = (g, w = 6) => { const n = 11, p = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * PI2 / n; return [190 * g * Math.cos(a), 160 * g * Math.sin(a)]; }); let d = `M${ecken([p[0]])}`; for (let i = 1; i <= n; i++) { const q = p[i % n]; d += `A${r1(62 * g)},${r1(62 * g)} 0 0 1 ${ecken([q])}`; } return form(d + "Z", WEISS, w); };
  const baum = (wack = 0) => form("M-38,0Q-24,-110 -34,-270H34Q24,-110 38,0Q60,14 84,16H-84Q-60,14 -38,0Z", INK, 5) + strich("M-12,-40Q-6,-100 -12,-170M12,-70Q14,-120 10,-190", 4, WEISS) + gedreht(0, -390, wack, krone(1) + strich("M-90,-40q22,-26 44,0M20,-90q22,-26 44,0M50,30q22,-26 44,0M-60,60q22,-26 44,0", 4.5)) ;
  const apfel = (x, y) => ring(x, y, 17, GRUEN, 5) + strich(`M${x},${y - 17}q2,-12 10,-14`, 4);
  const blockP = (x, y, n, w = 0) => gedreht(x, y, w, kiste(-34, -44, 68, 88, WEISS, 5) + kiste(-34, -44, 68, 15, INK, 3) + (n > 0 ? strich(`M0,-18V${r1(-18 + 44 * n)}`, 8) : ""));
  return film("p108h", 270, function (f, R, S) {
    let s = "";
    if (f < K1 || f >= K2) {
      const spaet = f >= K2, X = spaet ? B1 : 960;
      const kam = spaet ? lauf(f, [[K2, [975, 560, 1.5]], [K2 + 18, [975, 540, 1.05]], [KL[0] - 6, [800, 560, 1.45]], [KL[1] + 6, [800, 560, 1.45]], [KL[2] - 6, [1180, 560, 1.4]], [FALL, [1180, 560, 1.4]], [FALL + 18, [1010, 540, 1.04]], [262, [1010, 540, 1.04]]]) : lauf(f, [[0, [960, 470, 1.6]], [16, [960, 490, 1.35]], [34, [960, 540, 1.08]], [48, [960, 540, 1.08]], [K1, [960, 560, 1.3]]]); sicht(kam[2]);
      s += NATUR.wolke(330 + f * 0.3, 150, 270, { strich: 4.5 * Q }) + NATUR.wolke(1590 + f * 0.2, 120, 220, { form: 2, strich: 4.5 * Q }) + steg(-80, 2000, 790, 1000, 80, 24) + strich("M260,850l8,-22M268,850l14,-18M1700,880l8,-22M1708,880l14,-18M1130,860l6,-18M480,900l8,-18", 4);
      if (!spaet) {
        /* zwei zählen denselben Baum, jeder von seiner Seite */
        s += bei(X, BO, baum(0.8 * Math.sin(f * 0.1))) + apfel(X + 96, BO - 330);
        [["tolle", -1, 20], ["turban", 1, 27]].forEach(([wer, r, ab]) => { const x = X + r * 330, bl = r < 0 ? 90 : 270, p = { wer, x, y: BO, g: G, blick: bl, lid: MENSCH.lid(f, r * 5 + 9), beine: fussstand(x, BO, G, bl), arme: [{}, {}] };
          const zeigt = haus(lin(f, ab - 14, 7)) * (1 - sanft(lin(f, ab - 2, 7))), malt = lin(f, ab + 4, 7), h0 = [x - r * 15 * G, BO - 47 * G];
          p.arme[0] = { zu: [h0[0] + r * 14, h0[1] + 32], hand: "faust", haelt: true }; p.arme[1] = zeigt > 0 ? greif([x - r * 27 * G, BO - 68 * G], zeigt, { hand: "zeigt" }) : malt > 0 && f < ab + 20 ? greif([h0[0] + r * 4, h0[1] - 14 + 30 * malt], sanft(lin(f, ab + 1, 4)) * (1 - sanft(lin(f, ab + 14, 6))), { hand: "faust", haelt: true }) : {};
          Object.assign(p, miene(f, [[0, "ruhig", { seh: [0.8, -0.5] }], [ab, "ernst", { seh: [0.5, 0.6] }], [ab + 13, "froh"]]));
          const st = stelle({ ...p, ding: "@@" }), h = st.haende[0]; s += st.svg.replace("@@", blockP(h[0] - r * 14, h[1] - 32, malt, -r * 6)); });
      } else {
        /* vor Ort: links der echte Baum, rechts einer aus Pappe */
        const kl = (a, b) => feder(f - a, 1.2, 0.9, 7) + feder(f - b, 1.2, 0.9, 7), fal = lin(f, FALL, 11), u = fal * fal, prall = f > FALL + 11 ? 0.05 * feder(f - FALL - 11, 1, 0.8, 5) : 0, h = Math.max(0.09, 1 - 0.91 * u + prall);
        s += bei(B1, BO, baum(kl(KL[0], KL[1]))) + apfel(B1 + 96, BO - 330 + 2 * kl(KL[0], KL[1]));
        /* die Strebe hinter der Pappe klappt mit */
        if (fal < 1) s += strich(`M${B2 + 24},${r1(BO - 250 * h)}L${B2 + 150},${BO - 6}`, 15) + strich(`M${B2 + 24},${r1(BO - 250 * h)}L${B2 + 150},${BO - 6}`, 7, WEISS);
        const pappe = bei(B2, BO, gedreht(0, 0, kl(KL[2], KL[3]) * 1.6, baum()), ` scale(1,${r1(h * 1000) / 1000})`);
        /* fällt nach hinten: wird flach, zuletzt liegt sie als Kante am Boden */
        s += pappe + (f >= FALL + 11 ? staub(f - FALL - 11, B2 - 170, BO + 4, 1, 10, 16) + staub(f - FALL - 11, B2 + 170, BO + 4, 1, 10, 16) + schlag(f - FALL - 11, B2, BO - 20, 220, 7, Math.PI + 0.35, PI2 - 0.35, 40, 7) : "");
        let p = spiel(f, { wer: "seitenscheitel", x: 975, y: BO + 14, g: G, blick: 330, saat: 6, arme: [{}, {}] }, [[K2 + 26, 6, { blick: 270 }], [K2 + 32, "geh", B1 + 162, { dauer: 12 }], [KL[1] + 4, "geh", B2 - 164, { dauer: 16 }], [FALL + 26, 8, { blick: 30 }]]);
        const links = p.blick > 180 && p.blick < 340, r = links ? -1 : 1, klopf = (f < 195 ? [KL[0], KL[1]] : [KL[2], KL[3]]), dran = haus(lin(f, klopf[0] - 8, 6)) * (1 - sanft(lin(f, klopf[1] + 2, 6))), stoss = Math.max(...klopf.map(a => { const n = f - a; return n > -4 && n <= 0 ? sanft((n + 4) / 4) : n > 0 && n < 4 ? 1 - sanft(n / 4) : 0; }));
        const stamm = f < 195 ? B1 + 36 : B2 - 36, kh = [p.x + r * 9 * G, p.y - 38 * G], halt = [{ zu: kh, hand: "faust", haelt: true }, {}];
        p.arme = halt; if (dran > 0) p.arme = [halt[0], greif([stamm - r * (5 + 34 * (1 - stoss)), BO - 60 * G], dran, { hand: "faust" })];
        const strichen = f >= FALL + 34 ? lin(f, FALL + 36, 6) : 0; if (f >= FALL + 28) p.arme = [{ zu: [p.x - 4 * G, p.y - 46 * G], hand: "faust", haelt: true }, greif([p.x + 7 * G + 22 * strichen, p.y - 50 * G + 14 * strichen], sanft(lin(f, FALL + 28, 6)), { hand: "faust", haelt: true })];
        p.lid = MENSCH.lid(f, 6); Object.assign(p, miene(f, [[0, "ruhig", { seh: [0, 0.8] }], [K2 + 14, "ruhig", { seh: [0.6, -0.4] }], [KL[1] + 2, "froh"], [KL[2] - 8, "ruhig"], [FALL + 2, "staunt", { seh: [0.8, 0.5] }], [FALL + 24, "ernst", { seh: [0.2, 0.7] }]]));
        const st = stelle({ ...p, ding: "@@" }), hd = st.haende[0];
        const kt = (x, y) => bei(x, y, eck([[-58, -34], [-19, -42], [19, -34], [58, -42], [58, 34], [19, 42], [-19, 34], [-58, 42]], WEISS, 5) + strich("M-19,-42V34M19,-34V42", 3) + [-36, 36].map(q => ring(q, -8, 11, INK, 2) + strich(`M${q},2V16`, 4)).join("") + (strichen > 0 ? strich(`M20,-24L${r1(20 + 34 * strichen)},${r1(-24 + 42 * strichen)}`, 6) : ""));
        s += st.svg.replace("@@", kt(hd[0] + r * 26 * (f < FALL + 28) + 30 * (f >= FALL + 28), hd[1] - 20));
        if (f >= KL[0] && f < 195) s += KL.slice(0, 2).map(a => schlag(f - a, B1 + 38, BO - 60 * G, 36, 6, -1.1, 1.1, 24, 6)).join("");
        if (f >= KL[2]) s += KL.slice(2).map(a => schlag(f - a, B2 - 38, BO - 60 * G, 36, 6, Math.PI - 1.1, Math.PI + 1.1, 24, 6)).join("");
      }
      return kamera(...kam, s);
    }
    /* Karte in Aufsicht: zwei Hände setzen je ein Baumzeichen */
    if (!S.a) { const h = q => handZeichnen({ x: 0, y: 0, g: 0.52, haltung: "greift", ansicht: "seite", arm: 1500, strich: 6.5, an: "zeigefinger", ...q }).ganz; S.a = h({ dreh: 74 }); S.b = h({ dreh: -74 }); }
    const kam = lauf(f, [[K1, [960, 540, 1.15]], [K1 + 14, [960, 540, 1.3]], [K2 - 16, [960, 540, 1.3]], [K2, [960, 560, 1.75]]]); sicht(kam[2]);
    s += eck([[240, 130], [600, 90], [960, 130], [1320, 90], [1680, 130], [1680, 950], [1320, 910], [960, 950], [600, 910], [240, 950]], WEISS, 7) + strich("M600,90V910M960,130V950M1320,90V910", 4) + eck([[600, 90], [960, 130], [960, 950], [600, 910]], "none", 4);
    s += `<path d="M260,760Q520,640 700,740T1120,760T1660,640" fill="none" stroke="${INK}" stroke-width="${r1(46 * Q)}"/><path d="M260,760Q520,640 700,740T1120,760T1660,640" fill="none" stroke="${R}" stroke-width="${r1(36 * Q)}"/>` + strich("M380,140Q420,360 330,560T400,920", 4) + `<path d="M260,300Q620,260 940,420T1660,330" fill="none" stroke="${INK}" stroke-width="${r1(5 * Q)}" stroke-dasharray="22 18"/>` + [[1440, 480], [1500, 500], [460, 420]].map(([x, y]) => kiste(x - 24, y - 24, 48, 48, INK, 4)).join("");
    const setz = [[K1 + 14, 860, 560, -1], [K1 + 26, 1060, 548, 1]];
    setz.forEach(([a, x, y, r]) => { const n = f - a, rein = 1 - haus(lin(f, a - 14, 13)), raus = sanft(lin(f, a + 6, 12)), z = [x + r * (30 + 900 * (rein + raus)), y - 74 + 90 * rein - 14 * sanft(lin(-n, 0, 5))]; const zch = bei(z[0] - r * 30, z[1] + 74, strich("M0,0V-44", 12) + ring(0, -84, 48, WEISS, 6.5) + strich("M-20,-92q10,-12 20,0M4,-72q10,-12 20,0", 4)); if (n < 0) s += zch; else s += gedreht(x, y, 0, `<ellipse cx="0" cy="4" rx="20" ry="7" fill="${INK}"/>` + strich("M0,0V-44", 12) + ring(0, -84, 48, WEISS, 6.5) + strich("M-20,-92q10,-12 20,0M4,-72q10,-12 20,0", 4)) + schlag(n, x, y, 40, 7, 0.2, Math.PI - 0.2, 26, 6); s += bei(z[0] + r * 10, z[1] - 10, r < 0 ? S.a : S.b); });
    s += ring(960, 604, 9, GRUEN, 4);
    return kamera(...kam, s);
  });
})();

Object.assign(EFFEKTE, { p108silo, p108turm, p108bojen, p108angel, p108vertrag, p108koffer, p108uhren, p108brunnen, p108giessen, p108baum });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p108silo", [
  ["schiebermuetze", "fuss0", 126, 133],
  ["schiebermuetze", "hand0", 127, 133],
  ["schiebermuetze", "hand1", 127, 133],
  ["schiebermuetze", "fuss1", 127, 133],
  ["pferdeschwanz", "hand0", 141, 148],
  ["pferdeschwanz", "hand1", 141, 148],
  ["pferdeschwanz", "hand0", 154, 159],
  ["pferdeschwanz", "reicht0", 170, 172],
  ["pferdeschwanz", "reicht0", 176, 181],
  ["walrossbart", "hand1", 203, 211],
]);
ruhig("p108turm", [
  ["lockenmaehne", "hand0", 66, 75],
  ["lockenmaehne", "hand1", 66, 75],
]);
ruhig("p108koffer", [
  ["melone", "reicht0", 0, 13],
  ["melone", "reicht1", 0, 17],
  ["melone", "hand0", 22, 29],
  ["melone", "hand1", 22, 29],
  ["melone", "hand0", 33, 37],
  ["melone", "hand1", 33, 37],
  ["melone", "reicht0", 36, 41],
  ["melone", "reicht1", 36, 45],
  ["melone", "hand0", 50, 57],
  ["melone", "hand1", 50, 57],
  ["melone", "hand0", 61, 65],
  ["melone", "hand1", 61, 65],
  ["melone", "reicht0", 64, 69],
  ["melone", "reicht1", 64, 73],
  ["melone", "hand0", 78, 85],
  ["melone", "hand1", 78, 85],
  ["melone", "hand0", 89, 93],
  ["melone", "hand1", 89, 93],
  ["melone", "reicht0", 92, 100],
  ["melone", "reicht1", 92, 100],
  ["melone", "reicht0", 203, 205],
  ["melone", "reicht1", 203, 209],
  ["melone", "hand0", 214, 221],
  ["melone", "hand1", 214, 221],
]);
ruhig("p108uhren", [
  ["schirmmuetze", "hand0", 72, 76],
  ["schirmmuetze", "reicht0", 73, 75],
  ["schirmmuetze", "reicht1", 73, 76],
  ["schirmmuetze", "hand1", 75, 81],
  ["schirmmuetze", "hand0", 80, 86],
  ["schirmmuetze", "fuss1", 80, 84],
  ["schirmmuetze", "hand1", 81, 85],
  ["schirmmuetze", "reicht0", 111, 114],
  ["schirmmuetze", "reicht1", 111, 114],
  ["schirmmuetze", "fuss0", 122, 129],
  ["schirmmuetze", "hand0", 123, 129],
  ["schirmmuetze", "hand1", 123, 130],
]);
