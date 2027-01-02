/* ============================================================================
   Requisiten aus dem Testlauf der Szenenbilder (19 Folgen): was mehrere Serien brauchen und noch fehlte (HANDLUNG.md).
============================================================================ */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x ?? 0, a), b), r2 = v => Math.round(v * 100) / 100;
Object.assign(REQUISIT, {
  strahlenkranz: { zweck: "Kranz aus Strahlen, steht hinter dem Ding, um das es geht; da 0 bis 1 lässt sie wachsen, innen: freier Radius in der Mitte", gruppe: "gross", b: 760, h: 760, griff: "fest", werte: { da: 1 },
    zeichne(z, o) {
      const ri = o.innen ?? 190, ra = ri + (380 - ri) * klemm(o.da), n = 20; let s = "";
      for (let i = 0; i < n; i++) { const a = (i + 0.5) * 2 * Math.PI / n, w = 0.055, p = (r, b) => [r2(r * Math.sin(b)), r2(-380 - r * Math.cos(b))], lang = i % 2 ? ra : ri + (ra - ri) * 0.72; if (lang - ri > 4) s += z.eck([p(ri, a - w * 0.55), p(lang, a - w), p(lang, a + w), p(ri, a + w * 0.55)], INK, 0); }
      return s;
    } },
  daumenblatt: { zweck: "Aktenblatt mit Daumenabdruck unten rechts, oben ein Wort oder eine Jahreszahl; daumen 0 bis 1 drückt ihn auf", gruppe: "papier", b: 130, h: 176, griff: "vorn", text: true, werte: { daumen: 1 },
    zeichne(z, o) {
      const u = klemm(o.daumen); let s = z.kiste(-65, -176, 130, 176) + (o.text ? z.text(o.text, 0, -152, 110, 34) : "") + z.zug("M-50,-122H50M-50,-106H50M-50,-90H50M-50,-74H4M-50,-58H-4M-50,-42H-4", z.I);
      if (u > 0.02) { let d = ""; for (let i = 1; i < 7; i++) { const rx = 3.6 * i * u, ry = 5 * i * u, a = 1.9 + i * 2.3, e = a + 5.6, p = w => `${r2(30 + rx * Math.cos(w))},${r2(-40 + ry * Math.sin(w) * (Math.sin(w) < 0 ? 1.05 : 0.9))}`; d += `M${p(a)}`; for (let k = 1; k <= 14; k++) d += `L${p(a + (e - a) * k / 14)}`; } s += z.zug(d, z.I * 1.2); }
      return s;
    } },
  kuerzel: { zweck: "Kürzel als Vogel aus drei Strichen mit der Feder gezeichnet; sitzt 0 bis 1 setzt ihn hin, zettel: true legt ein Blatt darunter", gruppe: "papier", b: 170, h: 120, griff: "vorn", duenn: true, werte: { sitzt: 0 },
    zeichne(z, o) {
      const u = klemm(o.sitzt), y = 14 * u, w = z.nah ? 11 : 7;
      return (o.zettel ? z.kiste(-85, -120, 170, 120) : "")
        + z.zug(`M-58,${r2(-58 + y)}C-36,${r2(-34 + y)} 6,${r2(-30 + y)} 26,${r2(-62 + y)}C34,${r2(-78 + y)} 52,${r2(-80 + y)} 58,${r2(-66 + y)}L74,${r2(-62 + y)}`, w)
        + z.zug(`M-30,${r2(-50 + y)}C-18,${r2(-82 + y)} 2,${r2(-84 + y)} 14,${r2(-54 + y)}`, w)
        + z.zug(`M-6,${r2(-38 + y)}L${r2(-12 - 10 * u)},-14H8M8,${r2(-40 + y)}L${r2(14 + 8 * u)},-14H32`, w);
    } },
  gemaelde: { zweck: "Gemälde im schweren Rahmen: graue Stadt im Regen, unten tropft es heraus (tropft 0 bis 1); hell 0 bis 1 öffnet einen Streifen Himmel, preis hängt ein Schild daran", gruppe: "moebel", b: 420, h: 330, griff: "vorn", werte: { tropft: 1, hell: 0 },
    zeichne(z, o) {
      let s = z.kiste(-210, -330, 420, 300, INK) + z.kiste(-184, -304, 368, 248, z.RASTER, z.I);
      const haus = (x, b, h) => z.kiste(x, -56 - h, b, h, WEISS, z.I) + z.kiste(x + b * 0.3, -56 - h * 0.6, b * 0.18, h * 0.2, INK, 0);
      s += haus(-170, 74, 90) + haus(-92, 54, 130) + haus(-34, 90, 74) + haus(60, 48, 150) + haus(112, 64, 96);
      if (klemm(o.hell) > 0.02) s += z.eck([[-184, -250], [184, -284], [184, r2(-284 + 30 * klemm(o.hell))], [-184, r2(-250 + 30 * klemm(o.hell))]], WEISS, 0);
      let d = ""; for (let i = 0; i < 22; i++) { const x = -170 + (i * 83) % 340, y = -296 + (i * 47) % 150; d += `M${x},${y}l-8,26`; }
      s += z.zug(d, z.I);
      if (klemm(o.tropft) > 0.02) for (const [x, v] of [[-120, 0], [-10, 9], [96, 17]]) { const y = -28 + ((o.f || 0) * 1.4 + v * 7) % 26; s += z.form(`M${x},${r2(y - 12)}C${x + 9},${r2(y)} ${x + 7},${r2(y + 8)} ${x},${r2(y + 8)}C${x - 7},${r2(y + 8)} ${x - 9},${r2(y)} ${x},${r2(y - 12)}Z`, WEISS, z.I); }
      if (o.preis) s += z.zug("M150,-30L170,-8", z.I) + z.kiste(110, -14, 130, 44) + z.text(o.preis, 175, 8, 112, 30);
      return s;
    } },
  schuhreihe: { zweck: "Turnschuhe in einer Reihe, Paar hinter Paar, von der Seite; paare: Zahl, gehen: die Reihe zieht nach rechts", gruppe: "draussen", b: 900, h: 70, griff: "fest", werte: { geht: 0 },
    zeichne(z, o) {
      const n = o.paare ?? 6, a = n > 1 ? 780 / (n - 1) : 0; let s = "";
      const schuh = (x, y, dr) => z.gruppe(z.form("M-46,-8V-46C-46,-54 -38,-58 -30,-54C-20,-48 -8,-50 0,-52C12,-36 28,-30 44,-26C52,-22 54,-14 52,-8Z") + z.kiste(-48, -10, 102, 10, INK, 0) + z.zug("M4,-44l-10,12M16,-36l-10,12M-46,-30C-30,-28 -20,-22 -14,-12", z.I), { x, y, dreh: dr });
      for (let i = 0; i < n; i++) { const x = n > 1 ? -390 + i * a : 0, p = (o.f || 0) * 0.35 + i * 1.3, h = klemm(o.geht) * Math.max(0, Math.sin(p)) * 16; s += schuh(r2(x + 22), 0, 0) + schuh(r2(x - 22), r2(-h), r2(-h * 0.7)); }
      return s;
    } },
  kuchenform: { zweck: "runde Springform, schwarz, mit Verschluss; kuchen 0 bis 1: wie viel Butterkuchen darin liegt", gruppe: "essen", b: 230, h: 90, griff: "vorn", auf: [-70, -90, 90], werte: { kuchen: 0 },
    zeichne(z, o) {
      const k = klemm(o.kuchen);
      return z.oval(0, -70, 112, 20, INK) + (k > 0.02 ? z.form(`M-98,-72C-90,${r2(-72 - 34 * k)} 90,${r2(-72 - 34 * k)} 98,-72Z`, z.RASTER, z.I) : "") + z.form("M-112,-70C-90,-46 90,-46 112,-70V-14C90,6 -90,6 -112,-14Z", INK) + z.zug("M-104,-30C-80,-12 80,-12 104,-30", z.I, WEISS) + z.kiste(64, -52, 16, 42, WEISS, z.I);
    } },
  bonbonschale: { zweck: "Schale mit eingewickelten Bonbons; voll 1 bis 0", gruppe: "essen", b: 200, h: 92, griff: "vorn", werte: { voll: 1 },
    zeichne(z, o) {
      const n = Math.round(klemm(o.voll) * 11); let s = "";
      const P = [[-62, -60], [-34, -62], [-6, -60], [22, -62], [50, -60], [70, -64], [-48, -78], [-20, -82], [8, -82], [36, -78], [-4, -98]];
      for (let i = 0; i < n; i++) { const [x, y] = P[i]; s += z.gruppe(z.eck([[-22, -8], [-10, 0], [-22, 8]], WEISS, z.I) + z.eck([[22, -8], [10, 0], [22, 8]], WEISS, z.I) + z.oval(0, 0, 12, 10, i % 3 ? WEISS : INK, z.I), { x, y, dreh: (i * 47) % 60 - 30 }); }
      return s + z.form("M-100,-58H100C94,-18 60,-8 34,-8H-34C-60,-8 -94,-18 -100,-58Z", WEISS) + z.kiste(-40, -8, 80, 8, INK, 0);
    } },
  briefwaage: { zweck: "Briefwaage mit Teller und Zeiger; last 0 bis 1 lässt den Zeiger ausschlagen und den Teller sinken", gruppe: "geraete", b: 260, h: 220, griff: "fest", auf: [-90, -196, 180], werte: { last: 0 },
    zeichne(z, o) {
      const u = klemm(o.last), y = 14 * u, w = (-70 + 140 * u) * Math.PI / 180; let t = "";
      for (let i = 0; i < 8; i++) { const a = (-70 + 20 * i) * Math.PI / 180; t += `M${r2(Math.sin(a) * 58)},${r2(-62 - Math.cos(a) * 58)}L${r2(Math.sin(a) * 68)},${r2(-62 - Math.cos(a) * 68)}`; }
      return z.kiste(-8, r2(-190 + y), 16, 60, INK, 0) + z.kiste(-110, r2(-196 + y), 220, 14, INK) + z.form("M-120,0L-88,-142H88L120,0Z", WEISS) + z.zug(t, z.I) + z.zug(`M0,-62L${r2(Math.sin(w) * 54)},${r2(-62 - Math.cos(w) * 54)}`) + z.oval(0, -62, 8, 8, INK, 0) + z.text("g", 0, -24, 60, 28);
    } },
  badewanne: { zweck: "alte Badewanne auf vier Füßen; hals 0 bis 1 malt ihr einen Schwanenhals an, hoch 0 zeigt nur die weiße Rundung ohne Rand und Füße", gruppe: "draussen", b: 420, h: 190, griff: "fest", auf: [-180, -176, 360], innen: true, werte: { hals: 0, hoch: 1 },
    zeichne(z, o) {
      const h = klemm(o.hals); let s = "";
      if (klemm(o.hoch) < 0.5) s += z.form("M-180,0C-180,-90 -110,-150 0,-150C110,-150 180,-90 180,0Z", WEISS);
      else s += z.form("M-150,-34C-166,-20 -166,-6 -150,0H-126C-134,-12 -128,-24 -116,-34Z", INK) + z.form("M150,-34C166,-20 166,-6 150,0H126C134,-12 128,-24 116,-34Z", INK) + z.form("M-190,-168H190C186,-70 150,-30 90,-30H-90C-150,-30 -186,-70 -190,-168Z", WEISS) + z.kiste(-210, -184, 420, 18, WEISS) + z.zug("M-150,-140C-142,-90 -120,-62 -84,-54", z.I);
      if (h > 0.02) s += z.zug("M150,-120C230,-150 130,-250 190,-290C220,-306 250,-280 236,-256L268,-246", 4) + z.oval(208, -272, 4, 4, INK, 0);
      return s;
    } },
  projektor: { zweck: "Beamer auf vier Füßen; strahl 0 bis 1 wirft Licht nach rechts, hoch 0 bis 1 kippt ihn vorn an", gruppe: "geraete", b: 260, h: 110, griff: "fest", auf: [-110, -104, 220], werte: { strahl: 0, hoch: 0 },
    zeichne(z, o) {
      const d = -9 * klemm(o.hoch); let g = z.kiste(-124, -100, 248, 76, INK) + z.oval(92, -62, 24, 24, WEISS) + z.oval(92, -62, 11, 11, INK, 0) + z.zug("M-96,-78h70M-96,-62h70M-96,-46h70", z.I, WEISS) + z.kiste(-104, -24, 22, 24, INK, 0) + z.kiste(82, -24, 22, 24, INK, 0);
      if (klemm(o.strahl) > 0.02) g = z.eck([[124, -72], [430, -190], [430, 60], [124, -52]], WEISS, z.I) + g;
      return z.gruppe(g, { dreh: r2(d) });
    } },
  stehleiter: { zweck: "Stehleiter mit zwei Schenkeln; auf 1 steht sie, 0 ist sie zusammengeklappt", gruppe: "geraete", b: 230, h: 380, griff: "fest", sprossen: [1, 2, 3, 4, 5, 6].map(i => [-73 + 12.5 * i, -50.8 * i]), oben: [14, -374], werte: { auf: 1 },
    zeichne(z, o) {
      const w = 96 * klemm(o.auf); let s = z.zug(`M${r2(14 + w)},0L14,-360`, 4) + z.zug(`M${r2(30 + w)},0L30,-360`, 4);
      s += z.eck([[r2(-22 - w), 0], [r2(-8 - w), 0], [6, -366], [-10, -366]], WEISS) + z.eck([[r2(44 - w * 0.9), 0], [r2(58 - w * 0.9), 0], [44, -366], [28, -366]], WEISS);
      for (let i = 1; i < 7; i++) { const u = i / 7.2, x1 = -8 - w + (14 + w) * u, x2 = 44 - w * 0.9 + (w * 0.9 - 16) * u; s += z.kiste(r2(x1 - 4), r2(-366 * u), r2(x2 - x1 + 8), 9, INK, 0); }
      return s + z.kiste(-26, -380, 86, 18, INK) + (w > 20 ? z.zug(`M${r2(-w * 0.5)},-180L${r2(22 + w * 0.5)},-180`, z.I) : "");
    } },
  stempelfarbe: { zweck: "runde Blechdose mit Etikett (text), auf der Rückseite steht rueck; der Deckel liegt auf", gruppe: "behaelter", b: 190, h: 150, griff: "vorn", schrift: [0, -62, 156, 44],
    zeichne(z, o) {
      const t = o.hinten ? o.rueck : o.text;
      return z.form("M-90,-128V-14C-70,6 70,6 90,-14V-128Z", WEISS) + z.kiste(-90, -100, 180, 76, WEISS, z.I) + z.form("M-98,-146C-70,-160 70,-160 98,-146V-122C70,-108 -70,-108 -98,-122Z", INK) + (t ? z.text(t, 0, -62, 156, 30) : "");
    } }
});
}
