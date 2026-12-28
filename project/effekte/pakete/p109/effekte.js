/* Metaphern, Paket 109: Klingeln, Kaffee, Einmachglas und Tapeten (1090 bis 1099). Aus dem Glossar der Daten- und KI-Sprache.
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

/* ---- 1090 Zwölf Klingeln, zwei Wohnungen --------------------------------- */
const p109klingel = (() => {
  const B = 960, G = 4.7, BX = 700, BY = 640, SP = 92, ZE = 78, ECHT = [2, 9], DR = [26, 44, 58, 70, 80], ZIEL = [0, 4, 6, 8, 10], ALLE = 152, KLINGT = 164;
  const kx = i => BX + (i % 2 ? 1 : -1) * 78, ky = i => BY - 172 + Math.floor(i / 2) * 68;
  const bild = [r => eck([[0, -r], [r, r * 0.8], [-r, r * 0.8]], INK, 2), r => ring(0, 0, r * 0.9, INK, 0), r => eck(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r * 1.15; return [q * Math.cos(a), q * Math.sin(a)]; }), INK, 2), r => kiste(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6, INK, 0), r => strich(`M${-r},0q${r / 2},${-r} ${r},0t${r},0`, 4), r => eck([[0, -r], [r, 0], [0, r], [-r, 0]], INK, 2), r => strich(`M${-r},${-r * 0.7}L${r},${r * 0.7}M${-r},${r * 0.7}L${r},${-r * 0.7}`, 5), r => strich(`M0,${-r}V${r}M${-r},0H${r}`, 5), r => strich(`M${-r},${-r / 2}H${r}M${-r},${r / 2}H${r}`, 5), r => form(`M0,${r}C${-r * 1.8},${-r * 0.2} ${-r * 0.8},${-r * 1.4} 0,${-r * 0.5}C${r * 0.8},${-r * 1.4} ${r * 1.8},${-r * 0.2} 0,${r}Z`, INK, 2), r => strich(`M${-r},${r}L0,${-r}L${r},${r}`, 5), r => strich(`M${-r},${-r * 0.7}L0,${r}L${r},${-r * 0.7}`, 5)];
  const FALL = [0, 1, 3, 4, 5, 6, 7, 8, 10, 11].map((i, n) => [i, 196 + [3, 11, 0, 17, 7, 21, 13, 25, 19, 29][n]]);
  return film("p109k", 270, function (f, R) {
    const kam = lauf(f, [[0, [700, 640, 2.45]], [88, [715, 640, 2.55]], [116, [980, 560, 0.98]], [262, [980, 560, 0.98]]]); sicht(kam[2]);
    const auf = [haus(lin(f, KLINGT, 9)), haus(lin(f, KLINGT + 7, 9))], beb = f >= ALLE && f < 176 ? 2.4 * Math.sin(f * 2.6) : 0;
    let s = steg(130, 1820, B - 40, B + 40, 40, 30);
    /* das Haus: nicht breiter als sein Klingelbrett lang ist, eine Wohnung unten, eine oben */
    s += kiste(960, 340, 620, B - 380, WEISS, 6) + kiste(1420, 150, 56, 130, WEISS, 5) + eck([[910, 344], [1270, 110], [1630, 344]], INK, 6) + strich(`M960,646H1580`, 3.5) + kiste(1000, 690, 130, B - 730, INK, 5) + kiste(1008, 698, 114, B - 746, WEISS, 4) + ring(1104, 810, 6, INK, 0) + kiste(984, B - 44, 162, 16, WEISS, 5);
    const fenster = (x, y, i, wer) => { let g = kiste(x - 84, y - 86, 168, 172, INK, 5); const u = auf[i]; if (u > 0) { const p = { x, y: y + 240 + 90 * (1 - u), g: 3.2, blick: 330, wer, lid: MENSCH.lid(f, 5 + i * 3) }; Object.assign(p, miene(f, [[0, "staunt", { seh: [0.6, 0.7] }], [204, "ratlos", { seh: [0.6, 0.8] }], [226, "froh", { seh: [0.6, 0.6], augen: "punkt" }]])); const w = i === 0 ? sanft(lin(f, 214, 8)) : 0; p.arme = [greif([x - 46, y + 80], 1, { hand: "faust" }), w > 0 ? { von: { zu: [x + 46, y + 80], hand: "faust" }, nach: { zu: [x + 70 + 8 * Math.sin((f - 214) * 0.55) * (f < 260 ? 1 : 0), y - 50], hand: "offen" }, t: w } : { zu: [x + 46, y + 80], hand: "faust" }]; g += `<clipPath id="p109kf${i}"><rect x="${x - 84}" y="${y - 160}" width="168" height="${246}"/></clipPath><g clip-path="url(#p109kf${i})">` + stelle(p).svg + "</g>"; }
      const b = 84 * (1 - 0.72 * u); g += [-1, 1].map(k => { const x0 = x + k * 84, x1 = x + k * (84 - b), d = 16 * u; return eck([[x0, y - 86], [x1, y - 86 + (u ? d : 0)], [x1, y + 86 + d], [x0, y + 86]], WEISS, 4.5) + (u < 0.5 ? strich(`M${r1(x0 - k * 10)},${y - 60}L${r1(x1 + k * 10)},${y - 60}M${r1(x0 - k * 10)},${y}L${r1(x1 + k * 10)},${y}M${r1(x0 - k * 10)},${y + 60}L${r1(x1 + k * 10)},${y + 60}`, 3) : ""); }).join(""); return g + kiste(x - 98, y + 86, 196, 14, WEISS, 5); };
    s += fenster(1400, 490, 0, "dutt") + fenster(1400, 806, 1, "vollbart");
    s += [[1158, 480, 2], [1158, 620, 9]].map(([x, y, i]) => "").join("");
    /* Pfosten mit Klingelbrett */
    s += kiste(BX - 17, 440, 34, B - 446, WEISS, 5) + kiste(BX - 170, BY - 226, 340, 440, WEISS, 6) + kiste(BX - 170, BY - 226, 340, 22, INK, 5);
    const gedr = ZIEL.map((z, n) => f >= DR[n] && f < DR[n] + 7 ? z : -1), alle = f >= ALLE && f < 178;
    let lose = "";
    for (let i = 0; i < 12; i++) {
      const x = kx(i), y = ky(i), an = gedr.includes(i) || alle, echt = ECHT.includes(i), q = FALL.find(a => a[0] === i), wackel = q && f > KLINGT + 14 ? 3 * Math.sin(f * 1.3 + i) : 0;
      const platte = (px, py, w, z = 1) => gedreht(px, py, w, kiste(-66, -25, 132, 50, WEISS, 4.5) + (echt ? bei(-28, 0, bild[i](14)) : bei(-28, 0, bild[i](14))) + ring(34, 0, 15, i === 2 && f >= KLINGT ? GRUEN : WEISS, 4.5) + (an ? ring(34, 0, 9, INK, 0) : ring(34, 0, 9, WEISS, 3)));
      if (!q) { s += platte(x, y, 0); continue; }
      const t = q[1]; if (f < t) { s += platte(x, y, wackel); continue; }
      s += strich(`M${x + 30},${y}q8,14 -4,22t6,20`, 3) + ring(x - 50, y, 3, INK, 0);
      const n = f - t, r = FALL.indexOf(q), zx = BX - 128 + (r * 71) % 270, zy = B - 8 - Math.floor(r / 3) * 13, u = Math.min(n / 9, 1), a = (r % 2 ? 1 : -1) * 90 * u + (r % 2 ? 3 : -4); lose += platte(mische(x, zx, u), mische(y, zy, u * u), n < 9 ? a * 2 : r % 2 ? 4 : -5) + (n >= 9 ? schlag(n - 9, zx, zy + 4, 60, 4, Math.PI * 1.15, Math.PI * 1.85, 16, 4) : "");
    }
    /* totes Drücken: Staub, eine Feder springt heraus */
    ZIEL.forEach((z, n) => { s += staub(f - DR[n] - 1, kx(z) + 34, ky(z) + 8, 0.34, 5, 12); });
    if (f >= DR[4]) { const n = f - DR[4], l = 34 + 14 * feder(n, 1, 1.2, 7); if (f < 196 + 19) s += strich(kurve(Array.from({ length: 11 }, (_, i) => [kx(10) + 34 + l * i / 10, ky(10) + (i % 2 ? 9 : -9) * (i && i < 10 ? 1 : 0)])), 3.5); }
    if (f >= KLINGT) [0, 1].forEach(i => { const n = f - KLINGT - i * 7; s += schlag(n, 1400, [490, 806][i], 110, 9, 0, PI2, 30); });
    /* wer das Paket bringt */
    const p = { x: 430, y: B, g: G, blick: 60, wer: "schirmmuetze", lid: MENSCH.lid(f, 3), kopf: { neig: 0 } };
    const q = spiel(f, { x: 430, y: B, g: G, blick: 70 }, [[196, 9, { blick: 48 }]]); p.blick = q.blick; p.beine = q.beine;
    Object.assign(p, miene(f, [[0, "ruhig", { seh: [0.7, 0.2] }], [36, "ratlos", { seh: [0.7, 0.3] }], [84, "staunt", { seh: [0.7, 0.4] }], [118, "ratlos", { seh: [0.8, -0.5] }], [140, "ernst", { seh: [0.7, 0.2] }], [KLINGT, "staunt", { seh: [0.8, -0.4] }], [198, "sorge", { seh: [0.7, 0.4] }], [230, "froh", { augen: "punkt", seh: [0.8, -0.4] }]]));
    /* Hand am Brett */
    let h = [540, 720]; const l = [[0, [600, 760]], ...ZIEL.flatMap((z, n) => [[DR[n] - 3, [Math.min(kx(z) + 8, 706), ky(z) + 14]], [DR[n], [Math.min(kx(z) + 18, 716), ky(z) + 6]], [DR[n] + 5, [Math.min(kx(z) + 16, 714), ky(z) + 6]]]), [100, [600, 760]], [ALLE - 12, [580, 700]], [ALLE - 6, [560, 560]], [ALLE, [676, 640]], [170, [676, 640]], [186, [560, 800]]];
    let i = 0; while (i < l.length - 1 && f > l[i + 1][0]) i++; h = i === l.length - 1 ? l[i][1] : f <= l[0][0] ? l[0][1] : punkt(l[i][1], l[i + 1][1], sanft((f - l[i][0]) / (l[i + 1][0] - l[i][0])));
    /* Paket unter dem anderen Arm */
    const px = p.x - 6, py = B - 176, flach = f >= ALLE - 12 && f < 186, los = sanft(lin(f, 180, 12));
    p.arme = [{ zu: [px + 78, py + 42], hand: "faust" }, { von: { zu: h, hand: flach ? "offen" : "zeigen" }, nach: {}, t: los }];
    p.lehne = f >= ALLE - 6 && f < 178 ? 9 * sanft(lin(f, ALLE - 6, 6)) * (1 - sanft(lin(f, 170, 8))) : 0;
    s += stelle(p).svg;
    s += gedreht(px + 34, py + 6, -4, kiste(-62, -46, 124, 92, WEISS, 5) + strich("M-62,-12H-14M14,-12H62", 3) + kiste(-24, -34, 48, 48, WEISS, 4) + bei(0, -9, bild[2](15))) + rundform([[-5, -4], [5, -5], [6.5, 3], [0, 6.5], [-6.5, 3]].map(([a, b]) => { const hh = stelle({ ...p, ding: "@@" }).haende[0]; return [hh[0] + a * G, hh[1] + b * G]; }), WEISS, 5);
    s += lose;
    return kamera(...kam, s);
  });
})();
/* ---- 1091 Kaffee für den leeren Platz ------------------------------------ */
const p109kaffee = (() => {
  const { mime, miene: gesicht } = GESICHT, TI = 760, G = 5.2, B = 1030, TX = 900, AX = 560, STUHL = 1010, NEU = 128;
  /* Tage: Fenster hell oder dunkel; Güsse */
  const NACHT = [[58, 72], [90, 100], [112, 122]], GUSS = [[20, 42], [76, 88], [102, 111], [164, 176]], TRINK = 188;
  const MT = mime(["froh", { by: -0.8 }], [[22, 4, "selig"], [46, 6, ["froh", { bx: 0.8, by: -0.7 }]], [58, 6, ["traurig", { bx: 0.8, by: -0.5 }]], [78, 4, "ruhig"], [90, 6, "traurig"], [104, 4, "muede"], [112, 5, "schlaeft"], [NEU + 12, 4, ["staunt", { bx: 1, by: -0.6 }]], [166, 4, "selig"], [TRINK - 8, 5, ["staunt", { bx: 0.5, by: -0.8 }]], [TRINK + 6, 5, "selig"], [232, 7, "froh"]], 4);
  const tasse = (x, y, w, f, R, voll) => gedreht(x, y, w, form("M50,-66q34,-4 32,24t-38,28", "none", 13) + strich("M50,-66q34,-4 32,24t-38,28", 5, WEISS) + form("M-56,-88H56L46,-4H-46Z", WEISS, 5.5) + eck([[-52, -74], [52, -74], [50.5, -62], [-50.5, -62]], GRUEN, 3.5) + (voll ? strich("M-48,-88H48", 9) : "") + gesicht(0, -34, 0.66, MT(f), { raster: R, w: 4.6, ab: 38, mund: 36 }));
  const dampf = (f, x, y, k) => k <= 0 ? "" : strich([-20, 4, 26].map((d, i) => kurve(Array.from({ length: 6 }, (_, j) => [x + d + (4 + j * 1.6) * Math.sin(j * 1.3 - f * 0.22 + i * 2), y - j * 17 * k]))).join(""), 4);
  return film("p109c", 270, function (f, R) {
    const kam = lauf(f, [[0, [840, 660, 2.3]], [42, [860, 650, 2.3]], [62, [860, 600, 1.16]], [NEU + 26, [890, 600, 1.18]], [TRINK - 6, [960, 580, 1.9]], [214, [960, 580, 1.9]], [232, [850, 560, 1.3]], [262, [850, 560, 1.3]]]); sicht(kam[2]);
    const nacht = NACHT.some(([a, b]) => f >= a && f < b), tag = NACHT.filter(n => f >= n[1]).length, tl = [[0, 58], [72, 90], [100, 112], [122, 270]][tag];
    /* Fenster mit Sonne und Mond */
    const u = nacht ? 0 : klemme((f - tl[0]) / (tag === 3 ? 60 : tl[1] - tl[0])), su = tag === 0 ? 0.35 + 0.65 * u : tag === 3 ? 0.62 * u : u, FX = 1330;
    let s = `<clipPath id="p109cf"><rect x="${FX}" y="250" width="250" height="280"/></clipPath>` + kiste(FX - 16, 234, 282, 312, WEISS, 5.5) + kiste(FX, 250, 250, 280, nacht ? R : WEISS, 5) + `<g clip-path="url(#p109cf)">` + (nacht ? (() => { const v = NACHT.find(([a, b]) => f >= a && f < b), m = (f - v[0]) / (v[1] - v[0]), x = FX + 20 + 210 * m, y = 400 - 90 * Math.sin(Math.PI * m); return form(`M${r1(x + 10)},${r1(y - 34)}a36,36 0 1 0 26,52a30,30 0 0 1 -26,-52Z`, WEISS, 4.5); })() : (() => { const x = FX - 20 + 290 * su, y = 520 - 190 * Math.sin(Math.PI * klemme(su, 0.05, 1)); return ring(x, y, 30, WEISS, 5) + strahlen(x, y, 44, 62, 10, 5, f * 0.02); })()) + "</g>" + strich(`M${FX + 125},250V530M${FX},390H${FX + 250}`, 5) + kiste(FX - 30, 546, 310, 16, WEISS, 5);
    /* leerer Stuhl */
    s += kiste(STUHL - 92, 540, 184, 300, WEISS, 5.5) + kiste(STUHL - 70, 562, 140, 60, R, 4) + strich(`M${STUHL - 60},640V800M${STUHL},640V800M${STUHL + 60},640V800`, 5);
    /* wer neu dazukommt: von rechts, setzt sich */
    const sitz = sanft(lin(f, 152, 10)), nx = STUHL;
    if (f >= NEU) {
      const q = spiel(f, { x: 2000, y: B - 20, g: G, blick: 270, wer: "haarreif-mit-schleife", saat: 5 }, [[NEU, "geh", nx, { dauer: 24, lauf: true }], [152, 8, { blick: 330 }], [218, 8, { blick: 312 }]]); q.y += 74 * sitz; if (sitz) q.beine = undefined;
      Object.assign(q, miene(f, [[0, "froh", { augen: "punkt", seh: [0.6, 0] }], [154, "froh", { augen: "punkt", seh: [0.5, 0] }], [166, "staunt", { seh: [0.5, 0.8] }], [TRINK - 4, "ruhig", { seh: [0.4, 0.8] }], [TRINK + 6, "froh"], [214, "froh", { augen: "punkt", seh: [0.6, 0] }], [222, "ratlos", { seh: [0.8, 0] }]]));
      this.q = q;
    }
    /* Tasse: steht, wird gehoben, getrunken, abgestellt */
    const TP = [TX, TI + 12], heb = sanft(lin(f, TRINK - 6, 8)) * (1 - sanft(lin(f, 212, 9))), kipp = sanft(lin(f, TRINK + 4, 6)) * (1 - sanft(lin(f, 206, 6))), kopfY = B + 54 - 74 * G, C = [mische(TP[0], nx - 40, heb), mische(TP[1], kopfY + 40, heb)], cw = 22 * kipp;
    if (f >= NEU) {
      const q = this.q, gr = sanft(lin(f, TRINK - 16, 9)) * (1 - sanft(lin(f, 222, 9))), frag = sanft(lin(f, 226, 9)); if (f > 154) { q.arme = [{ von: {}, nach: { zu: [C[0] - 44, C[1] - 40], hand: "offen" }, t: gr }, { von: {}, nach: { zu: [C[0] + 62, C[1] - 40], hand: "faust" }, t: gr }]; if (frag) q.arme = [{ von: {}, nach: { zu: [TX + 6, TI - 110], hand: "zeigen" }, t: frag }, {}]; }
      if (kipp) q.kopf = { neig: -10 * kipp }; s += stelle(q).svg;
    }
    /* wer einschenkt: jeden Morgen, auch wenn niemand kommt */
    const guss = GUSS.reduce((a, [x, y]) => a + sanft(lin(f, x - 7, 7)) * (1 - sanft(lin(f, y, 7))), 0), fliesst = GUSS.find(([a, b]) => f >= a && f < b - 2);
    const a = { x: AX, y: B, g: G, blick: 60, wer: "zwirbelbart", lid: MENSCH.lid(f, 2) }; { const q = spiel(f, { x: AX, y: B, g: G, blick: 60 }, []); a.beine = q.beine; }
    Object.assign(a, miene(f, [[0, "froh", { augen: "punkt", seh: [0.7, 0.4] }], [50, "ruhig", { seh: [0.6, 0] }], [100, "ruhig", { seh: [0.5, 0.3] }], [NEU + 6, "ruhig", { seh: [0, 0] }], [178, "ruhig", { seh: [0.2, 0] }], [TRINK + 6, "staunt", { seh: [0.8, 0] }], [232, "ratlos", { seh: [0.7, 0] }], [246, "ratlos", { seh: [0.5, 0.7] }]]));
    const K = [mische(AX + 108, AX + 146, guss), mische(TI - 116, TI - 196, guss)], kw = 40 * guss; a.arme = [greif([AX - 30, TI - 6], 1, { hand: "faust" }), { zu: K, hand: "faust" }]; const wun = sanft(lin(f, 236, 9)); if (wun) a.arme[0] = { von: { zu: [AX - 30, TI - 6], hand: "faust" }, nach: { zu: [AX - 62, B - 81 * G], hand: "offen" }, t: wun };
    s += stelle(a).svg;
    /* Tisch */
    s += kiste(330, TI, 1180, 32, INK, 5) + form(`M370,${TI + 32}H1470V${B + 90}H370Z`, WEISS, 5.5) + strich([560, 760, 960, 1160, 1330].map((x, i) => `M${x},${TI + 32}q${i % 2 ? 12 : -10},110 ${i % 2 ? -6 : 8},${B + 60 - TI - 32}`).join(""), 3.5);
    s += form(`M${TX - 84},${TI - 6}H${TX + 84}L${TX + 60},${TI + 4}H${TX - 60}Z`, WEISS, 5);
    /* Spinnfaden an der Tasse, nach dem dritten Morgen */
    const web = sanft(lin(f, 112, 10)) * (f < 166 ? 1 : 0);
    /* Kanne und Strahl */
    const kanne = gedreht(K[0], K[1], kw, form("M24,-72H112L124,48H12Z", WEISS, 5.5) + strich("M12,-60Q-30,-50 -18,0T14,34", 14) + strich("M12,-60Q-30,-50 -18,0T14,34", 5, WEISS) + form("M112,-34L156,-66L164,-54L120,6Z", WEISS, 5) + kiste(28, -88, 80, 16, INK, 4) + ring(68, -96, 8, INK, 0) + strich("M34,20H104", 3.5));
    const zapf = (() => { const r = kw * Math.PI / 180, x = 158, y = -60; return [K[0] + x * Math.cos(r) - y * Math.sin(r), K[1] + x * Math.sin(r) + y * Math.cos(r)]; })();
    if (fliesst) s += strich(`M${r1(zapf[0])},${r1(zapf[1])}Q${r1(zapf[0] + 16)},${r1(zapf[1] + 20)} ${r1(zapf[0] + 16)},${TI - 78}`, 11);
    const voll = f >= 26 && kipp < 0.5 && f < 206; s += dampf(f, C[0], C[1] - 104, voll && heb < 0.1 ? GUSS.reduce((m, [x, y]) => Math.max(m, f >= x + 6 ? 1 - lin(f, y + (y === 176 ? 40 : 6), 14) : 0), 0) : 0) + tasse(C[0], C[1], cw, f, R, voll);
    if (web) s += strich(`M${TX + 50},${TI - 76}Q${TX + 86},${TI - 60} ${TX + 104},${TI}M${TX + 62},${TI - 66}Q${TX + 66},${TI - 30} ${TX + 92},${TI - 32}M${TX + 78},${TI - 52}Q${TX + 74},${TI - 14} ${TX + 101},${TI - 14}`, 2.6);
    s += kanne + rundform([[-5, -4], [5, -5], [6.5, 3], [0, 6.5], [-6.5, 3]].map(([x, y]) => [K[0] + x * G, K[1] + y * G]), WEISS, 5);
    if (heb > 0 && f >= NEU) stelle({ ...this.q, ding: "@@" }).haende.forEach(h => { s += rundform([[-5, -4], [5, -5], [6.5, 3], [0, 6.5], [-6.5, 3]].map(([x, y]) => [h[0] + x * G, h[1] + y * G]), WEISS, 5); });
    /* Frage: Wer hat hier vorher gesessen? */
    const n = f - 224; if (n > 0) { const v = haus(klemme(n / 10)); s += `<g transform="translate(1090 560) scale(${r1((0.2 + 0.8 * v) * 100) / 100}) translate(-1090 -560)">` + form("M1080,300H1300V470H1160L1106,520L1118,470H1080Z", WEISS, 5.5) + strich("M1122,440V340H1172V440M1122,396H1172", 6) + strich("M1216,352q4,-24 26,-22t18,30q-4,14 -18,20v16M1242,414v3", 8) + "</g>"; }
    return kamera(...kam, s);
  });
})();
/* ---- 1093 Haus im Einmachglas -------------------------------------------- */
const p109glas = (() => {
  const { mime, miene: gesicht } = GESICHT, B = 920, G = 4.7, HX = 560, RX = 2860, WEH = [40, 62], HIN = [70, 114], NIMM = 140, HER = [158, 200], PLOPP = 212;
  const MW = mime("ruhig", [[14, 6, ["skeptisch", { bx: -1, by: 0.5 }]], [30, 5, "kneift"], [58, 6, ["verlegen", { bx: -0.8, by: 0.2 }]]], 2);
  const haus_ = (R, licht = 1, w = 5) => kiste(92, -330, 44, 90, WEISS, w) + kiste(-150, -220, 300, 220, WEISS, w) + eck([[-186, -218], [0, -350], [186, -218]], INK, w) + kiste(-116, -132, 74, 132, WEISS, w * 0.9) + ring(-56, -62, 5, INK, 0) + kiste(20, -158, 76, 72, licht ? GRUEN : INK, w * 0.9) + strich("M58,-158V-86M20,-122H96", w * 0.8) + strich("M-136,-190h34M-20,-190h30M124,-40h20M-20,-24h34", w * 0.6);
  const glas = (x, y, inhalt, k = 1, offen = 0, deckelweg = 0) => bei(x, y, form("M-66,-14V-128Q-66,-150 -46,-152V-164H46V-152Q66,-150 66,-128V-14Q66,0 52,0H-52Q-66,0 -66,-14Z", WEISS, 5) + inhalt + strich("M-50,-122V-52M-50,-38V-32", 3.5) + strich("M50,-132V-118", 3.5) + (deckelweg ? "" : kiste(-54, -184, 108, 22, INK, 5)), k === 1 ? "" : ` scale(${k})`);
  const gurken = strich("M-40,-20q-8,-50 0,-84q16,4 14,40t-4,46ZM-4,-18q-10,-40 2,-90q18,10 14,46t-4,46ZM30,-20q-4,-40 6,-76q16,10 10,42t-6,36Z", 4), kirschen = [[-34, -24], [0, -22], [34, -26], [-18, -52], [18, -54], [-36, -80], [2, -84], [36, -78]].map(([x, y]) => ring(x, y, 15, INK, 0) + strich(`M${x},${y - 14}q4,-14 12,-16`, 3)).join(""), nudeln = strich([-44, -30, -16, -2, 12, 26, 40].map(x => `M${x},-12L${x + 4},-120`).join(""), 5);
  const minihaus = (R) => bei(0, -12, haus_(R, 1, 3.6 / 0.36), " scale(0.3)");
  return film("p109h", 270, function (f, R) {
    const lx = f < HIN[0] ? 760 : f < 150 ? mische(760, RX - 250, fahrt(f, HIN[0], HIN[1] - HIN[0], 0.15)) : mische(RX - 250, 960, fahrt(f, HER[0], HER[1] - HER[0], 0.15));
    const kam = lauf(f, [[0, [640, 620, 1.25]], [30, [700, 560, 1.1]], [70, [760, 580, 1.1]], [92, [1700, 600, 1.0]], [116, [2640, 600, 1.2]], [130, [RX - 66, 600, 2.4]], [NIMM + 6, [RX - 80, 600, 2.4]], [HER[0], [2560, 600, 1.15]], [179, [1800, 600, 1]], [HER[1], [860, 600, 1.1]], [262, [760, 580, 1.12]]]); sicht(kam[2]);
    const n = f - WEH[0], wind = f >= 30 && f < 66;
    let s = "";
    /* Landschaft zwischen den beiden Orten */
    s += eck([[1180, B - 20], [1420, 470], [1520, 610], [1600, 520], [1860, B - 20]], WEISS, 5) + eck([[1360, 588], [1420, 470], [1484, 562], [1450, 590], [1420, 566], [1392, 604]], WEISS, 4) + bei(2010, 330, NATUR.wolke(0, 0, 260, { form: 2, strich: 5 * Q })) + bei(1000, 240, "");
    s += steg(120, 1290, B - 30, B + 40, 34, 32) + steg(1960, 3260, B - 30, B + 40, 34, 32);
    /* Brücke über das Wasser */
    s += form(`M1328,${B + 86}q38,-18 76,0t76,0t76,0t76,0t76,0t76,0t76,0t62,0V${B + 130}H1328Z`, R, 4) + kiste(1290, B - 24, 672, 34, WEISS, 5) + strich([1380, 1520, 1660, 1800].map(x => `M${x},${B + 10}V${B + 84}`).join(""), 9);
    s += strich([2080, 2300].map((x, i) => `M${x},${B - 28}V${B - 190}`).join(""), 10) + [2080, 2300].map((x, i) => rundform([[x - 74, B - 200], [x - 60, B - 330], [x, B - 380 - i * 30], [x + 66, B - 320], [x + 72, B - 196], [x, B - 170]], WEISS, 5)).join("");
    /* Regal, weit weg */
    s += kiste(RX - 210, 330, 420, B - 344, WEISS, 6) + kiste(RX - 192, 348, 384, 226, R, 4) + kiste(RX - 192, 592, 384, 226, R, 4) + strich(`M${RX - 210},583H${RX + 210}`, 5) + kiste(RX - 236, 312, 472, 20, WEISS, 5);
    s += glas(RX - 110, 814, gurken) + glas(RX + 30, 814, nudeln) + glas(RX + 100, 572, kirschen) + glas(RX + 150, 814, kirschen, 0.6);
    const J0 = [RX - 66, 572];
    /* Grundstück, von dem das Haus davonfliegt */
    s += strich(`M${HX - 150},${B - 16}H${HX + 150}`, 3).replace("stroke-linejoin", 'stroke-dasharray="14 12" stroke-linejoin');
    if (n < 0) s += bei(HX, B - 14, haus_(R), ` skewX(${r1(-9 * sanft(lin(f, 30, 10)) + (wind ? 1.5 * Math.sin(f * 2) : 0))})`);
    else if (f < 72) { const u = n / 26; s += gedreht(HX - 900 * u * u - 120 * u, B - 14 - 620 * u - 100 * u * u, -190 * u, bei(0, 120, haus_(R)), 1 - 0.3 * Math.min(u, 1)); }
    /* Wolke pustet */
    const wx = mische(1500, 1000, haus(lin(f, 6, 20))) + 700 * Math.pow(lin(f, 70, 24), 2), bl = sanft(lin(f, 24, 6)) * (1 - sanft(lin(f, 58, 7)));
    if (f < 96) { const sx = 1 + 0.12 * sanft(lin(f, 20, 8)) * (f < 32 ? 1 : 1 - bl) - 0.06 * bl; s += bei(wx, 330, `<g transform="scale(${r1(sx * 100) / 100})">` + NATUR.wolke(0, 0, 360, { form: 1, strich: 5 * Q }) + gesicht(-40, -66, 0.86, MW(f), { raster: R, w: 5, ab: 44, mund: 44 }) + (bl > 0.3 ? ring(-92, -36, 11, INK, 0) : "") + "</g>"); if (bl > 0.1) s += strich([0, 1, 2, 3, 4].map(i => { const t = ((f * 0.09 + i * 0.37) % 1), x0 = wx - 150 - 620 * t, y0 = 330 + i * 78 + 60 * t; return `M${r1(x0)},${r1(y0)}q-60,${i % 2 ? 26 : -26} -120,0t-110,8`; }).join(""), 5); }
    /* Figur: hält sich fest, rennt hin, holt das Glas, rennt zurück */
    const p = spiel(f, { x: 860, y: B, g: G, blick: 312, wer: "lang-gewellt", saat: 3 }, [[28, 7, { blick: 270 }], [62, 8, { blick: 90 }], [HIN[0], "geh", RX - 250, { dauer: HIN[1] - HIN[0], lauf: true }], [NIMM + 8, 8, { blick: 270 }], [HER[0], "geh", 960, { dauer: HER[1] - HER[0], lauf: true, arme: [{ winkel: [40, 84], hand: "faust" }, { winkel: [40, 84], hand: "faust" }] }], [234, 9, { blick: 312 }]]);
    Object.assign(p, miene(f, [[0, "froh", { augen: "punkt", seh: [0.4, 0] }], [26, "staunt", { seh: [0.5, -0.6] }], [WEH[0], "sorge", { seh: [0.7, -0.6] }], [66, "ernst", { seh: [0.7, 0] }], [118, "froh", { augen: "punkt", seh: [0.7, -0.2] }], [HER[0], "ernst", { seh: [0.7, 0] }], [HER[1], "muehe", { seh: [0.6, 0.5] }], [PLOPP + 4, "staunt", { seh: [0.6, 0] }], [226, "froh", { augen: "punkt", seh: [0.6, 0] }]]));
    if (f >= 32 && f < 72) { const t = sanft(lin(f, 32, 6)) * (1 - sanft(lin(f, 62, 8))); p.lehne = (p.lehne || 0) + 14 * t * 1; p.arme = [0, 1].map(i => ({ von: {}, nach: { zu: [p.x - 40 + i * 30, B - 400 + i * 10 + 260 * 0], hand: "offen" }, t })); if (f < 62) p.arme = [0, 1].map(i => ({ von: {}, nach: { winkel: [96 + 8 * Math.sin(f * 1.1 + i), 12], hand: "offen" }, t })); }
    /* Glas: im Regal, in den Händen, ausgeschüttet */
    let J = J0, jw = 0, off = f >= HER[1] + 2; const nimm = f >= NIMM;
    if (f >= HIN[1] + 6 && f < NIMM) { const t = sanft(lin(f, NIMM - 14, 12)); p.arme = [0, 1].map(i => ({ von: {}, nach: { zu: [J0[0] - 66 + i * 14, J0[1] - 80 + i * 44], hand: "offen" }, t })); }
    if (nimm) { const t = sanft(lin(f, NIMM, 10)), r = p.blick * Math.PI / 180, vor = Math.sin(r), k = 1; const halt = [p.x + vor * 118, p.y - 170 + (p.huefte ? p.huefte[1] * G * 0.6 : 0)]; J = f < NIMM + 10 ? [mische(J0[0], p.x + 118, t), mische(J0[1], halt[1], t) - 30 * Math.sin(Math.PI * t)] : halt; const kip = sanft(lin(f, PLOPP - 10, 7)) * (1 - sanft(lin(f, 228, 9))); jw = -140 * kip; J = [J[0] - 10 * kip, J[1] - 130 * kip];
      const rr = jw * Math.PI / 180, q = (x, y) => [J[0] + x * Math.cos(rr) - (y + 80) * Math.sin(rr) + 0, J[1] - 80 + x * Math.sin(rr) + (y + 80) * Math.cos(rr)]; const s_ = vor < 0 ? 1 : -1; p.arme = [{ zu: q(s_ * 58, -46), hand: "faust" }, { zu: q(s_ * 58, -100), hand: "faust" }]; p.lehne = (p.lehne || 0); }
    const fig = stelle(p).svg, inh = f < PLOPP - 3 ? minihaus(R) : "";
    const topf = gedreht(J[0], J[1] - 80, jw, bei(0, 80, glas(0, 0, inh, 1, 0, off)));
    s += nimm ? fig + topf : topf + fig;
    /* Deckel fliegt weg, das Haus fällt heraus und wächst */
    if (off && f < HER[1] + 24) { const m = f - HER[1] - 2, u = m / 22; s += gedreht(J[0] + 40 + 150 * u, B - 350 - 420 * u + 760 * u * u, 340 * u, kiste(-54, -11, 108, 22, INK, 5)); }
    if (f >= PLOPP - 3) { const u = haus(lin(f, PLOPP - 3, 12)), m = f - PLOPP - 6, k = mische(0.3, 1, u), st = feder(m, 0.1, 0.8, 5); const x = mische(J[0] - 90, HX, u), y = mische(B - 170, B - 14, klemme(u * 1.3)); s = s.replace("<!--h-->", ""); const hs = `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(k * (1 + st) * 100) / 100} ${r1(k * (1 - st) * 100) / 100})">` + haus_(R, 1) + "</g>"; s += hs + staub(m + 4, HX - 170, B, 1, 6, 18) + staub(m + 4, HX + 170, B, 1, 6, 18) + schlag(m, HX, B - 390, 20, 6, Math.PI * 1.1, Math.PI * 1.9, 40); }
    return kamera(...kam, s);
  });
})();
/* ---- 1094 Tabelle im Eisfach --------------------------------------------- */
const p109eis = (() => {
  const { mime, miene: gesicht } = GESICHT, B = 940, G = 4.7, X0 = 700, FX = 1000, EIS = 60, REIN = 84, ZU = 96, JAHR = [120, 166], AUF = 176, STELL = 200, KNACK = 208, STOP = 6.9;
  const FACH = [FX + 24, 470, 272, 270], MT = mime("froh", [[10, 5, "selig"], [40, 5, "froh"], [EIS - 2, 3, "staunt"], [KNACK, 5, "lacht"], [236, 6, "selig"]], 5);
  /* Blatt mit Kopfzeile, Spalten und Gesicht; w Drehwinkel um die Hochachse: Breite schrumpft, hinten liegt Raster */
  const blatt = (R, m, w, neig, beine, sch = 0) => {
    const c = Math.cos(w), b = 92 * Math.max(Math.abs(c), 0.07), vorn = c > 0, X = x => r1(x / 92 * b + (vorn ? 1 : -1) * 0), Y = (x, y) => r1(y + sch * x / 92 * 10 * Math.sin(w));
    const P = [[-92, -214], [92, -214], [92, 0], [-92, 0]].map(([x, y]) => [b * x / 92, y + (x / 92) * 9 * Math.sin(w)]); let s = "";
    const [f1, f2] = beine; s += strich(`M${r1(-b * 0.45)},-2L${r1(f1[0])},${r1(f1[1])}h${vorn ? 18 : -18}M${r1(b * 0.45)},-2L${r1(f2[0])},${r1(f2[1])}h${vorn ? 18 : -18}`, 8);
    s += eck(P, vorn ? WEISS : R, 5.5);
    if (vorn) { s += eck([[-b, P[0][1]], [b, P[1][1]], [b, P[1][1] + 34], [-b, P[0][1] + 34]], INK, 3) + strich([-31, 31].map(x => `M${X(x)},-180V0`).join("") + [-146, -40].map(y => `M${r1(-b)},${y}H${r1(b)}`).join(""), 3.4) + form(`M${r1(-b * 0.96)},-143H${r1(b * 0.96)}V-43H${r1(-b * 0.96)}Z`, WEISS, 0.01) + kiste(X(37), -34, 48 * b / 92, 28, GRUEN, 0.01) + (Math.abs(c) > 0.3 ? `<g transform="scale(${r1(b / 92 * 100) / 100} 1)">` + gesicht(0, -98, 0.92, m, { raster: R, w: 5, ab: 40, mund: 40 }) + "</g>" : ""); }
    return `<g transform="rotate(${r1(neig)})">` + s + "</g>";
  };
  const eis = (R, k) => k <= 0 ? "" : [[-92, -214], [-40, -214], [10, -214], [62, -214]].map(([x, y], i) => form(`M${x},${y}h36L${x + 18},${y + (30 + (i * 37) % 34) * k}Z`, WEISS, 3.4)).join("") + strich(`M-84,${-20}l${26 * k},${-24 * k}M-84,-44l${16 * k},${10 * k}M84,-190l${-24 * k},${30 * k}M84,-150l${-30 * k},${-8 * k}M60,-8l${-14 * k},${-20 * k}`, 3.4);
  const kern = (x, y, k) => strich(`M${x - 9 * k},${y}h${18 * k}M${x},${y - 9 * k}v${18 * k}M${x - 6 * k},${y - 6 * k}l${12 * k},${12 * k}M${x - 6 * k},${y + 6 * k}l${12 * k},${-12 * k}`, 3);
  return film("p109e", 270, function (f, R) {
    const kam = lauf(f, [[0, [800, 700, 1.55]], [44, [860, 690, 1.4]], [REIN, [1040, 650, 1.6]], [ZU + 4, [1130, 610, 2.3]], [114, [1130, 610, 2.3]], [132, [900, 590, 1.12]], [168, [900, 590, 1.12]], [194, [900, 660, 1.4]], [KNACK, [760, 710, 1.75]], [234, [850, 660, 1.4]], [262, [880, 650, 1.35]]]); sicht(kam[2]);
    let s = steg(180, 1500, B - 36, B + 40, 36, 30);
    /* Fenster: ein Jahr zieht vorbei */
    const j = lin(f, JAHR[0], JAHR[1] - JAHR[0]) * 4, zeit = Math.floor(j) % 4, WX = 250, WY = 270;
    s += kiste(WX - 16, WY - 16, 342, 352, WEISS, 5.5) + kiste(WX, WY, 310, 320, WEISS, 5) + `<clipPath id="p109ew"><rect x="${WX}" y="${WY}" width="310" height="320"/></clipPath><g clip-path="url(#p109ew)">` + strich(`M${WX + 155},${WY + 330}V${WY + 190}M${WX + 155},${WY + 220}l-60,-66M${WX + 155},${WY + 200}l54,-74M${WX + 155},${WY + 190}l-14,-90M${WX + 112},${WY + 172}l-36,-6M${WX + 190},${WY + 152}l40,-2`, 10);
    const krone = zeit === 0 || zeit === 3 ? 1 : 0; if (krone) s += rundform([[WX + 60, WY + 180], [WX + 50, WY + 100], [WX + 110, WY + 44], [WX + 190, WY + 40], [WX + 260, WY + 96], [WX + 252, WY + 178], [WX + 156, WY + 206]], WEISS, 5) + (zeit === 3 ? [[100, 90], [150, 70], [205, 96], [120, 150], [180, 140], [228, 150], [76, 140]].map(([x, y]) => ring(WX + x, WY + y, 8, WEISS, 3) + ring(WX + x, WY + y, 2.4, INK, 0)).join("") : strich([[100, 90], [150, 70], [205, 96], [120, 150], [180, 140], [226, 150]].map(([x, y]) => `M${WX + x},${WY + y}q12,-14 24,0`).join(""), 3.5));
    if (zeit === 1) s += [[60, 60], [120, 150], [200, 90], [250, 190], [90, 230], [180, 250], [30, 180]].map(([x, y], i) => { const u = (y + (f - 130) * 9) % 330; return gedreht(WX + x + 16 * Math.sin(f * 0.4 + i), WY + u, f * 14 + i * 50, form("M-11,0Q0,-10 11,0Q0,10 -11,0Z", WEISS, 3.4)); }).join("");
    if (zeit === 2) s += form(`M${WX},${WY + 330}V${WY + 280}q80,-26 155,-10t160,-6V${WY + 330}Z`, WEISS, 5) + Array.from({ length: 14 }, (_, i) => { const u = (zufall(i) * 330 + f * 7) % 330; return ring(WX + 14 + zufall(i + 20) * 284 + 8 * Math.sin(f * 0.3 + i), WY + u, 5, WEISS, 3); }).join("");
    if (zeit === 3 || zeit === 0) { s += ring(WX + 262, WY + 52, 24, WEISS, 4.5); }
    s += "</g>" + strich(`M${WX + 155},${WY}V${WY + 320}M${WX},${WY + 160}H${WX + 310}`, 5) + kiste(WX - 34, WY + 336, 378, 16, WEISS, 5);
    /* Schrank mit Eisfach */
    const [ex, ey, eb, eh] = FACH, tuer = f < EIS ? 0 : f < ZU ? sanft(lin(f, EIS - 14 + 14, 10)) * (1 - sanft(lin(f, REIN + 4, 8))) : sanft(lin(f, AUF - 14, 9)) * (1 - sanft(lin(f, STELL + 4, 10)));
    s += kiste(FX, 440, 320, B - 460, WEISS, 6) + strich(`M${FX + 26},${B - 14}v-6M${FX + 294},${B - 14}v-6M${FX},${ey + eh + 22}H${FX + 320}`, 5) + strich(`M${FX + 34},800V880`, 10) + kiste(ex, ey, eb, eh, tuer > 0.02 ? INK : WEISS, 5);
    /* Lage der Tabelle */
    const w0 = f < 12 ? 0 : f < 38 ? PI2 * sanft((f - 12) / 24) : f < 46 ? 0 : 5.5 * Math.pow(lin(f, 46, EIS - 46), 1.3), wS = 5.5, w = f < 46 ? w0 : f < EIS ? w0 : f < KNACK ? wS : wS + (PI2 * 2 - wS) * haus(lin(f, KNACK, 26));
    const huepf = f < EIS ? 26 * Math.abs(Math.sin(f * 0.26)) : f > 234 ? 0 : f > KNACK ? 34 * Math.sin(Math.PI * klemme((f - KNACK) / 22)) : 0, neig = f < EIS ? 7 * Math.sin(f * 0.26) : f < KNACK ? 7 * Math.sin(EIS * 0.26) : f < 236 ? 7 * Math.sin(EIS * 0.26) * (1 - lin(f, KNACK, 14)) : -8 * sanft(lin(f, 236, 8)), HE = 26 * Math.abs(Math.sin(EIS * 0.26));
    const drin = [ex + eb / 2 + 4, ey + eh - 28]; let T = [X0, B - 34 - huepf];
    /* Figur: schnappt sie mitten in der Drehung, stellt sie hinein, holt sie heraus */
    const p = spiel(f, { x: 960, y: B, g: G, blick: 300, wer: "tolle", saat: 4 }, [[46, "geh", 886, { dauer: 11 }], [EIS + 3, 9, { blick: 90 }], [REIN + 14, 9, { blick: 40 }], [JAHR[0], 9, { blick: 330 }], [AUF - 24, 9, { blick: 90 }], [AUF + 8, 10, { blick: 270 }], [222, 9, { blick: 312 }]]);
    if (f < 46) p.kopf = { neig: 5 * Math.sin(f * 0.26) };
    const holt = f >= EIS && f < REIN, bringt = f >= AUF && f < STELL, HAND = (dx, dy) => [dx, dy]; let halten = 0;
    const halt = () => { const r = p.blick * Math.PI / 180; return [p.x + Math.sin(r) * 148, B - 178 + 30 * Math.cos(r)]; };
    if (f >= EIS && f < REIN) { const a = halt(), z = sanft(lin(f, REIN - 9, 9)), an = sanft(lin(f, EIS, 5)); T = [mische(mische(X0, a[0], an), drin[0], z), mische(mische(B - 34 - HE, a[1], an), drin[1], z)]; halten = 1; }
    else if (f >= REIN && f < AUF) { T = drin; halten = f < REIN + 5 ? 1 - sanft(lin(f, REIN, 5)) : f > AUF - 7 ? sanft(lin(f, AUF - 7, 7)) : 0; }
    else if (f >= AUF && f < STELL + 8) { const a = halt(), z = sanft(lin(f, AUF, 8)), u = sanft(lin(f, STELL - 6, 6)); T = [mische(mische(drin[0], a[0], z), X0, u), mische(mische(drin[1], a[1], z), B - 34, u)]; halten = 1 - sanft(lin(f, STELL, 7)); }
    if (halten > 0) { const v = p.blick > 180 ? 1 : -1; p.arme = [0, 1].map(i => ({ von: {}, nach: { zu: [T[0] + v * (p.x < T[0] === (v < 0) ? 44 : 44) + (i ? 0 : 6) * v, T[1] - (i ? 60 : 118)], hand: "faust" }, t: halten })); }
    /* Tür zu und auf */
    const tz = f >= REIN + 2 && f < ZU + 4 ? sanft(lin(f, REIN + 4, 6)) * (1 - sanft(lin(f, ZU - 2, 6))) : 0; if (tz) p.arme = [{ von: {}, nach: { zu: [ex + 6, 640], hand: "offen" }, t: tz }, {}];
    if (f >= AUF - 20 && f < AUF - 6) { const t = sanft(lin(f, AUF - 20, 6)) * (1 - sanft(lin(f, AUF - 10, 4))); p.arme = [{ von: {}, nach: { zu: [ex + 6, 640], hand: "faust" }, t }, {}]; }
    if (f >= 238) { const t = sanft(lin(f, 238, 7)), k = Math.abs(Math.sin((f - 238) * 0.6)) * (f < 262 ? 1 : 0.5), m = koerperpunkt(p, 0, 20, 50); p.arme = [-1, 1].map(i => ({ von: {}, nach: { zu: [m[0] + i * (6 + 26 * k), m[1]], hand: "offen" }, t })); }
    Object.assign(p, miene(f, [[0, "froh", { augen: "punkt", seh: [0.5, 0.3] }], [30, "froh"], [48, "ernst", { seh: [0.6, 0.3] }], [REIN, "ruhig", { seh: [0.6, 0] }], [JAHR[0], "ruhig", { seh: [0.7, -0.3] }], [140, "ratlos", { seh: [0.2, 0] }], [AUF - 22, "ruhig", { seh: [0.6, 0] }], [STELL, "ruhig", { seh: [0.6, 0.4] }], [KNACK, "staunt", { seh: [0.6, 0.3] }], [236, "froh"]]));
    const tanz = f < EIS || f >= KNACK, gef = f >= REIN + 4 && f < KNACK ? klemme((f - REIN - 4) / 22) : 0, fz = [[-34, 32 + (f < EIS ? huepf : 0)], [34 + 14 * (f < EIS ? Math.sin(f * 0.26) : 0.4), 26 + huepf * 0.4]];
    const beine = f < EIS || f >= KNACK ? (f >= 236 ? [[-34, 32], [40, 32]] : [[-20, 30 + huepf * 0.5], [30 + 18 * Math.sin(f * 0.26), 20 + huepf * 0.2]]) : [[-20, 30], [44, 16]];
    const zitt = f >= STELL + 3 && f < KNACK ? 3 * Math.sin(f * 3) : 0;
    const TAB = bei(T[0] + zitt, T[1], blatt(R, MT(gef > 0 ? EIS + 8 : f), w, neig, beine) + (gef ? `<g transform="rotate(${r1(neig)}) scale(${r1(Math.max(Math.abs(Math.cos(w)), 0.4) * 100) / 100} 1)">` + eis(R, gef) + "</g>" : ""));
    const sichtbar = !(f >= ZU + 2 && f < AUF - 14);
    const inFach = f >= REIN - 6 && f < AUF + 4;
    if (inFach) s += `<clipPath id="p109ef"><rect x="${ex}" y="${ey}" width="${eb}" height="${eh}"/></clipPath>` + (tuer > 0.02 || !sichtbar ? "" : "") + kiste(ex, ey, eb, eh, INK, 5) + `<g clip-path="url(#p109ef)">` + form(`M${ex},${ey + eh}V${ey + eh - 16}q34,-14 68,0t68,0t68,0t68,0V${ey + eh}Z`, WEISS, 4) + "</g>";
    if (f >= REIN && f < AUF) s += TAB;
    /* Tür mit Glasscheibe: links angeschlagen wäre im Weg, deshalb rechts */
    const tb = eb * Math.cos(tuer * 1.45), glasT = `<g transform="translate(${ex + eb} ${ey}) scale(${r1(tuer > 0.02 ? -Math.max(tb / eb, 0.12) * 1000 : -1000) / 1000} 1)">`;
    const rahmen = form(`M0,0H${eb}V${eh}H0ZM26,26V${eh - 26}H${eb - 26}V26Z`, WEISS, 5).replace("<path", '<path fill-rule="evenodd"') + strich(`M${eb - 13},90V180`, 9);
    if (inFach || tuer > 0.02) { s += `<g transform="translate(${ex + eb} ${ey}) skewY(${r1(tuer * 14)}) scale(${r1(-(tuer > 0.02 ? Math.max(Math.cos(tuer * 1.45), 0.12) : 1) * 1000) / 1000} 1)">` + rahmen + "</g>"; }
    else s += kiste(ex, ey, eb, eh, INK, 5) + form(`M${ex},${ey + eh}V${ey + eh - 16}q34,-14 68,0t68,0t68,0t68,0V${ey + eh}Z`, WEISS, 4) + `<g transform="translate(${ex + eb} ${ey}) scale(-1 1)">` + rahmen + "</g>";
    if (gef && f < AUF - 10) s += [[36, 60, 1.3], [230, 80, 1.1], [44, 200, 1], [226, 214, 1.4], [210, 40, 0.8]].map(([x, y, k], i) => { const g = klemme((f - ZU - i * 3) / 8); return g > 0 ? strich(`M${ex + x - 11 * k * g},${ey + y}h${22 * k * g}M${ex + x},${ey + y - 11 * k * g}v${22 * k * g}`, 4, WEISS) + strich(`M${ex + x - 8 * k * g},${ey + y - 8 * k * g}l${16 * k * g},${16 * k * g}M${ex + x - 8 * k * g},${ey + y + 8 * k * g}l${16 * k * g},${-16 * k * g}`, 3, WEISS) : ""; }).join("");
    const FIG = stelle(p).svg; s += FIG; if (!(f >= REIN && f < AUF)) s += TAB;
    if (halten > 0.5) stelle({ ...p, ding: "@@" }).haende.forEach(h => { s += rundform([[-5, -4], [5, -5], [6.5, 3], [0, 6.5], [-6.5, 3]].map(([x, y]) => [h[0] + x * G, h[1] + y * G]), WEISS, 5); });
    /* das Eis springt ab */
    if (f >= KNACK && f < KNACK + 26) { const m = f - KNACK; s += Array.from({ length: 12 }, (_, i) => { const a = -Math.PI * (0.05 + 0.9 * i / 11), v = 11 + 7 * zufall(i), x = X0 + Math.cos(a) * (50 + v * m), y = Math.min(B - 120 + Math.sin(a) * (60 + v * m) + 0.95 * m * m, B - 4); return gedreht(x, y, m * 20 * (i % 2 ? 1 : -1), eck([[-11, -8], [10, -11], [7, 11]], WEISS, 3.6)); }).join("") + schlag(m, X0, B - 140, 130, 11, 0, PI2, 36); }
    /* Töne zum Tanz */
    if (f < EIS + 4 || f > 210) s += [0, 1, 2].map(i => { const t = ((f + i * 17) % 50) / 50, z = f < EIS + 4 ? 1 : f > 262 ? 0 : 1; if (f > EIS && f < 212) return ""; const x = X0 - 190 + i * 34 - 60 * t, y = B - 260 - 130 * t, k = Math.sin(Math.PI * t); return k > 0.1 && z ? `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(k * 100) / 100})">` + ring(0, 0, 11, INK, 0) + strich("M10,0V-50q18,4 18,22", 5) + "</g>" : ""; }).join("");
    return kamera(...kam, s);
  });
})();
/* ---- 1095 Foto vor der Baustelle ----------------------------------------- */
const p109foto = (() => {
  const B = 930, G = 4.6, KLICK = 24, STOCK = [2, 62, 84, 106, 128, 150, 170], HX = 1330, HB = 400, SH = 92, DACH = 190, WEG = 214;
  /* Kran: Mast bei x, Ausleger dreht sich (Verkürzung), Last am Haken */
  const kran = (dreh, last, haken) => { const c = Math.cos(dreh), L = 430 * c, K = -130 * c, T = -720; let s = strich("M-20,0V-700M20,0V-700" + Array.from({ length: 11 }, (_, i) => `M-20,${-i * 64}L20,${-i * 64 - 64}M20,${-i * 64}L-20,${-i * 64 - 64}`).join(""), 5) + kiste(-46, -14, 92, 16, INK, 4) + eck([[-16, T], [0, T - 80], [16, T]], WEISS, 5); s += kiste(-24, T, 48, 44, WEISS, 5) + strich(`M${r1(K)},${T}H${r1(L)}M${r1(K)},${T - 24}H${r1(L)}` + Array.from({ length: 9 }, (_, i) => `M${r1(L * i / 9)},${T}L${r1(L * (i + 0.5) / 9)},${T - 24}L${r1(L * (i + 1) / 9)},${T}`).join("") + `M0,${T - 80}L${r1(L * 0.8)},${T - 24}M0,${T - 80}L${r1(K)},${T - 24}`, 4) + kiste(K - 22, T, 44, 50, INK, 4); const x = L * 0.82; s += strich(`M${r1(x)},${T}V${r1(T + haken)}`, 3.5) + (last ? kiste(x - 62, T + haken + 24, 124, 26, WEISS, 5) + strich(`M${r1(x)},${r1(T + haken)}L${r1(x - 54)},${r1(T + haken + 24)}M${r1(x)},${r1(T + haken)}L${r1(x + 54)},${r1(T + haken + 24)}`, 3.5) : strich(`M${r1(x)},${r1(T + haken)}q12,10 0,20q-12,2 -12,-8`, 4)); return s; };
  const stockwerk = (i, fertig, f) => { let s = kiste(-HB / 2, -SH, HB, SH, WEISS, 5); for (let k = 0; k < 4; k++) { const x = -HB / 2 + 26 + k * 94; s += k === 1 && i === 0 ? kiste(x + 4, -70, 54, 70, INK, 4) : kiste(x, -SH + 18, 62, 54, fertig ? WEISS : INK, 4) + (fertig ? strich(`M${x + 31},${-SH + 18}V${-SH + 72}`, 3.5) : ""); } return s; };
  /* die ganze Baustelle zum Zeitpunkt t (t = KLICK ist der Stand auf dem Foto) */
  const baustelle = (t, R) => {
    const da = STOCK.filter(q => t >= q).length; let s = bei(560, 250, NATUR.wolke(0, 0, 230, { form: 1, strich: 5 * Q }));
    const weg = t < WEG ? 0 : Math.pow(lin(t, WEG, 34), 2) * 1200, i0 = STOCK.findIndex(q => t < q), z = i0 < 0 ? 0 : i0 ? STOCK[i0 - 1] : 0, n = i0 < 0 ? DACH : STOCK[i0], u = klemme((t - z) / (n - z)), dreh = 0.95 - 0.95 * sanft(klemme(u * 2)), ab = sanft(klemme(u * 2 - 1)), Z = B - 60 - da * SH - (B - 60 - 720) - 50;
    s += bei(1010 - weg * 1.2, B - 40, kran(t >= DACH ? 0.9 : dreh, t < DACH && t > 2, t >= DACH ? 90 : mische(90, Math.max(Z, 110), ab)));
    for (let i = 0; i < da; i++) { const m = t - STOCK[i]; const k = m < 14 ? 1 + feder(m, 0.09, 1, 4) : 1; s += `<g transform="translate(${HX} ${r1(B - 40 - i * SH)}) scale(1 ${r1(k * 1000) / 1000})">` + stockwerk(i, t >= DACH + i * 3) + "</g>"; }
    if (t < DACH) s += strich([-HB / 2 + 20, -70, 70, HB / 2 - 20].map(x => `M${HX + x},${B - 40 - da * SH}v-34`).join(""), 6);
    else { const m = fall(t, DACH, 8); s += bei(HX, B - 40 - 7 * SH - 400 * (1 - m), eck([[-HB / 2 - 36, 0], [0, -120], [HB / 2 + 36, 0]], INK, 6)); }
    if (t < 200) s += strich(`M${HX - 260},${B - 40}V${B - 40 - Math.min(da + 1, 7) * SH}M${HX - 226},${B - 40}V${B - 40 - Math.min(da + 1, 7) * SH}` + Array.from({ length: Math.min(da + 1, 7) }, (_, i) => `M${HX - 266},${B - 60 - i * SH}H${HX - 204}`).join(""), 5);
    return s;
  };
  return film("p109b", 270, function (f, R, S) {
    /* Tafel mit dem Foto: Mitte (430, 560), Maßstab des Fotos k; die Kamera steht zuerst so nah davor, dass nur das Foto zu sehen ist */
    const FK = 0.36, FM = [470, 610], FB = 1920 * FK, FH = 1080 * FK, K0 = 1 / FK;
    const u = f < 36 ? 0 : fahrt(f, 36, 34, 0.3), kam = f < 40 ? [FM[0], FM[1], K0] : zoomt(sanft(lin(f, 36, 36)), [FM[0], FM[1], K0], [960, 540, 0.98]);
    if (f < KLICK) { sicht(1); const d = 30; let s = steg(700, 1780, B - 60, B + 20, 40, 28) + baustelle(f, R); s = kamera(960, 540, 1, s); const e = [[80, 70, 1, 1], [1840, 70, -1, 1], [80, 1010, 1, -1], [1840, 1010, -1, -1]]; return s + strich(e.map(([x, y, a, b]) => `M${x + a * 110},${y}H${x}V${y + b * 110}`).join("") + "M920,540H1000M960,500V580", 9); }
    /* Aufnahme: einmal gezeichnet, danach ändert sich nichts mehr daran */
    if (!S.foto) { const q = Q; Q = 1; S.foto = steg(700, 1780, B - 60, B + 20, 40, 28) + baustelle(KLICK, R); Q = q; }
    sicht(kam[2] > 1.4 ? 1 : kam[2]); const dick = Q; let s = "";
    if (kam[2] < 2.7) { s += steg(700, 1780, B - 60, B + 20, 40, 28) + baustelle(f, R) + staub(f - DACH - 8, HX - 200, B - 40 - 7 * SH, 0.8, 5, 14) + staub(f - DACH - 8, HX + 200, B - 40 - 7 * SH, 0.8, 5, 14); }
    /* wer jetzt oben wohnt */
    if (f >= 218) { const a = haus(lin(f, 218, 10)), wx = HX + 88, wy = B - 40 - 5 * SH; s += `<clipPath id="p109bw"><rect x="${wx - 60}" y="${wy - SH - 70}" width="120" height="${SH + 50}"/></clipPath>` + kiste(wx - 22 - 0, wy - SH + 18, 62, 54, INK, 4) + `<g clip-path="url(#p109bw)">` + stelle({ x: wx + 9, y: wy + 134 + 80 * (1 - a), g: 2, blick: 330, wer: "glatze-mit-glanz", ...MIENE.froh, arme: [{}, { von: {}, nach: { winkel: [128, 20 + 22 * Math.sin((f - 224) * 0.5) * (f < 260 ? 1 : 0)], hand: "offen" }, t: sanft(lin(f, 224, 8)) }], strich: 4 * Q }).svg + "</g>" + kiste(wx - 28, wy - 20, 74, 10, WEISS, 4); }
    s += steg(60, 860, B - 20, B + 62, 40, 30);
    s += kiste(FM[0] - 250, FM[1], 26, B - FM[1] + 20, WEISS, 5) + kiste(FM[0] + 224, FM[1], 26, B - FM[1] + 20, WEISS, 5);
    s += kiste(FM[0] - FB / 2 - 26, FM[1] - FH / 2 - 26, FB + 52, FH + 52, INK, 5) + `<clipPath id="p109bf"><rect x="0" y="0" width="1920" height="1080"/></clipPath><g transform="translate(${FM[0] - FB / 2} ${FM[1] - FH / 2}) scale(${FK})"><g clip-path="url(#p109bf)"><rect width="1920" height="1080" fill="${WEISS}"/>` + (kam[2] < 1.6 ? S.duenn || (S.duenn = S.foto.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(+w * 1.7)}"`)) : S.foto) + `</g></g>`;
    s += kiste(FM[0] - FB / 2, FM[1] - FH / 2, FB, FH, "none", 5) + eck([[FM[0] + FB / 2 - 62, FM[1] - FH / 2 - 44], [FM[0] + FB / 2 + 44, FM[1] - FH / 2 - 44], [FM[0] + FB / 2 + 44, FM[1] - FH / 2 + 22], [FM[0] + FB / 2 - 62, FM[1] - FH / 2 + 22]], GRUEN, 5) + strich(`M${FM[0] + FB / 2 - 36},${FM[1] - FH / 2 - 11}l18,18l36,-38`, 8);
    /* Figur mit dem Fotoapparat: vergleicht Bild und Haus */
    const p = spiel(f, { x: 900, y: B + 44, g: G, blick: 48, wer: "baskenmuetze", saat: 2 }, [[96, 9, { blick: 312 }], [120, 9, { blick: 48 }], [196, 9, { blick: 312 }], [212, 8, { blick: 48 }], [238, 9, { blick: 318 }]]);
    Object.assign(p, miene(f, [[0, "froh", { augen: "punkt", seh: [0.6, -0.4] }], [90, "staunt", { seh: [0.7, -0.5] }], [104, "ratlos", { seh: [0.8, -0.2] }], [126, "staunt", { seh: [0.7, -0.6] }], [160, "sorge", { seh: [0.7, -0.8] }], [200, "ratlos", { seh: [0.8, -0.2] }], [220, "staunt", { seh: [0.6, -0.6] }], [242, "ratlos", { seh: [0.8, -0.1] }]]));
    const kratz = sanft(lin(f, 244, 9)); p.arme = [0, 1].map(i => ({ zu: koerperpunkt(p, i ? 9 : -9, 16, 48), hand: "faust" })); if (kratz) p.arme[1] = { von: p.arme[1], nach: { zu: [p.x + 17 * G, B + 44 - 86 * G + 5 * Math.sin(f * 0.9) * (f < 262 ? 1 : 0)], hand: "offen" }, t: kratz };
    const m = koerperpunkt(p, 0, 17, 50), sb = Math.max(Math.abs(Math.cos(p.blick * Math.PI / 180)), 0.5); s += stelle({ ...p, ding: strich(`M${r1(m[0] - 40 * sb)},${r1(m[1] - 14)}L${r1(p.x - 36)},${r1(B + 44 - 60 * G)}M${r1(m[0] + 40 * sb)},${r1(m[1] - 14)}L${r1(p.x + 36)},${r1(B + 44 - 60 * G)}`, 4) + kiste(m[0] - 46 * sb, m[1] - 26, 92 * sb, 56, INK, 4) + ring(m[0], m[1] + 3, 18, WEISS, 5) + ring(m[0], m[1] + 3, 8, INK, 0) }).svg;
    /* Blitz */
    let o = kamera(...kam, s); if (f < KLICK + 5) { const t = (f - KLICK) / 5; o += `<rect width="${W}" height="${r1(H * 0.5 * (1 - t))}" fill="${INK}"/><rect y="${r1(H - H * 0.5 * (1 - t))}" width="${W}" height="${r1(H * 0.5 * (1 - t))}" fill="${INK}"/>`; }
    return o;
  });
})();
/* ---- 1096 Tapeten mit Klinken -------------------------------------------- */
const p109tapete = (() => {
  const B = 930, G = 4.7, X0 = 470, X1 = 1450, Y0 = 190, Y1 = 890, KX = [0, 1, 2, 3, 4].map(i => 1486 + i * 0), LAGE = [null, [12, 40], [48, 72], [78, 98], [104, 122]], ZIEH = 156, KY = i => 400 + i * 84;
  const muster = [
    R => strich([0, 1, 2, 3, 4, 5, 6].flatMap(i => [0, 1, 2, 3].map(j => `M${X0 + 70 + i * 140},${Y0 + 90 + j * 180}m-22,0h44m-22,-22v44`)).join(""), 4),
    R => Array.from({ length: 7 }, (_, i) => kiste(X0 + 35 + i * 140, Y0, 70, Y1 - Y0, R, 3)).join(""),
    R => Array.from({ length: 21 }, (_, n) => { const i = n % 7, j = Math.floor(n / 7), x = X0 + 70 + i * 140, y = Y0 + 120 + j * 230 + (i % 2) * 60; return [0, 1, 2, 3, 4].map(k => { const a = k * PI2 / 5 - Math.PI / 2; return ring(x + 24 * Math.cos(a), y + 24 * Math.sin(a), 15, WEISS, 3.5); }).join("") + ring(x, y, 9, INK, 0); }).join(""),
    R => strich(Array.from({ length: 8 }, (_, j) => { let d = `M${X0},${Y0 + 60 + j * 88}`; for (let i = 0; i < 14; i++) d += `l35,${i % 2 ? 36 : -36}l35,${i % 2 ? -36 : 36}`; return d; }).join(""), 4),
    R => Array.from({ length: 28 }, (_, n) => { const i = n % 7, j = Math.floor(n / 7), x = X0 + 70 + i * 140, y = Y0 + 90 + j * 176; return eck([[x, y - 44], [x + 40, y], [x, y + 44], [x - 40, y]], (i + j) % 2 ? R : WEISS, 3.5); }).join("")];
  /* was damals an der Wand hing */
  const deko = [f => "", f => "",
    (f, n) => { const w = n < 0 ? 0 : 13 * Math.exp(-n / 26) * Math.cos(n * 0.32); return gedreht(740, 330, w, strich("M0,-6L-56,40M0,-6L56,40", 3.5) + kiste(-100, 40, 200, 150, WEISS, 6) + kiste(-84, 56, 168, 118, WEISS, 4) + strich("M-78,160l46,-66l34,40l22,-26l50,52", 4.5) + ring(46, 84, 13, WEISS, 4)) + ring(740, 324, 6, INK, 0) + kiste(960, 640, 300, 20, WEISS, 5) + strich("M990,660v34M1230,660v34", 6) + form("M1040,640q-26,-40 -4,-76h60q22,36 -4,76Z", WEISS, 5) + strich("M1066,564q-10,-70 -50,-96M1066,564q4,-70 40,-110M1066,564V460", 4.5) + [[1010, 462], [1066, 446], [1110, 448]].map(([x, y]) => rundform([[x - 18, y], [x, y - 20], [x + 18, y], [x, y + 18]], WEISS, 4)).join("") + kiste(1160, 570, 62, 70, WEISS, 5) + strich("M1191,570V548M1174,592h34M1174,612h34", 4); },
    f => "", f => gedreht(960, 330, 0, "")];
  const klinke = (y, an, fill) => kiste(X1 - 4, y - 30, 40, 60, WEISS, 4.5) + `<g transform="translate(${X1 + 14} ${y}) rotate(${r1(an)})">` + form("M-9,-9H50V9H-9Z", fill, 4.5) + "</g>" + ring(X1 + 14, y, 5, INK, 0);
  return film("p109t", 270, function (f, R) {
    const kam = lauf(f, [[0, [1130, 610, 1.4]], [40, [860, 600, 1.2]], [124, [980, 570, 1.05]], [140, [1420, 600, 2]], [ZIEH + 2, [1420, 600, 2]], [180, [980, 570, 1.05]], [262, [960, 570, 1.08]]]); sicht(kam[2]);
    let s = steg(330, 1790, B - 40, B + 40, 40, 30) + kiste(X0 - 40, Y0 - 34, X1 - X0 + 240, B - Y0 + 4, WEISS, 6) + kiste(X0 - 60, Y0 - 58, X1 - X0 + 280, 26, WEISS, 5);
    const voll = i => i === 0 ? 1 : fahrt(f, LAGE[i][0], LAGE[i][1] - LAGE[i][0], 0.12), schwung = f < ZIEH ? 0 : haus(lin(f, ZIEH, 22)) , wink = schwung * 1.42 + feder(f - ZIEH - 20, 0.05, 0.5, 9), kn = f >= ZIEH ? f - ZIEH : -1;
    const lagen_ = i => { const v = voll(i); if (v <= 0) return ""; const l2r = i % 2 === 0, a = l2r ? X0 : mische(X1, X0, v), b = l2r ? mische(X0, X1, v) : X1; return `<clipPath id="p109tc${i}"><rect x="${r1(a)}" y="${Y0}" width="${r1(b - a)}" height="${Y1 - Y0}"/></clipPath><g clip-path="url(#p109tc${i})">` + kiste(X0, Y0, X1 - X0, Y1 - Y0, WEISS, 5) + muster[i](R) + deko[i](f, kn - 8) + "</g>" + kiste(a, Y0, b - a, Y1 - Y0, "none", 5) + (v < 1 ? kiste((l2r ? b : a) - 13, Y0 - 8, 26, Y1 - Y0 + 16, WEISS, 5) : ""); };
    const oberste = [4, 3, 2, 1, 0].find(i => voll(i) >= 1), start = schwung > 0 ? 2 : oberste;
    for (let i = start; i < 5; i++) if (!(schwung > 0 && i > 2)) s += lagen_(i);
    /* Klinken am Rand, eine je Fassung */
    for (let i = 0; i < 5; i++) { if (i && voll(i) < 1 && i % 2 === 0) continue; if (i && voll(i) <= 0.03) continue; if (schwung > 0 && i > 2) continue; const m = i ? f - LAGE[i][i % 2 ? 0 : 1] : 99, u = m < 10 ? haus(klemme(m / 8)) : 1; s += `<g transform="translate(${r1(-50 * (1 - u))} 0)">` + klinke(KY(i), i === 2 ? 38 * sanft(lin(f, ZIEH - 8, 5)) * (1 - sanft(lin(f, ZIEH + 16, 8))) : 0, i === 2 ? GRUEN : INK) + "</g>"; }
    /* Figur mit der Rolle: rennt hin und her */
    const p = spiel(f, { x: X1 + 30, y: B + 6, g: G, blick: 270, wer: "stirnband", saat: 5 }, [[LAGE[1][0], "geh", X0 - 30, { dauer: 28, lauf: true }], [41, 7, { blick: 90 }], [LAGE[2][0], "geh", X1 + 30, { dauer: 24, lauf: true }], [73, 5, { blick: 270 }], [LAGE[3][0], "geh", X0 - 30, { dauer: 20, lauf: true }], [99, 5, { blick: 90 }], [LAGE[4][0], "geh", X1 + 30, { dauer: 18, lauf: true }], [124, "geh", 1622, { dauer: 12 }], [136, 7, { blick: 270 }], [178, 9, { blick: 300 }], [236, 9, { blick: 330 }]]);
    const q = p;
    Object.assign(q, miene(f, [[0, "froh", { augen: "punkt", seh: [0.6, 0] }], [40, "ernst", { seh: [0.6, 0] }], [78, "muehe", { seh: [0.6, 0] }], [128, "ratlos", { seh: [0.6, 0] }], [146, "ernst", { seh: [0.6, 0.2] }], [ZIEH + 2, "staunt", { seh: [0.7, 0] }], [186, "staunt", { seh: [0.7, -0.4] }], [206, "froh", { augen: "punkt", seh: [0.7, -0.3] }], [240, "froh"]]));
    if (f < 124) { const li = q.blick > 180, dabei = [1, 2, 3, 4].find(i => f >= LAGE[i][0] && f < LAGE[i][1]), rx = dabei ? (dabei % 2 ? mische(X1, X0, voll(dabei)) : mische(X0, X1, voll(dabei))) : null; const hx = q.x + (li ? -1 : 1) * 96; q.arme = dabei ? [0, 1].map(i => ({ zu: [klemme(rx, q.x - 130, q.x + 130), B - (i ? 200 : 330)], hand: "faust" })) : f < LAGE[1][0] ? [0, 1].map(i => ({ zu: [q.x - 73, B - (i ? 200 : 330)], hand: "faust" })) : [{}, {}]; q.lehne = dabei ? 8 : 0; }
    else if (f >= 138) { const t = sanft(lin(f, 142, 8)), zug = sanft(lin(f, ZIEH - 4, 8)), los = sanft(lin(f, ZIEH + 16, 9)), K = [X1 + 56 + 14 * zug, KY(2) + 24 * zug]; q.arme = [0, 1].map(i => i === 1 ? { von: { von: {}, nach: { zu: K, hand: "faust" }, t }, nach: {}, t: los } : {}); q.lehne = -9 * zug * (1 - los); if (los >= 1) { const w = sanft(lin(f, 196, 9)) * (1 - 0 * f); q.arme = hueften(q.x, B + 6, G).map(h => ({ von: {}, nach: h, t: w })); } }
    /* Türblatt aus den beiden jüngeren Fassungen, links angeschlagen */
    if (schwung > 0) { const b = (X1 - X0) * Math.cos(wink), d = 150 * Math.sin(wink), vorn = Math.cos(wink) > 0; for (const [o, r] of [[14, 3], [0, 4]]) s += eck([[X0 - o, Y0], [X0 + b - o, Y0 - d * 0.5], [X0 + b - o, Y1 + d * 0.5], [X0 - o, Y1]], WEISS, 5); s += `<g transform="translate(${X0} 0)">` + strich([0.2, 0.4, 0.6, 0.8].map(k => `M${r1(b * k)},${r1(Y0 - d * 0.5 * k)}L${r1(b * k)},${r1(Y1 + d * 0.5 * k)}`).join(""), 3) + "</g>"; if (f < ZIEH + 18) s += strich([0.2, 0.5, 0.8].map(k => `M${r1(X0 + b + 40)},${r1(mische(Y0, Y1, k))}h${r1(120 * (1 - schwung) + 20)}`).join(""), 5) ; }
    s += stelle(q).svg;
    /* Rolle in den Händen */
    if (f < LAGE[1][0]) s += kiste(q.x - 86, Y0 - 8, 26, Y1 - Y0 + 16, WEISS, 5) + stelle({ ...q, ding: "@@" }).haende.map(h => rundform([[-5, -4], [5, -5], [6.5, 3], [0, 6.5], [-6.5, 3]].map(([a, b]) => [h[0] + a * G, h[1] + b * G]), WEISS, 5)).join("");
    s += staub(f - ZIEH - 18, X0 + 60, B, 1, 6, 18) + schlag(f - ZIEH, X1 - 6, KY(2), 26, 5, Math.PI * 0.7, Math.PI * 1.3, 30);
    return kamera(...kam, s);
  });
})();
/* ---- 1097 Abgerissene Blätter im Ordner ---------------------------------- */
const p109block = (() => {
  const { mime, miene: gesicht } = GESICHT, TI = 780, G = 5.4, B = 970, BX = 640, BY = 520, OX = 1230, AX = 850, RISS = [40, 78, 116, 176], FLUG = 14, HOL = 200, DRAUF = 226;
  const MO = mime("schlaeft", [[8, 5, ["ruhig", { bx: -1, by: -0.3 }]], ...RISS.slice(0, 3).flatMap(r => [[r + 2, 4, ["staunt", { bx: -0.8, by: -1 }]], [r + FLUG - 2, 2, "kneift"], [r + FLUG + 6, 5, ["selig"]]]), [160, 5, ["staunt", { bx: -1 }]], [RISS[3] + 6, 5, ["skeptisch", { bx: -1, by: -0.6 }]], [HOL - 4, 4, "angst"], [HOL + 14, 5, ["verlegen", { bx: -1, by: -0.6 }]], [DRAUF + 6, 6, ["froh", { bx: -1, by: -0.4 }]]], 7);
  /* Zeichnung in vier Fassungen; an: wie weit gezeichnet */
  const nr = i => strich(["M-108,-140V-116", "M-116,-134q10,-10 16,0q0,8 -16,18h17", "M-116,-138h15l-9,9q12,2 8,10q-6,8 -15,2", ""][i], 4);
  const teil = (d, an, w = 6) => an <= 0 ? "" : an >= 1 ? strich(d, w) : strich(d, w).replace("/>", ` pathLength="100" stroke-dasharray="${r1(an * 100)} 400"/>`);
  const bild = (i, an, R) => {
    let s = nr(i); const a = (k, n) => klemme(an * n - k);
    if (i === 0) return s + teil("M-60,96V-10H70V96H-60", a(0, 1));
    if (i === 1) return s + strich("M-60,96V-10H70V96H-60", 6) + teil("M-84,-8L5,-90L94,-8", a(0, 1));
    if (i === 2) return s + strich("M-60,96V-10H70V96H-60M-84,-8L5,-90L94,-8", 6) + (a(1, 2) > 0.5 ? kiste(-34, 30, 38, 66, GRUEN, 5) : teil("M-34,96V30H4V96", a(0, 2))) + teil("M24,20h30v28h-30Z", a(1, 2));
    return s + strich("M-60,96V-10H70V96H-60", 6) + teil("M-84,-8L5,-90L20,-40L-70,40L96,60L-90,90L80,-70L-100,-40L60,110L-20,-100L100,20L-104,70L70,80", a(0, 1), 8) + (an > 0.7 ? rundform([[10, -30], [44, -20], [52, 16], [80, 40], [40, 52], [16, 84], [-10, 50], [-44, 36], [-16, 8]].map(([x, y]) => [x * klemme((an - 0.7) * 3.4), y * klemme((an - 0.7) * 3.4)]), INK, 4) : "");
  };
  const blatt = (i, an, R, w = 5) => kiste(-130, -160, 260, 290, WEISS, w) + strich([-100, -60, -20, 20, 60, 100].map(x => `M${x},-150v1`).join(""), 7) + bild(i, an, R);
  const ZEICHNET = [[6, 32], [52, 72], [90, 110], [132, 162]];
  return film("p109o", 270, function (f, R) {
    const kam = lauf(f, [[0, [660, 540, 2]], [28, [680, 540, 1.9]], [50, [960, 580, 1.18]], [120, [960, 580, 1.18]], [138, [720, 540, 1.8]], [166, [720, 540, 1.8]], [182, [960, 560, 1.12]], [DRAUF - 6, [1010, 560, 1.18]], [250, [900, 560, 1.25]], [262, [900, 560, 1.25]]]); sicht(kam[2]);
    let s = "";
    const oben = f < RISS[0] ? 0 : f < RISS[1] ? 1 : f < RISS[2] ? 2 : f < RISS[3] ? 3 : 4, drin = RISS.slice(0, 3).filter(r => f >= r + FLUG).length - (f >= HOL + 6 ? 1 : 0);
    const an = i => klemme((f - ZEICHNET[i][0]) / (ZEICHNET[i][1] - ZEICHNET[i][0]));
    /* Figur zwischen Block und Ordner: malt, reißt ab, wirft */
    const q = spiel(f, { x: AX, y: B, g: G, blick: 300 }, [[182, 8, { blick: 60 }], [DRAUF - 16, 9, { blick: 300 }], [244, 9, { blick: 336 }]]), p = { x: AX, y: B, g: G, blick: q.blick, beine: q.beine, wer: "runde-brille", lid: MENSCH.lid(f, 3) };
    Object.assign(p, miene(f, [[0, "froh", { augen: "punkt", seh: [0.6, 0.2] }], [36, "ruhig", { seh: [0.6, 0] }], [116, "froh"], [130, "froh", { augen: "punkt", seh: [0.6, 0.2] }], [148, "sorge", { seh: [0.6, 0.2] }], [164, "ratlos", { seh: [0.6, 0.2] }], [RISS[3], "ernst", { seh: [0.6, 0] }], [186, "ruhig", { seh: [0.7, 0.2] }], [HOL + 4, "froh", { augen: "punkt", seh: [0.6, 0] }], [DRAUF + 4, "froh", { augen: "punkt", seh: [0.6, 0.2] }], [246, "froh"]]));
    const zi = ZEICHNET.findIndex(([a, b]) => f >= a - 3 && f < b + 3), RUH = [AX - 104, 650]; let h = RUH, stiftAn = f < 170;
    if (zi >= 0) { const m = zi === 3 ? 34 : 16; h = [BX + 78 + m * Math.sin(f * (zi === 3 ? 1.5 : 0.8)), BY + 62 + m * 1.4 * Math.cos(f * (zi === 3 ? 1.1 : 0.55))]; }
    /* Reißen: Hand an der Ecke, dann Schwung Richtung Ordner */
    RISS.forEach((r, i) => { const a = sanft(lin(f, r - 7, 6)), b = sanft(lin(f, r, 6)), c = sanft(lin(f, r + 9, 7)); if (a > 0 && f < r + 18) { const ecke = [BX + 122, BY + 60], ziel = i === 3 ? [AX - 60, 610] : [AX + 40, 500]; let v = punkt(RUH, ecke, a); v = punkt(v, ziel, b); h = punkt(v, RUH, c); } });
    p.arme = [greif([AX - 40, TI - 4], 0, {}), { zu: h, hand: "faust" }]; p.arme[0] = f < 180 ? { zu: [BX + 148, TI - 30], hand: "faust" } : {};
    let vorn = "", hin = "";
    /* Ordner: Rücken, Blätter, Vorderseite mit Gesicht */
    const od = RISS.slice(0, 3).reduce((a, r) => a + feder(f - r - FLUG, 8, 0.9, 5), 0) + feder(f - HOL - 4, 10, 0.8, 6), zieh = f >= HOL && f < HOL + 6 ? -14 * sanft((f - HOL) / 6) : 0;
    const PAP = i => bei(OX + (i % 2 ? 8 : -6), TI - 250 - i * 16 + od * 0.4, "");
    const ordH = kiste(OX - 168, TI - 330 + od, 336, 330 - od, INK, 5), stapel = k => Array.from({ length: k }, (_, i) => gedreht(OX + [-8, 9, 0][i], TI - 236 - i * 20 + od * 0.5 + (i === 2 && f >= HOL - 4 && f < HOL + 6 ? zieh * 1.5 : 0), [-2, 2.4, -1][i], blatt(i, 1, R, 4.5))).join(""), ordV = kiste(OX - 176, TI - 262 + od * 1.2, 352, 262 - od * 1.2, WEISS, 6) + kiste(OX - 176, TI - 262 + od * 1.2, 34, 262 - od * 1.2, INK, 5) + ring(OX + 130, TI - 40, 15, INK, 4) + ring(OX + 130, TI - 40, 7, WEISS, 0) + gesicht(OX + 14, TI - 140 + od, 1.5, MO(f), { raster: R, w: 5.5, ab: 46, mund: 46 });
    s += ordH + stapel(Math.max(drin, 0)) + ordV;
    /* Block auf dem Tisch, mit Ständer */
    s += strich(`M${BX + 60},${TI - 4}L${BX + 40},${BY - 150}`, 12) + kiste(BX - 146, BY + 118, 292, 24, INK, 5) + strich(`M${BX - 100},${BY + 142}L${BX - 124},${TI}M${BX + 100},${BY + 142}L${BX + 124},${TI}`, 12) + kiste(BX - 138, BY - 152, 276, 282, WEISS, 4) + kiste(BX - 134, BY - 156, 268, 286, WEISS, 4);
    const abriss = `M${BX - 130},${BY - 150}` + Array.from({ length: 13 }, (_, i) => `l10,${i % 2 ? -7 : 7}l10,${i % 2 ? 7 : -7}`).join("");
    s += oben < 4 ? bei(BX, BY, blatt(oben, an(oben), R)) : f >= DRAUF ? gedreht(BX, BY + feder(f - DRAUF, 7, 0.9, 5), 2.4 * feder(f - DRAUF, 1, 0.8, 5) + 1.5, blatt(2, 1, R)) : bei(BX, BY, kiste(-130, -160, 260, 290, WEISS, 5));
    s += kiste(BX - 146, BY - 176, 292, 30, INK, 5) + strich([-100, -60, -20, 20, 60, 100].map(x => `M${BX + x},${BY - 190}v28`).join(""), 7);
    s += stelle(p).svg;
    /* fliegende Blätter */
    RISS.slice(0, 3).forEach((r, i) => { if (f < r || f >= r + FLUG) return; const t = (f - r) / FLUG, u = t, x = mische(BX, OX, sanft(u)), y = mische(BY, TI - 236 - i * 20, u * u) - 250 * Math.sin(Math.PI * u), a = -28 * Math.sin(Math.PI * u) + 0; hin += `<clipPath id="p109oc${i}"><path d="M0,-400H1920V${TI - 262}H0Z"/></clipPath>` + (u > 0.7 ? `<g clip-path="url(#p109oc${i})">` : "<g>") + gedreht(x, y, a, blatt(i, 1, R)) + "</g>"; });
    s += hin;
    RISS.slice(0, 3).forEach((r, i) => { s += schlag(f - r - FLUG, OX, TI - 330, 60, 6, Math.PI * 1.1, Math.PI * 1.9, 30) + schlag(f - r, BX, BY - 176, 40, 5, Math.PI * 1.15, Math.PI * 1.85, 26); });
    /* das missratene Blatt wird zur Kugel und landet auf dem Boden */
    if (f >= RISS[3]) { const n = f - RISS[3], u = lin(f, RISS[3], 7), k = 1 - 0.78 * u; if (n < 7) vorn += gedreht(mische(BX, AX - 60, u), mische(BY, 610, u), -30 * u, blatt(3, 1, R), k); else { const v = klemme((n - 7) / 15), x = mische(AX - 60, 960, v), y = mische(610, TI - 30, v * v) - 160 * Math.sin(Math.PI * v), n2 = f - RISS[3] - 22, x2 = x + (n2 > 0 ? 46 * haus(lin(n2, 0, 12)) : 0); vorn += gedreht(x2, y, n * 16 * (n2 > 12 ? 0 : 1), eck([[-28, -12], [-8, -30], [18, -26], [32, -4], [22, 22], [-6, 30], [-28, 16]], WEISS, 5) + strich("M-18,-10L4,-4L16,-18M4,-4L-4,18M4,-4L20,10", 3.5)); } }
    /* große Hand holt die vorige Fassung zurück */
    if (f >= HOL - 24 && f < DRAUF + 22) {
      const H1 = grosshand(this.S, "zieht", { haltung: "greift", ansicht: "seite", dreh: -112, g: 0.5, an: "zeigefinger", links: true, strich: 6, arm: 3200, vor: ["daumen"] }), rein = haus(lin(f, HOL - 24, 20)), rueck = sanft(lin(f, HOL + 6, DRAUF - HOL - 8)), weg_ = Math.pow(lin(f, DRAUF + 2, 18), 2), P0 = [OX + 100, TI - 380], P1 = [BX + 110, BY - 130];
      let P = [mische(P0[0] + 420, P0[0], rein), mische(P0[1] - 520, P0[1], rein) + zieh * 1.5]; if (f >= HOL + 6) P = [mische(P0[0], P1[0], rueck), mische(P0[1] - 21, P1[1], rueck) - 150 * Math.sin(Math.PI * rueck)]; P = [P[0] + 700 * weg_, P[1] - 700 * weg_];
      const halt = f >= HOL + 6 && f < DRAUF; vorn += bei(P[0], P[1], H1.ganz) + (halt ? gedreht(P[0] - 100, P[1] + 120, -5 * Math.sin(Math.PI * rueck), blatt(2, 1, R)) : "") + bei(P[0], P[1], H1.vorn);
    }
    s += kiste(330, TI, 1210, 34, INK, 5) + form(`M370,${TI + 34}H1500V1120H370Z`, WEISS, 5.5) + strich([560, 780, 1000, 1200, 1380].map((x, i) => `M${x},${TI + 34}q${i % 2 ? 12 : -10},110 ${i % 2 ? -6 : 8},240`).join(""), 3.5);
    s += vorn;
    /* Stift */
    if (f < 172) { const hh = stelle({ ...p, ding: "@@" }).haende[1]; const fern = RISS.some(r => f >= r - 6 && f < r + 14); if (!fern) s += gedreht(hh[0], hh[1], zi >= 0 ? 24 : 40, kiste(-56, -7, 84, 14, INK, 4) + eck([[-56, -7], [-76, 0], [-56, 7]], WEISS, 4)) + rundform([[-5, -4], [5, -5], [6.5, 3], [0, 6.5], [-6.5, 3]].map(([x, y]) => [hh[0] + x * G, hh[1] + y * G]), WEISS, 5); }
    s += schlag(f - DRAUF, BX, BY - 180, 60, 6, Math.PI * 1.1, Math.PI * 1.9, 34);
    return kamera(...kam, s);
  });
})();
/* ---- 1098 Buch so groß wie ein Haus -------------------------------------- */
const p109buch = (() => {
  const B = 930, G = 4.3, SX = 960, W2 = 560, Y0 = 210, Y1 = 900, DREH = [[14, 36], [58, 28], [92, 26]], ZUG = 150, RIFF = 154, AUF = 186;
  /* gesucht ist die Birne; auf den anderen Seiten steht anderes */
  const birne = (k, fill = INK) => `<g transform="scale(${k})">` + rundform([[0, -60], [22, -44], [26, -10], [52, 24], [46, 64], [0, 82], [-46, 64], [-52, 24], [-26, -10], [-22, -44]], fill, 5 / k) + strich("M0,-60q2,-22 16,-32", 7 / k) + form("M8,-78q26,-22 46,-4q-20,20 -46,4Z", WEISS, 4.5 / k) + "</g>";
  const DING = [() => form("M-60,-30H40V40Q40,60 20,60H-40Q-60,60 -60,40Z", WEISS, 6) + strich("M40,-10h22q14,20 -22,40M-40,-50q-8,-14 0,-26M-10,-50q-8,-14 0,-26", 6), () => strich("M0,-70V60q0,18 18,18t18,-18", 7) + form("M-80,-6Q-70,-70 0,-74Q70,-70 80,-6q-20,-16 -40,0q-20,-16 -40,0q-20,-16 -40,0q-20,-16 -40,0Z", INK, 5), () => form("M-70,40V-10L-20,-50L10,-20H70V40Z", WEISS, 6) + strich("M-70,58H70M-6,-34l14,14M-22,-22l14,14", 7), () => ring(0, -6, 52, WEISS, 6) + strich("M0,-6V-40M0,-6L24,8M-30,44l-12,24M30,44l12,24", 6), () => strich("M-70,50L0,-60L70,50Z", 7) + strich("M0,-20V14M0,30v3", 9), () => eck([[-60, 60], [-60, -10], [0, -64], [60, -10], [60, 60]], WEISS, 6) + kiste(-14, 14, 28, 46, INK, 4)];
  /* eine Seite im Maß 560 × 690, x von der Mitte des Buches weg gemessen */
  const seite = (i, ziel, R) => { let s = bei(280, 230, `<g transform="scale(${ziel ? 2.1 : 1.7})">` + (ziel ? birne(1) : DING[i % 6]()) + "</g>"); return s + strich([450, 494, 538, 582].map((y, k) => `M70,${y}H${[490, 460, 490, 330][(k + i) % 4]}`).join(""), 7) + strich("M250,640h60", 5); };
  /* Seite in Drehung: u 0 liegt rechts, 1 liegt links */
  const wendet = (u, i, R) => { const a = Math.PI * u, c = Math.cos(a), h = Math.sin(a), x = SX + W2 * c, d = 70 * h, vorn = c >= 0, b = 40 * h * (vorn ? 1 : -1); const P = `M${SX},${Y0}Q${r1(SX + W2 * c * 0.5 + b)},${r1(Y0 - d * 0.9)} ${r1(x)},${r1(Y0 - d)}V${r1(Y1 + d * 0.5)}Q${r1(SX + W2 * c * 0.5 + b)},${r1(Y1 + d * 0.45)} ${SX},${Y1}Z`; return form(P, WEISS, 5.5) + (Math.abs(c) > 0.12 ? `<g transform="matrix(${r1(Math.abs(c) * 1000) / 1000} ${r1((vorn ? -1 : 1) * d / W2 * 1000) / 1000} 0 1 ${r1(vorn ? SX : x)} ${r1(vorn ? Y0 : Y0 - d)})">` + seite(vorn ? 2 * i + 1 : 2 * i + 2, false, R) + "</g>" : ""); };
  return film("p109g", 270, function (f, R) {
    const kam = lauf(f, [[0, [1440, 720, 2.2]], [16, [1430, 720, 2.1]], [42, [990, 560, 0.98]], [112, [990, 560, 0.98]], [132, [1600, 640, 1.75]], [ZUG + 2, [1600, 640, 1.75]], [170, [1000, 560, 1]], [262, [1000, 560, 1]]]); sicht(kam[2]);
    let s = steg(200, 1800, B - 40, B + 46, 40, 32);
    /* Buchblock: Deckel, Seitenstapel, Reiter */
    s += kiste(SX - W2 - 34, Y0 - 24, 2 * W2 + 68, Y1 - Y0 + 48, INK, 5) + [2, 1, 0].map(k => kiste(SX - W2 - k * 8, Y0 - 0 + k * 3, 2 * W2 + k * 16, Y1 - Y0, WEISS, 3.5)).join("");
    const zug = sanft(lin(f, ZUG - 6, 6)) * (1 - sanft(lin(f, ZUG + 22, 10))), reiter = [430, 516, 602, 688].map((y, i) => { const x = SX + W2 + 10 + (i === 2 ? 26 * zug : 0); return form(`M${x},${y - 32}h62l12,12v40l-12,12h-62Z`, i === 2 ? GRUEN : WEISS, 5) + bei(x + 32, y - (i === 2 ? 2 : 0), i === 2 ? birne(0.3) : `<g transform="scale(0.32)">` + DING[[0, 3, 0, 1][i]]().replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(+w * 2)}"`) + "</g>"); }).join("");
    s += reiter;
    const riff = f >= RIFF && f < AUF, offen = f >= AUF - 5, fertig = DREH.filter(([a, n]) => f >= a + n).length, dr = DREH.findIndex(([a, n]) => f >= a && f < a + n);
    const li = riff ? 6 + 2 * Math.floor((f - RIFF) / 3) : offen ? 5 : 2 * fertig, re = riff ? 3 + 2 * Math.floor((f - RIFF) / 3) : dr >= 0 ? 2 * fertig + 3 : 2 * fertig + 1;
    s += `<g transform="translate(${SX - W2} ${Y0})">` + seite(li % 6, false, R) + "</g>" + `<g transform="translate(${SX} ${Y0})">` + seite(re % 6, offen, R) + "</g>" + strich(`M${SX},${Y0}V${Y1}`, 6);
    /* Figur, die blättert: läuft mit der Seite quer durch das Buch */
    const wo = d => { const [a, n] = DREH[d]; return a + n; }, p0 = { x: SX + W2 - 40, y: B + 10, g: G, blick: 270, wer: "schiebermuetze", saat: 3 };
    const plan = [[DREH[0][0], "geh", SX - W2 + 60, { dauer: DREH[0][1], lauf: true }]]; let rueck = [];
    /* zurück geht es jeweils außerhalb der Seite, im Dauerlauf */
    const seg = [[0, SX + W2 - 40, SX - W2 + 100], [1, SX + 330, SX - 330], [2, SX + 250, SX - 250]];
    let p; const T = [[14, 48, SX + W2 - 40, SX - W2 + 70]];
    if (f < 50) p = spiel(f, p0, [[14, "geh", SX - 60, { dauer: 34 - 6, lauf: true }]]); else p = spiel(f, { ...p0, x: SX - 60 }, [[44, 1, {}]]);
    p = spiel(f, p0, [[14, "geh", SX + 60, { dauer: 24, lauf: true }], [39, 5, { blick: 90 }], [44, "geh", SX + 330, { dauer: 10 }], [54, 4, { blick: 270 }], [58, "geh", SX + 40, { dauer: 16, lauf: true }], [74, 5, { blick: 90 }], [79, "geh", SX + 270, { dauer: 9 }], [88, 4, { blick: 270 }], [92, "geh", SX + 60, { dauer: 14, lauf: true }], [108, 9, { blick: 330 }], [ZUG + 6, 7, { blick: 90 }], [AUF + 6, 9, { blick: 40 }]]);
    const U = DREH.map(([a, n]) => klemme((f - a) / n)), akt = U.findIndex((u, i) => u > 0 && u < 1);
    p.wer = "schiebermuetze";
    Object.assign(p, miene(f, [[0, "muehe", { seh: [0.6, 0] }], [40, "ernst", { seh: [0.6, -0.2] }], [58, "muehe", { seh: [0.6, 0] }], [76, "ernst", { seh: [0.6, 0] }], [92, "muehe", { seh: [0.6, 0] }], [110, "schwindel"], [ZUG + 4, "staunt", { seh: [0.6, -0.4] }], [AUF + 10, "staunt", { seh: [0.4, -0.8] }], [222, "ratlos", { seh: [0.7, 0] }]]));
    let blaetter = "";
    if (akt >= 0) { const u = sanft(U[akt]) * 1, c = Math.cos(Math.PI * u); blaetter += wendet(u, akt, R); const hx = SX + W2 * c; const nah = klemme((hx - 0), p.x - 128, p.x + 40); if (U[akt] < 0.72) p.arme = [0, 1].map(i => ({ zu: [Math.min(hx + 6, p.x + 20) < p.x - 128 ? p.x - 120 : klemme(hx + 6, p.x - 128, p.x + 40), B - 190 - i * 60], hand: "offen" })); }
    /* die Seiten rauschen, bis die richtige oben liegt */
    if (riff) { for (let k = 4; k >= 0; k--) { const u = ((f - RIFF) / 9 + k / 5) % 1; if (f - RIFF < 9 * (1 - 0) && u > (f - RIFF) / 9) continue; if (f > AUF - 8 && u < 0.35) continue; blaetter += wendet(u, k + Math.floor(f / 3), R); } }
    /* Wind der Seiten: die erste Figur weht zur Seite */
    const wind = sanft(lin(f, RIFF, 8)) * (1 - sanft(lin(f, AUF, 12)));
    if (f >= 108 && f < ZUG) { const t = sanft(lin(f, 110, 9)); p.arme = [0, 1].map(i => ({ von: {}, nach: hueften(p.x, B + 10, G)[i], t })); p.huefte = [0, 0.8 * Math.sin(f * 0.5)]; }
    if (wind) { p.lehne = -20 * wind; p.arme = [0, 1].map(i => ({ von: {}, nach: { winkel: [60 + 14 * Math.sin(f * 1.3 + i), 20], hand: "offen" }, t: wind })); }
    const WX = SX + 60; if (f >= ZUG) { p.x += 0; }
    s += blaetter + stelle(p).svg;
    /* Gedankenblase: gesucht wird eine Birne */
    const bl = klemme((f - 30) / 8) * (1 - klemme((f - ZUG - 2) / 5)); if (bl > 0) { const px = p.x + 60, py = B - 97 * G; s += `<g transform="translate(${r1(px)} ${r1(py)}) scale(${r1(haus(bl) * 100) / 100})">` + ring(-4, -10, 7, WEISS, 4) + ring(12, -34, 12, WEISS, 4) + bei(70, -50, NATUR.wolke(0, 0, 190, { form: 1, strich: 5 * Q })) + bei(70, -98, birne(0.52)) + "</g>"; }
    /* wer den Reiter kennt */
    const q = spiel(f, { x: 1990, y: B + 10, g: G, blick: 270, wer: "zwei-flechtzoepfe", saat: 7 }, [[104, "geh", 1716, { dauer: 24 }], [AUF + 20, 10, { blick: 312 }]]); q.wer = "zwei-flechtzoepfe";
    Object.assign(q, miene(f, [[0, "ruhig", { seh: [0.6, 0] }], [134, "ruhig", { seh: [0.6, 0.1] }], [ZUG + 6, "froh", { augen: "punkt", seh: [0.7, -0.3] }], [AUF + 4, "froh"], [222, "froh", { augen: "punkt", seh: [0.6, 0] }]]));
    const gr = sanft(lin(f, 134, 9)) * (1 - sanft(lin(f, ZUG + 26, 10))); if (gr) { q.arme = [{}, { von: {}, nach: { zu: [SX + W2 + 80 + 26 * zug, 604], hand: "faust" }, t: gr }]; q.lehne = -6 * zug; } else if (f > AUF + 30) { const t = sanft(lin(f, AUF + 30, 9)); q.arme = hueften(q.x, B + 10, G).map(h => ({ von: {}, nach: h, t })); }
    s += stelle(q).svg;
    if (wind) s += strich([0, 1, 2].map(i => { const t = (f * 0.11 + i * 0.33) % 1; return `M${r1(SX - 80 - 420 * t)},${300 + i * 150}q-60,${i % 2 ? 22 : -22} -120,0`; }).join(""), 5 * wind);
    s += schlag(f - ZUG, SX + W2 + 60, 602, 60, 6, Math.PI * 1.1, Math.PI * 1.9, 24) + (f >= AUF ? strahlen(SX + 280, Y0 + 240, 172 + 8 * haus(lin(f, AUF, 8)), 172 + 48 * haus(lin(f, AUF, 8)), 14, 6) : "");
    return kamera(...kam, s);
  });
})();
/* ---- 1099 Klingelschnur am Heuhaufen ------------------------------------- */
const p109heu = (() => {
  const { mime, miene: gesicht } = GESICHT, B = 930, G = 4.6, HX = 820, HOCH = 470, PX = 1420, OB = 150, SEE = 98, ZUG = 142, RAUS = 166, NX = HX + 20;
  const halme = (n, saat, x, y, br, ho) => Array.from({ length: n }, (_, i) => { const a = zufall(i + saat) * 2 - 1, v = zufall(i * 3 + saat + 7), px = x + a * br * (0.96 - 0.62 * v), py = y - v * ho * 0.9 - 14, w = (zufall(i * 5 + saat) - 0.5) * 2.2; return `M${r1(px - 24 * Math.cos(w))},${r1(py - 24 * Math.sin(w))}L${r1(px + 24 * Math.cos(w))},${r1(py + 24 * Math.sin(w))}`; }).join("");
  const HAUF = Array.from({ length: 27 }, (_, i) => { const t = i / 26, a = Math.PI * (1 - t), r = 1 + 0.05 * (i % 2 ? 1 : -1); return [HX + 390 * Math.cos(a) * r, B - HOCH * Math.pow(Math.sin(a), 0.72) * r]; }), HALM = halme(95, 3, HX, B - 10, 360, HOCH - 30), RAND = Array.from({ length: 40 }, (_, i) => { const t = (i + 0.5) / 40, a = Math.PI * (1 - t), x = HX + 390 * Math.cos(a), y = B - HOCH * Math.pow(Math.sin(a), 0.72), w = a + (zufall(i + 50) - 0.5) * 1.5; return `M${r1(x - 10 * Math.cos(w))},${r1(y + 10 * Math.sin(w))}l${r1(38 * Math.cos(w))},${r1(-38 * Math.sin(w))}`; }).join("");
  const MH = mime("schlaeft", [[14, 4, "kneift"], [24, 5, "schlaeft"], [44, 4, "skeptisch"], [60, 4, "kneift"], [ZUG, 3, "angst"], [ZUG + 10, 4, "kneift"], [RAUS + 2, 5, ["staunt", { by: -1 }]], [196, 6, "selig"], [236, 7, "schlaeft"]], 6);
  const nadel = (g = 1) => `<g transform="scale(${g})">` + form("M0,150L-9,-20Q-14,-62 0,-66Q14,-62 9,-20Z", GRUEN, 4.5) + form("M0,-52Q-5,-46 -4,-26Q0,-18 4,-26Q5,-46 0,-52Z", PAPIER, 3.5) + "</g>";
  return film("p109n", 270, function (f, R) {
    const kam = lauf(f, [[0, [660, 700, 1.45]], [40, [760, 640, 1.2]], [84, [900, 590, 1.05]], [112, [1330, 640, 1.7]], [ZUG + 3, [1330, 620, 1.7]], [156, [1160, 260, 1.7]], [RAUS + 2, [NX + 10, 350, 1.75]], [190, [NX + 10, 330, 1.8]], [214, [960, 560, 0.98]], [262, [960, 560, 0.98]]]); sicht(kam[2]);
    let s = steg(180, 1760, B - 40, B + 50, 40, 32);
    /* Galgen mit zwei Rollen; die Schnur führt in den Heuhaufen */
    s += kiste(PX + 74, 120, 30, B - 126, WEISS, 5.5) + kiste(NX - 60, 96, PX - NX + 190, 28, WEISS, 5.5) + eck([[PX + 74, 210], [PX + 74, 178], [PX + 12, 124], [PX - 22, 124]], WEISS, 5);
    const zug = 200 * fahrt(f, ZUG, 28, 0.2), ruck = f >= ZUG - 6 ? 1 : 0, NY = B - HOCH + 210 - 372 * fahrt(f, ZUG, 34, 0.25), SCH = 630 + zug * 0.55;
    const pend = f > RAUS ? 5 * Math.exp(-(f - RAUS) / 30) * Math.sin((f - RAUS) * 0.3) : 0;
    const schnurN = [NX + 12 + pend * 5, NY - 66];
    s += strich(`M${NX + 14},${OB + 8}L${r1(schnurN[0])},${r1(schnurN[1])}`, 6) + strich(`M${NX + 14 + 22},${OB - 18}H${PX}`, 6);
    /* die Figur steckt im Heu, bis zu den Knien, und wirft Halme */
    const wuehlt = f < 74, raus = sanft(lin(f, 74, 12)), P = wuehlt ? null : spiel(f, { x: 470, y: B + 14, g: G, blick: 90, wer: "locken-kurz", saat: 3 }, [[SEE + 0, 9, { blick: 60 }], [ZUG + 2, 8, { blick: 90 }], [206, 10, { blick: 60 }], [238, 9, { blick: 40 }]]);
    const NADEL = gedreht(schnurN[0], schnurN[1] + 66, pend, nadel(1));
    if (NY < B - HOCH + 190) s += NADEL;
    const beb = (f >= ZUG && f < RAUS + 4 ? 3 * Math.sin(f * 2.2) : 0) + (wuehlt ? 2 * Math.sin(f * 0.9) : 0);
    /* Beine, die aus dem Heu schauen: kopfüber gesucht */
    s += bei(beb, 0, rundform(HAUF, WEISS, 5.5) + strich(RAND, 5) + strich(HALM, 3.6) + rundform([[HX - 96, B - 226], [HX - 80, B - 306], [HX, B - 322], [HX + 92, B - 304], [HX + 108, B - 220], [HX + 60, B - 160], [HX - 40, B - 156]], WEISS, 0.01) + gesicht(HX + 8, B - 246, 1.7, MH(f), { raster: R, w: 5.5, ab: 46, mund: 46 }));
    if (wuehlt) {
      const zug_ = sanft(lin(f, 66, 8)), zx = 520 - 34 * zug_, zy = B - 210 - 16 * zug_, st = f < 6 ? 0 : 1, k = Math.sin(f * 0.75), k2 = Math.sin(f * 0.75 + 2.4), leib = 60;
      /* Hüfte und Beine ragen schräg heraus, Kopf und Arme stecken im Heu */
      const hu = [zx - 28, zy + 8], bein = (a, b, o) => { const kn = [hu[0] - 52 + o, hu[1] + 34 + a * 16], fu = [kn[0] - 58, kn[1] + 30 + b * 34]; return strich(`M${ecken([hu])}Q${ecken([kn])} ${ecken([fu])}`, 52) + strich(`M${ecken([hu])}Q${ecken([kn])} ${ecken([fu])}`, 41, WEISS) + gedreht(fu[0] - 6, fu[1], 60 + b * 20, rundform([[-22, -14], [10, -20], [30, -6], [26, 14], [-10, 16], [-24, 6]], WEISS, 5)); };
      s += bein(k2, k, -4) + bein(k, k2, 10) + rundform([[zx + 60, zy - 74], [zx + 10, zy - 62], [zx - 44, zy - 26], [zx - 58, zy + 20], [zx - 20, zy + 48], [zx + 40, zy + 40], [zx + 90, zy + 26]], WEISS, 5) + strich(`M${zx + 44},${zy - 96}l34,44M${zx + 60},${zy - 60}l26,40M${zx + 52},${zy - 20}l40,24M${zx + 40},${zy + 26}l46,16M${zx + 66},${zy - 100}l20,50M${zx + 84},${zy - 30}l10,44`, 5) + matt("", R);
    }
    /* Heu fliegt */
    if (f < 96) s += Array.from({ length: 26 }, (_, i) => { const t0 = 4 + i * 2.8, n = f - t0; if (n < 0 || n > 30) return ""; const vx = -5 - 9 * zufall(i), vy = -17 - 8 * zufall(i + 9), x = 540 + vx * n, y = B - 300 + vy * n + 0.85 * n * n; if (y > B + 20) return ""; return gedreht(x, y, n * (10 + 14 * zufall(i + 3)), strich(i % 6 === 5 ? "" : "M-26,0L26,0", 5)); }).join("");
    /* Fundstücke, die keine Nadel sind */
    [[20, -260, () => strich("M-40,0H20M20,-14V14M20,-14H48M20,0H48M20,14H48", 6)], [48, -330, () => form("M-34,-30V10Q-34,22 -20,22H40Q42,2 6,-4V-30Z", WEISS, 5) + strich("M-34,10H36", 4)]].forEach(([t, dx, d], i) => { const n = f - t; if (n < 0) return; const u = Math.min(n / 22, 1), x = 540 + dx * u, y = mische(B - 300, B + 14, u * u) - 240 * Math.sin(Math.PI * u) * (1 - 0.3 * u); s += gedreht(x, y, u < 1 ? n * 24 : [8, -6][i], d()); });
    /* herausgeplumpst: ein Schwall Heu */
    const pl = f - 72; if (pl >= 0 && pl < 20) s += staub(pl, 470, B + 6, 1.1, 7, 18);
    if (P) {
      Object.assign(P, miene(f, [[0, "schwindel"], [88, "ratlos", { seh: [0.3, 0.3] }], [104, "staunt", { seh: [0.7, 0] }], [ZUG + 4, "staunt", { seh: [0.6, -0.8] }], [212, "ratlos", { seh: [0.6, -0.7] }], [240, "ratlos", { seh: [0.2, 0] }]])); P.wer = "locken-kurz";
      if (f < 92) { P.lehne = 24 * (1 - raus); P.x = 470 + 20 * (1 - raus); }
      const kr = sanft(lin(f, 238, 9)); if (kr) P.arme = [{ von: {}, nach: { zu: [P.x - 24 * G, B + 14 - 84 * G + 5 * Math.sin(f * 0.9) * (f < 262 ? 1 : 0)], hand: "offen" }, t: kr }, {}];
      s += stelle(P).svg; const kp = [P.x + Math.sin((P.lehne || 0) / 57.3) * 380, B + 14 - 90 * G]; s += strich([[-46, 14, -0.6], [-18, -22, 0.7], [16, -26, -0.4], [46, 6, 0.9], [4, -10, 0.1]].map(([x, y, w]) => `M${r1(kp[0] + x - 22 * Math.cos(w))},${r1(kp[1] + y - 22 * Math.sin(w))}L${r1(kp[0] + x + 22 * Math.cos(w))},${r1(kp[1] + y + 22 * Math.sin(w))}`).join(""), 5) + strich(`M${P.x - 40},${B - 180}l34,14M${P.x + 6},${B - 130}l30,-20M${P.x - 26},${B - 90}l36,4`, 5);
    }
    if (pl >= 0 && pl < 24) s += Array.from({ length: 22 }, (_, i) => { const a = -Math.PI * (0.08 + 0.84 * zufall(i + 31)), v = 13 + 13 * zufall(i + 60), x = 500 + Math.cos(a) * v * (pl + 2), y = B - 250 + Math.sin(a) * v * (pl + 2) + 1.05 * pl * pl; return y > B + 24 ? "" : gedreht(x, y, i * 41 + pl * 16, strich("M-26,0H26", 5)); }).join("");
    /* wer einfach an der Schnur zieht */
    const q = spiel(f, { x: 1960, y: B + 14, g: G, blick: 270, wer: "zylinder", saat: 8 }, [[84, "geh", PX + 118, { dauer: 26 }], [196, 10, { blick: 300 }]]); q.wer = "zylinder";
    Object.assign(q, miene(f, [[0, "ruhig", { seh: [0.6, 0] }], [112, "ruhig", { seh: [0.6, -0.4] }], [ZUG - 4, "ruhig", { seh: [0.6, 0.2] }], [ZUG + 24, "froh", { augen: "punkt", seh: [0.6, -0.8] }], [220, "froh", { augen: "punkt", seh: [0.7, -0.3] }], [244, "froh"]]));
    const an = sanft(lin(f, 116, 12)), GY = SCH + 14; q.arme = [{}, { von: {}, nach: { zu: [PX + 2, GY], hand: "faust" }, t: an }]; if (f >= ZUG - 2) q.lehne = 7 * Math.sin(Math.PI * lin(f, ZUG, 30));
    /* Schnur mit Quaste, Glocke am Balken */
    const gl = f >= ZUG ? 24 * Math.exp(-(f - ZUG) / 22) * Math.cos((f - ZUG) * 0.8) : 0;
    s += strich(`M${PX + 22},${OB}V${r1(SCH)}`, 6).replace(`M${PX + 22}`, `M${PX + 2}`) + ring(NX + 36, OB, 24, WEISS, 5) + ring(NX + 36, OB, 5, INK, 0) + ring(PX - 20, OB, 24, WEISS, 5) + ring(PX - 20, OB, 5, INK, 0);
    s += gedreht(1180, 126, gl, form("M-34,70Q-26,60 -26,34Q-24,6 0,4Q24,6 26,34Q26,60 34,70Z", INK, 4) + ring(0, 78, 9, WEISS, 4)) + (f >= ZUG && f < ZUG + 40 ? [0, 12, 24].map(d => schlag(f - ZUG - d, 1180, 170, 60, 8, 0.2, Math.PI - 0.2, 28)).join("") : "");
    s += bei(PX + 2, SCH, form("M-15,0H15V26H-15Z", WEISS, 5) + form("M-15,26H15L24,82H-24Z", INK, 4) + strich("M-8,40L-11,76M0,40V76M8,40L11,76", 3, WEISS));
    s += stelle(q).svg; if (an > 0.9) { const h = stelle({ ...q, ding: "@@" }).haende[1]; s += rundform([[-5, -4], [5, -5], [6.5, 3], [0, 6.5], [-6.5, 3]].map(([x, y]) => [h[0] + x * G, h[1] + y * G]), WEISS, 5); }
    /* Glanz und Halme, wenn die Nadel frei ist */
    const n = f - RAUS; if (n >= 0) { s += strahlen(NX + 12 + pend * 5, NY + 20, 92, 92 + 42 * haus(klemme(n / 8)), 12, 5, 0.26); if (n < 28) s += Array.from({ length: 9 }, (_, i) => { const x = NX + (i - 4) * (12 + 2.4 * n), y = B - HOCH - 10 - 13 * n + 0.75 * n * n; return gedreht(x, y, i * 47 + n * 15 * (i % 2 ? 1 : -1), strich("M-22,0H22", 5)); }).join(""); }
    return kamera(...kam, s);
  });
})();

Object.assign(EFFEKTE, { p109klingel, p109kaffee, p109glas, p109eis, p109foto, p109tapete, p109block, p109buch, p109heu });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p109klingel", [
  ["schirmmuetze", "reicht0", 0, 149],
  ["dutt", "hand0", 165, 169],
  ["dutt", "hand1", 165, 169],
  ["vollbart", "hand0", 172, 176],
  ["vollbart", "hand1", 172, 176],
  ["schirmmuetze", "reicht0", 174, 269],
]);
ruhig("p109kaffee", [
  ["haarreif-mit-schleife", "hand1", 223, 231],
  ["haarreif-mit-schleife", "hand0", 224, 230],
]);
ruhig("p109glas", [
  ["lang-gewellt", "unten0", 61, 69],
  ["lang-gewellt", "unten1", 61, 69],
  ["lang-gewellt", "hand1", 137, 140],
]);
ruhig("p109eis", [
  ["tolle", "hand0", 57, 63],
  ["tolle", "hand1", 57, 62],
  ["tolle", "hand1", 64, 69],
  ["tolle", "hand1", 157, 161],
  ["tolle", "hand0", 192, 196],
  ["tolle", "hand1", 192, 196],
]);
ruhig("p109tapete", [
  ["stirnband", "hand0", 10, 14],
  ["stirnband", "hand1", 10, 14],
  ["stirnband", "hand0", 39, 42],
  ["stirnband", "hand1", 39, 42],
  ["stirnband", "hand0", 42, 48],
  ["stirnband", "hand1", 42, 48],
  ["stirnband", "hand0", 70, 79],
  ["stirnband", "hand1", 71, 78],
  ["stirnband", "hand0", 96, 105],
  ["stirnband", "hand1", 97, 104],
  ["stirnband", "hand0", 121, 129],
  ["stirnband", "hand1", 121, 125],
  ["stirnband", "hand0", 137, 140],
  ["stirnband", "hand1", 137, 140],
  ["stirnband", "hand0", 140, 144],
]);
ruhig("p109block", [
  ["runde-brille", "hand1", 1, 5],
  ["runde-brille", "reicht1", 4, 7],
  ["runde-brille", "reicht1", 13, 16],
  ["runde-brille", "reicht1", 20, 22],
  ["runde-brille", "reicht1", 28, 31],
  ["runde-brille", "hand1", 56, 60],
  ["runde-brille", "reicht1", 60, 63],
  ["runde-brille", "hand1", 70, 74],
  ["runde-brille", "hand1", 93, 98],
  ["runde-brille", "reicht1", 98, 101],
  ["runde-brille", "reicht1", 107, 109],
  ["runde-brille", "hand1", 108, 112],
  ["runde-brille", "hand1", 131, 136],
  ["runde-brille", "hand1", 137, 141],
  ["runde-brille", "reicht1", 140, 142],
  ["runde-brille", "hand1", 154, 158],
  ["runde-brille", "hand1", 163, 167],
  ["runde-brille", "hand0", 179, 182],
]);
ruhig("p109buch", [
  ["schiebermuetze", "hand1", 8, 15],
  ["schiebermuetze", "hand0", 10, 15],
  ["schiebermuetze", "hand1", 35, 44],
  ["schiebermuetze", "hand0", 36, 43],
  ["schiebermuetze", "hand1", 52, 59],
  ["schiebermuetze", "hand0", 54, 59],
  ["schiebermuetze", "reicht0", 75, 77],
  ["schiebermuetze", "hand0", 78, 81],
  ["schiebermuetze", "hand1", 78, 81],
  ["schiebermuetze", "fuss0", 80, 87],
  ["schiebermuetze", "hand0", 82, 86],
  ["schiebermuetze", "hand1", 82, 86],
  ["schiebermuetze", "hand0", 88, 93],
  ["schiebermuetze", "hand1", 88, 93],
  ["schiebermuetze", "hand0", 107, 113],
  ["schiebermuetze", "hand1", 107, 115],
  ["schiebermuetze", "hand1", 148, 152],
  ["schiebermuetze", "hand0", 155, 162],
  ["schiebermuetze", "hand1", 162, 166],
  ["schiebermuetze", "hand0", 163, 167],
  ["schiebermuetze", "hand1", 167, 171],
  ["schiebermuetze", "hand0", 170, 174],
  ["schiebermuetze", "hand1", 174, 178],
  ["schiebermuetze", "hand0", 175, 179],
  ["schiebermuetze", "hand1", 179, 183],
  ["schiebermuetze", "hand0", 182, 186],
]);
