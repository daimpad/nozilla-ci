/* Metaphern, Paket 127: Drei Bilder aus dem Glossar
   Aufbau: EFFEKTE.md, Bauweise. Zuerst die Hilfen, dann je Motiv ein Abschnitt. */
"use strict";
{
let LW = 1;   /* Liniendicke je Einheit in einer vergrößerten Gruppe, siehe kam() */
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
const stelle = p => MENSCH.stelle({ strich: 5 * LW, ...p });

/* ---- Kleine Helfer ------------------------------------------------------ */
const setze = (g, svg) => { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } };
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const sanft = t => { t = klemme(t); return t * t * (3 - 2 * t); };
const lin = (f, ab, n) => klemme((f - ab) / n);
/* gleichmäßiger Weg mit weichem Anfang und Ende */
const fahrt = (f, ab, n, k = 0.18) => { const t = lin(f, ab, n), v = 1 / (1 - k); return t < k ? v * t * t / (2 * k) : t > 1 - k ? 1 - v * (1 - t) * (1 - t) / (2 * k) : v * (t - k / 2); };
const feder = (n, a = 1, w = 0.8, d = 6) => n < 0 ? 0 : a * Math.exp(-n / d) * Math.sin(n * w);
const strich = (d, w = 4.5, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${r1(w * LW)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const form = (d, fill = WEISS, w = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w * LW)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const eck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w * LW)}" stroke-linejoin="round"/>`;
const kiste = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w * LW)}" stroke-linejoin="round"/>`;
const ring = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${r1(w * LW)}"/>`;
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

/* Kamera über einer flachen Szene: der Punkt (x, y) liegt in der Bildmitte, z vergrößert; die Linien wachsen nur wenig mit */
const kam = ({ x = 960, y = 540, z = 1, roll = 0 }, male) => { const alt = LW; LW = alt * Math.pow(z, -0.7); const s = male(); LW = alt; return `<g transform="translate(960 540) rotate(${r1(roll)}) scale(${z.toFixed(4)}) translate(${r1(-x)} ${r1(-y)})">${s}</g>`; };
/* mehrere Werte auf der Hauskurve: fahre(f, { x: 960, z: 1 }, [ab, dauer, { x: 400 }], …); weich statt haus */
const fahre = (f, a, ...p) => { let v = { ...a }; for (const [ab, n, q] of p) { if (f < ab) break; const u = sanft((f - ab) / n), alt = v; v = { ...v }; for (const k in q) v[k] = mische(alt[k] ?? 0, q[k], u); } return v; };
const haken = (x, y, b, t = 1, dick = 13) => { if (t <= 0) return ""; const p = [[x - b * 0.5, y + b * 0.02], [x - b * 0.14, y + b * 0.36], [x + b * 0.5, y - b * 0.38]], l = t * 1.48, q = l < 0.5 ? [p[0], punkt(p[0], p[1], l / 0.5)] : [p[0], p[1], punkt(p[1], p[2], (l - 0.5) / 0.98)]; return strich(zieh(q), dick + 9) + strich(zieh(q), dick, GRUEN); };
const klipp = (id, d, innen) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${innen}</g>`;
const stern = (x, y, r = 5) => strich(`M${r1(x - r)},${r1(y)}H${r1(x + r)}M${r1(x)},${r1(y - r)}V${r1(y + r)}`, 3);
/* Ein Motiv: male(f, this) gibt das ganze Bild */
const motiv = (id, n, male, vorher) => ({ n, baue(svg) { [this.g] = lagen(svg, id); this.S = {}; if (vorher) vorher.call(this, svg); }, zeige(f) { setze(this.g, male.call(this, f, `url(#${id})`)); } });
/* Unterarm mit Hand im Maß der Hausfigur, für Personen, von denen nur die Hand zu sehen ist: von a zum Handgelenk h, weiter in dieser Richtung die Hand */
const HAENDE = { locker: [[3.1, 0, 5.2, -.2], [2.7, 2.2, 3.6, 4.8, 4.9, 6.6], 5], offen: [[3.1, 0, 6, -.3], [2.6, 2.4, 3.3, 5.2, 4.4, 7.3], 4.9], zeigen: [[3.1, 0, 7.4, 0], [2.6, 2.4, 3.3, 5, 4.4, 6.8], 4.6], faust: [[3.1, 0, 5, 0], [3, 1, 3.8, 1.6, 4.6, 1.6], 5.1] };
function unterarm(a, h, { g = 4, hand = "locker", daumen = -1, winkel = 0, w = 5 } = {}) {
  const [fi, da, r] = HAENDE[hand], b = w * LW, W0 = Math.atan2(h[1] - a[1], h[0] - a[0]), wl = W0 + winkel * Math.PI / 180, c = Math.cos(wl), s = Math.sin(wl), Z = l => { const o = []; for (let j = 0; j < l.length; j += 2) o.push([h[0] + (l[j] * c - l[j + 1] * daumen * s) * g, h[1] + (l[j] * s + l[j + 1] * daumen * c) * g]); return zieh(o); };
  const arm_ = zieh([a, [h[0] - 1.5 * g * Math.cos(W0), h[1] - 1.5 * g * Math.sin(W0)]]), z = (d, br, f) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${r1(br)}" stroke-linecap="round" stroke-linejoin="round"/>`, A = 8.8 * g, F = 2 * r * g, D = 4.4 * g;
  return z(arm_, A + b, INK) + z(arm_, A - b, WEISS) + z(Z(fi), F + b, INK) + z(Z(da), D + b, INK) + z(Z(fi), F - b, WEISS) + z(Z(da), D - b, WEISS);
}

/* ---- Raum: Kamera, Welt und Personen im Raum, übernommen aus Paket 64 ---- */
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
const Lin = (p, w = 3) => ({ p, w }), feld = (x, y, b, h, fuell = "none", w = 3) => ({ p: [[x, y], [x + b, y], [x + b, y + h], [x, y + h]], zu: true, fuell, w });
return { auge, blicke, bahn, Welt, mensch, geht, Lin, feld, plus, mix, eins, kreuz };
})();
const { auge, blicke, Welt, geht, Lin, feld } = RAUM, raumbahn = RAUM.bahn;
const welt3 = tun => { const w = new Welt(); tun(w); return w; };


/* ---- 1092 Eckiges Ersatzrad ---- */
const p109BODEN = 846, p109R = 100, p109A = 71;
/* Räder um (0, 0): rund mit w Drehung in Grad und platt 0 bis 1; eckig: Quadrat im selben Kreis, w = 0 steht auf der Kante */
const p109nabe = (w, gruen) => ring(0, 0, 47, WEISS, 4) + bei(0, 0, [0, 1, 2, 3].map(i => { const a = (45 + i * 90) * Math.PI / 180; return ring(33 * Math.cos(a), 33 * Math.sin(a), 4.5, INK, 1); }).join(""), dreh(w)) + ring(0, 0, 19, gruen ? GRUEN : WEISS, 4);
const p109rund = (w, platt = 0) => {
  const p = []; for (let i = 0; i < 72; i++) { const a = i * PI2 / 72, x = Math.sin(a), y = Math.cos(a), t = p109R - 46 * platt; p.push([p109R * x * (1 + 0.24 * platt * klemme((y - 0.1) / 0.6) * (y > 0.1 ? 1 : 0)), Math.min(p109R * y, t)]); }
  return eck(p, INK, 5) + p109nabe(w);
};
const p109eckig = w => { const a = p109A, k = 9; return bei(0, 0, eck([[-a + k, -a], [a - k, -a], [a, -a + k], [a, a - k], [a - k, a], [-a + k, a], [-a, a - k], [-a, -a + k]], INK, 5) + [0, 90, 180, 270].map(q => bei(0, 0, strich(`M-40,-61H40`, 3, WEISS), dreh(q))).join("") + p109nabe(0, true), dreh(w)); };
/* Funkeln: vierstrahliger Stern, u 0 bis 1 wächst und vergeht */
const p109funkel = (x, y, r, u, farbe = WEISS) => { if (u <= 0 || u >= 1) return ""; const s = r * Math.sin(Math.PI * u), l = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.5 * u, q = i % 2 ? s * 0.2 : s; l.push([x + q * Math.sin(a), y - q * Math.cos(a)]); } return eck(l, farbe, 4); };
/* Deckel der Hülle um (0, 0); glanz: Winkel der Lichtkante */
const p109deckel = glanz => { const b = (r, a, c) => { const q = v => [r * Math.cos(v * Math.PI / 180), r * Math.sin(v * Math.PI / 180)]; return strich(`M${ecken([q(a)])}A${r} ${r} 0 0 1 ${ecken([q(c)])}`, 4); };
  return form("M-128,0A128,128 0 1 1 128,0A128,128 0 1 1 -128,0ZM-27,0A27,27 0 1 0 27,0A27,27 0 1 0 -27,0Z", WEISS, 5) + ring(0, 0, 104, "none", 3.5) + ring(0, 0, 38, "none", 3.5) + b(84, glanz - 26, glanz + 22) + b(84, glanz + 32, glanz + 40) + b(66, glanz - 18, glanz + 12); };
/* Wagen, offen: Karosserie in Maßen um die Mitte, Boden bei y = 0, Achsen bei x = -250 und 262, Höhe -100 */
const p109HI = -250, p109VO = 262;
const p109radkasten = x => `L${x + 122},-78L${x + 104},-160L${x + 58},-206L${x - 58},-206L${x - 104},-160L${x - 122},-78`;
const p109karosse = stoss => {
  const s = "M-418,-120L-404,-248L-168,-256L-140,-240L92,-240L118,-262L372,-236L416,-196L420,-78" + p109radkasten(p109VO) + p109radkasten(p109HI) + "L-418,-78Z";
  return form(s, WEISS, 5) + strich("M-128,-240L-112,-92L78,-92L96,-240", 3.5) + strich("M-96,-206H-62", 5) + strich("M-404,-218H-352M378,-205H414", 3.5) + kiste(388, -190, 26, 40, WEISS, 4) + kiste(-416, -196, 18, 40, INK, 3) + strich("M150,-240L360,-218", 3.5)
    + form("M-438,-128H-404V-100H-438Z", INK, 4) + (stoss === undefined ? "" : bei(404, -114, form("M0,-14H40V14H0Z", INK, 4), dreh(stoss)));
};
const p109sitz = eck([[-196, -240], [-214, -318], [-178, -326], [-150, -240]], INK, 4), p109scheibe = eck([[104, -250], [60, -366], [72, -370], [120, -250]], WEISS, 4);
const p109lenk = strich("M96,-240L62,-272", 7) + strich("M44,-306L80,-240", 8);
const p109garage = () => eck([[1196, 214], [1760, 214], [1760, 818], [1196, 818]], WEISS, 5) + eck([[1246, 262], [1712, 262], [1712, 700], [1246, 700]], INK, 5)
  + [[1600, 330], [1600, 560]].map(([x, y], i) => bei(x, y, i ? eck([[-6, -34], [6, -34], [6, 84], [-6, 84]], WEISS, 3) + eck([[-44, -62], [30, -62], [44, -34], [-44, -34]], WEISS, 3) : form("M-9,-8V92A20,20 0 1 0 9,92V-8A24,24 0 0 0 20,-46L6,-30H-6L-20,-46A24,24 0 0 0 -9,-8Z", WEISS, 3), dreh(i ? 0 : 0))).join("")
  + kiste(1640, 742, 72, 76, INK, 4) + strich("M1656,742V726H1696V742", 5) + strich("M1640,768H1712", 3, WEISS);

const p109ersatzrad = motiv("p109er", 270, f => {
  const B = p109BODEN, SCHNITT = 148;
  if (f < SCHNITT) {
    /* ---- Garage: polieren, Reifen platt, Deckel ab ---- */
    const C = [1432, 494], platt = klemme(1 - Math.exp(-Math.max(0, f - 32) / 6)) * (f < 32 ? 0 : 1), sack = 46 * platt, kipp = Math.atan2(sack, p109VO - p109HI) * 180 / Math.PI, WX = 560;
    const G = 4.1, X = 1254, ab = sanft((f - 85) / 24), D = [mische(C[0], X + 4, ab), mische(C[1], B - 41 * G, ab) - 34 * Math.sin(Math.PI * ab)], rand = (w, r = 121) => [D[0] + r * Math.cos(w * Math.PI / 180), D[1] + r * Math.sin(w * Math.PI / 180)];
    const wisch = f * PI2 / 13, lappen = [1338 + 22 * Math.cos(wisch), 512 + 30 * Math.sin(wisch)];
    const an = sanft((f - 73) / 11), hand = [rand(mische(152, 180, ab)), rand(mische(124, 0, ab))];
    let p = spiel(f, { x: X, y: B, g: G, wer: "halbglatze", blick: 82, saat: 4, ...MIENE.ruhig, mund: "laecheln", seh: [0.3, 0] }, [
      [37, 13, { blick: 278, seh: [0, 0.4], kopf: { neig: 8 }, ...MIENE.ruhig, brauen: "hoch", augen: "punkt" }],
      [59, 14, { blick: 82, seh: [0.3, 0], kopf: { neig: 0 }, ...MIENE.froh, mund: "laecheln" }],
      [88, 18, { blick: 26, ...MIENE.ruhig, mund: "laecheln" }], [109, 6, { blick: 28, ...MIENE.ruhig, mund: "gerade", augen: "gross", brauen: "hoch", seh: [1, -0.3] }], [127, 9, { blick: 0, augen: "punkt", brauen: "gerade", mund: "gerade", seh: [0, 0] }]]);
    const ruhe = { winkel: [4, 14] }, wischt = { zu: lappen, hand: "offen" }, los = sanft((f - 30) / 9);
    /* nah liegt links im Bild, solange die Figur nach rechts blickt */
    if (f < 73) p.arme = f < 30 ? [wischt, { zu: rand(157, 116), hand: "offen" }] : [{ von: wischt, nach: ruhe, t: los }, { von: { zu: rand(157, 116), hand: "offen" }, nach: ruhe, t: los }];
    else p.arme = [0, 1].map(i => an < 1 ? { von: ruhe, nach: { zu: hand[i], hand: "locker" }, t: an } : { zu: hand[i], hand: "locker", haelt: ab > 0.12, handwinkel: 78 * sanft((ab - 0.5) * 2) * (!i && Math.sin(p.blick * Math.PI / 180) > 0.5 ? -1 : 1) });
    if (f >= 82 && f < 112) p.lehne = -6 * Math.sin(Math.PI * lin(f, 82, 30));
    const lid = [117, 139].map(a => f >= a && f < a + 6 ? [0.5, 1, 1, 1, 0.6, 0.2][f - a] : 0); p.lid = f > 108 ? Math.max(...lid) : p.lid;
    const deckel = bei(D[0], D[1], p109deckel(f < 32 ? -128 + 26 * Math.sin(f / 9) : -128 + 40 * ab)), vorKoerper = ab > 0.12;
    const luft = f >= 32 && f < 54 ? [0, 1, 2].map(i => { const n = lin(f, 32 + i * 3, 16), a = (i - 1) * 0.32 + 0.25; return n <= 0 || n >= 1 ? "" : strich(`M${r1(WX + p109VO + 130 + 100 * n)},${r1(B - 34 - Math.sin(a) * 110 * n)}l${r1(34 * (1 - n) + 8)},${r1(-34 * Math.sin(a))}`, 4.5); }).join("") : "";
    const K = fahre(f, { x: 960, y: 540, z: 1 }, [76, 34, { x: 1330, y: 560, z: 1.52 }]);
    return kam(K, () => steg(110, 1800, 800, 880, 40, 20) + p109garage()
      /* Schale an der Wand: innen das Rad, sein Schwerpunkt hängt still */
      + ring(C[0], C[1], 132, WEISS, 5) + ring(C[0], C[1], 119, "url(#p109er)", 3.5) + bei(C[0], C[1], p109eckig(0)) + (f > 108 ? p109funkel(C[0] + 58, C[1] - 58, 46, lin(f, 110, 16)) : "")
      + (vorKoerper ? "" : deckel) + (f < 36 ? p109funkel(1496, 414, 40, lin(f, 4, 13)) + p109funkel(1470, 580, 28, lin(f, 21, 12)) : "")
      + bei(WX, B, bei(0, 0, p109sitz + p109lenk + p109scheibe, "") , ` rotate(${r1(kipp)} ${p109HI} -100)`) + bei(WX + p109HI, B - 100, p109rund(20)) + bei(WX + p109VO, B - 100 + sack, p109rund(64, platt)) + bei(WX, B, p109karosse(0), ` rotate(${r1(kipp)} ${p109HI} -100)`) + luft
      + stelle({ ...p, ...(vorKoerper ? { ding: deckel } : {}), }).svg + (f < 30 ? strich(`M${r1(lappen[0] - 8)},${r1(lappen[1] - 62)}l-3,-19M${r1(lappen[0] + 18)},${r1(lappen[1] - 56)}l8,-17`, 4) : ""));
  }
  /* ---- Straße: Kante für Kante ---- */
  const n = f - SCHNITT, TAKT = 24, HALT = 3, k = Math.min(Math.floor(n / TAKT), 3), fertig = n >= 4 * TAKT, m = fertig ? TAKT : n - k * TAKT, x0 = 560;
  const kipp_ = q => { const u = klemme((q - HALT) / (TAKT - HALT)), U = 0.62; if (u < U) { const x = u / U; return 0.5 * (x + 0.26 * x * (1 - x)); } const q2 = u - U; return 0.5 + 0.6 * q2 + (0.5 - 0.6 * (1 - U)) / (1 - U) ** 2 * q2 * q2; };
  const lage = q => { const kk = Math.min(Math.floor(q / TAKT), 3), mm = q >= 4 * TAKT ? TAKT : q - kk * TAKT, ph = (-45 + 90 * kipp_(mm)) * Math.PI / 180, dr = 2 * p109A; return { x: kk * dr + p109A + p109R * Math.sin(ph), y: -p109R * Math.cos(ph), w: kk * 90 + 45 + ph * 180 / Math.PI }; };
  const q = lage(n), schlaege = [0, 1, 2, 3, 4].map(i => n - i * TAKT), seit = Math.max(0, ...schlaege.slice(1).filter(v => v >= 0).map((v, i, l) => v).slice(-1)), nach = schlaege.slice(1).filter(v => v >= 0), stoss = nach.length ? nach[nach.length - 1] : -1;
  const ax = x0 + p109VO + q.x, ay = B + q.y, ab = x0 + p109HI + q.x, D = p109VO - p109HI;
  const federn = feder(stoss, 15, 0.62, 7), koerperY = ay + 100 - B, w = Math.atan2(koerperY + federn, D) * 180 / Math.PI;
  /* Kopf und Hände folgen dem Schlag einen Augenblick später: erst staucht es, dann hebt es */
  const hopp = stoss < 0 ? 0 : 20 * Math.exp(-stoss / 7) * Math.sin(stoss * 0.5 - 0.2), nick = stoss < 0 ? 0 : 15 * Math.exp(-stoss / 6) * Math.sin(stoss * 0.52), schluss = sanft((n - 4 * TAKT + 2) / 8);
  const F = { x: -46, y: -92 + hopp * 0.8, g: 3.75, wer: "halbglatze", blick: mische(90, 52, sanft((n - 4 * TAKT - 3) / 9)), augen: stoss >= 0 && stoss < 7 ? "kneifen" : "punkt", brauen: "gerade", mund: "gerade", lid: f >= 256 && f < 261 ? [0.5, 1, 1, 0.7, 0.3][f - 256] : f < 240 ? MENSCH.lid(f, 9) : 0, lehne: 5 - nick * 0.5, kopf: { neig: nick, dy: hopp * 0.12 }, arme: [{ zu: [58, -284], hand: "faust", lage: "vorn" }, { zu: [70, -262], hand: "faust" }] };
  /* Stoßstange: hält einen Schlag, hängt nach dem zweiten an einer Schraube und fällt nach dem vierten, als schon alles steht */
  const n2 = n - 2 * TAKT, n3 = n - 3 * TAKT, n4 = n - 4 * TAKT - 7, haengt = (n2 < 0 ? 0 : 40 * (1 - Math.exp(-n2 / 7) * Math.cos(n2 * 0.6))) + (n3 < 0 ? 0 : 32 * (1 - Math.exp(-n3 / 7) * Math.cos(n3 * 0.6)));
  const los = n4 >= 0, t4 = klemme(n4 / 7), rad = w * Math.PI / 180, vor = 404 - p109HI, ort = [ab + vor * Math.cos(rad) + 14 * Math.sin(rad), B - 100 + vor * Math.sin(rad) - 14 * Math.cos(rad)], sprung = klemme((n4 - 7) / 7);
  const faellt = los ? bei(ort[0] + 14 * t4 + 40 * sprung, mische(ort[1] + 16, B + 8, t4 * t4) - 26 * 4 * sprung * (1 - sprung), form("M-20,-14H20V14H-20Z", INK, 4), dreh(w + 72 + 18 * t4 + 90 * sprung)) : "";
  const staub_ = nach.map((v, i) => staub(v, x0 + p109VO + p109A * (2 * i + 1) - 20, B - 4, 1.1, 5, 16) + staub(v, x0 + p109VO + p109A * (2 * i + 3) + 20, B - 4, 1.1, 5, 16)).join("");
  const risse = nach.map((v, i) => { const x = x0 + p109VO + p109A * 2 * (i + 1), u = klemme(v / 3); return strich(`M${r1(x - 66 * u)},${B + 5}H${r1(x + 66 * u)}M${r1(x - 60)},${B + 5}l${r1(-16 * u)},${r1(16 * u)}M${r1(x + 62)},${B + 5}l${r1(14 * u)},${r1(14 * u)}`, 4); }).join("");
  const ruettel = stoss < 0 ? 0 : 9 * Math.exp(-stoss / 3) * Math.cos(stoss * 2.1);
  const K = fahre(f, { x: 860, y: 560, z: 1.16 }, [SCHNITT + 20, 80, { x: 1150, y: 610, z: 1.4 }]);
  return kam({ ...K, y: K.y - ruettel }, () => NATUR.wolke(1420, 330, 230, { form: 1, strich: 5 * LW }) + steg(40, 1716, 800, 884, 40, 20)
    + eck([[64, 330], [400, 330], [400, 806], [64, 806]], WEISS, 5) + eck([[40, 270], [424, 270], [424, 330], [40, 330]], INK, 5) + eck([[112, 392], [352, 392], [352, 806], [112, 806]], INK, 5) + strich("M112,406H352M112,420H352", 3, WEISS)
    + strich("M1640,806V560", 10) + form("M1560,590a70,70 0 0 1 8,-128a78,78 0 0 1 146,6a66,66 0 0 1 4,122Z", WEISS, 5)
    + risse + staub_ + bei(ab, B - 100, bei(-p109HI, 100, p109sitz + stelle(F).svg), dreh(w))
    + bei(ab, B - 100, p109rund(q.x / p109R * 180 / Math.PI + 20)) + bei(ax, ay, p109eckig(q.w))
    + bei(ab, B - 100, bei(-p109HI, 100, p109lenk + p109scheibe + p109karosse(los ? undefined : haengt)), dreh(w)) + faellt);
});

/* ---- 1175 Im Durchschnitt knietief ---- */
/* Maße in Einheiten der Figur (1 = 4 Bildpunkte), Wasserspiegel bei y = 0, y nach unten. Das Bett ist so gerechnet, dass die mittlere Tiefe
   zwischen den Ufern genau KNIE beträgt: Aus Breite, flachem Teil und Lochtiefe folgt die Breite des Lochs. */
const p117 = (() => {
  const G = 4, KNIE = 15, BREIT = 320, TIEF = 74.5, FLACH = 2.6, UFER = -9;
  const stuetzen = loch => { const m = BREIT / 2, a = m - loch / 2; return [[-400, UFER], [-14, UFER], [8, FLACH], [a - 52, FLACH + 0.8], [a - 25, KNIE], [a, KNIE], [a + 4, TIEF], [BREIT - a - 5, TIEF], [BREIT - a, FLACH + 5], [BREIT - a + 26, FLACH + 1], [BREIT - 8, FLACH], [BREIT + 14, UFER], [BREIT + 400, UFER]]; };
  const wert = (l, x) => { let i = 1; while (i < l.length - 1 && x > l[i][0]) i++; const [a, b] = [l[i - 1], l[i]]; return a[1] + (b[1] - a[1]) * klemme((x - a[0]) / (b[0] - a[0] || 1)); };
  const mittel = l => { let s = 0; const n = 1320; for (let i = 0; i < n; i++) s += Math.max(0, wert(l, (i + 0.5) * BREIT / n)); return s / n; };
  let lo = 10, hi = 120; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (mittel(stuetzen(m)) < KNIE) lo = m; else hi = m; }
  const bett = stuetzen(lo); return { G, KNIE, BREIT, TIEF, UFER, bett, kante: bett[5][0], tiefe: x => wert(bett, x) };
})();
/* Strohhut: (x, y) Mitte der Krempe, g Bildpunkte je Einheit */
const p117hut = (x, y, w, g) => bei(x, y, form("M-12,0L-10,-13Q0,-17 10,-13L12,0Z".replace(/-?\d+/g, v => r1(v * g)), WEISS, 5) + form("M-12.3,-5L12.3,-5L12,0L-12,0Z".replace(/-?[\d.]+/g, v => r1(v * g)), INK, 4) + form("M-24,1Q0,-3 24,1Q0,6 -24,1Z".replace(/-?\d+/g, v => r1(v * g)), WEISS, 5), dreh(w));
const p117fluss = motiv("p117fl", 270, f => {
  const { G, KNIE, BREIT, TIEF, UFER, bett, kante, tiefe } = p117, W0 = { oben: 0, welle: 5, laenge: 150, tempo: 1 }, X0 = -25, X1 = kante - 11, LOS = 40, TAKT = 12, STEHT = 126, SCHRITT = 154, FALL = 161, HOCH = 192;
  /* ---- Figur ---- */
  const basis = { g: G, x: X0 * G, y: UFER * G, lid: MENSCH.lid(f, 5) }, haengt = [{}, {}];
  let p, hut;
  if (f < LOS) {
    const ab = sanft((f - 13) / 10) * (1 - sanft((f - 29) / 9)), b = MENSCH.beuge(ab, 0.6);
    p = spiel(f, { ...basis, blick: 328, ...MIENE.ruhig, mund: "ruhig", seh: [-0.9, -0.1], kopf: { neig: 0 } }, [[6, 9, { blick: 90, seh: [0, 0], kopf: { neig: 0 } }]]);
    if (ab > 0) { const knie = [X0 * G + 9 * G, (UFER - KNIE - 2) * G]; p = { ...p, ...b, arme: [ab < 1 ? { von: {}, nach: { zu: knie, hand: "offen" }, t: ab } : { zu: knie, hand: "offen" }, {}], seh: [0, 0.6] }; }
    if (f > 29) p.mund = "laecheln";
  } else if (f < SCHRITT) {
    const q = MENSCH.gang(f, { von: [X0 * G, 0], bis: [X1 * G, 0], ab: LOS, g: G, takt: TAKT, schritt: 20, blick: 90 });
    const s = x => { let v = 0; for (let k = -4; k <= 4; k++) v += tiefe(Math.min(x / G + k * 2.6, X1)); return v / 9 * G; };
    p = { ...basis, ...q, y: s(q.x), beine: q.beine.map(b => ({ ...b, fuss: [b.fuss[0], b.fuss[1] + tiefe(Math.min(b.fuss[0] / G, kante - 1)) * G] })), ...MIENE.ruhig, mund: "laecheln", brauen: "hoch" };
    const u = sanft((f - STEHT) / 9), z = sanft((f - SCHRITT + 9) / 9), steht = { ...basis, x: X1 * G, y: tiefe(X1) * G };
    if (u > 0) p = spiel(f, { ...steht, blick: 90, ...MIENE.ruhig, mund: "laecheln", brauen: "hoch" }, [[STEHT, 9, { blick: 22, ...MIENE.froh, augen: "punkt", mund: "laecheln", arme: [{}, { winkel: [38, 104], hand: "daumen" }] }], [SCHRITT - 8, 8, { blick: 66, mund: "laecheln", seh: [0, 0] }]]);
  } else {
    /* Schritt ins Leere, Sturz, unten einknicken, auf die Zehen */
    const s = lin(f, SCHRITT, FALL - SCHRITT), t = Math.max(0, f - FALL), oben = tiefe(X1) * G, xs = mische(X1, BREIT / 2 - 1, sanft((f - SCHRITT) / 16)) * G;
    const h = sanft((f - HOCH) / 14), fall_ = klemme(t / 9), y = mische(oben, TIEF * G, fall_ * fall_ * (3 - 2 * fall_) * 0.5 + 0.5 * fall_), hock = 9 * sanft((t - 6) / 5) * (1 - h), zittern = h >= 1 ? 0.5 * Math.sin((f - HOCH) * 0.9) * Math.exp(-(f - HOCH - 14) / 16) : 0;
    const steil = 48 * h, dreht = f < HOCH ? mische(66, 0, sanft((t - 3) / 12)) : 30 * h, rudern = f < 238 ? Math.sin(f * 0.34) * (1 - lin(f, 222, 16)) : 0;
    p = { ...basis, x: xs, y, blick: dreht, huefte: [0, hock - 6.6 * h + zittern], kopf: { neig: 0, dy: -1.8 * h }, lehne: 9 * Math.sin(Math.PI * klemme(s * 0.5 + t * 0.06)) };
    if (f < FALL) p.beine = [{ fuss: [X1 * G + 3 * G * 0 + mische(0, 26, sanft(s)) * G, oben - (9 * Math.sin(Math.PI * Math.min(s, 0.8)) - 4 * sanft(s)) * G], winkel: mische(0, -12, s) }, { fuss: [X1 * G, oben - 3 * G], winkel: 34 * sanft(s) }];
    else if (dreht > 50) { const v = klemme(t / 8); p.beine = [{ winkel: [mische(34, 12, v), mische(20, 34, v)], fusswinkel: 20 }, { winkel: [mische(-24, -6, v), mische(20, 30, v)], fusswinkel: 34 }]; }
    else p.beine = [-1, 1].map(i => ({ fuss: [xs + i * 7.5 * G, TIEF * G - Math.max(0, 10 * (1 - sanft((t - 4) / 6))) * G], winkel: 0 }));
    /* Der Daumen bleibt oben, auch als der Rest verschwindet; die andere Hand sucht Halt und liegt am Ende auf dem Wasser */
    const w1 = sanft((t - 1) / 7), vorn = sanft((t - 7) / 7), daumen = { von: { winkel: [38, 104] }, nach: { winkel: [mische(mische(118, 152, vorn), 116, h), mische(mische(26, -6, vorn), -8, h)] }, t: w1, hand: "daumen", handwinkel: mische(0, mische(48, 26, h), vorn) };
    const flach = { winkel: [106 + 7 * rudern, -4], hand: "offen", handwinkel: -8 * rudern }, sucht = { von: {}, nach: { winkel: [142 + 8 * Math.sin(f * 0.5), 16], hand: "offen" }, t: sanft((t - 5) / 7) };
    p.arme = [h <= 0 ? sucht : h >= 1 ? flach : { von: sucht, nach: flach, t: h, hand: "offen" }, daumen];
    Object.assign(p, f < FALL + 1 ? { ...MIENE.ruhig, mund: "laecheln", seh: [0, 0] } : f < HOCH + 4 ? { augen: "gross", brauen: "hoch", mund: "o" } : { augen: "gross", brauen: "sorge", mund: "gepresst", seh: [0, 0] });
    p.lid = [HOCH + 20, HOCH + 48].map(a => f >= a && f < a + 5 ? [0.5, 1, 1, 0.7, 0.3][f - a] : 0).reduce((a, b) => Math.max(a, b));
    if (h > 0) p.zehen = h;
  }
  const zehen = p.zehen || 0; delete p.zehen;
  if (zehen) p.beine = p.beine.map(b => ({ fuss: [b.fuss[0], b.fuss[1]], winkel: 42 * zehen }));
  const S = stelle(p), kopfHut = [S.kopf[0], S.kopf[1] - 8.6 * G], spiegel = NATUR.wellenhoehe(f, S.kopf[0], W0);
  /* Der Hut bleibt auf dem Wasser, wenn der Kopf untergeht, und sitzt wieder, wenn er auftaucht */
  const nass = f >= FALL && kopfHut[1] > spiegel - 2; hut = nass ? [kopfHut[0] + 0, spiegel - 2 + 7 * Math.exp(-(f - FALL) / 12) * Math.sin((f - FALL) * 0.5), 5 * Math.sin((f - FALL) * 0.3) * Math.exp(-(f - FALL) / 26)] : [kopfHut[0], kopfHut[1], S.kopfwinkel];
  /* ---- Bild ---- */
  const land = [...bett.slice(1, -1)], LI = -92, RE = BREIT + 20, UNT = TIEF + 15, q = v => [v[0] * G, v[1] * G], boden = [[LI, UFER], ...land, [RE, UFER], [RE, UNT], [LI, UNT]].map(q);
  const steine = [[-70, 12], [-30, 26], [22, 22], [58, 34], [92, 24], [118, 52], [-52, 50], [10, 58], [66, 64], [212, 30], [238, 54], [276, 24], [304, 44], [326, 31], [318, 66], [198, 72], [-78, 74], [258, 76], [116, 82]].map(([x, y], i) => { const r = 3.2 + 3 * zufall(i + 3); return eck([[x - r, y], [x - r * 0.5, y - r * 0.6], [x + r * 0.6, y - r * 0.5], [x + r, y + r * 0.1], [x + r * 0.4, y + r * 0.6], [x - r * 0.7, y + r * 0.5]].map(q), i % 4 === 1 ? INK : WEISS, 3.5); }).join("");
  const wl = []; for (let x = -1; x <= BREIT + 1; x += 3) wl.push([x * G, NATUR.wellenhoehe(f, x * G, W0)]);
  const wasser = NATUR.moire("p117flm", f, { tempo: 1, tinte: 1.2 }) + `<path d="${zieh([...wl, [(BREIT + 1) * G, TIEF * G + 9], [-G, TIEF * G + 9]])}Z" fill="url(#p117flm)"/>`;
  const schild = bei(-68 * G, UFER * G, kiste(-7, -92 * G, 14, 92 * G, WEISS, 5) + kiste(-18 * G, -93 * G, 36 * G, 65 * G, INK, 5)
    + `<circle cx="0" cy="${-80 * G}" r="${6.6 * G}" fill="none" stroke="${WEISS}" stroke-width="12"/>` + strich(`M${-8.6 * G},${-70.6 * G}L${8.6 * G},${-89.4 * G}`, 11 / LW, WEISS)
    + `<circle cx="0" cy="${-62.5 * G}" r="${4.3 * G}" fill="${WEISS}"/><path d="M${-5 * G},${-56 * G}H${5 * G}V${-43 * G}H${4 * G}V${-32 * G}H${0.9 * G}V${-43 * G}H${-0.9 * G}V${-32 * G}H${-4 * G}V${-43 * G}H${-5 * G}Z" fill="${WEISS}"/>`
    + `<path d="M${-13 * G},${-37 * G}q${3.25 * G},${-3 * G} ${6.5 * G},0t${6.5 * G},0t${6.5 * G},0t${6.5 * G},0" fill="none" stroke="${GRUEN}" stroke-width="12" stroke-linecap="round"/>`);
  /* Ringe, wo Beine oder Kopf durch die Oberfläche gehen */
  const naessen = p.x > 6 * G && f < FALL ? [0, 1].map(i => { const n = ((f + i * 13) % 26) / 26, b = (20 + 20 * n) * G; return strich(`M${r1(S.kopf[0] - b)},${r1(NATUR.wellenhoehe(f, S.kopf[0] - b, W0) - 9)}h${r1(-9 * G * (1 - n))}M${r1(S.kopf[0] + b)},${r1(NATUR.wellenhoehe(f, S.kopf[0] + b, W0) - 9)}h${r1(9 * G * (1 - n))}`, 3.5); }).join("") : "";
  const n = f - FALL - 1, spritzt = n >= 0 && n < 30 ? Array.from({ length: 17 }, (_, i) => { const a = -Math.PI / 2 + (i - 8) * 0.14, v = 20 + 12 * zufall(i * 5 + 2), x = S.kopf[0] + (i - 8) * 10 + Math.cos(a) * v * n, y = Math.sin(a) * v * n + 0.95 * n * n, r = 5 + 8 * zufall(i + 1); return y > 4 ? "" : bei(x, y, form(`M0,${r1(-r * 2.1)}C${r1(r * 0.3)},${r1(-r)} ${r1(r)},${r1(-r * 0.5)} ${r1(r)},${r1(r * 0.2)}A${r1(r)},${r1(r)} 0 1 1 ${r1(-r)},${r1(r * 0.2)}C${r1(-r)},${r1(-r * 0.5)} ${r1(-r * 0.3)},${r1(-r)} 0,${r1(-r * 2.1)}Z`, WEISS, 4), dreh(Math.atan2(1.9 * n + Math.sin(a) * v, Math.cos(a) * v) * 180 / Math.PI - 90)); }).join("") : "";
  const blasen = f > FALL + 6 && f < HOCH + 16 ? Array.from({ length: 9 }, (_, i) => { const m = f - FALL - 7 - i * 3; if (m < 0) return ""; const y0 = S.kopf[1] + 8 * G, y = y0 - m * 6 - 10, x = S.kopf[0] + (i % 2 ? 1 : -1) * (30 + 9 * zufall(i)) + 8 * Math.sin(m * 0.4 + i); return y < 14 ? "" : ring(x, y, 6 + 8 * zufall(i + 9), WEISS, 4); }).join("") : "";
  const strecke = sanft((f - 224) / 18), linie = strecke > 0 ? [[13, WEISS], [6, INK]].map(([b, c]) => `<path d="M${2 * G},${KNIE * G}H${r1(mische(2, BREIT - 2, strecke) * G)}" fill="none" stroke="${c}" stroke-width="${r1(b * LW)}" ${c === INK ? 'stroke-dasharray="26 16"' : ""}/>`).join("") : "";
  const c = f < STEHT + 10 ? mische(-28, 92, fahrt(f, LOS + 4, STEHT - LOS, 0.25)) : 92, z0 = 1.72, bild = { x: c * G, y: 20 * G - 540 / z0, z: z0 };
  const u = sanft((f - FALL - 8) / 48), K = { x: mische(bild.x, (BREIT / 2 - 36) * G, u), y: mische(bild.y, 9 * G, u), z: Math.exp(mische(Math.log(z0), Math.log(1.06), u)) };
  return kam(K, () => NATUR.wolke(248 * G, -58 * G, 260, { form: 0, strich: 5 * LW }) + NATUR.wolke(44 * G, -119 * G, 200, { form: 2, strich: 5 * LW }) + wasser + eck(boden, WEISS, 5) + steine + schild
    + linie + (n > 9 ? spritzt : "") + S.svg + blasen + strich(zieh(wl.filter(e => e[1] < tiefe(e[0] / G) * G)), 5) + naessen + p117hut(hut[0], hut[1], hut[2], G) + (n > 9 ? "" : spritzt));
});

/* ---- 1203 Cockpit im Wohnzimmer ---- */
/* Maße in Einheiten der Figur; x nach rechts, y nach oben, z in die Tiefe. Die Figur blickt in die Tiefe auf das Bild an der Wand. */
const p120 = (() => {
  const S60 = Math.sin(Math.PI / 3), pult = (u, v, h = 0) => [u, 41 + v * S60 + h * 0.5, 42 + v * 0.5 - h * S60];
  const kreis = (n, r, a0 = 0) => Array.from({ length: n }, (_, i) => [r * Math.cos(a0 + i * PI2 / n), r * Math.sin(a0 + i * PI2 / n)]);
  /* Wolke als Vieleck: oberer Rand vieler Kreise über einer geraden Unterkante */
  const wolke = (x, y, s, l) => { const a = Math.min(...l.map(c => c[0] - c[2])), b = Math.max(...l.map(c => c[0] + c[2])), p = [[b, 0], [a, 0]]; for (let i = 0; i <= 64; i++) { const t = a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * i / 64)); p.push([t, Math.max(0, ...l.map(c => { const d = c[2] ** 2 - (t - c[0]) ** 2; return d <= 0 ? 0 : c[1] + Math.sqrt(d); }))]); } return p.map(q => [x + q[0] * s, y + q[1] * s]); };
  const W1 = [[-14, 4, 6], [-5, 8, 8], [6, 9, 9], [16, 4, 6]], W2 = [[-10, 3, 5], [0, 6, 8], [10, 3, 5]], W3 = [[-18, 3, 5], [-9, 7, 7], [2, 10, 9], [12, 6, 7], [20, 2, 4]];
  const uhren = [...[-49, -33, -17].flatMap(u => [[u, 29, 6.6], [-u, 29, 6.6]]), ...[-44, -25].flatMap(u => [[u, 11, 7.8], [-u, 11, 7.8]]), [0, 11, 7.8]].map(([u, v, r], i) => ({ u, v, r, mitte: -40 + 80 * zufall(i * 3 + 1), takt: 1.1 + 0.9 * zufall(i * 7 + 2), hub: 7 + 6 * zufall(i * 5 + 4), saat: i * 2.4, schwarz: i % 4 === 2 }));
  return { pult, kreis, wolke, W1, W2, W3, uhren };
})();
/* Drei Lagen von hinten nach vorn, damit sich Zimmer, Pult und Sessel nicht gegenseitig zerschneiden */
const p120zimmer = r => welt3(w => {
  const { wolke, W1, W2, W3 } = p120, BX = 128, BU = 66, BO = 150, VX = 158, HZ = 112, VZ = -128;
  /* Boden als Platte, zwei Wände */
  w.quader([-VX, VX], [-8, 0], [VZ, HZ + 8], { deko: { o: [-100, -60, -20, 20, 60, 100].map(z => Lin([[0, z + 0 - VZ - 0], [2 * VX, z - VZ]], 2.4)) } });
  w.quader([-VX, VX], [0, 176], [HZ, HZ + 8], { deko: { v: [Lin([[0, 9], [2 * VX, 9]], 2.6)] } });
  w.quader([-VX - 8, -VX], [0, 176], [-40, HZ + 8], { deko: { r: [Lin([[0, 9], [HZ + 40, 9]], 2.6), feld(16, 0, 54, 126, WEISS, 4), feld(24, 66, 38, 50, "none", 3), feld(24, 12, 38, 42, "none", 3), feld(62, 57, 4, 7, INK, 3)] } });
  /* Teppich */
  w.flaeche([[-92, 0.4, -76], [92, 0.4, -76], [92, 0.4, 88], [-92, 0.4, 88]], { innen: [0, -5, 0], rang: 2, w: 5, deko: [{ p: [[-82, 0.4, -66], [82, 0.4, -66], [82, 0.4, 78], [-82, 0.4, 78]], zu: true, fuell: r, w: 3 }] });
  /* das Wolkenbild mit Rahmen */
  const im = l => l.map(([x, y]) => [klemme(x, -BX, BX), klemme(y, BU, BO), HZ - 4]), rahmen = (o) => [[-BX - o, BU - o, HZ - 4], [BX + o, BU - o, HZ - 4], [BX + o, BO + o, HZ - 4], [-BX - o, BO + o, HZ - 4]];
  w.quader([-BX - 6, BX + 6], [BU - 6, BO + 6], [HZ - 4, HZ], { fuell: INK, deko: { v: [] } });
  w.flaeche(rahmen(0).map(p => [p[0], p[1], HZ - 4.3]), { fuell: r, innen: [0, 100, HZ], w: 3, deko: [[-92, 104, 1.5, W1], [-34, 88, 1.3, W2], [8, 116, 1.6, W3], [62, 92, 1.4, W1], [104, 122, 1.2, W2], [-60, 130, 0.9, W2], [-112, 80, 0.9, W3]].map(([x, y, s, l]) => ({ p: im(wolke(x, y, s, l)).map(p => [p[0], p[1], HZ - 4.3]), zu: true, fuell: WEISS, w: 4 })) });
});
const p120pult = () => welt3(w => {
  const { pult } = p120;
  w.quader([-60, 60], [0, 41], [50, 72], {});
  const seite = x => [[x, 41, 42], [x, 41 + 40 * 0.866, 62], [x, 41 + 40 * 0.866, 72], [x, 41, 72]];
  w.flaeche(seite(60), { innen: [0, 60, 66] }); w.flaeche(seite(-60), { innen: [0, 60, 66] }); w.flaeche([[-60, 41, 42], [60, 41, 42], [60, 41, 50], [-60, 41, 50]], { innen: [0, 60, 66] });
  w.flaeche([[-60, 41, 72], [60, 41, 72], [60, 75.6, 72], [-60, 75.6, 72]], { innen: [0, 60, 60] });
  w.flaeche([pult(-60, 0), pult(60, 0), pult(60, 40), pult(-60, 40)], { fuell: INK, innen: [0, 45, 68] });
  w.quader([-63, 63], [75.6, 80], [61.5, 73], { fuell: INK });
  /* Frontscheibe: nur der Rahmen */
  for (const [a, b] of [[-62, -58], [-2, 2], [58, 62]]) w.quader([a, b], [80, 118], [64, 68], { fuell: INK });
  w.quader([-62, 62], [118, 123], [64, 68], { fuell: INK, ohne: "" });
  /* Stehlampe */
  w.walze(-134, 60, 13, 0, 4, { fuell: INK }); w.linie([[-134, 4, 60], [-134, 112, 60]], 9); w.walze(-134, 60, 26, 104, 138, { r2: 16, n: 18 });
});
const p120sessel = () => welt3(w => {
  w.quader([-19, 19], [3, 16], [-26, 4], {});
  w.quader([-29, 29], [3, 50], [-38, -26], { deko: { v: [Lin([[29, 10], [29, 47]], 3)] } });
  w.quader([-29, -19], [3, 30], [-26, 8], {}); w.quader([19, 29], [3, 30], [-26, 8], {});
  w.trenne([19, 0, 0], [19, 10, 0], [19, 0, 10]); w.trenne([-19, 0, 0], [-19, 10, 0], [-19, 0, 10]); w.trenne([0, 0, -26], [10, 0, -26], [0, 10, -26]);
  /* Beistelltisch mit Tasse */
  w.quader([36, 64], [28, 32], [-78, -50], {}); for (const [x, z] of [[39, -75], [61, -75], [39, -53], [61, -53]]) w.linie([[x, 0, z], [x, 28, z]], 6);
});
const p120tasse = () => welt3(w => {
  w.walze(50, -64, 6, 32, 42, { n: 16 });
});
const p120cockpit = motiv("p120co", 270, function (f, r) {
  const { pult, kreis, uhren } = p120, WE = this.S.w = this.S.w || [p120zimmer(r), p120pult(), p120sessel(), p120tasse()], AB = 62, AN = 152, STEIL = 188, BLICK = 209;
  /* ---- Kamera ---- */
  const u = sanft((f - AB) / (AN - AB)), eng = 1 - u, wiegt = Math.sin(f / 15);
  const ort = raumbahn(f, [[AB - 8, [0, 84, -14]], [AB + 22, [84, 92, -34]], [AB + 44, [122, 100, -58]], [AN, [212, 124, -114]]]), ziel = raumbahn(f, [[AB - 8, [0, 78, 60]], [AB + 30, [10, 70, 60]], [AN, [6, 58, 18]]]);
  const K = auge({ ort: [ort[0] + 4 * wiegt * eng, ort[1] + 1.2 * Math.sin(f / 9) * eng, ort[2]], ziel, roll: 5 * wiegt * eng }, { F: 980, mass: 3.4 });
  const auf = (u0, v0, h) => p => K.p(pult(u0 + p[0], v0 + p[1], h)), zug = (l, zu = true) => l.map((p, i) => (i ? "L" : "M") + r1(p[0]) + "," + r1(p[1])).join("") + (zu ? "Z" : ""), pfad = (d, fuell, w, farbe = INK) => `<path d="${d}" fill="${fuell}" stroke="${farbe}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  /* ---- Anzeigen ---- */
  const tafel = () => { const mm = K.p(pult(0, 20))[2], w5 = K.w(mm, 5), w3 = K.w(mm, 3.4); let s = "";
    for (const e of uhren) { const q = auf(e.u, e.v, 0.3), F = e.schwarz ? INK : WEISS, L = e.schwarz ? WEISS : INK; s += pfad(zug(kreis(30, e.r).map(q)), F, w5, WEISS); if (!e.schwarz) s += pfad(zug(kreis(30, e.r * 0.92).map(q)), "none", w3 * 0.6);
      let d = ""; for (let i = 0; i <= 8; i++) { const a = (-130 + i * 32.5) * Math.PI / 180, c = [Math.sin(a), Math.cos(a)]; d += zug([q([c[0] * e.r * (i % 2 ? 0.72 : 0.62), c[1] * e.r * (i % 2 ? 0.72 : 0.62)]), q([c[0] * e.r * 0.82, c[1] * e.r * 0.82])], false); } s += pfad(d, "none", w3, L);
      const a = (e.mitte + 16 * Math.sin(f / 23 + e.saat) + e.hub * Math.sin(f * e.takt + e.saat) * (0.7 + 0.3 * Math.sin(f / 7 + e.saat))) * Math.PI / 180, c = [Math.sin(a), Math.cos(a)];
      s += pfad(zug([q([-c[0] * e.r * 0.25, -c[1] * e.r * 0.25]), q([c[0] * e.r * 0.74, c[1] * e.r * 0.74])], false), "none", w5 * 1.25, L) + pfad(zug(kreis(10, e.r * 0.13).map(q)), L, 1, L); }
    /* künstlicher Horizont in der Mitte oben, kippt mit */
    const q = auf(0, 29, 0.3), R = 6.9, k = 5 * wiegt * eng * 2.2 * Math.PI / 180 + 0.05 * Math.sin(f * 1.3), halb = Array.from({ length: 16 }, (_, i) => { const a = Math.PI + k + i * Math.PI / 15; return q([R * Math.cos(a), R * Math.sin(a)]); });
    s += pfad(zug(kreis(30, R).map(q)), WEISS, w5, WEISS) + pfad(zug(halb), INK, 1) + pfad(zug([q([-4.4, 0]), q([-1.6, 0]), q([0, -1.6]), q([1.6, 0]), q([4.4, 0])], false), "none", w5 * 1.9, WEISS) + pfad(zug([q([-4.4, 0]), q([-1.6, 0]), q([0, -1.6]), q([1.6, 0]), q([4.4, 0])], false), "none", w5 * 0.9);
    /* Lämpchen und Kippschalter */
    for (let i = 0; i < 12; i++) { const x = -34.5 + i * 6.27, an = Math.sin(f * (0.16 + 0.11 * zufall(i + 40)) + i * 1.7) > 0.1; s += pfad(zug([[-1.5, -1], [1.5, -1], [1.5, 1], [-1.5, 1]].map(auf(x, 20.4, 0.3))), an ? WEISS : INK, w3 * 0.8, WEISS); }
    for (const x of [-56, 56]) for (const y of [6, 14, 22, 30]) { const hoch = (y / 8 + (x > 0 ? 1 : 0)) % 2 < 1 ? 1 : -1; s += pfad(zug(kreis(12, 1.5).map(auf(x, y, 0.3))), INK, w3 * 0.8, WEISS) + pfad(zug([K.p(pult(x, y, 0.3)), K.p(pult(x, y + 2 * hoch, 4))], false), "none", w5 * 1.5, WEISS); }
    return s; };
  /* ---- Lenksäule ohne Lenkrad ---- */
  const stumpf = () => { const a = K.p([0, 36, 50]), b = K.p([0, 47, 27]), c = K.p([0, 48, 25]), g = b[2], l = zug([a, b], false); return pfad(l, "none", 8.4 * g, INK) + pfad(l, "none", 8.4 * g - 2 * K.w(g, 5), WEISS) + pfad(zug([b, c], false), "none", 11 * g, INK) + pfad(zug([b, c], false), "none", 11 * g - 2 * K.w(g, 5), WEISS) + pfad(zug([c, K.p([0, 48.9, 23.2])], false), "none", 7 * g, INK) + pfad(zug([c, K.p([0, 48.9, 23.2])], false), "none", 7 * g - 2 * K.w(g, 4), GRUEN); };
  /* ---- Figur ---- */
  const lenkt = sanft((f - 60) / 20) * (1 - sanft((f - STEIL + 12) / 12)), w = 38 * Math.sin((f - 70) / 13) * lenkt * Math.PI / 180, seht = sanft((f - STEIL) / 10), zu = sanft((f - BLICK) / 18), auf_ = sanft((f - STEIL - 4) / 10);
  const griff = [1, -1].map(i => { const a = Math.PI / 2 - i * 1.02 - w, R = 15 + 1.5 * auf_; return [R * Math.cos(a), 52 + R * Math.sin(a) * 0.92 - 5 * auf_, 21 - R * Math.sin(a) * 0.35]; });
  const ZEIGT = [{ winkel: [66, 84], hand: "offen" }, { winkel: [12, 16], hand: "locker" }];
  const p = { blick: 180 - 112 * zu, sitz: [4 * Math.sin(w), 17, -10], lehne: 4 + 5 * seht * (1 - zu), kopf: { neig: 9 * seht * (1 - zu), dx: 5 * Math.sin(w) }, beine: [1, -1].map(i => ({ fuss: [i * 9, 0, 9] })), arme: griff.map((g, i) => { const a = { zu: g, hand: auf_ > 0.5 ? "offen" : "faust" }; return zu <= 0 ? a : zu >= 1 ? ZEIGT[i] : { von: a, nach: ZEIGT[i], t: zu, hand: "offen" }; }), wer: "schirmmuetze", lid: MENSCH.lid(f, 3), ...MIENE.ruhig, mund: seht > 0.5 ? "gerade" : "laecheln", seh: zu > 0.5 ? [0, 0] : [0, 0.7 * seht] };
  return WE[0].malen(K) + WE[1].malen(K) + tafel() + stumpf() + WE[2].malen(K, [[[3 * Math.sin(w), 42, -6], K => RAUM.mensch(K, [0, 0, 8], p)]]) + WE[3].malen(K);
});

Object.assign(EFFEKTE, { p109ersatzrad, p117fluss, p120cockpit });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p109ersatzrad", [
  ["halbglatze", "reicht0", 9, 13],
  ["halbglatze", "reicht0", 22, 26],
  ["halbglatze", "hand0", 39, 44],
  ["halbglatze", "hand1", 43, 48],
  ["halbglatze", "hand1", 62, 66],
  ["halbglatze", "hand0", 67, 71],
  ["halbglatze", "reicht0", 99, 101],
]);
ruhig("p117fluss", [
  ["", "fuss0", 123, 130],
  ["", "hand0", 124, 127],
  ["", "hand0", 165, 174],
]);
ruhig("p120cockpit", [
  ["schirmmuetze", "unten0", 217, 226],
]);
