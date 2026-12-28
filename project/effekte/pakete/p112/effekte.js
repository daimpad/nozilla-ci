/* Metaphern, Paket 112: Bedeutung, Schlagworte, Ordnung und Schnüre (1120 bis 1129). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1120 Stadt unter der Haube ------------------------------------------ */
const p112stadt = (() => {
  const G = 7, FX = 960, FY = 1040, TX = 960, TY = 858, RX = 430, RY = 66, HEBT = 44, GABEL = 142, STEHT = 172;
  /* Haus: Fußpunkt Mitte (x, y); art wählt Dach und Fenster */
  const fenster = (x, y, b, h, sp, z, an, f) => { let s = ""; for (let i = 0; i < sp; i++) for (let j = 0; j < z; j++) s += ohne(x + (i + 0.5) * b / sp - b / sp * 0.27, y + (j + 0.5) * h / z - h / z * 0.28, b / sp * 0.54, h / z * 0.56, INK); return s; };
  const haus_ = ([x, y, b, h, art]) => {
    const l = x - b / 2, o = y - h; let s = "";
    if (art === "giebel") s = form(`M${l},${y}V${o}L${x},${o - b * 0.55}L${l + b},${o}V${y}Z`, WEISS, 4) + fenster(l + 4, o + 2, b - 8, h - 16, 2, Math.round(h / 24)) + ohne(x - 5, y - 13, 10, 13, INK);
    if (art === "hoch") s = kiste(l, o, b, h, WEISS, 4) + fenster(l + 5, o + 6, b - 10, h - 12, 3, Math.round(h / 17)) + kiste(x - 9, o - 9, 18, 9, WEISS, 3.5);
    if (art === "schwarz") s = kiste(l, o, b, h, INK, 4) + Array.from({ length: Math.round(h / 20) }, (_, j) => [0, 1, 2].map(i => (i * 5 + j * 3) % 4 ? ohne(l + 8 + i * (b - 14) / 3, o + 9 + j * 20, 7, 10, WEISS) : "").join("")).join("");
    if (art === "kirche") s = kiste(l, y - h * 0.42, b, h * 0.42, WEISS, 4) + form(`M${l - 3},${y - h * 0.42}L${l + 14},${y - h * 0.62}H${l + b}V${y - h * 0.42}Z`, INK, 4) + kiste(l + b - 30, y - h * 0.7, 30, h * 0.7, WEISS, 4) + form(`M${l + b - 34},${y - h * 0.7}L${l + b - 15},${o}L${l + b + 4},${y - h * 0.7}Z`, INK, 4) + ring(l + b - 15, y - h * 0.6, 8, WEISS, 3.5) + ohne(l + 14, y - 26, 8, 18, INK) + ohne(l + 32, y - 26, 8, 18, INK);
    if (art === "turm") s = form(`M${x - 11},${y}L${x - 5},${o + 60}H${x + 5}L${x + 11},${y}Z`, WEISS, 4) + strich(`M${x},${o + 30}V${o - 26}`, 4) + ring(x, o + 48, 21, WEISS, 4) + strich(`M${x - 20},${o + 48}H${x + 20}`, 6) ;
    if (art === "schlot") s = form(`M${x - 11},${y}L${x - 7},${o}H${x + 7}L${x + 11},${y}Z`, WEISS, 4) + strich(`M${x - 8},${o + 14}H${x + 8}M${x - 9},${o + 28}H${x + 9}`, 5);
    if (art === "werk") s = form(`M${l},${y}V${o}l${b / 3},-16v16l${b / 3},-16v16l${b / 3},-16V${y}Z`, WEISS, 4) + ohne(l + 9, y - 20, b - 18, 9, INK);
    return s;
  };
  const HINTEN = [[-250, -22, 62, 92, "hoch"], [-176, -30, 56, 140, "schwarz"], [-108, -34, 60, 108, "giebel"], [-44, -36, 64, 150, "hoch"], [24, -36, 40, 214, "turm"], [92, -34, 64, 124, "giebel"], [160, -30, 58, 168, "hoch"], [222, -24, 22, 150, "schlot"], [256, -24, 22, 128, "schlot"]];
  const VORN = [[-300, -2, 58, 48, "giebel"], [-226, 6, 90, 128, "kirche"], [-134, 10, 60, 72, "giebel"], [-66, 12, 56, 88, "giebel"], [66, 12, 60, 96, "schwarz"], [134, 10, 58, 62, "giebel"], [226, 4, 104, 52, "werk"]];
  /* Petersilie als Stadtpark */
  const gruen = (x, y) => strich(`M${x},${y}q-3,-18 0,-30M${x},${y - 14}l-16,-14M${x},${y - 12}l17,-16`, 4) + [[-19, -34, 13], [20, -36, 13], [-7, -48, 14], [9, -50, 13]].map(([a, b, r]) => ring(x + a, y + b, r, GRUEN, 3.5)).join("");
  const bahnort = u => { const a = Math.PI * u; return [TX - (RX - 62) * Math.cos(a), TY + 4 + (RY - 22) * Math.sin(a), Math.atan2((RY - 22) * Math.cos(a), (RX - 62) * Math.sin(a)) * 180 / Math.PI]; };
  const bahn_ = (u, nick) => { const [x, y, w] = bahnort(u), W_ = (d, i) => { const q = bahnort(u + d); return gedreht(q[0], q[1] + 6, q[2] * 0.7 + (i ? nick : 0), kiste(-33, -34, 66, 29, WEISS, 4) + [-22, -4, 14].map(a => ohne(a - 3, -28, 13, 11, INK)).join("") + ring(-18, -3, 5, INK, 0) + ring(18, -3, 5, INK, 0) + strich("M-8,-34l8,-9l8,9", 3), 1.25); }; return W_(-0.078, 0) + W_(0, 1); };
  const stadt = (f, u, nick) => {
    let s = HINTEN.map(q => haus_([TX + q[0], TY + q[1], q[2], q[3], q[4]])).join("") + VORN.map(q => haus_([TX + q[0], TY + q[1], q[2], q[3], q[4]])).join("") + gruen(TX, TY + 16);
    const p = Array.from({ length: 41 }, (_, i) => bahnort(i / 40).slice(0, 2)); s += strich(zieh(p), 25) + `<path d="${zieh(p)}" fill="none" stroke="${WEISS}" stroke-width="2.6" stroke-dasharray="13 11"/>`;
    return s + bahn_(u, nick);
  };
  const dampf = (f, x, y, saat, hoch = 150, g = 1) => { let s = ""; for (let i = 0; i < 4; i++) { const t = ((f + saat * 13 + i * 14) % 56) / 56, r = g * 17 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)); s += r < 5 ? "" : ring(x + 16 * g * Math.sin(t * 5 + saat + i), y - hoch * t, r, WEISS, 3.5) + ring(x + 16 * g * Math.sin(t * 5 + saat + i) + r * 0.9, y - hoch * t + r * 0.5, r * 0.7, WEISS, 3.5); } return s; };
  const haube = () => { const b = RX - 70, h = 262; return form(`M${-b},0C${-b},${-h * 0.72} ${-b * 0.55},${-h} 0,${-h}S${b},${-h * 0.72} ${b},0Z`, WEISS, 6) + `<path d="M${b * 0.42},${-h * 0.88}C${b * 0.9},${-h * 0.62} ${b - 8},${-h * 0.3} ${b - 6},-6H${b * 0.62}C${b * 0.66},${-h * 0.4} ${b * 0.62},${-h * 0.66} ${b * 0.42},${-h * 0.88}Z" fill="url(#p112s)"/>` + strich(`M${-b * 0.8},-40C${-b * 0.78},${-h * 0.5} ${-b * 0.6},${-h * 0.72} ${-b * 0.38},${-h * 0.84}`, 5) + kiste(-b - 16, -8, 2 * b + 32, 20, WEISS, 6) + kiste(-12, -h - 20, 24, 22, INK, 4) + ring(0, -h - 36, 23, INK, 5); };
  const besteck = art => art === "messer" ? form("M-7,20V120Q0,130 7,120V20Z", INK, 4) + form("M-9,22V-206Q20,-170 17,-60V22Z", WEISS, 5) : form("M-7,20V100Q0,110 7,100V20Z", INK, 4) + form("M-7,22V-120Q-28,-128 -28,-152V-226H-18V-164H-5V-226H5V-164H18V-226H28V-152Q28,-128 7,-120V22Z", WEISS, 5);
  return film("p112s", 236, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [960, 560, 1.06]], [58, [960, 560, 1.06]], [104, [960, 650, 1.56]], [180, [952, 648, 1.6]], [208, [960, 620, 1.36]]]); sicht(k);
    /* Kerze, Lampe, Glas: ein Restaurant */
    let s = strich("M250,-400V96", 6) + form("M250,96q-92,8 -112,108h224q-20,-100 -112,-108Z", INK, 5) + ring(250, 214, 22, WEISS, 5) + strich("M1670,-400V96", 6) + form("M1670,96q-92,8 -112,108h224q-20,-100 -112,-108Z", INK, 5) + ring(1670, 214, 22, WEISS, 5);
    /* der Gast */
    const V = 0.0024, ab = f => 0.07 + V * Math.max(0, f - 50), halt = ab(STEHT - 7), u = f < STEHT - 14 ? ab(f) : f < STEHT ? ab(STEHT - 14) + V * (f - STEHT + 14) * (1 - (f - STEHT + 14) / 28) : halt;
    const runter = sanft(lin(f, GABEL, STEHT - GABEL)), voll = f < 26 ? Math.max(0, Math.sin(f * 0.6)) : 0, stoss = f < 26 ? 12 * voll : 0, stop = bahnort(halt + 0.108);
    const hR = [FX + 296, 752 - stoss], hG = punkt([FX - 296, 752 - stoss], [stop[0] - 38, 664], runter), wG = mische(-4, -190, runter);
    const p = { wer: "schnauzer", x: FX, y: FY, g: G, blick: 0, vor: 0.12 + 0.1 * sanft(lin(f, 88, 20)), saat: 2, ...miene(f, [[0, "froh"], [HEBT + 6, "froh", { seh: [0.4, -0.6] }], [HEBT + 28, "staunt", { seh: [0, 0.9] }], [STEHT - 26, "ruhig", { mund: "gerade", seh: [-0.2, 0.9] }], [STEHT + 2, "staunt", { seh: [-0.1, 0.9] }], [STEHT + 20, "ratlos", { seh: [0, 0] }]]), arme: [{ zu: hG, hand: "faust", haelt: true }, { zu: hR, hand: "faust", haelt: true }] };
    p.augen = f < HEBT + 28 ? "punkt" : p.augen;
    s += stelle({ ...p, ding: gedreht(hG[0], hG[1], wG, besteck("gabel")) + gedreht(hR[0], hR[1], 5, besteck("messer")) }).svg;
    /* Serviette im Kragen */
    s += form(`M${FX - 62},${FY - 60 * G + 8}Q${FX},${FY - 60 * G + 30} ${FX + 62},${FY - 60 * G + 8}L${FX + 96},${FY - 26 * G}H${FX - 96}Z`, WEISS, 4.5);
    /* Tisch */
    s += form("M130,1500V958H1790V1500Z", WEISS, 5) + eck([[310, 786], [1610, 786], [1790, 958], [130, 958]], WEISS, 5) + strich(Array.from({ length: 9 }, (_, i) => `M${216 + i * 186},976q${i % 2 ? 10 : -10},50 0,130`).join(""), 3.5);
    s += form("M450,790h36l-8,94h-20Z", INK, 4) + kiste(457, 710, 22, 82, WEISS, 4.5) + form(`M468,708q-15,-20 ${r1(3 * Math.sin(f * 0.3))},-46q17,24 0,46Z`, WEISS, 4) + kiste(436, 882, 64, 12, INK, 4);
    s += form("M1450,700h84q2,72 -34,80v76h28v10h-72v-10h28v-76q-36,-8 -34,-80Z", WEISS, 5) + ohne(1457, 726, 70, 4, INK);
    /* Tablett, Stadt, Haube */
    s += `<ellipse cx="${TX}" cy="${TY + 14}" rx="${RX}" ry="${RY}" fill="${INK}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/><ellipse cx="${TX}" cy="${TY}" rx="${RX}" ry="${RY}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/><ellipse cx="${TX}" cy="${TY}" rx="${RX - 26}" ry="${RY - 9}" fill="none" stroke="${INK}" stroke-width="${r1(3 * Q)}"/>`;
    const h = f - HEBT, auf = h < 0 ? 0 : haus(lin(f, HEBT, 24)), weg_ = sanft(lin(f, HEBT + 16, 26)), hx = TX + 60 * auf + 980 * weg_, hy = TY + 8 - 330 * auf - 420 * weg_, hw = 10 * auf + 16 * weg_;
    if (h >= 0) s += stadt(f, u, f > STEHT - 14 && f < STEHT + 20 ? feder(f - STEHT + 6, 5, 0.6, 6) : 0) + dampf(f, TX + 222, TY - 178, 1, 130, 0.8) + dampf(f, TX + 256, TY - 156, 4, 130, 0.8);
    if (h > 2 && h < 46) for (let i = 0; i < 9; i++) { const t = klemme((h - 2 - (i % 3) * 3) / 36); if (t > 0 && t < 0.93) s += NATUR.wolke(TX - 320 + i * 80 + 30 * Math.sin(i * 2 + t * 4), TY + 26 - 90 * (i % 2) - 420 * t * t, 190 * Math.sin(Math.PI * Math.min(1, 0.18 + t * 0.9)), { form: i, strich: 4.5 * Q }); }
    if (f < HEBT + 44) {
      const da = haus(lin(f, 18, 20)), kn = [0, -298], w = hw * Math.PI / 180, X = hx + 298 * Math.sin(w) + 620 * (1 - da), Y = hy + 8 - 298 * Math.cos(w) - 560 * (1 - da);
      const hand = handZeichnen({ haltung: handMischen("offen", "greift", sanft(lin(f, 32, 9))), ansicht: "vorn", an: "zeigefinger", x: X - 4, y: Y + 4, g: 0.62, dreh: 214 + hw * 0.6, strich: 6, vor: [0, 1] });
      s += hand.ganz.length ? gedreht(hx, hy, hw, haube()) + hand.ganz : "";
    }
    /* die Gabel bleibt vor der Straßenbahn stehen */
    if (runter > 0.2) { const w = wG * Math.PI / 180; s += gedreht(hG[0], hG[1], wG, form("M-7,-30V-120Q-28,-128 -28,-152V-226H-18V-164H-5V-226H5V-164H18V-226H28V-152Q28,-128 7,-120V-30Z", WEISS, 5) + strich("M-7,-30H7", 6, WEISS)); }
    if (h > 40) for (const [i, x] of [[0, -334], [1, -210], [2, 346]]) { const t = lin(f, 90, 14), y = TY - [96, 186, 120][i]; s += strich(kurve(Array.from({ length: 9 }, (_, j) => [TX + x + 13 * Math.sin(j * 0.9 - f * 0.16 + i), y - j * 13 * t])), 4); }
    s += schlag(f - STEHT + 2, stop[0] - 8, stop[1] - 26, 26, 5, -2.6, -0.5, 16, 4);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1121 Umriss wird Tasse ----------------------------------------------- */
const p112umriss = (() => {
  const X = 640, Y = 806, HENKEL = 52, DAMPF = 90, TELLER = 124, BEUTEL = 152, NAH = 168, KEKS = 178, FY = 936, G = 5.3;
  const leib = (g = 1) => `M${-150 * g},${-236 * g}H${150 * g}C${150 * g},${-90 * g} ${118 * g},0 ${70 * g},0H${-70 * g}C${-118 * g},0 ${-150 * g},${-90 * g} ${-150 * g},${-236 * g}Z`;
  const henkel = GESICHT.rohr("M-136,-196C-262,-214 -258,-62 -112,-76", 46, 0, INK);
  const dampf = (x, u, f, l = 130) => { let p = []; for (let i = 0; i <= 8; i++) { const t = i / 8 * u; p.push([x + 20 * Math.sin(t * 7 - f * 0.13) * (0.3 + t), -256 - l * t]); } return u > 0.05 ? strich(kurve(p), 9) : ""; };
  /* vier Vermutungen mit demselben Umriss */
  const ZEICHEN = [
    k => [[-34, -78, -26], [0, -104, 0], [34, -78, 26]].map(([x, y, a]) => form(`M0,-52Q${x * 0.3 - 16},${y + 14} ${x},${y - 14}Q${x * 0.4 + 18},${y + 20} 0,-52Z`, WEISS, 4)).join(""),
    k => strich("M-36,-56C-34,-128 34,-128 36,-56", 5),
    k => rundform([[-20, -58], [-30, -80], [-8, -98], [18, -92], [30, -72], [18, -56]], WEISS, 4) + strich("M-12,-82L2,-74L14,-86", 3),
    k => strich("M-34,-46C-66,-52 -64,-12 -28,-18", 9) + strich("M-10,-68q-9,-10 0,-20t0,-20M12,-68q-9,-10 0,-20t0,-20", 4.5) + strich("M-50,6H50", 6)];
  const WEG = [HENKEL + 12, TELLER + 14, DAMPF + 14, 999], FOLGE = [[-1.5, -0.5, 0.5, 1.5], [0, -1, 0, 1], [0, -0.5, 0, 0.5], [0, 0, 0, 0]];
  const blase = (f, x, y) => {
    const auf = sanft(lin(f, 10, 10)), zu = lin(f, NAH + 2, 8); if (auf <= 0 || zu >= 1) return "";
    const n = [WEG[0], WEG[2], WEG[1]].filter(t => f >= t).length, ab = n ? [WEG[0], WEG[2], WEG[1]][n - 1] : 0, t = n ? sanft(lin(f, ab + 4, 10)) : 1, b = mische([330, 262, 206, 170][Math.max(0, n - 1)], [330, 262, 206, 170][n], t);
    let s = ring(x - 24, y + 178, 14, WEISS, 5) + ring(x - 4, y + 138, 22, WEISS, 5), g = NATUR.wolke ? "" : ""; const N = Math.round(b / 42), rand = Array.from({ length: 2 * N + 6 }, (_, i, a) => { const w = i / (2 * N + 6) * PI2; return [x + b * Math.cos(w), y + 104 * Math.sin(w)]; });
    s += `<path d="${rand.map((p, i, a) => { const q = a[(i + 1) % a.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return `${i ? "" : "M" + ecken([p])}A${r1(l * 0.56)},${r1(l * 0.56)} 0 0 1 ${ecken([q])}`; }).join("")}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>`;
    ZEICHEN.forEach((z, i) => { const w = f - WEG[i]; if (w > 9) return; const a = FOLGE[Math.max(0, n - 1)][i], c = FOLGE[n][i], px = x + mische(a, c, t) * 146, gr = 1.22 * (w > 0 ? 1 - w / 9 : 1) * (n === 3 && i === 3 ? 1 + 0.2 * t : 1); if (w > -8) g += strich(`M${px - 58},${y - 62}L${ecken([[px - 58 + 116 * klemme((w + 8) / 6), y - 62 + 124 * klemme((w + 8) / 6)]])}`, 9); g = bei(px, y + 46, form(leib(0.235), INK, 0) + z(), ` scale(${r1(gr * 100) / 100})`) + g; });
    return `<g transform="translate(${x} ${y + 170}) scale(${r1(100 * auf * (1 - zu)) / 100}) translate(${-x} ${-y - 170})">${s + g}</g>`;
  };
  const mime = GESICHT.mime(["muede", { da: 0 }], [[BEUTEL + 16, 6, ["ruhig", { bx: 0, by: 0 }]], [BEUTEL + 26, 5, { bx: 0.9, by: -0.4 }], [KEKS + 4, 6, ["froh", { bx: 0.9, by: -0.9 }]], [KEKS + 22, 5, ["staunt", { bx: 0.5, by: -1 }]], [KEKS + 38, 7, ["skeptisch", { bx: 0.6, by: -0.5 }]]], 7);
  /* Gesicht weiß auf Schwarz */
  const hell = s => s.replace(/stroke="#000"/g, `stroke="${WEISS}"`).replace(new RegExp(`stroke="${INK}"`, "g"), `stroke="${WEISS}"`);
  return film("p112u", 246, function (f, R) {
    const [cx, cy, k] = zoomt(fahrt(f, NAH, 24, 0.45), [960, 540, 1], [X + 150, Y - 200, 1.75]); sicht(k);
    const hop = f > TELLER && f < TELLER + 12 ? 54 * Math.sin(Math.PI * (f - TELLER) / 12) : 0, auf = f >= TELLER + 6 ? 20 : 0, ruck = feder(f - HENKEL, 5, 0.9, 5) + feder(f - TELLER - 12, 3, 1, 5), st = feder(f - TELLER - 12, 0.05, 0.9, 5);
    let s = steg(170, 1750, 842, 1000, 60, 24);
    /* Sockel mit Schild */
    s += kiste(X - 200, Y, 400, 100, WEISS, 6) + kiste(X - 224, Y, 448, 30, WEISS, 6) + ohne(X + 160, Y + 33, 37, 64, R);
    s += gedreht(X - 34, Y + 37, 9 * fall(f, BEUTEL - 2, 8) + feder(f - BEUTEL - 6, 6, 0.7, 7), `<g transform="scale(0.58)">` + kiste(0, 0, 116, 92, WEISS, 5) + strich("M42,34Q42,18 58,18Q76,18 74,36Q72,48 58,54V64", 6) + ring(58, 76, 3.5, INK, 0) + ring(9, 9, 3, INK, 0) + "</g>");
    /* Untertasse rutscht darunter */
    if (f >= TELLER - 16) { const u = fahrt(f, TELLER - 16, 24, 0.3), x = mische(-260, X, u), y = f < TELLER - 6 ? Y : Y; s += bei(x, y, form("M-214,-26H214Q190,0 120,0H-120Q-190,0 -214,-26Z", WEISS, 6)); }
    /* die Rätselnde */
    const Z = 985; let a = spiel(f, { wer: "dutt", x: 1330, y: FY, g: G, blick: 275, saat: 4, arme: [{}, {}] }, [[NAH - 20, "geh", Z, { dauer: 30 }]]);
    Object.assign(a, miene(f, [[0, "ratlos"], [HENKEL + 2, "staunt"], [HENKEL + 22, "ratlos"], [DAMPF + 6, "staunt"], [TELLER - 6, "ruhig"], [TELLER + 14, "froh"]]));
    const kinn = koerperpunkt(a, -2, 20, 73); if (f < TELLER + 10) a.arme = [greif(kinn, sanft(lin(f, 4, 10)) * (1 - sanft(lin(f, TELLER, 10))), { hand: "faust" }), {}];
    const ku = sanft(lin(f, KEKS - 6, 14)), tunk = sanft(lin(f, KEKS + 18, 8)), hand = [X + 180, Y - 326 + 42 * tunk], keks = (q, w) => gedreht(q[0], q[1], w, form("M-104,-38" + "l12,-7l12,7".repeat(4) + "V38" + "l-12,7l-12,-7".repeat(4) + "Z", WEISS, 5) + [[-84, -16], [-56, -16], [-28, -16], [-84, 16], [-56, 16], [-28, 16]].map(([x, y]) => ring(x, y, 3.6, INK, 0)).join(""));
    if (f >= KEKS - 6) a.arme = [a.arme[0], greif(hand, ku, { hand: "greif", haelt: true })];
    s += f >= KEKS - 4 ? mit(a, h => keks([h[1][0] - 4, h[1][1]], -52), "vorn").svg : stelle(a).svg;
    /* Tasse */
    let t = ""; const du = lin(f, DAMPF - 14, 22), dl = lin(f, DAMPF - 14, 30);
    if (f >= DAMPF - 14) t += [-62, 2, 64].map((x, i) => dampf(x + (1 - sanft(dl)) * (-900 + 0 * i), sanft(du), f + i * 9) ).join("");
    if (f >= HENKEL) t += henkel; t += form(leib(), INK, 0);
    const p = mime(f); if (p.da > 0.03) t += hell(GESICHT.miene(0, -142, 1.25, p, { ab: 34, mund: 48, w: 6 * Q }));
    if (f >= BEUTEL) { const w = feder(f - BEUTEL - 5, 22, 0.5, 9), l = 108 * sanft(lin(f, BEUTEL, 5)); t += `<g transform="translate(104 -236) rotate(${r1(w)})"><path d="M0,0V${r1(l)}" stroke="${WEISS}" stroke-width="${r1(4 * Q)}" fill="none"/>${form(`M-24,${l}L0,${l - 18}L24,${l}V${l + 50}H-24Z`, GRUEN, 5)}</g>`; }
    s += `<g transform="translate(${r1(X + ruck)} ${r1(Y - hop - auf * 0.9)}) scale(${r1(1000 * (1 + st)) / 1000} ${r1(1000 * (1 - st)) / 1000})">${t}</g>`;
    /* der Henkel hüpft heran */
    if (f < HENKEL) { const a = lin(f, 26, HENKEL - 26 - 9), b = lin(f, HENKEL - 9, 9), h = Math.abs(Math.sin(a * Math.PI * 3)); if (f >= 26) s += b > 0 ? bei(mische(330, X, b), mische(1010, Y, b) - 150 * Math.sin(Math.PI * b), henkel, "") : bei(mische(-140, 330, a), 1010 - 70 * h, henkel, ` rotate(${r1(10 * Math.sin(a * Math.PI * 6))} -180 -80)`); }
    if (f >= HENKEL) s += schlag(f - HENKEL, X - 190, Y - 136, 90, 6, 2.2, 4.1, 34, 5); s += schlag(f - TELLER - 12, X - 200, Y - 10, 40, 4, 2.7, 4.2, 30, 5) + schlag(f - TELLER - 12, X + 200, Y - 10, 40, 4, -1.1, 0.4, 30, 5);
    s += blase(f, 1330, 186);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1122 Ruf ins Archiv -------------------------------------------------- */
const p112ruf = (() => {
  const RUF1 = 26, AUGE = 58, RUF2 = 112, WACH = 119, SPRUNG = 132, AN = 196, FX = 960, FY = 452, F = 900, G0 = 100;
  /* Halle: ein Fluchtpunkt; x, y über dem Boden, z Tiefe */
  const pr = (x, y, z) => [FX + x * F / z, FY + (330 - y) * F / z], g = z => 3.35 * F / z * 1;
  const BR = 640, HO = 1500, Z0 = 520, Z1 = 3600, RUFER = [0, 1050];
  const halle = R => {
    let s = ""; const P = (x, y, z) => ecken([pr(x, y, z)]);
    /* hinten: Tür ins Dunkle */
    s += eck([pr(-BR, 0, Z1), pr(BR, 0, Z1), pr(BR, HO, Z1), pr(-BR, HO, Z1)], R, 3) + eck([pr(-190, 0, Z1), pr(190, 0, Z1), pr(190, 560, Z1), pr(-190, 560, Z1)], INK, 3);
    s += eck([pr(-BR, 0, Z0), pr(BR, 0, Z0), pr(BR, 0, Z1), pr(-BR, 0, Z1)], WEISS, 3.5);
    for (const q of [-1, 1]) {
      s += eck([pr(q * BR, 0, Z0), pr(q * BR, HO, Z0), pr(q * BR, HO, Z1), pr(q * BR, 0, Z1)], WEISS, 4);
      const zs = []; for (let i = 0; i <= 7; i++) zs.push(Z0 + (Z1 - Z0) * (1 - Math.pow(1 - i / 7, 1)) );
      for (let b = 0; b < 5; b++) { const y0 = 40 + b * 290, y1 = y0 + 236;
        for (let i = 0; i < 7; i++) { const a = zs[i] + 24, c = zs[i + 1] - 24, n = 9; s += eck([pr(q * BR, y0, a), pr(q * BR, y0, c), pr(q * BR, y1, c), pr(q * BR, y1, a)], R, 3); let d = "";
          for (let j = 0; j < n; j++) { const u = mische(a, c, j / n), v = mische(a, c, (j + 1) / n) - 6, h = y0 + 150 + 60 * zufall(j + i * 13 + b * 71 + (q > 0 ? 500 : 0)); if (zufall(j * 3 + i * 17 + b * 5 + q) > 0.93) continue; const sw = zufall(j * 7 + i * 31 + b * 11 + q * 3) > 0.93; if (sw) { s += eck([pr(q * BR, y0, u), pr(q * BR, y0, v), pr(q * BR, h, v), pr(q * BR, h, u)], INK, 2); continue; } d += `M${P(q * BR, y0, u)}L${P(q * BR, h, u)}L${P(q * BR, h, v)}L${P(q * BR, y0, v)}Z`; }
          s += form(d, WEISS, 2.4); } }
    }
    return s;
  };
  /* Ordner vorn im Bild: (0, 0) unten Mitte */
  const ordner = (b, h, fill, hinten, griff) => kiste(-b / 2, -h, b, h, fill, 6) + (hinten ? strich(`M${-b / 2 + 16},${-h + 26}V-26`, 3.5, fill === INK ? WEISS : INK) : ring(0, -46, 24, WEISS, 5) + ring(0, -46, 12, INK, 0) + (fill === INK ? strich(`M${-b / 2 + 14},-88H${b / 2 - 14}`, 4, WEISS) : ""));
  const rad = (x, y, k) => { const p = (a, b) => `${r1(x + a * k)},${r1(y + b * k)}`; return ring(x - 62 * k, y, 42 * k, WEISS, 6) + ring(x + 66 * k, y, 42 * k, WEISS, 6) + ring(x - 62 * k, y, 5 * k, INK, 0) + ring(x + 66 * k, y, 5 * k, INK, 0) + strich(`M${p(-62, 0)}L${p(-34, -54)}H${r1(x + 40 * k)}L${p(0, 4)}ZM${p(0, 4)}L${p(-42, -72)}M${p(66, 0)}L${p(36, -78)}L${p(58, -86)}`, 7) + strich(`M${p(-62, -74)}L${p(-22, -74)}`, 13) + ring(x, y + 4 * k, 9 * k, WEISS, 5) + `<circle cx="${r1(x + 46 * k)}" cy="${r1(y - 66 * k)}" r="${r1(12 * k)}" fill="${GRUEN}" stroke="${INK}" stroke-width="5"/>`; };
  const blase = (u, inhalt, w) => { if (u <= 0) return ""; const x = 1330, y = 178; return `<g transform="translate(1062 330) scale(${r1(1000 * u) / 1000}) translate(-1062 -330)">` + form(`M${x - 250},${y - 122}H${x + 250}Q${x + 282},${y - 122} ${x + 282},${y - 90}V${y + 90}Q${x + 282},${y + 122} ${x + 250},${y + 122}H${x - 130}L1072,322L${x - 206},${y + 122}H${x - 250}Q${x - 282},${y + 122} ${x - 282},${y + 90}V${y - 90}Q${x - 282},${y - 122} ${x - 250},${y - 122}Z`, WEISS, 6) + inhalt(x, y) + "</g>"; };
  const para = (x, y, k) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k})">${strich("M24,-52C14,-68 -22,-66 -22,-44C-22,-18 28,-18 28,10C28,26 8,32 -4,26M-24,52C-14,68 22,66 22,44C22,18 -28,18 -28,-10C-28,-26 -8,-32 4,-26", 11)}</g>`;
  const B = 172, REIHE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], hoehe = i => 268 + 34 * zufall(i * 5 + 2), OBEN = 1010, x_ = i => 100 + i * B, SPRINGT = [2, 5, 8], ZIEL = [-150, 0, 150];
  const MI = REIHE.map(i => { const w = SPRINGT.includes(i), p = [], n = i % 3; if (i === 6) p.push([AUGE, 6, { auf: 0.8, aufl: 0.02, bx: -0.8, by: -0.6 }], [AUGE + 20, 6, { bx: 0.8, by: 0 }], [AUGE + 34, 8, ["schlaeft"]]); if (w) p.push([WACH + SPRINGT.indexOf(i) * 2, 4, ["staunt", { by: -0.8 }]]); else if (i === 6 || i === 3) p.push([SPRUNG + 10, 6, ["skeptisch", { by: -0.9, bx: i === 6 ? 0.9 : -0.9 }]], [SPRUNG + 44 + n, 10, ["schlaeft"]]); return GESICHT.mime(["schlaeft", { mb: 11, mk: [0.2, -0.2, 0.05][n] }], p, 0); });
  const mimeF = [0, 1, 2].map(j => GESICHT.mime(["froh", { by: -0.7, bx: [0.7, 0, -0.7][j] }], [[AN + 20 + j * 4, 6, ["lacht"]], [AN + 40, 8, ["froh", { bx: 0, by: 0 }]]], j + 3));
  return film("p112r", 250, function (f, R, S) {
    const hin = fahrt(f, SPRUNG + 14, 46, 0.4), [cx, cy, k] = [960, mische(540, 486, hin), mische(1, 1.16, hin)]; sicht(k);
    let s = S.halle || (S.halle = halle(R));
    /* der Rufende in der Mitte der Halle */
    const [X, Y] = pr(0, 0, RUFER[1]), G = 3.9, ruft = (f >= RUF1 - 4 && f < RUF1 + 24) || (f >= RUF2 - 4 && f < RUF2 + 20);
    let a = spiel(f, { wer: "halbglatze", x: X, y: Y, g: G, blick: 0, saat: 5, arme: HAENGT }, [[10, 10, { huefte: [0, 0], lehne: -4 }], [RUF1 - 3, 6, { lehne: 0 }], [100, 10, { lehne: -4 }], [RUF2 - 3, 6, { lehne: 0 }]]);
    Object.assign(a, miene(f, [[0, "ruhig"], [RUF1 - 4, "ruft"], [RUF1 + 24, "ruhig"], [AUGE + 24, "ratlos"], [RUF2 - 4, "ruft"], [RUF2 + 20, "ruhig"], [SPRUNG + 10, "staunt"], [AN - 10, "froh"]])); if (ruft) a.mund = f % 12 < 8 ? "lachen" : "o";
    const tr = (sanft(lin(f, RUF1 - 12, 9)) - sanft(lin(f, RUF1 + 26, 9))) + (sanft(lin(f, RUF2 - 12, 9)) - sanft(lin(f, RUF2 + 22, 9))), ohr = sanft(lin(f, AUGE, 10)) - sanft(lin(f, 94, 8));
    if (tr > 0) a.arme = [-1, 1].map(q => greif([X + q * 21 * G, Y - 75 * G], tr, { hand: "offen" })); else if (ohr > 0) { a.arme = [{}, greif([X + 20 * G, Y - 84 * G], ohr, { hand: "offen" })]; a.kopf = { neig: 9 * ohr }; } else { const e = sanft(lin(f, AN - 14, 12)); if (e > 0) a.arme = [-1, 1].map(q => greif([X + q * 34 * G, Y - 34 * G], e, { hand: "offen" })); }
    /* Springer hinter und vor dem Rufenden */
    const lauf3 = SPRINGT.map((i, j) => { const ab = SPRUNG + j * 7, u = lin(f, ab, 24); if (f < ab) return ""; const zx = ZIEL[j] * 1.5, zz = 860, v0 = [x_(i), OBEN - 30], land = pr(zx * 1.25, 0, 600), ziel = pr(zx, 0, zz), g0 = 1, gl = 0.62, gz = 0.44; let x, y, m, dr = 0, bein = "";
      const n = f - ab - 24, w = fahrt(f, ab + 24, 26, 0.3);
      if (u < 1) { x = mische(v0[0], land[0], u); m = mische(g0, gl, u); y = mische(v0[1], land[1], u) - 760 * u * (1 - u); dr = (j - 1) * 14 * Math.sin(Math.PI * u) + (j === 1 ? 360 * sanft(u) : 0); }
      else { x = mische(land[0], ziel[0], w); y = mische(land[1], ziel[1], w) - (w < 1 ? 7 * Math.abs(Math.sin(n * 0.9)) : 16 * Math.abs(Math.sin((f + j * 5) * 0.22)) * lin(f, AN, 10) * (1 - lin(f, AN + 30, 16))); m = mische(gl, gz, w); dr = w < 1 ? 5 * Math.sin(n * 0.9) : 0; }
      const geht_ = u >= 1 && w < 1, vorn = f >= AN - 4 + j * 3, h = hoehe(i), p = mimeF[j](f); bein = u < 0.1 ? "" : [-1, 1].map(q => { const hb = geht_ ? Math.max(0, Math.sin(n * 0.9 + (q > 0 ? Math.PI : 0))) * 26 : 0; return strich(`M${q * 34},-4V${r1(38 - hb)}h${q * 20}`, 13); }).join("");
      const dreht = vorn ? Math.min(1, lin(f, AN - 4 + j * 3, 7)) : 1, sx = vorn ? Math.max(0.08, dreht) : 1;
      return `<g transform="translate(${r1(x)} ${r1(y - 34 * m)}) rotate(${r1(dr)} 0 ${r1(-h * m / 2)}) scale(${r1(1000 * m * sx) / 1000} ${r1(1000 * m) / 1000})">${bein}${ordner(B - 14, h, j === 1 ? INK : WEISS, !vorn)}${vorn ? (j === 1 ? weissG : q => q)(GESICHT.miene(0, -h + 104, 1.25, p, { ab: 28, mund: 44, w: 6 })) : ""}</g>`; });
    s += stelle(a).svg + lauf3.join("");
    const auf1 = sanft(lin(f, RUF1, 7)) * (1 + feder(f - RUF1 - 6, 0.06, 0.9, 5)) * (1 - sanft(lin(f, AUGE + 26, 8))), auf2 = sanft(lin(f, RUF2, 7)) * (1 + feder(f - RUF2 - 6, 0.06, 0.9, 5));
    s += blase(auf1, (x, y) => [[-196, -52, 0.9], [-98, -48, 1.05], [6, -52, 0.86], [104, -46, 1.1], [204, -54, 0.9], [-150, 58, 0.78], [-52, 60, 0.9], [56, 60, 0.8], [156, 62, 0.86]].map(([a, b, c]) => para(x + a, y + b, c * 0.76)).join(""));
    s += blase(auf2, (x, y) => rad(x, y + 40, 1.32));
    s += schlag(f - RUF1, X, Y - 80 * G, 96, 5, 2.4, 3.9, 30, 5) + schlag(f - RUF2, X, Y - 80 * G, 96, 5, 2.4, 3.9, 30, 5);
    /* die Reihe im Vordergrund: Gesichter zu uns, sie schlafen */
    let v = ""; v += ohne(-200, OBEN - 330, 2320, 330, "none");
    REIHE.forEach(i => { const j = SPRINGT.indexOf(i), h = hoehe(i), fill = i === 5 || i === 9 ? INK : WEISS; if (j >= 0 && f >= SPRUNG + j * 7) return; const p = MI[i](f), at = 1 + 0.012 * Math.sin(f * 0.11 + i * 1.7) * (p.auf > 0.3 ? 0 : 1), kipp = j >= 0 ? feder(f - WACH - 2 * j, 4, 1.1, 5) : [-1, 1].reduce((q, d) => { const n = SPRINGT.indexOf(i + d); return n >= 0 && f >= SPRUNG + n * 7 ? q + d * 7 * sanft(lin(f, SPRUNG + n * 7 + 8, 9)) : q; }, 0), duck = j >= 0 ? 26 * Math.sin(Math.PI * lin(f, SPRUNG + j * 7 - 7, 9)) : 0;
      v += `<g transform="translate(${x_(i)} ${OBEN + duck}) rotate(${r1(kipp)}) scale(1 ${Math.round(at * 1e4) / 1e4})">${ordner(B - 14, h, fill)}${(fill === INK ? weissG : q => q)(GESICHT.miene(0, -h + 104, 1.25, p, { ab: 28, mund: 44, w: 6 }))}</g>`; });
    v += kiste(-100, OBEN, 2120, 120, WEISS, 7) + strich(`M-100,${OBEN + 34}H2020`, 4);
    /* Schlafzeichen eines Schläfers: Papier hebt und senkt sich im Atem */
    if (f < WACH) { const p = 0.5 + 0.5 * Math.sin(f * 0.11 + 7 * 1.7); v += gedreht(x_(7) - 20, OBEN - hoehe(7) - 2, -8 - 34 * p, form("M0,0Q34,-10 66,2L64,-30Q32,-42 0,-32Z", WEISS, 5)); }
    v += SPRINGT.map((i, j) => staub(f - SPRUNG - j * 7, x_(i), OBEN - 6, 1, 5, 14)).join("");
    return kamera(cx, cy, k, s + `<g transform="translate(0 ${r1(70 * hin)})">${v}</g>`);
  });
  function weissG(q) { return q.replace(new RegExp(`stroke="${INK}"`, "g"), `stroke="${WEISS}"`); }
})();
/* ---- 1123 Mantel mit drei Anhängern --------------------------------------- */
const p112mantel = (() => {
  const X = 960, Y = 948, G = 4.5, LOS = 30, DA = 66, ZUG = 104, DREI = 128;
  const flocke = g => strich([0, 1, 2].map(i => { const a = i * Math.PI / 3 + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), p = (r, d) => [g * (r * c - d * s), g * (r * s + d * c)]; return `M${ecken([p(-24, 0)])}L${ecken([p(24, 0)])}` + [-1, 1].map(v => `M${ecken([p(v * 23, 8)])}L${ecken([p(v * 14, 0)])}L${ecken([p(v * 23, -8)])}`).join(""); }).join(""), 4);
  const regen = g => form(`M${-22 * g},${4 * g}C${-34 * g},${4 * g} ${-32 * g},${-14 * g} ${-20 * g},${-13 * g}C${-16 * g},${-28 * g} ${8 * g},${-28 * g} ${11 * g},${-15 * g}C${28 * g},${-18 * g} ${30 * g},${4 * g} ${18 * g},${4 * g}Z`, WEISS, 4) + strich([-14, 0, 14].map(x => `M${x * g + 2},${11 * g}l${-5 * g},${13 * g}`).join(""), 4);
  const mond = g => form(`M${6 * g},${-23 * g}A${24 * g},${24 * g} 0 1 0 ${22 * g},${12 * g}A${20 * g},${20 * g} 0 0 1 ${6 * g},${-23 * g}Z`, INK, 0) + strich(`M${19 * g},${-19 * g}v${10 * g}M${14 * g},${-14 * g}h${10 * g}`, 3.5);
  const Z = [regen, flocke, mond];
  const anhaenger = (x, y, qx, qy, i, w) => strich(`M${x},${y}Q${(x + qx) / 2},${(y + qy) / 2 + 16} ${qx},${qy}`, 3.5) + gedreht(qx, qy, w, form("M-34,14L0,-12L34,14V92H-34Z", WEISS, 4.5) + ring(0, 6, 4.5, INK, 0) + bei(0, 54, Z[i](0.92)));
  /* Mantel am Haken: (0, 0) Kragen */
  const mantel = (R, st = 0) => form(`M-58,4C-112,18 -138,60 -146,150L${-168 - st},352L${-112 - st},362L-92,190L-116,430H116L92,190L${112 + st},362L${168 + st},352L146,150C138,60 112,18 58,4L0,44Z`, INK, 5) + strichW("M0,50V424M-92,190L-84,110M92,190L84,110M-78,300h48M30,300h48") + form("M-58,4L-20,96L0,44L20,96L58,4Q0,-22 -58,4Z", R, 4.5);
  const strichW = (d, w = 4) => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${r1(w * Q)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const denkt = (x, y, i, auf, seite) => auf <= 0 ? "" : `<g transform="translate(${x} ${y + 130}) scale(${r1(auf * 100) / 100})">` + ring(-seite * 34, -8, 9, WEISS, 4.5) + ring(-seite * 22, -36, 15, WEISS, 4.5) + bei(0, -130, NATUR.wolke(0, 62, 210, { form: 0, strich: 5 * Q }) + bei(0, -4, Z[i](1.35))) + "</g>";
  return film("p112m", 236, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [960, 560, 1]], [LOS + 6, [960, 560, 1]], [DA + 12, [960, 570, 1.16]], [ZUG, [960, 570, 1.18]], [DREI + 8, [960, 610, 1.16]], [226, [960, 610, 1.18]]]); sicht(k);
    const v = f >= ZUG && f < DREI, drin = f >= DREI - 8;
    let s = steg(240, 1680, 880, 1022, 60, 22);
    /* Garderobenständer */
    const kipp = feder(f - ZUG - 4, 7, 0.7, 8);
    s += gedreht(X, 930, kipp, bei(-X, -930, kiste(X - 9, 210, 18, 700, WEISS, 5) + form(`M${X - 100},930L${X - 8},872H${X + 8}L${X + 100},930Z`, WEISS, 5) + ring(X, 200, 18, INK, 0) + strich(`M${X - 8},262C${X - 70},276 ${X - 104},246 ${X - 104},214M${X + 8},262C${X + 70},276 ${X + 104},246 ${X + 104},214`, 12) + strich(`M${X + 104},236L${X + 96},420`, 9) + form(`M${X + 62},300Q${X + 98},262 ${X + 134},300L${X + 112},452H${X + 84}Z`, WEISS, 5) + strich(`M${X + 98},284V450M${X + 98},452v44q0,16 16,14`, 4)));
    /* drei suchen: Figuren stehen hinten zwischen Ständer und Rand */
    const P = [{ wer: "locken-kurz", x: 330, y: Y }, { wer: "bommelmuetze", x: 1590, y: Y }, { wer: "pferdeschwanz", x: 690, y: Y + 46 }], ZX = [676, 1244, 978], T = [[-96, 260], [96, 262], [4, 300]];
    const ort = i => [X + T[i][0], 300 + T[i][1]], griff = i => [ort(i)[0] + [-30, 30, 4][i], ort(i)[1] + [82, 82, 92][i]];
    const F = P.map((p, i) => { const r = i === 1 ? 270 : 90, los = LOS + [0, 5, 10][i];
      let a = spiel(f, { ...p, g: i === 2 ? 3 : G, blick: [40, 320, 40][i], saat: i + 2, arme: HAENGT }, [[8 + i * 3, 9, { blick: [320, 30, 330][i] }], [los - 4, 8, { blick: r }], [los, "geh", ZX[i], { dauer: DA - los }], ...(i === 2 ? [[DA - 2, 9, { blick: 165 }], [DREI, 1, {}]] : [])]);
      Object.assign(a, miene(f, [[0, "ratlos"], [los - 4, "froh"], [DA + 14 + i * 3, "staunt"], [ZUG - 6, "muehe"]]));
      if (f > DA + 12 && f < ZUG - 4) a.seh = [[0.8, f < DA + 26 ? 0 : 0.8], [0.8, f < DA + 26 ? 0 : 0.8], [0, 0]][i];
      const u = sanft(lin(f, DA - 6 + i * 4, 10)); if (u > 0) { const q = griff(i), z = [q[0] + (i === 1 ? 1 : -1) * 22 * lin(f, ZUG - 8, 12), q[1]]; a.arme = i === 1 ? [greif(z, u, { hand: "greif", haelt: true }), {}] : [{}, greif(z, u, { hand: "greif", haelt: true })]; }
      return a; });
    if (!drin) {
      const zieh = lin(f, ZUG - 8, 12), pend = 2.4 * Math.sin(f * 0.09) * (1 - lin(f, DA, 10)) + feder(f - DA, 4, 0.8, 7);
      s += gedreht(X, 262, pend, strich("M0,0V34", 6) + bei(0, 38, mantel(R, 60 * zieh) + (f < DREI ? ring(0, 160, 13, GRUEN, 4) : "")));
      s += T.map((t, i) => anhaenger(X + [-60, 60, 0][i], 300 + [130, 130, 180][i], ort(i)[0] + (f >= DA ? (i === 1 ? 1 : -1) * 22 * zieh : 0), ort(i)[1], i, (f < DA ? pend * 3 : 0) + [10, -10, 0][i])).join("");
      s += stelle(F[0]).svg + stelle(F[1]).svg + stelle(F[2]).svg;
      s += F.map((a, i) => denkt(a.x + [-20, 20, 0][i], 270 + [60, 60, 262][i], i, sanft(lin(f, 4 + i * 4, 9)) * (1 - sanft(lin(f, i === 2 ? LOS + 4 : DA + 4, 7))), i === 1 ? -1 : 1)).join("");
    } else {
      /* ein Mantel, drei Köpfe, sechs Füße */
      const n = f - DREI, st = feder(n, 0.05, 0.8, 6), wo = [-94, 94], YY = Y + 6, S = YY - 60 * G, hx = 296, hy = 78 + 5 * Math.sin(f * 0.1), quetsch = `translate(${X} ${r1(YY)}) scale(${r1(1000 * (1 + st)) / 1000} ${r1(1000 * (1 - st)) / 1000}) translate(${-X} ${r1(-YY)})`;
      const M3 = [0, 1].map(i => { const w = i ? 1 : -1, a = { wer: P[i].wer, x: X + wo[i], y: YY, g: G, blick: [14, 346][i], beine: fussstand(X + wo[i], YY, G, 0), saat: i + 2, lid: MENSCH.lid(f, i + 2), kopf: { neig: [-5, 5][i] }, ...miene(f, [[0, "staunt"], [DREI + 28, "ruhig"], [DREI + 70, "froh"]]), arme: [0, 1].map(q => q === i ? { zu: [X + w * hx, S + hy], hand: "offen" } : {}) }; if (n > 14 && n < 62) a.seh = n < 34 ? [-0.9 * w, 0] : [-0.5 * w, 0.95]; return a; });
      const kleid = form(`M-160,-26C-206,-16 -236,6 -262,${r1(hy - 42)}L-286,${r1(hy - 14)}L-252,${r1(hy + 38)}L-190,92L-204,232Q0,252 204,232L190,92L252,${r1(hy + 38)}L286,${r1(hy - 14)}L262,${r1(hy - 42)}C236,6 206,-16 160,-26Q140,8 94,10Q46,8 24,-18Q0,6 -24,-18Q-46,8 -94,10Q-140,8 -160,-26Z`, INK, 5) + strichW("M0,8V40M0,186V240M-190,92L-184,40M190,92L184,40M-160,140h56M104,140h56") + ring(0, 26, 13, GRUEN, 4);
      /* das Kind schaut zwischen den Knöpfen heraus */
      const kg = 3, ky = S + 112 + 84 * kg, kind = { wer: "pferdeschwanz", x: X, y: ky, g: kg, blick: 0, saat: 4, lid: MENSCH.lid(f, 9), ...miene(f, [[0, "schwindel"], [DREI + 24, "ruhig"], [DREI + 76, "froh"]]), arme: HAENGT }; if (n > 34 && n < 70) kind.seh = [n < 52 ? -0.7 : 0.7, -0.9];
      const luke = form(`M${X},${S + 42}C${X + 88},${S + 70} ${X + 88},${S + 160} ${X},${S + 190}C${X - 88},${S + 160} ${X - 88},${S + 70} ${X},${S + 42}Z`, R, 4) + `<clipPath id="p112mk"><path d="M${X - 200},${S - 60}H${X + 200}V${S + 120}C${X + 92},${S + 160} ${X + 40},${S + 172} ${X},${S + 186}C${X - 40},${S + 172} ${X - 92},${S + 160} ${X - 200},${S + 120}Z"/></clipPath><g clip-path="url(#p112mk)">${stelle(kind).svg}</g>`;
      const an = [[-130, 142, -136, 166], [130, 142, 136, 166], [0, 180, 0, 200]];
      s += `<g transform="${quetsch}">${M3.map(a => stelle(a).svg).join("")}${bei(X, S, kleid)}${luke}${bei(X, S, an.map(([x, y, qx, qy], i) => anhaenger(x, y, qx, qy, i, [6, -6, 0][i] + feder(n - 3, 14, 0.6, 9))).join(""))}</g>`;
    }
    /* Gerangel: Wolke, aus der Arme und Anhänger schauen */
    if (f >= ZUG && f < DREI + 8) { const u = Math.min(sanft((f - ZUG) / 7), 1 - sanft((f - DREI) / 8)), j = Math.floor(f / 3); let w = ""; const N = 15; for (let i = 0; i < N; i++) { const a = i / N * PI2 + j * 0.23, r = u * (270 + 50 * zufall(i + j * 7)); w += ring(X + 0.98 * r * Math.cos(a), 690 + 0.72 * r * Math.sin(a), u * (86 + 34 * zufall(i * 3 + j)), WEISS, 5); } w += u > 0.1 ? `<ellipse cx="${X}" cy="690" rx="${r1(300 * u)}" ry="${r1(220 * u)}" fill="${WEISS}"/>` : "";
      if (u > 0.8) w += [0, 1, 2].map(i => { const a = i * 2.1 + j * 0.9; return gedreht(X + 170 * Math.cos(a), 690 + 110 * Math.sin(a), 40 * Math.sin(j + i), form("M-34,14L0,-12L34,14V92H-34Z", WEISS, 4.5) + bei(0, 54, Z[i](0.92))); }).join("") + strich(`M${X - 40},${660 + 10 * (j % 2)}q30,-50 60,0t60,0`, 5);
      s += w; }
    if (f >= DREI) s += staub(f - DREI, X, Y + 6, 1.5, 9, 18);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1124 Banane im Setzkasten -------------------------------------------- */
const p112banane = (() => {
  const KX = 610, KY = 196, Z = 150, SP = 5, REI = 4, FY = 966, G = 4.6, V = [[26, 1], [48, 2], [70, 3]], SAEGE = 104, HEB = 146;
  /* Formen um (0, 0), höchstens 104 breit und hoch; jede einmal schwarz als Fach, einmal weiß als Ding */
  const F = {
    apfel: "M0,-26C-14,-40 -48,-34 -48,2C-48,34 -20,50 0,42C20,50 48,34 48,2C48,-34 14,-40 0,-26Z", tasse: "M-42,-34H26V-18C52,-22 52,24 24,20C20,36 8,42 -8,42C-34,42 -42,20 -42,-34Z",
    stern: Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 23 : 51, a = -Math.PI / 2 + i * Math.PI / 5; return `${i ? "L" : "M"}${r1(r * Math.cos(a))},${r1(r * Math.sin(a) + 4)}`; }).join("") + "Z",
    wuerfel: "M-38,-38H38V38H-38Z", flasche: "M-11,-52H11V-24C28,-14 28,0 28,10V52H-28V10C-28,0 -28,-14 -11,-24Z", pilz: "M-50,0C-50,-60 50,-60 50,0H18L24,46H-24L-18,0Z",
    herz: "M0,46C-74,-4 -46,-54 -12,-40Q-4,-36 0,-24Q4,-36 12,-40C46,-54 74,-4 0,46Z", haus: "M-42,-4L0,-46L42,-4V44H-42Z", birne: "M-10,-46H10C16,-14 44,-6 42,20C40,54 -40,54 -42,20C-44,-6 -16,-14 -10,-46Z",
    knopf: "M-44,0a44,44 0 1 0 88,0a44,44 0 1 0 -88,0Z", kegel: "M0,-52L38,40H-38Z", glocke: "M-10,-46H10C36,-34 24,8 46,30H12Q0,54 -12,30H-46C-24,8 -36,-34 -10,-46Z", ei: "M0,-50C28,-50 42,-8 40,12C38,54 -38,54 -40,12C-42,-8 -28,-50 0,-50Z", tropfen: "M0,-52C10,-24 40,-6 38,18C36,54 -36,54 -38,18C-40,-6 -10,-24 0,-52Z", mond: "M18,-50C-60,-44 -60,50 18,48C-14,28 -14,-28 18,-50Z" };
  /* Raster: erste Spalte, Reihen 1 bis 3 bleibt das lange gerade Fach */
  const PLATZ = [["knopf", 0, 0], ["apfel", 1, 0], ["stern", 2, 0], ["tasse", 3, 0], ["glocke", 4, 0], ["haus", 1, 1], ["herz", 2, 1], ["flasche", 3, 1], ["ei", 4, 1], ["pilz", 1, 2], ["birne", 2, 2], ["kegel", 3, 2], ["wuerfel", 4, 2], ["tropfen", 1, 3], ["wuerfel", 2, 3], ["knopf", 3, 3], ["apfel", 4, 3]];
  const ort = (a, b) => [KX + (a + 0.5) * Z, KY + (b + 0.5) * Z], LOCH = [KX + 0.5 * Z, KY + 2.5 * Z], AUGY = { stern: 4, flasche: 16, pilz: -18, haus: 10, birne: 14, kegel: 14, glocke: 0, tropfen: 14, herz: -8 };
  /* Banane: gebogenes Band um (0, 0), krumm 1 gebogen, 0 gerade; Länge 330 */
  const banane = (krumm, p, R, grob = "") => { const n = 12, L = 330, a = 2.05 * krumm, pt = [], q = u => { if (Math.abs(a) < 0.02) return [0, (u - 0.5) * L, 0]; const r = L / a, w = (u - 0.5) * a; return [r * (Math.cos(w) - Math.cos(a / 4)), r * Math.sin(w), w]; }, br = u => 13 + 35 * Math.pow(Math.sin(Math.PI * klemme(0.06 + u * 0.9)), 0.62);
    const li = [], re = []; for (let i = 0; i <= n; i++) { const [x, y, w] = q(i / n), b = br(i / n), c = Math.cos(w), s = Math.sin(w); re.push([x + b * c, y + b * s]); li.push([x - b * c, y - b * s]); }
    const u0 = q(0), end = q(1), m = q(0.36), g = q(0.62); let s = gedreht(u0[0], u0[1], u0[2] * 180 / Math.PI, form("M-13,6L-10,-34H12L13,6Z", INK, 4)) + gedreht(end[0], end[1], end[2] * 180 / Math.PI, form("M-13,-6H13L8,12H-8Z", INK, 4));
    s += `<path d="${kurve(re)}L${kurve(li.slice().reverse()).slice(1)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5.5 * Q)}" stroke-linejoin="round"/>` + strich(kurve([0.1, 0.3, 0.5, 0.7, 0.88].map(u => { const [x, y, w] = q(u), b = br(u) * 0.62; return [x + b * Math.cos(w), y + b * Math.sin(w)]; })), 3.4);
    s += `<ellipse cx="${r1(g[0] - 6)}" cy="${r1(g[1])}" rx="16" ry="20" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(4 * Q)}" transform="rotate(${r1(g[2] * 180 / Math.PI)} ${r1(g[0] - 6)} ${r1(g[1])})"/>`;
    return { svg: s + grob, mitte: Array.from({ length: 25 }, (_, i) => q(0.12 + 0.76 * i / 24)), kopf: [m[0] - 4, m[1], m[2] * 180 / Math.PI] }; };
  const saege = n => form("M-20,-14C-58,-30 -92,-22 -96,10C-98,40 -60,48 -18,34Z", INK, 5) + `<ellipse cx="-62" cy="10" rx="20" ry="13" fill="${WEISS}"/>` + form("M-20,-16L300,-26V6" + Array.from({ length: 16 }, () => "l-10,15l-10,-11").join("") + "Z", WEISS, 5) + (n > 0 && n < 1 ? strahlen(60 + 220 * n, -14, 10, 30 * Math.sin(Math.PI * n) + 8, 4, 4, 0.4) : "");
  const mimeB = GESICHT.mime(["froh", { bx: 0.6 }], [[V[0][0] + 4, 4, ["staunt", { bx: 0 }]], [V[0][0] + 14, 6, ["ruhig"]], [V[1][0] + 4, 4, ["kneift"]], [V[1][0] + 14, 6, ["skeptisch"]], [V[2][0] + 4, 5, ["kneift"]], [V[2][0] + 22, 8, ["verlegen", { bx: 0.6, by: 0.2 }]], [SAEGE + 12, 6, ["angst", { bx: 1, by: -0.2 }]]], 5);
  const mimeD = PLATZ.map((_, i) => GESICHT.mime(["ruhig", { bl: 0 }], [[V[0][0] - 8 + i % 5, 5, { bx: -0.9, by: 0 }], [V[2][0] + 20 + i % 4, 6, { auf: 0.6 }], [SAEGE - 6 + (i * 5) % 11, 5, { bx: 1, by: -0.1, auf: 1 }], [HEB + 52 + (i * 7) % 9, 5, { bx: -1 }], [HEB + 70 + (i * 7) % 9, 5, { bx: 1 }]], i + 1));
  return film("p112b", 246, function (f, R) {
    const [cx, cy, k] = zoomt(fahrt(f, SAEGE - 4, 30, 0.45), [850, 540, 1.46], [985, 545, 1]); sicht(k);
    let s = steg(140, 1800, 912, 1010, 60, 24);
    /* Setzkasten an der Wand */
    const st = V.map(v => feder(f - v[0] - 8, 5, 1, 4)).reduce((a, b) => a + b, 0); let q = kiste(KX - 28, KY - 28, SP * Z + 56, REI * Z + 56, INK, 5) + ohne(KX - 6, KY - 6, SP * Z + 12, REI * Z + 12, WEISS);
    q += strich([1, 2, 3, 4].map(i => `M${KX + i * Z},${KY}v${REI * Z}`).join("") + [1, 2, 3].map(i => `M${KX + (i ? Z : 0)},${KY + i * Z}h${(SP - 1) * Z}`).join("") + `M${KX},${KY + Z}h${Z}`, 4);
    q += `<rect x="${LOCH[0] - 44}" y="${LOCH[1] - 196}" width="88" height="392" rx="0" fill="${INK}"/>`;
    PLATZ.forEach(([n, a, b], i) => { const [x, y] = ort(a, b), p = mimeD[i](f), hop = p.auf > 0.95 && f > SAEGE ? 0 : 0; q += bei(x, y + 4, `<path d="${F[n]}" fill="${INK}" stroke="${INK}" stroke-width="16" stroke-linejoin="round"/>` + form(F[n], WEISS, 3.5) + GESICHT.miene(0, (AUGY[n] || 0) - 4 + hop, 0.5, { ...p, mb: 0 }, { ab: 26, w: 3 * Q, r: 24 })); });
    s += bei(st, 0, q);
    /* Banane: drei Versuche, dann der Versuch, gerade zu werden */
    const stoss = V.reduce((a, [t], i) => { const u = f < t ? 0 : f < t + 8 ? Math.pow((f - t) / 8, 2) : 1 - sanft((f - t - 8) / 9); return a + u; }, 0), dw = bahn(f, 8, [40, 10, -34], [62, 10, 172], [92, 12, 8]), gerade = sanft(lin(f, HEB + 4, 16)) * (1 - 0) - (f > HEB + 44 ? sanft(lin(f, HEB + 44, 5)) : 0), zitt = gerade > 0.5 ? 2.4 * Math.sin(f * 2.4) : 0, krumm = 1 - 0.93 * gerade + (f > HEB + 48 ? feder(f - HEB - 48, 0.35, 0.8, 7) : 0);
    const p = mimeB(f); if (gerade > 0.3) Object.assign(p, { auf: 0, wange: 0.35, bl: 1, braue: 12, bh: -0.5, mb: 16, mk: -0.4 * gerade, rot: gerade });
    const bx = mische(560, LOCH[0] - 26, klemme(sanft(lin(f, 0, 18)) * 0.62 + 0.38 * stoss)) + zitt, by = 545 + 0 * stoss, ba = banane(krumm, p, R), rad = dw * Math.PI / 180;
    const ksp = [bx + ba.kopf[0] * Math.cos(rad) - ba.kopf[1] * Math.sin(rad), by + ba.kopf[0] * Math.sin(rad) + ba.kopf[1] * Math.cos(rad)];
    /* die Person links hält sie */
    const A = { wer: "seitenscheitel", x: 442, y: FY, g: 5.1, blick: 90, saat: 3, ...miene(f, [[0, "froh"], [V[0][0] + 10, "ruhig"], [V[1][0], "muehe"], [V[2][0] + 14, "ratlos"], [SAEGE + 14, "staunt"], [HEB + 50, "sorge"]]), lehne: 2 + 6 * stoss, lid: MENSCH.lid(f, 3) };
    const T0 = [bx - 40, by + 122], griffL = ba.mitte.map(([x, y]) => [bx + x * Math.cos(rad) - y * Math.sin(rad), by + x * Math.sin(rad) + y * Math.cos(rad)]).reduce((a, b) => Math.hypot(a[0] - T0[0], a[1] - T0[1]) < Math.hypot(b[0] - T0[0], b[1] - T0[1]) ? a : b); A.arme = [{ zu: griffL, hand: "greif", haelt: true, lage: "vorn" }, {}];
    s += stelle({ ...A, vorn: undefined, ding: gedreht(bx, by, dw, ba.svg) + bei(ksp[0], ksp[1], GESICHT.miene(0, 0, 0.72, p, { ab: 27, mund: 42, w: 3.6 * Q, raster: "p112b" })) }).svg;
    s += V.map(([t]) => schlag(f - t - 8, LOCH[0] - 6, LOCH[1] - 20, 86, 6, 2.2, 4.1, 30, 5)).join("");
    /* die Person mit der Säge */
    if (f > SAEGE - 12) { const hoch = sanft(lin(f, HEB, 12)), B = spiel(f, { wer: "schnauzer", x: 1640, y: FY, g: G, blick: 270, saat: 6, arme: [{}, {}] }, [[HEB + 6, 8, { blick: 296 }]]);
      Object.assign(B, miene(f, [[0, "ruhig"], [HEB + 2, "froh"], [HEB + 56, "ruhig"]]));
      const h = punkt([1640 - 22 * G, FY - 34 * G], [1640 - 27 * G, FY - 60 * G], hoch), w = mische(196, 262, hoch) + feder(f - HEB - 12, 7, 0.8, 7);
      B.arme = [{}, { zu: h, hand: "greif", haelt: true, lage: "vorn" }]; s += stelle({ ...B, ding: "" , vorn: gedreht(h[0], h[1], w, `<g transform="translate(62 -8) scale(1 ${Math.cos(w * Math.PI / 180) < 0 ? -1 : 1}) translate(0 0)">${saege(lin(f, HEB + 16, 16))}</g>`) }).svg; }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1125 Drei Gesten, ein Stempel ---------------------------------------- */
const p112gesten = (() => {
  const G = 4.5, Y = 950, KX = 1010, WX = 1010, WY = 372, LAUT = 66, HIT = 116, AUF = 132, POSE = 166;
  const BAUCH = "M-8,-92C-74,-92 -108,-44 -104,8C-100,60 -62,92 0,92C62,92 100,60 104,8C108,-44 74,-92 8,-92Z", TUELLE = "M58,-22C116,-14 126,-52 146,-88L190,-96C182,-30 150,66 46,60Z", HENKEL = "M-74,-54C-186,-92 -196,74 -74,46", DECKEL = "M-56,-86C-44,-122 44,-122 56,-86Z";
  /* Tülle und Henkel stecken im Bauch: erst sie, dann der Bauch darüber, zuletzt Deckel und Knopf */
  const kanne = (w, fuell, knopf) => { const hell = fuell === WEISS; return strich(HENKEL, hell ? 30 : 22) + (hell ? strich(HENKEL, 30 - 2 * w, WEISS) : "") + form(TUELLE, fuell, w) + form(BAUCH, fuell, w) + ring(0, -126, 14, knopf, w) + form(DECKEL, fuell, w) + (hell ? "" : strich("M-54,-82H54", 5, WEISS)); };
  /* Bahn einer Kurve, die beim Zeigen wächst */
  const zug = (p, u, w) => u <= 0 ? "" : strich(kurve(p.slice(0, Math.max(2, Math.ceil(p.length * u)))), w);
  const kreis = (x, y, r, a = 0, n = 28, e = 1.02) => Array.from({ length: n + 1 }, (_, i) => { const w = a + i / n * PI2 * e; return [x + r * Math.cos(w), y + r * Math.sin(w)]; });
  return film("p112g", 236, function (f, R, S) {
    const [cx, cy, k] = lauf(f, [[0, [960, 560, 1.04]], [LAUT, [960, 560, 1.04]], [HIT - 6, [960, 552, 1]], [AUF + 24, [960, 552, 1]], [226, [960, 570, 1.06]]]); sicht(k);
    const bebt = f >= HIT ? feder(f - HIT, 16, 1.5, 4) : 0, hops = j => { const n = f - HIT - j; return n > 0 && n < 12 ? 62 * Math.sin(Math.PI * n / 12) : 0; };
    let s = steg(120, 1800, 872, 1012, 60, 24);
    /* Papierbahn an der Wand */
    s += kiste(WX - 330, 66, 660, 26, INK, 5) + form(`M${WX - 300},92H${WX + 300}V640Q${WX + 150},${656 + 6 * Math.sin(f * 0.05)} ${WX},640T${WX - 300},640Z`, WEISS, 5);
    if (f >= HIT + 4) s += bei(WX, WY + 22, `<g transform="scale(1.5)">${kanne(9, WEISS, GRUEN)}</g>`);
    /* die Kanne auf dem Hocker */
    const kh = hops(2) * 0.6;
    s += strich(`M${KX - 62},800L${KX - 78},930M${KX + 62},800L${KX + 78},930M${KX - 70},872H${KX + 70}`, 9) + kiste(KX - 88, 780, 176, 22, WEISS, 5) + bei(KX, 780 - 57 - kh, `<g transform="scale(0.62)">${kanne(6.5, INK, INK)}</g>` + strich("M-42,-14Q-40,-34 -24,-44", 4, WEISS), dreh(feder(f - HIT - 14, 7, 0.9, 7)));
    /* drei Figuren, drei Gesten */
    const P = [{ wer: "afro", x: 268, y: Y, b: 28 }, { wer: "runde-brille", x: 596, y: Y - 40, b: 14 }, { wer: "walrossbart", x: 1560, y: Y, b: 332 }], AB = [10, 24, 38], E = P.map((q, i) => {
      const ab = AB[i], u1 = fahrt(f, ab, 22, 0.25), z = lin(f, LAUT + i * 5, 12), laut = sanft(z) * (1 - sanft(lin(f, HIT - 8, 6))), x = q.x, y = q.y;
      const hp = hops(i), m = 1 + 0.22 * laut;
      let a = { wer: q.wer, x, y: y - hp, g: G, blick: q.b, saat: i + 2, lid: MENSCH.lid(f, i + 2), arme: HAENGT, ...miene(f, [[0, "ruhig"], [ab, "froh"], [LAUT - 6 + i * 3, "ernst"], [LAUT + 14, "ruft"], [HIT - 10, "ernst"], [HIT, "staunt"], [AUF + 12, "ruhig"], [POSE + 2 + i * 4, "froh"]]) };
      if (f > LAUT - 12 && f < LAUT + 6) a.seh = [i < 2 ? 0.9 : -0.9, 0]; if (f > AUF && f < POSE) a.seh = [[0.9, -0.8], [0.8, -0.8], [-0.9, -0.8]][i]; a.beine = undefined;
      const b = 6 * Math.sin(f * 0.9 + i) * laut; let spur = "", hand = null;
      if (i === 0) { const w = -Math.PI / 2 + PI2 * 0.5 * u1, r = 128, my = y - 78 * G + 60, o = [[x + 24 * G * 1.55, 0], [0, 0]], c = [x + 8, y - 44 * G]; hand = [-1, 1].map(v => ({ zu: [c[0] + v * (r * m * Math.sin(Math.PI * (0.06 + 0.5 * u1))), c[1] - r * m * Math.cos(Math.PI * (0.06 + 0.5 * u1)) + b], hand: "offen" })); spur = zug(kreis(c[0], c[1], r * m, -Math.PI / 2 + 0.2, 14, 0.44), u1 * 1, 8) + zug(kreis(c[0], c[1], r * m, -Math.PI / 2 - 0.2, 14, -0.44), u1, 8); }
      if (i === 1) { const p = [[0, 10], [58, 8], [92, -26], [98, -78], [116, -128], [158, -140]].map(([dx, dy]) => [x + 52 + dx * m, y - 52 * G + 24 + dy * m + b]); const n = Math.max(0, u1) * (p.length - 1), j = Math.min(p.length - 2, Math.floor(n)); hand = [{}, { zu: punkt(p[j], p[j + 1], n - j), hand: "zeigen" }]; const fein = []; for (let t = 0; t < p.length - 1; t++) for (let l = 0; l < 5; l++) { const at = q => p[klemme(q, 0, p.length - 1)], w = l / 5, [A, B, C, D] = [at(t - 1), at(t), at(t + 1), at(t + 2)]; fein.push([0, 1].map(h => 0.5 * (2 * B[h] + (C[h] - A[h]) * w + (2 * A[h] - 5 * B[h] + 4 * C[h] - D[h]) * w * w + (3 * B[h] - A[h] - 3 * C[h] + D[h]) * w ** 3))); } fein.push(p[p.length - 1]); spur = u1 > 0 ? strich(kurve(fein.slice(0, Math.max(2, Math.round(fein.length * u1)))), 9) : ""; }
      if (i === 2) { const c = [x - 112, y - 56 * G], p = kreis(c[0], c[1] + b, 88 * m, -0.9, 24, -0.74), n = Math.max(1, Math.round(p.length * u1)) - 1; hand = [{ zu: p[n], hand: "zeigen" }, {}]; spur = zug(p, u1, 8); }
      const an = sanft(lin(f, ab - 9, 9)) * (1 - sanft(lin(f, AUF - 4, 10)));
      if (an > 0) a.arme = hand.map(h => h.zu ? greif(h.zu, an, { hand: h.hand }) : {});
      const pose = sanft(lin(f, POSE + i * 4, 11)); if (pose > 0) { const wipp = 7 * Math.sin((f - POSE) * 0.24) * lin(f, POSE + 14, 10) * (1 - 0.6 * lin(f, 212, 14)); a.arme = [{ von: {}, nach: { winkel: [54, -104], hand: "faust" }, t: pose, hand: "faust" }, greif([x + 33 * G, y - 74 * G], pose, { hand: "flach" })]; a.blick = mische(q.b > 180 ? q.b - 360 : q.b, 0, pose); a.kopf = { neig: wipp }; a.lehne = 0; a.wipp = wipp; }
      /* die Spuren fallen nach dem Stempel herunter */
      const fa = f - HIT - i * 2; if (fa > 0) spur = fa < 20 ? `<g transform="translate(0 ${r1(1.7 * fa * fa)}) rotate(${r1((i - 1) * fa)} ${x} ${y - 200})">${spur}</g>` : ""; 
      return { a, spur }; });
    const mann = i => { const a = E[i].a, w = a.wipp || 0, svg = stelle({ ...a, beine: fussstand(a.x, a.y, G, a.blick) }).svg; return svg; };
    s += mann(1) + mann(0) + mann(2) + E.map((e, i) => f < HIT + 20 + i * 2 ? e.spur : "").join("");
    /* der Stempel: riesige Hand, von hinten gesehen */
    if (f > HIT - 20 && f < AUF + 22) {
      S.hand ||= handZeichnen({ x: 0, y: 0, g: 0.74, haltung: "greift", ansicht: "ruecken", dreh: 180, links: true, arm: 1500, an: "mitte", strich: 7 }).ganz;
      const u = lin(f, HIT - 18, 18), auf = sanft(lin(f, AUF, 18)), z = f < HIT ? mische(1.75, 1, u * u) : 1 + 0.55 * auf, y = f < HIT ? mische(-820, WY, Math.pow(sanft(u * 1.15), 0.8)) : WY - 1250 * auf;
      s += `<g transform="translate(${r1(WX + bebt * 0.6)} ${r1(y + bebt * 0.4)}) scale(${r1(1000 * z) / 1000})">` + kiste(-318, -224, 636, 448, INK, 6) + strich("M-318,-224", 1) + kiste(-292, -198, 584, 396, R, 4) + `<rect x="-300" y="-206" width="600" height="412" fill="none" stroke="${WEISS}" stroke-width="4"/>` + ring(0, 0, 118, WEISS, 7) + ring(0, 0, 78, WEISS, 5) + bei(0, -40, S.hand) + "</g>";
    }
    s += f >= HIT ? schlag(f - HIT, WX, WY, 400, 14, 0.1, PI2 + 0.1, 70, 8) : "";
    return `<g transform="translate(0 ${r1(bebt)})">${kamera(cx, cy, k, s)}</g>`;
  });
})();
/* ---- 1126 Mobile aus Häusern ---------------------------------------------- */
const p112mobile = (() => {
  const G = 2.7, TIPP = 62, HX = 960, RAD = Math.PI / 180;
  const haus = (b, h, R, tuer, art) => form(`M${-b / 2},${h * 0.42}V${h}H${b / 2}V${h * 0.42}`, WEISS, 5) + (art ? ohne(b / 2 - b * 0.16, h * 0.42, b * 0.16 - 2.5, h * 0.58 - 2.5, R) : "") + eck([[-b * 0.62, h * 0.45], [0, 0], [b * 0.62, h * 0.45]], art === 2 ? INK : WEISS, 5) + tuer;
  const fenster = (x, y, b, h, fuell = WEISS) => kiste(x - b / 2, y - h / 2, b, h, fuell, 4) + strich(`M${x},${y - h / 2}v${h}M${x - b / 2},${y}h${b}`, 3);
  /* Pendel: b der Balken neigt sich, die Fäden hängen nach */
  const schwing = (f, ab, a, w, d) => f < ab ? 0 : a * Math.exp(-(f - ab) / d) * Math.sin((f - ab) * w);
  return film("p112h", 246, function (f, R, S) {
    const [cx, cy, k] = lauf(f, [[0, [470, 760, 1.95]], [34, [474, 758, 1.9]], [TIPP + 6, [500, 740, 1.8]], [112, [930, 560, 1.02]], [234, [960, 540, 1]]]); sicht(k);
    const n = f - TIPP, an = Math.min(1, Math.max(0, n / 5));
    /* erst das untere Teil, dann wandert die Bewegung nach oben und auf die andere Seite */
    const t0 = 1.1 * Math.sin(f * 0.05), t1 = 2.2 * Math.sin(f * 0.045 + 1);
    const p1 = schwing(f, TIPP, 30, 0.2, 42), b1 = t0 + schwing(f, TIPP + 4, 13, 0.105, 58), hausA = schwing(f, TIPP + 9, 9, 0.12, 52), hB = schwing(f, TIPP + 2, 15, 0.17, 44), hC = schwing(f, TIPP + 14, -17, 0.16, 46), b2 = t1 + schwing(f, TIPP + 18, -17, 0.13, 50), p2 = schwing(f, TIPP + 22, 24, 0.21, 42), p3 = schwing(f, TIPP + 24, -26, 0.19, 42);
    const hub = 0;
    let s = kiste(-400, -60, 2720, 96, WEISS, 6) + form(`M${HX - 46},36H${HX + 46}L${HX + 26},62H${HX - 26}Z`, INK, 5);
    const faden = l => strich(`M0,0V${l}`, 4);
    /* Figur auf der Schaukel: (0, 0) oben am Faden, l Länge bis zum Dreieck */
    const schaukel = (wer, l, saat, m, w, tritt_ = 0) => { const sy = l + 214, g = G; const a = { wer, x: 0, y: sy + 33 * g, g, blick: 0, saat, ...m, lid: MENSCH.lid(f, saat), sitz: undefined, huefte: [0, 7], arme: [-1, 1].map(q => ({ zu: [q * 30 * g * 0.9, sy - 40 * g], hand: "greif", haelt: true })), beine: [-1, 1].map(q => ({ fuss: [q * 8.5 * g + 5 * w * 0.16, sy + (27 + q * 2 * Math.sin(f * 0.12 + saat)) * g], winkel: 0 })) };
      return faden(l) + strich(`M0,${l}L-74,${sy}M0,${l}L74,${sy}`, 4) + stelle({ ...a, hinten: "" }).svg + kiste(-88, sy + 2, 176, 16, WEISS, 5).replace(/^/, "") + strich("", 1); };
    const M = (i, seit) => miene(f, [[0, ["ruhig", "ruhig", "ruhig"][i]], [seit, "staunt"], [seit + 26, i === 1 ? "schwindel" : i === 2 ? "sorge" : "froh"], [186 + i * 6, "froh"]]);
    const A = [HX, 62], hAy = 74;
    /* oben ein Haus */
    let t = faden(hAy); t += bei(0, hAy, haus(300, 236, R, form("M-26,236V166H26V236Z", INK, 4.5) + fenster(-88, 150, 50, 56) + fenster(88, 150, 50, 56) + kiste(-128, 236, 256, 12, WEISS, 4.5), 1) + form("M62,20V-24H96V44", WEISS, 5));
    /* Balken 1 hängt am Haus */
    const L1 = 500, y1 = hAy + 248 + 44; let u = strich(`M0,${hAy + 248}V${y1}`, 4);
    const arm = (L, d) => strich(`M${-L},0Q0,-26 ${L},0`, 13) + ring(0, -13, 9, INK, 0) + ring(-L, 0, 8, INK, 0) + ring(L, 0, 8, INK, 0);
    const an_ = (L, w) => [L * Math.cos(w * RAD), L * Math.sin(w * RAD)];
    const li = an_(-L1, b1), re = an_(L1, b1);
    const HB = gedreht(0, 0, hB - hausA * 0.4, faden(36) + bei(0, 36, haus(178, 140, R, form("M-16,140V96H16V140Z", INK, 4) + fenster(-54, 100, 28, 34) + fenster(54, 100, 28, 34) + kiste(-80, 140, 160, 9, WEISS, 4), 1)) + gedreht(0, 185, p1 - hB * 0.6, schaukel("locken-kurz", 26, 3, M(0, TIPP), p1)));
    const b2w = b2, L2 = 176, l2 = an_(-L2, b2w), r2 = an_(L2, b2w);
    const HC = gedreht(0, 0, hC - hausA * 0.4, faden(36) + bei(0, 36, haus(178, 140, R, `<circle cx="0" cy="104" r="19" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>` + fenster(-54, 100, 28, 34) + fenster(54, 100, 28, 34) + kiste(-80, 140, 160, 9, WEISS, 4), 2)) + bei(0, 185, strich("M0,0V34", 4)) + gedreht(0, 232, -hC, gedreht(0, 0, b2w, arm(L2)) + bei(l2[0], l2[1], gedreht(0, 0, p2, schaukel("schirmmuetze", 12, 6, M(1, TIPP + 20), p2))) + bei(r2[0], r2[1], gedreht(0, 0, p3, schaukel("zwei-flechtzoepfe", 44, 9, M(2, TIPP + 24), p3)))));
    u += gedreht(0, y1, -hausA, gedreht(0, 0, b1, arm(L1)) + bei(li[0], li[1], HB) + bei(re[0], re[1], HC));
    s += gedreht(A[0], A[1], hausA, t + u);
    /* ein Finger tippt an */
    if (f < TIPP + 44) { S.hand ||= handZeichnen({ x: 0, y: 0, g: 0.36, haltung: "zeigt", ansicht: "seite", dreh: 78, arm: 900, an: "zeigefinger", strich: 5 }).ganz; const z = fahrt(f, 24, 24, 0.4), st = f < TIPP - 7 ? 0 : f < TIPP + 3 ? sanft((f - TIPP + 7) / 9) : 1 - sanft((f - TIPP - 3) / 8), weg_ = sanft(lin(f, TIPP + 12, 26));
      const hx = mische(-240, 318, z) + 44 * st - 700 * weg_, hy = 804; s += bei(hx, hy, S.hand); }
    s += schlag(f - TIPP + 1, 372, 804, 20, 5, 2.2, 4.1, 26, 5);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1127 Schuppen im Schuppen -------------------------------------------- */
const p112schuppen = (() => {
  const K = 5, PX = 1196, PY = 872, NX = 960, NY = 1000, G = 4.4, FY = 966, W1 = 12, W2 = 34, W3 = 56, RAT = 72, WEGG = 92, REIN = 112, STELL = 150, ZUR = 160, ZOOM = 184, UM = 48;
  /* Ding im Regal: (0, 0) Standpunkt */
  const D = {
    ball: () => ring(0, -44, 44, WEISS, 5) + strich("M-42,-54Q0,-30 42,-54M-14,-86Q-30,-44 -14,-2M14,-86Q30,-44 14,-2", 3), melone: R => ring(0, -52, 52, R, 5) + strich("M-20,-100Q-40,-52 -20,-4M20,-100Q40,-52 20,-4", 4) + strich("M0,-104q4,-14 14,-14", 5), kugel: () => ring(0, -34, 34, INK, 0) + strich("M-18,-44Q-12,-56 0,-58", 4, WEISS),
    kanne: () => strich("M40,-66C88,-74 84,-14 38,-20", 9) + form("M-42,-84H42L36,0H-36Z", WEISS, 5) + strich("M-41,-62H41", 3.5), eimer: R => strich("M-44,-78C-40,-128 40,-128 44,-78", 5) + form("M-48,-78H48L36,0H-36Z", R, 5), koffer: () => strich("M-20,-72V-92H20V-72", 8) + kiste(-62, -74, 124, 74, INK, 5) + strich("M-34,-74V0M34,-74V0", 4, WEISS),
    vogel: () => form("M-36,-68V0H36V-68", WEISS, 5) + eck([[-50, -62], [0, -112], [50, -62]], WEISS, 5) + ring(0, -42, 12, INK, 0) + strich("M0,-20v12", 5), huette: R => form("M-54,-60V0H54V-60", R, 5) + eck([[-70, -54], [0, -116], [70, -54]], WEISS, 5) + form("M-22,0V-26Q0,-52 22,-26V0Z", INK, 4) };
  const FACH = [470, 664, 872], WURF = [["ball", 700, 0, W1], ["kanne", 706, 1, W2], ["vogel", 716, 2, W3]];
  const schild = [ring(0, 0, 17, WEISS, 5), strich("M-10,-18H-2C26,-20 26,20 -2,18H-10", 6), strich("M-22,12L0,-14L22,12", 6)];
  function szene(f, R, tiefe, zoom) {
    const alt = Q; Q = Math.pow(Math.max(Math.pow(K, tiefe) / zoom, 0.5), 0.46);
    let s = steg(150, 1770, 890, 1004, 60, 22);
    /* Schuppen, vorn offen */
    s += eck([[590, 330], [1400, 330], [1400, 900], [590, 900]], WEISS, 7) + kiste(622, 330, 746, 546, R, 5);
    s += strich("M622,378H1368", 0.1) + eck([[540, 346], [995, 112], [1450, 346]], WEISS, 7) + eck([[540, 346], [995, 112], [1450, 346], [1450, 312], [995, 74], [540, 312]], INK, 5) + ring(995, 236, 34, WEISS, 5) + strich("M995,202V270M961,236H1029", 3.5);
    for (const [q, x] of [[-1, 590], [1, 1400]]) s += eck([[x, 356], [x + q * 104, 392], [x + q * 104, 944], [x, 900]], WEISS, 6) + strich(`M${x + q * 14},${432}L${x + q * 92},${860}M${x + q * 35},372V912M${x + q * 70},384V928`, 3.5);
    s += FACH.map((y, i) => (i < 2 ? kiste(622, y, 746, 15, WEISS, 5) : "") + bei(1330, y - 92, kiste(-30, -30, 60, 60, WEISS, 4.5) + schild[i])).join("");
    const ding = (n, x, i, w = 0) => bei(x, FACH[i], D[n](R), dreh(w));
    s += ding("melone", 860, 0) + ding("kugel", 990, 0) + ding("ball", 1110, 0) + ding("eimer", 850, 1) + ding("koffer", 1010, 1) + ding("kanne", 1160, 1) + ding("huette", 880, 2);
    const los = [[262, 640], [330, 640], [262, 640]];
    WURF.forEach(([n, x, i, t]) => { if (f >= t + 13) s += ding(n, x, i, feder(f - t - 13, 9, 0.9, 5)); });
    /* der kleine Schuppen: dieselbe Szene, ein Fünftel so groß */
    const klein = (x, y, w = 0) => tiefe >= 3 ? "" : `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${1 / K}) translate(${-NX} ${-NY - 22})"><clipPath id="p112sk${tiefe}"><rect x="84" y="0" width="1752" height="1040"/></clipPath><g clip-path="url(#p112sk${tiefe})">${szene(f, R, tiefe + 1, zoom)}</g></g>`;
    const steht = f >= STELL + 8; if (steht) s += klein(PX, PY);
    /* die Aufräumende */
    const X0 = 330, HIN = 890;
    let a = spiel(f, { wer: "bob-mit-pony", x: X0, y: FY, g: G, blick: 90, saat: 3, arme: HAENGT }, [[RAT - 4, 8, { blick: 40 }], [WEGG, "geh", -190, { dauer: 18 }], [REIN, 1, { blick: 90 }], [REIN + 1, "geh", HIN, { dauer: STELL - REIN - 3 }], [ZUR, 8, { blick: 80 }], [ZUR + 2, "geh", 470, { dauer: 22 }], [ZOOM + 2, 8, { blick: 60 }]]);
    if (f >= REIN && f <= REIN + 1) a.x = -190;
    Object.assign(a, miene(f, [[0, "froh"], [RAT, "ratlos"], [RAT + 14, "staunt"], [WEGG, "froh"], [ZUR, "froh"], [ZOOM + UM + 2, "ruhig"], [ZOOM + UM + 12, "staunt"]]));
    if (f >= RAT && f < WEGG) a.seh = f < RAT + 14 ? [Math.sin((f - RAT) * 0.5), 0.7] : [0.9, -0.3];
    if (f >= ZOOM + UM + 8) a.seh = [0.35, -1];
    let vorn = "";
    /* Werfen */
    for (const [n, x, i, t] of WURF) { const nx = WURF.find(w => w[3] > f); if (f >= t - 14 && f < t + 13) { const h0 = [X0 + 26 * G, FY - 44 * G], h1 = [X0 + 22 * G, FY - 76 * G]; const u = lin(f, t - 14, 6), v = sanft(lin(f, t - 5, 5)), w = sanft(lin(f, t + 3, 8)); a.arme = [{}, greif(punkt([X0 + 12 * G, FY - 30 * G], punkt(h0, h1, v), sanft(u)), 1 - w, { hand: "offen" })]; if (f < t) vorn = bei(...punkt([X0 + 20 * G, FY - 28 * G], [h1[0] + 18, h1[1] - 6], v), D[n](R)); else { const q = (f - t) / 13; vorn = gedreht(mische(h1[0] + 18, x, q), mische(h1[1] - 6, FACH[i], q) - 190 * q * (1 - q) - 0, 0, bei(0, -50, `<g transform="rotate(${r1(360 * q)})">${bei(0, 50, D[n](R))}</g>`)); } } }
    if (f >= RAT + 2 && f < WEGG - 2) { const q = sanft(lin(f, RAT + 2, 8)) * (1 - sanft(lin(f, WEGG - 9, 7))); a.arme = [{}, greif(anKopf(X0, FY, G, 40)[1].zu, q, { hand: "offen" })]; }
    if (f > REIN && f < ZUR) { const ab = sanft(lin(f, STELL - 4, 12)), los_ = sanft(lin(f, STELL + 9, 7)), h = [mische(a.x + 118, PX - 170, ab), mische(FY - 44 * G, PY - 16, ab)]; if (ab > 0) a.lehne = 26 * ab * (1 - los_); a.arme = [greif([h[0] + 8, h[1] + 4], 1 - los_, { hand: "greif", haelt: true, lage: "vorn" }), greif([h[0] + 46, h[1] + 8], 1 - los_, { hand: "flach", haelt: true, lage: "vorn" })]; if (!steht) vorn = klein(h[0] + 170, h[1] + 12, -2 * (1 - ab)); }
    s += stelle({ ...a, ding: vorn && f > REIN ? vorn : "", vorn: vorn && f <= REIN ? vorn : "" }).svg;
    if (tiefe === 0 && f >= STELL + 8) s += schlag(f - STELL - 8, PX, PY - 60, 150, 7, 3.3, 6.1, 22, 4);
    s += `<circle cx="1424" cy="640" r="11" fill="${tiefe === 1 || tiefe === 0 ? GRUEN : GRUEN}" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>`;
    Q = alt; return s;
  }
  return film("p112s", 256, function (f, R) {
    const u = fahrt(f, ZOOM, UM, 0.4), z = Math.pow(K, u), t = u <= 0 ? 0 : (1 - 1 / z) / (1 - 1 / K);
    /* Ziel: der kleine Schuppen steht genau so im Bild wie vorher der große */
    const zx = PX + (960 - NX) / K, zy = PY + (540 - NY - 22) / K, cx = mische(960, zx, t), cy = mische(540, zy, t);
    return kamera(cx, cy, z, szene(f, R, 0, z));
  });
})();
/* ---- 1128 Schnur öffnet ein Fenster --------------------------------------- */
const p112schnur = (() => {
  const G = 4.2, FX = 604, FY = 930, ZUPF = 44, LANG = 62, AUF = ZUPF + 4 + LANG, ZURUECK = 170, HEIM = ZURUECK + 40;
  /* vier Häuser auf eigenen Platten: x Mitte, b, h, Dach */
  const H = [{ x: 330, b: 330, h: 470, d: 150 }, { x: 1130, b: 300, h: 330, d: 170 }, { x: 1830, b: 360, h: 560, d: 0 }, { x: 2600, b: 340, h: 480, d: 160 }], B = 900;
  const FEN = [2600, 566], HEIMF = [330, 560];
  /* der Weg der Schnur: Haken an den Häusern, dazwischen hängt sie durch */
  const HAKEN = [[FX - 4, 630], [505, 470], [972, 610], [1290, 610], [1640, 372], [2020, 372], [2420, 470], [FEN[0] - 94, FEN[1] + 34]], DURCH = [4, 70, 0, 56, 0, 64, 10];
  const WEG_ = (() => { const p = []; HAKEN.slice(1).forEach((q, i) => { const a = HAKEN[i]; for (let j = i ? 1 : 0; j <= 14; j++) { const u = j / 14; p.push([mische(a[0], q[0], u), mische(a[1], q[1], u) + 4 * DURCH[i] * u * (1 - u), DURCH[i] ? Math.sin(Math.PI * u) : 0]); } }); let l = 0; p.forEach((q, i) => { if (i) l += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]); q.push(l); }); return p; })(), GANZ = WEG_[WEG_.length - 1][3];
  const ort = s => { let i = 1; while (i < WEG_.length - 1 && WEG_[i][3] < s) i++; const a = WEG_[i - 1], b = WEG_[i], u = klemme((s - a[3]) / (b[3] - a[3] || 1)); return [mische(a[0], b[0], u), mische(a[1], b[1], u)]; };
  const welle = (s, w) => { const d = (s - w) / 95; return Math.abs(d) > 3 ? 0 : 46 * Math.exp(-d * d) * Math.cos(d * 2.1); };
  /* übrige Schnüre des Netzes */
  const NETZ = [[[170, 470], [-420, 300], 60], [[330, 285], [1130, 385], 90], [[495, 640], [980, 740], 40], [[1130, 385], [1830, 330], 80], [[1280, 760], [1650, 640], 30], [[1255, 520], [1650, 470], 70], [[2010, 560], [2432, 700], 60], [[2010, 640], [2432, 470], 50], [[1830, 330], [2600, 250], 100], [[2770, 520], [3400, 380], 60], [[330, 285], [972, 560], 60], [[2770, 760], [3400, 700], 40]];
  const bogen = ([a, b, d]) => `M${ecken([a])}Q${ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * d]])} ${ecken([b])}`;
  const laden = (x, y, u, gr, innen, mehr = "") => { const w = gr, hh = gr * 1.14, c = Math.cos(u * 2.5); return ohne(x - w, y - hh, 2 * w, 2 * hh, INK) + innen + kiste(x - w, y - hh, 2 * w, 2 * hh, "none", 5) + [-1, 1].map(q => { const x0 = x + q * w, x1 = x0 - q * w * c, sch = 16 * Math.sin(Math.min(u * 2.5, Math.PI)); return eck([[x0, y - hh], [x1, y - hh - sch], [x1, y + hh + sch], [x0, y + hh]], WEISS, 5) + strich([-34, 0, 34].map(h => `M${mische(x0, x1, 0.22)},${y + h}L${mische(x0, x1, 0.78)},${y + h * 1.04}`).join(""), 3.5); }).join("") + kiste(x - w - 14, y + hh, 2 * w + 28, 14, WEISS, 5) + mehr; };
  return film("p112f", 250, function (f, R) {
    const s1 = GANZ * fahrt(f, ZUPF + 4, LANG, 0.12), s2 = GANZ * (1 - fahrt(f, ZURUECK + 4, 36, 0.12)), [vx, vy] = ort(s1);
    const [cx, cy, k] = f < ZURUECK ? lauf(f, [[0, [640, 640, 1.42]], [ZUPF, [648, 636, 1.44]], [ZUPF + 20, [930, 590, 1.3]], [ZUPF + 44, [1830, 520, 1.25]], [AUF + 4, [2510, 560, 1.7]], [ZURUECK, [2520, 566, 1.76]]]) : zoomt(fahrt(f, ZURUECK, 38, 0.4), [2520, 566, 1.76], [1484, 540, 0.66]); sicht(k);
    let s = NATUR.wolke(720 + f * 0.4, 190, 300, { form: 0, strich: 4 * Q }) + NATUR.wolke(2250 - f * 0.3, 130, 340, { form: 1, strich: 4 * Q });
    s += H.map(h => steg(h.x - h.b / 2 - (h === H[0] ? 60 : 70), h.x + h.b / 2 + (h === H[0] ? 300 : 90), B - 22, B + 62, 34, 20)).join("");
    const offen = (ab, d) => f < ab ? 0 : klemme((f - ab) / 6) * (1 + feder(f - ab - 5, 0.12, 0.8, 5)), u4 = offen(AUF), u1 = offen(HEIM);
    /* Netz hinter den Häusern */
    s += strich(NETZ.map(bogen).join(""), 3.2);
    H.forEach((h, i) => { const l = h.x - h.b / 2, o = B - h.h; s += kiste(l, o, h.b, h.h, WEISS, 6) + ohne(l + h.b - 44, o + 3, 41, h.h - 6, R);
      s += h.d ? eck([[l - 34, o + 6], [h.x, o - h.d], [l + h.b + 34, o + 6]], i === 1 ? INK : WEISS, 6) : kiste(l - 16, o - 26, h.b + 32, 34, WEISS, 6) + kiste(h.x - 60, o - 86, 46, 60, INK, 5);
      const tx = h.x + (i === 0 ? -66 : i === 1 ? -50 : 60); s += form(`M${tx - 40},${B}V${B - 150}H${tx + 40}V${B}Z`, i === 2 ? INK : WEISS, 5) + ring(tx + 24, B - 72, 5, i === 2 ? WEISS : INK, 0);
      const F0 = [[[410, 740]], [[1055, 660], [1205, 660]], [[1735, 470], [1925, 470], [1735, 640], [1925, 640]], [[2520, 780]]][i]; s += F0.map(([x, y]) => kiste(x - 36, y - 46, 72, 92, WEISS, 5) + strich(`M${x},${y - 46}v92M${x - 36},${y}h72`, 3.5)).join(""); });
    /* Fenster drei Häuser weiter, dahinter jemand */
    const da = sanft(lin(f, AUF + 8, 12)), zupf2 = sanft(lin(f, ZURUECK - 16, 9)) * (1 - sanft(lin(f, ZURUECK + 6, 8))), reisst = f >= ZURUECK - 5 ? 20 * (1 - sanft(lin(f, ZURUECK, 3))) * lin(f, ZURUECK - 5, 5) : 0;
    let wer = ""; if (da > 0) { const y = FEN[1] + 91 + 33 * 2.55 + 200 * (1 - da), a = { wer: "zerzaust", x: FEN[0] + 4, y, g: 2.55, blick: mische(20, 318, sanft(lin(f, AUF + 24, 8))), saat: 5, lid: MENSCH.lid(f, 5), ...miene(f, [[0, "schwindel"], [AUF + 22, "ratlos"], [ZURUECK - 14, "froh"]]), arme: [zupf2 > 0 ? { zu: [mische(FEN[0] - 30, FEN[0] - 78 + reisst, zupf2), mische(FEN[1] + 70, FEN[1] + 34, zupf2)], hand: "greif" } : {}, {}] }; if (f > AUF + 32 && f < ZURUECK - 14) a.seh = [-0.9, f < AUF + 46 ? 0.8 : -0.1]; wer = `<clipPath id="p112fc"><rect x="${FEN[0] - 200}" y="${FEN[1] - 160}" width="${200 + 80}" height="251"/></clipPath><g clip-path="url(#p112fc)">${stelle(a).svg}</g>`; }
    s += `<g>${laden(FEN[0], FEN[1], u4, 80, wer)}</g>`;
    s += laden(HEIMF[0], HEIMF[1], u1, 58, u1 > 0.5 ? "" : "", "");
    if (f >= HEIM + 5) { const t = lin(f, HEIM + 5, 13), auf = f >= HEIM + 18; s += ""; }
    /* die Schnur mit der Welle */
    const w1 = f >= ZUPF + 3 && f < AUF + 3, w2 = f >= ZURUECK + 3 && f < HEIM + 3, zug0 = 30 * sanft(lin(f, ZUPF - 12, 11)) * (1 - sanft(lin(f, ZUPF, 2))), ruh = 1.5 * Math.sin(f * 0.08);
    const pts = WEG_.map((q, i) => { const b = (w1 ? welle(q[3], s1) : 0) + (w2 ? welle(q[3], s2) : 0); return [q[0] - (i < 15 ? zug0 * (1 - i / 14) * 0.4 : 0), q[1] - b * (0.35 + 0.65 * q[2]) + ruh * q[2] + (i < 15 ? zug0 * (1 - i / 14) : 0)]; });
    s += strich(kurve(pts), 6.5) + HAKEN.slice(1, 7).map(([x, y]) => ring(x, y, 9, INK, 0)).join("") + `<circle cx="${HAKEN[7][0]}" cy="${HAKEN[7][1]}" r="13" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(4.5 * Q)}"/>`;
    /* was an der Schnur hängt, hüpft mit */
    const haengt = (st, svg) => { const [x, y] = ort(st), i = WEG_.findIndex(q => q[3] >= st), b = y + (pts[i][1] - WEG_[i][1]), n1 = f - (ZUPF + 4 + LANG * st / GANZ), n2 = f - (ZURUECK + 40 - 36 * st / GANZ); return bei(x, b, svg, dreh(feder(n1, 34, 0.7, 9) + feder(n2, 34, 0.7, 9) + 2 * Math.sin(f * 0.06 + st))); };
    const socke = form("M-13,0H13V44L38,58Q46,74 28,76H4Q-13,74 -13,54Z", WEISS, 4.5) + strich("M-13,14H13", 3.5), brief = kiste(-34, 4, 68, 46, WEISS, 4.5) + strich("M-34,4L0,30L34,4", 3.5), glocke = form("M-9,2H9C30,12 22,44 38,58H-38C-22,44 -30,12 -9,2Z", INK, 4) + ring(0, 64, 8, WEISS, 4);
    s += haengt(420, socke) + haengt(500, socke) + haengt(1010, brief) + haengt(1190, glocke) + haengt(1800, socke) + haengt(1890, brief);
    /* die Figur zupft */
    const zu = [HAKEN[0][0] - zug0 * 0.4, HAKEN[0][1] + zug0], halt = sanft(lin(f, 12, 12)) * (1 - sanft(lin(f, ZUPF + 1, 10)));
    let a = spiel(f, { wer: "baskenmuetze", x: FX + 104, y: FY, g: G, blick: 320, saat: 2, arme: HAENGT }, [[ZUPF + 6, 9, { blick: 60 }], [HEIM + 7, 9, { blick: 292 }]]);
    Object.assign(a, miene(f, [[0, "ruhig"], [ZUPF - 10, "muehe"], [ZUPF + 2, "ruhig"], [HEIM + 5, "staunt"]])); a.arme = [greif(zu, halt, { hand: "greif" }), {}]; if (f > HEIM + 5) a.seh = [-0.6, -1]; if (f < ZUPF - 10) a.seh = [-0.7, -0.6];
    s += stelle(a).svg;
    s += schlag(f - ZUPF, HAKEN[0][0], HAKEN[0][1], 26, 6, 0, PI2, 22, 4.5) + schlag(f - AUF - 1, FEN[0], FEN[1], 140, 8, 0.2, PI2, 34, 5) + schlag(f - HEIM - 1, HEIMF[0], HEIMF[1], 150, 8, 0.2, PI2, 50, 5);
    s += f >= AUF + 1 && f < AUF + 30 ? "" : "";
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1129 Plan der Bekanntschaften ---------------------------------------- */
const p112plan = (() => {
  const ZIEH = 26, WEGR = 40, WACH = 72, LIN = 86, NAH = 150, UMWEG = 186;
  /* Häuser auf dem Plan: x, y Fußpunkt, Größe, Dachart */
  const HS = [[300, 330, 1, 0], [640, 260, 0.9, 1], [1010, 300, 1, 2], [1420, 250, 1.05, 0], [1680, 470, 0.95, 1], [250, 640, 1, 2], [560, 900, 1, 0], [1640, 860, 1, 2], [1310, 930, 0.9, 1], [860, 640, 1.12, 0], [1060, 640, 1.12, 1]];
  const A = 9, Z = 10;
  /* Bekanntschaften: von, nach, Bogen */
  const K = [[A, 5, 60], [A, 1, -40], [5, 0, -50], [0, 1, -60], [Z, 3, 50], [Z, 7, 60], [3, 4, -50], [7, 8, 60], [2, 3, 50], [6, 8, 90], [5, 6, 50], [1, 2, -50]];
  const fuss = i => [HS[i][0], HS[i][1] + 14], P = K.map(([a, b, h]) => { const p = fuss(a), q = fuss(b), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), m = [(p[0] + q[0]) / 2 - dy / l * h, (p[1] + q[1]) / 2 + dx / l * h]; return Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [0, 1].map(k => (1 - u) ** 2 * p[k] + 2 * u * (1 - u) * m[k] + u * u * q[k]); }); });
  const HALB = [[860, 654], [866, 740], [960, 790], [1080, 780], [1186, 730], [1196, 600], [1160, 480], [1060, 420], [1010, 360], [1010, 314]];
  const linie = (p, u, w = 9) => u <= 0 ? "" : strich(kurve(p.slice(0, Math.max(2, Math.ceil(p.length * u)))), w);
  const haus = (i, R, p, hell) => { const art = HS[i][3], b = 74; return form(`M${-b},-84V0H${b}V-84`, WEISS, 5) + ohne(b - 22, -84, 19.5, 81, R) + (art === 2 ? eck([[-b - 12, -82], [-b + 14, -140], [b - 14, -140], [b + 12, -82]], INK, 5) : eck([[-b - 16, -82], [0, -150], [b + 16, -82]], WEISS, 5)) + (art === 1 ? kiste(26, -156, 22, 40, INK, 4) : "") + (p && p.da > 0.05 ? GESICHT.miene(-6, -56, 0.72, p, { ab: 30, mund: 42, w: 3.6 * Q, raster: "p112p" }) : kiste(-52, -62, 26, 28, WEISS, 4) + kiste(14, -62, 26, 28, WEISS, 4) + form("M-16,0V-40H6V0Z", INK, 4)); };
  const mimen = HS.map((_, i) => { const st = K.map(([a, b], j) => a === i || b === i ? LIN + j * 5 + (b === i ? 14 : 0) : 1e9).sort((a, b) => a - b)[0]; const nb = i === A || i === Z, q = i === A ? 1 : -1; return GESICHT.mime(["schlaeft", { da: 0 }], [[WACH + (i * 5) % 11, 5, ["staunt", { da: 1 }]], [WACH + 12 + (i * 5) % 11, 6, ["ruhig", { bx: (i % 3 - 1) * 0.8, by: 0.2 }]], [st, 6, [nb ? "froh" : "lacht", { bx: -q * 0.8 }]], [st + 34, 8, ["froh"]], ...(nb ? [[NAH + 6 + (i === A ? 0 : 3), 5, ["ruhig", { bx: q * 1, by: 0 }]], [NAH + 20, 5, ["skeptisch", { bx: q * 1, by: 0 }]], [NAH + 31, 6, ["grimmig", { bx: -q * 1, by: -0.4 }]], ...(i === Z ? [[UMWEG + 10, 5, ["skeptisch", { bx: -0.4, by: 1 }]], [UMWEG + 20, 5, { bx: 0.9, by: 0.6 }], [UMWEG + 28, 5, { bx: 0.6, by: -1 }], [UMWEG + 42, 6, ["grimmig", { bx: 1, by: -0.3 }]]] : [[UMWEG + 40, 6, ["selig"]]])] : [])], i + 1); });
  return film("p112p", 250, function (f, R, S) {
    const [cx, cy, k] = f < NAH ? [960, 540, 1] : zoomt(fahrt(f, NAH, 22, 0.4), [960, 540, 1], [985, 590, 2.05]); sicht(k);
    /* Plan mit Falzen */
    let s = eck([[60, 60], [700, 44], [1290, 60], [1860, 44], [1868, 1020], [1290, 1036], [700, 1020], [52, 1036]], WEISS, 6) + strich("M700,44V1020M1290,60V1036", 3.5) + ohne(702, 48, 60, 966, R) + ohne(1230, 64, 58, 964, R).replace("/>", ' opacity="0"/>');
    /* Folie mit den Straßen rollt sich von rechts nach links auf */
    const u = fahrt(f, WEGR, 34, 0.35), kante = mische(1866, -260, u);
    if (kante > -200) { const st = ["M56,430H640Q780,430 800,500T960,740T1200,770H1864", "M430,56V360Q430,440 400,560T420,1026", "M820,52V300Q820,400 900,420H1864", "M1180,58V760M1180,760V1028", "M1530,52V420M1500,770V1026", "M56,770H420M420,760H960M740,700V1022"], cl = `<clipPath id="p112pc"><rect x="50" y="40" width="${r1(Math.max(0, kante - 50))}" height="1000"/></clipPath>`;
      const w = 46, str = st.map(d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 9}" stroke-linecap="butt"/>`).join("") + st.map(d => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linecap="butt"/>`).join("") + st.map(d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="22 18"/>`).join("");
      s += cl + `<g clip-path="url(#p112pc)">` + ohne(60, 50, 1800, 980, "none") + str + form("M930,480H1140V560H930Z", R, 4).replace(/^.*$/, "") + "</g>"; }
    /* Wege zwischen Bekannten */
    s += P.map((p, j) => linie(p, sanft(lin(f, LIN + j * 5, 16)), 8)).join("");
    const um = fahrt(f, UMWEG, 36, 0.25); if (um > 0) { const fein = S.fein ||= (() => { const q = i => HALB[klemme(i, 0, HALB.length - 1)], r = []; for (let i = 0; i < HALB.length - 1; i++) for (let j = 0; j < 8; j++) { const w = j / 8, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; r.push([0, 1].map(h => 0.5 * (2 * b[h] + (c[h] - a[h]) * w + (2 * a[h] - 5 * b[h] + 4 * c[h] - d[h]) * w * w + (3 * b[h] - a[h] - 3 * c[h] + d[h]) * w ** 3))); } r.push(HALB[HALB.length - 1]); return r; })(); s += linie(fein, um, 9); }
    const orte = HS.map((h, i) => i).sort((a, b) => HS[a][1] - HS[b][1]);
    s += orte.map(i => { const [x, y, g] = HS[i], an = K.map(([a, b], j) => [a === i ? LIN + j * 5 : b === i ? LIN + j * 5 + 15 : -99]).filter(t => t[0] > 0), hop = an.reduce((q, [t]) => q + (f >= t && f < t + 9 ? 16 * Math.sin(Math.PI * (f - t) / 9) : 0), 0), dr = (i === A || i === Z) ? (i === A ? -1 : 1) * 5 * sanft(lin(f, NAH + 31, 7)) : 0;
      return `<g transform="translate(${x} ${r1(y - hop)}) rotate(${r1(dr)} ${i === A ? -74 : 74} 0) scale(${g})">${haus(i, R, mimen[i](f))}${i === A ? strich("M-46,-126V-196", 5) + form(`M-46,-196L${-104 + 4 * Math.sin(f * 0.2)},-178L-46,-160Z`, GRUEN, 4) : ""}</g>`; }).join("");
    s += orte.map(i => fuss(i)).map(([x, y]) => ring(x, y, 8, INK, 0)).join("");
    /* Rolle und Hand, die sie zieht */
    if (kante > -200) { const r = 20 + 34 * u; if (f >= WEGR - 4) s += kiste(kante - r, 34, 2 * r, 1014, WEISS, 6) + ohne(kante + r * 0.3, 37, r * 0.6, 1008, R) + strich(`M${kante - r * 0.35},60V1024`, 3.5);
      S.hand ||= handZeichnen({ x: 0, y: 0, g: 0.6, haltung: "greift", ansicht: "ruecken", dreh: -64, arm: 3600, an: "mitte", strich: 7 }).ganz; const hin = sanft(lin(f, 6, 22)); s += bei(mische(2500, kante + 40, hin), mische(760, 560, hin), S.hand); }
    return kamera(cx, cy, k, s);
  });
})();

Object.assign(EFFEKTE, { p112stadt, p112umriss, p112ruf, p112mantel, p112banane, p112gesten, p112mobile, p112schuppen, p112schnur, p112plan });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p112umriss", [
  ["dutt", "hand1", 169, 174],
  ["dutt", "reicht1", 186, 245],
]);
ruhig("p112mantel", [
  ["locken-kurz", "hand1", 59, 63],
  ["pferdeschwanz", "hand1", 67, 75],
  ["locken-kurz", "ganz", 115, 124],
  ["bommelmuetze", "ganz", 115, 124],
  ["pferdeschwanz", "ganz", 115, 124],
]);
ruhig("p112banane", [
  ["seitenscheitel", "hand0", 61, 66],
]);
ruhig("p112gesten", [
  ["runde-brille", "reicht1", 73, 113],
  ["afro", "reicht1", 119, 125],
  ["afro", "reicht0", 120, 124],
]);
ruhig("p112schuppen", [
  ["bob-mit-pony", "hand1", 15, 20],
  ["bob-mit-pony", "hand1", 37, 42],
  ["bob-mit-pony", "ganz", 155, 164],
]);
ruhig("p112schnur", [
  ["zerzaust", "hand1", 138, 143],
  ["zerzaust", "hand0", 152, 155],
  ["zerzaust", "hand0", 183, 186],
]);
