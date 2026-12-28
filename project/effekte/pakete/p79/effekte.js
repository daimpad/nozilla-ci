/* Paket 79: Tiere, Schaufenster und Haushalt (897, 902, 906 bis 913).
   Die Tiere haben die Form der Vorlagen aus project/assets/tiere: der Hund aus quelle.py, die übrigen hier aus
   denselben Umrissen gesetzt, damit Kopf, Flügel und Stacheln sich einzeln bewegen. */
"use strict";
{
const TEXTE = { papier: "STRATEGIE", maeuse: "MÄUSE: 0", reserviert: "RESERVIERT", haushalt: ["SOZIALES", "PERSONAL", "BAUEN", "SCHULE", "SPORT", "KULTUR", "VERKEHR", "UMWELT"], teile: ["THEATER", "ORCHESTER", "FREIE TRÄGER"], vorlage: "VORLAGE", schilder: ["KURS", "BÜRO", "ORT"], richtig: "ANSCHRIFT", profil: "PROFIL", kopie: "KOPIE", quelle: "QUELLE", ankuendigung: "ANKÜNDIGUNG", rechnung: "RECHNUNG" };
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
/* Strich eines Tiers im Maßstab k: Umriss 5, innen 3,5 Bildpunkte */
const tier = (x, y, k, innen, dreh = 0, sp = 1) => an(x, y, innen(5 / k, 3.5 / k), dreh, sp * k, k), fl = (d, w, fuell = WEISS) => `<path d="${d}" fill="${fuell}" stroke="${INK}" stroke-width="${w.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>`, zug = (d, w) => fl(d, w, "none");
const auge = (x, y, r, zu, w) => zu ? zug(`M${r1(x - 2.2)},${r1(y)}Q${r1(x)},${r1(y + 1.8)} ${r1(x + 2.2)},${r1(y)}`, w) : `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${INK}"/>`;
const blinzelt = (f, s = 0) => (f + s * 31) % 83 < 5;
/* Kopf der Vögel: blick 1 nach vorn, 0 zum Betrachter, −1 zurück; der Kopf ist rund, darum wandern nur Schnabel und Auge */
const gesicht = (cx, cy, blick, zu, w, vor, gross) => { const q = Math.abs(blick) < .12 ? .12 * (blick < 0 ? -1 : 1) : blick, X = d => cx + d * q; return (Math.abs(blick) > .3 ? `<path d="M${r1(X(vor))},${r1(cy - 1)}L${r1(X(vor + 5.5))},${r1(cy + .8)}L${r1(X(vor))},${r1(cy + 2.4)}Z" fill="${INK}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` : `<path d="M${r1(X(vor) - 1.8)},${cy}h3.6l-1.8,4.4Z" fill="${INK}"/>`) + auge(X(gross), cy - .8, 1.7, zu, w) + (Math.abs(blick) < .75 ? auge(X(gross) + (blick < 0 ? 1 : -1) * 6.4 * (1 - Math.abs(blick) * .6), cy - .8, 1.7, zu, w) : ""); };
/* flug: Phase des Schlags in Durchläufen oder null; beine 0 angezogen, 1 gestellt; vorn die Füße voraus beim Landen */
const FLUEGEL = "M11,3C15,-14 13,-38 2,-58C-5,-51 -9,-46 -11,-40C-17,-35 -20,-28 -21,-22C-25,-15 -24,-5 -19,3Z";
function taube(x, y, k, { blick = 1, flug = null, beine = 1, voraus = 0, zu = false, sp = 1, dreh = 0, traegt = "", gruen = false } = {}) {
  return tier(x, y, k, (w, i) => {
    const s = flug === null ? 0 : .22 + .78 * Math.cos(flug * PI2), schwinge = (dx, dy) => an(-1 + dx, -27 + dy, fl(FLUEGEL, w) + zug("M-1,-42C1,-26 0,-14 -3,-4M-9,-32C-7,-20 -8,-12 -10,-4", i), 0, 1, Math.abs(s) < .08 ? .08 : s), b = beine, t = 9 * voraus;
    const fuss = (q, z) => zug(`M${q},-9L${r1(q - 2 + t)},${r1(-9 + 9 * b)}M${r1(q - 5 + t)},${r1(-9 + 9 * b)}h6`, w);
    return (flug === null ? "" : schwinge(7, -1)) + (b > .1 ? fuss(1) + fuss(8) : "") + fl("M-38,-21C-28,-23 -18,-27 -8,-31C-2,-33 4,-34 9,-35C11,-41 15,-46 20,-46C25,-46 28.5,-42 28.5,-38.5C28.5,-34 25,-31 22,-28C24,-22 22,-14 14,-10C6,-7 -6,-8 -16,-12L-38,-17C-40,-18 -40,-20 -38,-21Z", w, gruen ? GRUEN : WEISS) + traegt + gesicht(20, -39, blick, zu, i, 7.5, 3) + (flug === null ? zug("M12,-30C2,-27 -12,-22 -29,-18M3,-24C-5,-21 -13,-19 -21,-17", i) : schwinge(0, 0));
  }, dreh, sp);
}
const spatz = (x, y, k, { blick = 1, zu = false, nick = 0 } = {}) => tier(x, y, k, (w, i) => zug("M-1,-6L-2,0M-5,0H1M5,-6V0M2,0H8", w) + an(0, 0, fl("M-30,-20L-16,-17C-14,-24 -6,-29 4,-30C6,-34 9,-37 14.5,-37C20,-37 23,-33 23,-29C23,-24 19,-21 17,-19C17,-11 10,-6 1,-6C-8,-6 -14,-9 -16,-12L-30,-17C-32,-18 -32,-19 -30,-20Z", w) + gesicht(14.6, -29.6, blick, zu, i, 7.2, 3) + zug("M6,-23C1,-19 -7,-16 -14,-14", i), nick));
const fisch = (x, y, k, f, dreh = 0) => tier(x, y, k, (w, i) => { const s = Math.sin(f * .55); return an(0, 20, an(-20, -20, fl("M0,0L-12,-9C-14,-10 -15,-8 -14,-6L-10,0L-14,6C-15,8 -14,10 -12,9L0,0Z", w), 16 * s, 1 - .22 * Math.abs(s), 1) + fl("M-12,-28C-10,-36 -2,-40 7,-38C4,-35 4,-32 6,-30Z", w) + fl("M-24,-20C-16,-30 -4,-33 8,-31C18,-29 24,-24 26,-20C24,-16 18,-11 8,-9C-4,-7 -16,-10 -24,-20Z", w) + zug("M12,-29C9,-25 9,-15 12,-11M3,-19C-1,-17 -4,-14 -5,-11C-1,-13 3,-15 5,-17M23,-17Q24,-16 25,-17", i) + auge(18, -22, 1.8, blinzelt(f), i), 1.8 * s); }, dreh);
const biene = (x, y, k, f, { fliegt = true, sp = 1, dreh = 0 } = {}) => tier(x, y, k, (w, i) => { const s = fliegt ? .55 + .45 * Math.sin(f * 2.3) : 1; return an(0, -20, fl("M-1,0C-6,-4 -13,-11 -14,-15C-15,-19 -10,-19 -7,-15C-5,-11 -2,-5 -1,0Z", w) + fl("M1,0C-1,-6 -3,-13 -2,-17C-1,-21 4,-20 4,-16C4,-11 3,-5 1,0Z", w), fliegt ? 0 : -18, 1, s) + zug("M-14,-14H-19", w) + fl("M-14,-14C-14,-20 -8,-22 0,-22C8,-22 12,-19 12,-14C12,-9 8,-6 0,-6C-8,-6 -14,-8 -14,-14Z", w) + fl("M-6.6,-21.5C-8,-17 -8,-11 -6.6,-6.6L-1.4,-6C-3,-11 -3,-17 -1.4,-22Z", i, INK) + fl("M10,-14C10,-19 13,-21 17,-21C21,-21 23,-18 23,-14C23,-10 21,-8 17,-8C13,-8 10,-10 10,-14Z", w) + auge(19, -15, 1.5, blinzelt(f, 1), i) + zug("M18,-21C19,-25 21,-27 24,-28M20,-20.5C22,-24 25,-25 27,-25", i); }, dreh, sp);
/* Igel: ein 0 läuft, 1 ist ganz eingerollt. Vier Buckel wachsen dort, wo das Gesicht war, Kopf und Füße ziehen sich ein */
function igel(x, y, k, ein, { geht = 0, zu = false, sp = 1, neig = 0 } = {}) {
  const n = 14, e = weich(ein), Q = (a, r) => [mische(-6 + 19 * r * Math.cos(a), -3 + 17.5 * r * Math.cos(a), e), mische(-4 - 19 * r * Math.sin(a), -17.5 - 17.5 * r * Math.sin(a), e)], W0 = [172, 262], W1 = [28, -98], a = i => { const u = i / n, l = mische(W0[0], W1[0], Math.min(1, u * n / 9)), v = mische(W0[1], W1[1], u); return mische(l, v, e) * PI / 180; };
  let d = "M" + ecken([Q(a(0), 1)]); for (let i = 0; i < n; i++) { const m = (a(i) + a(i + 1)) / 2, dick = Math.abs(a(i) - a(i + 1)) > .02 ? 1.2 : 1; d += "Q" + ecken([Q(m, dick)]) + " " + ecken([Q(a(i + 1), 1)]); }
  return tier(x, y, k, (w, i) => {
    const fuss = (q, ph) => { const u = geht ? ((geht + ph) % 1 + 1) % 1 : -1, vor = u < 0 ? 0 : u < .6 ? mische(3.6, -3.6, u / .6) : mische(-3.6, 3.6, weich((u - .6) / .4)), hoch = u >= .6 ? 2.4 * Math.sin((u - .6) / .4 * PI) : 0; return e > .85 ? "" : `<path d="M${q},-6L${r1(q + vor)},${r1(-1.4 - hoch)}" stroke="${INK}" stroke-width="${(5 + w * 1.6).toFixed(2)}" stroke-linecap="round"/><path d="M${q},-6L${r1(q + vor)},${r1(-1.4 - hoch)}" stroke="${WEISS}" stroke-width="${(5 - w * .4).toFixed(2)}" stroke-linecap="round"/>`; };
    const zieh = Math.min(1, e * 1.35), kopf = zieh >= 1 ? "" : an(-19 * zieh, -5 * zieh, fl("M4,-2.8L4,-14L10.8,-12.9C17,-17.5 21,-15 24.2,-10.7C26,-8.2 27.6,-7.4 29,-6.6C31.1,-5.4 30.5,-2.8 27.9,-2.8Z", w) + `<circle cx="28.7" cy="-5.6" r="1.9" fill="${INK}"/>` + auge(17.6, -9.6, 1.5, zu || e > .1, i), neig);
    const unten = e < .5 ? "L4,-2.8C-6,-2 -20,-2 -24,-4C-26,-5 -26,-6 -25,-7Z" : "Z";
    return fuss(-9, 0) + fuss(6, .5) + (e < .3 ? "" : kopf) + fl(d + unten, w) + (e < .3 ? kopf : "") + (e < .3 ? zug("M10.8,-15C7.6,-11 7.8,-7 9.6,-3.5", i) : "") + (e < .5 ? zug("M-17,-7C-14,-14 -6,-18 3,-17M-10,-5C-6,-10 0,-12 6,-11", i) : zug("M-13,-12C-13,-22 -6,-27 3,-26M-6,-12C-5,-18 0,-20 6,-18M-1,-8C2,-12 6,-12 9,-10", i));
  }, 0, sp);
}
/* Sitzende Katze, Kopf aus der Vorlage; leckt hebt die Pfote zum Maul */
const katze = (x, y, k, f, leckt, sp = 1) => tier(x, y, k, (w, i) => {
  const p = leckt * (1.5 + 1.5 * Math.sin(f * .42)), kopf = 4 + 5 * leckt + 4 * leckt * Math.sin(f * .42), K = `rotate(${r1(kopf)} 14 -38)`, hand = [mische(23, 29.5, leckt), mische(-3, -39 - p, leckt)], knie = [mische(23, 33, leckt), mische(-16, -22, leckt)], bein = `M20,-27Q${ecken([knie])} ${ecken([hand])}`;
  return `<path d="M-8,-4C-24,-2 -31,-12 -25,-23" fill="none" stroke="${INK}" stroke-width="${(6 + w).toFixed(2)}" stroke-linecap="round"/><path d="M-8,-4C-24,-2 -31,-12 -25,-23" fill="none" stroke="${WEISS}" stroke-width="${(6 - w).toFixed(2)}" stroke-linecap="round"/>` + fl("M10,-40C6,-32 -4,-28 -10,-18C-16,-8 -14,0 -6,0H22C25,0 25.5,-4 22,-4.6C22,-12 25,-22 27,-32Z", w) + zug("M-3,-.6C6,-.8 10,-5 9,-11C8,-16 2,-18 -3,-15", i) +
    `<g transform="${K}">${fl("M4,-46L4.5,-59Q5,-62.5 7.5,-60.5L12,-54C15,-55 19,-55 22,-54L26.5,-60.5Q29,-62.5 29,-59L29,-46C29,-39 24,-36 17,-36C10,-36 4,-39 4,-46Z", w)}${auge(13, -47.5, 1.7, leckt > .4 || blinzelt(f), i)}${auge(22, -47.5, 1.7, leckt > .4 || blinzelt(f), i)}<path d="M16,-43.5H19L17.5,-41.8Z" fill="${INK}" stroke="${INK}" stroke-width="1"/>${zug("M14,-41C15.5,-39.5 17.5,-40 17.5,-41.8C17.5,-40 19.5,-39.5 21,-41M25,-43L32,-44M25,-41L32,-40M9,-43L2,-44M9,-41L2,-40", i)}</g>` +
    `<path d="${bein}" fill="none" stroke="${INK}" stroke-width="${(6.4 + w).toFixed(2)}" stroke-linecap="round"/><path d="${bein}" fill="none" stroke="${WEISS}" stroke-width="${(6.4 - w).toFixed(2)}" stroke-linecap="round"/>`;
}, 0, sp);
const hund = (name, i, x, y, g, sp = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${(sp * g).toFixed(3)} ${g})">${TEILE[`p79-${name}-${i}`].replace(/stroke-width="([\d.]+)"/g, (_, q) => `stroke-width="${(Math.max(q / 2.5, .7) * 5 / g).toFixed(2)}"`)}</g>`;
const HG = 6, GALOPP = 116.7 * HG, TRAB = 46.7 * HG, wedel = f => Math.round(1 + Math.sin(f * .9));
/* Wendung auf der Stelle: der Hund wird schmal und steht dann andersherum */
const wende = (f, ab, von) => { const u = anteil(f, ab, 9), c = Math.cos(u * PI) * von; return Math.abs(c) < .16 ? .16 * (c < 0 ? -1 : 1) : c; };
const halme = l => linie(l.map(([x, y]) => `M${x},${y}q-3,-16 -12,-26M${x + 9},${y}q0,-20 3,-34M${x + 18},${y}q3,-15 13,-22`).join(""), 3.5);
const wiese = (y = 866) => NATUR.platte(40, 1880, y + 4, { tiefe: 92, dicke: 22 }) + halme([[130, y - 6], [560, y + 2], [830, y - 2], [1120, y + 3], [1480, y - 4], [1790, y]]);
const wirf = (a, b, hoch, t) => [mische(a[0], b[0], t), mische(a[1], b[1], t) - 4 * hoch * t * (1 - t)];
const griffHand = (x, y, dreh = -78, g = .85) => handZeichnen({ x, y, g, haltung: "greift", ansicht: "ruecken", dreh, an: "mitte" }).ganz;
const papier = (b, h, t, fuell = WEISS) => eck(-b / 2, -h, b, h, fuell, 5) + wort(t, 0, -h + 52, b * .87, 60) + linie([0, 1, 2, 3, 4].filter(i => h - 112 - i * 40 > 24).map(i => `M${-b * .37},${-h + 112 + i * 40}H${b * (i === 4 ? .08 : .37)}`).join(""), 5);
const TIPP = handZeichnen({ x: 0, y: 0, g: .8, haltung: "zeigt", ansicht: "ruecken", an: "zeigefinger", dreh: -28, arm: 1900 }).ganz;

/* ---- 897 Schaufenster ---- */
const p79Fenster = motiv(230, (f, v) => {
  const L = 380, R = 1540, O = 150, U = 800, kx = v === "katze" ? 800 : v === "reserviert" ? 800 : 960, an1 = ab => f >= ab && !(f >= ab + 4 && f < ab + 7), AN = [an1(16), an1(30)];
  const lampe = (x, ziel, brennt) => { const w = Math.atan2(ziel - x, 560) * -180 / PI, kegel = [[-46, 104], [46, 104], [150, 640], [-150, 640]]; return [brennt ? an(x, O + 6, viel(kegel, WEISS, 0).replace(/stroke="[^"]*"/, 'stroke="none"'), w) : "", linie(`M${x},${O}v30`, 6) + an(x, O + 6, eck(-20, 20, 40, 34, INK, 0) + viel([[-24, 52], [24, 52], [50, 106], [-50, 106]], INK) + (brennt ? eck(-34, 106, 68, 10, WEISS, 4) : ""), w)]; };
  const A = lampe(kx - 250, kx - 20, AN[0]), B = lampe(kx + 250, kx + 20, AN[1]), boden = 760;
  let s = `<clipPath id="p79f"><rect x="${L}" y="${O}" width="${R - L}" height="${U - O}"/></clipPath>` + eck(L - 60, 60, R - L + 120, 800, WEISS, 7) + eck(L, O, R - L, U - O, PUNKTE, 0) + `<g clip-path="url(#p79f)">${A[0]}${B[0]}${eck(L - 5, boden, R - L + 10, 60, WEISS, 5)}` + D("kissen", kx, boden, 2.5, { samt: true });
  if (v !== "leer" && v !== "reserviert") s += an(kx, boden - 142, papier(260, 330, TEXTE.papier));
  s += A[1] + B[1];
  if (v === "katze") { const leckt = weich(anteil(f, 40, 14)), h = haus(anteil(f, 104, 14)); s += katze(1260, boden, 6, f, leckt, -1); if (f > 104) s += an(1260, O, linie("M-120,0V60M120,0V60", 5) + eck(-190, 60, 380, 104, WEISS, 6) + wort(TEXTE.maeuse, 0, 112, 340, 70), feder(f, 116, 2.4, 16, .3)).replace("translate(1260 150)", `translate(1260 ${r1(O - 180 * (1 - h))})`); }
  if (v === "reserviert") { const t = anteil(f, 60, 12); if (t > 0) s += D("schild", 1300, mische(-40, boden, t * t), 1.9, { text: TEXTE.reserviert, gruen: true }, f > 72 ? feder(f, 72, 3, 8, .7) : 0); }
  s += "</g>" + `<rect x="${L}" y="${O}" width="${R - L}" height="${U - O}" fill="none" stroke="${INK}" stroke-width="16"/>` + linie(`M${L + 60},${O + 170}l110,-110M${L + 60},${O + 230}l60,-60`, 5) + eck(L - 90, 36, R - L + 180, 62, INK, 0);
  for (let i = 0; i < 12; i++) if (i % 2) s += eck(L - 90 + i * (R - L + 180) / 12, 36, (R - L + 180) / 12, 62, WEISS, 5);
  return s + eck(L - 90, 856, R - L + 180, 16, INK, 0);
}, { varianten: { papier: "ein einzelnes Papier, zwei Lampen gehen an", katze: "neben dem Papier putzt sich eine Katze, darüber die Tafel mit null Mäusen", leer: "nur noch das leere Kissen", reserviert: "das Kissen ist frei, daneben wird ein Schild aufgestellt" } });

/* ---- 902 Der Haushalt als Kachelfläche ---- */
const KACHELN = [[210, 120, 620, 400, 0], [210, 532, 370, 300, 1], [592, 532, 238, 300, 2], [842, 120, 420, 230, 3], [842, 362, 250, 200, 4], [1104, 362, 158, 200, -1], [842, 574, 420, 258, 5], [1274, 120, 436, 330, 6], [1274, 462, 210, 180, -1], [1496, 462, 214, 180, -1], [1274, 654, 436, 178, 7]];
const p79Kacheln = motiv(250, (f, v) => {
  const kachel = (x, y, b, h, t, fuell = WEISS, w = 6) => eck(x, y, b, h, fuell, w) + (t ? wort(t, x + b / 2, y + h / 2, b * .82, Math.min(h * .5, 74)) : "");
  if (!v) {
    const vor = f < 84 ? 0 : haus(anteil(f, 84, 16)), d = f > 78 && f < 84 ? .97 : 1; let s = "", K = "";
    KACHELN.forEach(([x, y, b, h, i], j) => { const u = haus(anteil(f, j * 3, 12)), m = [x + b / 2, y + h / 2]; if (u <= 0) return; const inn = kachel(-b / 2, -h / 2, b, h, i < 0 ? "" : TEXTE.haushalt[i], i === 5 && f > 83 ? GRUEN : WEISS); if (i === 5) { s += f > 83 ? eck(x, y, b, h, INK, 0) : ""; K = an(m[0], m[1] - 26 * vor, (vor > 0 ? eck(-b / 2 + 16 * vor, -h / 2 + 16 * vor, b, h, INK, 0) : "") + inn, 0, u * d * (1 + .2 * vor)); } else s += an(...m, inn, 0, u); });
    const da = gleit(f, 50, 22), weg1 = gleit(f, 96, 24), stups = 26 * Math.sin(PI * anteil(f, 72, 14)); return s + K + (f > 50 && f < 122 ? an(1070 + 900 * (1 - da) + 1000 * weg1, 745 + 500 * (1 - da) + 620 * weg1 - stups + 26, TIPP) : "");
  }
  const A = [210, 110, 1500, 740], teilt = v === "geteilt" ? gleit(f, 24, 26) : 1, KL = [1452, 702, 258, 148], sp = 12 * teilt, drehe = v === "umgedreht";
  if (v === "geteilt" && f < 24) return kachel(...A, TEXTE.haushalt[5]);
  const x1 = mische(1710, 1010, teilt), y1 = mische(850, KL[1], teilt); let s = kachel(A[0], A[1], x1 - A[0] - sp / 2, A[3], teilt > .8 ? TEXTE.teile[0] : "") + (teilt > .05 ? kachel(x1 + sp / 2, A[1], 1710 - x1 - sp / 2, y1 - A[1] - sp / 2, teilt > .8 ? TEXTE.teile[1] : "") : "");
  if (teilt > .1) s += kachel(x1 + sp / 2, y1 + sp / 2, KL[0] - x1 - sp, 850 - y1 - sp / 2, "");
  if (drehe) {
    /* Die Hand fasst die Kachel an, sie dreht um ihre senkrechte Mitte, hinten ist sie leer */
    const u = weich(anteil(f, 60, 30)), c = Math.cos(u * PI), m = [KL[0] + KL[2] / 2, KL[1] + KL[3] / 2], hx = f < 60 ? mische(2100, m[0] + 176, gleit(f, 34, 22)) : f < 92 ? m[0] + 176 * Math.max(-.2, c) : mische(m[0] - 35, 2150, gleit(f, 100, 26));
    s += eck(...KL, INK, 0) + an(...m, eck(-KL[2] / 2, -KL[3] / 2, KL[2], KL[3], c > 0 ? GRUEN : WEISS, 6) + (c > 0 ? wort(TEXTE.teile[2], 0, 0, 226, 60) : ""), 0, Math.max(Math.abs(c), .02), 1);
    [0, 1, 2, 3, 4].forEach(i => { const q = haus(anteil(f, 126 + i * 12, 12)); if (q > 0) s += an(1112 + i * 5 - 10, 604 - i * 8, eck(-85, -110, 170, 220, WEISS, 5) + (i === 4 ? wort(TEXTE.vorlage, 0, -74, 158, 46) : "") + linie("M-62,-46H62M-62,-18H62M-62,10H62M-62,38H20", 4), -4 + (i % 3) * 4, q * .8); });
    return s + (f > 34 && f < 126 ? griffHand(hx, m[1] + 6, -78, .42) : "");
  }
  if (teilt >= .1) s += kachel(...KL, teilt > .8 ? TEXTE.teile[2] : "", GRUEN);
  /* Erster Anflug zu hoch, Runde, dann beide Füße auf der Kante */
  const Z = [1582, 704], pf = [[70, [-160, 250]], [112, [1420, 560]], [128, [2060, 470]], [140, [2060, 260]], [168, [900, 210]], [184, [860, 330]], [212, Z]]; if (f < 70) return s;
  let j = 0; while (j < pf.length - 2 && f >= pf[j + 1][0]) j++; const t = anteil(f, pf[j][0], pf[j + 1][0] - pf[j][0]), P = i => pf[Math.max(0, Math.min(pf.length - 1, i))][1], cr = q => { const [a, b, c, d] = [P(j - 1), P(j), P(j + 1), P(j + 2)].map(e => e[q]); return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); }, steht = f >= 212, zur = f >= 134 && f < 176, land = gleit(f, 190, 20);
  return s + taube(steht ? Z[0] : cr(0), steht ? Z[1] : cr(1), 3.5, { flug: steht ? (f < 218 ? (f - 212) / 12 : null) : f / 8, beine: steht ? 1 : land, voraus: steht ? 0 : land * (1 - anteil(f, 206, 6)), sp: zur ? -1 : 1, dreh: steht ? 0 : -12 * land * (1 - anteil(f, 204, 8)), blick: steht ? mische(1, -1, gleit(f, 226, 10)) : 1, zu: blinzelt(f) });
}, { varianten: { tippt: "eine Hand tippt auf die Kachel Kultur, sie rückt nach vorn", geteilt: "die Kachel teilt sich, die kleine liegt in der Ecke, eine Taube landet im zweiten Anflug darauf", umgedreht: "eine Hand dreht die kleine Kachel um, hinten ist sie leer" } });

/* ---- 906 Drei Bälle, ein Hund ---- */
const p79Baelle = motiv(300, f => {
  const G = 864, ball = (x, y, w) => D("ball", x, y, 2, { dreh: w }), roll = (ab, ziel, sinn) => { const t = f - ab; if (t < 0) return ""; const u = t / 16, a = [sinn > 0 ? -120 : 2040, 300]; if (u < 1) { const p = wirf(a, [ziel, G], 190, u); return ball(p[0], p[1], t * 14 * sinn); } const q = t - 16, x = ziel + sinn * 17 * q, h = 90 * Math.abs(Math.sin(Math.min(q, 32) / 16 * PI)) * (q < 32 ? (q < 16 ? 1 : .4) : 0); return x < -120 || x > 2040 ? "" : ball(x, G - h, 16 * 14 * sinn + sinn * 17 * q / 76 * 57); };
  /* Weg des Hundes in Abschnitten: [von Bild, bis Bild, von x, bis x] */
  const W = [[34, 74, 620, 1420], [92, 132, 1420, 460], [150, 196, 460, 1450], [214, 262, 1450, 930]], i = W.findIndex(q => f < q[1]), q = W[i < 0 ? 3 : i]; let h;
  if (i < 0) h = hund("steht-froh", wedel(f), 930, G + 2, HG, f < 268 ? wende(f, 258, -1) : 1);
  else if (f < q[0]) { const sinn = i ? Math.sign(W[i - 1][3] - W[i - 1][2]) : 1; h = hund(i ? "steht-staunt" : "steht-offen", wedel(f), q[2], G + 2, HG, i ? wende(f, q[0] - 11, sinn) : 1); }
  else { const t = anteil(f, q[0], q[1] - q[0]), u = t < .5 ? 2 * t * t * .8 + t * .2 : 1 - ((1 - t) ** 2 * 2 * .8 + (1 - t) * .2), w = Math.abs(q[3] - q[2]) * u; h = hund("rennt", Math.floor((w / GALOPP % 1) * 24), q[2] + Math.sign(q[3] - q[2]) * w, G + 2, HG, Math.sign(q[3] - q[2])); }
  return wiese() + NATUR.wolke(420, 200, 240, { form: 1 }) + NATUR.wolke(1480, 160, 280) + roll(12, 900, 1) + roll(66, 1040, -1) + roll(124, 860, 1) + h;
});

/* ---- 907 Der Hund bringt ein Schild ---- */
const p79Schilder = motiv(318, (f, v) => {
  const G = 864, einmal = v === "richtig", N = einmal ? 1 : 3, D0 = einmal ? 0 : 104, k = 2.1, RUN = einmal ? 70 : 38, WART = einmal ? 400 : 34, MX = 41 * HG, MY = G + 2 - 42 * HG, stand = [1540, 1090, 640]; let s = "", h = "";
  for (let i = 0; i < N; i++) {
    const t = f - i * D0, zielX = (einmal ? 960 : stand[i]) - MX, start = -440; if (t < 0) break; const letzte = i === N - 1, y0 = MY + 110 * k, faellt = anteil(t, RUN + 4, 5) ** 2, u = anteil(t, 0, RUN), w = (zielX - start) * (1 - (1 - u) ** 1.25), x = start + w;
    const schild = (sx, sy, dr) => an(sx, sy, D("tuerschild", 0, 110 * k, k, { text: einmal ? TEXTE.richtig : TEXTE.schilder[i], gruen: einmal, haengt: true }), dr);
    /* Nach dem Ablegen steht das Schild auf dem Boden, die Schnur sinkt nicht mit */
    s += schild(x + MX, t < RUN + 4 ? MY : mische(MY, G - 110 * k, faellt), t < RUN ? 5 * Math.sin(t * .5) : t < RUN + 4 ? 0 : 0);
    if (t < RUN) { const g2 = einmal ? "traegt" : "bringt", per = einmal ? TRAB : GALOPP; h = hund(g2, Math.floor((w / per % 1) * 24), x, G + 2, HG); }
    else if (t < RUN + WART) { const blick = einmal && t > RUN + 50 ? (t < RUN + 95 ? wende(t, RUN + 50, 1) : wende(t, RUN + 95, -1)) : 1; h = hund(t < RUN + 5 ? "haelt" : blinzelt(t, 2) ? "steht-zu" : "steht-froh", wedel(t), x, G + 2, HG, blick); }
    else if (letzte) h = hund("steht-froh", wedel(t), x, G + 2, HG);
    else { const q = t - RUN - WART, u2 = anteil(q, 5, 26), w2 = (x + 460) * u2 ** 1.2; h = q < 9 ? hund("steht-froh", 1, x, G + 2, HG, wende(q, 0, 1)) : u2 < 1 ? hund("rennt", Math.floor((w2 / GALOPP % 1) * 24), x - w2, G + 2, HG, -1) : ""; }
  }
  return wiese() + NATUR.wolke(380, 190, 240, { form: 2 }) + NATUR.wolke(1500, 220, 260, { form: 1 }) + h + s;
}, { varianten: { dreimal: "bringt drei verschiedene Schilder", richtig: "bringt genau ein Schild, es ist das richtige, und schaut sich um" } });

/* ---- 908 Die Biene und die Blüten ---- */
const BLUETEN = [[330, 560], [600, 470], [860, 610], [1120, 440], [1370, 580], [1620, 500]];
const p79Biene = motiv(290, (f, v) => {
  const eine = v === "eine", G = 858, bluete = (x, y, w, gr) => { const biege = w * .5, kx = x + biege; let b = ""; for (let i = 0; i < 7; i++) { const a = i * PI2 / 7; b += `<ellipse cx="${r1(46 * Math.cos(a))}" cy="${r1(20 * Math.sin(a))}" rx="26" ry="15" ${rand(gr ? GRUEN : WEISS, 4.5)}/>`; } return linie(`M${x},${G}Q${x - 8},${(G + y) / 2} ${r1(kx)},${y + 8}`, 7) + `<path d="M${x - 4},${G - 90}q46,-46 84,-30q-22,42 -84,30Z" ${rand(WEISS, 4.5)}/>` + an(kx, y, b + `<ellipse cx="0" cy="-3" rx="27" ry="12" ${rand(INK, 0)}/>`, w * .4); };
  /* Landeplätze mit Ankunft und Abflug */
  const halt = eine ? [[-200, 330, -1, 0], [...BLUETEN[3], 100, 999]] : [[-200, 330, -1, 0], ...BLUETEN.map(([x, y], i) => [x, y, 30 + i * 32, 42 + i * 32]), [...BLUETEN[0], 244, 999]];
  let j = 0; while (j < halt.length - 2 && f >= halt[j + 1][3]) j++; const a = halt[j], b = halt[j + 1], sitzt = f >= b[2], t = anteil(f, a[3], b[2] - a[3]), w = weich(t), p = sitzt ? [b[0], b[1]] : wirf(a, b, eine ? 60 : j === 6 ? 330 : 110, w), sp = b[0] < a[0] ? -1 : 1;
  const druck = i => halt.slice(1).reduce((m, q) => m + (q[0] === BLUETEN[i][0] ? (f >= q[2] ? feder(f, q[2], 14, 9, .5) : 0) : 0), 0);
  /* Zurück auf der ersten Blüte schaut sie hin und her */
  const ratlos = !eine && f > 254 ? (Math.floor((f - 254) / 14) % 2 ? 1 : -1) : sp;
  return wiese(862) + NATUR.wolke(1300, 170, 260, { form: 1 }) + BLUETEN.map(([x, y], i) => bluete(x, y, druck(i), i === (eine ? 3 : 0) && (eine ? f >= 100 : f >= 244))).join("") + biene(p[0], p[1] - 4 + (sitzt ? 12 : 5 * Math.sin(f * .8)) , 4.2, f, { fliegt: !sitzt, sp: ratlos, dreh: sitzt ? 0 : -8 * Math.cos(t * PI) * 1 });
}, { varianten: { alle: "landet auf jeder Blüte und sitzt am Ende wieder auf der ersten", eine: "fliegt an allen vorbei zu einer einzigen Blüte" } });

/* ---- 909 Spatz im großen Nest ---- */
const p79Nest = motiv(220, f => {
  const CX = 960, CY = 470, RX = 780, RY = 120, T = 300, zweige = (n, saat, tiefe) => { let d = ""; for (let i = 0; i < n; i++) { const a = PI * (zufall(i * 3 + saat) * .96 + .02), q = zufall(i * 5 + saat) * tiefe, r = 1 - .42 * q * q, x = CX + RX * r * Math.cos(a), y = CY + (RY * Math.sin(a)) * (1 - q * .1) + T * q * Math.sin(a) ** .45, l = 80 + 100 * zufall(i + saat * 2), w = (-Math.cos(a) * .35 + (zufall(i * 7 + saat) - .5) * .5); d += `M${r1(x - l * Math.cos(w))},${r1(y - l * Math.sin(w))}Q${r1(x)},${r1(y + 16)} ${r1(x + l * Math.cos(w))},${r1(y + l * Math.sin(w) * .8)}`; } return d; };
  if (!this_.vorn) { const mulde = `M${CX - RX},${CY}C${CX - RX + 30},${CY + 210} ${CX - 420},${CY + RY + T - 20} ${CX},${CY + RY + T - 20}S${CX + RX - 30},${CY + 210} ${CX + RX},${CY}A${RX},${RY} 0 0 1 ${CX - RX},${CY}Z`; this_.vorn = `<path d="${mulde}" ${rand(WEISS, 7)}/><clipPath id="p79n"><path d="${mulde}"/></clipPath>` + `<g clip-path="url(#p79n)">${linie(zweige(120, 4, 1), 5)}</g>` + linie(zweige(26, 9, .06), 9) + linie(zweige(26, 9, .06), 3, WEISS);
    this_.hinten = linie(`M200,1100C420,980 520,900 760,820M1720,1100C1500,980 1400,900 1160,820`, 84) + linie(`M200,1100C420,980 520,900 760,820M1720,1100C1500,980 1400,900 1160,820`, 70, WEISS) + `<ellipse cx="${CX}" cy="${CY}" rx="${RX}" ry="${RY}" ${rand(PUNKTE, 7)}/>` + linie([.12, .3, .46, .62, .8, .93].map(u => { const a = PI + PI * u; return `M${r1(CX + RX * Math.cos(a) - 90)},${r1(CY + RY * Math.sin(a) + 8)}q90,-34 190,4`; }).join(""), 6); }
  /* links, rechts, geradeaus, wieder links */
  const blick = f < 40 ? 1 : f < 90 ? mische(1, -1, gleit(f, 40, 9)) : f < 140 ? mische(-1, 1, gleit(f, 90, 9)) : mische(1, 0, gleit(f, 140, 9)), hupf = 0;
  const blatt = (x, y, w) => an(x, y, `<path d="M0,0C16,-34 64,-40 96,-18C76,16 30,24 0,0Z" ${rand(WEISS, 5)}/>` + linie("M0,0Q40,-12 78,-14", 3.5), w);
  return this_.hinten + blatt(250, 1000, -70) + blatt(1640, 1010, -110) + spatz(CX, CY + 66, 3.1, { blick, zu: blinzelt(f, 1) || (f > 176 && f < 190) }) + this_.vorn;
});
const this_ = {};

/* ---- 910 Brieftaube ---- */
const brief = (x, y, k, w = 0) => an(x, y, eck(-46, -30, 92, 60, WEISS, 5) + linie("M-46,-30L0,6L46,-30", 4), w, k);
const tuer = (x, o = {}) => eck(x - 122, 356, 244, 510, INK, 0) + eck(x - 104, 374, 208, 490, WEISS, 5) + eck(x - 80, 398, 160, 130, WEISS, 5) + eck(x - 80, 690, 160, 140, WEISS, 5) + eck(x - 62, 590, 124, 30, o.zu ? WEISS : INK, 5) + `<rect x="${x + 66}" y="636" width="18" height="34" fill="${INK}"/>` + (o.zu ? eck(x - 120, 560, 240, 34, INK, 0) + linie(`M${x - 108},577H${x + 108}`, 4, WEISS) + D("schloss", x, 700, 1.35, { offen: 0 }) : "") + (o.schild ? eck(x - 150, 262, 300, 78, o.gruen ? GRUEN : WEISS, 6) + wort(o.schild, x, 301, 264, 56) : "");
const p79Brief = motiv(300, (f, v) => {
  const einmal = v === "einmal", G = 868, T = einmal ? [960] : [330, 750, 1170, 1590], SL = 605, K = 3.4, M = [32 * K, -36 * K];
  /* Flugplan: Halt mit Ankunft, Abflug; der Schnabel steht vor dem Schlitz */
  const vor = x => [x - 40 - M[0], SL - M[1]], H = einmal ? [[-260, 420, -1, 0], [...vor(960), 60, 86], [840, 262, 128, 999]] : [[-260, 420, -1, 0], [...vor(330), 34, 56], [...vor(750), 92, 114], [...vor(1170), 150, 184], [1150, G - 12, 210, 999]];
  let j = 0; while (j < H.length - 2 && f >= H[j + 1][3]) j++; const a = H[j], b = H[j + 1], da = f >= b[2], t = weich(anteil(f, a[3], b[2] - a[3])), p = da ? [b[0], b[1] + (j === H.length - 2 ? 0 : 7 * Math.sin(f * .7))] : wirf(a, b, 60, t), ende = da && j === H.length - 2, landet = j === H.length - 2 ? anteil(f, b[2] - 14, 14) : 0;
  let s = NATUR.platte(40, 1880, G + 4, { tiefe: 60, dicke: 20 }) + NATUR.wolke(560, 200, 250, { form: 1 }) + NATUR.wolke(1460, 170, 280) + T.map((x, i) => tuer(x, { zu: !einmal && i === 2, schild: einmal ? TEXTE.profil : "", gruen: einmal })).join("") + (einmal ? "" : viel([[1000, G - 26], [1340, G - 26], [1364, G + 4], [976, G + 4]], INK) + linie(`M1010,${G - 12}H1340`, 4, WEISS));
  /* Briefe: rutschen in den Schlitz, der dritte prallt an der verschlossenen Tür ab und bleibt im Schnabel */
  const rein = (x, ab) => { const u = anteil(f, ab, 12); return u <= 0 || u >= 1 ? "" : `<clipPath id="p79s${ab}"><rect x="0" y="0" width="1920" height="${SL + 6}"/></clipPath><g clip-path="url(#p79s${ab})">${brief(x, mische(SL - 26, SL + 44, weich(u)), 1)}</g>`; };
  let haelt = true, stoss = 0; if (einmal) { s += rein(960, 72); if (f >= 72) haelt = false; } else { s += rein(330, 44) + rein(750, 102); if ((f >= 44 && f < 62) || (f >= 102 && f < 120)) haelt = false; stoss = 22 * (Math.sin(PI * anteil(f, 156, 9)) + Math.sin(PI * anteil(f, 170, 9))); }
  const zu = ende && (einmal ? f > 150 : f > 232 && f < 262) || blinzelt(f), blick = ende && !einmal ? (f > 262 ? mische(1, 0, gleit(f, 262, 10)) : 1) : 1, nase = blick < .5 ? 0 : 1;
  return s + taube(p[0] + stoss, p[1], K, { flug: ende ? null : f / 7, beine: ende ? 1 : landet, zu, blick, traegt: "", dreh: ende ? 0 : -6 }) + (haelt && !(ende && nase === 0) ? brief(p[0] + stoss + M[0] + (ende ? 14 : 34), p[1] + M[1] + (ende ? 22 : 24), 1, ende ? 14 : 4 * Math.sin(f * .7)) : haelt ? brief(p[0] + 26 * K, p[1] - 30, 1, 0) : "");
}, { varianten: { viermal: "zweimal abgeliefert, die dritte Tür ist zu", einmal: "ein einziger Flug zum Profil, dann hat sie frei" } });

/* ---- 911 Der Fisch schwimmt bis zur Quelle ---- */
const p79Fisch = motiv(300, f => {
  const QX = 3560, weit = 3080 * gleit(f, 0, 268) , C = 460, x0 = weit - 0, Y = x => C + 46 * Math.sin(x / 330), FX = 420 + 500 * gleit(f, 0, 200) , cam = weit - FX + 420, AB = [[1050, 1], [1760, -1], [2460, 1]];
  const bach = (dy, von = -300, bis = QX) => { const p = []; for (let x = von; x <= bis; x += 60) p.push([x - cam, Y(x) + dy]); return p; }, arm = (x, s) => { const y = Y(x) + s * 90; return [[x - 40, y - s * 60], [x + 150, y - s * 60], [x + 90, y + s * 110], [x - 20, y + s * 230], [x - 150, y + s * 420], [x - 330, y + s * 420], [x - 190, y + s * 200], [x - 100, y + s * 80]].map(q => [q[0] - cam, q[1]]); };
  const formen = [viel([...bach(-120), ...bach(120).reverse()], "@", 14), ...AB.map(([x, s]) => { const p = arm(x, s); return `<path d="M${ecken([p[0], p[1]])}C${ecken([p[2], p[3], p[4]])}L${ecken([p[5]])}C${ecken([p[6], p[7], p[0]])}Z" ${rand("@", 14)}/>`; }), `<ellipse cx="${r1(QX - cam)}" cy="${r1(Y(QX))}" rx="210" ry="190" ${rand("@", 14)}/>`];
  const wasser = formen.join("").replaceAll('"@"', `"${INK}"`) + formen.map(q => q.replaceAll('"@"', `"${WEISS}"`).replace(/stroke="[^"]*"/g, 'stroke="none"')).join("");
  let wellen = ""; for (let i = 0; i < 34; i++) { const lauf = ((i * 251 - f * 9) % 4000 + 4000) % 4000 - 200, x = lauf, y = Y(x) + (zufall(i + 3) - .5) * 180; if (x - cam > -100 && x - cam < 2000 && x < QX - 60) wellen += `M${r1(x - cam)},${r1(y)}q18,-12 36,0t36,0`; }
  const schild = AB.map(([x, s], i) => D("schild", x - cam + 250 + (s > 0 ? -10 : 0), Y(x) + (s > 0 ? 390 : -128), 1.06, { text: TEXTE.kopie })).join(""), qx = QX - cam, qy = Y(QX);
  const quelle = [0, 1, 2].map(i => { const u = ((f / 34 + i / 3) % 1); return `<ellipse cx="${r1(qx + 40)}" cy="${r1(qy)}" rx="${r1(20 + 130 * u)}" ry="${r1(16 + 112 * u)}" fill="none" stroke="${INK}" stroke-width="${r1(5 * (1 - u) + .5)}"/>`; }).join("") + viel([[qx + 120, qy - 190], [qx + 200, qy - 250], [qx + 300, qy - 200], [qx + 330, qy - 60], [qx + 300, qy + 120], [qx + 210, qy + 190], [qx + 130, qy + 130], [qx + 190, qy + 20]], WEISS, 7) + linie(`M${qx + 220},${qy - 200}l20,90l-26,60M${qx + 260},${qy + 20}l-30,70`, 5) + D("schild", qx + 40, qy + 500, 1.3, { text: TEXTE.quelle, gruen: true });
  const wx = weit + 420, fy = Y(wx) + 8 * Math.sin(f * .12), st = Math.atan(46 / 330 * Math.cos(wx / 330)) * 180 / PI;
  return wasser + linie(wellen, 4) + schild + quelle + fisch(wx - cam, fy, 4.6, f < 268 ? f * 1.2 : 322 + (f - 268) * .45, st * .7);
});

/* ---- 912 Die Taube landet, wartet, schaut ---- */
const p79Taube = motiv(230, (f, v) => {
  const zu = blinzelt(f, 2);
  if (v === "schaukel") {
    const w = 9 * Math.sin(f / 15), L = 470, O = 180, X = 960, W = w * PI / 180, p = [X + L * Math.sin(-W), O + L * Math.cos(W)];
    return NATUR.platte(420, 1500, 868, { tiefe: 70, dicke: 20 }) + linie(`M600,860L700,${O - 20}L800,860M1120,860L1220,${O - 20}L1320,860`, 22) + linie(`M600,860L700,${O - 20}L800,860M1120,860L1220,${O - 20}L1320,860`, 11, WEISS) + eck(660, O - 36, 600, 30, WEISS, 6) + an(X, O, linie(`M-120,0V${L}M120,0V${L}`, 6) + eck(-150, L, 300, 24, INK, 0) + taube(0, L, 4, { zu, blick: f > 96 && f < 150 ? mische(1, 0, gleit(f, 96, 9)) : f >= 150 ? mische(0, 1, gleit(f, 150, 9)) : 1, gruen: false }), w);
  }
  if (v === "haltestelle") {
    /* Der Bus kommt, hält und fährt weiter; sie schaut ihm nicht nach */
    const x = f < 96 ? mische(2560, 1000, 1 - (1 - anteil(f, 20, 76)) ** 2) : f < 136 ? 1000 : mische(1000, -900, anteil(f, 136, 70) ** 2), rad = (1000 - x) / 74 * 57, B = 560;
    const bus = an(x, 800 + (f > 96 && f < 136 ? 2 * Math.sin(f * 1.4) : 0), eck(-B, -430, 2 * B, 400, WEISS, 7) + eck(-B, -96, 2 * B, 66, INK, 0) + [-3, -2, -1, 0, 1, 2].map(i => eck(i * 170 + 26 - 40, -380, 146, 150, INK, 0)).join("") + [-330, 330].map(q => `<circle cx="${q}" cy="-10" r="74" ${rand(INK, 6)}/><circle cx="${q}" cy="-10" r="30" ${rand(WEISS, 5)}/>` + an(q, -10, linie("M-26,0H26M0,-26V26", 5), rad)).join(""));
    return eck(0, 866, 1920, 14, INK, 0) + bus + eck(1660, 330, 24, 540, WEISS, 6) + `<circle cx="1672" cy="330" r="96" ${rand(WEISS, 7)}/>` + wort("H", 1672, 330, 110, 120) + taube(1660, 236, 3.4, { zu: zu || (f > 100 && f < 130), blick: 1 });
  }
  if (v === "lupe") {
    /* Auf dem Punkt sitzt schon die Taube; die Lupe kommt, sie rückt mit drei Schritten zur Seite */
    const G = 770, u = anteil(f, 96, 42), n = 3, i = Math.min(Math.floor(u * n), n - 1), q = u * n - i, x = 900 - 300 * (i + weich(q)) / n, hx = f < 60 ? mische(2300, 1330, gleit(f, 24, 36)) : mische(1330, 930, gleit(f, 130, 30)), hy = mische(300, 700, gleit(f, 130, 30)), blick = f < 40 ? 1 : f < 170 ? 1 : mische(1, 1, 0);
    return an(960, 840, viel([[-700, -300], [700, -300], [860, 20], [-860, 20]], WEISS, 6) + linie("M-770,-140H790M-300,-300L-380,20M330,-300L420,20", 26) + linie("M-770,-140H790M-300,-300L-380,20M330,-300L420,20", 15, WEISS)) + `<ellipse cx="920" cy="${G}" rx="74" ry="30" ${rand(f > 130 ? GRUEN : INK, 6)}/>` + taube(x, G - (u > 0 && u < 1 ? 14 * Math.sin(PI * q) : 0), 4.6, { zu, blick: f < 72 ? 1 : f < 96 ? 1 : 1, beine: 1 }) + (f > 24 ? (() => { const k = 3.4; return an(hx, hy, `<circle r="150" fill="${WEISS}" fill-opacity="0" stroke="${INK}" stroke-width="30"/><circle r="150" fill="none" stroke="${WEISS}" stroke-width="14"/>` + linie("M118,118L300,300", 40) + linie("M-92,-52Q-70,-96 -26,-104", 6)) + griffHand(hx + 350, hy + 330, -50); })() : "");
  }
  if (v === "nadel") {
    const G = 830, X = 760, L = 70, t = anteil(f, 0, L), p = f < L ? [mische(-300, X, 1 - (1 - t) ** 1.6), mische(160, G, 1 - (1 - t) ** 2)] : [X, G], da = f >= L, sch = f > 150 && f < 206 ? Math.cos((f - 150) / 7 * PI) : 1, neig = da && f < 146 ? 10 * gleit(f, 92, 12) * (1 - gleit(f, 134, 10)) : 0;
    return an(960, 850, viel([[-560, -120], [560, -120], [700, 30], [-700, 30]], WEISS, 6) + linie("M-630,-44H640M150,-120L190,30", 22) + linie("M-630,-44H640M150,-120L190,30", 12, WEISS)) + D("stecknadel", 1080, 820, 2.6, { kopf: "leer" }, 5 * Math.sin(f / 9) * (1 - anteil(f, 60, 60))) + taube(p[0], p[1], 5, { flug: da ? (f < L + 6 ? (f - L) / 12 : null) : f / 7, beine: da ? 1 : gleit(f, 46, 18), voraus: da ? 0 : gleit(f, 46, 16) * (1 - anteil(f, 64, 6)), dreh: da ? neig : -10 * gleit(f, 46, 16) * (1 - anteil(f, 62, 8)), zu: zu || (f > 206), blick: sch });
  }
  /* Landebahn: Sinkflug, Aufsetzen, Ausrollen mit gestreckten Füßen */
  const G = 806, X0 = 470, AUF = 78, t = f - AUF, rollt = 1 - (1 - anteil(f, AUF, 66)) ** 2, x = f < AUF ? mische(-560, X0, anteil(f, 0, AUF)) : X0 + 780 * rollt, y = f < AUF ? G - 560 * (1 - anteil(f, 0, AUF)) ** 1.7 : G, setzt = f >= AUF, steht = f >= AUF + 66;
  const staub = setzt && f < AUF + 60 ? [0, 1, 2].map(i => { const u = ((t + i * 6) % 18) / 18; return linie(`M${r1(x - 60 - 90 * u)},${r1(G + 2 - 18 * u - i * 5)}h${r1(-34 * (1 - u) - 4)}`, 5); }).join("") : "";
  return D("striche", 960, 868, 1.32, { zahlen: ["3,5", "12", "7"] }) .replace("translate(960 868)", "translate(960 736)") + staub + taube(x, y, 4.6, { flug: steht ? (f < AUF + 72 ? (f - AUF - 66) / 12 : null) : setzt ? .02 + .05 * Math.sin(f * .9) : f < 40 ? f / 8 : .1 + .04 * Math.sin(f * .7), beine: gleit(f, 44, 16), voraus: gleit(f, 56, 16) * (steht ? 1 - gleit(f, AUF + 66, 6) : 1), dreh: steht ? 0 : -9 * gleit(f, 50, 16) * (setzt ? 1 - rollt : 1), zu, blick: steht ? mische(1, 0, gleit(f, AUF + 84, 9)) : 1 });
}, { varianten: { striche: "landet auf den Strichen und rollt aus", lupe: "sitzt auf dem Punkt und rückt höflich zur Seite", schaukel: "sitzt auf der Schaukel und schwingt mit", haltestelle: "sitzt auf dem Haltestellenschild, ein Bus kommt und fährt weiter", nadel: "landet neben der Nadel, betrachtet sie und schüttelt den Kopf" } });

/* ---- 913 Der Igel rollt sich ein ---- */
const p79Igel = motiv(310, (f, v) => {
  const G = 866, K = 7;
  if (v === "ankuendigung") return an(960, 0, "") + igel(860, 720, 10, anteil(f, 40, 46), { zu: blinzelt(f) }) + an(1340, 720, papier(330, 390, TEXTE.ankuendigung), -3) + linie("M480,724H1560", 6);
  if (v === "stuhl") { const ein = 1 - anteil(f, 50, 44); return NATUR.platte(330, 1590, 868, { tiefe: 60, dicke: 18 }) + D("stuhl", 560, 868, 2.4) + igel(576, 868 - 88 * 2.4, 4.6, ein, { zu: f < 100 || blinzelt(f), neig: 5 * gleit(f, 120, 14) * (1 - ein) }) + D("tisch", 1170, 868, 1.55) + an(1100, 868 - 176 * 1.55, papier(230, 270, TEXTE.rechnung, GRUEN)); }
  const klein = gleit(f, 92, 96), geh = Math.max(0, f - 246), v0 = 3.1, x = 420 + v0 * geh * Math.min(1, geh / 10 + .4), ein = f < 200 ? anteil(f, 36, 40) : 1 - anteil(f, 200, 40);
  return NATUR.platte(90, 1830, 870, { tiefe: 60, dicke: 20 }) + D("pflichtwand", 1300, G - 6, 1.42, { klein, gruen: true }) + igel(x, G, K, ein, { geht: geh ? (x - 420) / (12 * K) + .01 : 0, zu: blinzelt(f) });
}, { varianten: { wand: "vor der Wand aus Pflichtfeldern", ankuendigung: "rollt sich neben einer Ankündigung ein und bleibt so", stuhl: "sitzt eingerollt auf einem Stuhl, entrollt sich und schaut mit auf die Rechnung" } });

Object.assign(EFFEKTE, { p79Fenster, p79Kacheln, p79Baelle, p79Schilder, p79Biene, p79Nest, p79Brief, p79Fisch, p79Taube, p79Igel });
}
