/* Requisiten rund um Beschriften, Ablegen und Teilen: Anhänger, Etiketten, Karteikarten, Schränke, Karten. Aufbau: requisit.js, Liste: KATALOG-REQUISITEN.md */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), misch = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180, weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };
/* gerundet, weil der Stift in Pfaden keine Zahlen mit Exponent liest */
const r2 = v => Math.round(v * 100) / 100, sin = w => Math.round(Math.sin(w) * 1e4) / 1e4, cos = w => Math.round(Math.cos(w) * 1e4) / 1e4;
/* Handschrift als Welle: von x aus so lang wie b, u schreibt sie */
const welle = (z, x, y, b, u = 1, w = z.I) => { const n = Math.max(2, Math.round(b / 13)); let d = `M${r2(x)},${y}`; for (let i = 0; i < Math.round(n * u); i++) d += `q3.2,${i % 3 ? -8 : -12} 6.5,0t6.5,0`; return u > 0 ? z.zug(d, w) : ""; };
/* Schublade in einer Front: Feld x, y, b, h; u zieht sie nach vorn heraus */
const lade = (z, x, y, b, h, u, wort, fuell = WEISS) => {
  const s = 1 + 0.07 * u, v = h * 0.3 * u, m = x + b / 2, B = b * s / 2;
  return (u > 0.02 ? z.kiste(x, y, b, h, INK) + z.eck([[x + 8, y + 5], [x + b - 8, y + 5], [m + B, y + v + 5], [m - B, y + v + 5]], z.RASTER, z.I) : "") + z.kiste(m - B, y + v, 2 * B, h, fuell) +
    (wort ? z.kiste(m - b * 0.37, y + v + h * 0.38, b * 0.74, h * 0.47, WEISS, z.I) + z.text(wort, m, y + v + h * 0.615, b * 0.7, h * 0.38) : "") + z.kiste(m - 28, y + v + h * 0.16, 56, 9, INK, 0);
};
/* kleine Dinge, die ein Fach füllen: Kästchen, Ordner, Hefte */
const inhalt = (z, art, x, y, h, i) => art === "ordner" ? z.kiste(x - 20, y - h, 40, h, i % 3 === 1 ? INK : WEISS) + z.kiste(x - 11, y - h * 0.82, 22, h * 0.34, WEISS, z.I) : art === "hefte" ? z.gruppe(z.kiste(-16, -h, 14, h) + z.kiste(-2, -h * 0.9, 14, h * 0.9, z.RASTER, z.I), { x, y }) : z.kiste(x - 32, y - h * 0.8, 64, h * 0.8) + z.kiste(x - 20, y - h * 0.58, 40, h * 0.3, WEISS, z.I) + z.zug(`M${x - 12},${r2(y - h * 0.43)}h24`, z.I);
/* Gartengerät am langen Stiel, das Eisen oben */
const geraet = (z, eisen) => z.kiste(-6, -430, 12, 430) + z.kiste(-9, -436, 18, 34, INK) + eisen;

/* ---- Zeichen auf den Kacheln, Mitte bei (0, 0), rund 100 breit ---- */
const ZEICHEN = {
  vogel: z => z.zug("M-4,22V44H8M8,20V44H20", z.I) + z.form("M-54,10L-26,-6C-14,-20 6,-22 14,-18C12,-38 40,-46 46,-28L60,-23L46,-19C46,6 30,24 2,24C-16,24 -28,18 -54,10Z") + z.form("M-54,10L-26,-6C-14,-20 6,-22 14,-18C14,-8 4,2 -14,6Z", INK, 0) + z.form("M22,-16C26,-8 38,-6 46,-14C46,0 36,8 26,4C18,0 18,-10 22,-16Z", INK, 0) + z.zug("M26,-38C18,-50 4,-58 -8,-56M30,-38C24,-50 14,-54 6,-60", z.A) + z.ring(35, -28, 3.6, INK, 0),
  traktor: z => z.kiste(-6, -18, 58, 30) + z.form("M-40,6V-46H2L8,-18V12H-40Z") + z.form("M-30,-36H-6L0,-18H-30Z", INK, 0) + z.zug("M36,-18V-40", z.A + 2) + z.ring(-28, 18, 25, INK) + z.ring(-28, 18, 11, WEISS, 0) + z.ring(38, 28, 15, INK) + z.ring(38, 28, 6, WEISS, 0) + z.zug("M8,-4H40", z.I),
  grenze: z => z.zug([[-54, 30], [-38, 20], [-22, 10], [-4, 4], [14, -6], [30, -18], [44, -30]].map(([x, y]) => `M${x},${y}l10,-6`).join(""), z.A + 3) + [[-46, 44], [6, 18], [52, -12]].map(([x, y]) => z.eck([[x - 9, y], [x - 9, y - 40], [x, y - 48], [x + 9, y - 40], [x + 9, y]]) + z.kiste(x - 9, y - 32, 18, 9, INK, 0)).join(""),
  wolke: z => z.form("M-46,10C-66,8 -64,-18 -44,-18C-44,-42 -10,-50 2,-32C18,-46 46,-34 42,-14C62,-14 62,10 44,10Z") + z.zug("M-28,22l-6,18M-4,22l-6,18M20,22l-6,18", z.A),
  nest: z => z.oval(-22, -4, 13, 18, WEISS, z.I) + z.oval(22, -4, 13, 18, WEISS, z.I) + z.oval(0, -9, 14, 19, WEISS, z.I) + z.eck([[-52, 0], [-34, 34], [34, 34], [52, 0], [30, 8], [12, 2], [-8, 9], [-30, 2]], INK) + z.zug("M-34,14L24,26M-20,24L34,14", 3, WEISS),
  person: z => z.form("M-30,46C-32,10 -18,-2 0,-2S32,10 30,46Z") + z.ring(0, -22, 21) + z.ring(-7, -23, 2.6, INK, 0) + z.ring(7, -23, 2.6, INK, 0) + z.zug("M-7,-14q7,6 14,0", 3),
  haus: z => z.eck([[-46, -6], [0, -44], [46, -6]], INK) + z.kiste(-36, -6, 72, 50) + z.kiste(-9, 14, 18, 30, INK, 0) + z.zug("M-28,6h12v12h-12zM16,6h12v12h-12z", z.I),
  weiter: z => z.zug("M-34,0H26M8,-20L30,0L8,20", z.A + 3)
};
/* Rand einer Kachel, 150 im Quadrat, Mitte (0, 0). rechts und links: glatt, zacke (steht vor), kerbe (tritt zurück), kerbe-tief (an falscher Stelle), krumm */
const kachelrand = (links, rechts) => {
  const seite = { glatt: [], zacke: [[0, -26], [26, 0], [0, 26]], kerbe: [[0, -26], [-26, 0], [0, 26]], "kerbe-tief": [[0, 14], [-26, 40], [0, 66]], "zacke-hoch": [[0, -66], [26, -40], [0, -14]], krumm: [[-8, -50], [7, -28], [-9, -4], [8, 18], [-6, 44]] };
  const r = (seite[rechts] || []).map(([x, y]) => [75 + x, y]), l = (seite[links] || []).map(([x, y]) => [-75 - x, y]).reverse();
  return [[-75, -75], [75, -75], ...r, [75, 75], [-75, 75], ...l];
};
const strichel = (z, p, w) => { let d = ""; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 19)); for (let k = 0; k < n; k++) { const u = (k + 0.2) / n, v = (k + 0.8) / n; d += `M${r2(misch(a[0], b[0], u))},${r2(misch(a[1], b[1], u))}L${r2(misch(a[0], b[0], v))},${r2(misch(a[1], b[1], v))}`; } }); return z.zug(d, w); };

/* ---- Karte der Datenflüsse: zwölf Punkte wie in Motiv 676, der schwarze ist der Knoten, über den vieles läuft ---- */
const ORTE = [[-354, -412], [-121, -450], [111, -428], [351, -398], [-249, -278], [-1, -315], [246, -255], [-369, -120], [-144, -150], [96, -120], [359, -90], [-39, -24]];
const WEGE = [[1, 5], [8, 11], [5, 2], [10, 6], [9, 11], [4, 8], [8, 5], [9, 6], [0, 4], [4, 5], [6, 3], [2, 6], [7, 4], [1, 2], [7, 8], [10, 3], [1, 4], [9, 5], [3, 2], [0, 1], [0, 5], [8, 9], [10, 9], [5, 6], [0, 7], [7, 11], [5, 7], [10, 11]];
/* die übrigen Bilder derselben Karte: Punkte, Pfeile, schwarzer Punkt */
const BILDER = {
  karte: { orte: ORTE, wege: WEGE, knoten: 5 },
  mitte: { orte: [[0, -235], [-300, -400], [-330, -215], [-250, -40], [0, -420], [280, -400], [330, -215], [250, -40], [0, -30]], wege: [[0, 1], [2, 0], [0, 3], [4, 0], [0, 5], [6, 0], [0, 7], [8, 0]], knoten: 0 },
  zwei: { orte: [[-210, -235], [190, -235], [-350, -360], [-350, -110], [70, -400], [70, -70], [340, -370], [340, -100]], wege: [[2, 0], [0, 3], [4, 1], [5, 1], [1, 6], [1, 7]], knoten: 1 },
  trichter: { orte: [[60, -235], [-340, -430], [-150, -440], [-350, -290], [-350, -160], [-340, -30], [-150, -20], [340, -350], [340, -110]], wege: [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [0, 7], [0, 8]], knoten: 0 },
  amt: { orte: [[-60, -235], [310, -370], [310, -100]], wege: [[0, 1], [0, 2]], knoten: 0 }
};
const rand = (a, b, q = 28) => { const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.max(Math.abs(dx), Math.abs(dy)), l = Math.hypot(dx, dy); return [a[0] + dx * q / m, a[1] + dy * q / m, b[0] - dx * q / m - dx / l * 3, b[1] - dy * q / m - dy / l * 3]; };
const flusspfeil = (z, [x0, y0, x1, y1], u, stark, gruen) => {
  if (u <= 0.02) return ""; x1 = misch(x0, x1, u); y1 = misch(y0, y1, u); const l = Math.hypot(x1 - x0, y1 - y0) || 1, e = [(x1 - x0) / l, (y1 - y0) / l], k = Math.min(gruen || stark ? 21 : 16, l), n = [-e[1], e[0]], P = (s, q) => [x0 + e[0] * s + n[0] * q, y0 + e[1] * s + n[1] * q];
  if (gruen || stark) return z.eck([P(0, -4.5), P(l - k, -4.5), P(l - k, -13), P(l, 0), P(l - k, 13), P(l - k, 4.5), P(0, 4.5)], gruen ? GRUEN : INK, z.I);
  return z.zug(`M${r2(x0)},${r2(y0)}L${r2(x1 - e[0] * k * 0.6)},${r2(y1 - e[1] * k * 0.6)}`, z.I) + z.eck([P(l, 0), P(l - k, -7.5), P(l - k, 7.5)], INK, 0);
};
const namensschild = (z, x, y, t, u, fuell = WEISS) => u <= 0.02 ? "" : z.gruppe(z.zug("M0,0V16", 3) + z.kiste(-t.b / 2, 16, t.b, t.h, fuell, z.I) + (t.text ? z.text(t.text, 0, 16 + t.h / 2, t.b - 10, t.h - 8) : z.zug(`M${-t.b * 0.32},${16 + t.h / 2}h${r2(t.b * 0.64)}`, z.I)), { x, y, dreh: r2(26 * (1 - weich(u)) * cos(u * 13)) });

/* ---- Karte vom Tal: ein Bach mit drei Zuläufen, zwölf Messstellen, vier Stellen im Tal ---- */
const BACH = ["M-330,-452C-250,-420 -230,-340 -150,-316S-20,-300 40,-240S180,-160 250,-120S310,-60 360,-40", "M60,-480C70,-420 10,-380 0,-330S20,-262 40,-240", "M360,-330C300,-320 250,-280 236,-230S220,-150 206,-140", "M-330,-120C-260,-130 -210,-170 -160,-190S-60,-250 0,-268"];
const STELLEN = [[-282, -418], [-216, -350], [-128, -311], [52, -440], [4, -350], [48, -232], [318, -322], [240, -250], [-290, -125], [-172, -186], [-78, -236], [272, -108]];
const PLAETZE = [[-210, -232], [212, -390], [-60, -90], [130, -90], [300, -215]];

Object.assign(REQUISIT, {
  /* ---- Schilder und Karten ---------------------------------------------- */
  anhaenger: { zweck: "Anhänger mit Faden und Öse, bis drei Zeilen (zeilen), Rückseite möglich", gruppe: "schilder", b: 236, h: 126, griff: "vorn", duenn: true, an: [-94, -63], schrift: [22, -63, 160, 96], werte: {},
    zeichne(z, o) {
      const t = o.hinten ? [].concat(o.rueck ?? "") : o.zeilen || [o.text], h = 104 / Math.max(t.length, 1), p = [[-118, -90], [-84, -126], [118, -126], [118, 0], [-84, 0], [-118, -36]];
      const faden = o.faden === false ? "" : z.zug("M-94,-63C-140,-78 -150,-112 -138,-140", 3);
      return z.eck(p, o.gruen ? GRUEN : WEISS) + z.ring(-94, -63, 9, INK, 0) + z.ring(-94, -63, 4, PAPIER, 0) + faden + (t.length > 1 ? z.zug(t.slice(1).map((_, i) => `M-66,${r2(-115 + h * (i + 1))}H106`).join(""), 2.5) : "") + t.map((w, i) => z.text(w, 22, -115 + h * (i + 0.5), 166, h - (t.length > 1 ? 9 : 16))).join("");
    } },
  etikett: { zweck: "großes Etikett mit Titel und Feldern (felder: bis sechs Wörter); voll füllt sie der Reihe nach, leer: Nummer des Felds, das leer bleibt, schlitz: Briefschlitz unten, klein: true ohne Feldnamen", gruppe: "schilder", b: 380, h: 280, griff: "vorn", duenn: true, an: [0, -262], schrift: [70, -110, 200, 160], werte: { voll: 0 },
    hoch: o => 84 + 40 * (o.felder || ["", "", "", ""]).length + (o.schlitz ? 44 : 0),
    zeichne(z, o) {
      const f = o.felder || ["", "", "", ""], n = f.length, H = 84 + 40 * n + (o.schlitz ? 44 : 0), y0 = -H + 72, eintrag = o.eintrag || [];
      let s = z.eck([[-190, 0], [-190, -H + 34], [-156, -H], [156, -H], [190, -H + 34], [190, 0]]) + z.ring(0, -H + 18, 9, INK, 0) + z.ring(0, -H + 18, 4, PAPIER, 0);
      if (o.hinten) return s + z.text(o.rueck, 0, -H / 2, 320, H - 80);
      s += z.kiste(-176, y0 - 44, 352, 40, INK, 0) + z.text(o.text, 0, y0 - 24, 330, 28, { farbe: WEISS });
      f.forEach((w, i) => { const y = y0 + i * 40, u = klemm(o.voll - i), nie = o.leer === i, da = u > 0 && !nie;
        s += z.zug(`M-176,${y + 40}H176`, z.I) + (w ? z.text(w, -84, y + 20, 170, 26, { links: true }) : z.kiste(-168, y + 13, 90, 13, z.RASTER, 0)) + z.kiste(12, y + 5, 160, 29, da && o.gruen && (o.gruenes ?? n - 1) === i ? GRUEN : WEISS, z.I) + (da ? (eintrag[i] ? z.text(eintrag[i], 92, y + 20, 150 , 24) : welle(z, 24, y + 24, 128, u)) : ""); });
      return s + (o.schlitz ? z.kiste(-90, -40, 180, 16, INK) + z.zug("M-90,-14H90", z.I) : "");
    } },
  karteikarte: { zweck: "große Karteikarte mit Reiter und sechs Feldern in zwei Spalten (felder: Wörter); voll füllt sie, leer: Nummer des Felds, das leer bleibt", gruppe: "papier", b: 400, h: 270, griff: "vorn", duenn: true, schrift: [0, -100, 360, 170], werte: { voll: 0 },
    zeichne(z, o) {
      const f = o.felder || ["", "", "", "", "", ""], n = f.length, r = Math.ceil(n / 2), h = 184 / r; let s = z.eck([[-200, 0], [-200, -270], [-20, -270], [0, -236], [200, -236], [200, 0]]);
      if (o.hinten) return s + z.text(o.rueck, 0, -118, 350, 180);
      s += z.text(o.text, -106, -249, 160, 28) + z.zug("M-200,-208H200", z.A) + z.zug("M-200,-201H200", 2.5);
      f.forEach((w, i) => { const x = i % 2 ? 6 : -188, y = -192 + Math.floor(i / 2) * h, u = klemm(o.voll - i), da = u > 0 && o.leer !== i, zb = 182;
        s += z.kiste(x, y, zb, h - 10, o.leer === i && o.gruen ? GRUEN : WEISS, z.I) + (w ? z.text(w, x + zb / 2, y + (h - 10) * 0.3, zb - 14, Math.min((h - 10) * 0.46, 26)) : "") + (da ? welle(z, x + 14, y + (h - 10) * 0.84, zb - 40, u) : ""); });
      return s;
    } },
  wandhaken: { zweck: "Leiste mit Haken an der Wand; schilder: Wörter, voll hängt sie der Reihe nach an, haken: Zahl der Haken", gruppe: "schilder", b: 560, h: 150, griff: "fest", werte: { voll: 0 }, breit: o => 190 * (o.haken || (o.schilder || ["", "", ""]).length) + 10, leine: () => -108,
    zeichne(z, o) {
      const t = o.schilder || [], n = o.haken || t.length || 3, B = 190 * n + 10; let s = z.kiste(-B / 2, -150, B, 34, INK);
      for (let i = 0; i < n; i++) { const x = -B / 2 + 5 + 190 * (i + 0.5), u = klemm(o.voll - i); s += z.zug(`M${x},-138V-104q0,14 12,14t12,-14`, z.A + 2) + z.zug(`M${x},-146V-124`, 3, WEISS);
        if (t[i] && u > 0) s += z.gruppe(z.zug("M0,0L-46,34M0,0L46,34", 3) + z.kiste(-86, 34, 172, 66, i === (o.gruenes ?? 0) && o.gruen ? GRUEN : WEISS) + z.text(t[i], 0, 67, 156, 50), { x: x + 2, y: -96, dreh: r2(9 * (1 - u) * cos(u * 14)) }); }
      return s;
    } },

  /* ---- Behälter und Möbel ------------------------------------------------ */
  fachregal: { zweck: "Regal mit drei Fächern (faecher: Wörter); eins, zwei, drei sind die Dinge je Fach (0 bis 4), voll füllt alle der Reihe nach; inhalt: kisten, ordner oder hefte", gruppe: "moebel", b: 400, h: 420, griff: "fest", auf: [-420], werte: { eins: 0, zwei: 0, drei: 0, voll: 0 },
    zeichne(z, o) {
      const t = o.faecher || ["", "", ""], art = o.inhalt || "kisten"; let s = z.kiste(-200, -420, 400, 420) + z.kiste(-186, -406, 372, 392, z.RASTER, z.I);
      [o.eins, o.zwei, o.drei].forEach((v, r) => { const y = -290 + r * 132 + 2, m = Math.max(klemm(v, 0, 4), klemm(o.voll - r) * 4), an = art === "kisten" ? 4 : 6;
        for (let i = 0; i < an; i++) { const u = klemm(m * an / 4 - i); if (u > 0) s += z.gruppe(inhalt(z, art, 0, 0, 78, i + r), { x: art === "kisten" ? -138 + i * 92 : -148 + i * 58, y: y - 26 * (1 - weich(u)) }); }
        s += z.kiste(-200, y, 400, 40, r === (o.gruenes ?? 0) && o.gruen ? GRUEN : WEISS) + (t[r] ? z.text(t[r], 0, y + 20, 370, 30) : ""); });
      return s;
    } },
  schubladenschrank: { zweck: "Schrank mit drei Schubladen (schilder: Wörter); eins, zwei, drei ziehen sie heraus, ruck lässt sie klemmen", gruppe: "moebel", b: 320, h: 380, griff: "fest", auf: [-380], an: [0, -190], werte: { eins: 0, zwei: 0, drei: 0, ruck: 0 },
    zeichne(z, o) {
      const t = o.schilder || ["", "", ""], w = [o.eins, o.zwei, o.drei]; let s = z.kiste(-160, -380, 320, 368) + z.kiste(-140, -12, 34, 12, INK) + z.kiste(106, -12, 34, 12, INK) + z.zug("M-160,-364H160");
      const klemmt = o.ruck > 0 ? 0.07 * Math.abs(sin(o.ruck * Math.PI * 6)) : 0;
      for (const r of [0, 1, 2]) if (!(w[r] > 0.02)) s += lade(z, -144, -352 + r * 112, 288, 104, klemmt, t[r], r === (o.gruenes ?? -1) && o.gruen ? GRUEN : WEISS);
      for (const r of [2, 1, 0]) if (w[r] > 0.02) { const u = klemm(w[r]), y = -352 + r * 112; s += lade(z, -144, y, 288, 104, u, t[r], r === (o.gruenes ?? -1) && o.gruen ? GRUEN : WEISS); if (u > 0.4) { let k = ""; for (let i = 0; i < 5; i++) k += z.gruppe(z.kiste(-24, -40, 48, 52), { x: -88 + i * 44, y: y + 28 * u, dreh: -7 + (i * 5) % 13 }); s += z.gruppe(k) + lade(z, -144, y, 288, 104, u, t[r]).replace(/^(?:<[^>]+>){2}/, ""); } }
      return s;
    } },
  aktenwagen: { zweck: "Aktenwagen mit zwei Böden voller Ordner, rollt; text auf dem Schild am Griff", gruppe: "moebel", b: 330, h: 270, griff: "fest", an: [-168, -240], auf: [-196], werte: { voll: 1 }, faehrt: true,
    zeichne(z, o) {
      const w = o.weg || 0, rolle = x => z.ring(x, -16, 16, INK) + z.gruppe(z.zug("M0,-8V8", 3, WEISS), { x, y: -16, dreh: r2(w * 3.5) }), v = klemm(o.voll) * 6; let s = z.zug("M-150,-32V-250H-178", z.A + 8) + z.zug("M-150,-32V-250H-178", 3, WEISS);
      for (const [y, h] of [[-46, 78], [-150, 92]]) { for (let i = 0; i < 6; i++) if (v > i) s += z.gruppe(inhalt(z, "ordner", 0, 0, h - (i * 7) % 12, i + (y < -99 ? 1 : 0)), { x: -108 + i * 46, y }); }
      return s + z.zug("M150,-32V-176", z.A + 5) + z.kiste(-160, -150, 320, 14) + z.kiste(-160, -46, 320, 14) + rolle(-116) + rolle(116) + (o.text ? z.kiste(-96, -132, 192, 48) + z.text(o.text, 0, -108, 178, 36) : "");
    } },
  gartentor: { zweck: "Gartentor zwischen zwei Pfosten: offen 0 zu, 0.3 angelehnt, 1 offen; text auf dem Schild", gruppe: "draussen", b: 300, h: 230, griff: "fest", an: [84, -120], werte: { offen: 0 },
    zeichne(z, o) {
      const w = weich(o.offen) * 82 * RAD, c = Math.max(cos(w), 0.12), t = 26 * sin(w), X = x => -116 + (x + 116) * c, Y = (x, y) => y + (x + 116) / 232 * t * (y > -90 ? 1 : -0.5), latte = x => z.eck([[X(x), Y(x, -150)], [X(x + 13), Y(x, -168)], [X(x + 26), Y(x, -150)], [X(x + 26), Y(x, -14)], [X(x), Y(x, -14)]], WEISS, c < 0.5 ? z.I : z.A);
      let s = ""; for (const y of [-124, -48]) s += z.eck([[X(-116), y], [X(112), Y(112, y)], [X(112), Y(112, y + 16)], [X(-116), y + 16]], INK, 0); for (let i = 0; i < 6; i++) s += latte(-112 + i * 39);
      const pfosten = x => z.kiste(x - 17, -196, 34, 196) + z.kiste(x - 24, -212, 48, 18, INK);
      return pfosten(133) + s + z.kiste(X(76), Y(76, -100), 26 * c, 12, z.GRUEN, z.I) + pfosten(-133) + (o.text && o.offen < 0.5 ? z.gruppe(z.kiste(-88, -28, 176, 56) + z.text(o.text, 0, 0, 160, 42), { x: X(0), y: -88, sx: c }) : "");
    } },

  /* ---- in der Hand ------------------------------------------------------- */
  brot: { zweck: "belegtes Brot, bis drei Bisse fehlen", gruppe: "essen", b: 92, h: 62, griff: "stiel", an: [-30, -26], werte: { biss: 0 },
    zeichne(z, o) {
      const n = Math.round(klemm(o.biss, 0, 3)), r = [46, 28, 6, -14][n], rand = (y0, y1) => n ? `L${r},${y0}Q${r - 12},${(y0 * 2 + y1) / 3} ${r - 2},${r2((y0 + y1) / 2)}Q${r - 14},${r2((y0 + y1 * 2) / 3)} ${r - 3},${y1}` : `L46,${y0}V${y1}`;
      return z.form(`M-46,-22${rand(-22, 0).replace(/^L/, "L")}H-46Z`) + z.form(`M-52,-32L-36,-20L-20,-32L-6,-20L${Math.min(10, r)},-32${n < 2 ? `L${r},-24` : ""}V-36H-52Z`, z.GRUEN, z.I) + z.form(`M-46,-56L-38,-62${n ? "" : "H38"}${rand(-62 + (n ? 0 : 6), -34)}H-46Z`) + z.zug("M-34,-48h8M-18,-44h6", z.I);
    } },
  kerze: { zweck: "Kerze im Halter, brennt, wird kürzer", gruppe: "geraete", b: 60, h: 132, griff: "stiel", an: [0, -14], werte: { an: 1, lang: 1 }, hoch: o => 40 + 92 * klemm(o.lang),
    zeichne(z, o) {
      const h = 16 + 72 * klemm(o.lang), a = klemm(o.an), f = o.f || 0, s = 3 * sin(f * 0.7) + 1.5 * sin(f * 1.9), g = a * (1 + 0.07 * sin(f * 0.9)), y = -18 - h - 6;
      return z.eck([[-30, -14], [30, -14], [22, 0], [-22, 0]], INK) + z.kiste(-13, -18 - h, 26, h + 6) + z.zug(`M-13,${-8 - h}h8v16`, z.I) + z.zug(`M0,${-18 - h}v-8`, z.I) + (a > 0.05 ? z.form(`M0,${r2(y)}C${r2(-13 * g)},${r2(y - 6 * g)} ${r2(-9 * g)},${r2(y - 20 * g)} ${r2(s * g)},${r2(y - 36 * g)}C${r2(9 * g)},${r2(y - 20 * g)} ${r2(13 * g)},${r2(y - 6 * g)} 0,${r2(y)}Z`, z.GRUEN, z.I) : "");
    } },
  harke: { zweck: "Harke, das Eisen oben", gruppe: "draussen", b: 132, h: 474, griff: "stiel", an: [0, -178], werte: {},
    zeichne: z => geraet(z, z.kiste(-66, -448, 132, 14, INK) + z.zug([-60, -36, -12, 12, 36, 60].map(x => `M${x},-446q3,-14 ${x < 0 ? 8 : -8},-26`).join(""), z.A + 1)) },
  riesenstift: { zweck: "Bleistift in Übergröße, liegend getragen, Spitze links; text auf dem Schaft", gruppe: "geraete", b: 620, h: 84, griff: "vorn", an: [40, -42], stift: true, werte: {},
    zeichne: (z, o) => z.eck([[-310, -42], [-222, -84], [-222, 0]]) + z.eck([[-310, -42], [-280, -56], [-280, -28]], INK, z.I) + z.eck([[-222, -84], [236, -84], [236, 0], [-222, 0]]) + z.zug("M-222,-58H-190M-222,-26H-190M150,-58H236M150,-26H236") + z.kiste(236, -84, 28, 84, INK) + z.zug("M246,-80V-4M255,-80V-4", 2.5, WEISS) + z.kiste(264, -80, 46, 76, z.GRUEN) + z.text(o.text, -20, -42, 320, 44) },

  /* ---- Kacheln und Karten ------------------------------------------------ */
  kachel: { zweck: "Kachel mit Zeichen (zeichen: vogel, traktor, grenze, wolke, nest, person, haus, weiter) oder Wort; links, rechts: Rand glatt, zacke, kerbe, kerbe-tief, zacke-hoch oder krumm; umriss: true nur gestrichelt; hinten steht rueck und löst sich (name 1 bis 0)", gruppe: "schilder", b: 150, h: 150, griff: "vorn", werte: { name: 1 },
    zeichne(z, o) {
      const p = kachelrand(o.hinten ? o.rechts : o.links, o.hinten ? o.links : o.rechts).map(([x, y]) => [x, y - 75]); if (o.umriss) return strichel(z, p, z.A);
      if (o.hinten) { const u = 1 - klemm(o.name); return z.eck(p) + z.zug("M-58,-133H58V-17H-58Z", 2.5) + (o.rueck && u < 0.98 ? z.gruppe(z.kiste(-52, -28, 104, 56, z.GRUEN, z.I) + z.text(o.rueck, 0, 0, 92, 40), { x: 70 * u, y: -75 - 96 * u, dreh: 24 * u }) : ""); }
      return z.eck(p, o.gruen && !o.unten ? GRUEN : WEISS) + (o.zeichen ? z.gruppe((ZEICHEN[o.zeichen] || ZEICHEN.weiter)(z), { x: 0, y: o.text ? -92 : -75, sx: o.text ? 0.78 : 1, sy: o.text ? 0.78 : 1 }) + (o.text ? z.text(o.text, 0, -20, 134, 26) : "") : z.text(o.text, 0, -75, 130, 110));
    } },
  talkarte: { zweck: "Karte vom Tal. punkte: Messstellen (bis 12), pfeile: so viele tragen einen Pfeil nach unten, fahnen, umriss 0 bis 1, genau 0 bis 2: ein Punkt am Haus wird zum Stück Bach, dann zur ganzen Wiese; kacheln (bis 4), verbunden, fuenfte; text steht in der Mitte", gruppe: "bild", b: 760, h: 520, griff: "fest", an: [0, -260], schrift: [0, -200, 300, 90], werte: { punkte: 0, pfeile: 0, fahnen: 0, umriss: 0, genau: 0, kacheln: 0, verbunden: 0, fuenfte: 0 },
    zeichne(z, o) {
      const berg = (x, y, g) => z.zug(`M${x - g},${y}L${x},${y - g}L${x + g},${y}M${r2(x - g * 0.1)},${r2(y - g * 0.5)}L${r2(x + g * 0.25)},${r2(y - g * 0.34)}`, z.I); let s = z.kiste(-380, -520, 760, 520) + z.zug("M-366,-506H366V-14H-366Z", 2.5);
      const u = klemm(o.umriss); if (u > 0) { const p = [[-330, -470], [-60, -494], [120, -488], [346, -380], [350, -90], [330, -30], [120, -40], [-160, -60], [-340, -90], [-352, -300]], n = Math.max(2, Math.ceil(u * p.length) + 1), q = p.concat([p[0]]).slice(0, n); s += z.form("M" + q.map(e => e.join(",")).join("L") + (u >= 1 ? "Z" : ""), u >= 1 ? z.RASTER : "none", z.A + 3); }
      s += berg(-336, -346, 26) + berg(-296, -330, 18) + berg(190, -470, 20) + berg(-190, -40, 20) + berg(-150, -34, 14) + BACH.map(d => z.zug(d, z.A + 11)).join("") + BACH.map(d => z.zug(d, z.A + 3, WEISS)).join("");
      const g = klemm(o.genau, 0, 2), genau = o.genauBei || 0; if (o.genau > 0 || o.haus) {   /* ein Haus am Bach: Punkt, Stück, Wiese */
        const h = (x, y) => z.gruppe(ZEICHEN.haus(z), { x, y, sx: 0.5, sy: 0.5 }); s += h(96, -262); if (g > 0.4) s += h(150, -238) + h(196, -206);
        if (g <= 1) { const l = weich(g); s += g < 0.05 ? z.ring(62, -224, 13, o.gruen ? GRUEN : INK) : z.zug(`M${r2(misch(62, 40, l))},${r2(misch(-224, -240, l))}C${r2(misch(63, 100, l))},${r2(misch(-223, -190, l))} ${r2(misch(64, 170, l))},${r2(misch(-222, -164, l))} ${r2(misch(66, 250, l))},${r2(misch(-220, -120, l))}`, 24 * z.k * 0.75 + 6) + z.zug(`M${r2(misch(62, 40, l))},${r2(misch(-224, -240, l))}C${r2(misch(63, 100, l))},${r2(misch(-223, -190, l))} ${r2(misch(64, 170, l))},${r2(misch(-222, -164, l))} ${r2(misch(66, 250, l))},${r2(misch(-220, -120, l))}`, 24 * z.k * 0.75 - 4, o.gruen ? GRUEN : WEISS); }
        else { const l = weich(g - 1); s += z.eck([[misch(40, -10, l), misch(-240, -226, l)], [misch(150, 160, l), misch(-176, -160, l)], [misch(250, 236, l), misch(-120, -60, l)], [misch(146, 10, l), misch(-166, -50, l)]], o.gruen ? GRUEN : z.RASTER); } }
      STELLEN.forEach(([x, y], i) => {
        const v = klemm(o.punkte - i), w = klemm(o.pfeile - i), fa = klemm(o.fahnen - i); if (v > 0) s += z.ring(x, y, 12 * weich(v), WEISS); if (w > 0) s += z.eck([[x - 5, y + 14], [x + 5, y + 14], [x + 5, y + 14 + 20 * w], [x + 14, y + 14 + 20 * w], [x, y + 14 + 40 * w], [x - 14, y + 14 + 20 * w], [x - 5, y + 14 + 20 * w]], o.gruen && i === 8 ? GRUEN : INK, 0);
        if (fa > 0) { const t = 40 * (1 - weich(fa)); s += z.zug(`M${x},${r2(y - t)}v-46`, z.A) + z.eck([[x, y - 46 - t], [x + 30, y - 36 - t], [x, y - 26 - t]], o.gruen && i === (o.gruenes ?? 11) ? GRUEN : INK, z.I); } });
      const v = klemm(o.verbunden); if (v > 0) { const p = [0, 1, 3, 2, 0].map(i => PLAETZE[i]); let d = `M${p[0]}`; for (let i = 1; i < 5; i++) { const t = klemm(v * 4 - i + 1); if (t > 0) d += `L${r2(misch(p[i - 1][0], p[i][0], t))},${r2(misch(p[i - 1][1], p[i][1], t))}`; } s += z.zug(d, z.A + 9) + z.zug(d, z.A - 1, o.gruen ? GRUEN : WEISS); }
      ["vogel", "traktor", "grenze", "wolke"].forEach((art, i) => { const t = klemm(o.kacheln - i); if (t > 0) { const [x, y] = PLAETZE[i], r = o.krumm ? [["glatt", "zacke"], ["kerbe-tief", "glatt"], ["krumm", "glatt"], ["glatt", "krumm"]][i] : ["glatt", "glatt"]; s += z.gruppe(z.eck(kachelrand(...r)) + ZEICHEN[art](z), { x, y: y - 50 * (1 - weich(t)), sx: 0.56, sy: 0.56 }); } });
      const t5 = klemm(o.fuenfte); if (t5 > 0) s += z.gruppe(z.eck(kachelrand()) + ZEICHEN.haus(z), { x: 318 + 60 * (1 - weich(t5)), y: -250, sx: 0.5, sy: 0.5 });
      return s + (o.text ? z.kiste(-150, -296, 300, 76) + z.text(o.text, 0, -258, 276, 60) : "");
    } },
  flusskarte: { zweck: "Karte der Datenflüsse, Quadrate mit Pfeilen. bild: karte (zwölf Punkte), mitte (einer mit acht Pfeilen), zwei (zwei Pfeile, vier Pfeile), trichter (sechs hinein, zwei hinaus), amt (zwei hinaus). pfeile: so viele, stark: so viele treten hervor, schilder: Schilder an den ersten Pfeilen (namen: Wörter), tafel: true auf einer Stellwand, neu 0 bis 1: ein Pfeil nach außen mit Schild, text: Schild am schwarzen Punkt (hub 0 bis 1)", gruppe: "bild", b: 800, h: 480, griff: "fest", an: [0, -240], werte: { punkte: 12, pfeile: 28, stark: 0, schilder: 0, neu: 0, hub: 0 },
    hoch: o => o.tafel ? 600 : 480,
    zeichne(z, o) {
      const B = BILDER[o.bild] || BILDER.karte, dy = o.tafel ? -110 : 0, P = B.orte.map(([x, y]) => [x, y + dy]); let s = o.tafel ? z.kiste(-330, -124, 16, 124, INK) + z.kiste(314, -124, 16, 124, INK) + z.kiste(-366, -10, 88, 10, INK) + z.kiste(278, -10, 88, 10, INK) + z.kiste(-410, -600, 820, 496) : "", oben = "";
      /* die Schilder hängen auf zwei Fünfteln des Wegs, damit sie sich nicht treffen */
      const nurKnoten = o.schilderAn === undefined ? null : o.schilderAn, wahl = nurKnoten === null ? B.wege.map((_, i) => i) : B.wege.map((w, i) => i).filter(i => B.wege[i].includes(nurKnoten));
      const N = o.namen || [], lang = N.length ? Math.max(...N.map(t => t.length)) : 0, T = o.bild && o.bild !== "karte" ? { b: Math.max(118, lang * 14.5), h: 44 } : { b: Math.max(58, lang * 14), h: 26 };
      B.wege.forEach((w, i) => { const u = klemm(o.pfeile - i), r = rand(P[w[0]], P[w[1]]), st = o.stark > i && u > 0; s += flusspfeil(z, r, u, st, st && o.gruen && i === 0 || o.gruen && o.bild === "amt" && i === (o.gruenes ?? 9)); const j = wahl.indexOf(i); if (j >= 0 && u >= 1) oben += namensschild(z, misch(r[0], r[2], 0.45), misch(r[1], r[3], 0.45), { ...T, text: N[j] }, klemm(o.schilder - j)); });
      P.forEach(([x, y], i) => { const u = o.bild && o.bild !== "karte" ? 1 : klemm(o.punkte - i); if (u > 0) s += z.kiste(x - 19 * u, y - 19 * u, 38 * u, 38 * u, i === B.knoten && !(o.bild === "karte" && o.ohne) ? INK : WEISS); });
      if (o.neu > 0) { const r = rand(P[B.knoten === 5 ? 6 : 0], [470, P[6]?.[1] ?? -235]), u = klemm(o.neu * 2); s += flusspfeil(z, [r[0], r[1], 440, r[1]], u, true, o.gruen) + (u >= 1 ? z.kiste(440, r[1] - 19, 38, 38) : ""); oben += namensschild(z, 380, r[1] + 6, { b: 130, h: 40, text: o.neuText }, klemm(o.neu * 2 - 1)); }
      if (o.text) { const [x, y] = P[B.knoten], u = klemm(o.hub); if (u > 0) oben += z.gruppe(z.zug("M0,0V-20", 3) + z.kiste(-62, -68, 124, 48, o.gruen && !(o.stark > 0) ? GRUEN : WEISS) + z.text(o.text, 0, -44, 110, 38), { x, y: y - 19 - 40 * (1 - weich(u)) }); }
      return s + oben;
    } },
  modellberg: { zweck: "Berg aus Säulen als kleines Modell, wird mit Fähnchen besteckt (fahnen 0 bis 12)", gruppe: "bild", b: 230, h: 214, griff: "vorn", an: [0, -60], werte: { fahnen: 0 },
    zeichne(z, o) {
      const H = [22, 40, 74, 128, 196, 150, 96, 52, 28], n = H.length, b = 190 / n; let s = ""; H.forEach((h, i) => { s += z.kiste(-95 + i * b, -14 - h, b, h, i === 4 ? z.RASTER : WEISS, z.I); });
      const F = [[4, 1], [3, 1], [5, 1], [2, 1], [6, 1], [4, 0.6], [1, 1], [7, 1], [3, 0.5], [5, 0.5], [4, 0.25], [0, 1]];
      F.forEach(([i, t], k) => { const u = klemm(o.fahnen - k); if (u > 0) { const x = -95 + (i + 0.5) * b, y = -14 - H[i] * t - 24 * (1 - weich(u)), r = k % 2 ? -1 : 1; s += z.zug(`M${r2(x)},${r2(y)}v-34`, z.I) + z.eck([[x, y - 34], [x + 20 * r, y - 27], [x, y - 19]], k === 0 && o.gruen ? GRUEN : INK, 2.5); } });
      return s + z.kiste(-115, -14, 230, 14, INK);
    } },
  saeule: { zweck: "Säule mit Wert, wächst (hoehe 0 bis 1); text steht unten am Sockel, zahl oben an der Säule", gruppe: "bild", b: 210, h: 440, griff: "fest", werte: { hoehe: 1 }, hoch: o => 52 + 388 * klemm(o.hoehe), auf: [0],
    zeichne(z, o) { const h = 388 * klemm(o.hoehe); return z.kiste(-70, -52 - h, 140, h, o.gruen ? GRUEN : WEISS) + (h > 60 ? z.zug(`M-54,${r2(-38 - h)}V-66`, z.I) : "") + (o.zahl ? z.text(o.zahl, 0, h > 70 ? -52 - h + 34 : -52 - h - 24, h > 70 ? 116 : 190, 34) : "") + z.kiste(-105, -52, 210, 52, INK) + z.text(o.text, 0, -26, 196, 38, { farbe: WEISS }); } },

  /* ---- Behälter mit Eigenleben --------------------------------------------- */
  tuerchenwand: { zweck: "Wand mit vierzehn Türchen, eines geht auf (offen 0 bis 1, welche: Nummer ab 0); dahinter hängt ein Etikett mit dem Text", gruppe: "moebel", b: 620, h: 300, griff: "fest", an: [44, -80], werte: { offen: 0 },
    zeichne(z, o) {
      const w = o.welche ?? 10; let s = z.kiste(-310, -300, 620, 300) + z.zug("M-310,-150H310", z.I);
      for (let i = 0; i < 14; i++) if (i !== w) { const x = -296 + (i % 7) * 85, y = i < 7 ? -286 : -138; s += z.kiste(x, y, 76, 126, WEISS, z.I) + z.text(String(i + 1), x + 38, y + 38, 50, 32) + z.ring(x + 64, y + 72, 4, INK, 0); }
      const x = -296 + (w % 7) * 85, y = w < 7 ? -286 : -138, u = weich(o.offen), c = cos(u * 112 * RAD) * 76, t = 20 * sin(u * 112 * RAD); s += z.kiste(x, y, 76, 126, INK, z.I);
      if (u > 0.1) s += z.zug(`M${x + 38},${y + 4}V${y + 26}`, 3, WEISS) + z.eck([[x + 8, y + 40], [x + 22, y + 24], [x + 54, y + 24], [x + 68, y + 40], [x + 68, y + 104], [x + 8, y + 104]], z.GRUEN, z.I) + z.zug(`M${x + 18},${y + 54}h40M${x + 18},${y + 70}h40M${x + 18},${y + 86}h26`, z.I);
      return s + z.eck([[x, y], [x + c, y - t], [x + c, y + 126 + t], [x, y + 126]], WEISS) + (u < 0.4 ? z.gruppe(z.text(String(w + 1), 38, 38, 50, 32), { x, y, sx: Math.max(c / 76, 0.05) }) : "");
    } },
  hausbrett: { zweck: "Haus, aus dem ein Regalbrett mit Gläsern auf den Gehweg fährt (fahrt 0 bis 1); text auf dem vorderen Glas", gruppe: "draussen", b: 420, h: 440, griff: "fest", an: [330, -160], werte: { fahrt: 0 }, breit: o => 420 + 380 * klemm(o.fahrt),
    zeichne(z, o) {
      const u = weich(o.fahrt), x = 186 + 300 * u, glas = (x, h, t) => z.kiste(x - 34, -132 - h, 68, h) + z.kiste(x - 30, -148 - h, 60, 18, INK) + z.zug(`M${x - 24},${-122 - h}v20`, z.I) + (t !== undefined ? z.kiste(x - 76, -132 - h * 0.76, 152, 60, z.GRUEN) + z.text(t, x, -132 - h * 0.76 + 30, 140, 50) : z.kiste(x - 22, -132 - h * 0.6, 44, 28, WEISS, z.I));
      const brett = z.kiste(x - 340, -132, 340, 16) + z.zug(`M${r2(x - 40)},-116L${r2(x - 90)},-84M${r2(x - 220)},-116L${r2(x - 170)},-84`, z.I) + (u > 0.75 ? glas(x - 262, 74) : "") + (u > 0.4 ? glas(x - 172, 84) : "") + (u > 0.12 ? glas(x - 66, 96, o.text) : "");
      return z.kiste(-120, -430, 40, 90, INK) + brett + z.eck([[-216, -300], [0, -440], [216, -300]]) + z.kiste(-196, -300, 392, 300) + z.kiste(-150, -254, 84, 84, INK) + z.zug("M-108,-254v84M-150,-212h84", z.I, WEISS) + z.kiste(-130, -118, 74, 118, INK) + z.kiste(172, -270, 24, 158, INK) + (u <= 0.12 ? "" : "");
    } },
  schlosstuer: { zweck: "Tür mit drei Schlössern (schilder: Wörter); eins, zwei, drei springen auf (0 bis 1), dann geht sie auf (offen)", gruppe: "moebel", b: 400, h: 440, griff: "fest", an: [120, -200], werte: { eins: 0, zwei: 0, drei: 0, offen: 0 },
    zeichne(z, o) {
      const t = o.schilder || ["", "", ""], u = weich(o.offen), c = cos(u * 74 * RAD), k = 34 * sin(u * 74 * RAD), X = x => -160 + (x + 160) * c; let s = z.kiste(-188, -440, 376, 440) + z.kiste(-160, -412, 320, 412, INK) + z.eck([[-160, -412], [X(160), -412 - k], [X(160), k * 0.7], [-160, 0]]);
      [o.eins, o.zwei, o.drei].forEach((v, i) => { const y = -330 + i * 122, a = klemm(v), zu = 1 - weich(a); s += z.gruppe((t[i] ? z.kiste(-128, -30, 214, 60, WEISS, z.I) + z.text(t[i], -21, 0, 202, 46) : "") + z.zug(`M108,-6V${r2(-26 - 16 * (1 - zu))}q0,-16 16,-16t16,16V${r2(zu > 0.5 ? -6 : -24)}`, z.A + 2) + z.kiste(100, -8, 48, 40, i === 2 && o.gruen && a >= 1 ? GRUEN : INK) + z.zug("M124,6v12", z.A, i === 2 && o.gruen && a >= 1 ? INK : WEISS), { x: -160 + 160 * c, y: y - k * 0.5, sx: c }); });
      return s;
    } },
  steinstuhl: { zweck: "Stuhl aus Stein von der Seite, Lehne links", gruppe: "moebel", b: 150, h: 200, griff: "fest", auf: [-92], sitz: [8, -92], werte: {},
    zeichne: (z, o) => z.eck([[-72, 0], [-75, -120], [-68, -196], [-34, -200], [-28, -98], [66, -92], [72, -40], [68, 0]], z.GRUEN) + z.zug("M-28,-98L-36,-60L-32,0M-60,-150l12,-16M-56,-96l8,24l-8,18M-6,-70l22,8M34,-30l16,-10M6,-26l10,14", z.I) },
  schaltschrank: { zweck: "sehr aufgeräumter Schaltschrank; an: die Lichter blinken der Reihe nach", gruppe: "geraete", b: 260, h: 440, griff: "fest", werte: { an: 1 },
    zeichne(z, o) {
      let s = z.kiste(-130, -430, 260, 418, INK) + z.kiste(-120, -12, 36, 12, INK) + z.kiste(84, -12, 36, 12, INK) + z.kiste(-112, -412, 224, 382); const f = Math.floor((o.f || 0) / 8);
      for (let r = 0; r < 5; r++) { const y = -398 + r * 72; s += z.kiste(-100, y, 200, 58, r === 4 ? WEISS : INK, z.I); if (r === 4) for (let i = 0; i < 6; i++) s += z.zug(`M${-84 + i * 32},${y}v58`, z.I); else for (let i = 0; i < 8; i++) { const an = o.an > 0.5 && (f + i + r * 3) % 8 < 3; s += z.kiste(-88 + i * 22, y + 12, 12, 12, r === 0 && i === 0 && o.gruen ? GRUEN : an ? WEISS : INK, 2.5) + z.zug(`M${-82 + i * 22},${y + 34}v14`, 3, WEISS); } }
      return s;
    } },
  kuehlschrank: { zweck: "Kühlschrank mit Zetteln unter Magneten; zettel: so viele hängen (bis 9), der letzte trägt den Text", gruppe: "moebel", b: 230, h: 430, griff: "fest", an: [40, -230], auf: [-430], werte: { zettel: 9, offen: 0 },
    zeichne(z, o) {
      const P = [[-62, -388, -4], [4, -396, 5], [62, -384, -3], [-58, -262, 6], [66, -250, 4], [-64, -176, -5], [62, -164, 3], [-10, -130, -4], [2, -262, -3]]; let s = z.kiste(-115, -418, 230, 406) + z.kiste(-98, -12, 30, 12, INK) + z.kiste(68, -12, 30, 12, INK) + z.zug("M-115,-300H115") + z.kiste(-104, -350, 9, 36, INK, 0) + z.kiste(-104, -284, 9, 70, INK, 0);
      for (let i = 0; i < Math.round(klemm(o.zettel, 0, 9)); i++) { const [x, y, d] = P[i], gross = i === 8, b = gross ? 84 : 48, h = gross ? 84 : 50; s += z.gruppe(z.kiste(-b / 2, 0, b, h, gross && o.gruen ? GRUEN : WEISS, z.I) + (gross && o.text ? z.text(o.text, 0, 48, 74, 60) : z.zug(`M${-b / 2 + 9},20h${b - 20}M${-b / 2 + 9},32h${b - 26}`, 3)) + z.kiste(-6, -5, 12, 12, INK, 0), { x, y, dreh: d }); }
      return s;
    } },

  /* ---- Papier mit Eigenschaften ---------------------------------------------- */
  messbogen: { zweck: "Messbogen mit vier Feldern (felder: Wörter), voll füllt sie; nass 0 bis 1: er tropft", gruppe: "papier", b: 130, h: 168, griff: "vorn", duenn: true, schrift: [0, -80, 110, 120], werte: { voll: 4, nass: 0 },
    zeichne(z, o) {
      const f = o.felder || ["", "", "", ""], n = klemm(o.nass); let s = z.eck([[-65, -168], [65, -168], [65, n > 0 ? -6 : 0], [30, 0], [-20, n > 0 ? -5 : 0], [-65, 0]], WEISS);
      if (o.hinten) return s + z.text(o.rueck, 0, -84, 112, 90);
      s += o.text ? z.text(o.text, 0, -148, 114, 26) + z.zug("M-65,-130H65", z.I) : z.zug("M-52,-148H20", z.A + 2) + z.zug("M-65,-130H65", z.I);
      f.forEach((w, i) => { const y = -126 + i * 31; s += w ? z.text(w, -4, y + 13, 104, 23, { links: false }) : z.kiste(-54, y + 4, 34, 18, o.voll > i ? INK : WEISS, z.I) + welle(z, -8, y + 17, 56, klemm(o.voll - i)); });
      if (n > 0) for (let i = 0; i < 3; i++) { const t = ((o.f || 0) / 24 + i / 3) % 1; s += z.form(`M0,0C-7,10 -6,17 0,17S7,10 0,0Z`.replace(/M0,0/, `M0,0`), INK, 0) && z.gruppe(z.form("M0,-12C-7,0 -6,6 0,6S7,0 0,-12Z", WEISS, z.I), { x: [-42, 6, 48][i], y: 14 + 74 * t * t }); }
      return s;
    } },
  kurvenblatt: { zweck: "Blatt mit Kurve, sie zeichnet sich (lang 0 bis 1). form: flach, spitze (schießt oben aus dem Papier), stufen oder staebe; frage 0 bis 1 setzt ein Fragezeichen", gruppe: "papier", b: 210, h: 150, griff: "vorn", duenn: true, schrift: [70, -110, 50, 60], werte: { lang: 1, frage: 0 },
    zeichne(z, o) {
      const u = klemm(o.lang), art = o.form || "flach"; let s = z.kiste(-105, -150, 210, 150) + z.zug("M-86,-128V-22H88", z.I);
      if (art === "staebe") { for (let i = 0; i < 13; i++) if (u * 13 > i) { const h = 26 + 46 * Math.abs(sin(i * 1.3 + 0.6)) * (1 - i * 0.03); s += z.kiste(-78 + i * 12.4, -24 - h, 7, h, INK, 0); } }
      else if (art === "stufen") { const p = [70, 70, 48, 48, 70, 26, 26]; let d = `M-80,${-24 - p[0]}`; p.forEach((h, i) => { if (u * 7 > i) d += `V${-24 - h}H${-80 + 23 * (i + 1)}`; }); s += z.zug(d, z.A + 2); }
      else { const P = art === "spitze" ? [[-80, -44], [-52, -50], [-28, -42], [-8, -48], [14, -250], [36, -46], [60, -52], [84, -44]] : [[-80, -44], [-52, -52], [-28, -42], [-4, -50], [20, -43], [44, -52], [66, -45], [84, -48]], t = u * (P.length - 1); let d = `M${P[0]}`; for (let i = 1; i < P.length; i++) { const v = klemm(t - i + 1); if (v > 0) d += `L${r2(misch(P[i - 1][0], P[i][0], v))},${r2(misch(P[i - 1][1], P[i][1], v))}`; } s += z.zug(d, z.A + 1, INK); }
      return s + (o.text ? z.text(o.text, -28, -136, 140, 24) : "") + (o.frage > 0.5 ? z.gruppe(z.text("?", 0, 0, 60, 76), { x: 62, y: -96 }) + (o.gruen ? z.zug("M44,-58h38", z.A + 4, GRUEN) : "") : "");
    } },
  listenblatt: { zweck: "Liste in jedem Format (breite, hoehe); schreibweise: punkte, striche, alter oder jahr schreibt die Angaben verschieden; voll 0 bis 1", gruppe: "papier", b: 200, h: 260, griff: "vorn", duenn: true, breit: o => o.breite || 200, hoch: o => o.hoehe || 260, werte: { voll: 1 },
    zeichne(z, o) {
      const B = o.breite || 200, H = o.hoehe || 260, kopf = o.text ? 48 : 20, n = Math.floor((H - kopf - 12) / 40), M = { punkte: ["03.05.", "17.06.", "28.06.", "09.07.", "11.08."], striche: ["3/5", "17/6", "28/6", "9/7", "11/8"], alter: ["12 J.", "15 J.", "13 J.", "14 J.", "12 J."], jahr: ["2014", "2011", "2013", "2012", "2014"] }[o.schreibweise]; let s = z.kiste(-B / 2, -H, B, H) + (o.text ? z.kiste(-B / 2, -H, B, 40, INK) + z.text(o.text, 0, -H + 20, B - 16, 28, { farbe: WEISS }) : "");
      for (let i = 0; i < n; i++) { const y = -H + kopf + 20 + i * 40; if (o.voll * n > i) s += M ? z.text(M[i % 5], B / 2 - 62, y, 96, 26) + (B > 150 ? z.zug(`M${-B / 2 + 14},${y + 4}h${B - 150}`, z.I) : "") : z.kiste(-B / 2 + 14, y - 9, 18, 18, i === 0 && o.gruen ? GRUEN : WEISS, z.I) + z.zug(`M${-B / 2 + 44},${y}h${r2((B - 62) * (i % 3 ? 1 : 0.72))}`, z.I); }
      return s;
    } },
  lochblatt: { zweck: "großes Blatt mit einem Loch in der Mitte, man sieht hindurch (vorn: true davorstellen); zusatz: Zeile darunter, neu 0 bis 1", gruppe: "papier", b: 420, h: 560, griff: "fest", an: [-180, -120], werte: { neu: 0 },
    zeichne(z, o) {
      const L = [[-96, -400], [-60, -436], [10, -424], [70, -440], [104, -392], [92, -330], [110, -280], [60, -238], [0, -252], [-64, -236], [-104, -286], [-88, -340]];
      return z.form("M-210,-560H210V0H-210Z M" + L.map(e => e.join(",")).reverse().join("L").replace(/^/, "") + "Z") + z.text(o.text, 0, -508, 370, 54) + z.zug("M-180,-470H180", z.I) + z.zeilen(-180, -200, 360, o.zusatz ? 2 : 4, 34) + z.zug("M-180,-420H-124M-180,-386H-122M-180,-352H-116M130,-420H180M130,-386H180M136,-352H180", z.I) + (o.zusatz && o.neu > 0 ? z.kiste(-184, -118, 368 * weich(o.neu), 66, z.GRUEN) + (o.neu > 0.8 ? z.text(o.zusatz, 0, -85, 340, 48) : "") : "");
    } },
  wandkalender: { zweck: "großer Wandkalender am Haken; zurueck: so viele Blätter fliegen nach oben zurück, eintraege: bis vier Wörter (voll füllt sie), sonst Tage; kreis 0 bis 1 umrandet einen Tag, tag: welchen (Zahl)", gruppe: "schilder", b: 280, h: 330, griff: "fest", duenn: true, an: [0, -326], schrift: [40, -130, 40, 40], werte: { zurueck: 0, voll: 0, kreis: 0 },
    zeichne(z, o) {
      const t = o.eintraege, u = o.zurueck % 1, stand = Math.floor(o.zurueck), M = o.monate, titel = M ? M[Math.min(stand, M.length - 1)] : o.text; let s = z.zug("M0,-352L-60,-318M0,-352L60,-318", 3) + z.ring(0, -353, 6, INK, 0) + z.kiste(-140, -318, 280, 318) + z.kiste(-140, -318, 280, 62, INK) + z.text(titel, 0, -286, 256, 44, { farbe: WEISS });
      if (t) t.forEach((w, i) => { const h = 244 / t.length, y = -250 + h * i; s += (i ? z.zug(`M-126,${r2(y)}H126`, z.I) : "") + (o.voll > i ? z.text(w, 0, y + h / 2, 246, Math.min(h - 12, 50)) : ""); });
      else for (let i = 0; i < 28; i++) { const x = -120 + (i % 7) * 34.5, y = -238 + Math.floor(i / 7) * 56, da = (o.tag ?? 17) === i + 1; s += z.kiste(x, y, 30, 44, da && o.gruen ? GRUEN : WEISS, 2.5); if (da && o.kreis > 0) { const k = klemm(o.kreis), n = Math.ceil(16 * k); let d = ""; for (let j = 0; j <= n; j++) { const a = (-90 + 372 * Math.min(j / 16, k)) * RAD; d += `${j ? "L" : "M"}${r2(x + 15 + (27 + j * 0.3) * cos(a))},${r2(y + 22 + 32 * sin(a))}`; } s += z.zug(d, z.A + 4); } }
      if (u > 0) { const v = 1 - u; s += z.eck([[-140, -318], [140, -318], [140 + 24 * sin(v * Math.PI), -318 + 318 * cos(v * Math.PI)], [-140 + 24 * sin(v * Math.PI), -318 + 318 * cos(v * Math.PI)]], v > 0.5 ? WEISS : z.RASTER); }
      return s;
    } },
  aufgabenplan: { zweck: "Aufgabenplan an der Wand; zeilen: [Aufgabe, wer]; ersetzt: Nummer der Zeile, in der danach dann steht (neu 0 bis 1)", gruppe: "schilder", b: 560, h: 330, griff: "fest", an: [120, -120], schrift: [140, -130, 240, 180], werte: { neu: 0 },
    zeichne(z, o) {
      const t = o.zeilen || [["", ""], ["", ""], ["", ""], ["", ""]], h = 258 / t.length; let s = z.kiste(-280, -330, 560, 330) + z.kiste(-280, -330, 560, 54, INK) + z.text(o.text, 0, -303, 520, 40, { farbe: WEISS }) + z.zug("M-10,-276V0", z.I);
      t.forEach(([a, b], i) => { const y = -272 + h * i, neu = o.ersetzt === i && o.neu > 0; s += (i ? z.zug(`M-280,${r2(y)}H280`, z.I) : "") + (neu ? z.kiste(-6, y + 4, 282 * weich(o.neu * 2), h - 8, z.GRUEN, 0) : "") + (a ? z.text(a, -145, y + h / 2, 250, Math.min(h - 14, 44)) : z.zug(`M-256,${r2(y + h / 2)}h190`, z.I)) + (neu ? (o.neu > 0.5 ? z.text(o.dann, 135, y + h / 2, 260, Math.min(h - 12, 44)) : "") : z.text(b, 135, y + h / 2, 260, Math.min(h - 14, 44))); });
      return s;
    } },
  suchzeile: { zweck: "große Suchzeile, Stichworte fallen hinein (worte: bis drei, voll); an: Schreibmarke", gruppe: "bild", b: 1000, h: 120, griff: "fest", an: [430, -60], schrift: [-60, -60, 800, 80], werte: { voll: 0 },
    zeichne(z, o) {
      const t = o.worte || []; let s = z.kiste(-500, -120, 1000, 120) + z.ring(436, -66, 24, WEISS, z.A + 4) + z.zug("M454,-46L474,-24", z.A + 9), x = -476;
      t.forEach((w, i) => { const u = klemm(o.voll - i), b = Math.min(w.length * 27 + 34, 300); if (u > 0) s += z.gruppe(z.kiste(0, -38, b, 76, i === t.length - 1 && o.gruen ? GRUEN : WEISS) + z.text(w, b / 2, 0, b - 22, 50), { x, y: -60 - 260 * (1 - weich(u)) }); if (u > 0.9) x += b + 16; else if (u > 0) x += 0; });
      return s + ((o.f || 0) % 30 < 16 && x < 380 ? z.zug(`M${x + 8},-94V-26`, z.A) : "");
    } },
  kloetze: { zweck: "Tafel mit Kriterien, vor jedem liegen Klötze für sein Gewicht (zeilen: [Wort, Zahl]); voll 0 bis 1 legt sie hin", gruppe: "schilder", b: 640, h: 340, griff: "fest", werte: { voll: 0 },
    zeichne(z, o) {
      const t = o.zeilen || [["", 4], ["", 3], ["", 2], ["", 1]], h = 320 / t.length, alle = t.reduce((a, b) => a + b[1], 0); let s = z.kiste(-320, -340, 640, 340) + z.zug("M-10,-326V-14", z.I), k = 0;
      t.forEach(([w, n], i) => { const y = -330 + h * i; s += (i ? z.zug(`M-306,${r2(y)}H306`, z.I) : "") + z.text(w, -165, y + h / 2, 284, Math.min(h - 20, 48)); for (let j = 0; j < n; j++) { const u = klemm(o.voll * alle - k++); if (u > 0) s += z.kiste(8 + j * 50, y + h / 2 - 22 - 30 * (1 - weich(u)), 42, 44, i === (o.gruenes ?? 0) && o.gruen ? GRUEN : INK); } });
      return s;
    } },
  datumsband: { zweck: "Band zwischen zwei Pfosten mit Datum in der Mitte, wird gespannt (auf 0 bis 1)", gruppe: "schnur", b: 900, h: 200, griff: "fest", an: [-420, -150], werte: { auf: 1 },
    zeichne(z, o) { const u = weich(o.auf), x = -424 + 848 * u, pf = x => z.kiste(x - 9, -176, 18, 176, INK) + z.kiste(x - 34, -12, 68, 12, INK); let d = ""; for (let i = 0; i < 17; i++) if (-400 + i * 50 + 24 < x) d += `M${-410 + i * 50},-132l18,-36h20l-18,36Z`; return pf(-430) + (u > 0.02 ? z.kiste(-424, -168, x + 424, 36) + z.flaeche(d, INK) : "") + (u > 0.9 ? pf(430) + z.kiste(-130, -186, 260, 72, z.GRUEN) + z.text(o.text, 0, -150, 240, 54) : ""); } },

  /* ---- für die Hand ------------------------------------------------------------ */
  heugabel: { zweck: "Heugabel, die Zinken oben", gruppe: "draussen", b: 96, h: 520, griff: "stiel", an: [0, -178], werte: {},
    zeichne: z => geraet(z, z.zug("M-40,-516V-462Q-40,-430 0,-430T40,-462V-516M0,-516V-430", z.A + 3)) },
  stock: { zweck: "Stock zum Ziehen einer Linie, Spitze unten", gruppe: "draussen", b: 30, h: 300, griff: "stiel", an: [6, -178], werte: {},
    zeichne: z => z.eck([[0, 0], [-8, -120], [-2, -196], [-6, -300], [8, -300], [11, -196], [6, -120]]) + z.eck([[9, -210], [30, -236], [32, -228], [10, -196]], WEISS, z.I) },
  faltblatt: { zweck: "Faltblatt mit drei Seiten, faltet sich auf", gruppe: "papier", b: 60, h: 130, griff: "vorn", duenn: true, breit: o => misch(60, 178, klemm(o.auf)), werte: { auf: 1 },
    zeichne(z, o) { const u = klemm(o.auf), b = misch(20, 59, u); let s = ""; for (const i of [2, 1, 0]) { const x = -b * 1.5 + i * b, l = i % 2 ? 10 : 0, r = i % 2 ? 0 : 10; s += z.eck([[x, -130 + l], [x + b, -130 + r], [x + b, -10 + r], [x, -10 + l]], i === 1 ? z.RASTER : WEISS) + (u > 0.6 && i !== 1 ? z.zeilen(x + 10, -96, b - 20, 4, 18) : ""); } return s; } },
  rolle: { zweck: "Papierrolle mit Band", gruppe: "papier", b: 210, h: 48, griff: "arm", an: [0, -24], werte: {},
    zeichne: (z, o) => z.form("M-92,-48H92C104,-48 104,0 92,0H-92C-104,0 -104,-48 -92,-48Z") + z.oval(-92, -24, 11, 24) + z.zug("M-92,-34C-86,-34 -86,-14 -92,-14", 3) + z.kiste(-16, -48, 26, 48, z.GRUEN) },
  rassel: { zweck: "Rassel für ein kleines Kind", gruppe: "geraete", b: 68, h: 150, griff: "stiel", an: [0, -26], werte: {},
    zeichne: (z, o) => z.kiste(-6, -84, 12, 70) + z.ring(0, -14, 13, WEISS) + z.eck([[-34, -132], [-18, -150], [18, -150], [34, -132], [34, -100], [18, -82], [-18, -82], [-34, -100]], z.GRUEN) + z.zug("M-34,-116H34", z.A + 4) + z.ring(-10, -134, 4, INK, 0) + z.ring(12, -98, 4, INK, 0) },
  kaffeekanne: { zweck: "Kaffeekanne mit Deckel, dampft", gruppe: "essen", b: 170, h: 176, griff: "vorn", an: [66, -80], werte: { dampf: 0 },
    zeichne(z, o) { let d = ""; if (o.dampf > 0.1) for (const i of [0, 1]) { const y = -186 - ((o.f || 0) * 1.2 + i * 14) % 22; d += `M${-78 + i * 16},${r2(y + 40)}q9,-10 0,-20t0,-20`; } return (d ? z.zug(d, z.I) : "") + z.zug("M40,-128H78V-46H46", z.A + 9) + z.zug("M40,-128H78V-46H46", 4, WEISS) + z.eck([[-44, -92], [-86, -138], [-68, -142], [-38, -120]]) + z.eck([[-38, -142], [38, -142], [54, 0], [-54, 0]]) + z.zug("M-51,-24H51", z.I) + z.eck([[-42, -142], [-30, -160], [30, -160], [42, -142]], INK) + z.kiste(-9, -174, 18, 14, z.GRUEN); } },
  wasserglas: { zweck: "Glas mit Wasser, trüb oder klar (trueb 1 bis 0)", gruppe: "essen", b: 90, h: 130, griff: "stiel", an: [0, -60], werte: { trueb: 1 },
    zeichne(z, o) { const u = klemm(o.trueb); let s = z.eck([[-44, -130], [44, -130], [36, 0], [-36, 0]]) + z.eck([[-41, -96], [41, -96], [35, -6], [-35, -6]], u > 0.66 ? z.RASTER : WEISS, z.I); for (let i = 0; i < 14; i++) if (i < 14 * u) s += z.kiste(-30 + 50 * zufall(i * 7 + 2), -86 + (68 * zufall(i * 13 + 5) + (1 - u) * 60) % 70, 6, 6, INK, 0); return s + z.zug("M-30,-118L-27,-70", z.I); } },
  messstab: { zweck: "Messstab im Boden; schnee 0 bis 1 steigt, bis nur die Spitze herausschaut", gruppe: "draussen", b: 300, h: 320, griff: "fest", an: [0, -240], werte: { schnee: 0 },
    zeichne(z, o) { const h = 262 * klemm(o.schnee); let d = ""; for (let i = 0; i < 8; i++) d += i % 2 ? "" : z.kiste(-13, -300 + i * 36, 26, 36, INK, 0); return z.kiste(-13, -300, 26, 300) + d + z.eck([[-13, -300], [0, -322], [13, -300]], z.GRUEN) + (h > 2 ? z.form(`M-250,0C-190,-6 -170,${r2(-h * 0.7)} -110,${r2(-h * 0.86)}S-20,${r2(-h * 1.05)} 40,${r2(-h)}S180,${r2(-h * 0.5)} 260,0Z`) : ""); } },
  wetterhahn: { zweck: "Wetterhahn auf einem Podest, dreht sich nach dem Wind (dreh: Grad); text auf dem Schild am Mast", gruppe: "draussen", b: 230, h: 330, griff: "fest", an: [0, -170], werte: { dreh: 0, schild: 1 },
    zeichne(z, o) {
      const c = cos(o.dreh * RAD), sx = Math.abs(c) < 0.08 ? 0.08 : c, hahn = z.form("M-70,-10C-96,-40 -92,-78 -66,-86C-70,-66 -56,-50 -36,-48C-14,-46 8,-54 16,-74C12,-88 22,-100 36,-98L42,-110L48,-98L56,-108L58,-94C64,-90 66,-84 66,-78L84,-72L64,-68C62,-30 34,-4 0,-4C-26,-2 -50,-4 -70,-10Z", INK) + z.ring(50, -84, 4, WEISS, 0) + z.zug("M-78,-66C-66,-40 -44,-30 -26,-30", 3, WEISS) + z.eck([[56, -66], [70, -62], [60, -46]], z.GRUEN, z.I);
      return z.kiste(-6, -230, 12, 190, INK) + z.zug("M-62,-200H62", z.A + 2) + z.zug("M-62,-208v16M62,-208v16", z.A) + z.gruppe(hahn, { x: 0, y: -222, sx }) + z.kiste(-90, -44, 180, 44) + z.kiste(-100, -52, 200, 14) + (o.text && o.schild > 0 ? z.gruppe(z.zug("M-60,0V16M60,0V16", 3) + z.kiste(-92, 16, 184, 60) + z.text(o.text, 0, 46, 170, 46), { x: 0, y: -192, dreh: r2(8 * (1 - klemm(o.schild)) * 3) }) : "");
    } }
});
}
