/* Metaphern, Paket 114: Katalog, Versteck, Zeitstempel und Zerlegen (1140 bis 1149). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1140 Versandkatalog der Stadt ----------------------------------------- */
const p114katalog = (() => {
  const G = 5.2, FX = 590, FY = 950, GR1 = 30, AB1 = 54, BL1 = 58, GR2 = 88, AB2 = 112, BL2 = 118, NAH = 134, GR3 = 172, HOCH = 186, B = [660, 1130, 1600, 270, 800], FEN = [772, 590], M = 0.25, MO = [772 - M * 588, 570 - M * 400];
  const pflanze = (g = 1) => `<g transform="scale(${g})">` + strich("M0,0C-8,-40 -50,-50 -62,-92M0,0C0,-50 6,-90 0,-128M0,0C8,-36 46,-46 64,-86", 7) + form("M-46,-4H46L34,74H-34Z", INK, 5) + form("M-52,-14H52V8H-52Z", INK, 5) + "</g>";
  const wanne = (g = 1) => `<g transform="scale(${g})">` + form("M-104,2C-92,-52 -40,-34 -28,-56C0,-84 40,-60 46,-44C80,-58 104,-30 100,2Z", WEISS, 5) + form("M-136,0H136Q140,16 120,18C116,70 96,92 70,92H-70C-96,92 -116,70 -120,18Q-140,16 -136,0Z", WEISS, 6) + strich("M-66,94L-78,118M66,94L78,118", 11) + strich("M112,0V-52Q112,-72 90,-70", 9) + "</g>";
  const hut = g => `<g transform="scale(${g})">` + form("M-13,0V-17Q-12,-23 0,-23Q12,-23 13,-17V0Z", INK, 3) + ohne(-13, -7, 26, 4.6, GRUEN) + form("M-22,1Q-23,-3 -13,-3H13Q23,-3 22,1Q0,5 -22,1Z", INK, 3) + "</g>";
  /* Blattinhalt links: Haus mit Fenster; was darin steht, kommt dazu */
  const haus1 = (R, leer) => form("M690,740V480L850,350L1010,480V740Z", WEISS, 5) + strich("M664,500L850,346L1036,500", 9) + kiste(930, 610, 58, 130, WEISS, 4) + ring(978, 676, 4, INK, 0) + kiste(916, 520, 60, 54, WEISS, 4) + kiste(700, 520, 144, 140, leer ? INK : WEISS, 5) + ohne(994, 484, 13, 254, R);
  const turm = R => kiste(692, 440, 170, 300, WEISS, 5) + form("M676,444L777,330L878,444Z", INK, 5) + kiste(862, 560, 150, 180, WEISS, 5) + form("M856,562L890,510H1000L1026,562Z", WEISS, 5) + ring(777, 480, 26, WEISS, 5) + strich("M777,480V-0", 0.01) + strich("M777,464V480L788,486", 4) + kiste(900, 640, 50, 100, WEISS, 4) + kiste(704, 530, 144, 132, INK, 5) + ohne(996, 566, 13, 170, R);
  const zettel = (x0, x1, n) => { let s = ""; for (let i = 0; i < 4; i++) { const y = 340 + i * 104, a = x0 + 46, w = x1 - x0; s += kiste(a, y, 76, 72, WEISS, 4) + (((i + n) % 4) === 0 ? form(`M${a + 16},${y + 60}V${y + 36}L${a + 38},${y + 14}L${a + 60},${y + 36}V${y + 60}Z`, WEISS, 4) : ((i + n) % 4) === 1 ? strich(`M${a + 38},${y + 18}V${y + 58}q0,6 -9,4`, 4) + form(`M${a + 14},${y + 36}Q${a + 38},${y - 8} ${a + 62},${y + 36}Z`, WEISS, 4) : ((i + n) % 4) === 2 ? ring(a + 38, y + 36, 20, INK, 0) : form(`M${a + 18},${y + 58}L${a + 38},${y + 14}L${a + 58},${y + 58}Z`, INK, 3)) + strich(`M${a + 100},${y + 16}H${a + w - 130 - (i % 2) * 40}M${a + 100},${y + 40}H${a + w - 170}`, 4.5) + strich(`M${a + w - 120},${y + 56}v14M${a + w - 112},${y + 56}v14M${a + w - 102},${y + 56}v14M${a + w - 96},${y + 56}v14`, 3.5); } return s; };
  const blatt = (x0, x1) => form(`M${x0},${B[3] + 12}Q${(x0 + x1) / 2},${B[3] - 16} ${x1},${B[3] + 12}V${B[4]}Q${(x0 + x1) / 2},${B[4] - 28} ${x0},${B[4]}Z`, WEISS, 5);
  /* das ganze Zimmer: Buch auf dem Pult, Figur davor. tief 1: das Zimmer als Bild im Buch */
  function zimmer(f, R, S, tief) {
    let s = "";
    if (tief) s += ohne(-40, 0, 2000, 1100, PAPIER);
    s += steg(120, 1800, 880, 1020, 60, 24);
    if (tief) s += "";
    /* Pult und Buch */
    s += form("M1060,800L1030,930H1230L1200,800Z", WEISS, 5) + kiste(970, 926, 320, 26, INK, 4) + kiste(B[0] - 34, 806, B[2] - B[0] + 68, 24, WEISS, 6);
    s += form(`M${B[0] - 16},${B[3] + 6}H${B[2] + 16}V806H${B[0] - 16}Z`, INK, 5); for (let i = 3; i > 0; i--) s += blatt(B[0] - i * 4, B[1]) + blatt(B[1], B[2] + i * 4);
    const w1 = fahrt(f, BL1, 18, 0.35), w2 = fahrt(f, BL2, 18, 0.35), nr = w2 >= 1 ? 2 : w1 >= 1 ? 1 : 0, um = w1 > 0 && w1 < 1 ? w1 : w2 > 0 && w2 < 1 ? w2 : 0;
    const bild = i => i === 0 ? haus1(R, f >= GR1 + 5) : i === 1 ? turm(R) : tief ? kiste(686, 470, 400, 262, WEISS, 5) : `<clipPath id="p114kb"><rect x="680" y="462" width="430" height="262"/></clipPath><g clip-path="url(#p114kb)"><g transform="translate(${MO[0]} ${MO[1]}) scale(${M})">${(() => { const q = Q; Q = q * 2.3; const z = zimmer(f, R, S, 1); Q = q; return z; })()}</g></g>` + kiste(680, 462, 430, 262, "none", 5) + strich("M690,350H880M690,380H820", 5);
    const drin = i => i === 0 && f < GR1 + 5 ? bei(FEN[0], 596, pflanze(0.8)) : i === 1 && f < GR2 + 5 ? bei(776, 600, wanne(0.5)) : "";
    s += blatt(B[0], B[1]) + blatt(B[1], B[2]) + strich(`M${B[1]},${B[3] + 12}V${B[4]}`, 5);
    s += bild(nr) + drin(nr) + (um < 0.02 ? zettel(B[1], B[2], nr) : zettel(B[1], B[2], nr + 1));
    if (um) { const c = Math.cos(um * Math.PI), x = B[1] + (B[2] - B[1]) * c, h = 60 * Math.sin(um * Math.PI); s += form(`M${B[1]},${B[3] + 12}Q${(B[1] + x) / 2},${B[3] - 20 - h} ${x},${B[3] + 12 - h}V${B[4] - h}Q${(B[1] + x) / 2},${B[4] - 28 - h} ${B[1]},${B[4]}Z`, WEISS, 5); if (c < -0.12) s += `<g transform="translate(${r1(B[1])} 0) scale(${r1(-c * 100) / 100} 1) translate(${-B[1]} 0)">${bild(nr + 1)}${drin(nr + 1)}</g>`; else if (c > 0.12) s += `<g transform="translate(${r1(B[1])} 0) scale(${r1(c * 100) / 100} 1) translate(${-B[1]} 0)">${zettel(B[1], B[2], nr)}</g>`; }
    /* Ware am Boden */
    if (f >= AB1) s += bei(190, 936, pflanze(1.55), " translate(0 -112)");
    if (f >= AB2) s += bei(330, 984 - 132, wanne(1.12)) + (f >= AB1 ? "" : "");
    /* Figur */
    const p = { wer: "", x: FX, y: FY, g: G, blick: 78, saat: 5, arme: [{}, {}], lid: MENSCH.lid(f, 5) }; p.beine = fussstand(p.x, p.y, G, 78);
    Object.assign(p, miene(f, [[0, "froh"], [16, "ruhig"], [GR1 + 6, "froh"], [BL1, "ruhig"], [GR2 + 8, "muehe"], [AB2, "froh"], [BL2 + 12, "staunt"], [NAH + 16, "ratlos"], [GR3 - 14, "ernst"], [GR3 + 2, "staunt"], [HOCH + 14, "sorge"]]));
    if (f < GR3) p.seh = [1, 0]; else p.seh = f < HOCH + 8 ? [0.2, -1] : [0.5, -1];
    const griff = (ab, ende, ziel) => sanft(lin(f, ab - 14, 14)) * (1 - sanft(lin(f, ende, 8))), g1 = griff(GR1, AB1 - 8), g2 = griff(GR2, AB2 - 8);
    const wurf = (ab, an, von, nach, h, gr) => { const u = lin(f, ab, an - ab); return { u, q: [mische(von[0], nach[0], u), mische(von[1], nach[1], u) - 4 * h * u * (1 - u)], g: mische(gr[0], gr[1], sanft(u)) }; };
    let flug = "";
    if (f >= GR1 + 5 && f < AB1) { const w = wurf(GR1 + 8, AB1, FEN.concat().map((v, i) => v + [0, 6][i]), [190, 824], 320, [0.8, 1.55]); flug = gedreht(w.q[0], w.q[1], -360 * sanft(w.u), pflanze(1), w.g); }
    if (f >= GR2 + 5 && f < AB2) { const w = wurf(GR2 + 10, AB2, [776, 600], [330, 852], 420, [0.5, 1.12]); flug = gedreht(w.q[0], w.q[1], -360 * sanft(w.u), wanne(1), w.g); }
    const blaett = (w, ab) => w > 0 && w < 1 || f >= ab - 8 && f <= ab ? sanft(lin(f, ab - 8, 8)) * (1 - sanft(lin(f, ab + 12, 8))) : 0, b = Math.max(blaett(w1, BL1), blaett(w2, BL2));
    const g3 = sanft(lin(f, GR3 - 20, 18)), hebt = sanft(lin(f, GR3 + 2, HOCH - GR3 - 2)), minihut = [MO[0] + M * 588, MO[1] + M * (FY - 103 * G) - 4], zielh = [minihut[0] - 14, minihut[1] + 4 - 52 * hebt];
    const kopf = MENSCH.stelle({ ...p, ding: "@@" }).kopf;
    const ziel = g3 > 0 ? zielh : g1 > 0 ? [FEN[0] - 26, FEN[1] - 4] : g2 > 0 ? [738, 604] : [700, 560], u = Math.max(g1, g2, g3, b); p.lehne = 7 * u;
    if (u > 0) p.arme = [{}, greif(g1 > 0 && f > GR1 + 8 ? punkt(ziel, [FX - 40, FY - 92 * G], sanft(lin(f, GR1 + 6, 8))) : g2 > 0 && f > GR2 + 10 ? punkt(ziel, [FX - 40, FY - 92 * G], sanft(lin(f, GR2 + 8, 8))) : ziel, u, { hand: g3 > 0.9 ? "greif" : "offen", lage: "vorn" })];
    /* Hut: sitzt, bis ihn eine Hand holt */
    const wippt = f >= GR3 + 2 ? 150 * hebt : 0, sitz = MENSCH.stelle({ ...p }); const hx = p.x + (p.lehne * Math.PI / 180) * 72 * G, hy = FY - 97.5 * G + p.lehne * 0.9;
    const hutbild = bei(hx + 4, hy - wippt, hut(G), dreh(p.lehne * (1 - hebt)));
    s += sitz.svg + (f < 400 ? hutbild : "") + flug;
    if (f >= GR3 - 20 && !tief) { const ein = sanft(lin(f, GR3 - 20, 18)); S.hand ||= handZeichnen({ haltung: "greift", ansicht: "vorn", an: "zeigefinger", x: 0, y: 0, g: 0.5, dreh: 200, arm: 3000, strich: 6, vor: [0, 1] }).ganz; s += bei(hx + 34 + 60 * (1 - ein), hy - 92 - wippt - 620 * (1 - ein), S.hand); }
    if (tief && f >= GR3 - 20) s += "";
    s += schlag(f - AB1, 190, 930, 90, 5, Math.PI, PI2, 30, 6) + schlag(f - AB2, 330, 960, 170, 7, Math.PI, PI2, 36, 6);
    return s;
  }
  return film("p114k", 252, function (f, R, S) {
    const [cx, cy, k] = lauf(f, [[0, [960, 560, 1]], [14, [900, 580, 1.1]], [GR1, [860, 600, 1.24]], [AB1, [700, 600, 1.12]], [GR2 - 4, [780, 600, 1.16]], [AB2, [700, 600, 1.06]], [BL2 + 12, [780, 590, 1.14]], [NAH + 16, [760, 560, 1.75]], [GR3 - 6, [740, 540, 1.7]], [HOCH, [740, 440, 1.42]], [HOCH + 12, [740, 440, 1.42]], [241, [830, 505, 1.12]]]); sicht(k);
    return kamera(cx, cy, k, zimmer(f, R, S, 0));
  });
})();
/* ---- 1141 Ordner beim Versteckspiel -------------------------------------- */
const p114versteck = (() => {
  const X0 = 150, N = 11, P = 89, B = 84, HO = 204, REIHE = [372, 616, 860], SP = 5, OX = X0 + SP * P + 44, OY = 860, FY = 938, G = 4.1, REIN = 38, AUF = 56, WEG = 128, AUS = 164, NAH = 184;
  /* Rücken eines Ordners, (0, 0) unten in der Mitte; bauch: geblähte Backen */
  const ordner = (fill, art, bauch = 0, loch = WEISS, leer = false) => {
    const h = HO - (art % 3) * 7, b = B / 2, q = 13 * bauch, hell = fill === INK ? WEISS : INK;
    let s = form(`M${-b},0V-60C${-b - q},-76 ${-b - q},-116 ${-b},-134V${-h}H${b}V-134C${b + q},-116 ${b + q},-76 ${b},-60V0Z`, fill, 4.5);
    if (!leer) s += kiste(-b + 11, -h + 14, B - 22, 86, WEISS, 3.5) + strich([0, 1, 2].map(i => `M${-b + 20},${-h + 34 + i * 18}h${[42, 30, 36][(i + art) % 3]}`).join(""), 3.5);
    return s + ring(0, -34, 14, loch, 4) + (loch === GRUEN ? "" : ring(0, -34, 7, fill === INK ? WEISS : INK, 0)) + (fill === INK ? strich(`M${-b + 10},-66H${b - 10}`, 3, hell) : "");
  };
  const gesicht = (p, bauch) => GESICHT.miene(0, -152, 0.72, p, { ab: 27, mund: 46, w: 3.4 * Q, raster: "p114v" }) + (bauch > 0.2 ? strich(`M-30,${-124 + 2 * bauch}q-14,12 0,26M30,${-124 + 2 * bauch}q14,12 0,26`, 3.4) : "");
  const netz = u => { if (u <= 0) return ""; const o = [OX + 50, OY - HO - 22], w = [2.05, 2.4, 2.75, 3.1].map(a => [Math.cos(a), Math.sin(a)]), l = [104, 96, 92, 88]; let s = ""; w.forEach((v, i) => { const t = klemme(u * 1.6 - i * 0.12); s += `M${ecken([o])}l${ecken([[v[0] * l[i] * t, v[1] * l[i] * t]])}`; }); for (let r = 1; r < 4; r++) { const t = klemme(u * 2.4 - r * 0.4); if (t <= 0) continue; for (let i = 0; i < 3; i++) { if (t * 3 < i + 0.4) break; const a = w[i], c = w[i + 1], R1 = l[i] * r / 4, R2 = l[i + 1] * r / 4; s += `M${ecken([[o[0] + a[0] * R1, o[1] + a[1] * R1]])}Q${ecken([[o[0] + (a[0] * R1 + c[0] * R2) * 0.44, o[1] + (a[1] * R1 + c[1] * R2) * 0.44], [o[0] + c[0] * R2, o[1] + c[1] * R2]])}`; } } return strich(s, 2.6); };
  const mime = GESICHT.mime(["froh", { bx: 0.9, by: -0.5 }], [[14, 5, { bx: -0.9, by: 0 }], [REIN - 4, 5, ["staunt", { bx: 0, by: 0 }]], [REIN + 6, 6, ["kneift", { mb: 9, bl: 0 }]], [REIN + 14, 5, { da: 0 }], [NAH + 10, 6, ["ruhig", { da: 1, auf: 1, bx: 0, by: 0, mb: 8, mk: 0, rot: 1 }]], [NAH + 26, 5, { bx: -1 }], [NAH + 42, 5, { bx: 1 }], [NAH + 58, 5, { bx: 0, by: -0.8 }]], 11);
  const suche = (f, S, plan) => stelle(spiel(f, S, plan)).svg;
  return film("p114v", 268, function (f, R) {
    const [cx, cy, k] = zoomt(fahrt(f, NAH - 14, 32, 0.45), [960, 545, 1], [OX + 6, OY - 118, 3.7]); sicht(k);
    const dunkel = f >= AUS, p = mime(f), bauch = sanft(lin(f, NAH + 12, 10)) * (1 + 0.1 * Math.sin(f * 0.9) * lin(f, NAH + 50, 20)), drin = f >= REIN;
    let s = dunkel ? ohne(-200, -200, 2400, 1500, R) : "";
    /* Fenster und Uhr */
    const mond = lin(f, AUS, 60); s += kiste(1290, 170, 210, 250, dunkel ? INK : WEISS, 5) + (dunkel ? `<clipPath id="p114w"><rect x="1290" y="170" width="210" height="250"/></clipPath><g clip-path="url(#p114w)"><path d="M${r1(1300 + 200 * mond)},${r1(330 - 90 * Math.sin(Math.PI * mond))}a34,34 0 1 0 30,48a28,28 0 0 1 -30,-48Z" fill="${WEISS}"/>` + [[1316, 210], [1440, 200], [1470, 300], [1330, 390]].map(([x, y]) => strahlen(x, y, 0, 5, 4, 3.5).replace(/stroke="[^"]+"/, `stroke="${WEISS}"`)).join("") + "</g>" : NATUR.wolke(1400, 300, 120, { form: 1, strich: 4 * Q })) + strich("M1395,170V420M1290,295H1500", 4.5, dunkel ? WEISS : INK) + kiste(1272, 420, 246, 18, WEISS, 5);
    const zeit = 0.6 + f * 0.004 + (dunkel ? 0.34 * (f - AUS) : 0), zg = (a, l, w) => strich(`M1650,290L${ecken([[1650 + l * Math.sin(a), 290 - l * Math.cos(a)]])}`, w); s += ring(1650, 290, 58, WEISS, 5) + [0, 1, 2, 3].map(i => strich(`M${ecken([[1650 + 46 * Math.cos(i * PI2 / 4), 290 + 46 * Math.sin(i * PI2 / 4)]])}L${ecken([[1650 + 52 * Math.cos(i * PI2 / 4), 290 + 52 * Math.sin(i * PI2 / 4)]])}`, 4)).join("") + zg(zeit / 12 + 1, 28, 6) + zg(zeit, 42, 4.5);
    s += steg(60, 1990, 862, 990, 60, 24);
    /* Regal voller Ordner */
    s += kiste(X0 - 22, 140, N * P + 36, 750, WEISS, 6) + kiste(X0 - 6, 156, N * P + 4, 706, R, 4);
    REIHE.forEach((y, j) => { for (let i = 0; i < N; i++) { if (j === 2 && i === SP) continue; const neb = j === 2 && drin && Math.abs(i - SP) === 1 ? (i - SP) * 5 * bauch : 0, stoss = j === 2 && Math.abs(i - SP) === 1 ? (i - SP) * feder(f - REIN, 5, 0.9, 5) : 0; s += bei(X0 + i * P + 44 + neb, y, ordner((i * 7 + j * 5) % 11 === 3 ? INK : WEISS, i * 5 + j * 3), dreh(neb * 0.3 + stoss)); } s += kiste(X0 - 22, y, N * P + 36, 18, WEISS, 5); });
    s += kiste(X0 - 30, 128, N * P + 52, 24, INK, 5);
    /* Pflanze, Lichtschalter */
    s += [[-70, -200, -20], [-34, -250, -6], [10, -262, 6], [48, -222, 16], [80, -170, 26]].map(([x, y]) => form(`M1240,790Q${1240 + x * 0.4 - 16},${790 + y * 0.6} ${1240 + x},${790 + y}Q${1240 + x * 0.6 + 22},${790 + y * 0.5} 1240,790Z`, WEISS, 4.5)).join("") + form("M1186,784H1294L1280,886H1200Z", INK, 5);
    s += kiste(1786, 520, 44, 62, WEISS, 5) + kiste(1798, dunkel ? 550 : 534, 20, 20, INK, 3);
    /* der Ordner huscht ins Regal */
    if (!drin) { const t = f < 14 ? 0 : fahrt(f, 14, REIN - 14, 0.3), x = mische(1120, OX, t), y = mische(FY - 24, OY, sanft(lin(f, REIN - 8, 8))) - 40 * Math.sin(Math.PI * lin(f, REIN - 8, 8)), lauf_ = t > 0 && f < REIN - 8, ph = f * 1.15, bein = q => { const a = lauf_ ? Math.sin(ph + q * Math.PI) : 0.2 * (q ? 1 : -1), h = lauf_ ? Math.max(0, Math.cos(ph + q * Math.PI)) * 12 : 0; return strich(`M${q ? 14 : -14},-2L${r1((q ? 14 : -14) - a * 20)},${r1(22 - h)}h-14`, 7); }; s += bei(x, y - (lauf_ ? 5 * Math.abs(Math.sin(ph)) : 0), bein(0) + bein(1) + ordner(WEISS, 0, 0, GRUEN, true) + gesicht(p, 0), dreh(lauf_ ? -9 : 0)); }
    else s += bei(OX, OY, ordner(WEISS, 0, bauch, GRUEN, true) + (p.da > 0.03 ? gesicht(p, bauch) : ""), dreh(bauch > 0 ? 0.5 * Math.sin(f * 1.3) * lin(f, NAH + 40, 30) : 0));
    s += netz(lin(f, NAH + 20, 44));
    if (f >= REIN && f < REIN + 9) s += schlag(f - REIN, OX, OY - 100, 90, 8, 0, PI2, 22, 4);
    /* zwei suchen, zucken mit den Schultern und gehen */
    if (f < AUS + 2) {
      const zu = (x, y, b) => [[-6, 84], [10, 84]].map(([d, h], i) => ({ zu: [x + (b > 180 ? -1 : 1) * d * G, y - h * G], hand: "offen" })), auge = (x, y) => [{ zu: [x - 13 * G, y - 92 * G], hand: "offen" }, {}];
      const A = { wer: "zwei-knoten", x: 1400, y: FY, g: G, blick: 90, saat: 3, ...MIENE.ruhig, augen: "kneifen", arme: zu(1400, FY, 90) }, C = { wer: "schiebermuetze", x: 1610, y: FY + 6, g: G, blick: 90, saat: 8, ...MIENE.ruhig, augen: "kneifen", arme: zu(1610, FY + 6, 90) };
      s += suche(f, C, [[AUF, 8, { arme: HAENGT, ...MIENE.froh }], [AUF + 4, 9, { blick: 270 }], [AUF + 12, "geh", 1390, { dauer: 22 }], [AUF + 35, 9, { lehne: 24, kopf: { neig: 14 }, ...MIENE.ruhig, seh: [-0.4, 0.8] }], [AUF + 52, 8, { lehne: 0, kopf: { neig: 0 }, seh: [0, 0] }], [AUF + 58, 8, { blick: 300, arme: ZUCKT, ...MIENE.ratlos }], [WEG, 7, { arme: HAENGT, blick: 90, ...MIENE.ruhig }], [WEG + 6, "geh", 1742, { dauer: AUS - WEG - 14 }], [AUS - 8, 6, { arme: [{ zu: [1806, 556], hand: "zeigen" }, {}] }]]);
      s += suche(f, A, [[AUF - 3, 8, { arme: HAENGT, ...MIENE.froh }], [AUF, 9, { blick: 270 }], [AUF + 8, "geh", 860, { dauer: 34 }], [AUF + 43, 8, { blick: 200, ...MIENE.ruhig }], [AUF + 56, 8, { blick: 158 }], [WEG - 8, 9, { blick: 45, ...MIENE.ratlos, arme: ZUCKT }], [WEG + 6, 7, { arme: HAENGT, blick: 90, ...MIENE.ruhig }], [WEG + 11, "geh", 2150, { dauer: 40, lauf: true }]]);
    }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1142 Weg zum Briefkasten im Wald -------------------------------------- */
const p114wald = (() => {
  const F = 1000, ZB = 1700, DA = 50, KOMMT = 60, LEGT = 88, VORN = 138, LAMPE = 144, NACHT = 148, POST = 152, VOLL = 196, NOCH = 212, AUGE = -300;
  const px = z => 190 * Math.sin(z / 520 + 0.2) - 38, BX = px(ZB);
  /* Bäume, der Weg bleibt frei */
  const BAUM = Array.from({ length: 74 }, (_, i) => { const z = 60 + 3900 * Math.pow(zufall(i * 3 + 1), 0.8), x = (zufall(i * 5 + 2) - 0.5) * (1500 + z * 0.75); return [x, z, 26 + 26 * zufall(i * 7 + 3), i]; }).filter(([x, z]) => Math.abs(x - px(Math.min(z, ZB))) > (z > ZB ? 40 : 185) && !(z > 1250 && z < ZB + 160 && Math.abs(x - BX) < 330)).sort((a, b) => b[1] - a[1]);
  const PLATTEN = Array.from({ length: 21 }, (_, i) => ZB - 90 - i * 70);
  const BRIEFE = Array.from({ length: 30 }, (_, i) => ({ ab: POST + i * 1.5, seit: (zufall(i * 3) - 0.5) * 150, hoch: 150 + 130 * zufall(i * 5 + 1), w: (zufall(i * 7) - 0.5) * 50, d: 26 }));
  const brief = (w = 4) => kiste(-32, -21, 64, 42, WEISS, w) + strich("M-32,-21L0,6L32,-21", w * 0.8);
  /* Briefe, die aus dem Schlitz ragen und davor liegen */
  const STECKT = [[-44, -6, -24], [-20, -20, -8], [6, -16, 12], [34, -10, 28], [-32, 14, -50], [20, 16, 40], [-4, 4, 4]], LIEGT = [[-92, 4, -12], [-40, 14, 8], [34, 12, -6], [96, 2, 14], [-66, -14, 20], [66, -16, -18], [0, -20, 4], [-20, -40, -14], [40, -42, 10]];
  const mime = GESICHT.mime(["muede"], [[DA + 8, 5, { bx: 0.8 }], [KOMMT + 8, 5, ["staunt", { bx: 0.9, by: -0.2 }]], [LEGT - 4, 6, ["froh", { bx: 0.4, by: 0.3 }]], [LEGT + 14, 8, ["skeptisch", { bx: 0 }]], [POST + 12, 5, ["staunt", { bx: 0 }]], [POST + 28, 6, ["lacht"]], [VOLL - 6, 6, ["staunt"]], [VOLL + 4, 5, ["angst", { bx: 0, by: 0.6 }]], [NOCH - 8, 4, { bx: -0.8, by: 0.2 }], [NOCH, 3, ["kneift"]], [NOCH + 14, 7, ["selig"]]], 5);
  return film("p114w", 252, function (f, R, S) {
    const nacht = f >= NACHT, wz = mische(ZB - 130, 130, fahrt(f, LEGT, VORN - LEGT, 0.2));
    const CZ = RAUM0(f), CY = bahn(f, AUGE, [30, 24, -262], [LEGT, 30, -330], [POST + 20, 34, -218]), CX = mische(px(Math.max(0, Math.min(CZ + 420, ZB))), 0, klemme(-CZ / 700) * 0.6);
    function RAUM0(f) { return f < LEGT ? mische(-780, ZB - 620, fahrt(f, 8, DA - 8, 0.3)) : f < POST ? Math.min(ZB - 620, mische(ZB - 620, -640, fahrt(f, LEGT + 2, VORN - LEGT + 4, 0.25))) : mische(-640, ZB - 560, fahrt(f, POST + 2, VOLL - POST, 0.3)) + 70 * sanft(lin(f, NOCH + 6, 24)); }
    const m = z => F / Math.max(z - CZ, 1), P = (x, y, z) => [960 + (x - CX) * m(z), 540 + (y - CY) * m(z), m(z)], w = (k, v = 5) => { Q = klemme(Math.pow(k, 0.5), 0.45, 1.25); return v; };
    let s = nacht ? ohne(-20, -20, 1960, 1120, R) : ""; Q = 1;
    const DING = [];
    if (nacht) { const q = P(px(0) + 176, 0, 90); if (90 - CZ > 60) s += `<ellipse cx="${r1(q[0])}" cy="${r1(q[1])}" rx="${r1(420 * q[2])}" ry="${r1(150 * q[2])}" fill="${PAPIER}"/>`; const b = P(BX, 0, ZB); s += `<ellipse cx="${r1(b[0])}" cy="${r1(b[1])}" rx="${r1(330 * b[2])}" ry="${r1(80 * b[2])}" fill="${PAPIER}"/>`; }
    /* Gras */
    for (let i = 0; i < 46; i++) { const z = 40 + 2600 * zufall(i * 11 + 5), x = (zufall(i * 13 + 2) - 0.5) * 2200; if (z - CZ < 120 || Math.abs(x - px(z)) < 90) continue; const q = P(x, 0, z); w(q[2]); s += strich(`M${q[0] - 14 * q[2]},${q[1] - 22 * q[2]}L${q[0]},${q[1]}L${q[0] + 3 * q[2]},${q[1] - 32 * q[2]}M${q[0]},${q[1]}L${q[0] + 18 * q[2]},${q[1] - 20 * q[2]}`, 3.4); }
    /* Platten springen unter den Füßen auf */
    PLATTEN.forEach((z, i) => { if (z - CZ < 70 || f < LEGT || z < wz - 34 && f < VORN) return; const alt = lin(z, wz - 34, 40), u = f >= VORN ? 1 : klemme(alt), h = 16 * Math.sin(Math.PI * u), x = px(z), a = [[-62, -24], [58, -28], [66, 22], [-56, 26]].map(([dx, dz], j) => P(x + dx + 9 * zufall(i * 4 + j), -h, z + dz)); w(a[0][2]); s += eck(a.map(q => [q[0], q[1] + 9 * q[2]]), INK, 4) + eck(a, WEISS, 4.5); });
    /* Bäume: Stamm und Krone */
    for (const [x, z, r, i] of BAUM) if (z - CZ > 90) DING.push([z, () => { const q = P(x, 0, z), k = q[2], o = P(x, -1150, z); w(k); const fuell = nacht ? (i % 3 ? R : INK) : i % 5 === 0 ? INK : i % 5 === 2 ? R : WEISS; let t = ""; if (o[1] > -420 * k - 40) { const g = (0.8 + 0.5 * zufall(i)) * k; t += form(MENSCH.rund([[-330, 20], [-380, -170], [-230, -330], [10, -390], [250, -320], [370, -150], [310, 40], [120, 90], [-140, 100]].map(([a, b]) => [o[0] + a * g, o[1] + 120 * k + b * g])), nacht || i % 3 === 0 ? R : WEISS, 4.5); }
      t = form(`M${q[0] - r * 1.5 * k},${q[1]}Q${q[0] - r * k},${q[1] - 40 * k} ${q[0] - r * 0.9 * k},${q[1] - 160 * k}L${q[0] - r * 0.7 * k},${Math.max(o[1], -60)}H${q[0] + r * 0.7 * k}L${q[0] + r * 0.9 * k},${q[1] - 160 * k}Q${q[0] + r * k},${q[1] - 40 * k} ${q[0] + r * 1.5 * k},${q[1]}Q${q[0]},${q[1] + 14 * k} ${q[0] - r * 1.5 * k},${q[1]}Z`, fuell, 5) + (fuell !== INK && k > 0.35 ? strich([[-0.3, 200, 60], [0.35, 330, 70], [-0.1, 470, 50], [0.3, 620, 60]].map(([a, h, l]) => `M${q[0] + a * r * k},${q[1] - h * k}v${-l * k}`).join(""), 3) : "") + (o[1] > -420 * k - 40 ? t : ""); return t; }]);
    /* Briefkasten */
    if (ZB - CZ > 60) DING.push([ZB, () => { const q = P(BX, 0, ZB), k = q[2], voll = lin(f, POST + 26, VOLL - POST - 26), qu = f >= NOCH ? 1 + 0.1 * Math.exp(-(f - NOCH) / 9) * Math.cos((f - NOCH) * 0.7) : 1 + 0.05 * voll, zu = f >= POST + 14; w(k); Q = 1 / k * Math.min(1.25, Math.sqrt(k)); let t = kiste(-13, -140, 26, 142, WEISS, 5) + strich("M-13,-60L-48,4M13,-60L48,4", 9);
      /* Fahne */
      const fa = -90 * sanft(lin(f, POST + 18, 6)); t += gedreht(96, -190, fa + 90 + feder(f - POST - 24, 14, 0.8, 7), strich("M0,0V-84", 8) + form("M0,-86H48L36,-68L48,-50H0Z", GRUEN, 4.5)) + "";
      let b = form("M-96,-132V-300Q-96,-372 0,-372Q96,-372 96,-300V-132Z", WEISS, 6) + form("M-112,-292Q-112,-392 0,-392Q112,-392 112,-292Q92,-312 0,-312Q-92,-312 -112,-292Z", INK, 5) + strich("M-70,-150H70", 4);
      const p = mime(f); b += GESICHT.miene(0, -262, 1.12, { ...p, mb: 0 }, { ab: 38, w: 5 * Q });
      const auf = f < POST + 12 ? (p.mo > 0.2 ? 14 : 5 + 5 * p.mk) : mische(16, 46, Math.min(1, voll * 2 + 0.3)), ml = f < POST + 12 ? 44 : 62, by = -196; b += form(`M${-ml},${by}Q0,${by - auf * 0.25} ${ml},${by}Q${ml + 6},${by + auf} ${ml - 14},${by + auf}Q0,${by + auf * 1.25} ${-ml + 14},${by + auf}Q${-ml - 6},${by + auf} ${-ml},${by}Z`, INK, 5);
      STECKT.forEach(([x, y, dr], i) => { if (voll > (i + 1) / 8 || f >= VOLL) b += gedreht(x, by + auf * 0.45 + y + (f >= NOCH ? 3 * Math.sin(i) : 0), dr, brief(4.2), 0.92); });
      if (f >= NOCH - 10) { const n = lin(f, NOCH - 10, 10); b += gedreht(mische(-190, -62, n), by + mische(-60, 26, n), mische(-60, -14, n) + 5 * Math.sin(f) * (n < 1 ? 1 : 0), brief(4.2), 1.1); }
      /* vor dem Weg: Spinnweb und Blatt */
      if (f < POST) t += ""; t += `<g transform="translate(0 -132) scale(${r1(1000 * qu) / 1000} ${r1(1000 * (2 - qu)) / 1000}) translate(0 132)">${b}</g>`;
      if (!nacht) { const u = lin(f, 36, 30), x = 26 * Math.sin(u * 9) * (1 - u), bl = f >= LEGT - 8 ? lin(f, LEGT - 8, 14) : 0; t += strich("M96,-330L150,-420M96,-300Q128,-330 124,-376M112,-356Q136,-350 134,-392", 2.6) + (bl < 1 ? gedreht(-20 + x - 150 * bl, mische(-620, -396, u) + 420 * bl * bl, 200 * (1 - u) + 20 + 200 * bl, form("M-30,0Q0,-24 34,0Q0,24 -30,0Z", WEISS, 4) + strich("M-42,0H22", 3)) : ""); }
      LIEGT.forEach(([x, y, dr], i) => { const ab = VOLL - 12 + i * 3.2, u = lin(f, ab, 7); if (u > 0) t += gedreht(x * 1.25, mische(-170, 8 + y, u * u), dr + 120 * (1 - u), brief(4.2)); });
      t += schlag(f - NOCH, 0, -250, 150, 11, Math.PI * 0.9, Math.PI * 2.1, 40, 6);
      const r = `<g transform="translate(${r1(q[0])} ${r1(q[1])}) scale(${Math.round(k * 1e4) / 1e4})">${t}</g>`; Q = 1; return r; }]);
    /* wer den Weg legt */
    if (f >= KOMMT && f < POST + 34) { const vom = f < LEGT, z = vom ? ZB - 60 : wz, k = m(z), g = 1.75 * k; if (z - CZ > 130) DING.push([z, () => { w(k); let a; const Y = P(0, 0, z)[1], xw = x => P(x, 0, z)[0];
      if (vom) { a = spiel(f, { wer: "stirnband", x: xw(BX + 760), y: Y, g, blick: 270, saat: 4, arme: HAENGT }, [[KOMMT, "geh", xw(BX + 196), { dauer: LEGT - KOMMT - 10 }], [LEGT - 9, 8, { blick: 360 }]]); Object.assign(a, miene(f, [[0, "ruhig"], [KOMMT + 8, "staunt"], [LEGT - 9, "ernst"]])); if (f > LEGT - 9) a.blick = mische(270, 360, sanft(lin(f, LEGT - 9, 8))) % 360; }
      else { const geht = f < VORN, ph = f * 0.72, X = xw(mische(px(z), px(z) + 0, 1) + 196 * (1 - sanft(lin(f, LEGT, 10))) + 86 * sanft(lin(f, VORN - 8, 8))); a = { wer: "stirnband", x: X, y: Y, g, blick: 0, saat: 4, arme: geht ? [0, 1].map(i => ({ zu: [X + (i ? 24 : -24) * g, Y - (34 + 5 * Math.sin(ph + i * Math.PI)) * g] })) : HAENGT, lid: MENSCH.lid(f, 4) }; Object.assign(a, miene(f, [[0, "froh"], [VORN, "ruhig"], [NACHT + 2, "froh"]]));
        a.beine = geht ? [0, 1].map(i => ({ fuss: [X + (i ? 7.5 : -7.5) * g, Y - 9 * Math.max(0, Math.sin(ph + i * Math.PI)) * g], winkel: 0 })) : fussstand(X, Y, g, 0); if (geht) a.huefte = [0, 1.3 * Math.abs(Math.sin(ph))]; else { const u = sanft(lin(f, VORN - 1, 5)), lx = xw(px(0) + 176), v = f > NACHT + 2 ? sanft(lin(f, NACHT + 2, 7)) : 0; a.arme = [v > 0 ? greif([X - 27 * g, Y - (80 + 4 * Math.sin(f * 0.6)) * g], v, { hand: "offen" }) : {}, greif([Math.min(lx - 6 * g, X + 28 * g), Y - 62 * g], u * (1 - v), { hand: "faust" })]; } }
      return stelle({ ...a, strich: 5 }).svg; }]); }
    /* Laterne */
    if (f >= VORN - 2 && 90 - CZ > 90) DING.push([88, () => { const q = P(px(0) + 176, -360 * (1 - fall(f, VORN - 2, LAMPE - VORN + 2)) * 1.4, 90), k = q[2]; w(k); Q = 1 / k * Math.min(1.3, Math.sqrt(k)); const an = nacht; let t = kiste(-34, -12, 68, 14, INK, 4) + kiste(-7, -290, 14, 280, INK, 3) + form("M-34,-372H34L24,-290H-24Z", an ? WEISS : R, 5) + form("M-44,-370L0,-412L44,-370Z", INK, 5); if (an) t += form("M0,-354C14,-336 16,-326 10,-312C6,-304 -6,-304 -10,-312C-16,-326 -8,-334 0,-354Z", PAPIER, 3.5) + strahlen(0, -334, 62, 92, 12, 5, 0.2); t += schlag(f - LAMPE, 0, 0, 50, 6, Math.PI, PI2, 34, 6); const r = `<g transform="translate(${r1(q[0])} ${r1(q[1])}) scale(${Math.round(k * 1e4) / 1e4})">${t}</g>`; Q = 1; return r; }]);
    /* Briefe fliegen den Weg entlang */
    if (f >= POST) BRIEFE.forEach((b, i) => { const u = lin(f, b.ab, b.d); if (u <= 0 || u >= 1) return; const z = mische(-560, ZB - 14, u), e = sanft(lin(u, 0.75, 0.25)); if (z - CZ < 90) return; DING.push([z, () => { const q = P(px(z) + b.seit * (1 - e), -mische(b.hoch + 20 * Math.sin(f * 0.4 + i), 184, e), z), k = q[2]; Q = 1 / k * Math.min(1.2, Math.sqrt(k)); const r = gedreht(q[0], q[1], b.w * (1 - e) + 14 * Math.sin(f * 0.5 + i * 2), brief(4.5), 0.95 * k); Q = 1; return r; }]); });
    DING.sort((a, b) => b[0] - a[0]); for (const d of DING) { Q = 1; s += d[1](); } Q = 1;
    return s;
  });
})();
/* ---- 1143 Dieselbe Stunde zweimal ------------------------------------------ */
const p114stunde = (() => {
  const G = 5.4, FX = 545, FY = 1010, TY = 846, PX = 868, RX = 1210, UX = 1266, UY = 262, FALLA = 8, STA = 34, HOPA = 44, DREI = 84, DREH = 94, ZWEI = 112, FALLB = 118, STB = 142, MERKT = 160, UHR = 186;
  const ZIFFER = { 2: "M-11,-15Q-9,-26 2,-26Q14,-26 13,-13Q12,-3 -12,20H15", 3: "M-11,-24H12L-1,-6Q15,-6 14,8Q12,22 -2,21Q-10,20 -13,13", 0: "M0,-26C-18,-26 -18,21 0,21C18,21 18,-26 0,-26Z" };
  const marke = g => `<g transform="rotate(-9) scale(${g})">` + ring(0, 0, 62, WEISS, 5) + ring(0, 0, 52, "none", 3) + bei(-32, 2, strich(ZIFFER[2], 7)) + ring(-12, -8, 3.6, INK, 0) + ring(-12, 10, 3.6, INK, 0) + bei(8, 2, strich(ZIFFER[3], 7), " scale(0.92)") + bei(36, 2, strich(ZIFFER[0], 7), " scale(0.8 0.92)") + "</g>";
  /* Brief: (0, 0) unten in der Mitte, steht hochkant auf dem Pult; b: Beine */
  const brief = (p, gest, R, st = 0) => `<g transform="scale(${r1((1 + st) * 1000) / 1000} ${r1((1 - st) * 1000) / 1000})">` + strich("M-46,-14V0M46,-14V0", 12) + kiste(-150, -218, 300, 206, WEISS, 6) + strich("M-150,-218L-28,-128M150,-218L28,-128M-150,-12L-60,-92M150,-12L60,-92", 3.2) + ohne(136, -215, 11, 200, R) + (gest ? bei(-92, -160, marke(0.86)) : "") + GESICHT.miene(34, -122, 1.18, p, { ab: 33, mund: 46, w: 5 * Q }) + "</g>";
  /* Uhrzeit in Stunden ab zwei Uhr */
  const zeit = f => f < STA ? mische(0.3, 0.5, lin(f, 0, STA)) : f < DREI ? 0.5 + 0.5 * Math.pow(lin(f, STA, DREI - STA), 1.5) : f < DREH ? 1 : f < ZWEI ? 1 - fahrt(f, DREH, ZWEI - DREH, 0.3) : f < STB ? 0.5 * lin(f, ZWEI + 2, STB - ZWEI - 2) : 0.5 + 0.0009 * (f - STB);
  const mA = GESICHT.mime(["staunt", { by: 0.6 }], [[FALLA + 10, 5, ["froh", { bx: -0.7 }]], [STA - 4, 3, ["kneift"]], [STA + 5, 5, ["lacht"]], [HOPA + 16, 6, ["selig"]], [DREI + 4, 5, ["staunt", { bx: 0, by: -1 }]], [FALLB + 6, 5, ["skeptisch", { bx: -0.9 }]], [STB + 3, 5, ["staunt", { bx: -1, by: -0.2 }]], [MERKT, 4, { bx: -0.9, by: -0.7 }], [MERKT + 10, 5, ["grimmig", { bx: -1, by: 0 }]], [UHR - 2, 5, ["grimmig", { bx: 0, by: -1 }]]], 3);
  const mB = GESICHT.mime(["staunt", { by: 0.6 }], [[FALLB + 10, 5, ["froh", { bx: -0.7 }]], [STB - 4, 3, ["kneift"]], [STB + 5, 5, ["lacht"]], [MERKT - 4, 5, ["froh", { bx: 1 }]], [MERKT + 4, 5, ["staunt", { bx: 1, by: -0.3 }]], [MERKT + 14, 5, ["grimmig", { bx: 1, by: 0 }]], [UHR + 2, 5, ["grimmig", { bx: 0.8, by: -1 }]]], 8);
  const mU = GESICHT.mime(["muede", { by: 0.4 }], [[DREI - 8, 5, ["ruhig", { by: -0.8 }]], [DREI + 2, 5, ["staunt", { by: -0.9 }]], [DREH + 2, 4, ["kneift"]], [ZWEI + 2, 6, ["angst", { bx: 0.4, by: 0 }]], [ZWEI + 16, 6, ["ruhig", { by: 0.4 }]], [UHR + 4, 6, ["verlegen", { bx: -0.4, by: 0.9 }]], [UHR + 18, 7, ["verlegen", { bx: 1, by: -0.7, mb: 8, mo: 0.35 }]]], 6);
  return film("p114u", 252, function (f, R, S) {
    const [cx, cy, k] = lauf(f, [[0, [980, 560, 1]], [STA, [960, 580, 1.08]], [DREI - 8, [1040, 520, 1.1]], [DREH + 4, [1220, 440, 1.42]], [ZWEI, [1200, 450, 1.38]], [STB - 8, [980, 590, 1.14]], [STB + 6, [990, 620, 1.22]], [MERKT + 6, [1050, 690, 1.72]], [UHR - 4, [1050, 680, 1.72]], [UHR + 16, [1110, 540, 1.16]], [241, [1080, 550, 1.08]]]); sicht(k);
    const t = zeit(f); let s = "";
    /* Fenster mit Nacht, der Mond läuft mit der Uhr */
    { const x = 1545, y = 150, b = 270, h = 380, w = Math.PI * (1.12 + 0.52 * t), q = [x + b / 2 + 190 * Math.cos(w), y + 330 + 250 * Math.sin(w)]; s += `<clipPath id="p114uf"><rect x="${x}" y="${y}" width="${b}" height="${h}"/></clipPath>` + ohne(x, y, b, h, R) + `<g clip-path="url(#p114uf)">` + form(`M${q[0] - 12},${q[1] - 46}A46,46 0 1 1 ${q[0] - 12},${q[1] + 46}A36,46 0 1 0 ${q[0] - 12},${q[1] - 46}Z`, WEISS, 4.5) + [[40, 70], [210, 50], [120, 150], [232, 210], [50, 260]].map(([a, c]) => strich(`M${x + a - 7},${y + c}h14M${x + a},${y + c - 7}v14`, 3.5)).join("") + form(`M${x},${y + h}V${y + 326}L${x + 50},${y + 296}L${x + 100},${y + 326}V${y + 340}H${x + 160}V${y + 300}H${x + 220}V${y + 350}H${x + b}V${y + h}Z`, INK, 3) + "</g>" + kiste(x, y, b, h, "none", 7) + strich(`M${x + b / 2},${y}V${y + h}M${x},${y + 190}H${x + b}`, 5) + kiste(x - 22, y + h, b + 44, 22, WEISS, 5); }
    /* wer stempelt */
    const st = Math.max(sanft(lin(f, STA - 12, 9)) * (1 - sanft(lin(f, STA + 7, 10))), sanft(lin(f, STB - 12, 9)) * (1 - sanft(lin(f, STB + 7, 10)))), hau = f < 90 ? fall(f, STA - 3, 3) * (1 - lin(f, STA + 3, 4)) : fall(f, STB - 3, 3) * (1 - lin(f, STB + 3, 4)), ziel = [PX - 92, TY - 160];
    const p = { wer: "nachthaube", x: FX, y: FY, g: G, blick: 66, saat: 4, arme: [{}, {}], lid: f < 30 ? 0.45 : MENSCH.lid(f, 4), beine: fussstand(FX, FY, G, 66) }; p.wer = "schirmmuetze";
    Object.assign(p, miene(f, [[0, "ruhig"], [STA - 6, "ernst"], [STA + 8, "ruhig"], [DREI + 6, "staunt"], [ZWEI + 6, "ratlos"], [STB - 6, "ernst"], [STB + 8, "ruhig"], [MERKT + 14, "ratlos"], [UHR + 4, "sorge"]])); p.seh = f > DREI + 4 && f < FALLB ? [0.9, -0.9] : f > UHR + 4 ? [0.8, 0.7] : [0.9, 0.1]; p.lehne = 10 * st;
    const ruhe = [FX + 116, TY - 34], prf = sanft(lin(f, UHR + 6, 10)), hoch = [ziel[0] - 34, ziel[1] - 96], H = prf > 0 ? punkt(ruhe, [FX + 150, FY - 66 * G], prf) : punkt(punkt(ruhe, hoch, st), [ziel[0], ziel[1] - 6], hau), wst = mische(0, prf > 0 ? -150 : -30, prf > 0 ? prf : st);
    const stempel = gedreht(H[0], H[1] + 6, wst, ring(0, -16, 19, INK, 0) + strich("M0,-6V30", 13) + form("M-34,30H34L42,54H-42Z", WEISS, 5) + kiste(-42, 54, 84, 14, INK, 3));
    p.arme = [{ zu: [FX - 60, TY - 12], hand: "faust" }, { zu: H, hand: "greif", haelt: true }];
    s += f < 0 ? "" : stelle({ ...p, vorn: stempel }).svg;
    /* Rohrpost */
    s += form(`M${PX - 176},-120V336H${PX + 176}V-120Z`, WEISS, 6) + ohne(PX + 126, -110, 47, 444, R) + strich(`M${PX - 176},150H${PX + 176}M${PX - 176},176H${PX + 176}`, 4) + kiste(PX - 200, 330, 400, 46, INK, 5);
    /* Pult */
    s += form(`M300,${TY - 26}H1620L1664,${TY + 26}H256Z`, WEISS, 6) + kiste(256, TY + 26, 1408, 30, WEISS, 6) + form(`M330,${TY + 56}V1130H1590V${TY + 56}Z`, WEISS, 6) + ohne(1552, TY + 59, 35, 190, R) + kiste(FX + 74, TY - 14, 110, 18, INK, 4);
    /* die beiden Briefe */
    const ruck = n => feder(n, 0.09, 0.75, 5), geh = (ab, n, x0, x1) => { const u = lin(f, ab, n), h = 3; return [mische(x0, x1, u), u > 0 && u < 1 ? -54 * Math.abs(Math.sin(u * Math.PI * h)) : 0]; };
    if (f >= FALLA) { const u = lin(f, FALLA, 9), a = geh(HOPA, 18, PX, RX + 22), n = sanft(lin(f, MERKT + 8, 10)) * (1 - sanft(lin(f, UHR - 4, 8))); s += u < 1 ? `<clipPath id="p114ua"><rect x="0" y="372" width="1920" height="800"/></clipPath><g clip-path="url(#p114ua)">` + bei(PX, mische(330, TY + 4, u * u), brief(mA(f), 0, R)) + "</g>" : gedreht(a[0] - 26 * n, TY + 4 + a[1], -5 * n + (a[1] ? 5 * Math.sin(f) : 0), brief(mA(f), f >= STA, R, ruck(f - FALLA - 9) + ruck(f - STA) + (f > HOPA + 18 ? ruck(f - HOPA - 18) : 0))); }
    if (f >= FALLB) { const u = lin(f, FALLB, 9), n = sanft(lin(f, MERKT + 10, 10)) * (1 - sanft(lin(f, UHR - 2, 8))); s += u < 1 ? `<clipPath id="p114ub"><rect x="0" y="372" width="1920" height="800"/></clipPath><g clip-path="url(#p114ub)">` + bei(PX, mische(330, TY + 4, u * u), brief(mB(f), 0, R)) + "</g>" : gedreht(PX + 10 * n, TY + 4, 5 * n, brief(mB(f), f >= STB, R, ruck(f - FALLB - 9) + ruck(f - STB))); }
    if (st > 0.6 && hau > 0.2) s += "";
    if (st > 0 && (Math.abs(f - STA) < 16 || Math.abs(f - STB) < 16)) s += stelle({ ...p, vorn: stempel, strich: 5 * Q }).svg.length ? `<clipPath id="p114us"><rect x="${FX + 60}" y="0" width="600" height="${TY - 30}"/></clipPath><g clip-path="url(#p114us)">` + stelle({ ...p, vorn: stempel }).svg + "</g>" : "";
    s += schlag(f - STA, ziel[0], ziel[1] + 30, 66, 9, 0, PI2, 34, 6) + schlag(f - STB, ziel[0], ziel[1] + 30, 66, 9, 0, PI2, 34, 6) + schlag(f - FALLA - 9, PX, TY, 170, 5, Math.PI, PI2, 26, 5) + schlag(f - FALLB - 9, PX, TY, 170, 5, Math.PI, PI2, 26, 5);
    /* die Uhr */
    const wa = f >= DREI && f < DREI + 9 ? 3 * Math.sin((f - DREI) * 2.2) : 0; let u = ring(0, 0, 176, INK, 0) + ring(0, 0, 152, WEISS, 4) + strich(Array.from({ length: 12 }, (_, i) => { const a = i * PI2 / 12, l = i % 3 ? 14 : 26; return `M${r1(142 * Math.cos(a))},${r1(142 * Math.sin(a))}L${r1((142 - l) * Math.cos(a))},${r1((142 - l) * Math.sin(a))}`; }).join(""), 7);
    u += GESICHT.miene(0, -46, 1.3, mU(f), { ab: 40, mund: 112, w: 5 * Q, raster: "p114u" });
    const mi = t * 360, st_ = 60 + t * 30; u += gedreht(0, 6, st_, form("M-9,14V-66H-20L0,-96L20,-66H9V14Z", GRUEN, 4.5)) + gedreht(0, 6, mi, form("M-7,20V-128H7V20Z", INK, 2)) + ring(0, 6, 13, INK, 0);
    s += gedreht(UX, UY, wa, u) + strich(f >= DREI && f < DREI + 9 ? `M${UX - 210},${UY - 60}q-18,60 0,120M${UX + 210},${UY - 60}q18,60 0,120M${UX - 236},${UY - 80}q-24,80 0,160M${UX + 236},${UY - 80}q24,80 0,160` : "M0,0", f >= DREI && f < DREI + 9 ? 5 : 0.01);
    /* eine große Hand dreht zurück */
    if (f >= DREI + 2 && f < ZWEI + 14) { const da = sanft(lin(f, DREI + 2, 8)) * (1 - sanft(lin(f, ZWEI + 3, 9))), a = (mi - 90) * Math.PI / 180, q = [UX + 112 * Math.cos(a), UY + 6 + 112 * Math.sin(a)]; S.hand ||= handZeichnen({ haltung: "tippt", ansicht: "ruecken", an: "zeigefinger", x: 0, y: 0, g: 0.42, dreh: 214, arm: 5200, strich: 6 }).ganz; s += bei(q[0] + 420 * (1 - da), q[1] - 560 * (1 - da), S.hand); }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1144 Stempel auf dem Stempel ------------------------------------------ */
const p114stempel = (() => {
  const BY = 772, SX = 960, T1 = 26, T2 = 62, T3 = 98, HALT = 126, T4 = 146, HOCH = 158, ERST = 178, T5 = 206, T6 = 218, T7 = 227;
  const ZIFFER = { 0: "M0,-26C-18,-26 -18,21 0,21C18,21 18,-26 0,-26Z", 1: "M-9,-14L3,-26V21", 2: "M-11,-15Q-9,-26 2,-26Q14,-26 13,-13Q12,-3 -12,20H15", 3: "M-11,-24H12L-1,-6Q15,-6 14,8Q12,22 -2,21Q-10,20 -13,13", 4: "M6,21V-26L-14,8H15", 5: "M12,-25H-9L-11,-4Q14,-12 14,5Q12,24 -12,18", 6: "M9,-25Q-14,-14 -12,6Q-10,22 1,21Q14,20 13,6Q10,-8 -11,2", 7: "M-13,-25H14L-3,21", 8: "M0,-3C-16,-6 -12,-26 0,-26C12,-26 16,-6 0,-3C-18,0 -16,21 0,21C16,21 18,0 0,-3Z", 9: "M-9,20Q14,10 12,-10Q10,-27 -1,-26Q-14,-25 -13,-10Q-10,3 11,-7" };
  /* Uhrzeit mit Sekunden: sie laufen weiter */
  const zeile = (t, w = 7, farbe = INK) => { const h = String(Math.floor(t / 3600)).padStart(2, "0"), m = String(Math.floor(t / 60) % 60).padStart(2, "0"), z = String(Math.floor(t) % 60).padStart(2, "0"); let s = "", x = -118; for (const [i, c] of [...(h + ":" + m + ":" + z)].entries()) { if (c === ":") { s += [-10, 10].map(y => `<circle cx="${x - 4}" cy="${y}" r="4.4" fill="${farbe}"/>`).join(""); x += 16; } else { s += bei(x + 4, 1, strich(ZIFFER[c], w, farbe)); x += 38; } } return s; };
  const jetzt = f => 35998 + (f < T5 ? f : T5 + (f - T5)) / 9;
  const abdruck = (t, g = 1, alt = 0) => `<g transform="scale(${g})">` + kiste(-146, -44, 292, 88, WEISS, 5.5) + kiste(-136, -34, 272, 68, "none", 3) + zeile(t) + (alt > 0 ? strich(`M-160,0H${r1(-160 + 320 * alt)}`, 9) : "") + "</g>";
  /* Stempel von vorn, (0, 0) Mitte der Unterkante; das Zählwerk sitzt im Bauch */
  const stempel = (p, f, R, st) => `<g transform="scale(${r1((1 + st) * 1000) / 1000} ${r1((1 - st) * 1000) / 1000})">` + ring(0, -470, 78, INK, 0) + form("M-34,-410H34L44,-330H-44Z", INK, 5) + form("M-170,-330H170Q190,-330 192,-306L206,-40H-206L-192,-306Q-190,-330 -170,-330Z", WEISS, 7) + `<path d="M150,-326H170Q186,-326 188,-306L201,-44H166Z" fill="${R}"/>` + kiste(-212, -44, 424, 44, INK, 5) + kiste(-150, -118, 300, 66, INK, 4) + `<g transform="translate(0 -84) scale(0.92)">${zeile(jetzt(f), 7.5, WEISS)}</g>` + form("M-16,-126H16L0,-108Z", GRUEN, 3) + GESICHT.miene(0, -252, 1.75, p, { ab: 40, mund: 48, w: 6 * Q }) + "</g>";
  const mime = GESICHT.mime(["ruhig", { bx: -0.8, by: 0.5 }], [[T1 - 8, 4, ["grimmig", { bx: 0, by: 1 }]], [T1 + 6, 6, ["froh", { bx: 0.8, by: 0.8 }]], [T1 + 20, 6, ["froh", { bx: -0.8, by: 0.6 }]], [T2 - 6, 4, ["grimmig", { by: 1 }]], [T2 + 6, 6, ["froh", { bx: 0.8, by: 0.8 }]], [T2 + 20, 6, ["froh", { bx: -0.8, by: 0.6 }]], [T3 - 6, 4, ["grimmig", { by: 1 }]], [T3 + 6, 6, ["lacht"]], [HALT, 6, ["skeptisch", { bx: 0, by: 1 }]], [T4 - 6, 4, ["grimmig", { by: 1 }]], [T4 + 5, 5, ["froh", { by: 0.9 }]], [ERST, 6, ["skeptisch", { by: 1 }]], [ERST + 12, 4, ["staunt", { by: 1 }]], [T5 - 6, 3, ["grimmig", { by: 1 }]], [T5 + 4, 3, ["staunt", { by: 1 }]], [T6 - 3, 2, ["grimmig", { by: 1 }]], [T7 + 3, 6, ["muede", { by: 1 }]]], 4);
  /* was auf dem Band kommt */
  const WARE = [
    [T1, 0.62, -258, () => form("M-190,-14C-150,-150 -116,-214 0,-214C116,-214 150,-150 190,-14Z", WEISS, 6) + strich("M-110,-96C-60,-122 60,-122 110,-96M-66,-160C-30,-176 30,-176 66,-160", 4.5) + form("M-206,-22H206L186,0H-186Z", WEISS, 5)],
    [T2, 0.62, -286, () => kiste(-150, -240, 300, 240, WEISS, 6) + strich("M-150,-190H150M-34,-240V-190M34,-240V-190", 4.5) + form("M-150,-240L-104,-284H196L150,-240Z", WEISS, 5) + form("M150,-240L196,-284V-44L150,0Z", WEISS, 5)],
    [T3, 0.6, -84, () => "" ]];
  return film("p114z", 250, function (f, R) {
    const SCHLAEGE = [T1, T2, T3, T4, T5, T6, T7], [cx, cy, k] = lauf(f, [[0, [960, 520, 1]], [HALT - 14, [960, 520, 1]], [HALT + 6, [960, 560, 1.18]], [T4 + 4, [960, 580, 1.24]], [HOCH + 10, [960, 640, 1.55]], [ERST + 14, [960, 665, 1.75]], [T5 - 4, [960, 660, 1.6]], [T7 + 4, [960, 620, 1.4]], [238, [960, 610, 1.36]]]); sicht(k);
    const bebt = SCHLAEGE.reduce((a, t) => a + feder(f - t, 7, 1.1, 4), 0);
    /* Höhe des Stempels über dem Band */
    const OBEN = 250, tief = [214, 240, 78, 0, 0, 0, 0]; let hy = OBEN, st = 0;
    SCHLAEGE.forEach((t, i) => { const z = i < 3 ? tief[i] * 0.62 : 0, hoch = i < 3 ? OBEN + 90 : i === 3 ? 230 : 150, ab = i < 4 ? 14 : 7, r = i < 3 ? 13 : i === 3 ? 26 : 5; if (f >= t - ab && f < t) { const u = lin(f, t - ab, ab), vorher = i > 4 ? 60 : i === 4 ? 200 : OBEN; hy = u < 0.72 ? mische(vorher, hoch, sanft(u / 0.72)) : mische(hoch, z, ((u - 0.72) / 0.28) ** 2); } else if (f >= t && f < t + r) { const u = lin(f, t + (i < 4 ? 4 : 1), r - (i < 4 ? 4 : 1)); hy = mische(z, i < 3 ? OBEN : i === 3 ? 200 : 60, sanft(u)); st = 0.07 * Math.exp(-(f - t) / 3) * Math.cos((f - t) * 0.9); } else if (f >= t + r && i >= 3) hy = i === 3 ? 200 : 60; });
    if (f >= T7 + 5) hy = mische(60, 128, sanft(lin(f, T7 + 6, 10)));
    let s = "";
    /* Gestell */
    s += kiste(SX - 330, 40, 660, 60, WEISS, 6) + kiste(SX - 300, 96, 44, 720, WEISS, 6) + kiste(SX + 256, 96, 44, 720, WEISS, 6) + ohne(SX + 280, 100, 17, 712, R) + kiste(SX - 34, 60, 68, Math.max(BY - hy - 520 - 60, 10), WEISS, 5) + strich(Array.from({ length: 9 }, (_, i) => `M${SX - 34},${BY - hy - 560 - i * 26}h68`).filter((_, i) => BY - hy - 560 - i * 26 > 104).join(""), 3.5);
    /* Band */
    const LAUF = [[0, 0], [T1 - 10, 420], [T1 + 6, 420], [T2 - 10, 1040], [T2 + 6, 1040], [T3 - 10, 1660], [T3 + 6, 1660], [HALT, 2280], [250, 2280]]; let v = 0; for (let i = 1; i < LAUF.length; i++) if (f >= LAUF[i - 1][0]) v = mische(LAUF[i - 1][1], LAUF[i][1], sanft(lin(f, LAUF[i - 1][0], LAUF[i][0] - LAUF[i - 1][0])));
    s += form(`M250,${BY}H1670A56,56 0 0 1 1670,${BY + 112}H250A56,56 0 0 1 250,${BY}Z`, WEISS, 7) + strich(`M250,${BY + 22}H1670A34,34 0 0 1 1670,${BY + 90}H250A34,34 0 0 1 250,${BY + 22}Z`, 4); for (let i = 0; i < 6; i++) { const x = 250 + i * 284; s += ring(x, BY + 56, 27, i % 2 ? WEISS : INK, 5) + gedreht(x, BY + 56, v * 1.2, strich("M-14,0H14M0,-14V14", 5, i % 2 ? INK : WEISS)); } s += strich(Array.from({ length: 17 }, (_, i) => { const x = 250 + ganz(i * 84 + v, 1428); return `M${x},${BY + 3}v16`; }).join(""), 5) + strich(`M420,${BY + 112}L380,1000M1500,${BY + 112}L1540,1000M340,1000H424M1496,1000H1580`, 11);
    /* Ware 1 Brot, 2 Paket, 3 eine Person, 4 leer */
    const wx = i => SX - 420 - i * 620 + v;
    const brot = (i, n, y) => { const x = wx(i); if (x < -260 || x > 2160) return ""; const d = f - n, p = d >= 0 ? 1 + 0.1 * Math.exp(-d / 5) * Math.cos(d * 0.8) : 1; return `<g transform="translate(${r1(x)} ${BY}) scale(${r1(p * 1e3) / 1e3} ${r1((2 - p) * 1e3) / 1e3})">` + WARE[i][3]() + (d >= 0 ? bei(0, y, abdruck(jetzt(n), 0.68)) : "") + "</g>"; };
    s += brot(0, T1, -84) + brot(1, T2, -112);
    { const x = wx(2); if (x > -260 && x < 2160) { const d = f - T3, g = 4.1, duck = f > T3 - 5 && d < 8 ? 1 : sanft(lin(f, T3 - 14, 9)) * (d > 8 ? 1 - sanft(lin(f, T3 + 8, 8)) : 1), p = { wer: "", x, y: BY + 2, g, blick: d < 10 ? 0 : 0, saat: 3, arme: duck > 0 ? [0, 1].map(i => greif([x + (i ? 17 : -17) * g, BY - 68 * g + 30 * duck], duck, { hand: "offen" })) : HAENGT, huefte: [0, 9 * duck], lid: MENSCH.lid(f, 3), beine: fussstand(x, BY + 2, g, 0) }; Object.assign(p, miene(f, [[0, "ruhig"], [T3 - 26, "staunt"], [T3 - 10, "sorge"], [T3, "schwindel"], [T3 + 10, "ratlos"]])); if (f < T3) p.seh = [0.2, -1]; s += stelle(p).svg; if (d >= 0) s += bei(x, BY - 86 * g + 9 * g * duck * 0.8, abdruck(jetzt(T3), 0.4)); } }
    /* Abdrücke auf dem Band, der erste veraltet */
    if (f >= T4) { const drauf = (t, x, y, w) => f >= t ? gedreht(x, y, w, abdruck(jetzt(t), 1, t === T4 && f > ERST + 14 ? 0 : 0)) : ""; s += eck([[SX - 236, BY - 4], [SX + 236, BY - 4], [SX + 262, BY + 128], [SX - 262, BY + 128]], WEISS, 5) + drauf(T4, SX, BY + 62, 0) + drauf(T5, SX + 16, BY + 58, 7) + drauf(T6, SX - 14, BY + 66, -8) + drauf(T7, SX + 4, BY + 60, 3); }
    else if (f >= HALT) s += eck([[SX - 236, BY - 4], [SX + 236, BY - 4], [SX + 262, BY + 128], [SX - 262, BY + 128]], WEISS, 5);
    s += bei(SX, BY - hy + (f >= T4 - 1 ? 62 * (1 - klemme(hy / 120)) : 0), stempel(mime(f), f, R, st));
    SCHLAEGE.forEach((t, i) => { const z = i < 3 ? BY - tief[i] * 0.62 : BY + 40; s += schlag(f - t, SX - 220, z, 24, 4, 2.6, 3.9, 46, 7) + schlag(f - t, SX + 220, z, 24, 4, -0.75, 0.55, 46, 7); });
    /* Blick vom alten Abdruck zum Zählwerk */
    if (f >= ERST - 4 && f < T5 - 6) { const u = lin(f, ERST - 4, 8); s += strich(`M${SX + 214},${BY + 62}q${70 * u},${-90 * u} 0,${-180 * u}`, 5) + (u >= 1 ? strich(`M${SX + 214},${BY - 118}l28,4M${SX + 214},${BY - 118}l12,26`, 5) : ""); }
    return kamera(cx, cy + bebt, k, s);
  });
})();
/* ---- 1145 Teig über dem Rand ----------------------------------------------- */
const p114teig = (() => {
  const E = [960, 756], PLATZ = [[400, 290], [960, 290], [1520, 290], [400, 756], E, [1520, 756]], D1 = 22, D2 = 48, D3 = 78, NOCH = 100, NOCH2 = 118, LOS = 132, ZEIG = [[150, 0], [171, 1], [190, 0], [207, 1], [222, 0.5]];
  const stern = (r, q = 0.56) => "M" + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * q : r; return r1(k * Math.cos(a)) + "," + r1(k * Math.sin(a)); }).join("L") + "Z";
  const teig = (s, mehr = 0) => Array.from({ length: 12 }, (_, i) => { const a = i * PI2 / 12, r = 172 + 26 * (0.5 + 0.5 * Math.sin(i * 5.3 + s)); return [r * Math.cos(a) * 1.04, r * Math.sin(a)]; });
  const klecks = s => `<g>` + bei(0, 13, rundform(teig(s), WEISS, 5)) + rundform(teig(s), WEISS, 5.5) + strich("M-96,-70q40,-44 96,-46M-118,30q-4,-24 4,-44", 3.4) + "</g>";
  /* fertiger Keks: Stern mit Dicke, alle gleich */
  const keks = (p, R) => bei(0, 15, form(stern(196), WEISS, 5)) + `<g transform="translate(0 15)"><path d="${stern(192)}" fill="${R}"/></g>` + form(stern(196), WEISS, 6) + [[-72, 116], [72, 116], [0, -140], [-128, -34], [128, -34]].map(([x, y]) => strich(`M${x - 5},${y}h10`, 5)).join("") + GESICHT.miene(0, -12, 1.12, p, { ab: 32, mund: 50, w: 5 * Q });
  const RAND = "M" + [[184, -54], [114, 37], [126, 173]].map(q => q.join(",")).join("L");
  const mGleich = ["ruhig", { by: 0.1 }];
  const mAlle = GESICHT.mime(mGleich, [[D3 + 6, 6, ["staunt", { bx: 0.4, by: 0.8 }]], [LOS, 6, ["skeptisch", { bx: 0.4, by: 0.7 }]]], 5);
  const mForm = GESICHT.mime(["grimmig", { by: 0.5 }], [[D1 + 5, 5, ["froh", { by: 0.5 }]], [D2 - 6, 4, ["grimmig", { by: 0.5 }]], [D2 + 5, 5, ["froh", { by: 0.5 }]], [D3 - 6, 4, ["grimmig", { by: 0.6 }]], [D3 + 8, 6, ["skeptisch", { bx: 0.95, by: 0.3 }]], [NOCH - 4, 3, ["kneift"]], [NOCH + 7, 5, ["staunt", { bx: 1, by: 0.2 }]], [NOCH2 - 4, 3, ["kneift"]], [NOCH2 + 8, 6, ["grimmig", { bx: 1, by: 0.2 }]], [ZEIG[0][0] - 8, 5, ["staunt", { bx: 0.4, by: -1 }]], [ZEIG[0][0] - 1, 5, ["angst", { bx: 0.4, by: -1 }]], [ZEIG[1][0] - 5, 5, ["froh", { bx: 1, by: -0.3 }]], [ZEIG[2][0] - 5, 4, ["angst", { bx: 0.4, by: -1 }]], [ZEIG[3][0] - 5, 4, ["froh", { bx: 1, by: -0.4 }]], [ZEIG[4][0] - 5, 6, ["verlegen", { bx: 0.8, by: -1 }]]], 3);
  const mTeig = GESICHT.mime(["staunt", { bx: -1, by: 0 }], [[D3 + 16, 5, ["froh", { bx: -1 }]], [NOCH - 3, 3, ["kneift"]], [NOCH + 7, 5, ["lacht"]], [NOCH2 - 3, 3, ["kneift"]], [NOCH2 + 8, 5, ["selig"]], [ZEIG[0][0] - 6, 5, ["skeptisch", { bx: -0.4, by: -1 }]], [ZEIG[0][0] - 1, 5, ["lacht"]], [ZEIG[1][0] - 5, 4, ["angst", { bx: -0.1, by: -1 }]], [ZEIG[2][0] - 5, 5, ["froh", { bx: -1, by: -0.2 }]], [ZEIG[3][0] - 5, 4, ["angst", { bx: -0.1, by: -1 }]], [ZEIG[4][0] - 5, 6, ["verlegen", { bx: -0.9, by: -1 }]]], 7);
  return film("p114t", 240, function (f, R, S) {
    const [cx, cy, k] = lauf(f, [[0, [960, 470, 0.93]], [D1 + 8, [960, 480, 0.94]], [D3 - 12, [960, 550, 1.03]], [D3 + 14, [1030, 700, 1.55]], [LOS + 4, [1040, 706, 1.62]], [ZEIG[0][0] - 1, [1040, 660, 1.42]], [228, [1040, 650, 1.38]]]); sicht(k);
    const HIEBE = [D1, D2, D3, NOCH, NOCH2], wo = [2, 3, 4, 4, 4]; let s = "";
    /* Blech mit Löchern */
    s += kiste(96, 40, 1728, 1000, WEISS, 7) + kiste(126, 70, 1668, 940, "none", 4) + form("M700,40V8H1220V40", INK, 5) + form("M700,1040V1072H1220V1040", INK, 5) + strich(Array.from({ length: 25 }, (_, i) => Array.from({ length: 13 }, (_, j) => `M${168 + i * 66},${120 + j * 70}h0.1`).join("")).join(""), 6);
    /* Teig und Kekse */
    PLATZ.forEach(([x, y], i) => { const t = [-1, -1, D1, D2, D3, 999][i], n = f - t; if (i === 4 && f >= D3) return; s += n >= 0 ? gedreht(x, y, 0, keks(mAlle(f), R), t < 0 ? 1 : 1 + feder(n, 0.1, 0.9, 4)) : bei(x, y, klecks(i * 7)); });
    /* Handweg: hebt, fährt, drückt */
    let h = 1, pos = PLATZ[2], drueckt = 0; const hub = (t, vor, nach) => f < t ? 1 - (lin(f, t - vor, vor)) ** 2 : f < t + nach ? sanft(lin(f, t + 4, nach - 4)) : 1;
    if (f < D1 + 12) h = hub(D1, 7, 12); else if (f < D2 + 12) { pos = punkt(PLATZ[2], PLATZ[3], sanft(lin(f, D1 + 9, D2 - D1 - 16))); h = hub(D2, 7, 12); } else if (f < D3) { pos = punkt(PLATZ[3], E, sanft(lin(f, D2 + 9, D3 - D2 - 16))); h = hub(D3, 7, 12); } else { pos = E; h = 0; drueckt = [NOCH, NOCH2].reduce((a, t) => a + (f >= t - 6 && f < t + 9 ? sanft(lin(f, t - 6, 6)) * (1 - sanft(lin(f, t + 3, 6))) : 0), 0); }
    const X = pos[0], Y = pos[1] - 92 * h, zit = drueckt > 0.5 ? 4 * Math.sin(f * 2.6) : 0;
    /* der Teig quillt unter der Form heraus */
    const aus = f < D3 ? 0 : 0.5 * fahrt(f, D3, 9, 0.3) + feder(f - D3 - 7, 0.1, 0.8, 5) + 0.26 * sanft(lin(f, NOCH, 7)) + feder(f - NOCH - 5, 0.08, 0.8, 5) + 0.24 * sanft(lin(f, NOCH2, 7)) + feder(f - NOCH2 - 5, 0.08, 0.8, 5);
    const zeigt = f < ZEIG[0][0] - 12 ? null : ZEIG.reduce((v, [t, z]) => mische(v, z, sanft(lin(f, t - 9, 9))), 0), angst = zeigt === null ? 0 : sanft(lin(f, ZEIG[0][0], 8)) * zeigt;
    if (f >= D3) { const L = aus * (1 - 0.1 * angst), z = angst * 2.4 * Math.sin(f * 1.9), P = [[60, -60], [120 + 60 * L, -78 * L - 34], [150 + 170 * L, -96 * L - 6], [150 + 236 * L, 24 + 10 * L], [150 + 180 * L, 70 + 78 * L], [110 + 80 * L, 90 + 60 * L], [50, 90]].map(([a, b]) => [a + z, b]); s += bei(X, Y, bei(0, 14, rundform(P, WEISS, 5)) + rundform(P, WEISS, 6) + (L > 0.25 ? GESICHT.miene(150 + 118 * L + z, 8 + 14 * L, 0.5 + 0.62 * L, mTeig(f), { ab: 30, mund: 42, w: 5 * Q, raster: "p114t" }) + strich(`M${150 + 60 * L},${-58 * L - 4}q${40 * L},${-14 * L} ${78 * L},${-4 * L}`, 3.4) : "")); }
    /* die Form, schwarz, mit Rand; grün, wo der Teig über den Rand geht */
    const G = 1 + 0.1 * h - 0.02 * drueckt; s += h > 0.05 ? `<g transform="translate(${r1(pos[0] + 16 * h)} ${r1(pos[1] + 24 * h)})"></g>` : "";
    s += gedreht(X + zit, Y, zit * 0.3, form(stern(214), WEISS, 6) + form(stern(194), INK, 4) + (f >= D3 + 4 ? strich(RAND, 17) + strich(RAND, 9, GRUEN) : "") + GESICHT.miene(-6, -8, 1.2, mForm(f), { ab: 32, mund: 52, w: 5 * Q }).replaceAll(`stroke="${INK}"`, `stroke="${WEISS}"`), G);
    HIEBE.forEach((t, i) => { const q = PLATZ[wo[i]]; s += schlag(f - t, q[0], q[1], 214, 9, 0.2, PI2 - 0.6, 40, 6); });
    /* Hand hält die Spitze, geht fort und zeigt dann abwechselnd */
    S.halt ||= handZeichnen({ haltung: "greift", ansicht: "vorn", an: "zeigefinger", x: 0, y: 0, g: 0.5, dreh: 196, arm: 3400, strich: 6, vor: [0, 1] }); S.zeig ||= handZeichnen({ haltung: "zeigt", ansicht: "ruecken", an: "zeigefinger", x: 0, y: 0, g: 0.52, dreh: 190, arm: 3400, strich: 6 }).ganz;
    if (f < LOS + 12) { const weg_ = sanft(lin(f, LOS, 11)); s += bei(X + zit + 10, Y - 178 * G - 900 * weg_, S.halt.ganz); }
    if (zeigt !== null) { const da = 1 - sanft(lin(f, ZEIG[0][0] - 12, 11)), a = [E[0] + 70, E[1] - 226], b = [E[0] + 312, E[1] - 176], q = punkt(a, b, zeigt), tipp = f > 226 ? 0 : ZEIG.slice(0, 4).reduce((v, [t]) => v + feder(f - t, 20, 0.9, 5), 0); s += bei(q[0], q[1] - 800 * da + tipp - 34 * Math.sin(Math.PI * zeigt) - (f > ZEIG[4][0] ? 0 : 0), S.zeig); }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1146 Dinge sortieren sich ein ------------------------------------------ */
const p114ordnung = (() => {
  const G = 4.7, BY = 940, RX = 1250, RB = 700, RH = 840, ROLLT = 40, RY = BY - 34, REIN = [58, 76, 92, 107, 124], SIEHT = 142, TRITT = 168, DRIN = 188, STEHT = 200;
  /* Umrisse der Dinge, (0, 0) unten in der Mitte: [Umriss, Innenlinien, Gesicht x, y, g] */
  const KANNE = "M-62,0H62C92,-30 96,-84 70,-124H-70C-78,-112 -84,-100 -86,-88L-128,-128L-146,-112L-92,-34C-86,-18 -76,-8 -62,0ZM74,-112C150,-128 150,-20 82,-30L86,-48C124,-46 122,-104 80,-94ZM-54,-124C-46,-152 -18,-156 -16,-158A16,16 0 1 1 16,-158C18,-156 46,-152 54,-124Z";
  const DINGE = [
    { d: KANNE, l: "M-70,-124H70", p: [0, -66, 1], x: 292, wo: [-178, -560] },
    { d: "M-46,0H46V-236H-46Z", l: "M-46,-206H46M-46,-34H46M-46,-46H46", p: [0, -132, 0.86], x: 476, wo: [36, -520] },
    { d: "M0,0A84,84 0 1 1 0.1,0Z", l: "M-62,-140C-30,-116 -30,-48 -60,-26M62,-140C30,-116 30,-48 60,-26", p: [0, -84, 0.74], x: 604, wo: [-236, -330] },
    { d: "M-62,0H62L78,-96H58C96,-112 104,-150 86,-176C70,-196 44,-188 40,-168C48,-214 26,-250 0,-250C-26,-250 -48,-214 -40,-168C-44,-188 -70,-196 -86,-176C-104,-150 -96,-112 -58,-96H-78Z", l: "M-78,-96H78M0,-250V-140M-40,-168L-14,-110M40,-168L14,-110", p: [0, -52, 0.8], x: 96, wo: [-34, -244] },
    { d: "M-108,0H108V-64H82V-122H30V-64H-108Z", l: "M-108,-64H82M-86,-16H86", p: [-32, -36, 0.62], x: 794, wo: [-196, -84] } ];
  const mimen = DINGE.map((_, i) => GESICHT.mime([["muede", {}], ["skeptisch", { bx: 0.8 }], ["ruhig", { bx: -0.6 }], ["muede", {}], ["schlaeft", {}]][i], [[16 + i * 2, 5, ["staunt", { bx: 1, by: -0.6 }]], [ROLLT + 4 + i * 2, 6, ["froh", { bx: 1, by: -0.5 }]], [REIN[i] - 4, 3, ["kneift"]], [REIN[i] + 10, 4, ["selig"]], [REIN[i] + 24, 6, ["ruhig", { bx: 0, by: 0 }]], [SIEHT + 2 + i, 6, ["skeptisch", { bx: 1, by: 0 }]], [DRIN + 2 + i, 6, ["froh", { bx: 0.9, by: 0 }]], [STEHT + 10 + i, 7, ["ruhig", { bx: 0, by: 0 }]]], i * 3 + 2));
  return film("p114o", 246, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [900, 540, 1]], [ROLLT, [960, 540, 1]], [REIN[1], [990, 540, 1.02]], [REIN[4] + 6, [1060, 540, 1.04]], [SIEHT + 8, [1360, 560, 1.26]], [TRITT - 4, [1360, 560, 1.26]], [DRIN + 6, [1250, 530, 1.08]], [234, [1250, 530, 1.04]]]); sicht(k);
    /* die Person schiebt, das Regal folgt ihrem Gang */
    const PX0 = RX + RB / 2 + 114;
    let p = spiel(f, { wer: "schnauzer", x: 2980, y: BY, g: G, blick: 270, saat: 6, arme: HAENGT }, [[4, "geh", PX0 - 2, { dauer: ROLLT - 4 }], [ROLLT + 4, 9, { blick: 290 }]]);
    const rx = Math.max(f < ROLLT ? p.x - RB / 2 - 112 : RX, RX) - (f >= ROLLT ? feder(f - ROLLT, 8, 0.7, 5) : 0), ruck = REIN.reduce((a, t) => a + feder(f - t - 8, 5, 1.2, 4), 0); let s = "";
    /* Regal: weiß, die Aussparungen schwarz in genauer Form */
    const FACH = [214, -22]; const korpus = (x, y) => { let g = kiste(-RB / 2, -RH, RB, RH, WEISS, 7) + ohne(RB / 2 - 26, -RH + 4, 22, RH - 8, R) + kiste(-RB / 2 + 18, -RH + 18, RB - 62, RH - 36, "none", 3) + form(`M${-RB / 2 - 20},${-RH}H${RB / 2 + 20}V${-RH - 26}H${-RB / 2 - 20}Z`, WEISS, 6); for (const q of [-290, -97, 97, 290]) g += ring(q, 14, 19, INK, 4) + ring(q, 14, 6, WEISS, 2); return bei(x, y, g); };
    s += korpus(rx, RY);
    /* die Person */
    const schrank = f < DRIN, fx = RX + FACH[0], fy = RY + FACH[1];
    const loch = { wer: "", x: rx + FACH[0], y: RY + FACH[1], g: G, blick: 0, saat: 6, arme: HAENGT, beine: fussstand(rx + FACH[0], RY + FACH[1], G, 0) };
    s += stelle({ ...loch, strich: 15 * Q }).svg.replaceAll(`"${WEISS}"`, `"${INK}"`);
    if (f < ROLLT + 4) { const u = 1 - sanft(lin(f, ROLLT - 3, 7)); p.arme = [greif([rx + RB / 2 + 6, BY - 58 * G], u, { hand: "flach" }), greif([rx + RB / 2 + 6, BY - 48 * G], u, { hand: "flach" })]; }
    Object.assign(p, miene(f, [[0, "muehe"], [ROLLT + 2, "froh"], [REIN[0], "staunt"], [REIN[2], "froh"], [SIEHT, "ratlos"], [SIEHT + 14, "staunt"], [TRITT - 4, "ernst"], [DRIN, "froh"]]));
    if (f >= ROLLT + 4 && f < TRITT - 12) { const w = sanft(lin(f, SIEHT + 12, 7)); if (w > 0) p.arme = [greif([p.x - 6 * G, BY - 52 * G], w, { hand: "zeigt" }), {}]; p.seh = f > SIEHT ? [-0.9, 0.2] : [-0.9, -0.2]; }
    if (f >= TRITT - 12) { /* zwei Schritte hinein */ const u = lin(f, TRITT, DRIN - TRITT), t = sanft(u), x = mische(p.x, fx, t), y = mische(BY, fy, sanft(lin(f, TRITT + 2, 9))), l1 = Math.sin(Math.PI * klemme(u * 2)), l2 = Math.sin(Math.PI * klemme(u * 2 - 1)), b = f < TRITT + 4 ? 290 : f >= DRIN + 8 ? 0 : (290 + 70 * sanft(lin(f, DRIN - 8, 14))) % 360, S1 = fussstand(x, y, G, b); p = { ...p, x, y: y - 14 * (l1 + l2) * 0.5, blick: b, arme: HAENGT, beine: u > 0 && u < 1 ? S1.map((q, i) => { const c = (i ? l2 : l1) * 46; return Array.isArray(q) ? [q[0], q[1] - c, ...q.slice(2)] : { ...q, y: q.y - c }; }) : S1 }; p.seh = f > STEHT ? [0, 0] : [-0.6, 0.3]; }
    /* Dinge: leere Aussparung, dann springt jedes hinein */
    const ding = (i, x, y, w, sx = 1, sy = 1, beine = 0) => { const D = DINGE[i]; return gedreht(x, y, w, (beine > 0 ? strich(`M-22,-6V${r1(20 * beine)}h-9M22,-6V${r1(20 * beine)}h9`, 6) : "") + form(D.d, WEISS, 5.5) + strich(D.l, 3.4) + GESICHT.miene(D.p[0], D.p[1], D.p[2], mimen[i](f), { ab: 34, mund: 46, w: 5 * Q }), sx, sy); };
    DINGE.forEach((D, i) => { s += bei(rx + D.wo[0], RY + D.wo[1], form(D.d, INK, 17)); });
    if (f >= TRITT + 2) s += stelle(p).svg;
    let vorn = ""; DINGE.forEach((D, i) => { const zx = RX + D.wo[0], zy = RY + D.wo[1], t = REIN[i], u = lin(f, t - 4, 12), geh = f > ROLLT + 2 && f < t - 4 ? 1 : 0, vx = D.x + geh * 0, sq = f < t - 4 ? sanft(lin(f, t - 9, 5)) : 0, hopp = f > 20 && f < 34 ? Math.abs(Math.sin((f - 20) * 0.45)) * 16 * (i % 2 ? 1 : 0.6) : 0; if (u <= 0) vorn += ding(i, vx, BY - 26 - hopp, geh ? 3 * Math.sin(f * 0.7 + i) : 0, 1 + 0.08 * sq, 1 - 0.14 * sq, 1); else if (u < 1) { const h = Math.max(150, 0.32 * Math.abs(zy - BY) + 120); vorn += ding(i, mische(D.x, zx, u), mische(BY - 26, zy, u) - 4 * h * u * (1 - u), 360 * sanft(u) * (i % 2 ? 1 : 0), 1 + 0.06 * Math.sin(Math.PI * u), 1, 1 - u); } else { const n = f - t - 8; s += ding(i, zx, zy, feder(n, 5, 1.1, 4), 1 + feder(n, 0.07, 0.9, 4), 1 - feder(n, 0.07, 0.9, 4)) + schlag(n, zx, zy + D.p[1], 120, 8, 0.2, PI2, 30, 5); } });
    s += vorn; if (f < TRITT + 2) s += stelle(p).svg;
    /* grüne Leuchte am Regal: alles passt */
    { const voll = f >= DRIN; s += kiste(rx + 136, RY - 742, 156, 76, INK, 4) + ring(rx + 214, RY - 704, 24, voll ? GRUEN : WEISS, 4) + (voll ? schlag(f - DRIN, rx + 214, RY - 704, 62, 8, 0, PI2, 34, 6) : ""); if (f >= DRIN) s += schlag(f - DRIN, fx, fy - 260, 250, 10, 0, PI2, 36, 6); }
    return kamera(cx + ruck * 0.4, cy, k, s);
  });
})();
/* ---- 1147 Satz als Regal zerlegt -------------------------------------------- */
const p114satz = (() => {
  const G = 5, BY = 930, ZIEHT = 30, FLIEGT = 36, HIN = 74, BAU = 92, STEHT = 138, MERKT = 150, KIPPT = 170, ROLLT = 178, LIEGT = 204, FX = 640;
  /* der Satz: Bretter sind Wörter, Schrauben sind Punkt und Komma, dazu zwei Anführungszeichen */
  const SY = 330, WORT = [[330, 190], [548, 270], [886, 150], [1064, 330], [1422, 210]], KOMMA = [858, 1662];
  const tuch = "M-18,-34C-34,-22 -34,2 -18,8C-6,10 -2,-8 -14,-10C-18,-16 -16,-26 -10,-32ZM18,-34C2,-22 2,2 18,8C30,10 34,-8 22,-10C18,-16 20,-26 26,-32Z";
  const gans = (x, y, w, s, farbe = INK) => gedreht(x, y, w, `<path d="${tuch}" fill="${farbe}" stroke="${INK}" stroke-width="${r1(4 * Q)}" stroke-linejoin="round"/>`, s);
  /* Brett: weiß mit schwarzem Wortbalken und Buchstabenkerben */
  const brett = (b, i) => kiste(-b / 2, -26, b, 52, WEISS, 5) + kiste(-b / 2 + 14, -13, b - 28, 26, INK, 0) + [0.24, 0.52, 0.73].map((q, j) => (i + j) % 3 ? ohne(-b / 2 + 16 + q * (b - 32), -14, 8, 28, WEISS) : "").join("");
  const schraube = (x, y, w) => gedreht(x, y, w, ring(0, 0, 17, INK, 3) + strich("M-9,0H9M0,-9V9", 4, WEISS));
  /* Regal rechts: zwei Wangen, drei Böden; (0, 0) rechter Fuß */
  const RX = 1560, RB = 520, RH = 600, FUSS = 80;
  const ZIEL = [[-RB, -RH / 2 - FUSS, 90, RH], [0, -RH / 2 - FUSS, 90, RH], [-RB / 2, -RH + 40 - FUSS, 0, RB], [-RB / 2, -RH / 2 + 10 - FUSS, 0, RB], [-RB / 2, -46 - FUSS, 0, RB]];
  const NAGEL = [[-RB, -RH + 40], [0, -RH + 40], [-RB, -RH / 2 + 10], [0, -RH / 2 + 10], [0, -46]].map(([x, y]) => [x, y - FUSS]);
  const HAUFEN = [[960, BY - 25, 0, 230], [990, BY - 73, 0, 300], [955, BY - 121, 0, 190], [1000, BY - 169, 0, 330], [975, BY - 217, 0, 240]];
  return film("p114r", 252, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [930, 540, 1.06]], [ZIEHT, [940, 540, 1.06]], [HIN, [960, 560, 1]], [STEHT, [1010, 560, 1.03]], [MERKT + 4, [700, 640, 1.75]], [KIPPT - 6, [700, 640, 1.75]], [KIPPT + 10, [1040, 560, 1.02]], [240, [1000, 570, 1.12]]]); sicht(k); let s = "";
    const kipp = f < KIPPT ? 0 : -8.75 * fall(f, KIPPT, 9) + 0, zitt = f > MERKT + 6 && f < KIPPT ? 0.5 * Math.sin(f * 1.7) : 0;
    /* Gestell, an dem der Satz hängt */
    const leer = f > FLIEGT ? sanft(lin(f, FLIEGT + 6, 14)) : 0; if (leer < 1) s += bei(0, -520 * leer, strich(`M250,-60V${SY + 60}M1700,-60V${SY + 60}`, 6) + kiste(210, SY + 50, 1530, 26, WEISS, 5) + strich(`M210,${SY + 64}H1740`, 3));
    /* eine Kugel und eine Vase liegen später im Regal */
    const boden = (svg) => gedreht(RX, BY, kipp + zitt, svg);
    /* Bretter: Satz, Haufen, Regal */
    const teile = [], lage = i => { const [wx, wb] = WORT[i], h = HAUFEN[i], z = ZIEL[i], a = FLIEGT + i * 4, b = BAU + i * 6, u = lin(f, a, 18), v = lin(f, b, 13); if (v <= 0) { const t = sanft(u); return [mische(wx + wb / 2, h[0], t), mische(SY + 22, h[1], u * u) - 180 * u * (1 - u) * 4 * 0.5, 360 * t * (i % 2 ? 1 : -1), mische(wb, h[3], t), 0]; } const t = sanft(v); return [mische(h[0], RX + z[0], t), mische(h[1], BY + z[1], t) - 160 * 4 * v * (1 - v) * 0.5, z[2] + (1 - t) * (i % 2 ? 180 : -180) - (z[2] ? 90 * (1 - t) : 0), mische(h[3], z[3], t), v >= 1 ? 1 : 0]; };
    let fest = ""; for (const i of [0, 1, 4, 3, 2]) { const L = lage(i), svg = gedreht(L[4] ? ZIEL[i][0] : L[0], L[4] ? ZIEL[i][1] : L[1], L[2], brett(L[3], i)); if (L[4]) fest += svg; else teile.push([L[1], svg]); }
    /* Schrauben: aus dem Satz in den Kasten, aus dem Kasten ins Regal */
    const KX = 300, KY = BY - 20, SATZ = [[KOMMA[0], SY + 30], [1396, SY + 30], [KOMMA[1], SY + 30], [1700, SY + 30], [524, SY + 30]]; let schr = "", kasten = "";
    SATZ.forEach((q, i) => { const u = lin(f, FLIEGT + 4 + i * 3, 17), v = lin(f, BAU + 20 + i * 4, 12), kq = [KX - 44 + 22 * i, KY - 34 - (i % 2) * 14]; if (v >= 1) fest += schraube(...NAGEL[i], 0) ; else if (v > 0) schr += schraube(mische(kq[0], RX + NAGEL[i][0], v), mische(kq[1], BY + NAGEL[i][1], v) - 260 * 4 * v * (1 - v) * 0.6, f * 40); else if (u >= 1) kasten += schraube(kq[0], kq[1], i * 30); else schr += schraube(mische(q[0], kq[0], u), mische(q[1], kq[1], u * u) - 120 * 4 * u * (1 - u) * 0.5, f * 30 * (u > 0 ? 1 : 0)); if (v >= 1) schr += bei(0, 0, schlag(f - BAU - 32 - i * 4, RX + NAGEL[i][0], BY + NAGEL[i][1], 26, 6, 0, PI2, 22, 5)); });
    s += kasten + form(`M${KX - 84},${KY - 52}H${KX + 84}L${KX + 72},${BY}H${KX - 72}Z`, WEISS, 6) + schraube(KX, KY - 14, 20);
    /* Regal mit fehlender Schraube: links unten klafft ein schwarzes Loch */
    { const da = i => f >= BAU + i * 6 + 13; let loch = (da(1) ? kiste(-15, -FUSS, 30, FUSS, INK, 3) : "") + (da(0) && f < KIPPT ? kiste(-RB - 15, -FUSS, 30, FUSS, INK, 3) : ""); if (f >= KIPPT) { const u = fall(f, KIPPT, 12); s += gedreht(RX - RB + 60 * sanft(lin(f, KIPPT, 12)) + 15, BY - 15 * u, 90 * u, kiste(-15, -FUSS + 15 * u, 30, FUSS, INK, 3)); } const rollt = f >= ROLLT, ku = !rollt ? [-RB / 2 - 130, -RH / 2 - 62 - FUSS] : null; let inhalt = ""; if (f >= STEHT - 14) { const h = f < STEHT ? 1 - fall(f, STEHT - 13, 10) : 0; inhalt += bei(0, -520 * h, bei(-RB / 2 + 96 + (f > KIPPT ? -190 * sanft(lin(f, KIPPT + 12, 16)) : 0), -RH / 2 - 13 - FUSS, form("M-40,0H40C66,-40 60,-84 26,-108V-140H-26V-108C-60,-84 -66,-40 -40,0Z", WEISS, 5) + strich("M-50,-74H50M-26,-122H26", 4)) + (ku ? ring(ku[0] + 30, ku[1] + 9, 40, WEISS, 5) + strich(`M${ku[0] - 8},${ku[1] + 2}q38,26 76,0`, 4) : "")); }
      s += boden(loch + fest + inhalt);
      if (f > KIPPT + 8 && 0) s += ""; }
    /* Kugel rollt nach links hinunter, springt und bleibt liegen */
    if (f >= ROLLT) { const w = -8.75 * Math.PI / 180, p0 = [-RB / 2 - 100, -RH / 2 - 53 - FUSS], rot = ([x, y]) => [RX + x * Math.cos(w) - y * Math.sin(w), BY + x * Math.sin(w) + y * Math.cos(w)], a = rot(p0), b = rot([-RB - 50, -RH / 2 - 53 - FUSS]), u = lin(f, ROLLT, 13), v = f - ROLLT - 13; let q; if (v <= 0) q = punkt(a, b, u * u); else { const h0 = BY - 40 - b[1], t1 = 9, y = v < t1 ? b[1] + h0 * (v / t1) ** 2 : BY - 40 - [[t1, 12, 90], [t1 + 12, 8, 30]].reduce((m, [n, d, h]) => v >= n && v < n + d ? 4 * h * ((v - n) / d) * (1 - (v - n) / d) : m, 0); q = [mische(b[0], 880, 1 - (1 - klemme(v / 34)) ** 2), y]; } s += gedreht(q[0], q[1], (q[0] - a[0]) * 1.4, ring(0, 0, 40, WEISS, 5) + strich("M-38,-7q38,26 76,0", 4)); }
    s += teile.sort((a, b) => b[0] - a[0]).map(t => t[1]).join("") + schr;
    /* Anführungszeichen: eines fliegt dem Regal als Knauf zu, das andere bleibt in der Hand */
    const zeigen = sanft(lin(f, MERKT - 4, 10)), nimmt = lin(f, FLIEGT, 6);
    /* Figur */
    const p = spiel(f, { wer: "locken-kurz", x: FX - 70, y: BY, g: G, blick: 72, saat: 3, arme: HAENGT }, []);
    Object.assign(p, miene(f, [[0, "ruhig"], [ZIEHT - 6, "ernst"], [FLIEGT + 6, "froh"], [BAU + 8, "ernst"], [STEHT, "froh"], [MERKT + 4, "staunt"], [MERKT + 14, "ratlos"], [KIPPT + 2, "sorge"], [LIEGT + 6, "ratlos"]]));
    const griff = [FX + 70, BY - 74 * G], unten = [FX + 58, BY - 34 * G], halb = [FX + 74, BY - 58 * G], hoch = [FX + 4, BY - 112 * G], u0 = sanft(lin(f, ZIEHT - 14, 10)), d = sanft(lin(f, ZIEHT, 5)), takt = f > FLIEGT + 4 && f < STEHT - 6 ? 16 * Math.sin(f * 0.62) : 0;
    /* linke Hand zieht an der Schnur, rechte dirigiert; das Zeichen steckt unbemerkt in der Hand */
    const schnur = [FX + 34, BY - 92 * G], zug = [schnur[0], schnur[1] + 60 * d * (1 - sanft(lin(f, FLIEGT + 6, 8)))];
    if (leer < 1) s += strich(`M${schnur[0]},${SY + 72 - 520 * leer}V${zug[1] - 520 * leer * 1.2}`, 4) + (leer > 0 ? ring(zug[0], zug[1] - 620 * leer, 9, INK, 3) : "");
    const los = sanft(lin(f, FLIEGT + 5, 9)), dirig = punkt([FX + 78, BY - 60 * G + takt * 2], griff, 0.3 + 0.03 * takt), ruhA = f < STEHT - 6 ? dirig : punkt(dirig, unten, sanft(lin(f, STEHT - 6, 8)));
    p.arme = [greif(punkt(punkt([FX + 60, BY - 40 * G], zug, u0), ruhA, los), 1, { hand: u0 > 0.6 && los < 0.3 ? "greif" : "offen", haelt: u0 > 0.6 && los < 0.3 }), greif(punkt([FX - 100, BY - 34 * G], halb, zeigen), 1, { hand: "greif", haelt: true })];
    p.seh = f < ZIEHT + 4 ? [0.6, -0.8] : f < MERKT - 6 ? [0.9, f < HIN ? -0.2 : 0] : f < KIPPT ? [0.6, 0.7] : f < LIEGT + 8 ? [0.9, 0.1] : f % 1 === 0 && f > LIEGT + 22 ? [0.6, 0.7] : [0.9, 0.3];
    const hz = punkt([FX - 100, BY - 34 * G], halb, zeigen); s += mit(p, h => f < FLIEGT + 14 ? "" : gans(hz[0] + 4, hz[1] - 30, zeigen * 6, 1.05 + 0.25 * zeigen, zeigen > 0.5 ? GRUEN : INK), "ding").svg;
    { const u = lin(f, FLIEGT, 14); if (u < 1) s += gans(mische(292, hz[0] + 4, u), mische(SY + 14, hz[1] - 30, u * u), -330 * u, 1.25) + (f < FLIEGT + 4 ? strich(`M${KOMMA[0] + 8},${SY + 40}q8,18 -12,30M${KOMMA[1] + 8},${SY + 40}q8,18 -12,30`, 9) : ""); }
    s += schlag(f - MERKT - 4, hz[0] + 4, hz[1] - 36, 58, 8, 0, PI2, 26, 5) + schlag(f - KIPPT - 8, RX - RB - 10, BY - 10, 40, 6, 2.4, 4, 50, 7);
    return kamera(cx, cy + feder(f - KIPPT - 8, 9, 1.1, 5), k, s);
  });
})();
/* ---- 1148 Kerbe fehlt im Laib ------------------------------------------------ */
const p114kerbe = (() => {
  const Y = 800, DX = 0.74, DY = 0.3, HIEB = [20, 36, 52, 68], HALT = 90, WARTET = 112, GAEHNT = 142, NICKT = 186, SCHNITT = [970, 880, 790, 700], FEHLT = 610, REST = [520, 430, 340], LX = 240, HB = 300;
  /* schräge Parallelsicht: x am Laib entlang, s in die Tiefe, h nach oben */
  const P = (x, s, h) => [x + s * DX, Y - h - s * DY], M = `matrix(${DX} ${-DY} 0 1 0 0)`;
  const PROFIL = Array.from({ length: 40 }, (_, i) => { const a = i * PI2 / 40, c = Math.cos(a), z = Math.sin(a), n = z < 0 ? 0.55 : 0.82; return [138 * Math.sign(c) * Math.abs(c) ** n, HB / 2 + HB / 2 * Math.sign(z) * Math.abs(z) ** n]; });
  const YS = PROFIL.map(([s, h]) => -h - s * DY), OBEN = YS.indexOf(Math.min(...YS)), UNTEN = YS.indexOf(Math.max(...YS)), schnitt = x => PROFIL.map(([s, h]) => P(x, s, h));
  /* ein Stück Laib von x0 bis x1, die Schnittfläche rechts sieht man */
  const stueck = (x0, x1, R, innen = "") => { const a = schnitt(x0), b = schnitt(x1); return eck(a, WEISS, 6) + `<polygon points="${ecken([a[OBEN], b[OBEN], b[UNTEN], a[UNTEN]])}" fill="${WEISS}"/>` + `<polygon points="${ecken([...bogen(x0, 0.58, 1), ...bogen(x1, 0.58, 1).reverse()])}" fill="${R}"/>` + strich(zieh([a[OBEN], b[OBEN]]) + zieh([a[UNTEN], b[UNTEN]]), 6) + innen + eck(b, WEISS, 6) + `<polygon points="${ecken(PROFIL.map(([s, h]) => P(x1, s * 0.88, HB / 2 + (h - HB / 2) * 0.9)))}" fill="none" stroke="${INK}" stroke-width="${r1(3 * Q)}"/>` + [[-60, 60], [70, 52], [-84, 190], [84, 214], [10, 254], [-20, 34]].map(([s, h]) => { const q = P(x1, s, h); return `<ellipse cx="${r1(q[0])}" cy="${r1(q[1])}" rx="6" ry="4.4" fill="none" stroke="${INK}" stroke-width="${r1(2.6 * Q)}"/>`; }).join(""); };
  /* sichtbarer Bogen der Kruste von oben über vorn nach unten, Anteil u0 bis u1 */
  const bogen = (x, u0, u1) => { const n = (UNTEN - OBEN + 40) % 40, z = []; for (let i = Math.round(u0 * n); i <= Math.round(u1 * n); i++) z.push(PROFIL[(OBEN + i) % 40]); return z.map(([s, h]) => P(x, s, h)); };
  const kerbe = x => { const a = bogen(x - 11, 0, 0.5), b = bogen(x + 11, 0, 0.5).reverse(); return eck([...a, ...b], INK, 4); };
  const mimen = [0, 1, 2, 3].map(j => GESICHT.mime(["kneift"], [[HIEB[j] + 8, 5, ["froh", { bx: -0.5 }]], [WARTET + j * 4, 6, ["ruhig", { bx: -0.9, by: -0.7 }]], ...(j === 1 ? [[GAEHNT, 8, ["gaehnt"]], [GAEHNT + 26, 6, ["muede", { bx: -0.8 }]]] : [[GAEHNT + 12 + j * 2, 6, j === 2 ? ["skeptisch", { bx: 0.9 }] : ["skeptisch", { bx: -0.9, by: -0.6 }]]]), [NICKT - 6 + j * 3, 8, j === 3 ? ["skeptisch", { bx: -0.9, by: -0.8 }] : ["schlaeft"]]], j * 5 + 1));
  const mKlinge = GESICHT.mime(["grimmig", { by: 0.9 }], [...HIEB.flatMap(t => [[t - 5, 3, ["kneift"]], [t + 5, 3, ["froh", { bx: -0.6, by: 0.9 }]]]), [HALT - 6, 3, ["kneift"]], [HALT + 5, 3, ["staunt", { bx: 0, by: 1 }]], [WARTET + 6, 5, ["skeptisch", { bx: -1, by: 0.7 }]], [WARTET + 20, 5, ["skeptisch", { bx: 1, by: 0.8 }]], [WARTET + 36, 5, ["angst", { bx: 0, by: 0.9 }]], [NICKT + 16, 7, ["verlegen", { bx: 0.9, by: 0.5 }]]], 9);
  return film("p114k", 246, function (f, R, S) {
    const [cx, cy, k] = lauf(f, [[0, [820, 560, 1.04]], [HIEB[0], [900, 560, 1.06]], [HIEB[3], [900, 560, 1.06]], [HALT + 6, [690, 500, 1.6]], [WARTET + 14, [700, 500, 1.6]], [GAEHNT + 4, [1080, 580, 1.12]], [234, [1060, 575, 1.06]]]); sicht(k); let s = "";
    /* Brett */
    const br = [P(110, -250, 0), P(1790, -250, 0), P(1790, 210, 0), P(110, 210, 0)]; s += eck([br[0], br[1], [br[1][0], br[1][1] + 40], [br[0][0], br[0][1] + 40]], WEISS, 6) + eck([br[1], br[2], [br[2][0], br[2][1] + 40], [br[1][0], br[1][1] + 40]], INK, 5) + eck(br, WEISS, 6) + strich([-190, 150].map(z => zieh([P(150, z, 0), P(1750, z, 0)])).join(""), 3) + [[330, -205], [520, -160], [1250, -205], [860, -190], [1480, -170]].map(([x, z]) => strich(`M${P(x, z, 0)}q60,-8 120,0`, 2.6)).join("");
    /* Krümel */
    HIEB.forEach((t, j) => { for (let i = 0; i < 5; i++) { const u = lin(f, t, 9), q = P(SCHNITT[j] + 40 + i * 30 * u, -170 - 14 * (i % 3), 60 * 4 * u * (1 - u)); if (f >= t) s += ring(q[0], q[1], 4 + i % 3, WEISS, 3); } });
    /* der Rest des Laibs */
    const j0 = HIEB.filter(t => f >= t).length, ende = j0 ? SCHNITT[j0 - 1] : 1060, wack = HIEB.reduce((a, t) => a + feder(f - t, 5, 1.2, 4), 0);
    const kerben = [...REST, ...SCHNITT.slice(j0)].map(kerbe).join(""), such = f >= HALT + 4 ? `<polyline points="${ecken(bogen(FEHLT, 0, 0.5))}" fill="none" stroke="${GRUEN}" stroke-width="${r1(9 * Q)}" stroke-dasharray="${r1(20)} ${r1(15)}" stroke-dashoffset="${r1(-f * 1.2)}"/>` : "";
    const laib = bei(0, wack * 0.4, stueck(LX, ende, R, kerben + such));
    /* Messer: Klinge in der Schnittebene */
    let mx = SCHNITT[0], h = 0; const oben = HB + 70, tief = 26, ZIELE = [...SCHNITT, FEHLT], T = [...HIEB, HALT];
    for (let i = 0; i < 5; i++) { const t = T[i], v = i ? T[i - 1] : -20; if (f >= v) { const u = lin(f, v + 7, t - v - 12); mx = mische(i ? ZIELE[i - 1] : SCHNITT[0], ZIELE[i], sanft(u)); const hoch = i ? mische(tief, oben + 40, sanft(lin(f, v + 2, 6))) : oben + 40, ziel = i === 4 ? HB + 46 : tief; h = mische(hoch, ziel, lin(f, t - 4, 4) ** 2); } }
    if (f >= HALT) h = HB + 46 + feder(f - HALT, 22, 1.5, 6) + 3 * Math.sin(f * 0.22) + (f > GAEHNT ? 5 * Math.sin((f - GAEHNT) * 0.13) : 0);
    const zit = f >= HALT && f < HALT + 22 ? 5 * Math.sin(f * 2.4) * (1 - lin(f, HALT, 22)) : 0, K = (z, hh) => P(mx + zit, z, h + hh);
    const klinge = eck([K(-215, 0), K(170, 0), K(236, 96), K(214, 176), K(-215, 176)], INK, 6) + strich(zieh([K(-205, 12), K(166, 12), K(222, 92)]), 5, WEISS) + `<g transform="translate(${ecken([K(0, 92)]).replace(",", " ")}) ${M}">` + GESICHT.miene(6, -4, 1.06, mKlinge(f), { ab: 38, mund: 48, w: 5 * Q }).replaceAll(`stroke="${INK}"`, `stroke="${WEISS}"`) + "</g>";
    const heft = eck([K(-215, 176), K(-215, 96), K(-430, 100), K(-430, 160)], WEISS, 6) + eck([K(-205, 182), K(-205, 60), K(-232, 60), K(-232, 182)], WEISS, 5);
    S.hand ||= handZeichnen({ haltung: "griff", ansicht: "ruecken", an: "griff", x: 0, y: 0, g: 0.56, dreh: 10, arm: 3000, strich: 6 }).ganz; const hp = K(-330, 128);
    const messer = heft + klinge + bei(hp[0], hp[1], S.hand);
    /* Scheiben rechts, von rechts nach links gezeichnet stimmt die Verdeckung */
    const scheiben = HIEB.map((t, j) => { if (f < t) return ""; const u = fahrt(f, t + 1, 12, 0.3), x0 = mische(SCHNITT[j], 870 + (3 - j) * 262, u), hopp = 44 * Math.sin(Math.PI * lin(f, t + 1, 12)), n = f - t - 13, kippt = j < 3 ? 11 * fall(f, NICKT + (2 - j) * 7, 10) : 0, gaehn = j === 1 ? 0.05 * Math.sin(Math.PI * klemme((f - GAEHNT) / 26)) : 0, q = P(x0 + 90, 0, HB * 0.52), F = P(x0 + 90, 0, 0), sq = feder(n, 0.05, 1, 4);
      return `<g transform="translate(0 ${r1(-hopp)}) rotate(${r1(kippt * 10) / 10} ${r1(F[0])} ${r1(F[1])}) translate(${r1(F[0])} ${r1(F[1])}) scale(${r1((1 + sq) * 1e3) / 1e3} ${r1((1 - sq + gaehn) * 1e3) / 1e3}) translate(${r1(-F[0])} ${r1(-F[1])})">` + stueck(x0, x0 + 90, R) + `<g transform="translate(${r1(q[0])} ${r1(q[1])}) ${M}">` + GESICHT.miene(0, 0, 1.42, mimen[j](f), { ab: 34, mund: 50, w: 5 * Q, raster: "p114k" + j }) + "</g></g>"; });
    s += laib + (f >= HALT || h > HB ? "" : "") + (j0 && f < T[Math.min(j0 - 1, 3)] + 6 ? "" : "") + messer + scheiben.reverse().join("");
    HIEB.forEach((t, j) => { const q = P(SCHNITT[j], -200, 0); s += schlag(f - t, q[0], q[1] - 10, 34, 7, 1.9, 4.2, 44, 7); }); { const q = P(FEHLT, 40, HB + 230); s += schlag(f - HALT, q[0], q[1] - 40, 150, 7, Math.PI * 1.1, Math.PI * 1.9, 40, 7); }
    return kamera(cx, cy + wack, k, s);
  });
})();
/* ---- 1149 Wort als Baguette -------------------------------------------------- */
const p114brot = (() => {
  const G = 6.2, TY = 770, BY = 1200, H = 128, X0 = 420, X1 = 3300, N0 = 26;
  /* Schnitte fallen, wo das Messer gerade steht: ungleiche Breiten; die Bögen darunter zeigen die Silben */
  const BREIT = [150, 96, 236, 120, 300, 84, 190, 262, 110, 330, 140, 210, 96, 180], ORTE = BREIT.reduce((a, b) => [...a, a.at(-1) + b], [X0 + 30]).slice(1), ZEIT = ORTE.map((_, i) => N0 + (i < 3 ? i * 15 : 30 + Math.round((i - 2) * 9.5)));
  const LETZT = ZEIT.at(-1), NAH = LETZT + 10, ENDE = 212, WORT = "NE MU TO FA RU CHE NU MA SU TE FO RA NU HE CO TA ME RU FO".split(" "), SILBEN = WORT.reduce((a, w) => [...a, a.at(-1) + 70 * w.length], [X0 + 75]), ZAHL = [17, 402, 8, 3950, 61, 7, 1288, 24, 905, 3, 77, 5120, 40, 216, 9, 1031, 58, 700, 12, 364, 5];
  const Z = { 0: "M0,-13C-9,-13 -9,13 0,13C9,13 9,-13 0,-13Z", 1: "M-5,-7L2,-13V13", 2: "M-6,-8Q-4,-13 1,-13Q8,-13 7,-6Q6,0 -7,12H8", 3: "M-6,-12H7L0,-3Q8,-3 7,5Q6,13 -1,13Q-6,12 -7,8", 4: "M4,13V-13L-8,5H8", 5: "M7,-13H-5L-6,-2Q7,-6 7,4Q6,14 -7,11", 6: "M5,-13Q-7,-7 -7,4Q-5,13 0,13Q7,12 7,4Q5,-4 -6,1", 7: "M-7,-13H8L-2,13", 8: "M0,-1C-8,-3 -6,-13 0,-13C6,-13 8,-3 0,-1C-9,1 -8,13 0,13C8,13 9,1 0,-1Z", 9: "M-5,12Q7,5 6,-5Q5,-13 0,-13Q-7,-12 -7,-5Q-5,2 6,-2" };
  const zahl = (n, g = 1, farbe = INK) => { const t = String(n); return `<g transform="scale(${g})">` + [...t].map((c, i) => bei((i - (t.length - 1) / 2) * 20, 0, strich(Z[c], 5, farbe))).join("") + "</g>"; };
  /* einzelne Schriftzeichen als Einschnitte der Kruste, ohne lesbares Wort */
  const LETTER = ["M-20,28V-28H4Q22,-26 20,-10Q16,2 -20,2L22,28", "M-20,28L0,-28L20,28M-12,8H12", "M20,-24Q-22,-36 -20,0Q-20,36 20,24", "M-18,28V-28L18,28V-28", "M18,-28H-16V28H18M-16,0H12", "M0,-28C-26,-28 -26,28 0,28C26,28 26,-28 0,-28Z", "M-22,-28H22M0,-28V28", "M-20,28V-28L0,6L20,-28V28", "M-18,-28V8Q-16,28 0,28Q16,28 18,8V-28", "M18,-22Q-18,-36 -16,-12Q-10,2 4,2Q22,8 16,22Q-2,34 -20,20", "M-18,-28V28M18,-28V28M-18,0H18", "M-16,-28V28H18"];
  const ZEICHEN = [...WORT.join("")].map((c, i) => [X0 + 110 + i * 70, LETTER["RACNEOTMUSHF".indexOf(c)]]);
  const laibform = (a, b, wo) => { const l = a <= X0, r = b >= X1; return `M${r1(l ? a + 74 : a)},${TY - H}H${r1(r ? b - 74 : b)}` + (r ? `C${b - 20},${TY - H} ${b},${TY - H * 0.62} ${b},${TY - H * 0.42}C${b},${TY - 12} ${b - 24},${TY} ${b - 70},${TY}` : `V${TY}`) + `H${r1(l ? a + 70 : a)}` + (l ? `C${a + 24},${TY} ${a},${TY - 12} ${a},${TY - H * 0.42}C${a},${TY - H * 0.62} ${a + 20},${TY - H} ${a + 74},${TY - H}` : "") + "Z"; };
  return film("p114b", 246, function (f, R, S) {
    /* wo das Messer gerade ist */
    const i = ZEIT.findIndex(t => f < t), n = i < 0 ? ZEIT.length : i, t1 = i < 0 ? LETZT : ZEIT[n], t0 = n ? ZEIT[n - 1] : 0, x0 = n ? ORTE[n - 1] : ORTE[0], x1 = i < 0 ? ORTE.at(-1) : ORTE[n], u = i < 0 ? 1 : lin(f, t0 + 1, Math.max(t1 - t0 - 2, 1)), schnell = n > 2, hub = schnell ? 62 : 104;
    const mx = mische(x0, x1, sanft(u)), wh = i < 0 ? sanft(lin(f, LETZT + 2, 10)) * 26 : f === t0 && n ? 0 : (u < 0.7 ? Math.sin(Math.PI / 2 * klemme(u / 0.35)) : 1 - ((u - 0.7) / 0.3) ** 2) * hub;
    const glatt = f < ZEIT[2] ? mische(ORTE[0], ORTE[2], sanft(lin(f, N0, ZEIT[2] - N0))) : mische(ORTE[2], ORTE.at(-1), lin(f, ZEIT[2], LETZT - ZEIT[2]));
    const KX = glatt + 40, [cx, cy, k] = lauf(f, [[0, [900, 610, 1.08]], [N0 - 6, [900, 610, 1.08]], [ZEIT[2], [KX, 610, 1.2]], [ZEIT[5], [KX, 600, 1.08]], [LETZT - 3, [KX + 30, 600, 1.08]], [NAH + 2, [3040, 600, 1.3]], [NAH + 14, [3040, 600, 1.3]], [ENDE, [1860, 640, 0.6]], [236, [1860, 640, 0.6]]]); sicht(Math.max(k, 0.75)); let s = "";
    /* Tische hintereinander, das Brett läuft über alle */
    let tresen = kiste(X0 - 190, TY + 84, X1 - X0 + 380, 700, WEISS, 6); for (let j = 0; j < 8; j++) tresen += kiste(X0 - 150 + j * 404, TY + 130, 364, 560, "none", 4) + ohne(X0 + 196 + j * 404, TY + 133, 15, 554, R); tresen += kiste(X0 - 220, TY + 44, X1 - X0 + 440, 46, WEISS, 6);
    tresen += kiste(X0 - 90, TY, X1 - X0 + 180, 44, WEISS, 6);
    /* Silbenbögen auf dem Brett */
    tresen += strich(SILBEN.slice(1).map((b, j) => { const a = SILBEN[j]; return `M${a + 10},${TY + 10}C${a + 40},${TY + 40} ${b - 40},${TY + 40} ${b - 10},${TY + 10}`; }).join(""), 4.5);
    /* Koch dahinter läuft mit */
    const GR = [mx + 17, TY - wh - H - 92]; let koch; { const fx = glatt * 0.35 + mx * 0.65 - 104 - 26 * sanft(lin(f, LETZT + 2, 12)), lauf_ = f > N0 + 4 && f < LETZT + 2, S1 = fussstand(fx, 960, G, 60), p = { wer: "kochmuetze", x: fx, y: 960 + (lauf_ && schnell ? -5 * Math.abs(Math.sin(f * 0.6)) : 0), g: G, blick: f > NAH + 2 ? 20 : 62, saat: 5, beine: S1, arme: [{ zu: GR, hand: "greif", haelt: true }, { zu: [Math.max(mx - 150, fx - 60), TY - H - 8], hand: "flach" }] }; if (f > LETZT + 6) p.arme[1] = greif([fx - 90, 960 - 38 * G], sanft(lin(f, LETZT + 6, 8)), { hand: "offen" }, { zu: [mx - 150, TY - H - 8], hand: "flach" });
      Object.assign(p, miene(f, [[0, "ruhig"], [N0 - 6, "ernst"], [ZEIT[3], "froh"], [LETZT + 4, "froh"], [NAH + 14, "ratlos"]])); p.seh = f < LETZT + 4 ? [0.8, 0.7] : [0, 0.3];
      koch = stelle(p).svg; s += koch + tresen; }
    /* Laib in Stücken, abgeschnittene rücken eine Spur auseinander */
    const RAND = [X0, ...ORTE.slice(0, n), X1]; for (let j = 0; j < RAND.length - 1; j++) { const a = RAND[j], b = RAND[j + 1], letzt = j === RAND.length - 2, alt = letzt ? 0 : f - ZEIT[j], hopp = letzt ? 0 : -26 * Math.sin(Math.PI * klemme(alt / 7)), luft = letzt ? 0 : 5, id = "p114b" + j; if (Math.abs((a + b) / 2 - cx) - (b - a) / 2 > 1100 / k) continue; const d = laibform(a + (j ? luft : 0), b - luft); s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g transform="translate(0 ${r1(hopp)})">` + `<path d="${d}" fill="${WEISS}"/><g clip-path="url(#${id})">` + ohne(a, TY - 34, b - a, 34, R) + ZEICHEN.filter(([x]) => x > a - 30 && x < b + 30).map(([x, l]) => bei(x, TY - H / 2 - 6, strich(l, 8))).join("") + "</g>" + form(d, "none", 6) + "</g>";
      /* Fähnchen mit Nummer */
      if (!letzt && alt >= 3) { const m = (a + b) / 2, hoch = fahrt(f, ZEIT[j] + 3, 6, 0.3), w = 30 + 21 * String(ZAHL[j]).length, wk = feder(alt - 8, 9, 0.9, 5); s += gedreht(m, TY - H + 6 + hopp - 70 * (1 - hoch), wk, strich("M0,0V-86", 5) + kiste(0, -88, w, 46, j === 4 ? GRUEN : WEISS, 4.5) + bei(w / 2, -65, zahl(ZAHL[j]))); } }
    /* Messer, davor noch einmal die Hand am Griff */
    s += gedreht(mx, TY - wh, 0, form(`M-7,6V${-H - 58}H46C52,${-H - 20} 44,-40 -7,6Z`, INK, 5) + strich(`M-1,-14V${-H - 48}`, 3.5, WEISS) + form(`M-14,${-H - 58}H52V${-H - 76}H-14Z`, WEISS, 4) + form(`M0,${-H - 76}H34L30,${-H - 142}H4Z`, INK, 4)) + `<clipPath id="p114bh"><circle cx="${r1(GR[0])}" cy="${r1(GR[1])}" r="36"/></clipPath><g clip-path="url(#p114bh)">${koch}</g>`;
    ZEIT.forEach((t, j) => { s += schlag(f - t, ORTE[j], TY + 4, 20, 5, 0.1, Math.PI - 0.1, 26, 5); });
    return kamera(cx, cy, k, s);
  });
})();

Object.assign(EFFEKTE, { p114katalog, p114versteck, p114wald, p114stunde, p114stempel, p114teig, p114ordnung, p114satz, p114kerbe, p114brot });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p114versteck", [
  ["zwei-knoten", "reicht1", 60, 62],
  ["schiebermuetze", "reicht0", 63, 65],
  ["schiebermuetze", "reicht1", 64, 66],
]);
ruhig("p114wald", [
  ["stirnband", "fuss1", 60, 70],
  ["stirnband", "fuss0", 67, 77],
  ["stirnband", "fuss1", 71, 81],
]);
ruhig("p114satz", [
  ["locken-kurz", "reicht0", 138, 251],
]);
ruhig("p114brot", [
  ["kochmuetze", "reicht0", 127, 130],
  ["kochmuetze", "reicht0", 137, 140],
  ["kochmuetze", "reicht0", 174, 245],
  ["kochmuetze", "reicht1", 175, 245],
]);
