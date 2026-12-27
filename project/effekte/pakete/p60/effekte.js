/* Metaphern, Paket 60: Fluchtpunkt und tiefe Räume (569 bis 580). Aufbau: EFFEKTE.md, Bauweise */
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
const hueften = (x, y, g) => [[-16.5, 1], [16.5, -1]].map(([d, e]) => ({ zu: [x + d * g, y - 36 * g], ellbogen: e, hand: "faust" }));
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

/* Platte statt Horizontlinie: hinten y0, vorn y1, darunter die Kante */
const steg = (x0, x1, y0, y1, rand = 60, d = 22, w = 5) => vieleck([[x0 - rand, y1], [x1 + rand, y1], [x1 + rand, y1 + d], [x0 - rand, y1 + d]], WEISS, w) + vieleck([[x0, y0], [x1, y0], [x1 + rand, y1], [x0 - rand, y1]], WEISS, w);
/* Figur mit einem Ding, dessen Ort aus den Händen folgt: ding(haende, stand) */
const mit = (p, ding, wo = "ding") => stelle({ ...p, [wo]: ding(stelle({ ...p, ding: "@@" }).haende) });
/* Hand im Körpermaß: seit nach rechts (von vorn gesehen), vor, hoch; stimmt bei jeder Blickrichtung */
const koerperpunkt = (p, seit, vor, hoch) => { const a = p.blick * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [p.x + (seit * c + vor * s) * p.g, p.y + (0.18 * (vor * c - seit * s) - hoch) * p.g]; };
/* Miene mit der Zeit: [[ab, Miene, mehr], …] */
const miene = (f, l) => { let r = l[0]; for (const q of l) if (f >= q[0]) r = q; return { ...MIENE[r[1]], seh: undefined, ...(r[2] || {}) }; };
const G = 4.4;

/* Arm von der Ruhe zu einem Punkt: u 0 hängt, 1 liegt an; mehr: hand, ellbogen, lage, haelt */
const greif = (q, u = 1, mehr = {}, von = {}) => u <= 0 ? { ...von } : u >= 1 ? { zu: q, ...mehr } : { von, nach: { zu: q, ...mehr }, t: u, hand: mehr.hand, lage: mehr.lage, haelt: mehr.haelt };

/* ---- Raum mit einem Fluchtpunkt ------------------------------------------
   Welt: x nach rechts, y nach unten (Boden 0, oben negativ), z in die Tiefe. Eine Figur ist rund 97 Einheiten hoch, ihre Größe g folgt aus der
   Entfernung. kamera({ x, y, z, F, vx, vy }) sieht in Richtung z; der Fluchtpunkt liegt im Bild bei (vx, vy). */
const kamera = ({ x = 0, y = -80, z = 0, F = 900, vx = 960, vy = 430, nah = 24 } = {}) => {
  const p = q => { const d = Math.max(q[2] - z, 0.5); return [vx + F * (q[0] - x) / d, vy + F * (q[1] - y) / d]; };
  const schnitt = l => { const aus = []; l.forEach((a, i) => { const b = l[(i + 1) % l.length], u = a[2] - z - nah, v = b[2] - z - nah; if (u >= 0) aus.push(a); if (u * v < 0) { const t = u / (u - v); aus.push([0, 1, 2].map(k => mische(a[k], b[k], t))); } }); return aus; };
  const dick = (tief, w = 5) => klemm(w * Math.sqrt(300 / Math.max(tief - z, 20)), 1.6, 7);
  return { x, y, z, F, vx, vy, p, dick, g: tief => F / Math.max(tief - z, 0.5), vorn: tief => tief - z > nah,
    fl: (l, fill = WEISS, w = 5, mehr = "") => { const q = schnitt(l); if (q.length < 3) return ""; const t = q.reduce((s, a) => s + a[2], 0) / q.length; return `<polygon points="${ecken(q.map(p))}" fill="${fill}"${w ? st(r1(dick(t, w)), ' stroke-linejoin="round"').replace(' stroke-linejoin="miter"', "") : ""}${mehr}/>`; },
    li: (a, b, w = 4) => { let [c, d] = a[2] < b[2] ? [a, b] : [b, a]; if (d[2] - z <= nah) return ""; if (c[2] - z < nah) { const t = (z + nah - c[2]) / (d[2] - c[2]); c = [0, 1, 2].map(k => mische(c[k], d[k], t)); } return linie(`M${ecken([p(c)])}L${ecken([p(d)])}`, r1(dick((c[2] + d[2]) / 2, w))); } };
};
/* Rasterton: r ist der Halbmesser der Punkte, 0,8 hell bis 2 dunkel */
const ton = (id, r = 1.3, grund = WEISS) => `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${grund}"/><circle cx="3" cy="3" r="${r}"/></pattern>`;
/* Gang in die Tiefe oder aus ihr heraus: Jeder Fuß bleibt auf seinem Ort im Raum stehen, bis er wieder schwingt */
const tiefgang = (K, f, { ab, dauer, von, bis, x = 0, x2 = x, schritt = 22, blick, m = 1, eile = 1 }) => {
  const L = bis - von, N = Math.max(1, Math.round(Math.abs(L) / schritt)), u = klemm((f - ab) / dauer, 0, 1) * (N + 1), k = Math.min(Math.floor(u), N), r = MENSCH.weich(klemm((u - k - 0.08) / 0.84, 0, 1)), o = s => [mische(x, x2, s / N), 0, von + L * s / N];
  const mitte = o(Math.min(u, N)), g = K.g(mitte[2]) * m, [X, Y] = K.p(mitte), th = blick ?? (L > 0 ? 180 : 0), c = Math.cos(th * Math.PI / 180), geht = u > 0 && u < N + 1, an = Math.min(u, N + 1 - u, 1);
  const beine = [0, 1].map(i => { const s = i ? 1 : -1, schwingt = k % 2 === i && geht, st_ = schwingt ? mische(Math.max(k - 1, 0), Math.min(k + 1, N), r) : (k % 2 === i ? Math.max(k - 1, 0) : k), w = o(geht ? st_ : u <= 0 ? 0 : N), q = K.p([w[0] + s * c * 7.5 * m, 0, w[2]]); return { fuss: [q[0], q[1] - (schwingt ? 5.5 * eile * Math.sin(Math.PI * r) * g : 0)] }; });
  const P = { x: X, y: Y, g, blick: th, beine, huefte: [0, geht ? 2.4 + 1.6 * Math.cos(PI2 * (u - k)) : 0], lehne: 0 }, w = Math.cos(Math.PI * u) * an;
  /* Die Arme hängen neben dem Körper und schwingen in die Tiefe: Wer nach vorn schwingt, wird kürzer und hebt die Hand, der Ellbogen bleibt außen */
  P.arme = [0, 1].map(i => { const v = (i ? 1 : -1) * w, vor = Math.max(v, 0), zurueck = Math.max(-v, 0), q = [13 + 5 * vor * eile + 2 * zurueck, -10 - 4 * vor, 1 - 0.2 * vor * Math.min(eile, 1.4) - 0.04 * zurueck]; return { winkel: q, quer: q }; });
  /* Das Gewicht liegt über dem Fuß, der steht */
  P.x += (geht ? (k % 2 ? 1 : -1) * c * 1.3 * Math.sin(Math.PI * (u - k)) * an : 0) * g; P.kopf = { neig: geht ? (k % 2 ? -1 : 1) * 1.6 * Math.sin(Math.PI * (u - k)) * an : 0 };
  return { ...P, tief: mitte[2] };
};
/* Figur senkrecht von oben, Blick in Richtung w (Grad, 0 nach rechts), Schritt u: Füße, Arme, Schultern, Kopf mit Dutt */
const vonOben = (x, y, g, w, { u = 0, weit = 1, arme, strich = 4 } = {}) => {
  const s = Math.sin(u * PI2) * weit, glied = (p, d) => zug(p, d * g + 2 * strich, INK) + zug(p, d * g, WEISS), hand = i => arme && arme[i] ? arme[i] : [i ? -14 * s : 14 * s, i ? 21 : -21];
  const fuss = (v, q) => `<ellipse cx="${r1(v * g)}" cy="${r1(q * g)}" rx="${r1(10 * g)}" ry="${r1(6 * g)}" fill="${WEISS}"${st(strich)}/>`;
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${fuss(4 + 15 * s, 7)}${fuss(4 - 15 * s, -7)}${[0, 1].map(i => glied([[0, i ? 14 * g : -14 * g], [hand(i)[0] * 0.4 * g, (i ? 20 : -20) * g], [hand(i)[0] * g, hand(i)[1] * g]], 9)).join("")}<ellipse cx="0" cy="0" rx="${r1(13 * g)}" ry="${r1(18 * g)}" fill="${WEISS}"${st(strich)}/>${kreis(1.5 * g, 0, 14.5 * g, WEISS, strich)}${kreis(-9 * g, 0, 6.5 * g, INK, 0)}</g>`;
};

/* weicher offener Zug als dichte Punktfolge, für zug() */
const weichZug = (p, n = 8) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[Math.min(i + 2, p.length - 1)]; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } o.push(p[p.length - 1]); return o; };
/* ---- 569 Blick in den Brunnenschacht ------------------------------------- */
const p60brunnen = (() => {
  const id = "p60a", X = 960, Y = 500, RO = 1110, N = 8, TIEF = 4.6, rad = k => RO / mische(1, TIEF, k / N), SEIL = [0.12, -0.3];
  /* Halbmesser der Tiefe d (1 am Rand, TIEF am Grund) */
  const lage = d => [X + RO * SEIL[0] / d, Y + RO * SEIL[1] / d];
  const band = (k, fill) => { const a = rad(k), b = rad(k + 1); return `<path d="M${X - a},${Y}a${a},${a} 0 1 0 ${2 * a},0a${a},${a} 0 1 0 ${-2 * a},0ZM${X - b},${Y}a${b},${b} 0 1 1 ${2 * b},0a${b},${b} 0 1 1 ${-2 * b},0Z" fill="${fill}" fill-rule="evenodd"/>`; };
  const fugen = (k, w) => { let d = ""; for (let i = 0; i < 16; i++) { const a = PI2 * (i + (k % 2) / 2) / 16, c = Math.cos(a), s = Math.sin(a); d += `M${r1(X + rad(k) * c)},${r1(Y + rad(k) * s)}L${r1(X + rad(k + 1) * c)},${r1(Y + rad(k + 1) * s)}`; } return linie(d, w); };
  const eimer = (x, y, s, licht, hin) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 1000) / 1000}) rotate(${r1(hin)})">${kreis(0, 0, 60, WEISS, 6 / Math.sqrt(s))}${kreis(0, 0, 50, `url(#${id}2)`, 3.5 / Math.sqrt(s))}${licht ? kreis(0, 0, 31, GRUEN, 5 / Math.sqrt(s)) + kreis(0, 0, 13, WEISS, 3.5 / Math.sqrt(s)) : kreis(0, 0, 31, WEISS, 5 / Math.sqrt(s))}${linie("M-60,0Q0,-26 60,0", 11 / Math.sqrt(s))}</g>`;
  return {
    n: 234,
    baue(svg) { svg.innerHTML = `<defs>${ton(id + "1", 0.9)}${ton(id + "2", 1.4)}${ton(id + "3", 1.9)}</defs><rect width="${W}" height="${H}" fill="${WEISS}"/><g></g>`; this.g = svg.lastElementChild; },
    zeige(f) {
      const d = mische(1.5, 4.1, weg(f, 44, 92)), da = f >= 136, [ex, ey] = lage(d), pend = f > 30 && f < 150 ? 5 * Math.sin(f * 0.16) * Math.sin(Math.PI * klemm((f - 30) / 116, 0, 1)) : 0, licht = f >= 26;
      let s = "";
      for (let k = 0; k < N; k++) {
        const dk = mische(1, TIEF, (k + 0.5) / N), dunkel = k < 1 ? 0 : k < 3 ? 1 : k < 5 ? 2 : 3, nah = licht && Math.abs(dk - d) < 0.85, halb = licht && Math.abs(dk - d) < 1.35, t = nah ? 0 : halb ? Math.min(dunkel, 1) : dunkel;
        s += band(k, t ? `url(#${id}${t})` : PAPIER) + fugen(k, mische(5, 2, k / N));
      }
      for (let k = 0; k <= N; k++) s += kreis(X, Y, rad(k), "none", mische(6, 2.6, k / N));
      const hell = d > TIEF - 1.35; s += kreis(X, Y, rad(N), hell ? PAPIER : `url(#${id}${3})`, 4);
      // Pfütze und Steine am Grund
      s += `<ellipse cx="${X + 120}" cy="${Y + 118}" rx="52" ry="24" fill="${WEISS}"${st(3)}/>` + linie(`M${X + 94},${Y + 114}h34M${X + 116},${Y + 124}h30`, 2.5) + kreis(X - 150, Y + 84, 15, WEISS, 3) + kreis(X - 122, Y + 108, 11, WEISS, 3);
      // die Figur am Grund: winkt, folgt dem Licht mit dem Blick, nimmt den Eimer
      const fx = X - 46, fy = Y + 96, g = 2.2, w = 13 * Math.sin(f * 0.34), ziel = [lage(4.1)[0] - 4, lage(4.1)[1] + 12], P = spiel(f, { wer: "dutt", x: fx, y: fy, g, blick: 0, saat: 3, ...MIENE.sorge, seh: [0.3, -0.9], kopf: { neig: -2 }, arme: [{ winkel: [140 + w, 14], hand: "offen" }, { winkel: [140 - w, 14], hand: "offen" }] },
        [[44, 9, { ...MIENE.staunt, seh: [0.5, -0.9], arme: [{ winkel: [118, 20], hand: "offen" }, { winkel: [118, 20], hand: "offen" }] }], [112, 20, { arme: [{ winkel: [20, 30] }, { zu: [ziel[0] - 2, ziel[1] + 4], hand: "offen" }], ...MIENE.froh, augen: "punkt", seh: [0.8, -0.7] }], [150, 12, { seh: [0, -0.9], arme: [{ winkel: [146, 14], hand: "offen" }, { zu: ziel, hand: "faust" }] }], [168, 8, { augen: "froh" }]]);
      if (f < 44) P.arme = [{ winkel: [140 + w, 14], hand: "offen" }, { winkel: [140 - w, 14], hand: "offen" }];
      if (f > 162) P.arme[0] = { winkel: [146 + w * MENSCH.weich(anteil(f, 162, 8)), 14], hand: "offen" };
      const fig = stelle({ ...P, strich: 3.6 }).svg;
      const [sx, sy] = lage(1.03), se = linie(`M${r1(sx)},${r1(sy)}L${r1(ex + pend * 0.6)},${r1(ey)}`, 5), schein = licht && !da ? funken(ex + pend, ey, 74 / d * 2.05, 108 / d * 2.05, 0, 1, 12, r1(5 / Math.sqrt(d / 1.6))) : "";
      const ei = eimer(ex + pend, ey, 1.95 / d, licht, 3 * pend);
      s += fig + se + ei + schein + (da ? funken(ex, ey, 32, 46, 0, 1, 10, 3) : "");
      // oben am Rand hält jemand das Seil
      const zieh_ = f >= 44 && f < 136 ? (f * 0.09) % 1 : 0, hy = sy + 14 + 26 * (zieh_ < 0.75 ? zieh_ / 0.75 : 1 - (zieh_ - 0.75) / 0.25), h = handZeichnen({ haltung: "griff", ansicht: "ruecken", an: "griff", x: mische(sx, X, 0.02), y: hy, g: 0.44, dreh: 200, arm: 900, strich: 6, vor: [0, 1, 2, 3, "daumen"] });
      s += h.ganz + linie(`M${r1(sx + 6)},${r1(hy - 60)}L${r1(sx)},${r1(hy + 60)}`, 6) + h.vorn;
      this.g.innerHTML = s;
    }
  };
})();

/* ---- 570 Regalschlucht --------------------------------------------------- */
const p60regal = (() => {
  const id = "p60b", B = 150, FACH = 62, REIHEN = 6, FERN = 2900, ZIEL = 1500, SCHR = 130;
  /* Bücher eines Fachs: Lage und Höhe der Rücken, je Wand, Reihe und Schrank fest */
  const buecher = (seite, r, k) => { const l = []; let z = 5, i = 0; while (z < SCHR - 12) { const q = zufall(seite * 977 + r * 131 + k * 37 + i * 7), b = 9 + 13 * q, luecke = zufall(seite * 77 + r * 31 + k * 17 + i * 3) > 0.9 ? 12 : 0; if (z + b > SCHR - 5) break; l.push([z, b, FACH - 14 - 16 * zufall(i * 5 + r + k * 11), i++]); z += b + luecke; } return l; };
  return {
    n: 222,
    baue(svg) { svg.innerHTML = `<defs>${ton(id + "1", 0.8)}${ton(id + "2", 1.3)}${ton(id + "3", 1.9)}</defs><rect width="${W}" height="${H}" fill="${WEISS}"/><g></g>`; this.g = svg.lastElementChild; },
    zeige(f) {
      /* Fahrt der Leiter: Anstoß, Schuss in die Tiefe, bremst; die Kamera folgt später */
      const u = anteil(f, 30, 76), zF = 330 + (ZIEL - 330) * (u < 0.2 ? 0.9 * u * u / 0.4 * 1.0 : 0), s01 = t => { const a = 0.22, b = 0.72; const v = 1 / (1 - a / 2 - (1 - b) / 2); return t < a ? v * t * t / (2 * a) : t < b ? v * (t - a / 2) : 1 - v * (1 - t) * (1 - t) / (2 * (1 - b)); };
      const L = 330 + (ZIEL - 330) * s01(u), tempo = u > 0 && u < 1 ? Math.min(u / 0.22, (1 - u) / 0.28, 1) : 0, cam = (ZIEL - 330) * weg(f, 74, 62), K = kamera({ y: -205, z: cam, F: 900, vy: 400, x: 0 });
      let s = "";
      // Boden mit Dielen, hinten ein heller Spalt
      s += K.fl([[-B, 0, cam], [B, 0, cam], [B, 0, FERN + cam], [-B, 0, FERN + cam]], WEISS, 0);
      for (let i = -2; i <= 2; i++) s += K.li([i * 50, 0, cam], [i * 50, 0, cam + FERN], 3);
      const e0 = K.p([-B, 0, cam + FERN]), e1 = K.p([B, -FACH * REIHEN - 60, cam + FERN]);
      s += `<rect x="${r1(e0[0])}" y="${r1(e1[1])}" width="${r1(e1[0] - e0[0])}" height="${r1(e0[1] - e1[1])}" fill="${PAPIER}"/>`;
      const k0 = Math.floor((cam + 24) / SCHR), k1 = k0 + 20, GR = [Math.floor(ZIEL / SCHR), 2];
      let gruen = "", offenB = "";
      for (let k = k1; k >= k0; k--) for (const seite of [-1, 1]) {
        const x = seite * B, z = k * SCHR, tief = z - cam, t = tief < 500 ? 0 : tief < 1000 ? 1 : 2, fuell = t ? `url(#${id}${t})` : WEISS;
        s += K.fl([[x, 0, z], [x, 0, z + SCHR], [x, -FACH * REIHEN - 24, z + SCHR], [x, -FACH * REIHEN - 24, z]], `url(#${id}${tief < 760 ? 3 : 2})`, tief < 1300 ? 5 : 0);
        for (let r = 0; r < REIHEN; r++) {
          const y = -12 - r * FACH;
          if (tief >= 760) { s += K.fl([[x, y, z], [x, y, z + SCHR], [x, y - 40, z + SCHR], [x, y - 40, z]], `url(#${id}1)`, 0); if (tief < 1600) s += [0.3, 0.62].map(q => K.li([x, y, z + SCHR * q], [x, y - 40, z + SCHR * q], 2.2)).join(""); }
          else {
            let d = "";
            for (const [a, b, h, i] of buecher(seite, r, k)) {
              const za = z + a, zb = za + b; if (za - cam < 26) continue;
              const ist = seite === 1 && k === GR[0] && r === GR[1] && i === 2, raus = ist ? 46 * weg(f, 158, 16) : 0;
              if (ist) { const xx = x - raus; if (raus > 0.5) offenB += K.fl([[x, y - h, za], [x, y - h, zb], [xx, y - h, zb], [xx, y - h, za]], WEISS, 5) + K.fl([[x, y, za], [xx, y, za], [xx, y - h, za], [x, y - h, za]], GRUEN, 6); offenB += K.fl([[xx, y, za], [xx, y, zb], [xx, y - h, zb], [xx, y - h, za]], GRUEN, 6); gruen = K.p([xx, y - h / 2, (za + zb) / 2]); this.ort = [x - raus, y - h / 2, za]; }
              else { const q = [[x, y, za], [x, y, zb], [x, y - h, zb], [x, y - h, za]].map(K.p); d += "M" + ecken(q).replace(/ /g, "L") + "Z"; if (tief < 700 && i % 3 === 1) { const e = [K.p([x, y - h * 0.72, za]), K.p([x, y - h * 0.72, zb])]; d += "M" + ecken(e).replace(/ /g, "L"); } }
            }
            s += `<path d="${d}" fill="${fuell}"${st(r1(K.dick(z + 60, 3.4)))}/>`;
          }
          s += K.fl([[x, y, z], [x, y, z + SCHR], [x, y + 9, z + SCHR], [x, y + 9, z]], WEISS, tief < 1300 ? 4 : 0);
        }
        s += K.fl([[x, 0, z], [x, 0, z + 9], [x, -FACH * REIHEN - 24, z + 9], [x, -FACH * REIHEN - 24, z]], WEISS, tief < 1700 ? 5 : 0);
      }
      for (const seite of [-1, 1]) s += K.fl([[seite * B, -FACH * REIHEN - 24, cam], [seite * B, -FACH * REIHEN - 24, k1 * SCHR], [seite * (B + 26), -FACH * REIHEN - 40, k1 * SCHR], [seite * (B + 26), -FACH * REIHEN - 40, cam]], WEISS, 5);
      // Laufschiene der Leiter an der rechten Wand
      s += K.li([B - 6, -300, cam], [B - 6, -300, k1 * SCHR], 12) + offenB;
      // Leiter lehnt an der Schiene, unten auf Rollen; Sprossen in die Tiefe
      const LB = 30, FX = B - 66, schwing = tempo > 0 ? 0 : 0, holm = (z, v) => [mische(FX, B - 8, v), mische(-6, -318, v), z], li = (a, b, w) => { const m = K.dick((a[2] + b[2]) / 2, 6), c = [K.p(a), K.p(b)]; return zug(c, w * K.g((a[2] + b[2]) / 2) + 2 * m, INK) + zug(c, w * K.g((a[2] + b[2]) / 2), WEISS); };
      const g = K.g(L + LB / 2), hintenL = li(holm(L + LB, 0), holm(L + LB, 1), 5) + Array.from({ length: 13 }, (_, i) => li(holm(L, (i + 1) / 13.5), holm(L + LB, (i + 1) / 13.5), 3.4)).join(""), vornL = li(holm(L, 0), holm(L, 1), 5) + li(holm(L, 1), holm(L + LB, 1), 5);
      const rolle = z => { const [a, b] = K.p([FX - 1, -5, z]), r = 6.5 * K.g(z); return kreis(a, b, r, WEISS, K.dick(z, 6)) + kreis(a, b, r * 0.3, INK, 0); };
      // die Figur auf der Leiter: lehnt sich in die Fahrt zurück, bremst, greift zum grünen Rücken
      const P3 = (v, dz) => K.p(holm(L + dz, v)), stufe = 4 / 13.5, [hx, hy] = P3(stufe, LB * 0.4), kipp = 15 * tempo * (u < 0.7 ? 1 : 0.4) + (f >= 106 ? 9 * Math.sin((f - 106) * 0.5) * Math.exp(-(f - 106) / 8) : 0), an = MENSCH.weich(anteil(f, 134, 14)), zieht = weg(f, 158, 16);
      const fuss = i => i ? P3(stufe, LB * 0.75) : P3(3 / 13.5, LB * 0.25), HOLM = [P3(stufe + 0.19, 2), P3(stufe + 0.23, LB)], wackel = 4 * Math.sin(f * 0.7) * tempo;
      const X = hx - 13 * g, Y = hy + 0.5 * g, fern = f < 30 ? 1 : 0, ab_ = tempo > 0.05;
      const P = { wer: "locken-kurz", g, x: X, y: Y, blick: 90, ...(f < 30 ? MIENE.ruhig : f < 104 ? { ...MIENE.froh, augen: "punkt" } : f < 134 ? MIENE.staunt : MIENE.froh), lid: MENSCH.lid(f, 4), lehne: -kipp, kopf: { neig: -kipp * 0.3 }, huefte: [-0.16 * kipp, 0.12 * kipp],
        beine: [{ fuss: fuss(0) }, { fuss: fuss(1) }], arme: [{ zu: HOLM[0], hand: "faust" }, { zu: HOLM[1], hand: "faust", lage: "hinten" }] };
      if (ab_) P.arme[0] = { von: { zu: HOLM[0], hand: "faust" }, nach: { winkel: [-96 + wackel, -8], hand: "offen" }, t: MENSCH.weich(klemm(Math.min((f - 36) / 9, (100 - f) / 9), 0, 1)), hand: "offen" };
      if (an > 0 && this.ort) { const o = K.p([this.ort[0] + 3, this.ort[1], this.ort[2] + 4]); P.arme[0] = { von: { zu: HOLM[0], hand: "faust" }, nach: { zu: o, hand: "faust" }, t: an, hand: an < 0.6 ? "offen" : "faust" }; P.lehne = 4 * an - 7 * zieht * (1 - 0.4 * anteil(f, 176, 10)); }
      s += rolle(L + LB) + hintenL + stelle({ ...P, strich: r1(klemm(K.dick(L, 6), 2, 6)) }).svg.replace(/^/, "") + vornL + rolle(L);
      // Fahrtstriche hinter der Leiter
      if (tempo > 0.3) { for (let i = 0; i < 5; i++) { const y = -60 - 48 * i, l = 60 + 60 * zufall(i + Math.floor(f / 3)), z = L - 26; if (z - l > cam + 26) s += K.li([FX - 30 + 7 * i, y, z - l], [FX - 30 + 7 * i, y, z], 5); } }
      if (f >= 98 && f < 112) { const [a, b] = K.p([FX, 0, L]); s += funken(a, b, 14 * g, 24 * g, 0.42, 0.62, 4, r1(K.dick(L, 6))); }
      if (gruen && f >= 174 && f < 190) s += funken(gruen[0], gruen[1], 62 + 2 * (f - 174), 92 + 2 * (f - 174), 0.3, 0.75, 6, 6);
      this.g.innerHTML = s;
    }
  };
})();

/* ---- 571 Flur mit hundert Türen ------------------------------------------ */
const p60tueren = (() => {
  const id = "p60c", B = 150, HOCH = 250, AB = 190, T0 = 250, NT = 7, TB = 74, TH = 150, ENDE = T0 + AB * NT - 40;
  const VON = 190, BIS = ENDE - 130;
  /* Arm aus der dunklen Tür, die Hand wie aus dem Grab: Zeigefinger krumm ausgestreckt, die übrigen Finger halb zur Kralle.
     r = 1 zeigt in die Tiefe, -1 zu uns zurück; der Rahmen verdeckt, was noch in der Tür steckt */
  const KRALLE = { f: [[10, 20, 14, 5], [44, 46, 30, 2], [56, 52, 34, -7], [46, 44, 30, -20]], d: [[46, 24], [24, 16], [4, 8]], h: [0, 0] }, KRAMPF = { f: [[24, 34, 26, 12], [30, 40, 30, 2], [34, 42, 32, -9], [36, 44, 34, -24]], d: [[54, 22], [30, 14], [8, 6]], h: [0, 0] };
  const arm = (K, x, seite, z, aus, r, f, i) => {
    if (aus <= 0 || !K.vorn(z - 60)) return "";
    const zuckt = Math.max(0, Math.sin(f * 0.21 + i * 2.1)) ** 6, wipp = 2.5 * Math.sin(f * 0.13 + i) - 3 * zuckt, sch = [x + seite * 40, -66, z], el = [x - seite * (4 + 22 * aus) + seite * 26 * (1 - aus), -58 + wipp * 0.4, z + 4 * r], ha = [x - seite * (mische(34, 52, (1 + r) / 2) * aus - 26 * (1 - aus)), mische(-104, -74, (1 + r) / 2) + wipp, z + r * 20 * aus];
    const g = K.g(z), w = K.dick(z, 5.5), P = [sch, el, ha].map(K.p), gh = 0.05 * g, [q1, q0] = [P[2], P[1]], dr = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]) * 180 / Math.PI + 90;
    /* Zeigt der Arm zurück, hebt er sich, und die Hand kippt am Gelenk zu uns herum */
    const H_ = handZeichnen({ x: q1[0], y: q1[1], g: gh, haltung: handMischen(KRALLE, KRAMPF, zuckt * (r > 0.9 ? 0.8 : 0.2)), ansicht: "ruecken", an: "gelenk", dreh: mische(dr - seite * 8, seite * 112, (1 - r) / 2), links: seite > 0, arm: 40, strich: r1(w) });
    const breit = 172 * gh, l = weichZug(P), n = `${id}a${Math.round(i * 10)}`, kante = K.p([x, 0, z - TB / 2])[0];
    /* Naht am Unterarm, nur wo man sie sieht */
    const m = punkt(q0, q1, 0.45), d = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]), lang = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]), nx = Math.cos(d), ny = Math.sin(d), S = (a, b) => `${r1(m[0] + nx * a * breit - ny * b * breit)},${r1(m[1] + ny * a * breit + nx * b * breit)}`;
    const naht = g > 1.6 && lang > breit * 1.3 && aus > 0.9 ? linie(`M${S(-0.45, -0.12)}L${S(0.45, 0.16)}` + [-0.28, 0.02, 0.32].map(a => `M${S(a - 0.05, -0.2 + a * 0.3)}L${S(a + 0.05, 0.24 + a * 0.3)}`).join(""), r1(w * 0.62)) : "";
    return `<clipPath id="${n}"><rect x="${r1(seite < 0 ? kante : -900)}" y="-400" width="${r1(seite < 0 ? 3000 : kante + 900)}" height="2200"/></clipPath><g clip-path="url(#${n})">${zug(l, r1(breit + 2 * w), INK).replace('linecap="round"', 'linecap="butt"')}${H_.ganz}${zug(r > 0.9 ? [...l, [q1[0] + (q1[0] - q0[0]) * 0.06, q1[1] + (q1[1] - q0[1]) * 0.06]] : l, r1(breit), WEISS).replace('linecap="round"', r > 0.9 ? 'linecap="butt"' : 'linecap="round"')}${naht}</g>`;
  };
  return {
    n: 260,
    baue(svg) { svg.innerHTML = `<defs>${ton(id + "1", 0.8)}${ton(id + "2", 1.4)}</defs><rect width="${W}" height="${H}" fill="${WEISS}"/><g></g>`; this.g = svg.lastElementChild; },
    zeige(f) {
      const G_ = { ab: 34, dauer: 130, von: VON, bis: BIS, schritt: 38, eile: 1.5 }, zf = VON + (BIS - VON) * klemm((f - 34) / 130, 0, 1), t_ = klemm((f - 38) / 134, 0, 1), cam = mische(-60, BIS - 300, t_ < 0.12 ? t_ * t_ / 0.2112 : t_ > 0.88 ? 1 - (1 - t_) * (1 - t_) / 0.2112 : (t_ - 0.06) / 0.88), K = kamera({ y: -118, z: cam, F: 900, vy: 400 });
      let s = "";
      s += K.fl([[-B, 0, cam], [B, 0, cam], [B, 0, ENDE], [-B, 0, ENDE]], PAPIER, 5) + K.fl([[-46, 0, cam], [46, 0, cam], [46, 0, ENDE], [-46, 0, ENDE]], WEISS, 4) + K.fl([[-B, -HOCH, cam], [B, -HOCH, cam], [B, -HOCH, ENDE], [-B, -HOCH, ENDE]], `url(#${id}1)`, 5);
      // Stirnwand mit der letzten Tür
      s += K.fl([[-B, 0, ENDE], [B, 0, ENDE], [B, -HOCH, ENDE], [-B, -HOCH, ENDE]], WEISS, 5) + K.fl([[-44, 0, ENDE], [44, 0, ENDE], [44, -TH - 6, ENDE], [-44, -TH - 6, ENDE]], WEISS, 5);
      const letzte = weg(f, 166, 12), LT = [[-37, 0, ENDE], [37, 0, ENDE], [37, -TH, ENDE], [-37, -TH, ENDE]];
      s += K.fl(LT, letzte > 0 ? INK : GRUEN, 5) + (letzte > 0 ? K.fl([[-37, 0, ENDE], [-37 + 74 * (1 - letzte) * 0.96 - 4, 0, ENDE - 62 * Math.sin(letzte * 1.45)], [-37 + 74 * (1 - letzte) * 0.96 - 4, -TH, ENDE - 62 * Math.sin(letzte * 1.45)], [-37, -TH, ENDE]], GRUEN, 5) : (() => { const [a, b] = K.p([28, -72, ENDE]); return kreis(a, b, 3.4 * K.g(ENDE), WEISS, K.dick(ENDE, 5)); })());
      let vorneArme = "";
      for (let i = NT - 1; i >= 0; i--) for (const seite of [-1, 1]) {
        const x = seite * B, z = T0 + i * AB + (seite > 0 ? 60 : 0) - 60; if (!K.vorn(z + TB)) continue;
        s += seite < 0 || true ? K.fl([[x, 0, z - AB + TB], [x, 0, z + TB], [x, -HOCH, z + TB], [x, -HOCH, z - AB + TB]], WEISS, 0) : "";
        const tief = z - cam, an = 34 + 130 * (z - VON - 60) / (BIS - VON), auf = i === 0 ? Math.max(weg(f, 10, 9), weg(f, an, 9)) : weg(f, an - 14, 9);
        s += K.fl([[x, 0, z - 7], [x, 0, z + TB + 7], [x, -TH - 8, z + TB + 7], [x, -TH - 8, z - 7]], WEISS, 5) + K.fl([[x, 0, z], [x, 0, z + TB], [x, -TH, z + TB], [x, -TH, z]], auf > 0 ? INK : PAPIER, 4.5);
        /* Die Tür schwingt in den Flur und bis an die Wand: Die Öffnung bleibt frei und schwarz */
        if (auf > 0) { const w = 2.82 * auf, xb = x - seite * TB * Math.sin(w), zb = z + TB * Math.cos(w); s += K.fl([[x, 0, z], [xb, 0, zb], [xb, -TH, zb], [x, -TH, z]], PAPIER, 4.5); }
        else { const [a, b] = K.p([x, -72, z + 12]); if (K.vorn(z)) s += kreis(a, b, 3.2 * K.g(z), WEISS, K.dick(z, 4)); }
        s += K.fl([[x, -TH - 30, z + 14], [x, -TH - 30, z + TB - 14], [x, -TH - 58, z + TB - 14], [x, -TH - 58, z + 14]], WEISS, 4);
        const aus = (i === 0 ? Math.max(weg(f, 16, 9), 0) : weg(f, an - 7, 9)), r = mische(1, -1, weg(f, 206 + (NT - i) * 1.6, 9)), a = arm(K, x, seite, z + TB / 2, aus * (1 - 0.35 * Math.sin(Math.PI * weg(f, 206 + (NT - i) * 1.6, 9))), r, f, i + (seite > 0 ? 0.6 : 0));
        if (z > zf + 20) s += a; else vorneArme += a;
      }
      for (const seite of [-1, 1]) s += K.li([seite * B, 0, cam], [seite * B, 0, ENDE], 5) + K.li([seite * B, -HOCH, cam], [seite * B, -HOCH, ENDE], 5);
      // Lampen an der Decke
      for (let i = NT; i >= 0; i--) { const z = T0 + i * AB - 80; if (K.vorn(z)) s += K.fl([[-30, -HOCH, z], [30, -HOCH, z], [30, -HOCH, z + 60], [-30, -HOCH, z + 60]], WEISS, 4); }
      // der letzte Arm langt über dem Kopf aus dem Dunkel und weist nach unten, zu uns zurück
      const la = weg(f, 176, 10); if (la > 0) { const g = K.g(ENDE - 30), q = K.p([13, mische(-196, -147, la) + 1.6 * Math.sin(f * 0.17), ENDE]), a = K.p([-37, -TH, ENDE]), b = K.p([37, 0, ENDE]); s += `<clipPath id="${id}la"><path d="M${r1(a[0])},${r1(a[1])}H${r1(b[0])}V${r1(b[1])}H${r1(a[0])}Z"/></clipPath><g clip-path="url(#${id}la)">${handZeichnen({ x: q[0], y: q[1], g: 0.06 * g, haltung: KRALLE, ansicht: "ruecken", an: "gelenk", dreh: 197, links: true, arm: 1400, strich: r1(K.dick(ENDE, 6)) }).ganz}</g>`; }
      // die Figur
      let P;
      if (f < 34) { const q = tiefgang(K, 0, { ...G_, ab: 1 }); P = spiel(f, { ...q, beine: undefined, wer: "pferdeschwanz", blick: 180, ...MIENE.ruhig, arme: HAENGT }, [[4, 8, { blick: 150 }], [20, 8, { blick: 180 }]]); }
      else if (f < 165) P = { ...tiefgang(K, f, G_), wer: "pferdeschwanz", ...MIENE.ruhig, seh: [0, 0] };
      else { const q = tiefgang(K, 300, G_); P = spiel(f, { ...q, beine: undefined, wer: "pferdeschwanz", ...MIENE.ruhig, arme: HAENGT }, [[175, 8, { kopf: { neig: -5 }, arme: [{ winkel: [26, 30], hand: "offen" }, { winkel: [26, 30], hand: "offen" }] }], [190, 8, { arme: HAENGT }], [198, 14, { blick: 0, ...MIENE.staunt, kopf: { neig: 0 } }], [220, 10, { arme: ZUCKT, ...MIENE.ratlos }]]); P = { ...P, x: q.x, y: q.y, g: q.g }; if (f < 198) P.beine = q.beine; }
      s += stelle({ ...P, strich: r1(klemm(K.dick(zf, 6), 2.4, 6)) }).svg + vorneArme;
      this.g.innerHTML = s;
    }
  };
})();

/* ---- 572 Von innen im Briefkasten ---------------------------------------- */
const p60kasten = (() => {
  const id = "p60d", SX = 620, SB = 680, SY = 250, SH = 150;
  /* Brief als Rechteck im Raum: Ort, Größe, Drehung in der Ebene, Kippung */
  const brief = (x, y, g, w, kipp, w0, siegel) => { const c = Math.cos(w * Math.PI / 180), n = Math.sin(w * Math.PI / 180), k = Math.cos(kipp), q = (a, b) => [x + g * (a * c - b * k * n), y + g * (a * n + b * k * c)], lw = klemm(6 * Math.sqrt(g), 2.5, 7); return vieleck([q(-150, -98), q(150, -98), q(150, 98), q(-150, 98)], WEISS, lw) + linie(`M${ecken([q(-150, -98)])}L${ecken([q(0, 22)])}L${ecken([q(150, -98)])}`, lw * 0.75) + (siegel ? vieleck([q(-26, -2), q(26, -2), q(26, 50), q(-26, 50)], siegel, lw * 0.75) : ""); };
  const POST = [[22, 760, 820, 0.95, -14], [40, 1180, 850, 1.0, 12], [58, 420, 860, 0.98, 20], [72, 1500, 850, 1.02, -22]];
  return {
    n: 234,
    baue(svg) {
      let s = `<defs>${ton(id + "1", 1.0)}${ton(id + "2", 1.5)}${ton(id + "3", 2.0)}</defs><rect width="${W}" height="${H}" fill="url(#${id}2)"/>`;
      // Innenraum des Kastens: Vorderwand mit Schlitz, vier Wände laufen auf uns zu
      const V = [[430, 130], [1490, 130], [1490, 700], [430, 700]], N = [[-260, -330], [2180, -330], [2180, 1290], [-260, 1290]];
      s += vieleck([N[0], N[1], V[1], V[0]], `url(#${id}3)`, 6) + vieleck([N[1], N[2], V[2], V[1]], `url(#${id}2)`, 6) + vieleck([N[0], N[3], V[3], V[0]], `url(#${id}2)`, 6) + vieleck([N[3], N[2], V[2], V[3]], `url(#${id}1)`, 6) + vieleck(V, `url(#${id}3)`, 6);
      // Falz und Nieten, in der Flucht
      for (const t of [0.3, 0.62]) s += linie("M" + ecken([0, 1, 2, 3].map(i => punkt(V[i], N[i], t))).replace(/ /g, "L") + "Z", mische(3, 5, t));
      for (const [x, y] of [[470, 168], [1450, 168], [470, 662], [1450, 662]]) s += kreis(x, y, 9, WEISS, 4);
      svg.innerHTML = s + "<g></g>"; this.g = svg.lastElementChild;
    },
    zeige(f) {
      const einwurf = POST.reduce((q, [a]) => Math.max(q, Math.min(weg(f, a - 8, 6), 1 - weg(f, a + 6, 8))), 0), auge = Math.min(weg(f, 104, 10), 1), auf = Math.max(0.34, einwurf * 0.9, auge), yy = SY + SH * (1 - auf);
      let s = "";
      // Schlitz: draußen ist es hell, die Klappe hängt oben und schwingt zu uns
      const hell = `<clipPath id="${id}c"><rect x="${SX}" y="${SY}" width="${SB}" height="${SH}"/></clipPath>`;
      s += `<rect x="${SX - 26}" y="${SY - 26}" width="${SB + 52}" height="${SH + 52}" fill="${WEISS}"${st(6)}/><rect x="${SX}" y="${SY}" width="${SB}" height="${SH}" fill="${PAPIER}"${st(5)}/>` + hell;
      // das Auge
      if (f >= 100) {
        const hx = 960 + 30 * Math.sin(anteil(f, 122, 60) * PI2), hy = mische(620, 344, weg(f, 104, 14)), blickt = f < 176 ? 1.0 * Math.sin(PI2 * anteil(f, 124, 48)) : 0, unten = f < 176 ? 0.25 : 0.9 * weg(f, 176, 8), zu = [[118, 5], [172, 5], [206, 5]].some(([a, n]) => f >= a && f < a + n), gr = f >= 178 ? 1.16 : 1, froh = f >= 204;
        s += `<g clip-path="url(#${id}c)">${kreis(hx, hy, 330, WEISS, 7)}`;
        const ax = hx + 40 * blickt, ay = SY + SH / 2 + 4;
        s += zu ? linie(`M${ax - 62},${ay}Q${ax},${ay + 26} ${ax + 62},${ay}`, 13) : froh ? linie(`M${ax - 62},${ay + 22}Q${ax},${ay - 44} ${ax + 62},${ay + 22}`, 15) : kreis(ax, ay, 62 * gr, WEISS, 7) + kreis(ax + 27 * blickt, ay + 22 * unten, 31 * gr, INK, 0) + kreis(ax + 27 * blickt + 11, ay + 22 * unten - 12, 8, WEISS, 0);
        s += "</g>" + `<rect x="${SX}" y="${SY}" width="${SB}" height="${SH}" fill="none"${st(5)}/>`;
      }
      // Lichtbahn vom Schlitz auf den Boden, hart begrenzt
      const kl = 128 * (1 - auf) + 6; s += vieleck([[SX, SY - 4], [SX + SB, SY - 4], [SX + SB + 26 * auf, SY + kl], [SX - 26 * auf, SY + kl]], WEISS, 6) + linie(`M${SX + 8},${SY - 4}h${SB - 16}`, 10);
      // Post am Boden, dann die fallenden Briefe
      const liegt = [brief(610, 905, 1.0, 8, 0.75), brief(1330, 915, 1.05, -9, 0.7)]; s += liegt.join("");
      for (const [a, x, y, g, w] of POST) {
        const t = (f - a) / 24; if (t < 0) continue;
        const u = Math.min(t, 1), gg = mische(0.4, g * 1.02, u ** 1.3), X = mische(960, x, u), Y = mische(SY + 70, y + 20, u) - 260 * u * (1 - u) * 0.6 + 260 * u * (1 - u) * u, n = t > 1 ? 10 * Math.abs(Math.sin((t - 1) * 5)) * Math.exp(-(t - 1) * 3) : 0;
        if (u < 0.14) s += `<g clip-path="url(#${id}c)">${brief(X, Y, gg, 0, 1.0)}</g>`; else s += brief(X, Y - n, gg, w * u + 40 * Math.sin(u * Math.PI) * Math.sign(w), mische(1.0, 0.72, u) - 0.5 * Math.sin(u * Math.PI));
      }
      // unsere Hand hebt einen Brief mit grünem Haken hoch
      const hoch = weg(f, 178, 20); if (hoch > 0) {
        const x = 1010, y = mische(1420, 660, hoch) + 5 * Math.sin((f - 178) * 0.12) * anteil(f, 200, 8), h = handZeichnen({ haltung: "greift", ansicht: "seite", an: "zeigefinger", x: x + 120, y: y + 92, g: 0.62, dreh: -24, arm: 1500, strich: 7, vor: ["daumen"] });
        s += h.ganz + brief(x, y, 1.15, -5, 0) + `<g transform="rotate(-5 ${x} ${y})">${kreis(x, y + 30, 50, WEISS, 6)}${linie(`M${x - 26},${y + 30}l18,20l36,-42`, 26)}<path d="M${x - 26},${y + 30}l18,20l36,-42" fill="none" stroke="${GRUEN}" stroke-width="13"/></g>` + h.vorn;
      }
      this.g.innerHTML = s;
    }
  };
})();

/* ---- 573 Unter dem Schreibtisch ------------------------------------------ */
const p60tisch = (() => {
  const id = "p60e", OBEN = 620, WAND = 1700, DOSE = [8, -68];
  /* Kabel als Hügel: Punkte im Raum, dicker Schlauch */
  const kabel = (K, p, dick, f = 0) => { const q = p.filter(a => K.vorn(a[2])).map(a => [...K.p(a), a[2]]); if (q.length < 2) return ""; const m = q.reduce((s, a) => s + a[2], 0) / q.length, d = weich(q, false), b = dick * K.g(m), w = K.dick(m, 5.5); return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(b + 2 * w)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${r1(b)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(b * 0.16)}" stroke-linecap="round" stroke-dasharray="${r1(b * 0.9)} ${r1(b * 0.7)}" transform="translate(0 ${r1(-b * 0.2)})"/>`; };
  const bein = (K, x, z, b = 60) => K.vorn(z) ? (() => { const s = x > 0 ? -1 : 1, i = x + s * b; return K.fl([[i, 0, z], [i, 0, z + b], [i, -OBEN, z + b], [i, -OBEN, z]], `url(#${id}2)`, 5) + K.fl([[x, 0, z], [i, 0, z], [i, -OBEN, z], [x, -OBEN, z]], WEISS, 6) + K.fl([[x - 5 * s, 0, z - 3], [i + 5 * s, 0, z - 3], [i + 5 * s, -34, z - 3], [x - 5 * s, -34, z - 3]], WEISS, 5); })() : "";
  return {
    n: 258,
    baue(svg) { svg.innerHTML = `<defs>${ton(id + "1", 0.9)}${ton(id + "2", 1.4)}${ton(id + "3", 1.9)}</defs><rect width="${W}" height="${H}" fill="url(#${id}2)"/><g></g>`; this.g = svg.lastElementChild; },
    zeige(f) {
      const VON = 330, BIS = WAND - 74, A = { ab: 22, dauer: 146, von: VON, bis: BIS, schritt: 42, x: 0, x2: -44, eile: 1.4 }, t = klemm((f - 22) / 146, 0, 1), zf = mische(VON, BIS, t), t_ = klemm((f - 26) / 150, 0, 1), e_ = t_ < 0.12 ? t_ * t_ / 0.2112 : t_ > 0.88 ? 1 - (1 - t_) * (1 - t_) / 0.2112 : (t_ - 0.06) / 0.88;
      const cam = mische(50, WAND - 265, e_), K = kamera({ y: mische(-150, -112, e_), z: cam, F: 900, vy: mische(430, 400, e_) }), an = f >= 214;
      let s = "";
      // Tischplatte von unten, Boden, Rückwand
      s += K.fl([[-760, -OBEN, cam], [760, -OBEN, cam], [760, -OBEN, WAND], [-760, -OBEN, WAND]], `url(#${id}3)`, 5);
      for (const x of [-420, 0, 420]) s += K.li([x, -OBEN, cam], [x, -OBEN, WAND], 4);
      s += K.fl([[-1500, 0, cam], [1500, 0, cam], [1500, 0, WAND], [-1500, 0, WAND]], PAPIER, 5);
      for (let i = -5; i <= 5; i++) s += K.li([i * 210 + 105, 0, cam], [i * 210 + 105, 0, WAND], 3);
      s += K.fl([[-1500, 0, WAND], [1500, 0, WAND], [1500, -OBEN, WAND], [-1500, -OBEN, WAND]], an ? WEISS : `url(#${id}1)`, 5) + K.fl([[-1500, 0, WAND - 1], [1500, 0, WAND - 1], [1500, -30, WAND - 1], [-1500, -30, WAND - 1]], WEISS, 4);
      // Lichtfleck um die Dose, Dose
      const [dx, dy] = K.p([...DOSE, WAND]), gw = K.g(WAND);
      s += kreis(dx, dy, 74 * gw, PAPIER, 0) + linie(Array.from({ length: 12 }, (_, i) => { const a = PI2 * i / 12 + 0.13; return `M${r1(dx + 82 * gw * Math.cos(a))},${r1(dy + 82 * gw * Math.sin(a))}L${r1(dx + 100 * gw * Math.cos(a))},${r1(dy + 100 * gw * Math.sin(a))}`; }).join(""), r1(K.dick(WAND, 5)));
      s += eck(dx - 44 * gw, dy - 44 * gw, 88 * gw, 88 * gw, WEISS, r1(K.dick(WAND, 6))) + kreis(dx, dy, 32 * gw, `url(#${id}1)`, r1(K.dick(WAND, 5))) + kreis(dx, dy - 38 * gw, 3.4 * gw, an ? GRUEN : WEISS, r1(K.dick(WAND, 3)));
      if (f < 206) s += kreis(dx - 11 * gw, dy, 4.6 * gw, INK, 0) + kreis(dx + 11 * gw, dy, 4.6 * gw, INK, 0);
      // Dinge der Reihe nach von hinten: Beine, Kabelhügel, Kram
      const dinge = [], leg = (z, bild) => dinge.push([z, bild]);
      for (const z of [420, 1040, 1480]) for (const x of [-430, 430]) leg(z, () => bein(K, x, z));
      leg(700, () => bein(K, -700, 700) + bein(K, 700, 700));
      const berg = (z, x0, h, dick, r) => () => kabel(K, Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [x0 + r * 420 * u, -dick / 2 - h * Math.sin(Math.PI * u) * (0.75 + 0.25 * Math.sin(u * 9)), z + 40 * Math.sin(u * 5)]; }), dick);
      leg(560, berg(560, 110, 95, 26, 1)); leg(640, berg(640, -130, 120, 30, -1)); leg(900, berg(900, 90, 150, 28, 1)); leg(960, berg(960, -90, 90, 24, -1)); leg(1240, berg(1240, 120, 110, 26, 1)); leg(1330, berg(1330, -110, 150, 30, -1)); leg(1500, berg(1500, 100, 90, 24, 1));
      // Krümel, Büroklammer, Stift liegen wie Felsen am Weg
      leg(480, () => { const a = K.p([-190, 0, 480]), g = K.g(480); return K.vorn(480) ? flaeche(weich([[a[0] - 44 * g, a[1]], [a[0] - 36 * g, a[1] - 30 * g], [a[0] - 4 * g, a[1] - 42 * g], [a[0] + 30 * g, a[1] - 26 * g], [a[0] + 40 * g, a[1]]]), WEISS, r1(K.dick(480, 5))) + linie(`M${r1(a[0] - 16 * g)},${r1(a[1] - 20 * g)}l${r1(8 * g)},${r1(-5 * g)}M${r1(a[0] + 8 * g)},${r1(a[1] - 14 * g)}l${r1(7 * g)},${r1(3 * g)}`, 3) : ""; });
      leg(780, () => K.vorn(780) ? K.fl([[60, 0, 770], [250, 0, 830], [250, -24, 830], [60, -24, 770]], WEISS, 5) + K.fl([[60, 0, 770], [60, -24, 770], [28, -12, 760]], `url(#${id}2)`, 5) : "");
      // das Kabel mit dem losen Stecker: liegt vor der Dose, die Figur hebt ihn hinein
      const q = K.p([-44, 0, BIS]), gz = K.g(BIS), nimmt = weg(f, 184, 12), steckt = weg(f, 200, 8), LIEGT = [-6, -13, BIS + 6], HALT = [2, -44, BIS + 6], ZU = [DOSE[0] + 4, DOSE[1], WAND - 24], ort = [0, 1, 2].map(k => mische(mische(LIEGT[k], HALT[k], nimmt), ZU[k], steckt)), so = K.p(ort), sg = K.g(ort[2]);
      const stecker = () => { const w = r1(K.dick(ort[2], 6)), kab = [[260, -12, BIS - 60], [180, -12, BIS - 30], [110, -12, BIS], [mische(80, 44, nimmt), mische(-12, -30, nimmt), BIS + 4], ort]; return kabel(K, kab, 13) + `<g transform="translate(${r1(so[0])} ${r1(so[1])})">${steckt < 0.5 ? linie(`M${r1(-9 * sg)},${r1(-10 * sg)}v${r1(-14 * sg)}M${r1(9 * sg)},${r1(-10 * sg)}v${r1(-14 * sg)}`, r1(5 * sg)) : ""}${steckt < 0.5 ? flaeche(`M${r1(-17 * sg)},${r1(-12 * sg)}H${r1(17 * sg)}V${r1(6 * sg)}Q${r1(12 * sg)},${r1(18 * sg)} 0,${r1(18 * sg)}Q${r1(-12 * sg)},${r1(18 * sg)} ${r1(-17 * sg)},${r1(6 * sg)}Z`, WEISS, w) : kreis(0, 0, 27 * sg, WEISS, w) + kreis(0, 0, 12 * sg, WEISS, r1(w * 0.8))}</g>`; };
      leg(BIS + 2, stecker);
      // die Figur: geht geduckt, greift, steckt ein
      leg(f < 168 ? zf : BIS, () => {
        const P0 = f < 22 ? tiefgang(K, 0, A) : tiefgang(K, Math.min(f, 400), A), duck = f < 168 ? 1 : 1 - weg(f, 168, 12), B = MENSCH.beuge(1, 0.5);
        let P = { ...P0, wer: "locken-kurz", ...MIENE.ruhig, lid: MENSCH.lid(f, 3) };
        if (f < 168) P = { ...P, kopf: { neig: 7 * Math.sin(f * 0.09) }, vor: 0.24 * Math.min(1, t * 8) };
        else {
          const u = MENSCH.weich(anteil(f, 180, 8)), zurueck = MENSCH.weich(anteil(f, 212, 10)), hand = [so[0] - 15 * sg, so[1] + 3 * sg], vor = f < 184 ? K.p([-20, -18, BIS + 6]) : hand;
          P = { ...P, vor: 0.24 * duck + 0.2 * u * (1 - nimmt), huefte: [2 * u * (1 - nimmt), 8 * u * (1 - nimmt)], arme: [{}, zurueck > 0 ? { von: { zu: vor, hand: "faust" }, nach: { winkel: [130, 20], hand: "offen" }, t: zurueck, hand: "offen" } : u > 0 ? { von: {}, nach: { zu: vor, hand: "faust" }, t: u, hand: "faust" } : {}] };
          if (f >= 212) { const R = spiel(f, { ...P, beine: undefined, blick: 180 }, [[218, 14, { blick: 25, ...MIENE.froh, augen: "punkt", arme: [{ winkel: [142, 14], hand: "offen" }, { winkel: [62, -8], hand: "daumen" }], vor: 0 }], [238, 8, MIENE.froh]]); P = { ...R, x: P.x, y: P.y, g: P.g }; }
        }
        return stelle({ ...P, strich: r1(klemm(K.dick(f < 168 ? zf : BIS, 6), 2.4, 6)) }).svg;
      });
      dinge.sort((a, b) => b[0] - a[0]); for (const [, b] of dinge) s += b();
      if (an && f < 232) s += funken(dx, dy, (118 + 1.4 * (f - 214)) * gw, (140 + 2 * (f - 214)) * gw, 0, 1, 14, 6);
      this.g.innerHTML = s;
    }
  };
})();

/* ---- 574 Treppenauge ----------------------------------------------------- */
const p60auge = (() => {
  const fahrt = (f, ab, d) => { const t = klemm((f - ab) / d, 0, 1), r = 0.12; return t < r ? t * t / (2 * r * (1 - r)) : t > 1 - r ? 1 - (1 - t) * (1 - t) / (2 * r * (1 - r)) : (t - r / 2) / (1 - r); }, id = "p60f", X = 960, Y = 500, RA = 1290, RI = 560, JE = 18, STUFEN = 52, TIEF = 0.0466, q = (r, a, d) => [X + r / d * Math.cos(a), Y + r / d * Math.sin(a)];
  const winkel = k => PI2 * k / JE - 2.2, AB = 7, UNTEN = STUFEN - 1.5;
  /* die Kamera sinkt mit: kc ist die Stufe, auf deren Höhe sie steht */
  const treppe = (kc, vonK, bisK) => {
    const tiefe = k => 1 + (k - kc) * TIEF, nah = 0.5; let s = "";
    for (let k = Math.min(bisK, STUFEN) - 1; k >= vonK; k--) {
      const a = winkel(k), b = winkel(k + 1), d = tiefe(k), e = tiefe(k + 1), w = r1(klemm(5.8 / Math.sqrt(d), 1.9, 6.5)), t = Math.min(3, 1 + Math.floor(Math.max(0, k - kc) / JE)); if (d < nah) continue;
      s += vieleck([q(RA * 1.02, a, d), q(RA * 1.02, b, d), q(RA * 1.02, b, tiefe(Math.min(k + JE, STUFEN))), q(RA * 1.02, a, tiefe(Math.min(k + JE, STUFEN)))], `url(#${id}${t})`, 0);
      s += vieleck([q(RI, b, d), q(RA, b, d), q(RA, b, e), q(RI, b, e)], `url(#${id}2)`, r1(w * 0.8));
      s += vieleck([q(RI, a, d), q(RI, b, d), q(RI, b, d * 1.07), q(RI, a, d * 1.07)], `url(#${id}3)`, r1(w * 0.8));
      s += vieleck([q(RI, a, d), q(RI, b, d), q(RI, b, d), q(RA, b, d), q(RA, (a + b) / 2, d), q(RA, a, d)], k % 2 ? WEISS : PAPIER, w);
    }
    return s;
  };
  const gelaender = kc => {
    const tiefe = k => 1 + (k - kc) * TIEF; let s = "", h = [];
    for (let k = STUFEN; k >= 0; k -= 0.5) { const dh = tiefe(k) - 0.11; if (dh < 0.42) break; h.push([...q(RI - 14, winkel(k), dh), dh]); if (k % 1 === 0 && k < STUFEN) s += linie(`M${ecken([q(RI + 14, winkel(k + 0.5), tiefe(k))])}L${ecken([q(RI - 14, winkel(k + 0.5), tiefe(k + 0.5) - 0.11)])}`, r1(klemm(5 / Math.sqrt(dh), 1.8, 6))); }
    const breit = d => klemm(18 / d, 5, 30), rand = d => klemm(5 / Math.sqrt(d), 1.7, 6);
    for (let i = 0; i < h.length - 1; i++) s += zug([h[i], h[i + 1]], r1(breit(h[i][2])), INK);
    for (let i = 0; i < h.length - 1; i++) s += zug([h[i], h[i + 1]], r1(breit(h[i][2]) - 2 * rand(h[i][2])), WEISS);
    return s;
  };
  return {
    n: 252,
    baue(svg) { svg.innerHTML = `<defs>${ton(id + "1", 0.8)}${ton(id + "2", 1.3)}${ton(id + "3", 1.8)}</defs><rect width="${W}" height="${H}" fill="${WEISS}"/><g></g>`; this.g = svg.lastElementChild; },
    zeige(f) {
      let s = "";
      const kc = mische(0, STUFEN - 13, fahrt(f, 34, 178)), tiefe = k => 1 + (k - kc) * TIEF;
      // Figur: zwei Stufen je Schritt, bremst am Ende
      const t = klemm((f - 26) / 186, 0, 1), e = t < 0.08 ? t * t / 0.1472 : t > 0.93 ? 1 - (1 - t) * (1 - t) / 0.1288 * 0.87 : 0, lauf = t <= 0 ? 0 : t < 0.08 ? t * t / 0.16 / 0.925 : t > 0.93 ? 1 - (1 - t) * (1 - t) / 0.14 / 0.925 : (t - 0.04) / 0.925, k = mische(AB, UNTEN, lauf), a = winkel(k + 0.5), d = tiefe(k) - 0.09, rennt = t > 0 && t < 1, unten = f >= 212;
      const dg = tiefe(STUFEN), ziel = [X - 170 / dg, Y + 60 / dg], p0 = q((RA + RI) / 2, a, d), u = weg(f, 212, 14), g = mische(2.7 / d * 1.12, 2.7 / tiefe(STUFEN) * 1.12, u), pos = punkt(p0, ziel, u), th = a * 180 / Math.PI + 90, dreht = mische(th % 360, 300, u);
      // Blatt: gleitet in Bögen durch die Mitte, landet auf dem Kissen am Grund
      const v = klemm((f - 30) / 118, 0, 1), kb = mische(7.5, STUFEN - 1, v), db = Math.max(0.6, tiefe(kb)), schwung = (1 - v * 0.7) * Math.sin(v * PI2 * 3.2), bx = X + 10 / db + (170 * schwung) / db * (1 - v ** 4), by = Y - 14 / db + 90 * Math.cos(v * PI2 * 1.6) / db * (1 - v ** 3), bg = 1.15 / db, bw = 26 * schwung - 12, kipp = 0.62 + 0.38 * Math.cos(v * PI2 * 3.2);
      const lw = r1(klemm(6 / Math.sqrt(db), 2, 6)), blatt = `<g transform="translate(${r1(bx)} ${r1(by)}) rotate(${r1(bw)}) scale(${r1(bg * 1000) / 1000} ${r1(bg * (v >= 1 ? 1 : kipp) * 1000) / 1000})">${eck(-105, -140, 210, 280, WEISS, r1(lw / bg))}${linie("M-70,-92H36M-70,-50H70M-70,-8H70M-70,34H20", r1(lw * 0.7 / bg))}<path d="M10,82l24,24l42,-52" fill="none" stroke="${INK}" stroke-width="${r1((lw * 1.6) / bg + 14)}"/><path d="M10,82l24,24l42,-52" fill="none" stroke="${GRUEN}" stroke-width="16"/></g>`;
      // am Grund ein Teppich mit Fransen
      const lg = r1(klemm(5 / Math.sqrt(dg), 2, 5)), T = m => [X - m[0] / dg, Y - m[1] / dg]; s += kreis(X, Y, RI / dg, PAPIER, lg) + kreis(X, Y, RI * 0.9 / dg, `url(#${id}1)`, lg) + kreis(X, Y, RI * 0.8 / dg, PAPIER, lg) + treppe(kc, 0, STUFEN) + gelaender(kc) + eck(X - 230 / dg, Y - 210 / dg, 460 / dg, 420 / dg, WEISS, lg) + linie(`M${r1(X - 205 / dg)},${r1(Y - 185 / dg)}h${r1(410 / dg)}v${r1(370 / dg)}h${r1(-410 / dg)}Z`, r1(lg * 0.7));
      s += blatt;
      if (v >= 1 && f < 160) s += funken(bx, by, 215 / db, 260 / db, 0, 1, 12, 4);
      const schr = rennt ? k / 4 : 0, arme = unten ? [[mische(0, 20, u), -19], [mische(0, 20, u), 19]] : f < 26 ? [[0, -21], [6, 21]] : undefined;
      s += vonOben(pos[0], pos[1], g, dreht, { u: schr + (u > 0 && u < 1 ? f / 12 : 0), weit: rennt ? 1 : u > 0 && u < 1 ? 0.6 : 0, arme, strich: r1(klemm(5.4 / Math.sqrt(d), 2.2, 5.4)) });
      if (rennt && lauf > 0.02 && lauf < 0.97) { const z = [1, 2, 3].map(i => { const b = winkel(k - 1.0 - 0.0 * i), r = mische(RI, RA, 0.28 + 0.15 * i), c = winkel(k - 2.1 - 0.4 * zufall(i + Math.floor(f / 3))); return `M${ecken([q(r, b, d)])}L${ecken([q(r, c, d)])}`; }); s += linie(z.join(""), r1(klemm(5 / Math.sqrt(d), 2, 5))); }
      if (f >= 232) { for (let i = 0; i < 2; i++) { const o = (f - 232 + i * 9) % 18 / 18; s += linie(`M${r1(ziel[0] - 70 - 26 * o)},${r1(ziel[1] - 14 + 34 * i)}q-9,-9 -18,0t-18,0`, 4); } }
      this.g.innerHTML = s;
    }
  };
})();

/* ---- 575 Kathedrale der Server ------------------------------------------- */
const p60server = (() => {
  const id = "p60g", B = 210, TIEFE = 120, AB = 260, N = 8, H0 = 560, SCHEITEL = 830, ENDE = 420 + AB * N;
  return {
    n: 234,
    baue(svg) { svg.innerHTML = `<defs>${ton(id + "1", 0.8)}${ton(id + "2", 1.3)}${ton(id + "3", 1.8)}</defs><rect width="${W}" height="${H}" fill="url(#${id}2)"/><g></g>`; this.g = svg.lastElementChild; },
    zeige(f) {
      const cam = mische(70, -90, weg(f, 6, 60)), K = kamera({ x: mische(46, 0, weg(f, 6, 60)), y: -205, z: cam, F: 780, vy: 480 });
      /* Licht am vordersten Schrank: flackert, geht aus, kommt nach dem Wischen wieder */
      const an = f < 74 ? !(f >= 58 && f < 62) && !(f >= 66 && f < 70) : f >= 158 && !(f >= 162 && f < 165), LZ = 300, LX = B, LY = -128;
      let s = "";
      s += K.fl([[-B - 260, 0, cam], [B + 260, 0, cam], [B + 260, 0, ENDE], [-B - 260, 0, ENDE]], PAPIER, 0);
      for (let i = 0; i <= N * 2 + 3; i++) { const z = -100 + i * AB / 2; if (K.vorn(z) && z < ENDE) s += K.li([-B - 260, 0, z], [B + 260, 0, z], 2.6); }
      for (const x of [-140, -70, 0, 70, 140]) s += K.li([x, 0, cam], [x, 0, ENDE], 2.6);
      // Chorwand mit Rosette: ein Lüfter dreht sich langsam
      const bogen = (z, r = 0) => Array.from({ length: 25 }, (_, i) => { const u = i / 24, x = (B + r) * (2 * u - 1), v = 1 - Math.abs(2 * u - 1); return [x, -H0 - (SCHEITEL - H0 + r) * Math.sqrt(Math.max(0, 1 - (1 - v) ** 1.7)), z]; });
      const w0 = [[-B, 0, ENDE], ...bogen(ENDE), [B, 0, ENDE]].map(K.p); s += vieleck(w0, WEISS, 3);
      const [rx, ry] = K.p([0, -H0 + 20, ENDE]), rr = 150 * K.g(ENDE); s += kreis(rx, ry, rr, PAPIER, 3.4) + kreis(rx, ry, rr * 0.86, WEISS, 2); for (let i = 0; i < 8; i++) { const a = PI2 * i / 8 + f * 0.012, c = r => [rx + rr * r[0] * Math.cos(a + r[1]), ry + rr * r[0] * Math.sin(a + r[1])]; s += flaeche(`M${ecken([c([0.16, 0])])}Q${ecken([c([0.5, 0.42])])} ${ecken([c([0.8, 0.5])])}Q${ecken([c([0.84, 0.26])])} ${ecken([c([0.8, 0.06])])}Q${ecken([c([0.5, 0.02])])} ${ecken([c([0.16, 0])])}Z`, `url(#${id}2)`, 2); } s += kreis(rx, ry, rr * 0.17, WEISS, 2.6);
      s += K.fl([[-60, 0, ENDE - 2], [60, 0, ENDE - 2], [60, -170, ENDE - 2], [-60, -170, ENDE - 2]], `url(#${id}2)`, 3.4) + K.li([0, 0, ENDE - 2], [0, -170, ENDE - 2], 3);
      // Joche von hinten nach vorn: Gewölbe, Gurtbogen, Schränke als Pfeiler
      for (let i = N - 1; i >= -1; i--) {
        const z = 280 + i * AB, zh = z + AB, a = bogen(z), b = bogen(zh);
        for (let j = 0; j < 24; j += 1) if (K.vorn(z)) { const l = [a[j], a[j + 1], b[j + 1], b[j]]; s += K.fl(l, j < 12 ? `url(#${id}1)` : `url(#${id}2)`, 0); }
        if (K.vorn(z)) { const m = [0, -SCHEITEL - 6, (z + zh) / 2]; for (const [p, o] of [[a, 0], [a, 24], [b, 0], [b, 24]]) { const e = p[o], l = Array.from({ length: 9 }, (_, k) => { const u = k / 8; return K.p([mische(e[0], m[0], u), mische(e[1], m[1], Math.sin(u * Math.PI / 2)), mische(e[2], m[2], u)]); }); s += linie("M" + ecken(l).replace(/ /g, "L"), r1(K.dick(z + 60, 5))); } }
        if (K.vorn(z)) { const q = bogen(z, 0).map(K.p), o = bogen(z, 26).map(K.p); s += vieleck([...q, ...o.reverse()], WEISS, r1(K.dick(z, 5))); }
        for (const seite of [-1, 1]) {
          const x = seite * B, xa = seite * (B + 130), zz = z + TIEFE; if (!K.vorn(zz)) continue;
          s += K.fl([[x, 0, z], [x, 0, zz], [x, -H0, zz], [x, -H0, z]], `url(#${id}1)`, 5);
          s += K.fl([[x, 0, z], [xa, 0, z], [xa, -H0, z], [x, -H0, z]], WEISS, 6) + K.fl([[x - seite * 8, -H0, z - 6], [xa, -H0, z - 6], [xa, -H0 - 26, z - 6], [x - seite * 8, -H0 - 26, z - 6]], WEISS, 5) + K.fl([[x - seite * 8, 0, z - 6], [xa, 0, z - 6], [xa, -20, z - 6], [x - seite * 8, -20, z - 6]], WEISS, 5);
          // Einschübe an der Innenseite, Leuchten aus
          const reihen = i < 4 ? 13 : 7; let d = "";
          for (let r = 0; r < reihen; r++) { const y0 = -34 - r * (H0 - 60) / reihen, hh = (H0 - 60) / reihen - 9, l = [[x, y0, z + 12], [x, y0, zz - 12], [x, y0 - hh, zz - 12], [x, y0 - hh, z + 12]]; if (z + 12 - cam < 26) continue; s += K.fl(l, WEISS, 3.6); d += "M" + ecken([[x, y0 - hh * 0.5, z + 50], [x, y0 - hh * 0.5, zz - 26]].map(K.p)).replace(/ /g, "L"); if (i < 4) { const [cx, cy] = K.p([x, y0 - hh * 0.5, z + 26]); s += `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(3.2 * K.g(z + 26) * 0.6)}" ry="${r1(4.6 * K.g(z + 26))}" fill="${WEISS}"${st(r1(K.dick(z + 26, 3)))}/>`; } }
          s += linie(d, r1(K.dick(z + 60, 3)));
          // Stirnseite: Lüftungsschlitze
          if (K.vorn(z)) { let e = ""; for (let r = 0; r < 9; r++) e += "M" + ecken([[seite * (B + 26), -60 - r * 54, z], [seite * (B + 104), -60 - r * 54, z]].map(K.p)).replace(/ /g, "L"); s += linie(e, r1(K.dick(z, 3.4))); }
        }
      }
      // das eine Licht sitzt groß an der Stirnseite des vordersten Schranks rechts
      const ZV = 280, L3 = [B + 22, -93, ZV - 1], [lx, ly] = K.p(L3), lg = K.g(ZV); s += eck(lx - 17 * lg, ly - 17 * lg, 34 * lg, 34 * lg, WEISS, 6) + kreis(lx, ly, 10.5 * lg, an ? GRUEN : WEISS, 5.5) + (an ? funken(lx, ly, 21 * lg, 28 * lg, 0, 1, 10, 5) : "");
      // die Person mit dem Staubwedel
      const zp = 262, q = K.p([B - 30, 0, zp]), g = K.g(zp), wisch = f >= 100 && f < 154 ? Math.sin((f - 100) * 0.42) * Math.min(1, (f - 100) / 5, (154 - f) / 5) : 0, FU = [q[0], q[1]];
      const HAND = [lx - 30 * g + 3 * g * wisch, ly + 10 * g - 6 * g * wisch], RUH = [FU[0] + 21 * g, FU[1] - 44 * g];
      const P = spiel(f, { wer: "ein-zopf-vorn", x: FU[0], y: FU[1], g, blick: 90, saat: 2, ...MIENE.ruhig, arme: [{ zu: RUH, hand: "faust", haelt: true }, {}] }, [[60, 8, { ...MIENE.sorge, kopf: { neig: -3 } }], [76, 8, { ...MIENE.staunt, arme: [{ zu: RUH, hand: "faust", haelt: true }, { winkel: [30, 70], hand: "offen" }] }], [92, 9, { arme: [{ zu: [lx - 30 * g, ly + 10 * g], hand: "faust", haelt: true, lage: "vorn" }, {}], ...MIENE.muehe, lehne: 5 }], [154, 5, MIENE.staunt], [170, 10, { arme: [{ zu: RUH, hand: "faust", haelt: true }, {}], ...MIENE.froh, lehne: 0, kopf: { neig: 4 } }], [190, 12, { blick: 35, augen: "punkt", kopf: { neig: 0 } }]]);
      if (f >= 101 && f < 154) P.arme[0] = { zu: HAND, hand: "faust", haelt: true, lage: "vorn" };
      const wedel = h => { const [x, y] = h[0], w = 70 + 16 * wisch + (f < 92 ? -46 : f > 170 ? -46 * anteil(f, 170, 10) : -46 * (1 - anteil(f, 92, 9))), fl = weich(Array.from({ length: 14 }, (_, i) => { const a = PI2 * i / 14, r = (i % 2 ? 1 : 0.76); return [0 + 9.5 * g * r * Math.cos(a) + 2 * wisch, -32 * g + 14 * g * r * Math.sin(a)]; })); return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${eck(-1.7 * g, -22 * g, 3.4 * g, 30 * g, WEISS, 4.5)}${flaeche(fl, WEISS, 5)}${linie(`M0,${r1(-24 * g)}V${r1(-38 * g)}M${r1(-4 * g)},${r1(-27 * g)}L${r1(-5 * g)},${r1(-36 * g)}M${r1(4 * g)},${r1(-27 * g)}L${r1(5 * g)},${r1(-36 * g)}`, 3)}</g>`; };
      s += mit({ ...P, strich: 5.5 }, wedel).svg;
      // Staubflocken rund und klein
      if (f >= 102 && f < 176) for (let i = 0; i < 12; i++) { const a = 102 + i * 4.4, t = (f - a) / 24; if (t < 0 || t > 1) continue; s += kreis(lx - 18 * g + (zufall(i) - 0.7) * 80 * t * g * 0.7, ly + (30 * t * t + (zufall(i + 9) - 0.6) * 24) * g, 3.6 * g * Math.sin(Math.PI * Math.min(1, t + 0.15)) * (0.6 + 0.6 * zufall(i + 4)), WEISS, 3); }
      this.g.innerHTML = s;
    }
  };
})();

/* ---- 576 Blick durchs Rohr ----------------------------------------------- */
const p60rohr = (() => {
  const id = "p60h", R = 118, LANG = 1500, X = 960, Y = 500, F_ = 900, r = d => F_ * R / d, BAHN = i => [(i % 2 ? 1 : -1) * (62 + 20 * zufall(i + 3)), (zufall(i + 7) - 0.6) * 90], KNOTEN = 350, GR = 2.1;
  const band = (a, b, fill) => `<path d="M${r1(X - a)},${Y}a${r1(a)},${r1(a)} 0 1 0 ${r1(2 * a)},0a${r1(a)},${r1(a)} 0 1 0 ${r1(-2 * a)},0ZM${r1(X - b)},${Y}a${r1(b)},${r1(b)} 0 1 1 ${r1(2 * b)},0a${r1(b)},${r1(b)} 0 1 1 ${r1(-2 * b)},0Z" fill="${fill}" fill-rule="evenodd"/>`;
  /* das dicke Paket: Ballen mit Schnur, Radius rr, Mitte bei (x, y); platt gedrückt, solange es klemmt */
  const paket = (x, y, rr, w, f, wackel) => { const p = weich(Array.from({ length: 12 }, (_, i) => { const a = PI2 * i / 12 + 0.26; const q = 1 + 0.035 * Math.sin(i * 2.3) + 0.012 * wackel * Math.sin(i * 3 + f); return [x + rr * 1.32 * q * Math.cos(a), y + rr * q * Math.sin(a)]; })), k = [0.32, 0.36]; return flaeche(p, WEISS, w) + linie(`M${r1(x - rr * 1.29)},${r1(y - rr * 0.12)}Q${r1(x)},${r1(y + rr * 0.12)} ${r1(x + rr * 1.3)},${r1(y - rr * 0.1)}M${r1(x - rr * 0.12)},${r1(y - rr * 0.98)}Q${r1(x + rr * 0.1)},${r1(y)} ${r1(x - rr * 0.08)},${r1(y + rr * 0.98)}`, w * 1.7) + linie(`M${r1(x - rr * 0.6)},${r1(y - rr * 0.62)}q${r1(rr * 0.16)},${r1(rr * 0.1)} ${r1(rr * 0.2)},${r1(rr * 0.3)}M${r1(x + rr * 0.62)},${r1(y + rr * 0.5)}q${r1(-rr * 0.2)},${r1(-rr * 0.06)} ${r1(-rr * 0.28)},${r1(-rr * 0.24)}M${r1(x + rr * 0.5)},${r1(y - rr * 0.64)}q${r1(-rr * 0.06)},${r1(rr * 0.16)} ${r1(-rr * 0.2)},${r1(rr * 0.24)}`, w * 0.7) + flaeche(`M${r1(x)},${r1(y)}q${r1(-rr * 0.36)},${r1(-rr * 0.3)} ${r1(-rr * 0.32)},${r1(rr * 0.02)}q${r1(rr * 0.05)},${r1(rr * 0.12)} ${r1(rr * 0.32)},${r1(-rr * 0.02)}q${r1(rr * 0.34)},${r1(-rr * 0.32)} ${r1(rr * 0.34)},${r1(-rr * 0.02)}q${r1(-rr * 0.05)},${r1(rr * 0.14)} ${r1(-rr * 0.34)},${r1(rr * 0.02)}Z`, WEISS, w); };
  return {
    n: 222,
    baue(svg) { svg.innerHTML = `<defs>${ton(id + "1", 0.8)}${ton(id + "2", 1.3)}${ton(id + "3", 1.9)}</defs><rect width="${W}" height="${H}" fill="${WEISS}"/><g></g>`; this.g = svg.lastElementChild; },
    zeige(f) {
      const LOS = 132, frei = f >= LOS, stoss = [62, 84, 106].map(a => f >= a && f < a + 16 ? Math.sin(Math.PI * Math.min(1, (f - a) / 16)) : 0), ruck = Math.max(...stoss), schritt_ = [62, 84, 106].filter(a => f >= a + 6).length;
      const dp = frei ? Math.max(30, 296 - 0.62 * (f - LOS) ** 2) : KNOTEN - 18 * [62, 84, 106].reduce((q, a) => q + weg(f, a, 8), 0) - 7 * ruck, beb = frei && f < 162 ? 5 * Math.sin(f * 2.4) * Math.min(1, (f - LOS) / 14) : 0;
      let s = "";
      // Rohrstücke mit Muffen, von uns bis ans helle Ende
      const T = [70, 124, 180, 250, 340, 460, 620, 850, LANG];
      T.slice(0, -1).forEach((d, i) => { const nahP = !frei && d > dp; s += band(r(d), r(T[i + 1]), i < 1 ? WEISS : `url(#${id}${frei && f > 156 ? Math.min(1 + Math.floor(i / 4), 2) : i < 3 ? 1 : i < 6 ? 2 : 3})`); });
      for (const a of [0.5, 1.35, 2.2, 3.3, 4.2, 5.4]) s += linie(`M${r1(X + r(90) * Math.cos(a))},${r1(Y + r(90) * Math.sin(a))}L${r1(X + r(LANG) * Math.cos(a))},${r1(Y + r(LANG) * Math.sin(a))}`, 2.4);
      T.forEach((d, i) => { if (i) s += band(r(d), r(d * 1.045), WEISS); s += kreis(X, Y, r(d), "none", klemm(150 / Math.sqrt(d) * 0.45, 2.4, 7)) + (i < 8 ? kreis(X, Y, r(d * 1.045), "none", klemm(100 / Math.sqrt(d) * 0.45, 1.8, 5)) : ""); });
      s += kreis(X, Y, r(LANG), PAPIER, 3) + `<clipPath id="${id}c"><circle cx="${X}" cy="${Y}" r="${r1(r(860))}"/></clipPath>`;
      /* die Figur hinter dem Paket: steht unten im Rohr, stemmt sich mit beiden Händen dagegen */
      const boden = d => Y + r(d) * 0.9, df = (frei ? 296 : dp) + 60, gf = F_ / df * GR;
      const kommt = tiefgang({ g: d => F_ / d * GR, p: q => [X + F_ * q[0] / q[2], Y + F_ * R * 0.9 / q[2]] }, f, { ab: 4, dauer: 44, von: 1000, bis: KNOTEN + 60, blick: 0, schritt: 74 });
      let P;
      if (f < 49) P = { ...kommt, wer: "afro", ...MIENE.ruhig };
      else {
        const y = boden(df), hoch = y - 95 * gf, weit = 36 + 0 * ruck, hand = [-1, 1].map(i => ({ zu: [X + i * 25 * gf, y - 69 * gf], hand: "offen", lage: "vorn" }));
        P = spiel(f, { wer: "afro", x: X, y, g: gf, blick: 0, saat: 5, ...MIENE.ruhig, arme: HAENGT }, [[49, 7, { arme: hand, ...MIENE.muehe }], [LOS, 6, { ...MIENE.staunt, arme: [{ winkel: [70, 20], hand: "offen" }, { winkel: [70, 20], hand: "offen" }] }], [166, 10, { ...MIENE.froh, arme: [{ winkel: [148, 14], hand: "offen" }, { winkel: [148, 14], hand: "offen" }] }]]);
        P = { ...P, x: X, y, g: gf, beine: fussstand(X, y, gf, 0) }; if (f >= 55 && f < LOS) { P.arme = hand; P.vor = 0.3 * ruck; P.huefte = [0, 2 + 3 * ruck]; }
        if (f >= 176) { const F = MENSCH.freude(f); P.arme = F.arme; P.kopf = F.kopf; }
      }
      const figur = `${stelle({ ...P, strich: r1(klemm(110 / Math.sqrt(P.tief || df), 3, 6)) }).svg}`;
      // kleine Post, die sich hinter dem Paket gestaut hat und danach durchfließt
      const klein = (d, w, q) => { const g = F_ / d, x = X + g * q[0], y = Y + g * q[1], l = r1(klemm(100 / Math.sqrt(d), 2.2, 6)); return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${r1(g * 100) / 100})">${eck(-19, -13, 38, 26, WEISS, r1(l / g))}${linie("M-19,-13L0,3L19,-13", r1(l * 0.7 / g))}</g>`; };
      if (f >= 150) for (let i = 0; i < 9; i++) { const t = (f - 150 - i * 9) / 34; if (t < 0 || t >= 1) continue; const d = mische(1350, 60, t ** 0.75); if (d > 356) s += klein(d, 40 * (zufall(i) - 0.5) + f * (i % 2 ? 1.6 : -1.3), BAHN(i)); }
      s += figur;
      if (f < 156) {
        const rr = Math.min(R * 0.985, R) * F_ / dp, w = klemm(110 / Math.sqrt(dp), 3.4, 9), lueck = frei ? 0.94 : 0.985;
        // Blick über das Paket hinweg: es ist ein Stück kleiner als das Rohr, oben bleibt ein Spalt
        s += paket(X + beb, Y + rr * 0.34 + beb * 0.5, rr * 0.7, w, f, frei ? 3 : ruck);
        if (!frei) { const kr = [0.1, 0.24, 0.4, 0.62, 0.8, 0.93]; if (ruck > 0.05) s += funken(X, Y, rr * 0.86, rr * 0.97, 0, 1, 16, 4); }
        // Aufkleber: grüner Pfeil nach vorn
        const gx = X + beb + rr * 0.36, gy = Y + rr * 0.62; s += vieleck([[gx - rr * 0.13, gy - rr * 0.1], [gx + rr * 0.13, gy - rr * 0.1], [gx + rr * 0.13, gy + rr * 0.1], [gx - rr * 0.13, gy + rr * 0.1]], GRUEN, w * 0.8);
      }
      if (frei && f < 160) { let d = ""; for (let i = 0; i < 18; i++) { const a = PI2 * (i + 0.5 * zufall(i)) / 18, p = 130 + 420 * zufall(i + 40) , a0 = ((f - LOS) * 26 + p) % 560 + 130; d += `M${r1(X + a0 * Math.cos(a))},${r1(Y + a0 * Math.sin(a))}L${r1(X + a0 * 1.32 * Math.cos(a))},${r1(Y + a0 * 1.32 * Math.sin(a))}`; } s += linie(d, 5); }
      if (f >= 150) for (let i = 0; i < 9; i++) { const t = (f - 150 - i * 9) / 34; if (t < 0 || t >= 1) continue; const d = mische(1350, 60, t ** 0.75); if (d > 356) continue; s += klein(d, 40 * (zufall(i) - 0.5) + f * (i % 2 ? 1.6 : -1.3), BAHN(i)); }
      this.g.innerHTML = s;
    }
  };
})();

/* ---- 577 Straße der Fristen ---------------------------------------------- */
/* rad: dieselbe Straße mit dem Fahrrad (889); vor dem letzten Tor wird abgestiegen und das Rad abgestellt */
const p60tore_ = rad => {
  const TEXTE = { frist: "FRIST" }, id = rad ? "p60irad" : "p60i", B = 215, HO = 420, OB = 92, OH = 215, HALT = 3600, TOR = HALT + 250;
  /* Tore: anfangs weit, dann immer dichter */
  const TORE = [760, 1360, 1880, 2330, 2710, 3030, 3300, 3530];
  const tor = (K, z, voll, x0 = 0, nr = 0) => {
    if (!K.vorn(z)) return ""; const g = K.g(z), P = (x, y) => K.p([x0 + x, y, z]), w = K.dick(z, 6), e = (a, b, c, d, fill, q = 4) => K.fl([[x0 + a, b, z], [x0 + a + c, b, z], [x0 + a + c, b + d, z], [x0 + a, b + d, z]], fill, q);
    let s = "";
    if (voll) s += e(-B, -HO, 2 * B, HO, WEISS, 6);
    else {
      s += K.fl([[-OB, 0, z], [-OB, 0, z + 22], [-OB, -OH, z + 22], [-OB, -OH, z]], `url(#${id}2)`, 5) + K.fl([[OB, 0, z], [OB, 0, z + 22], [OB, -OH, z + 22], [OB, -OH, z]], `url(#${id}2)`, 5) + K.fl([[-OB, -OH, z], [OB, -OH, z], [OB, -OH, z + 22], [-OB, -OH, z + 22]], `url(#${id}3)`, 5);
      const q = [[-B, 0], [-B, -HO], [B, -HO], [B, 0], [OB, 0], [OB, -OH], [-OB, -OH], [-OB, 0]].map(a => P(...a)); s += vieleck(q, WEISS, r1(w));
    }
    s += e(-B, -HO, 2 * B, 62, `url(#${id}2)`, 6);
    for (const x of [-150, -50, 50, 150]) { const [a, b] = P(x, -HO); s += zug([[a, b + 24 * g], [a, b - 22 * g]], 15 * g + w, INK) + zug([[a, b + 24 * g], [a, b - 22 * g]], Math.max(15 * g - w, 1), WEISS); }
    // Tagesfelder, ein Tag angekreuzt
    let d = ""; const f0 = (x, y, k) => { const a = P(x, y), b = P(x + 44, y + 34); d += `M${ecken([a])}H${r1(b[0])}V${r1(b[1])}H${r1(a[0])}Z`; };
    for (let r = 0; r < (voll ? 6 : 3); r++) for (let c = 0; c < 7; c++) { const x = -196 + c * 57.5, y = -340 + r * 52; if (!voll && y + 34 > -OH - 8) continue; if (voll && r === 2 && c === 3) continue; f0(x, y); }
    if (!voll) for (let r = 0; r < 4; r++) for (const x of [-196, 152]) f0(x, -OH + 26 + r * 48 - 8);
    s += linie(d, r1(K.dick(z, 3.4)));
    if (voll) { const a = P(-196 + 3 * 57.5 - 6, -340 + 104 - 6), b = P(-196 + 3 * 57.5 + 50, -340 + 104 + 40); s += eck(a[0], a[1], b[0] - a[0], b[1] - a[1], GRUEN, r1(w)); }
    if (voll && rad) { const [a, b] = P(-72, -194), [c, d] = P(72, -112), m = c - a; s += eck(a, b, m, d - b, WEISS, r1(w)) + [-1, 1].map(q => kreis((a + c) / 2 + q * m * .42, b + m * .07, m * .022, INK, 0)).join("") + `<text x="${r1((a + c) / 2)}" y="${r1((b + d) / 2 + m * .1)}" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="${r1(m * .27)}">${TEXTE.frist}</text>`; }
    return s;
  };
  return {
    n: 264,
    baue(svg) { svg.innerHTML = `<defs>${ton(id + "1", 0.8)}${ton(id + "2", 1.2)}${ton(id + "3", 1.8)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; this.g = svg.lastElementChild; },
    zeige(f) {
      const STOP = 134, BR = 104, V = 34, ort = t => { t = klemm(t, 0, STOP); const a = 6 * t + (V - 6) * t * t / (2 * BR), sb = 6 * BR + (V - 6) * BR / 2; if (t <= BR) return a; const u = t - BR, T = STOP - BR; return sb + V * u - V * u * u / (2 * T); }, weg0 = ort(STOP), z = HALT - weg0 + ort(f), v = f < BR ? 6 + (V - 6) * f / BR : f < STOP ? V * (1 - (f - BR) / (STOP - BR)) : 0;
      const cam = z - 330 - 1.6 * (v - 6 > 0 ? v - 6 : 0) + (rad ? 96 : 420) * weg(f, 158, 72), K = kamera({ y: -168, z: cam, F: 900, vy: 440, x: 0 }), FERN = cam + 5200, bremst = f >= BR && f < STOP;
      let s = "";
      s += K.fl([[-120, 0, cam], [120, 0, cam], [120, 0, FERN], [-120, 0, FERN]], `url(#${id}1)`, 0) + K.li([-120, 0, cam], [-120, 0, FERN], 5) + K.li([120, 0, cam], [120, 0, FERN], 5);
      for (let i = Math.floor(cam / 120); i * 120 < cam + 2600; i++) { const a = i * 120; if (a + 60 - cam > 26) s += K.fl([[-5, 0, a], [5, 0, a], [5, 0, a + 60], [-5, 0, a + 60]], WEISS, a - cam < 900 ? 3 : 0); }
      // Figur: steigt ab, geht zum Tor, stemmt es nach hinten
      const zW = HALT, zA = HALT + 34, G1 = { ab: 146, dauer: 32, von: zA, bis: TOR - 26, schritt: 34, x: 0, x2: 0 }, G2 = { ab: 184, dauer: 44, von: TOR - 26, bis: TOR + 230, schritt: 30, x: 0, x2: 0, eile: 0.8 };
      let zf = f < 180 ? zA : TOR - 26, P, vor = 0;
      if (f >= 146) { P = f < 184 ? tiefgang(K, f, G1) : tiefgang(K, f, G2); zf = P.tief; }
      const torZ = Math.max(TOR, f >= 184 && !rad ? zf + 26 : 0), dinge = TORE.map((q, i) => [q, () => tor(K, q, false, 0, i)]).filter(q => K.vorn(q[0]));
      dinge.push([torZ, () => tor(K, torZ, true)]);
      // Karren: Brett auf zwei Rädern, rechts der Bremshebel
      const zieht = MENSCH.weich(anteil(f, 92, 12)), los = anteil(f, 138, 8), hebel = mische(26, -16, weg(f, 102, 10)), kippt = bremst ? 3.4 * Math.sin((f - BR) / (STOP - BR) * Math.PI) : 0, rattert = v > 1 ? 1.1 * Math.sin(f * 2.1) * Math.min(1, v / 20) : 0;
      const wagen = teil => { const y = -20 + rattert; if (!K.vorn(z)) return ""; if (teil === 0) return [-1, 1].map(i => K.fl([[i * 34 - 5, 0, z + 40], [i * 34 + 5, 0, z + 40], [i * 34 + 5, -26, z + 40], [i * 34 - 5, -26, z + 40]], INK, 4)).join("") + K.fl([[-40, y, z - 6], [40, y, z - 6], [40, y, z + 52], [-40, y, z + 52]], WEISS, 6); 
        const [hx, hy] = K.p([31, y, z + 14]), a = hebel * Math.PI / 180, l = 46 * K.g(z + 14), e = [hx + l * Math.sin(a) * 0.35, hy - l * Math.cos(a * 0.8)]; this.griff = e; const k = K.g(z + 14); if (teil === 1) return zug([[hx, hy], e], 5 * k + 7, INK) + zug([[hx, hy], e], 5 * k - 4, WEISS) + kreis(e[0], e[1], 5.5 * k, WEISS, 6);
        return K.fl([[-40, y, z - 6], [40, y, z - 6], [40, y + 9, z - 6], [-40, y + 9, z - 6]], WEISS, 6) + [-1, 1].map(i => K.fl([[i * 34 - 6, 0, z - 10], [i * 34 + 6, 0, z - 10], [i * 34 + 6, -29, z - 10], [i * 34 - 6, -29, z - 10]], WEISS, 6) + [-7, -14, -21].map(h => K.li([i * 34 - 6, h - ((ort(f) * 0.12) % 7) * 0.9, z - 10], [i * 34 + 6, h - ((ort(f) * 0.12) % 7) * 0.9, z - 10], 3)).join("")).join(""); };
      // Fahrrad von hinten: vorn das Hinterrad mit Schutzblech, dahinter Sattel, Lenker und Vorderrad; steht es, lehnt es auf dem Ständer
      const fahrrad = teil => {
        if (!K.vorn(z)) return ""; const n = weg(f, 152, 10) * 7, k = n * Math.PI / 180, q = (x, y, t) => [x * Math.cos(k) - y * Math.sin(k), Math.min(x * Math.sin(k) + y * Math.cos(k), 0), z + t], gz = t => K.g(z + t), reifen = (t, w, h) => K.fl([q(-w, 0, t), q(w, 0, t), q(w, -h, t), q(-w, -h, t)], INK, 4), rohr = (a, b, w) => zug([K.p(a), K.p(b)], w * gz(a[2] - z) + 7, INK) + zug([K.p(a), K.p(b)], Math.max(w * gz(a[2] - z) - 2, 2), WEISS);
        if (teil === 0) return reifen(58, 2.6, 35) + rohr(q(0, -34, 52), q(0, -60, 44), 3) + rohr(q(-21, -58, 40), q(21, -58, 40), 2.6) + [-1, 1].map(i => rohr(q(i * 16, -58, 40), q(i * 23, -58, 40), 4.4)).join("");
        const ritz = v > 1 ? (ort(f) * .16) % 7 : 0;
        return (n > .1 ? rohr(q(2, -14, 6), [15 * n / 7 + 3, 0, z + 6], 1.8) : "") + [-1, 1].map(i => rohr(q(i * 5.4, -18, 4), q(i * 3.4, -44, 10), 1.8)).join("") + reifen(-10, 3.4, 36) + [0, 1, 2, 3, 4].map(j => { const h = 3 + (j * 7 + 7 - ritz) % 35; return K.li(q(-3.4, -h, -10), q(3.4, -h, -10), 2.4).replaceAll(INK, WEISS); }).join("") + K.fl([q(-5, -30, -11), q(5, -30, -11), q(5, -40, -11), q(-5, -40, -11)], WEISS, 5) + K.fl([q(-3, -33, -11), q(3, -33, -11), q(3, -37, -11), q(-3, -37, -11)], INK, 0) + K.fl([q(-10, -44, 0), q(10, -44, 0), q(6, -50, 4), q(-6, -50, 4)], WEISS, 5);
      };
      if (rad) dinge.push([z, () => {
        let t = fahrrad(0);
        if (f < 146) {
          const ab_ = weg(f, 136, 10), tz = z + 12, g = K.g(mische(tz, zA, ab_)), [SX, SY] = K.p([0, -45 + rattert, tz]), [BX, BY] = K.p([30, 0, zA]), X = mische(SX, BX, ab_), tritt = ort(Math.min(f, STOP)) * .062, fern = q => { const [x, y] = K.p([(q ? -1 : 1) * 9, -11 - 6 * Math.sin(tritt + q * Math.PI) - (bremst || f >= STOP ? 0 : 0), z + 22]); return { fuss: [mische(x, BX + (q ? -7.5 : 7.5) * g, ab_), mische(y, BY, ab_) - 26 * Math.sin(Math.PI * ab_) * (q ? 1 : .2)] }; };
          const lenk = i => { const [x, y] = K.p([(i ? -1 : 1) * 20, -58 + rattert, z + 40]); return { zu: [x, y], hand: "faust", lage: "hinten" }; }, y0 = mische(SY + 30 * g, BY, ab_);
          t += stelle({ wer: "dutt", x: X, y: y0, g, blick: 180, ...(ab_ < .5 ? { sitz: [X, SY] } : {}), beine: [fern(0), fern(1)], vor: ab_ > 0 ? 0 : bremst ? 0 : .1 * Math.min(1, v / 20), arme: [0, 1].map(i => los <= 0 ? lenk(i) : { von: lenk(i), nach: { winkel: [24, 14] }, t: MENSCH.weich(los) }), kopf: { neig: kippt + (v > 1 ? 1.4 * Math.sin(tritt) : 0) }, strich: 5 }).svg;
        }
        t += fahrrad(2);
        if (bremst) { const [a, b] = K.p([0, 0, z - 10]); t += funken(a, b - 6, 34 + 8 * ((f * 5) % 3), 66 + 12 * ((f * 7) % 3), 0.02, 0.48, 5, 5) + funken(a, b - 6, 34 + 8 * ((f * 4) % 3), 66 + 12 * ((f * 5) % 3), Math.PI - .48, Math.PI - .02, 5, 5); }
        return t;
      }]);
      else dinge.push([z, () => {
        let t = wagen(0) + wagen(1);
        if (f < 146) {
          const auf = weg(f, 138, 8), [X, Y] = K.p([-4, mische(-20 + rattert, 0, auf) - 10 * Math.sin(Math.PI * auf), mische(z + 16, zA, auf)]), g = K.g(mische(z + 16, zA, auf)), hl = weg(f, 104, 10);
          const an = zieht * (1 - los), arme = [{ winkel: [bremst ? 60 : 24, 14], hand: "offen" }, an > 0 ? { von: { winkel: [24, 14] }, nach: { zu: [this.griff[0] - 2 * g, this.griff[1]], hand: "faust" }, t: an, hand: "faust" } : { winkel: [24, 14] }].reverse();   // von hinten liegt [0] rechts, beim Hebel
          t += stelle({ wer: "dutt", x: X, y: Y, g, blick: 180, beine: fussstand(X, Y, g, 180), lehne: 0, vor: bremst ? 0 : 0.12 * Math.min(1, v / 20), huefte: [0, (v > 1 ? 1.5 + 0.8 * Math.sin(f * 1.05) : 0) + (bremst ? 4 : 0) + 4 * Math.sin(Math.PI * los)], arme, kopf: { neig: kippt }, strich: 5 }).svg;
        }
        t += wagen(2);
        if (bremst) for (const i of [-1, 1]) { const [a, b] = K.p([i * 34, 0, z - 10]); t += funken(a, b - 6, 34 + 8 * ((f * 5) % 3), 66 + 12 * ((f * 7) % 3), 0.02, 0.48, 5, 5); }
        return t;
      }]);
      // Mit dem Rad: zu Fuß bis vor das Tor, hinaufsehen, umdrehen. Das Tor bleibt zu, die Frist hat noch Platz.
      if (rad && f >= 146) { const G3 = { ab: 160, dauer: 34, von: zA, bis: TOR - 84, schritt: 30, x: 30, x2: 74 }, q = tiefgang(K, f < 160 ? 159 : f, G3); dinge.push([q.tief, () => stelle({ ...(f < 198 ? { ...q, arme: q.arme.map(a => ({ von: { winkel: [24, 14] }, nach: a, t: MENSCH.weich(anteil(f, 145, 10)) })) } : spiel(f, { ...q, beine: undefined, arme: HAENGT }, [[198, 9, { kopf: { neig: -5, dy: 2 } }], [222, 14, { blick: 20, augen: "punkt", kopf: { neig: 0 } }], [238, 10, { ...MIENE.froh, arme: hueften(q.x, q.y, q.g) }]])), wer: "dutt", strich: r1(K.dick(q.tief, 6)) }).svg]); }
      if (!rad && f >= 146) dinge.push([zf, () => {
        const g = P.g, an = f < 176 ? 0 : anteil(f, 176, 8) * (1 - anteil(f, 220, 9)), hand = [0, 1].map(i => ({ zu: [P.x + (i ? -1 : 1) * 25 * g, P.y - 72 * g], hand: "offen", lage: "hinten" }));
        let Q = { ...P, wer: "dutt", strich: r1(K.dick(zf, 6)) };
        if (f < 156) Q.arme = P.arme.map(q => ({ von: { winkel: [24, 14] }, nach: q, t: MENSCH.weich(anteil(f, 145, 10)) }));
        if (an > 0) Q.arme = f < 230 ? hand.map((h, i) => greif(h.zu, an, { hand: "offen", lage: "hinten" }, P.arme[i])) : Q.arme;
        if (f >= 184 && f < 230) Q = { ...Q, vor: 0.08, huefte: [Q.huefte[0], Q.huefte[1] + 3] };
        if (f >= 230) { const X = P.x, Y = P.y; Q = { ...spiel(f, { wer: "dutt", x: X, y: Y, g, blick: 180, ...MIENE.froh, arme: HAENGT }, [[230, 12, { blick: 20, augen: "punkt" }], [243, 9, { ...MIENE.froh, arme: hueften(X, Y, g) }]]), strich: r1(K.dick(zf, 6)) }; }
        return stelle(Q).svg;
      }]);
      dinge.sort((a, b) => b[0] - a[0]); for (const [, b] of dinge) s += b();
      this.g.innerHTML = s;
    }
  };
};
const p60tore = p60tore_(false), p60torerad = p60tore_(true);

/* ---- 578 Von unten durch den Gully --------------------------------------- */
const p60gully = (() => {
  const id = "p60j", X = 960, Y = 440, R0 = 330, RINGE = [1, 1.2, 1.46, 1.82, 2.34, 3.2, 4.8];
  return {
    n: 246,
    baue(svg) { svg.innerHTML = `<defs>${[0.6, 0.9, 1.2, 1.5, 1.8, 2.05].map((r, i) => ton(id + i, r)).join("")}<clipPath id="${id}o"><circle cx="${X}" cy="${Y}" r="${R0}"/></clipPath></defs><rect width="${W}" height="${H}" fill="${WEISS}"/><g></g>`; this.g = svg.lastElementChild; },
    zeige(f) {
      /* oben: Lampe an ab 108; unten: wir leuchten ab 150 zurück */
      const auf = weg(f, 10, 34), lampe = f >= 108, wir = f >= 152, SCHREI = 154;
      let s = "";
      // Schacht: Ringe, nach unten dunkler; mit Licht heller
      for (let i = RINGE.length - 1; i > 0; i--) { const t = Math.min(5, Math.max(0, i - 1 + (auf < 0.5 ? 1 : 0) - (lampe ? 2 : 0) - (wir ? 1 : 0))), r = RINGE[i] * R0; s += kreis(X, Y, r, wir && i < 4 ? PAPIER : `url(#${id}${t})`, r1(mische(4, 7, i / 6))); }
      for (let i = 0; i < 6; i++) { const a = RINGE[i] * R0, b = RINGE[i + 1] * R0, n = 14; let d = ""; for (let j = 0; j < n; j++) { const w = PI2 * (j + (i % 2) / 2) / n + 0.1; d += `M${r1(X + a * Math.cos(w))},${r1(Y + a * Math.sin(w))}L${r1(X + b * Math.cos(w))},${r1(Y + b * Math.sin(w))}`; } s += linie(d, r1(mische(3, 5, i / 6))); }
      // Steigeisen laufen links unten zum Loch hinauf, zwei Holme schließen am Rand ab
      const wL = 2.42, st0 = [Math.cos(wL), Math.sin(wL)], quer = [-st0[1], st0[0]], S = (k, q) => [X + R0 * k * st0[0] + quer[0] * q * k, Y + R0 * k * st0[1] + quer[1] * q * k];
      for (const m of [[13, INK], [0, WEISS]]) { for (const q of [-52, 52]) for (let i = 0; i < 10; i++) { const a = 1.04 + i * 0.36, b = a + 0.36; s += zug([S(a, q), S(b, q)], r1(7 * a + m[0]), m[1]); } for (let i = 0; i < 9; i++) { const k = 1.04 * 1.17 ** i; s += zug([S(k, -52), S(k, 52)], r1(7 * k + m[0]), m[1]); } }
      // Öffnung: Himmel, runde Wolke, Köpfe, Deckel
      s += kreis(X, Y, R0, PAPIER, 0); let o = NATUR.wolke(X - 150 + f * 0.7, Y - 60, 300, { strich: 4 });
      // die Lampe in der Hand der mittleren Person: Griff in der Faust, der Schirm darüber
      const lx = 1 - weg(f, 92, 12) + weg(f, SCHREI, 6), LP = [X + 158 + 20 * lx, Y + 122 + 260 * lx];
      const lampenbild = (a, b) => eck(a - 15, b + 26, 30, 76, INK, 5) + kreis(a, b, 46, INK, 5) + kreis(a, b, 32, lampe ? PAPIER : `url(#${id}2)`, 0) + kreis(a, b, 11, WEISS, 4) + (lampe ? funken(a, b, 58, 86, 0.52, 0.98, 7, 6) : "");
      const kopf = (nr, wer, w, ab, tief, wieder) => {
        const rein = weg(f, ab, 14), weg_ = f >= SCHREI ? weg(f, SCHREI + nr * 2, 6) : 0, zur = weg(f, wieder, 14), d = mische(640, tief, f < SCHREI ? rein : f < wieder ? 1 - weg_ : zur) ;
        const a = w * Math.PI / 180, g = 5.7, x = X - Math.sin(a) * d, y = Y + Math.cos(a) * d;
        let M = f < 108 ? MIENE.ruhig : f < SCHREI - 2 ? { ...MIENE.ratlos } : f < wieder ? MIENE.staunt : f < wieder + 20 ? MIENE.staunt : MIENE.froh; const nick = f < SCHREI ? 4 * Math.sin((f - ab) * 0.07 + nr) : f > wieder + 20 ? 5 * Math.sin((f - wieder) * 0.24) : 0;
        /* Die ganze Figur beugt sich über das Loch, der Rand schneidet sie ab: Kopf, Schultern und Arme gehören zusammen */
        const arme = nr ? [{ winkel: [18, -6] }, { winkel: [18, -6] }] : [{ winkel: [18, -6] }, lx < 1 ? { zu: [LP[0] - x, LP[1] + 44 - y], hand: "faust", lage: "hinten", haelt: true } : { winkel: [18, -6] }];
        return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${w})">${stelle({ wer, blick: 0, ...M, x: 0, y: 81.4 * g, g, arme, kopf: { neig: nick }, lid: MENSCH.lid(f, nr * 5), strich: 6, ding: nr || lx >= 1 ? "" : lampenbild(LP[0] - x, LP[1] - y) }).svg}</g>`;
      };
      o += kopf(1, "vollbart", 112, 64, 172, 206) + kopf(2, "pferdeschwanz", -112, 80, 172, 214) + kopf(0, "halbglatze", 0, 48, 150, 194);
      if (auf < 0.99) { const dx = X + 700 * auf, dy = Y - 60 * auf; o += kreis(dx, dy, R0 + 14, `url(#${id}4)`, 7) + kreis(dx, dy, R0 * 0.82, `url(#${id}3)`, 5) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = PI2 * i / 8; return kreis(dx + R0 * 0.56 * Math.cos(a), dy + R0 * 0.56 * Math.sin(a), 24, PAPIER, 5); }).join("") + kreis(dx, dy, 30, PAPIER, 5); }
      s += `<g clip-path="url(#${id}o)">${o}</g>` + kreis(X, Y, R0, "none", 7);
      // unsere Lampe: Hand von unten rechts, der grüne Ring leuchtet
      if (f >= 128) {
        const h = weg(f, 128, 18), hx = 1420, hy = mische(1500, 800, h) + 4 * Math.sin(f * 0.1) * h, w = -28, H_ = handZeichnen({ haltung: "griff", ansicht: "ruecken", an: "griff", x: 0, y: 60, g: 0.62, dreh: 14, arm: 900, strich: 7, vor: [0, 1, 2, 3, "daumen"] });
        s += `<g transform="translate(${hx} ${r1(hy)}) rotate(${w})">${H_.ganz}${eck(-42, -90, 84, 250, WEISS, 7)}${vieleck([[-42, -90], [42, -90], [76, -160], [-76, -160]], WEISS, 7)}${eck(-82, -196, 164, 38, wir ? GRUEN : WEISS, 7)}${H_.vorn}${wir ? linie("M-60,-226L-84,-290M0,-232V-306M60,-226L84,-290", 7) : ""}</g>`;
      }
      this.g.innerHTML = s;
    }
  };
})();

/* ---- 579 Zebrastreifen bis zum Horizont ---------------------------------- */
const p60zebra = (() => {
  const id = "p60k", B = 190, JE = 96, BANK = 1560, AMPEL = 1650;
  return {
    n: 258,
    baue(svg) { svg.innerHTML = `<defs>${ton(id + "1", 0.8)}${ton(id + "2", 1.3)}${ton(id + "3", 1.7)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; this.g = svg.lastElementChild; },
    zeige(f) {
      const A = { ab: 14, dauer: 146, von: 330, bis: BANK - 78, x: 0, x2: -34, schritt: 39, eile: 1.3 }, t = klemm((f - 16) / 148, 0, 1), e = t < 0.1 ? t * t / 0.18 : t > 0.88 ? 1 - (1 - t) * (1 - t) / 0.2112 * 0.99 : (t - 0.05) / 0.89, cam = mische(0, BANK - 400, klemm(e, 0, 1)), K = kamera({ y: mische(-215, -150, klemm(e, 0, 1)), z: cam, F: 900, vy: 400 }), FERN = cam + 9000;
      const gruen = f < 136 || f >= 214;
      let s = K.fl([[-B - 26, 0, cam], [B + 26, 0, cam], [B + 26, 0, FERN], [-B - 26, 0, FERN]], `url(#${id}1)`, 0);
      for (const x of [-1, 1]) s += K.li([x * (B + 26), 0, cam], [x * (B + 26), 0, FERN], 5);
      for (let k = Math.floor((cam + 5200) / JE); k >= Math.floor((cam + 24) / JE) - 1; k--) { const z = k * JE; if (z + 56 - cam < 26) continue; s += K.fl([[-B, 0, z], [B, 0, z], [B, 0, z + 56], [-B, 0, z + 56]], WEISS, z - cam < 1900 ? 5 : 0); }
      // Wolken über der Straße, rund
      s += NATUR.wolke(330, 190, 330, { strich: 5 }) + NATUR.wolke(1510, 130, 260, { strich: 5 });
      const dinge = [];
      // Verkehrsinsel mit Ampel und Bank
      dinge.push([AMPEL + 60, () => { const z0 = BANK - 60, z1 = AMPEL + 60; return K.fl([[-180, -7, z0], [180, -7, z0], [180, -7, z1], [-180, -7, z1]], PAPIER, 6) + K.fl([[-180, 0, z0], [180, 0, z0], [180, -7, z0], [-180, -7, z0]], WEISS, 5); }]);
      dinge.push([AMPEL, () => { const x = 104, e_ = (a, b, c, d, fill, w = 6) => K.fl([[a, b, AMPEL], [a + c, b, AMPEL], [a + c, b + d, AMPEL], [a, b + d, AMPEL]], fill, w), g = K.g(AMPEL), [cx, cy] = K.p([x, -178, AMPEL]), w = r1(K.dick(AMPEL, 5)); let q = e_(x - 4, -150, 8, 144, WEISS) + e_(x - 11, -14, 22, 8, WEISS) + e_(x - 24, -232, 48, 84, INK);
        q += kreis(cx, K.p([x, -211, AMPEL])[1], 15 * g, gruen ? WEISS : `url(#${id}3)`, w) + kreis(cx, K.p([x, -171, AMPEL])[1], 15 * g, gruen ? GRUEN : WEISS, w); if (gruen) q += funken(cx, K.p([x, -171, AMPEL])[1], 29 * g, 38 * g, -0.2, 0.2, 4, w) ; return q; }]);
      dinge.push([BANK + 1, () => { const e_ = (z, a, b, c, d, w = 6) => K.fl([[a, b, z], [a + c, b, z], [a + c, b + d, z], [a, b + d, z]], WEISS, w); return e_(BANK + 24, -96, -62, 6, 56) + e_(BANK + 24, 54, -62, 6, 56) + e_(BANK + 24, -104, -64, 172, 11) + e_(BANK + 24, -104, -48, 172, 11); }]);
      dinge.push([BANK, () => { const e_ = (z, a, b, c, d, w = 6) => K.fl([[a, b, z], [a + c, b, z], [a + c, b + d, z], [a, b + d, z]], WEISS, w); return e_(BANK - 12, -94, -28, 7, 21) + e_(BANK - 12, 52, -28, 7, 21) + K.fl([[-104, -30, BANK - 12], [68, -30, BANK - 12], [68, -30, BANK + 22], [-104, -30, BANK + 22]], WEISS, 6) + e_(BANK - 12, -104, -30, 172, 6); }]);
      // die Figur: geht, schaut zur Ampel, dreht um, setzt sich
      let P, zf = f < 160 ? tiefgang(K, f, A).tief : BANK - 78;
      if (f < 160) P = { ...tiefgang(K, f, A), wer: "halbglatze", kopf: { neig: 2 * Math.sin(f * 0.05) } };
      else {
        const setzt = MENSCH.weich(anteil(f, 184, 16)), zs = mische(BANK - 78, BANK - 22, setzt); zf = zs; const q = K.p([-34, 0, BANK - 50]), sitzY = K.p([-34, -30, BANK - 4]), stehY = K.p([-34, 0, BANK - 78]), g = K.g(zs);
        const X = q[0], Yf = mische(stehY[1], K.p([0, 0, BANK - 34])[1], setzt);
        let R = spiel(f, { wer: "halbglatze", x: X, y: Yf, g, blick: 180, saat: 3, ...MIENE.sorge, arme: HAENGT }, [[164, 14, { blick: 0 }], [184, 10, MIENE.muehe], [202, 8, { ...MIENE.ruhig }], [220, 7, { ...MIENE.ratlos, kopf: { neig: 5 } }], [232, 9, { ...MIENE.froh, kopf: { neig: 0 } }]]);
        R.beine = fussstand(X, Yf, g, R.blick); if (setzt > 0) { const S = stelle({ ...R, x: X, y: Yf }); R = { ...R, huefte: [0, 12 * setzt], beine: [-1, 1].map(i => ({ fuss: [X + i * mische(7.5, 9, setzt) * g, Yf] })) }; const ruht = [-1, 1].map(i => ({ zu: [X + i * 12 * g, Yf - 27 * g], hand: "locker", lage: "vorn" })); R.arme = ruht.map(r => greif(r.zu, setzt, { hand: "locker", lage: "vorn" })); }
        if (f >= 224) { const u = MENSCH.weich(anteil(f, 224, 9)), wi = 8 * Math.sin((f - 233) * 0.35) * (f > 233 ? 1 : 0); R.arme[1] = { von: R.arme[1], nach: { winkel: [130 + wi, 18], hand: "offen" }, t: u, hand: "offen" }; }
        P = R;
      }
      dinge.push([f < 184 ? zf : BANK - 13, () => stelle({ ...P, strich: r1(klemm(K.dick(zf, 6), 2.4, 6)) }).svg]);
      dinge.sort((a, b) => b[0] - a[0]); for (const [, b] of dinge) s += b();
      this.g.innerHTML = s;
    }
  };
})();

/* ---- 580 Schlucht zwischen den Seiten ------------------------------------ */
const p60seiten = (() => {
  const id = "p60l", NAH = 90, LANG = 1160, HO = 620, X0 = 330;
  return {
    n: 252,
    baue(svg) { svg.innerHTML = `<defs>${ton(id + "1", 0.8)}${ton(id + "2", 1.2)}${ton(id + "3", 1.8)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; this.g = svg.lastElementChild; },
    zeige(f) {
      const t = klemm((f - 16) / 104, 0, 1), e = weg(f, 14, 112), ZE = 1010, A = { ab: 16, dauer: 104, von: 330, bis: ZE, schritt: 48, x: 0 }, zz = tiefgang(kamera({}), f, A).tief, cam = zz - 330 - 60 * weg(f, 14, 60) - 90 * weg(f, 124, 16) + 130 * weg(f, 186, 34), K = kamera({ y: mische(-150, -125, e), z: cam, F: 900, vy: 440 });
      /* Winkel der Seiten: 0 zu (Spalt), dann aufgedrückt; Angel nah bei uns */
      const RUCK = [128, 142], drueckt = 0.035 * weg(f, 130, 9) + 0.045 * weg(f, 142, 9) + 1.5 * anteil(f, 152, 48) ** 2.2, W0 = Math.asin((X0 - 20) / LANG), a = -W0 + drueckt;
      const wand = seite => (u, y) => [seite * (X0 + LANG * u * Math.sin(a)), y, NAH + LANG * u * Math.cos(a)];
      let s = "";
      // dahinter: die nächste Doppelseite, ein Trieb faltet sich aus der Mitte
      const ZH = 1560, Bh = 640, Hh = 700, auf = drueckt > 0.2;
      s += K.fl([[-700, 0, cam], [700, 0, cam], [700, 0, ZH - 40], [-700, 0, ZH - 40]], WEISS, 5);
      for (const i of [-1, 1]) { s += K.fl([[0, 0, ZH], [i * Bh, 0, ZH - 70], [i * Bh, -Hh, ZH - 70], [0, -Hh, ZH]], WEISS, 6); for (let r = 0; r < 5; r++) s += K.li([i * 330, -90 - r * 34, ZH - 36], [i * (r === 4 ? 470 : 570), -90 - r * 34, ZH - 62], 4); s += K.fl([[i * 330, -300, ZH - 36], [i * 570, -300, ZH - 62], [i * 570, -500, ZH - 62], [i * 330, -500, ZH - 36]], `url(#${id}1)`, 5); }
      s += K.li([0, 0, ZH], [0, -Hh, ZH], 6);
      if (auf) { const w = weg(f, 168, 40), b = K.p([0, 0, ZH - 90]), g = K.g(ZH - 90), T = (x, y) => [b[0] + x * g, b[1] - y * g], stiel = [T(0, 0), T(-10 * w, 150 * w), T(8 * w, 300 * w), T(0, 420 * w)], blatt = (p, i, l) => { const q = v => [p[0] + i * v[0] * l * g, p[1] - v[1] * l * g]; return flaeche(`M${ecken([p])}Q${ecken([q([0.25, 0.75])])} ${ecken([q([1, 0.72])])}Q${ecken([q([0.95, 0.02])])} ${ecken([p])}Z`, GRUEN, 6) + linie(`M${ecken([p])}Q${ecken([q([0.45, 0.3])])} ${ecken([q([0.8, 0.56])])}`, 4); };
        if (w > 0.02) { s += zug(weichZug(stiel), 13 * g + 9, INK) + zug(weichZug(stiel), 13 * g - 3, GRUEN); s += blatt(stiel[1], -1, 130 * weg(f, 178, 20)) + blatt(stiel[2], 1, 150 * weg(f, 186, 20)) + blatt(stiel[3], -1, 110 * weg(f, 194, 18)) + blatt(stiel[3], 1, 110 * weg(f, 198, 18)); s += vieleck([T(-46, 0), T(46, 0), T(34, 34), T(-34, 34)], WEISS, 5); } }
      // Figur geht zum Spalt und drückt beide Seiten auf
      let P = { ...tiefgang(K, f, A), wer: "pferdeschwanz" }; const zf = P.tief, g = P.g;
      if (f >= 118) {
        const an = MENSCH.weich(anteil(f, 118, 10)), los = MENSCH.weich(anteil(f, 156, 12)), uF = klemm((zf + 8 - NAH) / (LANG * Math.cos(a)), 0, 1), hand = [1, -1].map(i => { const q = K.p(wand(i)(uF, -62)); return { zu: [P.x + i * klemm(Math.abs(q[0] - P.x) + 1 * g, 25 * g, 37 * g), P.y - 60 * g], hand: "offen", lage: "vorn" }; });
        P.arme = hand.map((h, i) => los > 0 ? { von: h, nach: { winkel: [70, 14], hand: "offen" }, t: los, hand: "offen" } : greif(h.zu, an, { hand: "offen", lage: "vorn" }, P.arme[i]));
        if (f < 156) P.huefte = [0, 3 * an + 2 * (Math.sin(Math.PI * anteil(f, 128, 14)) + Math.sin(Math.PI * anteil(f, 142, 14)))];
        if (f >= 198) { const R = spiel(f, { wer: "pferdeschwanz", x: P.x, y: P.y, g, blick: 180, ...MIENE.froh, arme: [{ winkel: [70, 14], hand: "offen" }, { winkel: [70, 14], hand: "offen" }] }, [[198, 8, { arme: HAENGT }], [206, 14, { blick: 30, augen: "punkt" }], [219, 9, { arme: [{ winkel: [40, 10], hand: "offen" }, { winkel: [118, 10], hand: "offen" }] }], [226, 8, MIENE.froh]]); P = { ...P, ...R, beine: undefined }; }
      }
      const figur = stelle({ ...P, strich: r1(klemm(K.dick(zf, 6), 2.4, 6)) }).svg;
      // die beiden Seitenwände mit Zeilen und Bildern
      let w_ = "";
      for (const i of [-1, 1]) {
        const Q = wand(i), dick = 16; if (K.vorn(Q(1, 0)[2]) || Q(1, 0)[2] - cam > -200) {
          const [ex, , ez] = Q(1, 0); w_ += K.fl([Q(1, 0), [ex + i * dick, 0, ez + 4], [ex + i * dick, -HO, ez + 4], Q(1, -HO)], WEISS, 5) + K.fl([Q(0, 0), Q(1, 0), Q(1, -HO), Q(0, -HO)], i < 0 ? WEISS : `url(#${id}1)`, 7);
          for (let c = 0; c < 4; c++) { const u0 = 0.05 + c * 0.24, u1 = u0 + 0.19; for (let r = 0; r < 12; r++) { const y = -60 - r * 44, bild = (c + (i > 0 ? 1 : 0)) % 2 === 0 && r >= 6; if (bild) continue; w_ += K.li(Q(u0, y), Q(r % 6 === 0 ? mische(u0, u1, 0.55) : u1, y), 5); }
            if ((c + (i > 0 ? 1 : 0)) % 2 === 0) { w_ += K.fl([Q(u0, -330), Q(u1, -330), Q(u1, -560), Q(u0, -560)], WEISS, 5) + K.fl([Q(u0 + 0.02, -345), Q(u1 - 0.02, -345), Q((u0 + u1) / 2 + 0.02, -500)], `url(#${id}2)`, 5) + K.fl([Q(u0 + 0.06, -345), Q(u1 - 0.02, -345), Q(u1 - 0.05, -430)], WEISS, 5); } }
        }
      }
      // heller Spalt: Strahlen, solange er zu ist
      s += w_;
      s += figur;
      this.g.innerHTML = s;
    }
  };
})();

/* ---- 843 Gullydeckel anheben: Schnitt durch die Straße ------------------------------
   Oben heben zwei Leute den Deckel, dann fährt der Blick den Schacht hinunter; unten blinzeln vier Unterlagen ins Licht */
const p60deckel = (() => {
  const id = "p60m", Y = 800, X = 960, KY = 1500, BO = 1940;
  const auge = (x, y, r, zu, bx = 0, by = -0.5) => zu ? linie(`M${r1(x - r)},${r1(y)}h${2 * r}`, 6) : kreis(x, y, r, WEISS, 5) + kreis(x + bx * r * 0.5, y + by * r * 0.5, r * 0.42, INK, 0);
  const fuesse = (x, b) => linie(`M${x - b},${BO - 34}V${BO}h-20M${x + b},${BO - 34}V${BO}h20`, 7);
  return {
    n: 250,
    baue(svg) {
      let s = "";
      // Haus hinter der Straße, flach
      s += eck(250, 250, 420, Y - 250, WEISS, 5) + vieleck([[220, 250], [700, 250], [640, 130], [280, 130]], `url(#${id}2)`, 5) + eck(310, 330, 110, 140) + linie("M365,330v140M310,400h110", 4) + eck(500, 330, 110, 140) + linie("M555,330v140M500,400h110", 4) + eck(395, 560, 130, Y - 560, WEISS, 5) + kreis(500, 690, 7, INK, 0) + eck(1560, 420, 14, Y - 420, WEISS, 5) + vieleck([[1530, 420], [1604, 420], [1590, 350], [1544, 350]], WEISS, 5) + NATUR.wolke(1240, 190, 330, { strich: 5 });
      // Straße im Schnitt: Belag, Erdreich mit Steinen, Schacht, Kammer
      s += eck(-10, Y, 1940, 1400, `url(#${id}1)`, 5) + eck(-10, Y, 1940, 46, WEISS, 5); for (let i = 0; i < 24; i++) { const x = 60 + zufall(i * 7 + 1) * 1800, y = Y + 90 + zufall(i * 3 + 2) * 560; if (Math.abs(x - X) > 230) s += eck(x, y, 34 + 40 * zufall(i), 22 + 22 * zufall(i * 5), WEISS, 4); }
      s += eck(X - 176, Y, 352, KY - Y + 10, WEISS, 5); for (let y = Y + 46, i = 0; y < KY; y += 58, i++) s += linie(`M${X - 176},${y}h36M${X + 140},${y}h36`, 4);
      s += eck(230, KY, 1460, BO - KY + 40, WEISS, 6);
      svg.innerHTML = `<defs>${ton(id + "1", 1.1)}${ton(id + "2", 1.4)}<clipPath id="${id}k"><path d="M${X - 140},${Y}H${X + 140}V${KY + 40}H1650V${BO}H270V${KY + 40}H${X - 140}Z"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g>${s}<g></g></g>`;
      this.cam = svg.lastElementChild; this.g = this.cam.lastElementChild;
    },
    zeige(f) {
      const HEB = 40, u = weg(f, HEB, 34), cam = 1080 * (() => { const t = klemm((f - 116) / 58, 0, 1); return t * t * (3 - 2 * t); })(), da = f >= HEB + 6; let s = "";
      this.cam.setAttribute("transform", `translate(0 ${r1(-cam)})`);
      // Schacht und Kammer: schwarz, solange der Deckel liegt; danach fällt Licht hinein
      s += `<path d="M${X - 140},${Y}H${X + 140}V${KY + 40}H1650V${BO}H270V${KY + 40}H${X - 140}Z" fill="${INK}" stroke="${INK}" stroke-width="5"/>`;
      if (da) { const t = klemm((f - HEB - 6) / 16, 0, 1), y1 = mische(Y, BO, t); s += `<g clip-path="url(#${id}k)"><rect x="${X - 140}" y="${Y}" width="280" height="${r1(Math.min(y1, KY + 40) - Y)}" fill="${PAPIER}"/>${y1 > KY + 40 ? `<polygon points="${ecken([[X - 140, KY + 40], [X + 140, KY + 40], [X + mische(140, 690, (y1 - KY) / (BO - KY)), y1], [X - mische(140, 690, (y1 - KY) / (BO - KY)), y1]])}" fill="${PAPIER}"/>` : ""}</g>`; }
      for (let y = Y + 100; y < KY + 30; y += 84) s += eck(X - 58, y, 116, 14, WEISS, 4);
      // vier Unterlagen stehen in einer Reihe
      const zu = (i, k) => f < 178 + i * 7 || (f > 192 + i * 7 && f < 198 + i * 7) || (f > 206 + i * 5 && f < 211 + i * 5) || k, a = (x, y, r, i) => auge(x - r * 1.35, y, r, zu(i), (X - x) / 500) + auge(x + r * 1.35, y, r, zu(i), (X - x) / 500);
      if (da) {
        s += fuesse(440, 66) + eck(320, 1650, 240, 256, WEISS, 6) + eck(320, 1650, 240, 44, INK, 6) + [344, 372, 400].map(x => kreis(x, 1672, 8, WEISS, 0)).join("") + a(440, 1770, 24, 0) + linie("M356,1850h168M356,1876h110", 5);
        s += fuesse(780, 66) + vieleck([[650, 1676], [736, 1654], [824, 1676], [910, 1654], [910, 1884], [824, 1906], [736, 1884], [650, 1906]], WEISS, 6) + linie("M736,1654v230M824,1676v230", 4) + linie("M652,1862q60,-40 84,-10t88,-20t86,-20", 5) + eck(846, 1700, 34, 34, GRUEN, 5) + a(780, 1756, 24, 1);
        s += fuesse(1130, 80); for (let i = 0; i < 6; i++) s += eck(1004 + [0, 10, -6, 8, -4, 4][i], 1866 - i * 32, 252, 32, WEISS, 5); s += vieleck([[1012, 1706], [1262, 1706], [1230, 1640], [1044, 1640]], WEISS, 5) + linie("M1090,1690v-28h48v28M1138,1676h56", 4) + a(1130, 1790, 24, 2);
        s += fuesse(1470, 60) + eck(1370, 1590, 200, 316, INK, 6) + eck(1566, 1604, 44, 290, WEISS, 5) + linie("M1578,1606v286M1590,1606v286M1600,1606v286", 3) + eck(1404, 1626, 132, 54, WEISS, 0) + a(1470, 1760, 24, 3);
      }
      // Deckel und die beiden, die ihn heben
      const dy = Y - 4 - 168 * u, wack = u > 0 && u < 1 ? 1.6 * Math.sin(f * 0.8) : 0, g = 4.2, lehn = mische(16, 3, u), arme = q => [0, 1].map(i => ({ zu: [X + q * (172 - 8 * i), dy + 8], hand: "faust" })), M = f < HEB ? MIENE.ernst : u < 0.95 ? MIENE.muehe : f < 104 ? MIENE.staunt : MIENE.froh, seh = f < HEB ? [0.5, 0.6] : u < 0.95 ? undefined : [0.6, 0.9];
      const p = (wer, q, saat) => { const x = X + q * 262, h = (1 - u) * 24; return stelle({ wer, x, y: Y + 6, g, blick: q < 0 ? 90 : 270, ...M, seh, arme: arme(q), lehne: lehn, kruemme: mische(30, 4, u), huefte: [-q * h * -0.25, h], beine: fussstand(x, Y + 6, g, q < 0 ? 90 : 270), kopf: { neig: 8 }, lid: MENSCH.lid(f, saat) }).svg; };
      s += p("grau-gewellt", -1, 2) + p("locs", 1, 5) + `<g transform="rotate(${r1(wack)} ${X} ${r1(dy)})">${eck(X - 172, dy - 4, 344, 30, INK, 5)}${linie(`M${X - 120},${r1(dy + 11)}h240`, 0)}${[-96, -32, 32, 96].map(d => eck(X + d - 16, dy + 6, 32, 10, WEISS, 0)).join("")}</g>`;
      this.g.innerHTML = s;
    }
  };
})();

Object.assign(EFFEKTE, { p60brunnen, p60regal, p60tueren, p60kasten, p60tisch, p60auge, p60server, p60rohr, p60tore, p60gully, p60zebra, p60seiten });
Object.assign(EFFEKTE, { p60brunnen, p60regal, p60tueren, p60kasten, p60tisch, p60auge, p60server, p60rohr, p60tore, p60torerad, p60gully, p60zebra, p60seiten, p60deckel });
}
