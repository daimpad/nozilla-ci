/* Metaphern, Paket 113: Kennung, Herkunft, Lizenz und Ort (1130 bis 1139). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1130 Hausnummer bleibt stehen ---------------------------------------- */
const p113nummer = (() => {
  const G = 4.4, FY = 934, X0 = 760, X1 = 3560, NR = [X0 + 122, 662], AB = 22, FAHRT = 74, POST = 84, AN = 122, HAENG = 144, FLUG = 156, DA = 214, Y1 = 520;
  /* Gelände: ab x 1500 ein Hügel, oben steht das Haus zuletzt */
  const boden = x => 880 + 15 * Math.sin(x / 190) * klemme((2400 - x) / 800) - 400 * sanft((x - 1650) / 1500);
  const ZIEL = [X1 - 132, boden(X1) - 196];
  /* Haus auf Rollen, (0, 0) Mitte unten; Fenster sind Augen, die Tür ist der Mund */
  const haus = (R, p, w, klappe, warm) => { let s = [-118, 0, 118].map(x => bei(x, -22, ring(0, 0, 22, INK, 0) + ring(0, 0, 8, WEISS, 0) + strich("M0,-18V18", 3.5, WEISS), dreh(w))).join("");
    s += kiste(-170, -56, 340, 18, INK, 4) + kiste(-150, -330, 300, 276, WEISS, 6) + ohne(112, -327, 35, 268, R) + form("M66,-398V-470H104V-376", WEISS, 5) + eck([[-184, -324], [0, -462], [184, -324]], INK, 6);
    s += GESICHT.miene(-6, -236, 1.35, p, { ab: 36, mund: 52, w: 5 * Q, raster: "p113n" });
    s += kiste(-140, -150, 62, 40, WEISS, 5) + strich("M-130,-132H-88", 6) + (klappe > 0 ? kiste(-140, -154 - 14 * klappe, 62, 12, WEISS, 4) : "");
    return s; };
  const seil = (a, b, d, w = 5) => strich(`M${ecken([a])}Q${ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * d]])} ${ecken([b])}`, w), aufSeil = (a, b, d, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u) + 4 * d * u * (1 - u)];
  const mime = GESICHT.mime(["ruhig", { bx: 0.2 }], [[8, 6, ["froh", { bx: 1 }]], [AB + 4, 6, ["froh", { bx: 1, by: -0.3 }]], [DA - 34, 6, ["ruhig", { bx: -0.9, by: 0.3 }]], [DA - 14, 6, ["staunt", { bx: -1, by: 0.4 }]], [DA + 3, 5, ["kneift"]], [DA + 12, 7, ["selig"]]], 3);
  const ziffer = "M-19,-26H19L-6,28", brief = kiste(-36, -26, 72, 52, WEISS, 5) + strich("M-36,-26L0,4L36,-26", 4);
  return film("p113n", 246, function (f, R) {
    const u = fahrt(f, AB, FAHRT, 0.3), hx = mische(X0, X1, u), hy = boden(hx), steig = (boden(hx + 60) - boden(hx - 60)) / 120, flug = lin(f, FLUG, DA - FLUG), v = flug * flug * (3 - 2 * flug) * 0.4 + flug * 0.6;
    const seilA = [NR[0] + 40, NR[1]], seilB = [hx - 150, hy - 128], d = mische(20, 90, u) * (f > HAENG - 2 && f < DA ? 1.25 : 1), bp = aufSeil(seilA, seilB, d, v), b3 = v < 1 ? bp : seilB;
    const [cx, cy, k] = lauf(f, [[0, [840, 560, 1.12]], [AB + 8, [860, 560, 1.12]], [AB + 34, [1120, 560, 0.9]], [POST + 10, [900, 590, 1.12]], [HAENG, [900, 584, 1.3]], [FLUG + 6, [1000, 580, 1.25]], [FLUG + 26, [1950, 560, 0.95]], [DA - 14, [3180, 330, 1]], [DA + 10, [X1 - 60, boden(X1) - 210, 1.5]], [236, [X1 - 50, boden(X1) - 214, 1.56]]]); sicht(k);
    let s = NATUR.wolke(420, 210, 330, { form: 1, strich: 4 * Q }) + NATUR.wolke(1750, 170, 380, { form: 0, strich: 4 * Q }) + NATUR.wolke(2700, 60, 330, { form: 1, strich: 4 * Q }) + NATUR.wolke(3950, 60, 300, { form: 0, strich: 4 * Q });
    /* Stadt links, Straße den Hügel hinauf */
    for (const [x, b, h, a] of [[120, 250, 430, 0], [1180, 240, 520, 1], [1490, 260, 380, 0]]) s += kiste(x, 880 - h, b, h + 40, WEISS, 5) + ohne(x + b - 36, 883 - h, 33, h - 6, R) + (a ? kiste(x - 12, 868 - h, b + 24, 24, WEISS, 5) : eck([[x - 24, 886 - h], [x + b / 2, 780 - h], [x + b + 24, 886 - h]], WEISS, 5)) + [0, 1, 2].map(j => [0, 1].map(i => 880 - h + 40 + j * 110 < 740 ? kiste(x + 40 + i * 104, 880 - h + 40 + j * 110, 56, 66, WEISS, 4) : "").join("")).join("");
    let ob = "M40,890", x = 0; for (x = 80; x <= 4000; x += 80) ob += `L${x},${r1(boden(x))}`; s += `<path d="${ob}L4060,480V900L4100,1010H-10L40,890Z" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5.5 * Q)}" stroke-linejoin="round"/>` + strich("M-10,1010V1036H4100V1010", 5.5);
    for (const [bx, g] of [[2050, 1], [2420, 1.2], [3080, 0.9], [3930, 1.1]]) { const y = boden(bx) + 12; s += bei(bx, y, strich(`M0,0V${-90 * g}`, 11) + rundform([[-62, -110], [-48, -176], [0, -206], [50, -178], [64, -112], [0, -86]].map(q => [q[0] * g, q[1] * g]), bx === 2420 ? R : WEISS, 5)); }
    /* Lücke, in der das Haus stand */
    s += strich(`M${X0 - 160},${888}h30M${X0 + 130},888h30`, 4);
    const roll = (hx - X0) / 22 * 57.3, wack = u > 0 && u < 1 ? 2 * Math.sin(f * 0.9) : 0, einw = f >= DA && f < DA + 8 ? 1 : lin(f, DA - 8, 6) * (f < DA ? 1 : 0);
    const H = gedreht(hx, hy + 2, Math.atan(steig) * 57.3 * 0.9 + feder(f - AB, -4, 0.6, 8) + wack * 0.5, haus(R, mime(f), roll, f >= DA - 8 && f < DA + 6 ? 1 : 0));
    /* Schnur von der Nummer zum Haus: sie spult sich ab */
    s += seil(seilA, seilB, d);
    s += H + ring(seilB[0], seilB[1], 9, INK, 0);
    if (u > 0.02 && u < 0.98) s += [0, 1, 2].map(i => strich(`M${hx - 200 - i * 26},${hy - 60 - i * 90}h${-60 - 30 * ((f + i * 3) % 4)}`, 4.5)).join("");
    /* die Nummer hängt da, wo sie immer hing */
    s += bei(NR[0], NR[1] + 3 * Math.sin(f * 0.08) * lin(f, AB + 20, 20), kiste(-42, -42, 84, 84, WEISS, 6) + strich(ziffer, 10) + `<circle cx="42" cy="0" r="10" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(4.5 * Q)}"/>`, dreh(feder(f - AB - 6, 9, 0.7, 10) + feder(f - HAENG, 7, 0.8, 8)));
    /* die Zustellerin */
    if (f >= POST - 6 && f < DA - 20) { const HX = NR[0] - 82; let a = spiel(f, { wer: "schirmmuetze", x: -60, y: FY, g: G, blick: 90, saat: 3, arme: HAENGT }, [[POST - 6, "geh", HX - 40, { dauer: AN - POST + 2 }], [FLUG + 4, 8, { blick: 80 }]]);
      Object.assign(a, miene(f, [[0, "ruhig"], [AN - 6, "ratlos"], [AN + 12, "staunt"], [HAENG - 6, "ruhig"], [FLUG + 2, "froh"]])); if (f > AN - 6 && f < HAENG - 4) a.seh = f < AN + 10 ? [0.9, 0.6] : [1, -0.5]; if (f > FLUG) a.seh = [1, -0.3];
      const br = [a.x + 24 * G, FY - 44 * G], q = sanft(lin(f, HAENG - 12, 12)), z = punkt(br, [seilA[0] - 6, seilA[1] + 34], q), winkt = sanft(lin(f, FLUG + 6, 8)); a.arme = [{}, f < FLUG + 1 ? { zu: z, hand: "greif", haelt: true } : greif([a.x + 26 * G, FY - 82 * G + 8 * Math.sin(f * 0.7)], winkt, { hand: "offen" }, { zu: z })];
      s += f < HAENG ? mit(a, h => gedreht(h[1][0] + 22, h[1][1] - 4, -6, brief), "vorn").svg : stelle(a).svg; }
    if (f >= HAENG && f < DA + 1) { const rein = lin(f, DA - 4, 5); s += gedreht(b3[0], b3[1] + 6, f < FLUG ? feder(f - HAENG, 16, 0.6, 8) : 14 * Math.sin(f * 0.45) + 8, `<g transform="scale(${r1(100 * (1 - 0.7 * rein)) / 100})">` + strich("M-12,-8V10M12,-8V10", 6) + bei(0, 36, brief) + "</g>"); if (f > FLUG + 6) s += [0, 1].map(i => strich(`M${b3[0] - 70 - i * 20},${b3[1] + 20 + i * 34}h${-80 - 30 * (f % 3)}`, 4.5)).join(""); }
    s += schlag(f - DA, seilB[0] + 40, seilB[1], 60, 5, 2.3, 4.2, 28, 5) + schlag(f - AB - 4, NR[0], NR[1], 62, 8, 0, PI2, 24, 5);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1131 Schirm mit Kerbe ------------------------------------------------ */
const p113schirm = (() => {
  const N = 7, X = 960, D = 186, OBEN = 306, RAND = 772;
  /* drei Runden: die Hand nimmt, stellt zurück, dann mischen sich die Schirme */
  const RUNDE = [[22, 1, 46], [96, 4, 34], [156, 2, 24]], MISCH = [[62, 32], [128, 24]];
  /* Platz jedes Schirms nach 0, 1, 2 Mischungen; Schirm 3 hat die Kerbe */
  const PL = [[0, 1, 2, 3, 4, 5, 6], [4, 6, 0, 5, 1, 3, 2], [2, 5, 3, 1, 6, 0, 4]], K = 3;
  const griff = (kerbe, krumm = 1) => { const d = "M0,430V0C0,-92 -110,-92 -110,-6"; return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(58)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${r1(58 - 12 * Q)}" stroke-linecap="round"/>` + (kerbe ? `<path d="M36,70L4,92L36,114Z" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(6 * Q)}" stroke-linejoin="round"/><path d="M40,64V120" stroke="${PAPIER}" stroke-width="16"/>` + "" : ""); };
  const tuch = R => form("M-30,330L-64,560V900H64V560L30,330Z", INK, 5) + strich("M-12,340L-30,560V900M12,340L30,560V900", 4, WEISS) + kiste(-36, 316, 72, 26, WEISS, 5);
  return film("p113s", 236, function (f, R, S) {
    const nah = sanft(lin(f, 176, 24)), [cx, cy, k] = lauf(f, [[0, [960, 500, 1.12]], [58, [960, 486, 1.14]], [170, [960, 472, 1.16]], [226, [960, 455, 1.2]]]); sicht(1);
    let s = "";
    /* Orte der Schirme: beim Mischen kreisen sie umeinander */
    const pos = Array.from({ length: N }, (_, i) => { let p = PL[0][i], t = 0, hin = 0; MISCH.forEach(([ab, n], m) => { if (f >= ab) { const u = fahrt(f, ab, n, 0.3); p = mische(PL[m][i], PL[m + 1][i], u); hin = PL[m + 1][i] - PL[m][i]; t = Math.sin(Math.PI * u) * Math.sign(hin); } }); return { x: X + (p - 3) * D, t, p }; });
    /* Mienen: jeder Griff hat ein Gesicht am Bogen */
    const hx = j => X + (PL[j][K] - 3) * D, heb = f => RUNDE.reduce((a, [ab, , n], j) => { const t = lin(f, ab, n); return t > 0 && t < 1 ? [Math.min(sanft(t / 0.3), j === 2 ? 1 : 1 - sanft((t - 0.72) / 0.28)), j] : j === 2 && t >= 1 ? [1, 2] : a; }, [0, -1]);
    const [hub, rj] = heb(f), schirm = i => { const { x, t } = pos[i], hop = i === K && rj >= 0 ? 170 * hub : 0, st = i === K ? 0 : 0;
      const jetzt = RUNDE.map(r => r[0]).filter(a => f >= a - 4).length, ab = jetzt ? RUNDE[jetzt - 1][0] : -99, n = f - ab;
      let p = GESICHT.mimik("ruhig", { bx: Math.sin(i * 2.1) * 0.5, by: 0.1 }); const dx = Math.sign(pos[K].x - x);
      if (i === K) { if (n >= 0 && n < 50) p = GESICHT.mimik("froh", { by: -0.8 }); if (jetzt === 3 && n >= 0) p = n < 40 ? GESICHT.mimik("lacht") : GESICHT.mimik("selig"); }
      else if (n >= -4 && n < 6) p = GESICHT.mimik("staunt", { by: -0.9 }); else if (n >= 6 && n < 40 || jetzt === 3) p = GESICHT.mimik(jetzt === 3 ? "grimmig" : jetzt === 2 ? "skeptisch" : "ruhig", { bx: dx * 0.95, by: -0.7 }); if (t !== 0 && Math.abs(t) > 0.05) p = GESICHT.mimik("kneift", { mk: 0 });
      const b = (f + 37 * i) % 83; if (b < 4) p = { ...p, auf: p.auf * [0.4, 0, 0, 0.5][b] };
      return { z: t * 10 + (i === K && hub > 0 ? 50 : 0), svg: gedreht(x, OBEN - hop, 5 * t + 1.2 * Math.sin(f * 0.07 + i * 1.9), tuch(R) + griff(i === K) + GESICHT.miene(-54, -50, 0.98, p, { ab: 22, mund: 34, w: 4, r: 20 }).replace(/$/, ""), 1 + 0.07 * t) }; };
    const alle = Array.from({ length: N }, (_, i) => ({ i, ...schirm(i) })).sort((a, b) => a.z - b.z);
    /* Hand greift am Schaft unter dem Bogen */
    const HAND = S.H ||= [0, 0.5, 1].map(u => handZeichnen({ haltung: u < 1 ? (u ? handMischen("offen", "griff", 0.5) : "offen") : "griff", ansicht: "ruecken", x: 0, y: 0, g: 0.5, dreh: 14, arm: 1800, an: u < 1 ? "mitte" : "griff", vor: [0, 1, 2, 3, "daumen"], strich: 6.5 }));
    let hand = ""; const N3 = [[4, 22, 0], [82, 96, 1], [146, 156, 2]]; let hp = null; RUNDE.forEach(([ab, , n], j) => { const kom = N3[j][0]; if (f >= kom && (j === 2 || f < ab + n + 12)) { const u = sanft(lin(f, kom, ab - kom)), w = j === 2 ? 0 : sanft(lin(f, ab + n, 12)); hp = [hx(j), OBEN + 254 - 170 * (rj === j ? hub : 0) + 820 * (1 - u) + 820 * w, u > 0.98 && w < 0.05 ? 2 : u > 0.75 && w < 0.4 ? 1 : 0]; } });
    const stab = kiste(X - 3 * D - 170, RAND, 6 * D + 340, 400, WEISS, 7) + kiste(X - 3 * D - 194, RAND - 26, 6 * D + 388, 40, WEISS, 7) + ohne(X + 3 * D + 90, RAND + 18, 76, 400, R) + strich(`M${X - 3 * D - 140},${RAND + 74}H${X + 3 * D + 70}`, 4);
    const hinter = alle.filter(a => !(a.i === K && hub > 0.02)), vorn = alle.filter(a => a.i === K && hub > 0.02);
    s += kiste(X - 3 * D - 180, RAND - 60, 6 * D + 360, 60, INK, 5);
    s += hinter.map(a => a.svg).join("") + vorn.map(a => a.svg).join("");
    s += stab;
    if (hp) s += bei(hp[0] + 6, hp[1], HAND[hp[2]].ganz);
    RUNDE.forEach(([ab], j) => { s += schlag(f - ab, hx(j), OBEN - 60, 100, 6, 3.4, 6, 34, 6); });
    /* beim Mischen Bewegungsstriche */
    MISCH.forEach(([ab, n]) => { const t = lin(f, ab, n); if (t > 0.1 && t < 0.9) s += pos.map((p, i) => Math.abs(p.t) > 0.5 && i % 2 ? strich(`M${p.x - Math.sign(p.t) * 74},${OBEN + 60 + i * 26}h${-Math.sign(p.t) * 60}`, 5) : "").join(""); });
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1132 Familienfoto einer Zahl ---------------------------------------- */
const p113foto = (() => {
  const BO = 930, NX = 1232, NY = 800, LX = 985, DX = 1478, BLITZ = 118, RAHMEN = BLITZ + 5, F0 = [790, 150, 890, 830];
  /* die Neun: ein schwarzer Zug, im Auge der Ziffer sitzt das Gesicht. (0, 0) unten */
  const neun = (p, st = 0) => { const t = "M84,-300C96,-150 60,-54 -22,-34Q-66,-26 -92,-52"; return `<g transform="scale(${r1((1 - st) * 1000) / 1000} ${r1((1 + st) * 1000) / 1000})">` + strich(t, 62, INK) + ring(0, -300, 116, INK, 0) + ring(0, -300, 78, WEISS, 0) + GESICHT.miene(0, -318, 1.02, p, { ab: 30, raster: "p113f" }) + "</g>"; };
  /* der Zollstock: aufrecht, jeder Strich an seinem Platz; ein Glied liegt der Zahl auf der Schulter */
  const striche = (l, n, b, seite) => strich(Array.from({ length: n }, (_, i) => `M${seite * b / 2},${-22 - i * l}h${-seite * (i % 5 === 0 ? 34 : i % 5 === 2 ? 15 : 15)}`).join(""), 3.5);
  const zollstock = (p, arm) => {
    let s = kiste(-52, -690, 104, 690, WEISS, 6) + striche(23, 29, 104, 1) + ohne(-52, -690, 104, 30, INK) + ohne(-52, -26, 104, 26, INK) + kiste(-52, -690, 104, 690, "none", 6);
    s += eck([[56, -286], [24, -274], [24, -298]], GRUEN, 4) + `<rect x="-44" y="-648" width="62" height="190" fill="${WEISS}"/>` + ohne(-30, -654, 80, 196, WEISS);
    return s + gedreht(0, -418, arm, kiste(-26, -26, 236, 52, WEISS, 5) + strich(Array.from({ length: 9 }, (_, i) => `M${22 + i * 20},-26v${i % 4 === 0 ? 24 : 13}`).join(""), 3.5) + ohne(196, -26, 14, 52, INK) + ring(0, 0, 9, INK, 0)) + GESICHT.miene(0, -588, 0.96, p, { ab: 25 });
  };
  const daumen = (p, w) => { const h = handZeichnen({ haltung: "daumen", ansicht: "flaeche", an: "daumen", x: DX, y: 330, g: 1.22, dreh: -66 + w, strich: 6 * Q, links: false }); return h.ganz + GESICHT.miene(DX - 3, 376, 0.8, p, { ab: 26.5 }); };
  /* Kulisse aus Papier, Podest, Familie */
  const familie = (f, L, N, D, arm, w, st) => kiste(F0[0] - 30, 96, F0[2] + 60, 44, WEISS, 6) + form(`M${F0[0]},140V${BO - 40}Q${F0[0]},${BO + 20} ${F0[0] - 60},${BO + 60}H${F0[0] + F0[2] + 60}Q${F0[0] + F0[2]},${BO + 20} ${F0[0] + F0[2]},${BO - 40}V140Z`, "url(#p113f)", 5)
    + bei(LX, BO, zollstock(L, arm)) + daumen(D, w) + kiste(NX - 128, NY, 256, BO - NY + 24, WEISS, 6) + kiste(NX - 144, NY - 22, 288, 30, INK, 5) + bei(NX, NY - 22, neun(N, st));
  const stern = (x, y, r, q, n, d) => `<polygon points="${ecken(Array.from({ length: 2 * n }, (_, i) => { const a = d + i * Math.PI / n, l = i % 2 ? q : r * (0.8 + 0.3 * zufall(i)); return [x + l * Math.cos(a), y + l * Math.sin(a)]; }))}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(6 * Q)}" stroke-linejoin="round"/>`;
  const mL = GESICHT.mime(["ruhig", { bx: -0.9, by: 0 }], [[96, 6, { mk: 0.1, mb: 20 }], [RAHMEN, 0, { bx: 0, by: 0, mk: 0, mb: 17 }]], 2);
  const mN = GESICHT.mime(["froh", { bx: -0.9, by: 0 }], [[46, 8, { by: -1, bx: -0.7 }], [62, 8, { by: -1, bx: 0.8 }], [78, 8, ["froh", { bx: -0.9, by: 0 }]], [96, 6, ["froh", { bx: -0.9, mb: 27 }]], [RAHMEN, 0, ["froh", { bx: 0, by: 0, mb: 27 }]], [172, 8, { by: -0.7, bx: 0.95 }], [192, 8, ["skeptisch", { by: -0.7, bx: 0.95 }]]], 5);
  const mD = GESICHT.mime(["froh", { bx: -0.9, by: 0 }], [[62, 6, ["verlegen", { bx: -0.8, by: 0.6 }]], [76, 6, { bx: 0.9, by: 0 }], [90, 6, ["verlegen", { bx: -0.8, by: 0 }]], [BLITZ - 8, 4, ["verlegen", { bx: 1, by: -0.2, mk: 0.1, mb: 10 }]], [198, 6, { by: 0.3, bx: 0 }], [208, 4, { bx: 1, by: -0.6 }]], 9);
  return film("p113f", 246, function (f, R) {
    const bild = f >= RAHMEN, nah = [1232, 480, 1.72], weit = [900, 548, 1];
    const cam = bild ? zoomt(fahrt(f, RAHMEN + 6, 40, 0.4), [1232, 548, 1.18], [1232, 552, 1.02]) : f < 74 ? zoomt(fahrt(f, 22, 26, 0.45), weit, nah) : zoomt(fahrt(f, 82, 22, 0.45), nah, weit); const cam2 = bild && f > 160 ? zoomt(fahrt(f, 160, 30, 0.45), [1232, 552, 1.02], [1236, 470, 1.3]) : cam;
    const [cx, cy, k] = cam2; sicht(k);
    const st = bild ? 0 : 0.03 * sanft(lin(f, 98, 8)) + feder(f - 46, 0.015, 0.7, 8), arm = bild ? -7 : -7 + feder(f - 30, 6, 0.6, 7), w = bild ? 4 : 4 * sanft(lin(f, BLITZ - 8, 5)) + 1.5 * Math.sin(f * 0.11), fam = familie(f, mL(f), mN(f), mD(f), arm, w, st);
    let s = "";
    if (!bild) {
      s += fam;
      /* Fotograf unter dem schwarzen Tuch, Blitz in der Hand */
      const KX = 420, KY = 520, zuck = sanft(lin(f, BLITZ - 14, 8)), an = [96, 250], druck = sanft(lin(f, BLITZ - 5, 3)), hb = [334, 776 - 12 * zuck], p = { x: 190, y: BO, g: 4.6, blick: 90, lehne: 24, kruemme: 10, arme: [{ zu: hb, hand: "faust", haelt: true }, {}] };
      s += strich(`M${an[0]},${an[1] - 70}V${BO + 10}M${an[0]},${BO - 90}l-60,104M${an[0]},${BO - 90}l60,104`, 11) + form(`M${an[0] - 92},${an[1] - 128}h184l-22,52h-140Z`, INK, 5);
      s += strich(`M${KX + 10},${KY + 80}L${KX - 100},${BO + 30}M${KX + 10},${KY + 80}L${KX + 20},${BO + 10}M${KX + 10},${KY + 80}L${KX + 130},${BO + 30}`, 17) + strich(`M${KX - 44},${KY + 250}H${KX + 66}`, 8);
      const balg = strich(`M${hb[0]},${hb[1] - 10}C${hb[0] + 30},${hb[1] - 90} ${KX - 90},${KY + 230} ${KX - 6},${KY + 90}`, 4.5) + `<ellipse cx="${hb[0] + 4}" cy="${r1(hb[1] + 26)}" rx="${r1(22 - 6 * druck)}" ry="${r1(30 + 3 * druck)}" fill="${INK}"/>`;
      s += stelle({ ...p, ding: balg }).svg;
      s += form(`M${KX - 30},${KY - 66}C${KX - 90},${KY - 120} ${KX - 190},${KY - 128} ${KX - 214},${KY - 60}Q${KX - 244},${KY + 40} ${KX - 216},${KY + 150}Q${KX - 180},${KY + 132} ${KX - 150},${KY + 152}Q${KX - 116},${KY + 128} ${KX - 84},${KY + 146}Q${KX - 60},${KY + 120} ${KX - 30},${KY + 130}Z`, INK, 5) + strich(`M${KX - 160},${KY - 60}q-30,80 -20,180M${KX - 90},${KY - 70}q-20,90 -10,190`, 3.5, WEISS);
      s += kiste(KX - 40, KY - 76, 60, 156, WEISS, 6); for (let i = 0; i < 5; i++) s += eck([[KX + 20 + i * 17, KY - 66 + i * 5], [KX + 29 + i * 17, KY - 56 + i * 5], [KX + 29 + i * 17, KY + 60 - i * 5], [KX + 20 + i * 17, KY + 70 - i * 5]], i % 2 ? WEISS : INK, 4);
      s += kiste(KX + 104, KY - 60, 32, 124, WEISS, 6) + kiste(KX + 136, KY - 36, 44, 76, INK, 5) + kiste(KX + 180, KY - 44, 14, 92, WEISS, 5) + kiste(KX - 60, KY + 78, 200, 18, INK, 4);
      const b = f - BLITZ + 5; if (b >= 0) s += stern(an[0], an[1] - 150, 150 + 460 * haus(b / 6), 80 + 230 * haus(b / 6), 13, b * 0.1); if (b >= 5) s += ohne(-100, -100, 2200, 1300, WEISS);
    } else {
      /* gerahmt an der Wand: Schnur, Nagel, Rahmen, Bild */
      const [x, y, b, h] = F0, schief = 1.6 * Math.exp(-(f - RAHMEN) / 16) * Math.cos((f - RAHMEN) * 0.32) + 0.4; let t = strich(`M${x + 130},${y - 40}L${x + b / 2},${y - 150}L${x + b - 130},${y - 40}`, 4.5) + ring(x + b / 2, y - 152, 9, INK, 0);
      t += kiste(x - 66, y - 66, b + 132, h + 132, INK, 6) + kiste(x - 40, y - 40, b + 80, h + 80, WEISS, 4) + ohne(x, y, b, h, PAPIER) + `<clipPath id="p113c"><rect x="${x}" y="${y}" width="${b}" height="${h}"/></clipPath><g clip-path="url(#p113c)">${fam}</g>` + kiste(x, y, b, h, "none", 5);
      s += gedreht(x + b / 2, y - 152, schief, bei(-x - b / 2, -y + 152, t));
      if (f < RAHMEN + 9) s += schlag(f - RAHMEN, x + b / 2, y + h / 2, 640, 14, 0, PI2, 90, 7);
    }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1133 Faden zu den Gummistiefeln -------------------------------------- */
/* Die Zahl im Bericht: zwei Ziffern je Fassung, von Hand geschrieben */
const ZAHLEN = { dreizehn: ["M-60,-130L10,-170V60M-60,60H80", "M110,-170C190,-170 200,-100 150,-70C210,-50 200,60 110,60M150,-70"], siebenundvierzig: ["M-70,-170L-150,-30H-10M-46,-96V60", "M50,-170H190L104,60"] };
let ZAHL = ZAHLEN.dreizehn;
const p113faden = (() => {
  const F = 1000, T = 620, ZIMMER = 5, G3 = 1.95, AB = 34, AN = 168, TUER = [150, 330], BR = 430, HO = 520;
  /* Kamera fährt in z; Punkt (x, y über dem Boden, z) → Bild */
  let KZ = 0, KY = 200, KX = 0, MY = 520;
  const pr = (x, y, z) => { const m = F / Math.max(z - KZ, 12); return [960 + (x - KX) * m, MY + (KY - y) * m, m]; }, P = (x, y, z) => pr(x, y, z).slice(0, 2);
  const w = (z, b = 5) => b * klemme(Math.pow(F / Math.max(z - KZ, 12) / 1.6, 0.4), 0.45, 1.5);
  const wand = (z, R, i) => { const [a, b] = TUER, L = P(-BR, 0, z), O = P(BR, HO, z), l = P(-a, b, z), r = P(a, 0, z); return `<path d="M${ecken([L])}V${r1(O[1])}H${r1(O[0])}V${r1(L[1])}H${r1(r[0])}V${r1(l[1])}H${r1(l[0])}V${r1(L[1])}Z" fill="${i % 2 ? WEISS : WEISS}" stroke="${INK}" stroke-width="${r1(w(z, 6))}" stroke-linejoin="round"/>` + (z - KZ > 20 ? `<path d="M${ecken([P(-a - 16, 0, z)])}L${ecken([P(-a - 16, b + 16, z)])}L${ecken([P(a + 16, b + 16, z)])}L${ecken([P(a + 16, 0, z)])}" fill="none" stroke="${INK}" stroke-width="${r1(w(z, 4))}"/>` : ""); };
  const fl = (p, fill, z, b = 5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w(z, b))}" stroke-linejoin="round"/>`;
  /* Kasten mit sichtbarer Innenseite */
  const kasten = (x0, x1, h, z0, z1, R, y0 = 0, fill = WEISS) => { if (z0 - KZ < 40) return ""; const q = (x0 + x1) / 2 < KX ? x1 : x0; return fl([P(q, y0, z0), P(q, y0, z1), P(q, h, z1), P(q, h, z0)], R, z0) + (h < KY ? fl([P(x0, h, z0), P(x1, h, z0), P(x1, h, z1), P(x0, h, z1)], WEISS, z0) : "") + fl([P(x0, y0, z0), P(x1, y0, z0), P(x1, h, z0), P(x0, h, z0)], fill, z0); };
  const li = (p, z, b = 3.5, farbe = INK) => `<path d="${zieh(p)}" fill="none" stroke="${farbe}" stroke-width="${r1(w(z, b))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* Einrichtung je Raum: Büro, Archiv, Rechner, Küche, Keller */
  const raum = (i, z, R, f) => { const q = z + 330, s = [];
    if (z + 200 - KZ < 60) return "";
    if (i === 0) { s.push(kasten(-400, -210, 110, q, q + 150, R)); if (q - KZ > 60) { s.push(li([P(-340, 110, q), P(-340, 135, q)], q, 9) + fl([P(-385, 132, q), P(-285, 132, q), P(-285, 205, q), P(-385, 205, q)], INK, q)); s.push(kasten(230, 330, 90, q + 60, q + 140, R)); const t = pr(280, 90, q + 60); s.push(bei(t[0], t[1], [-40, -14, 12, 36].map(d => form(`M0,0Q${d * 0.4 - 8},${-46} ${d},${-88 + Math.abs(d) * 0.6}Q${d * 0.6 + 8},-40 0,0Z`, WEISS, 4)).join(""), ` scale(${r1(100 * t[2] / 1.4) / 100})`)); } }
    if (i === 1) for (const [a, b] of [[-420, -230], [230, 420]]) for (const d of [330, 40]) { const zz = z + 150 + d; s.push(kasten(a, b, 400, zz, zz + 200, R)); if (zz - KZ > 60) for (let j = 0; j < 4; j++) for (let k = 0; k < 5; k++) { const x = a + 16 + k * 33, y = 20 + j * 95, h = 58 + 18 * zufall(k + j * 7 + a); s.push(fl([P(x, y, zz), P(x + 27, y, zz), P(x + 27, y + h, zz), P(x, y + h, zz)], zufall(k * 3 + j + a) > 0.86 ? INK : WEISS, zz, 3)); } }
    if (i === 2) for (const [a, b] of [[-410, -240], [240, 410]]) { const zz = z + 260; s.push(kasten(a, b, 430, zz, zz + 220, R, 0, INK)); if (zz - KZ > 60) for (let j = 0; j < 7; j++) { const y = 50 + j * 52; s.push(li([P(a + 24, y, zz), P(b - 70, y, zz)], zz, 4, WEISS)); s.push(li([P(b - 40, y, zz), P(b - 40, y + 1, zz)], zz, (Math.floor(f / 11) + j * 3 + (a > 0 ? 1 : 0)) % 4 ? 5 : 13, WEISS)); } }
    if (i === 3) { s.push(kasten(220, 420, 120, q, q + 190, R)); if (q - KZ > 60) { const t = pr(320, 120, q + 50); s.push(bei(t[0], t[1], form("M-46,0V-54H46V0Z", WEISS, 5) + strich("M-62,-34H-46M46,-34H62", 7) + form(`M-50,${-58 - 5 * Math.abs(Math.sin(f * 0.5))}h100v-8h-100Z`, INK, 4), ` scale(${r1(100 * t[2] / 1.2) / 100})`)); s.push(kasten(-410, -260, 300, q + 10, q + 170, R)); s.push(li([P(-400, 180, q + 10), P(-270, 180, q + 10)], q, 4) + li([P(-284, 200, q + 10), P(-284, 240, q + 10)], q, 7)); } }
    if (i === 4) { for (const [x, y, d] of [[-330, 0, 70], [-250, 0, 10], [-300, 88, 40]]) s.push(kasten(x - 62, x + 40, y + 86, q + d, q + d + 90, R, y)); if (q - KZ > 60) { const t = pr(320, 0, q + 40); s.push(bei(t[0], t[1], form("M-56,0C-70,-60 -70,-110 -56,-170H56C70,-110 70,-60 56,0Z", WEISS, 5) + strich("M-66,-46H66M-66,-124H66", 5), ` scale(${r1(100 * t[2] / 1.15) / 100})`)); } }
    return s.join(""); };
  return film("p113f", 250, function (f, R, S) {
    const ENDE = ZIMMER * T, GZ0 = 330, u = fahrt(f, AB, AN - AB, 0.12), gz = mische(GZ0, ENDE + 430, u);
    /* erst die Zahl im Bericht, dann hinter der Figur her, zuletzt zum Fluss */
    KZ = f < AB ? 0 : mische(0, ENDE + 60, fahrt(f, AB, AN - AB + 14, 0.14)); KY = bahn(f, 215, [AN - 22, 34, 168]); KX = 40 * Math.sin(u * 9) * (1 - u); MY = 500;
    const nah = 1 - sanft(lin(f, 18, 22)), end = sanft(lin(f, AN + 4, 34)); let s = "";
    /* hinter dem letzten Raum: der Fluss */
    const zf = ENDE + 60, a0 = P(0, 0, ENDE);
    { const Z = ENDE, m = pr(0, 0, Z + 340)[2]; s += eck([P(-2600, 0, Z), P(2600, 0, Z), P(2600, 0, Z + 520), P(-2600, 0, Z + 520)], WEISS, 5); }
    /* Zeichnung des Flusses in Weltmaßen */
    { const Z = ENDE + 560, q = (x, y, z) => P(x, y, z), uf = [[-1900, 0, Z - 70], [-700, 0, Z - 104], [-100, 0, Z - 78], [500, 0, Z - 108], [1900, 0, Z - 80]], hint = [[1900, 0, Z + 640], [900, 0, Z + 380], [100, 0, Z + 620], [-600, 0, Z + 400], [-1300, 0, Z + 640], [-1900, 0, Z + 420]];
      const o = P(0, 0, Z + 400)[1], un = P(0, 0, Z - 250)[1];
      s += `<clipPath id="p113ff"><path d="${kurve(uf.map(p => P(...p)))}L${kurve(hint.map(p => P(...p))).slice(1)}Z"/></clipPath>` + `<path d="${kurve(uf.map(p => P(...p)))}L${kurve(hint.map(p => P(...p))).slice(1)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><g clip-path="url(#p113ff)">` + Array.from({ length: 11 }, (_, i) => { const z = Z - 84 + i * 52 + i * i * 1.6, pts = []; for (let x = -1500; x <= 1500; x += 100) pts.push(P(x + (f * 1.6 + i * 37) % 200, 5 * Math.sin(x * 0.021 + i * 1.7), z)); return strich(kurve(pts), 2.2 + 1.6 * (1 - i / 9)); }).join("") + "</g>";
      for (const [x, g] of [[-420, 1.1], [380, 0.95], [760, 1.2], [-900, 1.2]]) { const t = pr(x, 0, Z + 690); s += bei(t[0], t[1], strich("M0,0V-90", 11) + rundform([[-62, -110], [-48, -176], [0, -206], [50, -178], [64, -112], [0, -86]], x === 380 ? R : WEISS, 5), ` scale(${r1(100 * t[2] * g) / 100})`); }
      /* die Person mit den Gummistiefeln und der Messlatte */
      const t = pr(-150, 0, Z), g = G3 * t[2], X = t[0], Y = t[1], da = f >= AN + 12, W0 = { wer: "strohhut", x: X, y: Y + 4 * g, g, blick: 24, saat: 4, lid: MENSCH.lid(f, 4), ...miene(f, [[0, "ruhig"], [AN + 14, "staunt"], [AN + 32, "froh"]]), arme: [{ zu: [X - 30 * g, Y - 46 * g], hand: "greif", haelt: true }, f > AN + 26 ? greif([X + 27 * g, Y - 86 * g + 5 * g * Math.sin(f * 0.45)], sanft(lin(f, AN + 26, 9)), { hand: "offen" }) : {}] };
      const latte = kiste(X - 34 * g, Y - 96 * g, 8 * g, 112 * g, WEISS, 5) + [0, 1, 2, 3, 4].map(i => ohne(X - 34 * g, Y - 92 * g + i * 20 * g, 8 * g, 10 * g, INK)).join("");
      if (KZ > ENDE - 1400 || true) { const st = stelle({ ...W0, strich: 5 * klemme(Math.pow(g / 4, 0.5), 0.35, 1.2) }); s += `<g>${latte}${st.svg}</g>` + [-1, 1].map(q => form(`M${X + (q * 7.5 - 6) * g},${Y - 17 * g}H${X + (q * 7.5 + 6) * g}V${Y + 3 * g}H${X + (q * 7.5 - 6 - (q < 0 ? 5 : 3)) * g}V${Y - 3 * g}H${X + (q * 7.5 - 6) * g}Z`, INK, 4) + strich(`M${X + (q * 7.5 - 4) * g},${Y - 12.5 * g}h${8 * g}`, 3.5, WEISS)).join("");
        s += [-16, 16].map(q => `<path d="M${r1(X + (q - 12) * g)},${r1(Y + 4 * g)}q${r1(12 * g)},${r1((4 + Math.sin(f * 0.2)) * g)} ${r1(24 * g)},0" fill="none" stroke="${INK}" stroke-width="4"/>`).join("") + `<circle cx="${r1(X - 30 * g)}" cy="${r1(Y - 24 * g)}" r="${r1(6 * g)}" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(klemme(g, 1.5, 4.5))}"/>`; }
      S.ziel = [-150 - 30 * G3, 24 * G3, Z]; }
    /* Räume von hinten nach vorn; Figur dazwischen */
    const gang = u > 0 && u < 1, FIG = () => { const t = pr(mische(74, 196, sanft(lin(gz, ENDE - 60, 440))), 0, gz), g = G3 * t[2], X = t[0], Y = t[1]; if (gz - KZ < 60) return ""; const ph = f * 0.62, hb = q => Math.max(0, Math.sin(ph + q * Math.PI)), da = f >= AN - 2; let a = { wer: "dutt", x: X, y: Y, g, blick: da ? mische(180, 262, sanft(lin(f, AN, 14))) : 184, saat: 2, strich: 5 * klemme(Math.pow(g / 4, 0.5), 0.5, 1.25), arme: [{}, { zu: [X - 14 * g, Y - 42 * g + (gang ? 5 * g * Math.sin(ph * 2) : 0)], hand: "greif" }] };
      Object.assign(a, miene(f, [[0, "ruhig"], [AN + 8, "staunt"], [AN + 36, "froh"]])); if (gang) { a.huefte = [0, 1.2 * Math.abs(Math.sin(ph))]; a.beine = [0, 1].map(i => ({ fuss: [X + (i ? 7.5 : -7.5) * g, Y - 10 * hb(i) * g], winkel: 0 })); } else a.beine = fussstand(X, Y, g, a.blick);
      return stelle(a).svg; };
    /* Faden am Boden: von der Zahl bis zur Person */
    const fadenP = []; { for (let z = GZ0 - 60; z <= ENDE + 40; z += 62) fadenP.push([26 * Math.sin(z / 150), 1.5, z]); const Zw = S.ziel; for (let i = 1; i <= 6; i++) fadenP.push([mische(fadenP[fadenP.length - 1][0], Zw[0], i / 6), mische(0, Zw[1], (i / 6) ** 1.6), mische(ENDE + 40, Zw[2], i / 6)]); }
    const stueck = (z0, z1) => { const p = fadenP.filter(q => q[2] >= z0 - 63 && q[2] <= z1 + 63 && q[2] - KZ > 50); return p.length > 1 ? `<path d="${kurve(p.map(q => P(...q)))}" fill="none" stroke="${INK}" stroke-width="${r1(w((z0 + z1) / 2, 7))}" stroke-linecap="round"/>` : ""; };
    s += stueck(ENDE, ENDE + 700);
    let gemalt = false; if (gz >= ENDE) { s += FIG(); gemalt = true; }
    for (let i = ZIMMER - 1; i >= 0; i--) { const z0 = i * T, z1 = z0 + T; if (z1 - KZ < 30) continue;
      const zn = Math.max(z0, KZ + 16);
      s += wand(z1, R, i);
      /* Seitenwände, Boden, Decke */
      s += eck([P(-BR, 0, zn), P(-BR, HO, zn), P(-BR, HO, z1), P(-BR, 0, z1)], i % 2 ? WEISS : R, 0.1) + eck([P(BR, 0, zn), P(BR, HO, zn), P(BR, HO, z1), P(BR, 0, z1)], i % 2 ? WEISS : R, 0.1) + eck([P(-BR, 0, zn), P(BR, 0, zn), P(BR, 0, z1), P(-BR, 0, z1)], WEISS, 0.1) + eck([P(-BR, HO, zn), P(BR, HO, zn), P(BR, HO, z1), P(-BR, HO, z1)], PAPIER, 0.1);
      s += [[-BR, 0], [BR, 0], [BR, HO], [-BR, HO]].map(([x, y]) => li([P(x, y, zn), P(x, y, z1)], Math.max(z0, KZ + 60), 5)).join("");
      s += stueck(z0, z1); const fig = !gemalt && gz >= z0;
      s += raum(i, z0, R, f); if (fig) { s += FIG(); gemalt = true; } }
    /* Bericht ganz vorn: die Zahl, an der der Faden hängt */
    const weg_ = sanft(lin(f, AB - 8, 20)); if (weg_ < 1) { const bx = 960, by = 560 + 760 * weg_, z = 1.0; S.hand ||= handZeichnen({ x: 0, y: 0, g: 0.62, haltung: "greift", ansicht: "flaeche", links: true, dreh: 24, arm: 1500, an: "daumen", vor: ["daumen"], strich: 7 });
      const blatt = kiste(-300, -390, 600, 800, WEISS, 7) + strich("M-240,-320H60M-240,-270H200M-240,190H220M-240,240H160M-240,290H200", 7) + kiste(-240, -210, 480, 330, R, 5) + ZAHL.map(d => strich(d, 26)).join("");
      s += gedreht(bx, by, -4 + 2 * Math.sin(f * 0.07), blatt + `<circle cx="10" cy="86" r="14" fill="${INK}"/>` + strich(`M10,86C30,180 -60,${260} 0,460`, 7)) + bei(bx + 262, by + 250, S.hand.ganz); }
    return s;
  });
})();
{ // welche Zahl gilt, entscheidet die Fassung je Bild
  const { baue, zeige } = p113faden;
  Object.assign(p113faden, { varianten: { dreizehn: "Zahl 13", siebenundvierzig: "Zahl 47" }, baue(svg, v) { this.zahl = ZAHLEN[v] || ZAHLEN.dreizehn; baue.call(this, svg, v); }, zeige(f) { ZAHL = this.zahl; zeige.call(this, f); } });
}
/* ---- 1134 Offene Hand am Apfelkorb ---------------------------------------- */
const p113apfel = (() => {
  const X = 960, Y = 930, G = 4.4, V = [[4, 1], [48, -1]], MALT = 100, FERTIG = 136, GRIFF = 152, LEER = 206;
  const apfel = (x, y, r = 34, p, w = 0) => gedreht(x, y, w, form(`M0,${-r * 0.62}C${-r * 0.3},${-r * 1.05} ${-r * 1.1},${-r} ${-r * 1.08},${-r * 0.05}C${-r * 1.05},${r * 0.75} ${-r * 0.45},${r * 1.12} 0,${r * 0.88}C${r * 0.45},${r * 1.12} ${r * 1.05},${r * 0.75} ${r * 1.08},${-r * 0.05}C${r * 1.1},${-r} ${r * 0.3},${-r * 1.05} 0,${-r * 0.62}Z`, WEISS, 5) + strich(`M0,${-r * 0.62}q2,${-r * 0.4} ${r * 0.28},${-r * 0.62}`, 5) + (p ? GESICHT.miene(0, -2, r / 48, p, { ab: 26, mund: 38, w: 3 * Q, r: 19 }) : ""));
  /* offene Hand als Zeichen: ein Zug, der gemalt wird */
  const HAND = [[-34, 66], [-40, 26], [-74, -6], [-66, -26], [-42, -12], [-46, -62], [-32, -72], [-22, -58], [-18, -16], [-12, -82], [2, -92], [14, -80], [14, -18], [24, -74], [38, -80], [46, -66], [40, -10], [54, -46], [68, -48], [72, -34], [56, 26], [40, 66], [-34, 66]];
  const FEIN = (() => { const q = i => HAND[klemme(i, 0, HAND.length - 1)], r = []; for (let i = 0; i < HAND.length - 1; i++) for (let j = 0; j < 4; j++) { const w = j / 4, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; r.push([0, 1].map(h => 0.5 * (2 * b[h] + (c[h] - a[h]) * w + (2 * a[h] - 5 * b[h] + 4 * c[h] - d[h]) * w * w + (3 * b[h] - a[h] - 3 * c[h] + d[h]) * w ** 3))); } r.push(HAND[HAND.length - 1]); return r; })();
  /* Äpfel im Korb: hinten, Mitte, vorn */
  const APFEL = [[-96, -196], [-30, -214], [40, -210], [104, -192], [-132, -160], [-64, -166], [6, -176], [74, -166], [138, -156]].map(([x, y], i) => [x, y, i]);
  /* greifende Hände: woher (Winkel des Arms), welcher Apfel, wann */
  const HOL = [[8, -118, 0], [4, 118, 4], [3, 34, 9], [0, -46, 13], [7, 74, 18], [1, 10, 23], [5, -84, 27], [2, 58, 32], [6, 0, 38]];
  const mime = GESICHT.mime(["ruhig", { by: -0.2 }], [[14, 6, ["froh", { bx: -0.9, by: -0.5 }]], [30, 8, { bx: 0.6 }], [40, 6, ["traurig", { bx: 0.9 }]], [56, 6, ["froh", { bx: 0.9, by: -0.5 }]], [74, 8, { bx: -0.6 }], [84, 6, ["traurig", { bx: -0.9 }]], [MALT + 2, 6, ["skeptisch", { bx: 0, by: 1 }]], [FERTIG + 2, 6, ["froh", { by: -0.8 }]], [GRIFF + 8, 5, ["lacht"]]], 4);
  return film("p113a", 250, function (f, R, S) {
    const [cx, cy, k] = lauf(f, [[0, [960, 560, 1]], [90, [960, 570, 1.04]], [MALT + 12, [960, 740, 1.72]], [FERTIG + 4, [960, 720, 1.76]], [LEER - 4, [960, 690, 1.7]], [240, [960, 600, 1.12]]]); sicht(k);
    let s = steg(150, 1770, 860, 1010, 60, 24);
    /* Zaun */
    const z0 = 300, z1 = 1620; s += kiste(z0 - 20, 560, z1 - z0 + 40, 26, WEISS, 5) + kiste(z0 - 20, 760, z1 - z0 + 40, 26, WEISS, 5); for (let x = z0; x <= z1 - 50; x += 88) s += form(`M${x},872V500L${x + 26},462L${x + 52},500V872Z`, WEISS, 5);
    s += bei(1500, 480, strich("M0,60V-40", 11) + rundform([[-92, -50], [-76, -160], [0, -206], [80, -164], [96, -54], [0, -10]], R, 5)).replace(/^/, "");
    /* zwei gehen zögernd vorbei */
    const HAND0 = []; let leute = "";
    V.forEach(([ab, r], i) => { const n = f - ab; if (n < 0 || n > 52) return; const Xs = r > 0 ? 40 : 1880, Xm = X - r * 268, Xe = r > 0 ? 2080 : -160, b0 = r > 0 ? 90 : 270;
      const a = spiel(f, { wer: ["langer-bart", "kopftuch-gemustert"][i], x: r > 0 ? -140 : 2060, y: Y + 34, g: G, blick: b0, saat: 3 + i, arme: HAENGT }, [[ab, "geh", Xm, { dauer: 19 }], [ab + 33, "geh", Xe, { dauer: 19, lauf: true }]]);
      Object.assign(a, miene(f, [[0, "ruhig"], [ab + 16, "staunt"], [ab + 24, "ratlos"], [ab + 31, "ernst"]])); const u = sanft(lin(f, ab + 15, 6)) * (1 - sanft(lin(f, ab + 25, 5))); if (u > 0) { const q = r > 0 ? [{}, greif([Xm + 30 * G, Y - 54 * G + 3 * Math.sin(f * 1.6)], u, { hand: "offen" })] : [greif([Xm - 30 * G, Y - 54 * G + 3 * Math.sin(f * 1.6)], u, { hand: "offen" }), {}]; a.arme = q; } if (n > 23 && n < 33) a.seh = [n < 28 ? -0.9 * r : 0.9, 0]; leute += stelle(a).svg; });
    /* Korb mit Äpfeln */
    const geholt = i => { const h = HOL.find(q => q[0] === i); return f >= GRIFF + h[2] + 5; }, ruck = HOL.reduce((a, h) => a + feder(f - GRIFF - h[2] - 5, h[1] > 0 ? 3 : -3, 1, 4), 0);
    const korb = innen => { let q = form("M-178,-142C-178,-118 178,-118 178,-142C178,-166 -178,-166 -178,-142Z", INK, 5) + innen + form("M-182,-142C-176,-114 176,-114 182,-142L142,-8Q0,10 -142,-8Z", WEISS, 6); q += strich([-1, 0].map(j => `M${-164 + (j + 1) * 12},${-96 + (j + 1) * 48}Q0,${-66 + (j + 1) * 48} ${164 - (j + 1) * 12},${-96 + (j + 1) * 48}`).join("") + [-150, -118, 118, 150].map(x => `M${x},${-122}L${x * 0.8},-12`).join(""), 4); return q + form("M-96,-112Q0,-98 96,-112L88,-8Q0,2 -88,-8Z", WEISS, 5); };
    const p = mime(f), a1 = APFEL.filter(q => !geholt(q[2])).map(([x, y, i]) => apfel(x, y - (i === 6 && f > FERTIG && f < GRIFF + 30 ? 10 * Math.abs(Math.sin(f * 0.35)) : 0), 35, i === 6 ? p : null, [0, -14, 10, 20, -20, 6, 0, -8, 14][i])).join("");
    const gemalt = sanft(lin(f, MALT + 8, FERTIG - MALT - 10)), spitze = FEIN[Math.min(FEIN.length - 1, Math.max(0, Math.round((FEIN.length - 1) * gemalt)))];
    let zeichen = gemalt > 0 ? bei(0, -56, `<g transform="scale(0.52)">${gemalt >= 1 ? `<path d="${kurve(FEIN)}Z" fill="${GRUEN}"/>` : ""}${`<path d="${kurve(FEIN.slice(0, Math.max(2, Math.ceil(FEIN.length * gemalt))))}" fill="none" stroke="${INK}" stroke-width="${r1(14 * Q)}" stroke-linecap="round" stroke-linejoin="round"/>`}</g>`) : "";
    s += leute.length && f < 60 ? "" : ""; s += gedreht(X, Y, ruck, korb(a1) + zeichen); s += leute;
    /* Jemand malt die Hand */
    if (f >= MALT - 12 && f < GRIFF + 6) { const M = { wer: "strohhut", x: 1232, y: Y + 10, g: G, blick: 270, saat: 6, arme: HAENGT }; let a = spiel(f, { ...M, x: 2080 }, [[MALT - 12, "geh", 1232, { dauer: 17 }], [FERTIG + 2, 6, { blick: 90 }], [FERTIG + 7, "geh", 2100, { dauer: 22 }]]); const duck = sanft(lin(f, MALT + 4, 7)) * (1 - sanft(lin(f, FERTIG - 3, 7)));
      Object.assign(a, miene(f, [[0, "ruhig"], [MALT + 8, "muehe"], [FERTIG - 4, "froh"]])); const sp = [X + spitze[0] * 0.52, Y - 56 + spitze[1] * 0.52], h = [sp[0] + 78, sp[1] - 46];
      if (duck > 0) { Object.assign(a, { lehne: 30 * duck, huefte: [4 * duck, 14 * duck], arme: [greif(h, duck, { hand: "greif", haelt: true, lage: "vorn" }), {}] }); const w = Math.atan2(sp[1] - h[1], sp[0] - h[0]) * 180 / Math.PI; s += stelle({ ...a, vorn: duck > 0.9 ? gedreht(h[0], h[1], w, kiste(-40, -6, 92, 12, WEISS, 4.5) + kiste(52, -8, 14, 16, INK, 3) + form("M66,-10Q84,-12 92,0Q84,12 66,10Z", INK, 3)) : "" }).svg; } else s += stelle(a).svg; }
    /* Hände von allen Seiten */
    if (f >= GRIFF - 8 && f < LEER + 8) { S.offen ||= [false, true].map(l => handZeichnen({ x: 0, y: 0, g: 0.2, haltung: "offen", ansicht: "ruecken", links: l, dreh: 0, arm: 5600, an: "mitte", strich: 4 }).ganz); S.greift ||= [false, true].map(l => handZeichnen({ x: 0, y: 0, g: 0.2, haltung: "faust", ansicht: "ruecken", links: l, dreh: 0, arm: 5600, an: "mitte", strich: 4 }).ganz);
      HOL.forEach(([i, w, t]) => { const ab = GRIFF + t, u = f < ab + 5 ? sanft(lin(f, ab - 8, 12)) : 1 - Math.pow(lin(f, ab + 5, 11), 1.6); if (u <= 0) return; const rad = (w - 90) * Math.PI / 180, [ax, ay] = APFEL[i], d = 60 + 760 * (1 - u), px = X + ax + Math.cos(rad) * (d - 60), py = Y + ay - 30 + Math.sin(rad) * (d - 60), hat = f >= ab + 5; s += (hat ? "" : "") + gedreht(px, py, w + 180, S[hat ? "greift" : "offen"][w > 0 ? 0 : 1]) + (hat ? apfel(px + Math.cos(rad) * -30, py + Math.sin(rad) * -30 + 6, 35, i === 6 ? GESICHT.mimik("lacht") : null) : ""); }); }
    /* zuletzt schaut noch einer in den leeren Korb */
    if (f >= LEER - 6) { let a = spiel(f, { wer: "langer-bart", x: -40, y: Y + 34, g: G, blick: 90, saat: 3, arme: HAENGT }, [[LEER - 6, "geh", 648, { dauer: 24 }]]); Object.assign(a, miene(f, [[0, "froh"], [LEER + 20, "sorge"]])); const u = sanft(lin(f, LEER + 14, 8)); if (u > 0) { a.lehne = 10 * u; a.seh = [0.8, 0.7]; a.arme = [{}, greif([782, Y - 168], u, { hand: "offen" })]; } s += stelle(a).svg; }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1135 Werkzeug mit Karabiner ------------------------------------------ */
const p113karabiner = (() => {
  const G = 21, FY = 1420, GUERTEL = 33.5, X = [560, 960, 1330], HY = 330, AB = 14, A1 = 54, B1 = 112, HALT = 156, BISS = 184, SPRUNG = 194, SITZ = 206, BX = 1770;
  /* mehrere Teile mit einem gemeinsamen Umriss */
  const teile = (d, w = 6, fill = WEISS) => d.map(q => `<path d="${q}" fill="${fill}" stroke="${INK}" stroke-width="${r1(2 * w * Q)}" stroke-linejoin="round"/>`).join("") + d.map(q => `<path d="${q}" fill="${fill}"/>`).join("");
  const kreis = (x, y, r) => `M${x - r},${y}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z`;
  /* Haken der Wand, (0, 0) liegt im Haken */
  const haken = strich("M0,-58V-6Q0,14 -18,12", 12);
  const karabiner = auf => { const d = "M-30,-34V44C-30,84 30,84 30,44V-34C30,-76 -30,-76 -30,-34Z"; return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(18 + 12 * Q)}"/><path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="18"/>` + gedreht(30, 40, -34 * auf, strich("M0,0V-70", 26) + strich("M0,-4V-66", 13, WEISS) + strich("M-9,-34H9", 4)); };
  /* Schraubenschlüssel: hängt mit dem Karabiner, (0, 0) oben im Karabiner */
  const schluessel = (p, auf, R) => { const o = 118; return teile([kreis(0, o, 50), `M-27,${o + 30}H27V${o + 210}H-27Z`, `M-44,${o + 412}L-96,${o + 372}A128,128 0 1 1 96,${o + 372}L44,${o + 412}V${o + 334}Q0,${o + 304} -44,${o + 334}Z`]) + `<circle cx="0" cy="${o}" r="25" fill="${PAPIER}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>` + strich(`M-9,${o + 66}V${o + 150}`, 3.5) + karabiner(auf) + strich(`M-27,${o - 34}L27,${o - 34}`, 0.01) + GESICHT.miene(0, o + 232, 1.32, p, { ab: 38, mund: 48, w: 5 * Q }); };
  const preis = (w, n) => gedreht(0, 0, w, strich("M0,0V54", 4) + form("M-46,82L-22,54H22L46,82V196H-46Z", WEISS, 5) + ring(0, 74, 6, INK, 0) + strich("M-30,104V148M-18,104V148M-4,104V148M6,104V148M20,104V148M30,104V148", 5) + strich(n ? "M-14,162H12L-4,186" : "M14,162H-8V172Q14,168 12,180Q8,190 -12,185", 5));
  const hell = s => s.replace(new RegExp(`stroke="${INK}"`, "g"), `stroke="${WEISS}"`);
  const hammer = (p, w) => form("M-30,70L-24,470Q0,486 24,470L30,70Z", WEISS, 6) + strich("M-8,190V330M8,230V300", 3.5) + form("M-150,-4H92Q150,-4 160,74Q128,66 104,96H-150Z", INK, 5) + strich("M-120,-4V96", 4, WEISS) + hell(GESICHT.miene(-6, 34, 0.95, p, { ab: 34, mund: 38, w: 5 * Q })) + bei(-26, 300, preis(w - 4, 0));
  /* Zange: der Schnabel zeigt nach unten, (0, 0) am Gelenk; auf 0 bis 1 */
  const zange = (p, auf, w) => { const griff = s => `<g transform="rotate(${s * -7 * auf})">` + GESICHT.rohr(`M${s * 26},-40C${s * 104},-130 ${s * 72},-250 ${s * 44},-330`, 46, 6 * Q, INK).replace(/x/g, "x") + "</g>", backe = s => `<g transform="rotate(${s * -15 * auf})">` + form(`M${s * 2},10L${s * 66},30Q${s * 74},110 ${s * 24},182H${s * 2}Z`, WEISS, 6) + strich(`M${s * 3},104h${s * 16}M${s * 3},124h${s * 14}M${s * 3},144h${s * 12}`, 4) + "</g>"; return griff(-1) + griff(1) + backe(-1) + backe(1) + ring(0, 0, 76, WEISS, 6) + `<g transform="rotate(${r1(w)})">` + GESICHT.miene(0, -12, 1.2, { ...p, mb: 0 }, { ab: 34, w: 5 * Q }) + "</g>"; };
  const mS = GESICHT.mime(["ruhig", { by: -0.2 }], [[8, 6, ["froh", { bx: -0.9, by: 0.1 }]], [A1 - 4, 4, ["staunt", { bx: 0.2 }]], [A1 + 10, 6, ["lacht"]], [A1 + 28, 6, ["froh", { bx: 0.9 }]], [B1 - 4, 4, ["staunt", { bx: 0.6 }]], [B1 + 10, 6, ["lacht"]], [HALT - 8, 6, ["froh", { bx: -1, by: -0.2 }]], [BISS + 2, 5, ["staunt", { bx: -1 }]], [SITZ + 4, 6, ["lacht"]]], 2);
  const mH = GESICHT.mime(["muede"], [[AB + 14, 6, ["skeptisch", { bx: -0.9 }]], [A1, 6, ["skeptisch", { bx: 0.9 }]], [A1 + 20, 8, ["traurig", { bx: 1 }]], [HALT - 4, 6, ["skeptisch", { bx: 1 }]], [BISS + 2, 5, ["staunt", { bx: 1 }]], [SITZ + 10, 7, ["grimmig", { bx: -0.2, by: 0.9 }]]], 5);
  const mZ = GESICHT.mime(["ruhig", { bx: -0.6 }], [[A1 - 2, 5, ["staunt", { bx: -0.7 }]], [A1 + 18, 8, ["traurig", { bx: 1 }]], [HALT - 6, 6, ["skeptisch", { bx: 1 }]], [HALT + 6, 6, ["grimmig", { bx: 0.4, by: 1 }]], [BISS + 3, 4, ["froh", { bx: 1, by: 0 }]], [SITZ, 5, ["selig"]]], 9);
  return film("p113k", 250, function (f, R) {
    const kopf = { g: G, saat: 3, arme: HAENGT };
    const A = f >= AB && f < 150 ? spiel(f, { ...kopf, wer: "kurz", x: -760, y: FY, blick: 90 }, [[AB, "geh", 4200, { dauer: 124 }]]) : null;
    const B = f >= B1 - 44 ? spiel(f, { ...kopf, wer: "kurz", x: 4300, y: FY, blick: 270, saat: 6 }, [[B1 - 44, "geh", BX, { dauer: HALT - B1 + 44 }]]) : null;
    const band = (a, s) => { const h = a.huefte || [0, 0], x = d => a.x + (h[0] + d) * G, y = d => FY + (h[1] - GUERTEL + d) * G; return { an: [x(s * 8.4), y(2.2)], svg: `<path d="M${r1(x(-14.4))},${r1(y(-2.4))}Q${r1(x(0))},${r1(y(0.6))} ${r1(x(14.8))},${r1(y(-2.4))}V${r1(y(1.8))}Q${r1(x(0))},${r1(y(4.8))} ${r1(x(-14.4))},${r1(y(1.8))}Z" fill="${INK}"/>` + form(`M${r1(x(s * 8.4) - 24)},${r1(y(-1.7))}h48v${3.6 * G}h-48Z`, WEISS, 6) + form(`M${r1(x(s * 13.6) - 21)},${r1(y(-2.4))}h42v${3.9 * G}h-42Z`, WEISS, 6) }; };
    const bA = A && band(A, 1), bB = B && band(B, -1);
    /* Ort des Schlüssels: Haken, Gürtel A, Gürtel B */
    const oben = [0, 52], H0 = [X[1], HY + oben[1]], u1 = lin(f, A1, 9), u2 = lin(f, B1, 9); let q = H0, w = feder(f, 3, 0.3, 20), auf = 0;
    const wurf = (a, b, u, h) => [mische(a[0], b[0], u), mische(a[1], b[1], u) - h * 4 * u * (1 - u)], anG = b => [b.an[0], b.an[1] + 44];
    if (u1 > 0) q = u1 < 1 ? wurf(H0, anG(bA), u1, 120) : bA ? anG(bA) : q; if (u2 > 0) q = u2 < 1 && bA ? wurf(anG(bA), anG(bB), u2, 170) : anG(bB);
    if (u1 > 0 && u1 < 1) w = -26 * Math.sin(Math.PI * u1); else if (u1 >= 1 && f < B1) w = 11 * Math.sin((f - A1 - 9) * 0.33) + 5; else if (u2 > 0 && u2 < 1) w = 30 * Math.sin(Math.PI * u2); else if (u2 >= 1) w = f < HALT ? -11 * Math.sin((f - B1 - 9) * 0.33) - 4 : feder(f - HALT + 6, -12, 0.36, 14) + feder(f - SITZ, 7, 0.6, 9);
    auf = Math.max(f > A1 - 8 && f < A1 + 9 ? 1 : 0, f > B1 - 6 && f < B1 + 9 ? 1 : 0);
    const [cx, cy, k] = lauf(f, [[0, [960, 580, 1.12]], [A1 - 4, [960, 580, 1.12]], [A1 + 16, [1700, 800, 1]], [B1 - 14, [3080, 815, 0.98]], [B1 + 6, [3030, 815, 1]], [HALT - 14, [1660, 800, 1]], [HALT + 6, [1370, 770, 1.02]], [238, [1380, 780, 1.06]]]); sicht(k);
    /* Werkstatt: Lochwand, dahinter der Weg */
    let s = kiste(260, 90, 1400, 860, WEISS, 6) + ohne(1624, 93, 33, 854, R) + strich(Array.from({ length: 11 }, (_, i) => Array.from({ length: 7 }, (_, j) => `M${330 + i * 122},${150 + j * 122}h0.1`).join("")).join(""), 11);
    s += kiste(1960, 420, 560, 34, WEISS, 6) + kiste(2010, 250, 130, 170, WEISS, 6) + kiste(2010, 288, 130, 60, INK, 0) + form("M2210,420V300Q2210,270 2240,270V236H2290V270Q2320,270 2320,300V420Z", WEISS, 6) + kiste(2370, 330, 110, 90, WEISS, 6) + strich("M2000,454V520M2480,454V520", 6) + kiste(1990, 700, 500, 420, WEISS, 6) + ohne(2454, 703, 33, 400, R) + strich("M1990,830H2490M2200,765h80M2200,900h80", 5);
    s += kiste(2760, 130, 420, 1000, WEISS, 7) + kiste(2800, 170, 340, 960, INK, 0) + kiste(3420, 220, 420, 360, WEISS, 6) + strich("M3630,220V580M3420,400H3840", 6) + kiste(3400, 580, 460, 26, WEISS, 6);
    /* Hammer mit Preisschild, leerer Haken, Zange */
    s += X.map((x, i) => bei(x, HY, haken)).join("");
    const wind = feder(f - A1 - 2, 9, 0.35, 16) + feder(f - HALT + 4, -6, 0.4, 14);
    s += gedreht(X[0], HY, wind * 0.3, bei(0, 6, hammer(mH(f), wind)));
    const Z0 = [X[2], HY + 316], kn = f >= HALT + 8 && f < BISS ? 0.5 + 0.5 * Math.sin((f - HALT - 8) * 0.75) : 0, su = lin(f, SPRUNG, SITZ - SPRUNG);
    const schild = f < BISS ? gedreht(Z0[0] + 22, Z0[1] + 128, wind + kn * 6, preis(0, 1)) : "", zu = f >= HALT + 6 && f < BISS ? kn : 0;
    const zangeW = su <= 0 ? wind * 0.4 : mische(0, -118, sanft(su)) + feder(f - SITZ, 9, 0.7, 8), ziel = bB ? [bB.an[0] - 214, bB.an[1] + 96] : Z0, zp = su <= 0 ? Z0 : wurf(Z0, ziel, su, 150);
    const zangeBild = gedreht(zp[0], zp[1], zangeW, zange(mZ(f), su > 0 && su < 1 ? 1 : su >= 1 ? 0.55 : zu, su > 0 ? -zangeW * 0.86 : 0));
    if (su <= 0) s += zangeBild + schild;
    if (f >= BISS) { const n = f - BISS, y = Math.min(Z0[1] + 128 + 1.9 * n * n, 1500); if (y < 1400) s += gedreht(Z0[0] + 22 - 2 * n, y, 7 * n, preis(0, 1)); }
    /* die Hüften ziehen vorbei */
    const S = bei(q[0], q[1], schluessel(mS(f), auf, R), dreh(w) + " scale(0.86)");
    if (f < A1) s += S;
    if (A) s += stelle({ ...A, ding: bA.svg }).svg; if (B) s += stelle({ ...B, ding: bB.svg }).svg;
    if (f >= A1) s += S; if (su > 0) s += zangeBild;
    if (f >= A1 + 9) s += schlag(f - A1 - 9, q[0], q[1] - 10, 60, 7, 0, PI2, 40, 7); if (f >= B1 + 9) s += schlag(f - B1 - 9, q[0], q[1] - 10, 60, 7, 0, PI2, 40, 7);
    s += schlag(f - BISS, Z0[0] + 14, Z0[1] + 150, 50, 7, 0, PI2, 36, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1136 Zahl in der Wüste ---------------------------------------------- */
const p113wueste = (() => {
  const NX = 960, NY = 850, T1 = 74, T2 = 116, T3 = 154, STOLZ = 176;
  /* Düne: Kamm als Kurve, rechts vom Gipfel Schatten im Raster */
  const duene = (p, gipfel, R) => { const d = kurve(p), l = p[p.length - 1]; let s = `<path d="${d}V1900H${p[0][0]}Z" fill="${WEISS}"/>`; for (const [i, dx, dy] of gipfel) { const [x, y] = p[i], [u, v] = p[i + 1]; s += `<path d="M${x},${y}C${x + 20},${y + dy * 0.4} ${x - dx * 0.5},${y + dy * 0.6} ${x - dx * 0.2},${y + dy}Q${x + dx},${y + dy * 0.8} ${u},${v}Q${mische(x, u, 0.5)},${mische(y, v, 0.42)} ${x},${y}Z" fill="${R}"/>`; } return s + strich(d + (l ? "" : ""), 5); };
  /* die Sieben: weißer Zug mit Tinte; hang 1 lässt den Querbalken (die Schultern) hängen und den Stamm einknicken */
  const sieben = (hang, p, stauch = 0) => {
    const h = 1 - stauch, y = q => q * h, b = 118, a = [[-132 + 4 * hang, y(-372) + 92 * hang], [-60, y(-384) + 40 * hang], [30, y(-384) + 30 * hang], [112 - 6 * hang, y(-380) + 62 * hang]], s = [[72 + 18 * hang, y(-260) + 44 * hang], [6 + 30 * hang, y(-140) + 26 * hang], [-34, 0]];
    const d = kurve(a) + `Q${ecken([[128 + 2 * hang, y(-356) + 92 * hang], s[0]])}` + `C${ecken([[s[0][0] - 20 + 14 * hang, s[0][1] + 50], [s[1][0] + 22, s[1][1] - 40], s[1]])}Q${ecken([[-18 + 30 * hang, -70], s[2]])}`;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${b + r1(5 * Q)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${b - r1(5 * Q)}" stroke-linecap="round" stroke-linejoin="round"/>` + GESICHT.miene(-22, y(-398) + 36 * hang, 0.98, p, { ab: 34, mund: 42, raster: "p113w" });
  };
  const thermometer = (steig, f) => { const o = -330; let s = form(`M-24,${o + 24}Q-24,${o} 0,${o}T24,${o + 24}V-88A46,46 0 1 1 -24,-88Z`, WEISS, 5) + ring(0, -50, 30, GRUEN, 0) + ohne(-8, -70 - 200 * steig, 16, 210 * steig, GRUEN) + `<rect x="-8" y="${o + 24}" width="16" height="${-o - 90}" fill="none" stroke="${INK}" stroke-width="${r1(3 * Q)}"/>` + ring(0, -50, 30, "none", 3); for (let i = 0; i < 11; i++) s += strich(`M24,${-104 - i * 19}h${i % 5 ? 11 : 22}`, 3.5); return s; };
  /* Kalenderblatt an einem Pflock; ringe oben, ein Tag ist umrandet */
  const kalender = w => kiste(-9, -250, 18, 262, WEISS, 5) + gedreht(0, -236, w, kiste(-84, 0, 168, 176, WEISS, 5) + kiste(-84, 0, 168, 40, INK, 5) + [-48, 0, 48].map(x => kiste(x - 5, -12, 10, 26, WEISS, 4)).join("") + Array.from({ length: 12 }, (_, i) => { const x = -54 + (i % 4) * 36, y = 68 + Math.floor(i / 4) * 36; return i === 6 ? ohne(x - 14, y - 14, 28, 28, INK) : ohne(x - 9, y - 9, 18, 18, "url(#p113w)") + kiste(x - 9, y - 9, 18, 18, "none", 3); }).join(""));
  const ortsschild = () => kiste(-10, -300, 20, 312, WEISS, 5) + kiste(-112, -356, 224, 150, INK, 5) + `<rect x="-100" y="-344" width="200" height="126" fill="none" stroke="${WEISS}" stroke-width="${r1(4 * Q)}"/>` + strich("M-74,-236h148M-52,-240V-290H-14V-240M-60,-290L-33,-314L-6,-290M20,-240V-300h40V-240M32,-286h16M32,-268h16", 5, WEISS);
  const busch = (x, y, w, r = 44) => bei(x, y, `<g transform="rotate(${r1(w)})">` + Array.from({ length: 7 }, (_, i) => strich(`M${ecken([[r * Math.cos(i * 0.9), r * Math.sin(i * 0.9)]])}Q${ecken([[r * 0.5 * Math.cos(i * 2.1 + 1), r * 0.5 * Math.sin(i * 2.1 + 1)], [r * Math.cos(i * 0.9 + 2.3), r * Math.sin(i * 0.9 + 2.3)]])}`, 3.5)).join("") + ring(0, 0, r, "none", 3.5) + strich(`M${-r * 0.7},${r * 0.3}Q0,${-r * 0.9} ${r * 0.8},${r * 0.2}M${-r * 0.3},${-r * 0.8}Q${r * 0.2},${r * 0.4} ${r * 0.2},${r * 0.9}`, 3.5) + "</g>");
  const kaktus = (x, y, g) => bei(x, y, `<g transform="scale(${g})">` + form("M-20,6V-150Q-20,-172 0,-172T20,-150V6Z", INK, 4) + form("M-18,-60H-46Q-58,-60 -58,-74V-112Q-58,-124 -47,-124T-36,-112V-84H-18Z", INK, 4) + form("M18,-80H44Q58,-80 58,-94V-126Q58,-138 47,-138T36,-126V-104H18Z", INK, 4) + strich("M-6,-150V-6M7,-150V-6", 3, WEISS) + "</g>");
  const mime = GESICHT.mime(["traurig", { bx: 0, by: 0.7 }], [[30, 6, { bx: 0.9, by: 0.3 }], [44, 8, { bx: -0.9, by: 0.4 }], [60, 8, { bx: 0, by: 0.8 }], [T1 + 1, 3, ["staunt", { bx: -1, by: 0.2 }]], [T1 + 18, 10, ["ruhig", { bx: -1, by: 0.4 }]], [T2 - 14, 6, ["staunt", { bx: 0.9, by: -0.9 }]], [T2 + 2, 8, ["ruhig", { bx: 1, by: 0.5 }]], [T3 - 1, 3, ["staunt", { bx: 1, by: 0.1 }]], [STOLZ, 8, ["froh", { bx: 0, by: 0, mb: 26 }]], [206, 6, { bx: -1, by: 0.7 }], [226, 6, ["selig"]]], 6);
  return film("p113w", 250, function (f, R) {
    const [cx, cy, k] = f < 120 ? zoomt(fahrt(f, 10, 54, 0.45), [1080, 560, 0.56], [NX, 640, 1.34]) : zoomt(fahrt(f, 136, 34, 0.45), [NX, 640, 1.34], [980, 620, 1.12]); sicht(k);
    let s = ring(1590, 250, 74, WEISS, 5) + strahlen(1590, 250, 100, 132, 14, 5, f * 0.008);
    s += duene([[-1100, 640], [-700, 520], [-380, 380], [-60, 560], [260, 610], [700, 540], [1120, 640], [1540, 560], [1900, 430], [2300, 610], [3200, 560]], [[2, 150, 230], [8, 170, 240]], R);
    s += duene([[-1100, 800], [-640, 760], [-160, 640], [180, 760], [560, 790], [1040, 720], [1330, 650], [1740, 790], [2300, 740], [3200, 800]], [[2, 130, 180], [6, 150, 190]], R) + kaktus(330, 778, 1);
    s += duene([[-1100, 1010], [-500, 960], [200, 880], [620, 852], [NX, 846], [1300, 862], [1800, 930], [2500, 1010], [3200, 980]], [], R);
    s += strich("M-300,1060q240,-60 520,-40M420,960q160,-22 300,-8M1180,960q190,0 340,34M900,1050q220,-26 420,0M1700,1090q200,-20 420,20M-60,1190q300,-60 700,-30M1240,1210q300,-40 640,10", 3.5);
    /* erst hängt alles; mit jeder Angabe richtet sie sich ein Stück auf */
    const hang = 1 - 0.26 * haus(lin(f, T1 + 8, 14)) - 0.3 * haus(lin(f, T2 + 6, 14)) - 0.44 * haus(lin(f, STOLZ - 8, 14)) + feder(f - T1 - 18, 0.06, 0.7, 6) + feder(f - T2 - 16, 0.06, 0.7, 6) + feder(f - STOLZ + 1, 0.1, 0.7, 6) + 0.025 * Math.sin(f * 0.09), weht = f > 26 && f < 52 ? 3 * Math.sin((f - 26) * 0.5) : 0;
    /* Thermometer fällt vom Himmel und steckt im Sand */
    const a = (f - T1) + 13, ta = klemme(a / 13) ** 2; const TX = 640, TB = 862;
    if (a > 0) s += gedreht(TX, TB - 1100 * (1 - ta), -4 + feder(f - T1, 9, 0.8, 7), bei(0, 22, thermometer(0.12 + 0.4 * haus(lin(f, T1 + 12, 26)), f))) + (f >= T1 ? `<path d="M${TX - 74},${TB + 34}Q${TX - 50},${TB - 26} ${TX - 20},${TB - 6}T${TX + 34},${TB - 14}Q${TX + 58},${TB - 14} ${TX + 78},${TB + 34}Z" fill="${WEISS}"/>` + strich(`M${TX - 70},${TB + 12}Q${TX - 50},${TB - 22} ${TX - 20},${TB - 4}T${TX + 34},${TB - 12}Q${TX + 54},${TB - 12} ${TX + 70},${TB + 14}`, 4.5) : "");
    s += staub(f - T1, TX, TB, 1.1) ;
    /* Kalenderblatt weht heran und bleibt am Pflock hängen */
    const KX = 1240, KB = 868, pf = haus(lin(f, T2 - 30, 8)), b = f - T2; if (f > T2 - 30) { if (b >= 0) s += bei(KX, KB, kalender(feder(b, 26, 0.5, 9))); else { s += kiste(KX - 9, KB - 250 * pf, 18, 250 * pf + 4, WEISS, 5); const t = klemme((b + 26) / 26); if (b > -26) s += `<g transform="translate(${r1(2100 - (2100 - KX) * Math.sin(t * Math.PI / 2))} ${r1(260 + (KB - 236 - 260) * t * t + 60 * Math.sin(t * 9) * (1 - t))}) rotate(${r1(-50 * Math.sin(t * 7) * (1 - t))}) scale(${r1((0.55 + 0.45 * Math.abs(Math.cos(t * 6.283))) * 100) / 100} 1)">` + kiste(-84, 0, 168, 176, WEISS, 5) + kiste(-84, 0, 168, 40, INK, 5) + "</g>"; } s += `<path d="M${KX - 40},${KB + 26}Q${KX},${KB - 24} ${KX + 40},${KB + 26}Z" fill="${WEISS}"/>` + strich(`M${KX - 36},${KB + 14}Q${KX},${KB - 22} ${KX + 36},${KB + 14}`, 4.5); }
    /* Ortsschild schiebt sich aus dem Sand */
    const OX = 1500, OB = 890, c = f - T3 + 10; if (c > 0) { const u = haus(lin(f, T3 - 10, 16)) + feder(f - T3 - 4, 0.05, 0.8, 6); s += `<clipPath id="p113o"><rect x="${OX - 300}" y="0" width="600" height="${OB + 4}"/></clipPath><g clip-path="url(#p113o)">${gedreht(OX, OB + 380 * (1 - u), 5 - 4 * u, ortsschild())}</g>` + strich(`M${OX - 60},${OB + 14}Q${OX - 34},${OB - 20} ${OX},${OB - 6}T${OX + 62},${OB + 14}`, 4.5) + staub(c - 2, OX, OB, 1.2, 7, 22); }
    s += bei(NX, NY - 52, `<g transform="rotate(${r1(weht - 2 * hang)})">` + sieben(hang, mime(f), -0.05 * sanft(lin(f, STOLZ - 4, 10))) + "</g>") + `<path d="M${NX - 130},${NY + 44}Q${NX - 90},${NY - 8} ${NX - 30},${NY + 2}T${NX + 70},${NY + 44}Z" fill="${WEISS}"/>` + strich(`M${NX - 122},${NY + 22}Q${NX - 90},${NY - 8} ${NX - 30},${NY + 2}T${NX + 62},${NY + 24}`, 4.5);
    /* Steppenroller: erst rempelt er die Zahl an, später hält er vor ihr und rollt zurück */
    const x1 = 2300 - 46 * f; if (x1 > -900 && f < 72) { const h = x1 < NX + 190 && x1 > NX - 230 ? 0 : 1; s += busch(x1, 880 - 70 * Math.abs(Math.sin(f * 0.21)) * h - (h ? 0 : 0), -f * 24); }
    if (f > 184) { const t = f - 184, x = t < 24 ? mische(-60, 500, 1 - (1 - t / 24) ** 2) : t < 36 ? 500 : 500 - 0.55 * (t - 36) ** 2; if (x > -300) s += busch(x, 896 - 30 * Math.abs(Math.sin(t * 0.3)) * (t < 18 ? 1 - t / 18 : 0), (x + 60) * 1.25, 46); }
    if (f > STOLZ - 4) s += schlag(f - STOLZ + 2, NX, NY - 420, 170, 7, -2.7, -0.4, 40, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1137 Satz fliegt aus dem Fenster -------------------------------------- */
const p113satz = (() => {
  const G = 3.5, FY = 900, LOS = 44, RAUS = 58, DA = 100, GROSS = 110, PLATZ = 130, PACK = 134, ZU = 176, WEGAB = 184, DRAUS = 212;
  const flamme = (x, y, k, f, fill = GRUEN, w = 5) => { const z = 3 * Math.sin(f * 0.5), q = 3 * Math.sin(f * 0.5 + 1.6); return bei(x, y, form(`M${z},-46C${8 + q},-22 27,-10 24,12C22,32 10,38 0,38C-10,38 -22,32 -24,12C-25,0 -14,-6 -12,-20C-6,-16 -4,-14 ${-2 + z * 0.4},-10C2,-22 ${z - 2},-34 ${z},-46Z`, fill, w) + form("M1,4C8,14 11,20 9,28C7,34 -7,34 -9,28C-10,20 -4,14 1,4Z", WEISS, w * 0.7), ` scale(${r1(k * 100) / 100})`); };
  const torte = (x, y) => bei(x, y, form("M-104,-8Q-104,16 0,16Q104,16 104,-8", WEISS, 5) + form("M-84,-60H84V-8Q84,4 0,4Q-84,4 -84,-8Z", WEISS, 5) + form("M-84,-66Q-84,-54 -84,-46Q-74,-30 -62,-46Q-50,-24 -34,-44Q-20,-30 -6,-44Q10,-22 26,-44Q40,-30 52,-46Q66,-28 84,-48V-66Q84,-78 0,-78Q-84,-78 -84,-66Z", INK, 4) + form("M-9,-76V-122H9V-76Z", WEISS, 4.5) + strich("M-9,-88L9,-100M-9,-104L9,-116", 3.5) + strich("M0,-122V-134", 4));
  const kugel = (x, y, b, h, spitze) => { const p = Array.from({ length: 40 }, (_, i) => { const a = i * PI2 / 40; return [x + b * Math.cos(a), y + h * Math.sin(a)]; }); return form((spitze ? `M${ecken([p[8]])}L${ecken([spitze])}L${ecken([p[11]])}` : `M${ecken([p[11]])}`) + p.slice(12).concat(p.slice(0, spitze ? 8 : 11)).map(q => "L" + ecken([q])).join("") + "Z", WEISS, 5); };
  /* Dinge der Wohnung, (0, 0) Mitte */
  const DING = {
    uhr: () => ring(0, 0, 44, WEISS, 5) + strich("M0,0V-28M0,0L18,10", 5), bild: () => kiste(-52, -40, 104, 80, WEISS, 5) + strich("M-40,28L-12,-8L8,14L22,0L42,28", 4),
    pflanze: () => strich("M0,10C-6,-20 -34,-30 -40,-56M0,10C0,-26 4,-50 0,-76M0,10C6,-18 30,-26 42,-50", 6) + form("M-30,8H30L22,58H-22Z", INK, 5), lampe: () => strich("M0,-60V150", 7) + form("M-34,150H34", WEISS, 7) + form("M-26,-128H26L46,-58H-46Z", WEISS, 5), kissen: () => rundform([[-50, -30], [0, -24], [50, -30], [44, 0], [50, 30], [0, 24], [-50, 30], [-44, 0]], WEISS, 5), topf: () => form("M-40,-18H40V22Q40,32 28,32H-28Q-40,32 -40,22Z", INK, 5) + strich("M40,-8H84", 9) };
  /* was, wo es stand, wann es fliegt */
  const WARE = [["uhr", 1270, 330, 0], ["bild", 1660, 380, 6], ["pflanze", 1690, 842, 12], ["kissen", 1246, 860, 18], ["topf", 1500, 420, 24]], KX = 1330;
  const koffer = (auf, dick) => (auf > 0 ? form(`M-104,-92L${-104 - 40 * auf},${-92 - 96 * auf}H${104 - 40 * auf}L104,-92Z`, WEISS, 5) : "") + form(`M-108,-88Q${-108 - 26 * dick},-44 -100,0H100Q${108 + 26 * dick},-44 108,-88Q0,${-94 - 26 * dick * (1 - auf)} -108,-88Z`, INK, 5) + strich("M-62,-88V-2M62,-88V-2", 5, WEISS) + (auf > 0 ? "" : strich(`M-28,${-94 - 14 * dick}V${-116 - 14 * dick}H28V${-94 - 14 * dick}`, 9));
  const hausbau = (x0, x1, R, dach, fenster, tuer) => { let s = kiste(x0, 210, x1 - x0, 690, WEISS, 6); s += eck([[x0 - 50, 214], [(x0 + x1) / 2, 60], [x1 + 50, 214]], dach, 6); s += ohne(x0 + 6, 214, x1 - x0 - 12, 22, R);
    const wand = (x, l, t) => (l ? kiste(x - 13, 210, 26, l[0] - 210, INK, 3) + kiste(x - 13, l[1], 26, 900 - l[1], INK, 3) + ohne(x - 9, l[0] + 3, 18, l[1] - l[0] - 6, WEISS) : t ? kiste(x - 13, 210, 26, 280, INK, 3) + ohne(x - 9, 493, 18, 402, WEISS) : kiste(x - 13, 210, 26, 690, INK, 3)); return s + wand(x0, fenster < 0 ? [330, 560] : null) + wand(x1, fenster > 0 ? [330, 560] : null, tuer); };
  return film("p113f", 252, function (f, R) {
    const lu = fahrt(f, RAUS, DA - RAUS, 0.25), [cx, cy, k] = lauf(f, [[0, [470, 590, 1.4]], [LOS, [490, 556, 1.46]], [RAUS + 4, [640, 540, 1.5]], [DA - 6, [1350, 560, 1.6]], [GROSS + 8, [1450, 560, 1.5]], [PLATZ + 8, [1470, 600, 1.55]], [WEGAB - 4, [1500, 600, 1.5]], [DRAUS, [1120, 520, 0.88]], [240, [1110, 520, 0.87]]]); sicht(k);
    let s = NATUR.wolke(1000, 190, 210, { form: 1, strich: 4 * Q });
    s += form("M-110,1010C-60,930 -10,904 60,900H2160C2230,900 2280,930 2330,1010Z", WEISS, 5.5) + strich("M-110,1010V1034H2330V1010", 5.5);
    for (const [x, g] of [[985, 1], [1075, 0.72]]) s += bei(x, 916, strich(`M0,0V${-90 * g}`, 11) + rundform([[-62, -110], [-48, -176], [0, -206], [50, -178], [64, -112], [0, -86]].map(q => [q[0] * g, q[1] * g]), g < 1 ? R : WEISS, 5));
    s += hausbau(110, 840, R, INK, 1, 0) + hausbau(1180, 1790, R, WEISS, -1, 1);
    /* offene Fensterflügel */
    s += eck([[853, 334], [905, 352], [905, 548], [853, 556]], WEISS, 5) + eck([[1167, 334], [1115, 352], [1115, 548], [1167, 556]], WEISS, 5) + strich("M853,445L905,450M1167,445L1115,450", 4);
    /* links: das Gespräch am Tisch */
    s += kiste(200, 300, 90, 120, WEISS, 5) + strich("M212,404L238,360L256,384L278,340", 4);
    let a = spiel(f, { wer: "locken-kurz", x: 268, y: 912, g: G, blick: 84, saat: 2, arme: HAENGT }, [[4, 10, { arme: [{ winkel: [44, 66], hand: "offen" }, { winkel: [58, 50], hand: "offen" }] }], [RAUS, 12, { arme: HAENGT }], [DRAUS - 6, 12, { arme: ZUCKT }]]), b = spiel(f, { wer: "halbglatze", x: 690, y: 912, g: G, blick: 276, saat: 5, arme: HAENGT }, []);
    Object.assign(a, miene(f, [[0, "ruhig"], [6, "froh"], [LOS + 6, "staunt"], [RAUS + 14, "ratlos"]])); Object.assign(b, miene(f, [[0, "ruhig"], [20, "froh"], [LOS + 8, "staunt"], [DRAUS - 10, "ratlos"]])); if (f > LOS) { a.seh = [1, -0.7]; b.seh = f < LOS + 14 ? [-0.7, -0.8] : [0.4, -0.6]; } if (f > DRAUS - 10) { a.seh = [0.5, -1]; b.seh = [-0.5, -1]; }
    s += stelle(a).svg + stelle(b).svg + kiste(378, 730, 204, 18, WEISS, 5) + strich("M480,748V896M440,898H520", 8) + form("M412,694H448V722Q430,736 412,722Z", WEISS, 4.5) + form("M520,694H556V722Q538,736 520,722Z", WEISS, 4.5);
    /* Blase mit Torte, dann ohne Flamme */
    const auf = sanft(lin(f, 8, 10)), W0 = [516, 336], platz = f >= LOS + 8 ? feder(f - LOS - 8, 0.06, 0.8, 5) : 0, zieh_ = lin(f, LOS, 8);
    if (auf > 0) s += `<g transform="translate(320 560) scale(${r1(100 * auf * (1 + platz)) / 100}) translate(-320 -560)">` + kugel(W0[0] - 40, W0[1] + 24, 196, 128, [336, 566]) + torte(W0[0] - 40, W0[1] + 104) + (f < LOS ? flamme(W0[0] - 40, W0[1] - 52, 0.66, f) : "") + "</g>";
    /* der Nachbar packt */
    const klapp = f < PACK - 4 ? 0 : f < ZU ? sanft(lin(f, PACK - 4, 6)) : 1 - fall(f, ZU, 7), dick = WARE.filter(w => f >= PACK + w[3] + 10).length / 5, trag = f >= WEGAB;
    for (const [n, x, y, t] of WARE) { const ab = PACK + t, u = lin(f, ab, 10); if (u >= 1) continue; s += u <= 0 ? bei(x, y, DING[n]()) : gedreht(mische(x, KX, u), mische(y, 800, u) - 260 * u * (1 - u) * 1.6, 300 * u * (x > KX ? -1 : 1), DING[n](), 1 - 0.35 * u); }
    s += bei(1590, 0, kiste(-150, 452, 220, 16, WEISS, 5));
    if (!trag && f > PLATZ - 2) { const e = sanft(lin(f, PLATZ - 2, 6)), sitzt = f >= ZU && f < ZU + 8 ? 0.06 * Math.sin((f - ZU) / 8 * Math.PI) : 0; s += bei(KX, 908 + 0, koffer(klapp, dick), ` scale(${r1(84 * e) / 100} ${r1(84 * e * (1 - sitzt)) / 100})`); }
    let n = spiel(f, { wer: "schnauzer", x: 1520, y: 912, g: G, blick: 282, saat: 7, arme: HAENGT }, [[WEGAB - 10, 6, { blick: 270 }], [WEGAB, "geh", 2010, { dauer: DRAUS - WEGAB, lauf: true }], [DRAUS + 2, 9, { blick: 292 }]]);
    Object.assign(n, miene(f, [[0, "ruhig"], [DA + 2, "ratlos"], [GROSS + 2, "staunt"], [PLATZ - 4, "sorge"], [PACK + 4, "muehe"], [WEGAB, "sorge"]])); if (f < PLATZ) n.seh = [-0.9, -0.5];
    if (f >= DA - 24 && f < DA + 4) n.seh = [-1, -0.2];
    if (f >= GROSS && f < PLATZ + 2) { const u = sanft(lin(f, GROSS + 4, 7)), h = anKopf(n.x, n.y, G, n.blick); n.arme = h.map(q => greif(q.zu, u, { hand: "offen" })); }
    else if (f >= PLATZ + 2 && f < WEGAB) { const w = (i) => { const t = (f - PACK + i * 6) % 12 / 12; return koerperpunkt(n, i ? 14 : -14, 20 + 8 * Math.cos(t * PI2), 62 + 18 * Math.sin(t * PI2)); }, u = sanft(lin(f, PLATZ + 2, 6)), e = sanft(lin(f, ZU - 6, 6)), druck = koerperpunkt(n, 0, 28, 38 - 6 * fall(f, ZU, 6)); n.arme = [0, 1].map(i => greif(punkt(w(i), druck, e), u, { hand: "offen" }, anKopf(n.x, n.y, G, n.blick)[i])); const los = sanft(lin(f, WEGAB - 7, 7)); if (los > 0) n.arme = [0, 1].map(i => ({ von: { zu: druck }, nach: {}, t: los })); n.lehne = (4 + 14 * e) * (1 - los); }
    const griff = f >= WEGAB - 6 ? sanft(lin(f, WEGAB - 6, 6)) : 0;
    if (trag) { const h0 = koerperpunkt(n, 0, f >= DRAUS + 2 ? 14 : 13, 33 + 1.5 * Math.sin(f * 0.9) * (f < DRAUS ? 1 : 0)), am = f < DRAUS + 4; if (am) { n.arme = [greif([h0[0], h0[1]], 1, { hand: "faust", haelt: true }), n.arme[1]]; s += mit(n, h => bei(h0[0] + 14, h0[1] + 108, koffer(0, 1), " scale(0.84)"), "ding").svg; } else { n.arme = [greif([n.x - 27 * G, n.y - 60 * G], sanft(lin(f, DRAUS + 6, 8)), { hand: "offen" }), {}]; s += bei(1872, 934, koffer(0, 1), " scale(0.84)") + stelle(n).svg; } }
    else s += stelle(n).svg;
    /* der Satz allein: erst klein, dann riesig */
    if (f >= LOS && f < PLATZ) { const u1 = sanft(lin(f, LOS, RAUS - LOS)), start = [W0[0] - 40, W0[1] - 52], fen = [700, 420], bis = [1330, 430]; const p = f < RAUS ? [mische(start[0], fen[0], u1), mische(start[1], fen[1], u1) - 40 * Math.sin(Math.PI * u1)] : [mische(fen[0], bis[0], lu), mische(fen[1], bis[1], lu) + 14 * Math.sin((f - RAUS) * 0.26)];
      const g = sanft(lin(f, GROSS, 10)), pl = f > PLATZ - 5 ? lin(f, PLATZ - 5, 5) : 0, r = mische(20 + 38 * sanft(lin(f, LOS, 8)), 172, g) * (1 + 0.12 * pl) + feder(f - GROSS - 10, 7, 0.7, 7), c = [mische(p[0], 1400, g), mische(p[1], 390, g)];
      s += (g > 0 ? ring(1482, 584, 9 * g, WEISS, 4.5) + ring(1466, 560, 14 * g, WEISS, 4.5) : "") + ring(c[0], c[1], r, WEISS, 5) + flamme(c[0], c[1] + 2, mische(0.66, 2.9, g), f, GRUEN, mische(5, 2.4, g));
      if (f >= RAUS && f < DA - 4) s += [0, 1].map(i => strich(`M${c[0] - r - 24 - i * 14},${c[1] - 18 + i * 34}h${-40 - 18 * ((f + i) % 3)}`, 4.5)).join(""); }
    s += schlag(f - LOS - 6, W0[0] + 40, W0[1] - 70, 50, 6, -2.2, 0.6, 26, 5) + schlag(f - PLATZ, 1400, 390, 150, 12, 0, PI2, 50, 6) + schlag(f - ZU - 6, KX, 812, 110, 7, Math.PI, PI2, 30, 5);
    const neu = sanft(lin(f, DRAUS + 9, 9)); if (neu > 0) s += `<g transform="translate(2030 540) scale(${r1(100 * neu) / 100}) translate(-2030 -540)">` + kugel(2060, 420, 104, 92, [2022, 552]) + flamme(2060, 424, 1.35, f) + "</g>";
    if (f > WEGAB && f < DRAUS + 14) s += staub(f - WEGAB - 2, 1560, 912, 0.8) + staub(f - DRAUS + 4, 1960, 922, 0.7);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1138 Stecknadel im See ------------------------------------------------ */
const p113nadel = (() => {
  const G = 2.3, LAND = 46, LOS = 66, DA = 104, HOCH = 122, ZUR = 126, STEG_ = 160, WURF = 178, SITZT = 190, SEE = [640, 712], ZIEL = [1262, 742], BY = 742, B0 = 985, B1 = 742;
  /* Kartenblatt: vier Felder, Knicke mal hoch, mal tief */
  const OBEN = [[262, 338], [620, 314], [978, 338], [1336, 314], [1694, 338]], UNTEN = [[52, 968], [504, 936], [956, 968], [1408, 936], [1860, 968]];
  const see = (g = 1) => MENSCH.rund([[-330, -10], [-270, -112], [-120, -132], [10, -104], [150, -140], [290, -92], [352, 10], [270, 106], [90, 96], [-40, 138], [-210, 112]].map(([x, y]) => [SEE[0] + x * g, SEE[1] + y * g]));
  const strasse = p => { const d = kurve(p); return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(36 + 4 * Q)}" stroke-linecap="round"/>`; }, belag = p => `<path d="${kurve(p)}" fill="none" stroke="${WEISS}" stroke-width="30" stroke-linecap="round"/><path d="${kurve(p)}" fill="none" stroke="${INK}" stroke-width="${r1(3 * Q)}" stroke-dasharray="16 16"/>`;
  const WEGE = [[[1010, 748], [1120, 790], [1262, 780], [1420, 760], [1600, 800], [1826, 850]], [[1262, 780], [1230, 640], [1100, 520], [900, 470], [640, 480], [420, 440], [240, 400]], [[1420, 760], [1480, 600], [1440, 440], [1470, 320]]];
  const haus_ = (R, x, y, g, dach, auf) => bei(x, y, kiste(-62, -92, 124, 92, WEISS, 5) + ohne(36, -89, 23, 86, R) + form("M-80,-88L0,-156L80,-88Z", dach, 5) + kiste(-16, -52, 30, 52, auf ? INK : WEISS, 4) + kiste(-50, -70, 24, 26, WEISS, 4), ` scale(${g})`);
  const stift = (x, y) => strich(`M${x},${y}V${y - 92}`, 5) + ring(x, y - 100, 17, INK, 0) + strich(`M${x - 8},${y - 104}q3,-7 9,-7`, 3, WEISS);
  /* Stecknadel: (0, 0) Spitze, weg: so viel steckt unter Wasser */
  const nadel = (p, unter = 0, kipp = 0) => `<path d="M0,${-unter}V-206" stroke="${INK}" stroke-width="${r1(11 * Math.sqrt(Q))}"/>` + (unter ? "" : form("M-5.5,-34H5.5L0,2Z", INK, 1)) + kiste(-13, -216, 26, 16, GRUEN, 4.5) + ring(0, -260, 50, WEISS, 5.5) + GESICHT.miene(0, -268, 0.66, p, { ab: 32, mund: 42, w: 4.6 * Q });
  const rumpf = form("M-112,-44Q0,-26 112,-44Q104,8 68,14H-68Q-104,8 -112,-44Z", WEISS, 5) + strich("M-100,-20Q0,-6 100,-20", 3.5);
  const mime = GESICHT.mime(["ruhig", { bx: 0.6, by: 0.6 }], [[10, 5, { bx: 0.9, by: 0.9 }], [22, 5, { bx: -0.9, by: 0.8 }], [32, 5, ["froh", { bx: -0.7, by: 1 }]], [LAND + 4, 4, ["selig"]], [LAND + 14, 4, ["froh", { bx: 0.8, by: 0 }]], [LAND + 24, 5, ["skeptisch", { bx: 0, by: 1 }]], [LAND + 32, 5, ["angst", { bx: 0.9, by: 0.1 }]], [DA + 4, 6, ["verlegen", { bx: 0.8, by: 0.2 }]], [ZUR + 6, 8, ["ruhig", { bx: 0.9 }]], [STEG_ + 6, 5, ["staunt", { bx: 1 }]], [WURF - 2, 3, ["angst", { bx: 0.8, by: 0.6 }]], [SITZT + 1, 3, ["kneift"]], [SITZT + 16, 6, ["froh", { bx: 0.9, by: 0.4 }]]], 3);
  return film("p113s", 252, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [960, 600, 1]], [26, [960, 600, 1]], [LAND, [760, 580, 1.3]], [LOS, [780, 590, 1.36]], [DA, [780, 600, 1.7]], [HOCH, [770, 600, 1.72]], [STEG_, [1010, 610, 1.6]], [WURF, [1080, 600, 1.5]], [SITZT + 4, [1180, 600, 1.6]], [SITZT + 24, [1180, 610, 1.6]], [241, [980, 600, 1.03]]]); sicht(k);
    const stoss = f >= LAND ? feder(f - LAND, 5, 0.9, 5) : 0;
    let s = `<path d="${zieh(OBEN.concat(UNTEN.slice().reverse()))}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(6 * Q)}" stroke-linejoin="round"/>`;
    s += [1, 2, 3].map(i => eck([OBEN[i], [OBEN[i][0] + (i % 2 ? 40 : -40), OBEN[i][1] + (i % 2 ? 3 : 3)], [UNTEN[i][0] + (i % 2 ? 52 : -52), UNTEN[i][1] + 3], UNTEN[i]], R, 0) + strich(zieh([OBEN[i], UNTEN[i]]), 3.5)).join("");
    /* Parkfelder, Windrose, Wege */
    s += form(MENSCH.rund([[1560, 590], [1690, 560], [1742, 640], [1700, 720], [1570, 700]]), R, 4) + WEGE.map(strasse).join("") + WEGE.map(belag).join("");
    s += bei(330, 880, form("M0,-52L13,0L0,52L-13,0Z", WEISS, 4) + form("M0,-52L13,0H-13Z", INK, 3) + strich("M-36,0H-13M13,0H36", 4));
    /* See mit Moiré */
    s += `<defs><clipPath id="p113see"><path d="${see()}"/></clipPath></defs><path d="${see()}" fill="${WEISS}"/><g clip-path="url(#p113see)">` + NATUR.wasser("p113w", f, { oben: SEE[1] - 150, unten: SEE[1] + 150, links: SEE[0] - 350, rechts: SEE[0] + 370, welle: 6, laenge: 170, strich: 3.4 * Q }) + `</g><path d="${see()}" fill="none" stroke="${INK}" stroke-width="${r1(5.5 * Q)}"/>`;
    /* Häuser mit ihren Nadeln, eines ohne */
    const auf = f > SITZT + 6;
    s += haus_(R, 760, 452, 0.86, INK) + stift(850, 474) + haus_(R, 1300, 470, 0.9, WEISS) + stift(1216, 492) + haus_(R, 1590, 500, 0.86, INK) + stift(1514, 522) + haus_(R, 1400, 726, 1.18, WEISS, auf) + strich(`M${ZIEL[0] - 24},${ZIEL[1]}l48,0M${ZIEL[0]},${ZIEL[1] - 12}v24`, 5);
    /* Bootssteg */
    s += kiste(936, 716, 104, 16, WEISS, 4.5) + strich("M950,732v18M1026,732v14", 5);
    /* die Wartende am Haus */
    let w = spiel(f, { wer: "zwei-knoten", x: 1492, y: 800, g: G, blick: 300, saat: 5, arme: HAENGT }, [[SITZT - 3, 4, {}]]);
    Object.assign(w, miene(f, [[0, "froh"], [LAND - 12, "staunt"], [LAND + 12, "ratlos"], [WURF - 6, "sorge"], [SITZT + 8, "froh"]])); const zg = sanft(lin(f, 8, 6)) * (1 - sanft(lin(f, LAND - 4, 8)));
    w.seh = f < 20 ? [-0.6, -0.8] : [-1, 0]; w.arme = zg > 0 ? [greif([w.x - 30 * G, w.y - 46 * G + 4 * Math.sin(f * 0.8)], zg, { hand: "zeigen" }), greif([w.x - 24 * G, w.y - 40 * G + 4 * Math.sin(f * 0.8)], zg, { hand: "zeigen" })] : HAENGT;
    const schreck = sanft(lin(f, WURF, 5)) * (1 - sanft(lin(f, SITZT + 8, 8))); if (schreck > 0) w.arme = anKopf(w.x, w.y, G, w.blick).map(q => greif(q.zu, schreck, { hand: "offen" })); const jub = sanft(lin(f, SITZT + 14, 8)); if (jub > 0) w.arme = [0, 1].map(i => greif([w.x + (i ? 26 : -26) * G, w.y - 84 * G], jub, { hand: "offen" }));
    s += stelle(w).svg;
    /* Boot */
    const hin = fahrt(f, LOS, DA - LOS, 0.2), her = fahrt(f, ZUR, STEG_ - ZUR, 0.2), bx = mische(mische(B0, B1, hin), B0 - 30, her), by = BY + 3 * Math.sin(f * 0.16), rud = f > LOS && f < DA || f > ZUR && f < STEG_, ph = (f < DA ? f - LOS : f - ZUR) / 13 * PI2, drehn = sanft(lin(f, DA + 2, 9)), seite = f < DA + 6 ? 1 : -1;
    const steht = sanft(lin(f, STEG_ + 2, 8)), rx = bx + (f < DA + 6 ? -8 : 6);
    let r = { wer: "schiebermuetze", x: rx, y: by + mische(-2 + 18, 0, steht) , g: G, blick: f < HOCH + 40 ? mische(90, 270, drehn) : mische(270, 80, steht), saat: 8, beine: undefined, huefte: [0, mische(9, 0, steht)], arme: [{}, {}], lid: MENSCH.lid(f, 8) };
    r.beine = steht >= 1 ? fussstand(rx, by, G, r.blick) : [{ winkel: [70 * (1 - steht), 80 * (1 - steht)] }, { winkel: [70 * (1 - steht), 80 * (1 - steht)] }];
    Object.assign(r, miene(f, [[0, "ruhig"], [LAND + 2, "staunt"], [LOS, "muehe"], [DA, "ernst"], [HOCH, "ruhig"], [STEG_ + 4, "ernst"], [WURF - 4, "muehe"], [SITZT + 4, "froh"]]));
    if (f < LOS) r.seh = f < LAND ? [0.8, -0.5] : [-0.9, 0.2];
    const sw = [Math.cos(ph), Math.sin(ph)], mitte = [rx + (f < HOCH + 1 ? 1 : seite) * 17 * G, by - 43 * G], hd = rud ? [mitte[0] + seite * 6 * G * sw[0], mitte[1] - 5 * G * sw[1]] : [mitte[0], mitte[1] - 4], tab = f < DA + 2 || f > HOCH && f < STEG_ + 2;
    /* Nadel: sucht, sticht in den See, fährt mit, fliegt */
    let nx, ny, nw = 0, unter = 0;
    const FLUG = [[-20, [1500, 60]], [10, [1290, 430]], [18, [1240, 470]], [30, [900, 440]], [38, [690, 480]], [LAND, [SEE[0] + 24, 802]]];
    if (f < LAND) { const q = lauf(f, FLUG.map(([t, [x, y]]) => [t, [x, y, 0]])); nx = q[0]; ny = q[1]; nw = 12 * Math.sin(f * 0.3) * (1 - lin(f, 34, 8)); if (f > 39) unter = Math.max(0, ny - 702); }
    else if (f < DA + 8) { nx = SEE[0] + 24; ny = 802 + 34 * sanft(lin(f, LAND + 22, 20)) + 3 * Math.sin(f * 0.2); unter = 100 + ny - 802; nw = feder(f - LAND, 9, 0.7, 9); }
    else if (f < WURF) { const u = sanft(lin(f, DA + 8, HOCH - DA - 8)), st = [bx - 74, by - 18]; const q = [mische(SEE[0] + 24, st[0], u), mische(836, st[1], u) - 70 * Math.sin(Math.PI * u)]; const h = sanft(lin(f, STEG_ + 6, 9)); nw = 14 * Math.sin(Math.PI * u) + (u >= 1 && f < STEG_ + 6 ? -3 + 2.5 * Math.sin(f * 0.16) : 0) - 78 * h; { const a = nw * Math.PI / 180, c = mische(110, 80, h), H = punkt([st[0], st[1] - 110], [rx - 9 * G - 10 * sanft(lin(f, STEG_ + 13, 5)), by - 87 * G], h); nx = u < 1 ? q[0] : H[0] - c * Math.sin(a); ny = u < 1 ? q[1] : H[1] + c * Math.cos(a); } unter = u < 0.5 ? 134 * (1 - 2 * u) : 0; }
    else { const u = lin(f, WURF, SITZT - WURF); nx = mische(rx + 40, ZIEL[0], u); ny = mische(by - 124, ZIEL[1], u) - 4 * 90 * u * (1 - u) * (1 - 0.4 * u); nw = u < 1 ? mische(-78, 0, u ** 1.5) : feder(f - SITZT, 17, 0.8, 11); }
    const N = gedreht(nx, ny, nw, nadel(mime(f), unter)), griff = c => { const a = nw * Math.PI / 180; return [nx + c * Math.sin(a), ny - c * Math.cos(a)]; };
    if (tab) r.arme = [{ zu: hd, hand: "faust" }, { zu: [hd[0] + 3, hd[1] + 2], hand: "faust" }];
    else if (f < HOCH + 1) { const u = sanft(lin(f, DA + 2, 7)); r.arme = [0, 1].map(i => greif(griff(f < DA + 8 ? 150 + i * 22 : 96 + i * 22), u, { hand: "greif" }, { zu: hd })); r.lehne = 14 * u * (1 - lin(f, DA + 12, 8)); }
    else if (f < WURF) { const u = sanft(lin(f, STEG_ + 2, 6)); r.arme = [{ von: { zu: hd }, nach: { winkel: [70, 10] }, t: u, hand: "offen" }, greif(griff(mische(110, 80, sanft(lin(f, STEG_ + 6, 9)))), u, { hand: "greif", lage: "vorn" }, { zu: hd })]; r.lehne = -9 * sanft(lin(f, STEG_ + 12, 6)); }
    else { const u = lin(f, WURF, 4), v = sanft(lin(f, SITZT - 2, 10)); r.lehne = 16 * (1 - v); r.arme = v > 0 ? [0, 1].map(i => ({ von: { winkel: [i ? 96 : 20, 4] }, nach: { zu: hueften(rx, by, G)[i].zu, hand: "faust" }, t: v })) : [{ winkel: [20, 10] }, { winkel: [mische(150, 96, u), 4], hand: "offen" }]; }
    const welle = strich(`M${bx - 128},${by + 14}q16,-8 32,0t32,0M${bx + 60},${by + 18}q16,-8 32,0t32,0`, 4);
    const imWasser = f >= LAND && f < DA + 14, vorBoot = f >= DA + 8 && f < STEG_ + 8;
    const ringe = imWasser ? [0, 1, 2].map(i => { const t = ((f - LAND) / 26 + i / 3) % 1, stark = f < LAND + 26 ? 1 : 0.5; return `<ellipse cx="${SEE[0] + 24}" cy="702" rx="${r1((14 + 120 * t) * stark + 6)}" ry="${r1((5 + 36 * t) * stark + 2)}" fill="none" stroke="${INK}" stroke-width="${r1(4 * (1 - t) * Q + 0.6)}"/>`; }).join("") : "";
    if (imWasser) s += ringe + N;
    if (f >= DA + 14 && f < STEG_ + 8) s += N;
    s += stelle(r).svg + (f >= STEG_ + 8 && f < WURF ? N : "") + bei(bx, by, rumpf);
    if (tab) { const p = [bx + seite * -6 + (seite > 0 ? 24 : -24), by - 42], dx = p[0] - hd[0], dy = p[1] - hd[1], l = Math.hypot(dx, dy) || 1, ruh = rud ? 1 : 0, a = [p[0] - seite * (34 + 34 * sw[0]) * 1.1, by + 22 - ruh * 14 * Math.max(0, sw[1])]; s += strich(zieh([hd, p, a]), 7) + gedreht(a[0], a[1], Math.atan2(a[1] - p[1], a[0] - p[0]) * 57.3, form("M-8,-7H34V7H-8Z", WEISS, 4.5)); }
    s += welle;
    if (f >= WURF || f < LAND) s += N;
    /* Spritzer */
    if (f >= LAND && f < LAND + 16) { const n = f - LAND; s += [-1.5, -1, -0.45, 0.45, 1, 1.5].map((v, i) => { const x = SEE[0] + 24 + v * 11 * n, y = 700 - (19 - 3 * Math.abs(v)) * n + 1.35 * n * n; return y < 706 ? form(`M${x},${y - 15}q11,15 0,22q-11,-7 0,-22Z`, WEISS, 4.5) : ""; }).join(""); }
    s += schlag(f - SITZT, ZIEL[0], ZIEL[1], 34, 7, Math.PI, PI2, 40, 6);
    return kamera(cx, cy + stoss, k, s);
  });
})();
/* ---- 1139 Karteikarte schaltet Licht an ------------------------------------ */
const p113karte = (() => {
  const F = 1000, B = 1300, HOEHE = 1800, HINTEN = 2100, TZ = 1480, TX = -150, PX = -252, ZIEHT = 78, RAUS = 94, DORT = 138, WACH = 146, RUECK = 172, DA = 206, REST = [0, 208, 213, 218, 223, 228, 232, 236];
  /* Hütten draußen: x, y Boden, Tiefe, Größe; die erste ist der Schuppen */
  const HUETTE = [[1300, -300, 5200, 1.5], [300, -110, 4200, 1.15], [1960, -130, 4200, 1.1], [2620, -400, 5200, 1.3], [700, -640, 7000, 1.7], [2280, -700, 7000, 1.6], [3900, -620, 7000, 1.7], [3000, -1080, 9400, 2.1]];
  const HUEGEL = [[4200, -110, 60, 1100, 0.4], [5200, -340, 80, 1500, 2.1], [7000, -640, 95, 2100, 0.2], [9400, -1040, 150, 2900, 1.4]];
  const mime = GESICHT.mime(["schlaeft"], [[WACH, 4, ["kneift"]], [WACH + 8, 5, ["staunt", { bx: -0.3 }]], [WACH + 18, 6, ["froh", { bx: 0 }]]], 4), mime2 = GESICHT.mime(["schlaeft"], [[WACH + 3, 4, ["kneift"]], [WACH + 12, 6, ["muede", { bx: 0.6 }]]], 9);
  return film("p113l", 252, function (f, R) {
    const hin = fahrt(f, RAUS, DORT - RAUS, 0.35), zur = fahrt(f, RUECK, DA - RUECK, 0.35), nah = fahrt(f, 12, 46, 0.35), auss = hin * (1 - zur), rest = sanft(lin(f, DA - 4, 30));
    let CZ = mische(-1500, 960, nah), CX = mische(0, -10, nah), CY = mische(-520, -190, nah); CZ = mische(CZ, 4480, auss); CX = mische(CX, 1340, auss); CY = mische(CY, -430, auss) - 330 * Math.sin(Math.PI * auss) * 0.6; CZ -= 130 * rest;
    const m = z => F / Math.max(z - CZ, 1), P = (x, y, z) => [960 + (x - CX) * m(z), 540 + (y - CY) * m(z)], vorn = CZ + 30, pfad = (l, z) => zieh(l.map(([x, y]) => P(x, y, z))); Q = 1;
    let s = ohne(-20, -20, 1960, 1120, R);
    const an = i => f >= (i ? REST[i] : ZIEHT + 2);
    /* Mond */
    { const q = P(4700, -5600, 12000); s += ring(q[0], q[1], 420 * m(12000), WEISS, 4); }
    /* Hügel von hinten nach vorn, dazu die Hütten darauf */
    const huette = (i) => { const [x, y, z, g] = HUETTE[i]; if (z < vorn + 100) return ""; const o = P(x, y, z), k = m(z) * g, w = v => Math.min(4.5, Math.max(1.6, 5 * Math.sqrt(k))) / k * v / 5, l = an(i), nahe = i === 0 && k > 0.6;
      let t = `<path d="M-150,0V-190H150V0Z" fill="${l ? WEISS : INK}"/>`; const L = (d, v = 5, fill = "none") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w(v) * 10) / 10}" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (nahe) t += L("M-150,-48H-96M42,-48H150M-150,-96H-96M42,-96H150M-150,-144H-96M42,-144H150M-90,-160V-190M0,-160V-190", 3);
      t += L("M-150,0V-190H150V0Z", 5) + L("M-186,-182L0,-292L186,-182Z", 5, l ? WEISS : INK) + L("M-92,0V-158H-22V0Z", 4.5, l ? WEISS : INK) + L("M22,-150H122V-62H22Z", 4.5, l ? WEISS : INK);
      if (nahe) { /* im Fenster: zwei Ordner */ const auf = sanft(lin(f, WACH + 6, 8)); if (l && f >= DORT - 26) { t += `<clipPath id="p113h"><rect x="22" y="-150" width="100" height="88"/></clipPath><g clip-path="url(#p113h)">` + bei(50, -60 - 5 * auf, `<rect x="-20" y="-70" width="40" height="80" fill="${WEISS}" stroke="${INK}" stroke-width="2.6"/>` + GESICHT.miene(0, -48, 0.33, mime(f), { ab: 28, w: 2.2 })) + bei(95, -60 - 3 * auf, `<rect x="-19" y="-62" width="38" height="80" fill="${WEISS}" stroke="${INK}" stroke-width="2.6"/>` + GESICHT.miene(0, -42, 0.31, mime2(f), { ab: 28, w: 2.2 })) + "</g>" + L("M22,-150H122V-62H22Z", 4.5); }
        t += L("M-34,-76v8", 5) + L("M14,-54H130V-62H14Z", 3.5, WEISS); }
      /* Lampe über der Tür */
      if (i === 0) t += L("M-57,-190V-176", 4) + `<circle cx="-57" cy="-168" r="${nahe ? 9 : 14}" fill="${l ? GRUEN : WEISS}" stroke="${INK}" stroke-width="${r1(w(4) * 10) / 10}"/>`;
      if (l) { const n = Array.from({ length: 9 }, (_, j) => { const a = Math.PI * (1 + (j + 0.5) / 9); return i === 0 && nahe ? "" : `M${r1(Math.cos(a) * 235)},${r1(-150 + Math.sin(a) * 200)}L${r1(Math.cos(a) * 300)},${r1(-150 + Math.sin(a) * 262)}`; }).join(""); t += L(n || "M0,0", 6); if (nahe) t += L([-52, -20, 16, 52].map(a => { const q = (a + 90) * Math.PI / 180; return `M${r1(-57 + 15 * Math.cos(q))},${r1(-168 + 15 * Math.sin(q))}l${r1(12 * Math.cos(q))},${r1(12 * Math.sin(q))}`; }).join(""), 4); }
      return `<g transform="translate(${r1(o[0])} ${r1(o[1])}) scale(${Math.round(k * 1e4) / 1e4})">${t}</g>`; };
    const baum = (x, y, z, h, i) => { const o = P(x, y, z), k = m(z) * h; return z < vorn + 100 ? "" : form(`M${o[0]},${o[1]}m${-46 * k},${-40 * k}L${o[0]},${o[1] - 330 * k}L${o[0] + 46 * k},${o[1] - 40 * k}Z`, R, Math.min(4, 6 * Math.sqrt(k))) + strich(`M${o[0]},${o[1]}V${o[1] - 40 * k}`, Math.max(2, 10 * k)); };
    for (let j = 3; j >= 0; j--) { const [z, y0, a, l, ph] = HUEGEL[j]; if (z < vorn + 100) continue; const h = x => y0 + a * Math.sin(x / l * 2 + ph) + a * 0.4 * Math.sin(x / l * 5 + ph * 3), p = []; for (let x = -9000; x <= 13000; x += 200) p.push(P(x, h(x), z)); const u = p.map(q => [q[0], Math.max(q[1], -60)]);
      for (let i = 0; i < 9; i++) { const x = -1500 + (560 + 150 * j) * i + 300 * zufall(i + j * 11); if (HUETTE.some(q => q[2] === z && Math.abs(q[0] - x) < 260 * q[3])) continue; s += baum(x, h(x) + 20, z, 0.8 + 0.5 * zufall(i * 5 + j), i + j); }
      HUETTE.forEach((q, i) => { if (q[2] === z) s += huette(i); });
      const boden = HUETTE.filter(q => q[2] === z); /* der Hang steigt vor die Hütten */
      const dy = x => boden.reduce((v, q) => { const w = Math.exp(-(((x - q[0]) / (260 * q[3])) ** 2)); return v * (1 - w) + (q[1] + 4) * w; }, h(x)); const kante = []; for (let x = -9000; x <= 13000; x += 100) kante.push(P(x, dy(x), z));
      s += `<path d="${zieh(kante)}L${kante[kante.length - 1][0]},1200L${kante[0][0]},1200Z" fill="${PAPIER}"/>` + `<path d="${zieh(kante)}L${kante[kante.length - 1][0]},1200L${kante[0][0]},1200Z" fill="${R}" stroke="${INK}" stroke-width="${j > 1 ? 3 : 4.5}" stroke-linejoin="round"/>`;
      HUETTE.forEach((q, i) => { if (q[2] !== z || !an(i)) return; const o = P(q[0], q[1] - 6, z), kk = m(z) * q[3]; s += form(`M${o[0] - 150 * kk},${o[1]}Q${o[0] - 330 * kk},${o[1] + 62 * kk} ${o[0] - 120 * kk},${o[1] + 84 * kk}T${o[0] + 250 * kk},${o[1] + 60 * kk}T${o[0] + 150 * kk},${o[1]}Z`, WEISS, 0); });
    }
    /* der Saal */
    if (HINTEN > vorn) {
      const W0 = -70, W1 = 900, WO = -1330, WU = -70, z0 = Math.max(vorn, -2400);
      const wand = zieh([P(-B, 0, HINTEN), P(B, 0, HINTEN), P(B, -HOEHE, HINTEN), P(-B, -HOEHE, HINTEN)]) + "Z", bogen = (d, z) => { const a = P(W0 - d, WU + d, z), b = P(W1 + d, WU + d, z), c = P(W1 + d, WO + 485, z), e = P(W0 - d, WO + 485, z), r_ = (c[0] - e[0]) / 2; return `M${ecken([a])}L${ecken([b])}L${ecken([c])}A${r1(r_)},${r1(r_)} 0 0 0 ${ecken([e])}Z`; };
      s += `<path d="${wand}${bogen(0, HINTEN)}" fill="${WEISS}" fill-rule="evenodd" stroke="${INK}" stroke-width="4"/>` + `<path d="${bogen(0, HINTEN)}" fill="none" stroke="${INK}" stroke-width="5"/>`;
      s += `<path d="${bogen(34, HINTEN)}" fill="none" stroke="${INK}" stroke-width="3.5"/>`;
      for (const q of [-1, 1]) { s += eck([P(q * B, 0, z0), P(q * B, 0, HINTEN), P(q * B, -HOEHE, HINTEN), P(q * B, -HOEHE, z0)], q > 0 ? WEISS : R, 4); }
      s += eck([P(-B, 0, z0), P(-B, 0, HINTEN), P(B, 0, HINTEN), P(B, 0, z0)], WEISS, 4) + eck([P(-B, -HOEHE, z0), P(-B, -HOEHE, HINTEN), P(B, -HOEHE, HINTEN), P(B, -HOEHE, z0)], WEISS, 4);
      let d = ""; for (let x = -B + 260; x < B; x += 260) d += zieh([P(x, 0, z0), P(x, 0, HINTEN)]); for (let z = HINTEN - 260; z > z0; z -= 260) d += zieh([P(-B, 0, z), P(B, 0, z)]); s += strich(d, 2);
      d = ""; for (let z = HINTEN - 500; z > z0; z -= 500) d += zieh([P(-B, -HOEHE, z), P(B, -HOEHE, z)]); s += strich(d, 3);
      for (let z = 1900; z >= -1700; z -= 800) if (z > vorn + 40) for (const q of [-1, 1]) { const x0 = q * 980, x1 = q * 1100, a = [Math.min(x0, x1), Math.max(x0, x1)], h = P(x0, 0, z + 120), o = P(x0, -HOEHE, z + 120), v = P(x0, 0, z), w = P(x0, -HOEHE, z), e = P(x1, 0, z), g = P(x1, -HOEHE, z); s += eck([v, h, o, w], R, 4) + eck([v, e, g, w], WEISS, 4); }
      if (TZ > vorn + 40) {
        const k = m(TZ), g = 1.75 * k, o = P(PX, 0, TZ), T = (x, y) => P(TX + x, y, TZ), sw = Math.min(5, 3.2 * Math.sqrt(k) + 1); Q = sw / 5;
        const KY = -122, zug = sanft(lin(f, ZIEHT - 8, 11)), fach = f >= DA - 6, HK = [TX - 50, KY + 14 - 26 * zug];
        const karte = (n = 0) => form("M-30,-40H8L14,-48H30V0H-30Z", WEISS, 4) + (n ? strich("M-18,-26H18M-18,-16H8", 3) : form("M-14,-8V-22H14V-8ZM-20,-22L0,-36L20,-22Z", WEISS, 3) + ring(0, -15, 3, INK, 0));
        let t = eck([T(-78, -62), T(86, -62), T(70, -76), T(-62, -76)], WEISS, 5) + kiste(...T(-78, -62), 164 * k, 9 * k, WEISS, 5) + strich([[-66, -53], [74, -53]].map(q => zieh([T(...q), T(q[0], 0)])).join(""), 9);
        /* Karteikasten */
        const karten = Array.from({ length: 7 }, (_, i) => { const a = T(-34 + i * 1.2, -112 - (6 - i) * 1.6); return `<g transform="translate(${r1(a[0])} ${r1(a[1])}) scale(${r1(k * 100) / 100})">` + `<path d="M-32,30V-14H${-20 + i * 7}V-20H${-6 + i * 7}V-14H34V30Z" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(1.6 + 1 / k)}" stroke-linejoin="round"/></g>`; }).join("");
        const kasten = karten + eck([T(-74, -108), T(8, -108), T(8, -70), T(-74, -70)], INK, 5) + eck([T(8, -108), T(24, -118), T(24, -79), T(8, -70)], R, 5) + kiste(...T(-48, -98), 30 * k, 13 * k, WEISS, 3);
        const p = { wer: "runde-brille", x: o[0], y: o[1], g, blick: 90, saat: 4, arme: [{}, {}], lid: MENSCH.lid(f, 4) }; p.beine = fussstand(p.x, p.y, g, 90);
        const such = sanft(lin(f, 54, 8)), hand = f < ZIEHT - 8 ? P(TX - 50 + 5 * Math.sin(f * 0.8) * such, KY + 14, TZ) : P(HK[0], HK[1], TZ), k2 = sanft(lin(f, DA - 4, 10));
        Object.assign(p, miene(f, [[0, "ruhig"], [ZIEHT + 4, "staunt"], [DA + 4, "froh"]])); if (such > 0 && f < ZIEHT) p.seh = [0.8, 0.8]; if (f >= ZIEHT + 3) p.seh = [1, -0.3];
        p.lehne = 8 * such * (1 - zug); const hoch = P(PX + 56, -143, TZ), hz = fach ? punkt(hand, hoch, k2) : hand;
        p.arme = [such > 0 ? greif(hz, such, { hand: "greif", haelt: true, lage: "vorn" }) : {}, {}];
        const faecher = fach ? Array.from({ length: 6 }, (_, i) => { const a = sanft(lin(f, REST[1] + i * 4 - 6, 5)); return a > 0 ? `<g transform="translate(${r1(hz[0])} ${r1(hz[1])}) rotate(${r1((-52 + i * 21) * k2)}) scale(${r1(k * 100 * a) / 100})">${bei(0, -4, karte(i !== 3), " scale(0.9)")}</g>` : ""; }).join("") : "";
        const eine = f >= ZIEHT - 8 && !fach ? `<g transform="translate(${r1(hand[0] + 12 * k)} ${r1(hand[1] + 14 * k)}) scale(${r1(k * 100) / 100})">${karte()}</g>` : "";
        s += t + (f < ZIEHT + 1 ? stelle({ ...p, vorn: eine }).svg + kasten : kasten + stelle({ ...p, vorn: faecher || eine }).svg);
        Q = 1; if (f >= ZIEHT + 2 && f < ZIEHT + 10) { const q = P(HUETTE[0][0], -380, 5200); s += schlag(f - ZIEHT - 2, q[0], q[1], 40, 9, 0, PI2, 26, 5); }
      }
    }
    if (f >= WACH - 1 && f < WACH + 8) { const q = P(HUETTE[0][0] - 85, HUETTE[0][1] - 252, 5200); s += schlag(f - WACH + 1, q[0], q[1], 40, 9, 0, PI2, 22, 5); }
    return s;
  });
})();

Object.assign(EFFEKTE, { p113nummer, p113schirm, p113foto, p113faden, p113apfel, p113karabiner, p113wueste, p113satz, p113nadel, p113karte });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p113faden", [
  ["dutt", "fuss0", 33, 37],
  ["dutt", "fuss1", 33, 37],
  ["dutt", "fuss0", 166, 170],
  ["dutt", "fuss1", 166, 170],
  ["dutt", "hand0", 173, 177],
]);
ruhig("p113apfel", [
  ["langer-bart", "hand0", 10, 15],
  ["langer-bart", "hand1", 10, 15],
  ["langer-bart", "hand0", 15, 20],
  ["langer-bart", "hand1", 15, 20],
  ["langer-bart", "fuss1", 16, 24],
  ["langer-bart", "hand1", 40, 51],
  ["langer-bart", "hand0", 42, 51],
  ["kopftuch-gemustert", "hand0", 54, 59],
  ["kopftuch-gemustert", "hand1", 54, 59],
  ["kopftuch-gemustert", "hand0", 59, 64],
  ["kopftuch-gemustert", "hand1", 59, 64],
  ["kopftuch-gemustert", "fuss1", 60, 68],
  ["kopftuch-gemustert", "hand1", 84, 93],
  ["kopftuch-gemustert", "hand0", 85, 94],
  ["strohhut", "fuss0", 88, 94],
  ["strohhut", "hand0", 89, 98],
  ["strohhut", "hand1", 89, 98],
  ["strohhut", "fuss0", 94, 100],
  ["strohhut", "hand0", 100, 104],
  ["strohhut", "hand1", 100, 104],
  ["strohhut", "reicht0", 111, 119],
  ["strohhut", "reicht0", 131, 133],
]);
ruhig("p113karabiner", [
  ["kurz", "ganz", 101, 110, [2946, 1420]],
  ["kurz", "ganz", 101, 110, [3311, 1420]],
  ["kurz", "fuss0", 154, 158, [1773, 1420]],
]);
ruhig("p113satz", [
  ["schnauzer", "hand0", 181, 184],
]);
ruhig("p113nadel", [
  ["schiebermuetze", "fuss1", 108, 112],
  ["schiebermuetze", "fuss0", 109, 114],
  ["schiebermuetze", "hand0", 120, 125],
  ["schiebermuetze", "hand1", 120, 126],
  ["schiebermuetze", "fuss0", 162, 167],
  ["schiebermuetze", "fuss1", 165, 169],
  ["schiebermuetze", "ganz", 173, 182],
]);
