/* ============================================================================
   Requisiten für Szenen rund um ein mitgebrachtes Telefon: Elefant unter dem Geschirrtuch, Wählscheibentelefon,
   Anzug auf der Schneiderpuppe, Teller auf Beinen, Rückbank im Auto (HANDLUNG.md).
============================================================================ */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x ?? 0, a), b), weich = x => { const t = klemm(x); return t * t * (3 - 2 * t); }, r2 = v => Math.round(v * 100) / 100;
const misch = (a, b, t) => a + (b - a) * t;
/* Loch k (0 bis 9) der Wählscheibe: Winkel in Grad, die 1 oben rechts, dann gegen den Uhrzeiger */
const loch = k => -62 - k * 29;
const scheibe = (z, x, y, r, { dreh = 0, blank = 0, zahlen = false, gruen = false, sy = 1 } = {}) => {
  let s = z.ring(0, 0, r, WEISS, z.A);
  for (let k = 0; k < 10; k++) {
    const w = (loch(k) + dreh) * Math.PI / 180, lx = r * 0.72 * Math.cos(w), ly = r * 0.72 * Math.sin(w), glanz = k === 2 && blank > 0;
    s += z.ring(lx, ly, r * 0.145, glanz ? (gruen ? GRUEN : WEISS) : zahlen ? z.RASTER : INK, z.I);
    if (glanz && zahlen) {
      const g = r * 0.2 * (1 + 0.25 * blank);
      for (const q of [20, 65, 110]) { const v = (q + loch(k) - 65) * Math.PI / 180; s += z.zug(`M${r2(lx + g * Math.cos(v))},${r2(ly + g * Math.sin(v))}L${r2(lx + (g + r * 0.16 * blank) * Math.cos(v))},${r2(ly + (g + r * 0.16 * blank) * Math.sin(v))}`, z.A); }
    }
  }
  s += z.ring(0, 0, r * 0.42, WEISS, z.I);
  return z.gruppe(s, { x, y, sy });
};
const telefonbau = (z, o) => {
  const ab = weich(o.ab), laut = klemm(o.laut), zit = laut * 3 * Math.sin((o.f || 0) * 2.1);
  let s = z.form("M-92,0C-94,-30 -80,-64 -58,-84H58C80,-64 94,-30 92,0Z", z.RASTER) + z.kiste(-84, -10, 168, 10, INK, 0);
  s += z.kiste(-44, -98, 16, 16, INK, 0) + z.kiste(28, -98, 16, 16, INK, 0) + scheibe(z, 0, -46, 35, { dreh: o.dreh || 0 });
  s += z.text(o.text, 0, -46, 26, 16);
  // Hörer mit Kabel
  const hx = -8 * ab, hy = -104 - 46 * ab + zit;
  s += z.gruppe(z.form("M-98,14C-100,-10 -84,-24 -60,-24H60C84,-24 100,-10 98,14H54C54,2 48,-4 38,-4H-38C-48,-4 -54,2 -54,14Z", INK, z.I), { x: hx, y: hy, dreh: -12 * ab + zit });
  let kabel = "M-88,-14"; for (let i = 0; i < 7; i++) kabel += `q-9,-3 -6,${-9 - 5 * ab}q5,-6 8,2`;
  s += z.zug(kabel, z.I);
  if (laut > 0) for (const q of [-1, 1]) s += z.zug(`M${q * 112},-112q${q * 12},-10 ${q * 10},-26M${q * 128},-104q${q * 18},-14 ${q * 14},-40`, z.I);
  return s;
};
Object.assign(REQUISIT, {
  tuchelefant: { zweck: "Elefant von vorn unter einem viel zu kleinen Geschirrtuch; weg 0 bis 1: das Tuch fällt in sich zusammen, er ist fort; arm 1: das Tuch hängt am Rüssel, er winkt damit; blick -1 bis 1, hoch -1 bis 1, miene", gruppe: "gross", b: 330, h: 320, griff: "fest", werte: { weg: 0, arm: 0, blick: 0, hoch: 0 },
    zeichne(z, o) {
      const f = o.f || 0, u = klemm(o.weg), t = weich(u * 1.6), arm = weich(o.arm), S = 0.5, zu = f % 89 > 84 ? 1 : 0;
      const k = z.k * S, wink = arm * 9 * Math.sin(f * 0.28), ohr = 6 * Math.sin(f / 26 * 2 * Math.PI) * (1 - t);
      let s = "";
      if (t < 1) s += `<g transform="scale(${r2(k * (1 - 0.12 * t) * 1000) / 1000} ${r2(k * (1 - t) * 1000) / 1000})">${elefant({ miene: tiermiene(o.miene || "offen"), blick: [klemm(o.blick, -1, 1), klemm(o.hoch, -1, 1)], zu, ohr, ruessel: arm * (0.72 + 0.05 * Math.sin(f * 0.28)), w: r2(z.A / k) })}</g>`;
      // Tuch: auf dem Kopf, am Boden oder am Rüssel
      const tuch = (b, h, falte) => z.form(`M${-b},${-h * 0.72}C${-b * 0.5},${-h} ${b * 0.5},${-h} ${b},${-h * 0.72}L${b * 1.06},${h * 0.2}C${b * 0.7},${h * (0.2 + falte)} ${b * 0.45},${h * 0.1} ${b * 0.15},${h * (0.24 + falte * 0.5)}C${-b * 0.2},${h * 0.1} ${-b * 0.6},${h * (0.3 + falte)} ${-b * 1.05},${h * 0.16}Z`) + z.zug(`M${-b * 0.98},${-h * 0.06}C${-b * 0.5},${h * 0.06} ${b * 0.5},${-h * 0.16} ${b},${-h * 0.02}M${-b * 0.98},${-h * 0.2}C${-b * 0.5},${-h * 0.08} ${b * 0.5},${-h * 0.3} ${b},${-h * 0.16}`, z.I);
      if (arm > 0.02) s += z.gruppe(z.form("M-40,-4C-20,-14 20,-14 40,-4L46,86C26,78 10,92 -8,84C-22,78 -34,90 -46,84Z") + z.zug("M-43,62C-20,52 20,70 44,60M-43,48C-20,38 20,56 43,46", z.I), { x: misch(0, 104, arm) + wink * 0.7, y: misch(-268, -122, arm), dreh: wink * 2 });
      else s += z.gruppe(tuch(misch(74, 96, t), misch(56, 26, t), 0.14), { x: 0, y: misch(-278, -8, t * t), dreh: (1 - t) * 1.2 * Math.sin(f / 30 * Math.PI) });
      return s;
    } },

  waehltelefon: { zweck: "altes graues Telefon mit Wählscheibe, Hörer und Kabel; ab: Hörer abgenommen, laut: es klingelt sichtbar, dreh: Grad der Wählscheibe, gurt 0 bis 1: ein Sicherheitsgurt legt sich darüber", gruppe: "geraete", b: 196, h: 132, griff: "vorn", werte: { ab: 0, laut: 0, dreh: 0, gurt: 0 },
    zeichne(z, o) {
      let s = telefonbau(z, o); const g = klemm(o.gurt);
      if (g > 0) { const x1 = 96, y1 = -132, x2 = -92, y2 = -12, p = (x, y) => `${r2(misch(x1, x, g))},${r2(misch(y1, y, g))}`; s += z.eck([[x1 - 10, y1 - 4], [x1 + 8, y1 + 6], [misch(x1, x2 + 12, g), misch(y1, y2 + 10, g)], [misch(x1, x2 - 4, g), misch(y1, y2 - 6, g)]], o.gruen ? GRUEN : WEISS, z.I) + (g > 0.95 ? z.kiste(x2 - 14, y2 - 10, 24, 22, INK, 0) : ""); }
      return s;
    } },

  waehlscheibe: { zweck: "Wählscheibe aus der Nähe, alle Löcher matt, nur die Drei blank gewählt (blank 0 bis 1); dreh in Grad", gruppe: "geraete", b: 300, h: 300, griff: "fest", werte: { dreh: 0, blank: 0 },
    zeichne(z, o) {
      let s = z.ring(0, -150, 149, z.RASTER) + scheibe(z, 0, -150, 134, { dreh: o.dreh || 0, blank: klemm(o.blank), zahlen: true, gruen: o.gruen });
      for (let k = 0; k < 10; k++) { const w = loch(k) * Math.PI / 180, d = Math.abs(((o.dreh || 0) + 180) % 360 - 180) < 2; if (d) s += z.text(String((k + 1) % 10), 134 * 0.72 * Math.cos(w), -150 + 134 * 0.72 * Math.sin(w), 20, 24); }
      const a = 12 * Math.PI / 180; s += z.zug(`M${r2(140 * Math.cos(a))},${r2(-150 + 140 * Math.sin(a))}L${r2(96 * Math.cos(a) - 6)},${r2(-150 + 96 * Math.sin(a) + 8)}`, z.A + 3);
      return s + z.text(o.text, 0, -150, 84, 42, { art: "zilla" });
    } },

  schneideranzug: { zweck: "Jacke auf der Schneiderpuppe, bekommt Wunsch um Wunsch ein Teil dazu (teile 0 bis 4: Wecker, Tasche mit Stadtplan, Knopf, dritter Ärmel); auf 0 bis 1 trennt alles wieder auf, bis ein Faden bleibt", gruppe: "gross", b: 360, h: 420, griff: "fest", werte: { teile: 0, auf: 0 },
    zeichne(z, o) {
      const t = i => weich(klemm((o.teile || 0) - i) * 1.3), u = klemm(o.auf), ab = i => klemm(u * 5 - i), fort = i => ({ y: 620 * ab(i) * ab(i), dreh: 60 * ab(i) * (i % 2 ? -1 : 1) });
      const rest = 1 - weich(klemm(u * 5 - 4)); let s = z.zug("M0,-120V-16", z.A + 4) + z.eck([[-62, 0], [0, -26], [62, 0]], INK, z.I) + z.ring(0, -404, 15, INK, 0) + z.zug("M0,-396V-368", z.A + 2);
      if (rest > 0) {
        const jacke = z.form("M-96,-348L-34,-372H34L96,-348L88,-110H-88Z") + z.zug("M0,-372V-110M-34,-372L0,-290L34,-372", z.I) + z.form("M-96,-348C-126,-330 -140,-250 -146,-176L-106,-170C-100,-220 -96,-250 -90,-280Z") + z.form("M96,-348C126,-330 140,-250 146,-176L106,-170C100,-220 96,-250 90,-280Z");
        if (rest === 1) s += jacke; else s += z.gruppe(jacke, { x: 0, y: -240 * (1 - rest), sx: 1, sy: rest });
        s += rest === 1 ? z.text(o.text, 46, -336, 66, 24) : "";
      }
      if (t(3) > 0) s += z.gruppe(z.form("M0,0C34,-6 70,18 96,60L140,34L160,68L96,112C62,76 30,54 -6,40Z"), { x: 86, y: -262, ...(ab(0) ? { x: 86 + 60 * ab(0), y: -262 + fort(0).y, dreh: fort(0).dreh } : {}), sx: t(3), sy: t(3) });
      if (t(0) > 0) s += z.gruppe(z.ring(0, 0, 25) + z.zug("M0,0V-14M0,0L10,6", z.I) + z.zug("M-20,-24L-10,-32M20,-24L10,-32", z.A), { x: -50, y: -288 + fort(1).y, dreh: fort(1).dreh + (ab(1) ? 0 : 6 * Math.sin((o.f || 0) * 0.9) * (t(0) < 1 ? 1 : 0)), sx: t(0), sy: t(0) });
      if (t(1) > 0) s += z.gruppe(z.eck([[-26, -44], [-8, -56], [10, -44], [28, -56], [28, 0], [-26, 0]], z.RASTER, z.I) + z.kiste(-36, -18, 72, 56), { x: -46, y: -182 + fort(2).y, dreh: fort(2).dreh, sx: t(1), sy: t(1) });
      if (t(2) > 0) s += z.gruppe(z.kiste(-38, -22, 76, 44, o.gruen ? GRUEN : WEISS) + z.text("KURZ", 0, 0, 66, 24), { x: 46, y: -172 + fort(3).y, dreh: fort(3).dreh, sx: t(2), sy: t(2) });
      if (u > 0.8) { const l = weich((u - 0.8) * 5); s += z.zug(`M0,-368C40,-320 -50,-270 0,-210C40,-160 ${r2(-120 * l)},-60 ${r2(-40 - 120 * l)},-8`, z.A, INK); }
      return s;
    } },

  kuchenteller: { zweck: "leerer Kuchenteller mit Gabel auf zwei Beinen, sieht erwartungsvoll geradeaus; geht 1 setzt Fuß vor Fuß; miene 0 hofft, 1 enttäuscht (traurig)", gruppe: "essen", b: 130, h: 120, griff: "fest", werte: { geht: 0, traurig: 0 },
    zeichne(z, o) {
      const f = o.f || 0, p = f * 0.5, g = klemm(o.geht), tr = weich(o.traurig), bein = (x, q) => { const d = g * 11 * Math.sin(p + q), h = g * 7 * Math.max(0, Math.cos(p + q)); return z.zug(`M${x},-44L${r2(x + d)},${r2(-5 - h)}H${r2(x + d + 13)}`, z.A); };
      const auf = g * 2 * Math.abs(Math.sin(p)), zu = (f + 20) % 71 > 67, auge = x => zu ? z.zug(`M${x - 6},-84h12`, z.I) : z.ring(x, r2(-86 + 7 * tr), 6, INK, 0);
      return bein(-20, 0) + bein(14, Math.PI) + z.gruppe(z.oval(0, -80, 62, 38) + z.oval(0, -80, 44, 25, WEISS, z.I) + auge(-14) + auge(14) + z.zug(tr > 0.5 ? "M-8,-65Q0,-71 8,-65" : "M-9,-71Q0,-62 9,-71", z.I), { y: -auf });
    } },

  rueckbank: { zweck: "Autoseite von außen mit großem Fenster (vorn: true, davor stellen): Was dahinter auf einer Bank sitzt, sieht man im Fenster; faehrt: die Räder drehen sich", gruppe: "draussen", b: 900, h: 520, griff: "fest", werte: { faehrt: 1 },
    zeichne(z, o) {
      const w = (o.f || 0) * 11 * klemm(o.faehrt), rad = x => z.ring(x, -62, 62, INK, 0) + z.ring(x, -62, 32, WEISS, z.I) + z.gruppe(z.zug("M-30,0H30M0,-30V30", z.I), { x, y: -62, dreh: w % 360 });
      const wipp = klemm(o.faehrt) * 2 * Math.sin((o.f || 0) * 0.42);
      // Rahmen mit Loch: Dach, Säulen, Tür unter dem Fenster
      const rahmen = `M-440,-18V-250L-400,-264L-330,-500C-324,-514 -316,-520 -300,-520H300C320,-520 336,-510 348,-492L440,-280V-18ZM-352,-262H356L290,-482H-290Z`;
      return z.gruppe(`<path d="${rahmen.replace(/-?\d+(\.\d+)?/g, v => z.q(+v))}" fill="${WEISS}" fill-rule="evenodd" stroke="${INK}" stroke-width="${z.A}" stroke-linejoin="round"/>` + z.kiste(-430, -18, 860, 18, INK, 0) + z.zug("M-352,-236H400M20,-236V-20M60,-200H110", z.I) + z.kiste(412, -190, 30, 40, WEISS, z.I) + z.text(o.text, -170, -150, 260, 60, { art: "zilla" }), { y: wipp }) + rad(-270) + rad(290);
    } }
});
}
