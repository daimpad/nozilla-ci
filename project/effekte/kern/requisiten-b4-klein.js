/* Requisiten der Gruppe B4: Papier, Geräte und Kisten, die jemand nimmt, prüft, öffnet oder zusammensetzt. Aufbau: requisit.js, Liste: KATALOG-REQUISITEN.md */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), misch = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180, weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };
const kabel = (z, d) => z.zug(d, 11) + z.zug(d, 11 - 2 * z.A + 2, WEISS);

Object.assign(REQUISIT, {
  /* ---- Papier ---------------------------------------------------------- */
  punktweg: { zweck: "langer Papierstreifen mit zehn Punkten; text am Anfang, bis am Ende; loecher: so viele Stellen sind ausgerissen, luecken: ihre Wörter", gruppe: "papier", b: 1180, h: 190, griff: "fest", an: [0, -95], werte: { lang: 1, loecher: 0 },
    zeichne(z, o) {
      const u = klemm(o.lang), r = -590 + 1180 * u, x = i => -510 + i * 1020 / 9, wo = [2, 5, 7], w = o.luecken || ["", "", ""]; if (u < 0.02) return "";
      let s = z.eck([[-590, -190], [r, -190], [r, 0], [-590, 0]]) + (u < 0.99 ? z.kiste(r - 8, -200, 26, 210) + z.zug(`M${r + 5},-196V6`) : ""), d = "";
      for (let i = 0; i < 9; i++) if (x(i + 1) < r - 10) d += `M${x(i) + 16},-128H${x(i + 1) - 16}`;
      s += z.zug(d, z.I + 1); for (let i = 0; i < 10; i++) if (x(i) < r - 20) s += z.ring(x(i), -128, 13, i === 9 && o.gruen ? GRUEN : i === 0 || i === 9 ? INK : WEISS);
      wo.forEach((i, j) => { const v = weich(o.loecher - j); if (v > 0 && x(i) < r - 60) s += z.gruppe(z.eck([[-52, -34], [-22, -46], [6, -38], [40, -48], [54, -10], [44, 28], [14, 40], [-20, 30], [-46, 38], [-58, 6]], INK), { x: x(i), y: -128, sx: v, sy: v }) + (v > 0.9 ? z.text(w[j], x(i), -46, 214, 34) : ""); });
      return s + (x(0) < r - 90 && o.loecher < 0.5 ? z.text(o.text, x(0) + 40, -56, 200, 44) : "") + (u > 0.97 && o.loecher < 0.5 ? z.text(o.bis, x(9) - 40, -56, 200, 44) : "");
    } },
  ordnerruecken: { zweck: "Ordnerrücken, die Beschriftung setzt sich aus Teilen zusammen; teile: drei Wörter", gruppe: "papier", b: 150, h: 380, griff: "vorn", werte: { teil: 0 },
    zeichne(z, o) {
      const t = o.teile || ["", "", ""], n = t.length, h = 236 / n; let s = z.kiste(-75, -380, 150, 380, INK) + z.kiste(-60, -364, 120, 252, WEISS, 0) + z.ring(0, -56, 24, WEISS, 0) + z.ring(0, -56, 13, INK, 0);
      t.forEach((w, i) => { const v = weich(o.teil - i); if (v > 0) s += z.gruppe(z.kiste(-60, 4, 120, h - 2, i === n - 1 && o.gruen ? GRUEN : WEISS) + z.text(w, 0, h / 2 + 3, 108, h - 22), { x: 210 * (1 - v), y: -362 + i * (h + 6), dreh: 14 * (1 - v) }); }); return s;
    } },
  einmerkbuch: { zweck: "dickes Buch voller Einmerker, lässt sich nicht schließen (klafft 0 bis 1); text auf dem obersten Einmerker", gruppe: "papier", b: 300, h: 190, griff: "vorn", werte: { klafft: 1 }, hoch: o => 104 + 86 * klemm(o.klafft),
    zeichne(z, o) {
      const u = klemm(o.klafft), w = 17 * u, l = [-150, -20], tab = (x, y, f, dr) => z.gruppe(z.eck([[0, -9], [44, -9], [44, 9], [0, 9]], f), { x, y, dreh: dr });
      let s = "", bl = ""; for (let i = 0; i < 9; i++) { const v = i / 8, dr = -w * v; s += tab(128 * Math.cos(dr * RAD) - 14, -26 - 66 * v + 262 * Math.sin(dr * RAD), i === 4 ? z.GRUEN : i % 3 === 1 ? INK : WEISS, dr); }
      const B = [Math.cos(w * RAD), -Math.sin(w * RAD)], P = (a, y) => [-150 + a * B[0], y + a * B[1]]; for (let i = 1; i < 6; i++) { const dr = -w * i / 6, y = -20 - 66 * i / 6; bl += `M-146,${y}L${-150 + 272 * Math.cos(dr * RAD)},${y + 272 * Math.sin(dr * RAD)}`; }
      s = s + z.eck([[-150, -18], [126, -18], P(278, -86), [-150, -86]]) + z.zug(bl) + z.kiste(-150, -18, 300, 18, INK) + z.eck([P(0, -104), P(300, -104), P(300, -86), P(0, -86)], INK) + z.kiste(-160, -104, 20, 104, INK);
      return s + (o.text ? z.gruppe(z.kiste(-62, -20, 124, 58) + z.text(o.text, 0, 9, 110, 44), { x: 190 * B[0], y: -52 + 130 * B[1], dreh: -w * 0.5 }) : "");
    } },
  papierperson: { zweck: "Umriss einer Person aus Papier, bekommt nach und nach ein Gesicht (gesicht 0 bis 1); text auf dem Fuß", gruppe: "papier", b: 190, h: 370, griff: "vorn", an: [0, -140], duenn: true, werte: { gesicht: 0 },
    zeichne(z, o) {
      const v = klemm(o.gesicht); let s = z.form("M-66,-52V-176Q-66,-218 -26,-224C-84,-246 -78,-356 0,-356S84,-246 26,-224Q66,-218 66,-176V-52Z") + z.eck([[66, -180], [76, -172], [76, -52], [66, -52]], INK, z.I);
      if (v > 0.2) s += z.ring(-19, -298, 5.5, INK, 0) + z.ring(19, -298, 5.5, INK, 0); if (v > 0.45) s += z.zug("M-29,-316Q-20,-322 -11,-317M29,-316Q20,-322 11,-317"); if (v > 0.7) s += z.zug(v > 0.9 ? "M-14,-272Q0,-260 14,-272" : "M-12,-268H12", z.A);
      return s + z.kiste(-95, -56, 190, 56, o.gruen ? GRUEN : WEISS) + z.text(o.text, 0, -27, 174, 40);
    } },
  bremsmotor: { zweck: "Schild mit Zeichnung: vorn ein Bremsklotz unter dem Rad, auf der Rückseite ein Motor (dreh_um)", gruppe: "schilder", b: 230, h: 190, griff: "vorn", duenn: true, rueck: true, werte: {},
    zeichne(z, o) {
      const tafel = z.kiste(-115, -190, 230, 190, o.hinten && o.gruen ? GRUEN : WEISS);
      if (o.hinten) return tafel + z.kiste(-62, -112, 124, 62, INK) + z.kiste(-44, -142, 34, 30) + z.kiste(10, -142, 34, 30) + z.zug("M-44,-128h34M10,-128h34") + z.kiste(-84, -98, 22, 34) + z.zug("M62,-82H88M88,-104V-60", z.A) + z.zug("M-40,-92H40M-40,-72H40", z.I, WEISS) + z.zug("M-27,-158q8,-8 0,-16M27,-158q8,-8 0,-16", z.I);
      return tafel + z.ring(-24, -92, 52, INK) + z.ring(-24, -92, 24, WEISS, 0) + z.ring(-24, -92, 7, INK, 0) + z.eck([[14, -34], [92, -34], [92, -66], [44, -76]]) + z.zug("M-92,-34H94", z.A);
    } },
  filmstreifen: { zweck: "Filmstreifen mit Bildern; schnitt teilt ihn in der Mitte", gruppe: "papier", b: 620, h: 110, griff: "vorn", duenn: true, werte: { schnitt: 0 },
    zeichne(z, o) {
      const u = weich(klemm(o.schnitt)), teil = s => { let t = z.kiste(s < 0 ? -310 : 0, -110, 310, 110, INK), l = ""; for (let i = 0; i < 3; i++) { const x = (s < 0 ? -304 : 6) + i * 101; t += z.kiste(x + 4, -86, 90, 62, i === 1 && s > 0 && o.gruen ? GRUEN : WEISS, 0) + (i === 0 ? z.eck([[x + 14, -34], [x + 40, -68], [x + 56, -48], [x + 66, -58], [x + 84, -34]], INK, 0) : i === 1 ? z.ring(x + 49, -62, 10, INK, 0) + z.flaeche(`M${x + 30},-30Q${x + 49},-62 ${x + 68},-30Z`, INK) : z.kiste(x + 26, -56, 44, 26, WEISS, z.I) + z.zug(`M${x + 20},-54L${x + 48},-74L${x + 76},-54`)); } for (let i = 0; i < 10; i++) l += `M${(s < 0 ? -298 : 12) + i * 30.5},-98h12M${(s < 0 ? -298 : 12) + i * 30.5},-12h12`; return t + z.zug(l, 7, WEISS); };
      return z.gruppe(teil(-1), { x: -26 * u, y: 0, dreh: 4 * u }) + z.gruppe(teil(1), { x: 26 * u, y: 0, dreh: -4 * u });
    } },
  girlande: { zweck: "Girlande mit Wimpeln", gruppe: "schnur", b: 330, h: 100, griff: "vorn", werte: {},
    zeichne(z, o) { let s = ""; const y = x => -92 + 34 * (1 - (x / 160) ** 2); for (let i = 0; i < 6; i++) { const a = -150 + i * 51, b = a + 45; s += z.eck([[a, y(a)], [b, y(b)], [(a + b) / 2, (y(a) + y(b)) / 2 + 50]], i === 3 && o.gruen ? GRUEN : i % 2 ? INK : WEISS); } let d = ""; for (let x = -165; x <= 165; x += 15) d += `${x > -165 ? "L" : "M"}${x},${y(x)}`; return s + z.zug(d, z.A); } },

  /* ---- Geräte ---------------------------------------------------------- */
  drucker: { zweck: "Drucker: Blatt kommt vorn heraus (blatt), beide Papierfächer heben sich wie Hände (arme), er rattert (laut); nimmt oben Papier auf", gruppe: "geraete", b: 270, h: 170, griff: "vorn", auf: [-150, -100, 100], in: [-120, 150], schrift: [0, -100, 150, 40], werte: { blatt: 0, arme: 0, laut: 0 },
    zeichne(z, o) {
      const b = klemm(o.blatt), a = weich(klemm(o.arme)), lt = o.laut > 0.05, zit = lt ? 3 * o.laut * Math.sin((o.f || 0) * 2.1) : 0;
      const arm = s => z.gruppe(z.eck([[0, -8], [s * 66, -8], [s * 66, 8], [0, 8]]) + z.zug(`M${s * 18},0H${s * 52}`), { x: s * 112, y: -64, dreh: -s * 64 * a });
      const hinten = z.gruppe(arm(-1) + arm(1) + z.eck([[-82, -150], [82, -150], [74, -166], [-74, -166]], INK), { x: 0, y: zit });
      const vorn = z.kiste(-112, -150, 224, 124) + z.kiste(-112, -150, 224, 34, INK) + z.ring(84, -133, 6, z.GRUEN, 0) + (o.text ? z.text(o.text, 0, -92, 190, 30) : z.zug("M-88,-100H-30M-88,-86H-46")) + z.kiste(-74, -66, 148, 16, INK) + (b > 0.02 ? z.eck([[-60, -58], [60, -58], [60 + 6 * b, -58 + 56 * b], [-60 - 6 * b, -58 + 56 * b]]) + (b > 0.5 ? z.zug(`M-44,${-58 + 20 * b}H36M-44,${-58 + 36 * b}H44`) : "") : "") + z.kiste(-98, -26, 44, 26, INK) + z.kiste(54, -26, 44, 26, INK);
      return [hinten, z.gruppe(vorn, { x: 0, y: zit }) + (lt ? z.zug("M-150,-160l-22,-14M-146,-126h-26M150,-160l22,-14M146,-126h26", z.A) : "")];
    } },
  foehn: { zweck: "Föhn, bläst nach links (an)", gruppe: "geraete", b: 170, h: 150, griff: "stiel", an: [30, -34], werte: { an: 0 },
    zeichne(z, o) { const f = (o.f || 0) * 7 % 40, w = o.an > 0.1 ? z.zug([0, 1, 2].map(i => `M-104,${-132 + i * 22}q-14,-9 -28,0t-28,0h${-6 - (f + i * 13) % 22}`).join(""), z.A) : ""; return w + z.eck([[14, -92], [48, -92], [42, 0], [16, 0]]) + z.zug("M20,-62H42") + z.form("M-60,-140H36Q80,-136 80,-108T36,-76H-60Z") + z.kiste(-90, -136, 32, 56, INK) + z.ring(36, -108, 17, z.GRUEN) + z.ring(36, -108, 5, INK, 0) + kabel(z, "M28,0Q28,24 64,18"); } },
  fuehler: { zweck: "Messfühler am Stab, steckt in Erde oder Papier und meldet ein Wort; schloss hängt ein Schloss daran, größer als er", gruppe: "geraete", b: 180, h: 250, griff: "stiel", an: [0, -60], werte: { schloss: 0 },
    zeichne(z, o) {
      const v = weich(klemm(o.schloss)); return z.eck([[-7, -150], [7, -150], [7, -22], [0, 0], [-7, -22]], INK) + z.zug("M-58,-226q-16,-16 0,-32M58,-226q16,-16 0,-32M-78,-216q-28,-26 0,-52M78,-216q28,-26 0,-52", z.I) + z.kiste(-86, -218, 172, 74, INK) + z.kiste(-76, -208, 152, 54, o.gruen ? GRUEN : WEISS, 0) + z.text(o.text, 0, -180, 142, 40) +
        (v > 0.02 ? z.gruppe(z.zug("M-46,-120V-160Q-46,-206 0,-206T46,-160V-120", 26) + z.zug("M-46,-120V-160Q-46,-206 0,-206T46,-160V-120", 26 - 2 * z.A, WEISS) + z.kiste(-84, -128, 168, 136, INK) + z.ring(0, -72, 15, WEISS, 0) + z.eck([[-7, -66], [7, -66], [12, -28], [-12, -28]], WEISS, 0), { x: 26, y: -8 - 60 * (1 - v), sx: 0.4 + 0.3 * v, sy: 0.4 + 0.3 * v }) : "");
    } },
  stethoskop: { zweck: "Stethoskop, das runde Ende hört ab", gruppe: "geraete", b: 130, h: 150, griff: "stiel", an: [-12, -96], werte: {},
    zeichne: (z, o) => kabel(z, "M-42,-150Q-46,-96 -18,-84Q6,-74 6,-40Q6,-4 40,-10T50,-40") + kabel(z, "M20,-150Q26,-96 -4,-84") + z.zug("M-42,-150l-12,-10M20,-150l12,-10", 12) + z.ring(48, -46, 25, o.gruen ? GRUEN : WEISS) + z.ring(48, -46, 12, INK, 0) },
  pflaster: { zweck: "Pflaster zum Aufkleben", gruppe: "geraete", b: 124, h: 46, griff: "vorn", duenn: true, werte: {},
    zeichne: (z, o) => z.form("M-46,-46H46Q62,-46 62,-23T46,0H-46Q-62,0 -62,-23T-46,-46Z", o.gruen ? GRUEN : WEISS) + z.kiste(-22, -46, 44, 46) + z.zug("M-10,-32v.1M8,-32v.1M-10,-14v.1M8,-14v.1M-44,-30v.1M-44,-16v.1M44,-30v.1M44,-16v.1", 6) },
  ziffer: { zweck: "Ziffer oder Buchstabe mit Augen, sieht nach links oder rechts (blick -1 bis 1)", gruppe: "schilder", b: 130, h: 200, griff: "vorn", werte: { blick: 0, froh: 0 },
    zeichne(z, o) {
      const t = String(o.text ?? "8"), b = klemm(o.blick, -1, 1), zieh = (dx, dy, f, w) => z.text(t, dx, -120 + dy, 200, 232, { art: "zilla", farbe: f }).replace(/<text /g, `<text style="font-variant-numeric:lining-nums" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" `), auge = x => z.ring(x, -168, 25) + z.ring(x + 10 * b, -166 + (b ? 0 : -3), 10.5, INK, 0) + z.ring(x + 10 * b + 3, -170, 3.4, WEISS, 0);
      let s = ""; for (const i of [12, 9, 6, 3]) s += zieh(i, i * 0.5, INK, z.A); return s + zieh(0, 0, z.GRUEN, z.A) + auge(-24) + auge(26);
    } },
  knopf: { zweck: "Knopf mit Wort, für Bildschirm oder Gerät; druck drückt ihn ein", gruppe: "geraete", b: 190, h: 74, griff: "fest", werte: { druck: 0 },
    zeichne(z, o) { const d = 10 * klemm(o.druck); return z.kiste(-95 + 8, -74 + 8, 190, 74, INK) + z.gruppe(z.kiste(-95, -74, 190, 74, o.gruen ? GRUEN : WEISS) + z.text(o.text, 0, -36, 168, 44), { x: d * 0.8, y: d * 0.8 }); } },
  grossschirm: { zweck: "großer Bildschirm mit Fensterleiste, Platz für Knopf, Karte oder Formular", gruppe: "geraete", b: 700, h: 470, griff: "fest", an: [0, -250], schrift: [0, -260, 600, 300], werte: {},
    zeichne: (z, o) => z.eck([[-50, -60], [50, -60], [62, -16], [-62, -16]], INK) + z.kiste(-120, -16, 240, 16, INK) + z.kiste(-350, -470, 700, 416, INK) + z.kiste(-330, -450, 660, 376, WEISS, 0) + z.zug("M-330,-408H330") + z.kiste(-318, -440, 20, 20, INK, 0) + z.kiste(-288, -440, 20, 20, WEISS, z.I) + z.kiste(-258, -440, 20, 20, WEISS, z.I) + (o.text ? z.text(o.text, 30, -430, 420, 28) : "") },
  tropfglas: { zweck: "Glas, füllt sich Tropfen für Tropfen (voll 0 bis 1, am besten gleichmaessig)", gruppe: "essen", b: 190, h: 270, griff: "vorn", werte: { voll: 0 },
    zeichne(z, o) {
      const N = 12, v = klemm(o.voll) * N, i = Math.floor(v), u = v - i, lauft = v > 0.001 && v < N - 0.001, H = 222, stand = (i + (lauft ? weich((u - 0.82) / 0.18) : 0)) / N * H * 0.93, ob = -14 - stand;
      const y = misch(-560, ob, klemm(u / 0.82) ** 2), welle = lauft && u > 0.82 ? 5 * Math.sin((u - 0.82) * 40) : lauft && i ? 4 * Math.exp(-u * 6) * Math.sin(u * 30) : 0;
      const tropfen = lauft && u < 0.84 ? z.form(`M0,${y - 34}C16,${y - 12} 16,${y + 2} 0,${y + 2}S-16,${y - 12} 0,${y - 34}Z`, INK, 0) : "";
      let mo = ""; for (let q = ob + 16; q < -18; q += 11) { const bb = 80 + (q + 14) * -0.055; mo += `M${-bb + 6},${q}Q${-bb / 2},${q - 5} 0,${q}T${bb - 6},${q}`; }
      return [tropfen, (stand > 2 ? z.form(`M${-81 + ob * 0.06},${ob}Q${-40},${ob - welle} 0,${ob}T${81 - ob * 0.06},${ob}L80,-14H-80Z`, o.gruen ? GRUEN : WEISS) + z.zug(mo, 3) : "") + z.zug("M-95,-270L-82,-6H82L95,-270", z.A + 3) + z.kiste(-84, -12, 168, 12, INK) + z.zug("M-74,-236L-68,-120")];
    } },

  /* ---- Kisten ---------------------------------------------------------- */
  bauplankiste: { zweck: "Kiste mit Bauplan außen, Deckel öffnet sich ohne Werkzeug; eigen: true ist das Gegenstück ohne Plan, mit eigenwilligem Verschluss, der leuchtet", gruppe: "behaelter", b: 300, h: 220, griff: "vorn", in: [-150, 240], werte: { offen: 0, dreh: 0 },
    zeichne(z, o) {
      const u = weich(klemm(o.offen)), deckel = u > 0.02 ? z.eck([[-158, -194], [158, -194], [158 - 18 * u, -220 - 96 * u], [-158 + 18 * u, -220 - 96 * u]], u > 0.4 ? z.RASTER : INK) + z.kiste(-158 + 18 * u, -220 - 96 * u - 12, 316 - 36 * u, 14, INK) : z.kiste(-158, -220, 316, 26, INK), hinten = u > 0.05 ? z.eck([[-150, -194], [150, -194], [136, -212], [-136, -212]], INK) : "";
      if (o.eigen) { const w = o.dreh * 360, st = [0, 1, 2, 3, 4, 5, 6].map(i => z.gruppe(z.kiste(-9, -54, 18, 20, INK, 0), { x: 0, y: -100, dreh: w + i * 360 / 7 })).join(""), glanz = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = (i * 45 + 22) * RAD, r = 92 + 8 * Math.sin((o.f || 0) / 6 + i); return `M${84 * Math.cos(a)},${-100 + 84 * Math.sin(a)}L${(r + 10) * Math.cos(a)},${-100 + (r + 10) * Math.sin(a)}`; }).join("");
        return [hinten + deckel, z.kiste(-150, -194, 300, 194) + st + z.ring(0, -100, 44, o.gruen ? GRUEN : WEISS) + z.gruppe(z.eck([[-22, 14], [-14, -16], [0, -4], [14, -20], [22, 14], [4, 8], [-6, 18]], INK, 0), { x: 0, y: -100, dreh: w }) + z.zug(glanz, z.I) + z.zug("M-134,-178h22M-134,-178v22M134,-16h-22M134,-16v-22")]; }
      return [hinten + deckel, z.kiste(-150, -194, 300, 194) + z.kiste(-116, -170, 176, 148, o.gruen ? GRUEN : WEISS, z.I) + z.zug("M-92,-60V-116L-28,-146L36,-116V-60ZM-92,-116H36M-28,-146V-60M-92,-44H36M-92,-52v16M36,-52v16") + (o.text ? z.text(o.text, 104, -96, 74, 80) : z.zug("M84,-150H128M84,-130H128M84,-110H112")) + z.kiste(-22, -202, 44, 18)];
    } },
  muenzkasten: { zweck: "Münzkasten mit Schlitz, hängt an vier Schrauben; lose: er wird abgeschraubt", gruppe: "behaelter", b: 160, h: 200, griff: "vorn", werte: { lose: 0 },
    zeichne(z, o) { const v = klemm(o.lose), sch = (x, y, i) => { const u = klemm(v * 4 - i); return u > 0.98 ? z.ring(x, y, 5, INK, 0) : z.gruppe(z.ring(0, 0, 11) + z.zug("M-7,0H7"), { x, y, dreh: 200 * u, sx: 1 + 0.25 * u, sy: 1 + 0.25 * u }); }; return z.kiste(-80, -200, 160, 200) + z.kiste(-40, -164, 80, 16, INK) + z.text(o.text ?? "MÜNZEN", 0, -118, 132, 36) + z.kiste(-44, -78, 88, 46, INK) + z.kiste(-34, -68, 68, 26, WEISS, 0) + sch(-62, -182, 0) + sch(62, -182, 1) + sch(62, -18, 2) + sch(-62, -18, 3); } },
  klebepaket: { zweck: "vorbildlich verklebtes Paket ohne Anfang; lasche zeigt später, wo man zieht (text), offen klappt es auf", gruppe: "behaelter", b: 300, h: 210, griff: "vorn", in: [-150, 260], werte: { lasche: 0, offen: 0 },
    zeichne(z, o) {
      const l = weich(klemm(o.lasche)), u = weich(klemm(o.offen)), kl = s => z.gruppe(z.eck([[0, -8], [s * 146, -8], [s * 146, 8], [0, 8]]), { x: s * 150, y: -202, dreh: s * (180 - 128 * u) * (s < 0 ? 1 : 1) });
      const hinten = u > 0.03 ? z.eck([[-150, -210], [150, -210], [132, -232], [-132, -232]], INK) + z.gruppe(z.kiste(-146, -9, 146, 16), { x: -150 + 146 * (1 - u), y: -210, dreh: 62 * u }) + z.gruppe(z.kiste(0, -9, 146, 16), { x: 150 - 146 * (1 - u), y: -210, dreh: -62 * u }) : "";
      const band = u > 0.03 ? "" : z.kiste(-34, -210, 68, 210, z.RASTER, z.I) + z.kiste(-150, -124, 300, 44, z.RASTER, z.I);
      const reiter = l > 0.02 ? z.gruppe(z.kiste(-88, -34, 176, 68, o.gruen ? GRUEN : WEISS) + z.text(o.text ?? "HIER ÖFFNEN", 0, 0, 160, 54), { x: 40, y: -164 + 28 * u, dreh: -5 + 14 * u, sx: l, sy: l }) : "";
      return [hinten, z.kiste(-150, -210, 300, 210) + band + z.zug("M96,-28V-62M84,-50l12,-14l12,14") + reiter];
    } },
  sockenkiste: { zweck: "Kiste mit einzelnen Socken", gruppe: "behaelter", b: 240, h: 150, griff: "vorn", werte: {},
    zeichne(z, o) { const so = (x, dr, f, m) => z.gruppe(z.form("M-17,60V-22Q-17,-44 4,-44H38Q56,-40 54,-24T36,-10H17V60Z", f) + z.zug("M34,-44Q26,-28 38,-10M-17,-14Q2,-12 6,-30" + (m ? "M-17,8H17M-17,24H17" : ""), z.I, f === INK ? WEISS : INK), { x, y: -130, dreh: dr }); return so(-72, -14, WEISS, 1) + so(-18, 8, INK) + so(38, -6, o.gruen ? GRUEN : WEISS) + so(82, 16, WEISS, 1) + z.kiste(-120, -96, 240, 96) + (o.text ? z.text(o.text, 0, -47, 200, 48) : z.zug("M-96,-66H96M-96,-34H96")); } },
  feldermaske: { zweck: "Maske zum Aufsetzen: sieben Eingabefelder statt der Augenlöcher; voll: so viele sind ausgefüllt", gruppe: "schilder", b: 190, h: 230, griff: "vorn", an: [0, -20], duenn: true, werte: { voll: 0 },
    zeichne(z, o) {
      const v = Math.round(klemm(o.voll, 0, 7)); let s = z.eck([[-95, -230], [95, -230], [95, -70], [52, 0], [-52, 0], [-95, -70]]) + z.kiste(-95, -230, 190, 30, INK) + z.zug("M-95,-140l-16,-10M95,-140l16,-10", z.A);
      [[-78, -188, 72], [6, -188, 72], [-78, -152, 156], [-78, -116, 72], [6, -116, 72], [-78, -80, 156], [-46, -44, 92]].forEach(([x, y, b], i) => { s += z.kiste(x, y, b, 25, i === 6 && o.gruen ? GRUEN : WEISS) + (i < v ? z.zug(`M${x + 10},${y + 13}H${x + b - 12}`, z.I + 2) : z.zug(`M${x + 9},${y + 6}V${y + 19}`)); }); return s;
    } },
  klappertastatur: { zweck: "Tastatur, liegt; laut: die Tasten springen, je Schritt eine Runde (0 bis 12)", gruppe: "geraete", b: 330, h: 78, griff: "vorn", werte: { laut: 0 },
    zeichne(z, o) {
      const n = Math.max(o.laut, 0), u = klemm(n); let s = "";
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - (r === 2 ? 4 : 0); i++) { const breit = r === 2 && i === 2, x = -148 + r * -4 + (r === 2 && i > 2 ? i + 4 : i) * 33, hoch = u * 30 * Math.max(0, Math.sin(n * 2.6 + i * 2.4 + r * 1.7)); s += z.kiste(x, -72 + r * 19 - hoch, breit ? 158 : 26, 17, r === 1 && i === 4 && o.gruen ? GRUEN : INK, 0); }
      return z.eck([[-156, -78], [156, -78], [165, -14], [165, 0], [-165, 0], [-165, -14]]) + z.zug("M-165,-14H165") + s;
    } },
  leichtformular: { zweck: "Bildschirm mit Formular: Schrift wächst (schrift 0 bis 1), Sätze werden kürzer (kurz 0 bis 1), der Lautsprecher liest vor (laut 0 bis 1); text und kurztext in den Feldern", gruppe: "geraete", b: 560, h: 470, griff: "fest", an: [0, -250], werte: { schrift: 0, kurz: 0, laut: 0 },
    zeichne(z, o) {
      const a = weich(o.schrift), k = weich(o.kurz), l = klemm(o.laut), H = 46 + 62 * a, n = a > 0.75 ? 2 : a > 0.3 ? 3 : 5, dick = 6 + 9 * a; let s = z.kiste(-40, -50, 80, 40) + z.kiste(-110, -14, 220, 14, INK) + z.kiste(-280, -470, 560, 424, INK) + z.kiste(-262, -452, 524, 388, WEISS, 0);
      for (let i = 0; i < n; i++) { const y = -428 + i * (372 / n), lang = misch(390 - 60 * (i % 2), 190 - 50 * (i % 2), k); s += k > 0.9 && a > 0.75 ? z.text((o.worte || ["NAME", "ORT"])[i], -75, y + 30, 330, 58, { links: true }) : z.zug(`M-236,${y}h${lang}` + (k < 0.5 ? `M-236,${y + dick + 9}h${lang * 0.7}` : ""), dick); s += z.kiste(-240, y + 26 + 44 * a, 380, Math.min(H, 372 / n - 42 - 32 * a)); }
      const w = [0, 1, 2].filter(i => l * 3 > i + 0.4).length;
      return s + z.gruppe(z.eck([[-34, -18], [-12, -18], [16, -44], [16, 44], [-12, 18], [-34, 18]], o.gruen ? GRUEN : INK), { x: 212, y: -140 }) + (w ? z.zug([0, 1, 2].slice(0, w).map(i => `M${318 + i * 26},${-170 - i * 22}q${22 + i * 8},${40 + i * 22} 0,${80 + i * 44}`).join(""), z.A) : "");
    } },
  handylinie: { zweck: "Handy aus der Nähe, eine Linie läuft von Haltestelle zu Haltestelle (linie 0 bis 1), an jeder erscheint eine Uhrzeit; zeiten: vier Angaben", gruppe: "geraete", b: 300, h: 560, griff: "fest", an: [0, -280], werte: { linie: 0 },
    zeichne(z, o) {
      const P = [[-78, -96], [-78, -210], [-10, -300], [-10, -424]], w = o.zeiten || ["8:12", "8:20", "8:31", "8:44"], L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), ganz = L.reduce((a, b) => a + b, 0); let rest = klemm(o.linie) * ganz, d = `M${P[0]}`, da = 1;
      for (let i = 0; i < L.length && rest > 0; i++) { const q = Math.min(1, rest / L[i]), a = P[i], b = P[i + 1]; d += `L${misch(a[0], b[0], q)},${misch(a[1], b[1], q)}`; rest -= L[i]; if (q >= 0.999) da = i + 2; }
      return z.kiste(-150, -560, 300, 560, INK) + z.kiste(-132, -510, 264, 462, WEISS, 0) + z.kiste(-26, -34, 52, 16, WEISS, 0) + z.zug("M-132,-160H-104M-52,-160H132M-132,-352H-36M16,-352H132M66,-510V-352M40,-160V-48", z.I) + (d.includes("L") ? z.zug(d, 13, o.gruen ? GRUEN : INK) : "") +
        P.map(([x, y], i) => z.ring(x, y, 15, WEISS) + (i < da ? z.kiste(x + 26, y - 23, 104, 46) + z.text(w[i], x + 78, y, 92, 36) : "")).join("");
    } },
  hundeleine: { zweck: "zusammengelegte Hundeleine mit Handschlaufe und Karabiner", gruppe: "geraete", b: 200, h: 60, griff: "vorn", an: [0, -30], werte: {},
    zeichne(z) {
      const zug = d => z.zug(d, 13) + z.zug(d, 13 - 2 * z.A + 1, WEISS);
      return zug("M-20,-12C-70,-60 -100,-30 -72,-14S-10,-12 -4,-18") + zug("M-30,-12C-50,-52 40,-62 48,-32S-20,-6 -26,-18S20,-48 34,-24S52,-10 66,-12") + z.kiste(62, -20, 14, 16, INK) + z.zug("M76,-12h7M99,-4C90,2 82,-4 84,-13S98,-24 103,-13", z.A * 1.6);
    } },
  spielfigur: { zweck: "Spielfigur vom Brettspiel, eckig", gruppe: "bild", b: 70, h: 130, griff: "stiel", an: [0, -60], werte: {},
    zeichne(z, o) { const f = o.schwarz ? INK : o.gruen ? GRUEN : WEISS; return z.eck([[-35, 0], [35, 0], [35, -14], [16, -30], [11, -78], [-11, -78], [-16, -30], [-35, -14]], f) + z.eck([[-14, -78], [14, -78], [25, -92], [25, -114], [12, -130], [-12, -130], [-25, -114], [-25, -92]], f) + z.zug("M-30,-14H30", z.I, o.schwarz ? WEISS : INK); } }
});
}
