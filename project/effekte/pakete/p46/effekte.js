/* Spezialeffekte, Paket 46: Daten, KI, Geräte. Zehn Motive mit eigener Bühne. Aufbau: EFFEKTE.md, Bauweise.
   Figurenbilder aus quelle.py (kern/posen.py), Hund aus hund.py. */
"use strict";
{
const K = "p46";
/* ---- Hilfen (in den Paketen 7 bis 10 gleich) ---------------------------- */
/* Figurenbilder: SPUR[K][name][i] liegt gepackt vor (posen.py), hier wieder als SVG.
   g = 1 heißt etwa 270 Bildpunkte hoch, w ist die Strichstärke des Umrisses im Bild. */
const fertig = new Map();
function pfad(p) {
  let x = 0, y = 0, d = "";
  for (const [, c, r] of p.matchAll(/([A-Z])([^A-Z]*)/g)) {
    const v = (r.match(/-?\d+/g) || []).map(Number), n = c === "B" ? v.shift() : 0, q = [];
    for (let i = 0; i < v.length; i += 2) q.push([(x += v[i]) / 5, (y += v[i + 1]) / 5]);
    if (c === "B") for (let i = 0; i < n; i++) {
      const e = i < n - 1 ? [(q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2] : q[n];
      d += `Q${q[i][0]} ${q[i][1]} ${r1(e[0])} ${r1(e[1])}`;
    } else d += c + q.map(e => e.join(" ")).join(" ");
  }
  return d;
}
const KURZ = { 1: ' fill="none" stroke="#000000"', 2: ' stroke-linecap="round"', 3: ' stroke-linejoin="round"', 4: ' stroke-width="', 5: ' fill="#FFFFFF"', 6: ' fill="#000000"', 7: "<path p=" };
const platz = (name, i) => Math.min(Math.max(Math.floor(i || 0), 0), SPUR[K][name].length - 1);
function figur(name, i = 0, g = 1, w = 5) {
  const j = platz(name, i), s = name + "|" + j + "|" + g + "|" + w;
  if (!fertig.has(s)) fertig.set(s, SPUR[K][name][j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, q) => `stroke-width="${(q * w / 2.5 / g).toFixed(2)}"`));
  return fertig.get(s);
}
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g._bild !== svg) { g._bild = svg; g.innerHTML = svg; } }
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
/* Figur stellen: Fußpunkt x, y, Größe g, sp = −1 spiegelt */
function stelle(e, name, i, x, y, g = 1, sp = 1, w = 5, mehr = "") { setze(e, figur(name, i, g, w)); schiebe(e, x, y, `${mehr} scale(${sp * g} ${g})`); }
/* Ort einer Hand im Bild (n: 0 links, 1 rechts) für dieselben Angaben */
const hand = (name, i, n, x, y, g = 1, sp = 1) => { const m = MASS[K][name][platz(name, i)]; return [x + sp * g * m[2 * n], y + g * m[2 * n + 1]]; };
/* Weg eines Doppelschritts und das Bild des Gangs nach dem zurückgelegten Weg */
const SCHRITT = 117;
const schritt = (weit, g = 1) => (((weit / (SCHRITT * g)) % 1 + 1) % 1) * 12;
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
const rechteck = (x, y, b, h, fill = WEISS, w = 6, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 6, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const flaeche = (p, fill = WEISS, w = 6, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const RUND = ' stroke-linecap="round" stroke-linejoin="round"';
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
/* Zeichen ! und ? in der Schrift des Hauses */
const zeichen = (t, x, y, g, fill = INK) => `<text x="${r1(x)}" y="${r1(y)}" font-family="'Zilla Slab',serif" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}">${t}</text>`;
/* Sprechblase: Spitze bei (0, 0), Mitte bei (x, y), halbe Maße a und b */
const blase = (x, y, a, b, w = 6) => { const s = x < 0 ? -1 : 1; return `<path d="M0,0L${r1(x - s * a * 0.62)},${r1(y + b * 0.79)}A${a},${b} 0 1 ${s > 0 ? 1 : 0} ${r1(x - s * a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; };
/* Strahlen um einen Punkt zwischen den Winkeln a0 und a1 */
const strahlen = (x, y, r0, r2, a0, a1, n, w = 8) => { let d = ""; for (let i = 0; i < n; i++) { const a = mische(a0, a1, n > 1 ? i / (n - 1) : 0); d += `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + r2 * Math.cos(a))},${r1(y + r2 * Math.sin(a))}`; } return strich(d, w); };
/* vierzackiger Stern, das Zeichen für KI */
const stern = (x, y, r, fill = WEISS, w = 6) => { const p = []; for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.3 : r, a = i * Math.PI / 4 - Math.PI / 2; p.push([x + q * Math.cos(a), y + q * Math.sin(a)]); } return flaeche(p, fill, w); };
const papier = (id, boden) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>` + (boden ? strich(`M0,${boden}H${W}`, 5) : "");
/* federt nach einem Stoß bei Bild ab aus: 1, −…, 0 */
const feder = (f, ab, dauer = 6, tempo = 0.9) => f < ab ? 0 : Math.exp(-(f - ab) / dauer) * Math.cos((f - ab) * tempo);
/* wächst von 0 auf 1 und schießt kurz darüber hinaus */
const plopp = (f, ab, n = 9) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; };
/* isometrische Ebene als Matrix: x läuft entlang r (oder l), y nach unten */
const ebene = (art, r, l, z, s) => { const [x, y] = ipw(r, l, z, s), a = 24 * s, b = 12 * s; return `matrix(${art === "r" ? `1 .5 0 1 ${r1(x)} ${r1(y)}` : art === "l" ? `1 -.5 0 1 ${r1(x)} ${r1(y)}` : `${a / 100} ${b / 100} ${-a / 100} ${b / 100} ${r1(x)} ${r1(y)}`})`; };
/* ---- Hilfen dieses Pakets ------------------------------------------------ */
const R = `url(#${K}r)`;
/* Bühne: Papier, Bodenlinie, n Ebenen */
const buehne = (el, boden, n) => { el.innerHTML = papier(K + "r", boden) + "<g></g>".repeat(n); return [...el.children].slice(-n); };
/* Der Film nutzt die Bilder 0 bis ende. Danach schiebt sich im Portal das Anfangsbild herein, so schließt die Schleife ohne Sprung. */
const RUECK = 20;
function einmal(ende, e) {
  return {
    n: ende + 1 + RUECK,
    baue(svg, v, o) {
      svg.innerHTML = "<g></g><g></g>"; this.g = [...svg.children];
      this.e = this.g.map(g => { const x = Object.create(e); x.baue(g, v, o); return x; });
      this.e[1].zeige(0);
    },
    zeige(f) {
      const u = weg(f, ende, RUECK + 1); zeig(this.g[1], u > 0);
      this.e[0].zeige(Math.min(f, ende));
      schiebe(this.g[0], -W * u, 0); schiebe(this.g[1], W * (1 - u), 0);
    }
  };
}
/* Bildausschnitt: die ganze Bühne vergrößert, der Boden landet auf Höhe unten */
const nah = (el, g, x0, boden, unten = 900) => { el.setAttribute("transform", `translate(${r1(-x0 * g)} ${r1(unten - boden * g)}) scale(${g})`); };
/* Rechteck um (0, 0) im Bild an (x, y), gedreht */
const an = (x, y, w, svg, g = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})${g === 1 ? "" : ` scale(${Math.max(g, 0.001).toFixed(3)})`}">${svg}</g>`;
const kreis = (x, y, r, fill = WEISS, w = 6) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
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
  haus: `<path d="M-19,-6V24H19V-6L0,-24Z" fill="${WEISS}"/>` + strich("M-26,-2L0,-26L26,-2M-19,-6V24H19V-6M-6,24V6H6V24", 6),
  telefon: rechteck(-15, -27, 30, 54, WEISS, 6) + strich("M-6,18H6", 5),
  kuchen: rechteck(-26, 0, 52, 24, WEISS, 6) + strich("M-26,11l9,6l8,-6l9,6l9,-6l8,6l9,-6M0,0V-16", 5) + `<rect x="-4" y="-28" width="8" height="10"/>`,
  uhr: kreis(0, 0, 25) + strich("M0,-15V0L11,8", 5),
  herz: `<path d="M0,24L-24,-2Q-28,-22 -12,-22Q-3,-22 0,-10Q3,-22 12,-22Q28,-22 24,-2Z" fill="${INK}"/>`,
  brief: rechteck(-27, -19, 54, 38, WEISS, 6) + strich("M-27,-19L0,4L27,-19", 5),
  person: `<path d="M-24,26V20Q-24,4 0,4T24,20V26Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + kreis(0, -11, 14, WEISS, 5)
}[art]}</g>`;
/* Eine Hand noch einmal vor dem Ding, das sie hält: Ausschnitt der Figur um die Hand */
let handNr = 0;
const handVorn = (name, i, n, x, y, g, r = 40) => { const h = hand(name, i, n, x, y, g), id = K + "hv" + ++handNr; return `<clipPath id="${id}"><circle cx="${r1(h[0])}" cy="${r1(h[1])}" r="${r}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${r1(x)} ${r1(y)}) scale(${g})">${figur(name, i, g, 5)}</g></g>`; };

/* ---- 320 Blinder Passagier ---- */
const p46passagier = einmal(234, {
  baue(el) { [this.hint, this.wer, this.vorn, this.zettel, this.fig, this.fenster] = this.e = buehne(el, 920, 6); this.e.forEach(g => { const k = neu(g.parentNode, "", g); k.append(g); nah(k, 1.2, 340, 900, 920); }); },
  zeige(f) {
    // Der Karton: Vorderseite 660 × 330, oben vier Klappen
    const x0 = 880, x1 = 1540, y0 = 560, y1 = 900, T = 70, auf = weg(f, 34, 20), ruck = f >= 10 && f < 22 ? 5 * Math.sin(f * 2.1) : f >= 86 && f < 100 ? 7 * Math.sin(f * 2.1) : 0;
    const nach = s => `<g transform="translate(${r1(ruck)} 0)">${s}</g>`;
    // Klappen: links und rechts schwingen nach außen, vorn und hinten nach unten und oben
    const w = auf * 2.5, kl = 200, seite = s => { const x = s < 0 ? x0 : x1, dx = -s * kl * Math.cos(w), dy = -kl * Math.sin(w) * 0.55; return flaeche([[x, y0], [x + s * T * 0 + dx, y0 + dy], [x + dx + T * 0.9, y0 - T + dy], [x + T * 0.9, y0 - T]], WEISS, 7); };
    const innen = flaeche([[x0, y0], [x0 + T, y0 - T], [x1 + T, y0 - T], [x1, y0]], auf > 0.05 ? R : WEISS, 7);
    const rueck = flaeche([[x0 + T, y0 - T], [x1 + T, y0 - T], [x1 + T + 30 * auf, y0 - T - 120 * auf], [x0 + T + 30 * auf, y0 - T - 120 * auf]], WEISS, 7);
    setze(this.hint, nach((auf > 0.02 ? rueck : "") + flaeche([[x1, y0], [x1 + T, y0 - T], [x1 + T, y1 - T], [x1, y1]], R, 7) + innen + (auf > 0.02 ? seite(1) : "")));
    // Marke auf der Vorderseite: ein Programmfenster
    const marke = rechteck(1110, 640, 200, 150, WEISS, 7) + strich("M1110,676H1310", 6) + punkt(1130, 658, 6) + punkt(1150, 658, 6) + punkt(1170, 658, 6) + strich("M1138,708H1282M1138,734H1282M1138,760H1230", 7);
    const deckel = auf < 0.02 ? flaeche([[x0, y0], [x0 + T, y0 - T], [x1 + T, y0 - T], [x1, y0]], WEISS, 7) + strich(`M${x0 + 35},${y0 - 35}H${x1 + 35}`, 5) + flaeche([[1180, y0], [1180 + T, y0 - T], [1260 + T, y0 - T], [1260, y0]], WEISS, 5) : "";
    const lippe = auf > 0.02 ? flaeche([[x0, y0], [x1, y0], [x1 - 16 * auf, y0 + mische(-60, 86, auf)], [x0 - 26 * auf, y0 + mische(-60, 86, auf)]], WEISS, 7) : rechteck(1180, y0, 80, 44, WEISS, 5);
    setze(this.vorn, nach(rechteck(x0, y0, x1 - x0, y1 - y0, WEISS, 8) + marke + strich("M910,868v-58m-14,16l14,-16l14,16M950,868v-58m-14,16l14,-16l14,16", 6) + deckel + (auf > 0.02 ? seite(-1) : "") + lippe));
    // Der Mitreisende: taucht auf, sitzt am Rand und tippt; ab 170 winkt er kurz
    const hoch = plopp(f, 98, 12), my = y0 + 330 - 330 * hoch, tippt = f >= 114 && !(f >= 176 && f < 204), t = f * 1.15, winkt = weg(f, 174, 7) * (1 - weg(f, 200, 7));
    const blick = f < 112 ? 0 : f < 168 ? -0.4 + 0.9 * Math.sin(Math.floor(f / 16) * 2.2) : f < 206 ? -1 : 0.3, zu = f % 47 < 3;
    const kx = 1210, hy = my - 200 + (tippt ? 3 * Math.sin(t) : 0);
    let m = "";
    if (hoch > 0) {
      const ha = tippt ? [Math.max(0, Math.sin(t)) * 26, Math.max(0, -Math.sin(t)) * 26] : [0, 0], stab = weg(f, 108, 8);
      m += strich(`M${kx},${r1(hy - 70)}V${r1(hy - 70 - 50)}`, 7) + stern(kx, hy - 148, 46 * (0.55 + 0.45 * stab), f >= 112 ? GRUEN : WEISS, 6);
      m += rechteck(kx - 92, my - 128, 184, 170, WEISS, 7) + rechteck(kx - 24, my - 142, 48, 20, R, 6) + rechteck(kx - 104, hy - 72, 208, 138, WEISS, 8);
      m += [-46, 46].map(q => zu ? strich(`M${kx + q - 18},${r1(hy - 8)}h36`, 7) : rechteck(kx + q - 21, hy - 32, 42, 46, WEISS, 5) + `<rect x="${r1(kx + q - 9 + 10 * blick)}" y="${r1(hy - 16 + (tippt ? 8 : 0))}" width="18" height="20"/>`).join("") + strich(winkt > 0.5 ? `M${kx - 34},${r1(hy + 32)}q34,24 68,0` : `M${kx - 24},${r1(hy + 40)}h48`, 7, RUND);
      // Arme: links tippt er weiter oder winkt
      const L0 = [kx - 88, my - 96], Rt = [kx + 88, my - 96], hl = [mische(kx - 54, kx - 220, winkt) + winkt * 22 * Math.sin(f * 0.75), mische(my - 26 - ha[0], my - 262, winkt)], hr = [kx + 54, my - 26 - ha[1]];
      const el = [mische(kx - 140, kx - 176, winkt), mische(my - 40, my - 130, winkt)];
      m += glied([L0, el, hl], 20) + glied([Rt, [kx + 140, my - 40], hr], 20) + kreis(...hl, 19) + kreis(...hr, 19);
      // Rechner auf dem Kartonrand, von hinten
      m += flaeche([[kx - 84, my + 24], [kx - 74, my - 58], [kx + 74, my - 58], [kx + 84, my + 24]].map(p => [p[0], Math.min(p[1], y0 + 40)]), WEISS, 7) + rechteck(kx - 9, my - 26, 18, 18, INK, 0);
    }
    setze(this.wer, nach(m));
    // Zettel fliegen heraus und stapeln sich rechts
    let z = "", lagen = 0;
    for (let i = 0; i < 8; i++) {
      const ab = 122 + i * 13 + (i > 3 ? 26 : 0), q = anteil(f, ab, 20); if (q <= 0) continue;
      const ziel = [1730 + 14 * (zufall(i) - 0.5) * 2, 884 - i * 15];
      if (q >= 1) { z += an(ziel[0], ziel[1], (zufall(i + 5) - 0.5) * 5, rechteck(-84, -7, 168, 14, WEISS, 5)); lagen = i; continue; }
      const p = wurf([kx + 150, y0 - 90], ziel, 230, q), k = Math.cos(q * 5.4), hh = mische(100, 14, q) * (0.35 + 0.65 * Math.abs(k));
      z += an(p[0], p[1], 40 * Math.sin(q * 6), rechteck(-60 - 24 * q, -hh / 2, 120 + 48 * q, hh, WEISS, 5) + (hh > 44 ? strich(`M-38,${r1(-hh * 0.2)}H38M-38,${r1(hh * 0.12)}H20`, 5) : ""));
    }
    setze(this.zettel, z);
    // Die Figur packt aus, hält das Programm und bemerkt den Gast
    const plan = [[0, "p-beugt", 0, 0], [24, "p-beugt", 0, 0.5], [60, "p-hebt", 0, 0.45], [104, "p-staunt", 0, 0.8], [168, "p-ratlos", 0, 0.5]], [n, i] = ablauf(plan, f), g = 1.85;
    const fx = lauf([[0, 0, 640], [110, 9, 590]].map(q => [...q, 0]), f)[0];
    stelle(this.fig, n, i, fx, 904, g);
    const h = [0, 1].map(q => hand(n, i, q, fx, 904, g)), hm = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2], u = weg(f, 52, 18);
    // Programmfenster in der Hand
    const px = f < 60 ? mische(960, hm[0] + 60, weg(f, 54, 6)) : hm[0] + 60, py = f < 60 ? mische(660, hm[1] - 30, weg(f, 54, 6)) : hm[1] - 30;
    setze(this.fenster, f < 54 ? "" : an(px, py, mische(0, -6, u), rechteck(-90, -80, 180, 150, WEISS, 7) + strich("M-90,-46H90", 6) + punkt(-72, -63, 5) + punkt(-56, -63, 5) + strich("M-62,-18H62M-62,8H62M-62,34H10", 7)));
    zeig(this.fenster, f >= 54);
  }
});

/* ---- 323 Klappenschrank ---- */
const p46klappen = einmal(252, {
  baue(el) {
    [this.schrank, this.lampen, this.kabel, this.fig, this.hocker, this.glocke] = buehne(el, 930, 6);
    // Schrank: 11 × 4 Felder mit Klappe und Buchse, davor ein Pult
    const X = this.X = Array.from({ length: 11 }, (_, i) => 400 + i * 112), Y = this.Y = [246, 366, 486, 606];
    let s = rechteck(316, 150, 1288, 590, WEISS, 9) + rechteck(292, 122, 1336, 34, WEISS, 8) + rechteck(340, 740, 1240, 180, R, 8) + rechteck(290, 916, 1340, 20, WEISS, 8);
    for (const y of Y) for (const x of X) s += rechteck(x - 46, y - 58, 92, 110, WEISS, 5) + kreis(x, y + 26, 11, WEISS, 5) + punkt(x, y + 26, 4);
    s += flaeche([[270, 740], [1650, 740], [1690, 790], [230, 790]], WEISS, 8) + rechteck(230, 790, 1460, 22, WEISS, 7);
    for (let i = 0; i < 10; i++) s += rechteck(402 + i * 119, 750, 26, 14, INK, 0);
    setze(this.schrank, s);
    // Anrufe: [Bild, Hand, Stelle, Dauer]
    this.rufe = [[14, "r", 2, 22], [38, "l", 1, 18], [58, "r", 3, 15], [75, "l", 3, 13], [90, "r", 1, 12], [104, "l", 2, 11], [117, "r", 0, 10], [129, "l", 0, 10]];
    this.g = 1.72; this.fx = 960; this.sitz = 985;
    const frei = new Set();
    this.ziel = this.rufe.map(([, h, s]) => {
      const n = `k-${h}${s}`, p = hand(n, 5, h === "l" ? 0 : 1, this.fx, this.sitz, this.g); let best = null;
      X.forEach((x, i) => Y.forEach((y, j) => { const d = Math.hypot(x - p[0], y + 26 - p[1]) + (frei.has(i + "," + j) ? 1e4 : 0); if (!best || d < best[0]) best = [d, i, j]; }));
      frei.add(best[1] + "," + best[2]); return best.slice(1);
    });
  },
  zeige(f) {
    const { X, Y, rufe, ziel, g, fx, sitz } = this, geht = 170;
    // Welche Hand arbeitet gerade
    let n = "k-r0", i = 0; const zu = {};
    for (let k = 0; k < rufe.length; k++) {
      const [ab, h, s, d] = rufe[k], hin = ab + 5, da = ab + d - 4;
      if (f >= ab + 3 && f < ab + d + 2) { const vor = anteil(f, hin - 2, Math.min(6, d / 2)), weg_ = anteil(f, da, 6); if (vor > 0) { n = `k-${h}${s}`; i = 5 * vor * (1 - weg_); } }
    }
    let y = sitz, x = fx;
    if (f >= 142 && f < 156) { n = "k-auf"; i = (f - 142) / 2; y = mische(sitz, 962, weg(f, 144, 8)); }
    else if (f >= 156 && f < geht - 6) { n = "k-streckt"; i = f < 160 ? (f - 156) / 0.8 : 6 - (f - 160) / 0.7; y = 962; }
    else if (f >= geht - 6 && f < geht) { n = "k-dreht"; i = (f - geht + 6) / 2; y = 962; }
    else if (f >= geht) { const w = (f - geht) * SCHRITT * g / 24 * 1.32; n = "k-geht"; i = schritt(w, g); x = fx + w; y = 962; }
    stelle(this.fig, n, i, x, y, g);
    // Hocker: Sitz vor den Beinen, solange die Person sitzt
    const hk = flaeche([[fx - 92, 906], [fx + 92, 906], [fx + 104, 932], [fx - 104, 932]], WEISS, 7) + rechteck(fx - 104, 932, 208, 18, WEISS, 7);
    const fuss = strich(`M${fx - 78},950L${fx - 96},1040M${fx + 78},950L${fx + 96},1040M${fx - 88},1000H${fx + 88}`, 12);
    if (f >= 156) { if (this.hocker.nextSibling !== this.fig) this.fig.parentNode.insertBefore(this.hocker, this.fig); } else if (this.fig.nextSibling !== this.hocker) this.fig.parentNode.insertBefore(this.hocker, this.glocke);
    setze(this.hocker, fuss + hk);
    // Lampen: gefüllt mit Strahlen heißt, jemand ruft
    const an_ = {}; rufe.forEach(([ab, , , d], k) => { const [a, b] = ziel[k]; an_[a + "," + b] = f >= ab && f < ab + Math.min(d, 9) + 3 ? 1 : 0; });
    let l = "", strahl = "";
    X.forEach((x, i) => Y.forEach((y, j) => {
      const start = 186 + Math.hypot(x - 1160, (y - 420) * 1.4) / 26, voll = f >= start, a = an_[i + "," + j] || voll;
      const bebt = voll ? 2.5 * Math.sin(f * 1.9 + i * 2 + j) : 0;
      l += a ? punkt(x + bebt, y - 16, 21) : kreis(x, y - 16, 17, WEISS, 5);
      if (a) strahl += strahlen(x + bebt, y - 16, 28, 39 + 4 * Math.sin(f * 0.8 + i), -Math.PI, 0, 5, 5.5);
    }));
    setze(this.lampen, l + strahl);
    // Kabel: stecken, sobald die Hand da war
    let c = "";
    rufe.forEach(([ab, h, s, d], k) => {
      const [i2, j2] = ziel[k], b = [X[i2], Y[j2] + 26], von = [415 + (k * 3 % 10) * 119, 756], hin = ab + 9;
      if (f < ab + 4) return;
      let p = b; if (f < hin) { const nn = `k-${h}${s}`, q = hand(nn, 5 * anteil(f, ab + 3, 6), h === "l" ? 0 : 1, fx, sitz, g); p = [mische(q[0], b[0], anteil(f, hin - 3, 3)), mische(q[1], b[1], anteil(f, hin - 3, 3))]; }
      const nach = 26 * feder(f, hin, 5, 1.1);
      c += strich(seil(von, p, 46 + (f >= hin ? nach : 0)), 11, RUND) + strich(seil(von, p, 46 + (f >= hin ? nach : 0)), 4, RUND).replace(INK, WEISS) + rechteck(p[0] - 9, p[1] - 8, 18, 34, INK, 0);
    });
    setze(this.kabel, c);
    // Die große Glocke oben meldet: niemand mehr da
    const la = f >= 204, w = la ? 9 * Math.sin(f * 1.7) : 0;
    setze(this.glocke, an(960, 62, w, `<path d="M-52,44Q-46,34 -44,0Q-42,-40 0,-40Q42,-40 44,0Q46,34 52,44Z" fill="${la ? GRUEN : WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + punkt(0, 52, 10)) + (la ? strahlen(960, 62, 78, 104 + 5 * Math.sin(f), -0.5, 0.5, 3, 8) + strahlen(960, 62, 78, 104 + 5 * Math.sin(f), Math.PI - 0.5, Math.PI + 0.5, 3, 8) : ""));
  }
});

/* ---- 338 Zoll für Daten ---- */
/* Akte mit Beinen und Gesicht, Fuß bei (0, 0), 304 hoch. o: geh (Winkel des Schritts oder null), arme [links, rechts] in Grad, mund, blick */
function akte(o = {}) {
  const p = o.geh, bein = (x, q) => { const s = p == null ? 0 : Math.sin(q), h = p == null ? 0 : Math.max(Math.cos(q), 0); return strich(`M${x},-60L${r1(x + 12 * s + (p == null ? 0 : 6))},${r1(-30 - 6 * h)}L${r1(x + 26 * s)},${r1(-6 - 16 * h)}h22`, 13, RUND); };
  const arm = (s, w) => { const h = akte.hand(s, w); return strich(`M${s * 92},-190L${ecken([h[1]])}L${ecken([h[0]])}`, 12, RUND) + kreis(...h[0], 13); };
  const b = o.blick || 0, auge = q => o.gross ? kreis(q, -252, 15, WEISS, 5) + punkt(q + 6 * b, -252, 6.5) : punkt(q + 6 * b, -252, 7);
  const [al, ar] = o.arme || [12, 12], mund = { froh: "M-14,-222q14,14 28,0", still: "M-10,-216h20", weh: "M-14,-212q7,-9 14,0t14,0" }[o.mund || "still"];
  return bein(-34, (p || 0) + Math.PI) + bein(30, p || 0) + arm(-1, al) + flaeche([[-96, -52], [-96, -304], [-40, -304], [-22, -282], [96, -282], [96, -52]], WEISS, 8) + strich("M-96,-282H-22", 5) + (o.zu ? strich("M-38,-252h22M16,-252h22", 6) : auge(-27) + auge(27)) + strich(mund, 6, RUND) + strich("M-60,-168H60M-60,-140H60M-60,-112H20", 6) + arm(1, ar);
}
akte.hand = (s, w) => { const a = w * Math.PI / 180, x = s * 92, e = [x + s * 44 * Math.sin(a * 0.75 + 0.25), -190 + 44 * Math.cos(a * 0.75 + 0.25)]; return [[e[0] + s * 46 * Math.sin(a * 1.12), e[1] + 46 * Math.cos(a * 1.12)], e]; };
const p46zoll = einmal(250, {
  baue(el) { [this.wand, this.amt, this.tisch, this.kiste, this.koffer, this.akten, this.schranke] = buehne(el, 905, 7); },
  zeige(f) {
    // Koffer: Deckel öffnet nach hinten, u = 0 … 1; Mitte unten bei (0, 0)
    const koffer = (u, stempel) => { const h = 150 * Math.cos(u * 1.9); return (u > 0.02 ? "" : strich("M-34,-150v-24h68v24", 10, ' stroke-linejoin="round"')) + flaeche([[-140, -100], [140, -100], [140 + 14 * u, -100 - mische(50, 168, u)], [-140 - 14 * u, -100 - mische(50, 168, u)]], u > 0.5 ? R : WEISS, 7); };
    const front = st => rechteck(-140, -100, 280, 100, WEISS, 7) + [-88, 88].map(x => rechteck(x - 13, -108, 26, 30, INK, 0)).join("") + (st > 0 ? an(0, -46, -8, rechteck(-52, -32, 104, 64, WEISS, 6) + `<path d="M-26,0l16,17l34,-34" fill="none" stroke="${GRUEN}" stroke-width="20"/>` + strich("M-26,0l16,17l34,-34", 5), mische(1.5, 1, st)) : "");
    const T = 640;                                                    // Höhe der Tischplatte
    // Wand mit Fahnenmast-Ersatz: zwei Fenster und die Ablage „zurück“
    setze(this.wand, rechteck(1470, 150, 340, 140, WEISS, 7) + strich("M1540,220H1740M1740,220l-44,-36M1740,220l-44,36", 16) + strich("M1540,150V-10M1740,150V-10", 6));
    // Beamter hinter dem Tisch
    // Er rückt hinter dem Tisch mit, damit jedes Ding vom Koffer bis zur Kiste in der Hand bleibt
    const AB = [96, 117, 138], ZX = [788, 850, 914], KX = [1374, 1420, 1466], REICH = hand("z-nimmt", 5, 0, 0, 0, 1.75), ax_ = lauf([[0, 0, 1190, 0], ...AB.flatMap((a, k) => [[a - 7, 7, ZX[k] + 20 - REICH[0], 0], [a + 1, 13, KX[k] + REICH[0], 0]]), [154, 10, 1190, 0]], f)[0];
    const plan = [[0, "z-steht", 0, 0], [30, "z-fragt", 0, 0.7], [62, "z-steht", 0, 0], ...AB.flatMap(a => [[a - 5, "z-nimmt", 0, 1], [a + 2, "z-holt", 0, 1], [a + 7, "z-legt", 0, 0.8], [a + 15, "z-steht", 2, 0]]), [156, "z-steht", 0, 0], [162, "z-stempelt", 0, 0.8], [174, "z-stempelt", 4, -0.8], [180, "z-winkt", 0, 0.6], [226, "z-steht", 1, 0]], [n, i] = ablauf(plan, f);
    stelle(this.amt, n, i, ax_, 860, 1.75);
    const blasen = f >= 32 && f < 62 ? an(1090, 400, 0, blase(-190, -120, 118, 92) + zeichen("?", -190, -72, 150), plopp(f, 32, 8)) : "";
    // Tisch: Platte, Front, rechts die Kiste für alles, was nicht gebraucht wird
    setze(this.tisch, flaeche([[740, T - 34], [1560, T - 34], [1600, T], [700, T]], WEISS, 8) + rechteck(700, T, 900, 26, WEISS, 7) + rechteck(730, T + 26, 840, 905 - T - 26, R, 8) + rechteck(1010, T + 80, 260, 120, WEISS, 6) + rechteck(1090, 742, 100, 62, WEISS, 7) + strich("M1120,742v-18h40v18M1090,766h100", 6) + blasen);
    // Koffer und Inhalt
    const auf = weg(f, 14, 14) * (1 - weg(f, 150, 10)), kx = 880, lagen = [["haus", -92, 98], ["herz", -30, 112 + 4], ["kuchen", 34, 132], ["brief", 96, 0]];
    const ks = f >= 164 ? anteil(f, 168, 4) : 0, traegt = f >= 186;
    let innen = "", trag = "";
    lagen.forEach(([art, dx, ab], k) => {
      ab = [...AB, 0][k]; const hoch = plopp(f, 20 + k * 3, 10); if (hoch <= 0 || f >= 160) return;
      let p = [kx + dx, T - 136 - 26 * hoch - (k % 2) * 46 + 60 * weg(f, 150, 8)], dreh = 0, griff = "";
      if (ab && f >= ab) { const t = f - ab; if (t >= 15) return;
        const rechts = t >= 7, hl = hand(n, i, 0, ax_, 860, 1.75), hr = hand(n, i, 1, ax_, 860, 1.75), w = weg(t, 5, 4), h = [mische(hl[0], hr[0], w), mische(hl[1], hr[1], w)], u = weg(t, 0, 5), v = fall(t, 12, 3), hal = [h[0], h[1] - 38];
        p = [mische(mische(p[0], hal[0], u), 1420 + (k - 1) * 58, v), mische(mische(p[1], hal[1], u), T - 88, v)]; dreh = [-12, 6, 14][k] * v; if (t < 13) griff = handVorn(n, i, rechts ? 1 : 0, ax_, 860, 1.75, 34); }
      const teil = an(p[0], p[1], dreh, sinnbild(art, 0, 0, ab && f >= ab ? mische(1.8, 1.4, weg(f, ab + 6, 8)) : 1.8)) + griff; if (ab && f >= ab) trag += teil; else innen += teil;
    });
    const ruhe = [0, 1, 2].map(k => f >= AB[k] + 15 ? an(1420 + (k - 1) * 58, T - 88, [-12, 6, 14][k], sinnbild(["haus", "herz", "kuchen"][k], 0, 0, 1.4)) : "").join("");
    setze(this.kiste, ruhe + rechteck(1320, T - 70, 200, 70, WEISS, 7) + strich(`M1450,${T - 34}h-62m22,-20l-22,20l22,20`, 8));
    // Die Akte: am Tisch, fragt sich, nimmt den Koffer und geht unter der Schranke durch
    const g = 1.42, w = Math.max(0, f - 190), ax = 480 + (w > 0 ? 1500 * anteil(f, 190, 58) : 0), geh = w > 0 ? w * 0.52 : null;
    const antwort = f >= 62 && f < 92, arm = f < 14 ? 60 : f < 30 ? 80 : antwort ? 70 : f < 150 ? 22 : f < 176 ? 22 : 34;
    const mund = f >= 180 ? "froh" : f >= 98 && f < 160 ? "weh" : "still";
    // Übergabe des Koffers: vom Tisch an die Hand
    const uh = weg(f, 178, 12), hd = akte.hand(1, 34)[0], hk = [ax + g * hd[0] + 20, 905 + g * hd[1]], kp = [mische(kx, hk[0], uh), mische(T - 8, hk[1] + 172, uh) + (geh ? 5 * Math.sin(geh * 2) : 0)];
    setze(this.koffer, an(kp[0], kp[1], 0, koffer(auf, 0), 1) + innen + an(kp[0], kp[1], 0, front(ks), 1) + trag);
    // Die nächste steht schon an, mit einem viel zu vollen Koffer
    const nx = mische(-260, 250, weg(f, 202, 34)), ng = f > 202 && f < 230 ? f * 0.52 : null;
    setze(this.akten, an(ax, 905 + (geh ? -6 * Math.abs(Math.cos(geh)) : 0), 0, akte({ geh, arme: [18, arm], mund, blick: f < 176 ? 1 : 0.8, gross: f >= 32 && f < 62, zu: f % 61 < 3 }), g)
      + (antwort ? an(600, 470, 0, blase(130, -170, 108, 84) + sinnbild("brief", 130, -170, 1.9), plopp(f, 64, 8)) : "")
      + (f > 200 ? an(nx, 905, 0, akte({ geh: ng, arme: [18, 30], blick: 1, mund: "froh" }), g) + an(nx + 178, 905 - 60, f > 232 ? 0 : 3 * Math.sin(f), strich("M-30,-262v-26h60v26", 10) + ["haus", "uhr", "kuchen"].map((q, k) => an([-104, 92, 84][k], [-216, -230, -130][k], [-30, 24, 40][k], sinnbild(q, 0, 0, 1.3))).join("") + `<path d="M-100,0Q-128,-130 -100,-262H100Q128,-130 100,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + strich("M-116,-138H116", 7) + strich("M-60,-262V0M60,-262V0", 6)) : ""));
    // Schranke rechts
    const s = weg(f, 184, 14), balken = `<g transform="translate(1850 560) rotate(${r1(78 * s + 2 * feder(f, 198, 5, 1))})">` + rechteck(-250, -17, 290, 34, WEISS, 7) + [0, 1, 2].map(k => `<rect x="${-226 + k * 88}" y="-17" width="44" height="34"/>`).join("") + "</g>";
    setze(this.schranke, rechteck(1822, 520, 56, 385, WEISS, 8) + balken + kreis(1850, 560, 15, WEISS, 6));
  }
});

/* ---- 350 Sandförmchen ---- */
const p46sand = einmal(250, {
  baue(el) { [this.band, this.sterne, this.masch, this.karte, this.fig] = buehne(el, 905, 5); },
  zeige(f) {
    // zwei Aufträge: Karte lesen, Formen drehen, pressen, ausliefern
    const auftrag = [34, 134], k = f >= auftrag[1] ? 1 : 0, t = f - auftrag[k], druck = t >= 30 && t < 62 ? (t < 38 ? anteil(t, 30, 8) ** 2 : t < 48 ? 1 : 1 - weg(t, 48, 14)) : 0, liest = t >= 0 && t < 24;
    const ruettelt = t >= 38 && t < 50 ? 5 * Math.sin(t * 2.4) * (1 - (t - 38) / 12) : t >= 8 && t < 30 ? 2 * Math.sin(t * 1.8) : 0, mx = ruettelt;
    // Fließband nach rechts
    const lauf_ = 390 * (weg(f, auftrag[0] + 56, 30) + weg(f, auftrag[1] + 56, 30));
    let b = rechteck(1000, 742, 1000, 36, WEISS, 8);
    for (let i = 0; i < 12; i++) { const x = 1040 + i * 90; b += kreis(x, 760, 14, WEISS, 5) + strich(`M${x},760L${r1(x + 12 * Math.cos(lauf_ / 14))},${r1(760 + 12 * Math.sin(lauf_ / 14))}`, 5); }
    setze(this.band, b + strich("M1330,778V905M1700,778V905", 14));
    // Sandkuchen: fünf Zacken, oben Raster, unten Kante
    const zack = (r, q = 0.45) => Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, s = i % 2 ? r * q : r; return [s * Math.cos(a), s * Math.sin(a) * 0.42]; });
    const kuchen = (x, y, g = 1) => { const p = zack(118).map(q => [q[0], q[1] - 62]), u = [p[3], p[4], p[5], p[6], p[7]], s = (a, c) => flaeche([a, c, [c[0], c[1] + 58], [a[0], a[1] + 58]], WEISS, 6); let r = ""; for (const [i, j] of [[2, 3], [7, 8], [3, 4], [6, 7], [4, 5], [5, 6]]) r += s(p[i], p[j]); return an(x, y, 0, r + flaeche(p, R, 6), g); };
    let st = kuchen(1700, 742 - 0) ;                                   // einer liegt schon da, vom Auftrag davor
    const start = 920; st = "";
    const alle = [[-1, 1310], [0, start], [1, start]];
    for (const [i, x0] of alle) { const da = i < 0 || f >= auftrag[i] + 40; if (!da) continue; const w = i < 0 ? lauf_ : i === 0 ? lauf_ : 390 * weg(f, auftrag[1] + 56, 30); st += kuchen(x0 + w, 728); }
    // Im Regal: alles, was die Maschine bisher geliefert hat
    st = rechteck(1290, 452, 560, 22, WEISS, 7) + strich("M1340,474v44M1800,474v44", 10) + [1390, 1570, 1750].map(x => kuchen(x, 454, 0.72)).join("") + st;
    setze(this.sterne, st);
    // Maschine
    let m = rechteck(730 + mx, 640, 30, 265, WEISS, 8) + rechteck(1080 + mx, 778, 30, 127, WEISS, 8);
    m = flaeche([[790 + mx, 100], [1050 + mx, 100], [1000 + mx, 190], [840 + mx, 190]], R, 8) + `<path d="M${r1(790 + mx)},100Q${r1(920 + mx)},40 ${r1(1050 + mx)},100Z" fill="${WEISS}" stroke="${INK}" stroke-width="8"/>` + [0, 1, 2, 3, 4, 5].map(i => punkt(850 + mx + i * 28, 82 + (i % 2) * 8, 4)).join("");
    m += rechteck(690 + mx, 190, 460, 330, WEISS, 9) + strich(`M${r1(690 + mx)},410H${r1(1150 + mx)}`, 6);
    // Fenster mit den Formen: Sie drehen sich, und jede ist ein Stern
    const dreht = 4 * weg(t, 10, 22) + (k ? 4 : 0) * 1;
    m += rechteck(716 + mx, 214, 408, 170, PAPIER, 6) + `<g transform="translate(${r1(920 + mx)} 299)">` + [0, 1, 2, 3].map(i => { const u = ((i + dreht) % 4 + 4) % 4 - 1.5, q = u > 1.5 ? u - 4 : u, x = q * 100; const a = q * 0.62, z = Math.cos(a); return z < 0.12 ? "" : flaeche(zack(50).map(p => [p[0] * z + 165 * Math.sin(a) * 1.05, p[1] / 0.42]), WEISS, 7); }).join("") + "</g>" + rechteck(700 + mx, 208, 18, 182, WEISS, 5) + rechteck(1122 + mx, 208, 18, 182, WEISS, 5);
    // Anzeige: erst der Kreis, dann ein stolzer Haken
    const fertig_ = t >= 66 && t < 96 + (k ? 60 : 0), zeigtKreis = f >= auftrag[0] + 6 && !fertig_ && t < 66 && t >= 6;
    m += rechteck(716 + mx, 428, 150, 74, WEISS, 6) + (zeigtKreis ? kreis(791 + mx, 465, 24, WEISS, 7) : "") + (fertig_ ? an(791 + mx, 465, 0, `<path d="M-30,0l20,21l42,-42" fill="none" stroke="${INK}" stroke-width="26"/><path d="M-26,4l16,13l38,-38" fill="none" stroke="${GRUEN}" stroke-width="14"/>`, plopp(t, 66, 8)) : "") + [0, 1, 2].map(i => kreis(910 + mx + i * 52, 465, 15, liest && Math.floor(t / 4) % 3 === i ? INK : WEISS, 6)).join("") + rechteck(1062 + mx, 440, 62, 50, WEISS, 6) + strich(`M${r1(1093 + mx)},465L${r1(1093 + mx + 20 * Math.cos(f * 0.2 + druck * 3))},${r1(465 - 20 * Math.abs(Math.sin(f * 0.2 + druck * 3)))}`, 6);
    // Kolben mit Form
    const ky = 520 + 118 * druck; m += rechteck(886 + mx, 516, 68, ky - 500, R, 7) + rechteck(790 + mx, ky + 14, 260, 40, WEISS, 8) + [0, 1, 2, 3].map(i => strich(`M${r1(812 + mx + i * 72)},${r1(ky + 54)}v14`, 10)).join("");
    const beine = rechteck(696, 520, 36, 385, WEISS, 8) + rechteck(1110, 778, 36, 127, WEISS, 8) + rechteck(1110, 520, 36, 100, WEISS, 8) + rechteck(696, 742, 380, 36, WEISS, 8) + (druck > 0.9 && t < 50 ? strahlen(920, 720, 160, 200, -0.35, 0.05, 3, 7) + strahlen(920, 720, 160, 200, Math.PI - 0.05, Math.PI + 0.35, 3, 7) : "");
    // Auge, das die Karte liest
    m += rechteck(610 + mx, 440, 80, 60, WEISS, 8) + kreis(606 + mx, 470, 30, WEISS, 7) + punkt(598 + mx, 470 + (liest ? 7 * Math.sin(t * 0.9) : 0), 12);
    if (liest && t > 1) m += strich(`M574,455L500,330M574,486L500,490`, 4, ' stroke-dasharray="12 9"');
    setze(this.masch, beine + m);
    if (this.masch.nextSibling !== this.sterne) this.masch.parentNode.insertBefore(this.sterne, this.masch.nextSibling);
    // Figur mit der Karte
    const plan = [[0, "s-zeigt", 0, 0], [18, "s-zeigt", 0, 0.5], [62, "s-wartet", 0, 0.5], [92, "s-stutzt", 0, 0.5], [118, "s-nochmal", 0, 0.7], [162, "s-nochmal", 4, -0.5], [172, "s-stutzt", 0, 0.25], [206, "s-kratzt", 0, 0.5]], [n, i] = ablauf(plan, f), g = 1.8, fx = 262, fy = 905;
    stelle(this.fig, n, i, fx, fy, g); const a = hand(n, i, 0, fx, fy, g), c = hand(n, i, 1, fx, fy, g), h = n === "s-kratzt" ? c : [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    setze(this.karte, an(h[0] + (n === "s-kratzt" ? 10 : 34), h[1] - 104, n === "s-kratzt" ? 10 : 0, rechteck(-80, -84, 160, 168, WEISS, 8) + kreis(0, 0, 50, WEISS, 13)));
  }
});

/* ---- 351 Stöckchen holen ---- */
const p46stoeckchen = einmal(240, {
  baue(el) { [this.wiese, this.fig, this.krone, this.hund, this.baum, this.stock, this.halme] = buehne(el, 890, 7); },
  zeige(f) {
    // Landschaft: Hügel, zwei Bäume in der Ferne, Halme
    let h = strich("M0,780Q420,640 900,770T1920,700", 5) + [[1330, 742, 0.8], [1520, 716, 1], [1660, 712, 0.7]].map(([x, y, g]) => an(x, y, 0, strich("M0,0V-70", 10) + `<path d="M-40,-60Q-70,-90 -40,-120Q-30,-170 10,-150Q60,-150 50,-105Q70,-70 30,-58Q0,-44 -40,-60Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`, g)).join("");
    setze(this.wiese, h);
    setze(this.halme, [[120, 950], [330, 985], [760, 960], [1180, 990], [1500, 955], [1780, 985]].map(([x, y]) => strich(`M${x},${y}q-4,-20 -14,-30M${x + 10},${y}q0,-24 4,-38M${x + 20},${y}q4,-18 16,-26`, 5, RUND)).join(""));
    const g = 2.1, fx = 380, fy = 896;
    const bebt = f >= 70 && f < 184 ? 3 * Math.sin(f * 2.2) * anteil(f, 70, 40) * (1 - anteil(f, 170, 14)) : 0;
    const plan = [[0, "h-holt", 0, 0], [16, "h-holt", 0, 0.6], [30, "h-wirft", 0, 0.9], [40, "h-wartet", 0, 0.5], [82, "h-merkt", 0, 0.6], [116, "h-duckt", 0, 0.6], [176, "h-steht", 0, 0], [192, "h-steht", 1, 0], [195, "h-steht", 0, 0], [216, "h-steht", 1, 0], [219, "h-steht", 0, 0]], [n, i] = ablauf(plan, f);
    stelle(this.fig, n, i, fx, fy + (f >= 82 && f < 170 ? bebt : 0), g);
    const hd = hand(n, i, 1, fx, fy, g), frage = f < 14 ? 1 : 0;
    // Das Stöckchen: klein und grün, fliegt nach rechts aus dem Bild
    const stock = (x, y, w) => an(x, y, w, `<path d="M-52,0H52M14,-2L34,-24" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="M-52,0H52M14,-2L34,-24" fill="none" stroke="${GRUEN}" stroke-width="12" stroke-linecap="round"/>`);
    let st = "";
    const blase_ = frage || f < 24 ? an(fx + 84, 400, 0, blase(150, -130, 100, 80) + zeichen("?", 150, -88, 120), f < 14 ? 1 : 1 - anteil(f, 14, 8)) : "";
    if (f < 32) st = stock(hd[0] + 4, hd[1] - 6, mische(-50, -80, anteil(f, 16, 12)));
    else if (f < 58) { const t = anteil(f, 32, 26), p = wurf([hd[0], hd[1]], [2050, 700], 300, t); st = stock(p[0], p[1], t * 900); }
    // Der Hund rennt hinterher und kommt mit einem Baum zurück
    const hg = 5.7, hy = 896, DA = 166, TRAB = 46.7 * hg, GALOPP = 116.7 * hg;     // Weg eines Durchlaufs je Gang (hund_schritt in modelle_probe.py)
    const wedelt = 2 + 2 * Math.sin(f * 0.9), blinzelt = tierblinzeln(f, 58, 9) > 0.5;
    let hx = 900, sp = 1, hn = f < 16 ? (blinzelt ? "hund-zu" : "hund-offen") : "hund-froh", hi = wedelt;
    if (f >= 36 && f < 72) { const w = 1320 * (anteil(f, 36, 34) ** 1.4); hx = 900 + w; hn = "hund-rennt"; hi = (w / GALOPP % 1) * 24; }
    // Zurück im Trab: Die Phase folgt dem Weg, darum rutschen die Pfoten nicht
    const kommt = f >= 98, rest = 1780 * (1 - anteil(f, 98, DA - 98)) ** 1.35, phase = ((0.22 - rest / TRAB) % 1 + 1) % 1;
    if (kommt) { sp = -1; hx = 1270 + rest; if (f < DA) { hn = blinzelt ? "hund-traegt-zu" : "hund-traegt-offen"; hi = phase * 24; } else { hn = f < 170 ? "hund-haelt" : f < 184 ? "hund-staunt" : f % 58 > 53 ? "hund-zu" : "hund-froh"; hi = f < 184 ? 2 : 2 + 2 * Math.sin(f * 1.1); } }
    const wipp = kommt && f < DA ? -1.6 * hg * (0.5 - 0.5 * Math.cos(4 * Math.PI * (phase - 0.14))) : 0;
    zeig(this.hund, f < 72 || kommt); stelle(this.hund, hn, hi, hx, hy, hg, sp, 6.5);
    // Der Baum: Krone voran, Stamm im Maul, Wurzeln hinten. (0, 0) liegt am Maul
    const faellt = fall(f, 170, 9), auf = f >= 179 ? 9 * feder(f, 179, 5, 0.9) * Math.exp(-(f - 179) / 10) : 0;
    const maul = [hx - 40 * hg, hy - 41 * hg], by = f < 170 ? maul[1] + wipp : mische(maul[1], 768, faellt) - Math.abs(auf), bw = f < 170 ? -1.5 + 1.4 * Math.sin(phase * 4 * Math.PI + 0.6) : mische(-1, 0, faellt);
    const laub = [[-1010, 10], [-960, -150], [-830, -250], [-690, -250], [-560, -190], [-450, -90], [-440, 40], [-540, 130], [-690, 150], [-840, 160], [-960, 110]];
    let kr = "M" + ecken([laub[0]]); laub.forEach((p, k) => { const q = laub[(k + 1) % laub.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], c = [-720, -40], u = 1.42 + 0.03 * Math.sin(f * 0.8 + k); kr += `Q${r1(c[0] + (m[0] - c[0]) * u)},${r1(c[1] + (m[1] - c[1]) * u)} ${ecken([q])}`; });
    const blatt_ = (x, y, w) => an(x, y, w, `<path d="M0,0Q14,-22 40,-14Q26,10 0,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`);
    const stamm = `<path d="M-276,-20Q-300,-62 -318,-84Q-344,-86 -362,-104Q-334,-108 -314,-100Q-312,-120 -298,-136Q-290,-112 -296,-92Q-272,-62 -238,-22Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M-640,-26L330,-40Q420,-60 520,-130Q470,-40 560,-70Q500,-10 600,0Q500,16 560,70Q470,44 500,120Q410,50 330,36L-640,26Z" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + strich("M-380,-8H-250M-200,10H-60M60,-14H190M120,12H260M330,-6q50,-4 90,-28M350,14q60,2 90,30", 5, RUND);
    const krone = `<path d="${kr}Z" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + [[-900, -120, 0], [-820, 60, 40], [-960, 0, -30], [-560, -120, 20], [-700, 90, 60], [-790, -190, -20], [-520, 70, 10], [-880, 120, 15]].map(q => blatt_(...q)).join("");
    // Liegt der Baum, schaut die Figur durch die Zweige: Krone mit einem Loch vor dem Gesicht
    const steckt = f >= 179, T = `translate(${r1(maul[0])} ${r1(by)}) rotate(${r1(bw)})`;
    if (!kommt) { setze(this.krone, ""); setze(this.baum, ""); }
    else { setze(this.krone, `<g transform="${T}">${stamm}${krone}</g>`); setze(this.baum, `<g transform="${T}">${strich("M-20,-32Q0,-44 24,-30", 0)}</g>`); }
    // Reihenfolge: Die Krone zieht vor die Figur, der Kopf schaut oben heraus
    if (this.krone.previousSibling !== this.fig) this.fig.parentNode.insertBefore(this.krone, this.fig.nextSibling);
    // Beim Ausholen liegt das Stöckchen hinter der Figur: Der Kopf verdeckt es
    if (f >= 19 && f < 32) { if (this.stock.nextSibling !== this.fig) this.fig.parentNode.insertBefore(this.stock, this.fig); } else if (this.stock.nextSibling !== this.halme) this.fig.parentNode.insertBefore(this.stock, this.halme);
    // Das Stöckchen hängt mitten im Baum
    if (kommt) { const a = bw * Math.PI / 180, q = [-250, 58]; st = f < 176 ? "" : stock(maul[0] + q[0] + 120, 934 - 300 * (1 - fall(f, 176, 13)) * (f < 189 ? 1 : 0) - stoss(f, 189, 22), mische(200, 4, anteil(f, 176, 14))); }
    // fallende Blätter
    let bl = ""; if (f >= 176) for (let k = 0; k < 9; k++) { const t = anteil(f, 176 + k * 3, 34), x = 260 + zufall(k) * 700, y0 = 420 + zufall(k + 9) * 160; if (t > 0) bl += blatt_(x + 40 * Math.sin(t * 7 + k), mische(y0, 880 + zufall(k + 4) * 60, t), 200 * t + k * 40); }
    setze(this.stock, st + bl + blase_ + (f >= 179 && f < 192 ? strich("M820,900l-40,-24M860,880l-10,-40M1560,900l40,-24", 7) : ""));
  }
});

/* ---- 380 Dolmetschende Maschine ---- */
const p46dolmetscher = einmal(256, {
  baue(el) { [this.links, this.streifen, this.rechts, this.masch, this.rolle, this.karte, this.vorn] = buehne(el, 905, 7); },
  zeige(f) {
    const g = 1.75, lx = 240, rx = 1500, fy = 905, spricht = f < 92, nickt = f >= 146;
    // links: redet lange, wartet, nickt einmal
    const pl = f < 92 ? ["d-redet", Math.floor(f / 7) % 4] : ablauf([[92, "d-fertig", 0, 0.6], [146, "d-nickt", 0, 0.9], [156, "d-nickt", 5, -0.7], [176, "d-schaut", 0, 0.5]], f);
    stelle(this.links, pl[0], pl[1], lx, fy, g);
    // rechts: nimmt die Karte, stutzt; dann kommt der Bogen
    const pr = ablauf([[0, "d-hoert", 0, 0], [58, "d-hoert", 1, 0], [61, "d-hoert", 0, 0], [112, "d-nimmt", 0, 0.7], [128, "d-stutzt", 0, 0.6], [176, "d-weicht", 0, 0.7]], f);
    stelle(this.rechts, pr[0], pr[1], rx, fy, g, -1);
    // Die Rede: ein Band aus Zeilen läuft vom Mund in den Trichter
    const mund = [lx + 70, 512], tr = [690, 520], ende = weg(f, 84, 20), sx = mische(mund[0], tr[0] + 40, ende);
    let r = "";
    if (f < 98) { const d = `M${r1(sx)},${mund[1]}C${r1(sx + 110 * (1 - ende))},${r1(mund[1] - 90 * (1 - ende))} ${r1(tr[0] - 190 * (1 - ende))},${r1(tr[1] + 90 * (1 - ende))} ${tr[0] + 40},${tr[1]}`; r = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="92"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="78"/>` + [-20, 0, 20].map((o, k) => `<path d="${d}" transform="translate(0 ${o})" fill="none" stroke="${INK}" stroke-width="7" stroke-dasharray="${[46, 34, 58][k]} 14 ${[22, 60, 30][k]} 14" stroke-dashoffset="${r1(-f * 7 + k * 31)}"/>`).join(""); }
    // das Nicken: ein einziger kleiner Punkt
    if (nickt && f < 170) { const u = weg(f, 150, 18); r += punkt(mische(mund[0] + 10, tr[0], u), mische(mund[1], tr[1], u) - 40 * Math.sin(Math.PI * u), 11); }
    setze(this.streifen, r);
    // Die Maschine
    const isst = f < 104, denkt = f >= 96 && f < 112, spuckt = f >= 174 && f < 236, w = isst ? 1.5 * Math.sin(f * 1.3) : denkt || spuckt ? 4 * Math.sin(f * 2.3) : 0;
    const bl = isst ? -1 : f < 146 ? 1 : f < 172 ? -1 : 1, dreh = f * (isst ? 5 : spuckt ? 13 : denkt ? 11 : 1), zu = f % 53 < 3;
    const rad = (x, y, q, a, z) => { let d = ""; for (let k = 0; k < z; k++) { const b = (a + k * 360 / z) * Math.PI / 180, c = 0.5 * PI2 / z * 0.55; d += (k ? "L" : "M") + ecken([[x + q * Math.cos(b - c), y + q * Math.sin(b - c)], [x + (q + 14) * Math.cos(b - c * 0.7), y + (q + 14) * Math.sin(b - c * 0.7)], [x + (q + 14) * Math.cos(b + c * 0.7), y + (q + 14) * Math.sin(b + c * 0.7)], [x + q * Math.cos(b + c), y + q * Math.sin(b + c)]]).replace(/ /g, "L"); } return `<path d="${d}Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + kreis(x, y, q * 0.35, R, 6); };
    let m = flaeche([[700, 720], [1180, 720], [1220, 905], [660, 905]], R, 8);
    m += `<g transform="translate(${r1(w)} 0)">` + rechteck(730, 300, 420, 420, WEISS, 9) + flaeche([[730, 480], [730, 560], [640, 620], [640, 420]], WEISS, 8) + strich("M664,436V604", 5);
    m += rechteck(786, 346, 308, 130, PAPIER, 7) + [850, 1030].map(x => zu ? strich(`M${x - 34},412h68`, 8) : kreis(x, 411, 38, WEISS, 7) + punkt(x + 15 * bl, 413, 15)).join("");
    m += rechteck(786, 506, 308, 176, PAPIER, 7) + rad(882, 600, 46, dreh, 10) + rad(1003, 586, 36, -dreh * 1.25 + 14, 8);
    m += rechteck(1150, 470, 60, 96, WEISS, 8) + rechteck(1196, 482, 18, 72, INK, 0) + rechteck(900, 262, 80, 38, WEISS, 7) + kreis(940, 236, 26, (denkt || spuckt) && Math.floor(f / 5) % 2 ? INK : WEISS, 7) + "</g>";
    setze(this.masch, m);
    // Karte mit einem Punkt
    const h0 = hand(pr[0], pr[1], 0, rx, fy, g, -1), h1 = hand(pr[0], pr[1], 1, rx, fy, g, -1), h = [(h0[0] + h1[0]) / 2, (h0[1] + h1[1]) / 2], aus = weg(f, 108, 8), hin = weg(f, 118, 8), los = fall(f, 180, 16);
    const kx = mische(mische(1190, 1262, aus), h[0] - 16, hin), ky = mische(518, h[1] - 48, hin);
    setze(this.karte, f < 108 ? "" : an(f < 180 ? kx : mische(kx, 1330, anteil(f, 180, 16)), f < 180 ? ky : mische(ky, 880, los), f < 180 ? 0 : mische(0, 78, los), `<g transform="scale(1 ${f < 180 ? 1 : mische(1, 0.45, los)})">${rechteck(-66, -62, 132, 124, WEISS, 7)}${kreis(0, 0, 17, GRUEN, 5)}</g>`));
    // Der meterlange Bogen: wächst aus dem Schlitz, über die Person hinweg und legt sich in Falten
    const zug_ = "M1205,518C1290,470 1330,300 1480,250C1660,200 1800,330 1790,520C1785,650 1800,720 1770,800C1750,850 1700,850 1640,846C1560,842 1500,850 1430,880C1370,905 1330,960 1420,968C1540,978 1660,930 1760,950C1840,966 1800,1020 1700,1016C1560,1012 1420,1030 1240,1012C1190,1006 1130,1018 1070,1010";
    if (!this.L) { const p = document.createElementNS(NS, "path"); p.setAttribute("d", zug_); this.L = p.getTotalLength(); }
    const L = this.L;
    const u = f < 174 ? 0 : anteil(f, 174, 60) * (1.3 - 0.3 * anteil(f, 174, 60)), len = L * Math.min(u, 1);
    if (u > 0) {
      const schwingt = 5 * Math.sin(f * 0.5) * (1 - anteil(f, 230, 20)), band = (w_, c, da, off = 0) => `<path d="${zug_}" fill="none" stroke="${c}" stroke-width="${w_}" stroke-dasharray="${da}"${off ? ` stroke-dashoffset="${off}"` : ""}/>`;
      // Zeilen: kurze Striche quer zum Lauf, sie wandern mit dem Papier
      let q = ""; const muster = []; let s = -((L - len) % 46) - 46; for (; s < len - 24; s += 46) { const a = Math.max(s, 6); if (s + 14 > 6 && Math.round((len - s) / 46) % 7 !== 6) muster.push([a, Math.max(s + 14, a)]); }
      let da = "0 ", p = 0; for (const [a, b] of muster) { da += `${r1(a - p)} ${r1(b - a)} `; p = b; } da = da.trim() + " 9999"; const nullen = da.split(" ");
      q = band(62, INK, nullen.slice(0).join(" "));
      setze(this.rolle, `<g transform="translate(0 ${r1(schwingt)})">${band(112, INK, `${r1(len)} 9999`)}${band(98, WEISS, `${r1(Math.max(len - 7, 0))} 9999`)}${q}</g>`);
    } else setze(this.rolle, "");
    if (this.rolle.nextSibling !== this.masch) this.masch.parentNode.insertBefore(this.rolle, this.masch);
  }
});

/* ---- 402 Garderobe für Daten ---- */
const p46garderobe = einmal(262, {
  baue(el) { [this.wand, this.haengt, this.wart, this.tisch, this.kiste, this.trag, this.fig, this.marke] = buehne(el, 905, 8); },
  zeige(f) {
    const T = 640, g = 1.75, haken_ = [950, 1064, 1178], RY = 224, arten = ["haus", "herz", "brief"];
    // Wand: Stange mit acht Haken, links die Uhr
    const zeit = f < 134 ? 0 : 5 * weg(f, 134, 34), uh = kreis(330, 210, 88, WEISS, 9) + [0, 1, 2, 3].map(k => strich(`M${r1(330 + 70 * Math.cos(k * Math.PI / 2))},${r1(210 + 70 * Math.sin(k * Math.PI / 2))}L${r1(330 + 56 * Math.cos(k * Math.PI / 2))},${r1(210 + 56 * Math.sin(k * Math.PI / 2))}`, 7)).join("") + strich(`M330,210L${r1(330 + 54 * Math.sin(zeit * PI2))},${r1(210 - 54 * Math.cos(zeit * PI2))}M330,210L${r1(330 + 34 * Math.sin(2 + zeit * PI2 / 12))},${r1(210 - 34 * Math.cos(2 + zeit * PI2 / 12))}`, 9, RUND);
    let w = uh + rechteck(850, RY - 22, 760, 22, WEISS, 7) + strich(`M890,${RY - 22}V-10M1570,${RY - 22}V-10`, 8);
    [...haken_, 1292, 1396, 1510].forEach(x => { w += strich(`M${x},${RY}v26q0,22 -18,22q-16,0 -16,-16`, 8, RUND); });
    setze(this.wand, w);
    // Ablauf: Kiste kommt, vier Dinge an die Haken, Marke; Uhr läuft; Marke zurück, alles wieder in die Kiste
    const auf = [38, 60, 82], ab = [186, 204, 222], kx0 = 800;
    const weggang = f >= 118, zurueck = f >= 142;
    let fx, n = "g-schaut", i = 0;
    const rein = weg(f, 0, 26);
    if (f < 22) { const s = 34 + 420 * (f / 22) ; fx = s + 120; n = "g-bringt"; i = schritt(s, g); }
    else if (f < 34) { fx = 574; n = "g-stellt"; i = (f - 22) * 0.7; }
    else if (f < 40) { fx = 574; n = "g-stellt"; i = 6 - (f - 34); }
    else if (f < 100) { fx = 574; i = f % 43 < 3 ? 2 : 1; }
    else if (f < 118) { fx = 574; n = "g-reicht"; i = f < 108 ? (f - 100) * 0.8 : 6; }
    else if (f < 122) { fx = 574; n = "g-dreht"; i = (f - 118) / 1.34; }
    else if (f < 142) { const s = (f - 122) * 38; fx = 574 - s; n = "g-geht"; i = schritt(s, g); }
    else if (f < 168) { const s = (26 - (f - 142)) * 32; fx = 574 - s; n = "g-geht"; i = schritt(-s, g); }
    else if (f < 186) { fx = 574; n = f < 180 ? "g-reicht2" : "g-reicht"; i = f < 180 ? (f - 168) * 0.8 : 6 - (f - 180); }
    else if (f < 238) { fx = 574; i = f % 43 < 3 ? 2 : 1; }
    else if (f < 246) { fx = 574; n = "g-stellt"; i = (f - 238) * 0.8; }
    else { fx = 574; n = "g-stellt"; i = 6 - (f - 246) * 0.6; }
    const sp = f >= 122 && f < 142 ? -1 : 1; stelle(this.fig, n, i, fx, 905, g, sp);
    // Kiste
    const h = q => { const a = hand(n, i, 0, fx, 905, g, sp), b = hand(n, i, 1, fx, 905, g, sp); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    let k = [kx0, T - 8];
    if (n === "g-bringt" || (n === "g-stellt" && (f < 32 || f >= 246))) { const p = h(), ziel = [p[0] + 56, p[1] + 30], u = f < 22 ? 0 : f < 34 ? weg(f, 24, 8) : 1 - weg(f, 246, 8); k = [mische(ziel[0], kx0, u), mische(ziel[1], T - 8, u)]; }
    // Garderobier: läuft hinter dem Tresen zwischen Kiste und Haken hin und her, jedes Ding bleibt in seiner Hand
    const orte = [[-62, -112], [6, -122], [66, -118]], RU = 1440, unten = hand("w-greift", 5, 0, 0, 0, g), oben = hand("w-hebt", 5, 0, 0, 0, g), bei = q => kx0 + orte[q][0] + 14 - unten[0], am = q => haken_[q] - 6 - oben[0], P = [[0, RU, 0], [27, RU, 0]];
    auf.forEach((a, q) => P.push([a - 3, bei(q), 5], [a + 2, bei(q), 5], [a + 12, am(q), 10], [a + 15, am(q), 10])); P.push([auf[2] + 23, 985, 4.9], [116, 985, 5], [128, RU, 0], [162, RU, 0], [172, 985, 5], [177, 985, 5]);
    ab.forEach((a, q) => P.push([a - 2, am(q), 10], [a + 1, am(q), 10], [a + 10, bei(q), 5], [a + 12, bei(q), 5])); P.push([246, RU, 0]);
    let wx = RU, wp_ = 0; for (let q = 1; q < P.length; q++) if (f >= P[q - 1][0]) { const t = anteil(f, P[q - 1][0], P[q][0] - P[q - 1][0]), u = t * t * (3 - 2 * t); wx = mische(P[q - 1][1], P[q][1], u); wp_ = mische(P[q - 1][2], P[q][2], u); }
    const vorher = (() => { for (let q = 1; q < P.length; q++) if (f >= P[q - 1][0] && f < P[q][0]) return Math.abs(P[q][1] - P[q - 1][1]) > 5; return false; })(), wy = 860 - (vorher ? 9 * Math.abs(Math.sin(f * 0.9)) : 0);
    const wn = wp_ <= 0.02 ? "w-steht" : wp_ <= 5 ? "w-greift" : "w-hebt", wi = wp_ <= 0.02 ? (f % 59 < 3 ? 3 : f >= 118 && f < 170 ? 1 : 0) : wp_ <= 5 ? Math.round(wp_) : Math.round(wp_ - 5), wh = hand(wn, wi, 0, wx, wy, g);
    let inh = "", fl = "", tr = "";
    arten.forEach((a, q) => {
      const o = [k[0] + orte[q][0], k[1] + orte[q][1]], sch = [-8, 5, 9][q], z = [haken_[q] - 6, RY + 112], hal = [wh[0], wh[1] - 34], buegel = `M-8,-72L-44,-44H34Z`, t1 = f - auf[q], t2 = f - ab[q];
      if (t1 < 0 || t2 >= 12) { inh += an(o[0], o[1], sch, sinnbild(a, 0, 0, 1.7)); return; }
      if (t1 >= 15 && t2 < 0) { fl += `<g transform="rotate(${r1(11 * Math.sin((t1 - 15) * 0.42) * Math.exp(-(t1 - 15) / 16))} ${haken_[q] - 16} ${RY + 40})">` + an(z[0], z[1], 0, strich(buegel, 5) + sinnbild(a, 0, 0, 1.7)) + "</g>"; return; }
      let p, w = 0, bu = 0;
      if (t2 < 0) { const u = weg(t1, 0, 4), v = weg(t1, 11, 4); p = [mische(mische(o[0], hal[0], u), z[0], v), mische(mische(o[1], hal[1], u), z[1], v)]; w = sch * (1 - u); bu = t1 >= 6; }
      else { const u = weg(t2, 0, 4), v = weg(t2, 8, 4); p = [mische(mische(z[0], hal[0], u), o[0], v), mische(mische(z[1], hal[1], u), o[1], v)]; w = sch * v; bu = t2 < 7; }
      tr += an(p[0], p[1], w, (bu ? strich(buegel, 5) : "") + sinnbild(a, 0, 0, 1.7)) + handVorn(wn, wi, 0, wx, wy, g, 34);
    });
    setze(this.trag, tr);
    setze(this.haengt, fl);
    setze(this.kiste, inh + rechteck(k[0] - 100, k[1] - 96, 200, 96, WEISS, 8) + rechteck(k[0] - 34, k[1] - 66, 68, 24, R, 6));
    stelle(this.wart, wn, wi, wx, wy, g);
    // Tresen
    setze(this.tisch, flaeche([[690, T - 34], [1660, T - 34], [1700, T], [650, T]], WEISS, 8) + rechteck(650, T, 1050, 26, WEISS, 7) + rechteck(680, T + 26, 990, 239, R, 8) + rechteck(1085, 720, 180, 130, WEISS, 6) + strich("M1175,745v14q0,14 16,20l44,32h-120l44,-32", 7, RUND));
    // Marke: runde Scheibe mit Loch, geht hin und her
    const marke = (x, y) => kreis(x, y, 34, GRUEN, 7) + kreis(x, y - 18, 6, WEISS, 4) + strich(`M${r1(x - 13)},${r1(y + 10)}h26M${r1(x - 6)},${r1(y - 6)}l-6,28M${r1(x + 8)},${r1(y - 6)}l-6,28M${r1(x - 13)},${r1(y + 2)}h28`, 4);
    const wp = hand("w-greift", 5, 0, 985, 860, g), fh = hand(n, i, 1, fx, 905, g, sp); let mk = "";
    if (f >= 104 && f < 180) { const p = [fh[0] + 8 * sp, fh[1] - 22], u = f < 118 ? weg(f, 106, 9) : f < 174 ? 1 : 1 - weg(f, 174, 6); mk = marke(mische(wp[0], p[0], u), mische(wp[1] - 20, p[1], u)); }
    else if (f >= 180) mk = an(1180, T - 14, 0, `<g transform="scale(1 0.42)">${marke(0, 0)}</g>`);
    setze(this.marke, mk);
  }
});

/* ---- 430 Einkaufswagen mit eigenem Willen ---- */
const p46wagen = einmal(246, {
  baue(el) { [this.wand, this.ware, this.hinten, this.fig, this.korb, this.vorn] = buehne(el, 905, 6); },
  zeige(f) {
    // Zwei Regale: links die schlichte Ware mit einer Münze auf dem Schild, rechts die teure mit fünf
    const muenze = (x, y, r = 15) => kreis(x, y, r, WEISS, 5) + strich(`M${r1(x)},${r1(y - r * 0.45)}v${r1(r * 0.9)}`, 4);
    const regal = (x, b) => rechteck(x, 250, b, 655, WEISS, 8) + [430, 610, 790].map(y => rechteck(x, y, b, 18, WEISS, 6)).join("");
    const dose = (x, y) => rechteck(x - 34, y - 84, 68, 84, WEISS, 6) + strich(`M${x - 34},${y - 62}h68M${x - 34},${y - 22}h68`, 5);
    const luxus = (x, y) => flaeche([[x - 46, y], [x + 46, y], [x + 46, y - 74], [x - 46, y - 74]], WEISS, 6) + strich(`M${x},${y - 74}v74M${x},${y - 74}q-34,-40 -40,-10q4,14 40,10q34,-40 40,-10q-4,14 -40,10`, 6, RUND);
    let w = regal(60, 380) + regal(1330, 540);
    for (const y of [430, 610, 790]) { for (const x of [120, 210, 300, 385]) w += dose(x, y); for (const x of [1410, 1530, 1660, 1790]) if (!(y === 610 && x === 1410 && f >= 196)) w += luxus(x, y); }
    w += rechteck(150, 176, 200, 74, WEISS, 7) + muenze(250, 213, 22) + rechteck(1390, 140, 420, 110, WEISS, 8) + [0, 1, 2, 3, 4].map(k => muenze(1460 + k * 70, 195, 26)).join("") + strich("M1440,122l-12,-30M1520,118l-6,-34M1600,116v-36M1680,118l6,-34M1760,122l12,-30", 8);
    setze(this.wand, w);
    // Weg des Wagens: wx = Mitte des Korbs. Die Figur will zum Regal links hinten hinaus und zieht rückwärts, der Wagen zieht nach rechts
    const g = 1.75, stationen = [[0, 0, 760], [18, 26, 660], [50, 14, 830], [70, 24, 720], [104, 12, 900], [126, 54, 1240]];
    const wx = lauf(stationen.map(q => [...q, 905, 0]), f)[0];
    const vx = wx - lauf(stationen.map(q => [...q, 905, 0]), Math.max(f - 1, 0))[0], zieht = (f >= 50 && f < 66) || (f >= 104 && f < 182), rueck = (f >= 18 && f < 46) || (f >= 70 && f < 96);
    let n, i, fx;
    if (rueck) { n = "e-schiebt"; i = schritt(wx - 760 + 3000, g); }
    else if (f < 18) { n = "e-stutzt"; i = 0; }
    else if (f < 58) { n = "e-stutzt"; i = (f - 48) * 0.7; } else if (f < 70) { n = "e-stemmt"; i = f < 64 ? f - 58 : 6 - (f - 64); }
    else if (f < 104) { n = "e-stemmt"; i = (f - 96) * 0.75; }
    else if (f < 182) { n = f < 110 ? "e-stemmt" : "e-schleift"; i = f < 110 ? 6 : Math.floor(f / 2) % 4; }
    else if (f < 212) { n = "e-gibtauf"; i = (f - 184) * 0.4; }
    else { n = "e-zuckt"; i = f < 224 ? (f - 212) * 0.5 : f < 232 ? 5 : 5 - (f - 232) * 0.5; }
    const hn = n === "e-zuckt" ? "e-gibtauf" : n, hi = n === "e-zuckt" ? 6 : i, h0 = hand(hn, hi, 0, 0, 905, g), h1 = hand(hn, hi, 1, 0, 905, g), griff = [wx - 200, (h0[1] + h1[1]) / 2 - 6];
    fx = griff[0] - (h0[0] + h1[0]) / 2 - 6;
    stelle(this.fig, n, i, fx, 905, g);
    // Wagen: Korb als Gitter, Griff an den Händen, vier Rollen
    const stoss_ = feder(f, 181, 5, 1) * (f >= 181 ? 1 : 0), ruck = zieht ? 3 * Math.sin(f * 2) : 0, kipp = zieht && f < 182 ? 2.2 + Math.sin(f * 1.3) : 0;
    const a = [-150, -330], b2 = [205, -300], c = [165, -130], d = [-120, -130];
    let gitter = ""; for (let k = 1; k < 7; k++) { const u = k / 7; gitter += `M${ecken([[mische(a[0], b2[0], u), mische(a[1], b2[1], u)]])}L${ecken([[mische(d[0], c[0], u), mische(d[1], c[1], u)]])}`; } for (let k = 1; k < 4; k++) { const u = k / 4; gitter += `M${ecken([[mische(a[0], d[0], u), mische(a[1], d[1], u)]])}L${ecken([[mische(b2[0], c[0], u), mische(b2[1], c[1], u)]])}`; }
    const T = `translate(${r1(wx + ruck + 14 * stoss_)} ${905}) rotate(${r1(kipp - 3 * stoss_)})`, dreh = wx / 24;
    const am = p => { const q = (kipp - 3 * stoss_) * Math.PI / 180; return [wx + ruck + 14 * stoss_ + p[0] * Math.cos(q) - p[1] * Math.sin(q), 905 + p[0] * Math.sin(q) + p[1] * Math.cos(q)]; };
    const rolle_ = x => kreis(x, -24, 24, WEISS, 8) + strich(`M${x},-24L${r1(x + 18 * Math.cos(dreh))},${r1(-24 + 18 * Math.sin(dreh))}`, 5) + strich(`M${x},-24V-62`, 9);
    // Augen am Bug: der Wagen schaut dorthin, wohin er will
    setze(this.hinten, `<g transform="${T}">` + flaeche([a, b2, c, d], PAPIER, 7) + "</g>");
    // die teure Schachtel fällt in den Korb
    const t = anteil(f, 196, 14), p = f < 196 ? null : wurf([1410, 610], [wx - 10, 905 - 150], 90, t * t * 0.4 + t * 0.6);
    const drin = dose(0, 0);
    setze(this.korb, (p ? an(p[0], p[1], t < 1 ? -70 * t : -8, `<g>${luxus(0, 0).replace(WEISS, GRUEN)}</g>`) : ""));
    if (this.korb.previousSibling !== this.hinten) this.hinten.parentNode.insertBefore(this.korb, this.hinten.nextSibling);
    setze(this.vorn, `<g transform="${T}">` + strich(gitter, 5) + flaeche([a, b2, c, d], "none", 8)  + strich("M-120,-130L-140,-62H180L165,-130", 9, ' stroke-linejoin="round"') + rolle_(-118) + rolle_(158) + "</g>" + strich(`M${ecken([am(a)])}L${ecken([griff])}`, 11, RUND) + strich(`M${r1(griff[0] - 26)},${r1(griff[1])}h52`, 18, RUND)
      + (f >= 4 && f < 52 ? an(fx + 20, 380, 0, kreis(24, -30, 9, WEISS, 5) + kreis(50, -62, 14, WEISS, 6) + `<ellipse cx="150" cy="-160" rx="112" ry="88" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>` + dose(164, -118) + strich("M108,-160H62M82,-184l-24,24l24,24", 9), f < 40 ? plopp(f, 4, 8) : 1 - anteil(f, 44, 7)) : "") + (f >= 181 && f < 190 ? strahlen(wx + 215, 640, 20, 60, -1.2, 1.2, 5, 8) : "") + (zieht && f < 180 ? strich(`M${r1(fx - 70)},880h-60M${r1(fx - 60)},858h-40M${r1(fx - 80)},902h-90`, 7) : ""));
    if (this.fig.nextSibling !== this.vorn) this.fig.parentNode.insertBefore(this.vorn, this.fig.nextSibling);
  }
});

/* ---- 436 Pflaster auf dem Bildschirm ---- */
const p46pflaster = einmal(112, {
  baue(el) { [this.schirm, this.riss, this.pfl, this.fig, this.luft] = buehne(el, 905, 5);
    // Der Riss läuft von der oberen Ecke her, mit zwei Ästen
    this.zug = [[1660, 190], [1560, 270], [1590, 330], [1450, 400], [1480, 450], [1330, 500], [1350, 560], [1200, 600]]; this.aeste = [[[1450, 400], [1400, 330], [1330, 340]], [[1480, 450], [1570, 520], [1550, 590]], [[1330, 500], [1240, 460], [1180, 480]]]; },
  zeige(f) {
    const zittert = f < 14 ? 3 * Math.sin(f * 2.6) * (1 - f / 14) : f >= 84 && f < 96 ? 4 * Math.sin(f * 2.4) : 0;
    setze(this.schirm, `<g transform="translate(${r1(zittert)} 0)">` + rechteck(780, 120, 980, 610, WEISS, 10) + rechteck(820, 160, 900, 530, PAPIER, 7) + flaeche([[1180, 730], [1360, 730], [1400, 868], [1140, 868]], R, 8) + rechteck(1040, 868, 460, 37, WEISS, 8)
      + rechteck(860, 200, 300, 34, WEISS, 6) + strich("M860,270H1090M860,306H1060M860,342H1090M860,560H1080M860,596H1030M860,632H1070", 8) + rechteck(860, 384, 200, 130, WEISS, 6) + strich("M870,500l52,-60l36,36l30,-46l60,70", 6) + "</g>");
    // Riss wächst im ersten Augenblick und nach dem Pusten noch ein Stück
    const teil = (p, u) => { const l = p.slice(1).map((q, k) => Math.hypot(q[0] - p[k][0], q[1] - p[k][1])), ges = l.reduce((a, b) => a + b, 0); let rest = u * ges, d = "M" + ecken([p[0]]); for (let k = 0; k < l.length && rest > 0; k++) { const v = Math.min(rest / l[k], 1); d += "L" + ecken([[mische(p[k][0], p[k + 1][0], v), mische(p[k][1], p[k + 1][1], v)]]); rest -= l[k]; } return d; };
    const u = mische(0.35, 1, anteil(f, 2, 9)), v = anteil(f, 8, 6), nach = anteil(f, 88, 7);
    let r = strich(teil(this.zug, u), 11, ' stroke-linejoin="miter"') + (v > 0 ? this.aeste.map(a => strich(teil(a, v), 7)).join("") : "");
    if (nach > 0) r += strich(teil([[1200, 600], [1150, 640], [1165, 690], [1120, 730]], nach), 9) + strich(teil([[1590, 330], [1680, 380], [1660, 470], [1700, 540]], nach), 8);
    setze(this.riss, `<g transform="translate(${r1(zittert)} 0)">${r}</g>`);
    const g = 1.95, fx = f < 40 ? lauf([[0, 0, 470, 0], [12, 18, 930, 0]], f)[0] : lauf([[0, 0, 930, 0], [58, 14, 660, 0]], f)[0], geht = f >= 12 && f < 27, zur = f >= 58 && f < 70;
    let n = "f-haelt", i = 0; if (f >= 26 && f < 40) i = (f - 26) * 0.6; else if (f >= 40 && f < 58) { n = "f-drueckt"; i = f < 44 ? (f - 40) * 0.8 : 3; } else if (f >= 58 && f < 74) { n = "f-holt"; i = (f - 60) * 0.5; } else if (f >= 74 && f < 92) { n = "f-pustet"; i = (f - 74) * 1.2; } else if (f >= 92) { n = "f-zufrieden"; i = (f - 92) * 0.6; }
    stelle(this.fig, n, i, fx, 905 - (geht ? 12 * Math.abs(Math.sin((f - 12) * 0.42)) : zur ? 10 * Math.abs(Math.sin((f - 58) * 0.52)) : 0), g);
    // Pflaster: groß, grün, in den Händen und dann schräg auf dem Riss
    const h0 = hand(n, i, 0, fx, 905, g), h1 = hand(n, i, 1, fx, 905, g), k = weg(f, 32, 8), z = [1420, 440], hp = [(h0[0] + h1[0]) / 2 + 150, (h0[1] + h1[1]) / 2 - 70], druck = 1 + 0.05 * feder(f, 40, 4, 1.2) * (f >= 40 ? 1 : 0);
    const pf = `<path d="M-230,-62H230Q270,-62 270,0Q270,62 230,62H-230Q-270,62 -270,0Q-270,-62 -230,-62Z" fill="${GRUEN}" stroke="${INK}" stroke-width="9"/>` + rechteck(-84, -62, 168, 124, WEISS, 7) + [-210, -170, -130, 130, 170, 210].map(x => [-26, 0, 26].map(y => punkt(x, y, 5)).join("")).join("") + strich("M-50,-24H50M-50,0H50M-50,24H50", 4);
    setze(this.pfl, f < 32 ? an(hp[0], hp[1], -29, pf) : an(mische(hp[0], z[0], k) + (f >= 84 ? zittert : 0), mische(hp[1], z[1], k), -29, pf, druck));
    if (this.fig.nextSibling !== this.pfl && f < 32) this.fig.parentNode.insertBefore(this.pfl, this.fig.nextSibling); else if (f >= 32 && this.pfl.nextSibling !== this.fig) this.fig.parentNode.insertBefore(this.pfl, this.fig);
    // Pusten
    let l = ""; if (f >= 76 && f < 94) { const t = (f - 76) / 18; for (let q = 0; q < 5; q++) { const a = (q - 2) * 0.13, s = 60 + 420 * Math.min(1, t * 1.5) * (0.7 + 0.3 * zufall(q)), e = Math.min(s, 40 + 460 * Math.max(0, t * 1.6 - 0.5)), m = [fx + 175, 520]; if (s > e + 5) l += strich(`M${r1(m[0] + e * Math.cos(a))},${r1(m[1] - e * 0.18 + e * Math.sin(a))}L${r1(m[0] + s * Math.cos(a))},${r1(m[1] - s * 0.18 + s * Math.sin(a))}`, 7); } }
    setze(this.luft, l);
  }
});

/* ---- 449 Briefkasten mit Zähnen ---- */
const p46briefkasten = einmal(222, {
  baue(el) { [this.reihe, this.innen, this.brief, this.fig, this.beisser, this.vorn] = this.e = buehne(el, 920, 6); this.e.forEach(g => { const k = neu(g.parentNode, "", g); k.append(g); nah(k, 1.22, 232, 905, 920); }); },
  zeige(f) {
    const X = [860, 1120, 1380, 1640], wahl = 1, y0 = 380;
    // Ein Kasten: Pfosten, Korpus mit rundem Dach, Schlitz mit Klappe, Fähnchen
    const kasten_ = (x, mehr = "", auf = 0, dx = 0, dy = 0, augen = "") => { const T = `translate(${r1(x + dx)} ${r1(y0 + dy)})`;
      return strich(`M${r1(x + dx)},${y0 + 285}Q${r1(x + dx)},${y0 + 400} ${x},905`, 26) + strich(`M${x - 50},905h100`, 12) + `<g transform="${T}">` + (auf > 0.02 ? "" : "") + `<path d="M-100,300V60Q-100,-40 0,-40Q100,-40 100,60V300Z" fill="${WEISS}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>` + strich("M-100,216H100", 6) + strich("M-24,240h48v34h-48zM-24,240l24,18l24,-18", 5) + mehr + augen + "</g>"; };
    const klappe = rechteck(-66, 74, 132, 34, WEISS, 7) + strich("M-46,91h92", 7);
    // Der Biss: Maul auf bei 92, zu bei 104, kauen, schlucken; danach sieht er aus wie die anderen
    const lauert = weg(f, 84, 8), auf = f < 92 ? 0.12 * lauert : f < 101 ? mische(0.12, 1, anteil(f, 92, 7)) : f < 106 ? 1 - fall(f, 101, 4) : f < 146 ? 0.16 * Math.abs(Math.sin((f - 106) * 0.42)) : 0, bissig = f >= 84 && f < 168, schluckt = f >= 146 && f < 160 ? Math.sin(Math.PI * (f - 146) / 14) : 0;
    const ruckx = f >= 105 && f < 114 ? 8 * Math.sin((f - 105) * 1.9) * (1 - (f - 105) / 9) : 0, streckt = f >= 92 && f < 104 ? -40 * Math.sin(Math.PI * anteil(f, 92, 14)) : 0;
    setze(this.reihe, X.map((x, k) => k === wahl ? "" : kasten_(x, klappe)).join(""));
    const h = 150 * auf, zahn = (n, y, s) => { let d = ""; for (let k = 0; k < n; k++) { const a = -84 + k * 168 / n, b = a + 168 / n; d += `M${r1(a)},${y}L${r1((a + b) / 2)},${r1(y + s * 34)}L${r1(b)},${y}Z`; } return `<path d="${d}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; };
    let maul = klappe;
    if (bissig && f < 158) { const zu = f >= 146 ? 1 - weg(f, 148, 10) : lauert, o = 91 - h * 0.16 - 10 * zu, u = 91 + h * 0.78 + 10 * zu; maul = rechteck(-88, o, 176, u - o, R, 8) + (zu > 0.3 ? `<g>${zahn(6, r1(o), Math.min(1, 0.35 + auf * 1.2))}${zahn(6, r1(u), -Math.min(1, 0.35 + auf * 1.2))}</g>` : "") + (auf > 0.5 ? `<path d="M-46,${r1(u - 6)}Q0,${r1(u - 62)} 46,${r1(u - 6)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>` : ""); }
    const augenauf = weg(f, 80, 6) * (1 - weg(f, 157, 5)), blick = f < 104 ? -1 : f < 146 ? 0 : -1, aug = augenauf > 0.05 ? [-38, 38].map(x => `<g transform="translate(${x} 16) scale(1 ${r1(augenauf * (f >= 106 && f < 146 ? 0.35 : 1) * 10) / 10})">${kreis(0, 0, 22, WEISS, 6)}${punkt(8 * blick, 3, 10)}</g>`).join("") + (f >= 84 && f < 108 ? strich("M-66,-18l44,14M66,-18l-44,14", 8, RUND) : "") : "";
    setze(this.beisser, `<g transform="translate(${X[wahl]} 905) scale(${(1 + 0.05 * schluckt).toFixed(3)} ${(1 - 0.05 * schluckt).toFixed(3)}) translate(${-X[wahl]} -905)">` + kasten_(X[wahl], maul, auf, ruckx + streckt, 0, aug) + "</g>");
    // Brief: in der Hand, dann im Maul, eine Ecke schaut heraus, dann weg
    const g = 1.75, geht = f < 56, s = f < 56 ? f * 9.6 : 0, fx = 300 + Math.min(f, 56) / 56 * 545 - 80 + 80, x_ = fx - (f >= 104 ? 90 * weg(f, 104, 10) : 0);
    let n, i; if (geht) { n = "b-geht"; i = schritt(fx, g); } else if (f < 76) { n = "b-sucht"; i = f < 64 ? 1 : f < 67 ? 2 : 0; } else if (f < 104) { n = "b-steckt"; i = (f - 76) * 0.4; } else if (f < 150) { n = "b-erschrickt"; i = (f - 104); } else { n = "b-zaehlt"; i = (f - 150) * 0.5; }
    stelle(this.fig, n, i, x_, 905, g);
    const hd = hand(n, i, 1, x_, 905, g), bf = (w, c = GRUEN) => rechteck(-62, -42, 124, 84, c, 7) + strich("M-62,-42L0,10L62,-42", 6);
    if (f < 102) setze(this.brief, an(hd[0] + 40, hd[1] - 8, geht ? 4 * Math.sin(f * 0.5) : 0, bf()));
    else if (f < 148) setze(this.brief, an(X[wahl] - 30 + ruckx + streckt + 5 * Math.sin(f * 0.84), y0 + 94, 90 + 6 * Math.sin(f * 0.84), rechteck(-10, -36, 92 - (f - 104) * 1.5, 72, GRUEN, 7), 1)); else setze(this.brief, "");
    // vor 102 hält die Figur ihn vor dem Kasten, danach hängt er aus dem Maul
    { const B = this.brief.parentNode, V = this.vorn.parentNode; if (B.nextSibling !== V) V.parentNode.insertBefore(B, V); }
    let v = f >= 105 && f < 113 ? strahlen(X[wahl] - 90, y0 + 90, 30, 78, Math.PI - 0.9, Math.PI + 0.9, 5, 9) : "";
    if (f >= 164 && f < 196) { const t = (f - 164) / 32; v += an(X[wahl] + 30 + 24 * Math.sin(t * 6), y0 + 60 - 170 * t, 0, strich("M-16,0q16,-14 0,-28t0,-28", 6, RUND), 1 - 0.5 * t); }
    setze(this.vorn, v);
  }
});

Object.assign(EFFEKTE, { p46passagier, p46klappen, p46zoll, p46sand, p46stoeckchen, p46dolmetscher, p46garderobe, p46wagen, p46pflaster, p46briefkasten });
}
