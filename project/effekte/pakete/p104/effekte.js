/* Metaphern, Paket 104: Schnittstellen, Pakete, Meldungen, Begrüßungen (1040 bis 1049)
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

/* ---- Gesicht für Dinge: Lider, Brauen, Blick und Mund, übernommen aus Paket 65 ---- */
const GESICHT = (() => {
const weichU = t => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };
const strichArt = (w, fill = "none") => ` fill="${fill}" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
const linie = (d, w = 5, fill = "none") => `<path d="${d}"${strichArt(w, fill)}/>`;
const an = (x, y, innen, dreh = 0, sx = 1, sy = sx) => `<g transform="translate(${r1(x)} ${r1(y)})${dreh ? ` rotate(${dreh.toFixed(2)})` : ""}${sx !== 1 || sy !== 1 ? ` scale(${sx.toFixed(4)} ${sy.toFixed(4)})` : ""}">${innen}</g>`;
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

return { miene, mime };
})();
const gesicht = GESICHT.miene, { mime } = GESICHT;


/* ---- 1040 Brett zwischen zwei Fenstern ---- */
const p104brett = (() => {
  const id = "p104b", LX = 700, RX = 1220, SY = 690, FY = 842, SH = 430, G = 3.7, AF = 580, BF = 1352, SCHUB = [22, 38, 54], LOS = 110, STOP = 142, WEI = 164, AN = 200;
  /* hk: Lage des Henkels, 1 rechts, -1 links; dazwischen wandert er hinter der Tasse herum */
  const henkel = hk => { const d = `M${r1(46 * hk)},-74C${r1(88 * hk)},-78 ${r1(86 * hk)},-26 ${r1(38 * hk)},-28`; return strich(d, 15) + strich(d, 6, WEISS); }, HX = 74, HY_ = -52;
  const tasse = (w, beine, ges, dampf, f, hk = 1) => (beine ? beine : "") + henkel(hk) + form("M-50,-92H50L40,-6Q38,0 30,0H-30Q-38,0 -40,-6Z", GRUEN, 5.5) + `<ellipse cx="0" cy="-92" rx="50" ry="9" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * LW)}"/>` + (dampf ? strich([-18, 14].map((x, i) => `M${x},-112q${r1(10 * Math.sin(f / 6 + i))},-14 0,-26t0,-24`).join(""), 4) : "") + ges;
  const mi = mime([{ da: 0 }], [[LOS - 14, 7, ["staunt", { da: 1, bx: 1 }]], [LOS - 2, 6, ["froh", { bx: 0.9 }]], [STOP - 8, 6, ["angst", { bx: 0.2, by: 1 }]], [WEI - 4, 7, "kneift"], [AN - 6, 7, ["lacht", {}]], [AN + 12, 6, { da: 0 }]], 5);
  return motiv(id, 262, (f, R) => {
    const K = { x: raumbahn(f, [[0, 900], [60, 950], [LOS - 16, 760], [STOP - 10, 900], [STOP + 4, 960], [WEI - 6, 960], [WEI + 8, 1010], [AN, 1220], [230, 1120], [262, 1120]]), y: raumbahn(f, [[0, 620], [60, 630], [LOS - 16, 640], [STOP - 10, 650], [STOP + 4, 1390], [WEI - 6, 1390], [WEI + 8, 640], [AN, 640], [230, 610], [262, 610]]), z: raumbahn(f, [[0, 1.12], [60, 1.18], [LOS - 16, 1.8], [STOP - 10, 1.9], [STOP + 4, 0.56], [WEI - 6, 0.56], [WEI + 8, 1.9], [AN, 1.75], [230, 1.3], [262, 1.3]]) };
    return kam(K, () => {
      let s = "";
      // tief unten: Hof mit Tonne und Wäschekorb
      const HOF = SY + 4 * SH + 60; s += kiste(LX - 10, HOF, RX - LX + 20, 60, WEISS, 5) + kiste(LX + 40, HOF - 110, 90, 112, INK, 5) + kiste(LX + 30, HOF - 128, 110, 20, WEISS, 5) + kiste(RX - 210, HOF - 60, 130, 60, WEISS, 5) + strich(`M${RX - 210},${HOF - 30}h130`, 4);
      // Häuser im Schnitt: links und rechts Zimmer über Zimmer
      for (const q of [-1, 1]) {
        const X = q < 0 ? LX : RX, A = q < 0 ? X - 1500 : X, w = 1500; s += ohne(A, -1200, w, 4600, WEISS);
        for (let e = -4; e <= 4; e++) {
          const y = FY + e * SH; s += kiste(A - 10, y, w + 20, 26, WEISS, 5);
          const o = y - 152 - 250; s += e === 0 || true ? kiste(X - 13, y - SH + 26, 26, o - y + SH - 26, WEISS, 5) + kiste(X - 13, y - 152, 26, 152, WEISS, 5) + kiste(X - 26, y - 160, 52, 14, WEISS, 5) : "";
          if (e) s += kiste(X + q * 200 - 60, y - 190, 120, 190, WEISS, 4.5) + strich(`M${X + q * 200 - 60},${y - 95}h120`, 4.5) + kiste(X + q * 420 - 70, y - 300, 140, 110, e % 2 ? R : INK, 4.5);
          else s += kiste(X + q * 330 - 90, y - 330, 180, 130, WEISS, 5) + (q < 0 ? form(`M${X - 420 + 10},${y - 206}l50,-66l34,40l24,-22l44,48Z`, R, 4) : ring(X + 330, y - 265, 38, R, 4)) + (q < 0 ? kiste(X - 560, y - 210, 150, 210, WEISS, 5) + strich(`M${X - 560},${y - 105}h150M${X - 500},${y - 160}h30M${X - 500},${y - 55}h30`, 5) : strich(`M${X + 470},${y}v-330`, 9) + form(`M${X + 420},${y - 320}l22,-66h56l22,66Z`, WEISS, 5) + kiste(X + 436, y - 12, 68, 12, INK, 4));
        }
      }
      // Brett: in drei Schüben hinüber
      let sch = 0; SCHUB.forEach(t => { sch += sanft((f - t) / 12) / 3; }); const bl = 640, bx = mische(318, 640, sch), lieg = f >= SCHUB[2] + 12, by = SY - 13 - (lieg ? 0 : 5 * (1 - Math.abs(2 * sch - 1)) * 0 + 3) + (lieg ? 1.6 * feder(f - SCHUB[2] - 12, 2, 1, 5) : 0);
      const lauf = raumbahn(f, [[LOS, 0], [STOP - 8, 0.47], [WEI + 2, 0.5], [AN - 4, 1]]), tx = mische(716, 1204, lauf), schwer = (tx > LX + 40 && tx < RX - 40 ? 5 * Math.sin(Math.PI * (tx - LX) / (RX - LX)) : 0);
      const brett = `M${bx},${by - 9}Q${bx + bl / 2},${by - 9 + 2 * schwer} ${bx + bl},${by - 9}V${by + 9}Q${bx + bl / 2},${by + 9 + 2 * schwer} ${bx},${by + 9}Z`;
      // Tasse: erst in der Hand, dann auf dem Brett, dann auf eigenen Füßen
      const ge = klemme((f - LOS + 14) / 8) * (1 - klemme((f - AN - 2) / 6)), lp = f >= LOS && f < STOP - 8 || f > WEI + 2 && f < AN - 4 ? f * 0.95 : 0, ho = [0, 1].map(i => lp ? Math.max(0, Math.sin(lp + i * Math.PI)) : 0), vo = [0, 1].map(i => lp ? Math.cos(lp + i * Math.PI) : 0), bib = f > STOP - 4 && f < WEI ? 2.4 * Math.sin(f * 2.2) : 0;
      const stell = sanft((f - 76) / 14), H0 = [AF + 150, FY - 36 * G - HY_], hk = -Math.cos(Math.PI * sanft((f - 92) / 14)), nimm = sanft((f - AN - 6) / 14), trink = sanft((f - AN - 18) / 14);
      const auf = [tx + bib, by - 9 + schwer - 30 * ge - 4 * Math.max(...ho)], inHand = punkt([H0[0], H0[1] + 40], [716, by - 9], stell); inHand[1] -= 40 * Math.sin(Math.PI * stell);
      const beine = ge > 0.02 ? [0, 1].map(i => { const x = -18 + 36 * i, fx = x + 13 * vo[i], fy = 30 * ge + 4 * Math.max(...ho) - 13 * ho[i]; return strich(`M${x},-6L${r1((x + fx) / 2 + 5)},${r1(fy / 2)}L${r1(fx)},${r1(fy - 5)}`, 7) + form(`M${r1(fx - 9)},${r1(fy)}q0,-13 12,-13q14,1 16,13Z`, WEISS, 4.5); }).join("") : "", ges = bei(0, -44, gesicht(0, 0, 0.74, mi(f), { w: 4.5, mund: 36 }));
      const dr2 = (x, y, w) => { const a = w * Math.PI / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }, T = (x, y, w = 0) => bei(x, y, tasse(0, beine, ges, true, f, hk), dreh(w));
      // links: schiebt und stellt ab
      const jj = SCHUB.filter(t => f >= t - 4).length - 1, u = jj < 0 ? 0 : sanft((f - SCHUB[jj]) / 12), zur = sanft((f - SCHUB[2] - 14) / 8), griffX = jj < 0 ? AF - 6 : AF - 6 + 107 * u, zuru = jj >= 0 && jj < 2 ? sanft((f - SCHUB[jj] - 11) / 5) : 0;
      const hs = [mische(griffX, AF - 6, zuru), by - 12 - 14 * Math.sin(Math.PI * zuru)], fertig = sanft((f - 90) / 8), wink = sanft((f - AN - 6) / 10);
      const PL = stelle({ wer: "dutt", x: AF, y: FY, g: G, blick: 66, lehne: 5 * u * (1 - zuru) * (f < 72 ? 1 : 0) + 6 * Math.sin(Math.PI * klemme((f - 76) / 22)), lid: MENSCH.lid(f, 3), ...(f > STOP - 6 && f < WEI ? MIENE.sorge : f > AN ? MIENE.froh : f < 70 ? MIENE.muehe : MIENE.ruhig), arme: [f < 92 ? { zu: [inHand[0] - HX - 6, inHand[1] + HY_], hand: "faust", lage: "vorn" } : wink > 0 ? { von: { zu: [AF + 40, FY - 32 * G], hand: "locker" }, nach: { zu: [AF + 100 + 7 * Math.sin(f / 4) * klemme((240 - f) / 16), FY - 74 * G], hand: "offen" }, t: wink, hand: "offen" } : { von: { zu: [716 - HX - 6, by - 9 + HY_], hand: "faust" }, nach: { zu: [AF + 40, FY - 32 * G], hand: "locker" }, t: fertig, hand: "offen" }, zur >= 1 ? {} : { von: { zu: hs, hand: "offen" }, nach: {}, t: zur, hand: "offen", lage: "vorn" }] });
      // rechts: wartet, nimmt, trinkt
      const kipp = 16 * trink, N0 = [1204 + HX + 6, by - 9 + HY_], M0 = [BF - 27, 622], hx = punkt(N0, M0, trink), ruf = f < 70 ? 1 - sanft((f - 58) / 10) : 0;
      const PR = stelle({ wer: "runde-brille", x: BF, y: FY, g: G, blick: 294, lid: MENSCH.lid(f, 8), kopf: { neig: trink > 0.6 ? -7 : 0 }, ...(trink > 0.7 ? { augen: "zu", mund: "ruhig" } : f > STOP - 6 && f < WEI ? MIENE.staunt : f < 60 ? MIENE.froh : MIENE.ruhig), arme: [ruf > 0 ? { von: { zu: [BF - 54, FY - 36 * G], hand: "locker" }, nach: { zu: [BF - 102 + 8 * Math.sin(f / 3.4), FY - 74 * G], hand: "offen" }, t: ruf, hand: "offen", lage: "vorn" } : nimm > 0 ? { von: { zu: [BF - 54, FY - 36 * G], hand: "locker" }, nach: { zu: hx, hand: "faust" }, t: nimm, hand: "faust", lage: "vorn" } : { zu: [BF - 54, FY - 36 * G], hand: "locker" }, {}] });
      s += form(brett, WEISS, 5.5) + strich(`M${bx + 30},${by + schwer * 0.4}h120M${bx + 210},${by + schwer * 0.9}h180M${bx + 450},${by + schwer * 0.7}h140`, 3) + (lieg ? schlag(f - SCHUB[2] - 12, bx + bl - 40, by, 44, 6, -Math.PI, 0, 26) : "");
      s += PL.svg; if (f < 92) s += T(inHand[0], inHand[1]) + stelle({ wer: "dutt", x: -900, y: 0, g: 1 }).svg.slice(0, 0);
      const gehalten = nimm >= 1; if (f >= 92 && !gehalten) s += T(...auf, bib * 1.5);
      s += gehalten ? (([dx, dy]) => T(hx[0] - dx, hx[1] - dy, kipp))(dr2(HX + 6, HY_, kipp)) + PR.svg : PR.svg;
      return s;
    });
  });
})();

/* ---- 1041 Halbes Blatt, fremdes Blatt ---- */
const p104blatt = (() => {
  const id = "p104h", X = 960, OB = 130, UN = 950, B = 330, N = 10, AB = 12, CUT = 78, WEG = 100, F1 = 118, F2 = 152, FIT = 182;
  const PZ = Array.from({ length: N + 1 }, (_, i) => [X + (i === 0 || i === N ? 0 : i % 2 ? 52 : -52), UN - (UN - OB) * i / N]), PW = Array.from({ length: 41 }, (_, i) => [X + 46 * Math.sin(i / 40 * PI2 * 2.5), UN - (UN - OB) * i / 40]);
  const halb = (q, naht) => zieh([[X + q * B, UN], ...naht, [X + q * B, OB]]) + "Z", HL = halb(-1, PZ), HR = halb(1, PZ), HW = halb(-1, PW);
  const inhalt = R => strich([0, 1, 2].map(i => `M${X - 260},${220 + 54 * i}H${X + [250, 210, 160][i]}`).join(""), 11) + strich([0, 1].map(i => `M${X - 260},${800 + 54 * i}H${X + [240, 120][i]}`).join(""), 11);
  const fremd = R => strich(Array.from({ length: 13 }, (_, i) => `M${X - B},${190 + 62 * i}H${X + 90}`).join("") + Array.from({ length: 6 }, (_, i) => `M${X - 290 + 66 * i},${OB}V${UN}`).join(""), 3);
  const blatt = (k, d, innen, ges, x, y, w, fill = WEISS) => `<g transform="translate(${r1(X + x)} ${r1(540 + y)}) rotate(${r1(w)}) translate(${-X} -540)">` + klipp(id + k, d, ohne(300, 0, 1300, 1080, fill) + innen + ges) + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(6 * LW)}" stroke-linejoin="round"/></g>`;
  const mR = mime([{ da: 0 }], [[96, 7, ["staunt", { da: 1, bx: -1 }]], [112, 6, ["traurig", { bx: -1 }]], [124, 6, ["skeptisch", { bx: -1, by: 0.2 }]], [150, 6, ["ruhig", { bx: -1 }]], [168, 6, ["staunt", { bx: -0.8 }]], [FIT + 4, 8, ["lacht", {}]]], 3);
  const mW = mime([{ da: 1 }, "froh"], [[134, 5, ["kneift", {}]], [142, 5, ["traurig", { bx: -1 }]]], 5), mL = mime([{ da: 1, bx: 1 }, "froh"], [[FIT + 4, 8, ["lacht", {}]]], 3), mA = mime([{ da: 0 }], [[96, 7, ["staunt", { da: 1, bx: 1 }]]], 6);
  return motiv(id, 262, (f, R) => {
    const K = fahre(f, { x: 960, y: 560, z: 0.96 }, [8, 26, { x: 1000, y: 700, z: 1.4 }], [44, 36, { x: 1000, y: 420, z: 1.4 }], [90, 18, { x: 960, y: 540, z: 0.98 }], [160, 20, { x: 940, y: 540, z: 1.2 }], [196, 22, { x: 960, y: 545, z: 1.02 }]);
    return kam(K, () => {
      let s = kiste(-300, -300, 2520, 1700, "none", 0);
      // Schneidematte mit Raster
      s += kiste(250, 40, 1420, 1000, R, 5) + strich(Array.from({ length: 13 }, (_, i) => `M${358 + 108 * i - 108 + 108},40v16M${358 + 108 * i},1040v-16`).join("") + Array.from({ length: 8 }, (_, i) => `M250,${150 + 108 * i}h16M1670,${150 + 108 * i}h-16`).join(""), 4);
      const gx = X, gy = 520, G_ = 3.1, ges = m => gesicht(gx, gy, G_, m, { ab: 42, w: 7.5, mund: 58 });
      const c = klemme((f - AB) / (CUT - AB)) * N, n = Math.floor(c), q = c - n, sp = c >= N ? PZ[N] : punkt(PZ[n], PZ[n + 1], sanft(q));
      const fort = sanft((f - WEG) / 22), offen = 26 * sanft((f - CUT - 8) / 12) * (1 - sanft((f - F2 - 12) / 18));
      if (f < CUT + 6) { s += blatt("g", halb(-1, [[X - B + 1, UN], [X + B, UN], [X + B, OB]]), inhalt(R), "", 0, 0, 0); const l = [...PZ.slice(0, Math.min(n + 1, N + 1)), sp]; if (c > 0.05) s += strich(zieh(l), 9) + (c < N ? "" : ""); }
      else {
        if (fort < 1) s += blatt("a", HL, inhalt(R), ges(mA(f)), -offen - 1150 * fort, 260 * fort, -34 * fort);
        // fremdes Blatt mit Wellen: passt nicht
        if (f >= F1 && f < F2 + 10) { const u = 1 - Math.pow(1 - klemme((f - F1) / 14), 2.2), z = sanft((f - 140) / 14), st = f > 131 && f < 140 ? 16 * Math.abs(Math.sin((f - 131) / 9 * PI2)) : 0; s += blatt("w", HW, fremd(R).replace(/M/g, "M"), ges(mW(f)), -1000 * (1 - u) - 58 - st - 1050 * z, -120 * (1 - u) - 380 * z, 14 * (1 - u) + 22 * z, WEISS); }
        // zweites fremdes Blatt mit denselben Zacken
        if (f >= F2) { const u = 1 - Math.pow(1 - klemme((f - F2) / 18), 2), z = sanft((f - FIT + 9) / 9); s += blatt("l", HL, ohne(X - B, OB, 420, UN - OB, R) + fremd(R), ges(mL(f)), mische(-1000 * (1 - u) - 90, 0, z), mische(180 * (1 - u), 0, z), mische(-24 * (1 - u) - 5, 0, z)); }
        s += blatt("r", HR, inhalt(R), ges(mR(f)), offen + 3 * feder(f - FIT, 2, 1, 5), 0, 1.4 * offen / 26);
        const pa = klemme((f - FIT) / 12); if (pa > 0) { const l = []; for (let i = 0; i <= N; i++) { if (i / N <= pa) l.push(PZ[i]); } if (l.length > 1) s += strich(zieh(l), 17) + strich(zieh(l), 8, GRUEN); s += schlag(f - FIT, X, 540, 380, 12, 0, PI2, 40, 6); }
      }
      // Schere: schneidet von unten nach oben, folgt der Richtung
      if (f < CUT + 26) {
        const a0 = PZ[Math.min(n, N - 1)], a1 = PZ[Math.min(n + 1, N)], a2 = PZ[Math.min(n + 2, N)], ri = (a, b) => Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI, wd = mische(ri(a0, a1), n + 1 < N ? ri(a1, a2) : ri(a0, a1), sanft((q - 0.7) / 0.3)) * 0.75, rein = 1 - sanft(f / 11), raus = sanft((f - CUT - 4) / 18), auf = f < AB ? 17 : c >= N ? 4 : 17 * (0.5 + 0.5 * Math.cos(q * PI2)) * 0.8 + 3;
        const klinge = v => bei(0, 210, form(`M${-v * 4},-232L${v * 30},-20L${v * 26},40L${-v * 10},60L${-v * 18},0Z`, INK, 4) + strich(`M${v * 6},36L${-v * 62},196`, 34) + strich(`M${v * 6},36L${-v * 62},196`, 0.1) + bei(-v * 92, 276, `<ellipse cx="0" cy="0" rx="62" ry="92" fill="none" stroke="${INK}" stroke-width="${r1(44 * LW)}"/><ellipse cx="0" cy="0" rx="62" ry="92" fill="none" stroke="${WEISS}" stroke-width="${r1(31 * LW)}"/>`, dreh(v * 14)), dreh(v * auf));
        s += bei(sp[0] + 700 * raus, sp[1] + 560 * rein - 160 * raus, klinge(-1) + klinge(1) + ring(0, 210, 13, WEISS, 5), dreh(wd + 40 * raus));
      }
      return s;
    });
  });
})();

/* ---- 1042 Rakete für einen Brief ---- */
const p104rakete = (() => {
  const id = "p104c", STUFE = [[-150, 0, 300, 420], [-112, -420, 224, 330], [-78, -750, 156, 230]], SPITZE = -980, LOS = 24, T = [76, 104, 132], KLAPP = 152;
  /* steigt an, fliegt gleichmäßig und treibt nach dem Aufklappen aus */
  const hoehe = f => { const t = klemme(f - LOS, 0, KLAPP - LOS), aus = klemme(f - KLAPP, 0, 30); return (t < 30 ? 0.42 * t * t : 378 + 25.2 * (t - 30)) + 25.2 * (aus - aus * aus / 60); };
  const feuer = (x, y, b, f, k) => k <= 0.03 ? "" : bei(x, y, [[1, 0], [0.62, 3]].map(([q, o]) => { const l = (190 + 46 * Math.sin(f * 1.9 + o) + 30 * Math.sin(f * 3.1 + o)) * k * q, h = b * q / 2; return form(`M${r1(-h)},0Q${r1(-h * 1.25)},${r1(l * 0.45)} ${r1(-h * 0.35)},${r1(l * 0.7)}L${r1(-h * 0.2)},${r1(l * 0.58)}L0,${r1(l)}L${r1(h * 0.25)},${r1(l * 0.62)}L${r1(h * 0.45)},${r1(l * 0.78)}Q${r1(h * 1.25)},${r1(l * 0.45)} ${r1(h)},0Z`, q === 1 ? WEISS : INK, 5); }).join(""));
  const duese = (b, n) => Array.from({ length: n }, (_, i) => { const x = (i - (n - 1) / 2) * b / n; return form(`M${r1(x - b / n * 0.24)},0L${r1(x - b / n * 0.38)},38H${r1(x + b / n * 0.38)}L${r1(x + b / n * 0.24)},0Z`, INK, 4); }).join("");
  const stufe = (i, R) => { const [x, , b, h] = STUFE[i], oben = i < 2 ? STUFE[i + 1][2] : b; return duese(b, 3 - i) + (i === 0 ? form(`M${x},-170L${x - 90},-30V40L${x},0Z`, INK, 5) + form(`M${-x},-170L${-x + 90},-30V40L${-x},0Z`, INK, 5) : "") + kiste(x, -h + 40, b, h - 40, WEISS, 6) + form(`M${x},${-h + 40}L${-oben / 2},${-h}H${oben / 2}L${-x},${-h + 40}Z`, INK, 5) + kiste(x, -h * 0.42, b, h * 0.16, R, 4) + strich(`M${x + b * 0.25},${-h * 0.42}V${-h + 60}M${x + b * 0.75},${-h * 0.42}V${-h + 60}M${x},-26H${-x}`, 3); };
  const brief = (f, k) => kiste(-62, -42, 124, 84, GRUEN, 6) + form("M-62,-42L0,14L62,-42Z", GRUEN, 5) + gesicht(0, -4, 0.62, k, { w: 4.5 });
  const mine = mime([{ da: 0 }], [[KLAPP + 14, 7, ["staunt", { da: 1 }]], [KLAPP + 24, 5, { bx: -1 }], [KLAPP + 32, 6, { bx: 1 }], [KLAPP + 76, 7, ["froh", { bx: 0, by: 0 }]]], 4);
  return motiv(id, 262, (f, R) => {
    const h = hoehe(f), an = klemme((f - LOS + 14) / 14), ENDE = hoehe(400), px = 1330, py = 960 - ENDE + SPITZE + 40, flug = sanft((f - KLAPP - 44) / 26);
    // Die Kamera steht erst auf der Rampe, steigt mit, rückt an die Spitze heran und zeigt am Ende, was übrig blieb
    const RY = 960 - h, K = { x: 960 + (px - 960) * sanft((f - KLAPP - 36) / 34), y: 0, z: raumbahn(f, [[0, 0.72], [LOS, 0.7], [72, 0.72], [114, 0.95], [KLAPP, 1.5], [KLAPP + 28, 1.75], [220, 1], [262, 1]]) };
    K.y = mische(mische(mische(400, RY - raumbahn(f, [[LOS + 4, 560], [76, 580], [106, 770], [134, 960], [KLAPP + 6, 1070], [262, 1070]]), sanft((f - LOS - 4) / 34)), 0, 0), py - 40, sanft((f - KLAPP - 36) / 34));
    const zitter = f > LOS - 12 && f < LOS + 30 ? 4 * Math.sin(f * 2.3) * (1 - Math.abs(f - LOS - 8) / 26) : 0; K.x += zitter;
    const luft = klemme((h - 300) / 900);
    let s = "";
    // Sterne: erst mit der Höhe, sie ziehen nach unten vorbei
    s += `<g>${Array.from({ length: 46 }, (_, i) => { const tief = 0.12 + 0.5 * zufall(i + 60), x = zufall(i) * 1920, y = ganz(zufall(i + 30) * 1300 + h * tief, 1300) - 100; return zufall(i + 90) < luft ? stern(x, y, 5 + 6 * zufall(i + 7)) : ""; }).join("")}</g>`;
    s += kam(K, () => {
      let g = "";
      const ra = 960; // Boden, Rampe und Turm
      if (h < 1700) { for (const [x, y, b, q] of [[250, 330, 340, 0], [1660, 210, 300, 1], [1500, -520, 330, 2], [380, -760, 280, 1], [1180, -1100, 300, 0]]) g += NATUR.wolke(x, y, b, { form: q, strich: r1(5 * LW) }); g += steg(380, 1540, 960, 1040, 90, 30); const w = sanft((f - LOS + 8) / 16) * 26; g += form(`M640,980V250L700,190V980Z`, WEISS, 5) + strich(Array.from({ length: 9 }, (_, i) => `M640,${300 + i * 78}L700,${340 + i * 78}M700,${300 + i * 78}L640,${340 + i * 78}`).join(""), 3.5) + (f > LOS - 8 && f < LOS + 60 ? Array.from({ length: 12 }, (_, i) => { const t = ((f - LOS + 8) + i * 5) % 34, q = i % 2 ? 1 : -1, z = klemme((f - LOS + 8) / 12) * klemme((LOS + 60 - f) / 26); return ring(960 + q * (60 + 13 * t * (0.6 + 0.6 * zufall(i))), 985 - 0.05 * t * t * (1 + zufall(i)), Math.max((26 + 1.5 * t) * z, 0.5), WEISS, 4.5); }).join("") : "") + bei(700, 420, kiste(0, -14, 150, 28, INK, 4), dreh(-w)) + bei(700, 700, kiste(0, -14, 116, 28, INK, 4), dreh(-w)); }
      // abgefallene Stufen taumeln weg
      [0, 1].forEach(i => { const t = f - T[i]; if (t < 0 || t > 60) return; const y0 = 960 - hoehe(T[i]) + STUFE[i][1], v = 25.2 * t - 0.32 * t * t; g += bei(960 + (i ? 1 : -1) * (3 * t + 0.11 * t * t), y0 - v, stufe(i, R), dreh((i ? 1 : -1) * 0.022 * t * t)); });
      const t3 = f - T[2], ob = f < T[2] ? RY : RY;
      if (t3 >= 0 && t3 < 60) g += bei(960 - 2.4 * t3, 960 - hoehe(T[2]) + STUFE[2][1] - (25.2 * t3 - 0.32 * t3 * t3), stufe(2, R), dreh(-0.02 * t3 * t3));
      const jetzt = f < T[0] ? 0 : f < T[1] ? 1 : f < T[2] ? 2 : 3;
      if (jetzt < 3) g += feuer(960, RY + STUFE[jetzt][1] + 34, STUFE[jetzt][2] * 0.8, f, an * (f - (jetzt ? T[jetzt - 1] : 0) < 8 && jetzt ? (f - T[jetzt - 1]) / 8 : 1));
      for (let i = jetzt; i < 3; i++) g += bei(960, RY + STUFE[i][1], stufe(i, R));
      // Spitze: zwei Schalen, darin der Brief
      const auf = f - KLAPP, u = Math.max(0, auf), by = RY + SPITZE - 88, sinkt = weg(f, KLAPP + 74, 9);
      const post = () => bei(mische(960, px, flug), mische(by, py - 262, flug) - 60 * Math.sin(Math.PI * flug) + 44 * sinkt + 5 * Math.sin(f / 7) * (1 - flug), brief(f, mine(f)), dreh(8 * Math.sin(f / 11) * (1 - flug) - 12 * Math.sin(Math.PI * flug)));
      // was abgefallen ist, treibt am Ende um den kleinen Planeten
      if (f > KLAPP + 24) [[0, -640, -150, 38], [1, 610, 40, -52], [2, -470, 330, 118]].forEach(([i, x, y, w]) => { const d = 1 - sanft((f - KLAPP - 24) / 60); g += bei(px + x * (1 + 1.1 * d), py + y - 100 * d, stufe(i, R), dreh(w + 40 * d + (f - 220) * 0.12)); });
      // Spitze: zwei Schalen, darin der Brief
      if (auf > -2 && flug < 0.4) g += post();
      for (const q of [-1, 1]) if (u < 40) g += bei(960 + q * (u ? 2.2 * u + 0.18 * u * u : 0), by + 88 + 0.12 * u * u, form(`M0,-196Q${q * 84},-120 ${q * 78},0H0Z`, WEISS, 6) + strich(`M${q * 8},-24H${q * 72}`, 3) + (q > 0 ? form("M0,-196Q34,-166 52,-128H0Z", INK, 4) : form("M0,-196Q-34,-166 -52,-128H0Z", INK, 4)), dreh(q * (2.4 * u + 0.05 * u * u)));
      if (auf >= 0) g += schlag(auf, 960, by - 40, 110, 9, -Math.PI, 0, 34);
      // der winzige Planet mit dem Briefkasten; der Brief steckt oben heraus
      if (f > KLAPP + 24) {
        const krater = (x, y, a, b) => `<ellipse cx="${px + x}" cy="${r1(py + y)}" rx="${a}" ry="${b}" fill="${R}" stroke="${INK}" stroke-width="${r1(3 * LW)}"/>`, wackelt = feder(f - KLAPP - 80, 3.4, 0.9, 7);
        g += ring(px, py + 160, 170) + krater(-70, 200, 38, 25) + krater(64, 118, 24, 15) + krater(36, 262, 30, 16) + bei(px, py - 4, kiste(-9, -90, 18, 98, WEISS, 5) + kiste(-92, -196, 184, 14, INK, 5), dreh(wackelt)) + (flug >= 0.4 ? post() : "") + bei(px, py - 4, kiste(-86, -190, 172, 104, INK, 5) + strich("M-52,-150H52", 8, WEISS), dreh(wackelt)) + schlag(f - KLAPP - 82, px, py - 150, 120, 8, -Math.PI, 0, 30);
      }
      return g;
    });
    return s;
  });
})();

/* ---- 1043 Lastwagen mit Eierbecher ---- */
const p104laster = (() => {
  const id = "p104l", B = 92, U = 42, O = 226, T = 470, AB = 52, TOR = 34;
  const rund = (r, y, z, x, n = 16) => Array.from({ length: n }, (_, i) => [x, y + r * Math.cos(i * PI2 / n), z + r * Math.sin(i * PI2 / n)]);
  return motiv(id, 262, (f, R) => {
    const zr = 250 * (1 - sanft(f / 26)) - 2.4 * feder(f - 26, 2, 0.9, 6), ruck = f > 26 && f < 60 ? 1.2 * feder(f - 26, 1.4, 1.1, 7) : 0;
    const ort = raumbahn(f, [[0, [-330, 150, -330]], [30, [-300, 140, -330]], [72, [-90, 118, -400]], [104, [0, 122, -330]], [168, [0, 118, 232]], [262, [0, 116, 246]]]), ziel = raumbahn(f, [[0, [0, 100, 120]], [30, [0, 100, 40]], [72, [0, 108, 20]], [104, [0, 112, 200]], [168, [0, 88, 372]], [262, [0, 88, 372]]]);
    const K = auge(blicke(ort, ziel), { F: 1250, mass: 3 }), w = new Welt(), D = `url(#${id}d)`;
    let s = "";
    s += Array.from({ length: 9 }, (_, i) => { const z = -260 + i * 130; return [-250, 250].map(x => K.tief([x, 0, z]) > 60 && K.tief([x, 0, z + 60]) > 60 ? K.linie([[x, 0, z], [x, 0, z + 60]], 5) : "").join(""); }).join("");
    const offen = sanft((f - AB) / TOR) * 0.55 + 0.45 * sanft((f - AB - TOR - 2) / 10), yb = mische(U, O - 12, offen);
    w.bei({ ort: [0, ruck, zr] }, () => {
      // Laderaum: innen Raster, Rückwand, Boden mit Brettern
      const fl = (p, o) => w.flaeche(p, o);
      fl([[-B, U, 0], [-B, U, T], [-B, O, T], [-B, O, 0]], { fuell: R, w: 5, innen: [-B - 10, 100, 100], deko: [80, 160, 240, 320, 400].map(z => Lin([[-B, U, z], [-B, O, z]], 3)) });
      fl([[B, U, 0], [B, U, T], [B, O, T], [B, O, 0]], { fuell: R, w: 5, innen: [B + 10, 100, 100], deko: [80, 160, 240, 320, 400].map(z => Lin([[B, U, z], [B, O, z]], 3)) });
      fl([[-B, U, 0], [B, U, 0], [B, U, T], [-B, U, T]], { fuell: WEISS, w: 5, innen: [0, U - 10, 100], deko: [-55, -18, 18, 55].map(x => Lin([[x, U, 0], [x, U, T]], 3)) });
      fl([[-B, O, 0], [B, O, 0], [B, O, T], [-B, O, T]], { fuell: R, w: 5, innen: [0, O + 10, 100] });
      fl([[-B, U, T], [B, U, T], [B, O, T], [-B, O, T]], { fuell: WEISS, w: 5, innen: [0, 100, T + 10] });
      // außen
      fl([[-B - 5, U, 0], [-B - 5, U, T + 5], [-B - 5, O + 5, T + 5], [-B - 5, O + 5, 0]], { innen: [0, 100, 100], deko: [Lin([[-B - 5, U + 22, 0], [-B - 5, U + 22, T]], 4), { p: [[-B - 5, 110, 150], [-B - 5, 110, 330], [-B - 5, 180, 330], [-B - 5, 180, 150]], zu: true, fuell: INK, w: 4 }, { p: [[-B - 5, 126, 215], [-B - 5, 126, 265], [-B - 5, 162, 265], [-B - 5, 162, 215]], zu: true, fuell: WEISS, w: 4 }, Lin([[-B - 5, 162, 215], [-B - 5, 143, 240], [-B - 5, 162, 265]], 4)] });
      fl([[B + 5, U, 0], [B + 5, U, T + 5], [B + 5, O + 5, T + 5], [B + 5, O + 5, 0]], { innen: [0, 100, 100] });
      fl([[-B - 5, O + 5, 0], [B + 5, O + 5, 0], [B + 5, O + 5, T + 5], [-B - 5, O + 5, T + 5]], { innen: [0, 100, 100] });
      const rah = (x0, x1, y0, y1, fu = WEISS, deko = []) => fl([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], { fuell: fu, innen: [0, 100, 10], deko });
      rah(-B - 5, -B + 5, U, O + 5); rah(B - 5, B + 5, U, O + 5); rah(-B - 5, B + 5, O - 9, O + 5); rah(-B - 5, B + 5, U - 16, U, INK);
      if (yb < O - 14) fl([[-B + 5, yb, 1], [B - 5, yb, 1], [B - 5, O - 9, 1], [-B + 5, O - 9, 1]], { deko: Array.from({ length: 9 }, (_, i) => yb + 20 * (i + 1)).filter(y => y < O - 11).map(y => Lin([[-B + 5, y, 1], [B - 5, y, 1]], 3.2)).concat([{ p: [[-16, yb + 4, 1], [16, yb + 4, 1], [16, yb + 12, 1], [-16, yb + 12, 1]], zu: true, fuell: INK, w: 3 }]) });
      // Fahrgestell, Räder, Führerhaus
      if (f < 110) {
        w.quader([-60, 60], [22, U - 16], [20, T], { fuell: INK, w: 3 });
        for (const x of [-B - 6, B + 6]) for (const z of [70, 150, 520]) { w.flaeche(rund(33, 33, z, x), { fuell: INK, w: 4, innen: [0, 33, z], deko: [{ p: rund(17, 33, z, x), zu: true, fuell: WEISS, w: 3 }, { p: rund(6, 33, z, x, 8), zu: true, fuell: INK, w: 2 }] }); w.quader([Math.min(x, x - Math.sign(x) * 26), Math.max(x, x - Math.sign(x) * 26)], [2, 62], [z - 24, z + 24], { fuell: INK, w: 3, ohne: "uo" }); }
        w.quader([-B, B], [24, 176], [T + 20, T + 130], { deko: { l: [{ p: [[16, 78], [70, 78], [70, 134], [16, 134]], zu: true, fuell: R, w: 4 }, Lin([[92, 0], [92, 152]], 4)] } });
      }
    });
    // Eierbecher mit Gurten
    const EZ = 384, EY = U, zit = feder(f - 180, 1.2, 1.3, 8), wort = haus(klemme((f - 186) / 15));
    if (offen > 0.1) w.bei({ ort: [0, 0, zr] }, () => {
      const gurt = (a, b) => { w.ding([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.min(a[2], b[2]) - 2], K2 => K2.linie([a, b], 13) + K2.linie([a, b], 6.5, WEISS)); };
      for (const [a, b] of [[[-B, O - 30, EZ + 40], [-9, EY + 64, EZ]], [[B, O - 30, EZ + 40], [9, EY + 64, EZ]], [[-B, EY + 74, EZ + 6], [-7, EY + 38, EZ]], [[B, EY + 74, EZ + 6], [7, EY + 38, EZ]], [[-64, EY, EZ - 34], [-7, EY + 32, EZ - 3]], [[64, EY, EZ - 34], [7, EY + 32, EZ - 3]]]) { gurt(a, b); const m = [mische(a[0], b[0], 0.42), mische(a[1], b[1], 0.42), mische(a[2], b[2], 0.42)]; w.ding([m[0], m[1], m[2] - 6], K2 => { const q = K2.p(m), r = 4.6 * q[2]; return bei(q[0], q[1], kiste(-r, -r * 0.7, 2 * r, 1.4 * r, INK, 3), dreh(Math.atan2(K2.p(b)[1] - K2.p(a)[1], K2.p(b)[0] - K2.p(a)[0]) * 180 / Math.PI)); }); }
      w.ding([zit, EY + 30, EZ - 8], K2 => { const q = K2.p([zit, EY, EZ]), m = q[2]; return bei(q[0], q[1], form("M-21,-64C-22,-88 -12,-106 0,-106C12,-106 22,-88 21,-64Z", GRUEN, 5 / m) + form("M-17,0Q-16,-7 -6,-9L-5,-20C-22,-28 -26,-46 -25,-66H25C26,-46 22,-28 5,-20L6,-9Q16,-7 17,0Z", WEISS, 5 / m) + form("M-25,-66H25L24,-54Q0,-48 -24,-54Z", WEISS, 5 / m) + strich("M-24,-54Q0,-48 24,-54", 3 / m) + (wort > 0 ? bei(0, -76, `<text x="0" y="0" font-family="'Space Mono',monospace" font-weight="700" font-size="6.8" text-anchor="middle" fill="${INK}">Payload</text>`, ` scale(${wort.toFixed(3)})`) : ""), ` scale(${m.toFixed(3)})`); });
    });
    // drei Figuren stemmen das Tor, danach treten sie zur Seite
    const heb = sanft((f - AB + 12) / 10), los = sanft((f - AB - TOR - 4) / 9), HY = Math.min(yb, 104);
    [["bauhelm", -58], ["pferdeschwanz", 0], ["vollbart", 58]].forEach(([wer, x], i) => {
      wer = i === 0 ? "schirmmuetze" : wer; const o = [x, 0, -34], muehe = f > AB && f < AB + TOR, kn = muehe ? 1.5 * Math.sin(f * 1.4 + i) : 0, hoch = klemme((HY - 60) / 40), z = [-1, 1].map(q => [x + q * (11 + 3 * hoch), HY + 1 + kn * 0.2, -5]), ruh = [-1, 1].map(q => [x + q * 19, 30, -34]), h = z.map((p, k) => p.map((v, a) => mische(ruh[k][a], v, heb * (1 - los))));
      if (K.tief(o) < 50) return; w.person(o, { wer, blick: 180, wende: 0, lid: MENSCH.lid(f, i), lehne: 0, kopf: { neig: 0 }, arme: [{ zu: h[1], hand: heb > 0.5 && los < 0.5 ? "offen" : "locker" }, { zu: h[0], hand: heb > 0.5 && los < 0.5 ? "offen" : "locker" }] });
    });
    s += w.malen(K);
    return s;
  }, svg => { const d = svg.querySelector("defs"); if (d && !svg.querySelector(`#${id}d`)) d.insertAdjacentHTML("beforeend", ""); });
})();

/* ---- 1044 Glöckchen am Briefkasten ---- */
const p104glocke = (() => {
  const id = "p104z", Y = 900, WX = 880, KX = 330, KY = 560, BX = 1700, BY = 500, EIN = 58, LAUF = 62, KL = 92, WACH = 100, AUFST = 118, GEH = 140, DA = 196, G = 3.5, SX = 1420;
  // Schnur: vom Kasten über zwei Rollen und durchs Fenster zur Glocke
  const WEGE = [[KX + 96, KY - 30], [WX - 190, 250], [WX + 60, 300], [BX, 262], [BX, BY - 96]], LL = WEGE.slice(1).map((p, i) => Math.hypot(p[0] - WEGE[i][0], p[1] - WEGE[i][1])), GES = LL.reduce((a, b) => a + b, 0);
  const ort = s => { let i = 0; while (i < 3 && s > LL[i]) s -= LL[i++]; const u = klemme(s / LL[i]); return [mische(WEGE[i][0], WEGE[i + 1][0], u), mische(WEGE[i][1], WEGE[i + 1][1], u), Math.atan2(WEGE[i + 1][1] - WEGE[i][1], WEGE[i + 1][0] - WEGE[i][0])]; };
  return motiv(id, 262, (f, R) => {
    const l = raumbahn(f, [[LAUF, 0], [KL, 1]]), o = ort(GES * l), K = { x: 0, y: 0, z: raumbahn(f, [[0, 1], [16, 1.02], [40, 1.75], [LAUF, 1.75], [KL, 1.7], [WACH + 8, 1.5], [GEH, 1.18], [DA, 1.35], [262, 1.35]]) };
    if (f < LAUF) [K.x, K.y] = raumbahn(f, [[0, [980, 560]], [14, [960, 560]], [40, [KX + 50, KY - 60]], [LAUF, [KX + 60, KY - 70]]]); else if (f < KL) { const p = punkt([KX + 60, KY - 70], [o[0], o[1] + 60], sanft((f - LAUF) / 10)); [K.x, K.y] = punkt(p, [BX - 110, BY + 20], sanft((f - KL + 9) / 9)); } else [K.x, K.y] = raumbahn(f, [[KL, [BX - 110, BY + 20]], [WACH + 10, [SX + 40, 610]], [GEH, [SX - 60, 620]], [DA, [640, 610]], [262, [600, 610]]]);
    return kam(K, () => {
      let s = steg(-160, WX, Y - 40, Y + 40, 60, 24) + kiste(WX, Y - 40, 1100, 104, WEISS, 5) + strich(`M${WX},${Y + 22}h1100`, 4);
      s += NATUR.wolke(250, 210, 260, { form: 1, strich: r1(5 * LW) });
      // Zimmer im Schnitt: Wand mit Türöffnung und Oberlicht für die Schnur
      s += kiste(WX, 140, 1100, Y - 180, WEISS, 6) + kiste(WX - 60, 108, 1220, 36, INK, 5) + strich(`M${WX + 24},${Y - 160}h1070`, 3);
      s += kiste(WX - 14, 140, 28, 110, WEISS, 5) + kiste(WX - 14, 350, 28, 60, WEISS, 5) + kiste(WX - 26, 344, 52, 14, WEISS, 5) + ohne(WX - 5, 250, 10, 94, PAPIER) + ohne(WX - 5, 412, 10, Y - 452, PAPIER) + strich(`M${WX},250V344M${WX - 14},410h28`, 3);
      s += form(`M${WX + 16},412L${WX + 104},440V${Y - 6}L${WX + 16},${Y - 40}Z`, WEISS, 5) + ring(WX + 88, 672, 8, INK, 0);
      s += kiste(1120, 330, 200, 170, WEISS, 5) + strich("M1220,330v170M1120,415h200", 4) + kiste(1800, 300, 170, Y - 340, WEISS, 5) + [0, 1, 2].map(i => strich(`M1800,${440 + 140 * i}h170`, 5) + [0, 1, 2, 3].map(j => kiste(1812 + 38 * j, 340 + 140 * i, 28, 98, (i + j) % 4 === 1 ? INK : WEISS, 4)).join("")).join("");
      // Schnur mit laufendem Zucken
      const p = []; for (let i = 0; i <= 150; i++) { const q = ort(GES * i / 150), n = f - LAUF, d = GES * i / 150 - GES * l, a = f >= LAUF && f < KL + 4 ? 30 * Math.exp(-Math.pow(d / 70, 2)) * Math.sin(d / 16) : 0; p.push([q[0] - Math.sin(q[2]) * a, q[1] + Math.cos(q[2]) * a]); }
      s += strich(zieh(p), 5) + [[WX - 190, 250], [WX + 60, 300], [BX, 262]].map(([x, y], i) => strich(i === 0 ? `M${x},${Y - 20}V${y}` : i === 1 ? `M${x},144V${y}` : `M${x},144V${y}`, i ? 7 : 13) + ring(x, y, 17, WEISS, 5) + ring(x, y, 4, INK, 0)).join("");
      // Briefkasten mit Hebel; eine Hand wirft ein
      const fallt = klemme((f - EIN + 6) / 8), rk = feder(f - EIN - 2, 4, 1, 6), brief = f < 226;
      const hz = raumbahn(f, [[30, [-140, 330]], [46, [KX - 40, KY - 190]], [EIN - 6, [KX - 40, KY - 172]], [EIN + 4, [KX - 60, KY - 200]], [EIN + 18, [-160, 320]]]);
      const zettel = (x, y, w, k = 1) => bei(x, y, kiste(-54, -36, 108, 72, GRUEN, 5) + form("M-54,-36L0,10L54,-36", "none", 4.5), dreh(w) + ` scale(${k})`);
      const holt = sanft((f - DA - 2) / 10), zeig = sanft((f - DA - 14) / 12);
      if (f < EIN + 4) s += f < EIN - 6 ? zettel(hz[0] + 34, hz[1] + 34, 82) : zettel(KX - 6, mische(KY - 138, KY - 20, fallt * fallt), 86);
      if (f > 28 && f < EIN + 20) s += unterarm([-420, 260], hz, { g: 7, hand: f < EIN - 6 ? "faust" : "offen", winkel: 18, daumen: -1 });
      const klappe = Math.sin(Math.PI * klemme((f - DA - 1) / 26));
      s += kiste(KX - 16, KY + 90, 32, Y - KY - 96, WEISS, 5) + bei(KX, KY + 90, kiste(-96, -190, 192, 190, INK, 6) + kiste(-108, -206, 80, 18, WEISS, 5) + kiste(28, -206, 80, 18, WEISS, 5) + kiste(-66, -120, 132, 14, WEISS, 0) + strich("M-44,-60H44", 5, WEISS) + strich(`M96,-130L${r1(128 + rk * 2)},${r1(-150 + 5 * rk)}`, 11), dreh(rk * 0.5));
      // Tisch, Stuhl, Glocke
      s += strich(`M${BX - 60},${BY - 96}h120`, 0.1); const sw = f >= KL - 4 ? 34 * Math.exp(-(f - KL + 4) / 34) * Math.sin((f - KL + 4) * 0.62) : 0;
      s += bei(BX, BY - 96, strich("M0,0V22", 6) + form("M-50,96C-34,84 -40,22 0,18C40,22 34,84 50,96Z", WEISS, 5.5) + ring(-0.5 * sw, 106, 11, INK, 4) + strich("M-42,74H42", 4), dreh(sw)) + (f >= KL - 2 && f < KL + 44 ? [0, 1, 2].map(i => { const a = ganz(f - KL + 2 + 4 * i, 12) / 12, r = 74 + 40 * a; return [-1, 1].map(q => strich(`M${r1(BX + q * r * Math.cos(-0.5))},${r1(BY - 50 + r * Math.sin(-0.5))}Q${r1(BX + q * (r + 14))},${BY - 50} ${r1(BX + q * r * Math.cos(0.5))},${r1(BY - 50 + r * Math.sin(0.5))}`, 5 * (1 - a) + 0.6)).join(""); }).join("") : "");
      const auf = sanft((f - AUFST) / 16), sitz = [SX, Y - 16 * G], TY = Y - 36 * G;
      s += strich(`M${SX - 66},${Y - 14 * G - 160}V${Y}M${SX + 40},${Y - 14 * G}V${Y}`, 12) + kiste(SX - 74, Y - 15 * G, 126, 18, WEISS, 5);
      // Figur: döst, schreckt hoch, steht auf, geht hinaus
      const reckt = sanft((f - WACH) / 8), sit = { wer: "schirmmuetze", g: G, x: SX, y: Y, blick: 84, sitz, lehne: mische(30, -2, reckt), kopf: { neig: mische(34, -4, reckt) + (f < WACH ? 2 * Math.sin(f / 12) : 0) }, beine: [{ fuss: [SX + 78, Y] }, { fuss: [SX + 92, Y] }], ...(f < WACH ? { augen: "zu", mund: "ruhig" } : MIENE.staunt), arme: [{ zu: [SX + 128, TY - 14], hand: "locker" }, { zu: [mische(SX + 110, SX + 124, reckt), TY - 14], hand: "locker", lage: "vorn" }] };
      const tisch = kiste(SX + 74, TY, 330, 20, WEISS, 5.5) + strich(`M${SX + 100},${TY + 20}V${Y}M${SX + 380},${TY + 20}V${Y}`, 11) + kiste(SX + 230, TY - 16, 90, 16, WEISS, 4) + kiste(SX + 238, TY - 30, 76, 14, WEISS, 4) + kiste(SX + 348, TY - 44, 34, 44, WEISS, 4.5);
      let P;
      if (f < AUFST) P = sit;
      else if (f < GEH - 2) { const x = SX + 30, st = { ...sit, sitz: undefined, x: mische(SX, x, auf), beine: sit.beine }, H = punkt([sitz[0], sitz[1]], [x, Y - 22 * G], auf); P = { ...st, sitz: H, lehne: mische(-2, 0, auf) + 22 * Math.sin(Math.PI * auf), kopf: { neig: -4 }, blick: mische(84, 84, auf), beine: [{ fuss: [mische(SX + 78, x - 4, sanft((f - AUFST - 4) / 9)), Y - 14 * Math.sin(Math.PI * klemme((f - AUFST - 4) / 9))] }, { fuss: [mische(SX + 92, x + 8, sanft((f - AUFST - 9) / 9)), Y - 14 * Math.sin(Math.PI * klemme((f - AUFST - 9) / 9))] }], ...MIENE.froh, arme: [{ von: sit.arme[0], nach: {}, t: auf }, { von: sit.arme[1], nach: {}, t: auf, lage: "vorn" }] }; }
      else { P = spiel(f, { wer: "schirmmuetze", g: G, x: SX + 30, y: Y, blick: 84, arme: [{}, {}], ...MIENE.froh }, [[GEH - 2, 8, { blick: 270 }], [GEH + 5, "geh", KX + 196, { dauer: DA - GEH - 7, lauf: true }]]); if (f >= DA - 1) { const ein = [KX + 74, KY - 30 + 20], brust = [KX + 122, Y - 58 * G], hd = punkt(ein, brust, zeig); P = { ...P, x: KX + 196, y: Y, blick: mische(270, 318, zeig), beine: MENSCH.stand(KX + 196, Y, 270, G), arme: [{ von: {}, nach: { zu: hd, hand: "faust" }, t: holt, hand: "faust", lage: "vorn" }, {}] }; } }
      const pk = stelle(P), hinterTisch = f < GEH + 6;
      const zz = f < WACH && f > 2 ? [0, 1].map(i => { const t = ganz(f + 24 * i, 48) / 48, x = SX + 196 + 40 * t, y = Y - 74 * G - 90 * t, r = 9 + 9 * t; return strich(`M${r1(x - r)},${r1(y - r)}h${r1(2 * r)}l${r1(-2 * r)},${r1(2 * r)}h${r1(2 * r)}`, 5); }).join("") : "";
      s += hinterTisch ? pk.svg + tisch + (f < AUFST ? unterZeichnen(P) : "") : tisch; s += zz;
      if (!hinterTisch) { const h = pk.haende[0]; if (f >= DA + 9 && zeig > 0.02) s += zettel(h[0] - 30, h[1] - 28, -12) + pk.svg.slice(0, 0); s += pk.svg; if (f >= DA + 9 && zeig > 0.02) s += ""; }
      return s;
    });
    function unterZeichnen() { return ""; }
  });
})();

/* ---- 1045 Haken am Zaun ---- */
const p104haken = (() => {
  const id = "p104i", B = 800, G = 3.7, TX = 520, HX = 1330, HY = 420, AUF = [6, 40, 67], ZU = [30, 58, 83], DA = 172, GUCK = 188;
  const LATTE = [1100, 1330, 1560, 1790, 2020];
  const latten = () => { let s = kiste(960, 640, 1300, 64, WEISS, 6) + kiste(960, 960, 1300, 64, WEISS, 6); LATTE.forEach((x, i) => { s += form(`M${x - 88},1500V250L${x},150L${x + 88},250V1500Z`, WEISS, 7) + strich([0, 1, 2].map(j => { const a = x - 48 + 44 * j + 8 * zufall(i * 3 + j), y = 330 + 260 * zufall(i * 5 + j); return `M${r1(a)},${r1(y)}q${r1(7 - 14 * zufall(i + j))},90 0,${r1(150 + 120 * zufall(i + j * 7))}`; }).join(""), 3) + ring(x, 672, 9, INK, 0) + ring(x, 992, 9, INK, 0); }); return s; };
  // Haken: Schaft im Holz, davor der Bogen; dreh um die Achse, die in die Latte zeigt
  const haken_ = (x, y, w) => { const c = Math.cos(w); return bei(x, y, strich(`M0,0C${r1(6 * c)},8 ${r1(66 * c)},8 ${r1(66 * c)},52C${r1(66 * c)},112 ${r1(-58 * c)},112 ${r1(-58 * c)},50`, 27) + strich(`M0,0C${r1(6 * c)},8 ${r1(66 * c)},8 ${r1(66 * c)},52C${r1(66 * c)},112 ${r1(-58 * c)},112 ${r1(-58 * c)},50`, 15, WEISS) + ring(0, 0, 19, WEISS, 6)); };
  const zeitung = R => form("M-118,150Q-126,300 -112,452H112Q126,300 118,150Q0,132 -118,150Z", WEISS, 6) + strich("M-112,452Q-104,466 -92,462H98Q110,462 112,452", 5) + strich("M-84,196H84", 17) + kiste(-84, 232, 78, 88, R, 4) + strich([0, 1, 2, 3].map(i => `M14,${238 + 26 * i}H${[84, 80, 84, 60][i]}`).join("") + [0, 1, 2].map(i => `M-84,${352 + 28 * i}H${[84, 76, 30][i]}`).join(""), 4.5);
  return motiv(id, 262, (f, R) => {
    const K = fahre(f, { x: 760, y: 560, z: 1.12 }, [78, 26, { x: 1290, y: 470, z: 1.55 }], [150, 28, { x: 1040, y: 560, z: 1.06 }], [196, 24, { x: 990, y: 560, z: 1.02 }]);
    const t = AUF.reduce((a, q, i) => Math.max(a, sanft((f - q) / 6) * (1 - sanft((f - ZU[i]) / 6))), 0), spaet = sanft((f - GUCK) / 9), auf = Math.max(t, spaet), tag = klemme(f / 90) * 3 + sanft((f - 96) / 60) * 9;
    return kam(K, () => {
      let s = NATUR.wolke ? "" : ""; s += steg(150, 1700, B - 30, B + 70, 60, 24);
      // Haus mit Tür und Uhr
      s += form(`M150,${B}V350H890V${B}Z`, WEISS, 5) + form("M96,362L190,210H850L944,362Z", R, 5) + kiste(690, 480, 130, 150, WEISS, 5) + strich("M755,480V630M690,555H820", 3.5) + kiste(210, 480, 130, 150, WEISS, 5) + strich("M275,480V630M210,555H340", 3.5);
      s += ring(TX, 418, 39, WEISS, 5) + strich(`M${TX},418L${r1(TX + 30 * Math.sin(tag * PI2))},${r1(418 - 30 * Math.cos(tag * PI2))}M${TX},418L${r1(TX + 19 * Math.sin(tag * PI2 / 12 + 4))},${r1(418 - 19 * Math.cos(tag * PI2 / 12 + 4))}`, 4.5);
      s += kiste(TX - 92, 478, 184, B - 478, INK, 5);
      if (auf > 0.05) {
        const n = f - AUF[f < 36 ? 0 : f < 63 ? 1 : 2], schaut = f < GUCK ? (n < 12 ? -1 : 1) * Math.min(1, Math.abs(n - 12) / 3) : 1, froh = f > GUCK + 14, hoch = sanft((f - GUCK - 14) / 9);
        const p = { wer: "vollbart", x: TX, y: B - 4, g: G - 0.62, blick: f < GUCK ? 34 * schaut : 42, saat: 4, ...(f < GUCK ? { ...MIENE.ruhig, augen: "punkt", brauen: "hoch", mund: "schief", seh: [schaut, 0.3] } : froh ? MIENE.froh : MIENE.staunt), arme: f >= GUCK ? [{}, greif([TX + 70, B - 236 + 6 * Math.sin(f / 3) * klemme((238 - f) / 14)], hoch, { hand: "offen", lage: "vorn" })] : [{}, {}] };
        s += klipp(id + "t", `M${TX - 92},478h184V${B + 60}h-184Z`, stelle({ ...p, beine: MENSCH.stand(p.x, p.y, p.blick, p.g) }).svg);
      }
      // Türblatt, schwingt nach außen
      const w = auf * 100 * Math.PI / 180, bx = TX - 92 + 184 * Math.cos(w), dy = 34 * Math.sin(w); s += eck([[TX - 92, 478], [bx, 478 - dy * 0.35], [bx, B + dy], [TX - 92, B]], WEISS, 5) + (auf < 0.5 ? ring(mische(TX - 92, bx, 0.86), 650, 8, INK, 0) : ring(mische(TX - 92, bx, 0.8), 656, 7, INK, 0));
      AUF.forEach((q, i) => { s += schlag(f - ZU[i] - 5, TX, 640, 130, 6, -0.6, 0.6, 22) + schlag(f - ZU[i] - 5, TX, 640, 130, 4, Math.PI - 0.6, Math.PI + 0.6, 22); });
      // Zaun im Vordergrund
      s += latten();
      const D0 = 104, da = f >= 92, fertig = 148;
      if (da) {
        // drei Griffe: drehen, lösen, zurück, wieder drehen
        const gr = [104, 119, 134], dr = gr.reduce((a, q) => a + sanft((f - q) / 9), 0), los = gr.reduce((a, q, i) => a + (i < 2 ? Math.sin(Math.PI * klemme((f - q - 9) / 6)) : 0), 0), rein = sanft((f - 90) / 13), raus = sanft((f - fertig) / 16), wi = (dr - Math.floor(dr) + (dr >= 1 && dr % 1 === 0 ? 1 : 0)), hub = 46 * (1 - dr / 3);
        const hx = HX + hub * 0.8, hy = HY + hub * 0.5;
        const px = f < gr[0] ? hx + 700 * (1 - rein) : hx, py = f < gr[0] ? hy + 560 * (1 - rein) : hy, zur = gr.reduce((a, q, i) => a + sanft((f - q) / 9) - (i < 2 ? sanft((f - q - 9) / 6) : 0), 0);
        if (hub > 2) s += strich(`M${HX},${HY}L${r1(px)},${r1(py)}`, 17) + strich(`M${HX},${HY}L${r1(px)},${r1(py)}`, 6, WEISS);
        const H = haken_(px, py, dr * Math.PI * 2 / 3 * 1.5 + Math.PI), q = { haltung: handMischen("greift", "offen", 0.3 * los + 0.7 * raus), ansicht: "seite", g: 0.6, links: false, an: "zeigefinger", dreh: -52 + 30 * zur, x: px - 6 + 30 * los + 900 * raus, y: py + 62 + 34 * los + 600 * raus, strich: 7 * LW * 1.1, vor: ["daumen"] };
        const h = f < fertig + 18 ? handZeichnen(q) : null; s += h ? h.ganz + H + h.vorn : H;
        gr.forEach(g => { s += schlag(f - g - 6, HX, HY + 50, 118, 5, -2.6, -1.1, 26); });
      }
      if (f >= DA - 13) {
        const u = (f - DA + 13) / 13, an = f >= DA, wi = an ? feder(f - DA, 20, 0.36, 15) : -150 * (1 - u), x = an ? HX : mische(HX + 760, HX, u), y = an ? HY + 82 : mische(HY - 160, HY + 82, u) - 330 * u * (1 - u);
        s += bei(x, y, strich("M0,8L-70,146M0,8L70,146", 13) + strich("M0,8L-70,146M0,8L70,146", 5, GRUEN) + zeitung(R), dreh(wi)); s += haken_(HX, HY, Math.PI * 4).replace(/^/, "");
        if (an) s += bei(x, y, strich("M0,8L-24,56M0,8L24,56", 13) + strich("M0,8L-24,56M0,8L24,56", 5, GRUEN), dreh(wi)) + schlag(f - DA, HX, HY + 40, 130, 8, -Math.PI, 0, 34);
      }
      return s;
    });
  });
})();

/* ---- 1046 Briefkasten auf, Briefkasten zu ---- */
const p104nachsehen = (() => {
  const id = "p104g", B = 940, G = 5.3, X = 650, KX = 930, H0 = 590, KL = 178;
  const AUF = [16, 44, 70, 94, 117, 139, 162], HALB = [11, 10, 9, 8, 8, 8, 13];      // Beginn und halbe Dauer jedes Nachsehens
  const oeffnung = f => { let a = 0; AUF.forEach((t, i) => { const n = HALB[i]; a = Math.max(a, f < t ? 0 : f < t + n ? sanft((f - t) / (n * 0.7)) : 1 - Math.pow(klemme((f - t - n - (i === 6 ? 3 : 0)) / 6), 2)); }); return a; };
  const BLATT = Array.from({ length: 30 }, (_, i) => [zufall(i) * 2 - 1, zufall(i + 40) * 2 - 1]).map(([a, b]) => { const l = Math.hypot(a, b); return l > 1 ? [a / l * 0.86, b / l * 0.86] : [a, b]; });
  /* Baum: laub 0 bis 1, bluete, kahl; zeit in Jahreszeiten 0 Frühling … 3 Winter */
  const baum = (f, z, R) => {
    const x = 1500, y = B - 20, voll = z < 1 ? mische(0.74, 1, klemme(z)) : z < 2 ? 1 : 1 - sanft((z - 2) / 0.75), ast = strich(`M${x},${y - 330}L${x - 110},${y - 520}M${x},${y - 380}L${x + 120},${y - 560}M${x},${y - 400}L${x + 6},${y - 640}M${x - 64},${y - 444}L${x - 150},${y - 460}M${x + 70},${y - 486}L${x + 160},${y - 500}`, 13) + form(`M${x - 34},${y}L${x - 18},${y - 420}H${x + 18}L${x + 34},${y}Z`, WEISS, 5);
    let s = ast; const kr = [[-120, -500, 100], [100, -520, 112], [-20, -640, 118], [-60, -560, 110], [40, -590, 110]];
    if (voll > 0.03) { s += kr.map(([a, b, r]) => ring(x + a, y + mische(-520, b, voll), r * voll, WEISS, 10)).join("") + kr.map(([a, b, r]) => ring(x + a, y + mische(-520, b, voll), r * voll, z > 1.6 ? R : WEISS, 0)).join(""); }
    if (z < 0.9) BLATT.forEach(([a, b], i) => { if (i < 22) s += ring(x + a * 175, y - 565 + b * 140, (z < 0.6 ? 11 : 11 * (0.9 - z) / 0.3), WEISS, 4); });
    if (z > 0.9 && z < 2) BLATT.forEach(([a, b], i) => { if (i < 16) s += strich(`M${r1(x + a * 160 - 13)},${r1(y - 565 + b * 130)}q13,14 26,0`, 3.5); });
    // Laub fällt, danach Schnee
    if (z > 1.9 && z < 3.2) BLATT.forEach(([a, b], i) => { const t = (z - 1.9 - 0.022 * i) * 60; if (t < 0) return; const yy = Math.min(y - 565 + b * 130 + 0.55 * t * t * 0.55 + 4 * t, B + 4 + 26 * zufall(i)); if (z < 2.95) s += form(`M-13,0Q0,-12 13,0Q0,12 -13,0Z`, R, 3.5).replace("<path", `<path transform="translate(${r1(x + a * 190 + 40 * Math.sin(t / 7 + i))} ${r1(yy)}) rotate(${r1(t * 9 + i * 40)})"`); });
    const schnee = klemme((z - 2.7) / 0.35) * (1 - klemme((z - 3.85) / 0.3)); if (schnee > 0.02) s += [[-112, -526, 70, -28], [118, -566, 76, 24], [6, -648, 36, 0]].map(([a, b, l, w]) => bei(x + a, y + b, form(`M${-l},6Q${-l * 0.7},${r1(-20 * schnee)} 0,${r1(-20 * schnee)}T${l},6Z`, WEISS, 4), dreh(w))).join("");
    return [s, schnee];
  };
  const augen_ = mime([{ da: 0 }], [[KL + 12, 7, ["staunt", { da: 1, bx: 0, by: 1, mb: 12 }]], [KL + 24, 6, { bx: -1, by: -0.3 }], [KL + 40, 9, ["skeptisch", { bx: -0.9, by: -0.4 }]], [KL + 54, 8, { bx: 0.1, by: -1, auf: 0.8, mk: -0.6 }]], 5);
  return motiv(id, 262, (f, R) => {
    const z = f < 30 ? 0.3 : raumbahnp(f), [b, schnee] = baum(f, z, R), a = oeffnung(f), w = a * 98 * Math.PI / 180, kl = 168 * Math.cos(w), breit = 1 + 0.1 * Math.sin(w), kante = [KX - 96, H0 + kl - 14];
    const K = fahre(f, { x: 1010, y: 560, z: 1.08 }, [152, 26, { x: 880, y: 640, z: 1.42 }]);
    return kam(K, () => {
      let s = steg(300, 1700, B - 40, B + 46, 80) + b;
      if (schnee > 0.02) s += form(`M1360,${B + 8}Q1420,${r1(B + 6 - 44 * schnee)} 1500,${r1(B + 4 - 40 * schnee)}T1650,${B + 8}Z`, WEISS, 4);
      if (z > 2.6 && z < 3.9) for (let i = 0; i < 38; i++) { const n = klemme((z - 2.6) / 0.3) * klemme((3.9 - z) / 0.3); if (zufall(i + 5) > n) continue; s += ring(zufall(i) * 1900 + 20 * Math.sin(f / 9 + i), ganz(zufall(i + 20) * 1100 + f * (5 + 3 * zufall(i + 8)), 1000) - 40, 7 + 5 * zufall(i + 3), WEISS, 3.5); }
      // Kasten: Haube, schwarze Öffnung, Brief, Klappe
      const ruck = AUF.reduce((q, t, i) => q + feder(f - t - HALB[i] - 6 - (i === 6 ? 3 : 0), 2.2, 1.1, 3.5), 0);
      let k = kiste(-22, 206, 44, B - H0 - 206 + 14, WEISS, 5) + form("M-156,0V-46A156,112 0 0 1 156,-46V0Z", WEISS, 6) + kiste(-156, 0, 312, 206, WEISS, 6) + kiste(-128, 6, 256, 176, INK, 4);
      const brief = f >= 162 ? bei(6, 104, kiste(-88, -46, 176, 92, GRUEN, 5) + form("M-88,-46L0,14L88,-46Z", GRUEN, 4.5), dreh(-7)) : "", raus = sanft((f - KL - 6) / 6);
      k += brief;
      k += gesicht(0, -78, 1.12, augen_(f), { mund: 46, w: 5 });
      const oben_ = 128, unten_ = 128 * breit; k += form(`M${-oben_},4H${oben_}L${r1(unten_)},${r1(kl + 14)}H${r1(-unten_)}Z`, WEISS, 5.5) + (kl > 40 ? kiste(-44, kl - 26, 88, 14, INK, 0) + strich(`M-70,${r1(kl * 0.4)}H70`, 6) : "");
      if (raus > 0 && kl > 100) k += form(`M34,${r1(kl + 14)}L${r1(48 - 4 * raus)},${r1(kl + 14 + 34 * raus)}L${r1(98)},${r1(kl + 14 + 24 * raus)}L104,${r1(kl + 14)}Z`, GRUEN, 5);
      if (schnee > 0.02) k += form(`M-150,-70Q-120,${r1(-150 - 34 * schnee)} 0,${r1(-158 - 40 * schnee)}T150,-70Q120,-128 60,-132T-60,-134T-150,-70Z`, WEISS, 5);
      s += bei(KX, H0, k, dreh(ruck * 0.6));
      // die Figur: eine Hand bleibt an der Klappe, der Kopf geht mit
      const zu = f > KL + 6, los = sanft((f - KL - 10) / 9), wende = sanft((f - KL - 14) / 12), zuck = sanft((f - KL - 24) / 8) * (1 - sanft((f - KL - 40) / 9)), greift = greif([kante[0], kante[1] + 2], 1, { hand: "faust", lage: "vorn" });
      const basis = { wer: "dutt", x: X, y: B, g: G, blick: mische(76, 10, wende), lehne: 7 * a * (1 - wende), kopf: { neig: mische(3 + 9 * a, 0, wende) }, lid: zu ? 0 : MENSCH.lid(f, 3), ...(zu ? (zuck > 0.4 ? MIENE.ratlos : { augen: "punkt", mund: "ruhig" }) : { augen: a > 0.5 ? "punkt" : "halb", mund: f > 110 && f < 160 ? "schief" : "ruhig", brauen: a > 0.5 ? "hoch" : undefined }), beine: MENSCH.stand(X, B, 76, G) };
      if (wende > 0) basis.beine = MENSCH.misch({ beine: MENSCH.stand(X, B, 76, G) }, { beine: MENSCH.stand(X, B, 10, G) }, wende).beine;
      const ruhe = { zu: [X + 84, B - 150], hand: "locker" }, ruheL = { zu: [X - 84, B - 150], hand: "locker" }, hochR = { zu: [X + 132, B - 262], hand: "offen" }, hochL = { zu: [X - 132, B - 262], hand: "offen" };
      const L0 = MENSCH.stelle({ ...basis, blick: 76, arme: [{}, {}] }).haende[0], rechts = zuck > 0 ? { von: ruhe, nach: hochR, t: zuck, hand: "offen" } : { zu: punkt(kante, ruhe.zu, los), hand: los < 0.3 ? "faust" : "locker", lage: "vorn" }, links = zuck > 0 ? { von: ruheL, nach: hochL, t: zuck, hand: "offen" } : { zu: punkt(L0, ruheL.zu, wende), hand: "locker" };
      const P = stelle({ ...basis, arme: [links, rechts] }); s += P.svg;
      if (schnee > 0.02 && f < KL) s += bei(P.kopf[0] - 4, P.kopf[1] - 15.5 * G, form(`M${-9 * G},${3 * G}Q${-7 * G},${r1(-7 * G * schnee)} 0,${r1(-8 * G * schnee)}T${9 * G},${3 * G}Q0,${-1 * G} ${-9 * G},${3 * G}Z`, WEISS, 5), dreh(P.kopfwinkel || 0));
      return s;
    });
  });
  function raumbahnp(f) { const l = [[0, 0.3], [40, 0.4], [54, 1.1], [80, 1.5], [96, 2.05], [118, 2.75], [132, 3.05], [152, 3.7], [168, 4.15]]; let i = 0; while (i < l.length - 2 && f > l[i + 1][0]) i++; const q = klemme((f - l[i][0]) / (l[i + 1][0] - l[i][0])), v = mische(l[i][1], l[i + 1][1], q); return v > 3.95 ? Math.max(0.3, 4.6 - 0 - v) > 0.62 ? 3.95 + 0 * v : 0.3 : v; }
})();

/* ---- 1047 Sind wir schon da ---- */
const p104auto = (() => {
  const id = "p104s", Y = 800, FR = [22, 50, 78, 106, 134], HALT = 196, V = 25;
  const weg_ = f => { const t0 = 150, n = HALT - t0; return f < t0 ? V * f : f < HALT ? V * t0 + V * ((f - t0) - (f - t0) ** 2 / (2 * n)) : V * t0 + V * n / 2; }, ZIEL = weg_(HALT);
  const baum = (x, h, k, R) => { const y = Y - 34; return kiste(x - 15, y - h * 0.5, 30, h * 0.5, WEISS, 5) + (k ? eck([[x - 120, y - h * 0.36], [x, y - h * 0.8], [x + 120, y - h * 0.36]], WEISS, 5) + eck([[x - 96, y - h * 0.6], [x, y - h], [x + 96, y - h * 0.6]], WEISS, 5) : [[-62, 0.62, 74], [62, 0.6, 78], [0, 0.82, 86]].map(([a, b, r]) => ring(x + a, y - h * b, r, WEISS, 10)).join("") + [[-62, 0.62, 74], [62, 0.6, 78], [0, 0.82, 86]].map(([a, b, r]) => ring(x + a, y - h * b, r, WEISS, 0)).join("") + strich(`M${x - 50},${y - h * 0.62}q14,16 30,0M${x + 40},${y - h * 0.7}q14,16 30,0M${x - 4},${y - h * 0.88}q14,16 30,0`, 3.5)); };
  const rad = (x, w) => ring(x, 0, 96, INK, 5) + ring(x, 0, 55, WEISS, 5) + strich([0, 1, 2].map(i => { const a = w + i * Math.PI / 3; return `M${r1(x + 50 * Math.cos(a))},${r1(50 * Math.sin(a))}L${r1(x - 50 * Math.cos(a))},${r1(-50 * Math.sin(a))}`; }).join(""), 5) + ring(x, 0, 11, WEISS, 4);
  return motiv(id, 262, (f, R) => {
    const s_ = weg_(f), K = fahre(f, { x: 960, y: 560, z: 0.98 }, [30, 30, { x: 930, y: 430, z: 1.55 }], [150, 34, { x: 990, y: 540, z: 1.04 }], [204, 22, { x: 1010, y: 490, z: 1.22 }]);
    const faehrt = f < HALT, ruck = f >= HALT ? feder(f - HALT, 5, 0.6, 7) : 0, hub = faehrt ? 2.6 * Math.sin(f * 0.9) + 1.6 * Math.sin(f * 0.43) : 0;
    const n = FR.findIndex(t => f >= t - 6 && f < t + 20), q = n >= 0 ? f - FR[n] : -99, frag = n >= 0 ? sanft((q + 6) / 5) * (1 - sanft((q - 14) / 6)) : 0, matt = klemme((f - 100) / 50), schlaeft = sanft((f - 152) / 16);
    return kam(K, () => {
      let s = steg(-500, 2420, Y - 34, Y + 104, 60, 26);
      // Bäume im festen Abstand, jeder an einer Frage; danach das Ziel
      FR.forEach((t, i) => { const x = 700 + (V * t - s_) * 1.0 + 0; if (x > -400 && x < 2500) s += baum(x, [520, 580, 500, 600, 540][i], i % 2, R); });
      const zx = 1690 + ZIEL - s_; if (zx < 2700) { s += form(`M${zx - 60},${Y - 34}V300L${zx + 180},170L${zx + 420},300V${Y - 34}Z`, WEISS, 5) + strich(`M${zx - 104},322L${zx + 180},166L${zx + 464},322`, 14) + kiste(zx + 40, 500, 150, Y - 34 - 500, INK, 5) + kiste(zx + 250, 500, 110, 120, WEISS, 5) + strich(`M${zx + 305},500V620M${zx + 250},560H${zx + 360}`, 3.5) + strich(`M${zx - 130},${Y - 20}V470`, 9) + form(`M${zx - 130},470l-104,${r1(34 + 6 * Math.sin(f / 5))}l104,38Z`, GRUEN, 5); }
      // Straße: Striche ziehen vorbei
      for (let i = -1; i < 9; i++) { const x = ganz(i * 300 - s_, 2700) - 400; s += eck([[x, Y + 44], [x + 120, Y + 44], [x + 112, Y + 58], [x - 8, Y + 58]], WEISS, 3.5); }
      // Wagen
      let c = "", innen = ohne(-420, -640, 900, 460, R);
      const GX = 4.55, sitz = (x, z) => form(`M${x - 96},-150L${x - 118},-420Q${x - 116},-446 ${x - 88},-444Q${x - 62},-440 ${x - 60},-414L${x - 40},-150Z`, WEISS, 5);
      const hinten = { wer: "zwei-knoten", x: -180, y: 40, g: GX, blick: mische(80, 74, frag), sitz: [-180 + 8 * frag, -128], lehne: mische(mische(-3, 13, frag), -13, schlaeft) + 0.6 * hub, kopf: { neig: mische(mische(0, -4, frag) + 7 * matt * (1 - frag), 30, schlaeft) + (schlaeft ? 1.6 * Math.sin(f / 11) : 0) }, ...(schlaeft > 0.4 ? { augen: "zu", mund: "ruhig" } : { augen: matt > 0.5 && frag < 0.5 ? "halb" : "punkt", brauen: frag > 0.5 ? "hoch" : undefined, mund: frag > 0.4 ? "lachen" : "ruhig" }), arme: [greif([-180 + 104, -298], frag * (1 - schlaeft), { hand: "locker" }), {}], beine: [{ fuss: [-90, -40] }, { fuss: [-80, -40] }] };
      const nein = n >= 0 ? klemme((q - 4) / 3) * klemme((20 - q) / 3) * Math.sin((q - 4) * 0.85) : 0, dreht = sanft((f - 206) / 12), nick = f > 222 ? 9 * Math.max(0, Math.sin((f - 222) * 0.62)) * klemme((240 - f) / 6) : 0;
      const lenk = [306, -306], vorn = { wer: "schnauzer", x: 150, y: 40, g: GX, blick: mische(88 - 34 * nein, 318, dreht), sitz: [150, -128], lehne: mische(-2, 0, dreht) + 0.5 * hub, kopf: { neig: nick }, ...(dreht > 0.5 ? { augen: f > 224 ? "froh" : "punkt", mund: "lachen" } : { augen: n >= 0 && q > 3 ? "zu" : "punkt", mund: "ruhig" }), arme: [{ zu: [lenk[0] - 12, lenk[1] + 16], hand: "faust", lage: "vorn" }, { zu: [lenk[0], lenk[1] - 22], hand: "faust" }], beine: [{ fuss: [250, -40] }, { fuss: [262, -40] }] };
      innen += sitz(-180, 0) + stelle(hinten).svg + sitz(150, 0) + strich(`M${lenk[0] + 54},-196L${lenk[0] + 8},-300`, 9) + stelle(vorn).svg + strich(`M${lenk[0] - 16},-352L${lenk[0] + 14},-256`, 14);
      const F1 = "M-330,-262L-300,-452Q-292,-486 -256,-486H-22V-262Z", F2 = "M22,-262V-486H176Q206,-486 224,-458L340,-262Z";
      c += klipp(id + "a", F1 + F2, innen);
      c += `<path d="M-520,-60V-190Q-516,-246 -452,-256L-378,-264L-340,-470Q-326,-536 -254,-536H190Q244,-536 270,-490L398,-270L520,-240Q580,-222 580,-160V-60Z${F1}${F2}" fill="${WEISS}" fill-rule="evenodd" stroke="${INK}" stroke-width="${r1(6 * LW)}" stroke-linejoin="round"/>`;
      c += strich("M0,-486V-72M-22,-262V-72M352,-250V-150Q350,-72 300,-72H-22", 3.5) + kiste(-104, -226, 56, 15, INK, 3) + kiste(36, -226, 56, 15, INK, 3) + kiste(-536, -108, 200, 44, INK, 5) + kiste(420, -108, 176, 44, INK, 5) + form("M540,-206H578V-160H548Z", WEISS, 5) + kiste(-520, -206, 26, 50, R, 5);
      s += bei(860 - ruck * 3, Y - 28, bei(0, 36 + hub, c, dreh(f >= 150 && faehrt ? 0.8 * sanft((f - 150) / 14) : ruck * 0.2)) + [[-300], [370]].map(([x]) => form(`M${x - 116},-22A116,116 0 0 1 ${x + 116},-22Z`, WEISS, 5)).join("") + rad(-300, s_ / 96) + rad(370, s_ / 96));
      // Frage, jedes Mal dieselbe; Schlaf
      if (frag > 0.02) s += bei(556, 262, form("M-74,-86H74V50H30L58,96L-14,50H-74Z", WEISS, 5.5) + strich("M-24,-38C-24,-70 28,-70 28,-36C28,-12 2,-14 2,10", 12) + ring(2, 32, 7.5, INK, 0), ` scale(${r1(0.3 + 0.7 * frag + 0.12 * Math.sin(Math.PI * frag))})`);
      if (schlaeft > 0.9) [0, 1].forEach(i => { const t = ganz(f / 34 + i * 0.5, 1); s += bei(610 - 60 * t, 250 - 110 * t, strich("M-14,-16H14L-14,16H14", 6), ` scale(${r1(0.6 + 0.8 * t)})`); });
      return s;
    });
  });
})();

/* ---- 1048 Begrüßung mit Fehlversuchen ---- */
const p104gruss = (() => {
  const id = "p104f", M = 960, H0 = 520, g = 0.7;
  // je Hand: [Bild, Dauer, { x, y, dreh, form, d: Ansicht }]; x ist der Abstand des Handgelenks von der Mitte
  const spielplan = l => f => { let v = { ...l[0] }; for (const [ab, n, q] of l.slice(1)) { if (f < ab) break; const u = sanft((f - ab) / n), a = v; v = { ...v }; for (const k in q) v[k] = k === "form" ? (u >= 1 ? q.form : u <= 0 ? a.form : handMischen(a.form, q.form, u)) : mische(a[k], q[k], u); } return v; };
  const WEIT = 660, WEG = 1080, TAUSCH = 183;
  const L = spielplan([{ x: 600, y: 0, dreh: 90, form: "faust" },
    [8, 12, { x: 318 }], [21, 4, { x: 338 }], [36, 11, { x: WEIT, form: "offen", dreh: 64 }],
    [48, 9, { x: 440, y: 40 }], [74, 11, { x: WEIT, y: 0, form: "daumen", dreh: 90 }],
    [87, 9, { x: 262 }], [104, 9, { x: WEIT, y: -90, form: "flach", dreh: 80 }],
    [115, 10, { x: 190, y: -170, dreh: 86 }], [130, 11, { x: WEIT, y: 0, form: "faust", dreh: 90 }],
    [147, 9, { x: 262 }], [160, 9, { x: 340 }], [170, 12, { x: WEG, form: "greift" }], [185, 14, { x: 352 }], [212, 9, { x: 460, form: "offen" }], [222, 12, { x: 600, dreh: 72 }]]);
  const RE = spielplan([{ x: 600, y: 0, dreh: 90, form: "flach" },
    [8, 12, { x: 346 }], [36, 11, { x: WEIT, form: "flach", dreh: 62 }],
    [48, 9, { x: 450, y: 50, dreh: 58 }], [59, 8, { dreh: 118 }], [70, 6, { dreh: 66 }], [76, 11, { x: WEIT, y: 0, form: "zeigt", dreh: 90 }],
    [87, 9, { x: 372, y: 0 }], [104, 9, { x: WEIT, y: 130, form: "faust", dreh: 94 }],
    [115, 10, { x: 190, y: 190, dreh: 90 }], [130, 11, { x: WEIT, y: 0, form: "faust", dreh: 90 }],
    [147, 9, { x: 262 }], [160, 9, { x: 340 }], [170, 12, { x: WEG, form: "offen" }], [189, 13, { x: 372 }], [203, 7, { form: "greift" }], [214, 18, { x: 470 }]]);
  return motiv(id, 262, (f, R) => {
    const K = fahre(f, { x: M, y: 540, z: 0.98 }, [40, 24, { x: M, y: 530, z: 1.16 }], [104, 14, { x: M, y: 540, z: 1.02 }], [138, 14, { x: M, y: 520, z: 1.42 }], [166, 22, { x: M, y: 540, z: 1.02 }]);
    const a = L(f), b = RE(f), wink = 13 * Math.sin((f - 56) * 0.62) * klemme((f - 54) / 5) * klemme((76 - f) / 5);
    const zuck = 5 * Math.sin(f * 1.1) * ([[26, 36], [97, 104]].some(([p, q]) => f > p && f < q) ? 1 : 0), HA = (q, links, mehr) => handZeichnen({ haltung: q.form, ansicht: f < TAUSCH ? "ruecken" : "flaeche", links: f < TAUSCH ? links : !links, an: "gelenk", g, x: links ? M + q.x : M - q.x, y: H0 + q.y, dreh: (links ? -1 : 1) * q.dreh, strich: 6.4, arm: 1700, ...mehr });
    return kam(K, () => {
      // zwei Wände mit Türen, daraus kommen die Arme
      let s = "";
      const wand = e => { const X = q => M + e * q, k = (x0, x1, y0, y1, fill, w) => kiste(Math.min(X(x0), X(x1)), y0, Math.abs(x1 - x0), y1 - y0, fill, w); return [k(690, 770, -200, 1300, WEISS, 6) + strich(Array.from({ length: 8 }, (_, i) => `M${X(690)},${-90 + 170 * i}H${X(770)}`).join(""), 4) + k(690, 770, 250, 800, INK, 5), k(770, 1400, -200, 1300, e < 0 ? WEISS : R, 6)]; }, WL = wand(-1), WR = wand(1);
      s += WL[0] + WR[0];
      const ha = HA({ ...a, dreh: a.dreh + wink, y: a.y + zuck }, false, { vor: ["daumen"] }), hb = HA(b, true, { vor: ["daumen"] });
      // Umschlag: erst in der linken, dann in der rechten Hand
      const wechsel = f >= 211, h = wechsel ? hb : ha, sp = punkt(h.p.zeigefinger, h.p.daumen, 0.5), da = f >= TAUSCH, brief = da ? bei(sp[0] + (wechsel ? -1 : 1) * 122, sp[1] + 6, kiste(-165, -102, 330, 204, WEISS, 6) + strich("M-165,-102L0,32L165,-102", 5) + ring(0, 26, 29, GRUEN, 5)) : "";
      s += f >= TAUSCH ? (ha.ganz + hb.ganz + brief + (f < 214 ? ha.vorn : "") + (f > 200 ? hb.vorn : "")) : f > 112 && f < 142 ? hb.ganz + ha.ganz : ha.ganz + hb.ganz;
      s += schlag(f - 22, M + 6, H0, 60, 6, -2.4, -0.7, 34) + schlag(f - 155, M, H0, 130, 12, 0, PI2, 46, 7);
      s += WL[1] + WR[1];
      return s;
    });
  });
})();

/* ---- 1049 Signalflaggen auf zwei Türmen ---- */
const p104flaggen = (() => {
  const id = "p104w", XL = 400, XR = 1520, O = 560, G = 4.7;
  // Haltungen: [linker Arm, rechter Arm] als Winkel, 0 hängt, 90 waagerecht, 150 hoch
  const P = { a: [88, 88], b: [145, 40], c: [40, 145], d: [148, 148], e: [36, 36], r: [18, 18] };
  const FL = [[0, "e"], [14, "a"], [28, "b"], [42, "d"], [60, "r"], [76, "c"], [90, "a"], [104, "b"], [118, "r"], [134, "a"], [148, "c"], [162, "d"]];
  const FR = [[0, "e"], [14, "d"], [28, "c"], [42, "a"], [60, "r"], [76, "c"], [90, "d"], [104, "e"], [118, "r"], [134, "a"], [148, "c"], [162, "d"]];
  const arm = (l, f) => { let v = P[l[0][1]]; for (const [ab, k] of l) { if (f < ab) break; const u = sanft((f - ab) / 9); v = v.map((q, i) => mische(q, P[k][i], u)); } return v; };
  const tempo = (l, f) => { const a = arm(l, f - 1.5), b = arm(l, f + 1.5); return [b[0] - a[0], b[1] - a[1]]; };
  const SCHUSS = 178, FEST = 192, KORB = 200;
  return motiv(id, 262, (f, R) => {
    const K = fahre(f, { x: 960, y: 560, z: 0.96 }, [10, 16, { x: 470, y: 400, z: 1.7 }], [30, 18, { x: 1450, y: 400, z: 1.7 }], [56, 22, { x: 960, y: 480, z: 1.03 }], [172, 26, { x: 960, y: 500, z: 1.06 }]);
    return kam(K, () => {
      let s = "";
      s += NATUR.wolke(700, 190, 230) + NATUR.wolke(1230, 130, 160);
      // Meer im Raster, die Türme stehen darin
      const we = (y, h, d) => { let p = `M-300,1400V${y}`; for (let x = -300; x <= 2220; x += 120) p += `q30,${-h} 60,0t60,0`; return p + "V1400Z"; };
      s += `<g transform="translate(${r1(14 * Math.sin(f / 16))} 0)">${form(we(930, 16), R, 5)}</g>`;
      const turm = (X, e) => {
        let t = form(`M${X - 150},1010L${X - 118},${O + 50}H${X + 118}L${X + 150},1010Z`, WEISS, 5) + strich(Array.from({ length: 7 }, (_, i) => { const y = O + 110 + 52 * i, b = 118 + 32 * (y - O - 50) / 400, a = i % 2 ? 30 : -40; return `M${r1(X - b + 26)},${y}h54M${X + a - 20},${y + 8}h48M${r1(X + b - 74)},${y - 6}h44`; }).join(""), 3.5) + form(`M${X - 34},800V716A34,34 0 0 1 ${X + 34},716V800Z`, INK, 5);
        t += kiste(X - 160, O + 24, 320, 34, WEISS, 5); return t; };
      const zinne = X => [-160, -92, -24, 44, 112].map(d => kiste(X + d, O - 30, 48, 58, WEISS, 5)).join("");
      // Seil: fliegt aus dem Gerät am linken Turm zum Pfosten am rechten
      const A = [XL + 190, O - 44], Z = [XR - 190, O - 62], u = klemme((f - SCHUSS) / (FEST - SCHUSS)), sp = [mische(A[0], Z[0], u), mische(A[1], Z[1], u) - 330 * u * (1 - u)], durch = f < FEST ? 0 : 34 + feder(f - FEST, 60, 0.5, 9), fertig = f >= FEST, last = sanft((f - KORB) / 34);
      s += turm(XL, 1) + turm(XR, -1);
      s += kiste(Z[0] - 9, Z[1] - 20, 18, 108, WEISS, 5) + kiste(Z[0] - 9, O + 34, 60, 16, WEISS, 5);
      const seilY = q => mische(A[1], Z[1], q) + 4 * durch * q * (1 - q) + (f > KORB ? 60 * sanft((f - KORB) / 10) * q * (1 - q) * 2 : 0);
      if (f >= SCHUSS) { const l = Array.from({ length: 25 }, (_, i) => { const q = i / 24 * (fertig ? 1 : u); return fertig ? [mische(A[0], Z[0], q), seilY(q)] : [mische(A[0], Z[0], q), mische(A[1], Z[1], q) - 330 * u * q * (1 - 0.0) + 330 * q * q + 14 * Math.sin(q * 22 + f) * (1 - u) * Math.sin(Math.PI * i / 24)]; }); s += strich(zieh(l), 9); if (!fertig) s += bei(l[24][0], l[24][1], strich("M-18,0H16M16,0L-6,-22M16,0L-6,22", 10)); else s += ring(Z[0], Z[1], 13, WEISS, 5) + strich(`M${Z[0] - 14},${Z[1] + 8}l28,8M${Z[0] - 14},${Z[1] + 20}l28,8`, 6) + schlag(f - FEST, Z[0], Z[1], 40, 9, 0, PI2, 32); }
      if (f >= KORB - 4) { const q = 0.03 + 0.8 * last, x = mische(A[0], Z[0], q), y = seilY(q), w = 9 * Math.sin((f - KORB) / 5) * klemme((250 - f) / 20) * klemme((f - KORB) / 8); s += bei(x, y, ring(0, 0, 13, WEISS, 5) + strich("M0,0L-44,74M0,0L44,74", 5) + kiste(-30, 38, 60, 44, WEISS, 5) + strich("M-30,38L0,62L30,38", 4) + ring(0, 56, 11, GRUEN, 4) + form("M-58,72H58L46,140H-46Z", WEISS, 5) + strich("M-52,94H52M-49,116H49M-22,72V140M22,72V140", 3.5), dreh(w) + " scale(1.4)"); }
      // Gerät: schwarzes Rohr am linken Turm
      const rueck = 16 * sanft((f - SCHUSS + 1) / 2) * (1 - sanft((f - SCHUSS - 3) / 10)); s += kiste(XL + 150, O + 34, 60, 16, WEISS, 5) + kiste(XL + 168, O - 20, 20, 58, WEISS, 5) + bei(A[0] - 14, A[1], kiste(-46 - rueck, -17, 74, 34, INK, 5), dreh(-26)) + schlag(f - SCHUSS, A[0] + 18, A[1] - 20, 30, 5, -1.3, 0.3, 30);
      const fig = (X, l, wer, saat, sieht) => {
        const w = arm(l, f), v = tempo(l, f), pause = (f > 58 && f < 74) || (f > 116 && f < 132), ende = f > 170, m = pause ? MIENE.ratlos : ende ? MIENE.froh : f > 134 ? MIENE.staunt : MIENE.ernst, S = [[X - 15 * G, O + 24 - 58 * G], [X + 15 * G, O + 24 - 58 * G]];
        const freu = f > FEST ? 7 * Math.sin((f - FEST) * 0.42) * klemme((236 - f) / 12) : 0, zu = w.map((a, i) => { const q = (a + freu * (i ? 1 : -1)) * Math.PI / 180, e = i ? 1 : -1; return [S[i][0] + e * 29 * G * Math.sin(q), S[i][1] + 29 * G * Math.cos(q)]; });
        const p = { wer, x: X, y: O + 24, g: G, blick: 0, saat, ...m, seh: [sieht * (pause || ende ? 1 : 0.6), 0], kopf: { neig: 0, dx: sieht * (pause ? 2 : 0) }, arme: zu.map(z => ({ zu: z, hand: "faust", haelt: false })) }, r = stelle({ ...p, beine: MENSCH.stand(X, O + 24, 0, G) });
        // Flaggen: Stab in Richtung des Arms, das Tuch hängt der Bewegung nach
        const fl = zu.map((z, i) => { const e = i ? 1 : -1, H = r.haende[i], a = Math.atan2(H[1] - S[i][1], H[0] - S[i][0]) * 180 / Math.PI, k = klemme(-e * v[i] * 0.9, -30, 30) + 4 * Math.sin(f / 4 + i + X), t = e; return bei(H[0], H[1], strich("M-26,0H168", 12) + strich("M-26,0H168", 4, WEISS) + form(`M58,${-t * 3}Q${r1(64 + k * 0.6)},${-t * 50} ${r1(58 + k)},${-t * 104}Q${r1(112 + k)},${r1(-t * (104 + 8))} ${r1(164 + k)},${-t * 104}Q${r1(170 + k * 0.6)},${-t * 50} 164,${-t * 3}Z`, WEISS, 5) + form(`M58,${-t * 3}L164,${-t * 3}Q${r1(170 + k * 0.6)},${-t * 50} ${r1(164 + k)},${-t * 104}Z`, INK, 4), dreh(a)); });
        const faust = r.haende.map(H => ring(H[0], H[1], 5.1 * G * 0.92, WEISS, 5)).join("");
        return r.svg + fl.join("") + faust; };
      s += fig(XL, FL, "runde-brille", 2, 1) + zinne(XL) + fig(XR, FR, "pferdeschwanz", 5, -1) + zinne(XR);
      s += `<g transform="translate(${r1(-20 * Math.sin(f / 13))} 0)">${form(we(1000, 18), R, 5)}</g>`;
      if (f > 58 && f < 74 || f > 116 && f < 132) { const n = f < 80 ? f - 58 : f - 116, k = sanft(n / 4) * (1 - sanft((n - 12) / 4)); for (const X of [XL + 170, XR - 170]) s += bei(X, O - 430, strich("M-24,-38C-24,-70 28,-70 28,-36C28,-12 2,-14 2,10", 12) + ring(2, 34, 7.5, INK, 0), ` scale(${r1(Math.max(0.05, k))})`); }
      return s;
    });
  });
})();

Object.assign(EFFEKTE, { p104brett, p104blatt, p104rakete, p104laster, p104glocke, p104haken, p104nachsehen, p104auto, p104gruss, p104flaggen });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p104brett", [
  ["dutt", "hand1", 30, 37],
  ["dutt", "hand1", 46, 53],
]);
ruhig("p104laster", [
  ["schirmmuetze", "reicht1", 58, 61],
  ["vollbart", "reicht0", 70, 92],
  ["vollbart", "reicht1", 70, 92],
  ["pferdeschwanz", "reicht0", 70, 92],
  ["pferdeschwanz", "reicht1", 70, 92],
  ["schirmmuetze", "reicht0", 70, 92],
  ["schirmmuetze", "reicht1", 70, 92],
]);
ruhig("p104glocke", [
  ["schirmmuetze", "reicht0", 104, 117],
  ["schirmmuetze", "reicht1", 105, 117],
  ["schirmmuetze", "hand0", 134, 138],
  ["schirmmuetze", "hand1", 134, 138],
  ["schirmmuetze", "fuss0", 135, 140],
  ["schirmmuetze", "fuss1", 136, 140],
]);
ruhig("p104haken", [
  ["vollbart", "ganz", 58, 63],
]);
ruhig("p104nachsehen", [
  ["dutt", "reicht1", 0, 19],
  ["dutt", "reicht1", 32, 46],
  ["dutt", "reicht1", 59, 72],
  ["dutt", "reicht1", 84, 96],
  ["dutt", "reicht1", 107, 119],
  ["dutt", "reicht1", 130, 141],
  ["dutt", "reicht1", 152, 165],
  ["dutt", "reicht1", 183, 193],
]);
ruhig("p104auto", [
  ["schnauzer", "reicht0", 27, 29],
  ["schnauzer", "reicht1", 30, 33],
  ["schnauzer", "reicht0", 34, 36],
  ["schnauzer", "reicht1", 38, 40],
  ["schnauzer", "reicht0", 55, 57],
  ["schnauzer", "reicht1", 58, 61],
  ["schnauzer", "reicht0", 62, 64],
  ["schnauzer", "reicht1", 66, 68],
  ["schnauzer", "reicht0", 83, 85],
  ["schnauzer", "reicht1", 86, 89],
  ["schnauzer", "reicht0", 90, 92],
  ["schnauzer", "reicht1", 94, 96],
  ["schnauzer", "reicht0", 111, 113],
  ["schnauzer", "reicht1", 114, 117],
  ["schnauzer", "reicht0", 118, 120],
  ["schnauzer", "reicht1", 122, 124],
  ["schnauzer", "reicht0", 139, 141],
  ["schnauzer", "reicht1", 142, 145],
  ["schnauzer", "reicht0", 146, 148],
  ["schnauzer", "reicht1", 150, 152],
  ["schnauzer", "reicht1", 207, 214],
  ["schnauzer", "reicht0", 216, 261],
]);
