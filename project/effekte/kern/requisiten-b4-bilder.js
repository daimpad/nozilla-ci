/* Requisiten der Gruppe B4: Schaubilder und Fabelwesen, die sich in einer Handlung ändern (WESEN.md: höchstens ein Wesen je Bild). Aufbau: requisit.js, Liste: KATALOG-REQUISITEN.md */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), misch = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180, weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };
/* Bausteine der Fabelwesen wie in scripts/build-wesen.py: Röhre, Glubschauge, Lid */
const roehre = (z, d, w) => z.zug(d, w * z.k + 2 * z.A) + z.zug(d, w * z.k, WEISS);
const auge = (z, x, y, r, px = 0, py = 0, lid = 0) => z.ring(x, y, r) + (lid >= 1 ? z.ring(x, y, r) + z.zug(`M${x - r * 0.72},${y + r * 0.1}Q${x},${y + r * 0.6} ${x + r * 0.72},${y + r * 0.1}`, z.A) : z.ring(x + px * r * 0.42, y + py * r * 0.42, r * 0.5, INK, 0) + z.ring(x + px * r * 0.42 + r * 0.17, y + py * r * 0.42 - r * 0.17, r * 0.15, WEISS, 0) + (lid > 0 ? z.form(`M${x - r},${y - r * 0.1}Q${x - r},${y - r} ${x},${y - r}T${x + r},${y - r * 0.1}Z`) : ""));
const blattpapier = (z, x, y, b, h, dreh = 0, f = WEISS, zeilen = 3) => { let d = ""; for (let i = 1; i <= zeilen; i++) d += `M${-b / 2 + 9},${-h / 2 + i * h / (zeilen + 1)}H${b / 2 - (i % 2 ? 9 : 22)}`; return z.gruppe(z.kiste(-b / 2, -h / 2, b, h, f) + z.zug(d), { x, y, dreh }); };
const tafel = (z, x, y, b, h, dreh, f = WEISS) => { let d = `M${-b / 2},${-h / 6}H${b / 2}M${-b / 2},${h / 6}H${b / 2}M${-b / 6},${-h / 2}V${h / 2}M${b / 6},${-h / 2}V${h / 2}`; return z.gruppe(z.kiste(-b / 2, -h / 2, b, h, f) + z.kiste(-b / 2, -h / 2, b, h / 3, INK, z.I) + z.zug(d), { x, y, dreh }); };
/* Punkt auf einer Bézierkurve aus vier Punkten */
const bogen = (p, t) => [0, 1].map(i => (1 - t) ** 3 * p[0][i] + 3 * (1 - t) ** 2 * t * p[1][i] + 3 * (1 - t) * t * t * p[2][i] + t ** 3 * p[3][i]);

Object.assign(REQUISIT, {
  /* ---- Schaubilder ------------------------------------------------------- */
  blasenfeld: { zweck: "sechsundzwanzig Sprechblasen in Reihen, eine nach der anderen füllt sich (voll 0 bis 26); luecken: Nummern, in denen das Beispiel fehlt", gruppe: "bild", b: 1080, h: 540, griff: "fest", werte: { voll: 0 },
    zeichne(z, o) {
      const lu = o.luecken || [3, 8, 13]; let s = "", n = 0;
      [9, 8, 9].forEach((m, r) => { for (let j = 0; j < m; j++, n++) { const x = (j - (m - 1) / 2) * 120, y = -500 + r * 180, v = klemm(o.voll - n), g = n === (o.gruenes ?? 0) && o.gruen && v > 0.5; s += z.form(`M${x - 50},${y}H${x + 50}V${y + 84}H${x - 6}L${x - 30},${y + 112}L${x - 28},${y + 84}H${x - 50}Z`, g ? GRUEN : WEISS); if (v > 0) { const L = [72, 58, 72], l = lu.includes(n); s += z.zug(L.map((q, i) => { const w = klemm(v * 3 - i) * q; return w > 1 && !(l && i === 1) ? `M${x - 36},${y + 20 + i * 22}h${w}` : ""; }).join(""), z.A) + (l && v > 0.9 ? z.zug(`M${x - 38},${y + 32}h76v20h-76Z`, 2.5) : ""); } } });
      return s;
    } },
  kanaele: { zweck: "zwei Kanäle von oben: im linken läuft das Wasser bis ins letzte Feld, im rechten endet es beim ersten (fliesst 0 bis 1)", gruppe: "bild", b: 1080, h: 600, griff: "fest", werte: { fliesst: 0 },
    zeichne(z, o) {
      const u = klemm(o.fliesst); let s = "";
      const kanal = (x0, bis) => {
        let q = z.kiste(x0 - 240, -600, 480, 600), w = Math.min(u, bis) * 560;
        for (let i = 0; i < 4; i++) for (const v of [-1, 1]) { const y = -560 + i * 140, nass = w > i * 140 + 76, d = []; q += z.kiste(x0 + v * 136 - 90, y, 180, 112, WEISS); for (let k = 0; k < 5; k++) d.push(`M${x0 + v * 136 - 74 + k * 37},${y + 92}V${nass ? y + 40 : y + 78}` + (nass ? `m0,18l-12,-12m12,12l12,-12m-12,-6l-10,-10m10,10l10,-10` : "")); q += z.zug(d.join(""), z.I) + (nass && i === 3 && bis > 0.9 && o.gruen && v > 0 ? z.ring(x0 + v * 136, y + 24, 10, GRUEN) : "") + z.kiste(x0 + (v > 0 ? 34 : -46), y + 40, 12, 26, INK, 0); }
        q += z.kiste(x0 - 34, -600, 68, 590, z.RASTER);
        if (w > 3) { q += z.kiste(x0 - 34, -600, 68, w + 20); let m = ""; const f = (o.f || 0) * 2 % 24; for (let y = -596 + f; y < -590 + w + 6; y += 24) m += `M${x0 - 26},${y}q13,-7 26,0t26,0`; q += z.zug(m, z.I); }
        return q + (bis < 0.5 ? z.kiste(x0 - 50, -600 + bis * 560 + 20, 100, 20, INK) : "");
      };
      return kanal(-290, 1) + kanal(290, 0.18);
    } },
  raumpaar: { zweck: "zwei Kursräume, von vorn gleich; ein Schritt zur Seite (seite 1) zeigt, wie viele Stühle besetzt sind; links, rechts: besetzte von 24", gruppe: "bild", b: 1240, h: 520, griff: "fest", werte: { seite: 0 },
    zeichne(z, o) {
      const u = weich(klemm(o.seite)), l = o.links ?? 18, r = o.rechts ?? 6;
      const raum = (x0, n) => {
        let s = z.kiste(x0 - 290, -440, 580, 440); const T = 110 * u; /* die Tiefe klappt auf: Reihen dahinter rücken nach oben und innen */
        s += z.eck([[x0 - 290 + T * 1.1, -T * 1.9], [x0 + 290 - T * 0.2, -T * 1.9], [x0 + 290, 0], [x0 - 290, 0]], WEISS, z.I) + z.kiste(x0 - 120, -410, 240, 88, INK) + z.zug(`M${x0 - 96},-384h90M${x0 - 96},-360h130`, z.I, WEISS);
        for (let q = 3; q >= 0; q--) for (let j = 0; j < 6; j++) { const g = 1 - 0.09 * q * u, x = x0 + (j - 2.5) * 84 * g + 26 * q * u, y = -18 - q * 62 * u, i = q * 6 + j, voll = q === 0 ? true : i < n && n > 6 ? true : false; const da = n > 6 ? i < n : q === 0; if (q && u < 0.03) continue;
          s += z.gruppe(z.kiste(-24, -66, 48, 34) + z.kiste(-28, -32, 56, 9, INK, 0) + z.kiste(-24, -23, 6, 23, INK, 0) + z.kiste(18, -23, 6, 23, INK, 0) + (da && voll ? z.form("M-22,-32V-62Q-20,-80 0,-80T22,-62V-32Z") + z.ring(0, -98, 19) : ""), { x, y, sx: g, sy: g }); }
        return s + (u > 0.9 ? z.kiste(x0 - 130, -520, 260, 66, o.gruen && n > 6 ? GRUEN : WEISS) + z.text(`${n} von 24`, x0, -486, 236, 52) : "");
      };
      return raum(-320, l) + raum(320, r);
    } },
  punktefeld: { zweck: "viele verstreute Punkte ordnen sich zu einer Linie, sie läuft weiter, als Punkte da sind (linie 0 bis 1)", gruppe: "bild", b: 1080, h: 420, griff: "fest", werte: { linie: 0 },
    zeichne(z, o) {
      const u = klemm(o.linie), ord = weich(u / 0.45), zug = klemm((u - 0.4) / 0.6), Y = x => -110 - (x + 480) * 0.27; let s = "";
      for (let i = 0; i < 30; i++) { const x1 = -480 + i * 22.5, y1 = Y(x1) + 34 * (zufall(i + 5) - 0.5), x = misch(-500 + 960 * zufall(i + 11), x1, ord), y = misch(-30 - 370 * zufall(i + 60), y1, ord); s += z.ring(x, y, 9, INK, 0); }
      const x2 = misch(-500, 520, weich(zug)); if (zug > 0.01) s += z.zug(`M-500,${Y(-500)}L${Math.min(x2, 190)},${Y(Math.min(x2, 190))}`, 13) + z.zug(`M-500,${Y(-500)}L${Math.min(x2, 190)},${Y(Math.min(x2, 190))}`, 13 - 2 * z.A + 1, z.GRUEN) + (x2 > 190 ? [0, 1, 2, 3, 4, 5, 6].map(i => { const a = 214 + i * 46, b = Math.min(a + 28, x2); return a < x2 ? z.zug(`M${a},${Y(a)}L${b},${Y(b)}`, 13) : ""; }).join("") : ""); return s;
    } },
  doppelplan: { zweck: "zwei Pläne übereinander: oben Kästen und gerade Linien, darunter ein Geflecht aus krummen Wegen; zieh schiebt den oberen zur Seite", gruppe: "bild", b: 860, h: 520, griff: "fest", an: [380, -260], werte: { zieh: 0 },
    zeichne(z, o) {
      const u = weich(klemm(o.zieh)); let s = z.kiste(-370, -480, 760, 480), w = "";
      w = "M-340,-60C-260,-200 -300,-300 -160,-330S-40,-420 60,-390S240,-440 350,-400M-340,-60C-200,-20 -160,-160 -40,-130S120,-260 200,-210S300,-320 350,-400M-160,-330C-120,-240 -80,-220 -40,-130S60,-40 180,-70S330,-130 350,-60M60,-390C80,-300 170,-290 200,-210S240,-120 180,-70M-300,-420C-240,-400 -220,-360 -160,-330";
      const orte = [[-340, -60], [-160, -330], [-40, -130], [60, -390], [200, -210], [350, -400], [180, -70], [350, -60]]; s += z.zug(w, 16) + z.zug(w, 16 - 2 * z.A + 1, WEISS) + orte.map(([x, y], i) => z.ring(x, y, 17, i === 4 && o.gruen ? GRUEN : i % 3 ? WEISS : INK)).join("");
      const oben = z.kiste(-430, -520, 760, 480) + z.zug("M-50,-430V-360M-280,-360H190M-280,-360V-310M-50,-360V-310M190,-360V-310M-280,-240V-190M-50,-240V-190M190,-240V-190M-280,-190H190M-50,-190V-140", z.A + 1) + [[-50, -470], [-280, -276], [-50, -276], [190, -276], [-50, -106]].map(([x, y], i) => z.kiste(x - 84, y - 36, 168, 72, i ? WEISS : INK) + z.zug(`M${x - 58},${y - 8}h116M${x - 58},${y + 12}h70`, z.I, i ? INK : WEISS)).join("");
      return s + z.gruppe(oben, { x: 720 * u, y: -60 * u, dreh: 9 * u });
    } },
  berge: { zweck: "drei Berge; wege: auf jeden führt ein eigener Weg hinauf (0 bis 1); text am mittleren Gipfel", gruppe: "gross", b: 1240, h: 560, griff: "fest", werte: { wege: 0 },
    zeichne(z, o) {
      const u = klemm(o.wege); let s = ""; [[-400, 400, 210], [420, 440, 230], [0, 560, 270]].forEach(([x, h, b], i) => { const f = 1.15;
        s += z.eck([[x - b * f, 0], [x - b * 0.62, -h * 0.42], [x - b * 0.4, -h * 0.5], [x, -h], [x + b * 0.34, -h * 0.58], [x + b * 0.6, -h * 0.46], [x + b * f, 0]]) + z.eck([[x, -h], [x + b * 0.34, -h * 0.58], [x + b * 0.6, -h * 0.46], [x + b * f, 0], [x + b * 0.5, 0], [x + b * 0.2, -h * 0.4]], INK, 0) + z.eck([[x - b * 0.17, -h * 0.79], [x, -h], [x + b * 0.14, -h * 0.82], [x + b * 0.04, -h * 0.75], [x - b * 0.03, -h * 0.81], [x - b * 0.1, -h * 0.74]]);
        const P = [[-0.42, 0], [-0.05, -0.12], [-0.55, -0.24], [-0.08, -0.36], [-0.38, -0.47], [-0.06, -0.58], [-0.2, -0.72], [0, -0.98]].map(([a, c]) => [x + a * b, h * c]), v = u * 3 - (i === 0 ? 0 : i === 2 ? 1 : 2), L = klemm(v) * 7; if (L > 0.02) { let d = `M${P[0].join(",")}`; for (let k = 1; k < 8 && L > k - 1; k++) { const t = Math.min(L - k + 1, 1); d += `L${misch(P[k - 1][0], P[k][0], t)},${misch(P[k - 1][1], P[k][1], t)}`; } s += z.zug(d, 15) + z.zug(d, 15 - 2 * z.A + 1, i === 2 ? z.GRUEN : WEISS); } }); return s;
    } },
  schrankenbuch: { zweck: "aufgeschlagenes Buch, aus den Seiten klappen vier Schranken hoch (hoch 0 bis 4); woerter: vier Schilder, linie: eine Verbindung, die im Leeren endet", gruppe: "gross", b: 1240, h: 430, griff: "fest", werte: { hoch: 0, linie: 0 },
    zeichne(z, o) {
      const t = o.woerter || ["", "", "", ""]; let s = z.eck([[-600, -10], [-540, -96], [-14, -76], [0, -66], [14, -76], [540, -96], [600, -10], [14, 12], [-14, 12]], INK) + z.form("M0,-60C-140,-118 -400,-104 -524,-98L-580,-22C-440,-34 -140,-42 0,0C140,-42 440,-34 580,-22L524,-98C400,-104 140,-118 0,-60Z") + z.zug("M0,-60V0") + z.zug("M-500,-76H-90M-512,-58H-70M90,-76H500M70,-58H512");
      t.forEach((w, i) => { const v = weich(o.hoch - i); if (v < 0.01) return; const x = -430 + i * 286, m = i * 1; void m; let st = ""; for (let k = 0; k < 4; k++) st += z.eck([[-88 + k * 56, -250], [-60 + k * 56, -250], [-76 + k * 56, -222], [-104 + k * 56, -222]].map(([a, c]) => [klemm(a, -118, 118), c]), INK, 0);
        s += z.gruppe(z.kiste(-118, -262, 14, 262, INK) + z.kiste(104, -262, 14, 262, INK) + z.kiste(-126, -254, 252, 36) + st + z.kiste(-116, -208, 232, 66, i === (o.gruenes ?? 3) && o.gruen ? GRUEN : WEISS) + z.text(w, 0, -174, 214, 48), { x, y: -46, sy: Math.max(v, 0.02) }); });
      const l = klemm(o.linie); if (l > 0.01) { const X = -590 + 1130 * l; s += z.zug(`M-590,-350H${X}`, 13) + z.zug(`M-590,-350H${X}`, 13 - 2 * z.A + 1, WEISS) + (l > 0.97 ? z.zug(`M${X + 6},-372l16,-12M${X + 10},-350h22M${X + 6},-328l16,12`, z.A) : ""); } return s;
    } },
  hausblase: { zweck: "Gedankenblase mit Hochhaus und Drehtür, es schrumpft (klein 1), bis eine Schreibtischlampe übrig ist", gruppe: "bild", b: 520, h: 560, griff: "fest", werte: { klein: 0, an: 0 },
    zeichne(z, o) {
      const u = weich(klemm(o.klein)), g = misch(1, 0.12, u), nach = o.spiegel ? 1 : -1; let h = "";
      for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) h += `M${-62 + j * 34},${-322 + i * 30}h20v16h-20Z`;
      const haus = z.kiste(-80, -340, 160, 340) + z.kiste(-14, -372, 28, 32, INK) + z.zug(h, 3) + z.kiste(-34, -50, 68, 50, INK) + z.zug("M0,-50V0M-22,-44V-4M22,-44V-4", z.I, WEISS), an = o.an > 0.5;
      const lampe = z.kiste(-44, -14, 88, 14, INK) + z.zug("M0,-14L-34,-78L22,-130", 9) + z.ring(-34, -78, 8) + z.gruppe(z.eck([[-20, -14], [20, -14], [44, 34], [-44, 34]], an ? z.GRUEN : INK), { x: 30, y: -134, dreh: -28 }) + (an ? z.zug("M24,-82L6,-44M48,-76L44,-34M72,-84L88,-50", z.A) : "");
      return z.form("M-150,-130C-240,-120 -270,-230 -200,-270C-262,-340 -190,-440 -110,-410C-90,-540 60,-580 110,-490C190,-530 270,-440 220,-370C290,-310 260,-190 180,-190C170,-110 60,-80 10,-120C-30,-80 -120,-80 -150,-130Z") + z.ring(nach * 150, -70, 24) + z.ring(nach * 196, -22, 14) + z.gruppe(u < 0.97 ? z.gruppe(haus, { sx: g, sy: g }) : lampe, { x: 0, y: -150 });
    } },

  /* ---- Fabelwesen --------------------------------------------------------- */
  krake: { zweck: "Krake mit acht Armen. greift: alle Arme strecken sich nach Spalten; knoten zieht sie zu; akten: so viele Arme halten eine Akte (0 bis 8); stift: ein Arm hält den einen Stift, die übrigen sind verschränkt; schuettelt", gruppe: "gross", b: 620, h: 520, griff: "fest", werte: { greift: 0, knoten: 0, akten: 0, stift: 0, schuettelt: 0 },
    zeichne(z, o) {
      const f = o.f || 0, gr = weich(klemm(o.greift)), kn = weich(klemm(o.knoten)), st = weich(klemm(o.stift)), sch = klemm(o.schuettelt); let arme = "", akten = "", vorn = "";
      for (let i = 0; i < 8; i++) {
        const s = i < 4 ? -1 : 1, q = i < 4 ? i : 7 - i, a0 = [s * (30 + q * 14), -190], wipp = 6 * Math.sin(f / 9 + i * 1.7) + sch * 20 * Math.sin(f / 2.2 + i);
        const ruhe = [a0, [s * (90 + (3 - q) * 34), -170 + 30 * (3 - q) * 0.3], [s * (110 + (3 - q) * 54), -20 - q * 6], [s * (60 + (3 - q) * 62), -26 - (3 - q) * 6 + wipp * 0.5]];
        const hoch = [a0, [s * (120 + (3 - q) * 30), -150], [s * (300 - q * 26), -200 - q * 40], [s * (300 - q * 74), -330 - q * 52 + (q === 3 ? -20 : 0) + wipp]];
        const knot = [a0, [s * (150 - q * 18), -120], [s * (80 + 20 * (q % 2)), -30 - q * 22], [-s * (34 - q * 10), -118 + (q - 1.5) * 24 + wipp * 0.2]];
        const versch = [a0, [s * (130 - q * 10), -120 + q * 8], [s * (110 - q * 8), -40 + q * 14], [-s * (46 - q * 6), -86 + q * 14]];
        const stif = [a0, [150, -160], [210, -190], [180, -270 + wipp * 0.4]]; let P = ruhe; const M = (A, B, v) => A.map((p, j) => [misch(p[0], B[j][0], v), misch(p[1], B[j][1], v)]);
        P = M(P, hoch, Math.max(gr, klemm(o.akten - i) * 1) * (1 - kn)); P = M(P, knot, kn); P = M(P, i === 4 ? stif : versch, st);
        const d = `M${P[0].join(",")}C${P.slice(1).map(p => p.join(",")).join(" ")}`, e = P[3]; const R = roehre(z, d, 26);
        if (kn > 0.4 || st > 0.4) vorn += R; else arme += R;
        const akte = klemm(o.akten - i); if (akte > 0.05) akten += z.gruppe(z.kiste(-34, -44, 68, 88, i === 2 && o.gruen ? GRUEN : i % 3 ? WEISS : INK) + z.kiste(-20, -30, 40, 22, WEISS, z.I) + z.zug("M-20,6H20M-20,20H10", z.I, i % 3 ? INK : WEISS), { x: e[0], y: e[1] - 26, dreh: s * 8, sx: akte, sy: akte });
        if (i === 4 && st > 0.5) akten += z.gruppe(z.eck([[-7, 40], [7, 40], [7, -44], [-7, -44]], z.GRUEN) + z.eck([[-7, -44], [7, -44], [0, -62]], INK), { x: e[0], y: e[1], dreh: 24 });
      }
      const kopf = z.form("M-112,-196C-124,-316 -64,-372 0,-372S124,-316 112,-196C110,-162 60,-146 0,-146S-110,-162 -112,-196Z"), ernst = kn > 0.5, ruhig = st > 0.5;
      const gesicht = auge(z, -46, -262, 40, ruhig ? 0.2 : ernst ? 0.3 : -0.8, ruhig ? -0.2 : ernst ? 0.9 : -0.2) + auge(z, 46, -262, 40, ruhig ? 0.7 : ernst ? -0.3 : 0.8, ruhig ? -0.4 : ernst ? 0.9 : 0.3) + z.zug(ernst ? "M-84,-322L-28,-306M84,-322L28,-306" : "M-82,-318Q-52,-334 -22,-318M22,-318Q52,-334 82,-318", z.A) + z.zug(ruhig ? "M-24,-194Q0,-178 24,-194" : "M-34,-190Q-24,-204 -14,-190T6,-190T26,-190T36,-192", z.A);
      /* Ohne Arme am Boden sitzt der Leib auf */
      return z.gruppe(arme + kopf + gesicht + vorn + akten, { y: 112 * Math.max(gr, klemm(o.akten / 8)) * (1 - kn) + misch(0, 40, kn) + 8 * st });
    } },
  hydra: { zweck: "Hydra: koepfe 3 bis 5 (ein neuer wächst nach); tafeln: so viele Mäuler halten eine Tabelle; schilder: Wörter an den Köpfen, hinweg: Nummer des Kopfs, der verschwindet (1 bis 5, negativ keiner); schlaeft legt alle Köpfe ab", gruppe: "gross", b: 720, h: 520, griff: "fest", werte: { koepfe: 3, tafeln: 0, schlaeft: 0, weg: 0 },
    zeichne(z, o) {
      const f = o.f || 0, sl = weich(klemm(o.schlaeft)), n = 5, K = klemm(o.koepfe, 0, 5), w = o.schilder || []; let hals = "", kopf = "";
      /* Plätze: links, Mitte, rechts, dann die nachgewachsenen */
      const platz = o.schilder ? [[-172, -390], [0, -290], [174, -390], [-300, -226], [300, -226]] : [[-150, -330], [-6, -300], [154, -330], [-290, -240], [290, -240]], unten = [[-190, -52], [10, -58], [206, -52], [-310, -50], [318, -50]];
      for (const i of [3, 4, 0, 2, 1]) {
        const v = weich(klemm(K - i)), fort = i === 0 ? 1 - weich(klemm(o.weg)) : 1, g = v * fort; if (g < 0.02) continue; const wi = 7 * Math.sin(f / 13 + i * 2) * (1 - sl), X = misch(0, misch(platz[i][0] + wi, unten[i][0], sl), 0.35 + 0.65 * g), Y = misch(-110, misch(platz[i][1], unten[i][1], sl), 0.2 + 0.8 * g), fuss = [i === 1 ? 0 : Math.sign(platz[i][0]) * (i > 2 ? 74 : 40), -106];
        hals += roehre(z, `M${fuss[0]},${fuss[1]}C${fuss[0] * 1.5},${fuss[1] - 60 * (1 - sl)} ${X * 0.95},${misch(Y + 130, Y - 60, sl)} ${X},${Y + 10}`, 34);
        const lid = sl > 0.6 ? 1 : i === 2 ? 0.4 : 0, r = i === 1 ? 54 : i > 2 ? 48 : 62; let q = z.ring(0, 0, r) + auge(z, -r * 0.37, -r * 0.2, r * 0.36, i === 0 ? 0.6 : i === 2 ? -0.6 : 0, i === 1 ? -0.5 : 0.4, lid) + auge(z, r * 0.37, -r * 0.2, r * 0.36, i === 0 ? 0.4 : i === 2 ? -0.7 : 0, i === 1 ? -0.5 : 0.4, lid);
        q += sl > 0.6 ? z.zug(`M${-r * 0.16},${r * 0.46}h${r * 0.32}`, z.A) : i === 0 ? z.zug(`M${-r * 0.5},${r * 0.32}Q0,${r * 0.78} ${r * 0.5},${r * 0.32}`, z.A) : i === 1 ? z.ring(0, r * 0.44, 9, INK, 0) : z.zug(`M${-r * 0.3},${r * 0.44}L${r * 0.3},${r * 0.38}`, z.A);
        /* Frisuren: Jeder nachgewachsene Kopf sieht nur etwas anders aus */
        if (o.schilder) q = (i === 0 ? z.zug("M-20,-60l-8,-22M0,-62v-24M20,-60l8,-22", 7) : i === 1 ? z.form("M-44,-32Q-40,-66 0,-64T44,-32Q14,-46 -44,-32Z", INK) : i === 2 ? z.ring(0, -72, 20, INK) : i === 3 ? z.form("M-42,-24Q-52,-58 -20,-56Q0,-76 20,-56Q50,-56 42,-24Q0,-40 -42,-24Z", INK) : z.zug("M-28,-44q-16,-20 -4,-32M0,-50q-10,-20 6,-34M28,-44q0,-20 18,-26", 7)) + q;
        const t = klemm(o.tafeln - i); if (t > 0.05 && sl < 0.5) q += tafel(z, i === 1 ? 0 : Math.sign(platz[i][0]) * 14, r * 0.95, 124, 80, i === 1 ? 0 : Math.sign(platz[i][0]) * 6, i === 0 ? z.GRUEN : WEISS);
        if (w[i] && g > 0.9 && sl < 0.5) q += z.kiste(-86, r + 2, 172, 50) + z.text(w[i], 0, r + 28, 158, 36);
        kopf += z.gruppe(q, { x: X, y: Y, dreh: sl * (i === 1 ? 0 : Math.sign(X) * 74) + (1 - sl) * wi * 0.6, sx: g, sy: g });
      }
      const zz = sl > 0.9 ? z.text("Z", 40, -170 - (f % 60) * 0.6, 60, 44) + z.text("Z", 84, -220 - (f % 60) * 0.6, 60, 34) : "";
      return hals + z.form("M-84,0C-92,-20 -70,-36 -44,-36S-8,-20 -14,0ZM14,0C8,-20 20,-36 44,-36S92,-20 84,0Z") + z.form("M-112,-34C-130,-94 -92,-166 0,-166S130,-94 112,-34C86,-14 -86,-14 -112,-34Z") + z.zug("M-50,-60Q0,-42 50,-60M-58,-86Q0,-68 58,-86") + kopf + zz;
    } },
  faultier: { zweck: "Faultier hängt am Ast vor einer langen Liste; hebt: Arm mit Stift (0 bis 1), schreibt: so viele Zeilen sind fertig, jahre: so viele Jahresblätter sind vom Kalender gefallen", gruppe: "gross", b: 900, h: 640, griff: "fest", werte: { hebt: 0, schreibt: 0, jahre: 0 },
    zeichne(z, o) {
      const f = o.f || 0, h = weich(klemm(o.hebt)), sw = 1.6 * Math.sin(f / 26), sch = klemm(o.schreibt, 0, 5), aktiv = sch > 0.02 && sch % 1 > 0.03; let s = "";
      s += z.form("M-450,-640C-200,-622 200,-634 450,-618L450,-584C200,-600 -200,-586 -450,-604Z", INK) + [[-400, -646, -30], [-330, -596, 150], [250, -636, 20], [390, -588, 160]].map(([x, y, d]) => z.gruppe(z.form("M0,0Q26,-34 64,-26Q50,10 0,0Z"), { x, y, dreh: d })).join("");
      /* Liste und Kalender hängen am Ast */
      let li = z.zug("M60,-600V-560M250,-600V-560") + z.kiste(40, -560, 230, 470); for (let i = 0; i < 5; i++) { const y = -500 + i * 82, v = klemm(sch - i); li += z.kiste(62, y - 20, 34, 34, WEISS) + z.zug(`M114,${y - 10}H246M114,${y + 8}H206`) + (v > 0 ? z.zug(`M68,${y - 4}L${misch(68, 78, klemm(v * 2.5))},${misch(y - 4, y + 8, klemm(v * 2.5))}${v > 0.4 ? `L${misch(78, 100, klemm(v * 1.7 - 0.7))},${misch(y + 8, y - 28, klemm(v * 1.7 - 0.7))}` : ""}`, 11) + (o.gruen ? z.zug(`M68,${y - 4}L${misch(68, 78, klemm(v * 2.5))},${misch(y - 4, y + 8, klemm(v * 2.5))}${v > 0.4 ? `L${misch(78, 100, klemm(v * 1.7 - 0.7))},${misch(y + 8, y - 28, klemm(v * 1.7 - 0.7))}` : ""}`, 5, GRUEN) : "") : ""); }
      const j = Math.floor(o.jahre + 1e-6), ju = o.jahre - j, blatt = (jj, x, y, d) => z.gruppe(z.kiste(-64, 0, 128, 120) + z.kiste(-64, 0, 128, 30, INK) + z.text(String((o.jahr ?? 2026) + jj), 0, 76, 116, 60), { x, y, dreh: d });
      li += z.zug("M360,-600V-540") + blatt(j + 1, 360, -540, 0) + (ju < 0.02 ? blatt(j, 360, -540, 0) : blatt(j, 360 + 30 * Math.sin(ju * 9), -540 + 560 * ju * ju, 30 * Math.sin(ju * 7)));
      const zeile = -500 + Math.min(Math.floor(sch), 4) * 82, H = [misch(-70, 72 + (aktiv ? 8 * Math.sin(f / 5) : 0), h), misch(-90, zeile, h)];
      let t = roehre(z, "M-228,-352C-240,-430 -244,-520 -236,-606", 30) + roehre(z, "M-196,-120C-200,-74 -206,-50 -192,-16", 30) + roehre(z, "M-114,-124C-96,-90 -90,-50 -104,-20", 30) + z.form("M-156,-360C-86,-360 -48,-300 -48,-228S-92,-104 -156,-104S-264,-156 -264,-228S-226,-360 -156,-360Z") + z.zug("M-206,-214C-194,-190 -194,-168 -206,-146M-106,-214C-118,-190 -118,-168 -106,-146") + z.form("M-260,-360C-260,-424 -212,-452 -156,-452S-52,-424 -52,-360S-100,-272 -156,-272S-260,-300 -260,-360Z") + z.zug("M-226,-390C-236,-374 -246,-352 -256,-342M-86,-390C-76,-374 -66,-352 -56,-342") + auge(z, -194, -376, 26, misch(0, 0.8, h), 0.4, 0.4) + auge(z, -118, -376, 26, misch(0, 0.8, h), 0.4, 0.4) + z.ring(-156, -338, 9, INK, 0) + z.zug("M-196,-318Q-156,-298 -116,-318", z.A) + (o.jahre > 0 || o.schreibt > 0 ? "" : "");
      t += roehre(z, `M-84,-330C-30,${misch(-240, -330, h)} ${H[0] - 60},${H[1] + 40} ${H[0]},${H[1] + 12}`, 30) + z.gruppe(z.eck([[0, 0], [14, -10], [70, -50], [58, -66], [4, -20]], WEISS) + z.eck([[0, 0], [14, -10], [4, -20]], INK), { x: H[0] - 6, y: H[1] + 4, sx: -1 });
      return s + li + z.gruppe(z.gruppe(t, { x: 156, y: 600 }), { x: -156, y: -600, dreh: sw });
    } },
  strauss: { zweck: "Strauß: kopf 0 steckt im Sand, kopf 1 schaut heraus; schuettelt; liest schaut er auf einen Brief vor sich", gruppe: "gross", b: 520, h: 500, griff: "fest", werte: { kopf: 0, schuettelt: 0, liest: 0 },
    zeichne(z, o) {
      const f = o.f || 0, u = klemm(o.kopf), sch = klemm(o.schuettelt) * 20 * Math.sin(f * 1.3), le = weich(klemm(o.liest)), raus = klemm((u - 0.15) / 0.85), Kx = misch(130, 200, weich(raus)) + sch, Ky = misch(-8, misch(-420, -330, le), weich(raus)), po = 5 * Math.sin(f / 8) * (1 - u);
      const bein = (x, d) => z.zug(d, z.A * 1.7) + z.ring(x, -100, 12) + z.ring(x + 8, -6, 9) + z.ring(x + 24, -6, 9) + z.ring(x + 40, -6, 9);
      let s = bein(-112, "M-96,-190L-112,-100L-96,-8") + bein(-32, "M-40,-190L-32,-100L-48,-8").replace(/$/, "");
      const hals = `M0,-270C${misch(60, 70, raus)},${misch(-370, -250, raus)} ${misch(130, 150, raus)},${misch(-330, -300, raus)} ${Kx},${Ky}`; s += roehre(z, hals, 28);
      if (u > 0.12) { const hb = z.form("M-40,0C-42,-34 -20,-48 6,-46S50,-24 46,4S20,40 -6,36S-40,26 -40,0Z") + z.eck([[38, -10], [100, 4], [40, 24]]) + z.zug("M42,8H86") + auge(z, 6, -14, 21, 0.7, le ? 0.7 : 0.1, 0) + z.zug("M-20,-46l-10,-24M-4,-50v-26M12,-48l10,-22", z.A); s += z.gruppe(hb, { x: Kx, y: Ky, dreh: misch(70, le * 24, weich(raus)) }); }
      const B = []; for (let i = 0; i < 15; i++) { const a = i / 15 * PI2; B.push([-62 + 104 * Math.cos(a), -250 + 66 * Math.sin(a), 30]); }
      const feder = z.ring(-172, -280, 21) + z.ring(-164, -316, 22) + z.ring(-134, -334, 21) + B.map(([x, y, r]) => z.ring(x, y, r)).join("") + z.oval(-62, -250, 106, 68, WEISS, 0); s += z.gruppe(z.gruppe(feder, { x: 26, y: 200 }), { x: -26, y: -200, dreh: po });
      const loch = u < 0.6 ? z.form("M66,4C76,-34 180,-34 194,4Z") + z.zug("M44,-10h10M208,-10h12M70,-34l-8,-8M190,-34l8,-8") : z.form("M66,4C76,-14 100,-18 130,-10S180,-14 194,4Z") + z.oval(130, -4, 36, 7, INK, 0); return s + loch;
    } },
  yeti: { zweck: "Yeti, reicht bis zur Decke und schaut unschuldig weg; zettel: er hält einen Zettel hoch (text), koffer: er trägt einen kleinen Koffer und geht (rollt nicht, setzt Fuß vor Fuß)", gruppe: "gross", b: 560, h: 620, griff: "fest", faehrt: true, werte: { zettel: 0, koffer: 0 },
    zeichne(z, o) {
      const w = (o.weg || 0) / 60, geh = o.weg ? 1 : 0, ze = weich(klemm(o.zettel)), fuss = (x, i) => { const h = geh * Math.max(0, Math.sin(w * Math.PI + i * Math.PI)) * 26, v = geh * Math.cos(w * Math.PI + i * Math.PI) * 26; return z.form(`M${x - 76 + v},${-h}C${x - 100 + v},${-24 - h} ${x - 70 + v},${-64 - h} ${x + v},${-64 - h}S${x + 100 + v},${-24 - h} ${x + 76 + v},${-h}Z`); };
      const buckel = (cx, cy, rx, ry, n, r) => { let s = ""; for (let i = 0; i < n; i++) { const a = i / n * PI2, c = Math.cos(a), q = Math.sin(a), e = 2 / 2.3; s += z.ring(cx + rx * Math.sign(c) * Math.abs(c) ** e, cy + ry * Math.sign(q) * Math.abs(q) ** e, r); } return s + z.oval(cx, cy, rx + 3, ry + 3, WEISS, 0); };
      const arm = (s, hoch) => { const A = [[s * 214, -420], [s * misch(262, 300, hoch), misch(-340, -470, hoch)], [s * misch(262, 296, hoch), misch(-250, -500, hoch)], [s * misch(238, 330, hoch), misch(-180, -520, hoch)]]; let r = ""; for (let i = 0; i <= 4; i++) { const p = bogen(A, i / 4); r += z.ring(p[0], p[1], 38); } let d = `M${A[0]}C${A.slice(1).join(" ")}`; return r + z.zug(d, 62 * z.k, WEISS); };
      const wank = geh * 2 * Math.sin(w * Math.PI);
      const kopf = z.ring(-104, -482, 24) + z.ring(104, -482, 24) + z.form("M-104,-470C-104,-534 -52,-560 0,-560S104,-534 104,-470S52,-380 0,-380S-104,-406 -104,-470Z") + auge(z, -40, -486, 36, 0.95, -0.2) + auge(z, 40, -486, 36, 0.95, -0.2) + z.zug("M-72,-538Q-46,-552 -18,-540M18,-540Q46,-552 72,-538", z.A) + z.ring(10, -420, 11, WEISS);
      let s = fuss(-104, 0) + fuss(104, 1) + buckel(0, -300, 214, 214, 22, 42) + arm(-1, 0) + (ze > 0.02 ? "" : arm(1, 0)) + z.gruppe(kopf, { dreh: -4 }) + z.form("M-150,-512C-196,-520 -222,-540 -230,-560C-200,-560 -166,-552 -140,-536Z") + z.form("M150,-512C196,-520 222,-540 230,-560C200,-560 166,-552 140,-536Z");
      if (ze > 0.02) s += arm(1, ze) + z.gruppe(z.kiste(-84, -84, 168, 134, z.GRUEN) + z.text(o.text, 0, -18, 150, 60), { x: misch(238, 344, ze), y: misch(-200, -540, ze), dreh: 5, sx: ze, sy: ze });
      if (o.koffer > 0.5) s += z.gruppe(z.zug("M-22,-86V-104H22V-86", 8) + z.kiste(-58, -86, 116, 82, INK) + z.zug("M-30,-86V-4M30,-86V-4", z.I, WEISS), { x: 246, y: -60, dreh: geh * 6 * Math.sin(w * Math.PI) }) + z.ring(246, -166, 32);
      return z.gruppe(s, { dreh: wank });
    } },
  hamster: { zweck: "Datenhamster: voll 0 bis 1 füllt die Backen; rutsche: true, aus dem Mundwinkel schaut eine kleine Rutsche; blatt hält er ein Blatt in den Pfoten hin (blatt 0 bis 1); hammer: true, er hämmert mit", gruppe: "gross", b: 460, h: 420, griff: "fest", auf: [-60, 180, 260], werte: { voll: 1, blatt: 0 },
    zeichne(z, o) {
      const f = o.f || 0, v = 0.7 + 0.3 * klemm(o.voll) + 0.012 * Math.sin(f / 7), b = weich(klemm(o.blatt)), kau = 3 * Math.sin(f / 4) * klemm(o.voll);
      let s = z.form("M-74,0C-84,-24 -62,-42 -38,-42S0,-24 -6,0ZM6,0C0,-24 14,-42 38,-42S84,-24 74,0Z") + z.form("M-80,-30C-98,-80 -80,-154 0,-154S98,-80 80,-30C56,-14 -56,-14 -80,-30Z") + z.ring(-74, -366, 34) + z.ring(74, -366, 34) + z.ring(-74, -366, 15) + z.ring(74, -366, 15);
      s += z.form(`M0,-392C62,-392 98,-354 104,-306C${184 * v},-296 ${228 * v},${-246 + kau} ${214 * v},-190C${200 * v},-136 ${136 * v},-116 80,-142C42,-116 -42,-116 -80,-142C${-136 * v},-116 ${-200 * v},-136 ${-214 * v},-190C${-228 * v},${-246 - kau} ${-184 * v},-296 -104,-306C-98,-354 -62,-392 0,-392Z`);
      s += auge(z, -42, -312, 41, b ? 0.8 : -0.8, b ? 0.4 : 0.1) + auge(z, 42, -312, 41, b ? 0.8 : -0.8, b ? 0.4 : 0.1) + z.zug("M-74,-364Q-46,-354 -18,-360M18,-360Q46,-354 74,-364", z.A) + z.ring(0, -254, 11, INK, 0);
      s += o.rutsche ? z.zug("M20,-220Q52,-204 76,-222", z.A) + z.gruppe(z.zug("M0,0V64M22,0V64M0,20H22M0,40H22", 7) + z.form("M20,-4C60,6 60,60 108,64V80C50,78 44,30 20,16Z", o.gruen ? GRUEN : WEISS) + z.zug("M-4,-4V-24H24V-4", 7), { x: 86, y: -232, dreh: -10 }) : o.voll > 0.3 && b < 0.3 ? blattpapier(z, -26, -202, 54, 72, -18) + blattpapier(z, 32, -206, 58, 72, 14) + z.zug("M-40,-228H44", z.A) : z.zug("M-22,-220Q0,-206 22,-220", z.A);
      if (o.hammer) { const h = f % 16, wi = h < 9 ? misch(0, -62, weich(h / 9)) : misch(-62, 0, ((h - 9) / 7) ** 2); s += roehre(z, "M-58,-104C-74,-84 -70,-64 -56,-58", 24) + z.gruppe(roehre(z, "M0,0C28,8 54,-10 66,-34", 24) + z.kiste(60, -118, 14, 92) + z.kiste(34, -150, 82, 40, INK), { x: 62, y: -100, dreh: wi + 34 }); }
      else if (b > 0.02) { const X = misch(60, 226, b); s += roehre(z, `M58,-104C100,-60 ${X - 60},-70 ${X - 24},-96`, 24) + blattpapier(z, X + 14, -110, 84, 108, 6, z.GRUEN) + roehre(z, `M${X - 30},-94l14,-4`, 24) + roehre(z, "M-58,-104C-74,-84 -70,-64 -56,-58", 24); }
      else s += roehre(z, "M-58,-104C-74,-84 -70,-64 -56,-58", 24) + roehre(z, "M58,-104C74,-84 70,-64 56,-58", 24);
      return s;
    } },
  papierberg: { zweck: "Berg aus Papier, wächst (hoch), und mit ihm der Zaun davor (zaun 0 bis 1)", gruppe: "gross", b: 820, h: 330, griff: "fest", auf: [-300, -120, 120], hoch: o => 330 * klemm(o.hoch), werte: { hoch: 1, zaun: 0 },
    zeichne(z, o) {
      const n = Math.round(76 * klemm(o.hoch)), za = klemm(o.zaun); let s = "", i = 0; const l = [];
      for (let r = 0; r < 9; r++) { const m = 15 - Math.round(r * 1.5); for (let j = 0; j < m; j++, i++) l.push([(j - (m - 1) / 2) * 50 + 18 * (zufall(i) - 0.5), -28 - r * 32 + 12 * (zufall(i + 33) - 0.5), (zufall(i + 71) - 0.5) * 70, i]); }
      s = l.slice(0, n).map(([x, y, d, k]) => blattpapier(z, x, y, 62, 78, d, WEISS, 3)).join("");
      if (za > 0.01) { const h = 40 + 150 * za; let q = ""; for (let k = 0; k < 11; k++) q += z.eck([[-400 + k * 76, 0], [-400 + k * 76, -h], [-376 + k * 76, -h - 22], [-352 + k * 76, -h], [-352 + k * 76, 0]]); s += z.gruppe(z.kiste(-410, -h * 0.78, 820, 14, INK, 0) + q + z.kiste(-410, -h * 0.34, 820, 12, INK, 0), {}); }
      return s;
    } },
  bedenkentraeger: { zweck: "Bedenkenträger unter seiner Sorgenwolke; falten 1: er faltet sie zusammen wie einen Regenschirm und hält sie unter dem Arm; nickt; schild: Schild mit Fragezeichen hoch; geht Fuß vor Fuß", gruppe: "gross", b: 380, h: 520, griff: "fest", faehrt: true, werte: { falten: 0, nickt: 0, schild: 0 },
    zeichne(z, o) {
      const f = o.f || 0, u = klemm(o.falten), geh = o.weg ? 1 : 0, w = (o.weg || 0) / 44, zu = weich(klemm(u / 0.6)), ab = weich(klemm((u - 0.55) / 0.45)), nick = klemm(o.nickt) * Math.max(0, Math.sin(f / 5)), froh = u > 0.7, sb = weich(klemm(o.schild));
      const fuss = (x, i) => { const h = geh * Math.max(0, Math.sin((w + i) * Math.PI)) * 18, v = geh * Math.cos((w + i) * Math.PI) * 18; return z.form(`M${x - 40 + v},${-h}C${x - 60 + v},${-18 - h} ${x - 40 + v},${-42 - h} ${x + v},${-42 - h}S${x + 60 + v},${-18 - h} ${x + 40 + v},${-h}Z`); };
      /* Die Wolke hat einen Stock wie ein Schirm; zu: Ihre Buckel legen sich an den Stock */
      const br = misch(1, 0.2, zu), ho = misch(1, 1.35, zu), wolke = z.zug(`M0,40V${misch(150, 92, ab)}`, 9) + (zu < 0.98 ? z.gruppe(z.form("M-116,0C-172,-4 -172,-78 -116,-84C-106,-150 -22,-172 20,-116C56,-152 134,-124 126,-66C176,-58 172,-2 116,0Z"), { sx: br, sy: ho, y: 40 * zu }) : z.zug("M0,-160V-196", 9) + z.form("M0,-170C30,-150 24,-126 34,-108S30,-70 38,-48S26,8 14,30C8,44 -8,44 -14,30C-26,8 -46,-28 -38,-48S-26,-90 -34,-108S-30,-150 0,-170Z") + z.zug("M-10,-140Q-4,-60 -8,24M12,-130Q6,-60 8,20") + z.kiste(-36, -54, 72, 18, INK)) + (zu < 0.3 ? z.zug([-64, 0, 64].map((x, i) => { const y = 16 + (f * 3 + i * 14) % 40; return `M${x},${y}l-9,22`; }).join(""), z.A) : "");
      const Wx = misch(0, 128, ab), Wy = misch(-400, -150, ab), Wd = misch(0, 152, ab), hand = u > 0.02 ? [misch(misch(118, 14, klemm(u * 4)), 120, ab), misch(misch(-230, -290, klemm(u * 4)), -132, ab)] : [120, -228 + 5 * Math.sin(f / 9)];
      let s = fuss(-70, 0) + fuss(70, 1); const wo = z.gruppe(wolke, { x: Wx, y: Wy, dreh: Wd }); s += ab > 0.4 ? "" : wo;
      s += roehre(z, "M-96,-96C-124,-78 -130,-52 -122,-34", 26) + (sb > 0.02 ? "" : "");
      s += z.form("M-122,-42C-148,-104 -130,-200 -70,-226C-34,-244 34,-244 70,-226C130,-200 148,-104 122,-42C88,-12 -88,-12 -122,-42Z");
      const G = z.ring(-48, -234, 41) + z.ring(48, -234, 41) + auge(z, -48, -238, 30, froh ? 0.4 : 0.2, froh ? 0 : 0.3) + auge(z, 48, -238, 30, froh ? 0.4 : -0.2, froh ? 0 : 0.3) + z.zug("M-8,-236H8", z.A) + z.zug(froh ? "M-80,-296Q-50,-308 -20,-296M20,-296Q50,-308 80,-296" : "M-82,-290Q-60,-306 -18,-282M18,-282Q60,-306 82,-290", z.A) + z.zug(froh ? "M-34,-156Q0,-134 34,-156" : "M-60,-148Q-36,-164 -18,-148T20,-154T60,-160", z.A);
      s += z.gruppe(G, { y: 16 * nick }) + (ab > 0.4 ? wo : "");
      s += roehre(z, `M94,-104C${misch(122, 140, ab)},-130 ${hand[0] + 6},${hand[1] + 60} ${hand[0]},${hand[1]}`, 26);
      if (sb > 0.02) s += z.gruppe(z.kiste(-7, -10, 14, 150, INK) + z.kiste(-58, -120, 116, 116, z.GRUEN) + z.text("?", 0, -60, 90, 96), { x: hand[0] + 4, y: hand[1] - 40, sy: sb }) + z.ring(hand[0] + 2, hand[1] + 6, 17);
      return s;
    } },
  sturschloss: { zweck: "Schloss mit verschränkten Armen; liest schaut es auf die Karte vor sich, geht Fuß vor Fuß zur Seite", gruppe: "gross", b: 340, h: 430, griff: "fest", faehrt: true, werte: { liest: 0, offen: 0 },
    zeichne(z, o) {
      const l = weich(klemm(o.liest)), of = weich(klemm(o.offen)), geh = o.weg ? 1 : 0, w = (o.weg || 0) / 40, fuss = (x, i) => { const h = geh * Math.max(0, Math.sin((w + i) * Math.PI)) * 16, v = geh * Math.cos((w + i) * Math.PI) * 16; return z.kiste(x - 30 + v, -26 - h, 60, 26, INK); };
      const bg = "M-84,-290V-350Q-84,-420 0,-420T84,-350V" + (of > 0.1 ? "-330" : "-290");
      return z.gruppe(z.zug(bg, 40) + z.zug(bg, 40 - 2 * z.A, WEISS), { y: -26 * of }) + fuss(-70, 0) + fuss(70, 1) + z.kiste(-150, -296, 300, 270) + z.zug("M-134,-280v.1M134,-280v.1M-134,-42v.1M134,-42v.1", 9) + z.ring(-52, -222, 30) + z.ring(52, -222, 30) + z.ring(-52 + 8 * l, -222 + 14 * l, 14, INK, 0) + z.ring(52 + 8 * l, -222 + 14 * l, 14, INK, 0) + z.zug(l > 0.5 ? "M-84,-266Q-52,-276 -22,-264M22,-264Q52,-276 84,-266" : "M-88,-258L-24,-244M88,-258L24,-244", z.A * 1.4) + z.zug(l > 0.5 ? "M-26,-172Q0,-164 26,-172" : "M-30,-164Q0,-178 30,-164", z.A) + roehre(z, "M-152,-150C-190,-90 -60,-70 74,-112", 32) + roehre(z, "M152,-150C190,-90 60,-60 -74,-104", 32) + (o.gruen ? z.ring(0, -196, 0.1, GRUEN, 0) : "");
    } }
});
}
