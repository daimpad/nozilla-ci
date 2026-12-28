/* Requisiten für Gemeinwohl, Daten und Vorhaben: Glas, Tütchen, Urkunde, Wegweiser, Plan, Puzzle, Papier auf Beinen. Aufbau: requisit.js, Liste: KATALOG-REQUISITEN.md */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), misch = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180, weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };

/* Rand eines Puzzleteils von a nach b mit einer Nase: v 1 nach links der Laufrichtung, -1 nach rechts, 0 gerade */
const nase = ([ax, ay], [bx, by], v) => {
  if (!v) return `L${r1(bx)},${r1(by)}`;
  const dx = bx - ax, dy = by - ay, p = (t, h) => `${r1(ax + dx * t + dy * h * v)},${r1(ay + dy * t - dx * h * v)}`;
  return `L${p(0.38, 0)}C${p(0.44, 0.06)} ${p(0.3, 0.1)} ${p(0.32, 0.18)}C${p(0.34, 0.29)} ${p(0.66, 0.29)} ${p(0.68, 0.18)}C${p(0.7, 0.1)} ${p(0.56, 0.06)} ${p(0.62, 0)}L${p(1, 0)}`;
};
/* Teil i eines Puzzles aus sp × ze Teilen der Größe b × h, linke obere Ecke bei (x0, y0) */
const teil = (i, sp, ze, b, h, x0, y0) => {
  const s = i % sp, z = Math.floor(i / sp), v = (n, m) => (zufall(n * 7 + m * 13 + 3) > 0.5 ? 1 : -1), x = x0 + s * b, y = y0 + z * h, E = [[x, y], [x + b, y], [x + b, y + h], [x, y + h]];
  return `M${r1(x)},${r1(y)}` + nase(E[0], E[1], z ? v(s, z * 2) : 0) + nase(E[1], E[2], s < sp - 1 ? v(s + 1, z * 2 + 1) : 0) + nase(E[2], E[3], z < ze - 1 ? -v(s, z * 2 + 2) : 0) + nase(E[3], E[0], s ? -v(s, z * 2 + 1) : 0) + "Z";
};
const PUZZLE = o => { const gross = o.teile === "gross", sp = gross ? 3 : 6, ze = gross ? 2 : 4; return { sp, ze, b: 420 / sp, h: 300 / ze, luecke: o.luecke ?? (gross ? 4 : 14) }; };
const AKTE = "M-160,-46V-236H-70L-46,-262H40L64,-236H160V-46Z";

/* Stadtplan: Häuserblöcke, Fluss, Park. Der Bezirk am Rand liegt für sich */
const BLOECKE = [[[-206, -286], [-150, -286], [-150, -238], [-206, -230]], [[-138, -286], [-84, -286], [-84, -248], [-138, -240]], [[-206, -218], [-150, -226], [-150, -168], [-206, -168]], [[-138, -228], [-84, -236], [-84, -168], [-138, -168]], [[-206, -156], [-150, -156], [-150, -104], [-206, -112]],
  [[-138, -156], [-84, -156], [-84, -96], [-138, -102]], [[-206, -98], [-150, -90], [-150, -14], [-206, -14]], [[-138, -88], [-100, -84], [-112, -14], [-138, -14]], [[-6, -250], [44, -258], [44, -204], [-6, -204]], [[-6, -192], [44, -192], [44, -140], [-16, -140]], [[56, -260], [110, -268], [110, -204], [56, -204]],
  [[-22, -128], [44, -128], [44, -78], [-34, -78]], [[56, -192], [110, -192], [110, -128], [56, -128]], [[-38, -66], [44, -66], [44, -14], [-46, -14]], [[56, -66], [110, -66], [110, -14], [56, -14]]];

/* Papier auf Beinen: Arme und Beine wie an den lebendigen Dingen der Pakete 8 und 65, weiß mit Umriss, runde Hände, Schuhe */
const glied = (z, d, w = 17) => z.zug(d, z.q(w)) + z.zug(d, Math.max(z.q(w) - 2 * z.A, 1), WEISS);
const hand = (z, x, y, r = 11) => z.ring(x, y, r);
/* Zwei Beine von der Hüfte (x, hy) bis zum Boden. weg: zurückgelegter Weg; der Fuß am Boden bleibt dabei stehen */
const beine = (z, xs, hy, weg = 0, breit = 0) => {
  const L = 44, dir = weg < 0 ? -1 : 1, g = Math.abs(weg), an = weich(g / 24);
  return [1, 0].map(i => {
    const p = ((g / (2 * L) + i * 0.5 + 0.25) % 1 + 1) % 1, dx = p < 0.5 ? L / 2 - p * 2 * L : -L / 2 + L * weich((p - 0.5) * 2), hub = p < 0.5 ? 0 : 20 * Math.sin(Math.PI * (p - 0.5) * 2);
    const x = xs[i], s = i ? 1 : -1, fx = x + misch(s * breit, dx * dir, an), fy = -hub * an, seite = misch(s, dir, an > 0.5 ? 1 : 0);
    return glied(z, `M${x},${hy}Q${r1((x + fx) / 2 + 9 * dir * an)},${r1((hy + fy) / 2)} ${r1(fx)},${r1(fy - 9)}`) + z.gruppe(z.form("M-9,0V-9Q-8,-17 2,-17Q18,-16 21,-6V0Z"), { x: fx, y: fy, sx: seite < 0 ? -1 : 1 });
  }).join("");
};
/* Zwei Augen und ein Mund; f lässt sie ab und zu blinzeln */
const gesicht = (z, x, y, miene = "ruhig", f = 0, farbe = INK, g = 1) => {
  const zu = f % 96 > 91, a = 15 * g, auge = miene === "froh" ? s => z.zug(`M${x + s * a - 6 * g},${y + 2}Q${x + s * a},${y - 7 * g} ${x + s * a + 6 * g},${y + 2}`, z.A, farbe) : miene === "muehe" ? s => z.zug(`M${x + s * (a + 5 * g)},${y - 5 * g}L${x + s * (a - 5 * g)},${y}L${x + s * (a + 5 * g)},${y + 5 * g}`, z.A, farbe) : zu || miene === "muede" ? s => z.zug(`M${x + s * a - 6 * g},${y}h${12 * g}`, z.A, farbe) : s => z.ring(x + s * a, y, (miene === "schreck" ? 5.5 : 3.6) * g, farbe, 0);
  const mund = { ruhig: `M${x - 7 * g},${y + 15 * g}h${14 * g}`, froh: `M${x - 10 * g},${y + 11 * g}Q${x},${y + 24 * g} ${x + 10 * g},${y + 11 * g}`, muehe: `M${x - 11 * g},${y + 17 * g}q${5.5 * g},${-7 * g} ${11 * g},0t${11 * g},0`, muede: `M${x - 8 * g},${y + 18 * g}Q${x},${y + 11 * g} ${x + 8 * g},${y + 18 * g}`, skeptisch: `M${x - 8 * g},${y + 17 * g}L${x + 9 * g},${y + 12 * g}` }[miene];
  return auge(-1) + auge(1) + (miene === "skeptisch" ? z.zug(`M${x - a - 8 * g},${y - 9 * g}h${14 * g}M${x + a - 6 * g},${y - 16 * g}l${14 * g},${4 * g}`, z.A, farbe) : "") + (miene === "schreck" ? z.oval(x, y + 17 * g, 5 * g, 7 * g, farbe, 0) : z.zug(mund, z.A, farbe));
};
/* Bogen eines Kreises als Punkte, von Grad a bis b */
const rund = (x, y, r, a, b, n = 0) => { n ||= Math.max(2, Math.ceil(Math.abs(b - a) / 6)); let d = ""; for (let i = 0; i <= n; i++) { const w = (a + (b - a) * i / n) * RAD; d += `L${r1(x + r * Math.cos(w))},${r1(y + r * Math.sin(w))}`; } return d; };
/* Ein Stück einer Pizza (oder eines Kuchens) von oben, Spitze bei (0, 0), von Grad a bis b */
const stueck = (z, r, a, b, { oliven = 0, belag = "pizza", gruen = false, nackt = false, w } = {}) => {
  const m = (a + b) / 2 * RAD, ganz = b - a > 359, innen = r * (belag === "kuchen" ? 0.9 : 0.84), P = (q, v) => [q * r * Math.cos(m + v), q * r * Math.sin(m + v)];
  let s = z.form(ganz ? "M" + rund(0, 0, r, 0, 360).slice(1) + "Z" : "M0,0" + rund(0, 0, r, a, b) + "Z", gruen ? GRUEN : WEISS, w ?? z.A) + z.zug("M" + rund(0, 0, innen, a + (ganz ? 0 : 2), b - (ganz ? 0 : 2)).slice(1) + (ganz ? "Z" : ""), z.I);
  if (r < 34) return s + (oliven ? z.ring(...P(0.56, 0), Math.max(r * 0.13, 2.6), INK, 0) : "");
  if (nackt) return s;
  const n = Math.max(1, Math.round((b - a) / 45)); if (ganz) for (let i = 0; i < 4; i++) { const [x, y] = P(0.34, i * 1.57 + 0.5); s += belag === "kuchen" ? z.ring(x, y, r * 0.07, INK, 0) : z.ring(x, y, r * 0.085, INK, 0) + z.ring(x, y, r * 0.03, WEISS, 0); }
  for (let i = 0; i < n; i++) { const v = (-(b - a) / 2 + (b - a) * (i + 0.5) / n) * RAD, [x, y] = P(0.42 + 0.22 * ((i * 3) % 2), v + 0.1), [x2, y2] = P(0.7, v - 0.14 - (n > 1 ? 0 : 0.1)); s += belag === "kuchen" ? z.ring(x2, y2, r * 0.07, INK, 0) + z.zug(`M${r1(x2)},${r1(y2)}q4,-9 11,-10`, z.I) : z.eck([[x2 - r * 0.07, y2 - r * 0.04], [x2 + r * 0.05, y2 - r * 0.07], [x2 + r * 0.07, y2 + r * 0.05], [x2 - r * 0.05, y2 + r * 0.06]], INK, 0) + (oliven ? z.ring(x, y, r * 0.085, INK, 0) + z.ring(x, y, r * 0.03, WEISS, 0) : ""); }
  return s;
};

Object.assign(REQUISIT, {
  /* ---- von mehreren Gruppen gebraucht ----------------------------------- */
  glas: { zweck: "Schraubglas mit Etikett; der Deckel geht ab, Zettel fallen hinein (voll)", gruppe: "behaelter", b: 124, h: 160, griff: "vorn", in: [-10, 96], schrift: [0, -38, 84, 34], werte: { deckel: 0, voll: 0 },
    zeichne(z, o) {
      const u = weich(klemm(o.deckel)), n = Math.round(klemm(o.voll) * 9); let s = "";
      for (let i = 0; i < n; i++) s += z.gruppe(z.eck([[-20, -13], [14, -13], [20, -7], [20, 13], [-20, 13]], WEISS, z.I) + z.zug("M-11,-3H9M-11,5H4", z.I), { x: -28 + (i % 3) * 28 + (zufall(i + 2) - 0.5) * 8, y: -24 - Math.floor(i / 3) * 27, dreh: (zufall(i + 9) - 0.5) * 44 });
      const form = "M-46,-138H46V-126L58,-112V-6L52,0H-52L-58,-6V-112L-46,-126Z";
      return [z.form(form) + s, z.zug(form.replace("Z", "Z")) + z.zug(form, z.A) + z.zug("M44,-104V-72M44,-62V-56", z.A) + z.kiste(-50, -60, 100, 44) + z.text(o.text, 0, -38, 90, 34) +
        z.gruppe(z.kiste(-52, -22, 104, 24, INK) + z.zug("M-34,-15V-5M-17,-15V-5M0,-15V-5M17,-15V-5M34,-15V-5", z.I, WEISS), { x: 46 * u, y: -136 - 44 * u, dreh: 24 * u })];
    } },
  tuetchen: { zweck: "Samentütchen mit Aufschrift; schilder: bis drei Aufkleber, einer nach dem anderen (kleben)", gruppe: "papier", b: 100, h: 134, griff: "vorn", duenn: true, an: [0, -120], schrift: [0, -34, 84, 48], werte: { kleben: 3 },
    zeichne(z, o) {
      const t = o.schilder || [], n = Math.min(t.length, Math.round(o.kleben)), oben = n > 1;
      const keim = z.zug("M0,20V-6", z.A) + z.form("M0,-4C-8,-22 -26,-24 -32,-18C-28,-4 -12,2 0,-4Z", z.GRUEN) + z.form("M0,-4C6,-26 24,-30 32,-24C30,-8 14,2 0,-4Z", z.GRUEN) + z.zug("M-26,20H26", z.A);
      let s = z.eck([[-46, -112], [46, -112], [50, 0], [-50, 0]]) + z.eck([[-50, -134], [50, -134], [50, -112], [-50, -112]], INK) + z.zug("M-38,-123h8M-20,-123h8M-2,-123h8M16,-123h8M34,-123h8", z.I, WEISS);
      if (o.hinten) return s + z.text(o.rueck, 0, -56, 84, 80);
      s += z.gruppe(keim, { x: 0, y: oben ? -92 : -84, sx: oben ? 0.62 : 1, sy: oben ? 0.62 : 1 });
      const h = n > 2 ? 23 : n > 1 ? 30 : 48; if (!t.length && o.text) s += z.kiste(-44, -56, 88, 48, WEISS, z.I) + z.text(o.text, 0, -32, 78, 38);
      for (let i = 0; i < n; i++) s += z.gruppe(z.kiste(-45, -h / 2, 90, h, WEISS, z.I) + z.text(t[i], 0, 0, 82, h - 3), { x: (i % 2 ? 1.5 : -1.5), y: -5 - h / 2 - (n - 1 - i) * (h + 1), dreh: [-1.6, 1.4, -1][i] });
      return s;
    } },
  urkunde: { zweck: "Urkunde mit Siegel, rollt sich nach unten auf", gruppe: "papier", b: 230, h: 260, griff: "hoch", an: [0, -250], duenn: true, werte: { offen: 1 }, hoch: o => misch(44, 260, klemm(o.offen)),
    zeichne(z, o) {
      const u = weich(klemm(o.offen)), H_ = misch(44, 260, klemm(o.offen)), y0 = -H_, yr = y0 + misch(16, 244, klemm(o.offen)), da = (y, svg) => (y0 + y < yr - 4 ? svg : "");
      const rolle = (y, r, b) => z.kiste(-b / 2, y - r, b, 2 * r) + z.oval(b / 2, y, r * 0.45, r) + z.oval(b / 2, y, r * 0.16, r * 0.42, INK, 0) + z.oval(-b / 2, y, r * 0.45, r);
      let s = z.kiste(-104, y0 + 12, 208, Math.max(yr - y0 - 12, 2));
      if (yr - y0 > 70) s += z.zug(`M-90,${y0 + 28}V${yr - 14}M90,${y0 + 28}V${yr - 14}M-90,${y0 + 28}H90`, z.I);
      s += da(52, z.zug(`M-34,${y0 + 46}H34`, z.A)) + da(98, z.text(o.text, 0, y0 + 80, 166, 40, { art: "zilla" })) + da(126, z.zug(`M-66,${y0 + 118}H66`, z.I)) + da(142, z.zug(`M-50,${y0 + 134}H50`, z.I));
      const stern = []; for (let i = 0; i < 24; i++) { const r = i % 2 ? 24 : 30, w = i * 15 * RAD; stern.push([r * Math.cos(w), r * Math.sin(w)]); }
      s += da(224, z.gruppe(z.eck([[-18, 10], [-2, 16], [-10, 52], [-20, 42], [-32, 46]], WEISS, z.I) + z.eck([[18, 10], [2, 16], [10, 52], [20, 42], [32, 46]], WEISS, z.I) + z.eck(stern, o.gruen ? GRUEN : INK) + z.haken(0, 0, 11, z.A + 1, o.gruen ? INK : WEISS), { x: 0, y: y0 + 178 }));
      return s + rolle(y0 + 12, 12, 220) + rolle(yr, misch(20, 14, u), 220);
    } },
  sanduhr: { zweck: "Sanduhr, der Sand rinnt nach unten (rest 1 bis 0)", gruppe: "geraete", b: 96, h: 156, griff: "stiel", an: [0, -78], werte: { rest: 1 },
    zeichne(z, o) {
      const r = klemm(o.rest), farbe = o.gruen ? GRUEN : INK, ho = 52 * Math.sqrt(r), hu = 50 * Math.sqrt(1 - r), bo = 4 + ho * 0.56, bu = Math.min(16 + hu * 0.5, 34);
      let s = z.zug("M-40,-142V-14M40,-142V-14", z.A + 2) + z.eck([[-34, -142], [34, -142], [4, -78], [34, -14], [-34, -14], [-4, -78]]);
      if (ho > 1) s += z.eck([[-bo, -78 - ho - 4], [bo, -78 - ho - 4], [3, -80], [-3, -80]], farbe, o.gruen ? z.I : 0);
      if (hu > 1) s += z.eck([[-bu, -17], [bu, -17], [Math.max(bu - hu * 0.55 - 4, 3), -17 - hu], [-Math.max(bu - hu * 0.55 - 4, 3), -17 - hu]], farbe, o.gruen ? z.I : 0);
      if (r > 0.01 && r < 0.99) s += z.zug(`M0,-78V${-17 - hu}`, z.I);
      return s + z.kiste(-48, -156, 96, 14, INK) + z.kiste(-48, -14, 96, 14, INK);
    } },
  wegweiser: { zweck: "Wegweiser; arme: ein bis fünf Wörter (\"\" bleibt leer), richtung: Grad je Arm (0 rechts, 180 links). dreh dreht alle in Umläufen, fest nennt einen Arm, der nur dreh_fest folgt; da: so viele Arme sind schon da", gruppe: "draussen", b: 340, h: 440, griff: "fest", werte: { dreh: 0, dreh_fest: 0, da: 5 },
    zeichne(z, o) {
      const t = o.arme || [o.text ?? ""], n = t.length, ri = o.richtung || [0, 180, -20, 200, -15], ab = n > 3 ? 60 : 72, hinten = [], vorn = [];
      for (let i = 0; i < n; i++) {
        const da = weich(klemm(o.da - i)); if (da < 0.03) continue;
        const w = ((ri[i] ?? 0) + 360 * (i === o.fest ? o.dreh_fest : o.dreh)) * RAD, c = Math.cos(w) * da, v = c < 0 ? -1 : 1, x = q => q * c + v * 5 * Math.sign(q || 1), y = -418 + i * ab;
        const svg = z.eck([[x(-30), y], [x(126), y], [x(160), y + 25], [x(126), y + 50], [x(-30), y + 50]], i === o.fest && o.gruen ? GRUEN : WEISS) + (Math.abs(c) > 0.3 ? z.gruppe(t[i] ? z.text(t[i], 0, 0, Math.sin(w) > 0.02 ? 108 : 142, 36) : z.zug("M-56,0H56", z.A), { x: (Math.sin(w) > 0.02 ? 72 : 52) * c, y: y + 25, sx: Math.abs(c) }) : "");
        (Math.sin(w) > 0.02 ? hinten : vorn).push(svg);
      }
      return hinten.join("") + z.kiste(-11, -440, 22, 440) + z.eck([[-15, -440], [0, -456], [15, -440]], INK) + z.eck([[-34, 0], [-24, -16], [24, -16], [34, 0]], INK) + vorn.join("");
    } },
  stadtplan: { zweck: "Stadtplan, faltet sich auf; in einem Bezirk wächst ein Balken mit Wort (balken, bezirk: mitte oder rand); leer: ohne Häuserblöcke", gruppe: "bild", b: 440, h: 300, griff: "vorn", duenn: true, werte: { offen: 1, balken: 0 }, breit: o => misch(112, 440, klemm(o.offen)),
    zeichne(z, o) {
      const u = klemm(o.offen), B = misch(112, 440, u), n = 4, p = B / n, t0 = 26 * Math.sin(Math.PI * Math.min(u, 0.999)) * (u < 0.999 ? 1 : 0), rand = o.bezirk === "rand", [bx, by] = rand ? [174, -196] : [6, -92];
      let s = z.kiste(-220, -300, 440, 300, WEISS, 0);
      if (o.hinten) return z.kiste(-B / 2, -300, B, 300) + z.text(o.rueck, 0, -150, 300, 90);
      s += z.form("M-70,-300C-50,-240 -84,-190 -62,-140S-96,-60 -84,0H-54C-66,-60 -34,-90 -34,-140S-50,-240 -28,-300Z", z.RASTER, z.I);
      if (!o.leer) s += BLOECKE.map(q => z.eck(q, WEISS, z.I)).join("");
      s += z.zug("M-220,-162H-84M-28,-134H126V-300M-144,-300V0M50,-300V0M126,-134V0", z.A);
      if (!o.leer) s += z.zug("M126,-196C140,-196 142,-196 146,-196", z.I) + z.form("M56,-118H110V-78H56Z", z.RASTER, z.I) + z.ring(72, -100, 7, WEISS, z.I) + z.ring(92, -94, 8, WEISS, z.I);
      s += z.eck([[146, -246], [178, -262], [206, -236], [204, -170], [172, -158], [146, -178]], WEISS, rand ? z.A + 2 : z.I) + (o.leer ? "" : z.zug("M146,-212H206M176,-260V-160", z.I));
      if (!rand && o.balken > 0.01) s += z.eck([[-50, -140], [50, -140], [50, -66], [-58, -66]], WEISS, z.A + 2);
      if (o.balken > 0.01) { const h = 104 * weich(o.balken); s += z.kiste(bx - 22, by - h, 44, h, o.gruen ? GRUEN : INK) + (o.balken > 0.85 && o.text ? z.kiste(bx - 62 - (rand ? 24 : 0), by - h - 44, 124, 36) + z.text(o.text, bx - (rand ? 24 : 0), by - h - 26, 114, 28) : ""); }
      if (u > 0.999) return s + z.zug("M-110,-300V0M0,-300V0M110,-300V0", 1.5) + z.zug("M-220,-300H220V0H-220Z", z.A);
      /* gefaltet: die Bahnen stehen abwechselnd vor und zurück, erst die offenen zeigen den Plan */
      let f = ""; for (let i = 0; i < n; i++) { const x = -B / 2 + i * p, l = i % 2 ? t0 : 0, r = i % 2 ? 0 : t0; f += z.eck([[x, -300 + l], [x + p, -300 + r], [x + p, r * 0.6], [x, l * 0.6]], i % 2 ? z.RASTER : WEISS); if (u > 0.3) f += z.zug(`M${x + p * 0.2},${-230 + t0 / 2}L${x + p * 0.8},${-210 + t0 / 2}M${x + p * 0.2},${-90 + t0 / 2}L${x + p * 0.8},${-110 + t0 / 2}M${x + p * 0.5},${-280 + t0 / 2}V${-20 + t0 / 2}`, z.I); }
      return f + (u < 0.05 && o.titel ? z.kiste(-50, -250, 100, 50) + z.text(o.titel, 0, -225, 90, 40) : "");
    } },
  puzzle: { zweck: "Puzzle einer Akte mit einer Lücke; teile: klein (24) oder gross (6), luecke: Nummer des Teils ab 0, voll: Anteil der gelegten Teile, text: steht im Teil der Lücke, wenn es da ist (gefuellt)", gruppe: "bild", b: 420, h: 300, griff: "fest", werte: { voll: 1, gefuellt: 0 },
    zeichne(z, o) {
      const P = PUZZLE(o), n = P.sp * P.ze, zahl = Math.round(klemm(o.voll) * n), form = i => teil(i, P.sp, P.ze, P.b, P.h, -210, -300); let s = "", weg = "";
      for (let i = 0; i < n; i++) { if (i === P.luecke) continue; if (i < zahl) s += z.form(form(i), WEISS, z.I); else weg += z.form(form(i), PAPIER, z.I); }
      if (zahl) s += z.zug(AKTE, z.A + 3) + z.kiste(-104, -190, 208, 50, "none", z.A) + z.zug("M-84,-165H84M-120,-112H120M-120,-86H60", z.A);
      return z.kiste(-210, -300, 420, 300, WEISS, 0) + s + weg + z.form(form(P.luecke), o.gefuellt > 0.5 ? z.GRUEN : INK, z.A) + (o.gefuellt > 0.5 ? z.text(o.text, -210 + (P.luecke % P.sp + 0.5) * P.b, -300 + (Math.floor(P.luecke / P.sp) + 0.5) * P.h, P.b * 0.8, P.h * 0.5) : "") + z.zug("M-210,-300H210V0H-210Z", z.A);
    } },
  puzzleteil: { zweck: "ein Teil, das in die Lücke von puzzle passt (gleiche Angaben teile und luecke)", gruppe: "bild", b: 72, h: 76, griff: "vorn", duenn: true, werte: {}, breit: o => PUZZLE(o).b, hoch: o => PUZZLE(o).h,
    zeichne(z, o) { const P = PUZZLE(o), i = P.luecke; return z.form(teil(i, P.sp, P.ze, P.b, P.h, -P.b / 2 - (i % P.sp) * P.b, -P.h - Math.floor(i / P.sp) * P.h), z.GRUEN) + z.text(o.hinten ? o.rueck : o.text, 0, -P.h / 2, P.b * 0.8, P.h * 0.5); } }
,

  /* ---- Papier, das lebt -------------------------------------------------- */
  formular: { zweck: "Formular auf Beinen: voll (viele Felder), muede (schleppt sich, schnauft), zu (klappt sich zu), falt (faltet sich zu einem Päckchen); miene", gruppe: "papier", b: 170, h: 250, griff: "fest", faehrt: true, werte: { voll: 1, muede: 0, zu: 0, falt: 0 }, hoch: o => misch(250, 62, klemm(o.falt)),
    zeichne(z, o) {
      const f = o.f || 0, m = klemm(o.muede), zu = weich(klemm(o.zu)), fa = klemm(o.falt), v = klemm(o.voll), B = misch(116, 170, v), weg = o.weg || 0;
      if (fa > 0.02) {
        /* erst die obere Hälfte nach vorn, dann noch einmal, die Beine ziehen sich ein */
        const u1 = weich(fa * 2), u2 = weich(fa * 2 - 1), bein = 52 * (1 - u2), h = 90 - 44 * u2, y = -bein; let s = u2 < 0.95 ? beine(z, [-B * 0.24, B * 0.24], y - 6, 0, 4) : "";
        s += z.kiste(-B / 2, y - h, B, h) + (u2 > 0 ? z.zug(`M${-B / 2},${y - h + 10}H${B / 2}M${-B / 2},${y - 9}H${B / 2}`, z.I) : "");
        const o1 = Math.cos(Math.PI * u1) * h; s += o1 > 0 ? z.kiste(-B / 2, y - h - o1, B, Math.max(o1, 1)) : z.kiste(-B / 2, y - h, B, Math.max(-o1, 1));
        return s + (u1 >= 1 ? gesicht(z, 0, y - h * 0.62, "froh", 0, INK, 0.9) : "");
      }
      const schnauf = m * (0.5 + 0.5 * Math.sin(f / 7)), ho = 196 - 16 * m + 7 * schnauf, y0 = -54, neig = 9 * m * (weg < 0 ? -1 : 1), ba = 10 * v + 8 * schnauf;
      const miene = o.miene || (m > 0.4 ? "muehe" : zu > 0.5 ? "skeptisch" : "ruhig"), arm = s => { const x = s * (B / 2 + ba * 0.5), y = -ho * 0.62, sw = weg ? Math.sin(weg / 44 * Math.PI) * 14 * s : 0; return glied(z, `M${x},${y}Q${x + s * (16 - 4 * m)},${y + 28} ${x + s * 12 + sw + 8 * m},${y + 58 + 14 * m}`) + hand(z, x + s * 12 + sw + 8 * m, y + 60 + 14 * m); };
      let k = z.form(`M${-B / 2},0Q${-B / 2 - ba},${-ho / 2} ${-B / 2},${-ho}H${B / 2 - 24}L${B / 2},${-ho + 24}Q${B / 2 + ba},${-ho / 2 + 10} ${B / 2},0Z`) + z.zug(`M${B / 2 - 24},${-ho}V${-ho + 24}H${B / 2}`, z.I);
      const sp = v > 0.5 ? 2 : 1, n = Math.round(misch(3, 7, v)), hz = (ho - 74) / n; for (let i = 0; i < n * sp; i++) { const b = (B - 18) / sp - 5, x = -B / 2 + 10 + (i % sp) * (b + 7), y = -ho + 66 + Math.floor(i / sp) * hz; k += z.kiste(x, y, b, Math.min(hz - 5, 22), WEISS, z.I) + z.zug(`M${x + 7},${y + Math.min(hz - 5, 22) / 2}h${b * (0.35 + 0.4 * zufall(i + 3))}`, z.I); }
      k += gesicht(z, 0, -ho + 27, miene, f);
      if (zu > 0.01) { const w = Math.cos(Math.PI * zu), h = B / 2; k = z.kiste(-h, -ho, h, ho) + (w > 0 ? z.kiste(-h + 10, -ho + 60, h - 20, 20, WEISS, z.I) + z.kiste(-h + 10, -ho + 90, h - 20, 20, WEISS, z.I) : "") + z.eck([[0, -ho], [h * w, -ho - 14 * Math.sin(Math.PI * zu)], [h * w, 14 * Math.sin(Math.PI * zu)], [0, 0]]) + (w < -0.6 ? z.gruppe(gesicht(z, 0, 0, miene, f, INK, 0.9), { x: -h / 2, y: -ho + 46, sx: -w }) + z.zug(`M${-h + 14},${-ho + 92}h${h - 28}`, z.A) : ""); k = z.gruppe(k, { x: h / 2 * zu }); }
      const dampf = m > 0.3 ? z.zug([0, 1, 2].map(i => { const t = ((f + i * 14) % 42) / 42, s = i % 2 ? 1 : -1; return t < 0.7 ? `M${s * (B / 2 + 14)},${y0 - ho + 26 - i * 4 - t * 26}q${s * 8},-6 ${s * 5},-14` : ""; }).join("") || "M0,0", z.I) : "";
      return beine(z, [-B * misch(0.24, 0.13, zu), B * misch(0.24, 0.13, zu)], y0 - 8, weg, 4) + (zu > 0.3 ? "" : arm(-1)) + z.gruppe(k, { x: 0, y: y0, dreh: neig }) + (zu > 0.3 ? "" : arm(1)) + dampf;
    } },
  "tabelle-geht": { zweck: "Tabelle auf Beinen; spalten: Wörter, zeilen: Zahl, fehlt: Nummer der Spalte, die herausgeschnitten ist (luecke), schuetzt: hält die Hände davor, miene", gruppe: "papier", b: 280, h: 250, griff: "fest", faehrt: true, breit: o => ((o.spalten || ["", "", ""]).length) * 92 + 4, werte: { luecke: 0, schuetzt: 0, voll: 1 },
    zeichne(z, o) {
      const sp = o.spalten || ["", "", ""], n = sp.length, br = 92, B = n * br, zl = o.zeilen || 4, hz = Math.min(130 / zl, 44), H_ = 40 + hz * zl, y0 = -54, yo = y0 - H_, f = o.f || 0, weg = o.weg || 0, fe = o.fehlt ?? 1, xl = -B / 2 + fe * br, ohne = o.luecke > 0.5;
      let s = z.kiste(-B / 2, yo, B, H_) + z.kiste(-B / 2, yo, B, 40, INK), d = ""; for (let i = 1; i < n; i++) d += `M${-B / 2 + br * i},${yo + 40}V${y0}`; for (let i = 1; i < zl; i++) d += `M${-B / 2},${yo + 40 + hz * i}H${B / 2}`; s += d ? z.zug(d, z.I) : "";
      for (let i = 0; i < n; i++) { if (ohne && i === fe) continue; const x = -B / 2 + br * i; s += z.text(sp[i], x + br / 2, yo + 20, br - 10, 28, { farbe: WEISS }); for (let j = 0; j < zl; j++) if (i + j * n < Math.round(klemm(o.voll) * n * zl)) s += z.zug(`M${x + 13},${yo + 40 + hz * (j + 0.5)}h${26 + 38 * zufall(i * 7 + j + 4)}`, z.A); }
      if (ohne) s += z.kiste(xl, yo + 6, br, H_ - 12, PAPIER);
      const auge = sp.every(t => !t), u = weich(klemm(o.schuetzt)), arm = v => { const x0 = v * B / 2, y1 = yo + H_ * 0.5, hx = misch(v * (B / 2 + 18), xl + br / 2 + v * 17, u), hy = misch(y1 + 58, yo + H_ * 0.62 + v * 9, u) + (weg ? Math.sin(weg / 44 * Math.PI) * 6 * v : 0); return glied(z, `M${x0},${y1}Q${misch(x0 + v * 22, (x0 + hx) / 2, u)},${misch(y1 + 26, y1 + 44, u)} ${hx},${hy}`) + hand(z, hx, hy, 13); };
      return beine(z, [-B * 0.24, B * 0.24], y0 - 6, weg, 6) + s + (auge ? gesicht(z, 0, yo + 13, o.miene || "ruhig", f, WEISS, 0.85) : "") + arm(-1) + arm(1);
    } },
  spalte: { zweck: "eine Tabellenspalte mit Kopf, für sich oder auf Beinen (beine: true), auch mit Koffer (koffer: true); miene", gruppe: "papier", b: 118, h: 250, griff: "vorn", faehrt: true, werte: { voll: 1 }, hoch: o => (o.beine ? 262 : 206),
    zeichne(z, o) {
      const y0 = o.beine ? -56 : 0, f = o.f || 0, weg = o.weg || 0, dir = weg < 0 ? -1 : 1, yo = y0 - 206; let s = z.kiste(-59, yo, 118, 206) + z.kiste(-59, yo, 118, 42, INK) + z.text(o.text, 0, yo + 21, 106, 30, { farbe: WEISS });
      const ab = o.beine ? 100 : 42, n = o.beine ? 3 : 5, hz = (206 - ab) / n; let d = ""; for (let i = 0; i < n; i++) { d += i || o.beine ? `M-59,${yo + ab + hz * i}H59` : ""; if (i < Math.round(klemm(o.voll) * n)) d += `M-42,${yo + ab + hz * (i + 0.5)}h${40 + 40 * zufall(i + 6)}`; } s += z.zug(d, z.I);
      if (!o.beine) return s;
      const sw = Math.sin(weg / 44 * Math.PI) * 12, arm = v => glied(z, `M${v * 59},${yo + 112}Q${v * 76},${yo + 140} ${v * 70 + (v > 0 && o.koffer ? 0 : sw)},${yo + 170}`) + (v > 0 && o.koffer ? z.gruppe(z.kiste(-36, 8, 72, 54, INK) + z.zug("M-13,8V-4H13V8", z.A + 2) + z.zug("M-22,8V62M22,8V62", z.I, WEISS), { x: 72, y: yo + 172, dreh: sw * 0.35 }) : "") + hand(z, v * 70 + (v > 0 && o.koffer ? 2 : sw), yo + 171);
      return beine(z, [-26, 26], y0 - 6, weg, 5) + arm(-dir) + s + gesicht(z, weg ? 5 * dir : 0, yo + 63, o.miene || "ruhig", f) + arm(dir);
    } },
  zahl: { zweck: "eine Zahl auf Beinen, mit Sonnenbrille (brille); klein macht sie kleiner; miene ohne Brille", gruppe: "bild", b: 230, h: 250, griff: "fest", faehrt: true, werte: { brille: 1, klein: 0 }, breit: o => 60 + 108 * String(o.text || "7").length, hoch: o => 256 * (1 - 0.45 * klemm(o.klein)),
    zeichne(z, o) {
      const t = String(o.text || "7"), g = 1 - 0.45 * klemm(o.klein), weg = (o.weg || 0) / g, n = t.length, br = 108 * n * 0.94, f = o.f || 0, dir = weg < 0 ? -1 : 1, sw = Math.sin(weg / 44 * Math.PI) * 13;
      const ziffer = `<text x="0" y="${z.q(-52)}" ${requisitStift.schrift("zilla", 200 * z.k, WEISS, "middle")} stroke="${INK}" stroke-width="${2 * z.A}" stroke-linejoin="round" paint-order="stroke">${requisitStift.rein(t)}</text>`;
      const arm = v => glied(z, `M${v * br * 0.44},-112Q${v * (br * 0.5 + 16)},-92 ${v * (br * 0.5 + 10) + sw},-62`) + hand(z, v * (br * 0.5 + 10) + sw, -60);
      const by = -150, bx = dir * (weg ? 6 : 0), brille = z.kiste(-46 + bx, by, 40, 28, INK) + z.kiste(6 + bx, by, 40, 28, INK) + z.zug(`M${-52 + bx},${by + 5}H${52 + bx}`, z.A + 3) + z.zug(`M${-38 + bx},${by + 18}l9,-10M${14 + bx},${by + 18}l9,-10`, z.I, WEISS) + z.zug(`M${-8 + bx},${by + 44}h16`, z.A);
      const augen = [-1, 1].map(v => z.ring(bx + v * 19, by + 12, 15) + (f % 96 > 91 ? z.zug(`M${bx + v * 19 - 8},${by + 12}h16`) : z.ring(bx + v * 19, by + 13, o.miene === "schreck" ? 4 : 6, INK, 0))).join("") + (o.miene === "schreck" ? z.oval(bx, by + 44, 6, 8, INK, 0) : z.zug(o.miene === "froh" ? `M${bx - 10},${by + 38}q10,12 20,0` : `M${bx - 9},${by + 42}h18`, z.A));
      return z.gruppe(arm(-1) + beine(z, [-br * 0.2 - 8, br * 0.2 + 8], -58, weg, 4) + ziffer + (o.brille > 0.5 ? brille : augen) + arm(1), { sx: g, sy: g });
    } },
  aushang: { zweck: "Aushang mit Überschrift und zeilen (bis drei Wörter), hängt an einer Nadel und winkt mit einem Arm", gruppe: "papier", b: 170, h: 224, griff: "vorn", duenn: true, an: [0, -212], werte: { winkt: 1 },
    zeichne(z, o) {
      const f = o.f || 0, t = o.zeilen || [], u = klemm(o.winkt), w = Math.sin(f / 5) * 24 * u, hx = 85 + 40 + 30 * Math.sin(w * RAD), hy = -128 - 62 * Math.cos(w * RAD) * u + 54 * (1 - u);
      let s = z.kiste(-85, -224, 170, 224) + z.kiste(-85, -224, 170, 46, INK) + z.text(o.text || "OFFEN", 0, -197, 150, 28, { farbe: WEISS });
      s += gesicht(z, 0, -156, "froh", f) + (t.length ? t.map((q, i) => z.text(q, 0, -108 + i * 36, 146, 28)).join("") : z.zeilen(-62, -104, 124, 4, 25, z.A));
      return s + (u > 0.02 ? glied(z, `M85,-112Q${118},-100 ${125},-120L${r1(hx)},${r1(hy)}`) + hand(z, hx, hy, 13) + z.zug(`M${r1(hx + 22)},${r1(hy - 14)}q8,10 3,22M${r1(hx - 24)},${r1(hy - 10)}q-7,10 -2,20`, z.I) : "") + z.ring(0, -224, 8, z.GRUEN, z.A);
    } },
  papierschiff: { zweck: "gefaltetes Papierschiff mit Wort am Rumpf, schaukelt (wiegt)", gruppe: "draussen", b: 250, h: 150, griff: "vorn", werte: { wiegt: 0 },
    zeichne(z, o) {
      const w = Math.sin((o.f || 0) / 11) * 3.2 * klemm(o.wiegt);
      return z.gruppe(z.eck([[0, -150], [62, -58], [-62, -58]]) + z.eck([[0, -150], [62, -58], [14, -58]], z.RASTER, z.I) + z.eck([[-125, -72], [-62, -58], [62, -58], [125, -72], [84, 0], [-84, 0]]) + z.zug("M-62,-58L-84,0M62,-58L84,0", z.I) + z.text(o.text, 0, -28, 128, 40), { dreh: w });
    } },
  kinderwagen: { zweck: "Kinderwagen, wird geschoben, die Räder drehen sich; Griff links", gruppe: "draussen", b: 240, h: 226, griff: "fest", an: [-116, -196], faehrt: true, in: [-96, 120], werte: { verdeck: 1 },
    zeichne(z, o) {
      const w = o.weg || 0, u = klemm(o.verdeck), rad = (x, r) => z.ring(x, -r, r, INK) + z.ring(x, -r, r * 0.68, WEISS, 0) + z.gruppe(z.zug(`M0,${-r * 0.66}V${r * 0.66}M${-r * 0.66},0H${r * 0.66}M${-r * 0.46},${-r * 0.46}L${r * 0.46},${r * 0.46}M${r * 0.46},${-r * 0.46}L${-r * 0.46},${r * 0.46}`, z.I), { x, y: -r, dreh: w / r * 57 }) + z.ring(x, -r, r * 0.16, INK, 0);
      /* das Verdeck ist ein Fächer aus Feldern um den Punkt (22, -112) */
      const P = (r, g) => [22 + r * Math.cos(g * RAD), -112 + r * Math.sin(g * RAD)]; const n = 4, bis = 0; let dach = "";
      for (let i = 0; i < n; i++) { const a = misch(bis, misch(bis, -118, 0.25 + 0.75 * u), (i + 1) / n), b = misch(bis, misch(bis, -118, 0.25 + 0.75 * u), i / n); dach += z.eck([[22, -112], P(98, a), P(98, b)], i % 2 ? WEISS : INK); }
      return [z.eck([[-84, -112], [120, -112], [112, -96], [-76, -96]], INK), z.zug("M-116,-196H-94L-66,-112", z.A + 7) + z.zug("M-60,-54L66,-34M60,-54L-58,-34", z.A + 3) + dach + z.eck([[-92, -114], [122, -114], [96, -52], [-64, -52]]) + z.zug("M-84,-98H115", z.I) + (o.text ? z.text(o.text, 14, -76, 120, 32) : z.eck([[14, -90], [25, -76], [14, -62], [3, -76]], z.GRUEN, z.I)) + rad(-58, 34) + rad(66, 34) + z.kiste(-126, -204, 22, 14, INK)];
    } }
,

  /* ---- Papier, Karten, Tabellen ------------------------------------------ */
  bogen: { zweck: "Fragebogen: zeilen (Wörter) mit je fünf Kästchen (kaestchen: andere Zahl, 0 keine), kreuze: Nummer des Kästchens je Zeile (0 keins), voll füllt die Kreuze der Reihe nach", gruppe: "papier", b: 340, h: 260, griff: "vorn", duenn: true, werte: { voll: 1 },
    zeichne(z, o) {
      const t = o.zeilen || ["", "", "", "", ""], n = t.length, k = o.kaestchen ?? 5, kr = o.kreuze || [], hz = 206 / n, g = Math.min(26, hz - 10); let s = z.kiste(-170, -260, 340, 260) + (o.text ? z.text(o.text, 0, -236, 300, 32, { art: "zilla" }) : z.zug("M-152,-236H-40", z.A + 2)) + z.zug("M-170,-214H170");
      for (let i = 0; i < n; i++) { const y = -210 + hz * (i + 0.5); s += t[i] ? z.text(t[i], -84, y, 136, Math.min(hz - 8, 30), { links: true, hoechst: 26 }) : z.zug(`M-152,${y}h${70 + 46 * zufall(i + 2)}`, z.A); for (let j = 0; j < k; j++) { const x = 0 + j * 156 / k + 78 / k + 3; s += z.kiste(x - g / 2, y - g / 2, g, g, WEISS, z.I); if (kr[i] === j + 1 && i < klemm(o.voll) * n - 0.01) s += z.kreuz(x, y, g * 0.34, z.A + 2); } if (i) s += z.zug(`M-160,${-210 + hz * i}H160`, 1.6); }
      return s;
    } },
  tuerfelder: { zweck: "Tabelle mit Zahlen; Felder unter fünf bekommen eine kleine Tür, die zuklappt (zu), dann auch das Feld nachbar (nachbar); zahlen: Zeilen aus Zahlen, spalten: Wörter", gruppe: "papier", b: 420, h: 300, griff: "fest", werte: { voll: 1, zu: 0, nachbar: 0 },
    zeichne(z, o) {
      const q = o.zahlen || [[12, 8, 3], [7, 2, 9], [15, 6, 11]], n = q[0].length, m = q.length, br = 420 / n, kopf = o.spalten ? 46 : 26, hz = (300 - kopf) / m, na = o.feld || [1, 2]; let s = z.kiste(-210, -300, 420, 300) + z.kiste(-210, -300, 420, kopf, INK) + (o.spalten || []).map((t, i) => z.text(t, -210 + br * (i + 0.5), -300 + kopf / 2, br - 14, 32, { farbe: WEISS })).join("");
      let d = ""; for (let i = 1; i < n; i++) d += `M${-210 + br * i},${-300 + kopf}V0`; for (let i = 1; i < m; i++) d += `M-210,${-300 + kopf + hz * i}H210`; s += z.zug(d);
      let tuer = ""; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
        const x = -210 + br * i, y = -300 + kopf + hz * j, istN = na[0] === j && na[1] === i, klein = q[j][i] < 5, u = weich(klein ? o.zu : istN ? o.nachbar : 0), B = br - 16, Hh = hz - 14;
        if ((j * n + i) < Math.round(klemm(o.voll) * n * m)) s += z.text(q[j][i], x + br / 2, y + hz / 2, br - 34, hz - 24);
        if (u > 0.01) { const w = Math.cos((1 - u) * 100 * RAD), k = 13 * Math.sin((1 - u) * 100 * RAD), v = Math.abs(w) < 0.05 ? 0.05 : w; tuer += z.eck([[x + 8, y + 7], [x + 8 + B * v, y + 7 - k], [x + 8 + B * v, y + 7 + Hh + k], [x + 8, y + 7 + Hh]], u > 0.98 && istN && o.gruen ? GRUEN : u > 0.98 ? INK : WEISS, z.A) + (v > 0.4 ? z.ring(x + 8 + B * v * 0.86, y + 7 + Hh / 2, 4.5, u > 0.98 ? (istN && o.gruen ? INK : WEISS) : INK, 0) : ""); }
      }
      return s + tuer;
    } },
  "tabelle-lang": { zweck: "sehr lange Tabelle an einer Schnur, hängt von oben herab und wird abgelassen (lang); steht mit dem Ende auf dem Boden", gruppe: "papier", b: 170, h: 640, griff: "fest", werte: { lang: 1 },
    zeichne(z, o) {
      const l = klemm(o.lang), y1 = -640 + 640 * l, n = 16, hz = 38; let s = z.zug(`M-60,-700L-60,${Math.min(-640, y1)}M60,-700V-640`, z.I), d = "", k = ""; if (l < 0.03) return "";
      /* das Ende kommt zuerst: Die Zeilen wandern mit nach unten */
      s = z.kiste(-85, -640, 170, y1 + 640); for (let i = 0; i < n; i++) { const y = y1 - 14 - i * hz; if (y < -632) break; d += `M-85,${y}H85`; if (y - hz / 2 > -632) k += `M-70,${y - hz / 2}h${26 + 14 * zufall(i + 2)}M-16,${y - hz / 2}h${20 + 16 * zufall(i + 11)}M36,${y - hz / 2}h${20 + 14 * zufall(i + 23)}`; }
      const kopf = y1 - 14 - n * hz; s += z.zug(d + `M-28,-640V${y1}M24,-640V${y1}`) + z.zug(k || "M0,-640", z.A) + (kopf > -660 ? z.kiste(-85, -640, 170, 24, INK) : "") + z.zug(`M-85,${y1}H85`, z.A + 3);
      return s;
    } },
  "tabelle-halb": { zweck: "eine halbe Tabelle; seite: links oder rechts, zeilen: Zahl. Zwei nebeneinander treffen sich nur, wenn die Zahl gleich ist", gruppe: "papier", b: 210, h: 270, griff: "vorn", duenn: true, werte: { voll: 1 },
    zeichne(z, o) {
      const re = o.seite === "rechts", n = o.zeilen || (re ? 9 : 11), hz = 226 / n; let s = z.kiste(-105, -270, 210, 270) + z.kiste(-105, -270, 210, 44, INK) + z.text(o.text, 0, -248, 180, 30, { farbe: WEISS }), d = "M" + (re ? 0 : 0) + ",-226V0", k = ""; for (let i = 0; i < n; i++) { if (i) d += `M-105,${-226 + hz * i}H105`; if (i < Math.round(klemm(o.voll) * n)) k += `M-92,${-226 + hz * (i + 0.5)}h${34 + 38 * zufall(i + (re ? 9 : 1))}M14,${-226 + hz * (i + 0.5)}h${30 + 36 * zufall(i + (re ? 31 : 17))}`; }
      s += z.zug(d) + z.zug(k || "M0,0", z.A); const x = re ? -105 : 105; for (let i = 1; i < n; i++) s += z.zug(`M${x},${-226 + hz * i}h${re ? -9 : 9}`, z.A + 1); return s;
    } },
  durchsicht: { zweck: "Arbeitsblatt gegen das Licht: Nach und nach werden Hände sichtbar, die daran gearbeitet haben (haende)", gruppe: "papier", b: 170, h: 226, griff: "vorn", duenn: true, werte: { haende: 0 },
    zeichne(z, o) {
      const u = klemm(o.haende) * 6, H = [[-40, -172, -28, 0], [42, -150, 34, 1], [-34, -98, 12, 1], [46, -84, -20, 0], [-46, -38, -52, 0], [28, -34, 8, 1]]; let s = z.kiste(-85, -226, 170, 226);
      const mal = "M-15,34V-2C-26,-8 -34,-18 -29,-23S-17,-20 -13,-13V-30C-13,-39 -4,-39 -3,-30C-3,-43 8,-42 8,-30C10,-38 19,-36 18,-26V2C18,12 14,18 13,34Z";
      H.forEach(([x, y, w, sp], i) => { const v = weich(u - i); if (v > 0.03) s += z.gruppe(z.form(mal, z.RASTER, z.I) + z.zug("M-3,-28V-14M8,-28V-14", z.I), { x, y, dreh: w, sx: (sp ? -1 : 1) * misch(0.7, 1, v), sy: misch(0.7, 1, v) }); });
      return s + (o.text ? z.kiste(-72, -214, 144, 32, WEISS, 0) + z.text(o.text, 0, -198, 140, 28) : z.zug("M-66,-204H20", z.A + 2)) + z.zug("M-66,-178H62M-66,-120H62M-66,-62H62M-66,-20H20", z.I);
    } },
  aufgabenkarte: { zweck: "Karte mit Stichwort; abgegriffen: runde Ecken und Eselsohr, staub liegt darauf und lässt sich wegwischen", gruppe: "papier", b: 160, h: 100, griff: "vorn", duenn: true, werte: { staub: 0 },
    zeichne(z, o) {
      if (o.hinten) return z.kiste(-80, -100, 160, 100) + z.text(o.rueck, 0, -50, 134, 64);
      let s = o.abgegriffen ? z.form("M-70,-100H66L74,-96L78,-88L80,-20L74,-14L66,-4L58,0H-62L-72,-3L-80,-14V-86L-76,-96Z") + z.form("M58,0L62,-18L80,-20Z", WEISS, z.I) + z.zug("M-80,-70L-66,-78L-52,-98M-78,-22L-66,-12M68,-84L60,-94M-30,-4l8,-6", z.I) : z.kiste(-80, -100, 160, 100);
      s += z.text(o.text, 0, -50, 130, 62); const u = klemm(o.staub);
      if (u > 0.02) { /* der Staub deckt die Karte zu; gewischt wird von rechts nach links */
        const x0 = -86, x1 = -86 + 174 * u, n = Math.max(2, Math.round((x1 - x0) / 24)), b = (x1 - x0) / n; let d = `M${r1(x0)},-94`;
        for (let i = 0; i < n; i++) d += `q${r1(b * 0.2)},${-18 - 8 * (i % 2)} ${r1(b * 0.6)},${-14 + 4 * (i % 2)}t${r1(b * 0.4)},${14 - 4 * (i % 2)}`; d += `q12,20 2,34t-2,34q6,16 -6,26`;
        for (let i = 0; i < n; i++) d += `q${r1(-b * 0.3)},${9 + 5 * (i % 2)} ${r1(-b + (i ? 0 : 6) * 0)},${i % 2 ? 3 : -3}`; s += z.form(d + `Q${r1(x0 - 12)},-20 ${r1(x0 + 6)},-40T${r1(x0)},-94Z`, z.RASTER, z.A) + (u < 0.45 ? "" : z.zug(`M${r1(misch(x0, x1, 0.3))},-66q10,-9 20,0t20,0M${r1(misch(x0, x1, 0.55))},-34q9,-8 18,0`, z.I));
      }
      return s;
    } },
  sternchenzettel: { zweck: "Klebezettel mit Sternchen (ein Passwort), wird zerknüllt (knuell)", gruppe: "papier", b: 96, h: 96, griff: "vorn", duenn: true, werte: { knuell: 0 }, hoch: o => misch(96, 58, klemm(o.knuell)),
    zeichne(z, o) {
      const u = weich(klemm(o.knuell)), A0 = [[-48, -96], [-16, -96], [16, -96], [48, -96], [48, -64], [48, -32], [28, -2], [2, 0], [-24, 0], [-48, 0], [-48, -32], [-48, -64]], K = [[-20, -48], [-6, -58], [10, -54], [22, -52], [30, -36], [28, -18], [20, -6], [6, 0], [-12, -2], [-24, -8], [-32, -24], [-28, -38]], p = A0.map((a, i) => [misch(a[0], K[i][0], u) + (u > 0.1 && u < 0.9 ? (zufall(i + 4) - 0.5) * 16 : 0), misch(a[1], K[i][1], u)]);
      if (u < 0.35) return z.eck(p, z.GRUEN) + z.zug("M28,-2L30,-24L48,-32", z.I) + (u < 0.1 ? z.text(o.text || "****", 0, -52, 78, 40) : z.zug("M-30,-60L-6,-44L20,-66M-20,-24L10,-40", z.I));
      return z.eck(p, z.GRUEN) + z.zug("M-18,-40L-4,-28L10,-44M-4,-28L-12,-10M-4,-28L16,-18L22,-34M16,-18L10,-6", z.I);
    } },
  zettelhaufen: { zweck: "zwanzig Klebezettel durcheinander, rutschen zu Stapeln zusammen (sortiert); stapel: drei bis fünf Wörter", gruppe: "papier", b: 520, h: 280, griff: "fest", werte: { sortiert: 0 },
    zeichne(z, o) {
      const t = o.stapel || ["", "", ""], m = t.length; let s = "";
      for (let i = 0; i < 20; i++) { const u = weich(klemm(o.sortiert * 1.5 - (i % 7) * 0.08)), g = i % m, lage_ = Math.floor(i / m), oben = i >= 20 - m, platz = (i * 7) % 20, x0 = -204 + 102 * (platz % 5) + 46 * (zufall(i + 60) - 0.5), y0 = -50 - 62 * Math.floor(platz / 5) + 34 * (zufall(i + 80) - 0.5), x = misch(x0, m === 3 ? -180 + g * 180 + (lage_ % 3 - 1) * 4 : -212 + g * 424 / Math.max(m - 1, 1) + (lage_ % 3 - 1) * 2, u), y = misch(y0, -92 - lage_ * 9, u), w = misch((zufall(i + 3) - 0.5) * 70, (zufall(i + 8) - 0.5) * 7, u); s += z.gruppe(z.eck([[-46, -46], [46, -46], [46, 24], [24, 46], [-46, 46]], oben && g === (o.gruenes ?? 1) && o.gruen ? GRUEN : WEISS, z.I) + z.zug("M24,46L26,26L46,24", z.I) + (oben && t[g] && u > 0.9 ? z.text(t[g], -2, -8, 80, 50) : z.zug(`M-32,-22h${40 + 22 * zufall(i)}M-32,-4h${30 + 30 * zufall(i + 40)}${oben ? "" : "M-32,14h26"}`, z.I)), { x, y, dreh: w }); }
      return s;
    } },
  "ordner-breit": { zweck: "breiter Ordner von vorn mit Griffloch; schilder: ein oder zwei Wörter, einzeln angeheftet (da)", gruppe: "papier", b: 190, h: 230, griff: "vorn", werte: { da: 2 },
    zeichne(z, o) {
      const t = o.schilder || [o.text ?? ""], n = t.length; let s = z.kiste(-95, -230, 190, 230, INK) + z.zug("M-72,-222V-8", z.I, WEISS) + z.ring(12, -30, 14, WEISS, 0) + z.ring(12, -30, 7, INK, 0);
      t.forEach((w, i) => { const u = weich(klemm(o.da - i)); if (u > 0.02) s += z.gruppe(z.kiste(-72, -27, 144, 54, i === n - 1 && o.gruen ? GRUEN : WEISS, z.I) + z.text(w, 0, 0, 128, 40), { x: 12, y: n > 1 ? -186 + i * 70 : -160, dreh: n > 1 ? (i ? 1.5 : -2) : 0, sx: misch(1.35, 1, u), sy: misch(1.35, 1, u) }); });
      return s;
    } },
  fussspur: { zweck: "Fußspuren am Boden oder auf einem Blatt, erscheinen Schritt für Schritt nach rechts (lang); mit Ziel: ziel: true endet an einem Kreuz", gruppe: "bild", b: 560, h: 60, griff: "fest", am_boden: true, werte: { lang: 1 },
    zeichne(z, o) { const n = o.schritte || 8, k = klemm(o.lang) * n, a = 540 / n; let s = ""; for (let i = 0; i < n; i++) { if (i > k - 0.5) break; s += z.gruppe(z.flaeche("M-20,-8C-8,-12 -2,-6 2,-7C10,-10 20,-8 20,0S10,10 2,7C-2,6 -8,12 -20,8C-26,4 -26,-4 -20,-8Z", INK) + z.zug("M-4,-7V7", z.I, WEISS), { x: -262 + a * (i + 0.5), y: i % 2 ? -14 : -44 }); } return s + (o.ziel && k > n - 0.6 ? z.kreuz(270, -28, 16, 9, INK) : ""); } }
,

  /* ---- Essen --------------------------------------------------------------- */
  pizza: { zweck: "Pizza von oben (belag: pizza oder kuchen); stuecke: Zahl, auseinander zieht sie auseinander, da: so viele Stücke liegen noch, oliven legt je Stück eine dazu; text steht auf jedem Stück", gruppe: "essen", b: 260, h: 260, griff: "fest", werte: { auseinander: 0, da: 12, oliven: 0 },
    zeichne(z, o) {
      const n = o.stuecke || 1, u = weich(klemm(o.auseinander)), g = 360 / n; let s = "";
      if (n < 2 || u < 0.02) { s = stueck(z, 122, 0, 360, { belag: o.belag, oliven: o.oliven > 0.5, gruen: o.gruen }); if (n > 1) for (let i = 0; i < n; i++) s += z.zug(`M0,0L${r1(122 * Math.cos((i * g - 90) * RAD))},${r1(122 * Math.sin((i * g - 90) * RAD))}`, z.I); return z.gruppe(s, { y: -130 }); }
      for (let i = 0; i < n; i++) { if (i >= Math.round(o.da)) continue; const m = (i + 0.5) * g - 90, x = 15 * u * Math.cos(m * RAD), y = 15 * u * Math.sin(m * RAD); s += z.gruppe(stueck(z, 112, m - g / 2, m + g / 2, { belag: o.belag, nackt: !!o.text, oliven: i < Math.round(o.oliven * n), gruen: o.gruen && i === (o.gruenes ?? -1) }) + (o.text ? z.gruppe(z.kiste(-20, -13, 40, 26, WEISS, z.I) + z.text(o.text, 0, 0, 36, 22), { x: 68 * Math.cos(m * RAD), y: 68 * Math.sin(m * RAD) }) : ""), { x, y }); }
      return z.gruppe(s, { y: -130 });
    } },
  pizzastueck: { zweck: "ein Stück davon, Spitze unten (belag, stuecke wie bei pizza)", gruppe: "essen", b: 110, h: 124, griff: "stiel", an: [0, -90], duenn: true, werte: { olive: 0 }, breit: o => 2 * 112 * Math.sin(Math.min(180 / (o.stuecke || 8), 90) * RAD),
    zeichne(z, o) { const g = 360 / (o.stuecke || 8); return stueck(z, 112, -90 - g / 2, -90 + g / 2, { belag: o.belag, oliven: o.olive > 0.5, nackt: !!o.text, gruen: o.gruen }) + (o.text ? z.gruppe(z.kiste(-20, -13, 40, 26, WEISS, z.I) + z.text(o.text, 0, 0, 36, 22), { y: -68 }) : ""); } },
  arbeitsblatt: { zweck: "Arbeitsblatt mit vier Pizzen, sie zerfallen in Halbe, Viertel und Achtel (geteilt), Oliven kommen dazu (oliven), ein Viertel kann fehlen (fehlt); belag: kuchen; schild: Wort unten rechts", gruppe: "papier", b: 200, h: 270, griff: "vorn", duenn: true, an: [0, -262], werte: { geteilt: 1, oliven: 0, fehlt: 0, schild: 1 },
    zeichne(z, o) {
      let s = z.kiste(-100, -270, 200, 270); if (o.hinten) return s + z.text(o.rueck, 0, -135, 160, 120);
      s += o.text ? z.text(o.text, 0, -246, 176, 28) : z.zug("M-84,-248H6", z.A + 2) + z.zug("M-84,-230H60", z.I); const u = klemm(o.geteilt);
      [[1, -48, -172], [2, 48, -172], [4, -48, -84], [8, 48, -84]].forEach(([n, x, y], j) => { const v = weich(u * 1.6 - j * 0.2), g = 360 / n; let p = ""; if (n === 1 || v < 0.02) p = stueck(z, 38, 0, 360, { belag: o.belag, w: z.I }); else for (let i = 0; i < n; i++) { if (o.fehlt > 0.5 && n === 4 && i === 0) continue; const m = (i + 0.5) * g - 90; p += z.gruppe(stueck(z, 33, m - g / 2, m + g / 2, { belag: o.belag, w: z.I, oliven: n === 8 && i < Math.round(klemm(o.oliven) * 8) }), { x: 6 * v * Math.cos(m * RAD), y: 6 * v * Math.sin(m * RAD) }); } s += z.gruppe(p, { x, y }); });
      const sch = weich(klemm(o.schild)); return s + z.zug("M-84,-26H-10M-84,-12H-34", z.I) + (o.marke && sch > 0.02 ? z.gruppe(z.kiste(-46, -14, 92, 28, z.GRUEN, z.I) + z.text(o.marke, 0, 0, 86, 24), { x: 48, y: -20, sx: misch(1.4, 1, sch), sy: misch(1.4, 1, sch) }) : "");
    } },
  eisbecher: { zweck: "Eisbecher mit drei Kugeln und Löffel; ein Fähnchen mit Wort steckt sich hinein (fahne)", gruppe: "essen", b: 130, h: 190, griff: "stiel", an: [0, -40], werte: { fahne: 1 },
    zeichne(z, o) {
      const u = weich(klemm(o.fahne)), y = -60 * (1 - u); return (u > 0.02 ? z.gruppe(z.zug("M8,-84V-206", z.A) + z.eck([[8, -206], [108, -206], [94, -187], [108, -168], [8, -168]], z.GRUEN) + z.text(o.text, 50, -187, 78, 28), { y }) : "") + z.zug("M-34,-96L-58,-158", z.A + 3) + z.oval(-61, -166, 8, 12) +
        z.form("M-54,-84C-62,-126 -12,-134 -6,-100L-4,-84Z") + z.form("M54,-84C62,-126 12,-134 6,-100L4,-84Z", z.RASTER) + z.form("M-30,-86C-36,-142 36,-142 30,-86Z") + z.zug("M-12,-116q6,-8 14,-6", z.I) + z.eck([[-62, -88], [62, -88], [40, 0], [-40, 0]]) + z.kiste(-66, -92, 132, 14, INK) + z.zug("M-51,-46H51M-46,-26H46", z.I);
    } },
  glueckskeks: { zweck: "kleiner Glückskeks, bricht in der Mitte auf (offen), ein Zettel mit Wort kommt heraus", gruppe: "essen", b: 170, h: 96, griff: "vorn", werte: { offen: 0 },
    zeichne(z, o) {
      const u = weich(klemm(o.offen)), halb = v => z.gruppe(z.form("M2,-84C-46,-94 -84,-62 -82,-20C-81,-2 -62,2 -48,-4C-36,-9 -28,-20 -16,-20C-10,-20 -4,-18 2,-14L-6,-32L4,-48L-6,-66Z") + z.zug("M-62,-22C-58,-44 -42,-62 -20,-68M-26,-18C-20,-30 -14,-36 -8,-38", z.I), { x: v * 46 * u, y: -4 * u, dreh: v * 16 * u, sx: -v }), zu = z.form("M0,-86C48,-96 84,-62 82,-20C81,-2 62,2 48,-4C36,-9 28,-20 16,-20C6,-20 -6,-20 -16,-20C-28,-20 -36,-9 -48,-4C-62,2 -81,-2 -82,-20C-84,-62 -48,-96 0,-86Z") + z.zug("M0,-86C-10,-62 -8,-40 0,-20M-62,-22C-58,-44 -42,-62 -20,-68M62,-22C58,-44 42,-62 28,-66", z.I);
      if (u < 0.02) return zu; const v = weich(klemm(o.offen * 1.6 - 0.6)), h = 34 * v;
      return (v > 0.02 ? z.gruppe(z.kiste(-88, -24, 176, 48, z.GRUEN) + z.text(o.text, 0, 0, 160, 34), { y: misch(-40, -138, v), dreh: -3 * v, sx: misch(0.25, 1, v) }) : "") + halb(-1) + halb(1) + (h > 20 ? z.zug("M-10,-6l5,-4M6,-2l6,-3M-2,-12l4,2", z.A) : "");
    } },

  /* ---- Bauen und Tragen --------------------------------------------------- */
  aufklappbuch: { zweck: "Broschüre klappt auf (offen), drei beschriftete Stützen richten sich auf (stuetzen 0 bis 3), obenauf ein kleines Rathaus (rathaus), das wackelt, bis es sitzt (wackel); woerter: drei Wörter", gruppe: "gross", b: 540, h: 400, griff: "fest", werte: { offen: 0, stuetzen: 0, rathaus: 0, wackel: 0 },
    zeichne(z, o) {
      const u = weich(klemm(o.offen)), f = o.f || 0, t = o.woerter || ["", "", ""], n = o.stuetzen, ra = weich(klemm(o.rathaus)), wa = klemm(o.wackel) * Math.sin(f / 3.2) * 5; let s = "";
      /* die Broschüre von vorn: der linke Deckel schlägt um den Rücken nach links */
      const w = Math.PI * u, dx = 262 * Math.cos(w), dy = 200 * Math.sin(w); s += z.kiste(0, -14, 262, 14, INK) + z.kiste(4, -26, 254, 12);
      s += u < 0.98 ? z.eck([[0, -28], [dx, -28 - dy], [dx, -16 - dy], [0, -14]], INK) : z.kiste(-262, -14, 262, 14, INK) + z.kiste(-258, -26, 254, 12);
      if (n > 0.01) for (let i = 0; i < 3; i++) { const v = weich(klemm(n - i)); if (v < 0.03) continue; const x = -176 + i * 176, h = 176 * v; s += z.kiste(x - 30, -26 - h, 60, h) + (h > 60 ? z.zug(`M${x - 10},${-40}V${-14 - h}M${x + 10},-40V${-14 - h}`, z.I) : "") + z.kiste(x - 44, -38, 88, 12) + z.kiste(x - 44, -38 - h, 88, 14, INK) + (v > 0.7 ? z.kiste(x - 84, -138, 168, 44) + z.text(t[i], x, -116, 156, 32) : ""); }
      if (ra > 0.02) { const y = -216 - 120 * (1 - ra); s += z.gruppe(z.kiste(-236, -16, 472, 16) + z.kiste(-92, -88, 184, 72) + z.eck([[-104, -88], [104, -88], [0, -128]]) + z.kiste(-16, -164, 32, 44) + z.eck([[-22, -164], [22, -164], [0, -188]], INK) + z.ring(0, -143, 9, WEISS, z.I) + z.zug("M0,-149V-143H5", z.I) + [-68, -36, 36, 68].map(x => z.kiste(x - 9, -72, 18, 34, INK, 0)).join("") + z.kiste(-15, -58, 30, 42, z.GRUEN) + z.zug("M-92,-28H-24M24,-28H92", z.I), { y, dreh: wa }); }
      return s;
    } },
  turm: { zweck: "hoher Turm aus vielen Lagen, steht mit der Mitte auf einem einzigen Klötzchen; schwankt, solange kein bauklotz daneben steht (schwankt)", gruppe: "gross", b: 230, h: 470, griff: "fest", werte: { schwankt: 1 },
    zeichne(z, o) {
      const f = o.f || 0, u = klemm(o.schwankt), w = (Math.sin(f / 13) * 3.4 + Math.sin(f / 5.3) * 0.7) * u, L = [[200, 46, 0, 0], [176, 38, -6, 1], [190, 50, 8, 2], [150, 34, -4, 0], [164, 46, 6, 1], [128, 40, -8, 3], [140, 34, 4, 0], [98, 44, -2, 2], [70, 40, 6, 1]]; let y = -44, s = "";
      L.forEach(([b, h, x, art], i) => { const q = x + w * i * 0.5; s += z.kiste(q - b / 2, y - h, b, h, art === 1 ? INK : WEISS) + (art === 0 ? z.zug(`M${q - b / 2 + 14},${y - h / 2}h${b - 60}`, z.I) + z.ring(q + b / 2 - 18, y - h / 2, 5, INK, 0) : art === 1 ? z.zug([0, 1, 2, 3].map(j => `M${q - b / 2 + 14 + j * 16},${y - h + 11}v${h - 22}`).join(""), z.I, WEISS) : art === 2 ? z.zug(`M${q - b / 6},${y - h}v${h}M${q + b / 6},${y - h}v${h}`, z.I) : z.zug(`M${q - b / 2 + 12},${y - h + 13}h${b - 24}M${q - b / 2 + 12},${y - 13}h${b - 24}`, z.I)); y -= h; });
      const q = 6 + w * 4.4; return z.kiste(-22, -44, 44, 44, z.GRUEN) + s + z.zug(`M${q},${y}v-34`, z.A) + z.eck([[q, y - 34], [q + 40, y - 25], [q, y - 14]], WEISS);
    } },
  bauklotz: { zweck: "Bauklotz, auch mit Wort oder Zahl", gruppe: "gross", b: 44, h: 44, griff: "vorn", werte: {}, zeichne: (z, o) => z.kiste(-22, -44, 44, 44, z.GRUEN) + z.text(o.text, 0, -22, 34, 32) },
  schluesselwolke: { zweck: "Denkblase voller Schlüssel, schwebt; die Schlüssel pendeln und klirren (klirrt)", gruppe: "bild", b: 380, h: 250, griff: "fest", werte: { klirrt: 0 },
    zeichne(z, o) {
      const f = o.f || 0, K = [[-150, -130, 40], [-104, -178, 48], [-44, -204, 50], [28, -206, 52], [94, -182, 48], [148, -136, 42], [120, -88, 44], [56, -70, 46], [-10, -66, 46], [-78, -72, 46], [-130, -90, 40]], um = K.map(([x, y, r]) => z.ring(x, y, r)).join(""), voll = K.map(([x, y, r]) => z.ring(x, y, r - z.A / 2 / z.k, WEISS, 0)).join("") + z.oval(0, -134, 142, 66, WEISS, 0);
      let s = um + voll + z.ring(-34, -14, 12) + z.ring(-14, 14, 7);
      for (let i = 0; i < 13; i++) { const reihe = i % 2, x = -132 + i * 22, y = -200 + 6 * Math.abs(i - 6) + reihe * 62, w = Math.sin(f / 9 + i * 1.7) * 5 + klemm(o.klirrt) * Math.sin(f / 1.7 + i * 2.1) * 16; s += z.gruppe(z.ring(0, 9, 10, WEISS, z.A) + z.zug(`M0,19V${50 + (i % 3) * 5}M0,${38 + (i % 3) * 5}h10M0,${49 + (i % 3) * 5}h12`, z.A + 1), { x, y, dreh: w }); }
      return s;
    } },

  /* ---- Räume, Regale, Schränke -------------------------------------------- */
  "tuer-licht": { zweck: "offene Tür; dahinter ist es schwarz, bis das Licht angeht (licht)", gruppe: "moebel", b: 270, h: 390, griff: "fest", werte: { licht: 0 },
    zeichne(z, o) {
      const an = o.licht > 0.5, blatt = z.eck([[-96, -378], [-134, -390], [-134, 12], [-96, 0]]) + z.ring(-126, -186, 5, INK, 0);
      const innen = an ? z.zug("M20,-378V-306", z.I) + z.eck([[-8, -276], [48, -276], [34, -306], [6, -306]], z.GRUEN) + z.zug("M-22,-256L-34,-240M20,-258V-238M62,-256L74,-240", z.A) + z.kiste(-24, -82, 88, 10, INK) + z.zug("M-14,-72V0M54,-72V0", z.A + 1) + z.kiste(2, -112, 32, 30) : "";
      return z.kiste(-104, -390, 208, 390) + z.kiste(-92, -378, 184, 378, an ? WEISS : INK) + innen + blatt;
    } },
  wandklappe: { zweck: "Wand im Schnitt mit schmaler Klappe auf Handhöhe; ein Blatt passt durch (offen)", gruppe: "moebel", b: 60, h: 560, griff: "fest", werte: { offen: 0 },
    zeichne(z, o) { const u = weich(klemm(o.offen)), w = u * 88 * RAD; return [z.kiste(-14, -560, 28, 560, WEISS) + z.kiste(-14, -262, 28, 62, INK), z.kiste(-14, -560, 28, 298, z.RASTER) + z.kiste(-14, -200, 28, 200, z.RASTER) + z.kiste(-20, -206, 40, 10, INK) + z.eck([[14, -262], [14 + 62 * Math.sin(w), -262 + 62 * Math.cos(w)], [20 + 62 * Math.sin(w), -258 + 62 * Math.cos(w)], [20, -264]], INK) + (o.text ? z.kiste(-70, -330, 140, 46) + z.text(o.text, 0, -307, 124, 32) : "")]; } },
  zaehler: { zweck: "Zähler an der Tür, springt je Person um eins weiter (stand)", gruppe: "geraete", b: 170, h: 96, griff: "fest", werte: { stand: 0 },
    zeichne(z, o) {
      const n = o.stand, ganz = Math.floor(n + 1e-6), u = weich((n - ganz) * 1), z3 = v => String(v).padStart(3, "0"), a = z3(ganz), b = z3(ganz + 1); let s = z.kiste(-85, -96, 170, 96, INK) + z.kiste(-14, -114, 28, 18, INK);
      for (let i = 0; i < 3; i++) { const x = -52 + i * 52, neu = a[i] !== b[i] && u > 0.02; s += z.kiste(x - 22, -80, 44, 62, neu && o.gruen ? GRUEN : WEISS, 0) + (neu ? z.text(u < 0.5 ? a[i] : b[i], x, -49, 38, 50 * Math.abs(1 - 2 * u) + 22) + z.zug(`M${x - 22},-49h44`, z.I) : z.text(a[i], x, -49, 38, 52)); }
      return s;
    } },
  wandkasten: { zweck: "kleiner Kasten an der Wand mit Lämpchen, das blinkt (blinkt), und Anzeige (text)", gruppe: "geraete", b: 130, h: 96, griff: "vorn", werte: { blinkt: 1 },
    zeichne(z, o) { const an = klemm(o.blinkt) > 0.5 && (o.f || 0) % 24 < 13; return z.kiste(-65, -96, 130, 96) + z.kiste(-52, -84, 68, 38, INK, 0) + (o.text ? z.text(o.text, -18, -65, 60, 26, { farbe: WEISS }) : z.zug("M-44,-62h12l6,-12l8,20l6,-8h14", z.I, WEISS)) + z.kiste(29, -82, 24, 24, an ? (o.gruen ? GRUEN : INK) : WEISS, z.I) + z.zug("M-50,-32H50M-50,-22H50M-50,-12H50", z.I) + (an ? z.zug("M41,-106v-14M66,-92l12,-9M16,-106l-9,-12", z.A) : ""); } },
  "schrank-tueren": { zweck: "Schrank mit zwei Türen und Schild; offen, voll; ist er zu voll, schließt er nicht (klemmt), und ein Blatt schaut heraus", gruppe: "moebel", b: 260, h: 430, griff: "fest", werte: { offen: 0, voll: 1, klemmt: 0 },
    zeichne(z, o) {
      const u = Math.max(weich(klemm(o.offen)), 0.13 * klemm(o.klemmt) * (1 + 0.12 * Math.sin((o.f || 0) / 4))), k = klemm(o.klemmt); let s = z.kiste(-130, -430, 260, 418) + z.kiste(-112, -16, 28, 16, INK) + z.kiste(84, -16, 28, 16, INK) + z.kiste(-118, -372, 236, 344, u > 0.02 ? INK : WEISS, z.I), k2 = "";
      if (u > 0.02) for (let r = 0; r < 3; r++) { const y = -262 + r * 114; s += z.kiste(-118, y, 236, 8, WEISS, 0); let x = -112, i = 0; while (x < 100 && x < -112 + 226 * klemm(o.voll)) { const b = 14 + 16 * zufall(i + r * 17), h = 70 + 28 * zufall(i * 3 + r + 5); if (x + b > 114) break; s += z.kiste(x, y - h, b, h, zufall(i + r * 5) > 0.72 ? INK : WEISS, z.I) + (b > 20 ? z.zug(`M${x + 6},${y - h + 14}h${b - 12}`, z.I) : ""); x += b; i++; } }
      const w = u * 118 * RAD, B = 118, dx = B * Math.cos(w), dy = 26 * Math.sin(w);
      if (k > 0.5) k2 = z.gruppe(z.eck([[-8, -40], [44, -40], [44, 40], [-8, 40]]) + z.zug("M4,-24h28M4,-10h28M4,4h20", z.I), { x: -6, y: -206, dreh: 9 }) + z.eck([[-4, -96], [30, -92], [26, -70], [-6, -74]], WEISS, z.I) + z.eck([[-24, -318], [18, -324], [20, -306], [-22, -300]], WEISS, z.I);
      const tuer = v => z.eck([[v * 118, -372], [v * (118 - dx), -372 - dy], [v * (118 - dx), -28 + dy], [v * 118, -28]]) + (dx > 30 ? z.kiste(v * (118 - dx * 0.88) - 4, -214, 8, 34, INK, 0) : "");
      return s + (k > 0.5 ? tuer(-1) + k2 + tuer(1) : tuer(-1) + tuer(1)) + z.kiste(-130, -430, 260, 58) + (o.text ? z.text(o.text, 0, -401, 226, 40) : z.zug("M-40,-401H40", z.A));
    } },
  fahrregal: { zweck: "Regal auf Rollen, das nebenherfährt: drei Fächer mit Mappen, eine ragt heraus (griffbereit)", gruppe: "moebel", b: 250, h: 330, griff: "fest", faehrt: true, auf: [-124, -100, 100], werte: { fahrt: 0, griffbereit: 1 },
    zeichne(z, o) {
      const f = o.f || 0, v = klemm(o.fahrt), w = (o.weg || 0) + f * 14 * v, wa = v * Math.sin(f / 2.3) * 1.4; let s = z.kiste(-125, -330, 250, 296) + z.kiste(-113, -318, 226, 272, INK, 0);
      for (let r = 0; r < 3; r++) { const y = -232 + r * 92; s += z.kiste(-113, y, 226, 10, WEISS, z.I); let x = -108; for (let i = 0; x < 84; i++) { const b = 18 + 16 * zufall(i + r * 9 + 2), h = 58 + 18 * zufall(i * 2 + r * 4), raus = r === 1 && i === 4 && o.griffbereit > 0.5; if (r === 1 && i === 4 && !raus) { x += b; continue; } s += z.kiste(x, y - h - (raus ? 16 : 0), b, h + (raus ? 16 : 0), raus ? z.GRUEN : zufall(i + r * 6) > 0.7 ? INK : WEISS, z.I); x += b + 1; } }
      const rad = x => z.ring(x, -17, 17, INK) + z.ring(x, -17, 7, WEISS, 0) + z.gruppe(z.zug("M0,-6V6", z.I), { x, y: -17, dreh: w / 17 * 57 }); let d = ""; if (v > 0.1) for (let i = 0; i < 5; i++) { const t = (f * 26 + i * 71) % 260; if (t < 200) d += `M${-150 - t},${-290 + i * 58}h-${46 + 20 * (i % 2)}`; }
      return (d ? z.zug(d, z.A) : "") + z.gruppe(s + z.zug("M-90,-34V-20M90,-34V-20", z.A + 4), { dreh: wa }) + rad(-90) + rad(90);
    } },
  regalfach: { zweck: "ein Regalfach aus der Nähe, mit Schild am Brett (text); in die Lücke passt ein Ordner oder ein Stapel", gruppe: "moebel", b: 470, h: 210, griff: "fest", in: [-44, 130], werte: { schild: 1 },
    zeichne(z, o) {
      let s = z.kiste(-235, -210, 470, 180, z.RASTER), x = -227; for (let i = 0; x < -86; i++) { const b = 22 + 14 * zufall(i + 3), h = 112 + 26 * zufall(i + 12); s += z.kiste(x, -44 - h, b, h, i === 2 ? INK : WEISS, z.I) + z.kiste(x + 6, -44 - h + 16, b - 12, 34, WEISS, z.I); x += b + 1; } x = 92; for (let i = 0; x < 206; i++) { const b = 22 + 12 * zufall(i + 23), h = 116 + 24 * zufall(i + 32); s += z.kiste(x, -44 - h, b, h, WEISS, z.I) + z.kiste(x + 6, -44 - h + 16, b - 12, 34, i === 1 ? INK : WEISS, z.I); x += b + 1; }
      const u = weich(klemm(o.schild)); return [s, z.zug("M-235,-210V0M235,-210V0", z.A + 6) + z.kiste(-243, -44, 486, 44) + (o.text && u > 0.02 ? z.gruppe(z.kiste(-96, -17, 192, 34, z.GRUEN) + z.text(o.text, 0, 0, 180, 26), { y: -22, sx: misch(1.4, 1, u), sy: misch(1.4, 1, u) }) : "")];
    } },
  anschlagtafel: { zweck: "Anschlagtafel draußen auf zwei Pfosten mit kleinem Dach; Blätter hängt man mit haengt_auf daran", gruppe: "draussen", b: 380, h: 440, griff: "fest", an: [0, -270], auf: [-150], werte: {},
    zeichne: (z, o) => z.kiste(-158, -400, 18, 400, INK) + z.kiste(140, -400, 18, 400, INK) + z.kiste(-172, -392, 344, 246) + z.kiste(-158, -378, 316, 218, z.RASTER, z.I) + z.eck([[-200, -392], [200, -392], [172, -436], [-172, -436]], INK) + (o.text ? z.kiste(-90, -426, 180, 34, WEISS, 0) + z.text(o.text, 0, -409, 170, 26) : "") + z.ring(-144, -364, 3.4, INK, 0) + z.ring(144, -364, 3.4, INK, 0) },
  schaufenster: { zweck: "Schaufenster mit Markise und Schild; was darin steht, sieht man hinter der Scheibe", gruppe: "draussen", b: 460, h: 470, griff: "fest", in: [-96, 320], auf: [-470], werte: { schild: 1 },
    zeichne(z, o) {
      let m = ""; for (let i = 0; i < 9; i++) m += z.form(`M${-230 + i * 51},-410H${-179 + i * 51}V-372Q${-204.5 + i * 51},-346 ${-230 + i * 51},-372Z`, i % 2 ? INK : WEISS);
      return [z.kiste(-222, -410, 444, 410) + z.kiste(-196, -356, 392, 262), z.zug("M-196,-94V-356M196,-94V-356M-196,-94H196", z.A) + z.zug("M96,-330L20,-214M132,-318L82,-242M-160,-136L-130,-182", z.I) + z.kiste(-206, -96, 412, 16, INK) + z.kiste(-196, -66, 392, 46, WEISS, z.I) + z.kiste(-230, -462, 460, 52) + z.text(o.text, 0, -436, 420, 38) + m +
        (o.zettel ? z.gruppe(z.kiste(-78, -24, 156, 48) + z.text(o.zettel, 0, 0, 144, 36), { x: -96, y: -300, dreh: -4 }) : "")];
    } }
,
  sieb: { zweck: "großes Sieb mit Griff, von der Seite", gruppe: "geraete", b: 200, h: 110, griff: "henkel", an: [96, -92], werte: {},
    zeichne: z => z.form("M-78,-84H58C54,-30 30,0 -10,0S-74,-30 -78,-84Z", z.RASTER) + z.zug("M-70,-56H50M-56,-28H38M-44,-82L-30,-4M-10,-84V-2M26,-82L10,-4", 2) + z.zug("M58,-90H108", z.A + 9) + z.kiste(-86, -100, 152, 18) },
  kaffeemaschine: { zweck: "Kaffeemaschine mit Kanne; sie läuft (laeuft), die Kanne füllt sich", gruppe: "geraete", b: 170, h: 220, griff: "fest", an: [-30, -170], auf: [-220], werte: { laeuft: 0 },
    zeichne(z, o) {
      const u = klemm(o.laeuft), f = o.f || 0, h = 52 * u; let s = z.kiste(-85, -220, 170, 60, INK) + z.kiste(-85, -164, 52, 146, INK) + z.kiste(-85, -24, 170, 24, INK) + z.kiste(-66, -206, 78, 32, WEISS, 0) + z.zug("M-56,-190H2", z.I) + z.ring(48, -190, 9, z.GRUEN, z.I) + z.eck([[4, -160], [52, -160], [44, -146], [12, -146]], INK);
      s += z.eck([[-12, -106], [68, -106], [74, -28], [-18, -28]]) + (u > 0.02 ? z.eck([[-15 + 0.04 * (52 - h), -30 - h], [71 - 0.04 * (52 - h), -30 - h], [72, -30], [-16, -30]], INK, 0) : "") + z.zug("M70,-94H92V-48H74", z.A + 3) + z.kiste(-16, -118, 88, 12, INK);
      if (u > 0.02 && u < 0.98) s += z.zug(`M28,-146V${-34 - h}`, z.A + 1);
      return s + (u > 0.5 ? z.zug([0, 1].map(i => `M${100 + i * 20},${-120 - i * 8}q${8 * Math.sin(f / 8 + i)},-12 0,-24t0,-24`).join(""), z.I) : "");
    } }
,
  "zaun-quer": { zweck: "Gartenzaun von der Schmalseite; zwei reichen sich etwas darüber", gruppe: "draussen", b: 44, h: 176, griff: "fest", auf: [-176], werte: {},
    zeichne: z => z.eck([[-15, 0], [-15, -160], [0, -178], [15, -160], [15, 0]]) + z.kiste(-24, -136, 9, 24, INK) + z.kiste(-24, -56, 9, 24, INK) + z.zug("M-4,-152V-8", 2) },
  fassade: { zweck: "Amtsgebäude von vorn, oben steht ein Fenster offen; eine tabelle-lang am selben x hängt genau daraus herab", gruppe: "draussen", b: 620, h: 850, griff: "fest", werte: {},
    zeichne(z, o) {
      let s = z.kiste(-310, -850, 620, 850) + z.kiste(-322, -866, 644, 20, INK) + z.kiste(-310, -30, 620, 30, z.RASTER);
      for (const x of [-210, 210]) for (const y of [-660, -410, -170]) s += z.kiste(x - 46, y - 110, 92, 130) + z.zug(`M${x},${y - 110}v130M${x - 46},${y - 50}h92`, z.I) + z.kiste(x - 56, y + 18, 112, 12, INK);
      return s + z.kiste(-86, -804, 172, 154, INK) + z.eck([[-86, -804], [-138, -790], [-138, -636], [-86, -650]]) + z.eck([[86, -804], [138, -790], [138, -636], [86, -650]]) + z.kiste(-100, -652, 200, 14) + (o.text ? z.kiste(-120, -842, 240, 34, WEISS) + z.text(o.text, 0, -825, 220, 28) : "");
    } }
,
  /* ---- Dinge mit eigenem Ablauf: „aendert“ führt den Wert, die Handlung legt ihn auf ein Wort ---- */
  "zettel-am-telefon": { zweck: "Telefon klingelt (laut), der Zettel daneben hebt selbst ab (ab) und hält dem Hörer die Tabelle hin (zeigt)", gruppe: "papier", b: 400, h: 250, griff: "fest", werte: { laut: 0, ab: 0, zeigt: 0 },
    zeichne(z, o) {
      const u = klemm(o.ab), zu = weich(klemm(u * 2)), hoch = weich(klemm(u * 2 - 1)), t = weich(klemm(o.zeigt)), f = o.f || 0, laut = klemm(o.laut) * (1 - zu), bebt = laut > 0.05 ? 1.6 * Math.sin(f * 1.9) : 0;
      const H = [misch(misch(-8, -128, zu), 6, hoch), misch(misch(-62, -118, zu), -196, hoch)], hor = u >= 0.5 ? [H[0], H[1]] : [-128, -98];
      const horer = z.gruppe(z.eck([[-20, -64], [20, -64], [20, 64], [-20, 64], [-20, 36], [2, 36], [2, -36], [-20, -36]], INK) + z.zug("M11,-52V52", z.I, WEISS), { x: hor[0] + bebt, y: hor[1], dreh: misch(90, 12, hoch) });
      let tasten = ""; for (let i = 0; i < 9; i++) tasten += z.kiste(-128 + (i % 3) * 20, -58 + Math.floor(i / 3) * 17, 13, 10, INK, 0);
      const schnur = u >= 0.5 ? z.zug(`M-186,-20Q-226,${misch(-10, 14, hoch)} -150,-6Q${misch(-110, -70, hoch)},10 ${r1(hor[0] - 4)},${r1(hor[1] + 60)}`, z.A) : "";
      const apparat = z.eck([[-182, -78], [-74, -78], [-56, 0], [-200, 0]]) + z.kiste(-174, -58, 32, 26, WEISS, z.I) + tasten + z.kiste(-172, -88, 16, 14, INK) + z.kiste(-100, -88, 16, 14, INK);
      const wellen = laut > 0.05 ? z.zug([-1, 1].map(v => [0, 1].map(i => `M${-128 + v * (90 + i * 16)},${-114 - i * 7}Q${-128 + v * (102 + i * 18)},-90 ${-128 + v * (90 + i * 16)},${-68 + i * 7}`).join("")).join(""), z.A) : "";
      const R = [misch(142, 186, t), misch(-64, -146, t)], blatt = t > 0.02 ? z.gruppe(z.kiste(-44, -36, 88, 72) + z.kiste(-44, -36, 88, 18, INK) + z.zug("M-15,-18V36M15,-18V36M-44,0H44M-44,18H44", z.I), { x: R[0] + 6, y: R[1] - 34, sx: Math.max(t, 0.05), sy: Math.max(t, 0.05) }) : "";
      const kopf = z.eck([[16, -212], [112, -212], [134, -190], [134, -44], [16, -44]]) + z.zug("M112,-212V-190H134", z.I) + z.zug("M34,-86H116M34,-68H92", z.A) + z.ring(58, -152, 5, INK, 0) + z.ring(92, -152, 5, INK, 0) + (u > 0.6 ? z.form(`M62,-128Q75,${-126 + 6 * Math.abs(Math.sin(f / 4))} 88,-128Q75,${-112 + 8 * Math.abs(Math.sin(f / 4))} 62,-128Z`, INK, z.I) : z.zug(laut > 0.05 ? "M62,-122H88" : "M62,-126Q75,-114 88,-126", z.A));
      return schnur + apparat + wellen + (u < 0.5 ? horer : "") + glied(z, "M56,-48V-8", 15) + glied(z, "M96,-48V-8", 15) + z.eck([[40, -14], [66, -14], [66, 0], [36, 0]], INK) + z.eck([[86, -14], [112, -14], [116, 0], [86, 0]], INK) + glied(z, `M130,-104Q${r1(misch(154, 170, t))},${r1(misch(-84, -96, t))} ${r1(R[0])},${r1(R[1])}`, 15) + blatt + hand(z, R[0], R[1]) + kopf +
        (u >= 0.5 ? horer : "") + glied(z, `M20,-104Q${r1(misch(misch(-6, -40, zu), -30, hoch))},${r1(misch(misch(-88, -84, zu), -132, hoch))} ${r1(H[0])},${r1(H[1])}`, 15) + hand(z, H[0], H[1]);
    } },
  haeuserzeile: { zweck: "Straße mit neun Häusern; Haus um Haus tritt zurück (weg 0 bis 8), bis eines übrig bleibt; das Wort hängt über der Straße und bleibt über dem letzten", gruppe: "gross", b: 1240, h: 470, griff: "fest", werte: { weg: 0 },
    zeichne(z, o) {
      const n = klemm(o.weg, 0, 8), reihe = [3, 7, 0, 8, 1, 6, 4, 2], bleibt = 5, X = i => -544 + i * 136;
      const haus = (i, u) => {
        const h = [150, 190, 130, 214, 160, 176, 204, 140, 184][i], art = i % 3, k = 1 - 0.42 * u, F = u > 0.5 ? z.RASTER : WEISS, y0 = -h;
        let s = z.kiste(-58, y0, 116, h, F) + (art === 0 ? z.eck([[-66, y0], [0, y0 - 62], [66, y0]], F) : art === 1 ? z.kiste(-66, y0 - 16, 132, 18, INK) : z.eck([[-66, y0], [-42, y0 - 46], [42, y0 - 46], [66, y0]], INK));
        const offen = u > 0.5 ? WEISS : INK; let fe = ""; for (let y = y0 + 22; y < -96; y += 52) for (const x of [-38, 10]) fe += z.kiste(x, y, 28, 32, offen, z.I);
        s += fe + (i === bleibt ? z.kiste(-14, -56, 28, 56, z.GRUEN === WEISS ? INK : z.GRUEN) : z.kiste(-14, -56, 28, 56, offen, z.I));
        return z.gruppe(s, { x: X(i), y: -86 * u, sx: k, sy: k });
      };
      const U = i => { const p = reihe.indexOf(i); return p < 0 ? 0 : weich(klemm(n - p)); }, alle = [...Array(9).keys()];
      const s = alle.filter(i => U(i) > 0.5).map(i => haus(i, U(i))).join("") + alle.filter(i => U(i) <= 0.5).map(i => haus(i, U(i))).join(""), x = misch(0, X(bleibt), weich(n / 8));
      return s + (o.text ? z.zug(`M${r1(x - 60)},-388L${r1(x)},-424L${r1(x + 60)},-388`, z.I) + z.kiste(x - 112, -388, 224, 66) + z.text(o.text, x, -354, 200, 48) : "");
    } },
  "mensch-umriss": { zweck: "Umriss eines Menschen, wird mit jeder Angabe bestimmter (da 0 bis 3): erst Umriss, dann Körper, Gesicht, Brille", gruppe: "gross", b: 190, h: 430, griff: "fest", werte: { da: 0 },
    zeichne(z, o) {
      const n = Math.round(klemm(o.da, 0, 3)), g = 4.5 * z.k, q = MENSCH.stelle({ x: 0, y: 0, g, blick: 0, strich: z.A, augen: "punkt", mund: "ruhig", beine: MENSCH.stand(0, 0, 0, g), arme: [{}, {}], lid: n > 1 ? MENSCH.lid(o.f || 0, 4) : 0 }), K = q.kopf, r = 5.6 * g;
      const strichel = `stroke-dasharray="${r1(2.4 * g)} ${r1(2 * g)}"`, kopf = `<circle cx="${r1(K[0])}" cy="${r1(K[1])}" r="${r1(14.2 * g)}" fill="${n ? WEISS : PAPIER}" stroke="${n ? INK : "none"}" stroke-width="${z.A}"/>`;
      if (!n) return `<g ${strichel}>${q.svg.replace(/fill="#(fff|FFF|ffffff|FFFFFF)"/g, `fill="${PAPIER}"`)}</g>` + `<circle cx="${r1(K[0])}" cy="${r1(K[1])}" r="${r1(11 * g)}" fill="${PAPIER}"/>` + z.text("?", K[0] / z.k, K[1] / z.k, 60, 74);
      if (n === 1) return q.svg + `<circle cx="${r1(K[0])}" cy="${r1(K[1])}" r="${r1(11 * g)}" fill="${WEISS}"/>`;
      return q.svg + (n > 2 ? [-1, 1].map(v => `<circle cx="${r1(K[0] + v * 5.3 * g)}" cy="${r1(K[1] - 1.8 * g)}" r="${r1(4.6 * g)}" fill="none" stroke="${INK}" stroke-width="${z.A}"/>`).join("") + `<path d="M${r1(K[0] - 0.7 * g)},${r1(K[1] - 1.8 * g)}h${r1(1.4 * g)}" stroke="${INK}" stroke-width="${z.A}" fill="none"/>` : "");
    } },
  "konfetti-tabelle": { zweck: "leere Tabelle; Konfetti sinkt und landet Stück für Stück in den Kästchen (faellt)", gruppe: "papier", b: 420, h: 300, griff: "fest", werte: { faellt: 0 },
    zeichne(z, o) {
      const u = klemm(o.faellt), kopf = 40, sp = 5, ze = 4, B = 84, H = 65; let s = z.kiste(-210, -300, 420, 300) + z.kiste(-210, -300, 420, kopf, INK) + (o.spalten || []).map((t, i) => z.text(t, -168 + i * B, -280, B - 10, 28, { farbe: WEISS })).join(""), d = "";
      for (let i = 1; i < sp; i++) d += `M${-210 + i * B},-260V0`; for (let i = 1; i < ze; i++) d += `M-210,${-260 + i * H}H210`; s += z.zug(d);
      const formen = [[[-13, -13], [13, -13], [13, 13], [-13, 13]], [[0, -16], [15, 12], [-15, 12]], [[-19, -7], [19, -7], [19, 7], [-19, 7]], [[-16, 0], [0, -14], [16, 0], [0, 14]]];
      for (let i = 0; i < sp * ze; i++) {
        const platz = (i * 7) % 20, x = -168 + B * (platz % sp), y = -260 + H * (Math.floor(platz / sp) + 0.5), t = klemm(u * 1.9 - 0.9 * zufall(i + 5)), v = 1 - Math.pow(1 - t, 1.6), schwank = Math.sin(t * 9 + i) * 34 * (1 - t);
        s += z.gruppe(z.eck(formen[i % 4], i === 11 ? z.GRUEN : [INK, WEISS, z.RASTER][i % 3], z.I), { x: x + schwank + (zufall(i + 31) - 0.5) * 90 * (1 - v), y: misch(-430 - 210 * zufall(i + 17), y, v), dreh: (1 - v) * 420 * (zufall(i + 9) - 0.5), sy: t < 1 ? 0.35 + 0.65 * Math.abs(Math.cos(t * 11 + i)) : 1 });
      }
      return s;
    } },
  jahresbaum: { zweck: "Baum geht durch das Jahr (jahr 0 bis 3): blüht, trägt Laub, wirft es ab, steht im Schnee", gruppe: "draussen", b: 420, h: 500, griff: "fest", werte: { jahr: 0 },
    zeichne(z, o) {
      const j = klemm(o.jahr, 0, 3), bluete = klemm(1 - j * 1.6), laub = weich(klemm(j * 1.6 - 0.2)), fall = klemm((j - 1.3) / 1.05), schnee = weich(klemm(j - 2.15, 0, 0.8) / 0.8), f = o.f || 0;
      const aeste = [[0, -190, -120, -300], [0, -210, 124, -316], [0, -230, -52, -416], [0, -240, 60, -440], [-66, -237, -176, -250], [70, -262, 182, -262], [-34, -330, -130, -390], [36, -340, 140, -392]];
      let s = z.form("M-30,0C-18,-60 -16,-120 -14,-200L0,-244L14,-200C16,-120 18,-60 32,0Z", INK) + z.zug(aeste.map(([a, b, c, d]) => `M${a},${b}Q${(a + c) / 2 + (c > 0 ? 8 : -8)},${(b + d) / 2 + 14} ${c},${d}`).join(""), z.q(13));
      const blatt = (x, y, w, k, fuell) => z.gruppe(z.form("M0,0C-16,-12 -16,-34 0,-48C16,-34 16,-12 0,0Z", fuell, z.I) + z.zug("M0,-4V-32", z.I), { x, y, dreh: w, sx: k, sy: k }), PL = [];
      for (const [i, [a, b, c, d]] of aeste.entries()) for (let m = 0; m < 5; m++) { const t = 0.42 + m * 0.145; PL.push([misch(a, c, t) + (zufall(i * 9 + m) - 0.5) * 26, misch(b, d, t) + (zufall(i * 7 + m + 50) - 0.5) * 30, (zufall(i * 5 + m + 90) - 0.5) * 220, i * 5 + m]); }
      let boden = "", oben = "";
      for (const [x, y, w, i] of PL) {
        const t = klemm(fall * 2.2 - 1.2 * zufall(i + 3)), liegt = -4 - 8 * zufall(i + 71), zx = x * 1.05 + (zufall(i + 41) - 0.5) * 60, k = 0.95 * laub * (t >= 1 ? 1 - schnee : 1); if (k < 0.04) continue;
        const e = blatt(misch(x, zx, t) + Math.sin(t * 8 + i) * 26 * t * (1 - t) * 2, misch(y, liegt, t * t), misch(w + 3 * Math.sin(f / 16 + i), 90 + 20 * (zufall(i + 13) - 0.5), t), k, i % 5 === 0 ? z.RASTER : WEISS); if (t > 0.98) boden += e; else oben += e;
      }
      if (bluete > 0.03) for (const [x, y, , i] of PL) { if (i % 5 === 1) continue; const r = 15 * weich(bluete); oben += z.gruppe([0, 1, 2, 3, 4].map(a => z.ring(11 * Math.cos(a * 72 * RAD), 11 * Math.sin(a * 72 * RAD), 8, WEISS, z.I)).join("") + z.ring(0, 0, 5, INK, 0), { x, y, sx: r / 15, sy: r / 15 }); }
      if (schnee > 0.02) {
        oben += aeste.filter((_, i) => i !== 2 && i !== 3).map(([a, b, c, d]) => { const t0 = 0.45, X = misch(a, c, t0), Y = misch(b, d, t0) + 6; return z.form(`M${X},${Y - 8}Q${(X + c) / 2},${(Y + d) / 2 - 10 - 26 * schnee} ${c},${d - 6}Q${(X + c) / 2},${(Y + d) / 2 + 4} ${X},${Y - 8}Z`, WEISS, z.I); }).join("");
        boden += z.form(`M-190,0Q-150,${-26 * schnee} -90,${-22 * schnee}Q0,${-44 * schnee} 84,${-24 * schnee}Q150,${-28 * schnee} 194,0Z`, WEISS);
        let fl = ""; for (let i = 0; i < 14; i++) { const y = -500 + ((f * 2.2 + 500 * zufall(i + 7)) % 500), x = -210 + 420 * zufall(i + 27) + 8 * Math.sin(f / 14 + i); if (y < -40) fl += z.gruppe(z.zug("M-6,0H6M-3,-5L3,5M3,-5L-3,5", z.I), { x, y, sx: schnee, sy: schnee }); } oben += fl;
      }
      return s + boden + oben;
    } },
  durchlass: { zweck: "Steinbrücke von der Schmalseite über einem Bach; was dahinter vorbeifährt, verschwindet. Vor das Schiff, hinter das Wasser stellen", gruppe: "draussen", b: 420, h: 300, griff: "fest", auf: [-300], werte: {},
    zeichne(z) {
      let d = ""; for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { const x = -190 + i * 84 + (r % 2 ? 40 : 0); if (x < 186 && x > -186) d += `M${x},${-46 - r * 46}v-46`; }
      return z.kiste(-196, -230, 392, 230) + z.zug("M-196,-46H196M-196,-92H196M-196,-138H196M-196,-184H196" + d, z.I) + z.kiste(-214, -250, 428, 24, INK) + z.zug("M-196,-250V-306M-98,-250V-306M0,-250V-306M98,-250V-306M196,-250V-306", z.A + 3) + z.zug("M-206,-306H206", z.A + 6);
    } },
  grundriss: { zweck: "Grundriss mit drei Zimmern, wird Strich für Strich gezeichnet (gezeichnet), dann ein Schloss an der Tür (schloss); echte Kartons ziehen ein (kartons 0 bis 5)", gruppe: "papier", b: 440, h: 270, griff: "fest", werte: { gezeichnet: 1, schloss: 1, kartons: 0 },
    /* die Striche in der Reihenfolge, in der sie entstehen; spitze(u) sagt, wo der Stift ist */
    striche: [[[214, -170], [214, -6], [-214, -6], [-214, -264], [214, -264], [214, -238]], [[-60, -264], [-60, -196]], [[-60, -140], [-60, -6]], [[-60, -132], [40, -132]], [[96, -132], [214, -132]]],
    spitze(u) {
      const S = this.striche, L = S.map(p => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0)), alle = L.reduce((a, b) => a + b, 0); let rest = klemm(u) * alle;
      const fertig = []; let ort = S[0][0];
      for (const p of S) { if (rest <= 0) break; const z = [p[0]]; for (let i = 1; i < p.length && rest > 0; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), t = Math.min(rest / l, 1); z.push([misch(p[i - 1][0], p[i][0], t), misch(p[i - 1][1], p[i][1], t)]); rest -= l; } fertig.push(z); ort = z[z.length - 1]; }
      return { ort, fertig };
    },
    zeichne(z, o) {
      const { fertig } = this.spitze(o.gezeichnet), n = klemm(o.kartons, 0, 5), schl = klemm(o.schloss);
      let s = z.zug(fertig.map(p => "M" + p.map(q => q.map(r1).join(",")).join("L")).join("") || "M0,0", z.q(8));
      const ziel = [[-160, -70, 62], [-150, -190, 74], [-6, -66, 66], [136, -66, 58], [20, -204, 70]], tuer = [[214, -204], [68, -126], [-60, -168]];
      const weg = { 0: [tuer[0], [60, -200], [-60, -168], [-120, -150]], 1: [tuer[0], [60, -200], [-60, -168]], 2: [tuer[0], [90, -196], [68, -132]], 3: [tuer[0], [96, -196], [68, -132], [84, -100]], 4: [tuer[0]] };
      for (let i = 0; i < 5; i++) { const t = klemm(n - i); if (t <= 0) continue; const p = [[330, -204], ...weg[i], ziel[i]], L = p.slice(1).map((q, j) => Math.hypot(q[0] - p[j][0], q[1] - p[j][1])), g = L.reduce((a, b) => a + b, 0); let r = weich(t) * g, j = 0; while (j < L.length - 1 && r > L[j]) { r -= L[j]; j++; } const x = misch(p[j][0], p[j + 1][0], r / L[j]), y = misch(p[j][1], p[j + 1][1], r / L[j]), b = ziel[i][2]; s += z.gruppe(z.kiste(-b / 2, -b * 0.4, b, b * 0.8, i === 1 ? INK : WEISS) + z.zug(`M${-b / 2},0H${b / 2}`, z.A, i === 1 ? WEISS : INK) + z.kiste(-b * 0.12, -b * 0.1, b * 0.24, b * 0.2, i === 1 ? INK : WEISS, z.I), { x, y, dreh: [4, -3, 6, -5, 2][i] }); }
      if (schl > 0.02 && klemm(o.gezeichnet) > 0.98) s += z.gruppe(z.zug("M-9,-6V-18Q-9,-30 0,-30Q9,-30 9,-18V-6", z.A) + z.kiste(-16, -8, 32, 28, z.GRUEN === WEISS ? INK : z.GRUEN), { x: 214, y: -152, sx: weich(schl), sy: weich(schl) });
      return s;
    } }
});
}
