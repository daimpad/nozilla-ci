/* Metaphern, Paket 111: Schlüssel, Museum, Fähnchen und Wollknäuel (1110 bis 1119). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- Eigenes dieser Gruppe ---- */
/* große Hand, einmal gerechnet und nur noch verschoben: hand(S, name, Angaben) → { ganz, vorn, p } mit Anker bei (0, 0) */
const grosshand = (S, name, a) => S[name] || (S[name] = handZeichnen({ x: 0, y: 0, ...a }));
/* Raster als Fläche ohne Rand */
const matt = (d, fill) => `<path d="${d}" fill="${fill}"/>`;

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

/* ---- 1110 Ein Schlüssel, drei Häuser ------------------------------------- */
const p111haus = (() => {
  const B = 900, G = 4.2, CX = [360, 960, 1560], TB = 224, TH = 440, WO = 372, AUF = [30, 92, 152], HOCH = 186, ZUG = 170;
  const wo = f => { const u = sanft(lin(f, ZUG, 18)); return 400 * u; };
  /* ein einziges Zimmer hinter allen drei Türen */
  const zimmer = (f, R) => {
    let s = ohne(60, WO, 1800, B - WO, WEISS) + matt(`M60,${B - 90}H1860V${B}H60Z`, R) + strich(`M60,${B - 90}H1860`, 4);
    s += kiste(210, 486, 1500, 124, WEISS, 5) + `<clipPath id="p111hb"><rect x="212" y="488" width="1496" height="120"/></clipPath><g clip-path="url(#p111hb)">` + form("M190,620L330,520L420,580L560,500L700,590L860,506L960,560L1080,496L1230,594L1340,520L1470,586L1590,508L1740,620Z", WEISS, 4) + strich("M300,542l22,14l18,-16M534,516l26,16l22,-18M1052,516l24,16l28,-16M1566,524l26,16l20,-14", 3) + "</g>" + ring(1420, 520, 14, WEISS, 4);
    s += strich(`M286,${B - 24}V612`, 7) + form("M238,640L262,560H310L334,640Z", INK, 5) + kiste(250, B - 30, 72, 12, INK, 0);
    s += form(`M352,${B - 40}V716q0,-34 34,-34H1656q34,0 34,34V${B - 40}Z`, WEISS, 5) + strich([620, 880, 1140, 1400].map(x => `M${x},686V830`).join(""), 4) + kiste(362, 830, 1318, 34, WEISS, 5) + strich([620, 880, 1140, 1400].map(x => `M${x},830v34`).join(""), 4) + form(`M330,${B - 40}V786q0,-30 32,-30t32,30V${B - 40}Z`, WEISS, 5) + form(`M1648,${B - 40}V786q0,-30 32,-30t32,30V${B - 40}Z`, WEISS, 5) + [350, 1690].map(x => kiste(x - 12, B - 42, 24, 24, INK, 0)).join("");
    /* Decke liegt über das ganze Sofa; wird sie rechts gezogen, rutscht sie links weg */
    const d = wo(f), x0 = 408 + d, x1 = 1540, falt = 26 * d / 400; let k = [[x0, 818]]; for (let i = 1; i < 10; i++) k.push([mische(x0, x1, i / 10)  , 816 + (i % 2 ? -1 : 1) * falt * 0.5]); k.push([x1, 818]);
    s += form(kurve(k) + `V862` + kurve(k.map(([x, y]) => [x, y + 46]).reverse()).replace("M", "L") + "Z", R, 4.5) + strich(Array.from({ length: Math.round((x1 - x0) / 44) }, (_, i) => `M${r1(x0 + 12 + i * 44)},${r1(864)}v14`).join(""), 3);
    return s;
  };
  const sitzt = (f, R) => {
    const d = wo(f), sieht = f >= AUF[2] + 8, p = { x: 1560, y: B - 14, g: G, wer: "dutt", blick: sieht ? mische(0, 330, sanft(lin(f, AUF[2] + 8, 9))) : 0, sitz: [1560, 838], beine: [-1, 1].map(q => ({ fuss: [1560 + q * 32, B - 14] })), lid: MENSCH.lid(f, 9), ...miene(f, [[0, "ruhig", { seh: [0, 0.6] }], [AUF[2] + 10, "staunt", { seh: [-0.6, 0] }], [ZUG - 2, "ernst", { seh: [-0.3, 0.6] }], [ZUG + 18, "ruhig", { seh: [-0.5, 0] }], [248, "froh"]]) };
    const t = sanft(lin(f, ZUG - 6, 7)), hz = f < ZUG ? 0 : 14 * Math.sin((f - ZUG) * 0.8) * (1 - lin(f, ZUG + 14, 6)), wink = sanft(lin(f, 250, 9));
    p.arme = [{ von: {}, nach: { zu: [1522 + hz, 792], hand: "faust" }, t }, { von: { von: {}, nach: { zu: [1598 + hz, 794], hand: "faust" }, t }, nach: { winkel: [128 + 12 * Math.sin(f * 0.5), 34], hand: "offen" }, t: wink }];
    const h = d / 400; return stelle({ ...p, ding: form(`M${1486},${818}Q${1500},${r1(812 - 46 * h)} 1560,${r1(808 - 40 * h)}Q1622,${r1(812 - 46 * h)} 1636,818V${B - 52}Q1560,${B - 34 + 6 * h} 1486,${B - 52}Z`, R, 4.5) + (h > 0.1 ? strich(`M1500,${r1(830 - 20 * h)}q30,-14 60,0t62,0M1496,${r1(850 - 10 * h)}q32,-12 64,0t62,-2`, 3) : "") }).svg;
  };
  /* Vorderwand eines Hauses mit Loch für die Tür */
  const wand = (i, f, R) => {
    const cx = CX[i], l = cx - 300, t0 = cx - TB / 2, o = haus(lin(f, AUF[i], 13)), knall = feder(f - AUF[i] - 13, 0.06, 0.9, 5);
    let s = `<path d="M${l},${WO}h600v${B - WO}H${cx + TB / 2}V${B - TH}H${t0}V${B}H${l}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * Q)}" stroke-linejoin="round"/>`;
    if (i === 0) s += kiste(l + 40, 500, 110, 130, R, 4.5) + strich(`M${l + 95},500v130M${l + 40},565h110`, 4) + kiste(l + 450, 500, 110, 130, R, 4.5) + strich(`M${l + 505},500v130M${l + 450},565h110`, 4);
    if (i === 1) { s += strich([0, 1, 2, 3, 4, 5].map(r => `M${l},${430 + r * 84}H${t0}M${cx + TB / 2},${430 + r * 84}h${300 - TB / 2}`).join(""), 2.5) + kiste(l + 26, 480, 130, 90, R, 4.5) + kiste(l + 444, 480, 130, 90, R, 4.5); }
    if (i === 2) s += ring(l + 92, 560, 50, R, 4.5) + ring(l + 508, 560, 50, R, 4.5) + strich(`M${l + 92},510v100M${l + 42},560h100M${l + 508},510v100M${l + 458},560h100`, 4) + strich(`M${l},700H${t0}M${cx + TB / 2},700h${300 - TB / 2}`, 4);
    s += kiste(t0 - 16, B - TH - 16, TB + 32, 16, WEISS, 5) + kiste(t0 - 16, B - TH, 16, TH, WEISS, 5) + kiste(cx + TB / 2, B - TH, 16, TH, WEISS, 5);
    /* Türblatt schwingt nach vorn auf, Angel rechts */
    const w = mische(1, -0.42, o) + knall, sch = 0.1 * (1 - Math.abs(mische(1, -1, o))) + (o >= 0.5 ? 0.06 : 0) , x = q => cx + TB / 2 - TB * w * q, y = (q, v) => v + (v - (B - TH * 0.55)) * 0.14 * Math.sin(Math.PI * Math.min(o, 0.86) * 0.62) * q;
    const e = (q, v) => [x(q), y(q, v)], T = B - TH; s += eck([e(0, T), e(1, T), e(1, B), e(0, B)], WEISS, 5);
    if (o < 0.5) s += eck([e(0.18, T + 40), e(0.82, T + 40), e(0.82, T + 170), e(0.18, T + 170)], WEISS, 4) + eck([e(0.18, T + 250), e(0.82, T + 250), e(0.82, B - 36), e(0.18, B - 36)], WEISS, 4) + strich(`M${ecken([e(0.92, B - 226)])}v44`, 11) + ring(...e(0.92, B - 158), 6, INK, 0);
    else s += eck([e(0.18, T + 40), e(0.82, T + 40), e(0.82, T + 170), e(0.18, T + 170)], WEISS, 3.5) + eck([e(0.18, T + 250), e(0.82, T + 250), e(0.82, B - 36), e(0.18, B - 36)], WEISS, 3.5) + ring(...e(0.9, B - 200), 9, INK, 0);
    return s;
  };
  const dach = (i, R) => {
    const cx = CX[i]; if (i === 0) return kiste(cx + 130, 100, 70, 170, WEISS, 5) + eck([[cx - 330, WO + 8], [cx, 96], [cx + 330, WO + 8]], WEISS, 6) + strich(`M${cx - 330},${WO + 8}H${cx + 330}M${cx - 230},${WO - 60}h460M${cx - 146},${WO - 130}h292M${cx - 70},${WO - 196}h140`, 4);
    if (i === 1) return kiste(cx - 180, 210, 150, 116, WEISS, 5) + kiste(cx - 160, 232, 110, 60, R, 4) + kiste(cx - 306, 320, 612, 62, INK, 5) + strich(`M${cx + 120},320v-120M${cx + 80},220h80M${cx + 92},244h56`, 5);
    return form(`M${cx - 316},${WO + 8}Q${cx - 280},180 ${cx - 90},150H${cx + 90}Q${cx + 280},180 ${cx + 316},${WO + 8}Z`, WEISS, 6) + strich(`M${cx - 296},${WO - 60}H${cx + 296}M${cx - 240},${WO - 130}H${cx + 240}`, 4) + kiste(cx - 60, 240, 120, 90, R, 4.5) + form(`M${cx - 76},240L${cx},190L${cx + 76},240Z`, WEISS, 5) + kiste(cx - 200, 80, 60, 104, WEISS, 5);
  };
  const schluessel = (x, y, w, d) => gedreht(x, y, w, `<g transform="scale(1 ${r1(d)})">` + ring(-26, 0, 23, GRUEN, 5) + ring(-26, 0, 9, WEISS, 4) + form("M-4,-6H58V6H-4Z", GRUEN, 4.5) + form("M34,6H56V24H48V14H42V24H34Z", GRUEN, 4) + "</g>");
  return film("p111h", 270, function (f, R) {
    const kam = lauf(f, [[0, [330, 640, 1.75]], [22, [340, 660, 1.9]], [48, [470, 610, 1.4]], [78, [900, 600, 1.35]], [108, [1010, 600, 1.3]], [136, [1480, 610, 1.4]], [170, [1500, 620, 1.55]], [HOCH, [1420, 600, 1.3]], [222, [960, 540, 0.98]], [262, [960, 540, 0.98]]]); sicht(kam[2]);
    let s = NATUR.wolke(640, 60, 220, { form: 1, strich: 5 * Q }) + NATUR.wolke(1300, 130, 180, { form: 0, strich: 5 * Q }) + steg(20, 1900, B - 6, B + 60, 50, 32);
    s += zimmer(f, R) + sitzt(f, R);
    for (let i = 0; i < 3; i++) { const u = fahrt(f, HOCH + (2 - i) * 7, 22, 0.25), hub = -(B - WO + 30) * u; if (u < 1) s += `<clipPath id="p111hw${i}"><rect x="${CX[i] - 420}" y="${WO}" width="${840}" height="700"/></clipPath><g clip-path="url(#p111hw${i})">` + bei(0, hub, wand(i, f, R)) + "</g>"; }
    s += CX.map((c, i) => kiste(c - 300 - 6, WO, 12, B - WO, INK, 0)).join("") + kiste(1854, WO, 12, B - WO, INK, 0) + [0, 2, 1].map(i => dach(i, R)).join("");
    /* Figur mit dem Schlüssel, von Tür zu Tür */
    const ORT = CX.map(c => c - TB / 2 - 104), H = i => [CX[i] - TB / 2 + 18, B - 158], frei = { winkel: [22, 66], hand: "faust" };
    const plan = [[AUF[0] + 16, "geh", ORT[1], { dauer: 40, arme: [null, frei] }], [AUF[1] + 14, "geh", ORT[2], { dauer: 40, arme: [null, frei] }]];
    const p = spiel(f, { x: ORT[0], y: B + 34, g: G, blick: 90, wer: "seitenscheitel", saat: 4, arme: [{}, frei] }, plan);
    Object.assign(p, miene(f, [[0, "ruhig", { seh: [0.6, 0.3] }], [AUF[0] + 6, "staunt", { seh: [0.7, 0] }], [AUF[0] + 26, "froh", { seh: [0.5, 0], augen: "punkt" }], [AUF[1] + 6, "ratlos", { seh: [0.7, 0] }], [AUF[1] + 24, "ruhig", { seh: [0.5, 0] }], [AUF[2] + 8, "staunt", { seh: [0.7, 0] }], [ZUG + 6, "staunt", { seh: [0.6, -0.5] }], [210, "ruhig", { seh: [0.5, 0] }], [244, "froh", { seh: [0.6, 0], augen: "punkt" }]]));
    if (f > HOCH + 8) { const q = spiel(f, { x: ORT[2], y: B + 34, g: G, blick: 90 }, [[HOCH + 6, 12, { blick: 20 }], [HOCH + 22, "geh", 690, { dauer: 34, arme: [null, frei] }], [HOCH + 56, 9, { blick: 58 }]]); Object.assign(p, { x: q.x, y: q.y, blick: q.blick, beine: q.beine, huefte: q.huefte, lehne: q.lehne, arme: f >= HOCH + 22 && f < HOCH + 56 ? q.arme : [{}, frei] }); }
    let i = f < AUF[0] + 16 ? 0 : f < AUF[1] + 14 ? 1 : 2; const zu = Math.max(...AUF.map(a => sanft(lin(f, a - 16, 8)) * (1 - sanft(lin(f, a + 1, 9))))), dr = 1 - 2 * Math.max(...AUF.map(a => f >= a - 6 && f < a + 9 ? sanft(lin(f, a - 6, 6)) : 0));
    p.arme = [p.arme[0], zu > 0 ? { von: frei, nach: { zu: [H(i)[0] - 62, H(i)[1] - 2], hand: "faust" }, t: zu } : p.arme[1]];
    if (f > 246) { const t = sanft(lin(f, 246, 9)); p.arme = [{}, { von: frei, nach: { winkel: [126 + 8 * Math.sin(f * 0.45), 26], hand: "faust" }, t }]; }
    const hh = stelle({ ...p, ding: "@@" }).haende[1], w = f > 246 ? -70 * sanft(lin(f, 246, 9)) : mische(-38, 0, zu), a = w * Math.PI / 180; p.ding = schluessel(hh[0] + 22 * Math.cos(a), hh[1] + 22 * Math.sin(a), w, Math.abs(dr) < 0.15 ? 0.15 : dr);
    s += stelle(p).svg + AUF.map((q, k) => schlag(f - q + 2, H(k)[0], H(k)[1], 28, 7)).join("");
    return kamera(...kam, s);
  });
})();
/* ---- 1111 Garderobenmarke ------------------------------------------------ */
const p111marke = (() => {
  const B = 930, G = 4.7, X = [420, 960, 1500], STANGE = 120, HAKEN = 162, KOPF = ["kochmuetze", "bauhelm", "zwei-flechtzoepfe"];
  const ZIFF = { 1: "M-7,-11L3,-19V19", 2: "M-10,-9Q-9,-19 0,-19Q11,-19 10,-8Q9,0 -10,19H11", 3: "M-9,-15Q-4,-19 1,-19Q10,-18 9,-9Q8,-1 -2,-1Q10,-1 10,9Q9,19 -1,19Q-8,19 -11,13" };
  const marke = (x, y, w, n, s = 1, fill = WEISS) => gedreht(x, y, w, `<g transform="scale(${s})">` + form("M-22,-12L0,-30L22,-12V34H-22Z", fill, 4 / s) + ring(0, -14, 4, INK, 0) + bei(0, 12, strich(ZIFF[n], 5 / Math.sqrt(s)), " scale(.72)") + "</g>");
  /* Mantel an drei Punkten: Schultern und Hände; hängt er, fallen die Ärmel gerade */
  const mantel = (m, R, n, fill, licht) => {
    const { s, h, e, g, x, w = 0 } = m, unten = 62 * g; let r = "";
    const aermel = i => { const d = `M${ecken([s[i]])}L${ecken([e[i]])}L${ecken([h[i]])}`; return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(13.5 * g + 5 * Q)}" stroke-linejoin="round" stroke-linecap="butt"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${r1(13.5 * g - 5 * Q)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${R}" stroke-width="${r1(13.5 * g - 5 * Q)}" stroke-linejoin="round"/>`; };
    const c = [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2], b = q => [c[0] + q[0] * g, c[1] + q[1] * g], rumpf = [[-13, -6], [13, -6], [19, 3], [23, 43], [-23, 43], [-19, 3]].map(b);
    r += eck(rumpf, WEISS, 5) + eck(rumpf, R, 5) + strich(`M${ecken([b([0, 6])])}L${ecken([b([0, 43])])}`, 4) + eck([[-13, -6], [0, 10], [-9, 15], [-18, 0]].map(b), INK, 4) + eck([[13, -6], [0, 10], [9, 15], [18, 0]].map(b), INK, 4) + [18, 27, 36].map(y => ring(...b([4.5, y]), 1.5 * g, INK, 0)).join("") + [-1, 1].map(q => strich(`M${ecken([b([q * 16, 27])])}L${ecken([b([q * 7.5, 28.5])])}`, 5)).join("");
    r += aermel(0) + aermel(1);
    const k = b([-10, 17]); return { svg: r, marke: k, tasche: [b([-12, 26]), b([12, 26])] };
  };
  const haengt = (x, y, g, w = 0) => { const a = w * Math.PI / 180, q = (dx, dy) => [x + (dx * Math.cos(a) - dy * Math.sin(a)) * g, y + (dx * Math.sin(a) + dy * Math.cos(a)) * g]; return { s: [q(-15, 7), q(15, 7)], e: [q(-19, 22), q(19, 22)], h: [q(-20, 38), q(20, 38)], g, x }; };
  const amKoerper = (p, q) => { const [a, b] = q.schulter[0][0] < q.schulter[1][0] ? [0, 1] : [1, 0], z = (i, t) => punkt(q.ellbogen[i], q.haende[i], t); return { s: [q.schulter[a], q.schulter[b]], e: [q.ellbogen[a], q.ellbogen[b]], h: [z(a, 0.86), z(b, 0.86)], g: p.g, x: p.x }; };
  const misch = (a, b, t) => ({ s: a.s.map((q, i) => punkt(q, b.s[i], t)), e: a.e.map((q, i) => punkt(q, b.e[i], t)), h: a.h.map((q, i) => punkt(q, b.h[i], t)), g: mische(a.g, b.g, t) });
  /* was in den Taschen steckt: 0 Schneebesen, 1 Hammer, 2 Lutscher */
  const DING = [
    strich("M0,30V-20", 12) + strich("M0,-20C-40,-50 -26,-104 0,-104C26,-104 40,-50 0,-20M0,-20C-16,-50 -12,-104 0,-104C12,-104 16,-50 0,-20", 5),
    strich("M0,34V-64", 14) + strich("M0,32V-62", 5, WEISS) + form("M-44,-96H30L46,-80V-64H-44Z", INK, 4),
    strich("M0,36V-40", 7) + ring(0, -72, 34, WEISS, 5) + strich("M0,-72q8,-8 14,2q0,16 -16,16q-20,-4 -18,-24q6,-20 26,-18", 5)];
  const AN = [16, 24, 32], ZIEH = [64, 74, 84], TAUSCH = 142, FERTIG = 182, ZIEH2 = 196;
  /* erster Griff: Mantel i landet bei Figur FALSCH[i] */
  const FALSCH = [2, 0, 1];
  return film("p111g", 272, function (f, R) {
    const kam = lauf(f, [[0, [960, 545, 0.98]], [52, [960, 545, 1]], [98, [960, 560, 1.03]], [116, [905, 660, 3]], [134, [905, 660, 3.05]], [154, [960, 540, 0.98]], [190, [960, 540, 0.98]], [216, [960, 560, 1.06]], [266, [960, 560, 1.06]]]); sicht(kam[2]);
    let s = steg(120, 1800, B - 30, B + 44, 40, 34) + kiste(180, STANGE - 26, 1560, 26, WEISS, 5.5) + X.map(x => kiste(x - 26, STANGE - 60, 52, 34, INK, 0)).join("");
    /* Haken mit Nummern an der Wand */
    X.forEach((x, i) => { s += strich(`M${x},${STANGE}v24q0,22 20,22q16,0 16,-14`, 9) + marke(x - 74, STANGE + 34, 0, i + 1, 1.15); });
    const P = X.map((x, i) => {
      const p = { x, y: B + 8, g: i === 2 ? 4.5 : G, wer: KOPF[i], blick: 0, lid: MENSCH.lid(f, 3 + i * 4) }, z = ZIEH[i] - 8, z2 = ZIEH2 + i * 4;
      Object.assign(p, miene(f, [[0, "ruhig", { seh: [0, -0.7] }], [AN[i] + 16, "froh"], [ZIEH[i], "staunt", { seh: [0.7, 0] }], [100, "ratlos", { seh: [i === 1 ? -0.6 : i ? -0.6 : 0.6, 0.2] }], [TAUSCH - 4, "staunt", { seh: [0, -0.6] }], [FERTIG, "ruhig"], [z2 + 6, "froh", { seh: [0.4, 0], augen: "punkt" }], [236, "froh"]]));
      const hoch = { winkel: [148, 12], quer: [148, 12], hand: "offen" }, u1 = sanft(lin(f, AN[i] - 12, 9)), u2 = sanft(lin(f, AN[i] + 2, 12)), tau = sanft(lin(f, TAUSCH - 6, 8)) * (1 - sanft(lin(f, FERTIG - 8, 12)));
      const arm = f < AN[i] + 2 ? { von: {}, nach: hoch, t: u1 } : f < TAUSCH - 6 ? { von: hoch, nach: {}, t: u2 } : { von: {}, nach: hoch, t: tau }; p.arme = [arm, arm];
      /* rechte Hand im Bild links bleibt am Körper, die andere geht in die Tasche und zieht heraus */
      const zug = (ab) => { const rein = sanft(lin(f, ab - 9, 8)), raus = sanft(lin(f, ab, 9)), T = [x + 13 * p.g, p.y - 35 * p.g], HH = [x + 27 * p.g, p.y - 52 * p.g]; return f < ab ? { von: {}, nach: { zu: T, hand: "faust" }, t: rein } : { von: { zu: T, hand: "faust" }, nach: { zu: HH, hand: "faust" }, t: raus }; };
      if (f >= z && f < TAUSCH - 14) p.arme = [{}, zug(ZIEH[i])]; else if (f >= TAUSCH - 14 && f < TAUSCH - 6) p.arme = [{}, { von: zug(ZIEH[i]), nach: {}, t: sanft(lin(f, TAUSCH - 14, 8)) }]; else if (f >= z2 - 9) p.arme = [{}, zug(z2)];
      if (f > 100 && f < TAUSCH - 6 && i === 1) p.kopf = { neig: 0 };
      return p;
    });
    const Q_ = P.map(p => stelle({ ...p, ding: "@@" })), M = [0, 1, 2].map(i => {
      const j = FALSCH[i], a = haengt(X[i], HAKEN + 8, 4.6, 2.5 * feder(f % 90, 1, 0.3, 30)), b = amKoerper(P[j], Q_[j]), z = amKoerper(P[i], Q_[i]);
      const ab = AN[j], u = sanft(lin(f, ab, 14)); if (f < ab) return [a, false]; if (u < 1) { const m = misch(a, b, u), hub = -70 * Math.sin(Math.PI * u); return [versetzt(m, 0, hub), false]; }
      if (f < TAUSCH) return [b, true, j]; const v = haus(lin(f, TAUSCH + i * 5, 26)); if (v >= 1) return [z, true, i];
      const m = misch(b, z, v), o = haengt((m.s[0][0] + m.s[1][0]) / 2, (m.s[0][1] + m.s[1][1]) / 2 - 7 * m.g, m.g, 26 * Math.sin(Math.PI * v) * (i === 2 ? -1 : 1)), k = Math.sin(Math.PI * v); return [versetzt(misch(m, o, Math.min(1, 3 * k)), 0, -(i === 2 ? 330 : 270 + 60 * i) * k), false];
    });
    function versetzt(m, dx, dy) { const v = q => q.map(([a, b]) => [a + dx, b + dy]); return { ...m, s: v(m.s), e: v(m.e), h: v(m.h) }; }
    const schwing = i => 9 * Math.sin(f * 0.17 + i * 2) * (f > TAUSCH && f < FERTIG + 14 ? 2.2 : 0.5);
    /* Figuren tragen den Mantel, Hände und Kopf bleiben davor */
    const frei = M.map((m, i) => { const t = mantel(m[0], R, i + 1); return { t, i, an: m[1], bei: m[2] }; });
    P.forEach((p, i) => {
      const t = frei.find(q => q.an && q.bei === i); if (!t) { s += stelle(p).svg; return; }
      const z2 = ZIEH2 + i * 4, zeigt = f >= ZIEH[i] && f < TAUSCH - 8 || f >= z2, inh = t.i, H = Q_[i].haende[1], auf = f < TAUSCH ? sanft(lin(f, ZIEH[i], 8)) * (1 - sanft(lin(f, TAUSCH - 16, 8))) : sanft(lin(f, z2, 8));
      const kn = marke(t.t.marke[0], t.t.marke[1] + 22, schwing(inh), inh + 1, 1, inh === 2 ? GRUEN : WEISS), faden = strich(`M${ecken([t.t.marke])}v-10`, 3);
      /* Kopf und Hände noch einmal über dem Mantel */
      const g = p.g; s += stelle({ ...p, ding: "" }).svg + t.t.svg + faden + kn;
      const hut = `<clipPath id="p111gk${i}"><path d="M${p.x - 40 * g},${p.y - 140 * g}H${p.x + 40 * g}V${p.y - 63.5 * g}H${p.x - 40 * g}Z"/></clipPath><g clip-path="url(#p111gk${i})">${stelle({ ...p, arme: [{ winkel: [0, 0] }, { winkel: [0, 0] }] }).svg}</g>`; s += hut;
      if (zeigt && auf > 0.05) s += gedreht(H[0] + 4, H[1], 12, `<g transform="scale(${r1(0.35 + 0.65 * auf)})">${DING[inh]}</g>`);
      Q_[i].haende.forEach((q, k) => { const tief = k === 1 && (f > ZIEH[i] - 5 && f < ZIEH[i] || f > z2 - 5 && f < z2); if (!tief) s += rundform([[-5, -4], [5, -5], [6.5, 3], [0, 6.5], [-6.5, 3]].map(([a, b]) => [q[0] + a * g, q[1] + b * g]), WEISS, 5); });
    });
    for (const q of frei) if (!q.an) s += q.t.svg + strich(`M${ecken([q.t.marke])}v-10`, 3) + marke(q.t.marke[0], q.t.marke[1] + 22, schwing(q.i), q.i + 1, 1, q.i === 2 ? GRUEN : WEISS);
    P.forEach((p, i) => { s += schlag(f - ZIEH[i], p.x + 30 * G, p.y - 70 * G, 74, 6, -2.6, -0.4, 30) + (f >= ZIEH2 ? schlag(f - ZIEH2 - i * 4, p.x + 30 * G, p.y - 70 * G, 74, 6, -2.6, -0.4, 30) : ""); });
    return kamera(...kam, s);
  });
})();
/* ---- 1112 Museum ohne Bilder --------------------------------------------- */
const p111museum = (() => {
  const B = 900, OBEN = 150, SAAL = 900, G = 4.6, LOS = 34, X0 = 330, X1 = 2040, DA = 146;
  /* Umrisse auf den Schildern, je 60 breit */
  const Z = {
    schiff: "M-28,10H28L20,24H-20ZM0,10V-28M0,-26L22,4H0M-4,-18L-20,4H-4",
    kanne: "M-16,-8H16Q24,20 12,22H-12Q-24,20 -16,-8ZM-9,-8Q0,-18 9,-8M0,-13V-19M17,-2Q30,-6 28,-14M-17,-2Q-32,-4 -28,8Q-26,14 -19,13",
    baum: "M-4,24V6M4,24V6M-12,6Q-28,2 -20,-10Q-18,-26 0,-26Q18,-26 20,-10Q28,2 12,6Z",
    hut: "M-28,16H28M-16,16V-14H16V16M-16,6H16",
    krone: "M-22,18H22L26,-16L11,0L0,-20L-11,0L-26,-16Z",
    haus: "M-18,22V-4L0,-22L18,-4V22ZM-5,22V8H5V22"
  };
  const zeichen = (n, g = 1, w = 4) => `<g transform="scale(${g})">${strich(Z[n], w / g)}</g>`;
  /* leere Stelle: heller Fleck im Staub, Nagel, darunter das Schild */
  const leer = (x, y, b, h, n, R, g = 1) => { const sx = x + b / 2, sy = y + h + 58 * g; return matt(`M${x},${y}h${b}v${h}h${-b}Z`, WEISS) + `<path d="M${x},${y}h${b}v${h}h${-b}Z" fill="none" stroke="${INK}" stroke-width="${r1(3.4 * Q)}" stroke-dasharray="14 12"/>` + ring(sx, y + 26, 6, INK, 0) + schild(sx, sy, n, g); };
  const schild = (x, y, n, g = 1) => kiste(x - 62 * g, y - 32 * g, 124 * g, 64 * g, WEISS, 4.5) + bei(x - 28 * g, y, zeichen(n, 0.86 * g)) + strich(`M${x + 8 * g},${y - 12 * g}h${40 * g}M${x + 8 * g},${y + 1 * g}h${40 * g}M${x + 8 * g},${y + 14 * g}h${24 * g}`, 3.5);
  const haengt_ = (x, n) => strich(`M${x - 74},${OBEN}V236M${x + 74},${OBEN}V236`, 4) + kiste(x - 104, 236, 208, 92, INK, 5) + bei(x - 44, 281, `<g transform="scale(1.15)">${strich(Z[n], 4, WEISS)}</g>`) + strich(`M${x + 14},282h56M${x + 50},262l20,20l-20,20`, 8, WEISS);
  const bank = x => kiste(x - 110, B - 86, 220, 22, INK, 4) + kiste(x - 88, B - 64, 18, 64, INK, 3) + kiste(x + 70, B - 64, 18, 64, INK, 3);
  const buehne = R => {
    let s = "", b = 3 * SAAL;
    s += form(`M-90,${OBEN - 30}H${b + 90}L${b / 2},-190Z`, WEISS, 6) + ring(b / 2, -10, 52, WEISS, 5) + bei(b / 2, -8, zeichen("krone", 1.15, 5)) + kiste(-110, OBEN - 44, b + 220, 44, INK, 5);
    for (let i = 0; i < 3; i++) s += matt(`M${i * SAAL},${OBEN}h${SAAL}V${B}h${-SAAL}Z`, i === 1 ? WEISS : R);
    s += strich(`M0,${B - 26}H${b}`, 3);
    s += kiste(-60, OBEN, 60, B - OBEN, INK, 4) + kiste(b, OBEN, 60, B - OBEN, INK, 4);
    for (const i of [1, 2]) s += kiste(i * SAAL - 16, OBEN, 32, 262, INK, 4);
    for (let i = 0; i < 4; i++) s += kiste(-110 - i * 46, B + i * 30, b + 220 + i * 92, 30, WEISS, 5);
    s += leer(430, 258, 300, 220, "kanne", R) + leer(120, 320, 150, 190, "hut", R);
    s += leer(1190, 230, 330, 270, "baum", R) + leer(1590, 330, 140, 170, "haus", R) + leer(2130, 214, 480, 320, "schiff", R, 1.12);
    return s + haengt_(790, "schiff") + haengt_(1690, "schiff") + bank(2370) + bank(1350);
  };
  const karte = (n, fill) => kiste(-34, -26, 68, 52, fill, 4.5) + zeichen(n, 0.62, 3.6);
  return film("p111m", 268, function (f, R, S) {
    const kam = f < 150 ? lauf(f, [[0, [470, 506, 2.7]], [22, [480, 520, 2.5]], [LOS + 14, [640, 540, 1.42]], [DA - 24, [1990, 540, 1.3]], [150, [2190, 545, 1.42]]]) : lauf(f, [[150, [2190, 545, 1.42]], [196, [2240, 545, 1.5]], [230, [1350, 452, 0.67]], [268, [1350, 452, 0.67]]]); sicht(kam[2]);
    let s = buehne(R);
    /* gemeinsames Staunen: alle legen zugleich den Kopf schräg */
    const neig = 13 * (sanft(lin(f, 224, 10)) - sanft(lin(f, 250, 9)) * 0.35), steht = (wer, x, saat, mehr = {}) => ({ wer, x, y: B, g: G, blick: 90, saat, lid: MENSCH.lid(f, saat), ...mehr });
    const hoch = { seh: [0.2, -0.75], mund: "froh" };
    /* zweite Person: kennt ihren Baum schon */
    s += stelle(steht("afro", 1110, 7, { ...hoch, mund: "lachen", kopf: { neig }, arme: [{ winkel: [30, 96], hand: "offen" }, {}] })).svg;
    /* dritte Person: kommt mit der Karte für die Kanne */
    if (f > 118) { const p = spiel(f, steht("zwei-knoten", -330 + 100, 4), [[122, "geh", 350, { dauer: 66 }], [190, 9, { arme: [{ winkel: [30, 96], hand: "offen" }, {}] }]]); s += stelle({ ...p, ...(f > 186 ? hoch : MIENE.ruhig), kopf: { neig: f > 190 ? neig : 0 } }).svg; }
    /* erste Person mit der grünen Karte */
    const lese = sanft(lin(f, 2, 8)) * (1 - sanft(lin(f, 24, 8))), KA = { winkel: [40, 68], hand: "faust" }, RU = { winkel: [22, 70], hand: "faust" }, foto = sanft(lin(f, 166, 10));
    const p = spiel(f, steht("bommelmuetze", X0, 2, { arme: [KA, {}] }), [[18, 7, { kopf: { neig: 7 } }], [24, 6, { kopf: { neig: 0 }, arme: [RU, {}] }], [LOS, "geh", X1, { dauer: DA - LOS, arme: [RU, null] }], [DA + 2, 8, { arme: [{ winkel: [62, 56], hand: "faust" }, {}] }], [172, 10, { arme: [RU, {}] }]]);
    Object.assign(p, miene(f, [[0, "ruhig", { seh: [0.3, 0.3] }], [9, "ruhig", { seh: [0.3, 0] }], [16, "ernst", { seh: [0.2, 0.5] }], [LOS - 4, "ruhig", { seh: [0.3, -0.5] }], [LOS + 40, "ruhig", { seh: [0.2, 0] }], [LOS + 60, "froh", { seh: [0.3, -0.6] }], [LOS + 84, "ruhig"], [DA, "staunt", { seh: [0.2, 0.2] }], [DA + 12, "froh", { seh: [0.2, -0.75], augen: "punkt" }]]));
    if (f > 200) p.kopf = { neig };
    if (foto > 0) { const q = koerperpunkt(p, 6, 27, 80); p.arme = [{ ...RU }, { von: {}, nach: { zu: q, hand: "faust" }, t: foto, lage: "hinten" }]; const h = stelle({ ...p, ding: "@@" }).haende[1]; p.hinten = foto > 0.4 ? gedreht(h[0] + 6, h[1] - 18, 6, kiste(-9, -48, 20, 84, INK, 4)) : ""; }
    const h = stelle({ ...p, ding: "@@" }).haende[0]; p.ding = gedreht(h[0] + 22, h[1] - 18, -8, karte("schiff", GRUEN));
    s += stelle(p).svg;
    if (f >= 184 && f < 192) s += schlag(f - 184, p.x + 36 * G, B - 86 * G, 26, 7, -1.5, 1.5, 60, 9);
    return kamera(...kam, s);
  });
})();
/* ---- 1113 Koffer mit Anhänger -------------------------------------------- */
const p111koffer = (() => {
  const { mime, miene: gesicht } = GESICHT, B = 720, V = 5.2, AB = 330, X0 = 470, PX = 1200, QX = 640, G = 5, HOL = Math.round((PX - X0) / V), HER = 190, N = [-4, -3, -2, -1, 0, 1, 2, 3];
  const NAHM = i => (PX - X0 - i * AB) / V;
  const M = N.map(i => {
    const t = NAHM(i), plan = []; if (i === 0) return mime(["froh", { bx: 0.6 }], [[20, 6, ["selig"]], [44, 6, ["froh", { bx: 1, by: -0.5 }]], [HOL - 40, 6, ["froh", { bx: 1, by: -0.8 }]], [HOL - 6, 5, "lacht"], [HOL + 34, 8, ["froh", { bx: -0.9, by: 0.5 }]], [HOL + 60, 8, "selig"]], 4);
    if (t > 30 && t < HER) plan.push([t - 32, 7, ["froh", { bx: 0.9, by: -0.9 }]], [t - 4, 5, ["froh", { bx: 0, by: -1 }]], [t + 12, 6, ["traurig", { bx: -0.8, by: -0.6 }]]); else if (t <= 30) plan.push([8, 6, ["traurig", { bx: -0.6, by: -0.4 }]]);
    if (i < 0) plan.push([HOL + 12, 6, ["skeptisch", { bx: 0.9, by: -0.6 }]]); plan.push([HER + 6, 5, ["froh", { bx: QX > X0 + i * AB + V * 210 ? 0.8 : -0.8, by: -0.9 }]], [HER + 48, 7, ["traurig", { bx: 0, by: 0.7 }]]); plan.sort((a, b) => a[0] - b[0]);
    return mime("muede", plan, 5 + i);
  });
  const koffer = (x, y, w, m, R, mark, f) => gedreht(x, y, w, strich("M-40,-176v-24q0,-12 12,-12h56q12,0 12,12v24", 11) + form("M-126,0V-154q0,-22 22,-22H104q22,0 22,22V0Z", WEISS, 5.5) + kiste(-104, -176, 24, 176, INK, 4) + kiste(80, -176, 24, 176, INK, 4) + gesicht(0, -104, 1.05, m, { raster: R, w: 5, ab: 34, mund: 46 }) + ring(-60, 6, 13, INK, 0) + ring(60, 6, 13, INK, 0)
    + (mark ? strich(`M40,-190Q66,-186 70,-168`, 4) + gedreht(70, -170, -12 + 12 * Math.sin(f * 0.22), form("M0,-8L20,8V74H-20V8Z", GRUEN, 5) + ring(0, 10, 4, INK, 0) + strich("M-10,30H10M-10,44H10M-10,58H4", 4)) : ""));
  return film("p111k", 268, function (f, R) {
    const kx = X0 + V * f, kam = f < 60 ? [mische(kx + 40, kx + 60, f / 60), 600, 1.95] : lauf(f, [[60, [X0 + V * 60 + 60, 600, 1.95]], [104, [960, 545, 1]], [HOL - 14, [1080, 545, 1.18]], [HOL + 14, [1230, 600, 1.12]], [HOL + 36, [1230, 640, 1.2]], [HER + 12, [960, 545, 1]], [262, [960, 545, 1]]]); sicht(kam[2]);
    /* Halle: Fensterband, Anzeige mit Koffer */
    let s = kiste(-60, 60, 2040, 700, WEISS, 5) + strich("M-60,300H1980", 4) + [300, 700, 1100, 1500].map(x => strich(`M${x},60V300`, 4)).join("") + NATUR.wolke(520, 170, 170, { form: 1, strich: 4.5 * Q }) + NATUR.wolke(1360, 200, 140, { form: 0, strich: 4.5 * Q }) + form("M900,190l130,-34l-18,-46l24,-4l44,38l84,-22q34,-4 30,12q-4,10 -26,16l-230,62q-40,8 -52,-6Z", WEISS, 4.5);
    s += strich("M960,300v34", 6) + kiste(820, 334, 280, 96, INK, 5) + strich("M868,408v-38h56v38ZM884,370v-12h24v12", 5, WEISS) + strich("M960,388h100M1032,366l28,22l-28,22", 7, WEISS);
    /* Eine Figur wartet hinter dem Band, die andere holt davor den Koffer am Griff herunter */
    const FX = PX + 150, GF = 6, nah = sanft(lin(f, HOL - 24, 16)), hebt = haus(lin(f, HOL - 4, 12)), ab_ = sanft(lin(f, HOL + 8, 18)), pend = 7 * Math.sin((f - HOL - 24) * 0.34) * Math.exp(-(f - HOL - 24) / 16) * (f > HOL + 24 ? 1 : 0), p = spiel(f, { x: FX, y: 1046, g: GF, blick: 322, wer: "strohhut", saat: 3 }, [[HOL + 8, 18, { blick: 350 }]]);
    const KO = [mische(mische(kx, PX, hebt), FX - 178, ab_), mische(B - 46 * hebt, 1034, ab_)], HG = [KO[0], KO[1] - 207];
    Object.assign(p, miene(f, [[0, "ruhig", { seh: [-0.6, 0.4] }], [HOL - 40, "staunt", { seh: [-0.7, 0.5] }], [HOL + 4, "froh"], [HOL + 44, "froh", { seh: [-0.4, 0.4], augen: "punkt" }]]));
    p.arme = [{ von: {}, nach: { zu: f < HOL - 4 ? [kx - 4, B - 205] : HG, hand: f < HOL - 8 ? "offen" : "faust" }, t: nah }, {}];
    const q = f < HER - 30 ? null : spiel(f, { x: -120, y: B + 96, g: G, blick: 90, wer: "halbglatze", saat: 8 }, [[HER - 28, "geh", QX, { dauer: 36 }], [HER + 10, 10, { blick: 20 }]]);
    if (q) { Object.assign(q, miene(f, [[0, "ruhig", { seh: [0.5, 0.3] }], [HER + 14, "ruhig", { seh: [-0.7, 0.8] }], [HER + 26, "ruhig", { seh: [0.7, 0.8] }], [HER + 38, "ratlos", { seh: [0, 0.7] }]])); if (f > HER + 36 && f < HER + 60) q.kopf = { neig: 7 * Math.sin((f - HER - 36) * 0.52) }; const z = sanft(lin(f, HER + 38, 9)); if (z > 0) q.arme = ZUCKT.map(a => ({ von: {}, nach: a, t: z })); s += stelle(q).svg; }
    /* Band: Rückseite, Platten, Verkleidung */
    s += kiste(-60, B - 14, 2040, 40, WEISS, 5); let pl = ""; const o = (V * f) % 74; for (let x = -60 + o; x < 1980; x += 74) pl += `M${r1(x)},${B - 12}l-16,36`; s += strich(pl, 3.5);
    for (let k = 0; k < N.length; k++) { const i = N[k], x = kx + i * AB; if (x < -140 || x > 2080 || i === 0 && f >= HOL - 4) continue; const hopp = 2.4 * Math.abs(Math.sin((x) * 0.0425)); s += koffer(x, B + 2 - hopp, 0, M[k](f), R, i === 0, f); }
    s += kiste(-60, B + 26, 2040, 200, WEISS, 5) + matt(`M-60,${B + 26}h2040v22h-2040Z`, INK) + strich([180, 500, 820, 1140, 1460, 1740].map(x => `M${x},${B + 48}V${B + 226}`).join(""), 3) + kiste(-60, B + 196, 2040, 30, INK, 0);
    /* Durchlässe links und rechts, Lamellen schwingen */
    for (const [x0, x1, kante, d] of [[-160, 108, 108, 1], [1812, 2100, 1812, -1]]) {
      s += kiste(x0, 440, x1 - x0, 520, WEISS, 5.5) + strich(`M${x0},500H${x1}`, 4) + kiste(d > 0 ? kante : kante - 34, 470, 34, B - 458, INK, 4);
      const n = Math.min(...N.map(i => { const x = kx + i * AB - kante; return Math.abs(x) < 170 && !(i === 0 && f >= HOL - 4) ? 0 : 1; })), a = n ? 4 * Math.sin(f * 0.3) : 22; s += strich([0, 1, 2].map(j => `M${kante + d * (6 + j * 11)},476q${d * a * 0.4 * (1 + j * 0.2)},120 ${d * a * (1 + j * 0.3)},${B - 500}`).join(""), 7, WEISS);
    }
    s += f < HOL - 4 ? stelle(p).svg : stelle({ ...p, ding: gedreht(HG[0], HG[1], pend, koffer(0, 207, 0, M[4](f), R, true, f)) }).svg;
    return kamera(...kam, s);
  });
})();
/* ---- 1114 Fähnchen in der Landschaft ------------------------------------- */
const p111land = (() => {
  const { mime, miene: gesicht } = GESICHT, BODEN = [[60, 850], [260, 800], [520, 770], [800, 800], [1100, 815], [1330, 800], [1500, 850], [1660, 850], [1820, 790], [2100, 770], [2400, 790], [2640, 850]];
  const Z = { baum: "M-4,24V6M4,24V6M-12,6Q-28,2 -20,-10Q-18,-26 0,-26Q18,-26 20,-10Q28,2 12,6Z", haus: "M-18,22V-4L0,-22L18,-4V22ZM-5,22V8H5V22", bach: "M-28,-12Q-14,-24 0,-12T28,-12M-28,4Q-14,-8 0,4T28,4M-28,20Q-14,8 0,20T28,20" };
  /* Fähnchen: Spitze im Boden bei (0, 0) */
  const fahne = (n, f, fill = WEISS, w = 0, wind = 1) => { const b = 5 * wind * Math.sin(f * 0.3), c = 6 * wind * Math.sin(f * 0.3 + 1.4); return `<g transform="rotate(${r1(w)})">` + strich("M0,0V-244", 9) + form(`M4,-244Q50,${r1(-244 + b)} 108,${r1(-240 + c)}V${r1(-160 + c)}Q50,${r1(-164 + b)} 4,-164Z`, fill, 5) + bei(54, -202 + c * 0.6, strich(Z[n], 4.6), " scale(1.15)") + "</g>"; };
  const T = [[34, 640, 772, "baum"], [78, 1236, 806, "haus"], [120, 1470, 846, "bach"]], BU = 2140, WEG_ = 14;
  const M = mime(["schlaeft"], [[146, 5, ["staunt", { bx: 0.6, by: -0.9 }]], [160, 6, ["froh", { bx: 0.6, by: -0.9 }]], [168, 8, "lacht"], [184, 4, "kneift"], [196, 5, ["verlegen", { bx: 0.7, by: -0.9 }]], [222, 6, ["skeptisch", { bx: 0.7, by: -0.9 }]], [236, 6, ["verlegen", { bx: 0.7, by: -0.9 }]]], 3);
  const MB = mime(["ruhig"], []);
  return film("p111l", 268, function (f, R, S) {
    const kam = lauf(f, [[0, [600, 560, 1.35]], [30, [600, 570, 1.42]], [44, [660, 570, 1.4]], [66, [1160, 590, 1.4]], [84, [1190, 590, 1.4]], [106, [1500, 610, 1.4]], [124, [1540, 610, 1.4]], [148, [2130, 560, 1.5]], [206, [2140, 550, 1.55]], [238, [1350, 520, 0.72]], [262, [1350, 520, 0.72]]]); sicht(kam[2]);
    let s = NATUR.wolke(340, 200, 280, { form: 1, strich: 5 * Q }) + NATUR.wolke(1480, 150, 320, { form: 0, strich: 5 * Q }) + NATUR.wolke(2500, 260, 220, { form: 2, strich: 5 * Q });
    s += form(kurve(BODEN) + "L2600,930Q1900,985 1350,975Q700,990 110,930Z", WEISS, 6) + strich(`M150,905Q700,955 1350,945Q2000,955 2560,905`, 3.5);
    /* Bach */
    const wl = t => ganz(f * 1.6 + t, 60); s += form("M1420,828Q1520,872 1500,905Q1470,960 1540,982L1730,980Q1660,950 1690,900Q1700,860 1740,820Q1580,890 1420,828Z", R, 5) + strich([0, 20, 40].map(t => { const u = wl(t) / 60, x = mische(1560, 1610, u), y = mische(866, 968, u); return `M${r1(x - 44)},${r1(y)}q22,-10 44,0t44,0`; }).join(""), 4);
    /* Baum */
    const stoss = i => feder(f - T[i][0], 1, 0.9, 6), bx = 420; s += kiste(bx - 20, 590, 40, 200, WEISS, 5) + gedreht(bx, 600, 3 * stoss(0), rundform([[-150, -30], [-168, -130], [-104, -226], [0, -262], [104, -226], [168, -130], [150, -30], [60, 14], [-60, 14]], WEISS, 5.5) + strich("M-90,-120q22,24 50,4M10,-180q22,24 50,4M30,-70q22,24 50,4M-50,-30q20,20 44,2", 3.5));
    /* Haus */
    const hy = -10 * Math.max(0, stoss(1)); s += bei(0, hy, kiste(930, 620, 230, 190, WEISS, 5.5) + kiste(1080, 500, 34, 70, WEISS, 5) + eck([[904, 624], [1045, 500], [1186, 624]], WEISS, 5.5) + kiste(960, 660, 56, 60, R, 4) + strich("M988,660v60M960,690h56", 3) + kiste(1070, 690, 58, 120, INK, 4) + ring(1116, 752, 4, WEISS, 0));
    /* Zaun und Steine */
    s += strich([1770, 1812, 1854].map(x => `M${x},804v-62`).join("") + "M1754,762H1872M1754,784H1872", 6) + form("M2390,792q8,-34 40,-30q34,6 34,34Z", WEISS, 4.5) + strich("M250,800l-8,-26M262,800v-32M274,800l10,-26M700,790l-8,-22M712,790v-28M724,790l10,-22M2300,780l-8,-22M2312,780v-28M2324,780l10,-22", 4);
    /* Busch: reckt sich zum Baum und sackt wieder zusammen */
    const reck = bahn(f, 0, [158, 14, 1], [184, 6, -0.12], [190, 8, 0]) + (f > 184 ? feder(f - 188, 0.09, 0.7, 7) : 0) + 0.34 * haus(lin(f, 226, 12)) * (1 - 0.5 * haus(lin(f, 242, 10))), zit = f > 172 && f < 184 ? 2.5 * Math.sin(f * 2.4) : 0;
    const br = 1 - 0.3 * reck, ho = 1 + 0.32 * reck, by = 778 - 178 * Math.max(0, reck); if (reck > 0.02) s += form(`M${BU - 15},786L${r1(BU - 11 + zit)},${r1(by - 20)}h24L${BU + 17},786Z`, WEISS, 5);
    s += `<g transform="translate(${r1(BU + zit)} ${r1(by)}) scale(${r1(br * 100) / 100} ${r1(ho * 100) / 100})">` + rundform([[-150, 6], [-172, -50], [-130, -118], [-60, -128], [0, -168], [66, -130], [134, -118], [172, -50], [150, 6], [0, 16]], WEISS, 5.5) + strich("M-126,-40q16,18 36,2M96,-46q16,18 36,2M-14,-140q16,18 36,2", 3.5) + "</g>" + gesicht(BU + zit, by - 88 * ho, 1.02, M(f), { raster: R, w: 5, ab: 36, mund: 44 });
    if (f >= 184) s += staub(f - 185, BU, 784, 1.1, 6, 16);
    /* gesteckte Fähnchen */
    T.forEach(([t, x, y, n]) => { if (f >= t) s += bei(x, y, fahne(n, f, WEISS, 16 * feder(f - t, 1, 1.1, 6))) + schlag(f - t, x, y, 18, 5, Math.PI * 1.1, Math.PI * 1.9, 24); });
    /* die Hand mit dem nächsten Fähnchen */
    const h = grosshand(S, "a", { haltung: "greift", ansicht: "seite", g: 0.42, dreh: -112, an: "zeigefinger", links: true, strich: 5.5, arm: 1800, vor: ["daumen"] });
    let P = null, n = "baum"; for (const [t, x, y, z] of T) { if (f > t - 30 && f < t + WEG_) { const an = haus(lin(f, t - 30, 20)), st = Math.pow(lin(f, t - 9, 9), 2), fort = Math.pow(lin(f, t + 2, WEG_ - 2), 1.6); P = [x + 420 * (1 - an) + 420 * fort, y - 158 - 620 * (1 - an) + 90 * st - 700 * fort]; n = f < t ? z : null; } }
    if (f > 126) { const an = haus(lin(f, 128, 18)), sinkt = bahn(f, 0, [172, 12, 84], [184, 4, -46], [226, 14, 40], [243, 10, -16]), z = f > 188 ? 3 * Math.sin(f * 0.55) : 0; P = [BU + 240 + 380 * (1 - an) + z, 560 - 660 * (1 - an) + sinkt]; n = "baum"; }
    if (P) { s += bei(P[0], P[1], h.ganz.replace(/^/, "")) ; if (n) s += bei(P[0] - 6, P[1] + 70, fahne(n, f, f > 126 ? GRUEN : WEISS, f > 188 ? 4 * Math.sin(f * 0.4) : 0, 0.6)) + bei(P[0], P[1], h.vorn); }
    return kamera(...kam, s);
  });
})();
/* ---- 1115 Drittes Fähnchen daneben --------------------------------------- */
const p111drei = (() => {
  const { mime, miene: gesicht } = GESICHT, B = 1010, G = 5.4, TI = 810, X = [470, 985, 1490], KOPF = ["fedora", "locken-kurz", "schnauzer"], ST = [26, 46, 96], KU = 745, KA = 1235;
  const ORT = [[676, 612], [806, 612], [1300, 664]];
  const kuchenZ = (x, y, g) => bei(x, y, strich("M-34,26V-6L30,-26V26ZM-34,-6L30,-6V26M30,-6V-26M-34,10H30", 4.6 / g * 1) + ring(10, -28, 7, INK, 0), ` scale(${g})`), kaeseZ = (x, y, g) => bei(x, y, strich("M-38,26V-2L34,-26V26ZM-38,-2H34", 4.6 / g) + ring(-16, 13, 5, INK, 0) + ring(8, 8, 6, INK, 0) + ring(22, 18, 3.4, INK, 0), ` scale(${g})`);
  const fahne = (f, w, fill, i) => { const c = 5 * Math.sin(f * 0.28 + i); return `<g transform="rotate(${r1(w)})">` + strich("M0,20V-158", 8) + form(`M4,-158Q46,${r1(-162 + c)} 96,${r1(-156 + c)}V${r1(-88 + c)}Q46,${r1(-92 + c)} 4,-90Z`, fill, 5) + kuchenZ(50, -122 + c * 0.7, 0.82) + "</g>"; };
  const MK = mime("ruhig", [[ST[0], 3, "kneift"], [ST[0] + 9, 5, "froh"], [ST[1], 3, "kneift"], [ST[1] + 9, 5, "selig"], [66, 6, ["froh", { bx: 0.8, by: -0.9 }]], [84, 6, ["staunt", { bx: 1, by: -0.4 }]], [ST[2] + 12, 6, ["skeptisch", { bx: 1, by: 0 }]], [206, 6, ["staunt", { bx: 1, by: -0.6 }]], [226, 7, "selig"]], 3), MA = mime("schlaeft", [[ST[2], 3, ["staunt", { bx: 0.6, by: -1 }]], [ST[2] + 20, 7, ["verlegen", { bx: -0.8 }]], [160, 6, ["froh", { bx: 0.8, by: -0.8 }]], [186, 6, ["ruhig", { bx: -0.7, by: -0.4 }]], [226, 7, "selig"]], 6);
  /* eckige Sprechblase, wächst aus der Spitze */
  const blase = (n, x, y, b, h, zx, zy, inhalt) => { if (n <= 0) return ""; const u = haus(klemme(n / 10)), s = 0.2 + 0.8 * u; return `<g transform="translate(${zx} ${zy}) scale(${r1(s * 100) / 100}) translate(${-zx} ${-zy})">` + form(`M${x},${y}h${b}v${h}H${klemme(zx + 34, x + 40, x + b - 10)}L${zx},${zy}L${klemme(zx - 6, x + 10, x + b - 50)},${y + h}H${x}Z`, WEISS, 5.5) + inhalt + "</g>"; };
  const torte = (f, R) => {
    const d = [0, 1].reduce((a, i) => a + feder(f - ST[i], 7, 0.9, 5), 0); let s = kiste(KU - 210, TI - 14, 420, 14, WEISS, 5);
    s += kiste(KU - 176, TI - 198 + d, 352, 184 - d, WEISS, 5.5) + matt(`M${KU - 176},${r1(TI - 60 + d * 0.3)}h352v22h-352Z`, INK) + strich(`M${KU - 176},${r1(TI - 60)}h352M${KU - 176},${r1(TI - 38)}h352`, 4);
    let g = `M${KU - 188},${TI - 204 + d}H${KU + 188}v30`; for (let i = 0; i < 8; i++) g += `q-4,${i % 2 ? 40 : 20} -23.5,${i % 2 ? 20 : 8}q-20,${i % 2 ? -4 : -12} -23.5,${i % 2 ? -20 : -8}`; s += form(g + "Z", R, 5);
    return s + [-150, 0, 150].map(x => ring(KU + x * 0.94, TI - 216 + d, 15, INK, 0)).join("") + gesicht(KU, TI - 118 + d * 0.6, 0.9, MK(f), { raster: R, w: 5, ab: 36, mund: 36 });
  };
  const kaese = (f, R) => { const d = feder(f - ST[2], 6, 0.9, 5); return kiste(KA - 200, TI - 14, 400, 14, WEISS, 5) + kiste(KA - 164, TI - 148 + d, 328, 134 - d, WEISS, 5.5) + [[-128, -36, 15], [118, -112, 13], [128, -44, 18], [-120, -108, 10], [66, -30, 8]].map(([x, y, r]) => ring(KA + x, TI + y, r, R, 4)).join("") + gesicht(KA - 10, TI - 92 + d * 0.5, 0.9, MA(f), { raster: R, w: 5, ab: 36, mund: 36 }); };
  return film("p111d", 268, function (f, R) {
    const kam = lauf(f, [[0, [730, 640, 2]], [40, [770, 640, 2.05]], [64, [1040, 640, 1.75]], [92, [1290, 650, 1.95]], [106, [1270, 650, 1.95]], [132, [980, 560, 1]], [262, [980, 560, 1]]]); sicht(kam[2]);
    let s = kiste(1650, 330, 150, 210, WEISS, 5) + strich("M1725,330V540M1650,435H1800", 5) + kiste(140, 380, 200, 150, WEISS, 5) + strich("M160,510l50,-70l36,40l24,-26l50,56", 4);
    const P = X.map((x, i) => {
      const t = ST[i], O = ORT[i], hb = lin(f, t - 7, 7), hin = haus(lin(f, t - 22, 14)), los = sanft(lin(f, t + 4, 10)); const p = { x, y: B, g: G, wer: KOPF[i], lid: MENSCH.lid(f, 2 + i * 5), kopf: { neig: 0 } };
      const plan = [[[0, 1, { blick: 48 }], [112, 10, { blick: 52 }], [200, 10, { blick: 44 }]], [[0, 1, { blick: 312 }], [68, 8, { blick: 0 }], [112, 10, { blick: 48 }], [146, 9, { blick: 318 }], [158, 9, { blick: 40 }], [190, 9, { blick: 0 }]], [[0, 1, { blick: 318 }], [104, 8, { blick: 0 }], [122, 10, { blick: 312 }]]][i]; const q = spiel(f, { x, y: B, g: G, blick: [48, 312, 318][i] }, plan); p.blick = q.blick; p.beine = q.beine;
      Object.assign(p, miene(f, [[[0, "ruhig", { seh: [0.4, 0.6] }], [ST[0] + 4, "froh", { seh: [0.4, 0.5], augen: "punkt" }], [112, "staunt", { seh: [0.9, 0] }], [128, "ernst", { seh: [0.9, 0] }], [138, "ruft", { seh: [0.8, 0] }], [160, "ratlos", { seh: [0.9, 0] }], [212, "staunt", { seh: [0.7, 0] }], [228, "froh"]], [[0, "ruhig", { seh: [0.4, 0.6] }], [ST[1] + 4, "froh", { seh: [0.4, 0.5], augen: "punkt" }], [ST[2] + 4, "staunt", { seh: [0.8, 0.3] }], [146, "ruhig", { seh: [0.7, 0] }], [160, "staunt", { seh: [0.8, 0] }], [178, "ratlos", { seh: [0, -0.8] }], [198, "froh", { seh: [0, 0], augen: "punkt" }], [228, "froh"]], [[0, "ruhig", { seh: [0.7, 0] }], [70, "ratlos", { seh: [0.8, 0.5] }], [84, "ruhig", { seh: [0.3, 0.7] }], [ST[2] + 4, "froh", { seh: [0, 0], augen: "punkt" }], [124, "sorge", { seh: [0.8, 0] }], [160, "ruft", { seh: [0.8, 0] }], [182, "ruhig", { seh: [0.7, 0] }], [212, "staunt", { seh: [0.7, 0] }], [228, "froh"]]][i]));
      const r = f >= 138 && i === 0 && f < 156 || f >= 160 && i === 2 && f < 178 ? 1 : 0; if (r) p.kopf = { neig: 3 * Math.sin(f * 0.9) };
      /* Hand mit dem Fähnchen; die dritte schwebt erst Richtung Torte */
      const start = [x + (i === 0 ? 100 : i === 1 ? -100 : -110), B - 270], zoeg = i === 2 ? 95 * haus(lin(f, 64, 10)) * (1 - haus(lin(f, 80, 9))) : 0, F = i === 2 && f < t - 7 ? [mische(start[0], O[0], haus(lin(f, 76, 12))) - zoeg, mische(start[1], O[1] - 60, haus(lin(f, 58, 14)))] : [mische(start[0], O[0], hin), mische(start[1], O[1] - 60, hin) + 46 * hb * hb]; if (i === 2 && f >= t - 7) { F[0] = O[0]; F[1] = O[1] - 60 + 46 * hb * hb; }
      const arm = i === 0 ? 1 : 0, h = [F[0] + (i === 0 ? -4 : 4), F[1] - 50 + 0]; p.arme = [{}, {}]; p.arme[arm] = { von: { zu: h, hand: "faust" }, nach: {}, t: los };
      if (i === 1) { const z = sanft(lin(f, 176, 9)) * (1 - sanft(lin(f, 194, 8))); if (f > 150) p.arme[1] = z > 0 ? { von: {}, nach: { zu: koerperpunkt({ ...p, blick: 0 }, 9, 10, 66), hand: "faust" }, t: z } : {}; const w = sanft(lin(f, 200, 9)); if (w > 0) p.arme = ZUCKT.map(a => ({ von: {}, nach: { winkel: [30, 96], quer: [30, 96], hand: "offen" }, t: w })); }
      if (i === 2 && f > 124) { const w = sanft(lin(f, 158, 8)) * (1 - sanft(lin(f, 184, 9))); p.arme[0] = { von: {}, nach: { zu: [1340, 650], hand: "zeigen" }, t: w }; }
      if (i === 0 && f > 112) { const w = sanft(lin(f, 134, 8)) * (1 - sanft(lin(f, 158, 9))); p.arme[1] = { von: {}, nach: { zu: [628, 690], hand: "zeigen" }, t: w }; }
      return { p, F, steckt: f >= t };
    });
    P.forEach(({ p }) => { s += stelle({ ...p, arme: [{}, {}].map((a, k) => p.arme[k]) }).svg; });
    s += torte(f, R) + kaese(f, R);
    P.forEach(({ p, F, steckt }, i) => { const O = ORT[i]; const w = steckt ? 12 * feder(f - ST[i], 1, 1, 6) : i === 2 ? 0 : 0; s += `<clipPath id="p111dc${i}"><rect x="0" y="0" width="1920" height="${O[1] + 1}"/></clipPath><g clip-path="url(#p111dc${i})">` + (steckt ? bei(O[0], O[1], fahne(f, w, i === 2 ? GRUEN : WEISS, i)) : bei(F[0], F[1] + 14, fahne(f, 0, i === 2 ? GRUEN : WEISS, i))) + "</g>"; if (f < ST[i] + 6) { const h = stelle({ ...p, ding: "@@" }).haende[i === 0 ? 1 : 0]; s += rundform([[-5, -4], [5, -5], [6.5, 3], [0, 6.5], [-6.5, 3]].map(([a, b]) => [h[0] + a * G, h[1] + b * G]), WEISS, 5); } s += schlag(f - ST[i], O[0], O[1], 22, 5, Math.PI * 1.1, Math.PI * 1.9, 26); });
    /* Tisch */
    s += kiste(250, TI, 1460, 34, INK, 5) + form(`M290,${TI + 34}H1670V${B + 40}H290Z`, WEISS, 5.5) + strich([470, 700, 960, 1220, 1460].map((x, i) => `M${x},${TI + 34}q${i % 2 ? 14 : -12},90 ${i % 2 ? -6 : 8},${B + 6 - TI - 34}`).join(""), 3.5);
    /* Gespräch: Torte, Käse, dann Käsekuchen */
    const zu = 1 - sanft(lin(f, 192, 6)), KZ = 540;
    if (zu > 0) s += blase(Math.min(f - 136, zu * 10), 300, 160, 230, 190, 500, 418, kuchenZ(415, 256, 2.1)) + blase(Math.min(f - 158, zu * 10), 1430, 160, 230, 190, 1470, 440, kaeseZ(1545, 256, 2.1));
    s += blase(f - 200, 700, 120, 560, 200, 985, 420, kaeseZ(810, 222, 1.9) + strich("M905,222h44M927,200v44", 8) + kuchenZ(1030, 222, 1.9) + strich("M1122,212h44M1122,232h44", 8) + strich("M1186,236q10,18 24,18t24,-18M1190,206v6M1230,206v6", 6));
    return kamera(...kam, s);
  });
})();
/* ---- 1116 Fäden zwischen Steckbrettern ----------------------------------- */
const p111faden = (() => {
  const { mime, miene: gesicht } = GESICHT, B = 950, G = 4.8, WX = 800;
  const L = [[270, 400], [400, 400], [270, 540], [400, 540], [270, 680], [400, 680]], S = [[1520, 400], [1650, 540], [1520, 540], [1650, 400], [1520, 680]], PAAR = [[1, 0], [3, 2], [0, 3], [5, 4], [2, 1]];
  const AN = [48, 118, 129, 140, 151], LETZT = 177, FLUG = 16;
  const dreieck = (x, y, r, fill = INK) => eck([[x, y - r], [x + r * 0.94, y + r * 0.72], [x - r * 0.94, y + r * 0.72]], fill, 4), stern = (x, y, r, fill = INK) => eck(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), fill, 4);
  const stift = (x, y, w, fill = WEISS) => gedreht(x, y, w, kiste(-34, -9, 40, 18, fill, 4.5) + kiste(-44, -14, 14, 28, fill, 4.5) + form("M6,-7L22,0L6,7Z", INK, 3));
  const seil = (a, b, tief, welle = 0, farbe = INK, w = 6) => { const p = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [mische(a[0], b[0], t), mische(a[1], b[1], t) + tief * 4 * t * (1 - t) + welle * Math.sin(Math.PI * 2 * t)]; }); return farbe === INK ? strich(kurve(p), w) : strich(kurve(p), w + 6) + strich(kurve(p), w, farbe); };
  const ML = mime("ruhig", [[40, 5, "froh"], [LETZT - 12, 6, ["froh", { bx: 0.9 }]], [LETZT + 24, 6, ["staunt", { bx: 0.9 }]], [LETZT + 48, 8, ["traurig", { bx: 0.8, by: 0.3 }]], [240, 7, ["verlegen", { bx: 0.8 }]]], 3), MR = mime("ruhig", [...AN.flatMap(a => [[a + (a === 48 ? 26 : FLUG - 6), 2, "kneift"], [a + (a === 48 ? 34 : FLUG + 1), 4, ["froh", { bx: -0.8 }]]]), [LETZT + 4, 5, ["staunt", { bx: -0.9 }]], [LETZT + 14, 2, "kneift"], [LETZT + 26, 6, ["verlegen", { bx: -0.8, by: 0.5 }]], [222, 6, ["skeptisch", { bx: -0.9 }]]], 5);
  const brett = (x, m, R) => kiste(x - 150, 200, 300, 580, WEISS, 6) + kiste(x - 130, 220, 260, 110, R, 4) + gesicht(x, 264, 0.95, m, { w: 5, ab: 40, mund: 38, raster: "p111f" }) + strich(`M${x - 120},780V${B - 6}M${x + 120},780V${B - 6}M${x - 160},${B - 6}h80M${x + 80},${B - 6}h80`, 12) + [[-136, 214], [136, 214], [-136, 766], [136, 766]].map(([a, b]) => ring(x + a, b, 5, INK, 0)).join("");
  return film("p111f", 270, function (f, R) {
    const n6 = lin(f, LETZT, FLUG);
    const kam = lauf(f, [[0, [500, 505, 1.6]], [34, [440, 505, 1.65]], [52, [640, 560, 1.6]], [72, [1330, 540, 1.6]], [92, [960, 555, 0.98]], [158, [960, 555, 1]], [LETZT - 2, [960, 560, 1.3]], [LETZT + FLUG - 2, [1540, 590, 2]], [LETZT + 40, [1500, 620, 1.9]], [LETZT + 56, [1010, 560, 1.02]], [264, [980, 560, 1]]]); sicht(kam[2]);
    let s = steg(90, 1830, B - 30, B + 40, 40, 32) + brett(335, ML(f), R) + brett(1585, MR(f), R);
    L.forEach(([x, y]) => { s += dreieck(x, y, 30); }); S.forEach(([x, y]) => { s += stern(x, y, 34); });
    /* die Stelle, an der ein sechster Stern fehlt */
    s += strich("M1622,652h56v56h-56Z", 2.6).replace('stroke-linejoin', 'stroke-dasharray="7 8" stroke-linejoin');
    /* Figur: nimmt den ersten Faden mit hinüber, wirft die nächsten */
    const plan = [[2, "geh", 520, { dauer: 18 }], [30, 9, { blick: 90 }], [48, "geh", 1390, { dauer: 28, arme: [{ winkel: [62, 30], hand: "faust" }, null] }], [82, 7, { blick: 270 }], [88, "geh", WX, { dauer: 19, lauf: true }], [107, 6, { blick: 90 }], [252, 9, { blick: 44 }]], p = spiel(f, { x: 700, y: B + 12, g: G, blick: 270, wer: "melone", saat: 4 }, plan);
   
    let faeden = "", vorn = "", ding = "";
    const HP = q => stelle({ ...q, ding: "@@" }).haende;
    PAAR.forEach(([l, r], i) => {
      const a = L[l], b = S[r], t = AN[i]; let e, w = 0;
      if (i === 0) { const da = 76; if (f < 22) return; if (f < 48) { faeden += stift(a[0] - 4, a[1], 180); return; } if (f < da) { p.arme = [{ zu: [Math.min(p.x + 26 * G, b[0] - 40), mische(a[1] + 335, b[1] + 20, sanft(lin(f, 58, 17)))], hand: "faust" }, {}]; const h = HP(p)[0]; e = [h[0], h[1]]; faeden += seil(a, e, 60, 6 * Math.sin(f * 0.6)) + stift(a[0] - 4, a[1], 180); ding = stift(e[0] + 22, e[1], 0); return; } const n = f - da; faeden += seil(a, b, 26, 22 * Math.cos(n * 1.1) * Math.exp(-n / 9)) + stift(a[0] - 4, a[1], 180) + stift(b[0] - 14, b[1], 0) + schlag(n, b[0], b[1], 36, 7); return; }
      if (f < t) return; const u = lin(f, t, FLUG), von = [WX + 60, 690]; e = [mische(von[0], b[0] - 14, u), mische(von[1], b[1], u) - 90 * Math.sin(Math.PI * u)]; const n = f - t - FLUG; faeden += seil(a, e, u < 1 ? 70 * (1 - u) + 20 : 22 + 6 * i, n >= 0 ? 24 * Math.cos(n * 1.1) * Math.exp(-n / 9) : 14 * Math.sin(f)) + stift(a[0] - 4, a[1], 180) + stift(e[0], e[1], u < 1 ? mische(-22, 14, u) : 0); if (n >= 0) vorn += schlag(n, b[0], b[1], 36, 7);
    });
    /* Würfe: ausholen, werfen */
    const miet = f => { let q = null; for (const t of [...AN.slice(1), LETZT]) if (f >= t - 9 && f < t + 6) q = f < t - 3 ? mische(70, -50, sanft((f - t + 9) / 6)) : f < t ? mische(-50, 96, ((f - t + 3) / 3) ** 2) : mische(96, 60, sanft((f - t) / 6)); return q; };
    if (f >= 109) { p.arme = [{}, {}]; p.lehne = 0; const w = miet(f); if (w !== null) { p.arme = [{ winkel: [w, w < 0 ? 70 : 20], hand: "faust" }, {}]; p.lehne = w < 0 ? -5 : 5; } }
    Object.assign(p, miene(f, [[0, "ruhig", { seh: [0.5, -0.2] }], [22, "froh", { seh: [0.5, -0.2], augen: "punkt" }], [48, "ruhig", { seh: [0.6, 0] }], [109, "muehe", { seh: [0.6, 0] }], [160, "froh", { seh: [0.6, 0], augen: "punkt" }], [LETZT + FLUG, "staunt", { seh: [0.7, 0] }], [LETZT + 48, "ratlos", { seh: [0.5, 0.2] }], [236, "ernst", { seh: [0.4, 0] }], [252, "ratlos", { seh: [0, 0] }]]));
    /* der sechste Faden, grün: prallt ab und hängt */
    const a6 = L[4], z6 = [1610, 680]; if (f >= 160) faeden += stift(a6[0] - 4, a6[1], 180, GRUEN);
    let e6 = null; const HOL = 228;
    if (f >= LETZT) { const n = f - LETZT - FLUG; e6 = n < 0 ? [mische(WX + 60, z6[0], n6), mische(690, z6[1], n6) - 100 * Math.sin(Math.PI * n6)] : [z6[0] - Math.min(n * 13, 560), 680 - 30 * Math.sin(Math.PI * Math.min(n / 9, 1)) + Math.min(n * n * 0.9, B - 40 - 680)]; }
    if (f >= HOL - 14 && e6) { const t = sanft(lin(f, HOL - 14, 10)), q = [p.x + 30 * G * 0.72, B - 190], liegt = e6; if (f < HOL - 4) p.arme = [{ von: {}, nach: { zu: [p.x + 25 * G, B - 150], hand: "offen" }, t }, {}]; }
    if (f >= LETZT && e6) {
      if (f >= HOL - 4) { /* die Figur hält das Ende selbst fest */ const t = sanft(lin(f, HOL - 4, 14)), h = [mische(p.x + 25 * G, p.x + 21 * G, t), mische(B - 150, B - 62 * G, t)]; p.arme = [{ zu: h, hand: "faust" }, { von: {}, nach: { zu: [h[0] - 12, h[1] + 22], hand: "faust" }, t }]; e6 = [h[0], h[1]]; faeden += seil(a6, [e6[0] - 10, e6[1]], mische(150, 14, t), 0, GRUEN); ding = stift(e6[0] + 16, e6[1], 0, GRUEN); }
      else { const n = f - LETZT - FLUG, boden = n < 0 ? 60 : mische(40, 170, sanft(n / 22)); if (f >= HOL - 14) { const t = lin(f, HOL - 14, 10); e6 = [mische(e6[0], p.x + 25 * G, sanft(t)), mische(e6[1], B - 150, sanft(t))]; } const pp = seil(a6, [e6[0] - 20, e6[1]], Math.min(boden, B - 20 - (a6[1] + e6[1]) / 2 + 40), n < 0 ? 16 * Math.sin(f) : 0, GRUEN); faeden += pp; vorn += stift(e6[0], e6[1], n < 0 ? mische(-24, 16, n6) : Math.min(n * 42, 540) - 540 + 180, GRUEN) + schlag(n, z6[0], z6[1], 34, 8); }
    }
    const trägt = [...AN.slice(1), LETZT].find(t => f >= t - 9 && f < t); if (trägt && f >= 109) { const h = HP(p)[0]; ding = stift(h[0] + 8, h[1] - 6, -20, trägt === LETZT ? GRUEN : WEISS); faeden += seil(trägt === LETZT ? a6 : L[PAAR[AN.indexOf(trägt)][0]], h, 70, 0, trägt === LETZT ? GRUEN : INK); }
    if (f < 30 && f > 12) { const u = sanft(lin(f, 12, 9)); p.arme = [{}, { von: {}, nach: { zu: [L[1][0] + 24, L[1][1] + 10], hand: "faust" }, t: u * (1 - sanft(lin(f, 24, 7))) }]; }
    s += faeden + stelle({ ...p, ding }).svg + vorn;
    return kamera(...kam, s);
  });
})();
/* ---- 1117 Kiste ohne Platz ----------------------------------------------- */
const p111kiste = (() => {
  const { mime, miene: gesicht } = GESICHT, B = 930, G = 4.5, AX = 330, TX = 500, BX = 1090, KB = 158, KH = 108, K = [28, 74, 88, 102, 116, 132], AN = 14;
  const FACH = [[1416, 726], [1596, 556], [1416, 556], [1776, 726], [1596, 726]], WURF = 208, LAND = 226;
  const stern = r => eck(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return [q * Math.cos(a), q * Math.sin(a)]; }), INK, 3);
  const zeichen = i => [stern(21), eck([[0, -19], [20, 15], [-20, 15]], INK, 3), form("M-18,-14H10V6Q10,16 0,16H-8Q-18,16 -18,6Z", INK, 3) + strich("M11,-9H21V5H11", 5), form("M0,18C-34,-4 -16,-24 0,-9C16,-24 34,-4 0,18Z", INK, 3), eck([[-6, -20], [12, -20], [4, -4], [16, -4], [-8, 22], [-2, 3], [-14, 3]], INK, 3), strich("M0,2q5,-7 9,0q2,12 -10,12q-15,-2 -14,-16q3,-16 18,-15q17,3 17,20", 5)][i];
  const karton = (i, x, y, w, sx = 1, m = null, R = "") => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${r1(sx * 100) / 100} ${r1((2 - sx) * 100) / 100})">` + kiste(-KB / 2, -KH / 2, KB, KH, WEISS, 5) + (i === 5 ? kiste(-68, -34, 58, 62, GRUEN, 4) + bei(-39, -3, zeichen(5)) + (m ? gesicht(36, -4, 0.62, m, { raster: R, w: 4.4, ab: 34, mund: 34 }) : "") : bei(0, 6, zeichen(i), " scale(1.35)")) + strich(`M${-KB / 2},${-KH / 2 + 13}H${-14}M14,${-KH / 2 + 13}H${KB / 2}`, 3) + "</g>";
  const M5 = mime("froh", [[K[5], 3, "kneift"], [K[5] + AN, 5, ["froh", { bx: 0.9 }]], [170, 6, ["staunt", { bx: 0.9, by: -0.6 }]], [184, 6, ["staunt", { bx: 0.9, by: 0.6 }]], [192, 6, ["traurig", { bx: 0.4 }]], [WURF, 4, "angst"], [LAND, 3, "kneift"], [LAND + 9, 5, ["traurig", { bx: -0.7, by: -0.5 }]], [246, 7, ["selig"]]], 8);
  const hand = (f, l) => { let i = 0; while (i < l.length - 1 && f > l[i + 1][0]) i++; if (i === l.length - 1) return l[i][1]; return f <= l[i][0] ? l[i][1] : punkt(l[i][1], l[i + 1][1], sanft((f - l[i][0]) / (l[i + 1][0] - l[i][0]))); };
  const HK = [BX - 118, 700], HO = [BX - 92, 575], HR = [BX - 60, 760], WEG = [[0, HR], ...K.slice(0, 5).flatMap(k => [[k + AN - 6, HR], [k + AN - 1, HK], [k + AN + 1, [HK[0] + 14, 706]], [k + AN + 5, HO], [k + AN + 8, HO]]).filter((q, i, a) => !i || q[0] > a[i - 1][0]), [K[5] + AN - 1, HK]];
  return film("p111k", 268, function (f, R) {
    const kam = lauf(f, [[0, [470, 660, 1.6]], [26, [500, 660, 1.6]], [42, [1050, 640, 1.4]], [56, [1330, 640, 1.25]], [76, [980, 610, 1.02]], [138, [980, 610, 1.02]], [164, [1290, 640, 1.42]], [204, [1240, 640, 1.42]], [230, [560, 660, 1.4]], [262, [600, 650, 1.28]]]); sicht(kam[2]);
    let s = steg(90, 1870, B - 24, B + 30, 40, 30);
    /* Flur links: Garderobe; Trennwand mit offener Tür; neues Zimmer rechts: Regal */
    s += strich("M130,430H300M160,430v26M215,430v26M270,430v26", 7) + kiste(1230, 180, 0, 0, WEISS, 0);
    s += kiste(770, 170, 54, 250, WEISS, 5) + kiste(752, 420, 90, 22, WEISS, 5) + kiste(752, 442, 18, B - 442, WEISS, 5) + kiste(824, 442, 18, B - 442, WEISS, 5) + kiste(700, 158, 194, 20, WEISS, 5);
    s += strich("M1340,826V" + B + "M1852,826V" + B, 14) + kiste(1316, 470, 560, 356, WEISS, 6) + [0, 1, 2].map(i => [0, 1].map(j => kiste(1326 + i * 180, 480 + j * 170, 180, 134, R, 4) + (i === 2 && !j ? "" : bei(1416 + i * 180, 632 + j * 170, zeichen(FACH.findIndex(q => q[0] === 1416 + i * 180 && q[1] === (j ? 726 : 556))), " scale(0.74)"))).join("")).join("");
    s += form("M1746,612V570H1806V612Z", WEISS, 5) + [[-46, -26], [-20, -58], [18, -60], [44, -26], [0, -36]].map(([a, b]) => rundform([[1776 + a * 0.2, 572], [1776 + a - 12, 556 + b * 0.5], [1776 + a, 570 + b * 0.9], [1776 + a + 12, 556 + b * 0.5]], WEISS, 4)).join("");
    /* wer tritt */
    const kick = K.find(k => f >= k - 10 && f < k + 7), stand = fussstand(AX, B, G, 90); const a = { x: AX, y: B, g: G, blick: 90, wer: "schirmmuetze", lid: MENSCH.lid(f, 2), arme: [{}, {}], beine: stand };
    if (kick !== undefined) { const d = f - kick, u = d < -4 ? sanft((d + 10) / 6) : 1, v = lin(d, -4, 4), r = sanft(lin(d, 1, 6)), st = stand[1].fuss; let q = [mische(st[0], AX - 62, u), mische(st[1], B - 62, u)]; q = [mische(q[0], AX + 100, v * v), mische(q[1], B - 48, v)]; q = [mische(q[0], st[0], r), mische(q[1], st[1], r) - 30 * Math.sin(Math.PI * r)]; a.beine = [stand[0], { fuss: q, winkel: d < 0 ? 24 * u * (1 - v) : -26 * (1 - r) }]; a.lehne = (d < -4 ? 6 * u : mische(6, -12, v)) * (1 - r); const w = u * (1 - r); a.arme = [{ von: {}, nach: { winkel: [mische(-44, 40, v), 24], hand: "faust" }, t: w }, { von: {}, nach: { winkel: [mische(44, -40, v), 24], hand: "faust" }, t: w }]; }
    Object.assign(a, miene(f, [[0, "ruhig", { seh: [0.4, 0.4] }], [16, "muehe", { seh: [0.5, 0.6] }], [32, "froh", { augen: "punkt", seh: [0.7, 0] }], [64, "muehe", { seh: [0.6, 0.4] }], [140, "froh", { augen: "punkt", seh: [0.7, 0] }], [214, "staunt", { seh: [0.8, -0.3] }], [232, "ratlos", { seh: [0.4, 0.8] }], [248, "ruhig", { seh: [0.3, 0.8] }]]));
    /* wer einräumt */
    let b = spiel(f, { x: BX, y: B, g: G, blick: 270 }, [[158, 10, { blick: 48 }], [194, 10, { blick: 270 }], [240, 10, { blick: 312 }]]); b.wer = "pferdeschwanz"; b.lid = MENSCH.lid(f, 6);
    Object.assign(b, miene(f, [[0, "ruhig", { seh: [0.7, 0] }], [36, "muehe", { seh: [0.6, 0] }], [54, "froh", { seh: [0.6, 0], augen: "punkt" }], [80, "muehe", { seh: [0.6, -0.1] }], [K[5] + AN, "froh", { seh: [0.6, 0.3], augen: "punkt" }], [168, "staunt", { seh: [0.9, -0.5] }], [180, "sorge", { seh: [0.9, 0.5] }], [194, "ratlos", { seh: [0.4, 0] }], [222, "ratlos", { seh: [0.7, 0.2] }]]));
    let HB = null; const halt = f >= K[5] + AN && f < WURF;
    if (f < K[5] + AN) { const h = hand(f, WEG), t = f < 20 ? 0 : sanft(lin(f, 20, 10)); b.arme = [0, 1].map(i => ({ von: {}, nach: { zu: [h[0] + (i ? 0 : 10), h[1] + (i ? 14 : -10)], hand: "offen" }, t })); }
    else if (halt) { const aus = sanft(lin(f, WURF - 8, 5)) - 1.6 * lin(f, WURF - 3, 3), r = b.blick * Math.PI / 180, mitte = f < 158 ? 0 : 1; HB = [BX + Math.sin(r) * (118 - 30 * aus) , 696 + 22 * Math.cos(r) + 26 * aus]; b.arme = [0, 1].map(i => ({ zu: [HB[0] + (i ? 1 : -1) * Math.max(Math.abs(Math.cos(r)) * 70, 6) * (Math.cos(r) < 0 ? -1 : 1), HB[1] + 48], hand: "faust" })); }
    else { const t = 1 - sanft(lin(f, WURF + 3, 12)); b.arme = [0, 1].map(i => ({ von: {}, nach: { winkel: [82, 6], hand: "offen" }, t })); }
    if (f >= LAND + 4) { const t = sanft(lin(f, LAND + 8, 12)), hoch = Math.abs(Math.sin(Math.max(f - 246, 0) * 0.62)) * 26 * (f < 262 ? 1 : 0); a.blick = mische(90, 48, sanft(lin(f, 228, 9))); a.beine = f < 239 ? spiel(f, { x: AX, y: B, g: G, blick: 90 }, [[228, 9, { blick: 48 }]]).beine : fussstand(AX, B, G, 48); a.arme = [{}, { von: {}, nach: { zu: [AX + 98, B - KH - 12 - hoch], hand: "offen" }, t }]; }
    s += stelle(a).svg;
    const vorBox = []; let hintenBox = "";
    K.forEach((k, i) => {
      const unter = K.filter((q, j) => j < i && f >= q).length, letzt = i ? K[i - 1] : -99, sink = i && f >= letzt ? fall(f, letzt + 1, 5) : 1, lage = i - unter;
      if (f < k) { const y = B - KH / 2 - (lage + (i && f >= letzt ? 1 - sink : 0)) * KH, wak = i ? 3 * feder(f - letzt - 5, 1, 0.9, 5) * lage : 0; hintenBox += karton(i, TX + (i % 2 ? 7 : -5) + wak, y, wak * 0.4, 1, i === 5 ? M5(f) : null, R); return; }
      const c = k + AN, S0 = [TX, B - KH / 2]; let q;
      if (f < c) { const u = lin(f, k, AN); q = [mische(S0[0], HK[0] - 66, u), mische(S0[1], 692, u) - 190 * Math.sin(Math.PI * u) * (1 - 0.2 * u), 360 * sanft(u), 1 + 0.16 * Math.max(0, 1 - (f - k) / 4)]; vorBox.push(karton(i, ...q, i === 5 ? M5(f) : null, R)); if (f - k < 8) hintenBox += schlag(f - k, TX - KB / 2, B - KH / 2, 14, 5, Math.PI * 0.7, Math.PI * 1.4, 30); return; }
      if (i < 5) { const z = FACH[i]; if (f < c + 3) { const h = hand(f, WEG); vorBox.push(karton(i, h[0] - 66, h[1] - 6, 0, 0.9)); return; } const u = lin(f, c + 3, 12), n = f - c - 15; if (u < 1) { vorBox.push(karton(i, mische(HK[0] - 60, z[0], u), mische(690, z[1] + 10, u) - 270 * Math.sin(Math.PI * u), 360 * sanft(u), 1)); return; } s += karton(i, z[0], z[1] + 10 - KH / 2 * 0 + 0, 4 * feder(n, 1, 1, 4), 1 + 0.1 * feder(n, 1, 0.9, 4)); if (n < 8) vorBox.push(schlag(n, z[0], z[1], 90, 8, 0, PI2, 24)); return; }
      if (HB) { const r = Math.cos(b.blick * Math.PI / 180); vorBox.push(karton(5, HB[0] + (b.blick > 180 ? -50 : 50) * Math.abs(Math.sin(b.blick * Math.PI / 180)), HB[1] - 6, 3 * feder(f - c, 1, 0.8, 6), 1, M5(f), R)); return; }
      const u = lin(f, WURF, LAND - WURF), n = f - LAND, zx = AX + 150; vorBox.push(karton(5, n < 0 ? mische(BX - 190, zx, u) : zx, n < 0 ? mische(670, B - KH / 2, u) - 150 * Math.sin(Math.PI * u) : B - KH / 2 - 26 * Math.abs(Math.sin(Math.min(n / 8, 1) * Math.PI)), n < 0 ? -360 * sanft(u) : 0, n < 0 ? 1 : 1 + 0.14 * feder(n, 1, 0.8, 5), M5(f), R) + staub(n, zx, B, 0.8, 6, 14));
    });
    s += hintenBox + (HB && b.blick > 100 && b.blick < 260 ? "" : "") + stelle(b).svg + vorBox.join("");
    if (HB) { const h = stelle({ ...b, ding: "@@" }).haende; s += h.slice(1).map(q => rundform([[-5, -4], [5, -5], [6.5, 3], [0, 6.5], [-6.5, 3]].map(([x, y]) => [q[0] + x * G, q[1] + y * G]), WEISS, 5)).join(""); }
    return kamera(...kam, s);
  });
})();
/* ---- 1118 Zwei halbe Bilder ---------------------------------------------- */
const p111halb = (() => {
  const B = 1010, G = 5.6, BW = 440, BH = 400, D = 214, ZU = 150, RX = [186, 224];
  /* eine Bildhälfte im eigenen Maß: s -1 links, 1 rechts; die Mitte der Brücke liegt an der inneren Kante */
  const haelfte = (s, R, tor, tag) => {
    const m = x => s < 0 ? x : BW - x; const P = d => d.replace(/X(-?[\d.]+)/g, (_, x) => r1(m(+x)));
    let g = `<clipPath id="p111h${tag}"><rect x="0" y="0" width="${BW}" height="${BH}"/></clipPath>` + kiste(0, 0, BW, BH, WEISS, 6) + `<g clip-path="url(#p111h${tag})">`;
    g += s < 0 ? bei(110, 86, NATUR.wolke(0, 0, 110, { form: 1, strich: 4 })) + strich("M300,70l16,-10l16,10M342,96l12,-8l12,8", 4) : strich("M96,64V104M76,84H116M82,70L110,98M110,70L82,98", 4) + ring(96, 84, 15, WEISS, 4);
    /* Wasser mit Raster, Ufer, Brückenbogen */
    g += form(`M0,350Q30,340 60,350T120,350T180,350T240,350T300,350T360,350T420,350T480,350V${BH}H0Z`, R, 4);
    g += form(P(`MX-10,${D}LX210,${D}LX196,262LX206,310LX190,${BH + 10}LX-10,${BH + 10}Z`), WEISS, 5) + strich(P(`MX150,262LX176,262MX60,300LX100,300MX96,340LX150,340`), 3.5);
    g += form(P(`MX200,${D}LX${BW + 6},${D}LX${BW + 6},${D + 34}QX${BW - 120},${D + 40} X206,340LX198,${D + 40}Z`), WEISS, 5) + strich(P([250, 292, 334, 376].map((x, i) => `MX${x},${D + 6}LX${x},${D + [70, 52, 40, 33][i]}`).join("")), 3.5);
    g += strich(P(`MX196,${D - 34}LX${BW + 6},${D - 34}`) + P([214, 268, 322, 376, 430].map(x => `MX${x},${D}LX${x},${D - 34}`).join("")), 4);
    g += form(P(`MX${BW - 20},${D - 8}LX${BW + 6},${D - 8}LX${BW + 6},${D + 44}LX${BW - 12},${D + 44}Z`), GRUEN, 4.5);
    if (s > 0) g += kiste(300, 104, 104, D - 104, WEISS, 5) + eck([[284, 106], [352, 48], [420, 106]], INK, 5) + kiste(334, 146, 38, D - 146, INK, 4.5) + (tor > 0 ? eck([[334, 146], [334 - 30 * tor, 152], [334 - 30 * tor, D + 7], [334, D]], WEISS, 4) : kiste(334, 146, 38, D - 146, WEISS, 4.5));
    else g += strich("M44,214V150M28,214q-8,-20 4,-34M60,214q8,-20 -2,-30", 4) + rundform([[14, 146], [22, 108], [48, 96], [74, 112], [76, 146], [46, 158]], WEISS, 4.5);
    return g + "</g>" + kiste(0, 0, BW, BH, "none", 6);
  };
  return film("p111h", 270, function (f, R) {
    const g1 = fahrt(f, 122, ZU - 122, 0.2), L = mische(430, 740, g1), RR = mische(1490, 1180, g1), YB = 790;
    const kam = lauf(f, [[0, [560, 770, 2.5]], [36, [560, 770, 2.5]], [52, [1380, 770, 2.3]], [60, [1400, 770, 2.3]], [78, [960, 730, 1.1]], [140, [960, 730, 1.14]], [156, [960, 740, 1.5]], [172, [900, 770, 2.2]], [206, [1130, 750, 2.2]], [240, [960, 730, 1.22]], [264, [960, 730, 1.22]]]); sicht(kam[2]);
    let s = steg(150, 1770, B - 26, B + 22, 40, 28);
    /* linke Hälfte geht einmal auf den Kopf, rechte auf die Seite */
    const w = [180 * sanft(lin(f, 78, 11)) + 180 * sanft(lin(f, 104, 11)), -90 * sanft(lin(f, 88, 9)) + 90 * sanft(lin(f, 110, 9))], wak = f < 122 || f > ZU + 14 ? 0 : 1.4 * Math.sin((f - 122) * 0.8) * (f < ZU ? 1 : Math.exp(-(f - ZU) / 4)), M = [[L, YB], [RR, YB]].map((q, i) => [q[0] + (i ? 1 : -1) * 9 * feder(f - ZU, 1, 1.1, 4), q[1] + wak * 3 * (i ? 1 : -1)]);
    const fig = [0, 1].map(i => {
      const x0 = i ? 1540 : 380, x1 = i ? 1290 : 630, r = i ? -1 : 1, bl = i ? 324 : 36, p = spiel(f, { x: x0, y: B, g: G, blick: bl }, [[122, ZU - 124 + 2, {}], [ZU - 28, 1, {}]]);
      const q = f < 122 ? p : { ...p, ...tritt(f, 122, 13, x0, (x0 + x1) / 2, B, G, bl) }, z = f >= 135 ? { ...p, ...tritt(f, 135, ZU - 136, (x0 + x1) / 2, x1, B, G, bl) } : q; if (f >= ZU) { z.x = x1; z.beine = fussstand(x1, B, G, bl); }
      z.wer = i ? "zerzaust" : "bob-mit-pony"; z.blick = bl; z.lid = MENSCH.lid(f, 3 + i * 4); z.lehne = 0;
      Object.assign(z, miene(f, i ? [[0, "ruhig", { seh: [0.3, 0.7] }], [84, "ratlos", { seh: [0.2, 0.8] }], [116, "ratlos", { seh: [0.8, 0] }], [130, "ernst", { seh: [0.6, 0.6] }], [ZU, "staunt", { seh: [0.5, 0.8] }], [172, "froh", { augen: "punkt", seh: [0.4, 0.8] }], [226, "froh", { augen: "punkt", seh: [0.6, 0] }]] : [[0, "ruhig", { seh: [0.3, 0.7] }], [76, "ratlos", { seh: [0.2, 0.8] }], [114, "ratlos", { seh: [0.8, 0] }], [130, "ernst", { seh: [0.6, 0.6] }], [ZU, "staunt", { seh: [0.5, 0.8] }], [170, "froh", { augen: "punkt", seh: [0.4, 0.8] }], [226, "froh", { augen: "punkt", seh: [0.6, 0] }]]));
      if (f >= 88 && f < 116) z.kopf = { neig: (i ? -9 : 9) * sanft(lin(f, 88, 8)) * (1 - sanft(lin(f, 106, 9))) };
      /* Hände: außen seitlich am Rahmen, innen oben */
      const m = M[i], hub = 12 * Math.sin(Math.PI * lin(f, i ? 88 : 78, i ? 9 : 11)) ; z.arme = [0, 1].map(k => { const aussen = i ? k === 1 : k === 0; return { zu: aussen ? [m[0] - r * (BW / 2 - 4), m[1] - 40 - hub] : [z.x + r * 88, m[1] - BH / 2 - 2], hand: "faust", ellbogen: aussen ? -r : r }; });
      return { z, m };
    });
    fig.forEach(({ z }) => { s += stelle({ ...z, beine: z.beine }).svg; });
    const tor = sanft(lin(f, 208, 7)), oben = [];
    fig.forEach(({ m }, i) => { s += `<g transform="translate(${r1(m[0])} ${r1(m[1])}) rotate(${r1(w[i])}) translate(${-BW / 2} ${-BH / 2})">` + haelfte(i ? 1 : -1, R, tor, i) + "</g>"; });
    /* wer im Bild wohnt: wartet an der Kante, probiert mit dem Fuß, läuft dann los */
    const g = 1.12, X0 = 392, bild = i => (x, y) => { const a = w[i] * Math.PI / 180, dx = x - BW / 2, dy = y - BH / 2; return [M[i][0] + dx * Math.cos(a) - dy * Math.sin(a), M[i][1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
    if (f < RX[0] - 14) {
      const st = fussstand(0, 0, g, 90), u = sanft(lin(f, 12, 6)) * (1 - sanft(lin(f, 26, 6))), kopfunter = lin(f, 80, 6) * (1 - lin(f, 110, 6)), k = { x: 0, y: 0, g, blick: 90, wer: "bommelmuetze", lid: MENSCH.lid(f, 9), beine: [st[0], { fuss: [st[1].fuss[0] + 30 * u, st[1].fuss[1] - 4 * u + 9 * u * lin(f, 18, 4)], winkel: 14 * u }], lehne: -7 * u, arme: [greif([-26 * g * 0.7, -52 * g], Math.max(u, kopfunter), { hand: "offen" }), greif([24 * g * 0.7, -46 * g], Math.max(u, kopfunter), { hand: "offen" })] };
      Object.assign(k, miene(f, [[0, "ruhig", { seh: [0.6, 0.5] }], [14, "muehe", { seh: [0.6, 0.8] }], [24, "staunt", { seh: [0.6, 0.8] }], [34, "ratlos", { seh: [0.5, 0] }], [80, "schwindel"], [118, "sorge", { seh: [0.6, 0] }], [ZU, "staunt", { seh: [0.7, 0] }], [164, "froh", { augen: "punkt", seh: [0.7, 0] }]]));
      const o = bild(0)(X0, D); s += `<g transform="translate(${r1(o[0])} ${r1(o[1])}) rotate(${r1(w[0])})">` + stelle({ ...k, strich: 4 * Q }).svg + "</g>";
    } else {
      const o = [740 - BW / 2, YB - BH / 2 + D], z = 2 * BW - (BW - 353) + 0, x1 = 1180 - BW / 2 + 268, a = RX[0] - 14;
      const p = spiel(f, { x: o[0] + X0, y: o[1], g, blick: 90 }, [[a, "geh", x1, { dauer: RX[1] - a, lauf: true }], [RX[1], 7, { blick: 330 }]]); p.wer = "bommelmuetze"; Object.assign(p, miene(f, [[0, "froh", { augen: "punkt", seh: [0.6, 0] }], [RX[1], "froh"]]));
      if (f > RX[1] + 4) p.arme = [{ von: {}, nach: { winkel: [128, 24 + 22 * Math.sin((f - RX[1]) * 0.55) * (f < 262 ? 1 : 0)], hand: "offen" }, t: sanft(lin(f, RX[1] + 4, 8)) }, {}];
      s += stelle({ ...p, strich: 4 * Q }).svg;
    }
    s += schlag(f - ZU, 960, YB - BH / 2, 22, 6, Math.PI * 1.08, Math.PI * 1.92, 40) + schlag(f - ZU, 960, YB + BH / 2, 22, 6, Math.PI * 0.08, Math.PI * 0.92, 40);
    /* Finger vor dem Rahmen */
    fig.forEach(({ z }) => stelle({ ...z, ding: "@@" }).haende.forEach(q => { s += rundform([[-5, -4], [5, -5], [6.5, 3], [0, 6.5], [-6.5, 3]].map(([a, b]) => [q[0] + a * G, q[1] + b * G]), WEISS, 5); }));
    return kamera(...kam, s);
  });
})();
/* ---- 1119 Wollknäuel durch die Stadt ------------------------------------- */
const p111wolle = (() => {
  const B = 940, G = 4.6, FX = 330, VOR = [1500, 2720, 3940], NACH = [975, 1570, 2165], WICK = [54, 88, 122], RUND = 14, ZUG = [178, 190, 202], KY = 720;
  const haus_ = (x, i) => { const b = [250, 200, 290][i], h = [470, 610, 390][i], y = B - 60 - h; let s = kiste(x - b / 2, y, b, h, WEISS, 5); s += i === 1 ? kiste(x - b / 2 - 14, y - 20, b + 28, 22, WEISS, 5) : eck([[x - b / 2 - 22, y], [x, y - 110], [x + b / 2 + 22, y]], i ? WEISS : INK, 5); const sp = i === 2 ? 3 : 2; for (let r = 0; r < [2, 3, 1][i]; r++) for (let c = 0; c < sp; c++) s += kiste(x - b / 2 + (c + 0.5) * b / sp - 27, y + 44 + r * 140, 54, 72, WEISS, 4) + strich(`M${r1(x - b / 2 + (c + 0.5) * b / sp)},${y + 44 + r * 140}v72`, 3); return s + kiste(x - 32, B - 60 - 104, 64, 104, WEISS, 4.5) + ring(x + 18, B - 112, 3.5, INK, 0); };
  const schild = (x, i, w) => gedreht(x, B - 14, w, strich("M0,0V-420", 9) + strich("M-26,0H26", 9) + kiste(-56, -500, 112, 104, INK, 5) + `<g fill="none" stroke="${WEISS}" stroke-width="${r1(6 * Q)}" stroke-linejoin="round" stroke-linecap="round"><path d="M-32,-478H32V-424H-32ZM-32,-448H32M0,-478V-448"/></g>` + ring(-17, -420, 6, WEISS, 0) + ring(17, -420, 6, WEISS, 0));
  const windung = (x, n, w) => { let s = ""; for (let i = 0; i < n; i++) s += form(`M${x - 13},${KY + 12 - i * 9}q13,10 26,0l0,-5q-13,9 -26,0Z`, WEISS, 3); return s; };
  const knaeuel = (x, y, r, w) => ring(x, y, r, WEISS, 5.5) + gedreht(x, y, w, strich([-0.55, -0.15, 0.25, 0.62].map(k => { const a = Math.sqrt(1 - k * k) * r * 0.96; return `M${r1(-a)},${r1(k * r)}Q0,${r1(k * r + r * 0.42)} ${r1(a)},${r1(k * r)}`; }).join("") + [-0.4, 0.1].map(k => `M${r1(k * r)},${r1(-r * 0.86)}Q${r1(k * r + r * 0.5)},${r1(-r * 0.4)} ${r1(k * r + r * 0.42)},${r1(r * 0.06)}`).join(""), 3.5));
  const faden = (a, b, tief, w = 5) => strich(`M${ecken([a])}Q${ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + tief * 2]])} ${ecken([b])}`, w + 5) + strich(`M${ecken([a])}Q${ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + tief * 2]])} ${ecken([b])}`, w - 1, WEISS);
  return film("p111w", 270, function (f, R) {
    const v = ZUG.reduce((a, z, i) => a + haus(lin(f, z, 9)) / 3, 0), IX = VOR.map((x, i) => mische(x, NACH[i], klemme(i === 0 ? v * 1.0 : v))), ruck = ZUG.reduce((a, z) => a + feder(f - z - 1, 1, 0.7, 6), 0), fertig = WICK[2] + RUND + 4;
    /* Weg des Knäuels: rollen, hüpfen über die Lücke, einmal um jeden Mast */
    const R0 = 92, rad = f => mische(R0, 34, lin(f, 26, fertig - 26)); let kx, ky, vorn = true, welle = 0; const los = 26;
    const strecke = [[los, FX + 130], ...VOR.flatMap((x, i) => [[WICK[i], x - 100], [WICK[i] + RUND, x + 100]])];
    const wi = WICK.findIndex(t => f >= t && f < t + RUND);
    if (wi >= 0) { const a = Math.PI + PI2 * 1.5 * lin(f, WICK[wi], RUND) * 1; kx = VOR[wi] + 100 * Math.cos(a) * (1); ky = B - 14 + 26 * Math.sin(a) * -1; vorn = Math.sin(a) < 0; } else { let j = 0; for (let i = 0; i < strecke.length; i++) if (f >= strecke[i][0]) j = i; const a = strecke[j], b = strecke[j + 1]; if (!b) { kx = a[1]; ky = B - 14; } else { const u = f < los ? 0 : lin(f, a[0], b[0] - a[0]); kx = mische(a[1], b[1], u); ky = B - 14 - 170 * Math.abs(Math.sin(Math.PI * klemme((u - 0.18) / 0.5))) * (u > 0.18 && u < 0.68 ? 1 : 0) ; } }
    const r = rad(f), kam = lauf(f, [[0, [520, 690, 1.3]], [24, [560, 690, 1.3]], [54, [1440, 640, 1.05]], [88, [2640, 640, 1.05]], [122, [3860, 640, 1.05]], [142, [3920, 660, 1.2]], [166, [2160, 560, 0.455]], [178, [2160, 560, 0.455]], [212, [1320, 600, 0.835]], [264, [1320, 600, 0.835]]]); sicht(kam[2]);
    let s = steg(60, 640, B - 40, B + 40, 34, 34);
    /* Inseln der Stadt */
    IX.forEach((x, i) => { s += steg(x - 262, x + 262, B - 62, B + 40, 34, 34) + haus_(x + [96, 90, 70][i], i); });
    const hin = Math.min(f, 999), umwickelt = VOR.map((x, i) => f >= WICK[i]);
    /* wer wartet */
    const wart = [[1, "beanie", -172], [2, "haarbueschel", 138]].map(([i, wer, dx], j) => { const x = IX[i] + dx, n = v > 0 && v < 1 ? ruck : 0, bl = j ? 300 : 60, q = spiel(f, { x, y: B - 6, g: G, blick: bl }, j ? [] : []); q.wer = wer; q.lid = MENSCH.lid(f, 4 + j * 3); q.lehne = 9 * ruck; const an = sanft(lin(f, ZUG[0], 5)) * (1 - sanft(lin(f, 214, 8))), wink = sanft(lin(f, 222 + j * 6, 8)); q.arme = an > 0 ? [0, 1].map(() => ({ von: {}, nach: { winkel: [82 + 12 * Math.sin(f * 0.9), 10], hand: "offen" }, t: an })) : [{}, {}]; if (wink > 0) q.arme[j ? 1 : 0] = { von: {}, nach: { zu: [x + (j ? 1 : -1) * (25 + 3 * Math.sin((f - 222) * 0.55) * (f < 262 ? 1 : 0)) * G, B - 6 - 80 * G], hand: "offen" }, t: wink }; Object.assign(q, miene(f, [[0, "ruhig", { seh: [0.3, 0] }], [WICK[i] - 6, "staunt", { seh: [j ? 0.3 : 0, 0.8] }], [WICK[i] + 22, "ratlos", { seh: [0.4, 0.4] }], [ZUG[0], "sorge", { seh: [0.4, 0] }], [214, "staunt", { seh: [0.7, 0] }], [224, "froh", { augen: "punkt", seh: [0.6, 0] }]])); return q; });
    /* wer zieht */
    const p = f < 40 ? spiel(f, { x: FX, y: B, g: G, blick: 90 }, []) : spiel(f, { x: FX, y: B, g: G, blick: 90 }, []); p.wer = "baskenmuetze"; p.lid = MENSCH.lid(f, 1); const st = fussstand(FX, B, G, 90);
    Object.assign(p, miene(f, [[0, "ruhig", { seh: [0.6, 0.6] }], [18, "muehe", { seh: [0.6, 0.6] }], [30, "froh", { augen: "punkt", seh: [0.7, 0] }], [168, "ernst", { seh: [0.7, 0] }], [ZUG[0] - 4, "muehe", { seh: [0.6, 0] }], [212, "staunt", { seh: [0.7, 0] }], [224, "froh", { augen: "punkt", seh: [0.6, 0] }]]));
    /* Anstoß mit dem Fuß, dann hält die Figur das Ende mit dem Anhänger und zieht Hand über Hand */
    const u = sanft(lin(f, 12, 8)), t2 = lin(f, los - 4, 4), z2 = sanft(lin(f, los + 2, 8)); if (f < los + 12) { let q = [mische(st[1].fuss[0], FX - 60, u), mische(st[1].fuss[1], B - 60, u)]; q = [mische(q[0], FX + 84, t2 * t2), mische(q[1], B - 40, t2)]; q = [mische(q[0], st[1].fuss[0], z2), mische(q[1], st[1].fuss[1], z2)]; p.beine = [st[0], { fuss: q, winkel: 20 * u * (1 - t2) - 20 * t2 * (1 - z2) }]; p.lehne = (6 * u - 14 * t2) * (1 - z2); }
    const zug = ZUG.reduce((a, z) => a + (f >= z - 7 && f < z ? sanft((f - z + 7) / 7) : f >= z && f < z + 9 ? 1 - haus((f - z) / 9) : 0), 0), an = sanft(lin(f, 160, 12)), H1 = [FX + mische(100, 112, zug), B - 250], H0 = [FX + 104, B - 236]; const zieht = f >= 171 && f < 214 ? 1 : 0;
    p.arme = [{ zu: [mische(FX + 92, FX + mische(48, 128, zug), an), mische(B - 214, B - 224, an)], hand: "faust" }, an > 0 ? { von: {}, nach: { zu: [FX + mische(20, 98, zug), B - 206], hand: "faust" }, t: an } : {}];
    if (an > 0) { p.lehne = mische(-12, 5, zug) * an * (1 - sanft(lin(f, 214, 10))); p.beine = [{ fuss: [st[0].fuss[0] + 26 * an, st[0].fuss[1]] }, { fuss: [st[1].fuss[0] - 26 * an, st[1].fuss[1]] }]; }
    const hf = stelle({ ...p, ding: "@@" }).haende, HF = hf[0];
    /* Mast, Faden, Knäuel */
    const zeigK = f < fertig + 6; let hinterMast = "", vorMast = "", fd = ""; const straff = sanft(lin(f, 158, 18));
    IX.forEach((x, i) => { if (!umwickelt[i]) return; const von = i ? [IX[i - 1] + 10, KY] : HF; fd += faden(von, [x - 10, KY], mische(70, 4, straff) + 40 * Math.abs(ruck) * (v < 1 ? 1 : 0) * 0 + (v >= 1 ? 26 * lin(f, 212, 8) : 0)); });
    if (f >= los && f < fertig) { const letzte = WICK.filter(t => f >= t).length, von = letzte ? [VOR[letzte - 1] + 10, KY] : HF, ziel = [kx - r * 0.3, ky - r * 0.9]; if (wi < 0 || true) fd += faden(von, ziel, wi >= 0 ? 6 : 50); }
    const K = zeigK ? knaeuel(kx, ky - r, r, f < los ? 0 : (kx - FX) * 0.62) : "";
    if (!vorn) s += K;
    s += wart.map(q => stelle(q).svg).join("") + IX.map((x, i) => schild(x, i, 5 * ruck * (v > 0 ? 1 : 0) + (umwickelt[i] ? 6 * feder(f - WICK[i] - 6, 1, 0.8, 7) : 0))).join("") + IX.map((x, i) => umwickelt[i] ? windung(x, Math.min(5, 1 + Math.floor((f - WICK[i]) / 3))) : "").join("");
    /* Schleife am letzten Mast */
    if (f >= fertig + 2) { const q = sanft(lin(f, fertig + 2, 8)), x = IX[2]; s += [-1, 1].map(k => form(`M${x},${KY - 14}q${r1(k * 60 * q)},${r1(-46 * q)} ${r1(k * 70 * q)},${r1(-2 * q)}q${r1(-k * 14 * q)},${r1(30 * q)} ${r1(-k * 70 * q)},${r1(2 * q)}Z`, WEISS, 4.5) + strich(`M${x},${KY - 12}q${r1(k * 14)},${r1(40 * q)} ${r1(k * 26 * q)},${r1(64 * q)}`, 6)).join("") + kiste(x - 9, KY - 26, 18, 24, WEISS, 4); }
    s += fd + stelle(p).svg;
    /* Anhänger am Ende des Fadens: die gemeinsame Kennung */
    s += gedreht(HF[0], HF[1] + 6, 8 * Math.sin(f * 0.17) + 10 * ruck, strich("M0,0V26", 4) + form("M-24,46L0,24L24,46V104H-24Z", GRUEN, 4.5) + ring(0, 46, 5, WEISS, 3) + strich("M-12,66H12M-12,82H12", 4)) + rundform([[-5, -4], [5, -5], [6.5, 3], [0, 6.5], [-6.5, 3]].map(([a, b]) => [HF[0] + a * G, HF[1] + b * G]), WEISS, 5);
    if (vorn) s += K;
    s += schlag(f - los, FX + 110, B - 60, 20, 5, Math.PI * 0.8, Math.PI * 1.3, 30) + (f >= fertig ? schlag(f - fertig - 1, VOR[2], KY, 40, 8) : "");
    /* Inseln stoßen aneinander */
    [[211, 1], [213, 2], [209, 0]].forEach(([t, i]) => { const x = NACH[i] - 300; s += staub(f - t, x, B + 40, 0.9, 6, 15) + schlag(f - t, x, B - 70, 20, 5, Math.PI * 1.2, Math.PI * 1.8, 34); });
    return kamera(...kam, s);
  });
})();

Object.assign(EFFEKTE, { p111haus, p111marke, p111museum, p111koffer, p111land, p111drei, p111faden, p111kiste, p111halb, p111wolle });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p111haus", [
  ["dutt", "hand0", 160, 165],
  ["seitenscheitel", "hand1", 203, 208],
  ["seitenscheitel", "hand1", 241, 250],
  ["seitenscheitel", "hand0", 243, 247],
]);
ruhig("p111museum", [
  ["bommelmuetze", "hand0", 164, 169],
]);
ruhig("p111faden", [
  ["melone", "hand0", 42, 48],
  ["melone", "hand0", 74, 79],
  ["melone", "hand0", 125, 134],
  ["melone", "hand0", 136, 145],
  ["melone", "hand0", 146, 154],
  ["melone", "hand0", 154, 161],
  ["melone", "hand0", 163, 172],
  ["melone", "hand0", 172, 180],
  ["melone", "hand0", 180, 187],
]);
ruhig("p111kiste", [
  ["schirmmuetze", "hand1", 78, 83],
  ["schirmmuetze", "hand0", 79, 83],
  ["schirmmuetze", "hand1", 92, 97],
  ["schirmmuetze", "hand0", 93, 97],
  ["schirmmuetze", "hand1", 106, 111],
  ["schirmmuetze", "hand0", 107, 111],
  ["pferdeschwanz", "hand0", 143, 146],
  ["pferdeschwanz", "hand0", 207, 211],
  ["pferdeschwanz", "hand1", 207, 211],
]);
ruhig("p111wolle", [
  ["haarbueschel", "fuss0", 176, 179],
  ["haarbueschel", "fuss1", 176, 179],
  ["haarbueschel", "fuss0", 188, 191],
  ["haarbueschel", "fuss1", 188, 191],
  ["haarbueschel", "fuss0", 200, 203],
  ["haarbueschel", "fuss1", 200, 203],
]);
