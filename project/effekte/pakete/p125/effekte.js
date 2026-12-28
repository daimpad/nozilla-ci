/* Metaphern, Paket 125: Papiertüten, Tresor, Thron und Leiter (1250 bis 1259). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1250 Stütze der Stütze ----------------------------------------------- */
const p125stuetze = (() => {
  const G = 4.3, YF = 2780, FX = 1050, WEG = 146, ZUR = 208;
  const K0 = [[960, 470], [700, 880], [1160, 1290], [740, 1680], [1130, 2060], [FX - 17 * G, YF - 62 * G]];
  /* Ding zwischen zwei Punkten: a oben, b unten; svg liegt auf der Achse von 0 bis l */
  const quer = (a, b, svg) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return gedreht(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, svg(l)); };
  const DING = [
    l => kiste(-30, -27, l + 60, 54, WEISS, 5) + strich(`M20,-8H${l * 0.4}M${l * 0.3},9H${l * 0.8}M${l * 0.6},-10H${l - 10}`, 3.5) + ring(l * 0.52, -2, 8, WEISS, 3.5),
    l => { let s = ""; for (let x = 20; x < l - 10; x += 52) s += kiste(x, -34, 12, 68, WEISS, 4); return s + [-42, 28].map(y => kiste(-34, y, l + 68, 15, WEISS, 5)).join(""); },
    l => kiste(-34, -11, l - 90, 22, WEISS, 5) + `<g transform="translate(${r1(l - 40)} 0) scale(-1 1)">` + form(`M96,-22H40C10,-36 -30,-74 -44,-84V84C-30,74 10,36 40,22H96Z`, WEISS, 5) + strich("M-38,-56L34,-14M-40,-20L36,-5M-40,18L36,6M-38,54L34,15", 4) + kiste(44, -25, 20, 50, INK, 4) + "</g>",
    l => form(`M70,-9L${l * 0.36},-34C${l * 0.6},-32 ${l - 90},-14 ${l - 50},-6V6C${l - 90},14 ${l * 0.6},32 ${l * 0.36},34L70,9Z`, INK, 5) + strich(`M110,-5L${l - 80},0M${l * 0.4},16L${l - 100},5`, 3, WEISS) + strich(`M${l - 50},0H${l + 24}`, 9) + strich("M76,0H-6Q-34,0 -34,24", 17) + strich("M76,0H-6Q-34,0 -34,24", 7, WEISS),
    l => kiste(-26, -21, l + 26, 42, WEISS, 5) + strich(`M14,6H${l * 0.5}M${l * 0.4},-7H${l - 30}`, 3.5) + form(`M${l - 6},-46h22v92h-22Z`, WEISS, 5)];
  /* Verband um jede Verbindung */
  const wickel = (p, i) => gedreht(p[0], p[1], 14 * (i % 2 ? 1 : -1), kiste(-36, -26, 72, 52, WEISS, 5) + strich("M-34,-10L34,-18M-34,6L34,-2M-34,21L34,13", 3.5) + (i % 2 ? strich("M34,-6l24,-12M34,2l22,12", 5) : ""));
  const haus_ = (f, R, w) => {
    const kipp = -w * 0.07, tee = 9 * Math.sin(f * 0.3) * Math.min(Math.abs(w) / 40, 1); let s = kiste(-330, -330, 660, 330, WEISS, 6) + form("M-380,-330L-250,-480H250L380,-330Z", INK, 5) + kiste(150, -540, 60, 90, WEISS, 5) + kiste(-350, -14, 700, 28, WEISS, 5);
    s += kiste(-280, -280, 330, 200, PAPIER, 5); const wohnt = stelle({ wer: "bommelmuetze", x: -170, y: 44, g: 2.9, blick: 40, lehne: -1.4 * kipp, augen: "punkt", ...(Math.abs(w) > 14 ? MIENE.staunt : { mund: "laecheln" }), lid: MENSCH.lid(f, 3), arme: [{}, { zu: [-88 + tee * 0.5, -108], hand: "faust", lage: "vorn", haelt: true }], ding: gedreht(-74 + tee, -112, -kipp * 2, form("M-20,-24H20L15,14H-15Z", WEISS, 4) + strich("M20,-16q16,4 -2,20", 4) + (Math.abs(w) > 14 ? "" : strich(`M-6,-34q${6 * Math.sin(f * 0.2)},-10 0,-20M7,-36q${6 * Math.sin(f * 0.2 + 1)},-10 0,-20`, 3)))});
    s += `<clipPath id="p125sc"><rect x="-278" y="-278" width="326" height="196"/></clipPath><g clip-path="url(#p125sc)">${wohnt.svg}</g>` + kiste(-280, -280, 330, 200, "none", 5) + kiste(-296, -82, 362, 18, WEISS, 5) + kiste(120, -250, 140, 236, WEISS, 5) + kiste(140, -230, 100, 90, WEISS, 3.5) + ring(236, -118, 8, INK, 3);
    /* der alte Pfosten: abgebrochen */
    return gedreht(0, 0, kipp, kiste(-268, 10, 40, 80, WEISS, 5) + form("M-268,88l10,22l9,-15l11,20l10,-27Z", WEISS, 5) + kiste(228, 10, 40, 46, WEISS, 5) + form("M228,54l9,20l11,-12l9,17l11,-25Z", WEISS, 5) + s);
  };
  return film("p125s", 262, function (f, R) {
    const blaettert = f - WEG, weg_ = haus(lin(f, WEG, 12)) * (1 - haus(lin(f, ZUR, 9))), n = f - WEG - 3, amp = n < 0 ? 0 : 88 * Math.min(1, n / 16) * (f < ZUR + 5 ? 1 : Math.exp(-(f - ZUR - 5) / 7));
    const an = Math.exp(-Math.max(f, 0) / 16) * 10, schwing = i => (amp + an) * (1 - i / 5.6) * (0.55 + 0.45 * (5 - i) / 5) * Math.sin(f * 0.46 + i * 0.75) * 1.5, P = K0.map((p, i) => i === 5 ? [p[0] - 0 * weg_, p[1] + 26 * weg_ * (1 + 0.3 * Math.sin(f * 0.46))] : [p[0] + schwing(i), p[1] + (amp ? 12 * weg_ * (5 - i) / 5 : 0)]);
    const [cx, cy, k] = f < 128 ? lauf(f, [[0, [960, 330, 1.12]], [22, [955, 400, 1.12]], [48, [930, 1080, 1.05]], [78, [950, 1880, 1.05]], [104, [1040, 2530, 1.45]], [128, [1050, 2545, 1.55]]]) : f < 182 ? zoomt(sanft(lin(f, 146, 30)), [1050, 2545, 1.55], [960, 1400, 0.362]) : zoomt(sanft(lin(f, 218, 32)), [960, 1400, 0.362], [1040, 2560, 1.6]); sicht(k);
    let s = ""; for (const [x, y, b, i] of [[230, 360, 300, 0], [1690, 200, 260, 1], [1600, 900, 330, 2], [250, 1180, 240, 1], [1660, 1640, 260, 0], [310, 1960, 300, 2], [-500, 700, 420, 1], [2500, 600, 400, 0], [-420, 1700, 380, 2], [2420, 1500, 420, 1], [-900, 1200, 300, 0], [2900, 2100, 300, 2]]) s += NATUR.wolke(x + f * 0.25, y, b, { form: i, strich: 5 * Q });
    s += steg(-300, 2200, YF - 90, YF + 70, 110, 30);
    /* Kette von unten nach oben gezeichnet, damit jedes Ding auf dem nächsten steht */
    for (let i = 4; i >= 0; i--) s += quer(P[i], P[i + 1], DING[i]);
    for (let i = 4; i > 0; i--) s += wickel(i === 3 ? punkt(P[3], P[4], 0.06) : P[i], i);
    s += bei(P[0][0], P[0][1] - 24, haus_(f, R, amp * Math.sin(f * 0.46)));
    /* unten: lehnt mit dem Rücken an der letzten Stütze und liest; der grüne Keil hält die Ferse */
    const lehnt = -9 * (1 - weg_), bl = sanft(lin(f, WEG + 6, 14)), zurueck = f > ZUR + 6, zeit = [FX + 24 * G, YF - 50 * G];
    const p = { wer: "schiebermuetze", x: FX, y: YF, g: G, blick: 90, lehne: lehnt, kopf: { neig: 7, dy: 0 }, augen: "punkt", mund: "ruhig", seh: f > WEG && f < WEG + 30 ? [0.9, 0.2] : [0.7, 0.7], brauen: f > WEG + 24 && f < ZUR ? "hoch" : undefined, lid: MENSCH.lid(f, 6), beine: [{ fuss: [FX + 9 * G, YF], winkel: 0 }, { fuss: [FX + 17 * G, YF - 3 * G], winkel: 0 }] };
    const zx = zeit[0] + 8 * weg_ * G * 0.6, zy = zeit[1], naheHand = f < WEG + 4 || f > WEG + 24 ? [zx - 4, zy + 34] : [mische(zx - 4, zx + 128, Math.sin(Math.PI * bl)), zy + 6 - 30 * Math.sin(Math.PI * bl)];
    p.arme = [{ zu: [zx - 6, zy + 40], hand: "faust", lage: "vorn", haelt: true }, { zu: [zx + 10, zy + 30], hand: "faust" }];
    const blattZ = 1 - 2 * bl, zeitung = form(`M${zx},${zy - 74}L${zx + 104},${zy - 88}V${zy + 58}L${zx},${zy + 74}Z`, WEISS, 5) + form(`M${zx + 14},${zy - 58}l76,-10v36l-76,11Z`, bl < 0.5 ? INK : WEISS, 3.5) + strich([0, 1, 2, 3, 4].map(i => `M${zx + 14},${zy - 4 + i * 15}l${i === 4 ? 40 : 76},${i === 4 ? -6 : -11}`).join(""), 3.5) + (bl > 0 && bl < 1 ? form(`M${zx},${zy - 74}L${r1(zx + 104 * blattZ)},${r1(zy - 88 - 26 * Math.sin(Math.PI * bl))}V${r1(zy + 58 - 26 * Math.sin(Math.PI * bl))}L${zx},${zy + 74}Z`, WEISS, 5) : "") + form(`M${zx},${zy - 74}l-30,-6v146l30,8Z`, WEISS, 5);
    s += form(`M${FX - 8 * G},${YF + 3}l${9 * G},0l0,${-5.4 * G}Z`, GRUEN, 4.5) + stelle({ ...p, ding: zeitung }).svg;
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1251 Türen nach Maß --------------------------------------------------- */
const p125tueren = (() => {
  const G = 3.75, YF = 890, X0 = 560, X1 = 1360, TO = 220, XM = 960, AUGE = 640, TX = X0 + 120, TB = 210, TH = 410, PX = TX + 34, PB = 142, PY = YF - 226, PH = 124, SX = PX + 26, SB = 90, SY = PY + 48, GX = TX + 60, GB = 90, GY = YF - 352;
  const BRIEF = 16, PAKET = 66, PERSON = 104, KLAVIER = 146, NEU = 226;
  /* Flügel mit Angel bei x = h, w Winkel in Grad, dreht nach innen: ein Punkt auf ihm wandert in die Tiefe */
  const innen = (h, w) => { const c = Math.cos(w * Math.PI / 180), s = Math.sin(w * Math.PI / 180); return ([x, y]) => { const z = Math.abs(x - h) * s, m = 1 / (1 + z / 1500); return [960 + (h + (x - h) * c - 960) * m + (h - 960) * (1 - m), AUGE + (y - AUGE) * m]; }; };
  const re = (x, y, b, h) => [[x, y], [x + b, y], [x + b, y + h], [x, y + h]];
  return film("p125u", 268, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [700, 690, 2.15]], [36, [705, 690, 2.05]], [70, [730, 680, 1.7]], [108, [780, 650, 1.36]], [142, [960, 585, 0.98]], [204, [960, 585, 0.98]], [230, [790, 640, 1.75]], [268, [782, 636, 1.85]]]); sicht(k);
    const auf = (ab, n, bis, m) => haus(lin(f, ab, n)) * (1 - haus(lin(f, bis, m))), wS = 70 * auf(BRIEF, 5, BRIEF + 17, 5), wP = 86 * auf(PAKET - 7, 7, PAKET + 13, 7), wT = 78 * auf(PERSON - 2, 9, PERSON + 27, 8), wG = 74 * auf(KLAVIER - 8, 16, KLAVIER + 52, 14), wA = auf(NEU + 14, 4, NEU + 36, 4);
    let s = steg(-60, 1980, YF - 70, YF + 120, 90, 28), innenRaum = "";
    /* Mauer mit Steinen */
    const mauer = kiste(-200, -40, X0 + 160, YF + 40, PAPIER, 5) + kiste(X1 + 40, -40, 800, YF + 40, PAPIER, 5) + kiste(-210, -60, 2340, 218, PAPIER, 0) + strich("M-200,158H2120", 5) + kiste(X0 - 40, TO - 60, 40, YF - TO + 50, WEISS, 5) + kiste(X1, TO - 60, 40, YF - TO + 50, WEISS, 5) + kiste(X0 - 70, TO - 62, X1 - X0 + 140, 44, WEISS, 5);
    let steine = ""; for (const [x, y] of [[120, 260], [330, 420], [80, 560], [390, 690], [210, 780], [1480, 300], [1660, 470], [1500, 640], [1720, 760], [420, 90], [1240, 70], [860, 100]]) steine += strich(`M${x},${y}h70M${x + 34},${y}v28h66M${x + 34},${y + 28}h-52`, 3.5);
    /* Klavier von hinten, geschoben; kommt von vorn und rollt hinein */
    const kl = f >= KLAVIER - 26 && f < KLAVIER + 66, ky = mische(1330, YF - 96, fahrt(f, KLAVIER - 26, 72, 0.14)), klavier = y => { let q = [-150, 128].map(x => ring(x + 11, y - 14, 14, INK, 4)).join("") + kiste(-190, y - 300, 380, 272, WEISS, 5) + kiste(-206, y - 322, 412, 30, INK, 5) + kiste(-150, y - 272, 300, 62, WEISS, 3.5) + kiste(-150, y - 116, 300, 66, WEISS, 3.5) + kiste(-204, y - 164, 408, 24, INK, 5) + kiste(-190, y - 194, 380, 32, WEISS, 5) + strich(Array.from({ length: 17 }, (_, i) => `M${-168 + i * 21},${y - 192}v28`).join(""), 2.5); for (let i = 0; i < 17; i++) if (![2, 6, 9, 13].includes(i)) q += ohne(-174 + i * 21, y - 192, 12, 17, INK); return bei(XM, 0, q); };
    const helfer = kl ? MENSCH.gang(f, { von: [XM, 1330 + 40], bis: [XM, YF - 56], ab: KLAVIER - 26, g: G * 1.06, takt: 72 / 7, schritt: 20, blick: 180 }) : 0;
    const schieber = kl ? (() => { const y = ky + 40, sch = f * PI2 / 21, st = q => Math.max(0, Math.sin(sch + q)) * 7 * G, faehrt = f < KLAVIER + 44; return stelle({ wer: "stirnband", x: XM - 104, y, g: G * 1.06, blick: 180, lehne: 0, vor: 0.24, huefte: [0, 1 + 0.8 * Math.sin(sch * 2)], beine: [0, 1].map(i => ({ fuss: [XM - 104 + (i ? -1 : 1) * 8 * G, y - (faehrt ? st(i * Math.PI) : 0)] })), arme: [-1, 1].map(q => ({ zu: [XM - 104 + q * 24 * G, ky - 47 * G], hand: "offen" })) }).svg; })() : "";
    const klSvg = kl ? klavier(ky) + schieber : "";
    /* Person, die hineingeht */
    let person = "", pDrin = false; if (f >= PERSON - 34 && f < PERSON + 38) { const mx = TX + TB / 2; const p = spiel(f, { wer: "bommelmuetze", x: 60, y: YF + 46, g: G, blick: 90, saat: 3, arme: HAENGT, augen: "punkt", mund: "ruhig" }, [[PERSON - 34, "geh", mx, { dauer: 34 }], [PERSON, 7, { blick: 180 }]]); if (f >= PERSON + 7) { const u = fahrt(f, PERSON + 7, 16), sch = (f - PERSON - 7) * PI2 / 16, y = mische(YF + 46, YF - 34, u), lauft = u < 1; p.y = y; p.beine = [0, 1].map(i => ({ fuss: [mx + (i ? -1 : 1) * 7.5 * G, y - (lauft ? Math.max(0, Math.sin(sch + i * Math.PI)) * 6 * G : 0)] })); p.blick = 180; } pDrin = f >= PERSON + 14; person = stelle(p).svg; }
    /* Innenraum: hinter kleinen Öffnungen schwarz, hinter dem ganzen Tor Raster */
    innenRaum = eck(re(X0, TO, X1 - X0, YF - TO), wG > 0 ? R : INK, 5) + (wG > 0 ? eck([[X0, YF], [X1, YF], [X1 - 130, YF - 110], [X0 + 130, YF - 110]], WEISS, 4) : "");
    s += `<clipPath id="p125uc"><rect x="${X0}" y="${TO}" width="${X1 - X0}" height="${YF - TO}"/></clipPath>` + innenRaum;
    const klDrin = kl && ky < YF + 6; if (klDrin) s += klSvg;
    if (pDrin) s += person;
    /* rechter Flügel */
    const flug = (x0, x1, h, w) => { const T = innen(h, w), z = (p, fill, d) => eck(p.map(T), fill, d); return z(re(x0, TO, x1 - x0, YF - TO), WEISS, 6) + z(re(x0 + 34, TO + 34, x1 - x0 - 68, 180), WEISS, 4) + strich([0.25, 0.5, 0.75].map(v => { const x = mische(x0 + 34, x1 - 34, v); return `M${ecken([T([x, TO + 34])])}L${ecken([T([x, TO + 214])])}`; }).join(""), 3.5); };
    s += flug(XM, X1, X1, wG); { const T = innen(X1, wG); s += eck(re(XM + 34, TO + 260, X1 - XM - 68, 180).map(T), WEISS, 4) + eck(re(XM + 34, TO + 470, X1 - XM - 68, YF - TO - 510).map(T), WEISS, 4) + strich([0.5].map(v => { const x = mische(XM + 34, X1 - 34, v); return `M${ecken([T([x, TO + 260])])}L${ecken([T([x, TO + 440])])}M${ecken([T([x, TO + 470])])}L${ecken([T([x, YF - 40])])}`; }).join(""), 3.5) + eck(re(XM + 14, YF - 330, 12, 90).map(T), INK, 3); }
    /* linker Flügel mit der Tür darin, darin die Klappe, darin der Schlitz */
    { const T = innen(X0, wG), z = (p, fill, d) => eck(p.map(T), fill, d); s += flug(X0, XM, X0, wG).replace(`fill="${WEISS}"`, wT > 1 || wP > 1 || wS > 1 || wA > 0.02 ? `fill="${WEISS}"` : `fill="${WEISS}"`) + eck(re(XM - 26, YF - 330, 12, 90).map(T), INK, 3);
      s += z(re(TX, YF - TH, TB, TH), INK, 5); if (pDrin && wT > 0) s += `<clipPath id="p125ut"><polygon points="${ecken(re(TX, YF - TH, TB, TH))}"/></clipPath><g clip-path="url(#p125ut)">${person}</g>`;
      const T2 = p => T(innen(TX, wT)(p)), z2 = (p, fill, d) => eck(p.map(T2), fill, d); s += z2(re(TX, YF - TH, TB, TH), WEISS, 5) + z2(re(TX + 20, YF - TH + 20, TB - 40, 118), WEISS, 3.5) + z2(re(TX + 20, YF - 84, TB - 40, 64), WEISS, 3.5) + (wT < 60 ? ring(...T2([TX + TB - 16, YF - 188]), 8, INK, 3) : "");
      /* Guckloch mit Augen */
      s += z2(re(GX, GY, GB, 34), INK, 4); if (wA > 0.05) { const bx = f < NEU + 20 ? 0 : f < NEU + 25 ? 0.2 : f < NEU + 30 ? 0.2 : 0, by = f < NEU + 21 ? -0.1 : f < NEU + 29 ? 0.9 : -0.3; s += [26, 64].map(d => { const [x, y] = T2([GX + d, GY + 17]); return `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="13" ry="${r1(13 * wA)}" fill="${WEISS}"/><circle cx="${r1(x - 4)}" cy="${r1(y + by * 5)}" r="${r1(5.5 * wA)}" fill="${INK}"/>`; }).join(""); }
      const sch = 1 - wA; if (sch > 0.03) s += z2(re(GX, GY, GB * sch, 34), WEISS, 4) + (sch > 0.9 ? strich(`M${ecken([T2([GX + 12, GY + 17])])}L${ecken([T2([GX + 34, GY + 17])])}`, 4) : "");
      /* Klappe fürs Paket, Angel oben */
      const oben = (x, y0, w) => ([a, b]) => { const c = Math.cos(w * Math.PI / 180), si = Math.sin(w * Math.PI / 180), m = 1 / (1 + (b - y0) * si / 700), M = x; return T2([M + (a - M) * m, y0 + (b - y0) * c * m]); };
      s += z2(re(PX, PY, PB, PH), INK, 4.5); const PK = f >= PAKET && f < PAKET + 13, T3 = oben(PX + PB / 2, PY, wP), z3 = (p, fill, d) => eck(p.map(T3), fill, d); if (PK) s += "@P@";
      s += z3(re(PX, PY, PB, PH), WEISS, 4.5); const T4 = p => { const o = oben(SX + SB / 2, SY, 0); const c = Math.cos(wS * Math.PI / 180); return T3([p[0], SY + (p[1] - SY) * c]); }; s += z3(re(SX - 8, SY - 8, SB + 16, 38), WEISS, 3.5) + z3(re(SX, SY, SB, 22), INK, 3.5) + "@B@" + eck(re(SX, SY, SB, 22).map(T4), GRUEN, 3.5); }
    s += mauer + steine;
    /* Brief */
    let brief = ""; const bu = lin(f, BRIEF + 5, 9); if (f < 60) {
      const p = spiel(f, { wer: "schirmmuetze", x: SX - 118, y: YF + 40, g: G, blick: 90, saat: 5, arme: HAENGT, augen: "punkt", mund: "ruhig" }, [[BRIEF + 24, "geh", [[-160, YF + 44]], { dauer: 30 }]]), hin = sanft(lin(f, 4, 10)) * (1 - sanft(lin(f, BRIEF + 17, 6))), hx = mische(p.x + 12 * G, SX - 16 + 26 * bu, hin), hy = mische(YF - 34 * G, SY + 12, hin);
      if (f < BRIEF + 24) p.arme = [{ zu: [hx, hy], hand: "zeigen", lage: "vorn", haelt: true }, {}]; if (f >= BRIEF + 14) p.mund = "laecheln"; const H = f < BRIEF + 24 ? stelle({ ...p, ding: "@@" }).haende[0] : [0, 0];
      const br = f < BRIEF + 14 ? (() => { const b = 74, x = H[0] + 2, l = Math.max(4, Math.min(b, (SX + 40) - x)); return form(`M${r1(x)},${r1(H[1] - 26)}h${r1(l)}v44h${r1(-l)}Z`, WEISS, 4) + strich(`M${r1(x)},${r1(H[1] - 26)}l${r1(l * 0.5)},22l${r1(l * 0.5)},-22`, 3.5); })() : ""; brief = stelle({ ...p, ding: br }).svg;
    }
    s = s.replace("@B@", "");
    /* Paket */
    let paket = ""; const kasten = (x, y, m = 1) => gedreht(x, y, 0, kiste(-54, -92, 108, 92, WEISS, 5) + kiste(-11, -92, 22, 92, INK, 0) + strich("M22,-22h20M22,-34h20", 3.5), m); if (f >= PAKET - 26 && f < PAKET + 46) {
      const zx = PX + PB / 2, p = spiel(f, { wer: "ein-zopf-vorn", x: 1080, y: YF + 40, g: G, blick: 270, saat: 8, arme: HAENGT, augen: "punkt", mund: "ruhig" }, [[PAKET - 28, "geh", zx + 148, { dauer: 24 }], [PAKET + 14, 7, { blick: 90 }], [PAKET + 21, "geh", 1700, { dauer: 40 }]]), u = sanft(lin(f, PAKET - 3, 9)), v = lin(f, PAKET + 5, 5);
      const ort = [mische(p.x - 27 * G, zx, u), mische(YF - 24 * G, PY + PH - 4, u)]; if (f < PAKET + 14) { const los = sanft(lin(f, PAKET + 6, 6)); p.arme = [{ zu: [ort[0] + 34, ort[1] - 40], hand: "offen" }, { zu: [ort[0] + 56 + 20 * los, ort[1] - 26], hand: "offen", lage: "vorn", haelt: true }]; p.lehne = 7 * u * (1 - los); }
      const stk = f < PAKET + 10 ? kasten(ort[0], ort[1] - 10 * v, 1 - 0.3 * v) : ""; if (f >= PAKET + 5) s = s.replace("@P@", stk); paket = stelle({ ...p, ding: f < PAKET + 5 ? stk : undefined }).svg;
    }
    s = s.replace("@P@", "") + brief + paket + (pDrin ? "" : person) + (kl && !klDrin ? klSvg : "");
    /* Neugierige Person: beugt sich vor, das Guckloch öffnet sich, mustert, schließt */
    if (f >= NEU - 20) { const zx = TX - 74, v = haus(lin(f, NEU + 6, 9)) * (1 - 0.8 * haus(lin(f, NEU + 17, 7))); const p = spiel(f, { wer: "seitenscheitel", x: 160, y: YF + 44, g: G, blick: 90, saat: 9, arme: HAENGT, augen: "punkt", mund: "ruhig" }, [[NEU - 20, "geh", zx, { dauer: 25 }]]); if (f >= NEU + 5) { p.lehne = 9 * v; p.kopf = { neig: -4 * v, dy: 0 }; p.seh = [0.9, 0]; const M = f > NEU + 15 ? (f < NEU + 37 ? { augen: "gross", brauen: "hoch", mund: "klein" } : { augen: "punkt", brauen: "hoch", mund: "schief" }) : { augen: "punkt", brauen: undefined, mund: "ruhig" }; Object.assign(p, M); p.arme = [{ von: {}, nach: { winkel: [-20, 60], hand: "locker" }, t: v }, { von: {}, nach: { winkel: [-20, 60], hand: "locker" }, t: v }]; } s += stelle(p).svg; }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1252 Universalschlüssel auf Reisen ------------------------------------ */
const p125schluessel = (() => {
  const G = 4.1, YF = 930, X = [300, 640, 980, 1320, 1660], SX = 2090, SB = 330, SO = 300, GIB = [18, 40, 57, 70], HAENG = 96, ZU = 104, KLACK = 116, REIN = 168, SW = 200, HAKEN = [SX - 100, 655], LOCH = [SX - SB / 2 + 44, 640];
  /* Schlüssel, Griff bei (0, 0), Bart unten; grünes Schild am Band */
  const schluessel = (x, y, w, g = 1, schild = 0) => gedreht(x, y, w, form("M-5,26H5V118H34V104H24V92H34V78H5M-5,26V118H5", WEISS, 4) + form("M-7,24H7V120H36V106H27V95H36V80H7V24Z", WEISS, 4.5) + ring(0, 0, 27, WEISS, 5) + ring(0, 0, 13, PAPIER, 4) + gedreht(-8, 10, schild, strich("M0,0V22", 3.5) + form("M-13,22H13V56H-13Z", GRUEN, 4)), g);
  const lochform = (x, y, g) => `M${r1(x - 5 * g)},${r1(y + 3 * g)}L${r1(x - 8 * g)},${r1(y + 26 * g)}H${r1(x + 8 * g)}L${r1(x + 5 * g)},${r1(y + 3 * g)}A${r1(10 * g)},${r1(10 * g)} 0 1 0 ${r1(x - 5 * g)},${r1(y + 3 * g)}Z`;
  const schrank = (f, R, tuer) => {
    const x = SX - SB / 2, w = tuer * Math.PI / 180, zeig = Math.cos(w), b = SB - 24, h = YF - SO - 44, hx = x + SB - 12; let s = kiste(x - 12, SO - 26, SB + 24, 28, WEISS, 5) + kiste(x, SO, SB, YF - SO, WEISS, 5) + kiste(x + 12, SO + 14, b, h, R, 4) + strich(`M${HAKEN[0] - 26},${HAKEN[1] - 34}h52M${HAKEN[0]},${HAKEN[1] - 34}v14q0,12 -10,10`, 6);
    const vor = () => { const e = hx - b * zeig, d = 46 * Math.sin(w); let t = eck([[hx, SO + 14], [e, SO + 14 - d], [e, SO + 14 + h + d], [hx, SO + 14 + h]], WEISS, 5); const P = (u, v) => [hx - (b - u) * zeig, mische(SO + 14 - d * (1 - u / b), SO + 14 + h + d * (1 - u / b), v / h)], r = (u, v, m, n, fi, wi) => eck([P(u, v), P(u + m, v), P(u + m, v + n), P(u, v + n)], fi, wi);
      t += r(96, 40, b - 130, h * 0.4, WEISS, 3.5) + r(96, h * 0.4 + 70, b - 130, h * 0.6 - 110, WEISS, 3.5) + r(14, 262, 48, 128, WEISS, 4); if (tuer < 40) t += `<path d="${lochform(LOCH[0] - 10, LOCH[1] - 14, 1.5)}" fill="${INK}"/>`; return t; };
    return { hinten: s, vorn: vor() };
  };
  return film("p125k", 262, function (f, R) {
    if (f >= SW) {
      /* im Schrank: Blick zurück durchs Schlüsselloch */
      Q = 1; const n = f - SW, z = 1 + 0.02 * n / 56, lid = [12, 34, 40].some(t => n >= t && n < t + 4), sx = n < 8 ? 0 : n < 24 ? 1 : n < 30 ? 0.2 : 1, sch = 7 * Math.exp(-n / 26) * Math.sin(n * 0.32), gx = 660, gy = 430;
      let s = `<rect x="-20" y="-20" width="1960" height="1120" fill="${R}"/>` + form(lochform(gx, gy, 21), WEISS, 8) + `<clipPath id="p125kl"><path d="${lochform(gx, gy, 21)}"/></clipPath><g clip-path="url(#p125kl)">` + form(`M${gx + 60},${gy - 260}C${gx + 330},${gy - 60} ${gx + 300},${gy + 420} ${gx - 60},${gy + 640}H${gx - 500}V${gy - 300}Z`, WEISS, 9);
      s += lid ? strich(`M${gx - 40 + sx * 14},${gy + 6}q46,16 92,0`, 10) : `<ellipse cx="${gx + 6 + sx * 20}" cy="${gy + 4}" rx="38" ry="56" fill="${INK}"/>`; s += strich(`M${gx - 62},${gy - 98 + (n > 30 ? 8 : 0)}Q${gx},${gy - 146} ${gx + 84},${gy - 128 + (n > 30 ? -16 : 0)}`, 10) + "</g>";
      return s + strich("M1040,-20H1560M1300,-20V96q0,46 -40,40", 20) + schluessel(1290, 150, sch, 4.4, -sch * 1.6);
    }
    const [cx, cy, k] = f < REIN - 26 ? lauf(f, [[0, [420, 640, 1.9]], [16, [470, 640, 1.8]], [40, [830, 640, 1.65]], [70, [1500, 630, 1.45]], [92, [1850, 620, 1.35]], [REIN - 26, [1880, 615, 1.4]]]) : zoomt(haus(lin(f, REIN - 26, SW - REIN + 26)) ** 1.4, [1880, 615, 1.4], [LOCH[0] - 10, LOCH[1] - 18, 130]); sicht(Math.min(k, 12));
    const tuer = f < ZU ? 74 : 74 * (1 - lin(f, ZU, KLACK - ZU) ** 1.6), S = schrank(f, R, Math.max(tuer, 0)); let s = steg(-300, 2700, YF - 64, YF + 60, 60, 26);
    for (const [x, y] of [[160, 200], [760, 170], [1330, 200]]) s += kiste(x, y, 170, 190, WEISS, 5) + kiste(x + 20, y + 20, 130, 150, WEISS, 3.5) + strich(`M${x + 40},${y + 60}h90M${x + 40},${y + 84}h70M${x + 40},${y + 108}h90`, 3.5);
    s += S.hinten; const m = i => [(X[i] + X[i + 1]) / 2, YF - 52 * G]; let hin = "", key = null;
    /* wer den Schlüssel gerade hat: Übergabepunkte und dazwischen quer vor der Brust */
    const nimmt = i => i ? GIB[i - 1] : -20, gibt = i => i < 4 ? GIB[i] : HAENG, L = X.map((x, i) => {
      const t0 = nimmt(i), t1 = gibt(i), brust = [x, YF - 46 * G], P = { wer: ["seitenscheitel", "zwei-knoten", "vollbart", "bob-mit-pony", "runde-brille"][i], x, y: YF + 10, g: G, blick: 0, saat: i * 3 + 1, augen: "punkt", mund: "ruhig" };
      if (f < t0 - 30 && i > 2 && k > 1.5) return { svg: "" };
      const links = i ? m(i - 1) : [x - 80, YF - 44 * G], rechts = i < 4 ? m(i) : [x + 100, YF - 60 * G], u = i ? sanft(lin(f, t0 - 9, 8)) : 1, quer = lin(f, t0 + 1, (t1 - t0) * 0.42), geb = sanft(lin(f, t0 + 1 + (t1 - t0) * 0.42, (t1 - t0) * 0.5)), weg_ = sanft(lin(f, t1 + 2, 8));
      const p = i === 4 ? spiel(f, { ...P, arme: HAENGT }, [[72, 7, { blick: 90 }], [KLACK + 6, 7, { blick: 30 }], [KLACK + 30, 6, { blick: 90 }]]) : { ...P, blick: mische(f < t0 ? -34 : -10, 34, f < t0 ? 0 : klemme(quer + geb)), lid: MENSCH.lid(f, i + 2) };
      const hat = f >= t0 && f < t1; let ort;
      if (i < 4) { p.mund = f < t0 ? "laecheln" : "ruhig"; p.seh = f < t0 ? [-0.8, 0.2] : [0.8, 0.2]; ort = f < t0 ? links : quer < 1 ? punkt(links, brust, sanft(quer)) : punkt(brust, rechts, geb);
        p.arme = [{ von: {}, nach: { zu: f < t0 ? links : punkt(links, [x - 10, brust[1]], sanft(quer)), hand: "greifen", lage: "vorn", haelt: true }, t: u * (1 - sanft(lin(f, t0 + 2 + (t1 - t0) * 0.42, 6))), hand: "greifen", lage: "vorn" }, { von: {}, nach: { zu: quer < 1 ? [x + 14, brust[1] + 4] : ort, hand: "greifen", lage: "vorn", haelt: true }, t: f < t0 ? 0 : quer < 1 ? sanft(quer) : 1 - weg_, hand: "greifen", lage: "vorn" }];
        if (!i && f < 10) p.arme[0] = {}; if (f > t1 + 6) { p.mund = "laecheln"; }
      } else {
        const h = HAKEN, vh = sanft(lin(f, 80, 14)), z0 = [x + 26 * G, YF - 48 * G]; ort = f < 74 ? punkt(links, [x, brust[1]], sanft(lin(f, t0, 6))) : f < 80 ? punkt([x, brust[1]], z0, sanft(lin(f, 74, 6))) : punkt(z0, [h[0] - 8, h[1] - 16], vh);
        const lehn = 13 * sanft(lin(f, 84, 9)) * (1 - sanft(lin(f, HAENG + 2, 7))); if (f < KLACK + 6) p.lehne = lehn; const drueckt = sanft(lin(f, HAENG + 2, 6)) * (1 - sanft(lin(f, KLACK + 3, 5))), hx = SX + SB / 2 - 12 - (SB - 24) * Math.cos(Math.max(tuer, 0) * Math.PI / 180);
        p.x = x + 170 * sanft(lin(f, 78, 14)) - 0; if (f >= 78 && f < 92) { const T = tritt(f, 78, 14, x, x + 170, YF + 10, G, 90); p.x = T.x; p.beine = T.beine; } else if (f >= 92) p.beine = undefined;
        if (f < 72) p.arme = [{ von: {}, nach: { zu: f < t0 ? links : ort, hand: "greifen", lage: "vorn", haelt: true }, t: u, hand: "greifen", lage: "vorn" }, {}]; else if (f < HAENG + 2) p.arme = [{ zu: ort, hand: "greifen", lage: "vorn", haelt: true }, {}]; else if (f < KLACK + 8) p.arme = [{ von: {}, nach: { zu: [Math.min(hx - 8, p.x + 32 * G), YF - 52 * G], hand: "offen", lage: "vorn" }, t: Math.max(drueckt, 1 - lin(f, HAENG + 2, 6)) }, {}];
        if (f >= KLACK + 6) { const kl = f < KLACK + 26, r = Math.abs(Math.sin((f - KLACK - 6) * 0.55)) * 9; if (kl && f > KLACK + 12) p.arme = [[-1, 1], [1, -1]].map(([q]) => ({ zu: [p.x + 30 + q * 8, YF - 40 * G + q * r], hand: "offen", lage: "vorn" })); p.augen = kl ? "froh" : "gross"; p.mund = kl ? "lachen" : f < KLACK + 34 ? "staunen" : "welle"; p.brauen = kl ? undefined : "sorge"; if (!kl) { const a = sanft(lin(f, KLACK + 30, 7)); p.arme = [{ von: {}, nach: { winkel: [34, 82], hand: "offen" }, t: a }, { von: {}, nach: { winkel: [34, 82], hand: "offen" }, t: a }]; p.seh = f < KLACK + 38 ? [0.5, 1] : [0.9, 0]; } }
      }
      const H = hat || i === 4 && f < HAENG + 2 ? stelle({ ...p, ding: "@@" }).haende[i < 4 ? (f < t0 ? 0 : quer < 1 ? 0 : 1) : 0] : null; const an = f >= t0 && f < t1;
      if (an) key = [H[0], H[1] + 8, 8 * Math.sin(f * 0.7) * (1 - 0)];
      return { svg: stelle({ ...p, ding: an ? "@K@" : undefined }).svg };
    });
    const hing = f >= HAENG, sw = hing ? 16 * Math.exp(-(f - HAENG) / 12) * Math.cos((f - HAENG) * 0.5) : 0;
    if (hing) s += schluessel(HAKEN[0] - 8, HAKEN[1] + 8, sw, 1, -sw);
    const ks = key ? schluessel(key[0], key[1], key[2], 1, -key[2] * 2) : "", per = L.map(q => q.svg.replace("@K@", ks));
    s += (f < ZU ? S.vorn + per.join("") : per.slice(0, 4).join("") + S.vorn + per[4]) + schlag(f - KLACK, LOCH[0] - 60, LOCH[1] - 70, 24, 6, Math.PI * 0.7, Math.PI * 1.4, 30, 5);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1253 Papiertüten ---------------------------------------------------- */
const p125tueten = (() => {
  const G = 3.1, GG = 6.1, YF = 900, X1 = 560, X2 = 830, X3 = 1270, LATTE = 1640, HOLT = [26, 38], TREFF = 158, DUCK = 176;
  /* Tüte, Mitte des Kopfs bei (0, 0); blick dreht die Löcher mit, seh ist der Blick darin, knick staucht sie */
  const tuete = (x, y, g, w, blick = 0, seh = [0, 0], lid = 0, knick = 0, wach = 1) => {
    const b = 19.5 * g, o = (-24 + 7 * knick) * g, u = 17 * g, a = blick * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), n = 11; let d = `M${-b * 0.97},${r1(o)}H${b * 0.97}L${r1(b + 3 * knick * g)},${r1((o + u) / 2)}L${b},${u}`;
    for (let i = 1; i <= n; i++) d += `L${r1(b - 2 * b * (i - 0.5) / n)},${r1(u + 2.6 * g)}L${r1(b - 2 * b * i / n)},${r1(u)}`;
    let t = form(d + `L${r1(-b - 3 * knick * g)},${r1((o + u) / 2)}Z`, WEISS, 5) + strich(`M${-b * 0.97},${r1(o + 5.5 * g)}H${b * 0.97}`, 3.5) + (knick > 0.1 ? strich(`M${-b},${r1(-12 * g)}L${-b * 0.3},${r1(-9 * g)}L${b * 0.2},${r1(-12.5 * g)}L${b},${r1(-9.5 * g)}`, 3.5) : "");
    if (Math.abs(s) > 0.3) t += strich(`M${r1(-s * b * 0.55)},${r1(o + 5.5 * g)}V${r1(u)}`, 3);
    if (c > -0.2) for (const q of [-1, 1]) { const ex = (q * 6.6 * c + 13 * s) * g, r = 4.4 * g, rx = r * Math.max(0.55, Math.abs(c)); if (Math.abs(ex) > b * 0.9) continue; t += `<ellipse cx="${r1(ex)}" cy="${r1(-1.5 * g)}" rx="${r1(rx)}" ry="${r1(r)}" fill="${INK}"/>` + (lid || !wach ? "" : `<ellipse cx="${r1(ex + seh[0] * 1.7 * g)}" cy="${r1(-1.5 * g + seh[1] * 1.7 * g)}" rx="${r1(rx * 0.5)}" ry="${r1(r * 0.5)}" fill="${WEISS}"/>`); }
    return gedreht(x, y, w, t);
  };
  const latte = (y, n) => {
    let s = kiste(LATTE - 20, 150, 40, YF - 150, WEISS, 5) + kiste(LATTE - 90, YF - 12, 180, 30, INK, 5); for (let i = 0; i < 14; i++) s += strich(`M${LATTE - 20},${YF - 60 - i * 50}h${i % 2 ? 14 : 26}`, 3.5);
    return s + kiste(LATTE - 440, y - 20, 420, 20, WEISS, 5) + kiste(LATTE - 34, y - 42, 68, 56, GRUEN, 5) + strich(`M${LATTE - 12},${y - 14}h24`, 4) + schlag(n, X3, y - 26, 70, 7, Math.PI + 0.35, PI2 - 0.35, 34, 6);
  };
  return film("p125t", 246, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [696, 730, 2.3]], [104, [700, 726, 2.34]], [146, [1010, 548, 1.12]], [246, [1010, 548, 1.14]]]); sicht(k);
    let s = steg(440, 1790, YF - 62, YF + 62, 70, 26);
    /* die große Figur duckt sich zweimal */
    const d1 = haus(lin(f, DUCK, 12)), d2 = haus(lin(f, DUCK + 26, 12)), duck = 0.62 * d1 + 0.38 * d2 + feder(f - DUCK - 12, 0.05, 0.6, 7), stoss = feder(f - TREFF, 1, 0.6, 6);
    const C = { wer: "", x: X3, y: YF, g: GG, blick: mische(0, -14, sanft(lin(f, 118, 12))), vor: 0.5 * duck, huefte: [0, 11.5 * duck + 0.8 * stoss], kopf: { neig: 0, dy: 2.5 * duck }, beine: [-1, 1].map(q => ({ fuss: [X3 + q * (8.5 + 3 * duck) * GG, YF] })), arme: [-1, 1].map(q => ({ von: {}, nach: { zu: [X3 + q * 13 * GG, YF - 25 * GG], hand: "locker" }, t: klemme(duck) })) };
    const Ck = stelle({ ...C, ding: "@@" }).kopf, oben = Ck[1] - 24 * GG;
    const knick = f < TREFF ? 0 : 0.55 * Math.exp(-(f - TREFF) / 6) + 0.25 + 0.6 * duck * 0.8;
    s += latte(f < TREFF ? mische(180, oben, lin(f, 142, TREFF - 142) ** 2) : oben + 7 * knick * GG, f - TREFF);
    const lidC = [150, 196, 226].some(q => f >= q && f < q + 4) ? 1 : 0;
    s += stelle({ ...C, vorn: tuete(Ck[0], Ck[1], GG, 1.4 * Math.sin(f * 0.05), C.blick, f < 146 ? [-0.9, 0.7] : f < 172 ? [0, -1] : f < 214 ? [f < 196 ? -1 : 1, 0.1] : [-0.9, 0.8], lidC, knick) }).svg;
    /* die beiden kleinen */
    const klein = (i, wer, xa, xb, holt) => {
      const auf = f >= holt + 20, vorn = i ? -1 : 1, g = G;
      let p = spiel(f, { wer: auf ? "" : wer, x: xa, y: YF, g, blick: 0, saat: i * 4 + 2, arme: HAENGT, augen: "punkt", mund: "laecheln" }, [[8 + i * 6, 6, { blick: i ? -30 : 30 }], [holt - 4, 6, { blick: 0 }],
        [67, "geh", [[(xa + xb) / 2, YF + 44 * vorn], [xb, YF]], { dauer: 21 }], [89, "geh", [[(xa + xb) / 2, YF - 44 * vorn], [xa, YF]], { dauer: 19 }], [108, 7, { blick: 0 }], [116 + i * 3, 9, { blick: 62 }], [192 + i * 4, 9, { blick: i ? -50 : 50 }], [218 + i * 3, 9, { blick: i ? 58 : 58 }]]);
      const K = stelle({ ...p, ding: "@@" }).kopf;
      if (!auf) {
        /* Rand der Tüte: erst vor dem Bauch, dann hoch über den Kopf, dann herunter */
        const u1 = sanft(lin(f, holt, 8)), u2 = sanft(lin(f, holt + 9, 9)), rand = mische(mische(22, 87, u1), 64.4, u2), y = YF - rand * g, hin = sanft(lin(f, holt + 18, 2));
        const gr = [-1, 1].map(q => ({ zu: [p.x + q * 17.5 * g, y], hand: "faust", haelt: true, lage: "vorn" })); p.arme = gr; p.mund = f > holt ? "gepresst" : "laecheln";
        p[u1 > 0.2 ? "vorn" : "ding"] = ""; const t = tuete(p.x, y - 17 * g, g, 0, 0, [0, 0], 0, 0, 0);
        return [p.y, stelle({ ...p, vorn: undefined, ding: t }).svg];
      }
      const ab = sanft(lin(f, holt + 20, 8)); if (ab < 1) p.arme = [-1, 1].map(q => ({ von: { zu: [p.x + q * 17.5 * g, YF - 64.4 * g], hand: "faust" }, nach: {}, t: ab }));
      const seh = f < 60 ? [i ? -1 : 1, 0] : f < 112 ? [0, 0] : f < 192 ? [0.6, -1] : f < 218 ? [i ? -1 : 1, 0] : [0.7, -0.8], lid = [holt + 24, holt + 30, 110 + i * 6, 170 + i * 9, 206].some(q => f >= q && f < q + 4) ? 1 : 0;
      return [p.y, stelle({ ...p, vorn: tuete(K[0], K[1], g, 0, ((p.blick + 180) % 360 + 360) % 360 - 180, seh, lid, 0) }).svg];
    };
    s += [klein(0, "dutt", X1, X2, HOLT[0]), klein(1, "schirmmuetze", X2, X1, HOLT[1])].sort((a, b) => a[0] - b[0]).map(q => q[1]).join("");
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1254 Rahmen mit Namensschild ------------------------------------------ */
const p125rahmen = (() => {
  const G = 4.3, YF = 960, RX = 1080, RY = 360, RB = 400, RH = 440, SY = 664, FX = 560, BX = 440, BY = 320, RAD1 = [30, 78], KOMMT = 84, DENKT = 146, RAD2 = [172, 196], NOCH = 222;
  const zug = (x, y, b, h, n) => { let d = `M${x - b / 2},${y - h / 2}`; for (let i = 1; i <= n; i++) d += `L${r1(x + (i % 2 ? b / 2 : -b / 2))},${r1(y - h / 2 + h * i / n)}`; return d; };
  const ort = (x, y, b, h, n, u) => { const i = Math.min(Math.floor(u * n), n - 1), t = u * n - i, a = j => [x + (j % 2 ? b / 2 : -b / 2), y - h / 2 + h * j / n]; return punkt(a(i), a(i + 1), sanft(t)); };
  /* Maske: was der Gummi überfahren hat, ist weg */
  const maske = (id, x, y, b, h, n, dick, u) => { const i = Math.min(Math.floor(u * n), n), P = Array.from({ length: i + 1 }, (_, j) => [x + (j % 2 ? b / 2 : -b / 2), y - h / 2 + h * j / n]); if (u < 1 && u > 0) P.push(ort(x, y, b, h, n, u)); return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-300" width="2400" height="1700"><rect x="-200" y="-300" width="2400" height="1700" fill="#fff"/>${u > 0 ? `<path d="${zieh(P)}" fill="none" stroke="#000" stroke-width="${dick}" stroke-linecap="round" stroke-linejoin="round"/>` : ""}</mask>`; };
  const blasenrand = (() => { const n = 11, a = i => { const w = -Math.PI / 2 + (i + 0.5) * PI2 / n; return [BX + 200 * Math.cos(w), BY - 4 + 172 * Math.sin(w)]; }; let d = "M" + ecken([a(0)]); for (let i = 1; i <= n; i++) { const p = a(i - 1), q = a(i), l = Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.56; d += `A${r1(l)},${r1(l)} 0 0 1 ${ecken([q])}`; } return d + "Z"; })();
  const bildnis = (f, x, y, g, mehr) => stelle({ wer: "zwei-flechtzoepfe", x, y, g, blick: 0, lid: MENSCH.lid(f, 5), augen: "punkt", mund: "laecheln", ...mehr }).svg;
  return film("p125r", 266, function (f, R, S) {
    const [cx, cy, k] = lauf(f, [[0, [1080, 420, 1.75]], [30, [1084, 430, 1.7]], [70, [1080, 460, 1.55]], [106, [900, 560, 1.06]], [136, [930, 560, 1.2]], [170, [860, 540, 1.12]], [234, [860, 540, 1.14]], [266, [862, 540, 1.15]]]); sicht(k);
    const u1 = lin(f, RAD1[0], RAD1[1] - RAD1[0]), u2 = lin(f, RAD2[0], RAD2[1] - RAD2[0]), n1 = 9, n2 = 8;
    let s = steg(-100, 2020, YF - 60, YF + 70, 60, 26) + [[1560, 250, 190, 240], [1810, 330, 150, 170], [-150, 230, 190, 210]].map(([x, y, b, h], i) => kiste(x, y, b, h, WEISS, 6) + kiste(x + 20, y + 20, b - 40, h - 40, i === 1 ? R : WEISS, 3.5) + kiste(x + b / 2 - 40, y + h + 22, 80, 26, WEISS, 4) + strich(`M${x + b / 2 - 24},${y + h + 35}h48`, 3.5) + (i !== 1 ? strich(`M${x + 34},${y + h - 40}l${b * 0.22},${-h * 0.36}l${b * 0.16},${h * 0.2}l${b * 0.12},${-h * 0.12}l${b * 0.16},${h * 0.28}`, 4) : "")).join("");
    /* Rahmen, Leinwand, Bildnis mit Maske */
    s += strich(`M${RX - 110},${RY - RH / 2 - 26}L${RX},${RY - RH / 2 - 84}L${RX + 110},${RY - RH / 2 - 26}`, 4) + ring(RX, RY - RH / 2 - 88, 8, INK, 3) + kiste(RX - RB / 2 - 34, RY - RH / 2 - 34, RB + 68, RH + 68, INK, 5) + strich(`M${RX - RB / 2 - 17},${RY - RH / 2 - 17}h${RB + 34}v${RH + 34}h${-RB - 34}Z`, 4, WEISS) + kiste(RX - RB / 2, RY - RH / 2, RB, RH, WEISS, 5);
    const G1 = ort(RX, RY + 10, 330, 380, n1, u1), nah = f > 14 && f < RAD1[1], seh = f < 14 ? [0, 0] : [klemme((G1[0] - RX) / 150, -1, 1), klemme((G1[1] - RY + 60) / 150, -1, 1)];
    if (u1 < 1) s += `<clipPath id="p125rc"><rect x="${RX - RB / 2 + 2}" y="${RY - RH / 2 + 2}" width="${RB - 4}" height="${RH - 4}"/></clipPath>` + maske("p125rm", RX, RY + 10, 330, 380, n1, 74, u1) + `<g clip-path="url(#p125rc)"><g mask="url(#p125rm)">` + bildnis(f, RX, RY + 540, 6.6, nah ? { seh, augen: "gross", brauen: "sorge", mund: f > 24 ? "welle" : "klein" } : {}) + "</g></g>";
    else s += strich(`M${RX - 120},${RY - 130}l26,-12M${RX + 96},${RY + 150}l30,-10M${RX - 60},${RY + 60}l14,-6`, 2.5);
    s += kiste(RX - 105, SY - 27, 210, 54, GRUEN, 5) + strich(`M${RX - 66},${SY - 5}h${84}M${RX + 32},${SY - 5}h34M${RX - 66},${SY + 11}h60`, 5) + [-1, 1].map(q => ring(RX + q * 90, SY, 4.5, INK, 2)).join("");
    /* Krümel */
    const kr = (x0, y0, a, b, dauer, um) => { for (let i = 0; i < 16; i++) { const t = a + (b - a) * i / 16, n = f - t; if (n < 0 || n > dauer) continue; const x = x0 + (zufall(i * 3) - 0.5) * um + (zufall(i) - 0.5) * 3 * n, y = y0(i) + 0.55 * n * n; if (y < YF) s += gedreht(x, y, i * 40 + n * 9, strich("M-6,0q6,-5 12,0", 4)); } };
    kr(RX, i => RY - 180 + 24 * i, RAD1[0], RAD1[1], 40, 330); kr(BX, i => BY - 100 + 12 * i, RAD2[0], RAD2[1], 40, 300);
    /* Besucherin mit Gedankenblase */
    if (f >= KOMMT) {
      const wer = "beanie", liest = sanft(lin(f, 122, 8)) * (1 - sanft(lin(f, DENKT - 4, 8))) + sanft(lin(f, 206, 7)) * (1 - sanft(lin(f, NOCH - 2, 7)));
      const p = spiel(f, { wer, x: -260, y: YF + 14, g: G, blick: 90, saat: 4, arme: HAENGT, augen: "punkt", mund: "ruhig" }, [[KOMMT, "geh", FX + 90, { dauer: 32 }]]);
      p.lehne = (p.lehne || 0) + 15 * liest; if (f > 116) { p.seh = liest > 0.4 ? [1, 0.3] : [0.8, -0.8]; p.kopf = { neig: liest > 0.4 ? 4 : -7, dy: 0 }; const da = f >= DENKT + 2 && f < RAD2[0] + 6 || f >= NOCH + 4; p.mund = da ? "laecheln" : f > RAD2[0] && f < 206 ? "staunen" : liest > 0.4 ? "klein" : "schief"; p.brauen = da || f < DENKT ? "hoch" : f < 206 ? "sorge" : "hoch"; if (da) p.seh = [-0.6, -0.8]; const zg = sanft(lin(f, NOCH + 8, 8)); p.arme = [{ von: {}, nach: { zu: [p.x + 31 * G, YF - 66 * G], hand: "zeigen" }, t: zg, hand: zg > 0.4 ? "zeigen" : undefined }, {}]; }
      const blase = (u, m, id) => { if (u <= 0) return ""; const v = u < 1 ? haus(u) * 1.06 : 1; return `<g${m ? ` mask="url(#${m})"` : ""}>` + ring(FX - 6, BY + 236, 13 * Math.min(1, u * 3), WEISS, 4.5) + ring(FX - 46, BY + 200, 20 * Math.min(1, Math.max(0, u * 3 - 0.6)), WEISS, 4.5) + `<g transform="translate(${BX} ${BY}) scale(${Math.round(v * 1e3) / 1e3}) translate(${-BX} ${-BY})">` + form(blasenrand, WEISS, 5.5) + `<clipPath id="${id}"><rect x="${BX - 170}" y="${BY - 200}" width="340" height="362"/></clipPath><g clip-path="url(#${id})">` + bildnis(f, BX + 6, BY + 318, 3.8, { mund: "laecheln", seh: [0, 0] }) + "</g></g></g>"; };
      s += stelle(p).svg; if (f >= DENKT && f < RAD2[1]) s += maske("p125rn", BX, BY, 420, 380, n2, 104, u2) + blase(lin(f, DENKT, 9), u2 > 0 ? "p125rn" : "", "p125rk"); if (f >= NOCH) s += blase(lin(f, NOCH, 9), "", "p125rl");
    }
    /* große Hand mit Radiergummi, kommt von rechts unten, beim zweiten Mal von oben */
    if (!S.h) S.h = [handZeichnen({ x: 0, y: 0, g: 0.36, haltung: "griff", ansicht: "ruecken", links: false, arm: 5200, strich: 6 }).ganz];
    const hand = (x, y, w) => gedreht(x, y, w, form("M-64,-26H64V34H-64Z", WEISS, 5.5) + form("M4,-26H64V34H4Z", INK, 5.5) + bei(6, 104, S.h[0]));
    if (f > 6 && f < RAD1[1] + 14) { const ein = haus(lin(f, 8, RAD1[0] - 8)), aus = sanft(lin(f, RAD1[1], 13)), q = [G1[0] + 700 * (1 - ein) + 900 * aus, G1[1] + 560 * (1 - ein) + 420 * aus]; s += hand(q[0], q[1], -52 + 7 * Math.sin(f * 0.9) * (u1 > 0 && u1 < 1)); }
    if (f > RAD2[0] - 12 && f < RAD2[1] + 12) { const G2 = ort(BX, BY, 420, 380, n2, u2), ein = haus(lin(f, RAD2[0] - 11, 11)), aus = sanft(lin(f, RAD2[1], 11)), q = [G2[0] - 760 * (1 - ein) - 800 * aus, G2[1] - 300 * (1 - ein) - 300 * aus]; s += hand(q[0], q[1], 118 + 7 * Math.sin(f * 0.9) * (u2 > 0 && u2 < 1)); }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1255 Tresor ohne Nachbar ----------------------------------------------- */
const p125tresor = (() => {
  const G = 4.2, YF = 930, TX = 560, FX = 900, WAND = 1340, NX = 1420, TUER = 1470, WAND2 = 2560, STR = 2660, SUCHT = 30, BLASE = 54, LAEUFT = 78, KLOPFT = 112, AUF = 126, HINEIN = 134, RAUS = 172;
  const schluessel = (x, y, w, g = 1) => gedreht(x, y, w, form("M-6,22H6V104H30V92H21V80H30V66H6V22Z", WEISS, 4.5) + ring(0, 0, 25, WEISS, 5) + ring(0, 0, 11, PAPIER, 4) + gedreht(-8, 8, -w * 1.6, strich("M0,0V20", 3.5) + form("M-13,20H13V52H-13Z", GRUEN, 4)), g);
  const tresor = (f, R) => { const x = TX - 215, y = YF - 470; let s = kiste(x + 26, YF - 26, 60, 36, INK, 4) + kiste(x + 344, YF - 26, 60, 36, INK, 4) + kiste(x, y, 430, 450, WEISS, 7) + kiste(x + 34, y + 34, 362, 382, INK, 5) + kiste(x + 50, y + 50, 330, 350, WEISS, 4) + [90, 330].map(v => kiste(x + 14, y + v, 28, 60, WEISS, 4)).join("");
    const rad = [x + 215, y + 270]; s += [0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + 0.4 + (f > 6 && f < 20 ? 0.35 * Math.sin((f - 6) * 0.9) : 0); return strich(`M${ecken([rad])}L${ecken([[rad[0] + 78 * Math.cos(a), rad[1] + 78 * Math.sin(a)]])}`, 13) + ring(rad[0] + 78 * Math.cos(a), rad[1] + 78 * Math.sin(a), 13, WEISS, 5); }).join("") + ring(rad[0], rad[1], 50, WEISS, 6) + ring(rad[0], rad[1], 20, INK, 4);
    return s + kiste(x + 176, y + 84, 78, 92, WEISS, 4.5) + ring(x + 215, y + 116, 11, INK, 3) + form(`M${x + 209},${y + 122}L${x + 204},${y + 154}h22l-5,-32Z`, INK, 3); };
  const lampe = (x, l, kahl) => strich(`M${x},120V${120 + l}`, 5) + (kahl ? kiste(x - 9, 120 + l, 18, 22, INK, 3) + ring(x, 158 + l, 19, WEISS, 4.5) : form(`M${x - 80},${176 + l}L${x - 40},${118 + l}h80l40,58Z`, INK, 4));
  return film("p125o", 262, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [690, 640, 1.42]], [62, [720, 620, 1.36]], [84, [900, 600, 1.2]], [112, [1330, 600, 1.12]], [150, [1960, 590, 1.04]], [186, [2560, 600, 1.02]], [214, [3020, 620, 1.12]], [262, [3260, 630, 1.12]]]); sicht(k);
    let s = "";
    /* Haus im Schnitt: zwei Wohnungen, dann die Straße */
    s += NATUR.wolke(2960 + f * 0.3, 260, 260, { form: 1, strich: 5 * Q }) + NATUR.wolke(3560 + f * 0.3, 180, 300, { form: 0, strich: 5 * Q });
    s += kiste(-200, 60, WAND2 + 260, 60, WEISS, 5) + kiste(-200, YF - 56, WAND2 + 220, 110, WEISS, 5) + kiste(WAND2 - 40, YF + 10, 1900, 60, WEISS, 5) + strich(`M${WAND2 + 100},${YF + 38}h120M${WAND2 + 420},${YF + 38}h120M${WAND2 + 740},${YF + 38}h120M${WAND2 + 1060},${YF + 38}h120`, 6);
    s += kiste(90, 260, 180, 200, WEISS, 5) + strich("M112,420l40,-70l30,36l24,-26l42,60Z", 4) + kiste(930, 250, 260, 22, WEISS, 5) + form("M960,250V176h34v74ZM1002,250V160h40v90ZM1050,250l18,-72l30,8l-16,64Z", WEISS, 4) + lampe(620, 60) + tresor(f, R);
    /* Wohnung des Nachbarn: nichts mehr da, nur Umrisse, Nägel und ein Kabel */
    const zeigt = f >= AUF - 2; s += lampe(1990, 50, true) + [[1700, 250, 190, 210], [2110, 230, 150, 190], [2300, 300, 120, 120]].map(([x, y, b, h]) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="${WEISS}"/>` + ring(x + b / 2, y - 14, 5, INK, 2)).join("") + `<rect x="1700" y="640" width="420" height="230" fill="${WEISS}"/>` + strich("M1700,860h20M2100,860h20", 4) + strich(`M2230,${YF - 20}l16,-8M1840,${YF + 14}l22,4`, 4) + kiste(1940, YF - 30, 36, 28, WEISS, 4);
    /* Trennwand mit Tür des Nachbarn, von der Seite aufgeschwenkt */
    const w = haus(lin(f, AUF, 10)); s += kiste(WAND, 120, 44, 330, WEISS, 5) + `<rect x="${WAND + 3}" y="450" width="38" height="${YF - 456}" fill="${PAPIER}"/>` + kiste(WAND - 8, 440, 60, 16, WEISS, 5);
    const tb = 14 + 176 * w, tueren = eck([[WAND + 30, 456], [WAND + 30 + tb, 456 + 22 * w], [WAND + 30 + tb, YF - 6 + 22 * w], [WAND + 30, YF - 6]], WEISS, 5) + (w > 0.4 ? ring(WAND + 8 + tb, 690, 9, INK, 3) : strich(`M${WAND + 30},690h-22`, 8));
    /* Hauswand rechts mit offener Tür zur Straße */
    s += kiste(WAND2, 120, 44, 330, WEISS, 5) + kiste(WAND2 - 8, 440, 60, 16, WEISS, 5) + strich(`M${WAND2 + 2},456V${YF - 6}M${WAND2 + 42},456V${YF - 6}`, 5);
    /* Möbelwagen: fährt an, der Schlüssel baumelt hinten am Haken */
    const AN = 162, v = f < AN ? 0 : f < AN + 34 ? 0.13 * (f - AN) ** 2 : 0.13 * 34 ** 2 + 8.84 * (f - AN - 34), rk = f < AN ? 0 : 1, wx = 2760 + v, ho = rk * 3 * Math.sin(f * 1.1), rad = (x, y) => ring(x, y, 62, INK, 5) + ring(x, y, 27, WEISS, 4) + [0, 1, 2].map(i => { const a = v / 62 + i * PI2 / 3; return strich(`M${ecken([[x + 8 * Math.cos(a), y + 8 * Math.sin(a)]])}L${ecken([[x + 23 * Math.cos(a), y + 23 * Math.sin(a)]])}`, 4); }).join("");
    const sch = rk ? 24 * Math.sin((f - AN) * 0.24) * Math.min(1, (f - AN) / 10) + 10 : 5 * Math.sin(f * 0.1);
    s += bei(wx, ho, kiste(0, 300, 720, 500, WEISS, 6) + kiste(0, 330, 720, 26, INK, 4) + form("M250,560h150v-60l100,96l-100,96v-60h-150Z", R, 5) + form("M720,440H880L960,600V800H720Z", WEISS, 6) + form("M756,476H862L914,590H756Z", WEISS, 4.5) + kiste(-26, 780, 1000, 34, WEISS, 5) + kiste(944, 700, 26, 40, WEISS, 4) + strich("M0,440h-20v18", 7) + strich("M26,380V776M8,420h30M8,740h30", 4)) + rad(wx + 170, YF - 52 + 0) + rad(wx + 790, YF - 52) + bei(wx, ho, schluessel(-21, 482, sch, 1.25));
    if (rk) for (const i of [0, 1, 2]) { const n = (f - AN - 2 - i * 9) % 27; if (f > AN + 2 + i * 9 && n < 20) s += ring(wx - 60 - n * 9 - i * 6, YF - 60 - n * 2.4, 8 + n * 1.3, WEISS, 4); }
    /* die Besitzerin */
    const lang = { wer: "pferdeschwanz", x: FX, y: YF + 8, g: G, blick: -24, saat: 5, arme: hueften(FX, YF + 8, G), augen: "froh", mund: "laecheln" };
    const p = spiel(f, lang, [[SUCHT - 12, 7, { blick: 270, arme: HAENGT, augen: "punkt" }], [SUCHT, 7, { blick: 0, ...MIENE.ratlos }], [LAEUFT - 6, 6, { blick: 90, augen: "punkt", brauen: undefined, mund: "laecheln" }], [LAEUFT, "geh", WAND - 100, { dauer: 30, lauf: true }], [AUF + 2, 4, { mund: "lachen" }], [HINEIN, "geh", 1860, { dauer: 24 }], [HINEIN + 25, 5, { ...MIENE.staunt }], [RAUS - 4, "geh", WAND2 + 150, { dauer: 30, lauf: true }], [RAUS + 27, 6, { ...MIENE.sorge }], [234, 6, { mund: "schief", brauen: "hoch", augen: "punkt" }]]);
    if (f >= SUCHT - 6 && f < SUCHT) { p.arme = [HAENGT[0], { von: {}, nach: { zu: [TX + 238, YF - 190], hand: "zeigen" }, t: 0 }]; }
    if (f >= SUCHT + 4 && f < LAEUFT - 8) { const n = f - SUCHT - 4, i = Math.floor(n / 6) % 2, a = Math.sin(Math.PI * (n % 6) / 6) * 3; const an = sanft(lin(n, 0, 5)); if (f < BLASE) p.arme = [-1, 1].map((q, j) => ({ von: {}, nach: { zu: [FX + q * (13 - (i === j ? a * 0.5 : 0)) * G, YF - (31 + (i === j ? a : 0)) * G], hand: "offen", lage: "vorn" }, t: an })); else { const t = sanft(lin(f, BLASE, 6)); p.arme = [{ von: { zu: [FX - 13 * G, YF - 31 * G], hand: "offen" }, nach: {}, t }, { von: { zu: [FX + 13 * G, YF - 31 * G], hand: "offen" }, nach: { zu: [FX + 15 * G, YF - 86 * G], hand: "zeigen" }, t, hand: "zeigen" }]; Object.assign(p, { augen: "gross", brauen: "hoch", mund: "laecheln", seh: [0.5, -0.8] }); } }
    if (f >= KLOPFT - 4 && f < AUF + 2) { const n = f - KLOPFT, t = sanft(lin(f, KLOPFT - 4, 5)) * (1 - sanft(lin(f, AUF - 3, 5))), kl = Math.max(0, Math.sin(n * 0.95)) * 16; p.arme = [{ von: {}, nach: { zu: [WAND + 4 - kl, YF - 58 * G], hand: "faust", lage: "vorn" }, t, hand: "faust", lage: "vorn" }, {}]; for (const q of [2, 8]) s += schlag(f - KLOPFT - q, WAND + 6, YF - 58 * G, 16, 5, 2.2, 4.1, 18, 4); }
    if (f >= HINEIN + 26 && f < RAUS - 4) { p.seh = f < HINEIN + 31 ? [0.9, -0.5] : [0.2, -0.9]; }
    if (f >= RAUS + 28) { const u = sanft(lin(f, RAUS + 28, 8)), ab = sanft(lin(f, 234, 10)), wi = 10 * Math.sin(f * 0.7) * (1 - ab); p.arme = [{ von: {}, nach: { winkel: [mische(122, 20, ab) + wi, mische(20, 14, ab)], hand: "offen" }, t: u }, {}]; }
    s += w > 0 ? "" : tueren; s += stelle(p).svg; if (w > 0) s = s.replace(stelle(p).svg, "") + (p.x < WAND + 60 ? stelle(p).svg + tueren : tueren + stelle(p).svg);
    /* Gedanke: Schlüssel am Haken beim Nachbarn */
    if (f >= BLASE && f < LAEUFT + 2) { const u = haus(lin(f, BLASE, 9)) * (1 - sanft(lin(f, LAEUFT - 6, 7))); if (u > 0.03) s += [[FX + 92, YF - 470, 12], [FX + 128, YF - 506, 17]].map(([x, y, r]) => ring(x, y, r * u, WEISS, 4.5)).join("") + `<g transform="translate(${FX + 250} ${YF - 520}) scale(${Math.round(u * 1e3) / 1e3})">` + NATUR.wolke(0, 0, 330, { form: 1, strich: 5 * Q }) + form("M-86,-28V-84L-46,-116L-6,-84V-28Z", WEISS, 4.5) + kiste(-58, -64, 24, 36, INK, 3) + schluessel(60, -108, 8, 0.72) + "</g>"; }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1256 Gemieteter Thron -------------------------------------------------- */
const p125thron = (() => {
  const G = 4.1, YF = 900, TX = 900, SITZ = YF - 118, NACHT = 92, KOMMT = 70, ZEIGT = 104, STEHT = 116, KIPPT = 140, WEG = 156, ZURUECK = 212;
  const krone = (x, y, w, g = G) => gedreht(x, y, w, form(`M${-15 * g},${2 * g}L${-17 * g},${-13 * g}L${-8 * g},${-6 * g}L0,${-17 * g}L${8 * g},${-6 * g}L${17 * g},${-13 * g}L${15 * g},${2 * g}Z`, WEISS, 5) + [-17, 0, 17].map(q => ring(q * g, (q ? -14.5 : -18.5) * g, 2.6 * g, WEISS, 4)).join("") + strich(`M${-15 * g},${-1.5 * g}H${15 * g}`, 3.5));
  /* Thron von vorn, Standfläche bei (0, 0); das grüne Schild hängt an der Lehne */
  const thron = (f, pendel) => kiste(-104, -430, 208, 330, WEISS, 6) + form("M-104,-430L-104,-470L-60,-446L0,-500L60,-446L104,-470V-430Z", WEISS, 6) + ring(0, -462, 13, INK, 3) + kiste(-76, -398, 152, 250, INK, 4) + [-1, 1].map(q => kiste(q * 104 - 24, -226, 48, 28, WEISS, 5) + kiste(q * 104 - 17, -198, 34, 190, WEISS, 5)).join("") + kiste(-92, -136, 184, 36, WEISS, 5) + kiste(-84, -100, 168, 70, WEISS, 5) + strich("M-60,-66h120", 4) + gedreht(110, -400, pendel, strich("M-6,-6L16,30", 3.5) + form("M16,30L34,42V88H-2V42Z", GRUEN, 4.5) + ring(16, 46, 4, WEISS, 3) + strich("M8,62h16M8,74h16", 3.5));
  const karre = (x, y, w) => gedreht(x, y, w, strich("M0,0V-270M52,0V-270M0,-60H52M0,-140H52M0,-220H52M0,-270q-2,-26 26,-26t26,26", 11) + strich("M0,0V-270M52,0V-270M0,-60H52M0,-140H52M0,-220H52M0,-270q-2,-26 26,-26t26,26", 3, WEISS) + kiste(-150, -4, 160, 12, WEISS, 5) + ring(40, 0, 32, INK, 4) + ring(40, 0, 12, WEISS, 4));
  return film("p125h", 264, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [900, 610, 1.62]], [34, [902, 610, 1.58]], [70, [960, 590, 1.08]], [168, [980, 590, 1.08]], [206, [960, 600, 1.12]], [242, [930, 700, 1.62]], [264, [928, 704, 1.66]]]); sicht(k);
    const nacht = f >= NACHT + 8; let s = "";
    /* Himmel: die Sonne sinkt hinter das Reich, dann Mond und Sterne */
    const so = sanft(lin(f, 44, 56)); if (!nacht) { const x = 1560, y = 240 + 560 * so; s += ring(x, y, 52, WEISS, 5) + strahlen(x, y, 70, 100, 12, 5, f * 0.01); } else s += form("M1560,150a70,70 0 1 0 44,122a58,58 0 1 1 -44,-122Z", WEISS, 5) + [[420, 170], [700, 110], [1240, 130], [250, 330], [1720, 390]].map(([x, y], i) => strich(`M${x - 11},${y}h22M${x},${y - 11}v22`, i % 2 ? 4 : 3)).join("");
    for (const [x, y, b, i] of [[330, 260, 250, 0], [1250, 210, 190, 1]]) if (!nacht) s += NATUR.wolke(x + f * 0.4, y, b, { form: i, strich: 5 * Q });
    /* das Reich: eine kleine Scheibe mit Pappschloss, Fahne und Hecke */
    s += form(`M250,${YF - 30}C250,${YF - 110} 1670,${YF - 110} 1670,${YF - 30}V${YF + 34}C1670,${YF + 140} 250,${YF + 140} 250,${YF + 34}Z`, WEISS, 5) + `<ellipse cx="960" cy="${YF - 10}" rx="710" ry="106" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>`;
    const holt = sanft(lin(f, ZURUECK, 1));
    s += kiste(560, 410, 90, YF - 480, WEISS, 5) + form("M548,410L605,320L662,410Z", INK, 5) + kiste(400, 520, 160, YF - 588, WEISS, 5) + form("M400,520v-34h30v22h32v-22h34v22h32v-22h32v34Z", WEISS, 5) + form(`M446,${YF - 70}v-70a34,34 0 0 1 68,0v70Z`, INK, 4) + kiste(590, 470, 30, 46, R, 4) + strich(`M605,320V250`, 6) + form(`M605,250q26,-14 48,0t44,0v40q-22,14 -44,0t-48,0Z`, WEISS, 4.5);
    s += [[1290, YF - 62, 66], [1380, YF - 48, 58], [1200, YF - 74, 50]].map(([x, y, r]) => NATUR.wolke(x, y, r * 2.4, { form: 2, strich: 5 * Q })).join("") + strich(`M340,${YF + 10}l14,-24l12,24M1520,${YF + 24}l14,-24l12,24M760,${YF + 66}l12,-20l12,20`, 4);
    s += form(`M${TX - 180},${YF - 34}H${TX + 180}L${TX + 240},${YF + 40}H${TX - 240}Z`, R, 5) + strich(`M${TX - 168},${YF - 22}H${TX + 168}M${TX - 218},${YF + 28}H${TX + 218}`, 4, WEISS);
    /* Abholer mit Sackkarre */
    const fort = f >= WEG, tw = f < KIPPT ? 0 : 17 * sanft(lin(f, KIPPT, 12)), tx = TX + (fort ? 1300 * lin(f, WEG, 38) ** 1.4 : 0), nx = TX + 330;
    const wer = "schnauzer"; let m = f < ZURUECK - 14 ? spiel(f, { wer, x: 2080, y: YF + 26, g: G, blick: 270, saat: 5, arme: HAENGT, augen: "punkt", mund: "ruhig" }, [[KOMMT, "geh", nx, { dauer: 32 }], [KIPPT - 8, "geh", nx - 70, { dauer: 8 }]]) : spiel(f, { wer, x: 2080, y: YF + 26, g: G, blick: 270, saat: 5, arme: HAENGT, augen: "punkt", mund: "ruhig" }, [[ZURUECK - 14, "geh", TX + 250, { dauer: 30 }], [250, 5, { mund: "schief" }]]);
    let kar = ""; if (f < ZURUECK - 14) {
      const griffe = (x, y, w) => { const a = w * Math.PI / 180, q = v => [x + 26 * Math.cos(a) - v * Math.sin(a) * -1, y + 26 * Math.sin(a) - v * Math.cos(a)]; return q(290); }; let kx = m.x - 30 * G, kw = 14; const uz = f < KIPPT - 8 ? 0 : sanft(lin(f, KIPPT - 8, 10));
      if (f < KIPPT) { kw = mische(14, 2, uz); kx = mische(kx, TX + 118, uz); } else { kx = tx + 118; kw = tw; }
      if (fort) { const g_ = MENSCH.gang(f, { von: [nx - 70, YF + 26], bis: [nx - 70 + 1300, YF + 26], ab: WEG, g: G, takt: 38 / (Math.round(1300 / (20 * G)) + 1), schritt: 20, blick: 90 }); m = { ...m, ...g_, x: tx + nx - 70 - TX, blick: 270 }; const st = f * 0.55; m.beine = [0, 1].map(i => ({ fuss: [m.x + 14 * G * Math.sin(st + i * Math.PI) + (i ? 4 : -4), YF + 26 - 6 * G * Math.max(0, Math.cos(st + i * Math.PI))] })); m.lehne = -8; }
      const H = griffe(kx, YF + 14, kw); m.arme = [{ zu: [H[0] + 10, H[1] + 8], hand: "faust" }, { zu: H, hand: "faust", lage: "vorn", haelt: true }]; kar = karre(kx, YF + 14, kw);
      if (f >= ZEIGT && f < KIPPT - 10) { const u = sanft(lin(f, ZEIGT, 7)) * (1 - sanft(lin(f, KIPPT - 18, 7))); const zet = [m.x - 29 * G, YF - 70 * G]; m.arme[1] = { von: m.arme[1], nach: { zu: zet, hand: "zeigen", lage: "vorn", haelt: true }, t: u, hand: "zeigen", lage: "vorn" }; if (u > 0.1) { const z = stelle({ ...m, ding: "@@" }).haende[1]; m.ding = gedreht(z[0] - 34, z[1] - 26, -6, kiste(-34, -50, 68, 96, WEISS, 4.5) + strich("M-20,-32h40M-20,-16h28M-20,0h40", 3.5) + ring(10, 24, 11, WEISS, 3.5)); } }
    } else { m.arme = [HAENGT[0], { zu: [m.x - 20 * G, YF - 46 * G], hand: "faust", lage: "vorn", haelt: true }]; const u = sanft(lin(f, 236, 6)); m.ding = gedreht(m.x - 26 * G, YF - 52 * G, -8, kiste(-34, -58, 68, 96, WEISS, 4.5) + strich("M-20,-40h40M-20,-24h28M-20,-8h40", 3.5) + ring(10, 16, 11, WEISS, 3.5)); m.seh = u > 0.5 ? [0.8, 0.4] : [0.6, 0.9]; m.brauen = u > 0.5 ? "hoch" : undefined; }
    /* König: thront, steht verdutzt auf, setzt sich genauso würdevoll auf den Boden, hält zuletzt die Krone fest */
    const st = f < STEHT ? 0 : sanft(lin(f, STEHT, 10)), seite = f >= STEHT + 8 ? sanft(lin(f, STEHT + 8, 14)) : 0, zur = f < WEG + 14 ? 0 : sanft(lin(f, WEG + 14, 14)), platz = f < WEG + 30 ? 0 : sanft(lin(f, WEG + 30, 10)), kx = TX - 190 * seite + 190 * zur, winkt = f < 40 ? Math.sin(f * 0.42) : 0, halt = haus(lin(f, 240, 8));
    const K = { wer: "langer-bart", y: YF + 6, g: G, blick: 0, lid: MENSCH.lid(f, 7), augen: "sanft", mund: "ruhig", brauen: "hoch" }; let p;
    if (f < STEHT) p = { ...K, x: TX, y: YF + 6, huefte: [0, 6.5], beine: [-1, 1].map(q => ({ fuss: [TX + q * 9 * G, YF + 6] })), arme: [{ zu: [TX - 25 * G, YF - 232 + 14], hand: "locker", lage: "vorn" }, f < 44 ? { von: { zu: [TX + 25 * G, YF - 218], hand: "locker" }, nach: { zu: [TX + 28 * G + 8 * winkt, YF - 78 * G], hand: "offen" }, t: 1 - sanft(lin(f, 34, 8)), hand: f < 38 ? "offen" : "locker" } : { zu: [TX + 25 * G, YF - 218], hand: "locker", lage: "vorn" }] };
    else { p = { ...K, x: kx, y: YF + 24, huefte: [0, mische(6.5, 0, st) + 17 * platz] }; if (seite > 0 && seite < 1) { const T = tritt(f, STEHT + 8, 14, TX, TX - 190, YF + 24, G, 0); p.x = T.x; p.beine = T.beine; } if (zur > 0 && zur < 1) { const T = tritt(f, WEG + 14, 14, TX - 190, TX, YF + 24, G, 0); p.x = T.x; p.beine = T.beine; }
      if (platz > 0) p.beine = [-1, 1].map(q => ({ fuss: [p.x + q * mische(7.5, 17, platz) * G, YF + 24 + 7 * platz] }));
      const ruh = [-1, 1].map(q => ({ zu: [p.x + q * 23 * G, YF + 24 - 30 * G + 0], hand: "locker", lage: "vorn" })), kr = [-1, 1].map(q => ({ zu: [p.x + q * 17 * G, YF + 24 - (94 - 17) * G], hand: "faust", lage: "vorn", haelt: true })); p.arme = [0, 1].map(j => halt > 0 ? { von: ruh[j], nach: kr[j], t: halt, hand: halt > 0.5 ? "faust" : "locker", lage: "vorn" } : { von: {}, nach: ruh[j], t: platz }); if (f < STEHT + 10) p.arme = [-1, 1].map(q => ({ von: { zu: [TX + q * 25 * G, YF - 218], hand: "locker" }, nach: {}, t: sanft(lin(f, STEHT, 9)), hand: "locker" })); }
    if (f > KOMMT + 14 && f < STEHT) { p.seh = [1, 0]; p.augen = "punkt"; } if (f >= ZEIGT + 4 && f < WEG + 20) Object.assign(p, { augen: "gross", brauen: "hoch", mund: "klein", seh: [1, 0.1] }); if (f >= WEG + 40) Object.assign(p, { augen: f > 228 ? "punkt" : "sanft", seh: f > 222 ? [1, 0] : undefined, brauen: f > 238 ? "tief" : "hoch", mund: f > 238 ? "gerade" : "ruhig" });
    const Kk = stelle({ ...p, ding: "@@" }).kopf; p.vorn = krone(Kk[0], Kk[1] - 13 * G, 0);
    const pend = 5 * Math.sin(f * 0.09) + (f > KIPPT ? 14 * Math.sin(f * 0.6) * Math.min(1, (f - KIPPT) / 6) : 0), tron = f < WEG + 62 ? gedreht(tx + 118, YF + 10, tw, bei(-118, -10, thron(f, pend))) : "";
    if (f >= STEHT + 8 && f < WEG + 62) s += (f < KIPPT - 6 ? tron + stelle(p).svg + stelle(m).svg.replace("", "") + kar : (fort ? stelle(p).svg : "") + tron + kar + (fort ? "" : stelle(p).svg) + stelle(m).svg); else s += tron + stelle(p).svg + kar + stelle(m).svg;
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1257 Schnee im Archiv --------------------------------------------------- */
const p125schnee = (() => {
  const { auge, bahn: rb, mensch, fest, lin: ln, feld, plus } = RAUM, GW = 140, RT = 60, RH = 190, L = 1080, FZ = 150, ZS = 676, HO = 330;
  /* Weg der Spur: den Gang hinunter, dann nach rechts ans Regal */
  const weg3 = (() => { const p = [[0, -80], [-26, 80], [18, 220], [-20, 370], [10, 520], [34, 610], [84, ZS - 14], [GW - 12, ZS]], l = [[0, p[0]]]; let t = 0; const P = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < 12; j++) { const u = j / 12, q = k => p[klemme(k, 0, p.length - 1)], [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; P.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3))); } P.push(p[p.length - 1]);
    const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { lang: D[D.length - 1], an: s => { let i = 1; while (i < D.length - 1 && D[i] < s) i++; const u = (s - D[i - 1]) / (D[i] - D[i - 1]), a = P[i - 1], b = P[i], n = Math.hypot(b[0] - a[0], b[1] - a[1]); return { p: punkt(a, b, u), r: [(b[0] - a[0]) / n, (b[1] - a[1]) / n] }; } }; })();
  const TRITTE = []; for (let s = 8, i = 0; s < weg3.lang - 14; s += 23, i++) { const { p, r } = weg3.an(s), q = i % 2 ? 1 : -1; TRITTE.push([[p[0] + q * 8 * r[1], p[1] - q * 8 * r[0]], r]); } { const e = weg3.an(weg3.lang - 13), r = [1, 0]; for (const q of [-1, 1]) TRITTE.push([[e.p[0], e.p[1] + q * 8.5], r]); }
  const sohle = ([[x, z], [a, b]], g = 1) => Array.from({ length: 12 }, (_, i) => { const w = i * PI2 / 12, v = 10.5 * Math.cos(w), u = (Math.cos(w) > 0 ? 5.6 : 4.4) * Math.sin(w); return [x + (a * v + b * u) * g, 0.4, z + (b * v - a * u) * g]; });
  const archiv = R => W3 => {
    W3.flaeche([[-GW - RT, 0, -200], [GW + RT, 0, -200], [GW + RT, 0, L], [-GW - RT, 0, L]], { fuell: WEISS, w: 4 });
    W3.flaeche([[-GW - RT, 0, L], [GW + RT, 0, L], [GW + RT, HO, L], [-GW - RT, HO, L]], { fuell: PAPIER, w: 5, deko: [feld(-46, 0, 92, 178, WEISS, 5), feld(-34, 96, 68, 66, WEISS, 3.5)].map(q => ({ ...q, p: q.p.map(([x, y]) => [x, y, L]) })) });
    for (const s of [-1, 1]) for (let z = -200, n = 0; z < L; z += FZ + 14, n++) {
      const deko = [], seed = n * 11 + (s > 0 ? 5 : 0), b = Math.min(FZ, L - z);
      for (let j = 0; j < 4; j++) { const y = 8 + j * 45; deko.push(feld(4, y, b - 8, 40, R, 3.5)); let u = 7, c = 0; while (u < b - 16) { const w = 9 + 8 * zufall(seed + j * 7 + c), h = 24 + 11 * zufall(seed + j * 5 + c * 3), v = zufall(seed + j * 3 + c * 5); if (v > 0.16 && u + w < b - 6) { deko.push(feld(u, y, w, h, v > 0.9 ? INK : WEISS, 2.6)); if (v < 0.6) deko.push(ln([[u + w * 0.3, y + h * 0.7], [u + w * 0.7, y + h * 0.7]], 2.2)); } u += w + (v > 0.7 ? 5 : 0.5); c++; } }
      W3.quader(s < 0 ? [-GW - RT, -GW] : [GW, GW + RT], [0, RH], [z, z + b], { w: 5, deko: { [s < 0 ? "r" : "l"]: deko } });
      /* Schneehaube auf dem Regal, Schneewehe davor */
      const xi = s * GW, xa = s * (GW + RT), wehe = Array.from({ length: 9 }, (_, i) => [xi + s * -1 * (5 + 5 * Math.sin(i * 1.9 + seed)), 0.3, z + b * i / 8]);
      W3.quader(s < 0 ? [xa, xi + 4] : [xi - 4, xa], [RH, RH + 11 + 5 * zufall(seed)], [z - 1, z + b + 1], { w: 4.5 });
      W3.linie(wehe, 3);
    }
    for (const z of [120, 460, 800]) W3.ding([0, HO - 40, z], K => { const [x, y, m] = K.p([0, HO - 50, z]); return K.tief([0, HO - 50, z]) < 20 ? "" : strich(`M${r1(x)},${r1(y)}V${r1(y - 80 * m)}`, 4) + form(`M${r1(x - 34 * m)},${r1(y)}L${r1(x - 15 * m)},${r1(y - 20 * m)}H${r1(x + 15 * m)}L${r1(x + 34 * m)},${r1(y)}Z`, INK, 4) + form(`M${r1(x - 17 * m)},${r1(y - 19 * m)}Q${r1(x)},${r1(y - 34 * m)} ${r1(x + 17 * m)},${r1(y - 19 * m)}Z`, WEISS, 4); });
  };
  return RAUM.film("p125w", 262, function (f, R, D, S) {
    Q = 1; const K = auge({ ort: rb(f, [[0, [0, 74, -96]], [34, [0, 92, -40]], [104, [-24, 96, 330]], [140, [-70, 96, 560]], [164, [-128, 92, ZS - 4]], [186, [-132, 92, ZS]], [214, [-104, 128, ZS]], [262, [-92, 134, ZS]]]), dreh: rb(f, [[0, 0], [90, 2], [120, 16], [164, 90], [262, 90]]), neig: rb(f, [[0, -40], [34, -19], [104, -20], [140, -24], [164, -17], [184, -17], [212, 24], [262, 26]]) }, { F: 1240, mass: 4 });
    let s = `<rect width="${W}" height="${H}" fill="${PAPIER}"/>` + fest(S, "w", archiv(R)).malen(K);
    /* Spur: Abdrücke liegen im Schnee, die vorderen Kanten sind dunkler */
    for (const t of TRITTE) { const p = sohle(t).map(q => [K.v(q)[2], K.p(q)]); if (p.some(q => q[0] < 8)) continue; const m = p[0][1][2], d = p.map(q => q[1].slice(0, 2)); if (d.every(q => q[0] < -60 || q[0] > W + 60 || q[1] > H + 60)) continue; s += `<polygon points="${ecken(d)}" fill="${R}" stroke="${INK}" stroke-width="${r1(klemme(0.95 * m, 1.6, 5))}" stroke-linejoin="round"/>`; }
    /* Hände haben den Schnee von den Brettern gewischt */
    if (K.t[0] > 0.5) for (const [y, z] of [[53, ZS - 13], [98, ZS + 11], [143, ZS - 9], [188, ZS + 13]]) { const a = [-12, 12].map(v => K.p([GW - 0.6, y, z + v])); s += strich(`M${ecken([a[0]])}L${ecken([a[1]])}M${ecken([[a[0][0] + 6, a[0][1] + 11]])}L${ecken([[a[1][0] - 8, a[1][1] + 11]])}`, 5); }
    /* oben sitzt jemand auf dem Regal und liest */
    if (f > 160) {
      const yo = RH + 12, z = ZS, o = [GW - 14, yo - 27, z], guckt = sanft(lin(f, 224, 7)), wink = f > 236 ? sanft(lin(f, 236, 6)) : 0, bau = 6 * Math.sin(f * 0.13);
      const mp = { wer: "bommelmuetze", blick: 270, sitz: [GW + 6, yo + 2, z], beine: [1, -1].map(v => ({ fuss: [GW - 16 - Math.abs(bau) * 0.2, yo - 24 + (v > 0 ? bau : -bau) * 0.35, z + v * 7.5], winkel: 0 })), augen: "punkt", mund: guckt > 0.5 ? "laecheln" : "ruhig", brauen: guckt > 0.5 ? "hoch" : undefined, seh: guckt > 0.5 ? [0, 0.6] : [0, 1], kopf: { neig: 0, dy: 1.5 }, lid: MENSCH.lid(f, 4), arme: [{ zu: [GW - 20, yo + 27, z + 14], hand: "faust", lage: "vorn", haelt: true }, { von: { zu: [GW - 20, yo + 27, z - 14], hand: "faust" }, nach: { zu: [GW - 8, yo + 62 + 3 * Math.sin(f * 0.8), z - 34], hand: "offen" }, t: wink, hand: wink > 0.4 ? "offen" : "faust", lage: "vorn", haelt: wink < 0.3 }],
        ding: (H_, g) => { const [a, b] = H_.haende, x = (a[0] + (wink > 0.05 ? 2 * H_.kopf[0] - a[0] : b[0])) / 2, y = a[1]; return form(`M${r1(x - 17 * g)},${r1(y - 9 * g)}L${r1(x)},${r1(y - 6 * g)}L${r1(x + 17 * g)},${r1(y - 9 * g)}V${r1(y + 10 * g)}L${r1(x)},${r1(y + 13 * g)}L${r1(x - 17 * g)},${r1(y + 10 * g)}Z`, GRUEN, 5) + strich(`M${r1(x)},${r1(y - 6 * g)}V${r1(y + 13 * g)}`, 4); } };
      s += mensch(K, o, mp);
    }
    /* Schneefall im Raum */
    for (let i = 0; i < 90; i++) { const z = K.ort[2] - 100 + 700 * zufall(i * 3 + 1), x = -200 + 400 * zufall(i * 5 + 2), y = HO - ganz(zufall(i * 7) * HO + f * (1.5 + zufall(i)), HO), p = [x + 7 * Math.sin(f * 0.05 + i), y, K.t[0] > 0.6 ? K.ort[2] - 200 + 400 * zufall(i * 3 + 1) : z], v = K.v(p); if (v[2] < 40) continue; const [X, Y, m] = K.q(v); if (X < -20 || X > W + 20 || Y < -20 || Y > H + 20) continue; s += ring(X, Y, klemme(1.5 * m, 2.5, 13), WEISS, klemme(0.7 * m, 1.6, 4)); }
    return s;
  });
})();
/* ---- 1258 Stempel auf der Stirn ------------------------------------------------ */
const p125stempel = (() => {
  const G = 4.4, YF = 900, GRIFF = [462, 640], CUP = 1010, TISCH = 700, WAND = 1560, LOS = 14, HEBT = 82, AB = 116, DENKT = 164, WEGH = 180, CUT = 192, WISCHT = 206, ZWEI = 226, DREI = 246;
  /* Stempelabdruck: Doppelring, Stern und zwei Zeilen; n Bilder nach dem Abdruck, davor nichts */
  const abdruck = (x, y, r, w, n, sx = 1, fuell = "none") => { if (n < 0) return ""; const z = 1 + 0.4 * Math.exp(-n / 1.3), d = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = (i % 2 ? 0.17 : 0.4) * r; return `${i ? "L" : "M"}${r1(q * Math.cos(a))},${r1(-0.18 * r + q * Math.sin(a))}`; }).join("") + "Z", b = klemme(r * 0.11, 3, 8); return gedreht(x, y, w, `<g transform="scale(${r1(100 * z * sx) / 100},${r1(100 * z) / 100})"><circle r="${r1(r)}" fill="${fuell}" stroke="${INK}" stroke-width="${r1(b * 1.25 * Q)}"/><circle r="${r1(r * 0.76)}" fill="none" stroke="${INK}" stroke-width="${r1(b * 0.6 * Q)}"/><path d="${d}" fill="${INK}"/>${strich(`M${r1(-0.42 * r)},${r1(0.32 * r)}H${r1(0.42 * r)}M${r1(-0.26 * r)},${r1(0.5 * r)}H${r1(0.26 * r)}`, b * 0.8)}</g>`) + (n < 9 ? schlag(n, x, y, r * 1.5, 9, 0.2, 6.4, r * 0.8, klemme(r * 0.12, 4, 9)) : ""); };
  const tasse = (x, y, w, n, q = 1) => gedreht(x, y, w, `<g transform="scale(${q})">` + strich("M30,-46h16q12,0 12,14t-12,14h-16", 10) + strich("M30,-46h16q12,0 12,14t-12,14h-16", 3, WEISS) + form("M-34,-66H34V-8q0,8 -8,8H-26q-8,0 -8,-8Z", WEISS, 5) + strich("M-20,-66V-34", 3) + kiste(-32, -36, 24, 26, GRUEN, 3.5) + abdruck(12, -34, 20, 10, n) + "</g>");
  const tuer = (auf, n) => { const b = 260 * Math.cos(auf * 1.2), s = 60 * Math.sin(auf * 1.2); let t = kiste(280, 372, 284, YF - 372, WEISS, 5) + kiste(296, 388, 252, YF - 388, INK, 4);
    t += form(`M296,388L${296 + b - 8},${388 - s * 0.4}V${YF + s}L296,${YF}Z`, WEISS, 5) + (auf < 0.02 ? kiste(330, 430, 184, 130, WEISS, 3.5) + kiste(330, 730, 184, 130, WEISS, 3.5) : ""); const x = 296 + b;
    return t + kiste(x - 46, 584, 28, 124, WEISS, 4.5) + ring(x - 32, 680, 5, INK, 2) + abdruck(446, 640, 40, -14, n, 1, WEISS) + strich(`M${x - 32},626H${x - 118}`, 19) + strich(`M${x - 32},626H${x - 118}`, 9, WEISS); };
  const raum = (R, f) => steg(120, 1700, YF - 70, YF + 74, 80, 28) + kiste(240, 150, WAND - 240, YF - 220, PAPIER, 5) + strich(`M240,${YF - 96}H${WAND}`, 3.5) + kiste(WAND, 130, 34, YF - 60, WEISS, 5) + kiste(760, 300, 250, 190, WEISS, 5) + form("M780,470L850,370L900,430L935,390L990,470Z", R, 3.5) + ring(940, 340, 14, WEISS, 3.5);
  return film("p125s", 268, function (f, R, S) {
    let s = "";
    if (f < CUT) {
      const [cx, cy, k] = lauf(f, [[0, [760, 600, 1.25]], [12, [740, 600, 1.27]], [30, [524, 612, 2.6]], [44, [530, 612, 2.6]], [70, [960, 610, 1.7]], [104, [966, 616, 1.8]], [122, [980, 640, 2.7]], [134, [984, 640, 2.7]], [158, [1440, 590, 1.9]], [CUT, [1470, 560, 2.3]]]); sicht(k);
      s = raum(R, f) + tuer(0.9 * (1 - sanft(lin(f, 0, 8))), f - LOS);
      s += kiste(WAND - 26, 430, 26, 230, INK, 4) + strich(`M${WAND - 26},440V650`, 4, WEISS);
      s += strich(`M960,${TISCH}V${YF + 10}M1200,${TISCH}V${YF + 10}`, 16) + strich(`M960,${TISCH}V${YF + 10}M1200,${TISCH}V${YF + 10}`, 7, WEISS) + kiste(920, TISCH, 320, 22, WEISS, 5) + kiste(1120, TISCH - 34, 86, 12, WEISS, 4) + kiste(1110, TISCH - 22, 92, 22, INK, 4) + kiste(1128, TISCH - 46, 70, 12, R, 4);
      const p = spiel(f, { wer: "halbglatze", x: 588, y: YF, g: G, blick: 270, saat: 6, arme: HAENGT, ...MIENE.ruhig }, [[LOS + 4, 5, { mund: "klein", augen: "gross", brauen: "hoch", seh: [1, 0.5] }], [36, 6, { mund: "ruhig", augen: "punkt", brauen: "skeptisch" }], [46, "geh", 900, { dauer: 26 }], [HEBT + 12, 4, { augen: "zu" }], [AB - 6, 4, { augen: "punkt", brauen: null }], [AB + 3, 4, { mund: "klein", augen: "gross", brauen: "hoch", seh: [1, 0.8] }], [136, "geh", 1428, { dauer: 22 }], [DENKT - 2, 5, { mund: "gerade", augen: "punkt", brauen: "skeptisch", seh: [1, 0] }], [WEGH + 3, 4, { mund: "o", augen: "gross", brauen: "hoch", seh: [0.7, -0.6] }]]);
      p.arme = [...p.arme]; let tx = [CUP, TISCH, 0], tn = f - AB - 2;
      /* Türklinke: Hand liegt auf, lässt los */
      if (f < 26) p.arme[1] = { von: { zu: [448, 622], hand: "faust" }, nach: {}, t: sanft(lin(f, LOS - 3, 11)), hand: f < LOS ? "faust" : "locker", lage: "vorn", haelt: f < LOS };
      if (f >= 72 && f < AB + 12) {
        const an = sanft(lin(f, 74, 8)), hoch = sanft(lin(f, HEBT, 10)) * (1 - sanft(lin(f, AB - 14, 12))), los = sanft(lin(f, AB, 9)), zu = [mische(CUP - 6, p.x + 24 * G, hoch), mische(TISCH - 30, YF - 72 * G, hoch)];
        p.arme[0] = los > 0 ? { von: { zu, hand: "faust" }, nach: {}, t: los, hand: "locker", lage: "vorn" } : { von: {}, nach: { zu, hand: "faust" }, t: an, hand: an > 0.7 ? "faust" : "offen", lage: "vorn", haelt: true };
        if (f >= HEBT && f < AB) { const h = stelle({ ...p, ding: "@@" }).haende[0], w = -46 * sanft(lin(f, HEBT + 6, 8)) * (1 - sanft(lin(f, AB - 16, 7))); tx = [h[0] + 6, h[1] + 30, w]; p.ding = tasse(...tx, -1); p.kopf = { ...(p.kopf || {}), neig: 0.35 * w }; }
      }
      if (f >= DENKT && f < WEGH + 10) { const u = sanft(lin(f, DENKT, 8)), v = sanft(lin(f, WEGH, 9)), zu = [p.x + 15 * G + 2 * Math.sin(f * 0.9) * (1 - v), YF - 90 * G]; p.arme[0] = v > 0 ? { von: { zu, hand: "faust" }, nach: {}, t: v, hand: "locker", lage: "vorn" } : { von: {}, nach: { zu, hand: "faust" }, t: u, hand: "faust", lage: "vorn" }; }
      if (f >= WEGH + 1) { const K = stelle({ ...p, ding: "@@" }).kopf; p.vorn = abdruck(K[0] + 11.4 * G, K[1] - 8 * G, 4.6 * G, 0, f - WEGH - 1, 0.42); }
      if (!p.ding) s += tasse(...tx, tn);
      s += stelle(p).svg; return kamera(cx, cy, k, s);
    }
    /* im Spiegel: das eigene Gesicht, dahinter seitenverkehrt Tür und Tasse mit ihren Abdrücken */
    const n = f - CUT, [cx, cy, k] = lauf(f, [[CUT, [960, 560, 1]], [CUT + 14, [960, 550, 1.06]], [262, [960, 540, 1.12]]]); sicht(k); const g = 12.6, X = 960, Y = 560 + 81 * g;
    const reib = (a, b) => sanft(lin(f, a, 7)) * (1 - sanft(lin(f, b, 7))), u1 = reib(WISCHT - 6, ZWEI - 3), u2 = reib(ZWEI + 6, DREI - 3), w1 = Math.sin(f * 1.05), stirn = [X + 5 * g + 2.6 * g * w1, Y - 92.5 * g], wange = [X - 12 * g, Y - 73 * g + 1.2 * g * w1];
    const p = { wer: "halbglatze", x: X, y: Y, g, blick: 0, strich: 6.5, lid: f < 214 ? 0 : MENSCH.lid(f, 8), augen: f < WISCHT ? "gross" : u1 > 0.4 ? "kneifen" : "punkt", brauen: f < WISCHT ? "hoch" : u1 > 0.4 || f < DREI ? "sorge" : "gerade", mund: f < WISCHT ? "klein" : u1 > 0.4 ? "gepresst" : f < DREI + 2 ? "schief" : "gerade", seh: f < WISCHT ? [0, -0.9] : f < ZWEI + 6 ? [0.2, -1] : f < DREI + 3 ? [-0.8, 0.5] : [0, 0], kopf: { neig: 3 * w1 * u1, dy: 0 }, arme: [{ von: {}, nach: { zu: wange, hand: "offen" }, t: u2, hand: u2 > 0.3 ? "offen" : "locker", lage: "vorn" }, { von: {}, nach: { zu: stirn, hand: "faust" }, t: u1, hand: u1 > 0.3 ? "faust" : "locker", lage: "vorn" }] };
    const K = stelle({ ...p, ding: "@@" }).kopf, am = (x, y, r, w, m) => gedreht(K[0], K[1], p.kopf.neig, abdruck(x * g, y * g, r * g, w, m));
    p.ding = am(-4.3, -10.4, 3.7, -12, f - WEGH + 40) + am(3.9, -10.6, 3.7, 17, f - ZWEI) + am(-10.2, 5.4, 3.7, 8, f - DREI);
    const cl = "p125sp"; let innen = `<rect x="400" y="20" width="1120" height="1060" fill="${WEISS}"/><rect x="400" y="20" width="1120" height="816" fill="${PAPIER}"/>` + strich("M400,836H1520", 4);
    innen += kiste(1190, 250, 250, 586, WEISS, 5) + kiste(1222, 290, 186, 180, WEISS, 3.5) + kiste(1222, 600, 186, 190, WEISS, 3.5) + strich("M1236,540h66", 16) + strich("M1236,540h66", 7, WEISS) + abdruck(1290, 548, 34, 12, 40, 1, "none");
    innen += strich("M476,836V680M660,836V680", 13) + strich("M476,836V680M660,836V680", 5, WEISS) + kiste(440, 662, 250, 18, WEISS, 5) + gedreht(566, 662, 0, `<g transform="scale(-1,1)">${tasse(0, 0, 0, 40)}</g>`);
    s = `<rect width="${W}" height="${H}" fill="${PAPIER}"/>` + strich("M0,1010H1920", 4) + `<clipPath id="${cl}"><rect x="460" y="70" width="1000" height="910"/></clipPath>` + kiste(424, 34, 1072, 982, INK, 6) + `<g clip-path="url(#${cl})">${innen}${stelle(p).svg}${strich("M500,330L640,110M500,410L690,110", 5)}</g>` + kiste(460, 70, 1000, 910, "none", 6) + strich("M442,52H1478V998H442Z", 3.5, WEISS);
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1259 Leiter klappt zusammen ------------------------------------------------ */
const p125leiter = (() => {
  const G = 3.1, YF = 900, TX = 560, HX = 1570, SP = 50, SEG = 150, HB = 54, RUNTER = 44, NIMMT = 64, GEHT = 76, STELLT = 104, STEIGT = 120, WACH = 146, KLAPP = [170, 181, 192], RUNTERTRITT = 200, OFFEN = 212;
  const kirsche = (x, y, r = 11) => strich(`M${x},${y - r}q3,-14 12,-24`, 3.5) + ring(x, y, r, INK, 3);
  /* Leiter in drei Teilen: Gelenke wandern beim Falten abwechselnd nach vorn (breiter) und zurück, der Fuß bleibt stehen */
  const hoehe = u => SEG * Math.cos(u * 1.44), leiter = (u, brett) => {
    const h = hoehe(u), si = Math.sin(u * 1.44), wj = j => HB * (1 + (j % 2 ? 0.3 : -0.04) * si); let t = "";
    for (let i = 2; i >= 0; i--) { const a = -i * h, b = -(i + 1) * h, wa = wj(i), wb = wj(i + 1), rail = strich(`M${r1(-wa)},${r1(a)}L${r1(-wb)},${r1(b)}M${r1(wa)},${r1(a)}L${r1(wb)},${r1(b)}`, 17) , rw = strich(`M${r1(-wa)},${r1(a)}L${r1(-wb)},${r1(b)}M${r1(wa)},${r1(a)}L${r1(wb)},${r1(b)}`, 8, WEISS); let sp = ""; for (const v of [1 / 6, 0.5, 5 / 6]) { const w = mische(wa, wb, v), y = mische(a, b, v), d = `M${r1(-w)},${r1(y)}H${r1(w)}`; sp += strich(d, 13) + strich(d, 5, WEISS); } t += sp + rail + rw; }
    for (const j of [1, 2]) t += ring(-wj(j), -j * h, 9, INK, 2) + ring(wj(j), -j * h, 9, INK, 2);
    return t + brett;
  };
  const mime = GESICHT.mime([{ bx: 0, by: -1 }], [[WACH + 8, 4, { bx: -1, by: -0.2 }], [WACH + 13, 4, { bx: 0.3, by: -1 }], [WACH + 17, 5, { bl: 1, braue: 16, bh: -0.4, auf: 0.75, mb: 12, mk: -0.5 }], [KLAPP[0], 3, "kneift"], [KLAPP[2] + 6, 6, { auf: 0.7, bx: -1, by: -0.6, bl: 1, braue: 10, mb: 13, mk: -0.4, wange: 0, mo: 0 }], [OFFEN + 8, 6, { bx: 0.2, by: -1 }], [234, 8, { auf: 0, bl: 0, mb: 14, mk: 0.5, wange: 0.6 }]], 6);
  /* Brett mit dem Zweck: zwei Kirschen und ein grünes Blatt; aus den Kirschen werden die Augen */
  const brett = (f, R) => { const w = klemme((f - WACH) / 5), yo = -84; let t = kiste(-84, -140, 168, 128, WEISS, 5) + [[-74, -130], [74, -130], [-74, -22], [74, -22]].map(([x, y]) => ring(x, y, 3, INK, 1)).join("");
    t += strich(`M-26,${yo - 18}Q-20,-122 4,-128M26,${yo - 18}Q22,-118 4,-128`, 4) + form("M4,-128Q22,-150 52,-136Q36,-116 4,-128Z", GRUEN, 4);
    return t + (w < 1 ? ring(-26, yo + 6, 20, INK, 3) + ring(26, yo + 6, 20, INK, 3) + (w < 0.2 ? strich("M-34,-86q3,-6 9,-7M18,-86q3,-6 9,-7", 3.5, WEISS) : "") : "") + (w > 0 ? GESICHT.miene(0, yo + 6, 0.92, { ...mime(f), da: w }, { ab: 28, w: 4.2 * Q, raster: R, mund: 42 }) : ""); };
  const korb = (x, y, n) => strich(`M${x},${y - 78}V${y - 44}M${x - 34},${y}Q${x - 30},${y - 46} ${x},${y - 46}T${x + 34},${y}`, 4) + (n > 0 ? Array.from({ length: n }, (_, i) => ring(x - 18 + 18 * (i % 3), y - 4 - 9 * Math.floor(i / 3), 10, INK, 2)).join("") : "") + form(`M${x - 40},${y}H${x + 40}L${x + 30},${y + 50}H${x - 30}Z`, WEISS, 5) + strich(`M${x - 37},${y + 17}H${x + 37}M${x - 33},${y + 33}H${x + 33}M${x - 14},${y + 2}v46M${x + 14},${y + 2}v46`, 3);
  return film("p125l", 266, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [620, 560, 1.4]], [44, [610, 580, 1.42]], [70, [650, 610, 1.4]], [104, [1370, 590, 1.24]], [142, [1520, 570, 1.3]], [160, [1570, 740, 2.5]], [170, [1570, 736, 2.5]], [182, [1530, 610, 1.4]], [262, [1500, 600, 1.42]]]); sicht(k);
    let s = steg(130, 2060, YF - 60, YF + 66, 60, 26) + strich(`M300,${YF + 24}l9,-18l9,18M860,${YF + 36}l9,-18l9,18M1080,${YF - 14}l9,-18l9,18M220,${YF - 20}l9,-18l9,18`, 4);
    s += NATUR.wolke(1010, 230, 210, { form: 1, strich: 5 * Q }) + NATUR.wolke(1230, 330, 140, { form: 0, strich: 5 * Q });
    /* Kirschbaum */
    s += form(`M${TX + 80},${YF - 20}Q${TX + 112},${YF - 180} ${TX + 92},${YF - 520}H${TX + 158}Q${TX + 150},${YF - 180} ${TX + 186},${YF - 20}Z`, WEISS, 5) + strich(`M${TX + 122},${YF - 60}v-70M${TX + 134},${YF - 190}v-90`, 3.5);
    const krone = []; for (let i = 0; i < 13; i++) { const a = i / 13 * PI2; krone.push([TX + 90 + 330 * Math.cos(a), 270 + 190 * Math.sin(a)]); }
    s += form(krone.map(([x, y], i) => { const [u, v] = krone[(i + 1) % 13]; return `${i ? "" : `M${r1(x)},${r1(y)}`}A92,92 0 0 1 ${r1(u)},${r1(v)}`; }).join("") + "Z", WEISS, 5) + strich(`M${TX - 80},210q40,-50 90,-20M${TX + 190},180q50,-40 90,0M${TX + 40},330q40,-30 80,0`, 3.5);
    const pfl = [[TX - 66, 432, 12], [TX - 90, 400, 34]]; for (const [x, y] of [[TX - 170, 330], [TX - 130, 250], [TX + 10, 200], [TX + 60, 420], [TX + 130, 280], [TX + 230, 380], [TX + 300, 270], [TX + 210, 150], [TX + 330, 400], [TX - 20, 330]]) s += kirsche(x, y); for (const [x, y, ab] of pfl) if (f < ab) s += kirsche(x, y);
    s += korb(TX + 98, 566, 4 + (f >= 22) + (f >= 43));
    /* Haus der Nachbarin */
    s += kiste(1340, 170, 640, YF - 190, WEISS, 5) + form("M1296,176L1380,60H1980V176Z", INK, 5) + kiste(1790, 560, 140, YF - 580, WEISS, 5) + kiste(1812, 586, 96, 92, R, 4) + strich(`M1810,740h26`, 8) + strich(`M1360,${YF - 90}h60M1400,${YF - 70}h60M1700,${YF - 110}h50M1360,240h50M1700,220h60`, 3.5);
    const fx = 1470, fw = 200, fy = 252, fh = 180, o = sanft(lin(f, OFFEN, 7)); s += kiste(fx, fy, fw, fh, o > 0 ? INK : R, 5);
    if (o > 0.3) { const q = { wer: "bob-mit-pony", x: fx + 100, y: fy + fh + 38 * G + mische(120, 0, sanft(lin(f, OFFEN + 3, 9))), g: G, blick: mische(0, -20, sanft(lin(f, OFFEN + 12, 8))), lid: MENSCH.lid(f, 3), augen: "punkt", brauen: f > 232 ? "skeptisch" : "hoch", mund: f > 232 ? "gerade" : "klein", seh: f < 232 ? [-0.5, 1] : [0.1, 1], arme: [-1, 1].map(v => ({ zu: [fx + 100 + v * 62, fy + fh - 4], hand: "locker", lage: "vorn" })) }; s += `<clipPath id="p125lf"><rect x="${fx}" y="${fy - 60}" width="${fw}" height="${fh + 60}"/></clipPath><g clip-path="url(#p125lf)">${stelle(q).svg}</g>`; }
    for (const q of [-1, 1]) { const b = fw / 2 * Math.cos(o * 1.95), x0 = q < 0 ? fx : fx + fw, x1 = x0 - q * b, v = 14 * Math.sin(o * 1.95); s += form(`M${x0},${fy}L${r1(x1)},${r1(fy - v)}V${r1(fy + fh + v)}L${x0},${fy + fh}Z`, o > 0 ? WEISS : "none", 5) + (o < 0.05 ? "" : form(`M${r1(mische(x0, x1, 0.18))},${r1(fy + 16)}L${r1(mische(x0, x1, 0.82))},${r1(fy + 16 - v * 0.6)}V${r1(fy + fh - 16 + v * 0.6)}L${r1(mische(x0, x1, 0.18))},${r1(fy + fh - 16)}Z`, R, 3.5)); }
    s += kiste(fx - 18, fy + fh, fw + 36, 18, WEISS, 5);
    /* Leiter: steht am Baum, liegt auf der Schulter, steht am Fenster, faltet sich */
    const kl = KLAPP.reduce((a, t, i) => a + [0.42, 0.3, 0.28][i] * haus(lin(f, t, 7)), 0), beben = f > WACH && f < KLAPP[0] ? 1.6 * Math.sin(f * 2.1) * lin(f, WACH + 18, 5) : 0;
    let p = spiel(f, { wer: "kopfhoerer", x: TX, y: YF, g: G, blick: 180, saat: 2, arme: HAENGT, ...MIENE.froh }, [[NIMMT, 9, { blick: 90 }], [GEHT, "geh", HX - 130, { dauer: 28 }], [STELLT + 12, "geh", [HX, YF + 4], { dauer: 6 }], [KLAPP[0], 4, MIENE.staunt], [RUNTERTRITT + 14, 7, { ...MIENE.ratlos }], [OFFEN + 14, 6, { augen: "punkt", brauen: "sorge", mund: "schief", seh: [0.9, -0.8] }]]);
    p.arme = [...p.arme]; const auf = sanft(lin(f, NIMMT + 2, 10)) * (1 - sanft(lin(f, STELLT, 11))), drueben = f >= STELLT; let lx = drueben ? HX : TX, ly = YF - 8, lw = 0;
    const trag = [p.x + 6 * G, YF - 37 * G]; if (auf > 0) { lx = mische(lx, trag[0] - 225, auf); ly = mische(ly, trag[1], auf); lw = 90 * auf; }
    const L = gedreht(lx + beben, ly, lw, leiter(kl, brett(f, R)));
    /* auf der Leiter */
    const oben = f < NIMMT ? mische(200, 0, sanft(lin(f, RUNTER, 18))) : f >= STEIGT - 2 && f < RUNTERTRITT ? 250 * lin(f, STEIGT, 22) : -1; let vor = true;
    if (oben >= 0 && (f < NIMMT || f >= STEIGT)) {
      const q = MENSCH.leiter(oben, { x: lx, y: YF - 8 - SP / 2 - (f < NIMMT ? 0 : 0), sprosse: SP, g: G, breit: 50 / G }), dy = f < KLAPP[0] ? 0 : (1 - hoehe(kl) / SEG) * (oben + 25), y0 = q.y; q.y += dy; q.beine.forEach(b => b.fuss[1] += dy); q.arme.forEach(a => { a.zu[1] += dy + (f < KLAPP[0] ? 0 : 0.35 * dy); a.zu[1] = Math.min(a.zu[1], q.y - 24 * G); a.lage = "vorn"; });
      if (f < NIMMT && f < RUNTER) { const kn = [[0, [TX - 66, 436]], [11, [TX - 66, 436]], [20, [TX + 92, 548]], [24, [TX + 92, 548]], [33, [TX - 88, 410]], [35, [TX - 88, 410]], [42, [TX + 92, 548]]]; let i = 0; while (i < kn.length - 2 && f >= kn[i + 1][0]) i++; const u = sanft(lin(f, kn[i][0], kn[i + 1][0] - kn[i][0])), z = punkt(kn[i][1], kn[i + 1][1], u); const v = Math.sin(Math.PI * u) * (i % 3 ? 18 : 18); q.arme[1] = { zu: [z[0], z[1] - v], hand: "faust", lage: "vorn", haelt: true }; if ((f >= 12 && f < 22) || (f >= 34 && f < 43)) q.ding = kirsche(z[0], z[1] - v + 16); }
      else if (f < RUNTER + 6) {}
      if (f >= STEIGT && f < STEIGT + 7) p = MENSCH.misch({ ...p, x: HX, blick: 90 }, { ...p, ...q }, sanft(lin(f, STEIGT - 1, 8))); else p = { ...p, ...q, ...(f >= KLAPP[0] ? { kopf: { neig: 4 * Math.sin(f * 1.3), dy: -0.6 } } : {}) };
    } else if (f < STELLT + 12 && f >= NIMMT) { const u = sanft(lin(f, NIMMT, 9)) * (1 - sanft(lin(f, STELLT + 5, 7))); p.arme[0] = { von: {}, nach: { zu: [p.x + 11 * G, ly - HB], hand: "faust" }, t: u, hand: "faust", lage: "vorn", haelt: true }; if (f < NIMMT + 7) { const q = MENSCH.leiter(0, { x: TX, y: YF - 8 - SP / 2, sprosse: SP, g: G, breit: 50 / G }); q.arme.forEach(a => a.lage = "vorn"); p = { ...MENSCH.misch({ ...p, ...q }, p, sanft(lin(f, NIMMT - 1, 8))) }; } }
    if (f >= RUNTERTRITT) { const T = tritt(f, RUNTERTRITT, 14, HX, HX - 190, YF + 10, G, 0), u = sanft(lin(f, RUNTERTRITT, 6)), fall_ = mische(-40, 0, sanft(lin(f, RUNTERTRITT, 8))); p = { ...p, ...T, y: T.y ?? YF + 10, blick: mische(180, 360, u) % 360, huefte: T.huefte, arme: p.arme.map(a => f < RUNTERTRITT + 9 ? { von: { winkel: [150, 20] }, nach: {}, t: sanft(lin(f, RUNTERTRITT - 1, 9)) } : {}) }; const z = sanft(lin(f, 236, 9)); if (f > 222) { const an = sanft(lin(f, 222, 8)); p.arme[0] = { von: {}, nach: { zu: [p.x - 30 * G, YF - 62 * G], hand: "zeigen" }, t: an, hand: an > 0.5 ? "zeigen" : "locker", lage: "vorn" }; } }
    if (f >= GEHT - 12 && f < STELLT + 8) s += stelle({ ...p, ding: L }).svg; else s += L + stelle(p).svg;
    KLAPP.forEach((t, i) => { s += schlag(f - t - 3, HX, YF - 8 - 3 * hoehe(kl) * 0.6, 120, 8, 3.3, 6.1, 40, 7); }); s += staub(f - KLAPP[2] - 4, HX, YF - 6, 1.5, 7, 18);
    return kamera(cx, cy, k, s);
  });
})();

Object.assign(EFFEKTE, { p125stuetze, p125tueren, p125schluessel, p125tueten, p125rahmen, p125tresor, p125thron, p125schnee, p125stempel, p125leiter });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p125tueren", [
  ["schirmmuetze", "hand0", 37, 43],
  ["ein-zopf-vorn", "hand0", 76, 84],
  ["ein-zopf-vorn", "hand1", 77, 83],
  ["stirnband", "reicht0", 125, 211],
  ["stirnband", "reicht1", 125, 211],
]);
ruhig("p125schluessel", [
  ["runde-brille", "hand0", 71, 76],
  ["runde-brille", "hand1", 75, 79],
  ["runde-brille", "hand0", 97, 101],
  ["runde-brille", "hand0", 117, 124],
  ["runde-brille", "hand1", 118, 124],
  ["runde-brille", "hand0", 126, 133],
  ["runde-brille", "hand1", 126, 132],
  ["runde-brille", "hand0", 141, 147],
  ["runde-brille", "hand1", 141, 145],
]);
ruhig("p125tueten", [
  ["", "fuss0", 65, 69, [830, 900]],
  ["", "hand0", 95, 98, [753, 875]],
  ["", "hand0", 95, 98, [637, 925]],
  ["", "hand1", 96, 102, [655, 931]],
]);
ruhig("p125tresor", [
  ["pferdeschwanz", "hand0", 33, 36],
  ["pferdeschwanz", "hand1", 33, 36],
  ["pferdeschwanz", "hand1", 65, 74],
  ["pferdeschwanz", "hand0", 136, 140],
]);
ruhig("p125thron", [
  ["schnauzer", "fuss1", 153, 158],
  ["schnauzer", "fuss0", 154, 158],
]);
ruhig("p125leiter", [
  ["kopfhoerer", "reicht1", 4, 7],
  ["kopfhoerer", "reicht1", 18, 26],
  ["kopfhoerer", "reicht1", 31, 36],
  ["kopfhoerer", "hand1", 39, 46],
  ["kopfhoerer", "reicht1", 41, 47],
  ["kopfhoerer", "hand1", 47, 51],
  ["kopfhoerer", "hand1", 60, 67],
  ["kopfhoerer", "reicht1", 60, 63],
  ["kopfhoerer", "hand0", 61, 67],
  ["kopfhoerer", "hand1", 77, 86],
  ["kopfhoerer", "fuss1", 79, 87],
  ["kopfhoerer", "hand1", 87, 96],
  ["kopfhoerer", "fuss1", 89, 97],
  ["kopfhoerer", "reicht1", 127, 129],
  ["kopfhoerer", "hand0", 129, 133],
  ["kopfhoerer", "reicht0", 132, 134],
  ["kopfhoerer", "reicht1", 136, 138],
  ["kopfhoerer", "reicht0", 140, 152],
  ["kopfhoerer", "hand1", 192, 196],
  ["kopfhoerer", "reicht1", 193, 196],
  ["kopfhoerer", "fuss1", 197, 202],
  ["kopfhoerer", "fuss0", 198, 202],
  ["kopfhoerer", "hand0", 199, 207],
  ["kopfhoerer", "hand1", 199, 202],
  ["kopfhoerer", "hand1", 202, 209],
]);
