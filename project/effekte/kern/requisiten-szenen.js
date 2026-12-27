/* Requisiten für einzelne Leitbilder der Szenentexte: Schnur, loses Tischbein, Blockteil, Palmenschild, Textband, reisendes Buch (Bauart: requisit.js) */
"use strict";
{
const klemm = v => Math.min(1, Math.max(0, v)), misch = (a, b, u) => a + (b - a) * u;
Object.assign(REQUISIT, {
  schnur: { zweck: "Schnur von hier zu einem anderen Ort: nach [x, y] im eigenen Maß, haengt: so weit hängt sie durch; lang 0 bis 1", gruppe: "schnur", b: 60, h: 20, griff: "fest", werte: { lang: 1, haengt: 40 },
    zeichne(z, o) {
      const [X, Y] = o.nach || [300, 0], u = klemm(o.lang), p = t => [X * t, Y * t + 4 * o.haengt * t * (1 - t)]; if (u < 0.01) return "";
      let d = "M0,0"; for (let i = 1; i <= 24; i++) d += "L" + p(u * i / 24).map(r1).join(","); return z.zug(d, z.A);
    } },
  tischbein: { zweck: "loses Tischbein mit Wort, passt an tisch mit beine und fest", gruppe: "moebel", b: 52, h: 154, griff: "vorn", werte: {},
    zeichne: (z, o) => z.kiste(-26, -154, 52, 154) + z.text(o.text, 0, -76, 138, 40, { dreh: -90 }) },
  blockteil: { zweck: "ein Teil des zerlegten Blocks (block) mit Stichwort", gruppe: "behaelter", b: 190, h: 100, griff: "vorn", werte: {},
    zeichne: (z, o) => z.kiste(-95, -100, 190, 100, INK) + z.kiste(-84, -76, 168, 52, z.GRUEN, 0) + z.text(o.text, 0, -50, 156, 40) },
  palmenschild: { zweck: "Schild mit einer Palme zum Hinstellen: im Urlaub", gruppe: "schilder", b: 130, h: 150, griff: "vorn", werte: {},
    zeichne(z, o) {
      /* die Wedel: jeder steigt vom Stamm auf und hängt mit der Spitze herab */
      const wedel = [[48, 14], [38, -18], [20, -36]].map(([x, y]) => [-1, 1].map(v => z.form(`M0,0Q${r1(v * x * 0.42)},${y - 24} ${v * x},${y + 4}Q${r1(v * x * 0.62)},${y - 6} 0,0Z`, z.GRUEN === WEISS ? INK : z.GRUEN, 2.5)).join("")).join("");
      return z.eck([[-50, -12], [-58, 0], [-34, 0], [-28, -12]], INK) + z.eck([[28, -12], [34, 0], [58, 0], [50, -12]], INK) + z.kiste(-65, -150, 130, 138) + z.form("M-4,-92Q8,-62 -2,-34H14Q20,-64 5,-92Z", INK, 2.5) + z.gruppe(wedel, { x: 1, y: -92 }) + z.zug("M-40,-31Q0,-42 46,-31");
    } },
  fragezeichen: { zweck: "großes Fragezeichen zum Hinstellen, Tragen und Hineinwerfen; text: ein anderes Zeichen", gruppe: "schilder", b: 76, h: 130, griff: "vorn", werte: {},
    zeichne: (z, o) => z.text(o.text ?? "?", 0, -64, 90, 150, { art: "zilla", farbe: z.GRUEN === WEISS ? INK : z.GRUEN }).replace(/<text /g, `<text stroke="${INK}" stroke-width="${z.A}" stroke-linejoin="round" `) },
  textband: { zweck: "Rechner, aus dem ein Textband rollt (lang), sich zur Schleife legt (schleife) und verbeugt (neigt)", gruppe: "geraete", b: 420, h: 300, griff: "fest", an: [40, -196], werte: { lang: 0, schleife: 0, neigt: 0 },
    zeichne(z, o) {
      const u = klemm(o.lang), v = klemm(o.schleife), n = 72, w = 30, P = [];
      /* Mittellinie: erst ein freier Bogen aus dem Schlitz, dann eine liegende Acht um die Mitte */
      const weg = t => { const a = (t - 0.2) / 0.8, frei = [30 * Math.sin(t * 7) + 170 * t * t, -120 - 190 * t + 26 * Math.sin(t * 8)], knoten = a < 0 ? [0, misch(-120, -196, t / 0.2)] : [120 * Math.sin(a * 2 * Math.PI), -196 - 60 * Math.sin(a * 4 * Math.PI)]; return [misch(frei[0], knoten[0], v), misch(frei[1], knoten[1], v)]; };
      for (let i = 0; i <= n; i++) P.push(weg(i / n * u));
      const teil = (von, bis) => { const Q = P.slice(von, bis + 1); if (Q.length < 2) return ""; const d = "M" + Q.map(p => p.map(r1).join(",")).join("L"); const stumpf = t => t.replace('stroke-linecap="round"', 'stroke-linecap="butt"'); let s = stumpf(z.zug(d, w * z.k + z.A)) + stumpf(z.zug(d, w * z.k - z.A, WEISS)); for (let i = 1; i < Q.length - 1; i += 2) { const [x, y] = Q[i], [a, b] = Q[i + 1], l = Math.hypot(a - x, b - y) || 1, tx = (a - x) / l, ty = (b - y) / l, k = 9 * zufall(i + von); s += i % 7 === 5 ? "" : z.zug(`M${r1(x - ty * 10)},${r1(y + tx * 10)}L${r1(x + ty * (10 - k))},${r1(y - tx * (10 - k))}`, 3); } return s; };
      const band = u > 0.02 ? teil(0, n) + (v > 0.9 && u > 0.98 ? z.kiste(-21, -218, 42, 44, z.GRUEN) : "") : "";
      return `<g transform="rotate(${r1(24 * Math.sin(Math.PI * klemm(o.neigt)))} 0 ${z.q(-120)})">${band}</g>` + REQUISIT.laptop.zeichne(z, { an: 1, offen: 1 });
    } },
  "buch-reist": { zweck: "dickes Buch auf Beinen mit Reisekoffer, geht nach rechts (spiegel: links)", gruppe: "papier", b: 200, h: 236, griff: "fest", faehrt: true, werte: {},
    zeichne(z, o) {
      const weg = Math.abs(o.weg || 0) / 44 * Math.PI, sw = Math.sin(weg), wort = o.text ?? "JAHRES- BERICHT";
      const glied = (d, w) => z.zug(d, w) + z.zug(d, w - 2 * z.A, WEISS), bein = (x, v) => { const q = v * sw * 18, h = weg ? Math.max(0, v * Math.cos(weg)) * 11 : 0; return glied(`M${x},-50L${x + q},${-14 - h}`, 18) + z.form(`M${x + q - 13},${-h}Q${x + q - 14},${-19 - h} ${x + q + 2},${-19 - h}Q${x + q + 24},${-16 - h} ${x + q + 24},${-h}Z`); };
      const s = bein(-30, 1) + bein(26, -1) + z.kiste(-60, -228, 130, 186) + z.zug("M52,-226V-44M61,-226V-44", 2.5) + z.kiste(-78, -236, 122, 192, z.GRUEN) + z.kiste(-78, -236, 20, 192, INK) + z.gruppe(z.text(wort, 0, 0, 90, 58, { art: "zilla" }), { x: -7, y: -196, sx: o.spiegel ? -1 : 1 }) + z.oval(-22, -138, 5, 9, INK, 0) + z.oval(14, -138, 5, 9, INK, 0) + z.zug("M-18,-112Q-3,-100 12,-112", z.A) + z.gruppe(z.zug("M-14,12V-3H14V12", z.A + 2) + z.kiste(-42, 12, 84, 60, INK) + z.zug("M-26,12V72M26,12V72", z.I, WEISS), { x: 92, y: -88, dreh: 5 * sw }) + glied("M50,-124Q92,-118 92,-94", 18) + z.ring(92, -90, 12);
      return o.spiegel ? `<g transform="scale(-1 1)">${s}</g>` : s;
    } }
});
}
