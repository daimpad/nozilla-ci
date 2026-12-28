/* Requisiten: Ballon, Listen und Felder, offener Kasten, Pfeil, Schirm, Werkzeug, Achsen, Profil, Zahnrad. Aufbau: requisit.js, Liste: KATALOG-REQUISITEN.md */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), misch = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180, weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };
const paar = p => p.map(r1).join(",");
/* Glühbirne, Mitte des Glases bei (0, 0), Glas mit Radius 30 */
const birne = (z, an) => z.form("M-13,38C-14,26 -30,18 -30,0C-30,-17 -17,-30 0,-30S30,-17 30,0C30,18 14,26 13,38Z", an ? z.GRUEN : WEISS) + z.kiste(-13, 38, 26, 18, WEISS, z.I) + z.zug("M-13,47h26M-5,38V8l-6,-9l6,4l5,-5l5,5l6,-4l-6,9V38", 3);
/* Reihenfolge der Zeilen: von der alten in die neue, u von 0 bis 1 */
const platz = (i, neu, u) => neu ? misch(i, neu.indexOf(i) < 0 ? i : neu.indexOf(i), weich(u)) : i;

Object.assign(REQUISIT, {
  /* ---- von mehreren Serien gebraucht ------------------------------------ */
  ballon: { zweck: "Ballon mit Glühbirne an einem Faden, schwebt; gross 0.4 bis 2; mit text statt Birne", gruppe: "schnur", b: 150, h: 435, griff: "stiel", an: [0, -24], werte: { gross: 1, an: 0 },
    zeichne(z, o) {
      const g = Math.max(o.gross, 0.1), f = o.f || 0, x = 9 * Math.sin(f * 0.05), y = -345 - 5 * Math.sin(f * 0.083) - 40 * (g - 1), w = 4 * Math.sin(f * 0.05 - 0.6), an = o.an > 0.5;
      const kn = [x - 88 * g * Math.sin(-w * RAD), y + 88 * g];
      const huelle = z.form(`M0,${88 * g}C${-49 * g},${58 * g} ${-76 * g},${20 * g} ${-76 * g},${-12 * g}C${-76 * g},${-54 * g} ${-42 * g},${-88 * g} 0,${-88 * g}S${76 * g},${-54 * g} ${76 * g},${-12 * g}C${76 * g},${20 * g} ${49 * g},${58 * g} 0,${88 * g}Z`) + z.zug(`M${-60 * g},${-24 * g}Q${-56 * g},${-60 * g} ${-30 * g},${-72 * g}`) + z.eck([[-9, 88 * g + 12], [9, 88 * g + 12], [0, 88 * g - 2]], INK, z.I);
      const k = Math.min(g, 1.2), innen = o.text ? z.text(o.text, 0, -10 * g, 124 * g, 70 * g) : z.gruppe(birne(z, an), { y: -12 * g, sx: k, sy: k });
      return z.zug(`M${r1(kn[0])},${r1(kn[1] + 10)}Q${r1(kn[0] - 16)},${r1((kn[1] + 0) * 0.55)} 0,-24Q8,-10 -4,0`, z.A) + z.gruppe(huelle + innen, { x, y, dreh: w });
    } },
  liste: { zweck: "Liste auf Papier, rollt sich unten weiter ab (lang 0 bis 3), Zeilen tauschen (tausch); zeilen: Wörter, neu: Reihenfolge danach", gruppe: "papier", b: 180, h: 280, griff: "vorn", an: [0, -240], duenn: true, werte: { lang: 1, tausch: 0 },
    zeichne(z, o) {
      const l = 40 + 240 * Math.max(o.lang, 0), t = o.zeilen || [], n = Math.max(t.length, Math.ceil((l - 60) / 40)), oben = -280, unten = oben + l, a = 40; let s = z.kiste(-90, oben, 180, l);
      if (o.text) s += z.kiste(-90, oben, 180, 40, INK) + z.text(o.text, 0, oben + 20, 164, 28, { farbe: WEISS });
      const ab = oben + (o.text ? 62 : 28);
      for (let i = 0; i < n; i++) {
        const p = platz(i, o.neu, o.tausch), y = ab + p * a; if (y > unten - 34) continue;
        const v = o.neu && o.tausch > 0 && o.tausch < 1 && platz(i, o.neu, 1) !== i ? (i % 2 ? 12 : -12) * Math.sin(Math.PI * weich(o.tausch)) : 0;
        s += z.gruppe(z.kiste(-76, -8, 16, 16, i === (o.gruene ?? 0) ? z.GRUEN : WEISS, z.I) + (t[i] ? z.text(t[i], 14, 0, 132, 28, { links: true }) : z.zug(`M-46,0H${10 + 60 * zufall(i + 3)}`, z.A)), { x: v, y });
      }
      return s + z.kiste(-96, unten - 12, 192, 24) + z.zug(`M-84,${unten - 3}H84`, 3);
    } },
  felder: { zweck: "großer Bogen mit Feldern: kopf (Wörter), reihen (Listen von Wörtern, leer = Strich, null = frei); Zeilen tauschen oder rücken ein, Spalten klappen auf; rechts: Platz in jedem Feld für einen Haken", gruppe: "papier", b: 480, h: 330, griff: "vorn", duenn: true,
    werte: { voll: 1, spalten: 9, tausch: 0, ruecke: 0 },
    zeichne(z, o) {
      const kopf = o.kopf || ["", "", ""], reihen = o.reihen || [["", "", ""], ["", "", ""], ["", "", ""], ["", "", ""]], m = Math.min(Math.max(o.spalten, 0.02), kopf.length), alle = kopf.length, br = 480 / alle, B = br * m, x0 = -240;
      const hk = kopf.some(Boolean) ? 54 : 0, hz = (330 - hk) / reihen.length, zahl = reihen.reduce((q, r) => q + r.length, 0); let s = z.kiste(x0, -330, B, 330), d = "", w = "";
      if (hk) s += z.kiste(x0, -330, B, hk, INK);
      const ganz = Math.floor(m + 1e-6), frei = o.rechts || 0;
      /* eine Schriftgröße für den Kopf und eine für alle Reihen: die des längsten Worts, damit keins ohne Grund hervortritt */
      const gleich = (l, b, h) => Math.min(...l.filter(Boolean).map(t => z.satz(t, b * z.k, h * z.k).gr / z.k), 1e3);
      const grKopf = gleich(kopf, br - 16, hk - 16), grFeld = gleich(reihen.flat(), br - 18 - frei - (o.rueckt ? 34 : 0), Math.min(hz - 14, 60));
      kopf.forEach((t, i) => { if (i < ganz) w += z.text(t, x0 + br * (i + 0.5), -330 + hk / 2, br - 16, hk - 16, { farbe: WEISS, hoechst: grKopf }); if (i && i <= m) d += `M${x0 + br * i},${-330 + hk}V0`; });
      let nr = 0;
      reihen.forEach((r, i) => {
        const y = -330 + hk + hz * platz(i, o.neu, o.tausch), rein = (o.rueckt || []).includes(i) ? 34 * weich(o.ruecke) : 0, quer = o.neu && platz(i, o.neu, 1) !== i ? 26 * Math.sin(Math.PI * weich(o.tausch)) : 0;
        if (i) d += `M${x0},${-330 + hk + hz * i}H${x0 + B}`;
        r.forEach((t, j) => {
          const da = nr++ < o.voll * zahl - 1e-6; if (!da || j >= ganz || t === null) return;
          const x = x0 + br * j, gr = o.gruen && (o.feld || [0, 0])[0] === i && (o.feld || [0, 0])[1] === j; if (gr) w += z.kiste(x + 7, y + 7, br - 14, hz - 14, GRUEN, z.I);
          w += t ? z.text(t, x + (br - frei) / 2 + quer + rein / 2, y + hz / 2, br - 18 - frei - rein, Math.min(hz - 14, 60), { hoechst: grFeld }) : z.zug(`M${x + 16 + rein + quer},${y + hz / 2}h${(br - 44 - rein) * (0.5 + 0.5 * zufall(i * 7 + j + 1))}`, z.A);
        });
      });
      s += z.zug(d) + w;
      if (m > ganz) { const u = m - ganz, x = x0 + br * ganz, k = br * u; s += z.eck([[x, -330], [x + k, -330 - 22 * Math.sin(Math.PI * u)], [x + k, 22 * Math.sin(Math.PI * u)], [x, 0]], z.RASTER); }
      return s;
    } },
  "kasten-offen": { zweck: "Kasten mit Wort, oben offen, Dinge fallen hinein", gruppe: "behaelter", b: 210, h: 170, griff: "vorn", in: [-12, 180], werte: {},
    zeichne: (z, o) => [z.eck([[-105, -150], [105, -150], [90, -176], [-90, -176]], INK), z.kiste(-105, -150, 210, 150) + z.kiste(-105, -150, 210, 14, z.GRUEN) + (o.text ? z.text(o.text, 0, -66, 186, 84) : z.zug("M-60,-66H60"))] },
  pfeil: { zweck: "dicker Pfeil nach rechts, mit strich: true gestrichelt; wächst (lang) oder gibt nach (biegt); nach: links, hoch, runter", gruppe: "schilder", b: 260, h: 96, griff: "vorn", werte: { lang: 1, biegt: 0 }, breit: o => 260 * klemm(o.lang, 0.1, 3),
    zeichne(z, o) {
      const l = 260 * klemm(o.lang, 0.05, 3), k = Math.min(70, l * 0.6), a = -l / 2, e = l / 2 - k, F = o.gruen ? GRUEN : o.weiss ? WEISS : INK, b = 46 * klemm(o.biegt, -1, 1); let s = "";
      const spitze = z.gruppe(z.eck([[0, -48], [k, 0], [0, 48]], F), { x: e, y: -48 + b, dreh: b ? b * 0.9 : 0 });
      if (o.strich) { const n = Math.max(1, Math.round((e - a) / 44)), w = (e - a) / n; for (let i = 0; i < n; i++) s += z.gruppe(z.kiste(0, -20, w * 0.62, 40, F), { x: a + i * w, y: -48 + b * ((i + 0.3) / n) ** 2, dreh: b * 0.6 * i / n }); }
      else if (e > a + 1) s = z.form(`M${a},-70Q${misch(a, e, 0.6)},-70 ${e + 1},${-70 + b}V${-26 + b}Q${misch(a, e, 0.6)},-26 ${a},-26Z`, F);
      const t = o.text && e - a > 60 ? z.text(o.text, (a + e) / 2 + 8, -48 + b * 0.3, e - a - 12, 36, { farbe: F === INK ? WEISS : INK }) : "", nach = { links: 180, hoch: -90, runter: 90 }[o.nach];
      return nach ? z.gruppe(z.gruppe(s + spitze, { y: 48 }), { y: -48, dreh: nach }) + (o.nach === "links" ? z.gruppe(t, { x: 2 * -((a + e) / 2 + 8) }) : "") : s + spitze + t;
    } },
  schirm: { zweck: "Regenschirm, auf und zu", gruppe: "geraete", b: 320, h: 452, griff: "stiel", an: [0, -34], werte: { auf: 0 }, breit: o => misch(60, 320, klemm(o.auf)),
    zeichne(z, o) {
      const u = weich(klemm(o.auf)), b = misch(17, 160, u), y = misch(-150, -318, u), F = o.gruen ? GRUEN : INK, L = o.gruen ? INK : WEISS, n = 4; let saum = `M${-b},${y}C${-b * 0.96},${misch(-300, -398, u)} ${-b * misch(0.3, 0.56, u)},-436 0,-436S${b * 0.96},${misch(-300, -398, u)} ${b},${y}`, rippe = "";
      for (let i = 0; i < n; i++) { const x = b - (i + 0.5) * 2 * b / n; saum += `Q${x},${y - 30 * u} ${b - (i + 1) * 2 * b / n},${y}`; }
      for (let i = 1; i < n; i++) { const x = b - i * 2 * b / n; rippe += `M${x},${y}Q${x * 1.02},-404 0,-434`; }
      return z.zug("M0,-446V-22Q0,0 -16,0T-32,-20", 13) + z.zug("M0,-150V-22Q0,0 -16,0T-32,-20", 13 - 2 * z.A + 1, WEISS) + z.form(saum + "Z", F) + (u > 0.12 ? z.zug(rippe, z.I, L) : z.zug(`M-14,-200L15,-212`, z.A, L)) + z.zug("M0,-436V-452", 8);
    } },
  werkzeug: { zweck: "Werkzeug; form: schluessel (Schraubenschlüssel), zange, gartenschere, saege, kelle", gruppe: "geraete", b: 90, h: 170, griff: "stiel", an: [0, -36], werte: { auf: 0 },
    zeichne(z, o) {
      const u = klemm(o.auf), W2 = 4 + 16 * u;
      const halb = (s, kopf, griff) => z.gruppe((s < 0 ? kopf : "") + griff + (s > 0 ? kopf : ""), { x: 0, y: -92, dreh: s * W2 });
      if (o.form === "zange") return [-1, 1].map(s => halb(s, z.form(`M${-s * 3},-4L${-s * 16},-34L${-s * 6},-76L0,-76L${s * 2},-4Z`, INK), z.form(`M${-s * 8},0Q${s * 22},26 ${s * 20},92H${s * 8}Q${s * 8},36 ${s * -8},8Z`, z.GRUEN))).join("") + z.ring(0, -92, 7, WEISS, z.I);
      if (o.form === "gartenschere") return [-1, 1].map(s => halb(s, z.form(s < 0 ? "M4,-2Q-20,-34 -4,-78Q12,-44 10,-2Z" : "M-8,-2Q14,-22 16,-56Q-4,-44 -12,-8Z", s < 0 ? WEISS : INK), z.form(`M${-s * 8},0Q${s * 26},28 ${s * 24},92H${s * 10}Q${s * 8},36 ${s * -8},8Z`, z.GRUEN))).join("") + z.ring(0, -92, 7, WEISS, z.I);
      if (o.form === "saege") { let d = "M-16,-60L-30,-168H22L26,-60Z", t = ""; for (let i = 0; i < 9; i++) t += `L${32 - (i % 2 ? 0 : 0)},${-160 + i * 11}L24,${-154 + i * 11}`; return z.form(`M-16,-60L-30,-168H22${t}L24,-60Z`) + z.form("M-26,-64H34V-6Q34,0 26,0H-14Q-26,0 -26,-12Z", INK) + z.form("M-8,-46H16V-18H-8Z", PAPIER, z.I); }
      if (o.form === "kelle") return z.zug("M0,-60V-90Q0,-104 10,-104", 12) + z.eck([[-34, -110], [38, -110], [2, -170]], WEISS) + z.form("M-10,-62H10L12,-6Q12,0 0,0T-12,-6Z", INK);
      return z.form("M-11,-8V-112Q-34,-122 -34,-146Q-34,-160 -22,-170L-12,-144L0,-138L12,-144L22,-170Q34,-160 34,-146Q34,-122 11,-112V-8Q11,2 0,2T-11,-8Z", z.GRUEN) + z.ring(0, -14, 5, INK, 0) + z.zug("M0,-32V-104");
    } },
  spielfeld: { zweck: "Feld mit zwei Achsen, vier Felder, Steine liegen darin; achsen: [quer, hoch], felder: vier Wörter, steine: [[rechts, hoch, Wort]] von 0 bis 1", gruppe: "papier", b: 520, h: 400, griff: "vorn", duenn: true, werte: { steine_da: 9 },
    zeichne(z, o) {
      const x0 = -190, y0 = -62, b = 440, h = 322, t = o.felder || [], st = o.steine || []; let s = z.kiste(x0, y0 - h, b, h) + z.zug(`M${x0 + b / 2},${y0}V${y0 - h}M${x0},${y0 - h / 2}H${x0 + b}`, z.I);
      if (o.gruen && o.feld !== undefined) s += z.kiste(x0 + (o.feld % 2) * b / 2, y0 - h + Math.floor(o.feld / 2) * h / 2, b / 2, h / 2, GRUEN);
      t.forEach((w, i) => { s += z.text(w, x0 + b * (i % 2 ? 0.75 : 0.25), y0 - h * (i < 2 ? 0.75 : 0.25), b / 2 - 24, 50); });
      s += z.zug(`M${x0},${y0}V${y0 - h - 26}M${x0},${y0}H${x0 + b + 20}`, z.A + 4) + z.eck([[x0 - 13, y0 - h - 18], [x0 + 13, y0 - h - 18], [x0, y0 - h - 38]], INK, 0) + z.eck([[x0 + b + 12, y0 - 13], [x0 + b + 12, y0 + 13], [x0 + b + 32, y0]], INK, 0);
      s += z.text((o.achsen || [])[0], x0 + b / 2, y0 + 34, b, 40) + z.text((o.achsen || [])[1], x0 - 34, y0 - h / 2, h, 40, { dreh: -90 });
      st.forEach(([u, v, w], i) => { const d = klemm(o.steine_da - i); if (d <= 0) return; const X = x0 + b * u, Y = y0 - h * v - 60 * (1 - weich(d)); s += w ? z.kiste(X - 54, Y - 22, 108, 44) + z.text(w, X, Y, 96, 32) : z.kiste(X - 17, Y - 17, 34, 34, INK, 0) + z.kiste(X - 9, Y - 9, 18, 18, WEISS, 0); });
      return s;
    } },
  vieleck: { zweck: "Vieleck als Profil; ecken: Wörter, profil und profil2: Zahlen von 0 bis 1; das zweite legt sich darüber (zwei), klafft: Nummer der Ecke mit Lücke", gruppe: "bild", b: 400, h: 400, griff: "vorn", werte: { da: 1, zwei: 0 },
    zeichne(z, o) {
      const p1 = o.profil || [0.9, 0.7, 0.85, 0.6, 0.8], p2 = o.profil2 || [0.85, 0.75, 0.35, 0.65, 0.75], n = p1.length, R = 150, Y = -200, u = weich(klemm(o.da)), v = weich(klemm(o.zwei));
      const P = (i, r) => { const w = (i / n * 360 - 90) * RAD; return [r1(R * r * Math.cos(w)), r1(Y + R * r * Math.sin(w))]; }, alle = r => p1.map((q, i) => P(i, typeof r === "number" ? r : r(i)));
      let s = z.eck(alle(1)) + z.eck(alle(0.5), "none", 3) + z.zug(p1.map((_, i) => `M0,${Y}L${paar(P(i, 1))}`).join(""), 3);
      if (u > 0.02) s += z.eck(alle(i => p1[i] * u), z.RASTER);
      if (v > 0.02) s += z.gruppe(z.eck(alle(i => p2[i]), "none", z.A + 4), { y: -90 * (1 - v) });
      if (o.klafft !== undefined && v > 0.95) { const a = P(o.klafft, p2[o.klafft]), b = P(o.klafft, p1[o.klafft]); s += z.zug(`M${paar(a)}L${paar(b)}`, 22) + z.zug(`M${paar(a)}L${paar(b)}`, 13, o.gruen ? GRUEN : WEISS); }
      (o.ecken || []).forEach((t, i) => { const [x, y] = P(i, 1), w = Math.cos((i / n * 360 - 90) * RAD); s += z.text(t, x + (Math.abs(w) < 0.2 ? 0 : Math.sign(w) * 76), y + (Math.abs(w) < 0.2 ? (y < Y ? -24 : 26) : 0), 132, 34); });
      return s;
    } },
  zahnrad: { zweck: "Zahnrad mit Wort; dreht sich (dreh in Grad, oder tempo: Grad je Bild), bruch: Zahl der fehlenden Zähne", gruppe: "geraete", b: 210, h: 210, griff: "vorn", an: [0, -105], werte: { dreh: 0, bruch: 0 },
    zeichne(z, o) {
      const n = o.zaehne || 12, r = 82, R = 105, k = Math.round(o.bruch), P = (q, w) => paar([q * Math.cos(w * RAD), q * Math.sin(w * RAD)]), a = 360 / n; let d = "";
      for (let i = 0; i < n; i++) { const w = i * a; d += `${i ? "L" : "M"}${P(r, w)}`; d += i < k ? `L${P(r - 9, w + a * 0.3)}L${P(r + 5, w + a * 0.42)}L${P(r, w + a * 0.62)}` : `L${P(R, w + a * 0.1)}L${P(R, w + a * 0.48)}L${P(r, w + a * 0.6)}`; d += `L${P(r + 1, w + a * 0.8)}`; }
      const F = o.gruen ? GRUEN : o.text || o.weiss ? WEISS : INK;
      return z.gruppe(z.form(d + "Z", F) + (o.text ? "" : z.ring(0, 0, 26, F === INK ? WEISS : INK, 0) + z.ring(0, -54, 9, F === INK ? WEISS : INK, 0) + z.ring(47, 27, 9, F === INK ? WEISS : INK, 0) + z.ring(-47, 27, 9, F === INK ? WEISS : INK, 0)), { y: -105, dreh: o.dreh + (o.tempo || 0) * (o.f || 0) }) + (o.text ? z.text(o.text, 0, -105, 138, 70) : "");
    } },

  /* ---- Papier und Karten ------------------------------------------------ */
  kartenschachtel: { zweck: "Schachtel mit Karten, vorn ein Wort oder Zeichen", gruppe: "behaelter", b: 100, h: 124, griff: "vorn", in: [-14, 78], werte: { voll: 1 },
    zeichne: (z, o) => [z.kiste(-44, -100, 88, 60, INK) + (o.voll > 0.1 ? [0, 1, 2].map(i => z.kiste(-40 + i * 3, -124 + i * 6, 74, 60, WEISS, z.I)).join("") : ""), z.form("M-50,-92H-18Q-18,-74 0,-74T18,-92H50V0H-50Z", z.GRUEN) + (o.text ? z.text(o.text, 0, -36, 86, 50) : z.zug("M-30,-44H30M-30,-28H12"))] },
  schachtelwand: { zweck: "Wand aus Kartenschachteln, baut sich auf (da 0 bis 1); reihen, je", gruppe: "gross", b: 1000, h: 480, griff: "fest", werte: { da: 1 },
    zeichne(z, o) {
      const nr = o.reihen || 4, nj = o.je || 10, b = 1000 / nj, h = 480 / nr, m = o.da * nr * nj; let s = "";
      for (let r = 0; r < nr; r++) for (let i = 0; i < nj; i++) { const u = klemm(m - r * nj - i); if (u <= 0) continue; const x = -500 + i * b, y = -(r + 1) * h - 50 * (1 - weich(u)); s += z.kiste(x, y, b, h, (r * 3 + i * 5) % 7 === 0 ? INK : WEISS) + z.zug(`M${x + b * 0.3},${y}Q${x + b * 0.5},${y + h * 0.26} ${x + b * 0.7},${y}`, z.I, (r * 3 + i * 5) % 7 === 0 ? WEISS : INK) + z.zug(`M${x + b * 0.25},${y + h * 0.62}h${b * 0.5}`, z.A, (r * 3 + i * 5) % 7 === 0 ? WEISS : INK); }
      return s;
    } },
  bericht: { zweck: "dicker Bericht: zu mit Titel oder aufgeschlagen; leer: true leere Seiten, dick 0.2 bis 2", gruppe: "papier", b: 150, h: 196, griff: "vorn", schrift: [82, -98, 120, 140], werte: { offen: 0, dick: 1 },
    zeichne(z, o) {
      const u = klemm(o.offen), d = 6 + 20 * o.dick; let s = "";
      if (u < 0.02) { for (let i = 0; i < 3; i++) s += z.kiste(-75 + d * (3 - i) / 3, -196 + d * (3 - i) / 6, 150, 190, WEISS, z.I); return s + z.kiste(-75, -196, 150, 196, INK) + z.kiste(-58, -164, 116, 64, z.GRUEN, 0) + (o.hinten ? "" : z.text(o.text, 0, -132, 104, 50)) + z.zug("M-58,-24H20", z.I, WEISS); }
      const k = Math.cos(Math.PI * u), q = 14 * Math.sin(Math.PI * u), blatt = (v, b) => z.form(`M0,-184Q${v * b * 0.5},${-204 - d * 0.4} ${v * b},-188V-6Q${v * b * 0.5},${-20 - d * 0.4} 0,0Z`) + (o.leer ? "" : z.zeilen(v < 0 ? -b + 18 : 18, -156, b - 40, 6, 22));
      s = z.kiste(-6, -190, 162, 194, INK) + (k < 0 ? z.eck([[0, -190], [156 * k, -190], [156 * k, 4], [0, 4]], INK) : "") + blatt(1, 144);
      return s + (k < 0 ? blatt(-1, -144 * k) : z.eck([[0, -190], [150 * k, -190 - q], [150 * k, 4 + q], [0, 4]], INK));
    } },
  fragebogen: { zweck: "Stapel Fragebögen, wächst und schrumpft (menge); name 0 schneidet die Namenszeile aus", gruppe: "papier", b: 150, h: 260, griff: "vorn", werte: { menge: 1, name: 1 }, hoch: o => 128 + 128 * klemm(o.menge),
    zeichne(z, o) {
      const n = Math.round(9 * klemm(o.menge)); let s = ""; for (let i = 0; i < n; i++) s += z.kiste(-75 + (zufall(i * 5 + 1) - 0.5) * 12, -14 - i * 14, 150, 14);
      const y = -n * 14, u = klemm(1 - o.name); s += z.eck([[-62, y - 124], [62, y - 124], [74, y], [-74, y]]) + (u > 0.98 ? z.kiste(-44, y - 110, 88, 20, INK, 0) : z.kiste(-44, y - 110, 88, 20, z.GRUEN, z.I) + z.zug(`M-34,${y - 100}h52`, z.I));
      if (u > 0.02 && u <= 0.98) s += z.gruppe(z.kiste(-44, -10, 88, 20) + z.zug("M-34,0h52"), { x: 90 * u, y: y - 100 - 40 * u, dreh: 24 * u });
      for (let i = 0; i < 3; i++) s += z.kiste(-54, y - 78 + i * 26, 14, 14, i === 1 ? INK : WEISS, z.I) + z.zug(`M-28,${y - 71 + i * 26}h${70 - i * 12}`, z.A);
      return s;
    } },
  fahrkarte: { zweck: "Fahrkarte mit Wort, wird gelocht (gelocht 0 bis 1)", gruppe: "papier", b: 230, h: 96, griff: "vorn", duenn: true, schrift: [-20, -48, 170, 70], werte: { gelocht: 0 },
    zeichne(z, o) { let d = "M-115,-96H115"; for (let i = 0; i < 6; i++) d += `V${-90 + i * 16}Q106,${-86 + i * 16} 115,${-80 + i * 16}`; return z.form(d + "V0H-115Z", z.GRUEN) + z.zug("M78,-90V-6", z.I) + z.text(o.hinten ? o.rueck : o.text, -20, -48, 176, 76) + (o.gelocht > 0.5 ? z.ring(94, -48, 9, INK, 0) : ""); } },
  bauplan: { zweck: "Grundriss ohne Wände, rollt sich aus und wieder ein (auf); raeume: Wörter", gruppe: "papier", b: 460, h: 300, griff: "vorn", duenn: true, werte: { auf: 1 }, breit: o => misch(60, 460, klemm(o.auf)),
    zeichne(z, o) {
      const b = 440 * klemm(o.auf), x = -b / 2, t = o.raeume || [], v = x + 220; let s = b > 8 ? z.kiste(x, -290, b, 280) : "", d = "";
      const strich = (a, c, e, g) => { const n = Math.round(Math.hypot(e - a, g - c) / 24); for (let i = 0; i < n; i++) { const p = a + (e - a) * i / n, q = c + (g - c) * i / n, r = a + (e - a) * (i + 0.55) / n, w = c + (g - c) * (i + 0.55) / n; if (Math.max(p, r) + v < x + b - 12) d += `M${r1(p + v)},${r1(q)}L${r1(r + v)},${r1(w)}`; } };
      strich(-190, -260, 190, -260); strich(190, -260, 190, -40); strich(190, -40, -190, -40); strich(-190, -40, -190, -260); strich(-20, -260, -20, -40); strich(-20, -150, 190, -150);
      s += d ? z.zug(d, z.A) : ""; if (o.auf > 0.98) s += [[-105, -150, 150, 60], [85, -205, 190, 60], [85, -95, 190, 60]].map(([X, Y, B, Q], i) => z.text(t[i], X, Y, B, Q)).join("");
      return s + z.kiste(x - 12, -300, 24, 300) + z.kiste(x + b - 12, -300, 24, 300, o.auf > 0.98 ? WEISS : z.RASTER) + z.zug(`M${x - 4},-294V-6M${x + b + 4},-294V-6`, 3);
    } },
  packpapier: { zweck: "Raster auf Packpapier, eine Ecke rollt sich auf (ecke) oder die Bahn rollt aus (auf); felder: Wörter zeilenweise", gruppe: "papier", b: 700, h: 400, griff: "fest", duenn: true, werte: { auf: 1, ecke: 0, voll: 9 },
    zeichne(z, o) {
      const sp = o.spalten || 3, zl = o.zeilen || 2, t = o.felder || [], b = 700 * klemm(o.auf, 0.04), x = -350, B = 640 / sp, Q = 330 / zl, u = klemm(o.ecke); let d = "", w = "";
      for (let i = 0; i <= sp; i++) if (30 + i * B < b - 8) d += `M${x + 30 + i * B},-366V-36`; for (let i = 0; i <= zl; i++) d += `M${x + 30},${-366 + i * Q}H${Math.min(x + 670, x + b - 8)}`;
      t.forEach((q, i) => { if (q && i < o.voll && 30 + (i % sp + 1) * B < b) { const X = x + 30 + (i % sp + 0.5) * B, Y = -366 + (Math.floor(i / sp) + 0.5) * Q; w += (o.gruen && i === (o.feld || 0) ? z.kiste(X - B / 2 + 8, Y - Q / 2 + 8, B - 16, Q - 16, GRUEN, 0) : "") + z.text(q, X, Y, B - 30, Math.min(Q - 30, 64)); } });
      const k = 150 * u; let s = z.eck([[x, -400], [x + b, -400], [x + b, -k], [x + b - k * 1.1, 0], [x, 0]], WEISS) + z.zug(Array.from({ length: 9 }, (_, i) => `M${x + 14 + 78 * i},-392h26`).filter((_, i) => 40 + 78 * i < b).join("") || "M0,0h0", 3) + z.zug(d, z.A) + w;
      if (k > 4) s += z.form(`M${x + b},${-k}Q${x + b - k * 0.45},${-k * 1.02} ${x + b - k * 0.82},${-k * 0.8}Q${x + b - k * 0.98},${-k * 0.5} ${x + b - k * 1.1},0Z`, z.RASTER);
      return s + (o.auf < 0.98 ? z.kiste(x + b - 18, -410, 40, 420) + z.zug(`M${x + b - 6},-400V0M${x + b + 8},-400V0`, 3) : "");
    } },
  leitbild: { zweck: "Spielbrett mit acht Feldern (felder: Wörter), Kartenstapel darauf (stapel 0 bis 8), Mitte mit text; zu klappt es zusammen", gruppe: "papier", b: 760, h: 440, griff: "vorn", auf: [-440], werte: { stapel: 0, zu: 0 }, breit: o => misch(760, 380, klemm(o.zu)),
    zeichne(z, o) {
      const t = o.felder || [], u = klemm(o.zu), k = Math.cos(Math.PI * u), b = 760 / 4, h = 440 / 3; let rechts = "", links = "";
      /* Felder rundum: vier oben, vier unten, in der Mitte das Band mit dem Wort */
      const feld = i => { const x = -380 + (i % 4) * b, y = i < 4 ? -440 : -h; let s = z.kiste(x + 10, y + 10, b - 20, h - 20, o.gruen && o.feld === i ? GRUEN : WEISS, z.I) + z.text(t[i], x + b / 2, y + h / 2, b - 40, h - 60); if (o.stapel > i) s += [0, 1, 2].map(j => z.kiste(x + 34 + j * 5, y + 34 - j * 7, b - 78, h - 62, j === 2 ? INK : WEISS, z.I)).join("") + z.text(String(i + 1), x + b / 2 + 5, y + h / 2 - 11, 60, 48, { farbe: WEISS }); return s; };
      for (let i = 0; i < 8; i++) if (i % 4 < 2) links += feld(i); else rechts += feld(i);
      const band = z.kiste(-370, -h * 2 + 8, 740, h - 16, INK) + z.text(o.text, 0, -h * 1.5, 560, 80, { farbe: WEISS });
      if (u < 0.01) return z.kiste(-380, -440, 760, 440) + links + rechts + band + z.zug("M0,-440V-300M0,-140V0", 3);
      const versatz = 190 * u; if (k > 0) return z.gruppe(z.kiste(-380, -440, 380, 440) + links + z.kiste(-370, -h * 2 + 8, 366, h - 16, INK) + z.gruppe(z.kiste(0, -440, 380, 440) + rechts + z.kiste(4, -h * 2 + 8, 366, h - 16, INK), { sx: Math.max(k, 0.02) }), { x: versatz });
      return z.gruppe(z.kiste(-380, -440, 380, 440) + links + z.gruppe(z.kiste(-380, -440, 380, 440, INK) + z.zug("M-364,-424H-16V-16H-364Z", z.I, WEISS), { sx: Math.max(-k, 0.02) }), { x: versatz });
    } },
  zeitkreis: { zweck: "runder Zeitkreis; teil: Anteil des Stücks von 0 bis 1, text steht darin, rest im übrigen Kreis; raus schiebt das Stück heraus", gruppe: "bild", b: 380, h: 380, griff: "vorn", werte: { teil: 0.22, raus: 0 },
    zeichne(z, o) {
      const R = 176, a = 360 * klemm(o.teil, 0.001, 0.999), P = (r, w) => [r * Math.cos((w - 90) * RAD), r * Math.sin((w - 90) * RAD)], bogen = (v, b) => { let d = `M0,0L${paar(P(R, v))}`; const n = Math.max(2, Math.ceil(Math.abs(b - v) / 6)); for (let i = 1; i <= n; i++) d += `L${paar(P(R, v + (b - v) * i / n))}`; return d + "Z"; };
      let d = ""; for (let i = 0; i < 12; i++) d += `M${paar(P(R - 20, i * 30))}L${paar(P(R - 4, i * 30))}`;
      const v = P(70 * o.raus, a / 2), m = P(R * (o.teil > 0.4 ? 0.52 : 0.62), a / 2), q = P(R * 0.45, a + (360 - a) / 2), breit = Math.min(124, 2 * R * 0.62 * Math.sin(Math.min(a / 2, 89) * RAD));
      const stueck = z.form(bogen(0, a), o.gruen ? GRUEN : INK) + (o.text ? z.text(o.text, m[0], m[1], Math.max(breit - 14, 26), 70, { farbe: o.gruen ? INK : WEISS }) : "");
      return z.gruppe(z.ring(0, 0, 188) + (o.raus > 0.01 ? z.form(bogen(a, 360), WEISS, z.I) : "") + z.zug(d) + z.text(o.rest, q[0], q[1], 180, 64) + z.gruppe(stueck, { x: v[0], y: v[1] }), { y: -190 });
    } },
  kreislauf: { zweck: "vier Pfeile schließen sich zum Kreis (da 0 bis 4), der letzte hebt sich zur Spirale (hebt); worte: vier Wörter", gruppe: "bild", b: 520, h: 520, griff: "fest", werte: { da: 4, hebt: 0 },
    zeichne(z, o) {
      const R = 190, n = 4, h = klemm(o.hebt), t = o.worte || []; let s = "";
      for (let i = 0; i < n; i++) {
        const u = klemm(o.da - i); if (u <= 0) continue; const v = i * 90 + 8, b = v + 74 * u, r = w => R + (i === n - 1 ? 74 * h * weich((w - v) / 74) : 0), P = (q, w) => paar([(r(w) + q) * Math.cos((w - 45) * RAD), (r(w) + q) * Math.sin((w - 45) * RAD)]), e = Math.max(b - 18, v); let a = "", c = "";
        for (let j = 0; j <= 8; j++) { const w = v + (e - v) * j / 8; a += `${j ? "L" : "M"}${P(19, w)}`; c = `L${P(-19, w)}` + c; }
        s += z.form(a + `L${P(42, e)}L${P(0, b)}L${P(-42, e)}` + c + "Z", i === n - 1 && o.gruen ? GRUEN : INK);
        if (t[i] && u > 0.9) { const w = (v + 37 - 45) * RAD, q = R + 84; s += ""; const X = Math.cos(w) * (R - 96), Y = Math.sin(w) * (R - 84); s += z.text(t[i], X, Y, 118, 34); }
      }
      return z.gruppe(s, { y: -260 });
    } },

  /* ---- Pakete, Taschen, Geräte ------------------------------------------ */
  schnurpaket: { zweck: "verschnürtes Paket mit Anhänger; rumpelt, klappt auf (offen); marken: bis vier Zeichen haken oder ausruf", gruppe: "behaelter", b: 190, h: 150, griff: "vorn", in: [-10, 160], werte: { offen: 0, rumpelt: 0, schnur: 1, marken_da: 4 },
    zeichne(z, o) {
      const u = klemm(o.offen), r = klemm(o.rumpelt), f = o.f || 0, w = r * 5 * Math.sin(f * 1.1) * (Math.sin(f * 0.23) > -0.2 ? 1 : 0), dy = -r * 7 * Math.abs(Math.sin(f * 0.55)), g = q => w || dy ? z.gruppe(q, { y: dy, dreh: w }) : q;
      const klappe = s => { if (u < 0.02) return ""; const a = misch(0, 118, u) * RAD, p = [s * 95, -150], e = [s * 95 - s * 95 * Math.cos(a), -150 - 80 * Math.sin(a)]; return z.eck([p, e, [e[0] + s * 5, e[1] - 6], [p[0] + s * 4, p[1] - 6]]); };
      const beule = 10 * r * Math.sin(f * 0.8), vorn = z.form(`M-95,-150H95Q${95 + beule},-75 95,0H-95Q${-95 - beule},-75 -95,-150Z`) + klappe(-1) + klappe(1) + (o.schnur > 0.05 && u < 0.05 ? z.zug("M-40,-150V0M-95,-96H95", z.A + 3) + z.zug("M-40,-150Q-66,-182 -40,-150Q-14,-182 -40,-150", z.A) : "");
      const m = (o.marken || []).slice(0, Math.round(o.marken_da)).map((q, i) => { const x = -8 + i * 32, y = -122; return q === "haken" ? z.haken(x, y, 13, 9, INK) : z.zug(`M${x},${y - 16}V${y + 4}M${x},${y + 15}v1`, 9); }).join("");
      return [u > 0.03 ? g(z.eck([[-95, -150], [95, -150], [82, -172], [-82, -172]], INK)) : "", g(vorn + m + (o.text ? z.kiste(-22, -80, 108, 58, z.GRUEN) + z.text(o.text, 32, -51, 96, 44) : o.gruen ? z.kiste(-22, -80, 108, 58, GRUEN) : ""))];
    } },
  anrufbeantworter: { zweck: "Anrufbeantworter mit Lämpchen (licht) und Zahl der Nachrichten im text", gruppe: "geraete", b: 210, h: 92, griff: "vorn", knopf: [66, -66], werte: { licht: 0 },
    zeichne(z, o) { let d = ""; for (let i = 0; i < 4; i++) d += `M-88,${-58 + i * 10}h58`; return z.eck([[-96, -84], [96, -84], [105, -10], [-105, -10]], INK) + z.kiste(-90, -10, 24, 10, INK) + z.kiste(66, -10, 24, 10, INK) + z.zug(d, z.I, WEISS) + z.kiste(-14, -66, 56, 40, WEISS, 0) + z.text(o.text ?? "0", 14, -46, 44, 34) + z.kiste(58, -40, 30, 16, WEISS, 0) + z.ring(73, -62, 9, o.licht > 0.5 ? (o.gruen ? GRUEN : WEISS) : INK, 3) + (o.licht > 0.5 ? z.zug("M73,-80v-10M90,-72l8,-6M56,-72l-8,-6", z.I, INK) : z.ring(73, -62, 6, WEISS, 0) + z.ring(73, -62, 4, INK, 0)); } },
  uebersetzer: { zweck: "Übersetzungsgerät mit zwei Feldern; laeuft: Zeichen wandern hindurch; von, nach: Wörter", gruppe: "geraete", b: 130, h: 190, griff: "stiel", an: [0, -40], werte: { laeuft: 0 },
    zeichne(z, o) { const f = o.f || 0, l = o.laeuft > 0.5, blase = (y, s) => z.form(`M-50,${y}H50V${y + 44}H${s * 14}L${s * 26},${y + 58}L${s * -4},${y + 44}H-50Z`, WEISS, 0); return z.kiste(-65, -190, 130, 190, INK) + blase(-178, -1) + blase(-112, 1) + (o.von ? z.text(o.von, 0, -156, 90, 34) : z.zug("M-36,-164h52M-36,-148h34", z.A)) + (o.nach ? z.text(o.nach, 0, -90, 90, 34) : z.zug("M-36,-98q8,-10 16,0t16,0t16,0M-36,-82q8,-10 16,0t16,0", z.A)) + (l ? z.zug([0, 1, 2].map(i => `M${-22 + i * 22},${-28 - 8 * Math.abs(Math.sin(f * 0.3 + i))}V-20`).join(""), 7, WEISS) : z.ring(0, -26, 12, z.GRUEN, 0)); } },
  aufnahmegeraet: { zweck: "Aufnahmegerät mit Kassette, die Spulen drehen sich (laeuft)", gruppe: "geraete", b: 190, h: 124, griff: "vorn", knopf: [70, -112], werte: { laeuft: 0 },
    zeichne(z, o) { const w = o.laeuft > 0.5 ? (o.f || 0) * 7 : 0, spule = x => z.ring(x, -66, 17) + z.gruppe(z.zug("M0,-10V10M-9,-5L9,5M9,-5L-9,5", z.I), { x, y: -66, dreh: w }); return z.kiste(56, -124, 28, 14, o.laeuft > 0.5 ? z.GRUEN : WEISS) + z.kiste(20, -120, 28, 10, INK) + z.kiste(-95, -112, 190, 112, INK) + z.kiste(-62, -96, 124, 62, WEISS, 0) + z.kiste(-20, -76, 40, 20, INK, 0) + spule(-36) + spule(36) + z.zug("M-80,-18h50M-80,-10h50", z.I, WEISS) + z.ring(74, -18, 7, WEISS, 0); } },
  kassette: { zweck: "Tonkassette mit Wort auf dem Etikett", gruppe: "geraete", b: 150, h: 96, griff: "vorn", werte: { dreh: 0 },
    zeichne: (z, o) => z.kiste(-75, -96, 150, 96, INK) + z.kiste(-60, -84, 120, 36, z.GRUEN, 0) + z.text(o.text, 0, -66, 112, 28) + z.kiste(-46, -42, 92, 24, WEISS, 0) + [-28, 28].map(x => z.ring(x, -30, 9, INK, 0) + z.gruppe(z.zug("M0,-5V5M-5,0H5", 3, WEISS), { x, y: -30, dreh: o.dreh })).join("") + z.eck([[-40, 0], [-34, -12], [34, -12], [40, 0]], INK, 0) + z.zug("M-38,-3L-33,-12H33L38,-3", 3, WEISS) },
  fernrohr: { zweck: "Fernrohr zum Ausziehen, Linse rechts", gruppe: "geraete", b: 240, h: 60, griff: "vorn", an: [-30, -28], werte: { lang: 1 }, breit: o => misch(120, 240, klemm(o.lang)),
    zeichne(z, o) { const l = klemm(o.lang), a = 60 * l, x = -120 + 60 * (1 - l); return z.kiste(x - 6, -38, 18, 22, INK) + z.kiste(x, -40, a + 40, 26) + z.kiste(x + a, -46, a + 40, 38, INK) + z.kiste(x + 2 * a, -52, 84, 50) + z.kiste(x + 2 * a + 74, -58, 26, 60, z.GRUEN) + z.zug(`M${x + a + 8},-38h${Math.max(a + 10, 6)}`, z.I, WEISS); } },
  toaster: { zweck: "schwarzer Toaster, wird unter dem Arm getragen, die Scheiben springen heraus (hoch)", gruppe: "geraete", b: 170, h: 128, griff: "arm", werte: { hoch: 0 },
    zeichne(z, o) { const y = -96 - 52 * o.hoch, s = x => z.form(`M${x},-60V${y}Q${x - 6},${y - 26} ${x + 27},${y - 26}T${x + 54},${y}V-60Z`) + z.zug(`M${x + 12},${y + 6}V-90M${x + 42},${y + 6}V-90`, 3); return (o.hoch > 0.02 ? s(-62) + s(8) : "") + z.form("M-85,-10V-86Q-85,-104 -66,-104H66Q85,-104 85,-86V-10Z", INK) + z.kiste(-66, -104, 60, 8, WEISS, 0) + z.kiste(6, -104, 60, 8, WEISS, 0) + z.kiste(-70, -10, 26, 10, INK) + z.kiste(44, -10, 26, 10, INK) + z.zug("M-66,-84V-26M-50,-84V-26", z.I, WEISS) + z.kiste(80, misch(-44, -80, klemm(o.hoch)), 18, 14, z.GRUEN) + z.ring(48, -40, 11, WEISS, 0) + z.zug("M48,-40V-49", z.I); } },
  handtasche: { zweck: "Handtasche mit Bügel, geht auf", gruppe: "behaelter", b: 130, h: 126, griff: "henkel", an: [0, -124], in: [-12, 90], werte: { offen: 0 },
    zeichne: (z, o) => [z.zug("M-34,-74C-34,-140 34,-140 34,-74", z.A + 4) + (o.offen > 0.03 ? z.oval(0, -76, 50, 6 + 10 * klemm(o.offen), INK) : ""), z.form(`M-46,-76Q0,${-76 + 14 * klemm(o.offen)} 46,-76L64,-8Q64,0 56,0H-56Q-64,0 -64,-8Z`, INK) + z.zug("M-52,-52Q0,-40 52,-52", z.I, WEISS) + z.kiste(-11, -60, 22, 22, z.GRUEN, z.I)] },
  brotdose: { zweck: "Pausenbrotdose, der Deckel geht auf, darin ein Brot", gruppe: "behaelter", b: 160, h: 74, griff: "vorn", in: [-10, 130], werte: { offen: 0 },
    zeichne(z, o) { const u = klemm(o.offen); return [u > 0.02 ? z.eck([[-76, -56], [76, -56], [70, -56 - 78 * u], [-70, -56 - 78 * u]], INK) + z.form("M-52,-30V-66Q-56,-88 -30,-88H30Q56,-88 52,-66V-30Z") + z.zug("M-40,-62H40", z.A) : "", z.form("M-76,-56H76V-10Q76,0 66,0H-66Q-76,0 -76,-10Z", z.GRUEN) + (u <= 0.02 ? z.form("M-80,-56V-66Q-80,-74 -72,-74H72Q80,-74 80,-66V-56Z", INK) : "") + z.kiste(-14, -62, 28, 18, INK) + z.text(o.text, 0, -22, 130, 28)]; } },
  gewicht: { zweck: "Gewicht mit Ring und Aufschrift", gruppe: "geraete", b: 130, h: 136, griff: "henkel", an: [0, -132], werte: {},
    zeichne: (z, o) => z.ring(0, -112, 22, INK) + z.ring(0, -112, 11, PAPIER, 0) + z.eck([[-40, -92], [40, -92], [64, 0], [-64, 0]], o.gruen ? GRUEN : INK) + z.text(o.text ?? "KG", 0, -42, 84, 50, { farbe: o.gruen ? INK : WEISS }) },
  schluesselbrett: { zweck: "Schlüsselbrett mit Namensfeldern (namen), die Schlüssel hängen (haengt: Zahl)", gruppe: "moebel", b: 300, h: 190, griff: "fest", werte: { haengt: 9 },
    zeichne(z, o) { const t = o.namen || ["", ""], b = 280 / t.length; return z.kiste(-150, -190, 300, 96, INK) + t.map((w, i) => { const x = -140 + b * (i + 0.5); return z.kiste(x - b / 2 + 8, -178, b - 16, 42, WEISS, 0) + z.text(w, x, -157, b - 26, 34) + z.zug(`M${x},-124v14q0,10 -10,10`, z.A, WEISS) + (o.haengt > i ? z.gruppe(z.form("M-6,18H6V60H22V70H6V76H18V86H-6Z", i === 0 ? z.GRUEN : WEISS, z.I) + z.ring(0, 10, 15, i === 0 ? z.GRUEN : WEISS) + z.ring(0, 3, 4, INK, 0), { x: x - 4, y: -106 }) : ""); }).join(""); } },
  tastatur: { zweck: "Tastatur, hebt sich vorn an (kipp); darunter ist nichts", gruppe: "geraete", b: 420, h: 130, griff: "vorn", an: [180, -60], werte: { kipp: 0 },
    zeichne(z, o) { const u = klemm(o.kipp), k = 1 - 0.55 * u, hint = u > 0.02 ? z.eck([[-196, -122], [196, -122], [204, -20], [-204, -20]], z.RASTER, z.I) : ""; let t = ""; for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { if (r === 3 && i > 3 && i < 8) continue; t += z.kiste(-192 + i * 32 + (r % 2) * 4, -118 + r * 28, 25, 21, r === 1 && i === 10 ? z.GRUEN : WEISS, 0); } t += z.kiste(-64 + 4, -34, 121, 21, WEISS, 0); return hint + z.gruppe(z.eck([[-210, -130], [210, -130], [210, 0], [-210, 0]], INK) + t + (u > 0.02 ? z.kiste(-210, 0, 420, 20) : ""), { y: -130 * (1 - k) - 60 * u, sy: k }); } },
  schuhtelefon: { zweck: "Schuh als Telefon, das Kabel ist der Schnürsenkel; kabel: false ohne", gruppe: "geraete", b: 190, h: 100, griff: "vorn", an: [-20, -46], werte: { klingelt: 0 },
    zeichne: (z, o) => (o.kabel === false ? "" : z.zug("M22,-72C70,-150 96,-70 122,-112S176,-104 168,-60", z.A)) + z.form("M-92,-16V-92Q-60,-104 -34,-92Q-24,-62 24,-54Q90,-50 92,-16Z", z.GRUEN) + z.eck([[-96, -16], [96, -16], [94, 0], [-44, 0], [-50, -8], [-96, 0]], INK) + z.zug("M-20,-76L6,-88M-4,-66L22,-78M14,-58L38,-70", z.A) + z.ring(-68, -70, 4, INK, 0) + z.ring(-56, -70, 4, INK, 0) + z.ring(-68, -58, 4, INK, 0) + z.ring(-56, -58, 4, INK, 0) + (o.klingelt > 0.5 ? z.zug("M-104,-104l-14,-12M-114,-84h-18M-84,-114l-6,-18", z.A) : "") },

  /* ---- Aus den Kursräumen ----------------------------------------------- */
  staffelei: { zweck: "Staffelei mit Leinwand; text auf der Leinwand", gruppe: "moebel", b: 200, h: 330, griff: "vorn", schrift: [0, -190, 140, 130], werte: {},
    zeichne: (z, o) => z.zug("M0,-300L10,-10", 12) + z.zug("M-20,-318L-78,0M20,-318L78,0", 14) + z.zug("M-20,-318L-78,0M20,-318L78,0", 14 - 2 * z.A + 1, WEISS) + z.kiste(-90, -104, 180, 16, INK) + z.kiste(-84, -276, 168, 172, o.gruen ? GRUEN : WEISS) + (o.text ? z.text(o.text, 0, -190, 146, 130) : z.form("M-66,-120L-26,-196L6,-150L30,-178L66,-120Z", INK, 0) + z.ring(38, -230, 16, WEISS, z.I)) },
  naehmaschine: { zweck: "Nähmaschine, die Nadel läuft (laeuft)", gruppe: "geraete", b: 230, h: 160, griff: "vorn", werte: { laeuft: 0 },
    zeichne(z, o) { const n = o.laeuft > 0.5 ? 9 * Math.sin((o.f || 0) * 1.3) : 0; return z.kiste(-115, -26, 230, 26) + z.form("M34,-26V-88H-54V-62H-92V-124Q-92,-136 -80,-136H78Q92,-136 92,-122V-26Z", INK) + z.zug(`M-74,-62V${-34 + n}`, 6) + z.kiste(-84, -34, 22, 8, INK, 0) + z.ring(104, -96, 20, WEISS) + z.ring(104, -96, 6, INK, 0) + z.kiste(-10, -152, 22, 16, z.GRUEN) + z.zug("M0,-152Q-40,-172 -74,-136", 3) + z.zug("M-68,-112H60", z.I, WEISS); } },
  stuetzbretter: { zweck: "drei Bretter: zwei stehen und tragen das dritte (da 0 bis 3); worte: links, rechts, oben", gruppe: "moebel", b: 520, h: 300, griff: "fest", auf: [-300], werte: { da: 3 },
    zeichne(z, o) {
      const t = o.worte || [], u = i => weich(klemm(o.da - i)), brett = (b, h, w, dr) => z.kiste(-b / 2, -h / 2, b, h, w === 2 && o.gruen ? GRUEN : WEISS) + (t[w] ? "" : z.zug(dr ? `M${-b / 2 + 9},${-h / 2 + 30}q8,26 0,52M${b / 2 - 9},${h / 2 - 90}q-8,26 0,52` : `M${-b / 2 + 22},${-h / 2 + 9}q46,8 92,0M${b / 2 - 130},${h / 2 - 9}q46,-8 92,0`, 3)) + z.text(t[w], 0, 0, dr ? h - 40 : b - 60, dr ? b - 16 : h - 14, { dreh: dr ? -90 : 0 });
      return (u(0) > 0.01 ? z.gruppe(brett(74, 236, 0, true), { x: -170 - 260 * (1 - u(0)), y: -118 }) : "") + (u(1) > 0.01 ? z.gruppe(brett(74, 236, 1, true), { x: 170 + 260 * (1 - u(1)), y: -118 }) : "") + (u(2) > 0.01 ? z.gruppe(brett(520, 64, 2, false), { y: -268 - 170 * (1 - u(2)) }) : "");
    } },

  /* ---- Laufen, drehen, schweben ----------------------------------------- */
  zahnreihe: { zweck: "Reihe von drei Zahnrädern, das mittlere setzt sich ein (drin), erst dann laufen alle; worte: drei Wörter", gruppe: "geraete", b: 560, h: 230, griff: "fest", werte: { drin: 1 },
    zeichne(z, o) {
      const u = weich(klemm(o.drin)), t = o.worte || [], w = (o.f || 0) * 1.5 * (o.drin > 0.99 ? 1 : 0), R = REQUISIT.zahnrad, rad = (i, x, y, dr, F) => z.gruppe(R.zeichne(z, { dreh: dr, bruch: 0, text: t[i], gruen: F, weiss: !!t[i], zaehne: 12 }), { x, y });
      return rad(0, -186, 0, w, false) + rad(2, 186, 0, w, false) + (u > 0.01 ? rad(1, 0, -250 * (1 - u), 15 - w + 60 * (1 - u), o.gruen) : "") + z.zug("M-240,4H240", z.A);
    } },
  walzwerk: { zweck: "viele Walzen; ein Zettel läuft durch (durch 0 bis 1) und kommt als Heft heraus, text auf dem Heft", gruppe: "geraete", b: 1100, h: 420, griff: "fest", werte: { durch: 0 },
    zeichne(z, o) {
      const u = klemm(o.durch), f = o.f || 0, n = 6, X = i => -300 + i * 120, laeuft = u > 0.02 && u < 0.98 ? 1 : 0, x = misch(-480, 470, u), Y = -210; let s = z.kiste(-370, -30, 740, 30, INK) + z.kiste(-350, -390, 26, 370, INK) + z.kiste(324, -390, 26, 370, INK) + z.kiste(-370, -410, 740, 26, INK), rollen = "";
      for (let i = 0; i < n; i++) for (const v of [-1, 1]) { const m = Math.abs(x - X(i)) < 110 ? 6 : 0; rollen += z.gruppe(z.ring(0, 0, 52, i % 2 ? INK : WEISS) + z.zug("M0,-40V40M-40,0H40", z.I, i % 2 ? WEISS : INK) + z.ring(0, 0, 9, i % 2 ? WEISS : INK, 0), { x: X(i), y: Y + v * (60 + m), dreh: -v * f * 5 * laeuft }); }
      const zettel = z.kiste(-58, -7, 116, 14, z.GRUEN), heft = z.kiste(-66, -88, 144, 178) + z.kiste(-76, -84, 144, 178) + z.zug("M-76,-44h9M-76,46h9", z.A) + z.text(o.text, 0, -30, 124, 60) + z.zeilen(-54, 34, 100, 2, 20);
      const papier = u < 0.02 ? z.gruppe(z.kiste(-44, -56, 88, 112, z.GRUEN) + z.zeilen(-30, -30, 60, 4, 20), { x: -500, y: Y }) : u > 0.9 ? z.gruppe(heft, { x: misch(410, 490, (u - 0.9) * 10), y: Y }) : z.gruppe(zettel, { x, y: Y });
      return s + rollen + papier;
    } },
  schalenkreuz: { zweck: "Waage mit vier Schalen, pendelt sich ein und steht nie ganz still; worte: vier Wörter, pendelt 1 stark bis 0 leise", gruppe: "geraete", b: 860, h: 560, griff: "fest", werte: { pendelt: 0 },
    zeichne(z, o) {
      const f = o.f || 0, a = 2.2 + 11 * klemm(o.pendelt), t = o.worte || [], w = a * Math.sin(f * 0.075), ws = [w + a * 0.7 * Math.sin(f * 0.11 + 1), w - a * 0.7 * Math.sin(f * 0.11 + 2.4)];
      const D = (x, y, g) => [x * Math.cos(g * RAD) - y * Math.sin(g * RAD), x * Math.sin(g * RAD) + y * Math.cos(g * RAD)];
      let s = z.eck([[-90, 0], [90, 0], [60, -30], [-60, -30]], INK) + z.kiste(-11, -520, 22, 492, INK), schalen = "";
      [-1, 1].forEach((v, i) => {
        const [x, y] = D(v * 225, 0, w), X = x, Y = -510 + y; schalen += z.zug(`M${r1(X)},${r1(Y)}V${r1(Y + 90)}`, z.A);
        [-1, 1].forEach((q, j) => { const [e, g] = D(q * 100, 0, ws[i]), A = X + e, B = Y + 90 + g; schalen += z.zug(`M${r1(A)},${r1(B)}L${r1(A - 76)},${r1(B + 150)}M${r1(A)},${r1(B)}L${r1(A + 76)},${r1(B + 150)}`, z.I) + z.form(`M${r1(A - 88)},${r1(B + 150)}H${r1(A + 88)}Q${r1(A + 60)},${r1(B + 200)} ${r1(A)},${r1(B + 200)}T${r1(A - 88)},${r1(B + 150)}Z`, i * 2 + j === (o.gruene ?? 0) && o.gruen ? GRUEN : INK) + (t[i * 2 + j] ? z.text(t[i * 2 + j], A, B + 122, 150, 34) : ""); });
        schalen += z.gruppe(z.kiste(-110, -6, 220, 12, INK), { x: X, y: Y + 90, dreh: ws[i] });
      });
      return s + schalen + z.gruppe(z.kiste(-236, -9, 472, 18, INK), { y: -510, dreh: w }) + z.ring(0, -510, 20) + z.ring(0, -510, 6, INK, 0);
    } },
  mobile: { zweck: "Mobile von der Decke: Uhr, Stuhl, Sprechblase; angetippt schwingen alle (schwingt); text: was in der Blase steht", gruppe: "gross", b: 760, h: 600, griff: "fest", werte: { schwingt: 0 },
    zeichne(z, o) {
      const f = o.f || 0, a = 1.5 + 13 * klemm(o.schwingt), w = a * Math.sin(f * 0.13), v = a * Math.sin(f * 0.13 - 0.9), D = (x, g) => [x * Math.cos(g * RAD), x * Math.sin(g * RAD)];
      const oben = -560, [ax, ay] = D(-230, w), [bx, by] = D(150, w), B = [bx, oben + by + 110], [cx, cy] = D(-150, v), [dx, dy] = D(150, v), an = (x, y, l, svg, p) => z.zug(`M${r1(x)},${r1(y)}l${r1(l * Math.sin(p * RAD) * -1)},${r1(l * Math.cos(p * RAD))}`, z.I) + z.gruppe(svg, { x: x - l * Math.sin(p * RAD), y: y + l * Math.cos(p * RAD), dreh: p });
      const uhr = z.gruppe(REQUISIT.uhr.zeichne(z, { zeit: 10.2 + f / 900 }), { y: 150 }), stuhl = z.gruppe(REQUISIT.stuhl.zeichne(z, {}), { x: 26, y: 188 }), blase = z.form("M-84,0H84V96H4L-34,132L-30,96H-84Z", z.GRUEN) + (o.text ? z.text(o.text, 0, 48, 146, 70) : z.zug("M-54,34H54M-54,60H20", z.A));
      return z.zug(`M0,-700V${oben}`, z.A) + an(ax, oben + ay, 150, uhr, a * 0.8 * Math.sin(f * 0.13 - 1.4)) + z.zug(`M${r1(bx)},${r1(oben + by)}V${r1(B[1])}`, z.I) + an(B[0] + cx, B[1] + cy, 100, stuhl, a * 0.7 * Math.sin(f * 0.13 - 2)) + an(B[0] + dx, B[1] + dy, 160, blase, a * 0.8 * Math.sin(f * 0.13 - 2.5)) + z.gruppe(z.zug("M-150,0H150", 11), { x: B[0], y: B[1], dreh: v }) + z.gruppe(z.zug("M-230,0H150", 13), { y: oben, dreh: w }) + z.ring(0, oben, 8, INK, 0);
    } },
  aquarienbuero: { zweck: "Aquarium, darin ein Schreibtisch mit Rechner und Lampe statt eines Fischs; Blasen steigen", gruppe: "moebel", b: 520, h: 360, griff: "fest", auf: [-360], werte: { an: 1 },
    zeichne(z, o) {
      const f = o.f || 0; let bl = ""; for (let i = 0; i < 7; i++) { const u = (f / 70 + i / 7) % 1; bl += z.ring(-190 + (i * 97) % 380 + 6 * Math.sin(f * 0.1 + i), -40 - 250 * u, 4 + 4 * u, WEISS, 3); }
      let d = ""; for (let i = 0; i < 9; i++) d += `${i ? "T" : `M-248,-312Q-234,-322 -220,-312`}`.replace("T", `T${-220 + i * 58},-312`); d = "M-248,-312"; for (let i = 0; i < 8; i++) d += `q31,${i % 2 ? 14 : -14} 62,0`;
      const alge = x => z.zug(`M${x},-30q-16,-30 0,-60t0,-60t0,-50`, 9), tisch = z.kiste(-120, -118, 240, 14, INK) + z.kiste(-112, -104, 12, 74, INK) + z.kiste(100, -104, 12, 74, INK) + z.gruppe(REQUISIT.laptop.zeichne(z, { an: o.an, offen: 1 }), { x: -10, y: -118, sx: 0.8, sy: 0.8 }) + z.gruppe(REQUISIT.tasse.zeichne(z, { gruen: o.gruen, dampf: 0 }), { x: 88, y: -118, sx: 0.8, sy: 0.8 }) + z.gruppe(REQUISIT.stuhl.zeichne(z, {}), { x: -168, y: -30, sx: 0.72, sy: 0.72 });
      return z.kiste(-260, -350, 520, 350) + z.zug(d, z.I) + alge(-226) + alge(214) + z.form("M-256,-30Q-180,-44 -90,-32T80,-34T256,-30V-4H-256Z", z.RASTER, z.I) + tisch + bl + z.kiste(-270, -362, 540, 20, INK) + z.kiste(-270, -14, 540, 16, INK) + z.zug("M-240,-290V-200", z.I);
    } },
  hebelstein: { zweck: "schwerer Stein, ein kleiner Hebel setzt an (hebel) und rückt ihn einen Fingerbreit (rueckt)", gruppe: "draussen", b: 420, h: 250, griff: "fest", werte: { hebel: 1, rueckt: 0 },
    zeichne(z, o) {
      const u = weich(klemm(o.rueckt)), h = weich(klemm(o.hebel)); const stein = z.form("M-96,0L-118,-70Q-118,-104 -92,-140L-46,-214Q-28,-240 10,-240L92,-226Q124,-216 136,-180L166,-86Q172,-60 160,-34L146,0Z", INK) + z.zug("M-72,-136L-30,-198M96,-196L122,-160M40,-60L74,-40", z.I, WEISS) + (o.text ? z.kiste(-62, -132, 176, 58, WEISS, 0) + z.text(o.text, 26, -103, 164, 44) : "");
      return (u > 0.02 ? z.zug(`M${-96 + 40},4H${-96 + 40 + 24 * u}`, z.A) : "") + z.gruppe(stein, { x: 40 + 26 * u, dreh: 2.5 * Math.sin(Math.PI * u) }) + (h > 0.01 ? z.eck([[-122, 0], [-86, 0], [-104, -26]], WEISS) + z.gruppe(z.kiste(-112, -7, 164, 14, z.GRUEN), { x: -104 - 90 * (1 - h), y: -30 - 60 * (1 - h), dreh: misch(26, 4, u) }) : "");
    } },

  /* ---- Haus und Straße -------------------------------------------------- */
  dachhaus: { zweck: "Haus mit Haken an der Dachkante (haken: Zahl), davon sind geknuepft so viele Fäden fest; faeden führen nach oben", gruppe: "draussen", b: 420, h: 380, griff: "fest", auf: [-380], werte: { geknuepft: 0, licht: 0 },
    zeichne(z, o) {
      const n = o.haken || 1, X = i => n === 1 ? 0 : -170 + 340 * i / (n - 1), y = n === 1 ? -380 : -236, k = Math.round(o.geknuepft), H0 = o.oben || [0, -640]; let s = z.kiste(-170, -230, 340, 230) + z.eck([[-210, -226], [210, -226], [0, -372]], INK) + z.kiste(-34, -110, 68, 110, INK) + z.ring(20, -54, 5, WEISS, 0);
      [-104, 104].forEach(x => { s += z.kiste(x - 34, -170, 68, 62, o.licht > 0.5 ? WEISS : z.RASTER, z.A) + z.zug(`M${x},-170v62`, z.I); });
      let d = "", hk = ""; for (let i = 0; i < n; i++) { const x = X(i), Y = n === 1 ? -372 : -226; hk += n === 1 ? z.zug(`M0,${Y}V${Y - 14}Q-16,${Y - 22} -14,${Y - 36}T14,${Y - 36}`, 10) : z.zug(`M${x},${Y}v16q0,14 12,14t10,-14`, 9); if (i < k) d += n === 1 ? `M0,${Y - 34}Q14,${(Y + H0[1]) / 2} ${H0[0]},${H0[1]}` : `M${x + 10},${Y + 24}Q${x * 1.3},${Y - 90} ${H0[0]},${H0[1]}`; }
      return s + (d ? z.zug(d, z.A) : "") + hk + (k && o.gruen ? z.ring(X(k - 1) + (n === 1 ? 0 : 10), n === 1 ? -404 : -200, 11, GRUEN) : "");
    } },
  drehtuer: { zweck: "Drehtür von vorn, dreht sich (dreh 0 bis 1 ist eine Vierteldrehung)", gruppe: "draussen", b: 320, h: 430, griff: "fest", werte: { dreh: 0 },
    zeichne(z, o) {
      let s = z.kiste(-160, -430, 320, 56, INK) + z.text(o.text, 0, -402, 290, 38, { farbe: WEISS }) + z.kiste(-150, -374, 300, 374, INK), w = (o.dreh % 1) * 90; const fl = [0, 90, 180, 270].map(a => ({ x: 138 * Math.cos((a + w) * RAD), t: Math.sin((a + w) * RAD) })).sort((a, b) => a.t - b.t);
      fl.forEach(({ x, t }) => { if (Math.abs(x) < 5) { s += z.kiste(-4, -366, 8, 362, WEISS, z.I); return; } const q = 10 * t; s += z.eck([[0, -366], [x, -366 - q], [x, -4 + q], [0, -4]], t < -0.05 ? z.RASTER : WEISS) + z.eck([[x * 0.2, -340 - q * 0.2], [x * 0.84, -340 - q * 0.84], [x * 0.84, -96 + q * 0.84], [x * 0.2, -96 + q * 0.2]], t < -0.05 ? INK : PAPIER, z.I) + z.zug(`M${x * 0.25},-70L${x * 0.8},${-70 + q * 0.8}`, z.A); });
      return s + z.kiste(-160, -374, 16, 374) + z.kiste(144, -374, 16, 374) + z.kiste(-6, -370, 12, 370, INK);
    } },
  strecke: { zweck: "Schiene mit Stationen (stationen: Wörter), ein Brief fährt darauf (fahrt 0 bis 1); fehlt: true lässt das letzte Gleis weg", gruppe: "bild", b: 1300, h: 210, griff: "fest", werte: { fahrt: 0, lang: 1 },
    zeichne(z, o) {
      const t = o.stationen || [], n = t.length, B = 1300, l = B * klemm(o.lang), e = Math.min(l, o.fehlt ? B * 0.66 : B); let d = ""; for (let x = 20; x < e; x += 46) d += `M${-B / 2 + x},-22V2`;
      const X = i => -B / 2 + 130 + (B - 260) * i / Math.max(n - 1, 1), x = misch(-B / 2 + 60, B / 2 - 60, klemm(o.fahrt)); let s = z.zug(d, 9) + z.zug(`M${-B / 2},-20H${-B / 2 + e}`, 9) + z.zug(`M${-B / 2},0H${-B / 2 + e}`, 9);
      t.forEach((w, i) => { if (X(i) + B / 2 < l) s += z.zug(`M${X(i)},14V48`, 9) + z.kiste(X(i) - 124, 40, 248, 54, INK) + z.text(w, X(i), 67, 230, 38, { farbe: WEISS }); });
      if (o.brief === false) return s; const f = o.f || 0, dy = o.fahrt > 0 && o.fahrt < 1 ? 2 * Math.sin(f * 1.4) : 0;
      return s + z.ring(x - 36, -34, 12, INK) + z.ring(x + 36, -34, 12, INK) + z.gruppe(z.kiste(-64, -92, 128, 88, o.gruen ? GRUEN : WEISS) + z.zug("M-64,-92L0,-40L64,-92", z.A), { x, y: -42 + dy });
    } },
  rollregal: { zweck: "Regal auf Rollen, fährt; voll: Anteil der Hefte darin, text oben", gruppe: "moebel", b: 320, h: 420, griff: "vorn", faehrt: true, werte: { voll: 1 },
    zeichne(z, o) {
      const w = (o.weg || 0) / 16 * 57; let s = z.kiste(-160, -410, 320, 386) , b = ""; for (let r = 0; r < 3; r++) { const y = -290 + r * 124; s += z.kiste(-146, y - 106, 292, 106, INK, 0); let x = -140; for (let i = 0; x < 130; i++) { const br = 16 + 16 * zufall(i + r * 20), h = 70 + 26 * zufall(i * 3 + r * 7); if (zufall(i * 7 + r) < o.voll && x + br < 142) b += z.kiste(x, y - h, br, h, i === 4 && r === 1 ? z.GRUEN : WEISS, z.I); x += br; } }
      return s + b + [-126, 126].map(x => z.kiste(x - 8, -26, 16, 12, INK) + z.ring(x, -13, 13, INK) + z.gruppe(z.zug("M-7,0H7", 3, WEISS), { x, y: -13, dreh: w })).join("") + (o.text ? z.kiste(-90, -432, 180, 48) + z.text(o.text, 0, -408, 168, 36) : "");
    } },
  fussballtor: { zweck: "Tor in Teilen: zwei Pfosten, Latte, Netz (teile 0 bis 4); worte an Pfosten, Latte, Netz", gruppe: "draussen", b: 560, h: 330, griff: "fest", werte: { teile: 4 },
    zeichne(z, o) {
      const u = i => weich(klemm(o.teile - i)), t = o.worte || []; let s = "";
      if (u(3) > 0.01) { let d = ""; const k = u(3); for (let i = 1; i < 14; i++) d += `M${-250 + i * 38.5},-306L${-250 + i * 38.5},${-306 + 300 * k}`; for (let i = 1; i < 9; i++) if (i * 35 < 300 * k) d += `M-250,${-306 + i * 35}H250`; s += z.zug(d, 3); }
      const wort = (w, x, y, b, dr) => w ? z.kiste(x - (dr ? 25 : b / 2), y - (dr ? b / 2 : 25), dr ? 50 : b, dr ? b : 50) + z.text(w, x, y, b - 14, 36, { dreh: dr ? -90 : 0 }) : "";
      s += [-1, 1].map((v, i) => u(i) > 0.01 ? z.gruppe(z.kiste(-10, -306, 20, 306) + wort(t[i], 0, -150, 150, true), { x: v * 260, y: -200 * (1 - u(i)) }) : "").join("");
      return s + (u(2) > 0.01 ? z.gruppe(z.kiste(-270, -326, 540, 20, z.GRUEN) + wort(t[2], 0, -316, 200), { y: -140 * (1 - u(2)) }) : "") + (u(3) > 0.9 ? wort(t[3], 0, -140, 200) : "");
    } },
  regentonne: { zweck: "Regentonne mit Wasser", gruppe: "draussen", b: 190, h: 210, griff: "fest", in: [-30, 150], werte: {},
    zeichne: (z, o) => [z.oval(0, -200, 82, 16, WEISS) + z.oval(0, -194, 66, 9, z.RASTER, z.I), z.form("M-82,-200Q0,-168 82,-200Q104,-100 82,0H-82Q-104,-100 -82,-200Z", INK) + z.zug("M-90,-152Q0,-122 90,-152M-92,-56Q0,-28 92,-56", z.A + 3, WEISS) + (o.text ? z.kiste(-62, -124, 124, 48, WEISS, 0) + z.text(o.text, 0, -100, 112, 36) : "")] },
  bienenstock: { zweck: "Bienenstock, kleine Punkte fliegen ein und aus (betrieb 0 bis 1)", gruppe: "draussen", b: 230, h: 260, griff: "fest", an: [0, -60], werte: { betrieb: 1 },
    zeichne(z, o) {
      const f = o.f || 0; let s = z.kiste(-84, -26, 20, 26, INK) + z.kiste(64, -26, 20, 26, INK) + z.kiste(-100, -124, 200, 98) + z.kiste(-100, -222, 200, 98) + z.kiste(-116, -244, 232, 24, INK) + z.kiste(-44, -48, 88, 14, INK, 0) + z.kiste(-60, -34, 120, 10, z.GRUEN) + z.kiste(-26, -182, 52, 12, INK, 0) + (o.text ? z.text(o.text, 0, -88, 170, 46) : ""), n = Math.round(6 * klemm(o.betrieb));
      for (let i = 0; i < n; i++) { const u = (f / 90 + i / 6) % 1, v = i % 2 ? 1 - u : u, x = (i % 3 - 1) * 150 * v + 16 * Math.sin(f * 0.2 + i * 2), y = -44 - (150 + 30 * i) * v * (1 - 0.4 * v); s += z.gruppe(z.oval(-3, -7, 4, 6, WEISS, 2.5) + z.oval(5, -7, 4, 6, WEISS, 2.5) + z.oval(0, 0, 9, 6, INK, 0), { x, y }); }
      return s;
    } },
  zettelkasten: { zweck: "großer Zettelkasten von vorn, Karten mit Reitern (reiter: Buchstaben), einer kommt heraus (zieht)", gruppe: "behaelter", b: 460, h: 290, griff: "fest", in: [-30, 380], werte: { zieht: 0 },
    zeichne(z, o) {
      const t = o.reiter || ["A", "G", "M", "S", "Z"], n = t.length, u = weich(klemm(o.zieht)), g = o.gezogen ?? 3; let s = z.eck([[-230, -170], [230, -170], [206, -236], [-206, -236]], INK);
      t.forEach((w, i) => { const y = -206 + i * 8, b = 390 / n, x = -195 + b * i, h = (i === g ? 112 * u : 0); s += z.form(`M-198,${y - h}H${x}V${y - 46 - h}H${x + b - 6}V${y - h}H198V-60H-198Z`, i === g && o.gruen ? GRUEN : WEISS) + z.text(w, x + b / 2 - 3, y - 20 - h, b - 16, 36) + (i === g && u > 0.4 ? z.zug(`M-170,${y - h + 26}H60M-170,${y - h + 48}H20`, z.A) : ""); });
      return [s, z.kiste(-230, -170, 460, 170, INK) + z.kiste(-110, -118, 220, 62, WEISS, 0) + z.text(o.text, 0, -87, 206, 46)];
    } },
  lastenrad: { zweck: "Lastenrad mit Kiste, fährt nach rechts; text auf der Kiste", gruppe: "draussen", b: 470, h: 250, griff: "fest", faehrt: true, auf: [-150, 40, 200], werte: {},
    zeichne(z, o) {
      const w = o.weg || 0, rad = (x, r) => z.ring(x, -r, r, "none", z.A + 4) + z.gruppe(z.zug(`M0,${-r}V${r}M${-r},0H${r}M${-r * 0.7},${-r * 0.7}L${r * 0.7},${r * 0.7}M${r * 0.7},${-r * 0.7}L${-r * 0.7},${r * 0.7}`, 3), { x, y: -r, dreh: w / r * 57 }) + z.ring(x, -r, 6, INK, 0);
      return rad(-160, 62) + rad(188, 42) + z.zug("M-160,-62L-92,-62L-120,-176M-92,-62L-10,-168L-112,-146M-160,-62L-112,-146M-10,-168L6,-40H188", 11) + z.kiste(-150, -192, 60, 12, INK) + z.zug("M-10,-168L-22,-222H-52", 10) + z.ring(-92, -62, 15, INK) + z.gruppe(z.zug("M0,0V30M-12,30H12M0,0V-30M-12,-30H12", 7), { x: -92, y: -62, dreh: w / 62 * 40 }) + z.eck([[24, -150], [214, -150], [200, -48], [38, -48]], z.GRUEN) + (o.text ? z.text(o.text, 119, -99, 140, 56) : z.zug("M34,-124H204"));
    } },
  buerostuhl: { zweck: "Bürostuhl auf Rollen, rollt auch allein; dreh dreht ihn (0 bis 1 ist einmal herum)", gruppe: "moebel", b: 150, h: 230, griff: "fest", faehrt: true, sitz: [0, -104], auf: [-104], werte: { dreh: 0 },
    zeichne(z, o) {
      const c = Math.round(1e3 * Math.cos(o.dreh * 2 * Math.PI)) / 1e3, s = Math.sin(o.dreh * 2 * Math.PI), w = (o.weg || 0) * 4, br = 20 + 46 * Math.abs(s), lehne = z.kiste(-58 * c - br / 2, -228, br, 92, INK) + z.zug(`M${-58 * c},-138L${-30 * c},-100`, 11);
      return (s >= 0 ? lehne : "") + z.kiste(-7, -92, 14, 54, INK) + z.zug("M-56,-20L0,-42L56,-20M0,-42V-22", 11) + [-56, 0, 56].map(x => z.ring(x, -11, 11, INK) + z.gruppe(z.zug("M-6,0H6", 3, WEISS), { x, y: -11, dreh: w })).join("") + z.form("M-62,-104H62Q66,-86 56,-84H-56Q-66,-86 -62,-104Z", z.GRUEN) + (s < 0 ? lehne : "");
    } },
  fahrdienst: { zweck: "Auto von der Seite, fährt nach rechts, die Beifahrertür geht auf (tuer), blatt klemmt hinter der Sonnenblende", gruppe: "draussen", b: 520, h: 230, griff: "fest", faehrt: true, werte: { tuer: 0, blatt: 0 },
    zeichne(z, o) {
      const w = o.weg || 0, u = klemm(o.tuer), rad = x => z.ring(x, -38, 38, INK) + z.ring(x, -38, 18, WEISS, 0) + z.gruppe(z.zug("M0,-15V15M-15,0H15"), { x, y: -38, dreh: w / 38 * 57 }), t = 106 * (1 - 0.62 * u);
      return z.form("M-256,-44V-118Q-254,-130 -240,-132L-196,-138L-140,-218Q-134,-226 -122,-226H66Q78,-226 86,-218L152,-140L236,-124Q256,-118 256,-100V-44Z") + z.form("M-172,-138L-124,-206H-52V-138Z", INK, 0) + z.form("M54,-138V-206H70L124,-138Z", INK, 0) + z.kiste(-40, -210, 86, 160, INK, z.A) + (u > 0.05 ? z.form("M-30,-60V-112H-8V-92H26V-60Z", WEISS, z.I) : "") +
        z.eck([[-42 + 0, -212], [-42 + t * 0.85, -212 - 10 * u], [-42 + t * 0.85, -48 + 14 * u], [-42, -48]], WEISS) + z.eck([[-32, -204], [-42 + t * 0.76, -204 - 8 * u], [-42 + t * 0.76, -140 - 2 * u], [-32, -140]], INK, 0) + z.zug(`M${-42 + t * 0.55},-118H${-42 + t * 0.76}`, 7) + (o.blatt > 0.5 ? z.eck([[62, -204], [92, -204], [106, -166], [72, -166]], z.GRUEN, z.I) + z.zug("M76,-192h14M80,-180h16", 3) : "") +
        z.kiste(-262, -78, 16, 22, INK, 0) + z.kiste(240, -100, 16, 22, WEISS, z.I) + (o.text ? z.text(o.text, 164, -88, 130, 34) : "") + rad(-158) + rad(158);
    } },
  kranhaus: { zweck: "Haus im Rohbau, ein Kran hebt das obere Stockwerk (hebt), das Fenster rückt nach links (fenster)", gruppe: "draussen", b: 900, h: 640, griff: "fest", werte: { hebt: 0, fenster: 0 },
    zeichne(z, o) {
      const u = weich(klemm(o.hebt)), y = -150 * u, v = -96 * weich(klemm(o.fenster)), schwung = u > 0.02 ? 1.2 * Math.sin((o.f || 0) * 0.09) * u : 0; let gitter = "", arm = ""; for (let i = 0; i < 12; i++) gitter += `M-372,${-i * 50}L-328,${-i * 50 - 50}M-328,${-i * 50}L-372,${-i * 50 - 50}`; for (let i = 0; i < 13; i++) arm += `M${-372 + i * 58},-600L${-343 + i * 58},-632L${-314 + i * 58},-600`;
      const fenster = (x, gr) => z.kiste(x - 36, -150, 72, 84, gr ? z.GRUEN : INK) + z.zug(`M${x},-150v84`, z.I, gr && o.gruen ? INK : gr ? INK : WEISS);
      const oben = z.kiste(-180, -190, 360, 180) + z.kiste(-200, -206, 400, 18, INK) + fenster(66 + v, true) + z.kiste(-190, -12, 380, 14, INK);
      return z.kiste(-420, -14, 140, 14, INK) + z.zug("M-372,-14V-620M-328,-14V-620" , z.A + 2) + z.zug(gitter, z.I) + z.zug("M-400,-600H440M-372,-632H396L440,-600", z.A + 2) + z.zug(arm, z.I) + z.kiste(-440, -606, 62, 60, INK) + z.kiste(-326, -580, 60, 56) +
        z.kiste(-60, -190, 360, 190) + z.kiste(80, -124, 76, 124, INK) + z.gruppe(fenster(0, false), { x: 10, y: 10 }) + z.gruppe(fenster(0, false), { x: 228, y: 10 }) + z.zug(`M120,-600V${-440 + y}M120,${-440 + y}L-50,${-396 + y}M120,${-440 + y}L290,${-396 + y}`, z.A) + z.ring(120, -440 + y, 9, INK, 0) + z.gruppe(oben, { x: 120, y: -190 + y, dreh: schwung });
    } },
  ordnerfirst: { zweck: "Dachfirst, darauf Ordner in einer Reihe (da: Zahl), der erste klappt auf (offen); worte auf den Rücken", gruppe: "draussen", b: 1200, h: 330, griff: "fest", auf: [-150], werte: { da: 12, offen: 0 },
    zeichne(z, o) {
      const n = Math.round(o.da), t = o.worte || []; let d = "", s = "", v = "";
      for (let r = 1; r < 4; r++) d += `M${-560 - r * 24},${-150 + r * 38}H${560 + r * 24}`; for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) { const x = -540 + i * 78 + (r % 2) * 39; if (x < 556 + r * 20) d += `M${x},${-150 + r * 38}v38`; }
      s = z.eck([[-560, -150], [560, -150], [650, 0], [-650, 0]]) + z.zug(d, z.I) + z.kiste(-580, -164, 1160, 18, INK);
      for (let i = 0; i < n; i++) { const x = -180 + i * 58; if (i === 0 && o.offen > 0.02) { const b = 90 * o.offen; v += z.kiste(x - 27, -292, 54, 128, INK) + z.eck([[x - 27, -292], [x - 27 - b, -300], [x - 27 - b, -172], [x - 27, -164]]) + (b > 50 ? z.zug(`M${x - 40 - b * 0.7},-262H${x - 40}M${x - 40 - b * 0.7},-240H${x - 40}M${x - 40 - b * 0.7},-218H${x - 60}`, z.I) : ""); continue; } v += z.kiste(x - 27, -292, 54, 128, i % 3 ? INK : WEISS) + z.kiste(x - 17, -276, 34, 66, i % 3 ? WEISS : i ? WEISS : z.GRUEN, i % 3 ? 0 : z.I) + z.text(t[i], x, -243, 60, 30, { dreh: -90 }) + z.ring(x, -186, 8, i % 3 ? WEISS : INK, 0); }
      return s + v;
    } },
  strauch: { zweck: "Strauch, wächst breit und wird in Form geschnitten (schnitt 0 bis 1)", gruppe: "draussen", b: 280, h: 230, griff: "fest", an: [70, -180], werte: { schnitt: 0 },
    zeichne(z, o) {
      const u = weich(o.schnitt), blatt = (x, y, g, w, F) => z.gruppe(z.form(`M${-g * 0.3},0Q${g * 0.2},${-g * 0.62} ${g * 0.95},0Q${g * 0.2},${g * 0.62} ${-g * 0.3},0Z`, F, z.I), { x, y, dreh: w }); let s = z.zug("M-18,0L-10,-60M14,0L10,-60M0,0V-70", z.A + 4);
      [[17, 104, 0], [14, 76, 0.5], [11, 48, 0.2], [7, 20, 0.4]].forEach(([n, r, t]) => { for (let i = 0; i < n; i++) { const a = (-196 + 212 * (i + t) / (n - 1 + t)) * RAD, wild = r * (0.86 + 0.5 * zufall(i * 3 + r)), q = misch(wild, r * 0.86, u); s += blatt(q * Math.cos(a) * 1.05, -96 + q * 0.92 * Math.sin(a), misch(34 + 18 * zufall(i + r), 32, u), a / RAD + 40 * (zufall(i * 5 + r) - 0.5) * (1 - 0.7 * u), (i + n) % 5 === 1 ? INK : WEISS); } });
      return s;
    } },
  wand: { zweck: "Stück Ziegelwand, eine Tür ist nur daraufgemalt (tuer: true)", gruppe: "gross", b: 420, h: 430, griff: "fest", werte: {},
    zeichne(z, o) { let d = "", s = z.kiste(-210, -430, 420, 430); for (let r = 1; r < 10; r++) d += `M-210,${-43 * r}H210`; for (let r = 0; r < 10; r++) for (let i = 0; i < 6; i++) { const x = -210 + 35 + i * 70 + (r % 2 ? 35 : 0); if (x < 205) d += `M${x},${-43 * r}v-43`; } return s + z.zug(d) + (o.tuer ? z.kiste(-90, -360, 180, 360) + z.ring(66, -170, 8, INK, 0) : "") + (o.text ? z.kiste(-130, -300, 260, 84) + z.text(o.text, 0, -257, 236, 62) : ""); } },
  hausskizze: { zweck: "Blatt mit gezeichnetem Haus, das Fenster wird nachgetragen (fenster)", gruppe: "papier", b: 230, h: 250, griff: "vorn", duenn: true, schrift: [36, -96, 60, 60], werte: { fenster: 0 },
    zeichne(z, o) { const u = klemm(o.fenster); return z.kiste(-115, -250, 230, 250) + z.zug("M-72,-24V-134H74V-24H-72M-90,-130L2,-214L92,-130M-50,-24V-86H-14V-24M44,-176V-208H60V-162", z.A) + (u > 0.02 ? z.zug(`M14,-104H${misch(14, 56, klemm(u * 4))}` + (u > 0.25 ? `V${misch(-104, -62, klemm(u * 4 - 1))}` : "") + (u > 0.5 ? `H${misch(56, 14, klemm(u * 4 - 2))}` : "") + (u > 0.75 ? `V${misch(-62, -104, klemm(u * 4 - 3))}` : ""), z.A, INK) + (u >= 1 ? z.kiste(14, -104, 42, 42, z.GRUEN) + z.zug("M35,-104v42M14,-83h42") : "") : ""); } },
});
}
