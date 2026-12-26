/* Metaphern, Paket 66: Wege hinter der Wand, Liste und Karte (674 bis 676).
   Aufbau: EFFEKTE.md, Bauweise. Alle Motive stehen auf einer Bühne von vorn; 674 und 675 zeigen dieselbe Wand vorher und nachher. */
"use strict";
{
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
const stelle = p => MENSCH.stelle({ strich: 5, ...p });

/* ---- Kleine Helfer ------------------------------------------------------ */
const setze = (g, svg) => { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } };
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const sanft = t => { t = klemme(t); return t * t * (3 - 2 * t); };
const lin = (f, ab, n) => klemme((f - ab) / n);
/* gleichmäßiger Weg mit weichem Anfang und Ende */
const fahrt = (f, ab, n, k = 0.18) => { const t = lin(f, ab, n), v = 1 / (1 - k); return t < k ? v * t * t / (2 * k) : t > 1 - k ? 1 - v * (1 - t) * (1 - t) / (2 * k) : v * (t - k / 2); };
const feder = (n, a = 1, w = 0.8, d = 6) => n < 0 ? 0 : a * Math.exp(-n / d) * Math.sin(n * w);
const strich = (d, w = 4.5, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const form = (d, fill = WEISS, w = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const eck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const kiste = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const ring = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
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

/* ---- Die Wand mit Tapete, Uhr, Landschaft und Porträt (674, 675) --------
   beule: { x, k } Ort und Höhe der Beule, die hinter der Tapete entlangläuft; sie schiebt die Streifen auseinander. */
const WAND = { B: 900, G: 4.7, Y: 262, UHR: [250, 250], BILD: [960, 262, 320, 230], KOPF: [1640, 262, 210, 250] };
const tapete = beule => {
  let d = "";
  for (let x = 40; x < W; x += 102) {
    if (!beule || Math.abs(x - beule.x) > 330) { d += `M${x},0V${WAND.B - 74}`; continue; }
    const p = []; for (let y = 0; y <= WAND.B - 74; y += 18) { const dx = x - beule.x, dy = y - WAND.Y; p.push([x + dx * 0.95 * beule.k * Math.exp(-(dx * dx + dy * dy) / 19000), y]); }
    d += zieh(p);
  }
  let s = strich(d, 2.6);
  if (beule && beule.k > 0.1) { const { x, k } = beule; s += strich(`M${r1(x + 78)},${WAND.Y - 100}Q${r1(x + 78 + 72 * k)},${WAND.Y} ${r1(x + 78)},${WAND.Y + 100}M${r1(x - 84)},${WAND.Y - 92}Q${r1(x - 84 - 54 * k)},${WAND.Y} ${r1(x - 84)},${WAND.Y + 92}`, 5); }
  return s;
};
const boden = () => ohne(0, WAND.B - 74, W, 60, WEISS) + strich(`M0,${WAND.B - 74}H${W}`, 5) + steg(-200, 2120, WAND.B - 30, WAND.B + 54);
/* hängt am Nagel: dreht sich um einen Punkt über der Oberkante */
const gehaengt = ([x, y, b, h], w, svg, hoch = 0) => `<g transform="translate(${r1(x)} ${r1(y - h / 2 - 34 - hoch)}) rotate(${r1(w)})">${strich(`M${-b * 0.3},34L0,0L${b * 0.3},34`, 3)}${ring(0, 0, 6, INK, 0)}<g transform="translate(0 ${34 + h / 2})">${svg}</g></g>`;
const landschaft = id => { const [, , b, h] = WAND.BILD; return kiste(-b / 2, -h / 2, b, h, WEISS, 6) + kiste(-b / 2 + 20, -h / 2 + 20, b - 40, h - 40, WEISS, 3) + form(`M${-b / 2 + 34},${h / 2 - 36}L-60,-36L-8,24L52,-52L${b / 2 - 34},${h / 2 - 36}Z`, `url(#${id})`, 4) + ring(104, -56, 17, WEISS, 4); };
/* Porträt: der Einzige, der etwas merkt. seh: -1 bis 1, gross: erschrocken */
const portraet = (seh, gross = 0) => { const [, , b, h] = WAND.KOPF, r = 9 + 7 * gross; return kiste(-b / 2, -h / 2, b, h, WEISS, 6) + kiste(-b / 2 + 16, -h / 2 + 16, b - 32, h - 32, WEISS, 3) + form(`M-66,${h / 2 - 18}Q-60,34 0,34T66,${h / 2 - 18}Z`, WEISS, 5) + ring(0, -18, 54) + [-20, 20].map(x => gross > 0.1 ? ring(x, -24, r, WEISS, 4) + ring(x + seh * r * 0.45, -24, 6, INK, 0) : ring(x + seh * 8, -24, 6.5, INK, 0)).join("") + strich(gross > 0.4 ? "M-7,10a7,9 0 1 0 14,0a7,9 0 1 0 -14,0" : "M-14,8H14", 5); };
const uhr = (w, hoch = 0, wirbel = 0) => gehaengt([...WAND.UHR, 160, 160], w, ring(0, 0, 80, WEISS, 6) + bei(0, 0, strich("M0,0V-52", 7), dreh(wirbel)) + bei(0, 0, strich("M0,0V-36", 7), dreh(118 + wirbel / 6)) + ring(0, 0, 7, INK, 0), hoch);
/* Sprechblase mit Spitze im Ursprung, breit nach rechts (sx 1) oder links (sx -1) */
const blase66 = (x, y, sx, u, innen) => u <= 0.02 ? "" : `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(u * 100) / 100})"><path d="M0,0L${sx * 22},-52A92,62 0 1 ${sx > 0 ? 1 : 0} ${sx * 62},-40Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${bei(sx * 76, -98, innen)}</g>`;
const HAKEN = strich("M-30,2L-8,24L32,-24", 11), FRAGE = strich("M-17,-16Q-15,-35 3,-35T21,-15Q21,-2 2,4V13", 10) + ring(2, 32, 6.5, INK, 0);
/* Rieselnder Putz unter der Beule */
const riesel = (f, ab, x, n = 5) => { let s = ""; for (let i = 0; i < n; i++) { const t = f - ab - i * 2; if (t < 0) continue; const y = WAND.Y + 90 + 0.62 * t * t, z = WAND.B - 40 + 20 * zufall(i + x); s += ring(x + (zufall(i * 3 + x) - 0.5) * 120, Math.min(y, z), 5 + 4 * zufall(i + 2 * x), WEISS, 3); } return s; };

/* ---- 674 Es rumpelt hinter der Wand ------------------------------------- */
const p66rumpelt = (() => {
  const { B, G } = WAND, id = "p66a", AB = 72, N = 92, L = -260, R = 2240;
  const wo = f => mische(L, R, lin(f, AB, N)), wann = x => AB + N * (x - L) / (R - L), TU = wann(WAND.UHR[0]), TB = wann(WAND.BILD[0]), TK = wann(WAND.KOPF[0]);
  const redet = (f, ab, n, a, b) => { const l = []; for (let i = 0; i < n; i++) l.push([ab + i * 24, 9, i % 2 ? b : a]); return l; };
  return {
    n: 222,
    baue(svg) { [this.g] = lagen(svg, id); this.boden = boden(); },
    zeige(f) {
      const x = wo(f), an = f > AB && f < AB + N;
      let s = tapete(an ? { x, k: 1 } : null);
      s += uhr(feder(f - TU, 16, 0.7, 9), 46 * Math.sin(Math.PI * lin(f, TU - 2, 11)), 360 * weg(f, TU, 26));
      // Das Bild springt hoch und bleibt schief hängen
      const u = lin(f, TB - 2, 13), w = f < TB - 2 ? 0 : mische(0, -13, sanft(u * 1.6)) + (f > TB + 6 ? feder(f - TB - 6, 11, 0.55, 11) : 0);
      s += gehaengt(WAND.BILD, w, landschaft(id), 58 * Math.sin(Math.PI * u));
      const seh = f < TU - 8 ? 0 : f < TK - 6 ? -1 : f < TK + 16 ? mische(-1, 1, lin(f, TK - 6, 10)) : mische(1, 0, weg(f, 192, 8));
      s += gehaengt(WAND.KOPF, feder(f - TK, 9, 0.7, 9), portraet(seh, weg(f, TU - 8, 6)), 38 * Math.sin(Math.PI * lin(f, TK - 2, 11)));
      s += this.boden + riesel(f, TU, 330) + riesel(f, TB, 960, 7) + riesel(f, TK, 1560);
      // Beide reden zugleich, keiner dreht sich um
      const arm = (a, b) => ({ arme: [{ winkel: a, hand: "offen" }, { winkel: b, hand: "offen" }] });
      const huepf = (x0, p) => { const t = f - wann(x0); return t > 0 && t < 9 ? 9 * Math.sin(Math.PI * t / 9) : 0; };
      const A = spiel(f, { wer: "halbglatze", x: 470, y: B + 12, g: G, blick: 72, saat: 3, ...MIENE.ruhig, mund: "lachen", ...arm([26, 62], [20, 40]) }, [...redet(f, 8, 8, { ...arm([58, 58], [26, 60]), kopf: { neig: 4 }, mund: "lachen" }, { ...arm([30, 82], [44, 66]), kopf: { neig: -3 }, mund: "ruhig" })]);
      const Z = spiel(f, { wer: "zwei-knoten", x: 1450, y: B + 12, g: G, blick: 288, saat: 6, ...MIENE.ratlos, ...arm([20, 40], [26, 70]) }, [...redet(f, 14, 8, { ...arm([44, 70], [40, 84]), kopf: { neig: -5 }, mund: "klein" }, { ...arm([24, 60], [62, 56]), kopf: { neig: 4 }, mund: "schief" })]);
      const ha = huepf(470), hz = huepf(1450);
      s += stelle(A).svg + stelle(Z).svg;
      s += blase66(556, 372 - ha, 1, weg(f, 12, 12), HAKEN) + blase66(1364, 372 - hz, -1, weg(f, 18, 12), FRAGE);
      setze(this.g, s);
    }
  };
})();

/* ---- 675 Das Loch hinter dem Bild --------------------------------------- */
const p66loch = (() => {
  const { B, G, Y } = WAND, id = "p66b", X = WAND.BILD[0], AB = 92, N = 58, L = X - 60, R = 2300;
  const wann = x => AB + 8 + N * (x - L) / (R - L), TK = wann(WAND.KOPF[0]);
  const RAND = [[-236, -24], [-214, -92], [-150, -112], [-96, -150], [-28, -132], [44, -156], [104, -124], [176, -120], [204, -64], [240, -8], [212, 58], [168, 104], [90, 118], [34, 148], [-48, 126], [-112, 134], [-178, 100], [-206, 44]].map(([a, b]) => [X + a, Y + b]);
  return {
    n: 232,
    baue(svg) {
      [this.g] = lagen(svg, id); this.boden = boden();
      let z = ""; for (let r = 0; r < 8; r++) { z += `M${X - 260},${Y - 170 + r * 44}h520`; for (let x = X - 260 + (r % 2) * 55; x < X + 260; x += 110) z += `M${x},${Y - 170 + r * 44}v44`; }
      this.hohl = ohne(X - 260, Y - 170, 520, 340, `url(#${id})`) + strich(z, 2.4) + strich(`M${X - 260},${Y - 96}Q${X},${Y - 58} ${X + 260},${Y - 104}`, 7) + strich(`M${X - 260},${Y + 84}H${X + 260}`, 100, INK) + strich(`M${X - 260},${Y + 84}H${X + 260}`, 90, WEISS) + strich(`M${X - 260},${Y + 60}H${X + 260}`, 3);
      // das leere Schild am Rohr, Platz für eine Bezeichnung
      this.schild = kiste(X - 138, Y - 64, 276, 78, WEISS, 5) + strich(`M${X - 96},${Y - 64}V${Y - 96}M${X + 96},${Y - 64}V${Y - 88}`, 5) + strich(`M${X - 96},${Y + 14}V${Y + 34}M${X + 96},${Y + 14}V${Y + 34}`, 5);
    },
    zeige(f) {
      const bx = mische(L, R, lin(f, AB + 8, N)), an = f > wann(X + 250) && f < AB + 8 + N;
      let s = tapete(an ? { x: bx, k: lin(f, wann(X + 250), 4) } : null) + uhr(0);
      const kx = mische(X - 420, X + 420, lin(f, AB - 12, 26));
      s += `<clipPath id="${id}c"><polygon points="${ecken(RAND)}"/></clipPath><g clip-path="url(#${id}c)">${this.hohl}${Math.abs(kx - X) < 410 ? bei(kx, Y + 84, `<path d="M-44,-30H44V30H-44Z" fill="${GRUEN}" stroke="${INK}" stroke-width="5"/><path d="M-60,-36h16v72h-16zM44,-36h16v72h-16z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + strich("M-24,-9H24M-24,9H10", 4) + strich("M-78,-14h-50M-74,14h-70", 4)) : ""}${this.schild}</g><polygon points="${ecken(RAND)}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
      // Porträt am anderen Ende der Wand: jetzt hängt es schief
      const u = lin(f, TK - 2, 12), w = f < TK - 2 ? 0 : mische(0, 15, sanft(u * 1.6)) + (f > TK + 6 ? feder(f - TK - 6, -10, 0.55, 11) : 0);
      const seh = f < AB - 8 ? -0.6 : f < TK - 5 ? -1 : f < TK + 20 ? mische(-1, 1, lin(f, TK - 5, 9)) : mische(1, -1, weg(f, 176, 10));
      s += gehaengt(WAND.KOPF, w, portraet(seh, weg(f, AB - 4, 6)), 54 * Math.sin(Math.PI * u)) + this.boden + riesel(f, TK, 1560, 7);
      // das alte Bild lehnt unten an der Wand
      s += bei(1236, B - 156, landschaft(id), " rotate(-4)");
      const nick = f > 30 && f < 72 ? 9 * Math.pow(Math.sin(Math.PI * (f - 30) / 21), 2) : 0;
      const P = spiel(f, { wer: "runde-brille", x: 560, y: B + 12, g: G, blick: 66, saat: 2, ...MIENE.ruhig, seh: [0.7, -0.7], arme: hueften(560, B + 12, G) }, [[24, 8, { ...MIENE.froh, augen: "punkt", seh: [0.7, -0.7] }], [74, 8, { seh: [0.8, -0.5], mund: "ruhig" }],
        [Math.round(wann(1300)), 8, { ...MIENE.staunt, seh: [1, -0.4], blick: 78 }], [Math.round(TK) + 14, 10, { ...MIENE.sorge, mund: "schief", seh: [1, -0.4] }], [Math.round(TK) + 38, 12, { blick: 20, arme: ZUCKT, ...MIENE.ratlos, seh: [0, 0] }]]);
      s += stelle({ ...P, kopf: { neig: nick } }).svg;
      setze(this.g, s);
    }
  };
})();

/* ---- 676 Aus der Liste geschüttelt -------------------------------------- */
const p66karte = (() => {
  const B = 846, G = 4.6, X = 330, id = "p66c", Q = 25;
  const ORTE = [[820, 170], [1130, 120], [1440, 150], [1760, 190], [960, 350], [1290, 300], [1620, 380], [800, 560], [1100, 520], [1420, 560], [1770, 600], [1240, 720]];
  /* achtundzwanzig Verbindungen, keine läuft über einen fremden Punkt; die erste fällt zuerst und bleibt grün */
  const WEGE = [[1, 5], [8, 11], [5, 2], [10, 6], [9, 11], [4, 8], [8, 5], [9, 6], [0, 4], [4, 5], [6, 3], [2, 6], [7, 4], [1, 2], [7, 8], [10, 3], [1, 4], [9, 5], [3, 2], [0, 1], [0, 5], [8, 9], [10, 9], [5, 6], [0, 7], [7, 11], [5, 7], [10, 11]];
  const HIEB = [40, 82, 118], Z = WEGE.length, OBEN = 34, ZEILE = 11.2, LANG = OBEN + Z * ZEILE + 22, BREIT_ = 236;
  /* Zeile i: fällt beim Hieb k ab, von unten nach oben */
  const zeileVon = i => i ? Z - 1 - i : Z - 1, ab = i => i === 0 ? HIEB[0] + 5 : i < 12 ? HIEB[1] + 4 + (i - 1) * 1.6 : HIEB[2] + 4 + (i - 12) * 1.7, FLUG = 17;
  const rand = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.max(Math.abs(dx), Math.abs(dy)), l = Math.hypot(dx, dy), k = (Q + 6) / m; return [a[0] + dx * k, a[1] + dy * k, b[0] - dx * k - dx / l * 3, b[1] - dy * k - dy / l * 3]; };
  const ENDEN = WEGE.map(([a, b]) => rand(ORTE[a], ORTE[b]));
  const pfeil = ([x0, y0, x1, y1], u, gruen) => { const w = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, l = Math.hypot(x1 - x0, y1 - y0), k = 24 * u; return bei(x0, y0, gruen ? `<path d="M0,-5H${r1(l - k)}V${r1(-15 * u - 5)}L${r1(l)},0L${r1(l - k)},${r1(15 * u + 5)}V5H0Z" fill="${GRUEN}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` : strich(`M0,0H${r1(l - k * 0.7)}`, 4.5) + (u > 0.05 ? `<path d="M${r1(l)},0L${r1(l - k)},${r1(-10 * u)}V${r1(10 * u)}Z"/>` : ""), dreh(w)); };
  return {
    n: 232,
    baue(svg) { [this.g] = lagen(svg, id); this.steg = steg(130, 640, B - 36, B + 30, 46); },
    zeige(f) {
      let s = this.steg;
      // Schwung: die Hände reißen hoch, die Welle läuft durch das Blatt
      const hub = HIEB.reduce((q, h, i) => q + (0.7 + 0.15 * i) * (sanft(lin(f, h - 12, 9)) - sanft(lin(f, h - 2, 5))), 0), welle = (r, k) => { const t = f - HIEB[k] - 8 * r; return t < 0 ? 0 : (0.7 + 0.2 * k) * 92 * Math.pow(r, 1.3) * Math.exp(-t / 9) * Math.sin(t * 0.62); };
      const zu = weg(f, 176, 14), hx = X + 128, hy = 506 - 96 * hub, x0 = hx - 18, seite = r => HIEB.reduce((q, _, k) => q + welle(r, k), 0) - 26 * hub * r;
      const P = spiel(f, { wer: "runde-brille", x: X, y: B, g: G, blick: 62, saat: 2, ...MIENE.ruhig, seh: [0.6, 0.5] }, [[28, 7, MIENE.muehe], [46, 8, { ...MIENE.ratlos, seh: [1, -0.4] }], [70, 7, { ...MIENE.muehe, seh: [0.6, 0] }], [100, 6, { mund: "lachen" }], [108, 6, { mund: "gepresst" }], [150, 9, { ...MIENE.staunt, seh: [0.5, 0.6] }], [176, 12, { ...MIENE.froh, augen: "punkt", seh: [1, -0.5] }]]);
      const h1 = [mische(hx, X + 96, zu), mische(hy, 660, zu)], h2 = [mische(hx + 196, X + 126, zu), mische(hy - 4, 664, zu)];
      const flach = 1 - 0.72 * zu, blatt = [];
      for (let i = 0; i <= 14; i++) blatt.push([seite(i / 14), LANG * i / 14 * (1 - 0.42 * zu)]);
      const bl = p => [mische(x0, X + 86, zu) + p[0] * flach, h1[1] - 12 + p[1]], br = p => [mische(x0 + BREIT_, X + 86 + 74, zu) + p[0] * flach, h1[1] - 14 + p[1]];
      const oben_ = blatt.map(bl), rechts = blatt.map(br).reverse();
      let b = eck([...oben_, ...rechts], WEISS, 5) + (zu > 0.5 ? strich(zieh([[mische(oben_[0][0], rechts[14][0], 0.42), oben_[0][1]], [mische(oben_[14][0], rechts[0][0], 0.42), oben_[14][1]]]), 3.5) : "");
      const zeile = i => { const r = (OBEN + zeileVon(i) * ZEILE) / LANG, d = seite(r), y = h1[1] - 12 + LANG * r; return [x0 + 22 + d, y, x0 + BREIT_ - 24 + d, y - 2]; };
      for (let i = 0; i < Z; i++) if (f < ab(i)) { const [a, y, c, y1] = zeile(i); const m = [0, 0.3, 0.38, 0.6, 0.68, 1].map(u => [mische(a, c, u), mische(y, y1, u)]); b += i ? strich([0, 2, 4].map(k => zieh([m[k], m[k + 1]])).join(""), 4.5) : strich(zieh([m[0], m[5]]), 11) + strich(zieh([m[0], m[5]]), 5, GRUEN); }
      // Punkte federn, wenn ein Pfeil ankommt
      let pf = "";
      const stoss = ORTE.map(() => 0);
      WEGE.forEach(([, z], i) => { stoss[z] += feder(f - ab(i) - FLUG, 0.24, 0.8, 5); });
      WEGE.forEach((_, i) => {
        if (f < ab(i)) return; const u = haus(lin(f, ab(i), FLUG)), a = zeile(i), e = ENDEN[i], hoch = 150 * Math.sin(Math.PI * u) * (0.5 + zufall(i));
        pf += pfeil([mische(a[0], e[0], u), mische(a[1], e[1], u) - hoch, mische(a[2], e[2], u), mische(a[3], e[3], u) - hoch * 0.7], sanft((u - 0.5) * 2), i === 0);
      });
      ORTE.forEach(([x, y], i) => { s += bei(x, y, kiste(-Q, -Q, 2 * Q, 2 * Q, i === 5 ? INK : WEISS, 5), ` scale(${r1((1 + klemme(stoss[i], -0.2, 0.35)) * 100) / 100})`); });
      s += pf;
      const F = { ...P, lehne: 6 * hub * -1, arme: [{ zu: h1, hand: "faust", haelt: true }, { zu: h2, hand: "faust", haelt: true }] };
      s += stelle({ ...F, ding: b }).svg;
      HIEB.forEach((h, k) => { const t = f - h - 9; if (t >= 0 && t < 8) s += strich(`M${x0 + 30},${hy + LANG + 34 + t * 3}q50,${26} 100,0M${x0 + 60},${hy + LANG + 62 + t * 3}q36,18 72,0`, 5); });
      setze(this.g, s);
    }
  };
})();

Object.assign(EFFEKTE, { p66rumpelt, p66loch, p66karte });
}
