/* Spezialeffekte, Paket 47: Geld, Amt, Zuständigkeit. Zehn Motive mit eigener Bühne. Aufbau: EFFEKTE.md, Bauweise.
   Figuren aus kern/mensch.js, Köpfe aus quelle.py. */
"use strict";
{
const K = "p47";
/* ---- Bewegliche Figuren (kern/mensch.js) ----------------------------------
   POSE[name] = i => Angaben für eine Figur, die nach rechts blickt: [0] ist der nahe Arm oder Fuß. Orte (h: Hände, fuesse) in
   Einheiten ab dem Fußpunkt. i zählt Bilder eines Übergangs oder, beim Gehen, Doppelschritte. */
const EINHEIT = 2.88;                                         // Bildpunkte je Einheit bei Größe 1: rund 270 hoch
const POSE = {}, WER = {};
let JETZT = 0;
const Arm = (a, b, hand = "locker") => ({ winkel: [a, b], hand });
const HAENGT = Arm(-4, 18), HOCH = Arm(150, 12, "offen"), ZUCKT = Arm(16, 98, "offen");
const FROH = { augen: "froh", mund: "lachen" }, STAUNT = { augen: "gross", brauen: "hoch", mund: "staunen" }, SORGE = { augen: "gross", brauen: "sorge", mund: "welle" }, MUEHE = { augen: "kneifen", brauen: "tief", mund: "gepresst" };
/* Gehen kommt aus MENSCH.gang: geh("name", f, ab, n, von, bis, y, g) füllt die n Bilder ab ab mit dem Weg von von nach bis und gibt eine
   Lage für person(). sp ist die Blickrichtung; geht der Weg dagegen, geht die Figur rückwärts */
const gang = (mehr = {}) => () => mehr;
const wegstueck = (f, ab, n, von, bis, y, g, mehr = {}) => { const m = EINHEIT * g, s = mehr.lauf ? 30 : 17, k = Math.max(1, Math.round(Math.abs(bis - von) / (s * m))); return MENSCH.gang(f, { von, bis, y, ab, g: m, schritt: s, takt: n / (k + 1), ...mehr }); };
const geh = (name, f, ab, n, von, bis, y, g = 1, sp = bis < von ? -1 : 1, mehr = {}) => { const q = wegstueck(f, ab, n, von, bis, y, g, { blick: sp < 0 ? 270 : 90, ...mehr }); return [name, q, q.x, y, g, sp]; };
/* von einer Haltung zur nächsten in n Bildern; ein Arm geht dabei seinen Weg über die Gelenke */
const folge = (a, b, n = 6) => i => zwischen(a, b, MENSCH.weich(i / n));
function zwischen(a, b, t) {
  if (t <= 0) return a; if (t >= 1) return b;
  const ohne = q => { const { h, ...r } = q; return { blick: 90, ...r }; }, hand = q => [0, 1].map(j => q.h && q.h[j] || HAENGT), A = hand(a), B = hand(b);
  return { ...MENSCH.misch(ohne(a), ohne(b), t), h: [0, 1].map(j => ({ von: A[j], nach: B[j], t })) };
}
const pose = (wer, l) => { for (const n in l) { WER[n] = wer; POSE[n] = typeof l[n] === "function" ? l[n] : () => l[n]; } };
/* Angaben für MENSCH: Fußpunkt x, y, Größe g, sp = −1 blickt nach links, mehr überschreibt */
function angaben([name, i = 0, x, y, g = 1, sp = 1, mehr = {}], w = 5) {
  const geht = typeof i === "object" ? i : null, m = EINHEIT * g, { h, fuesse, sitz, ...p } = POSE[name](geht ? 0 : Math.max(i, 0)), ort = q => [x + sp * q[0] * m, y + q[1] * m], um = l => sp < 0 ? [l[1], l[0]] : l;
  const arm = e => !e ? HAENGT : Array.isArray(e) ? { zu: ort(e), hand: e[2] || "faust" } : e.von ? { ...e, von: arm(e.von), nach: arm(e.nach), hand: e.hand || (e.t < 0.5 ? arm(e.von) : arm(e.nach)).hand } : e;
  const b = p.blick ?? 90, q = { lid: MENSCH.lid(JETZT, name.length + name.charCodeAt(0)), ...p, x, y, g: m, wer: WER[name], strich: w, blick: sp < 0 ? 360 - b : b, arme: um((h || [HAENGT, HAENGT]).map(arm)), ...mehr };
  if (geht) { const schwingt = um(geht.arme); return { ...q, x: geht.x, blick: geht.blick, huefte: geht.huefte, beine: geht.beine, lehne: geht.lehne + (p.lehne || 0), kopf: { ...p.kopf, neig: geht.kopf.neig + (p.kopf?.neig || 0) }, arme: um([0, 1].map(j => h && h[j] ? arm(h[j]) : schwingt[j])), ...mehr }; }
  if (p.huefte) q.huefte = [p.huefte[0] * sp, p.huefte[1]];
  if (sitz) q.sitz = ort(sitz);
  if (fuesse) q.beine = um(fuesse.map(e => ({ winkel: 0, ...e, fuss: ort(e.fuss || e) })));
  return q;
}
/* Die Person zu Bild f: lage(f) nennt Haltung und Ort. An den Bildern in wechsel geht sie in n Bildern von der alten Haltung in die neue. */
function person(f, lage, wechsel = [], n = 6) {
  let q = angaben(lage(f));
  for (const a of wechsel) if (f >= a && f < a + n) { const v = lage(a - 0.001), z = lage(f); v[2] = z[2]; v[3] = z[3]; v[4] = z[4]; q = { ...MENSCH.misch(angaben(v), q, MENSCH.weich((f - a + 1) / (n + 1))), x: q.x, y: q.y, g: q.g, strich: q.strich, lid: q.lid, wer: q.wer }; }
  return q;
}
const zeichne = (q, mehr) => MENSCH.zeichne(mehr ? { ...q, ...mehr } : q);
/* Hände im Bild, [0] die nahe (der Figur, die nach rechts blickt) */
const haende = (q, sp = 1) => { const h = MENSCH.stelle({ ...q, ding: "@@" }).haende; return sp < 0 ? [h[1], h[0]] : h; };
/* ---- Hilfen (in den Paketen 7 bis 10 gleich) ---------------------------- */
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g._bild !== svg) { g._bild = svg; g.innerHTML = svg; } }
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
/* Ablauf: [[ab, name, Bild, Bilder je f], …] → [name, Bild] */
function ablauf(l, f) { let q = l[0]; for (const e of l) if (f >= e[0]) q = e; return [q[1], (q[2] || 0) + (f - q[0]) * (q[3] === undefined ? 0.5 : q[3])]; }
/* Weg durch Wegpunkte [Bild, Dauer, x, y, Sprunghöhe] auf der Hauskurve */
function lauf(p, f) {
  let [, , x, y] = p[0];
  for (const [ab, n, zx, zy, h = 0] of p.slice(1)) {
    if (f < ab) break;
    const u = h ? anteil(f, ab, n) : weg(f, ab, n), t = anteil(f, ab, n);
    x = mische(x, zx, u); y = mische(y, zy, u) - 4 * h * t * (1 - t);
  }
  return [x, y];
}
const rechteck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const hell = (d, w = 3.5, mehr = "") => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${mehr}/>`;   // Linie auf einer schwarzen Fläche
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const flaeche = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const RUND = ' stroke-linecap="round" stroke-linejoin="round"';
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
/* Zeichen ! und ? in der Schrift des Hauses */
const zeichen = (t, x, y, g, fill = INK) => `<text x="${r1(x)}" y="${r1(y)}" font-family="'Zilla Slab',serif" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}">${t}</text>`;
/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
/* Sprechblase: Spitze bei (0, 0), Mitte bei (x, y), halbe Maße a und b */
const blase = (x, y, a, b, w = 5) => { const s = x < 0 ? -1 : 1; return `<path d="M0,0L${r1(x - s * a * 0.62)},${r1(y + b * 0.79)}A${a},${b} 0 1 ${s > 0 ? 1 : 0} ${r1(x - s * a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; };
/* Strahlen um einen Punkt zwischen den Winkeln a0 und a1 */
const strahlen = (x, y, r0, r2, a0, a1, n, w = 8) => { let d = ""; for (let i = 0; i < n; i++) { const a = mische(a0, a1, n > 1 ? i / (n - 1) : 0); d += `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + r2 * Math.cos(a))},${r1(y + r2 * Math.sin(a))}`; } return strich(d, w); };
/* vierzackiger Stern, das Zeichen für KI */
const stern = (x, y, r, fill = WEISS, w = 5) => { const p = []; for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.3 : r, a = i * Math.PI / 4 - Math.PI / 2; p.push([x + q * Math.cos(a), y + q * Math.sin(a)]); } return flaeche(p, fill, w); };
const papier = (id, boden) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>` + (boden ? NATUR.platte(40, 1880, boden, { tiefe: 110, dicke: 18 }) : "");
/* federt nach einem Stoß bei Bild ab aus: 1, −…, 0 */
const feder = (f, ab, dauer = 6, tempo = 0.9) => f < ab ? 0 : Math.exp(-(f - ab) / dauer) * Math.cos((f - ab) * tempo);
/* wächst von 0 auf 1 und schießt kurz darüber hinaus */
const plopp = (f, ab, n = 9) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; };
/* isometrische Ebene als Matrix: x läuft entlang r (oder l), y nach unten */
const ebene = (art, r, l, z, s) => { const [x, y] = ipw(r, l, z, s), a = 24 * s, b = 12 * s; return `matrix(${art === "r" ? `1 .5 0 1 ${r1(x)} ${r1(y)}` : art === "l" ? `1 -.5 0 1 ${r1(x)} ${r1(y)}` : `${a / 100} ${b / 100} ${-a / 100} ${b / 100} ${r1(x)} ${r1(y)}`})`; };
/* ---- Hilfen dieses Pakets ------------------------------------------------ */
const R = `url(#${K}r)`;
/* Bühne: Papier, Standfläche, n Ebenen */
const buehne = (el, boden, n) => { el.innerHTML = papier(K + "r", boden) + "<g></g>".repeat(n); return [...el.children].slice(-n); };
/* Der Film nutzt die Bilder 0 bis ende. Danach schiebt sich im Portal das Anfangsbild herein, so schließt die Schleife ohne Sprung. */
const RUECK = 20;
/* dehnung: [[ab, bis, Faktor], …] in Bildern des Ablaufs. Ein Abschnitt läuft um den Faktor langsamer, damit niemand hetzt; ende bleibt das letzte Bild im Film */
function uhr(l) { return f => { let t = 0, u = 0; for (const [a, b, k] of l) { if (f < u + a - t) return t + f - u; u += a - t; t = a; const d = (b - a) * k; if (f < u + d) return t + (f - u) / k; u += d; t = b; } return t + f - u; }; }
function einmal(ende, e, dehnung = []) {
  const zeit = uhr(dehnung);
  return {
    n: ende + 1 + RUECK, ...(e.varianten ? { varianten: e.varianten } : {}),
    baue(svg, v, o) {
      svg.innerHTML = `<defs><clipPath id="${K}b"><rect width="${W}" height="${H}"/></clipPath></defs>` + `<g clip-path="url(#${K}b)"></g>`.repeat(2); this.g = [...svg.children].slice(1);
      this.e = this.g.map(g => { const x = Object.create(e); x.baue(g, v, o); return x; });
      this.e[1].zeige(0);
    },
    zeige(f) {
      JETZT = Math.min(f, ende); const t = zeit(JETZT);
      const u = weg(f, ende, RUECK + 1); zeig(this.g[1], u > 0);
      this.e[0].zeige(t);
      schiebe(this.g[0], -W * u, 0); schiebe(this.g[1], W * (1 - u), 0);
    }
  };
}
/* Bildausschnitt: die ganze Bühne vergrößert, der Boden landet auf Höhe unten */
const nah = (el, g, x0, boden, unten = 900) => { el.setAttribute("transform", `translate(${r1(-x0 * g)} ${r1(unten - boden * g)}) scale(${g})`); };
/* Rechteck um (0, 0) im Bild an (x, y), gedreht */
const an = (x, y, w, svg, g = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})${g === 1 ? "" : ` scale(${Math.max(g, 0.001).toFixed(3)})`}">${svg}</g>`;
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const punkt = (x, y, r) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"/>`;
/* Fall mit Beschleunigung: 0 … 1 */
const fall = (f, ab, n) => anteil(f, ab, n) ** 2;
/* Wurf von a nach b, Scheitel h darüber */
const wurf = (a, b, h, t) => [mische(a[0], b[0], t), mische(a[1], b[1], t) - 4 * h * t * (1 - t)];
/* Kippen und Ausklingen nach dem Aufsetzen */
const stoss = (f, ab, h) => f < ab || f > ab + 8 ? 0 : h * Math.sin(Math.PI * (f - ab) / 8);
/* Seil von a nach b mit Durchhang d */
const seil = (a, b, d) => `M${ecken([a])}Q${r1((a[0] + b[0]) / 2)},${r1((a[1] + b[1]) / 2 + 2 * d)} ${ecken([b])}`;
/* kleine Sinnbilder in 60 × 60 um (x, y) */
const sinnbild = (art, x, y, g = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g})">${{
  haus: `<path d="M-19,-6V24H19V-6L0,-24Z" fill="${WEISS}"/>` + strich("M-26,-2L0,-26L26,-2M-19,-6V24H19V-6M-6,24V6H6V24", 5),
  telefon: rechteck(-15, -27, 30, 54, WEISS, 5) + strich("M-6,18H6", 3.5),
  kuchen: rechteck(-26, 0, 52, 24, WEISS, 5) + strich("M-26,11l9,6l8,-6l9,6l9,-6l8,6l9,-6M0,0V-16", 3.5) + `<rect x="-4" y="-28" width="8" height="10"/>`,
  uhr: kreis(0, 0, 25) + strich("M0,-15V0L11,8", 3.5),
  herz: `<path d="M0,24L-24,-2Q-28,-22 -12,-22Q-3,-22 0,-10Q3,-22 12,-22Q28,-22 24,-2Z" fill="${INK}"/>`,
  brief: rechteck(-27, -19, 54, 38, WEISS, 5) + strich("M-27,-19L0,4L27,-19", 3.5),
  person: `<path d="M-24,26V20Q-24,4 0,4T24,20V26Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>` + kreis(0, -11, 14, WEISS, 3.5)
}[art]}</g>`;
/* Münze von vorn, gedreht um w Grad */
const muenze = (x, y, r = 15, fill = WEISS, w = 0, d = 5) => an(x, y, w, kreis(0, 0, r, fill, d) + (r > 26 ? `<circle r="${r1(r * 0.76)}" fill="none" stroke="${INK}" stroke-width="${r1(d * 0.7)}"/>` : "") + strich(`M0,${r1(-r * 0.42)}V${r1(r * 0.42)}M${r1(-r * 0.16)},${r1(-r * 0.24)}L0,${r1(-r * 0.42)}`, Math.max(4, r * 0.13)));

/* ---- 313 Kettenglied: Platz in einer Perspektive, r läuft nach rechts vorn, l nach links vorn ---- */
pose("schirm", { "k-haelt": {} }); pose("bommel", { "k-haelt2": {} }); pose("dutt", { "k-geht": gang(), "k-steht": {} });
const p47kette = einmal(246, {
  baue(el) { [this.platz, this.rad, this.turm, this.bus, this.kette, this.fig, this.vorn] = buehne(el, 0, 7); },
  zeige(f) {
    const AUF = 128, frei = Math.max(0, f - AUF), S = 2.15, X0 = 676, Y0 = 196, m = 2.05;
    const O = (r, l, z = 0) => { const q = ipw(r, l, 0, S); return [X0 + q[0], Y0 + q[1] - z]; }, k_ = (r, l, z, a, b, h, w = 5, c = [WEISS, WEISS, WEISS]) => `<g transform="translate(${X0} ${Y0})">${kasten(r, l, z / S, a, b, h / S, S, c[0], c[1], c[2], w)}</g>`;
    const auf = (r, l, z, svg) => { const q = O(r, l, z); return `<g transform="matrix(.894 .447 0 1 ${r1(q[0])} ${r1(q[1])})">${svg}</g>`; };   // Bild auf einer Wand, die entlang r steht
    if (!this.platz._da) { this.platz._da = 1; this.platz.innerHTML = k_(0, 0, -18, 19, 8, 18) + strich(`M${ecken([O(0, 4.2)])}L${ecken([O(19, 4.2)])}`, 3.5) + k_(17.2, 6.1, 0, 0.9, 0.9, 104) + kreis(...O(17.2, 6.6, 82), 9, WEISS, 5); }
    // Alles, was die Kette hält, zittert beim Ziehen und läuft danach los
    const takt = f < AUF - 24 ? Math.max(0, Math.sin(f * 0.26)) : 0, zitter = takt > 0.3 ? 2.4 * Math.sin(f * 2.3) : 0, lauf_ = frei < 1 ? 0 : frei < 30 ? frei * frei / 60 : frei - 15;
    { const R0 = 124, N = [3, 1.9, 168], rw = lauf_ * 1.6 + zitter * 0.3, bein = l => strich(`M${ecken([O(1.5, l)])}L${ecken([O(N[0], l, N[2])])}L${ecken([O(4.5, l)])}`, 9, RUND);
      let sp = "", go = ""; for (let k = 0; k < 8; k++) { const a = (k * 45 + rw) * Math.PI / 180, x = R0 * Math.cos(a), y = R0 * Math.sin(a); sp += `M0,0L${r1(x)},${r1(y)}`; go += an(x, y, 6 * Math.sin(f * 0.2 + k) * Math.min(1, frei / 20), strich("M0,0V13", 3.5) + flaeche([[-20, 13], [20, 13], [15, 40], [-15, 40]], WEISS, 5)); }
      setze(this.rad, bein(1.3) + auf(...N, `<circle r="${R0}" fill="none" stroke="${INK}" stroke-width="7"/><circle r="${R0 - 16}" fill="none" stroke="${INK}" stroke-width="3.5"/>` + strich(sp, 3.5) + go) + bein(2.5) + kreis(...O(N[0], 2.5, N[2]), 13, WEISS, 5)); }
    { const zw = lauf_ * 9 + zitter, zp = (zw - 90) * Math.PI / 180, zk = (zw / 8 + 200) * Math.PI / 180, r = 6, l = 1, b = 1.7, h = 270, sp = O(r + b / 2, l + b / 2, h + 92);
      setze(this.turm, k_(r, l, 0, b, b, h) + k_(r - 0.15, l - 0.15, h, b + 0.3, b + 0.3, 12) + [[[r - 0.15, l + b + 0.15], [r + b + 0.15, l + b + 0.15]], [[r + b + 0.15, l + b + 0.15], [r + b + 0.15, l - 0.15]]].map(q => flaeche([O(...q[0], h + 12), O(...q[1], h + 12), sp])).join("")
        + auf(r + b / 2, l + b, h - 52, kreis(0, 0, 34, WEISS, 5) + strich(`M0,0L${r1(26 * Math.cos(zp))},${r1(26 * Math.sin(zp))}M0,0L${r1(17 * Math.cos(zk))},${r1(17 * Math.sin(zk))}`, 5, RUND)) + auf(r + b / 2, l + b, 0, rechteck(-17, -62, 34, 62, WEISS, 3.5) + rechteck(-12, -150, 24, 42, WEISS, 3.5))); }
    // Bus: steht hinter der Kette und fährt nach dem Lösen los
    const br = 10 + zitter * 0.02 + 4.7 * (frei < 14 ? 0 : (t => t * t * (3 - 2 * t))(anteil(f, AUF + 14, 84)));
    { const A = 3.9, B = 1.7, l = 1.3, u = 51.6 / 0.894, w = br * u / 25, rad_ = r => auf(r, l + B, 25, kreis(0, 0, 25, WEISS, 5) + kreis(0, 0, 8, WEISS, 3.5) + strich([0, 1, 2].map(k => { const a = w + k * PI2 / 3; return `M${r1(8 * Math.cos(a))},${r1(8 * Math.sin(a))}L${r1(22 * Math.cos(a))},${r1(22 * Math.sin(a))}`; }).join(""), 3.5));
      const front = (z, y0, y1, h) => [O(br + A, l + B * y0, z), O(br + A, l + B * y1, z), O(br + A, l + B * y1, z + h), O(br + A, l + B * y0, z + h)];
      setze(this.bus, k_(br, l, 16, A, B, 98, 5, [WEISS, INK, INK]) + strich(`M${ecken([O(br + A, l + B, 21)])}L${ecken([O(br + A, l + B, 111)])}`, 3.5, ` stroke="${WEISS}"`).replace(`stroke="${INK}" `, "") + auf(br, l + B, 16, [0, 1, 2].map(k => rechteck(14 + k * 58, -84, 46, 40, WEISS, 3.5)).join("") + rechteck(188, -84, 28, 78, WEISS, 3.5) + hell("M6,-26H178", 3.5)) + flaeche(front(62, 0.12, 0.88, 38), WEISS, 3.5) + [0.2, 0.8].map(q => kreis(...O(br + A, l + B * q, 38), 7, WEISS, 3.5)).join("") + rad_(br + 0.8) + rad_(br + 2.95)
        + (frei > 18 && frei < 92 ? strich([[0.4, 30], [0.9, 62], [0.4, 92]].map(([d, z]) => `M${ecken([O(br - 0.4, l + B * 0.7, z)])}L${ecken([O(br - 0.4 - d - 0.12 * (f % 4), l + B * 0.7, z)])}`).join(""), 5, RUND) : "")); }
    // Hauptkette entlang r auf l = 6.5, vom Pfosten rechts zu den beiden, die ziehen
    const L = 6.55, zug_ = -0.16 * takt, HZ = 100, faellt = (r, z) => { const v = r > 9 ? 1 + (r - 9) * 0.7 : 1 + (9 - r) * 0.7; return mische(z, 7 + 75 * Math.max(0, (r - 15.7) / 1.5) ** 2, fall(f, AUF + v, 12)); };
    const hoehe = r => r < 1.2 ? mische(8, 88, Math.max(0, r) / 1.2) : r <= 4.9 ? 92 : mische(92, 82, (r - 4.9) / 12.3) - (26 - 18 * takt) * 4 * (r - 4.9) * (17.2 - r) / 151 + zitter * Math.sin(r * 2);
    const K_ = r => O(r + (r < 9 ? zug_ : zug_ * (17.2 - r) / 8.2), L + (f < AUF ? 0 : 0.14 * Math.sin(r * 2.1) * weg(f, AUF, 14)), faellt(r, hoehe(r)));
    const glieder = (p, q = 1, ab = 0) => { let ring = "", kante = ""; for (let k = 0; k < p.length - 1; k++) { const a = p[k], b = p[k + 1], w = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, l = Math.hypot(b[0] - a[0], b[1] - a[1]) + 9 * q, x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
      if ((k + ab) % 2) kante += an(x, y, w, strich(`M${r1(-l / 2)},0H${r1(l / 2)}`, 13 * q, RUND) + `<path d="M${r1(-l / 2)},0H${r1(l / 2)}" stroke="${WEISS}" stroke-width="${6 * q}" stroke-linecap="round"/>`);
      else ring += an(x, y, w, `<rect x="${r1(-l / 2)}" y="${-10 * q}" width="${r1(l)}" height="${20 * q}" rx="${10 * q}" fill="none" stroke="${INK}" stroke-width="${12 * q}"/><rect x="${r1(-l / 2)}" y="${-10 * q}" width="${r1(l)}" height="${20 * q}" rx="${10 * q}" fill="none" stroke="${WEISS}" stroke-width="${5 * q}"/>`); }
      return ring + kante; };
    const D = 0.6, stueck = (a, b) => { const p = []; for (let k = Math.round(a / D); k <= Math.round(b / D); k++) p.push(K_(k * D)); return glieder(p, 1, Math.round(a / D)); };
    // Seitenketten: vom Fuß des Riesenrads, vom Turm und vom Bus zur Hauptkette
    setze(this.kette, [[3, 2.5, 60, 3], [6.85, 2.7, 40, 6.6], [10.6, 3, 40, 10.8]].map(([r, l, z, zu], k) => { const n = 9, los = weg(f, AUF + 3 + k * 2, 12), E = K_(zu), p = []; for (let i = 0; i <= n; i++) { const u = i / n, A = O(r, l, z), b = [mische(A[0], E[0], u), mische(A[1], E[1], u) + 4 * (14 - 10 * takt) * u * (1 - u)], t = fall(f, AUF + 3 + k * 2 + u * 3, 11), c = O(r - 0.3 * u, mische(l + 0.15, L - 0.5, u), i ? 5 : mische(z, 5, t)); p.push([mische(b[0], c[0], t), mische(b[1], c[1], t)]); } return glieder(p, 0.75); }).join(""));
    // die beiden ziehen, fallen beim Lösen auf den Hosenboden und jubeln
    const zieht = (n, r, k) => { const B = O(r + zug_, L), a = K_(r + 0.62), b = K_(r + 1), fu = d => O(r + 0.3 + d, L + (d > 0 ? 0.24 : -0.24)), q = [n, 0, B[0], B[1], m / EINHEIT, 1, { blick: 72, lehne: -11 - 9 * takt, huefte: [-3 - 2 * takt, 4], ...(takt > 0.3 ? MUEHE : { augen: "kneifen", mund: "gepresst" }), arme: [{ zu: a, hand: "faust", lage: "vorn" }, { zu: b, hand: "faust", lage: "vorn" }], beine: [{ fuss: fu(0.42), winkel: -8 }, { fuss: fu(-0.12), winkel: 0 }] }];
      const zu = angaben(q), ab = AUF + 1 + k * 2; if (f < ab) return zu;
      const G = O(r - 0.75, L), hebt = weg(f, ab + 26, 14), arm = s => ({ von: { winkel: [-24, 14] }, nach: { zu: [G[0] + (s ? 46 : -50), G[1] - 128 - 8 * Math.sin(f * 0.22 + s)] }, t: hebt, hand: "offen", lage: "hinten" }), froh = f > ab + 28;
      const sitzt = { ...zu, blick: 48, lehne: mische(-16, -6, weg(f, ab + 10, 10)), huefte: undefined, sitz: G, kopf: { neig: -9 * feder(f, ab + 9, 5, 0.6) }, augen: froh ? "froh" : "gross", brauen: "hoch", mund: froh ? "lachen" : "staunen", arme: [arm(0), arm(1)], beine: [{ fuss: O(r + 0.42, L + 0.36), winkel: -30 }, { fuss: O(r + 0.42, L - 0.3), winkel: -30 }] };
      const t = anteil(f, ab, 9), u = t * t; if (t >= 1) return sitzt;
      const hoch = MENSCH.stelle({ ...zu, ding: "@@" }).huefte, H0 = O(r - 0.18 + zug_, L, 0); H0[1] -= 27 * m - 8;
      return { ...MENSCH.misch({ ...zu, huefte: undefined, sitz: H0 }, sitzt, u), sitz: [mische(H0[0], G[0], u), mische(H0[1], G[1], u)], strich: 5 }; };
    // die dritte steht erst hinter dem Bus, kommt links um ihn herum, sieht das grüne Glied, öffnet es und hebt es hoch
    const GEHT = [4, 96], weg3 = [O(12.1, 0.55), O(9.1, 0.75), O(9.1, 5.65)], g3 = MENSCH.weg(f, { punkte: weg3, blicke: [262, 318], ab: GEHT[0], g: m, takt: (GEHT[1] - GEHT[0]) / 14 }), F = [g3.x, g3.y], GM = K_(9.05), HAND = f => { const h = [GM[0] - 8, GM[1] - 6]; return h; };
    const hinten = g3.x > weg3[1][0] + 1 || g3.y < O(9.1, 3.1)[1], basis = { blick: 318, x: F[0], y: F[1], g: m, wer: "dutt", strich: 5, lid: MENSCH.lid(f, 9) }, ruhe = { ...basis, arme: [HAENGT, HAENGT], mund: "laecheln" };
    const sieht = { ...ruhe, kopf: { neig: 8 }, seh: [-0.2, 0.7], brauen: "hoch", mund: "klein" }, greift = { ...sieht, lehne: 9, kruemme: 6, mund: "laecheln", arme: [{ zu: [GM[0] - 17, GM[1] - 3], hand: "faust", lage: "vorn" }, { zu: [GM[0] + 19, GM[1] + 4], hand: "faust", lage: "vorn" }] };
    const stolz = { ...ruhe, blick: 340, augen: "froh", mund: "lachen", arme: [{ zu: [F[0] - 32, F[1] - 70], hand: "faust" }, { zu: [F[0] + 58, F[1] - 176], hand: "faust", lage: "vorn" }] };
    const W_ = MENSCH.weich; let q3;
    if (f < GEHT[1]) q3 = { ...basis, ...g3, mund: "laecheln" };
    else if (f < 106) q3 = MENSCH.misch(ruhe, sieht, W_((f - GEHT[1]) / 9));
    else if (f < AUF + 4) q3 = MENSCH.misch(sieht, greift, W_((f - 106) / 10));
    else q3 = MENSCH.misch({ ...greift, arme: greift.arme.map((a, i) => ({ ...a, zu: [F[0] + (i ? 5 : -38), F[1] - (i ? 78 : 84)] })) }, stolz, W_((f - AUF - 4) / 16));
    Object.assign(q3, { x: F[0], y: F[1], g: m, wer: "dutt", strich: 5 });
    const h3 = MENSCH.stelle({ ...q3, ding: "@@" }).haende[1];
    // das grüne Glied: ein Bügel mit Klappe; geht auf und bleibt in der Hand
    const klappe = f < AUF ? 0 : plopp(f, AUF, 6), t3 = weg(f, AUF, 8), gm = f < AUF ? GM : [mische(GM[0], h3[0] + 4, t3), mische(GM[1], h3[1] - 22, t3)], gw = mische(27, -80, weg(f, AUF + 1, 12)), bogen = "M17,-13H-14A13,13 0 0 0 -14,13H17", tor = "M17,13A13,13 0 0 0 17,-13";
    const gruen = an(gm[0], gm[1], gw, strich(bogen, 18, RUND) + `<path d="${bogen}" fill="none" stroke="${GRUEN}" stroke-width="10" stroke-linecap="round"/><g transform="rotate(${r1(-75 * klappe)} 17 -13)">` + strich(tor, 18, RUND) + `<path d="${tor}" fill="none" stroke="${GRUEN}" stroke-width="10" stroke-linecap="round"/></g>`, 1.2);
    const da = f >= AUF; let s = zeichne(zieht("k-haelt", 1.2, 0), { ding: da ? "" : stueck(0, 3) }) + zeichne(zieht("k-haelt2", 3.6, 1), { ding: da ? "" : stueck(3, 7.2) });
    const kette3 = (da ? "" : stueck(7.2, 8.4) + stueck(9.6, 17.4)) + gruen;
    s += hinten ? kette3 : zeichne(q3, { ding: kette3 });
    if (hinten) this.bus.innerHTML = zeichne(q3) + this.bus._bild; else if (this.bus._davor) this.bus.innerHTML = this.bus._bild; this.bus._davor = hinten;
    if (da) s = stueck(0, 8.4) + stueck(9.6, 17.4) + s;
    setze(this.fig, s);
    let v = ""; if (da && f < AUF + 11) v += strahlen(GM[0], GM[1], 40 + (f - AUF) * 4, 72 + (f - AUF) * 5, 0, PI2 * 7 / 8, 8, 5);
    if (f < AUF - 20 && takt > 0.4) for (const r of [1.2, 3.6]) { const q = O(r, L, 222); v += strich(`M${r1(q[0] - 34)},${r1(q[1])}l-12,-20M${r1(q[0])},${r1(q[1] - 10)}v-24`, 5); }
    setze(this.vorn, v);
  }
});

/* ---- 314 Zeigefinger im Kreis ---- */
let zeigende;                                                  // die Hand wird einmal gerechnet und danach nur bewegt
const zeigt = () => zeigende ||= handZeichnen({ g: 0.52, haltung: "zeigt", ansicht: "ruecken", dreh: 90, an: "zeigefinger", arm: 1900, strich: 6 }).ganz;
/* Drei Hände um ein Blatt, von oben gesehen: Drehpunkt, Richtung zur nächsten Hand, Richtung in Ruhe */
const DREI = { C: [960, 520], P: [[420, 250], [1560, 330], [1070, 975]], nach: [4, 128, 212], ruhe: [-20, 104, 188] };
const spitze = (P, a, r, g = 0.72) => [P[0] + (385 * g + r) * Math.cos(a * Math.PI / 180), P[1] + (385 * g + r) * Math.sin(a * Math.PI / 180)];
/* die Anfrage: ein Blatt mit leerem Feld; farbe füllt das Feld */
const anfrage = (farbe = WEISS, hk = 0) => rechteck(-92, -122, 184, 244, WEISS, 5) + rechteck(-62, -92, 72, 20, INK, 0) + strich("M-62,-42H62M-62,-12H62M-62,18H20", 3.5) + rechteck(-62, 50, 46, 46, farbe, 5) + strich("M4,74H62", 3.5) + (hk > 0.02 ? an(-39, 73, 0, haken(0, 0, 34, 8), hk) : "");
const p47zeigen = einmal(204, {
  varianten: { schwein: "Vier Hände, Sparschwein", anfrage: "Drei Hände, eine Anfrage" },
  baue(el, v) { this.v = v; [this.b, this.schwein, this.h, this.vorn] = buehne(el, 0, 4); },
  zeige(f) {
    if (this.v === "anfrage") return this.drei(f);
    const g = 0.72, C = [960, 545];
    // Drehpunkte der vier Hände im Uhrzeigersinn, Richtung zum Nachbarn, Richtung in Ruhe
    const P = [[400, 235], [1545, 330], [1520, 850], [375, 745]], nach = [4, 90, 184, -88], ruhe = [-22, 62, 160, -112];
    // Wer zeigt wann: eine ruhige Runde, zwei schnelle, dann Zögern, dann alle auf das Schwein
    const E = []; let t = 10; for (let k = 0; k < 4; k++, t += 16) E.push([t, k, 9]); for (let k = 0; k < 8; k++, t += 7) E.push([t, k % 4, 5]);
    const ZOEG = t + 2, AB = ZOEG + 18, alle = [0, 1, 2, 3].map(k => AB + k * 4);
    let s = ["", "", "", ""]; const w = [], v = [];
    for (let k = 0; k < 4; k++) {
      let a = ruhe[k], r = 0; // r: wie weit die Hand vorstößt
      const mein = E.filter(e => e[1] === k && f >= e[0]), e = mein[mein.length - 1];
      if (e) { const u = plopp(f, e[0], e[2]); a = mische(mein.length > 1 ? nach[k] : ruhe[k], nach[k], u); r = (mein.length > 1 ? -90 * Math.sin(Math.PI * anteil(f, e[0] - 1, e[2] - 1)) : 0) + 95 * Math.sin(Math.PI * anteil(f, e[0] + e[2] - 3, 10)); }
      const vor = E.filter(q => q[1] === (k + 3) % 4 && f >= q[0] + 4), q = vor[vor.length - 1]; if (q && f - q[0] < 14) { r -= 34 * Math.sin(Math.PI * anteil(f, q[0] + 4, 9)); a += 7 * Math.sin((f - q[0]) * 1.5) * (1 - anteil(f, q[0] + 4, 10)); }
      const z = Math.atan2(C[1] - P[k][1], C[0] - P[k][0]) * 180 / Math.PI, d = ((z - nach[k] + 540) % 360) - 180, ez = weg(f, ZOEG + k, 10) * (1 - weg(f, alle[k], 4));
      r -= 50 * ez; a += 5 * ez * Math.sin(f * 0.8 + k);
      const zu = plopp(f, alle[k], 9); a = mische(a, nach[k] + d, zu); r = mische(r, Math.hypot(C[0] - P[k][0], C[1] - P[k][1]) - 385 * g - [232, 236, 234, 230][k] + 9 * Math.sin((f - alle[k]) * 0.75) * (1 - anteil(f, alle[k] + 9, 26)), zu);
      const c = Math.cos(a * Math.PI / 180), si = Math.sin(a * Math.PI / 180), tip = [P[k][0] + (385 * g + r) * c, P[k][1] + (385 * g + r) * si];
      s[k] = an(tip[0], tip[1], a, zeigt()); w.push(a); if (e && f - e[0] >= 4 && f - e[0] < 10) v.push(strahlen(tip[0], tip[1], 24, 62, (a - 42) * Math.PI / 180, (a + 42) * Math.PI / 180, 3, 9));
    }
    setze(this.h, s.join(""));
    // Schwein: sieht der Runde nach, ahnt etwas, erschrickt, wird grün und fügt sich
    const G = alle[3] + 5, gr = f >= G, schreck = f >= AB + 2, zit = f > G + 9 && f < 188 ? 3 * Math.sin(f * 2.2) * (1 - anteil(f, 172, 16)) : 0, dr = 0;
    const wohin = k => { const p = P[(k + 1) % 4], l = Math.hypot(p[0] - C[0], p[1] - C[1]); return [(p[0] - C[0]) / l, (p[1] - C[1]) / l]; };
    let blick = [0, 0]; for (const e of E) if (f >= e[0]) blick = blick.map((x, i) => mische(x, wohin(e[1])[i], anteil(f, e[0], 5)));
    blick = blick.map(x => x * (1 - weg(f, ZOEG, 8)));
    const miene = f < ZOEG + 4 ? tiermiene("offen") : f < AB + 2 ? tiermiene("offen", "skeptisch", weg(f, ZOEG + 4, 8)) : f < 186 ? tiermiene("skeptisch", "staunt", weg(f, AB + 2, 5)) : tiermiene("staunt", "muede", weg(f, 186, 12));
    const ohr = 0.5 * Math.sin(f * 0.21) * (schreck ? 0 : 1) + (schreck ? 1.6 * feder(f, AB + 2, 6, 0.8) : 0), schwanz = 5 * Math.sin(f * 0.35) + (gr ? 26 * feder(f, G, 5, 1) : 0);
    setze(this.schwein, NATUR.platte(770, 1150, 722, { tiefe: 80, dicke: 14 }) + `<g transform="translate(${r1(C[0] + zit)} ${r1(C[1])}) rotate(${r1(dr)}) scale(1.3)">`
      + schwein({ miene, blick, zu: schreck ? (f > 176 ? tierblinzeln(f, 60, 180) : 0) : tierblinzeln(f, 44, 22), ohr, schwanz, farbe: gr ? GRUEN : WEISS, w: 5 }) + "</g>"
      );
    let vv = v.join(""); if (gr && f < alle[3] + 22) { const t = anteil(f, alle[3] + 5, 17), p = [960 + 170 * t, 400 - 4 * 170 * t * (1 - t) + 284 * t * t]; if (t < 1) vv += muenze(p[0], p[1] - 10, 32, WEISS, 300 * t, 7); }
    if (f >= alle[3] + 22 || false) vv += muenze(1130 - 58 * weg(f, alle[3] + 22, 12), 684, 32, WEISS, 300 - 90 * weg(f, alle[3] + 22, 12), 7);
    if (schreck && f > alle[3] + 12) { const u = ((f - alle[3] - 12) % 22) / 22; if (f < 190) vv += an(1165, 430 + 40 * u, 0, `<path d="M0,-20Q15,4 0,12Q-15,4 0,-20Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>`); }
    setze(this.vorn, vv);
  },
  // Dieselbe Runde zu dritt: Am Ende treffen alle Zeigefinger das Blatt
  drei(f) {
    const { C, P, nach, ruhe } = DREI, E = []; let t = 10; for (let k = 0; k < 3; k++, t += 17) E.push([t, k, 9]); for (let k = 0; k < 12; k++, t += k < 6 ? 7 : 5) E.push([t, k % 3, 5]);
    const ZOEG = t + 6, AB = ZOEG + 20, alle = [0, 1, 2].map(k => AB + k * 5), halb = [100, 104, 130]; let s = "", v = "", bx = 0, by = 0, bw = 0;
    for (let k = 0; k < 3; k++) {
      let a = ruhe[k], r = 0; const mein = E.filter(e => e[1] === k && f >= e[0]), e = mein[mein.length - 1];
      if (e) { const u = plopp(f, e[0], e[2]); a = mische(mein.length > 1 ? nach[k] : ruhe[k], nach[k], u); r = (mein.length > 1 ? -80 * Math.sin(Math.PI * anteil(f, e[0] - 1, e[2] - 1)) : 0) + 70 * Math.sin(Math.PI * anteil(f, e[0] + e[2] - 3, 10)); }
      const q = E.filter(q => q[1] === (k + 2) % 3 && f >= q[0] + 4).pop(); if (q && f - q[0] < 14) { r -= 34 * Math.sin(Math.PI * anteil(f, q[0] + 4, 9)); a += 7 * Math.sin((f - q[0]) * 1.5) * (1 - anteil(f, q[0] + 4, 10)); }
      const z = Math.atan2(C[1] - P[k][1], C[0] - P[k][0]) * 180 / Math.PI, d = ((z - nach[k] + 540) % 360) - 180, ez = weg(f, ZOEG + k, 10) * (1 - weg(f, alle[k], 4)), zu = plopp(f, alle[k], 9);
      a = mische(a + 5 * ez * Math.sin(f * 0.8 + k), nach[k] + d, zu); r = mische(r - 50 * ez, Math.hypot(C[0] - P[k][0], C[1] - P[k][1]) - 385 * 0.72 - halb[k] - 10, zu);
      const S = spitze(P[k], a, r), st = feder(f, alle[k] + 5, 5, 0.9), w = z * Math.PI / 180; bx += 16 * st * Math.cos(w); by += 16 * st * Math.sin(w); bw += [7, -6, 4][k] * weg(f, alle[k] + 3, 5);
      s += an(S[0], S[1], a, zeigt());
      if (e && f - e[0] >= 4 && f - e[0] < 10 || f >= alle[k] + 5 && f < alle[k] + 12) v += strahlen(S[0], S[1], 24, 62, (a - 42) * Math.PI / 180, (a + 42) * Math.PI / 180, 3, 9);
    }
    const da = f >= alle[2] + 8; for (const e of E) by += 3 * feder(f, e[0] + 4, 3, 1.2);
    setze(this.schwein, an(C[0] + bx, C[1] + by, -5 + bw, anfrage(da ? GRUEN : WEISS), 1 + 0.06 * (da ? feder(f, alle[2] + 8, 6, 0.8) : 0)));
    setze(this.h, s); setze(this.vorn, v);
  }
});

/* ---- 720 Hände im Stillstand: Teil 2 und 3 zu 314, dieselben drei Hände ---- */
const p47still = einmal(150, {
  varianten: { kalender: "Der Monat läuft ab", melden: "Zwei melden sich" },
  baue(el, v) { this.v = v; [this.mitte, this.h, this.vorn] = buehne(el, 0, 3); },
  zeige(f) {
    const { C, P, nach } = DREI, meldet = this.v === "melden", s = []; let m = "", v = "";
    // zwei Hände ziehen sich in ihren Arm zurück und kommen von unten wieder, der Finger zeigt hoch
    const los = [30, 0, 48], AUF = [[480, 400], null, [1410, 575]];
    for (let k = 0; k < 3; k++) {
      let a = nach[k] + 0.7 * Math.sin(f * 0.11 + k * 2), r = 3 * Math.sin(f * 0.09 + k);
      if (!meldet) { const tipp = k === 0 ? feder(f, 40, 4, 1) + feder(f, 50, 4, 1) : k === 2 ? feder(f, 112, 4, 1) : 0; a += 4 * tipp; }                     // ein ungeduldiger Finger
      if (!meldet || k === 1) {
        if (meldet) { const u = weg(f, 88, 22); a = mische(a, Math.atan2(C[1] - P[1][1], C[0] - P[1][0]) * 180 / Math.PI, u); r = mische(r, Math.hypot(C[0] - P[1][0], C[1] - P[1][1]) - 385 * 0.72 - 118, u); }   // die dritte zeigt jetzt auf die Aufgabe
        const S = spitze(P[k], a, r); s.push(an(S[0], S[1], a, zeigt())); continue;
      }
      const ab = los[k], fort = anteil(f, ab, 14) ** 2, S = spitze(P[k], a, r - 1150 * fort); if (fort < 1) { s.push(an(S[0], S[1], a, zeigt())); continue; }
      const u = plopp(f, ab + 16, 16), wi = -90 + (k ? 4 : -4) + 5 * Math.sin((f - ab) * 0.32) * (1 - anteil(f, ab + 60, 40));
      if (u > 0) { s.push(an(AUF[k][0], mische(1250, AUF[k][1], u), wi, zeigt())); if (f >= ab + 30 && f < ab + 40) v += strahlen(AUF[k][0], AUF[k][1], 34, 78, -2.2, -0.94, 3, 9); }
    }
    if (meldet) { const da = plopp(f, 104, 10); m = an(C[0], C[1], -5, anfrage(da > 0 ? GRUEN : WEISS, da)); }
    else {
      // Abreißkalender: Das letzte Blatt löst sich, pendelt herunter und verschwindet; dahinter ist nichts
      const AB = 62, blatt_ = () => rechteck(-105, -78, 210, 200, WEISS, 5) + zeichen("31", 0, 62, 150) + strich("M-80,92H80", 3.5);
      const t = Math.max(0, f - AB), fallt = t * 1.6 + 0.085 * t * t, x = 120 * Math.sin(t * 0.13) * Math.min(1, t / 14), w = 24 * Math.sin(t * 0.13 + 0.9) * Math.min(1, t / 10), zupf = f < AB ? 3 * Math.sin(Math.max(0, f - 34) * 0.7) * anteil(f, 34, 14) : 0;
      m = an(C[0], C[1], 0, rechteck(-112, -140, 224, 270, INK, 5) + rechteck(-124, -150, 248, 66, WEISS, 5) + [-70, 0, 70].map(q => kreis(q, -117, 10, INK, 0)).join(""));
      const lose = f < AB ? `<g transform="translate(${C[0]} ${C[1] - 78}) rotate(${r1(zupf)}) translate(0 78)">${blatt_()}</g>` : fallt < 760 ? an(C[0] + x, C[1] + fallt, w, blatt_()) : "";
      if (f < AB) m += lose; else v += lose;
    }
    setze(this.mitte, m); setze(this.h, s.join("")); setze(this.vorn, v);
  }
});

/* ---- 316 Regal des Haushalts ---- */
pose("schirm", (() => { const tr = { h: [[25, -44, "offen"], [27, -46, "offen"]] }, hoch = { h: [[27, -59, "offen"], [28, -61, "offen"]] }, rein = { h: [[33, -58, "offen"], [34, -60, "offen"]], lehne: 8, mund: "gepresst" }, prall = { ...hoch, lehne: -12, ...STAUNT }, froh = { ...rein, ...FROH };
  return { "r-geht": gang(tr), "r-hebt": folge(tr, hoch, 6), "r-schiebt": folge(hoch, rein, 5), "r-prallt": gang({ ...prall, lehne: -10 }), "r-schaut": folge(prall, { ...tr, kopf: { neig: -8 }, brauen: "skeptisch", mund: "schief" }, 6), "r-weg": gang(FROH), "r-freut": folge(FROH, { blick: 45, ...FROH, h: [[-17, -33], [17, -33]] }, 7) }; })());
const p47regal = einmal(269, {
  baue(el) { [this.regal, this.ware, this.fig, this.ding, this.vorn] = buehne(el, 905, 5); },
  zeige(f) {
    const X0 = 700, B = 1140, Y = [100, 365, 630, 895], g = 1.75, PRALL = 74, RUECK_ = 128, REIN = 168, y1 = Y[2] - 9;
    if (!this.regal._da) { this.regal._da = 1; let s = rechteck(X0, Y[0], B, 805, WEISS, 5) + Y.map(y => rechteck(X0 - 14, y - 9, B + 28, 22, WEISS, 5)).join("");
      const B1 = (x, y, dunkel = 1) => { let q = ""; [[0, 150, 40], [40, 170, 34], [74, 130, 46], [120, 160, 36]].forEach(([d, h, b], k) => { const s = k === dunkel; q += rechteck(x + d, y - h, b, h, s ? INK : WEISS, 5) + (s ? hell : strich)(`M${x + d + (s ? 6 : 0)},${y - h + 28}h${b - (s ? 12 : 0)}`, 3.5); }); return q; };
      const baum = (x, y) => rechteck(x - 34, y - 56, 68, 56, WEISS, 5) + rechteck(x - 8, y - 100, 16, 44, WEISS, 3.5) + `<path d="M${x},${y - 214}q46,4 44,42q22,34 -14,56h-60q-36,-22 -14,-56q-2,-38 44,-42Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
      const bus = (x, y) => rechteck(x - 125, y - 134, 250, 104, INK, 5) + [0, 1, 2, 3].map(k => rechteck(x - 108 + k * 56, y - 118, 40, 40, WEISS, 3.5)).join("") + kreis(x - 72, y - 24, 24, WEISS, 5) + kreis(x + 72, y - 24, 24, WEISS, 5);
      const tonne = (x, y, s) => flaeche([[x - 48, y - 128], [x + 48, y - 128], [x + 38, y], [x - 38, y]], s ? INK : WEISS, 5) + rechteck(x - 58, y - 148, 116, 22, WEISS, 5) + (s ? hell : strich)(`M${x - 18},${y - 108}l4,90M${x + 18},${y - 108}l-4,90`, 3.5);
      const schaukel = (x, y) => strich(`M${x - 96},${y}L${x - 66},${y - 176}H${x + 66}L${x + 96},${y}M${x - 36},${y - 176}V${y - 62}M${x + 36},${y - 176}V${y - 62}`, 5, RUND) + rechteck(x - 48, y - 66, 96, 14, WEISS, 3.5);
      const schild = (x, y) => strich(`M${x},${y}V${y - 120}`, 10) + flaeche([[x, y - 206], [x + 62, y - 104], [x - 62, y - 104]], WEISS, 5) + strich(`M${x},${y - 172}v36M${x},${y - 126}v8`, 5);
      const hydrant = (x, y) => rechteck(x - 34, y - 112, 68, 100, INK, 5) + rechteck(x - 46, y - 14, 92, 14, WEISS, 5) + `<path d="M${x - 38},${y - 112}Q${x},${y - 176} ${x + 38},${y - 112}Z" fill="${INK}" stroke="${INK}" stroke-width="5"/>` + kreis(x, y - 66, 20, WEISS, 5) + rechteck(x - 54, y - 84, 20, 32, WEISS, 3.5) + rechteck(x + 34, y - 84, 20, 32, WEISS, 3.5);
      const o = Y[1] - 9, m = Y[2] - 9, u = Y[3] - 9;
      s += B1(748, o) + B1(912, o, 2) + schaukel(1210, o) + baum(1410, o) + baum(1530, o) + tonne(1720, o) + bus(880, u) + tonne(1110, u) + tonne(1240, u, true) + B1(1340, u, 0) + schild(1610, u) + baum(1745, u);
      // Schildchen an den Regalbrettern
      for (const [y, xs] of [[Y[1], [820, 990, 1210, 1470, 1720]]]) for (const x of xs) s += rechteck(x - 30, y - 13, 60, 30, WEISS, 3.5) + strich(`M${x - 16},${y + 2}h32`, 3.5);
      this.mitte = [[baum, 775, 762, 0], [hydrant, 1372, 1440, 3], [schild, 1535, 1580, 5], [tonne, 1722, 1748, 7]];
      this.regal.innerHTML = s; }
    // Streusalz und Laternen: erst dicht beieinander, dann rücken sie zur Seite
    const platz_ = plopp(f, RUECK_, 14), beul = feder(f, PRALL, 6, 0.8), dicht = f >= PRALL - 5 && f < PRALL ? (f - PRALL + 5) / 5 : 0;
    const sx = 965 - 58 * platz_ + 10 * (dicht + (f >= PRALL ? beul : 0)), lx = 1172 + 92 * platz_ + 8 * (dicht + (f >= PRALL ? beul : 0));
    const hupf = q => -16 * Math.abs(Math.sin(Math.PI * 2 * anteil(f, RUECK_ + q, 12)));
    const sack = an(sx, y1 + hupf(0), -3 * beul * (f >= PRALL), `<path d="M-84,0Q-98,-80 -76,-138Q-40,-152 0,-140Q40,-152 76,-138Q98,-80 84,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + `<path d="M-74,-136Q-50,-196 -6,-190Q46,-196 74,-136Q30,-150 0,-138Q-34,-150 -74,-136Z" fill="${R}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich("M0,-106V-34M-31,-88L31,-52M31,-88L-31,-52M-10,-98l10,10l10,-10M-10,-42l10,-10l10,10", 5, RUND) + strich("M44,-176L78,-236", 5, RUND) + flaeche([[20, -186], [52, -168], [38, -144], [12, -156]], WEISS, 5));
    const laterne = (d, h) => strich(`M${d},0V${-h}q0,-26 26,-26h12`, 5, RUND) + flaeche([[d + 22, -h - 26], [d + 66, -h - 26], [d + 76, -h - 6], [d + 12, -h - 6]], WEISS, 5) + rechteck(d - 16, -12, 32, 12, WEISS, 3.5);
    const an_ = f >= REIN + 16, licht = an_ ? strich("M-76,-150l-10,20M-46,-146v24M-16,-150l10,20M30,-176l-10,20M60,-172v24M90,-176l10,20", 5, RUND) : "";
    let s = this.mitte.map(([d, a, b, q]) => an(0, hupf(q), 0, d(mische(a, b, platz_) + 5 * (dicht + (f >= PRALL ? beul : 0)), y1))).join("") + sack + an(lx, y1 + hupf(5), 0, laterne(-92, 160) + laterne(14, 186) + licht);
    const schildchen = (x, y, w = 0, c = WEISS) => an(x, y, w, rechteck(-30, -15, 60, 30, c, 5) + strich("M-16,0h32", 3.5));
    s += this.mitte.map(q => schildchen(mische(q[1], q[2], platz_), Y[2] + 2)).join("") + schildchen(sx, Y[2] + 2) + schildchen(lx, Y[2] + 2);
    if (f >= REIN + 6) s += schildchen(1084, Y[2] + 2 - 60 * (1 - fall(f, REIN + 6, 8)), 0, WEISS);
    setze(this.ware, s);
    // Figur: legt das Ding an, prallt ab, wartet, bis Platz ist, und stellt es hinein
    const S = 600, ZX = 1084, lage = f => { let n, i, x = S;
      if (f < 44) return geh("r-geht", f, 0, 44, -300, S, 915, g); else if (f < 62) { n = "r-hebt"; i = (f - 44) * 0.5; } else if (f < PRALL) { n = "r-schiebt"; i = (f - 62) * 0.45; }
      else if (f < 98) return geh("r-prallt", f, PRALL, 24, S, S - 100, 915, g, 1); else if (f < 150) { n = "r-schaut"; i = (f - 98) * 0.4; x = S - 100; }
      else if (f < 167) return geh("r-geht", f, 150, 17, S - 100, S + 302, 915, g); else if (f < 173) { x = S + 302; n = "r-hebt"; i = f - 167; } else if (f < REIN + 16) { x = S + 302; n = "r-schiebt"; i = (f - 173) * 0.8; }
      else if (f < REIN + 46) return geh("r-weg", f, REIN + 16, 30, S + 302, S - 108, 915, g);
      else { x = S - 108; n = "r-freut"; i = (f - REIN - 46) * 0.7; }
      return [n, i, x, 915, g]; }, wer = person(f, lage, [44, PRALL, 98, 150, 167, REIN + 16, REIN + 46]);
    setze(this.fig, zeichne(wer));
    // das Ding: ein Bildschirm mit Zeiger, grün
    const [x] = [wer.x], [a, b] = haende(wer), h = [(a[0] + b[0]) / 2 + 22, (a[1] + b[1]) / 2 - 76], ZY = y1 - 74, sp = weg(f, REIN + 6, 10);
    const teil = rechteck(-68, -62, 136, 100, GRUEN, 5) + strich("M0,38V62M-40,68H40", 11) + `<path d="M-14,-40V20L2,8L12,28L24,22L14,2H32Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
    const p = f < REIN + 6 ? h : [mische(h[0], ZX, 1), mische(h[1], ZY, 1)], hand_ = f < REIN + 12 ? h : null;
    const q = hand_ ? [mische(hand_[0], ZX, sp), mische(hand_[1], ZY, sp)] : [ZX, ZY];
    setze(this.ding, an(q[0], q[1], f >= PRALL && f < 110 ? -14 * feder(f, PRALL, 9, 0.5) : 0, teil, 1 + 0.05 * Math.sin(Math.PI * anteil(f, REIN + 14, 10))));
    let v = ""; if (f >= PRALL && f < PRALL + 9) v += strahlen(880, 560, 30, 86, Math.PI * 0.62, Math.PI * 1.38, 5, 9);
    if (f >= 104 && f < 126) v += an(x + 30, 330, 0, zeichen("?", 0, 0, 130), plopp(f, 104, 7));
    if (f >= RUECK_ && f < RUECK_ + 12) v += strich(`M${r1(sx - 112)},560h-26M${r1(sx - 112)},590h-20M${r1(lx + 116)},560h26M${r1(lx + 116)},590h20`, 5);
    setze(this.vorn, v);
  }
}, [[0, 44, 1.45], [150, 167, 1.9]]);

/* ---- 329 Stadt aus Münzen ---- */
let lupen = 0;
pose("bueschel", (() => { const st = { h: [[27, -60], null] }, hoch = { ...st, kopf: { neig: -14 }, lehne: -6, augen: "gross", brauen: "hoch", mund: "klein" }, tief = { h: [[31, -30], [10, -24]], lehne: 34, kruemme: 10, huefte: [-5, 3], kopf: { neig: 4 }, mund: "klein" };
  return { "m-geht": gang({ h: [[27, -60], null] }), "m-schaut": folge(st, hoch, 8), "m-steht": st, "m-beugt": folge(st, tief, 14), "m-findet": folge(tief, { ...tief, lehne: 26, kopf: { neig: -6 }, h: [[31, -30], Arm(140, 16, "offen")], ...FROH }, 9) }; })());
const p47stadt = einmal(237, {
  baue(el) { this.nr = ++lupen; [this.stadt, this.klein, this.fig, this.linse, this.vorn] = buehne(el, 905, 5); },
  zeige(f) {
    // Türme aus Münzen, von der Seite: [x, Breite, Zahl der Münzen, Sinnbild]
    const T = [[150, 190, 21, "haus"], [390, 170, 13, "uhr"], [610, 200, 26, "person"], [850, 170, 16, "telefon"], [1270, 200, 28, "brief"], [1505, 170, 18, "haus"], [1750, 210, 23, "uhr"]], HM = 27, ZX = 1062, g = 1.55;
    const stapel = (x, b, n, fill = WEISS, k0 = 0) => { let s = ""; for (let k = 0; k < n; k++) { const d = 7 * Math.sin(k * 2.7 + x + k0), y = 905 - (k + 1) * HM; s += `<rect x="${r1(x - b / 2 + d)}" y="${y}" width="${b}" height="${HM}" rx="7" fill="${fill}" stroke="${INK}" stroke-width="3.5"/>`; let r = ""; for (let q = 1; q < b / 24; q++) r += `M${r1(x - b / 2 + d + q * 24)},${y + 8}v${HM - 16}`; s += strich(r, 3); } return s + `<ellipse cx="${r1(x + 7 * Math.sin((n - 1) * 2.7 + x + k0))}" cy="${905 - n * HM}" rx="${b / 2 - 1}" ry="15" fill="${fill}" stroke="${INK}" stroke-width="3.5"/>`; };
    // die Türme stehen auf der hinteren Hälfte der Platte, kleiner und mit feinerer Linie; davor bleibt der Gehweg frei
    const FERN = 0.88, HINTEN = 866, fern = (x, y) => [960 + (x - 960) * FERN, HINTEN + (y - 905) * FERN], fe = s => `<g transform="translate(${r1(960 - 960 * FERN)} ${r1(HINTEN - 905 * FERN)}) scale(${FERN})">${s}</g>`;
    if (!this.stadt._da) { this.stadt._da = 1;
      const tor = (x) => rechteck(x - 26, 841, 52, 64, INK, 3.5);
      const fenster = (x, n) => { let s = ""; for (let r = 0; r < Math.floor((n * HM - 130) / 108); r++) for (const d of [-44, 12]) s += rechteck(x + d, 905 - n * HM + 62 + r * 108, 32, 42, WEISS, 3.5); return s; };
      this.bau = T.map(([x, b, n, art]) => stapel(x, b, n) + fenster(x, n) + tor(x) + strich(`M${x},${905 - n * HM - 6}v-34`, 5) + (() => { const y = 905 - n * HM - 78; return rechteck(x - 46, y - 40, 92, 80, WEISS, 5) + sinnbild(art, x, y, 0.95); })()).join("");
      this.bau = fe(this.bau); this.stadt.innerHTML = this.bau; }
    // der eigene Stapel: zwei flache Münzen mit einem kleinen Fähnchen
    const FUND = 150, gruen_ = f >= FUND - 4, mini = c => `<g transform="translate(${ZX} 905)">` + [0, 1].map(k => `<rect x="${-24 + 2 * k}" y="${-11 * (k + 1)}" width="48" height="11" rx="3" fill="${c}" stroke="${INK}" stroke-width="2.6"/>`).join("") + `<ellipse cx="2" cy="-22" rx="24" ry="5" fill="${c}" stroke="${INK}" stroke-width="2.6"/>` + strich("M2,-22V-54", 2.6) + `<path d="M2,-54h30v20h-30Z" fill="${WEISS}" stroke="${INK}" stroke-width="2.6"/><path d="M17,-39l-6,-6q-1,-5 3,-5q2,0 3,3q1,-3 3,-3q4,0 3,5Z"/></g>`;
    setze(this.klein, fe(mini(WEISS)));
    // Weg der Figur, an zwei Türmen bleibt sie stehen und schaut hinauf
    const X1 = 470, X2 = 905, lage = f => { let n, i, x;
      if (f < 40) return geh("m-geht", f, 0, 40, -110, X1, 938, g); else if (f < 74) { x = X1; n = "m-schaut"; i = f < 62 ? f - 42 : 8 - (f - 62); }
      else if (f < 108) return geh("m-geht", f, 74, 34, X1, X2, 938, g); else if (f < 118) { x = X2; n = "m-steht"; i = 0; } else if (f < FUND) { x = X2; n = "m-beugt"; i = f - 118; } else { x = X2; n = "m-findet"; i = f - FUND; }
      return [n, i, x, 938, g]; }, wer = person(f, lage, [40, 74, 108]);
    // Lupe: echtes Bild der Stadt darunter, vergrößert
    const h = haende(wer)[0], tief = weg(f, 118, 22), gr = mische(1, 1.62, weg(f, FUND - 6, 22)), r = 92 * gr, w = mische(-38, -16, tief) * Math.PI / 180;
    const lm = [h[0] + (r + 62) * Math.cos(w), h[1] + (r + 62) * Math.sin(w)], z = mische(1.9, 4.1, weg(f, FUND - 14, 22)), [zx, zy] = fern(ZX + 3, 880), ziel = [mische(lm[0], zx, tief), mische(lm[1], zy, tief)];
    const id = K + "lupe" + this.nr, hell = `<rect x="-3000" y="-3000" width="9000" height="9000" fill="${PAPIER}"/>`;
    const lupe = strich(`M${r1(h[0] - 22 * Math.cos(w))},${r1(h[1] - 22 * Math.sin(w))}L${r1(lm[0] - r * Math.cos(w))},${r1(lm[1] - r * Math.sin(w))}`, 26, RUND)
      + `<defs><clipPath id="${id}"><circle cx="${r1(lm[0])}" cy="${r1(lm[1])}" r="${r1(r)}"/></clipPath></defs><g clip-path="url(#${id})">${`<g transform="translate(${r1(lm[0] - z * ziel[0])} ${r1(lm[1] - z * ziel[1])}) scale(${z.toFixed(3)})">` + hell + `<rect x="-3000" y="795" width="9000" height="4000" fill="${WEISS}"/>` + this.bau + fe(mini(gruen_ ? GRUEN : WEISS)) + "</g>"}</g>`
      + `<circle cx="${r1(lm[0])}" cy="${r1(lm[1])}" r="${r1(r)}" fill="none" stroke="${INK}" stroke-width="16"/>`
      + strich(`M${r1(lm[0] - r * 0.68)},${r1(lm[1] - r * 0.28)}A${r1(r * 0.73)},${r1(r * 0.73)} 0 0 1 ${r1(lm[0] - r * 0.28)},${r1(lm[1] - r * 0.68)}`, 5, RUND);
    // die nahe Hand schließt sich um den Griff
    setze(this.fig, zeichne(wer, { ding: lupe }));
    let v = ""; if (f >= FUND + 2 && f < FUND + 14) v += strahlen(lm[0], lm[1], r + 22, r + 62, -2.9, 0.5, 8, 9);
    setze(this.vorn, v);
  }
}, [[0, 40, 1.35], [74, 108, 1.15]]);

/* ---- 332 Preisschild ohne Ende ---- */
pose("dutt", (() => { const zieht = { h: [[27, -53], [25, -48]], lehne: -5, augen: "gross", brauen: "hoch", mund: "klein" }, st = { ...zieht, lehne: -10, ...SORGE };
  return { "e-greift": folge({}, { h: [[31, -54], null], lehne: 6 }, 6), "e-zieht": gang(zieht), "e-steht": folge(zieht, st, 5), "e-matt": folge(st, { blick: 45, h: [[27, -46], null], brauen: "sorge", mund: "schief", kopf: { neig: 4 } }, 6) }; })());
const p47preis = einmal(246, {
  varianten: { zeichen: "Zeichen auf den Schildern", worte: "Stichworte auf den Schildern" },
  TEXTE: { stecker: "EINFÜHRUNG", buch: "SCHULUNG", tuer: "AUSSTIEG" },
  baue(el, v) { this.w = v === "worte"; [this.geraet, this.schnur, this.fig, this.vorn] = buehne(el, 905, 4); },
  zeige(f) {
    const g = 1.75, AUS = [420, 470];
    // Das Gerät auf dem Podest, das Etikett hängt an der Seite
    const ruckt = f >= 40 ? 0 : 0, STOP = [96, 142, 186]; let r = 0; for (const s of [58, ...STOP]) r += 5 * feder(f, s, 5, 1.1);
    setze(this.geraet, rechteck(110, 720, 330, 185, WEISS, 5) + rechteck(88, 694, 374, 30, WEISS, 5) + `<g transform="rotate(${r1(r * 0.35)} 275 694)">` + rechteck(150, 330, 250, 364, WEISS, 5) + rechteck(178, 360, 194, 150, WEISS, 5) + strich("M206,470l40,-46l34,28l62,-62", 5, RUND) + [0, 1, 2].map(k => kreis(210 + k * 62, 560, 17, WEISS, 5)).join("") + rechteck(200, 610, 150, 40, R, 6) + rechteck(394, 444, 34, 56, WEISS, 5) + strich("M411,456v32", 5) + "</g>");
    // Figur: greift und geht rückwärts nach rechts, zieht die Schnur heraus
    const wege = [[58, 40, 700, 960], [102, 42, 960, 1255], [148, 42, 1255, 1560]];
    const lage = f => { const x = f < 58 ? 700 : 1560; if (f >= 58 && f < 190) { const [ab, n, a, b] = wege.filter(w => f >= w[0]).pop(); return geh("e-zieht", f, ab, n, a, b, 915, g, -1); } const q = f < 26 ? ["e-greift", 0] : f < 58 ? ["e-greift", (f - 26) * 0.4] : f < 212 ? ["e-steht", (f - 190) * 0.4] : ["e-matt", (f - 212) * 0.35]; return [...q, x, 915, g, -1]; };
    const wer = person(f, lage, [58, 190], 8), x = wer.x, h = haende(wer, -1)[0]; setze(this.fig, zeichne(wer));
    // Schnur: vom Gerät zur Hand. An ihr hängen Schilder mit festem Abstand von der Hand
    const frei = f < 40, H0 = frei ? [470, 580] : [mische(470, h[0], weg(f, 40, 16)), mische(580, h[1], weg(f, 40, 16))], lang = Math.hypot(H0[0] - AUS[0], H0[1] - AUS[1]);
    const wackel = Math.abs(f < 190 ? 1 : 0), durch = 14 + lang * 0.022, Q = u => [mische(AUS[0], H0[0], u), mische(AUS[1], H0[1], u) + 4 * durch * u * (1 - u)];
    let s = `<path d="${seil(AUS, H0, durch)}" fill="none" stroke="${INK}" stroke-width="5"/>`;
    // Schild: Loch oben, Zeichen, darunter Münzen
    const zeichen_ = { stecker: rechteck(-34, -18, 68, 46, WEISS, 5) + strich("M-16,-18V-44M16,-18V-44M0,28V52", 10), buch: flaeche([[0, -26], [50, -38], [50, 28], [0, 40]], WEISS, 5) + flaeche([[0, -26], [-50, -38], [-50, 28], [0, 40]], WEISS, 5) + strich("M12,-8l26,-6M12,12l26,-6M-12,-8l-26,-6M-12,12l-26,-6", 3.5), schluessel: strich("M-30,34L18,-14", 24, RUND) + `<path d="M-30,34L18,-14" stroke="${WEISS}" stroke-width="10" stroke-linecap="round"/>` + kreis(24, -20, 27, WEISS, 5) + `<path d="M34,-54L58,-30L46,-14L10,-48Z" fill="${WEISS}"/>` + strich("M32,-47L20,-28L32,-16L51,-28", 5, ' stroke-linejoin="round"') };
    zeichen_.tuer = rechteck(-34, -50, 56, 92, INK, 5) + flaeche([[-34, -50], [2, -36], [2, 56], [-34, 42]], WEISS, 5) + strich("M20,0H66M48,-18L66,0L48,18", 8, RUND);
    const text = (art, b, hh) => an(0, 44 + (hh - 40) * 0.29, 0, zeichen_[art], b / (art === "tuer" ? 210 : 230)) + wort(this.TEXTE[art], 0, 44 + (hh - 40) * 0.6, art === "tuer" ? 46 : art === "buch" ? 40 : 31);
    const schild = (p, k, b, hh, fill, zahl, art, wi) => `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(wi)})">` + strich("M0,0V34", 5) + `<path d="M${-b / 2},${34 + b * 0.24}L${r1(-b * 0.24)},22H${r1(b * 0.24)}L${b / 2},${34 + b * 0.24}V${hh}H${-b / 2}Z" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + kreis(0, 44, 9, PAPIER, 5)
      + (art ? this.w ? text(art, b, hh) : an(0, 44 + (hh - 40) * 0.38, 0, zeichen_[art], b / 150) : "") + (() => { const rr = art ? b * 0.105 : 22, pr = Math.min(zahl, 4), z = Math.ceil(zahl / 4); let q = ""; for (let m = 0; m < zahl; m++) { const ze = Math.floor(m / 4), sp = m % 4, nz = Math.min(4, zahl - ze * 4); q += muenze((sp - (nz - 1) / 2) * rr * 2.15, art ? hh - 20 - rr - (z - 1 - ze) * rr * 2.15 : 90, rr, WEISS, 0, 5); } return q; })() + "</g>";
    const S = [[0, 96, 128, GRUEN, 1, null], [230, 150, 232, WEISS, 2, "stecker"], [500, 200, 296, WEISS, 3.5, "buch"], [835, 250, 352, WEISS, 5, "schluessel"]];
    if (this.w) S.splice(1, 3, [235, 206, 232, WEISS, 2, "stecker"], [500, 232, 270, WEISS, 3, "buch"], [835, 268, 318, WEISS, 4, "tuer"]);
    let v = ""; S.forEach(([ab, b, hh, fill, z, art], k) => {
      if (k === 0) { const wi = 9 * Math.sin(f * 0.3) * (f > 40 && f < 200 ? 1 : 0.25); v += ""; this.klein = schild(f < 40 ? [470, 500 + 0] : [H0[0] + 4, H0[1] + 6], 0, b, hh, fill, z, art, wi); return; }
      const u = 1 - ab / Math.max(lang, 1); if (u <= 0.0) return; const p = Q(u), raus = plopp(lang, ab + 6, 90), wi = -7 * Math.sin(f * 0.23 + k) * (f < 196 ? 1 : Math.exp(-(f - 196) / 14)) - 3;
      if (raus > 0.02) s += `<g transform="translate(${r1(p[0])} ${r1(p[1])}) scale(${raus.toFixed(3)}) translate(${r1(-p[0])} ${r1(-p[1])})">` + schild(p, k, b, hh, fill, z, art, wi) + "</g>"; });
    setze(this.schnur, s + (f < 40 ? strich("M428,470Q468,470 470,504", 5) : ""));
    v += this.klein;
    if (f >= 196 && f < 226) v += an(x + 10, 330, 0, zeichen("!", 0, 0, 140), plopp(f, 196, 7) * (1 - anteil(f, 218, 8)));
    STOP.concat([60]).forEach(q => { if (f >= q && f < q + 8) v += strahlen(436, 470, 26, 66, -1.1, 1.1, 4, 8); });
    setze(this.vorn, v);
  }
});

/* ---- 382 Der Groschen fällt ---- */
pose("dutt", (() => { const denkt = { blick: 45, h: [[8, -40], [7, -71]], brauen: "skeptisch", mund: "schief", kopf: { neig: 4 }, seh: [0.3, -0.4] };
  return { "g-denkt": denkt, "g-ahnt": folge(denkt, { ...denkt, brauen: "hoch", mund: "klein", kopf: { neig: -4 }, seh: [0.2, -0.9] }, 5), "g-merkt": folge({ ...denkt, brauen: "hoch", mund: "klein" }, { blick: 45, augen: "gross", brauen: "hoch", mund: "lachen", h: [[-17, -33], Arm(152, 8, "zeigen")] }, 8) }; })());
const p47groschen = einmal(104, {
  baue(el) { [this.bahn, this.muenz, this.kasten, this.fig, this.lampe] = buehne(el, 905, 5); },
  zeige(f) {
    const r = 92, A = [-140, 330], B = [800, 560], n_ = Math.hypot(B[0] - A[0], B[1] - A[1]), w = Math.atan2(B[1] - A[1], B[0] - A[0]), FALL = 40, LICHT = 64;
    // Schiene auf Stützen, Kasten mit Schlitz
    if (!this.bahn._da) { this.bahn._da = 1; let s = ""; for (const x of [120, 400, 680]) { const y = mische(A[1], B[1], (x - A[0]) / (B[0] - A[0])), t = Math.tan(w), arm = q => flaeche([[x + q * 8, y + 104], [x + q * 8, y + 82], [x + q * 74, y + q * 74 * t + 10], [x + q * 92, y + q * 92 * t + 10]], WEISS, 5); s += arm(-1) + arm(1) + rechteck(x - 9, y, 18, 893 - y, WEISS, 5) + rechteck(x - 34, 893, 68, 14, WEISS, 5); }
      // die Schiene: ein Träger mit einer Laufkante oben, vorn mit einer Kappe geschlossen
      s += an(A[0], A[1], w * 180 / Math.PI, rechteck(-60, -4, n_ + 60, 24, WEISS, 5) + strich(`M-60,5H${r1(n_)}`, 3.5) + [0, 1, 2, 3, 4, 5, 6, 7].map(k => punkt(110 + k * 118, 12.5, 3)).join("") + rechteck(n_ - 4, -10, 16, 36, INK, 5)); this.bahn.innerHTML = s; }
    const nx = Math.sin(w), ny = -Math.cos(w), auf = u => [A[0] + (B[0] - A[0]) * u + nx * (r + 12), A[1] + (B[1] - A[1]) * u + ny * (r + 12)];
    // rollt immer schneller, am Ende der Schiene kippt sie über die Kante und steht hochkant über dem Schlitz
    const start = 0.28, u = f < FALL ? start + (1 - start) * (0.35 * f / FALL + 0.65 * (f / FALL) ** 2) : 1, p0 = auf(u), dreh = (u - start) * n_ / r * 180 / Math.PI;
    const KX = 930, KY = 640, t = anteil(f, FALL, 12); let m = "", schmal = 1;
    if (f < FALL) m = muenze(p0[0], p0[1], r, WEISS, dreh, 6);
    else if (f < 62) { const q = [mische(p0[0], KX, haus(t)), mische(p0[1], KY - r - 6, t * t) - 60 * t * (1 - t)], kip = f < 52 ? 0 : 1, dr = dreh + 120 * t; schmal = mische(1, 0.2, weg(f, FALL + 3, 11)); const sink = f < 54 ? 0 : fall(f, 54, 7) * (2 * r + 40), wack = f >= 52 && f < 55 ? 4 * Math.sin((f - 52) * 2) : 0;
      m = `<g transform="translate(${r1(q[0])} ${r1(q[1] + sink)}) rotate(${r1(wack)}) scale(${schmal.toFixed(3)} 1)">` + muenze(0, 0, r, WEISS, dr, 6) + "</g>" + (schmal < 0.9 ? "" : ""); }
    setze(this.muenz, m);
    const klack = feder(f, 60, 5, 1.1), dy = f >= 60 ? 9 * klack : 0;
    setze(this.kasten, `<g transform="translate(0 ${r1(dy)})">` + rechteck(KX - 105, KY, 210, 905 - KY - dy, INK, 5) + rechteck(KX - 118, KY - 10, 236, 26, WEISS, 5) + rechteck(KX - 46, KY - 5, 92, 9, INK, 0) + kreis(KX, KY + 112, 50, WEISS, 5) + muenze(KX, KY + 112, 30, WEISS, 0, 5) + rechteck(KX - 62, KY + 196, 124, 30, WEISS, 5) + strich(`M${KX - 46},${KY + 211}h92`, 5) + "</g>");
    // Kabel zur Lampe, ein Impuls läuft hindurch
    const fx = 1470, L = [1470, 235], kab = [[1035, 800], [1190, 800], [1190, 60], [1470, 60], [1470, 118]], la = kab.slice(1).map((q, k) => Math.hypot(q[0] - kab[k][0], q[1] - kab[k][1])), ges = la.reduce((a, b) => a + b, 0), punkt_ = s => { let k = 0; while (k < la.length - 1 && s > la[k]) s -= la[k++]; const v = Math.min(s / la[k], 1); return [mische(kab[k][0], kab[k + 1][0], v), mische(kab[k][1], kab[k + 1][1], v)]; };
    const an_ = f >= LICHT + 6, pp = anteil(f, 60, LICHT + 6 - 60), stoss_ = plopp(f, LICHT + 6, 8), G = 1.35 + 0.18 * stoss_;
    const rohr_ = "M" + kab.map(q => q.join(",")).join("L"); let l = strich(rohr_, 24, ' stroke-linejoin="round"') + `<path d="${rohr_}" fill="none" stroke="${WEISS}" stroke-width="14" stroke-linejoin="round"/>` + rechteck(1032, 782, 14, 36, INK, 3.5) + rechteck(L[0] - 34, 104, 68, 16, INK, 3.5);
    if (pp > 0 && pp < 1) { const q = punkt_(ges * pp); l += stern(q[0], q[1], 40, WEISS, 5); }
    l += `<g transform="translate(${L[0]} 118) scale(${G.toFixed(3)})"><path d="M-22,44Q-24,62 -44,82A58,58 0 1 0 44,82Q24,62 22,44Z" fill="${an_ ? GRUEN : WEISS}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` + rechteck(-26, 0, 52, 46, INK, 3.6) + hell("M-22,16h44M-22,31h44", 2.6) + strich("M-14,50l-6,66l12,-14l8,14l8,-14l12,14l-6,-66", 2.6, ' stroke-linejoin="round"') + "</g>";
    if (an_) l += [0, Math.PI].map(q => strahlen(L[0], 118 + 124 * G, 82 * G, (90 + 38 * Math.min(1, stoss_) + 5 * Math.sin(f * 0.5)) * G, q - 0.62, q + 0.62, 4, 6)).join("");
    setze(this.lampe, l);
    const g = 1.62, lage = f => [...(f < 58 ? ["g-denkt", 0] : f < LICHT + 6 ? ["g-ahnt", f - 58] : ["g-merkt", f - LICHT - 6]), fx + 20, 915, g, -1];
    setze(this.fig, zeichne(person(f, lage)));
  }
});

/* ---- 384 Satzpunkt ---- */
for (const [wer, k, h] of [["bueschel", "", undefined], ["bommel", "2", [HOCH, HOCH]]]) { const steht = { blick: 45, augen: "gross", brauen: "hoch", mund: "klein" };
  pose(wer, { ["s-rennt" + k]: gang({ lehne: 10, ...(h ? { h, ...SORGE } : STAUNT) }, 56, true), ["s-steht" + k]: i => i < 12 ? folge({ ...steht, h, huefte: [0, 5] }, { ...steht, h }, 10)(i) : folge({ ...steht, h }, { blick: 45, mund: "laecheln" }, 14)(i - 12) }); }
const p47punkt = einmal(112, {
  baue(el) { [this.zeile, this.durch, this.fig, this.punkt, this.vorn] = this.e = buehne(el, 0, 5); },
  zeige(f) {
    const AUF = 48, r = 150, PX = 1420, BODEN = 850, sch = f >= AUF && f < AUF + 14 ? 16 * Math.sin((f - AUF) * 1.9) * (1 - (f - AUF) / 14) : 0, ruhe = weg(f, AUF + 6, 22), los = f < AUF ? f : AUF;
    [this.zeile, this.durch, this.fig].forEach(q => schiebe(q, 0, sch));
    // die Zeile: Handschrift, die sich bis zum Punkt zieht; vorher zappelt sie
    { let d = ""; const n = 170; for (let k = 0; k <= n; k++) { const u = k / n, t = u * PI2 * 13, am = mische(1 + 0.75 * Math.sin(u * 21 + los * 0.32) + 0.25 * Math.sin(los * 0.7 + k * 0.2), 1, ruhe), x = 110 + u * 1040 + 32 * Math.sin(t) * (1 + 0), y = BODEN - 62 - mische(46, 46, 1) * am * (Math.cos(t) * -1) - (1 - ruhe) * 24 * Math.sin(u * 9 + los * 0.24); d += (k ? "L" : "M") + r1(x) + "," + r1(y); }
      setze(this.zeile, NATUR.platte(110, 1810, BODEN + 24, { tiefe: 120, dicke: 18 }) + strich(d, 12, RUND)); }
    // Zettel und Pfeile: kreisen, danach liegen sie geordnet in zwei Reihen
    const N = 12; let s = "";
    for (let k = 0; k < N; k++) {
      const a = k * 2.4 + los * (0.05 + 0.03 * zufall(k)) * (k % 2 ? 1 : -1), rx = 260 + 420 * zufall(k + 9), ry = 70 + 110 * zufall(k + 20), von = [760 + rx * Math.cos(a), 290 + ry * Math.sin(a * 1.3 + k)], dv = los * (4 + 6 * zufall(k + 4)) * (k % 2 ? 1 : -1) + k * 50;
      const sp = k % 6, ze = Math.floor(k / 6), zu = [230 + sp * 172, 160 + ze * 200], t = weg(f, AUF + 5 + k, 16), dz = Math.round(dv / 360) * 360, dr = mische(dv, dz, t), halt = f >= AUF && t <= 0 ? 0 : 0;
      const zettel = rechteck(-52, -66, 104, 132, WEISS, 5) + strich("M-32,-36h64M-32,-8h64M-32,20h38", 5), pfeil = strich("M-62,0H50M16,-38L54,0L16,38", 16, ' stroke-linejoin="miter"');
      s += an(mische(von[0], zu[0], t), mische(von[1], zu[1], t), dr, ze ? pfeil : zettel);
    }
    setze(this.durch, s);
    // zwei Figuren rennen durcheinander, halten an und sehen zum Punkt
    const g = 1.25, HALT = AUF + 9, lage = ([x0, ri, a, b]) => f => f < HALT ? geh(a, f, -12, HALT + 12, x0 - ri * 130, x0 + ri * 590, 895, g, ri, { lauf: true }) : [b, f - HALT, x0 + ri * 590, 895, g, 1, b === "s-steht2" ? { blick: 405 } : {}];
    setze(this.fig, [[300, 1, "s-rennt", "s-steht"], [980, -1, "s-rennt2", "s-steht2"]].map(w => zeichne(person(f, lage(w), [HALT], 9))).join(""));
    // der Punkt fällt, federt gestaucht und bleibt liegen
    const t = fall(f, AUF - 13, 13), q = f < AUF ? 1 : 1 - 0.2 * feder(f, AUF, 5, 0.85), qx = 1 / q, lang = f < AUF && f > AUF - 13 ? 1.08 : 1;
    setze(this.punkt, f < AUF - 13 ? "" : `<g transform="translate(${PX} ${r1(mische(-260, BODEN, t) + sch * 0.4)}) scale(${(qx / lang).toFixed(3)} ${(q * lang).toFixed(3)})">` + kreis(0, -r, r, GRUEN, 12) + "</g>");
    let v = ""; if (f >= AUF && f < AUF + 12) { const w = (f - AUF) * 9; for (const si of [-1, 1]) v += strich(`M${PX + si * (r + 76 + w)},${BODEN - 16}l${si * 60},-14M${PX + si * (r + 62 + w)},${BODEN - 56}l${si * 46},-40M${PX + si * (r + 40 + w * 0.8)},${BODEN - 104}l${si * 26},-52`, 11, RUND); }
    if (f >= AUF - 11 && f < AUF) v += strich(`M${PX - 90},${r1(mische(-260, BODEN, t) - 2 * r - 40)}v-150M${PX},${r1(mische(-260, BODEN, t) - 2 * r - 60)}v-190M${PX + 90},${r1(mische(-260, BODEN, t) - 2 * r - 40)}v-150`, 5);
    setze(this.vorn, v);
  }
});

/* ---- 420 Fundbüro für Ideen ---- */
pose("schirm", (() => { const traegt = { h: [[27, -52], null] }, reicht = { h: [[34, -58], null], lehne: 6, mund: "lachen" }, st = { mund: "ruhig" }, fragt = { blick: 40, h: [ZUCKT, ZUCKT], brauen: "hoch", mund: "schief" };
  return { "f-bringt": gang(traegt), "f-reicht": folge(traegt, reicht, 8), "f-laesst": folge({ ...reicht }, st, 9), "f-schaut": folge(st, { ...st, kopf: { neig: -5 }, brauen: "hoch", mund: "klein" }, 8), "f-fragt": folge({ ...st, blick: 90 }, fragt, 9) }; })());
pose("", (() => { const st = { mund: "ruhig" }, nimmt = { h: [[33, -58], null], lehne: 5 }, haelt = { h: [[24, -56], null] }, stellt = { h: [[31, -65], null], lehne: 4, mund: "klein" };
  return { "a-steht": st, "a-greift": folge(st, nimmt, 9), "a-holt": folge(nimmt, haelt, 7), "a-geht": gang(haelt), "a-stellt": folge(haelt, stellt, 8), "a-laesst": folge(stellt, st, 9), "a-zuckt": folge({ ...st, blick: 90 }, { blick: 40, h: [ZUCKT, ZUCKT], brauen: "sorge", mund: "schief" }, 9) }; })());
const p47fund = einmal(269, {
  baue(el) { [this.regal, this.amt, this.tresen, this.fig, this.idee, this.vorn] = buehne(el, 905, 6); },
  zeige(f) {
    const g = 1.62, AX = 1105, X0 = 780, FB = 164, FH = 178, Y0 = 34, GIB = 76, NEHM = 92, STELL = 122, ZU = [X0 + FB * 3.5, Y0 + FH * 3 - 12];
    const birne = (x, y, c = WEISS, q = 1, w = 0, mehr = "") => an(x, y, w, `<path d="M-13,-28Q-14,-40 -28,-54A40,40 0 1 1 28,-54Q14,-40 13,-28Z" fill="${c}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + rechteck(-16, -28, 32, 26, PAPIER, 3.5) + strich("M-16,-15H16M-8,-32l-5,-34l8,8l5,-8l5,8l8,-8l-5,34", 3.5, ' stroke-linejoin="round"') + mehr, q);
    const zettel = strich("M16,-20Q34,-22 40,-6", 3.5) + rechteck(28, -8, 26, 34, WEISS, 3.5) + strich("M34,4h14M34,12h14", 3);
    if (!this.regal._da) { this.regal._da = 1; let s = rechteck(X0, Y0, FB * 6, FH * 3 + 20, PAPIER, 5);
      for (let z = 0; z < 3; z++) for (let k = 0; k < 6; k++) { const x = X0 + FB * (k + 0.5), y = Y0 + FH * (z + 1) - 12; if (z === 2 && k === 3) continue;
        s += birne(x - 6, y, WEISS, 1, 0, zettel); if (zufall(z * 6 + k) < 0.75) s += `<path d="M-34,-92Q-20,-120 4,-121Q26,-118 36,-96Q24,-104 14,-98Q4,-106 -8,-98Q-22,-104 -34,-92Z" transform="translate(${x - 6} ${y})" fill="${R}" stroke="${INK}" stroke-width="3.5"/>`; }
      for (let k = 1; k < 6; k++) s += strich(`M${X0 + FB * k},${Y0}v${FH * 3 + 20}`, 5); for (let z = 1; z < 4; z++) s += rechteck(X0 - 8, Y0 + FH * z - 12, FB * 6 + 16, 14, WEISS, 3.5);
      // Spinnweben in den Ecken
      for (const [k, z] of [[0, 0], [2, 0], [5, 0], [4, 1], [1, 1], [5, 2]]) { const x = X0 + FB * k + 3, y = Y0 + FH * z + 3; s += strich(`M${x},${y}l52,40M${x},${y}l24,58M${x},${y}l62,12M${x + 30},${y + 6}q-4,14 -14,16q-2,8 -6,12M${x + 48},${y + 10}q-6,20 -22,24q-2,12 -8,16`, 3); }
      // Tafel links: angenommen (Pfeil hinein) voller Striche, abgeholt (Pfeil hinaus) leer
      s += strich("M250,0V60M590,0V60", 5) + rechteck(190, 60, 460, 300, WEISS, 5) + strich("M190,210H650M330,60V360", 5);
      const fach = (x, y, hin) => rechteck(x - 22, y - 34, 46, 68, WEISS, 5) + strich(hin ? `M${x - 58},${y}h62M${x - 14},${y - 18}l18,18l-18,18` : `M${x + 4},${y}h62M${x + 48},${y - 18}l18,18l-18,18`, 5);
      s += fach(272, 135, 1) + strich("M348,340L396,340M640,222l-44,34M640,222l-16,54M640,222l-56,8M612,244q-2,12 -12,14M600,232q-2,22 -20,32", 0.01) + strich("M647,213l-58,14M647,213l-46,42M647,213l-14,58M618,220q-2,14 -12,16q4,10 -2,16M604,224q-2,20 -18,22", 3);
      this.regal.innerHTML = s; }
    // Mensch vom Amt hinter dem Tresen
    const WEG = 112, X = 762, laeuft = 104, amt = f => { if (f < GIB) return ["a-steht", 0, AX, 862, g, -1]; if (f < NEHM + 4) return ["a-greift", f - GIB, AX, 862, g, -1]; if (f < WEG) return ["a-holt", f - NEHM - 4, AX, 862, g, -1];
      const x = AX + laeuft; if (f < STELL + 8) return geh("a-geht", f, WEG, STELL + 8 - WEG, AX, x, 862, g); if (f < STELL + 24) return ["a-stellt", f - STELL - 8, x, 862, g]; if (f < 214) return ["a-laesst", f - STELL - 24, x, 862, g]; return ["a-zuckt", f - 214, x, 862, g, -1]; };
    const a = person(f, amt, [STELL + 8]);
    if (f >= WEG - 8 && f < WEG) { const u = MENSCH.weich((f - WEG + 8) / 8); a.blick = 270 + 180 * u; const h = [Math.sin(a.blick * Math.PI / 180) * 24, Math.cos(a.blick * Math.PI / 180) * 12]; a.arme = [1, 0].map(k => k ? { winkel: [-4, 18] } : { zu: [a.x + h[0] * EINHEIT * g, a.y + (-56 + h[1] * 0.3) * EINHEIT * g], hand: "faust", lage: "vorn" }); }
    if (f >= 206 && f < 214) a.blick = 90 + 180 * MENSCH.weich((f - 206) / 8);
    setze(this.amt, zeichne(a));
    if (!this.tresen._da) { this.tresen._da = 1; this.tresen.innerHTML = NATUR.moire(K + "fund", 0, { dichte: 0.8 }) + rechteck(900, 664, 900, 257, `url(#${K}fund)`, 5) + rechteck(872, 630, 956, 36, WEISS, 5) + rechteck(940, 704, 380, 176, WEISS, 5) + rechteck(1380, 704, 380, 176, WEISS, 5) + rechteck(1560, 592, 150, 38, WEISS, 5) + strich("M1590,592v-24h90v24", 5) + `<path d="M1482,630a34,34 0 0 1 68,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + rechteck(1508, 584, 16, 14, INK, 2); }
    // Figur
    const wer = f => { if (f < 58) return geh("f-bringt", f, 0, 58, -180, X, 915, g); if (f < NEHM + 6) return ["f-reicht", f - 58, X, 915, g]; if (f < 142) return ["f-laesst", f - NEHM - 6, X, 915, g]; if (f < 214) return ["f-schaut", f - 142, X, 915, g]; return ["f-fragt", f - 214, X, 915, g]; };
    const p_ = person(f, wer, [58]), x = p_.x; if (f >= 160 && f < 214) p_.blick = 90 - 180 * (MENSCH.weich((f - 160) / 14) - MENSCH.weich((f - 200) / 14)), p_.blick = (p_.blick + 360) % 360;
    setze(this.fig, zeichne(p_));
    // die Idee: am Sockel gehalten, geht von Hand zu Hand und steht am Ende im letzten freien Fach
    const hf = haende(p_)[0], amH = MENSCH.stelle({ ...a, ding: "@@" }).haende, ha = f < WEG - 8 ? amH[1] : f < WEG ? amH[1] : amH[0]; let p, w = 0, gr = 1.25;
    if (f < NEHM) p = [hf[0] + 2, hf[1] + 10]; else if (f < WEG) { const u = weg(f, NEHM, 8); p = [mische(hf[0] + 2, ha[0], u), mische(hf[1], ha[1], u) + 10]; } else { const v = weg(f, STELL + 10, 8); p = [mische(ha[0], ZU[0] - 6, v), mische(ha[1] + 10, ZU[1], v)]; gr = mische(1.25, 1, v); } if (f >= STELL + 20) { p = [ZU[0] - 6, ZU[1]]; w = 4 * Math.sin((f - STELL - 20) * 1.4) * (1 - anteil(f, STELL + 20, 9)); }
    if (f < NEHM) w = 4 * Math.sin(f * 0.5) * (f < 58);
    setze(this.idee, birne(p[0], p[1], GRUEN, gr, w, zettel)); { const vor = f < WEG ? this.fig : this.amt; if (this.idee.nextSibling !== vor) this.idee.parentNode.insertBefore(this.idee, vor); }
    // Tafel: ein Strich kommt dazu, das andere Feld bleibt leer; beim Abstellen staubt es
    let v = "", str = ""; const Z = 24 + (f >= 156 ? 1 : 0); for (let k = 0; k < Z; k++) { const b = Math.floor(k / 5), q = k % 5, x = 356 + (b % 3) * 96, y = 82 + Math.floor(b / 3) * 64, u = k === 24 ? anteil(f, 156, 6) : 1; str += q < 4 ? `M${x + q * 17},${y}v48` : `M${x - 10},${y + 42}l${r1(72 * u)},${r1(-36 * u)}`; } v += strich(str, 7);
    { const hu = f >= 180 && f < 206 ? 16 * Math.abs(Math.sin((f - 180) * 0.24)) : 0; v += rechteck(222, 251, 46, 68, WEISS, 5) + strich(`M${r1(248 + hu)},285h62M${r1(292 + hu)},267l18,18l-18,18`, 5); }
    if (f < 1) v += ""; if (f >= STELL + 20 && f < STELL + 44) { const t = anteil(f, STELL + 20, 24); for (let k = 0; k < 9; k++) { const a = k * 0.7 + 0.2; v += kreis(ZU[0] + (50 + 60 * t) * Math.cos(a), ZU[1] - 50 + (44 + 40 * t) * Math.sin(a), 13 * (1 - t) + 2, WEISS, 3.5); } }
    if (f >= 182 && f < 206) v += ""; if (f >= 184 && f < 204) v += an(x - 20, 400, 0, zeichen("?", 0, 0, 120), plopp(f, 184, 7));
    setze(this.vorn, v);
  }
}, [[0, 58, 1.3]]);

/* ---- 447 Geschenk an der Leine ---- */
pose("bommel", (() => { const freut = { h: [[14, -50], [17, -53]], augen: "gross", mund: "lachen" }, fasst = { h: [[30, -54, "offen"], [31, -56, "offen"]], lehne: 5, mund: "lachen" }, traegt = { h: [[24, -46], [26, -49]], ...FROH }, ruck = { h: [[21, -49], [23, -52]], lehne: -19, huefte: [-3, 3], ...STAUNT, fuesse: [{ fuss: [10, 0], winkel: -16 }, { fuss: [-4, 0], winkel: 0 }] };
  const steht = { ...traegt, ...SORGE, lehne: -5, augen: "gross" }, stemmt = { ...steht, h: [[41, -39], [42, -42]], lehne: 9, huefte: [4, 3], ...MUEHE, fuesse: [{ fuss: [12, 0], winkel: 0 }, { fuss: [-9, 0], winkel: 12 }] };
  return { "l-steht": {}, "l-freut": folge({}, freut, 9), "l-fasst": folge(freut, fasst, 10), "l-haelt": folge(fasst, { ...traegt }, 8), "l-traegt": gang({ h: traegt.h, ...FROH }), "l-ruck": folge({ ...traegt }, ruck, 4), "l-blick": folge(ruck, { ...steht, blick: 60, seh: [-0.9, 0.1] }, 12), "l-stemmt": folge({ ...steht, blick: 60, seh: [-0.9, 0.1] }, stemmt, 8), "l-ende": folge(stemmt, { ...steht, blick: 60, seh: [-0.9, 0.1] }, 12) }; })());
/* die große Hand des Pakets: flach hingehalten bis zur Faust; jeder Stand wird einmal gerechnet */
const LEINE = {}, leinenhand = u => { const k = Math.round(u * 14), t = MENSCH.weich(k / 14); return LEINE[k] ||= handZeichnen({ g: 0.78, haltung: k ? handMischen("flach", "griff", t) : "flach", ansicht: [0, mische(-90, 0, t), 0], dreh: 90, arm: 1500, strich: 6, vor: [0, 1, 2, 3, "daumen"] }); };
const p47leine = einmal(246, {
  baue(el) { [this.arm, this.band, this.fig, this.paket, this.vorn] = buehne(el, 905, 5); },
  zeige(f) {
    const g = 1.7, X = 812, WEIT = 1500, GREIF = 50, HEB = 64, DREH = 74, GEH = 84, RUCK = 142, ZUG = 184;
    // Figur: freut sich, fasst zu, dreht sich um, geht fort, wird zurückgerissen
    const zieher = f => 215 * weg(f, ZUG, 16) + 215 * weg(f, ZUG + 26, 16), RX = WEIT - 60, lage = f => {
      if (f < 26) return ["l-steht", 0, X, 915, g, -1]; if (f < GREIF - 10) return ["l-freut", f - 26, X, 915, g, -1]; if (f < HEB) return ["l-fasst", f - GREIF + 10, X, 915, g, -1]; if (f < DREH) return ["l-haelt", f - HEB, X, 915, g, -1];
      if (f < GEH) return ["l-haelt", 9, X, 915, g]; if (f < RUCK) return geh("l-traegt", f, GEH, RUCK - GEH, X, WEIT, 915, g);
      if (f < 162) return ["l-ruck", f - RUCK, WEIT - 60 * weg(f, RUCK + 2, 12), 915, g]; if (f < ZUG - 8) return ["l-blick", f - 162, RX, 915, g]; if (f < ZUG + 46) return ["l-stemmt", f - ZUG + 8, RX - zieher(f), 915, g]; return ["l-ende", f - ZUG - 46, RX - zieher(f), 915, g]; };
    const wer = person(f, lage, [GEH, RUCK]), x = wer.x;
    if (f >= DREH && f < GEH) { const b = 270 + 180 * MENSCH.weich((f - DREH) / (GEH - DREH)), si = Math.sin(b * Math.PI / 180), co = Math.cos(b * Math.PI / 180); wer.blick = b; wer.arme = [[24, -46, -1], [26, -49, 1]].map(([v, y, s]) => ({ zu: [x + (si * v + s * co * 15) * EINHEIT * g, 915 + (y + co * 5) * EINHEIT * g], hand: "faust", lage: "vorn" })); }
    setze(this.fig, zeichne(wer));
    // Paket: liegt auf der Hand, dann in den Armen
    const [h0, h1] = MENSCH.stelle({ ...wer, ding: "@@" }).haende, vorn_ = Math.sin(wer.blick * Math.PI / 180), HX = 330, HY = 700, tr = [(h0[0] + h1[0]) / 2 + 100 * vorn_, (h0[1] + h1[1]) / 2 + 24], liegt = [570, HY - 45 + (f < GREIF ? 4 * Math.sin(f * 0.16) : 0)], u = weg(f, GREIF + 4, HEB - GREIF), p = [mische(liegt[0], tr[0], u), mische(liegt[1], tr[1], u) - 26 * Math.sin(Math.PI * u)], ruck = f >= RUCK ? 9 * feder(f, RUCK, 7, 0.8) : 0;
    const zieht = f >= ZUG && f < ZUG + 14 || f >= ZUG + 26 && f < ZUG + 40;
    // große Hand: erst flach, dann eine Faust um das Band
    const F0 = HEB - 2, zu = weg(f, F0, 14), holt = -120 * (weg(f, ZUG, 12) - weg(f, ZUG + 14, 12) + weg(f, ZUG + 26, 14) * 0.7), H = [HX + holt + (f >= RUCK && f < RUCK + 12 ? 8 * Math.sin((f - RUCK) * 1.6) : 0), HY + (f < GREIF ? 4 * Math.sin(f * 0.16) : 0)];
    const gross = leinenhand(zu), faust = [H[0] + gross.p.griff[0], H[1] + gross.p.griff[1]];
    setze(this.arm, an(H[0], H[1], 0, gross.ganz));
    // Band: von der Schleife zur Hand; hängt durch, strafft sich
    const S = [p[0], p[1] - 196], E = [H[0] + gross.p.griff[0] + 8, H[1] + gross.p.griff[1] - 84], weit = Math.hypot(S[0] - E[0], S[1] - E[1]), straff = f < GEH ? 0 : f < RUCK ? weg(f, RUCK - 22, 22) : f < 164 ? 1 : f < ZUG ? 1 - 0.35 * weg(f, 164, 14) : zieht ? 1 : 0.8, tief = (1 - straff) * Math.min(230, 60 + weit * 0.4), zit = f >= RUCK && f < RUCK + 16 ? 16 * Math.sin((f - RUCK) * 2) * (1 - (f - RUCK) / 16) : 0;
    const ziehBand = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="12" stroke-linecap="round"/>`;
    // erst läuft es vom Handgelenk zur Schleife, dann schließen sich die Finger darum: Es kommt oben in die Faust, läuft hinter den Fingern hindurch und unten zurück zum Gelenk
    const um = weg(f, F0, 16), E1 = [mische(H[0] - 214, E[0], um), mische(H[1] - 66, E[1], um)], c1 = [mische(S[0] - 90, mische(S[0], E1[0], 0.3), um), mische(S[1] - 70, Math.min(mische(S[1], E1[1], 0.3) + tief * 1.3 + zit, 880), um)], c2 = [mische(E1[0] + 60, mische(S[0], E1[0], 0.7), um), mische(E1[1] - 170, Math.min(mische(S[1], E1[1], 0.7) + tief * 1.3 - zit, 880), um)];
    const A1 = [H[0] - 214, mische(H[1] - 66, H[1] + 58, um)], B1 = [mische(A1[0], faust[0] + 4, um), mische(H[1] - 66, faust[1] + 96, um)], bogen = `M${ecken([S])}C${ecken([c1])} ${ecken([c2])} ${ecken([E1])}` + (um > 0.02 ? `Q${r1(E1[0] - 18 * um)},${r1(E1[1] + 10 * um)} ${r1(mische(E1[0], B1[0], 0.5))},${r1(mische(E1[1], B1[1], 0.5))}L${ecken([B1])}C${r1(B1[0])},${r1(B1[1] + 60 * um)} ${r1(A1[0] + 60 * um)},${r1(A1[1] + 90 * um)} ${ecken([A1])}` : "");
    setze(this.band, ziehBand(bogen) + an(H[0], H[1], 0, gross.vorn));
    // Ende des Bandes: um das Handgelenk gewickelt
    const gelenk = an(H[0], H[1], 0, ziehBand("M-212,-62Q-190,0 -206,62") + ziehBand("M-244,-61Q-222,0 -238,61"));
    const kw = f < GREIF ? 0 : f < DREH ? 3 * Math.sin(f) * 0 : f >= GEH && f < RUCK ? 3 * Math.sin(f * 0.54) : -ruck;
    setze(this.paket, an(p[0], p[1], kw, rechteck(-100, -160, 200, 160, WEISS, 5) + rechteck(-112, -196, 224, 44, WEISS, 5) + `<path d="M-15,-196H15V0H-15Z" fill="${GRUEN}" stroke="${INK}" stroke-width="5"/>` + `<path d="M0,-198C-30,-280 -120,-290 -112,-236C-106,-204 -50,-198 0,-198C30,-280 120,-290 112,-236C106,-204 50,-198 0,-198Z" fill="${GRUEN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + rechteck(-19, -216, 38, 32, GRUEN, 5)));
    let v = gelenk;
    if (f >= RUCK && f < RUCK + 10) { const m = [mische(S[0], E[0], 0.5), mische(S[1], E[1], 0.5)]; v += strich(`M${r1(m[0] - 60)},${r1(m[1] - 40)}l-14,-50M${r1(m[0])},${r1(m[1] - 44)}v-56M${r1(m[0] + 60)},${r1(m[1] - 40)}l14,-50`, 5); }
    if (zieht) v += strich(`M${r1(x + 80)},884h70M${r1(x + 90)},860h44M${r1(x + 70)},908h96`, 5);
    if (f < 24) v += "";
    setze(this.vorn, v);
  }
});

/* ---- 450 Anzug mit drei Ärmeln ---- */
for (const [k, wer] of [["u-a", "dutt"], ["u-b", ""]]) { const st = { blick: 45 }; pose(wer, { [k + "-will"]: folge(st, { ...st, h: [null, Arm(52, 78, "offen")], mund: "lachen" }, 7), [k + "-staunt"]: folge(st, { ...st, ...STAUNT }, 4) }); }
pose("dutt", (() => { const hoch = { blick: 360, ...MUEHE, h: [Arm(158, 14, "offen"), Arm(158, 14, "offen")] }; return { "u-geht": gang(FROH), "u-hoch": hoch, "u-weg": gang({ mund: "runter" }), "u-aus": folge({}, { blick: 45, h: [ZUCKT, ZUCKT], brauen: "sorge", mund: "schief" }, 8) }; })());
const p47anzug = einmal(300, {
  baue(el) { [this.hinten, this.fig, this.anzug, this.neben, this.vorn] = buehne(el, 905, 5); },
  zeige(f) {
    const g = 1.6, CX = 960, T = [30, 62, 94, 126], REIN = 150, HOCH = 170, RAUS = 206;
    const zerr = f >= HOCH && f < RAUS ? Math.sin((f - HOCH) * 0.95) : 0, wank = 2.2 * zerr + (f >= RAUS ? 4 * feder(f, RAUS, 9, 0.5) : 0) + T.reduce((a, t) => a + 1.6 * feder(f, t, 6, 0.9), 0), p = k => plopp(f, T[k], 9);
    const ganz = s => `<g transform="rotate(${r1(wank)} ${CX} 90)">${s}</g>`;
    // Stange, Bügel und der hintere Kragen
    setze(this.hinten, strich("M560,905V70H1360V905M500,905h120M1300,905h120", 12) + ganz(strich(`M${CX},72q34,4 26,34q-6,20 -26,24v30M${CX},160L${CX - 150},236M${CX},160L${CX + 150},236`, 10, RUND) + `<path d="M${CX - 78},226Q${CX},196 ${CX + 78},226L${CX},420Z" fill="${R}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`));
    // die Person, die hineinwill, zwischen hinterem und vorderem Teil
    const wunsch = t => f => f >= t - 22 && f < t + 12 ? Math.min(f - t + 22, 7, t + 12 - f) : 0;
    const lage = f => { if (f < REIN - 10) return [...(f >= T[3] ? ["u-a-staunt", f - T[3]] : ["u-a-will", Math.max(wunsch(T[0])(f), wunsch(T[2])(f))]), 330, 915, g];
      if (f < HOCH) return geh("u-geht", f, REIN - 10, HOCH - REIN + 10, 330, CX, 915, g);
      const zz = Math.sin((f - HOCH) * 0.95);
      if (f < RAUS) return ["u-hoch", 0, CX + 14 * zz, 915 - 265 * plopp(f, HOCH, 9) - 14 * Math.abs(Math.sin((f - HOCH) * 0.6)), g];
      if (f < RAUS + 7) return ["u-hoch", 0, CX, 915 - 265 * (1 - fall(f, RAUS, 7)), g];
      if (f < RAUS + 25) return geh("u-weg", f, RAUS + 7, 18, CX, 430, 915, g);
      return ["u-aus", f - RAUS - 25, 430, 915, g, 1, { blick: 405 }]; };
    setze(this.fig, zeichne(person(f, lage, [T[3], REIN - 10, HOCH, RAUS + 7, RAUS + 25])));
    // der Anzug: Hose, Jacke, was jeder Wunsch dazugibt
    const beul = f >= HOCH && f < RAUS ? 12 * Math.abs(zerr) : 0, L = CX - 170 - beul, Q = CX + 170 + beul, z = q => `<g transform="translate(${CX} 0) scale(${q} 1) translate(${-CX} 0)">`;
    const hose = flaeche([[CX - 120, 600], [CX + 120, 600], [CX + 138, 872], [CX + 26, 872], [CX, 700], [CX - 26, 872], [CX - 138, 872]], INK, 5) + hell(`M${CX - 80},700V860M${CX + 80},700V860`, 3.5);
    const aermel = (s, w, dx = 0, len = 330, fl = INK) => `<g transform="translate(${CX + s * (150 + dx)} 262) rotate(${r1(-s * w)}) scale(${s} 1)"><path d="M-36,-20Q30,-34 52,20L78,${len}H-14L-44,60Z" fill="${fl}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + hell(`M-8,${len - 40}H66M-36,-4L-38,52`, 3.5) + "</g>";
    let s = hose + aermel(-1, 6 + 26 * Math.max(0, zerr)) + aermel(1, 6 + 26 * Math.max(0, -zerr));
    s += `<path d="M${CX - 78},226L${CX - 172},252Q${L},420 ${L + 4},664H${Q - 4}Q${Q},420 ${CX + 172},252L${CX + 78},226L${CX},400Z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + hell(`M${CX},432V660M${CX - 166},262Q${L + 8},420 ${L + 11},656M${CX + 166},262Q${Q - 8},420 ${Q - 11},656M${L + 14},672H${Q - 14}`, 3.5);
    s += flaeche([[CX - 78, 226], [CX - 118, 300], [CX - 82, 316], [CX - 100, 340], [CX, 430], [CX - 40, 320]], INK, 5) + flaeche([[CX + 78, 226], [CX + 118, 300], [CX + 82, 316], [CX + 100, 340], [CX, 430], [CX + 40, 320]], INK, 5) + hell(`M${CX - 78},230L${CX - 114},300L${CX - 80},317L${CX - 96},340L${CX},426L${CX + 96},340L${CX + 80},317L${CX + 114},300L${CX + 78},230`, 3.5) + kreis(CX + 14, 470, 9, WEISS, 0) + kreis(CX + 14, 540, 9, WEISS, 0);
    // 1 Taschen, überall
    const tasche = (tx, ty, q, w = 0, b = 74) => q > 0.02 ? an(tx, ty, w, rechteck(-b / 2, 0, b, b * 0.86, WEISS, 5) + flaeche([[-b / 2 - 5, -4], [b / 2 + 5, -4], [b / 2 + 5, 16], [0, 30], [-b / 2 - 5, 16]], WEISS, 5), q) : "";
    s += tasche(CX - 96, 560, p(0)) + tasche(CX + 100, 560, plopp(f, T[0] + 3, 9)) + tasche(CX - 110, 446, plopp(f, T[0] + 6, 9), 0, 58) + tasche(CX - 80, 730, plopp(f, T[0] + 9, 9), 3) + tasche(CX + 82, 740, plopp(f, T[0] + 12, 9), -3);
    // 2 Knöpfe, viel zu viele
    for (let k = 0; k < 12; k++) { const q = plopp(f, T[1] + k * 1.3, 7); if (q > 0.02) s += an(CX + (k % 2 ? 1 : -1) * 34, 446 + Math.floor(k / 2) * 38, 0, kreis(0, 0, 14, WEISS, 3.5) + punkt(-4, 0, 2.4) + punkt(4, 0, 2.4), q); }
    // 3 Schulterklappen und eine riesige Fliege, sie sitzt vor dem Halsloch
    { const q = p(2); if (q > 0.02) { s += an(CX, 262, 1.5 * zerr, flaeche([[0, 0], [-112, -58], [-112, 58]], WEISS, 5) + flaeche([[0, 0], [112, -58], [112, 58]], WEISS, 5) + rechteck(-24, -28, 48, 56, WEISS, 5) + strich("M-90,-20L-40,-4M-90,20L-40,4M90,-20L40,-4M90,20L40,4", 3.5), q); for (const k of [-1, 1]) s += an(CX + k * 178, 246, k * 12, rechteck(-56, -14, 112, 24, WEISS, 5) + strich("M-50,10v26M-30,10v30M-10,10v32M10,10v32M30,10v30M50,10v26", 5), q); } }
    // 4 der dritte Ärmel, mitten aus der Brust
    { const q = p(3), w = -58 + 24 * Math.sin(f * 0.14) * (f < REIN ? 0.4 : f < RAUS ? 1 : 0.15) + 30 * (1 - Math.min(q, 1)); if (q > 0.02) s += `<g transform="translate(${CX + 62} 402) rotate(${r1(w)}) scale(${(0.96).toFixed(2)} ${q.toFixed(3)})"><path d="M-44,0Q0,-34 44,0L58,300H-58Z" fill="${GRUEN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich("M-56,256H56", 5) + kreis(-34, 278, 8, WEISS, 3.5) + kreis(-10, 278, 8, WEISS, 3.5) + "</g>"; }
    setze(this.anzug, ganz(s));
    // zweite Person rechts
    setze(this.neben, zeichne(person(f, f => [...(f >= T[3] + 14 ? ["u-b-staunt", f - T[3] - 14] : ["u-b-will", Math.max(wunsch(T[1])(f), wunsch(T[3])(f))]), 1600, 915, g, -1])));
    // Wünsche als Gedanken in Blasen
    const sym = [tasche(0, -26, 1, 0, 84), kreis(0, 0, 40, WEISS, 5) + punkt(-12, 0, 6) + punkt(12, 0, 6), an(0, 0, 0, flaeche([[0, 0], [-62, -36], [-62, 36]], WEISS, 5) + flaeche([[0, 0], [62, -36], [62, 36]], WEISS, 5) + rechteck(-14, -18, 28, 36, WEISS, 5)), `<path d="M-26,-50Q0,-66 26,-50L36,48H-36Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich("M-34,28H34", 3.5)];
    let v = ""; T.forEach((t, k) => { const s_ = k % 2 ? -1 : 1, q = f < t ? plopp(f, t - 22, 8) : 1 - anteil(f, t, 5); if (q > 0.02 && f < t + 6) { const bx = k % 2 ? 1560 : 370; v += `<g transform="translate(${bx} 436) scale(${q.toFixed(3)})">` + blase(-s_ * 60, -170, 130, 96, 7) + `<g transform="translate(${-s_ * 60} -170)">${sym[k]}</g></g>`; } });
    if (f >= T[3] && f < T[3] + 10) v += strahlen(CX + 62, 402, 80 + (f - T[3]) * 6, 130 + (f - T[3]) * 8, -2.6, 0.4, 6, 9);
    if (f >= HOCH && f < RAUS) v += strich(`M${CX - 330},${300 + 10 * zerr}l-44,-20M${CX - 340},380h-48M${CX + 330},${300 - 10 * zerr}l44,-20M${CX + 340},380h48`, 5);
    if (f >= RAUS + 6 && f < RAUS + 14) v += strich(`M${CX - 150},884l-40,-22M${CX + 150},884l40,-22`, 5);
    setze(this.vorn, v);
  }
}, [[140, 170, 1.7], [213, 231, 2.5]]);

/* ---- Fassungen für einzelne Folgen, mit den Hilfen aus Paket 48 in einem eigenen Block ---- */
const fassungen = (() => {
const linie = (w = 4) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const rechteck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${linie(w)}${mehr}/>`;
const hell = (d, w = 3.5, mehr = "") => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;   // Linie auf einer schwarzen Fläche
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}"${linie(w)}/>`;
const am = (x, y, innen, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr}">${innen}</g>`;
const wort = (t, x, y, g = 32, farbe = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" fill="${farbe}"${mehr}>${t}</text>`;
function setze(g, svg) { if (g.bild !== svg) { g.bild = svg; g.innerHTML = svg; } }
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const feder = (f, ab, takt = 0.7, zaeh = 7) => f < ab ? 0 : Math.exp(-(f - ab) / zaeh) * Math.sin((f - ab) * takt);
const mitte = (a, b, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u)];
function staub(f, ab, x, y, breit = 90, n = 6, g = 26, w = 3.5) {
  const t = f - ab; if (t < 0 || t > 16) return "";
  const u = haus(t / 16); let q = "";
  for (let j = 0; j < n; j++) {
    const s = j % 2 ? 1 : -1, r = g * .62 * (1 - t / 17) * (.7 + .5 * zufall(j + 7)) + .5, X = x + s * breit * (.35 + .75 * u * (.5 + .5 * zufall(j + ab))), Y = y - r - 22 * u * zufall(j * 3 + 1);
    const rund = [[-.8, .15, .62], [0, -.25, .85], [.85, .2, .58]].map(([a, b, c]) => `<circle cx="${r1(X + a * r)}" cy="${r1(Y + b * r)}" r="${r1(c * r)}"`);
    q += rund.map(k => k + ` fill="${INK}" stroke="${INK}" stroke-width="${w * 1.6}"/>`).join("") + rund.map(k => k + ` fill="${WEISS}"/>`).join("");
  }
  return q;
}
const steh = MENSCH.stand;
function person({ wer = "", g = 3, x: X0, y: Y0, blick = 0, saat = 1, wege = [], haltung = [], strich = 5 }) {
  return f => {
    let x = X0, y = Y0, b = blick, p = null;
    for (const l of wege) {
      if (f < l.ab) break;
      if (l.geh !== undefined) {
        const z = Array.isArray(l.geh) ? l.geh : [l.geh, y], q = MENSCH.gang(f, { ...l, von: [x, y], bis: z, g });
        if (f < l.ab + q.dauer) { p = q; break; }
        x = z[0]; y = z[1]; b = q.blick;
      } else if (l.dreh !== undefined) {
        const n = l.n || 12, u = (f - l.ab) / n, von = steh(x, y, b, g), nach = steh(x, y, l.dreh, g), d = ((l.dreh - b + 540) % 360) - 180;
        if (u < 1) {                                       // erst der eine Fuß, dann der andere
          const erster = d > 0 ? 1 : 0, beine = [0, 1].map(i => { const v = MENSCH.weich((u - (i === erster ? 0 : .42)) / .58), a = von[i].fuss, e = nach[i].fuss; return { fuss: [mische(a[0], e[0], v), mische(a[1], e[1], v) - 2.2 * g * Math.sin(Math.PI * v)], winkel: 0 }; });
          p = { x, y, blick: b + d * MENSCH.weich(u), beine, arme: [{}, {}], huefte: [0, .5 * Math.sin(Math.PI * u)] }; break;
        }
        b = (l.dreh + 360) % 360;
      }
    }
    p = { arme: [{}, {}], ...(p || { x, y, blick: b, beine: steh(x, y, b, g) }) };
    p = { wer, g, strich, mund: "laecheln", lid: MENSCH.lid(f, saat), kopf: {}, lehne: 0, kruemme: 0, huefte: [0, 0], ...p };
    const frei = p.arme;
    for (const [ab, n, h] of haltung) {
      if (f < ab) break;
      const z = typeof h === "function" ? h(f, p) : h, arme = z.arme ? [0, 1].map(i => z.arme[i] === null ? frei[i] : z.arme[i] || p.arme[i]) : p.arme;
      p = MENSCH.misch(p, { ...p, ...z, arme }, n ? MENSCH.weich((f - ab) / n) : 1);
    }
    return p;
  };
}
const mal = (p, halte) => MENSCH.zeichne(halte ? { ...p, ...halte(MENSCH.stelle(p)) } : p);

/* ---- 933 Fundbüro mit Abholung (Fortsetzung von 420) ---------------------------
   Eine Person gibt eine erledigte Akte ab, sie kommt ins Regal. Hinter ihr steht schon jemand, der genau diese abholen möchte. */
const p47abholung = {
  n: 308, G: 3.1, B: 850, T: 1240, REICHT: 70, NIMMT: 86, LEGT: 116, TRITT: 120, ZEIGT: 166, HOLT: 188, GIBT: 228, HAT: 242,
  baue(svg) {
    svg.innerHTML = grund("p47f", `<g></g><g></g><g></g><g></g>`); [this.regal, this.amt, this.tresen, this.leute] = svg.querySelectorAll("svg > g");
    const { G, B, T } = this;
    let s = NATUR.platte(90, 1880, B, { tiefe: 96, dicke: 22 }) + rechteck(1330, 150, 460, 640, WEISS, 5);
    // Regal: Akten mit Haken, dazwischen Fundstücke, das mittlere Fach ist frei
    for (let z = 0; z < 4; z++) for (let k = 0; k < 2; k++) { const x = 1330 + k * 230, y = 150 + z * 160; s += rechteck(x, y, 230, 160, z === 1 && !k ? INK : PAPIER, 5); if (z === 1 && !k) continue; if ((z * 2 + k) % 3 === 2) s += `<path d="M${x + 60},${y + 100}V${y + 62}a55,46 0 0 1 110,0V${y + 100}" fill="${WEISS}"${linie(5)}/>` + rechteck(x + 50, y + 96, 130, 14, WEISS, 5) + strich(`M${x + 115},${y + 110}V${y + 150}`, 6) + strich(`M${x + 115},${y + 16}v12`, 6); else for (let i = 0; i < 4 - (z + k) % 2; i++) s += rechteck(x + 28 + i * 44, y + 38 + 12 * ((i + z) % 2), 36, 122 - 12 * ((i + z) % 2), i === (z + k) % 3 ? INK : WEISS, 5) + (i === (z + k) % 3 ? "" : rechteck(x + 36 + i * 44, y + 66, 20, 30, WEISS, 3.5)); }
    setze(this.regal, s);
    setze(this.tresen, rechteck(T - 110, B - 178, 200, 190, INK, 5) + hell(`M${T - 92},${B - 160}h164v154h-164Z`, 3.5) + rechteck(T - 136, B - 204, 252, 28, WEISS, 5) + am(T + 62, B - 204, `<path d="M-28,0a28,28 0 0 1 56,0Z" fill="${WEISS}"${linie(5)}/>` + strich("M0,-28v-10M-10,-38h20", 5)));
    const { TRITT } = this, vor = T - 110 - 26 * G;
    this.P1 = person({ wer: "dutt", g: G, x: 700, y: B + 12, blick: 90, saat: 2, wege: [{ ab: 0, geh: vor, takt: 10, schritt: 19 }, { ab: TRITT, geh: [vor + 6, B + 84], takt: 9, schritt: 14, blick: 45 }, { ab: TRITT + 26, dreh: 270, n: 12 }, { ab: TRITT + 40, geh: 560, takt: 10, schritt: 19 }, { ab: TRITT + 118, dreh: 90, n: 14 }] });
    this.P2 = person({ wer: "bommel", g: G, x: 420, y: B + 12, blick: 90, saat: 5, wege: [{ ab: 6, geh: vor - 66 * G, takt: 10, schritt: 18 }, { ab: TRITT + 14, geh: vor, takt: 9, schritt: 22 }] });
    this.A = person({ wer: "schirm", g: G, x: T + 150, y: B - 60, blick: 270, saat: 7, wege: [{ ab: this.NIMMT + 10, dreh: 135, n: 12 }, { ab: this.LEGT + 14, dreh: 270, n: 12 }, { ab: this.HOLT - 12, dreh: 135, n: 12 }, { ab: this.HOLT + 14, dreh: 270, n: 12 }] });
  },
  zeige(f) {
    const { G, B, T, REICHT, NIMMT, LEGT, ZEIGT, HOLT, GIBT, HAT } = this; let a = this.A(f), p1 = this.P1(f), p2 = this.P2(f);
    const akte = (x, y, w = 0, k = 1) => am(x, y, rechteck(-46, -62, 92, 124, GRUEN, 5) + rechteck(-30, -44, 60, 30, WEISS, 3.5) + strich("M-22,24l16,17l30,-38", 11), ` rotate(${r1(w)}) scale(${k})`), FACH = [1440, 384], G1 = p => [p.x + 22 * G, p.y - 50 * G];
    // Wege der Akte: Arm von Person 1, Tresen, Hand am Schalter, Fach, und denselben Weg zurück zu Person 2
    const vorn1 = G1(p1), vorn2 = [p2.x + 23 * G, p2.y - 56 * G], handA = [T - 42, B - 206];
    let o, w = 0, k = 1, wer = "";
    if (f < REICHT) { o = vorn1; wer = "p1"; }
    else if (f < NIMMT) { o = mitte(vorn1, handA, weich(f, REICHT, 12)); wer = "p1"; }
    else if (f < LEGT + 8) { const u = weich(f, NIMMT + 6, LEGT - NIMMT - 2); o = mitte(handA, FACH, u); k = mische(1, .86, u); wer = "a"; }
    else if (f < HOLT) { o = FACH; k = .86; wer = "fach"; }
    else if (f < GIBT) { const u = weich(f, HOLT + 8, GIBT - HOLT - 12); o = mitte(FACH, handA, u); k = mische(.86, 1, u); wer = "a"; }
    else if (f < HAT) { o = mitte(handA, vorn2, weich(f, GIBT, 12)); wer = "p2"; }
    else { const u = weich(f, HAT, 16), brust = [p2.x + 15 * G, p2.y - 48 * G]; o = mitte(vorn2, brust, u); wer = "p2"; }
    const fass = (h, dx, dy, lage = "vorn") => ({ zu: [o[0] + dx * k, o[1] + dy * k], hand: "faust", lage });
    // Person 1: trägt vor der Brust, reicht hinüber, tritt zur Seite, geht, schaut sich um
    const l1 = weich(f, NIMMT + 2, 12); if (f < NIMMT + 14) p1 = { ...p1, arme: MENSCH.misch({ arme: [fass(0, -44, 34), fass(1, -44, 0)] }, { arme: [{ winkel: [-4, 16] }, { winkel: [-4, 16] }] }, l1).arme };
    p1 = { ...p1, mund: f > this.TRITT + 128 ? "froh" : "laecheln", augen: f > HAT + 8 ? "froh" : "punkt" };
    // Person 2: reckt den Hals, zeigt auf die Akte, nimmt sie mit beiden Händen
    const reck = weich(f, 78, 12) * (1 - weich(f, 132, 10)), zeigt = weich(f, ZEIGT, 10) * (1 - weich(f, HOLT + 8, 12)), greif = weich(f, GIBT - 10, 12);
    p2 = { ...p2, huefte: [(p2.huefte?.[0] || 0) + 2 * reck, (p2.huefte?.[1] || 0) - 2.5 * reck], seh: [.9, -.2 * reck - .5 * zeigt], mund: f > HAT ? "froh" : reck > .5 ? "klein" : zeigt > .3 ? "o" : "laecheln", brauen: reck > .4 || zeigt > .4 ? "hoch" : "keine", augen: f > HAT + 4 ? "froh" : "punkt" };
    if (zeigt > 0) p2 = { ...p2, arme: MENSCH.misch(p2, { ...p2, arme: [{ winkel: [112 + 5 * Math.sin(f * .5), 4], hand: "zeigen", lage: "vorn" }, p2.arme[1]] }, zeigt).arme };
    if (greif > 0) { const hin = f < GIBT ? vorn2 : o; p2 = { ...p2, arme: MENSCH.misch(p2, { ...p2, arme: [{ zu: [hin[0] - 30, hin[1] + 40], hand: "faust", lage: "vorn" }, { zu: [hin[0] - 40, hin[1] - 10], hand: "faust", lage: "vorn" }] }, greif).arme }; }
    // Schalter: nimmt an, räumt ein, holt wieder heraus
    const an1 = weich(f, REICHT + 2, 12) * (1 - weich(f, LEGT + 8, 12)), an2 = weich(f, HOLT - 6, 12) * (1 - weich(f, HAT - 2, 12)), an_ = Math.max(an1, an2), ziel = f < NIMMT ? handA : wer === "p2" ? handA : wer === "fach" ? FACH : o;
    a = { ...a, mund: zeigt > .3 ? "o" : "laecheln", brauen: zeigt > .3 ? "hoch" : "keine", seh: [.4, 0] };
    if (an_ > 0) { const li = Math.sin(a.blick * Math.PI / 180) < 0 ? 1 : 0; const z = { zu: [ziel[0] + 40 * k * (li ? 1 : -1), ziel[1] + 36], hand: "faust", lage: "vorn" }; const arme = [a.arme[0], a.arme[1]]; arme[1] = z; a = { ...a, arme: MENSCH.misch(a, { ...a, arme }, an_).arme }; }
    const bild = akte(o[0], o[1], w, k); setze(this.amt, (wer === "fach" ? bild : "") + mal(a));
    const dahinter = p1.y > p2.y, m1 = mal(p1), m2 = mal(p2);
    setze(this.leute, (dahinter ? m2 + m1 : m1 + m2));
    if (wer !== "fach") { if (wer === "a") this.amt.innerHTML = (this.amt.bild = bild + this.amt.bild); else this.leute.innerHTML = (this.leute.bild = bild + this.leute.bild); }
  }
};

/* ---- Anzug auf Schneiderpuppe oder Person: Jacke und Hose von vorn (Form aus 450) ---- */
function jacke(CX, Y, { extras = 1, dritter = 0, winkel = -58, s = 1 } = {}) {
  const X = d => CX + d, Z = y => Y + y; let g = "";
  const aermel = q => `<g transform="translate(${X(q * 150)} ${Z(36)}) rotate(${-q * 6}) scale(${q} 1)"><path d="M-36,-20Q30,-34 52,20L78,330H-14L-44,60Z" fill="${INK}"${linie(5)}/>${hell("M-8,290H66M-36,-4L-38,52", 3.5)}</g>`;
  g += aermel(-1) + aermel(1) + `<path d="M${X(-78)},${Z(0)}L${X(-172)},${Z(26)}Q${X(-170)},${Z(194)} ${X(-166)},${Z(438)}H${X(166)}Q${X(170)},${Z(194)} ${X(172)},${Z(26)}L${X(78)},${Z(0)}L${CX},${Z(174)}Z" fill="${INK}"${linie(5)}/>` + hell(`M${CX},${Z(206)}V${Z(434)}M${X(-166)},${Z(36)}Q${X(-162)},${Z(194)} ${X(-159)},${Z(430)}M${X(166)},${Z(36)}Q${X(162)},${Z(194)} ${X(159)},${Z(430)}M${X(-78)},${Z(4)}L${X(-114)},${Z(74)}L${X(-80)},${Z(91)}L${X(-96)},${Z(114)}L${CX},${Z(200)}L${X(96)},${Z(114)}L${X(80)},${Z(91)}L${X(114)},${Z(74)}L${X(78)},${Z(4)}`, 3.5);
  const tasche = (x, y, b = 74) => am(X(x), Z(y), rechteck(-b / 2, 0, b, b * .86, WEISS, 5) + vieleck([[-b / 2 - 5, -4], [b / 2 + 5, -4], [b / 2 + 5, 16], [0, 30], [-b / 2 - 5, 16]], WEISS, 5));
  if (extras) { g += tasche(-96, 334) + tasche(100, 334) + tasche(-110, 220, 58); for (let k = 0; k < 12; k++) g += kreis(X(k % 2 ? 34 : -34), Z(220 + Math.floor(k / 2) * 38), 13, WEISS, 3.5); }
  else g += kreis(X(14), Z(244), 10, WEISS, 3) + kreis(X(14), Z(314), 10, WEISS, 3);
  if (dritter) g += dritterAermel(X(62), Z(176), winkel);
  return s === 1 ? g : `<g transform="translate(${CX} ${Y}) scale(${s}) translate(${-CX} ${-Y})">${g}</g>`;
}
const dritterAermel = (x, y, w) => am(x, y, `<path d="M-44,0Q0,-34 44,0L58,300H-58Z" fill="${GRUEN}"${linie(5)}/>` + strich("M-56,256H56", 5) + kreis(-34, 278, 8, WEISS, 3.5) + kreis(-10, 278, 8, WEISS, 3.5), ` rotate(${r1(w)})`);

/* ---- 934 Der dritte Ärmel kommt ab (Mitte von 450) ----------------------------- */
const p47schere = {
  n: 230, TEXTE: { karte: ["DIE ÄLTERE", "PERSON"] }, CX: 850, Y: 262, M: .74, G: 4.3, B: 840, LIEST: 62, SCHNEIDET: 104, AB: 150,
  baue(svg) {
    svg.innerHTML = grund("p47s", `<g></g><g></g><g></g>`); [this.puppe, this.teil, this.leute] = svg.querySelectorAll("svg > g");
    const { CX, B, G } = this; this.A = person({ wer: "bueschel", g: G, x: 1560, y: B + 24, blick: 270, saat: 4, wege: [{ ab: 0, geh: CX + 322, takt: 11, schritt: 20 }, { ab: this.AB + 30, dreh: 315, n: 14 }] });
  },
  zeige(f) {
    const { TEXTE, CX, Y, M, G, B, LIEST, SCHNEIDET, AB } = this, ruck = 2 * feder(f, AB, .8, 8);
    // Puppe: Dreifuß, Stange, Büste ohne Kopf mit Knauf; die Karte hängt am Hals
    const gross = q => `<g transform="translate(${CX} ${B}) scale(${M}) translate(${-CX} ${-B})">${q}</g>`; let s = NATUR.platte(130, 1800, B, { tiefe: 80, dicke: 22 }) + gross(strich(`M${CX},700V${B - 40}M${CX},${B - 60}L${CX - 130},${B + 22}M${CX},${B - 60}L${CX + 130},${B + 22}M${CX},${B - 60}V${B + 44}`, 20));
    const knauf = `<path d="M${CX - 46},${Y + 40}V${Y - 44}H${CX + 46}V${Y + 40}Z" fill="${WEISS}"${linie(5)}/>` + rechteck(CX - 58, Y - 62, 116, 20, WEISS, 5) + rechteck(CX - 16, Y - 96, 32, 34, INK, 5);
    const karte = am(CX - 150, Y + 128, strich("M106,-108L4,-44", 3.5) + am(0, 0, rechteck(-134, -48, 268, 116, WEISS, 5) + TEXTE.karte.map((t, i) => wort(t, 0, 4 + i * 46, 42)).join(""), ` rotate(${r1(-4 + 3 * feder(f, LIEST + 6, .5, 14))})`));
    s += gross(`<g transform="rotate(${r1(ruck)} ${CX} ${B})">${`<path d="M${CX - 90},${Y + 10}Q${CX},${Y - 26} ${CX + 90},${Y + 10}L${CX},${Y + 200}Z" fill="url(#p47s)"${linie(5)}/>`}${knauf}${jacke(CX, Y)}${f < AB ? dritterAermel(CX + 62, Y + 176, -58 + 5 * Math.sin(f * .14) + (f > SCHNEIDET ? 4 * Math.sin(f * .9) : 0)) : ""}${karte}</g>`);
    setze(this.puppe, s);
    // Figur liest die Karte, geht zum Ärmel und schneidet
    let p = this.A(f); const naht = [CX + 84 * M, B - (B - Y - 160) * M], liest = weich(f, 46, 10) * (1 - weich(f, 78, 8)), hebt = weich(f, SCHNEIDET - 12, 14) * (1 - weich(f, AB + 8, 14)), fertig = weich(f, AB + 30, 14), auf = f >= SCHNEIDET && f < AB ? .5 + .5 * Math.sin((f - SCHNEIDET) * .55 + 1.57) : f < SCHNEIDET ? hebt : 0;
    const griff = [naht[0] + 152, naht[1] - 34], ruht = [p.x - 15 * G, p.y - 46 * G], h = mitte(ruht, griff, hebt);
    p = { ...p, seh: [.8, liest > .4 ? -.3 : 0], kopf: { ...(p.kopf || {}), neig: (p.kopf?.neig || 0) - 7 * liest }, mund: hebt > .5 ? "gepresst" : liest > .4 ? "klein" : "laecheln", brauen: hebt > .5 ? "tief" : liest > .4 ? "hoch" : "keine", lehne: (p.lehne || 0) + 5 * hebt, arme: [p.arme[0], { zu: h, hand: "faust", lage: "vorn" }] };
    if (fertig > 0) p = { ...p, mund: "froh", kopf: { neig: 5 * fertig } };
    const S = MENSCH.stelle(p), sh = S.haende[1], w = mische(238, 166, hebt), o = 4 + 17 * auf, blatt_ = q => `<g transform="rotate(${r1(q * o)} 64 0)"><path d="M46,${-q * 3}L64,${-q * 17}L184,${-q * 2}L64,${q * 7}Z" fill="${WEISS}"${linie(5)}/><path d="M60,${q * 2}L10,${q * 22}" stroke="${INK}" stroke-width="12"/><path d="M14,${q * 10}h-38v${q * 32}h38Z" fill="none" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/></g>`;
    const schere = am(sh[0] - 4, sh[1], blatt_(-1) + blatt_(1) + kreis(64, 0, 7, WEISS, 3.5), ` rotate(${r1(w)})`);
    setze(this.leute, mal(p, () => ({ ding: schere })));
    // der Ärmel fällt und bleibt neben dem Dreifuß liegen
    if (f >= AB) { const t = anteil(f, AB, 15), x = CX + 62 * M - 150 * t, y = mische(B - (B - Y - 176) * M, B + 8, t * t), wi = mische(-58, -90, weich(f, AB, 14)), q = f - AB - 15, hopp = q > 0 ? 16 * Math.abs(Math.sin(q * .42)) * Math.exp(-q / 5) : 0; setze(this.teil, am(x, y - hopp, dritterAermel(0, 0, wi), ` scale(${M})`) + staub(f, AB + 15, x + 110, B + 40, 120, 6, 26)); } else setze(this.teil, "");
  }
};

/* ---- 935 Der Anzug passt (Ende von 450) -----------------------------------------
   Zwei Ärmel, zwei Knöpfe. Das Sakko rutscht vom Bügel, fällt der Person über die erhobenen Arme und sitzt. */
const p47passt = {
  n: 226, CX: 860, G: 5, B: 840, FLIEGT: 62, FAELLT: 84, SITZT: 98, M: .47,
  baue(svg) {
    svg.innerHTML = grund("p47p", `<g></g><g></g><g></g>`); [this.staender, this.leute, this.vorn] = svg.querySelectorAll("svg > g");
    const { CX, B, G } = this; setze(this.staender, NATUR.platte(160, 1760, B, { tiefe: 80, dicke: 22 }) + strich(`M1180,${B - 10}V230H1560V${B - 10}M1130,${B - 10}h100M1510,${B - 10}h100`, 12));
    this.A = person({ wer: "dutt", g: G, x: 240, y: B + 20, blick: 90, saat: 4, wege: [{ ab: 0, geh: CX, takt: 9, schritt: 25 }, { ab: 48, dreh: 0, n: 14 }] });
  },
  zeige(f) {
    const { CX, G, B, FLIEGT, FAELLT, SITZT, M } = this, bx = 1370, by = 236; let p = this.A(f);
    const hoch = weich(f, FLIEGT, 14) * (1 - weich(f, SITZT - 1, 14)), zupft = weich(f, 116, 10) * (1 - weich(f, 140, 10)), froh = weich(f, 146, 14), sitzt = f >= SITZT, ruck = feder(f, SITZT, .8, 6);
    p = { ...p, huefte: [2 * Math.sin((f - 146) * .13) * froh, (p.huefte?.[1] || 0) + 2.4 * Math.max(ruck, 0)], augen: froh > .4 ? "froh" : hoch > .4 ? "gross" : "punkt", mund: froh > .4 ? "lachen" : hoch > .4 ? "o" : "laecheln", brauen: hoch > .4 ? "hoch" : "keine", seh: zupft > .3 ? [0, .8] : hoch > .3 && !sitzt ? [.3, -.8] : [0, 0], kopf: { ...(p.kopf || {}), neig: (p.kopf?.neig || 0) + 5 * Math.sin((f - 146) * .13) * froh } };
    if (f >= FLIEGT) { const ruhe = [{ winkel: [10, 6] }, { winkel: [10, 6] }], auf = [{ winkel: [158, 14], hand: "offen" }, { winkel: [158, 14], hand: "offen" }], breit = [{ winkel: [44, 6], hand: "offen" }, { winkel: [44, 6], hand: "offen" }]; let h = { arme: MENSCH.misch({ arme: ruhe }, { arme: auf }, hoch).arme }; const zeigt = Math.max(zupft, froh); if (f > SITZT + 13) h = MENSCH.misch({ arme: ruhe }, { arme: breit }, zeigt); p = { ...p, arme: h.arme }; }
    const S = MENSCH.stelle(p), hals = [(S.schulter[0][0] + S.schulter[1][0]) / 2, (S.schulter[0][1] + S.schulter[1][1]) / 2];
    // Bügel mit Sakko; es löst sich, steigt im Bogen über die Person und fällt
    const pend = 9 * feder(f, FLIEGT + 2, .33, 24) + 1.6 * Math.sin(f * .07) * (f < FLIEGT ? 1 : 0), buegel = am(bx, by, strich(`M0,-6q22,2 16,20q-4,12 -16,16v22M0,52L-84,92H84Z`, 8), ` rotate(${r1(pend)})`), u = weich(f, FLIEGT, FAELLT - FLIEGT), v = anteil(f, FAELLT, SITZT - FAELLT) ** 2, oben = [CX, 70];
    const o = f < FAELLT ? [mische(bx, oben[0], u), mische(by + 78, oben[1], u) - 60 * Math.sin(Math.PI * u)] : [CX, mische(oben[1], hals[1] - 6, v)];
    const sakko = sitzt ? "" : f < FLIEGT ? am(0, 0, jacke(bx, by + 78, { extras: 0, s: M }), ` rotate(${r1(pend)} ${bx} ${by})`) : am(0, 0, jacke(...o, { extras: 0, s: M }), ` rotate(${r1(-16 * Math.sin(Math.PI * u))} ${r1(o[0])} ${r1(o[1])})`);
    setze(this.leute, buegel + mal(p) + (sitzt ? this.angezogen(p, S, hals) : ""));
    setze(this.vorn, sakko + (f >= SITZT && f < SITZT + 14 ? [-1, 1].map(q => strich([0, 1, 2].map(i => { const r = 108 + 5 * (f - SITZT), a = (-24 + 24 * i) * Math.PI / 180; return `M${ecken([[CX + q * r * Math.cos(a), hals[1] + 90 + r * Math.sin(a)]])}l${r1(q * 26 * Math.cos(a))},${r1(26 * Math.sin(a))}`; }).join(""), 6)).join("") : ""));
  },
  /* Sakko am Körper: Rumpf mit Aufschlägen, die Ärmel folgen den Armen, die Hände schauen heraus */
  angezogen(p, S, [x, y]) {
    const G = this.G, u = a => a * G, unten = u(39); let s = "";
    const kopf = `<path d="M${r1(x - u(7.5))},${r1(y - u(6.4))}L${r1(x - u(15.8))},${r1(y - u(2.4))}Q${r1(x - u(18))},${r1(y + u(18))} ${r1(x - u(17.5))},${r1(y + unten)}H${r1(x + u(17.5))}Q${r1(x + u(18))},${r1(y + u(18))} ${r1(x + u(15.8))},${r1(y - u(2.4))}L${r1(x + u(7.5))},${r1(y - u(6.4))}L${r1(x)},${r1(y + u(17))}Z" fill="${INK}"${linie(5)}/>`;
    s += kopf + hell(`M${r1(x)},${r1(y + u(20))}V${r1(y + unten - 4)}` + [-1, 1].map(q => `M${r1(x + q * u(7.8))},${r1(y - u(5))}L${r1(x + q * u(10.5))},${r1(y + u(7))}L${r1(x + q * u(7.5))},${r1(y + u(8.6))}L${r1(x + q * u(9))},${r1(y + u(11))}L${r1(x)},${r1(y + u(20))}`).join(""), 3.5) + kreis(x + u(2.4), y + u(24), 7, WEISS, 2) + kreis(x + u(2.4), y + u(31), 7, WEISS, 2);
    for (const i of [0, 1]) { const a = S.schulter[i], e = S.ellbogen[i], h = S.haende[i], z = mitte(e, h, .62), d = `M${ecken([a])}L${ecken([e])}L${ecken([z])}`; s += `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${r1(u(9.6))}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(u(8.4))}" stroke-linejoin="round"/>`; }
    return s;
  }
};

return { p47abholung, p47schere, p47passt };
})();

Object.assign(EFFEKTE, fassungen);
Object.assign(EFFEKTE, { p47kette, p47zeigen, p47still, p47regal, p47stadt, p47preis, p47groschen, p47punkt, p47fund, p47leine, p47anzug });
}
