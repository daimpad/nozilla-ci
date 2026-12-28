/* Metaphern, Paket 126: Efeu, Automat, Pfütze und Geige (1260 bis 1266). Aus dem Glossar der Daten- und KI-Sprache.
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
/* Sitzen im Profil: Gesäß auf (x, y), der Boden liegt bei yf; weit: Füße vor dem Sitz in Einheiten */
const sitzt = (x, y, yf, g, blick, weit = 15) => { const s = Math.sin(blick * Math.PI / 180) < 0 ? -1 : 1; return { x, y: yf, g, blick, sitz: [x, y], beine: [0, 1].map(i => { const nah = (s > 0) === (i === 0); return { fuss: [x + s * (weit + (nah ? 3 : -2)) * g, yf - (nah ? 0 : 3 * g)], winkel: 0 }; }) }; };
/* Stuhl von der Seite: Sitzfläche bei y, Lehne auf der Seite -s, Boden bei yf */
const stuhl = (x, y, yf, g, s = 1, fill = WEISS) => { const b = 13 * g, L = x - s * b; return kiste(L - 5, y + 8, 10, yf - y - 8, fill, 4) + kiste(x + s * (b - 6) - 5, y + 8, 10, yf - y - 8, fill, 4) + kiste(L - 6, y - 36 * g, 12, 36 * g + 8, fill, 4) + kiste(x - b - 6, y, 2 * b + 12, 12, fill, 5); };
/* Tropfen, Spitze oben bei (x, y) */
const tropfen = (x, y, r = 9, fill = WEISS, w = 4) => form(`M${r1(x)},${r1(y)}C${r1(x + r * 0.5)},${r1(y + r * 0.9)} ${r1(x + r)},${r1(y + r * 1.3)} ${r1(x + r)},${r1(y + r * 1.9)}A${r1(r)},${r1(r)} 0 0 1 ${r1(x - r)},${r1(y + r * 1.9)}C${r1(x - r)},${r1(y + r * 1.3)} ${r1(x - r * 0.5)},${r1(y + r * 0.9)} ${r1(x)},${r1(y)}Z`, fill, w);
/* Sprung von einer Höhe auf eine andere: von, nach [x, y], hoch in Einheiten über der Verbindung; u 0 bis 1 */
function hopp(u, von, nach, hoch, g, blick) {
  const S = MENSCH.sprung(u, hoch, { x: von[0], y: von[1], g, blick, weit: nach[0] - von[0] }), v = klemme((u - 0.34) / 0.4), d = (nach[1] - von[1]) * (nach[1] < von[1] ? Math.min(1, v * 1.5) * (2 - Math.min(1, v * 1.5)) : v * v);
  return { ...S, y: S.y + d, beine: S.beine.map(b => ({ ...b, fuss: [b.fuss[0], b.fuss[1] + d] })) };
}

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

/* ---- 1260 Efeu an der Tür ------------------------------------------------- */
/* Ranke durch Punkte: u Anteil, der schon gewachsen ist; Blätter sitzen abwechselnd links und rechts */
function ranke(p, u, g = 1, saat = 1, ab = 40, wind = 0) {
  if (u <= 0) return ""; const q = i => p[klemme(i, 0, p.length - 1)], P = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < 10; j++) { const t = j / 10, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; P.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } P.push(p[p.length - 1]);
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const lang = L[L.length - 1], bis = lang * Math.min(u, 1), D = []; let s = "", n = 0, naechst = ab * 0.5;
  for (let i = 0; i < P.length && L[i] <= bis; i++) { D.push(P[i]); if (L[i] >= naechst) { const w = Math.atan2(P[i][1] - P[Math.max(i - 1, 0)][1], P[i][0] - P[Math.max(i - 1, 0)][0]) * 180 / Math.PI, r = klemme((bis - L[i]) / (60 * g)), z = zufall(saat * 7 + n); s += blatt(P[i][0], P[i][1], w + (n % 2 ? 62 : -62) + 24 * (z - 0.5) + wind * (3 + 4 * z), g * (0.8 + 0.4 * z) * haus(r)); n++; naechst += ab * (0.85 + 0.3 * z); } }
  return D.length > 1 ? strich(zieh(D), 5) + s : "";
}
/* Efeublatt: Stiel im Ursprung, Spitze nach rechts */
const blatt = (x, y, w, g) => g < 0.05 ? "" : gedreht(x, y, w, form("M4,0C2,-8 6,-17 13,-18C15,-14 17,-12 20,-12C23,-17 27,-19 29,-18C29,-12 33,-4 42,0C33,4 29,12 29,18C27,19 23,17 20,12C17,12 15,14 13,18C6,17 2,8 4,0Z", WEISS, 3.5 / Math.sqrt(g)) + strich("M0,0H28M14,0L20,-8M14,0L20,8", 2.6 / Math.sqrt(g)), g);
const p126efeu = (() => {
  const G = 4.2, YF = 900, XA = 690, XB = 1230, TX = 960, TB = 118, TO = 400, WACHS = 96;
  const mime = GESICHT.mime([{ bx: -0.9 }], [[24, 6, { bx: -1 }], [38, 6, { bx: 1 }], [56, 6, "froh"], [66, 5, "staunt"], [80, 8, "skeptisch"], [90, 6, { bx: -1 }], [104, 6, { bx: 1 }], [122, 8, "muede"], [138, 8, "gaehnt"], [156, 10, "schlaeft"], [212, 4, { auf: 0.5, bx: -0.8 }], [222, 4, { bx: 0.8 }], [234, 8, "schlaeft"]], 3);
  const tuer = (f, R) => {
    const x = TX - TB; let s = kiste(x - 26, TO - 26, 2 * TB + 52, YF - TO + 26, WEISS, 5) + kiste(x, TO, 2 * TB, YF - TO, WEISS, 5) + kiste(x + 26, YF - 210, 2 * TB - 52, 176, WEISS, 3.5) + kiste(x + 46, YF - 190, 2 * TB - 92, 136, WEISS, 3);
    s += kiste(x + 26, TO + 28, 2 * TB - 52, 222, WEISS, 3.5) + GESICHT.miene(TX, TO + 108, 1.25, mime(f), { raster: R, ab: 36 });
    return s + ring(x + 2 * TB - 24, YF - 246, 13, GRUEN, 5) + kiste(TX - 210, YF - 6, 420, 26, WEISS, 5) + kiste(TX - 172, TO - 74, 344, 24, INK, 4) + strich(`M${TX - 140},${TO - 50}l0,24M${TX + 140},${TO - 50}l0,24`, 6);
  };
  const fenster = (x, R, nacht) => kiste(x - 96, 360, 192, 230, WEISS, 5) + kiste(x - 80, 376, 160, 198, nacht ? R : WEISS, 4) + strich(`M${x},376V574M${x - 80},470H${x + 80}`, 5) + kiste(x - 112, 590, 224, 20, WEISS, 5);
  /* Schnee: Haube auf einem Punkt */
  const haube = (x, y, b, u, w = 0) => u <= 0.02 ? "" : gedreht(x, y, w, form(`M${-b},4C${-b},${-14 * u} ${-b * 0.5},${-26 * u} 0,${-26 * u}C${b * 0.5},${-26 * u} ${b},${-14 * u} ${b},4C${b * 0.6},${10} ${b * 0.3},0 0,6C${-b * 0.3},12 ${-b * 0.6},0 ${-b},4Z`, WEISS, 4));
  return film("p126e", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [960, 640, 1.3]], [70, [960, 640, 1.34]], [104, [960, 600, 1.1]], [196, [960, 600, 1.12]], [226, [960, 610, 1.62]], [262, [960, 610, 1.64]]]); sicht(k);
    const w = f - WACHS, wind = Math.sin(f * 0.09), nacht = f >= 108 && f < 124 || f >= 158 && f < 174;
    let s = kiste(140, -40, 1640, YF + 40, PAPIER, 5) + kiste(140, YF - 70, 1640, 70, WEISS, 4); for (const [x, y] of [[250, 250], [560, 180], [1340, 210], [1610, 300], [240, 700], [1650, 720], [520, 690], [1400, 660]]) s += strich(`M${x},${y}h54M${x + 27},${y}v24h54M${x + 27},${y + 24}h-40`, 3);
    s += fenster(390, R, nacht) + fenster(1530, R, nacht) + steg(-20, 1940, YF - 24, YF + 74, 60, 26) + tuer(f, R);
    /* Lampe über der Tür brennt nur nachts */
    s += strich(`M${TX},${TO - 74}V${TO - 100}`, 6) + ring(TX, TO - 122, 24, WEISS, 5) + (nacht ? strahlen(TX, TO - 122, 36, 58, 9, 5, 0.17) : "");
    /* Efeu an der Wand */
    const wand = [[[812, YF], [790, 780], [815, 660], [780, 540], [806, 420], [850, 345], [940, 332], [1010, 350]], [[1112, YF], [1134, 800], [1104, 690], [1140, 560], [1112, 440], [1080, 340], [1130, 260]], [[330, YF], [300, 790], [340, 700], [290, 600], [262, 470], [300, 360]], [[1600, YF], [1640, 800], [1590, 690], [1660, 600], [1640, 480]]];
    s += wand.map((p, i) => ranke(p, sanft(lin(w, 4 + i * 9, 88)), 1.15, i + 2, 50, wind)).join("");
    /* beide Figuren, spiegelgleich: kommen, bitten, gehen zugleich los, erschrecken, bitten wieder */
    const L = [0, 1].map(i => {
      const sgn = i ? -1 : 1, X = i ? XB : XA, blick = i ? 270 : 90, nah = i, arme = q => i ? [{}, q] : [q, {}], v = i * 11, bitte = { winkel: [62, 16], hand: "offen" };
      let p = spiel(f, { wer: i ? "dutt" : "schnauzer", x: X - sgn * 430, y: YF + 22, g: G, blick, saat: 3 + i * 4, arme: HAENGT, augen: "punkt", mund: "ruhig" }, [[0, "geh", [[X, YF + 22]], { dauer: 26 }], [30 + v, 8, { arme: arme(bitte), lehne: 5, mund: "laecheln", brauen: "hoch" }]]);
      if (f >= 58 && f < 66) p = { ...p, ...tritt(f, 58, 8, X, X + sgn * 12 * G, YF + 22, G, blick), arme: arme({ von: bitte, nach: {}, t: lin(f, 56, 6) }), lehne: 5 * (1 - lin(f, 58, 6)) };
      else if (f >= 66 && f < 88) { const T = tritt(f, 74, 10, X + sgn * 12 * G, X, YF + 22, G, blick); p = { ...p, ...T, arme: arme({ winkel: [40, 96], hand: "offen" }), ...MIENE.staunt, lehne: -5 * (1 - sanft(lin(f, 74, 10))) }; }
      else if (f >= 88) { const u = sanft(lin(f, 88, 8)), nick = [226, 238].reduce((a, t) => a + Math.sin(Math.PI * lin(f, t, 10)), 0), m = f > 150 && f < 224; p = { ...p, x: X, beine: undefined, arme: arme({ von: { winkel: [40, 96], hand: "offen" }, nach: { winkel: [62 + 7 * nick, 16], hand: "offen" }, t: u }), lehne: 5 * u, augen: "punkt", brauen: m ? undefined : "hoch", mund: m ? "gerade" : "laecheln", kopf: { neig: 6 * nick, dy: 0.6 * nick } }; }
      const st = stelle({ ...p, ding: "@@" }), schnee = sanft(lin(f, 128, 16)) * (1 - sanft(lin(f, 164, 12))), hand = st.haende[nah];
      let q = stelle({ ...p, lid: p.lid ?? MENSCH.lid(f, 2 + i) }).svg + haube(st.kopf[0], st.kopf[1] - (i ? 17 : 15) * G, 46, i ? 0 : schnee) + (i ? haube(st.kopf[0] - 2.5 * G, st.kopf[1] - 17 * G, 27, schnee) : "") + haube(hand[0] + sgn * 4, hand[1] - 5.5 * G, 24, schnee * 0.8);
      /* Efeu an der Figur: läuft vorn quer herum, von den Schuhen bis zur Schulter und auf den Arm */
      const o = (d, h) => [p.x + sgn * d * G + sgn * h * Math.sin((p.lehne || 0) * Math.PI / 180) * G * 0.9, YF + 22 - h * G], zug = [[[-26, 0], [-15, 3], [-5, 9], [8, 14]], [[-9, 19], [0, 21], [12, 28]], [[-12.5, 33], [-2, 34], [12, 42]], [[-10, 46], [-2, 48], [4, 55]]];
      zug.forEach((z, j) => { q += ranke(z.map(e => o(...e)), lin(w, 14 + j * 19 + i * 5, 24), 0.92, i * 5 + j, 34, wind); });
      return q;
    });
    s += L.join("");
    for (let i = 0; i < 26 && f >= 120 && f < 166; i++) { const x = 200 + 1520 * zufall(i * 3 + 1), y = ganz(zufall(i * 5 + 2) * 900 + (f - 120) * 13, 900), a = 118 + 24 * zufall(i); if (f > a && f < a + 30 && y < YF - 20) s += ring(x + 14 * Math.sin(f * 0.15 + i), y, 6 + 3 * zufall(i + 4), WEISS, 3); }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1261 Messer und Gabel getrennt --------------------------------------- */
const p126besteck = (() => {
  const G = 4.5, YF = 950, TY = 700, SY = 822, XA = 520, XB = 1400, BX = 880, KX = 1092, BISS = 206;
  const messer = form("M-9,0V-128C-9,-160 2,-176 13,-182V0Z", WEISS, 4.5) + kiste(-11, -6, 24, 62, INK, 4) , gabel = strich("M0,0V-84", 13) + strich("M0,-4V-80", 5, WEISS) + form("M-24,-176V-112C-24,-84 24,-84 24,-112V-176H15V-122H5V-176H-5V-122H-15V-176Z", WEISS, 4.5) + kiste(-11, -6, 22, 62, INK, 4);
  const bratenForm = "M-138,0C-160,-44 -138,-110 -70,-122C-10,-134 70,-130 112,-104C150,-80 150,-28 132,0Z";
  const braten = (biss, R) => {
    let s = form("M-190,-12H190L160,14H-160Z", WEISS, 5) + `<g transform="translate(0 -12)">` + form(bratenForm, WEISS, 5) + `<clipPath id="p126cb"><path d="${bratenForm}"/></clipPath><g clip-path="url(#p126cb)"><path d="M-150,-34C-90,-10 80,-6 160,-40V10H-150Z" fill="${R}"/>` + [-84, -28, 28, 84].map(x => strich(`M${x},-140C${x + 26},-90 ${x + 26},-40 ${x + 4},6`, 4)).join("") + strich("M-150,-66C-80,-54 80,-52 150,-74", 4) + "</g>";
    if (biss) { const k = [[142, -88, 26], [120, -56, 30], [146, -24, 25]]; s += k.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="${PAPIER}"/>`).join("") + `<g clip-path="url(#p126cb)">` + k.map(([x, y, r]) => ring(x, y, r, PAPIER, 5)).join("") + k.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - 2.4 * Q}" fill="${PAPIER}"/>`).join("") + "</g>"; }
    s += form("M-6,-124C-34,-134 -44,-160 -34,-176C-12,-172 0,-150 -6,-124Z", GRUEN, 4) + strich("M-8,-126L-28,-164", 3);
    return s + "</g>" + [-168, 168].map(x => ring(x, -16, 9, WEISS, 4)).join("");
  };
  const mime = GESICHT.mime([{ bx: -0.6, by: 0.4 }], [[14, 6, { bx: -1, by: 0 }], [28, 6, { bx: 1 }], [44, 6, "froh"], [66, 6, "staunt"], [82, 7, "skeptisch"], [98, 5, { bx: -1 }], [116, 5, { bx: 1 }], [134, 8, "muede"], [166, 6, { bx: -1, by: 0.6, auf: 0.8 }], [182, 6, { bx: 1, by: 0 }], [192, 5, { bx: -0.8, by: 0.3, auf: 0.95, bl: 0 }], [198, 5, { mo: 1.1, mb: 20, auf: 0.5 }], [BISS, 2, { mo: 0, mb: 15, mk: 0.2, auf: 0 }], [216, 5, g => ({ auf: 0.85, bx: 0.2, by: 0, mb: 13 + 5 * Math.sin(g * 0.9), mk: 0.2 })], [246, 5, { auf: 0, wange: 1, mk: 0.8, mb: 19 }]], 2);
  const kerze = (f, R) => {
    const h = mische(300, 134, sanft(lin(f, 88, 92))), neig = -34 * (haus(lin(f, 196, 8)) - haus(lin(f, BISS + 2, 12))), kau = f > 214 && f < 246 ? 0.02 * Math.sin(f * 0.9) : 0, b = 40, fl = 1 + 0.08 * Math.sin(f * 0.8) + 0.05 * Math.sin(f * 1.9);
    let k = form(`M${-b},0V${r1(-h + 8)}C${-b},${r1(-h - 6)} ${-b * 0.4},${r1(-h + 8)} 0,${r1(-h + 2)}C${b * 0.4},${r1(-h - 4)} ${b},${r1(-h - 4)} ${b},${r1(-h + 8)}V0Z`, WEISS, 5) + strich(`M0,${r1(-h)}v-16`, 5);
    /* Wachs läuft herunter und wird mit der Zeit mehr */
    const lauf_ = [[-b, 26, 90], [b, 40, 70], [-b + 4, 60, 130]]; for (const [x, l, ab] of lauf_) { const u = lin(f, ab, 60); if (u > 0) { const y0 = -h + 4, y1 = Math.min(-h + 4 + l * u + 10, -4); k += form(`M${x - 7},${r1(y0)}V${r1(y1)}A8,8 0 0 0 ${x + 9},${r1(y1)}V${r1(y0)}Z`, WEISS, 3.5); } }
    k += gedreht(0, -h - 14, 4 * Math.sin(f * 0.37) - neig * 0.7, form("M0,4C-19,2 -20,-24 0,-54C20,-24 19,2 0,4Z", WEISS, 4.5) + strich("M0,-6V-20", 3.5), fl * 0.95, fl);
    k += GESICHT.miene(0, -h + 56, 0.72, mime(f), { ab: 27, w: 3.8 * Q, raster: R });
    return form("M-74,0H74L56,18H-56Z", INK, 4) + ring(86, 2, 15, "none", 7) + gedreht(0, 0, neig, `<g transform="scale(${1 - kau} ${1 + kau})">${k}</g>`);
  };
  const tisch = () => kiste(640, TY + 20, 22, YF - TY - 30, INK, 4) + kiste(1258, TY + 20, 22, YF - TY - 30, INK, 4) + form(`M606,${TY}H1314V${TY + 62}` + Array.from({ length: 12 }, (_, i) => `L${r1(1314 - 59 * (i + 0.5))},${TY + 84}L${r1(1314 - 59 * (i + 1))},${TY + 62}`).join("") + "Z", WEISS, 5) + strich(`M606,${TY + 12}H1314`, 3);
  return film("p126c", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [905, 600, 1.75]], [22, [920, 600, 1.7]], [52, [960, 610, 1.18]], [150, [960, 610, 1.22]], [200, [975, 600, 1.72]], [262, [980, 600, 1.8]]]); sicht(k);
    const nacht = f >= 128; let s = "";
    s += kiste(820, 130, 300, 270, WEISS, 5) + kiste(840, 150, 260, 230, nacht ? R : WEISS, 4) + (nacht ? form("M1040,190a34,34 0 1 0 20,58a28,28 0 1 1 -20,-58Z", WEISS, 4) : ring(900, 214, 26, WEISS, 4) + strahlen(900, 214, 36, 54, 9, 4)) + strich("M970,150V380M840,265H1100", 5) + kiste(800, 400, 340, 20, WEISS, 5);
    for (const [x, y] of [[420, 230], [1400, 210]]) s += kiste(x, y, 150, 180, WEISS, 5) + kiste(x + 20, y + 20, 110, 140, WEISS, 3.5) + (x < 900 ? strich(`M${x + 34},${y + 130}l30,-50l22,28l16,-20l18,42Z`, 3.5) : strich(`M${x + 44},${y + 134}h62l-8,-50h-46ZM${x + 75},${y + 84}v-34M${x + 75},${y + 62}l-18,-16M${x + 75},${y + 56}l18,-14`, 3.5));
    s += steg(150, 1770, YF - 52, YF + 40, 60, 24) + stuhl(XA - 6, SY, YF, G * 0.92, 1) + stuhl(XB + 6, SY, YF, G * 0.92, -1);
    const knurr = [150, 178].reduce((a, t) => a + (f >= t && f < t + 12 ? 1 : 0), 0);
    const leute = [0, 1].map(i => {
      const g = i ? -1 : 1, X = i ? XB : XA, blick = i ? 270 : 90, v = i * 5, P = sitzt(X, SY, YF, G, blick, 19), rast = [X + g * 28 * G, TY - 24], brust = [X + g * 17 * G, TY - 62];
      const bitte = sanft(lin(f, 38 + v, 9)) * (1 - sanft(lin(f, 76 + v / 2, 8))), wink = bitte * 9 * Math.sin(Math.max(0, f - 50) * 0.55) * (f < 72 ? 1 : 0), fest = haus(lin(f, 78 + v / 2, 9)), blicke = f < 12 ? "ruhig" : f < 26 ? "ernst" : "froh";
      const hand = punkt(rast, brust, Math.max(fest * 0.86, 0.95 * bitte)), M = miene(f, [[0, "ruhig", { seh: [0.7, 0.6] }], [14 + v, "ruhig", { seh: [0.7, -0.2] }], [22 + v, "staunt", { mund: "klein" }], [36 + v, "froh", { augen: "punkt", mund: "laecheln", brauen: "hoch" }], [66 + v, "ruhig", { mund: "gerade", brauen: "hoch" }], [78 + v, "ernst", {}], [100 + v * 3, "ernst", { augen: "halb" }], [150, "ernst", { seh: [0.5, 1] }], [164, "ernst", { augen: "halb" }], [240 + v, "ernst", { augen: "halb", seh: [0.6, 0.9] }]]);
      const halt = { zu: hand, hand: "faust", haelt: true, lage: "vorn" }, leer = { von: { zu: [X + g * 12 * G, SY - 6 * G], hand: "locker" }, nach: { zu: [X + g * 33 * G, TY - 44 + wink], hand: "offen" }, t: bitte, hand: bitte > 0.2 ? "offen" : "locker" };
      const p = { ...P, ...M, wer: i ? "locs" : "runde-brille", arme: i ? [leer, halt] : [halt, leer], lehne: 7 * bitte - 3 * fest + (f > 84 ? 0.8 * Math.sin(f * 0.07 + i) : 0), kopf: { neig: f > 146 && f < 164 ? 9 : 0, dy: 0 }, lid: MENSCH.lid(f, i + 3) };
      const H = stelle({ ...p, ding: "@@" }).haende[i]; return stelle({ ...p, ding: gedreht(H[0] + g * 3, H[1] - 10, g * (4 + 10 * fest) + 1.5 * Math.sin(f * 0.1 + i * 2), i ? gabel : messer, 0.92) }).svg + (knurr ? strich([0, 1].map(q => `M${r1(X + g * (16 + q * 7) * G)},${r1(SY - (13 + q) * G)}q${g * 10},${8 + 4 * Math.sin(f)} 0,${18 + q * 6}q${-g * 10},${8} 0,${16 + q * 4}`).join(""), 4) : "");
    });
    s += leute.join("") + tisch();
    /* Dampf wird weniger */
    const heiss = 1 - sanft(lin(f, 70, 70)); if (heiss > 0.05) for (let i = 0; i < 3; i++) { const x = BX - 70 + i * 74, l = 96 * heiss * (0.8 + 0.2 * Math.sin(f * 0.13 + i)), y = TY - 196 - (i === 1 ? 12 : 0), n = 8, p = Array.from({ length: n + 1 }, (_, j) => [x + 11 * Math.sin(j * 0.95 - f * 0.22 + i * 1.7), y - l * j / n]); s += strich(kurve(p), 4.5); }
    s += bei(BX, TY - 14, braten(f >= BISS, R)) + bei(KX, TY - 18, kerze(f, R));
    if (f >= BISS + 6) for (const [x, i] of [[BX + 136, 0], [BX + 156, 1]]) s += ring(x, TY - 32 - 3 * i, 5, WEISS, 3);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1262 Automat legt sich hin ------------------------------------------ */
const p126automat = (() => {
  const G = 3.7, YF = 905, BR = 150, HO = 400, GX = [1210, 1040], UM = [66, 84], PV = GX[1] - BR / 2, BX = PV - 172, OBEN = YF + 18 - BR, HUPF = [98, 136, 174], WEIT = 62;
  const flasche = (x, y, voll) => form(`M${x - 8},${y}v-20l4,-7v-7h8v7l4,7v20Z`, voll ? INK : WEISS, 3);
  /* Automat, unten in der Mitte (0, 0): Gesicht oben, Fach, Münzschlitz an der rechten Seite */
  const automat = (R, mi, los) => {
    let s = [-1, 1].map(q => kiste(q * 46 - 17, -12, 34, 20, WEISS, 4)).join("") + kiste(-BR / 2, -HO, BR, HO - 8, INK, 5) + kiste(BR / 2 - 3, -196, 12, 48, WEISS, 4) + strich(`M${BR / 2 + 3},-184v24`, 4);
    s += kiste(-60, -384, 120, 118, WEISS, 4) + GESICHT.miene(0, -340, 0.72, mi, { ab: 34, w: 3.8 * Q, raster: los });
    s += kiste(-60, -252, 88, 124, WEISS, 4) + strich("M-60,-192H28", 4); for (const [x, y, v] of [[-44, -194, 1], [-16, -194, 0], [12, -194, 1], [-44, -130, 0], [-16, -130, 1], [12, -130, 0]]) s += flasche(x, y, v);
    return s + [0, 1, 2, 3].map(i => kiste(40, -250 + i * 30, 20, 18, WEISS, 3)).join("") + kiste(-60, -106, 120, 52, WEISS, 4) + strich("M-48,-94h96", 4) + strich("M-56,-34H56M-56,-24H56", 3, WEISS);
  };
  const muenze = (x, y, w, r = 12) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${Math.round(Math.max(0.24, Math.abs(Math.cos(w))) * 100) / 100} 1)"><circle r="${r}" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(4 * Q)}"/></g>`;
  const mime = GESICHT.mime([{ da: 1, ...{ auf: 0.42, mb: 13, mk: -0.2 } }], [[14, 5, { bx: 0.9, by: 0.4, auf: 0.55 }], [30, 7, "gaehnt"], [46, 7, "muede"], [UM[0], 8, "staunt"], [UM[1], 4, "kneift"], [UM[1] + 8, 9, { auf: 0, mb: 15, mk: 0.55, bl: 0, wange: 0.7, mo: 0, braue: 0, bh: 0 }], [116, 4, { auf: 0.4, by: 0, bx: 0.8, wange: 0 }], [128, 8, { auf: 0, wange: 0.7 }]], 2);
  const flur = () => {
    let s = kiste(-200, 170, 2320, 14, WEISS, 5); const tuer = (x, d) => kiste(x - 20, 330, 250, 520, WEISS, 5) + kiste(x, 350, 210, 500, WEISS, 5) + kiste(x + 26, 382, 158, 170, WEISS, 3.5) + kiste(x + 26, 590, 158, 210, WEISS, 3.5) + ring(x + (d ? 28 : 182), 574, 11, INK, 3) + strich(`M${x + (d ? 28 : 182)},574h${d ? 30 : -30}`, 9);
    s += tuer(150, 0) + tuer(1480, 1) + kiste(560, 400, 300, 200, WEISS, 5) + kiste(584, 424, 74, 92, WEISS, 3.5) + kiste(676, 432, 82, 60, INK, 3.5) + kiste(776, 420, 62, 84, WEISS, 3.5) + strich("M598,446h44M598,462h44M598,478h30M788,442h38M788,458h38", 3) + kiste(690, 520, 96, 54, WEISS, 3.5) + strich("M704,538h68M704,554h40", 3);
    s += [480, 1200].map(x => strich(`M${x},184V236`, 5) + form(`M${x - 74},276L${x - 46},236H${x + 46}L${x + 74},276Z`, INK, 4)).join("");
    return s + kiste(1310, 520, 110, 26, WEISS, 5) + form("M1330,520V450h70V520Z", WEISS, 4) + strich("M1344,470h42M1344,486h42", 3);
  };
  return film("p126a", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [1210, 640, 1.62]], [40, [1190, 640, 1.6]], [66, [960, 620, 1.2]], [204, [930, 630, 1.24]], [240, [800, 730, 2.05]], [262, [798, 732, 2.1]]]); sicht(k);
    let s = flur() + steg(-160, 2080, YF - 58, YF + 62, 60, 26);
    /* der Automat: watscheln, kippen, atmen */
    const wa = lin(f, 46, 18), st = klemme(wa * 3, 0, 3), u = f < UM[1] ? lin(f, UM[0], UM[1] - UM[0]) ** 2.2 : 1, prall = Math.abs(feder(f - UM[1], 5, 0.7, 6)), atem = f > 104 ? Math.sin((f - 104) * PI2 / 46) : 0;
    const x = mische(GX[0], GX[1], (Math.floor(st) + sanft(st % 1)) / 3), y = YF - 28 + 46 * (Math.floor(st) + sanft(st % 1)) / 3, w = 7 * Math.sin(st * Math.PI) * (wa < 1 && wa > 0 ? 1 : 0) + (f >= 28 && f < 46 ? -2.5 * Math.sin(Math.PI * lin(f, 28, 18)) : 0);
    const druck = HUPF.reduce((a, h) => a + feder(f - h - 13, 0.05, 0.7, 5), 0);
    let kasten; if (f < UM[0]) kasten = gedreht(x, y, w, automat(R, mime(f), "p126a")); else { const h = 1 + 0.022 * atem - druck; kasten = `<g transform="translate(${PV} ${YF + 18}) scale(1 ${Math.round(h * 1e3) / 1e3}) rotate(${r1(-90 * u + prall)}) translate(${BR / 2} 0)">${automat(R, mime(f), "p126a")}</g>`; }
    const topY = OBEN - BR * (0.022 * atem - druck);
    /* Leute: kommen von rechts, springen hinauf, zwei Schritte, Münze, springen hinunter, gehen weiter */
    const AUF = PV - 56, AB = PV - HO + 70, L0 = PV + 104, L1 = PV - HO - 112;
    const leute = HUPF.map((h, i) => {
      const wer = ["schiebermuetze", "zwei-knoten", "eckige-brille"][i], P0 = { wer, g: G, saat: i * 5 + 1, augen: "punkt", mund: "gerade", arme: HAENGT }; let p, coin = "";
      const t = f - h, gehtOben = 15, WO = 24, ho = [16, 16 + WO];
      if (t < 0) {
        if (i === 0) { p = spiel(f, { ...P0, x: GX[0] + 170, y: YF + 4, blick: 270 }, [[UM[0] - 18, 7, { blick: 270, ...MIENE.ratlos }], [UM[0] + 4, 5, { ...MIENE.staunt }], [h - 28, "geh", [[L0, YF + 18]], { dauer: 20 }]]); }
        else p = spiel(f, { ...P0, x: L0 + 780, y: YF + 18, blick: 270 }, [[h - 47, "geh", L0, { dauer: 45, lauf: true }]]);
      } else if (t < 16) p = { ...P0, ...hopp(t / 16, [L0, YF + 18], [AUF, OBEN], 16, G, 270) };
      else if (t < 16 + WO) p = { ...P0, ...MENSCH.gang(f, { von: AUF, bis: AB, y: OBEN, ab: h + 16, g: G, takt: WO / (Math.max(1, Math.round((AUF - AB) / (20 * G))) + 1), schritt: 20, blick: 270 }) };
      else if (t < 32 + WO) p = { ...P0, ...hopp((t - 16 - WO) / 16, [AB, OBEN], [L1, YF + 18], 6, G, 270) };
      else { const t2 = h + 32 + WO; p = spiel(f, { ...P0, x: L1, y: YF + 18, blick: 270 }, [[t2, "geh", -260, { dauer: i === 2 ? 34 : 50, lauf: true }]]); }
      p.lid = p.lid ?? MENSCH.lid(f, i + 2); const seite = p.x < 2000 && p.x > -200 && (i === 0 || f >= h - 47);
      if (i === 0) {
        /* wirft oben im Stehen ein, wartet, klopft */
        const s0 = [GX[0] + BR / 2 + 8, YF - 28 - 172], r = [p.x - 13 * G, p.y - 36 * G], hin = sanft(lin(f, 2, 9)) * (1 - sanft(lin(f, 20, 8)));
        if (f < 30) { const hp = punkt(r, [s0[0] + 14, s0[1] - 2], hin); p.arme = [{}, { zu: hp, hand: "zeigen", lage: "vorn" }]; if (f < 13) coin = muenze(hp[0] - 12, hp[1] - 2, 0.9); if (f < 28) p.arme[1] = f < 20 ? p.arme[1] : { von: {}, nach: p.arme[1], t: 1 - sanft(lin(f, 20, 8)) }; }
        if (f >= UM[0] + 2 && f < h - 22) { const a = sanft(lin(f, UM[0] + 2, 5)) * (1 - sanft(lin(f, h - 30, 8))); p.arme = [0, 1].map(j => ({ von: {}, nach: { winkel: [j ? 100 : 70, 40], hand: "offen" }, t: a })); p.lehne = -7 * a; }
      }
      /* Münze im Vorbeigehen, ohne hinzusehen */
      const tw = h + 16 + 11, a = sanft(lin(f, tw - 9, 6)) * (1 - sanft(lin(f, tw + 3, 7))), hx = BX + 16, hy = OBEN - 40 * G * 0.62;
      if (a > 0 && f > h + 14) { p.arme = [p.arme[0], { von: p.arme[1] || {}, nach: { zu: [Math.max(p.x - 26 * G, BX - 4), hy], hand: "zeigen", lage: "vorn" }, t: a }]; }
      const v = lin(f, tw, 6), nr3 = i === 2;
      if (f >= tw - 8 && f < tw) { const H = stelle({ ...p, ding: "@@" }).haende[1]; coin = muenze(H[0] - 8, H[1] + 6, 0.7); }
      else if (f >= tw && (f < tw + 6 || nr3)) {
        if (!nr3 || f < tw + 6) coin = muenze(BX, mische(hy + 6, topY - (nr3 ? 34 : 4), v * v), f * 0.9);
        else { const at = Math.sin((f - 104) * PI2 / 46); coin = muenze(BX + 5 * Math.sin(f * 0.21), topY - 50 - 30 * at, f * 0.32, 15) + (at > 0.1 ? strich(`M${BX - 9},${r1(topY - 14)}v${r1(-12 * at)}M${BX + 9},${r1(topY - 14)}v${r1(-12 * at)}`, 3.5) : ""); }
      }
      return { svg: seite ? stelle(p).svg : "", coin, vorn: f < h };
    });
    /* Liegt er, stehen die Leute auf seiner Oberkante, die Füße hinter der vorderen Kante */
    s += f < UM[0] ? kasten + leute.map(q => q.svg).join("") : leute.map(q => q.svg).join("") + kasten; s += leute.map(q => q.coin).join("");
    s += staub(f - UM[1], PV - HO / 2, YF + 24, 1.5, 9, 20) + schlag(f - UM[1], PV - HO - 6, YF - 40, 30, 5, 2.5, 3.9, 34, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1263 Decke für den Kasten -------------------------------------------- */
const p126decke = (() => {
  const G = 4.2, YF = 930, KX = 930, AX = 520, BX = 1440, WURF = 122, DOSE = [1700, 700];
  const mime = GESICHT.mime(["muede"], [[8, 6, { bx: 0.6 }], [24, 7, "traurig"], [38, 4, "kneift"], [46, 5, "muede"], [54, 4, "kneift"], [62, 6, "traurig"], [94, 6, { bx: -1 }], [110, 5, { bx: 1 }], [WURF + 4, 5, "staunt"], [WURF + 18, 8, "froh"], [160, 12, "selig"], [186, 10, "schlaeft"]], 4);
  /* Kasten: q 0 steht, 1 ganz zusammengesunken; er wird unten breiter und oben schmal und schief */
  const form_ = (q, atem) => { const h = mische(600, 392, q) * (1 + atem), u = mische(178, 214, q), o = mische(178, 160, q), l = 20 * q, d = 34 * q, w = 34 * q; return { h, u, o, l, d, w, d_: `M${-u},0C${r1(-u - w)},${r1(-h * 0.3)} ${r1(-o + l - 12 * q)},${r1(-h * 0.62)} ${r1(-o + l)},${r1(-h + d)}Q${r1(l)},${r1(-h + d * 0.9 + 16 * q)} ${r1(o + l)},${r1(-h)}C${r1(o + l + 14 * q)},${r1(-h * 0.6)} ${r1(u + w)},${r1(-h * 0.3)} ${u},0Z` }; };
  const kasten = (f, q, atem, R) => {
    const F = form_(q, atem), y = v => -F.h * v, kipp = -4 * q; let s = kiste(-150, -4, 60, 26, INK, 4) + kiste(90, -4, 60, 26, INK, 4) + form(F.d_, WEISS, 6);
    s += gedreht(F.l, y(0.9) + F.d * 0.5, kipp, kiste(-F.o + 24, -16, 2 * F.o - 48, 36, INK, 4) + [0, 1, 2, 3, 4].map(i => ring(-F.o + 50 + i * 26, 2, 7, i ? INK : (f % 40 < (f < 180 ? 30 : 22) || f > 250 ? GRUEN : WEISS), 3).replace(`stroke="${INK}"`, `stroke="${WEISS}"`)).join(""));
    s += gedreht(F.l * 0.8, y(0.7) + 12 * q, kipp, GESICHT.miene(0, 0, 1.35, mime(f), { ab: 40, raster: R }));
    return s + [0.36, 0.3, 0.24, 0.18].map(v => strich(`M${r1(-F.u * 0.55)},${r1(y(v))}Q0,${r1(y(v) + 16 * q)} ${r1(F.u * 0.55)},${r1(y(v))}`, 5)).join("");
  };
  return film("p126k", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [930, 600, 1.42]], [66, [940, 640, 1.36]], [100, [1000, 610, 1.08]], [142, [1000, 612, 1.1]], [168, [1330, 640, 1.8]], [190, [1320, 640, 1.8]], [214, [905, 720, 1.52]], [246, [945, 700, 1.4]], [262, [945, 700, 1.4]]]); sicht(k);
    const q = 0.3 * haus(lin(f, 36, 9)) + 0.32 * haus(lin(f, 52, 9)) + 0.38 * haus(lin(f, 66, 10)) + feder(f - 76, 0.05, 0.6, 6), atem = f > 80 ? 0.016 * Math.sin((f - 80) * PI2 / 52) : 0, F = form_(q, atem);
    let s = kiste(1240, 200, 240, 170, WEISS, 5) + strich("M1262,232h90M1262,256h70M1262,280h90M1262,304h50M1390,226v112M1420,226v112M1450,226v112", 4) + kiste(300, 190, 330, 24, WEISS, 5) + form("M330,190V120h70v70ZM420,190V96h54v94Z", WEISS, 5) + kiste(500, 140, 90, 50, INK, 5) + strich("M340,214v30M590,214v30", 6);
    s += steg(120, 1880, YF - 62, YF + 62, 60, 26) + kiste(DOSE[0] - 34, DOSE[1] - 34, 68, 68, WEISS, 5) + ring(DOSE[0], DOSE[1], 20, WEISS, 4) + ring(DOSE[0], DOSE[1], 9, INK, 3);
    /* Kabel: liegt am Boden, die Hand hebt es, der Puls läuft als Knoten hindurch */
    const hebt = sanft(lin(f, 112, 9)), P1 = [KX + F.u - 4, YF - 40], griffP = [BX - 27 * G, YF - 42 * G], mitte = [mische(1330, griffP[0], hebt), mische(YF + 14, griffP[1], hebt)];
    const kabel = [P1, [P1[0] + 50, YF + 6], [mische(1210, 1215, hebt), mische(YF + 16, YF - 60, hebt)], mitte, [mische(1440, 1420, hebt), mische(YF + 10, YF - 40, hebt)], [1580, YF + 2], [1680, YF - 60], DOSE];
    const auf = t => { const n = kabel.length - 1, i = Math.min(Math.floor(t * n), n - 1), u = t * n - i, z = j => kabel[klemme(j, 0, n)], [a, b, c, d] = [z(i - 1), z(i), z(i + 1), z(i + 2)]; return [0, 1].map(m => { const p1 = b[m] + (c[m] - a[m]) / 6, p2 = c[m] - (d[m] - b[m]) / 6, v = 1 - u; return v ** 3 * b[m] + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u ** 3 * c[m]; }); };
    const pz = ((f + 10) % 34) / 34, pt = 1 - pz, pp = auf(pt), pq = auf(Math.min(pt + 0.02, 1)), schnur = strich(kurve(kabel), 10) + gedreht(pp[0], pp[1], Math.atan2(pq[1] - pp[1], pq[0] - pp[0]) * 180 / Math.PI, `<ellipse rx="26" ry="13" fill="${INK}"/>`) + (Math.abs(pt - 3 / 7) < 0.05 ? schlag(3, mitte[0], mitte[1] - 6, 18, 5, -2.7, -0.5, 18, 4) : "");
    const L = [];
    /* B fühlt den Puls und sieht auf die Uhr */
    if (f >= 74) {
      const p = spiel(f, { wer: "schnauzer", x: 2160, y: YF + 26, g: G, blick: 270, saat: 6, arme: HAENGT, augen: "punkt", mund: "ruhig" }, [[74, "geh", BX, { dauer: 34, lauf: true }]]), u = sanft(lin(f, 104, 9)), uhr = sanft(lin(f, 118, 9));
      let q_ = "";
      if (f >= 104) { const H = [BX - 25 * G, YF - 55 * G]; p.lehne = 5 * u; p.arme = [{ von: {}, nach: { zu: [mitte[0], mitte[1] - 8], hand: "zeigen", lage: "vorn" }, t: 1 }, { von: {}, nach: { zu: H, hand: "faust", lage: "vorn", haelt: true }, t: uhr, hand: "faust", lage: "vorn" }]; p.arme[0].t = u; p.kopf = { neig: 5 * uhr, dy: 0 }; p.seh = uhr > 0.5 ? [0.8, 0.5] : undefined; p.mund = f > 200 ? "laecheln" : "gerade"; p.brauen = f > 200 ? undefined : "hoch";
        const O = stelle({ ...p, ding: "@@" }).haende[1]; if (uhr > 0.15) { const zx = O[0] - 32, zy = O[1] - 34, w = -Math.PI / 2 + Math.floor(f / 5) * 0.2; q_ = ring(zx, zy, 34, WEISS, 5) + kiste(zx - 7, zy - 48, 14, 12, INK, 3) + strich(`M${r1(zx)},${r1(zy)}L${r1(zx + 23 * Math.cos(w))},${r1(zy + 23 * Math.sin(w))}`, 4) + strich([0, 1, 2, 3].map(i => `M${r1(zx + 26 * Math.cos(i * Math.PI / 2))},${r1(zy + 26 * Math.sin(i * Math.PI / 2))}L${r1(zx + 29 * Math.cos(i * Math.PI / 2))},${r1(zy + 29 * Math.sin(i * Math.PI / 2))}`).join(""), 3); } }
      L.push([p.y + 1, stelle({ ...p, ding: q_ || undefined }).svg]);
    }
    /* Decke: Stapel auf dem Arm, dann in der Luft, dann zugedeckt */
    const N = 9, reihe = (a, b, c, h) => Array.from({ length: N }, (_, i) => { const t = i / (N - 1); return [mische(a[0], b[0], t), mische(a[1], b[1], t) + c * Math.sin(Math.PI * t) + h * Math.sin(t * 9 + f * 0.5)]; });
    const A = f >= 82 ? spiel(f, { wer: "zwei-flechtzoepfe", x: -160, y: YF + 26, g: G, blick: 90, saat: 9, arme: HAENGT, augen: "punkt", mund: "ruhig" }, [[82, "geh", AX, { dauer: 32 }]]) : undefined;
    let decke = "";
    if (A) {
      const u1 = sanft(lin(f, WURF, 9)), u2 = lin(f, WURF + 9, 11) ** 1.6, u3 = sanft(lin(f, WURF + 22, 8)), hx = A.x + 27 * G, h0 = [hx, YF - 36 * G], h1 = [A.x + 20 * G, YF - 84 * G], h2 = [KX - F.u - 40, YF - 0.5 * F.h], hand = f < WURF + 9 ? punkt(h0, h1, u1) : punkt(h1, h2, u2);
      const a0 = [reihe([hx - 62, h0[1] - 6], [hx + 62, h0[1] - 6], 0, 0), reihe([hx - 62, h0[1] + 66], [hx + 62, h0[1] + 66], 0, 0)], a1 = [reihe(h1, [KX + 330, 250], -90, 12), reihe([A.x + 60, YF - 60 * G], [KX + 400, 430], 60, 20)];
      const o = F.u + 40, y0 = YF - 0.5 * F.h, a2 = [reihe([KX - o + 14, y0], [KX + o - 14, y0 - 6], 20, 0), reihe([KX - o - 26, YF + 8], [KX + o + 22, YF + 4], 14, 0)].map((z, j) => z.map((p, i) => [p[0], p[1] + (j ? 7 * Math.sin(i * 2.1) : 0)]));
      const [a, b, u] = f < WURF + 9 ? [a0, a1, u1] : [a1, a2, u2], Z = a.map((z, j) => z.map((p, i) => punkt(p, b[j][i], u))), quer = v => kurve(Z[0].map((p, i) => punkt(p, Z[1][i], v))), n = f < WURF ? 0 : 1;
      const rand = Z[1].flatMap((p, i) => i < N - 1 ? [0, 0.5].map(t => punkt(p, Z[1][i + 1], t)) : [p]);
      decke = (f < WURF + 2 && f < WURF ? "" : strich(rand.map(p => `M${ecken([p])}l${r1(3 * Math.sin(p[0]))},17`).join(""), 4)) + form(kurve(Z[0]) + "L" + kurve([...Z[1]].reverse()).slice(1) + "Z", WEISS, 5) + `<path d="${quer(0.16)}L${kurve(Z[0].map((p, i) => punkt(p, Z[1][i], 0.3)).reverse()).slice(1)}Z" fill="${R}"/>` + strich(quer(0.16) + quer(0.3), 3.5) + `<path d="${quer(0.72)}L${kurve(Z[0].map((p, i) => punkt(p, Z[1][i], 0.86)).reverse()).slice(1)}Z" fill="${R}"/>` + strich(quer(0.72) + quer(0.86), 3.5) + (n ? "" : strich(`M${r1(hx - 60)},${r1(h0[1] + 30)}h122`, 4));
      const da = lin(f, 88, 1); if (f >= 82) { const trag = { winkel: [40, 62], hand: "offen", lage: "vorn" }; A.arme = f < WURF ? [{ zu: [A.x + 27 * G, A.y - 26 * 0 - 30 * G + 66 - 40], hand: "offen", lage: "vorn", haelt: true }, { zu: [A.x + 30 * G, A.y - 30 * G + 26], hand: "offen" }] : u3 < 1 ? [{ von: { zu: hand, hand: "faust" }, nach: {}, t: u3, hand: u3 < 0.5 ? "faust" : "locker" }, { von: { zu: [hand[0] + 16, hand[1] - 12], hand: "faust" }, nach: {}, t: u3 }] : HAENGT; A.lehne = f >= WURF ? -6 * u1 * (1 - u2) + 10 * u2 * (1 - u3) : 0; if (f < WURF && f < 114) { const dx = A.x - A.x; } }
      if (f > WURF + 30) { A.mund = "laecheln"; }
      if (f > 218) { A.seh = [0.8, 1]; A.kopf = { neig: 9 * sanft(lin(f, 218, 8)), dy: 0 }; A.brauen = "hoch"; A.mund = f > 244 ? "laecheln" : "gerade"; }
      A.lid = A.lid ?? MENSCH.lid(f, 9);
      /* solange die Decke auf dem Arm liegt, geht sie mit dem Körper */
      L.push([A.y, stelle({ ...A, ding: f < WURF ? decke : undefined }).svg]); if (f < WURF) decke = "";
    }
    /* ein Fuß bleibt unbedeckt, wackelt mit der Kälte und wird hineingezogen */
    const raus = sanft(lin(f, 150, 8)) * (1 - sanft(lin(f, 238, 9))), zitt = f > 222 && f < 238 ? 9 * Math.sin(f * 1.4) : 0, fuss = raus > 0 ? gedreht(KX - F.u - 10, YF + 16, zitt, form("M40,-26H-34V10H40Z", INK, 5) + strich("M-22,-22v20M-8,-22v20", 3, WEISS), 1) : "";
    s += schnur + bei(KX, YF, kasten(f, q, atem, R)) + bei(-78 * raus, 0, fuss) + (f >= WURF ? decke : "");
    for (const [t, x, d] of [[36, 330, 1], [52, 330, 1], [66, 330, 1]]) if (f >= t && f < t + 12) { const n = f - t; s += strich([-14, 8, 30].map((w, i) => `M${KX + 200 + n * 7},${r1(YF - 330 + i * 34)}l${36 - n * 2},${w * 0.4}`).join(""), 5); }
    s += staub(f - 74, KX, YF + 20, 1.3, 9, 16);
    /* Schlaf: der Atem */
    s += L.sort((a, b) => a[0] - b[0]).map(z => z[1]).join("");
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1264 Promenade um die Pfütze ---------------------------------------- */
const p126promenade = (() => {
  const G = 2.6, CX = 960, CY = 730, KIPP = 2.2, RP = 226, RI = 296, RA = 440, RW = 368, RG = 262, HG = 62, HX = 884, HY = 402, BAU = 66, PF = 24, HUT = 196;
  const auf = (r, a) => [CX + r * Math.cos(a * Math.PI / 180), CY + r * Math.sin(a * Math.PI / 180) / KIPP], bogen = (r, von, bis, n = 14) => Array.from({ length: n + 1 }, (_, i) => auf(r, von + (bis - von) * i / n));
  const oval = (r, fill, w = 5) => `<ellipse cx="${CX}" cy="${CY}" rx="${r1(r)}" ry="${r1(r / KIPP)}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w * Q)}"/>`;
  const kommt = (f, ab, n = 9) => { const t = lin(f, ab, n); return t <= 0 ? 0 : t < 1 ? haus(t) * 1.12 : 1 + 0.12 * Math.exp(-(f - ab - n) / 3) * Math.cos((f - ab - n) * 0.9); };
  const auswuchs = (x, y, u, svg) => u <= 0 ? "" : `<g transform="translate(${r1(x)} ${r1(y)}) scale(${Math.round((0.7 + 0.3 * u) * 1e3) / 1e3} ${Math.round(u * 1e3) / 1e3})">${svg}</g>`;
  const melone = (x, y, w, g = G) => gedreht(x, y, w, form(`M${-13 * g},0C${-13 * g},${-17 * g} ${13 * g},${-17 * g} ${13 * g},0Z`, WEISS, 5) + `<path d="M${-13 * g},${-4.5 * g}H${13 * g}V0H${-13 * g}Z" fill="${INK}"/>` + form(`M${-20 * g},${-1.5 * g}C${-16 * g},${2.6 * g} ${16 * g},${2.6 * g} ${20 * g},${-1.5 * g}C${15 * g},${-0.5 * g} ${-15 * g},${-0.5 * g} ${-20 * g},${-1.5 * g}Z`, WEISS, 4.5));
  const laterne = kiste(-24, -14, 48, 16, INK, 4) + kiste(-6, -330, 12, 320, INK, 3) + strich("M-22,-300H22", 6) + ring(0, -362, 34, WEISS, 5) + form("M-26,-390L0,-412L26,-390Z", INK, 4);
  const bank = (() => { let s = [-92, 92].map(x => kiste(x - 7, -50, 14, 50, WEISS, 4)).join("") + [0, 1, 2].map(i => kiste(-122, -128 + i * 22, 244, 15, WEISS, 4)).join(""); return s + kiste(-128, -60, 256, 16, WEISS, 5); })();
  return film("p126b", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [905, 640, 1.72]], [54, [930, 640, 1.62]], [98, [960, 575, 1.04]], [170, [965, 575, 1.05]], [204, [950, 520, 1.62]], [224, [950, 522, 1.64]], [256, [935, 575, 1.18]], [262, [935, 575, 1.18]]]); sicht(k);
    const eile = sanft(lin(f, BAU - 4, 14)) * (1 - sanft(lin(f, 140, 20))), weit = f < BAU ? 0 : (f - BAU) * 1.0, zug = 9 * (f < BAU ? 0 : Math.min(f - BAU, 84));
    let s = NATUR.moire("p126bm", f, { tempo: 0.7, dichte: 0.85 });
    /* Wolken: im Zeitraffer ziehen sie schnell vorüber */
    for (const [x, y, b, i] of [[260, 200, 250, 0], [1180, 130, 210, 1], [1760, 270, 270, 2], [700, 90, 160, 1]]) s += NATUR.wolke(ganz(x + f * 0.4 + zug * (0.8 + 0.2 * i) + 300, 2600) - 300, y, b, { form: i, strich: 5 * Q });
    /* Wiese als Scheibe mit Rand */
    s += form(`M${CX - 700},${CY}A700,${r1(700 / KIPP)} 0 0 0 ${CX + 700},${CY}v26A700,${r1(700 / KIPP)} 0 0 1 ${CX - 700},${CY + 26}Z`, WEISS) + oval(700, WEISS);
    for (const [r, a] of [[590, 200], [560, 238], [610, 325], [585, 40], [600, 128], [540, 165], [640, 268], [520, 85], [560, 5]]) { const [x, y] = auf(r, a); s += strich(`M${r1(x - 10)},${r1(y - 9)}L${r1(x - 4)},${r1(y)}L${r1(x)},${r1(y - 15)}L${r1(x + 4)},${r1(y)}L${r1(x + 11)},${r1(y - 10)}`, 3); }
    /* Pflaster: hinter der ersten Figur kommen die Platten herunter, erst vorn herum, dann hinten */
    const N = 30; for (let i = 0; i < N; i++) {
      const a0 = 170 - i * 360 / N, t0 = i < N / 2 ? 58 + i * 2.1 : BAU + 24 + (i - N / 2) * 1.8, u = lin(f, t0, 7); if (u <= 0) continue;
      const a1 = a0 - 360 / N, dy = -46 * (1 - u * u), p = [...bogen(RI, a0, a1, 2), ...bogen(RA, a1, a0, 2)].map(q => [q[0], q[1] + dy]); s += eck(p, i % 5 === 2 ? R : WEISS, 3.5);
    }
    const schnell = f >= HUT + 12, takt = f < HUT + 14 ? 26 : 11, basis = f < HUT + 14 ? f + 8 : f - HUT - 14, z = basis % takt, voll = Math.min(1, 0.72 + 0.28 * lin(f, 0, 130));
    const platsch = z - 9 < 0 ? z - 9 + takt : z - 9;
    s += oval(RP * voll, "url(#p126bm)") + `<clipPath id="p126bp"><ellipse cx="${CX}" cy="${CY}" rx="${r1(RP * voll)}" ry="${r1(RP * voll / KIPP)}"/></clipPath><g clip-path="url(#p126bp)">` + [0, 1].map(i => { const n = platsch - i * 4, r = 12 + n * 9; return n < 0 || n > 15 ? "" : `<ellipse cx="${CX}" cy="${CY}" rx="${r1(r)}" ry="${r1(r / KIPP)}" fill="none" stroke="${WEISS}" stroke-width="${r1(13 * (1 - n / 16) + 3)}"/><ellipse cx="${CX}" cy="${CY}" rx="${r1(r)}" ry="${r1(r / KIPP)}" fill="none" stroke="${INK}" stroke-width="${r1(4 * (1 - n / 18))}"/>`; }).join("") + "</g>";
    const L = [];
    /* Standrohr, der Hebel obenauf ist die grüne Stelle */
    const last = f < HUT + 9 ? 0 : 17 * (1 - Math.exp(-(f - HUT - 9) / 3) * Math.cos((f - HUT - 9) * 0.7)), hebel = [HX, HY - 62], hebelEnde = w => { const a = w * Math.PI / 180; return [hebel[0] + 58 * Math.cos(a), hebel[1] + 58 * Math.sin(a) - 8]; };
    const rohr = (() => {
      const [x, y] = auf(238, 212); let q = strich(`M${r1(x)},${r1(y)}V${HY + 34}Q${r1(x)},${HY} ${r1(x + 34)},${HY}H${CX - 26}Q${CX},${HY} ${CX},${HY + 30}V${HY + 56}`, 34) + strich(`M${r1(x + 9)},${r1(y - 22)}V${HY + 44}`, 3, WEISS) + kiste(x - 34, y - 14, 68, 22, INK, 4) + kiste(CX - 24, HY + 50, 48, 16, INK, 3);
      q += kiste(HX - 22, HY - 22, 44, 44, INK, 3) + strich(`M${HX},${HY - 18}V${hebel[1]}`, 12) + gedreht(hebel[0], hebel[1], last, `<rect x="-62" y="-9" width="124" height="17" rx="0" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>`);
      if (z < 9) q += tropfen(CX, mische(HY + 68, CY - 26, (z / 9) ** 2), 9, WEISS, 4); else { const v = (z - 9) / (takt - 9); if (v > 0.3) q += tropfen(CX, HY + 60 + 8 * v, 9 * (v - 0.3) / 0.7, WEISS, 4); }
      return q;
    })(); L.push([auf(238, 212)[1], rohr]);
    if (platsch < 7) L.push([CY + 2, strich([-1, 0, 1].map(q => `M${CX + q * (12 + platsch * 3)},${r1(CY - 12 - platsch * 4 + 6 * Math.abs(q))}l${q * 6},${-13 + 5 * Math.abs(q)}`).join(""), 4)]);
    /* Geländer: Pfosten springen heraus, dann läuft der Handlauf herum */
    const M = 16, gel = (a, hin) => { for (let i = 0; i < M; i++) { const w = 180 + i * 360 / M + 0.01, [x, y] = auf(RG, w), u = kommt(f, 92 + i * 1.6, 7), vorn = Math.sin(w * Math.PI / 180) > 0; if (vorn === hin && u > 0) L.push([y, auswuchs(x, y, u, kiste(-6, -HG, 12, HG, WEISS, 4))]); } };
    gel(0, false); gel(0, true); const g0 = 180, g1 = 180 + 360 * haus(lin(f, 116, 26));
    const rail = (a, b) => { if (b <= a) return ""; const n = Math.max(2, Math.round((b - a) / 8)), d = h => zieh(bogen(RG, a, b, n).map(q => [q[0], q[1] - h])); return strich(d(HG * 0.5), 9) + strich(d(HG * 0.5), 3, WEISS) + strich(d(HG), 15) + strich(d(HG), 7, WEISS); };
    if (g1 > g0) { L.push([CY - 60, rail(180, Math.min(g1, 360))]); if (g1 > 360) L.push([CY + 119, rail(360, g1)]); }
    /* Laterne und Bank */
    const la = auf(500, 222), ba = auf(520, 312); L.push([la[1], auswuchs(la[0], la[1], kommt(f, 104, 10), laterne)]);
    const bu = lin(f, 114, 8), by = ba[1] - 300 * (1 - bu * bu); if (bu > 0) L.push([ba[1] - 1, bei(ba[0], by, bank)]);
    L.push([ba[1] + 30, staub(f - 122, ba[0], ba[1] + 4, 0.8, 7, 14)], [la[1] + 1, staub(f - 108, la[0], la[1], 0.6, 5, 12)]);
    /* Erste Figur: kommt an, sieht hinauf, sieht hinunter, geht außen herum */
    if (f < 118) {
      const p = spiel(f, { wer: "locken-kurz", x: CX - 640, y: CY + 20, g: G, blick: 90, saat: 2, arme: HAENGT, augen: "punkt", mund: "ruhig" }, [[0, "geh", [auf(RW - 30, 172)], { dauer: 24 }], [25, 6, { kopf: { neig: -10, dy: 0 }, seh: [0.6, -1], ...MIENE.ratlos }], [38, 6, { kopf: { neig: 8, dy: 0 }, seh: [0.7, 1] }], [48, 6, { kopf: { neig: 0, dy: 0 }, seh: undefined, augen: "punkt", brauen: undefined, mund: "laecheln" }],
        [54, "geh", [...bogen(RW, 164, 24, 12), [CX + 760, CY + 60]], { dauer: 58, lauf: false }]]); L.push([p.y, stelle(p).svg]);
    }
    /* Zeitraffer: Jemand läuft eine Runde und setzt sich auf die Bank */
    if (f >= 96) {
      const da = 150, o = [ba[0] - 46, ba[1] + 34]; let p;
      if (f < da) p = spiel(f, { wer: "bob-mit-pony", x: CX + 720, y: CY + 40, g: G, blick: 270, saat: 5, arme: HAENGT, augen: "punkt", mund: "ruhig" }, [[96, "geh", [auf(RW, 20), ...bogen(RW, 35, 280, 18), auf(RW + 20, 292), o], { dauer: 54, lauf: true }]]);
      else { const u = sanft(lin(f, da, 12)); p = { wer: "bob-mit-pony", x: o[0], y: o[1], g: G, blick: 0, augen: "punkt", mund: f > 164 ? "laecheln" : "ruhig", seh: f > 170 ? [-0.8, 0.5] : undefined, huefte: [0, 7 * u], beine: [-1, 1].map(q => ({ fuss: [o[0] + q * 8 * G, o[1]] })), arme: [-1, 1].map(q => ({ von: {}, nach: { zu: [o[0] + q * 9 * G, ba[1] - 62], hand: "offen", lage: "vorn" }, t: u })), kopf: { neig: f > 170 ? -5 * sanft(lin(f, 170, 8)) : 0, dy: 0 }, lid: MENSCH.lid(f, 5) }; }
      L.push([p.y, stelle(p).svg]);
    }
    /* Der Herr mit der Melone: schlendert hinten herum, hängt den Hut an den Hebel, schlendert weiter */
    if (f >= 146) {
      const X = HX + 138, Y = auf(RW, 278)[1], hin = 182, weg_ = HUT + 24;
      const p = spiel(f, { wer: "halbglatze", x: CX + 700, y: CY + 10, g: G, blick: 270, saat: 8, arme: HAENGT, augen: "punkt", mund: "ruhig" }, [[146, "geh", [auf(RW, 344), ...bogen(RW, 330, 290, 5), [X, Y]], { dauer: hin - 146 }], [hin, 6, { blick: 0 }], [HUT + 14, 5, { mund: "laecheln", augen: "froh" }], [weg_, "geh", [...bogen(RW, 262, 196, 7), auf(RW + 60, 176)], { dauer: 40 }]]);
      const K = stelle({ ...p, ding: "@@" }).kopf, kopfHut = [K[0], K[1] - 7 * G], ziel = [hebelEnde(0)[0] - 2, hebelEnde(0)[1] - 2], u = sanft(lin(f, HUT, 9)), hoch = 30 * Math.sin(Math.PI * u);
      const greift = sanft(lin(f, HUT - 9, 7)), los = sanft(lin(f, HUT + 10, 7)), hut = f < HUT ? kopfHut : [mische(kopfHut[0], ziel[0], u), mische(kopfHut[1], ziel[1], u) - hoch];
      if (greift > 0 && los < 1) { const a = { zu: [hut[0] + (u > 0 ? mische(-17, 15, u) : -17) * G, hut[1] - 1 * G], hand: "faust", haelt: true, lage: "vorn" }; p.arme = [los > 0 ? { von: a, nach: {}, t: los } : { von: {}, nach: a, t: greift, hand: "faust", lage: "vorn" }, p.arme[1]]; }
      const seit = Math.abs(Math.sin(p.blick * Math.PI / 180));
      L.push([p.y, stelle({ ...p, ding: f < HUT + 9 ? melone(hut[0], hut[1], 0) : undefined }).svg]);
      if (f >= HUT + 9) { const e = hebelEnde(last); L.push([auf(238, 212)[1] + 1, melone(e[0] - 2, e[1] - 2, last * 0.9)]); }
    }
    s += L.sort((a, b) => a[0] - b[0]).map(q => q[1]).join("");
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1265 Geige ohne Saitenkontakt --------------------------------------- */
const p126geige = (() => {
  const G = 4.2, XS = 560, YS = 806, YF = 930, SITZ = YF - 15 * G, A = 1270, B = 1530, WURF = 176, TON = 194, WEITER = 232;
  /* Bogenstrich: −1 bis 1, mit Pausen an den Enden */
  const zieht = f => { const t = f < TON ? f : f < WEITER ? TON : f - WEITER + TON; return Math.sin(t * PI2 / 46 - 0.6) * (f >= TON && f < WEITER ? 1 : 1); };
  const saite = (n) => { // Schwingung nach dem Treffer
    const a = n < 0 ? 0 : 20 * Math.exp(-n / 11) * Math.cos(n * 2.4), b = n < 0 ? 0 : 20 * Math.exp(-n / 11);
    return b < 0.6 ? strich("M16,-13L66,-27L184,-13", 3.4) : form(`M66,-27Q125,${r1(-20 - b)} 184,-13Q125,${r1(-20 + b)} 66,-27Z`, GRUEN, 3) + strich(`M16,-13L66,-27Q125,${r1(-20 + a)} 184,-13`, 3.4);
  };
  /* Geige von der Seite, Kinn bei (0, 0), Hals nach rechts */
  const geige = n => form("M118,-8L186,-12V2L118,10Z", INK, 3) + form("M184,-14q2,-18 20,-16q16,3 14,18q-3,14 -17,12q-8,-1 -8,-8", INK, 4) + ring(203, -15, 4, WEISS, 0) + strich("M192,-10v18M200,-6v14", 5)
    + form("M-10,-8Q20,-20 58,-11Q90,-6 122,-13V16Q90,24 58,17Q20,26 -10,14Z", INK, 4) + strich("M-6,-2Q22,-12 58,-4Q90,1 118,-5", 3, WEISS) + strich("M-6,9Q22,18 58,10Q90,16 118,10", 3, WEISS)
    + form("M62,-10L64,-27H70L73,-10Z", WEISS, 3) + form("M10,-12L38,-22L40,-16L12,-8Z", WEISS, 3) + saite(n);
  const netz = () => { let d = ""; const m = [92, -24]; for (const [x, y] of [[72, -12], [70, -26], [104, -11], [122, -14], [132, -19]]) d += `M${m[0]},${m[1] + 5}L${x},${y}`; return strich(d + "M84,-22L82,-16L97,-13L110,-15L112,-20M79,-24L76,-13L99,-11.5L115,-13L121,-19", 1.5); };
  const bogen = () => strich("M-26,0Q110,-14 232,-6", 7) + strich("M-26,0Q110,-14 232,-6", 2.6, WEISS) + strich("M-8,9L230,7", 2.6) + form("M-28,-4h26v14h-22Z", INK, 3) + form("M226,-9h9v18l-9,-2Z", INK, 3);
  const rose = (x, y, w, s = 1) => gedreht(x, y, w, strich("M0,0V84", 6) + form("M0,46q22,-16 34,2q-18,12 -34,4Z", WEISS, 3.5) + form("M0,64q-20,-14 -30,2q14,12 30,4Z", WEISS, 3.5) + form("M-21,-16Q-20,14 0,15Q20,14 21,-16Q12,-26 0,-22Q-12,-26 -21,-16Z", INK, 4) + strich("M-10,-14Q0,-2 11,-13M-4,-10Q2,-18 8,-12M-15,-4Q0,12 15,-4", 3, WEISS), s);
  const vorhang = () => { let s = ""; for (let i = 0; i < 5; i++) { const x = -260 + i * 90; s += form(`M${x},-60H${x + 90}V${780 + 14 * (i % 2)}Q${x + 45},${806 + 10 * (i % 2)} ${x},${780 + 14 * (i % 2)}Z`, INK, 4) + strich(`M${x + 24},-40V770M${x + 62},-40V764`, 3, WEISS); } return s; };
  const lampe = x => form(`M${x - 24},${YS + 16}q0,-30 24,-30t24,30Z`, WEISS, 4) + strich(`M${x - 8},${YS + 10}v-14M${x + 8},${YS + 10}v-14`, 3);
  return film("p126g", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [640, 620, 1.55]], [34, [650, 610, 1.6]], [60, [728, 500, 3.3]], [102, [738, 498, 3.4]], [126, [1390, 700, 1.9]], [160, [1390, 700, 1.9]], [178, [990, 620, 1.28]], [214, [950, 620, 1.3]], [236, [930, 620, 1.32]], [262, [924, 620, 1.34]]]); sicht(k);
    const n = f - TON, z = zieht(f), ruht = f >= TON - 2 && f < WEITER, sw = Math.sin(f * PI2 / 92 - 0.4) * (ruht ? 0 : 1);
    let s = ohne(-600, -300, 3200, YS + 420, R) + `<path d="M470,-300L250,${YS - 2}H980L740,-300Z" fill="${PAPIER}"/>`;
    s += steg(1010, 2500, YF - 34, YF + 34, 40, 26) + vorhang() + kiste(-300, YS - 28, 1330, 28, WEISS, 5) + kiste(-300, YS, 1344, 190, WEISS, 5) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => strich(`M${-190 + i * 160},${YS + 26}V${YS + 164}`, 3.5)).join("") + lampe(240) + lampe(420) + lampe(700) + lampe(880);
    s += [1800, 2060].map(x => stuhl(x, SITZ, YF, G, -1)).join("");
    /* Künstler */
    const mi = ruht && n >= 0 ? (n < 22 ? { ...MIENE.staunt, seh: [0.5, 0.7] } : { ...MIENE.staunt, mund: "schief", seh: [n < 30 ? 1 : -0.2, 0] }) : { augen: "sanft", brauen: "hoch", mund: f % 92 < 46 ? "ruhig" : "klein" };
    let p = { wer: "zerzaust", x: XS, y: YS - 14, g: G, blick: 90, lehne: -5 + 7 * sw + (n >= 0 && ruht ? -5 * Math.exp(-n / 9) : 0), kruemme: 6 * sw, huefte: [1.5 * sw, 0.8 + 0.8 * Math.cos(f * PI2 / 46)], kopf: { neig: 5 + 4 * sw }, ...mi, lid: 0 };
    const K = stelle({ ...p, ding: "@@" }), w = -9 + 0.5 * K.kopfwinkel, r = w * Math.PI / 180, O = [K.kopf[0] + 9 * G, K.kopf[1] + 17.5 * G], auf = (x, y) => [O[0] + x * Math.cos(r) - y * Math.sin(r), O[1] + x * Math.sin(r) + y * Math.cos(r)];
    const wb = w - 15 - 3 * z, rb = wb * Math.PI / 180, hoch = 12 * (n >= 0 && ruht ? 1 - Math.exp(-n / 5) : 0), H0 = auf(80 + 18 * z, -74 - hoch);
    p.arme = [{ zu: H0, hand: "faust", ellbogen: 0.75, haelt: true }, { zu: auf(106, 14), hand: "faust", lage: "hinten" }];
    const H = stelle({ ...p, ding: "@@" }).haende[0]; p.ding = gedreht(O[0], O[1], w, geige(n) + (f > 44 && n < 0 ? netz() : "")) + gedreht(H[0], H[1], wb, bogen());
    s += stelle(p).svg;
    if (n >= 0 && n < 14) { const m = auf(128, -20); s += schlag(n, m[0], m[1], 34, 9, -2.9, -0.2, 34, 5) + (n > 5 ? schlag(n - 6, m[0], m[1], 60, 9, -2.9, -0.2, 34, 5) : ""); }
    /* Publikum: links tupft sich die Augen, rechts wirft die Rose */
    const wisch = klemme(sanft(lin(f, 104, 9)) * (1 - sanft(lin(f, TON, 7))) + sanft(lin(f, 238, 10))), schreck = n >= 0 && f < WEITER + 2;
    let a = { ...sitzt(A, SITZ, YF, G, 270), wer: "pferdeschwanz", lehne: 2 - 8 * (schreck ? 1 : 0) + 3 * Math.sin(f * 0.13) * (schreck ? 0 : 1), ...(schreck ? { ...MIENE.staunt } : { augen: "froh", brauen: "sorge" }), lid: 0 };
    const kA = stelle({ ...a, ding: "@@" }).kopf, tupf = 2.4 * Math.sin(f * 0.55) * wisch;
    const tH = punkt([A - 17 * G, SITZ - 8 * G], [kA[0] - 13 * G, kA[1] + 3 * G + tupf * G], wisch);
    a.arme = [{ zu: [A - 19 * G, SITZ - 7 * G], hand: "locker" }, { zu: tH, hand: "faust", haelt: true, lage: "vorn" }];
    a.ding = form(`M${ecken([[tH[0] - 4, tH[1] - 30]])}q-34,4 -30,36q-22,34 -14,72q14,-14 28,-4q8,14 22,4q4,-20 -2,-40q18,-30 -4,-68Z`, WEISS, 4) + strich(`M${ecken([[tH[0] - 24, tH[1] + 8]])}q-14,26 -10,48M${ecken([[tH[0] - 12, tH[1] + 24]])}q-2,20 0,38`, 3);
    s += stuhl(A + 2, SITZ, YF, G, -1) + stelle(a).svg;
    const wurf = lin(f, WURF - 12, 9), los = lin(f, WURF, 6), HB = [B - 15 * G, SITZ - 9 * G], hB = f < WURF ? punkt(HB, [B + 8 * G, SITZ - 58 * G], sanft(wurf)) : punkt([B + 8 * G, SITZ - 58 * G], [B - 27 * G, SITZ - 46 * G], haus(los));
    let b = { ...sitzt(B, SITZ, YF, G, 270), wer: "bob-mit-pony", lehne: f < WURF ? 2 - 7 * sanft(wurf) : 9 * (1 - sanft(lin(f, 200, 14))) - (schreck ? 4 : 0), ...(schreck && n > 1 ? MIENE.staunt : { augen: f > 118 && f < 128 ? "punkt" : "gross", brauen: "sorge", mund: f > WURF - 10 && f < TON ? "lachen" : "ruhig" }), lid: 0 };
    const zur = sanft(lin(f, 204, 12)), herz = [B - 14 * G, SITZ - 28 * G]; b.arme = [{ zu: herz, hand: "offen", lage: "hinten" }, { zu: punkt(hB, [B - 13 * G, SITZ - 24 * G], zur), hand: f < WURF ? "faust" : "offen", haelt: f < WURF, lage: "vorn" }];
    if (f < WURF) b.ding = rose(hB[0] - 6, hB[1] - 42, mische(-14, 30, sanft(wurf)));
    s += stuhl(B + 2, SITZ, YF, G, -1) + stelle(b).svg;
    /* Tränen */
    for (const [q, X] of [[108, A], [124, A], [140, A], [130, B], [150, B], [250, A]]) { const t = (f - q) / 20, kx = X === A ? kA[0] - 20 * G : stelle({ ...b, ding: "@@" }).kopf[0] - 14 * G, ky = X === A ? kA[1] + 2 * G : kA[1] + 1 * G; if (t > 0 && t < 1) s += tropfen(kx - 14 * t, ky + 190 * t * t, 7, WEISS, 3.5); }
    /* Rose fliegt, trifft die Saiten, fällt auf die Bühne */
    if (f >= WURF) {
      const ziel = auf(128, -34), von = [B - 27 * G, SITZ - 46 * G]; let q, dr;
      if (f < TON) { const t = lin(f, WURF, TON - WURF); q = [mische(von[0], ziel[0], t), mische(von[1], ziel[1], t) - 900 * t * (1 - t)]; dr = 30 - 480 * t; }
      else { const t = Math.min(n / 15, 1), y1 = YS - 34; q = [ziel[0] + 74 * t, mische(ziel[1], y1, t * t) - 190 * t * (1 - t)]; dr = -450 - 180 * t + (t >= 1 ? 0 : 0); }
      s += rose(q[0], q[1], dr);
    }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1266 Flüsternder Rauchmelder ----------------------------------------- */
const p126melder = (() => {
  const G = 4.3, YF = 985, TY = 742, SY = 860, DX = 960, DY = 84, FX = 610, OX = 1480, BLICK = 150;
  const mime = GESICHT.mime([{ auf: 0.9, bx: -0.9, by: 0.2, mb: 9, mk: 0 }], [[10, 5, { bx: 0.9 }], [20, 5, { bx: -0.5, by: 0.9, bl: 1, braue: -12, bh: 0.4 }], [84, 6, { bx: -0.4, by: 1 }], [BLICK, 3, "staunt"], [BLICK + 5, 5, { auf: 1, by: -0.7, bx: 0.6, mb: 8, mk: 0, mo: 0.35, bl: 1, bh: 0.7, braue: 0 }], [BLICK + 32, 5, { by: 1, bx: -0.6, mo: 0, mb: 9, bl: 0, bh: 0 }], [208, 6, { bx: 0, by: 0.15, auf: 1, bl: 1, braue: -16, bh: 0.5 }]], 5);
  const welle = (x, y, l, f, i, w = 5, a = 13) => { const n = 9; return strich(kurve(Array.from({ length: n + 1 }, (_, j) => [x + a * Math.sin(j * 0.95 - f * 0.2 + i * 1.7), y - l * j / n])), w); };
  return film("p126m", 262, function (f, R, S) {
    const [cx, cy, k] = lauf(f, [[0, [980, 176, 3]], [36, [980, 180, 2.9]], [74, [980, 540, 1]], [140, [980, 540, 1.02]], [BLICK, [980, 400, 1.32]], [184, [975, 400, 1.34]], [212, [980, 188, 2.7]], [262, [980, 192, 2.8]]]); sicht(k);
    const warm = sanft(lin(f, 40, 150)), weich = sanft(lin(f, 196, 40)), heiss = klemme(lin(f, 48, 130));
    const fluester = (f >= 26 && f < BLICK - 2 || f >= 214) && f % 46 < 34, hand = f < BLICK + 3 ? sanft(lin(f, 14, 9)) : f < 200 ? 1 - sanft(lin(f, BLICK, 5)) : sanft(lin(f, 204, 8));
    let s = kiste(-60, -60, 2040, 140, WEISS, 5) + kiste(300, 260, 250, 190, WEISS, 5) + kiste(322, 282, 206, 146, WEISS, 3.5) + strich("M340,410l56,-84l38,50l26,-34l50,68Z", 4) + bei(-140, 0, kiste(1310, 300, 330, 22, WEISS, 5) + form("M1340,300V226h30v74ZM1378,300V212h36v88Z", WEISS, 4) + form("M1420,300l22,-82l28,8l-20,74Z", INK, 4));
    /* Topfpflanze auf dem Bord: erst aufrecht, dann schlaff */
    const pf = warm * 1.0; s += [-1, -0.35, 0.35, 1].map(q => { const w = q * (24 + 100 * pf), l = 92, x = 1440, y = 256, ex = x + l * Math.sin(w * Math.PI / 180), ey = y - l * Math.cos(w * Math.PI / 180) * (1 - 0.1 * pf), mx = x + 30 * q, my = y - 70; return form(`M${x},${y}Q${r1(mx - 12)},${r1(my)} ${r1(ex)},${r1(ey)}Q${r1(mx + 14)},${r1(my + 14)} ${x + 6},${y}Z`, WEISS, 4); }).join("") + form("M1406,250H1476L1466,300H1416Z", WEISS, 5);
    s += steg(120, 1840, YF - 64, YF + 40, 60, 24);
    /* Ofen rechts: schwarz, davon geht die Wärme aus */
    s += strich(`M${OX + 70},640V-20`, 54) + strich(`M${OX + 70},640V-20`, 40, WEISS) + strich(`M${OX + 44},300h52M${OX + 44},520h52`, 4) + kiste(OX - 110, 630, 250, YF - 660, INK, 5) + kiste(OX - 128, 612, 286, 26, WEISS, 5) + kiste(OX - 78, 690, 186, 130, WEISS, 5) + [0, 1, 2, 3].map(i => strich(`M${OX - 58},${712 + i * 29}h146`, 5)).join("") + kiste(OX - 90, YF - 30, 34, 34, INK, 4) + kiste(OX + 86, YF - 30, 34, 34, INK, 4);
    const orte = [[OX - 40, 590, 1], [OX + 10, 580, 1.2], [OX - 170, 760, 1], [OX - 200, 640, 0.9], [OX - 250, 800, 1.1], [1190, 640, 1], [1080, 600, 0.9], [980, 660, 1], [OX + 220, 700, 1.1], [820, 560, 0.9], [1130, 430, 1], [1300, 480, 1], [900, 400, 0.8], [760, 380, 0.8]];
    orte.forEach(([x, y, g], i) => { const u = klemme(heiss * 15 - i); if (u > 0) s += welle(x, y, 96 * g * u, f, i, 5); });
    /* Tisch mit Kerze, Glas und Butter: alles gibt nach */
    const tisch = kiste(720, TY + 20, 20, YF - TY - 34, WEISS, 5) + kiste(1160, TY + 20, 20, YF - TY - 34, WEISS, 5) + kiste(690, TY, 520, 24, WEISS, 5);
    const bw = 128 * warm, kp = Array.from({ length: 9 }, (_, i) => i / 8).reduce((l, t) => { const a = bw * t ** 1.4 * Math.PI / 180, p = l[l.length - 1]; return [...l, [p[0] + 17 * Math.sin(a), p[1] - 17 * Math.cos(a)]]; }, [[1090, TY - 22]]), nz = kp.map((p, i) => { const q = kp[Math.min(i + 1, 9)], o = kp[Math.max(i - 1, 0)], d = Math.hypot(q[0] - o[0], q[1] - o[1]); return [(q[1] - o[1]) / d * 14, -(q[0] - o[0]) / d * 14]; });
    const kerze = form("M1052,-22H1128L1116,-2H1064Z".replace(/-22/, TY - 22).replace(/-2H/, TY - 2 + "H"), INK, 4) + form(zieh([...kp.map((p, i) => [p[0] + nz[i][0], p[1] + nz[i][1]]), ...kp.map((p, i) => [p[0] - nz[i][0], p[1] - nz[i][1]]).reverse()]) + "Z", WEISS, 5) + strich(`M${r1(kp[9][0])},${r1(kp[9][1])}l${r1(14 * Math.sin(bw * Math.PI / 180))},${r1(-14 * Math.cos(bw * Math.PI / 180))}`, 5);
    const bh = 46 * (1 - 0.74 * warm), bb = 46 + 34 * warm, butter = form(`M874,${TY - 14}H1034L1020,${TY - 2}H888Z`, WEISS, 4.5) + form(`M${r1(954 - bb)},${TY - 14}C${r1(954 - bb - 2 * warm)},${r1(TY - 14 - bh * 0.6)} ${r1(954 - 46 + 8 * warm)},${r1(TY - 14 - bh)} ${r1(954 - 44 + 14 * warm)},${r1(TY - 14 - bh)}H${r1(954 + 44 - 14 * warm)}C${r1(954 + 46 - 8 * warm)},${r1(TY - 14 - bh)} ${r1(954 + bb + 2 * warm)},${r1(TY - 14 - bh * 0.6)} ${r1(954 + bb)},${TY - 14}Z`, WEISS, 5);
    /* Figur liest, fächelt sich mit dem Blatt Luft zu, hört etwas, schaut hoch, liest weiter */
    const P = sitzt(FX, SY, YF, G, 90, 21), hoch = sanft(lin(f, BLICK - 6, 6)) * (1 - sanft(lin(f, BLICK + 28, 7))), faech = sanft(lin(f, 92, 8)) * (1 - hoch) * (f < 260 ? 1 : 0), w = faech * Math.sin(f * 0.75), lese = [FX + 25 * G, TY - 60], fa = [FX + 24 * G + 6 * w, TY - 120 + 10 * w];
    const z = punkt(lese, fa, faech), p = { ...P, wer: "tolle", augen: f > 100 && !hoch ? "halb" : "punkt", brauen: hoch ? "hoch" : f > 100 ? "sorge" : undefined, mund: hoch > 0.5 ? "klein" : f > 100 ? "welle" : "ruhig", seh: hoch > 0.4 ? [0.7, -1] : [0.7, 0.5], kopf: { neig: -13 * hoch + 4 * (1 - hoch), dy: 0 }, lehne: -2 * faech, lid: MENSCH.lid(f, 4), arme: [{ zu: z, hand: "faust", haelt: true, lage: "vorn" }, { von: { zu: [lese[0] + 20, lese[1] + 16], hand: "faust" }, nach: { zu: [FX + 27 * G, TY - 14], hand: "locker" }, t: faech }] };
    const H = stelle({ ...p, ding: "@@" }).haende[0], blattP = gedreht(H[0] + 4, H[1] - 6, mische(14, -8 + 22 * w, faech), form("M-8,34L-14,-96H76L84,34Z", WEISS, 4.5) + strich("M4,-72h54M5,-52h58M7,-32h44M8,-12h56", 3.5));
    s += stuhl(FX - 6, SY, YF, G * 0.92, 1) + stelle({ ...p, ding: blattP }).svg;
    /* Schweiß läuft an der Schläfe */
    if (f > 100) { const K = stelle({ ...p, ding: "@@" }).kopf; for (const i of [0, 1]) { const n = (f + i * 17) % 34; if (n < 26) s += tropfen(K[0] + (i ? -26 : 22), K[1] - 34 + n * 3.2, 5.5, WEISS, 3.5); } }
    s += tisch + kerze + butter;
    /* der Melder: Sockel, Haube mit Gesicht, kleiner Arm; am Ende gibt auch er nach */
    const at = fluester ? 0.6 * Math.sin(f * 0.9) : 0, sack = 26 * weich, m = { ...mime(f) }; if (fluester) { m.mo = 0.22 + 0.2 * Math.abs(Math.sin(f * 0.7)); m.mb = 8; }
    s += `<g transform="translate(${DX} ${DY})">` + kiste(-132, -6, 264, 22, WEISS, 5) + form(`M-118,16H118C${116 + 4 * weich},${70 + sack * 0.4} ${84},${r1(116 + sack * 0.4)} ${r1(40 + 10 * weich)},${r1(118 + sack)}C10,${r1(122 + sack * 1.5)} -20,${r1(116 + sack * 0.3)} ${r1(-44)},${r1(117 + sack * 0.2)}C-86,${r1(114)} -116,70 -118,16Z`, WEISS, 5) + strich("M-108,30h26M-106,42h26", 3.5) + ring(88, 38, 7, GRUEN, 3.5) + GESICHT.miene(at, 64 + 4 * weich, 0.78, m, { ab: 29, w: 4 * Q, raster: R, mund: 40 });
    if (weich > 0.2) { const n = (f - 206) % 30; s += tropfen(44, 124 + sack + Math.max(0, n - 12) ** 2 * 0.9 - 6, 6 * klemme(n / 10), WEISS, 3.5); }
    /* Hand neben dem Mund, zwei Fassungen: aufgerichtet; der Arm hängt am Rand der Haube */
    if (!S.h) S.h = handZeichnen({ x: 0, y: 0, g: 0.105, haltung: "flach", ansicht: "ruecken", links: true, arm: 10, strich: 3 }).ganz;
    if (hand > 0.02) { const h0 = [112, 44], h1 = [mische(118, 66, hand) + at, mische(60, 128, hand)], el = [mische(132, 142, hand), mische(76, 118, hand)]; s += `<g transform="scale(1)">` + GESICHT.rohr(`M${h0}Q${ecken([el])} ${ecken([[h1[0] + 14, h1[1] + 16]])}`, 17, 3.6 * Q) + gedreht(h1[0], h1[1], mische(60, -34, hand), S.h, mische(0.5, 1, hand)) + "</g>"; }
    /* Flüstern: kleine Bögen, kaum größer als der Mund */
    if (fluester) { const n = f % 46; s += [0, 1, 2].map(i => { const v = klemme((n - i * 5) / 5) * (n < 28 ? 1 : 1 - (n - 28) / 6), r = 84 + i * 17, a = (q => [r * Math.cos(q), 92 + 0.8 * r * Math.sin(q)]), m = 2.45, d = (0.1 + 0.05 * i) * v; return v > 0.1 ? strich(`M${ecken([a(m - d)])}Q${ecken([a(m).map((q, j) => j ? 92 + (q - 92) * 1.03 : q * 1.03)])} ${ecken([a(m + d)])}`, 4) : ""; }).join(""); }
    /* unschuldiges Pfeifen */
    if (f >= BLICK + 7 && f < BLICK + 28) { const n = f - BLICK - 7; s += [0, 9].map((v, i) => { const t = n - v; return t < 0 || t > 14 ? "" : bei(112 + t * 4 + i * 14, 112 - t * 3.2, ring(0, 0, 5, INK, 2) + strich("M4,-1V-24l11,5", 3.5)); }).join(""); }
    s += "</g>";
    return kamera(cx, cy, k, s);
  });
})();

Object.assign(EFFEKTE, { p126efeu, p126besteck, p126automat, p126decke, p126promenade, p126geige, p126melder });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p126efeu", [
  ["schnauzer", "hand0", 62, 70],
  ["dutt", "hand1", 62, 70],
]);
ruhig("p126automat", [
  ["schiebermuetze", "hand1", 25, 32],
  ["schiebermuetze", "hand0", 73, 78],
  ["schiebermuetze", "hand1", 73, 78],
  ["schiebermuetze", "hand1", 111, 116],
  ["schiebermuetze", "hand0", 148, 154],
  ["zwei-knoten", "hand1", 149, 154],
  ["schiebermuetze", "hand1", 151, 156],
  ["zwei-knoten", "hand0", 186, 192],
  ["eckige-brille", "hand1", 187, 192],
  ["zwei-knoten", "hand1", 189, 194],
  ["eckige-brille", "hand0", 224, 230],
  ["eckige-brille", "hand1", 227, 232],
]);
ruhig("p126decke", [
  ["schnauzer", "hand1", 100, 107],
  ["schnauzer", "hand0", 102, 106],
  ["zwei-flechtzoepfe", "hand0", 121, 124],
  ["zwei-flechtzoepfe", "hand1", 121, 124],
]);
ruhig("p126promenade", [
  ["locken-kurz", "fuss0", 52, 56],
  ["locken-kurz", "fuss1", 52, 56],
  ["locken-kurz", "fuss1", 59, 64],
  ["locken-kurz", "hand0", 60, 64],
  ["locken-kurz", "hand1", 60, 64],
  ["locken-kurz", "hand0", 68, 72],
  ["locken-kurz", "fuss0", 77, 84],
  ["locken-kurz", "hand0", 78, 83],
  ["locken-kurz", "hand1", 78, 83],
  ["locken-kurz", "hand0", 93, 97],
  ["locken-kurz", "fuss0", 99, 107],
  ["locken-kurz", "hand0", 100, 105],
  ["locken-kurz", "hand1", 100, 105],
  ["bob-mit-pony", "hand1", 100, 105],
  ["bob-mit-pony", "hand0", 102, 112],
  ["bob-mit-pony", "hand1", 107, 112],
  ["bob-mit-pony", "hand0", 112, 117],
  ["bob-mit-pony", "hand1", 112, 117],
  ["bob-mit-pony", "hand0", 117, 123],
  ["bob-mit-pony", "hand1", 117, 122],
  ["bob-mit-pony", "hand1", 122, 130],
  ["bob-mit-pony", "hand0", 129, 134],
  ["bob-mit-pony", "hand1", 131, 139],
  ["bob-mit-pony", "hand0", 134, 139],
  ["bob-mit-pony", "hand0", 139, 145],
  ["bob-mit-pony", "hand1", 139, 144],
  ["bob-mit-pony", "ganz", 145, 154],
  ["halbglatze", "hand0", 154, 159],
  ["halbglatze", "hand0", 160, 165],
]);
ruhig("p126geige", [
  ["bob-mit-pony", "ganz", 171, 180],
]);
