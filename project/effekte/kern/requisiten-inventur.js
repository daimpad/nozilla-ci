/* Requisiten rund um eine Bestandsaufnahme: Zettel mit Zahl, Lageplan, Listen, die auseinanderlaufen, Karten mit „unklar“. Aufbau: requisit.js, Liste: KATALOG-REQUISITEN.md */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), r2 = v => Math.round(v * 100) / 100, weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };
const los = i => { const x = Math.sin(i * 91.7 + 4.1) * 7919.13; return x - Math.floor(x); };
/* Handschrift als Welle, so lang wie b */
const welle = (z, x, y, b, w = z.I) => { let d = `M${r2(x)},${r2(y)}`; for (let i = 0; i < Math.max(2, Math.round(b / 13)); i++) d += `q3.2,${i % 3 ? -8 : -12} 6.5,0t6.5,0`; return z.zug(d, w); };
/* Haken und Kreis wachsen als Strich */
const strecke = (p, u) => { const l = p.slice(1).map((b, i) => Math.hypot(b[0] - p[i][0], b[1] - p[i][1])), ganz = l.reduce((a, b) => a + b, 0); let rest = ganz * klemm(u), d = `M${r2(p[0][0])},${r2(p[0][1])}`; for (let i = 0; i < l.length && rest > 0; i++) { const t = Math.min(rest / l[i], 1); d += `L${r2(p[i][0] + (p[i + 1][0] - p[i][0]) * t)},${r2(p[i][1] + (p[i + 1][1] - p[i][1]) * t)}`; rest -= l[i]; } return d; };
const rundum = (x, y, a, b) => [...Array(33)].map((_, i) => { const w = -2 + i / 32 * 6.6, s = 1 + 0.02 * Math.sin(w * 3) + i * 0.0015, q = v => Math.sign(v) * Math.abs(v) ** 0.62; return [x + q(Math.cos(w)) * a * s, y + q(Math.sin(w)) * b * s]; });
const schraube2 = (z, x) => z.ring(x, 0, 9, INK, 0);
const strahlen = (z, x, y, a, b, u, f) => { let d = ""; for (let i = 0; i < 16; i++) { const w = (i + 0.5) / 16 * Math.PI * 2, l = (i % 2 ? 20 : 34) * u * (1 + 0.12 * Math.sin(f / 9 + i * 2)), c = Math.cos(w), s = Math.sin(w), m = 1 / Math.max(Math.abs(c) / a, Math.abs(s) / b); d += `M${r2(x + c * (m + 10))},${r2(y + s * (m + 10))}l${r2(c * l)},${r2(s * l)}`; } return u > 0.05 ? z.zug(d, z.A) : ""; };

Object.assign(REQUISIT, {
  zahlzettel: { zweck: "Zettel mit einer großen Zahl (text) unter einem Magneten; striche unterstreicht sie bis zweimal, klein: zwei Zeilen darunter; Rückseite möglich", gruppe: "papier", b: 170, h: 190, griff: "vorn", duenn: true, schrift: [0, -32, 140, 44], werte: { striche: 0, magnet: 1 },
    zeichne(z, o) {
      const s = z.eck([[-85, -190], [85, -190], [85, -20], [66, 0], [-85, 0]], WEISS) + z.zug("M85,-20L64,-24L66,0", z.I);
      if (o.hinten) return s + z.text(o.rueck, 0, -95, 140, 80);
      const n = klemm(o.striche, 0, 2);
      return s + z.text(o.text, 0, -122, 124, 78, { art: "zilla" }) + (n > 0 ? z.zug(strecke([[-54, -72], [-10, -76], [56, -73]], n), z.A) : "") + (n > 1 ? z.zug(strecke([[-46, -62], [0, -65], [50, -61]], n - 1), z.A) : "") +
        (o.klein ? z.text(o.klein, 0, -33, 146, 38) : "") + (o.magnet > 0.5 ? z.kiste(-11, -199, 22, 20, o.gruen ? GRUEN : INK, z.I) : "");
    } },

  pizzakarton: { zweck: "Pizzakarton von oben; auf dem Deckel eine Liste (zeilen: bis vier Wörter), strich: so viele Posten sind durchgestrichen", gruppe: "papier", b: 300, h: 300, griff: "vorn", schrift: [0, -52, 230, 44], werte: { strich: 0 },
    zeichne(z, o) {
      const t = o.zeilen || []; let s = z.kiste(-150, -300, 300, 300) + z.zug("M-150,-22H150M-128,-22V0M128,-22V0", z.I) + z.kiste(-34, -12, 68, 12, INK, 0);
      s += z.oval(98, -66, 34, 24, z.RASTER, 0) + z.oval(-104, -120, 20, 15, z.RASTER, 0);
      s += z.gruppe(z.form("M-26,-20Q0,-34 26,-20L0,30Z", WEISS, z.I) + z.zug("M-22,-12Q0,-25 22,-12", z.I) + z.ring(-6, -2, 5, INK, 0) + z.ring(7, 3, 4.5, INK, 0) + z.ring(0, 14, 3.5, INK, 0), { x: -112, y: -262, dreh: -14 }) + z.text("PIZZA", 26, -262, 180, 40, { art: "zilla" }) + z.zug("M-150,-228H150", z.I);
      t.forEach((w, i) => { const y = -198 + i * 46, u = klemm(o.strich - i); s += z.text(w, -4, y, 236, 30, { links: true }) + (u > 0 ? z.zug(strecke([[-126, y + 4], [-10, y - 3], [Math.min(-122 + w.length * 21, 126), y + 2]], u), z.A + 2) : ""); });
      return s;
    } },

  lageplan: { zweck: "Lageplan mit drei Häusern (namen: drei Wörter); haken: so viele Räume sind erledigt, von links; fahne steckt im letzten davon, kreis umrandet das dritte Haus", gruppe: "papier", b: 520, h: 290, griff: "fest", werte: { haken: 0, fahne: 0, kreis: 0 },
    zeichne(z, o) {
      const H = [[-242, 142, 3, 2], [-78, 168, 3, 3], [112, 118, 2, 2]], N = o.namen || []; let s = z.kiste(-260, -290, 520, 290) + z.zug("M-260,-34H260", z.I), nr = 0, F = null;
      H.forEach(([x, b, sp, zl], h) => {
        const y = -222, hh = zl === 3 ? 172 : 138; s += z.kiste(x, y, b, hh, WEISS, z.A + 1) + z.text(N[h], x + b / 2, -252, b + 14, 22);
        for (let j = 0; j < zl; j++) for (let i = 0; i < sp; i++, nr++) {
          const rx = x + i * b / sp, ry = y + j * hh / zl, rb = b / sp, rh = hh / zl, u = klemm(o.haken - nr); s += z.kiste(rx, ry, rb, rh, WEISS, z.I) + z.zug(`M${r2(rx + rb * 0.32)},${r2(ry + rh)}h${r2(rb * 0.36)}`, z.I + 3, WEISS);
          if (u > 0) { s += z.zug(strecke([[rx + rb * 0.24, ry + rh * 0.5], [rx + rb * 0.42, ry + rh * 0.7], [rx + rb * 0.78, ry + rh * 0.26]], u), z.A + 1); F = [rx + rb * 0.3, ry + rh * 0.9]; }
        }
      });
      if (o.kreis > 0) s += z.zug(strecke(rundum(171, -152, 71, 80), o.kreis), z.A + 5, o.gruen ? GRUEN : INK);
      if (o.fahne > 0 && F) s += z.gruppe(z.zug("M0,0V-64", z.A) + z.eck([[0, -64], [40, -52], [0, -38]], o.gruen && !(o.kreis > 0) ? GRUEN : INK, z.I), { x: F[0], y: F[1] - 60 * (1 - weich(o.fahne)) });
      return s;
    } },

  zeigehaus: { zweck: "Haus mit Schild (text), aus dessen Fenster ein Arm wächst und woandershin zeigt (arm 0 bis 1); nach: rechts, links oder oben", gruppe: "moebel", b: 250, h: 300, griff: "fest", werte: { arm: 0 },
    zeichne(z, o) {
      const u = weich(o.arm), S = o.nach === "links" ? -1 : 1, oben = o.nach === "oben"; let s = z.kiste(-105, -190, 210, 190) + z.eck([[-125, -190], [0, -290], [125, -190]], INK) + z.kiste(-26, -74, 52, 74, INK) + z.kiste(-88, -172, 46, 46, INK, z.I) + z.kiste(42, -172, 46, 46, INK, z.I) + z.kiste(-120, -114, 240, 34, o.gruen ? GRUEN : WEISS) + z.text(o.text, 0, -97, 228, 26);
      if (u > 0.02) {
        const l = 105 * u, hand = z.kiste(-l - 6, -13, l + 6, 26) + z.kiste(-10, -18, 16, 36) + z.form("M4,-20H26C36,-20 40,-12 40,-8H72C82,-8 82,8 72,8H46C46,16 38,22 28,22H4Z") + z.zug("M30,-2H42M28,8H44", z.I);
        s += z.gruppe(z.gruppe(hand, { x: l, y: 0 }), oben ? { x: 65, y: -172, dreh: -90 } : { x: 65 * S, y: -149, sx: S });
      }
      return s;
    } },

  dateikarte: { zweck: "Datei als Blatt mit Tabelle, darunter ihr Name (text); neu 0 bis 1 klebt einen neuen Namen (neuname) darüber; alt: vergilbt, spinnwebe 0 bis 1", gruppe: "papier", b: 200, h: 230, griff: "vorn", duenn: true, schrift: [0, -24, 184, 34], werte: { spinnwebe: 0, neu: 0 },
    zeichne(z, o) {
      let s = z.eck([[-62, -230], [34, -230], [66, -198], [66, -60], [-62, -60]], o.alt ? z.RASTER : WEISS) + z.eck([[34, -230], [34, -198], [66, -198]], WEISS, z.I) + z.kiste(-46, -182, 96, 22, INK, z.I) + z.kiste(-46, -160, 96, 84, WEISS, z.I) + z.zug("M-46,-139H50M-46,-118H50M-46,-97H50M-14,-160V-76M18,-160V-76", z.I);
      if (o.spinnwebe > 0) { const w = 58 * weich(o.spinnwebe); s += z.zug(`M66,-60L${r2(66 - w)},-60M66,-60V${r2(-60 - w)}M66,-60L${r2(66 - w * 0.75)},${r2(-60 - w * 0.75)}M${r2(66 - w * 0.5)},-60Q${r2(66 - w * 0.36)},${r2(-60 - w * 0.36)} 66,${r2(-60 - w * 0.5)}M${r2(66 - w * 0.85)},-60Q${r2(66 - w * 0.6)},${r2(-60 - w * 0.6)} 66,${r2(-60 - w * 0.85)}`, 3); }
      const n = weich(o.neu);
      return s + z.kiste(-100, -48, 200, 48, o.gruen && !o.neuname ? GRUEN : WEISS) + z.text(o.text, 0, -24, 186, 34) + (n > 0 ? z.gruppe(z.kiste(-108, -27, 216, 54, o.gruen ? GRUEN : WEISS) + z.text(o.neuname, 0, 0, 200, 38), { x: 0, y: -24 + 110 * (1 - n), dreh: r2(-9 * (1 - n) - 1.5) }) : "");
    } },

  berichtsseite: { zweck: "Seite eines Berichts (text) mit einer Zeile (zeile) und einem Kästchen dahinter; zahl steht darin, sobald voll 1 ist, glanz lässt es strahlen", gruppe: "papier", b: 300, h: 300, griff: "vorn", schrift: [84, -128, 92, 52], werte: { voll: 0, glanz: 0 },
    zeichne(z, o) {
      let s = z.kiste(-150, -300, 300, 300) + z.text(o.text, 0, -264, 270, 34, { art: "zilla" }) + z.zug("M-130,-238H130", z.A);
      s += z.zeilen(-130, -214, 260, 2, 18) + z.text(o.zeile, -58, -128, 156, 26) + strahlen(z, 84, -128, 48, 30, weich(o.glanz), o.f || 0);
      s += z.kiste(36, -158, 96, 60, o.gruen && o.voll > 0.5 ? GRUEN : WEISS) + (o.voll > 0.5 ? z.text(o.zahl, 84, -127, 84, 48, { art: "zilla" }) : "");
      return s + z.zeilen(-130, -58, 260, 3, 18);
    } },

  rundbrief: { zweck: "Titelseite eines Rundbriefs mit Schlagzeile (text) und Unterzeile (unter)", gruppe: "papier", b: 280, h: 320, griff: "vorn", werte: {},
    zeichne(z, o) {
      const haus = (x, y, b) => z.kiste(x, y - b * 0.7, b, b * 0.7, WEISS, z.I) + z.eck([[x - 6, y - b * 0.7], [x + b / 2, y - b * 1.25], [x + b + 6, y - b * 0.7]], INK, z.I) + z.kiste(x + b * 0.38, y - b * 0.36, b * 0.24, b * 0.36, INK, 0);
      return z.eck([[-134, -314], [146, -314], [146, -6], [-134, -6]], WEISS, z.I) + z.kiste(-140, -320, 280, 320) + z.kiste(-140, -320, 280, 46, INK) + z.text(o.kopf || "RUNDBRIEF", 0, -297, 240, 32, { farbe: WEISS }) +
        z.text(o.text, 0, -216, 252, 88, { art: "zilla" }) + z.text(o.unter, 0, -150, 252, 24) + z.kiste(-122, -126, 116, 104, z.RASTER, z.I) + haus(-108, -24, 38) + haus(-58, -24, 44) + z.zeilen(12, -118, 112, 6, 18);
    } },

  namensliste: { zweck: "Liste mit Kopf (text) und zwölf Namen als Handschrift; anders 0 bis 1 verschiebt sie Zeile für Zeile gegen ihr Gegenstück, seite: 1 oder 2 sagt wohin; zahl steht unten, sobald zeigt 1 ist", gruppe: "papier", b: 210, h: 300, griff: "vorn", duenn: true, schrift: [0, -24, 180, 40], werte: { anders: 0, zeigt: 0, weg: 0 },
    zeichne(z, o) {
      const S = o.seite === 2 ? 2 : 1; let s = z.kiste(-105, -300, 210, 300) + z.kiste(-105, -300, 210, 42, INK) + z.text(o.text, 0, -279, 190, 27, { farbe: WEISS });
      for (let i = 0; i < 10; i++) {
        const u = weich(o.anders * 5 - i * 0.4), y = -236 + i * 18, b = 90 + 62 * los(i), n = 70 + 88 * los(i + 40 * S), fehlt = S === 2 && (i === 3 || i === 7), l = fehlt ? b * (1 - u) : b + (n - b) * u;
        const streicht = klemm(o.weg * 2 - (i === 2 ? 0 : 1)); if (l > 14) s += welle(z, -84, y, l); if (S === 1 && (i === 2 || i === 6) && o.weg > 0 && streicht > 0) s += z.zug(`M-90,${y - 4}h${r2((l + 14) * streicht)}`, z.A);
      }
      return s + z.zug("M-105,-52H105", z.I) + (o.zeigt > 0.5 ? (o.gruen ? z.kiste(-105, -52, 210, 52, GRUEN) : "") + z.text(o.zahl, 0, -26, 180, 46, { art: "zilla" }) : "");
    } },

  kartenreihen: { zweck: "Siebzehn Karteikarten in drei Reihen, auf jeder dasselbe Wort (text), sie kommen nacheinander (da 0 bis 17); haken 0 bis 17 setzt der Reihe nach einen Haken vor das Wort neu", gruppe: "papier", b: 1010, h: 460, griff: "fest", werte: { da: 17, haken: 0 },
    zeichne(z, o) {
      let s = ""; const n = klemm(o.da, 0, 17), T = klemm(o.wechsel ?? 0);
      for (let i = 0; i < Math.ceil(n); i++) {
        const j = i % 6, r = Math.floor(i / 6), x = -505 + 82 + j * 169 + (r === 2 ? 84 : 0), y = -460 + 66 + r * 160, u = weich(klemm(n - i) * 1.6), h = klemm(o.haken - i), w = h > 0 && o.neu ? o.neu : o.text;
        s += z.gruppe(z.kiste(-76, -58, 152, 116) + z.kiste(-76, -58, 152, 22, INK, z.I) + (h > 0 ? z.kiste(-64, -18, 34, 34, o.gruen && i === 16 ? GRUEN : WEISS) + z.zug(strecke([[-58, -2], [-49, 8], [-28, -20]], h), z.A + 2) + z.zug("M-18,-6h78M-18,14h52", z.I) : z.text(w, 0, 6, 134, 40) + z.zug("M-60,40H60", z.I)), { x, y: y - 40 * (1 - u), dreh: r2((los(i + 7) - 0.5) * 5) });
      }
      return s;
    } },

  bestandskarte: { zweck: "Karteikarte mit sechs Zeilen (felder: Wörter), rechts Platz für den Eintrag; da 0 bis 6 zeigt die leeren Zeilen, namen 0 bis 6 ihre Namen, eintraege füllt sie schon aus, strich: Nummer der durchgestrichenen Zeile, dahinter bleibt Platz", gruppe: "papier", b: 460, h: 300, griff: "vorn", schrift: [84, -221, 260, 34], werte: { da: 6, namen: 6, streicht: 0 },
    zeichne(z, o) {
      let s = z.eck([[-230, -300], [-60, -300], [-46, -272], [230, -272], [230, 0], [-230, 0]], WEISS) + z.kiste(-230, -272, 460, 22, INK, 0) + z.text(o.text, -145, -285, 150, 20);
      (o.felder || []).forEach((w, i) => {
        const u = weich(o.da - i), y = -228 + i * 41; if (u <= 0) return;
        const v = weich(o.namen - i); s += z.gruppe((v > 0 ? z.gruppe(z.text(w, -134, 0, 170, 24, { links: true }), { x: -14 * (1 - v) }) : "") + z.kiste(-40, -16, 256, 32, WEISS, z.I), { x: -14 * (1 - u), y });
        const e = (o.eintraege || [])[i], eng = o.strich === i + 1; if (e) s += z.text(e, eng ? 26 : 88, y, eng ? 116 : 236, 27, { art: "zilla" });
        if (o.strich === i + 1 && o.streicht > 0) s += z.zug(strecke([[-34, y + 5], [30, y - 4], [86, y + 3]], o.streicht), z.A + 2);
      });
      return s;
    } },

  stuhlstapel: { zweck: "gestapelte Stühle von der Seite (anzahl: 2 bis 9)", gruppe: "moebel", b: 150, h: 420, griff: "fest", werte: { anzahl: 6 },
    zeichne(z, o) {
      let s = ""; const n = Math.round(klemm(o.anzahl, 1, 9));
      for (let i = 0; i < n; i++) s += z.gruppe(z.zug("M-40,-88L-52,0M38,-88L50,0", z.A + 3) + z.kiste(-48, -98, 94, 13, INK, 0) + z.eck([[-48, -96], [-62, -196], [-50, -198], [-36, -98]], WEISS), { x: i * 5 - 10, y: -i * 26 });
      return s;
    } },

  schraubenschild: { zweck: "Türschild mit Namen (text); es fällt ab (weg 0 bis 1), an der Wand bleiben zwei Schrauben und der helle Fleck", gruppe: "schilder", b: 260, h: 110, griff: "fest", werte: { weg: 0 },
    zeichne(z, o) {
      const u = klemm(o.weg), t = u * u, fleck = z.kiste(-130, -110, 260, 110, z.RASTER, 0) + z.kiste(-118, -98, 236, 86, WEISS, 0), schraube = x => z.ring(x, -55, 9, WEISS) + z.zug(`M${x - 5},-60L${x + 5},-50`, z.I);
      return (u > 0 ? fleck : "") + schraube(-104) + schraube(104) + (u < 0.98 ? z.gruppe(z.kiste(-130, -55, 260, 110) + z.text(o.text, 0, 0, 170, 60, { art: "zilla" }) + schraube2(z, -104) + schraube2(z, 104), { x: 0, y: -55 + 900 * t, dreh: 34 * u }) : "");
    } }
});

}
