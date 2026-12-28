/* Metaphern, Paket 105: Endpunkte, Pipelines, Engpässe, Durchreichen, Andocken (1050 bis 1059)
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


/* ---- 1050 Wand mit Klappen ---- */
const p105klappen = (() => {
  const id = "p105k", Y = [60, 160, 260], L1 = [58, 64], L2 = [134, 140], A1 = 70, Z1 = 112, A2 = 146, NIMMT = 186;
  const ZI = { 0: "M0,0H10V20H0Z", 1: "M2,16L7,20V0", 2: "M0,20H10V10H0V0H10", 3: "M0,20H10V0H0M2,10H10", 4: "M8,0V20L0,6H11", 5: "M10,20H0V11H10V0H0", 6: "M10,20H0V0H10V11H0", 7: "M0,20H10L4,0", 8: "M0,0H10V20H0ZM0,10H10", 9: "M0,0H10V20H0V10H10" };
  const ziffern = (n, x, y) => { const t = String(n), b = t.length * 14 - 4, o = []; [...t].forEach((c, i) => { let p = []; for (const m of ZI[c].matchAll(/([MLHVZ])(-?\d+)?(?:,(-?\d+))?/g)) { const e = p[p.length - 1]; if (m[1] === "M") { if (p.length > 1) o.push(p); p = [[+m[2], +m[3]]]; } else if (m[1] === "L") p.push([+m[2], +m[3]]); else if (m[1] === "H") p.push([+m[2], e[1]]); else if (m[1] === "V") p.push([e[0], +m[2]]); else p.push(p[0]); } if (p.length > 1) o.push(p); const s = x - b / 2 + i * 14; o.forEach(q => { if (!q.s) { q.s = 1; q.forEach((v, k) => { q[k] = [s + v[0] * 0.9, y + v[1] * 0.8, 0]; }); } }); }); return o.map(p => Lin(p, 4.5)); };
  const apfel = (x, y, r, fill, w = 0, st = 5) => bei(x, y, form(`M0,${r1(-r * 0.72)}C${r1(r * 0.5)},${r1(-r * 1.15)} ${r1(r * 1.12)},${r1(-r * 0.6)} ${r1(r)},${r1(r * 0.1)}C${r1(r * 0.9)},${r1(r * 0.8)} ${r1(r * 0.4)},${r1(r * 1.1)} 0,${r1(r * 0.88)}C${r1(-r * 0.4)},${r1(r * 1.1)} ${r1(-r * 0.9)},${r1(r * 0.8)} ${r1(-r)},${r1(r * 0.1)}C${r1(-r * 1.12)},${r1(-r * 0.6)} ${r1(-r * 0.5)},${r1(-r * 1.15)} 0,${r1(-r * 0.72)}Z`, fill, st) + strich(`M0,${r1(-r * 0.7)}Q${r1(r * 0.02)},${r1(-r * 1.1)} ${r1(r * 0.16)},${r1(-r * 1.3)}`, st * 1.3) + form(`M${r1(r * 0.1)},${r1(-r * 1.05)}Q${r1(r * 0.4)},${r1(-r * 1.5)} ${r1(r * 0.8)},${r1(-r * 1.25)}Q${r1(r * 0.5)},${r1(-r * 0.9)} ${r1(r * 0.1)},${r1(-r * 1.05)}Z`, INK, 2), dreh(w));
  const klopft = (f, l) => l.reduce((a, t) => a + (f > t - 5 && f < t + 5 ? Math.cos((f - t) / 5 * Math.PI / 2) : 0), 0);
  return motiv(id, 262, (f, R) => {
    const ort = raumbahn(f, [[0, [-360, 178, -120]], [22, [-190, 176, -200]], [52, [196, 160, -335]], [112, [204, 156, -335]], [132, [300, 158, -310]], [180, [300, 156, -300]], [222, [300, 156, -270]]]), ziel = raumbahn(f, [[0, [420, 160, 0]], [22, [300, 160, 0]], [52, [200, 156, 0]], [112, [204, 150, 0]], [132, [300, 154, 0]], [262, [300, 152, 0]]]);
    const K = auge(blicke(ort, ziel), { F: 1250, mass: 3.6 }), w = new Welt();
    const auf = i => i === 2 ? sanft((f - A1) / 7) * (1 - sanft((f - Z1) / 7)) + feder(f - A1 - 7, 0.08, 0.9, 5) : i === 3 ? sanft((f - A2) / 8) * (1 - sanft((f - NIMMT - 14) / 7)) : 0;
    const deko = [];
    for (let i = -4; i < 22; i++) for (let j = 0; j < 3; j++) { const x = i * 100, y = Y[j], a = j === 1 ? auf(i) : 0; deko.push({ p: [[x - 32, y - 32, 0], [x + 32, y - 32, 0], [x + 32, y + 32, 0], [x - 32, y + 32, 0]], zu: true, fuell: a > 0.02 ? INK : WEISS, w: 5 }); if (a <= 0.02) deko.push(Lin([[x - 10, y - 22, 0], [x + 10, y - 22, 0]], 9)); const n = j === 1 ? i + 1 : j === 2 ? i + 41 : i + 81; if (n > 0) deko.push(...ziffern(n, x, y + 38)); }
    w.flaeche([[-460, 0, 0], [2260, 0, 0], [2260, 322, 0], [-460, 322, 0]], { fuell: WEISS, w: 6, innen: [0, 100, 20], deko });
    w.flaeche([[-460, 322, 0], [2260, 322, 0], [2260, 322, 40], [-460, 322, 40]], { fuell: WEISS, w: 5, innen: [0, 100, 20] });
    w.flaeche([[-460, 0, -130], [2260, 0, -130], [2260, 0, 0], [-460, 0, 0]], { fuell: WEISS, w: 5, innen: [0, -10, -50] });
    let s = w.malen(K); if (f < 40) return s;
    // vor der Wand: Brett, Inhalt, Klappe
    const P = (x, y, z) => K.p([x, y, z]), klappe = (x, a) => { if (a <= 0.02) return ""; const v = a * 115 * Math.PI / 180, y1 = 192 - 64 * Math.cos(v), z1 = -64 * Math.sin(v), q = [P(x - 32, 192, 0), P(x + 32, 192, 0), P(x + 32, y1, z1), P(x - 32, y1, z1)]; return eck(q.map(e => [e[0], e[1]]), WEISS, 5); };
    const brett = (x, r) => { if (r <= 0) return ""; const t = -34 * r, a = P(x - 30, 130, 0), b = P(x + 30, 130, 0), c = P(x + 30, 130, t), d = P(x - 30, 130, t), e = P(x + 30, 126, t), g = P(x - 30, 126, t); return eck([a, b, c, d].map(q => q.slice(0, 2)), WEISS, 5) + eck([d, c, e, g].map(q => q.slice(0, 2)), WEISS, 5); };
    // dritte Klappe: ein ganzer Korb
    const r3 = sanft((f - A1 - 5) / 9) * (1 - sanft((f - Z1 + 9) / 9)); let vor = "";
    if (r3 > 0) {
      const q = P(200, 131, -22 * r3), m = q[2]; s += klipp(id + "a", `M0,0H1920V${r1(P(200, 192, -40)[1])}H0Z`, "") + brett(200, r3);
      const korb = (f < A1 + 6 ? "" : [[-17, -30], [0, -33], [17, -30], [-9, -42], [9, -43], [0, -52]].map(([a, b], i) => apfel(a * m, b * m, 9.6 * m, WEISS, 30 * i, 5)).join("") + form(`M${-27 * m},${-27 * m}H${27 * m}L${22 * m},0H${-22 * m}Z`, WEISS, 5) + strich([0, 1].map(i => `M${r1(-25.6 * m + i * 1.6 * m)},${r1((-18 + 9 * i) * m)}H${r1(25.6 * m - i * 1.6 * m)}`).join("") + [-16, -5, 6, 17].map(a => `M${a * m},${-27 * m}V0`).join(""), 3.5));
      s += bei(q[0], q[1], korb, ` scale(${r1(0.55 + 0.45 * r3)})`);
      for (let i = 0; i < 7; i++) { const t = f - A1 - 9 - 3.2 * i; if (t < 0) continue; const e = i % 2 ? 1 : -1, x = q[0] + e * (30 + 7 * t * (1 + 0.7 * zufall(i + 2))), y = q[1] - 46 * m - 13 * t + 1.7 * t * t; if (y < 1240) vor += apfel(x, y, 9.6 * m, WEISS, e * 16 * t, 5); }
    }
    // vierte Klappe: genau ein Apfel
    const r4 = sanft((f - A2 - 6) / 12) * (1 - sanft((f - NIMMT - 6) / 8)), q4 = P(300, 131, -20), m4 = q4[2], hebt = sanft((f - NIMMT) / 18); let ap = null;
    if (f > A2 + 5) { s += brett(300, r4); const p0 = [q4[0], q4[1] - 12 * m4]; ap = [mische(p0[0], p0[0] + 150, hebt), mische(p0[1], p0[1] - 60, hebt) - 40 * Math.sin(Math.PI * hebt)]; const gr = sanft((f - A2 - 6) / 12); if (f < NIMMT - 1) s += apfel(ap[0], ap[1], 13 * m4 * (0.55 + 0.45 * gr), GRUEN, mische(-60, 0, gr), 5.5) + (gr > 0.98 ? schlag(f - A2 - 18, ap[0], ap[1], 17 * m4, 10, 0, PI2, 30, 6) : ""); }
    s += vor + klappe(200, auf(2)) + klappe(300, auf(3));
    // große Hand: klopft, winkt ab, klopft, nimmt den Apfel
    const H = (q) => handZeichnen({ g: 0.62, strich: 7, arm: 1700, ...q });
    if (f < 126) {
      const rein = sanft((f - 42) / 12), ab = sanft((f - 70) / 9), wieder = sanft((f - 92) / 10), weg_ = sanft((f - 112) / 12), z = P(214, 146, 0), k = klopft(f, L1), x = mische(mische(mische(1900, z[0] + 120, rein), 1500, ab), 1330, wieder) + 900 * weg_, y = mische(mische(mische(1200, z[1] + 70, rein), 960, ab), 700, wieder) + 600 * weg_, wi = 9 * Math.sin((f - 96) * 0.7) * klemme((f - 98) / 5) * klemme((114 - f) / 5);
      s += H({ haltung: wieder > 0 ? handMischen("faust", "offen", wieder) : "faust", ansicht: [0, mische(180, 0, wieder), 0], links: false, an: "mitte", x: x - 26 * k, y: y - 20 * k, dreh: mische(-46, -14, wieder) + wi }).ganz;
      L1.forEach(t => { s += schlag(f - t, z[0], z[1] - 40, 90, 6, -2.7, -0.9, 34, 6); });
    } else {
      const rein = sanft((f - 122) / 9), ab = sanft((f - 146) / 9), kommt = sanft((f - 168) / 15), z = P(314, 146, 0), k = klopft(f, L2);
      if (kommt <= 0) { s += H({ haltung: "faust", ansicht: "ruecken", an: "mitte", x: mische(mische(1900, z[0] + 120, rein), 1960, ab) - 26 * k, y: mische(mische(1200, z[1] + 70, rein), 1300, ab) - 20 * k, dreh: -46 }).ganz; L2.forEach(t => { s += schlag(f - t, z[0], z[1] - 40, 90, 6, -2.7, -0.9, 34, 6); }); }
      else { const r = 13 * m4, zu = sanft((f - NIMMT + 8) / 8), h = H({ haltung: handMischen("offen", "greift", zu), ansicht: "seite", an: [70, 70, 150], x: ap[0] + 700 * (1 - kommt) + 0.2 * r, y: ap[1] + 420 * (1 - kommt), dreh: -58, vor: ["daumen"] }); s += h.ganz + (f >= NIMMT - 1 ? apfel(ap[0], ap[1], r, GRUEN, 0, 5.5) + h.vorn : ""); }
    }
    return s;
  });
})();

/* ---- 1051 Haus ohne Flur ---- */
const p105haus = (() => {
  const id = "p105h", KL = [22, 78, 132], ZU = [64, 120, 999], B = 130, H1 = 125, TIEF = 138, SX = -28, SZ = -112;
  const raus = (f, i) => { const u = sanft((f - KL[i] - 5) / 13), z = sanft((f - ZU[i]) / 11); return TIEF * u * (1 - z) + (f > KL[i] + 18 && z === 0 ? 3 * feder(f - KL[i] - 18, 1.4, 0.9, 5) : 0); };
  return motiv(id, 262, (f, R) => {
    const ort = raumbahn(f, [[0, [-470, 205, -660]], [30, [-430, 200, -480]], [60, [-410, 200, -460]], [92, [-360, 262, -470]], [126, [-340, 220, -470]], [172, [-70, 128, -372]], [262, [-52, 124, -350]]]), ziel = raumbahn(f, [[0, [0, 130, 0]], [30, [-60, 80, -60]], [60, [-60, 80, -60]], [92, [50, 130, -50]], [126, [30, 110, -40]], [170, [62, 66, -70]], [262, [62, 66, -70]]]);
    const K = auge(blicke(ort, ziel), { F: 1250, mass: 2.6 }), w = new Welt(), fl = (p, o) => w.flaeche(p, o);
    const X0 = -195, X1 = 195, O = 250;
    fl([[-330, 0, -250], [330, 0, -250], [330, 0, 200], [-330, 0, 200]], { fuell: WEISS, w: 5, innen: [0, -20, 0] });
    fl([[-330, 0, -250], [330, 0, -250], [330, -12, -250], [-330, -12, -250]], { fuell: WEISS, w: 5 }); fl([[-330, 0, -250], [-330, 0, 200], [-330, -12, 200], [-330, -12, -250]], { fuell: WEISS, w: 5 });
    w.quader([X0, X1], [0, O], [0, 170], { seite: { v: INK, l: R }, w: 5, ohne: "uo" });
    // Dach
    fl([[X0, O, 0], [X1, O, 0], [X1 - 60, O + 90, 60], [X0 + 60, O + 90, 60]].map((p, i) => i < 2 ? [p[0] + (i ? 12 : -12), p[1], -12] : p), { fuell: R, w: 5, innen: [0, O, 100] }); fl([[X0 - 12, O, -12], [X0 - 12, O, 180], [X0 + 60, O + 90, 110], [X0 + 60, O + 90, 60]], { fuell: WEISS, w: 5, innen: [0, O, 90] });
    w.quader([80, 112], [O + 40, O + 130], [40, 74], { fuell: WEISS, w: 5, seite: { o: INK } });
    // sechs Zimmer, drei fahren heraus: Küche unten links, Bad oben rechts, Büro unten rechts
    const lade = { "0,0": 0, "2,1": 1, "2,0": 2 };
    for (let c = 0; c < 3; c++) for (let r = 0; r < 2; r++) {
      const x0 = X0 + B * c, x1 = x0 + B, y0 = r * H1, y1 = y0 + H1, n = lade[c + "," + r], a = n === undefined ? 0 : Math.max(0, raus(f, n)), z = -2 - a, D = [], F = (u, v, b, h, fuell = WEISS, wi = 4) => ({ p: [[x0 + u, y0 + v, z], [x0 + u + b, y0 + v, z], [x0 + u + b, y0 + v + h, z], [x0 + u, y0 + v + h, z]], zu: true, fuell, w: wi });
      const vor_ = [x0 + 65, y0 + 60, z + 20], griff_ = n !== undefined ? [F(49, 18, 32, 8, INK, 2)] : [];
      if (a <= 1) { D.push(F(18, 44, 94, 62, R), Lin([[x0 + 65, y0 + 44, z], [x0 + 65, y0 + 106, z]], 3), Lin([[x0 + 18, y0 + 75, z], [x0 + 112, y0 + 75, z]], 3), ...griff_); fl([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], { fuell: WEISS, w: 5, deko: D, innen: vor_ }); }
      else { const tl = (u0, u1, v0, v1, k, d = []) => fl([[x0 + u0, y0 + v0, z], [x0 + u1, y0 + v0, z], [x0 + u1, y0 + v1, z], [x0 + u0, y0 + v1, z]], { fuell: WEISS, w: 5, kanten: k, deko: d, rang: 0 });
        tl(0, 130, 0, 44, [true, true, false, true], griff_); tl(0, 18, 44, 106, [false, true, false, true]); tl(112, 130, 44, 106, [false, true, false, true]); tl(0, 130, 106, 125, [false, true, true, true]); w.linie([[x0 + 18, y0 + 44, z - 0.4], [x0 + 112, y0 + 44, z - 0.4], [x0 + 112, y0 + 106, z - 0.4], [x0 + 18, y0 + 106, z - 0.4], [x0 + 18, y0 + 44, z - 0.4]], 5); }
      if (a > 4) {
        w.quader([x0 + 3, x1 - 3], [y0, y0 + 6], [z + 1, 0], { fuell: WEISS, w: 5, ohne: "" });
        fl([[x1 - 3, y0 + 6, z], [x1 - 3, y0 + 6, 0], [x1 - 3, y1 - 6, 0], [x1 - 3, y1 - 6, z]], { fuell: WEISS, w: 5, deko: n === 1 ? [1, 2, 3, 4].map(i => Lin([[x1 - 3, y0 + 6 + 22 * i, z], [x1 - 3, y0 + 6 + 22 * i, 0]], 2.5)) : [] });
        w.bei({ ort: [x0, y0 + 6, z] }, () => {
          if (n === 0) { // Küche: Herd, Topf mit Dampf
            w.quader([70, 122], [0, 50], [30, 82], { fuell: WEISS, seite: { v: WEISS }, w: 5, deko: { l: [feld(8, 6, 36, 28, INK, 3), Lin([[8, 41], [44, 41]], 3)] } }); w.walze(96, 56, 17, 50, 72, { fuell: INK, deckel: WEISS, w: 4 });
            w.ding([96, 90, 56], k => { const q = k.p([x0 + 96, y0 + 84, z + 56]), m = q[2]; return bei(q[0], q[1], [0, 1, 2].map(i => { const t = ganz(f / 26 + i / 3, 1); return ring((8 * Math.sin(i * 4 + f / 9)) * m, -30 * t * m, (3 + 6 * Math.sin(Math.PI * t)) * m, WEISS, 4); }).join("")); });
            w.quader([12, 44], [0, 34], [34, 100], { fuell: WEISS, w: 5 });
          } else if (n === 1) { // Bad: jemand duscht
            const schreck = sanft((f - KL[1] - 13) / 5), p = [74, 4, 66], ab = x => [x0 + x[0], y0 + 6 + x[1], z + x[2]];
            w.quader([42, 108], [0, 42], [36, 98], { fuell: WEISS, w: 5, ohne: "uo" }); w.linie([[118, 0, 66], [118, 112, 66], [88, 112, 66]], 9);
            w.person(p, { wer: "dutt", blick: mische(180, 326, schreck), lid: 0, ...(schreck > 0.4 ? MIENE.staunt : MIENE.froh), arme: [{ zu: [74 - 14, mische(88, 50, schreck), 50], hand: "locker" }, { zu: [74 + 16, mische(88, 54, schreck), 48], hand: "locker" }] });
            w.ding([74, 44, 30], k => { const q = k.p([x0 + 74, y0 + 50, z + 40]), m = q[2]; return [[-28, 2, 11], [-13, -4, 13], [3, -1, 12], [18, -5, 13], [30, 2, 10]].map(([a, b, r]) => ring(q[0] + a * m, q[1] + b * m, r * m, WEISS, 4)).join(""); });
            w.ding([74, 100, 60], k => { const q = k.p([x0 + 88, y0 + 112, z + 66]), m = q[2]; return strich([-10, -3, 4, 11].map((a, i) => { const t = ganz(f * 3.4 + i * 9, 28); return `M${r1(q[0] + (a - 3) * m)},${r1(q[1] + (6 + t) * m)}v${r1(9 * m)}`; }).join(""), 3); });
          } else { // Büro: Tisch, Regal, jemand reicht das Blatt
            w.quader([76, 122], [0, 46], [20, 118], { fuell: WEISS, w: 5, deko: { l: [Lin([[49, 0], [49, 46]], 3)] } }); w.quader([92, 116], [46, 70], [72, 112], { fuell: INK, w: 3 }); w.quader([84, 108], [46, 52], [30, 58], { fuell: WEISS, w: 4 });
          }
        });
      }
    }
    // Klingelbrett auf einem Pfosten
    w.quader([SX - 46, SX - 38], [0, 40], [SZ - 4, SZ + 4], { fuell: WEISS, w: 4 }); const druck = i => f > KL[i] - 2 && f < KL[i] + 6;
    w.quader([SX - 48, SX - 36], [40, 84], [SZ - 17, SZ + 17], { fuell: WEISS, w: 5, deko: { r: [], v: [], l: [] } });
    const KNOPF = [[-7, 73], [-7, 62], [-7, 51]];
    // Besuch: klingelt, schaut, bekommt das Blatt
    const gibt = sanft((f - 166) / 12), hat = sanft((f - 190) / 12), schritt = sanft((f - 150) / 12), da = f >= 158, U = (a, b, t) => a.map((v, i) => mische(v, b[i], t));
    const dr = KL.reduce((a, t) => Math.max(a, sanft((f - t + 9) / 7) * (1 - sanft((f - t - 6) / 7))), 0), i = f < 50 ? 0 : f < 104 ? 1 : 2, knopf = [SX - 35, KNOPF[i][1], SZ + KNOPF[i][0]], VX = mische(SX, 8, schritt), VZ = mische(SZ, -84, schritt), blick = f < KL[0] + 8 ? 270 : raumbahn(f, [[KL[0] + 8, 270], [KL[0] + 18, 300], [KL[1] - 14, 300], [KL[1] - 6, 270], [KL[1] + 8, 270], [KL[1] + 20, 380], [KL[2] - 14, 380], [KL[2] - 5, 270], [KL[2] + 8, 270], [152, 420], [262, 438]]);
    const ruhe = [VX + 12, 32, VZ - 14], blatt = [[44, 60, -84], [VX + 26, 60, VZ - 6]], hB = U(blatt[0], blatt[1], hat), vr = Math.PI / 180, seit = (s, v, h) => [VX + s * Math.cos(blick * vr) + v * Math.sin(blick * vr), h, VZ + s * Math.sin(blick * vr) - v * Math.cos(blick * vr)];
    const g1 = gibt > 0 ? { zu: U(seit(17, 6, 32), [hB[0] - 6, hB[1], hB[2]], gibt), hand: "locker", lage: "vorn" } : { zu: U(seit(17, 5, 32), knopf, dr), hand: dr > 0.5 ? "zeigen" : "locker", lage: "vorn" };
    w.person([VX, 0, VZ], { wer: "pferdeschwanz", blick, lid: MENSCH.lid(f, 4), ...(f > KL[1] + 16 && f < KL[2] - 8 ? { ...MIENE.staunt } : f > 176 ? MIENE.froh : f > KL[0] + 14 && f < KL[1] - 12 ? MIENE.ratlos : MIENE.ruhig), arme: [gibt > 0 ? { zu: seit(-17, 5, 32), hand: "locker" } : { zu: seit(-17, 5, 32), hand: "locker" }, g1] });
    if (raus(f, 2) > 40) {
      const zz = -0.5 - raus(f, 2), g2 = sanft((f - 160) / 12) * (1 - sanft((f - 194) / 10)), px = 77, pz = zz + 56, h0 = [px - 10, 6 + 34, pz - 15], winkt = sanft((f - 204) / 10) * 1;
      w.person([px, 6, pz], { wer: "runde-brille", blick: 276, lid: MENSCH.lid(f, 7), ...(f > 164 ? MIENE.froh : MIENE.ruhig), arme: [{ zu: winkt > 0 ? U(h0, [px - 32, 66 + 3 * Math.sin(f / 3) * klemme((240 - f) / 14), pz - 24], winkt) : U(h0, [hB[0] + 6, hB[1], hB[2]], g2), hand: winkt > 0.4 ? "offen" : "locker", lage: "vorn" }, { zu: [px - 6, 40, pz + 16], hand: "locker" }] });
      if (g2 > 0.05 || hat > 0) { const c = hat > 0 ? hB : U(h0, blatt[0], g2); w.ding([c[0], c[1], c[2] - 3], k => { const q = k.p(c), m = q[2]; return bei(q[0], q[1] - 7 * m, kiste(-9 * m, -13 * m, 18 * m, 25 * m, WEISS, 5) + strich([0, 1].map(j => `M${-5 * m},${(-6 + 5 * j) * m}H${5 * m}`).join(""), 3.5) + ohne(-5 * m, 4 * m, 10 * m, 4.5 * m, GRUEN), dreh(-5)); }); }
    }
    // Knöpfe und Klingeln
    w.ding([SX - 60, 62, SZ - 22], () => ""); let s = w.malen(K);
    KL.forEach((t, j) => { const q = K.p([SX - 40, 84, SZ]); s += schlag(f - t, q[0], q[1] - 6, 26, 5, -2.6, -0.5, 24, 5); });
    return s;
  });
})();

/* ---- 1052 Waschstraße für Tabellen ---- */
const p105wasch = (() => {
  const id = "p105w", Y = 850, BU = 1180, GE = 2060, AUS = 2900, B = 470, H0 = 350;
  const px = f => raumbahn(f, [[0, 380], [34, 720], [58, 1010], [100, 1330], [122, 1760], [158, 2230], [190, AUS], [262, AUS]]);
  const mine = mime(["traurig", { bx: 0.6 }], [[34, 8, ["angst", { bx: 0.8, by: -0.3 }]], [60, 5, ["kneift", {}]], [76, 6, ["lacht", {}]], [104, 7, ["ruhig", { bx: 0.6 }]], [130, 5, ["kneift", { mk: -0.8, mo: 0.4 }]], [166, 8, ["staunt", { bx: -0.4, by: 0.4 }]], [194, 9, ["froh", { bx: 0, by: 0 }]], [216, 9, ["selig", {}]]], 2);
  const FLECK = Array.from({ length: 13 }, (_, i) => [zufall(i + 3) * B - B / 2, -zufall(i + 31) * H0, 22 + 26 * zufall(i + 12)]);
  /* Tabelle auf einem Wagen; schief −1 bis 1 verzieht Zeilen und Spalten, wind biegt sie */
  const tabelle = (f, R, sauber, schief, wind) => {
    const P = (u, v) => { const y = -v * H0, bieg = wind * Math.sin(v * Math.PI * 0.9) * (28 + 9 * Math.sin(f * 1.3 + v * 5)); return [(u - 0.5) * B * (1 + 0.06 * schief * Math.sin(v * 4)) + 74 * schief * v + bieg + 16 * schief * Math.sin(u * 7 + v * 5), y - 46 * schief * (u - 0.5) + 13 * schief * Math.sin(v * 6 + u * 9)]; };
    const lin_ = (a, b) => zieh(Array.from({ length: 9 }, (_, i) => P(mische(a[0], b[0], i / 8), mische(a[1], b[1], i / 8)))), rand = [[0, 0], [1, 0], [1, 1], [0, 1]], d = rand.map((q, i) => lin_(q, rand[(i + 1) % 4]).slice(i ? 1 : 0)).join("L") + "Z", kopf = lin_([0, 0.8], [1, 0.8]) + "L" + lin_([1, 1], [0, 1]).slice(1) + "Z";
    let s = `<path d="${d}" fill="${WEISS}"/>` + `<path d="${kopf}" fill="${INK}"/>` + strich([0.25, 0.5, 0.75].map(u => lin_([u, 0], [u, 0.8])).join("") + [0.2, 0.4, 0.6].map(v => lin_([0, v], [1, v])).join(""), 4) + strich([0.06, 0.31, 0.56, 0.81].map(u => lin_([u, 0.9], [u + 0.12, 0.9])).join(""), 7, WEISS);
    const gr = sanft((f - 200) / 5), feldd = lin_([0.75, 0.2], [1, 0.2]) + "L" + lin_([1, 0.4], [0.75, 0.4]).slice(1) + "Z"; if (gr > 0) s += `<path d="${feldd}" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(5 * LW)}"/>`;
    s += strich(d, 6.5);
    const m = P(0.5, 0.52); s += gesicht(m[0], m[1], 1.9, mine(f), { w: 6.5, ab: 36, mund: 50 });
    // Staub sitzt auf der Tabelle und geht mit der Zeit ab
    FLECK.forEach(([a, b, r], i) => { const q = klemme(sauber * 1.5 - 0.5 * zufall(i + 50)); if (q >= 1) return; const k = P(a / B + 0.5, -b / H0); const u = r * (1 - q) * 1.25; if (Math.abs(a) < 120 && b < -120 && b > -270) return; s += `<path d="M${r1(k[0] - u)},${r1(k[1])}q${r1(u * 0.1)},${r1(-u * 0.9)} ${r1(u * 0.8)},${r1(-u * 0.6)}q${r1(u * 0.7)},${r1(-u * 0.7)} ${r1(u * 1.1)},${r1(u * 0.2)}q${r1(u * 0.6)},${r1(u * 0.7)} ${r1(-u * 0.5)},${r1(u * 0.9)}q${r1(-u * 0.9)},${r1(u * 0.5)} ${r1(-u * 1.4)},${r1(-u * 0.5)}Z" fill="${R}" stroke="${INK}" stroke-width="${r1(2.5 * LW)}"/>`; });
    if (sauber < 0.2) for (let i = 0; i < 7; i++) { const t = ganz(f / 30 + i / 7, 1); s += ring(-B / 2 - 20 - 150 * t, -40 - 260 * zufall(i) - 40 * t, 24 * Math.sin(Math.PI * t) * (1 - sauber / 0.2) + 0.1, R, 2.5); }
    return s; };
  const walze = (f, x, y, h, e) => { const n = 15, Z = q => Array.from({ length: 2 * n + 1 }, (_, i) => [x + q * ((i % 2 ? 92 : 66) + 5 * Math.sin(f * 0.9 + i * 2)), y - h + h * i / (2 * n)]), l = [...Z(-1), ...Z(1).reverse()], v = ganz(f * 9 * e, 92); return strich(`M${x},${y - h - 70}V${y + 30}`, 26) + klipp(id + "b" + (e > 0 ? 1 : 2), zieh(l) + "Z", ohne(x - 110, y - h - 10, 220, h + 20, WEISS) + Array.from({ length: Math.ceil(h / 92) + 3 }, (_, i) => { const yy = y - h - 120 + v + 92 * i; return `<path d="M${x - 110},${r1(yy + 70)}L${x + 110},${r1(yy)}v40L${x - 110},${r1(yy + 110)}Z" fill="${INK}"/>`; }).join("")) + form(zieh(l) + "Z", "none", 5); };
  const portal = (x, b, R) => kiste(x - b / 2, 170, b, 120, WEISS, 6) + strich(`M${x - b / 2 + 24},208H${x + b / 2 - 24}`, 4);
  return motiv(id, 262, (f, R) => {
    const x = px(f), K = { x: raumbahn(f, [[0, 720], [30, 860], [62, 1130], [104, 1330], [132, 1880], [160, 2160], [192, 2640], [214, AUS - 40], [262, AUS - 40]]), y: raumbahn(f, [[0, 560], [62, 600], [104, 600], [160, 600], [214, 610], [262, 610]]), z: raumbahn(f, [[0, 0.95], [30, 1], [62, 1.42], [104, 1.36], [132, 1.12], [160, 1.3], [192, 1.02], [214, 1.34], [262, 1.34]]) };
    const sauber = klemme((f - 58) / 46), gerade = sanft((f - 122) / 40), schief = (1 - gerade) * (1 + 0.1 * Math.sin(f / 5)) + feder(f - 192, 0.16, 0.7, 7), wind = sanft((f - 120) / 8) * (1 - sanft((f - 158) / 10)), ruettelt = f > 56 && f < 106 ? 7 * Math.sin(f * 1.5) : 0;
    return kam(K, () => {
      // Boden mit Schiene
      let s = steg(-200, 3700, Y, Y + 110, 60, 26) + strich(`M-100,${Y + 52}H3700`, 12) + strich(`M-100,${Y + 52}H3700`, 4, WEISS);
      // Halle: Rückwände der beiden Stationen, Pfeiler
      const halle = (a, b) => kiste(a, 210, b - a, Y - 210, R, 6) + strich(Array.from({ length: Math.floor((b - a) / 120) }, (_, i) => `M${a + 120 * (i + 1)},290V${Y}`).join(""), 3);
      s += halle(860, 1560) + halle(1760, 2480);
      // Schild vorn: schiefe Tabelle, Pfeil, gerade Tabelle
      s += strich("M560,850V420", 12) + kiste(420, 300, 280, 130, WEISS, 5) + strich("M452,334l64,14l-6,62l-62,-14ZM450,366l62,13M482,341l-5,62M544,366h40m-14,-13l14,13l-14,13", 5) + kiste(604, 334, 66, 62, WEISS, 5) + strich("M604,365H670M637,334V396", 4);
      // Rückseite der Bürste und Tropfen
      s += walze(f, BU - 130, Y - 60, 420, 1);
      const wagen = kiste(-190, -34, 380, 34, INK, 5) + [-130, 130].map(a => ring(a, 12, 24, WEISS, 5) + strich(`M${a - 14 * Math.cos(x / 24)},${r1(12 - 14 * Math.sin(x / 24))}L${r1(a + 14 * Math.cos(x / 24))},${r1(12 + 14 * Math.sin(x / 24))}`, 4)).join("");
      s += bei(x + ruettelt * 0.4, Y + 16, wagen + bei(0, -34, tabelle(f, R, sauber, schief, wind), dreh(ruettelt * 0.25)));
      // Schaum und Bürste davor
      if (f > 50 && f < 116) for (let i = 0; i < 16; i++) { const t = ganz(f / 26 + zufall(i), 1), k = klemme((f - 50) / 8) * klemme((116 - f) / 10); s += ring(BU + 40 + (zufall(i + 9) - 0.5) * 560, Y - 40 - 420 * zufall(i + 20) - 60 * t, (10 + 20 * zufall(i + 4)) * Math.sin(Math.PI * t) * k + 0.1, WEISS, 3.5); }
      s += walze(f, BU + 190, Y - 40, 440, -1);
      s += portal(1210, 760, R) + kiste(830, 170, 60, Y - 170 + 60, WEISS, 6) + kiste(1530, 170, 60, Y - 170 + 60, WEISS, 6) + strich([0, 1, 2, 3, 4, 5].map(i => { const t = ganz(f * 9 + i * 57, 190); return `M${960 + 100 * i},${r1(300 + t)}v26`; }).join(""), 4.5);
      // Gebläse: schwarze Düse von der Seite, Luftstriche
      s += form(`M${GE - 330},470L${GE - 200},520V700L${GE - 330},750Z`, INK, 5) + kiste(GE - 370, 460, 50, 300, WEISS, 5);
      if (wind > 0.05) s += strich(Array.from({ length: 7 }, (_, i) => { const t = ganz(f * 34 + i * 170, 620), y = 500 + 38 * i; return `M${r1(GE - 180 + t)},${y}q40,${-10 * Math.cos(i)} 80,0t60,0`; }).join(""), 5 * wind);
      s += portal(2120, 780, R) + kiste(1730, 170, 60, Y - 170 + 60, WEISS, 6) + kiste(2450, 170, 60, Y - 170 + 60, WEISS, 6);
      s += schlag(f - 201, AUS + 0.375 * B, Y - 18 - 0.3 * H0, 80, 10, 0, PI2, 34, 6);
      if (f > 200) s += [[-330, -330], [320, -390], [-300, -90]].map(([a, b], i) => { const t = Math.sin(Math.PI * klemme((f - 202 - 5 * i) / 22)); return t > 0.05 ? bei(AUS + a, Y + b, form("M0,-34Q5,-5 34,0Q5,5 0,34Q-5,5 -34,0Q-5,-5 0,-34Z", WEISS, 4), ` scale(${r1(t)})`) : ""; }).join("");
      return s;
    });
  });
})();

/* ---- 1053 Klopfen in der Muffe ---- */
const p105muffe = (() => {
  const id = "p105m", Y = 520, D = 92, MU = [560, 1240, 1920], TX = 2640, HALT = 74, V = 17, POCH = [70, 82, 88, 104, 110], AUF = 146;
  const lauf_ = f => f < HALT ? V * f : V * HALT + V * 3 * (1 - Math.exp(-(f - HALT) / 3)), S0 = lauf_(999);
  const klopf = f => POCH.reduce((a, t) => a + feder(f - t, 1, 1.5, 2.6), 0);
  const paket = (x, y, b, w = 0) => bei(x, y, kiste(-b / 2, -b / 2, b, b, WEISS, 5) + strich(`M${-b * 0.09},${-b / 2}V${-b * 0.14}H${b * 0.09}V${-b / 2}M${b * 0.12},${b * 0.24}h${b * 0.24}M${b * 0.12},${b * 0.35}h${b * 0.16}`, 3.5), dreh(w));
  const kopf = mime([{ da: 1, bx: -0.4, by: 0.2 }, "angst"], [[AUF + 14, 8, ["verlegen", { bx: -0.8, by: 0 }]], [AUF + 40, 8, { bx: 0.6, by: 0.3 }], [AUF + 62, 8, ["verlegen", { bx: -0.6 }]]], 3);
  return motiv(id, 262, (f, R) => {
    const K = { x: raumbahn(f, [[0, 700], [60, 1700], [84, 1880], [116, 1900], [142, 1900], [176, 2560], [204, 2600], [226, 2270], [262, 2270]]), y: raumbahn(f, [[0, 560], [60, 560], [84, 560], [142, 590], [176, 650], [204, 650], [226, 590], [262, 590]]), z: raumbahn(f, [[0, 1.05], [60, 1.45], [84, 1.75], [116, 1.5], [142, 1.5], [176, 1.25], [204, 1.25], [226, 0.98], [262, 0.98]]) };
    const kl = klopf(f), auf = sanft((f - AUF) / 9), s0 = lauf_(f), voll = 1 - 0.42 * klemme((f - HALT - 20) / 180);
    return kam(K, () => {
      let s = "";
      // Stützen und Boden
      s += steg(-200, 3300, 930, 990, 60, 26) + [240, 900, 1580, 2230].map(x => kiste(x - 13, Y + D, 26, 930 - Y - D, WEISS, 5) + kiste(x - 46, 912, 92, 18, INK, 3)).join("");
      // Rohr: Fenster mit Paketen
      s += kiste(-300, Y - D, 2820, 2 * D, WEISS, 6);
      const fen = [[60, 460], [700, 1130], [1390, 1800], [2050, 2400]], pak = Array.from({ length: 26 }, (_, i) => { const x = 2330 + 60 - S0 + s0 - 150 * i + 0; return x > -320 && x < 2560 ? paket(x, Y + 28 + (f < HALT ? 3 * Math.abs(Math.sin(s0 / 48 + i)) : 0), 92, f < HALT ? 4 * Math.sin(s0 / 48 + i) : 3 * (zufall(i) - 0.5)) : ""; }).join("");
      fen.forEach(([a, b], i) => { s += klipp(id + "f" + i, `M${a},${Y - 64}H${b}V${Y + 78}H${a}Z`, ohne(a, Y - 64, b - a, 142, R) + pak) + kiste(a, Y - 64, b - a, 142, "none", 5) + strich(`M${a + 22},${Y - 44}h60`, 4); });
      // Muffen; die dritte beult sich beim Klopfen
      const muffe = (x, k) => { const b = 96 + 5 * Math.abs(k), h = D + 24 + 10 * Math.max(0, k); return form(`M${x - b},${Y - h}Q${x},${r1(Y - h - 26 * Math.max(0, k))} ${x + b},${Y - h}V${Y + h}H${x - b}Z`, WEISS, 6) + strich(`M${x - b + 24},${Y - h}V${Y + h}M${x + b - 24},${Y - h}V${Y + h}`, 4) + [-1, 1].flatMap(a => [-0.72, 0, 0.72].map(c => ring(x + a * (b - 12), Y + c * h, 5.5, INK, 0))).join(""); };
      s += muffe(MU[0], 0) + muffe(MU[1], 0);
      const mx = MU[2] + 2.2 * kl; s += muffe(mx, kl);
      // Klappe in der dritten Muffe
      s += kiste(mx - 58, Y - 62, 116, 124, auf > 0 ? INK : WEISS, 5);
      if (auf > 0.3) { const r = sanft((f - AUF - 5) / 10); s += klipp(id + "k", `M${mx - 56},${Y - 260}H${mx + 56}V${Y + 60}H${mx - 56}Z`, bei(mx + 2, Y + 74 - 74 * r, form("M-48,-38L-20,-48L6,-40L46,-50L50,-6L42,20L49,50L8,44L-22,52L-50,42L-42,8Z", WEISS, 5) + strich("M-48,-38L-26,-22L-44,8M46,-50L30,-30L42,20M-22,52L-14,36", 3) + gesicht(0, -8, 0.78, kopf(f), { w: 4.5, ab: 26, mund: 40 }), dreh(6 + 3 * Math.sin(f / 7)))); }
      { const w = auf * 118 * Math.PI / 180, bx = 116 * Math.cos(w), dy = 26 * Math.sin(w); s += eck([[mx + 58, Y - 62], [mx + 58, Y + 62], [mx + 58 - bx, Y + 62 + dy], [mx + 58 - bx, Y - 62 + dy * 0.4]], WEISS, 5); if (auf < 0.4) s += kiste(mx - 46, Y - 12, 12, 34, INK, 3); }
      POCH.forEach(t => { s += schlag(f - t, mx, Y - 20, 150, 7, -2.7, -0.44, 40, 7); });
      // Vorrat und Ausgang: läuft immer weiter
      const TY = 350, TH = 330; s += kiste(2520, Y - 30, 40, 60, WEISS, 5) + kiste(TX - 130, TY, 330, TH, WEISS, 6);
      const HOEH = Math.ceil(voll * 6 * 1), rutsch = ganz(f / 20, 1), menge = voll * 18;
      s += klipp(id + "t", `M${TX - 126},${TY + 4}H${TX + 196}V${TY + TH - 4}H${TX - 126}Z`, ohne(TX - 130, TY, 330, TH, R) + Array.from({ length: 21 }, (_, i) => { const r = Math.floor(i / 3), c = i % 3; if (i > menge) return ""; return paket(TX - 80 + 108 * c + (r % 2 ? 12 : -8), TY + TH - 48 - 92 * r + 0, 88, 5 * (zufall(i) - 0.5)); }).join("")) + kiste(TX - 130, TY, 330, TH, "none", 6) + strich(`M${TX - 108},${TY + 22}v70`, 4);
      s += kiste(TX + 200, TY + TH - 124, 76, 104, WEISS, 5) + kiste(TX + 270, TY + TH - 136, 26, 128, INK, 4);
      s += ring(TX + 238, TY + TH - 164, 19, GRUEN, 5) + strich(`M${TX + 238},${TY + TH - 144}v18`, 6);
      // die Pakete fallen auf ein Band und fahren davon, im selben Takt vorher und nachher
      s += kiste(TX + 250, 826, 700, 34, INK, 5) + [0, 1, 2, 3, 4].map(i => ring(TX + 300 + 140 * i, 860, 24, WEISS, 5)).join("") + [TX + 330, TX + 800].map(a => kiste(a - 12, 872, 24, 58, WEISS, 4)).join("");
      for (let i = 0; i < 6; i++) { const n = ganz(f, 26) + 26 * i, x0 = TX + 300, yb = 780; if (n < 8) s += paket(mische(TX + 230, x0 + 24, n / 8), TY + TH - 72, 84, 4); else { const t = Math.min((n - 8) / 11, 1), x = x0 + 24 + 30 * t + Math.max(0, n - 19) * 9; if (x < 3560) s += paket(x, mische(TY + TH - 72, yb, t * t), 84, 4 * (1 - t)); } }
      // Figur: kommt, legt das Ohr an, öffnet die Klappe
      const G = 4.6, FY = 960, ST = MU[2] - 158, L = spiel(f, { wer: "bauhelm", x: 560, y: FY, g: G, blick: 90, saat: 4 }, [[0, "geh", 1520, { dauer: 66 }], [90, "geh", ST, { dauer: 24 }]]), ohr = sanft((f - 116) / 9) * (1 - sanft((f - AUF + 8) / 8)), greiftt = sanft((f - AUF + 9) / 8), los = sanft((f - AUF - 12) / 10), zeigt_ = sanft((f - 214) / 8);
      const kl0 = [mx + 58 - 116 * Math.cos(auf * 118 * Math.PI / 180) + 8, Y + 6 + 26 * Math.sin(auf * 118 * Math.PI / 180)];
      s += stelle({ ...L, lehne: (L.lehne || 0) + 12 * ohr + 4 * greiftt * (1 - los), kopf: { neig: 9 * ohr }, ...(ohr > 0.5 ? { augen: "zu", mund: "ruhig" } : f > AUF + 6 ? (f > AUF + 34 ? MIENE.froh : MIENE.staunt) : f > POCH[0] ? MIENE.staunt : MIENE.froh), ...(f >= 114 ? { arme: [{}, f < AUF - 9 ? { von: {}, nach: { zu: [MU[2] - 34, Y + 84], hand: "offen" }, t: ohr, hand: "offen" } : { von: { zu: [MU[2] - 34, Y + 84], hand: "offen" }, nach: { zu: los > 0 ? [MU[2] - 40, Y + 92] : [Math.min(kl0[0], ST + 128), kl0[1]], hand: los > 0 ? "offen" : "faust" }, t: greiftt, hand: los > 0 ? "offen" : "faust" }] } : {}) }).svg;
      return s;
    });
  });
})();

/* ---- 1054 Breite Sanduhr, enge Mitte ---- */
const p105sanduhr = (() => {
  const id = "p105u", M = 960, O = 170, U = 930, N = 550, G = 3.5, FY = 1010, ZUG = [[50, 22, 170, 300], [88, 24, 300, 480], [128, 26, 480, 690]], T = 15;
  const weite = f => ZUG.reduce((v, [ab, n, a, b]) => f < ab ? v : mische(a, b, sanft((f - ab) / n)) + 12 * feder(f - ab - n, 1, 0.8, 5), 170);
  const glas = w => `M${M - w},${O}C${M - w},${mische(400, 330, klemme((w - 170) / 520))} ${M - 15},${mische(440, 470, klemme((w - 170) / 520))} ${M - 15},${N}C${M - 15},${mische(660, 630, klemme((w - 170) / 520))} ${M - w},${mische(700, 770, klemme((w - 170) / 520))} ${M - w},${U}H${M + w}C${M + w},${mische(700, 770, klemme((w - 170) / 520))} ${M + 15},${mische(660, 630, klemme((w - 170) / 520))} ${M + 15},${N}C${M + 15},${mische(440, 470, klemme((w - 170) / 520))} ${M + w},${mische(400, 330, klemme((w - 170) / 520))} ${M + w},${O}Z`;
  return motiv(id, 262, (f, R) => {
    const K = fahre(f, { x: M, y: 600, z: 4 }, [26, 24, { x: M, y: 580, z: 1.08 }], [118, 34, { x: M, y: 580, z: 0.84 }], [162, 20, { x: M, y: 600, z: 2.7 }], [206, 22, { x: M, y: 580, z: 0.84 }]);
    const w = weite(f), zieht = ZUG.reduce((a, [ab, n]) => Math.max(a, sanft((f - ab + 10) / 8) * (1 - sanft((f - ab - n) / 6))), 0);
    return kam(K, () => {
      let s = steg(-190, 2110, FY - 34, FY + 44, 60, 24);
      const d = glas(w), sand = 300 + 10 * Math.sin(w / 60), kegel = 34 + 0.1 * f, kb = Math.min(w - 8, 120 + 0.35 * f + 0.12 * w);
      s += klipp(id + "g", d, ohne(-200, 0, 2400, 1080, WEISS) + form(`M-200,${sand}H${M - 80}Q${M},${sand + 46} ${M + 80},${sand}H2200V${N + 8}H-200Z`, R, 4.5) + form(`M${M - kb},${U + 4}Q${M - 30},${U - kegel} ${M},${U - kegel - 4}Q${M + 30},${U - kegel} ${M + kb},${U + 4}Z`, R, 4.5));
      // ein Korn nach dem anderen, im selben Takt
      for (let i = 0; i < 3; i++) { const t = ganz(f, T) + T * i, y = N + 6 + 0.42 * t * t; if (y < U - kegel - 8) s += eck([[M - 7, y - 7], [M + 7, y - 7], [M + 7, y + 7], [M - 7, y + 7]].map(([a, b]) => [a, b]), WEISS, 3.5); }
      s += form(d, "none", 6) + strich(`M${M - w + 26},${O + 34}C${M - w + 28},${O + 90} ${M - w * 0.86},${O + 120} ${M - w * 0.78},${O + 150}`, 4);
      // Rahmen: Platten und Pfosten wachsen mit
      const P = w + 62; s += kiste(M - P - 34, O - 44, 2 * P + 68, 44, INK, 5) + kiste(M - P - 34, U, 2 * P + 68, 44, INK, 5) + [-1, 1].map(e => kiste(M + e * P - 13, O, 26, U - O, WEISS, 5)).join("");
      // Hals: Manschette, am Ende die grüne Stelle
      const gr = f >= 184; s += [-1, 1].map(e => kiste(M + e * 26 - 11, N - 24, 22, 48, gr ? GRUEN : WEISS, 4.5)).join("") + schlag(f - 184, M, N, 62, 10, 0, PI2, 26, 5);
      // zwei Figuren ziehen an Griffen
      [-1, 1].forEach((e, k) => {
        const x = v => M + e * (v + 62 + 118), blick = e < 0 ? 90 : 270, P0 = spiel(f, { wer: k ? "bauhelm" : "pferdeschwanz", x: x(170), y: FY, g: G, blick, saat: 3 + k }, ZUG.map(([ab, n, a, b]) => [ab, "geh", x(b), { dauer: n, fest: blick, schritt: 18 }])), griff = [M + e * (w + 62 + 34), FY - 46 * G], fest = f < 158, los = sanft((f - 200) / 12);
        s += strich(`M${M + e * (w + 62)},${griff[1] - 26}H${griff[0]}V${griff[1] + 26}H${M + e * (w + 62)}`, 15) + strich(`M${M + e * (w + 62)},${griff[1] - 26}H${griff[0]}V${griff[1] + 26}H${M + e * (w + 62)}`, 6, WEISS);
        const halt = [{ zu: [griff[0], griff[1] - 8], hand: "faust", lage: "vorn" }, { zu: [griff[0], griff[1] + 6], hand: "faust" }], vor = k ? 1 : 0, q = { ...P0, lehne: -13 * zieht, ...(zieht > 0.4 ? MIENE.muehe : f > 154 ? MIENE.ratlos : MIENE.ernst), arme: vor ? [halt[1], halt[0]] : halt };
        if (los > 0) { const kopf_ = [P0.x + e * -6 * 0 + e * -1 * -4, FY - 98 * G]; q.arme = vor ? [{ von: halt[1], nach: {}, t: los }, { von: halt[0], nach: { zu: [P0.x - e * 34 * G * 0 + e * -30 * G, FY - 70 * G], hand: "zeigen" }, t: los, hand: "zeigen", lage: "vorn" }] : [{ von: halt[0], nach: { zu: [P0.x + e * 15 * G, FY - 90 * G + 5 * Math.sin(f / 2.6) * klemme((238 - f) / 10)], hand: "offen" }, t: los, hand: "offen", lage: "vorn" }, { von: halt[1], nach: {}, t: los }]; }
        s += stelle(q).svg; if (zieht > 0.6) s += strich(`M${P0.x + e * 14 * G},${FY - 104 * G}l${e * 14},-14M${P0.x + e * 19 * G},${FY - 94 * G}l${e * 20},-6`, 5);
      });
      return s;
    });
  });
})();

/* ---- 1055 Pakete im Flaschenhals ---- */
const p105flasche = (() => {
  const id = "p105f", M = 540, B = 148, LOS = 132, DREH = 112;
  // Platz im Stau, Drehung; 0 ist das mittlere
  const PL = [[1226, 540, 45], [1108, 408, 17], [1110, 676, -14], [936, 330, 6], [948, 548, -8], [930, 760, 4], [758, 420, -5], [766, 640, 9]], WEG = [0, 1, 2, 4, 3, 5, 6, 7];
  const druck = f => [36, 56, 76, 94].reduce((a, t) => a + (f > t && f < t + 14 ? Math.sin(Math.PI * (f - t) / 14) : 0), 0);
  const M0 = mime(["froh", { bx: 0.8 }], [[26, 5, ["staunt", { bx: 0.6 }]], [36, 6, ["kneift", {}]], [102, 6, ["skeptisch", { bx: -0.2, by: 0.8 }]], [DREH, 5, ["kneift", { mk: 0.2 }]], [LOS - 4, 8, ["lacht", {}]], [190, 9, ["froh", { bx: 0 }]]], 2);
  const M1 = mime(["froh", { bx: 0.8 }], [[30, 6, ["grimmig", { bx: 0.7, by: 0.6 }]], [98, 6, ["skeptisch", { bx: 0.6, by: 0.8 }]], [LOS + 4, 9, ["froh", { bx: 0.7 }]]], 5), M2 = mime(["froh", { bx: 0.8 }], [[30, 6, ["angst", { bx: 0.7, by: -0.6 }]], [104, 6, ["traurig", { bx: 0.6, by: -0.5 }]], [LOS + 14, 9, ["froh", { bx: 0.7 }]]], 8), GES = [M0, M1, M2];
  return motiv(id, 262, (f, R) => {
    const K = fahre(f, { x: 1000, y: 545, z: 0.98 }, [24, 22, { x: 1150, y: 545, z: 1.62 }], [128, 30, { x: 1500, y: 545, z: 1.06 }], [176, 40, { x: 1880, y: 560, z: 0.9 }]);
    const ort = k => {
      const [px, py, pw] = PL[k], rein = 1 - Math.pow(1 - klemme(f / (24 + k)), 2), n = WEG.indexOf(k), t = f - LOS - 10 * n, dr = k === 0 ? 45 * (1 - sanft((f - DREH) / 13)) : pw, p = druck(f) * (k ? 9 : 5), nah = f >= LOS && t < 0 ? sanft((f - LOS - 10 * n + 26) / 24) : 0;
      let x = px - 330 * (1 - rein) + p, y = mische(py, M + (py - M) * 0.92, 0) - p * Math.sign(py - M) * 0.4, w = dr + (1 - rein) * 30 * (k % 2 ? 1 : -1) + (f > 34 && f < 108 ? 1.6 * Math.sin(f * 1.3 + k * 2) : 0);
      if (k && nah) { x += 90 * nah; }
      if (t > 0) { const z = 2560 - 178 * n, x0 = x, v = Math.min(1, t / 46), l = 1 - Math.pow(1 - v, 1.7), xx = mische(x0, z, l), q = sanft((xx - x0) / Math.max(60, 1240 - x0)); x = xx; y = mische(y, M + 12, q); w = mische(w, 0, q); if (x > 1720) y = M + 12 + 22 * klemme((x - 1720) / 40) ** 2; }
      return [x, y, w, t];
    };
    return kam(K, () => {
      let s = "";
      // Band rechts vor dem Hals
      s += kiste(1730, M + 108, 1100, 40, INK, 5) + Array.from({ length: 8 }, (_, i) => ring(1790 + 140 * i, M + 150, 26, WEISS, 5)).join("") + [1850, 2560].map(x => kiste(x - 15, M + 172, 30, 330, WEISS, 5) + kiste(x - 52, M + 494, 104, 20, INK, 3)).join("");
      // Flasche liegt auf zwei Böcken, vorn aufgeschnitten
      s += [420, 900].map(x => form(`M${x - 90},1042L${x - 60},880H${x + 60}L${x + 90},1042Z`, WEISS, 5)).join("");
      const innen = `M190,250Q190,206 236,206H1010C1150,206 1190,452 1330,452H1680V628H1330C1190,628 1150,874 1010,874H236Q190,874 190,830Z`;
      s += form("M160,240Q160,172 232,172H1016C1186,172 1214,418 1338,418H1640V396H1700V684H1640V662H1338C1214,662 1186,908 1016,908H232Q160,908 160,840Z", WEISS, 7) + form(innen, R, 5) + strich("M250,268H760M250,300H560", 4.5, WEISS) + ohne(1674, 455, 34, 170, R);
      const paket = k => { const [x, y, w] = ort(k), g = k < 3 ? GES[k](f) : null, st = k === 0 ? druck(f) * 0.05 : druck(f) * 0.03; return bei(x, y, kiste(-B / 2, -B / 2, B, B, WEISS, 5.5) + kiste(-15, -B / 2, 30, 40, k === 0 ? GRUEN : WEISS, 4) + (g ? gesicht(0, 0, 1.16, g, { ab: 29, mund: 42, w: 5 }) : strich("M22,34h36M22,50h22", 4.5)), dreh(w) + ` scale(${(1 - st).toFixed(3)} ${(1 + st).toFixed(3)})`); };
      s += [7, 6, 5, 3, 4, 2, 1, 0].map(paket).join("");
      [36, 56, 76, 94].forEach(t => { s += schlag(f - t - 7, 1236, M, 128, 6, -0.62, 0.62, 28, 5); });
      s += schlag(f - DREH - 11, PL[0][0], M, 118, 11, 0, PI2, 32, 6);
      // große Hand dreht das mittlere Paket
      if (f > 88 && f < 156) {
        const rein = sanft((f - 90) / 16), raus = sanft((f - DREH - 15) / 15), d = 45 * sanft((f - DREH) / 13), zu = sanft((f - 100) / 8) * (1 - sanft((f - DREH - 13) / 6)), a = (100 - d) * Math.PI / 180, r = 96, z = [PL[0][0] + r * Math.cos(a), M + r * Math.sin(a)], q = [z[0] + 260 * (1 - rein) + 320 * raus, z[1] + 760 * (1 - rein) + 700 * raus];
        s += handZeichnen({ haltung: handMischen("offen", "greift", zu), ansicht: "ruecken", an: [40, 60, 60], x: q[0], y: q[1], g: 0.6, dreh: -24 - d * 0.8, strich: 6.6 }).ganz;
      }
      return s;
    });
  });
})();

/* ---- 1056 Becher auf der Bank ---- */
const p105becher = (() => {
  const id = "p105b", X = [600, 960, 1320], G = 4.6, SY = 735, FY = 812, CY = 606, HE = [78, 8];
  // je Figur: nimmt an, hat ihn, gibt ab, los
  const Z = [[20, 34, 58, 74], [74, 88, 114, 130], [130, 146, 999, 1050]], AUS = 176;
  const P0 = [X[0] - 178, CY + 6];
  const becher = f => { let p = raumbahn(Math.min(f, 20), [[0, [X[0] - 330, CY - 40]], [20, P0]]); Z.forEach(([a, b, c, d], i) => { if (f >= a) { p = punkt([X[i] - 180, CY + 6], [X[i] - 36, CY], sanft((f - a) / (b - a))); p[1] -= 26 * Math.sin(Math.PI * klemme((f - a) / (b - a))); } if (f >= c) { const t = klemme((f - c) / (d - c)); p = punkt([X[i] - 36, CY], [X[i] + 180, CY + 6], sanft(t)); p[1] -= 26 * Math.sin(Math.PI * t); } }); return p; };
  const tasse = (f, x, y, R, w = 0, da = 1) => bei(x, y, strich("M44,-20C84,-24 84,38 38,34", 19) + strich("M44,-20C84,-24 84,38 38,34", 9, WEISS) + form("M-48,-46L-40,52Q0,64 40,52L48,-46Z", WEISS, 5.5) + form("M-45,-14L-42,18Q0,30 42,18L45,-14Q0,-2 -45,-14Z", GRUEN, 4.5) + `<ellipse cx="0" cy="-46" rx="48" ry="15" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(5.5 * LW)}"/><ellipse cx="0" cy="${r1(-44 + 0.8 * Math.sin(f / 4))}" rx="40" ry="10.5" fill="${R}" stroke="${INK}" stroke-width="${r1(3 * LW)}"/>`, dreh(w)) + [0, 1, 2].map(i => { const t = ganz(f / 40 + i / 3, 1), a = Math.sin(Math.PI * t); return a > 0.08 ? strich(`M${r1(x - 24 + 24 * i)},${r1(y - 64 - mische(14, 70, da) * t)}q${r1(mische(7, 12, da) * (1 - 2 * (i % 2)))},${r1(-mische(6, 14, da))} 0,${r1(-mische(12, 28, da))}t0,${r1(-mische(12, 28, da))}`, mische(3.5, 5, da) * a) : ""; }).join("");
  return motiv(id, 262, (f, R) => {
    const c = becher(f), K = { x: raumbahn(f, [[0, 960], [20, 800], [58, 720], [96, 960], [146, 1230], [AUS, 1270], [208, 1270], [236, 1080], [262, 1080]]), y: raumbahn(f, [[0, 580], [20, 575], [58, 560], [146, 560], [AUS, 575], [208, 575], [236, 570], [262, 570]]), z: raumbahn(f, [[0, 1.0], [20, 1.2], [58, 1.42], [146, 1.42], [AUS, 2.3], [208, 2.3], [236, 1.16], [262, 1.16]]) };
    return kam(K, () => {
      let s = steg(40, 1880, FY - 100, FY + 36, 110, 26);
      s += strich(`M1700,${FY - 40}V250`, 15) + kiste(1652, 160, 96, 96, WEISS, 5) + kiste(1640, 140, 120, 22, INK, 4) + strich("M1700,176V240M1660,208H1740", 3.5);
      // Bank: Lehne, Sitz, Beine
      s += [520, 780, 1140, 1400].map(x => kiste(x - 10, 540, 20, 200, INK, 3)).join("") + kiste(400, 520, 1120, 44, WEISS, 5) + kiste(400, 584, 1120, 44, WEISS, 5) + kiste(400, 648, 1120, 40, WEISS, 5);
      s += [470, 1450].map(x => kiste(x - 14, SY + 6, 28, FY - SY - 30, INK, 3)).join("") + kiste(380, SY - 14, 1160, 40, WEISS, 5);
      X.forEach((x, i) => {
        const [a, b, cc, d] = Z[i], hatL = sanft((f - a + 9) / 9) * (1 - sanft((f - b - 3) / 8)), hatR = sanft((f - b + 6) / 8) * (1 - sanft((f - d) / 8)), knieL = [x - 13 * G, SY - 14], knieR = [x + 13 * G, SY - 14];
        const guckt = f < a - 12 ? (i ? 326 : 318) : f < b ? mische(320, 360, sanft((f - a - 2) / (b - a - 2))) : f < cc ? 360 : f < d ? mische(360, 402, sanft((f - cc) / 10)) : f < AUS + 24 ? 402 : 398, dabei = f >= b - 2 && f < cc + 2, riecht = i === 1 && f > b + 4 && f < cc - 4 ? sanft((f - b - 4) / 6) * (1 - sanft((f - cc + 10) / 6)) : 0;
        const wer = ["dutt", "afro", "runde-brille"][i], letzt = i === 2 && f > 206, q = { wer, x, y: FY, g: G, blick: ((guckt % 360) + 360) % 360, sitz: [x, SY - 6], saat: 3 * i + 2, beine: [{ fuss: [x - 9 * G, FY] }, { fuss: [x + 9 * G, FY] }], lehne: 0, vor: 0, kopf: { neig: 0, dy: dabei ? 1.4 + 2.4 * riecht : 0 }, ...(dabei ? (riecht > 0.4 ? { augen: "zu", brauen: "hoch", mund: "ruhig" } : letzt ? MIENE.froh : i === 2 ? { ...MIENE.staunt, seh: [0, 1] } : { augen: "punkt", seh: [0, 1], mund: i ? "schief" : "ruhig", brauen: i ? undefined : "hoch" }) : f > d ? { augen: "punkt", mund: "ruhig" } : { augen: "punkt", mund: "ruhig" }) };
        // die Tasse geht von Henkelgriff zu Henkelgriff: Der linke Arm nimmt sie an, der rechte übernimmt und reicht sie weiter
        const hg = [c[0] + HE[0], c[1] + HE[1]]; q.arme = [greif(hg, hatL, { hand: "faust", lage: "vorn" }, { zu: knieL, hand: "locker", lage: "vorn" }), greif(hg, hatR, { hand: "faust", lage: "vorn" }, { zu: knieR, hand: "locker", lage: "vorn" })];
        const r = stelle(q); s += r.svg; q.hatL = hatL; q.hatR = hatR;
        if (hatL > 0.5 || hatR > 0.5 || (i === 0 && f < a)) { if (i > 0 || f >= a - 1) { s += tasse(f, c[0], c[1], R, 0, klemme(Math.min(...X.map(v => Math.abs(c[0] - v))) / 130)); for (const [k, h] of [[0, hatL], [1, hatR]]) if (h > 0.5) s += ring(r.haende[k][0], r.haende[k][1], 5 * G, WEISS, 5); } }
      });
      if (f < 30) { const zur = sanft((f - 20) / 9), h = [c[0] + HE[0] - 420 * zur, c[1] + HE[1] - 20 * zur]; s += unterarm([h[0] - 700, h[1] - 60], h, { g: 5, hand: "faust", daumen: -1 }); if (f < 26) s += tasse(f, c[0], c[1], R) + ring(h[0], h[1], 23, WEISS, 5); }
      if (f > 212) s += schlag(f - 212, c[0], c[1] - 60, 80, 7, -Math.PI, 0, 28);
      return s;
    });
  });
})();

/* ---- 1057 Buch die Fassade hinauf ---- */
const p105fassade = (() => {
  const id = "p105q", N = 6, T0 = 4, TAKT = 33, DY = 330, MX = 960, xf = i => MX + (i % 2 ? 1 : -1) * 285, yf = i => 760 - DY * i, by = i => yf(i) + 10, G = 7;
  // im Takt: 0 bis 9 hinüber ziehen, 11 bis 17 gerade rücken, 21 bis 33 hinaufreichen
  const buch = f => { const p = Math.max(0, f - T0), i = Math.min(N - 1, Math.floor(p / TAKT)), t = p - i * TAKT, e = i % 2 ? 1 : -1, hin = sanft(t / 10), mitte = y => y - DY / 2 - 4; let x = mische(MX, MX + e * 28, hin), y = mische(i ? mitte(by(i - 1)) : by(0) + 60, by(i), hin), w = mische(0, 15 * e, sanft(t / 8)) * (1 - sanft((t - 13) / 4)) + 2.4 * feder(t - 17, 1, 1.1, 4); if (i < N - 1 && t > 21) { const u = sanft((t - 21) / 12); x = mische(x, MX, u); y = mische(by(i), mitte(by(i)), u); } if (i === N - 1 && t > 21) { const u = sanft((t - 21) / 14); x = mische(x, xf(i) + 30, u); y = mische(y, yf(i) + 34, u) - 46 * Math.sin(Math.PI * u); } return { x, y, w, i, t }; };
  const zeichneBuch = (b, R) => bei(b.x, b.y, kiste(-56, -76, 112, 152, INK, 5) + kiste(-40, -76, 96, 152, WEISS, 5) + kiste(-18, -48, 52, 34, R, 4) + strich("M-16,8H34M-16,26H18", 5) + form("M22,72V112L32,100L42,112V72Z", GRUEN, 4.5), dreh(b.w));
  return motiv(id, 262, (f, R) => {
    const b = buch(f), top = yf(N - 1), K = { x: MX, y: raumbahn(f, [[0, 560], [T0 + 24, 640], [T0 + TAKT * 5, by(5) + 40], [T0 + TAKT * 5 + 26, by(5) - 10], [212, by(5) - 10], [241, -150], [262, -150]]), z: raumbahn(f, [[0, 0.82], [T0 + 24, 1.28], [T0 + TAKT * 5, 1.28], [T0 + TAKT * 5 + 26, 1.36], [210, 1.36], [241, 0.4], [262, 0.4]]) };
    if (f > T0 + 24 && f < T0 + TAKT * 5) { const p = (f - T0 - 24) / (TAKT * 5 - 24), q = p; K.y = mische(640, by(5) + 40, q < 0.08 ? q * q / 0.16 / 0.92 * 1 : q > 0.92 ? 1 - (1 - q) * (1 - q) / 0.16 / 0.92 : (q - 0.04) / 0.92); }
    return kam(K, () => {
      let s = "";
      // Fassade: Wand, Gesimse, Dach, Tür und Gehweg
      s += steg(120, 1800, 1110, 1200, 90, 26);
      s += kiste(300, top - 330, 1320, 1130 - top + 330, WEISS, 6);
      s += form(`M250,${top - 330}L420,${top - 560}H1500L1670,${top - 330}Z`, R, 6) + kiste(1240, top - 680, 120, 190, WEISS, 5) + kiste(1222, top - 700, 156, 30, INK, 4);
      s += Array.from({ length: N }, (_, i) => strich(`M300,${yf(i) + 176}H1620`, 3.5) + strich(Array.from({ length: 5 }, (_, j) => { const x = 330 + 1200 * zufall(i * 7 + j), y = yf(i) - 130 + 280 * zufall(i * 5 + j * 3); return Math.abs(x - xf(i)) < 250 || Math.abs(x - MX) < 130 ? "" : `M${r1(x)},${r1(y)}h54m-24,20h48`; }).join(""), 3)).join("");
      // dunkle Fenster auf der anderen Seite bleiben zu
      for (let i = 0; i < N; i++) { const x = 2 * MX - xf(i) + (i % 2 ? -120 : 120), y = yf(i); s += kiste(x - 62, y - 104, 124, 190, R, 5) + strich(`M${x},${y - 104}V${y + 86}M${x - 62},${y - 20}H${x + 62}`, 4) + kiste(x - 78, y + 86, 156, 18, WEISS, 4); }
      for (let i = 0; i < N; i++) { const x = xf(i), y = yf(i), e = i % 2 ? 1 : -1; s += kiste(x - 112, y - 118, 224, 220, INK, 6); s += [-1, 1].map(q => kiste(x + q * 158 - 44, y - 118, 88, 220, WEISS, 5) + strich([0, 1, 2, 3, 4, 5].map(j => `M${x + q * 158 - 32},${y - 96 + 36 * j}h64`).join(""), 3.5)).join("") + kiste(x - 128, y + 102, 256, 24, WEISS, 5); }
      // Hände: eine hält, die zweite rückt gerade; der Arm kommt hinter der Laibung hervor
      const arm = i => {
        const e = i % 2 ? 1 : -1, x = xf(i), y = yf(i), t0 = T0 + TAKT * i, t = f - t0, innen = [x + e * 220, y + 60], innen2 = [x + e * 220, y - 90]; let o = "";
        const nimmt = sanft((t + 13) / 11), gibt = i < N - 1 ? sanft((t - TAKT - 3) / 9) : sanft((t - 38) / 8), aus = f > 216 && i < N - 1 ? sanft((f - 216 - 2 * i) / 9) : 0, seite = i < N - 1 || t < 20 ? 1 : 1;
        const ruhe = [x + e * 150, y + 40], c = Math.cos(b.w * Math.PI / 180), n = Math.sin(b.w * Math.PI / 180), am = (u, v) => [b.x + u * c - v * n, b.y + u * n + v * c], ziel = am(e * 62, 34);
        let h = nimmt > 0 && gibt < 1 ? punkt(punkt(ruhe, ziel, nimmt), ruhe, gibt) : ruhe, wer = nimmt > 0.7 && gibt < 0.3 ? "faust" : "offen";
        if (aus > 0) { h = [x - e * 30, y - 46 + 0]; h = punkt(ruhe, [x - e * 40 + 14 * Math.sin(f / 3 + i) * klemme((246 - f) / 8), y - 40], aus); wer = "offen"; }
        const vis = nimmt > 0 && gibt < 1 || aus > 0, tippt = sanft((t - 9) / 5) * (1 - sanft((t - 19) / 6));
        const kl = q => klipp(id + "h" + i + (q ? "b" : ""), e < 0 ? `M${x - 109},${y - 900}H3000V${y + 900}H${x - 109}Z` : `M${x + 109},${y - 900}H-1000V${y + 900}H${x + 109}Z`, q || o);
        const A = vis ? klipp(id + "h" + i, e < 0 ? `M${x - 109},${y - 900}H3000V${y + 900}H${x - 109}Z` : `M${x + 109},${y - 900}H-1000V${y + 900}H${x + 109}Z`, unterarm([innen[0], innen[1] - 150 * klemme((h[1] - y - 40) / 110)], h, { g: G, hand: wer, daumen: e < 0 ? -1 : 1 })) : "";
        const oben = am(e * 34, -84), z2 = punkt([x + e * 150, y - 90], [oben[0], oben[1] - 26 * Math.abs(Math.sin((t - 11) * 0.7)) * (t > 11 && t < 17 ? 1 : 0)], tippt), C = tippt > 0 ? klipp(id + "k" + i, e < 0 ? `M${x - 109},${y - 900}H3000V${y + 900}H${x - 109}Z` : `M${x + 109},${y - 900}H-1000V${y + 900}H${x + 109}Z`, unterarm(innen2, z2, { g: G, hand: "offen", daumen: e < 0 ? -1 : 1 })) : "";
        return [A, C]; };
      const H = Array.from({ length: N }, (_, i) => arm(i)); s += H.map(q => q[1]).join("") + zeichneBuch(b, R) + H.map(q => q[0]).join("");
      if (b.t > 12 && b.t < 20) s += schlag(b.t - 13, b.x, b.y - 96, 30, 5, -2.6, -0.5, 22);
      return s;
    });
  });
})();

/* ---- 1058 Ruderboot an der Raumstation ---- */
const p105andocken = (() => {
  const id = "p105s", SX = 2560, SY = 520, PX = SX - 262, PY = SY + 130, AN = 164, BUG = 272, TAKT = 34, OFF = AN + 16;
  const bx = f => raumbahn(f, [[0, 330], [40, 720], [80, 1150], [116, 1560], [142, PX - BUG - 120], [AN, PX - BUG]], true) + (f < 130 ? 20 * Math.sin(PI2 * (f - 6) / TAKT) * klemme((130 - f) / 24) : 0);
  /* Ringe und Rümpfe sind Walzen, schräg von oben gesehen: Kanten quer zur Achse sind Bögen */
  const kupplung = (x, seite, fuell) => { const a = x - (seite < 0 ? 26 : 0), b = a + 26, n = seite < 0 ? a : b; return kiste(seite < 0 ? a - 24 : b, -50, 24, 20, INK, 3) + kiste(seite < 0 ? a - 24 : b, 32, 24, 20, INK, 3) + form(`M${a},-74Q${a - 20},0 ${a},74H${b}Q${b - 20},0 ${b},-74Z`, fuell, 5) + form(`M${b},-74Q${b + 20},0 ${b},74Q${b - 20},0 ${b},-74Z`, fuell, 4) + (n ? "" : ""); };
  /* Riemen: Hand h, Dolle d, Blatt auf der anderen Seite; l Verkürzung */
  const riemen = (h, d, blatt) => { const w = Math.atan2(blatt[1] - d[1], blatt[0] - d[0]) * 180 / Math.PI, l = Math.hypot(blatt[0] - d[0], blatt[1] - d[1]); return strich(zieh([h, blatt]), 15) + strich(zieh([h, blatt]), 6, WEISS) + bei(blatt[0], blatt[1], form("M-10,-7L20,-20H86L96,0L86,20H20L-10,7Z", WEISS, 5) + strich("M4,0H70", 3), dreh(w) + ` scale(${r1(klemme(l / 150, 0.3, 1))} 1)`); };
  const wirbel = (x, y, t) => t <= 0 || t >= 1 ? "" : bei(x, y, strich("M-34,0C-30,-26 8,-28 12,-4C14,12 -8,14 -8,2M22,8C34,10 44,2 44,-8", 5 * Math.sin(Math.PI * t) + 0.5), ` scale(${r1(0.7 + 0.5 * t)})`);
  const boot = (f, R) => {
    const p = (f - 6) / TAKT, fest = f >= 118, ph = ganz(p, 1), zug = ph < 0.5 ? sanft(ph / 0.5) : 1 - sanft((ph - 0.5) / 0.5), hoch = ph < 0.5 ? 0 : Math.sin(Math.PI * (ph - 0.5) / 0.5), rein = sanft((f - 114) / 16);
    const g = 3.15, d = [-66, -44], z = mische(zug, 0.62, rein), h0 = [mische(-138, -16, z), mische(-84, -92, z) + 34 * hoch * (1 - rein)], dl = [d[0] - h0[0], d[1] - h0[1]], bl = [mische(d[0] + dl[0] * 2.5, d[0] - 176, rein), mische(d[1] + 118 - 88 * hoch, d[1] - 26, rein)];
    const um = sanft((f - 88) / 9) * (1 - sanft((f - 108) / 8)) + sanft((f - 140) / 9) * (1 - sanft((f - AN - 4) / 8)), jubel = sanft((f - AN - 14) / 10);
    const wink = jubel * (1 - 0) , B = { wer: "runde-brille", x: 30, y: 72, g, blick: mische(272, 350, sanft((f - AN - 6) / 12)), lehne: mische(mische(24, -16, z), 0, jubel), kopf: { dreh: 0 }, lid: MENSCH.lid(f, 2), ...(jubel > 0.5 ? MIENE.froh : um > 0.4 ? MIENE.staunt : MIENE.ruhig), beine: MENSCH.stand(30, 72, 272, g) };
    if (um > 0) B.kopf = { blick: mische(272, 350, um) };
    const nah = { zu: h0, hand: "faust", lage: "vorn" }, fern = { zu: [h0[0] + 6, h0[1] - 12], hand: "faust" };
    const heb = [-34 + 8 * Math.sin(f / 4.5), -262];
    B.arme = jubel > 0 ? [{ von: nah, nach: { zu: [-30, -118], hand: "locker" }, t: jubel, lage: "vorn" }, { von: fern, nach: { zu: [118 + 15 * Math.sin(f / 4) * klemme((236 - f) / 14), -232], hand: "offen" }, t: jubel }] : [nah, fern];
    const P = stelle(B), vorn = riemen(h0, d, bl), hinten = riemen([h0[0] + 6, h0[1] - 12], [d[0] + 12, d[1] - 16], [bl[0] + 24, bl[1] - 34]);
    return hinten + P.svg + ring(P.kopf[0] - 2, P.kopf[1] - 2 * g, 20.5 * g, "none", 4) + strich(`M${r1(P.kopf[0] - 16.5 * g)},${r1(P.kopf[1] - 8 * g)}q${r1(2.4 * g)},${r1(-6.6 * g)} ${r1(8.6 * g)},${r1(-10 * g)}`, 4)
      + kiste(196, -20, 54, 40, WEISS, 5) + kupplung(BUG - 24, 1, f >= AN + 2 ? GRUEN : WEISS)
      + form("M-262,-62C-150,-26 110,-26 238,-78C230,20 180,92 96,100H-168C-226,96 -254,20 -262,-62Z", WEISS, 6) + strich("M-255,-20C-140,14 110,14 229,-26M-240,28C-140,54 100,54 208,24", 3.5) + form("M-262,-62C-150,-26 110,-26 238,-78L236,-56C110,-4 -150,-4 -260,-40Z", INK, 3) + kiste(d[0] - 8, d[1] - 14, 16, 24, INK, 3) + vorn + (rein < 1 ? "" : "");
  };
  /* Sonnenflügel in der Schräge: innen schmal, außen breit, darunter die helle Kante der Platte */
  const fluegel = (x, y, q) => { const L = 470, innen = q < 0 ? x + L : x, P = (u, v) => [innen + q * L * u, y + v * mische(58, 104, u) + q * 34 * u - 22 * u * v]; const e = [P(0, -1), P(1, -1), P(1, 1), P(0, 1)];
    return eck([e[3], e[2], [e[2][0] + 6, e[2][1] + 22], [e[3][0] + 6, e[3][1] + 16]], WEISS, 4) + eck(e, INK, 5) + strich([1, 2, 3, 4, 5].map(i => zieh([P(i / 6, -0.93), P(i / 6, 0.93)])).join("") + zieh([P(0.015, 0), P(0.985, 0)]), 4, WEISS); };
  const station = (f, R) => {
    const luke = sanft((f - AN - 10) / 8), licht = Math.floor(f / 14) % 2;
    let s = strich("M-420,-232H420", 22) + strich("M-420,-232H420", 11, WEISS) + fluegel(-880, -232, -1) + fluegel(410, -232, 1);
    for (const q of [-1, 1]) s += kiste(q < 0 ? -238 : 160, 92, 78, 76, WEISS, 5) + bei(0, 130, kupplung(q * 238, q, q < 0 && f >= AN + 2 ? GRUEN : WEISS)) + bei(0, 0, "", "");
    s += bei(0, 0, kiste(-38, -396, 76, 70, WEISS, 5) + bei(0, 0, kupplung(396, 1, WEISS), " rotate(-90)")) + bei(0, 0, kiste(-38, 326, 76, 70, WEISS, 5) + bei(0, 0, kupplung(396, 1, WEISS), " rotate(90)"));
    s += form("M-160,-250L-96,-334Q0,-356 96,-334L160,-250V250L96,334Q0,356 -96,334L-160,250Z", WEISS, 6);
    // Schattenseite im Raster, Nähte als Bögen um die Walze
    s += form("M112,-226V276L160,250V-250Z", R, 0).replace(/stroke="[^"]+"/, 'stroke="none"') + strich("M-160,-250Q0,-206 160,-250M-160,250Q0,300 160,250M-160,-24Q0,16 160,-24M112,-226V276", 4) + form("M-160,192Q0,240 160,192V226Q0,274 -160,226Z", INK, 3) + strich("M-160,-250L-96,-334Q0,-312 96,-334L160,-250", 4);
    // Fenster und Luke
    s += [[-104, 40, -8], [-14, 54, 6], [74, 36, -6]].map(([x, b, y]) => kiste(x - b / 2, -186 + y, b, 58, INK, 4) + strich(`M${x - b * 0.25},${-154 + y}l${b * 0.4},-20`, 4, WEISS)).join("") + strich("M96,-330V-410M96,-410h34", 6);
    s += kiste(-104, 24, 208, 150, INK, 5);
    if (luke > 0.02) { const B = { wer: "bauhelm", x: -6, y: 292, g: 2.3, blick: 330, lid: MENSCH.lid(f, 9), ...MIENE.froh, arme: [{}, {}], beine: MENSCH.stand(-6, 292, 330, 2.3) }; s += klipp(id + "l", "M-102,26H102V172H-102Z", ohne(-104, 24, 208, 150, INK) + stelle({ ...B, y: 292 + 60 * (1 - luke), beine: undefined }).svg); }
    s += kiste(-104, 24 + 0, 208, 0.1 + 150 * (1 - luke), WEISS, 5) + (luke < 0.7 ? strich(`M-70,${r1(24 + 75 * (1 - luke))}H70`, 6) : "") + kiste(-104, 24, 208, 150, "none", 5);
    return s;
  };
  /* was schon angelegt hat: Badewanne rechts, Rakete oben, Teekanne unten */
  const wanne = R => kupplung(0, 1, WEISS) + kiste(24, -18, 40, 36, WEISS, 5) + form("M44,-66H446Q440,86 360,92H130Q52,86 44,-66Z", WEISS, 6) + kiste(30, -84, 430, 22, WEISS, 5) + form("M110,92l-20,38h38l12,-38ZM350,92l12,38h38l-20,-38Z", INK, 4) + strich("M400,-84V-150H350V-128", 13) + strich("M400,-84V-150H350V-128", 5, WEISS) + [[90, -98, 26], [132, -116, 34], [184, -104, 28], [226, -98, 20]].map(([x, y, r]) => ring(x, y, r, WEISS, 4)).join("") + strich("M96,36Q240,62 398,36", 3.5);
  const rakete = R => bei(0, 0, kupplung(0, 1, WEISS), " rotate(-90)") + kiste(-26, -62, 52, 40, WEISS, 5) + form("M-60,-150L-130,-70V-40L-52,-64ZM60,-150L130,-70V-40L52,-64Z", INK, 5) + form("M-62,-62C-96,-190 -70,-330 0,-410C70,-330 96,-190 62,-62Z", WEISS, 6) + ring(0, -246, 34, INK, 5) + strich("M-13,-240l18,-18", 5, WEISS) + strich("M-78,-150H78M-52,-338H52", 4);
  const kanne = R => bei(0, 0, kupplung(0, 1, WEISS), " rotate(90)") + kiste(-24, 22, 48, 34, WEISS, 5) + strich("M112,150C214,120 214,262 108,246", 26) + strich("M112,150C214,120 214,262 108,246", 14, WEISS) + form("M-100,180L-196,112L-214,132L-120,250Z", WEISS, 5) + form("M-70,78H70C150,130 150,250 84,290H-84C-150,250 -150,130 -70,78Z", WEISS, 6) + form("M-78,78Q0,30 78,78Z", WEISS, 5) + kiste(-64, 290, 128, 16, INK, 4) + strich("M-120,176H120M-124,204H124", 3.5);
  return motiv(id, 262, (f, R) => {
    const x = bx(f), K = { x: raumbahn(f, [[0, 330], [44, 760], [78, 1240], [116, 1760], [150, 2030], [AN, 2060], [190, 2080], [226, SX - 10], [262, SX - 10]]), y: raumbahn(f, [[0, PY - 70], [60, PY - 60], [120, PY - 80], [AN, PY - 84], [190, PY - 84], [226, SY - 20], [262, SY - 20]]), z: raumbahn(f, [[0, 1.75], [40, 1.7], [84, 1.12], [116, 1.0], [AN - 8, 1.36], [190, 1.36], [226, 0.6], [262, 0.6]]) };
    const schaukel = 5 * Math.sin(f / 9) * klemme((AN - f) / 30), kipp = 1.6 * Math.sin(f / 11) * klemme((AN - f) / 30) + feder(f - AN, 1.6, 0.9, 6);
    let s = Array.from({ length: 64 }, (_, i) => { const t = 0.16 + 0.4 * zufall(i + 60), z = 1 + (K.z - 1) * t; return stern(960 + (ganz(zufall(i) * 3400 - K.x * t, 3400) - 1700) * z, 540 + (ganz(zufall(i + 30) * 2000 - (K.y - 600) * t, 2000) - 1000) * z, 5 + 7 * zufall(i + 7)); }).join("");
    s += kam(K, () => {
      let g = "";
      if (K.x + 960 / K.z > SX - 900) g += bei(SX, SY, station(f, R));
      if (f > AN + 8) g += bei(SX + 262, PY, wanne(R)) + bei(SX, SY - 420, rakete(R)) + bei(SX, SY + 420, kanne(R));
      // Wirbel, wo das Blatt durchs Nichts zog
      for (let i = 0; i < 4; i++) { const ab = 6 + TAKT * i + 9; if (ab < 112) g += wirbel(bx(ab) - 40, PY + 104, (f - ab) / 30); }
      g += bei(x, PY + schaukel, boot(f, R), dreh(kipp));
      g += schlag(f - AN - 1, PX, PY, 92, 10, 0, PI2, 40, 6);
      // die Station schwebt gekippt im Raum und wiegt sich leise, das Boot legt in derselben Schräge an
      const neige = -11 * sanft((f - 64) / 66) + 1.5 * Math.sin((f - 64) / 21) * klemme((f - 64) / 40);
      return `<g transform="rotate(${neige.toFixed(2)} ${r1(K.x)} ${r1(K.y)})">${g}</g>`;
    });
    return s;
  });
})();

/* ---- 1059 Wohnwagen am Haus ---- */
const p105wohnwagen = (() => {
  const id = "p105x", B = 780, ER = 930, HK = 900, AN = 88, OFF = 98, GEH = 116, WEG_ = 64, DA = GEH + WEG_, G = 4.5, RUHE = HK + 46;
  const fahrt_ = f => raumbahn(f, [[0, 760], [30, 520], [62, 170], [78, 40], [AN, 0]]);
  const pfanne = (x, y, f, R, w = 0, ei = 0, h = 1) => bei(x, y, strich(`M${r1(44 * h)},-4L${r1(128 * h)},-16`, 17) + form("M-62,-16H62L50,10H-50Z", INK, 5) + (ei >= 0 ? bei(0, -20 - ei, form("M-44,0C-50,-12 -20,-16 0,-13C22,-20 50,-10 42,2C30,10 -34,10 -44,0Z", WEISS, 4) + ring(2, -8, 10, R, 3.5), dreh(ei * 2.4)) : ""), dreh(w)) + [0, 1, 2].map(i => { const t = ganz(f / 34 + i / 3, 1), a = Math.sin(Math.PI * t); return a * h * h > 0.3 ? strich(`M${r1(x - 26 + 26 * i)},${r1(y - 44 - 60 * t)}q${10 - 20 * (i % 2)},-12 0,-24t0,-24`, 4.5 * a) : ""; }).join("");
  return motiv(id, 262, (f, R) => {
    const d = fahrt_(f), rollt = f < AN, wk = rollt ? 1.1 * Math.sin(f * 0.8) * klemme((AN - f) / 14) : 0.9 * feder(f - AN, 1, 0.9, 6), auf = sanft((f - OFF) / 12);
    const K = { x: raumbahn(f, [[0, 1180], [40, 1560], [78, 1090], [AN + 14, 1010], [GEH + 6, 1130], [GEH + 54, 640], [204, 620], [236, 900], [262, 900]]), y: raumbahn(f, [[0, 560], [40, 590], [AN, 600], [204, 610], [236, 560], [262, 560]]), z: raumbahn(f, [[0, 0.94], [40, 1.2], [AN, 1.42], [GEH + 6, 1.4], [GEH + 54, 1.42], [204, 1.42], [236, 0.98], [262, 0.98]]) };
    return kam(K, () => {
      let s = steg(-400, 2900, ER - 26, ER + 60, 60, 26);
      // Haus im Schnitt: Sockel, Zimmer, Tisch, Dach
      s += kiste(40, B, HK - 40, ER - B - 4, WEISS, 5) + strich("M40,830H900M200,786V830M420,786V830M640,786V830M300,830V920M530,830V920M760,830V920", 3.5) + kiste(40, 250, HK - 40, B - 250, WEISS, 6) + form("M-20,256L200,60H740L960,256Z", R, 6) + kiste(240, 20, 90, 120, WEISS, 5);
      s += strich("M430,256V330", 5) + form("M380,384L404,330H456L480,384Z", INK, 4) + kiste(560, 380, 130, 100, WEISS, 5) + strich("M574,466l34,-44l24,26l18,-18l28,36", 4);
      s += kiste(HK - 26, 250, 26, B - 250, WEISS, 5) + kiste(HK - 26, 426, 26, B - 426, auf > 0.02 ? WEISS : INK, 4);
      // Wohnwagen im Schnitt
      const W0 = HK + 46 + d, w = (x, y) => [W0 + x, y]; let c = "";
      c += kiste(0, 330, 760, B - 330, WEISS, 6).replace("<rect", "<rect") + form("M-6,330L60,262H700L766,330Z", R, 6) + kiste(-6, B, 772, 34, INK, 5) + kiste(300, 236, 120, 26, WEISS, 5) + kiste(450, 400, 200, 120, R, 5) + strich("M550,400V520", 4) + strich("M760,800H1700", 20) + strich("M760,800H1700", 9, WEISS);
      c += kiste(380, 636, 150, B - 636, WEISS, 5) + kiste(400, 676, 110, 74, INK, 4) + kiste(372, 620, 166, 18, INK, 4) + kiste(560, 560, 170, 18, WEISS, 5) + [590, 640, 690].map((x, i) => kiste(x - 14, 522 - 6 * (i % 2), 28, 38 + 6 * (i % 2), WEISS, 4)).join("") + kiste(560, 650, 190, B - 650, WEISS, 5) + strich("M655,650V780M640,700v26M670,700v26", 4);
      c += kiste(0, 330, 24, B - 330, WEISS, 5) + kiste(0, 426, 24, B - 426, auf > 0.02 ? WEISS : INK, 4);
      s += bei(W0, 0, bei(0, 0, c, ` rotate(${r1(wk * 0.35)} 380 860)`)) + [250, 400].map(x => ring(W0 + x, ER - 52, 58, INK, 5) + ring(W0 + x, ER - 52, 28, WEISS, 5) + strich([0, 1].map(i => { const a = -d / 58 + i * Math.PI / 2; return `M${r1(W0 + x - 24 * Math.cos(a))},${r1(ER - 52 - 24 * Math.sin(a))}L${r1(W0 + x + 24 * Math.cos(a))},${r1(ER - 52 + 24 * Math.sin(a))}`; }).join(""), 4)).join("");
      // Übergang: Faltenbalg am Wagen, Ring am Haus, rastet ein
      const RI = f >= AN; s += kiste(HK, 404, 20, B - 404 + 14, RI ? GRUEN : WEISS, 5);
      const bal = Array.from({ length: 3 }, (_, i) => kiste(W0 - 26 + 9 * i, 404 + 4 * (i % 2), 9, B - 404 + 14 - 8 * (i % 2), WEISS, 4)).join(""); s += bal;
      if (auf > 0.02) { // offene Türen: der Durchgang ist frei, die Blätter sind hochgefahren
        const oben = 440, h = (B - oben) * auf; s += ohne(HK - 32, B - h, 6 + 28 + 46 + 26, h, WEISS) + strich(`M${HK - 26},${r1(B - h)}H${W0 + 24}`, 5) + strich(`M${HK - 30},${B}H${W0 + 28}`, 6) + [HK + 20, HK + 32].map(x => strich(`M${x},${r1(B - h)}V${B}`, 3)).join(""); }
      s += schlag(f - AN, HK + 24, 404, 34, 8, -Math.PI, 0, 34, 6);
      // Gast am gedeckten Tisch
      const stuhl = strich("M170,560V776M250,692V776", 9) + kiste(158, 680, 104, 20, WEISS, 5); s += stuhl;
      const satt = f > DA + 6, blickt = f > AN && f < DA; s += stelle({ wer: "vollbart", x: 212, y: B, g: G, blick: 58, saat: 6, sitz: [212, 680], ...(satt ? MIENE.froh : f > AN - 2 ? MIENE.staunt : { augen: "punkt", mund: "ruhig" }), beine: [{ fuss: [292, B] }, { fuss: [306, B] }], arme: [{ zu: [352, 606 - 0], hand: "faust", lage: "vorn" }, { zu: [satt ? 344 : 362, satt ? 604 : 606], hand: "faust" }] }).svg;
      s += strich("M352,604V548M344,548v18M360,548v18M352,566H344M352,566H360", 5) + ring(352, 606, 5 * G, WEISS, 5);
      s += kiste(330, 628, 330, 20, WEISS, 5) + strich("M356,648V776M634,648V776", 9) + kiste(380, 580, 32, 48, WEISS, 4);
      // Koch: brät im fahrenden Wagen, trägt die Pfanne hinüber
      const X0 = W0 + 300, ZX = 672, L = f < GEH - 14 ? { wer: "kochmuetze", x: X0, y: B, g: G, blick: 90, saat: 3, beine: MENSCH.stand(X0, B, 90, G), lid: MENSCH.lid(f, 3) } : spiel(f, { wer: "kochmuetze", x: X0, y: B, g: G, blick: 90, saat: 3 }, [[GEH - 12, 12, { blick: 270 }], [GEH, "geh", ZX, { dauer: WEG_ }]]);
      const wirf = [14, 46].reduce((a, t) => a + (f > t && f < t + 20 ? 92 * Math.sin(Math.PI * (f - t) / 20) : 0), 0), ruck = [14, 46].reduce((a, t) => a + (f > t - 6 && f < t + 4 ? 14 * Math.sin(Math.PI * (f - t + 6) / 10) : 0), 0);
      const um = sanft((f - GEH + 12) / 12), stell = sanft((f - DA - 2) / 12), gl = f >= GEH ? 2.5 * Math.sin((f - GEH) * 0.7) * klemme((DA - f) / 6) : 0, amHerd = [X0 + 156, 606 - ruck], trag = [L.x - 190, B - 50 * G + gl], tisch = [486, 616], PF = f < GEH ? punkt(amHerd, trag, um) : punkt(trag, tisch, stell); if (f < GEH) PF[1] -= 60 * Math.sin(Math.PI * um);
      const e = f < GEH ? mische(-1, 1, um) : 1, los = sanft((f - DA - 16) / 10), griff = [PF[0] + -Math.cos(Math.PI * um) * 108, PF[1] - 12], vorn_ = um < 0.5, dreht = um > 0.12 && um < 0.88;
      const hand1 = { zu: griff, hand: "faust", lage: "vorn" }, frei = f > DA + 26, P = { ...L, ...(f > DA ? MIENE.froh : f > AN - 4 && f < GEH - 8 ? MIENE.staunt : MIENE.froh), lehne: (L.lehne || 0) + 5 * stell * (1 - los) + (rollt ? wk * 2 : 0), arme: vorn_ ? [hand1, {}] : [{}, los > 0 ? { von: { zu: griff, hand: "faust" }, nach: { zu: [L.x - 104, B - 58 * G], hand: "offen" }, t: los, hand: "offen", lage: "vorn" } : hand1] };
      const pf = pfanne(PF[0], PF[1], f, R, 0, wirf, -Math.cos(Math.PI * um)), PS = stelle(P);
      s += dreht ? PS.svg + pf + ring(griff[0], griff[1], 5 * G, WEISS, 5) : pf + PS.svg;
      if (f > DA + 14) s += schlag(f - DA - 14, tisch[0], tisch[1] - 30, 82, 7, -Math.PI, 0, 28);
      return s;
    });
  });
})();

Object.assign(EFFEKTE, { p105klappen, p105haus, p105wasch, p105muffe, p105sanduhr, p105flasche, p105becher, p105fassade, p105andocken, p105wohnwagen });
}

/* Hände, Füße und Drehungen glätten (kern/ruhig.js): [Kopf, Glied, von, bis] */
ruhig("p105haus", [
  ["dutt", "reicht1", 85, 92],
  ["pferdeschwanz", "reicht1", 129, 140],
]);
ruhig("p105muffe", [
  ["bauhelm", "hand1", 157, 161],
]);
ruhig("p105sanduhr", [
  ["pferdeschwanz", "reicht1", 52, 70],
  ["bauhelm", "reicht0", 52, 70],
  ["pferdeschwanz", "reicht1", 90, 110],
  ["bauhelm", "reicht0", 90, 110],
  ["pferdeschwanz", "reicht0", 97, 105],
  ["bauhelm", "reicht1", 97, 105],
  ["pferdeschwanz", "reicht1", 130, 152],
  ["bauhelm", "reicht0", 130, 152],
]);
ruhig("p105becher", [
  ["dutt", "reicht0", 0, 11],
  ["dutt", "reicht1", 0, 29],
  ["afro", "reicht0", 0, 65],
  ["afro", "reicht1", 0, 83],
  ["runde-brille", "reicht0", 0, 121],
  ["runde-brille", "reicht1", 0, 141],
  ["dutt", "reicht0", 66, 149],
  ["dutt", "reicht1", 82, 157],
  ["afro", "reicht0", 122, 261],
  ["afro", "reicht1", 138, 261],
  ["dutt", "reicht1", 220, 261],
  ["dutt", "reicht0", 224, 261],
]);
ruhig("p105andocken", [
  ["runde-brille", "reicht0", 0, 12],
  ["runde-brille", "reicht1", 0, 11],
  ["runde-brille", "reicht0", 30, 46],
  ["runde-brille", "reicht1", 33, 45],
  ["runde-brille", "reicht0", 64, 80],
  ["runde-brille", "reicht1", 67, 79],
  ["runde-brille", "reicht0", 98, 114],
  ["runde-brille", "reicht1", 101, 113],
  ["runde-brille", "reicht1", 175, 178],
]);
ruhig("p105wohnwagen", [
  ["vollbart", "reicht0", 0, 16],
  ["vollbart", "reicht0", 93, 107],
  ["kochmuetze", "hand1", 102, 110],
  ["kochmuetze", "hand0", 109, 116],
  ["vollbart", "reicht0", 136, 261],
]);
