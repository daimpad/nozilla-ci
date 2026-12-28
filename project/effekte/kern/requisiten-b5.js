/* Requisiten für Spiel und Weg, Küche, Verwaltung und Karte. Aufbau: requisit.js, Liste: KATALOG-REQUISITEN.md */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), misch = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180, weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };
/* gerundet, weil der Stift keine Zahlen mit Exponent liest */
const sin = w => Math.round(Math.sin(w) * 1e4) / 1e4, cos = w => Math.round(Math.cos(w) * 1e4) / 1e4;
/* Münze von der Seite, leicht von oben gesehen: Rand mit Rillen, oben die Fläche */
const muenze = (z, x, y, fuell = WEISS) => { let d = ""; for (const v of [-24, -13, 0, 13, 24]) d += `M${x + v},${y - 1.5 + 9 * Math.sqrt(1 - (v / 36) ** 2)}v-7`; return z.form(`M${x - 36},${y - 13}V${y}C${x - 34},${y + 13} ${x + 34},${y + 13} ${x + 36},${y}V${y - 13}Z`, fuell) + z.zug(d, 3) + z.oval(x, y - 13, 36, 10, fuell); };

Object.assign(REQUISIT, {
  muenzen: { zweck: "Münzen: ein Stapel, der wächst, oder flach in Reihen (reihen: Münzen je Reihe); weg: so viele rücken aus der letzten Reihe nach rechts", gruppe: "geraete", b: 74, h: 88, griff: "vorn", werte: { anzahl: 5, weg: 0 },
    hoch: o => o.reihen ? Math.ceil(Math.max(o.anzahl, 1) / o.reihen) * 40 : 20 + 13 * Math.max(Math.round(o.anzahl), 1), breit: o => o.reihen ? o.reihen * 40 : 74,
    zeichne(z, o) {
      const n = Math.max(Math.round(o.anzahl), 0); let s = "";
      if (!o.reihen) { for (let i = 0; i < n; i++) s += muenze(z, (zufall(i * 7 + 3) - 0.5) * 7, -11 - i * 13, i === n - 1 ? z.GRUEN : WEISS); return s; }
      const zl = Math.ceil(n / o.reihen), w = klemm(o.weg, 0, n), a = o.reihen;
      for (let i = 0; i < n; i++) { const r = Math.floor(i / a), c = i % a, los = weich(klemm(w - (n - 1 - i))), x = (c - (a - 1) / 2) * 40 + los * 150, y = -zl * 40 + r * 40 + 20; s += z.ring(x, y, 16, los > 0 ? z.GRUEN : WEISS, z.I) + z.zug(`M${x},${y - 6}v12`, z.I); }
      return s;
    } },
  thermoskanne: { zweck: "Thermoskanne mit Becher als Deckel", gruppe: "essen", b: 84, h: 168, griff: "stiel", an: [40, -78], werte: { offen: 0 },
    zeichne: (z, o) => z.zug("M26,-112H48V-46H26", z.A + 7) + z.zug("M26,-112H48V-46H26", 3, WEISS) + z.eck([[-28, -118], [28, -118], [32, -104], [32, 0], [-32, 0], [-32, -104]], INK) + z.kiste(-32, -86, 64, 44) + z.zug("M-32,-14H32", z.I, WEISS) + z.kiste(-19, -130, 38, 13) +
      z.gruppe(z.eck([[-24, 0], [24, 0], [19, -36], [-19, -36]]) + z.zug("M-22,-11H22"), { x: 62 * weich(o.offen), y: -130 + 130 * weich(o.offen), dreh: 180 * weich(o.offen) * 0 }) },
  kissen: { zweck: "Kopfkissen; samt: true ist das flache Samtkissen mit Quasten, auf dem etwas liegt", gruppe: "moebel", b: 180, h: 112, griff: "vorn", auf: [-58], werte: {},
    hoch: o => o.samt ? 58 : 112,
    zeichne(z, o) {
      if (o.samt) { const q = (x, y, w) => z.gruppe(z.zug("M0,0V10", z.A) + z.eck([[-6, 10], [6, 10], [10, 30], [-10, 30]], WEISS, z.I) + z.zug("M-3,14L-4,28M3,14L4,28", 2.5), { x, y, dreh: w }); return q(-96, -58, 118) + q(96, -58, -118) + q(-108, -6, 62) + q(108, -6, -62) + z.form("M-96,-58Q-50,-66 0,-62T96,-58Q94,-30 108,-6Q50,2 0,0T-108,-6Q-94,-30 -96,-58Z", INK) + z.zug("M-82,-48Q-66,-42 -58,-30M82,-48Q66,-42 58,-30M-94,-12Q-76,-16 -68,-24M94,-12Q76,-16 68,-24M-26,-46Q0,-34 26,-46", z.I, WEISS); }
      return z.form("M-90,-112Q-70,-98 0,-101T90,-112Q78,-90 80,-56T90,0Q70,-13 0,-10T-90,0Q-78,-24 -80,-56T-90,-112Z") + z.zug("M-76,-96Q-62,-88 -52,-74M76,-96Q62,-88 52,-74M-76,-16Q-62,-24 -54,-36M76,-16Q62,-24 54,-36M-20,-62Q0,-46 22,-60") + z.zug("M-56,-96L-56,-15", 2.5);
    } },
  ball: { zweck: "Ball, rollt: Das Muster dreht mit", gruppe: "draussen", b: 76, h: 76, griff: "vorn", werte: { dreh: 0 }, faehrt: true,
    zeichne: (z, o) => z.ring(0, -38, 38, z.GRUEN) + z.gruppe(z.form("M-17,-34C-4,-14 -4,14 -17,34C-25,30 -32,22 -35.5,12.5C-28,4 -28,-4 -35.5,-12.5C-32,-22 -25,-30 -17,-34Z", INK, 0) + z.zug("M17,-34C4,-14 4,14 17,34M-9.5,0H9.5M37,-7C30,-4 30,4 37,7"), { x: 0, y: -38, dreh: o.dreh + (o.weg || 0) / 38 * 57 }) + z.ring(0, -38, 38, "none") },
  stecknadel: { zweck: "Stecknadel mit rundem Kopf; kopf: voll, leer oder raster", gruppe: "papier", b: 48, h: 150, griff: "stiel", an: [0, -62], werte: {},
    zeichne: (z, o) => z.zug("M0,-100V-2", z.A + 1) + z.form("M-3,-24L0,0L3,-24Z", INK, 2) + z.ring(0, -124, 24, z.GRUEN !== WEISS ? z.GRUEN : o.kopf === "leer" ? WEISS : o.kopf === "raster" ? z.RASTER : INK) + z.zug("M-12,-132Q-8,-141 2,-141", z.I, z.GRUEN !== WEISS || o.kopf === "leer" || o.kopf === "raster" ? INK : WEISS) },
  flieger: { zweck: "Papierflieger, Spitze rechts; falte: 0 ist noch das Blatt, 1 der fertige Flieger", gruppe: "papier", b: 184, h: 84, griff: "vorn", an: [-46, -20], werte: { falte: 1 },
    hoch: o => o.falte < 0.34 ? 124 : o.falte < 0.67 ? 104 : 84,
    zeichne(z, o) {
      if (o.falte < 0.34) return z.kiste(-88, -124, 176, 124) + z.text(o.text, 0, -84, 150, 44) + z.zeilen(-66, -46, 132, 2, 18) + (o.falte > 0.1 ? z.zug("M88,-62H-88M88,-62L26,-124M88,-62L26,0", 3) : "");
      if (o.falte < 0.67) return z.eck([[92, -52], [36, -104], [-88, -104], [-88, 0], [36, 0]]) + z.eck([[92, -52], [36, -104], [36, -52]], WEISS) + z.eck([[92, -52], [36, 0], [36, -52]], WEISS) + z.zug("M36,-52H-88");
      return z.eck([[94, -38], [-66, -84], [-52, -50]]) + z.eck([[94, -38], [-52, -50], [-44, 0]], INK) + z.eck([[94, -38], [-52, -50], [-92, -18]], z.GRUEN) + z.zug("M58,-37L-58,-27");
    } },
  wanderkarte: { zweck: "Wanderkarte, wird aufgefaltet: Weg, Bäume, Berg; schlucht zeichnet sich ein", gruppe: "papier", b: 380, h: 220, griff: "vorn", duenn: true, werte: { auf: 1, schlucht: 0 }, breit: o => misch(100, 380, klemm(o.auf)),
    zeichne(z, o) {
      const u = klemm(o.auf), n = 4, b = misch(100, 380, u) / n, t = 22 * (1 - u) * (u > 0.03 ? 1 : 0); let s = "";
      if (u < 0.04) return z.kiste(-50, -220, 100, 220) + z.zug("M42,-212V-8", 2.5) + z.kiste(-40, -206, 74, 60, INK) + z.eck([[-32, -154], [-10, -192], [2, -172], [10, -184], [26, -154]], WEISS, 0) + z.text(o.text, -3, -112, 78, 44) + z.zeilen(-38, -66, 70, 3, 16);
      for (let i = 0; i < n; i++) { const x = -b * n / 2 + i * b, l = i % 2 ? t : 0, r = i % 2 ? 0 : t; s += z.eck([[x, -220 + l], [x + b, -220 + r], [x + b, -r * 0.6], [x, -l * 0.6]], i % 2 && u < 0.9 ? z.RASTER : WEISS, u < 0.95 ? z.A : z.I); }
      if (u < 0.7) return s;
      const g = misch(0.8, 1, (u - 0.7) / 0.3), baum = (x, y) => z.eck([[x - 11, y], [x, y - 28], [x + 11, y]], INK, 0) + z.zug(`M${x},${y}v7`);
      const c = klemm(o.schlucht), P = [[40, -212], [52, -178], [36, -150], [56, -118], [44, -86], [62, -52], [50, -10]]; let k = "";
      if (c > 0.02) { const m = c * (P.length - 1), i = Math.min(Math.floor(m), P.length - 2), e = m - i, q = [...P.slice(0, i + 1), [misch(P[i][0], P[i + 1][0], e), misch(P[i][1], P[i + 1][1], e)]]; k = z.form("M" + q.map(p => p.join(",")).join("L") + "L" + [...q].reverse().map(([x, y], j) => `${x + (j ? 22 : 8)},${y}`).join("L") + "Z", INK); }
      const inhalt = z.eck([[-166, -132], [-128, -196], [-108, -166], [-92, -186], [-60, -132]], WEISS) + z.zug("M-140,-176l12,10l12,-8", 3) + baum(-20, -160) + baum(6, -150) + baum(122, -146) + baum(150, -158) + baum(-140, -24) + baum(-112, -30) + baum(128, -26) +
        `<g stroke-dasharray="${z.q(15)} ${z.q(12)}">${z.zug("M-172,-88C-120,-116 -76,-52 -20,-78S70,-120 104,-84S150,-66 172,-96", z.A + 2)}</g>` + z.zug("M160,-112l24,24m0,-24l-24,24", z.A + 2) + k;
      return s + (u >= 0.95 ? z.kiste(-190, -220, 380, 220, "none") : "") + z.gruppe(inhalt, { sx: g * misch(100, 380, u) / 380 / g });
    } },
  modell: { zweck: "Modell aus Pappe mit aufgemaltem Knopf; steht 0 bis 1 richtet es sich aus der Skizze auf, druck drückt den Knopf ein", gruppe: "geraete", b: 170, h: 150, griff: "vorn", an: [0, -40], knopf: [44, -46], werte: { steht: 1, druck: 0 },
    hoch: o => misch(30, 150, klemm(o.steht)),
    zeichne(z, o) {
      const u = weich(klemm(o.steht)), h = 118 * u;
      const vorn = z.kiste(-70, -118, 140, 118) + z.kiste(-56, -102, 76, 62, WEISS, z.I) + (o.text ? z.text(o.text, -18, -71, 66, 48) : z.zug("M-44,-86h50M-44,-72h36M-44,-58h44", 3)) + z.zug("M36,-92l20,-3M37,-80l18,-2", 3) +
        z.ring(44, -46, 15 - 3 * klemm(o.druck), o.druck > 0.5 ? z.RASTER : WEISS, z.I) + z.zug("M39,-46h10", 3) + z.eck([[-80, -124], [-46, -130], [-44, -112], [-78, -106]], WEISS, z.I) + z.eck([[40, -14], [76, -22], [80, -6], [44, 2]], WEISS, z.I) + z.zug("M-54,-20l70,2", 3);
      let w = ""; for (let i = 0; i < 14; i++) w += `${i ? "L" : "M"}${74 + (i % 2 ? 14 : 4)},${-h * 0.99 - 16 * u + i * (h / 13)}`;
      return z.eck([[-70, -h], [-52, -h - 26 * u - 4], [90, -h - 26 * u - 4], [70, -h]], WEISS) + z.eck([[70, -h], [90, -h - 26 * u - 4], [90, -18 * u], [70, 0]], WEISS) + (u > 0.4 ? z.zug(w, 2.5) : "") + z.gruppe(vorn, { sy: Math.max(u, 0.05) }) + (u > 0.9 ? z.zug("M6,-146V-176", z.A) + z.eck([[6, -178], [36, -168], [6, -156]], z.GRUEN, z.I) : "");
    } },
  eieruhr: { zweck: "Eieruhr für den Tisch, der Zeiger läuft auf 0; zeit in Minuten", gruppe: "geraete", b: 116, h: 124, griff: "vorn", an: [0, -62], werte: { zeit: 15 },
    zeichne(z, o) {
      let d = ""; for (let i = 0; i < 12; i++) { const a = i * 30 * RAD, l = i % 3 ? 34 : 29; d += `M${40 * sin(a)},${-66 - 40 * cos(a)}L${l * sin(a)},${-66 - l * cos(a)}`; }
      const w = klemm(o.zeit, 0, 60) * 6, p = [], m = Math.max(1, Math.ceil(w / 12)); for (let i = 0; i <= m; i++) { const a = w * i / m * RAD; p.push(`${26 * sin(a)},${-66 - 26 * cos(a)}`); }
      return z.kiste(-14, -124, 28, 14, INK) + z.eck([[-40, -114], [40, -114], [58, -12], [58, 0], [-58, 0], [-58, -12]], INK) + z.ring(0, -66, 46, WEISS) + (w > 1 ? z.form(`M0,-66L${p.join("L")}Z`, z.GRUEN !== WEISS ? z.GRUEN : z.RASTER, z.I) : "") + z.zug(d) + z.zug(`M0,-66L${36 * sin(w * RAD)},${-66 - 36 * cos(w * RAD)}`, z.A + 3) + z.ring(0, -66, 7, INK, 0);
    } },
  kompass: { zweck: "Kompass, die Nadel dreht sich; nadel in Grad", gruppe: "geraete", b: 140, h: 166, griff: "vorn", an: [0, -70], werte: { nadel: 30 },
    zeichne(z, o) {
      let d = ""; for (let i = 0; i < 24; i++) if (i % 6) { const a = i * 15 * RAD, l = i % 2 ? 47 : 43; d += `M${52 * sin(a)},${-70 - 52 * cos(a)}L${l * sin(a)},${-70 - l * cos(a)}`; }
      return z.ring(0, -152, 13, "none", z.A + 2) + z.kiste(-9, -146, 18, 12, INK) + z.ring(0, -70, 70, INK) + z.ring(0, -70, 57, WEISS, 0) + z.zug(d, 3) + [["N", 0, -46], ["O", 46, 0], ["S", 0, 46], ["W", -46, 0]].map(([t, x, y]) => z.nah ? z.text(t, x, -70 + y, 17, 17) : z.zug(`M${x * 0.9},${-70 + y * 0.9}L${x * 1.08},${-70 + y * 1.08}`, z.A + 1)).join("") +
        z.gruppe(z.eck([[0, -36], [10, 0], [-10, 0]], z.GRUEN !== WEISS ? z.GRUEN : INK, z.I) + z.eck([[0, 36], [10, 0], [-10, 0]], WEISS, z.I) + z.ring(0, 0, 5, INK, 0), { x: 0, y: -70, dreh: o.nadel });
    } }
});
}
