/* Spezialeffekte, Paket 44: Bühne und Jahrmarkt (353, 373, 386, 387, 388, 389, 412, 413, 414, 458). Aufbau: EFFEKTE.md, Bauweise */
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
/* Wert über die Zeit: Anfang, dann [ab, dauer, ziel] auf der Hauskurve */
const bahn = (f, a, ...p) => { let v = a; for (const [ab, n, z] of p) { if (f < ab) break; v = mische(v, z, weg(f, ab, n)); } return v; };
/* Aufprall: 0 bis 1 mit zwei kleinen Sprüngen */
const fall = (f, ab, n) => { const t = (f - ab) / n; if (t <= 0) return 0; if (t < 1) return t * t; const u = (t - 1) / 0.6, v = (t - 1.6) / 0.35; return u < 1 ? 1 - 0.55 * u * (1 - u) : v < 1 ? 1 - 0.16 * v * (1 - v) : 1; };
const st = (w = 5, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="miter"${mehr}`;
const eck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${st(w)}${mehr}/>`;
const linie = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${st(w)}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${st(w)}${mehr}/>`;
const haken = (x, y, g, w = 12) => linie(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const blatt0 = (id, innen) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
/* Kurze Striche rund um einen Punkt, für Aufprall und Staunen */
const funken = (x, y, r0, r2, von = 0, bis = 1, n = 7, w = 7) => { let d = ""; for (let i = 0; i < n; i++) { const a = PI2 * mische(von, bis, n > 1 ? i / (n - (bis - von >= 1 ? 0 : 1)) : 0); d += `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + r2 * Math.cos(a))},${r1(y + r2 * Math.sin(a))}`; } return linie(d, w); };
/* weicher geschlossener Zug durch Punkte */
const weich = (p, zu = true) => { const n = p.length; let d = ""; for (let i = 0; i < (zu ? n : n - 1); i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n], A = zu || i > 0 ? a : b, E = zu || i < n - 2 ? e : c; d += (i ? "" : `M${r1(b[0])},${r1(b[1])}`) + `C${r1(b[0] + (c[0] - A[0]) / 6)},${r1(b[1] + (c[1] - A[1]) / 6)} ${r1(c[0] - (E[0] - b[0]) / 6)},${r1(c[1] - (E[1] - b[1]) / 6)} ${r1(c[0])},${r1(c[1])}`; } return d + (zu ? "Z" : ""); };
const flaeche = (d, fill = WEISS, w = 5, mehr = "") => `<path d="${d}" fill="${fill}"${st(w, ' stroke-linejoin="round"')}${mehr}/>`.replace(' stroke-linejoin="miter"', "");
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(r, 0))}" fill="${fill}"${st(w)}/>`;
/* Seil zwischen zwei Punkten mit Durchhang */
const seil = (p, q, durch, w = 6) => linie(`M${r1(p[0])},${r1(p[1])}Q${r1((p[0] + q[0]) / 2)},${r1((p[1] + q[1]) / 2 + 2 * durch)} ${r1(q[0])},${r1(q[1])}`, w);
/* Gerüst eines Effekts: fester Grund, darüber je Bild eine Zeichnung */
const effekt = (n, grund, bild) => ({ n, baue(svg) { svg.innerHTML = grund + "<g></g>"; this.g = svg.lastElementChild; }, zeige(f) { this.g.innerHTML = bild(f); } });

/* ---- Bühne: Stoffbahn, Rahmen, Boden ------------------------------------ */
/* Stoffbahn von x0 bis x1, y0 bis y1 in n Falten; wehe verschiebt den Saum */
function bahnstoff(x0, x1, y0, y1, n, r, { wehe = 0, w = 5, tief = 14 } = {}) {
  const b = (x1 - x0) / n, X = (i, u) => x0 + b * i + wehe * u * u * (0.5 + 0.5 * Math.sin(i * 1.7)); let saum = "", fl = "", li = "";
  for (let i = n; i > 0; i--) saum += `Q${r1((X(i, 1) + X(i - 1, 1)) / 2)},${r1(y1 + (i % 2 ? tief : -tief * 0.4) * 1.6)} ${r1(X(i - 1, 1))},${r1(y1)}`;
  for (let i = 0; i < n; i++) {
    if (i % 2) fl += `M${r1(X(i, 0))},${r1(y0)}Q${r1(X(i, 0.5))},${r1((y0 + y1) / 2)} ${r1(X(i, 1))},${r1(y1)}L${r1(X(i, 1) + b * 0.42)},${r1(y1 - tief * 0.2)}Q${r1(X(i, 0.5) + b * 0.36)},${r1((y0 + y1) / 2)} ${r1(X(i, 0) + b * 0.3)},${r1(y0)}Z`;
    if (i) li += `M${r1(X(i, 0))},${r1(y0)}Q${r1(X(i, 0.5))},${r1((y0 + y1) / 2)} ${r1(X(i, 1))},${r1(y1)}`;
  }
  const um = `M${r1(x0)},${r1(y0)}L${r1(x1)},${r1(y0)}Q${r1(X(n, 0.5))},${r1((y0 + y1) / 2)} ${r1(X(n, 1))},${r1(y1)}${saum}Q${r1(X(0, 0.5))},${r1((y0 + y1) / 2)} ${r1(x0)},${r1(y0)}Z`;
  return `<path d="${um}" fill="${WEISS}"${st(w)}/><path d="${fl}" fill="${r}"/>` + linie(li, w * 0.6);
}
const BODEN = 770, KANTE = 950;
/* Boden aus Dielen mit Fluchtpunkt, Vorderkante mit Rampenlichtern */
function buehnenboden(r) {
  let d = ""; for (let i = 1; i < 14; i++) d += `M${r1(mische(200, 1720, i / 14))},${BODEN}L${r1(mische(-60, 1980, i / 14))},${KANTE}`;
  let l = ""; for (let i = 0; i < 8; i++) l += vieleck([[150 + i * 232, KANTE + 6], [176 + i * 232, KANTE - 24], [220 + i * 232, KANTE - 24], [246 + i * 232, KANTE + 6]], WEISS, 5);
  return vieleck([[200, BODEN], [1720, BODEN], [1980, KANTE], [-60, KANTE]], WEISS, 5) + linie(d, 2.5) + eck(-20, KANTE, 1960, 150, WEISS, 6) + `<rect x="0" y="${KANTE + 22}" width="1920" height="26" fill="${r}"/>` + l;
}
/* Seitenteile und Schabracke, vor allem anderen */
const portal = r => bahnstoff(-20, 236, -20, 812, 7, r) + bahnstoff(1684, 1940, -20, 812, 7, r) + bahnstoff(-20, 1940, -20, 92, 26, r, { tief: 20, w: 6 }) + linie("M0,8H1920", 7);
/* Platte statt Horizontlinie: hinten y0, vorn y1, darunter die Kante */
const steg = (x0, x1, y0, y1, rand = 60, d = 22, w = 5) => vieleck([[x0 - rand, y1], [x1 + rand, y1], [x1 + rand, y1 + d], [x0 - rand, y1 + d]], WEISS, w) + vieleck([[x0, y0], [x1, y0], [x1 + rand, y1], [x0 - rand, y1]], WEISS, w);
/* Figur mit einem Ding, dessen Ort aus den Händen folgt: ding(haende, stand) */
const mit = (p, ding, wo = "ding") => stelle({ ...p, [wo]: ding(stelle({ ...p, ding: "@@" }).haende) });
/* Hand im Körpermaß: seit nach rechts (von vorn gesehen), vor, hoch; stimmt bei jeder Blickrichtung */
const koerperpunkt = (p, seit, vor, hoch) => { const a = p.blick * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [p.x + (seit * c + vor * s) * p.g, p.y + (0.18 * (vor * c - seit * s) - hoch) * p.g]; };
/* Miene mit der Zeit: [[ab, Miene, mehr], …] */
const miene = (f, l) => { let r = l[0]; for (const q of l) if (f >= q[0]) r = q; return { ...MIENE[r[1]], seh: undefined, ...(r[2] || {}) }; };
const G = 4.4;
/* Linien auf schwarzem Grund */
const hell = s => s.replaceAll(`stroke="${INK}"`, `stroke="${WEISS}"`);

/* ---- Festplatz: Himmel, Zelte, Wimpel, Boden ---- */
const wimpel = (x0, y0, x1, y1, durch, n) => { const P = u => [mische(x0, x1, u), mische(y0, y1, u) + 4 * durch * u * (1 - u)]; return linie(weich(Array.from({ length: 13 }, (_, i) => P(i / 12)), false), 4) + Array.from({ length: n }, (_, i) => { const a = P((i + 0.18) / n), b = P((i + 0.82) / n); return vieleck([a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 46]], WEISS, 4); }).join(""); };
const zelt = (x, y, b, h, r) => { const n = 6, d = b / n; let s = ""; for (let i = 0; i < n; i++) s += vieleck([[x, y - h], [x - b / 2 + i * d, y - h * 0.52], [x - b / 2 + (i + 1) * d, y - h * 0.52]], i % 2 ? r : WEISS, 3.5) + eck(x - b / 2 + 14 + i * (d - 28 / n), y - h * 0.46, d - 28 / n, h * 0.46, WEISS, 3.5) + `<path d="M${r1(x - b / 2 + i * d)},${r1(y - h * 0.52)}v${r1(h * 0.07)}Q${r1(x - b / 2 + (i + 0.5) * d)},${r1(y - h * 0.38)} ${r1(x - b / 2 + (i + 1) * d)},${r1(y - h * 0.45)}v${r1(-h * 0.07)}Z" fill="${i % 2 ? r : WEISS}"${st(3.5)}/>`; return s + linie(`M${x},${y - h}v-44`, 4) + vieleck([[x, y - h - 44], [x + 40, y - h - 32], [x, y - h - 20]], WEISS, 3.5); };
/* Festwiese als Platte mit Rand, ein paar kurze Halme */
const wiese = (x0 = 70, x1 = 1850, y0 = 768, y1 = 944) => steg(x0, x1, y0, y1) + linie(Array.from({ length: 20 }, (_, i) => { const a = x0 + 30 + (x1 - x0 - 120) * zufall(i * 3), b = y0 + 26 + (y1 - y0 - 44) * zufall(i * 3 + 1); return `M${r1(a)},${r1(b)}h${r1(24 + 40 * zufall(i * 3 + 2))}`; }).join(""), 3);

/* Arm von der Ruhe zu einem Punkt: u 0 hängt, 1 liegt an; mehr: hand, ellbogen, lage, haelt */
const greif = (q, u = 1, mehr = {}, von = {}) => u <= 0 ? { ...von } : u >= 1 ? { zu: q, ...mehr } : { von, nach: { zu: q, ...mehr }, t: u, hand: mehr.hand, lage: mehr.lage, haelt: mehr.haelt };

/* ---- 353 Mikrofon in drei Metern Höhe ---- */
const p44Mikrofon = effekt(240, blatt0("p44a-r", buehnenboden("url(#p44a-r)")), f => {
  const R = "url(#p44a-r)", X = 980, F = 868, dreh = bahn(f, 0, [146, 26, 1]), my = mische(196, 500, weg(f, 150, 28)) + 6 * Math.sin((f - 178) * 0.5) * Math.exp(-Math.max(f - 178, 0) / 9) * (f > 178), an = f >= 184;
  // Wer sprechen will: streckt sich, springt einmal, wartet, spricht
  const hoch = [{ winkel: [18, 6] }, { winkel: [158, 6], hand: "offen" }];
  let A = spiel(f, { x: 744, y: F, g: 4.7, blick: 40, ...MIENE.ruhig, kopf: { neig: -12 }, seh: [0.3, -0.7], brauen: "hoch" }, [[12, 8, { arme: [{ winkel: [10, 6] }, { winkel: [46, 112] }] }], [20, 9, { arme: hoch, mund: "gepresst", huefte: [0, -1.6] }], [35, 6, { arme: [{ winkel: [10, 6] }, { winkel: [46, 112] }], huefte: [0, 0] }], [41, 6, { arme: HAENGT }], [84, 8, { ...MIENE.ratlos, seh: [0.3, 0.2], kopf: { neig: 8 } }], [104, 10, { ...MIENE.ruhig, seh: [0.8, 0], kopf: { neig: 0 } }], [150, 12, { mund: "staunen", augen: "gross", seh: undefined }], [180, 10, MIENE.froh], [192, 12, { arme: [{}, { winkel: [40, 74], hand: "offen" }] }]]);
  if (f >= 46 && f < 80) { const s = MENSCH.sprung((f - 46) / 34, 24, { x: 744, y: F, g: 4.7, blick: 40 }), u = MENSCH.weich(anteil(f, 54, 9)) - MENSCH.weich(anteil(f, 68, 10)); A = { ...A, ...s, arme: [{ winkel: [-24 * Math.sin(Math.PI * anteil(f, 46, 34)), 10] }, { winkel: [-20 * Math.sin(Math.PI * anteil(f, 46, 14)) + 168 * u, 8 * u + 90 * Math.sin(Math.PI * u)], hand: u > 0.3 ? "offen" : "locker" }], mund: "gepresst", seh: [0.3, -0.7] }; }
  if (an && f > 194 && f % 26 < 17) A.mund = "sprechen", A.augen = "punkt";
  // Wer die Schraube findet
  const B = spiel(f, { x: 2110, y: F + 14, g: 4.5, blick: 270, wer: "afro", ...MIENE.ruhig }, [[70, "geh", 1168, { dauer: 58, schritt: 23 }], [130, 6, { ...MIENE.ernst, seh: [0, 0.5], kopf: { neig: 8 } }], [178, 10, { ...MIENE.froh, seh: undefined, kopf: { neig: 0 } }], [196, 12, { blick: 320 }]]);
  const griff = [X + 48 + 4 * Math.cos(dreh * 14), 646 + 9 * Math.sin(dreh * 14)], q = weg(f, 130, 14) - weg(f, 184, 12); if (q > 0) B.arme = [{}, greif(griff, q, { hand: "faust", haelt: true })];
  const w = dreh * 14, staender = vieleck([[X - 96, F + 22], [X + 96, F + 22], [X + 60, F - 4], [X - 60, F - 4]], INK, 6) + eck(X - 13, 646, 26, F - 646 - 2, INK, 6) + eck(X - 6, my + 30, 12, 646 - my - 30, INK, 5) + eck(X - 22, 624, 44, 44, INK, 6) + hell(linie(`M${X - 15},631h30v30h-30ZM${X - 5},680V${F - 14}`, 3)) + eck(X + 22, 636, 16, 20, INK, 5) + `<g transform="translate(${X + 46} 646) scale(1 ${r1(0.35 + 0.65 * Math.abs(Math.cos(w)))})">${eck(-8, -22, 16, 44, INK, 5)}</g>`;
  const kopf = `<g transform="translate(${X} ${r1(my)}) rotate(-62)">${eck(-17, -4, 34, 62, INK, 5)}${eck(-21, -10, 42, 14, an ? GRUEN : WEISS, 5)}${eck(-27, -64, 54, 54, INK, 5)}${hell(linie("M-22,-50H22M-22,-37H22M-22,-24H22M-11,-60V-15M0,-60V-15M11,-60V-15", 2.6))}</g>`;
  const ton = an ? [0, 1, 2].map(i => { const t = f - 192 - i * 5; return t > 0 && (f % 26 < 20 || f > 230) ? linie(`M${962 - 30 - i * 20},${404 - i * 34}Q${962},${380 - i * 42} ${962 + 30 + i * 20},${404 - i * 34}`, 8) : ""; }).join("") : "";
  return staender + stelle(A).svg + kopf + stelle(B).svg + ton + portal(R);
});

/* ---- 373 Riesenrad mit Pedalen ---- */
/* Fassungen: "" und kappe allein; klappt und gondel zu zweit (eigenes Motiv, dieselbe Zeichnung) */
const p44Rad = (I, n, varianten) => {
  const R = `url(#${I}-r)`, NX = 1240, NY = 376, RR = 270, F = 884, KX = 486, KY = 786, m = 1.16;
  const grund = blatt0(I + "-r", `<clipPath id="${I}-k"><rect x="-140" y="-80" width="280" height="260"/></clipPath>` + wiese() + zelt(1700, 800, 280, 200, R) + zelt(800, 800, 260, 180, R) + wimpel(-20, 10, 1000, -20, 40, 13));
  const kabine = (x, y, w, innen, haende) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${linie("M0,-4V14M-66,30V150M66,30V150", 5)}<g clip-path="url(#${I}-k)">${innen}</g><path d="M-78,140H78L62,228H-62Z" fill="${WEISS}"${st(5)}/>${linie("M-73,164H73", 4)}${haende}${vieleck([[-92, 32], [0, -10], [92, 32]], WEISS, 5)}${[0, 1, 2, 3].map(i => `<path d="M${-92 + i * 46},32h46q-23,32 -46,0Z" fill="${i % 2 ? R : WEISS}"${st(4)}/>`).join("")}</g>`;
  // Zweiter Platz: klappt hinten am Gestell herunter, Kurbel und Sattel wie vorn
  const DX = -262, GELENK = [352, 736], KX2 = KX + DX;
  // Das Rad läuft, solange einer allein tritt, in Stößen; zu zweit läuft es ruhig
  const zuZweit = f => { let q = 0; for (let i = 0; i < f; i++) q += mische(0.34 + 0.34 * Math.sin(i * 0.19), 0.7, weg(i, 138, 26)); return q; };
  const bild = (f, v) => {
    const zwei = v === "klappt" || v === "gondel", steigt = v === "klappt", HALT = zwei ? 1e6 : 138;
    const lauf = q => q < HALT - 24 ? q : HALT - 24 + 24 * (1 - Math.pow(1 - anteil(q, HALT - 24, 28), 2)) * 0.58, t = steigt ? zuZweit(f) : zwei ? 0.7 * f : lauf(f), w = -2.97 + t * 0.0232, k = t * 0.2, steht = f >= HALT + 4;
    const nach = f > HALT - 10 ? 7 * Math.sin((f - HALT + 10) * 0.2) * Math.exp(-(f - HALT + 10) / 34) : 0, gemerkt = f >= 178;
    // Rad
    let sp = "", ring = ""; for (let i = 0; i < 16; i++) { const a = w + i * PI2 / 16; sp += `M${NX},${NY}L${r1(NX + RR * Math.cos(a))},${r1(NY + RR * Math.sin(a))}`; const b = a + PI2 / 16; ring += `M${r1(NX + (RR - 46) * Math.cos(a))},${r1(NY + (RR - 46) * Math.sin(a))}L${r1(NX + RR * Math.cos(b))},${r1(NY + RR * Math.sin(b))}M${r1(NX + RR * Math.cos(a))},${r1(NY + RR * Math.sin(a))}L${r1(NX + (RR - 46) * Math.cos(b))},${r1(NY + (RR - 46) * Math.sin(b))}`; }
    const rad = linie(sp, 8) + kreis(NX, NY, RR - 23, "none", 50) + hell(linie(ring, 3.4));
    const bock = linie(`M${NX},${NY}L${NX - 210},${F}M${NX},${NY}L${NX + 210},${F}`, 22) + linie(`M${NX - 122},690H${NX + 122}`, 10) + eck(NX - 260, F - 6, 520, 22, INK, 6);
    const kab = Array.from({ length: 6 }, (_, i) => {
      const a = w + i * PI2 / 6, x = NX + RR * Math.cos(a), y = NY + RR * Math.sin(a), pend = nach + (steigt ? mische(6, 1.5, weg(f, 138, 30)) : 2.5) * Math.sin(f * 0.11 + i), g = v === "gondel" ? (i === 4 ? "schirmmuetze" : null) : steigt ? (i === 5 ? "vollbart" : null) : i === 4 ? (v ? "dutt" : "afro") : i === 5 ? "vollbart" : null; let innen = "", haende = "";
      if (g !== null) {
        // In der Kabine: eine Hand am Rand, die andere winkt, bis das Rad steht
        const s = i === 4 ? 0 : 1, ruht = weg(f, HALT + 6, 12), wink = 14 * Math.sin(f * 0.42 + i), rand_ = q => ({ zu: [q ? 34 : -34, 141], hand: "faust", haelt: true, lage: "vorn" }), Q = { x: 0, y: 256, g: 2.15, strich: 4, blick: 0, wer: g, lid: MENSCH.lid(f, i * 7), ...miene(f, zwei ? [[0, v === "gondel" ? "staunt" : "froh"], [54, "froh"]] : [[0, "froh"], [HALT + 4, "staunt"], [164 + i, "ruhig", { seh: [0, 0.8], kopf: { neig: 6 } }]]) };
        Q.arme = [0, 1].map(q => q === s ? { von: { winkel: [138 + wink, 14], hand: "offen" }, nach: rand_(q), t: ruht, hand: ruht > 0.6 ? "faust" : "offen", haelt: ruht > 0.6 } : rand_(q)); Q.ding = "@@";
        [innen, haende] = stelle(Q).svg.split("@@");
      }
      return [y, kabine(x, y, pend, innen, haende)];
    }).sort((a, b) => a[0] - b[0]).map(q => q[1]).join("");
    // Riemen vom Tretrad zur Nabe
    const r0 = 72, r1_ = 46, d = Math.hypot(NX - KX, NY - KY), al = Math.atan2(NY - KY, NX - KX), be = Math.acos((r0 - r1_) / d), T = (x, y, r, a) => [x + r * Math.cos(a), y + r * Math.sin(a)], o0 = T(KX, KY, r0, al - be), o1 = T(NX, NY, r1_, al - be), u0 = T(KX, KY, r0, al + be), u1 = T(NX, NY, r1_, al + be), lauf_ = (t * 12) % 40;
    const riemen = linie(`M${o0.map(r1)}L${o1.map(r1)}M${u1.map(r1)}L${u0.map(r1)}`, 14) + `<path d="M${o0.map(r1)}L${o1.map(r1)}" fill="none" stroke="${WEISS}" stroke-width="6" stroke-dasharray="26 14" stroke-dashoffset="${r1(-lauf_)}"/><path d="M${u1.map(r1)}L${u0.map(r1)}" fill="none" stroke="${WEISS}" stroke-width="6" stroke-dasharray="26 14" stroke-dashoffset="${r1(-lauf_)}"/>`;
    const nabe = kreis(NX, NY, r1_ + 6, INK, 7) + kreis(NX, NY, 16, WEISS, 6) + linie([0, 1, 2].map(i => `M${T(NX, NY, 18, w * 1 + i * PI2 / 3).map(r1)}L${T(NX, NY, 46, w + i * PI2 / 3).map(r1)}`).join(""), 5).replaceAll(INK, WEISS);
    // Tretbock und Person
    const pa = T(KX, KY, 29, k), pb = T(KX, KY, 29, k + Math.PI), an = zwei ? v === "gondel" : f >= 186, muede = weg(f, HALT + 6, 14), schnauf = steht && !zwei ? 4 * Math.sin((f - HALT) * 0.3) * Math.exp(-(f - HALT) / 60) : 0;
    // Sitzt auf dem Sattel, die Füße gehen mit den Pedalen, beide Hände am Lenker
    const g = 5, sitz = [430, 698 + schnauf * 0.5], wisch = zwei ? 0 : weg(f, HALT + 12, 14) - weg(f, 176, 14), griff = [582, 566];
    const P = { x: sitz[0], y: sitz[1] + 26 * g, g, blick: 90, wer: v === "gondel" ? "afro" : v ? "schirmmuetze" : "dutt", ...miene(f, zwei ? steigt ? [[0, "muehe"], [50, "staunt"], [76, "muehe"], [146, "froh"]] : [[0, "froh"]] : [[0, "ernst", { brauen: undefined }], [56, "muehe"], [HALT, "muehe", { augen: "zu", mund: "staunen" }], [176, "ruhig"], [206, "ruhig", { seh: [0.4, -0.7], brauen: "hoch", kopf: { neig: -14 } }]]), lehne: 17 - 9 * muede + (steht && !zwei ? 0 : 1.6 * Math.sin(k * 2)), kruemme: 10 * muede * (1 - weg(f, 176, 16)), lid: MENSCH.lid(f, 1) };
    P.beine = [pa, pb].map((q, i) => ({ fuss: [q[0] - 4, q[1] - 7], winkel: 10 * Math.sin(k + i * Math.PI) }));
    const stirn = stelle({ ...P, ding: "" }).kopf; P.arme = [{ von: { zu: griff, hand: "faust" }, nach: { zu: [stirn[0] + 58, stirn[1] - 40], hand: "locker" }, t: wisch, hand: wisch > 0.2 ? "locker" : "faust", lage: "vorn" }, { zu: [griff[0] + 6, griff[1] - 2], hand: "faust" }];
    const pedal = (p, z) => linie(`M${KX},${KY}L${p.map(r1)}`, 13) + eck(p[0] - 26, p[1] - 6, 52, 13, WEISS, 5);
    const scheibe = kreis(KX, KY, r0, an ? GRUEN : WEISS, 7) + linie([0, 1, 2, 3, 4].map(i => `M${T(KX, KY, 20, k + i * PI2 / 5).map(r1)}L${T(KX, KY, 60, k + i * PI2 / 5).map(r1)}`).join(""), 5) + kreis(KX, KY, 16, WEISS, 5);
    const gestell = linie(`M430,730L${KX},${KY}L612,600M430,730L596,690M430,730L372,${F + 6}M612,600L668,${F + 6}`, 22) + linie(`M612,600L596,566H560`, 14) + vieleck([[384, 716], [476, 716], [462, 738], [398, 738]], INK, 6) + eck(318, F + 2, 404, 24, INK, 6);
    const tropfen = (steigt ? f < 128 : !zwei && f > 70 && f < 176) ? [0, 1].map(i => { const v = ((f + i * 13) % 26) / 26, q = [stirn[0] - 82 - 40 * v, stirn[1] - 50 + 110 * v * v - 30 * v]; return `<path d="M${r1(q[0])},${r1(q[1])}q-9,14 0,18q9,-4 0,-18Z" fill="${WEISS}"${st(4)}/>`; }).join("") : "";
    let hinten = "", dazu = "";
    if (zwei) {
      // Klappplatz: liegt erst senkrecht am Rücken des Gestells, fällt, federt zweimal nach
      const ab = steigt ? 40 : -99, kipp = 92 * (1 - fall(f, ab, 15)), dq = [DX, 0], pc = [pa[0] + DX, pa[1]], pd = [pb[0] + DX, pb[1]], tritt = (p, z = 0) => linie(`M${KX2},${KY}L${p.map(r1)}`, 13) + eck(p[0] - 26, p[1] - 6, 52, 13, WEISS, 5);
      const platz = linie(`M${GELENK}L168,730L${KX2},${KY}L${GELENK}M168,730L118,${F + 6}`, 22) + vieleck([[122, 716], [214, 716], [200, 738], [136, 738]], INK, 6) + tritt(pd) + kreis(KX2, KY, r0 * 0.8, steigt && f >= 146 ? GRUEN : WEISS, 7) + linie([0, 1, 2, 3, 4].map(i => `M${T(KX2, KY, 20, k + i * PI2 / 5).map(r1)}L${T(KX2, KY, 47, k + i * PI2 / 5).map(r1)}`).join(""), 5) + kreis(KX2, KY, 14, WEISS, 5);
      const kette = kipp < 1 ? linie(`M${KX2},${KY - 40}L${KX},${KY - 40}M${KX2},${KY + 40}L${KX},${KY + 40}`, 6) : "";
      hinten = kette + linie(`M400,730L332,592h-30`, 14) + `<g transform="rotate(${r1(kipp)} ${GELENK})">${platz}${kipp > 1 ? tritt(pc) : ""}</g>` + (steigt && f >= 55 && f < 68 ? funken(118, F, 26, 60, 0.5, 1, 5, 6) : "");
      const griff2 = [310, 592], sitz2 = { x: 168, y: 698 + 26 * g, g, blick: 90, lehne: 13 + 1.6 * Math.sin(k * 2), beine: [pc, pd].map((q, i) => ({ fuss: [q[0] - 4, q[1] - 7], winkel: 10 * Math.sin(k + i * Math.PI) })), arme: [{ zu: griff2, hand: "faust", lage: "vorn" }, { zu: [griff2[0] + 6, griff2[1] - 2], hand: "faust" }] };
      if (!steigt) dazu = stelle({ ...sitz2, wer: "runde-brille", ...MIENE.froh, lid: MENSCH.lid(f, 4) }).svg;
      else if (f >= 66) {
        const auf = weg(f, 122, 18), q = spiel(f, { wer: "afro", x: -150, y: F + 6, g, blick: 90, saat: 4, ...MIENE.ruhig }, [[66, "geh", 150, { dauer: 48, schritt: 20 }]]);
        const m_ = auf > 0 ? { ...MENSCH.misch({ ...q, arme: q.arme || HAENGT }, sitz2, auf), blick: 90 } : q; if (auf > 0 && auf < 1) { m_.y -= 34 * Math.sin(Math.PI * auf); m_.beine = m_.beine.map((b, i) => ({ ...b, fuss: [b.fuss[0], b.fuss[1] - (i ? 60 : 34) * Math.sin(Math.PI * auf)] })); }
        dazu = stelle({ ...m_, wer: "afro", ...(f >= 146 ? MIENE.froh : MIENE.ruhig), lid: MENSCH.lid(f, 4) }).svg;
      }
      dazu += kipp < 1 ? tritt(pc) : "";
    }
    return bock + rad + riemen + nabe + kab + hinten + dazu + gestell + pedal(pb) + scheibe + pedal(pa) + stelle(P).svg + tropfen;
  };
  return { n, varianten, baue(svg, v) { this.v = v === "dutt" ? "" : v || (varianten.dutt ? "" : Object.keys(varianten)[0]); svg.innerHTML = grund + "<g></g>"; this.g = svg.lastElementChild; }, zeige(f) { this.g.innerHTML = bild(f, this.v); } };
};
const p44Riesenrad = p44Rad("p44i", 270, { dutt: "Mit Dutt", kappe: "Mit Schirmmütze" }), p44RadZuZweit = p44Rad("p44z", 252, { klappt: "Zweites Paar Pedale klappt herunter", gondel: "Zwei treten, die Schirmmütze sitzt in der Gondel" });

/* ---- 386 Zaubertrick von hinten ---- */
const p44Zaubertrick = (() => {
  const R = "url(#p44e-r)";
  return effekt(258, blatt0("p44e-r", ""), f => {
    const phi = -Math.PI * weg(f, 122, 58), c = Math.cos(phi), s = Math.sin(phi), grad = phi * 180 / Math.PI;
    const P = (X, Y, Z) => [960 + X * c + Z * s, 812 + (-X * s + Z * c) * 0.32 - Y], tiefe = (X, Z) => -X * s + Z * c;
    // Quader in der Manege: vier Seiten, sichtbar ist, was zur Kamera zeigt
    const quader = (X, Z, b, t, y, h, { oben = true, seite = () => WEISS, auf = () => "", w = 6 } = {}) => {
      const e = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => [X + i * b / 2, Z + j * t / 2]), n = [[0, 1], [1, 0], [0, -1], [-1, 0]]; let o = "";
      n.forEach(([nx, nz], i) => { if (tiefe(nx, nz) <= 0.02) return; const p = e[i], q = e[(i + 1) % 4]; o += vieleck([P(p[0], y, p[1]), P(q[0], y, q[1]), P(q[0], y + h, q[1]), P(p[0], y + h, p[1])], seite(i), w) + auf(i, (u, v) => P(p[0] + (q[0] - p[0]) * u, y + h * v, p[1] + (q[1] - p[1]) * u)); });
      return o + (oben ? vieleck(e.map(([a, d]) => P(a, y + h, d)), oben === true ? WEISS : oben, w) : "");
    };
    const rahmen = (E, u0, v0, u1, v1, fill, w = 5) => vieleck([E(u0, v0), E(u1, v0), E(u1, v1), E(u0, v1)], fill, w);
    // Ablauf des Tricks
    const TI = 116, KO = 170, rein = weg(f, 26, 12), zu = weg(f, 44, 10), tuer = weg(f, 78, 10), raus = f >= 60, deckel = 1 - zu;
    const rx = raus ? 0 : -60 * (1 - weg(f, 14, 12)), wy = raus ? mische(TI + 10, 54, fall(f, 60, 14)) : mische(mische(292, TI + KO + 14, weg(f, 8, 14)), TI + 8, rein), wz = raus ? -162 : 0, wuerfel = () => quader(rx, wz, 92, 92, wy, 92, { seite: () => f >= 172 ? GRUEN : WEISS, oben: f >= 172 ? GRUEN : WEISS, w: 5 });
    const teile = [];
    // Tisch mit Tuch, hinten ein Bord
    const tisch = quader(0, 0, 360, 220, 0, TI, { auf: (i, E) => i === 2 ? rahmen(E, 0.06, 0.1, 0.94, 0.86, R) + linie(`M${E(0.06, 0.5).map(r1)}L${E(0.94, 0.5).map(r1)}`, 5) : linie([0.2, 0.4, 0.6, 0.8].map(u => `M${E(u, 0.03).map(r1)}L${E(u, 0.8).map(r1)}`).join(""), 3) + linie(`M${E(0, 0.84).map(r1)}L${E(1, 0.84).map(r1)}`, 4) });
    const bord = quader(0, -166, 250, 112, 30, 24, { w: 5 }), stuetze = quader(0, -166, 40, 40, 0, 30, { w: 5 });
    const kiste = (() => {
      const innenleer = f >= 60, o = quader(0, 0, 300, 180, TI, KO, {
        oben: deckel > 0.02 ? INK : WEISS,
        auf: (i, E) => i === 0 ? (tuer > 0 ? rahmen(E, 0.1, 0.08, 0.9, 0.92, INK) + hell(linie(`M${E(0.1, 0.08).map(r1)}L${E(0.24, 0.24).map(r1)}V${r1(E(0.24, 0.78)[1])}L${E(0.1, 0.92).map(r1)}M${E(0.9, 0.08).map(r1)}L${E(0.76, 0.24).map(r1)}V${r1(E(0.76, 0.78)[1])}L${E(0.9, 0.92).map(r1)}M${E(0.24, 0.24).map(r1)}L${E(0.76, 0.24).map(r1)}`, 3)) : linie(`M${E(0.1, 0.08).map(r1)}L${E(0.9, 0.08).map(r1)}L${E(0.9, 0.92).map(r1)}L${E(0.1, 0.92).map(r1)}Z`, 4) + stern(...E(0.5, 0.5), 52, c)) : i === 2 ? (innenleer ? rahmen(E, 0.12, 0.04, 0.88, 0.8, INK) + hell(linie(`M${E(0.12, 0.04).map(r1)}L${E(0.26, 0.2).map(r1)}L${E(0.74, 0.2).map(r1)}L${E(0.88, 0.04).map(r1)}`, 3)) : "") : stern(...E(0.5, 0.5), 44, Math.abs(s))
      });
      // Türblatt vorn, offen nach unten; Klappe hinten, hängt am unteren Scharnier
      const blatt = tuer > 0 && tiefe(0, 1) > 0 ? (() => { const w = tuer * Math.PI * 0.86, z = 92 + 165 * Math.sin(w), y = TI + 18 + 165 * Math.cos(w); return vieleck([P(-120, TI + 18, 92), P(120, TI + 18, 92), P(120, y, z), P(-120, y, z)], WEISS, 5); })() : "";
      const schw = f >= 60 ? 0.16 * Math.sin((f - 172) * 0.32) * Math.exp(-Math.max(f - 172, 0) / 24) : 0, klappe = f >= 60 && tiefe(0, -1) > 0 ? (() => { const w = 2.55 + schw, z = -92 - 176 * Math.sin(w), y = TI + 10 + 176 * Math.cos(w); return [z, vieleck([P(-114, TI + 10, -92), P(114, TI + 10, -92), P(114, y, z), P(-114, y, z)], WEISS, 5) + linie(`M${P(-14, mische(TI + 10, y, 0.8), mische(-92, z, 0.8)).map(r1)}L${P(14, mische(TI + 10, y, 0.8), mische(-92, z, 0.8)).map(r1)}`, 7)]; })() : [0, ""];
      const dw = deckel * 1.9, dz = -90 + 180 * Math.cos(dw), dy = TI + KO + 180 * Math.sin(dw), dk = vieleck([P(-156, TI + KO, -90), P(156, TI + KO, -90), P(156, dy, dz), P(-156, dy, dz)], WEISS, 6);
      return { o, blatt, klappe: klappe[1], dk };
    })();
    function stern(x, y, g, k) { return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(100 * Math.max(Math.abs(k), 0.05)) / 100} 1)">${vieleck(Array.from({ length: 10 }, (_, i) => { const w = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? g * 0.44 : g; return [q * Math.cos(w), q * Math.sin(w)]; }), WEISS, 5)}</g>`; }
    const vornsicht = c > 0;
    const satz = vornsicht ? (raus ? stuetze + bord + wuerfel() : "") + tisch + (deckel > 0.02 ? kiste.dk : "") + kiste.o + kiste.blatt : tisch + kiste.o + stuetze + bord + kiste.klappe + wuerfel();
    // Der Würfel über der Kiste: untere Hälfte verdeckt die Vorderwand
    const oben = !raus && f < 44 ? `<clipPath id="p44e-c"><path d="M0,0H1920V${r1(P(0, TI + KO, 90)[1] - 3)}H0Z"/></clipPath><g clip-path="url(#p44e-c)">${wuerfel()}</g>` : "";
    teile.push([0, satz + oben]);
    // Menschen: Blickrichtung dreht mit der Kamera
    const person = (X, Z, th, mehr) => { const [x, y] = P(X, 0, Z); return { x, y, g: G, blick: ganz(th + grad, 360), lid: MENSCH.lid(f, Math.abs(X)), ...mehr }; };
    const Z = person(-262, 76, 0, { wer: "vollbart", ...miene(f, [[0, "ruhig"], [60, "froh"], [124, "ruhig"], [178, "ruhig", { seh: [0, 0.4] }]]) });
    // Hände der zaubernden Person: Würfel hineinlegen, Deckel schließen, Tür öffnen, auf die leere Kiste zeigen
    if (f < 122) {
      const wh = P(rx - 48, wy + 40, 40), dw = deckel * 1.9, dp = P(-150, TI + KO + 78 * Math.sin(dw), -90 + 78 * Math.cos(dw)), rand = P(-156, TI + KO + 6, 60), w = tuer * Math.PI * 0.86, tp = P(-118, TI + 18 + 150 * Math.cos(w), 92 + 150 * Math.sin(w)), frei = koerperpunkt(Z, 24, 8, 44);
      const spur_ = [[0, wh], [30, wh], [38, punkt(rand, [rand[0], rand[1] - 40], 1)], [44, dp], [54, dp], [62, frei], [72, frei], [78, tp], [80, tp], [92, koerperpunkt(Z, 40, 14, 62)]];
      let q = spur_[0][1]; for (let i = 1; i < spur_.length; i++) { const [a, x] = spur_[i - 1], [b, y] = spur_[i]; if (f >= a) q = punkt(x, y, MENSCH.weich(anteil(f, a, b - a))); }
      const ruh = weg(f, 106, 14), zeigt = weg(f, 84, 12) - ruh;
      Z.arme = [{ winkel: [8 + 62 * zeigt, 6 + 6 * zeigt], hand: "offen" }, { ...greif(q, 1 - ruh, { hand: f < 32 ? "faust" : "offen" }), haelt: f < 32, lage: "vorn", ellbogen: 0.6 }];
    }
    const hoch = weg(f, 82, 10) - weg(f, 112, 12), jub = { arme: [0, 1].map(() => ({ winkel: [8 + 120 * hoch, 4 + 16 * hoch], hand: "offen" })) };
    const mi = [[0, "ruhig"], [122, "staunt"]], Z1 = person(-610, 250, -170, { wer: "dutt", ...miene(f, [...mi, [198, "froh"]]), ...jub }), Z2 = person(540, 262, 170, { wer: "afro", ...miene(f, [...mi, [198, "ernst"]]), ...jub });
    const zg = weg(f, 200, 14); if (zg > 0) Z1.arme = [{ von: {}, nach: { winkel: [58, 6], hand: "zeigen" }, t: zg, hand: "zeigen" }, {}];
    if (zg > 0) Z2.arme = hueften(Z2.x, Z2.y, G).map((q, i) => greif(q.zu, zg, { hand: "faust", ellbogen: q.ellbogen }));
    teile.push([tiefe(-262, 76), stelle(Z).svg], [tiefe(-610, 250), stelle(Z1).svg], [tiefe(540, 262), stelle(Z2).svg]);
    teile.sort((a, b) => a[0] - b[0]);
    const v = (-phi * 640) % 124, falten = bahnstoff(-260 + v, 2230 + v, -40, 640, 40, R, { tief: 12, w: 4 });
    return falten + `<ellipse cx="960" cy="812" rx="1120" ry="330" fill="${WEISS}"${st(7)}/><ellipse cx="960" cy="812" rx="1040" ry="296" fill="${PAPIER}"${st(4)}/>` + teile.map(t => t[1]).join("");
  });
})();

/* ---- 387 Vorhang zu früh ---- */
const p44Vorhang = (() => {
  const R = "url(#p44c-r)", F = 868, G = [620, 330, 680, 470];
  // Das Gerät von vorn: glatt, mit Häkchen auf dem Schirm
  const vorn = eck(596, 796, 728, 66, WEISS, 6) + eck(...G, WEISS, 6) + `<rect x="1236" y="336" width="58" height="458" fill="${R}"/>` + eck(690, 392, 470, 250, INK, 6) + hell(linie("M706,408H1144V626H706Z", 3) + haken(925, 520, 150, 26)) + [0, 1, 2, 3].map(i => eck(690 + i * 74, 690, 46, 46, WEISS, 5)).join("") + eck(1016, 690, 144, 46, WEISS, 5) + linie("M1034,713H1142", 5);
  // Blumen, die auf die Bühne fliegen
  const strauss = (x, y, w) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${vieleck([[-24, -6], [24, -6], [7, 56], [-7, 56]], WEISS, 5)}${[[-24, -22], [0, -36], [24, -22]].map(([a, b]) => linie(`M${a / 3},6L${a},${b}`, 4) + kreis(a, b, 14, WEISS, 4.5) + `<circle cx="${a}" cy="${b}" r="4"/>`).join("")}${linie("M-14,20H14", 4)}</g>`;
  const W0 = [[26, 420, 1120, 470, 906, -80], [38, 1500, 1130, 1210, 922, 70], [52, 900, 1130, 790, 926, -100]];
  const blumen = f => W0.map(([ab, x0, y0, x1, y1, w]) => { const t = anteil(f, ab, 24); return t > 0 ? strauss(mische(x0, x1, t), mische(y0, y1, t) - 4 * 330 * t * (1 - t), mische(w - 300, w, t)) : ""; }).join("");
  // Von hinten: offenes Gestell, lose Kabel. Buchsen links, Stecker hängen herab
  const buchse = [[760, 470], [860, 470], [960, 470], [1060, 470], [1160, 470]];
  const kabelweg = (i, p) => `M${1180 - i * 84},736C${1180 - i * 84},${r1(Math.max(p[1] + 60, 600) + 60)} ${r1(p[0])},${r1(p[1] + 130)} ${r1(p[0])},${r1(p[1] + 34)}`;
  const kabel = (i, p, an) => linie(kabelweg(i, p), 13) + `<path d="${kabelweg(i, p)}" fill="none" stroke="${WEISS}" stroke-width="6"/>` + (an ? "" : hell(linie(`M${r1(p[0] - 6)},${r1(p[1])}v-15m12,15v-15`, 5))) + eck(p[0] - 13, p[1], 26, 38, WEISS, 5);
  const innen = f => {
    const lose = i => { const s = Math.sin(f * 0.09 + i * 1.4) * 5; return [[838, 640], [742, 668], [966, 676], [1050, 640], [1140, 690]][i].map((v, j) => v + (j ? 0 : s)); };
    const Y = F + 26, gr = 4.7, an = f >= 226, ab = 180, beugt = weg(f, ab - 6, 9) - weg(f, ab + 3, 9), nimm = weg(f, 200, 9), q = weg(f, 211, 13), ziel = [760, 484];
    const P = spiel(f, { x: 250, y: Y, g: gr, blick: 90, wer: "afro", ...MIENE.ruhig }, [[126, "geh", 586, { dauer: 46, schritt: 21, arme: [{ winkel: [4, 6], hand: "faust", haelt: true }, null] }], [184, "geh", 676, { dauer: 14, schritt: 21 }], [198, 10, { blick: 62, ...MIENE.ernst, seh: [0.2, 0.3] }], [230, 10, { ...MIENE.froh, seh: undefined, blick: 40 }]]);
    P.arme = P.arme.map(q => q || {}); if (f >= 172 && f < 184) { P.lehne = 13 * beugt; P.huefte = [-2 * beugt, 6 * beugt]; P.kopf = { neig: 12 * beugt }; P.arme = [{ winkel: [4, 6], hand: "faust", haelt: true }, {}]; }
    const los = lose(0), stecker = punkt(f < 211 ? los : [838, 640], ziel, q), hand = [stecker[0] - 8, stecker[1] + 24];
    if (f >= 200) P.arme = [greif(hand, f < 232 ? nimm : 1 - weg(f, 232, 14), { hand: "faust", haelt: true }), {}];
    const koffer = (kx, ky) => eck(kx - 62, ky, 124, 70, INK, 6) + linie(`M${r1(kx - 24)},${r1(ky)}v-22h48v22`, 8) + hell(linie(`M${r1(kx - 58)},${r1(ky + 26)}h116`, 4)) + eck(kx - 34, ky + 19, 14, 16, WEISS, 3) + eck(kx + 20, ky + 19, 14, 16, WEISS, 3), steht = [596, Y - 58];
    const rahmen = eck(596, 796, 728, 66, WEISS, 6) + eck(...G, INK, 6) + eck(620, 330, 680, 34, WEISS, 6) + eck(620, 364, 30, 436, WEISS, 6) + eck(1270, 364, 30, 436, WEISS, 6) + eck(690, 402, 540, 92, WEISS, 5) + buchse.map(([a, b], i) => eck(a - 22, b - 40, 44, 34, i === 0 && an ? GRUEN : WEISS, 5) + `<path d="M${a - 6},${b - 30}v14m12,-14v14"${st(5)}/>`).join("") + eck(690, 736, 540, 60, WEISS, 5) + linie("M716,766H1204", 4) + linie("M620,560H520L440,862M1300,560H1400L1480,862", 12);
    return rahmen + [1, 2, 3, 4].map(i => kabel(i, lose(i))).join("") + kabel(0, stecker, an) + (f < ab + 3 ? mit(P, h => koffer(h[0][0], Math.min(h[0][1] + 20, steht[1]))).svg : stelle(P).svg + koffer(...steht)) + (an && f < 242 ? funken(760, 430, 116, 146, 0.58, 0.92, 5, 7) : "");
  };
  return effekt(268, `<defs>${RASTER("p44c-r")}</defs><rect width="1920" height="1080" fill="${PAPIER}"/>`, f => {
    const z = weg(f, 122, 26), zu = fall(f, 64, 16), hinten = f >= 122;
    const saum = mische(-60, 900, zu), beben = Math.sin(f * 0.6) * 10 * Math.exp(-Math.max(f - 80, 0) / 10) * (f > 78), auf = 1100 * z;
    // beide Hälften gehen auseinander und werden größer: die Kamera geht hindurch
    const haelfte = s => `<g transform="translate(${r1(960 + s * auf)} ${r1(z * 60)}) scale(${r1(1 + z * 0.5)} ${r1(1 + z * 0.35)}) translate(-960 0)">${s < 0 ? bahnstoff(-30, 966, -30, saum, 17, R, { wehe: beben, tief: 18 }) : bahnstoff(954, 1950, -30, saum, 17, R, { wehe: -beben, tief: 18 })}</g>`;
    const tuecher = f >= 62 && f < 150 ? haelfte(1) + haelfte(-1) : "";
    if (!hinten) {
      const u = Math.min(weg(f, 20, 16), 1 - weg(f, 44, 14)), P = spiel(f, { x: 1480, y: F + 6, g: 4.6, blick: 0, wer: "vollbart", ...MIENE.froh, arme: [{ winkel: [122, 12], hand: "offen" }, { winkel: [122, 12], hand: "offen" }] }, []), v = MENSCH.misch({ arme: P.arme }, { arme: [{ zu: [1480 + 14, F + 6 - 34 * 4.6], hand: "offen", lage: "vorn" }, { winkel: [38, 10], hand: "offen" }] }, u);
      Object.assign(P, { vor: 0.8 * u, arme: v.arme, kopf: { neig: 14 * u }, augen: u > 0.4 ? "zu" : "froh" });
      return buehnenboden(R) + vorn + stelle(P).svg + (f < 80 ? blumen(f) : "") + tuecher + (f >= 62 && saum > 700 ? blumen(f) : "") + portal(R);
    }
    // dahinter: der Vorhang von hinten, davor das Gerät ohne Rückwand
    return `<g transform="translate(960 600) scale(${r1(100 * mische(0.9, 1, z)) / 100}) translate(-960 -600)">` + bahnstoff(-120, 2040, -80, 742, 30, R, { tief: 12, w: 4 }) + linie("M-120,60H2040M-120,84H2040", 5) + steg(150, 1770, 786, 950, 130) + innen(f) + "</g>" + tuecher;
  });
})();

/* ---- 388 Reservierte Reihe ---- */
const p44Reihe = (() => {
  const R = "url(#p44f-r)", F = 884, FX = [470, 1450], FY = [96, 596];
  const st5 = (x, y, g) => vieleck(Array.from({ length: 10 }, (_, i) => { const w = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? g * 0.44 : g; return [x + q * Math.cos(w), y + q * Math.sin(w)]; }), WEISS, 4);
  const stuhl = x => linie(`M${x - 84},742V${F + 10}M${x + 84},742V${F + 10}M${x - 66},700V${F - 22}M${x + 66},700V${F - 22}`, 10) + eck(x - 78, 506, 156, 150, INK, 6) + hell(linie(`M${x - 64},520h128v122h-128Z`, 3)) + linie(`M${x - 62},656V724M${x + 62},656V724`, 10) + vieleck([[x - 72, 696], [x + 72, 696], [x + 96, 742], [x - 96, 742]], INK, 6) + eck(x - 96, 742, 192, 20, INK, 6) + hell(linie(`M${x - 90},742h180`, 3));
  const schild = x => vieleck([[x - 46, 732], [x + 46, 732], [x + 36, 640], [x - 36, 640]], WEISS, 5) + vieleck([[x + 36, 640], [x + 46, 732], [x + 58, 722], [x + 46, 640]], R, 4) + st5(x, 686, 30);
  const X = [480, 804, 1116, 1440], kordel = [360, 960, 1560].map(x => eck(x - 9, 770, 18, 196, WEISS, 5) + kreis(x, 762, 17, WEISS, 5) + vieleck([[x - 50, 986], [x + 50, 986], [x + 34, 962], [x - 34, 962]], WEISS, 5)).join("") + [360, 960].map(x => `<path d="M${x + 14},790Q${x + 300},930 ${x + 586},790" fill="none" stroke="${INK}" stroke-width="22"/><path d="M${x + 14},790Q${x + 300},930 ${x + 586},790" fill="none" stroke="${WEISS}" stroke-width="13"/>`).join("");
  return effekt(256, blatt0("p44f-r", ""), f => {
    const abend = f >= 128, uhr = weg(f, 98, 56), zeit = 2.2 + 4 * uhr, ans = weg(f, 84, 14), blatt = weg(f, 164, 16);
    const haeuser = eck(430, 250, 250, 360, WEISS, 5) + vieleck([[410, 250], [555, 150], [700, 250]], WEISS, 5) + eck(1180, 210, 330, 400, WEISS, 5) + linie("M1180,210l165,-90l165,90", 5) + [[480, 300], [580, 300], [480, 420], [580, 420], [1230, 270], [1330, 270], [1230, 390], [1330, 390]].map(([a, b]) => eck(a, b, 54, 70, abend && (a + b) % 4 ? PAPIER : WEISS, 4)).join("");
    const P = spiel(f, { x: 290, y: 770, g: 5.4, blick: 90, wer: "dutt", ...MIENE.ruhig }, [[8, "geh", 960, { dauer: 58, schritt: 21 }], [68, 12, { blick: 0, seh: [-0.7, 0.2] }], [84, 8, { seh: [0.7, 0.2] }], [100, 8, { ...MIENE.ernst, brauen: undefined, seh: [0, 0.3] }], [130, 6, { seh: [-0.6, 0] }], [146, 6, { seh: [0, 0] }], [166, 10, MIENE.froh], [216, 12, MIENE.sorge]]);
    const by = mische(660, 484, blatt), zettel = blatt > 0 ? eck(838, by - 74, 244, 178, WEISS, 6) + `<g transform="translate(960 ${r1(by)})">${kreis(0, 0, 38, f >= 180 ? GRUEN : WEISS, 6)}${eck(-17, 36, 34, 26, WEISS, 5)}${linie("M-17,49H17", 4)}${linie("M-62,0h-20M62,0h20M-46,-42l-14,-13M46,-42l14,-13M0,-56v-14", 6)}</g>` : "";
    if (ans > 0) P.arme = [-1, 1].map((s, i) => { const q = punkt([960 + s * 122, 446], [960 + s * 121, by + 10], blatt); return { ...greif(q, ans, { hand: blatt > 0.5 ? "faust" : "offen", ellbogen: s, lage: blatt > 0 ? "hinten" : "vorn" }), haelt: blatt > 0 }; });
    P.ding = zettel;
    const aussen = `<clipPath id="p44f-c"><rect x="${FX[0]}" y="${FY[0]}" width="${FX[1] - FX[0]}" height="${FY[1] - FY[0]}"/></clipPath><g clip-path="url(#p44f-c)"><rect x="${FX[0]}" y="${FY[0]}" width="980" height="500" fill="${abend ? R : PAPIER}"/>${abend ? kreis(1080, 170, 34, WEISS, 5) : ""}${haeuser}${stelle(P).svg}</g>`;
    const spiegel = linie("M520,210l70,-80M540,260l130,-148", 4);
    const fenster = `<path d="M${FX[0] - 26},${FY[0] - 26}H${FX[1] + 26}V${FY[1] + 26}H${FX[0] - 26}ZM${FX[0]},${FY[0]}V${FY[1]}H${FX[1]}V${FY[0]}Z" fill="${WEISS}"${st(6)}/>` + eck(FX[0] - 50, FY[1] + 22, FX[1] - FX[0] + 100, 26, WEISS, 6);
    const wz = zeit / 12 * PI2, wm = (zeit % 1) * PI2, uhrwerk = kreis(236, 250, 104, WEISS, 7) + Array.from({ length: 12 }, (_, i) => linie(`M${r1(236 + 92 * Math.sin(PI2 * i / 12))},${r1(250 - 92 * Math.cos(PI2 * i / 12))}L${r1(236 + 78 * Math.sin(PI2 * i / 12))},${r1(250 - 78 * Math.cos(PI2 * i / 12))}`, i % 3 ? 4 : 8)).join("") + linie(`M236,250L${r1(236 + 48 * Math.sin(wz))},${r1(250 - 48 * Math.cos(wz))}`, 11) + linie(`M236,250L${r1(236 + 72 * Math.sin(wm))},${r1(250 - 72 * Math.cos(wm))}`, 7) + kreis(236, 250, 7, INK, 0);
    return aussen + spiegel + fenster + uhrwerk + steg(330, 1590, 800, 1024, 60) + `<g transform="translate(0 34)">${X.map(q => stuhl(q) + schild(q)).join("")}${kordel}</g>`;
  });
})();

/* ---- 389 Enthüllung ---- */
const p44Enthuellung = effekt(230, blatt0("p44b-r", buehnenboden("url(#p44b-r)")), f => {
  const R = "url(#p44b-r)", F = 868;
  // Tuch: drei Formen mit gleich vielen Punkten, die Hand hält Punkt 0
  const T0 = [[742, 560], [770, 470], [800, 330], [838, 236], [900, 196], [972, 212], [1036, 180], [1100, 226], [1128, 330], [1160, 480], [1196, 660], [1206, 742], [1140, 726], [1070, 750], [990, 728], [910, 752], [830, 730], [738, 748], [728, 660]];
  const T1 = [[652, 452], [662, 384], [676, 330], [742, 262], [820, 240], [886, 280], [938, 300], [1000, 352], [1040, 420], [1072, 500], [1070, 590], [1030, 640], [960, 610], [890, 640], [820, 596], [752, 626], [690, 580], [668, 566], [656, 516]];
  const heb = weg(f, 168, 16), T2 = [[690, 640], [716, 652], [738, 696], [752, 752], [780, 800], [816, 824], [852, 818], [886, 838], [912, 858], [924, 882], [906, 900], [856, 908], [796, 902], [738, 910], [680, 900], [642, 888], [634, 850], [652, 786], [664, 706]].map((p, i) => [p[0] + (i < 5 || i > 16 ? 58 * heb : 0), p[1] - heb * [74, 72, 62, 40, 16][i < 5 ? i : i > 16 ? 19 - i : 9] || p[1]]);
  const u1 = weg(f, 58, 20), u2 = haus(anteil(f, 70, 26)), zug_ = Math.sin(Math.PI * anteil(f, 40, 18)), T = T0.map((p, i) => { const q = punkt(punkt(p, T1[i], u1), T2[i], u2), w = f < 58 ? 3 * Math.sin(f * 0.13 + i) * (i > 10 ? 1 : 0.4) : 0; return [q[0] + w - zug_ * 16 * (i < 3 || i > 16), q[1]]; });
  const falte = (a, b, t) => { const p = punkt(T[a], T[b], 0.12), q = punkt(T[a], T[b], 0.8); return `M${r1(p[0])},${r1(p[1])}Q${r1((p[0] + q[0]) / 2 + t)},${r1((p[1] + q[1]) / 2)} ${r1(q[0])},${r1(q[1])}`; };
  const schatten = [[3, 16, 15], [6, 14, 13], [8, 12, 11]].map(([a, b, c]) => `<path d="M${r1(T[a][0])},${r1(T[a][1] + 20)}L${r1(T[b][0])},${r1(T[b][1] - 8)}L${r1(T[c][0])},${r1(T[c][1] - 8)}Z" fill="${R}"/>`).join("");
  const tuch = flaeche(weich(T), WEISS, 5) + schatten + linie(falte(3, 16, -10) + falte(4, 15, 8) + falte(6, 14, -8) + falte(6, 13, 10) + falte(8, 12, -6) + falte(8, 11, 12) + falte(2, 17, -8), 3.4);
  // Sockel
  const S = 790, B = 360, sockel = eck(S - 26, 806, B + 52, 70, WEISS, 6) + eck(S, 660, B, 146, INK, 6) + eck(S - 26, 632, B + 52, 30, WEISS, 6) + vieleck([[S - 26, 632], [S + B + 26, 632], [S + B - 6, 596], [S + 6, 596]], WEISS, 6) + eck(S + 96, 686, 130, 74, WEISS, 5) + haken(S + 161, 722, 52, 11);
  // Wer enthüllt: die rechte Hand im Bild hält das Tuch, die andere zeigt auf das Ergebnis
  const halt = [T[0][0] - 2, T[0][1] + 4];
  const P = spiel(f, { x: 584, y: F, g: 4.66, blick: 0, wer: "vollbart", ...MIENE.froh }, [[36, 8, { ...MIENE.muehe, blick: 24, lehne: -4 }], [50, 8, { lehne: 9 }], [60, 12, { ...MIENE.froh, lehne: -3 }], [76, 12, { blick: 0, lehne: 0, arme: [{ winkel: [112, 10], hand: "offen" }, {}] }], [132, 12, { arme: HAENGT }], [138, 10, { ...MIENE.staunt, blick: 40, seh: [0.4, 0.2] }], [168, 12, { ...MIENE.ratlos, seh: [0.5, 0.6], kopf: { neig: 8 }, lehne: 5 }]]);
  P.arme = [P.arme[0], greif(halt, weg(f, 12, 18), { hand: "faust", haelt: true, lage: "vorn" })]; P.ding = f < 12 ? "" : tuch;
  // Wer zuschaut
  const auf = { augen: "punkt", brauen: "hoch", mund: "ruhig", kopf: { neig: -9 }, seh: [0, -0.5] }, gerad = { kopf: { neig: 0 }, seh: [0, 0] }, kl = Math.sin(f * 0.75) * 9;
  const Z1 = spiel(f, { x: 1370, y: F - 14, g: 4.3, blick: 312, wer: "afro", ...auf, saat: 3 }, [[60, 8, { ...MIENE.staunt, ...gerad }], [94, 10, { ...MIENE.ernst, brauen: undefined }], [180, 10, { mund: "schief", brauen: "hoch" }]]);
  const Z2 = spiel(f, { x: 1562, y: F + 20, g: 4.4, blick: 318, wer: "dutt", ...auf, saat: 7 }, [[64, 8, { ...MIENE.staunt, ...gerad }], [98, 10, { ...MIENE.ernst, brauen: undefined }], [172, 10, { mund: "schief", brauen: "skeptisch" }]]);
  const kw = weg(f, 14, 8) - weg(f, 58, 10); if (kw > 0) { const m = koerperpunkt(Z2, 0, 19, 42); Z2.arme = [greif([m[0] + 9 + kl, m[1]], kw, { hand: "offen", lage: "vorn" }), greif([m[0] - 9 - kl, m[1] - 4], kw, { hand: "offen", lage: "vorn" })]; }
  const den = weg(f, 174, 16); if (den > 0) Z2.arme = [{}, greif(koerperpunkt(Z2, 3, 15, 65), den, { hand: "faust", lage: "vorn" })];
  return sockel + stelle(Z1).svg + stelle(Z2).svg + (f < 12 ? tuch : "") + stelle(P).svg + portal(R);
});

/* ---- 412 Seiltanz mit Netz ---- */
const p44Seiltanz = (() => {
  const R = "url(#p44g-r)", Y = 392, L = [236, 1684], F = 884;
  const mast = x => linie(`M${x},${Y - 40}V${F}`, 18) + linie(`M${x},${Y - 40}V${F}`, 9).replace(INK, WEISS) + linie(Array.from({ length: 9 }, (_, i) => `M${x - 26},${Y + 56 + i * 50}h52`).join(""), 6) + eck(x - 78, Y + 8, 156, 20, WEISS, 6) + linie(`M${x},${Y - 40}L${x < 960 ? -30 : 1950},${F - 60}`, 4);
  const grund = blatt0("p44g-r", wiese() + zelt(520, 800, 330, 220, R) + zelt(1410, 800, 380, 250, R) + wimpel(-20, -10, 960, -14, 26, 13) + wimpel(960, -14, 1940, -10, 26, 13) + mast(L[0]) + mast(L[1]));
  /* Füße: [ab, Dauer, Ort] abwechselnd fern und nah */
  const S1 = [[14, 14, 420], [34, 16, 452], [58, 14, 470], [80, 16, 498], [104, 16, 516], [126, 14, 540]], S2 = Array.from({ length: 9 }, (_, i) => [166 + i * 8, 8, Math.min(600 + i * 84, 1272)]);
  const schritte = f => { const p = [396, 420], h = [0, 0], st_ = [...S1, ...S2]; st_.forEach(([ab, n, z], i) => { const j = i % 2; if (f >= ab) { const u = i < 6 ? weg(f, ab, n) : anteil(f, ab, n); h[j] = u < 1 ? (i < 6 ? 14 : 20) * Math.sin(Math.PI * u) : 0; p[j] = mische(p[j], z, u); } }); return { a: [p[0], h[0]], b: [p[1], h[1]] }; };
  return effekt(268, grund, f => {
    const g = 3.5, s = schritte(f), mut = weg(f, 156, 12), zittert = (1 - mut) * (1 - 0.6 * weg(f, 142, 12)), x = (s.a[0] + s.b[0]) / 2, u = (x - L[0]) / (L[1] - L[0]), tief = 26 + 60 * 4 * u * (1 - u) + 3 * Math.sin(f * 0.9) * zittert, seily = q => q < x ? mische(Y, Y + tief, (q - L[0]) / (x - L[0])) : mische(Y + tief, Y, (q - x) / (L[1] - x));
    const kipp_ = zittert * (5 * Math.sin(f * 0.21) + 2.5 * Math.sin(f * 0.47)), da = weg(f, 242, 14), gy = seily(x) - 4;
    // Wer balanciert: von der Seite, am Ende von vorn mit hoher Stange
    const P = { x, y: gy, g, blick: mische(90, 0, da), wer: "dutt", ...miene(f, [[0, "sorge", { seh: [0, 0.6] }], [142, "ruhig", { seh: [0, 0.6] }], [160, "froh"]]), lehne: kipp_ + 7 * mut * (1 - da), huefte: [0, 2.4 * zittert], kruemme: 8 * zittert, lid: MENSCH.lid(f, 2) };
    const fuss = q => [q[0], seily(q[0]) - 4 - q[1]], st0 = fussstand(x, gy, g, 0);
    P.beine = [s.a, s.b].map((q, i) => ({ fuss: punkt(fuss(q), [st0[i].fuss[0], seily(st0[i].fuss[0]) - 4], da), winkel: q[1] * 0.5 }));
    // Stange quer zum Seil: von der Seite verkürzt und schräg im Bild
    const vorn_ = koerperpunkt({ ...P, blick: 90 }, 0, 21 + 0.3 * kipp_, 39), h = punkt(vorn_, [x, gy - 97 * g], da), w = (-14 + kipp_ * 2.4 + 6 * Math.sin((f - 166) * 0.26) * mut * (1 - da)) * (1 - da) * Math.PI / 180, S = 250, ort = q => [h[0] + q * Math.cos(w), h[1] + q * Math.sin(w)], stange = [ort(-S), ort(S)].map(q => [q[0], q[1] + 12]);
    P.arme = [-1, 1].map((s_, i) => ({ zu: ort(s_ * mische(9, 25 * g, da)), hand: "faust", haelt: true, ellbogen: s_ * da }));
    P.ding = `<path d="M${stange[0].map(r1)}Q${r1(h[0])},${r1(h[1] - 12)} ${stange[1].map(r1)}" fill="none"${st(13, ' stroke-linecap="round"')}/><path d="M${stange[0].map(r1)}Q${r1(h[0])},${r1(h[1] - 12)} ${stange[1].map(r1)}" fill="none" stroke="${WEISS}" stroke-width="5" stroke-linecap="round"/>`;
    const seil_ = linie(`M${L[0]},${Y}L${r1(x)},${r1(Y + tief)}L${L[1]},${Y}`, 9);
    // Netz: 28 Maschenfelder, die Lücke in der Mitte schließt sich
    const NX = [330, 1590], n = 30, zu = Math.min(1, [22, 40, 58, 76, 94, 112].reduce((v, ab) => v + weg(f, ab, 18) / 6, 0)), luecke = 3.4 * (1 - zu), fed = f > 118 ? 7 * Math.sin((f - 132) * 0.35) * Math.exp(-Math.max(f - 132, 0) / 16) * (f > 132) : 0;
    const N = (i, v) => { const q = i / n; return [mische(NX[0], NX[1], q) + (v - 0.5) * (q - 0.5) * 90, mische(640, 720, v) + 4 * (34 + fed) * q * (1 - q)]; };
    let mas = "", rand = ""; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { if (i + 1 > 15 - luecke && i < 15 + luecke) continue; mas += `M${N(i, j / 3).map(r1)}L${N(i + 1, (j + 1) / 3).map(r1)}M${N(i, (j + 1) / 3).map(r1)}L${N(i + 1, j / 3).map(r1)}`; }
    for (const v of [0, 1]) { rand += `M${N(0, v).map(r1)}`; for (let i = 1; i <= n; i++) rand += `L${N(i, v).map(r1)}`; }
    const pf = [330, 1590].map((q, i) => linie(`M${q - (i ? -45 : 45)},640V${F - 50}M${q + (i ? -45 : 45) * -0},720`, 0) + linie(`M${N(i * n, 0).map(r1)}V${F - 40}M${N(i * n, 1).map(r1)}V${F + 24}`, 11)).join("");
    const eI = Math.max(luecke, 0.2), hl = N(15 - eI, 0.92), hr = N(15 + eI, 0.92), knuepf = f > 16 && f < 130 ? Math.sin(f * 0.4) : 0;
    // Zwei ziehen die Netzkanten zusammen und gehen dabei mit, dann knoten sie
    const los = weg(f, 140, 14), jub = weg(f, 244, 14), wer2 = (s_, k, wer) => {
      const M_ = miene(f, [[0, "muehe"], [136, "froh"], [160, "ruhig", { seh: [0.3, -0.7], brauen: "hoch", kopf: { neig: -12 } }], [244, "froh"]]), p = spiel(f, { x: 960 + s_ * 232, y: F + 36, g: 3.7, blick: s_ < 0 ? 80 : 280, wer, saat: wer.length }, [[24, "geh", 960 + s_ * 126, { dauer: 100, schritt: 12, arme: HAENGT }], [142, 12, { blick: s_ < 0 ? 50 : 310 }], [244, 14, { blick: s_ < 0 ? 12 : 348, arme: [{ winkel: [142, 12], hand: "offen" }, { winkel: [142, 12], hand: "offen" }] }]]), zug_ = [[k[0], k[1] - 16 + 3 * knuepf], [k[0] - s_ * 4, k[1] + 14 - 3 * knuepf]];
      Object.assign(p, M_, { lehne: (p.lehne || 0) - 5 * (1 - los) }); if (los < 1) p.arme = [0, 1].map(i => greif(zug_[(s_ < 0 ? i : 1 - i)], 1 - los, { hand: "faust", haelt: true })); return stelle(p).svg; };
    const kn = N(15, 1), knoten = f >= 132 ? `<g transform="translate(${r1(kn[0])} ${r1(kn[1])}) rotate(45)">${eck(-17, -17, 34, 34, GRUEN, 5)}</g>` + (f < 142 ? funken(...kn, 36, 62, 0, 1, 8, 6) : "") : "";
    return pf + linie(mas, 3) + linie(rand, 7) + knoten + seil_ + stelle(P).svg + wer2(-1, hl, "vollbart") + wer2(1, hr, "afro");
  });
})();

/* ---- 413 Karussell ---- */
const p44Karussell = (() => {
  const R = "url(#p44j-r)", F = 884, U = 2760, RUNDE = 62;
  // Umgebung: Haus, Zelt, Bäume, Riesenrad, Bude; wiederholt sich je Runde
  const baum = (x, h) => linie(`M${x},790V${790 - h * 0.5}`, 14) + `<path d="${weich([[x - 80, 790 - h * 0.5], [x - 104, 790 - h * 0.72], [x - 62, 790 - h * 0.92], [x, 790 - h], [x + 66, 790 - h * 0.9], [x + 100, 790 - h * 0.7], [x + 78, 790 - h * 0.5], [x, 790 - h * 0.44]])}" fill="${WEISS}"${st(5)}/>`;
  const insel = (x0, x1) => steg(x0, x1, 776, 868, 30, 16);
  const haus_ = (x, auf, gruen) => eck(x - 200, 470, 400, 330, WEISS, 6) + `<rect x="${x + 134}" y="474" width="62" height="322" fill="${R}"/>` + vieleck([[x - 240, 474], [x, 290], [x + 240, 474]], WEISS, 6) + eck(x + 90, 316, 44, 100, WEISS, 5) + linie(`M${x - 202},456L${x},308L${x + 202},456`, 3) + [-168, 88].map(q => eck(x + q, 520, 80, 82, WEISS, 5) + linie(`M${x + q + 40},520v82M${x + q},561h80`, 4)).join("") + eck(x - 60, 578, 120, 222, auf > 0 ? INK : gruen ? GRUEN : WEISS, 6) + (auf > 0 ? vieleck([[x + 60, 578], [x + 60 + 80 * auf, 578 + 26 * auf], [x + 60 + 80 * auf, 800 + 30 * auf], [x + 60, 800]], gruen ? GRUEN : WEISS, 6) : kreis(x - 40, 696, 6, INK, 0)) + eck(x - 80, 800, 160, 16, WEISS, 5);
  const umgebung = (auf, gruen, vor) => steg(130 - 700 * vor, 860, 776, mische(868, 944, vor), 30, 18) + haus_(420, auf, gruen) + baum(760, 300) + insel(960, 1590) + zelt(1140, 806, 330, 270, R) + baum(1500, 250) + insel(1700, 2060) + eck(1740, 560, 280, 240, WEISS, 5) + eck(1770, 640, 220, 84, PAPIER, 5) + [0, 1, 2, 3, 4, 5].map(i => `<path d="M${1720 + i * 54},560h54v30q-27,26 -54,0Z" fill="${i % 2 ? R : WEISS}"${st(4)}/>`).join("") + insel(2150, 2680) + baum(2260, 320) + zelt(2520, 806, 240, 190, R);
  // Wagen am Gestänge, Sitz bei (0, 0), innen: Person
  const wagen = (innen, k) => linie("M0,-420V230", 11) + linie("M0,-420V230", 4).replace(INK, WEISS) + innen + (k ? `<path d="M-128,18H-40V-22H-70L-92,-60H-112L-108,18ZM-128,18L-116,96H112L140,40L70,18Z" fill="${WEISS}"${st(6)}/>` + linie("M-104,58H118", 4) + kreis(-70, 98, 30, WEISS, 6) + kreis(74, 98, 30, WEISS, 6) + kreis(-70, 98, 8, WEISS, 4) + kreis(74, 98, 8, WEISS, 4) : `<path d="M-134,-6L-104,100H92L156,-14L96,12H-100Z" fill="${WEISS}"${st(6)}/>` + linie("M-122,38H132M-112,70H112", 4) + `<path d="M156,-14l-14,-34l34,10Z" fill="${WEISS}"${st(5)}/>`);
  return effekt(292, `<defs>${RASTER("p44j-r")}</defs><rect width="1920" height="1080" fill="${PAPIER}"/>`, f => {
    const AB = 160, STEH = 184, v = U / RUNDE, weit = q => q <= AB - 12 ? q * v : (AB - 12) * v + v * (STEH - AB + 12) * (1 - Math.pow(1 - anteil(q, AB - 12, STEH - AB + 12), 2)) / 2, ziel = weit(STEH), los = weg(f, AB - 4, 34), auf = weg(f, 268, 12);
    const hx = 1430, off = ziel - weit(f) + hx - 420, x0 = ganz(off, U), da = f >= STEH, bild = umgebung(da ? auf : 0, f >= 254, 0), nah = umgebung(auf, f >= 254, weg(f, AB - 4, 30));
    const hinten = [x0 - U, x0, x0 + U].filter(q => q < 2300 && q > -U - 50).map(q => `<g transform="translate(${r1(q)} 0)">${Math.abs(q - hx + 420) < 900 && f > AB - 4 ? nah : bild}</g>`).join("");
    // Karussell: Winkel der Sitze, erst mitfahrend (steht im Bild), dann von außen
    const s = mische(1, 0.52, los), cx = mische(960, 330, los), cy = mische(F, 838, los), al = f > AB + 30 ? (f - AB - 30) * 0.052 * Math.min((f - AB - 30) / 20, 1) : 0;
    const winkt = f > 196 && f < 262, sitzt = (y, w) => ({ x: -8, y, g: 4.15, blick: 90, beine: [{ winkel: [84, 80] }, { winkel: [84, 80] }], ...w }), rand_ = [{ zu: [74, -34], hand: "faust", haelt: true }, { zu: [88, -40], hand: "faust" }];
    const lage = i => { const a = [0.46, -0.52, -1.55, -2.55, 2.55, 1.5][i] + al, t = Math.cos(a), wipp = f < AB - 26 || i ? 1 : 1 - weg(f, AB - 26, 10); return { t, x: 860 * Math.sin(a), y: -196 + 74 * t + 30 * Math.sin(f * 0.13 + i * 2.1) * wipp, g: 0.8 + 0.2 * t }; };
    const L0 = lage(0), kopfzu = f < AB - 20;
    const sitz = Array.from({ length: 6 }, (_, i) => {
      const { t, x, y, g } = lage(i); let innen = "";
      if (i === 0 && kopfzu) {
        // sieht das Haus vorbeiziehen, zeigt darauf, will aussteigen
        const zeigt = weg(f, 104, 10) - weg(f, 124, 10), P = sitzt(112, { wer: "dutt", ...miene(f, [[0, "froh"], [62, "ruhig"], [92, "staunt"], [126, "ernst"]]), lid: MENSCH.lid(f, 3) }); P.arme = [{ von: rand_[0], nach: { zu: [110, -176], hand: "zeigen" }, t: zeigt, hand: zeigt > 0.3 ? "zeigen" : "faust", haelt: zeigt <= 0.3 }, rand_[1]]; innen = stelle(P).svg;
      }
      if (i === 1) { const w = weg(f, 196, 10) - weg(f, 256, 10), P = sitzt(108, { wer: "afro", ...miene(f, [[0, "froh"], [AB - 14, "staunt"], [196, "froh"]]), lid: MENSCH.lid(f, 9) }); P.arme = [{ von: rand_[0], nach: { winkel: [140 + 12 * Math.sin(f * 0.45), 10], hand: "offen" }, t: w, hand: w > 0.3 ? "offen" : "faust" }, rand_[1]]; innen = stelle(P).svg; }
      return [t, `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(g * 1000) / 1000})">${wagen(innen, i % 2)}</g>`, i];
    }).sort((a, b) => a[0] - b[0]);
    const saum = Array.from({ length: 16 }, (_, i) => { const a = -1150 + i * 143.75; return `<path d="M${a},-770h143.75v44q-71.9,64 -143.75,0Z" fill="${i % 2 ? R : WEISS}"${st(5)}/>`; }).join("");
    const dach = vieleck([[0, -1210], [-1150, -766], [1150, -766]], WEISS, 6) + [0, 1, 2, 3, 4, 5, 6, 7].filter(i => i % 2).map(i => vieleck([[0, -1210], [-1150 + i * 287.5, -768], [-1150 + (i + 1) * 287.5, -768]], R, 5)).join("") + saum + linie("M0,-1210v-90", 8) + vieleck([[0, -1300], [110, -1268], [0, -1236]], WEISS, 6);
    const saeule = eck(-120, -780, 240, 800, WEISS, 6) + [-1, 0, 1].map(i => eck(i * 76 - 30, -640, 60, 500, i ? PAPIER : WEISS, 4)).join("");
    const boden = `<path d="M-1120,-20V24A1120,124 0 0 0 1120,24V-20Z" fill="${WEISS}"${st(6)}/><ellipse cx="0" cy="-20" rx="1120" ry="118" fill="${WEISS}"${st(6)}/><ellipse cx="0" cy="-20" rx="1060" ry="104" fill="none"${st(3)}/>`;
    // Steht auf, springt vom Wagen auf den Boden vor dem Karussell; Orte in Maßen des Karussells, damit die Kamera mitzieht
    let auf_ = "", A = ""; const g0 = 4.15, start = [L0.x - 8, L0.y + 112 - 74], land = [600, 172], SP = AB - 6, GEH = 196;
    if (!kopfzu && f < GEH) {
      const hebt = weg(f, AB - 20, 12), u = anteil(f, SP, 32), v_ = klemm((u - 0.34) / 0.4, 0, 1), sp = MENSCH.sprung(u, 9, { x: start[0], y: 0, g: g0, blick: 90, weit: land[0] - start[0] }), tiefer = mische(start[1] + 74 * (1 - hebt), land[1], v_ * v_);
      const p = { ...sp, y: tiefer, g: g0, strich: 5 / s, wer: "dutt", ...miene(f, [[0, "ernst"], [SP + 10, "staunt"], [SP + 26, "froh"]]), beine: sp.beine.map(q => ({ ...q, fuss: [q.fuss[0], q.fuss[1] + tiefer] })) }; auf_ = stelle(p).svg;
    }
    const wagen0 = sitz.filter(q => q[0] >= 0), vorn = v_ => f >= SP + 11 ? v_ : "", drin = f < SP + 11 && !kopfzu;
    const kraeftig = t => t.replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${r1(v * Math.pow(s, -0.6))}"`);
    const karussell = `<g transform="translate(${r1(cx)} ${r1(cy)}) scale(${r1(s * 1000) / 1000})">${kraeftig(boden + sitz.filter(q => q[0] < 0).map(q => q[1]).join("") + saeule)}${wagen0.map(q => (q[2] === 0 && drin ? auf_ : "") + kraeftig(q[1])).join("")}${kraeftig(dach)}${vorn(auf_)}</g>`;
    if (f >= GEH) {
      const p = spiel(f, { x: cx + land[0] * s, y: cy + land[1] * s, g: g0 * s, blick: 90, wer: "dutt", ...MIENE.froh }, [[GEH, "geh", [1332, 884], { dauer: 52, schritt: 26 }], [250, 8, { blick: 130, ...MIENE.ruhig }], [268, 10, { blick: 20, ...MIENE.froh }]]), zur = weg(f, 252, 8) - weg(f, 266, 8);
      if (zur > 0) p.arme = [{}, greif([1384, 706], zur, { hand: "faust" })];
      const w = weg(f, 278, 11); if (w > 0) p.arme = [{ von: {}, nach: { winkel: [140 + 12 * Math.sin((f - 284) * 0.45) * (f < 291), 14], hand: "offen" }, t: w, hand: "offen" }, {}];
      A = stelle(p).svg;
    }
    return hinten + karussell + A;
  });
})();

/* ---- 414 Hau den Lukas ---- */
const p44Lukas = (() => {
  const R = "url(#p44h-r)", X = 1120, F = 884, OBEN = 214, UNTEN = 720;
  const skala = Array.from({ length: 9 }, (_, i) => linie(`M${X - 58},${UNTEN - 10 - i * 58}h${i % 2 ? 20 : 34}M${X + 58},${UNTEN - 10 - i * 58}h${i % 2 ? -20 : -34}`, 5)).join("");
  const turm = vieleck([[X - 74, 780], [X + 74, 780], [X + 60, OBEN - 26], [X - 60, OBEN - 26]], INK, 6) + eck(X - 13, OBEN, 26, 540, WEISS, 5) + hell(skala) + eck(X - 150, 780, 300, 96, WEISS, 6) + linie(`M${X - 150},806H${X + 150}`, 4) + `<rect x="${X - 147}" y="846" width="294" height="27" fill="${R}"/>` + eck(X - 90, OBEN - 50, 180, 26, WEISS, 6);
  const grund = blatt0("p44h-r", wiese() + zelt(300, 800, 420, 300, R) + zelt(1640, 800, 400, 270, R) + wimpel(-20, 60, X - 60, 150, 60, 12) + wimpel(X + 60, 150, 1940, 50, 50, 10) + turm);
  return effekt(258, grund, f => {
    const T1 = 48, T2 = 130, ZUG = 200, KX = 962, KY = 812;                 // Schläge, Zug an der Schnur, Amboss
    const hub = (t, h, auf, ab) => t < 0 ? 0 : t < auf ? h * (1 - Math.pow(1 - t / auf, 2)) : t < auf + 8 ? h : h * (1 - Math.min(Math.pow((t - auf - 8) / ab, 2), 1)), puck = hub(f - T1, 0.52, 20, 22) + hub(f - T2, 0.86, 26, 28), py = mische(UNTEN, OBEN + 30, puck);
    // Hammer: Die Hände laufen auf einem Bogen um die Schulter, der Stiel dreht mit
    const holt = q => 0.5 - 0.5 * Math.cos(Math.PI * anteil(f, q - 38, 29)), haut = q => Math.pow(anteil(f, q - 7, 7), 2), u = f < 84 ? holt(T1) - haut(T1) : holt(T2) - haut(T2), ruht = weg(f, 152, 20), g = 4.75, ax = 656, ay = F + 10;
    const A = { x: ax, y: ay, g, blick: 80, wer: "dutt", ...miene(f, [[0, "ruhig"], [12, "muehe"], [T1 + 5, "ruhig", { seh: [0.4, -0.7], brauen: "hoch", kopf: { neig: -12 } }], [96, "muehe"], [T2 + 5, "ruhig", { seh: [0.4, -0.7], brauen: "hoch", kopf: { neig: -12 } }], [178, "ratlos", { seh: [0.4, 0] }], [ZUG + 6, "staunt", { seh: [0.4, -0.6] }]]), lid: MENSCH.lid(f, 2) };
    A.lehne = mische(14, -9, u) * (1 - ruht); A.kruemme = 8 * (1 - u) * (1 - ruht); A.huefte = [mische(-2, 0, u) * (1 - ruht), 1.5 * (1 - u) * (1 - ruht)];
    const sx = ax + mische(24, -8, u), sy = ay - mische(52, 57, u) * g, bogen = mische(44, -124, u) * Math.PI / 180, rad = mische(122, 138, u), H = [sx + rad * Math.cos(bogen), sy + rad * Math.sin(bogen)], HH = punkt(H, [782, 646], ruht), win = mische(mische(9, -205, u), 76, ruht) * Math.PI / 180, l = mische(196, 206, ruht);
    const K = [HH[0] + l * Math.cos(win), HH[1] + l * Math.sin(win)], E = [HH[0] - 44 * Math.cos(win), HH[1] - 44 * Math.sin(win)], amStiel = q => [HH[0] + q * Math.cos(win), HH[1] + q * Math.sin(win)];
    const hammer = linie(`M${E.map(r1)}L${K.map(r1)}`, 19, ' stroke-linecap="round"') + linie(`M${E.map(r1)}L${K.map(r1)}`, 9, ' stroke-linecap="round"').replace(INK, WEISS) + `<g transform="translate(${r1(K[0])} ${r1(K[1])}) rotate(${r1(win * 180 / Math.PI)})">${eck(-42, -70, 84, 140, INK, 6)}${hell(linie("M-40,-46H40M-40,46H40", 4))}</g>`;
    A.arme = [{ zu: amStiel(-24), hand: "faust", haelt: true }, { zu: amStiel(20), hand: "faust", haelt: true }];
    if (ruht > 0) A.arme = [{ zu: amStiel(mische(-24, 0, ruht)), hand: "faust", haelt: true }, { von: { zu: amStiel(20) }, nach: {}, t: ruht, hand: ruht < 0.4 ? "faust" : "locker" }];
    A.ding = hammer;
    const amboss = d => vieleck([[KX - 74, KY + d], [KX + 74, KY + d], [KX + 88, KY + 24 + d], [KX - 88, KY + 24 + d]], WEISS, 6) + eck(KX - 50, KY + 24, 100, 40, WEISS, 5) + linie(`M${KX + 60},${KY + 44}H${X - 148}`, 8), druck = Math.max(Math.exp(-Math.abs(f - T1 - 1) / 3) * (f >= T1), Math.exp(-Math.abs(f - T2 - 1) / 3) * (f >= T2)) * 9;
    const stoss = [T1, T2].map(q => f >= q && f < q + 7 ? funken(KX, KY + 6, 92 + (f - q) * 5, 134 + (f - q) * 9, 0.54, 0.96, 7, 8) : "").join("");
    // Glocke und Schnur
    const an = f >= ZUG + 5, t = f - ZUG - 5, schw = an ? 24 * Math.sin(t * 0.62) * Math.exp(-t / 26) : 0, zieht = weg(f, ZUG - 3, 8) - weg(f, ZUG + 14, 14) + 0.7 * (weg(f, ZUG + 30, 8) - weg(f, ZUG + 40, 10));
    const griff = [1300 + 2 * Math.sin(f * 0.07), 590 + 46 * zieht], hebel = [X + 128, OBEN - 78 + 14 * zieht];
    const glocke = linie(`M${X},${OBEN - 50}V${OBEN - 170}M${X},${OBEN - 158}H${X + 60}`, 9) + linie(`M${X + 40},${OBEN - 158}L${hebel.map(r1)}`, 7) + `<g transform="translate(${X} ${OBEN - 168}) rotate(${r1(schw)})"><path d="M-14,4H14V18C52,24 54,66 72,104H-72C-54,66 -52,24 -14,18Z" fill="${an ? GRUEN : WEISS}"${st(6)}/>${linie("M-66,88H66", 4)}<circle cx="${r1(-schw * 0.9)}" cy="112" r="14" fill="${WEISS}"${st(5)}/></g>`;
    const schnur = seil(hebel, griff, 0, 5) + eck(griff[0] - 9, griff[1] - 4, 18, 44, WEISS, 5), klang = an ? [0, 1, 2].map(i => { const v = ((t - i * 5) % 20) / 20; return t > i * 5 && t < 46 ? [-1, 1].map(s => linie(`M${r1(X + s * (104 + i * 34))},${OBEN - 130 - i * 10}Q${r1(X + s * (124 + i * 40))},${OBEN - 104} ${r1(X + s * (104 + i * 34))},${OBEN - 78 + i * 10}`, 8)).join("") : ""; }).join("") : "";
    const fass = weg(f, 176, 16), C = spiel(f, { x: 1440, y: F - 6, g: 4.6, blick: 290, wer: "afro", ...MIENE.ruhig, saat: 4 }, [[T1 + 2, 8, { seh: [-0.3, -0.7], brauen: "hoch", kopf: { neig: -10 } }], [98, 8, { ...MIENE.ruhig, seh: [0, 0], kopf: { neig: 0 } }], [T2 + 2, 8, { seh: [-0.3, -0.7], brauen: "hoch", kopf: { neig: -10 } }], [172, 8, { ...MIENE.ruhig, mund: "schief", seh: [0, 0], kopf: { neig: 0 } }], [ZUG + 4, 6, MIENE.froh]]);
    C.lehne = 7 * fass; if (fass > 0) C.arme = [{}, greif([griff[0] + 2, griff[1] + 20], fass, { hand: "faust", haelt: true })]; C.ding = schnur;
    return glocke + klang + eck(X - 30, py - 15, 60, 30, INK, 0) + eck(X - 24, py - 9, 48, 18, WEISS, 0) + amboss(druck) + stelle(C).svg + stelle(A).svg + stoss;
  });
})();

/* ---- 458 Triangel ---- */
const p44Triangel = (() => {
  const R = "url(#p44d-r)", F = 868, L = 124, PLING = 178;
  const podest = eck(700, 706, 520, 130, WEISS, 6) + `<rect x="706" y="800" width="508" height="32" fill="${R}"/>` + vieleck([[700, 706], [1220, 706], [1186, 672], [734, 672]], WEISS, 6);
  return effekt(258, blatt0("p44d-r", buehnenboden(R) + podest), f => {
    const laut = f < L, t = laut ? f : L, schlag = q => Math.pow(Math.abs(Math.sin(Math.PI * (t / 20 + q))), 0.7), bebt = laut ? 5 * Math.sin(f * 2.2) : 0, ruhig = weg(f, L, 10), klang = f >= PLING;
    // Pauke links
    const mi = laut ? "froh" : klang ? "zu" : f < L + 16 ? "staunt" : "rechts";
    const spieler = (x, wer, seite, q) => ({ x, y: F - 14, g: 4.45, blick: 0, wer, ...miene(f, [[0, "froh"], [L, "staunt"], [L + 18, "ruhig", { seh: [seite * 0.8, -0.2] }], [PLING, "ruhig", { augen: "zu" }]]), huefte: [0, laut ? 2.2 * (1 - schlag(q)) : 0], lid: laut ? 0 : MENSCH.lid(f, x) });
    const A = spieler(440, "vollbart", 1, 0), hl = laut ? 1 - schlag(0) : 0.25, hr = laut ? 1 - schlag(0.5) : 0.25;
    const pauke = `<g transform="translate(440 ${r1(752 + bebt * 0.5)})">${linie("M-120,60L-146,148M120,60L146,148", 10)}<path d="M-168,-30V40C-168,130 168,130 168,40V-30Z" fill="${INK}"${st(6)}/><ellipse cx="0" cy="-30" rx="168" ry="38" fill="${WEISS}"${st(6)}/>${hell(linie("M-140,14V46M-70,30V66M0,36V72M70,30V66M140,14V46", 6))}</g>`;
    // Schlegel: die Faust hält das Ende, der Kopf trifft das Fell
    A.arme = [hl, hr].map(h => ({ winkel: [mische(62, 60, h), mische(-70, 86, h)], hand: "faust", haelt: true, lage: "vorn" }));
    const schlegel = (h, i) => { const s = i ? -1 : 1, w = mische(16, -64, i ? hr : hl) * Math.PI / 180, e = [s * Math.cos(w), Math.sin(w)], z = [h[0] + e[0] * 92, h[1] + e[1] * 92]; return linie(`M${r1(h[0] - e[0] * 26)},${r1(h[1] - e[1] * 26)}L${r1(z[0])},${r1(z[1])}`, 9, ' stroke-linecap="round"') + kreis(z[0], z[1], 17, WEISS, 5); };
    // Becken rechts: die Hände halten sie außen am Griff
    const zus = laut ? Math.pow(Math.abs(Math.cos(Math.PI * t / 20)), 0.6) : 0.55, B = spieler(1490, "afro", -1, 0.5), ab = mische(20, 92, zus), by = 652;
    const becken = s => `<g transform="translate(${r1(1490 + s * ab)} ${by}) rotate(${r1(s * 8)})"><ellipse cx="${-s * 14}" cy="0" rx="22" ry="100" fill="${WEISS}"${st(6)}/><ellipse cx="${-s * 10}" cy="0" rx="12" ry="62" fill="none"${st(3)}/></g>`;
    B.arme = [-1, 1].map(s => ({ zu: [1490 + s * (ab + 32), by + 4], hand: "faust", ellbogen: -s })); B.ding = becken(-1) + becken(1);
    // Triangel in der Mitte, erhöht
    const hol = weg(f, 146, 14), stoss = weg(f, PLING - 8, 8), D = { x: 960, y: 690, g: 4.3, blick: 0, wer: "dutt", ...miene(f, [[0, "ernst", { brauen: undefined, seh: [f % 60 < 30 ? -0.8 : 0.8, 0] }], [L, "ruhig"], [148, "ernst", { brauen: undefined, seh: [-0.7, 0.5] }], [PLING, "froh"]]), lid: MENSCH.lid(f, 5) };
    // links hängt die Triangel am Band in der erhobenen Faust, rechts kommt der Stab vor dem Körper herüber
    const HX = 812, HY = 396, holt = [1040, 520], trifft = [974, 512], sr = punkt(holt, trifft, stoss - 0.7 * weg(f, PLING + 3, 12)), schw = klang ? 5 * Math.sin((f - PLING) * 0.9) * Math.exp(-(f - PLING) / 22) : laut ? 2 * Math.sin(f * 0.3) : 0;
    const zurRuhe = mische(70, mische(196, 176, stoss), hol) * Math.PI / 180, stab = h => linie(`M${r1(h[0] - 18 * Math.cos(zurRuhe))},${r1(h[1] - 18 * Math.sin(zurRuhe))}L${r1(h[0] + 104 * Math.cos(zurRuhe))},${r1(h[1] + 104 * Math.sin(zurRuhe))}`, 8, ' stroke-linecap="round"');
    const tri = `<g transform="translate(${HX} ${HY + 8}) rotate(${r1(schw)})">${linie("M0,0V34", 4)}<path d="M-66,150L0,34L66,150H-34" fill="none"${st(klang ? 19 : 13, ' stroke-linecap="round"')}/>${klang ? `<path d="M-66,150L0,34L66,150H-34" fill="none" stroke="${GRUEN}" stroke-width="10" stroke-linecap="round"/>` : `<path d="M-66,150L0,34L66,150H-34" fill="none" stroke="${WEISS}" stroke-width="4" stroke-linecap="round"/>`}</g>`;
    // Lärm: Zacken um Pauke und Becken; Klang: ein ruhiger Ring
    const zacken = (x, y, r0, q) => { const k = Math.floor(f / 3), n = 15; return vieleck(Array.from({ length: n * 2 }, (_, i) => { const w = PI2 * i / (2 * n), r = i % 2 ? r0 : r0 + 56 + 60 * zufall(k * 31 + i + q); return [x + r * 1.08 * Math.cos(w), y + r * 0.92 * Math.sin(w)]; }), "none", 7); };
    const laerm = laut && f > 6 ? zacken(440, 560, 268, 1) + zacken(1490, 560, 268, 7) : "";
    const ring = klang ? [0, 1, 2].map(i => { const u = anteil(f, PLING + i * 9, 40); return u > 0 && (u < 1 || i === 9) ? `<ellipse cx="${HX}" cy="${HY + 120}" rx="${r1(90 + 560 * u)}" ry="${r1(90 + 330 * u)}" fill="none"${st(5 * (1 - u) + 2)}/>` : ""; }).join("") : "";
    const stern = klang ? funken(HX, HY + 120, 108, f > PLING + 8 ? 140 : 164, 0, 1, 10, 6) : "";
    D.arme = [{ zu: [HX, HY], hand: "faust", haelt: true, ellbogen: -1 }, { ...greif(sr, hol, { hand: "faust", lage: "vorn", ellbogen: -1 }), hand: "faust", haelt: true }];
    return laerm + ring + stern + mit(D, h => tri + stab(h[1])).svg + mit(A, h => pauke + h.map(schlegel).join("")).svg + stelle(B).svg + portal(R);
  });
})();

Object.assign(EFFEKTE, { p44Mikrofon, p44Enthuellung, p44Vorhang, p44Triangel, p44Zaubertrick, p44Reihe, p44Seiltanz, p44Lukas, p44Riesenrad, p44RadZuZweit, p44Karussell });
}
