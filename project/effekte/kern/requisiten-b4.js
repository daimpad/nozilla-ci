/* Requisiten der Gruppe B4: Licht und Glas, Draußen, Schrauben, ein Wort zum Tragen. Aufbau: requisit.js, Liste: KATALOG-REQUISITEN.md */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), misch = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180, weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };
/* Schaut ein Ding nach links: spiegel: true. Schrift bleibt lesbar, sie wird danach gesetzt */
const gewendet = (z, o, svg) => o.spiegel ? z.gruppe(svg, { sx: -1 }) : svg;

Object.assign(REQUISIT, {
  taschenlampe: { zweck: "Taschenlampe, leuchtet nach rechts (spiegel: nach links); text steht im Lichtkegel", gruppe: "geraete", b: 164, h: 46, griff: "stiel", an: [-52, -22], werte: { an: 0, weit: 260 },
    zeichne(z, o) {
      const u = klemm(o.an), l = o.weit * weich(u), s = o.spiegel ? -1 : 1;
      const kegel = u > 0.02 ? z.eck([[64, -42], [64 + l, -42 - l * 0.34], [64 + l, -2 + l * 0.34], [64, -2]], z.GRUEN, z.I) : "";
      return gewendet(z, o, kegel + z.kiste(-98, -36, 120, 28, INK) + z.zug("M-86,-30V-14M-78,-30V-14", z.I, WEISS) + z.eck([[22, -36], [42, -44], [64, -44], [64, 0], [42, 0], [22, -8]]) + z.zug("M42,-44V0") + z.kiste(-14, -44, 22, 8)) +
        (u > 0.9 ? z.text(o.text, s * (64 + l * 0.6), -22, l * 0.66, 40 + l * 0.2) : "");
    } },
  trichter: { zweck: "großer Trichter im Gestell, nimmt oben auf, unten kommt es heraus; frei: true ohne Gestell", gruppe: "behaelter", b: 280, h: 300, griff: "vorn", in: [-196, 210], auf: [-300], werte: {},
    zeichne: (z, o) => [z.eck([[-134, -300], [134, -300], [116, -318], [-116, -318]], INK), (o.frei ? "" : z.kiste(-128, -188, 12, 188, INK) + z.kiste(116, -188, 12, 188, INK)) + z.eck([[-140, -300], [140, -300], [140, -278], [36, -150], [36, -84], [-36, -84], [-36, -150], [-140, -278]]) + z.zug("M-140,-278H140M-36,-150H36") + (o.frei ? "" : z.kiste(-134, -194, 268, 14, INK)) + z.text(o.text, 0, -238, 168, 50)] },
  huerde: { zweck: "Hürde auf der Laufbahn, von vorn, mit Wort", gruppe: "draussen", b: 260, h: 200, griff: "vorn", werte: {},
    zeichne: (z, o) => z.kiste(-110, -140, 13, 134) + z.kiste(97, -140, 13, 134) + z.kiste(-128, -13, 50, 13, INK) + z.kiste(78, -13, 50, 13, INK) + z.kiste(-130, -200, 260, 66, o.gruen ? GRUEN : WEISS) + z.kiste(-130, -200, 20, 66, INK) + z.kiste(110, -200, 20, 66, INK) + z.text(o.text, 0, -167, 200, 46) },
  stein: { zweck: "großer Stein mit Wort; klein mit groesse 0.4", gruppe: "draussen", b: 224, h: 132, griff: "vorn", auf: [-124], werte: {},
    zeichne: (z, o) => z.eck([[-108, -40], [-88, -102], [-34, -132], [46, -126], [92, -92], [112, -34], [100, 0], [-98, 0]]) + z.zug("M-88,-102L-42,-88L40,-94L92,-92M-34,-132L-42,-88M40,-94L46,-126") + (o.text ? z.text(o.text, 4, -42, 166, 56) : z.zug("M-60,-40l22,-8M34,-28l26,-10M-6,-58l12,-3")) },
  marktstand: { zweck: "Marktstand mit gestreiftem Dach und Kisten; waren: Wörter an den Kisten, fisch: true statt Äpfel, text am Tresen", gruppe: "draussen", b: 500, h: 420, griff: "fest", auf: [-150, -200, 200], werte: { voll: 1 },
    zeichne(z, o) {
      const w = o.waren || ["", "", ""], n = w.length, br = 420 / n, m = klemm(o.voll), st = 10; let dach = "", kisten = "";
      for (let i = 0; i < st; i++) { const f = i % 2 ? INK : WEISS, u = v => -200 + v * 400 / st, q = v => -250 + v * 500 / st; dach += z.eck([[u(i), -420], [u(i + 1), -420], [q(i + 1), -340], [q(i), -340]], f) + z.eck([[q(i), -340], [q(i + 1), -340], [q(i + 0.5), -312]], f); }
      const stueck = i => o.fisch ? z.form("M-24,0Q-4,-20 18,-4L32,-16V14L18,4Q-4,18 -24,0Z") + z.ring(-12, -3, 2.5, INK, 0) : z.ring(0, 0, 17) + z.zug("M0,-13Q2,-22 9,-25");
      for (let i = 0; i < n; i++) {
        const x = -210 + br * (i + 0.5), b = Math.min(br - 18, 190), z_ = Math.max(2, Math.floor((b - 16) / 36)); let l = "";
        for (let r = 1; r >= 0; r--) for (let j = 0; j < z_ - r; j++) if ((j + (1 - r) * 0 + r * z_) < m * (2 * z_ - 1) - 0.01) l += z.gruppe(stueck(j), { x: x - (z_ - r - 1) * 18 + j * 36, y: -204 - r * 24, dreh: o.fisch ? -30 + 22 * (j % 3) : 14 * (j % 3) - 10 });
        kisten += z.kiste(x - b / 2 + 6, -212, b - 12, 30, INK) + l + z.kiste(x - b / 2, -204, b, 54) + (w[i] ? z.text(w[i], x, -177, b - 14, 40) : z.zug(`M${x - b / 2 + 10},-186H${x + b / 2 - 10}M${x - b / 2 + 10},-168H${x + b / 2 - 10}`));
      }
      return z.kiste(-222, -340, 13, 200, INK) + z.kiste(209, -340, 13, 200, INK) + kisten + z.kiste(-226, -134, 452, 134) + z.zug("M-113,-134V0M0,-134V0M113,-134V0") + z.kiste(-240, -150, 480, 18, INK) + (o.text ? z.kiste(-120, -106, 240, 66) + z.text(o.text, 0, -73, 222, 50) : "") + dach;
    } },
  liegestuhl: { zweck: "Liegestuhl von der Seite, Lehne links (spiegel: rechts)", gruppe: "moebel", b: 250, h: 180, griff: "arm", auf: [-58, -30, 60], sitz: [14, -56], liege: { sitz: [6, -42], winkel: -46, fuss: [122, -96] }, werte: {},
    zeichne(z, o) {
      const holz = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l * 6, -(b[0] - a[0]) / l * 6]; return z.eck([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]); };
      return gewendet(z, o, holz([112, -84], [-86, -4]) + holz([-116, -176], [92, -4]) + z.form("M-124,-170Q-70,-58 6,-46T118,-88L116,-76Q60,-34 2,-34T-132,-160Z", INK) + z.ring(-4, -41, 0.1, INK, 0));
    } },
  schraube: { zweck: "lose Schraube; dreht sich (dreh, Umdrehungen) und verschwindet im Boden (tief 0 bis 1)", gruppe: "geraete", b: 60, h: 140, griff: "stiel", an: [0, -72], werte: { tief: 0, dreh: 0 }, hoch: o => 140 - 114 * klemm(o.tief),
    zeichne(z, o) {
      const t = 114 * klemm(o.tief), w = o.dreh * Math.PI, x = 22 * Math.cos(w), yk = v => Math.min(v + t, 0); let d = "";
      const spitz = -26 + t; /* ab hier wird der Schaft schmal */
      const p = spitz >= 0 ? [[-15, -116 + t], [15, -116 + t], [15, 0], [-15, 0]] : [[-15, -116 + t], [15, -116 + t], [15, spitz], [15 * klemm(t / 26), 0], [-15 * klemm(t / 26), 0], [-15, spitz]];
      const v = ((o.dreh * 16) % 16 + 16) % 16; for (let y = -112 + v; y < -22; y += 16) if (y + t < -3) d += `M-19,${yk(y + 5)}L19,${yk(y - 5)}`;
      return z.eck(p) + z.zug(d, z.I + 1) + z.eck([[-30, -128 + t], [-22, -140 + t], [22, -140 + t], [30, -128 + t], [18, -114 + t], [-18, -114 + t]], INK) + (Math.abs(x) > 4 ? z.kiste(-Math.abs(x) * 0.2 + x * 0.45 - 3, -140 + t, 6 + Math.abs(x) * 0.4, 10, WEISS, 0) : z.kiste(-4, -140 + t, 8, 12, WEISS, 0));
    } },
  glasscheibe: { zweck: "Glasscheibe auf zwei Füßen, man sieht hindurch (vorn: true davorstellen); trueb: beschlagen, dahinter bleiben Umrisse, frei: ein Streifen wird freigewischt", gruppe: "moebel", b: 460, h: 440, griff: "fest", an: [0, -230], werte: { trueb: 0, frei: 0 },
    zeichne(z, o) {
      const t = klemm(o.trueb), x1 = -214 + 420 * klemm(o.frei), wisch = o.frei > 0.02, ob = x => -326 + 9 * Math.sin(x / 34), un = x => -206 + 8 * Math.sin(x / 27 + 1), rund = x => 60 * (1 - Math.sqrt(klemm(1 - (klemm(x - x1 + 50, 0, 50) / 50) ** 2)));
      let s = ""; const streif = (x, a, b) => `M${r1(x)},${a}V${r1(b)}`;
      if (t > 0.02) for (let i = 0; i < 49; i++) { const x = -216 + i * 9; s += wisch && x > -218 && x < x1 ? streif(x, -430, ob(x) + rund(x)) + streif(x, r1(un(x) - rund(x)), -24) : streif(x, -430, -24); }
      let rand = ""; if (wisch && t > 0.3) { const l = []; for (let x = -222; x < x1; x += 12) l.push([x, ob(x) + rund(x)]); l.push([x1, -266]); for (let x = x1 - 1; x > -222; x -= 12) l.push([x, un(x) - rund(x)]); rand = z.zug("M" + l.map(q => q.map(r1).join(",")).join("L"), z.I); }
      return (s ? z.zug(s, r1(9 * z.k * 0.74 * t), WEISS) : "") + rand + (t < 0.5 ? z.zug("M-190,-300L-90,-400M-190,-262L-60,-392M90,-60L190,-160") : "") + z.zug("M-226,-436H226V-18H-226Z", z.A) + z.kiste(-200, -18, 60, 18, INK) + z.kiste(140, -18, 60, 18, INK) + (o.text ? z.kiste(-105, -130, 210, 70) + z.text(o.text, 0, -95, 192, 54) : "");
    } },
  /* hoch ist nur das Brett: Daran fassen Figur und Hand an, die Buchstaben bleiben frei */
  wort: { zweck: "ein Wort oder eine Zahl aus festen Buchstaben auf einem Brett, zum Tragen; dehnt zieht es in die Breite (aus der Nähe meint y das Brett)", gruppe: "schilder", b: 200, h: 112, griff: "vorn", duenn: true, werte: { dehnt: 1 }, hoch: () => 16, breit: o => Math.max(50, requisitStift.lang(String(o.text ?? "?"), "zilla") * 116 * o.dehnt + 26),
    zeichne(z, o) {
      const b = requisitStift.lang(String(o.text ?? "?"), "zilla") * 116, zieh = (dx, dy, f) => z.text(o.text ?? "?", dx, -58 + dy, b + 1, 105, { art: "zilla", farbe: f }).replace(/<text /g, `<text stroke="${INK}" stroke-width="${z.A}" stroke-linejoin="round" `);
      let s = ""; for (const i of [8, 6, 4, 2]) s += zieh(i, i * 0.6, INK); s += zieh(0, 0, z.GRUEN); const B = b * o.dehnt; return (o.dehnt === 1 ? s : z.gruppe(s, { x: 0, y: 0, sx: o.dehnt })) + z.kiste(-B / 2 - 13, -16, B + 26, 16);
    } }
});
}
