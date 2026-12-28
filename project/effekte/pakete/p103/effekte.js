/* Metaphern, Paket 103: Einmal erfassen, gemeinsam sammeln, fließen lassen (1030 bis 1039)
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


/* ---- 1030 Sechs Schalter, eine Geschichte ---- */
const p103schalter = (() => {
  const B = 910, G = 4.3, D = 410, S0 = 560, id = "p103a", X = i => S0 + i * D, TH = 556;
  const AB = 62, takt = 7, ZIEL = X(6) - 150, START = X(0) - 150;
  /* Bilder der Geschichte: Haus, Blitz, Haus mit Loch; am Ende das Haus mit grünem Dach */
  const haus_ = (x, y, art) => bei(x, y, kiste(-28, -6, 56, 44, WEISS, 4) + (art === 2 ? form("M-40,-4L-14,-30L-6,-12L4,-26L10,-10L18,-20L40,-4Z", INK, 4) : art === 3 ? form("M-42,-4L0,-46L42,-4Z", GRUEN, 5) : form("M-40,-4L0,-42L40,-4Z", WEISS, 4)) + kiste(-9, 12, 18, 26, INK, 0) + (art === 2 ? strich("M-20,4l8,10l-6,8", 3) : ""));
  const blitz = (x, y) => bei(x, y, form("M8,-44L-24,4H-4L-12,42L24,-10H3L16,-44Z", INK, 3));
  const blase = (x, y, sx, u, n, breit, innen) => { if (u <= 0.02) return ""; const L = sx > 0 ? -70 : -breit + 70; return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(u * 100) / 100})">` + form(`M0,0L${sx * -8},-46H${r1(sx > 0 ? L : L)}V-172H${r1(L + breit)}V-46H${sx * 34}Z`, WEISS, 5) + innen(L) + "</g>"; };
  const geschichte = (x, y, u, zeit, sx = 1) => blase(x, y, sx, u, 3, 336, L => [0, 1, 2].map(i => { const k = weg(zeit, i * 6, 8); return k <= 0 ? "" : bei(L + 62 + i * 106, -108, i === 1 ? blitz(0, 0) : haus_(0, 0, i), ` scale(${r1((k + 0.18 * Math.sin(Math.PI * k)) * 100) / 100})`); }).join(""));
  const kabine = (i, R) => { const x = X(i); return kiste(x - D / 2, 210, D, TH - 210, WEISS, 5) + (i === 6 ? strich(`M${x - 60},300H${x + 150}M${x - 60},300V420M${x + 150},300V420`, 3) + strich(`M${x - D / 2 + 30},236V${TH}M${x + D / 2 - 30},236V${TH}`, 3) : kiste(x - D / 2 + 26, 232, D - 52, TH - 232, R, 4) + Array.from({ length: 7 }, (_, k) => kiste(x - D / 2 + 26, 232 + k * 30, D - 52, 30, WEISS, 3)).join("")) + kiste(x - D / 2, 150, D, 64, WEISS, 5) + ring(x, 182, 40, i === 6 ? INK : WEISS, 5) + `<text x="${x}" y="203" font-family="Space Mono" font-weight="700" font-size="58" text-anchor="middle" fill="${i === 6 ? WEISS : INK}">${i + 1}</text>`; };
  const G_ = f => MENSCH.gang(f, { von: START, bis: ZIEL, y: B, ab: AB, g: G, lauf: true, takt, schritt: 40 }), ENDE = AB + G_(0).dauer;
  return motiv(id, 262, (f, R) => {
    const lauf = G_(f), px = lauf.x, da = ENDE;
    const K = fahre(f, { x: 660, y: 524, z: 1.24 }, [AB - 10, 26, { x: 860, y: 540, z: 1.06 }]);
    if (f >= AB) K.x = Math.max(K.x, mische(K.x, px + 330, sanft((f - AB) / 26)));
    const E = fahre(f, { x: K.x, y: K.y, z: K.z }, [da - 8, 30, { x: X(6) - 20, y: 522, z: 1.24 }]);
    return kam(E, () => {
      let s = steg(-200, X(6) + 900, B - 66, B + 50, 0, 24);
      for (let i = -1; i < 8; i++) if (Math.abs(X(i) - E.x) < 1300) s += i < 0 || i > 6 ? kiste(X(i) - D / 2, 150, D, TH - 150, WEISS, 5) + kiste(X(i) - D / 2 + 24, 236, D - 48, TH - 262, R, 3) : kabine(i, R);
      // die am siebten Schalter: nickt und erzählt den Schluss
      const nick = f > da + 26 && f < da + 56 ? 11 * Math.pow(Math.sin(Math.PI * (f - da - 26) / 15), 2) : 0, red = weg(f, da + 56, 10), sx = X(6) + 60;
      s += stelle({ wer: "runde-brille", x: sx, y: TH + 150, g: G, blick: 318, ...MIENE.ruhig, mund: red > 0 && f % 12 < 6 && f < da + 84 ? "sprechen" : "laecheln", seh: [-0.5, 0], lid: MENSCH.lid(f, 7), kopf: { neig: nick }, arme: [greif([sx - 82, TH - 118], sanft((f - da - 52) / 9), { hand: "zeigen" }, { zu: [sx - 70, TH - 6] }), { zu: [sx + 66, TH - 6] }], beine: MENSCH.stand(sx, TH + 150, 318, G) }).svg;
      // nur Hände: sie schicken die Figur weiter
      for (let i = 0; i < 6; i++) { const t = i ? AB + (da - AB) * (X(i) - X(0)) / (ZIEL - START) - 6 : 44, u = sanft((f - t + 4) / 8), hx = X(i) + 40; s += unterarm([hx - 66 + 10 * u, TH + 12], [hx - 30 + 74 * u, TH - 14 - 34 * u], { g: G, hand: u > 0.5 ? "zeigen" : "locker" }); }
      // Theke
      s += kiste(-400, TH + 22, X(6) + 1500, B - 66 - TH - 22, WEISS, 5) + kiste(-400, TH, X(6) + 1500, 24, WEISS, 5);
      for (let i = 0; i < 7; i++) s += strich(`M${X(i) - D / 2},${TH + 24}V${B - 66}`, 3.5) + kiste(X(i) - D / 2 + 40, TH + 70, D - 80, B - 66 - TH - 116, i === 6 ? WEISS : R, 3.5);
      // die Figur
      const reden = (a, n) => f > a && f < a + n && f % 10 < 5 ? "lachen" : "sprechen", nah = f >= da;
      const zeigt = 10 * Math.sin(f / 4.2);
      let P = f < AB ? spiel(f, { wer: "dutt", x: START, y: B, g: G, blick: 72, saat: 2, ...MIENE.ruhig, arme: [{ winkel: [30, 70], hand: "offen" }, { winkel: [24, 60], hand: "offen" }] }, [[6, 7, { arme: [{ winkel: [62, 60], hand: "offen" }, { winkel: [40, 80], hand: "offen" }] }], [18, 7, { arme: [{ winkel: [128, 30], hand: "offen" }, { winkel: [110, 40], hand: "offen" }], ...MIENE.sorge }], [31, 8, { arme: [{ winkel: [40, 84], hand: "offen" }, { winkel: [40, 84], hand: "offen" }] }], [46, 8, { ...MIENE.ratlos, seh: [0.8, 0] }], [55, 6, { arme: [{}, {}], blick: 90, lehne: 6 }]])
        : !nah ? { wer: "dutt", ...lauf, g: G, augen: "punkt", brauen: "sorge", mund: reden(AB, 400), lid: 0 }
        : spiel(f, { wer: "dutt", x: ZIEL, y: B, g: G, blick: 90, saat: 2, augen: "punkt", brauen: "sorge", mund: "sprechen", arme: [{}, {}] }, [[da + 2, 8, { blick: 72, arme: [{ winkel: [70 , 50], hand: "offen" }, { winkel: [48, 80], hand: "offen" }] }], [da + 30, 8, { mund: "o", brauen: "hoch" }], [da + 58, 9, { ...MIENE.staunt, seh: [0.7, -0.6], arme: [{ winkel: [14, 20], hand: "offen" }, { winkel: [14, 20], hand: "offen" }] }], [da + 78, 10, { arme: anKopf(ZIEL, B, G, 72), mund: "froh", augen: "gross" }]]);
      if (f < 44 && f > 4) P.mund = f % 10 < 5 ? "lachen" : "sprechen";
      s += stelle(P).svg;
      // ihre Geschichte, an jedem Schalter wieder von vorn
      let u = 0, z = 0;
      if (f < 58) { u = weg(f, 4, 9) * (1 - weg(f, 50, 7)); z = (f - 8) * 0.55; }
      else if (!nah) { const q = (px - START) / D, k = Math.round(q), r = (px - X(k) + 150) / 24; if (k > 0) { u = weg(r, -7.5, 4) * (1 - weg(r, 6, 3)); z = (r + 5) * 4; } }
      else { u = weg(f, da + 3, 8) * (1 - weg(f, da + 46, 7)); z = (f - da - 6) * 0.9; }
      s += geschichte(P.x + (nah ? -10 : 30), B - 452 + (nah || f < AB ? 0 : 6 * Math.sin(f)), u, z, nah ? -1 : 1);
      s += blase(sx - 30, TH - 268, -1, red * (1 + 0.1 * Math.sin(Math.PI * red)), 1, 190, L => bei(L + 95, -106, haus_(0, 0, 3), ` scale(${r1((1.45 * weg(f, da + 62, 9) + 0.001) * 100) / 100})`));
      return s;
    });
  });
})();

/* ---- 1031 Ein Krug, sechs Gläser ---- */
const p103krug = (() => {
  const id = "p103k", AX = 960, AY = 660, HB = 760, D = 300, KIPP = 100, KN = 26, ZUG = 150, ZN = 52;
  /* zwei Regale: Je höher das Brett, desto weiter ragt der Krug zur Mitte. So fällt jeder Strahl frei am unteren vorbei ins Glas */
  const PL = [[-226, 452], [-242, 292], [-258, 132], [258, 132], [242, 292], [226, 452]], AB = [48, 30, 12, 21, 39, 57];
  const regal = q => bei(0, 0, strich("M-372,0V-476", 26) + strich("M-372,-4V-472", 15, WEISS) + form("M-420,0Q-410,-22 -386,-24H-358Q-334,-22 -324,0Z", INK, 4) + [[452, -178], [292, -194], [132, -210]].map(([h, x]) => strich(`M-366,${-h + 78}Q-352,${-h + 22} -300,${-h + 10}`, 9) + kiste(-386, -h, x + 386, 16, INK, 3)).join(""), ` scale(${q} 1)`);
  /* Krug, Boden bei 0, Ausguss rechts; k Größe */
  const krug = (k, fill, mehr = "") => bei(0, 0, strich("M-52,-118C-108,-128 -112,-38 -54,-40", 20) + strich("M-52,-118C-108,-128 -112,-38 -54,-40", 20 - 10 / Math.max(k, 0.8), WEISS) + form("M-58,0L-46,-96L-56,-150H44L84,-160L52,-104L58,0Z", fill, 5) + strich("M-56,-150Q0,-132 44,-150", 4) + mehr, ` scale(${k})`);
  const SPITZE = [80, -156];
  const kippe = (x, y, k, seite, w) => { const a = w * Math.PI / 180, px = 58, dx = (SPITZE[0] - px) * k, dy = SPITZE[1] * k; return [x + seite * (px * k + dx * Math.cos(a) - dy * Math.sin(a)), y + dx * Math.sin(a) + dy * Math.cos(a)]; };
  /* Strahl: verlässt die Lippe waagerecht, fällt dann, wird dabei schmaler; gefüllt wie das Wasser in den Gefäßen */
  const strahl = (a, b, br, t0, t1, R) => { const n = 14, l = [], r = []; for (let i = 0; i <= n; i++) { const t = mische(t0, t1, i / n), v = Math.min(1, t * 2.6), x = mische(a[0], b[0], v * (2 - v)), y = mische(a[1], b[1], t * t * 0.75 + t * 0.25), h = br * mische(0.62, 0.42, Math.sqrt(t)) * (t0 > 0 ? Math.min(1, 0.12 + i / 5) : 1); l.push([x - h, y]); r.push([x + h, y]); } const d = kurve(l) + "L" + kurve(r.reverse()).slice(1) + "Z"; return form(d, WEISS, 4) + form(d, R, 4); };
  const glas = (x, b, h, voll, R, welle = 0, svg = "") => bei(x, 0, form(`M${-b / 2},${-h}L${-b * 0.4},0H${b * 0.4}L${b / 2},${-h}`, WEISS, 5) + (voll > 0.02 ? form(`M${r1(-b * (0.4 + 0.1 * voll))},${r1(-h * voll * 0.92 + welle)}Q0,${r1(-h * voll * 0.92 - welle * 2)} ${r1(b * (0.4 + 0.1 * voll))},${r1(-h * voll * 0.92 + welle)}L${b * 0.4},0H${-b * 0.4}Z`, R, 3.5) : "") + svg);
  const mAlt = mime(["ruhig", { da: 1, by: -0.6 }], [[12, 8, ["staunt", { by: -1 }]], [40, 8, ["angst", { bx: -0.6, by: -0.8 }]], [50, 5, { bx: 0.7 }], [62, 8, "kneift"]], 3);
  const mNeu = mime(["froh", { da: 1 }], [[KIPP + 28, 6, { bx: 0.8, by: 0.2 }], [ZUG - 4, 8, ["selig", {}]], [ZUG + ZN + 8, 8, ["froh", { bx: -0.9, by: 0.1 }]]], 6);
  return motiv(id, 262, (f, R) => {
    const th = Math.PI * raumbahn(f, [[KIPP, 0], [KIPP + 9, 0.3], [KIPP + KN - 7, 0.92], [KIPP + KN, 1]]) - 0.1 * feder(f - KIPP - KN, 1, 0.8, 5), c = Math.cos(th), si = Math.abs(Math.sin(th)), oben = c > 0;
    const K = fahre(f, { x: 960, y: 520, z: 1 }, [16, 44, { y: 430, z: 1.3 }], [KIPP - 14, 18, { y: 540, z: 0.98 }], [KIPP + 34, 24, { y: 500, z: 1.08 }]);
    return kam(K, () => {
      let s = "", hint = "", vorn = "";
      const fuss = [-1, 1].map(q => form(`M${AX + q * 850 - 30},${AY - 40}h60V980h50v34h-160v-34h50Z`, INK, 5)).join("") + strich(`M${AX - 850},${AY}H${AX + 850}`, 20) + strich(`M${AX - 850},${AY}H${AX + 850}`, 9, WEISS);
      const ansA = AY - D / 2 * 0, ue = klemme((f - 40) / 14) * (1 - klemme((f - KIPP + 4) / 8));
      // Seite A: sechs Krüge, ein Glas
      if (th < 1.2) {
        const rand = -118; let a = "";
        a += regal(1) + regal(-1);
        const voll = klemme((f - AB[0] - 12) / 26), str = [];
        PL.forEach(([x, h], i) => {
          const q = x < 0 ? 1 : -1, zu = klemme((f - KIPP + 12) / 8), w = 74 * sanft((f - AB[i]) / 12) * (1 - sanft((f - KIPP + 10) / 8)), t1 = klemme((f - AB[i] - 9) / 7), t0 = klemme((f - KIPP + 19) / 7), sp = kippe(x, -h, 1, q, w);
          if (t1 > 0 && t0 < 1) str.push(strahl(sp, [sp[0] + q * 7, -118 * Math.max(0.06, 0.92 * voll) + 2], 17, t0, t1, R));
          a += bei(x + q * 58, -h, bei(-58, 0, krug(1, WEISS)), ` scale(${q} 1) rotate(${r1(w)})`);
        });
        const schwall = ue > 0 ? form(`M-70,${rand - 4}Q0,${rand - 34 - 5 * Math.sin(f)} 70,${rand - 4}C92,-70 84,-30 ${r1(80 + 150 * ue)},-6L${r1(80 + 150 * ue)},2H${r1(-80 - 150 * ue)}V-6C-84,-30 -92,-70 -70,${rand - 4}Z`, R, 4) : "";
        a += schwall + glas(0, 128, 118, voll, R, voll < 1 ? 3 * Math.sin(f * 1.1) : 0) + str.join("") + gesicht(0, -66, 0.66, mAlt(f), { w: 4 });
        if (ue > 0) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const t = ganz(f + i * 7, 21) / 21; if (f > 52) a += bei(q * (120 + 44 * i), 26 + 300 * t * t, form("M0,-20C14,2 12,18 0,18C-12,18 -14,2 0,-20Z", WEISS, 4)); }
        vorn += bei(AX, AY, a, ` scale(1 ${Math.max(c, 0.02).toFixed(3)})`);
      } else if (f < KIPP + 46) {
        // was oben stand, fällt herunter
        const n = f - KIPP - 9; vorn += [-1, 1].map(q => bei(AX + q * 7 * n, AY + 6 * n + 1.6 * n * n, regal(-q), ` rotate(${r1(q * 3.2 * n)}) scale(1 -1)`)).join(""); PL.forEach(([x, h], i) => { const t = Math.max(0, n - i * 0.7); vorn += bei(AX + x + (i - 2.5) * 9 * t, AY + h * 0.4 + 6 * t + 1.7 * t * t, krug(0.95, WEISS), dreh((i % 2 ? 1 : -1) * 9 * t)); });
        vorn += bei(AX + 2 * n, AY + 40 + 4 * n + 1.6 * n * n, glas(0, 128, 118, 0, R) + gesicht(0, -66, 0.66, { ...mAlt(80), auf: 1.1, mo: 0.7, mb: 12 }, { w: 4 }), dreh(7 * n));
      }
      // Seite B: ein Krug, sechs Gläser
      if (!oben) {
        /* Die Gläser stehen Rand an Rand, der Ausguss wandert von der ersten Öffnung bis zur letzten: Nichts geht daneben */
        const GB = 106, u = fahrt(f, ZUG, ZN, 0.12), auf = sanft((f - ZUG + 14) / 12) * (1 - sanft((f - ZUG - ZN) / 11)), w = 66 * auf, a0 = -2.5 * GB - 26, a1 = 2.5 * GB + 22, vor = kippe(0, 0, 1.32, 1, 66)[0], kx = mische(mische(-560, a0 - vor, auf), mische(500, a1 - vor, auf), u), ky = -212 * auf, sp = kippe(kx, ky, 1.32, 1, w); let b = "", spiegel = 0;
        for (let i = 0; i < 6; i++) { const x = (i - 2.5) * GB, v = klemme((sp[0] + 6 - (x - 45)) / 82) * (f > ZUG - 4 ? 1 : 0); if (v > 0) spiegel = v; b += glas(x, 102, 124, 0.86 * v, R, v > 0 && v < 1 ? 3 * Math.sin(f) : 0); }
        const an = klemme((f - ZUG + 3) / 5), ab = klemme((f - ZUG - ZN + 5) / 5);
        if (an > 0 && ab < 1) b += strahl(sp, [sp[0] + 7, -124 * Math.max(0.08, 0.79 * spiegel) + 2], 19, ab, an, R);
        b += bei(kx + 58 * 1.32, ky, bei(-58 * 1.32, 0, krug(1.32, GRUEN, bei(-2, -84, gesicht(0, 0, 0.72, mNeu(f), { w: 4, mund: 36 }), dreh(-w * 0.55)))), dreh(w));
        hint += bei(AX, AY - 24, b, ` scale(1 ${Math.max(-c, 0.02).toFixed(3)})`);
      }
      const h2 = D / 2 * si, t = 28 * Math.abs(c) + 0.1;
      s += fuss + hint;
      s += oben ? kiste(AX - HB, AY - h2, 2 * HB, 2 * h2 + 0.1, WEISS, 5) + kiste(AX - HB, AY + h2, 2 * HB, t, INK, 5) : kiste(AX - HB, AY - h2, 2 * HB, 2 * h2 + 0.1, WEISS, 5) + kiste(AX - HB, AY - h2 - t, 2 * HB, t, INK, 5);
      return s + vorn;
    });
  });
})();

/* ---- 1032 Münze bleibt in der Hand ---- */
const p103muenze = (() => {
  const id = "p103m", GX = 640, OB = 430, UN = 930, WURF = [18, 92, 134, 164, 186], OFFEN = [40, 108, 147, 174, 197], LIEGT = [[-120, 0], [20, 2], [128, -4], [-52, -62], [78, -66]];
  const muenze = (x, y, r, fill, w = 0, sx = 1) => bei(x, y, ring(0, 0, r, fill, 5.5) + ring(0, 0, r * 0.68, "none", 3) + strich(`M${r1(-r * 0.24)},${r1(-r * 0.3)}H${r1(r * 0.24)}M${r1(-r * 0.24)},0H${r1(r * 0.24)}M${r1(-r * 0.24)},${r1(r * 0.3)}H${r1(r * 0.24)}`, 5), dreh(w) + ` scale(${r1(sx)} 1)`);
  const mine = mime(["ruhig", { da: 1, bx: 0.3, by: -0.9 }], [[26, 5, ["selig", {}]], [44, 6, ["staunt", { bx: 0.9, by: -0.6 }]], [94, 5, { bx: 0.2, by: -1 }], [112, 5, ["skeptisch", { bx: 1, by: -0.6 }]], [138, 6, ["staunt", { bx: 0.6, by: -0.9 }]], [204, 9, ["lacht", {}]]], 4);
  return motiv(id, 262, (f, R) => {
    const K = fahre(f, { x: 880, y: 400, z: 1.25 }, [58, 34, { x: 930, y: 560, z: 1.02 }]);
    // u: 0 hält die Münze über den Schlitz, 1 offene Hand; dazwischen eine Faust
    let u = 0; WURF.forEach((t, i) => { const h = OFFEN[i], zu = i < 4 ? WURF[i + 1] - [0, 20, 13, 9, 7][i + 1] : 999, n = i ? 7 : 12; u = Math.max(u, sanft((f - t - 5) / (h - t - 3)) * (1 - sanft((f - zu) / (i < 4 ? WURF[i + 1] - zu - 2 : 9)))); });
    const letzt = WURF.filter(t => f >= t).length, haelt = WURF.every((t, i) => f < t || f >= OFFEN[i]);
    const haltung = u < 0.5 ? handMischen("greift", "faust", sanft(u / 0.5)) : handMischen("faust", "flach", sanft((u - 0.5) / 0.5)), nick = WURF.reduce((a, t) => a + (f > t - 5 && f < t + 6 ? Math.sin(Math.PI * (f - t + 5) / 11) : 0), 0);
    const h = handZeichnen({ haltung, ansicht: [0, mische(-90, 0, sanft(u)), 0], an: "gelenk", x: mische(788, 1330, u), y: mische(70, 640, u) + 16 * nick - 60 * Math.sin(Math.PI * u), g: 0.72, dreh: mische(-118, -38, u), arm: 1700, strich: 6.5, vor: ["daumen"] });
    if (globalThis.zeig) console.log(f, h.p.zeigefinger, h.p.daumen); const spitze = [(h.p.zeigefinger[0] + h.p.daumen[0]) / 2, (h.p.zeigefinger[1] + h.p.daumen[1]) / 2], teller = [h.p.mitte[0] - 4, h.p.mitte[1] + 6];
    return kam(K, () => {
      let s = steg(260, 1640, 890, 970, 90, 28);
      // Glas mit Deckel; die Münze fällt durch den Schlitz
      s += form(`M${GX - 230},${OB}V${UN - 40}Q${GX - 230},${UN} ${GX - 190},${UN}H${GX + 190}Q${GX + 230},${UN} ${GX + 230},${UN - 40}V${OB}Z`, WEISS, 6);
      const S = [GX, OB - 74]; let innen = "", ueber = "";
      WURF.forEach((t, i) => { const n = f - t; if (n < 0) return; const [lx, ly] = LIEGT[i], z = [GX + lx, UN - 58 + ly], start = [GX, 296], tt = n / 11; if (tt < 1) { const p = [mische(start[0], tt < 0.35 ? GX : z[0], tt < 0.35 ? tt / 0.35 : (tt - 0.35) / 0.65), mische(start[1], z[1], tt * tt)]; if (tt < 0.35) p[0] = mische(start[0], GX, tt / 0.35); else p[0] = mische(GX, z[0], (tt - 0.35) / 0.65); innen += muenze(p[0], p[1], 48, GRUEN, 200 * tt, Math.max(0.2, Math.abs(Math.cos(tt * 5)))); } else innen += muenze(z[0], z[1] - 14 * Math.abs(feder(n - 11, 1, 0.7, 4)), 48, f >= OFFEN[i] - 3 ? WEISS : GRUEN, 20 * i - 30); });
      s += innen + ueber;
      s += gesicht(GX, 610, 1.75, mine(f), { w: 6.5, mund: 46 });
      s += strich(`M${GX - 196},${OB + 60}V${UN - 230}M${GX - 170},${OB + 60}V${OB + 150}`, 5);
      s += kiste(GX - 250, OB - 40, 500, 56, INK, 5) + kiste(GX - 90, OB - 62, 180, 26, INK, 5) + strich(`M${GX - 62},${OB - 50}H${GX + 62}`, 6, WEISS);
      WURF.forEach(t => { s += schlag(f - t - 10, GX, OB - 70, 100, 7, -Math.PI, 0, 30); });
      // Hand; in der Faust ist nichts zu sehen, offen liegt die Münze darin
      s += h.ganz; const da = u > 0.62 ? 1 : u < 0.4 && haelt ? 1 : 0;
      if (da && u > 0.62) s += muenze(teller[0], teller[1], 50, GRUEN, -20) + schlag(f - OFFEN[Math.max(letzt - 1, 0)] - 1, teller[0], teller[1], 74, 9, 0, PI2, 26);
      else if (da) s += muenze(spitze[0] - 14, spitze[1] + 26, 48, GRUEN, 10) + h.vorn;
      return s;
    });
  });
})();

/* ---- 1033 Gewebter Radweg ---- */
const p103radweg = (() => {
  const id = "p103r", LANG = 640, B = 62, WER = [["schirmmuetze", [-112, 0, -6], 62], ["pferdeschwanz", [112, 0, -6], 298], ["vollbart", [4, 0, 104], 0]], AB = [10, 24, 38], ROLL = 82, RN = 84;
  /* Mittellinie: über den Korbrand nach vorn, dann in einem Schwung über den Boden */
  const mitte = s => { const t = klemme((s - 40) / (LANG - 40)); return s < 70 ? [0, 78 * (1 - Math.pow(s / 70, 2)), -40 - 62 * Math.sin(s / 70 * Math.PI / 2)] : [74 * Math.sin((s - 70) / 142) * Math.min((s - 70) / 160, 1), 0, -102 - (s - 70) * 0.94]; };
  const quer = (s, q) => { const a = mitte(Math.max(s - 3, 0)), b = mitte(s + 3), dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, m = mitte(s); return [m[0] - dz / l * q, m[1], m[2] + dx / l * q]; };
  return motiv(id, 262, (f, R) => {
    const ort = raumbahn(f, [[0, [-50, 176, -340]], [60, [-10, 168, -312]], [98, [20, 190, -470]], [178, [50, 350, -720]], [262, [50, 356, -726]]]), ziel = raumbahn(f, [[0, [0, 58, 0]], [60, [0, 58, 0]], [100, [0, 40, -50]], [178, [8, 0, -196]], [262, [8, 0, -196]]]);
    const K = auge(blicke(ort, ziel), { F: 1300, mass: 2.6 }), w = new Welt(), P = p => K.p(p);
    let s = "";
    // Wiese: Grasbüschel
    s += Array.from({ length: 46 }, (_, i) => { const x = (zufall(i) - 0.5) * 1500, z = -820 + zufall(i + 50) * 1500; if (Math.abs(x) < 170 && z < 160) return ""; if (K.tief([x, 0, z]) < 60) return ""; return [[-5, 9], [0, 14], [6, 8]].map(([d, h]) => K.linie([[x + d * 0.4, 0, z], [x + d, h, z]], 3.5)).join(""); }).join("");
    [[-420, 250, 1.1], [360, 330, 1.3], [520, -60, 1], [-540, -190, 1.2]].forEach(([x, z, m], i) => w.ding([x, 0, z], K2 => {
      // Laubbaum: gebogener Stamm, Krone als eine weiche Wolkenlinie, innen zwei Laubbögen
      const q = K2.p([x, 0, z]), o = K2.p([x, 100 * m, z]); if (q[2] <= 0) return ""; const e = Math.hypot(o[0] - q[0], o[1] - q[1]) / 100, wi = Math.atan2(o[0] - q[0], q[1] - o[1]) * 180 / Math.PI, d = K2.w(q[2], 5) / e, sp = i % 2 ? -1 : 1;
      return `<g transform="translate(${r1(q[0])} ${r1(q[1])}) rotate(${r1(wi)}) scale(${(e * sp).toFixed(3)} ${e.toFixed(3)})">` + form("M-9,0Q-4,-30 -7,-66H8Q5,-32 12,0Q1,5 -9,0Z", INK, d) + form("M-34,-52C-62,-52 -66,-88 -44,-96C-52,-126 -22,-144 -4,-130C14,-150 46,-136 42,-108C66,-100 62,-62 38,-58C24,-44 8,-46 0,-54C-10,-44 -26,-44 -34,-52Z", WEISS, d) + strich("M-30,-78C-22,-70 -12,-70 -6,-78M14,-100C22,-92 32,-94 36,-102", d * 0.7) + "</g>";
    }));
    const rumpel = klemme((f - 54) / 10) * (1 - klemme((f - ROLL - 40) / 20)), wx = 4 * Math.sin(f * 1.7) * rumpel, wh = 1 + 0.06 * Math.sin(f * 2.1) * rumpel;
    // der Korb mit Geflecht
    const n = 40, kr = r => Array.from({ length: n }, (_, i) => [wx + r * Math.cos(i * PI2 / n), r * Math.sin(i * PI2 / n)]), H1 = 74 * wh, RK = 39, bauch = u => RK + 19 * Math.sin(u * 1.75);
    // eine glatte Wand, darauf waagerechte Ruten, die sich abwechselnd vor und hinter die Staken legen, oben ein gewulsteter Rand
    w.ding([wx, H1 / 2, 0], K2 => {
      const punkte = (u, von, bis, t = 24) => Array.from({ length: t + 1 }, (_, i) => { const a = von + (bis - von) * i / t; return K2.p([wx + bauch(u) * Math.cos(a), H1 * u, bauch(u) * Math.sin(a)]); });
      const zu = Math.atan2(K2.ort[2], K2.ort[0] - wx), l = zu - Math.PI / 2, re = zu + Math.PI / 2, seite = a => Array.from({ length: 9 }, (_, i) => K2.p([wx + bauch(i / 8) * Math.cos(a), H1 * i / 8, bauch(i / 8) * Math.sin(a)]));
      const br = K2.w(K2.p([wx, 0, 0])[2], 5), ob = punkte(1, 0, PI2, 40), li = seite(l), rr = seite(re);
      let g = `<path d="${kurve([...li.slice().reverse(), ...punkte(0, l, re), ...rr])}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(br)}" stroke-linejoin="round" stroke-linecap="round"/>`, d = "";
      const S = 11, R_ = 5; for (let j = 0; j < R_; j++) for (let i = 0; i < S; i++) { if ((i + j) % 2) continue; const a = l + (re - l) * i / S, b = l + (re - l) * (i + 1) / S, u = (j + 0.5) / R_, h = 0.082; const o = [], m = []; for (let k = 0; k <= 8; k++) { const t = k / 8, au = h * Math.sqrt(Math.max(0.12, Math.sin(Math.PI * t))), x = a + (b - a) * t; o.push(punkte(Math.min(u + au, 0.99), x, x, 1)[0]); m.push(punkte(Math.max(u - au, 0.01), x, x, 1)[0]); } d += kurve(o) + kurve(m); }
      g += strich(d, r1(br * 0.62));
      return g + `<path d="${zieh(ob)}Z" fill="${INK}" stroke="${INK}" stroke-width="${r1(br * 3.4)}" stroke-linejoin="round"/><path d="${zieh(ob)}Z" fill="${INK}" stroke="${WEISS}" stroke-width="${r1(br * 1.5)}" stroke-linejoin="round"/>`;
    });
    // der Weg rollt heraus: Bänder kreuzweise, am Ende die Rolle
    const lang = LANG * raumbahn(f, [[ROLL, 0], [ROLL + 14, 0.13], [ROLL + RN - 16, 0.93], [ROLL + RN, 1]], true), rest = 1 - lang / LANG;
    const weg_ = () => {
      if (lang < 6) return ""; const N = Math.max(2, Math.ceil(lang / 12)), S = Array.from({ length: N + 1 }, (_, i) => lang * i / N), rand = q => S.map(t => P(quer(t, q)));
      let g = `<polygon points="${ecken([...rand(-B), ...rand(B).reverse()])}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(K.w(P(mitte(lang))[2], 5.5))}" stroke-linejoin="round"/>`, d = "", fl = "";
      const Z = 5, st = 2 * B / Z; for (let i = 0; i * st < lang; i++) for (let j = 0; j < Z; j++) { const a = i * st, e = Math.min(a + st, lang), q = -B + j * st, laengs = (i + j) % 2; const we = 0.13 * st, rand2 = (fix, von, bis, quer_, sg) => kurve(Array.from({ length: 5 }, (_, k) => { const t = k / 4, v = von + (bis - von) * t, u = fix + sg * we * (Math.sin(Math.PI * t) - 0.75); return P(quer_ ? quer(klemme(u, 0, lang), v) : quer(v, u)); }));
        /* jedes Band wölbt sich über das kreuzende: in der Mitte breit, an den Enden schmaler */
        if (laengs) { const A = rand2(q, a, e, false, -1), B2 = rand2(q + st, e, a, false, 1); fl += `<path d="${A}L${B2.slice(1)}Z" fill="${R}"/>`; d += A + B2; } else d += rand2(a, q, q + st, true, -1) + (a + st <= lang ? rand2(a + st, q, q + st, true, 1) : ""); }
      g += fl + strich(d, r1(K.w(P(mitte(lang))[2], 3)));
      // Fahrrad im Gewebe
      const C = 292, rad = (x, y) => P(quer(C - y, -x)), dick = 8.5 * P(mitte(C))[2]; if (lang > C - 40) {
        const kreis = (cx, cy, r) => zug(Array.from({ length: 25 }, (_, i) => [cx + r * Math.cos(i * PI2 / 24), cy + r * Math.sin(i * PI2 / 24)])), zug = l => { const o = l.filter(q => C - q[1] < lang); return o.length > 1 ? zieh(o.map(q => rad(...q))) : ""; };
        const dd = kreis(-31, -20, 21) + kreis(31, -20, 21) + zug([[-31, -20], [-13, 18], [20, 18], [-2, -20], [-31, -20]]) + zug([[-2, -20], [-17, 28]]) + zug([[-26, 28], [-8, 28]]) + zug([[31, -20], [17, 32], [31, 34]]);
        g += strich(dd, dick + 9) + strich(dd, dick, GRUEN);
      }
      if (rest > 0.004) { const r = 5 + 23 * Math.sqrt(rest), a = quer(lang, -B - 3), b = quer(lang, B + 3), o = p => [p[0], p[1] + 2 * r, p[2]]; const A = P(a), A2 = P(o(a)), C2 = P(b), D2 = P(o(b)), br = K.w(A[2], 5); g += `<polygon points="${ecken([A, A2, D2, C2])}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(br)}" stroke-linejoin="round"/>` + strich([1, 2, 3, 4].map(i => zieh([punkt(A, C2, i / 5), punkt(A2, D2, i / 5)])).join("") + [0.25, 0.5, 0.75].map((v, i) => { const y = ganz(v + lang / 60, 1); return zieh([punkt(A, A2, y), punkt(C2, D2, y)]); }).join(""), br * 0.6); for (const [u, v, q] of [[A, A2, -1], [C2, D2, 1]]) { const m = punkt(u, v, 0.5), h = Math.hypot(v[0] - u[0], v[1] - u[1]) / 2; g += `<ellipse cx="${r1(m[0])}" cy="${r1(m[1])}" rx="${r1(h * 0.42)}" ry="${r1(h)}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(br)}"/><ellipse cx="${r1(m[0])}" cy="${r1(m[1])}" rx="${r1(h * 0.2)}" ry="${r1(h * 0.5)}" fill="${INK}"/>`; } }
      return g;
    };
    // die drei mit ihren Fäden
    const freu = sanft((f - ROLL - RN - 4) / 12); let faeden = "";
    WER.forEach(([wer, o, bl], i) => {
      const n = f - AB[i], zi = [-o[0], 0, -o[2]], l = Math.hypot(...zi), v = zi.map(q => q / l), hoch = sanft((n + 8) / 8) * (1 - sanft((n - 8) / 12)), si = [v[2], 0, -v[0]];
      const jub = freu * (0.5 + 0.5 * Math.sin((f - i * 5) / 5) * klemme((236 - f) / 14)) , vor = 27 + 5 * hoch, h = 45 + 12 * hoch + 9 * freu + 6 * jub, H_ = [o[0] + v[0] * vor + si[0] * 6, h, o[2] + v[2] * vor + si[2] * 6];
      const andere = sanft((f - 62) / 8) * (1 - sanft((f - ROLL - 60) / 12));
      w.person(o, { wer, blick: bl, lid: MENSCH.lid(f, i + 3), ...(f > ROLL + 4 && f < ROLL + 60 ? MIENE.staunt : f >= ROLL + 60 ? MIENE.froh : MIENE.ruhig), kopf: { neig: 10 * (1 - freu) }, lehne: -5 * andere, arme: i === 1 ? [{}, { zu: H_, hand: "faust", lage: "vorn" }] : [{ zu: H_, hand: "faust", lage: "vorn" }, {}] });
      // Faden: hängt erst aus der Hand, fliegt dann in den Korb und bleibt darin
      const t = klemme(n / 13), E = [mische(H_[0], wx * 0.6 + v[0] * -14, t), mische(H_[1] - 44, 76, t) + 46 * Math.sin(Math.PI * t), mische(H_[2], v[2] * -14, t)], zug = klemme((f - ROLL) / 10) * (1 - 0.4 * klemme((f - ROLL - RN) / 12)), hang = mische(26, 3, zug) * t + 3 * Math.sin(f * 1.5) * zug * (1 - klemme((f - ROLL - RN) / 8)), pk = [];
      for (let k = 0; k <= 12; k++) { const u = k / 12; pk.push(plus3(H_, E, u, -hang * 4 * u * (1 - u))); }
      if (n < 0) { pk.length = 0; for (let k = 0; k <= 10; k++) pk.push([H_[0] + 4 * Math.sin(k * 0.9 + f / 6) * k / 10, H_[1] - 4.4 * k, H_[2]]); }
      w.ding([mische(H_[0], 0, 0.3), 78, i === 2 ? 60 : H_[2] - 8], K2 => K2.linie(pk, 9) + K2.linie(pk, 3.4, WEISS));
    });
    const vorne = w; s += vorne.malen(K) + faeden + weg_();
    return s;
  });
  function plus3(a, b, u, y) { return [mische(a[0], b[0], u), mische(a[1], b[1], u) + y, mische(a[2], b[2], u)]; }
})();

/* ---- 1034 Straßen aus Schritten ---- */
const p103strassen = (() => {
  const id = "p103b", X1 = 520, Z0 = 0, Z1 = 620, m = RAUM.mix;
  /* Wege in der Ebene [x, z]: drei werden gegangen, die übrigen waren schon andere, sie erscheinen beim Aufsteigen */
  const WEGE = [
    { p: [[-560, 150], [-150, 150], [560, 150]], ab: 4, v: 6, wer: "afro", b: 26 }, { p: [[560, 420], [120, 420], [-560, 420]], ab: 44, v: 7.2, wer: "schirmmuetze", b: 26 }, { p: [[-150, -40], [-150, 150], [120, 420], [120, 680]], ab: 74, v: 6.6, wer: "dutt", b: 26, gruen: true },
    { p: [[330, -40], [330, 680]], ab: 150, v: 26, b: 18 }, { p: [[-360, 680], [-360, -40]], ab: 156, v: 26, b: 18 }, { p: [[-560, 285], [-360, 285], [-15, 285]], ab: 164, v: 22, b: 14 }, { p: [[330, 285], [560, 285]], ab: 170, v: 14, b: 14 }, { p: [[-150, 560], [120, 560], [330, 560]], ab: 172, v: 18, b: 14 }, { p: [[-150, 420], [-150, 680]], ab: 168, v: 14, b: 14 }, { p: [[120, 150], [120, -40]], ab: 176, v: 12, b: 14 }, { p: [[-360, 530], [-560, 530]], ab: 176, v: 12, b: 14 }];
  const laenge = p => p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), ort = (p, s) => { const L = laenge(p); let i = 0; while (i < L.length - 1 && s > L[i]) s -= L[i++]; const u = klemme(s / L[i]); return [mische(p[i][0], p[i + 1][0], u), mische(p[i][1], p[i + 1][1], u), Math.atan2(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), i]; };
  const HAEUSER = [[-470, 60], [-255, 60], [10, 60], [225, 60], [440, 60], [-470, 220], [-255, 220], [225, 235], [440, 218], [-470, 352], [-255, 352], [225, 352], [440, 352], [-470, 480], [-255, 490], [0, 490], [225, 490], [440, 490], [-255, 610], [0, 625], [225, 620], [440, 610], [-470, 600]];
  return motiv(id, 252, (f, R) => {
    const hoch = raumbahn(f, [[0, 0], [120, 0.06], [186, 1], [252, 1]]), wk = mische(26, 74, hoch), dr = mische(-16, 0, hoch), ab_ = raumbahn(f, [[0, 400], [60, 470], [120, 560], [188, 985], [252, 975]]), z = raumbahn(f, [[0, [-400, 40, 160]], [60, [-250, 40, 190]], [120, [-20, 30, 250]], [188, [0, 0, 300]], [252, [0, 0, 300]]]), c = Math.cos(wk * Math.PI / 180);
    const K = auge({ ort: [z[0] - Math.sin(dr * Math.PI / 180) * c * ab_, z[1] + Math.sin(wk * Math.PI / 180) * ab_, z[2] - Math.cos(dr * Math.PI / 180) * c * ab_], dreh: dr, neig: -wk }, { F: 1300, mass: 2 });
    const w = new Welt(), Q = (x, zz) => [x, 0, zz], poly = (p, fuell, b) => { const P = p.map(q => K.p(Q(...q))); return `<polygon points="${ecken(P)}" fill="${fuell}" stroke="${INK}" stroke-width="${b}" stroke-linejoin="round"/>`; };
    let s = "";
    // das Blatt mit einer eingerollten Ecke, darauf die Straßen: erst alle Ränder, dann alle Flächen, so öffnen sich die Kreuzungen von selbst
    const T = 9; s += `<polygon points="${ecken([[-X1 - 40, Z0 - 20], [X1 + 40, Z0 - 20], [X1 + 40, Z0 - 20], [-X1 - 40, Z0 - 20]].map((q, i) => K.p([q[0], i > 1 ? -T : 0, q[1]])))}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + poly([[-X1 - 40, Z0 - 20], [X1 + 40, Z0 - 20], [X1 + 40, Z1 + 40], [-X1 - 40, Z1 + 40]], WEISS, 5);
    s += strich([1, 2].map(i => { const x = -X1 - 40 + (2 * X1 + 80) * i / 3; return zieh([K.p(Q(x, Z0 - 20)), K.p(Q(x, Z1 + 40))]); }).join("") + zieh([K.p(Q(-X1 - 40, 310)), K.p(Q(X1 + 40, 310))]), 2.2);
    const rahmen = `M${ecken([[-X1 - 40, Z0 - 20], [X1 + 40, Z0 - 20], [X1 + 40, Z1 + 40], [-X1 - 40, Z1 + 40]].map(q => K.p(Q(...q)))).replace(/ /g, "L")}Z`;
    const streifen = (g, d) => { const L = laenge(g.p).reduce((a, b) => a + b, 0), sw = klemme((f - g.ab) * g.v, 0, L); if (sw < 2) return ""; let l = [], q = 0; const LL = laenge(g.p); l.push(g.p[0]); for (let i = 0; i < LL.length; i++) { if (sw > q + LL[i]) l.push(g.p[i + 1]); else { const o = ort(g.p, sw); l.push([o[0], o[1]]); break; } q += LL[i]; }
      const links = [], rechts = []; l.forEach((p, i) => { const a = l[Math.max(i - 1, 0)], b = l[Math.min(i + 1, l.length - 1)], e1 = i ? eins2(p, a) : eins2(b, p), e2 = i < l.length - 1 ? eins2(b, p) : e1, n = [-(e1[1] + e2[1]) / 2, (e1[0] + e2[0]) / 2], k = d / Math.max(n[0] * n[0] + n[1] * n[1], 0.4); links.push([p[0] + n[0] * k, p[1] + n[1] * k]); rechts.push([p[0] - n[0] * k, p[1] - n[1] * k]); }); return ecken([...links, ...rechts.reverse()].map(p => K.p(Q(...p)))); };
    const eins2 = (a, b) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [(a[0] - b[0]) / l, (a[1] - b[1]) / l]; };
    const px = K.p(Q(0, 310))[2], rand = 5 / px, ein = sanft((f - 206) / 14); let a = "", b = "", mitte = "", gr = "";
    for (const g of WEGE) { const A = streifen(g, g.b / 2 + rand); if (!A) continue; a += `<polygon points="${A}"/>`; b += `<polygon points="${streifen(g, g.b / 2)}" fill="${WEISS}"/>`; const L = laenge(g.p).reduce((x, y) => x + y, 0), sw = klemme((f - g.ab) * g.v, 0, L); if (g.b > 20 && !g.gruen) for (let q = 14; q + 12 < sw; q += 30) { const u = ort(g.p, q), v = ort(g.p, q + 12); mitte += zieh([K.p(Q(u[0], u[1])), K.p(Q(v[0], v[1]))]); }
      if (g.gruen) { if (ein > 0) { const gg = { ...g, ab: 204, v: L / 22 }; gr = `<polygon points="${streifen(gg, g.b / 2 - 1)}" fill="${GRUEN}"/>`; } if (ein < 1) for (let q = 14; q + 12 < sw; q += 30) { const u = ort(g.p, q), v = ort(g.p, q + 12); if (f < 204 || q / L > (f - 204) / 22) mitte += zieh([K.p(Q(u[0], u[1])), K.p(Q(v[0], v[1]))]); } } }
    s += klipp(id + "c", rahmen, a + b + strich(mitte, 3) + gr) + `<path d="${rahmen}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    // Häuser stehen auf, sobald die Karte zu lesen ist
    HAEUSER.forEach(([x, zz], i) => { const t = 182 + zufall(i) * 26, u = weg(f, t, 12) + feder(f - t - 12, 0.12, 0.8, 5); if (f <= t) return; const B = 32 + 12 * zufall(i + 9), h = (30 + 60 * zufall(i + 5)) * u, dunkel = i === 7 || i === 14 || i === 2; w.quader([x - B, x + B], [0, Math.max(h, 0.6)], [zz - B * 0.72, zz + B * 0.72], { w: 4, seite: { v: dunkel ? INK : R, l: dunkel ? INK : WEISS, r: dunkel ? INK : WEISS }, fuell: WEISS }); });
    // ein kleiner Park im Dreieck an der schrägen Straße
    [[-52, 352], [30, 210], [80, 250], [-100, 340], [60, 190], [90, 330]].forEach(([x, zz], i) => { const u = weg(f, 196 + 4 * i, 12); if (u > 0.02) { w.saeule([[x - 3, zz - 3], [x + 3, zz - 3], [x + 3, zz + 3], [x - 3, zz + 3]], 0, 14 * u, { w: 3 }).walze(x, zz, 22 * u, 14 * u, 48 * u, { r2: 8 * u, w: 4, n: 10 }); } });
    // wer gerade geht
    WEGE.slice(0, 3).forEach((g, i) => { const L = laenge(g.p).reduce((x, y) => x + y, 0), q = (f - g.ab) * g.v; if (q > L + 40 || q < -80 && i > 0) return; const n = 2 * Math.round(L / (g.v * 11) / 2), G = geht(f, { pfad: s => { const o = ort(g.p, s - 0.01), o2 = ort(g.p, s + 26), wi = (o[2] + (o2[2] - o[2]) * 0.5); return { ort: s < 0 ? [g.p[0][0] + s * Math.sin(o[2]), 0, g.p[0][1] + s * Math.cos(o[2])] : [o[0], 0, o[1]], vor: [Math.sin(wi), 0, Math.cos(wi)], hoch: [0, 1, 0] }; }, lang: L, ab: g.ab, takt: 34 / g.v, schritt: 34 }); if (G.da) return; w.person(G.ort, { ...G, wer: g.wer, lid: MENSCH.lid(f, i), mund: "froh", augen: "punkt" }); });
    return s + w.malen(K);
  });
})();

/* ---- 1035 Selbst gesägtes Puzzle ---- */
const p103puzzle = (() => {
  const id = "p103p", X0 = 440, X1 = 1480, Y0 = 170, Y1 = 910, MX = 960, MY = 580, T0 = -0.62;
  const buckel = (w, b) => 74 * b * Math.exp(-Math.pow((w - T0) / 0.34, 2));
  /* Umriss des letzten Teils: an jeder Seite anders gesägt; b 1 zu dick, 0 passt */
  const kern = (b = 0) => Array.from({ length: 121 }, (_, i) => { const w = -Math.PI + i * PI2 / 120; let r = 190 + 14 * Math.sin(2 * w + 1); if (w > 0.3 && w < 1.3) r += 15 * (Math.floor((w - 0.3) / 0.17) % 2 ? 1 : -1); if (w > 1.9 && w < 2.9) r += 13 * Math.sin((w - 1.9) * 19); if (w < -1.9 && w > -2.8) { const q = ganz((w + 2.8) / 0.225, 1); r += 22 * (q < 0.5 ? q : 1 - q) * 2 - 8; } r += buckel(w, b); return [MX + r * Math.cos(w) * 1.12, MY + r * Math.sin(w)]; }).slice(0, 120);
  const K0 = kern(0), linie = (a, b, art) => { const n = art === "eck" ? 9 : 40, o = [], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; for (let i = 0; i <= n; i++) { const t = i / n, h = i === 0 || i === n ? 0 : art === "zack" ? 22 * (ganz(t * 6, 1) < 0.5 ? 1 : -1) * (Math.abs(ganz(t * 12, 1) - 0.5) < 0.2 ? 1 : 0.2) : art === "welle" ? 24 * Math.sin(t * PI2 * 2) : 0; if (art === "eck") { const q = i % 2 ? 20 : -20; if (i === 0 || i === n) o.push([a[0] + dx * t, a[1] + dy * t]); else o.push([a[0] + dx * (t - 0.05) + nx * -q, a[1] + dy * (t - 0.05) + ny * -q], [a[0] + dx * (t - 0.05) + nx * q, a[1] + dy * (t - 0.05) + ny * q]); } else if (art === "knopf") { const w = (t - 0.5) / 0.2, k = Math.abs(w) < 1; o.push([a[0] + dx * (k ? 0.5 + 0.13 * Math.sin(w * Math.PI * 0.5) * (1 + 0.7 * Math.sin((w + 1) * Math.PI / 2)) : t) + nx * (k ? 58 * Math.cos(w * Math.PI / 2) : 0), a[1] + dy * (k ? 0.5 + 0.13 * Math.sin(w * Math.PI * 0.5) * (1 + 0.7 * Math.sin((w + 1) * Math.PI / 2)) : t) + ny * (k ? 58 * Math.cos(w * Math.PI / 2) : 0)]); } else o.push([a[0] + dx * t + nx * h, a[1] + dy * t + ny * h]); } return o; };
  const bog = (i, j) => { const o = []; for (let k = i; k !== j; k = (k + 1) % 120) o.push(K0[k]); o.push(K0[j]); return o; };
  const o_ = 30, r_ = 60, u_ = 90, l_ = 0, LO = linie(K0[o_], [900, Y0], "knopf"), LR = linie(K0[r_], [X1, 540], "welle"), LU = linie(K0[u_], [1010, Y1], "eck"), LL = linie(K0[l_], [X0, 620], "zack"), um = l => [...l].reverse();
  const TEILE = [[[X0, Y0], ...um(LO), ...um(bog(l_, o_)), ...LL], [[X1, Y0], ...um(LR), ...um(bog(o_, r_)), ...LO], [[X1, Y1], ...um(LU), ...um(bog(r_, u_)), ...LR], [[X0, Y1], ...um(LL), ...um(bog(u_, l_)), ...LU]];
  /* das Bild auf den Teilen: ein Haus mit Baum und Sonne */
  const bild = R => ring(1310, 300, 62, WEISS, 5) + strich(Array.from({ length: 10 }, (_, i) => { const w = i * PI2 / 10; return `M${r1(1310 + 80 * Math.cos(w))},${r1(300 + 80 * Math.sin(w))}L${r1(1310 + 106 * Math.cos(w))},${r1(300 + 106 * Math.sin(w))}`; }).join(""), 5) + form(`M${X0 - 20},800Q700,760 960,800T${X1 + 20},790V${Y1 + 20}H${X0 - 20}Z`, R, 4) + kiste(566, 640, 26, 180, INK, 0) + ring(579, 560, 98, WEISS, 5) + strich("M540,540q14,14 28,0M590,590q14,14 28,0M560,500q14,14 28,0", 4)
    + kiste(730, 470, 470, 350, WEISS, 6) + form("M680,480L965,235L1250,480Z", R, 6) + kiste(780, 540, 84, 84, WEISS, 5) + strich("M822,540V624M780,582H864", 4) + kiste(1068, 540, 84, 84, WEISS, 5) + strich("M1110,540V624M1068,582H1152", 4) + kiste(900, 590, 128, 230, GRUEN, 6) + ring(1004, 712, 7, INK, 0) + ring(965, 392, 32, WEISS, 5);
  const teil = (k, d, x, y, w, R, dick = 6) => bei(MX + x, MY + y, bei(-MX, -MY, klipp(id + "t" + k, d, ohne(200, 0, 1600, 1080, WEISS) + bild(R)) + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(dick * LW)}" stroke-linejoin="round"/>`), dreh(w));
  const D = TEILE.map(p => zieh(p) + "Z");
  /* Teil, Ankunft, woher, Drehung, Griffpunkt, Handrichtung */
  const PLAN = [[3, 6, [-1000, 260], -24, [560, 790], 74, false], [1, 30, [1050, -330], 30, [1330, 330], -112, true], [2, 54, [900, 640], -28, [1290, 760], -46, true]];
  const hand = (o, x, y, d, links, g = 0.6) => handZeichnen({ haltung: "flach", ansicht: "ruecken", an: "mittelfinger", x, y, g, dreh: d, links, strich: 6, arm: 1700, ...o });
  return motiv(id, 262, (f, R) => {
    const Z = fahre(f, { x: 960, y: 550, z: 0.98 }, [78, 24, { x: 1010, y: 540, z: 1.3 }], [184, 26, { x: 960, y: 545, z: 1.04 }]);
    return kam(Z, () => {
      let s = kiste(300, 60, 1320, 960, WEISS, 6) + `<rect x="${X0 - 16}" y="${Y0 - 16}" width="${X1 - X0 + 32}" height="${Y1 - Y0 + 32}" fill="${R}" stroke="${INK}" stroke-width="${r1(4 * LW)}"/>`, h = "";
      const druck = feder(f - 184, 5, 0.9, 5);
      s += teil(0, D[0], 0, 0, 0, R);
      for (const [k, ab, weg0, w0, gr, hd, li] of PLAN) {
        if (f < ab) continue; const u = 1 - Math.pow(1 - klemme((f - ab) / 17), 2.4), x = weg0[0] * (1 - u), y = weg0[1] * (1 - u), w = w0 * (1 - u), fort = sanft((f - ab - 21) / 13), a = w * Math.PI / 180, gx = gr[0] - MX, gy = gr[1] - MY;
        s += teil(k, D[k], x, y, w, R); const hx = MX + x + gx * Math.cos(a) - gy * Math.sin(a), hy = MY + y + gx * Math.sin(a) + gy * Math.cos(a), ri = (hd - 90) * Math.PI / 180;
        if (fort < 1) h += hand({}, hx - 1100 * fort * Math.cos(ri), hy - 1100 * fort * Math.sin(ri), hd + w * 0.5, li).ganz;
      }
      // das letzte Teil: zu dick, sitzt schief, wird gefeilt, passt
      if (f >= 78) {
        const FE = 122, ZUEGE = 4, u = 1 - Math.pow(1 - klemme((f - 78) / 17), 2.4), ruettel = f > 96 && f < 112 ? 5 * Math.sin((f - 96) * 1.25) : 0, b = 1 - klemme((f - FE) / 48), sitzt = sanft((f - 176) / 8), x = mische(mische(-90, -34, u), 0, sitzt) + ruettel * 0.6, y = mische(mische(760, 30, u), 0, sitzt), w = mische(mische(22, 9, u) + ruettel * 0.7, 0, sitzt);
        const gross = 1 + 0.05 * (1 - sitzt); s += bei(MX, MY, bei(-MX, -MY, teil(4, zieh(kern(b)) + "Z", x, y, w, R, mische(7.5, 6, sitzt))), ` scale(${r1(gross * 1000) / 1000})`) + schlag(f - 184, MX, MY, 235, 12, 0, PI2, 36, 6);
        const a = w * Math.PI / 180, fort = sanft((f - 194) / 14); h += fort < 1 ? hand({}, MX + x - 30 + 0.12 * y, MY + y + 40 + druck + 900 * fort, 4 + w * 0.5, false, 0.62).ganz : "";
        // Feile, längs an der dicken Stelle
        const ein = sanft((f - 104) / 14), aus = sanft((f - 168) / 12), da = ein * (1 - aus); if (da > 0) {
          const zug = f < FE ? 0 : 74 * Math.sin((f - FE) / 48 * PI2 * ZUEGE) * (f < 170 ? 1 : 0), ww = T0 + a, rr = 190 + 14 * Math.sin(2 * T0 + 1) + buckel(T0, b) + 17, px = MX + x * gross + rr * 1.1 * Math.cos(ww), py = MY + y * gross + rr * Math.sin(ww), tw = ww + Math.PI / 2 - 0.05, q = (l, n) => [px + (l + zug) * Math.cos(tw) + n * Math.cos(ww) + 900 * (1 - da) * 0.8, py + (l + zug) * Math.sin(tw) + n * Math.sin(ww) - 900 * (1 - da) * 0.6], g = q(292, 14), gradT = tw * 180 / Math.PI;
          const H = handZeichnen({ haltung: "griff", ansicht: "ruecken", an: "griff", x: g[0], y: g[1], g: 0.6, dreh: gradT + 180, links: false, strich: 6, arm: 1700, vor: [0, 1, 2, 3, "daumen"] });
          const feile = bei(...q(0, 14), kiste(-205, -19, 400, 38, INK, 5) + strich(Array.from({ length: 17 }, (_, i) => `M${-190 + 22 * i},12l12,-24`).join(""), 3, WEISS) + form("M195,-10H224V-24Q300,-34 384,-22V22Q300,34 224,24V10H195Z", WEISS, 5.5), dreh(gradT));
          h += H.ganz + feile + H.vorn;
          for (let i = 0; i < 26; i++) { const t = f - FE - 1.7 * i; if (t < 0 || t > 22) continue; const v = 5 + 8 * zufall(i), wi = ww + (zufall(i + 9) - 0.5) * 2.2, wegt = v * t - 0.12 * v * t * t * 0.5; h += kiste(px + wegt * Math.cos(wi) - 4, py + wegt * Math.sin(wi) - 4, 9 * (1 - t / 24), 9 * (1 - t / 24), WEISS, 3); }
        }
      }
      return s + h;
    });
  });
})();

/* ---- 1036 Bach durchs Amt ---- */
const p103bach = (() => {
  const id = "p103w", B = 760, H0 = 470, ST = 92, F0 = 560, T = 38, N = 4, boden = i => F0 + i * ST, FX = 3 * B + 400;
  const eimer = (x, y, voll, R, w = 0, k = 1) => bei(x, y, strich("M-34,-62Q0,-128 34,-62", 5) + form("M-36,-62L-27,0H27L36,-62Z", WEISS, 5) + (voll ? form("M-36,-62Q0,-74 36,-62L34,-46H-34Z", R, 3.5) : ""), dreh(w) + ` scale(${k})`);
  /* Oberfläche des Bachs, zieht nach rechts */
  const welle = (x0, x1, y, f, a = 5) => { const p = []; for (let x = x0; x <= x1 + 0.1; x += (x1 - x0) / Math.ceil((x1 - x0) / 24)) p.push([x, y + a * Math.sin(x / 26 - f * 0.42) + a * 0.4 * Math.sin(x / 11 - f * 0.7)]); return p; };
  return motiv(id, 262, (f, R) => {
    const K = { x: raumbahn(f, [[0, FX - 10], [58, FX - 30], [84, FX - 260], [156, 420], [186, 330], [226, 2 * B - 10], [262, 2 * B - 10]]), y: raumbahn(f, [[0, boden(3) - 170], [58, boden(3) - 170], [156, boden(0) - 130], [186, boden(0) - 110], [226, 560], [262, 560]]), z: raumbahn(f, [[0, 1.4], [58, 1.4], [90, 1.12], [150, 1.12], [184, 1.55], [226, 0.605], [262, 0.605]]) };
    return kam(K, () => {
      let s = "", vor = "";
      // Zimmer im Schnitt: Rückwand, Decke, Boden mit Bachbett
      for (let i = 0; i < N; i++) {
        const x = i * B, y = boden(i), oben = y - H0;
        s += kiste(x, oben, B, H0 + 86, WEISS, 6) + ohne(x + 3, y - 96, B - 6, 96, WEISS);
        s += strich(`M${x},${y - 96}H${x + B}`, 3);
        // Fenster
        if (i !== 1) s += kiste(x + (i === 3 ? 90 : 470), oben + 90, 150, 170, WEISS, 5) + strich(`M${x + (i === 3 ? 165 : 545)},${oben + 90}v170M${x + (i === 3 ? 90 : 470)},${oben + 170}h150`, 4);
        s += strich(`M${x + B / 2},${oben}v52`, 5) + form(`M${x + B / 2 - 46},${oben + 88}L${x + B / 2 - 20},${oben + 52}h40l26,36Z`, WEISS, 5);
      }
      // Möbel und Personal, das sich nicht stören lässt
      const x1 = B, y1 = boden(1), x2 = 2 * B, y2 = boden(2);
      s += kiste(x1 + 60, y1 - 330, 190, 310, WEISS, 5) + [0, 1, 2].map(j => strich(`M${x1 + 60},${y1 - 330 + 103 * (j + 1)}h190`, 5) + [0, 1, 2, 3, 4].map(k => (j * 5 + k) % 7 === 3 ? "" : kiste(x1 + 70 + 34 * k, y1 - 314 + 103 * j, 28, 84, (j * 3 + k) % 5 === 1 ? INK : WEISS, 3.5)).join("")).join("");
      { const g = 2.9, X = x1 + 420, Y = y1 + 30, takt = ganz(f, 30), ab = takt < 8 ? Math.sin(Math.PI * takt / 8) : 0, tisch = y1 - 112;
        s += stelle({ wer: "schirmmuetze", x: X, y: Y, g, blick: 40, lid: MENSCH.lid(f, 5), kopf: { neig: 10 }, ...MIENE.ruhig, arme: [{ zu: [X + 6, tisch - 6], hand: "locker" }, { zu: [X + 96, tisch - 34 - 46 * ab], hand: "faust" }] }).svg;
        vor += kiste(X - 90, tisch, 330, 18, WEISS, 5) + strich(`M${X - 70},${tisch + 18}V${y1 + 34}M${X + 220},${tisch + 18}V${y1 + 34}`, 9) + kiste(X + 86, tisch - 30 - 46 * ab, 22, 20, INK, 3) + kiste(X + 74, tisch - 12 - 46 * ab, 46, 11, INK, 3) + [0, 1, 2, 3].map(k => kiste(X + 160 + (k % 2) * 4, tisch - 9 - 9 * k, 64, 9, WEISS, 3.5)).join(""); }
      s += kiste(x2 + 120, y2 - 210, 210, 180, WEISS, 5) + strich(`M${x2 + 120},${y2 - 120}h210M${x2 + 205},${y2 - 166}h40M${x2 + 205},${y2 - 76}h40`, 5) + form(`M${x2 + 176},${y2 - 212}l-8,-54h60l-8,54Z`, WEISS, 5) + strich(`M${x2 + 196},${y2 - 266}c-4,-50 -40,-60 -56,-86M${x2 + 198},${y2 - 266}c0,-60 10,-80 4,-116M${x2 + 200},${y2 - 266}c6,-40 40,-56 58,-70`, 6);
      s += kiste(x2 + 480, y2 - 300, 150, 270, WEISS, 5) + kiste(x2 + 496, y2 - 284, 118, 90, INK, 4) + strich(`M${x2 + 510},${y2 - 160}h90M${x2 + 510},${y2 - 130}h60`, 5);
      // Quelle: Becken mit Pegel, er steht und steht
      const qx = 90, qw = 330, pegel = boden(0) - 118;
      s += strich(`M${qx + 110},${boden(0) - 330}h-70v60`, 24) + strich(`M${qx + 110},${boden(0) - 330}h-70v60`, 12, WEISS) + kiste(qx + 96, boden(0) - 352, 30, 44, INK, 4) + kiste(qx + 52, pegel - 150 + 0, 0.1, 0.1, WEISS, 0);
      s += strich(`M${qx + 40},${boden(0) - 262}V${pegel + 8}`, 26) + strich(`M${qx + 40},${boden(0) - 262}V${pegel + 8}`, 17, WEISS) + strich(`M${qx + 36 + 4 * Math.sin(f)},${ganz(f * 9, 60) + boden(0) - 262}v34`, 3);
      // Wasser: Becken, Bach, Stufen
      const wt = 34; let o = [[qx + 8, pegel], ...welle(qx + 8, qx + qw - 6, pegel, f, 3.5)];
      s += `<path d="${zieh([...o, [qx + qw - 6, boden(0) + 40], [qx + 8, boden(0) + 40]])}Z" fill="${R}" stroke="${INK}" stroke-width="${r1(4 * LW)}"/>`;
      let ob = [[qx + qw + 14, pegel + 10], [qx + qw + 40, pegel + 40], [qx + qw + 46, boden(0) - 6]], un = [[qx + qw + 46, boden(0) + wt]];
      for (let i = 0; i < N; i++) { const xa = i ? i * B + 22 : qx + qw + 50, xe = i < 3 ? (i + 1) * B - 26 : FX - 40; ob.push(...welle(xa, xe, boden(i), f)); if (i < 3) ob.push([(i + 1) * B - 4, boden(i) + 8], [(i + 1) * B + 16, boden(i) + 40]); un.push([xe + (i < 3 ? 4 : 0), boden(i) + wt], ...(i < 3 ? [[(i + 1) * B - 16, boden(i + 1) + wt]] : [])); }
      s += `<path d="${zieh([...ob, ...un.reverse()])}Z" fill="${R}" stroke="${INK}" stroke-width="${r1(4.5 * LW)}" stroke-linejoin="round"/>`;
      for (let i = 0; i < 3; i++) { const X = (i + 1) * B, Y = boden(i); s += strich([0, 1, 2].map(k => { const t = ganz(f / 12 + k / 3, 1); return `M${r1(X - 8 + 12 * k + 6)},${r1(Y + 10 + 70 * t)}v16`; }).join(""), 3) + [0, 1, 2].map(k => { const t = ganz(f / 16 + k / 3, 1); return ring(X + 26 + 34 * t + 8 * k, Y + ST - 6 - 20 * Math.sin(Math.PI * t), 7 * (1 - t) + 2, WEISS, 3); }).join(""); }
      // Becken davor, mit der grünen Marke am Pegel
      s += form(`M${qx},${boden(0) - 142}h16V${boden(0) + 34}h${qw - 32}V${pegel + 4}h16V${boden(0) + 50}H${qx}Z`, WEISS, 5) + kiste(qx + 92, boden(0) - 212, 26, 236, WEISS, 5) + strich(Array.from({ length: 9 }, (_, k) => `M${qx + 92},${boden(0) - 190 + 24 * k}h${k % 2 ? 10 : 15}`).join(""), 3) + form(`M${qx + 122},${pegel}l34,-20v40Z`, GRUEN, 5);
      // Wände zwischen den Zimmern, unten offen für den Bach
      for (let i = 0; i <= N; i++) { const X = i * B, y = boden(Math.min(i, 3)), o1 = boden(Math.max(i - 1, 0)); s += kiste(X - 10, Math.min(o1, y) - H0, 20, (i && i < N ? o1 - 34 : y + 86) - Math.min(o1, y) + H0, WEISS, 5); }
      s += Array.from({ length: N }, (_, i) => kiste(i * B - (i ? 10 : 24), boden(i) + wt + 4, B + (i === 3 ? 34 : 8), 26, INK, 4) + kiste(i * B - (i ? 0 : 24), boden(i) - H0 - 20, B + (i === 3 ? 24 : i ? 10 : 24), 24, WEISS, 5)).join("");
      s += vor;
      // Papierboot fährt den ganzen Weg
      { const xb = 480 + (f - 96) * 13.5; if (f > 96 && xb < FX - 60) { const i = Math.floor(xb / B), u = klemme((xb - i * B + 4) / 40), yb = i && xb - i * B < 36 ? mische(boden(i - 1), boden(i), u * u) : boden(i); s += bei(xb, yb + 4 + 4 * Math.sin(xb / 26 - f * 0.42), form("M-46,-24L-28,6H28L46,-24L14,-16L0,-52L-14,-16Z", WEISS, 4.5) + strich("M-14,-16L0,-8L14,-16", 3.5), dreh(5 * Math.sin(f / 5) + (i && xb - i * B < 40 ? 24 * Math.sin(Math.PI * u) : 0))); } }
      // Rollband mit vollen Eimern und die Figur, die schöpft
      const bx = FX + 128, by = boden(3) - 62, ph = ganz(f - 4, T), rund = Math.floor((f - 4) / T), V = 118 / T;
      for (let k = rund + 1; k > rund - 8; k--) { const t = f - 4 - (k * T + 27); if (t >= 0) s += eimer(bx + V * t, by, true, R); }
      s += kiste(bx - 60, by, 4 * B - bx + 660, 22, INK, 4) + [0, 1, 2, 3, 4, 5, 6, 7].map(k => ring(bx - 34 + 96 * k, by + 34, 13, WEISS, 5)).join("") + strich(`M${bx - 34},${by + 46}V${boden(3) + 32}M${bx + 158},${by + 46}V${boden(3) + 32}M${4 * B + 230},${by + 46}V${boden(3) + 120}M${4 * B + 520},${by + 46}V${boden(3) + 120}`, 8);
      { const g = 3.1, Y = boden(3) + 34, X = FX, W0 = [X - 104, boden(3) + 20], stat = [[0, W0, -52, 34], [7, [X - 104, boden(3) - 60], -50, 14], [15, [X - 40, boden(3) - 74], -20, 0], [27, [bx, by], 58, 6], [31, [bx - 6, by - 30], 50, 0], [T, W0, -52, 34]];
        let j = 0; while (j < stat.length - 2 && ph > stat[j + 1][0]) j++; const a = stat[j], b = stat[j + 1], u = sanft((ph - a[0]) / (b[0] - a[0])), E = punkt(a[1], b[1], u), bl = mische(a[2], b[2], u), le = mische(a[3], b[3], u), leer = ph >= 27, hd = [E[0], E[1] - 96 - (leer ? 20 : 0)];
        const beine = MENSCH.stand(X, Y, 0, g), P = { wer: "pferdeschwanz", x: X, y: Y, g, blick: ganz(bl, 360), lehne: le * 0.75, kopf: { neig: le * 0.3 }, beine, lid: MENSCH.lid(f, 2), ...MIENE.ruhig, arme: [{ zu: [hd[0] - 5, hd[1]], hand: "faust", lage: "vorn" }, { zu: [hd[0] + 5, hd[1]], hand: "faust", lage: "vorn" }] };
        const pk = stelle({ ...P, ding: "@@" }), E2 = [pk.haende[0][0] / 2 + pk.haende[1][0] / 2, pk.haende[0][1] / 2 + pk.haende[1][1] / 2 + 96];
        s += stelle({ ...P, ding: leer ? "" : eimer(E2[0], E2[1], ph > 4, R, 0) }).svg;
        // vor der Figur läuft der Bach in ein Becken
        s += `<path d="${zieh([...welle(X - 190, X - 50, boden(3) + 8, f, 4), [X - 50, boden(3) + 36], [X - 190, boden(3) + 36]])}Z" fill="${R}" stroke="none"/>` + strich(zieh(welle(X - 190, X - 46, boden(3) + 8, f, 4)), 4) + strich(`M${X - 46},${boden(3) - 4}V${boden(3) + 36}`, 9) + (ph < 7 ? schlag(ph, X - 104, boden(3), 30, 5, -Math.PI, 0, 18, 4) : ""); }
      return s;
    });
  });
})();

/* ---- 1037 Rinne über die Wiese ---- */
const p103rinne = (() => {
  const id = "p103x", Y = 940, PX = 970, PY = 738, HL = 545, FX = 360, G = 3.6, AUF = 34, ZUR = 74, NASS = 96, HEB = 132, AN = 186, BX = 1580;
  return motiv(id, 262, (f, R) => {
    const hub = raumbahn(f, [[HEB, 0], [HEB + 16, 1.12], [HEB + 24, 1]]), w = mische(-4.2, 2.9, hub) + feder(f - NASS, 0.5, 1, 6), a = w * Math.PI / 180, c = Math.cos(a), si = Math.sin(a), T = (u, v) => [PX + u * c - v * si, PY + u * si + v * c];
    const K = fahre(f, { x: 960, y: 560, z: 1 }, [16, 26, { x: 640, y: 620, z: 1.45 }], [HEB - 4, 20, { x: 700, y: 610, z: 1.3 }], [HEB + 26, 26, { x: 1330, y: 640, z: 1.4 }], [218, 20, { x: 960, y: 570, z: 1.02 }]);
    return kam(K, () => {
      let s = NATUR.wolke(1180, 150, 300, { form: 1, strich: r1(5 * LW) }) + NATUR.wolke(560, 90, 230, { form: 0, strich: r1(5 * LW) });
      s += steg(110, 1810, Y - 46, Y + 44, 80, 24) + Array.from({ length: 34 }, (_, i) => { const x = 130 + 1660 * zufall(i), y = Y - 30 + 62 * zufall(i + 40), h = 14 + 10 * zufall(i + 9); return strich(`M${r1(x - 8)},${r1(y - h * 0.7)}L${r1(x - 2)},${r1(y)}L${r1(x)},${r1(y - h)}M${r1(x + 2)},${r1(y)}L${r1(x + 9)},${r1(y - h * 0.8)}`, 3); }).join("");
      // Fass auf dem Gestell, Rohr bis über die Rinne
      s += strich(`M90,${Y}L120,500M280,${Y}L250,500M104,720H266M100,${Y - 60}L258,620`, 13) + kiste(70, 478, 230, 24, WEISS, 5) + form("M96,478Q74,390 96,300H274Q296,390 274,478Z", WEISS, 6) + strich("M88,342H282M84,436H286", 9) + strich("M140,344Q132,390 140,434M185,344V434M230,344Q238,390 230,434", 3.5);
      const offen = sanft((f - AUF) / 7);
      s += strich("M288,456H446V560", 30) + strich("M288,456H446V560", 19, WEISS) + kiste(428, 548, 36, 34, INK, 4);
      // Wasserstrahl aus dem Hahn
      const ende = T(-HL + 34, -10), st = klemme((f - AUF - 3) / 7);
      const strahl = (x, y0, y1, br, t) => t <= 0 ? "" : form(`M${x - br / 2},${y0}Q${x - br / 2 + 3 * Math.sin(f)},${r1((y0 + y1) / 2)} ${x - br / 2 - 2},${r1(y0 + (y1 - y0) * t)}H${x + br / 2 + 2}Q${x + br / 2 + 3 * Math.sin(f + 1)},${r1((y0 + y1) / 2)} ${x + br / 2},${y0}Z`, R, 3.5) + strich([0, 1].map(k => { const q = ganz(f / 9 + k / 2, 1); return `M${x - 4 + 8 * k},${r1(y0 + (y1 - y0) * t * q * 0.8)}v14`; }).join(""), 2.5);
      s += strahl(446, 582, ende[1], 18, st);
      // Bock in der Mitte und Stützen am Rand
      s += strich(`M${PX - 84},${Y + 6}L${PX},${PY + 20}L${PX + 84},${Y + 6}M${PX - 46},${Y - 110}H${PX + 46}`, 16) + strich(`M${PX - 84},${Y + 6}L${PX},${PY + 20}L${PX + 84},${Y + 6}M${PX - 46},${Y - 110}H${PX + 46}`, 6, WEISS);
      // Wasser in der Rinne: Tiefe je Stelle, erst zaghaft nach rechts, dann als Welle zurück, dann nach rechts durch
      const vorn = f < ZUR ? raumbahn(f, [[AUF + 9, -HL + 20], [ZUR - 12, 110], [ZUR, 150]]) : 150, tief = u => {
        const q = (u + HL) / (2 * HL); if (f < AUF + 9) return 0;
        if (f < ZUR) return u > vorn ? 0 : 20 * Math.min(1, (vorn - u) / 60) + 14 * Math.exp(-Math.pow((u - vorn + 36) / 40, 2));
        if (f < HEB + 6) { const t = (f - ZUR) / (NASS - ZUR), m = mische(150, -HL - 40, klemme(t) * klemme(t) * 0.55 + klemme(t) * 0.45), rest = f > NASS ? 1 : 0; const see = klemme((f - ZUR) / 30) * 34 * klemme(1 - (u + HL) / 520); return (u > m + 40 && !rest ? 7 : see) * 1 + (rest ? 0 : (see < 1 ? 5 : 0) + 74 * Math.exp(-Math.pow((u - m) / 62, 2)) * klemme(t * 2.4)) + (u < m && !rest ? 14 : 0) + (u > 160 + (f - ZUR) * 0 ? -40 : 0); }
        const t = (f - HEB - 6) / 26, m = mische(-HL, HL + 60, klemme(t) * klemme(t)); return u > m ? (t < 1 ? 34 * klemme(1 - (u + HL) / 520) * (1 - klemme(t * 1.5)) : 0) : 20 + 26 * Math.exp(-Math.pow((u - m + 40) / 60, 2)) * (1 - klemme((t - 0.86) * 4)) - 5 * klemme((u - HL + 120) / 120); };
      const p = [], N = 60; for (let i = 0; i <= N; i++) { const u = -HL + 8 + (2 * HL - 16) * i / N, d = Math.max(tief(u), 0); p.push(T(u, 14 - d - (d > 4 ? 2.4 * Math.sin(u / 17 - f * (f > ZUR && f < HEB ? -0.6 : 0.6)) : 0))); }
      // am Ende läuft es über die Kante in den Topf: dieselbe Fläche, die Oberseite biegt in einem Zug nach unten
      const fl = klemme((f - AN + 8) / 8), E = p[N], ob = [], u_ = [];
      if (fl > 0) for (let i = 1; i <= 12; i++) { const t = i / 12 * fl, q = T(HL, 4); ob.push([E[0] + 62 * Math.sin(t * 1.35), E[1] + 74 * t * t]); u_.push([q[0] + 34 * Math.sin(t * 1.35), q[1] + 66 * t * t]); }
      s += `<path d="${zieh([...p, ...ob, ...u_.reverse(), ...(fl > 0 ? [T(HL, 4)] : [T(HL - 8, 16)]), T(-HL + 8, 16)])}Z" fill="${R}" stroke="${INK}" stroke-width="${r1(4 * LW)}" stroke-linejoin="round"/>`;
      if (fl >= 1) s += strich([0, 1, 2].map(i => { const t = ganz(f / 16 + i / 3, 1); return `M${r1(E[0] + 48 * Math.sin(t * 1.3) + 2)},${r1(E[1] + 12 + 58 * t * t)}l${r1(7 * (1 - t))},${r1(5 + 9 * t)}`; }).join(""), 2.6);
      // die Rinne aus Brettern
      s += eck([T(-HL, 2), T(HL, 2), T(HL, 30), T(-HL, 30)], WEISS, 5) + strich([-0.62, -0.2, 0.24, 0.66].map(q => zieh([T(q * HL, 2), T(q * HL, 30)])).join("") + Array.from({ length: 8 }, (_, i) => zieh([T(-HL + 40 + 140 * i, 15), T(-HL + 100 + 140 * i, 15)])).join(""), 3.5) + bei(PX, PY + 16, ring(0, 0, 15, INK, 4));
      // welke Blume richtet sich auf
      const auf = raumbahn(f, [[AN + 6, 0], [AN + 28, 1.08], [AN + 36, 1]]), mi = mime(["muede", { da: 1, bx: -0.3, by: 0.6, mk: -0.6 }], [[AN + 10, 8, ["staunt", { bx: -0.4, by: -0.2 }]], [AN + 28, 9, ["lacht", {}]]], 3)(f), pt = [], sg = 1 - auf;
      { let x = BX + 20, y = 800, wi = -90 + 8 * sg; for (let i = 0; i <= 12; i++) { pt.push([x, y]); wi += sg * (i > 3 ? 17.5 : 4); const L = 23; x += L * Math.cos(wi * Math.PI / 180); y += L * Math.sin(wi * Math.PI / 180); }
        const k = pt[12], kw = wi + 90, blatt = (i, q) => { const b = pt[i], h = mische(64, -28, auf); return bei(b[0], b[1], form("M0,0Q34,-34 88,-6Q46,26 0,0Z", WEISS, 5) + strich("M6,-2Q40,-10 70,-6", 3), ` scale(${q} 1)` + dreh(h)); };
        s += strich(kurve(pt), 17) + strich(kurve(pt), 7, WEISS) + blatt(3, 1) + blatt(4, -1);
        const gr = f >= AN + 22 ? GRUEN : WEISS, oe = mische(0.5, 1, auf); s += bei(k[0], k[1], Array.from({ length: 9 }, (_, i) => bei(0, 0, form(`M0,-40Q${r1(-34 * oe)},-84 0,${r1(-70 - 46 * oe)}Q${r1(34 * oe)},-84 0,-40Z`, gr, 5), dreh(mische(-70, -160, auf) + i * mische(17.5, 40, auf)))).join("") + ring(0, 0, 54, WEISS, 5) + bei(0, -4, gesicht(0, 0, 0.8, mi, { w: 4.5, mund: 38 }), dreh(-kw * 0.8)), dreh(kw * (1 - 0.0))); }
      s += form(`M${BX - 66},800H${BX + 106}L${BX + 80},${Y}H${BX - 40}Z`, WEISS, 6) + kiste(BX - 78, 780, 196, 34, WEISS, 6) + strich(`M${BX - 48},${Y - 60}H${BX + 88}`, 4);
      // die Figur
      const haelt = T(-HL + 12, 30), nass = f >= NASS + 2, hahn = [446, 566], anf = sanft((f - 12) / 12) * (1 - sanft((f - AUF - 10) / 10)), packt = sanft((f - HEB + 14) / 11), pr = klemme((f - NASS) / 4) * (1 - sanft((f - NASS - 8) / 14)), wisch = 0;
      const q = [haelt[0] + 2, haelt[1] + 4], A0 = { winkel: [10, 14] }, M = f < NASS - 14 ? (f > ZUR - 6 ? MIENE.staunt : f > AUF + 8 ? MIENE.froh : MIENE.ruhig) : !nass ? { ...MIENE.sorge } : f < NASS + 22 ? { augen: "kneifen", mund: "gepresst" } : f < HEB + 24 ? MIENE.muehe : MIENE.froh;
      const P = stelle({ wer: "strohhut", x: FX, y: Y, g: G, blick: 72, lehne: -9 * pr + 5 * packt * (1 - hub), kopf: { neig: f < HEB ? mische(0, 8, klemme((f - NASS - 22) / 8)) : -6 * hub }, lid: MENSCH.lid(f, 4), ...M, arme: packt > 0 ? [greif([q[0] - 14, q[1]], packt, { hand: "offen" }), greif([q[0] + 14, q[1] + 1], packt, { hand: "offen", lage: "vorn" })] : pr > 0 ? [{ winkel: [10 - 46 * pr, 16 + 18 * pr], hand: "offen" }, { winkel: [10 - 30 * pr, 16 + 24 * pr], hand: "offen" }] : [{}, anf > 0 ? { von: {}, nach: { zu: [hahn[0] - 16, hahn[1] + 14], hand: "faust" }, t: anf, lage: "hinten" } : {}] });
      s += bei(446, 566, kiste(-8, -9, 16, 18, WEISS, 4) + [[17, INK], [7, WEISS]].map(([b, q]) => strich(`M0,0L${r1(-46 * Math.cos(offen * 1.3))},${r1(6 + 40 * Math.sin(offen * 1.3))}`, b, q)).join("")) + P.svg;
      // die Welle schwappt über den Rand auf sie
      const n = f - NASS; if (n > -2 && n < 26) for (let i = 0; i < 22; i++) { const t = n - i * 0.25; if (t < 0) continue; const vx = -3 - 13 * zufall(i), vy = -4 - 17 * zufall(i + 30), x = T(-HL, -30)[0] + vx * t + 14, y = T(-HL, -30)[1] + vy * t + 1.15 * t * t; if (y < Y + 20) s += form("M0,-18C12,2 10,16 0,16C-10,16 -12,2 0,-18Z", WEISS, 3.5).replace("<path", `<path transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(-vx * 4)}) scale(${r1(0.8 + 0.9 * zufall(i + 11))})"`); }
      if (n >= 0 && n < 8) s += schlag(n, P.kopf[0] + 30, P.kopf[1], 70, 7, -1.2, 1.6, 34, 5);
      // Tropfen vom Hut
      if (n > 10) for (let i = 0; i < 4; i++) { const per = 26 + 5 * i, t = ganz(f + i * 9, per); if (f > 214 && t < f - 214) continue; if (t < 17) s += form("M0,-11C8,2 7,10 0,10C-7,10 -8,2 0,-11Z", WEISS, 3).replace("<path", `<path transform="translate(${r1(P.kopf[0] + [-64, -36, 40, 66][i])} ${r1(P.kopf[1] - 8 + 0.9 * t * t)})"`); }
      return s;
    });
  });
})();

/* ---- 1038 Zeilen an der Leine ---- */
const p103leine = (() => {
  const id = "p103l", LY = 250, WX = 330, SB = 152, SH = 100, N = 8, Y = 940, FX = 1772, G = 3.6, RX = 1672, OB = 640, UN = 800, T0 = 16, TT = 20, TZ = 15, SOLL = N * SB + 44, ZUG = SOLL / N;
  const gezogen = f => { const j = Math.floor((f - T0) / TT), u = sanft((f - T0 - j * TT) / TZ); return f < T0 ? 0 : j >= N ? SOLL : ZUG * (j + u); };
  /* Zeichen einer Zelle: erste Zeile Köpfe, sonst Werte; alles ohne Schrift */
  const zelle = (i, j) => { if (i === 0) return [form("M-26,6V26H26V6M-36,8L0,-26L36,8", "none", 6), ring(0, 0, 27, WEISS, 6) + strich("M0,-14V2L10,8", 6), kiste(-24, -24, 48, 48, WEISS, 6) + strich("M-24,-8H24M-8,-24V24", 4), strich("M-24,2L-6,20L26,-18", 8)][j]; const b = [[74, 52, 88, 60, 80, 46, 70], [40, 64, 34, 76, 50, 66, 44], [58, 58, 80, 42, 62, 84, 52]][j]; return j === 3 ? (i === 5 ? strich("M-20,2L-5,17L22,-15", 9) : i % 3 === 1 ? strich("M-16,-16L16,16M16,-16L-16,16", 7) : strich("M-20,2L-5,17L22,-15", 7)) : strich(`M${-b[i - 1] / 2},0H${b[i - 1] / 2}`, i % 2 && j === 1 ? 18 : 11); };
  return motiv(id, 262, (f, R) => {
    const L = gezogen(f), v = gezogen(f + 1) - gezogen(f - 1), j = klemm(Math.floor((f - T0) / TT), 0, N - 1), u = f < T0 ? 0 : sanft((f - T0 - j * TT) / TZ), fertig = f >= T0 + N * TT - 4;
    const K = fahre(f, { x: 960, y: 560, z: 1 }, [18, 30, { x: 720, y: 480, z: 1.42 }], [84, 50, { x: 1290, y: 560, z: 1.3 }], [172, 26, { x: 960, y: 545, z: 1.03 }]);
    return kam(K, () => {
      let s = steg(-200, 2120, Y - 60, Y + 36, 80, 24);
      // Zeilen: je ein Streifen, zwei Klammern, vom Ruck leicht verschwenkt
      let z = "";
      for (let i = 0; i < N; i++) {
        const x = WX + L - (i + 1) * SB - 6; if (x < WX - SB - 20) continue;
        const lag = gezogen(f - 3) - gezogen(f - 5) - v, w = klemm(-(v * 0.35) + (v - (gezogen(f - 5) - gezogen(f - 7))) * 0.18, -7, 7) + (fertig ? feder(f - T0 - N * TT + 5, 3, 0.55, 14) : 0), dx = Math.tan(w * Math.PI / 180);
        let q = kiste(0, 0, SB, 4 * SH, WEISS, 5);
        if (i === 0) q += ohne(3, 3, SB - 6, 4 * SH - 6, R);
        if (i === 5) q += kiste(0, 3 * SH, SB, SH, fertig ? GRUEN : WEISS, 5);
        q += strich([1, 2, 3].map(k => `M0,${k * SH}H${SB}`).join(""), 4) + [0, 1, 2, 3].map(k => bei(SB / 2, SH * (k + 0.5), zelle(i, k))).join("");
        z += `<g transform="translate(${r1(x)} ${LY + 10}) matrix(1 0 ${(-dx).toFixed(3)} 1 0 0)">${q}</g>` + [24, SB - 24].map(k => kiste(x + k - 6, LY - 16, 12, 44, INK, 3)).join("");
      }
      // Leine, Rolle, Seilende
      const leine = `M${WX - 40},${LY}Q${(WX + RX) / 2},${LY + 6} ${RX - 34},${LY - 30}`, seil = `M${RX},${LY - 30}V${Y - 60}`;
      s += strich(`M${RX - 34},${LY - 30 - 90}V${LY - 30}`, 14) + kiste(RX - 90, LY - 140, 300, 24, WEISS, 5) + kiste(RX + 190, LY - 156, 46, Y - LY + 140, WEISS, 5);
      // Öffnung in der Wand: Streifen nur rechts von der Kante sichtbar
      const klappe = sanft((f - T0 - N * TT - 6) / 12) - feder(f - T0 - N * TT - 18, 0.08, 1, 4) * 1;
      const wand = kiste(-260, 60, WX + 260, Y - 76, WEISS, 6) + strich(Array.from({ length: 8 }, (_, r) => `M-250,${150 + 100 * r}H${WX}` + [0, 1, 2, 3].map(c => `M${-160 + 170 * c + (r % 2) * 85},${50 + 100 * r + (r ? 0 : 10)}v${r ? 100 : 90}`).filter((_, c) => -160 + 170 * c + (r % 2) * 85 < WX).join("")).join(""), 3);
      s += wand;
      const kx = WX - 96, ph = 4 * SH + 74; // Öffnung schräg gesehen, an der Kante der Wand
      s += eck([[kx, LY - 50], [WX, LY - 50], [WX, LY - 50 + ph], [kx, LY - 50 + ph]], INK, 6);
      s += strich(leine, 12) + strich(leine, 4.5, WEISS) + strich(seil, 12) + strich(seil, 4.5, WEISS);
      s += klipp(id + "o", `M${kx + 4},0H2400V1200H${kx + 4}Z`, z);
      s += bei(RX - 34, LY + 4, ring(0, 0, 36, WEISS, 6) + strich([0, 1, 2].map(k => { const a = (L / 36) + k * Math.PI / 3; return `M${ecken([[-26 * Math.cos(a), -26 * Math.sin(a)]])}L${ecken([[26 * Math.cos(a), 26 * Math.sin(a)]])}`; }).join(""), 4) + ring(0, 0, 9, INK, 0));
      s += kiste(kx - 14, LY - 66, 120, 16, WEISS, 5) + kiste(kx, LY - 50, WX - kx, 0.1 + ph * klemme(klappe, 0, 1.02), WEISS, 5) + (klappe > 0.5 ? kiste(kx + 34, LY - 50 + ph * klappe - 40, 34, 12, INK, 3) : "");
      s += fertig ? schlag(f - T0 - N * TT - 18, kx + 46, LY - 50 + ph, 60, 7, 0, Math.PI, 26) : "";
      // Seilhaufen wächst
      const hf = klemme(L / SOLL); s += [0, 1, 2, 3].map(k => hf * 4 > k ? `<ellipse cx="${RX + 4 + (k % 2) * 10}" cy="${Y - 10 - 13 * k}" rx="${r1((58 - 6 * k) * klemme(hf * 4 - k))}" ry="${r1(15 * klemme(hf * 4 - k))}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5 * LW)}"/>` : "").join("");
      // Hand über Hand
      const a = OB + (UN - OB) * u, b = UN - (UN - OB) * u, weit = 26 * Math.sin(Math.PI * u), wer = j % 2, h1 = [RX, a], h2 = [RX + weit, b], ruhe = sanft((f - T0 - N * TT - 2) / 12), jub = sanft((f - 196) / 12);
      const arm = i => { const zieht = i === wer, h = zieht ? h1 : h2, A = { zu: h, hand: zieht || weit < 4 ? "faust" : "offen", lage: "vorn" }; return ruhe <= 0 ? A : i === 0 ? greif([RX + 2, UN - 60], 1, { hand: "faust", lage: "vorn" }) && { von: A, nach: { zu: [RX + 2, UN - 60], hand: "faust" }, t: ruhe, hand: "faust", lage: "vorn" } : { von: A, nach: { zu: [FX + 66, Y - 36 * G], ellbogen: 1, hand: "faust" }, t: ruhe }; };
      const lehn = 7 * (1 - u) - 9 * u, P = stelle({ wer: "afro", x: FX, y: Y, g: G, blick: mische(285, 318, ruhe), lehne: -lehn * -1 * (1 - ruhe) * (f < T0 ? 0.4 : 1), kopf: { neig: mische(-8, 0, u) }, lid: MENSCH.lid(f, 3), ...(ruhe > 0.6 ? MIENE.froh : u > 0.1 && u < 0.9 ? MIENE.muehe : MIENE.ruhig), beine: MENSCH.stand(FX, Y, 285, G), arme: [arm(0), arm(1)] });
      return s + P.svg;
    });
  });
})();

/* ---- 1039 Durchreiche ---- */
const p103durchreiche = (() => {
  const id = "p103d", OX = 420, OB = 1080, OY = 220, TY = 770;
  const birne = (x, y, k, fill) => bei(x, y, form("M0,-118C26,-118 30,-84 36,-62C46,-34 62,-24 60,8C58,38 30,46 0,46C-30,46 -58,38 -60,8C-62,-24 -46,-34 -36,-62C-30,-84 -26,-118 0,-118Z", fill, 5.5) + strich("M0,-116Q2,-138 14,-150", 8) + form("M8,-136Q34,-168 62,-146Q38,-124 8,-136Z", WEISS, 4.5), ` scale(${k})`);
  const zettel = (x, y, w, art, sx = 1) => bei(x, y, kiste(-92, -200, 184, 200, WEISS, 5.5) + (art ? birne(0, -76, 0.86, WEISS) : "") + form("M92,-200V-166L58,-200Z", WEISS, 4.5), dreh(w) + ` scale(${r1(sx * 100) / 100} 1)`);
  const teller = (x, y, k) => bei(x, y, form("M-230,-26Q0,2 230,-26Q196,18 96,22H-96Q-196,18 -230,-26Z", WEISS, 5.5) + `<ellipse cx="0" cy="-26" rx="230" ry="25" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5.5 * LW)}"/><ellipse cx="0" cy="-26" rx="150" ry="13" fill="none" stroke="${INK}" stroke-width="${r1(3 * LW)}"/>`, ` scale(${k})`);
  const glocke = (x, y, k, w, ges) => bei(x, y, ring(0, -262, 19, INK, 5) + kiste(-9, -246, 18, 14, INK, 3) + form("M-196,-26C-196,-160 -110,-234 0,-234C110,-234 196,-160 196,-26Z", WEISS, 6.5) + form("M-208,-30H208V-6H-208Z", WEISS, 5.5) + strich("M-150,-76C-142,-132 -110,-172 -72,-192", 5) + ges, dreh(w) + ` scale(${k})`);
  const m = mime([{ da: 0 }], [[84, 7, ["froh", { da: 1, by: 0.4 }]], [104, 6, { bx: 0.8, by: 0.5 }], [116, 5, { da: 0 }], [208, 6, ["froh", { da: 1, bx: 0, by: 0 }]], [220, 5, ["staunt", { bx: 0, by: 1 }]], [234, 7, ["verlegen", { bx: 0, by: 0 }]]], 4);
  const RUNDE = [{ ab: 0, birne: true, her: 60, auf: 84, zu: 112, weg: 120 }, { ab: 130, birne: false, her: 190, auf: 208, zu: 999, weg: 999 }];
  return motiv(id, 262, (f, R) => {
    const K = fahre(f, { x: 960, y: 520, z: 1.02 }, [52, 24, { y: 580, z: 1.22 }], [118, 16, { y: 520, z: 1.04 }], [184, 26, { y: 590, z: 1.34 }]), r = f < 130 ? RUNDE[0] : RUNDE[1], n = f - r.ab;
    return kam(K, () => {
      let s = ohne(-200, -200, 2320, 1480, WEISS) + strich(Array.from({ length: 9 }, (_, i) => `M-200,${-20 + 130 * i}H2120` + Array.from({ length: 12 }, (_, j) => `M${-140 + 200 * j + (i % 2) * 100},${-20 + 130 * i}v130`).join("")).join(""), 2.6);
      // Küche hinter der Öffnung
      let k = ohne(OX, OY, OB, TY - OY, R) + strich(`M${OX},300H${OX + OB}`, 13);
      [[540, 0], [700, 1], [1240, 1], [1390, 2]].forEach(([x, a], i) => { const w = 2.5 * Math.sin(f / 13 + i) + (n > 40 && n < 60 ? 5 * Math.sin(f * 0.9 + i) : 0); k += bei(x, 300, strich("M0,0V46", 6) + [kiste(-12, 40, 24, 110, WEISS, 5) + ring(0, 196, 58, INK, 5) + ring(0, 196, 40, WEISS, 4), kiste(-9, 40, 18, 130, WEISS, 5) + form("M-34,170H34Q34,226 0,226Q-34,226 -34,170Z", WEISS, 5), kiste(-9, 40, 18, 100, WEISS, 5) + form("M-40,140H40V230H-40Z", WEISS, 5) + strich("M-18,156V214M0,156V214M18,156V214", 5)][a], dreh(w)); });
      if (r.birne && n > 40 && n < 62) for (let i = 0; i < 7; i++) { const t = (n - 40 - i * 1.6) / 14; if (t > 0 && t < 1) k += ring(760 + 70 * i + 20 * Math.sin(i * 3), 690 - 150 * t - 30 * zufall(i), 46 * Math.sin(Math.PI * t), WEISS, 5); }
      // Zettel: Gast stellt ihn hin, die Küche nimmt ihn
      const da = 1 - Math.pow(1 - klemme(n / 13), 2), steht = n >= 13, prueft = !r.birne, holt = 24, gab = 36, wegz = prueft ? 58 : 38, hoch = sanft((n - gab) / 9), fort = sanft((n - wegz) / 9), zx = 1180, zy = TY - 6, dr = prueft ? Math.cos(Math.PI * sanft((n - 43) / 11)) : 1;
      const Zp = [mische(mische(zx + 420, zx, da), 960, hoch), mische(mische(zy + 380, zy, da), prueft ? zy - 90 : zy - 60, hoch) - 460 * fort], Zw = mische(14, -4, da) * (1 - hoch), kh = n >= holt && n < wegz + 14, ku = sanft((n - holt) / 10);
      let hinten = "", vorne = "";
      if (n < wegz + 10) { const Zs = zettel(Zp[0], Zp[1], Zw, r.birne && dr > 0 || false, Math.abs(dr) < 0.06 ? 0.06 : dr); if (n < gab) vorne += Zs; else hinten += Zs; }
      if (kh) { const g = [Zp[0] - 6, Zp[1] - 196], H = handZeichnen({ haltung: handMischen("offen", "greift", ku), ansicht: "vorn", an: "zeigefinger", x: g[0] + 6, y: g[1] + 34 - 520 * (1 - ku), g: 0.62, dreh: 176, strich: 6.5, arm: 1500, vor: ["daumen"] }); hinten = H.ganz + hinten + H.vorn; }
      // Teller mit Glocke
      const her = sanft((f - r.her) / 13) * (1 - sanft((f - r.weg) / 10)), kT = mische(0.72, 1, her), tx = 960, ty = mische(TY - 40, TY + 30, her), gu = raumbahn(f, [[r.auf, 0], [r.auf + 10, 1.08], [r.auf + 15, 1]]) * (1 - (f > r.zu ? fall(f, r.zu, 7) : 0)), nach = prueft ? sanft((f - 219) / 7) * (1 - sanft((f - 233) / 8)) : 0;
      let t = "";
      if (f > r.her - 1 && her > 0.01) {
        t += teller(tx, ty, kT); const ab = sanft((f - 103) / 10);
        if (r.birne) { if (f >= r.auf && f < 103) t += birne(tx, ty - 70, 1.05, GRUEN); } else if (gu > 0.5) t += schlag(f - r.auf - 9, tx, ty - 60, 60, 7, -Math.PI, 0, 26, 4);
        t += glocke(tx + (r.birne ? -120 : -96) * gu, ty - 250 * gu + 70 * nach, kT, (r.birne ? -16 : -10) * gu + 20 * nach, gesicht(0, -128, 1.18, m(f), { w: 5.5, raster: id, mund: 42 }));
      }
      const rahmen = klipp(id + "o", `M${OX},${OY}H${OX + OB}V${TY + 80}H${OX}Z`, k + hinten + (her < 0.98 ? t : "")); s += rahmen;
      s += strich(`M${OX},${TY}V${OY}H${OX + OB}V${TY}`, 26) + strich(`M${OX},${TY}V${OY}H${OX + OB}V${TY}`, 15, WEISS) + eck([[OX - 40, TY - 22], [OX + OB + 40, TY - 22], [OX + OB + 100, TY + 66], [OX - 100, TY + 66]], WEISS, 6) + kiste(OX - 100, TY + 66, OB + 200, 30, WEISS, 6);
      s += her > 0.02 && her < 0.98 ? klipp(id + "p", `M${OX + 12},${OY}H${OX + OB - 12}V${TY + 100}H${OX + 12}Z`, t) : her >= 0.98 ? t : "";
      s += vorne;
      // Hand des Gasts: stellt den Zettel hin, holt die Birne
      const los = sanft((n - 14) / 10); if (n < 25) { const H = handZeichnen({ haltung: handMischen("greift", "offen", sanft((n - 13) / 5) * 0.4), ansicht: "seite", an: "zeigefinger", x: Zp[0] + 98 + 420 * los, y: Zp[1] - 74 + 520 * los, g: 0.62, dreh: -52, strich: 6.5, arm: 1700, links: false }); s += H.ganz; }
      if (r.birne && f > 90 && f < 124) { const hin = sanft((f - 90) / 11), wg = sanft((f - 104) / 14), bx = tx + 560 * wg, by = ty - 70 + 420 * wg, H = handZeichnen({ haltung: handMischen("offen", "griff", sanft((f - 98) / 5) * 0.8), ansicht: "ruecken", an: "griff", x: bx + 34 + 620 * (1 - hin), y: by - 14 + 460 * (1 - hin), g: 0.62, dreh: -58, strich: 6.5, arm: 1700, vor: [0, 1, 2, 3] }); s += f >= 103 ? birne(bx, by, 1.05, GRUEN) + H.ganz : H.ganz; }
      return s;
    });
  });
})();

Object.assign(EFFEKTE, { p103schalter, p103krug, p103muenze, p103radweg, p103strassen, p103puzzle, p103bach, p103rinne, p103leine, p103durchreiche });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p103radweg", [
  ["pferdeschwanz", "reicht1", 0, 170],
  ["schirmmuetze", "reicht0", 0, 173],
  ["pferdeschwanz", "reicht1", 177, 261],
]);
ruhig("p103strassen", [
  ["afro", "reicht0", 0, 117],
  ["dutt", "reicht0", 62, 81],
  ["schirmmuetze", "reicht0", 82, 86],
  ["schirmmuetze", "reicht1", 85, 156],
  ["dutt", "reicht0", 92, 104],
  ["dutt", "reicht0", 106, 128],
  ["dutt", "reicht0", 134, 147],
  ["dutt", "reicht0", 156, 166],
  ["schirmmuetze", "reicht1", 164, 175],
  ["dutt", "reicht1", 170, 179],
  ["dutt", "reicht1", 190, 201],
]);
ruhig("p103bach", [
  ["pferdeschwanz", "reicht1", 4, 6],
  ["pferdeschwanz", "reicht0", 27, 37],
  ["pferdeschwanz", "reicht1", 42, 44],
  ["pferdeschwanz", "reicht0", 65, 75],
  ["pferdeschwanz", "reicht1", 80, 82],
  ["pferdeschwanz", "reicht0", 103, 106],
  ["pferdeschwanz", "reicht0", 217, 227],
  ["pferdeschwanz", "reicht0", 255, 261],
]);
ruhig("p103rinne", [
  ["strohhut", "hand0", 116, 120],
  ["strohhut", "hand1", 116, 120],
]);
ruhig("p103leine", [
  ["afro", "reicht1", 28, 32],
  ["afro", "reicht0", 30, 33],
  ["afro", "reicht1", 108, 118],
  ["afro", "reicht0", 110, 115],
  ["afro", "ganz", 111, 120],
  ["afro", "reicht1", 127, 135],
  ["afro", "ganz", 131, 140],
  ["afro", "reicht1", 148, 158],
  ["afro", "reicht0", 150, 155],
  ["afro", "ganz", 151, 160],
  ["afro", "reicht1", 167, 178],
]);
