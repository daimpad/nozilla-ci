/* Metaphern, Paket 110: Pullover, Umlaut, Teppich und Schrank (1100 bis 1109). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1100 Pullover durchs Schlüsselloch --------------------------------- */
const p110pulli = (() => {
  const { mime, miene: gesicht } = GESICHT;
  const FORM = [[-56, 26], [-28, 46], [0, 52], [28, 46], [56, 26], [146, 58], [222, 306], [150, 328], [120, 176], [124, 392], [-124, 392], [-120, 176], [-150, 328], [-222, 306], [-146, 58]];
  const OBEN = 20, UNTEN = 396, STREIF = [238, 262], WEG_ = 118, DURCH = 136, STR = [150, 224];
  /* Abschnitte des Umrisses auf der Höhe y */
  const quer = y => { const x = []; for (let i = 0; i < FORM.length; i++) { const a = FORM[i], b = FORM[(i + 1) % FORM.length]; if (a[1] > y !== b[1] > y) x.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } x.sort((p, q) => p - q); const l = []; for (let i = 0; i + 1 < x.length; i += 2) l.push([x[i], x[i + 1]]); return l; };
  const MASCHEN = (() => { let d = ""; for (let y = 78, r = 0; y < 384; y += 21, r++) { if (y > 222 && y < 268) continue; for (let x = -216 + (r % 2) * 13; x < 216; x += 26) { const im = q => quer(y + q).some(([a, b]) => x - 7 > a + 5 && x + 7 < b - 5); if (im(0) && im(9) && !(Math.abs(x) < 78 && y > 86 && y < 214)) d += `M${x - 6},${y}l6,8l6,-8`; } } return d; })();
  const BUND = "M-122,366H122M-100,370V390M-76,370V390M-52,370V390M-28,370V390M-4,370V390M20,370V390M44,370V390M68,370V390M92,370V390M-203,238L-140,254M203,238L140,254M-210,276L-146,294M210,276L146,294";
  /* Pullover, Bügelhaken bei (0, 0); bis: Höhe der letzten Maschenreihe; w dreht ihn um den Haken */
  const pulli = (id, bis, m, R, s) => {
    let g = strich("M0,0q15,-3 14,-16t-16,-13t-14,10M0,0V20L-104,58M0,20L104,58", 6 / s); if (bis <= OBEN) return g;
    const voll = bis >= UNTEN, kante = []; for (let x = -240; x <= 240; x += 8) kante.push([x, bis + (voll ? 40 : 4.5 * Math.sin(x * 0.42))]);
    g += `<clipPath id="${id}"><polygon points="${ecken([[-250, -10], ...kante, [250, -10]])}"/></clipPath><g clip-path="url(#${id})">` + form(zieh(FORM) + "Z", WEISS, 6 / s);
    g += `<clipPath id="${id}f"><polygon points="${ecken(FORM)}"/></clipPath><g clip-path="url(#${id}f)">` + kiste(-240, STREIF[0], 480, STREIF[1] - STREIF[0], GRUEN, 4 / s) + strich(MASCHEN, 3.4 / s) + strich(BUND, 4 / s) + strich("M-66,40Q0,96 66,40", 4 / s) + "</g>" + strich(zieh(FORM) + "Z", 6 / s) + gesicht(0, 142, 1.05, m, { raster: R, w: 5 / s, mund: 42 }) + "</g>";
    if (!voll) for (const [a, b] of quer(bis)) { let d = ""; const n = Math.max(2, Math.round((b - a) / 15)); for (let i = 0; i < n; i++) { const x = a + (b - a) * i / n, q = (b - a) / n; d += `${i ? "" : `M${r1(x)},${r1(bis)}`}c${r1(-q * 0.2)},${r1(10)} ${r1(q * 1.2)},${r1(10)} ${r1(q)},0`; } g += strich(d, 5 / s); }
    return g;
  };
  /* Faden: Rand in Tinte, innen die Farbe der Reihe, aus der er stammt; teile [[Punkte, Farbe], …] */
  const faden = (p, farbe = WEISS, k = 1) => { const d = kurve(p); return strich(d, 12 * k) + strich(d, 4.6 * k, farbe); };
  const locker = (a, b, f, tief, welle) => Array.from({ length: 9 }, (_, i) => { const t = i / 8, h = Math.sin(Math.PI * t); return [mische(a[0], b[0], t), mische(a[1], b[1], t) + tief * h + welle * h * Math.sin(t * 13 - f * 0.9)]; });
  const LOCH = "M-13,14A24,24 0 1 1 13,14L20,58H-20Z";
  const tuer = (x, y, spiegel, R, dunkel) => bei(x, y, `<g transform="scale(${spiegel} 1)">` + kiste(-88, -560, 560, 966 + 40, WEISS, 6) + kiste(-56, -526, 500, 976, dunkel ? R : WEISS, 5) + kiste(70, -470, 320, 330, WEISS, 5) + kiste(70, 90, 320, 420, WEISS, 5) + kiste(-34, -150, 68, 232, WEISS, 5) + ring(0, -104, 15, INK, 0) + form("M-8,-115H104q16,0 16,11t-16,11H-8Z", INK, 4) + form(LOCH, INK, 0) + "</g>");
  const A = [1290, 600], B = [560, 600], HAKEN = [560, 176], SA = 1.42, KB = [1096, 420], SB = 1.18;
  const zeile = (y, f) => { const l = quer(Math.min(y, 391)); if (!l.length) return 0; const [a, b] = l[Math.floor(l.length / 2)], t = ganz(f * 0.11, 2); return mische(a, b, t < 1 ? t : 2 - t); };
  const farbeVon = y => y > STREIF[0] - 2 && y < STREIF[1] + 14 ? GRUEN : WEISS;
  const MA = mime("ruhig", [[8, 6, { bx: 0.8, by: 0.7 }], [22, 7, ["staunt", { bx: 0.2, by: 1 }]], [40, 9, ["angst", { by: 0.9, bx: 0.3 }]], [70, 6, ["angst", { by: 0.4, bx: 0.9 }]], [92, 4, "kneift"]], 3);
  const MB = mime(["staunt", { auf: 0, bl: 0 }], [[172, 7, ["staunt", { bx: -0.7, by: 0 }]], [184, 6, ["staunt", { bx: 0, by: 1 }]], [214, 6, ["froh", { by: 0.8 }]], [234, 7, ["froh", { bx: 0.9, by: -0.7 }]], [246, 6, "selig"]], 5);
  return film("p110p", 270, function (f, R, S) {
    const y = f < 14 ? UNTEN + 10 : mische(UNTEN, OBEN, Math.pow(lin(f, 14, WEG_ - 14), 1.25));
    if (f < DURCH) {
      const u = lin(f, 100, DURCH - 100), k = Math.pow(46, u * u), [cx, cy] = [mische(960, A[0], Math.min(1, 1.6 * sanft(u))), mische(540, A[1] + 6, Math.min(1, 1.6 * sanft(u)))]; sicht(k);
      let s = NATUR.platte(1090, 1840, 1018, { strich: 5 * Q }) + kiste(HAKEN[0] - 44, 96, 88, 40, INK, 0) + strich(`M${HAKEN[0]},130v34q0,18 16,18`, 8) + tuer(...A, 1, R, false);
      const zuck = f > 14 && y > OBEN ? 1.3 * Math.sin(f * 0.8) : 0, w = zuck * 0.8; s += gedreht(HAKEN[0], HAKEN[1] + 8, w, pulli("p110pa", y, MA(f), R, SA), SA);
      /* Hand schiebt den Faden Stück für Stück hinein */
      const takt = 9, n = f < 14 ? 0 : ganz(f - 14, takt) / takt, stoss = f < 14 ? 0 : n < 0.45 ? sanft(n / 0.45) : 1 - sanft((n - 0.45) / 0.55), fort = haus(lin(f, WEG_ - 4, 16)), H = [mische(A[0] - 104, A[0] - 38, stoss) + 60 * fort, mische(A[1] + 86, A[1] + 26, stoss) + 760 * fort];
      const xz = zeile(y, f), von = [HAKEN[0] + SA * xz, HAKEN[1] + 8 + SA * Math.min(y, 392)], farbe = farbeVon(y);
      const h = grosshand(S, "a", { haltung: "greift", ansicht: "seite", g: 0.62, dreh: -52, an: "zeigefinger", links: true, strich: 6, arm: 1500, vor: ["daumen"] });
      if (f < WEG_) { const p = locker(von, H, f, 90 - 50 * stoss, f < 14 ? 0 : 9); s += bei(H[0], H[1], h.ganz) + faden([...p, [H[0] + 20, H[1] - 18], [A[0], A[1] + 14]], farbe) + bei(H[0], H[1], h.vorn); }
      else { const t = lin(f, WEG_, 9) ** 1.5; if (t < 1) s += faden(locker([mische(HAKEN[0] + 60, A[0] - 10, t), mische(HAKEN[1] + 90, A[1] + 30, t) + 120 * Math.sin(Math.PI * t)], [A[0], A[1] + 14], f, 40 * (1 - t), 26 * (1 - t))); s += bei(H[0], H[1], h.ganz); }
      return kamera(cx, cy, k, s);
    }
    const u = 1 - haus(lin(f, DURCH, 32)), k = Math.pow(46, u), [cx, cy] = [mische(960, B[0], Math.min(1, 1.5 * u)), mische(540, B[1] + 6, Math.min(1, 1.5 * u))]; sicht(k);
    const yb = mische(OBEN, UNTEN, sanft(lin(f, STR[0], STR[1] - STR[0]) * 0.86 + 0.07) * 1.02 - 0.012), fertig = f >= STR[1];
    let s = NATUR.platte(90, 1840, 1018, { strich: 5 * Q }) + tuer(...B, -1, R, true);
    s += kiste(1560, 150, 250, 300, WEISS, 5) + strich("M1685,150V450M1560,300H1810", 5) + kiste(1540, 450, 290, 20, WEISS, 5);
    const G = 6.4, X = 1386, YF = 1010, wipp = feder(f - STR[1], 9, 0.5, 9), P = { x: X, y: YF, g: G, blick: 330, wer: "dutt", lid: MENSCH.lid(f, 4), ...miene(f, [[0, "ruhig", { seh: [-0.5, 0] }], [156, "staunt", { seh: [-0.6, 0] }], [212, "froh", { seh: [-0.6, 0.1] }]]) };
    const griff = [KB[0] + 6, KB[1] - 20], arm = { zu: griff, hand: "faust" };
    const ding = gedreht(KB[0], KB[1], f > STR[0] && !fertig ? 1.1 * Math.sin(f * 0.9) : wipp * 0.4, pulli("p110pb", fertig ? UNTEN + 10 : yb, MB(f), R, SB), SB);
    const zeigt = sanft(lin(f, 226, 10));
    s += stelle({ ...P, ding, arme: [{ ...arm }, zeigt > 0 ? { von: {}, nach: { winkel: [44, 96], hand: "offen" }, t: zeigt } : {}] }).svg;
    if (f < STR[1] + 7) {
      const xz = zeile(Math.max(yb, 60), f), zu = [KB[0] + SB * xz, KB[1] + SB * Math.max(Math.min(yb, 392), 24)], ende = fertig ? lin(f, STR[1], 7) : 0, von = [mische(B[0], zu[0], ende), mische(B[1] + 14, zu[1], ende)];
      const an = haus(lin(f, DURCH, 14)), ziel = [mische(B[0], zu[0], an), mische(B[1] + 14, zu[1], an)];
      if (ende < 0.96) s += faden(locker(von, ziel, -f, 120 * (1 - ende) * an, 12 * an), farbeVon(yb));
    }
    return kamera(cx, cy, k, s);
  });
})();
/* ---- 1101 Zelt in der Röhre ---------------------------------------------- */
const p110zelt = (() => {
  const B = 880, G = 4.6, X0 = 1000, HO = 400, BR = 290, HAND = 200, VOR = 118, ROHR = [604, 206, 58];
  const halb = (p, h, s) => { const r = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], u = (a[0] - h) * s, v = (b[0] - h) * s; if (u >= 0) r.push(a); if (u > 0 && v < 0 || u < 0 && v > 0) r.push([h, mische(a[1], b[1], u / (u - v))]); } return r.length > 2 ? r : null; };
  /* Lagen Stoff: { p Umriss, deko, vorn }. Eine Faltung klappt alles rechts von h nach links */
  const ZELT = [{ p: [[X0 - BR, B], [X0, B - HO], [X0 + BR, B]], deko: [[[X0 - 78, B], [X0, B - 250], [X0 + 78, B]]], naht: true, vorn: true }];
  const falten = (l, h, u) => {
    const c = Math.cos(Math.PI * u), sp = Math.sin(Math.PI * u), dreh = q => q.map(([x, y]) => [h + (x - h) * c, y + (x - h) * 0.16 * sp]), bleibt = [], geht = [];
    for (const e of l) { const a = halb(e.p, h, -1), b = halb(e.p, h, 1); if (a) bleibt.push({ ...e, p: a, deko: e.deko.map(d => halb(d, h, -1)).filter(Boolean) }); if (b) geht.unshift({ p: dreh(b), deko: e.deko.map(d => halb(d, h, 1)).filter(Boolean).map(dreh), vorn: u < 0.5 ? e.vorn : !e.vorn }); }
    return [...bleibt, ...(u < 0.5 ? geht.reverse() : geht)];
  };
  const H = [X0, X0 - BR / 2, X0 - BR * 0.75, X0 - BR * 0.875], AB = [[24, 28], [52, 24], [76, 18], [94, 14]], FERTIG = (() => { let l = ZELT; for (const h of H) l = falten(l, h, 1); return l; })();
  const stoff = (l, R) => l.map(e => eck(e.p, e.vorn ? WEISS : R, 5) + (e.vorn ? e.deko.map(d => eck(d, INK, 4)).join("") : "")).join("");
  const wimpel = (x, y, f, w = 0, s = 1) => gedreht(x, y, w, strich("M0,0V-52", 6) + form(`M0,-52Q24,${r1(-60 + 5 * Math.sin(f * 0.35))} 58,${r1(-36 + 6 * Math.sin(f * 0.35 + 1))}Q26,-30 0,-18Z`, GRUEN, 4.5), s);
  const zirkus = R => {
    const x0 = -2230, x1 = 130, m = (x0 + x1) / 2, n = 12, b = (x1 - x0) / n, y1 = B - 560, spitz = B - 1330; let s = "";
    const oben = x => { const t = Math.abs(x - m) / ((x1 - x0) / 2); return mische(spitz, y1, Math.pow(t, 0.62)); };
    for (let i = 0; i < n; i++) { const a = x0 + i * b, c = a + b, k = x => m + (x - m) * 0.07; s += eck([[a, y1 + 40], [a + 26, B], [c - (c > m ? 26 : -26) * 0, B], [c, y1 + 40]], i % 2 ? R : WEISS, 7); s += form(`M${a},${y1 + 40}Q${r1(mische(a, k(a), 0.62))},${y1 - 190} ${r1(k(a))},${spitz}L${r1(k(c))},${spitz}Q${r1(mische(c, k(c), 0.62))},${y1 - 190} ${c},${y1 + 40}Z`, i % 2 ? R : WEISS, 7) + form(`M${a},${y1 + 30}a${b / 2},58 0 0 0 ${b},0Z`, i % 2 ? WEISS : R, 7); }
    s += form(`M${m - 190},${B}V${B - 300}Q${m},${B - 470} ${m + 190},${B - 300}V${B}Z`, INK, 7) + form(`M${m - 190},${B - 300}Q${m - 40},${B - 330} ${m},${B - 402}Q${m - 100},${B - 130} ${m - 190},${B}Z`, WEISS, 6) + form(`M${m + 190},${B - 300}Q${m + 40},${B - 330} ${m},${B - 402}Q${m + 100},${B - 130} ${m + 190},${B}Z`, WEISS, 6);
    return s + strich(`M${m},${spitz}v-190`, 12) + form(`M${m},${spitz - 190}q90,-30 210,30q-110,20 -210,70Z`, WEISS, 7) + strich(`M${x0},${y1 + 40}L${x0 - 250},${B}M${x1},${y1 + 40}L${x1 + 210},${B}`, 6);
  };
  return film("p110z", 268, function (f, R) {
    const kam = lauf(f, [[0, [1010, 640, 1.2]], [24, [1010, 640, 1.22]], [104, [800, 660, 1.5]], [146, [690, 650, 1.75]], [168, [650, 640, 2.35]], [186, [650, 640, 2.35]], [226, [-560, 236, 0.5]], [262, [-560, 236, 0.5]]]); sicht(kam[2]);
    let s = NATUR.wolke(1420, 260, 260, { form: 1, strich: 5 * Q }) + NATUR.wolke(470, 330, 190, { form: 0, strich: 5 * Q }) + steg(-2560, 1560, B - 26, B + 26, 40, 30) + zirkus(R);
    s += strich([1500, 1440, 480, 380].map(x => `M${x},${B - 6}l-8,-22M${x + 9},${B - 6}v-28M${x + 18},${B - 6}l8,-20`).join(""), 4);
    /* Falten: Hand schiebt bis zur Mitte, dann kippt die Lage von selbst hinüber */
    let l = ZELT, hx = X0 + BR / 2; H.forEach((h, i) => { const [ab, n] = AB[i]; if (f < ab) return; const t = lin(f, ab, n), u = t < 0.6 ? 0.5 * sanft(t / 0.6) : 0.5 + 0.5 * Math.pow((t - 0.6) / 0.4, 1.6); l = u >= 1 && f >= ab + n ? falten(l, h, 1) : falten(l, h, u); const w0 = i ? H[i - 1] - h : BR / 2; hx = t < 0.6 ? h + w0 * Math.cos(Math.PI * u) : h; });
    const huepf = AB.reduce((a, [ab, n]) => a + Math.max(0, feder(f - ab - n, 9, 0.9, 4)), 0);
    /* Heringe springen heraus */
    for (const [x, d, ab] of [[X0 - BR - 26, -1, 12], [X0 + BR + 26, 1, 16]]) { const n = f - ab; if (n < 0) s += strich(`M${x + d * 20},${B - 34}L${x - d * 6},${B + 8}M${x + d * 20},${B - 34}l${-d * 46},24`, 5); else if (n < 20) s += gedreht(x + d * n * 7, B - 20 - n * 16 + n * n * 0.9, d * n * 30, strich("M10,-22L-8,22", 8)); }
    /* Figur */
    const start = { x: X0 + BR / 2 + VOR, y: B + 8, g: G, blick: 270, wer: "schirmmuetze", saat: 3 }, ziel = [H[0] + VOR, H[1] + VOR, H[2] + VOR, H[3] + VOR], plan = []; AB.forEach(([ab, n], i) => plan.push([ab, "geh", ziel[i], { dauer: Math.round(n * 0.6), arme: [null, null] }])); plan.push([128, "geh", ROHR[0] + 138, { dauer: 18 }]);
    const p = spiel(f, start, plan); Object.assign(p, miene(f, [[0, "froh", { seh: [0.5, 0.1] }], [22, "muehe", { seh: [0.5, 0.2] }], [108, "ruhig", { seh: [0.5, 0.2] }], [150, "muehe", { seh: [0.4, 0.8] }], [184, "froh", { seh: [0.4, 0.8] }], [198, "ruhig", { seh: [0.5, -0.4] }], [214, "staunt", { seh: [0.5, -0.95] }], [240, "ratlos", { seh: [0.5, 0.8] }]]));
    const auf = sanft(lin(f, 110, 14)), ST = [728, B - HO / 2], weg_ = p.x - (H[3] + VOR), senk = 200 * sanft(lin(f, 150, 14)), drin = f >= 164, rest = 54 * (1 - sanft(lin(f, 173, 5)));
    const stab = [ST[0] + weg_ - 2, ST[1] + senk], schieb = f < AB[3][0] + AB[3][1] * 0.6 ? [hx, B - HAND] : [mische(hx, ST[0] + 14, sanft(lin(f, 104, 6))) + weg_, B - HAND - 26 + Math.min(senk, 150) * 0.62];
    if (f < 152) p.arme = [{}, { zu: schieb, hand: f < 104 ? "offen" : "faust" }].map((a, i) => i ? a : { zu: [schieb[0] + 6, schieb[1] + (f < 104 ? 40 : 34)], hand: f < 104 ? "offen" : "faust" });
    else { const los = sanft(lin(f, 160, 7)), druck = f < 173 ? 0 : 1, tip = [ROHR[0] + 4, B - ROHR[1] - 66 + 58 * sanft(lin(f, 173, 5)) - 60 * sanft(lin(f, 180, 8))], ab_ = sanft(lin(f, 186, 12)); const q = punkt(schieb, tip, los);
      p.arme = [{ zu: [mische(schieb[0], p.x - 40, los), mische(schieb[1] + 34, B - 170, los)], hand: "faust" }, { zu: q, hand: "faust" }]; if (ab_ > 0) p.arme = p.arme.map(a => ({ von: a, nach: f < 240 ? {} : {}, t: ab_ })); }
    if (f >= 238) { const t = sanft(lin(f, 238, 9)); p.arme = ZUCKT.map(z => ({ von: {}, nach: z, t })); }
    /* Röhre hinten, Stange, Röhre vorn */
    const [rx, rh, rb] = ROHR, rund = `a${rb / 2},9 0 0 1 ${rb},0`; let ding = `<ellipse cx="${rx}" cy="${B - rh}" rx="${rb / 2}" ry="10" fill="${INK}" stroke="${INK}" stroke-width="${r1(5 * Q)}"/>`;
    const st = f < 110 ? "" : [0, 1].map(i => { const w = i ? 0 : 180 * (1 - auf); return i ? kiste(-18, -HO / 2, 34, HO / 2, WEISS, 5) + strich(`M-7,${-HO / 2 + 8}V-8M5,${-HO / 2 + 8}V-8`, 3) : `<g transform="rotate(${r1(w)})">` + kiste(-14, -HO / 2 + 4, 34, HO / 2 - 4, R, 5) + "</g>"; }).join("");
    const fahne = f < 110 ? (() => { let q = [X0, B - HO]; let w = 0; H.forEach((h, i) => { const [ab, n] = AB[i]; if (f < ab || q[0] <= h) return; const t = lin(f, ab, n), u = t < 0.6 ? 0.5 * sanft(t / 0.6) : 0.5 + 0.5 * Math.pow((t - 0.6) / 0.4, 1.6), c = Math.cos(Math.PI * u); q = [h + (q[0] - h) * c, q[1] + (q[0] - h) * 0.16 * Math.sin(Math.PI * u)]; w = -14 * Math.sin(Math.PI * u); }); return wimpel(q[0], q[1], f, w); })() : "";
    if (f < 110) s += bei(0, -huepf, stoff(l, R) + fahne); else if (!drin) { ding += bei(...stab, st + wimpel(0, -HO / 2, f)); }
    else if (rest > 1) ding += `<clipPath id="p110zc"><rect x="${rx - 200}" y="${B - rh - 300}" width="400" height="300"/></clipPath><g clip-path="url(#p110zc)">` + wimpel(rx, B - rh + 52 - rest, f) + "</g>";
    ding += form(`M${rx - rb / 2},${B - rh}${rund.replace("0 0 1", "0 0 0")}V${B}h${-rb}Z`, WEISS, 5) + strich(`M${rx - rb / 2},${B - rh + 26}${rund.replace("0 0 1", "0 0 0")}M${rx - rb / 2},${B - 24}${rund.replace("0 0 1", "0 0 0")}`, 4);
    if (f >= 176) ding += form(`M${rx - rb / 2 - 5},${B - rh - 14}h${rb + 10}v26h${-rb - 10}Z`, WEISS, 5);
    p.ding = ding; s += f < 104 ? ding + stelle({ ...p, ding: "" }).svg : stelle(p).svg;
    s += schlag(f - 164, rx, B - rh, 44, 5, Math.PI * 1.15, Math.PI * 1.85, 26, 5) + schlag(f - 177, rx, B - rh - 12, 40, 5, Math.PI * 1.1, Math.PI * 1.9, 28, 5);
    AB.forEach(([ab, n], i) => { s += staub(f - ab - n, (H[i] + X0 - BR) / 2, B - 4, 0.55, 4, 14); });
    return kamera(...kam, s);
  });
})();
/* ---- 1102 Ü verliert seine Punkte ---------------------------------------- */
const p110ue = (() => {
  const B = 884, VORN = 990, K = 84, DECK = 96, OBENU = B - DECK - 4 * K, R0 = 39, G = 4.3, TOR = [1006, 1126], TIEF = [826, 920], HALT = 70, HANDX = -238, FIG = HANDX - 25 * G;
  const klotz = (x, y, b = K, fill = INK) => kiste(x, y, b, K, fill, 5) + (fill === INK ? strich(`M${x + 5},${y + 5}h${b - 10}v${K - 10}h${10 - b}Z`, 3, WEISS) : "");
  const buchstabe = art => { const o = B - DECK, s = art === "o" ? klotz(-K, o - 4 * K) + klotz(0, o - 4 * K) : ""; let t = klotz(-K, o - K) + klotz(0, o - K); for (let i = 1; i < 4; i++) t += art === "o" && i === 3 ? "" : klotz(-K * 1.5, o - (i + 1) * K) + klotz(K * 0.5, o - (i + 1) * K); return t + s; };
  const rad = (x, w) => ring(x, B - 32, 32, INK, 5) + ring(x, B - 32, 17, WEISS, 0) + strich([0, 1].map(i => { const a = w + i * Math.PI / 2; return `M${ecken([[x + 17 * Math.cos(a), B - 32 + 17 * Math.sin(a)]])}L${ecken([[x - 17 * Math.cos(a), B - 32 - 17 * Math.sin(a)]])}`; }).join(""), 4);
  const wagen = (x, art) => bei(x, 0, strich(`M-176,${B - DECK + 10}L${HANDX},${B - 208}h-14`, 11) + kiste(-190, B - DECK, 380, 34, WEISS, 5) + strich(`M-170,${B - DECK + 17}H170`, 3) + rad(-120, x / 32) + rad(120, x / 32) + buchstabe(art));
  const murmel = (x, y, w, fill = GRUEN, r = R0) => ring(x, y, r, fill, 5) + gedreht(x, y, w * 57.3, strich(`M${-r * 0.62},${-r * 0.3}Q${-r * 0.1},${-r * 0.62} ${r * 0.1},0T${r * 0.62},${r * 0.3}`, 4, fill === INK ? WEISS : INK));
  /* Haufen am Bordstein: lauter Punkte von früher */
  const HAUFEN = [[1886, 0], [1964, 0], [2042, 0], [1925, 67], [2003, 67], [1964, 134]].map(([x, h], i) => [x, VORN - R0 - h, i * 1.7, i % 3 === 1 ? INK : WEISS]);
  const figG = (f, ab, von, bis, takt) => MENSCH.gang(f, { von, bis, y: B, ab, g: G, schritt: 21, takt, blick: 90 });
  const X0 = 300 + FIG - 90, X1 = 700 + FIG, X2 = 1650 + FIG;
  const gehen = f => f < HALT ? figG(f, -8, X0, X1, 6.6) : figG(f, HALT, X1, X2, 8.6);
  const wx = f => gehen(f).x - FIG;
  let T1 = 0, T2 = 0, AN = 0; for (let f = HALT; f < 270; f++) { if (!T1 && wx(f) + K + R0 > TOR[0] + 4) T1 = f; if (!T2 && wx(f) - K + R0 > TOR[0] + 4) T2 = f; if (!AN && wx(f) > 1649.5) AN = f; }
  /* Bahn einer Murmel nach dem Stoß: hoch, vor den Wagen, zwei Sprünge, dann rollt sie bis zum Haufen */
  const bahn_ = (() => { const l = [[], []]; [T1, T2].forEach((t, i) => { let x = wx(t) + (i ? -K : K), y = OBENU - R0, vx = i ? 1.2 : 2.2, vy = -13, boden = VORN - R0 + (i ? 4 : -6), n = 0, ziel = i ? 1730 : 1808; for (let f = t; f < 290; f++) { l[i][f] = [x, y, x / R0]; vy += 1.55; y += vy; if (y > boden) { y = boden; vy = Math.abs(vy) > 5 ? -vy * 0.42 : 0; n++; } if (n) vx += (7.9 - vx) * 0.09; x += vx; if (x > ziel) { x = ziel; vx = 0; } } }); return l; })();
  const KLICK = [0, 1].map(i => bahn_[i].findIndex((q, f) => q && q[0] >= (i ? 1730 : 1808)));
  const tor = (hoch, vorn) => { const [x0, x1] = TOR, [yh, yv] = TIEF, P = vorn ? [x0, yv] : [x1, yh]; let s = "";
    if (vorn) { const e = [[x0 + 8, yv - hoch - 94], [x1, yh - hoch - 94], [x1, yh - hoch], [x0 + 8, yv - hoch]]; s += eck(e, WEISS, 5); for (const [a, b] of [[0, 0.26], [0.5, 0.76]]) { const p = (t, q) => [mische(e[0][0], e[1][0], t), mische(e[q][1], e[q ? 2 : 1][1], t) ]; s += eck([p(a, 0), p(b, 0), [p(b, 0)[0], p(b, 0)[1] + 94], [p(a, 0)[0], p(a, 0)[1] + 94]], INK, 3); } }
    return s + kiste(P[0] - 13, P[1] - 640, 26, 640, WEISS, 5) + kiste(P[0] - 24, P[1] - 14, 48, 18, INK, 4) + (vorn ? strich(`M${x0},${yv - 640}L${x1},${yh - 640}`, 9) : ring(P[0], P[1] - 640, 17, WEISS, 5)); };
  const buehne = () => { let s = NATUR.wolke(420, 230, 260, { form: 1 }) + NATUR.wolke(1660, 170, 320, { form: 0 }); s += steg(-900, 2210, B - 62, VORN + 14, 40, 26); let d = ""; for (let x = -800; x < 1700; x += 210) d += `M${x},${B + 34}h96`; return s + strich(d, 5) + kiste(2084, VORN - 74, 60, 90, WEISS, 5); };
  return film("p110u", 268, function (f, R, S) {
    if (!S.b) S.b = buehne();
    const kam = lauf(f, [[0, [560, 600, 1.2]], [40, [760, 600, 1.2]], [HALT + 4, [900, 570, 1.2]], [T1 - 4, [1010, 500, 1.55]], [T2 + 4, [1080, 540, 1.55]], [T2 + 44, [1330, 640, 1.05]], [T2 + 92, [1235, 560, 0.93]], [262, [1235, 560, 0.93]]]); sicht(kam[2]);
    const x = wx(f), G0 = gehen(f), auf = sanft(lin(f, HALT - 20, 16)), zu = sanft(lin(f, 196, 16)), hoch = mische(210, B - OBENU + 12, auf * (1 - zu));
    let s = S.b + tor(hoch, false);
    /* Schrankenwart mit Seil hinter der Straße */
    const wzug = auf * (1 - zu), P = { x: 868, y: TIEF[0] + 14, g: 4, blick: 62, wer: "schirmmuetze", saat: 6, lid: MENSCH.lid(f, 6), ...miene(f, [[0, "ernst", { seh: [0.2, 0] }], [HALT - 26, "muehe"], [HALT, "ernst", { seh: [0.4, 0.2] }], [205, "ruhig", { seh: [-0.6, 0] }]]) }, seil = [P.x + 78, P.y - 60 * 4 + 90 * wzug];
    s += stelle({ ...P, arme: [{ zu: [seil[0], seil[1]], hand: "faust" }, { zu: [seil[0] - 2, seil[1] - 34], hand: "faust" }], ding: strich(`M${TOR[1]},${TIEF[0] - 657}L${seil[0]},${seil[1] - 34}V${r1(seil[1] + 46)}`, 5), lehne: 6 * Math.sin(Math.PI * lin(f, HALT - 20, 18)) }).svg;
    /* der nächste Wagen wartet schon */
    if (f > 178) { const n = 1 - (1 - lin(f, 182, 40)) ** 2, a = mische(-420, 560, n); s += wagen(a, "o") + [-1, 1].map(q => murmel(a + q * K * 0.72, OBENU - R0, 0.6 * q, WEISS)).join(""); }
    s += wagen(x, "u");
    if (f < T1) s += murmel(x + K, OBENU - R0, 0.2); if (f < T2) s += murmel(x - K, OBENU - R0, 0.9);
    /* wer schiebt, merkt zunächst nichts */
    const griff = [x + HANDX - 8, B - 210], Q0 = { wer: "locken-kurz", g: G, saat: 2, lid: MENSCH.lid(f, 2), y: B };
    let p;
    if (f < AN + 3) p = { ...Q0, ...G0, y: B, ...miene(f, [[0, "froh"], [HALT - 24, "ruhig"], [HALT, "froh"]]), lehne: (G0.lehne || 0) + 5, arme: [{ zu: griff, hand: "faust" }, { zu: [griff[0] + 4, griff[1] - 8], hand: "faust" }] };
    else p = { ...spiel(f, { ...Q0, x: G0.x, blick: 90, arme: [{ zu: griff, hand: "faust" }, { zu: [griff[0] + 4, griff[1] - 8], hand: "faust" }], lehne: 5 }, [[AN + 3, 9, { arme: HAENGT, lehne: -3 }], [AN + 26, 11, { blick: 40, lehne: 0 }], [AN + 42, 9, { blick: 20, arme: ZUCKT }]]), ...miene(f, [[0, "froh"], [AN + 7, "staunt", { seh: [0.2, -0.9] }], [AN + 27, "staunt", { seh: [0.8, 0.6] }], [AN + 44, "ratlos", { seh: [0, 0] }]]) };
    s += stelle(p).svg + tor(hoch, true);
    s += HAUFEN.map(([a, b, w, c], i) => { const n = Math.max(feder(f - KLICK[0], 5, 0.9, 5), feder(f - KLICK[1], 3, 0.9, 5)); return murmel(a + (i === 0 ? n : 0), b - (i > 2 ? Math.abs(n) * 0.7 : 0), w, c); }).join("");
    [T1, T2].forEach((t, i) => { if (f >= t) { const [a, b, w] = bahn_[i][f]; s += murmel(a, b, w); s += schlag(f - t, TOR[0] + 10, OBENU - R0, 44, 5, 2.3, 4.6, 34, 6); } });
    KLICK.forEach((t, i) => { s += schlag(f - t, (i ? 1769 : 1847), VORN - 86, 8, 3, 3.9, 5.5, 26, 5); });
    return kamera(...kam, s);
  });
})();
/* ---- 1103 Die falsche Brille --------------------------------------------- */
const p110brille = (() => {
  const { mime, miene: gesicht } = GESICHT, BX = 1068, BY = 520, BW = 440, BH = 590;
  const SYM = [
    "M-24,26V-4L0,-28L24,-4V26ZM-7,26V8H7V26", "M-30,0H26M8,-18L28,0L8,18", "M0,26C-40,-2 -26,-28 -8,-24Q0,-20 0,-12Q0,-20 8,-24C26,-28 40,-2 0,26Z",
    "M-26,-20H26V22H-26ZM-26,-6H26M-12,-28V-14M12,-28V-14M-14,8H-6M6,8H14", "M-24,24H24M-20,24V-6H20V24M-26,-6Q0,-34 26,-6Z", "M-28,18Q-14,4 0,18T28,18M-28,2Q-14,-12 0,2T28,2M-28,-14Q-14,-28 0,-14T28,-14",
    "M-22,-24H22V24H-22ZM-12,-10H12M-12,2H12M-12,14H4", "M-18,-8H18V24H-18ZM-10,-8V-16a10,10 0 0 1 20,0V-8", "M-26,0L-8,18L28,-20"];
  /* dieselben Zeichen, falsch gelesen: Raute mit Fragezeichen, Kästchen, Haken und Striche */
  const FALSCH = i => i % 4 === 0 ? `<g><path d="M0,-34L34,0L0,34L-34,0Z" fill="${INK}"/><path d="M-9,-8Q-8,-17 1,-17Q11,-16 9,-6Q8,-1 0,3V8M0,16V17" fill="none" stroke="${WEISS}" stroke-width="6" stroke-linecap="round"/></g>` : strich([, "M-22,-28H22V28H-22ZM-22,-28L22,28M22,-28L-22,28", "M-28,24L-16,-26L-4,24M-23,6H-9M10,-26Q34,-20 12,-2Q38,4 10,24ZM-22,-36l6,-8l6,8", "M-26,-20q12,-14 24,0t24,0M-20,26V-6M-2,26q0,-32 22,-26M10,10h18"][i % 4], 6);
  const zeilen = (mal_) => SYM.map((d, i) => bei(-128 + (i % 3) * 128, -30 + Math.floor(i / 3) * 112, mal_(d, i), " scale(1.32)")).join("");
  const RICHTIG = () => zeilen(d => strich(d, 5));
  const brief = (w, innen, oben) => kiste(-BW / 2, -BH / 2, BW, BH, WEISS, 5) + innen + oben;
  const linse = (x, b, h, rund) => rund ? `M${x - b / 2},0a${b / 2},${b / 2} 0 1 1 ${b},0a${b / 2},${b / 2} 0 1 1 ${-b},0Z` : `M${x - b / 2},${-h / 2}H${x + b / 2}V${h * 0.32}L${x + b * 0.34},${h / 2}H${x - b * 0.34}L${x - b / 2},${h * 0.32}Z`;
  /* große Brille im Vordergrund; zeigt, was hinter den Gläsern ist */
  const vorn = (id, x, y, w, rund, inhalt) => {
    const b = rund ? 470 : 500, h = 380, d = 300, L = linse(-d, b, h, rund) + linse(d, b, h, rund), t = ` transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})"`;
    return `<clipPath id="${id}"><path d="${L}"${t}/></clipPath><g clip-path="url(#${id})">${inhalt}</g><g${t}><path d="${L}M${-d + b / 2 - 4},-30Q0,-84 ${d - b / 2 + 4},-30" fill="none" stroke="${INK}" stroke-width="30" stroke-linejoin="round"/><path d="M${-d - b / 2},-40L${-d - b / 2 - 330},-150M${d + b / 2},-40L${d + b / 2 + 330},-150" stroke="${INK}" stroke-width="34" stroke-linecap="round"/>` + strich(`M${-d - 130},-70l60,-60M${-d - 90},-60l30,-30M${d + 70},-70l60,-60M${d + 110},-60l30,-30`, 5) + "</g>";
  };
  const M = mime("ruhig", [[4, 6, ["froh", { bx: -0.7 }]], [26, 6, ["skeptisch", { bx: -0.8 }]], [44, 6, ["verlegen", { bx: -0.6, by: 0.2 }]], [72, 6, ["ruhig", { bx: 0, by: 0 }]], [86, 5, "staunt"], [128, 6, ["skeptisch", { by: -0.2 }]], [150, 6, "froh"], [196, 6, ["froh", { bx: -0.7 }]], [226, 4, "kneift"], [236, 5, ["staunt", { bx: -0.6 }]], [248, 6, ["verlegen", { bx: -0.4, by: 0.4 }]]], 2);
  return film("p110b", 268, function (f, R) {
    const kam = f < 130 ? lauf(f, [[0, [860, 580, 1.1]], [58, [860, 580, 1.13]], [82, [BX, BY + 40, 1.78]], [130, [BX, BY + 40, 1.78]]]) : lauf(f, [[130, [BX, BY + 40, 1.78]], [180, [BX, BY + 40, 1.78]], [204, [860, 580, 1.1]], [262, [860, 580, 1.1]]]); sicht(kam[2]);
    const G = 8.2, X = 640, Y = 1070, kopfschuettel = f > 24 && f < 62 ? 13 * Math.sin((f - 24) * 0.42) * haus(lin(f, 24, 8)) * (1 - sanft(lin(f, 52, 10))) : 0, alt = f < 130;
    /* einmal auf den Kopf gestellt, hilft auch nicht */
    const kipp = 0;
    let s = kiste(150, 120, 250, 290, WEISS, 5) + strich("M275,120V410M150,265H400", 5) + kiste(128, 410, 294, 20, WEISS, 5) + steg(60, 1860, 990, 1060, 40, 60);
    const p = { x: X, y: Y, g: G, blick: 52 + kopfschuettel * 1.5, kopf: { neig: f > 206 && f < 216 ? 5 * Math.sin((f - 206) * 0.6) : 0 }, wer: alt ? "eckige-brille" : f < 218 ? "runde-brille" : "runde-brille", lid: MENSCH.lid(f, 4), ...miene(f, [[0, "ruhig", { seh: [0.7, 0] }], [14, "ratlos", { seh: [0.6, 0.2] }], [24, "ernst", { seh: [0.4, 0.1] }], [56, "ratlos", { seh: [0.7, 0.1] }], [130, "froh", { seh: [0.7, 0], augen: "punkt" }], [212, "ruhig", { seh: [0.7, -0.2] }], [230, "froh", { seh: [0.7, -0.2], augen: "punkt" }]]) };
    const wack = kipp + 1.2 * Math.sin(f * 0.1), kante = [[BX - BW / 2 + 22, BY + 120], [BX - BW / 2 + 60, BY + BH / 2 - 8]];
    /* nach dem Wechsel setzt die Figur dem Brief die alte Brille auf */
    const setz = f < 208 ? 0 : sanft(lin(f, 208, 14)), lass = sanft(lin(f, 228, 10)), da = f >= 208, bw = [mische(X + 40, BX, setz), mische(BY + 330, BY - 186, setz) - 60 * Math.sin(Math.PI * setz)];
    p.arme = [{ zu: kante[1], hand: "faust" }, { zu: kante[0], hand: "faust" }];
    if (da && lass < 1) p.arme[1] = { von: { zu: kante[0], hand: "faust" }, nach: { zu: [Math.min(bw[0] - 100, BX - BW / 2 + 60), bw[1] + 14], hand: "faust" }, t: Math.min(lin(f, 204, 8), 1 - lass) };
    const m = M(f), inh = strich("M-150,-94H150", 3) + RICHTIG(), kopfteil = gesicht(0, -190, 1.12, m, { raster: "p110b", w: 5, mund: 40, ab: 42 });
    const kleinBrille = (x, y, w) => gedreht(x, y, w, `<path d="${linse(-48, 78, 62, false)}${linse(48, 78, 62, false)}M-10,-6Q0,-14 10,-6M-87,-10L-118,-24M87,-10L118,-24" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`);
    const siegel = eck([[150, 238], [176, 226], [202, 238], [202, 264], [176, 276], [150, 264]], GRUEN, 4) + strich("M164,251l9,9l16,-18", 4);
    const br = gedreht(BX, BY, wack, brief(0, inh, kopfteil + siegel + (da && setz >= 1 ? kleinBrille(0, -186, -5) : "")));
    s += stelle({ ...p, ding: br }).svg + (da && setz < 1 ? kleinBrille(bw[0], bw[1], -30 * (1 - setz)) : "");
    let aus = kamera(...kam, s);
    /* Blick durch die Gläser: gleicher Brief, andere Lesart */
    const durch = lesen => { const alt_ = Q; const t = kamera(...kam, gedreht(BX, BY, wack, brief(0, strich("M-150,-94H150", 3) + zeilen(lesen), kopfteil))); return t; };
    if (f >= 68 && f < 132) { const an = haus(lin(f, 68, 16)), ab = lin(f, 118, 13) ** 2, y = mische(640, 520, an) + 90 * Math.sin((f - 84) * 0.09) * lin(f, 84, 10); aus += vorn("p110bl", mische(-1000, 960, an) + 2100 * ab, y + 60 - 200 * ab, -10 * (1 - an) + 16 * ab, false, ohne(0, 0, W, H, PAPIER) + durch((d, i) => gedreht(0, 0, 9 * Math.sin(f * 0.12 + i), FALSCH(i + (f > 104 ? 1 : 0))))); }
    if (f >= 134 && f < 204) { const an = haus(lin(f, 134, 14)), ab = lin(f, 186, 17) ** 2, y = 520 + 60 + 80 * Math.sin((f - 148) * 0.1) * lin(f, 148, 8) * (1 - lin(f, 176, 10)); aus += vorn("p110br", mische(-1000, 960, an) - 700 * ab, y + 900 * ab, -8 * (1 - an) - 10 * ab, true, ohne(0, 0, W, H, PAPIER) + durch(d => strich(d, 7))); }
    return aus + (f >= 222 ? schlag(f - 222, BX, BY - 200, 150, 6, Math.PI * 1.1, Math.PI * 1.9, 34, 6) : "");
  });
})();
/* ---- 1104 Teppich klopfen ------------------------------------------------ */
const p110klopf = (() => {
  const { mime, miene: gesicht } = GESICHT, B = 930, SX = 760, OBEN = 250, ZB = 116, ZH = 92, SP = 5, ZE = 5;
  const ZAHL = [[12, 40, 7, 31, 58], [12, 40, 9, 31, 66], [25, 18, 3, 74, 58], [25, 63, 3, 20, 58], [86, 63, 5, 20, 41]];
  /* doppelte Zahlen fallen, die 7 oben ist die richtige; [Zeile, Spalte, Schlag, Fallort, Drehung] */
  const HIEB = [62, 88, 112, 136, 158], FAELLT = [[1, 0, 0, -330, -200], [1, 1, 0, -90, 120], [3, 2, 1, 70, -160], [3, 0, 1, -260, 90], [1, 3, 2, 190, 220], [4, 1, 2, -30, -60], [3, 4, 3, 250, 150], [2, 4, 3, 150, -240], [4, 3, 3, -160, 40], [0, 2, 4, 0, 0]];
  const LB = SP * ZB, TL = SX - LB / 2, GR = [0, 2];
  const ziffer = (n, w = 5, farbe = INK) => { const D = { 0: "M-9,-10a9,9 0 0 1 18,0V10a9,9 0 0 1 -18,0Z", 1: "M-7,-11L3,-19V19", 2: "M-10,-9Q-9,-19 0,-19Q11,-19 10,-8Q9,0 -10,19H11", 3: "M-9,-15Q-4,-19 1,-19Q10,-18 9,-9Q8,-1 -2,-1Q10,-1 10,9Q9,19 -1,19Q-8,19 -11,13", 4: "M5,19V-19L-11,7H12", 5: "M9,-19H-7L-9,-2Q-4,-6 1,-6Q11,-5 10,7Q9,19 -1,19Q-8,19 -10,14", 6: "M7,-19Q-10,-10 -10,7Q-9,19 0,19Q10,18 10,7Q9,-3 0,-3Q-8,-3 -10,5", 7: "M-11,-19H11L-4,19", 8: "M0,-2Q-9,-3 -9,-11Q-8,-19 0,-19Q8,-19 9,-11Q9,-3 0,-2Q-11,-1 -11,9Q-10,19 0,19Q10,19 11,9Q11,-1 0,-2Z", 9: "M10,-5Q8,3 0,3Q-10,2 -10,-8Q-9,-19 0,-19Q10,-18 10,-6Q9,12 -6,19" }; const t = String(n); return t.split("").map((c, i) => bei((i - (t.length - 1) / 2) * 30, 0, strich(D[c], w, farbe))).join(""); };
  const M = mime("ruhig", [[20, 6, ["skeptisch", { bx: 0.9 }]], [46, 6, ["angst", { bx: 0.9, by: -0.4 }]], ...HIEB.flatMap(h => [[h - 1, 2, "kneift"], [h + 13, 5, ["angst", { bx: 0.8, by: -0.4 }]]]), [172, 5, ["staunt", { bx: 0.6, by: 1 }]], [214, 6, ["traurig", { bx: 0.9, by: 0.6 }]], [240, 6, ["verlegen", { bx: 0.2, by: 0.9 }]]], 3);
  return film("p110k", 268, function (f, R) {
    const kam = lauf(f, [[0, [SX - 20, 470, 2.3]], [18, [SX - 10, 500, 2.2]], [50, [900, 560, 1.02]], [150, [890, 565, 1.06]], [178, [1090, 660, 1.75]], [214, [1090, 640, 1.75]], [240, [900, 560, 1.04]], [262, [900, 560, 1.04]]]); sicht(kam[2]);
    let s = NATUR.wolke(1560, 230, 300, { form: 1, strich: 5 * Q }) + NATUR.wolke(250, 170, 210, { form: 0, strich: 5 * Q }) + steg(170, 1700, B - 34, B + 40, 40, 34);
    /* Klopfstange */
    for (const x of [SX - 390, SX + 390]) s += kiste(x - 12, OBEN - 40, 24, B - OBEN + 40, INK, 0) + kiste(x - 60, B - 12, 120, 16, INK, 0);
    /* Teppich: schwingt nach jedem Schlag nach links aus und beult sich */
    let schw = 0, beul = 0; for (const h of HIEB) { const n = f - h; if (n >= 0) { schw += feder(n, 20, 0.36, 9); if (n < 12) beul = Math.sin(Math.PI * n / 12); } }
    const wo = (u, v) => { const t = v / 640; return [TL + u - schw * t * t * 1.6 + beul * -16 * Math.sin(Math.PI * u / LB), OBEN + v - Math.abs(schw) * 0.1 * t]; }, LANG = 128 + ZE * ZH;
    const linie_ = (a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => wo(mische(a[0], b[0], i / n), mische(a[1], b[1], i / n)));
    let t = form(zieh([...linie_([0, 0], [LB, 0], 1), ...linie_([LB, 0], [LB, LANG]), ...linie_([LB, LANG], [0, LANG]), ...linie_([0, LANG], [0, 0])]) + "Z", WEISS, 5.5);
    const kopf_ = [...linie_([0, 0], [LB, 0], 1), ...linie_([LB, 0], [LB, 128], 3), ...linie_([LB, 128], [0, 128]), ...linie_([0, 128], [0, 0], 3)]; t += form(zieh(kopf_) + "Z", R, 5);
    let d = ""; for (let i = 1; i < ZE; i++) d += zieh(linie_([0, 128 + i * ZH], [LB, 128 + i * ZH])); for (let i = 1; i < SP; i++) d += zieh(linie_([i * ZB, 128], [i * ZB, LANG])); t += strich(d, 3);
    let fr = ""; for (let i = 0; i <= 24; i++) { const [x, y] = wo(8 + i * (LB - 16) / 24, LANG); fr += `M${r1(x)},${r1(y)}l${r1(-schw * 0.35)},26`; } t += strich(fr, 4);
    const fehlt = (z, sp) => { const e = FAELLT.find(q => q[0] === z && q[1] === sp); return e && f >= HIEB[e[2]] + 1; };
    ZAHL.forEach((zl, z) => zl.forEach((n, sp) => { const [x, y] = wo((sp + 0.5) * ZB, 128 + (z + 0.5) * ZH), gut = z === GR[0] && sp === GR[1]; if (fehlt(z, sp)) t += strich(`M${r1(x - 26)},${r1(y - 22)}h52v44h-52Z`, 2.6).replace('stroke-linejoin', 'stroke-dasharray="7 8" stroke-linejoin'); else t += bei(x, y, (gut ? kiste(-30, -30, 60, 60, GRUEN, 4) : "") + ziffer(n, 5.5)); }));
    const [gx, gy] = wo(LB / 2, 50); t += bei(gx, gy, gesicht(0, 0, 0.95, M(f), { w: 5, mund: 40, ab: 40, raster: "p110k" }));
    s += t + kiste(SX - 440, OBEN - 14, 880, 28, WEISS, 5.5) + ring(SX - 440, OBEN, 18, INK, 0) + ring(SX + 440, OBEN, 18, INK, 0);
    /* gefallene Zahlen */
    const FANG = 176; for (const [z, sp, h, dx, dr] of FAELLT) { const n = f - HIEB[h] - 1; if (n < 0) continue; const von = wo((sp + 0.5) * ZB, 128 + (z + 0.5) * ZH); if (z === GR[0]) continue; const zeit = 9 + (ZE - z) * 1.8, k = lin(n, 0, zeit), nach = n - zeit, hopp = nach > 0 && nach < 9 ? 26 * Math.sin(Math.PI * nach / 9) : 0; s += gedreht(von[0] + (SX + dx - von[0]) * lin(n, 0, zeit + 9), mische(von[1], B - 14 + (dx % 3) * 8, k * k) - hopp, dr * lin(n, 0, zeit + 9) * 0.5, ziffer(ZAHL[z][sp], 6.5)); }
    for (const h of HIEB) s += staub(f - h, SX + 210, 560, 1.3, 7, 20) + staub(f - h - 2, SX - 100, 700, 1, 5, 18) + schlag(f - h, SX + 200, 560, 40, 9);
    /* Figur mit Klopfer */
    const G = 5.2, start = { x: 1300, y: B + 14, g: G, blick: 270, wer: "zwei-knoten", saat: 5 }, p = spiel(f, start, [[24, "geh", 1210, { dauer: 22, arme: [null, { winkel: [30, 70], hand: "faust" }] }]]);
    Object.assign(p, miene(f, [[0, "ruhig", { seh: [0.6, 0] }], [48, "muehe", { seh: [0.5, 0] }], [FANG - 6, "staunt", { seh: [0.4, 0.8] }], [FANG + 26, "sorge", { seh: [0.6, -0.4] }], [FANG + 44, "ratlos", { seh: [0.4, 0.7] }], [244, "ratlos", { seh: [0, 0], augen: "punkt" }]]));
    /* Schwung: ausholen 13 Bilder vorher, Treffer auf den Schlag */
    let w = f < 46 ? 60 : 118, vorb = 0; if (f >= 40) { for (const h of HIEB) { const n = f - h; if (n >= -16 && n < 0) { w = n < -6 ? mische(60, 150, sanft((n + 16) / 10)) : mische(150, 26, Math.pow((n + 6) / 6, 2)); } else if (n >= 0 && n < 10) w = mische(26, 60, sanft(n / 10)); else if (n >= 10) w = 60; } if (f < HIEB[0] - 16) w = 60; vorb = (w - 60) / 90; }
    p.lehne = f > 46 && f < 170 ? -6 * vorb : 0;
    const schul = koerperpunkt(p, 0, 0, 56), HR = 29 * G, th = (200 + 0) * 0, hand = [schul[0] - HR * Math.sin(w * Math.PI / 180), schul[1] + HR * Math.cos(w * Math.PI / 180) * 0.9], kw = mische(-96, -20, lin(w, 26, 124));
    const weg7 = sanft(lin(f, 166, 12)), hu = koerperpunkt(p, 0, -5, 27); if (weg7 > 0) { hand[0] = mische(hand[0], hu[0], weg7); hand[1] = mische(hand[1], hu[1], weg7); }
    const klopfer = (() => { return gedreht(hand[0], hand[1], mische(kw + (w > 60 ? (w - 60) * 0.55 : 0), -258, weg7), strich("M0,26V-120", 13) + strich("M0,24V-118", 4, WEISS) + strich("M0,-120C-90,-150 -70,-250 0,-190C70,-250 90,-150 0,-120M0,-120C-50,-190 -40,-270 0,-270C40,-270 50,-190 0,-120M-52,-196Q0,-150 52,-196", 10)); })();
    /* die richtige Zahl fällt in die freie Hand */
    const n7 = f - HIEB[4] - 1, von7 = wo((GR[1] + 0.5) * ZB, 128 + 0.5 * ZH), FP = koerperpunkt(p, 6, 24, 37), fang = [FP[0] - 6, FP[1] - 36], halt = sanft(lin(f, HIEB[4] + 6, 9)), u7 = lin(n7, 0, FANG - HIEB[4] - 1);
    const zeig = sanft(lin(f, 206, 9)) * (1 - sanft(lin(f, 236, 9))), heb = [fang[0], fang[1] - 90 * zeig];
    const sieben = n7 >= 0 ? gedreht(mische(von7[0], heb[0], u7), mische(von7[1], heb[1], u7 * u7) - 170 * Math.sin(Math.PI * u7) * (1 - u7 * 0.3), 360 * u7 + (zeig ? -8 * zeig : 0), kiste(-30, -30, 60, 60, GRUEN, 4) + ziffer(7, 5.5)) : "";
    p.arme = [{ von: {}, nach: { zu: [FP[0], FP[1] - 90 * zeig], hand: "offen" }, t: halt }, { zu: hand, hand: "faust", haelt: false }];
    if (f < 46) p.arme[1] = { zu: hand, hand: "faust" };
    s += stelle({ ...p, [weg7 > 0.5 ? "hinten" : "ding"]: klopfer }).svg + sieben;
    return kamera(...kam, s);
  });
})();
/* ---- 1105 Sprung hinter dem Schmutz -------------------------------------- */
const p110sprung = (() => {
  const X0 = 270, X1 = 1650, Y0 = 130, Y1 = 850, AB = 12, BIS = 116, BR = 236;
  /* Weg des Abziehers: hinunter und hinauf in sechs Bahnen */
  const WEG = (() => { const p = []; for (let i = 0; i < 6; i++) { const x = X0 + 115 + i * 230; p.push(...(i % 2 ? [[x, Y1 - 20], [x, Y0 + 20]] : [[x, Y0 + 20], [x, Y1 - 20]])); } return p; })();
  const L = WEG.reduce((a, q, i) => (a.push(i ? a[i - 1] + Math.hypot(q[0] - WEG[i - 1][0], (q[1] - WEG[i - 1][1])) : 0), a), []), GANZ_ = L[L.length - 1];
  const ort = s => { let i = 1; while (i < L.length - 1 && s > L[i]) i++; return punkt(WEG[i - 1], WEG[i], klemme((s - L[i - 1]) / (L[i] - L[i - 1]))); };
  const RISS = [[1650, 250], [1560, 330], [1500, 318], [1420, 420], [1396, 452]], WEITER = [[1396, 452], [1330, 520], [1262, 500], [1180, 600], [1100, 590], [1010, 690], [930, 672], [830, 760], [770, 850]];
  const AESTE = [[[1500, 318], [1470, 240], [1488, 190]], [[1420, 420], [1470, 500], [1462, 560]], [[1560, 330], [1590, 420]]], AESTE2 = [[[1262, 500], [1230, 420], [1160, 380]], [[1180, 600], [1240, 680], [1236, 760]], [[1010, 690], [960, 590], [880, 560]], [[930, 672], [980, 770]]];
  const teilweg = (p, t) => { if (t <= 0) return ""; const l = p.reduce((a, q, i) => (a.push(i ? a[i - 1] + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), a), []), z = l[l.length - 1] * t, r = [p[0]]; for (let i = 1; i < p.length; i++) { if (l[i] <= z) r.push(p[i]); else { r.push(punkt(p[i - 1], p[i], (z - l[i - 1]) / (l[i] - l[i - 1]))); break; } } return zieh(r); };
  const FLECK = Array.from({ length: 46 }, (_, i) => [X0 + 30 + zufall(i * 7 + 1) * 1320, Y0 + 26 + zufall(i * 5 + 3) * 660, 5 + 13 * zufall(i * 3 + 2)]);
  const NEU = [[1610, 260], [1500, 330], [1600, 400], [1430, 420], [1540, 500], [1300, 500], [1420, 560], [1180, 560], [1290, 640], [1060, 640]];
  return film("p110s", 266, function (f, R) {
    const kam = f < 126 ? lauf(f, [[0, [960, 540, 0.96]], [26, [640, 500, 1.5]], [60, [900, 500, 1.4]], [104, [1240, 500, 1.4]], [126, [1130, 530, 1.12]]]) : lauf(f, [[126, [1130, 530, 1.12]], [148, [1400, 400, 2.1]], [172, [1360, 420, 2.05]], [194, [1080, 520, 1.12]], [240, [960, 540, 0.98]], [262, [960, 540, 0.98]]]); sicht(kam[2]);
    const s0 = GANZ_ * fahrt(f, AB, BIS - AB, 0.05), H0 = f < BIS ? ort(s0) : WEG[WEG.length - 1], weg_ = sanft(lin(f, BIS, 14));
    /* Zimmer hinter der Scheibe */
    let s = `<clipPath id="p110sg"><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}"/></clipPath><g clip-path="url(#p110sg)">` + ohne(X0, Y0, X1 - X0, Y1 - Y0, WEISS);
    s += kiste(330, 250, 210, 260, WEISS, 4) + strich("M360,470l50,-90l40,56l26,-34l34,68Z", 4) + ring(486, 312, 22, WEISS, 4) + strich("M960,130V210", 5) + form("M880,280Q884,210 960,206Q1036,210 1040,280Z", WEISS, 5) + kiste(1330, 470, 250, 400, WEISS, 5) + strich("M1330,600H1580M1330,730H1580", 5) + [1350, 1384, 1412, 1452].map((x, i) => kiste(x, 500 + i * 6, 26, 100 - i * 6, i % 2 ? WEISS : R, 4)).join("") + [1470, 1500, 1532].map(x => kiste(x, 636, 24, 94, WEISS, 4)).join("");
    /* Figur dahinter: folgt dem Abzieher, später dem Sprung */
    const G = 7.6, folg = klemme(H0[0] - 60, 420, 1420), xa = f < BIS ? 0 : 1, X = f < BIS ? mische(folg, 1160, lin(f, BIS - 26, 26) * 0.5) : mische(mische(1360, 1160, 0.5), 1130, weg_), geht_ = f > AB && f < BIS ? 3 * Math.abs(Math.sin(f * 0.3)) : 0, zurueck = f >= 196;
    const n2 = lin(f, 196, 38), hin = (() => { const z = NEU.length - 1, t = n2 * z, i = Math.min(Math.floor(t), z - 1); return punkt(NEU[i], NEU[i + 1], t - i); })();
    const X2 = zurueck ? mische(X, mische(1330, 960, sanft(lin(f, 214, 26))), sanft(lin(f, 192, 10))) : X;
    const p = { x: X2, y: 1190 - geht_, g: G, blick: 0, wer: "stirnband", lid: MENSCH.lid(f, 7), ...miene(f, [[0, "ruhig", { seh: [-0.5, -0.4] }], [BIS + 2, "froh", { seh: [0, 0], augen: "froh" }], [144, "ruhig", { seh: [0.9, -0.2] }], [150, "staunt", { seh: [0.9, -0.3] }], [166, "staunt", { seh: [0.7, 0] }], [176, "sorge", { seh: [-0.4, 0.6] }], [188, "ernst", { seh: [0, 0] }], [196, "muehe", { seh: [0.7, -0.2] }], [236, "ruhig", { seh: [-0.8, -0.6], mund: "staunen" }]]) };
    if (f < BIS) p.seh = [klemme((H0[0] - X2) / 300, -1, 1), klemme((H0[1] - 560) / 300, -1, 1)];
    const griff = [mische(X2 + 90, H0[0], 0.35), 640 + (H0[1] - 480) * 0.18];
    const ruhe = hueften(X2, p.y, G);
    if (f < BIS + 14) p.arme = [{ von: { zu: [griff[0] - 40, griff[1] + 90], hand: "faust" }, nach: ruhe[0], t: weg_ }, { von: { zu: griff, hand: "faust" }, nach: ruhe[1], t: weg_ }];
    else if (f < 160) { p.arme = ruhe; }
    const tipp = sanft(lin(f, 153, 9)), TP = [1390, 470]; if (f >= 153 && f < 196) { const z = sanft(lin(f, 170, 7)); p.arme = [ruhe[0], { von: ruhe[1], nach: { zu: [mische(TP[0], 1330, z), mische(TP[1], 560, z)], hand: "zeigen" }, t: tipp }]; }
    p.x = f >= 146 && f < 196 ? mische(X, 1210, sanft(lin(f, 146, 12))) : p.x; if (f >= 196) p.x = mische(1210, mische(1300, 960, sanft(lin(f, 214, 24))), sanft(lin(f, 192, 12)));
    if (zurueck) { const lappen = sanft(lin(f, 196, 6)) * (1 - sanft(lin(f, 234, 9))), hr = hueften(p.x, p.y, G); p.arme = [hr[0], { von: hr[1], nach: { zu: [klemme(hin[0], p.x - 100, p.x + 250), Math.max(hin[1], 520)], hand: "offen" }, t: lappen }]; }
    s += stelle(p).svg;
    /* Abzieher und Lappen */
    if (f < BIS + 14) { const runter = 700 * weg_ * weg_, auf = H0[1], w = Math.atan2(griff[0] - H0[0], griff[1] + 240 - auf) * -57; s += gedreht(H0[0], auf + runter, 0, `<path d="M0,20L${r1(griff[0] - H0[0])},${r1(griff[1] - auf + 60)}" stroke="${INK}" stroke-width="26"/><path d="M0,20L${r1(griff[0] - H0[0])},${r1(griff[1] - auf + 60)}" stroke="${GRUEN}" stroke-width="15"/>` + kiste(-BR / 2, -18, BR, 24, INK, 4) + kiste(-BR / 2 + 16, 4, BR - 32, 26, WEISS, 5)); s += form(`M${H0[0] - 90},${auf + 32 + runter}q10,26 22,0M${H0[0] + 30},${auf + 32 + runter}q12,34 26,0`, WEISS, 3); }
    if (zurueck && f < 244) s += gedreht(hin[0], hin[1] + (f > 234 ? (f - 234) * 60 : 0), 20 * Math.sin(f * 0.7), form("M-58,-30Q-20,-56 10,-38Q54,-50 60,-10Q74,30 34,44Q0,30 -30,48Q-72,36 -58,-30Z", WEISS, 5) + strich("M-30,-14Q0,0 26,-18M-24,20Q6,8 34,18", 3.5));
    /* Schmutz auf der Scheibe, vom Abzieher weggezogen */
    const maske = f < BIS + 1 ? `<mask id="p110sm" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><rect width="1920" height="1080" fill="#fff"/>${s0 > 1 ? `<path d="${teilweg([[WEG[0][0], Y0 - 20], ...WEG], (s0 + 40) / (GANZ_ + 40))}" fill="none" stroke="#000" stroke-width="${BR}" stroke-linejoin="round"/>` : ""}</mask>` : "";
    if (f < BIS) s += maske + `<g mask="url(#p110sm)">` + ohne(X0, Y0, X1 - X0, Y1 - Y0, WEISS) + matt(`M${X0},${Y0}H${X1}V${Y1}H${X0}Z`, R) + `<g transform="translate(3 3)">${matt(`M${X0},${Y0}H${X1}V${Y1}H${X0}Z`, R)}</g>` + FLECK.map(([x, y, r]) => ring(x, y, r, WEISS, 3)).join("") + `<g fill="none" stroke="${WEISS}" stroke-width="26" stroke-linecap="round"><circle cx="1130" cy="430" r="130"/><path d="M1085,390v20M1175,390v20M1075,480q55,50 110,0"/></g>` + "</g>";
    /* Sprung */
    const da = lin(f, 163, 3), wuchs = lin(f, 166, 10), knack = f >= 163 && f < 176 ? 3 * Math.sin(f * 2.7) : 0, sichtbar = f < BIS ? 1 : 1; let r = "";
    if (sichtbar) { r = teilweg(RISS, 1) + AESTE.map(a => teilweg(a, 1)).join("") + (wuchs > 0 ? teilweg(WEITER, wuchs) + AESTE2.map((a, i) => teilweg(a, lin(wuchs, 0.2 + i * 0.18, 0.3))).join("") : ""); }
    if (f < BIS) { s += `<mask id="p110sn" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><path d="${teilweg([[WEG[0][0], Y0 - 20], ...WEG], (s0 + 40) / (GANZ_ + 40))}" fill="none" stroke="#fff" stroke-width="${BR}" stroke-linejoin="round"/></mask><g mask="url(#p110sn)">${strich(r, 5)}</g>`; } else s += strich(r, 5.5);
    /* zum Schluss kommt der Schmutz wieder darüber */
    if (n2 > 0 && zurueck) { const d = teilweg(NEU, n2); s += `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="120" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${R}" stroke-width="120" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(3 3)"><path d="${d}" fill="none" stroke="${R}" stroke-width="116" stroke-linecap="round" stroke-linejoin="round"/></g>` + [[1560, 300], [1470, 440], [1360, 470], [1240, 580], [1330, 600]].map(([x, y], i) => n2 > 0.12 + i * 0.17 ? ring(x, y, 9 + 3 * (i % 3), WEISS, 3) : "").join(""); }
    /* Glanz */
    if (f > BIS + 4 && f < 144) { const t = lin(f, BIS + 4, 22), x = mische(X0 - 200, X1 + 100, t); s += `<path d="M${r1(x)},${Y1}L${r1(x + 250)},${Y0}M${r1(x + 70)},${Y1}L${r1(x + 320)},${Y0}" stroke="${INK}" stroke-width="4" stroke-dasharray="120 40 60 500" fill="none"/>`; }
    s += "</g>" + schlag(f - 163, 1396, 455, 26, 8);
    /* Rahmen und Fensterbank */
    const rahmen = `M${X0 - 56},${Y0 - 56}H${X1 + 56}V${Y1 + 50}H${X0 - 56}ZM${X0},${Y0}V${Y1}H${X1}V${Y0}Z`;
    s = bei(knack, 0, s) + `<path fill-rule="evenodd" d="${rahmen}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(6 * Q)}" stroke-linejoin="round"/>` + strich(`M${X0 - 56},${Y0 - 56}L${X0},${Y0}M${X1 + 56},${Y0 - 56}L${X1},${Y0}M${X0 - 56},${Y1 + 50}L${X0},${Y1}M${X1 + 56},${Y1 + 50}L${X1},${Y1}`, 4) + kiste(X0 - 100, Y1 + 50, X1 - X0 + 200, 40, WEISS, 6);
    s += kiste(330, Y1 - 60, 190, 110, INK, 5) + [370, 424, 478].map((x, i) => strich(`M${x},${Y1 - 60}v-54`, 5) + ring(x, Y1 - 128, 17, WEISS, 4.5) + ring(x, Y1 - 128, 5, INK, 0) + strich(`M${x},${Y1 - 78}q${i % 2 ? 24 : -24},-6 ${i % 2 ? 26 : -26},-24`, 4)).join("");
    return kamera(...kam, s);
  });
})();
/* ---- 1106 Schrank als Erbstück ------------------------------------------- */
const p110schrank = (() => {
  const { mime, miene: gesicht } = GESICHT, B = 912, G = 5, SX = 960, SB = 340, SH = 640, DOSE = [1590, 716], NAH1 = 128, NAH2 = 204;
  const brumm = (f, x, y, h, s, k = 1) => { let d = ""; for (let i = 0; i < 3; i++) if (ganz(Math.floor(f / 4) + i, 3) < 2) { const q = x + s * (26 + i * 26) * k, l = h * (1 - i * 0.2); d += `M${r1(q)},${r1(y - l / 2)}` + [0, 1, 2, 3].map(j => `q${r1((j % 2 ? -1 : 1) * 13 * k)},${r1(l / 8)} 0,${r1(l / 4)}`).join(""); } return strich(d, 5); };
  const weiss = (d, w = 4) => strich(d, w, WEISS);
  /* Schrank: Fußpunkt Mitte bei (0, 0); m Miene, licht: grünes Lämpchen */
  const schrank = (m, licht, schleife) => {
    const b = SB / 2; let s = [-1, 1].map(q => kiste(q * (b - 44) - 22, -34, 44, 34, INK, 4)).join("") + kiste(-b, -SH, SB, SH - 26, INK, 6) + form(`M${-b - 24},${-SH}h${SB + 48}l-16,-34h${-SB - 16}Z`, INK, 5);
    s += weiss(`M0,${-SH + 24}V-52M${-b + 24},${-SH + 214}H-22V-60H${-b + 24}ZM22,${-SH + 214}H${b - 24}V-60H22ZM${-b + 24},${-SH + 32}H-22V${-SH + 192}H${-b + 24}ZM22,${-SH + 32}H${b - 24}V${-SH + 192}H22Z`, 4) + weiss(`M${-b - 6},${-SH - 2}H${b + 6}`, 4);
    s += [-40, 40].map(x => ring(x, -318, 12, WEISS, 0)).join("") + ohne(-52, -282, 24, 40, WEISS) + form("M-44,-264a7,7 0 1 1 8,0l3,14h-14Z", INK, 0) + ring(b - 46, -96, 10, licht ? GRUEN : INK, 0) + `<circle cx="${b - 46}" cy="-96" r="12" fill="none" stroke="${WEISS}" stroke-width="3.5"/>`;
    if (m.da > 0) s += gesicht(0, -SH + 112, 1.72, { ...m, mb: 0, bl: 0 }, { ab: 48, w: 1 });
    if (schleife) s += ohne(-b - 4, -422, SB + 8, 34, WEISS) + strich(`M${-b - 3},-422H${b + 3}M${-b - 3},-388H${b + 3}`, 5) + form("M0,-404C-40,-470 -104,-470 -98,-420C-94,-380 -40,-388 0,-404Z") + form("M0,-404C40,-470 104,-470 98,-420C94,-380 40,-388 0,-404Z") + form("M-8,-398L-58,-316L-34,-322L-22,-300L6,-392Z") + form("M8,-398L58,-316L34,-322L22,-300L-6,-392Z") + kiste(-17, -424, 34, 38);
    return s;
  };
  const koffer = (x, y) => bei(x, y, strich("M-24,14V-2q0,-8 8,-8h32q8,0 8,8V14", 7) + kiste(-76, 12, 152, 104, WEISS, 5) + kiste(-76, 12, 26, 104, INK, 4) + kiste(50, 12, 26, 104, INK, 4) + kiste(-12, 6, 24, 18, WEISS, 4));
  const dose = k => kiste(-52 * k, -52 * k, 104 * k, 104 * k, WEISS, k > 1 ? 6 : 5) + ring(0, 0, 38 * k, WEISS, k > 1 ? 6 : 4);
  const stecker = k => form(`M${-46 * k},${-26 * k}H${14 * k}L${26 * k},${-14 * k}V${14 * k}L${14 * k},${26 * k}H${-46 * k}L${-66 * k},${11 * k}V${-11 * k}Z`, INK, 5) + strich(`M${-34 * k},${-17 * k}V${17 * k}M${-20 * k},${-17 * k}V${17 * k}M${-6 * k},${-17 * k}V${17 * k}`, 4, WEISS);
  const AUGE = mime(["ruhig", { auf: 0, da: 0 }], [[NAH1 + 32, 3, ["ruhig", { auf: 0, da: 1 }]], [NAH1 + 35, 5, ["skeptisch", { auf: 0.62, bx: 1, by: 0.75, mb: 0 }]], [NAH1 + 52, 14, ["skeptisch", { auf: 0.5, bx: 1, by: 0.9, mb: 0 }]], [NAH2 - 1, 0, ["skeptisch", { auf: 0.6, bx: 1, by: -0.2 }]], [230, 10, { auf: 0.34, bx: 0.4, by: 0 }], [250, 8, { auf: 0 }]], 40);
  return film("p110s", 272, function (f, R, S) {
    const m = AUGE(f);
    if (f >= NAH1 && f < NAH2) {
      /* Nahaufnahme: Schrankkante links, Stecker in der Dose, die Hand kommt von rechts */
      const n = f - NAH1, still = n >= 32 && n < 58, ruck = still ? 0 : 1.6 * Math.sin(f * 2.1), da = haus(lin(n, 2, 26)), zurueck = sanft(lin(n, 48, 24)), D = [1010, 640];
      let s = ohne(-40, -40, 566, 1200, INK) + weiss("M-20,86H440V760H-20M-20,860H440V1200", 6) + ring(388, 968, 24, still ? INK : GRUEN, 0) + `<circle cx="388" cy="968" r="28" fill="none" stroke="${WEISS}" stroke-width="6"/>`;
      s = bei(ruck, 0, s + gesicht(222, 330, 3.3, { ...m, mb: 0, bl: 0 }, { ab: 36, w: 1 }));
      s += bei(...D, dose(2.5));
      const welle = still ? 0 : 7 * Math.sin(f * 1.9);
      const kab = kurve([[540, 900], [640, 960 + welle], [760, 900 - welle], [800, 740 + welle], [D[0] - 150, D[1] + 2]]); s += strich(kab, 26) + strich(`M526,866h26v70h-26Z`, 10) + bei(D[0] + 4, D[1] + (still ? 0 : ruck * 0.7), stecker(2.3));
      if (!still) s += brumm(f, 556, 420, 260, 1, 1.4);
      const zit = still ? 2.2 * Math.sin(f * 2.6) : 0, hx = mische(mische(2080, 1150, da), 1790, zurueck) + zit, hy = mische(mische(1000, 612, da), 660, zurueck), griff = grosshand(S, "a", { haltung: handMischen("offen", "greift", 0.62), ansicht: "seite", g: 0.98, dreh: -80, an: "zeigefinger", links: true, strich: 6.5, arm: 1500 }), offen = grosshand(S, "b", { haltung: "offen", ansicht: "ruecken", g: 0.98, dreh: -62, an: "mitte", links: true, strich: 6.5, arm: 1500 });
      return s + (zurueck < 0.12 ? bei(hx, hy, griff.ganz) : bei(hx + 170, hy + 60, offen.ganz));
    }
    const b = f >= NAH2 ? f - NAH2 : 0, kam = f < NAH1 ? lauf(f, [[0, [900, 560, 1.12]], [30, [900, 560, 1.12]], [92, [1060, 580, 1.2]], [NAH1, [1230, 590, 1.32]]]) : zoomt(haus(lin(b, 0, 40)), [1150, 560, 1.4], [1080, 560, 1.24]); sicht(kam[2]);
    let s = NATUR.platte(300, 1720, B, { strich: 5 * Q, tiefe: 60 }) + bei(...DOSE, dose(1));
    const zit = 1.5 * Math.sin(f * 2.3), klopf = f >= NAH2 ? [222, 236].map(t => feder(f - t, 2, 0.9, 4)).reduce((a, q) => a + q, 0) : 0, ruettel = f > 58 && f < 80 ? 0.7 * Math.sin((f - 58) * 1.4) * Math.sin(Math.PI * lin(f, 58, 22)) : 0;
    s += strich(kurve([[SX + SB / 2 - 6, B - 46], [1200, B - 6], [1320, B + 4], [1440, B - 20], [1490, B - 120], [DOSE[0] - 60, DOSE[1]]]), 11) + bei(DOSE[0] + 4, DOSE[1], stecker(0.92));
    s += gedreht(SX + zit * 0.7, B, ruettel + klopf * 0.1, schrank(m, true, true));
    s += brumm(f, SX - SB / 2 - 12, B - 470, 150, -1) + (f < 40 || f > 92 && f < NAH1 ? brumm(f, SX + SB / 2 + 12, B - 470, 150, 1) : "");
    /* wer vererbt: ein Klaps, dann schnell fort */
    if (f < 104) {
      const T = { winkel: [-14, 4], quer: [34, -20], hand: "faust" }, an = [SX - SB / 2 + 6, B - 318 + 10 * Math.max(0, Math.sin(f * 0.62)) * (f < 20 ? 1 : 0)];
      const p = spiel(f, { x: 668, y: B, g: G, blick: 62, wer: "walrossbart+strohhut", saat: 3, arme: [T, { zu: an, hand: "offen", lage: "vorn" }], ...miene(f, [[0, "froh"], [40, "ruhig"]]) }, [[24, 9, { arme: [T, {}] }], [30, 10, { blick: 270 }], [42, "geh", -330, { dauer: 58, arme: [T, null] }]]);
      const k = q => { const h = stelle({ ...q, ding: "@@" }).haende[0]; return koffer(h[0], h[1] + 4); }; s += stelle({ ...p, [p.blick > 180 ? "hinten" : "ding"]: k(p) }).svg;
    }
    /* wer erbt */
    const E = { x: 1290, y: B, g: G, blick: 290, wer: "pferdeschwanz", saat: 5 }, knauf = [SX + 48, B - 318], zieh_ = f > 58 && f < 80 ? 8 * Math.max(0, Math.sin((f - 58) * 0.85)) : 0;
    let p;
    if (f < NAH1) p = { ...spiel(f, { ...E, arme: [{ winkel: [26, 110], hand: "offen" }, { winkel: [30, 108], hand: "offen" }] }, [[26, 9, { arme: HAENGT }], [30, "geh", 1186, { dauer: 18 }], [49, 9, { arme: [{ zu: knauf, hand: "faust" }, { zu: [knauf[0] + 4, knauf[1] + 16], hand: "faust" }] }], [58, 5, { lehne: -9 }], [78, 8, { lehne: 0, arme: HAENGT }], [84, 9, { blick: 20, arme: ZUCKT }], [100, 9, { blick: 90, arme: HAENGT }], [106, "geh", 1420, { dauer: 24 }]]), ...miene(f, [[0, "froh"], [48, "ruhig"], [58, "muehe"], [82, "ratlos"], [99, "staunt", { seh: [0.4, 0.8] }]]) };
    else { const auf = [222, 236].reduce((a, t) => a + Math.sin(Math.PI * lin(f, t - 8, 14)), 0), z = [SX + SB / 2 - 4 + 40 * auf, B - 330 - 26 * auf]; p = { ...spiel(f, { ...E, x: 1262, blick: 286, arme: [{ winkel: [70, 60], hand: "offen" }, { winkel: [70, 60], hand: "offen" }], lehne: -7 }, [[NAH2 + 4, 10, { lehne: 0, arme: [{ zu: z, hand: "offen" }, {}] }], [250, 9, { blick: 330 }]]), ...miene(f, [[0, "sorge", { seh: [-0.3, 0] }], [226, "ruhig", { mund: "welle", seh: [-0.4, 0] }], [252, "ruhig", { mund: "gepresst", brauen: "hoch" }]]) }; if (f > NAH2 + 14) p.arme = [{ zu: z, hand: "offen" }, {}]; }
    if (zieh_ && p.arme[0].zu) p.arme = p.arme.map(a => ({ ...a }));
    s += stelle(p).svg;
    return kamera(...kam, s);
  });
})();
/* ---- 1107 Dampfmaschine im Neubau ---------------------------------------- */
const p110dampf = (() => {
  const { mime, miene: gesicht } = GESICHT, B = 900, MX = 960, SITZ = 806, LEHNE = 600, TAKT = 26, AN = 96, G = 4.5;
  const M = mime(["muede", { auf: 0.3 }], [[AN, 3, "staunt"], [AN + 14, 6, ["skeptisch", { bx: -0.9 }]], [AN + 28, 6, ["skeptisch", { bx: 0.9 }]], [AN + 44, 8, "selig"], [AN + 96, 6, ["froh", { bx: -0.8 }]], [AN + 120, 6, ["froh", { bx: 0.8 }]], [AN + 142, 8, "selig"]], 6);
  /* halbes Sofa, linke Hälfte in eigenen Maßen: rechts liegt die Aussparung für das Schwungrad und den Kessel */
  const halb = R => {
    let s = form(`M190,${B - 24}V${LEHNE + 30}q0,-30 30,-30H640q30,0 30,30V${B - 24}Z`, WEISS, 5.5) + strich(`M430,${LEHNE + 4}V${SITZ}`, 4);
    s += kiste(200, SITZ, 470, 40, WEISS, 5.5) + strich(`M430,${SITZ}v40`, 4) + kiste(200, SITZ + 40, 470, 30, WEISS, 5.5) + form(`M128,${B - 24}V740q0,-34 40,-34t40,34V${B - 24}Z`, WEISS, 5.5) + strich(`M150,740q0,-14 18,-14t18,14`, 3.5);
    return s + kiste(150, B - 26, 26, 26, INK, 0) + kiste(620, B - 26, 26, 26, INK, 0);
  };
  const seite = (svg, l) => l ? svg : `<g transform="translate(${2 * MX} 0) scale(-1 1)">${svg}</g>`;
  const maschine = (f, R, m, hub) => {
    const w = f * PI2 / TAKT, rx = MX + 104, ry = 560, rr = 150, kx = rx + 62 * Math.cos(w), ky = ry + 62 * Math.sin(w); let s = "";
    /* Schornstein geht durch die Decke, der Putz ist sauber ausgeschnitten */
    s += kiste(MX - 162, 40, 48, 320, INK, 5) + kiste(MX - 172, 210, 68, 22, WEISS, 5) + kiste(MX - 196, 84, 116, 26, WEISS, 5) + form(`M${MX - 214},384L${MX - 172},330h68L${MX - 62},384Z`, WEISS, 5);
    s += kiste(MX - 250, 400, 224, B - 430, INK, 5) + kiste(MX - 268, 382, 260, 30, WEISS, 5) + [470, 720, 800].map(y => `<path d="M${MX - 246},${y}H${MX - 30}" stroke="${WEISS}" stroke-width="${r1(3.5 * Q)}" stroke-dasharray="2 18" stroke-linecap="round"/>`).join("");
    s += kiste(MX - 212, 500, 148, 190, WEISS, 5) + gesicht(MX - 138, 566, 1.05, m, { w: 5, ab: 33, mund: 58, raster: "p110d" });
    s += kiste(MX - 200, 752, 124, 96, WEISS, 5) + [0, 1, 2, 3].map(i => kiste(MX - 188 + i * 28, 766, 14, 68, INK, 0)).join("");
    /* Kolben, Pleuel, Schwungrad */
    const kol = MX - 6 + 24 * Math.cos(w);
    s += kiste(MX - 34, 398, 84, 60, WEISS, 5) + strich(`M${MX - 34},428h-26`, 10) + strich(`M${MX + 8},458V${r1(486 + 26 * Math.sin(w))}`, 14);
    s += ring(rx, ry, rr, WEISS, 6) + ring(rx, ry, rr - 30, PAPIER, 5) + Array.from({ length: 6 }, (_, i) => strich(`M${rx},${ry}L${r1(rx + (rr - 30) * Math.cos(w + i * PI2 / 6))},${r1(ry + (rr - 30) * Math.sin(w + i * PI2 / 6))}`, 10)).join("") + ring(rx, ry, 30, INK, 0);
    s += strich(`M${MX + 8},${r1(486 + 26 * Math.sin(w))}L${r1(kx)},${r1(ky)}`, 16) + strich(`M${MX + 8},${r1(486 + 26 * Math.sin(w))}L${r1(kx)},${r1(ky)}`, 6, WEISS) + ring(kx, ky, 13, GRUEN, 5) + ring(MX + 8, 486 + 26 * Math.sin(w), 9, WEISS, 5);
    return s + kiste(MX - 280, B - 36, 560, 36, INK, 5) + kiste(MX + 80, ry + rr + 6, 48, B - 42 - ry - rr, WEISS, 5) + ring(MX + 40, 360, 34, WEISS, 5) + strich(`M${MX + 40},360l${r1(22 * Math.cos(-2.2 + 0.7 * hub))},${r1(22 * Math.sin(-2.2 + 0.7 * hub))}`, 5) + strich(`M${MX + 40},394v8`, 8);
  };
  const tasse = (x, y, w = 0) => gedreht(x, y, w, form("M-19,-34H19Q20,0 0,0Q-20,0 -19,-34Z", WEISS, 4.5) + strich("M19,-28q16,0 12,12q-4,8 -16,6", 4));
  return film("p110d", 270, function (f, R) {
    const kam = lauf(f, [[0, [MX - 40, 560, 2.15]], [22, [MX - 30, 560, 2.05]], [56, [MX, 545, 0.92]], [106, [MX, 545, 0.92]], [160, [MX, 570, 1.12]], [200, [MX, 600, 1.38]], [236, [MX, 545, 1]], [262, [MX, 545, 1]]]); sicht(kam[2]);
    const t = ganz(f, TAKT), stoss = t < 5 ? Math.sin(Math.PI * t / 5) : 0, hub = Math.max(0, 1 - t / 12), an = f >= AN ? 1 : 0, zitter = 7 * stoss;
    /* Neubau: glatte Wände, Fensterband, Kabel ohne Lampe */
    let s = kiste(-160, 96, 2240, B - 96 + 60, WEISS, 6) + kiste(-160, 56, 2240, 40, WEISS, 6) + ohne(MX - 170, 58, 64, 36, INK);
    s += kiste(250, 190, 400, 260, WEISS, 5) + `<clipPath id="p110df"><rect x="252" y="192" width="396" height="256"/></clipPath><g clip-path="url(#p110df)">` + matt("M250,190h400v260h-400Z", R) + kiste(300, 320, 120, 200, WEISS, 4) + kiste(440, 270, 90, 200, WEISS, 4) + strich("M560,460V230H500M560,230H640M560,230l-30,-24M548,460l24,-30l-24,-30l24,-30l-24,-30l24,-30", 4) + "</g>" + strich("M450,190V450", 5);
    s += gedreht(1460, 190, 3.2 * Math.sin(f * 0.24) * (stoss + 0.4), kiste(-120, 20, 240, 170, WEISS, 5) + strich("M0,0L-60,20M0,0L60,20", 3.5) + kiste(-96, 44, 192, 122, R, 4) + strich("M-60,140q20,-70 60,-20t60,-30", 5)) + ring(1460, 190, 6, INK, 0);
    s += strich(`M1230,96v110`, 4) + form("M1196,206h68l14,44h-96Z", WEISS, 4.5);
    s += kiste(-160, B, 2240, 24, WEISS, 5) + strich([160, 480, 800, 1120, 1440, 1760].map(x => `M${x},${B + 24}l${(x - MX) * 0.12},110`).join(""), 3);
    /* Dampf aus dem Ventil am Schwungrad, jeder Takt ein Ballen */
    let dampf = ""; for (let i = 0; i < 4; i++) { const n = t + i * TAKT, T = f - n; if (T < -80 || n > 74) continue; const u = n / 74, r = (18 + 46 * u) * Math.min(1, n / 6) * (1 - Math.max(0, (u - 0.72) / 0.28)); if (r > 2) dampf += rundform([0, 1, 2, 3, 4, 5, 6].map(k => { const a = k * PI2 / 7 + i; return [MX + 104 + 90 * u + (r * (1.15 + 0.16 * Math.sin(k * 2.4 + T))) * Math.cos(a), 330 - 190 * u + r * Math.sin(a)]; }), WEISS, 4.5); }
    s += bei(zitter * 0.4, 0, maschine(f, R, M(f), hub)) + `<clipPath id="p110dd"><rect x="-60" y="99" width="2040" height="900"/></clipPath><g clip-path="url(#p110dd)">${dampf}</g>`;
    /* Sofahälften kommen von beiden Seiten und passen genau */
    const zu = f < 42 ? 0 : Math.pow(lin(f, 42, AN - 42), 1.15), dx = -900 * (1 - zu) + (f >= AN ? -feder(f - AN, 14, 0.8, 5) : 0), wackel = f > AN + 20 ? zitter : 0, rueck = 10;
    const passt = halb(R);
    for (const l of [true, false]) s += bei((l ? 1 : -1) * (dx + rueck), -wackel, seite(passt, l));
    if (f >= AN) s += staub(f - AN, MX - 290, B - 6, 1.1, 6, 18) + staub(f - AN, MX + 290, B - 6, 1.1, 6, 18) + schlag(f - AN, MX - 292, 540, 20, 5, Math.PI * 1.1, Math.PI * 1.7, 34) + schlag(f - AN, MX + 292, 540, 20, 5, Math.PI * 1.3, Math.PI * 1.9, 34);
    /* Figuren: schieben, setzen sich, heben die Tasse im Takt */
    [["lang-mittelscheitel", true, 4], ["halbglatze", false, 9]].forEach(([wer, l, saat]) => {
      const sg = l ? 1 : -1, kante = l ? 128 + dx + rueck : 2 * MX - 128 - dx - rueck, X = kante - sg * 100, setz = sanft(lin(f, AN + 26, 20)), hin = lin(f, AN + 8, 18), SX_ = l ? 430 : 2 * MX - 430;
      const hand = [[kante + sg * 6, 720], [kante + sg * 14, 780]];
      if (f < AN + 8) {
        const lang = Math.abs(900), n = Math.round(lang / (20 * G)) + 1, von = l ? 128 - 900 + rueck - 100 : 2 * MX - (128 - 900 + rueck - 100), bis = l ? 128 + rueck - 100 : 2 * MX - (128 + rueck - 100); const gg = MENSCH.gang(f, { von, bis, y: B + 8, ab: 42, g: G, schritt: 20, takt: (AN - 42) / n, blick: l ? 90 : 270 });
        const p = { ...gg, x: f < 42 || f >= AN ? X : gg.x, y: B + 8, g: G, wer, blick: l ? 90 : 270, lehne: f < AN ? 17 : 8, lid: MENSCH.lid(f, saat), ...MIENE.muehe, seh: [0.5, 0.2], arme: hand.map(q => ({ zu: q, hand: "offen" })) }; if (f >= 42 && f < AN) p.x = gg.x; s += stelle(p).svg; return;
      }
      /* über die Vorderkante auf das Polster */
      const u = lin(f, AN + 8, 26), g0 = MENSCH.gang(f, { von: X, bis: SX_, y: B + 34, ab: AN + 8, g: G, schritt: 22, takt: 26 / (Math.round(Math.abs(SX_ - X) / (22 * G)) + 1), blick: l ? 90 : 270 });
      if (u < 1) { s += stelle({ ...g0, y: B + 34, g: G, wer, blick: l ? 90 : 270, lid: MENSCH.lid(f, saat), ...MIENE.ruhig, seh: [0.4, 0] }).svg; return; }
      const v = sanft(lin(f, AN + 34, 14)), dreh_ = l ? mische(90, 14, v) : mische(270, 346, v), hoch = SITZ + 4 - wackel, tz = sanft(lin(f, AN + 54, 10));
      const steht = B + 34 - 26 * G, sy = mische(steht, hoch, v), trink = f > 172 && f < 186 || f > 224 && f < 238 ? 1 : 0, tr = f > 172 && f < 200 ? haus(lin(f, 172, 8)) * (1 - sanft(lin(f, 190, 8))) : f > 222 ? haus(lin(f, 222, 8)) * (1 - sanft(lin(f, 240, 8))) : 0;
      const p = { x: SX_, y: mische(B + 34, B + 30, v), g: G, wer, blick: dreh_, sitz: [SX_, sy], beine: [-1, 1].map(q => ({ fuss: [SX_ + q * 8 * G, B + 30] })), lid: MENSCH.lid(f, saat), ...miene(f, [[0, "froh", { seh: [0, 0] }], [AN + 44, "ruhig", { seh: [0.7, -0.1] }], [172, "ruhig", { seh: [0.2, 0.3] }], [200, "froh", { seh: [0.8, 0], augen: "punkt" }], [236, "froh"]]) };
      const inn = l ? 1 : 0, T = [SX_ + sg * 62, 726 - 16 * hub * tz - 40 * tr], T2 = [mische(T[0], SX_ + sg * 26, tr), T[1]];
      p.arme = [0, 1].map(i => i === inn ? { von: {}, nach: { zu: [T2[0] + sg * 14, T2[1] - 8], hand: "faust" }, t: tz } : { von: {}, nach: { zu: [SX_ - sg * 58, 764 - wackel], hand: "offen" }, t: tz });
      s += stelle({ ...p, ding: tz > 0.5 ? tasse(T2[0], T2[1] + 10, -sg * 14 * tr) : "" }).svg;
    });
    return kamera(...kam, s);
  });
})();
/* ---- 1108 Ziffer in Stein ------------------------------------------------ */
const p110stein = (() => {
  const B = 960, TX = 960, G = 4.4, ETAGE = 566, KLETT = [66, 104], SCHL = [128, 138, 148, 160, 170], WEG_ = 190;
  /* Tafel aus Stein: 13, die Drei wird zur Acht. Ziffern als dicke Rillen */
  const EINS = "M700,300L770,240V560", DREI = "M1010,262Q1060,236 1108,240Q1196,250 1192,320Q1186,388 1096,392Q1206,396 1206,474Q1204,556 1106,562Q1050,562 1004,536", LINKS = [[1108, 240], [1040, 246], [1016, 290], [1022, 350], [1096, 392], [1024, 420], [1000, 480], [1024, 540], [1106, 562]];
  const rille = (d, w = 46) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="butt" stroke-linejoin="round"/>`;
  const KLINGEN = [0, 2, 4, 6, 8];
  const brocken = (n, x, y, m) => { if (n < 0 || n > 34) return ""; let s = ""; for (let i = 0; i < m; i++) { const a = zufall(i * 7 + x) - 0.5, v = -7 - 8 * zufall(i * 3 + y), px = x + a * 15 * n, py = y + v * n + 0.95 * n * n, r = 9 + 11 * zufall(i + x + 2); if (py < B - 6) s += gedreht(px, py, n * 14 * a + i * 40, eck([[-r, -r * 0.6], [r * 0.4, -r], [r, r * 0.3], [-r * 0.3, r]], WEISS, 3.5)); } return s; };
  const HOCH = [500, 1420], LX_ = 1500;
  const geruest = f => {
    /* vier Teile rasten nacheinander ein */
    const t = i => haus(lin(f, 24 + i * 9, 10)), s = []; let a = "";
    const st = (x, u) => kiste(x - 8, mische(B + 60, 170, u), 16, B - 170, INK, 0);
    a += st(HOCH[0], t(0)) + st(HOCH[1], t(0)) + st(TX, t(1)).replace(INK, INK);
    a += t(1) > 0 ? strich(`M${HOCH[0]},${B - 40}L${mische(HOCH[0], TX, t(1))},${mische(B - 40, ETAGE + 60, t(1))}M${HOCH[1]},${B - 40}L${mische(HOCH[1], TX, t(1))},${mische(B - 40, ETAGE + 60, t(1))}`, 8) : "";
    return a;
  };
  return film("p110t", 270, function (f, R) {
    const kam = lauf(f, [[0, [TX + 60, 470, 1.25]], [20, [TX + 40, 480, 1.2]], [52, [TX, 560, 0.94]], [104, [TX, 545, 0.96]], [124, [1110, 420, 2.1]], [172, [1090, 420, 2.2]], [204, [TX + 40, 545, 0.95]], [262, [TX + 40, 545, 0.95]]]); sicht(kam[2]);
    let s = NATUR.wolke(200, 210, 260, { form: 0, strich: 5 * Q }) + NATUR.wolke(1740, 150, 300, { form: 2, strich: 5 * Q }) + steg(130, 1830, B - 30, B + 30, 40, 30);
    /* Tafel mit Sockel und Dach wie ein Denkmal */
    s += kiste(560, 730, 800, B - 730, WEISS, 6) + strich(`M560,810H1360M760,730V810M1100,730V810M640,810V${B}M930,810V${B}M1230,810V${B}`, 3.5) + kiste(600, 190, 720, 540, WEISS, 6) + matt("M600,190h720v540h-720Z", R) + strich("M600,190h720v540h-720Z", 6) + eck([[570, 190], [1350, 190], [960, 60]], WEISS, 6) + ring(960, 140, 26, WEISS, 5) + kiste(642, 220, 636, 470, WEISS, 5) + rille(EINS) + rille("M690,560H850");
    const taste = SCHL.filter(q => f >= q).length, neu = taste >= 5 ? LINKS : LINKS.slice(0, [0, 3, 5, 7, 8, 9][taste]);
    s += rille(DREI) + (neu.length > 1 ? rille(kurve(neu)) : "");
    s += [[618, 240], [1300, 240], [618, 700], [1300, 700]].map(([x, y]) => ring(x, y, 8, INK, 0)).join("");
    s += geruest(f);
    const boden = haus(lin(f, 44, 10)); if (boden > 0) s += kiste(mische(TX, HOCH[0] - 40, boden), ETAGE + 60, (HOCH[1] - HOCH[0] + 80) * boden, 24, WEISS, 5);
    /* Leiter am rechten Rand */
    const lt = haus(lin(f, 52, 11)), LX = LX_; if (lt > 0) s += bei(0, (1 - lt) * 700, strich(`M${LX - 58},${B + 10}V${ETAGE - 60}M${LX + 58},${B + 10}V${ETAGE - 60}` + Array.from({ length: 8 }, (_, i) => `M${LX - 58},${B - 20 - i * 53}h116`).join(""), 8)) + kiste(HOCH[1] + 40, ETAGE + 60, 60 * boden, 24, WEISS, 5);
    for (const [ab, x] of [[34, HOCH[0]], [34, HOCH[1]], [43, TX], [62, LX]]) s += staub(f - ab, x, B, 0.6, 4, 14);
    /* Figur steigt hinauf, geht zur Ziffer, setzt den Meißel an */
    const E = ETAGE + 60, ZX = 1230; let p;
    if (f < KLETT[1]) { const u = lin(f, KLETT[0], KLETT[1] - KLETT[0]); if (f < KLETT[0]) p = f < 58 ? { ...MENSCH.gang(f, { von: 1960, bis: LX, y: B + 14, ab: 18, g: G, schritt: 22, takt: 6.4, blick: 270 }), y: B + 14, blick: 270 } : (() => { const q = spiel(f, { x: LX, y: B + 10, g: G, blick: 270 }, [[56, 9, { blick: 180 }]]), t = sanft(lin(f, 56, 10)); return { ...q, arme: [0, 1].map(j => ({ von: {}, nach: griffL(0, j), t })) }; })(); else { const n = 6, k = u * n, i = Math.floor(k), r = weichK(k - i), y = mische(B + 10, E, (i + r) / n), sp = j => y - (j ? 62 : 74) * G; p = { x: LX, y, blick: 180, arme: [0, 1].map(j => griffL(u, j)), beine: [0, 1].map(j => ({ fuss: [LX + (j ? 26 : -26), y - ((i + j) % 2 ? 0 : 1) * 46 * (1 - r) - ((i + j) % 2 ? 46 * r : 0) + 24] })) }; } }
    else p = spiel(f, { x: LX, y: E, g: G, blick: 180, saat: 5 }, [[KLETT[1] - 1, 7, { blick: 270 }], [KLETT[1] + 6, "geh", ZX, { dauer: 13 }]]);
    if (f >= KLETT[1] && f < KLETT[1] + 7) p.arme = [0, 1].map(j => ({ von: griffL(0.999, j), nach: {}, t: sanft(lin(f, KLETT[1], 7)) }));
    Object.assign(p, { g: G, wer: "bauhelm", lid: MENSCH.lid(f, 5) }, miene(f, [[0, "ruhig", { seh: [0.4, -0.3] }], [KLETT[1], "ernst", { seh: [0.5, 0.2] }], [SCHL[4] + 6, "froh", { seh: [0.5, 0] }], [WEG_ + 14, "froh", { seh: [0, 0] }], [WEG_ + 34, "staunt", { seh: [-0.4, 0.9] }], [WEG_ + 52, "ratlos", { seh: [-0.3, 0.9] }]]));
    let ding = "", vorn = ""; const brille = f >= KLETT[0] - 60;
    if (f >= 120 && f < WEG_) {
      const i = Math.min(taste, 4), Z = LINKS[KLINGEN[i]], letzt = taste ? SCHL[taste - 1] : -99, naechst = SCHL[taste] ?? 999, u = naechst < 999 ? klemme(1 - (naechst - f) / 7) : 0, ruht = sanft(lin(f, SCHL[4] + 4, 8)), an = sanft(lin(f, 118, 8));
      const spitz = f < SCHL[4] + 3 ? punkt(LINKS[KLINGEN[Math.max(0, i - 1)]], Z, sanft(lin(f, letzt + 2, 5))) : Z, M_ = [Math.max(spitz[0] + 66, 1120), Math.max(spitz[1] - 18, 330)], ham = u > 0 ? mische(62, 0, u * u) : mische(0, 62, sanft(lin(f, letzt, 8)));
      const HH = [M_[0] + 118, M_[1] + 34], HI = koerperpunkt(p, 0, 20, 34), ha = punkt(HI, M_, an * (1 - ruht)), hb = punkt([HI[0] + 30, HI[1] + 8], HH, an * (1 - ruht));
      p.arme = [{ zu: hb, hand: "faust" }, { zu: ha, hand: "faust" }];
      ding = gedreht(ha[0], ha[1], ruht * 60, strich(`M${r1((spitz[0] - M_[0]) * 0.96)},${r1((spitz[1] - M_[1]) * 0.96)}L44,-8`, 16) + strich(`M${r1((spitz[0] - M_[0]) * 0.75)},${r1((spitz[1] - M_[1]) * 0.75)}L36,-6`, 6, GRUEN)) + gedreht(hb[0], hb[1], ham * (1 - ruht), strich("M20,4L-58,-34", 11) + gedreht(-62, -36, 24, kiste(-16, -36, 32, 72, INK, 4)));
      if (letzt > 0) s += "";
    }
    /* Schutzbrille */
    const sitzt = q => { const [kx, ky] = q.kopf, st = Math.sin(p.blick * Math.PI / 180), vor = Math.cos(p.blick * Math.PI / 180); if (vor < -0.5) return strich(`M${r1(kx - 15 * G)},${r1(ky - 1 * G)}Q${r1(kx)},${r1(ky + 3 * G)} ${r1(kx + 15 * G)},${r1(ky - 1 * G)}`, 7); const mx = kx + 9.5 * G * st, b = mische(23, 13, Math.abs(st)) * G; return gedreht(0, 0, 0, strich(`M${r1(mx - st * b * 0.4)},${r1(ky)}L${r1(kx - st * 14.6 * G)},${r1(ky - 1.5 * G)}`, 7)) + `<rect x="${r1(mx - b / 2)}" y="${r1(ky - 5.4 * G)}" width="${r1(b)}" height="${r1(9.6 * G)}" rx="${r1(3.4 * G)}" fill="${WEISS}" fill-opacity=".001" stroke="${INK}" stroke-width="${r1(8 * Q)}"/>`; };
    if (f >= WEG_) { const t = sanft(lin(f, WEG_ + 20, 10)), nach = spiel(f, { x: ZX, y: E, g: G, blick: 270 }, [[WEG_, 6, { blick: 90 }], [WEG_ + 6, "geh", 1352, { dauer: 12 }], [WEG_ + 18, 10, { blick: 330 }]]), runter = sanft(lin(f, WEG_ + 46, 10)); Object.assign(p, { x: nach.x, blick: nach.blick, beine: nach.beine, wer: "bauhelm" }); const hh = hueften(nach.x, E, G); p.arme = [0, 1].map(i => ({ von: {}, nach: i ? { von: hh[1], nach: {}, t: runter } : { von: hh[0], nach: {}, t: runter }, t: 1 })).map((a, i) => t < 1 ? { von: {}, nach: hh[i], t } : a.nach); p.kruemme = 14 * runter; p.kopf = { neig: 0, dy: 3 * runter }; }
    { const q = stelle({ ...p, ding: "@@" }); if (f >= 16) s += stelle({ ...p, ding, vorn: sitzt(q) }).svg; }
    SCHL.forEach((h, i) => { const Z = LINKS[KLINGEN[i]]; s += brocken(f - h, Z[0], Z[1], 6) + schlag(f - h, Z[0], Z[1], 30, 6, Math.PI * 0.7, Math.PI * 1.7, 26); });
    /* unten kommt schon die nächste Erhöhung */
    if (f > WEG_ + 4) { const q = spiel(f, { x: 60, y: B + 16, g: G, blick: 90, saat: 8 }, [[WEG_ + 4, "geh", 390, { dauer: 30, arme: [null, { winkel: [40, 70], hand: "faust" }] }], [WEG_ + 36, 8, { blick: 60 }]]), hebt = sanft(lin(f, WEG_ + 34, 9)); Object.assign(q, { wer: "eckige-brille" }, miene(f, [[0, "ruhig", { seh: [0.4, -0.2] }], [WEG_ + 32, "froh", { seh: [0.6, -0.9], augen: "punkt" }]])); q.arme = [q.arme[0], { von: { winkel: [40, 70], hand: "faust" }, nach: { winkel: [128, 12], hand: "faust" }, t: hebt }]; const h = stelle({ ...q, ding: "@@" }).haende[1]; q.ding = gedreht(h[0], h[1], mische(14, 4, hebt), kiste(-6, -70, 12, 90, WEISS, 4) + kiste(-66, -196, 132, 132, GRUEN, 5.5) + `<g transform="translate(-440 -266) scale(0.4)"></g>` + strich("M24,-150Q18,-126 0,-126Q-26,-128 -24,-152Q-20,-176 0,-176Q26,-174 24,-146Q20,-94 -18,-86", 13)); s += stelle(q).svg; }
    return kamera(...kam, s);
  });
  function griffL(u, j) { const k = u * 6, i = Math.floor(k), r = weichK(k - i), y = mische(B + 10, ETAGE + 60, (i + r) / 6); return { zu: [LX_ + (j ? 50 : -50), y - 70 * G - ((i + j) % 2 ? r : 1 - r) * 50 + 20], hand: "faust" }; }
  function weichK(t) { return t * t * (3 - 2 * t); }
})();
/* ---- 1109 Holzfach im Steinregal ----------------------------------------- */
const p110fach = (() => {
  const { mime, miene: gesicht } = GESICHT, B = 940, XL = 360, XR = 900, G = 4.9, GK = 3.2, HOCH = 600, TIEF = 806, FB = 236, FH = 196, AN = 98;
  const M = mime(["schlaeft"], [[14, 5, ["skeptisch", { by: 0.9, bx: 0.3 }]], [40, 6, ["grimmig", { by: 0.8, bx: 0.3 }]], [66, 6, "ruhig"], [90, 6, ["skeptisch", { bx: 1, by: 0.1 }]], [AN, 3, "kneift"], [AN + 34, 6, ["skeptisch", { bx: 1, by: 0.2 }]], [172, 5, ["staunt", { bx: 1, by: 0.7 }]], [200, 6, ["traurig", { bx: 1, by: 0.8 }]], [236, 6, ["verlegen", { bx: 0.6, by: 0.9 }]]], 4);
  const glas = (x, y, n = 5) => { let s = form(`M${x - 40},${y - 82}q-8,8 -8,20V${y - 8}q0,8 8,8h80q8,0 8,-8V${y - 62}q0,-12 -8,-20Z`, WEISS, 4.5); for (let i = 0; i < n; i++) s += ring(x - 24 + (i % 2) * 46 - (i > 3 ? 10 : 0), y - 18 - Math.floor(i / 2) * 23, 16, WEISS, 3.5) + ring(x - 28 + (i % 2) * 46, y - 20 - Math.floor(i / 2) * 23, 2.4, INK, 0) + ring(x - 20 + (i % 2) * 46, y - 13 - Math.floor(i / 2) * 23, 2.4, INK, 0); return s + kiste(x - 44, y - 104, 88, 22, INK, 4); };
  const KORN = Array.from({ length: 70 }, (_, i) => [zufall(i * 5 + 1), zufall(i * 3 + 2)]);
  const regal = R => {
    let s = form(`M${XL - 26},${B}L${XL - 10},190H${XR - 12}L${XR},${B}Z`, WEISS, 6) + matt(`M${XL - 26},${B}L${XL - 10},190H${XR - 12}L${XR},${B}Z`, R) + form(`M${XL - 26},${B}L${XL - 10},190H${XR - 12}L${XR},${B}Z`, "none", 6);
    for (const [u, v] of KORN) { const x = mische(XL + 6, XR - 22, u), y = mische(206, B - 12, v); s += strich(`M${r1(x)},${r1(y)}l${r1(6 * (u - 0.5))},4`, 4); }
    s += strich(`M${XL + 40},190l24,40l-12,26M${XR - 60},${B}l-16,-46l18,-30`, 4);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) s += kiste(XL + 26 + c * 252, 356 + r * 196, 224, 170, WEISS, 5);
    /* was in den festen Fächern steht, passt nie ganz */
    const f1 = 526, f2 = 722, f3 = 918, a = XL + 26, b = a + 252;
    s += kiste(a + 16, f1 - 30, 150, 30, WEISS, 4) + kiste(a + 26, f1 - 58, 130, 28, INK, 4) + kiste(a + 12, f1 - 88, 140, 30, WEISS, 4) + ring(a + 194, f1 - 22, 21, WEISS, 4);
    s += form(`M${a + 70},${f2}l-10,-52h84l-10,52Z`, WEISS, 4) + strich(`M${a + 102},${f2 - 52}V${f2 - 118}Q${a + 102},${f2 - 160} ${a + 144},${f2 - 160}Q${a + 186},${f2 - 160} ${a + 190},${f2 - 112}`, 7) + form(`M${a + 190},${f2 - 112}q-28,8 -22,38q30,-2 22,-38Z`, WEISS, 4) + form(`M${a + 104},${f2 - 90}q-34,-6 -42,20q28,10 42,-20Z`, WEISS, 4);
    s += [0, 1, 2, 3, 4].map(i => gedreht(b + 34 + i * 30, f2, 9, kiste(0, -146 + (i % 3) * 14, 26, 146 - (i % 3) * 14, i === 2 ? INK : WEISS, 4))).join("");
    s += kiste(a + 24, f3 - 92, 176, 92, WEISS, 4) + strich(`M${a + 24},${f3 - 62}h176M${a + 112},${f3 - 92}v30`, 4) + form(`M${b + 60},${f3}q-22,-70 14,-96v-40h50v40q36,26 14,96Z`, WEISS, 4) + strich(`M${b + 48},${f3 - 50}h98`, 3);
    return s;
  };
  const fach = (x, y) => { let s = kiste(x, y - FH, FB, FH, WEISS, 5) + kiste(x + 16, y - FH + 16, FB - 32, FH - 34, WEISS, 4) + strich(`M${x + 30},${y - 9}q40,-8 80,0t90,-2M${x + 20},${y - FH + 8}q60,7 120,0t80,1M${x + 60},${y - FH + 50}q30,10 60,0M${x + 60},${y - FH + 60}q30,10 60,0M${x + 40},${y - 50}q50,-10 110,0`, 3); return s; };
  const schraube = (x, y, w) => gedreht(x, y, w, form("M-9,-7L-40,-20q-14,16 0,40L-9,7Z", GRUEN, 4) + form("M9,-7L40,-20q14,16 0,40L9,7Z", GRUEN, 4) + ring(0, 0, 13, GRUEN, 4));
  return film("p110f", 270, function (f, R, S) {
    const kam = lauf(f, [[0, [700, 560, 1.12]], [18, [690, 545, 1.16]], [40, [690, 545, 1.16]], [66, [960, 545, 0.98]], [96, [990, 545, 1]], [108, [1010, 470, 2.5]], [126, [1010, 470, 2.5]], [146, [1020, 560, 1.06]], [186, [1040, 600, 1.2]], [220, [1040, 580, 1.14]], [262, [1000, 560, 1.06]]]); sicht(kam[2]);
    let s = steg(200, 1800, B - 36, B + 34, 40, 30) + kiste(1470, 170, 230, 250, WEISS, 5) + strich("M1585,170V420M1470,295H1700", 5) + kiste(1450, 420, 270, 20, WEISS, 5);
    const ruettel = f > 40 && f < 56 ? 0 : 0; s += bei(ruettel, 0, regal(R)) + gesicht((XL + XR) / 2 - 10, 256, 1.15, M(f), { w: 5.5, ab: 44, mund: 46, raster: "p110f" });
    /* Schiene, kommt mit dem Fach */
    const da = f >= AN, y = !da ? HOCH : bahn(f, HOCH, [182, 11, TIEF], [210, 12, HOCH + 40], [230, 9, TIEF]), knall = da ? feder(f - AN, 9, 1, 4) : 0;
    /* Große Figur: bringt das Fach, holt das Glas, schiebt */
    const TRAG = 726, q = spiel(f, { x: 2160, y: B + 12, g: G, blick: 270, wer: "zwirbelbart", saat: 6 }, [[40, "geh", 1318, { dauer: 46 }], [138, "geh", 1010, { dauer: 16 }], [160, 1, {}], [161, "geh", 1318, { dauer: 1 }]]);
    const p = f < 156 ? q : spiel(f, { x: 1010, y: B + 12, g: G, blick: 270, wer: "zwirbelbart", saat: 6 }, []);
    let fx = XR + 10, fy = y, vorFach = "";
    const heb = sanft(lin(f, 84, 14)); if (!da) { fx = Math.max(q.x - 1318 + XR + 10, XR + 10) + (1 - lin(f, 88, 10)) * 26; fy = mische(TRAG, HOCH, heb); }
    const H1 = [fx + FB - 6, fy - 12], H2 = [fx + FB - 30, fy - 20];
    /* Rückweg mit dem Glas: rückwärts tritt sie einen Schritt zurück */
    if (f >= 156) { const g2 = MENSCH.gang(f, { von: 1010, bis: 1318, y: B + 12, ab: 161, g: G, schritt: 22, takt: 4, blick: 90 }); if (f < 162) { const n = spiel(f, { x: 1010, y: B + 12, g: G, blick: 270 }, [[154, 8, { blick: 90 }]]); Object.assign(p, { blick: n.blick, beine: n.beine }); } else if (f < 176) Object.assign(p, g2, { y: B + 12, blick: 90 }); else { const n = spiel(f, { x: 1318, y: B + 12, g: G, blick: 90 }, [[176, 7, { blick: 270 }]]); Object.assign(p, { x: 1318, blick: n.blick, beine: n.beine, arme: [{}, {}] }); } }
    Object.assign(p, miene(f, [[0, "muehe", { seh: [0.4, 0.2] }], [AN + 2, "ruhig", { seh: [0.5, 0] }], [140, "froh", { seh: [0.4, 0.2], augen: "punkt" }], [172, "ruhig", { seh: [0.4, 0.6] }], [196, "froh", { seh: [0.4, 0.7], augen: "punkt" }], [216, "froh", { seh: [0.4, 0.3] }], [230, "staunt", { seh: [0.4, 0.8] }], [246, "froh", { seh: [0.4, 0.8], augen: "punkt" }]]));
    const GL = [812, 526], greifz = sanft(lin(f, 148, 6)), nimm = f >= 154, imFach = f >= 176, seite2 = [fx + FB - 4, y - 60];
    let glasOrt = GL; if (nimm && !imFach) { const u = sanft(lin(f, 154, 22)); glasOrt = [mische(GL[0], fx + 100, u), mische(GL[1], HOCH - 18, u) - 26 * Math.sin(Math.PI * u)]; } if (imFach) glasOrt = [fx + 100, y - 18];
    if (f < 104) p.arme = [{ zu: H2, hand: "faust" }, { zu: H1, hand: "faust" }]; else if (f < 138) p.arme = [{ zu: [fx + FB - 6, fy - 60], hand: "faust" }, { zu: [fx + FB - 4, fy - 100], hand: "faust" }];
    else if (f >= 146 && f < 156) p.arme = [{}, { von: {}, nach: { zu: [GL[0] + 52, GL[1] - 40], hand: "faust" }, t: greifz }];
    else if (f >= 156 && f < 176) p.arme = [{ zu: [glasOrt[0] + 48, glasOrt[1] - 40], hand: "faust" }, null].map((a, i) => i ? (p.arme || [])[1] || {} : a);
    else if (f >= 176) { const t = 1, los = sanft(lin(f, 226, 5)); p.arme = [{ von: {}, nach: hueften(p.x, p.y, G)[0], t: sanft(lin(f, 246, 9)) }, los > 0 ? { von: { zu: [fx + FB - 4, mische(HOCH + 40, HOCH - 10, los)], hand: "faust" }, nach: {}, t: sanft(lin(f, 238, 10)), hand: "faust" } : { zu: seite2, hand: "faust" }]; if (f < 183) { const v = sanft(lin(f, 176, 7)); p.arme = [{ von: { zu: [glasOrt[0] + 48, glasOrt[1] - 40], hand: "faust" }, nach: hueften(p.x, p.y, G)[0], t: v }, { von: {}, nach: p.arme[1], t: v }]; } }
    if (f >= 138 && f < 146) p.arme = [60, 100].map(d => ({ von: { zu: [fx + FB - 5, fy - d], hand: "faust" }, nach: {}, t: sanft(lin(f, 138, 8)) }));
    /* Kind: reckt sich, wartet, greift zu */
    const sprung = [[10, 15], [30, 15]].reduce((a, [ab, n]) => a + (f >= ab && f < ab + n ? 66 * Math.sin(Math.PI * (f - ab) / n) : 0), 0), KX = 812, k0 = { x: KX, y: B + 22, g: GK, blick: 180, wer: "haarbueschel", saat: 2 };
    const k = spiel(f, k0, [[50, 12, { blick: 90 }], [150, "geh", 740, { dauer: 1 }]].slice(0, 1).concat([[172, "geh", 868, { dauer: 10 }]]));
    Object.assign(k, miene(f, [[0, "muehe"], [48, "ratlos", { seh: [0.6, -0.4] }], [74, "ruhig", { seh: [0.7, -0.5] }], [AN, "staunt", { seh: [0.7, -0.5] }], [130, "ruhig", { seh: [0.7, -0.6] }], [178, "staunt", { seh: [0.7, 0.1] }], [196, "froh", { seh: [0.7, 0], augen: "punkt" }], [208, "ratlos", { seh: [0.7, -0.7] }], [228, "froh", { seh: [0.5, 0] }]]));
    if (f < 50) { k.y -= sprung; if (sprung > 2) k.beine = [{ winkel: [8, 26] }, { winkel: [-4, 34] }]; const hoch = 158 + 14 * Math.sin(f * 0.8) * (sprung ? 1 : 0.4); k.arme = [{ winkel: [hoch, 4], hand: "offen" }, { winkel: [hoch - 8, 6], hand: "offen" }]; }
    else if (f < 62) { const t = sanft(lin(f, 50, 11)), hh = [0, 1].map(j => ({ winkel: [mische(158 - 8 * j, 4, t), 4 + 8 * Math.sin(Math.PI * t)], hand: "offen" })); k.arme = hh; }
    const kz = [fx + 96, y - 128], ku = sanft(lin(f, 190, 6)) * (1 - sanft(lin(f, 198, 8))), hat = f >= 197, zieh_ = sanft(lin(f, 221, 7));
    if (f >= 182) { const mundz = koerperpunkt(k, -6, 15, 66), halt = { zu: [mundz[0] + 8, mundz[1] + 2], hand: "faust" }; k.arme = [zieh_ > 0 ? { von: {}, nach: { zu: [fx + 14, Math.min(y - 6, 850)], hand: "faust" }, t: zieh_ } : {}, f < 198 ? { von: {}, nach: { zu: kz, hand: "offen" }, t: ku } : { von: { zu: kz, hand: "faust" }, nach: halt, t: sanft(lin(f, 198, 8)) }]; }
    if (f < AN) { s += stelle(k).svg + (glasOrt === GL ? "" : ""); }
    let vor = kiste(XR - 4, 380, 18, 510, INK, 4);
    if (f < 154) s += glas(...GL); 
    if (f < AN) { s += stelle(p).svg.replace(/^/, ""); s = s; vor = f < 84 ? kiste(fx - 14, fy - FH - 20, 18, FH + 130, INK, 4) : bei(0, 0, kiste(mische(fx - 14, XR - 4, heb), mische(fy - FH - 20, 380, heb), 18, mische(FH + 130, 510, heb), INK, 4)); s += vor + fach(fx, fy) + [H1, H2].map(h => "").join(""); const arme = stelle({ ...p, ding: "@@" }).svg.split("@@")[1]; s += arme + schraube(fx + 56, fy - FH + 34, 0); }
    else {
      s += vor;
      const inhalt = bei(knall, 0, fach(fx, y)) + (imFach ? glas(...glasOrt, hat ? 4 : 5) : ""), dreh_ = f < 130 ? -360 * 1.5 * lin(f, 106, 18) : 0;
      const kasten = inhalt + schraube(fx + 56, y - FH + 34, dreh_);
      if (f >= 156 && f < 176) s += kasten + stelle({ ...p, ding: glas(...glasOrt) }).svg + stelle(k).svg; else if (nimm && !imFach) s += kasten + glas(...glasOrt) + stelle(p).svg + stelle(k).svg; else s += kasten + stelle(p).svg + stelle(k).svg;
      if (hat) { const h = stelle(k).haende[1]; s += ring(h[0] + 8, h[1] - 12, 14, WEISS, 4) + ring(h[0] + 5, h[1] - 14, 2.4, INK, 0) + ring(h[0] + 12, h[1] - 8, 2.4, INK, 0); }
      s += schlag(f - AN, XR + 6, 500, 30, 7, -0.9, 0.9, 40) + schlag(f - 126, fx + 56, y - FH + 34, 34, 8);
      /* Nahaufnahme: die Hand dreht die Flügelschraube fest */
      if (f >= 98 && f < 142) { const kommt = haus(lin(f, 98, 9)), geht_ = sanft(lin(f, 128, 12)), n = f < 106 ? 0 : Math.min((f - 106) / 6, 3), i = n - Math.floor(n), w = f < 106 || f >= 124 ? 20 : i < 0.6 ? mische(26, -30, sanft(i / 0.6)) : mische(-30, 26, sanft((i - 0.6) / 0.4)); const h = grosshand(S, "s", { haltung: "greift", ansicht: "seite", g: 0.3, dreh: -64, an: "zeigefinger", links: true, strich: 4, arm: 1400, vor: ["daumen"] }); s += bei(fx + 64 + 500 * (1 - kommt) + 520 * geht_, y - FH + 44 + 360 * (1 - kommt) + 380 * geht_, `<g transform="rotate(${r1(w * 0.45)})">${h.ganz}</g>`); }
    }
    return kamera(...kam, s);
  });
})();

Object.assign(EFFEKTE, { p110pulli, p110zelt, p110ue, p110brille, p110klopf, p110sprung, p110schrank, p110dampf, p110stein, p110fach });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p110pulli", [
  ["dutt", "reicht0", 147, 269],
]);
ruhig("p110brille", [
  ["runde-brille", "hand1", 207, 211],
]);
ruhig("p110sprung", [
  ["stirnband", "hand0", 119, 128],
  ["stirnband", "hand1", 191, 200],
  ["stirnband", "hand0", 194, 198],
]);
ruhig("p110schrank", [
  ["pferdeschwanz", "reicht0", 63, 78],
  ["pferdeschwanz", "reicht1", 63, 78],
]);
ruhig("p110dampf", [
  ["lang-mittelscheitel", "reicht1", 96, 103],
  ["lang-mittelscheitel", "hand0", 103, 108],
  ["lang-mittelscheitel", "hand1", 103, 107],
  ["halbglatze", "hand0", 103, 108],
  ["halbglatze", "hand1", 103, 108],
  ["lang-mittelscheitel", "fuss1", 128, 132],
  ["halbglatze", "fuss1", 128, 132],
]);
ruhig("p110stein", [
  ["bauhelm", "hand0", 57, 66],
  ["bauhelm", "fuss0", 64, 68],
  ["bauhelm", "fuss1", 64, 68],
  ["bauhelm", "fuss0", 102, 106],
  ["bauhelm", "fuss1", 102, 106],
  ["bauhelm", "hand0", 103, 108],
  ["bauhelm", "hand0", 113, 118],
  ["bauhelm", "hand1", 113, 118],
  ["bauhelm", "hand1", 118, 120],
  ["bauhelm", "reicht0", 133, 142],
  ["bauhelm", "reicht0", 164, 169],
  ["bauhelm", "reicht1", 164, 169],
  ["bauhelm", "hand1", 167, 176],
  ["bauhelm", "reicht0", 173, 179],
  ["bauhelm", "reicht1", 173, 178],
  ["bauhelm", "hand0", 189, 192],
  ["bauhelm", "hand1", 189, 193],
  ["bauhelm", "hand0", 209, 213],
]);
ruhig("p110fach", [
  ["haarbueschel", "hand1", 51, 60],
  ["zwirbelbart", "hand1", 102, 106],
  ["zwirbelbart", "hand0", 148, 156],
  ["zwirbelbart", "hand1", 151, 158],
  ["zwirbelbart", "hand1", 158, 162],
  ["zwirbelbart", "hand0", 174, 181],
  ["zwirbelbart", "hand1", 176, 185],
  ["zwirbelbart", "hand0", 181, 185],
  ["zwirbelbart", "reicht1", 183, 226],
  ["zwirbelbart", "hand1", 226, 229],
]);
