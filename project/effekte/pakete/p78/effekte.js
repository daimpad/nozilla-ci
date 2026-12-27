/* Paket 78: Strategie, Hackathon und Karte (898 bis 919 ohne die Motive mit Tieren, die stehen in Paket 79).
   Dinge kommen aus den Requisiten (kern/requisiten-*.js), Personen aus MENSCH, große Hände aus handZeichnen. */
"use strict";
{
const TEXTE = { rathaus: "RATHAUS", kreis: ["ANALYSE", "ZIELE", "UMSETZUNG", "PRÜFUNG"], zwei: ["HANDELN", "ZIEL"], nummern: ["1", "2", "3", "4"], nadeln: ["BELEGT", "ERKANNT", "UNKLAR"], wort1: "HACK", wort2: "MARATHON", plan: "WOCHENPLAN", pult: ["BEDEUTUNG", "ART", "ANZAHL", "PFLICHT"], gummi: "DIGITALER", schichten: ["KULTUR", "STRUKTUREN", "ABLÄUFE"], papier: "ZIEL", eintraege: ["WEBSEITE", "KARTE", "FÖRDERUNG", "NETZWERK"], kabel: "6" };
const weich = MENSCH.weich, gleit = (f, ab, n) => weich(anteil(f, ab, n)), PI = Math.PI;
const an = (x, y, innen, dreh = 0, sx = 1, sy = sx) => `<g transform="translate(${r1(x)} ${r1(y)})${dreh ? ` rotate(${r1(dreh)})` : ""}${sx !== 1 || sy !== 1 ? ` scale(${sx.toFixed(3)} ${sy.toFixed(3)})` : ""}">${innen}</g>`;
const rand = (fuell, w) => `fill="${fuell}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const linie = (d, w = 5, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const eck = (x, y, b, h, fuell = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(b, 0))}" height="${r1(Math.max(h, 0))}" ${w ? rand(fuell, w) : `fill="${fuell}"`}/>`;
const viel = (p, fuell = WEISS, w = 5) => `<polygon points="${ecken(p)}" ${rand(fuell, w)}/>`;
const PUNKTE = "url(#requisit-raster)", BLANK = requisitStift(1, { nah: true });
const wort = (t, x, y, b, h, o) => BLANK.text(t, x, y, b, h, o);
/* Ein Requisit am Fußpunkt (x, y) im Maßstab k */
const D = (name, x, y, k, o = {}, dreh = 0, sx = 1, sy = sx) => { const r = REQUISIT[name], s = r.zeichne(requisitStift(k, { nah: true, name, gruen: !!o.gruen }), { ...r.werte, ...o }); return an(x, y, Array.isArray(s) ? s.join("") : s, dreh, sx, sy); };
/* Ausschwingen nach einem Stoß in Bild ab */
const feder = (f, ab, weit, dauer = 14, tempo = .55) => f < ab ? 0 : weit * Math.exp(-(f - ab) / dauer) * Math.cos((f - ab) * tempo);
/* Die erste Fassung in varianten ist die Grundfassung; bild() bekommt für sie den leeren Namen */
const motiv = (n, bild, mehr = {}) => ({ n, baue(el, v = "") { el.innerHTML = `<defs>${requisitStift.defs}</defs><g></g>`; this.g = el.lastChild; this.v = v === Object.keys(mehr.varianten || {})[0] ? "" : v; }, zeige(f) { this.g.innerHTML = bild(f, this.v); }, ...mehr });
const person = p => MENSCH.zeichne({ beine: p.beine || MENSCH.stand(p.x, p.y, p.blick || 0, p.g), lid: 0, ...p });

/* ---- 898 Das große Rathaus senkt sich aufs Dorf ---- */
const LAND = 112;
const p78Dorf = motiv(210, f => {
  const y = mische(-60, 868, anteil(f, 30, LAND - 30) ** 1.35), druck = Math.min(1, Math.max(.05, (868 - y) / 236)), stoss = (ab, w) => feder(f, LAND + ab, w, 9, .7);
  const haus = (x, k, s) => D("haus", x, 868, k, { licht: 2 }, s * (f < LAND ? 0 : 5 * weich(anteil(f, LAND, 4)) + stoss(4, 5)));
  return NATUR.platte(90, 1830, 868, { tiefe: 70, dicke: 20 }) + NATUR.wolke(330, 260, 230, { form: 1 }) + NATUR.wolke(1600, 200, 280) + D("baum", 200, 862, .75, {}, -1.5 * stoss(6, 4)) + haus(410, .72, -1) + haus(1520, .8, 1) + D("baum", 1740, 862, .85, {}, stoss(6, 4)) +
    D("ratshaus", 960, 868, .55, { form: "giebel", offen: f > 20 ? 1 : 0, licht: 5 }, 0, 1 + .22 * (1 - druck), druck) + (y > -40 ? D("ratshaus", 960, y + stoss(0, 5) * (f > LAND ? 1 : 0), 1.62, { form: "turm", text: TEXTE.rathaus, licht: 0 }) : "") +
    (f > LAND + 12 ? an(672, 862, D("fahne", 0, 0, 1.5, { gruen: true }, 0), mische(-88, -38, gleit(f, LAND + 12, 10)) + feder(f, LAND + 22, 9, 16, .4)) : "") +
    (f > LAND && f < LAND + 22 ? [-1, 1].map(s => [0, 1, 2].map(i => { const u = anteil(f, LAND, 22), x = 960 + s * (345 + (60 + 34 * i) * Math.sqrt(u)); return linie(`M${r1(x)},${r1(852 - 26 * i * u)}h${s * 26 * (1 - u) + s}`, 6); }).join("")).join("") : "");
});

/* ---- 899 Kreislauf: Die Linie schließt sich, drei gehen darauf in die nächste Runde ---- */
const RX = 600, RY = 215, KX = 960, KY = 575, ell = w => [KX + RX * Math.cos(w), KY + RY * Math.sin(w)];
const ring = (von, bis) => { const n = Math.max(2, Math.ceil(Math.abs(bis - von) / .06)); return Array.from({ length: n + 1 }, (_, i) => ell(von + (bis - von) * i / n)); };
const p78Kreislauf = motiv(330, function (f, v) {
  if (v === "zwei-runden") {
    /* Ein Pfeil läuft im Kreis durch eine Karte; dann wird der Kreis größer und führt auch durch die zweite */
    const gross = gleit(f, 120, 40), r = mische(170, 300, gross), cy = 170 + r, w = -PI / 2 + PI2 * (f < 120 ? f / 80 : 1.5 + (f - 120) / 110), sp = [960 + r * Math.cos(w), cy + r * Math.sin(w)], schweif = Array.from({ length: 30 }, (_, i) => { const q = w - .1 - i * .055; return [960 + r * Math.cos(q), cy + r * Math.sin(q)]; });
    const karte = (t, x, y, gr, s = 1) => an(x, y, eck(-190, -56, 380, 112, gr ? GRUEN : WEISS, 6) + wort(t, 0, 0, 330, 74), 0, s);
    return `<circle cx="960" cy="${r1(cy)}" r="${r1(r)}" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="2 18" stroke-linecap="round"/>` + linie("M" + ecken(schweif), 16) + an(...sp, viel([[34, 0], [-22, -30], [-22, 30]], INK), w * 180 / PI + 90 + 6) + karte(TEXTE.zwei[0], 960, 170, false) + (gross > .02 ? karte(TEXTE.zwei[1], 960, 770, true, haus(Math.min(1, gross * 1.2))) : "");
  }
  const zu = gleit(f, 0, 100), P = zu < .25 ? [] : ring(-PI, -PI + PI2 * (zu - .25) / .75), herein = [[-40, KY], [KX - RX, KY]], ein = Math.min(1, zu / .25), kopfzug = zu < 1 ? "M" + ecken([herein[0], [mische(-40, KX - RX, ein), KY]]) : f < 112 ? "M" + ecken([[mische(-40, KX - RX, gleit(f, 100, 12)), KY], herein[1]]) : "", d = kopfzug + (P.length ? "M" + ecken(P) : "");
  const schilder = TEXTE.kreis.map((t, i) => { const u = haus(anteil(f, 30 + i * 20, 10)), [x, y] = [[960, KY - 118], [1335, KY], [960, KY + 118], [585, KY]][i]; return u <= 0 ? "" : an(x, y, eck(-172, -44, 344, 88, WEISS, 5) + wort(t, 0, 0, 312, 60), 0, u); }).join("");
  const leute = f < 104 ? [] : [["pilzkopf", 0], ["cornrows", 1], ["wellen", 2]].map(([wer, i]) => {
    const w0 = -PI * .97 + i * -.42, bis = w0 + 2.6, ab = 112, n = 26, punkte = Array.from({ length: n + 1 }, (_, j) => ell(w0 + (bis - w0) * j / n)), blicke = punkte.slice(1).map((p, j) => { const dx = p[0] - punkte[j][0], dy = p[1] - punkte[j][1]; return (Math.atan2(dx, dy) * 180 / PI + 360) % 360; });
    const s = MENSCH.weg(f, { punkte, blicke, ab: ab + i * 4, g: 2.7, takt: 11, schritt: 20 }), da = haus(anteil(f, 104, 8));
    return [s.y, an(0, 0, person({ g: 2.7, wer, saat: 3 + i, mund: "froh", ...s, y: s.y - (1 - da) * 0 }))];
  }).sort((a, b) => a[0] - b[0]);
  return linie(d, 26) + linie(d, 14, GRUEN) + schilder + leute.map(l => l[1]).join("");
}, { varianten: { vier: "vier Stationen, drei Personen gehen in die nächste Runde", "zwei-runden": "erst der kleine Kreis durch Handeln, dann der große auch durch Ziel" } });

/* ---- 900 Vier Kacheln: vier Personen, jede in ihrem Bild ---- */
const VIER = [["wellen", 292, 32], ["locs", 40, 318], ["bob", 318, 68], ["tolle", 75, 300]];
const p78Kacheln = motiv(200, (f, v) => VIER.map(([wer, a, b], i) => {
  const x = 78 + i * 446, B = 426, u = haus(anteil(f, i * 7, 12)), mitte = x + B / 2, kurz = (p, q, t) => p + (((q - p + 540) % 360) - 180) * t, g = 6.6;
  let blick = kurz(a, b, gleit(f, 78 + i * 9, 12)); if (v === "gleich") blick = kurz(a, 45, gleit(f, 56 + i * 11, 12)); if (v === "nummern") blick = kurz(a, 0, gleit(f, 40, 12));
  const hebt = v === "nummern" ? gleit(f, 58 + i * 13, 13) : 0, y = 1010, H0 = 640, q = [mitte, mische(1010, 716, hebt)], arme = hebt > 0 ? [0, 1].map(s => ({ von: { winkel: [6, 8] }, nach: { zu: [mitte + (s ? 74 : -74), 716], hand: "faust", haelt: true }, t: hebt })) : [{ winkel: [6, 8] }, { winkel: [6, 8] }];
  const P = MENSCH.stelle({ x: mitte, y, g, blick, wer, saat: 2 + i * 3, lid: MENSCH.lid(f, 2 + i * 3), beine: MENSCH.stand(mitte, y, 0, g), arme, mund: v === "gleich" && f > 100 ? "froh" : "gerade" });
  const karte = hebt > 0 ? eck(q[0] - 74, q[1] - 76, 148, 150, WEISS, 5) + wort(TEXTE.nummern[i], q[0], q[1] - 6, 118, 118) : "";
  return `<clipPath id="p78k${i}"><rect x="${x}" y="190" width="${B}" height="${r1(H0 * u)}"/></clipPath>` + (u <= 0 ? "" : eck(x, 190, B, H0 * u, WEISS, 0) + `<g clip-path="url(#p78k${i})">${P.svg}${karte}${hebt > .6 ? P.haende.map((h, s) => `<circle cx="${r1(h[0])}" cy="${r1(h[1])}" r="15" ${rand(WEISS, 5)}/>`).join("") : ""}</g>` + `<rect x="${x}" y="190" width="${B}" height="${r1(H0 * u)}" fill="none" stroke="${INK}" stroke-width="7"/>`);
}).join(""), { varianten: { verschieden: "jede Person schaut in eine andere Richtung", gleich: "alle vier wenden sich in dieselbe Richtung", nummern: "jede Person hält ein Blatt mit einer Nummer hoch" } });

/* ---- 901 Drei Nadeln: eine sitzt, eine wippt, eine geht umher und klopft ---- */
const NADEL = 124 * 2, HAUS_A = [962, 700], HAUS_B = [1511, 700];
function nadelweg(f) {
  /* Gehen: um die Spitze kippen, dann schwingt die Spitze nach vorn; der Kopf läuft gleichmäßig. Gibt [Spitze x, hoch, Winkel] */
  const von = 1160, n = 3, L = (1312 - von) / n, takt = 30, t = f - 172;
  if (t < 0) return [von, 0, 0]; if (t >= n * takt) return [1312, 0, 0];
  const i = Math.floor(t / takt), u = t / takt - i, W0 = Math.asin(L / 2 / NADEL) * 180 / PI, rein = i === 0 ? 0 : -W0, raus = i === n - 1 ? 0 : -W0;
  if (u < .5) return [von + i * L, 0, mische(rein, W0, weich(u * 2))];
  const s = weich(u * 2 - 1), x = von + i * L + L * s; return [x, 26 * Math.sin(PI * s), mische(W0, raus, s)];
}
const p78Nadeln = motiv(340, f => {
  const faellt = (ab, x, y) => y - 420 * (1 - anteil(f, ab, 9)) ** 2, da = ab => f >= ab, stich = (ab) => feder(f, ab + 9, 5, 7, .9);
  const nadel = (x, y, w, o) => D("stecknadel", x, y, 2, o, w), zeile = (t, x, y, ab) => { const u = haus(anteil(f, ab, 12)); return u <= 0 ? "" : an(x, y, eck(-120, -36, 240, 72, WEISS, 5) + wort(t, 0, 0, 208, 50), 0, u); };
  const puls = da(40) ? 1 + .1 * Math.sin((f - 40) / 6) * Math.min(1, (f - 40) / 10) : 1, haeuser = [HAUS_A, HAUS_B].map(([x, y], i) => { const k = i ? feder(f, 296, 4, 8, 1.1) + feder(f, 312, 4, 8, 1.1) : feder(f, 142, 4, 8, 1.1) + feder(f, 158, 4, 8, 1.1); return an(x, y, eck(-66, -236, 132, 236, WEISS, 6) + viel([[-84, -230], [0, -306], [84, -230]], INK) + eck(-18, -64, 36, 64, INK, 0) + [-40, 12].map(a => eck(a, -196, 28, 38, INK, 0) + eck(a, -132, 28, 38, INK, 0)).join(""), k); }).join("");
  const klopft = (ab, s) => s * 20 * (Math.sin(PI * anteil(f, ab, 14)) ** 2 + Math.sin(PI * anteil(f, ab + 16, 14)) ** 2);
  const [gx, gh, gw] = nadelweg(f), w3 = gw + klopft(134, -1) + klopft(288, 1);
  return D("ortskarte", 960, 838, 1.42, {}) + eck(886, 390, 150, 150, WEISS, 0) + haeuser +
    (da(8) ? nadel(472, faellt(8, 472, 470), stich(8), { gruen: true }) + (puls !== 1 ? `<circle cx="472" cy="222" r="${r1(48 + 16 * (puls - 1) * 10)}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="3 15" stroke-linecap="round"/>` : "") : "") + zeile(TEXTE.nadeln[0], 472, 530, 26) +
    (da(58) ? nadel(745, faellt(58, 745, 470), f < 67 ? 0 : 13 * Math.sin((f - 67) / 5.5) * Math.min(1, (f - 67) / 14), { kopf: "raster" }) : "") + zeile(TEXTE.nadeln[1], 745, 530, 76) +
    (da(106) ? nadel(gx, f < 116 ? faellt(106, gx, 700) : 700 - gh, f < 134 ? stich(106) : w3, { kopf: "leer" }) : "") + zeile(TEXTE.nadeln[2], 1236, 760, 124);
});

/* ---- 903 HACK und MARATHON schieben sich zu HACKATHON zusammen ---- */
const BR = 150, OBEN = 560, UNTEN = 838;
const p78Klotz = (() => {
  const h = [], m = [...TEXTE.wort2], ziel = i => 960 + (i - 4) * BR;
  const flug = (f, ab, von, nach) => { const u = anteil(f, ab, 20), h0 = 120; return [mische(von[0], nach[0], u), mische(von[1], nach[1], u) - 4 * h0 * u * (1 - u) - (0), 360 * u * -.25]; };
  return motiv(250, f => {
    const a = gleit(f, 0, 34), stoesst = gleit(f, 46, 60), k = 1.3; let s = eck(120, OBEN, 1700, 18, INK, 0) + eck(300, UNTEN, 1700, 18, INK, 0);
    /* HACK kommt von links und bleibt stehen, MARATHON drückt von rechts nach; M, A und R springen heraus */
    const hx = i => mische(ziel(i) - 1000, ziel(i), a), rest = [46, 66, 86], n = rest.reduce((p, ab) => p + gleit(f, ab + 6, 14), 0), kl = (t, x, y, w = 0, gr) => D("klotz", x, y, k, { text: t, gruen: gr }, w);
    const reihe = [...TEXTE.wort1].map((t, i) => [hx(i), kl(t, hx(i), OBEN)]);
    m.forEach((t, i) => { const x0 = ziel(4) + (i - n) * BR + (1 - a) * 1500 + (f < 46 ? 0 : 0); if (i >= 3) { reihe.push([x0, kl(t, x0, OBEN)]); return; }
      if (f < rest[i]) { reihe.push([x0, kl(t, x0, OBEN)]); return; }
      const wisch = 1960 * gleit(f, 156, 44), p = flug(f, rest[i], [ziel(4), OBEN], [760 + i * 200, UNTEN]), sx = Math.max(p[0], wisch > 0 ? 120 + wisch + (i + .5) * BR * .92 : 0); if (sx < 2100) h[i] = [sx, kl(t, sx, p[1], f < rest[i] + 20 ? p[2] * (1 - anteil(f, rest[i], 20)) * 4 : 0)]; else h[i] = [0, ""]; });
    s += reihe.sort((p, q) => q[0] - p[0]).map(r => r[1]).join("") + (f >= 46 ? h.filter((q, i) => q && f >= rest[i]).sort((p, q) => q[0] - p[0]).map(q => q[1]).join("") : "");
    if (f > 128 && f < 240) { const x = f < 156 ? mische(-420, 90, gleit(f, 128, 28)) : f < 200 ? 90 + 1960 * gleit(f, 156, 44) : mische(2050, -500, gleit(f, 204, 36)); s += an(x, UNTEN - 78, handZeichnen({ x: 0, y: 0, g: .62, haltung: "flach", ansicht: "ruecken", dreh: 90, an: "mitte", arm: 3600 }).ganz); }
    return s;
  });
})();

/* ---- 904 Der Topf ist breiter als der Herd ---- */
const p78Topf = motiv(240, f => {
  const w = f / 60 * PI2, tx = 1110, oben = 868 - 214 * 1.45, wack = 1.6 * Math.sin(w - .6), rund = (r, p = 0) => [r * Math.cos(w + p), .22 * r * Math.sin(w + p)], topf = [];
  const [lx, ly] = rund(150), spitze = [tx + lx, oben - 170 + ly], stiel = [tx - 300 + lx * .22, oben - 306 + ly * .5], G0 = 5.4, px = 668, FU = 868 - 91 * 1.9;
  const auf = (a, b, t) => [mische(a[0], b[0], t), mische(a[1], b[1], t)], P = MENSCH.stelle({ x: px, y: FU, g: G0, blick: 90, wer: "tolle", saat: 5, lid: MENSCH.lid(f, 5), beine: MENSCH.stand(px, FU, 90, G0), lehne: 13 + 3 * Math.cos(w), huefte: [1.5 * Math.cos(w), 1], kopf: { neig: 6 }, mund: "gepresst", brauen: "sorge", arme: [{ zu: auf(stiel, spitze, .07), hand: "faust", haelt: true }, { zu: auf(stiel, spitze, .24), hand: "faust", haelt: true }], ding: "@@" });
  const loeffel = `<path d="M${ecken([stiel])}L${ecken([spitze])}" ${rand("none", 26)}/><path d="M${ecken([stiel])}L${ecken([spitze])}" fill="none" stroke="${WEISS}" stroke-width="16" stroke-linecap="round"/>`, [vorher, nachher] = P.svg.split("@@");
  const dampf = [-170, -20, 140].map((x, i) => { const p = f / 11 + i * 1.7; return linie(`M${tx + x + 40},${oben - 226 - (i % 2) * 20}q${r1(18 * Math.sin(p))},-28 0,-56t0,-56`, 5); }).join("");
  topf.push(`<ellipse cx="0" cy="-162" rx="330" ry="46" ${rand(INK, 6)}/><ellipse cx="0" cy="-152" rx="306" ry="34" ${rand(PUNKTE, 4)}/>`);
  topf.push(`<path d="M-330,-162V-14Q-330,0 -316,0H316Q330,0 330,-14V-162C330,-104 -330,-104 -330,-162Z" ${rand(INK, 6)}/>` + linie("M-336,-104H-388V-62H-336M336,-104H388V-62H336", 15) + linie("M-292,-88V-34", 5, WEISS));
  return NATUR.platte(330, 1640, 868, { tiefe: 60, dicke: 18 }) + D("hocker", px, 868, 1.9) + D("herd", tx, 868, 1.45) + an(tx, oben, topf[0], wack) + dampf + vorher + loeffel + nachher + an(tx, oben, topf[1], wack);
});

/* ---- 905 Hammer aus Pappe, Hammer aus Eisen ---- */
const p78Hammer = (() => {
  const PX = 1150, OB = 868 - 220, FX = 725, g = 6, K = 2, T = 74;
  /* Hammer: Griff unten bei (0, 0), Kopf oben; knick biegt ihn über der Mitte */
  const hammer = (pappe, knick) => {
    const f1 = pappe ? PUNKTE : INK, kopf = pappe ? viel([[-74, -44], [48, -44], [74, -10], [74, 20], [-74, 20]], WEISS, 6) + linie("M-60,-30l8,34l8,-34l8,34l8,-34l8,34l8,-34l8,34l8,-34l8,34l8,-34l8,34l8,-34", 3.5) : viel([[-74, -44], [48, -44], [74, -10], [74, 20], [-74, 20]], INK, 6);
    return eck(-15, -122, 30, 160, pappe ? WEISS : WEISS, 6) + (pappe ? linie("M-5,-112V28M6,-112V28", 3) : "") + an(0, -120, eck(-15, -96, 30, 100, WEISS, 6) + (pappe ? linie("M-5,-86V-6M6,-86V-6", 3) : "") + an(0, -100, kopf), knick) + (pappe && knick > 8 ? linie("M-26,-126l12,6l-12,8M24,-134l-10,12", 4) : "");
  };
  const nagel = tief => eck(PX - 9, OB - 96 + tief, 18, 96 - tief, WEISS, 5) + eck(PX - 30, OB - 106 + tief, 60, 13, INK, 0);
  return motiv(230, (f, v) => {
    const eisen = v === "eisen", hoch = gleit(f, 14, 26), schlag = anteil(f, T - 7, 7) ** 2, tief = eisen ? 76 * anteil(f, T - 1, 2) : 0, kopfY = OB - 106 + tief, zuY = kopfY - 40;
    const H0 = [FX + 120, OB - 60], H1 = [FX + 20, 330], H2 = [PX - 222 * 1 + 2, zuY - 34], u2 = schlag;
    let hd = hoch < 1 ? [mische(H0[0], H1[0], hoch), mische(H0[1], H1[1], hoch)] : [mische(H1[0], H2[0], u2), mische(H1[1], H2[1], u2)], w = hoch < 1 ? mische(40, -38, hoch) : mische(-38, 90, u2), knick = 0, lehne = mische(mische(4, -9, hoch), 17, u2), ab = f - T;
    if (ab > 0 && !eisen) { knick = 82 * weich(anteil(f, T, 5)) + feder(f, T + 5, 13, 9, .6); const z = gleit(f, 118, 26); hd = [mische(H2[0], FX + 118, z), mische(H2[1], 560, z)]; w = mische(90, 6, z); lehne = mische(17, 0, z); }
    if (ab > 0 && eisen) { const z = gleit(f, 92, 22); hd = [mische(H2[0], FX + 104, z), mische(H2[1], 612, z)]; w = mische(90, 172, z); lehne = mische(17, 4, z); }
    let zweite = { winkel: [10, 12] }, plan = "";
    if (eisen) {
      /* Der Wochenplan hängt mit seiner Schnur am Kopf des Nagels */
      const h = gleit(f, 122, 30), los = f > 164, ruhe = [PX, kopfY + 16], von = [FX + 40, 700], o = los ? ruhe : [mische(von[0], ruhe[0] - 6, h), mische(von[1], ruhe[1] - 12, h) - 60 * Math.sin(PI * h)];
      if (f > 112) { const s = los ? feder(f, 164, 7, 16, .32) : 6 * Math.sin(f / 5) * (1 - h); plan = an(o[0], o[1], linie("M-108,64L0,0L108,64", 5) + eck(-128, 64, 256, 142, GRUEN, 6) + wort(TEXTE.plan, 0, 98, 226, 44) + linie("M-104,132H104M-104,156H104M-104,180H40", 4), s, haus(anteil(f, 112, 9))); }
      zweite = f < 112 ? zweite : f < 166 ? { von: { winkel: [10, 12] }, nach: { zu: [o[0] - 4, o[1] + 8], hand: "faust", haelt: true }, t: gleit(f, 106, 14) } : { von: { zu: [ruhe[0] - 4, ruhe[1] + 8] }, nach: { winkel: [10, 12] }, t: gleit(f, 170, 14) };
      if (f > 118) lehne = mische(lehne, 15, gleit(f, 120, 24) * (1 - gleit(f, 172, 14)));
    }
    const staunt = !eisen && ab > 12, P = MENSCH.stelle({ x: FX, y: 868, g, blick: 90, wer: "tolle", saat: 5, lid: MENSCH.lid(f, 5), beine: MENSCH.stand(FX, 868, 90, g), lehne, kopf: { neig: staunt ? 12 * gleit(f, 130, 12) : 2 }, mund: staunt ? "gerade" : eisen && f > 178 ? "froh" : u2 > 0 && ab < 10 ? "gepresst" : "gerade", brauen: staunt ? "hoch" : undefined, arme: [{ zu: hd, hand: "faust", haelt: true }, zweite], ding: an(hd[0], hd[1], hammer(!eisen, knick), w) });
    const funken = ab >= 0 && ab < 9 && eisen ? [-150, -120, -60, -30].map(q => { const a = q * PI / 180, r = 70 + ab * 9; return linie(`M${r1(PX + r * Math.cos(a))},${r1(kopfY + r * Math.sin(a))}l${r1(30 * Math.cos(a))},${r1(30 * Math.sin(a))}`, 6); }).join("") : "";
    return NATUR.platte(420, 1500, 868, { tiefe: 60, dicke: 18 }) + nagel(tief) + D("podest", PX, 868, 2, {}) + funken + (f < 170 || !eisen ? P.svg + plan : plan + P.svg);
  }, { varianten: { pappe: "der Hammer aus Pappe knickt, der Nagel bleibt", eisen: "ein Schlag, der Nagel sitzt, der Wochenplan hängt daran" } });
})();

/* ---- 914 Der Laptop und die Klappe ---- */
const p78Klappe = motiv(230, (f, v) => {
  const haelt = v === "festgehalten", K = 2.2, PX = haelt ? 1060 : 860, OB = 868 - 110 * K, T = 104, klappe = gleit(f, T, 7), an2 = f > 36, u = anteil(f, T + 3, 20);
  const sinkt = haelt ? 34 * weich(anteil(f, T + 3, 5)) - 78 * gleit(f, T + 26, 18) + feder(f, T + 8, 8, 8, .8) * (f > T + 8 ? 1 : 0) : 700 * u * u, dreh = haelt ? 3 * gleit(f, T + 3, 5) * (1 - gleit(f, T + 26, 18)) : 15 * u;
  const L = [PX, OB + sinkt], r = REQUISIT.podest, teile = klappe > .02 ? r.zeichne(requisitStift(K, { nah: true }), { hoch: 1, klappe }) : null, S = o => D("laptop", L[0], L[1], K, { an: 1, text: " ", ...o }, dreh);
  const haken = an2 ? an(L[0], L[1] - 62 * K, linie("M" + ecken([[-46, -2], [-14, 34], [mische(-14, 54, gleit(f, 44, 8)), mische(34, -42, gleit(f, 44, 8))]]), 26) + linie("M" + ecken([[-46, -2], [-14, 34], [mische(-14, 54, gleit(f, 44, 8)), mische(34, -42, gleit(f, 44, 8))]]), 14, GRUEN), dreh) : "";
  let mensch = "", davor = "";
  if (haelt) {
    const g = 6, x = PX - 372, z = gleit(f, T - 8, 12), li = [L[0] - 78 * K, L[1] - 14], re = [L[0] - 40 * K, L[1] - 118 * K + 6], P = MENSCH.stelle({ x, y: 868, g, blick: 90, wer: "tolle", saat: 5, lid: MENSCH.lid(f, 5), beine: MENSCH.stand(x, 868, 90, g), lehne: 20 * z, huefte: [2 * z, 1.5 * z], kopf: { neig: -10 * z }, mund: f > T + 46 ? "froh" : z > .1 ? "gepresst" : "gerade", brauen: z > .1 && f < T + 44 ? "hoch" : undefined, arme: [li, re].map(q => ({ von: { winkel: [8, 12] }, nach: { zu: q, hand: "faust", haelt: true }, t: z })), ding: "@@" }); [mensch, davor] = P.svg.split("@@");
  }
  const lap = haelt || u < 1 ? S() + haken : "";
  return NATUR.platte(320, 1660, 868, { tiefe: 60, dicke: 18 }) + D("podest", haelt ? 1470 : 1330, 868, 1.2) + D("sanduhr", haelt ? 1470 : 1330, 868 - 132, 1.75, { rest: 1 - Math.min(1, f / (haelt ? 230 : 215)) }) +
    (haelt ? mensch : "") + (teile ? an(PX, 868, teile[0]) + `<clipPath id="p78p"><rect x="0" y="0" width="1920" height="866"/></clipPath><g clip-path="url(#p78p)">${lap}</g>` + an(PX, 868, teile[1]) : D("podest", PX, 868, K) + lap) + davor;
}, { varianten: { faellt: "der Laptop fällt durch die Klappe", festgehalten: "jemand greift zu und hält den Laptop fest" } });

/* ---- 915 Punkte fallen von der Karte wie reifes Obst ---- */
const OBST = [[-330, -330, 96], [-150, -420, 58], [20, -130, 138], [90, -390, 78], [215, -200, 118], [270, -340, 44], [-215, -120, 152], [330, -70, 170], [30, -300, 0]];
const p78Obst = motiv(250, f => {
  const k = 1.12, X = 900, Y = 650, zieht = f > 24 && f < 182 ? Math.sin((f - 24) * .95) * 5 * Math.min(1, (f - 24) / 8) * Math.min(1, (182 - f) / 10) : 0, boden = 846;
  const punkte = OBST.map(([x, y, ab], i) => {
    const r = 25, sx = X + x * k + zieht * (i % 2 ? 1 : .6), sy = Y + y * k; if (!ab || f < ab) { const reif = ab ? anteil(f, ab - 14, 14) : 0; return [0, an(sx, sy - r, `<circle cx="0" cy="${r}" r="${r}" ${rand(ab ? INK : GRUEN, 5)}/>` + (ab ? `<circle cx="-8" cy="${r - 9}" r="5" fill="${WEISS}"/>` : ""), reif * 16 * Math.sin(f * .9))]; }
    /* freier Fall, zwei Sprünge, dann rollt er aus */
    let t = f - ab, y0 = sy, v = 0, hoehe = boden - r - sy, G = 1.5, t1 = Math.sqrt(2 * hoehe / G), px = sx, py; const dir = i % 2 ? 1 : -1;
    if (t < t1) py = sy + G * t * t / 2; else { t -= t1; let v1 = G * t1 * .42; const t2 = 2 * v1 / G; if (t < t2) py = boden - r - v1 * t + G * t * t / 2; else { t -= t2; v1 *= .4; const t3 = 2 * v1 / G; py = t < t3 ? boden - r - v1 * t + G * t * t / 2 : boden - r; } px += dir * 74 * (1 - Math.exp(-(f - ab - t1) / 16)); }
    return [1, an(px, py, `<circle r="${r}" ${rand(INK, 5)}/><circle cx="-8" cy="-9" r="5" fill="${WEISS}"/>`, (px - sx) / r * 57)];
  });
  const hx = X + 450 * k + zieht, hy = Y - 210 * k, H = handZeichnen({ x: hx - 26, y: hy, g: .8, haltung: "greift", ansicht: "seite", dreh: -62, an: "mitte" });
  return NATUR.platte(250, 1600, boden, { tiefe: 50, dicke: 18 }) + (f < 200 ? "" : "") + D("ortskarte", X + zieht, Y, k, {}, zieht * .12) + punkte.filter(p => !p[0]).map(p => p[1]).join("") + (f < 214 ? griffHand(hx + 60 + 900 * anteil(f, 192, 22) ** 2, hy, f) : "") + punkte.filter(p => p[0]).map(p => p[1]).join("");
});
/* Große Hand von rechts: Daumen vorn auf dem Rand, Finger dahinter; hier nur der Daumenballen vor dem Papier */
function griffHand(x, y, f, dreh = -78) { const H = handZeichnen({ x, y, g: .85, haltung: "greift", ansicht: "ruecken", dreh, an: "mitte" }); return H.ganz; }

/* ---- 916 Drucker, Tastatur und Telefon: jeder in seinem Takt, dann nach Noten ---- */
const VIERTEL = 60 / 168 * 30;
const p78Geraete = motiv(258, (f, v) => {
  const noten = v === "notenblatt", zusammen = noten ? gleit(f, 24, 24) : 0, schlag = p => Math.exp(-((f / VIERTEL / p) % 1) * 4.2), chaos = (p, q) => Math.exp(-(((f + q) / p) % 1) * 4.2), hau = (p, q) => mische(chaos(p, q), noten && f > 60 ? schlag(1) : 0, zusammen), TI = 640;
  const kipp = (x, innen, w) => an(x, TI, an(-x, -TI, innen), w), a = hau(17, 3), b = hau(8.3, 1), c = hau(26, 9), zu = (x, s) => s * 9 * zusammen;
  const drucker = an(noten ? 420 : 460, TI, eck(-88, -214 - 26 * a, 176, 90, WEISS, 5) + linie(`M-60,${r1(-190 - 26 * a)}H60M-60,${r1(-168 - 26 * a)}H30`, 4) + eck(-160, -150, 320, 150, INK, 5) + eck(-126, -120, 252, 18, WEISS, 0) + eck(100, -84, 28, 22, WEISS, 0) + (() => { const l = 20 + 96 * a; return eck(-96, -54, 192, 14, WEISS, 0) + eck(-84, -46, 168, l, WEISS, 5) + (l > 50 ? linie(`M-62,${r1(-46 + l - 34)}H62M-62,${r1(-46 + l - 18)}H20`, 4) : ""); })(), 0);
  const tasten = (() => { let s = viel([[-190, -52], [190, -52], [222, 0], [-222, 0]], INK); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const j = (r * 5 + i * 7 + Math.floor((f + 1) / 8.3)) % 6, h = j === 0 ? 34 * b : 0, x = (i - 4) * (39 + r * 3), y = -44 + r * 15; s += eck(x - 14, y - h, 28, 11, WEISS, h > 4 ? 3.5 : 0); } return s; })();
  const kX = noten ? 960 : 960, tastatur = an(kX, noten ? TI + 0 : TI, tasten, noten ? 0 : 1.6 * b);
  const T = 1.9, telefon = an(noten ? 1500 : 1470, TI, D("telefon", 0, 0, T, { ab: 1 }) + an(0, -92 * T - 40 * c, viel([[-78, -16], [78, -16], [78, 16], [44, 16], [44, 2], [-44, 2], [-44, 16], [-78, 16]].map(q => q.map(w => w * T)), INK) + linie(`M${-62 * T},${-7 * T}H${62 * T}`, 4, WEISS), 7 * c * (Math.floor(f / 26) % 2 ? 1 : -1)) + (c > .25 ? linie(`M${-104 * T},${-120 * T}l-16,-20M${104 * T},${-120 * T}l16,-20M${-112 * T},${-96 * T}h-24M${112 * T},${-96 * T}h24`, 5) : ""), 0);
  const tisch = eck(180, TI, 1560, 28, INK, 0) + eck(240, TI + 28, 26, 200, WEISS, 5) + eck(1654, TI + 28, 26, 200, WEISS, 5);
  /* Das Pult steht hinter dem Tisch, die drei neigen sich ihm zu */
  const u = haus(anteil(f, 0, 16)), pult = noten ? an(960, TI - 40 + 420 * (1 - u), D("notenpult", 0, 120, 1.62, { stichworte: TEXTE.pult })) : "";
  return (pult && `<clipPath id="p78n"><rect x="0" y="0" width="1920" height="${TI + 6}"/></clipPath><g clip-path="url(#p78n)">${pult}</g>`) + tisch + kipp(noten ? 580 : 460, drucker, noten ? zu(0, 1) + 3 * a : -2.4 * a) + tastatur + kipp(noten ? 1370 : 1470, telefon, noten ? -zu(0, 1) - 3 * c : 0);
}, { varianten: { durcheinander: "jedes Gerät klappert in seinem Takt", notenblatt: "alle drei beugen sich über dasselbe Blatt mit vier Stichworten und finden einen Takt" } });

/* ---- 917 Das Wort dehnt sich, und jedes Maß stimmt ---- */
const p78Gummi = motiv(270, f => {
  const L = 270, Y = 330, k = 2.2, stand = [[0, 900], [34, 900], [64, 1330], [104, 1330], [116, 610], [160, 610], [196, 1130], [270, 1130]]; let b = 900; for (let i = 1; i < stand.length; i++) if (f >= stand[i - 1][0]) b = mische(stand[i - 1][1], stand[i][1], i === 4 ? anteil(f, stand[i - 1][0], 12) ** .5 : gleit(f, stand[i - 1][0], stand[i][0] - stand[i - 1][0])); b += feder(f, 116, 46, 8, .75) * (f < 160 ? 1 : 0) - (f >= 116 && f < 117 ? 0 : 0);
  const hoch = 210 * (1 + (900 - b) / 2600), maesse = [[10, 34], [70, 104], [128, 160], [204, 999]], i = maesse.findIndex(([p, q]) => f >= p && f < q);
  const gr = 200, natur = requisitStift.lang(TEXTE.gummi) * gr, zeile = `<g transform="translate(${L} ${640}) scale(${(b / natur).toFixed(4)} ${(hoch / 210).toFixed(4)})"><text x="0" y="0" ${requisitStift.schrift("mono", gr, INK, "start")}>${TEXTE.gummi}</text></g>`;
  let mass = eck(L - 6, Y - 44, 1412, 52, WEISS, 5); for (let j = 1; j < 70; j++) mass += linie(`M${L + j * 20},${Y + 8}v${j % 5 ? -14 : -28}`, 3.5); for (let j = 1; j < 6; j++) mass += `<circle cx="${L + j * 233}" cy="${Y - 18}" r="7" fill="${INK}"/>`;
  const x = L + b, strich = i < 0 ? "" : linie(`M${r1(x)},${Y + 16}V${660}`, 5) + linie(`M${L},${Y + 16}V660`, 5) + (() => { const u = haus(anteil(f, maesse[i][0] + 6, 9)); return u <= 0 ? "" : an(x, Y - 104, eck(-52, -46, 104, 92, i === 3 ? GRUEN : WEISS, 6) + linie("M-26,-2L-7,20L28,-22", 12), 0, u); })();
  const zieht = (f > 28 && f < 107) || f > 158, hx = f > 158 && f < 170 ? mische(2100, x, gleit(f, 156, 12)) : f < 38 ? mische(2150, x, gleit(f, 20, 16)) : f > 104 && f < 122 ? mische(x + 400, 2200, anteil(f, 104, 12)) : x, hand = (f > 20 && f < 118) || f > 156 ? griffHand(hx + 118, 570, f, -80) : "";
  return mass + zeile + strich + hand;
});

/* ---- 918 Aus dem Papier wachsen Wurzeln ---- */
const WURZEL = [["M0,0C-6,60 14,120 -4,180S-30,310 4,370S16,450 -6,500", 26, 0], ["M-4,60C-60,90 -120,110 -150,170S-250,240 -262,330S-330,410 -324,480", 17, .12], ["M6,80C70,110 110,150 150,190S230,300 296,330S360,420 350,490", 17, .16], ["M-2,200C-50,240 -80,280 -92,340S-150,420 -146,492", 13, .34], ["M2,250C50,290 90,330 104,390S160,440 158,500", 13, .4], ["M-150,170C-210,176 -270,170 -330,206S-420,250 -440,300", 11, .36], ["M150,190C220,190 270,170 340,196S420,250 470,262", 11, .4], ["M-262,330C-310,350 -380,350 -420,400", 9, .58], ["M296,330C360,340 410,360 440,410", 9, .6], ["M4,370C-20,400 -40,440 -44,486", 9, .66], ["M-92,340C-130,350 -170,390 -190,450", 9, .62]];
const p78Wurzeln = motiv(240, f => {
  const X = 1090, O = 330, S = 176, t = gleit(f, 36, 150);
  const schicht = TEXTE.schichten.map((w, i) => eck(150, O + i * S, 1620, S, i === 1 ? PUNKTE : WEISS, 6) + (i === 2 ? linie([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(j => `M${240 + j * 160},${O + 2 * S + 40 + (j * 53) % 100}h34`).join(""), 5) : "")).join("");
  const wz = WURZEL.map(([d, b, ab]) => { const u = anteil(t, ab, 1 - ab); return u <= 0 ? "" : [[b + 9, INK], [b, WEISS]].map(([w, c]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="${u.toFixed(4)} 2"/>`); }).filter(Boolean);
  const schild = TEXTE.schichten.map((w, i) => { const u = haus(anteil(t, i * .3 + .06, .08)); return u <= 0 ? "" : an(420, O + (i + .5) * S, eck(-200, -46, 400, 92, WEISS, 5) + wort(w, 0, 0, 360, 62), 0, u); }).join("");
  const treibt = haus(anteil(f, 190, 22));
  return schicht + an(X, O + 4, `<g>${wz.map(q => q[0]).join("")}</g><g>${wz.map(q => q[1]).join("")}</g>`) + D("blatt", X, O, 2.1, { text: TEXTE.papier }, 1.2 * Math.sin(f / 9) * (1 - anteil(f, 170, 30))) + (treibt > 0 ? an(X + 92, O - 178, linie("M0,0Q26,-8 34,-40", 6) + `<path d="M34,-40C30,-84 70,-92 88,-84C92,-54 66,-34 34,-40Z" ${rand(GRUEN, 5)}/>`, 0, treibt) : "") + schild;
});

/* ---- 919 Jeder mit jedem verkabelt ---- */
const ORTE4 = [[520, 380], [1400, 380], [1400, 840], [520, 840]], PAARE = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]];
const kabel = (d, u) => u <= 0 ? "" : [[17, INK], [7, WEISS]].map(([w, c]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" pathLength="1" stroke-dasharray="${u.toFixed(4)} 2"/>`).join("");
const p78Verkabelt = motiv(260, (f, v) => {
  if (v === "vier-eintraege") {
    /* Ein Haus in der Mitte, vier Einträge werden nacheinander angeschlossen */
    const Q = [[340, 300], [1580, 300], [340, 780], [1580, 780]], x = 960, y = 760;
    return Q.map(([a, b], i) => { const s = a < x ? -1 : 1, u = gleit(f, 24 + i * 46, 26), ziel = [x + s * 190, i < 2 ? 480 : 680], von = [a - s * 190, b]; return kabel(`M${von}C${von[0] - s * 190},${von[1] + (i < 2 ? 60 : 40)} ${ziel[0] + s * 170},${ziel[1] + 60} ${ziel}`, u) + (u >= 1 ? an(...ziel, eck(-20, -20, 40, 40, INK, 0) + linie(`M${-s * 20},-9H${-s * 34}M${-s * 20},9H${-s * 34}`, 7), 0) : "") + an(a, b, eck(-195, -56, 390, 112, i === 3 && f > 215 ? GRUEN : WEISS, 6) + wort(TEXTE.eintraege[i], 0, 0, 350, 76), 0, haus(anteil(f, i * 46, 12))); }).join("") + D("haus", x, y, 1.25, { licht: 1 + Math.floor(anteil(f, 40, 180) * 4) });
  }
  const zieht = f > 176 ? 1.4 * Math.sin((f - 176) * .8) * Math.max(0, 1 - (f - 176) / 40) : 0;
  const adern = PAARE.map(([a, b], i) => { const p = ORTE4[a], q = ORTE4[b], hin = [p, q].map(o => [o[0], o[1] - 90]), m = [(hin[0][0] + hin[1][0]) / 2, (hin[0][1] + hin[1][1]) / 2], durch = i > 3 ? (i === 4 ? 46 : 60) : i % 2 ? 0 : 70; const seit = i % 2 && i < 4 ? (i === 1 ? 110 : -110) : i > 3 ? (i === 4 ? 60 : -60) : 0; return kabel(`M${hin[0]}Q${m[0] + seit * 1.6},${m[1] + durch * 1.6} ${hin[1]}`, gleit(f, 14 + i * 25, 22)); }).join("");
  const zahl = haus(anteil(f, 186, 14)); return adern + ORTE4.map(([x, y], i) => D("haus", x, y, .78, { licht: 5 * anteil(f, 14 + i * 20, 60) }, zieht * (i % 2 ? 1 : -1))).join("") + (zahl > 0 ? an(960, 560, eck(-110, -78, 220, 156, WEISS, 7) + wort(TEXTE.kabel, 0, 0, 150, 120), -4, zahl) : "");
}, { varianten: { jeder: "vier Häuser, sechs Kabel", "vier-eintraege": "ein Haus in der Mitte bekommt nacheinander vier Kabel zu vier Einträgen" } });

Object.assign(EFFEKTE, { p78Dorf, p78Kreislauf, p78Kacheln, p78Nadeln, p78Klotz, p78Topf, p78Hammer, p78Klappe, p78Obst, p78Geraete, p78Gummi, p78Wurzeln, p78Verkabelt });
}
