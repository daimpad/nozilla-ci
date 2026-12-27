/* Requisiten der Gruppe B1: alte Technik, Messen, Fahren, Tisch von oben, Werkzeug und Draußen. Aufbau: requisit.js, Liste: KATALOG-REQUISITEN.md */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), misch = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180, weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };
/* Rohr, Griff, Bügel: eine dicke Linie mit Umriss, die mit dem Ding wächst */
const rohr = (z, d, w, farbe = WEISS) => z.zug(d, w * z.k) + (farbe === INK ? "" : z.zug(d, Math.max(w * z.k - 2 * z.A, 1), farbe));
const reifen = (z, x, r, weg) => z.ring(x, -r, r, INK) + z.ring(x, -r, r * 0.44, WEISS, 0) + z.gruppe(z.zug(`M0,${-r * 0.4}V${r * 0.4}M${-r * 0.4},0H${r * 0.4}`), { x, y: -r, dreh: weg / r * 57 });
/* Erhobene Hand am Unterarm der Länge H, Handfläche nach vorn */
const meldehand = (z, H, dreh, x, y) => z.gruppe(z.form(`M-15,30V${-H + 34}Q-24,${-H + 24} -24,${-H + 8}L-22,${-H - 16}Q-17,${-H - 24} -12,${-H - 14}L-11,${-H + 2}L-9,${-H - 28}Q-4,${-H - 36} 1,${-H - 28}L2,${-H}L6,${-H - 24}Q11,${-H - 31} 16,${-H - 22}L15,${-H + 6}Q15,${-H + 22} 14,${-H + 34}V30Z`), { x, y, dreh });
/* Strichliste im Feld ab links oben: jeder fünfte Strich quer */
const striche = (z, n, x, y, b, h, w) => { let d = ""; const reihen = Math.max(1, Math.ceil(n / 10)), hz = h / Math.max(reihen, 2), a = b / 11; for (let i = 0; i < n; i++) { const r = Math.floor(i / 10), j = i % 10, g = j < 5 ? 0 : a * 5.6, q = j % 5, X = x + g + a * (q + 0.5), Y = y + r * hz; d += q < 4 ? `M${X},${Y + hz * 0.12}V${Y + hz * 0.84}` : `M${x + g},${Y + hz * 0.76}L${x + g + a * 4.2},${Y + hz * 0.2}`; } return d ? z.zug(d, w ?? z.A) : ""; };

Object.assign(REQUISIT, {
  /* ---- Alte Technik ---------------------------------------------------- */
  altrechner: { zweck: "alter Rechner mit Röhrenbildschirm, an oder aus, auf Wunsch mit Spinnwebe", gruppe: "geraete", b: 190, h: 200, griff: "vorn", auf: [-200, -56, 56], schrift: [0, -128, 112, 74], werte: { an: 0, spinnwebe: 0 },
    zeichne(z, o) {
      const an = o.an > 0.5, w = klemm(o.spinnwebe), F = an ? INK : WEISS; let s = z.eck([[-52, -200], [52, -200], [76, -186], [-76, -186]], INK) + z.kiste(-36, -66, 72, 16, INK) + z.kiste(-84, -186, 168, 124);
      s += z.form("M-66,-172Q0,-179 66,-172Q72,-128 66,-84Q0,-77 -66,-84Q-72,-128 -66,-172Z", an ? (o.gruen ? GRUEN : WEISS) : INK) + (an ? z.text(o.text, 0, -128, 118, 72) || z.zeilen(-48, -156, 92, 4, 18) : w < 0.05 ? z.zug("M-50,-158Q-30,-163 -8,-163M-52,-150V-140", z.A, WEISS) : "");
      s += z.kiste(-95, -50, 190, 50) + z.kiste(18, -34, 62, 9, INK, 0) + z.kiste(-80, -36, 14, 14, INK, 0) + z.zug("M-52,-38V-12M-40,-38V-12M-28,-38V-12M18,-14H60");
      if (!an && o.text) s += z.kiste(-60, -150, 120, 44, WEISS, 0) + z.text(o.text, 0, -128, 112, 36);
      if (w > 0.05) {
        /* Netz in der Ecke des Bildschirms, dazu ein Faden mit Spinne */
        const P = [68, -174], st = [[-74, 6], [-62, 34], [-36, 60], [-4, 80]], ring = u => "M" + st.map(([x, y], i) => (i ? `Q${P[0] + (st[i - 1][0] + x) / 2 * u * 0.84},${P[1] + (st[i - 1][1] + y) / 2 * u * 0.84} ` : "") + `${P[0] + x * u},${P[1] + y * u}`).join("");
        s += z.zug(st.map(([x, y]) => `M${P[0]},${P[1]}l${x * w},${y * w}`).join("") + (w > 0.4 ? ring(0.42 * w) : "") + (w > 0.7 ? ring(0.7 * w) + ring(0.94 * w) : ""), 3, F);
        const y = -186 + 96 * w + 3 * Math.sin((o.f || 0) / 11); s += z.zug(`M-90,-186V${y}`, 3) + z.zug(`M-90,${y}l-11,-7M-90,${y + 4}l-12,0M-90,${y + 8}l-11,7M-90,${y}l11,-7M-90,${y + 4}l12,0M-90,${y + 8}l11,7`, 3) + z.ring(-90, y + 4, 6.5, INK, 0);
      }
      return s;
    } },
  telefon: { zweck: "Tastentelefon mit Hörer; ab: Hörer abgenommen, laut: es klingelt sichtbar", gruppe: "geraete", b: 156, h: 108, griff: "vorn", an: [0, -92], auf: [-108], werte: { ab: 0, laut: 0 },
    zeichne(z, o) {
      let t = ""; for (let i = 0; i < 9; i++) t += z.kiste(-6 + (i % 3) * 21, -60 + Math.floor(i / 3) * 17, 14, 10, INK, 0);
      const laut = klemm(o.laut), puls = 0.5 + 0.5 * Math.sin((o.f || 0) * 0.9);
      return z.eck([[-58, -78], [58, -78], [76, 0], [-76, 0]]) + z.kiste(-52, -60, 34, 26, WEISS, z.I) + z.zug("M-50,-18H-20") + t + z.kiste(-50, -88, 18, 14, INK) + z.kiste(32, -88, 18, 14, INK) +
        (o.ab > 0.5 ? "" : z.eck([[-78, -108], [78, -108], [78, -76], [44, -76], [44, -90], [-44, -90], [-44, -76], [-78, -76]], INK) + z.zug("M-62,-99H62", z.I, WEISS)) +
        (laut > 0.05 ? z.zug([-1, 1].map(v => [0, 1].map(i => `M${v * (92 + i * 16 + 5 * puls)},${-112 - i * 7}Q${v * (104 + i * 18 + 5 * puls)},-90 ${v * (92 + i * 16 + 5 * puls)},${-68 + i * 7}`).join("")).join(""), z.A) : "");
    } },
  hoerer: { zweck: "Telefonhörer mit Kabel, Muscheln links", gruppe: "geraete", b: 46, h: 136, griff: "stiel", an: [8, -68], werte: {},
    zeichne(z, o) { let d = "M8,0"; for (let i = 0; i < 7; i++) d += `q${i % 2 ? -13 : 13},4 0,10`; return (o.kabel === false ? "" : z.zug(d, z.I)) + z.eck([[-23, -136], [20, -136], [20, 0], [-23, 0], [-23, -32], [-4, -32], [-4, -104], [-23, -104]], INK) + z.zug("M10,-122V-14", z.I, WEISS); } },

  /* ---- Papier und Messen ----------------------------------------------- */
  klemmbrett: { zweck: "Klemmbrett; haken: so viele Zeilen sind abgehakt, striche: Strichliste, zeilen: Wörter", gruppe: "papier", b: 108, h: 146, griff: "vorn", duenn: true, schrift: [0, -62, 82, 88], werte: { haken: 0, striche: 0 },
    zeichne(z, o) {
      const kopf = o.text ? 24 : 0, y0 = -118 + kopf, l = Array.isArray(o.zeilen) ? o.zeilen : null, n = l ? l.length : 4, h = (106 - kopf) / n; let s = z.kiste(-54, -138, 108, 138, INK) + z.kiste(-45, -124, 90, 114, WEISS, 0) + z.kiste(-22, -146, 44, 20) + z.text(o.text, 0, -110, 82, 26);
      if (o.leer) return s;
      if (o.striche >= 1) return s + striche(z, Math.floor(o.striche + 0.001), -38, y0 + 6, 76, 100 - kopf);
      for (let i = 0; i < n; i++) { const y = y0 + h * (i + 0.5), g = Math.min(h * 0.3, 7), voll = o.haken >= i + 1; s += z.kiste(-38, y - g, 2 * g, 2 * g, voll && o.gruen ? GRUEN : WEISS, z.I) + (voll ? z.haken(-38 + g, y, g * 0.8, z.A, INK) : "") + (l ? z.text(l[i], 7, y, 66, h - 4) : z.zug(`M${-18},${y}H${i % 2 ? 24 : 36}`)); }
      return s;
    } },
  schere: { zweck: "Schere, geht auf und zu; aus der Nähe zeigt die Spitze nach links, bei einer Figur nach oben (quer: true nach links)", gruppe: "geraete", b: 156, h: 74, griff: "stiel", an: [50, -30], werte: { auf: 0 },
    zeichne(z, o) {
      const a = 3 + 20 * klemm(o.auf), halb = v => z.gruppe(rohr(z, "M4,0L30,9", 11, INK) + z.oval(52, 17, 25, 16, z.GRUEN) + z.oval(52, 17, 14, 7, PAPIER, z.I) + z.eck([[12, -7], [12, 8], [-80, 6]]), { x: 0, y: -37, dreh: v * a, sy: v });
      const s = halb(-1) + halb(1) + z.ring(0, -37, 5, INK, 0);
      return z.nah || o.quer ? s : z.gruppe(z.gruppe(s, { x: -50, y: 30 }), { x: 50, y: -30, dreh: 90 });   // eine Figur hält sie mit der Spitze nach oben
    } },
  taschenrechner: { zweck: "Taschenrechner, das Ergebnis steht im Feld", gruppe: "geraete", b: 80, h: 118, griff: "stiel", an: [0, -22], werte: {},
    zeichne(z, o) { let t = ""; for (let i = 0; i < 12; i++) t += z.kiste(-30 + (i % 4) * 16, -66 + Math.floor(i / 4) * 19, 11, 12, i === 11 && o.gruen ? GRUEN : WEISS, 0); return z.kiste(-40, -118, 80, 118, INK) + z.kiste(-31, -108, 62, 30, WEISS, 0) + z.text(o.text, 0, -93, 58, 26) + t; } },
  stoppuhr: { zweck: "Stoppuhr mit Knopf; zeit: Umdrehungen des Zeigers, druck: der Knopf ist unten", gruppe: "geraete", b: 108, h: 142, griff: "stiel", an: [0, 3], knopf: [0, -140], werte: { zeit: 0, druck: 0 },
    zeichne(z, o) {
      let d = ""; for (let i = 0; i < 12; i++) { const a = i * 30 * RAD, r = i % 3 ? 36 : 31; d += `M${r * Math.sin(a)},${-54 - r * Math.cos(a)}L${42 * Math.sin(a)},${-54 - 42 * Math.cos(a)}`; }
      const w = (o.zeit % 1) * 360 * RAD, k = 7 * klemm(o.druck);
      return z.kiste(-6, -126, 12, 24, INK, 0) + z.kiste(-15, -142 + k, 30, 16, INK) + z.gruppe(z.kiste(-7, -66, 14, 14, INK), { x: 0, y: -54, dreh: 42 }) + z.ring(0, -54, 54, INK) + z.ring(0, -54, 45, z.GRUEN, 0) + z.zug(d) + z.zug(`M${-10 * Math.sin(w)},${-54 + 10 * Math.cos(w)}L${34 * Math.sin(w)},${-54 - 34 * Math.cos(w)}`, z.A + 1) + z.ring(0, -54, 5, INK, 0);
    } },
  lineal: { zweck: "Lineal mit Strichen", gruppe: "geraete", b: 330, h: 44, griff: "stiel", an: [-146, -14], werte: {},
    zeichne(z, o) { let d = ""; for (let i = 1; i < 32; i++) d += `M${-165 + i * 330 / 32},-44v${i % 4 ? 9 : 17}`; return z.kiste(-165, -44, 330, 44, z.GRUEN) + z.zug(d, 3) + (o.text ? z.text(o.text, 20, -13, 250, 24) : z.ring(146, -13, 5, PAPIER, z.I)); } },
  kreide: { zweck: "Stück Kreide zum Schreiben und Ziehen", gruppe: "geraete", b: 92, h: 20, griff: "stiel", an: [26, -10], stift: true, werte: {}, zeichne: z => z.eck([[-46, -3], [-40, -20], [46, -20], [46, 0], [-43, 0]]) + z.zug("M36,-20V0") },
  handbuch: { zweck: "sehr dickes Handbuch, zu oder aufgeschlagen", gruppe: "papier", b: 126, h: 156, griff: "vorn", auf: [-156, -50, 50], werte: { offen: 0 },
    zeichne(z, o) {
      if (o.offen > 0.5) { let d = ""; for (let i = 1; i < 5; i++) d += `M${-126 + i * 2},${-i * 6}Q-56,${-22 - i * 6} 0,${-4 - i * 5}Q56,${-22 - i * 6} ${126 - i * 2},${-i * 6}`; return z.kiste(-132, -128, 264, 128, INK) + z.form("M-124,-140Q-56,-160 0,-138Q56,-160 124,-140V-2Q56,-20 0,-2Q-56,-20 -124,-2Z") + z.zug(d, 2.5) + z.zug("M0,-138V-2", z.A) + z.zeilen(-106, -122, 84, 5, 18) + z.zeilen(22, -122, 84, 5, 18); }
      let d = ""; for (let i = 1; i < 6; i++) d += `M${32 + i * 4.2},-148V-8`; const t = o.hinten ? "" : o.text, quer = t && String(t).length > 5;
      return z.kiste(28, -156, 35, 156, INK) + z.kiste(30, -150, 26, 144) + z.zug(d, 2.5) + z.kiste(-63, -156, 95, 156, INK) + (t ? (quer ? z.kiste(-42, -144, 54, 132, z.GRUEN, 0) + z.text(t, -15, -78, 126, 48, { dreh: -90 }) : z.kiste(-52, -132, 74, 48, z.GRUEN, 0) + z.text(t, -15, -108, 68, 42)) : z.kiste(-48, -130, 66, 40, WEISS, 0) + z.zug("M-36,-116H6M-36,-104H-6"));
    } },
  waage: { zweck: "Waage mit zwei Schalen; links und rechts: Wort auf der Karte, klein: links oder rechts; neigung -1 bis 1, positiv sinkt rechts", gruppe: "geraete", b: 460, h: 330, griff: "fest", an: [0, -300], werte: { neigung: 0 },
    zeichne(z, o) {
      const w = 13 * klemm(o.neigung, -1, 1) * RAD, L = 156, seite = (v, t) => {
        const x = v * L * Math.cos(w), y = -300 + v * L * Math.sin(w), kl = o.klein === (v < 0 ? "links" : "rechts"), b = kl ? 96 : 138, h = kl ? 58 : 86, Y = y + 182;
        return z.zug(`M${x},${y}L${x - 70},${Y}M${x},${y}L${x + 70},${Y}`) + (t ? z.kiste(x - b / 2, Y - h - 2, b, h, o.gruen && kl ? GRUEN : WEISS) + z.text(t, x, Y - h / 2 - 2, b - 14, h - 14) : "") + z.eck([[x - 82, Y - 2], [x + 82, Y - 2], [x + 56, Y + 20], [x - 56, Y + 20]], INK);
      };
      return z.kiste(-76, -16, 152, 16, INK) + z.kiste(-11, -304, 22, 290, INK) + z.gruppe(z.eck([[-L - 8, -5], [0, -11], [L + 8, -5], [L + 8, 5], [0, 11], [-L - 8, 5]], INK), { x: 0, y: -300, dreh: w / RAD }) + seite(-1, o.links) + seite(1, o.rechts) + z.ring(0, -300, 13);
    } },

  /* ---- Fahren, laufen lassen ------------------------------------------- */
  umzugswagen: { zweck: "Umzugswagen, fährt nach rechts; offen: das Tor an der Seite rollt hoch, voll: Kisten darin (0 bis 6)", gruppe: "draussen", b: 580, h: 272, griff: "fest", in: [-54, 260], werte: { offen: 0, voll: 0 }, faehrt: true,
    zeichne(z, o) {
      const u = klemm(o.offen), w = o.weg || 0, H = 184, y0 = -240; let k = "";
      for (let i = 0; i < Math.round(klemm(o.voll, 0, 6)); i++) k += z.kiste(-238 + (i % 3) * 84 + (i > 2 ? 14 : 0), -56 - 66 * (Math.floor(i / 3) + 1), 78, 62) + z.kiste(-208 + (i % 3) * 84 + (i > 2 ? 14 : 0), -56 - 66 * (Math.floor(i / 3) + 1), 18, 20, WEISS, z.I);
      const tor = H * (1 - u); let d = ""; for (let y = y0 + 30; y < y0 + tor - 8; y += 30) d += `M-246,${y}H86`;
      const hint = z.kiste(-290, -272, 400, 232) + (u > 0.01 ? z.kiste(-250, y0, 340, H, INK) + k : "");
      const front = z.form("M110,-198H196L252,-120L286,-108V-40H110Z") + z.form("M128,-182H186L228,-122H128Z", INK, 0) + z.zug("M122,-98H146") + z.kiste(272, -92, 14, 22, z.GRUEN, z.I) + z.kiste(-290, -54, 574, 16, INK);
      const zu = tor > 2 ? z.kiste(-250, y0, 340, tor) + (o.text && tor > 120 ? z.text(o.text, -80, y0 + tor - H / 2, 316, 100, { hoechst: 78 }) : z.zug(d)) : "";
      return [hint, zu + front + reifen(z, -196, 38, w) + reifen(z, 196, 38, w)];
    } },
  foerderband: { zweck: "Förderband; lauf: Weg des Bandes in Bildpunkten", gruppe: "geraete", b: 960, h: 160, griff: "fest", auf: [-160], werte: { lauf: 0 },
    zeichne(z, o) {
      const l = o.lauf || 0, a = 60; let d = ""; for (let x = -470 + ((l % a) + a) % a; x < 470; x += a) d += `M${x},-154l-10,12`;
      let r = ""; for (let i = 0; i < 9; i++) { const x = -440 + i * 110; r += z.ring(x, -122, 15, WEISS) + z.gruppe(z.zug("M-8,0H8"), { x, y: -122, dreh: l / 15 * 57 }); }
      return z.kiste(-400, -96, 22, 96) + z.kiste(378, -96, 22, 96) + z.kiste(-390, -58, 780, 12) + z.form("M-452,-160H452Q480,-160 480,-122T452,-88H-452Q-480,-88 -480,-122T-452,-160Z", INK) + z.zug(d, z.I, WEISS) + r;
    } },
  aktenvernichter: { zweck: "Aktenvernichter: Blätter gehen oben hinein, Streifen kommen unten heraus (streifen 0 bis 1)", gruppe: "geraete", b: 176, h: 214, griff: "fest", in: [-34, 118], werte: { streifen: 0 },
    zeichne(z, o) {
      const u = klemm(o.streifen), f = o.f || 0; let d = ""; for (let i = 0; i < 13; i++) d += `M${-57 + i * 9.5},-124V${-124 + (96 + 8 * Math.sin(i * 2.4)) * u + (u > 0.02 && u < 0.98 ? 2 * Math.sin(f * 1.7 + i) : 0)}`;
      let k = ""; const h = 44 * klemm(u * 1.6 - 0.6); if (h > 2) for (let i = 0; i < 12; i++) k += `M${-60 + i * 10},-20q${i % 2 ? 9 : -7},${-h * 0.5} ${i % 2 ? -3 : 6},${-h * (0.7 + 0.3 * zufall(i + 2))}`;
      return [z.kiste(-70, -214, 140, 12, INK), z.kiste(-78, -130, 156, 118) + z.kiste(-64, -124, 128, 104, WEISS, z.I) + (u > 0.01 ? z.zug(d) : "") + (k ? z.zug(k) : "") + z.kiste(-88, -204, 176, 80, INK) + z.kiste(52, -184, 20, 20, z.GRUEN, 0) + (o.text ? z.kiste(-76, -188, 116, 40, WEISS, 0) + z.text(o.text, -18, -168, 108, 32) : z.zug("M-70,-184H20M-70,-172H20", z.I, WEISS)) + z.kiste(-70, -12, 26, 12, INK) + z.kiste(44, -12, 26, 12, INK)];
    } },
  fahrradstaender: { zweck: "Fahrradständer von vorn mit Rädern; plaetze (Vorgabe 3), raeder: so viele stehen darin", gruppe: "draussen", b: 560, h: 200, griff: "fest", werte: { raeder: 4 },
    zeichne(z, o) {
      const p = o.plaetze || 3, n = Math.round(o.raeder), a = 480 / p, rad = (x, w) => z.gruppe(z.zug("M-18,-40V-112H18V-40", z.A) + z.form("M-8,-94Q0,-110 8,-94V-6Q0,6 -8,-6Z", INK, 0) + rohr(z, "M0,-112V-172", 9) + z.zug("M-52,-168Q-44,-184 -26,-184H26Q44,-184 52,-168", 8 * z.k) + z.kiste(-11, -162, 22, 20, WEISS) , { x, y: 0, dreh: w });
      let s = "", b = ""; for (let i = 0; i < p; i++) { const x = -240 + a * (i + 0.5); b += rohr(z, `M${x - 24},-6V-74H${x + 24}V-6`, 10); }
      const plaetze = [...Array(p).keys()].map(i => [-240 + a * (i + 0.5), 0]), extra = [[-240 + a, 7], [-240 + 2 * a, -8], [262, 12], [-262, -12]];
      [...extra.slice(0, Math.max(0, n - p)), ...plaetze.slice(0, n)].forEach(([x, w]) => { s += rad(x, w); });
      return s + b + z.kiste(-280, -12, 560, 12, INK);
    } },
  aquarium: { zweck: "Aquarium, der Goldfisch dreht seine Runden von selbst; text: Schild im Wasser", gruppe: "moebel", b: 360, h: 250, griff: "fest", an: [0, -125], werte: { fisch: 1 },
    zeichne(z, o) {
      const f = o.f || 0, w = f / 34 + 4.4, x = 100 * Math.cos(w), v = -Math.sin(w), y = -128 + 24 * Math.sin(w * 2) * 0.6 - (o.text ? 34 : 0), sx = Math.sign(v || 1) * Math.max(Math.abs(klemm(v * 2.2, -1, 1)), 0.12), fl = 9 * Math.sin(f * 0.55);
      const fisch = z.gruppe(z.form(`M-26,0Q-44,${-22 + fl} -56,${-20 + fl}Q-48,${fl} -56,${20 + fl}Q-44,${22 + fl} -26,0Z`) + z.form("M-6,-18Q4,-38 18,-32Q14,-24 16,-16Z") + z.form("M-30,0Q-14,-24 12,-22Q38,-18 42,2Q32,20 8,21Q-16,20 -30,0Z") + z.ring(24, -4, 7.5, WEISS, z.I) + z.ring(26, -4, 3.5, INK, 0) + z.zug(`M4,4Q-4,${10 + fl * 0.3} -10,${6 + fl * 0.4}M38,8Q33,10 31,8`), { x, y, sx: sx * 1.4, sy: 1.4 });
      let we = "M-180,-216"; for (let i = 0; i < 12; i++) we += `q15,${(i % 2 ? 1 : -1) * 5} 30,0`; const schw = 4 * Math.sin(f / 13);
      const schild = o.text ? z.kiste(-4, -62, 8, 42) + z.kiste(-68, -100, 136, 48) + z.text(o.text, 0, -76, 124, 36) : "", hinten = v > 0;
      const gruen = [-140, -124].map((X, i) => z.zug(`M${X},-24q${-10 + schw},-26 0,-50t${schw},${-40 - i * 16}`, z.A + 2)).join("") + z.zug(`M142,-24q${10 + schw},-30 0,-52t${schw},-30`, z.A + 2);
      return z.kiste(-180, -250, 360, 250) + z.zug(we, z.I) + z.kiste(-180, -24, 360, 24, z.RASTER, z.I) + gruen + (o.fisch > 0.5 && hinten ? fisch : "") + schild + (o.fisch > 0.5 && !hinten ? fisch : "") + z.zug("M-162,-196V-150M-162,-138V-128", z.I) + z.kiste(-190, -258, 380, 14, INK) + z.kiste(-190, -6, 380, 12, INK);
    } },

  /* ---- Von oben auf dem Tisch ------------------------------------------ */
  "tisch-oben": { zweck: "Tischplatte von oben, für sicht nah; form: eckig (Vorgabe) oder rund", gruppe: "moebel", b: 480, h: 270, griff: "fest", werte: {}, breit: o => o.form === "rund" ? 300 : 480, hoch: o => o.form === "rund" ? 300 : 270,
    zeichne: (z, o) => o.form === "rund" ? z.ring(0, -150, 150) + z.ring(0, -150, 143, WEISS, z.I) : z.kiste(-240, -270, 480, 270) + z.kiste(-233, -263, 466, 256, WEISS, z.I) },
  "tasse-oben": { zweck: "Tasse von oben, mit Rand vom letzten Mal", gruppe: "geraete", b: 78, h: 62, griff: "vorn", an: [30, -31], werte: { rand: 0 },
    zeichne: (z, o) => (o.rand > 0.5 ? z.zug("M-62,-14C-66,12 -26,20 -18,-4C-16,-26 -46,-34 -57,-22", z.I) : "") + z.kiste(22, -38, 24, 14) + z.ring(-6, -31, 31) + z.ring(-6, -31, 23, o.gruen ? GRUEN : INK, 0) },
  "keksdose-oben": { zweck: "Keksdose von oben, offen mit Keksen oder zu", gruppe: "behaelter", b: 104, h: 104, griff: "vorn", werte: { offen: 1 },
    zeichne: (z, o) => z.ring(0, -52, 52) + (o.offen > 0.5 ? z.ring(0, -52, 44, INK, 0) + [[-16, -68], [18, -62], [0, -34]].map(([x, y], i) => z.ring(x, y, 17, WEISS, z.I) + [[-6, -5], [6, -2], [-1, 7]].map(([a, b]) => z.ring(x + a, y + b, 2.6, i === 0 && o.gruen ? GRUEN : INK, 0)).join("")).join("") : z.ring(0, -52, 40, WEISS, z.I) + z.text(o.text ?? "KEKSE", 0, -52, 66, 30)) },

  /* ---- Eigene Dinge dieser Serie --------------------------------------- */
  drehkreuz: { zweck: "Drehkreuz mit Münzschlitz; dreh: Drittelumdrehungen, muenze 0 bis 1: eine Münze verschwindet im Schlitz", gruppe: "draussen", b: 260, h: 230, griff: "fest", an: [62, -178], knopf: [62, -178], werte: { dreh: 0, muenze: 0 },
    zeichne(z, o) {
      const arm = i => { const a = (o.dreh * 120 + i * 120) * RAD, x = 14 - 138 * Math.cos(a), y = -122 + 58 * Math.sin(a); return [Math.cos(a), rohr(z, `M14,-122L${x},${y}`, 15) + (Math.cos(a) > 0.2 ? z.ring(x, y, 9, INK, 0) : "")]; };
      const m = klemm(o.muenze), arme = [0, 1, 2].map(arm).sort((a, b) => a[0] - b[0]);
      return arme.filter(a => a[0] < 0).map(a => a[1]).join("") + z.kiste(14, -222, 96, 210, INK) + z.kiste(4, -14, 116, 14, INK) + z.kiste(32, -206, 60, 56, WEISS, 0) + (m > 0.01 && m < 0.99 ? z.gruppe(z.ring(0, 0, 17, z.GRUEN) + z.ring(0, 0, 10, z.GRUEN, z.I), { x: misch(104, 62, weich(m)), y: -178, sx: misch(1, 0.12, weich(m)) }) : "") + z.kiste(58, -198, 8, 40, INK, 0) +
        (o.text ? z.kiste(24, -84, 76, 40, WEISS, 0) + z.text(o.text, 62, -64, 70, 32) : z.zug("M34,-60H90M34,-46H90", z.I, WEISS)) + arme.filter(a => a[0] >= 0).map(a => a[1]).join("") + z.ring(14, -122, 17) + z.ring(14, -122, 6, INK, 0);
    } },
  geige: { zweck: "Geige ohne Bogen", gruppe: "geraete", b: 96, h: 262, griff: "stiel", an: [0, -196], werte: {},
    zeichne: (z, o) => z.form("M0,-150C-14,-150 -38,-150 -40,-124C-41,-108 -30,-104 -26,-90C-24,-78 -30,-72 -38,-62C-54,-40 -48,2 0,2C48,2 54,-40 38,-62C30,-72 24,-78 26,-90C30,-104 41,-108 40,-124C38,-150 14,-150 0,-150Z", z.GRUEN) + z.eck([[-8, -236], [8, -236], [10, -96], [-10, -96]], INK) + z.eck([[-9, -262], [9, -262], [12, -236], [-12, -236]]) + z.zug("M-12,-254H-22M12,-246H22M-12,-242H-22", 5 * z.k) + z.eck([[-16, -58], [16, -58], [13, -52], [-13, -52]], INK, 0) + z.eck([[-7, -36], [7, -36], [11, -6], [-11, -6]], INK, 0) + z.zug("M-5,-96L-5,-34M0,-96V-34M5,-96V-34", 2.5) + z.zug("M-22,-80q-7,6 -2,14t-2,14M22,-80q7,6 2,14t2,14") },
  geigenbogen: { zweck: "Geigenbogen", gruppe: "geraete", b: 260, h: 26, griff: "stiel", an: [116, -8], werte: {}, zeichne(z, o) { const s = z.zug("M-124,-4H112", 3) + z.zug("M-126,-4Q-122,-20 -108,-18Q0,-10 126,-18", 6 * z.k) + z.kiste(100, -18, 18, 16, INK); return z.nah || o.quer ? s : z.gruppe(z.gruppe(s, { x: -116, y: 8 }), { x: 116, y: -8, dreh: 90 }); } },
  rohrkasten: { zweck: "Briefkasten, der antwortet; dreh 0 bis 1: von vorn zur Seite, hinten läuft ein Rohr in den Boden; frage und antwort 0 bis 1: ein Blatt geht oben hinein, eines fällt unten heraus", gruppe: "draussen", b: 170, h: 290, griff: "fest", an: [0, -236], werte: { dreh: 0, frage: 0, antwort: 0 },
    zeichne(z, o) {
      const u = weich(klemm(o.dreh)), b = misch(75, 58, u), l = 128 * u, blattl = (t, x, y, w) => z.gruppe(z.kiste(-31, -40, 62, 40) + (t ? z.text(t, 0, -20, 54, 30) : z.zeilen(-21, -28, 42, 2, 14)), { x, y, dreh: w }), q = klemm(o.frage), a = klemm(o.antwort), v = 1 - u;
      let hint = "";
      if (u > 0.02) { const d = `M${b - 8},-150H${b - 8 + l * 0.42}Q${b - 8 + l},-150 ${b - 8 + l},-104V-6`; hint += rohr(z, d, 44, INK) + z.zug(`M${b + 4},-160H${b + l * 0.4}`, z.I, WEISS) + (u > 0.9 ? z.kiste(b - 8 + l - 34, -92, 68, 16) + z.kiste(b - 8 + l - 44, -12, 88, 14, INK) : ""); }
      /* Frage: von vorn sinkt sie in den Schlitz, von der Seite fährt sie von links hinein */
      const frage = q > 0.01 && q < 0.99 ? `<g>${u < 0.5 ? blattl(o.fragetext ?? "?", 0, misch(-262, -214, weich(q)), 0) : blattl(o.fragetext ?? "?", misch(-b - 44, -b + 30, weich(q)), -206, 0)}</g>` : "";
      const korpus = z.kiste(-b + 12, -72, 2 * b - 24, 72, INK) + (u < 0.5 ? "" : frage) + z.form(`M${-b},-72V-236Q${-b},-262 ${-b + 26},-262H${b - 26}Q${b},-262 ${b},-236V-72Z`, o.gruen ? GRUEN : WEISS);
      const klappe = u < 0.5 ? z.kiste(-44 * v, -226, 88 * v, 14, INK, 0) + z.kiste(-44 * v, -106, 88 * v, 20, INK, 0) + (o.text ? z.gruppe(z.text(o.text, 0, -160, 124, 54), { sx: Math.max(v * v, 0.2) }) : "") : z.kiste(-b - 5, -232, 12, 26, INK, 0) + z.kiste(-b - 5, -110, 12, 26, INK, 0);
      const vorn = u < 0.5 && frage ? frage + z.kiste(-62, -212, 124, 48, o.gruen ? GRUEN : WEISS, 0) : "";
      const ant = a > 0.01 ? (u < 0.5 ? blattl(o.antworttext, 0, misch(-90, 0, a * a), 0) : blattl(o.antworttext, misch(-b + 20, -b - 46, Math.min(a * 2, 1)), misch(-76, 0, klemm(a * 2 - 1) ** 2), 0)) : "";
      return hint + korpus + vorn + klappe + ant;
    } },
  thermometer: { zweck: "Thermometer; grad 0 bis 1", gruppe: "geraete", b: 44, h: 200, griff: "stiel", an: [0, -168], werte: { grad: 0 },
    zeichne(z, o) { let d = ""; for (let i = 0; i < 9; i++) d += `M12,${-176 + i * 14}h${i % 4 ? -7 : -12}`; const y = misch(-40, -178, klemm(o.grad)); return z.form("M-16,-200H16V-42Q22,-34 22,-22Q22,0 0,0T-22,-22Q-22,-34 -16,-42Z") + z.zug(d, 3) + (o.grad > 0.01 ? z.zug(`M-4,-24V${y}`, 8 * z.k, o.gruen ? GRUEN : INK) : "") + z.ring(-2, -22, 13, o.gruen ? GRUEN : INK, 0); } },
  locher: { zweck: "Locher; druck 0 bis 1", gruppe: "geraete", b: 128, h: 74, griff: "vorn", an: [30, -52], knopf: [30, -66], werte: { druck: 0 }, zeichne: (z, o) => z.gruppe(z.eck([[-50, -10], [58, -30], [58, -12], [-46, 6]], INK), { x: 0, y: -34, dreh: 10 * klemm(o.druck) }) + z.eck([[-38, -40], [-14, -40], [-8, -12], [-44, -12]]) + z.kiste(-64, -14, 128, 14, INK) + z.zug("M-26,-32V-20", z.A) },
  teebeutel: { zweck: "Teebeutel mit Faden und Schildchen", gruppe: "essen", b: 52, h: 60, griff: "vorn", duenn: true, werte: {}, zeichne: z => z.eck([[-14, -60], [14, -60], [26, -42], [26, 0], [-26, 0], [-26, -42]]) + z.flaeche("M-20,-24H20V-6H-20Z", INK) + z.zug("M0,-56Q22,-86 44,-62") + z.kiste(34, -62, 24, 24) },
  banane: { zweck: "Banane, zum Essen oder Messen", gruppe: "essen", b: 150, h: 70, griff: "stiel", an: [52, -46], werte: {}, zeichne: z => z.form("M-72,-36Q-30,4 26,-10Q62,-20 66,-60L76,-62L76,-70L58,-68Q48,-40 14,-36Q-32,-32 -64,-52Z", z.GRUEN) + z.zug("M-62,-42Q-22,-16 24,-24Q52,-32 62,-60") + z.flaeche("M-72,-36L-64,-52L-60,-44Z", INK) },
  keksdose: { zweck: "Keksdose, geht auf; darin kann etwas anderes liegen", gruppe: "behaelter", b: 136, h: 108, griff: "vorn", in: [-8, 104], werte: { offen: 0 },
    zeichne(z, o) { const u = klemm(o.offen), dk = z.kiste(-74, -26, 148, 26, INK) + z.kiste(-14, -38, 28, 12, INK); return [u > 0.02 ? z.eck([[-68, -84], [68, -84], [58, -98], [-58, -98]], INK) : "", z.kiste(-68, -84, 136, 84) + z.zug("M-68,-70H68M-68,-12H68") + z.text(o.text ?? "KEKSE", 0, -41, 122, 46) + z.gruppe(dk, { x: 96 * u, y: -82 - 60 * u * (1 - u) * 4 + 82 * u * u, dreh: 78 * u * u })]; } },
  strichtafel: { zweck: "Tafel, die mit Strichen mitzählt; punkte: Zahl der Striche", gruppe: "schilder", b: 260, h: 200, griff: "fest", an: [0, -110], schrift: [0, -112, 220, 80], werte: { punkte: 0 },
    zeichne: (z, o) => z.kiste(-96, -40, 16, 40, INK) + z.kiste(80, -40, 16, 40, INK) + z.kiste(-130, -200, 260, 164, INK) + (o.text ? z.text(o.text, 0, -172, 236, 38, { farbe: WEISS }) : "") + z.kiste(-118, o.text ? -148 : -188, 236, o.text ? 100 : 140, WEISS, 0) + striche(z, Math.floor(o.punkte + 0.001), -104, o.text ? -142 : -176, 208, o.text ? 88 : 116, 8 * z.k) },
  besen: { zweck: "Besen", gruppe: "geraete", b: 110, h: 300, griff: "stiel", an: [0, -176], werte: {}, zeichne: z => rohr(z, "M0,-296V-70", 13) + z.eck([[-32, -74], [32, -74], [36, -52], [-36, -52]], INK) + z.eck([[-36, -52], [36, -52], [54, 0], [-54, 0]]) + z.zug("M-24,-50L-34,-4M-9,-50L-12,-4M9,-50L12,-4M24,-50L34,-4") },
  navi: { zweck: "Navi in der Hand; pfeil in Grad (0 geradeaus), glanz: es ist neu", gruppe: "geraete", b: 132, h: 100, griff: "stiel", an: [0, -8], werte: { pfeil: 0, glanz: 0 },
    zeichne(z, o) { const g = klemm(o.glanz), t = (o.f || 0) % 44 / 44; return z.kiste(-66, -100, 132, 92, INK) + z.kiste(-55, -90, 110, 66, WEISS, 0) + (o.text ? z.text(o.text, 0, -57, 100, 54) : z.zug("M-52,-28L-18,-60L-26,-88M54,-36L22,-62L34,-88") + z.gruppe(z.form("M0,-27L23,2H10V25H-10V2H-23Z", o.gruen ? GRUEN : INK, z.I), { x: 0, y: -56, dreh: o.pfeil })) + z.kiste(-8, -19, 16, 7, WEISS, 0) + (g > 0.05 ? z.zug([[-66, -100, -1, -1], [66, -100, 1, -1], [0, -106, 0, -1]].map(([x, y, a, b], i) => { const l = 10 + 12 * Math.abs(Math.sin((t + i / 3) * Math.PI)); return `M${x + a * 9},${y + b * 9}l${a * l * g},${b * l * g}`; }).join(""), z.A) : ""); } },
  angel: { zweck: "Angel, der Haken ist ein Fragezeichen; fang 0 bis 1: ein Stiefel kommt aus dem Wasser; spiegel: true nach links", gruppe: "geraete", b: 330, h: 330, griff: "stiel", an: [-150, -40], werte: { fang: 0, tief: 0 },
    zeichne(z, o) {
      const u = klemm(o.fang), s = o.spiegel ? -1 : 1, y = -150 + 190 * o.tief, sx = 160, schw = 6 * Math.sin((o.f || 0) / 15) * (1 - klemm(o.tief)), b = 16 * u;
      const svg = z.zug(`M-160,-26Q20,-190 ${sx},${-300 + b}`, 9 * z.k) + z.zug(`M-160,-26L-120,-62`, 16 * z.k) + z.zug(`M${sx},${-300 + b}Q${sx + schw},${(y - 300) / 2} ${sx + schw},${y}`, 3) + z.gruppe(z.gruppe(z.zug("M0,0V12M-17,28C-17,8 19,8 19,28C19,46 0,42 0,60", 9 * z.k) + z.ring(0, 78, 6, INK, 0), { sx: s }) + (u > 0.5 ? z.gruppe(REQUISIT.stiefel.zeichne(z, { gruen: o.gruen }), { x: 14, y: 160, dreh: 14, sx: s }) : ""), { x: sx + schw, y });
      return s < 0 ? z.gruppe(svg, { x: -300, sx: -1 }) : svg;
    } },
  stiefel: { zweck: "alter Stiefel", gruppe: "geraete", b: 110, h: 118, griff: "vorn", werte: {}, zeichne: (z, o) => z.form("M-46,-118H6V-52Q14,-40 40,-38Q56,-34 56,-12H-46Z", o.gruen ? GRUEN : WEISS) + z.kiste(-50, -14, 108, 14, INK) + z.kiste(-50, -118, 60, 18) + z.zug("M-8,-84H6M-8,-68H6M-8,-54H8") },
  verbotsschild: { zweck: "rundes Verbotsschild; text auf einem Schildchen am unteren Rand", gruppe: "schilder", b: 180, h: 180, griff: "vorn", werte: {}, zeichne: (z, o) => z.ring(0, -90, 90, INK) + z.ring(0, -90, 68, WEISS, 0) + rohr(z, "M-50,-140L50,-40", 21, INK) + (o.text ? z.kiste(-82, -44, 164, 46) + z.text(o.text, 0, -21, 150, 34) : "") },
  schluesselbund: { zweck: "Schlüsselbund; menge: Zahl der Schlüssel", gruppe: "geraete", b: 150, h: 170, griff: "stiel", an: [0, -160], werte: { menge: 5 },
    zeichne(z, o) { const n = Math.max(1, Math.round(o.menge)); let s = z.ring(0, -142, 24, "none", 9 * z.k); const reihe = [...Array(n).keys()].sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2)); for (const i of reihe) { const w = n > 1 ? misch(-62, 62, i / (n - 1)) : 0; s += z.gruppe(z.kiste(-5, 30, 10, 62 + 16 * zufall(i + 4), i % 3 === 1 ? INK : WEISS) + z.kiste(5, 72, 12, 9, INK, 0) + z.kiste(5, 88, 9, 7, INK, 0) + z.ring(0, 20, 17, i % 3 === 1 ? INK : WEISS) + z.ring(0, 14, 5, PAPIER, 0), { x: 24 * Math.sin(-w * RAD) * -0.6, y: -142 + 12, dreh: -w }); } return s; } },
  "schluessel-post": { zweck: "Schlüssel an einer Ansichtskarte (Berge und Sonne) oder an einem Schild mit Wort", gruppe: "geraete", b: 190, h: 100, griff: "vorn", an: [-30, -50], werte: {},
    zeichne: (z, o) => (o.text ? z.kiste(-95, -84, 118, 68) + z.text(o.hinten ? o.rueck : o.text, -36, -50, 104, 50) : z.kiste(-95, -96, 124, 88) + z.kiste(-86, -87, 106, 70, WEISS, z.I) + z.form("M-86,-17L-52,-64L-28,-34L-12,-52L20,-17Z", INK, 0) + z.ring(-2, -70, 9, WEISS, z.I)) + z.zug("M20,-76Q48,-96 56,-72") + z.gruppe(z.kiste(-5, 14, 10, 52, z.GRUEN) + z.kiste(5, 46, 11, 8, INK, 0) + z.kiste(5, 58, 8, 7, INK, 0) + z.ring(0, 6, 16, z.GRUEN) + z.ring(0, 1, 5, PAPIER, 0), { x: 58, y: -68, dreh: -12 }) },
  postfaecher: { zweck: "fünf Postfächer nebeneinander; voll: in so vielen liegt ein Blatt; namen: Wörter darunter", gruppe: "moebel", b: 640, h: 220, griff: "fest", an: [0, -120], werte: { voll: 0 },
    zeichne(z, o) { const n = o.plaetze || 5, a = 620 / n, t = o.namen || []; let s = z.kiste(-320, -220, 640, 220); for (let i = 0; i < n; i++) { const x = -310 + a * i; s += z.kiste(x + 5, -208, a - 10, 146, INK, 0); if (o.voll > i) { const u = klemm(o.voll - i); s += z.gruppe(z.kiste(-40, -76, 80, 76) + z.zeilen(-28, -58, 56, 3, 17), { x: x + a / 2, y: misch(-78, -70, u), dreh: (zufall(i + 7) - 0.5) * 9, sx: 1, sy: 1 }) + z.kiste(x + 5, -70, a - 10, 8, INK, 0); } s += z.kiste(x + 12, -50, a - 24, 38, WEISS, z.I) + (t[i] ? z.text(t[i], x + a / 2, -31, a - 32, 28) : z.zug(`M${x + 26},-31h${a - 52}`)); } return s; } },
  rauchmelder: { zweck: "Rauchmelder von der Seite, auch in einem Kissen; kissen 1 (steckt darin) bis 0 (frei), piept: er meldet sich", gruppe: "geraete", b: 170, h: 110, griff: "vorn", an: [0, -55], werte: { kissen: 0, piept: 0 },
    zeichne(z, o) {
      const u = klemm(o.kissen); let s = z.kiste(-52, -76, 104, 16, INK) + z.eck([[-60, -60], [60, -60], [46, -28], [-46, -28]]) + z.zug("M-34,-50H34M-30,-40H30", z.I) + z.eck([[-7, -28], [7, -28], [5, -20], [-5, -20]], o.gruen ? GRUEN : INK, o.gruen ? z.I : 0);
      if (o.piept && u < 0.5 && (o.f || 0) % 24 < 14) s += z.zug("M-74,-56L-94,-64M-72,-40L-94,-36M74,-56L94,-64M72,-40L94,-36", z.A);
      if (u > 0) { const h = -46 * u; s += z.form(`M-80,${-52 + h}Q-62,${-42 + h} 0,${-45 + h}T80,${-52 + h}Q70,-30 72,-14T80,12Q62,2 0,5T-80,12Q-70,-6 -72,-24T-80,${-52 + h}Z`) + z.zug(`M-66,${-40 + h}Q-54,${-34 + h} -46,${-22 + h}M66,${-40 + h}Q54,${-34 + h} 46,${-22 + h}M-66,0Q-54,-6 -46,-16M66,0Q54,-6 46,-16`, z.I); }
      return s;
    } },
  bank: { zweck: "Bank ohne Lehne, für zwei; lehne: true mit Lehne", gruppe: "moebel", b: 400, h: 92, griff: "fest", auf: [-92], sitz: [0, -92], werte: {}, zeichne: (z, o) => (o.lehne ? z.kiste(-170, -190, 14, 110, INK) + z.kiste(156, -190, 14, 110, INK) + z.kiste(-200, -196, 400, 26) + z.kiste(-200, -156, 400, 26) : "") + z.kiste(-164, -78, 16, 78, INK) + z.kiste(148, -78, 16, 78, INK) + z.kiste(-200, -92, 400, 18) },
  vorhangfenster: { zweck: "Fenster mit Vorhang, man sieht hinein; zu 0 bis 1: der Vorhang; licht: innen hell; zeigt: bildschirm, liste, klatschen", gruppe: "moebel", b: 280, h: 280, griff: "fest", an: [0, -140], in: [-22, 220], werte: { zu: 0, licht: 1 },
    zeichne(z, o) {
      const hell = o.licht > 0.5, F = hell ? INK : WEISS, u = klemm(o.zu); let k = z.kiste(-128, -268, 256, 246, hell ? (o.gruen ? GRUEN : WEISS) : INK, 0);
      if (o.zeigt === "bildschirm") k += z.gruppe(REQUISIT.bildschirm.zeichne(z, { an: 1, text: o.text }), { x: 0, y: -22, sx: 0.94, sy: 0.94 });
      if (o.zeigt === "liste") k += z.gruppe(REQUISIT.klemmbrett.zeichne(z, { haken: o.haken || 0, striche: 0 }), { x: 0, y: -40, sx: 1.3, sy: 1.3 });
      if (o.zeigt === "klatschen") { const p = Math.abs(Math.sin((o.f || 0) * 0.35)); k += [-76, 0, 76].map((x, i) => { const q = 6 + 16 * Math.abs(Math.sin((o.f || 0) * 0.35 + i)); return [-1, 1].map(v => z.gruppe(meldehand(z, 78 + (i % 2) * 30, v * -12, 0, 0), { x: v * (q + 6) + x, y: -30, sx: 0.84 * v, sy: 0.84 })).join("") + (q < 10 ? z.zug(`M${x},${-142 - (i % 2) * 26}v-16M${x - 20},${-138 - (i % 2) * 26}l-9,-13M${x + 20},${-138 - (i % 2) * 26}l9,-13`, z.A, F) : ""); }).join(""); }
      const st = v => { const b = misch(26, 130, u); let d = ""; for (let i = 1; i < 4; i++) d += `M${v * (130 - b * i / 4)},-262V-28`; return z.eck([[v * 130, -270], [v * (130 - b), -270], [v * (130 - b * (0.86 + 0.14 * u)), -22], [v * 130, -22]], WEISS) + z.zug(d); };
      return [k, st(-1) + st(1) + z.zug("M-133,-273H133V-17H-133Z", 13 * z.k) + z.zug("M-133,-273H133V-17H-133Z", Math.max(13 * z.k - 2 * z.A, 1), WEISS) + z.kiste(-150, -18, 300, 18)];
    } },
  tuerchen: { zweck: "Tür in jeder Höhe, eine große Hand zieht sie größer; hoch 0 (kniehoch) bis 1, offen, text auf dem Schild darüber", gruppe: "moebel", b: 230, h: 400, griff: "fest", werte: { hoch: 0, offen: 0 }, hoch: o => misch(110, 330, klemm(o.hoch)) + 66,
    zeichne(z, o) { const H = misch(110, 330, klemm(o.hoch)), u = klemm(o.offen), b = 150 * (1 - 0.72 * u); return z.kiste(-90, -H - 14, 180, H + 14) + z.kiste(-76, -H, 152, H, INK, 0) + z.eck([[-76, -H], [-76 + b, -H - 12 * u + 0], [-76 + b, 12 * u], [-76, 0]], o.gruen ? GRUEN : WEISS) + z.ring(-76 + b * 0.86, -H * 0.48, 7, INK, 0) + (o.text ? z.kiste(-105, -H - 66, 210, 52) + z.text(o.text, 0, -H - 40, 194, 40) : ""); } },

  /* ---- Draußen --------------------------------------------------------- */
  pfuetze: { zweck: "Pfütze, wird größer; schwimmt: uhr, zahl oder beides treibt darauf", gruppe: "draussen", b: 620, h: 40, griff: "fest", am_boden: true, werte: { gross: 0.4, treibt: 0 }, breit: o => 620 * klemm(o.gross),
    zeichne(z, o) {
      const g = klemm(o.gross), B = 310 * g; if (g < 0.02) return ""; const zack = [[-1, 0], [-0.86, -13], [-0.5, -19], [-0.12, -15], [0.3, -21], [0.78, -15], [1, -2], [0.84, 12], [0.4, 17], [-0.1, 13], [-0.56, 18], [-0.9, 10]].map(([x, y]) => [x * B, y * (0.6 + 0.4 * g)]);
      const M = zack.map((p, i) => { const q = zack[(i + 1) % zack.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }), d = `M${M[M.length - 1].join(",")}` + zack.map((p, i) => `Q${p.join(",")} ${M[i].join(",")}`).join("") + "Z", t = o.treibt, X = i => misch(B * 0.9, -B * 0.9, klemm(t * 1.5 - i * 0.5)), schw = i => 3 * Math.sin((o.f || 0) / 9 + i * 2);
      const uhr = z.gruppe(REQUISIT.uhr.zeichne(z, { zeit: 9.9 }), { x: X(0), y: 6 + schw(0), dreh: 9 * Math.sin((o.f || 0) / 14), sx: 0.62, sy: 0.62 }), zahl = z.gruppe(z.gruppe(z.kiste(-62, -76, 124, 76) + z.text(o.zahl ?? "340", 0, -36, 104, 62), { x: 0, y: -76, dreh: 180 }), { x: X(1), y: 6 + schw(1), dreh: -6 + 5 * Math.sin((o.f || 0) / 17) });
      const s = o.schwimmt, welle = s && t > 0.01 && t < 0.99;
      return z.form(d, z.RASTER) + (welle ? (s !== "zahl" && t < 0.67 ? uhr : "") + (s !== "uhr" && t > 0.34 ? zahl : "") + z.form(`M${-B * 0.94},4Q${-B * 0.5},${-3 + schw(3)} 0,3T${B * 0.94},4Q${B * 0.6},19 0,16T${-B * 0.94},4Z`, z.RASTER, z.I) : z.zug(`M${-B * 0.5},-4q${B * 0.12},-6 ${B * 0.24},0t${B * 0.24},0M${B * 0.1},7q${B * 0.1},-5 ${B * 0.2},0t${B * 0.2},0`));
    } },
  schlagloch: { zweck: "Schlagloch in der Straße; text auf einem kleinen Schild daneben", gruppe: "draussen", b: 260, h: 40, griff: "fest", am_boden: true, werte: { tief: 1 },
    zeichne: (z, o) => (o.text ? z.kiste(142, -116, 10, 116) + z.kiste(64, -168, 166, 62) + z.text(o.text, 147, -137, 152, 46) : "") + z.gruppe(z.eck([[-124, 0], [-96, -14], [-58, -11], [-22, -20], [30, -14], [74, -19], [122, -3], [96, 13], [48, 10], [6, 19], [-44, 12], [-92, 16]], INK) + z.zug("M-124,0L-150,-8M122,-3L150,6L168,2M-92,16L-112,24M74,-19L88,-28"), { sx: 0.3 + 0.7 * klemm(o.tief), sy: 0.3 + 0.7 * klemm(o.tief) }) },
  hecke: { zweck: "Hecke, dahinter melden sich Hände (haende: Zahl, sie kommen nacheinander)", gruppe: "draussen", b: 900, h: 330, griff: "fest", werte: { haende: 0 },
    zeichne(z, o) {
      const N = Math.max(o.plaetze || 9, 1), f = o.f || 0; let h = ""; for (let i = 0; i < N; i++) { const j = (i * 4) % N, u = weich(klemm(o.haende - i)); if (u <= 0) continue; const x = -390 + 780 * (j + 0.5) / N + 18 * (zufall(j + 3) - 0.5), H = 116 + 50 * zufall(j + 9), y = -210 + (1 - u) * (H + 40), w = 5 * Math.sin(f / 10 + j * 1.7) * u; h += meldehand(z, H, w, x, y); }
      let d = "M-450,0V-190"; const n = 11; for (let i = 0; i < n; i++) { const x = -450 + 900 * i / n, b = 900 / n; d += `C${x - 8},${-232 - 14 * zufall(i)} ${x + b + 8},${-232 - 14 * zufall(i + 1)} ${x + b},-192`; } let bl = ""; for (let i = 0; i < 34; i++) { const x = -424 + 848 * zufall(i * 3 + 1), y = -26 - 150 * zufall(i * 5 + 2); bl += `M${x},${y}q9,-13 18,0`; }
      return h + z.form(d + "V0Z", o.gruen ? GRUEN : WEISS) + z.zug(bl);
    } },
  "stufe-mulde": { zweck: "alte Treppenstufe mit ausgetretener Mulde (mulde 0 bis 1)", gruppe: "draussen", b: 760, h: 150, griff: "fest", auf: [-134], werte: { mulde: 1 },
    zeichne: (z, o) => { const m = 34 * klemm(o.mulde); return z.form(`M-380,-150H-150C-90,-150 -70,${-150 + m} 0,${-150 + m}C70,${-150 + m} 90,-150 150,-150H380V0H-380Z`) + z.zug(`M-380,-128H-150C-90,-128 -70,${-128 + m} 0,${-128 + m}C70,${-128 + m} 90,-128 150,-128H380`) + (m > 8 ? z.zug(`M-70,${-114 + m * 0.7}Q0,${-104 + m} 70,${-114 + m * 0.7}M-40,${-98 + m * 0.7}Q0,${-92 + m} 40,${-98 + m * 0.7}`) : "") + z.zug("M-340,-90h50M-300,-60h36M260,-84h60M290,-50h40"); } },
  buecherstapel: { zweck: "Stapel dicker Bücher, wächst Buch für Buch; menge: Zahl der Bücher (bis 14)", gruppe: "papier", b: 190, h: 480, griff: "fest", werte: { menge: 5 }, hoch: o => 34 * klemm(o.menge, 0, 14), auf: [-170],
    zeichne(z, o) { let s = ""; for (let i = 0; i < Math.ceil(klemm(o.menge, 0, 14)); i++) { const u = klemm(o.menge - i), b = 150 + 34 * zufall(i * 3 + 1), v = 16 * (zufall(i * 7 + 2) - 0.5), y = -34 * i - 34 - (1 - u) * 60, F = i % 3 === 1 ? INK : WEISS, G = i % 3 === 1 ? WEISS : INK; s += z.kiste(-b / 2 + v, y, b, 34, F) + z.zug(`M${-b / 2 + v + 16},${y + 4}V${y + 30}M${-b / 2 + v + 26},${y + 4}V${y + 30}M${-b / 2 + v + 48},${y + 17}h${b * 0.42}`, z.I, G); } return s; } },
  pkw: { zweck: "Auto von der Seite, fährt nach rechts; beule: true mit Beule und schiefer Stoßstange", gruppe: "draussen", b: 400, h: 156, griff: "fest", werte: {}, faehrt: true,
    zeichne(z, o) {
      const w = o.weg || 0, B = o.beule;
      return z.eck(B ? [[-200, -84], [-128, -92], [-92, -154], [46, -154], [96, -92], [150, -86], [166, -68], [186, -76], [200, -56], [198, -28], [-200, -28]] : [[-200, -84], [-128, -92], [-92, -154], [46, -154], [96, -92], [184, -80], [200, -62], [200, -28], [-200, -28]], z.GRUEN) + z.eck([[-108, -96], [-82, -140], [-22, -140], [-22, -96]], INK, 0) + z.eck([[-8, -96], [-8, -140], [38, -140], [76, -96]], INK, 0) + z.zug("M-15,-92V-32M-40,-74h16M62,-74h-16") + (B ? z.zug("M118,-78l14,12l-10,10l16,8M150,-86l16,18l20,-8", z.A) : z.zug("M110,-60H150")) + z.gruppe(z.kiste(-6, -10, 44, 14, INK), { x: 170, y: -26, dreh: B ? 16 : 0 }) + z.kiste(-212, -36, 40, 14, INK) + (B ? "" : z.kiste(186, -70, 14, 18, WEISS, z.I)) + reifen(z, -118, 34, w) + reifen(z, 116, 34, w);
    } },
  rampe: { zweck: "Rampe zum Anlegen", gruppe: "draussen", b: 320, h: 84, griff: "arm", werte: {}, zeichne: z => z.eck([[-160, 0], [150, -84], [160, -84], [160, 0]]) + z.zug("M-90,-19V0M-30,-35V0M30,-51V0M90,-67V0") }
});
}
