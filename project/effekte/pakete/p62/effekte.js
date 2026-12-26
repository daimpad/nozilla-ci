/* Metaphern, Paket 62: Szenenwechsel und Effekte (595 bis 604). Figuren aus kern/mensch.js, Hand aus kern/hand.js */
"use strict";
{
/* ---- Figur: Haltungen nacheinander, Kurzformen für Arme ---- */
const M = MENSCH;
/* [[Beginn, Dauer, {Haltung}], …]: jede geht weich in die nächste über */
const folge = (f, p) => { let h = p[0][2]; for (const [ab, n, z] of p.slice(1)) if (f > ab) h = M.misch(h, z, M.weich((f - ab) / n)); return h; };
/* Arme nach nah und fern statt links und rechts */
const paar = (blick, nah, fern) => Math.sin(blick * Math.PI / 180) < -0.01 ? [fern, nah] : [nah, fern];
/* Hände an den Kopf (seitlich) oder eine Hand ans Kinn; h: Haltung mit x, y, g, blick */
const kopfHalten = h => { const [x, y] = M.stelle(h).kopf, g = h.g || 3, r = Math.sin((h.blick || 0) * Math.PI / 180), st = Math.abs(r); return [-1, 1].map(s => { const nah = s * r < 0; return { zu: [x + s * (17 - (nah ? 0 : 3) * st) * g, y - (3 + (nah ? 5 : 0) * st) * g], hand: "offen", handwinkel: nah ? -28 * st : 0 }; }); };
const kinn = h => { const [x, y] = M.stelle(h).kopf, g = h.g || 3, r = Math.sin((h.blick || 0) * Math.PI / 180); return { zu: [x + 9 * r * g, y + 16 * g], lage: "vorn" }; };
const GROSS = { augen: "gross", brauen: "hoch" }, STAUNT = { augen: "gross", brauen: "hoch", mund: "staunen" }, SORGE = { augen: "gross", brauen: "sorge", mund: "klein" }, FROH = { augen: "froh", mund: "lachen" };
/* Schweiß springt wie bei einem Springbrunnen gleichmäßig nach beiden Seiten vom Kopf: Mitte k, Halbmesser r */
function schweiss([x, y], r, f, g = 1) {
  let s = ""; for (let i = 0; i < 6; i++) { const u = ((f + i * 6) % 20) / 20, sd = i % 2 ? 1 : -1, a = 0.35 + 0.32 * (i >> 1), px = x + sd * (r * 0.92 + 14 * g + 88 * g * u * Math.cos(a)), py = y - r * 0.62 - 120 * g * u * Math.sin(a) + 135 * g * u * u; s += `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(sd * (60 + 80 * u))}) scale(${(g * (1.15 - 0.4 * u)).toFixed(2)})"><path d="M0,-18Q14,6 0,13Q-14,6 0,-18Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/></g>`; }
  return s;
}
/* ---- Bewegung der Figuren (gleich in allen nachgebesserten Paketen) ----
   spiel(f, start, [[ab, dauer, { … }], [ab, "geh", x, { takt, schritt, lauf, y }], …]) → Angaben für MENSCH.stelle().
   Jeder Eintrag ändert nur, was er nennt; der Rest bleibt. Gegangen wird in Blickrichtung, beim Drehen setzt die Figur die Füße um. */
const fussstand = (x, y, g, blick) => MENSCH.stand(x, y, blick, g);
function spiel(f, start, liste) {
  let P = { g: 3, blick: 0, arme: [{}, {}], ...start };
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const o = { von: [P.x, P.y], bis: [q, mehr.y ?? P.y], g: P.g, ab, ...mehr }; delete o.y; delete o.arme;
      const s = MENSCH.gang(f, o), d = f - ab, haelt = mehr.arme;
      if (d < s.dauer) { const an = Math.min(d / 8, (s.dauer - d) / 8, 1); return MENSCH.antritt(P, { ...s, arme: [0, 1].map(i => haelt ? haelt[i] || s.arme[i] : ({ von: P.arme[i] || {}, nach: s.arme[i], t: MENSCH.weich(an) })), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) }, d); }
      P = { ...P, x: q, y: mehr.y ?? P.y, blick: s.blick };
    } else if (n === "spring") {                                  // [ab, "spring", x, { n, hoch, y, arme }]: in die Knie, Flug, Landung bei x
      const d = mehr.n || 20, u = (f - ab) / d, yz = mehr.y ?? P.y;
      if (u < 1) { const s = MENSCH.sprung(u, mehr.hoch || 12, { x: P.x, y: mische(P.y, yz, Math.min(Math.max((u - .34) / .4, 0), 1)), g: P.g, blick: P.blick, weit: q - P.x }), an = Math.min(u / .32, (1 - u) / .32, 1); return { ...P, ...s, arme: mehr.arme || [0, 1].map(i => ({ von: P.arme[i] || {}, nach: s.arme[i], t: MENSCH.weich(an) })), lid: 0 }; }
      P = { ...P, x: q, y: yz };
    } else {
      const u = MENSCH.weich(anteil(f, ab, n)), Z = { ...P, ...q };
      if (u >= 1) { P = Z; continue; }
      const M = MENSCH.misch(P, Z, u);
      if (Z.blick !== P.blick && !P.beine && !Z.beine) {
        const a = fussstand(P.x, P.y, P.g, P.blick), b = fussstand(Z.x, Z.y, Z.g, Z.blick);
        M.beine = a.map((p, i) => { const t = MENSCH.weich(anteil(f, ab + (i ? n * .4 : 0), n * .6)); return { fuss: [mische(p.fuss[0], b[i].fuss[0], t), mische(p.fuss[1], b[i].fuss[1], t) - 2.4 * P.g * Math.sin(Math.PI * t)] }; });
      }
      P = M;
    }
  }
  return { ...P, beine: P.beine || fussstand(P.x, P.y, P.g, P.blick), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) };
}
/* Standfläche statt Horizontlinie: y ist die Höhe, auf der Füße und Dinge stehen */
const boden = (links, rechts, y, tiefe = 110, mehr = {}) => NATUR.platte(links, rechts, y, { tiefe, dicke: 18, ...mehr });

/* Hüte sind weiß gefüllt: schwarze Hüte aus dem Bestand werden Umriss mit schwarzem Band */
function weisserHut(...namen) {
  for (const n of namen) { const l = KOPF[n]; if (!l || l.weiss) continue; for (const b of Object.keys(l)) l[b] = l[b].map(t => t.replace(/fill="(#0{6}|#F{6})"/g, (_, c) => c === "#000000" ? `fill="${WEISS}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"` : `fill="${INK}"`)); Object.defineProperty(l, "weiss", { value: true }); }
}

/* ---- Striche und Flächen ------------------------------------------------ */
const setze = (g, svg) => { if (g.p62 !== svg) { g.p62 = svg; g.innerHTML = svg; } };
/* Liniendicken: 5 für Umrisse, 3,5 innen; dicker nur, was selbst ein Ding ist */
const dick = w => w && w < 4.3 ? 3.5 : w <= 9 && w ? 5 : w;
const R = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(b, 0))}" height="${r1(Math.max(h, 0))}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}" stroke-linejoin="round"/>`;
const S = (d, w = 5, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${farbe === INK ? dick(w) : w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const V = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}" stroke-linejoin="round"/>`;
const D = (d, fill = WEISS, w = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const K = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${dick(w)}"/>`;
const G = (x, y, svg, w = 0, g = 1) => `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}${g !== 1 ? ` scale(${Math.round(g * 1000) / 1000})` : ""}">${svg}</g>`;
/* Stange mit Tintenrand von a nach b */
const stange = (a, b, w = 14, farbe = WEISS) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * (w / 2 + 2), (b[0] - a[0]) / l * (w / 2 + 2)]; return V([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], farbe, 5); };
const haken = (x, y, g, w = 5) => S(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
/* Kurze Striche rund um eine Stelle */
const strahlen = (x, y, a, b, n, w0 = 0, w1 = PI2) => S([...Array(n)].map((_, i) => { const q = w0 + (w1 - w0) * i / (w1 - w0 > 6.2 ? n : Math.max(n - 1, 1)); return `M${r1(x + a * Math.cos(q))},${r1(y + a * Math.sin(q))}L${r1(x + b * Math.cos(q))},${r1(y + b * Math.sin(q))}`; }).join(""));
const treffer = (f, ab, x, y, a = 26, b = 62, n = 5, w0 = -Math.PI, w1 = 0) => f >= ab && f < ab + 5 ? strahlen(x, y, a + (f - ab) * 5, b + (f - ab) * 7, n, w0, w1) : "";
const RP = "url(#p62-r)", grund = `<defs>${RASTER("p62-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`;
/* Beschleunigter Fall mit zweimaligem Nachfedern: 0 bis 1 */
function fall(f, ab, n) { const t = (f - ab) / n; if (t <= 0) return 0; if (t < 1) return t * t; const q = [[1, .5, .06], [1.5, .3, .02]]; for (const [a, d, h] of q) if (t < a + d) { const u = (t - a) / d; return 1 - 4 * h * u * (1 - u); } return 1; }
const feder = (f, ab, n = 14) => f < ab ? 0 : Math.exp(-(f - ab) / (n / 2.5)) * Math.sin((f - ab) * PI2 / n);
/* Brocken im Flug: Beginn ab, Ort, Geschwindigkeit je Bild, liegt auf Höhe y1 */
function flug(f, ab, x, y, vx, vy, y1, g = 1.1) {
  const t = f - ab; if (t < 0) return null;
  const te = (-vy + Math.sqrt(Math.max(vy * vy + 2 * g * (y1 - y), 0))) / g, u = Math.min(t, te);
  return [x + vx * u, y + vy * u + g * u * u / 2, u * vx * 2.2, t >= te];
}
const brocken = (r, keim) => [...Array(5)].map((_, i) => { const w = PI2 * i / 5 + zufall(keim + i) * .8; return [r * (0.7 + .5 * zufall(keim * 3 + i)) * Math.cos(w), r * (0.7 + .5 * zufall(keim * 5 + i)) * Math.sin(w)]; });
const spreu = (f, ab, x, y, n, y1, keim, weit = 8, hoch = 13, r = 13, bleibt = true) => [...Array(n)].map((_, i) => {
  const z = q => zufall(keim * 17 + i * 5 + q), p = flug(f, ab, x, y, (z(1) - .5) * 2 * weit, -hoch * (.3 + .7 * z(2)), y1 - 5 + 6 * z(4));
  return p && (bleibt || !p[3]) ? G(p[0], p[1], V(brocken(r * (.6 + .8 * z(3)), keim + i), WEISS, 4), p[2]) : "";
}).join("");
const wolke = (x, y, b, form = 0) => NATUR.wolke(x, y, b, { form });
/* Verlauf durch Stützwerte: [[Bild, Wert, …], …]; hart: diese Strecken beschleunigt statt weich (Schläge) */
const lauf = (f, l) => { if (f <= l[0][0]) return l[0].slice(1); for (let i = 1; i < l.length; i++) if (f < l[i][0]) { const n = l[i][0] - l[i - 1][0], t = (f - l[i - 1][0]) / n, u = n <= 5 ? t * t : haus(t); return l[i].slice(1).map((v, k) => mische(l[i - 1][k + 1], v, u)); } return l.at(-1).slice(1); };
const eigen = zeichne => ({ baue(svg) { weisserHut("zylinder", "barett", "beanie"); svg.innerHTML = grund; this.g = svg.lastElementChild; }, zeige(f) { setze(this.g, zeichne(f)); } });
const RUHT = [{}, {}], SCHWER = { brauen: "tief", mund: "gepresst" };
/* ---- Szenenwechsel ------------------------------------------------------
   Zwei Szenen des Films als Vorrat, gezeichnet wird alles aus f: wechsel("p62x", n, zeichne) → bild("a" | "b", Lage) */
const wechsel = (k, n, zeichne, vorlage = { bild: "buero", zu: "quartier" }) => ({
  n, vorlage,
  baue(svg, v, o) { weisserHut("zylinder", "barett", "beanie"); svg.innerHTML = `<defs>${RASTER("p62-r")}<g id="${k}-a">${(this.teil = { a: szene(o.bild, k + "a"), b: o.zu ? szene(o.zu, k + "b") : "" }).a}</g>${o.zu ? `<g id="${k}-b">${this.teil.b}</g>` : ""}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; this.g = svg.lastElementChild; this.fein = {}; },
  /* fein unter 1: Linien der Szene während einer schnellen Fahrt dünner */
  zeige(f) { setze(this.g, zeichne(f, (q, lage = "", fein = 1) => { if ((this.fein[q] || 1) !== fein) { this.fein[q] = fein; this.g.ownerSVGElement.getElementById(`${k}-${q}`).innerHTML = duenner(this.teil[q], fein, 6); } return `<use href="#${k}-${q}"${lage ? ` transform="${lage}"` : ""}/>`; })); }
});
const r5 = x => Math.round(x * 1e5) / 1e5;                          // genau genug, damit das erste und das letzte Bild die Szene selbst sind
const lage = (x, y, s = 1) => `translate(${r5(x)} ${r5(y)}) scale(${r5(s)})`;
/* Kamera: bei u = 0 füllt das Bild bei (x, y, Maßstab s) die ganze Fläche, bei u = 1 ist der Überblick zu sehen; rein: die Szene selbst, für u = 0 */
const kamera = (u, x, y, s, svg, rein) => { if (u >= 1) return svg; if (u <= 0) return rein; const b = s ** (1 - u), t = (b - s) / (1 - s), z = 1 / b; return `<g transform="translate(${r5(-x * (1 - t) * z)} ${r5(-y * (1 - t) * z)}) scale(${r5(z)})">${svg}</g>`; };
const aus = (id, inhalt, form) => `<clipPath id="${id}">${form}</clipPath><g clip-path="url(#${id})">${inhalt}</g>`;
const flaeche = (x, y, b, h) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(b, 0))}" height="${r1(Math.max(h, 0))}"/>`;
/* Rand um ein Bild, ganz außerhalb: füllt das Bild die Fläche, ist er nicht zu sehen */
const rahmen = (x, y, b, h, w = 5) => `<rect x="${r1(x - w / 2)}" y="${r1(y - w / 2)}" width="${r1(b + w)}" height="${r1(h + w)}" fill="none" stroke="${INK}" stroke-width="${w}"/>`;
/* Bilderrahmen mit Leiste */
const leiste = (x, y, b, h, d = 26, fuell = WEISS, linie = INK) => `<path d="M${r1(x - d)},${r1(y - d)}h${r1(b + 2 * d)}v${r1(h + 2 * d)}h${r1(-b - 2 * d)}ZM${r1(x)},${r1(y)}v${r1(h)}h${r1(b)}v${r1(-h)}Z" fill="${fuell}" stroke="none"/>` + rahmen(x, y, b, h) + rahmen(x - d + 5, y - d + 5, b + 2 * d - 10, h + 2 * d - 10) + S(`M${x - d + 3},${y - d + 3}L${x - 3},${y - 3}M${x + b + d - 3},${y - d + 3}L${x + b + 3},${y - 3}M${x - d + 3},${y + h + d - 3}L${x - 3},${y + h + 3}M${x + b + d - 3},${y + h + d - 3}L${x + b + 3},${y + h + 3}`, 3.5, linie);
/* ==== 595 Schublade zu, Schublade auf ====================================
   Blick von oben auf den Schreibtisch. Die Szene liegt in einer Schublade, die beim Schließen klemmt; in der nächsten liegt das nächste Bild. */
const p62lade = wechsel("p62la", 196, (f, bild) => {
  const s = 0.42, B = W * s, T = H * s, K0 = 430, X = [118, 996], zu1 = lauf(f, [[46, 0], [58, 330], [64, 322], [76, 322], [82, T]])[0], auf2 = lauf(f, [[108, 0], [126, T + 10], [134, T]])[0];
  const u = f < 100 ? weg(f, 6, 34) : 1 - weg(f, 142, 32), bumm = 7 * feder(f, 82, 9) * Math.exp(-Math.max(f - 82, 0) / 6);
  const ruck = f >= 58 && f < 76 ? 3 * Math.sin((f - 58) * 2.2) * Math.exp(-(f - 58) / 6) : 0;
  const lade = (i, d, q) => { const x = X[i] + (i ? 0 : ruck), y = K0 + d - T; return R(x - 20, y - 16, B + 40, T + 26) + bild(q, lage(x, y, s)) + rahmen(x, y, B, T) + R(x - 34, K0 + d, B + 68, 40) + S(`M${x + B / 2 - 96},${K0 + d + 40}v24M${x + B / 2 + 96},${K0 + d + 40}v24`, 9); };
  const stab = (i, d) => R(X[i] + (i ? 0 : ruck) + B / 2 - 112, K0 + d + 60, 224, 20);
  // Tischplatte mit dem, was darauf liegt
  const h = -Math.abs(bumm), ding = (x, y, w, svg, k = 1) => G(x + bumm * k * .4, y + h * k, svg, w + bumm * k * .5);
  const taste = [...Array(4)].map((_, z) => [...Array(12)].map((_, q) => z === 3 && q > 2 && q < 9 ? (q === 3 ? R(-268 + q * 45, -78 + z * 40, 260, 30, WEISS, 3.5) : "") : R(-268 + q * 45, -78 + z * 40, 35, 30, WEISS, 3.5)).join("")).join("");
  const platte = R(-40, -42.5, W + 80, K0 + 40) + S(`M0,${K0 - 16}H${W}`, 3.5) +
    ding(960, 226, 0, R(-292, -98, 584, 190, INK) + taste) + ding(1420, 236, 8, D("M-44,-62Q0,-84 44,-62L52,40Q0,92 -52,40Z") + S("M0,-72V-10M-50,-10H50", 3.5)) +
    ding(1690, 214, 0, K(0, 0, 84) + K(0, 0, 58, INK, 3.5) + D("M80,-20h34q22,0 22,20t-22,20h-34Z"), 1.6) +
    ding(330, 190, -7, R(-150, -200, 300, 380) + S("M-112,-60h210M-112,-20h224M-112,20h180M-112,60h224M-112,100h120", 3.5)) + ding(560, 210, 24, R(-9, -120, 18, 210) + V([[-9, 90], [9, 90], [0, 122]]) + S("M-9,-96h18", 3.5), 1.4);
  // Hand: schiebt zweimal zu, zieht die zweite auf
  let hand = "";
  if (f > 22 && f < 150) {
    const mitte = [X[0] + B / 2, X[1] + B / 2], schiebt = f < 88, zug = weg(f, 96, 8);
    const y0 = K0 + T - zu1 + 72, y1 = K0 + auf2 + 70, hy = schiebt ? lauf(f, [[22, 760], [44, 0]])[0] + y0 + (f >= 60 ? lauf(f, [[60, 0], [69, 92], [74, 70], [78, 0]])[0] : 0) : lauf(f, [[88, y0 + 6], [94, 640], [104, y1]])[0], hx = schiebt ? mitte[0] : lauf(f, [[88, mitte[0]], [102, mitte[1]]])[0];
    const los = weg(f, 132, 16), q = handZeichnen({ haltung: schiebt && f < 86 ? "flach" : handMischen("flach", "griff", f < 130 ? zug : 1 - weg(f, 130, 6)), ansicht: "ruecken", an: schiebt ? "mittelfinger" : "griff", x: hx, y: (schiebt ? hy + 6 : f < 104 ? hy : y1) + 800 * los, g: .62, dreh: schiebt ? -4 : 3, strich: 7, arm: 2400 });
    hand = q.ganz;
  }
  const alles = lade(0, T - zu1, "a") + lade(1, auf2, "b") + platte + stab(0, T - zu1) + stab(1, auf2);
  return kamera(u, X[f < 100 ? 0 : 1], K0, s, alles + hand + treffer(f, 58, X[0] + B / 2 - 150, K0 + T - 330 + 30, 30, 70, 3, 2.4, 3.6) + treffer(f, 58, X[0] + B / 2 + 150, K0 + T - 330 + 30, 30, 70, 3, -.6, .6) + treffer(f, 82, X[0] - 40, K0 + 20, 16, 60, 4, 2.2, 4) + treffer(f, 82, X[0] + B + 40, K0 + 20, 16, 60, 4, -1, .9), bild(f < 100 ? "a" : "b"));
});
/* ==== 596 Fallblattanzeige ===============================================
   32 Kacheln klappen um wie am Bahnhof. Eine klemmt halb, bis jemand kräftig dagegen klopft. */
const p62blatt = wechsel("p62bl", 214, (f, bild) => {
  const B = 240, T = 270, KC = 5, KR = 2, SCHLAG = 118, ende = 192;
  const auf = (c, r) => 12 + c * 3.4 + r * 2.6 + zufall(c * 7 + r * 13) * 6;
  const teil = (c, r) => {                                       // Fortschritt einer Kachel, 0 bis 1
    if (c === KC && r === KR) { const t = anteil(f, auf(c, r), 6) * .36; if (f < SCHLAG) { const z = f > 96 ? feder(f, 98, 7) * .05 + feder(f, 106, 7) * .06 : 0; return t + (t >= .36 ? .022 * Math.sin(f * 1.9) * Math.exp(-((f - 40) % 26) / 7) : 0) + z; } return .36 + .64 * anteil(f, SCHLAG, 7) ** 2; }
    const t = anteil(f, auf(c, r), 11); return t * t * (3 - 2 * t);
  };
  let fertig = "", klappen = "", offen = 0;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
    const t = teil(c, r), x = c * B, y = r * T, m = y + T / 2;
    if (t <= 0) { offen++; continue; }
    if (t >= 1) { fertig += flaeche(x, y, B, T); continue; }
    offen++; fertig += flaeche(x, y, B, T / 2);
    const k = Math.cos(Math.PI * t), oben = k > 0, a = Math.max(Math.abs(k), .02), id = `p62bl-${c}${r}`;
    klappen += `<g transform="translate(0 ${m}) scale(1 ${a.toFixed(3)}) translate(0 ${-m})">${aus(id, bild(oben ? "a" : "b"), flaeche(x, oben ? y : m, B, T / 2))}</g>` + `<rect x="${x + 2}" y="${r1(oben ? m - a * T / 2 : m)}" width="${B - 4}" height="${r1(a * T / 2)}" fill="none" stroke="${INK}" stroke-width="5"/>`;
  }
  // Fugen laufen von links ein und am Ende wieder hinaus
  const u0 = W * weg(f, 0, 12), u1 = W * weg(f, 150, 22);
  let fugen = ""; for (let r = 0; r < 4; r++) fugen += (r ? `M${r1(u1)},${r * T}H${r1(u0)}` : "") + `M${r1(u1)},${r * T + T / 2}H${r1(u0)}`;
  for (let c = 1; c < 8; c++) if (c * B < u0 && c * B > u1) fugen += `M${c * B},0V${H}`;
  const linien = f > 0 && u1 < W ? S(fugen, 3.5) + [...Array(32)].map((_, i) => { const x = (i % 8) * B, y = (i >> 3) * T + T / 2; return x + 6 < u0 && x > u1 ? R(x - 1, y - 13, 9, 26, WEISS, 3.5) + (x + B < W ? R(x + B - 9, y - 13, 9, 26, WEISS, 3.5) : "") : ""; }).join("") : "";
  // Figur: kommt von rechts, klopft zweimal vorsichtig, dann einmal kräftig
  const X = 1558, Y = 1046, g = 4.3, z = [KC * B + B - 26, KR * T + 196];
  const hebt = [{ winkel: [18, 24] }, { winkel: [62, 88], hand: "faust" }], klopf = d => [{ winkel: [18, 24] }, { zu: [z[0] + d, z[1]], hand: "faust" }];
  const fig = f < 40 || f > 200 ? "" : M.zeichne(spiel(f, { x: 2030, y: Y, g, blick: 270, wer: "kappe", saat: 3, arme: RUHT }, [
    [42, "geh", X, { takt: 5.4, schritt: 23 }], [82, 8, { kopf: { neig: -8 }, brauen: "skeptisch", mund: "schief" }], [90, 6, { arme: hebt }], [96, 3, { arme: klopf(0) }], [99, 5, { arme: klopf(38) }], [104, 3, { arme: klopf(0) }],
    [107, 8, { arme: [{ winkel: [30, 60], hand: "faust" }, { winkel: [38, 128], hand: "faust" }], lehne: -9, brauen: "tief", mund: "gepresst" }], [115, 3, { arme: klopf(-8), lehne: 10, kopf: { neig: 4 } }],
    [122, 9, { arme: klopf(60), lehne: 0, augen: "gross", brauen: "hoch", mund: "klein" }], [132, 9, { arme: [{ zu: [X - 40, Y - 168] }, { zu: [X - 46, Y - 176] }], kopf: { neig: 0 }, augen: "froh", brauen: "keine", mund: "laecheln" }], [141, 4, { arme: [{ zu: [X - 36, Y - 184] }, { zu: [X - 50, Y - 160] }] }], [145, 4, { arme: [{ zu: [X - 44, Y - 160] }, { zu: [X - 42, Y - 184] }] }],
    [149, 9, { blick: 90, arme: RUHT, augen: "punkt" }], [158, "geh", 2040, { takt: 5, schritt: 25 }]]));
  const schlaege = [98, 106].map(a => treffer(f, a, z[0] - 4, z[1], 26, 52, 4, 2.2, 4.1)).join("") + treffer(f, SCHLAG, z[0] - 14, z[1], 34, 92, 7, 1.8, 4.5);
  return (offen ? bild("a") : "") + (offen ? aus("p62bl-f", bild("b"), fertig) : bild("b")) + klappen + linien + fig + schlaege;
});

/* ==== 597 Bild umhängen ==================================================
   Zwei tragen die Szene davon, zwei bringen die nächste. Sie hängt schief, beide legen den Kopf schief. */
const p62umhang = wechsel("p62um", 262, (f, bild) => {
  const s = 0.5, B = 960, T = 540, PX = 480, PY = 128, Y = 936, g = 4.3, LX = 362, RX = 1558, AB = 62, TIEF = 132, WEITE = 1720;
  const o = { von: [LX, Y], bis: [LX + WEITE, Y], g, ab: AB, takt: 4.6, schritt: 29 }, L = M.gang(f, o), dauer = L.dauer, HOCH = AB + dauer;
  const rueck = { von: [RX + WEITE, Y], bis: [RX, Y], g, ab: 0, takt: 4.6, schritt: 29 };
  const D0 = f < AB ? 0 : f >= HOCH ? WEITE : L.x - LX, D1 = D0 - WEITE;
  const wipp = f > AB && f < HOCH ? 5 * Math.sin((f - AB) / 4.6 * Math.PI * 2) : 0;
  const y0 = PY + lauf(f, [[42, 0], [47, -18], [60, TIEF]])[0] + wipp, y1 = PY + lauf(f, [[HOCH + 2, TIEF], [HOCH + 15, -18], [HOCH + 20, 0]])[0] + wipp;
  const HAENGT = HOCH + 20, STUPS = HAENGT + 44, W0 = 6.5, kipp = f < HAENGT + 5 ? 0 : f < STUPS ? W0 * (1 - Math.exp(-(f - HAENGT - 5) / 5) * Math.cos((f - HAENGT - 5) / 4.2)) : W0 * Math.exp(-(f - STUPS) / 4.5) * Math.cos((f - STUPS) / 3.4) * (f < STUPS + 22 ? 1 : 0);
  const gemaelde = (q, d, y, w) => `<g transform="translate(${r1(PX + d)} ${r1(y)})${w ? ` rotate(${w.toFixed(2)} ${B / 2} -60)` : ""}">${bild(q, lage(0, 0, s))}${leiste(0, 0, B, T, 26, INK, WEISS)}</g>`;
  // Träger: links vorwärts, rechts rückwärts; die Hände bleiben am Rahmen
  const griff = (x, y, sd) => [{ zu: [x - sd * 4, y + T - 34], hand: "faust", haelt: true }, { zu: [x + sd * 26, y + T + 22], hand: "offen", haelt: true }];
  const paarung = (nr, d, y) => {
    const alt = nr === 0, hl = PX + d - 24, hr = PX + B + d + 24, geht = f >= AB && f < HOCH;
    const kommt = alt ? anteil(f, 25, 15) : 1 - anteil(f, HAENGT, 14), wl = alt ? "bart" : "locken", wr = alt ? "dutt" : "bob";
    const lg = geht ? M.gang(f, { ...o, von: [LX + (alt ? 0 : -WEITE), Y], bis: [LX + (alt ? WEITE : 0), Y] }) : { x: LX + d, y: Y, beine: fussstand(LX + d, Y, g, 90) };
    const rg = geht ? M.gang(dauer - (f - AB), { ...rueck, von: [RX + (alt ? WEITE : 0), Y], bis: [RX + (alt ? 0 : -WEITE), Y] }) : { x: RX + d, y: Y, beine: fussstand(RX + d, Y, g, 270) };
    const p = (basis, blick, wer, saat, x, sd) => {
      const an = griff(x, y, sd), A = paar(blick, an[0], an[1]).map(z => ({ von: { winkel: [8, 10] }, nach: z, t: M.weich(kommt) }));
      let h = { ...basis, g, blick, wer, saat, arme: A, mund: geht ? "gepresst" : "ruhig", brauen: geht ? "tief" : "keine", lid: M.lid(f, saat) };
      if (!alt && f >= HAENGT) {
        const schau = weg(f, HAENGT + 16, 12) * (1 - weg(f, STUPS + 6, 10)), stoss = sd > 0 ? 0 : 1, hin = stoss * M.weich(anteil(f, STUPS - 12, 11)) * (1 - M.weich(anteil(f, STUPS + 5, 12)));
        h = { ...h, kopf: { neig: (sd > 0 ? 1 : -1) * 15 * schau }, seh: [.8, -.3], brauen: schau > .3 ? "skeptisch" : "keine", mund: schau > .3 ? "schief" : f > STUPS + 8 ? "laecheln" : "ruhig", lehne: 7 * hin };
        if (stoss && f >= STUPS - 12) h.arme = paar(blick, { von: { winkel: [8, 10] }, nach: { zu: [PX + B + 22, PY + T - 20 + 40 * (f < STUPS ? 1 : 0)], hand: "offen" }, t: hin }, { winkel: [8, 10] });
      }
      return M.zeichne(h);
    };
    return p(lg, 90, wl, 3 + nr, hl, 1) + p(rg, 270, wr, 7 + nr, hr, -1);
  };
  const nagel = K(960, PY - 60, 8, INK, 0) + S(`M960,${PY - 60}l0,14`, 5);
  const raum = boden(70, 1850, Y, 120) + nagel;
  const altDa = D0 < WEITE, neuDa = D1 > -WEITE;
  const seil = (d, y, w) => { const an = Math.abs(d) < 1 && Math.abs(y - PY) < 20; return an ? `<g${w ? ` transform="rotate(${w.toFixed(2)} 960 ${r1(y - 60)})"` : ""}>${S(`M${PX + 250},${r1(y - 26)}L960,${r1(y - 58)}L${PX + B - 250},${r1(y - 26)}`, 3.5)}</g>` : ""; };
  const alles = raum + (altDa ? seil(D0, y0, 0) + gemaelde("a", D0, y0, 0) : "") + (neuDa ? seil(D1, y1, kipp) + gemaelde("b", D1, y1, kipp) : "") + (altDa ? paarung(0, D0, y0) : "") + (neuDa ? paarung(1, D1, y1) : "") + treffer(f, STUPS, PX + B + 30, PY + T + 14, 18, 52, 4, -.4, 1.3);
  const ZU = STUPS + 24, u = f < 100 ? weg(f, 6, 30) : 1 - weg(f, ZU, 30);
  return kamera(u, PX, PY, s, alles, bild(f < 100 ? "a" : "b"));
});
/* ==== 598 Ein Stockwerk tiefer ===========================================
   Zwischen den beiden Szenen liegt die Zwischendecke: Estrich, Beton, Lüftung, Rohre, Kabel, eine vergessene Tasse und einer, der sie sucht. */
const p62stock = wechsel("p62st", 186, (f, bild) => {
  const O = H, T = 1000, y0 = (O - 40) * M.weich((f - 2) / 44) + (T + 40) * M.weich((f - 88) / 60), ruck = 6 * feder(f, 44, 10);
  let zw = R(-20, O, W + 40, 28) + S([...Array(9)].map((_, i) => `M${120 + i * 215},${O}v28`).join(""), 3.5) + R(-20, O + 28, W + 40, 34) + R(-20, O + 62, W + 40, 128, RP);
  zw += [...Array(16)].map((_, i) => V(brocken(11 + 9 * zufall(i + 4), i * 3 + 2).map(([a, b]) => [40 + i * 122 + 50 * zufall(i) + a, O + 98 + 56 * zufall(i * 7) + b]), WEISS, 3.5)).join("") + [...Array(8)].map((_, i) => K(130 + i * 240, O + 164, 9, INK, 0)).join("");
  const U = O + T, D0 = U - 62;                                  // abgehängte Decke
  zw += [230, 690, 1220, 1760].map(x => S(`M${x},${O + 190}V${D0}`, 3.5) + R(x - 14, O + 190, 28, 14, WEISS, 3.5)).join("");
  zw += R(-20, D0, W + 40, 34) + S([...Array(8)].map((_, i) => `M${-10 + i * 265},${D0}v34`).join(""), 3.5) + R(-20, D0 + 34, W + 40, 28, RP);
  // Lüftungsrohr mit Knick nach unten und Gitter
  const rohr = (x, y, b, h) => R(x, y, b, h) + S(`M${x},${y + h * .22}h${b}`, 3.5);
  zw += rohr(-20, O + 268, 1000, 150) + [90, 330, 570, 810].map(x => R(x - 11, O + 258, 22, 170)).join("") + D(`M980,${O + 268}h70q80,0 80,80V${D0 - 40}H980Z`) + S(`M1000,${O + 418}h112M980,${O + 520}h150`, 3.5) + R(958, D0 - 62, 194, 24) + R(976, D0 - 38, 158, 38);
  // Wasserrohre mit Ventil, darunter steht seit Langem ein Eimer
  zw += [500, 556].map(y => R(-20, O + y, 1000, 30)).join("") + S(`M-20,${O + 510}H980M-20,${O + 566}H980`, 3.5) + R(520, O + 548, 60, 46) + S(`M550,${O + 548}v-30M516,${O + 516}h68`, 9) + R(300, O + 548, 34, 46);
  const tropf = (f * 1.0 + 8) % 34, ty = O + 598 + tropf * tropf * .235;
  zw += D(`M262,${D0 - 122}H396L378,${D0}H280Z`) + S(`M262,${D0 - 122}q67,-74 134,0`, 3.5) + (ty < D0 - 116 ? G(317, ty, D("M0,-14Q11,4 0,10Q-11,4 0,-14Z", WEISS, 3.5)) : "") + (tropf > 30 ? S(`M304,${D0 - 132}l-12,-14M330,${D0 - 132}l12,-14`, 3.5) : "");
  // Kabel hängen durch, eines endet im Nichts
  const sack = (a, b, y, t) => `M${a},${O + y}Q${(a + b) / 2},${O + y + t} ${b},${O + y}`;
  zw += [0, 14, 28].map(i => S(`${sack(690, 1220, 206 + i * .5, 40 + i * 2)}${sack(1220, 1760, 206 + i * .5, 60 + i * 2)}${sack(1760, 2100, 206 + i * .5, 40 + i * 2)}${sack(230, 690, 204 + i * .3, 24 + i)}${sack(-60, 230, 204 + i * .3, 20 + i)}`, 5)).join("");
  const pendel = 6 * Math.sin(f / 9);
  zw += `<g transform="rotate(${pendel.toFixed(1)} 1700 ${O + 250})">` + S(`M1700,${O + 250}q-30,70 0,150t0,120`, 5) + G(1700, O + 520, R(-20, 0, 40, 46) + R(-14, 46, 8, 22, WEISS, 3.5) + R(6, 46, 8, 22, WEISS, 3.5)) + "</g>";
  // Die Tasse steht seit Jahren auf dem Rohr
  const tx = 730, tasse = G(tx, D0, S("M34,-54h12q14,0 14,17t-14,17h-12", 5) + D("M-34,-66H34V-12Q34,0 20,0H-20Q-34,0 -34,-12Z", INK) + S("M-14,-66L-30,-100", 5) + S("M-31,-24H31", 3.5, WEISS), 0, 1.55) + S(`M${tx - 120},${D0 - 6}h34M${tx + 86},${D0 - 6}h46M${tx + 104},${D0 - 18}h16`, 3.5);
  // Handwerker: sucht, sieht die Kamera, zeigt die leeren Hände
  const X = 1430, g = 4.4, Y = D0 + 2;
  const fig = M.zeichne(spiel(f, { x: X, y: Y, g, blick: 90, wer: "beanie", saat: 5, arme: paar(90, { zu: [X + 38, Y - 392], hand: "offen", lage: "vorn" }, { winkel: [14, 30] }), brauen: "skeptisch", mund: "schief", seh: [.8, 0] }, [
    [34, 9, { seh: [.4, -.4], kopf: { neig: 8 } }], [48, 9, { arme: [{ winkel: [14, 20] }, { winkel: [14, 20] }], kopf: { neig: 0 } }], [54, 11, { blick: 0, ...STAUNT, seh: [0, 0] }],
    [74, 9, { arme: [{ winkel: [38, 96], hand: "offen" }, { winkel: [38, 96], hand: "offen" }], kopf: { neig: 9 }, brauen: "sorge", augen: "punkt", mund: "schief" }], [102, 20, { seh: [0, -.8] }]]));
  const fein = feinInFahrt(f, [[14, 34], [100, 134]], 0.2), rest = (y0 < H ? bild("a", "", fein) : "") + (y0 > O + T - H ? bild("b", lage(0, U), fein) : "");
  return `<g transform="translate(0 ${r1(-y0 - ruck)})">${rest}${y0 > 0 && y0 < U ? duenner(zw, fein, 5) + tasse + duenner(fig, Math.max(fein, 0.5), 6) : ""}</g>`;
});

/* ==== 599 Tapetenwechsel =================================================
   Drei Bahnen: Die erste zieht die Figur ab, die zweite auch, die dritte fällt ihr auf den Kopf. */
const p62tapete = wechsel("p62ta", 252, (f, bild) => {
  const B = 640, Y = 1048, g = 4.3, HAND = 770, GEH = { takt: 5.2, schritt: 25 };
  // Bahn i: löst sich oben, wird gegriffen, gezogen, rutscht ab. Rückgabe: Höhe der Falte
  const zeit = [[6, 30, 40, 50, 64], [68, 92, 105, 114, 128], [140, 160, 160, 160, 174]];
  const falte = i => { const [a, b, c, d, e] = zeit[i]; return f < a ? 0 : f < b ? 350 * M.weich((f - a) / (b - a)) + (i < 2 ? 10 * feder(f, b - 6, 16) : 0) : f < c ? 350 : f < d ? mische(350, 505, M.weich((f - c) / (d - c))) : f < e ? 505 + (H + 40 - 505) * ((f - d) / (e - d)) ** 2 : H + 40; };
  let vorne = "", klapp = "", alt = "";
  const lappen = i => {
    const x = i * B, y = falte(i), [, b, , d] = zeit[i], zug = i < 2 ? weg(f, b + 2, 10) * (1 - weg(f, d, 8)) : 0, l = y, s = 9 * Math.sin(f / 5 + i) * (1 - zug), u = y + l, tief = 34 * zug;
    return `<path d="M${x + 1},${r1(y)}H${x + B - 1}C${r1(x + B - 6 + s)},${r1(y + l * .4)} ${r1(x + B - 4 - s)},${r1(y + l * .7)} ${r1(x + B - 10 + s - 120 * zug)},${r1(u - 20)}Q${r1(x + B * .62)},${r1(u + 22 + tief)} ${r1(x + B * .36)},${r1(u + tief)}T${r1(x + 12 + s + 60 * zug)},${r1(u - 8)}C${r1(x + 8 - s)},${r1(y + l * .7)} ${r1(x + 6 + s)},${r1(y + l * .4)} ${x + 1},${r1(y)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
      `<rect x="${x + 1}" y="${r1(y)}" width="${B - 2}" height="34" fill="${RP}" stroke="${INK}" stroke-width="5"/>` + S([.28, .52, .74].map(q => `M${r1(x + B * q)},${r1(y + 60)}q${r1(8 + s)},${r1(l * .25)} ${r1(-6 * q)},${r1(Math.max(l * .55 - 40, 0))}`).join(""), 3.5) + (y > 60 ? S(`M${x + 1},${r1(y + 34)}V${H}M${x + B - 1},${r1(y + 34)}V${H}`, 3.5) : "");
  };
  for (let i = 0; i < 3; i++) { const y = falte(i); if (y < H) alt += flaeche(i * B, y, B, H - y); if (y > 0 && y < H + 40) klapp += lappen(i); }
  // Figur vor der Wand
  const x1 = 210, x2 = x1 + B, x3 = x2 + B, hand = (x, y) => paar(90, { zu: [x + 104, y], hand: "faust", haelt: true }, { zu: [x + 116, y - 34], hand: "faust", haelt: true }), hoch = { arme: hand(x1, HAND - 88), kopf: { neig: -6 } }, Q = 160;
  const p = spiel(f, { x: -120, y: Y, g, blick: 90, wer: "schwanz", saat: 4, arme: RUHT, mund: "laecheln" }, [
    [2, "geh", x1, GEH], [32, 8, { arme: hand(x1, 690) }], [41, 9, { arme: hand(x1, 850), lehne: 14, huefte: [-3, 5], mund: "gepresst", brauen: "tief" }], [52, 9, { arme: RUHT, lehne: 0, huefte: [0, 0], mund: "laecheln", brauen: "keine" }],
    [62, "geh", x2, GEH], [99, 7, { arme: hand(x2, 690) }], [106, 8, { arme: hand(x2, 850), lehne: 14, huefte: [-3, 5], mund: "gepresst", brauen: "tief" }], [115, 8, { arme: RUHT, lehne: 0, huefte: [0, 0], mund: "froh", brauen: "keine" }],
    [123, "geh", x3, GEH], [Q - 5, 5, { kopf: { neig: -14 }, seh: [.3, -1], ...STAUNT }], [Q + 1, 4, { arme: paar(90, { winkel: [60, 70], hand: "offen" }, { winkel: [70, 80], hand: "offen" }), lehne: -5 }]]);
  // Unter der Bahn: Tuch über der Figur, nur die Füße schauen heraus
  const SITZT = Q + 8;
  const tuch = (h, z) => { const k = M.stelle(h).kopf, x = h.x, u = Y - 62, w = 5 * Math.sin(z), a = 128, o = k[1] - 74; return D(`M${r1(k[0] - 10)},${r1(o)}C${r1(k[0] + 58)},${r1(o - 4)} ${r1(k[0] + 82)},${r1(o + 50)} ${r1(x + 84)},${r1(o + 150)}C${r1(x + 92)},${r1(o + 230)} ${r1(x + a - 14 + w)},${r1(u - 60)} ${r1(x + a + w)},${r1(u)}q-30,16 -58,2t-62,4t-66,-2t-68,-4C${r1(x - a + 10 + w)},${r1(u - 80)} ${r1(x - 98)},${r1(o + 230)} ${r1(x - 90)},${r1(o + 150)}C${r1(k[0] - 86)},${r1(o + 44)} ${r1(k[0] - 66)},${r1(o + 2)} ${r1(k[0] - 10)},${r1(o)}Z`) + S(`M${r1(k[0] - 30)},${r1(o + 96)}Q${r1(x - 52)},${r1(o + 200)} ${r1(x - 74 + w)},${r1(u - 30)}M${r1(k[0] + 44)},${r1(o + 110)}Q${r1(x + 50)},${r1(o + 210)} ${r1(x + 66 + w)},${r1(u - 40)}M${r1(x - 6)},${r1(o + 190)}Q${r1(x - 2)},${r1(o + 260)} ${r1(x + 6 + w)},${r1(u - 24)}`, 3.5); };
  let fig = "";
  if (f < SITZT) fig = M.zeichne(p) + (f > Q ? lappen(2) : "");
  else {
    const h = spiel(f, { x: x3, y: Y, g, blick: 90, saat: 4, arme: RUHT }, [[SITZT, 4, { lehne: -7 }], [SITZT + 5, 5, { lehne: 8 }], [SITZT + 11, 5, { lehne: -6 }], [SITZT + 18, 6, { lehne: 0 }], [SITZT + 27, "geh", 2140, { takt: 4.6, schritt: 21 }]]);
    fig = f < 234 ? M.zeichne({ ...h, arme: RUHT }) + tuch(h, f / 3) : "";
  }
  return bild("b") + (alt ? aus("p62ta-c", bild("a"), alt) : "") + [1, 2].map(i => falte(i) < H && falte(i - 1) > falte(i) ? S(`M${i * B},${r1(falte(i))}V${Math.min(H, r1(falte(i - 1)))}`, 5) : "").join("") + klapp + fig;
});

/* ==== 600 Wäscheleine ====================================================
   Die Szenen hängen als Laken an der Leine. Dazwischen hängt noch jemand. */
const p62leine = wechsel("p62le", 196, (f, bild) => {
  const s = 0.42, B = W * s, T = H * s, X = 556, L = 176, O = L + 14, Y = 962, WEITE = B + 420, AB = 40;
  const zugweg = f => WEITE * (.36 * M.weich(anteil(f, AB, 28)) + .36 * M.weich(anteil(f, AB + 29, 28)) + .28 * M.weich(anteil(f, AB + 58, 28))), D0 = zugweg(f), AN = AB + 92;
  const u = f < 80 ? weg(f, 6, 32) : 1 - weg(f, AN + 8, 32), wind = Math.min(anteil(f, 8, 22), 1 - anteil(f, AN - 10, 18)), v = (zugweg(f + 1) - zugweg(f - 1)) / 2;
  // Laken in sechs waagerechten Streifen, die nach unten stärker auswehen
  const KL = L - 12 - 24 * (1 - Math.min(u * 2.5, 1)), klammer = x => R(x - 7, KL, 14, 40, WEISS, 3.5) + S(`M${x},${KL}v40`, 3.5);
  const laken = (q, x) => {
    if (x < -B - 60 || x > W + 60) return "";
    const N = 7, h = T / N, off = [...Array(N + 1)].map((_, i) => wind * (i / N) ** 1.4 * (13 * Math.sin(f / 8 - i * .8 + x / 700) + v * .9)), r = i => [x + off[i], O + i * h];
    let t = ""; for (let i = 0; i < N; i++) { const k = (off[i + 1] - off[i]) / h; t += aus(`p62le-${q}${i}`, bild(q, `matrix(${s} 0 ${(k * s).toFixed(5)} ${s} ${r1(x + off[i] - k * i * h)} ${O})`), `<polygon points="${ecken([[r(i)[0], r(i)[1] - .6], [r(i)[0] + B, r(i)[1] - .6], [r(i + 1)[0] + B, r(i + 1)[1]], [r(i + 1)[0], r(i + 1)[1]]])}"/>`); }
    const rand = [...Array(N + 1)].map((_, i) => r(i)), w = 2.5;
    return t + `<polygon points="${ecken([...rand.map(([a, b], i) => [a - w, b + (i === N ? w : i ? 0 : -w)]), ...rand.reverse().map(([a, b], i) => [a + B + w, b + (i === 0 ? w : i === N ? -w : 0)])])}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + [.06, .5, .94].map(q => klammer(x + B * q)).join("");
  };
  const mast = (x, sd) => R(x - 13, L - 40, 26, Y - L + 40) + R(x - 74, L - 52, 148, 20) + K(x + sd * 0, L, 24) + K(x, L, 7, INK, 0);
  const MX = 330, kurbel = PI2 * D0 / WEITE * 3, KY = Y - 236, kx = MX + 46 * Math.cos(kurbel), ky = KY + 46 * Math.sin(kurbel);
  // Figur am Mast kurbelt
  const FX = 222, g = 4.1, dreht = f > AB - 4 && f < AN, p = { x: FX, y: Y, g, blick: 90, wer: "zoepfe", saat: 6, beine: fussstand(FX, Y, g, 90), lehne: 8 + 5 * Math.cos(kurbel) * (dreht ? 1 : .4), huefte: [0, 2.5 + 2 * Math.sin(kurbel)], arme: paar(90, { zu: [kx - 4, ky], hand: "faust", haelt: true }, { zu: [kx + 16, ky], hand: "faust", haelt: true }), mund: dreht ? "gepresst" : "laecheln", brauen: dreht ? "tief" : "keine", lid: M.lid(f, 6) };
  // Wer hängt da? An beiden Händen angeklammert, Körper und Beine schwingen nach
  const HX = X + B + 300 - D0, sw = 5 * Math.sin(f / 7) * wind - Math.min(v * .5, 11), gh = 3.9, hy = L + 4 + 89.5 * gh;
  const drehp = ([x, y], w) => { const a = w * Math.PI / 180, dx = x - HX, dy = y - L; return [HX + dx * Math.cos(a) - dy * Math.sin(a), L + dx * Math.sin(a) + dy * Math.cos(a)]; };
  const fuss = [-1, 1].map(sd => ({ fuss: drehp([HX + sd * 8 * gh, hy], sw * .7 + sd * 2 * Math.sin(f / 5)) }));
  const haengt = HX > -200 && HX < W + 200 ? `<g transform="rotate(${sw.toFixed(2)} ${r1(HX)} ${L})">${M.zeichne({ x: HX, y: hy, g: gh, blick: 0, wer: "brille", saat: 9, beine: fuss, lehne: 0, kopf: { neig: -sw * .5 }, arme: [-1, 1].map(sd => ({ zu: drehp([HX + sd * 94, L + 12], -sw), hand: "faust", haelt: true })), augen: "punkt", brauen: "sorge", mund: Math.abs(HX - 960) < 420 ? "schief" : "klein", seh: [HX > 960 ? -.6 : .4, .2], lid: M.lid(f, 9) })}</g>` + klammer(HX - 94) + klammer(HX + 94) : "";
  const leine = S(`M-40,${L}H${W + 40}`, 5) + S(`M${MX + 6},${L + 24}V${KY}M${MX - 6},${L + 24}V${KY}`, 3.5);
  const himmel = wolke(1500, 130 - 60, 240, 1) + wolke(250, 92, 170, 0) + wolke(1040, 60, 150, 2);
  const alles = himmel + boden(60, 1860, Y, 100) + leine + laken("a", X - D0) + laken("b", X + WEITE - D0) + haengt + mast(MX, 0) + mast(1780, 0) + K(MX, KY, 34) + stange([MX, KY], [kx, ky], 12) + K(kx, ky, 11, WEISS) + K(MX, KY, 8, INK, 0) + M.zeichne(p);
  return kamera(u, X, O, s, alles, bild(f < 80 ? "a" : "b"));
});
/* ==== 601 Die Kamera stolpert ============================================
   Zwei Kulissen stehen im Studio nebeneinander. Die Kamera bleibt am Kabel hängen, liegt am Boden und wird wieder aufgehoben. */
const p62kamera = wechsel("p62ka", 170, (f, bild) => {
  const E = 1080, BX = 2760, X1 = 2040, X2 = 2500, Y = E + 26, FALL = 38, HEBT = 92;
  const cx = lauf(f, [[4, 960], [14, 1010], [22, 1130], [FALL, 2262], [HEBT, 2262], [HEBT + 40, BX + 960]])[0], cy = lauf(f, [[14, 540], [22, 500], [FALL, 800], [HEBT, 800], [HEBT + 40, 540]])[0] + 9 * feder(f, FALL, 8);
  let w = f < 14 ? -2.5 * M.weich((f - 6) / 8) : f < 22 ? mische(-2.5, 7, M.weich((f - 14) / 8)) : f < FALL ? 7 + 77 * ((f - 22) / (FALL - 22)) ** 2 : f < HEBT ? 84 - 11 * Math.abs(feder(f, FALL, 16)) * 1.4 : mische(84, 0, M.weich(anteil(f, HEBT, 38))) - 5 * Math.sin(Math.PI * anteil(f, HEBT + 18, 20));
  const z = lauf(f, [[14, 1], [FALL, 1.12], [HEBT, 1.12], [HEBT + 36, 1]])[0]; if (f <= 4) w = 0;
  // Kulisse: bemalte Wand mit Kante, hinten eine Stütze
  const fein = feinInFahrt(f, [[16, 36], [HEBT + 6, HEBT + 30]], 0.22, 8);
  const wand = (q, x, sd) => { const k = sd > 0 ? x + W : x; return V([[k, 420], [k + sd * 210, E], [k + sd * 176, E], [k, 500]]) + stange([k, 900], [k + sd * 172, 900], 14) + R(sd > 0 ? k + 2.5 : k - 24.5, -120, 22, E + 120) + bild(q, lage(x, 0), fein) + S(`M${x - 2.5},-120V${E}M${x + W + 2.5},-120V${E}M${x},-2.5H${x + W}`, 5) + R(sd > 0 ? k + 130 : k - 214, E - 34, 84, 34); };
  const studio = `<rect x="-900" y="-900" width="6600" height="3200" fill="${PAPIER}"/>` + V([[-900, E], [5700, E], [5700, 1640], [-900, 1640]]) + S(`M-900,1120H5700`, 3.5) + S([...Array(20)].map((_, i) => `M${1000 + i * 150},1120V1640`).join(""), 3.5 * fein);
  // Scheinwerfer auf Stativ, sein Kabel liegt quer über dem Weg
  const SX = 2610, licht = stange([SX, 420], [SX, 1000], 16) + stange([SX, 980], [SX - 92, 1110], 12) + stange([SX, 980], [SX + 74, 1110], 12) + stange([SX, 980], [SX, 1126], 12) + G(SX, 380, V([[-60, -58], [66, -74], [66, 74], [-60, 58]], INK) + S("M-28,-44V44M4,-48V48", 5, WEISS) + R(-104, -40, 44, 80, INK) + S("M66,-74L104,-112M66,74L104,112", 5) + V([[66, -74], [104, -112], [104, 112], [66, 74]], RP), 168);
  const zug = f < 14 ? 0 : 1 - Math.exp(-(f - 14) / 10), kabel = d => `M${SX},1126C${SX - 90},1230 ${X2 + 60},1250 ${X2 - 60},1196S${X1 + 150},${r1(1150 - 40 * zug)} ${X1 + 60},${r1(1176 - 30 * zug)}S${X1 - 120},1250 ${X1 - 300},1210S1500,1300 1200,1240`, strippe = `<path d="${kabel(0)}" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>`;
  // Zwei vom Team: Eine erschrickt, einer beugt sich zur Kamera
  const g = 6.2, a = M.zeichne(spiel(f, { x: X1, y: Y + 40, g, blick: 90, wer: "knoten", saat: 2, arme: RUHT, mund: "ruhig" }, [
    [16, 7, { arme: [{ winkel: [70, 60], hand: "offen" }, { winkel: [96, 40], hand: "offen" }], lehne: 9, ...STAUNT }], [FALL + 4, 10, { blick: 45, lehne: 0, arme: [{ winkel: [30, 118], hand: "offen" }, { winkel: [30, 118], hand: "offen" }], kopf: { neig: 8 } }], [FALL + 22, 10, { seh: [.3, .7], brauen: "sorge", mund: "klein" }], [HEBT + 2, 12, { arme: RUHT, seh: [.6, .2], mund: "schief" }]]));
  const b = M.zeichne(spiel(f, { x: X2, y: Y + 40, g, blick: 270, wer: "kappe", saat: 7, arme: RUHT, mund: "ruhig" }, [
    [18, 7, { brauen: "hoch", augen: "gross", mund: "o" }], [FALL + 10, 14, { kopf: { neig: 14 }, lehne: 13, huefte: [3, 2], kruemme: 8, arme: [{ winkel: [40, 14], hand: "offen" }, { winkel: [30, 20], hand: "offen" }], brauen: "skeptisch", mund: "schief", seh: [.8, .4] }], [FALL + 32, 10, { arme: [{ winkel: [74, 6], hand: "offen" }, { winkel: [66, 10], hand: "offen" }], mund: "laecheln", brauen: "keine", augen: "punkt" }], [HEBT + 2, 14, { lehne: 0, kruemme: 0, huefte: [0, 0], kopf: { neig: 0 }, arme: [{ winkel: [96, 30], hand: "offen" }, { winkel: [30, 20] }] }]]));
  const marke = S("M2262,1216l44,44m0,-44l-44,44", 9);
  return `<g transform="translate(960 540) scale(${z.toFixed(4)}) rotate(${(-w).toFixed(2)}) translate(${r1(-cx)} ${r1(-cy)})">${studio}${wand("a", 0, 1)}${wand("b", BX, -1)}${licht}${marke}${strippe}${b}${a}</g>`;
});

/* ==== 602 Schneekugel ====================================================
   Die Szene steht in einer Schneekugel. Nach dem Schütteln liegt der Schnee wieder ruhig, nur steht nichts mehr, wo es war. */
const p62kugel = wechsel("p62ku", 226, (f, bild) => {
  const s = 0.62, RG = 382, CX = 800, CY = 448, PX = CX - 960 * s, PY = CY - 500 * s, Y = 950, S1 = 58, S2 = 82, TAUSCH = 100;
  const u = f < 110 ? weg(f, 6, 32) : 1 - weg(f, 174, 34);
  // Kugel schaukelt um ihren Fuß
  const kipp = f < S1 ? 0 : f < S2 ? -7 * Math.sin((f - S1) / 24 * Math.PI * 2 * .98) * Math.exp(-(f - S1) / 40) : (t => -17 * Math.sin(t / 25 * Math.PI * 2) * Math.exp(-t / 24))(f - S2);
  const rand = mische(920, RG, u), dicht = Math.min(anteil(f, S2 + 2, 14), 1 - anteil(f, TAUSCH + 6, 18)), wirbelt = weg(f, S1, 26);
  let schnee = "";
  for (let i = 0; i < 230; i++) {
    const z = q => zufall(i * 11 + q), legt = 118 + 48 * z(1), da = wirbelt * (1 - M.weich((f - legt + 26) / 26));
    if (da <= 0 || f < S1 + 14 * z(6)) continue;
    const a = PI2 * z(2) + f * (.09 + .07 * z(3)) * (z(4) > .3 ? 1 : -1), r = (RG - 16) * Math.sqrt(z(5)) * (.88 + .12 * Math.sin(f / 9 + i)), ruhe = [CX + (z(2) - .5) * 520, CY + RG - 90 + 20 * z(3)];
    const x = mische(ruhe[0], CX + r * Math.cos(a), da), y = mische(ruhe[1], CY + r * Math.sin(a) * .94, da), g = (7 + 8 * z(6)) * (.5 + .5 * Math.min(da * 3, 1)) + 54 * dicht * (.55 + .45 * z(8));
    schnee += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(g)}"/>`;
  }
  schnee = schnee ? `<g fill="${WEISS}" stroke="${INK}" stroke-width="3.5">${schnee}</g>` : "";
  const liegt = 1 - .75 * wirbelt * (1 - weg(f, 132, 34)), hy = CY + RG - 78 * u * (.35 + .65 * liegt) + 300 * (1 - u), decke = D(`M${CX - 460},${r1(hy + 16)}q90,-30 190,-10t210,-8t200,6t220,-2V${CY + RG + 400}H${CX - 460}Z`);
  const innen = bild(f < TAUSCH ? "a" : "b", lage(PX, PY, s)) + (u > .02 ? decke : "") + schnee;
  const glas = `<circle cx="${CX}" cy="${CY}" r="${r1(rand + 2.5)}" fill="none" stroke="${INK}" stroke-width="5"/>` + S(`M${r1(CX - rand * .87)},${r1(CY - rand * .24)}A${r1(rand * .9)},${r1(rand * .9)} 0 0 1 ${r1(CX - rand * .56)},${r1(CY - rand * .7)}M${r1(CX - rand * .46)},${r1(CY - rand * .77)}l${r1(rand * .05)},${r1(-rand * .025)}`, 9);
  const fy = CY + RG, fuss = D(`M${CX - 250},${fy - 64}Q${CX},${fy + 20} ${CX + 250},${fy - 64}L${CX + 306},${Y - 14}Q${CX},${Y + 26} ${CX - 306},${Y - 14}Z`, INK) + S(`M${CX - 262},${fy - 30}Q${CX},${fy + 56} ${CX + 262},${fy - 30}`, 3.5, WEISS) + R(CX - 70, fy + 40, 140, 42, WEISS, 3.5);
  const kugel = `<g transform="rotate(${kipp.toFixed(2)} ${CX} ${Y})"><circle cx="${CX}" cy="${CY}" r="${r1(rand)}" fill="${PAPIER}"/>${aus("p62ku-c", innen, `<circle cx="${CX}" cy="${CY}" r="${r1(rand)}"/>`)}${glas}${u > 0 ? fuss : ""}</g>`;
  // Figur stößt zweimal an und staunt über das Ergebnis
  const g = 4.4, X = 1252, an = a => { const q = kipp * Math.PI / 180, x = CX + RG * Math.cos(a) + 6, y = CY + RG * Math.sin(a); return [CX + (x - CX) * Math.cos(q) - (y - Y) * Math.sin(q), Y + (x - CX) * Math.sin(q) + (y - Y) * Math.cos(q)]; };
  const druck = paar(270, { zu: an(.66), hand: "offen" }, { zu: an(.56), hand: "offen" }), bereit = paar(270, { winkel: [30, 106], hand: "offen" }, { winkel: [36, 100], hand: "offen" });
  const p = spiel(f, { x: X, y: Y, g, blick: 270, wer: "dutt", saat: 8, arme: RUHT, mund: "laecheln" }, [
    [40, 10, { arme: bereit, kopf: { neig: -5 }, seh: [.6, -.3] }], [S1 - 4, 5, { arme: druck, lehne: 13 }], [S1 + 6, 9, { arme: bereit, lehne: -5 }], [S2 - 5, 6, { arme: druck, lehne: 21, huefte: [-4, 3], mund: "gepresst", brauen: "tief" }], [S2 + 5, 9, { arme: bereit, lehne: -8, huefte: [0, 0], ...STAUNT }],
    [S2 + 20, 12, { lehne: 0, arme: paar(270, { winkel: [16, 20] }, { winkel: [16, 20] }) }], [130, 9, { arme: paar(270, { winkel: [30, 100], hand: "offen" }, { winkel: [36, 96], hand: "offen" }), mund: "schief", brauen: "sorge", kopf: { neig: 6 } }], [146, 11, { blick: 450, arme: RUHT, kopf: { neig: 0 }, mund: "gepresst", augen: "punkt", brauen: "keine" }], [157, "geh", 1590, { takt: 5, schritt: 25 }]]);
  const hier = boden(150, 1770, Y, 100);
  return kamera(u, PX, PY, s, hier + kugel + M.zeichne(p) + treffer(f, S1, ...an(.6), 20, 56, 5, -1.6, 1.2) + treffer(f, S2, ...an(.6), 26, 84, 6, -1.6, 1.2), bild(f < 110 ? "a" : "b"));
}, { bild: "buero", zu: "p62-buero" });
/* ==== 603 Aufziehschlüssel ===============================================
   Die Szene ist ein Blechspielzeug. Es wird langsamer, bleibt stehen, jemand zieht es auf, und alles rattert weiter. */
const p62schluessel = (() => {
  const s = 0.56, B = W * s, T = H * s, PX = 176, PY = 168, Y = 930, STEHT = 88, DREH = 122, LOS = 176, g = 4.4, X = 1546, KX = PX + B + 128, KY = 632;
  // Gang des Werks: Tempo und aufgelaufener Weg
  const tempo = f => f < STEHT ? Math.min(f / 14, 1) * (1 - f / STEHT) ** .9 : f < LOS ? 0 : 1.15 * Math.min((f - LOS) / 4, 1) * (1 - anteil(f, LOS + 20, 24));
  const LAUF = [0]; for (let f = 1; f < 260; f++) LAUF[f] = LAUF[f - 1] + tempo(f);
  const w = wechsel("p62sc", 236, (f, bild) => {
    const m = LAUF[Math.floor(f)], q = tempo(f), u = f < 100 ? weg(f, 5, 32) : 1 - weg(f, LOS + 14, 34);
    const fx = f >= STEHT && f < STEHT + 14 ? 9 * feder(f, STEHT, 10) : 0, x = 26 * Math.sin(m / 4.2) * Math.min(q * 1.6, 1) + fx, hub = 9 * Math.abs(Math.sin(m / 2.1)) * Math.min(q * 1.5, 1), kipp = 1.5 * Math.sin(m / 4.2 + .8) * Math.min(q * 1.5, 1);
    // Der Schlüssel läuft zurück, beim Aufziehen vorwärts in drei halben Drehungen
    const schub = i => M.weich(anteil(f, DREH + i * 17, 13)), halb = schub(0) + schub(1) + schub(2), dreh = Math.PI / 2 + (m - LAUF[STEHT]) * .19 - halb * Math.PI;
    const c = Math.sin(dreh), sch = (() => {
      const h = Math.max(Math.abs(c), .1), fl = sd => D(`M-13,0C-40,${r1(sd * 30 * h)} -52,${r1(sd * 70 * h)} -44,${r1(sd * 98 * h)}C-34,${r1(sd * 126 * h)} 34,${r1(sd * 126 * h)} 44,${r1(sd * 98 * h)}C52,${r1(sd * 70 * h)} 40,${r1(sd * 30 * h)} 13,0Z`, INK) + `<ellipse cx="0" cy="${r1(sd * 76 * h)}" rx="17" ry="${r1(22 * h)}" fill="${PAPIER}" stroke="${INK}" stroke-width="5"/>`;
      return stange([-KX + PX + B + 22, 0], [-10, 0], 30) + R(-KX + PX + B + 24, -32, 22, 64) + fl(1) + fl(-1) + R(-17, -21, 34, 42, INK);
    })();
    const RY = PY + T + 62, rad = (rx, i) => G(rx, RY + 38, K(0, 0, 50, INK) + K(0, 0, 30, WEISS, 3.5) + S("M-30,0H30M0,-30V30", 3.5) + K(0, 0, 8, INK, 0), x * 1.15);
    const kasten = `<g transform="translate(${r1(x)} ${r1(-hub)}) rotate(${kipp.toFixed(2)} ${PX + B / 2} ${Y})">` + G(KX, KY, sch) + bild("a", lage(PX, PY, s)) + leiste(PX, PY, B, T, 30) + R(PX - 40, PY + T + 30, B + 80, 34) + [[-15, -15], [B + 15, -15], [-15, T + 15], [B + 15, T + 15]].map(([a, b]) => K(PX + a, PY + b, 6, INK, 0)).join("") + "</g>" + `<g transform="translate(${r1(x)} 0)">${[PX + 120, PX + B - 120].map(rad).join("")}</g>`;
    const boden_ = boden(50, 1870, Y + 8, 100);
    // Figur: kommt, stutzt, dreht dreimal, lässt los
    const i = Math.min(Math.max(Math.floor((f - DREH) / 17), 0), 2), nach = i < 2 ? M.weich(anteil(f, DREH + i * 17 + 13, 4)) : 0, zug = mische(-92 * Math.cos(Math.PI * schub(i)), -92, nach), hand = [KX + 30, KY + zug], an = M.weich(anteil(f, DREH - 11, 11)) * (1 - M.weich(anteil(f, LOS, 9)));
    let p = spiel(f, { x: 2030, y: Y + 6, g, blick: 270, wer: "beanie", saat: 5, arme: RUHT, mund: "laecheln" }, [
      [62, "geh", X, { takt: 5.2, schritt: 22 }], [98, 8, { kopf: { neig: 9 }, brauen: "skeptisch", mund: "schief", seh: [.8, .3] }], [DREH - 8, 8, { kopf: { neig: 0 }, brauen: "tief", mund: "gepresst" }],
      [LOS, 8, { brauen: "hoch", augen: "gross", mund: "froh", lehne: -6 }], [LOS + 12, 10, { lehne: 0, augen: "froh", brauen: "keine", mund: "lachen", arme: [{ winkel: [46, 100], hand: "offen" }, { winkel: [52, 96], hand: "offen" }] }]]);
    if (an > 0) { const k = (hand[1] - KY) / 98, ziel = paar(270, { zu: [hand[0], hand[1]], hand: "faust", haelt: true }, { zu: [hand[0] - 6, hand[1] - 16], hand: "faust", haelt: true }); p = { ...p, lehne: mische(p.lehne || 0, 4 + 9 * k, an), huefte: [0, 5 * Math.max(k, 0) * an], arme: [0, 1].map(i => ({ von: p.arme[i].winkel ? p.arme[i] : { winkel: [8, 14] }, nach: ziel[i], t: an })) }; }
    const knack = [0, 1, 2].map(i => treffer(f, DREH + 11 + i * 17, KX - 6, KY - 130, 14, 44, 3, -2.3, -.8)).join(""), puff = f >= STEHT && f < STEHT + 26 ? [0, 1, 2].map(i => { const t = f - STEHT - i * 5; return t > 0 && t < 18 ? K(PX - 60 - i * 26 - t * 2, PY + T + 10 - t * 3.4, 9 + t * .7 + i * 3, WEISS, 3.5) : ""; }).join("") : "";
    return kamera(u, PX, PY, s, boden_ + kasten + M.zeichne(p) + knack + puff, bild("a"));
  }, { bild: "buero" });
  // Alles, was in der Szene steht, wackelt mit
  const baue = w.baue, zeige = w.zeige;
  w.baue = function (svg, v, o) { baue.call(this, svg, v, o); this.dinge = [...svg.querySelectorAll("#p62sc-a [data-id]")].map(d => [d, d.getAttribute("transform") || ""]); };
  w.zeige = function (f) { zeige.call(this, f); const m = LAUF[Math.floor(f)], q = Math.min(tempo(f) * 1.5, 1); this.dinge.forEach(([d, t], i) => { const h = q ? `translate(0 ${r1(-13 * q * Math.abs(Math.sin(m / 2.1 + i * 1.3)))}) ` : ""; if (h || t) d.setAttribute("transform", h + t); else d.removeAttribute("transform"); }); };
  return w;
})();

/* ==== 604 Fernbedienung ==================================================
   Eine redet und redet, findet die Fernbedienung ihrer eigenen Szene, stellt sich lauter und dann stumm. Die andere genießt die Ruhe. */
const p62fern = { n: 262, ...eigen(f => {
  const Y = 905, g = 4.9, XA = 720, XB = 1330, TX = 1010, NIMMT = 50, LAUT = [74, 82, 90], STUMM = 108, MERKT = 126, WILD = [156, 166, 176, 186], DREHT = 166, LEGT = 212;
  const laut = LAUT.reduce((a, t) => a + weg(f, t, 6), 0), stumm = f >= STUMM, redet = f < NIMMT - 4 || f > NIMMT + 12, silbe = redet && f < 200 ? Math.floor(f / 4) % 3 : -1;
  const mundA = silbe < 0 ? (f >= 200 ? "gepresst" : "staunen") : ["klein", "o", "staunen"][silbe];
  // Tisch mit der Fernbedienung
  const tisch = R(TX - 116, Y - 176, 232, 18) + stange([TX - 84, Y - 158], [TX - 84, Y - 8], 11) + stange([TX + 84, Y - 158], [TX + 84, Y - 8], 11);
  const fern = () => R(-21, -62, 42, 124, INK) + K(0, -42, 8, WEISS, 3.5) + [0, 1, 2].map(i => [-9, 9].map(x => R(x - 5, -22 + i * 18, 10, 10, WEISS, 3.5)).join("")).join("") + S("M-9,40H9", 5, WEISS);
  const inHand = f >= NIMMT + 4, hx = XA + 118, hy = Y - 262;
  const druck = [...LAUT, STUMM, ...WILD].some(t => f >= t - 2 && f < t + 3);
  const halten = (dx = 0, dy = 0, tipp = 0) => paar(90, { zu: [hx + dx, hy + dy], hand: "faust", haelt: true }, { zu: [hx + dx + 4, hy + dy - 26 + tipp], hand: "faust", haelt: true });
  const A = spiel(f, { x: XA, y: Y, g, blick: 90, wer: "schwanz", saat: 4, arme: paar(90, { winkel: [40, 70], hand: "offen" }, { winkel: [60, 40], hand: "offen" }) }, [
    [8, 9, { arme: paar(90, { winkel: [62, 40], hand: "offen" }, { winkel: [34, 88], hand: "offen" }) }], [20, 9, { arme: paar(90, { winkel: [34, 84], hand: "offen" }, { winkel: [72, 30], hand: "offen" }) }], [32, 8, { arme: paar(90, { winkel: [52, 60], hand: "offen" }, { winkel: [40, 80], hand: "offen" }), seh: [.8, .7] }],
    [NIMMT - 8, 11, { lehne: 13, arme: paar(90, { zu: [TX - 118, Y - 222], hand: "faust", haelt: true }, { winkel: [24, 40] }), brauen: "hoch" }], [NIMMT + 6, 12, { lehne: 0, arme: halten(), seh: [.4, .8], brauen: "keine" }], [LAUT[0] - 4, 5, { kopf: { neig: -4 }, seh: [.9, 0] }],
    [MERKT, 9, { arme: paar(90, { winkel: [30, 60], hand: "faust" }, { zu: [XA + 34, Y - 330], hand: "offen", lage: "vorn" }), augen: "gross", brauen: "sorge", seh: [.2, .2], kopf: { neig: 6 } }], [MERKT + 14, 9, { lehne: 12, kopf: { neig: -8 }, arme: paar(90, { winkel: [30, 74], hand: "faust" }, { winkel: [78, 20], hand: "offen" }), seh: [.9, 0], brauen: "tief" }],
    [WILD[0] - 6, 6, { lehne: 4, kopf: { neig: 10 }, arme: halten(), seh: [.4, .8] }], [202, 10, { lehne: 13, kopf: { neig: 4 }, arme: paar(90, { zu: [TX - 118, Y - 222], hand: "faust", haelt: true }, { winkel: [24, 40] }) }], [LEGT + 3, 13, { lehne: 0, kopf: { neig: 14 }, arme: RUHT, augen: "halb", brauen: "sorge", seh: [.2, .4] }]]);
  if (druck) A.arme = halten(0, 0, 10);
  A.mund = mundA;
  const B = spiel(f, { x: XB, y: Y, g, blick: 270, wer: "locken", saat: 9, arme: RUHT, augen: "halb", mund: "gerade" }, [
    [LAUT[0] + 2, 7, { augen: "gross", brauen: "hoch", mund: "klein", lehne: -4 }], [LAUT[1] + 1, 13, { arme: kopfHalten({ x: XB, y: Y, g, blick: 270, lehne: -9 }), lehne: -9, augen: "kneifen", brauen: "tief", mund: "gepresst" }],
    [STUMM + 7, 14, { arme: RUHT, lehne: 0, augen: "gross", brauen: "hoch", mund: "klein" }], [MERKT + 12, 12, { augen: "punkt", brauen: "keine", mund: "laecheln" }], [200, 14, { augen: "zu", mund: "laecheln", lehne: -5, arme: paar(270, { winkel: [-30, -62] }, { winkel: [-26, -70] }) }]]);
  // Sprechblase: wächst mit der Lautstärke, bei „stumm“ ist sie weg
  const gr = (.9 + .3 * laut) * (f < STUMM ? 1 : 1 - weg(f, STUMM, 4)), weicht = redet ? 1 : 0, zit = laut > 0 && !stumm ? 5 * laut * Math.sin(f * 2.4) : 0;
  const zeilen = [0, 1, 2].map(i => { const t = ((f * 1.6 + i * 23) % 60) / 60, l = [250, 280, 170][i] * Math.min(1, .35 + t); return `M-150,${-172 + i * 42}` + [...Array(Math.max(Math.floor(l / 26), 1))].map((_, k) => `q6.5,${k % 2 ? 13 : -13} 13,0t13,0`).join(""); }).join("");
  const blase = gr > .03 && weicht ? G(XA + 104 + zit, Y - 462, D("M-8,8L-26,-52H-196V-226H196V-52H34Z") + S(zeilen, 5), 0, gr) : "";
  // Anzeige wie am Fernseher: Lautstärke, dann das Zeichen für stumm
  const lautsprecher = fuell => D("M-58,-26H-22L26,-68V68L-22,26H-58Z", fuell);
  const OX = 1640, OY = 170, anzeige = stumm ? G(OX, OY, lautsprecher(GRUEN) + S("M56,-34L118,34M118,-34L56,34", 12), 0, 1.25 + .5 * (1 - weg(f, STUMM, 8))) : f >= LAUT[0] ? G(OX - 60, OY, lautsprecher(WEISS) + [0, 1, 2, 3, 4].map(i => R(56 + i * 34, 30 - i * 17, 22, 38 + i * 17, i < 2 + laut - .5 ? INK : WEISS)).join("")) : "";
  const liegt = inHand && f < LEGT ? "" : G(TX - 40, Y - 186, `<g transform="scale(1 .28)">${R(-62, -21, 124, 42, INK)}${K(-42, 0, 8, WEISS, 3.5)}</g>` + R(-62, -8, 124, 12, INK)), haelt = inHand && f < LEGT ? G(...(q => [q[0] + 8, q[1] - 34])(M.stelle(A).haende[0]), fern(), f < MERKT ? 24 : 34) : "";
  const buehne = boden(330, 1700, Y, 120) + G(500, Y - 6, D("M-46,0L-56,-74H56L46,0Z") + S("M0,-74C-6,-140 -46,-170 -84,-176M0,-74C4,-160 30,-206 74,-226M0,-74C0,-170 -14,-222 -22,-262", 5) + D("M-84,-176q-44,-26 -14,-54q34,10 14,54Z") + D("M74,-226q10,-52 52,-40q6,40 -52,40Z") + D("M-22,-262q-34,-40 2,-70q28,34 -2,70Z"));
  // Wilde Knöpfe: Bild gestaucht, auf dem Kopf, gespiegelt, dann wieder normal, nur der Ton bleibt weg
  const phase = f < WILD[0] ? 0 : f < WILD[1] ? 1 : f < WILD[2] ? 2 : f < WILD[3] ? 3 : 0;
  const lage_ = ["", "translate(480 0) scale(.5 1)", "rotate(180 960 540)", "translate(1920 270) scale(-1 .5)"][phase];
  return `<g${lage_ ? ` transform="${lage_}"` : ""}>${buehne}${M.zeichne(B)}${tisch}${liegt}${M.zeichne(A)}${haelt}${blase}</g>` + (phase === 1 ? S(`M478,0V${H}M1442,0V${H}`, 5) : phase === 3 ? S(`M0,268H${W}M0,812H${W}`, 5) : "") + anzeige;
}) };

Object.assign(EFFEKTE, { p62blatt, p62fern, p62kamera, p62kugel, p62lade, p62leine, p62schluessel, p62stock, p62tapete, p62umhang });
}
