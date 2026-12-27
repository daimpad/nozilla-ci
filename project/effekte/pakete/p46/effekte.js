/* Paket 46: Daten, KI, Geräte. Aufbau: EFFEKTE.md, Bauweise. Figuren: MENSCH, Natur: NATUR */
"use strict";
{
/* ---- Zeichnen ---- */
const st = (w = 5, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}`;
const viereck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${st(w)}${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${st(w)}${mehr}/>`;
const rund = ' stroke-linecap="round"';
const vieleck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}"${st(w)}/>`;
const hell = (d, w = 3.5, mehr = "") => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;   // Linie auf einer schwarzen Fläche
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
const fuesse = (x, y, blick, g) => MENSCH.stand(x, y, blick, g);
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
    else p = MENSCH.misch(p, { ...haltung, ...(typeof ziel === "function" ? ziel(s, f) : ziel) }, ab <= 0 ? 1 : sanft((f - ab) / (n || 10)));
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

/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
/* zwei Haltungen gleicher Bauart (Arme und Beine als winkel) Zahl für Zahl mischen: Der Arm geht den Weg, den die Winkel nennen */
const zahl = (p, q, t) => t <= 0 ? p : t >= 1 ? q : typeof p === "number" && typeof q === "number" ? mische(p, q, t) : Array.isArray(p) && Array.isArray(q) ? p.map((v, i) => zahl(v, q[i], t)) : p && q && typeof p === "object" && typeof q === "object" ? Object.fromEntries([...new Set([...Object.keys(p), ...Object.keys(q)])].map(k => [k, k in p && k in q ? zahl(p[k], q[k], t) : typeof (p[k] ?? q[k]) === "number" ? mische(p[k] ?? 0, q[k] ?? 0, t) : t < 0.5 ? p[k] : q[k]])) : t < 0.5 ? p : q;

/* Wechsel zwischen zwei Abschnitten: Die Hände gehen vom letzten Ort des alten Abschnitts auf dem Weg eines Arms in die neue Haltung */
const anschluss = (alt, neu, t) => { if (t >= 1) return neu; const S = MENSCH.stelle(alt), a = neu.arme || []; return { ...neu, arme: [0, 1].map(i => ({ von: { ...((alt.arme || [])[i] || {}), winkel: undefined, von: undefined, nach: undefined, zu: [S.haende[i][0] - alt.x + neu.x, S.haende[i][1] - alt.y + neu.y] }, nach: a[i] || {}, t, ...(a[i]?.lage ? { lage: a[i].lage } : {}), ...(a[i]?.haelt ? { haelt: true } : {}) })) }; };

/* ---- 320 Blinder Passagier --------------------------------------------- */
/* Blatt, auch als Programmfenster */
const blatt46 = (b, h, z = 3, fill = WEISS) => viereck(-b / 2, -h / 2, b, h, fill) + strich(Array.from({ length: z }, (_, i) => `M${r1(-b * 0.32)},${r1(-h * 0.2 + i * h * 0.2)}h${r1(b * (i === z - 1 ? 0.4 : 0.64))}`).join(""), 3.5);
/* der schwarze Kasten: zwei helle Augen, ein Schild; Mitte unten bei (0, 0) */
const kasten46 = (b, h, text, { seh = [0, 0], zu = false, mund = 0 } = {}) => viereck(-b / 2, -h, b, h, INK) + [-1, 1].map(s => bei(s * b * 0.2, -h * 0.72, zu ? hell("M-15,0h30", 6) : viereck(-17, -17, 34, 34, PAPIER, 0) + viereck(-8 + 8 * seh[0], -8 + 8 * seh[1], 16, 16, INK, 0))).join("") + hell(mund > 0.3 ? `M${-b * 0.09},${r1(-h * 0.51)}Q0,${r1(-h * 0.43)} ${b * 0.09},${r1(-h * 0.51)}` : `M${-b * 0.06},${r1(-h * 0.49)}h${b * 0.12}`, 5, rund) + viereck(-b * 0.27, -h * 0.36, b * 0.54, h * 0.25, WEISS, 0) + wort(text, 0, -h * 0.235, Math.round(h * 0.2));
const p46passagier = {
  n: 268, varianten: { roboter: "Roboter mit Stern", kasten: "Schwarzer Kasten KI reicht den Text" },
  TEXTE: { ki: "KI", kurs: "KURSTEXT" },
  baue(svg, v) { this.k = v === "kasten"; ebenen(this, svg, "p46a-r", "platte", "hinten", "fig0", "kasten", "fig1", "vorn"); this.platte.innerHTML = NATUR.platte(180, 1810, 866, { tiefe: 70, dicke: 20 }); },
  zeige(f) {
    const G = 866, g = 4.5, q = g / 3.5, X = 520, L = 628, R0 = 1380, O = G - 238, B = G - 8;
    const auf = gleit(f, 28, 22), klappe = 128, hv = klappe * Math.sin(auf * 247 * Math.PI / 180), hh = klappe * 1.25 * Math.sin(auf * 112 * Math.PI / 180);
    const da = f >= 96, hoch = weg(f, 100, 16), winkt = gleit(f, 176, 8) - gleit(f, 212, 8), tippt = da && winkt < 0.1;
    // Kasten von vorn: hintere Klappe steht, vordere hängt über der Vorderseite
    let h = viereck(L + 6, O - Math.max(hh, 0), R0 - L - 12, Math.max(hh, 0), "url(#p46a-r)");
    // Der Roboter fährt aus dem Kasten hoch und tippt, das Gerät steht auf seinem Schoß
    if (hoch > 0) {
      const rx = 1010, ry = O + 250 * (1 - hoch) + feder(f, 116, 7, 0.9, 12), neig = winkt * -5, blinzelt = MENSCH.lid(f, 9) > 0.5;
      const arm = (s, hx, hy) => { const sx = rx + s * 88, sy = ry - 44; return schlauch(`M${sx},${r1(sy)}Q${r1(sx + s * 60)},${r1((sy + hy) / 2 + 16)} ${r1(hx)},${r1(hy)}`, 25) + kreis(hx, hy, 19); };
      const augen = [-34, 34].map(x => viereck(x - 17, -17, 34, 34, PAPIER, 3.5) + (blinzelt ? strich(`M${x - 11},0h22`, 5) : viereck(x - 7 + (winkt > 0.5 ? -7 : 0), winkt > 0.5 ? -6 : 1, 14, 14, INK, 0))).join("");
      const kopf = bei(0, -62, viereck(-14, -14, 28, 24) + bei(0, -72, strich("M0,-56V-92", 5) + flaeche("M0,-134L9,-107L36,-98L9,-89L0,-62L-9,-89L-36,-98L-9,-107Z", GRUEN) + viereck(-78, -56, 156, 112, INK) + viereck(-90, -18, 12, 36) + viereck(78, -18, 12, 36) + bei(0, -10, augen) + hell(winkt > 0.4 ? "M-24,28Q0,46 24,28" : "M-16,32h32", 5, rund), neig));
      const gibt = this.k ? gleit(f, 178, 14) : 0;
      if (this.k) {
        // Er hält ihr den fertigen Text hin, die andere Hand schreibt weiter
        const hx = mische(rx - 118, rx - 212, gibt), hy = mische(ry + 40, ry - 176, gibt) + 3 * Math.sin(f * 0.12) * gibt, tippt_ = i => f > 116 ? 7 * Math.max(0, Math.sin(f * 1.5 + i * Math.PI)) : 0;
        h += bei(rx, ry + 60, kasten46(236, 300, this.TEXTE.ki, { zu: blinzelt, seh: gibt > 0.4 ? [-0.9, 0.1] : [0, 0.8], mund: gibt })) + arm(1, rx + 74, ry - 2 - tippt_(1))
          + (gibt > 0.02 ? bei(hx - 26, hy - 66, viereck(-92, -92, 184, 200, GRUEN) + wort(this.TEXTE.kurs, 0, -58, 32) + strich("M-66,-24H66M-66,2H66M-66,28H66M-66,54H66M-66,80H6", 3.5), -5) + arm(-1, hx, hy) : arm(-1, rx - 74, ry - 2 - tippt_(0)));
      } else h += bei(rx, ry, viereck(-74, -64, 148, 130), 0, q) + bei(rx, ry, kopf, 0, q) + (winkt > 0.02 ? arm(-1, mische(rx - 40, rx - 196 + 20 * Math.sin(f * 0.6), winkt), mische(ry - 6, ry - 190, winkt)) : "");
      const tast = i => tippt ? 7 * Math.max(0, Math.sin(f * 1.5 + i * Math.PI)) : 0;
      h += this.k ? bei(rx, ry + 16, flaeche("M-124,30L-112,-46H112L124,30Z")) : (winkt <= 0.02 ? arm(-1, rx - 62, ry - 14 - tast(0)) : "") + arm(1, rx + 62, ry - 14 - tast(1)) + bei(rx, ry + 4, flaeche("M-124,30L-112,-66H112L124,30Z") + flaeche("M0,-44L4,-34L14,-30L4,-26L0,-16L-4,-26L-14,-30L-4,-34Z", INK, 0));
    }
    this.hinten.innerHTML = h;
    let k = viereck(L, O, R0 - L, B - O) + strich(`M${L + 40},${B - 24}v-52m-13,15l13,-17l13,17M${L + 84},${B - 24}v-52m-13,15l13,-17l13,17`, 5) + bei(1010, O + 150, viereck(-66, -46, 132, 92, WEISS, 3.5) + strich("M-66,-24H66M-46,-4H46M-46,16H20", 3.5) + punkt(-52, -35, 4) + punkt(-38, -35, 4) + punkt(-24, -35, 4));
    k += auf < 0.02 ? viereck(L - 6, O - 10, R0 - L + 12, 16) + viereck(976, O - 12, 68, 56, WEISS, 3.5) : hv >= 0 ? viereck(L, O - hv, R0 - L, hv) : viereck(L, O, R0 - L, -hv);
    this.kasten.innerHTML = k;
    // Die Figur: Klappen auf, hineingreifen, das Paket heben
    const kl = i => i ? [L + 30, O - Math.max(hh, 0) - 4] : [L + 18, O - hv - (hv >= 0 ? 4 : -4)];
    const ruhig = { arme: [{ winkel: [4, 12] }, { winkel: [6, 14] }], mund: "ruhig" };
    const fasst = { arme: [{ zu: kl(0), hand: "locker" }, { zu: kl(1), hand: "locker", lage: "hinten" }], lehne: 9, kopf: { neig: 6 }, seh: [0.3, 0.5] };
    const greift = { arme: [{ zu: [L + 34, O + 34], hand: "offen" }, { zu: [L + 74, O + 40], hand: "offen" }], lehne: 24, huefte: [-3, 1], kopf: { neig: 8 }, seh: [0.3, 0.8], mund: "klein" };
    const halt = (dx, dy, m = {}) => ({ arme: [{ zu: [X + (dx - 12) * q, G + (dy + 34) * q], hand: "locker", haelt: true }, { zu: [X + (dx + 46) * q, G + (dy + 40) * q], hand: "locker" }], lehne: 0, kopf: { neig: 0 }, ...m });
    const p = person(f, { x: X, y: G, blick: 90, g, wer: this.k ? "stirnband" : "haarbueschel", saat: 3 }, [["tu", 0, ruhig, 1], ["tu", 16, fasst, 11], ["tu", 52, greift, 10], ["tu", 66, halt(82, -200, { augen: "froh", mund: "laecheln", lehne: 2 }), 14],
      ["tu", 100, halt(70, -184, { augen: "gross", brauen: "hoch", mund: "staunen", lehne: -8, kopf: { neig: -5 } }), 7], ...this.k ? [["tu", 146, halt(74, -180, { brauen: "skeptisch", mund: "schief" }), 10], ["tu", 188, halt(40, -96, { brauen: "hoch", mund: "klein", kopf: { neig: -3 }, seh: [1, -0.1] }), 14], ["tu", 226, halt(40, -96, { brauen: "keine", mund: "laecheln", lehne: 5, kopf: { neig: 4 }, seh: [1, 0] }), 12]] : [], ["tu", this.k ? 999 : 142, halt(74, -180, { seh: [0.2, 0.9], kopf: { neig: 13 }, brauen: "skeptisch", mund: "schief" }), 10], ["tu", 172, halt(74, -180, { brauen: "hoch", mund: "klein", kopf: { neig: -5 } }), 9], ["tu", 222, halt(74, -180, { brauen: "skeptisch", mund: "schief", lehne: -3, kopf: { neig: 3 }, seh: [0.6, 0] }), 10]]);
    if (f >= 27 && f < 52) p.arme = fasst.arme;
    const S = MENSCH.stelle(p).haende, px = S[0][0] + 40, py = S[0][1] - 46 + 120 * (1 - gleit(f, 61, 15));
    const s = MENSCH.zeichne({ ...p, ding: f >= 61 ? bei(px, py, viereck(-58, -76, 116, 152) + strich("M-58,-46H58M-38,-20H38M-38,2H38M-38,24H10", 3.5) + punkt(-44, -61, 4) + punkt(-30, -61, 4) + punkt(-16, -61, 4), 2, 1.25) : "" });
    const drin = f >= 52 && f < 80; this.fig0.innerHTML = drin ? s : ""; this.fig1.innerHTML = drin ? "" : s;
    // Fertige Blätter fliegen heraus und landen auf dem Stapel
    let v = ""; [126, 146, 166, 226].forEach((ab, i) => { const t = anteil(f, ab, 26); if (t <= 0) return; const z = [1570 + (i % 2) * 10, G - 12 - i * 11], q = wurf([1290, O - 6], z, 190, t); v += t < 1 ? bei(q[0], q[1], blatt46(118, 84), 200 * t * (1 - t) * (i % 2 ? 1 : -1), 1, mische(1, 0.22, t * t)) : viereck(z[0] - 59, z[1] - 6, 118, 11, WEISS, 5); });
    this.vorn.innerHTML = v;
  }
};

/* ---- 323 Klappenschrank ------------------------------------------------ */
const p46klappen = {
  n: 270,
  baue(svg) {
    ebenen(this, svg, "p46b-r", "platte", "schrank", "lampen", "schnur", "hocker0", "fig", "hocker1");
    const G = this.G = 868; this.platte.innerHTML = NATUR.platte(210, 1760, G, { tiefe: 70, dicke: 20 });
    this.ort = []; for (let r = 0; r < 4; r++) for (let s = 0; s < 13; s++) this.ort.push([432 + s * 88, 190 + r * 116]);
    this.schrank.innerHTML = viereck(372, 84, 1176, 574) + viereck(348, 66, 1224, 22) + this.ort.map(([x, y]) => viereck(x - 37, y - 46, 74, 100, WEISS, 3.5) + kreis(x, y + 26, 9, INK, 0)).join("")
      + viereck(400, 700, 1120, G - 728, INK) + viereck(380, G - 40, 1160, 20) + viereck(330, 646, 1260, 56) + [570, 660, 750, 840, 1080, 1170, 1260, 1350].map(x => `<ellipse cx="${x}" cy="674" rx="13" ry="7" fill="${INK}"/>`).join("");
  },
  zeige(f) {
    const G = this.G, S = 960, g = 4.2, sitz = G - 112, GEHT = 172;
    // Vier Anrufe: Lampe an, Stecker aus dem Pult hinein, Lampe aus
    const ruf = [[8, 43, 840], [38, 47, 1080], [68, 34, 1170], [98, 30, 750]], stecker = ruf.map(([ab, o, b], i) => ({ ab, ziel: this.ort[o], buchse: [b, 674], seite: this.ort[o][0] > S ? 1 : 0, lampe: o }));
    // wenn niemand mehr da ist, geht eine Lampe nach der anderen an
    const an = i => { const q = stecker.find(s => s.lampe === i); if (f >= GEHT + 14) { const folge = Math.floor(zufall(i + 3) * 44); if (f >= GEHT + 14 + folge) return f - GEHT - 14 - folge; } if (q && f >= q.ab - 6 && f < q.ab + 19) return f - q.ab + 6; return -1; };
    const alle = f >= GEHT + 58;
    this.lampen.innerHTML = this.ort.map(([x, y], i) => { const t = an(i); return kreis(x, y - 12, 15, t >= 0 ? INK : WEISS, 3.5) + (t >= 0 ? strich([-2, -1, 0, 1, 2].map(k => { const a = -Math.PI / 2 + k * 0.62; return `M${r1(x + 21 * Math.cos(a))},${r1(y - 12 + 21 * Math.sin(a))}l${r1(8 * Math.cos(a))},${r1(8 * Math.sin(a))}`; }).join(""), 3.5, rund) : ""); }).join("")
      + bei(960, 66, viereck(-34, -12, 68, 14) + `<g transform="rotate(${r1(alle ? 11 * Math.sin(f * 1.5) : 0)} 0 -60)">` + kreis(0, -14, 9, INK, 0) + flaeche("M-32,-16Q-28,-26 -26,-44Q-22,-66 0,-66T26,-44Q28,-26 32,-16Z", alle ? GRUEN : WEISS) + "</g>" + (alle && f % 8 < 5 ? strich("M-52,-50l-20,-10M52,-50l20,-10M-56,-26h-22M56,-26h22", 5, rund) : ""));
    // Figur von hinten auf dem Hocker; die Hand holt den Stecker aus dem Pult und steckt ihn ein
    const sitzt = { x: S, y: G, blick: 180, g, wer: "dutt", sitz: [S, sitz], beine: [{ fuss: [S + 9 * g, G - 4] }, { fuss: [S - 9 * g, G - 4] }], lid: 0, strich: 5 };
    // In der Ruhe hängen die Arme seitlich am Körper; in der Rückenansicht liegt arme[1] links im Bild
    const hg = MENSCH.stelle({ ...sitzt, arme: [{ winkel: [9, 4] }, { winkel: [9, 4] }] }).haende.slice().sort((a, b) => a[0] - b[0]), ruht = hg;
    const hand = [ruht[0].slice(), ruht[1].slice()]; let akt = -1;
    stecker.forEach((q, i) => { const t = f - q.ab; if (t < 0 || t >= 29) return; akt = i; const r = ruht[q.seite], b = [q.buchse[0], q.buchse[1] - 20], z = [q.ziel[0], q.ziel[1] + 44];
      hand[q.seite] = t < 7 ? [mische(r[0], b[0], sanft(t / 7)), mische(r[1], b[1], sanft(t / 7))] : t < 19 ? [mische(b[0], z[0], sanft((t - 7) / 11)), mische(b[1], z[1], sanft((t - 7) / 11))] : t < 21 ? z : [mische(z[0], r[0], sanft((t - 21) / 8)), mische(z[1], r[1], sanft((t - 21) / 8))]; });
    let p;
    if (f < 142) { const nahe = akt < 0 ? 0 : (hand[stecker[akt].seite][0] - S) / 60, q = stecker[akt];
      p = { ...sitzt, sitz: [S, sitz - (akt < 2 ? 0 : 12 * gleit(f, q.ab + 6, 11) * (1 - gleit(f, q.ab + 21, 8)))], arme: [{ zu: hand[1], hand: "locker", lage: "hinten" }, { zu: hand[0], hand: "locker", lage: "hinten" }], kopf: { neig: akt < 0 ? 0 : 4 * nahe * Math.sin(Math.PI * anteil(f, q.ab, 29)), dx: 0 }, lehne: 0, huefte: [akt < 2 ? 0 : 8 * Math.sign(nahe) * sanft(Math.min(anteil(f, q.ab, 7), 1 - anteil(f, q.ab + 21, 8))), 0] }; }
    else {
      const steht = person(f, { x: S, y: G - 4, blick: 180, g, wer: "dutt", saat: 5, mund: "ruhig", arme: [{ winkel: [5, 8] }, { winkel: [5, 8] }] }, [["schritt", 154, [S + 118, G], 14], ["geh", GEHT, 2060, { takt: 6 }]]);
      const u = gleit(f, 142, 12); p = f < 154 ? MENSCH.misch({ ...sitzt, sitz: undefined, huefte: [0, MENSCH.stelle(sitzt).huefte ? ((G - MENSCH.stelle(sitzt).huefte[1]) / g - 29.7) * -1 : 0], arme: [{ zu: ruht[1], lage: "hinten" }, { zu: ruht[0], lage: "hinten" }] }, { ...steht, beine: sitzt.beine }, u) : steht;
    }
    this.fig.innerHTML = MENSCH.zeichne(p); if (f < 142) { const h = MENSCH.stelle(p).haende; hand[1] = h[0]; hand[0] = h[1]; }   // die Schnur folgt der gezeichneten Hand
    // Schnüre: vom Pult zum Stecker, in der Hand oder in der Buchse
    this.schnur.innerHTML = stecker.map((q, i) => { const t = f - q.ab; const b = q.buchse, z = [q.ziel[0], q.ziel[1] + 26], h = hand[q.seite], e = t < 7 ? [b[0], b[1] - 2] : t < 19 ? [h[0], h[1] - 12] : z, durch = t < 7 ? 0 : 46; if (t >= 0 && t < 7 || t < 0) return bei(b[0], b[1] - 4, viereck(-6, -26, 12, 24, INK, 0)); return schlauch(`M${r1(b[0])},${b[1]}Q${r1((b[0] + e[0]) / 2)},${r1(Math.max(b[1], e[1]) - 10 + durch * 0.2)} ${r1(e[0])},${r1(e[1] + 22)}`, 8, 3.5) + viereck(e[0] - 7, e[1] - 2, 14, 28, INK, 0); }).join("");
    const hocker = viereck(S - 70, sitz, 140, 18);
    this.hocker0.innerHTML = strich(`M${S - 44},${sitz + 14}L${S - 62},${G - 6}M${S + 44},${sitz + 14}L${S + 62},${G - 6}`, 14) + strich(`M${S - 44},${sitz + 14}L${S - 62},${G - 6}M${S + 44},${sitz + 14}L${S + 62},${G - 6}`, 5, ' style="stroke:#fff"') + strich(`M${S - 52},${G - 48}H${S + 52}`, 5) + (f < 150 ? "" : hocker); this.hocker1.innerHTML = f < 150 ? hocker : "";
  }
};

/* ---- 338 Zoll für Daten ------------------------------------------------ */
const blase46 = (x, y, b, h, sx, sy) => flaeche(`M${x - b},${y}C${x - b},${y - h * 1.32} ${x + b},${y - h * 1.32} ${x + b},${y}C${x + b},${y + h * 0.7} ${x + b * 0.5},${y + h} ${x + 16},${y + h}L${sx},${sy}L${x - 24},${y + h - 2}C${x - b * 0.7},${y + h * 0.9} ${x - b},${y + h * 0.6} ${x - b},${y}Z`);
const frage46 = (x, y, g) => `<text x="${r1(x)}" y="${r1(y)}" font-family="'Zilla Slab',serif" font-weight="700" font-size="${g}" text-anchor="middle" fill="${INK}">?</text>`;
/* Persönliche Dinge als Sinnbilder, Auflage bei (0, 0) */
const DING46 = {
  haus: flaeche("M-38,0V-44H38V0Z") + vieleck([[-52, -42], [0, -88], [52, -42]]) + viereck(-12, -30, 24, 30, WEISS, 3.5),
  herz: flaeche("M0,0C-70,-46 -48,-92 -18,-86Q-4,-83 0,-68Q4,-83 18,-86C48,-92 70,-46 0,0Z"),
  torte: flaeche("M-44,0V-40H44V0Z") + strich("M-44,-22q11,12 22,0t22,0t22,0t22,0", 3.5) + [-24, 0, 24].map(x => strich(`M${x},-40v-20`, 5) + punkt(x, -66, 4.5)).join(""),
  brief: viereck(-46, -62, 92, 62) + strich("M-46,-62L0,-24L46,-62", 3.5)
};
/* Eine Akte auf zwei Beinen. q: Stand oder Gang der Hausfigur, haende: Orte im Bild, m: Miene */
function akte46(q, haende, { mund = "ruhig", seh = 1, lid = 0, auf = 0, ding = "", hinten = "", neig = 0 } = {}) {
  const { x, y } = q, hu = y - 78 + (q.unterwegs ? 5 * Math.abs(Math.sin(q.x / 60)) : 0), arm = (s, h) => { const a = [x + s * 92, hu - 92]; return schlauch(`M${r1(a[0])},${r1(a[1])}Q${r1((a[0] + h[0]) / 2 + s * 14)},${r1(Math.max(a[1], h[1]) + 22)} ${r1(h[0])},${r1(h[1])}`, 20) + kreis(h[0], h[1], 17); };
  const bein = i => { const s = i ? 1 : -1, F = q.beine[i].fuss, w = q.beine[i].winkel || 0, k = [x + s * 34, hu - 6], e = [F[0] - 4, F[1] - 18]; return schlauch(`M${r1(k[0])},${r1(k[1])}Q${r1((k[0] + e[0]) / 2 + 14)},${r1((k[1] + e[1]) / 2)} ${r1(e[0])},${r1(e[1])}`, 24) + bei(F[0], F[1], flaeche("M-22,0V-12Q-20,-28 2,-26Q32,-22 34,-6V0Z"), w); };
  const auge = s => { const ax = 12 * seh + s * 30; return lid > 0.5 ? strich(`M${ax - 11},-196h22`, 5, rund) : `<ellipse cx="${ax}" cy="-196" rx="7" ry="${10 + 4 * auf}" fill="${INK}"/>` + (auf ? strich(`M${ax - 13},-226q13,-9 26,0`, 5, rund) : ""); };
  const m = { ruhig: "M-12,-160h28", froh: "M-20,-166Q4,-138 28,-166", welle: "M-16,-158q9,-10 18,0t18,0", offen: "M4,-168a11,12 0 1 0 .1,0Z" }[mund];
  return hinten + bein(1) + arm(1, haende[1]) + bein(0) + bei(x, hu, flaeche("M-100,0V-236Q-100,-250 -86,-250H-34L-14,-226H86Q100,-226 100,-212V0Z") + auge(-1) + auge(1) + strich(m, 5, rund) + strich("M-62,-104H62M-62,-74H62M-62,-44H14", 5), neig) + ding + arm(-1, haende[0]);
}
const koffer46 = (b, h, marke = "") => flaeche(`M-34,${-h}V${-h - 24}H34V${-h}`, "none", 9) + viereck(-b / 2, -h, b, h, INK) + hell(`M${-b / 2 + 3},${-h * 0.62}H${b / 2 - 3}`) + [-0.3, 0.3].map(q => viereck(q * b - 13 * Math.min(1, b / 160), -h * 0.62 - 11 * Math.min(1, b / 160), 26 * Math.min(1, b / 160), 24 * Math.min(1, b / 160), WEISS, 3.5)).join("") + marke;
const p46zoll = {
  n: 316,
  baue(svg) { ebenen(this, svg, "p46c-r", "platte", "schild", "zoll", "tisch", "koffer", "hand", "akte", "schranke", "vorn"); const G = this.G = 866;
    this.platte.innerHTML = NATUR.platte(40, 1880, G, { tiefe: 80, dicke: 20 });
    this.schild.innerHTML = strich("M1250,-10V92M1470,-10V92", 5) + viereck(1210, 92, 300, 96) + strich("M1280,140H1430M1398,112l32,28l-32,28", 9, rund); },
  zeige(f) {
    const G = this.G, g = 4.4, T = G - 214, A = 440, K = 830, B = 1262, Z = 1046, BR = 236, HO = 126;
    this.tisch.innerHTML = viereck(690, T + 26, 720, G - T - 40, "url(#p46c-r)") + viereck(660, T, 780, 28) + bei(1046, G - 48, viereck(-76, -80, 152, 100) + bei(0, 12, koffer46(76, 46)));
    const orte = { haus: [K - 74, 98], herz: [K - 8, 124], torte: [K + 62, 150], brief: [K + 40, 999] }, REIHE = ["brief", "haus", "herz", "torte"];
    const auf = gleit(f, 18, 12) - gleit(f, 186, 9), LOS = 224, liegt = f < LOS;
    // Die Hände des Beamten: die eine holt ein Ding aus dem Koffer, die andere legt es in den Kasten
    const mitte = [Z + 4, T - 66], ruhL = [Z - 62, T - 8], ruhR = [Z + 62, T - 8], weg3 = (t, l) => { for (let i = 1; i < l.length; i++) if (t <= l[i][0]) { const u = sanft((t - l[i - 1][0]) / (l[i][0] - l[i - 1][0])); return [mische(l[i - 1][1][0], l[i][1][0], u), mische(l[i - 1][1][1], l[i][1][1], u)]; } return l[l.length - 1][1]; };
    let HL = ruhL, HR = ruhR; const wo = {};
    for (const n of ["haus", "herz", "torte"]) {
      const t = f - orte[n][1], q = [orte[n][0] + 14, T - HO - 34], uebk = [B - 6, T - 104], platz = [B + { haus: -58, herz: 6, torte: 58 }[n], T - 44];
      if (t >= 0 && t < 26) HL = weg3(t, [[0, n !== "haus" ? mitte : ruhL], [8, q], [16, mitte], [26, n === "torte" ? ruhL : mitte]]);
      if (t >= 10 && t < 36) HR = weg3(t, [[10, n === "haus" ? ruhR : [Z + 90, T - 60]], [17, mitte], [25, uebk], [36, n === "torte" ? ruhR : [Z + 90, T - 60]]]);
      wo[n] = t < 8 ? null : t < 17 ? [HL[0] - 8, HL[1] + 34] : t < 25 ? [HR[0] + 8, HR[1] + 34] : [mische(uebk[0] + 8, platz[0], anteil(t, 25, 5)), mische(uebk[1] + 34, platz[1], anteil(t, 25, 5) ** 2)];
    }
    // Deckel zu, dann hängt der Beamte die Marke an den Koffer
    if (f >= 176 && f < 222) HL = weg3(f - 176, [[0, ruhL], [9, [K + 96, T - HO - 96]], [19, [K + 96, T - HO - 6]], [27, [Z - 40, T - 20]], [36, [K + 52, T - HO - 4]], [46, ruhL]]);
    const marke = (x, y) => bei(x, y, strich("M0,0V22", 3.5) + viereck(-30, 20, 60, 56, GRUEN) + haken(0, 50, 40, 8)), haengt = f >= 212;
    // Koffer auf dem Tresen: Deckel hinten, Dinge, Kasten vorn
    const offen = HO * 0.94 * Math.sin(Math.min(auf, 1) * Math.PI / 2);
    const inhalt = REIHE.filter(n => n === "brief" ? auf > 0.12 : !wo[n] && auf > 0.12).map(n => bei(orte[n][0], T - HO + 34 + 60 * (1 - auf), DING46[n], { haus: -5, herz: 4, torte: 3, brief: -8 }[n])).join("");
    const offenerKoffer = viereck(K - BR / 2, T - HO - offen, BR, Math.max(offen, 1), "url(#p46c-r)") + inhalt + viereck(K - BR / 2, T - HO + 14, BR, HO - 14, INK) + [-0.3, 0.3].map(q => viereck(K + q * BR - 13, T - HO * 0.78, 26, 24, WEISS, 3.5)).join("");
    this.koffer.innerHTML = (liegt ? auf > 0.02 ? offenerKoffer : bei(K, T, koffer46(BR, HO)) + (haengt ? marke(K + 40, T - HO + 2) : "") : "") + REIHE.filter(n => wo[n] && f - orte[n][1] >= 25).map(n => bei(...wo[n], DING46[n], { haus: -9, herz: 6, torte: 5 }[n])).join("") + viereck(B - 118, T - 78, 236, 78) + strich(`M${B + 34},${T - 40}H${B - 34}m20,-16l-20,16l20,16`, 5, rund);
    const fragt = gleit(f, 34, 8) - gleit(f, 62, 8), froh = gleit(f, 214, 10);
    const p = { x: Z, y: G - 26, blick: 0, g, wer: "schirm", arme: [{ zu: [HL[0], HL[1] - 20 * fragt], hand: fragt > 0.3 ? "offen" : "locker", lage: "vorn" }, { zu: HR, hand: "locker", lage: "vorn" }], beine: fuesse(Z, G - 26, 0, g), kopf: { neig: -5 * fragt }, seh: f < 96 ? [-0.8, 0.1] : f < 176 ? [(HL[0] - Z) / 200, 0.5] : f < 222 ? [-0.7, 0.5] : [0.2, 0], lid: MENSCH.lid(f, 6), mund: fragt > 0.4 ? (f % 10 < 5 ? "sprechen" : "klein") : froh > 0.5 ? "laecheln" : "ruhig", brauen: fragt > 0.4 ? "hoch" : "keine" };
    const S = MENSCH.stelle(p); this.zoll.innerHTML = S.svg;
    // Hände vor Tresen und Koffer noch einmal, damit sie das Ding halten
    this.hand.innerHTML = ["haus", "herz", "torte"].filter(n => wo[n] && f - orte[n][1] < 25).map(n => bei(...wo[n], DING46[n])).join("") + (f >= 203 && f < 212 ? marke(HL[0] - 6, HL[1] + 6) : "");
    // Die erste Akte: Koffer öffnen, Zweck nennen, zusehen, Koffer nehmen, hindurch
    const S0 = { x: A, y: G, beine: fuesse(A, G, 0, 5.2) }, gz = 4.4; let v = "", a;
    if (f < LOS + 12) {
      const griff = [K - BR / 2 - 4, T - HO - offen + 6], ruh = [A + 128, G - 126], nimmt = gleit(f, 212, 10), hebt = gleit(f, LOS, 12);
      let hd = f < 34 ? griff : f < 44 ? [mische(griff[0], ruh[0], gleit(f, 34, 10)), mische(griff[1], ruh[1], gleit(f, 34, 10))] : ruh.slice();
      if (f < 18) hd = [K - BR / 2 - 2, T - HO + 20]; else if (f < 34) hd = [K - BR / 2 - 4, mische(T - HO + 20, griff[1], gleit(f, 16, 6))];
      const zeigt = gleit(f, 66, 8) - gleit(f, 90, 8); hd = [mische(hd[0], A + 176, zeigt), mische(hd[1], G - 226, zeigt)];
      const stand = [K, T - HO - 22], ziel = [A + 172, G - 176];
      if (nimmt > 0) hd = [mische(ruh[0], K - 24, nimmt), mische(ruh[1], T - HO - 20, nimmt)];
      if (hebt > 0) hd = [mische(K - 24, ziel[0], hebt), mische(T - HO - 20, ziel[1], hebt) - 50 * Math.sin(Math.PI * hebt)];
      a = akte46(S0, [[A - 126, G - 126], hd], { mund: zeigt > 0.3 ? "offen" : f < 34 ? "ruhig" : f < 66 ? "ruhig" : f > 98 && f < 206 ? "welle" : f >= 206 ? "froh" : "ruhig", lid: MENSCH.lid(f, 2), auf: f > 38 && f < 66 ? 1 : 0 });
      if (hebt > 0) { const kx = hd[0], ky = hd[1] + 22 + HO; a = bei(kx, ky, koffer46(BR, HO)) + marke(kx + 40, ky - HO + 2) + akte46(S0, [[A - 126, G - 126], hd], { mund: "froh", lid: 0 }); }
    } else {
      const q = MENSCH.gang(f, { von: A, bis: 2160, y: G, ab: LOS + 12, g: gz, takt: 6, schritt: 34 }), hd = [q.x + 172, G - 176 + 4 * Math.sin(q.x / 60)], kw = 3 * Math.sin(q.x / 80);
      a = bei(hd[0], hd[1], bei(0, 22 + HO, koffer46(BR, HO) + marke(40, -HO + 2)), kw) + akte46({ ...q, unterwegs: true }, [[q.x - 118 + 20 * Math.sin(q.x / 75), G - 130], hd], { mund: "froh" });
    }
    // Die nächste kommt mit einem Koffer, der kaum zugeht
    if (f >= 256) {
      const q = MENSCH.gang(f, { von: -330, bis: A - 90, y: G, ab: 254, g: gz, takt: 6, schritt: 34 }), hd = [q.x + 150, G - 196], w = q.unterwegs ? 2 * Math.sin(q.x / 70) : 0;
      a += bei(hd[0] + 6, G - 26 - (q.unterwegs ? 4 * Math.abs(Math.sin(q.x / 60)) : 0), flaeche("M-34,-200V-226H34V-200", "none", 9) + flaeche("M-128,-10Q-150,-100 -124,-196Q0,-216 124,-196Q150,-100 128,-10Q0,8 -128,-10Z", INK) + hell("M-136,-104Q0,-92 136,-104M-60,-204Q-76,-100 -60,-4M60,-204Q76,-100 60,-4", 5) + flaeche("M40,-208q8,-30 34,-26l14,34Z", WEISS, 3.5), w) + akte46({ ...q }, [[q.x - 118, G - 130], [hd[0], G - 252]], { mund: q.unterwegs ? "welle" : "ruhig", lid: MENSCH.lid(f, 5) });
    }
    this.akte.innerHTML = a;
    const hoch = weg(f, 226, 16);
    this.schranke.innerHTML = viereck(1610, G - 224, 40, 190) + bei(1630, G - 196, viereck(-50, -17, 250, 34) + [0, 1, 2, 3].map(i => flaeche(`M${4 + i * 50},-17h24v34h-24Z`, INK, 0)).join("") + kreis(0, 0, 11, WEISS, 3.5), -78 * hoch + feder(f, 242, 4, 0.9));
    const b1 = plopp(f, 36, 9) * (1 - gleit(f, 62, 6)), b2 = plopp(f, 70, 9) * (1 - gleit(f, 96, 6)), bl = (x, y, s, t) => s > 0.02 ? `<g transform="translate(${x} ${y}) scale(${r1(s * 100) / 100}) translate(${-x} ${-y})">${t}</g>` : "";
    this.vorn.innerHTML = bl(990, 440, b1, blase46(870, 290, 104, 86, 1000, 452) + frage46(870, 334, 130)) + bl(A + 90, 500, b2, blase46(A + 170, 330, 104, 84, A + 92, 508) + bei(A + 170, 354, DING46.brief, 0, 1.1));
  }
};
/* Brief mit Klappe, Mitte bei (0, 0) */
const brief = (b, farbe = GRUEN) => viereck(-b / 2, -b * 0.33, b, b * 0.66, farbe) + strich(`M${-b / 2},${-b * 0.33}L0,${b * 0.08}L${b / 2},${-b * 0.33}`, 3.5);

/* ---- 350 Sandförmchen -------------------------------------------------- */
const p46sand = {
  n: 262,
  baue(svg) { ebenen(this, svg, "p46d-r", "platte", "hinten", "band", "sterne", "kolben", "masch", "fig"); this.platte.innerHTML = NATUR.platte(90, 1850, 868, { tiefe: 78, dicke: 20 }); },
  zeige(f) {
    const G = 868, M = 930, V = 716, D = 78, AUF = [30, 138];
    const k = f >= AUF[1] ? 1 : 0, t = f - AUF[k], druck = t < 34 ? 0 : t < 42 ? anteil(t, 34, 8) ** 2 : t < 50 ? 1 : 1 - weg(t, 50, 14), liest = t >= 0 && t < 26;
    const rx = t >= 42 && t < 54 ? 4 * Math.sin(t * 2.4) * (1 - (t - 42) / 12) : t >= 10 && t < 32 ? 1.6 * Math.sin(t * 1.8) : 0;
    // Förderband, schräg von oben wie die Standfläche: Die Rippen wandern und schieben die Sterne nach rechts
    const STUECK = 330, weit = STUECK * (weg(f, AUF[0] + 62, 34) + weg(f, AUF[1] + 62, 34)), hin = x => x + (960 - x) * 0.05;
    let b = [800, 1250, 1690].map(x => viereck(x - 13, V + 30, 26, G - V - 44)).join("") + flaeche(`M${hin(716)},${V - D}H${hin(1880)}L1880,${V}V${V + 40}H716V${V}Z`) ;
    let rippen = ""; for (let i = -1; i < 20; i++) { const x = 730 + ((i * 66 + weit) % 1254 + 1254) % 1254; if (x > 722 && x < 1876) rippen += `M${r1(hin(x))},${V - D}L${r1(x)},${V}V${V + 13}`; }
    b += strich(rippen, 3.5) + strich(`M716,${V}H1880`, 5) + [760, 900, 1040, 1180, 1320, 1460, 1600, 1740, 1846].map(x => { const a = weit / 13; return kreis(x, V + 26, 11, WEISS, 3.5) + strich(`M${x},${V + 26}l${r1(9 * Math.cos(a))},${r1(9 * Math.sin(a))}`, 3.5); }).join("");
    this.band.innerHTML = b;
    // Sandkuchen in derselben Schräge: oben der Stern, darunter die Wände
    const zack = r => Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, s = i % 2 ? r * 0.46 : r; return [s * Math.cos(a), s * Math.sin(a)]; });
    const kuchen = x => { const hoehe = 44, p = zack(92).map(q => [q[0], q[1] * 0.4 - hoehe]); let r = ""; for (const [i, j] of [[2, 3], [8, 7], [3, 4], [7, 6], [4, 5], [6, 5]]) r += vieleck([p[i], p[j], [p[j][0], p[j][1] + hoehe], [p[i][0], p[i][1] + hoehe]]); return bei(x, V - D / 2 + 2, r + vieleck(p, "url(#p46d-r)") + [[-30, -6], [14, 4], [34, -8], [-6, 14], [-2, -18]].map(q => punkt(q[0], q[1] * 0.6 - hoehe, 2.4)).join("")); };
    let st0 = kuchen(M + STUECK + weit) + (M + 2 * STUECK + weit < 1800 ? kuchen(M + 2 * STUECK + weit) : ""); 
    [0, 1].forEach(i => { if (f >= AUF[i] + 42) st0 = st0 + kuchen(M + STUECK * weg(f, AUF[i] + 62, 34) + (i ? 0 : STUECK * weg(f, AUF[1] + 62, 34))); });
    this.sterne.innerHTML = `<defs><clipPath id="p46d-c"><rect x="0" y="0" width="1880" height="1080"/></clipPath></defs><g clip-path="url(#p46d-c)">${st0}</g>`;
    // Kolben mit der Form, die immer ein Stern ist
    const ky = 470 + 146 * druck, form = zack(92).map(q => [q[0], q[1] * 0.4]);
    this.hinten.innerHTML = [M - 236, M + 210].map(x => viereck(x + 14, 440, 24, V - D - 440 + 6)).join("");
    this.kolben.innerHTML = viereck(M - 30, 420, 60, ky - 400, "url(#p46d-r)") + bei(M, ky + 30, vieleck(form.map(q => [q[0], q[1] + 22])) + vieleck(form)) + (druck > 0.95 ? strich(`M${M - 118},664l-34,8M${M - 112},690l-30,18M${M + 118},664l34,8M${M + 112},690l30,18`, 5, rund) : "");
    // Maschine: Trichter mit Sand, Fenster mit drehendem Formenrad, Anzeige, Lesekopf
    const dreht = 4 * weg(t, 12, 22) + k * 4, fertig = t >= 72 && t < 104 || k && t >= 72, kreisAn = t >= 8 && t < 72;
    let m = bei(rx, 0, vieleck([[M - 132, 74], [M + 132, 74], [M + 84, 156], [M - 84, 156]], "url(#p46d-r)") + flaeche(`M${M - 132},74Q${M - 60},22 ${M},34T${M + 132},74Z`) + [-70, -34, 0, 30, 72].map((x, i) => punkt(M + x, 58 + (i % 2) * 7, 3)).join("") + viereck(M - 240, 156, 480, 300, INK) + hell(`M${M - 236},352H${M + 236}`)
      + viereck(M - 206, 180, 412, 150, PAPIER, 3.5) + [0, 1, 2, 3].map(i => { const u = ((i + dreht) % 4 + 4) % 4 - 1.5, a = u * 0.62, z = Math.cos(a); return vieleck(zack(44).map(p => [M + p[0] * z + 168 * Math.sin(a) * 1.05, 257 + p[1]])); }).join("")
      + viereck(M - 206, 374, 130, 64, PAPIER, 3.5) + (kreisAn ? kreis(M - 141, 406, 20) : "") + (fertig ? bei(M - 141, 408, `<path d="M-24,0l16,17l34,-34" fill="none" stroke="${INK}" stroke-width="22"/><path d="M-20.5,3.5l12.5,13.5l30.5,-30.5" fill="none" stroke="${GRUEN}" stroke-width="12"/>`, 0, plopp(t, 72, 8)) : "")
      + [0, 1, 2].map(i => kreis(M - 26 + i * 50, 406, 15, WEISS, 0) + (liest && Math.floor(t / 4) % 3 === i ? "" : punkt(M - 26 + i * 50, 406, 11))).join("") + viereck(M + 136, 380, 70, 52, WEISS, 3.5) + strich(`M${M + 171},424l${r1(26 * Math.cos(-2.4 + 1.6 * druck + 0.1 * Math.sin(f * 0.4)))},${r1(26 * Math.sin(-2.4 + 1.6 * druck))}`, 5, rund)
      + viereck(M - 290, 372, 50, 70) + vieleck([[M - 290, 380], [M - 330, 360], [M - 330, 454], [M - 290, 434]]) + `<ellipse cx="${M - 330}" cy="407" rx="15" ry="47" fill="${WEISS}"${st(5)}/>` + `<ellipse cx="${M - 332}" cy="${r1(407 + (liest ? 14 * Math.sin(t * 0.7) : 0))}" rx="7" ry="15" fill="${INK}"/>`);
    this.masch.innerHTML = m + [M - 236, M + 210].map(x => viereck(x, 456, 26, G - 460)).join("") + [M - 250, M + 196].map(x => viereck(x, G - 12, 54, 14)).join("");
    // Die Figur hält die Karte mit beiden Händen an den Seiten und zeigt sie dem Lesekopf
    const g = 4.4, X = 330, halt = (dx, dy, m = {}, w = 0) => ({ karte: [X + dx, G - dy, w], arme: [{ zu: [X + dx - 52, G - dy + 64], hand: "locker", haelt: true }, { zu: [X + dx + 52, G - dy + 64], hand: "locker", haelt: true }], ...m });
    const ruhe = { lehne: 0, kopf: { neig: 0 }, seh: [0.6, 0], mund: "ruhig", brauen: "keine", augen: "punkt" }, l = [[0, halt(42, 232, { ...ruhe, mund: "laecheln" })], [18, halt(94, 266, { ...ruhe, mund: "froh", lehne: 5 })], [62, halt(50, 236, { ...ruhe, mund: "laecheln", seh: [1, 0.2] })],
      [104, halt(50, 232, { ...ruhe, augen: "gross", brauen: "hoch", mund: "klein", seh: [1, 0.4], kopf: { neig: 4 } })], [124, halt(104, 278, { ...ruhe, brauen: "aerger", mund: "gepresst", lehne: 9 })], [172, halt(50, 234, { ...ruhe, brauen: "skeptisch", mund: "gepresst", seh: [1, 0.3] })], [212, halt(46, 226, { ...ruhe, augen: "gross", brauen: "hoch", mund: "schief", seh: [1, 0.4], kopf: { neig: 5 } })], [232, halt(42, 222, { ...ruhe, brauen: "sorge", mund: "schief", seh: [0, 0.9], kopf: { neig: 9 } })]];
    const basis = { x: X, y: G, blick: 40, g, wer: "dutt", beine: fuesse(X, G, 40, g), lid: MENSCH.lid(f, 7) }; let p = { ...basis, ...l[0][1] }, c = l[0][1].karte;
    for (const [ab, h] of l.slice(1)) if (f >= ab) { const u = gleit(f, ab, 9); c = c.map((v, i) => mische(v, h.karte[i], u)); p = MENSCH.misch(p, { ...basis, ...h }, u); }
    const stups = f >= 133 && f < 150 ? 7 * Math.sin((f - 133) * 0.74) : 0; c = [c[0] + stups, c[1], c[2]]; p = { ...p, arme: [-1, 1].map(s => ({ zu: [c[0] + s * 52, c[1] + 64], hand: "locker", lage: "vorn" })) };
    this.fig.innerHTML = MENSCH.zeichne({ ...p, karte: undefined, vorn: bei(c[0], c[1], viereck(-74, -66, 148, 146) + kreis(0, 2, 42, WEISS, 11) + [-1, 1].map(s => bei(s * 54, 80, flaeche("M-10,-8Q-10,-26 1,-26T11,-8Q11,6 0,6T-10,-8Z"), s * -14)).join("")) })
      + (liest ? strich(`M${r1(c[0] + 96)},${r1(c[1] - 50)}L${M - 352},378M${r1(c[0] + 96)},${r1(c[1] + 40)}L${M - 352},436`, 3.5, ' stroke-dasharray="4 12" stroke-linecap="round"') : "");
  }
};

/* ---- 351 Stöckchen holen ----------------------------------------------- */
/* Hund aus quelle.py, Pfoten bei (x, y); g: Bildpunkte je Einheit, sp = −1 blickt nach links */
const hund46 = (name, i, x, y, g, sp = 1, w = 5) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${sp * g} ${g})">${TEILE[`p46-${name}-${i}`].replace(/stroke-width="([\d.]+)"/g, (_, q) => `stroke-width="${(Math.max(q / 2.5, 0.7) * w / g).toFixed(2)}"`)}</g>`;
const p46stoeckchen = {
  n: 262,
  baue(svg) { ebenen(this, svg, "p46e-r", "platte", "fig", "hinten", "hund", "vorn", "halme"); this.platte.innerHTML = NATUR.platte(40, 1880, 870, { tiefe: 92, dicke: 24 }) + bei(1560, 800, strich("M0,0V-70", 11) + strich("M0,0V-70", 4, ' style="stroke:#fff"') + NATUR.wolke(0, -58, 170, { form: 1, strich: 3.5 })) + NATUR.wolke(880, 230, 260, { form: 0 }) + NATUR.wolke(1420, 170, 200, { form: 2 });
    this.halme.innerHTML = strich([[130, 858], [560, 866], [830, 862], [1120, 868], [1480, 860], [1790, 864]].map(([x, y]) => `M${x},${y}q-3,-16 -12,-26M${x + 9},${y}q0,-20 3,-34M${x + 18},${y}q3,-15 13,-22`).join(""), 3.5, rund); },
  zeige(f) {
    const G = 862, g = 4.3, X = 330, DA = 178, AB = 186, LIEGT = 195;
    // Die Figur fragt, wirft, wartet, staunt; der Baum legt sich vor sie
    const mit = m => ({ arme: [{ winkel: [4, 10] }, { winkel: [6, 12] }], ...m });
    const p = person(f, { x: X, y: G, blick: 90, g, wer: "haarbueschel", saat: 5 }, [["tu", 0, mit({ arme: [{ winkel: [34, 62], hand: "faust", haelt: true }, { winkel: [6, 12] }], mund: "laecheln" }), 1], ["tu", 14, mit({ arme: [{ winkel: [-46, 74], hand: "faust", haelt: true }, { winkel: [40, 30] }], lehne: -9, mund: "froh" }), 14], ["tu", 30, mit({ arme: [{ winkel: [98, 14], hand: "offen" }, { winkel: [-8, 20] }], lehne: 13, mund: "froh" }), 6], ["tu", 46, mit({ mund: "laecheln" }), 12],
      ["tu", 104, mit({ augen: "gross", brauen: "hoch", mund: "staunen", lehne: -4 }), 8], ["tu", 134, mit({ arme: [{ winkel: [72, 70], hand: "offen" }, { winkel: [84, 66], hand: "offen" }], augen: "gross", brauen: "sorge", mund: "welle", lehne: -12 }), 9], ["tu", LIEGT + 8, mit({ arme: [{ winkel: [10, 16] }, { winkel: [10, 16] }], augen: "gross", brauen: "hoch", mund: "gerade", seh: [0.5, 0.4] }), 12]]);
    const S = MENSCH.stelle(p), hd = S.haende[0], stock = (x, y, w, s = 1) => bei(x, y, `<path d="M-52,0H52M14,-2L34,-24" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="M-52,0H52M14,-2L34,-24" fill="none" stroke="${GRUEN}" stroke-width="14" stroke-linecap="round"/>`, w, s);
    this.fig.innerHTML = MENSCH.zeichne({ ...p, ding: f < 33 ? stock(hd[0], hd[1], mische(-62, -20, gleit(f, 14, 14)) + 50 * gleit(f, 28, 5)) : "" });
    // Der Hund: rennt hinterher, kommt im Trab zurück, der Stamm quer im Maul. Die Phase folgt dem Weg, darum rutscht keine Pfote
    const hg = 5, TRAB = 46.7 * hg, GALOPP = 116.7 * hg, wedel = Math.round(2 + 2 * Math.sin(f * 0.9)), zu = tierblinzeln(f, 52, 9) > 0.5 ? "zu" : "offen", ZX = 1240;
    let hx = 760, sp = 1, bild = f < 14 ? ["steht-" + zu, wedel] : ["steht-froh", wedel], wipp = 0; const kommt = f >= 98;
    if (f >= 36 && f < 76) { const t = anteil(f, 36, 40), w = 1420 * t ** 1.5; hx += w; bild = [f % 40 < 5 ? "rennt-zu" : "rennt-froh", Math.floor((w / GALOPP % 1) * 24)]; }
    if (kommt) { sp = -1; const t = anteil(f, 98, DA - 98), rest = 1500 * (1 - t) ** 1.4, phase = ((0.22 - rest / TRAB) % 1 + 1) % 1; hx = ZX + rest;
      if (f < DA) { bild = ["traegt-" + zu, Math.floor(phase * 24)]; wipp = -1.6 * hg * (0.5 - 0.5 * Math.cos(4 * Math.PI * (phase - 0.14))); } else bild = f < AB ? ["haelt-" + zu, 2] : f < AB + 14 ? ["steht-staunt", 2] : [zu === "zu" ? "steht-zu" : "steht-froh", Math.round(2 + 2 * Math.sin(f * 1.1))]; }
    const h = f < 76 || kommt ? hund46(bild[0], Math.min(bild[1], 23), hx, G + 2, hg, sp) : "";
    // Der Baum: Krone voran, Wurzeln hinten, (0, 0) liegt im Maul
    let hinten = "", vorn = "";
    if (kommt) {
      const maul = [hx - 41 * hg, G - 42 * hg], faellt = fall(f, AB, LIEGT - AB, 0, 1, 0.06), y = maul[1] + wipp + (G - 84 - maul[1]) * faellt, w = f < AB ? 1.2 * Math.sin(f * 0.5) * (f < DA ? 1 : 0.3) : 4 * faellt, zittert = f < AB ? 4 * Math.sin(f * 0.9) : feder(f, LIEGT, 9, 0.9, 10);
      const mitte = [-690, -40], laub = []; for (let i = 0; i < 13; i++) { const a = i * PI2 / 13, r = 1 + 0.05 * Math.sin(i * 2.4); laub.push([mitte[0] + 262 * r * Math.cos(a), mitte[1] + (172 * r) * Math.sin(a) + (i % 3 ? 0 : zittert)]); }
      let kr = "M" + ecken([laub[0]]); laub.forEach((q, i) => { const n = laub[(i + 1) % 13], d = Math.hypot(n[0] - q[0], n[1] - q[1]) * 0.56; kr += `A${r1(d)},${r1(d)} 0 0 1 ${ecken([n])}`; });
      const blaetter = [[-860, -110], [-800, 30], [-700, -140], [-640, 60], [-560, -90], [-520, 20], [-740, -40], [-880, -20]].map(([x, y], i) => strich(`M${x},${y}q22,-22 46,-4`, 3.5, rund)).join("");
      const stamm = flaeche("M-470,-24C-300,-22 -60,-30 230,-30C300,-34 350,-66 404,-108C388,-62 392,-48 460,-52C420,-24 410,-8 474,6C410,12 398,26 440,70C370,50 320,30 230,26C-40,26 -300,18 -470,22Z") + flaeche("M-300,-24Q-306,-60 -340,-84Q-316,-88 -292,-70Q-286,-96 -262,-112Q-262,-76 -274,-52L-262,-24Z") + strich("M-420,-4H-330M-250,8H-120M-90,-14H40M90,10H210M250,-10q50,-4 90,-28M260,8q60,2 90,22", 3.5, rund);
      const T = q => `<g transform="translate(${r1(maul[0])} ${r1(y)}) rotate(${r1(w)}) scale(0.92)">${q}</g>`;
      hinten = T(stamm + flaeche(kr + "Z") + blaetter);
      // Das Stöckchen steckte darin und fällt zuletzt heraus
      if (f >= LIEGT - 2) { const a = LIEGT - 2, x = 900, sy = fall(f, a, 13, G - 90, G + 6, 0.18); vorn += stock(x + 26 * anteil(f, a, 13), sy, mische(160, 4, sanft(anteil(f, a, 13)))); }
      if (f >= LIEGT && f < LIEGT + 11) vorn += strich(`M250,${G + 2}l-38,-14M1400,${G - 4}l40,-14M640,${G + 6}l-14,-20`, 5, rund);
      for (let k = 0; k < 9; k++) { const t = anteil(f, LIEGT + k * 3, 36), y0 = G - 330 + zufall(k + 9) * 100; if (t > 0) vorn += bei(200 + zufall(k) * 640 + 36 * Math.sin(t * 7 + k), mische(y0, G - 10 + zufall(k + 4) * 20, t), flaeche("M0,0Q14,-22 40,-14Q26,10 0,0Z", WEISS, 3.5), mische(k * 40, 4, t)); }
    }
    if (f >= 33 && f < 60) { const t = anteil(f, 33, 27), q = wurf([X + 34 * g, G - 58 * g], [2060, 640], 300, t); vorn += stock(q[0], q[1], 30 + t * 880); }
    const fr = 1 - gleit(f, 16, 8); if (fr > 0.02) vorn += `<g transform="translate(${X + 90} 470) scale(${r1(fr * 100) / 100}) translate(${-X - 90} -470)">${blase46(X + 200, 330, 96, 78, X + 92, 474) + frage46(X + 200, 372, 118)}</g>`;
    this.hinten.innerHTML = hinten; this.hund.innerHTML = h; this.vorn.innerHTML = vorn;
  }
};

/* ---- 380 Dolmetschende Maschine ---------------------------------------- */
/* Band, dessen halbe Breite entlang einer Kurve wächst; zug(t) gibt [x, y], breit(t) die halbe Breite */
function band46(zug, breit, von = 0, bis = 1, n = 40) { const o = [], u = []; for (let i = 0; i <= n; i++) { const t = von + (bis - von) * i / n, a = zug(t - 0.004), b = zug(t + 0.004), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, p = zug(t), r = breit(t); o.push([p[0] + nx * r, p[1] + ny * r]); u.unshift([p[0] - nx * r, p[1] - ny * r]); } return "M" + ecken(o.concat(u)).replace(/ /g, "L") + "Z"; }
const p46dolmetscher = {
  n: 286,
  baue(svg) { ebenen(this, svg, "p46f-r", "platte", "links", "streifen", "rolle", "masch", "rechts", "vorn"); this.platte.innerHTML = NATUR.platte(40, 1880, 868, { tiefe: 78, dicke: 20 }); },
  zeige(f) {
    const G = 868, g = 4.2, LX = 210, RX = 1500, M = 930;
    // Links: redet mit Händen, wird fertig, nickt ein einziges Mal, schaut hinüber
    const rede = (s, q) => ({ arme: [{ winkel: [38 + 16 * Math.sin(q * 0.31), 62 + 20 * Math.sin(q * 0.31 + 1)], hand: "offen" }, { winkel: [30 - 16 * Math.sin(q * 0.27), 58 + 18 * Math.sin(q * 0.27)], hand: "offen" }], mund: ["sprechen", "staunen", "klein", "sprechen"][Math.floor(q / 6) % 4], kopf: { neig: 3 * Math.sin(q * 0.2) }, lehne: 3 });
    const ruht = { arme: [{ winkel: [4, 12] }, { winkel: [6, 14] }], mund: "laecheln", kopf: { neig: 0 }, lehne: 0 };
    let p = { ...person(f, { x: LX, y: G, blick: 90, g, wer: "dutt", saat: 3 }, [["tu", 0, ruht, 1]]) };
    p = dazu(p, rede(p, f), 1 - gleit(f, 98, 10)); if (f >= 98) p.mund = "laecheln";
    const nick = gleit(f, 152, 8) - gleit(f, 163, 9); p = dazu(p, { kopf: { neig: 24, dy: 1.5 }, lehne: 5, lid: 1 }, nick); if (f >= 200) p = dazu(p, { augen: "gross", brauen: "hoch", mund: "klein", lehne: 4 }, gleit(f, 200, 8));
    this.links.innerHTML = MENSCH.zeichne(p);
    // Die Rede beginnt als schmaler Streifen vor dem Mund und wird bis zum Trichter breit
    const m0 = [LX + 108, G - 77 * g], tr = [M - 262, 470], ende = gleit(f, 92, 18), zug = t => [mische(m0[0], tr[0] + 30, t), mische(m0[1], tr[1], t) - 26 * Math.sin(t * PI2) * (1 - 0.4 * t)], breit = t => mische(5, 50, sanft(t * 1.1));
    let r = "";
    if (f < 109) { r = flaeche(band46(zug, breit, ende, 1)); for (const z of [-0.6, -0.2, 0.2, 0.6]) { const d = []; for (let i = 0; i <= 30; i++) { const t = mische(Math.max(ende, 0.1), 1, i / 30), q = zug(t); d.push([q[0], q[1] + z * breit(t)]); } r += `<path d="M${ecken(d).replace(/ /g, "L")}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-dasharray="${[44, 30, 56, 36][Math.round((z + 0.6) / 0.4)]} 14 ${[20, 60, 26, 48][Math.round((z + 0.6) / 0.4)]} 14" stroke-dashoffset="${r1(-f * 7 + z * 80)}"/>`; } }
    if (f >= 158 && f < 178) { const u = gleit(f, 158, 19); r += punkt(mische(m0[0], tr[0], u), mische(m0[1], tr[1], u) - 40 * Math.sin(Math.PI * u), 10); }
    this.streifen.innerHTML = r;
    // Die Maschine: Trichter, Augen, Räderwerk, Schlitz
    const isst = f < 110, denkt = f >= 104 && f < 122, spuckt = f >= 184 && f < 250, w = isst ? 1.2 * Math.sin(f * 1.3) : denkt || spuckt ? 3.4 * Math.sin(f * 2.3) : 0, bl = isst ? -1 : f < 152 ? 1 : f < 182 ? -1 : 1, dreh = f * (isst ? 5 : spuckt ? 13 : denkt ? 11 : 1), zu = MENSCH.lid(f, 8) > 0.5;
    const rad = (x, y, q, a, z) => { const d = []; for (let k = 0; k < z; k++) { const b = (a + k * 360 / z) * Math.PI / 180, c = PI2 / z * 0.27; for (const [r0, e] of [[q, -c], [q + 14, -c * 0.7], [q + 14, c * 0.7], [q, c]]) d.push([x + r0 * Math.cos(b + e), y + r0 * Math.sin(b + e)]); } return vieleck(d, WEISS, 3.5) + kreis(x, y, q * 0.35, "url(#p46f-r)", 3.5); };
    this.masch.innerHTML = vieleck([[M - 200, 690], [M + 200, 690], [M + 236, G], [M - 236, G]], "url(#p46f-r)") + bei(w, 0, viereck(M - 200, 250, 400, 440, INK) + vieleck([[M - 200, 432], [M - 200, 508], [M - 272, 566], [M - 272, 374]]) + strich(`M${M - 250},394V546`, 3.5) + viereck(M - 152, 296, 304, 130, PAPIER) + [-78, 78].map(x => zu ? strich(`M${M + x - 32},361h64`, 5) : kreis(M + x, 361, 38) + punkt(M + x + 15 * bl, 363, 15)).join("") + viereck(M - 152, 462, 304, 184, PAPIER) + rad(M - 56, 560, 48, dreh, 10) + rad(M + 66, 546, 36, -dreh * 1.25 + 14, 8) + viereck(M + 200, 410, 48, 110) + viereck(M + 234, 422, 16, 86, INK, 0) + viereck(M - 38, 212, 76, 38) + kreis(M, 186, 25, (denkt || spuckt) && Math.floor(f / 5) % 2 ? INK : WEISS));
    // Rechts: nimmt die Karte mit dem Punkt; dann rollt der Bogen heran und wickelt sich zu einem Berg
    const karteOrt = [RX - 108, G - 196], halt = m => ({ arme: [{ zu: [karteOrt[0] + 30, karteOrt[1] + 34], hand: "locker" }, { zu: [karteOrt[0] + 22, karteOrt[1] + 40], hand: "locker", haelt: true }], ...m }), slot = [M + 250, 465];
    let q = person(f, { x: RX, y: G, blick: 270, g, wer: "schirm", saat: 6 }, [["tu", 0, { arme: [{ winkel: [6, 14] }, { winkel: [4, 12] }], mund: "ruhig" }, 1], ["tu", 116, { arme: [{ winkel: [70, 20], hand: "offen" }, { zu: [slot[0] + 128, slot[1] + 70], hand: "locker" }], lehne: 13, seh: [0.4, 0.3] }, 9], ["tu", 128, halt({ lehne: 0, kopf: { neig: 8 }, seh: [0.4, 0.8], mund: "klein" }), 11], ["tu", 142, halt({ brauen: "skeptisch", mund: "schief", kopf: { neig: 10 }, seh: [0.4, 0.8] }), 8],
      ["tu", 190, { arme: [{ winkel: [58, 84], hand: "offen" }, { winkel: [66, 78], hand: "offen" }], augen: "gross", brauen: "hoch", mund: "staunen", lehne: -9, seh: [0.6, -0.2] }, 8], ["tu", 236, { arme: [{ winkel: [26, 60], hand: "offen" }, { winkel: [30, 56], hand: "offen" }], augen: "gross", brauen: "sorge", mund: "welle", lehne: -3, kopf: { neig: 12 }, seh: [0.2, 0.9] }, 12]]);
    const kt = (s = 1, t = 1) => viereck(-58, -58 * t, 116, 116 * t) + `<ellipse cx="0" cy="0" rx="16" ry="${r1(16 * t)}" fill="${GRUEN}"${st(5)}/>`;
    let ding = "", vorn = "";
    if (f >= 112) { const h = MENSCH.stelle(q).haende[1], aus = gleit(f, 112, 10), u = gleit(f, 126, 10); const im = [mische(slot[0] - 62, slot[0] + 92, aus), slot[1]]; if (f < 192) { const x = mische(im[0], h[0] - 40, u), y = mische(im[1], h[1] - 46, u); ding = f >= 124 ? bei(x, y, kt()) : ""; if (f < 124) vorn = bei(x, y, kt()); } else { const t = anteil(f, 192, 17); vorn = bei(mische(karteOrt[0] - 18, RX - 190, t), fall(f, 192, 17, karteOrt[1], G - 6, 0.04), kt(1, mische(1, 0.3, t)), mische(0, 6, t)); } }
    this.rechts.innerHTML = MENSCH.zeichne({ ...q, ding });
    if (f >= 112 && f < 124) this.masch.innerHTML = vorn + this.masch.innerHTML; else this.vorn.innerHTML = vorn;
    if (f < 124) this.vorn.innerHTML = "";
    // Der Bogen läuft über den Kopf hinweg und legt sich hinter der Person in Schlaufen
    if (f < 186) this.rolle.innerHTML = ""; else {
      const len = Math.min(1, anteil(f, 186, 62) * (1.25 - 0.25 * anteil(f, 186, 62))), P = [[slot[0] - 10, 465], [1262, 380], [1360, 250], [1500, 196], [1650, 230], [1736, 360], [1750, 520], [1748, 700], [1690, 786], [1620, 742], [1660, 690], [1760, 716], [1800, 800], [1740, 850], [1650, 828]], n = P.length - 1;
      const z = t => { const s = Math.min(Math.max(t, 0), 1) * n, i = Math.min(Math.floor(s), n - 1), u = s - i, k = j => P[Math.min(Math.max(j, 0), n)], [a, b, c, d] = [k(i - 1), k(i), k(i + 1), k(i + 2)]; return [0, 1].map(e => 0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u * u + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u ** 3) + (e ? 4 * Math.sin(f * 0.4 + t * 9) * (1 - gleit(f, 246, 18)) : 0)); };
      let s = ""; const st0 = 26; for (let i = 0; i < st0; i++) { const a = i / st0, b = Math.min((i + 1.06) / st0, len); if (a >= len) break; s += `<path d="${band46(z, () => 44.5, a, b, 6)}" fill="${INK}"/><path d="${band46(z, () => 39.5, Math.max(a - 0.004, 0), i === st0 - 1 || b >= len ? b - 0.006 : b + 0.004, 6)}" fill="${WEISS}"/>`; for (let k = 0; k < 3; k++) { const t = a + (k + 0.5) / 3 / st0; if (t < len - 0.01 && (i * 3 + k) % 8 !== 7) { const p1 = z(t - 0.003), p2 = z(t + 0.003), l = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1, nx = -(p2[1] - p1[1]) / l, ny = (p2[0] - p1[0]) / l, c = z(t), r0 = 16 + 12 * zufall(i * 3 + k); s += strich(`M${r1(c[0] - nx * 28)},${r1(c[1] - ny * 28)}L${r1(c[0] + nx * r0)},${r1(c[1] + ny * r0)}`, 4.5); } } }
      this.rolle.innerHTML = s;
    }
  }
};

/* ---- 402 Garderobe für Daten ------------------------------------------- */
/* Weg durch Orte [t, [x, y]], in jedem Abschnitt weich */
const bahn46 = (t, l) => { if (t <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (t <= l[i][0]) { const u = sanft((t - l[i - 1][0]) / (l[i][0] - l[i - 1][0])); return [mische(l[i - 1][1][0], l[i][1][0], u), mische(l[i - 1][1][1], l[i][1][1], u)]; } return l[l.length - 1][1]; };
const p46garderobe = {
  n: 332,
  baue(svg) { ebenen(this, svg, "p46g-r", "platte", "uhr", "stange", "wart", "tisch", "fig", "vorn"); const G = this.G = 866, T = this.T = G - 196;
    this.platte.innerHTML = NATUR.platte(40, 1880, G, { tiefe: 78, dicke: 20 });
    this.tisch.innerHTML = viereck(740, T + 26, 940, G - T - 40, "url(#p46g-r)") + viereck(706, T, 1010, 28) + viereck(1120, T + 54, 190, 104) + strich(`M1207,${T + 76}q0,-12 10,-12t10,10q0,8 -12,14l0,8l56,30h-112l56,-30`, 5, rund); },
  zeige(f) {
    const G = this.G, T = this.T, g = 4.3, X = 590, W0 = 1010, BY = T, BX = 806, AUF = [44, 63, 82], AB = [236, 255, 274], ART = ["haus", "herz", "brief"], PL = [-52, 4, 56], HK = 1130, HY = 470, ENDE = 302;
    // Uhr: Zwischen Abgeben und Abholen vergehen Stunden
    const zeit = 5 * sanft(anteil(f, 150, 44));
    this.uhr.innerHTML = kreis(330, 214, 96) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(k => strich(`M${r1(330 + 82 * Math.cos(k * PI2 / 12))},${r1(214 + 82 * Math.sin(k * PI2 / 12))}L${r1(330 + (k % 3 ? 74 : 66) * Math.cos(k * PI2 / 12))},${r1(214 + (k % 3 ? 74 : 66) * Math.sin(k * PI2 / 12))}`, k % 3 ? 3.5 : 5)).join("") + strich(`M330,214L${r1(330 + 64 * Math.sin(zeit * PI2))},${r1(214 - 64 * Math.cos(zeit * PI2))}`, 5, rund) + strich(`M330,214L${r1(330 + 40 * Math.sin(4 + zeit * PI2 / 12))},${r1(214 - 40 * Math.cos(4 + zeit * PI2 / 12))}`, 8, rund) + punkt(330, 214, 7);
    // Laufende Stange wie in der Reinigung: Nach jedem Stück rückt sie einen Bügel weiter
    const ruck = AUF.reduce((a, q) => a + gleit(f, q + 23, 11), 0) - AB.reduce((a, q) => a + gleit(f, q - 11, 11), 0), ort = i => HK + 138 * (ruck - i), schwung = i => 8 * Math.sin(f * 0.4 + i) * (AUF.some(q => f > q + 22 && f < q + 46) || AB.some(q => f > q - 12 && f < q + 10) ? 1 : 0.15);
    const haengt = i => i >= 0 && i < 3 && f >= AUF[i] + 21 && f < AB[2 - i] + 5;
    let s = strich("M560,-10V372M1240,-10V372M1800,-10V372", 5) + viereck(500, 372, 1360, 20);
    for (let i = -5; i < 6; i++) { const x = ort(i); if (x > 520 && x < 1840) s += `<g transform="rotate(${r1(schwung(i))} ${r1(x)} 382)">` + bei(x, 382, kreis(0, 0, 9, WEISS, 3.5) + strich("M0,10V34M0,34L-44,58H44Z", 5) + (haengt(i) ? bei(0, 150, DING46[ART[i]], 0, 1.05) : "")) + "</g>"; }
    this.stange.innerHTML = s;
    // Wo jedes Ding gerade ist: im Kasten, in einer Hand oder am Bügel
    const mitte = [W0 + 2, T - 66], rl = [W0 - 62, T - 8], rr = [W0 + 62, T - 8]; let HL = rl, HR = rr, trag = "";
    const inK = i => [BX + PL[i], BY - 50];
    AUF.forEach((a, i) => { const t = f - a; if (t < 0 || t >= 34) return; const q = [inK(i)[0] + 18, inK(i)[1] - 34]; if (t < 25) HL = bahn46(t, [[0, i ? mitte : rl], [8, q], [15, mitte], [25, i === 2 ? rl : mitte]]); if (t >= 8) HR = bahn46(t, [[8, i ? [W0 + 86, T - 70] : rr], [15, mitte], [21, [HK, HY]], [23, [HK, HY]], [33, i === 2 ? rr : [W0 + 86, T - 70]]]);
      const d = t < 7 ? null : t < 15 ? [HL[0] - 14, HL[1] + 34] : t < 21 ? [HR[0] + 0, HR[1] + mische(34, 62, gleit(t, 15, 6))] : null; if (d) trag += bei(d[0], d[1], DING46[ART[i]], 0, mische(1, 1.05, gleit(t, 15, 6))); });
    AB.forEach((a, k) => { const i = 2 - k, t = f - a; if (t < -9 || t >= 26) return; if (t < 18) HR = bahn46(t, [[-9, k ? [W0 + 86, T - 70] : rr], [3, [HK, HY]], [5, [HK, HY]], [11, mitte], [18, k === 2 ? rr : [W0 + 86, T - 70]]]); if (t >= 2) HL = bahn46(t, [[2, k ? [W0 - 86, T - 70] : rl], [11, mitte], [18, [inK(i)[0] + 18, inK(i)[1] - 34]], [26, k === 2 ? rl : [W0 - 86, T - 70]]]);
      const d = t < 5 ? null : t < 11 ? [HR[0], HR[1] + mische(62, 34, gleit(t, 5, 6))] : t < 19 ? [HL[0] - 14, HL[1] + 34] : null; if (d) trag += bei(d[0], d[1], DING46[ART[i]], 0, 1); });
    // Marke: über den Tresen zur Person, später zurück
    const marke = (x, y, w = 0, t = 1) => bei(x, y, kreis(0, 0, 32, GRUEN) + kreis(0, -17, 6, WEISS, 3.5) + strich("M-11,8h22M-5,-4l-4,22M7,-4l-4,22M-10,0h22", 3.5), w, 1, t), GIB = 116, NIMM = 222;
    const tausch = [782, T - 96];
    if (f >= GIB - 8 && f < GIB + 18) HL = bahn46(f, [[GIB - 8, rl], [GIB + 5, [tausch[0] + 26, tausch[1]]], [GIB + 8, [tausch[0] + 26, tausch[1]]], [GIB + 18, rl]]);
    if (f >= NIMM - 8 && f < NIMM + 14) HL = bahn46(f, [[NIMM - 8, rl], [NIMM, [tausch[0] + 26, tausch[1]]], [NIMM + 3, [tausch[0] + 26, tausch[1]]], [NIMM + 13, [W0 - 86, T - 40]], [NIMM + 14, [W0 - 86, T - 40]]]);
    const wf = { x: W0, y: G - 26, blick: 0, g, wer: "bommel", beine: fuesse(W0, G - 26, 0, g), arme: [{ zu: HL, hand: "locker", lage: "vorn" }, { zu: HR, hand: "locker", lage: "vorn" }], lid: MENSCH.lid(f, 4), kopf: { neig: HR[1] < 560 ? 4 : HL[0] < 880 ? -4 : 0 }, seh: HR[1] < 590 ? [0.7, -0.8] : HL[0] < 930 ? [-0.8, 0.3] : f < 40 || f > 190 && f < 214 || f > 284 ? [-0.8, 0] : [0, 0.2], mund: f > GIB - 10 && f < GIB + 30 || f > 284 ? "laecheln" : "ruhig" };
    this.wart.innerHTML = MENSCH.zeichne(wf);
    // Kasten: offen, vorn die Wand mit Griffloch; Dinge schauen heraus
    const kasten = (x, y) => bei(x, y, ART.map((a, i) => f < AUF[i] + 7 || f >= AB[2 - i] + 19 ? bei(PL[i], -46, DING46[a], [-7, 4, 8][i]) : "").join("") + viereck(-104, -90, 208, 90) + viereck(-32, -64, 64, 22, "url(#p46g-r)", 3.5));
    // Die Person: trägt den Kasten mit der Hand darunter, die ferne Hand liegt verdeckt dahinter
    const amLeib = (s, f0) => [s.x + 148, G - 30 * g + (s.unterwegs ? 3 * Math.sin(s.x / 38) : 0)];
    const traegt = (dx, dy, m = {}) => s => ({ arme: [{ zu: [s.x + 100 + dx, G - 29 * g + dy], hand: "locker", haelt: true }, { zu: [s.x + 118 + dx, G - 40 * g + dy], hand: "locker", lage: "hinten" }], mund: "ruhig", ...m });
    const leer = m => ({ arme: [{ winkel: [4, 12] }, { winkel: [6, 14] }], ...m }), mitMarke = s => ({ arme: [{ winkel: [4, 12] }, { zu: [s.x + 26 * g * Math.sin(s.blick * Math.PI / 180) + 12 * g * Math.cos(s.blick * Math.PI / 180), G - 47 * g], hand: "faust" }], mund: "laecheln" });
    const TK = 6, ANK = 6 + dauer(210, X, g, { takt: TK });
    const p = person(f, { x: 210, y: G, blick: 90, g, wer: "dutt", saat: 8 }, [["tu", 0, traegt(0, 0), 1], ["geh", 0, X, { takt: TK, mit: traegt(0, 0) }], ["tu", ANK - 6, traegt(0, 0), 1], ["tu", ANK, traegt(24, -80, { lehne: 9 }), 9], ["tu", ANK + 10, leer({ mund: "ruhig", seh: [0.8, -0.2] }), 9], ["tu", 70, leer({ mund: "laecheln", seh: [0.7, -0.7], kopf: { neig: -7 } }), 8],
      ["tu", GIB - 3, { arme: [{ winkel: [4, 12] }, { zu: [tausch[0] - 28, tausch[1] + 6], hand: "offen" }], mund: "froh", augen: "froh", lehne: 6 }, 9], ["tu", GIB + 10, mitMarke, 9], ["geh", GIB + 18, 170, { takt: 5, mit: mitMarke }], ["tu", 176, mitMarke, 1], ["geh", 177, X, { takt: 5, blick: 89.5, mit: mitMarke }],
      ["tu", NIMM - 9, { arme: [{ winkel: [4, 12] }, { zu: [tausch[0] - 28, tausch[1] + 6], hand: "faust" }], mund: "laecheln", lehne: 6 }, 9], ["tu", NIMM + 4, leer({ mund: "laecheln", seh: [0.7, -0.4] }), 10], ["tu", 272, leer({ mund: "froh", augen: "froh" }), 8], ["tu", ENDE - 8, traegt(24, -80, { lehne: 9 }), 9], ["tu", ENDE + 1, traegt(0, 0, { mund: "froh", augen: "froh" }), 12]]);
    const S = MENSCH.stelle(p), h0 = S.haende[0], amTresen = gleit(f, ANK + 1, 9) * (1 - gleit(f, ENDE + 1, 9)), inHand = f < ANK + 10 || f >= ENDE + 1;
    const k = [mische(h0[0] + 38, BX, amTresen), mische(h0[1] + 2, BY, amTresen)], hf = S.haende[1];
    const mHand = f >= GIB + 6 && f < NIMM + 1, mw = mHand ? marke(hf[0] + (Math.sin(p.blick * Math.PI / 180) >= 0 ? 22 : -22), hf[1] - 22) : "";
    this.fig.innerHTML = (inHand ? "" : kasten(k[0], k[1])) + MENSCH.zeichne({ ...p, ding: inHand ? kasten(k[0], k[1]) : mw });
    this.vorn.innerHTML = trag + (f >= GIB - 4 && f < GIB + 6 ? marke(HL[0] - 24, HL[1] - 14) : "") + (f >= NIMM + 1 ? f < NIMM + 13 ? marke(HL[0] - 20, HL[1] - 6) : marke(W0 - 118, fall(f, NIMM + 13, 5, T - 46, T + 10, 0.1), 0, mische(1, 0.4, anteil(f, NIMM + 13, 5))) : "");
  }
};

/* ---- 430 Einkaufswagen mit eigenem Willen ------------------------------ */
const p46wagen = {
  n: 276,
  baue(svg) {
    ebenen(this, svg, "p46h-r", "platte", "regal", "hinten", "ware", "fig", "vorn"); const G = this.G = 868, R = this.R = G - 118;
    this.platte.innerHTML = NATUR.platte(20, 1900, G, { tiefe: 128, dicke: 20 });
    const muenze = (x, y, r) => kreis(x, y, r) + strich(`M${x},${r1(y - r * 0.45)}v${r1(r * 0.9)}`, 3.5);
    this.dose = (x, y) => bei(x, y, viereck(-32, -80, 64, 80) + strich("M-32,-58H32M-32,-22H32", 3.5));
    this.luxus = (x, y, w = 0, fill = WEISS) => bei(x, y, viereck(-46, -74, 92, 74, fill) + strich("M0,-74V0M0,-74q-34,-40 -40,-10q4,14 40,10q34,-40 40,-10q-4,14 -40,10", 5, rund), w);
    const regal = (x, b) => viereck(x, 200, b, R - 200) + [366, 532, 698].map(y => viereck(x, y, b, 16)).join(""); this.f1 = 532;
    this.regal.innerHTML = regal(90, 360) + regal(1330, 480) + viereck(190, 122, 160, 78) + muenze(270, 161, 24) + viereck(1370, 92, 400, 108) + [0, 1, 2, 3, 4].map(k => muenze(1434 + k * 68, 146, 25)).join("") + strich("M1410,74l-12,-26M1490,70l-6,-30M1570,68v-32M1650,70l6,-30M1730,74l12,-26", 5, rund)
      + [366, 532, 698].map(y => [142, 226, 310, 394].map(x => this.dose(x, y)).join("") + [1404, 1516, 1628, 1740].map(x => y === 532 && x === 1404 ? "" : this.luxus(x, y)).join("")).join("");
  },
  zeige(f) {
    const G = this.G, g = 4.1, HX = -178, GH = 196;
    // Der Mann will nach links zum schlichten Regal, der Wagen nach rechts. GX ist der Griff, die Hände bleiben daran
    const X0 = 520, griff = s => ({ arme: [{ zu: [s.x + 26 * g, G - GH + 4], hand: "faust", haelt: true }, { zu: [s.x + 26 * g + 20, G - GH - 34], hand: "faust" }] }), zieht = m => s => ({ arme: [{ zu: [s.x + 26 * g, G - GH + 4], hand: "faust", haelt: true }, { zu: [s.x + 26 * g + 20, G - GH - 34], hand: "faust" }], ...m });
    const ruhig = { mund: "laecheln", lehne: 0, augen: "punkt", brauen: "keine", kopf: { neig: 0 } }, muehe = { lehne: -17, augen: "kneifen", brauen: "aerger", mund: "gepresst", kopf: { neig: 4 } }, T = 6;
    const BIS = 1010, LOS = 106, DA = LOS + dauer(440, BIS, g, { takt: T, lauf: false });
    const p = person(f, { x: X0, y: G, blick: 90, g, wer: "haarbueschel", saat: 4, ...ruhig }, [["tu", 0, zieht(ruhig), 1], ["tu", 6, zieht({ ...ruhig, seh: [-0.8, 0], kopf: { neig: -4 } }), 8], ["geh", 26, 400, { blick: 90, takt: 9, mit: zieht({ lehne: -6, mund: "ruhig" }) }],
      ["tu", 54, zieht({ lehne: 14, augen: "gross", brauen: "hoch", mund: "klein" }), 5], ["geh", 60, 470, { takt: 7, mit: zieht({ lehne: 10, augen: "gross", brauen: "hoch", mund: "klein" }) }], ["tu", 76, zieht(muehe), 7], ["geh", 84, 440, { blick: 90, takt: 9, mit: zieht(muehe) }], ["geh", LOS, BIS, { takt: T, mit: zieht({ ...muehe, lehne: -20, brauen: "sorge" }) }],
      ["tu", DA + 1, zieht({ lehne: 9, augen: "gross", brauen: "hoch", mund: "klein" }), 5], ["tu", DA + 24, zieht({ lehne: 0, seh: [0.7, 0.6], kopf: { neig: 8 }, augen: "gross", brauen: "hoch", mund: "klein" }), 9],
      ["dreh", DA + 40, 45, 10], ["tu", DA + 46, { arme: [{ winkel: [34, 88], hand: "offen" }, { winkel: [34, 88], hand: "offen" }], kopf: { neig: 9 }, lehne: 0, brauen: "hoch", mund: "schief", seh: [0, 0] }, 11], ["tu", DA + 74, { arme: [{ winkel: [8, 8] }, { winkel: [8, 8] }], kopf: { neig: 0 }, brauen: "hoch", mund: "schief", seh: [0.8, 0.4] }, 12]]);
    const S = MENSCH.stelle(p), amGriff = f < DA + 40, gx = amGriff ? p.x + 26 * g : BIS + 26 * g, wild = f >= 52 && f < 60 || f >= LOS && f < DA, stoss = feder(f, DA, 16, 0.9, 10), wx = gx - HX + (wild ? 2.4 * Math.sin(f * 2) : 0) + Math.max(0, stoss), kipp = wild ? 1.6 + 0.8 * Math.sin(f * 1.3) : 0;
    // Der Wagen hat Tiefe: ferne Seite nach hinten versetzt, vier Rollen auf der Fläche
    const TX = 20, TY = -40, a = [-150, -212], b = [178, -196], c = [142, -84], d = [-118, -84], tief = q => [q[0] + TX, q[1] + TY], L = (p1, p2) => `M${ecken([p1])}L${ecken([p2])}`, zw = (p1, p2, u) => [mische(p1[0], p2[0], u), mische(p1[1], p2[1], u)];
    const gitter = (p1, p2, p3, p4, n, m) => { let s = ""; for (let k = 1; k < n; k++) s += L(zw(p1, p2, k / n), zw(p4, p3, k / n)); for (let k = 1; k < m; k++) s += L(zw(p1, p4, k / m), zw(p2, p3, k / m)); return s; };
    const dreh = wx / 22, rolle = (x, y) => strich(`M${x},${y - 20}V${y - 48}`, 7) + kreis(x, y - 20, 20) + strich(`M${x},${y - 20}l${r1(15 * Math.cos(dreh))},${r1(15 * Math.sin(dreh))}`, 3.5), T0 = `<g transform="translate(${r1(wx)} ${G}) rotate(${r1(kipp)})">`;
    const [a2, b2, c2, d2] = [a, b, c, d].map(tief), gr = [HX, -GH], g2 = [HX + TX, -GH + TY];
    this.hinten.innerHTML = T0 + rolle(-92 + TX, TY + 4) + rolle(126 + TX, TY + 4) + strich(L(a2, g2), 9) + vieleck([a2, b2, c2, d2], PAPIER) + strich(gitter(a2, b2, c2, d2, 8, 4), 2.5) + vieleck([d, c, c2, d2]) + "</g>";
    // Die teure Schachtel fällt aus dem Regal in den Korb
    const F = DA + 8, t = anteil(f, F, 15), ziel = [wx + 40, G - 104]; let pk = "";
    if (f < F) pk = this.luxus(1404 + (f >= DA ? 3 * Math.sin(f * 1.6) : 0), this.f1, 0, GRUEN); else { const q = wurf([1404, this.f1], ziel, 60, t); pk = this.luxus(q[0], t < 1 ? mische(this.f1, ziel[1], t * t) - 50 * t * (1 - t) * 2 : ziel[1] - Math.abs(feder(f, F + 15, 10, 0.7, 8)), t < 1 ? -14 * Math.sin(Math.PI * t) : -5, GRUEN); }
    this.ware.innerHTML = pk;
    this.fig.innerHTML = MENSCH.zeichne({ ...p, ding: T0 + strich(L(gr, g2), 17, rund) + "</g>" });
    let v = T0 + strich(L(d, [-138, -44]) + "L160,-44" + L([160, -44], c), 7) + vieleck([a, b, c, d], "none") + strich(gitter(a, b, c, d, 8, 4), 3.5) + strich(L(b, b2) + L(c, c2) + L(a, a2), 5) + strich(L(a, gr), 9, rund) + rolle(-104, 0) + rolle(128, 0) + "</g>";
    // Gedanke: schlichte Dose, dort drüben
    const bl = plopp(f, 5, 9) * (1 - gleit(f, 50, 6)), k = S.kopf; if (bl > 0.02) v += `<g transform="translate(${r1(k[0] + 20)} ${r1(k[1] - 80)}) scale(${r1(bl * 100) / 100})">` + kreis(14, -2, 9, WEISS, 3.5) + kreis(38, -30, 14) + NATUR.wolke(150, -46, 300, { form: 0 }) + bei(196, -72, this.dose(0, 0), 0, 0.9) + strich("M136,-106H72m24,-24l-24,24l24,24", 8, rund) + "</g>";
    if (f >= DA && f < DA + 9) v += strich(`M${r1(wx + 196)},${G - 214}l30,-24M${r1(wx + 202)},${G - 160}h38M${r1(wx + 190)},${G - 110}l30,20`, 5, rund);
    if (wild && f >= LOS) v += strich(`M${r1(p.x - 110)},${G - 6}h-54M${r1(p.x - 92)},${G - 26}h-38`, 5, rund);
    this.vorn.innerHTML = v;
  }
};

/* ---- 436 Pflaster auf dem Bildschirm ----------------------------------- */
const p46pflaster = {
  n: 284,
  baue(svg) { ebenen(this, svg, "p46i-r", "platte", "schirm", "riss", "pfl", "fig", "luft"); this.platte.innerHTML = NATUR.platte(120, 1800, 868, { tiefe: 88, dicke: 20 });
    this.zug = [[1700, 170], [1604, 262], [1642, 322], [1500, 410], [1534, 462], [1392, 520], [1404, 566], [1290, 600]]; this.aeste = [[[1500, 410], [1452, 340], [1370, 350]], [[1534, 462], [1628, 524], [1600, 588]], [[1392, 520], [1300, 480], [1236, 500]]]; },
  zeige(f) {
    const G = 868, g = 4.4, Z = [1462, 442], X1 = 1452, TK = 5, AN = 22 + dauer(620, X1, g, { takt: TK }), KLEB = AN + 14, ZUR = KLEB + 34, X2 = 1000, DA = ZUR + 17 + dauer(X1, X2, g, { takt: TK }), PU = DA + 26, NACH = PU + 10;
    const zittert = f < 14 ? 3 * Math.sin(f * 2.6) * (1 - f / 14) : f >= NACH && f < NACH + 14 ? 4 * Math.sin(f * 2.4) : 0;
    this.schirm.innerHTML = bei(zittert, 0, vieleck([[1220, 706], [1420, 706], [1450, 838], [1190, 838]], "url(#p46i-r)") + viereck(1080, 826, 480, 26) + viereck(800, 80, 1040, 628, INK) + viereck(840, 118, 960, 552, PAPIER) + viereck(884, 160, 320, 34, WEISS, 3.5) + strich("M884,230H1140M884,264H1100M884,298H1140M884,580H1130M884,614H1070", 5) + viereck(884, 340, 220, 190, WEISS, 3.5) + strich("M896,512l56,-78l40,46l34,-58l66,90", 5));
    // Der Riss wächst im ersten Augenblick und nach dem Pusten weiter
    const teil = (p, u) => { const l = p.slice(1).map((q, k) => Math.hypot(q[0] - p[k][0], q[1] - p[k][1])); let rest = u * l.reduce((a, b) => a + b, 0), d = "M" + ecken([p[0]]); for (let k = 0; k < l.length && rest > 0; k++) { const v = Math.min(rest / l[k], 1); d += "L" + ecken([[mische(p[k][0], p[k + 1][0], v), mische(p[k][1], p[k + 1][1], v)]]); rest -= l[k]; } return d; };
    const u = mische(0.35, 1, anteil(f, 2, 10)), v = anteil(f, 9, 7), n = anteil(f, NACH, 9), n2 = anteil(f, NACH + 7, 10);
    let r = strich(teil(this.zug, u), 7, ' style="stroke-linejoin:miter"') + (v > 0 ? this.aeste.map(a => strich(teil(a, v), 5)).join("") : "");
    if (n > 0) r += strich(teil([[1290, 600], [1230, 578], [1196, 622], [1148, 606], [1120, 668]], n), 6) + strich(teil([[1604, 262], [1700, 330], [1682, 420], [1744, 500]], n), 6); if (n2 > 0) r += strich(teil([[1196, 622], [1216, 668]], n2) + teil([[1682, 420], [1640, 470]], n2) + teil([[1230, 578], [1180, 540], [1194, 470], [1130, 430]], n2), 5);
    this.riss.innerHTML = bei(zittert, 0, r);
    // Pflaster 360 lang; zwischen beiden Händen, die es an den Enden halten
    const pf = flaeche("M-150,-46H150Q182,-46 182,0T150,46H-150Q-182,46 -182,0T-150,-46Z", GRUEN) + viereck(-62, -46, 124, 92, WEISS, 3.5) + [-150, -118, -86, 86, 118, 150].map(x => [-20, 0, 20].map(y => punkt(x, y, 3.4)).join("")).join("") + strich("M-38,-16H38M-38,0H38M-38,16H38", 3), WI = -24, HB = 128;
    const orte = (c, w) => [-1, 1].map(s => [c[0] + s * HB * Math.cos(w * Math.PI / 180), c[1] + s * HB * Math.sin(w * Math.PI / 180) + 34]);
    const traegt = s => ({ arme: [{ zu: [s.x + 122, G - 38 * g + 14], hand: "locker", haelt: true }, { zu: [s.x + 8, G - 38 * g + 22], hand: "locker", lage: "hinten" }], mund: "gepresst", lehne: 3 });
    const frei = m => ({ arme: [{ winkel: [4, 12] }, { winkel: [6, 14] }], ...m }), huefte = m => ({ arme: [{ winkel: [-46, 98], hand: "faust" }, { winkel: [-40, 92], hand: "faust" }], ...m });
    let p = person(f, { x: 620, y: G, blick: 90, g, wer: "dutt", saat: 7 }, [["tu", 0, traegt, 1], ["tu", 6, s => ({ ...traegt(s), augen: "gross", brauen: "hoch" }), 5], ["geh", 22, X1, { takt: TK, mit: traegt }], ["tu", AN, traegt, 1], ["dreh", AN, 180, 13], ["tu", ZUR - 8, frei({}), 6], ["geh", ZUR + 9, X2, { takt: TK, mit: s => ({}) }], ["dreh", DA, 90, 11],
      ["tu", DA + 10, frei({ lehne: -10, augen: "zu", mund: "gepresst", kopf: { neig: -8 } }), 11], ["tu", PU, frei({ arme: [{ winkel: [-22, 30] }, { winkel: [-18, 30] }], lehne: 15, augen: "kneifen", mund: "o", kopf: { neig: 4 } }), 6], ["tu", PU + 24, huefte({ lehne: 0, augen: "froh", mund: "laecheln", kopf: { neig: -3 } }), 11], ["tu", PU + 46, huefte({ lehne: 0, augen: "gross", brauen: "hoch", mund: "schief", kopf: { neig: 3 } }), 7]]);
    // Von hinten: Das Pflaster geht zwischen den Händen an den Schirm, dann streicht sie es fest
    let c = null, w = 0, hinten = "", ding = ""; const an = gleit(f, KLEB, 9);
    if (f < AN) { const h = MENSCH.stelle(p).haende; c = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2 - 16]; w = Math.atan2(h[0][1] - h[1][1], h[0][0] - h[1][0]) * 180 / Math.PI; ding = bei(c[0], c[1], pf, w); }
    else if (f < ZUR + 10) {
      const um = gleit(f, AN, 13), von = [X1 + 65, G - 38 * g + 2], nah = [X1, G - 60 * g], ziel = [Z[0], Z[1] + 96]; c = [mische(mische(von[0], nah[0], um), ziel[0], an), mische(mische(von[1], nah[1], um), ziel[1], an)]; w = mische(-4 * (1 - um), WI, an);
      const o = orte(c, w), streich = f >= KLEB + 12 && f < ZUR ? -24 * (0.5 - 0.5 * Math.cos((f - KLEB - 12) * 0.5)) : 0, los = gleit(f, ZUR, 9);
      const ruhe = MENSCH.stelle(p).haende, hand = (i, e, v) => { const z = [mische(X1 + v, o[e][0], um) + (um < 1 ? 0 : (e ? -1 : 1) * streich * 0.9), mische(G - 38 * g + (e ? 14 : 22), o[e][1], um) - (um < 1 ? 0 : (e ? -1 : 1) * streich * 0.4)]; return { zu: [mische(z[0], ruhe[i][0], los), mische(z[1], ruhe[i][1], los)], hand: "locker", ...(i === 0 && p.blick < 135 ? { haelt: true } : { lage: "hinten" }) }; };
      p = { ...p, arme: [hand(0, 1, 122), hand(1, 0, 8)], mund: "gepresst" };
      const bild = bei(c[0], c[1], pf, w); if (f < AN + 6) ding = bild; else hinten = bild;
    } else { c = [Z[0], Z[1] + 96]; hinten = bei(c[0] + zittert, c[1], pf, WI); }
    if (f >= ZUR && f < ZUR + 10) hinten = bei(Z[0], Z[1] + 96, pf, WI), ding = "";
    this.pfl.innerHTML = hinten; this.fig.innerHTML = MENSCH.zeichne({ ...p, ding });
    let l = ""; if (f >= PU + 3 && f < PU + 24) { const t = (f - PU - 3) / 21, k = MENSCH.stelle(p).kopf; for (let q = 0; q < 5; q++) { const a = (q - 2) * 0.12, s = 60 + 300 * Math.min(1, t * 1.6) * (0.8 + 0.2 * zufall(q)), e = Math.min(s, 30 + 330 * Math.max(0, t * 1.6 - 0.55)), m = [k[0] + 58, k[1] + 24]; if (s > e + 24) l += `M${r1(m[0] + e * Math.cos(a))},${r1(m[1] + e * Math.sin(a) + 6 * Math.sin(e * 0.03 + q))}L${r1(m[0] + s * Math.cos(a))},${r1(m[1] + s * Math.sin(a))}`; } }
    this.luft.innerHTML = l ? strich(l, 5, rund) : "";
  }
};

/* ---- 449 Briefkasten mit Zähnen ---------------------------------------- */
const p46briefkasten = {
  n: 246,
  baue(svg) { ebenen(this, svg, "p46j-r", "platte", "reihe", "beisser", "brief", "fig", "vorn"); this.platte.innerHTML = NATUR.platte(40, 1880, 868, { tiefe: 72, dicke: 20 }); },
  zeige(f) {
    const G = 868, B = G - 14, g = 4.3, XK = [780, 1070, 1360, 1650], Y = G - 372, X1 = 846, TK = 6, AN = 2 + dauer(230, X1, g, { takt: TK }), LAUER = AN + 24, BISS = LAUER + 18, SCHLUCK = BISS + 44, LEER = SCHLUCK + 24;
    const kasten = (x, mitte, augen = "", dx = 0) => strich(`M${x + dx},${Y + 262}L${x},${B}`, 28) + strich(`M${x + dx},${Y + 262}L${x},${B}`, 18, ' style="stroke:#fff"') + viereck(x - 46, B - 8, 92, 12) + bei(x + dx, Y, flaeche("M-110,272V72Q-110,-34 0,-34T110,72V272Z", INK) + hell("M-107,204H107") + bei(0, 256, brief(54, WEISS), 0, 0.9) + mitte + augen);
    const klappe = viereck(-72, 88, 144, 34) + strich("M-50,105H50", 5, rund);
    // Der zweite Kasten lauert, schnappt, kaut, schluckt und sieht danach wieder aus wie die anderen
    const lauert = gleit(f, LAUER, 8), auf = f < BISS - 9 ? 0.14 * lauert : f < BISS ? mische(0.14, 1, sanft(anteil(f, BISS - 9, 7))) : f < BISS + 4 ? 1 - anteil(f, BISS, 4) ** 2 : f < SCHLUCK ? 0.18 * Math.abs(Math.sin((f - BISS - 4) * 0.42)) : 0, da = f >= LAUER && f < SCHLUCK + 14, zu = 1 - gleit(f, SCHLUCK + 4, 10), schluckt = f >= SCHLUCK && f < SCHLUCK + 16 ? Math.sin(Math.PI * (f - SCHLUCK) / 16) : 0;
    const dx = (f >= BISS - 9 && f < BISS + 6 ? -34 * Math.sin(Math.PI * anteil(f, BISS - 9, 15)) : 0) + feder(f, BISS + 4, 7, 1.9, 9);
    this.reihe.innerHTML = [0, 2, 3].map(k => kasten(XK[k], klappe)).join("");
    let maul = klappe; const h = 118 * auf, k0 = lauert * zu, o = 105 - 17 - h * 0.2 - 8 * k0, u = 105 + 17 + h * 0.72 + 8 * k0, zahn = (y, s) => { let d = ""; for (let k = 0; k < 6; k++) { const a = -90 + k * 30; d += `M${a},${r1(y)}L${a + 15},${r1(y + s * Math.min(30, (u - o) * 0.62))}L${a + 30},${r1(y)}Z`; } return flaeche(d, WEISS, 3.5); };
    if (da) maul = viereck(mische(-72, -94, k0), o, mische(144, 188, k0), u - o, k0 > 0.3 ? INK : WEISS) + (k0 > 0.3 ? hell(`M${r1(mische(-72, -94, k0))},${r1(o)}h${r1(mische(144, 188, k0))}V${r1(u)}h${r1(-mische(144, 188, k0))}Z`) : "") + (k0 > 0.3 ? zahn(o, k0) + zahn(u, -k0) : "") + (k0 < 0.3 ? strich("M-50,105H50", 5, rund) : "");
    const offen = gleit(f, LAUER - 6, 6) * (1 - gleit(f, SCHLUCK + 14, 6)), kaut = f >= BISS + 4 && f < SCHLUCK, bx = f < BISS + 4 ? -1 : 0, augen = offen > 0.05 ? [-42, 42].map(x => `<g transform="translate(${x} 34) scale(1 ${r1(offen * (kaut ? 0.4 : 1) * 100) / 100})">${kreis(0, 0, 25)}${punkt(10 * bx, 4, 11)}</g>`).join("") + (f >= LAUER && f < BISS + 6 ? hell("M-74,-6l50,16M74,-6l-50,16", 7, rund) : "") : "";
    this.beisser.innerHTML = `<g transform="translate(${XK[1]} ${B}) scale(${(1 + 0.05 * schluckt).toFixed(3)} ${(1 - 0.05 * schluckt).toFixed(3)}) translate(${-XK[1]} ${-B})">` + kasten(XK[1], maul, augen, dx) + "</g>";
    // Die Person bringt den Brief, erschrickt, weicht zurück, zählt die Finger, mustert die Reihe
    const haelt = (x = 0, y = 0, m = {}) => s => ({ arme: [undefined, { zu: [s.x + 25 * g + x, G - 50 * g + y], hand: "locker" }], ...m }), ab = { arme: [{ winkel: [60, 88], hand: "offen" }, { winkel: [66, 80], hand: "offen" }] };
    const p = person(f, { x: 230, y: G, blick: 90, g, wer: "haarbueschel", saat: 5, mund: "laecheln" }, [["tu", 0, haelt(), 1], ["geh", 0, X1, { takt: TK, mit: haelt() }], ["tu", AN, s => ({ arme: [{ winkel: [4, 12] }, haelt()(s).arme[1]], seh: [0.4, 0.4] }), 4], ["tu", LAUER, s => ({ arme: [{ winkel: [4, 12] }, haelt(16, 8)(s).arme[1]], lehne: 7, mund: "laecheln" }), 14],
      ["tu", BISS + 1, { ...ab, lehne: -17, augen: "gross", brauen: "hoch", mund: "staunen" }, 5], ["schritt", BISS + 8, X1 - 96, 11], ["tu", BISS + 26, { ...ab, lehne: -6, augen: "gross", brauen: "sorge", mund: "welle" }, 10], ["dreh", LEER - 12, 45, 11],
      ["tu", LEER, { arme: [{ winkel: [8, 10] }, { winkel: [26, 108], hand: "offen" }], lehne: 0, kopf: { neig: 12 }, seh: [0.7, 0.9], augen: "gross", brauen: "sorge", mund: "welle" }, 12], ["tu", LEER + 34, { arme: [{ winkel: [8, 10] }, { winkel: [10, 16] }], lehne: 0, kopf: { neig: -3 }, seh: [1, 0], augen: "gross", brauen: "sorge", mund: "schief" }, 12]]);
    const hd = MENSCH.stelle(p).haende[1], bf = brief(116);
    this.fig.innerHTML = MENSCH.zeichne({ ...p, ding: f < BISS + 1 ? bei(hd[0] + 42, hd[1] - 12, bf, p.unterwegs ? 3 * Math.sin(f * 0.5) : 0) : "" });
    this.brief.innerHTML = f >= BISS + 1 && f < SCHLUCK + 2 ? bei(XK[1] + dx - 12 + 4 * Math.sin(f * 0.84), Y + 106, flaeche(`M-34,-4H${r1(mische(44, -20, anteil(f, BISS + 10, 34)))}L${r1(mische(50, -16, anteil(f, BISS + 10, 34)))},${r1(mische(66, 6, anteil(f, BISS + 10, 34)))}L-30,${r1(mische(70, 6, anteil(f, BISS + 10, 34)))}Z`, GRUEN), 5 * Math.sin(f * 0.84)) : "";
    let v = f >= BISS + 3 && f < BISS + 12 ? strich([-0.8, -0.3, 0.2, 0.7].map(a => `M${r1(XK[1] - 124 - 22 * Math.cos(a))},${r1(Y + 96 + 40 * Math.sin(a))}l${r1(-34 * Math.cos(a))},${r1(34 * Math.sin(a))}`).join(""), 5, rund) : "";
    if (f >= SCHLUCK + 16 && f < SCHLUCK + 50) { const t = (f - SCHLUCK - 16) / 34; v += bei(XK[1] + 22 + 20 * Math.sin(t * 5), Y + 60 - 150 * t, schwaden([[0, 0, 22 * (1 - t)], [18, -10, 17 * (1 - t)], [-16, -12, 15 * (1 - t)]], 5)); }
    this.vorn.innerHTML = v;
  }
};

/* ---- 721 An der Grenze: Teil 1 und 2 zu 338 ----------------------------- */
/* Ein Papier auf zwei Beinen wie akte46; koerper zeichnet das Blatt, hoch ist seine Höhe */
function laeufer46(q, haende, koerper, hoch, { mund = "ruhig", seh = 1, lid = 0, auf = 0, vorn = "", neig = 0 } = {}) {
  const { x, y } = q, hu = y - 74 + (q.unterwegs ? 5 * Math.abs(Math.sin(q.x / 60)) : 0), my = -hoch + 74;
  const arm = (s, h) => { const a = [x + s * 92, hu - hoch * 0.42]; return schlauch(`M${r1(a[0])},${r1(a[1])}Q${r1((a[0] + h[0]) / 2 + s * 14)},${r1(Math.max(a[1], h[1]) + 22)} ${r1(h[0])},${r1(h[1])}`, 20) + kreis(h[0], h[1], 17); };
  const bein = i => { const s = i ? 1 : -1, F = q.beine[i].fuss, w = q.beine[i].winkel || 0, k = [x + s * 34, hu - 6], e = [F[0] - 4, F[1] - 18]; return schlauch(`M${r1(k[0])},${r1(k[1])}Q${r1((k[0] + e[0]) / 2 + 14)},${r1((k[1] + e[1]) / 2)} ${r1(e[0])},${r1(e[1])}`, 24) + bei(F[0], F[1], `<g transform="scale(${seh < 0 ? -1 : 1} 1)">` + flaeche("M-22,0V-12Q-20,-28 2,-26Q32,-22 34,-6V0Z") + "</g>", w); };
  const auge = s => { const ax = 12 * seh + s * 30; return lid > 0.5 ? strich(`M${ax - 11},${my - 12}h22`, 5, rund) : `<ellipse cx="${r1(ax)}" cy="${my - 12}" rx="7" ry="${10 + 4 * auf}" fill="${INK}"/>` + (auf ? strich(`M${ax - 13},${my - 42}q13,-9 26,0`, 5, rund) : ""); };
  const m = { ruhig: "m-20,0h28", froh: "m-24,-6q24,28 48,0", welle: "m-20,2q9,-10 18,0t18,0", offen: "m0,-8a11,12 0 1 0 .1,0Z" }[mund];
  return arm(1, haende[1]) + bein(1) + bein(0) + bei(x, hu, koerper + auge(-1) + auge(1) + strich(`M${r1(6 * seh)},${my + 24}` + m, 5, rund), neig) + vorn + arm(-1, haende[0]);
}
const mappe46 = (h, text, g = 28) => flaeche(`M-104,0V${-h + 14}Q-104,${-h} -90,${-h}H-34L-14,${-h + 24}H90Q104,${-h + 24} 104,${-h + 38}V0Z`) + (text ? wort(text, 0, -h * 0.5, g) : "") + strich(`M-66,${r1(-h * 0.24)}H66M-66,${r1(-h * 0.12)}H14`, 5);
const grenze46 = (o, G) => { o.platte.innerHTML = NATUR.platte(40, 1880, G, { tiefe: 80, dicke: 20 }); o.schild.innerHTML = strich("M1250,-10V92M1470,-10V92", 5) + viereck(1210, 92, 300, 96) + strich("M1280,140H1430M1398,112l32,28l-32,28", 9, rund); };
const schlagbaum46 = (x, G, w) => viereck(x - 20, G - 224, 40, 190) + bei(x, G - 196, viereck(-50, -17, 250, 34) + [0, 1, 2, 3].map(i => flaeche(`M${4 + i * 50},-17h24v34h-24Z`, INK, 0)).join("") + kreis(0, 0, 11, WEISS, 3.5), w);
const p46grenze = {
  n: 246, varianten: { "ohne-papiere": "Der Koffer ist leer", abgelaufen: "Der Pass ist abgelaufen" },
  TEXTE: { zettel: ["3", "WOCHEN"], ordnung: "KURSORDNUNG", stempel: "ABGELAUFEN" },
  baue(svg, v) { this.pass = v === "abgelaufen"; ebenen(this, svg, "p46k-r", "platte", "schild", "zoll", "tisch", "koffer", "hand", "akte", "schranke", "vorn"); grenze46(this, this.G = 866); },
  zeige(f) {
    const G = this.G, g = 4.4, T = G - 214, A = 440, K = 830, Z = 1046, BR = 236, HO = 126, W_ = this.TEXTE, S0 = { x: A, y: G, beine: fuesse(A, G, 0, 5.2) }, ruhL = [Z - 62, T - 8], ruhR = [Z + 62, T - 8];
    this.tisch.innerHTML = viereck(690, T + 26, 720, G - T - 40, "url(#p46k-r)") + viereck(660, T, 780, 28);
    const weg3 = (t, l) => { if (t <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (t <= l[i][0]) { const u = sanft((t - l[i - 1][0]) / (l[i][0] - l[i - 1][0])); return [mische(l[i - 1][1][0], l[i][1][0], u), mische(l[i - 1][1][1], l[i][1][1], u)]; } return l[l.length - 1][1]; };
    const zeigt = (b, x, y, s) => s > 0.02 ? `<g transform="translate(${x} ${y}) scale(${r1(s * 100) / 100}) translate(${-x} ${-y})">${b}</g>` : "";
    const ausweis = (s = 1) => viereck(-30 * s, -42 * s, 60 * s, 84 * s, INK, 0) + bei(0, -8 * s, `<circle r="${15 * s}" fill="none" stroke="${WEISS}" stroke-width="4"/>`) + hell(`M${-16 * s},${24 * s}h${32 * s}`, 4);
    let koffer = "", hand = "", vorn = "", HL = ruhL, HR = ruhR, haltung = {}, akte;
    if (!this.pass) {
      // Der Zettel soll seine Papiere zeigen, klappt den Koffer auf, und eine Motte fliegt heraus
      const AUF = 74, auf = gleit(f, AUF, 13), offen = HO * 0.94 * Math.sin(auf * Math.PI / 2), griff = [K - BR / 2 - 4, T - HO - offen + 6];
      koffer = auf > 0.02 ? viereck(K - BR / 2, T - HO - offen, BR, Math.max(offen, 1), "url(#p46k-r)") + viereck(K - BR / 2, T - HO, BR, HO, INK) + [-0.3, 0.3].map(q => viereck(K + q * BR - 13, T - HO * 0.78, 26, 24, WEISS, 3.5)).join("") : bei(K, T, koffer46(BR, HO));
      const beugt = gleit(f, 96, 14) - gleit(f, 150, 12), sucht = beugt > 0.5 ? Math.sin((f - 108) * 0.16) : 0, fragt = gleit(f, 14, 8) - gleit(f, 52, 8), schaut = gleit(f, 150, 12);
      HL = weg3(f, [[14, ruhL], [22, [Z - 74, T - 100]], [50, [Z - 74, T - 100]], [58, ruhL], [96, ruhL], [110, [K + BR / 2 - 4, T - HO + 6]], [150, [K + BR / 2 - 4, T - HO + 6]], [162, ruhL]]);
      haltung = { x: Z - 46 * beugt, lehne: 0, kopf: { neig: -15 * beugt - 6 * fragt, dx: -4 * beugt }, seh: beugt > 0.3 ? [-0.9 + 0.3 * sucht, 0.9] : [-0.8, 0.1], mund: fragt > 0.4 ? (f % 10 < 5 ? "sprechen" : "klein") : schaut > 0.5 ? "schief" : "ruhig", brauen: fragt > 0.4 || beugt > 0.5 ? "hoch" : schaut > 0.5 ? "skeptisch" : "keine" };
      vorn += zeigt(blase46(870, 290, 104, 90, 1000, 452) + bei(870, 288, ausweis(1.15)), 990, 440, plopp(f, 16, 9) * (1 - gleit(f, 58, 6)));
      // Zettel: stolz, dann kleinlaut
      const ruh = [A + 128, G - 126], hebt = gleit(f, 62, 10), los = gleit(f, 100, 12), zuckt = gleit(f, 168, 10), vo = [K - BR / 2 - 2, T - HO + 20]; let hd = f < 40 ? vo : [mische(ruh[0], vo[0], hebt), mische(ruh[1], vo[1], hebt)];
      if (f >= 40 && f < 62) hd = [mische(vo[0], ruh[0], gleit(f, 40, 10)), mische(vo[1], ruh[1], gleit(f, 40, 10))]; if (f >= AUF) hd = [mische(griff[0], ruh[0], los), mische(griff[1], ruh[1], los)];
      const h0 = [A - 126 - 16 * zuckt, G - 126 - 74 * zuckt]; hd = [hd[0] + 16 * zuckt, hd[1] - 74 * zuckt];
      const koerper = viereck(-104, -330, 208, 330) + wort(W_.zettel[0], 0, -156, 84) + wort(W_.zettel[1], 0, -84, 46) + strich("M-70,-36H70", 5);
      akte = laeufer46(S0, [h0, hd], koerper, 330, { mund: f < 88 ? "froh" : f < 168 ? "offen" : "welle", lid: MENSCH.lid(f, 2), auf: f >= 88 && f < 168 ? 1 : 0, neig: -3 * zuckt, seh: f >= 196 ? 0 : 1 });
      const t = f - AUF - 10; if (t > 0) { const mx = K + 30 + 3.1 * t + 46 * Math.sin(t * 0.13), my = T - HO - 20 - 3.1 * t - 26 * Math.sin(t * 0.21), fl = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.9)); if (my > -60) vorn += bei(mx, my, flaeche(`M0,0Q${r1(-34 * fl)},-34 ${r1(-30 * fl)},-4Q${r1(-34 * fl)},22 0,8Z`) + flaeche(`M0,0Q${r1(34 * fl)},-34 ${r1(30 * fl)},-4Q${r1(34 * fl)},22 0,8Z`) + strich("M0,-10V12M0,-10l-8,-12M0,-10l8,-12", 5, rund), 14 * Math.sin(t * 0.2)); }
    } else {
      // Der Pass steht aufgeschlagen auf dem Tresen; der Beamte blättert dreimal und stempelt
      const P0 = [Z - 208, T], auf = gleit(f, 30, 12), BL = [58, 80, 102], SCHLAG = 158, st = f >= SCHLAG, b = 176, h = 232, ruck = feder(f, SCHLAG, 9, 1.1, 8), mitte = [P0[0], P0[1] + ruck * 0.4];
      const gibt = gleit(f, 6, 16), her = [A + 176, T - 70], c = [mische(her[0], P0[0], gibt), mische(her[1], T - 116, gibt) - 60 * Math.sin(Math.PI * gibt)];
      if (f < 30) koffer = bei(c[0], c[1], ausweis(1.9), 6 * (1 - gibt));
      else {
        const seite = (s, u, k) => { const w = b * u; return flaeche(`M0,0L${r1(s * w)},${r1(8 * u)}V${r1(-h + 8 * u)}L0,${-h}Z`, WEISS, 5) + (u > 0.5 ? [0, 1, 2].map(i => strich(`M${r1(s * w * 0.2)},${-h * 0.72 + i * 26}h${r1(s * w * (0.6 - 0.12 * ((i + k) % 3)))}`, 3.5)).join("") : ""); };
        let s = bei(0, 6, flaeche(`M${-b * auf - 10},12V${-h - 6}H${b + 10}V12Z`, INK)) + seite(1, 1, 9) + (auf > 0.05 ? seite(-1, auf, 1) : "");
        BL.forEach((ab, k) => { const u = gleit(f, ab, 14); if (u > 0 && u < 1) s += u < 0.5 ? seite(1, 1 - 2 * u, k) : seite(-1, 2 * u - 1, k + 1); });
        if (st) s += bei(0, -h * 0.4, viereck(-150, -34, 300, 68, GRUEN, 6) + wort(W_.stempel, 0, 0, 44), -9, 1 + 0.1 * Math.exp(-(f - SCHLAG) / 4));
        koffer = bei(mitte[0], mitte[1] - 6, s);
      }
      const bl = BL.reduce((a, ab) => f >= ab - 6 ? ab : a, 0), u = gleit(f, bl, 14), rand = [P0[0] + b - 14, T - h * 0.5];
      if (f >= 30) HR = [Z + 62, T - 8]; HL = f < 30 ? weg3(f, [[8, ruhL], [22, [P0[0] + 44, T - 70]], [30, rand]]) : bl && f < bl + 16 ? [P0[0] + Math.cos(u * Math.PI) * b * 0.94, T - h * 0.5 - 60 * Math.sin(u * Math.PI)] : f < 126 ? [mische(P0[0] - b * 0.94, rand[0], gleit(f, bl + 16, 6)), rand[1]] : weg3(f, [[126, rand], [138, ruhL]]);
      if (f < BL[0] - 6 && f >= 30) HL = rand;
      const so = [Z + 214, T - 54], hoch = [P0[0] + 40, T - 420], tief = [P0[0] + 4, T - h * 0.4 - 112], stemp = f < 130 ? so : f < SCHLAG ? weg3(f, [[130, so], [151, hoch], [SCHLAG, tief]]) : weg3(f, [[SCHLAG + 5, tief], [SCHLAG + 14, [P0[0] + 120, T - 400]], [SCHLAG + 30, so]]);
      const ww = f >= 130 && f < SCHLAG + 30 ? -8 * (gleit(f, 151, 6) - gleit(f, SCHLAG + 6, 8)) : 0, stempel = bei(stemp[0], stemp[1], viereck(-14, -58, 28, 74, INK) + kreis(0, -66, 25, INK, 0) + viereck(-62, 14, 124, 40, INK) + hell("M-46,34H46", 3.5), ww);
      HR = weg3(f, [[118, ruhR], [130, [so[0], so[1] - 26]]]); if (f >= 130) HR = f < SCHLAG + 30 ? [stemp[0], stemp[1] - 26] : weg3(f, [[SCHLAG + 32, [so[0], so[1] - 26]], [SCHLAG + 44, ruhR]]);
      if (f >= 136 && f < SCHLAG + 26) hand = stempel; else koffer += stempel;
      const nah_ = gleit(f, 128, 16) - gleit(f, SCHLAG + 10, 16);
      haltung = { x: Z - 60 * nah_, kopf: { neig: -5 * (1 - gleit(f, SCHLAG + 14, 10)) }, seh: f < SCHLAG + 14 ? [-0.7, 0.8] : [-0.9, 0.1], mund: f >= SCHLAG - 6 && f < SCHLAG + 6 ? "gepresst" : "ruhig", brauen: f >= SCHLAG + 14 ? "hoch" : "keine" };
      const ruh = [A + 128, G - 126], hd = f < 22 ? [c[0] - 40, c[1] + 40] : [mische(P0[0] - 40, ruh[0], gleit(f, 22, 12)), mische(T - 76, ruh[1], gleit(f, 22, 12))], schr = f >= SCHLAG;
      akte = laeufer46({ ...S0 }, [[A - 126, G - 126], hd], mappe46(330, W_.ordnung, 30), 306, { mund: schr ? (f < SCHLAG + 24 ? "offen" : "welle") : "froh", lid: schr ? 0 : MENSCH.lid(f, 2), auf: schr ? 1 : 0, neig: schr ? -4 * Math.exp(-(f - SCHLAG) / 12) : 0 });
      if (f >= SCHLAG && f < SCHLAG + 9) { const q = (f - SCHLAG) * 5; vorn += strich([[-1, -0.5], [-1, 0.3], [1, -0.5], [1, 0.3]].map(([x, y]) => `M${P0[0] + x * (196 + q)},${r1(T - 100 + y * 120)}l${x * 34},${r1(y * 22)}`).join(""), 6, rund); }
    }
    const S = MENSCH.stelle({ x: Z, y: G - 26, blick: 0, g, wer: "schirm", arme: [{ zu: HL, hand: "locker", lage: "vorn" }, { zu: HR, hand: "locker", lage: "vorn" }], beine: fuesse(Z, G - 26, 0, g), lid: MENSCH.lid(f, 6), ...haltung, ...(haltung.x ? { huefte: [0, 0] } : {}) });
    this.zoll.innerHTML = S.svg; this.koffer.innerHTML = koffer; this.hand.innerHTML = hand + (hand ? kreis(HR[0], HR[1], 21) : "") + (this.pass && f >= 24 && f < 128 ? kreis(HL[0], HL[1], 19) : ""); this.akte.innerHTML = akte; this.vorn.innerHTML = vorn;
    this.schranke.innerHTML = schlagbaum46(1630, G, 0);
  }
};

/* ---- 722 Drei Tore: Teil 3 zu 338 --------------------------------------- */
const p46tore = {
  n: 312, TEXTE: { akten: ["ÖFFENTLICH", "INTERN", "VERTRAULICH"], tor: "VERTRAG" },
  baue(svg) { ebenen(this, svg, "p46l-r", "platte", "tore", "drin", "baum", "zoll", "akten", "vorn"); this.platte.innerHTML = NATUR.platte(30, 1890, this.G = 866, { tiefe: 80, dicke: 20 }); },
  zeige(f) {
    const G = this.G, R = G - 64, X = [1140, 1430, 1720], B = 206, H_ = 470, FRAG = [8, 96, 178], LOS = [44, 132, 230], ZIEL = [2, 1], HALT = 640, g = 4.4;
    // Schlagbäume: für die erste Akte gehen alle auf, für die zweite nur der am Vertrag, für die dritte keiner
    const hoch = i => (weg(f, LOS[0] - 6, 14) - weg(f, LOS[0] + 40, 12)) + (i === 1 ? weg(f, LOS[1] - 6, 14) - weg(f, LOS[1] + 36, 12) : 0);
    this.tore.innerHTML = X.map((x, i) => viereck(x - B / 2 - 26, R - H_ - 30, B + 52, H_ + 30) + viereck(x - B / 2, R - H_ + 20, B, H_ - 20, INK) + (i === 1 ? viereck(x - 100, R - H_ - 62, 200, 66, GRUEN) + wort(this.TEXTE.tor, 0 + x, R - H_ - 29, 40) : "")).join("");
    this.baum.innerHTML = X.map((x, i) => bei(x - B / 2 - 10, R - 128, viereck(0, -14, B + 34, 28) + [0, 1, 2, 3].map(k => `<rect x="${14 + k * 58}" y="-14" width="27" height="28" fill="${INK}"/>`).join("") + kreis(0, 0, 13, WEISS, 5), -82 * hoch(i) + (i !== 1 || f < LOS[1] ? feder(f, LOS[0] + 52, 3, 0.9) : feder(f, LOS[1] + 48, 3, 0.9)))).join("");
    // Kontrolle: fragt jede Akte, wohin sie will
    const dran = f < FRAG[1] - 12 ? 0 : f < FRAG[2] - 12 ? 1 : 2, fragt = Math.max(...FRAG.map(a => gleit(f, a, 7) - gleit(f, a + 24, 7))), nein = gleit(f, 208, 8) - gleit(f, 232, 8), weist = dran < 2 ? gleit(f, LOS[dran] - 10, 8) - gleit(f, LOS[dran] + 20, 10) : 0, Z = 900;
    const V = R - 6; this.zoll.innerHTML = MENSCH.zeichne({ x: Z, y: V, blick: 0, g: 4.1, wer: "schirm", beine: fuesse(Z, V, 0, 4.1), lid: MENSCH.lid(f, 6), arme: [{ von: { winkel: [12, -8] }, nach: { zu: [Z - 92, V - 200], hand: "offen" }, t: Math.max(fragt, nein) }, { von: { winkel: [12, -8] }, nach: { zu: [Z + 104, V - 210], hand: "offen" }, t: weist }], seh: weist > 0.5 ? [0.8, 0] : [-0.8, 0.1], kopf: { neig: nein > 0.1 ? 7 * Math.sin(f * 0.7) * nein : -4 * fragt }, mund: fragt > 0.4 ? (f % 10 < 5 ? "sprechen" : "klein") : nein > 0.3 ? "klein" : "ruhig", brauen: fragt > 0.4 ? "hoch" : "keine" });
    let hinten = "", drin = "", akten = "", vorn = "";
    this.TEXTE.akten.forEach((text, i) => {
      const x0 = HALT - i * 232, rueckt = [0, LOS[0] + 8, LOS[1] + 8]; let q = { x: x0, y: G, beine: fuesse(x0, G, 0, 5) }, s = 1, seh = 1, mund = "ruhig", clip = false, kw = 0;
      for (let k = 1; k <= i; k++) if (f >= rueckt[k]) q = MENSCH.gang(f, { von: x0 + (k - 1) * 232, bis: x0 + k * 232, y: G, ab: rueckt[k] + (i - k) * 5, g: 4.4, takt: 6, schritt: 26 });
      const da = f >= (LOS[i] ?? 999);
      if (da && i < 2) {
        const zx = X[ZIEL[i]], w = MENSCH.gang(f, { von: HALT, bis: zx, y: G, ab: LOS[i], g: 4.4, takt: 5, schritt: 34 }), an_ = LOS[i] + w.dauer, u = anteil(f, an_ - 4, 14);
        q = { ...w, y: w.y - 74 * u }; q.beine = w.beine.map(b => ({ ...b, fuss: [b.fuss[0], b.fuss[1] - 74 * u] })); s = 1 - 0.14 * u; clip = u > 0.35; mund = "froh"; if (f > an_ + 24) return;
        kw = u >= 1 ? anteil(f, an_ + 10, 12) : 0;
      }
      if (da && i === 2) { q = MENSCH.gang(f, { von: HALT, bis: -330, y: G, ab: LOS[2], g: 4.4, takt: 6, schritt: 34, blick: 270 }); seh = -1; mund = f > LOS[2] + 26 ? "ruhig" : "ruhig"; }
      const offen = i === dran && !da ? gleit(f, FRAG[i] + 12, 8) - gleit(f, LOS[i] - (i === 2 ? 16 : 14), 8) : 0, hx = q.x - 134, hy = G - 150, KO = 104, w = q.unterwegs ? 3 * Math.sin(q.x / 70) : 0;
      const koffer = bei(hx, hy - (G - (q.y ?? G)), bei(0, 22 + KO, offen > 0.03 ? viereck(-72, -KO - 78 * offen, 144, 78 * offen + 4, "url(#p46l-r)") + viereck(-46, -KO - 40 * offen, 70, 60, WEISS, 5) + strich(`M-34,${r1(-KO - 24 * offen)}h44`, 3.5) + viereck(-72, -KO, 144, KO, INK) + hell(`M-69,${-KO + 34}H69`) : koffer46(144, KO)), w);
      if (i === 2 && f >= 206) mund = f < 224 ? "offen" : "ruhig";
      const fig = laeufer46(q, [[hx, hy - (G - (q.y ?? G)) - (offen > 0.03 ? 0 : 0)], [q.x + 122, (q.y ?? G) - 130]], mappe46(300, text, i === 1 ? 36 : 28), 276, { mund, seh, lid: MENSCH.lid(f, i * 7 + 2), auf: i === 2 && f >= 206 && f < 226 ? 1 : 0, vorn: koffer });
      const teil = s < 1 ? `<g transform="translate(${r1(q.x)} ${r1(q.y)}) scale(${s.toFixed(3)}) translate(${r1(-q.x)} ${r1(-q.y)})">${fig}</g>` : fig;
      if (clip) { const x = X[ZIEL[i]]; drin += `<clipPath id="p46l-c${i}"><rect x="${x - B / 2 + 3}" y="${R - H_ + 22}" width="${B - 6}" height="${H_ - 24}"/></clipPath><g clip-path="url(#p46l-c${i})">` + (kw > 0 ? bei(0, -520 * kw * 0, teil) + `<rect x="${x - B / 2}" y="${R - H_}" width="${B}" height="${r1(H_ * kw)}" fill="${INK}"/>` : teil) + "</g>"; } else akten = teil + akten;
    });
    FRAG.forEach(a => { const s = plopp(f, a + 2, 9) * (1 - gleit(f, a + 28, 6)); if (s > 0.02) vorn += `<g transform="translate(870 330) scale(${r1(s * 100) / 100})">` + blase46(-96, -128, 88, 74, -10, 6) + frage46(-96, -92, 110) + "</g>"; });
    { const s = plopp(f, 210, 8) * (1 - gleit(f, 236, 6)); if (s > 0.02) vorn += `<g transform="translate(870 330) scale(${r1(s * 100) / 100})">` + blase46(-96, -128, 88, 74, -10, 6) + strich("M-124,-160l56,56m0,-56l-56,56", 13) + "</g>"; }
    this.drin.innerHTML = drin; this.akten.innerHTML = akten; this.vorn.innerHTML = vorn;
  }
};
Object.assign(EFFEKTE, { p46grenze, p46tore, p46passagier, p46klappen, p46zoll, p46sand, p46stoeckchen, p46dolmetscher, p46garderobe, p46wagen, p46pflaster, p46briefkasten });
}
