/* Requisiten, die mehrere Serien brauchen: Fahrzeuge, Zerlegbares, Messen, Bühne. Aufbau: requisit.js, Liste: KATALOG-REQUISITEN.md */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), misch = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180, weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };
const rad = (z, x, r, weg) => z.ring(x, -r, r, INK) + z.ring(x, -r, r * 0.44, WEISS, 0) + z.gruppe(z.zug(`M0,${-r * 0.4}V${r * 0.4}M${-r * 0.4},0H${r * 0.4}`), { x, y: -r, dreh: weg / r * 57 });

Object.assign(REQUISIT, {
  giesswagen: { zweck: "Gießwagen mit Tank, fährt nach rechts, der Arm hinten gießt", gruppe: "draussen", b: 470, h: 210, griff: "fest", werte: { giesst: 0 }, faehrt: true,
    zeichne(z, o) {
      const w = o.weg || 0, t = klemm(o.giesst); let regen = "";
      if (t > 0.02) for (let i = 0; i < 5; i++) { const x = -330 + i * 15, y = -150 + ((o.f || 0) * 9 + i * 31) % 40; regen += `M${x},${y}V${misch(y, Math.min(y + 34, -4), t)}M${x + 4},${y + 52}V${misch(y + 52, y + 88, t)}`; }
      return (regen ? z.zug(regen, z.A) : "") + z.zug("M-196,-150V-196H-262", 16) + z.zug("M-196,-150V-196H-262", 16 - 2 * z.A + 1, WEISS) + z.eck([[-270, -204], [-250, -204], [-238, -168], [-338, -168]], INK) +
        z.kiste(-214, -58, 420, 22, INK) + z.form("M-206,-186Q-206,-196 -196,-196H44Q54,-196 54,-186V-68Q54,-58 44,-58H-196Q-206,-58 -206,-68Z") + z.zug("M-150,-196V-58M-2,-196V-58") + z.kiste(-96, -210, 40, 16, INK, 0) +
        (o.text ? z.text(o.text, -76, -127, 136, 60) : z.form("M-76,-166C-48,-130 -44,-88 -76,-88S-104,-130 -76,-166Z", z.GRUEN)) + z.form("M66,-196H142L190,-124L216,-114V-36H66Z") + z.form("M84,-180H134L168,-126H84Z", INK, 0) + z.zug("M76,-100H94") + z.kiste(202, -92, 14, 22, WEISS, z.I) + rad(z, -132, 36, w) + rad(z, 136, 36, w);
    } },
  eiswagen: { zweck: "Eiswagen mit gestreiftem Dach und Tafel; zeilen: bis vier Sorten auf der Tafel", gruppe: "draussen", b: 520, h: 420, griff: "fest", auf: [-150, -250, -90], werte: {},
    zeichne(z, o) {
      let d = ""; const n = 8, br = 330 / n; for (let i = 0; i < n; i++) d += z.form(`M${-260 + i * br},-352H${-260 + (i + 1) * br}V-318Q${-260 + (i + 0.5) * br},-296 ${-260 + i * br},-318Z`, i % 2 ? INK : WEISS);
      const zl = o.zeilen || [], h = 210 / Math.max(zl.length, 1);
      const waffel = z.eck([[-26, -46], [26, -46], [0, 30]]) + z.zug("M-17,-46L8,6M17,-46L-8,6", 3) + z.form("M-30,-46C-40,-96 40,-96 30,-46Z", z.GRUEN);
      return z.kiste(-240, -330, 12, 180, INK) + z.kiste(38, -330, 12, 180, INK) + d + z.zug("M-260,-352H70", z.A + 3) + z.kiste(-254, -150, 318, 118) + z.kiste(-264, -160, 338, 14, INK) + z.gruppe(waffel, { x: -95, y: -80 }) + rad(z, -176, 34, 0) + rad(z, -14, 34, 0) +
        z.zug("M100,-20L112,-250M250,-20L238,-250", 9) + z.kiste(84, -286, 190, 236, INK) + zl.map((t, i) => z.text(t, 179, -274 + h * (i + 0.5), 172, h - 14, { farbe: WEISS })).join("") + (zl.length > 1 ? z.zug(zl.slice(1).map((_, i) => `M100,${-274 + h * (i + 1)}H258`).join(""), 3, WEISS) : "");
    } },
  steckerleiste: { zweck: "Steckerleiste, die Stecker kommen dazu; plaetze, text am letzten Platz", gruppe: "geraete", b: 420, h: 92, griff: "fest", an: [0, -46], werte: { voll: 0 },
    zeichne(z, o) {
      const n = o.plaetze || 5, br = 400 / n, v = o.voll; let s = z.zug("M210,-46Q260,-46 280,-20T360,0", z.A + 5) + z.kiste(-210, -92, 420, 92), kabel = "";
      for (let i = 0; i < n; i++) {
        const x = -200 + br * (i + 0.5), r = Math.min(br * 0.42, 34), u = klemm(v - i); s += z.ring(x, -46, r, WEISS, z.I) + z.ring(x - r * 0.4, -46, r * 0.17, INK, 0) + z.ring(x + r * 0.4, -46, r * 0.17, INK, 0);
        if (u > 0) { const y = -46 - 70 * (1 - weich(u)); kabel += z.zug(`M${x},${y - r * 0.6}C${x},${y - 80} ${x + (i - n / 2) * 26},${y - 70} ${x + (i - n / 2) * 34},-240`, z.A + 4) + z.kiste(x - r * 0.72, y - r * 0.8, r * 1.44, r * 1.6, i === n - 1 && o.gruen ? GRUEN : INK) + z.zug(`M${x - r * 0.36},${y}h${r * 0.72}`, z.I, i === n - 1 && o.gruen ? INK : WEISS); }
      }
      return s + kabel + (o.text ? z.text(o.text, -200 + br * (n - 0.5), 24, 170, 32) : "");
    } },
  faecherkiste: { zweck: "schwarze Kiste, die Seite klappt auf; faecher: drei Wörter", gruppe: "behaelter", b: 420, h: 300, griff: "fest", auf: [-300], werte: { offen: 0, voll: 0 },
    zeichne(z, o) {
      const u = klemm(o.offen), t = o.faecher || ["", "", ""], n = t.length, h = 268 / n;
      if (u < 0.02) return z.kiste(-210, -300, 420, 300, INK) + z.zug("M-190,-280H190V-20H-190Z", z.I, WEISS) + (o.text ? z.kiste(-110, -178, 220, 64, WEISS, 0) + z.text(o.text, 0, -146, 204, 50) : "");
      let s = z.kiste(-210, -300, 420, 300, INK);
      for (let i = 0; i < n; i++) { const y = -284 + i * h; s += z.kiste(-194, y, 388, h - 10, WEISS, 0) + z.kiste(-182, y + 10, 214, h - 30, WEISS, z.I) + z.text(t[i], -75, y + h / 2 - 5, 196, h - 42) + (o.voll > i ? z.gruppe(z.kiste(-34, -50, 60, 50, INK) + z.kiste(-26, -58, 60, 50) + z.zug("M-14,-42h36M-14,-28h24"), { x: 110, y: y + h - 14 }) : ""); }
      /* die Seitenwand dreht sich um ihre linke Kante aus dem Bild heraus */
      const b = 420 * Math.cos(118 * RAD * u), k = 34 * Math.sin(118 * RAD * u);
      return s + z.eck([[-210, -300], [-210 + b, -300 - k], [-210 + b, k * 0.6], [-210, 0]], INK) + (Math.abs(b) > 60 && b > 0 && o.text ? z.gruppe(z.kiste(-110, -32, 220, 64, WEISS, 0) + z.text(o.text, 0, 0, 204, 50), { x: -210 + b / 2, y: -146 - k * 0.2, sx: b / 420 }) : "");
    } },
  block: { zweck: "glänzender Block mit Aufschrift, zerlegt sich; teile: bis fünf Wörter", gruppe: "behaelter", b: 300, h: 220, griff: "vorn", auf: [-220], werte: { auf: 0 },
    zeichne(z, o) {
      const u = weich(klemm(o.auf)), t = o.teile || ["", "", "", "", ""], glanz = z.zug("M-128,-196L-92,-196M-128,-196V-160M-70,-196h14", z.A, WEISS);
      /* Zuschnitt: drei oben, zwei unten; die Teile schweben auseinander */
      const plan = [[-150, -220, 100, 110, -170, -110, -7], [-50, -220, 100, 110, 0, -170, 4], [50, -220, 100, 110, 170, -110, 8], [-150, -110, 150, 110, -130, 20, 5], [0, -110, 150, 110, 130, 20, -5]].slice(0, Math.max(t.length, 1));
      if (u < 0.01) return z.kiste(-150, -220, 300, 220, INK) + glanz + z.text(o.text, 0, -104, 262, 130, { farbe: WEISS });
      return plan.map(([x, y, b, h, dx, dy, dr], i) => z.gruppe(z.kiste(-b / 2, -h / 2, b, h, INK) + z.zug(`M${-b / 2 + 12},${-h / 2 + 12}h22M${-b / 2 + 12},${-h / 2 + 12}v18`, z.I, WEISS) + (u > 0.55 ? z.kiste(-88, h / 2 - 26, 176, 50, i === (o.gruenes ?? -1) && o.gruen ? GRUEN : WEISS) + z.text(t[i], 0, h / 2 - 1, 162, 36) : ""), { x: x + b / 2 + dx * u, y: y + h / 2 + dy * u, dreh: dr * u })).join("");
    } },
  schachtel: { zweck: "schwarzer Kasten im Kasten im Kasten, einer nach dem anderen klappt auf; text: das Innerste", gruppe: "behaelter", b: 380, h: 380, griff: "fest", werte: { tief: 0 },
    zeichne(z, o) {
      const n = 3; let s = "";
      for (let i = 0; i <= n; i++) {
        const u = i ? klemm(o.tief - i + 1) : 1; if (i && u <= 0) break;
        const g = 380 * Math.pow(0.66, i), y = -190 + g / 2; /* i-ter Kasten, seine Tür ist die Vorderseite */
        if (i === n) { s += z.kiste(-g / 2, y - g, g, g, z.GRUEN) + z.text(o.text, 0, -190, g - 14, g - 20); break; }
        const v = klemm(o.tief - i); s += z.kiste(-g / 2, y - g, g, g, INK, z.A);
        if (v > 0) s += z.kiste(-g / 2 + g * 0.06, y - g * 0.94, g * 0.88, g * 0.88, v > 0 ? WEISS : INK, 0);
        if (v < 0.98) { const w = g * 0.88 * Math.cos(v * 90 * RAD); if (v > 0) s += z.eck([[-g * 0.44, y - g * 0.94], [-g * 0.44 + w, y - g * (0.94 + 0.06 * v)], [-g * 0.44 + w, y - g * (0.06 - 0.06 * v)], [-g * 0.44, y - g * 0.06]], INK, z.I); if (v < 0.5) s += z.gruppe(z.kiste(-g * 0.2, -g * 0.1, g * 0.4, g * 0.2, WEISS, 0) + (i || !o.schild ? z.zug(`M${-g * 0.12},0H${g * 0.12}`, z.A) : z.text(o.schild, 0, 0, g * 0.36, g * 0.16)), { x: -g * 0.44 + w / 2, y: -190, sx: Math.max(w / (g * 0.88), 0.05) }); break; }
      }
      return s;
    } },
  zeitleiste: { zweck: "Zeitleiste, faltet sich wie ein Akkordeon zusammen; marken: Wörter von links nach rechts", gruppe: "bild", b: 1000, h: 170, griff: "fest", an: [0, -70], werte: { zu: 0 }, breit: o => misch(1000, 230, klemm(o.zu)),
    zeichne(z, o) {
      const u = klemm(o.zu), t = o.marken || ["", "", "", "", ""], n = t.length * 2, b = misch(1000, 230, u) / n, t0 = 46 * u; let s = "";
      for (let i = 0; i < n; i++) { const x = -b * n / 2 + i * b, l = i % 2 ? t0 : 0, r = i % 2 ? 0 : t0; s += z.eck([[x, -130 + l * 0.4], [x + b, -130 + r * 0.4], [x + b, -20 - r * 0.4 + 0], [x, -20 - l * 0.4]], i % 2 && u > 0.05 ? z.RASTER : WEISS, u > 0.05 ? z.A : 0); }
      const B = misch(1000, 230, u) / 2; if (u <= 0.05) s += z.kiste(-B, -130, 2 * B, 110);
      let d = ""; if (u < 0.6) for (let i = 0; i <= n * 2; i++) d += `M${-B + i * b / 2},-20v${i % 4 ? -14 : -30}`; s += d ? z.zug(d) : "";
      if (u < 0.15) s += t.map((w, i) => z.text(w, -B + (i + 0.5) * 2 * b, -84, 2 * b - 18, 52)).join("");
      return s + z.kiste(-B - 26, -146, 26, 142, INK) + z.kiste(B, -146, 26, 142, INK);
    } },
  skala: { zweck: "Skala mit vier Feldern von hell bis dunkel; felder: Wörter", gruppe: "papier", b: 150, h: 330, griff: "vorn", duenn: true, werte: {},
    zeichne(z, o) {
      const t = o.felder || ["", "", "", ""], h = 300 / t.length; let s = z.kiste(-75, -330, 150, 330);
      t.forEach((w, i) => { const y = -316 + i * h, dicht = i / Math.max(t.length - 1, 1); s += z.kiste(-61, y, 56, h - 10, dicht > 0.9 ? INK : WEISS, z.I); if (dicht > 0 && dicht <= 0.9) { let d = ""; const n = Math.round(2 + dicht * 7); for (let j = 1; j < n; j++) d += `M-61,${y + (h - 10) * j / n}H-5`; s += z.zug(d, 2 + 4 * dicht); } s += w ? z.text(w, 34, y + h / 2 - 5, 62, h - 20) : z.zug(`M10,${y + h / 2 - 5}h46`); });
      return s;
    } },
  teststreifen: { zweck: "Teststreifen, das Feld färbt sich (stufe 0 bis 1)", gruppe: "papier", b: 44, h: 230, griff: "stiel", an: [0, -40], duenn: true, werte: { stufe: 0 },
    zeichne(z, o) { const u = klemm(o.stufe); let d = ""; const n = Math.round(1 + u * 7); for (let j = 1; j < n; j++) d += `M-14,${-214 + 56 * j / n}H14`; return z.kiste(-22, -230, 44, 230) + z.kiste(-14, -214, 28, 56, o.gruen && u > 0.5 ? GRUEN : u > 0.97 ? INK : WEISS, z.I) + (d && !(o.gruen && u > 0.5) ? z.zug(d, 2 + 3 * u) : "") + z.zug("M-22,-140H22"); } },
  buegeleisen: { zweck: "Bügeleisen, es dampft", gruppe: "geraete", b: 160, h: 104, griff: "henkel", an: [-8, -96], werte: { dampf: 0 },
    zeichne: (z, o) => z.form("M-72,-14V-46Q-72,-60 -58,-60H22Q62,-54 84,-14Z", INK) + z.zug("M-46,-58V-90H34V-58", 19) + z.zug("M-46,-58V-90H34V-58", 19 - 2 * z.A + 1, WEISS) + z.kiste(-76, -14, 164, 14) + z.ring(-30, -36, 10, WEISS, 0) + z.zug("M-72,-40Q-104,-40 -104,-14T-130,0", z.A + 3) + (o.dampf > 0.05 ? z.zug([0, 1, 2].map(i => `M${96 + i * 20},-18q12,-14 0,-28t0,-28`).join(""), z.I) : "") },
  schirmstaender: { zweck: "Schirmständer mit zwei Schirmen", gruppe: "moebel", b: 96, h: 210, griff: "vorn", werte: {},
    zeichne: z => z.zug("M-20,-60L-34,-176Q-36,-206 -56,-200T-66,-176", 10) + z.eck([[-32, -40], [-8, -40], [-24, -168], [-34, -168]], INK) + z.zug("M18,-60L30,-196", 10) + z.eck([[6, -40], [32, -40], [36, -170], [22, -170]], WEISS) + z.ring(31, -200, 9, INK, 0) + z.kiste(-48, -112, 96, 112) + z.zug("M-48,-92H48M-48,-20H48M-24,-92V-20M0,-92V-20M24,-92V-20") },
  kreidekreis: { zweck: "Kreidekreis auf dem Boden, wird gezogen; ein Wort steht darin", gruppe: "draussen", b: 460, h: 84, griff: "fest", werte: { rund: 1 }, am_boden: true,
    zeichne(z, o) { const u = klemm(o.rund); if (u < 0.01) return ""; const n = Math.max(2, Math.round(90 * u)); let d = ""; for (let i = 0; i <= n; i++) { const w = (-90 + 360 * u * i / n) * RAD, r = 1 + 0.012 * Math.sin(i * 2.3); d += `${i ? "L" : "M"}${r1(230 * r * Math.cos(w))},${r1(40 + 42 * r * Math.sin(w))}`; } return z.flaeche(d + (u > 0.99 ? "Z" : ""), u > 0.99 ? WEISS : "none") + z.zug(d, z.A + 2) + (u > 0.9 ? z.text(o.text, 0, 41, 330, 46) : ""); } },
  absteckung: { zweck: "Pflöcke mit Schnur, die ein Feld abstecken", gruppe: "schnur", b: 700, h: 90, griff: "fest", werte: { lang: 1 },
    zeichne(z, o) { const n = o.pfloecke || 4, l = klemm(o.lang) * (n - 1), a = 680 / (n - 1); let s = "", d = "", dg = ""; for (let i = 0; i < n; i++) if (l >= i - 0.01) s += z.eck([[-346 + i * a, -90], [-326 + i * a, -90], [-328 + i * a, -8], [-336 + i * a, 6], [-344 + i * a, -8]], INK); for (let i = 0; i < Math.ceil(l); i++) { const u = Math.min(l - i, 1), x = -336 + i * a; d += `M${x},-68Q${x + a * u / 2},${-68 + 18 * u} ${x + a * u},-68`; } return s + (d ? z.zug(d, z.A + 1) : "") + (o.text ? z.text(o.text, 0, -118, 400, 44) : ""); } },
  buehne: { zweck: "Bühne mit Vorhang, er geht auf", gruppe: "gross", b: 900, h: 560, griff: "fest", auf: [-90, -380, 380], werte: { offen: 1 },
    zeichne(z, o) {
      const u = weich(klemm(o.offen)), b = misch(410, 96, u); let s = z.kiste(-430, -520, 860, 430, INK);
      const seite = v => { let q = "", f = 5; for (let i = 1; i < f; i++) q += `M${v * (430 - b * i / f)},-486V-96`; return z.eck([[v * 430, -500], [v * (430 - b), -500], [v * (430 - b), -90], [v * 430, -90]]) + z.zug(q); };
      s += seite(-1) + seite(1); let l = "M-450,-560H450V-496"; for (let i = 0; i < 9; i++) l += `Q${400 - i * 100},-456 ${350 - i * 100},-496`; s += z.form(l + "Z", WEISS) + (o.text ? z.kiste(-190, -556, 380, 62) + z.text(o.text, 0, -525, 350, 48) : "");
      return s + z.kiste(-450, -90, 900, 90) + z.kiste(-450, -90, 900, 18, INK) + z.zug("M-300,-72V0M-150,-72V0M0,-72V0M150,-72V0M300,-72V0");
    } },
  pappbecher: { zweck: "Pappbecher", gruppe: "essen", b: 74, h: 96, griff: "stiel", an: [0, -44], in: [-10, 50], werte: {},
    zeichne: (z, o) => [z.oval(0, -92, 36, 7, INK), z.eck([[-37, -92], [37, -92], [27, 0], [-27, 0]]) + (o.text ? "" : z.zug("M-34,-66H34M-31,-34H31")) + z.text(o.text, 0, -50, 58, 28)] }
});
}
