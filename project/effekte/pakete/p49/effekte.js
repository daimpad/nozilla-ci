/* Paket 49: Aufbruch und Notfall. Aufbau: EFFEKTE.md, Bauweise. Figuren: MENSCH, Natur: NATUR */
"use strict";
{
/* ---- Zeichnen ---- */
const st = (w = 5, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}`;
const viereck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${st(w)}${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${st(w)}${mehr}/>`;
const rund = ' stroke-linecap="round"';
const vieleck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}"${st(w)}/>`;
const flaeche = (d, fill = WEISS, w = 5, mehr = "") => `<path d="${d}" fill="${fill}"${st(w)}${mehr}/>`;
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}"${w ? st(w) : ""}/>`;
const punkt = (x, y, r) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${INK}"/>`;
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const bei = (x, y, inhalt, w = 0, s = 1, t = s) => `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}${s !== 1 || t !== 1 ? ` scale(${r1(s * 1000) / 1000} ${r1(t * 1000) / 1000})` : ""}">${inhalt}</g>`;
const grund = id => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>`;
/* Ebenen von hinten nach vorn anlegen: this.name je Eintrag */
const ebenen = (o, svg, id, ...namen) => { svg.innerHTML = grund(id) + namen.map(n => `<g class="${n}"></g>`).join(""); for (const n of namen) o[n] = svg.querySelector("." + n); };
/* weiche Kurve durch Punkte (Catmull-Rom) */
function kurve(p, zu) {
  const n = p.length, q = i => zu ? p[(i + n) % n] : p[Math.min(Math.max(i, 0), n - 1)];
  let d = "M" + ecken([p[0]]);
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    d += "C" + ecken([[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]);
  }
  return d + (zu ? "Z" : "");
}
/* Schlauch, Seil, Rohr: gleich breiter Zug mit Tintenrand */
const schlauch = (d, b, w = 5, farbe = WEISS) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(b + w)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${farbe}" stroke-width="${r1(b - w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
/* Rauch, Schaum, Staub: Kreise [x, y, r], die zu einer Wolke mit gemeinsamem Rand verschmelzen */
const schwaden = (l, w = 5, fill = WEISS) => l.filter(c => c[2] > w).map(([x, y, r]) => punkt(x, y, r + w / 2)).join("") + l.filter(c => c[2] > w).map(([x, y, r]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r - w / 2)}" fill="${fill}"/>`).join("");

/* ---- Zeit ---- */
const sanft = t => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };
const gleit = (f, ab, n) => sanft((f - ab) / n);
const plopp = (f, ab, n = 12) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : haus(t) + 0.09 * Math.sin(Math.PI * t); };
/* fällt beschleunigt von a nach b und federt zweimal kurz nach */
function fall(f, ab, n, a, b, feder = 0.12) {
  if (f <= ab) return a;
  const t = (f - ab) / n, h = b - a;
  if (t < 1) return a + h * t * t;
  if (t < 1.5) return b - h * feder * 4 * (t - 1) * 2 * (1 - (t - 1) * 2);
  if (t < 1.8) return b - h * feder * 0.3 * 4 * ((t - 1.5) / 0.3) * (1 - (t - 1.5) / 0.3);
  return b;
}
/* Wurf von a nach b, Scheitel h über der Geraden */
const wurf = (a, b, h, t) => [mische(a[0], b[0], t), mische(a[1], b[1], t) - 4 * h * t * (1 - t)];
/* Ausschlag, der abklingt */
const feder = (f, ab, weite, takt = 0.8, dauer = 14) => f < ab ? 0 : weite * Math.sin((f - ab) * takt) * Math.exp(-(f - ab) / dauer * 2);

/* ---- Figuren ---- */
/* Füße im ruhigen Stand, je Blickrichtung */
function fuesse(x, y, blick, g) {
  const a = blick * Math.PI / 180, s1 = Math.sin(a), c1 = Math.cos(a), q = Math.abs(s1), v = s1 < -0.01 ? -1 : 1;
  return [0, 1].map(i => { const s = i ? 1 : -1, nah = s * s1 < 0 ? 1 : -1; return { fuss: [x + (q > 0.9 ? 0 : s * 8.5 * c1 + (q > 0.1 ? nah * -2 * v * q : 0)) * g, y - (nah < 0 ? 3 * q * g : 0)], winkel: 0 }; });
}
/* Drehbuch einer Figur. akte, der Reihe nach:
     ["geh", ab, zielX, { lauf, y, mit }]    gehen; mit(s): was dabei anders ist als beim leeren Gang (tragen)
     ["dreh", ab, blick, n]                  umdrehen, ein Fuß nach dem anderen
     ["tu", ab, haltung, n]                  Übergang in eine Haltung (Angaben von MENSCH oder Funktion von s)
     ["schritt", ab, zielX oder [x, y], n]   ein einzelner Schritt, auch hinauf oder hinab
   Gibt die Angaben für MENSCH.stelle zurück. */
function person(f, { x, y, blick = 0, g = 3, wer = "", saat = 1, strich: w = 5, takt, ...haltung }, akte) {
  let s = { x, y, blick, beine: fuesse(x, y, blick, g) }, p = haltung;
  const um = (ab, n, ziel, blick1, x1, y1 = s.y) => {        // Füße nacheinander heben und versetzen
    const t = anteil(f, ab, n), her = s.beine, b0 = s.blick, x0 = s.x, y0 = s.y;
    s = { ...s, x: mische(x0, x1, sanft(t)), y: mische(y0, y1, sanft(t)), blick: b0 + ((blick1 - b0 + 540) % 360 - 180) * sanft(t), beine: [0, 1].map(i => { const u = sanft((t - (i ? 0.42 : 0)) / 0.58), h = Math.sin(Math.PI * u) * 3.2 * g, a = her[i].fuss, b = ziel[i].fuss; return { fuss: [mische(a[0], b[0], u), mische(a[1], b[1], u) - (t < 1 ? h : 0)], winkel: t < 1 ? 14 * Math.sin(Math.PI * u) : 0 }; }) };
    s.wende = t < 1 ? [b0, blick1, sanft(t)] : null;
    if (t >= 1) s.blick = ((blick1 % 360) + 360) % 360;
  };
  for (const [art, ab, ziel, n] of akte) {
    if (f < ab) break;
    if (art === "geh") {
      const vorher = p, o = n || {}, y1 = o.y ?? s.y, th = o.blick ?? (ziel < s.x ? 270 : 90), wende = Math.abs((th - s.blick + 540) % 360 - 180) > 4 ? 8 : 0, a = { von: [s.x, s.y], bis: [ziel, y1], ab: ab + wende, g, lauf: o.lauf, takt: o.takt ?? takt, blick: th, erster: o.erster || 0 };
      if (!a.takt) delete a.takt;
      if (wende) um(ab, wende, MENSCH.gang(ab, a).beine, th, s.x);
      if (f >= ab + wende) {
        const q = MENSCH.gang(f, a), { x: gx, y: gy, beine, blick: gb, unterwegs, dauer, ...rest } = q;
        s = { x: gx, y: gy, blick: gb, beine, unterwegs, wende: null, da: ab + wende + dauer };
        p = MENSCH.misch(p, { ...haltung, ...rest }, sanft((f - ab - wende) / 8));
      }
      if (o.mit) { const m = { ...p, ...o.mit(s, f) }; m.arme = (m.arme || []).map((q, i) => q || (p.arme || [])[i]); p = ab <= 0 ? m : MENSCH.misch(vorher, m, sanft((f - ab + 1) / 7)); }
    } else if (art === "dreh") um(ab, n || 10, fuesse(s.x, s.y, ziel, g), ziel, s.x);
    else if (art === "schritt") { const [zx, zy = s.y] = [].concat(ziel); um(ab, n || 12, fuesse(zx, zy, s.blick, g), s.blick, zx, zy); }
    else p = MENSCH.misch(p, { ...haltung, ...(typeof ziel === "function" ? ziel(s, f) : ziel) }, sanft((f - ab) / (n || 10)));
  }
  const P = { lid: MENSCH.lid(f, saat), ...p, x: s.x, y: s.y, blick: s.blick, beine: p.beine || s.beine, unterwegs: s.unterwegs, g, wer, strich: w };
  return s.wende ? MENSCH.wendet(P, ...s.wende) : P;
}
/* Beine aus Winkeln in Füße auf festen Punkten umrechnen, damit sich beides mischen lässt */
function mitFuessen(p) {
  if (!p.beine || !p.beine.some(b => Array.isArray(b.winkel))) return p;
  const g = p.g || 3, a = (p.blick || 0) * Math.PI / 180, s1 = Math.sin(a), c1 = Math.cos(a), v = s1 < -0.01 ? -1 : 1, sohle = 5.6 + 1.1 * c1 * Math.abs(c1), F = MENSCH.stelle(p).fuesse;
  return { ...p, beine: p.beine.map((b, i) => {
    if (!Array.isArray(b.winkel)) return b;
    const wk = b.fusswinkel ?? b.winkel[1] - b.winkel[0], um = (wk > 0 ? 7 : -3) * v * Math.abs(s1), w = Math.abs(s1) > 0.3 ? wk * v * Math.PI / 180 : 0, ex = -um * Math.cos(w) + sohle * Math.sin(w), ey = -um * Math.sin(w) - sohle * Math.cos(w);
    return { fuss: [F[i][0] - (um + ex) * g, F[i][1] - (sohle + ey) * g], winkel: wk };
  }) };
}
/* wie MENSCH.misch, auch zwischen Beinen aus Winkeln und Beinen mit festen Füßen */
const ueber = (p, q, t) => t <= 0 ? p : t >= 1 ? q : MENSCH.misch(mitFuessen(p), mitFuessen({ x: p.x, y: p.y, blick: p.blick, g: p.g, ...q }), t);
/* q nur dort über p legen, wo es etwas angibt, zu t Teilen */
const dazu = (p, q, t = 1) => ueber(p, { ...p, ...q }, t);
/* wie lange ein Gang dauert */
const dauer = (von, bis, g = 3, o = {}) => MENSCH.gang(0, { von, bis, g, ...o }).dauer;

/* zwei Haltungen gleicher Bauart (Arme und Beine als winkel) Zahl für Zahl mischen: Der Arm geht den Weg, den die Winkel nennen */
const zahl = (p, q, t) => t <= 0 ? p : t >= 1 ? q : typeof p === "number" && typeof q === "number" ? mische(p, q, t) : Array.isArray(p) && Array.isArray(q) ? p.map((v, i) => zahl(v, q[i], t)) : p && q && typeof p === "object" && typeof q === "object" ? Object.fromEntries([...new Set([...Object.keys(p), ...Object.keys(q)])].map(k => [k, k in p && k in q ? zahl(p[k], q[k], t) : typeof (p[k] ?? q[k]) === "number" ? mische(p[k] ?? 0, q[k] ?? 0, t) : t < 0.5 ? p[k] : q[k]])) : t < 0.5 ? p : q;

/* Wechsel zwischen zwei Abschnitten: Die Hände gehen vom letzten Ort des alten Abschnitts auf dem Weg eines Arms in die neue Haltung */
const anschluss = (alt, neu, t) => { if (t >= 1) return neu; const S = MENSCH.stelle(alt), a = neu.arme || []; return { ...neu, arme: [0, 1].map(i => ({ von: { ...((alt.arme || [])[i] || {}), winkel: undefined, von: undefined, nach: undefined, zu: [S.haende[i][0] - alt.x + neu.x, S.haende[i][1] - alt.y + neu.y] }, nach: a[i] || {}, t, ...(a[i]?.lage ? { lage: a[i].lage } : {}), ...(a[i]?.haelt ? { haelt: true } : {}) })) }; };

/* ---- 337 Koffer zu ----------------------------------------------------- */
/* Was alles mit soll, jedes Stück mit seiner Mitte bei (0, 0) */
const SACHEN = {
  schirm: viereck(-92, -66, 184, 124) + viereck(-76, -50, 152, 92, PAPIER, 3.5) + strich("M0,58V74") + viereck(-36, 72, 72, 12),
  ordner: flaeche("M-84,-54H-24L-8,-38H84V56H-84Z", GRUEN) + strich("M-84,-16H84", 3.5),
  tastatur: viereck(-112, -30, 224, 60) + strich("M-92,-10H92M-92,10H92", 9, ' stroke-dasharray="14 9"'),
  lampe: strich("M0,-20V58", 7) + flaeche("M-60,-20L-30,-78H30L60,-20Z") + flaeche("M-44,72Q-40,54 0,54T44,72Z"),
  laptop: viereck(-74, -58, 148, 94) + viereck(-60, -45, 120, 68, PAPIER, 3.5) + flaeche("M-98,36H98L84,56H-84Z"),
  tasse: strich("M32,-24h12q18,0 18,18t-18,18h-12", 5) + flaeche("M-40,-40H32V24Q32,42 14,42H-22Q-40,42 -40,24Z") + strich("M-40,-22H32", 3),
  telefon: flaeche("M-80,44L-58,-14H58L80,44Z") + kreis(0, 14, 24, WEISS, 3.5) + punkt(0, 14, 7) + flaeche("M-92,-14q0,-40 30,-40h124q30,0 30,40h-40v-12h-104v12z"),
  papier: vieleck([[-60, -70], [44, -78], [58, 62], [-46, 70]]) + strich("M-34,-40L32,-45M-32,-14L34,-19M-30,12L10,9", 3.5),
  kabel: [56, 40, 24].map(r => `<circle r="${r}" fill="${r === 56 ? WEISS : "none"}"${st(5)}/>`).join("") + strich("M54,14q34,20 10,62") + viereck(46, 72, 34, 24, INK, 0),
  topf: strich("M0,-6V-74M0,-30Q-46,-34 -48,-72M0,-44Q40,-46 44,-84", 6, rund) + flaeche("M-44,-6H44L32,62H-32Z") + strich("M-41,10H41", 3),
  uhr: kreis(0, 0, 54) + strich("M0,0V-34M0,0L24,14M0,-46v5M46,0h-5M0,46v-5M-46,0h5", 4, rund),
  stiefel: flaeche("M-40,-70H20V6Q66,10 70,46H-40Z") + flaeche("M-46,44H76V60H-46Z", INK) + strich("M-40,-52H20", 3)
};
/* Name, Ort im Haufen, Drehung, Landeplatz, Höhe seiner Mitte, Drehung am Boden */
const KOFFERINHALT = [["schirm", -210, -96, -14, 150, 70, -8], ["papier", -96, -140, 9, 60, 20, 78], ["lampe", 20, -128, -8, 1862, 62, 0], ["topf", 140, -122, 12, 1794, 56, 0], ["kabel", 246, -92, 0, 140, 50, 0], ["tastatur", -150, -28, 7, 214, 16, 4],
  ["stiefel", 262, -26, 34, 1716, 54, 0], ["telefon", 176, -38, -10, 88, 40, 0], ["uhr", -262, -22, 0, 1842, 48, 20], ["laptop", 66, -42, 4, 1512, 48, 0], ["ordner", -52, -56, -6, 408, 46, 0], ["tasse", -4, -10, 16, 218, 36, 0]];
const p49koffer = {
  n: 318,
  baue(svg) {
    ebenen(this, svg, "p49k-r", "platte", "hinten", "innen", "schale", "deckel", "liegt", "leute", "vorn", "linien");
    const G = this.G = 852, ecke = (x, y, a, b) => flaeche(`M${x},${y}h${a}q0,${b} ${-a},${b}Z`, "url(#p49k-r)", 3.5);
    this.platte.innerHTML = NATUR.platte(30, 1890, G);
    this.dinge = KOFFERINHALT.map(t => ({ t, g: neu(this.innen, SACHEN[t[0]]) }));
    this.schale.innerHTML = viereck(640, G - 156, 640, 156, WEISS, 6) + ecke(640, G - 156, 52, 52) + ecke(1280, G - 156, -52, 52) + ecke(640, G, 52, -52) + ecke(1280, G, -52, -52) + strich(`M692,${G - 104}V${G - 52}M1228,${G - 104}V${G - 52}`, 3) + [780, 1140].map(x => viereck(x - 30, G - 172, 60, 42) + viereck(x - 12, G - 158, 24, 14, WEISS, 3)).join("");
  },
  zeige(f) {
    const G = this.G, OBEN = G - 156, POPP = 132, ZU = 268, D = 62;
    // Spalt zwischen Schale und Deckel: Aufsetzen und drei Hüpfer drücken ihn zusammen, der Haufen federt zurück
    const setzen = [[38, 30], [50, 30], [76, 40], [98, 40], [120, 34]];
    let spalt = 196; for (const [ab, tief] of setzen) if (f >= ab) spalt -= tief * (1 - Math.exp(-(f - ab) / 2.4) * Math.cos((f - ab) * 0.62) * (f - ab < 22 ? 1 : 0)) + 10 * Math.sin(Math.PI * anteil(f, ab, 5));
    const zitter = f > 122 && f < POPP ? (f - 122) / 10 * 5 * Math.sin(f * 2.4) : 0, zu = gleit(f, ZU, 14) ** 1.6, offen = f < POPP ? 0 : Math.min(weg(f, POPP, 10), 1 - zu);
    // Deckel: liegt auf dem Haufen, schnellt auf, zeigt sein Futter, wird zugedrückt
    const knall = feder(f, POPP, 34, 0.55, 26), uk = f < POPP ? OBEN - spalt + zitter : mische(OBEN - spalt, OBEN, Math.max(gleit(f, POPP, 7), zu)), hoch = mische(D, 214, offen) + knall, x0 = 640 - 8 * offen, neig = f < POPP ? 1.5 * Math.sin(f * 0.21) * (spalt - 30) / 200 + (f >= 38 && f < 50 ? -2 * Math.sin(Math.PI * anteil(f, 38, 12)) : 0) : 0;
    this.hinten.innerHTML = this.deckel.innerHTML = "";
    this[offen > 0.3 ? "hinten" : "deckel"].innerHTML = `<g transform="rotate(${r1(neig)} 960 ${r1(uk)})">` + (offen > 0.3
      ? viereck(x0, uk - hoch, 1920 - 2 * x0, hoch, WEISS, 6) + viereck(x0 + 26, uk - hoch + 24, 1868 - 2 * x0, hoch - 34, "url(#p49k-r)", 3.5) + flaeche(`M${x0 + 26},${r1(uk - hoch * 0.42)}Q960,${r1(uk - hoch * 0.42 + 30)} ${1894 - x0},${r1(uk - hoch * 0.42)}V${r1(uk - 10)}H${x0 + 26}Z`, WEISS, 3.5)
      : viereck(640, uk - hoch, 640, hoch, WEISS, 6) + strich(`M724,${r1(uk - hoch)}V${r1(uk)}M1196,${r1(uk - hoch)}V${r1(uk)}`, 3.5) + flaeche(`M900,${r1(uk - 14)}v-22q0,-10 10,-10h100q10,0 10,10v22h-16v-16h-88v16Z`, WEISS, 4)) + "</g>";
    // Zwei Leute
    const g = 3, HUEFT = 29.7 * g, oben = OBEN - spalt - D + zitter;
    const huepf = [[58, 18], [80, 18], [102, 18]].map(([ab, n]) => anteil(f, ab, n)).reduce((m, t) => t > 0 && t < 1 ? t : m, 0), luft = 4 * huepf * (1 - huepf), steigt = huepf > 0 && huepf < 0.5;
    const L = [["dutt", 470, 818, 14, 1, 0], ["brille", 1450, 1102, 26, -1, 1]].map(([wer, steh, sitz, ab, v, i]) => {
      const blickZu = v > 0 ? 90 : 270, schraeg = v > 0 ? 45 : 315, hy = oben - 22 + D * 0.1;
      const sitzend = u => ({ blick: schraeg, x: sitz, y: hy - 4 * g + HUEFT - 62 * u, huefte: [0, 0], beine: [0, 1].map(j => ({ winkel: [82 - 26 * u + (steigt ? -8 : 10) * (j ? 1 : 0.6) * u, 84 - 40 * u + (j ? 8 : -4) * Math.sin(f * 0.35)], fusswinkel: 8 + 24 * u })), lehne: 10 - 14 * u, kruemme: 8 * (1 - u),
        arme: [0, 1].map(j => ({ winkel: [mische(20, j ? 118 : 104, u), mische(34, 26, u)], hand: u > 0.3 ? "offen" : "faust" })), kopf: { neig: 8 - 14 * u }, augen: u > 0.05 ? "froh" : "kneifen", mund: u > 0.05 ? "lachen" : "gepresst", brauen: u > 0.05 ? "keine" : "tief" });
      const mitte = { x: steh, y: G, blick: blickZu, g, wer, beine: fuesse(steh, G, blickZu, g) };
      if (f < ab) return { ...mitte, augen: "punkt", mund: "gerade", brauen: "skeptisch", kopf: { neig: -10 }, lid: MENSCH.lid(f, i) };
      if (f < ab + 10) { const u = gleit(f, ab, 10); return { ...mitte, huefte: [-3.5 * v * u, 8 * u], lehne: 26 * u, arme: [0, 1].map(() => ({ winkel: [-52 * u, 14] })), kopf: { neig: -14 * u }, mund: "gepresst", brauen: "tief" }; }
      if (f < ab + 24) {                                        // Sprung auf den Deckel, im Flug dreht der Körper sich zum Sitzen
        const t = (f - ab - 10) / 14, z = sitzend(0), start = { x: steh + 0, y: G - 6 * g * t, blick: blickZu, huefte: [0, 0], lehne: 14, beine: [0, 1].map(j => ({ winkel: [mische(j ? 8 : -8, 70, t), mische(8, 92, t)], fusswinkel: 34 * (1 - t) })), arme: [0, 1].map(j => ({ winkel: [mische(-52, 138 - 20 * j, sanft(t * 1.9)), 17], hand: "offen" })) };
        const q = MENSCH.misch(start, z, gleit(t, 0.35, 0.65)), p = wurf([steh, G], [z.x, z.y], 150, t); return { ...q, x: p[0], y: p[1], g, wer, mund: "o", augen: "gross", brauen: "hoch" };
      }
      if (f < POPP) { const e = Math.exp(-(f - ab - 24) / 5); return { g, wer, ...sitzend(f < 58 ? 0 : luft), ...(f > 122 ? { mund: "welle", augen: "gross", brauen: "sorge" } : {}), ...(f < ab + 40 && e > 0.05 ? { kruemme: 8 + 20 * e } : {}) }; }
      const ziel = i ? 1636 : 284, T = 22, t = (f - POPP) / T;
      if (t < 1) {                                              // hinausgeworfen: Arme und Beine rudern, vor der Landung strecken sich die Beine
        const s = Math.max(1 - t * 1.05, 0), p = wurf([sitz, oben + 68], [ziel, G + 2], 150, t), w = q => Math.sin(f * 0.75 + q);
        return { g, wer, x: p[0], y: p[1], blick: schraeg, lehne: mische(-22, 12, t), beine: [0, 1].map(j => ({ winkel: [mische(64, 16, t) + 34 * s * w(j * 2.6), mische(74, 26, t) + 20 * s * w(j * 2 + 1)], fusswinkel: 12 - 16 * t })), arme: [0, 1].map(j => { const u = gleit(f, POPP - 1, 6); return { winkel: [mische(20, mische(120, 74, t) + 44 * s * w(j * 2.4 + 2), u), mische(34, 30 + 20 * s * w(j + 1), u)], hand: "offen" }; }), kopf: { neig: mische(-12, 14, t) }, augen: "gross", brauen: "hoch", mund: "staunen" };
      }
      const steht = { ...{ x: ziel, y: G, blick: schraeg, g, wer }, beine: fuesse(ziel, G, schraeg, g) }, lande = f - POPP - T;
      if (lande < 14) { const u = Math.sin(Math.PI * Math.min((lande + 4) / 18, 1)) ** 1.2; return { ...steht, huefte: [-4 * v * u, 9.5 * u], lehne: 30 * u, arme: [0, 1].map(j => ({ winkel: [mische(74, mische(8, 74 - 100 * j, u), gleit(lande, -1, 7)), 30 * u + 8], hand: "offen" })), kopf: { neig: -12 * u }, augen: "gross", brauen: "hoch", mund: "o" }; }
      // zweiter Anlauf: aussuchen, bücken, greifen, hineinlegen; am Ende drücken beide den Deckel zu
      return null;
    });
    // Zweiter Teil: je Person das Drehbuch, die Dinge folgen den Händen
    const teile = this.dinge, S = 0.8, fluege = {};
    if (f >= POPP + 36) {
      const nimm = (dx, v) => (s) => ({ ...MENSCH.beuge(1, 1.05), arme: [0, 1].map(j => ({ zu: [dx + (j ? 1 : -1) * 10, G - (v > 1 ? 40 : 58) - (j ? 0 : 8)], hand: "faust" })), augen: "punkt", seh: [0.3, 0.6], mund: "ruhig" });
      const trag = (weit, h) => (s) => { const v = s.blick > 180 ? -1 : 1; return { lehne: 2, arme: [0, 1].map(j => ({ zu: [s.x + v * weit, G - h + (j ? 6 : -6)], hand: "faust" })), mund: "laecheln", augen: "punkt" }; };
      const leg = (x, y) => () => ({ lehne: 20, kruemme: 8, huefte: [0, 1], arme: [0, 1].map(j => ({ zu: [x, y + (j ? 8 : -8)], hand: "offen" })), mund: "laecheln", augen: "froh" });
      const denkt = { arme: [{}, { zu: null }], augen: "punkt", mund: "schief", brauen: "skeptisch" };
      const A = person(f, { x: 284, y: G, blick: 45, g, wer: "dutt", saat: 1, mund: "klein", augen: "punkt", brauen: "keine" }, [["tu", 168, { kopf: { neig: 8 }, seh: [0.5, 0.7], mund: "schief", brauen: "skeptisch" }, 8], ["dreh", 178, 90, 8], ["tu", 184, nimm(408, 1), 12], ["tu", 198, trag(80, 150), 10], ["geh", 206, 508, { takt: 6, mit: s => trag(80, 150)(s) }],
        ["tu", 236, leg(640, OBEN - 24), 8], ["tu", 248, {}, 8], ["schritt", 250, 540, 10], ["tu", 258, s => ({ lehne: 12, arme: [0, 1].map(j => ({ zu: [632, OBEN - 44], hand: "faust" })), brauen: "tief" }), 8]]);
      const B = person(f, { x: 1636, y: G, blick: 315, g, wer: "brille", saat: 2, mund: "klein", augen: "punkt" }, [["dreh", 170, 270, 8], ["tu", 174, nimm(1512, 1), 12], ["tu", 188, trag(-0 + 80, 150), 10], ["geh", 194, 1410, { takt: 7, mit: s => trag(80, 150)(s) }], ["tu", 233, leg(1284, OBEN - 24), 8], ["tu", 246, {}, 8], ["schritt", 248, 1380, 10], ["tu", 258, s => ({ lehne: 12, arme: [0, 1].map(j => ({ zu: [1288, OBEN - 44], hand: "faust" })), brauen: "tief" }), 8]]);
      for (const [p, v, x] of [[A, 1, 632], [B, -1, 1288]]) if (f >= 266 && f < 290) { const u = zu, y = mische(OBEN - 44, OBEN - 40, u) - 60 * Math.sin(Math.PI * u) * 0.4; p.arme = [0, 1].map(j => ({ zu: [x, y + 6 * j], hand: "faust" })); p.lehne = 12 + 14 * u; p.huefte = [0, 3 * u]; p.kopf = { neig: 6 * u }; }
      L[0] = A; L[1] = B;
      if (f >= 288) [A, B].forEach((p, i) => { const u = gleit(f, 288, 9); L[i] = dazu(p, { ...MENSCH.freude(f, { blick: p.blick }), lehne: 0, huefte: [0, 0] }, u); });
      const tragt = (p, ab, griff) => f >= ab ? MENSCH.stelle(p).haende : null;
      const Ha = tragt(A, 196), Hb = tragt(B, 186);
      if (Ha && f < 246) fluege.ordner = [(Ha[0][0] + Ha[1][0]) / 2 + 26, (Ha[0][1] + Ha[1][1]) / 2 - 6, mische(0, 5, gleit(f, 198, 10))];
      if (Hb && f < 243) fluege.laptop = [(Hb[0][0] + Hb[1][0]) / 2 - 30, (Hb[0][1] + Hb[1][1]) / 2, mische(0, -5, gleit(f, 188, 10))];
    }
    // Inhalt: gestaucht unter dem Deckel, fliegt heraus, zwei Stücke kommen zurück
    const q = Math.max(spalt, 44) / 196; let inDerHand = ["", ""];
    teile.forEach(({ t, g: e }, i) => {
      const [name, dx, dy, a, lx, lh, la] = t; let x, y, w, lage = this.innen, s = 1;
      if (f < POPP) { x = 960 + dx * (1 + 0.1 * (1 - q)) + zitter * 0.4 * (i % 2 ? 1 : -1); y = OBEN + 14 + (dy - 14) * q; w = a; s = 0.45 + 0.55 * q; }
      else {
        const T = 22 + 9 * zufall(i), u = Math.min((f - POPP) / T, 1), p = wurf([960 + dx, OBEN - 50], [lx, G - lh * S / 0.8], 250 + 210 * zufall(i + 7), u), auf = f - POPP - T;
        [x, y] = p; w = mische(a, la + (lx < 960 ? -360 : 360), u); lage = u < 1 ? this.vorn : this.liegt; if (u >= 1) y -= 14 * Math.abs(Math.sin(auf * 0.5)) * Math.exp(-auf / 4);
        const h = fluege[name], ab = { ordner: [246, 752], laptop: [243, 1130] }[name];
        if (h) { [x, y, w] = h; lage = null; } else if (ab && f >= ab[0]) { const v = anteil(f, ab[0], 9), z = wurf([name === "ordner" ? 666 : 1254, OBEN - 30], [ab[1], OBEN - 18], 26, v); [x, y] = z; w = 0; y += 34 * zu; lage = this.innen; }
      }
      const T = `translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${S} ${r1(S * s * 100) / 100})`;
      if (lage) { if (e.parentNode !== lage) lage.append(e); e.setAttribute("transform", T); zeig(e, !(zu > 0.9)|| lage !== this.innen); }
      else { zeig(e, false); inDerHand[name === "ordner" ? 0 : 1] = `<g transform="${T}">${SACHEN[name]}</g>`; }
    });
    this.leute.innerHTML = L.map((p, i) => p ? MENSCH.zeichne({ ...p, ding: inDerHand[i] }) : "").join("");
    // Knall, Klick und Siegel
    let d = "";
    if (f >= POPP && f < POPP + 9) { const r = 110 + 30 * (f - POPP); for (let i = 0; i < 11; i++) { const a = Math.PI * (0.05 + 0.09 * i); d += `M${r1(960 - 1.7 * r * Math.cos(a))},${r1(OBEN - 40 - r * Math.sin(a))}l${r1(-64 * Math.cos(a))},${r1(-54 * Math.sin(a))}`; } }
    if (f >= 281 && f < 290) for (const x of [780, 1140]) d += `M${x - 40},${OBEN - 84}l-16,-18M${x},${OBEN - 92}v-26M${x + 40},${OBEN - 84}l16,-18`;
    const siegel = plopp(f, 288, 12);
    this.linien.innerHTML = (d ? strich(d, 5, rund) : "") + (siegel ? bei(960, G - 80, viereck(-52, -52, 104, 104, GRUEN, 5) + haken(0, 2, 74, 13), -6, siegel) : "");
  }
};

/* ---- 377 Gepäck für den Briefkasten ------------------------------------ */
const brief = (b, farbe = GRUEN) => viereck(-b / 2, -b * 0.33, b, b * 0.66, farbe) + strich(`M${-b / 2},${-b * 0.33}L0,${b * 0.08}L${b / 2},${-b * 0.33}`, 3.5);
/* Gepäck, jedes Stück mit seinem Auflagepunkt bei (0, 0) */
const GEPAECK = {
  // großer Rucksack von der Seite: Rücken rechts bei x = 0, Klappe, Außentasche, Riemen mit Schnallen
  rucksack: flaeche("M-20,-262Q-6,-262 -4,-244V-18Q-6,0 -24,0H-116Q-142,-2 -146,-34L-140,-214Q-136,-250 -104,-256Z") + flaeche("M-146,-34Q-142,-2 -116,0H-60V-104H-132Q-150,-100 -150,-78Z") + strich("M-148,-72H-60", 3.5) + viereck(-112, -80, 20, 26, WEISS, 3.5)
    + flaeche("M-2,-246Q-4,-272 -34,-274H-108Q-148,-268 -152,-226L-150,-190Q-76,-172 0,-190Z") + strich("M-108,-186V-128M-38,-184V-60", 5) + viereck(-118, -166, 20, 24, WEISS, 3.5) + viereck(-48, -150, 20, 24, WEISS, 3.5) + strich("M-24,-28H-6M-24,-118H-6", 3),
  // Zeltrolle quer obenauf, vom Ende her gesehen: aufgewickelte Bahn, zwei Riemen, Heringe
  zelt: flaeche("M-206,-74H34Q58,-70 58,-37T34,0H-206Z") + strich("M-150,-74Q-138,-37 -150,0M-10,-74Q2,-37 -10,0", 5) + strich("M-128,-56H-34M-128,-20H-60", 3) + `<ellipse cx="-206" cy="-37" rx="27" ry="37" fill="${WEISS}"${st(5)}/>` + strich("M-206,-37q7,-9 12,2q2,16 -13,16q-17,-4 -14,-24q6,-22 23,-18", 3.5, rund) + flaeche("M-178,-12l150,0l10,5l-10,5h-150Z", WEISS, 3),
  // Teekessel: Bauch, Boden, Deckel mit Knopf, Tülle, Bügel
  kessel: strich("M-58,-66Q-54,-146 0,-148T58,-66", 9, rund) + strich("M-58,-66Q-54,-146 0,-148T58,-66", 2.5, ' stroke="#fff"') + flaeche("M52,-44Q92,-48 100,-92L122,-98Q124,-34 62,-14Z") + flaeche("M-62,-8Q-84,-40 -58,-70Q-34,-88 0,-88T58,-70Q84,-40 62,-8Q60,0 48,0H-48Q-60,0 -62,-8Z") + flaeche("M-42,-82Q-34,-100 0,-100T42,-82Q0,-74 -42,-82Z", WEISS, 3.5) + kreis(0, -106, 8, INK, 0) + strich("M-64,-16H64", 3) + strich("M-50,-38Q-50,-58 -34,-64", 3.5, rund),
  // ein Paar Ski mit Bindung und Stöcken, Enden unten
  ski: [0, 1].map(i => `<g transform="translate(${i * 34} ${i * 8}) rotate(${i * 2.4})">${flaeche("M-11,0L-13,-20L-12,-452Q-12,-486 18,-500Q26,-500 24,-490Q10,-480 11,-452L12,-20L10,0Z")}${strich("M0,-20V-448", 3)}${viereck(-15, -226, 30, 14, INK, 0)}${viereck(-15, -192, 30, 22, WEISS, 3.5)}</g>`).join("")
};
const p49post = {
  n: 298,
  baue(svg) {
    ebenen(this, svg, "p49p-r", "himmel", "platte", "haus", "tuer", "kasten", "fahne", "fig", "vorn", "nacht");
    const G = this.G = 868, B = this.B = 1650;
    this.platte.innerHTML = NATUR.platte(30, 1890, G, { tiefe: 60 });
    this.haus.innerHTML = flaeche(`M54,${G - 8}V${G - 420}H394V${G - 8}Z`) + vieleck([[14, G - 410], [96, G - 566], [352, G - 566], [434, G - 410]], "url(#p49p-r)") + flaeche(`M290,${G - 566}V${G - 630}H336V${G - 566}Z`) + viereck(282, G - 642, 62, 16) + viereck(84, G - 300, 82, 96, PAPIER) + strich(`M125,${G - 300}v96M84,${G - 252}h82`, 3.5) + viereck(76, G - 204, 98, 12) + viereck(204, G - 296, 150, 288, "url(#p49p-r)");
    this.kasten.innerHTML = viereck(B - 14, G - 146, 28, 138) + viereck(B - 34, G - 16, 68, 12) + flaeche(`M${B - 104},${G - 140}V${G - 256}Q${B - 104},${G - 326} ${B - 42},${G - 326}H${B + 62}Q${B + 116},${G - 326} ${B + 116},${G - 256}V${G - 140}Z`) + strich(`M${B - 104},${G - 140}M${B + 14},${G - 140}V${G - 256}Q${B + 14},${G - 326} ${B - 42},${G - 326}`, 3.5) + flaeche(`M${B - 84},${G - 262}H${B - 6}V${G - 244}H${B - 84}Z`, INK, 0) + strich(`M${B - 80},${G - 202}h66M${B - 80},${G - 176}h42`, 3.5);
  },
  zeige(f) {
    const G = this.G, B = this.B, g = 3, Z1 = 1476, Z2 = 1486, W2 = 166, schlitz = [B - 46, G - 253];
    // Himmel: Die Sonne wandert, beim zweiten Gang ist ein neuer Tag
    const tag = f < W2 ? 0.17 + 0.62 * f / W2 : 0.2 + 0.24 * (f - W2) / 104, sx = 180 + 1500 * tag, sy = 470 - 330 * Math.sin(Math.PI * tag);
    let strahl = ""; for (let i = 0; i < 10; i++) { const a = i * PI2 / 10 + f * 0.008; strahl += `M${r1(sx + 70 * Math.cos(a))},${r1(sy + 70 * Math.sin(a))}l${r1(28 * Math.cos(a))},${r1(28 * Math.sin(a))}`; }
    this.himmel.innerHTML = kreis(sx, sy, 50) + strich(strahl, 5, rund) + NATUR.wolke(820 - 0.3 * f, 330, 250, { form: 1 }) + NATUR.wolke(1430 - 0.2 * f, 250, 190, { form: 0 });
    // Haustür: geht für jeden Gang auf und zu
    const auf = Math.max(gleit(f, 0, 8) - gleit(f, 30, 10), gleit(f, W2 - 8, 8) - gleit(f, W2 + 34, 10)), tb = 150 * (1 - 0.74 * auf);
    this.tuer.innerHTML = vieleck([[204, G - 296], [204 + tb, G - 296 + 22 * auf], [204 + tb, G - 8 + 22 * auf], [204, G - 8]]) + punkt(204 + tb - 18, G - 146 + 14 * auf, 6);
    let bild = "", vorn = "", an = -1;
    if (f < W2) {
      // Erster Gang, vornübergebeugt: Der Turm schwankt, jede Lage etwas später
      const last = (s, q) => ({ lehne: 27, kruemme: 10, huefte: [q.huefte[0], q.huefte[1] + 1.5], kopf: { neig: -22 }, augen: "kneifen", brauen: "sorge", mund: "gepresst", arme: [{ winkel: [34, 108], hand: "faust" }, { winkel: [52, 58], hand: "faust" }] });
      const TAKT = 8, a = { von: 330, bis: Z1, y: G, ab: 0, g, takt: TAKT, schritt: 28 }, los = 6, d1 = MENSCH.gang(0, a).dauer; let q, p;
      if (f < d1) { q = MENSCH.gang(f + los, a); p = { ...q, ...last(0, q) }; }
      else { q = MENSCH.gang(d1, a); p = { ...q, ...last(0, q) }; }
      const da = f >= d1 - los; if (da) q = MENSCH.gang(d1, a), p = { ...q, ...last(0, q) };
      const t0 = d1 - los, brieft = f - t0;
      if (da) {                                          // Brief einwerfen, stöhnen, hinten hinaus
        const hin = gleit(f, t0 + 2, 9) - gleit(f, t0 + 17, 9);
        p = dazu(p, { arme: [{ winkel: [34, 108], hand: "faust" }, { zu: [schlitz[0] - 56, schlitz[1] + 14], hand: "offen" }], augen: "gross", mund: "gepresst" }, hin);
        if (brieft > 22) p = dazu(p, { augen: "zu", mund: "staunen", brauen: "sorge", lehne: 33, kopf: { neig: -12 } }, gleit(f, t0 + 22, 6));
      }
      p = { ...p, g, wer: "", strich: 5 };
      const H = MENSCH.stelle(p), sch = H.schulter[0], hue = H.huefte, neig = Math.atan2(sch[0] - hue[0], hue[1] - sch[1]) * 180 / Math.PI, lauf = da ? 0.4 : 1, puls = p.x / 75 * Math.PI, w = i => lauf * (1.3 + 0.9 * i) * Math.sin(puls - 0.6 * i) + (da ? feder(f, t0, 5 + 2 * i, 0.55, 26) : 0);
      // Rucksack liegt am Rücken an und dreht mit dem Rumpf; obenauf Zelt und Kessel, die Ski stecken seitlich
      const oben = bei(-72, -262, GEPAECK.zelt + bei(-34, -74, GEPAECK.kessel, w(2) - 5), w(1) - neig * 0.62);
      const sack = bei(hue[0] - 25 * Math.cos(neig * Math.PI / 180) - 8, hue[1] + 26, bei(-150, -14, GEPAECK.ski, -13 + w(1)) + bei(0, 0, GEPAECK.rucksack + oben), neig + w(0) * 0.6);
      // Trageriemen: von der Schulter unter den nahen Arm
      const quer = q => `M${r1(sch[0] - 30)},${r1(sch[1] - 18)}Q${r1(sch[0] + 34)},${r1(sch[1] - 22)} ${r1(sch[0] + 26)},${r1(sch[1] + 34)}T${r1(hue[0] - 30)},${r1(hue[1] - 34)}`;
      const h = H.haende[1], u = gleit(f, t0 + 9, 6), bx = mische(h[0] + 24, schlitz[0] + 2, u), by = mische(h[1] - 14, schlitz[1], u);
      if (!da || brieft < 16) bild = bei(bx, by, brief(66), -8 * (1 - u), 1 - 0.3 * u, 1 - 0.85 * u);
      const fig = MENSCH.zeichne({ ...p, hinten: sack, ding: strich(quer(), 9) + strich(quer(), 3, ' stroke="#fff"') + (da ? "" : bild) });
      this.fig.innerHTML = fig; vorn = da ? bild : "";
      // ein großes Stöhnen als Sprechblase, sonst nichts
      const bl = plopp(f, t0 + 24, 9) * (1 - gleit(f, W2 - 7, 5)); if (bl > 0.02) vorn += bei(H.kopf[0] + 62, H.kopf[1] - 40, flaeche("M0,0L18,-60H-34V-216H236V-60H64Z") + strich("M10,-138q23,-40 46,0t46,0t46,0t46,0", 8, rund), 3 * Math.sin(f * 0.5), bl);
      if (brieft >= 14 && brieft < 26) an = brieft - 14;
      zeig(this.fig, true);
    } else {
      // Zweiter Gang: nur der Brief
      const halt = (s) => ({ arme: [{}, { zu: [s.x + 78, s.y - 178], hand: "faust" }], augen: "froh", mund: "laecheln" });
      const a = { von: 296, bis: Z2, y: G, ab: W2 + 2, g, lauf: false, takt: 6, schritt: 30 }, q = MENSCH.gang(f, a), ein = W2 + 2 + q.dauer, hin = gleit(f, ein, 8) - gleit(f, ein + 13, 9);
      let p = { ...q, g, wer: "", ...halt(q), arme: [q.arme[0], halt(q).arme[1]], lid: 0 };
      p = dazu(p, { arme: [{}, { zu: [schlitz[0] - 56, schlitz[1] + 14], hand: "offen" }] }, hin);
      if (f > ein + 13) p = dazu(p, { arme: [MENSCH.freude(f, { blick: 90 }).arme[0], { winkel: [6, 12] }], kopf: MENSCH.freude(f, { blick: 90 }).kopf, mund: "froh" }, gleit(f, ein + 15, 10));
      const h = MENSCH.stelle(p).haende[1], u = gleit(f, ein + 7, 6), da = f < ein + 14, b = da ? bei(mische(h[0] + 26, schlitz[0] + 2, u), mische(h[1] - 14, schlitz[1], u), brief(78), 0, 1 - 0.36 * u, 1 - 0.86 * u) : "";
      this.fig.innerHTML = MENSCH.zeichne({ ...p, ding: f < ein ? b : "" }); if (f >= ein) vorn = b;
      if (f >= ein + 12) an = f - ein - 12;
    }
    this.vorn.innerHTML = vorn;
    // Dazwischen zieht eine Nacht durchs Bild
    const nx = mische(1960, -2560, anteil(f, W2 - 15, 30)); this.nacht.innerHTML = f > W2 - 15 && f < W2 + 15 ? viereck(nx, -20, 2520, 1120, "url(#p49p-r)") + flaeche(`M${r1(nx + 1300)},300a130,130 0 1 0 110,190a105,105 0 0 1 -110,-190Z`) + [[500, 260], [840, 520], [1750, 240], [2050, 560], [1020, 200], [1650, 700], [420, 760]].map(([x, y]) => bei(nx + x, y, vieleck([[0, -22], [6, -6], [22, 0], [6, 6], [0, 22], [-6, 6], [-22, 0], [-6, -6]], WEISS, 3.5))).join("") : "";
    // Fähnchen am Kasten: erst mit dem zweiten Brief grün
    const hoch = f < W2 ? 0 : an < 0 ? 0 : weg(an, 2, 10), schlag = an >= 0 ? feder(an, 0, 1.6, 1.1, 8) : 0;
    const T = `rotate(${r1(schlag)} ${B} ${G})`; this.kasten.setAttribute("transform", T); this.fahne.setAttribute("transform", T);
    this.fahne.innerHTML = bei(B + 96, G - 216, strich("M0,0V-104", 7) + flaeche("M0,-106H62V-64H0Z", hoch > 0.05 ? GRUEN : WEISS) + punkt(0, 0, 7), 90 - 90 * hoch + (an >= 12 ? feder(an, 10, 9, 0.8, 10) : 0));
  }
};

/* ---- 383 Reißleine ----------------------------------------------------- */
const p49leine = {
  n: 150,
  baue(svg) {
    ebenen(this, svg, "p49l-r", "himmel", "boden", "fig");
    this.weg = [0]; for (let f = 1; f <= this.n; f++) this.weg.push(this.weg[f - 1] + this.tempo(f));       // zurückgelegter Fallweg je Bild
  },
  tempo(f) { return f < 50 ? 44 : f < 60 ? 44 - 39 * haus((f - 50) / 10) : f < 100 ? 5 : 5 * Math.max(1 - (f - 100) / 16, 0); },
  zeige(f) {
    const G = 880, X = 960, g = 3.9, v = this.tempo(f), w = this.weg[f], ende = this.weg[this.n];
    // Himmel zieht nach oben vorbei
    let h = ""; const N = [[270, 330, 11], [1620, 520, 14], [540, -150, 8], [1400, 190, 8], [150, 1500, 13], [1740, -160, 9]];   // Ort am Ende, Größe
    N.forEach(([x, yf, s], i) => { h += NATUR.wolke(x, ((yf + 200 + (ende - w) * s / 13) % 1900) - 100, s * 36, { form: i % 3 }); });
    if (v > 12) for (let i = 0; i < 16; i++) { const x = 90 + ((i * 367) % 1740), y = 1250 - ((w * (1.5 + 0.5 * zufall(i)) + 700 * zufall(i + 20)) % 1500); if (Math.abs(x - X) > 220) h += strich(`M${x},${r1(y)}v${r1(-v * 3.4)}`, 3.5, rund); }
    this.himmel.innerHTML = h;
    // Die Wiese kommt herauf
    const by = G + (ende - w) * 4.2 * (f < 60 ? 40 : 1);
    this.boden.innerHTML = by < 1250 ? NATUR.platte(520, 1400, by, { tiefe: 84, dicke: 20 }) + strich([600, 700, 790, 1150, 1240, 1330].map((x, i) => `M${x - 12},${r1(by + 4 + (i % 3) * 9)}l-7,-22m12,22v-30m12,30l7,-22`).join(""), 3.5, rund) : "";
    const zappel = (q, t = 0.42) => Math.sin(f * t + q), kipp = 9 * zappel(0) * (1 - gleit(f, 32, 10)), griffX = 22;
    // freier Fall: Arme und Beine rudern gegeneinander, der Körper kippt träge nach
    const fall0 = { g, blick: 0, x: X, y: G - 74 + 10 * Math.sin(f * 0.31), lehne: kipp, kopf: { neig: -kipp * 0.6, dy: -0.6 }, arme: [0, 1].map(i => ({ winkel: [128 + 16 * zappel(i * 2.4 + 0.6), 22 + 14 * zappel(i * 2.4 - 0.5)], hand: "offen" })), beine: [0, 1].map(i => ({ winkel: [28 + 14 * zappel(i * 2.8 + 1.7), 34 + 18 * zappel(i * 2.8 + 0.8)] })), augen: "gross", brauen: "hoch", mund: "staunen" };
    // Griff suchen, fassen, ziehen
    const griff = [X + 9 * g, G - 74 - 50 * g], zug = gleit(f, 44, 6), ziehPkt = [mische(griff[0], X + 27 * g, zug), mische(griff[1], G - 74 - 60 * g, zug)];
    const zieht = { ...fall0, lehne: kipp * 0.5 - 4 * zug, arme: [fall0.arme[0], { zu: ziehPkt, hand: "faust", haelt: true, lage: "vorn" }], augen: "kneifen", brauen: "sorge", mund: "gepresst" };
    let p = ueber(fall0, zieht, gleit(f, 34, 9));
    // am Schirm: Der Körper wird hochgerissen, dann pendelt er aus, Rumpf, Beine und Füße nacheinander
    const auf = plopp(f, 50, 10), t = f - 52, ab = 100, hub = f < 50 ? 0 : 118 * Math.sin(Math.min(t / 11, 1) * Math.PI) * 0.7 * (t < 11 ? 1 : 0), yh = G - 74 - 88 * g - (f >= 52 ? hub : 0) + 74 * gleit(f, 98, 16), sch = 34 * Math.sin((f - 52) * 0.15) * (1 - gleit(f, 96, 16));
    if (f >= 50) {
      const griffe = [[X - griffX * g + sch * 0.5, yh], [X + griffX * g + sch * 0.5, yh]], q = MENSCH.haengt(griffe, f - 52, { g, weit: 11 * Math.exp(-Math.max(t, 0) / 34), takt: 42 });
      const mim = f < 62 ? { augen: "zu", brauen: "sorge", mund: "gepresst" } : f < 88 ? { seh: [0, -0.9], augen: "gross", brauen: "skeptisch", mund: "schief" } : { augen: "froh", mund: "laecheln", brauen: "keine" };
      p = ueber(p, { ...q, g, ...mim }, gleit(f, 50, 7));
      if (f >= 108) { const steht = { g, blick: 0, x: X, y: G, beine: fuesse(X, G, 0, g), huefte: [0, 0], lehne: 0, arme: griffe.map((_, i) => ({ zu: [X + (i ? 1 : -1) * 24 * g, G - 84 * g + 34 * gleit(f, 120, 14)], hand: "faust" })), kopf: { neig: 0 }, augen: "froh", mund: "froh" }; p = ueber(p, steht, gleit(f, 108, 6)); p.huefte = [0, 8 * Math.sin(Math.PI * anteil(f, 112, 14))]; }
    }
    p = { ...p, g, wer: "zerzaust", strich: 5.5 };
    const S = MENSCH.stelle(p), a = Math.atan2(S.schulter[1][1] - S.schulter[0][1], S.schulter[1][0] - S.schulter[0][0]) * 180 / Math.PI, brust = [(S.schulter[0][0] + S.schulter[1][0]) / 2, (S.schulter[0][1] + S.schulter[1][1]) / 2];
    // Rucksack hinter dem Körper, Riemen davor; der Griff hängt am Riemen und kommt mit der Hand mit
    const pack = bei(...brust, flaeche(`M${-21 * g},${-3 * g}Q${-21 * g},${-8 * g} ${-16 * g},${-8 * g}H${16 * g}Q${21 * g},${-8 * g} ${21 * g},${-3 * g}V${27 * g}H${-21 * g}Z`, "url(#p49l-r)", 5.5), a);
    let riemen = bei(...brust, strich(`M${-9 * g},${-6 * g}Q${-10 * g},${8 * g} ${-9 * g},${26 * g}M${9 * g},${-6 * g}Q${10 * g},${8 * g} ${9 * g},${26 * g}`, 4), a);
    const h1 = S.haende[1], hat = f >= 42 && f < 62;
    if (f < 66) { const gx = f < 42 ? brust[0] + 9 * g + 1 : h1[0], gy = f < 42 ? brust[1] + 8 * g : h1[1], weg0 = f >= 58 ? (f - 58) : 0; riemen += (hat && !weg0 ? strich(`M${r1(brust[0] + 9 * g)},${r1(brust[1] + 4 * g)}Q${r1((brust[0] + gx) / 2 + 20)},${r1((brust[1] + gy) / 2 + 30 * (1 - zug))} ${r1(gx)},${r1(gy)}`, 4) : "") + (weg0 < 8 ? bei(gx + weg0 * 14, gy - weg0 * 26, viereck(-19, -11, 38, 22, WEISS, 5), a + weg0 * 40) : ""); }
    // Der Schirm: viel zu klein, aber er hält
    let schirm = "";
    if (f >= 46) {
      const hut = gleit(f, 118, 16), H0 = S.haende, my = (H0[0][1] + H0[1][1]) / 2, sx = mische(brust[0], X + sch, gleit(f, 50, 10)), sy = f < 50 ? brust[1] - 30 - 150 * anteil(f, 46, 5) : mische(mische(my, my - 178, anteil(f, 48, 8)), G - 96.5 * g + 4, hut), br = 34 + 92 * auf, hh = 26 + 70 * auf, ki = sch * 0.35 * (1 - hut) + 8 * hut;
      const fest = f < 58 ? [[brust[0] - 9 * g, brust[1]], [brust[0] + 9 * g, brust[1]]] : H0, lose = hut * 44, c = Math.cos(ki * Math.PI / 180), s0 = Math.sin(ki * Math.PI / 180);
      const faden = (q, x1) => { const ex = sx + x1 * c, ey = sy + x1 * s0; return `M${r1(q[0])},${r1(q[1])}Q${r1((q[0] + ex) / 2 + Math.sign(q[0] - X) * lose)},${r1((q[1] + ey) / 2 + lose * 0.7)} ${r1(ex)},${r1(ey)}`; };
      let saum = `M${r1(-br)},0C${r1(-br)},${r1(-hh * 1.35)} ${r1(br)},${r1(-hh * 1.35)} ${r1(br)},0`; for (let i = 0; i < 3; i++) saum += `Q${r1(br * (1 - (2 * i + 1) / 3))},${r1(-20 * auf - 3)} ${r1(br * (1 - (2 * i + 2) / 3))},0`;
      schirm = strich(faden(fest[0], -br) + faden(fest[0], -br / 3) + faden(fest[1], br / 3) + faden(fest[1], br), 3.5) + bei(sx, sy, flaeche(saum + "Z", GRUEN, 5.5) + strich(`M${r1(-br / 3)},0Q${r1(-br / 3)},${r1(-hh * 0.8)} 0,${r1(-hh)}Q${r1(br / 3)},${r1(-hh * 0.8)} ${r1(br / 3)},0`, 3.5), ki);
      if (f >= 50 && f < 60) { const r = 70 + 13 * (f - 50); let q = ""; for (let i = 0; i < 9; i++) { const u = Math.PI * (1 + i / 8); q += `M${r1(sx + 1.6 * r * Math.cos(u))},${r1(sy - 30 + r * Math.sin(u))}l${r1(44 * Math.cos(u))},${r1(40 * Math.sin(u))}`; } schirm += strich(q, 5, rund); }
    }
    this.fig.innerHTML = MENSCH.zeichne({ ...p, hinten: pack + (f < 58 ? schirm : ""), ding: riemen, vorn: "" }) + (f >= 58 ? schirm : "");
  }
};

/* ---- 461 Eieruhr ------------------------------------------------------- */
const p49uhr = {
  n: 130,
  baue(svg) { ebenen(this, svg, "p49u-r", "platte", "uhr", "leute", "blasen", "klang"); this.platte.innerHTML = NATUR.platte(90, 1830, 872, { tiefe: 70, dicke: 20 }); },
  zeige(f) {
    const G = 872, RING = 66, AUS = 94, rest = 1 - anteil(f, 0, RING), cx = 960, cy = 582, R = 172, laeutet = f >= RING && f < AUS, l = (f - RING) / (AUS - RING);
    const ruettel = laeutet ? 3.6 * Math.sin((f - RING) * 1.9) * (1 - 0.5 * l) : 0;
    let z = ""; for (let i = 0; i < 60; i++) if (i % 5 === 0) { const a = i * PI2 / 60, q = i % 15 ? 18 : 32; z += `M${r1(cx + (R - 12) * Math.sin(a))},${r1(cy - (R - 12) * Math.cos(a))}L${r1(cx + (R - 12 - q) * Math.sin(a))},${r1(cy - (R - 12 - q) * Math.cos(a))}`; }
    // Ei mit Zifferblatt, die Restzeit als Fläche
    const a = PI2 * 0.8 * rest, r = R - 38, stueck = rest > 0.005 ? flaeche(`M${cx},${cy}V${cy - r}A${r},${r} 0 ${a > Math.PI ? 1 : 0} 1 ${r1(cx + r * Math.sin(a))},${r1(cy - r * Math.cos(a))}Z`, GRUEN, 5) : "", ok = plopp(f, AUS + 4, 12);
    this.uhr.setAttribute("transform", `rotate(${r1(ruettel)} ${cx} ${G})`);
    this.uhr.innerHTML = flaeche(`M${cx - 140},${G + 4}L${cx - 116},${G - 34}H${cx + 116}L${cx + 140},${G + 4}Z`, INK)
      + flaeche(`M${cx},158C1124,158 1250,440 1250,612C1250,776 1132,${G - 24} ${cx},${G - 24}C788,${G - 24} 670,776 670,612C670,440 796,158 ${cx},158Z`, WEISS, 6)
      + `<path d="M758,410Q798,300 868,238" fill="none" stroke="url(#p49u-r)" stroke-width="22" stroke-linecap="round"/>`
      + viereck(cx - 42, 122, 84, 50) + strich(`M${cx - 16},130v32M${cx + 16},130v32`, 3.5) + kreis(cx, cy, R, WEISS, 6) + stueck + strich(z, 5)
      + (ok ? bei(cx, cy, kreis(0, 0, 104, GRUEN, 5) + haken(0, 6, 124, 20), 0, ok) : `<g transform="rotate(${r1(a * 360 / PI2)} ${cx} ${cy})">${strich(`M${cx},${cy + 26}V${cy - r - 8}`, 10, rund)}</g>${punkt(cx, cy, 16)}`);
    // Zwei reden sich fest, bis es klingelt. Der nahe Arm redet, der ferne begleitet
    const N = (a0, b0, hand = "offen") => ({ winkel: [a0, b0], hand }), rede = [
      { nah: N(34, 72), fern: N(14, 20, "locker"), mund: "sprechen", kopf: { neig: 4 } }, { nah: N(62, 34), fern: N(40, 60), mund: "lachen", kopf: { neig: -5 }, brauen: "hoch" },
      { nah: N(20, 104, "zeigen"), fern: N(8, 14, "locker"), mund: "sprechen", kopf: { neig: 7 }, brauen: "tief" }, { nah: N(48, 62), fern: N(56, 40), mund: "sprechen", kopf: { neig: 0 } }];
    this.leute.innerHTML = [["locken", 330, 45, 0], ["brille", 1590, 315, 2]].map(([wer, x, blick, v], i) => {
      const art = q => ({ ...q, arme: i ? [q.fern, q.nah] : [q.nah, q.fern], nah: undefined, fern: undefined }), takt = 17, k = Math.floor(f / takt + i * 0.5), ab = (k - i * 0.5) * takt, um = q => art(rede[(q + v + 8) % 4]);
      const halt = i ? { nah: N(24, 96, "zeigen"), fern: N(18, 20), mund: "o", augen: "gross", brauen: "weit", kopf: { neig: -9 } } : { nah: N(58, 40), fern: N(44, 50), mund: "o", augen: "gross", brauen: "weit", kopf: { neig: -9 } };
      const still = { nah: {}, fern: {}, mund: "laecheln", augen: "froh", brauen: "keine", kopf: { neig: 5 * Math.sin(Math.PI * anteil(f, AUS + 14, 14)) } };
      const vor = q => MENSCH.misch(um(k - 1), um(k), sanft((q - ab) / 11));
      let p = f < RING ? vor(f) : MENSCH.misch(MENSCH.misch(um(Math.floor(RING / takt + i * 0.5)), art(halt), gleit(f, RING, 5)), art(still), gleit(f, AUS + 2, 14));
      // Schreck: einmal zurückweichen, die Füße bleiben stehen
      const schreck = f >= RING ? Math.sin(Math.PI * anteil(f, RING, 16)) : 0, beat = f < RING ? Math.sin((f - ab) / takt * Math.PI) : 0;
      return MENSCH.zeichne({ ...p, x, y: G, blick, g: 4, wer, strich: 5, beine: fuesse(x, G, blick, 4), huefte: [(i ? 1 : -1) * 2.4 * schreck, 1.6 * schreck + 0.5 * beat], lehne: 5 * beat - 12 * schreck, lid: MENSCH.lid(f, i + 2) });
    }).join("");
    // Sprechblasen häufen sich und platzen beim Klingeln
    const B = [[4, 330, 292, 170, 76, 3], [14, 1590, 292, 170, 76, 2], [28, 250, 142, 190, 68, 2], [38, 1680, 140, 180, 70, 3], [50, 566, 122, 150, 66, 2]]; let b = "", q = "";
    B.forEach(([ab, x, y, ra, rb, nz], i) => {
      const s = plopp(f, ab, 9); if (!s) return;
      if (f < RING + 2) { let t = ""; for (let j = 0; j < nz; j++) t += `M${r1(-ra * 0.58)},${(j - (nz - 1) / 2) * 32}h${r1(ra * (j === nz - 1 ? 0.7 : 1.14))}`;
        b += bei(x + 3 * Math.sin(f * 0.3 + i), y, flaeche(`M${-ra},${-rb}H${ra}V${rb}H${i % 2 ? 26 : -4}L${i % 2 ? 6 : -24},${rb + 34}L${i % 2 ? -14 : -44},${rb}H${-ra}Z`) + strich(t, 7), 0, s); }
      else if (f < RING + 10) { const u = (f - RING - 2) / 8; for (let j = 0; j < 10; j++) { const w = j * PI2 / 10 + i; q += `M${r1(x + ra * (0.8 + 0.4 * u) * Math.cos(w))},${r1(y + rb * (0.9 + 0.5 * u) * Math.sin(w))}l${r1(40 * (1 - u) * Math.cos(w))},${r1(34 * (1 - u) * Math.sin(w))}`; } }
    });
    this.blasen.innerHTML = b + (q ? strich(q, 5, rund) : ""); q = "";
    if (laeutet) for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const t = ((f - RING) / 9 + j / 3) % 1, rr = 340 + 100 * t; q += `M${r1(cx + s * rr * Math.cos(0.42))},${r1(420 - rr * Math.sin(0.42) * 0.75)}A${r1(rr)},${r1(rr * 0.75)} 0 0 ${s > 0 ? 1 : 0} ${r1(cx + s * rr * Math.cos(0.1))},${r1(420 + rr * 0.1)}`; }
    this.klang.innerHTML = q ? strich(q, 6, rund) : "";
  }
};

/* ---- 399 Mondlandung im Vorgarten -------------------------------------- */
const p49mond = {
  n: 262,
  baue(svg) {
    ebenen(this, svg, "p49m-r", "kamera");
    svg.insertAdjacentHTML("afterbegin", `<defs><pattern id="p49m-g" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#fff"/><circle cx="4.5" cy="4.5" r="2"/></pattern></defs>`);
    const L = ["garten", "laken", "sand", "mann", "vorn", "gras", "nachbar"]; this.kamera.innerHTML = L.map(q => `<g class="${q}"></g>`).join(""); for (const q of L) this[q] = this.kamera.querySelector("." + q);
  },
  zeige(f) {
    const G = 872, SAND = 838, g = 3;
    // Kamera: erst dicht am Sand, dann zurück in den Garten; die Linien bleiben im Bild etwa gleich dick
    const u = sanft(anteil(f, 136, 46)), s = Math.pow(2.36, 1 - u), cx = mische(944, 960, u), cy = mische(632, 540, u), dick = Math.pow(s, -0.8), w = 5 * dick, fein = 3.5 * dick;
    this.kamera.setAttribute("transform", `translate(960 540) scale(${r1(s * 1000) / 1000}) translate(${r1(-cx)} ${r1(-cy)})`);
    // Garten: Haus, Zaun, Wäschepfähle, Rasen als Fläche mit Rand
    let zaun = strich(`M440,${G - 112}H1880M440,${G - 48}H1880`, w); for (let x = 456; x < 1880; x += 74) zaun += flaeche(`M${x},${G - 14}V${G - 150}l19,-24l19,24V${G - 14}Z`, WEISS, fein);
    this.garten.innerHTML = NATUR.platte(-60, 1980, G + 6, { tiefe: 70, dicke: 22, strich: w, fuell: PAPIER }) + zaun
      + flaeche(`M-60,${G - 16}V210H400V${G - 16}Z`, WEISS, w) + vieleck([[-80, 214], [-80, 60], [330, 60], [450, 214]], "url(#p49m-r)", w) + viereck(40, 330, 150, 170, PAPIER, w) + strich("M115,330v170M40,415h150", fein) + viereck(28, 500, 174, 14, WEISS, fein) + viereck(248, 520, 124, G - 536, WEISS, w) + punkt(350, 700, 7) + viereck(236, G - 30, 148, 18, WEISS, fein)
      + [470, 1450].map(x => viereck(x - 6, 318, 12, G - 330, WEISS, fein) + viereck(x - 40, 322, 80, 12, WEISS, fein)).join("") + strich("M470,336Q960,360 1450,336", fein);
    // Bettlaken im leichten Wind, mit gemalten Sternen
    const wi = i => 7 * Math.sin(f * 0.07 + i * 1.3); let saum = ""; for (let i = 8; i >= 0; i--) saum += `${i === 8 ? "L" : " "}${510 + i * 112.5},${r1(812 + wi(i))}`;
    let st0 = ""; for (let i = 0; i < 24; i++) { const x = 540 + 840 * ((i * 0.381966) % 1), y = 390 + 330 * zufall(i + 4), r = 6 + 7 * zufall(i + 40); st0 += bei(x + wi(i) * 0.3, y, `<polygon points="0,${r1(-r)} ${r1(r * 0.28)},${r1(-r * 0.28)} ${r1(r)},0 ${r1(r * 0.28)},${r1(r * 0.28)} 0,${r1(r)} ${r1(-r * 0.28)},${r1(r * 0.28)} ${r1(-r)},0 ${r1(-r * 0.28)},${r1(-r * 0.28)}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(fein)}" stroke-linejoin="round"/>`); }
    this.laken.innerHTML = flaeche(`M510,350Q735,360 960,358T1410,350${saum}Z`, "url(#p49m-g)", w) + st0 + strich([1, 3, 5, 7].map(i => `M${510 + i * 112.5},${r1(808 + wi(i))}q${r1(wi(i))},-50 ${r1(-wi(i))},-96`).join(""), fein, rund) + [530, 740, 960, 1180, 1390].map(x => viereck(x - 7, 332, 14, 38, WEISS, fein)).join("");
    // Sandkasten mit Kratern, links die Rutsche: ihre Leiter ist die Landefähre
    const krater = (x, y, a, b) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#p49m-r)"${st(fein)}/>` + strich(`M${x - a * 0.8},${r1(y - b * 0.5)}Q${x},${r1(y - b * 1.7)} ${x + a * 0.8},${r1(y - b * 0.5)}`, fein, rund);
    const LX = 640, sprossen = [0, 1, 2, 3, 4, 5].map(i => strich(`M${LX - 44},${786 - i * 52}h88`, w)).join("");
    this.sand.innerHTML = flaeche(`M596,500L262,${G - 4}H210L552,466H684V500Z`, WEISS, w) + sprossen + viereck(LX - 52, 440, 14, 412, WEISS, w) + viereck(LX + 38, 440, 14, 412, WEISS, w) + viereck(LX - 60, 430, 120, 16, WEISS, w)
      + flaeche(`M500,${G + 6}V820Q600,806 700,820T900,816T1120,820T1310,808T1420,824V${G + 6}Z`, WEISS, w) + krater(806, 846, 50, 11) + krater(1034, 856, 34, 8) + krater(1262, 842, 58, 13) + viereck(484, G - 10, 954, 40, WEISS, w) + strich(`M800,${G - 10}v40M1120,${G - 10}v40`, fein)
      + flaeche(`M1330,838l40,0l-6,-40h-28Z`, WEISS, fein) + strich("M1332,800q18,-34 36,0", fein);
    // Der große Schritt: von der untersten Sprosse in den Sand, Fahne aufstellen, Gruß; dann merkt er, dass jemand zusieht
    const mitFahne = s0 => ({ arme: [{ winkel: [-10, 14] }, { zu: [s0.x + 26 * g, s0.y - 47 * g], hand: "faust", haelt: true }] });
    const steck = [992 + 26 * g, SAND - 47 * g];
    let p = person(f, { x: 706, y: 786, blick: 90, g, saat: 3, strich: w, mund: "laecheln" }, [["tu", 0, mitFahne, 1], ["tu", 12, s0 => ({ ...mitFahne(s0), kopf: { neig: 12 }, seh: [0.2, 0.7], mund: "gepresst", lehne: 5 }), 8],
      ["schritt", 22, [812, SAND], 26], ["tu", 48, s0 => ({ ...mitFahne(s0), augen: "froh", mund: "froh" }), 8], ["geh", 58, 992, { takt: 13, mit: s0 => ({ ...mitFahne(s0), augen: "froh", mund: "froh" }) }]]);
    const DA = 58 + dauer(812, 992, g, { takt: 13 });
    if (f < DA) p = { ...p, ...mitFahne(p) };
    if (f >= DA - 1) {
      const tief = gleit(f, DA + 8, 5), hoch = gleit(f, DA, 8) * (1 - tief), griff = i => ({ zu: [steck[0], steck[1] - 6 - i * 26 - 24 * hoch + 32 * tief], hand: "faust", haelt: true });
      const packt = { arme: [griff(0), griff(1)], lehne: 4 + 12 * tief, huefte: [0, 3 * tief], mund: "gepresst", augen: "punkt", brauen: "tief" };
      p = dazu(p, packt, gleit(f, DA, 6));
      const vor = person(f, { x: 992, y: SAND, blick: 90, g }, [["dreh", DA + 22, 0, 12]]);
      if (f >= DA + 22) {
        const gruss = { ...vor, wer: "", strich: w, lehne: 0, huefte: [0, 0], arme: [{ winkel: [8, 0] }, { zu: [992 + 15 * g, SAND - 86 * g], hand: "offen", ellbogen: -1, lage: "vorn" }], mund: "laecheln", augen: "punkt", brauen: "keine", kopf: { neig: 0 }, lid: MENSCH.lid(f, 3) };
        p = ueber({ ...p, x: vor.x, y: vor.y, blick: vor.blick, beine: vor.beine, huefte: [0, 0] }, gruss, gleit(f, DA + 24, 10));
        if (f >= 212) p = dazu(p, { seh: [1, 0.1], augen: "gross", brauen: "hoch", mund: "klein" }, gleit(f, 212, 5));
        if (f >= 226) p = dazu(p, { arme: [{ winkel: [8, 0] }, { winkel: [74, 58], hand: "offen" }], mund: "schief" }, gleit(f, 226, 12));
      }
    }
    // Anzug: Rucksack dahinter, Kragen und Bedienfeld vor dem Rumpf, der Helm um den Kopf
    const S = MENSCH.stelle(p), seit = Math.sin(p.blick * Math.PI / 180), [kx, ky] = S.kopf, m = [(S.schulter[0][0] + S.schulter[1][0]) / 2, (S.schulter[0][1] + S.schulter[1][1]) / 2], ne = Math.atan2(kx - m[0], m[1] - ky) * 90 / Math.PI;
    const tornister = bei(...m, viereck((-19 - 13 * seit) * g, -5 * g, mische(38, 24, seit) * g, 36 * g, WEISS, w) + strich(`M${r1((-19 - 13 * seit) * g)},${6 * g}h${r1(mische(38, 24, seit) * g)}`, fein), ne) + kreis(kx, ky, 23 * g, WEISS, w);
    const feld = bei(...m, viereck((-9 + 5 * seit) * g, 8 * g, 18 * g * (1 - 0.35 * seit), 11 * g, WEISS, fein) + punkt((-4.5 + 5 * seit) * g, 13.5 * g, 2.2 * g) + strich(`M${r1((1 + 3.4 * seit) * g)},${12 * g}h${r1(5 * g * (1 - 0.5 * seit))}M${r1((1 + 3.4 * seit) * g)},${15 * g}h${r1(5 * g * (1 - 0.5 * seit))}`, 2.6 * dick), ne);
    const kragen = bei(...m, flaeche(`M${-13 * g},${-7 * g}H${13 * g}V${-2 * g}Q0,${1 * g} ${-13 * g},${-2 * g}Z`, WEISS, w), ne);
    const helm = `<circle cx="${r1(kx)}" cy="${r1(ky)}" r="${23 * g}" fill="none"${st(w)}/>` + strich(`M${r1(kx - 17 * g)},${r1(ky - 8 * g)}q${3 * g},${-7 * g} ${9 * g},${-9 * g}`, fein, rund);
    // Fahne mit Querstab: von Anfang an in der Hand, dann in den Sand gestoßen
    const inHand = f < DA + 13, hd = S.haende[1], fx = inHand ? hd[0] : steck[0], fy = inHand ? hd[1] : steck[1] + 26, ent = weg(f, DA + 14, 14), kipp = feder(f, DA + 13, 5, 0.9, 12);
    const fahne = bei(fx, fy + 128, viereck(-4, -322, 8, 322 - 34 * gleit(f, DA + 8, 5), WEISS, fein) + (ent > 0 ? viereck(0, -324, 172 * ent, 7, WEISS, fein) + flaeche(`M2,-317H${r1(168 * ent)}V-218Q${r1(126 * ent)},-208 ${r1(84 * ent)},-218T2,-218Z`, GRUEN, w) : flaeche("M-4,-318h20l-4,100h-16Z", GRUEN, w) + strich("M-6,-286h20M-6,-250h18", fein)), kipp);
    let staub = ""; if (f >= 36 && f < 52) { const t = (f - 36) / 16; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) staub += kreis(824 + q * (22 + (26 + 24 * i) * haus(t)), SAND - 2 - (10 + 11 * i) * Math.sin(t * Math.PI), (8 - 2 * i) * (1 - t) + 1.5, WEISS, fein); }
    this.mann.innerHTML = MENSCH.zeichne({ ...p, hinten: (inHand ? "" : fahne) + tornister, ding: feld + (inHand ? fahne : "") }) + kragen + helm;
    this.vorn.innerHTML = staub + (f >= DA + 12 ? `<ellipse cx="${steck[0]}" cy="${SAND + 12}" rx="20" ry="7" fill="${WEISS}"${st(fein)}/>` : "");
    // Nachbar mit Mäher: vor ihm hohes Gras, hinter ihm kurzes. Beide Hände liegen am Bügel
    let n = "", mx = 2200;
    if (f >= 140) {
      const bx = s0 => s0.x - 27 * g, buegel = s0 => ({ lehne: 7, arme: [0, 1].map(i => ({ zu: [bx(s0) + (i ? 0 : 9), G - 47 * g + (i ? 0 : 3)], hand: "faust" })), mund: "ruhig" });
      const q = person(f, { x: 2150, y: G, blick: 270, g, wer: "schieber", saat: 4, takt: 8 }, [["tu", 139, buegel, 1], ["geh", 140, 1756, { mit: buegel }], ["tu", 212, s0 => ({ ...buegel(s0), lehne: 0, augen: "gross", brauen: "skeptisch", mund: "schief", kopf: { neig: -6 } }), 9]]);
      mx = q.x - 27 * g - 96; const rumpel = q.unterwegs ? 2.4 * Math.sin(f * 1.9) : 0;
      const maeher = strich(`M${r1(mx + 34)},${r1(G - 60 + rumpel)}L${r1(q.x - 27 * g)},${r1(G - 47 * g)}`, 9) + strich(`M${r1(mx + 34)},${r1(G - 60 + rumpel)}L${r1(q.x - 27 * g)},${r1(G - 47 * g)}`, 3, ' stroke="#fff"') + strich(`M${r1(q.x - 27 * g - 6)},${r1(G - 47 * g - 1)}l20,4`, 11, rund)
        + bei(mx, G + rumpel, flaeche("M-86,-22V-54Q-84,-66 -66,-66H-46L-38,-96H20L30,-66H56Q72,-64 72,-48V-22Z") + strich("M-26,-80h34M-86,-44H72", 3.5) + kreis(-1, -104, 9, INK, 0) + kreis(-58, -20, 20) + kreis(48, -20, 20) + punkt(-58, -20, 6) + punkt(48, -20, 6));
      n = MENSCH.zeichne({ ...q, ding: maeher }) + (q.unterwegs ? strich([0, 1, 2, 3].map(i => { const t = (f / 9 + i / 4) % 1; return `M${r1(mx + 76 + 70 * t)},${r1(G - 44 - 60 * Math.sin(t * Math.PI) - i * 6)}l10,-8`; }).join(""), 3.5, rund) : "");
    }
    let h = ""; for (let i = 0; i < 18; i++) { const X = 1474 + i * 24, k = X < mx - 70 ? 36 + 14 * zufall(i) : 9; h += `M${X},${G + 8}q${i % 2 ? 6 : -6},${r1(-k / 2)} ${i % 2 ? 2 : -2},${r1(-k)}`; }
    this.gras.innerHTML = strich(h, fein, rund); this.nachbar.innerHTML = n;
  }
};

/* ---- 400 Start ohne Besatzung ------------------------------------------ */
const p49start = {
  n: 256,
  baue(svg) {
    const G = this.G = 872;
    ebenen(this, svg, "p49s-r", "platte", "tafel", "turm", "arm", "rakete", "rampe", "qualm", "leute");
    this.platte.innerHTML = NATUR.platte(40, 1880, G, { tiefe: 70, dicke: 20 });
    let v = ""; for (let i = 0; i < 6; i++) v += `M156,${G - 14 - i * 104}L274,${G - 118 - i * 104}M274,${G - 14 - i * 104}L156,${G - 118 - i * 104}M156,${G - 118 - i * 104}H274`;
    this.turm.innerHTML = strich(v, 3.5) + viereck(144, 230, 14, G - 242) + viereck(272, 230, 14, G - 242) + viereck(136, 216, 158, 16);
    this.rampe.innerHTML = flaeche(`M340,${G + 4}l34,-48H666l34,48Z`) + strich(`M410,${G - 22}H630`, 3.5);
    this.koerper = flaeche("M-34,-40L-52,0H52L34,-40Z", "url(#p49s-r)") + flaeche("M-86,-170L-168,-70V8L-86,-40Z", "url(#p49s-r)") + flaeche("M86,-170L168,-70V8L86,-40Z", "url(#p49s-r)") + flaeche("M-88,-40Q-100,-240 -88,-400Q-74,-540 0,-622Q74,-540 88,-400Q100,-240 88,-40Z")
      + flaeche("M-61,-500Q-38,-576 0,-622Q38,-576 61,-500Q0,-482 -61,-500Z", "url(#p49s-r)") + strich("M-90,-86Q0,-66 90,-86", 3.5) + kreis(0, -356, 44) + kreis(0, -356, 30, PAPIER, 3.5) + strich("M0,-620v-44") + flaeche("M-36,-124V-226Q-36,-252 0,-252T36,-226V-124Z", PAPIER) + punkt(22, -180, 5) + strich("M-74,-300v60M-76,-210v90", 3, rund);
  },
  zeige(f) {
    const G = this.G, AN = 56, AB = 80, t = Math.max(f - AB, 0), ry = G - 46 - 0.24 * t * t, X = 520, g = 3.1;
    // Anzeigetafel: Fortschritt, dann Haken
    const voll = anteil(f, 0, AN), ok = plopp(f, AB + 8, 12);
    this.tafel.innerHTML = strich("M930,92V40M1260,92V40M900,40H1290", 5) + viereck(860, 90, 470, 250, WEISS, 6) + flaeche("M944,262L966,226V170Q966,142 990,122Q1014,142 1014,170V226L1036,262H1012V282H968V262Z") + kreis(990, 180, 12, PAPIER, 3.5)
      + (ok ? bei(1190, 214, viereck(-84, -84, 168, 168, GRUEN) + haken(0, 4, 118, 18), 0, ok) : [0, 1, 2, 3].map(i => viereck(1080 + i * 54, 262 - 34 * (i + 1), 38, 34 * (i + 1), voll * 4 > i + 0.5 ? INK : PAPIER)).join(""));
    // Zugangsarm klappt weg, Rakete zittert, steigt
    this.arm.innerHTML = `<g transform="rotate(${r1(-78 * gleit(f, 38, 16) + feder(f, 53, 5, 0.9, 10))} 286 640)">${viereck(284, 626, 148, 26)}${strich("M314,626l22,26M362,626l22,26M406,626l18,26", 3.5)}</g>`;
    const zit = f >= AN && f < AB + 40 ? 3 * Math.sin(f * 2.3) : 0; let feuer = "";
    if (f >= AN) { const l = Math.min(40 + 170 * weg(f, AN, 24) + 22 * Math.sin(f * 1.9), 44 + 0.24 * t * t), l2 = l * 0.56; feuer = flaeche(`M-46,2Q-70,${r1(l * 0.5)} 0,${r1(l)}Q70,${r1(l * 0.5)} 46,2Z`, "url(#p49s-r)") + flaeche(`M-24,2Q-34,${r1(l2 * 0.5)} 0,${r1(l2)}Q34,${r1(l2 * 0.5)} 24,2Z`, WEISS, 3.5); }
    this.rakete.innerHTML = ry > -260 ? bei(X + zit, ry, feuer + this.koerper) : "";
    // Qualm auf dem Startplatz und eine Säule, die sich auflöst
    const q = [];
    if (f >= AN) for (let i = 0; i < 15; i++) { const a = f - AN - i * 3.2; if (a < 0) continue; const s = i % 2 ? 1 : -1, weit = haus(Math.min(a / 60, 1)), gross = 74 * Math.min(a / 14, 1) * (0.7 + 0.6 * zufall(i)) * (1 - sanft((a - 56) / 84)); q.push([X + s * (70 + (90 + 220 * zufall(i + 30)) * weit), G - gross * 0.8 - 34 * weit * zufall(i + 60), gross]); }
    if (f >= AB) for (let i = 0; i < 14; i++) { const y = G - 60 - i * 72, da = f - AB - Math.sqrt((G - 46 - y + 220) / 0.24); if (da > 0) q.push([X + 24 * Math.sin(i * 2.1) + 0.4 * da * Math.sin(i * 1.3), y, (26 + 32 * haus(Math.min(da / 20, 1)) + 7 * zufall(i)) * (1 - sanft((da - 26) / 56))]); }
    this.qualm.innerHTML = schwaden(q);
    // Besatzung: kommt mit Koffern, bleibt stehen, reckt die Arme, dann der Blick aufs Handgelenk und ein Schulterzucken
    this.leute.innerHTML = [["zopf", 1900, 1190, 0], ["vollbart", 2120, 1500, 7]].map(([wer, von, bis, spaet], i) => {
      const TRAG = { winkel: [2, 6], hand: "faust", haelt: true }, traegt = () => ({ arme: [undefined, TRAG], augen: "froh", mund: "laecheln" }), oben = { augen: "gross", brauen: "hoch", mund: "staunen", kopf: { neig: -13 }, seh: [0, -0.7] };
      const akte = [["geh", 2 + spaet, bis, { takt: 8, mit: s => ({ ...traegt(), arme: [{ winkel: [s.unterwegs ? 20 * Math.sin((f - spaet) / 8 * Math.PI) : 0, 16] }, TRAG] }) }]], D = 2 + spaet + 0, an = D + MENSCH.gang(0, { von, bis, y: G, g, takt: 8 }).dauer, los = an + 7;
      akte.push(["tu", an, { arme: [{}, { winkel: [6, 8], hand: "offen" }], ...oben }, 7], ["schritt", an + 9, bis - 116, 14], ["dreh", an + 23, 315, 8]);
      const ruf = q => ({ ...oben, mund: "lachen", brauen: "sorge", lehne: -4, arme: [{ winkel: [112 + 8 * Math.sin(f * 0.33 + i), 30 + 10 * Math.sin(f * 0.33 + i + 0.8)], hand: "offen" }, { winkel: [-148 - 9 * Math.sin(f * 0.33 + i + 0.6), 16 + 10 * Math.sin(f * 0.33 + i)], hand: "offen" }] });
      akte.push(["tu", an + 30, ruf, 11]);
      akte.push(["tu", i ? 180 : 176, { arme: [{ winkel: [8, 10] }, { winkel: [8, 10] }], lehne: 0, kopf: { neig: 0 }, mund: "klein", augen: "punkt", brauen: "sorge" }, 12], ["dreh", i ? 190 : 186, 0, 12], ["tu", i ? 200 : 196, i ? { arme: [{ winkel: [44, 74], hand: "offen" }, { winkel: [44, 74], hand: "offen" }], kopf: { neig: 7, dy: 1.2 }, augen: "punkt", brauen: "sorge", mund: "schief", lehne: 0, seh: [0, 0] } : s => ({ arme: [{ winkel: [10, -4] }, { zu: [s.x - 2 * g, s.y - 44 * g], hand: "locker", ellbogen: 1 }], kopf: { neig: 0 }, augen: "halb", brauen: "skeptisch", mund: "schief", lehne: 0, seh: [0, 0.6] }), 13]);
      const p = person(f, { x: von, y: G, blick: 270, g, wer, saat: i + 5 }, akte), S = MENSCH.stelle(p), h = S.haende[1];
      // Koffer hängt mit dem Griff in der Hand und schwingt, dann fällt er neben die Füße
      const KY = G - 4, inHand = f < los, kx = inHand ? h[0] : S0(i), ky = inHand ? h[1] : 0, schw = inHand ? 4 * Math.sin((f - spaet) / 8 * Math.PI + 0.6) : 0;
      const stueck = strich("M-20,0V-4Q-20,-12 -12,-12H12Q20,-12 20,-4V0", 6) + viereck(-66, 0, 132, 92) + strich("M-40,0V92M40,0V92", 3.5) + viereck(-52, 20, 10, 14, WEISS, 3) + viereck(42, 20, 10, 14, WEISS, 3);
      function S0() { const e = MENSCH.stelle(person(los, { x: von, y: G, blick: 270, g, wer }, akte)).haende[1]; return e[0]; }
      let koffer;
      if (inHand) koffer = bei(kx, ky + 10, stueck, schw);
      else { const y0 = MENSCH.stelle(person(los, { x: von, y: G, blick: 270, g, wer }, akte)).haende[1][1] + 10; koffer = bei(kx + 10 * anteil(f, los, 8), fall(f, los, 5, y0, KY - 92), stueck, feder(f, los + 5, 3, 0.9, 8)); }
      return inHand ? MENSCH.zeichne({ ...p, ding: koffer }) : koffer + MENSCH.zeichne(p) + (f >= an + 40 && f < 178 ? strich([-0.5, 0, 0.5].map(a => { const e = -2.35 + a * 0.55, r = 100 + 7 * Math.sin(f * 0.5); return `M${r1(S.kopf[0] + r * Math.cos(e))},${r1(S.kopf[1] + r * Math.sin(e))}l${r1(34 * Math.cos(e))},${r1(34 * Math.sin(e))}`; }).join(""), 5, rund) : "");
    }).join("");
  }
};

const MODE = [
  strich("M0,34V50M-14,50H14", 5) + flaeche("M-16,34V18Q-38,4 -38,-16A38,38 0 0 1 38,-16Q38,4 16,18V34Z", WEISS, 5),
  flaeche("M-54,-24H54V24H16L0,8L-16,24H-54Z", WEISS, 5) + viereck(-40, -11, 26, 18, PAPIER, 5) + viereck(14, -11, 26, 18, PAPIER, 5) + strich("M-54,-10H-68M54,-10H68", 5),
  flaeche("M-46,34V-26L-20,2L0,-40L20,2L46,-26V34Z", WEISS, 5) + strich("M-46,18H46", 4),
  flaeche("M0,-54L18,-18V22H-18V-18ZM-18,2L-36,26V38L-18,22ZM18,2L36,26V38L18,22Z", WEISS, 5) + kreis(0, -12, 7, PAPIER, 5),
  strich("M-46,-42V42H48", 5) + strich("M-32,26L-10,4L8,16L42,-34M42,-34H20M42,-34V-12", 5),
  viereck(-38, -30, 76, 60, WEISS, 5) + kreis(-15, -6, 6, INK, 0) + kreis(15, -6, 6, INK, 0) + strich("M-16,14H16M0,-30V-48M-38,-4H-52M38,-4H52", 5),
  flaeche("M0,-46L13,-15L46,-14L20,7L29,40L0,21L-29,40L-20,7L-46,-14L-13,-15Z", WEISS, 5)
];

/* ---- 415 Seifenblasen und eine Murmel ---------------------------------- */
const p49blasen = {
  n: 252,
  baue(svg) {
    ebenen(this, svg, "p49b-r", "kamera");
    this.kamera.innerHTML = NATUR.platte(90, 1830, 872, { tiefe: 76, dicke: 20 }) + ["fig", "blasen", "stab", "murmel"].map(q => `<g class="${q}"></g>`).join("");
    for (const q of ["fig", "blasen", "stab", "murmel"]) this[q] = this.kamera.querySelector("." + q);
    // Beginn, Bild, Ziel, Radius, platzt
    this.B = [[4, 0, 1010, 500, 96, 92], [18, 1, 1330, 320, 124, 108], [33, 2, 860, 210, 104, 140], [48, 4, 1640, 460, 112, 126], [64, 3, 1190, 600, 90, 158], [80, 5, 1560, 190, 116, 174], [96, 6, 1090, 270, 128, 194]];
  },
  /* Pustering: ein runder Reif mit Dicke und ein Stiel. flach: wie weit er von der Seite gesehen ist (1 von vorn) */
  reif(x, y, w, flach) {
    const a = 40, b = Math.max(40 * flach, 12), i = b - 9 * Math.max(flach, 0.35);
    return bei(x, y, viereck(38, -4.5, 92, 9, WEISS, 4) + viereck(122, -7.5, 20, 15, WEISS, 4) + `<path d="M${-a},0A${a},${r1(b)} 0 1 1 ${a},0A${a},${r1(b)} 0 1 1 ${-a},0ZM${-a + 9},0A${a - 9},${r1(i)} 0 1 0 ${a - 9},0A${a - 9},${r1(i)} 0 1 0 ${-a + 9},0Z" fill="${WEISS}" fill-rule="evenodd"${st(4)}/>` + strich([-28, -14, 0, 14, 28].map(q => { const c = Math.sqrt(1 - (q / a) ** 2); return `M${q},${r1(b * c)}L${r1(q * 0.78)},${r1(i * Math.sqrt(1 - (q * 0.78 / (a - 9)) ** 2))}`; }).join(""), 2.5), w);
  },
  zeige(f) {
    const G = 872, g = 3.2, X = 420, FALL = 184, R0 = 54, bis = 640, mx = f < 208 ? mische(2010, bis, f / 208) : bis;
    const nah = sanft(anteil(f, 204, 32)); this.kamera.setAttribute("transform", `translate(${r1(mische(0, 960 - 590 * 1.45, nah))} ${r1(mische(0, 540 - 660 * 1.45, nah))}) scale(${r1((1 + 0.45 * nah) * 1000) / 1000})`);
    const wach = f < 104 ? [4, 18, 33, 48, 64, 80, 96].reduce((m, a) => Math.max(m, f >= a - 11 && f < a ? (f - a + 11) / 11 : 0), 0) : 0;
    // Figur: pustet, schaut den Blasen nach, lässt den Ring sinken und fallen, bückt sich zur Murmel
    const topf = { zu: [X + 12 * g, G - 38 * g], hand: "faust", haelt: true }, steht = { x: X, y: G, blick: 90, g, wer: "bob", beine: fuesse(X, G, 90, g), lid: MENSCH.lid(f, 6), huefte: [0, 0] };
    const mund0 = [X + 15.5 * g, G - 82 * g], pust = { ...steht, arme: [topf, { zu: [X + 30 * g, G - 53 * g], hand: "faust", haelt: true }], mund: "klein", augen: wach > 0.2 ? "zu" : "punkt", lehne: 2 + 5 * wach, kopf: { neig: 3 + 3 * wach } };
    const schaut = { ...steht, arme: pust.arme, mund: "staunen", augen: "gross", brauen: "hoch", seh: [0.7, -0.7], kopf: { neig: -9 }, lehne: 0 };
    const schade = { ...steht, arme: [topf, { winkel: [30, 14], hand: "faust", haelt: true }], mund: "traurig", brauen: "sorge", augen: "punkt", seh: [0.4, 0.8], kopf: { neig: 13, dy: 1 }, kruemme: 10, lehne: 2 };
    let p = ueber(pust, schaut, gleit(f, 104, 10)); p = ueber(p, schade, gleit(f, 150, 16));
    if (f >= FALL) p = dazu(p, { arme: [topf, { winkel: [24, 8], hand: "offen" }] }, gleit(f, FALL - 1, 5));
    const tief = anteil(f, 214, 24);
    if (f >= 200) p = dazu(p, { augen: "gross", brauen: "hoch", mund: "staunen", seh: [1, 0.8], kopf: { neig: 6 }, kruemme: 0 }, gleit(f, 200, 6));
    if (tief > 0) p = dazu(p, { ...MENSCH.beuge(tief, 0.8), mund: "froh", kopf: { neig: 4 + 6 * tief }, arme: [topf, { zu: [mische(X + 14 * g, bis - 36, sanft(tief)), mische(G - 34 * g, G - R0 * 2 + 16, sanft(tief))], hand: "offen" }] }, gleit(f, 214, 8));
    const S = MENSCH.stelle(p), hd = S.haende[1], th = S.haende[0];
    const napf = bei(th[0], th[1] + 2, flaeche("M-24,-24H24L20,30H-20Z") + strich("M-22,-6H22", 3.5) + viereck(-28, -32, 56, 10));
    // Ring: vor dem Mund von der Seite gesehen, dann sinkt er, dann trudelt er zu Boden und liegt
    let ring = "", hoch = "";
    const wi = mische(92, 58, gleit(f, 150, 16)), wx = Math.cos(wi * Math.PI / 180), wy = -Math.sin(wi * Math.PI / 180), rx = hd[0] + 112 * wx, ry = hd[1] + 112 * wy;
    if (f < FALL) ring = this.reif(rx, ry, 180 - wi, 0.34);
    else {
      const t = anteil(f, FALL, 9), huepf = f >= FALL + 9 ? 26 * Math.max(0, Math.sin(anteil(f, FALL + 9, 8) * Math.PI)) + 7 * Math.max(0, Math.sin(anteil(f, FALL + 17, 5) * Math.PI)) : 0, lang = anteil(f, FALL, 17);
      ring = this.reif(mische(X + 160, X + 96, lang), mische(G - 250, G + 6, t * t) - huepf, mische(122, 368, lang), 0.34 + 0.4 * Math.abs(Math.sin(lang * Math.PI * 1.5)) * (1 - lang));
    }
    if (wach > 0) hoch = `<path d="M${r1(rx + 6)},${r1(ry - 32)}Q${r1(rx + 16 + 130 * wach)},${r1(ry)} ${r1(rx + 6)},${r1(ry + 32)}" fill="${WEISS}"${st(4)}/>`;
    if (f < 104 && wach > 0) hoch = strich([-1, 0, 1].map(j => { const t = (f / 10 + (j + 1) / 3) % 1; return `M${r1(mund0[0] + 8 + 22 * t)},${r1(ry + j * 11)}h10`; }).join(""), 3.5, rund) + hoch;
    this.fig.innerHTML = MENSCH.zeichne({ ...p, ding: napf + (f < FALL ? ring : "") });
    this.stab.innerHTML = (f < FALL ? "" : ring) + hoch;
    // Blasen steigen, schillern und platzen
    let B = "";
    for (const [n, [ab, bild, zx, zy, r, platzt]] of this.B.entries()) {
      if (f < ab) continue; const t = f - ab, u = sanft(t / 62), x0 = X + 190, y0 = G - 270;
      const x = mische(x0, zx, u) + 14 * Math.sin(t * 0.09 + n), y = mische(y0, zy, u) - 40 * Math.sin(u * Math.PI) + 12 * Math.sin(t * 0.07 + 2 * n), R = r * (0.35 + 0.65 * haus(Math.min(t / 26, 1)));
      if (f < platzt) {
        const q = 1 + 0.05 * Math.sin(t * 0.32) * Math.max(1 - t / 60, 0.25), dreh = t * 1.6 + n * 40, bogen = (a0, a1, rr) => `M${r1(rr * Math.cos(a0))},${r1(rr * Math.sin(a0))}A${r1(rr)},${r1(rr)} 0 0 1 ${r1(rr * Math.cos(a1))},${r1(rr * Math.sin(a1))}`;
        B += bei(x, y, `<circle r="${r1(R)}" fill="${WEISS}"${st(5)}/><g transform="rotate(${r1(dreh)})"><path d="${bogen(0.2, 1.5, R - 15)}" fill="none" stroke="url(#p49b-r)" stroke-width="16"/><path d="${bogen(3.5, 4.2, R - 15)}" fill="none" stroke="url(#p49b-r)" stroke-width="16"/></g>${strich(bogen(-2.6, -1.9, R - 18), 5, rund)}<g transform="scale(${r1(R / 100 * 94) / 100})">${MODE[bild]}</g>`, 0, q, 2 - q);
      } else if (f < platzt + 9) {
        const v = (f - platzt) / 9; let d = ""; for (let j = 0; j < 14; j++) { const a = j * PI2 / 14, l = 40 * (1 - v), rr = R * (0.92 + 0.5 * haus(v)); d += `M${r1(x + rr * Math.cos(a))},${r1(y + rr * Math.sin(a))}l${r1(l * Math.cos(a))},${r1(l * Math.sin(a))}`; }
        B += strich(d, 5, rund);
      }
    }
    this.blasen.innerHTML = B;
    // Die Murmel rollt die ganze Zeit gleich schnell
    const w = -(2010 - mx) / R0 * 180 / Math.PI;
    let spur = ""; if (f < 208) for (let j = 1; j < 4; j++) spur += `M${r1(mx + 56 + j * 34)},${G - 22 - j * 14}h${46 - 8 * j}`;
    this.murmel.innerHTML = strich(spur, 5, rund) + bei(mx, G - R0 - 1, kreis(0, 0, R0, GRUEN, 5) + `<g transform="rotate(${r1(w)})">${flaeche("M-44,-4Q-20,-34 6,-8T44,4Q20,34 -6,8T-44,-4Z", WEISS, 3.5)}</g>` + strich("M-28,-31Q-16,-41 0,-42", 5, rund));
  }
};

/* ---- 422 Rauchmelder im Kissen ----------------------------------------- */
const p49melder = {
  n: 316,
  baue(svg) {
    const G = this.G = 872, D = this.D = 190;
    ebenen(this, svg, "p49r-r", "raum", "tuer", "rauch", "ding", "melder", "fig", "vorn");
    this.raum.innerHTML = `<rect x="-10" y="-10" width="1940" height="${D + 10}" fill="url(#p49r-r)"/>` + strich(`M-20,${D}H1940`, 5) + NATUR.platte(40, 1880, G, { tiefe: 76, dicke: 20 });
    // Trittleiter von vorn: hinten die Stützen, oben die Plattform
    const L = this.L = 1010, S = this.S = 1410;
    const leiter = strich(`M${L - 60},${G - 396}L${L - 116},${G - 26}M${L + 60},${G - 396}L${L + 116},${G - 26}`, 14) + strich(`M${L - 60},${G - 396}L${L - 116},${G - 26}M${L + 60},${G - 396}L${L + 116},${G - 26}`, 5, ' style="stroke:#fff"') + NATUR.leiter(L, G + 6, G - 402, { breit: 78, sprosse: 39 });
    const stuhl = viereck(S - 62, G - 74, 12, 78) + viereck(S + 50, G - 74, 12, 78) + viereck(S - 48, G - 86, 10, 74, WEISS, 3.5) + viereck(S + 36, G - 86, 10, 74, WEISS, 3.5) + viereck(S + 46, G - 268, 16, 190) + viereck(S - 72, G - 88, 138, 18);
    this.ding.innerHTML = leiter + stuhl;
  },
  zeige(f) {
    const G = this.G, D = this.D, L = this.L, S = this.S, g = 3, sprosse = 39, OB = 6 * sprosse, AUF = 54, LOS = 70, X1 = S - 74;
    const AN = LOS + dauer(X1, L, g, { takt: 7 }) + 8, HOCH = AN + 12, BIND = HOCH + 49, RUNTER = BIND + 34, UNTEN = RUNTER + 35;
    const kissen = (a, h, q) => flaeche(`M${-a},${-h}Q0,${r1(-h + 14 + q)} ${a},${-h}Q${a - 12},0 ${a},${h}Q0,${r1(h - 14 + q)} ${-a},${h}Q${-a + 12},0 ${-a},${-h}Z`, GRUEN) + strich(`M${-a + 10},${-h + 10}l14,12M${a - 10},${-h + 10}l-14,12M${-a + 10},${h - 10}l14,-12M${a - 10},${h - 10}l-14,-12`, 3.5, rund);
    const lage = f => { let p, hinten = "", ding = "", kx, ky, kw = 0;
    const sitz = { x: S - 6, y: G, blick: 315, g, wer: "tolle", sitz: [S - 4, G - 88], beine: [{ winkel: [80, 82] }, { winkel: [84, 84] }], lid: MENSCH.lid(f, 4) };
    if (f < LOS) {
      const ruhig = { ...sitz, arme: [{ zu: [S - 74, G - 128], hand: "locker" }, { zu: [S - 10, G - 124], hand: "locker" }], mund: "ruhig", kopf: { neig: 0 } };
      const K0 = MENSCH.stelle({ ...ruhig, kopf: { neig: 12 } }).kopf, zitter = f > 24 && f < 44 ? 1.6 * Math.sin(f * 1.7) : 0;
      const ohren = { ...sitz, arme: [{ zu: [K0[0] - 15 * g + zitter, K0[1] + 2 * g], hand: "offen", lage: "hinten" }, { zu: [K0[0] + 15.5 * g + zitter, K0[1] + 3 * g], hand: "offen", lage: "vorn" }], kopf: { neig: 12 }, augen: "zu", brauen: "tief", mund: "gepresst", lehne: 5 };
      p = ueber(ueber(ruhig, { ...ruhig, augen: "gross", brauen: "hoch", mund: "klein", seh: [-0.6, -1], kopf: { neig: -8 } }, gleit(f, 6, 6)), ohren, gleit(f, 18, 10));
      p = ueber(p, { ...sitz, arme: [{ zu: [S - 92, G - 132], hand: "faust" }, { zu: [S - 24, G - 134], hand: "faust", haelt: true }], kopf: { neig: 8 }, mund: "gepresst", brauen: "tief", seh: [-0.4, 0.6] }, gleit(f, 42, 11));
      const steht = { x: X1, y: G, blick: 270, g, wer: "tolle", beine: fuesse(X1, G, 270, g), arme: [{ winkel: [2, 8] }, { winkel: [16, 24], hand: "faust", haelt: true }], mund: "gepresst", brauen: "tief", augen: "punkt", kopf: { neig: -4 }, huefte: [0, 0] };
      if (f >= AUF) { const u = gleit(f, AUF, LOS - AUF); p = MENSCH.misch(mitFuessen({ ...p, sitz: undefined, huefte: [0, 0], ...((q) => ({ huefte: [(q[0] - S + 6) / g, (q[1] - G) / g + 26] }))(MENSCH.stelle(p).huefte) }), steht, u); }
      kx = S - 58; ky = G - 126; kw = -3;
      if (f >= AUF) { const h = MENSCH.stelle(p).haende[1], u = gleit(f, AUF, 12); kx = mische(kx, h[0] - 6, u); ky = mische(ky, h[1] + 44, u); kw = mische(-3, 78, u); }
      ding = bei(kx, ky, kissen(58, 34, 0), kw);
    } else if (f < HOCH) {
      const mitK = s => ({ arme: [undefined, { winkel: [16, 24], hand: "faust", haelt: true }] });
      p = person(f, { x: X1, y: G, blick: 270, g, wer: "tolle", saat: 4 }, [["geh", LOS, L, { takt: 7, mit: s => ({ arme: [{ winkel: [s.unterwegs ? 20 * Math.sin((f - LOS) / 7 * Math.PI) : 0, 16] }, { winkel: [16, 24], hand: "faust", haelt: true }], mund: "gepresst", brauen: "tief" }) }], ["dreh", AN, 180, 12]]);
      if (f < LOS + 9) p = { ...p, arme: [{ winkel: [2, 8] }, { winkel: [16, 24], hand: "faust", haelt: true }] };
      if (f >= AN) { const h0 = MENSCH.stelle({ ...p, x: L, blick: 270, beine: undefined }).haende[1], u = gleit(f, AN, 11); p = { ...p, arme: [p.arme[0], { zu: [mische(h0[0], L - 29 * g, u), mische(h0[1], G - 47 * g, u)], hand: "faust", ...(p.blick < 226 ? { lage: "hinten" } : { haelt: true }) }] }; }
      const h = MENSCH.stelle(p).haende[1], ku = bei(h[0] - 6, h[1] + 44, kissen(58, 34, 0), 78);
      if (p.blick < 226) hinten = ku; else ding = ku;
    } else if (f < UNTEN) {
      // Sprosse für Sprosse hinauf, eine Hand am Holm, in der anderen das Kissen; oben beide Hände am Band
      const hoch = f < BIND ? OB * anteil(f, HOCH, BIND - HOCH) : OB * (1 - anteil(f, RUNTER, UNTEN - RUNTER));
      const q = MENSCH.leiter(hoch, { x: L, y: G - sprosse, sprosse, g, breit: 26 }), klemm = a => ({ ...a, zu: [a.zu[0], Math.max(a.zu[1], G - 392)] });
      p = { ...q, g, wer: "tolle", arme: q.arme.map(klemm) };
      const w = 5 * Math.sin(f * 0.8), oben = [{ zu: [L + 34 + w, D + 118], hand: "faust", lage: "hinten" }, { zu: [L - 34 - w, D + 118], hand: "faust", lage: "hinten" }];
      const u = gleit(f, BIND - 6, 12) * (1 - gleit(f, RUNTER - 4, 10));
      if (f < BIND + 6) {
        const seit = { ...p, arme: [p.arme[0], { zu: [L - 29 * g, p.y - 47 * g], hand: "faust", lage: "hinten" }] };
        p = dazu(seit, { arme: oben, kopf: { neig: 0, dy: -1 } }, u);
        const h = MENSCH.stelle(p).haende[1]; hinten = bei(mische(h[0] - 4, L, u), mische(h[1] + 44, D + 68, u), kissen(mische(58, 128, u), mische(34, 52, u), 0), mische(82, 0, u));
      } else p = dazu(p, { arme: oben, kopf: { neig: 0, dy: -1 } }, u);
    } else {
      p = person(f, { x: L, y: G, blick: 180, g, wer: "tolle", saat: 4, kopf: { neig: 0, dy: -0.6 } }, [["schritt", UNTEN, L + 150, 14], ["dreh", UNTEN + 12, 45, 14], ["tu", UNTEN + 20, { arme: [{ zu: [L + 150 - 4 * g, G - 39 * g], hand: "faust" }, { zu: [L + 150 + 5 * g, G - 37 * g], hand: "faust" }], augen: "zu", mund: "froh", kopf: { neig: -5 } }, 12]]);
      if (f > UNTEN + 54) p = dazu(p, { augen: "halb", mund: "klein", kopf: { neig: -9 }, brauen: "skeptisch", seh: [-1, -0.6] }, gleit(f, UNTEN + 54, 8));
    }
    return { p, hinten, ding }; };
    const jetzt = lage(f), { hinten, ding } = jetzt; let p = jetzt.p;
    for (const ab of [HOCH, RUNTER + 6, UNTEN]) if (f >= ab && f < ab + 7) p = anschluss(lage(ab - 1).p, p, gleit(f, ab - 1, 8));
    this.fig.innerHTML = MENSCH.zeichne({ ...p, hinten, ding });
    // Melder und sein Ton: höchstens drei Töne je Sekunde; unter dem Kissen nur noch ein kleiner
    const fest = f >= BIND + 6, takt = f % 12, puls = takt < 5;
    let M = flaeche(`M${L - 78},${D + 3}H${L + 78}L${L + 58},${D + 42}H${L - 58}Z`) + strich(`M${L - 42},${D + 25}h26M${L + 16},${D + 25}h26`, 3.5) + kreis(L, D + 25, 8, puls ? INK : WEISS, 3.5);
    if (fest) { const zug = gleit(f, BIND + 8, 20); M += bei(L, D + 68, kissen(128 + (puls ? 3 : 0), 52, 22 * zug) + (zug > 0.2 ? strich("M-48,-40Q-38,8 -50,58M48,-40Q38,8 50,58", 5) + strich(`M0,60q-34,-28 -40,-2q6,20 40,2q34,-28 40,-2q-6,20 -40,2M-2,62l-14,32M2,62l16,30`, 5, rund) : "")); }
    let t = ""; if (f >= 4 && takt < 9) for (let i = 0; i < (fest ? 1 : 3); i++) { const r = (112 + 42 * i + 5 * takt) * (fest ? 1.34 : 1); for (const s of [-1, 1]) { const a0 = fest ? 0.2 : 0.2, a1 = fest ? 0.36 : 0.74; t += `M${r1(L + s * r * Math.cos(a0))},${r1(D + 14 + r * Math.sin(a0))}A${r1(r)},${r1(r)} 0 0 ${s > 0 ? 1 : 0} ${r1(L + s * r * Math.cos(a1))},${r1(D + 14 + r * Math.sin(a1))}`; } }
    this.melder.innerHTML = M + (t ? strich(t, fest ? 3.5 : 6, rund) : "");
    // Tür links: erst ein Spalt, dahinter flackert es, dann zieht Rauch unter der Decke
    const B = 150, spalt = 0.14 + 0.5 * weg(f, B + 24, 60), fl = Math.floor(f / 5) % 3, tx = 130, tb = 200, th = 420, ob = G - 26 - th, F = G - 26;
    let T = viereck(tx - 16, ob - 16, tb + 32, th + 16) + viereck(tx, ob, tb, th, "url(#p49r-r)");
    if (f > B) { const q = 0.35 + 0.65 * weg(f, B, 70), zunge = (x, h, s) => bei(x, F - 2, flaeche(`M-44,0Q-62,-60 ${-20 + s},-104Q${-16 + s},-76 2,-70Q-6,-120 ${22 + s},-164Q${24 + s},-104 44,-74Q56,-34 40,0Z`), 0, q, q * h); T += zunge(tx + 146, 1 + 0.1 * fl, 6 * fl - 6) + zunge(tx + 100, 0.7 + 0.1 * ((fl + 1) % 3), 8 - 6 * fl); }
    const bl = tb * (1 - spalt * 0.82);
    T += flaeche(`M${tx},${ob}L${r1(tx + bl)},${r1(ob + 40 * spalt)}V${r1(F + 34 * spalt)}L${tx},${F}Z`) + strich(`M${tx + 0.18 * bl},${r1(ob + 40 + 8 * spalt)}L${r1(tx + 0.76 * bl)},${r1(ob + 40 + 30 * spalt)}V${r1(ob + 170 + 26 * spalt)}L${tx + 0.18 * bl},${r1(ob + 170 + 7 * spalt)}Z`, 3.5) + kreis(tx + bl - 22, F - 190, 8, WEISS, 3.5);
    this.tuer.innerHTML = T;
    const q = [];
    if (f > B) for (let i = 0; i < 26; i++) {
      const a = f - B - i * 4; if (a < 0) continue;
      const lauf = a * 9.4, hoch = Math.min(lauf, 240), vor = Math.max(lauf - 190, 0), grenze = 1000 - i * 38, r = (22 + 30 * Math.min(a / 40, 1)) * (0.75 + 0.5 * zufall(i));
      q.push([tx + 150 + 16 * Math.sin(a * 0.1 + i) + Math.min(vor, grenze) + 10 * Math.sin(f * 0.05 + i), Math.max(ob + 60 - hoch, D + r * 0.9 + 8) + 8 * Math.sin(f * 0.06 + 2 * i), r]);
    }
    if (f > B + 22) for (let j = 0; j < 6; j++) q.push([tx + 150 + 18 * Math.sin(f * 0.09 + j), ob + 60 - ((f * 1.4 + j * 42) % 252), (28 + 6 * Math.sin(j * 2)) * Math.min((f - B - 22) / 20, 1)]);
    this.rauch.innerHTML = schwaden(q);
  }
};

/* ---- 423 Feuerwehr, erst geübt, dann ernst ------------------------------ */
const p49wehr = {
  n: 272,
  baue(svg) {
    const G = this.G = 868;
    ebenen(this, svg, "p49f-r", "platz", "auto", "haus", "frau", "rahmen", "feuer", "uhr", "boden", "leute", "wasser");
    svg.insertAdjacentHTML("afterbegin", `<clipPath id="p49f-c"><rect x="1566" y="322" width="156" height="188"/></clipPath>`); this.frau.setAttribute("clip-path", "url(#p49f-c)");
    this.platz.innerHTML = NATUR.platte(-80, 2000, G, { tiefe: 92, dicke: 20 }) + NATUR.wolke(760, 190, 210, { form: 1 }) + NATUR.wolke(1010, 110, 130, { form: 0 });
    // Löschfahrzeug von der Seite, das Heck zeigt zur Straße: Rollläden, Leiter, Haspel, Kupplung, Blinklicht
    const Y = G - 30, rad = x => kreis(x, Y - 26, 50) + kreis(x, Y - 26, 30, "url(#p49f-r)", 3.5) + kreis(x, Y - 26, 11, WEISS, 3.5), lade = (x, b) => { let d = ""; for (let i = 1; i < 9; i++) d += `M${x},${Y - 268 + i * 18}h${b}`; return viereck(x, Y - 268, b, 164) + strich(d, 2.5) + viereck(x + b / 2 - 16, Y - 122, 32, 9, WEISS, 3); };
    this.auto.innerHTML = viereck(-60, Y - 338, 452, 16) + viereck(-60, Y - 366, 452, 10, WEISS, 3.5) + strich([0, 1, 2, 3, 4, 5, 6, 7].map(i => `M${20 + i * 50},${Y - 356}v18`).join(""), 3.5) + viereck(388, Y - 372, 12, 56) + viereck(300, Y - 322, 14, 22) + viereck(60, Y - 322, 14, 22)
      + flaeche(`M-60,${Y - 300}H400L416,${Y - 284}V${Y - 40}H-60Z`) + viereck(-60, Y - 92, 474, 24, "url(#p49f-r)", 3.5) + lade(-40, 190) + lade(172, 190)
      + viereck(-60, Y - 44, 484, 18) + `<path d="M182,${Y - 26}a62,62 0 0 1 124,0Z" fill="${PAPIER}"${st(5)}/>` + rad(244) + viereck(378, Y - 290, 26, 34, WEISS, 3.5) + viereck(380, Y - 160, 24, 52, WEISS, 3.5) + strich(`M380,${Y - 134}h24`, 3.5) + viereck(414, Y - 74, 26, 34) + viereck(438, Y - 80, 12, 46);
    this.blink = [366, Y - 300];
    // Haus: Dach mit Ziegeln und Gaube, Fenster mit Läden, Blumenkästen, Eingang mit Stufen
    const HX = 1190, HB = 590, OB = 250, F = G - 26; let zi = ""; for (let r = 0; r < 4; r++) for (let i = 0; i < 18; i++) { const x = HX - 20 + i * 36 + (r % 2) * 18, y = 118 + r * 34; if (x > HX + 78 - r * 30 && x < HX + HB - 104 + r * 30) zi += `M${x},${y}q18,20 36,0`; }
    let stein = ""; for (const [x, y] of [[1212, 292], [1452, 330], [1500, 420], [1210, 560], [1740, 560], [1470, 590], [1716, 640], [1216, 700], [1450, 740], [1730, 760], [1290, 290], [1486, 280]]) stein += `M${x},${y}h34M${x + 14},${y + 14}h34M${x + 34},${y}v14`;
    const fen = (x, y, b, h) => viereck(x - 40, y - 6, 34, h + 12, WEISS, 3.5) + viereck(x + b + 6, y - 6, 34, h + 12, WEISS, 3.5) + strich([0, 1, 2, 3, 4].map(i => `M${x - 34},${y + 20 + i * h / 5.4}h22M${x + b + 12},${y + 20 + i * h / 5.4}h22`).join(""), 2.5) + viereck(x, y, b, h, PAPIER);
    this.kasten = (x, y, b) => { let l = ""; for (let i = 0; i < 5; i++) { const q = x + 14 + i * (b - 28) / 4; l += strich(`M${q},${y}v-14`, 3) + kreis(q, y - 20, 9, WEISS, 3.5) + punkt(q, y - 20, 2.5); } return l + viereck(x - 8, y, b + 16, 28); };
    this.haus.innerHTML = viereck(1640, 40, 54, 100) + viereck(1632, 34, 70, 16) + viereck(HX, OB, HB, F - OB) + strich(stein, 3) + flaeche(`M${HX - 44},${OB + 6}L${HX + 66},84H${HX + HB - 66}L${HX + HB + 44},${OB + 6}Z`) + strich(zi, 2.5) + viereck(HX - 50, OB - 2, HB + 100, 16)
      + fen(1262, 322, 150, 180) + fen(1564, 322, 160, 188) + strich("M1262,384h150M1337,384v118", 3.5) + fen(1564, 606, 160, 128) + strich("M1644,606v128M1564,650h160", 3.5) + flaeche("M1568,610h34q-2,50 -30,72Z", WEISS, 3) + flaeche("M1720,610h-34q2,50 30,72Z", WEISS, 3)
      + viereck(1262, 594, 146, F - 594 - 28) + viereck(1280, 612, 110, F - 640 - 6, WEISS, 3.5) + viereck(1296, 630, 78, 62, PAPIER, 3.5) + kreis(1374, 738, 6, WEISS, 3.5) + viereck(1236, F - 30, 198, 18) + viereck(1216, F - 14, 238, 20) + flaeche("M1248,592h174l-16,-24H1264Z") + viereck(1446, 640, 34, 44, WEISS, 3.5) + strich("M1454,652h18", 3.5);
  },
  /* Wasserstrahl von (x, y) nach (zx, zy), Scheitel h darüber, zu u Teilen ausgefahren */
  strahl(x, y, zx, zy, h, u, f, b = 26) {
    const P = []; for (let i = 0; i <= 26 * u; i++) P.push(wurf([x, y], [zx, zy], h, i / 26));
    if (P.length < 2) return "";
    const d = kurve(P); return schlauch(d, b) + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="34 46" stroke-dashoffset="${r1(-f * 26)}"/>`;
  },
  tropfen(x, y, f, n, weit, hoch) {
    let d = ""; for (let i = 0; i < n; i++) { const t = (f / 15 + i / n) % 1, w = (zufall(i + 3) * 2 - 1) * weit; d += `M${r1(x + w * t)},${r1(y - 4 * hoch * (0.6 + 0.5 * zufall(i + 50)) * t * (1 - t) + 130 * t * t)}q9,15 0,21q-9,-6 0,-21`; }
    return flaeche(d, WEISS, 3.5);
  },
  zeige(f) {
    // Probe bis 118, dann spult sie samt Stoppuhr zurück; ab NEU der Ernstfall
    const G = this.G, g = 2.75, HEIM = 118, NEU = 140, zwei = f >= NEU, t = f - NEU, KNALL = 84, e = zwei ? t : f < HEIM ? f : mische(82, 0, anteil(f, HEIM, NEU - HEIM - 1));
    const zurueck = f >= HEIM && !zwei;
    // Stoppuhr
    const teil = zwei ? 0.24 * Math.min(anteil(f, NEU + 4, 74), 1) : f < HEIM ? anteil(f, 4, 104) : 1 - sanft(anteil(f, HEIM, 21)), ok = zwei ? plopp(f, NEU + 80, 12) : 0, X = 560, Y = 220, R = 108, a = Math.min(teil, 0.9999) * PI2;
    let U = viereck(X - 20, Y - R - 42, 40, 34) + `<g transform="rotate(42 ${X} ${Y})">${viereck(X - 14, Y - R - 26, 28, 24)}</g>` + kreis(X, Y, R) + kreis(X, Y, R - 12, WEISS, 3);
    if (ok) U += bei(X, Y, kreis(0, 0, 84, GRUEN) + haken(0, 6, 102, 16), 0, ok);
    else { if (teil > 0.004) U += flaeche(`M${X},${Y}V${Y - 74}A74,74 0 ${a > Math.PI ? 1 : 0} 1 ${r1(X + 74 * Math.sin(a))},${r1(Y - 74 * Math.cos(a))}Z`, "url(#p49f-r)", 3.5); let d = ""; for (let i = 0; i < 12; i++) d += `M${r1(X + 92 * Math.sin(i * PI2 / 12))},${r1(Y - 92 * Math.cos(i * PI2 / 12))}L${r1(X + (i % 3 ? 84 : 76) * Math.sin(i * PI2 / 12))},${r1(Y - (i % 3 ? 84 : 76) * Math.cos(i * PI2 / 12))}`; U += strich(d, 3.5) + strich(`M${X},${Y}L${r1(X + 78 * Math.sin(a))},${r1(Y - 78 * Math.cos(a))}`, 7, rund) + punkt(X, Y, 9); }
    const klingel = f >= 108 && f < 118 ? 5 * Math.sin(f * 2) : 0; this.uhr.innerHTML = `<g transform="rotate(${r1(klingel)} ${X} ${Y})">${U}</g>` + bei(...this.blink, viereck(-20, -26, 40, 26, zwei && t < 84 && f % 14 < 7 ? INK : WEISS) + viereck(-26, -4, 52, 8, WEISS, 3.5));
    // Mädchen am Fenster: schaut der Übung zu, ruft beim Ernstfall, winkt am Ende
    const FX = 1650, FY = 510 + 36 * 2.6, m = { x: FX, y: FY, blick: 315, g: 2.6, wer: "dutt", lid: MENSCH.lid(f, 7), arme: [{ zu: [FX - 40, 500], hand: "locker" }, { zu: [FX + 34, 500], hand: "locker" }], mund: "laecheln", seh: [-0.6, 0.5] };
    const wink = { ...m, arme: [{ winkel: [-140 - 9 * Math.sin(f * 0.4), 36 + 14 * Math.sin(f * 0.4 - 0.6)], hand: "offen" }, m.arme[1]], mund: "froh", augen: "froh" }, ruf = { ...m, arme: [{ zu: [FX - 42, 432 + 3 * Math.sin(f * 0.7)], hand: "offen" }, { zu: [FX + 8, 434 + 3 * Math.sin(f * 0.7)], hand: "offen" }], mund: "staunen", augen: "gross", brauen: "sorge", kopf: { neig: 4 } };
    this.frau.innerHTML = MENSCH.zeichne(zwei ? ueber(ruf, wink, gleit(f, NEU + 88, 10)) : f < KNALL ? m : ueber(ueber(m, { ...m, mund: "lachen", augen: "froh", kopf: { neig: 6 * Math.sin(f * 0.5) } }, gleit(f, KNALL + 4, 8)), ruf, gleit(f, NEU - 8, 8)));
    this.rahmen.innerHTML = this.kasten(1564, 510, 160) + this.kasten(1262, 502, 150);
    // Feuer im linken Fenster, nur beim zweiten Mal
    let F = "";
    if (zwei) { const s0 = plopp(f, NEU + 2, 10) * (1 - weg(f, NEU + 62, 16)), s = Math.floor(f / 4) % 3; if (s0 > 0.02) F += bei(1337, 500, flaeche(`M-52,0Q-78,-60 ${-30 + 5 * s},-112Q-24,-84 -4,-80Q-16,-130 ${20 - 5 * s},-172Q22,-116 50,-84Q70,-42 48,0Z`) + flaeche(`M-20,0Q-32,-28 ${-4 + 3 * s},-62Q26,-34 20,0Z`, "url(#p49f-r)", 3.5), 0, s0, s0 * (1 + 0.08 * s));
      if (t > 66 && t < 118) { const l = []; for (let i = 0; i < 6; i++) { const q = t - 66 - i * 5; if (q > 0) l.push([1337 + 22 * Math.sin(q * 0.12 + i), 480 - q * 5.4, 30 * Math.min(q / 8, 1) * (1 - sanft((q - 16) / 24))]); } F += schwaden(l); }
      F += this.kasten(1262, 502, 150); }
    this.feuer.innerHTML = F;
    // Zwei Leute: a an der Spritze, b dahinter. Beide Hände liegen am Schlauch
    const start = [770, 640], ziel = [1020, 836], ab = zwei ? [2, 5] : [4, 9], tk = zwei ? 5 : 6, HOCH = 44 * g, los = weg(e, KNALL + 2, 9), nass = !zwei && e >= KNALL, fertig = zwei ? gleit(f, NEU + 86, 12) : 0;
    const L = [0, 1].map(i => {
      const griff = s => { const y = G - HOCH, vor = i ? 0 : 1; return { arme: [{ zu: [s.x + 9 * g, y + 2], hand: "faust", haelt: true }, { zu: [s.x + 25 * g, y - 3 - 7 * vor], hand: "faust", haelt: true }] }; };
      let p = person(e, { x: start[i], y: G - i * 0, blick: 90, g, wer: "helm", saat: i + 8, mund: "ruhig" }, [["geh", ab[i], ziel[i], { lauf: true, takt: tk, mit: griff }]]);
      p = { ...p, ...griff(p), lehne: (p.lehne || 0) + (p.unterwegs ? 0 : 6), mund: "gepresst", brauen: "tief" };
      if (!zwei && e > 56 && e < KNALL) p = dazu(p, i ? { kopf: { neig: 12 }, augen: "gross", brauen: "hoch", mund: "klein" } : { kopf: { neig: 12 + 3 * Math.sin(e * 0.5) }, brauen: "skeptisch", mund: "schief", seh: [0.6, 0.6] }, gleit(e, 56, 8));
      if (nass) p = dazu(p, { arme: [{ winkel: [30 + 5 * Math.sin(e * 0.3 + i), 30], hand: "offen" }, { winkel: [44 + 5 * Math.sin(e * 0.3 + i + 1), 30], hand: "offen" }], kopf: { neig: 9, dy: 1 }, kruemme: 8, augen: "zu", brauen: "tief", mund: "gepresst", lehne: 0 }, gleit(e, KNALL + 1, 7));
      if (zwei && t > 42 && t < 90) p = dazu(p, { lehne: -5 + 1.2 * Math.sin(f * 1.4) }, gleit(t, 42, 5) * (1 - gleit(t, 80, 8)));
      if (fertig) p = dazu(p, i ? { arme: [p.arme[0], { winkel: [112 + 8 * Math.sin(f * 0.3), 20], hand: "offen" }], mund: "froh", augen: "froh", brauen: "keine", lehne: 0, kopf: { neig: -5 } } : { mund: "froh", augen: "froh", brauen: "keine", lehne: 0, kopf: { neig: -6 } }, fertig);
      return p;
    });
    const [A, B] = L, y0 = G - HOCH, unten = G + 2, sink = nass ? sanft(los) ** 2 : 0, hy = y => mische(y, unten, sink), druck = zwei ? weg(t, 40, 8) * (1 - weg(t, 80, 8)) : weg(e, 62, 20) * (1 - los);
    const KX = 452, KY = G - 86, weit = B.x - 60 - KX, schlaff = 1 - sanft((B.x - 520) / 320), dick = 19 + 4 * druck;
    // am Boden: solange noch Schlauch übrig ist, liegt er in Bögen
    const NX = Math.min(530 + (B.x - 640) * 0.45, 610), knoten = zwei ? 1 - weg(t, 2, 12) : 1, boden = [[KX, KY], [KX + 34, KY + 6], [KX + 60, G - 8]], nach = [[Math.max(NX + 134, B.x - 84), G + 10]];
    const hebe = [[B.x - 22, hy(G - 60)], [B.x + 9 * g, hy(y0 + 2)], [B.x + 25 * g, hy(y0 - 3)]], vor = [[A.x + 9 * g, hy(y0 + 2)], [A.x + 25 * g, hy(y0 - 10)]], kipp = mische(zwei ? mische(-10, -36, gleit(t, 36, 6) * (1 - fertig)) : -10, 4, sink), dx = A.x + 25 * g, dy = hy(y0 - 10), mund = [dx + 74 * Math.cos(kipp * Math.PI / 180), dy + 74 * Math.sin(kipp * Math.PI / 180)];
    const mitte = [(B.x + A.x) / 2 + 18, hy(y0 + 12)];
    // Der Knoten: eine Schlinge, durch die der Schlauch noch einmal läuft; die Kreuzungen liegen abwechselnd oben und unten
    const s = 1.02 - 0.12 * weg(e, 20, 20), kn = [[-128, 0], [-74, -4], [-6, -24], [46, -70], [20, -128], [-44, -118], [-58, -60], [-44, 4], [-4, 14], [12, -34], [30, -84], [84, -92], [118, -34], [160, 0]].map(([x, y]) => [NX + x * s, G + 10 - 8 * schlaff + (y * knoten) * s * 1.12]);
    const glatt = (p, von, bis) => { const o = []; for (let i = Math.floor(von * 12); i <= bis * 12; i++) { const v = i / 12, j = Math.min(Math.floor(v), p.length - 2), u = v - j, q = k => p[Math.min(Math.max(k, 0), p.length - 1)]; o.push([0, 1].map(k => 0.5 * (2 * q(j)[k] + (q(j + 1)[k] - q(j - 1)[k]) * u + (2 * q(j - 1)[k] - 5 * q(j)[k] + 4 * q(j + 1)[k] - q(j + 2)[k]) * u * u + (3 * q(j)[k] - q(j - 1)[k] - 3 * q(j + 1)[k] + q(j + 2)[k]) * u ** 3))); } return "M" + ecken(o); };
    const alle = [...boden, ...kn.slice(1, -1), ...nach, ...hebe, mitte, ...vor], o0 = boden.length - 1, stueck = (v, b) => `<path d="${glatt(alle, o0 + v, o0 + b)}" fill="none" stroke="${INK}" stroke-width="${r1(dick + 5)}" stroke-linejoin="round"/><path d="${glatt(alle, o0 + v - 0.17, o0 + b + 0.17)}" fill="none" stroke="${WEISS}" stroke-width="${r1(dick - 5)}"/>`;
    const glatter = [...boden.slice(0, 3), [NX - 60, G + 12], ...nach, ...hebe, mitte, ...vor], gerade = zwei && knoten < 0.06, ganz = gerade ? schlauch(glatt(glatter, 0, glatter.length - 1), dick) : schlauch(glatt(alle, 0, alle.length - 1), dick);
    let S = ganz;
    if (!gerade && knoten > 0.4) { for (let v = 0.5; v < 13; v += 0.5) S += stueck(v, v + 0.5); S += stueck(1.0, 1.75) + stueck(3.0, 3.75); }
    const spritze = bei(dx, dy, flaeche("M-14,-13L46,-9V9L-14,13Z") + viereck(44, -12, 26, 24) + viereck(4, 10, 12, 24, WEISS, 3.5) + strich("M24,-11V11", 3.5), kipp);
    if (!zwei && e > 58 && e < KNALL) { const b = 1 + 1.1 * anteil(e, 60, KNALL - 60) + 0.05 * Math.sin(e * 2.2); S += `<ellipse cx="${NX - 84}" cy="${r1(G + 8 - 9 * b)}" rx="${r1(28 * b)}" ry="${r1(19 * b)}" fill="${WEISS}"${st(5)}/>` + strich(`M${r1(NX - 84 - 30 * b)},${r1(G - 6 - 26 * b)}l-12,-12M${NX - 84},${r1(G - 10 - 30 * b)}v-18M${r1(NX - 84 + 30 * b)},${r1(G - 6 - 26 * b)}l12,-12`, 3.5, rund); }
    // Ebenen: Schlauch am Boden, b mit Schlauch in den Händen, dann a; jeder nahe Arm liegt vor dem Schlauch
    const grenze = B.x - 40, teil1 = (id, x0, x1, inhalt) => `<clipPath id="${id}"><rect x="${r1(x0)}" y="0" width="${r1(Math.max(x1 - x0, 1))}" height="1080"/></clipPath><g clip-path="url(#${id})">${inhalt}</g>`, trenn = (A.x + B.x) / 2 + 24;
    this.boden.innerHTML = nass ? "" : teil1("p49f-1", 0, grenze + 1, S);
    this.leute.innerHTML = nass ? MENSCH.zeichne(B) + MENSCH.zeichne(A) + S + spritze : MENSCH.zeichne({ ...B, ding: teil1("p49f-2", grenze - 1, trenn + 1, S) }) + MENSCH.zeichne({ ...A, ding: teil1("p49f-3", trenn - 1, 1920, S) + spritze });
    // Wasser
    let N = "";
    if (!zwei) {
      if (e > 58 && e < KNALL) N += flaeche(`M${r1(mund[0] + 2)},${r1(mund[1] + 8 + ((e * 7) % 90))}q9,15 0,21q-9,-6 0,-21`, WEISS, 3.5);
      if (nass && !zurueck) { const u = anteil(f, KNALL, 7), aus = 1 - anteil(f, 110, 8); N += this.strahl(NX - 84, G - 14, 930, G - 250, 330, u, f, 30 * Math.max(aus, 0.25)) + (u >= 1 ? this.tropfen(920, G - 290, f, 12, 190, 120) + this.tropfen(740, G - 320, f + 7, 7, 120, 90) : ""); }
      const pf = zurueck ? 1 - gleit(f, HEIM, 14) : weg(f, 92, 24); if (pf > 0.05) this.boden.innerHTML = `<ellipse cx="880" cy="${G + 6}" rx="${r1(290 * pf)}" ry="${r1(20 * pf)}" fill="${WEISS}"${st(3.5)}/>` + this.boden.innerHTML;
    } else if (t >= 44 && t < 86) { const u = anteil(t, 44, 8), rest = 1 - anteil(t, 78, 8); N += this.strahl(mund[0], mund[1], 1337, 440, 150, u, f, 26 * Math.max(rest, 0.25)) + (u >= 1 ? this.tropfen(1337, 420, f, 9, 120, 80) : ""); }
    this.wasser.innerHTML = N;
  }
};

/* ---- 424 Der Rettungsring im Kasten ------------------------------------ */
const p49ring = {
  n: 300,
  baue(svg) {
    const K = this.K = 640, X = this.X = 660, LX = this.LX = 1196, WL = this.WL = 842;     // Kai oben, Mitte des Kastens, Leiter, Wasserlinie
    ebenen(this, svg, "p49g-r", "himmel", "boje", "kai", "kasten", "fig", "schwimmer", "wasser");
    this.himmel.innerHTML = NATUR.wolke(1560, 250, 250, { form: 0 }) + NATUR.wolke(1790, 390, 150, { form: 1 }) + NATUR.wolke(180, 200, 180, { form: 2 });
    let fugen = ""; for (let r = 0; r < 4; r++) { const y = K + 78 + r * 66; fugen += `M-20,${y}H1330`; for (let i = 0; i < 9; i++) { const x = 60 + i * 168 + (r % 2) * 84; if (x < 1320) fugen += `M${x},${y}v66`; } }
    this.kai.innerHTML = flaeche(`M-20,${K + 20}H1330V1100H-20Z`, WEISS) + strich(fugen, 3) + flaeche(`M-20,${K - 26}H1322L1346,${K + 14}V${K + 44}H-20Z`) + strich(`M-20,${K + 14}H1346`, 3.5)
      + flaeche(`M300,${K + 4}v-34h-10v-14h44v14h-10v34Z`) + viereck(X - 12, K - 400, 24, 398) + viereck(X - 34, K - 6, 68, 14) + NATUR.leiter(LX, 1010, K - 128, { breit: 78, sprosse: 38 });
    const teil = (a0, a1, ra, ri) => `M${r1(ra * Math.cos(a0))},${r1(ra * Math.sin(a0))}A${ra},${ra} 0 0 1 ${r1(ra * Math.cos(a1))},${r1(ra * Math.sin(a1))}L${r1(ri * Math.cos(a1))},${r1(ri * Math.sin(a1))}A${ri},${ri} 0 0 0 ${r1(ri * Math.cos(a0))},${r1(ri * Math.sin(a0))}Z`;
    let ring = kreis(0, 0, 88, GRUEN); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; ring += flaeche(teil(a - 0.28, a + 0.28, 88, 45), WEISS, 3.5); } this.ring = ring + kreis(0, 0, 45, PAPIER);
    // Schild: Schlüssel, Rathaus, Uhrzeit
    this.schild = viereck(-140, 0, 280, 92) + kreis(-106, 46, 15, WEISS, 5) + strich("M-91,46H-54M-64,46V60M-76,46V57", 5) + strich("M-40,46h20m-8,-8l8,8l-8,8", 3.5) + flaeche("M-10,72V44L24,22L58,44V72Z", WEISS, 3.5) + strich("M4,72V50M24,72V50M44,72V50M-16,72H64", 3.5) + kreis(104, 46, 26, WEISS, 5) + strich("M104,46V30M104,46L115,52", 3.5, rund);
  },
  zeige(f) {
    const K = this.K, X = this.X, WL = this.WL, LX = this.LX, g = 2.8, HX = X - 154, X0 = HX - 50;
    const DA = 2 + dauer(-120, X0, g, { lauf: true, takt: 7 }), LIES = 104, ZUCK = 150, LOS = 104, AN = LOS + 62, HOCH = AN + 14, sprosse = 38, STUFEN = 7, takt = 8, OBEN = HOCH + STUFEN * takt;
    // Kasten: er rappelt, das Schloss hält. Links am Kasten ein Griff
    const zug = gleit(f, DA + 4, 6) * (1 - gleit(f, LIES - 8, 8)), ruck = zug * 5 * Math.max(Math.sin((f - 44) * 0.62), 0);
    this.kasten.innerHTML = bei(X - ruck, K - 300, viereck(-122, -112, 244, 224, PAPIER) + this.ring + strich("M-96,-40L-46,-88M-96,-8L-14,-88M54,88L98,46", 3.5, rund) + strich("M-122,46h-26v58h26", 13) + strich("M-122,46h-26v58h26", 4, ' style="stroke:#fff"') + bei(112, 6, strich("M-12,4V-12a12,12 0 0 1 24,0V4", 7) + viereck(-20, 0, 40, 36) + punkt(0, 15, 5) + strich("M0,15v10", 3.5), ruck * 4), -ruck * 0.35) + bei(X, K - 178, this.schild);
    // Am Kai: rennen, mit beiden Händen am Griff ziehen, das Schild lesen, ratlos die Schultern heben, dann hinüberschauen
    let p = person(f, { x: -120, y: K, blick: 90, g, wer: "schirm", saat: 5, brauen: "sorge" }, [["geh", 0, X0, { lauf: true, takt: 7 }], ["dreh", ZUCK, 0, 14], ["dreh", OBEN + 6, 45, 14]]);
    if (f >= DA) {
      const griff = [0, 1].map(i => ({ zu: [HX + 6 - ruck, K - 236 + i * 32 + 0.35 * ruck], hand: "faust", haelt: true, lage: i ? undefined : "vorn" }));
      const zieht = { ...p, arme: griff, lehne: -3 - 1.7 * ruck, huefte: [-2 - 0.5 * ruck, 1.5 + 0.5 * ruck], augen: ruck > 1 ? "zu" : "punkt", brauen: "tief", mund: "gepresst", kopf: { neig: 2 + ruck } };
      p = dazu(p, zieht, gleit(f, DA, 7));
      const liest = { arme: [{ winkel: [4, 10] }, { zu: [X - 128, K - 124], hand: "zeigen" }], lehne: 9, huefte: [-1, 0], kopf: { neig: 13 }, augen: "punkt", brauen: "skeptisch", mund: "klein", seh: [0.8, 0.5] };
      p = dazu(p, liest, gleit(f, LIES - 4, 10));
      if (f >= ZUCK - 12) p = dazu(p, { arme: [{ winkel: [4, 8] }, { winkel: [4, 8] }], lehne: 0, huefte: [0, 0], kopf: { neig: 4 } }, gleit(f, ZUCK - 12, 11));
      if (f >= ZUCK + 7) p = dazu(p, { arme: [{ winkel: [42, 74], hand: "offen" }, { winkel: [42, 74], hand: "offen" }], lehne: 0, huefte: [0, 0], kopf: { neig: 7, dy: 1.4 }, brauen: "sorge", mund: "schief", seh: [0, 0] }, gleit(f, ZUCK + 7, 11));
      if (f >= OBEN + 4) p = dazu(p, { arme: [{ winkel: [6, 10] }, { winkel: [8, 12] }], kopf: { neig: 0, dy: 0 }, augen: "gross", brauen: "hoch", mund: "klein", seh: [0.8, 0] }, gleit(f, OBEN + 4, 12));
    }
    this.fig.innerHTML = MENSCH.zeichne(p);
    // Im Wasser: rufen und winken, kraulen, an die Leiter fassen, Sprosse für Sprosse hinauf, zur Seite auf den Kai
    const wip = NATUR.wellenhoehe(f, 1600, { oben: WL, welle: 9 }) - WL, RX = 1640, SX = LX + 118; let q, vorn = false, trocken = 0;
    const ruft = { x: RX, y: WL + 47 * g + wip, blick: 315, g, wer: "vollbart", beine: [{ winkel: [20 + 14 * Math.sin(f * 0.22), 30] }, { winkel: [20 - 14 * Math.sin(f * 0.22), 30] }], arme: [{ winkel: [132 + 13 * Math.sin(f * 0.34), 18 + 12 * Math.sin(f * 0.34 - 0.8)], hand: "offen" }, { winkel: [-146 - 13 * Math.sin(f * 0.34 + 1), 14 + 12 * Math.sin(f * 0.34 + 0.2)], hand: "offen" }], mund: "staunen", augen: "gross", brauen: "sorge", kopf: { neig: -5 }, lid: 0 };
    const krault = () => { const t = (f - LOS - 8) / 26, x = mische(RX - 30, SX, sanft(0.12 + 0.88 * anteil(f, LOS + 8, AN - LOS - 8)) * 1), arm = v => { const a = (v % 1 + 1) % 1; return { winkel: [a < 0.55 ? mische(172, -20, a / 0.55) : mische(340, 172, (a - 0.55) / 0.45), a > 0.55 ? 46 * Math.sin((a - 0.55) / 0.45 * Math.PI) : 8], hand: "offen" }; }; return { x: x + 26, y: WL + 28 * g + wip * 0.7, blick: 270, g, wer: "vollbart", lehne: 70 + 3 * Math.sin(t * PI2 * 2), beine: [{ winkel: [-72 + 13 * Math.sin(f * 0.75), 12] }, { winkel: [-72 - 13 * Math.sin(f * 0.75), 12] }], arme: [arm(t), arm(t + 0.5)], kopf: { neig: -52 + 5 * Math.sin(t * PI2 * 2) }, mund: Math.sin(t * PI2 * 2) > 0 ? "klein" : "gepresst", augen: "zu", brauen: "tief", lid: 0 }; };
    if (f < LOS + 14) q = zahl(ruft, krault(), gleit(f, LOS, 14));
    else if (f < AN) q = krault();
    else {
      const start = K - 8 + (STUFEN - 1) * sprosse, stufe = MENSCH.leiter(Math.max(f - HOCH, 0) / takt * sprosse, { x: LX, y: start, sprosse, g, breit: 78 / g }), klemm = a => ({ ...a, zu: [a.zu[0], Math.max(a.zu[1], K - 122)] });
      const klettert = { ...stufe, g, wer: "vollbart", arme: stufe.arme.map(klemm), kopf: { neig: 0, dy: -1 } };
      if (f < HOCH) q = ueber({ ...krault(), arme: krault().arme }, klettert, gleit(f, AN, 13));
      else if (f < OBEN) q = klettert;
      else {
        const ZX = LX - 190; q = person(f, { x: LX, y: K - 8, blick: 180, g, wer: "vollbart", saat: 9, arme: klettert.arme.map(a => a), kopf: { neig: 0, dy: -1 } }, [["schritt", OBEN + 4, [LX - 96, K], 16], ["schritt", OBEN + 20, [ZX, K], 16], ["dreh", OBEN + 34, 315, 14]]);
        q = dazu(q, { arme: [{ winkel: [10, 10] }, { winkel: [10, 10] }], kopf: { neig: 0, dy: 0 } }, gleit(f, OBEN + 4, 12));
        if (f >= OBEN + 40) q = dazu(q, { arme: [{ winkel: [14, 8], hand: "offen" }, { zu: [ZX - 2 * g, K - 40 * g], hand: "faust" }], augen: "halb", brauen: "tief", mund: "gepresst", kopf: { neig: 2 }, seh: [-1, 0] }, gleit(f, OBEN + 40, 12));
        trocken = gleit(f, OBEN + 20, 30);
      }
      vorn = f >= HOCH + takt;
    }
    let tr = ""; if (vorn) { const S = MENSCH.stelle(q); for (let i = 0; i < 6; i++) { const u = (f / 17 + i / 6) % 1, x = q.x + (i - 2.5) * 6.4 * g; tr += flaeche(`M${r1(x)},${r1(mische(S.huefte[1] - 30 * g + (i % 3) * 14 * g, q.y - 4, u * u))}q7,12 0,17q-7,-5 0,-17`, WEISS, 3); } }
    const pf = trocken > 0.05 ? `<ellipse cx="${LX - 190}" cy="${K + 2}" rx="${r1(84 * trocken)}" ry="${r1(9 * trocken)}" fill="${WEISS}"${st(3.5)}/>` : "";
    let ruf = ""; if (f < LOS - 2 && f % 28 < 18) ruf = strich([-0.5, 0, 0.5].map(a => { const e = -Math.PI * 0.86 + a * 0.62, S = [RX - 6, WL - 36 * g + wip]; return `M${r1(S[0] + 88 * Math.cos(e))},${r1(S[1] + 88 * Math.sin(e))}l${r1(34 * Math.cos(e))},${r1(34 * Math.sin(e))}`; }).join(""), 5, rund);
    this.schwimmer.innerHTML = pf + MENSCH.zeichne(q) + tr + ruf;
    // Boje und Wasser: Das Wasser liegt vor allem, was darin steckt
    const by = NATUR.wellenhoehe(f, 1830, { oben: WL, welle: 9 });
    this.boje.innerHTML = bei(1830, by + 20, flaeche("M-44,0L-20,-74H20L44,0Z") + strich("M-34,-30H34M-26,-54H26", 3.5) + viereck(-5, -112, 10, 38) + kreis(0, -120, 12, WEISS, 3.5), 5 * Math.sin(f * 0.07));
    let spritz = ""; if (f >= LOS + 10 && f < AN + 4) { const t = (f - LOS - 8) / 13, u = t % 1; for (let i = 0; i < 6; i++) { const h = 40 + 46 * zufall(i + 20 + Math.floor(t) * 7); spritz += flaeche(`M${r1(q.x - 176 + (i - 3) * 16 * (0.6 + u))},${r1(WL - 4 * h * u * (1 - u))}q6,10 0,15q-6,-5 0,-15`, WEISS, 3); } spritz += strich(`M${r1(q.x + 90)},${WL + 22}q34,-12 68,0t68,0M${r1(q.x + 120)},${WL + 48}q26,-10 52,0t52,0`, 3.5, rund); }
    this.wasser.innerHTML = NATUR.wasser("p49g-w", f, { oben: WL, welle: 9, tinte: 0.8 }) + spritz;
  }
};

Object.assign(EFFEKTE, { p49koffer, p49post, p49leine, p49uhr, p49mond, p49start, p49blasen, p49melder, p49wehr, p49ring });
}
