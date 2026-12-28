/* Metaphern, Paket 129: fünf Bilder, die den Szenentexten fehlten (1268 bis 1272).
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

/* ---- 1268 Rathäuser am Kabel --------------------------------------------- */
const p129kabel = (() => {
  const PX = 960, PY = 800, PB = 400, PH = 560;
  /* x, Standlinie, Größe, Bauart, Buchse am Portal, Beginn */
  const ORTE = [[-1, 470, 800, 1, 0, 0, 18], [1, 1440, 800, 0.94, 1, 1, 48], [-1, 300, 440, 0.9, 2, 2, 78], [1, 1640, 440, 1, 3, 3, 108], [-1, 180, 800, 0.84, 1, 4, 138], [1, 1748, 800, 0.88, 0, 5, 168]];
  const LANG = 30;
  /* Rathaus von vorn, Mitte unten (0, 0); an: 0 Fenster schwarz, 1 hell */
  const dach = (b, y, h) => eck([[-b / 2 - 12, y], [0, y - h], [b / 2 + 12, y]], INK);
  const uhr = (x, y, r, f, an) => ring(x, y, r, WEISS, 4) + strich(`M${ecken([[x, y]])}L${ecken([[x + r * 0.55 * Math.sin(f * an * 0.05 + 0.6), y - r * 0.55 * Math.cos(f * an * 0.05 + 0.6)]])}M${r1(x)},${r1(y)}V${r1(y - r * 0.7)}`, 3.4);
  function haus_(art, f, an, auf) {
    const fen = (x, y, b = 24, h = 34) => kiste(x - b / 2, y, b, h, INK, 3.6) + (an > 0 ? ohne(x - b / 2 + 1.8, y + h - 1.8 - (h - 3.6) * an, b - 3.6, (h - 3.6) * an, WEISS) : "") + strich(`M${r1(x)},${y}v${h}`, 3);
    const tuer = (b = 34, h = 54) => kiste(-b / 2, -h, b, h, INK, 4) + (auf < 1 ? kiste(-b / 2, -h, b * (1 - 0.72 * auf), h, WEISS, 4) : "") + strich(`M${-b / 2 - 10},${-1}H${b / 2 + 10}`, 6);
    if (art === 0) return kiste(-86, -118, 172, 118) + dach(172, -118, 52) + kiste(-24, -206, 48, 60) + eck([[-32, -206], [0, -250], [32, -206]], INK) + uhr(0, -176, 15, f, an) + [-60, 60].map(x => fen(x, -100) + fen(x, -48)).join("") + fen(-28, -100, 20) + fen(28, -100, 20) + tuer();
    if (art === 1) return kiste(-70, -96, 140, 96) + eck([[-82, -96], [-50, -140], [50, -140], [82, -96]], INK) + kiste(-13, -178, 26, 38) + eck([[-19, -178], [0, -204], [19, -178]], INK) + [-46, 46].map(x => fen(x, -76, 26, 40)).join("") + uhr(0, -116, 13, f, an) + tuer(32, 52);
    if (art === 2) return [-60, 60].map(x => kiste(x - 28, -128, 56, 128) + eck([[x - 36, -128], [x, -176], [x + 36, -128]], INK) + fen(x, -112, 20, 32) + fen(x, -54, 20, 32)).join("") + kiste(-34, -106, 68, 106) + strich("M-34,-106H34", 9) + uhr(0, -82, 13, f, an) + tuer(34, 50);
    return kiste(-94, -90, 188, 90) + kiste(-102, -104, 204, 16, INK) + kiste(28, -196, 44, 92) + kiste(22, -206, 56, 12, INK) + uhr(50, -172, 14, f, an) + [-74, -44, 44, 74].map(x => fen(x, -74, 20, 40)).join("") + tuer(36, 54);
  }
  const buchse = i => { const s = i % 2 ? 1 : -1, r = Math.floor(i / 2); return [PX + s * (PB / 2 + 4), PY - [70, 330, 170][r], s]; };
  /* Kabel als Punktreihe: vom Haus zur Buchse; unten liegt es auf dem Boden, oben hängt es durch */
  const BAHN = ORTE.map(([s, x, y, g, , b]) => {
    const [bx, by] = buchse(b), a = [x - s * 60 * g, y - 26 * g], q = []; const oben = y < 700, weit = !oben && Math.abs(x - PX) > 600;
    const p = oben ? [a, [a[0] - s * 60, a[1] + 16], [(a[0] + bx) / 2, Math.max(a[1], by) + 72], [bx + s * 74, by + 8], [bx + s * 26, by]]
      : weit ? [a, [a[0] - s * 40, y + 34], [a[0] - s * 150, y + 46], [bx + s * 190, y + 44], [bx + s * 116, y - 60], [bx + s * 70, by + 4], [bx + s * 26, by]]
        : [a, [a[0] - s * 40, y - 8], [bx + s * 66, y - 4], [bx + s * 44, by + 14], [bx + s * 26, by]];
    const o = i => p[klemme(i, 0, p.length - 1)];
    for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < 16; k++) { const t = k / 16, [A, B, C, D] = [o(i - 1), o(i), o(i + 1), o(i + 2)]; q.push([0, 1].map(j => 0.5 * (2 * B[j] + (C[j] - A[j]) * t + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * t * t + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * t ** 3))); }
    q.push(p[p.length - 1]); const L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return { q, L };
  });
  function kabel(i, u) {
    const { q, L } = BAHN[i], l = L[L.length - 1] * u; if (u <= 0.01) return ""; let n = 1; while (n < q.length - 1 && L[n] < l) n++;
    const t = (l - L[n - 1]) / (L[n] - L[n - 1] || 1), e = punkt(q[n - 1], q[n], klemme(t)), z = q.slice(0, n).concat([e]), r = z[Math.max(0, z.length - 4)], w = Math.atan2(e[1] - r[1], e[0] - r[0]) * 180 / Math.PI;
    return strich("M" + z.map(p => ecken([p])).join("L"), 9) + gedreht(e[0], e[1], w, strich("M12,-7H26M12,7H26", 5) + kiste(-14, -15, 28, 30, INK));
  }
  return film("p129k", 270, function (f, R) {
    const da = ORTE.map(o => f - (o[6] + LANG)), zahl = da.filter(n => n >= 0).length;
    const [cx, cy, k] = lauf(f, [[0, [960, 520, 1.2]], [60, [960, 520, 1.1]], [130, [960, 500, 1]], [262, [960, 500, 1]]]); sicht(k);
    let s = "";
    for (const [x0, x1, y] of [[90, 560, 800], [1350, 1840, 800], [190, 410, 440], [1510, 1760, 440]]) s += NATUR.platte(x0, x1, y, { tiefe: 40, dicke: 16 });
    s += NATUR.platte(PX - 280, PX + 280, PY, { tiefe: 44, dicke: 20 });
    /* das gemeinsame Portal: ein Tor, über dem für jedes Haus ein Feld aufgeht */
    const ruck = da.reduce((a, n) => a + feder(n, 3, 0.9, 5), 0); let p = kiste(-PB / 2, -PH, PB, PH) + kiste(-PB / 2 - 22, -PH - 34, PB + 44, 38, INK);
    p += kiste(-104, -300, 208, 300, INK) + strich("M-124,0V-320H124V0", 6);
    for (let i = 0; i < 6; i++) { const n = da[i], x = -122 + (i % 3) * 122, y = -PH + 40 + Math.floor(i / 3) * 96, u = n < 0 ? 0 : haus(klemme(n / 12)); p += kiste(x - 46, y, 92, 76, INK) + (u ? kiste(x - 46 * u, y + 38 - 38 * u, 92 * u, 76 * u) + bei(x, y + 38, `<g transform="scale(${r1(u * 10) / 10})">` + eck([[-26, 0], [0, -24], [26, 0]], INK, 4) + kiste(-19, 0, 38, 24, WEISS, 4) + ohne(-5, 9, 10, 15, INK) + "</g>") : ""); }
    /* Türflügel gehen auf, wenn alle angeschlossen sind */
    const auf = sanft(lin(f, 206, 26)), b = 104 * (1 - 0.8 * auf); p += [-1, 1].map(q => eck([[q * 104, -300], [q * (104 - b), -300 + 14 * auf], [q * (104 - b), 14 * auf * 0.6], [q * 104, 0]]) + ring(q * (104 - b * 0.84), -140, 6, INK, 0)).join("");
    p += [0, 1, 2, 3, 4, 5].map(i => { const [x, y, q] = buchse(i); return kiste(x - PX - (q > 0 ? 4 : 22), y - PY - 24, 26, 48, WEISS) + strich(`M${r1(x - PX + q * 9)},${y - PY - 8}h0M${r1(x - PX + q * 9)},${y - PY + 8}h0`, 7); }).join("");
    s += bei(PX, PY + ruck * 0.4, p);
    ORTE.forEach(([q, x, y, g, art, , ab], i) => { const n = da[i], an = n < 0 ? 0 : haus(klemme(n / 10)); s += gedreht(x, y, 0, haus_(art, f, an, sanft(lin(n, 6, 16))), g * (1 + feder(n, 0.012, 1, 6)), g * (1 - feder(n, 0.02, 1, 6))); s += kiste(x - q * 60 * g - 11, y - 26 * g - 12, 22, 24, INK, 4) + kabel(i, sanft(lin(f, ab, LANG)));
      if (n >= 0) { const [bx, by] = buchse(ORTE[i][5]); s += schlag(n, bx + q * 24, by, 30, 5, q > 0 ? -1.2 : Math.PI - 1.2, q > 0 ? 1.2 : Math.PI + 1.2, 20, 5); } });
    /* Haken auf dem Tor, wenn alle sechs angeschlossen sind */
    const h = haus(lin(f, 214, 14)); if (f > 214) s += gedreht(PX, PY - 170, 0, `<path d="M-46,2L-14,34L50,-36" fill="none" stroke="${INK}" stroke-width="38" stroke-linejoin="miter"/><path d="M-46,2L-14,34L50,-36" fill="none" stroke="${GRUEN}" stroke-width="26" stroke-linejoin="miter"/>`, h);
    return kamera(cx, cy, k, s);
  });
})();

/* ---- 1269 Drei Quadrate zucken ------------------------------------------- */
const p129zuckt = (() => {
  const A = 46, Y = 800, X0 = 176, N = 34;
  /* Verstreut: Lücken in der unteren Reihe, darauf hier und da eines quer über zweien */
  const LUECKE = [4, 11, 12, 18, 24, 25, 31], AUF = [0, 1, 6, 8, 14, 15, 20, 22, 27, 28], AUFAUF = [0, 14, 27], WACH = [[10, 0], [17, 1], [26, 2]];
  const TEILE = [...Array.from({ length: N }, (_, i) => i).filter(i => !LUECKE.includes(i)).map(i => ({ x: X0 + i * A + 6 * (zufall(i * 9) - 0.5) + 23, y: Y - 22, w: 0, i, oben: true })),
    ...AUF.map(i => ({ x: X0 + i * A + 46 + 10 * (zufall(i) - 0.5), y: Y - 65, w: 5 * (zufall(i * 5) - 0.5), i: i + 0.5 })), ...AUFAUF.map(i => ({ x: X0 + i * A + 66, y: Y - 109, w: 9 * (zufall(i * 3 + 1) - 0.5), i: i + 0.6 }))];
  /* Zuckungen: [Bild, Höhe, Dauer]; sie werden dichter und höher, am Ende bleibt jedes in der Luft */
  const PLAN = [[[34, 16, 6], [48, 26, 8], [70, 40, 10], [100, 44, 12], [122, 60, 13], [148, 90, 15], [176, 130, 17]], [[86, 20, 7], [108, 34, 9], [132, 40, 11], [158, 72, 14], [184, 116, 16]], [[116, 20, 7], [140, 36, 9], [164, 54, 12], [190, 100, 15]]];
  const LOS = [206, 214, 222], HOEHE = [310, 250, 280];
  function wach(k, f) {
    let y = 0, w = 0, d = 1, land = -99;
    for (const [ab, h, n] of PLAN[k]) { if (f < ab) break; const t = (f - ab) / n; if (t < 1) { y = h * 4 * t * (1 - t); w = 16 * Math.sin(Math.PI * 2 * t) * h / 90; } else land = ab + n; if (f >= ab - 3 && t < 0) d = 0.9; }
    for (const [ab] of PLAN[k]) if (f >= ab - 4 && f < ab) d = 1 - 0.05 * (f - ab + 5);
    if (f - land < 6 && y === 0) d = 1 - 0.2 * Math.sin(Math.PI * (f - land) / 6);
    if (f >= LOS[k]) { const u = sanft(lin(f, LOS[k], 34)); y = HOEHE[k] * u + 12 * u * Math.sin((f - LOS[k]) * 0.14 + k); w = u * (14 * Math.sin((f - LOS[k]) * 0.1 + k * 2)); d = 1; }
    else if (f >= LOS[k] - 4) d = 0.78;
    return { y, w, d, land };
  }
  return film("p129z", 270, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [960, 610, 1.1]], [32, [690, 690, 1.95]], [84, [720, 680, 1.85]], [128, [980, 650, 1.5]], [200, [960, 560, 1.06]], [262, [960, 540, 1]]]); sicht(k);
    const Z = WACH.map((_, i) => wach(i, f)); let s = NATUR.platte(130, 1790, Y, { tiefe: 40, dicke: 18 }), vorn = "";
    for (const t of TEILE) {
      const q = WACH.findIndex(([i]) => i === t.i && t.oben); let x = t.x, y = t.y, w = t.w;
      if (q >= 0) { const z = Z[q]; vorn += gedreht(x, y - z.y + 23 * (1 - z.d), mische(w, 0, Math.min(z.y / 40, 1)) + z.w, kiste(-22, -22, 44, 44, q === 0 ? GRUEN : INK, 5), 2 - z.d, z.d); if (z.y > 6 && f < LOS[q]) vorn += strich([-1, 1].map(p => `M${r1(x + p * 34)},${r1(y + 4 - z.y)}v${r1(Math.min(z.y * 0.4, 30))}`).join(""), 4); continue; }
      /* Nachbarn federn bei jeder Landung ein wenig nach */
      for (let q = 0; q < 3; q++) { const d = Math.abs(t.i - WACH[q][0]); if (d < 4 && f - Z[q].land < 14 && f >= Z[q].land) w += feder(f - Z[q].land - d, (4 - d) * 1.3, 1.1, 4) * (t.i < WACH[q][0] ? -1 : 1); }
      s += gedreht(x, y, w, kiste(-21, -21, 42, 42, INK, 3) + strich("M-13,-12H-4", 3.4, WEISS));
    }
    return kamera(cx, cy, k, s + vorn);
  });
})();

/* ---- 1270 Sauberes Viereck im Staub --------------------------------------- */
const p129staub = (() => {
  const TEXT = "STIMMT?", G = 6, FX = 640, FY = 850, NX = 935, NY = 420, NB = 150, NH = 130, AB = 74, LOS = 92;
  const zettel = (h = 0) => eck([[-NB / 2, -NH / 2], [NB / 2, -NH / 2], [NB / 2, NH / 2 - 26], [NB / 2 - 26, NH / 2], [-NB / 2, NH / 2]], GRUEN) + form(`M${NB / 2 - 26},${NH / 2}V${NH / 2 - 26}H${NB / 2}Z`) + wort(TEXT, 0, -14, 29) + strich("M-52,24H34", 4);
  const koernchen = Array.from({ length: 26 }, (_, i) => [zufall(i) - 0.5, zufall(i + 40), zufall(i + 80)]);
  return film("p129s", 260, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [960, 520, 1]], [66, [930, 470, 1.18]], [104, [900, 450, 1.22]], [150, [860, 440, 1.24]], [200, [950, 430, 1.5]], [252, [950, 430, 1.5]]]); sicht(k);
    const id = "p129p", raster = `<defs><pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><rect width="9" height="9" fill="${INK}"/><circle cx="4.5" cy="4.5" r="1.9" fill="${WEISS}"/></pattern></defs>`;
    let s = raster;
    /* Tisch und Bildschirm: der Staub liegt als helles Raster auf dem Schwarz, unter dem Zettel ist es blank */
    s += kiste(822, 648, 640, 26, INK) + kiste(860, 674, 24, 190) + kiste(1400, 674, 24, 190) + kiste(1046, 590, 120, 58) + kiste(986, 634, 240, 14, INK) + kiste(796, 214, 620, 384) + kiste(826, 244, 560, 324, INK) + ohne(828, 246, 556, 320, `url(#${id})`) + ohne(NX - NB / 2, NY - NH / 2, NB, NH, INK) + strich("M826,244H1386V568H826Z", 5) + ring(1106, 583, 5, INK, 0);
    s += strich("M806,207" + Array.from({ length: 15 }, (_, i) => `q${r1(19 + 3 * zufall(i))},${r1(-8 - 9 * zufall(i + 4))} 40,0`).join(""), 4);   // Staub auf der Oberkante
    const n = f - LOS;
    if (n > 26) s += [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], i) => { const u = feder(n - 34 - i * 3, 1, 0.42, 9), l = 20 * Math.max(0, Math.sin(Math.PI * klemme((n - 30 - i * 3) / 30))); return l > 1 ? strich(`M${r1(NX + a * (NB / 2 + 14))},${r1(NY + b * (NH / 2 + 14))}l${r1(a * l)},${r1(b * l)}`, 5, WEISS) : ""; }).join("");
    /* Figur: tritt heran, fasst den Zettel, zieht ihn ab, bläst den Staub fort */
    const nah = [NX - NB / 2 + 6, NY + 34], P = spiel(f, { x: 300, y: FY, g: G, blick: 90, wer: "locken-kurz", arme: HAENGT, saat: 3 }, [[0, "geh", FX, { dauer: 44 }], [46, 16, { lehne: 11, kopf: { neig: -2 } }], [LOS + 10, 20, { lehne: 0, blick: 62, kopf: { neig: 6 } }], [176, 14, { blick: 84, kopf: { neig: 0 } }]]);
    Object.assign(P, miene(f, [[0, "ruhig"], [40, "ruhig", { seh: [0.9, -0.2] }], [70, "muehe", { seh: [0.9, 0] }], [LOS + 6, "ruhig", { seh: [0.2, 0.7] }], [136, "muehe", { mund: "staunen", augen: "kneifen", brauen: undefined }], [160, "staunt", { seh: [0.9, -0.1] }], [206, "ratlos", { seh: [0.9, 0] }]]));
    const halt = [FX + 21 * G, FY - 42 * G], u = sanft(lin(f, 54, AB - 54)), zieht = f < AB ? 0 : f < LOS ? 0.08 * sanft(lin(f, AB, LOS - AB)) : 0.08 + 0.92 * sanft(lin(n, 0, 24)), hand = [mische(nah[0], halt[0], zieht), mische(nah[1], halt[1], zieht) - 46 * Math.sin(Math.PI * klemme(zieht))];
    P.arme = [greif(hand, u, { hand: "faust", haelt: f >= AB }, P.arme[0] || {}), P.arme[1] || {}];
    const w = f < LOS ? -5 * lin(f, AB, LOS - AB) : mische(-5, 4, sanft(lin(n, 0, 24))) + feder(n - 2, 7, 0.7, 9) + (f >= 136 && f < 156 ? 5 * Math.sin((f - 136) * 1.1) : 0);
    const mz = [mische(NX, hand[0] + NB / 2 - 6, f < AB ? 0 : klemme(zieht * 4)), mische(NY, hand[1] - 34, f < AB ? 0 : klemme(zieht * 4))];
    if (f < LOS) { s += gedreht(mz[0], mz[1], w * 0.6, zettel()); s += stelle({ ...P, arme: [{ ...P.arme[0], haelt: false }, P.arme[1]] }).svg; }
    else s += stelle({ ...P, ding: gedreht(mz[0], mz[1], w, zettel()) }).svg;
    /* Staub rieselt beim Abziehen und fliegt beim Pusten */
    if (n >= 0 && n < 46) s += koernchen.map(([a, b, c]) => { const t = n - b * 14; return t > 0 && t < 30 ? ring(NX + a * NB * 1.1 - t * 0.6, NY + NH / 2 + t * t * 0.42 * (0.6 + c), 3.4 + 2.6 * c, WEISS, 3) : ""; }).join("");
    if (f >= 138 && f < 176) { const m = f - 138; s += [0, 1, 2, 3, 4].map(i => { const t = m - i * 3; if (t < 0 || t > 24) return ""; const q = 13 * Math.sin(Math.PI * Math.min(1, t / 24 + 0.15)) * (0.8 + 0.5 * zufall(i + 9)); return ring(halt[0] + 90 + 200 * haus(t / 24) * (0.7 + 0.3 * zufall(i)), halt[1] - 70 - 46 * zufall(i + 5) - t * 2.2, q, WEISS, 4); }).join("") + strich([0, 1, 2].map(i => { const l = klemme(m / 8) * (1 - klemme((m - 12) / 8)); return l > 0.05 ? `M${r1(FX + 18 * G)},${r1(FY - 77 * G + i * 14)}h${r1(44 * l)}` : ""; }).join(""), 4); }
    return kamera(cx, cy, k, s);
  });
})();

/* ---- 1271 Drei Haken in der Wand ------------------------------------------ */
const p129haken = (() => {
  const RX = 250, RB = 640, OBEN = 170, BODEN = 850, HX = [1120, 1390, 1660], HY = 400, AB = [22, 74, 126], FLUG = 14, DREH = 30;
  /* Wandhaken von vorn: Rosette mit Schraube, darunter der Bogen */
  const haken = tief => form("M-13,20V92C-13,140 56,140 56,92V80", "none", 34) + strich("M-13,20V92C-13,140 56,140 56,92V80", 22, WEISS) + ring(56, 78, 17, INK, 0) + ring(0, 0, 44, INK) + ring(0, 0, 29, WEISS, 5) + strich("M-15,-15L15,15M15,-15L-15,15", 7);
  /* Regal, voll und nach vier verschiedenen Ordnungen eingeräumt */
  const buch = (x, y, b, h, w, a) => gedreht(x, y, w, kiste(0, -h, b, h, a ? INK : WEISS) + (a === 2 ? strich(`M${b * 0.25},${-h * 0.72}H${b * 0.75}M${b * 0.25},${-h * 0.6}H${b * 0.75}`, 4, WEISS) : a ? "" : strich(`M${b * 0.28},${-h * 0.75}H${b * 0.72}`, 4)));
  function regal(R, ruck) {
    const F = [OBEN + 24, OBEN + 184, OBEN + 344, OBEN + 504, BODEN - 14]; let s = kiste(RX, OBEN, RB, BODEN - OBEN) + kiste(RX - 16, OBEN - 18, RB + 32, 26, INK);
    const y = i => F[i + 1] - 9, Z = [];
    let x = RX + 24; [[34, 110, 0], [34, 110, 1], [34, 110, 0], [34, 110, 1], [34, 110, 0]].forEach(([b, h, a]) => { Z.push(buch(x, y(0), b, h, 0, a)); x += b; }); Z.push(buch(x + 14, y(0) - 2, 28, 112, 13 + ruck, 2)); x += 74; Z.push(kiste(x, y(0) - 52, 150, 52) + strich(`M${x + 48},${y(0) - 26}h54`, 4), kiste(x + 14, y(0) - 96, 116, 44, `url(#${R})`), gedreht(x + 30, y(0) - 96, -5 + ruck, kiste(0, -22, 96, 22, INK))); x += 172;
    Z.push(form(`M${x + 6},${y(0)}V${y(0) - 74}h64v74Z`) + strich(`M${x + 70},${y(0) - 58}q32,0 32,22t-32,22`, 5) + strich(`M${x + 22},${y(0) - 74}l-10,-34M${x + 40},${y(0) - 74}l6,-44M${x + 54},${y(0) - 74}l18,-30`, 5));
    x = RX + 24; [120, 108, 96, 84, 72, 60, 48].forEach((h, i) => { Z.push(buch(x, y(1), 36, h, 0, i % 3 === 1 ? 2 : 0)); x += 36; }); x += 24; for (let i = 0; i < 5; i++) Z.push(gedreht(x + 4 * (i % 2), y(1) - i * 19, i > 3 ? -4 + ruck : 0, kiste(0, -19, 170 - i * 14, 19, i % 2 ? `url(#${R})` : WEISS))); x += 196; Z.push(kiste(x, y(1) - 116, 74, 116, INK) + kiste(x + 14, y(1) - 98, 46, 34) + ring(x + 37, y(1) - 30, 9, WEISS, 0));
    x = RX + 24; Z.push(kiste(x, y(2) - 84, 176, 84) + kiste(x - 6, y(2) - 100, 188, 22, INK) + strich(`M${x + 66},${y(2) - 46}h44`, 7)); x += 200; [0, 1, 2, 3, 4].forEach(i => { Z.push(buch(x + i * 30, y(2), 26, 96 + 22 * zufall(i + 2), i === 4 ? 9 + ruck : 0, [0, 2, 0, 0, 1][i])); }); x += 196; Z.push([0, 1, 2].map(i => gedreht(x + 24 + i * 44, y(2) - 34, 0, ring(0, 0, 27 - (i === 1 ? 4 : 0), i === 1 ? INK : WEISS) + ring(0, 0, 10, i === 1 ? WEISS : INK, 0))).join("") + kiste(x - 6, y(2) - 8, 150, 8, INK, 3));
    x = RX + 24; Z.push(kiste(x, y(3) - 128, 130, 128, `url(#${R})`) + kiste(x + 34, y(3) - 92, 62, 34)); x += 150; [0, 1, 2, 3].forEach(i => Z.push(buch(x + i * 46, y(3), 44, 126, 0, i % 2 ? 0 : 2))); x += 200; Z.push(kiste(x, y(3) - 60, 190, 60, INK) + kiste(x + 60, y(3) - 44, 70, 26), gedreht(x + 20, y(3) - 60, 0, kiste(0, -44, 140, 44)), gedreht(x + 44, y(3) - 104, 7 + ruck, kiste(0, -20, 110, 20)));
    s += Z.join(""); for (let i = 1; i < 4; i++) s += kiste(RX, F[i] - 9, RB, 18); return s + strich(`M${RX},${OBEN}V${BODEN}H${RX + RB}V${OBEN}`, 7);
  }
  return film("p129h", 250, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [840, 510, 1.02]], [40, [1000, 480, 1.12]], [150, [1160, 460, 1.2]], [196, [1160, 460, 1.2]], [242, [960, 510, 1]]]); sicht(k);
    const fest = AB.map(a => a + FLUG + DREH), ruck = fest.reduce((a, b) => a + feder(f - b, 2.4, 0.9, 6), 0);
    let s = kiste(RX + 20, BODEN + 6, RB - 40, 0.1, INK, 0) + NATUR.platte(RX - 60, RX + RB + 60, BODEN, { tiefe: 44, dicke: 18 }) + regal(R, ruck), vor = "";
    HX.forEach((x, i) => {
      const n = f - AB[i], zu = i === 2; if (n < 0) return;
      const m = n - FLUG, an = haus(klemme(n / FLUG)), tief = klemme(m / DREH), run = 3, um = m < 0 ? -40 * (1 - an) : 360 * run * fahrt(m, 0, DREH, 0.25);
      /* der letzte dreht zu weit, hält inne und dreht sich zurück */
      const w = zu ? um + (m >= DREH ? 118 * (haus(klemme((m - DREH) / 9)) - sanft(klemme((m - DREH - 26) / 14))) + feder(m - DREH - 40, 10, 0.7, 6) : 0) : um + feder(m - DREH, 12, 0.8, 6);
      const g = mische(1.5, 1, tief), px = mische(x + 260, x, an), py = mische(HY - 420, HY, an);
      /* Bohrstaub rieselt an der Wand hinunter und bleibt als Häufchen nicht liegen */
      if (m > 2 && m < DREH + 24) s += Array.from({ length: 14 }, (_, j) => { const t = m - 2 - j * 2.2; if (t < 0 || t > 22 || j * 2.2 > DREH) return ""; return ring(x + 60 * (zufall(i * 20 + j) - 0.5) + (zufall(j + 7) - 0.5) * t * 2, HY + 30 + t * t * 0.75, 3 + 4 * zufall(j + i), WEISS, 3); }).join("");
      vor += gedreht(px, py, w, haken(tief), g);
      if (m > 0 && m < DREH) vor += strich([0, 1].map(q => { const a = (w + 30) * Math.PI / 180 + q * Math.PI, r = 150 * g, b = a + 0.9; return `M${ecken([[px + r * Math.cos(a), py + r * Math.sin(a)]])}A${r1(r)} ${r1(r)} 0 0 1 ${ecken([[px + r * Math.cos(b), py + r * Math.sin(b)]])}`; }).join(""), 5);
      if (m >= DREH) vor += schlag(m - DREH, x, HY, 66, 8, 0, PI2, 26, 5);
    });
    return kamera(cx, cy, k, s + vor);
  });
})();

/* ---- 1272 Zaunpfahl als Tisch --------------------------------------------- */
const p129pfahl = (() => {
  const G = 5, FY = 830, PX = 960, OB = FY - 45 * G, LX = 756, RXX = 1164, BL = [[-104, 24], [84, 24], [116, -30], [-72, -30]];
  const gras = (x, y, g = 1) => strich(`M${r1(x - 12 * g)},${y}q${r1(-2 * g)},${r1(-16 * g)} ${r1(-10 * g)},${r1(-26 * g)}M${x},${y}V${r1(y - 34 * g)}M${r1(x + 11 * g)},${y}q${r1(2 * g)},${r1(-14 * g)} ${r1(11 * g)},${r1(-24 * g)}`, 5);
  /* Punkt auf dem Blatt: u 0 bis 1 nach rechts, v 0 bis 1 nach vorn */
  const auf = (u, v) => { const a = punkt(BL[3], BL[2], u), b = punkt(BL[0], BL[1], u), q = punkt(a, b, v); return [PX + q[0], OB - 8 + q[1]]; };
  const ZEILEN = [[70, 20, 0.12, 0.24, 0.62], [94, 18, 0.12, 0.44, 0.5], [150, 20, 0.36, 0.64, 0.44]];
  const HAKEN = [186, 10];
  /* Stift: Spitze (0, 0), Griff etwa 34 davon */
  const stift = (x, y, w) => gedreht(x, y, w, eck([[0, 0], [-7, -16], [-7, -74], [7, -74], [7, -16]], INK, 4) + eck([[0, 0], [-7, -16], [7, -16]], WEISS, 4));
  return film("p129p", 270, function (f, R) {
    const [cx, cy, k] = lauf(f, [[0, [960, 520, 1]], [60, [960, 560, 1.25]], [140, [960, 570, 1.34]], [200, [960, 560, 1.34]], [262, [960, 520, 1.05]]]); sicht(k);
    const wind = f >= 108 ? Math.max(0, Math.sin(klemme((f - 108) / 18) * Math.PI)) : 0;
    let s = NATUR.wolke(mische(300, 420, f / 270), 250, 300, { form: 0 }) + NATUR.wolke(mische(1500, 1600, f / 270), 200, 230, { form: 1 });
    /* Wiese als Platte, Zaun dahinter */
    s += NATUR.platte(150, 1770, FY, { tiefe: 80, dicke: 20 });
    const pfosten = (x, h = 52, b = 40) => kiste(x - b / 2, FY - h * G - 6, b, h * G) + strich(`M${x - 6},${FY - h * G + 26}v60M${x + 7},${FY - h * G + 70}v80`, 4);
    for (const y of [36, 18]) s += eck([[210, FY - (y + 3) * G - 8], [1710, FY - (y + 3) * G + 4], [1710, FY - y * G + 14], [210, FY - y * G + 2]]) + strich(`M360,${FY - y * G - 10}h120M1420,${FY - y * G}h140`, 4);
    s += [280, 560, 1360, 1640].map(x => pfosten(x)).join("") + [[190, 1], [420, 0.8], [650, 1], [1300, 0.8], [1500, 1], [1730, 0.9]].map(([x, g]) => gras(x, FY + 4, g)).join("");
    /* der dicke Pfahl in der Mitte, oben flach gesägt */
    s += form(`M${PX - 66},${OB}V${FY + 8}Q${PX},${FY + 26} ${PX + 66},${FY + 8}V${OB}Z`) + strich(`M${PX - 34},${OB + 60}v90M${PX - 6},${OB + 40}v50M${PX + 26},${OB + 84}v84M${PX - 20},${OB + 180}v24`, 4) + `<ellipse cx="${PX}" cy="${OB}" rx="66" ry="22" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>`;
    /* Wer schreibt, und wo die Spitze gerade ist */
    const schreib = i => { const [ab, n, u0, v, l] = ZEILEN[i], t = klemme((f - ab) / n); return auf(u0 + l * t, v + 0.03 * Math.sin((f - ab) * 1.7) * (t < 1 ? 1 : 0)); };
    const spitze = f < 92 ? schreib(0) : f < 118 ? punkt(schreib(0), schreib(1), sanft(lin(f, 90, 4))) : f < 172 ? schreib(2) : [mische(schreib(2)[0], auf(0.86, 0.8)[0], sanft(lin(f, 172, 10))) + (f < 186 ? 0 : 22 * haus(lin(f, 186, 8))), mische(schreib(2)[1], auf(0.86, 0.8)[1], sanft(lin(f, 172, 10))) - (f < 186 ? 0 : 22 * haus(lin(f, 190, 6)))];
    const halbe = [PX, OB - 96];
    /* links pferdeschwanz schreibt zuerst und gibt den Stift über den Pfahl; rechts beanie hält das Blatt und schreibt weiter */
    let sl, sr = null; const ruheL = [LX + 24 * G, OB - 70];
    if (f < 50) sl = ruheL; else if (f < 112) { const u = sanft(lin(f, 50, 18)); sl = punkt(ruheL, spitze, u); } else sl = punkt(spitze, halbe, sanft(lin(f, 112, 14)));
    const beiR = f >= 130; if (beiR) sr = punkt(halbe, spitze, sanft(lin(f, 130, 18))); if (f >= 202) sr = punkt(spitze, [RXX - 25 * G, OB - 76], sanft(lin(f, 202, 16)));
    const griffL = beiR ? null : [sl[0] - 20, sl[1] - 34], griffR = beiR ? [sr[0] + 20, sr[1] - 34] : null;
    const A = spiel(f, { x: LX, y: FY, g: G, blick: 90, wer: "pferdeschwanz", lehne: 3, kopf: { neig: 6 }, arme: HAENGT, saat: 2 }, [[48, 16, { lehne: 12, kopf: { neig: 14 } }], [122, 16, { lehne: 4, kopf: { neig: 10 } }], [214, 14, { lehne: 0, kopf: { neig: 0 } }]]);
    const B = spiel(f, { x: RXX, y: FY, g: G, blick: 270, wer: "beanie", lehne: 3, kopf: { neig: 8 }, arme: HAENGT, saat: 5 }, [[100, 10, { lehne: 9, kopf: { neig: 14 } }], [130, 16, { lehne: 12, kopf: { neig: 14 } }], [206, 14, { lehne: 0, kopf: { neig: 0 } }]]);
    Object.assign(A, miene(f, [[0, "ruhig", { seh: [0.6, 0.7] }], [104, "staunt", { seh: [0.6, 0.8] }], [122, "ruhig", { seh: [0.8, 0.5] }], [212, "froh"]])); Object.assign(B, miene(f, [[0, "ruhig", { seh: [-0.6, 0.7] }], [104, "staunt", { seh: [-0.6, 0.8] }], [124, "ruhig", { seh: [-0.7, 0.6] }], [212, "froh"]]));
    /* Blatt; der Wind hebt die Ecke, eine Hand drückt sie wieder an */
    const hebt = 40 * wind, q = BL.map(([x, y], i) => [PX + x, OB - 8 + y - (i === 2 ? hebt : i === 1 ? hebt * 0.35 : 0)]); s += form(`M${ecken([q[0]])}L${ecken([q[1]])}Q${ecken([[mische(q[1][0], q[2][0], 0.5) + 6 * wind, mische(q[1][1], q[2][1], 0.5) + 8 * wind]])} ${ecken([q[2]])}L${ecken([q[3]])}Z`);
    let zeilen = ""; ZEILEN.forEach(([ab, n, u, v, l], i) => { const t = klemme((f - ab) / n); if (t > 0) zeilen += `M${ecken([auf(u, v)])}` + Array.from({ length: Math.ceil(26 * t) }, (_, j) => { const m = Math.min((j + 1) / 26, t); return "L" + ecken([auf(u + l * m, v + (j % 2 ? -0.05 : 0.05))]); }).join(""); }); s += strich(zeilen, 3.6);
    const h = haus(lin(f, HAKEN[0], HAKEN[1])); if (h > 0.02) { const [x, y] = auf(0.9, 0.62), z = [[x - 20, y - 4], [x - 6, y + 9], [x + 22, y - 22]]; s += `<path d="M${ecken([z[0]])}L${ecken([z[1]])}L${ecken([punkt(z[1], z[2], h)])}" fill="none" stroke="${INK}" stroke-width="15"/><path d="M${ecken([z[0]])}L${ecken([z[1]])}L${ecken([punkt(z[1], z[2], h)])}" fill="none" stroke="${GRUEN}" stroke-width="8"/>`; }
    /* Arme: der ferne Arm hält das Blatt, der nahe schreibt */
    const armL = griffL ? { zu: griffL, hand: "faust", haelt: true } : null, zurueck = sanft(lin(f, 130, 14));
    A.arme = [f < 130 ? armL : { von: { zu: [halbe[0] - 20, halbe[1] - 34], hand: "offen" }, nach: {}, t: zurueck }, greif(auf(0.06, 0.4), sanft(lin(f, 40, 16)) * (1 - sanft(lin(f, 206, 16))), { hand: "offen" })];
    B.arme = [greif(auf(0.97, 0.3), sanft(lin(f, 112, 9)) * (1 - sanft(lin(f, 206, 16))), { hand: "offen" }), beiR ? { zu: griffR, hand: "faust", haelt: true } : greif([halbe[0] + 20, halbe[1] - 34], sanft(lin(f, 116, 14)), { hand: "faust" })];
    s += stelle({ ...A, ding: beiR ? "" : stift(sl[0], sl[1], -30) }).svg + stelle({ ...B, ding: beiR ? stift(sr[0], sr[1], 30) : "" }).svg;
    /* zwei Windstriche */
    if (f >= 100 && f < 128) { const u = klemme((f - 100) / 28); s += strich([[300, 205], [420, 250], [250, 292]].map(([x, y], i) => { const a = x + 1000 * u; return `M${r1(a)},${y}q40,-14 80,0t${r1(90 * Math.sin(Math.PI * u))},0`; }).join(""), 5); }
    return kamera(cx, cy, k, s);
  });
})();

Object.assign(EFFEKTE, { p129kabel, p129zuckt, p129staub, p129haken, p129pfahl });
}
