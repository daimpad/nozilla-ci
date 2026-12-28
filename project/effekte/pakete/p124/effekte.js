/* Metaphern, Paket 124: Eimer, Hosentasche, Möbelladen und Nagel (1240 bis 1249). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1240 Der Eimer ist weg ----------------------------------------------------- */
const p124eimer = (() => {
  const G = 4, YF = 900, ROHR = 470, LX = 640, NX = 540, DIEB = [40, 72], WEGG = 82, RAUS = 116, DICHT = 100, SCHAUT = 126, FEHLT = 138, FAHRT = 164, STAND = 2560, WAND = 1130;
  const eimer = (x, y, w, voll = 1, b = 0) => gedreht(x, y, w, strich(`M-44,-84Q${-30 + b},${-150} 0,-150T44,-84`, 5) + form("M-46,-86H46L36,0H-36Z", WEISS, 5) + `<ellipse cx="0" cy="-86" rx="46" ry="9" fill="${voll ? INK : WEISS}" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>` + form("M-24,-62H24L21,-28H-21Z", GRUEN, 4) + strich("M-13,-50h26M-12,-40h18", 3.5));
  const lache = (x, y, b, fill = WEISS) => `<ellipse cx="${r1(x)}" cy="${y}" rx="${r1(b)}" ry="${r1(b * 0.24)}" fill="${fill}" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>`;
  const rohr = R => { const d = `M-60,250H300Q360,250 360,310V${ROHR - 60}Q360,${ROHR} 420,${ROHR}H${WAND + 40}`; return strich(d, 58) + strich(d, 48, WEISS) + [[300, 214, 22, 72], [884, ROHR - 38, 24, 76], [430, ROHR - 38, 24, 76]].map(([x, y, b, h]) => kiste(x, y, b, h, INK, 3)).join("") + strich(`M470,${ROHR - 12}H580M720,${ROHR - 12}H860`, 3.5); };
  return film("p124e", 268, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [640, 620, 1.35]], [60, [700, 630, 1.28]], [104, [700, 630, 1.3]], [128, [660, 660, 1.6]], [138, [670, 730, 2]], [156, [690, 730, 2]], [212, [2440, 640, 1.34]], [262, [2470, 630, 1.4]]]); sicht(k);
    let s = steg(60, 1560, YF - 66, YF + 70, 70, 26) + steg(2000, 3100, YF - 66, YF + 70, 70, 26);
    /* Zimmer mit Tür nach rechts, dahinter Weg und Hecke */
    s += kiste(110, 130, WAND - 110, YF - 196, WEISS, 5).replace(WEISS, PAPIER) + strich(`M110,${YF - 92}H${WAND}`, 3.5) + kiste(WAND, 110, 44, 330, WEISS, 5) + rohr(R) + kiste(WAND + 4, 440, 36, 20, INK, 4);
    s += kiste(180, 640, 150, YF - 706, WEISS, 5) + strich(`M180,700h150M180,760h150M255,640V${YF - 66}`, 4) + ring(240, 670, 5, INK, 1) + ring(270, 670, 5, INK, 1);
    s += NATUR.wolke(1560, 260, 230, { form: 1, strich: 5 * Q }) + NATUR.wolke(2060, 330, 170, { form: 0, strich: 5 * Q }) + NATUR.wolke(2900, 210, 240, { form: 1, strich: 5 * Q });
    for (const [x, b] of [[1720, 1], [1800, 0.8], [1880, 1.1]]) s += strich(`M${x},${YF + 30}l${8 * b},-18l${8 * b},18`, 4);
    /* nasse Spur: jeder Schwapper bleibt liegen */
    const ring_ = f >= WEGG; if (ring_) s += lache(LX, YF + 10, 50) + lache(LX, YF + 10, 36, PAPIER) ;
    const dx = f < DIEB[0] ? 1500 : 0; for (let i = 0; i < 18; i++) { const x = LX + 90 + i * 100, an = WEGG + 6 + (x - LX) / 20; if (f > an) s += lache(x, YF + 16 + 12 * zufall(i * 3), (9 + 12 * zufall(i * 7 + 1)) * haus(lin(f, an, 4))); }
    /* Tropfen: anfangs in den Eimer, der letzte auf den Boden */
    const tr = [2, 18, 34, 50, 66, 88, 106]; for (const a of tr) { const t = f - a, da = a > WEGG - 12, y0 = ROHR + 26, y1 = da ? YF + 8 : YF - 88; if (t >= -8 && t < 0) s += tropfen(LX, y0 - 6, 5 + 0.6 * (t + 8)); else if (t >= 0) { const y = y0 + 1.5 * t * t; if (y < y1 - 20) s += tropfen(LX, y, 10); else { const n = t - Math.ceil(Math.sqrt((y1 - 20 - y0) / 1.5)); if (da) s += lache(LX, YF + 10, 14 + 10 * haus(klemme(n / 4))); s += schlag(n, LX, y1, 26, 5, 3.6, 5.8, 22, 5); } } }
    /* Klebeband wächst um das Rohr */
    const lagen_ = klemme(Math.floor((f - 12) / 11), 0, 8); for (let i = 0; i < lagen_; i++) s += gedreht(LX - 4 + [0, 26, -24, 12, -14, 34, -34, 4][i], ROHR, [4, -7, 6, -12, 10, 3, -5, 0][i], kiste(-15, -37, 30, 74, WEISS, 4));
    if (lagen_ > 7) s += strich(`M${LX - 8},${ROHR - 20}l14,8M${LX + 22},${ROHR + 6}l12,-6`, 3);
    /* die Figur am Rohr: klebt gründlich, ist zufrieden, schaut nach unten */
    const p = spiel(f, { wer: "ein-zopf-vorn", x: NX, y: YF, g: G, blick: 90, saat: 3, arme: HAENGT, ...MIENE.ernst, seh: [0.5, -1] }, [[DICHT + 4, 6, { ...MIENE.froh, seh: [0.4, -0.8] }], [SCHAUT, 6, { seh: [0.6, 1], augen: "punkt", mund: "ruhig" }], [FEHLT, 4, { augen: "gross", brauen: "hoch", mund: "klein", seh: [0.4, 1] }], [150, 5, { seh: [1, 0.4], mund: "o" }]]); p.arme = [...p.arme];
    if (f < DICHT + 14) { const a = f * PI2 / 11, u = 1 - sanft(lin(f, DICHT + 4, 10)), zu = [LX - 34 + 12 * Math.cos(a), ROHR + 34 + 22 * Math.sin(a)]; p.arme = [{ von: {}, nach: { zu, hand: "faust" }, t: u, hand: "faust", lage: "vorn", haelt: true }, { von: {}, nach: { zu: [LX - 58, ROHR + 32], hand: "faust" }, t: u, hand: "faust" }]; p.kopf = { neig: -9 * u, dy: 0 }; if (u > 0.95) { const h = stelle({ ...p, ding: "@@" }).haende[0]; p.vorn = ring(h[0] + 14, h[1] - 6, 21, WEISS, 5) + ring(h[0] + 14, h[1] - 6, 9, INK, 3); } }
    else if (f < SCHAUT + 4) { const u = sanft(lin(f, DICHT + 14, 6)) * (1 - sanft(lin(f, SCHAUT - 5, 8))); p.arme = [-1, 1].map(q => ({ von: {}, nach: { zu: [p.x + (q < 0 ? 9 : 12) * G, YF - 35 * G], hand: "faust" }, t: u, hand: "faust", lage: q < 0 ? "vorn" : undefined })); }
    if (f >= SCHAUT) p.kopf = { neig: 13 * sanft(lin(f, SCHAUT, 7)) * (1 - 0.8 * sanft(lin(f, 150, 6))), dy: 0 };
    s += stelle(p).svg;
    /* jemand schleicht herein, nimmt den Eimer, schleicht hinaus */
    const wer = "schirmmuetze"; if (f < WEGG + 104) { // geht bis hinter den Stand, die Kamera kommt erst danach an
      if (f >= DIEB[0]) {
        const q = spiel(f, { wer, x: 1420, y: YF + 14, g: G, blick: 270, saat: 5, arme: HAENGT, augen: "punkt", mund: "gepresst", brauen: "hoch", seh: [1, -0.4] }, [[DIEB[0], "geh", LX + 112, { dauer: DIEB[1] - DIEB[0] }], [WEGG + 4, 6, { blick: 90, mund: "schmunzeln" }], [WEGG + 10, "geh", STAND - 20, { dauer: 94 }]]); q.arme = [...q.arme];
        const gr = sanft(lin(f, DIEB[1], 8)); let ex = LX, ey = YF + 8, ew = 0;
        if (f < WEGG) { Object.assign(q, MENSCH.beuge(0.62 * gr, 0.75)); q.arme[1] = { von: {}, nach: { zu: [LX + 8, YF - 140], hand: "faust" }, t: gr, hand: gr > 0.8 ? "faust" : "offen", lage: "vorn", haelt: true }; }
        else { const alt = q.beine, u = sanft(lin(f, WEGG, 9)); Object.assign(q, u < 1 ? { ...MENSCH.beuge(0.62 * (1 - u), 0.75) } : {}); ew = 7 * Math.sin(f * 0.7) * u; const z = [mische(LX + 8, q.x + 17 * G, u), mische(YF - 140, YF - 34 * G, u)]; q.arme = q.blick > 180 ? [q.arme[0], { zu: z, hand: "faust", lage: "vorn", haelt: true }] : [{ zu: z, hand: "faust", lage: "vorn", haelt: true }, q.arme[1]]; const h = stelle({ ...q, ding: "@@" }).haende[q.blick > 180 ? 1 : 0]; ex = h[0]; ey = h[1] + 148; }
        if (f < WEGG) s += eimer(ex, ey, 0) + stelle(q).svg; else { const inner = gedreht(ex, ey - 148, ew, bei(0, 148, eimer(0, 0, 0))); s += stelle({ ...q, ding: inner }).svg; }
      } else s += eimer(LX, YF + 8, 0);
    }
    /* der Stand: Kelle für Kelle in Gläser, eines ist schon verkauft */
    if (f > 158) {
      const T = 660, takt = (f - 176) / 28, n = Math.floor(takt), u = takt - n, gl = i => STAND - 40 + i * 78, voll = klemme(n + 1, 1, 4);
      const q = { wer, x: STAND - 20, y: YF - 20, g: G * 1.05, blick: 0, lid: MENSCH.lid(f, 5), augen: "punkt", mund: "laecheln", brauen: "ruhig" }; delete q.brauen; const ziel = gl(klemme(n + 1, 0, 3)), kx = f < 176 ? STAND - 150 : u < 0.25 ? STAND - 150 : mische(STAND - 150, ziel, sanft((u - 0.25) / 0.35)), zur = u > 0.8 ? sanft((u - 0.8) / 0.2) : 0, X = n > 2 ? STAND - 150 : mische(kx, STAND - 150, zur), hy = T - 118 + (n <= 2 && u < 0.25 ? 34 * Math.sin(Math.PI * u / 0.25) : 0), kipp = n <= 2 && u > 0.6 && u < 0.8 ? 1 : 0; q.seh = [klemme((X - q.x) / 160, -1, 1), 0.8]; if (f > 262 - 14) q.seh = [1, 0.1];
      const links = X < q.x; q.arme = [0, 1].map(j => (j === 0) ? { zu: [klemme(X, q.x - 130, q.x + 60), hy], hand: "faust", lage: "vorn", haelt: true } : { zu: [q.x + 96, T - 6], hand: "locker", lage: "vorn" });
      const H_ = stelle({ ...q, ding: "@@" }).haende[0];
      s += strich(`M${STAND - 250},${T}V310M${STAND + 330},${T}V310`, 14) + strich(`M${STAND - 250},${T}V310M${STAND + 330},${T}V310`, 5, WEISS);
      s += stelle(q).svg;
      s += kiste(STAND - 270, T, 620, 26, WEISS, 5) + kiste(STAND - 250, T + 26, 580, YF - T - 40, PAPIER, 5) + strich(`M${STAND - 130},${T + 26}V${YF - 14}M${STAND + 40},${T + 26}V${YF - 14}M${STAND + 210},${T + 26}V${YF - 14}`, 3.5);
      for (let i = 0; i < 4; i++) { const g0 = gl(i); const da = i < voll - (n > 2 ? 0 : 0) || (i === voll && kipp); if (i < 4) s += (i < voll ? form(`M${g0 - 20},${T - 44}H${g0 + 20}L${g0 + 17},${T}H${g0 - 17}Z`, INK, 3) : "") + strich(`M${g0 - 24},${T - 62}L${g0 - 18},${T}H${g0 + 18}L${g0 + 24},${T - 62}`, 5); }
      const schoepf = kx => gedreht(H_[0], H_[1], 0, strich("M0,-14V60", 5) + form("M-20,54H20Q20,84 0,84T-20,54Z", WEISS, 4.5)); s += eimer(STAND - 176, T, 0) + schoepf() + stelle({ ...q, ding: "" }).svg.slice(0, 0) + (kipp ? strich(`M${r1(H_[0] + 20)},${r1(H_[1] + 60)}Q${r1(ziel)},${r1(H_[1] + 60)} ${r1(ziel)},${T - 40}`, 6) : "");
      const ma = Array.from({ length: 6 }, (_, i) => { const a = STAND - 290 + i * 110, b = a + 110; return form(`M${mische(a, STAND + 40, 0.12)},250H${mische(b, STAND + 40, 0.12)}L${b},322a${55},26 0 0 1 -110,0Z`, i % 2 ? WEISS : INK, 5); }).join(""); s += ma;
      s += gedreht(STAND + 40, T + 86, -3, kiste(-58, -34, 116, 78, WEISS, 5) + `<text x="0" y="26" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="64" fill="${INK}">2</text>`);
      const kunde = spiel(f, { wer: "dutt", x: STAND + 470, y: YF + 10, g: G * 1.05, blick: 270, saat: 9, arme: HAENGT, ...MIENE.froh }, []); const tr_ = sanft(lin(f, 226, 12)), gz = [kunde.x - 23 * G, mische(YF - 47 * G, YF - 72 * G, tr_)]; kunde.arme = [HAENGT[0], { zu: gz, hand: "faust", lage: "vorn", haelt: true }]; const h2 = stelle({ ...kunde, ding: "@@" }).haende[1]; kunde.ding = gedreht(h2[0] - 6, h2[1] + 4, 34 * tr_, form(`M-20,-28H20L17,22H-17Z`, INK, 3) + strich("M-24,-46L-18,24H18L24,-46", 5)); if (tr_ > 0.5) kunde.augen = "zu"; s += stelle(kunde).svg;
    }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1241 Loch in der Hosentasche ------------------------------------------------- */
const p124tasche = (() => {
  const G = 3.6, YF = 880, X0 = 300, ZIEL = 1480, AN = 150, V = (ZIEL - X0) / AN, DX = 1670, TUER = 1600, SUCHT = 154, FINGER = 176, HOLT = 202, AUF = 226, REIN = 232, ZU = 244;
  /* was verloren geht: Zettel mit je einem Zeichen, zuletzt der Hausschlüssel */
  const zeichen = [strich("M-9,8V-3L0,-11L9,-3V8Z", 3), form("M0,9C-14,-1 -9,-11 0,-5C9,-11 14,-1 0,9Z", INK, 1), strich("M-9,-8H9M-9,0H9M-9,8H3", 3), ring(0, -4, 5, WEISS, 3) + strich("M-9,10q9,-12 18,0", 3), strich("M-8,0l6,7L9,-8", 3.5)];
  const ding = (i, x, y, w, g = 1) => i < 0 ? gedreht(x, y, w, strich(`M0,0H${34 * g}M${24 * g},0v${9 * g}M${33 * g},0v${11 * g}`, 6 * g) + ring(-9 * g, 0, 11 * g, GRUEN, 4 * g) + ring(-9 * g, 0, 4 * g, WEISS, 3 * g)) : gedreht(x, y, w, `<g transform="scale(${g})">` + kiste(-17, -17, 34, 34, WEISS, 4) + zeichen[i % 5] + "</g>");
  const FALL = [4, 22, 40, 57, 74, 91, 108, 125], SCHL = 141, liegt = i => X0 + V * FALL[i] - 6;
  const vorher = [-3, -2, -1].map(i => X0 + V * (4 + 17.5 * i) - 6);
  return film("p124t", 268, function (f, R) {
    const px = Math.min(X0 + V * f, ZIEL), [cx, cy, k] = lauf(f, [[0, [X0 + 20, 762, 6]], [36, [X0 + V * 36 + 20, 764, 5.4]], [84, [X0 + V * 84 - 210, 650, 1.3]], [130, [1010, 640, 1.2]], [158, [1400, 690, 1.9]], [170, [ZIEL + 14, 764, 5.2]], [192, [ZIEL + 14, 764, 5.2]], [208, [1470, 640, 1.45]], [262, [1530, 630, 1.5]]]); sicht(k);
    let s = NATUR.wolke(420, 270, 260, { form: 0, strich: 5 * Q }) + NATUR.wolke(980, 200, 200, { form: 1, strich: 5 * Q }) + steg(-900, 2260, YF - 56, YF + 70, 60, 26);
    for (const x of [120, 610, 1130]) s += strich(`M${x},${YF - 56}V${YF - 190}`, 11) + strich(`M${x},${YF - 56}V${YF - 190}`, 3.5, WEISS) + ring(x, YF - 250, 74, WEISS, 5) + strich(`M${x - 34},${YF - 262}q16,-24 40,-14`, 3.5);
    /* Haus mit Tür */
    s += kiste(1560, 330, 560, YF - 370, WEISS, 5) + form("M1520,336L1610,200H2120V336Z", INK, 5) + kiste(1860, 480, 150, 130, R, 5) + strich("M1935,480v130M1860,545h150", 4) + kiste(TUER - 10, 498, 160, YF - 538, WEISS, 5) + kiste(TUER, 508, 140, YF - 548, INK, 4);
    const auf = sanft(lin(f, AUF, 6)) * (1 - sanft(lin(f, ZU, 5))), b = 140 * Math.cos(auf * 1.35), v = 34 * Math.sin(auf * 1.35);
    const blatt = form(`M${TUER + 140},508L${r1(TUER + 140 - b)},${r1(508 - v * 0.5)}V${r1(YF - 40 + v)}L${TUER + 140},${YF - 40}Z`, WEISS, 5) + strich(`M${r1(TUER + 140 - b * 0.84)},700v26`, 9);
    s += kiste(TUER - 24, YF - 44, 188, 14, WEISS, 5);
    /* wer aufhebt: Spieß in der Hand, alles steckt darauf */
    const L = f < HOLT ? Math.min(X0 + V * f - 640, liegt(7) - 46 + 0) : 0, stock = 118, folgt = X0 + V * f - 640; let q = null, spiess = "";
    const alle = [...vorher, ...FALL.map((_, i) => liegt(i))];
    if (f > 60) {
      if (f < HOLT) { const x = f < 196 ? -340 + V * f * 1.0 + (f - 60) * 1.6 : 0; }
      const xf = f < HOLT ? 90 + (f - 60) * 8.4 : 0, voraus = 62; q = f < HOLT ? { wer: "schiebermuetze", g: G, ...MENSCH.gang(f, { von: [90, YF + 16], bis: [90 + 142 * 8.4, YF + 16], ab: 60, g: G, takt: 13, schritt: 142 * 8.4 / G / 2 / 11, blick: 90 }) } : null;
      if (f < HOLT) { const X = q.x + voraus; let d = 1e9, n = 0; for (const a of alle) { d = Math.min(d, Math.abs(X - a)); if (X > a) n++; } const heb = klemme(d / 34, 0, 1); const hand = [q.x + 15 * G, YF - 36 * G - 26 * heb]; q.arme = [{ zu: hand, hand: "faust", lage: "vorn", haelt: true }, {}]; q.augen = "punkt"; q.mund = "ruhig"; q.seh = [0.7, 1]; q.kopf = { neig: 7, dy: 0 }; q.sammel = n; q.wst = [X, YF + 6 - 40 * heb]; }
      else { const wg = MENSCH.gang(f, { von: [1240, YF + 34], bis: [DX - 8, YF + 6], ab: HOLT, g: G, takt: 22 / 3, schritt: (DX - 1248) / G / 6, blick: 90 }); q = { wer: "schiebermuetze", g: G, ...wg, augen: "punkt", mund: "ruhig" }; if (f >= HOLT + 22) q = { ...q, x: DX - 8, y: YF + 6, beine: undefined, huefte: undefined, ...MENSCH.stand?.({}) }; q.sammel = 99; }
    }
    const gesammelt = q ? q.sammel : 0; alle.forEach((x, i) => { const n = i - 3, t = n < 0 ? 99 : f - FALL[n]; if (i < gesammelt || t < 0) return; const y0 = YF - 27 * G, u = klemme(t / 11), y = mische(y0, YF + 10, u * u); s += ding(i, x, y, (n < 0 ? 20 * (i - 1) : 40 * u * (n % 2 ? 1 : -1.3)), 0.9 + 0 * u); });
    if (f >= SCHL && !(q && q.x + 62 > X0 + V * SCHL) && f < HOLT) { const u = klemme((f - SCHL) / 11); s += ding(-1, X0 + V * SCHL - 4, mische(YF - 27 * G, YF + 12, u * u), 70 * u, 1); }
    /* die Figur mit der Tasche */
    const p = spiel(f, { wer: "igel", x: X0, y: YF, g: G, blick: 90, saat: 4, arme: HAENGT, augen: "froh", mund: "froh", strich: 5 * Q }, [[0, "geh", ZIEL, { dauer: AN }], [SUCHT, 5, { augen: "punkt", mund: "ruhig", seh: [0.5, 1] }], [FINGER + 4, 5, { mund: "klein", augen: "gross", brauen: "hoch", seh: [0.3, 1] }], [HOLT + 6, 6, { seh: [-0.6, 0], brauen: "skeptisch", augen: "punkt" }], [AUF - 4, 5, { seh: [1, 0.2], brauen: "hoch", mund: "o" }], [ZU + 6, 6, { mund: "gerade", brauen: null }]]); p.strich = 5 * Q; p.arme = [...p.arme];
    const S0 = stelle({ ...p, arme: HAENGT, ding: "@@" }), dy = S0.kopf[1] - (p.y - 81 * G), tx = p.x + 5, ty = p.y - 41 * G + dy, wuehl = f > SUCHT && f < FINGER + 24 ? 3.4 * Math.sin(f * 0.8) : 0; p.arme[0] = { zu: [tx + 1 + wuehl * 0.4, ty + 13 + wuehl], hand: "faust", lage: "vorn", haelt: true };
    if (f > HOLT + 8) p.arme[0] = { von: p.arme[0], nach: {}, t: sanft(lin(f, HOLT + 8, 9)), hand: "locker", lage: "vorn" };
    const bw = 21, bh = 46 + 0.5 * wuehl, fing = f >= FINGER ? haus(lin(f, FINGER, 6)) * (1 - sanft(lin(f, HOLT + 2, 6))) : 0, fw = 26 * Math.sin((f - FINGER) * 0.55);
    let ta = ""; if (fing > 0) ta += gedreht(tx - 9, ty + bh - 6, 12 + fw, form(`M-4.5,0V${r1(19 * fing)}a4.5,4.5 0 0 0 9,0V0Z`, WEISS, 5));
    ta += form(`M${tx - bw},${ty}H${tx + bw}V${r1(ty + bh - 8)}Q${tx + bw},${r1(ty + bh)} ${tx + bw - 9},${r1(ty + bh)}H${tx - 3}l-3,-7l-4,5l-4,-6l-3,3Q${tx - bw},${r1(ty + bh - 6)} ${tx - bw},${r1(ty + bh - 14)}Z`, WEISS, 5) + strich(`M${tx - bw},${ty + 6}H${tx + bw}`, 3.5) + Array.from({ length: 7 }, (_, i) => strich(`M${tx + bw - 4},${r1(ty + 11 + i * 4.6)}v2.4`, 2.6)).join("") + Array.from({ length: 5 }, (_, i) => strich(`M${tx - bw + 4},${r1(ty + 11 + i * 4.6)}v2.4`, 2.6)).join("") + strich(`M${tx - 12},${r1(ty + bh - 4)}l-3,6M${tx - 5},${r1(ty + bh - 2)}l1,6`, 2.4);
    /* ein Zettel schaut schon aus dem Loch, bevor er fällt */
    for (let i = 0; i < 8; i++) { const t = f - FALL[i]; if (t < 0 && t > -9) ta = ding(i + 3, tx - 9, ty + bh - 14 + 14 * lin(t, -9, 9), 14, 0.9) + ta; } if (f < SCHL && f > SCHL - 8) ta = ding(-1, tx - 8, ty + bh - 12 + 16 * lin(f, SCHL - 8, 8), 80, 1) + ta;
    p.vorn = ta;
    const figur = stelle(p).svg;
    if (q) {
      const spieß = (hx, hy, w, n) => gedreht(hx, hy, w, strich("M0,-34V92", 7) + strich("M0,92v18", 3.5) + Array.from({ length: Math.min(n, 11) }, (_, i) => ding(i, 0, 88 - i * 10, (i % 3 - 1) * 9, 0.8)).join("") + (n > 11 ? ding(-1, 12, 98, 20, 1) : "")); const mitS = f < HOLT ? gesammelt + (q.x + 62 > X0 + V * SCHL ? 1 : 0) : 12;
      if (f < HOLT) { const h = stelle({ ...q, ding: "@@" }).haende[0], w = -Math.atan2(q.wst[0] - h[0], q.wst[1] - h[1]) * 180 / Math.PI; q.ding = spieß(h[0], h[1], w, mitS); s += figur + stelle(q).svg; }
      else {
        const drin = sanft(lin(f, REIN, 9)); const hand = [q.x + 14 * G, q.y - 44 * G]; let h; const dreh_ = sanft(lin(f, REIN - 3, 7)); q.blick = 90 + 90 * dreh_; q.arme = [{ zu: [mische(hand[0], q.x + 17 * G, dreh_), hand[1]], hand: "faust", lage: "vorn", haelt: true }, {}]; if (dreh_ > 0.5) q.arme.reverse(); h = stelle({ ...q, ding: "@@" }).haende[dreh_ > 0.5 ? 1 : 0]; q.ding = spieß(h[0], h[1], f < HOLT + 22 ? -14 : mische(-14, -58, sanft(lin(f, HOLT + 20, 5)) * (1 - dreh_)), 12);
        const kl = 1 - 0.12 * drin, svg = stelle(q).svg, imHaus = f >= REIN + 4; const fig2 = `<g transform="translate(${r1(DX * (1 - kl))} ${r1((YF - 34) * (1 - kl) - 40 * drin)}) scale(${r1(kl * 1000) / 1000})">${svg}</g>`;
        if (imHaus) s += `<clipPath id="p124tc"><rect x="${TUER}" y="508" width="140" height="${YF - 548}"/></clipPath><g clip-path="url(#p124tc)">${auf > 0.02 ? fig2 : ""}</g>${blatt}${figur}`; else s += blatt + figur + fig2;
      }
    }
    if (!q) s += blatt + figur; else if (f < HOLT) s = s.replace("<!--t-->", "");
    if (q && f < HOLT) { const i = s.lastIndexOf(figur); s = s.slice(0, i) + blatt + s.slice(i); }
    s += schlag(f - ZU - 5, TUER + 70, 690, 130, 8, 0, PI2, 34, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1242 Wiese mit Aktenschränken -------------------------------------------------- */
const p124wiese = (() => {
  const { auge, bahn: rb, blicke, mensch, geht, fest, lin: ln, feld } = RAUM, DX = 94, DZ = 200, ZS = 400, KOMMT = 92, DA = 138, LEGT = [142, 160], STILL = 170, HORCHT = 186, STOSS = 212, FX = -40, FZ = 356;
  const RAND = (() => { const p = []; for (let i = 0; i < 26; i++) { const a = i * PI2 / 26, r = 1 + 0.05 * Math.sin(i * 2.3) + 0.03 * Math.sin(i * 5.1), c = Math.cos(a), s = Math.sin(a); p.push([460 * r * Math.sign(c) * Math.abs(c) ** 0.6, 480 + 720 * r * Math.sign(s) * Math.abs(s) ** 0.6]); } return p; })();
  const lade = (y, h) => [feld(4, y, 36, h, WEISS, 3.5), feld(15, y + h * 0.56, 14, 4.5, INK, 2), feld(15, y + h * 0.2, 14, 5, WEISS, 2.2)];
  const schrank = (W3, x, z, o = {}) => W3.quader([x - 22, x + 22], [0, 92], [z - 20, z + 20], { w: 4.5, deko: { v: o.deko || [0, 1, 2, 3].flatMap(i => lade(5 + i * 21.5, 18)), l: [ln([[8, 84], [32, 84]], 2.5)], r: [ln([[8, 84], [32, 84]], 2.5)] } });
  /* Blume im Topf, kipp in Grad um den Fuß */
  const blume = (x, y, m, kipp, i) => gedreht(x, y, kipp, strich(`M0,${r1(-9 * m)}Q${r1((i % 2 ? 2 : -2) * m)},${r1(-18 * m)} 0,${r1(-25 * m)}M0,${r1(-14 * m)}q${r1(5 * m)},${r1(-1 * m)} ${r1(6 * m)},${r1(-6 * m)}`, klemme(m, 1.6, 4)) + form(`M${r1(-6 * m)},${r1(-10 * m)}H${r1(6 * m)}L${r1(4.5 * m)},0H${r1(-4.5 * m)}Z`, WEISS, klemme(1.2 * m, 1.8, 5)) + (i % 3 === 0 ? [0, 1, 2, 3, 4].map(j => ring(5 * m * Math.cos(j * PI2 / 5 - 1.57), -28 * m + 5 * m * Math.sin(j * PI2 / 5 - 1.57), 3.6 * m, WEISS, klemme(m, 1.6, 4))).join("") + ring(0, -28 * m, 2.8 * m, INK, 1) : i % 3 === 1 ? form(`M${r1(-6 * m)},${r1(-34 * m)}l${r1(3 * m)},${r1(4 * m)}l${r1(3 * m)},${r1(-5 * m)}l${r1(3 * m)},${r1(5 * m)}l${r1(3 * m)},${r1(-4 * m)}Q${r1(7 * m)},${r1(-23 * m)} 0,${r1(-23 * m)}Q${r1(-7 * m)},${r1(-23 * m)} ${r1(-6 * m)},${r1(-34 * m)}Z`, WEISS, klemme(1.1 * m, 1.8, 4.5)) : ring(0, -28 * m, 6 * m, WEISS, klemme(1.1 * m, 1.8, 4.5)) + ring(0, -28 * m, 2.6 * m, INK, 1)));
  const halme = (() => { const l = []; for (let i = 0; i < 70; i++) l.push([-420 + 840 * zufall(i * 3 + 1), -120 + 1200 * zufall(i * 7 + 2)]); return l.filter(([x, z]) => Math.abs(((x + 470) % DX) - DX / 2 + 0) > 0); })();
  return RAUM.film("p124w", 268, function (f, R, D, S) {
    Q = 1; const brumm = f < 262 ? 0.35 * Math.sin(f * 2.3) : 0, ruck = f >= STOSS ? feder(f - STOSS, 2.2, 1, 6) : 0;
    const K = auge(blicke(rb(f, [[0, [-330, 330, -430]], [40, [-190, 250, -160]], [82, [-60, 142, 100]], [106, [-34, 116, 222]], [126, [-24, 92, 226]], [200, [-24, 86, 226]], [262, [-16, 82, 230]]]), rb(f, [[0, [0, 0, 330]], [40, [-10, 20, 380]], [82, [0, 44, 400]], [116, [-4, 46, 400]], [200, [-10, 47, 400]], [262, [-10, 42, 400]]])), { F: 900, mass: 4 }), P = (x, y, z) => K.p([x, y, z]);
    const boden = fest(S, "b", w => { w.flaeche(RAND.map(([x, z]) => [x, 0, z]), { fuell: WEISS, w: 5, rang: 1 }); });
    const w = fest(S, "w", w => { for (let r = 0; r < 6; r++) for (let c = -3; c <= 3; c++) { const x = c * DX, z = r * DZ; if (x === 0 && z === ZS) continue; schrank(w, x, z); w.ding([x + (c % 2 ? 3 : -3), 0, z - 36], K => { const o = [x + (c % 2 ? 3 : -3), 0, z - 36]; if (K.tief(o) < 25) return ""; const [X, Y, m] = K.p(o); return blume(X, Y, m, 0, Math.abs(r * 5 + c)); }); } w.quader([43, 50], [0, 58], [392, 399], { w: 4 }).quader([38, 55], [40, 62], [388, 392], { w: 4, deko: { v: [feld(5, 9, 3, 3, INK, 1.5), feld(9.5, 9, 3, 3, INK, 1.5)] } }); });
    let s = boden.malen(K); for (const [x, z] of halme) { const o = [x, 0, z]; if (K.tief(o) < 30) continue; const [X, Y, m] = P(...o); if (X < -30 || X > W + 30 || Y > H + 40) continue; s += strich(`M${r1(X - 3 * m)},${r1(Y - 5 * m)}L${r1(X)},${r1(Y)}L${r1(X + 1 * m)},${r1(Y - 7 * m)}M${r1(X)},${r1(Y)}L${r1(X + 4 * m)},${r1(Y - 4 * m)}`, klemme(0.8 * m, 1.4, 3.5)); }
    /* der eine, der noch am Strom hängt: zittert, Leuchte grün, eine Lade fährt aus */
    const aus = 21 * haus(lin(f, STOSS, 5)) * (1 - sanft(lin(f, STOSS + 20, 12))), mehr = [], leuchtet = f % 40 < 30;
    const eigen = RAUM.fest({}, "x", W3 => { const x = brumm + 0, zz = ZS - ruck; const deko = [0, 1, 2, 3].flatMap(i => i === 1 && aus > 0.5 ? [feld(4, 26.5, 36, 18, INK, 3.5)] : lade(5 + i * 21.5, 18)); deko.push(feld(33, 84.5, 6, 6, f < 2 || leuchtet || true ? GRUEN : WEISS, 2.6)); schrank(W3, x, zz, { deko: deko.slice() }); if (aus > 0.5) W3.quader([x - 18, x + 18], [26.5, 44.5], [zz - 20 - aus, zz - 20], { w: 4.5, ohne: "uh", seite: { o: INK }, deko: { v: [feld(11, 10, 14, 4.5, INK, 2), feld(11, 3.6, 14, 5, WEISS, 2.2)] } }); });
    mehr.push([[0, 1, ZS - 10], k => eigen.malen(k)]);
    mehr.push([[34, 1, 391], k => k.linie([[22, 10, 396], [27, 4, 394], [30, 0.5, 384], [35, 0.5, 372], [42, 0.5, 372], [47, 2, 380], [48, 16, 385], [47, 40, 388], [46, 50, 388]], 9)]);
    /* Brummen: kleine Bögen links und rechts über dem Schrank */
    if (f > 70) for (let i = 0; i < 2; i++) for (const q of [-1, 1]) { const n = (f + i * 11) % 22, [X, Y, m] = P(q * 25, 76, ZS - 18), r = (4 + 0.5 * n) * m, a = q < 0 ? Math.PI : 0; if (n > 1 && n < 18) s += ""; mehr.push([[q * 30, 76, ZS - 21], () => n > 17 ? "" : strich(`M${r1(X + r * Math.cos(a - 0.5))},${r1(Y + r * Math.sin(a - 0.5))}A${r1(r)},${r1(r)} 0 0 1 ${r1(X + r * Math.cos(a + 0.5))},${r1(Y + r * Math.sin(a + 0.5))}`, 4)]); }
    /* die Figur bringt die letzte Blume */
    const steht = sanft(lin(f, LEGT[0], 9)) * (1 - sanft(lin(f, LEGT[1], 9))), TOPF = [-6, 0, 362], hit = f >= STOSS + 2 ? lin(f, STOSS + 2, 9) : 0, kopf = 92 * (hit < 1 ? hit * hit : 1) + (hit >= 1 ? feder(f - STOSS - 11, 9, 0.8, 4) : 0);
    if (f >= KOMMT) {
      let a = { wer: "locken-kurz", lid: MENSCH.lid(f, 4), ...miene(f, [[0, "ruhig"], [STILL - 6, "ernst"], [HORCHT + 2, "ratlos"], [STOSS + 1, "staunt"], [246, "ratlos"]]) };
      if (f < DA) { const g_ = geht(f, { von: [-270, 0, FZ], bis: [FX, 0, FZ], ab: KOMMT, takt: (DA - KOMMT) / 11, schritt: 21 }); a = { ...a, ...g_ }; a.arme = [{ zu: [g_.ort[0] + 19, 40, FZ - 6], hand: "faust", lage: "vorn", haelt: true }, a.arme[1]]; }
      else {
        const horcht = sanft(lin(f, HORCHT, 9)) * (1 - sanft(lin(f, STOSS, 4))), zur = sanft(lin(f, STOSS, 7)), x = FX - 13 * zur, b = 0.78 * steht + 0.3 * horcht, still = sanft(lin(f, STILL - 5, 8)) * (1 - sanft(lin(f, HORCHT - 5, 8)));
        a = { ...a, ort: [x, 0, FZ], blick: 90 - 20 * horcht, ...(b > 0.01 ? MENSCH.beuge(b, 0.75) : {}) }; delete a.beine;
        const haelt = f < LEGT[0] + 11; a.arme = [haelt ? { von: { zu: [FX + 19, 40, FZ - 6], hand: "faust" }, nach: { zu: [TOPF[0] - 6, 13, TOPF[2] - 4], hand: "faust" }, t: steht, hand: "faust", lage: "vorn", haelt: true } : still > 0 ? { von: {}, nach: { zu: [x + 13, 36, FZ - 5], hand: "faust" }, t: still, hand: "faust", lage: "vorn" } : { von: {}, nach: { zu: [TOPF[0] - 6, 13, TOPF[2] - 4], hand: "faust" }, t: steht, hand: steht > 0.6 ? "offen" : "locker", lage: "vorn" }, still > 0 ? { von: {}, nach: { zu: [x + 14, 34, FZ + 5], hand: "faust" }, t: still, hand: "faust" } : f > STOSS ? { von: {}, nach: { winkel: [62, 50], hand: "offen" }, t: zur * (1 - sanft(lin(f, 240, 9))), hand: "offen" } : {}];
        if (still > 0.5) { a.augen = "zu"; a.kopf = { ...(a.kopf || {}), neig: 10 * still }; }
        if (horcht > 0) a.kopf = { neig: 8 * horcht, dy: 0 };
      }
      if (f < LEGT[0] + 10) a.ding = (H_, g) => blume(H_.haende[0][0] + 5 * g, H_.haende[0][1] + 6 * g, g, 0, 0);
      mehr.push([[a.ort[0], 14, a.ort[2]], k => mensch(k, a.ort, a)]);
      if (f >= LEGT[0] + 10) mehr.push([TOPF, k => { const o = [TOPF[0] - 3 * hit, 0, TOPF[2] - 14 * hit], [X, Y, m] = k.p(o); return blume(X, Y, m, -kopf, 0) + (hit >= 1 ? schlag(f - STOSS - 11, X - 14 * m, Y - 4 * m, 14 * m, 5, 3.3, 6, 9 * m, 5) : ""); }]);
    }
    s += w.malen(K, mehr);
    return s;
  });
})();
/* ---- 1243 Umzugsaufkleber --------------------------------------------------------- */
const p124umzug = (() => {
  const G = 4.2, YF = 800, BB = 210, BH = 164, HAUS = [0, 1060, 2120], ORTE = [560, 1290, 2450], KLEBT = [10, 112, 206], HEBT = [22, 140], GEHT = [36, 150], KOMMT = [92, 192], AB = [102, 200], AUGEN = 231, ZU = 254;
  const BART = f => f < 128 ? "vollbart" : "langer-bart";
  /* fünf alte Aufkleber, der jeweils neue ist grün; danach verblasst er zu Weiß */
  const PL = [[-62, -118, -8, 0], [48, -128, 6, 1], [-20, -84, 11, 2], [-70, -40, 5, 3], [62, -70, -10, 0], [6, -34, -5, 1], [66, -24, 8, 2]];
  const zeichen = [strich("M-16,5H10M2,-4L12,5L2,14", 4), strich("M-15,12V-3L0,-14L15,-3V12Z", 3.5), strich("M-16,-8H16M-16,0H8M-16,8H12", 3.5), ring(-9, 9, 5, INK, 1) + ring(10, 9, 5, INK, 1) + strich("M-18,4V-10H4V4M4,-4H14L18,4", 3.5)];
  const kleber = (i, neu, n) => { const [x, y, w, z] = PL[i], q = 1 + 0.25 * Math.exp(-n / 1.5); return gedreht(x, y, w, `<g transform="scale(${r1(q * 100) / 100})">` + kiste(-29, -20, 58, 40, neu ? GRUEN : WEISS, 4) + zeichen[z] + "</g>"); };
  const karton = (n, neu, seit, auf = 0, blick = 0, lid = 0) => { let t = "";
    if (auf > 0.02) { const h = 46 * auf; t += form(`M${-BB / 2 + 8},${-BH}L${-BB / 2 + 2},${r1(-BH - h)}H${BB / 2 - 2}L${BB / 2 - 8},${-BH}Z`, INK, 5); if (auf > 0.5) for (const q of [-1, 1]) t += lid ? strich(`M${q * 24 - 14},${-BH - 20}h28`, 4, WEISS) : ring(q * 24, -BH - 20, 15 * auf, WEISS, 3) + ring(q * 24 + 7 * blick, -BH - 19, 6.5, INK, 1); t += form(`M${-BB / 2 - 4},${r1(-BH - h)}L${-BB / 2 + 12},${r1(-BH - h - 18)}H${BB / 2 - 12}L${BB / 2 + 4},${r1(-BH - h)}Z`, WEISS, 5) + strich(`M0,${r1(-BH - h - 18)}V${r1(-BH - h)}`, 3.5); }
    t += kiste(-BB / 2, -BH, BB, BH, WEISS, 5) + strich(`M${-BB / 2},${-BH + 15}H${BB / 2}`, 3.5) + (auf > 0.02 ? "" : strich(`M-14,${-BH}v24h28v-24`, 3.5));
    for (let i = 0; i < n; i++) t += kleber(i, neu && i === n - 1, i === n - 1 ? seit : 99); return t; };
  const haus_ = (x0, R, i, nacht) => { const b = 760; let t = kiste(x0, YF + 8, b, 900, WEISS, 5) + [150, 400, 650].map(q => kiste(x0 + q - 46, YF + 110, 92, 130, R, 5) + strich(`M${x0 + q},${YF + 110}v130`, 4)).join("");
    t += form(`M${x0 + 10},${YF}V${YF - 470}L${x0 + b / 2},${YF - 730}L${x0 + b - 10},${YF - 470}V${YF}Z`, PAPIER, 1).replace(/stroke-width="[^"]*"/, 'stroke-width="0"');
    t += strich(`M${x0 + 120},${YF}V${YF - 520}M${x0 + b - 120},${YF}V${YF - 520}M${x0 + 90},${YF - 520}H${x0 + b - 90}`, 20) + strich(`M${x0 + 120},${YF}V${YF - 520}M${x0 + b - 120},${YF}V${YF - 520}M${x0 + 90},${YF - 520}H${x0 + b - 90}`, 11, WEISS);
    t += ring(x0 + b / 2, YF - 590, 44, WEISS, 5) + (nacht === undefined ? "" : nacht ? form(`M${x0 + b / 2 + 6},${YF - 614}a24,24 0 1 0 16,36a19,19 0 0 1 -16,-36Z`, INK, 2) : ring(x0 + b / 2, YF - 590, 14, WEISS, 4) + strahlen(x0 + b / 2, YF - 590, 21, 30, 8, 4)) + strich(`M${x0 + b / 2 - 44},${YF - 590}h88`, nacht === undefined ? 4 : 0.01);
    t += strich(`M${x0 - 50},${YF - 440}L${x0 + b / 2},${YF - 750}L${x0 + b + 50},${YF - 440}`, 40) + strich(`M${x0 - 50},${YF - 440}L${x0 + b / 2},${YF - 750}L${x0 + b + 50},${YF - 440}`, 6, WEISS);
    return t + kiste(x0 - 10, YF, b + 20, 24, WEISS, 5); };
  return film("p124u", 268, function (f, R) {
    const etappe = f < 128 ? 0 : 1, geh = [lin(f, GEHT[0], KOMMT[0] - GEHT[0]), lin(f, GEHT[1], KOMMT[1] - GEHT[1])], AX = 27 * G + BB / 2 - 26;
    const p = spiel(f, { wer: BART(f), x: ORTE[0] - AX, y: YF, g: G, blick: 90, saat: 6, arme: HAENGT, ...MIENE.ruhig }, [[HEBT[0], 5, MIENE.muehe], [GEHT[0], "geh", ORTE[1] - AX, { dauer: KOMMT[0] - GEHT[0] }], [AB[0] + 6, 5, MIENE.froh], [130, 1, MIENE.ernst], [HEBT[1], 4, MIENE.muehe], [GEHT[1], "geh", ORTE[2] - AX, { dauer: KOMMT[1] - GEHT[1] }], [AB[1] + 4, 5, MIENE.ernst], [213, 4, MIENE.ruhig]]); p.arme = [...p.arme];
    /* wie hoch der Karton getragen wird */
    const hoch = etappe ? sanft(lin(f, HEBT[1], 9)) * (1 - sanft(lin(f, AB[1] - 8, 8))) : sanft(lin(f, HEBT[0], 12)) * (1 - sanft(lin(f, AB[0] - 8, 9))), fasst = etappe ? sanft(lin(f, HEBT[1] - 7, 7)) * (1 - sanft(lin(f, AB[1], 6))) : sanft(lin(f, HEBT[0] - 6, 7)) * (1 - sanft(lin(f, AB[0] + 1, 7)));
    const unter = Math.max(geh[0] > 0 && geh[0] < 1 ? 1 : 0, geh[1] > 0 && geh[1] < 1 ? 1 : 0), wipp = unter ? 7 * Math.abs(Math.sin(f * 0.42)) : 0;
    const bx = p.x + AX, imGehen = (geh[0] > 0 && geh[0] < 1) || (geh[1] > 0 && geh[1] < 1), kx = imGehen ? bx : f <= GEHT[0] ? ORTE[0] : f <= GEHT[1] ? ORTE[1] : ORTE[2], luecke = [820 + 90, 1880 + 90].findIndex(x => p.x + 40 > x - 150 && p.x < x + 210), durch = luecke < 0 ? 0 : 22 * Math.sin(Math.PI * klemme((p.x + 60 - (luecke ? 1820 : 760)) / 360));
    const ky = YF - 27 * G * hoch - wipp + durch;
    const [cx, cy, k] = lauf(f, [[0, [ORTE[0] + 10, 690, 2.7]], [20, [ORTE[0] - 10, 680, 2.5]], [46, [ORTE[0] + 30, 560, 1.2]], [88, [ORTE[1] - 60, 560, 1.2]], [108, [ORTE[1] - 30, 620, 1.7]], [140, [ORTE[1] - 30, 610, 1.6]], [156, [ORTE[1] + 160, 560, 1.15]], [190, [ORTE[2] - 40, 570, 1.25]], [206, [ORTE[2] - 10, 640, 1.8]], [232, [ORTE[2] + 10, 660, 2.4]], [262, [ORTE[2] + 10, 656, 2.5]]]); sicht(k);
    let s = ""; for (const [x, y, b, i] of [[910, 330, 170, 0], [960, 1000, 260, 1], [1960, 260, 190, 1], [2010, 980, 240, 0], [-140, 420, 180, 0], [3010, 400, 200, 1]]) s += NATUR.wolke(x, y, b, { form: i, strich: 5 * Q });
    const n_ = f >= 116 && f < 140 ? Math.floor((f - 116) / 6) % 2 : undefined; HAUS.forEach((x, i) => { s += haus_(x, R, i, i === 1 ? n_ : undefined); });
    /* Bretter zwischen den Dachböden biegen sich unter der Last */
    [[760, 0], [1820, 1]].forEach(([x, i]) => { const d = luecke === i ? durch : 0; const br = `M${x - 26},${YF - 8}Q${x + 150},${r1(YF - 8 + 2 * d)} ${x + 326},${YF - 8}`; s += strich(br, 20) + strich(br, 10, WEISS); });
    /* was sonst noch steht: im letzten Haus stapelt es sich */
    const andere = (x, y, w, m, i) => gedreht(x, y, w, `<g transform="scale(${m})">` + kiste(-BB / 2, -BH, BB, BH, WEISS, 5) + strich(`M${-BB / 2},${-BH + 15}H${BB / 2}M-14,${-BH}v24h28v-24`, 3.5) + [0, 1, 2, 3, 4].map(j => { const a = PL[(j + i) % 7]; return gedreht(a[0], a[1], a[2] + i * 5, kiste(-29, -20, 58, 40, WEISS, 4) + zeichen[(j + i) % 4]); }).join("") + "</g>");
    s += andere(270, YF, 0, 0.9, 1) + andere(262, YF - 148, 3, 0.7, 3); s += andere(1650, YF, 0, 0.8, 2) + andere(1180 - 40 + 480, YF - 131, -3, 0.6, 5).replace(/^/, "");
    s += andere(2676, YF, 0, 1, 3) + andere(2664, YF - 164, -2, 0.86, 1) + andere(2690, YF - 306, 3, 0.7, 4) + andere(2210, YF, 0, 0.7, 6);
    /* Spinnweben im Zeitraffer */
    if (f >= 118 && f < 144) { const u = lin(f, 118, 14), x = ORTE[1] + BB / 2, y = YF - BH; s += strich(`M${x},${y}L${r1(x + 70 * u)},${r1(y - 60 * u)}M${x},${y + 60}L${r1(x + 90 * u)},${r1(y - 30 * u)}M${x},${y + 120}L${r1(x + 120 * u)},${y}` + (u > 0.6 ? `M${x + 28},${y - 24}q-2,30 8,54q10,18 24,30M${x + 52},${y - 44}q0,34 12,56q10,16 22,26` : ""), 2.6); }
    /* der Karton mit seinen Aufklebern */
    const zahl_ = f < KLEBT[0] ? 4 : f < KLEBT[1] ? 5 : f < KLEBT[2] ? 6 : 7, seit = f - KLEBT[zahl_ - 5 < 0 ? 0 : zahl_ - 5], auf = sanft(lin(f, AUGEN, 8)) * (1 - haus(lin(f, ZU, 4))) + (f >= ZU + 4 ? 0 : 0), blick = f < AUGEN + 9 ? 0 : f < AUGEN + 16 ? -1 : f < AUGEN + 24 ? 1 : -0.7, lid = f >= AUGEN + 16 && f < AUGEN + 18;
    const box = gedreht(kx, ky, imGehen ? 2.2 * Math.sin(f * 0.42) : 0, karton(zahl_, f >= KLEBT[0], seit < 0 ? 99 : seit, auf, blick, lid));
    if (fasst > 0) { Object.assign(p, imGehen ? {} : MENSCH.beuge(0.75 * fasst * (1 - hoch), 0.8)); if (hoch > 0.6) p.lehne = -5; const y0 = ky - 34, zu = [kx - BB / 2 + 6, y0]; p.arme = [0, 1].map(j => ({ von: {}, nach: { zu: [zu[0] + (j ? 60 : 4), y0 - (j ? 20 : 0)], hand: "faust" }, t: fasst, hand: "faust", lage: j ? "hinten" : "vorn", haelt: !j })); }
    /* der neue Aufkleber: Hand holt aus und klebt */
    KLEBT.forEach((a, i) => { const v = f - a; if (v < -9 || v > 9 || (i === 0 && f < 1)) return; const q = PL[4 + i], u = v < 0 ? sanft(lin(v, -9, 9)) : 1 - sanft(lin(v, 1, 8)), ziel = [ORTE[i] + q[0] - 30, YF + q[1] + 4], z = [mische(p.x + 22 * G, ziel[0], u), mische(YF - 58 * G, ziel[1], u)]; const nah = ORTE[i]; Object.assign(p, MENSCH.beuge(0.62 * (v < 0 ? sanft(lin(v, -9, 6)) : u), 0.75)); p.arme[0] = { von: {}, nach: { zu: z, hand: "faust" }, t: v < 0 ? sanft(lin(v, -9, 5)) : u, hand: v < 0 ? "faust" : "offen", lage: "vorn", haelt: true }; if (v < 0) { const h = stelle({ ...p, ding: "@@" }).haende[0]; p.neu = gedreht(h[0] + 28, h[1] - 4, -14 * (1 - u) + q[2], kiste(-29, -20, 58, 40, GRUEN, 4) + zeichen[q[3]]); } });
    if (f >= 217) { const g_ = MENSCH.gang(f, { von: [ORTE[2] - AX, YF], bis: [ORTE[2] - AX - 420, YF], ab: 217, g: G, takt: 28 / 5, schritt: 20, blick: 270 }); if (f < 245) Object.assign(p, MENSCH.antritt(p, g_, f - 217)); else p.x = -999; }
    /* im Profil hält die vordere Hand, die hintere liegt hinter dem Karton */
    s += fasst > 0.4 ? stelle({ ...p, ding: box }).svg : box + stelle(p).svg; if (p.neu) s += p.neu;
    KLEBT.forEach((a, i) => { const q = PL[4 + i]; s += schlag(f - a, ORTE[i] + q[0], YF + q[1], 46, 9, 0.2, 6.3, 26, 6); });
    s += staub(f - AB[0] - 1, ORTE[1], YF, 1, 7, 14) + staub(f - AB[1], ORTE[2], YF, 1.2, 8, 14) + schlag(f - ZU - 4, ORTE[2], YF - BH - 8, 80, 6, 3.5, 5.9, 26, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1244 Wohnen im Möbelladen ------------------------------------------------------ */
const p124laden = (() => {
  const G = 4, YF = 860, SITZ = YF - 72, STOSS = [14, 25], TRAGT = [38, 84], KLICK1 = 90, KLICK2 = 118, CUT = 134, SX0 = 420, SX1 = 1560, SX2 = 1800, KOMMT = 150, ZEIGT = 178, SCHAUT = 192, LOEFFEL = 226;
  const nase = (x, y, q = 1) => form(`M${x},${y - 9}h9a14,14 0 1 1 0,18h-9Z`, WEISS, 4.5), buchse = (x, y) => form(`M${x},${y - 9}h9a14,14 0 1 1 0,18h-9Z`, INK, 2);
  /* Preisschild am Faden; das eine grüne hängt zuletzt an ihr */
  const schild = (x, y, w, gr, m = 1) => gedreht(x, y, w, `<g transform="scale(${m})">` + strich("M0,0V20", 3) + form("M-12,20H12L20,32V74H-20V32Z", gr ? GRUEN : WEISS, 4) + ring(0, 33, 4, gr ? WEISS : INK, 2) + strich("M-10,50h20M-10,62h12", 3.5) + "</g>");
  const stuhl_ = (x, w = 0, y = SITZ, pend = 0) => gedreht(x, y, w, stuhl(0, 0, YF - SITZ, G, 1) + nase(13 * G + 6, 6) + strich(`M${-13 * G - 20},${-22 * G}h14`, 3) + schild(-13 * G - 14, -22 * G, pend, false, 0.8));
  const tisch = (x, y = 0, pend = 0) => bei(x, y, strich(`M36,${SITZ - 44}V${YF}M264,${SITZ - 44}V${YF}`, 13) + strich(`M36,${SITZ - 44}V${YF}M264,${SITZ - 44}V${YF}`, 5, WEISS) + kiste(0, SITZ - 62, 300, 22, WEISS, 5) + kiste(-2, SITZ - 12, 46, 36, WEISS, 5) + buchse(-2, SITZ + 6) + kiste(256, SITZ - 12, 44, 36, WEISS, 5) + nase(300, SITZ + 6) + strich(`M44,${SITZ + 6}H256`, 9) + strich(`M44,${SITZ + 6}H256`, 2, WEISS) + schild(150, SITZ - 40, pend, false, 0.8));
  const markise = (x0, x1, y, h) => { const n = 8, b = (x1 - x0) / n; return Array.from({ length: n }, (_, i) => form(`M${r1(x0 + i * b + (4 - i) * 6)},${y}h${r1(b - 6)}L${r1(x0 + (i + 1) * b)},${y + h}a${r1(b / 2)},20 0 0 1 ${r1(-b)},0Z`, i % 2 ? WEISS : INK, 5)).join(""); };
  const lampe = (x, y0, y) => strich(`M${x},${y0}V${y}`, 4) + form(`M${x - 58},${y + 52}L${x - 22},${y}H${x + 22}L${x + 58},${y + 52}Z`, INK, 5);
  return film("p124m", 268, function (f, R) {
    let s = "";
    if (f < CUT) {
      const u1 = sanft(lin(f, TRAGT[0], TRAGT[1] - TRAGT[0])), zu1 = haus(lin(f, TRAGT[1] - 1, 6)), zu2 = sanft(lin(f, 98, KLICK2 - 98));
      const T0 = SX1 + 13 * G + 8, T1 = SX2 + 13 * G + 8, tx = mische(T0, T1, zu2), stoesse = STOSS.reduce((a, t) => a + (f >= t ? -44 * Math.sin(Math.PI * lin(f, t, 11)) : 0), 0), an = STOSS.reduce((a, t) => a + 26 * sanft(lin(f, t - 7, 7)) * (1 - sanft(lin(f, t, 6))), 0);
      const [cx, cy, k] = lauf(f, [[0, [490, 660, 1.7]], [32, [480, 650, 1.62]], [60, [1000, 620, 1.2]], [92, [1660, 680, 1.75]], [120, [1860, 670, 1.65]], [CUT, [1850, 660, 1.6]]]); sicht(k);
      s += steg(60, 2360, YF - 60, YF + 66, 60, 26) + NATUR.wolke(960, 240, 220, { form: 1, strich: 5 * Q });
      /* daheim: runder Tisch ohne Buchse; im Laden: Zimmer, das genau eine Buchse hat */
      s += kiste(110, 220, 720, YF - 270, PAPIER, 5) + kiste(96, 196, 748, 26, INK, 5) + strich(`M110,${YF - 90}H830`, 3.5) + kiste(170, 330, 120, 110, WEISS, 5) + strich("M230,330v110M170,385h120", 4) + kiste(640, 330, 130, 100, WEISS, 5) + form("M650,420L690,370L716,398L734,380L760,420Z", R, 3);
      s += form(`M596,${YF}H704L672,${YF - 22}V${SITZ - 34}H628V${YF - 22}Z`, WEISS, 5) + kiste(546, SITZ - 58, 208, 24, WEISS, 5) + form(`M610,${SITZ - 58}v-30q0,-12 14,-12h28q14,0 14,12v30Z`, WEISS, 4.5) + strich(`M632,${SITZ - 100}q-14,-30 -4,-46M646,${SITZ - 100}q14,-30 4,-52`, 3.5);
      const LX = 1290; s += kiste(LX, 190, 880, YF - 240, PAPIER, 5) + markise(LX - 50, LX + 930, 150, 96) + strich(`M${LX},${YF - 90}H${LX + 880}`, 3.5) + lampe(1960, 246, 330) + kiste(1420, 390, 130, 110, WEISS, 5) + strich("M1420,390l65,-40l65,40", 3) + form("M1432,490L1470,430L1500,462L1518,440L1540,490Z", R, 3) + schild(1486, 500, 0, false, 0.8);
      s += kiste(T1 + 300, 246, 42, YF - 296, WEISS, 5) + buchse(T1 + 300, SITZ + 6) + strich(`M${T1 + 321},300v90M${T1 + 321},440v120`, 3);
      s += tisch(tx, f >= KLICK1 && f < KLICK1 + 8 ? -5 * Math.abs(Math.sin((f - KLICK1) * 0.8)) : 0, 9 * Math.sin((f - KLICK1) * 0.5) * (f > KLICK1 ? Math.exp(-(f - KLICK1) / 14) : 0) + 6 * zu2 * Math.sin(f * 0.6));
      const hebt = sanft(lin(f, 32, 8)) * (1 - sanft(lin(f, TRAGT[1] - 8, 8))), weit = 128;
      let p = spiel(f, { wer: "bob-mit-pony", x: SX0 - weit, y: YF, g: G, blick: 90, saat: 2, arme: HAENGT, ...MIENE.froh }, [[STOSS[0], 3, MIENE.staunt], [STOSS[1] - 6, 4, MIENE.muehe], [STOSS[1] + 4, 4, MIENE.ratlos], [TRAGT[0], "geh", [[900, YF + 34], [SX1 - weit - 40, YF + 6]], { dauer: TRAGT[1] - TRAGT[0] }], [KLICK1 + 1, 4, { ...MIENE.froh }], [97, "geh", [SX2 - weit, YF + 6], { dauer: KLICK2 - 97 }], [KLICK2 + 1, 5, { ...MIENE.froh, augen: "froh", mund: "lachen" }]]);
      const sx = f < TRAGT[0] ? SX0 + an + stoesse * 0.5 : f < TRAGT[1] ? p.x + weit : f < KLICK1 ? mische(p.x + weit, SX1, haus(lin(f, TRAGT[1], 5))) : tx - 13 * G - 8, sy = SITZ - 26 * G * hebt * 0.9 + (f >= TRAGT[0] && f < TRAGT[1] ? 5 * Math.sin(f * 0.8) : 0), sw = stoesse * 0.22 - 10 * hebt;
      if (f < TRAGT[0]) p.lehne = 0.2 * an; const los = f > KLICK2 + 2 ? sanft(lin(f, KLICK2 + 2, 7)) : 0; p.arme = [0, 1].map(j => ({ von: { zu: [sx - 13 * G - 2 + (j ? 4 : -2), sy - 27 * G + j * 6], hand: "faust" }, nach: {}, t: los, hand: "faust", lage: j ? undefined : "vorn", haelt: true }));
      s += stuhl_(sx, sw, sy, 12 * Math.sin(f * 0.6) * (hebt + (f < 34 ? 0.5 : 0))) + stelle(p).svg;
      STOSS.forEach(t => { s += schlag(f - t, 566, SITZ, 34, 6, -1.2, 1.2, 26, 6); }); s += schlag(f - KLICK1, SX1 + 74, SITZ + 6, 40, 9, 0, PI2, 30, 6) + schlag(f - KLICK2, T1 + 300, SITZ + 6, 44, 9, 0, PI2, 32, 6);
      return kamera(cx, cy, k, s);
    }
    /* abends vor dem Schaufenster */
    const [cx, cy, k] = lauf(f, [[CUT, [960, 560, 1]], [170, [950, 570, 1.08]], [190, [800, 590, 1.6]], [214, [800, 590, 1.75]], [236, [900, 590, 1.3]], [262, [900, 588, 1.32]]]); sicht(k);
    s += NATUR.wolke(150, 170, 200, { form: 0, strich: 5 * Q }) + form("M1764,96a52,52 0 1 0 34,84a42,42 0 0 1 -34,-84Z", WEISS, 5) + [[330, 90], [1640, 230], [1850, 330], [90, 360]].map(([x, y]) => strich(`M${x - 9},${y}h18M${x},${y - 9}v18`, 3.5)).join("");
    s += steg(-60, 1980, YF + 8, YF + 150, 60, 26) + kiste(260, 120, 1400, YF - 104, WEISS, 5) + kiste(236, 92, 1448, 30, INK, 5);
    const F0 = 340, F1 = 1330, OB = 260, UN = 790; s += kiste(F0, OB, F1 - F0, UN - OB, R, 5) + form(`M790,330L${F0 + 250},${UN}H1190L910,330Z`, PAPIER, 0.01).replace(/stroke-width="[^"]*"/, 'stroke-width="0"') + kiste(1400, 330, 190, YF - 322, WEISS, 5) + kiste(1424, 356, 142, 300, R, 4) + strich("M1420,720h34", 9) + kiste(1452, 420, 86, 50, WEISS, 4) + strich("M1495,356V420", 3) + ring(1495, 446, 9, INK, 1);
    const cl = "p124mc"; let i_ = bei(0, UN - YF - 6, kiste(400, 440, 130, 110, WEISS, 5) + form("M412,540L450,480L480,512L498,490L520,540Z", R, 3) + schild(466, 550, 0, false, 0.8) + kiste(1180, 560, 116, 306, WEISS, 5) + strich("M1180,660h116M1180,760h116", 4) + kiste(1192, 596, 18, 64, INK, 3) + kiste(1212, 606, 16, 54, WEISS, 3) + kiste(1236, 588, 22, 72, WEISS, 3) + schild(1240, 672, 0, false, 0.8));
    const Y1 = UN - 6, D = Y1 - YF, CH = 770; i_ += bei(0, D, stuhl_(CH, 0, SITZ, 0) + tisch(CH + 13 * G + 8, 0, 0));
    /* sie isst Suppe, an ihrem Kopf hängt inzwischen auch ein Schild */
    const loeffelt = f < SCHAUT - 6 || f > LOEFFEL + 4, L = (f - CUT) % 30, hebtL = loeffelt ? sanft(lin(L, 4, 9)) * (1 - sanft(lin(L, 20, 8))) : 0, schaut = sanft(lin(f, SCHAUT, 8)) * (1 - sanft(lin(f, LOEFFEL - 8, 8))), TT = SITZ + D - 62;
    const q = { wer: "bob-mit-pony", ...sitzt(CH - 6, SITZ + D, Y1, G, 90, 17), lid: MENSCH.lid(f, 2), augen: hebtL > 0.8 ? "zu" : "punkt", mund: "laecheln", ...(f >= SCHAUT && f < LOEFFEL - 6 ? { augen: "gross", brauen: "hoch", mund: "klein", seh: [0.8, -0.2] } : f >= LOEFFEL - 6 ? { brauen: "skeptisch", mund: f > LOEFFEL + 6 ? "ruhig" : "gerade", seh: [0.7, 0.5] } : {}) };
    const kopfX = CH - 6, kopfY = SITZ + D - 57 * G, schuessel = [CH + 118, TT], mundP = [kopfX + 15 * G, kopfY + 13 * G], hand = [mische(schuessel[0] - 26, mundP[0] + 16, hebtL), mische(schuessel[1] - 56, mundP[1] + 14, hebtL)];
    const tagHand = [kopfX + 25 * G, kopfY - 6 * G]; q.arme = [{ von: { zu: hand, hand: "faust" }, nach: { zu: tagHand, hand: "faust" }, t: schaut, hand: "faust", lage: "vorn", haelt: true }, { zu: [CH + 84, TT - 4], hand: "locker" }];
    const h = stelle({ ...q, ding: "@@" }).haende[0]; q.ding = schaut > 0.3 ? "" : gedreht(h[0], h[1], mische(64, 8, hebtL), strich("M0,-6V34", 5) + `<ellipse cx="0" cy="42" rx="9" ry="12" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(4 * Q)}"/>`);
    q.vorn = strich(`M${r1(h[0] - 24)},${r1(h[1] - 5)}q4,14 14,17`, 4) + schild(h[0] - 14, h[1] + 8, mische(6 * Math.sin(f * 0.21), 4 * Math.sin(f * 0.3), schaut), true, 0.95); i_ += stelle(q).svg + form(`M${schuessel[0] - 38},${TT - 26}H${schuessel[0] + 38}Q${schuessel[0] + 30},${TT} ${schuessel[0] + 14},${TT}H${schuessel[0] - 14}Q${schuessel[0] - 30},${TT} ${schuessel[0] - 38},${TT - 26}Z`, WEISS, 5) + [0, 1].map(j => { const n = (f + j * 15) % 30, x = schuessel[0] - 8 + j * 18; return n > 24 ? "" : strich(`M${x},${r1(TT - 36 - n)}q-7,-9 0,-17t0,-15`, 3); }).join("") + lampe(850, 230, 290);
    s += `<clipPath id="${cl}"><rect x="${F0}" y="${OB}" width="${F1 - F0}" height="${UN - OB}"/></clipPath><g clip-path="url(#${cl})">${i_}</g>` + kiste(F0, OB, F1 - F0, UN - OB, "none", 7) + kiste(F0 - 24, UN, F1 - F0 + 48, 22, WEISS, 5) + strich("M1226,300L1150,430M1270,320L1180,480", 4) + markise(F0 - 50, F1 + 50, 176, 92);
    /* draußen bleibt jemand stehen und sucht sich etwas aus */
    const p = spiel(f, { wer: "baskenmuetze", x: 60, y: YF + 92, g: G * 1.12, blick: 90, saat: 8, arme: HAENGT, ...MIENE.ruhig }, [[CUT + 2, "geh", 480, { dauer: 40 }], [ZEIGT - 4, 6, { ...MIENE.froh, seh: [0.8, -0.3] }], [LOEFFEL + 6, 8, { blick: 60 }]]); p.arme = [...p.arme];
    const z = sanft(lin(f, ZEIGT, 7)) * (1 - sanft(lin(f, LOEFFEL + 2, 8))); if (z > 0) p.arme[0] = { von: {}, nach: { zu: [p.x + 31 * G, YF + 92 - 72 * G], hand: "zeigen" }, t: z, hand: z > 0.4 ? "zeigen" : "locker", lage: "vorn" };
    const b = sanft(lin(f, LOEFFEL + 12, 9)); if (b > 0) { p.arme[0] = { von: {}, nach: { zu: [p.x + 15 * G, YF + 92 - 42 * G], hand: "faust" }, t: b, hand: "faust", lage: "vorn", haelt: true }; const hb = stelle({ ...p, ding: "@@" }).haende[0]; p.ding = gedreht(hb[0] + 14, hb[1] - 6, -12, kiste(-30, -36, 60, 44, INK, 4) + kiste(-22, -50 - 6 * b, 44, 26, WEISS, 4) + kiste(-30, -24, 60, 32, INK, 4)); }
    s += stelle(p).svg; return kamera(cx, cy, k, s);
  });
})();
/* ---- 1245 Schuhlöffel zur Miete ----------------------------------------------------- */
const p124schuh = (() => {
  const REIN = 14, TANZ = [26, 36], ZIEHT = [48, 72], SCHWENK = 94, MUENZE = 126, FALLT = 136, NIMMT = 146, SETZT = 166, POPP = 180, WEGL = 200, ZWEI = 218, KX = 1420, YB = 860;
  /* Fuß in Socke, Spitze links; Ferse bei (0, 0) */
  /* knick beugt den Fuß im Knöchel, die Spitze zeigt nach unten: So gleitet er in den Schaft und wieder heraus */
  const bein = (lang = 900, knick = 0, zehe = 0) => {
    const a = knick * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), p = (x, y) => { const u = x + 70, v = y + 130; return `${r1(-70 + u * c - v * n)},${r1(-130 + u * n + v * c)}`; };
    return form(`M-126,-210C-132,-380 -140,-560 -134,${-lang}H-6C-2,-560 -10,-380 -14,-210Q${p(-4, -110)} ${p(4, -60)}Q${p(8, -4)} ${p(-40, -2)}Q${p(-110, -12)} ${p(-190, -3)}L${p(-330, -2)}Q${p(-392, -2)} ${p(-388, -40)}Q${p(-384, -72)} ${p(-330, -78)}Q${p(-190, -96)} -126,-210Z`, WEISS, 5.5)
      + strich("M-130,-330Q-70,-318 -10,-330M-129,-306Q-70,-294 -11,-306" + [-108, -86, -64, -42, -24].map(x => `M${x},-324v18`).join(""), 3) + strich(`M${p(-52, -72)}Q${p(-40, -84)} ${p(-28, -72)}`, 3)
      + (zehe > 0 ? `<g transform="rotate(${r1(knick)} -70 -130)">` + gedreht(-376, -40, -12 * Math.sin(zehe), form("M8,-22C-20,-26 -30,-8 -24,8C-18,20 0,20 10,14Z", WEISS, 5) + strich("M-20,-8q4,-8 12,-8", 3)) + strich("M-346,-76q2,14 -6,24", 3) + "</g>" : ""); };
  /* Schuh, Sohle auf y 0, Ferse bei x 20 */
  const schuh = (stauch = 0) => form(`M22,-26C30,-90 6,-150 14,-226Q18,-244 -4,-242L-150,-214Q-176,-206 -190,-176C-220,-128 -300,-122 -372,-96Q-424,-76 -414,-26Z`, WEISS, 6) + strich("M-150,-214Q-140,-190 -152,-176L-250,-118M-40,-228Q-70,-120 -60,-28", 4) + [0, 1, 2, 3].map(i => strich(`M${-160 - i * 27},${-186 + i * 21}l34,20`, 7)).join("") + form("M-420,-28H28V-8Q28,4 14,4H-404Q-422,4 -420,-28Z", INK, 5) + strich("M-344,-101Q-318,-70 -330,-30", 3.5) + [0, 1, 2, 3].map(i => ring(-126 - i * 27, -163 + i * 21, 4.5, INK, 0)).join("") + form("M-150,-196Q-196,-236 -206,-204Q-204,-184 -152,-194ZM-150,-196Q-120,-238 -104,-210Q-104,-190 -148,-194Z", WEISS, 4) + strich("M-408,-40H-70M-52,-40H18", 2.5).replace("/>", ` stroke-dasharray="9 7"/>`) + `<path d="M-408,-13H16" stroke="${WEISS}" stroke-width="${r1(3 * Q)}"/>` + form("M6,-238Q30,-262 24,-222L14,-214Z", WEISS, 4);
  const loeffel = () => form("M-20,-150Q-26,-60 -16,-14Q0,8 16,-14Q26,-60 20,-150L12,-250Q0,-270 -12,-250Z", GRUEN, 5) + strich("M0,-140V-40", 3.5) + ring(0, -246, 5, WEISS, 3);
  const kasten = (R, preis, klappe, n) => kiste(-150, -640, 300, 470, WEISS, 6) + kiste(-150, -640, 300, 46, INK, 6) + kiste(-26, -170, 52, 176, WEISS, 6) + kiste(-90, -6, 180, 14, INK, 5) + kiste(-122, -566, 118, 326, R, 5) + kiste(34, -566, 90, 80, WEISS, 5) + `<text x="79" y="-508" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="66" fill="${INK}">${preis}</text>` + kiste(44, -452, 70, 74, WEISS, 5) + kiste(74, -438, 9, 46, INK, 2) + ring(79, -330, 15, INK, 2) + kiste(44, -290, 70, 50, INK, 4) + strich("M54,-262h50", 4, WEISS) + [[-138, -580], [138, -580], [-138, -184], [138, -184]].map(([x, y]) => ring(x, y, 3.5, INK, 0)).join("") + strich("M-122,-214H124M-122,-202H124", 3) + (n >= 0 ? strahlen(79, -330, 24, 38, 8, 4) : "");
  return film("p124s", 268, function (f, R, S) {
    const HAND_ = (n, o) => S[n] || (S[n] = handZeichnen({ x: 0, y: 0, g: 0.42, arm: 5200, strich: 6, ...o }).ganz);
    const [cx, cy, k] = lauf(f, [[0, [800, 600, 1.35]], [40, [800, 610, 1.4]], [80, [840, 600, 1.3]], [SCHWENK, [860, 600, 1.3]], [114, [1330, 540, 1.45]], [142, [1320, 560, 1.45]], [166, [1080, 610, 1.3]], [196, [1020, 600, 1.25]], [222, [820, 560, 0.98]], [262, [800, 556, 1]]]); sicht(k);
    let s = strich(`M-400,${YB - 70}H2400`, 0.01) + form(`M-300,${YB - 84}H2100L2200,${YB + 90}H-400Z`, WEISS, 5) + kiste(-400, YB + 90, 2600, 30, WEISS, 5) + strich(`M-330,${YB - 26}H2130M-360,${YB + 34}H2165`, 2.5) + [[-60, 0], [420, 1], [700, 2], [1180, 1], [1240, 0], [1640, 2], [1800, 1]].map(([x, r]) => { const [a, b] = [[YB - 84, YB - 26], [YB - 26, YB + 34], [YB + 34, YB + 90]][r], q = y => 960 + (x - 960) * (1 + (y - YB) * 0.0004); return strich(`M${r1(q(a))},${a}L${r1(q(b))},${b}`, 2.5); }).join("");
    /* zwei Beine: rechts vorn der Schuh, um den es geht, links der andere */
    const tanz = TANZ.reduce((a, t) => a + Math.sin(Math.PI * lin(f, t, 9)), 0), zug = ZIEHT.reduce((a, t) => a + sanft(lin(f, t, 9)) * (1 - haus(lin(f, t + 12, 6))), 0), hin = sanft(lin(f, 0, REIN)), raus = f < POPP ? 0 : haus(lin(f, POPP, 12)), knick = f < POPP ? -58 * (1 - sanft(lin(f, 6, REIN - 6))) : -56 * Math.sin(Math.PI * lin(f, POPP, 13)) - 5 * raus;
    const X = 960, ansatz = sanft(lin(f, SETZT, 10)), wackel = f >= SETZT + 6 && f < POPP ? 4 * Math.sin(f * 1.4) : 0;
    const kr = -knick * Math.PI / 180, spitze = kr > 0.02 ? 318 * Math.sin(kr) + 90 * Math.cos(kr) - 118 : 0, by = YB - 10 - Math.max(470 * (1 - hin) + 330 * raus, spitze) + 10 * raus * Math.sin((f - POPP) * 0.18), bx = X + 1.5 * knick + 46 * raus + wackel, bw = 4 * (1 - hin) - 9 * tanz + 5 * raus;
    const drehp = (x, svg, w) => gedreht(x, YB, w, svg);
    const tapp2 = f >= ZWEI + 14 ? Math.abs(Math.sin((f - ZWEI - 14) * 0.42)) * (f < 256 ? 1 : 0) : 0;
    /* anderes Bein */
    s += drehp(400, bei(0, -10, bein(1100)) + schuh(), 7 * tapp2);
    const dehnt = 1 + 0.12 * zug; const sw = -9 * tanz + 5 * zug + wackel * 0.6, sx = X + 74 * zug * 0.6, kick = f >= POPP ? 5 * Math.sin((f - POPP) * 0.9) * Math.exp(-(f - POPP) / 6) : 0;
    const bs = `<g transform="translate(0 0) scale(1 ${r1(dehnt * 100) / 100})">${bein(1500, knick)}</g>`;
    s += (f < POPP ? gedreht(bx + (sx - X), by, f > REIN ? sw : bw, bs) : gedreht(bx, by, bw, bein(1500, knick, f > POPP + 9 ? (f - POPP) * 0.5 : 0))) + gedreht(sx, YB, sw + kick, schuh());
    s += schlag(f - REIN, X - 60, YB - 250, 90, 7, 3.5, 5.9, 32, 7) + schlag(f - POPP, X - 60, YB - 250, 90, 9, 3.3, 6.1, 44, 8);
    TANZ.forEach(t => { s += schlag(f - t - 9, X - 420, YB - 6, 30, 5, 2.4, 3.9, 26, 6); });
    if (zug > 0.3) s += strich(`M${sx + 60},${YB - 60}q18,-20 8,-44M${sx - 460},${YB - 60}q-18,-20 -8,-44`, 5);
    /* Kasten mit dem Löffel */
    const preis = f < ZWEI + 24 ? 2 : 4, lf = f < FALLT ? 0 : fall(f, FALLT, 7), offen = f >= MUENZE + 5, LW = [KX - 63, YB - 262];
    s += bei(KX, YB, kasten(R, preis, offen, f >= MUENZE + 4 && f < MUENZE + 16 ? 1 : -1)) + schlag(f - ZWEI - 24, KX + 79, YB - 526, 66, 9, 0, PI2, 26, 6) + schlag(f - MUENZE - 4, KX + 79, YB - 415, 54, 8, 0, PI2, 24, 6);
    /* Weg des Löffels: hinter Glas, heraus, an die Ferse, zurück an der Schnur */
    const L0 = [KX - 63, YB - 268, 0], L1 = [KX - 63, YB - 236, 0], L2 = [X + 26, YB - 74, 12], zur = haus(lin(f, WEGL, 9));
    let l = f < NIMMT + 6 ? [L0[0], mische(L0[1], L1[1], lf), 0] : null; if (!l) { const u = sanft(lin(f, NIMMT + 6, 14)), t = sanft(lin(f, SETZT, 9)); l = [mische(mische(L1[0], X + 120, u), L2[0], t), mische(mische(L1[1], YB - 250, u), L2[1] - 70, t), mische(mische(0, 20, u), 12, t)]; if (f >= SETZT + 8 && f < WEGL) l[2] += 16 * sanft(lin(f, SETZT + 9, POPP - SETZT - 9)); if (f >= POPP) { const v = sanft(lin(f, POPP + 4, 10)); l = [mische(l[0], X + 190, v), mische(l[1], YB - 330, v), l[2] - 6 * v]; } if (zur > 0) l = [mische(l[0], L0[0], zur), mische(l[1], L0[1], zur), mische(l[2], 0, zur)]; }
    const schnur = f >= FALLT ? (() => { const a = l[2] * Math.PI / 180, o = [l[0] + 252 * Math.sin(a), l[1] - 252 * Math.cos(a)]; const d = Math.hypot(o[0] - LW[0], o[1] - (YB - 560)); return strich(`M${LW[0]},${YB - 566}Q${r1((o[0] + LW[0]) / 2)},${r1((o[1] + YB - 560) / 2 + Math.max(0, 120 - d * 0.1) * (zur > 0 ? 0.2 : 1))} ${r1(o[0])},${r1(o[1])}`, 4); })() : "";
    const lo = gedreht(l[0], l[1], l[2], loeffel()); const glas = f < MUENZE + 6 || f > WEGL + 8 ? strich(`M${KX - 108},${YB - 420}l40,-70M${KX - 108},${YB - 370}l66,-116`, 4) : "";
    /* Hände: ziehen am Absatz, werfen die Münze ein, führen den Löffel */
    const handZ = () => { const u = sanft(lin(f, ZIEHT[0] - 9, 9)) * (1 - sanft(lin(f, ZIEHT[1] + 14, 9))); return u <= 0 ? "" : gedreht(mische(2100, sx + 34, u) + 26 * zug, mische(260, YB - 70, u), 0, HAND_("z", { haltung: "griff", ansicht: "ruecken", dreh: -72, links: true })); };
    const handM = () => { const u = sanft(lin(f, SCHWENK + 10, 16)) * (1 - sanft(lin(f, MUENZE + 4, 9))); if (u <= 0) return ""; const druck = 22 * sanft(lin(f, MUENZE - 4, 5)), x = mische(2300, KX + 150 - druck, u), y = mische(300, YB - 415, u); return (f < MUENZE + 2 ? `<ellipse cx="${r1(x - 52)}" cy="${r1(y)}" rx="${f > MUENZE - 3 ? 12 : 24}" ry="26" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>` + (f > MUENZE - 3 ? "" : strich(`M${r1(x - 60)},${r1(y - 8)}v16`, 4)) : "") + gedreht(x, y, 0, HAND_("m", { haltung: "stift", ansicht: "ruecken", dreh: -84, links: true, an: "mitte" })); };
    s += schnur + lo + glas;
    if (f >= NIMMT - 8 && f < WEGL + 14) { const a = l[2] * Math.PI / 180, u = sanft(lin(f, NIMMT - 8, 12)) * (1 - sanft(lin(f, WEGL - 5, 10))), q = zur > 0 || f >= WEGL ? [X + 190 + 60, YB - 330 - 190] : [l[0] + 200 * Math.sin(a), l[1] - 200 * Math.cos(a)]; s += gedreht(mische(2300, q[0] + 20, u), mische(120, q[1], u), 0, HAND_("l", { haltung: "griff", ansicht: "ruecken", dreh: -72, links: true })); }
    s += handZ() + handM();
    s += schlag(f - WEGL - 8, L0[0], YB - 420, 90, 8, 0, PI2, 28, 6);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1246 Treppe hinter dem Aufzug --------------------------------------------------- */
const p124aufzug = (() => {
  const { auge, bahn: rb, mensch, geht, fest, lin: ln, feld } = RAUM, BX = 68, HO = 132, RZ = 110, TB = 48, TZ = 168, ST = 12, SD = 22, SH = 14, HALT = 46, DRUCK = [66, 73, 80], KLAPPT = 106, LICHT = [122, 128, 134, 140, 146], GEHT = 154, KLINGT = 224;
  const oben = z => z <= TZ ? HO : HO + (z - TZ) * SH / SD, ENDZ = TZ + ST * SD, ENDY = ST * SH;
  const kabine = (F, zahl) => W3 => {
    W3.flaeche([[-BX, 0, -200], [BX, 0, -200], [BX, 0, RZ], [-BX, 0, RZ]], { fuell: F ? F : WEISS, w: 4.5, rang: 1, deko: [ln([[-BX, 0, 0], [BX, 0, 0]], 2.5), ln([[0, 0, -200], [0, 0, RZ]], 2.5)] });
    W3.flaeche([[-BX, HO, -200], [BX, HO, -200], [BX, HO, RZ], [-BX, HO, RZ]], { fuell: WEISS, w: 4.5, rang: 1, deko: [{ p: [[-34, HO, 10], [34, HO, 10], [34, HO, 80], [-34, HO, 80]], zu: true, fuell: F ? F : WEISS, w: 4 }] });
    for (const s of [-1, 1]) W3.flaeche([[s * BX, 0, -200], [s * BX, 0, RZ], [s * BX, HO, RZ], [s * BX, HO, -200]], { fuell: F ? F : PAPIER, w: 5, deko: [ln([[s * BX, 12, -200], [s * BX, 12, RZ]], 3), ln([[s * BX, 44, -200], [s * BX, 44, 96]], 9), ln([[s * BX, 0, 20], [s * BX, HO, 20]], 2.5)] });
    /* Rückwand: links und rechts der Klappe bleibt ein Streifen, rechts mit Tasten und Anzeige */
    W3.flaeche([[-BX, 0, RZ], [-TB, 0, RZ], [-TB, HO, RZ], [-BX, HO, RZ]], { fuell: F ? F : PAPIER, w: 5 });
    W3.flaeche([[TB, 0, RZ], [BX, 0, RZ], [BX, HO, RZ], [TB, HO, RZ]], { fuell: WEISS, w: 5, deko: [{ p: [[51, 92, RZ], [65, 92, RZ], [65, 112, RZ], [51, 112, RZ]], zu: true, fuell: INK, w: 3 }, ...[0, 1, 2, 3].map(i => ({ p: [[54, 40 + i * 11, RZ], [62, 40 + i * 11, RZ], [62, 48 + i * 11, RZ], [54, 48 + i * 11, RZ]], zu: true, fuell: i === 3 && zahl ? INK : WEISS, w: 3 }))] });
  };
  /* Treppenhaus: n Lampen brennen, davor liegt alles im dunklen Raster */
  const treppe = (R, D, n) => W3 => {
    const zone = i => [RZ + (ENDZ + 60 - RZ) * i / 5, RZ + (ENDZ + 60 - RZ) * (i + 1) / 5], hell = z => (z - RZ) / (ENDZ + 60 - RZ) * 5 < n, boden = z => z < TZ ? 0 : Math.min((z - TZ) / SD * SH, ENDY);
    W3.flaeche([[-TB, 0, RZ], [TB, 0, RZ], [TB, 0, TZ], [-TB, 0, TZ]], { fuell: hell(140) ? WEISS : D, w: 4, rang: 1 });
    for (let i = 0; i < ST; i++) { const z = TZ + i * SD, h = hell(z + 6); W3.flaeche([[-TB, i * SH, z], [TB, i * SH, z], [TB, (i + 1) * SH, z], [-TB, (i + 1) * SH, z]], { fuell: h ? R : INK, w: 4, innen: [0, 0, z + 50] }); W3.flaeche([[-TB, (i + 1) * SH, z], [TB, (i + 1) * SH, z], [TB, (i + 1) * SH, i === ST - 1 ? ENDZ + 60 : z + SD], [-TB, (i + 1) * SH, i === ST - 1 ? ENDZ + 60 : z + SD]], { fuell: h ? WEISS : D, w: 4, rang: 1 }); }
    for (let i = 0; i < 5; i++) { const [a, b] = zone(i), F = i < n ? PAPIER : D; for (const s of [-1, 1]) W3.flaeche([[s * TB, boden(a) - 20, a], [s * TB, boden(b) - 20, b], [s * TB, oben(b), b], [s * TB, oben(a), a]], { fuell: F, w: 4, kanten: [false, i === 4, true, i === 0], deko: [ln([[s * TB, boden(a) + 42, a], [s * TB, boden(b) + 42, b]], 7)] }); W3.flaeche([[-TB, oben(a), a], [TB, oben(a), a], [TB, oben(b), b], [-TB, oben(b), b]], { fuell: i < n ? WEISS : D, w: 4, kanten: [i === 0, true, i === 4, true] }); }
    W3.flaeche([[-TB, ENDY, ENDZ + 60], [TB, ENDY, ENDZ + 60], [TB, oben(ENDZ + 60), ENDZ + 60], [-TB, oben(ENDZ + 60), ENDZ + 60]], { fuell: n > 4 ? WEISS : D, w: 4, deko: n > 4 ? [{ p: [[-24, ENDY, ENDZ + 60], [24, ENDY, ENDZ + 60], [24, ENDY + 112, ENDZ + 60], [-24, ENDY + 112, ENDZ + 60]], zu: true, fuell: PAPIER, w: 4.5 }, { p: [[13, ENDY + 52, ENDZ + 60], [19, ENDY + 52, ENDZ + 60]], w: 6 }] : [] });
    W3.quader([-45, -23], [HO - 30, HO - 16], [TZ - 20, TZ - 16], { w: 4, seite: { v: GRUEN }, deko: { v: [ln([[11, 2.5], [11, 11.5]], 4), ln([[6.5, 7.5], [11, 11.8], [15.5, 7.5]], 4)] } });
  };
  return RAUM.film("p124a", 268, function (f, R, D, S) {
    const fahrt_ = f < HALT ? 0.5 * Math.sin(f * 1.7) : 0, ruck = f >= HALT ? feder(f - HALT, 7, 0.9, 5) : 0;
    const K = auge({ ort: rb(f, [[0, [-14, 78, -176]], [40, [-10, 76, -160]], [100, [6, 74, -150]], [160, [-6, 76, -110]], [212, [-16, 84, 2]], [262, [-14, 86, 12]]]).map((v, i) => i === 1 ? v + fahrt_ + ruck : v), dreh: rb(f, [[0, 3], [60, 3], [160, 1], [212, 2], [262, 2]]), neig: rb(f, [[0, -4], [150, -3], [212, 11], [262, 12]]) }, { F: 1120, mass: 4.6 });
    /* Licht in der Kabine: beim Halt zweimal weg, dann nur noch Notlicht, am Ende wieder da */
    const dunkel = f >= HALT + 2 && f < HALT + 7 || f >= HALT + 12 && f < KLINGT, anz = f < 14 ? 1 : f < 30 ? 2 : f < KLINGT ? 3 : 4, n = LICHT.filter(t => f >= t).length, auf = f < KLAPPT ? 0 : haus(lin(f, KLAPPT, 11)) + feder(f - KLAPPT - 11, 0.05, 0.8, 5);
    let s = ""; if (auf > 0) s += fest(S, "t" + n, treppe(R, D, n)).malen(K);
    const mehr = [];
    /* Lampen im Treppenhaus */
    if (auf > 0) LICHT.forEach((t, i) => { const z = RZ + (ENDZ + 60 - RZ) * (i + 0.5) / 5, o = [0, oben(z) - 13, z], [x, y, m] = K.p(o); s += K.linie([[0, oben(z), z], o], 3) + ring(x, y + 3 * m, 5 * m, f >= t ? WEISS : INK, klemme(m, 2, 4)) + (f >= t ? strahlen(x, y + 3 * m, 7.5 * m, 11 * m, 8, klemme(0.8 * m, 1.6, 4)) + schlag(f - t, x, y + 3 * m, 15 * m, 8, 0, PI2, 8 * m, 4) : ""); });
    /* Spinnweben und Staub */
    if (auf > 0.4) { const e = (x, y) => K.p([x, y, RZ + 6]); s += [[-1, 1], [-1, 0.62], [-1, 0.3]].length ? K.linie([[-TB, HO - 34, RZ + 8], [-TB + 40, HO, RZ + 8]], 2.5) + K.linie([[-TB, HO - 20, RZ + 8], [-TB + 24, HO, RZ + 8]], 2.5) + K.linie([[-TB, HO, RZ + 8], [-TB + 24, HO - 20, RZ + 8]], 2.5) + K.linie([[-TB, HO, RZ + 8], [-TB + 10, HO - 32, RZ + 8]], 2.5) + K.linie([[-TB, HO, RZ + 8], [-TB + 36, HO - 9, RZ + 8]], 2.5) : ""; }
    /* die Figur */
    const p0 = [2, 0, 52]; let a = { wer: "runde-brille", lid: MENSCH.lid(f, 3), ...miene(f, [[0, "ruhig"], [HALT, "staunt"], [62, "ernst"], [92, "ratlos"], [KLAPPT + 2, "staunt"]]) }, oben_ = false;
    if (f < GEHT) {
      const zurT = sanft(lin(f, 54, 9)) * (1 - sanft(lin(f, 88, 9))), um = sanft(lin(f, KLAPPT + 5, 12)), x = 2 + 22 * zurT; a = { ...a, ort: [x, 0, 52 + 22 * zurT], blick: mische(0, 128, zurT) + 180 * um };
      const dr = DRUCK.reduce((q, t) => q + Math.sin(Math.PI * lin(f, t - 3, 6)), 0); if (zurT > 0) a.arme = [{}, {}].map((_, j) => j === 1 ? { von: {}, nach: { zu: [56 + 1.5 * dr, 56, 103 + 6 * dr], hand: "zeigen" }, t: zurT, hand: "zeigen" } : {}); if (f > 95 && f < KLAPPT + 5) { const u = sanft(lin(f, 95, 6)) * (1 - sanft(lin(f, KLAPPT, 5))); a.arme = [0, 1].map(j => ({ von: {}, nach: { winkel: j ? [40, 70] : [40, 70], hand: "offen" }, t: u, hand: "offen" })); }
      if (f >= HALT && f < HALT + 10) a.huefte = [0, 6 * Math.sin(Math.PI * lin(f, HALT, 9))];
    } else {
      const L0 = TZ - 52 - 8, LS = Math.hypot(SD, SH) / SD, ges = L0 + (ENDZ + 26 - TZ) * LS, pf = q => { const z = q < L0 ? 52 + q : TZ - 8 + (q - L0) / LS; return { ort: [mische(2, 0, klemme(q / L0)), z < TZ - 8 ? 0 : klemme((z - TZ + 8) / SD * SH, 0, ENDY), z], vor: [0, 0, 1], hoch: [0, 1, 0] }; };
      const pause = f >= KLINGT + 4; const fz = f < KLINGT + 4 ? f : KLINGT + 4; const g_ = geht(fz, { pfad: pf, lang: ges, ab: GEHT, takt: 6.6, schritt: 26 }); a = { ...a, ...MIENE.ruhig, ...g_ };
      if (pause) { const um = sanft(lin(f, KLINGT + 5, 9)) * (1 - sanft(lin(f, 246, 9))); a = { wer: a.wer, lid: a.lid, ...MIENE.ruhig, brauen: "skeptisch", ort: g_.ort, blick: 180 - 172 * um }; }
      oben_ = true;
    }
    const person = [[a.ort[0], a.ort[1] + 14, a.ort[2]], k => mensch(k, a.ort, a)]; if (oben_ && a.ort[2] > RZ) s += person[1](K); else mehr.push(person);
    /* Klappe in zwei Flügeln, schwingt nach hinten */
    const fl = RAUM.fest({}, "k", W3 => { for (const q of [-1, 1]) { const w = auf * Math.PI / 2 * 0.97, c = Math.cos(w), si = Math.sin(w), P = u => [q * (TB - u * c), RZ + u * si], a_ = P(0), b_ = P(TB); W3.flaeche([[a_[0], 0, a_[1]], [b_[0], 0, b_[1]], [b_[0], HO, b_[1]], [a_[0], HO, a_[1]]], { fuell: dunkel ? R : PAPIER, w: auf > 0 ? 5 : 3.5, deko: [ln([[P(4)[0], 44, P(4)[1]], [P(TB)[0], 44, P(TB)[1]]], 9), ln([[P(0)[0], 12, P(0)[1]], [P(TB)[0], 12, P(TB)[1]]], 3)] }); } });
    s = (auf > 0 ? s : "") + ""; const vorn = fest(S, "k" + (dunkel ? 1 : 0), kabine(dunkel ? R : 0, false));
    if (oben_ && a.ort[2] > RZ) s = s.slice(0, s.length - person[1](K).length) + fl.malen(K) + person[1](K) + vorn.malen(K, mehr); else s += fl.malen(K) + vorn.malen(K, mehr);
    /* Anzeige und Tasten */
    { const [x, y, m] = K.p([58, 96.5, RZ]); if (!(f >= HALT + 2 && f < HALT + 7)) s += `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="${r1(15 * m)}" fill="${WEISS}">${anz}</text>`; DRUCK.forEach(t => { const [X, Y] = K.p([56, 58, RZ - 4]); s += schlag(f - t, X + 14, Y, 26, 5, -1.2, 1.2, 20, 5); }); if (f >= KLINGT) s += schlag(f - KLINGT, x, y - 5 * m, 13 * m, 9, 0, PI2, 7 * m, 6); }
    if (f >= HALT) { s += schlag(f - HALT, 960, 60, 90, 9, 0.4, 2.7, 60, 9); }
    if (f > KLAPPT + 8) { const [x, y] = K.p([0, 0, RZ + 10]); s += staub(f - KLAPPT - 9, x, y, 2, 8, 22); }
    return s;
  });
})();
/* ---- 1247 Zweite Kulisse --------------------------------------------------------------- */
const p124kulisse = (() => {
  const { auge, bahn: rb, mensch, fest, lin: ln, feld } = RAUM, B1 = 188, H1 = 214, Z1 = 150, Z2 = 178, AX = -62, AZ = 68, BXX = 214, WANKT = 44, FAELLT = 64, LIEGT = 74, WEITER = 116, WANKT2 = 170, FAELLT2 = 186, LIEGT2 = 196, WEITER2 = 226, FE = [-90, -34, 42, 120];
  /* Wand, die um ihre Unterkante kippt; w in Grad nach vorn, malen zeichnet in x und Höhe */
  const lage = (z0, w) => { const c = Math.cos(w * Math.PI / 180), s = Math.sin(w * Math.PI / 180); return ([x, y]) => [x, y * c + 0.6, z0 - y * s]; };
  const ecke = (x, y, b, h) => [[x, y], [x + b, y], [x + b, y + h], [x, y + h]];
  const schloss = R => { const d = [], z = (p, fuell, w = 4) => d.push({ p, zu: true, fuell, w }), l = (p, w = 3) => d.push({ p, w });
    z(ecke(-150, 0, 46, 150), WEISS); z([[-156, 150], [-127, 196], [-98, 150]], INK); z(ecke(120, 0, 44, 132), WEISS); z([[114, 132], [142, 178], [170, 132]], INK); z(ecke(-104, 0, 224, 128), WEISS); for (let i = 0; i < 7; i++) z(ecke(-104 + i * 33, 128, 20, 12), WEISS, 3.5);
    for (const [x, y] of [[-134, 104], [134, 90], [50, 88], [84, 88]]) z(ecke(x, y, 14, 24), R, 3); z(ecke(60, 0, 40, 62), INK, 4); for (const [x, y] of [[-20, 40], [10, 66], [-14, 104], [24, 112], [108, 30], [-140, 40], [-124, 70], [142, 40], [126, 64], [-100, 30], [20, 20]]) l([[x, y], [x + 14, y]], 2.6);
    d.push({ p: [[-127, 196], [-127, 210]], w: 4 }); z([[-127, 212], [-127, 200], [-104, 206]], GRUEN, 3.5); return d; };
  const einfach = R => { const d = [], z = (p, fuell, w = 4) => d.push({ p, zu: true, fuell, w }); z(ecke(-120, 0, 40, 130), WEISS); z([[-126, 130], [-100, 168], [-74, 130]], WEISS); z(ecke(-80, 0, 150, 96), WEISS); z(ecke(10, 0, 32, 48), R, 4); z(ecke(-30, 54, 20, 20), WEISS, 3.5); d.push({ p: [[-100, 168], [-100, 184]], w: 4 }); z([[-100, 186], [-100, 174], [-78, 180]], GRUEN, 3.5); return d; };
  const wand = (W3, z0, w, fuell, deko, loch, h = H1, b = B1) => { const T = lage(z0, w), teil = (x0, x1, y0, y1, kanten) => { const m = (q, a, c) => klemme(q, a, c); W3.flaeche([[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map(T), { fuell, w: 5, kanten: [kanten[3], kanten[2], kanten[1], kanten[0]], rueck: PAPIER, rang: 0, deko: deko.map(e => { if (e.zu) { const p = schneide(e.p, x0, x1, y0, y1); return p.length > 2 ? { ...e, p: p.map(T) } : null; } const [a, c] = e.p; if (Math.max(a[0], c[0]) <= x0 || Math.min(a[0], c[0]) >= x1 || Math.max(a[1], c[1]) <= y0 || Math.min(a[1], c[1]) >= y1) return null; return { ...e, p: [a, c].map(q => T([m(q[0], x0, x1), m(q[1], y0, y1)])) }; }).filter(Boolean) }); };
    if (!loch) return teil(-b, b, 0, h, [true, true, true, true]); const [a, c, u, o] = loch; teil(-b, a, 0, h, [true, false, true, true]); teil(c, b, 0, h, [true, true, true, false]); teil(a, c, 0, u, [true, false, true, false]); teil(a, c, o, h, [true, false, true, false]); for (const x of [a, c]) W3.linie([[x, u], [x, o]].map(q => { const p = T(q); return [p[0], p[1] + (w > 60 ? 0.8 : 0), p[2] - (w < 60 ? 0.8 : 0)]; }), 5); };
  function schneide(p, x0, x1, y0, y1) { for (const [k, v, s] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) { const n = []; p.forEach((q, i) => { const r = p[(i + 1) % p.length], a = (q[k] - v) * s, b = (r[k] - v) * s; if (a >= 0) n.push(q); if (a >= 0 !== b >= 0) n.push([mische(q[0], r[0], a / (a - b)), mische(q[1], r[1], a / (a - b))]); }); p = n; if (!p.length) break; } return p; }
  const rahmen = (W3, z0, w) => { const T = lage(z0, w); for (const l of [[[-B1, 30], [-90, 30]], [[-34, 30], [B1, 30]], [[-B1, 176], [B1, 176]], [[-176, 0], [-176, H1]], [[60, 0], [60, H1]], [[60, 30], [176, 176]]]) W3.linie(l.map(q => { const p = T(q); return [p[0], p[1] + 1.2, p[2]]; }), 7); };
  return RAUM.film("p124k", 268, function (f, R, D, S) {
    const bums = f >= LIEGT ? feder(f - LIEGT, 5, 1, 5) : 0, bums2 = f >= LIEGT2 ? feder(f - LIEGT2, 3, 1, 5) : 0;
    const K = auge({ ort: rb(f, [[0, [30, 104, -650]], [66, [0, 128, -650]], [262, [0, 124, -650]]]).map((v, i) => i === 1 ? v + bums + bums2 : v), dreh: rb(f, [[0, 2.6], [42, 2.4], [66, 0], [262, 0]]), neig: rb(f, [[0, -2.4], [66, -3.4], [112, -3.6], [160, -4], [200, -3.4], [262, -3.6]]) }, { F: rb(f, [[0, 3500], [40, 3400], [66, 2550], [108, 2600], [164, 2820], [186, 2600], [220, 2650], [262, 2780]]), mass: 3.8 });
    /* Neigung der beiden Wände */
    const w1 = f < WANKT ? 0 : f < FAELLT ? 2.6 * Math.sin((f - WANKT) * 0.55) * lin(f, WANKT, 14) + 5 * lin(f, 56, 8) ** 2 : f < LIEGT ? 5 + 85 * lin(f, FAELLT, LIEGT - FAELLT) ** 1.9 : 90 - 4 * Math.max(0, Math.sin(Math.PI * lin(f, LIEGT, 6))) * (f < LIEGT + 6 ? 1 : 0);
    const w2 = f < WANKT2 ? 0 : f < FAELLT2 ? 2.4 * Math.sin((f - WANKT2) * 0.6) * lin(f, WANKT2, 10) : -90 * lin(f, FAELLT2, LIEGT2 - FAELLT2) ** 1.9;
    let s = `<rect width="${W}" height="${H}" fill="${PAPIER}"/>`;
    s += fest(S, "b", w => { w.flaeche([[-290, 0, -88], [290, 0, -88], [290, 0, 400], [-290, 0, 400]], { fuell: WEISS, w: 5, rang: 1, deko: [-60, 0, 70, 160, 270].map(z => ln([[-290, 0, z], [290, 0, z]], 2.5)) }); w.quader([-290, 290], [-60, -1], [-88, -86], { w: 5, deko: { v: [0, 1, 2, 3, 4, 5].map(i => feld(24 + i * 92, 14, 70, 32, PAPIER, 3.5)) } }); w.flaeche([[-290, 0, 400], [290, 0, 400], [290, 320, 400], [-290, 320, 400]], { fuell: R, w: 5 }); }).malen(K);
    const mehr = [], W3 = RAUM.fest({}, "w", w => { if (w2 > -89) wand(w, Z2, w2, WEISS, einfach(R), null, 200, 160); else wand(w, Z2, -89.6, WEISS, [], null, 200, 160); });
    /* das Stück: immer dieselben Gesten, auch nach dem Umfallen */
    const spielt = f < WANKT + 14 || f >= WEITER && f < FAELLT2 - 2 || f >= WEITER2, t = f < WANKT + 14 ? f : f - (f >= WEITER2 ? WEITER2 : WEITER), g1 = 0.5 - 0.5 * Math.cos(t * PI2 / 44), lied = Math.floor(t / 7) % 2;
    const halt_ = f >= WANKT + 14 && f < WEITER ? "a" : f >= FAELLT2 - 2 && f < WEITER2 ? "b" : "";
    const A = { wer: "schiebermuetze", ort: [AX, 0, AZ], lid: MENSCH.lid(f, 2) }, B = { wer: "lang-gewellt", ort: [BXX - 26 * 0, 0, AZ - 12], lid: MENSCH.lid(f, 7) };
    const eins = haus(lin(t, 0, 8)); if (spielt) { Object.assign(A, { blick: 62, augen: g1 > 0.7 ? "zu" : "punkt", brauen: "hoch", mund: lied ? "o" : "sprechen", arme: [{ von: {}, nach: { zu: [AX + 9, 47, AZ - 9], hand: "faust" }, t: 1, hand: "faust", lage: "vorn" }, { von: { winkel: [34, 48], hand: "offen" }, nach: { winkel: [112, 16], hand: "offen" }, t: g1, hand: "offen", lage: "hinten" }], kopf: { neig: -5 * g1, dy: 0 } }); Object.assign(B, { blick: 298, augen: "sanft", mund: "laecheln", arme: [{ zu: [BXX - 4, 46, AZ - 26], hand: "faust", lage: "vorn" }, { zu: [BXX - 9, 47, AZ - 25], hand: "faust", lage: "vorn" }], kopf: { neig: -4 + 3 * Math.sin(t * 0.14), dy: 0 } }); }
    else if (halt_ === "a") { const u = f - LIEGT, schaut = u < 8 ? [0, 0] : u < 16 ? [-1, 0.3] : u < 24 ? [1, 0.3] : [0, 0]; Object.assign(A, { blick: mische(62, 0, sanft(lin(f, WANKT + 14, 6))) + (u > 24 ? 160 * sanft(lin(u, 24, 6)) * (1 - sanft(lin(u, 34, 7))) + 62 * sanft(lin(u, 34, 7)) : 0), ...MIENE.staunt, seh: schaut, arme: [{ winkel: [18, 14], hand: "offen" }, { winkel: [18, 14], hand: "offen" }] }); Object.assign(B, { blick: 298, ...MIENE.staunt, seh: f < LIEGT ? [0.6, -1] : [0.8, 0], arme: [{ winkel: [30, 100], hand: "offen" }, { winkel: [30, 100], hand: "offen" }] }); }
    else { const u = f - LIEGT2; Object.assign(A, { blick: 62 + 100 * sanft(lin(u, 3, 7)) * (1 - sanft(lin(u, 20, 8))), ...MIENE.ernst, augen: "punkt", arme: [{ winkel: [16, 20], hand: "offen" }, { winkel: [16, 20], hand: "offen" }] }); Object.assign(B, { blick: 298 - 84 * sanft(lin(u, 6, 7)) * (1 - sanft(lin(u, 21, 8))), ...MIENE.ernst, augen: "punkt", arme: [{}, {}] }); }
    /* Bühnenhilfe hinter der zweiten Wand hält das Schloss jetzt selbst */
    if (f >= FAELLT2 - 1) { const wipp = 2 * Math.sin(f * 0.12), C = { wer: "beanie", ort: [40, 0, Z2 + 96], blick: 0, lid: MENSCH.lid(f, 5), ...MIENE.ernst, augen: "punkt", seh: f < LIEGT2 + 12 ? [0, 0] : f < 232 ? [-0.8, 0.2] : [0, 0], arme: [-1, 1].map(q => ({ zu: [40 + q * 17, 92 + wipp, Z2 + 90], hand: "faust", lage: "vorn", haelt: true })) }; mehr.push([[40, 14, Z2 + 96], k => mensch(k, C.ort, C) + (() => { const [x, y, m] = k.p([40, 94 + wipp, Z2 + 90]), q = v => v * m; return gedreht(x, y, 1.5 * Math.sin(f * 0.1), kiste(-q(38), -q(58), q(76), q(58), WEISS, 4.5) + kiste(-q(20), -q(30), q(38), q(25), WEISS, 3.5) + form(`M${-q(24)},${-q(30)}L${-q(1)},${-q(44)}L${q(22)},${-q(30)}Z`, WEISS, 3.5) + kiste(-q(6), -q(17), q(9), q(12), INK, 2) + strich(`M${-q(1)},${-q(44)}V${-q(54)}`, 3) + form(`M${-q(1)},${-q(54)}L${q(9)},${-q(51)}L${-q(1)},${-q(47)}Z`, GRUEN, 2.5)) + [-1, 1].map(z => ring(x + z * q(17), y + q(1), q(4.4), WEISS, 4.5)).join(""); })()]); }
    const zeigA = k => mensch(k, A.ort, A), zeigB = [[B.ort[0], 14, B.ort[2]], k => mensch(k, B.ort, B)];
    /* vordere Wand: erst hinter der Figur, beim Fallen davor, liegend darunter */
    const W1 = RAUM.fest({}, "v", w => { wand(w, Z1, w1, WEISS, schloss(R), FE); if (w1 > 80) rahmen(w, Z1, w1); });
    s += W3.malen(K, mehr); const v1 = W1.malen(K); s += w1 < 40 ? v1 + zeigA(K) : w1 < 74 ? zeigA(K) + v1 : v1 + zeigA(K); s += zeigB[1](K);
    { const a = K.p([0, 0, -56]), b = K.p([-150, 0, -40]), c = K.p([150, 0, -40]); s += staub(f - LIEGT, a[0], a[1], 2.6, 9, 20) + staub(f - LIEGT - 1, b[0], b[1], 2.2, 7, 18) + staub(f - LIEGT - 1, c[0], c[1], 2.2, 7, 18) + schlag(f - LIEGT, a[0], a[1], 500, 11, 3.3, 6.1, 70, 9); const e = K.p([0, 0, Z2 + 60]); s += staub(f - LIEGT2, e[0] - 260, e[1], 1.6, 7, 16) + staub(f - LIEGT2, e[0] + 260, e[1], 1.6, 7, 16); }
    /* Vorhang links und rechts, oben die Blende */
    for (const q of [-1, 1]) { const x0 = 218, P = (x, y) => K.p([q * x, y, -70]), a = P(x0 - 34, 330), b = P(x0 - 6, 0), c = P(x0 + 140, 0), d = P(x0 + 140, 330), m = P(x0 - 2, 90); s += form(`M${r1(a[0])},${r1(a[1])}Q${r1(P(x0 - 26, 130)[0])},${r1(m[1] - 60)} ${r1(b[0])},${r1(b[1])}H${r1(c[0])}V${r1(d[1])}Z`, WEISS, 5) + [16, 40, 66, 94].map(e => { const u = P(x0 - 30 + e, 330), v = P(x0 - 6 + e, 0); return strich(`M${r1(u[0])},${r1(u[1])}Q${r1(P(x0 - 24 + e, 130)[0])},${r1(m[1] - 60)} ${r1(v[0])},${r1(v[1])}`, 4); }).join("") + (() => { const u = P(x0 - 24, 104), v = P(x0 + 140, 96); return strich(`M${r1(u[0])},${r1(u[1])}Q${r1((u[0] + v[0]) / 2)},${r1(u[1] + 34)} ${r1(v[0])},${r1(v[1])}`, 16); })(); }
    { const n = 11, y0 = -10, l = K.p([-300, 262, -72]), r = K.p([300, 262, -72]), b = (r[0] - l[0]) / n; if (l[1] > -20) for (let i = 0; i < n; i++) s += form(`M${r1(l[0] + i * b)},${y0}H${r1(l[0] + (i + 1) * b)}V${r1(l[1] - 26)}Q${r1(l[0] + (i + 0.5) * b)},${r1(l[1] + 30)} ${r1(l[0] + i * b)},${r1(l[1] - 26)}Z`, WEISS, 5); }
    return s;
  });
})();
/* ---- 1248 Rathaus am Nagel --------------------------------------------------------- */
const p124nagel = (() => {
  const G = 3.6, BAUM = 86, HK = 46, N2 = 58, FX = -70, SETZT = 118, TAPP = [138, 149, 160], HALT = 207, RUCK = HALT, FUSS = 224, STEHT = 236;
  /* ein Nagel, der im Balken steckt: Kopf bei y = -h */
  const nagel = (x, h, w, fill = WEISS) => gedreht(x, 0, w, form(`M-5,0V${r1(-h + 8)}H5V0Z`, fill, 4) + form(`M-17,${r1(-h + 9)}V${r1(-h)}H17V${r1(-h + 9)}Z`, fill, 4));
  const seil = (a, b, w = 11) => { const d = `M${ecken([a])}L${ecken([b])}`, l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let q = ""; for (let i = 14; i < l - 4; i += 26) q += `M${ecken([[a[0] + e[0] * i - e[1] * 4 - e[0] * 4, a[1] + e[1] * i + e[0] * 4 - e[1] * 4]])}L${ecken([[a[0] + e[0] * i + e[1] * 4 + e[0] * 4, a[1] + e[1] * i - e[0] * 4 + e[1] * 4]])}`; return strich(d, w) + strich(d, w - 6, WEISS) + strich(q, 1.8); };
  const bild = () => seil([0, 60], [-72, 190], 8) + seil([0, 60], [72, 190], 8) + kiste(-100, 186, 200, 150, WEISS, 5) + kiste(-84, 202, 168, 118, PAPIER, 3.5) + nagel(0, 0, 0).slice(0, 0) + bei(0, 226, strich("M0,0V14L-26,34M0,14L26,34", 3) + ring(0, -2, 5, INK, 1) + kiste(-34, 34, 68, 44, WEISS, 3.5) + strich("M-24,68l16,-20l12,14l8,-8l12,14", 3));
  const leuchter = (R, f) => { let t = seil([0, 60], [0, 442]) + strich("M-150,520Q-150,580 0,580Q150,580 150,520M-84,520Q-84,570 0,574Q84,570 84,520", 11) + strich("M-150,520Q-150,580 0,580Q150,580 150,520M-84,520Q-84,570 0,574Q84,570 84,520", 4, WEISS) + form("M-14,442H14L22,480L10,520L20,570L0,606L-20,570L-10,520L-22,480Z", WEISS, 5) + strich("M-22,480H22M-20,570H20", 3.5);
    [-150, -84, 84, 150].forEach((x, i) => { t += kiste(x - 9, 470, 18, 42, WEISS, 4) + form(`M${x - 20},512H${x + 20}L${x + 12},526H${x - 12}Z`, WEISS, 4); const z = 3 * Math.sin(f * 0.5 + i * 2); t += form(`M${x},${r1(440 + z / 2)}Q${x + 13 + z},458 ${x},468Q${x - 13 + z},458 ${x},${r1(440 + z / 2)}Z`, WEISS, 3.5); }); return t; };
  const klavier = () => { let t = seil([0, 60], [-186, 762]) + seil([0, 60], [186, 762]); for (const q of [-1, 1]) t += kiste(q * 178 - 14, 930, 28, 130, INK, 5) + ring(q * 178, 1068, 10, WEISS, 4);
    t += kiste(-216, 752, 432, 26, INK, 5) + kiste(-204, 778, 408, 150, INK, 5) + form("M-150,866H150L140,800H-140Z", INK, 1) + strich("M-150,800H-30V880H-150ZM150,800H30V880H150Z", 3, WEISS) + kiste(-222, 916, 444, 40, WEISS, 5) + kiste(-204, 984, 408, 52, INK, 5); for (let i = 0; i < 15; i++) { const x = -222 + 27.75 * (i + 1); if (i < 14) t += strich(`M${r1(x)},916V956`, 2.6); if (i < 14 && i % 7 !== 2 && i % 7 !== 6) t += ohne(x - 6, 916, 12, 24, INK); }
    return t + form("M-10,1010h-20v12h20ZM10,1010h20v12h-20Z", WEISS, 3); };
  const amt = (R, f) => { const fe = (x, y, b, h) => kiste(x - b / 2, y, b, h, R, 4) + strich(`M${x},${y}v${h}M${x - b / 2 - 6},${y + h + 6}h${b + 12}`, 3.5); let t = seil([0, 60], [-440, 1476], 13) + seil([0, 60], [440, 1476], 13);
    /* Stück Platz unter dem Haus, mitsamt Laterne herausgerissen */
    t += form("M-640,2060L-560,2112L-500,2098L-420,2164L-330,2132L-250,2210L-140,2160L-40,2246L70,2172L170,2214L260,2140L370,2176L450,2106L540,2124L640,2060Z", WEISS, 6) + strich("M-470,2084l40,26M-210,2100l34,40M20,2090l-20,44M230,2084l34,30M430,2080l-26,20", 3.5) + kiste(-654, 2040, 1308, 24, WEISS, 6);
    t += strich("M-566,2040V1800", 13) + strich("M-566,2040V1800", 5, WEISS) + form("M-590,1800L-582,1744H-550L-542,1800Z", WEISS, 5) + form("M-594,1744L-566,1716L-538,1744Z", INK, 4) + kiste(540, 1990, 60, 50, WEISS, 5) + NATUR.wolke(570, 1940, 130, { form: 1, strich: 5 * Q });
    /* Turm mit Uhr */
    t += kiste(-84, 1210, 168, 270, WEISS, 6) + form("M-104,1212L0,1096L104,1212Z", INK, 6) + ring(0, 1296, 50, WEISS, 5) + strich("M0,1296V1262M0,1296L22,1308", 5) + strich("M0,1254v6M0,1332v6M-42,1296h6M36,1296h6", 3.5) + kiste(-34, 1370, 68, 74, R, 4) + strich("M0,1370v74", 3.5);
    t += form("M-470,1602L-420,1476H420L470,1602Z", WEISS, 6) + strich("M-440,1530H440M-452,1566H452", 3) + kiste(-440, 1602, 880, 438, WEISS, 6) + strich("M-440,1820H440", 4); for (const x of [-360, -250, -140, 140, 250, 360]) t += fe(x, 1660, 62, 100); for (const x of [-350, -210, 210, 350]) t += form(`M${x - 46},2040V1920Q${x - 46},1872 ${x},1872Q${x + 46},1872 ${x + 46},1920V2040Z`, R, 5);
    t += kiste(-50, 1650, 100, 120, WEISS, 5) + bei(0, 1770, `<g clip-path="url(#p124nf)">` + stelle({ wer: "dutt", x: 0, y: 150, g: 2.5, blick: 0, lid: MENSCH.lid(f, 9), augen: "gross", brauen: "sorge", mund: "gerade", seh: [0, 1], arme: [{ zu: [-32, -6], hand: "faust" }, { zu: [32, -6], hand: "faust" }] }).svg + "</g>") + kiste(-62, 1766, 124, 16, WEISS, 5);
    t += form("M-66,2040V1900H66V2040Z", INK, 5) + form("M-92,1900L0,1846L92,1900Z", WEISS, 5) + kiste(-104, 2024, 208, 16, WEISS, 5) + kiste(-80, 1900, 18, 124, WEISS, 4) + kiste(62, 1900, 18, 124, WEISS, 4); return t; };
  return film("p124n", 268, function (f, R) {
    const wucht = [1, 1.2, 1.5];
    /* jedes Klopfen läuft durch alle Seile, je tiefer, desto später und träger */
    const schwing = i => { let w = [0.9, 0.8, 0.7, 0.55][i] * Math.sin(f * [0.16, 0.13, 0.1, 0.075][i] + i * 1.7); TAPP.forEach((a, j) => { w += feder(f - a - i * 2, wucht[j] * [3.4, 3, 1.9, 1.3][i], [0.7, 0.5, 0.36, 0.26][i], [9, 12, 15, 20][i]); }); return w + feder(f - RUCK - i, [5, 4.4, 2.6, 1.9][i], [0.7, 0.5, 0.36, 0.26][i], [9, 12, 15, 20][i]) - feder(f - STEHT - i, [2, 2, 1.2, 0.8][i], [0.7, 0.5, 0.36, 0.26][i], 12); };
    const raus = 34 * haus(lin(f, RUCK, 3)) * (1 - sanft(lin(f, FUSS + 4, STEHT - FUSS - 4))), sackt = raus * 0.9 + feder(f - RUCK, 12, 0.9, 7), kippt = 7 + 9 * raus / 34 + 0.8 * Math.sin(f * 1.7) * (f < 20 || f > RUCK ? 1 : 0.4) + TAPP.reduce((s, a) => s + feder(f - a, 6, 1.6, 4), 0);
    const [cx, cy, k] = lauf(f, [[0, [6, -4, 5.2]], [16, [4, 14, 4.2]], [30, [0, 270, 1.9]], [44, [0, 560, 1.5]], [58, [0, 930, 1.25]], [76, [0, 1640, 0.86]], [86, [0, 1560, 0.72]], [98, [0, 900, 0.4]], [110, [0, 380, 0.62]], [124, [0, -120, 1.9]], [160, [2, -110, 2.05]], [169, [0, 330, 0.66]], [179, [0, 900, 0.41]], [187, [0, 900, 0.41]], [195, [0, 360, 0.64]], [204, [0, -120, 2.05]], [222, [-10, -140, 2]], [240, [-14, -128, 1.8]], [262, [0, 210, 0.86]]]); sicht(k);
    const p = spiel(f, { wer: "seitenscheitel", x: -1240, y: 0, g: G, blick: 90, saat: 8, arme: HAENGT, ...MIENE.ernst }, [[60, "geh", FX, { dauer: 50 }], [112, 5, { ...MIENE.muehe, seh: [0.7, 0.8] }], [163, 5, { ...MIENE.sorge, seh: [0.5, 1] }], [198, 5, { ...MIENE.muehe, seh: [0.7, 0.8] }], [RUCK + 1, 2, { ...MIENE.staunt, seh: [0.3, 1] }], [STEHT + 2, 4, { ...MIENE.ernst, seh: [0, 0] }]]); p.arme = [...p.arme];
    const alle = [...TAPP, HALT], tief = 0.8 * sanft(lin(f, 108, 12)) * (1 - sanft(lin(f, HALT + 5, 9)));
    if (tief > 0) Object.assign(p, MENSCH.beuge(tief, 0.75));
    /* der zweite Nagel geht mit jedem Schlag ein Stück tiefer */
    const h2 = alle.reduce((h, a) => h - 9 * haus(lin(f, a, 2)), 66), drin = f >= SETZT + 6;
    /* der Hammer: hoch, kurz warten, ein kleiner Schlag */
    let u = 0.45; for (const a of alle) { const v = f - a, lang = a === HALT ? 16 : 8; if (v >= -lang && v < 0) u = v < -3 ? mische(0.45, 1, sanft(lin(v, -lang, lang - 4))) : 1 - haus(lin(v, -3, 3)); else if (v >= 0 && v < 9) u = 0.45 * sanft(lin(v, 3, 6)); }
    const w = -72 * u, hand = [N2 - 74 + 22 * u, -h2 - 22 - 40 * u], ab_ = sanft(lin(f, 107, 11)) * (1 - sanft(lin(f, HALT + 5, 9)));
    const setzt = sanft(lin(f, 110, 10)), haelt = f < alle[0] + 2 ? setzt : 1 - sanft(lin(f, alle[0] + 2, 8));
    p.arme[0] = ab_ > 0 ? { von: {}, nach: { zu: hand, hand: "faust" }, t: ab_, hand: "faust", lage: "vorn", haelt: true } : { ...p.arme[0], hand: "faust" };
    if (f >= 110 && haelt > 0) p.arme[1] = { von: {}, nach: { zu: [N2 - 13, -30], hand: "faust" }, t: haelt, hand: "faust" };
    if (f >= FUSS) { const t = sanft(lin(f, FUSS, STEHT - FUSS)), v = [...p.beine], z = [6, -HK - raus]; v[0] = { fuss: [mische(v[0].fuss[0], z[0], t), mische(v[0].fuss[1], z[1], Math.min(1, t * 1.6)) - 26 * Math.sin(Math.PI * t) * (1 - t)], winkel: 0 }; p.beine = v; }
    if (f >= STEHT + 4) { const t = sanft(lin(f, STEHT + 4, 8)); p.arme[1] = { ...p.arme[1] }; p.arme[0] = { ...p.arme[0], hand: "faust" }; }
    let s = ""; for (const [x, y, b, i] of [[-900, 1300, 300, 0], [860, 1120, 260, 1], [-820, 420, 220, 1], [760, 520, 300, 0], [1010, 1880, 280, 0], [-960, 2120, 260, 1], [-520, -420, 200, 0], [560, -520, 240, 1]]) s += NATUR.wolke(x, y, b, { form: i, strich: 5 * Q });
    s += kiste(-2700, 0, 5400, BAUM, PAPIER, 6) + strich("M-2700,26H-520q60,0 90,10M-300,58H-1100M320,30H2700M420,60H1200M-160,22q60,10 104,2M130,64q80,-10 170,-2", 3);
    /* Risse am alten Nagel, mit jedem Schlag einer mehr */
    const r = alle.filter(a => f >= a).length; s += strich("M-8,4l-14,14l4,16" + (r > 0 ? "M10,4l16,12l-4,18" : "") + (r > 1 ? "M-18,34l-16,12l2,18" : "") + (r > 2 ? "M22,34l14,14l-6,16" : "") + (r > 3 ? "M-32,64l-10,20M30,64l12,18M-22,18l-34,-2" : ""), 3.4);
    const haengt = (i, svg) => gedreht(0, sackt * (1 - i * 0.05), schwing(i), svg);
    s += haengt(3, amt(R, f)) + haengt(2, klavier()) + haengt(1, leuchter(R, f)) + haengt(0, bild());
    /* die Seile laufen über den Balken und sitzen als Schlingen am Nagel */
    s += nagel(0, HK + raus, kippt) + strich(`M-5,-6Q-16,${r1(30 + sackt / 2)} 0,${r1(62 + sackt)}M5,-6Q16,${r1(30 + sackt / 2)} 0,${r1(62 + sackt)}`, 11) + strich(`M-5,-6Q-16,${r1(30 + sackt / 2)} 0,${r1(62 + sackt)}M5,-6Q16,${r1(30 + sackt / 2)} 0,${r1(62 + sackt)}`, 5, WEISS) + kiste(-13, -10, 26, 8, WEISS, 3.5) + kiste(-13, -19, 26, 8, WEISS, 3.5) + ring(0, 62 + sackt, 9, WEISS, 4);
    const nagel2 = nagel(N2, h2, 0, GRUEN), hammer = (h, w) => gedreht(h[0], h[1], w, kiste(-16, -5, 90, 10, WEISS, 4) + kiste(63, -20, 22, 42, INK, 4));
    const st = stelle({ ...p, ding: "@@" }).haende;
    if (!drin && f >= 110) p.hinten = "";
    if (drin) s += nagel2;
    p.ding = "@@"; let fig = stelle(p).svg; const hw = ab_ > 0 ? mische(96, w, ab_) : 96;
    fig = fig.replace("@@", hammer(st[0], hw)); s += fig; if (!drin && f >= 108) s += gedreht(st[1][0] + 13 * setzt, st[1][1] + 30 * setzt, 90 * (1 - setzt), form("M-5,0V-58H5V0Z", GRUEN, 4) + form("M-17,-57V-66H17V-57Z", GRUEN, 4));
    alle.forEach((a, i) => { s += schlag(f - a, N2, -h2, i === 3 ? 34 : 24, 5, 3.6, 5.8, i === 3 ? 26 : 16, 5); });
    s += schlag(f - RUCK - 1, 0, -HK - 20, 34, 6, 3.4, 6, 24, 5);
    return kamera(cx, cy, k, s);
  }, `<defs><clipPath id="p124nf"><rect x="-47" y="-117" width="94" height="114"/></clipPath></defs>`);
})();
/* ---- 1249 Buch unter dem Regal --------------------------------------------------------- */
const p124buch = (() => {
  const G = 3.4, YF = 800, RB = 330, RH = 400, DICK = 24, L = -RB / 2, FR = RB / 2 - 14, LEGT = 40, WEG = 62, FAELLT = [82, 94, 105, 116, 126, 135], KOMMT = 143, DA = 178, ZIEHT = [196, 203], SCHNITT = 212, BLATT = [226, 243];
  const alt = f => f < 122 ? "locken-kurz" : "halbglatze";
  /* das Buch von der Seite: weiß, mit einem grünen Lesezeichen */
  const buch = (x, y, b, h) => kiste(x - b / 2, y - h, b, h, WEISS, 4) + strich(`M${x - b / 2 + 7},${y - h + 6}H${x + b / 2}M${x - b / 2 + 7},${y - 6}H${x + b / 2}M${x - b / 2 + 12},${y - h / 2}H${x + b / 2 - 4}`, 2) + form(`M${x + b / 2 - 2},${y - h / 2 - 4}h20l-6,5l6,5h-20Z`, GRUEN, 3);
  const regal = R => { let t = kiste(L + 10, -RH + 10, RB - 20, RH - 44, R, 4); for (const [x, y, h, b] of [[-140, -290, 78, 22], [-116, -290, 66, 18], [-96, -290, 84, 26], [-68, -290, 70, 18], [-140, -166, 80, 26], [-112, -166, 62, 18], [-92, -166, 74, 20], [88, -166, 70, 24], [114, -166, 82, 20], [-20, -48, 60, 24], [6, -48, 74, 20], [28, -48, 66, 26], [-138, -48, 50, 70]]) t += kiste(x, y - h, b, h, WEISS, 3.5);
    t += form("M60,-290h56l-8,-46h-40Z", INK, 4) + strich("M88,-336q-4,-26 -24,-34M88,-336q0,-24 18,-38", 4) + ring(4, -190, 24, WEISS, 4) + strich("M4,-190v-14M4,-190h9", 3.5);
    for (const y of [-RH, -290, -166, -48]) t += kiste(L, y, RB, 14, WEISS, 4.5); return t + kiste(L, -RH, 15, RH, WEISS, 4.5) + kiste(RB / 2 - 15, -RH, 15, RH - DICK, WEISS, 4.5); };
  /* was im Lauf der Jahre obendrauf kommt; jedes Teil steht auf y = 0 */
  const fe = (x, y, R) => kiste(x - 34, y, 68, 84, R, 4.5) + strich(`M${x},${y}v84M${x - 34},${y + 40}h68M${x - 42},${y + 92}h84`, 3.5);
  const teil = [[96, R => kiste(-110, -96, 130, 96, WEISS, 5) + strich("M-110,-80H20M-56,-96v20h22v-20", 3.5) + kiste(40, -62, 80, 62, WEISS, 5) + strich("M40,-48h80", 3.5)],
    [230, R => kiste(-330, -22, 660, 22, WEISS, 5) + kiste(-300, -230, 600, 208, WEISS, 5.5) + kiste(-46, -170, 92, 148, INK, 5) + ring(28, -92, 6, WEISS, 3) + kiste(-60, -34, 120, 12, WEISS, 4) + fe(-190, -176, R) + fe(190, -176, R)],
    [212, R => kiste(-300, -212, 600, 212, WEISS, 5.5) + strich("M-300,-14H300", 3.5) + fe(-190, -160, R) + fe(0, -160, R) + fe(190, -160, R) + kiste(-250, -64, 120, 26, WEISS, 4) + strich("M-236,-64q4,-26 -8,-30M-206,-64q-4,-24 6,-34M-170,-64q4,-26 14,-28", 3.5)],
    [212, R => kiste(-300, -212, 600, 212, WEISS, 5.5) + strich("M-300,-14H300", 3.5) + fe(-190, -160, R) + fe(190, -160, R) + kiste(-84, -160, 168, 110, R, 4.5) + kiste(-96, -62, 192, 62, WEISS, 4.5) + strich("M-64,-62v62M-32,-62v62M0,-62v62M32,-62v62M64,-62v62", 3)],
    [220, R => kiste(150, -230, 58, 130, WEISS, 5) + kiste(142, -244, 74, 18, WEISS, 5) + form("M-350,0L-210,-220H210L350,0Z", WEISS, 6) + strich("M-322,-44H322M-294,-88H294M-266,-132H266M-238,-176H238", 3) + kiste(-40, -140, 80, 84, R, 4.5) + form("M-58,-136L0,-186L58,-136Z", WEISS, 5)],
    [0, R => strich("M-120,0V-120M-150,-104H-90M-142,-84H-98M-134,-64H-106", 6) + ring(60, -34, 44, WEISS, 5) + strich("M60,-34L92,-66M60,10v14", 5)]];
  const wolke_ = (l, Q_) => l.map(([x, y, b, i]) => NATUR.wolke(x, y, b, { form: i, strich: 5 * Q_ })).join("");
  return film("p124b", 268, function (f, R) {
    if (f >= SCHNITT) return nah(f, R);
    const liegt_ = f >= LEGT, wackel = f < LEGT ? 4.2 * sanft(lin(Math.sin(f * 0.33) * 0.5 + 0.5, 0.2, 0.6)) : 0;
    /* ohne Buch kippelt das Regal nach rechts, mit Buch steht es; zieht jemand daran, neigt sich alles */
    const zug = f < ZIEHT[0] ? 0 : Math.max(sanft(lin(f, ZIEHT[0], 5)) * (1 - sanft(lin(f, ZIEHT[0] + 6, 4))) * 0.7, sanft(lin(f, ZIEHT[1], 4)) * (1 - 0.4 * sanft(lin(f, ZIEHT[1] + 6, 4))));
    let neig = wackel + (f >= LEGT ? feder(f - LEGT, -1.6, 0.9, 5) : 0) + 1.9 * zug; FAELLT.forEach((a, i) => { neig += feder(f - a - 6, i % 2 ? -1 : 1, 0.7, 6); });
    const [cx, cy, k] = lauf(f, [[0, [40, 640, 2.2]], [30, [90, 660, 2.3]], [48, [90, 660, 2.3]], [66, [30, 560, 1.8]], [84, [10, 420, 1.25]], [100, [10, 220, 0.86]], [120, [10, 0, 0.62]], [142, [30, -110, 0.545]], [158, [60, -110, 0.545]], [178, [110, 330, 1]], [190, [130, 600, 1.9]], [200, [120, 560, 1.7]], [206, [30, -100, 0.56]], [212, [30, -110, 0.545]]]); sicht(k);
    let s = wolke_([[-900, -300, 260, 0], [820, -560, 280, 1], [-760, -900, 220, 1], [900, -60, 200, 0], [560, -1080, 200, 0]], Q) + kiste(-1300, YF, 2600, 26, WEISS, 6);
    /* der Turm dreht sich um den linken Fuß, höher oben etwas stärker */
    const auf = i => { if (i > 5 || f < FAELLT[i]) return ""; const [h, svg] = teil[i], t = lin(f, FAELLT[i], 6), n = f - FAELLT[i] - 6; return gedreht(0, -900 * (1 - t * t), 0, svg(R) + gedreht(0, -h, neig * 0.18, auf(i + 1)), 1 + feder(n, 0.05, 0.9, 4), 1 - feder(n, 0.09, 0.9, 4)) + schlag(n, 0, 0, i ? 340 : 160, 2, 0, Math.PI, 44, 6); };
    const presst = Math.max(6, DICK - RB * Math.tan(neig * Math.PI / 180)), p = figur(f), hd = stelle({ ...p, ding: "@@" }).haende;
    if (f >= LEGT) s += buch(FR + 26 + 9 * zug, YF, 96, presst);
    s += gedreht(L, YF, neig, bei(-L, 0, regal(R) + bei(0, -RH, auf(0))));
    if (f < LEGT) p.ding = buch(hd[1][0] - 34, hd[1][1] + 12, 96, DICK);
    s += stelle(p).svg;
    /* er denkt an ein ganz bestimmtes Buch */
    const denkt = sanft(lin(f, KOMMT + 10, 7)) * (1 - sanft(lin(f, DA + 8, 5)));
    if (denkt > 0.02) s += gedreht(p.x + 50, YF - 360, 0, ring(-20, 26, 9, WEISS, 4) + ring(4, -2, 14, WEISS, 4) + bei(90, -100, NATUR.wolke(0, 66, 290, { form: 0, strich: 5 * Q }) + buch(0, 28, 120, 32)), denkt);
    FAELLT.forEach((a, i) => { s += staub(f - a - 6, FR + 20, YF, 0.8, 5, 12) + staub(f - a - 6, L, YF, 0.8, 5, 12); });
    s += schlag(f - LEGT, FR + 70, YF - 20, 40, 4, -1.2, 0.2, 22, 5);
    if (zug > 0.3) s += strich(`M${FR + 100},${YF - 60}l22,-20M${FR + 116},${YF - 34}l28,-8`, 5);
    return kamera(cx, cy, k, s);
  });
  function figur(f) {
    const XR = 318, spaet = f >= 122;
    const p = !spaet ? spiel(f, { wer: alt(f), x: XR, y: YF, g: G, blick: 270, saat: 4, arme: HAENGT, ...MIENE.ernst, seh: [0, -0.4] }, [[18, 4, { ...MIENE.muehe, seh: [0, 0.8] }], [LEGT + 6, 5, { ...MIENE.froh, seh: undefined }], [WEG, "geh", 1120, { dauer: 32 }], [96, 8, { ...MIENE.ruhig, blick: 270, seh: [0, -0.8] }]])
      : spiel(f, { wer: alt(f), x: 1120, y: YF, g: G, blick: 270, saat: 4, arme: HAENGT, ...MIENE.ruhig, seh: [0, -0.8] }, [[KOMMT - 2, 3, { seh: undefined }], [KOMMT, "geh", XR, { dauer: DA - KOMMT }], [DA + 6, 3, { ...MIENE.staunt, seh: [0, 0.9] }], [DA + 14, 4, { ...MIENE.muehe, seh: [0, 0.8] }], [ZIEHT[1] + 3, 3, { ...MIENE.sorge, seh: [0, -1] }]]);
    p.arme = [...p.arme];
    const legt = spaet ? sanft(lin(f, DA + 9, 9)) : sanft(lin(f, 24, 12)) * (1 - sanft(lin(f, LEGT + 5, 10)));
    if (legt > 0) Object.assign(p, MENSCH.beuge(0.8 * legt, 0.75));
    const z = f < LEGT ? [mische(XR - 60, FR + 26 + 40, sanft(lin(f, 30, 10))), YF - 14] : [FR + 26 + 44 + (spaet && f >= ZIEHT[0] ? 6 * Math.sin(f * 1.6) + 8 : 0), YF - 14];
    const halt = f < LEGT ? { winkel: [18, 66], hand: "faust", lage: "vorn", haelt: true } : {};
    if (f < LEGT || legt > 0) p.arme[1] = legt <= 0 ? halt : { von: halt, nach: { zu: z, hand: "faust" }, t: legt, hand: "faust", lage: "vorn", haelt: true };
    if (spaet && legt > 0.3 && f >= ZIEHT[0]) p.arme[0] = { von: {}, nach: { zu: [z[0] + 8, z[1] - 10], hand: "faust" }, t: sanft(lin(f, ZIEHT[0] - 1, 5)), hand: "faust" };
    return p;
  }
  /* am Boden: Er liest, wo das Buch liegt, und hebt die Seiten mit einem Lineal */
  function nah(f, R) {
    const YB = 830, BL = 210, BRE = 900, HB = 150, ruck = BLATT.reduce((q, a) => q + feder(f - a - 5, 9, 0.8, 6), 0) + 1.2 * Math.sin(f * 0.9), k = mische(1.04, 1.1, lin(f, SCHNITT, 50)); Q = 1.25;
    const offen = 104 * sanft(lin(f, SCHNITT + 1, 8)) + 5 * Math.sin(f * 0.31) + BLATT.reduce((q, a) => q + 22 * Math.sin(Math.PI * lin(f, a, 9)), 0), o = YB - HB, KN = 470;
    const blatt = (y0, y1, x1 = BRE) => `M${KN - 60},${r1(y0)}C${KN + 90},${r1(y0)} ${KN + 180},${r1(mische(y0, y1, 0.55))} ${x1},${r1(y1)}`;
    let s = kiste(-200, YB, 2400, 34, WEISS, 6);
    s += kiste(-60, 470 + ruck, 440, YB - 470 - ruck, R, 0.01) + kiste(-60, 400 + ruck, 460, 70, WEISS, 6) + strich(`M-60,${r1(446 + ruck)}H400`, 3.5);
    /* unterer Teil des Buchs, darüber der angehobene */
    const m = o + 62; s += `<path d="M${BL},${m}H${BRE}V${YB - 14}H${BL}Z" fill="${WEISS}"/>` + strich(`M${BL},${m}H${BRE}V${YB - 14}`, 4) + strich([22, 36, 50].map(d => `M${BL + 20},${m + d}H${BRE - 3}`).join(""), 2) + kiste(BL - 12, YB - 16, BRE - BL + 30, 16, WEISS, 5);
    s += form(`M${BRE - 110},${m + 36}H${BRE + 74}l-22,17l22,17H${BRE - 4}V${m + 60}H${BRE - 110}Z`, GRUEN, 0.01).replace(/M[^Z]*Z/, `M${BRE},${m + 34}h84l-20,15l20,15h-84Z`).replace(/stroke-width="[^"]*"/, 'stroke-width="5"');
    const y1 = m - offen, dick = 40;
    s += `<path d="${blatt(m, y1)}L${BRE},${r1(y1 - dick)}C${KN + 180},${r1(mische(m - dick, y1 - dick, 0.55))} ${KN + 90},${m - dick} ${KN - 60},${m - dick}H${BL}V${m}Z" fill="${WEISS}"/>` + strich(blatt(m, y1) + `L${BRE},${r1(y1 - dick)}M${BL},${m}H${KN - 60}`, 4) + [12, 24].map(d => strich(`M${BL + 14},${m - d}H${KN - 60}` + blatt(m - d, y1 - d), 2)).join("");
    s += form(blatt(m - dick, y1 - dick, BRE + 14) + `l2,-14C${KN + 190},${r1(mische(m - dick, y1 - dick, 0.55) - 16)} ${KN + 90},${m - dick - 16} ${KN - 60},${m - dick - 16}H${BL - 12}v16Z`, WEISS, 5) + strich(`M${BL + 8},${m - dick - 10}V${YB - 6}`, 6);
    /* ein Blatt fällt von oben nach unten */
    BLATT.forEach(a => { const v = f - a; if (v >= 0 && v < 10) { const t = haus(v / 10); s += strich(blatt(m, mische(y1, m, t), BRE - 26 * Math.sin(Math.PI * t)), 4); } });
    /* das Regalbein steht auf dem Buch */
    s += kiste(300, -80 + ruck, 100, m - dick - 16 + 80 - Math.max(0, 0) - ruck + 0, WEISS, 6).replace(/height="[^"]*"/, `height="${r1(m - dick - 16 + 80 - ruck)}"`) + strich(`M322,-80V${m - dick - 40}`, 3);
    BLATT.forEach((a, i) => { const v = f - a - 5; if (v >= 0 && v < 14) for (let j = 0; j < 7; j++) { const x = 60 + 58 * j + 20 * zufall(j + i * 9), y = 480 + v * v * 2.1 + 30 * zufall(j * 3 + i); if (y < YB - 6 && (x < 280 || x > 420)) s += ring(x, y, 5 + 5 * zufall(j + 4), WEISS, 3.5); } s += schlag(v, 350, m - dick - 16, 74, 2, 0, Math.PI, 34, 6); });
    /* er liegt auf der Seite: Figur um 90 Grad gedreht, Punkte rechnet lokal() um */
    const g = 10, ox = 2010, oy = YB - 162, lokal = (x, y) => [-(y - oy), x - ox], tip = [BRE - 6, y1 + 5], hand = [1140, 458 - 6 * Math.sin(f * 0.31)], w = Math.atan2(hand[1] - tip[1], hand[0] - tip[0]), HL = [hand[0], hand[1]];
    const liest = 0.7 * Math.sin((f - SCHNITT) * 0.33), hoch_ = BLATT.some(a => f >= a + 6 && f < a + 14);
    const lineal = gedreht(tip[0], tip[1], w * 180 / Math.PI, kiste(-14, -13, 330, 26, WEISS, 5) + strich(Array.from({ length: 13 }, (_, i) => `M${10 + i * 22},-13v${i % 3 ? 8 : 13}`).join(""), 3));
    const p = { wer: "halbglatze", x: 0, y: 0, g, blick: 0, strich: 6.5, lid: MENSCH.lid(f, 6), ...(hoch_ ? { ...MIENE.sorge, seh: [0.9, -0.7] } : f < SCHNITT + 10 ? { ...MIENE.muehe, seh: [0, -1] } : { ...MIENE.ruhig, brauen: "hoch", seh: [liest * 0.8, -1] }), arme: [{}, { zu: lokal(HL[0], HL[1]), hand: "faust", lage: "vorn", haelt: true }] };
    s += lineal + `<g transform="translate(${ox} ${oy}) rotate(-90)">${stelle(p).svg}</g>`;
    return kamera(900, 530, k, s);
  }
})();

Object.assign(EFFEKTE, { p124eimer, p124tasche, p124wiese, p124umzug, p124laden, p124schuh, p124aufzug, p124kulisse, p124nagel, p124buch });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p124eimer", [
  ["schirmmuetze", "hand0", 87, 91, [752, 914]],
]);
ruhig("p124tasche", [
  ["schiebermuetze", "hand1", 228, 233],
  ["schiebermuetze", "hand0", 232, 236],
]);
ruhig("p124wiese", [
  ["locken-kurz", "reicht1", 113, 117],
  ["locken-kurz", "reicht0", 115, 119],
  ["locken-kurz", "fuss1", 135, 140],
  ["locken-kurz", "hand1", 137, 141],
]);
ruhig("p124umzug", [
  ["vollbart", "ganz", 102, 109],
  ["langer-bart", "hand0", 194, 199],
]);
ruhig("p124laden", [
  ["bob-mit-pony", "hand0", 184, 188],
]);
ruhig("p124aufzug", [
  ["runde-brille", "hand0", 57, 61],
  ["runde-brille", "hand0", 91, 95],
  ["runde-brille", "hand1", 117, 122],
  ["runde-brille", "hand0", 118, 122],
  ["runde-brille", "reicht1", 159, 164],
  ["runde-brille", "reicht1", 174, 178],
  ["runde-brille", "hand0", 230, 234],
  ["runde-brille", "hand1", 230, 234],
  ["runde-brille", "hand1", 250, 255],
  ["runde-brille", "hand0", 251, 255],
]);
ruhig("p124kulisse", [
  ["schiebermuetze", "hand0", 54, 64],
  ["schiebermuetze", "hand1", 55, 60],
  ["lang-gewellt", "hand0", 57, 64],
  ["lang-gewellt", "hand1", 57, 60],
  ["schiebermuetze", "hand1", 106, 113],
  ["lang-gewellt", "hand0", 109, 116],
  ["schiebermuetze", "hand0", 113, 118],
  ["schiebermuetze", "hand1", 113, 118],
  ["lang-gewellt", "hand1", 113, 116],
  ["schiebermuetze", "hand0", 179, 188],
  ["schiebermuetze", "hand1", 181, 186],
  ["lang-gewellt", "hand0", 183, 188],
  ["lang-gewellt", "hand1", 183, 189],
  ["schiebermuetze", "hand1", 201, 208],
  ["lang-gewellt", "hand1", 203, 207],
  ["schiebermuetze", "hand1", 215, 221],
  ["lang-gewellt", "hand1", 218, 226],
  ["lang-gewellt", "hand0", 221, 226],
  ["schiebermuetze", "hand0", 223, 228],
  ["schiebermuetze", "hand1", 223, 228],
]);
ruhig("p124nagel", [
  ["dutt", "reicht0", 65, 105],
  ["dutt", "reicht1", 65, 105],
]);
ruhig("p124buch", [
  ["locken-kurz", "hand0", 65, 70],
  ["locken-kurz", "hand1", 65, 70],
  ["halbglatze", "hand0", 160, 165],
]);
