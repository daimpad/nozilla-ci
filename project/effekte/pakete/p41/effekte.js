/* Metaphern, Paket 41: Haus, Tür und Treppe (318, 319, 330, 364, 370, 396, 410, 435, 448, 453).
   Aufbau: EFFEKTE.md, Bauweise. Alle Motive stehen auf einer Bühne von vorn. */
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

/* ---- 318 Rohrpost hinter der Wand --------------------------------------- */
const p41rohrpost = (() => {
  const B = 900, G = 4.9, Y = 590, X0 = 430, LOCH = 760, WAND = 2010, ENDE = 1130, id = "p41r";
  const kapsel = (x, y, fill = WEISS, w = 0) => bei(x, y, `<path d="M-34,-23H34V23H-34Z" fill="${fill}" stroke="${INK}" stroke-width="5"/><path d="M-46,-27h14v54h-14zM32,-27h14v54h-14z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich("M-18,-7H18M-18,7H8", 3.5), dreh(w));
  const hammer = (p, w) => bei(p[0], p[1], kiste(-7, -112, 14, 150) + form("M-54,-146H40L60,-128V-102H-54Z", INK) + strich("M-38,-138V-110", 3.5, WEISS), dreh(w));
  // gezackter Rand des Durchbruchs, x von a nach b
  const oben = x => Y - 112 + 34 * zufall(Math.round(x / 46)) - 14, unten = x => Y + 108 - 30 * zufall(Math.round(x / 46) + 77) + 10;
  const graben = (a, b) => { const p = [], q = []; for (let x = Math.ceil(a / 46) * 46; x < b; x += 46) { p.push([x, oben(x)]); q.unshift([x + 20, unten(x)]); } return [[a - 26, Y - 30], [a - 8, Y - 74], ...p, [b + 4, Y - 66], [b + 34 * zufall(Math.round(b / 46)), Y - 6], [b + 2, Y + 60], ...q, [a - 14, Y + 62], [a - 38, Y + 22]]; };
  const haufen = (x, y, R) => { let s = ""; R.forEach((n, r) => { for (let i = 0; i < n; i++) s += kapsel(x + r * 48 + i * 96 + (zufall(i + r * 9 + x) - 0.5) * 12, y - r * 50, WEISS); }); return s; };
  const stapel = haufen(2304, 716, [3]), boden = haufen(2880, B - 14, [6, 5, 4, 4, 3, 3, 2, 2, 1]);
  return {
    n: 276,
    baue(svg) {
      [this.g] = lagen(svg, id);
      // Tapete und Bilder: daran sieht man die Fahrt
      let w = ""; for (let x = 60; x < WAND; x += 118) w += `M${x},0V${B - 74}`;
      this.tapete = strich(w, 2.6) + kiste(980, 150, 250, 190) + form("M1010,310L1070,230L1110,280L1150,215L1200,310Z", `url(#${id})`, 4) + kiste(1520, 130, 190, 230) + ring(1615, 215, 38, WEISS, 4) + strich("M1560,330Q1615,240 1670,330", 4) + ring(300, 240, 78) + strich("M300,240V190M300,240L336,256", 6) + ohne(-400, B - 74, WAND + 400, 60, WEISS) + strich(`M-400,${B - 74}H${WAND}`, 5);
      // Hohlraum: Ziegel, alte Leitungen, dazwischen das Glasrohr
      let z = ""; for (let r = 0; r < 6; r++) { z += `M-60,${Y - 120 + r * 42}H${WAND}`; for (let x = -60 + (r % 2) * 55; x < WAND; x += 110) z += `M${x},${Y - 120 + r * 42}v42`; }
      const rohr = (d, b) => strich(d, b, INK) + strich(d, b - 9, WEISS);
      let q = ""; for (const x of [610, 1130, 1490, 1830]) q += rohr(`M${x},${Y - 160}V${Y + 160}`, 40) + kiste(x - 28, Y + 62, 56, 18);
      this.hohl = ohne(-100, Y - 170, WAND + 100, 340, `url(#${id})`) + strich(z, 2.4) + q + strich(`M400,${Y - 80}Q700,${Y - 40} 900,${Y - 84}T1400,${Y - 80}T${WAND},${Y - 76}`, 7) + strich(`M400,${Y + 84}Q800,${Y + 60} 1200,${Y + 88}T${WAND},${Y + 80}`, 5);
      this.rohr = d => strich(d, 78, INK) + strich(d, 67, WEISS);
      // Nebenraum
      this.boden = steg(-600, 3600, B - 30, B + 54);
      this.neben = kiste(2600, 120, 260, 230) + strich("M2730,120V350M2600,235H2860", 4);
      this.tisch = kiste(2250, 740, 560, 26) + kiste(2280, 766, 500, 144) + kiste(2310, 790, 200, 60) + kiste(2550, 790, 200, 60) + ring(2410, 820, 7, INK, 0) + ring(2650, 820, 7, INK, 0);
    },
    zeige(f) {
      const T = 54, cam = ENDE * fahrt(f, 92, 116, 0.25);
      // Kapsel: huscht erst vorbei, dann läuft sie langsam genug, dass man folgen kann
      const kx = 560 + 1790 * fahrt(f, 80, 120, 0.12), front = f < T ? 0 : Math.max(LOCH + 130 * weg(f, T, 5), Math.min(kx + 190, WAND + 60)), links = LOCH - 170 * weg(f, T, 5);
      let s = this.tapete;
      if (f >= T) {
        const p = graben(links, front);
        s += `<clipPath id="${id}c"><polygon points="${ecken(p)}"/></clipPath><g clip-path="url(#${id}c)">${this.hohl}${this.rohr(`M-100,${Y}H${WAND + 60}`)}${strich(`M-100,${Y - 20}H${WAND + 60}`, 3)}`;
        for (let x = 540; x < WAND; x += 300) s += kiste(x, Y - 45, 26, 90);
        s += (kx < WAND - 40 && f >= 74 ? kapsel(kx - 340 * (1 - lin(f, 72, 8)), Y, GRUEN) + strich(`M${r1(kx - 96)},${Y - 12}h-44M${r1(kx - 88)},${Y + 10}h-64`, 4) : "") + `</g><polygon points="${ecken(p)}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
      }
      // Riss vor dem Schlag
      if (f > 30 && f < T) s += strich(`M690,492l22,20l-10,26l20,18` + (f > 26 ? `l-8,30l14,26M712,512l34,-8l16,-22` : ""), 4);
      // Wand zum Nebenraum, das Rohr kommt heraus
      const D = `M${WAND + 40},${Y}H2300Q2352,${Y} 2352,${Y + 34}`;
      s += ohne(WAND + 70, 0, 1300, B, PAPIER) + this.neben;
      s += this.rohr(D) + strich(`M${WAND + 70},${Y - 20}H2296`, 3) + (kx >= WAND - 60 && f < 200 ? kapsel(Math.min(kx, 2310), Y, GRUEN, 0) : "") + kiste(2308, Y + 30, 88, 20);
      s += kiste(WAND, -20, 70, 400, WEISS, 6) + ohne(WAND + 4, 0, 62, 376, `url(#${id})`) + kiste(WAND - 6, 372, 82, 22, WEISS, 6);
      s += strich(`M${WAND},394V${B - 30}M${WAND + 70},394V${B - 30}`, 3.5) + this.boden;
      // Empfänger hinter dem Tisch
      const LIEGT = [2352, 666], P = spiel(f, { wer: "kopfhoerer", x: 2520, y: B, g: G, blick: 330, saat: 5, ...MIENE.ruhig, arme: [{ winkel: [18, 40] }, { winkel: [18, 40] }] }, [[176, 8, { kopf: { neig: 6 }, seh: [-0.8, 0.4] }],
        [203, 8, { arme: [{ zu: [2366, 652], hand: "offen" }, { winkel: [18, 40] }], lehne: 4, ...MIENE.staunt }], [213, 11, { arme: [{ zu: [2378, 520], hand: "faust", haelt: true }, { winkel: [18, 40] }], lehne: 0, kopf: { neig: 0 }, seh: [-0.8, -0.2] }],
        [234, 9, { blick: 325, ...MIENE.sorge, mund: "schief", seh: [-1, 0], arme: [{ zu: [2392, 540], hand: "faust", haelt: true }, { winkel: [34, 74], hand: "offen" }] }]]);
      s += f < 212 ? stelle(P).svg : mit(P, h => { const u = MENSCH.weich(anteil(f, 212, 10)); return kapsel(h[0][0] - 12 * (1 - u) - 10, h[0][1] + 12 * (1 - u) - 6, GRUEN, mische(8, -14, u)); }).svg;
      s += this.tisch + stapel + boden;
      if (f >= 200 && f < 212) { const u = Math.min((f - 200) / 8, 1); s += kapsel(LIEGT[0], mische(600, LIEGT[1], u * u), GRUEN, 8 * u); }
      // Brocken
      if (f >= T) for (let i = 0; i < 40; i++) {
        const x0 = i < 9 ? LOCH - 90 + i * 24 : LOCH + 140 + (i - 9) * 40, ab = i < 9 ? T : 82 + (x0 - 760) / 14.9; if (x0 > WAND - 30) continue;
        const t = f - ab; if (t < 0) continue;
        const y0 = Y + (i % 3 - 1) * 70, vx = (i < 9 ? (zufall(i) - 0.62) * 13 : (zufall(i) - 0.5) * 5), vy = -7 * zufall(i + 5), gr = 13 + 15 * zufall(i + 40), yb = B + 30 * zufall(i + 17) - gr * 0.55, tt = (-vy + Math.sqrt(vy * vy + 2 * 1.1 * (yb - y0))) / 1.1, u = Math.min(t, tt), hopp = t > tt ? 16 * Math.abs(Math.sin((t - tt) * 0.45)) * Math.exp(-(t - tt) / 5) : 0;
        s += bei(x0 + vx * u, y0 + vy * u + 0.55 * u * u - hopp, eck([[-gr, -gr * 0.5], [gr * 0.4, -gr * 0.7], [gr, gr * 0.2], [gr * 0.2, gr * 0.6], [-gr * 0.8, gr * 0.5]], WEISS, 4), dreh((zufall(i + 9) - 0.5) * 30 * Math.min(t, tt)));
      }
      // Sie: klopft, holt aus, schlägt zu, staunt, geht der Kapsel nach
      const poch = [15, 25].reduce((q, a) => q + sanft((f - a + 4) / 4) * (1 - sanft((f - a) / 6)), 0), aus = sanft((f - 34) / 13), hau = Math.pow(lin(f, 50, 4), 1.4), nach = sanft((f - 57) / 8);
      const q0 = [mische(X0 + 112, X0 + 134, poch), mische(572, 548, poch)], q1 = [X0 - 104, 566], q2 = [X0 + 164, 596], ueber = (a, b, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u) - 4 * 78 * u * (1 - u)];
      const HD = f < 50 ? ueber(q0, q1, aus) : [mische(ueber(q1, q2, hau)[0], X0 + 150, nach), mische(ueber(q1, q2, hau)[1], 640, nach)], hw = f < 50 ? mische(mische(30, 55, poch), -40, aus) : mische(mische(-40, 86, hau), 104, nach);
      const zug_ = f < 50 ? -7 * aus : mische(-7, 15, hau) * (1 - 0.6 * nach);
      const S = spiel(f, { wer: "runde-brille", x: X0, y: B + 14, g: G, blick: 90, saat: 2, ...MIENE.ruhig }, [[34, 8, MIENE.muehe], [54, 6, MIENE.staunt], [60, 1, { arme: [{ zu: [X0 + 150, 640], hand: "faust" }, { winkel: [16, 24] }], lehne: 6 }], [66, 8, { lehne: 0,  arme: [{ winkel: [52, 60], hand: "offen" }, { winkel: [46, 66], hand: "offen" }], blick: 74 }], [82, 8, { arme: HAENGT, blick: 90 }],
        [92, "geh", X0 + 1590, { dauer: 118, schritt: 25 }], [212, 10, { blick: 60, arme: ZUCKT, ...MIENE.ratlos, kopf: { neig: 6 } }], [240, 10, { arme: [{ winkel: [20, 60], hand: "offen" }, { winkel: [20, 60], hand: "offen" }], ...MIENE.froh, augen: "punkt" }]]);
      if (f < 66) s += stelle({ ...S, lehne: zug_, arme: [{ zu: HD, hand: "faust", haelt: true }, { winkel: [16, 24] }], ding: hammer(HD, hw) }).svg;
      else { const t = f - 66; s += hammer([X0 + 150 + 60 * lin(f, 66, 10), Math.min(640 + 1.1 * t * t, B - 28)], mische(104, 90, lin(f, 66, 8))) + stelle(S).svg; }
      for (const a of [15, 25]) s += schlag(f - a, 676, 478, 40, 5, -1.3, 1.3, 26);
      s += schlag(f - T, LOCH, Y + 20, 150, 12, 0, PI2, 60, 7) + staub(f - T, LOCH, B + 10, 1.6, 8, 24);
      setze(this.g, `<g transform="translate(${r1(-cam)} 0)">${s}</g>`);
    }
  };
})();

/* ---- 319 Eine Tür für alle ---------------------------------------------- */
const p41tuer = (() => {
  const id = "p41t", V = 7.2, ST = [370, 640, 910], L = 138, WAND = 1560, G = 2.41, JAM = 92;
  // Wege: jeder Flur führt über Rampen zur selben Tür; Strecke d = Abstand bis zur Tür
  const wege = [[[-200, 370], [470, 370], [730, 640], [830, 640], [1060, 910], [2300, 910]], [[-200, 640], [730, 640], [830, 640], [1060, 910], [2300, 910]], [[-200, 910], [2300, 910]]];
  const lang = w => { const a = [0]; for (let i = 1; i < w.length; i++) a.push(a[i - 1] + Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1])); return a; };
  const M = wege.map(lang), bisTuer = wege.map((w, k) => { const i = w.length - 1; return M[k][i] - (w[i][0] - (WAND - 78)); });
  const ort = (k, d) => { const s = bisTuer[k] - d, m = M[k], w = wege[k]; let i = 1; while (i < m.length - 1 && s > m[i]) i++; const u = (s - m[i - 1]) / (m[i] - m[i - 1]); return [mische(w[i - 1][0], w[i][0], u), mische(w[i - 1][1], w[i][1], u), Math.atan2(w[i][1] - w[i - 1][1], w[i][0] - w[i - 1][0]) * 180 / Math.PI]; };
  // gemeinsame Strecke bis zur Tür: ab hier teilen sich die Flure k und j den Weg
  const teilt = (k, j) => k === j ? 1e9 : Math.min(k, j) === 0 && Math.max(k, j) === 1 ? bisTuer[1] - M[1][1] + 105 : WAND - 78 - 1060 + 105;
  const wagen = [2, 1, 0, 2, 0, 1, 2, 2, 0, 1, 2, 0, 1, 2, 2, 0, 1, 0].map((k, i) => ({ k, i, t: 6 + i * 21 }));
  const halt = []; for (const w of wagen) { if (w.t < JAM - 6) { w.q = -1e9; continue; } let d = 0; for (const o of halt) if (o.q < teilt(w.k, o.k)) d = Math.max(d, o.q + L); w.q = d; halt.push(w); }
  const last = i => { const a = i % 4, r = ring(-30, -13, 13, WEISS, 4) + ring(30, -13, 13, WEISS, 4) + ring(-30, -13, 3, INK, 0) + ring(30, -13, 3, INK, 0), b = kiste(-52, -38, 104, 12, INK, 4), hell = (d, w = 3) => strich(d, w, WEISS); return r + b + hell("M-50,-38H50", 2.5) + (a === 0 ? kiste(-42, -104, 84, 66, INK, 4) + hell("M-42,-80H42M0,-102V-80") : a === 1 ? kiste(-46, -64, 92, 26, INK, 4) + kiste(-38, -90, 76, 26, INK, 4) + kiste(-44, -114, 82, 24, INK, 4) + hell("M-38,-64H38M-38,-90H38", 2.5) + hell("M-26,-51H8M-20,-77H10M-26,-102H4") : a === 2 ? form("M-20,-100V-116H20V-100", "none", 6) + kiste(-46, -100, 92, 62, INK, 4) + hell("M-26,-99V-39M26,-99V-39") : [0, 1, 2, 3].map(j => kiste(-46 + j * 23, -108 + (j % 2) * 8, 23, 70 - (j % 2) * 8, INK, 4)).join("") + hell("M-23,-98V-39M0,-98V-39M23,-98V-39") + hell("M-40,-92h11M-17,-84h11M6,-92h11M29,-84h11", 2.5)); };
  return {
    n: 252,
    baue(svg) {
      [this.a, this.g] = lagen(svg, id, 2);
      let s = "";
      // Haus im Schnitt
      s += eck([[20, 118], [WAND + 90, 118], [WAND + 40, 60], [70, 60]], `url(#${id})`, 6) + ohne(50, 118, WAND - 50, 792, WEISS);
      const zimmertuer = (x, y) => kiste(x, y - 178, 92, 178, PAPIER, 4) + ring(x + 78, y - 88, 5, INK, 0), fenster = (x, y, b = 130) => kiste(x, y - 186, b, 100, PAPIER, 4) + strich(`M${x + b / 2},${y - 186}v100`, 3), tafel = (x, y) => kiste(x, y - 170, 110, 70, WEISS, 4) + strich(`M${x + 16},${y - 148}h60M${x + 16},${y - 130}h78M${x + 16},${y - 114}h40`, 3);
      s += zimmertuer(110, 370) + fenster(260, 370) + zimmertuer(110, 640) + tafel(260, 640) + zimmertuer(420, 640) + fenster(110, 910) + zimmertuer(300, 910) + tafel(440, 910) + zimmertuer(600, 910) + fenster(740, 910) + fenster(1180, 910, 170);
      s += [700, 960, 1220].map(x => fenster(x, 370, 170)).join("") + [960, 1220].map(x => fenster(x, 640, 170)).join("");
      const decke = (p, t = 22) => eck([...p, ...[...p].reverse().map(q => [q[0], q[1] + t])], `url(#${id})`, 5);
      s += decke([[50, 370], [470, 370], [730, 640]]) + decke([[50, 640], [830, 640], [1048, 896]]);
      const gelaender = (a, b) => { let d = ""; for (let i = 0; i <= 5; i++) { const x = mische(a[0], b[0], i / 5), y = mische(a[1], b[1], i / 5); d += `M${r1(x)},${r1(y)}v-74`; } return strich(d + `M${a[0]},${a[1] - 74}L${b[0]},${b[1] - 74}`, 3); };
      s += gelaender([470, 370], [730, 640]) + gelaender([830, 640], [1060, 910]);
      s += kiste(28, 118, 24, 792, `url(#${id})`, 5) + kiste(WAND, 118, 26, 534, `url(#${id})`, 5) + kiste(WAND - 8, 648, 42, 16, WEISS, 5);
      s = steg(-60, 1890, 888, 958) + s + strich("M200,936h90M700,936h90M1180,936h90M1700,936h70", 3.5);
      this.a.innerHTML = s;
    },
    zeige(f) {
      let s = "";
      const L0 = wagen[wagen.length - 1], halt0 = L0.t - L0.q / V, x1 = ort(0, L0.q)[0] - 98, weit = 520, an0 = halt0 - weit / V;
      const OBEN = spiel(f, { wer: "afro", x: x1 - weit, y: 384, g: G, blick: 90, saat: 3, ...MIENE.ruhig }, [[an0, "geh", x1, { dauer: weit / V, schritt: 22 }], [halt0 + 1, 7, { ...MIENE.staunt, lehne: 4 }], [halt0 + 24, 9, { blick: 45, ...MIENE.ratlos, lehne: 0, arme: ZUCKT }]]);
      if (f < halt0 + 24) { const q = (f < halt0 ? OBEN.x : x1 + feder(f - halt0, 9, 0.9, 5) * 0.5) + 58; OBEN.lehne = Math.max(OBEN.lehne || 0, 7); OBEN.arme = [{ zu: [q, 312], hand: "offen" }, { zu: [q, 304], hand: "offen" }]; }
      const lage = w => { if (w === L0 && f >= an0 && f < halt0) return L0.q + x1 - OBEN.x; const d = V * (w.t - f) + 0; return Math.max(d, w.q); };
      // Türblatt: jeder Wagen stößt es auf, danach fällt es zu; ab JAM klemmt es
      let auf = 0; for (const w of wagen) { const d = lage(w); if (w.q < 0) auf = Math.max(auf, sanft((70 - d) / 60) * sanft((d + 330) / 90)); }
      const ruck = f >= 124 && f < 196 ? Math.max(0, Math.sin((f - 124) * 0.5)) : 0, stoss = feder(f - JAM - 1, 12, 1.2, 5);
      const offen = f < JAM ? auf : 0.05 + 0.02 * ruck + stoss / 200;
      // Wagen
      for (const w of wagen) {
        const d = lage(w), [x, y, a] = ort(w.k, d); if (x < -80 || x > 2000) continue;
        const n = w.q >= 0 ? f - (w.t - w.q / V) : -1, st = feder(n, 9, 0.9, 5) - (ruck && w.q < 1 && w.q >= 0 ? 6 * ruck : 0);
        const wackel = n < 0 ? 1.4 * Math.sin(d * 0.09) : feder(n, 5, 0.9, 5);
        s += bei(x + st * Math.cos(a * Math.PI / 180), y, last(w.i), dreh(a + wackel));
        if (w.q >= 0) s += schlag(n, x + 58, y - 60, 14, 4, -1, 1, 20, 4);
      }
      // oben schiebt jemand den letzten Wagen, sieht nach der Uhr
      s += stelle({ ...OBEN, strich: 4 }).svg;
      // Tür von der Seite: Rahmen in der Wand, das Blatt schwingt nach außen
      const b = 168 * offen, tx = WAND + 26;
      s += strich(`M${WAND + 4},664V910M${WAND + 22},664V910`, 3);
      const blatt = eck([[tx, 668], [tx + b + 14, 668 - 14 * offen], [tx + b + 14, 910 + 14 * offen], [tx, 910]], WEISS, 5) + (b > 40 ? eck([[tx + 26 * offen, 700], [tx + b - 12, 696], [tx + b - 12, 764], [tx + 26 * offen, 764]], "none", 3) : "") + ring(tx + b + 6, 818, 9, WEISS, 5);
      s += blatt;
      // Keil unter der Tür
      const keil = f >= JAM - 12 ? eck([[tx + 12, 912], [tx + 86, 912], [tx + 12, 884]], GRUEN, 5) : "";
      // draußen: winkt durch, zieht, kniet, zeigt
      const KL = [tx + b + 6, 818], zx = tx + 74, P = spiel(f, { wer: "dutt", x: 1800, y: 924, g: G, blick: 270, saat: 6, ...MIENE.froh, augen: "punkt" }, [[88, 8, MIENE.staunt], [100, "geh", zx, { dauer: 16 }], [116, 7, { arme: [{ zu: [KL[0] + 6, 822], hand: "faust" }, { zu: KL, hand: "faust" }], ...MIENE.muehe }],
        [199, 9, { arme: [{ winkel: [44, 60], hand: "offen" }, { winkel: [50, 60], hand: "offen" }], ...MIENE.staunt }], [207, "geh", tx + 166, { dauer: 12, fest: 270 }], [218, 16, { ...MENSCH.beuge(1, 0.62), arme: [{ winkel: [24, 30] }, { zu: [tx + 104, 872], hand: "zeigen" }], ...MIENE.staunt, seh: [0, 0.6] }]]);
      if (f < 92) P.arme[1] = { von: { winkel: [66 + 16 * Math.sin(f * 0.3), 42 + 24 * Math.sin(f * 0.3)], hand: "offen" }, nach: {}, t: MENSCH.weich(anteil(f, 84, 8)), hand: f < 88 ? "offen" : "locker" };
      if (f >= 123 && f < 199) { P.arme = [{ zu: [KL[0] + 6, 822], hand: "faust" }, { zu: KL, hand: "faust" }]; const z = ruck * sanft((199 - f) / 4); P.lehne = -11 * z; P.huefte = [3.5 * z, -1.5 * z]; P.kopf = { neig: 8 * z }; }
      s += keil + stelle({ ...P, strich: 4 }).svg;
      if (f >= 124 && f < 198) s += schlag((f - 124) % 12.57 < 6 ? (f - 124) % 12.57 : -1, tx + 20, 640, 26, 5, -2.6, -0.4, 22, 4);
      s += f >= 232 ? schlag((f - 232) / 1.2, tx + 52, 880, 40, 5, -2.7, -0.3, 26, 5) : "";
      setze(this.g, s);
      // am Ende näher heran: Der Grund liegt am Boden
      const z = 1 + 0.55 * weg(f, 206, 26); for (const g of [this.a, this.g]) g.setAttribute("transform", `translate(${r1(1920 * (1 - z))} ${r1(1010 * (1 - z))}) scale(${z})`);
    }
  };
})();

/* ---- 330 Umzug vor fremdem Schloss -------------------------------------- */
/* Haus mit Schaufenster und Umzugswagen, für 330, 852 und 853; leer: Zimmer ausgeräumt, der Wagen beladen */
function umzugshaus(id, leer = false) {
  const B = 910, TX = 760, TB = 230;
  let s = steg(40, 2100, B - 36, B + 48);
  s += eck([[60, 210], [1160, 210], [1080, 70], [140, 70]], `url(#${id})`, 6) + kiste(100, 210, 1020, B - 210, WEISS, 6);
  // Schaufenster mit den Möbeln
  s += kiste(170, 400, 500, 400, PAPIER, 6) + kiste(150, 800, 540, 26, WEISS, 5) + eck([[150, 330], [690, 330], [720, 400], [120, 400]], WEISS, 5) + strich("M228,330L212,400M306,330L304,400M384,330L396,400M462,330L488,400M540,330L580,400M618,330L664,400", 4);
  if (!leer) {
    s += bei(400, 800, form("M-150,-70V-150Q-150,-172 -128,-172H128Q150,-172 150,-150V-70Z") + strich("M0,-172V-80", 4) + kiste(-172, -122, 40, 100) + kiste(132, -122, 40, 100) + kiste(-132, -84, 264, 58) + strich("M0,-84V-26M-146,-20V0M146,-20V0", 5));
    s += bei(228, 800, strich("M0,0V-262", 5) + eck([[-34, -262], [34, -262], [52, -330], [-52, -330]].map(q => [q[0], q[1]]), WEISS, 5) + strich("M-26,0H26", 7));
    s += bei(604, 800, eck([[-30, 0], [30, 0], [40, -74], [-40, -74]], WEISS, 5) + form("M0,-74C-10,-150 -60,-170 -56,-214C-16,-206 0,-160 0,-74C4,-180 44,-220 62,-248C74,-190 40,-130 0,-74Z", WEISS, 5));
  }
  // Tür
  s += kiste(TX - 26, 356, TB + 52, B - 356, WEISS, 6);
  s += kiste(TX + 40, 250, TB - 80, 74, WEISS, 5) + strich(`M${TX + 66},300q22,-40 46,0t46,0`, 5);
  s += strich("M160,936h100M620,936h80M1240,940h100M1760,936h80", 3.5);
  // Umzugswagen, Laderaum offen und leer
  s += kiste(1330, 250, 700, 560, WEISS, 6) + kiste(1372, 296, 700, 470, `url(#${id})`, 5) + strich("M1372,766H1920M1372,640h548M1372,470h548", 3) + kiste(1310, 806, 720, 34, WEISS, 6) + ring(1690, 860, 62, WEISS, 6) + ring(1690, 860, 24, WEISS, 5) + eck([[1330, 820], [1330, 846], [1140, B], [1110, B]], WEISS, 5) + strich("M1286,838l8,14M1240,858l8,14M1194,878l8,14", 4);
  if (leer) s += bei(1530, 766, kiste(-130, -300, 210, 300) + strich("M-25,-300V0M-44,-160v30M-6,-160v30", 5)) + bei(1740, 766, kiste(-110, -120, 220, 120) + strich("M-110,-86H110M-18,-120v34h36v-34", 4) + kiste(-80, -226, 170, 106) + strich("M-80,-196H90", 4)) + bei(1880, 766, strich("M0,0V-330", 5) + eck([[-34, -330], [34, -330], [52, -398], [-52, -398]], WEISS, 5));
  return s;
}
const schluessel = (g = 1) => `<g transform="scale(${g})">${ring(0, 0, 40, GRUEN, 6)}${ring(0, 0, 15, WEISS, 5)}${form("M-10,38V150H10V128H34V108H10V92H28V74H10V38Z", GRUEN, 6)}</g>`;
/* große Hand von oben: Daumen und Zeigefinger halten den Schlüsselring */
const greifer = (x, y, ding) => { const h = handZeichnen({ haltung: "greift", ansicht: "seite", an: "zeigefinger", x: x + 4, y: y - 2, g: 0.62, dreh: 196, strich: 6, vor: ["daumen"] }); return h.ganz + bei(x, y, ding) + h.vorn; };
const p41umzug = (() => {
  const id = "p41u", B = 910, TX = 760, TB = 230, G = 4.39;
  return {
    n: 250,
    baue(svg) {
      [this.a, this.g] = lagen(svg, id, 2);
      this.a.innerHTML = umzugshaus(id);
    },
    zeige(f) {
      let s = "";
const x1 = 1081;
      const zerrt = f >= 38 && f < 82 ? Math.max(0, Math.sin((f - 38) * 0.57)) : 0, r = zerrt * 5;
      // Türblatt mit Schloss
      s += kiste(TX + r * 0.6, 380, TB, B - 380, PAPIER, 6) + kiste(TX + 34 + r * 0.6, 420, TB - 68, 150, "none", 4) + kiste(TX + 34 + r * 0.6, 740, TB - 68, 130, "none", 4);
      const griffP = [TX + TB - 34 + r * 0.6, 686];
      s += kiste(TX - 30, 602, TB + 60, 34, WEISS, 5) + strich(`M${TX - 14},619h1M${TX + TB + 14},619h1`, 9);
      const lw = f >= 38 && f < 100 ? 9 * Math.sin(f * 1.1) * (f < 82 ? zerrt : Math.exp(-(f - 82) / 6)) : 0;
      s += strich(`M${griffP[0] - 12},${griffP[1] - 34}v68`, 9) + ring(...griffP, 11, WEISS, 5);
      s += bei(TX + 96, 620, form("M-46,20V-20A46,46 0 0 1 46,-20V20H26V-20A26,26 0 0 0 -26,-20V20Z", INK) + kiste(-76, 16, 152, 128, INK, 7) + `<rect x="-64" y="28" width="128" height="104" fill="none" stroke="${WEISS}" stroke-width="3.5"/>` + ring(0, 66, 17, WEISS, 0) + form("M-8,70H8L14,112H-14Z", WEISS, 0) + ring(-50, 42, 4.5, WEISS, 0) + ring(50, 42, 4.5, WEISS, 0) + ring(-50, 118, 4.5, WEISS, 0) + ring(50, 118, 4.5, WEISS, 0), dreh(lw));
      // Wagen: jemand wartet
      const px = 1560, py = B + 14, KREUZ = [{ zu: [px + 10 * G, py - 41 * G], hand: "locker" }, { zu: [px - 10 * G, py - 38 * G], hand: "locker" }];
      s += stelle(spiel(f, { wer: "schirmmuetze", x: px, y: py, g: G, blick: 0, saat: 4, ...MIENE.ruhig, mund: "gerade", arme: KREUZ }, [[60, 8, { kopf: { neig: -5 }, seh: [-0.8, 0] }], [128, 9, { seh: [-0.8, -0.8], ...MIENE.staunt }], [204, 10, { seh: [0.3, 0.8], kopf: { neig: 7 }, ...MIENE.ernst, arme: [{ winkel: [8, 14] }, { zu: [px + 2 * G, py - 47 * G], hand: "faust" }] }]])).svg;
      // Hand mit dem Schlüssel
      const hub = 150 * weg(f, 162, 7) - 70 * sanft((f - 176) / 10) + 130 * weg(f, 189, 7) - 26 * sanft((f - 204) / 14), ky = -640 + 905 * weg(f, 118, 30) - hub, kx = 980 - 14 * sanft((f - 160) / 40);
      const pend = f > 118 ? 15 * Math.sin((f - 118) * 0.17) * Math.exp(-lin(f, 130, 60) * 1.6) + feder(f - 163, 13, 0.4, 14) + feder(f - 190, 13, 0.4, 14) : 0;
      if (f >= 116) s += greifer(kx, ky, bei(0, 0, ring(0, 26, 26, "none", 7) + bei(0, 90, schluessel(1.05)) + bei(8, 46, form("M0,0L34,18L62,92L10,110L-16,38Z", WEISS, 5) + ring(10, 24, 5, WEISS, 4) + strich("M40,56q-20,-8 -22,14q2,22 26,12M10,62l22,-8M14,74l20,-6", 4.5), dreh(-28)), dreh(pend)));
      // Sie: zerrt, sucht, staunt, streckt sich, springt
      const Y = B + 14, GR = [{ zu: [griffP[0] + 6, griffP[1] + 20], hand: "faust" }, { zu: [griffP[0] + 4, griffP[1] - 12], hand: "faust" }], HOCH = (a, b) => [{ zu: [x1 - 70, Y - b * G], hand: "offen" }, { zu: [x1 - 84, Y - a * G], hand: "offen" }];
      const P = spiel(f, { wer: "zwei-knoten", x: 1230, y: Y, g: G, blick: 270, saat: 2, ...MIENE.froh, augen: "punkt" }, [[6, "geh", x1, { dauer: 20 }], [27, 8, { arme: GR }], [37, 6, MIENE.muehe], [84, 8, { arme: HAENGT, ...MIENE.ratlos }], [93, 8, { blick: 0, seh: [0, 0.8], kopf: { neig: 5 } }],
        [110, 8, { arme: ZUCKT, seh: [0, 0], ...MIENE.sorge }], [130, 9, { blick: 270, arme: HAENGT, ...MIENE.staunt, kopf: { neig: -16 } }], [150, 11, { arme: HOCH(83, 87), lehne: 2, ...MIENE.muehe, kopf: { neig: -18 } }], [204, 14, { blick: 300, arme: HAENGT, ...MIENE.sorge, kopf: { neig: 9 }, lehne: 5 }]]);
      if (f >= 35 && f < 84) { P.arme = GR; P.lehne = -9 * zerrt; P.huefte = [3 * zerrt, -1.2 * zerrt]; }
      if (f >= 74 && f < 92) { P.arme = [0, 1].map(i => ({ von: GR[i], nach: { winkel: [0, 8] }, t: MENSCH.weich(anteil(f, 84, 8)), hand: f < 87 ? "faust" : "locker" })); }
      for (const ab of [164, 183]) if (f >= ab && f < ab + 18) { const J = MENSCH.sprung((f - ab) / 18, 17, { x: x1, y: Y, g: G, blick: 270 }), h = (J.huefte || [0, 0])[1]; Object.assign(P, J, { kopf: { neig: -18 }, arme: P.arme.map(a => ({ ...a, zu: [a.zu[0], a.zu[1] - h * -G * (h < 0 ? 1 : 0.2)] })) }); P.y = J.y ?? Y; }
      s += stelle(P).svg;
      if (f >= 38 && f < 82) s += schlag(((f - 38) % 11) - 3, TX + 96, 590, 86, 6, -2.8, -0.3, 24);
      setze(this.g, s);
    }
  };
})();
/* ---- 852 Ausgezogen: Leitbild 330, letzter Teil -------------------------- */
const p41leer = (() => {
  const id = "p41v", B = 910, TX = 760, TB = 230, TEXTE = { eins: "K", zwei: "R" };
  return {
    n: 230,
    baue(svg) { [this.a, this.g] = lagen(svg, id, 2); this.a.innerHTML = umzugshaus(id, true) + eck([[TX, 380], [TX + TB, 380], [TX + TB, B], [TX, B]], INK, 6) + eck([[TX, 380], [TX - 92, 410], [TX - 92, B + 26], [TX, B]], PAPIER, 6) + kiste(TX - 6, B - 8, TB + 12, 18, WEISS, 5) + kiste(TX - 30, B + 10, TB + 60, 22, WEISS, 5); },
    zeige(f) {
      let s = "";
      // Der Schlüssel hängt noch oben, die Hand wippt ein paarmal auffordernd, niemand greift danach
      const ruck = [58, 74, 132].reduce((v, ab) => v + feder(f - ab, 16, 0.4, 12), 0), kx = 990, ky = 252 + 0.9 * ruck, pend = 5 * Math.sin(f * 0.11) + 1.2 * ruck;
      s += greifer(kx, ky, bei(0, 0, ring(0, 26, 26, "none", 7) + bei(0, 90, schluessel(1.05)) + bei(8, 46, form("M0,0L34,18L62,92L10,110L-16,38Z", WEISS, 5) + ring(10, 24, 5, WEISS, 4) + strich("M40,56q-20,-8 -22,14q2,22 26,12M10,62l22,-8M14,74l20,-6", 4.5), dreh(-28)), dreh(pend)));
      // Eisrest: sinkt zusammen, Pfütze wächst, die beiden Buchstaben stehen immer weiter heraus
      const u = sanft(lin(f, 6, 200)), X = 1110, Y = B + 62, h = mische(190, 58, u), b = mische(128, 150, u), pf = mische(150, 250, u);
      s += NATUR.moire(id + "m", f, { tempo: 0.5 }) + `<ellipse cx="${X}" cy="${Y - 2}" rx="${r1(pf)}" ry="${r1(pf * 0.13)}" fill="url(#${id}m)" stroke="${INK}" stroke-width="4"/>`;
      const T = (c, x, y, w) => `<text transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})" text-anchor="middle" font-family="Space Mono" font-weight="700" font-size="150" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round">${c}</text>`;
      const kipp = sanft(lin(f, 146, 14)) * 20 + feder(f - 160, 14, 0.5, 6) * 0.3;
      const eis = `M${r1(X - b)},${Y}Q${r1(X - b - 6)},${r1(Y - h * 0.8)} ${r1(X - b * 0.62)},${r1(Y - h * 0.94)}Q${r1(X - b * 0.2)},${r1(Y - h * 1.08)} ${r1(X + b * 0.12)},${r1(Y - h * 0.9)}T${r1(X + b * 0.7)},${r1(Y - h * 0.84)}Q${r1(X + b + 8)},${r1(Y - h * 0.7)} ${r1(X + b)},${Y}Z`;
      s += form(eis, WEISS, 6) + T(TEXTE.eins, X - 52, Y - 14, -8) + T(TEXTE.zwei, X + 54, Y - 12, 7 + kipp) + `<clipPath id="${id}k"><path d="${eis}"/></clipPath><g clip-path="url(#${id}k)">` + strich(`M${X - 104},${r1(Y - 24)}l54,-60M${X - 84},${r1(Y - 18)}l30,-34M${X + 20},${r1(Y - 20)}l24,-28l26,12`, 3.5) + strich(`M${X - 160},${Y - 26}q40,-14 80,0t80,0t80,0t80,0`, 4) + "</g>";
      for (let j = 0; j < 4; j++) { const t = (f + j * 11) % 44, y = Y - h * 0.7 + t * t * 0.16; if (y < Y - 8 && t > 4) s += form(`M0,-15C5,-7 9,-3 9,2A9,9 0 0 1 -9,2C-9,-3 -5,-7 0,-15Z`, WEISS, 3.5).replace("<path", `<path transform="translate(${r1(X + [-118, 100, -20, 124][j])} ${r1(y)})"`); }
      setze(this.g, s);
    }
  };
})();
/* ---- 853 Zollstock am Schlüssel: Leitbild 330, zweiter Teil --------------- */
const p41zoll = (() => {
  const id = "p41w", B = 910, TX = 760, TB = 230, G = 4.39;
  return {
    n: 230,
    baue(svg) {
      [this.a, this.g] = lagen(svg, id, 2);
      this.a.innerHTML = umzugshaus(id) + kiste(TX, 380, TB, B - 380, PAPIER, 6) + kiste(TX + 34, 420, TB - 68, 150, "none", 4) + kiste(TX + 34, 740, TB - 68, 130, "none", 4) + kiste(TX - 30, 602, TB + 60, 34, WEISS, 5) + strich(`M${TX - 14},619h1M${TX + TB + 14},619h1`, 9) + strich(`M${TX + TB - 46},652v68`, 9) + ring(TX + TB - 34, 686, 11, WEISS, 5)
        + bei(TX + 96, 620, form("M-46,20V-20A46,46 0 0 1 46,-20V20H26V-20A26,26 0 0 0 -26,-20V20Z", INK) + kiste(-76, 16, 152, 128, INK, 7) + `<rect x="-64" y="28" width="128" height="104" fill="none" stroke="${WEISS}" stroke-width="3.5"/>` + ring(0, 66, 17, WEISS, 0) + form("M-8,70H8L14,112H-14Z", WEISS, 0));
    },
    zeige(f) {
      // Sechs Glieder klappen nacheinander nach oben; dann rückt die Hand eine Handbreit höher, und ein siebtes kommt dazu
      const X = 1130, Y = B + 14, GL = 100, AB = [20, 32, 44, 56, 68, 80, 158], hub = 96 * sanft(lin(f, 122, 12)), kx = 1010, ky = 268 - hub, pend = 4 * Math.sin(f * 0.12) + feder(f - 124, 14, 0.4, 14); let s = "";
      s += greifer(kx, ky, bei(0, 0, ring(0, 26, 26, "none", 7) + bei(0, 90, schluessel(1.05)) + bei(8, 46, form("M0,0L34,18L62,92L10,110L-16,38Z", WEISS, 5) + ring(10, 24, 5, WEISS, 4) + strich("M40,56q-20,-8 -22,14q2,22 26,12M10,62l22,-8M14,74l20,-6", 4.5), dreh(-28)), dreh(pend)));
      let y = Y, stab = "";
      AB.forEach((ab, i) => { if (f < ab) return; const u = sanft(lin(f, ab, 9)), x = X - 34 + (i % 2) * 9, w = 180 * (1 - u); let d = kiste(-11, -GL, 22, GL, WEISS, 4.5); for (let k = 1; k < 10; k++) d += strich(`M-11,${-k * 10}h${k === 5 ? 14 : 8}`, 2.5); stab = bei(x, y, d + ring(0, 0, 4, INK, 0), dreh(-w)) + stab; y -= GL; });
      // was noch nicht aufgeklappt ist, liegt als Päckchen in der Hand
      const rest = AB.filter(ab => f < ab).length; for (let i = 0; i < rest; i++) stab += kiste(X - 40 - i * 9, Y - 74 * G, 9, GL, WEISS, 3.5);
      const halt = [{ zu: [X - 26, Y - 46 * G], hand: "faust" }, { zu: [X - 26, Y - 62 * G], hand: "faust" }];
      const P = spiel(f, { wer: "grau-gewellt", x: X + 74, y: Y, g: G, blick: 270, saat: 2, ...MIENE.ernst, arme: halt }, [[24, 40, { kopf: { neig: -14 }, seh: [0.4, -0.7] }], [98, 8, { ...MIENE.ruhig, augen: "punkt", mund: "laecheln" }], [130, 7, MIENE.staunt], [146, 9, { ...MIENE.ernst, mund: "gerade" }], [176, 12, { ...MIENE.ratlos }]]);
      const M = stelle({ ...P, ding: stab }); s += M.svg;
      if ((f >= 90 && f < 98) || (f >= 168 && f < 176)) s += schlag((f >= 168 ? f - 168 : f - 90), X - 30, y, 34, 5, -2.9, -0.2, 20);
      setze(this.g, s);
    }
  };
})();
Object.assign(EFFEKTE, { p41leer, p41zoll });

/* ---- 364 Sofa im Treppenhaus -------------------------------------------- */
const p41sofa = (() => {
  const MY = 706, id = "p41s", U = 940, O = 462, D = 36, L0 = 740, L1 = 1150, MX = 945, G = 3.44, LG = 476, HO = 190;
  const sofa = form(`M${-LG / 2 + 30},50V-78Q${-LG / 2 + 30},-95 ${-LG / 2 + 48},-95H${LG / 2 - 48}Q${LG / 2 - 30},-95 ${LG / 2 - 30},-78V50Z`, INK) + kiste(-LG / 2 + 30, 20, LG - 60, 50, INK) + kiste(-LG / 2, -42, 46, 116, INK) + kiste(LG / 2 - 46, -42, 46, 116, INK)
    + strich(`M0,-88V-18M${-LG / 2 + 52},-16H${LG / 2 - 52}M${-LG / 2 + 52},22H${LG / 2 - 52}M0,-16V22M${-LG / 2 + 49},-38V68M${LG / 2 - 49},-38V68M${-LG / 2 + 9},-30H${-LG / 2 + 37}M${LG / 2 - 37},-30H${LG / 2 - 9}`, 3.5, WEISS)
    + [-1, 1].map(r => ring(r * LG / 4 - r * 8, -54, 4, WEISS, 0)).join("") + kiste(-LG / 2 + 12, 74, 18, 21, INK, 2) + kiste(LG / 2 - 30, 74, 18, 21, INK, 2);
  return {
    n: 262,
    baue(svg) {
      [this.a, this.g, this.v] = lagen(svg, id, 3);
      let s = ohne(0, 0, W, U, WEISS) + steg(-100, 2020, U - 22, U + 44);
      // unten: Tür, Briefkästen; oben: Wohnungstür, Fenster, Bild
      s += kiste(90, U - 330, 180, 330, PAPIER, 5) + kiste(116, U - 300, 128, 110, WEISS, 4) + ring(246, U - 160, 8, INK, 0);
      for (let i = 0; i < 6; i++) s += kiste(1640 + (i % 2) * 104, 620 + Math.floor(i / 2) * 66, 92, 54, PAPIER, 4) + strich(`M${1660 + (i % 2) * 104},${638 + Math.floor(i / 2) * 66}h50`, 4);
      s += kiste(110, O - 330, 170, 330, PAPIER, 5) + ring(136, O - 160, 8, INK, 0) + kiste(430, 90, 230, 170, PAPIER, 5) + strich("M545,90V260", 4) + kiste(1620, 100, 180, 140, PAPIER, 5) + strich("M1640,220L1690,150L1722,190L1750,166L1782,220", 4);
      // Treppe hinten, führt durch die Öffnung nach oben
      let d = `M1580,${U}`; const N = 9, b = 48, h = (U - O) / N; for (let i = 0; i < N; i++) d += `V${r1(U - (i + 1) * h)}H${1580 - (i + 1) * b}`;
      s += form(d + `V${r1(O + 60)}L1500,${U}Z`, PAPIER, 5);
      s += strich(`M1560,${U - h}V${U - h - 130}L1168,${O - 78}`, 6) + strich([1, 2, 3, 4, 5, 6].map(i => `M${1560 - i * 58},${r1(U - h - 130 - i * 60)}v118`).join(""), 3.5);
      this.a.innerHTML = s;
      this.v.innerHTML = kiste(-20, O, L0 + 20, D, `url(#${id})`, 6) + kiste(L1, O, 800, D, `url(#${id})`, 6);
    },
    zeige(f) {
      let s = "";
      // Sofa: Mitte, Neigung
      let x = MX, y = MY, w = 0;
      const zerr = f >= 14 && f < 74 ? Math.sin((f - 14) * PI2 / 20) * sanft((f - 14) / 6) * sanft((74 - f) / 6) : 0;
      x += 24 * zerr; w += 4 * zerr;
      // dreimal gegen die Decke
      const st = [84, 97, 110], hoch = f < 76 ? 0 : f < 122 ? Math.max(...st.map(a => f <= a ? Math.pow(lin(f, a - 7, 7), 2) : 1 - sanft((f - a) / 6))) : 0, ANSCHLAG = O + D + HO / 2 + 2;
      y = mische(y, ANSCHLAG, hoch); w += st.reduce((q, a) => q + feder(f - a, 3, 1.1, 4), 0);
      // drehen, durch die Öffnung werfen, oben ablegen
      const auf = sanft((f - 176) / 20), wurf = lin(f, 202, 15), legt = lin(f, 217, 12);
      if (f >= 176) { w = -90 * auf; y = mische(MY, U - 262, auf); }
      if (f >= 196) y += 26 * sanft((f - 196) / 6);
      if (wurf > 0) y = mische(U - 230, O - 242, 1 - (1 - wurf) * (1 - wurf));
      if (legt > 0) { const k = legt * legt; w = -90 + 90 * k; x = mische(MX, 470, 1 - (1 - legt) * (1 - legt)); y = Math.min(mische(O - 242, O - HO / 2, k), O - Math.abs(Math.sin(w * Math.PI / 180)) * LG / 2 - Math.abs(Math.cos(w * Math.PI / 180)) * HO / 2); }
      if (f >= 229) y -= 18 * Math.abs(Math.sin((f - 229) * 0.42)) * Math.exp(-(f - 229) / 4);
      // unten: zwei, die tragen
      const FU = U + 12, RAD = Math.PI / 180, amSofa = (a, b) => [x + a * Math.cos(w * RAD) - b * Math.sin(w * RAD), y + a * Math.sin(w * RAD) + b * Math.cos(w * RAD)], nah = 128, HOCH = 26;
      const teile = [-1, 1].map((r, i) => {
        const fx = MX + r * 300, dicht = fx - r * nah, b = i ? 270 : 90;
        const P = spiel(f, { wer: i ? "pferdeschwanz" : "vollbart", x: fx, y: FU, g: G, blick: b, saat: i + 2, ...MIENE.ernst }, [[8, 7, MIENE.muehe], [76, 8, { ...MIENE.muehe, kopf: { neig: -5 } }], [124, 8, { ...MIENE.ratlos, kopf: { neig: 0 } }], [140 + i * 4, 9, { kopf: { neig: -13 }, ...MIENE.staunt }], [172, 6, { kopf: { neig: 0 }, ...MIENE.muehe }],
          [177, "geh", dicht, { dauer: 20, schritt: 13 }], [204, 6, { ...MIENE.staunt, kopf: { neig: -14 } }], [231 + i * 3, 9, { blick: b, ...MENSCH.freude(f + 7 * i, { blick: b }) }]]);
        // Griffe: außen unter den Armlehnen, nach dem Drehen an den langen Seiten; beim Werfen folgen die Hände, solange der Arm reicht
        const g0 = [amSofa(r * (LG / 2 - 16), 72), amSofa(r * (LG / 2 - 40), 77)], g1 = [[MX + r * 88, y + 58], [MX + r * 80, y - 22]], um = sanft((f - 178) / 16);
        const q = [0, 1].map(j => { const a = punkt(g0[j], g1[j], um); return f < 203 ? a : [a[0], Math.max(a[1], FU - (j ? 84 : 78) * G)]; }), runter = MENSCH.weich(anteil(f, 214 + i * 2, 11));
        if (f < 228) { const l = q.map(z => ({ zu: z, hand: "offen", haelt: false })), nahe = i ? 1 : 0, A = nahe ? [{ ...l[1], lage: "hinten" }, { ...l[0], lage: "vorn" }] : [{ ...l[0], lage: "vorn" }, { ...l[1], lage: "hinten" }]; P.arme = runter > 0 ? A.map(z => ({ von: z, nach: {}, t: runter, hand: runter < 0.5 ? "offen" : "locker" })) : A; }
        const z = zerr * r;
        if (f < 76) { P.lehne = z > 0 ? -8 * z : 9 * -z; P.huefte = [(z > 0 ? -2.6 : 2) * Math.abs(z), 2.2 + 1.2 * Math.abs(z)]; }
        else if (f < 124) { P.huefte = [0, 4.5 * sanft((f - 76) / 5) * sanft((124 - f) / 6) * (1 - hoch)]; P.lehne = 3 * hoch; }
        else if (f >= 192 && f < 214) { const tief = sanft((f - 194) / 7) * (1 - sanft((f - 201) / 3)); P.huefte = [-2 * tief, 6 * tief]; P.lehne = 8 * tief; }
        return stelle({ ...P, ding: "@@" }).svg.split("@@");
      });
      s += teile[0][0] + teile[1][0] + bei(x, y, sofa, dreh(w)) + teile[0][1] + teile[1][1];
      // Hände vor das Sofa: der nahe Arm liegt schon davor, dazu Schwungstriche
      if (f >= 14 && f < 74) s += strich(zerr > 0.5 ? `M${MX + 392},752h54M${MX + 402},778h34` : zerr < -0.5 ? `M${MX - 392},752h-54M${MX - 402},778h-34` : "", 5);
      for (const a of st) s += schlag(f - a, L0 - 10, O + D + 6, 26, 5, 0.3, 2.2, 30, 6) + schlag(f - a, L1 + 10, O + D + 6, 26, 5, 0.9, 2.8, 30, 6);
      for (let i = 0; i < 14; i++) { const a = st[i % 3], n = f - a; if (n >= 0 && n < 26) s += eck([[-6, -5], [7, -3], [3, 6]].map(q => [q[0] + L0 + 20 + zufall(i) * 380 + (zufall(i + 4) - 0.5) * 3 * n, q[1] + O + D + 0.6 * n * n]), WEISS, 3); }
      // oben: kommt dazu, sieht hinunter, zeigt die Drehung
      const KR = f >= 158 && f < 200 ? (f - 158) * PI2 / 14 : 0, auf_ = MENSCH.weich(anteil(f, 148, 9)) * (1 - MENSCH.weich(anteil(f, 200, 9)));
      const C = spiel(f, { wer: "grosse-brille", x: 1980, y: O + 6, g: G, blick: 270, saat: 5, ...MIENE.ruhig }, [[92, "geh", 1290, { dauer: 46, schritt: 24 }], [138, 9, { ...MIENE.staunt, kopf: { neig: 13 }, lehne: 7 }], [149, 9, { blick: 315, ...MIENE.ruft, kopf: { neig: 2 }, lehne: 0 }], [202, 9, { ...MIENE.staunt }], [230, 10, { ...MIENE.froh, arme: [{ winkel: [20, 100], hand: "daumen" }, {}] }]]);
      if (auf_ > 0) C.arme = [{ winkel: [18, 40], hand: "offen" }, { von: {}, nach: { zu: [C.x - 66 + 26 * Math.cos(-KR), O + 6 - 66 * G + 26 * Math.sin(-KR)], hand: "zeigen" }, t: auf_, hand: "zeigen" }];
      s += f > 92 ? stelle(C).svg : "";
      if (f >= 156 && f < 214) {                                                   // grüner Pfeil: so herum
        const u = weg(f, 156, 14) * (1 - lin(f, 197, 6)), n = Math.round(20 * u), p = []; for (let i = 0; i <= n; i++) { const a = 0.2 - i / 20 * 2.5; p.push([MX + 150 * Math.cos(a), 250 + 130 * Math.sin(a)]); }
        if (n > 1) { const [q, r] = [p[p.length - 1], p[p.length - 2]], a = Math.atan2(q[1] - r[1], q[0] - r[0]), z = (d, l) => [q[0] + l * Math.cos(a + d), q[1] + l * Math.sin(a + d)], sp = eck([z(0, 46), z(1.9, 40), z(-1.9, 40)], GRUEN, 6); s += strich(kurve(p), 38) + sp + strich(kurve(p), 26, GRUEN) + eck([z(0, 40), z(1.9, 33), z(-1.9, 33)], GRUEN, 0); }
      }
      s += staub(f - 229, 470, O, 1.6, 8, 20);
      setze(this.g, s);
    }
  };
})();

/* ---- 370 Klingelbrett ohne Namen ---------------------------------------- */
const p41klingel = (() => {
  const id = "p41k", B = 950, G = 4, PX = 1040, PY = 580, SP = 5, ZE = 8, DX = 42, DY = 37;
  const knopf = i => [PX + 32 + (i % SP) * DX, PY + 34 + Math.floor(i / SP) * DY];
  const FE = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) if (!(r === 2 && c > 1 )) FE.push([150 + c * 285, 86 + r * 172 + (r === 2 ? 60 : 0)]);
  const FB = 150, FH = 124;
  const dinge = [
    () => kiste(20, 84, 44, 40, WEISS, 4) + form("M42,84C36,50 10,44 14,24C34,30 42,54 42,84C46,46 64,36 74,14C82,44 60,60 42,84Z", WEISS, 4),
    n => bei(76, 124, form("M-10,0V-46H-52L-66,-30V-86L-52,-70H10L64,-100V-16L10,-46V0Z", WEISS, 4), dreh(-8 + 5 * Math.sin(n * 0.35))),
    () => bei(70, 70, eck([[-80, 34], [-86, 14], [40, -34], [48, -10]], WEISS, 4) + eck([[38, -42], [76, -56], [88, -20], [50, -4]], WEISS, 4) + strich("M-20,24L-36,60M-20,24L0,60", 4)),
    n => bei(75, 128, strich("M0,0V-70", 7) + form("M-60,-66A60,50 0 0 1 60,-66Q40,-80 20,-66Q0,-80 -20,-66Q-40,-80 -60,-66Z", WEISS, 4), dreh(6 * Math.sin(n * 0.3))),
    n => bei(75, 70, ring(0, 6, 40, WEISS, 5) + strich("M0,6V-18M0,6L16,14M-26,40l-10,14M26,40l10,14", 5) + ring(-26, -34, 13, WEISS, 4) + ring(26, -34, 13, WEISS, 4), dreh(9 * Math.sin(n * 1.6) * Math.exp(-n / 30))),
    n => bei(80, 128, strich("M-10,0L20,-74", 8) + eck([[6, -70], [40, -56], [58, -96], [16, -112]], WEISS, 4) + strich("M22,-72L32,-104M34,-68L46,-98", 3), dreh(8 * Math.sin(n * 0.4))),
    () => bei(75, 124, kiste(-50, -64, 100, 64, WEISS, 4) + ring(0, -30, 22, WEISS, 4) + ring(0, -30, 9, INK, 0) + kiste(-34, -80, 30, 16, WEISS, 4)),
    n => bei(75, 124, form("M-44,0V-58H34V0Z", WEISS, 4) + form("M34,-46H54V-16H34", "none", 5) + strich([0, 1, 2].map(i => `M${-28 + i * 22},${-70 - 5 * Math.sin(n * 0.2 + i)}q8,-9 0,-18t0,-18`).join(""), 3.5))
  ];
  const WER = 9;                                                                    // in diesem Fenster steht jemand
  return {
    n: 262,
    baue(svg) {
      svg.innerHTML = grund(id) + "<g><g></g><g></g></g>"; this.k = svg.lastElementChild; [this.a, this.g] = this.k.children;
      let s = steg(40, 1880, B - 24, B + 56) + eck([[40, 40], [1880, 40], [1840, -60], [80, -60]], `url(#${id})`, 5) + kiste(80, 40, 1760, B - 40, WEISS, 5);
      let z = ""; for (let i = 0; i < 46; i++) { const x = 100 + zufall(i) * 1640, y = 60 + zufall(i + 50) * 860; z += `M${r1(x)},${r1(y)}h44v16h-20`; } s += strich(z, 2);
      s += strich("M80,392H1840", 3.5);
      // Haustür
      s += kiste(760, 540, 220, B - 540, WEISS, 5) + kiste(784, 564, 172, B - 564, INK, 5) + kiste(808, 590, 124, 130, WEISS, 4) + ohne(808, 590, 124, 130, `url(#${id})`) + `<rect x="808" y="748" width="96" height="${B - 748 - 26}" fill="none" stroke="${WEISS}" stroke-width="3.5"/>` + ring(936, 770, 9, WEISS, 5) + eck([[730, 540], [1010, 540], [980, 506], [760, 506]], WEISS, 5);
      // Klingelbrett
      s += kiste(PX, PY, 232, 330, WEISS, 6); for (const [x, y] of [[10, 10], [222, 10], [10, 320], [222, 320]]) s += ring(PX + x, PY + y, 3, INK, 0);
      
      this.a.innerHTML = s;
    },
    zeige(f) {
      const z = mische(1.86, 1, weg(f, 126, 32)), cx = 1236, cy = 742, tx = mische(W / 2 - cx * z, 0, z < 1.0001 ? 1 : 0), u = (1.86 - z) / 0.86;
      this.k.setAttribute("transform", `translate(${r1(mische(W / 2 - cx * 1.86, 0, u))} ${r1(mische(H / 2 - cy * 1.86, 0, u))}) scale(${z})`);
      let s = "";
      // welche Knöpfe sind gedrückt
      const einzel = [[SP * 3 + 4, 22], [SP + 4, 42], [SP * 6 + 4, 62]], wisch = 98;
      for (let i = 0; i < SP * ZE; i++) {
        const [x, y] = knopf(i), r = Math.floor(i / SP), an = einzel.some(q => q[0] === i && f >= q[1] && f < q[1] + 8) || (f >= wisch + r * 2.6 && f < wisch + r * 2.6 + 9);
        s += ring(x, y, 13, WEISS, 4) + (an ? ring(x, y, 7, INK, 0) : ring(x - 1.5, y - 1.5, 6, WEISS, 2.4));
      }
      for (const [i, a] of einzel) { const [x, y] = knopf(i); s += schlag((f - a) / 1.3, x, y, 20, 8, 0, PI2, 18, 4); }
      if (f >= wisch && f < 132) { const n = f - wisch; s += strich([0, 1, 2, 3, 4, 5].map(i => { const a = -2.6 + i * 0.42, q = 170 + 16 * ((n * 0.6 + i * 0.37) % 1); return `M${ecken([[PX + 116 + q * Math.cos(a), PY + 150 + q * 1.15 * Math.sin(a)]])}L${ecken([[PX + 116 + (q + 28) * Math.cos(a), PY + 150 + (q + 28) * 1.15 * Math.sin(a)]])}`; }).join(""), 5); }
      // Fenster: Läden auf, etwas schaut heraus
      FE.forEach(([x, y], i) => {
        const ab = 146 + Math.floor(zufall(i * 7 + 3) * 34), n = f - ab, a = n < 0 ? 0 : Math.min(1, n / 5) + feder(n - 5, 0.12, 0.9, 4), offen = n >= 0;
        s += kiste(x - 6, y - 6, FB + 12, FH + 12, WEISS, 5) + (offen ? ohne(x, y, FB, FH, `url(#${id})`) : "");
        if (offen) {
          const hoch = 1 - weg(f, ab + 2, 9), innen = i === WER ? stelle({ wer: "lockenmaehne", x: x + FB / 2, y: y + 352 + hoch * 130, g: 3.44, blick: 25, ...MIENE.staunt, seh: [0.5, 0.8], lid: MENSCH.lid(f, 9) }).svg : bei(x, y + hoch * 130, dinge[i % dinge.length](n));
          s += `<clipPath id="${id}f${i}"><path d="M${x - 60},${y - 70}H${x + FB + 60}V${y + FH}H${x - 60}Z"/></clipPath><g clip-path="url(#${id}f${i})">${innen}</g>`;
        }
        s += strich(`M${x - 6},${y + FH + 6}h${FB + 12}`, 7);
        // Läden: schmal, wenn sie quer stehen
        const c = Math.cos(a * Math.PI * 0.86), bl = FB / 2 * c, sch = 9 * Math.sin(a * 2.7);
        for (const r of [1, -1]) {
          const x0 = r > 0 ? x - 3 : x + FB + 3, x1 = x0 + r * (Math.abs(bl) < 6 ? 6 : bl);
          s += eck([[x0, y - 3], [x1, y - 3 - sch], [x1, y + FH + 3 + sch], [x0, y + FH + 3]], WEISS, 4) + strich([0.22, 0.38, 0.54, 0.7, 0.86].map(q => `M${r1(mische(x0, x1, 0.2))},${r1(y + FH * q - 6)}L${r1(mische(x0, x1, 0.8))},${r1(y + FH * q - 6)}`).join(""), 3);
        }
        s += schlag(n, x + FB / 2, y + FH / 2, 104, 8, 0, PI2, 20, 4);
      });
      // Kellerfenster: dort sitzt die Person, die zuständig ist
      const KX = 1560, KY = 760, KB = 210, KH = 170, kn = f - 204, ka = kn < 0 ? 0 : Math.min(1, kn / 6);
      s += kiste(KX - 8, KY - 8, KB + 16, KH + 16, WEISS, 5);
      if (kn >= 0) { const hy = B + 142 + 130 * (1 - weg(f, 206, 9)), hx = KX + 96, wk = MENSCH.weich(anteil(f, 222, 9)), KP = stelle({ wer: "schiebermuetze", x: hx, y: hy, g: 3.44, blick: 325, ...MIENE.froh, augen: "punkt", lid: MENSCH.lid(f, 7), arme: [{}, wk > 0 ? { von: {}, nach: { zu: [hx + (22 + 3 * Math.sin(f * 0.4)) * 3.44, hy - 72 * 3.44], hand: "offen" }, t: wk, hand: "offen" } : {}] }).svg; s += ohne(KX, KY, KB, KH, INK) + `<clipPath id="${id}k"><rect x="${KX - 60}" y="${KY - 60}" width="${KB + 60}" height="${KH + 60}"/></clipPath><g clip-path="url(#${id}k)">${KP}</g>`; }
      const kb = KB * Math.cos(ka * 1.9);
      s += eck([[KX + KB, KY - 3], [KX + KB - kb, KY - 3 - 14 * ka], [KX + KB - kb, KY + KH + 3 + 14 * ka], [KX + KB, KY + KH + 3]], PAPIER, 5) + strich([0.25, 0.5, 0.75].map(q => `M${r1(KX + KB - kb * q)},${KY + 14}V${KY + KH - 14}`).join(""), 4) + strich(`M${KX - 8},${KY + KH + 8}h${KB + 16}`, 7) + schlag(kn, KX + KB / 2, KY + 60, 130, 7, -3.1, -0.04, 24, 5);
      // Sprechblase mit grünem Haken
      const bl = weg(f, 218, 10); if (bl > 0) s += bei(KX + 90, KY - 26, `<g transform="scale(${r1(bl * 100) / 100})">${form("M-64,-128H64V-28H14L-6,0L-14,-28H-64Z", WEISS, 5)}${strich("M-34,-78L-10,-54L36,-104", 17)}${strich("M-34,-78L-10,-54L36,-104", 10, GRUEN)}</g>`);
      // die Figur: drückt, wartet, drückt alle
      const FU = B + 12, X = 1338, ruhe = { winkel: [22, 78], hand: "zeigen" }, tippen = q => { const [bx, by] = knopf(q); return { zu: [bx + 13, by + 2], hand: "zeigen" }; };
      const liste = [];
      einzel.forEach(([q, a], i) => liste.push([a - 9, 8, { arme: [{}, tippen(q)], lehne: [3, 9, 9][i], huefte: [[0, 0], [2, -1], [0, 3]][i], kopf: { neig: [0, -8, 8][i] } }], [a + 6, 6, { arme: [{}, ruhe], lehne: 0, huefte: [0, 0], kopf: { neig: 0 } }]));
      const oben = [PX + 196, PY + 60], unten = [PX + 178, PY + 262];
      liste.push([72, 7, { ...MIENE.ernst, arme: [{}, { zu: [X - 12 * G, FU - 63 * G], hand: "faust" }] }], [88, 9, { ...MIENE.muehe, arme: [{ zu: [oben[0] - 6, oben[1] + 4], hand: "offen" }, { zu: oben, hand: "offen" }], lehne: 10, huefte: [2, -1], kopf: { neig: -6 } }],
        [98, 26, { arme: [{ zu: [unten[0] - 6, unten[1] + 4], hand: "offen" }, { zu: unten, hand: "offen" }], lehne: 17, kruemme: 10, huefte: [-3, 8], kopf: { neig: 8 } }], [126, 10, { arme: HAENGT, lehne: 0, kruemme: 0, huefte: [0, 0], kopf: { neig: 0 }, ...MIENE.ruhig }], [134, "geh", 1402, { dauer: 16, fest: 270 }],
        [152, 10, { ...MIENE.staunt, kopf: { neig: -15 }, arme: [{ winkel: [46, 66], hand: "offen" }, { winkel: [40, 60], hand: "offen" }] }], [200, 10, { blick: 90, arme: HAENGT, ...MIENE.staunt, kopf: { neig: 10 }, seh: [0.4, 0.8] }], [234, 10, { blick: 60, ...MIENE.froh, kopf: { neig: 3 }, arme: [{ winkel: [26, 30], hand: "offen" }, { winkel: [50, 40], hand: "offen" }] }]);
      s += stelle(spiel(f, { wer: "bommelmuetze", x: X, y: FU, g: G, blick: 270, saat: 3, ...MIENE.ruhig, arme: [{}, ruhe] }, liste)).svg;
      setze(this.g, s);
    }
  };
})();

/* ---- 396 Zugbrücke von innen -------------------------------------------- */
const p41burg = (() => {
  const id = "p41b", B = 880, G = 4.2, GX = 1240, WL = 640, WD = 150, UFER = GX - WL, TOR = 420, KX = 1650, KY = 660;
  const dunkel = `<pattern id="${id}d" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="${INK}"/><circle cx="4.5" cy="4.5" r="1.5" fill="${WEISS}"/></pattern>`, DI = 48;
  const zinnen = (a, b, y) => { let d = `M${a},${y}`; for (let x = a; x < b - 1; x += 88) d += `V${y - 54}H${Math.min(x + 48, b)}V${y}H${Math.min(x + 88, b)}`; return d; };
  return {
    n: 288,
    baue(svg) {
      svg.innerHTML = grund(id, `<defs>${dunkel}</defs>`) + "<g><g></g><g></g></g>"; this.k = svg.lastElementChild; [this.a, this.g] = this.k.children;
      let s = "";
      // Hof mit Mauer hinten, gedeckter Tisch
      s += form(zinnen(GX + WD, 3400, 230) + `V${B}H${GX + WD}Z`, WEISS, 5);
      let z = ""; for (let i = 0; i < 60; i++) { const x = GX + WD + 40 + Math.floor(zufall(i) * 24) * 76, y = 290 + Math.floor(zufall(i + 90) * 13) * 42; z += `M${x},${y}h54v26h-54z`; } s += strich(z, 2);
      const fahnen = (x0, x1, y, n) => { const p = i => { const u = i / n; return [mische(x0, x1, u), y + 70 * 4 * u * (1 - u)]; }; let g = strich(kurve(Array.from({ length: 13 }, (_, i) => p(i * n / 12))), 4); for (let i = 0; i < n; i++) { const [a, b] = p(i + 0.5); g += eck([[a - 24, b], [a + 24, b + 1], [a, b + 52]], i % 2 ? `url(#${id})` : WEISS, 4); } return g; };
      s += fahnen(GX + WD + 10, 2330, 290, 9) + fahnen(2330, 3260, 290, 9);
      this.tisch = kiste(2440, 690, 720, 24) + strich("M2490,714V880M3110,714V880", 9) + form("M2440,714V770Q2500,792 2560,770T2680,770T2800,770T2920,770T3040,770T3160,770V714Z", WEISS, 5)
        + [2490, 2600, 2960, 3070].map(x => form(`M${x - 24},646H${x + 24}L${x + 18},690H${x - 18}Z`, WEISS, 5) + strich(`M${x + 24},656h12v18h-16`, 4)).join("")
        + kiste(2700, 640, 170, 50) + kiste(2724, 596, 122, 44) + strich("M2700,660q14,14 28,0t28,0t28,0t28,0t28,0t30,0M2724,612q12,12 24,0t24,0t24,0t24,0t26,0", 3.5) + strich("M2756,596v-34M2786,596v-34M2816,596v-34", 6) + [2756, 2786, 2816].map(x => form(`M${x},560q-9,-12 0,-24q9,12 0,24Z`, WEISS, 3)).join("");
      // Graben und Ufer
      s += form(`M-400,${B}H${UFER}V1130H-400Z`, WEISS, 6) + form(`M${GX},${B}H3500V1130H${GX}Z`, WEISS, 6);
      s += strich([0, 1, 2, 3, 4].map(i => `M${UFER - 40 - i * 110},${B + 60 + (i % 2) * 50}h50M${GX + 60 + i * 420},${B + 70 + (i % 2) * 40}h60`).join(""), 3.5);
      // Torturm im Schnitt
      s += form(zinnen(GX - 20, GX + WD + 20, 130) + `V196H${GX + WD}V${B - TOR}H${GX}V196H${GX - 20}Z`, `url(#${id})`, 6);
      s += kiste(GX, B - TOR, WD, TOR, `url(#${id}d)`, 6) + kiste(GX - 12, B - TOR - 14, WD + 24, 28, WEISS, 5);
      this.a.innerHTML = s;
    },
    zeige(f) {
      const dreht = 128 * 0 + lin(f, 156, 62), w = Math.PI / 2 * (1 - Math.pow(dreht, 1.35)), fall = f - 218;
      const cam = mische(1430, 140, fahrt(f, 92, 48, 0.3));
      const L = WL + 34, spitze = [GX - L * Math.cos(w), B - L * Math.sin(w)], wack = feder(fall, 5, 1, 5);
      let s = NATUR.wasser(id + "w", f, { oben: 1002, unten: 1130, links: UFER + 3, rechts: GX - 3, welle: 8, laenge: 150 });
      // Gäste am anderen Ufer
      const FU = B + 10, gehen = [[470, 1000, 234], [250, 780, 238]];
      const gast = (i, wer, extra) => stelle(spiel(f, { wer, x: gehen[i][0], y: FU, g: G, blick: 90, saat: 3 + i, ...MIENE.ruhig }, [...extra, [222 + i * 2, 7, { ...MIENE.froh, ...MENSCH.freude(f + 9 * i, { blick: 90 }) }], [gehen[i][2] - 2, "geh", gehen[i][1], { dauer: 42, schritt: 25 }]])).svg;
      const wink = 14 * Math.sin(f * 0.34), RUF = [{ zu: [470 + 14 * G, FU - 74 * G], hand: "offen" }, { winkel: [30, 20] }];
            s += bei(90, B, kiste(-58, -112, 116, 112) + strich("M-58,-60H58M0,-112V0", 9) + form("M0,-112C-50,-160 -60,-112 0,-112C50,-160 60,-112 0,-112Z", WEISS, 5));
      const gaeste = gast(1, "ein-zopf-vorn", [[124, 9, { arme: [{ winkel: [36, 72], hand: "offen" }, { winkel: [30, 78], hand: "offen" }], ...MIENE.ratlos }], [152, 9, { arme: HAENGT, ...MIENE.ruhig }], [170, 8, MIENE.staunt]]) + gast(0, "fedora", [[104, 9, { arme: [{ winkel: [118 + wink, 18], hand: "offen" }, {}], ...MIENE.ruft, brauen: undefined }], [122, 8, { arme: RUF, kopf: { neig: -5 }, ...MIENE.ruft }], [152, 9, { arme: HAENGT, kopf: { neig: 0 }, ...MIENE.ruhig }], [166, 8, MIENE.staunt]]); if (f < 230) s += gaeste;
      // Kette: von der Spitze durch den Turm zur Kurbel
      const RO = [GX + 40, B - TOR - 96], kette = (a, b, durch = 0) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return `<path d="M${ecken([a])}Q${ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + durch]])} ${ecken([b])}" fill="none" stroke="${INK}" stroke-width="15"/><path d="M${ecken([a])}Q${ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + durch]])} ${ecken([b])}" fill="none" stroke="${WEISS}" stroke-width="5.5" stroke-dasharray="15 11" stroke-dashoffset="${r1(-dreht * 300)}"/>`; };
      const an = [GX - (L - 60) * Math.cos(w), B - (L - 60) * Math.sin(w)];
      s += kette(an, [RO[0] - 40, RO[1]], dreht > 0.02 ? 14 : 0) + kiste(GX - 6, RO[1] - 18, WD + 12, 36, PAPIER, 5) + kette([RO[0] - 40, RO[1]], [GX + WD, RO[1]]) + kette([GX + WD, RO[1]], [KX - 34, KY - 26]);
      // Brücke
      const P = (l, h) => [GX - l * Math.cos(w) - h * Math.sin(w), B - l * Math.sin(w) + h * Math.cos(w) + wack * l / L];
      s += eck([P(0, 0), P(L, 0), P(L, DI), P(0, DI)], INK, 6) + strich(Array.from({ length: 10 }, (_, i) => zieh([P(56 + i * 62, 3), P(56 + i * 62, DI - 3)])).join(""), 4, WEISS) + strich(zieh([P(8, DI * 0.36), P(L - 8, DI * 0.36)]), 3, WEISS)
        + [118, 304, 490].map(l => eck([P(l - 11, -7), P(l + 11, -7), P(l + 11, DI + 7), P(l - 11, DI + 7)], WEISS, 5) + ring(...P(l, DI * 0.25), 3.5, INK, 0) + ring(...P(l, DI * 0.75), 3.5, INK, 0)).join("") + ring(...P(L - 60, 0), 13, WEISS, 5) + ring(...P(0, 14), 18, WEISS, 6) + ring(...P(0, 14), 5, INK, 0);
      s += staub(fall, UFER - 20, B, 1.8, 9, 24) + schlag(fall, UFER - 40, B - 10, 50, 7, -3, -0.2, 40, 6);
      if (f >= 230) s += gaeste;                                                   // vor der Kette
      // Winde im Hof, die Kurbel ist grün
      const dr = -dreht * PI2 * 4.6, K = 58, kn = [KX + K * Math.cos(dr), KY + K * 0.62 * Math.sin(dr)];
      s += eck([[KX - 64, B], [KX - 30, KY - 30], [KX + 30, KY - 30], [KX + 64, B]], WEISS, 6) + strich(`M${KX - 50},${B - 84}H${KX + 50}`, 5) + ring(KX, KY, 46, WEISS, 6) + strich([0, 1, 2, 3].map(i => `M${KX},${KY}L${ecken([[KX + 44 * Math.cos(dr + i * Math.PI / 2), KY + 44 * Math.sin(dr + i * Math.PI / 2)]])}`).join(""), 4) + strich(zieh([[KX, KY], kn]), 20) + strich(zieh([[KX, KY], kn]), 10, GRUEN) + ring(...kn, 14, GRUEN, 5) + ring(KX, KY, 10, WEISS, 5);
      // die Gastgeberin wartet, horcht, geht zur Kurbel
      const X0 = 2230, XK = KX + 100, zu = [kn[0], kn[1]], KURB = [{ zu: [zu[0] + 2, zu[1] + 6], hand: "faust" }, { zu: [zu[0] + 6, zu[1] - 8], hand: "faust" }];
      const H = spiel(f, { wer: "halbglatze", x: X0, y: FU, g: G, blick: 0, saat: 2, ...MIENE.ruhig }, [[12, 9, { arme: [{ zu: [X0 - 2 * G, FU - 46 * G], hand: "faust" }, {}], seh: [-0.2, 0.8], kopf: { neig: 6 }, mund: "gerade" }], [42, 9, { arme: HAENGT, seh: [0, 0], kopf: { neig: 0 } }], [54, 9, { arme: ZUCKT, ...MIENE.ratlos }], [82, 9, { arme: [{ zu: [X0 - 18 * G, FU - 82 * G], hand: "offen" }, {}], kopf: { neig: -7 }, seh: [-1, 0], ...MIENE.staunt }],
        [106, "geh", XK, { dauer: 38, lauf: true, schritt: 28 }], [145, 9, { arme: KURB, ...MIENE.muehe, lehne: 5 }], [219, 8, { arme: HAENGT, lehne: 0, ...MIENE.staunt }], [230, 10, { blick: 300, ...MIENE.froh, arme: [{ winkel: [74, 10], hand: "offen" }, { winkel: [74, 10], hand: "offen" }] }]]);
      if (f >= 154 && f < 219) { const d = klemm((XK - kn[0] - 100) / 60, -1, 1); H.arme = KURB; H.lehne = 7 + 7 * d; H.huefte = [1.5 * d, 1.2 + 1.2 * Math.sin(dr)]; }
      s += stelle(H).svg;
      s += this.tisch;
      setze(this.g, s); this.k.setAttribute("transform", `translate(${r1(-cam)} 0)`);
    }
  };
})();

/* ---- 410 Männchen vom Schild -------------------------------------------- */
const p41schild = (() => {
  const id = "p41m", B = 900, SX = 1130, G = 4.39;
  /* Männchen: Winkel in Grad, 0 = nach unten, positiv nach vorn (rechts); g = 1 ist 250 Bildpunkte hoch */
  const mann = (x, y, g, { al = [30, 60], ar = [-30, 10], bl = [28, 6], br = [-22, -40], neig = 6 }, rand = 6) => {
    const R = Math.PI / 180, p = (o, w, l) => [o[0] + l * Math.sin(w * R), o[1] + l * Math.cos(w * R)], hu = [0, -108], sch = p(hu, 180 - neig, 84), kopf = p(hu, 180 - neig, 122);
    const arm = ([a, b]) => { const e = p(sch, a, 42); return [sch, e, p(e, b, 40)]; }, bein = ([a, b]) => { const k = p(hu, a, 54), f = p(k, b, 54); return [hu, k, f]; };
    const T = [arm(ar), bein(br), [hu, sch], bein(bl), arm(al)], tief = Math.max(bein(bl)[2][1], bein(br)[2][1]), B_ = [24, 28, 40, 28, 24];
    return bei(x, y - tief * g, `<g transform="scale(${g})">` + (rand ? T.map((q, i) => zug(q, B_[i] + 2 * rand / g, INK)).join("") + ring(...kopf, 27 + rand / g, INK, 0) : "") + T.map((q, i) => zug(q, B_[i], WEISS)).join("") + ring(...kopf, 27, WEISS, 0) + "</g>");
  };
  const GEH = { al: [34, 70], ar: [-30, 6], bl: [32, 10], br: [-20, -44], neig: 5 };
  const schritt = u => { const s = Math.sin(u * PI2), c = Math.cos(u * PI2); return { al: [34 * s, 34 * s + 26 + 14 * s], ar: [-34 * s, -34 * s + 26 - 14 * s], bl: [-28 * s, -28 * s - 22 * Math.max(0, c)], br: [28 * s, 28 * s - 22 * Math.max(0, -c)], neig: 5 }; };
  const misch = (a, b, u) => { const o = {}; for (const k of Object.keys(a)) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => mische(v, b[k][i], u)) : mische(a[k], b[k], u); return o; };
  return {
    n: 150,
    baue(svg) {
      svg.innerHTML = grund(id) + "<g><g></g><g></g></g>"; this.k = svg.lastElementChild; [this.a, this.g] = this.k.children;
      const boden = steg(20, 2700, B - 34, B + 54) + strich("M200,936h110M700,936h110M1300,936h110M1800,936h110M2480,936h110", 3.5); let s = "";
      // Ziel: ein Haus mit offener Tür
      s = eck([[1990, 330], [2700, 330], [2620, 190], [2070, 190]], `url(#${id})`, 6) + kiste(2030, 330, 630, B - 330, WEISS, 6) + kiste(2120, 470, 210, B - 470, INK, 6) + kiste(2420, 470, 170, 170, PAPIER, 6) + strich("M2505,470V640M2420,555H2590", 4) + eck([[2330, 470], [2390, 440], [2390, B + 24], [2330, B]], WEISS, 5) + s;
      // zwei Bäume, Laterne
      const baum = (x, h) => kiste(x - 12, B - h, 24, h, WEISS, 5) + `<path d="M${x - 90},${B - h}q-40,-90 30,-130q20,-90 80,-70q80,0 80,80q50,50 0,120Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
      s = boden + baum(110, 330) + baum(1640, 300) + s;
      this.a.innerHTML = s;
    },
    zeige(f) {
      let s = "";
      const cam = 640 * fahrt(f, 68, 60, 0.2);
      // Schild am Pfosten, wippt nach dem Absprung
      const w = feder(f - 31, 5, 0.75, 8), sy = 274;
      const pfeil = "M-250,-150H130L250,0L130,150H-250Z";
      s += kiste(SX - 14, 400, 28, B - 400, WEISS, 6);
      s += bei(SX, sy, form(pfeil, GRUEN, 8) + form("M-226,-128H120L220,0L120,128H-226Z", "none", 4) + strich("M40,0H150M112,-40L152,0L112,40", 24) + strich("M40,0H150M112,-40L152,0L112,40", 13, WEISS) + (f >= 30 ? `<g>${strich("M-160,-66a26,26 0 1 1 1,0M-160,-54V14L-196,92M-160,14L-126,92M-200,-10L-160,-40L-118,-8", 4).replace("/>", ' stroke-dasharray="3 14"/>')}</g>` : ""), dreh(w));
      // Weg des Männchens: bewegt den Kopf, holt Schwung, springt, winkt, geht voran
      const mx0 = SX - 150, my0 = sy + 108, LX = 860;
      if (f < 30) {
        const u = f < 12 ? 0 : sanft((f - 12) / 6), h = f < 22 ? 0 : sanft((f - 22) / 7);
        let q = misch(GEH, { al: [-60, -100], ar: [60, 110], bl: [4, 0], br: [-6, -4], neig: 0 }, u); if (f >= 12 && f < 24) q = { ...q, neig: 7 * Math.sin((f - 12) * 1.05) };
        q = misch(q, { al: [-50, -70], ar: [-60, -80], bl: [62, -40], br: [54, -46], neig: 30 }, h); s += mann(mx0, my0, 0.86, q, 0);
      } else if (f < 46) {
        const t = (f - 30) / 16, x = mische(mx0, LX, t), y = mische(my0, B, t) - 4 * 120 * t * (1 - t);
        s += mann(x, y, mische(0.86, 1.35, t), misch({ al: [150, 170], ar: [120, 150], bl: [40, -20], br: [-30, -70], neig: -10 }, { al: [100, 120], ar: [80, 100], bl: [30, -30], br: [16, -40], neig: 14 }, t));
      } else if (f < 66) {
        const n = f - 46, hock = Math.exp(-n / 3), q = misch({ al: [20, 40], ar: [-20, 6], bl: [6, 0], br: [-8, -4], neig: 0 }, { al: [80, 100], ar: [60, 80], bl: [66, -46], br: [50, -52], neig: 26 }, hock), wi = sanft((n - 5) / 4);
        s += mann(LX, B, 1.35, misch(q, { ...q, ar: [-128, -165 + 26 * Math.sin(n * 0.9)] }, wi));
      } else {
        const x = LX + 1010 * fahrt(f, 64, 66, 0.14), weit = x - LX, an = sanft((f - 126) / 8), q = misch(schritt(weit / 262), { al: [96, 92], ar: [-16, 4], bl: [5, 0], br: [-7, -3], neig: 0 }, an);
        s += mann(x, B, 1.35, q);
      }
      s += staub(f - 46, LX, B, 0.9, 6, 14) + schlag(f - 30, mx0, my0 - 90, 90, 9, 0, PI2, 34, 6);
      // die Figur: ratlos, staunt, geht mit
      s += stelle(spiel(f, { wer: "strohhut", x: 420, y: B + 14, g: G, blick: 25, saat: 3, ...MIENE.ratlos, seh: [0.6, -0.6], arme: [{}, { zu: [420 + 15 * G, B + 14 - 70 * G], hand: "offen" }] }, [[14, 8, { blick: 60, ...MIENE.staunt, arme: [{ winkel: [40, 66], hand: "offen" }, { winkel: [36, 60], hand: "offen" }] }], [50, 8, { arme: HAENGT, ...MIENE.froh, augen: "punkt" }],
        [72, "geh", 1410, { dauer: 64, schritt: 25 }], [138, 8, MIENE.froh]])).svg;
      setze(this.g, s); this.k.setAttribute("transform", `translate(${r1(-cam)} 0)`);
    }
  };
})();

/* ---- 435 Das blanke Fenster --------------------------------------------- */
const p41fenster = (() => {
  const id = "p41f", X0 = 70, Y0 = 50, FB = 1780, FH = 850, G = 3.7, DACH = 640, PX = 1210;
  const WEG = [[60, 175], [1880, 185], [1880, 470], [60, 480], [60, 770], [1900, 775], [2350, 1000]];
  const L = WEG.slice(1).map((p, i) => Math.hypot(p[0] - WEG[i][0], p[1] - WEG[i][1])), LL = L.reduce((a, b) => a + b, 0);
  /* Punkte des Wegs bis zum Anteil u */
  const bis = u => { let r = u * LL; const p = [WEG[0]]; for (let i = 0; i < L.length; i++) { if (r >= L[i]) { p.push(WEG[i + 1]); r -= L[i]; } else { const t = r / L[i]; p.push([mische(WEG[i][0], WEG[i + 1][0], t), mische(WEG[i][1], WEG[i + 1][1], t)]); break; } } return p; };
  const haus = (x, y, b, sp, ze, dach) => { let s = (dach ? eck([[x - 14, y], [x + b / 2, y - dach], [x + b + 14, y]], `url(#${id})`, 4) : "") + kiste(x, y, b, 1000 - y, WEISS, 5); const dx = (b - 30) / sp; for (let i = 0; i < sp; i++) for (let j = 0; j < ze; j++) s += kiste(x + 24 + i * dx, y + 34 + j * 92, dx - 20, 56, PAPIER, 3.5); return s; };
  return {
    n: 204, varianten: { standard: "Stadt", rathaus: "Rathaus" },
    baue(svg, v) {
      svg.innerHTML = grund(id) + `<defs><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><path fill="none" stroke="#000" stroke-width="326" stroke-linecap="round" stroke-linejoin="round" d="M-900,-900h1"/></mask></defs>` + "<g></g><g></g><g></g>".replace("<g></g><g></g>", `<g></g><g></g><g mask="url(#${id}m)"></g>`);
      const g = [...svg.children].slice(-4); [this.a, this.g, this.t, this.v] = g; this.m = svg.querySelector("mask path");
      // die Stadt draußen
      let s = ring(330, 190, 62, WEISS, 5) + NATUR.wolke(800, 196, 210, { form: 0 }) + NATUR.wolke(1500, 150, 170, { form: 1 });
      if (v === "rathaus") {
        // breiter Bau mit Giebel, Uhr, Säulen und Stufen
        const x = 170, b = 640, y = 420; s = NATUR.wolke(300, 170, 200, { form: 2 }) + NATUR.wolke(1500, 150, 170, { form: 1 }) + haus(1610, 340, 260, 3, 7, 0) + kiste(x + b / 2 - 54, 150, 108, 190, WEISS, 5) + eck([[x + b / 2 - 74, 152], [x + b / 2, 70], [x + b / 2 + 74, 152]], `url(#${id})`, 5) + kiste(x + b / 2 - 34, 184, 68, 68, PAPIER, 4) + strich(`M${x + b / 2},218V194M${x + b / 2},218H${x + b / 2 + 18}`, 5)
          + eck([[x - 30, y], [x + b / 2, y - 130], [x + b + 30, y]], WEISS, 6) + eck([[x + 90, y - 22], [x + b / 2, y - 98], [x + b - 90, y - 22]], `url(#${id})`, 4) + kiste(x - 30, y, b + 60, 34, WEISS, 6) + kiste(x, y + 34, b, 340, WEISS, 6);
        for (let i = 0; i < 6; i++) { const q = x + 34 + i * (b - 68 - 40) / 5; if (i < 5 && i !== 2) s += kiste(q + 56, y + 90, 36, 84, PAPIER, 3.5) + kiste(q + 56, y + 214, 36, 84, PAPIER, 3.5); s += kiste(q, y + 34, 40, 300, WEISS, 5); }
        s += kiste(x + b / 2 - 32, y + 190, 64, 144, INK, 4) + [0, 1, 2].map(i => kiste(x - 20 - i * 26, y + 374 + i * 34, b + 40 + i * 52, 34, WEISS, 5)).join("");
      } else {
        s += haus(110, 420, 260, 3, 5, 120) + haus(420, 300, 210, 2, 7, 0) + haus(1610, 340, 260, 3, 7, 0) + haus(690, 500, 230, 3, 5, 90);
        s += kiste(470, 250, 26, 50) + kiste(1700, 262, 40, 78) + strich("M1720,262v-40", 4);
      }
      s += kiste(960, DACH, 560, 400, WEISS, 6) + kiste(938, DACH - 4, 604, 30, `url(#${id})`, 5); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) s += kiste(990 + i * 104, DACH + 56 + j * 110, 76, 70, PAPIER, 4);
      this.a.innerHTML = s + strich("M1390,640V300", 9);
      // der Belag auf der Scheibe
      let d = ohne(0, 0, W, H, WEISS) + ohne(0, 0, W, H, `url(#${id})`);
      for (let i = 0; i < 16; i++) { const x = 140 + zufall(i) * 1640, y = 90 + zufall(i + 40) * 760, r = 34 + 60 * zufall(i + 80); d += `<path d="M${r1(x - r)},${r1(y)}q${r1(r * 0.2)},${r1(-r * 0.9)} ${r1(r)},${r1(-r * 0.7)}t${r1(r)},${r1(r * 0.6)}q${r1(-r * 0.1)},${r1(r * 0.8)} ${r1(-r)},${r1(r * 0.7)}t${r1(-r)},${r1(-r * 0.6)}Z" fill="${i % 3 ? PAPIER : WEISS}"/>`; }
      d += strich("M520,250q90,-70 190,10M540,290q80,-54 156,6M1180,560q-70,90 -190,60M1190,520q-80,70 -170,50M1500,240q40,60 10,150M300,640q90,40 180,-10", 5);
      for (const [x, y] of [[880, 330], [935, 300], [992, 312], [1040, 350]]) d += [7, 14, 21].map(r => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r1(r * 1.35)}" fill="none" stroke="${INK}" stroke-width="3"/>`).join("");
      this.t.innerHTML = d;
    },
    zeige(f) {
      const u = fahrt(f, 14, 96, 0.08), p = bis(u), e = p[p.length - 1];
      this.m.setAttribute("d", f < 13 ? "M-900,-900h1" : zieh([[-300, 175], ...p]));
      let s = "";
      // grüne Fahne auf dem Dach
      const we = i => 11 * Math.sin(f * 0.24 - i * 0.9) * i / 3, fo = [0, 1, 2, 3, 4].map(i => [1390 + i * 38, 306 + we(i)]), fu = [4, 3, 2, 1, 0].map(i => [1390 + i * 38, 418 + we(i)]);
      s += `<path d="${kurve(fo)}L${kurve(fu).slice(1)}Z" fill="${GRUEN}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + ring(1390, 298, 9);
      // gegenüber steht jemand
      const wi = Math.sin((f - 148) * 0.36);
      s += stelle(spiel(f, { wer: "dutt", x: PX, y: DACH + 8, g: G, blick: 340, saat: 4, ...MIENE.ruhig }, [[114, 10, { blick: 0, ...MIENE.staunt, kopf: { neig: 4 } }], [134, 10, { ...MIENE.froh, kopf: { neig: 0 }, arme: [{ winkel: [150 + 12 * wi, 12 + 12 * wi], hand: "offen" }, {}] }]])).svg;
      setze(this.g, s);
      // Rahmen, Hand mit Tuch
      let v = `<path fill-rule="evenodd" d="M-20,-20H1940V1100H-20ZM${X0},${Y0}V${Y0 + FH}H${X0 + FB}V${Y0}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>` + strich(`M${X0 - 26},${Y0 - 24}H${X0 + FB + 26}V${Y0 + FH + 24}H${X0 - 26}Z`, 4) + kiste(-20, 950, 1960, 44, PAPIER, 6);
      // Griff
      v += kiste(X0 + FB + 12, 470, 26, 60, WEISS, 4) + kiste(X0 + FB - 30, 486, 60, 22, WEISS, 4);
      if (f < 122) {
        const an = 1 - sanft((f - 1) / 12), i = p.length - 2, r = i % 2 ? 0 : (i === 2 ? -1 : 1), x = e[0] + 700 * an, y = e[1] + 900 * an, w = 7 * r + 5 * Math.sin(f * 0.8) * (f > 13 ? 1 : 0);
        const falt = k => 10 * Math.sin(f * 0.7 + k);
        v += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(1.16)">` + `<path d="M-150,${r1(-96 + falt(0))}Q-90,-138 -20,-116T126,${r1(-108 + falt(1))}Q172,-40 140,20T${r1(136 + falt(2))},124Q50,150 -14,122T-136,${r1(118 + falt(3))}Q-176,60 -146,4T-150,${r1(-96 + falt(0))}Z" fill="${PAPIER}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich("M-118,-66q30,24 24,64M108,-74q-26,30 -10,62M-104,92q34,-14 40,-44M98,94q-20,-18 -14,-42", 4)
 + "</g>" + handZeichnen({ haltung: "flach", ansicht: "ruecken", an: "mitte", x, y: y - 6, g: 0.42, dreh: -30 + 0.5 * w - 10 * (e[0] - 960) / 960, arm: 2600, strich: 6 }).ganz;
      }
      // blank: Glanzstriche laufen einmal über die Scheibe
      const gl = lin(f, 118, 20); if (gl > 0 && gl < 1) { const x = mische(200, 1500, gl); v += `<clipPath id="${id}c"><rect x="${X0}" y="${Y0}" width="${FB}" height="${FH}"/></clipPath><g clip-path="url(#${id}c)">${strich(`M${r1(x + 150)},150L${r1(x)},420M${r1(x + 210)},190L${r1(x + 110)},370`, 14, WEISS)}${strich(`M${r1(x + 160)},150L${r1(x + 10)},420M${r1(x + 220)},190L${r1(x + 120)},370`, 3)}</g>`; }
      setze(this.v, v);
    }
  };
})();

/* ---- 448 Der Schlüssel unter der Matte ---------------------------------- */
const p41matte = (() => {
  const id = "p41t", B = 890, G = 4.9, TX = 930, TB = 520, TY = 90, TH = B - TY;
  const schl = (x, y, w, g = 1) => bei(x, y, `<g transform="scale(${g})">` + [[INK, 12], [GRUEN, 0]].map(([c, z]) => `<path d="M0,0H92M66,0V26M88,0V30" fill="none" stroke="${c}" stroke-width="${13 + z}" stroke-linecap="square"/><circle cx="-26" cy="0" r="24" fill="none" stroke="${c}" stroke-width="${14 + z}"/>`).join("") + "</g>", dreh(w));
  /* zehn Schlösser, o = 0 zu … 1 auf; Mitte bei (0, 0) */
  const buegel = (o, b, h, w) => bei(0, -14 * o, strich(`M${-b},0V${-h}A${b},${b} 0 0 1 ${b},${-h}V${o > 0.3 ? -h * 0.6 : 0}`, w + 9) + strich(`M${-b},0V${-h}A${b},${b} 0 0 1 ${b},${-h}V${o > 0.3 ? -h * 0.6 : 0}`, w, WEISS), dreh(-16 * o));
  const loch = (y = 0, g = 1) => ring(0, y - 6 * g, 8 * g, INK, 0) + eck([[-4 * g, y - 4 * g], [4 * g, y - 4 * g], [7 * g, y + 17 * g], [-7 * g, y + 17 * g]], INK, 0);
  const riegel = (o, b) => kiste(-b - 60 * o + 0, -9, b * 2, 18, WEISS, 4.5) + kiste(-b * 0.7, -20, 20, 40, WEISS, 4) + kiste(b * 0.2, -20, 20, 40, WEISS, 4) + ring(-b * 0.2 - 60 * o, 0, 11, WEISS, 4);
  const S = [
    [150, 60, o => buegel(o, 26, 22, 11) + kiste(-46, -14, 92, 68) + loch(18)],
    [370, 74, o => riegel(o, 88)],
    [150, 190, o => kiste(-74, -30, 148, 60) + [-48, -16, 16, 48].map((x, i) => kiste(x - 13, -20, 26, 40, PAPIER, 3.5) + strich(`M${x - 5},${r1(-8 + 14 * ((o * 1.5 + i * 0.3) % 1))}h10`, 4)).join("")],
    [385, 196, o => ring(0, 0, 52) + strich(Array.from({ length: 12 }, (_, i) => `M${ecken([[42 * Math.cos(i * Math.PI / 6), 42 * Math.sin(i * Math.PI / 6)]])}L${ecken([[49 * Math.cos(i * Math.PI / 6), 49 * Math.sin(i * Math.PI / 6)]])}`).join(""), 3.5) + bei(0, 0, ring(0, 0, 28, PAPIER) + strich("M0,-24V-4", 7), dreh(230 * o))],
    [150, 456, o => kiste(-34, -46, 68, 92, WEISS) + loch(-4, 1.4)],
    [385, 330, o => strich(`M-96,-24q${r1(48 - 20 * o)},${r1(40 + 60 * o)} 96,${r1(20 + 40 * o)}T96,-24`, 20) + `<path d="M-96,-24q${r1(48 - 20 * o)},${r1(40 + 60 * o)} 96,${r1(20 + 40 * o)}T96,-24" fill="none" stroke="${WEISS}" stroke-width="10" stroke-dasharray="17 8"/>` + bei(0, 14 + 34 * o, buegel(o, 15, 12, 8) + kiste(-28, -8, 56, 44) + loch(12, 0.8))],
    [150, 320, o => ring(0, 0, 46) + bei(0, 0, strich("M-66,0H66M0,-66V66", 19) + strich("M-66,0H66M0,-66V66", 10, WEISS) + ring(0, 0, 16), dreh(150 * o))],
    [385, 462, o => kiste(-44, -50, 88, 100) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => kiste(-32 + (i % 3) * 23, -20 + Math.floor(i / 3) * 21, 16, 14, o > 0.2 && i === 4 ? INK : PAPIER, 3)).join("") + kiste(-32, -40, 62, 13, PAPIER, 3)],
    [150, 590, o => riegel(o, 84)],
    [385, 596, o => buegel(o, 34, 14, 13) + form("M-52,-14H52V18Q52,62 0,66Q-52,62 -52,18Z") + loch(18, 1.1)]
  ];
  const HA = 4;                                                                     // in dieses Schloss passt der Schlüssel
  return {
    n: 256,
    baue(svg) {
      [this.a, this.g] = lagen(svg, id, 2);
      let s = ohne(0, 0, W, B, WEISS) + steg(-100, 2020, B - 14, B + 132), z = ""; for (let i = 0; i < 44; i++) { const x = 30 + Math.floor(zufall(i) * 22) * 84, y = 60 + Math.floor(zufall(i + 60) * 19) * 42; if (x < 760 || x > 1520) z += `M${x},${y}h62v28h-62z`; } s += strich(z, 2.2);
      s += kiste(170, 200, 330, 330, WEISS, 6) + kiste(194, 224, 282, 282, PAPIER, 5) + strich("M335,224V506M194,365H476", 5) + kiste(150, 530, 370, 26, WEISS, 5);
      s += strich(`M1700,${B - 60}l-20,-150M1700,${B - 60}q-10,-160 60,-230M1700,${B - 60}q30,-90 90,-110`, 5) + form(`M1680,${B - 206}q-60,-60 -20,-130q50,50 20,130ZM1760,${B - 290}q-30,-80 40,-130q40,80 -40,130ZM1790,${B - 170}q30,-70 100,-60q-20,70 -100,60Z`, WEISS, 5) + form(`M1636,${B - 96}H1764L1746,${B}H1654Z`, WEISS, 5) + kiste(1626, B - 116, 148, 26);
      s += kiste(TX - 44, TY - 44, TB + 88, TH + 44, WEISS, 6);
      this.a.innerHTML = s;
    },
    zeige(f) {
      let s = "";
      const auf = haus(lin(f, 192, 24));
      // dahinter ist es dunkel
      s += ohne(TX, TY, TB, TH, INK);
      // Tür mit zehn Schlössern, Angel rechts
      const c = Math.cos(auf * 1.08), sk = 46 * Math.sin(auf * 1.08), lx = TX + TB - TB * c;
      s += eck([[TX + TB, TY], [lx, TY - sk], [lx, B + sk], [TX + TB, B]], PAPIER, 7);
      const an = i => i === HA ? 150 : 158 + [1, 0, 2, 3, 4, 5, 6, 7, 8, 9][i] * 3.4;
      let sl = ""; S.forEach(([x, y, z], i) => { const n = f - an(i), o = n < 0 ? 0 : Math.min(1, n / 4) + feder(n - 4, 0.14, 1.1, 4); sl += bei(x, y + 40, z(o)); if (i !== HA || f >= 150) sl += schlag(n, x, y + 40, 70, 7, 0, PI2, 22, 5); });
      if (f >= 146) sl += schl(S[HA][0] - 74, S[HA][1] + 40, 0, 0.8);
      s += c > 0.995 ? bei(TX, TY, sl) : `<g transform="matrix(${r1(c * 1000) / 1000} ${r1(sk / TB * 1000) / 1000} 0 ${r1((TH + sk * 1.2) / TH * 1000) / 1000} ${r1(lx)} ${r1(TY - sk)})">${sl}</g>`;
      // Fußmatte, die linke Ecke geht hoch
      const h = weg(f, 97, 10), M = [[TX - 10, B + 26], [TX + TB - 10, B + 26], [TX + TB + 60, B + 104], [TX - 80, B + 104]];
      const KX = TX + 40, KY = B + 62, da = f < 112;
      if (h > 0.02) {
        s += eck(M, `url(#${id})`, 4) + (da ? schl(KX, KY, -8, 0.9) + schlag(f - 104, KX + 20, KY, 70, 9, 0, PI2, 26, 6) : "");
        const a = mische(0, 250, h), k1 = [M[0][0] + a, M[0][1]], k2 = [M[3][0] + a * 1.3, M[3][1]], e1 = [k1[0] + a * 0.62, k1[1] - 200 * h * (1 - h) - 34 * h], e2 = [k2[0] + a * 0.74, k2[1] - 240 * h * (1 - h) - 44 * h];
        s += eck([k1, M[1], M[2], k2], WEISS, 6) + strich(`M${r1(k1[0] + 60)},${M[0][1] + 14}H${TX + TB - 34}L${TX + TB + 12},${B + 90}H${r1(k2[0] + 60)}`, 4)
          + form(`M${ecken([k1])}Q${ecken([[k1[0] - 26 * h, k1[1] - 40 * h]])} ${ecken([e1])}L${ecken([e2])}Q${ecken([[k2[0] - 30 * h, k2[1] - 48 * h]])} ${ecken([k2])}Z`, PAPIER, 6);
      } else s += eck(M, WEISS, 6) + strich(`M${TX + 20},${B + 40}H${TX + TB - 34}L${TX + TB + 12},${B + 90}H${TX - 34}Z`, 4) + strich([0, 1, 2, 3, 4, 5].map(i => `M${TX + 50 + i * 80},${B + 64}l20,-12l20,12l20,-12`).join(""), 4);
      // die Figur
      const X1 = 730, FU = B + 32, XB = 800, HX = TX + S[HA][0] - 102, HY = TY + S[HA][1] + 40, XS = HX - 27 * G, ECKE = [M[3][0] + 22, M[3][1] - 24], FASST = [KX - 34, KY - 2];
      const P = spiel(f, { wer: "locken-kurz", x: 130, y: FU, g: G, blick: 90, saat: 2, ...MIENE.ruhig }, [[0, "geh", X1, { dauer: 36, schritt: 26 }], [38, 8, { ...MIENE.staunt, kopf: { neig: -12 } }], [50, 8, { kopf: { neig: 8 } }], [60, 9, { blick: 45, kopf: { neig: 0 }, ...MIENE.ratlos, arme: [{ winkel: [20, 50], hand: "offen" }, { winkel: [20, 50], hand: "offen" }] }],
        [74, "geh", XB, { dauer: 8, fest: 90, schritt: 14 }], [83, 14, { ...MENSCH.beuge(1, 1), ...MIENE.ruhig, seh: [0, 0.8], arme: [{ winkel: [20, 24] }, { zu: ECKE, hand: "faust" }] }], [104, 8, { arme: [{ zu: FASST, hand: "faust", haelt: true }, { winkel: [26, 30] }] }],
        [114, 14, { ...MENSCH.beuge(0), seh: [0, 0], ...MIENE.froh, augen: "punkt", kopf: { neig: 0 }, arme: [{ zu: [XB + 26 * G, FU - 58 * G], hand: "faust", haelt: true }, {}] }], [126, "geh", XS, { dauer: 9, schritt: 12, arme: [{ zu: [XB + 26 * G, FU - 58 * G], hand: "faust", haelt: true }, null] }],
        [135, 9, { arme: [{ zu: [HX, HY], hand: "faust", haelt: true }, {}] }], [158, 7, { arme: HAENGT, ...MIENE.staunt }], [165, "geh", 716, { dauer: 22, fest: 90, schritt: 14 }], [218, 10, { blick: 30, ...MIENE.froh, augen: "punkt", arme: ZUCKT }]]);
      P.arme = (P.arme || HAENGT).map(q => q || {});
      const los = MENSCH.weich(anteil(f, 101, 10)), hh = Math.min(h, 0.32); if (f >= 97 && f < 111) P.arme[1] = { von: { zu: [ECKE[0] + 290 * hh, ECKE[1] - 60 * hh - 200 * hh * (1 - hh)], hand: "faust" }, nach: { winkel: [26, 30] }, t: los, hand: los < 0.3 ? "faust" : "offen" }; else if (f >= 111 && f < 122) P.arme[1] = { winkel: [26, 30] };
      if (f >= 122 && f < 130) P.arme[1] = { von: { winkel: [26, 30] }, nach: {}, t: MENSCH.weich(anteil(f, 121, 9)) };
      if (f >= 126 && f < 135) P.arme[0] = { zu: [P.x + mische(26, 27, anteil(f, 126, 9)) * G, FU - 58 * G], hand: "faust", haelt: true };
      const inHand = f >= 112 && f < 146;
      s += inHand ? mit(P, q => schl(q[0][0] + 26, q[0][1], f < 126 ? mische(-8, 0, anteil(f, 114, 12)) : 0, 0.8)).svg : stelle(P).svg;
      setze(this.g, s);
    }
  };
})();

/* ---- 453 Der Schalter beim Nachbarn ------------------------------------- */
const p41schalter = (() => {
  const id = "p41n", B = 800, G = 3.96, LX = 60, LB = 740, RX = 1120, RB = 740, Y = 210, SX = LX + LB - 8, SY = 510;
  const KAB = [[SX, SY + 30], [SX, 880], [RX + 380, 880], [RX + 380, B - 3], [RX + RB - 40, B - 3], [RX + RB - 40, Y + 6], [RX + 260, Y + 6], [RX + 260, Y + 60]];
  const L = KAB.slice(1).map((p, i) => Math.hypot(p[0] - KAB[i][0], p[1] - KAB[i][1])), LL = L.reduce((a, b) => a + b, 0);
  const ort = u => { let r = klemme(u) * LL; for (let i = 0; i < L.length; i++) { if (r <= L[i]) return [mische(KAB[i][0], KAB[i + 1][0], r / L[i]), mische(KAB[i][1], KAB[i + 1][1], r / L[i])]; r -= L[i]; } return KAB[KAB.length - 1]; };
  const D = [26, 84, 128], LAUF = 22, lampe = (x, an) => strich(`M${x},${Y}v50`, 6) + form(`M${x - 62},${Y + 108}L${x - 30},${Y + 50}H${x + 30}L${x + 62},${Y + 108}Z`, WEISS, 5) + form(`M${x - 24},${Y + 108}a24,24 0 0 0 48,0Z`, an ? GRUEN : `url(#${id})`, 5) + (an ? strich([-1.2, -0.6, 0, 0.6, 1.2].map(a => `M${ecken([[x + 52 * Math.sin(a), Y + 114 + 52 * Math.cos(a)]])}L${ecken([[x + 84 * Math.sin(a), Y + 114 + 84 * Math.cos(a)]])}`).join(""), 5) : "");
  return {
    n: 226,
    baue(svg) {
      svg.innerHTML = `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${WEISS}"/><rect width="${W}" height="${H}" fill="url(#${id})"/><g></g>`; this.g = svg.lastElementChild;
      let s = `<path d="M1010,120a46,46 0 1 1 -40,-70a38,38 0 0 0 40,70Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
      for (const [x, y] of [[90, 70], [420, 40], [880, 230], [1080, 300], [1420, 50], [1840, 90], [900, 420]]) s += `<path d="M${x},${y - 13}L${x + 4},${y - 4}L${x + 13},${y}L${x + 4},${y + 4}L${x},${y + 13}L${x - 4},${y + 4}L${x - 13},${y}L${x - 4},${y - 4}Z" fill="${WEISS}" stroke="${INK}" stroke-width="2.5"/>`;
      s += kiste(16, B, 1888, 158, WEISS, 6) + strich("M120,860h80M420,910h60M1660,920h90M1780,850h60", 4);
      // Zaun zwischen den Häusern
      for (let i = 0; i < 5; i++) s += eck([[846 + i * 46, B], [846 + i * 46, B - 100], [862 + i * 46, B - 122], [878 + i * 46, B - 100], [878 + i * 46, B]], WEISS, 4.5);
      this.haus = s;
    },
    zeige(f) {
      let s = this.haus;
      const an = D.filter(d => f >= d + LAUF).length % 2 === 1, letzt = Math.max(...D.map(d => f >= d ? d : -99));
      const zimmer = (x, b, hell) => eck([[x - 34, Y - 12], [x + b + 34, Y - 12], [x + b / 2 + 150, 90], [x + b / 2 - 150, 90]], WEISS, 6) + ohne(x, Y, b, B - Y, hell ? PAPIER : WEISS) + (hell ? "" : ohne(x, Y, b, B - Y, `url(#${id})`)) + strich(`M${x},${B}V${Y - 12}H${x + b}V${B}`, 14) + strich(`M${x},${B}V${Y - 12}H${x + b}V${B}`, 4, WEISS);
      // eigenes Zimmer: bleibt dunkel
      s += zimmer(LX, LB, false) + lampe(LX + 400, false);
      s += form(`M${LX + 40},${B - 26}V${B - 190}q0,-34 34,-34H${LX + 130}q34,0 34,34V${B - 116}H${LX + 280}V${B - 26}Z`, WEISS, 5) + strich(`M${LX + 164},${B - 116}V${B - 66}H${LX + 280}M${LX + 60},${B - 26}v26M${LX + 260},${B - 26}v26`, 5) + kiste(LX + 60, 330, 170, 130, WEISS, 5) + strich(`M${LX + 76},444l44,-60l32,34l30,-26l32,52`, 4);
      // Haus gegenüber
      s += zimmer(RX, RB, an) + lampe(RX + 260, an);
      s += kiste(RX + 560, B - 150, 110, 150, WEISS, 5) + strich(`M${RX + 560},${B - 78}h110M${RX + 606},${B - 112}h18M${RX + 606},${B - 40}h18`, 5) + kiste(RX + 576, B - 226, 78, 60, WEISS, 5) + strich(`M${RX + 615},${B - 196}v-18M${RX + 615},${B - 196}l14,8M${RX + 588},${B - 166}v14M${RX + 642},${B - 166}v14`, 4);
      const hoch = [D[0], D[2]].some(d => f >= d + LAUF + 3) && an ? Math.max(...[D[0], D[2]].map(d => f >= d + LAUF + 3 && f < d + LAUF + 60 ? weg(f, d + LAUF + 3, 8) : 0)) : 0;
      const np = !an ? { ...MIENE.ruhig, augen: "zu", kopf: { neig: 2 * Math.sin(f * 0.12) } } : f >= D[2] + LAUF + 26 ? { ...MIENE.ernst, blick: mische(360, 325, MENSCH.weich(anteil(f, D[2] + LAUF + 26, 9))), arme: "kreuz", kr: MENSCH.weich(anteil(f, D[2] + LAUF + 26, 9)) } : { ...MIENE.staunt, blick: 0, seh: [0, -0.7] };
      s += this.bett(np, an ? Math.max(hoch, f > D[2] + LAUF ? 1 : 0) : 0, f, an);
      // Kabel unter der Straße, der Strom läuft grün
      const kab = zieh(KAB); s += strich(kab, 15) + strich(kab, 6, WEISS);
      const q = lin(f, letzt, LAUF); if (letzt >= 0 && q < 1) { const p = []; for (let i = 0; i <= 14; i++) p.push(ort(q - 0.11 * (1 - i / 14))); s += strich(zieh(p), 24) + strich(zieh(p), 14, GRUEN) + ring(...ort(q), 17, GRUEN, 5); }
      // Schalter an der Wand
      const zu = D.filter(d => f >= d).length % 2; s += kiste(SX - 34, SY - 42, 30, 84, WEISS, 5) + bei(SX - 34, SY, eck([[0, -22], [0, 22], [-15, zu ? 20 : 4], [-15, zu ? -4 : -20]], WEISS, 4.5));
      for (const d of D) s += schlag(f - d, SX - 40, SY, 36, 7, 1.7, 4.6, 26, 5);
      // die Figur
      const x = SX - 158, y = B + 4, KNOPF = zu_ => [SX - 58, SY + (zu_ ? 12 : -8)];
      const liste = []; D.forEach((d, i) => { liste.push([d - 12, 9, { arme: [{ zu: [SX - 76, KNOPF(i % 2 === 0)[1]], hand: "zeigen" }, {}], ...MIENE.ruhig, blick: 90 }], [d - 3, 3, { arme: [{ zu: KNOPF(i % 2 === 0), hand: "zeigen" }, {}] }], [d + 7, 9, { arme: HAENGT }]); if (i < 2) liste.push([d + 16, 9, { blick: 20, seh: [-0.2, -0.9], ...MIENE.ratlos }]); if (i === 0) liste.push([d + 28, 9, { arme: ZUCKT, seh: [0, 0] }]); });
      liste.push([D[2] + 17, 9, { blick: 90, kopf: { neig: 0 } }], [D[2] + LAUF + 26, 9, { blick: 75, ...MIENE.staunt, arme: [{ winkel: [40, 84], hand: "offen" }, { winkel: [36, 84], hand: "offen" }] }]);
      s += stelle(spiel(f, { wer: "tolle", x, y, g: G, blick: 90, saat: 4, ...MIENE.ruhig }, liste)).svg;
      setze(this.g, s);
    },
    bett(p, hoch, f, an) {
      const x = RX + 270, y = B; let s = kiste(x - 150, y - 300, 300, 300, WEISS, 6) + kiste(x - 128, y - 278, 256, 120, PAPIER, 4.5) + form(`M${x - 104},${y - 172}q-14,-70 30,-74H${x + 74}q44,4 30,74Z`, WEISS, 5);
      const yy = y + 22 - 26 * hoch + 66 * (1 - hoch), kreuz = p.arme === "kreuz", kopf = stelle({ g: 3.7, wer: "schnauzer", blick: 0, lid: p.augen === "zu" ? 0 : MENSCH.lid(f, 6), ...p, mund: "keiner", x, y: yy, arme: kreuz ? [{ von: {}, nach: { zu: [x + 37, yy - 152], hand: "locker" }, t: p.kr }, { von: {}, nach: { zu: [x - 37, yy - 163], hand: "locker" }, t: p.kr }] : [{}, {}] }).svg;
      s += `<clipPath id="${id}b"><rect x="${x - 220}" y="0" width="440" height="${y - 150}"/></clipPath><g clip-path="url(#${id}b)">${kopf}</g>`;
      s += form(`M${x - 158},${y - 26}V${y - 150}Q${x - 80},${y - 172} ${x},${y - 158}T${x + 158},${y - 150}V${y - 26}Z`, WEISS, 6) + strich(`M${x - 158},${y - 118}Q${x - 80},${y - 138} ${x},${y - 124}T${x + 158},${y - 118}`, 5) + strich(`M${x - 90},${y - 90}l30,24M${x},${y - 84}l30,24M${x + 90},${y - 90}l30,24`, 4) + kiste(x - 158, y - 30, 316, 20, WEISS, 5) + kiste(x - 150, y - 10, 18, 10, INK, 2) + kiste(x + 132, y - 10, 18, 10, INK, 2);
      return s;
    }
  };
})();

/* ---- 805 Zugbrücke von außen: dieselbe Burg, wir stehen bei den Gästen ----------------- */
const p41aussen = (() => {
  const id = "p41e", B = 880, G = 4.1, UFER = 690, GX = 1250, WD = 170, TOR = 420, L = GX - UFER + 34, DI = 46, FU = B + 10;
  const zinnen = (a, b, y) => { let d = `M${a},${y}`; for (let x = a; x < b - 1; x += 88) d += `V${y - 54}H${Math.min(x + 48, b)}V${y}H${Math.min(x + 88, b)}`; return d; };
  const kette = (a, b, durch = 0) => { const q = `M${ecken([a])}Q${ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + durch]])} ${ecken([b])}`; return strich(q, 15) + `<path d="${q}" fill="none" stroke="${WEISS}" stroke-width="5.5" stroke-dasharray="15 11"/>`; };
  /* Brücke unter dem Winkel w (0 liegt sie, 90 Grad steht sie), wack drückt ihr freies Ende nach unten */
  const bruecke = (w, wack = 0) => { const P = (l, h) => [GX - l * Math.cos(w) - h * Math.sin(w), B - l * Math.sin(w) + h * Math.cos(w) + wack * Math.sin(Math.PI * l / L)];
    return [eck([P(0, 0), P(L * .25, 0), P(L * .5, 0), P(L * .75, 0), P(L, 0), P(L, DI), P(L * .75, DI), P(L * .5, DI), P(L * .25, DI), P(0, DI)], INK, 6) + strich(Array.from({ length: 9 }, (_, i) => zieh([P(52 + i * 60, 3), P(52 + i * 60, DI - 3)])).join(""), 4, WEISS)
      + [110, 290, 470].map(l => eck([P(l - 11, -7), P(l + 11, -7), P(l + 11, DI + 7), P(l - 11, DI + 7)], WEISS, 5)).join("") + ring(...P(L - 50, 0), 13, WEISS, 5) + ring(...P(0, 14), 18, WEISS, 6) + ring(...P(0, 14), 5, INK, 0), P(L - 50, 0)]; };
  return {
    n: 232, varianten: { wartet: "Brücke oben, drei warten", steg: "Ein Steg wird danebengelegt", kurbel: "Brücke unten, Kurbel auch außen" },
    baue(svg, v) {
      this.v = v || "wartet";
      svg.innerHTML = grund(id, `<defs><pattern id="${id}d" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="${INK}"/><circle cx="4.5" cy="4.5" r="1.5" fill="${WEISS}"/></pattern></defs>`) + "<g></g><g></g>";
      this.g = svg.lastElementChild;
      // Burgmauer im Raster, damit die hellen Fenster zu sehen sind; davor der Torturm im Schnitt
      let s = form(zinnen(GX + WD, 2010, 300) + `V${B}H${GX + WD}Z`, `url(#${id})`, 5);
      s += form(`M-60,${B}H${UFER}V1130H-60Z`, WEISS, 6) + form(`M${GX},${B}H2000V1130H${GX}Z`, WEISS, 6) + strich([0, 1, 2, 3, 4].map(i => `M${UFER - 40 - i * 130},${B + 60 + (i % 2) * 50}h50M${GX + 60 + i * 150},${B + 70 + (i % 2) * 40}h60`).join(""), 3.5);
      s += form(zinnen(GX - 20, GX + WD + 20, 130) + `V196H${GX + WD}V${B - TOR}H${GX}V196H${GX - 20}Z`, WEISS, 6);
      let z = ""; for (let i = 0; i < 9; i++) z += `M${GX + 14 + (i % 3) * 52},${220 + Math.floor(i / 3) * 58 + (i % 2) * 20}h34v18h-34z`; s += strich(z, 2.5);
      s += kiste(GX, B - TOR, WD, TOR, `url(#${id}d)`, 6) + kiste(GX - 12, B - TOR - 14, WD + 24, 28, WEISS, 5);
      svg.children[svg.children.length - 2].innerHTML = s;
    },
    fenster(f) {                                                                    // drüben brennt Licht, die Kerze flackert
      return [[1530, 430], [1740, 430]].map(([x, y], i) => { const fl = 3 * Math.sin(f * .31 + i * 2);
        return kiste(x - 52, y, 104, 140, WEISS, 6) + strich(`M${x},${y}V${y + 140}M${x - 52},${y + 58}H${x + 52}`, 4) + kiste(x - 9, y + 92, 18, 48, WEISS, 4) + form(`M${r1(x + fl)},${y + 58}q13,16 0,32q-13,-16 0,-32Z`, WEISS, 4) + kiste(x - 66, y + 140, 132, 16, WEISS, 5); }).join("");
    },
    zeige(f) {
      const v = this.v; let s = this.fenster(f) + NATUR.wasser(id + "w", f, { oben: 1002, unten: 1130, links: UFER + 3, rechts: GX - 3, welle: 8, laenge: 150 });
      const RO = [GX, B - TOR - 96], fig = (a, l) => stelle(spiel(f, { y: FU, blick: 90, ...MIENE.ruhig, ...a }, l)).svg;
      const liegt = v === "kurbel", druck = [74, 100].reduce((q, a) => q + 15 * Math.max(0, Math.sin(Math.PI * anteil(f, a, 20))), 0) + (f > 136 ? 3 * Math.abs(Math.sin(f * .3)) * (1 - anteil(f, 196, 14)) : 0), [br, sp] = bruecke(liegt ? 0 : Math.PI / 2, liegt ? druck : 0);
      s += kette(sp, RO, liegt ? 26 : 0) + kiste(GX - 6, RO[1] - 18, 46, 36, PAPIER, 5) + br;
      if (v === "wartet") {
        const oben = { seh: [.7, -.7], kopf: { neig: -7 } };
        s += fig({ wer: "ein-zopf-vorn", x: 400, g: G, saat: 2, ...oben }, [[66, 14, { seh: [.4, .8], kopf: { neig: 9 } }], [128, 14, { ...oben }]])
          + fig({ wer: "zwei-knoten", x: 200, g: 2.7, saat: 5, ...oben }, [[150, 14, { seh: [.5, -.9], kopf: { neig: -12 } }]])
          + fig({ wer: "locken-kurz", x: 592, g: 2.9, saat: 7, ...oben }, [[30, 12, { arme: [{ winkel: [118, 6], hand: "zeigen" }, {}] }], [70, 14, { arme: HAENGT }], [150, 16, { seh: [.6, 0], kopf: { neig: 4 } }]]);
      } else if (v === "steg") {
        // Der Steg steht aufrecht am Ufer und wird umgelegt; er trägt zu derselben Tür
        const LG = GX - UFER + 130, FX = UFER - 50, k = anteil(f, 44, 40), w = Math.PI / 2 * (1 - Math.pow(k, 2.4)), n = f - 84, ho = feder(n, 14, .9, 6), Q = (l, h) => [FX + l * Math.cos(w) - h * Math.sin(w) * -1, B + 26 - l * Math.sin(w) + h * Math.cos(w) - Math.max(0, ho) * l / LG];
        const steg = eck([Q(0, -22), Q(LG, -22), Q(LG, 4), Q(0, 4)], WEISS, 6) + strich(Array.from({ length: 11 }, (_, i) => zieh([Q(34 + i * 62, -20), Q(34 + i * 62, 2)])).join(""), 3.5);
        const an = [FX - 8, B - 42 * G], P0 = { wer: "bob-mit-pony", x: FX - 92, g: G, saat: 3, ...MIENE.ernst, arme: [{ zu: [FX - 16, B - 54 * G], hand: "offen" }, { zu: [FX - 16, B - 40 * G], hand: "offen" }] };
        const z = fig(P0, [[28, 14, { lehne: 9, ...MIENE.muehe, arme: [{ zu: [FX + 16, B - 54 * G], hand: "offen" }, { zu: [FX + 10, B - 40 * G], hand: "offen" }] }], [56, 12, { lehne: 0, arme: [{ winkel: [66, 10], hand: "offen" }, { winkel: [58, 14], hand: "offen" }], ...MIENE.staunt }], [94, 10, { arme: HAENGT, ...MIENE.froh }], [110, "geh", GX + 84, { dauer: 84, schritt: 21 }], [196, 12, { blick: 0, ...MIENE.froh }]]);
        s += steg + staub(n, GX + 60, B + 6, 1.6, 8, 22) + schlag(n, GX + 60, B - 4, 50, 7, -3, -.2, 40, 6) + z;
      } else {
        // Winde außen: Bock, Trommel, grüne Kurbel; die Kette liegt am Boden zur Brücke
        const KX = 130, KY = 670, kn = [KX - 40, KY - 46];
        s += kette([KX + 30, KY + 20], [UFER - 34, B + 4], 120) + eck([[KX - 62, B], [KX - 30, KY - 30], [KX + 30, KY - 30], [KX + 62, B]], WEISS, 6) + strich(`M${KX - 50},${B - 84}H${KX + 50}`, 5) + ring(KX, KY, 46, WEISS, 6) + strich([0, 1, 2, 3].map(i => `M${KX},${KY}l${r1(44 * Math.cos(i * Math.PI / 2 + .5))},${r1(44 * Math.sin(i * Math.PI / 2 + .5))}`).join(""), 4) + strich(zieh([[KX, KY], kn]), 20) + strich(zieh([[KX, KY], kn]), 10, GRUEN) + ring(...kn, 14, GRUEN, 5) + ring(KX, KY, 10, WEISS, 5);
        const wippt = a => [[a, 8, { huefte: [0, 5], lehne: 4 }], [a + 10, 9, { huefte: [0, 0], lehne: 0 }]], sinkt = x => druck * Math.sin(Math.PI * klemm((GX - x) / L, 0, 1));
        const q = spiel(f, { wer: "ein-zopf-vorn", x: 560, y: FU, g: G, blick: 90, saat: 2, ...MIENE.ernst, seh: [.4, .9], kopf: { neig: 9 } }, [[22, "geh", 800, { dauer: 40, schritt: 20 }], [64, 8, { arme: BREIT }], ...wippt(74), ...wippt(100), [122, 10, { arme: HAENGT, ...MIENE.froh, seh: [0, 0], kopf: { neig: 0 } }], [136, "geh", GX + 84, { dauer: 58, schritt: 21 }], [198, 12, { blick: 0 }]]);
        if (f >= 62 && f < 136) { const h = sinkt(q.x); q.y += h; q.beine = q.beine.map(b => ({ ...b, fuss: [b.fuss[0], b.fuss[1] + h] })); }
        s += fig({ wer: "zwei-knoten", x: 270, g: 2.7, saat: 5, seh: [.6, .3] }, [[128, 10, MIENE.froh], [146, "geh", 860, { dauer: 78, schritt: 21 }]]) + fig({ wer: "locken-kurz", x: 410, g: 2.9, saat: 7, seh: [.6, .5] }, [[120, 10, MIENE.froh], [140, "geh", 1060, { dauer: 78, schritt: 21 }]]) + stelle(q).svg;
      }
      setze(this.g, s);
    }
  };
})();

/* ---- 886 Klingelschild klappt auf ---------------------------------------
   Neben der Rathaustür: Ein Schild klappt Fach um Fach nach unten auf, bis es am Boden ankommt. Das letzte Fach ist noch leer. */
const TEXTE = { schild: ["RATHAUS", "UNTERNEHMEN", "STIFTUNGEN", "KIRCHEN", "ANDERE VERWALTUNGEN", "INTERNATIONAL"], ein: "WEBER", namen: ["KOCH", "WEBER", "NOWAK", "KLEIN", "DEMIR", "WOLF", "BAUER", "MEYER"] };
const schrift = (t, x, y, g, anker = "start") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${anker}" font-family="Space Mono, monospace" font-weight="700" font-size="${g}">${t}</text>`;
const p41schildlang = {
  n: 282,
  baue(svg) {
    const id = "p41n", B = 940; [this.a, this.g] = lagen(svg, id, 2);
    // Wand aus großen Quadern, Tür mit Stufe und Vordach, am Rand ein Fenster
    let s = steg(30, 1890, B - 20, B + 60) + kiste(110, -40, 1700, B + 34, WEISS, 5), z = ""; for (let r = 0; r < 9; r++) { const y = 60 + r * 104; z += `M110,${y}H1810`; for (let i = 0; i < 8; i++) z += `M${240 + i * 226 + (r % 2 ? 113 : 0)},${y}v104`; } s += `<clipPath id="${id}w"><rect x="110" y="0" width="1700" height="${B - 6}"/></clipPath><g clip-path="url(#${id}w)">${strich(z, 2)}</g>`;
    s += kiste(196, 250, 392, B - 256, WEISS, 5) + kiste(232, 286, 320, B - 292, INK, 5) + strich(`M392,300V${B - 10}`, 4, WEISS) + [0, 1].map(i => `<rect x="${256 + i * 152}" y="318" width="112" height="210" fill="none" stroke="${WEISS}" stroke-width="3.5"/><rect x="${256 + i * 152}" y="560" width="112" height="${B - 600}" fill="none" stroke="${WEISS}" stroke-width="3.5"/>`).join("") + ring(376, 620, 8, WEISS, 0) + ring(408, 620, 8, WEISS, 0) + eck([[160, 250], [624, 250], [580, 196], [204, 196]], WEISS, 5) + kiste(176, B - 26, 432, 34, WEISS, 5) + kiste(1590, 170, 160, 260, WEISS, 5) + ohne(1590, 170, 160, 260, `url(#${id})`) + kiste(1590, 170, 160, 260, "none", 5) + strich("M1670,170V430M1590,300H1750", 4) + kiste(1574, 430, 192, 22, WEISS, 5);
    this.a.innerHTML = s;
  },
  zeige(f) {
    const B = 940, X0 = 716, BR = 500, OB = 96, HO = 112, AB = [34, 68, 98, 126, 152, 176], g = 4.3, FX = 1440, n = TEXTE.schild.length;
    // Fach i in seinem eigenen Maß, Oberkante bei 0; umgeklappt zeigt es die leere Rückseite
    const fach = (i, hinten) => kiste(0, 0, BR, HO, WEISS, 5.5) + (hinten ? "" : (i < n ? schrift(TEXTE.schild[i], 26, HO / 2 + 12, 34) : strich(`M28,${HO / 2 + 10}h150`, 3.5)) + ring(BR - 44, HO / 2, 25, WEISS, 5) + ring(BR - 44, HO / 2, 13, i ? INK : GRUEN, i ? 0 : 4)) + ring(12, 12, 3, INK, 0) + ring(BR - 12, 12, 3, INK, 0);
    let s = "", offen = 0, wackelt = 0;
    AB.forEach((a, i) => { if (f >= a) { offen = i + 1; wackelt = feder(f - a - 8, 5, .9, 5); } });
    const zeichne = i => { const y = OB + i * HO; if (!i) return bei(X0, y, fach(0)); const t = f - AB[i - 1], u = klemme(t / 9), w = Math.PI * u * u, c = -Math.cos(w); if (t < 0) return ""; return bei(X0, y, `<g transform="scale(1 ${Math.abs(c) < .02 ? .02 : r1(c * 1000) / 1000})">${c < 0 ? fach(i, 1) : fach(i)}</g>`) + strich(`M${X0 + 60},${y - 7}v14M${X0 + BR - 60},${y - 7}v14`, 9) + schlag(t - 9, X0 + BR / 2, y + HO, 262, 2, 0, Math.PI, 26); };
    // was gerade klappt, liegt vor den anderen
    for (let i = 0; i <= offen; i++) s += zeichne(i);
    s = `<g transform="translate(${r1(wackelt * .4)} 0)">${s}</g>`;
    // Die Person liest mit, der Blick wandert mit nach unten; am Boden tritt sie zurück
    const HIN = [{}, { winkel: [16, 96], hand: "faust" }], liste = [[AB[0] + 6, 6, { ...MIENE.staunt, lehne: -6 }], [AB[0] + 20, 9, { ...MIENE.ruhig, brauen: "hoch", lehne: 0, seh: [0, -.5] }]];
    [1, 2, 3, 4].forEach(i => liste.push([AB[i] + 5, 9, { seh: [.2, -.5 + i * .3], kopf: { neig: -10 + i * 6 }, lehne: i * 2, mund: ["klein", "gerade", "schief", "welle"][i - 1] }]));
    liste.push([AB[5] + 4, 6, { ...MIENE.staunt, lehne: -6, kopf: { neig: 10 }, seh: [.2, .9], arme: [{ winkel: [46, 40], hand: "offen" }, { winkel: [40, 50], hand: "offen" }] }], [AB[5] + 28, 14, { ...MENSCH.beuge(1, .8), arme: HAENGT, ...MIENE.ratlos, seh: [.2, .4] }], [AB[5] + 62, 14, { ...MENSCH.beuge(0), blick: 330, kopf: { neig: 0 }, seh: [0, 0], arme: ZUCKT }]);
    const p = spiel(f, { wer: "runde-brille", x: FX, y: B + 30, g, blick: 270, saat: 4, ...MIENE.ruhig, seh: [0, -.6], kopf: { neig: -10 }, arme: HIN }, liste);
    setze(this.g, s + staub(f - AB[5] - 9, X0 + BR / 2, B + 2, 1.1, 8, 20) + stelle(p).svg);
  }
};
/* ---- 887 und 888 Klingelbrett mit Namen ---------------------------------
   Haustür und Klingelbrett aus der Nähe, acht Knöpfe. 887: Nur an einem steht ein Name, und auf den Druck öffnet sofort jemand.
   888: An allen stehen Namen, und beim Lesen geht verloren, zu wem man wollte. */
const p41brett = id => {
  const B = 940, KN = i => [842 + (i % 2) * 236, 268 + (i >> 1) * 108], TX = 1360, TY = 330, TB = 300;
  return {
    fest() {
      let s = steg(30, 1890, B - 20, B + 60) + kiste(110, -40, 1700, B + 34, WEISS, 5), z = ""; for (let i = 0; i < 44; i++) { const x = 130 + zufall(i + 7) * 1600, y = 30 + zufall(i + 61) * 860; z += `M${r1(x)},${r1(y)}h52v20h-24`; } s += strich(z, 2);
      s += kiste(250, 250, 250, 330, WEISS, 5) + ohne(264, 264, 222, 302, `url(#${id})`) + kiste(264, 264, 222, 302, "none", 4) + strich("M375,264V566M264,400H486", 4) + kiste(230, 580, 290, 24, WEISS, 5) + form("M300,580l-10,-54h64l-10,54Z", WEISS, 4) + form("M322,526C312,480 282,470 286,440C312,446 324,480 322,526C328,470 350,458 362,430C372,470 344,500 322,526Z", WEISS, 4);
      return s + eck([[TX - 70, TY - 34], [TX + TB + 70, TY - 34], [TX + TB + 36, TY - 82], [TX - 36, TY - 82]], WEISS, 5) + kiste(TX - 34, TY - 34, TB + 68, B - TY + 28, WEISS, 5) + kiste(TX, TY, TB, B - TY - 6, INK, 5) + kiste(TX - 46, B - 22, TB + 92, 34, WEISS, 5);
    },
    // Tür: a = 0 zu, 1 offen; das Blatt hängt rechts und schwingt nach innen
    tuer(a) { const c = Math.cos(a * 1.42), x1 = TX + TB, x0 = x1 - TB * c, h = 40 * Math.sin(a * 1.42), y0 = TY + 4 + h, y1 = B - 8 - h * .7, q = (u, v) => [mische(x0, x1, u), mische(mische(y0, TY + 4, u), mische(y1, B - 8, u), v)]; return eck([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], WEISS, 5) + eck([q(.16, .07), q(.84, .07), q(.84, .4), q(.16, .4)], `url(#${id})`, 4) + eck([q(.16, .5), q(.84, .5), q(.84, .93), q(.16, .93)], WEISS, 4) + (c > .3 ? ring(...q(.07, .53), 10, INK, 0) : ""); },
    // Brett mit acht Fächern: Knopf, daneben das Namensschild; druck: Nummer des gedrückten Knopfs
    brett(namen, druck = -1, marke = -1) { return kiste(790, 196, 486, 468, WEISS, 6) + [[804, 210], [1262, 210], [804, 650], [1262, 650]].map(q => ring(...q, 4, INK, 0)).join("") + [...Array(8)].map((_, i) => { const [x, y] = KN(i); return ring(x, y, 27, WEISS, 5) + ring(x, y, druck === i ? 17 : 14, druck === i ? GRUEN : INK, druck === i ? 5 : 0) + kiste(x + 38, y - 30, 150, 60, namen[i] ? WEISS : PAPIER, marke === i ? 8 : 4) + (namen[i] ? schrift(namen[i], x + 113, y + 13, 38, "middle") : ""); }).join(""); }, KN, B, TX, TB, TY };
};
const p41einname = (() => {
  const o = p41brett("p41p"), { KN, B, TX, TB } = o, namen = [...Array(8)].map((_, i) => i === 6 ? TEXTE.ein : "");
  return { n: 210,
    baue(svg) { [this.a, this.g] = lagen(svg, "p41p", 2); this.a.innerHTML = o.fest(); },
    zeige(f) {
      const g = 4.6, DR = 62, AUF = DR + 9, [kx, ky] = KN(6), X = 694, auf = klemme(1 - (1 - klemme((f - AUF) / 6)) ** 2) + feder(f - AUF - 6, .05, .9, 5), druck = f >= DR && f < DR + 12 ? 6 : -1;
      let s = o.brett(namen, druck) + schlag(f - DR, kx, ky, 40, 7, 0, PI2, 20);
      // Wer öffnet, steht schon da: eine Hand am Türrahmen, dann winkt sie herein
      const IX = TX + TB / 2 - 34, da = spiel(f, { wer: "lockenmaehne", x: IX, y: B + 2, g, blick: 330, saat: 6, ...MIENE.froh, arme: [{ winkel: [54, 72], hand: "offen" }, {}] }, [[AUF + 26, 10, { arme: [{ winkel: [70, 30], hand: "offen" }, {}] }], [AUF + 44, 10, { arme: [{}, {}], blick: 315, augen: "punkt", mund: "laecheln" }], [AUF + 84, 12, { kopf: { neig: 7 }, brauen: "hoch" }]]);
      s += f >= AUF ? `<clipPath id="p41pt"><path d="M${TX - 300},${o.TY + 4}H${TX + TB}V${B + 60}H${TX - 300}Z"/></clipPath><g clip-path="url(#p41pt)">${stelle(da).svg}</g>` : "";
      s += o.tuer(auf) + schlag(f - AUF - 5, TX + TB / 2, B - 330, 210, 8, -3, -.14, 30);
      const finger = { zu: [kx - 24, ky + 6], hand: "zeigen" }, p = spiel(f, { wer: "bommelmuetze", x: X, y: B + 30, g, blick: 90, saat: 3, ...MIENE.ruhig, seh: [.3, -.8], kopf: { neig: -9 }, arme: HAENGT }, [[16, 9, { seh: [.4, -.2], kopf: { neig: 0 } }], [30, 9, { seh: [.4, 0], mund: "klein", brauen: "hoch" }], [DR - 14, 10, { arme: [{ winkel: [40, 84], hand: "zeigen" }, {}], lehne: 4 }], [DR - 4, 4, { arme: [finger, {}], lehne: 6 }],
        [AUF + 2, 5, { ...MIENE.staunt, lehne: -13, seh: [.8, 0], kopf: { neig: -5 }, arme: [{ winkel: [66, 70], hand: "offen" }, { winkel: [60, 80], hand: "offen" }] }], [AUF + 34, 12, { lehne: -4, arme: [{ winkel: [24, 104], hand: "offen" }, { winkel: [10, 14] }] }], [AUF + 62, 12, { blick: 60, lehne: 0, kopf: { neig: 0 }, mund: "schief", brauen: "hoch", augen: "punkt", arme: [{ winkel: [10, 14] }, { winkel: [40, 60], hand: "offen" }] }], [AUF + 94, 12, { mund: "laecheln" }]]);
      setze(this.g, s + stelle(p).svg);
    } };
})();
const p41namen = (() => {
  const o = p41brett("p41q"), { KN, B } = o;
  return { n: 262,
    baue(svg) { [this.a, this.g] = lagen(svg, "p41q", 2); this.a.innerHTML = o.fest(); },
    zeige(f) {
      const g = 4.6, X = 694, LIEST = 16, T = 15, i = f >= LIEST ? Math.floor((f - LIEST) / T) : -1, AUS = LIEST + 8 * T, ein = i >= 0 && i < 8 ? i : -1, zwei = f >= 200 && f < 228 ? Math.floor((f - 200) / 4) : -1;
      let s = o.brett(TEXTE.namen, -1, ein >= 0 ? ein : zwei) + o.tuer(0);
      // Beim Lesen folgt der Kopf der Zeile, der Finger geht mit; nach dem letzten Namen bleibt er in der Luft stehen
      const seh = k => [k % 2 ? .9 : .35, -.9 + (k >> 1) * .42], liste = []; for (let k = 0; k < 8; k++) { const [kx, ky] = KN(k); liste.push([LIEST + k * T, 6, { seh: seh(k), kopf: { neig: -13 + (k >> 1) * 5 + (k % 2) * 2 }, arme: [{ zu: [X + (26 + (k % 2) * 3) * g, Math.max(ky + 34, B - 72 * g)], hand: "zeigen" }, {}], mund: k % 2 ? "klein" : "ruhig" }]); }
      const h0 = [X + 13 * g, B + 30 - 71 * g];
      liste.push([AUS + 2, 9, { arme: [{ zu: [X + 22 * g, B - 62 * g], hand: "zeigen" }, {}], lehne: 5, seh: [.4, .1], kopf: { neig: 0 }, mund: "gerade" }], [AUS + 18, 8, { lehne: -3, ...MIENE.staunt, mund: "klein", arme: [{ winkel: [44, 100], hand: "offen" }, {}] }], [AUS + 34, 12, { blick: 45, lehne: 0, ...MIENE.ratlos, seh: [.3, -.9], arme: [{}, { zu: [X + 9 * g, B + 30 - 70 * g], hand: "faust", lage: "vorn" }] }],
        [198, 9, { blick: 90, seh: [.6, -.3], ...MIENE.staunt, mund: "klein", arme: [{}, {}], kopf: { neig: -8 } }], [230, 12, { blick: 20, seh: [0, 0], kopf: { neig: 5 }, ...MIENE.ratlos, arme: ZUCKT }]);
      const p = spiel(f, { wer: "schiebermuetze", x: X, y: B + 30, g, blick: 90, saat: 5, ...MIENE.ruhig, arme: HAENGT, seh: [.4, 0] }, liste), q = sanft((f - AUS - 38) / 6) * (f < 196 ? 1 : 0), k = MENSCH.stelle(p).kopf;
      if (q > 0) s += bei(k[0] - 130, k[1] - 118, `<g transform="scale(${r1(q * 100) / 100})">${strich("M-26,-34C-26,-76 28,-76 28,-34C28,-8 0,-8 0,20M0,48V50", 30, WEISS)}${strich("M-26,-34C-26,-76 28,-76 28,-34C28,-8 0,-8 0,20M0,48V50", 14)}</g>`, dreh(-8));
      setze(this.g, s + stelle(p).svg);
    } };
})();

Object.assign(EFFEKTE, { p41rohrpost, p41tuer, p41umzug, p41sofa, p41klingel, p41burg, p41aussen, p41schild, p41fenster, p41matte, p41schalter, p41schildlang, p41einname, p41namen });
}
