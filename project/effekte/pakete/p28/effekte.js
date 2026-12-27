/* Paket 28: Zauber und Märchen. Entwürfe, nicht Teil des CI. Bauweise siehe pipeline/LIESMICH.md. */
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

/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.stand !== svg) { g.stand = svg; g.innerHTML = svg; } }

/* ---- Zeichnen ---- */
const st = (w = 6, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}`;
const viereck = (x, y, b, h, fill = WEISS, w = 6, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 6, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const rund = ' stroke-linecap="round"';
const vieleck = (p, fill = WEISS, w = 6, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const flaeche = (d, fill = WEISS, w = 6, mehr = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const kreis = (x, y, r, fill = WEISS, w = 6) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const ort = (x, y, mehr = "") => `translate(${r1(x)} ${r1(y)})${mehr}`;
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", ort(x, y, mehr));
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const grundflaeche = (id = "") => `${id ? `<defs>${RASTER(id)}</defs>` : ""}<rect width="${W}" height="${H}" fill="${PAPIER}"/>`;
/* einzelnes Ding der Bibliothek, Mitte seines Umrisses bei (0, 0), Höhe oder Breite h; braucht eine Seite, die schon steht */
const teil = (name, raster) => TEILE[name].replaceAll("server-raster", raster);
function dingBei(eltern, name, raster, mass, am = 0.5) {
  const g = neu(eltern, `<g>${teil(name, raster)}</g>`), b = g.firstChild.getBBox(), q = mass / Math.max(b.width, b.height);
  g.firstChild.setAttribute("transform", `scale(${q.toFixed(3)}) translate(${r1(-b.x - b.width / 2)} ${r1(-b.y - b.height * am)})`);
  g.mass = [b.width * q, b.height * q]; return g;
}
/* weiche Kurve durch Punkte (Catmull-Rom) */
function kurve(p, zu) {
  const n = p.length, q = i => zu ? p[(i + n) % n] : p[Math.min(Math.max(i, 0), n - 1)];
  let d = "M" + ecken([p[0]]);
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    d += "C" + ecken([[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]);
  }
  return d + (zu ? "Z" : "");
}
/* Sprechblase, Spitze bei (0, 0), Mitte bei (x, y), halbe Maße a und b */
const blase = (x, y, a, b, w = 6) => { const s = x < 0 ? -1 : 1, d = s * a; return `<path d="M0,0L${r1(x - d * 0.62)},${r1(y + b * 0.78)}A${a},${b} 0 1 ${s > 0 ? 1 : 0} ${r1(x - d * 0.24)},${r1(y + b * 0.97)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; };
/* Gedankenblase: zwei kleine Kreise vom Kopf (0, 0) zur Mitte (x, y) */
const gedanke = (x, y, a, b, w = 6) => { const s = Math.hypot(x, y); return kreis(x * 0.14, y * 0.14, 11, WEISS, w) + kreis(x * 0.32, y * 0.32, 19, WEISS, w) + `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${WEISS}" stroke="${INK}" stroke-width="${w}"/>`; };
/* Auftritt aus einem Punkt mit kleinem Überschwung */
const plopp = (f, ab, n = 12) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : haus(t) + 0.09 * Math.sin(Math.PI * t); };
const sanft = t => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };
/* Weg durch Wegpunkte [Bild, Dauer, x, y, Sprunghöhe] auf der Hauskurve */
function lauf(p, f) {
  let [, , x, y] = p[0];
  for (const [ab, n, zx, zy, h = 0] of p.slice(1)) {
    if (f < ab) break;
    const t = anteil(f, ab, n), u = h ? t : haus(t);
    x = mische(x, zx, u); y = mische(y, zy, u) - 4 * h * t * (1 - t);
  }
  return [x, y];
}


/* gemeinsame Kleinigkeiten: Strahlen, Gruppen */
const strahlen = (x, y, innen, aussen, n, von = 0, bis = PI2) => [...Array(n).keys()].map(i => { const a = von + (bis - von) * i / (bis - von >= PI2 - 0.01 ? n : n - 1); return `M${r1(x + innen * Math.cos(a))},${r1(y + innen * Math.sin(a))}L${r1(x + aussen * Math.cos(a))},${r1(y + aussen * Math.sin(a))}`; }).join("");
const gruppen = (svg, ziel, namen) => { for (const k of namen.split(" ")) ziel[k] = svg.querySelector("." + k); };
const gs = namen => namen.split(" ").map(k => `<g class="${k}"></g>`).join("");

/* ---- Flache Dinge von vorn, Unterkante Mitte bei (0, 0) ---- */
const FLACH = {
  laptop: () => viereck(-84, -128, 168, 110, WEISS, 5, ' rx="6"') + viereck(-68, -113, 136, 80, PAPIER, 3.5) + strich("M-46,-90H20M-46,-70H40M-46,-50H-4", 3.5) + vieleck([[-84, -18], [84, -18], [112, 0], [-112, 0]], WEISS, 5) + strich("M-22,-8H22", 3.5),
  akten: () => [0, 1, 2, 3].map(i => viereck([-70, -62, -74, -66][i], -28 * (i + 1), 136, 28, i % 2 ? "url(#R)" : WEISS, 5) + viereck([-52, -44, -56, -48][i], -28 * (i + 1) + 8, 44, 12, WEISS, 3)).join(""),
  pflanze: () => [[-62, -150, -40], [62, -156, 38], [-30, -200, -14], [34, -196, 14], [0, -214, 0]].map(([x, y, b]) => flaeche(`M0,-66C${b - 30},-96 ${x - 26},${y + 50} ${x},${y}C${x + 26},${y + 50} ${b + 30},-96 0,-66Z`, WEISS, 5) + strich(`M0,-72Q${b * 0.9},-100 ${r1(x * 0.8)},${r1(y * 0.82)}`, 3)).join("") + flaeche("M-46,-62H46L36,0H-36Z", "url(#R)", 5) + viereck(-52, -78, 104, 20, WEISS, 5),
  drucker: () => viereck(-52, -132, 104, 50, WEISS, 5) + strich("M-34,-116H34M-34,-102H14", 3) + viereck(-92, -92, 184, 92, WEISS, 5, ' rx="6"') + viereck(-62, -44, 124, 16, INK, 3) + viereck(-50, -36, 100, 22, WEISS, 3.5) + kreis(66, -70, 6, INK, 2),
  tasse: () => strich("M34,-58C70,-62 70,-14 30,-16", 13) + `<path d="M34,-58C70,-62 70,-14 30,-16" fill="none" stroke="${WEISS}" stroke-width="4"/>` + flaeche("M-38,-74H38L32,-8Q30,0 22,0H-22Q-30,0 -32,-8Z", WEISS, 5) + strich("M-34,-48H34", 3.5),
  schrank: (f = 0) => [-76, 76].map(x => kreis(x, -14, 13, INK, 3) + kreis(x, -14, 4, WEISS, 1)).join("") + viereck(-115, -440, 230, 412, WEISS, 5) + [0, 1, 2].map(i => viereck(-92, -412 + i * 98, 184, 76, PAPIER, 3.5) + strich(`M-70,${-386 + i * 98}H10M-70,${-364 + i * 98}H-14`, 3.5) + [0, 1, 2].map(j => `<rect x="${34 + j * 17}" y="${-382 + i * 98}" width="10" height="16" fill="${zufall(Math.floor((f + j * 5) / 11) * 7 + i * 31 + j * 3) > 0.45 ? INK : WEISS}" stroke="${INK}" stroke-width="2.5"/>`).join("")).join("") + strich("M-92,-100H92M-92,-84H92M-92,-68H92M-92,-52H92", 3.5),
};
/* flaches Ding mit dem Raster dieses Effekts */
const flach = (name, raster, ...a) => FLACH[name](...a).replaceAll("url(#R)", `url(#${raster})`);
/* Bühne unter allem, was steht: y ist die Höhe der Füße */
const buehne = (l, r, y, raster) => NATUR.platte(l, r, y, { tiefe: 92, dicke: 20, seite: raster ? `url(#${raster})` : WEISS });

/* ---- 229 Tischdecke weg ------------------------------------------------ */
/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
const p28Decke = {
  n: 225,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28d-r") + buehne(150, 1800, 900, "p28d-r") + gs("tisch decke dinge fig vorn"); gruppen(svg, this, "tisch decke dinge fig vorn");
    this.d = [["laptop", 916], ["akten", 1092], ["pflanze", 1222], ["drucker", 1380], ["tasse", 1524]].map(([n, x]) => { const g = neu(this.dinge, n === "tasse" ? `<g transform="scale(-1 1)">${flach(n)}</g>` : flach(n, "p28d-r")); g.x = x; return g; });
  },
  zeige(f) {
    // Ruck in acht Bildern; später gibt der Tisch nach, der Untergrund war die Decke
    const T0 = 47, FALL = 146, L = 278, u = anteil(f, T0, 8) ** 1.7, t = Math.max(f - FALL, 0), ab = Math.min(t * t * 3.2, L - 26), unten = Math.sqrt((L - 26) / 3.2), wank = f > 118 && f < FALL ? 7 * Math.sin((f - 118) * 0.95) * ((f - 118) / 28) ** 1.5 : 0;
    const y = 602 + ab, X0 = 800, X1 = 1590, nach = t > unten ? 6 * Math.exp(-(t - unten) / 5) * Math.cos((t - unten) * 1.1) : 0;
    // Beine: unten auf der Bühne, sie rutschen nach außen weg, während die Platte fällt
    const aus = Math.sqrt(Math.max(L * L - (L - ab) ** 2, 0)); let b = "";
    for (const [x, s, v] of [[X0 + 70, -1, 0], [X1 - 70, 1, 0], [X0 + 34, -1, 1], [X1 - 34, 1, 1]]) { const oben = [x + wank * 1.2, y + 12], fuss = [x + s * aus * 0.94, 902 - (v ? 0 : 26)]; b += zug([oben, fuss], 25, INK) + zug([oben, fuss], 15, WEISS); }
    const kipp = wank * 0.09;
    this.tisch.innerHTML = b + `<g transform="translate(${r1(wank * 1.2)} ${r1(nach)}) rotate(${r1(kipp)} 1195 ${r1(y)})">${viereck(X0, y, X1 - X0, 26, INK, 5)}</g>`;
    // Figur: fasst an, holt nach vorn aus, reißt mit dem ganzen Körper zurück
    const g = 3.9, P = { x: 480, y: 896, g, blick: 90 }, griff = [590, 668], vorn = [612, 654], hinten = [548, 742];
    const halt = q => [{ zu: [q[0] - 4, q[1] + 6], hand: "faust" }, { zu: [q[0] + 6, q[1] - 8], hand: "faust" }];
    const A = { blick: 90, arme: halt(griff), mund: "schmunzeln" }, B = { blick: 90, arme: halt(vorn), lehne: 13, huefte: [1.5, 1.4], kopf: { neig: 5 }, augen: "kneifen", mund: "gepresst" }, C = { blick: 90, arme: halt(hinten), lehne: -15, huefte: [-5, 2.6], kopf: { neig: -6 }, augen: "kneifen", mund: "gepresst" };
    const D = { blick: 60, arme: [{ zu: [440, 760], hand: "faust" }, { winkel: [66, 14], hand: "offen" }], ...FROH, kopf: { neig: -4 } }, E1 = { blick: 45, ...STAUNT, brauen: "sorge", arme: kopfHalten({ ...P, blick: 45 }), huefte: [-1.5, 1.2] };
    const h = { ...P, lid: M.lid(f, 3), ...folge(f, [[0, 1, A], [24, 16, B], [46, 7, C], [74, 16, D], [FALL + 2, 9, E1]]) }, s = M.stelle(h), hand = s.haende[0];
    // Decke: liegt auf der Platte und hängt vorn herab; ihr rechter Rand jagt nach links, der Rest staut sich an der Hand
    let vor = "";
    if (u < 1) {
      const r = mische(X1 + 16, X0 - 14, u), o = y - 9, saum = y + 142, n = 10, k = []; for (let i = n; i >= 0; i--) k.push([mische(X0 - 14, r, i / n), saum + (i % 2 ? 9 : -7) - 70 * u * (i / n) + (u ? 10 * Math.sin(i + f) : 0)]);
      const hy = hand[1];
      this.decke.innerHTML = flaeche(`M${X0 - 14},${o}H${r1(r)}L${ecken(k)}Z`, "url(#p28d-r)", 5) + strich(k.filter((_, i) => i % 2 && i < n).map(q => `M${ecken([q])}L${r1(q[0])},${r1(y + 34)}`).join(""), 3.5) + (u > 0 ? strich([0, 1, 2].map(i => `M${r1(r + 40 + i * 14)},${r1(o + 30 + i * 36)}h${130 - i * 24}`).join(""), 5, rund) : "");
      vor = flaeche(`M${X0 - 12},${o}Q${r1(mische(hand[0], X0, 0.6))},${r1(mische(hy, o, 0.35) + 14)} ${r1(hand[0] + 6)},${r1(hy - 14)}L${r1(hand[0] - 6)},${r1(hy + 14)}Q${r1(mische(hand[0], X0, 0.45))},${r1(hy + 70)} ${X0 - 12},${saum - 7}Z`, "url(#p28d-r)", 5) + strich(`M${r1(hand[0] + 6)},${r1(hy)}L${X0 - 40},${r1(o + 66)}M${r1(hand[0] + 4)},${r1(hy + 6)}L${X0 - 46},${r1(o + 108)}`, 3.5);
      if (u > 0.2) vor += this.tuch(hand, 60 + 180 * u, 26 + 40 * u, 60 * u);
    } else {
      this.decke.innerHTML = "";
      const q = f - T0 - 8, faellt = anteil(f, FALL + 4, 15) ** 2, sw = 74 * Math.cos(q * 0.3) * Math.exp(-q / 15);
      const ort = faellt > 0 ? [mische(440, 380, faellt), mische(760, 906, faellt)] : hand;
      vor = this.tuch(ort, mische(Math.max(908 - ort[1], 60), 22, faellt), mische(60, 128, faellt), faellt ? 0 : sw, faellt);
    }
    // Dinge: ein kleiner Satz nach unten, wenn die Decke unter ihnen weg ist; später fallen sie mit dem Tisch
    const rand = mische(X1 + 16, X0 - 14, u);
    this.d.forEach((q, i) => {
      const frei = u > 0 && rand < q.x, s0 = f - T0 - 8 * ((X1 + 16 - q.x) / 820) ** (1 / 1.7), ruck = frei && s0 < 16 ? 5 * Math.sin(s0 * 1.6 + i) * Math.exp(-s0 / 5) : 0, tt = Math.max(t - 0.4, 0), fall = Math.min(tt * tt * 3.1, L - 26), n = tt - Math.sqrt((L - 26) / 3.1), hop = [34, 46, 26, 18, 60][i], D = 7 + hop / 9, auf = n > 0 && n < D ? 4 * hop * (n / D) * (1 - n / D) : 0, umk = i === 4 && n > 0 ? 88 * M.weich(n / D) : 0;
      q.setAttribute("transform", `translate(${r1(q.x + wank * 1.2 + (umk ? -30 * umk / 88 : 0))} ${r1((frei ? 602 : 593) + fall + (n > 0 ? nach : 0) - auf - (umk ? 38 * Math.sin(umk * Math.PI / 180) : 0) + (q.x - 1195) * Math.sin(kipp * Math.PI / 180))}) rotate(${r1(ruck + kipp + umk + (auf && i < 4 ? [-5, 4, 3, -3][i] * Math.sin(Math.PI * n / D) : 0))})`);
    });
    if (t > unten && t < unten + 13) vor += strich("M640,850l-64,-26M626,888l-76,-6M1812,850l64,-26M1826,888l70,-6", 5, rund);
    h.ding = f < FALL + 4 ? vor : ""; h.arme = h.arme.map((a, i) => i || f >= 80 ? a : { ...a, haelt: true });
    this.fig.innerHTML = M.zeichne(h); this.vorn.innerHTML = f < FALL + 4 ? "" : vor;
  },
  /* Tuch an einem Zipfel gehalten: Länge l, Breite b, Ausschlag s; liegt: 0 hängt, 1 am Boden */
  tuch([x, y], l, b, s, liegt = 0) {
    return flaeche(`M${r1(x - 10)},${r1(y - 8)}Q${r1(x)},${r1(y - 20)} ${r1(x + 12)},${r1(y - 6)}C${r1(x + b * 0.7 + s * 0.2)},${r1(y + l * 0.3)} ${r1(x + b * 0.6 + s * 0.5)},${r1(y + l * 0.7)} ${r1(x + b + s)},${r1(y + l * 0.95)}L${r1(x + b * 0.45 + s)},${r1(y + l * 0.88)}L${r1(x + s)},${r1(y + l)}L${r1(x - b * 0.5 + s)},${r1(y + l * 0.9)}L${r1(x - b + s)},${r1(y + l * 0.98)}C${r1(x - b * 0.7 + s * 0.5)},${r1(y + l * 0.6)} ${r1(x - b * 0.4 + s * 0.2)},${r1(y + l * 0.3)} ${r1(x - 10)},${r1(y - 8)}Z`, "url(#p28d-r)", 5) + (liegt > 0.6 ? "" : strich(`M${r1(x + 2)},${r1(y + 14)}Q${r1(x + s * 0.4)},${r1(y + l * 0.5)} ${r1(x + b * 0.45 + s)},${r1(y + l * 0.86)}M${r1(x - 2)},${r1(y + 16)}Q${r1(x + s * 0.3 - 6)},${r1(y + l * 0.5)} ${r1(x - b * 0.5 + s)},${r1(y + l * 0.88)}`, 3.5));
  }
};

/* ---- 230 Zersägtes Ding ------------------------------------------------ */
const p28Saege = {
  n: 284,
  // die Schnittkante: gezackt, für beide Hälften dieselbe; y von −600 (oben) bis 0
  zack: Array.from({ length: 31 }, (_, i) => [i === 0 || i === 30 ? 0 : (i % 2 ? 1 : -1) * (5 + 9 * zufall(i * 3 + 2)), -600 + 20 * i]),
  // die Zacken von oben bis zur Tiefe t (0 bis 1)
  bis(t) { const y = -600 + 600 * t, a = this.zack.filter(p => p[1] < y), n = this.zack[a.length]; if (n && a.length) { const v = a[a.length - 1], u = (y - v[1]) / 20; a.push([mische(v[0], n[0], u), y]); } return a; },
  baue(svg) {
    svg.innerHTML = grundflaeche("p28s-r") + buehne(200, 1760, 900, "p28s-r") + gs("l r schnitt papier fig saege staub"); gruppen(svg, this, "l r schnitt papier fig saege staub");
  },
  haelfte(s, f, ab) {
    // rechte Hälfte (s = 1) oder linke (s = −1): Kante bei x = 0, Unterkante y = 0
    const X = (a, b) => s > 0 ? a : -a - b, z = (x, y, b, h, fill, w) => viereck(X(x, b), y, b, h, fill, w); let g = "";
    const zack = this.zack;
    // aufgesägt: Dahinter ist es schwarz, die Kabel hängen heraus
    if (ab) g += [120, 250, 380, 500].map((y, i) => strich(`M${-s * 24},${-y}c${-s * 26},0 ${-s * 30},${i % 2 ? 22 : -20} ${-s * 52},${i % 2 ? 16 : -12}`, 5, rund)).join("") + vieleck([...zack, ...zack.map(([x, y]) => [x - s * 28, y * 0.965 - 10]).reverse()], INK, 5);
    if (ab) g += `<clipPath id="p28s-h${s + 1}"><path d="M${zack.map(p => p.map(r1)).join("L")}L${s * 320},10L${s * 320},-620Z"/></clipPath><g clip-path="url(#p28s-h${s + 1})">`;
    const x0 = ab ? -24 : 0; g += z(x0, -600, 290 - x0, 600, WEISS, 5);
    for (let i = 0; i < 3; i++) {
      const y = -470 + i * 100; g += z(x0, y, 250 - x0, 76, PAPIER, 3.5);
      for (let j = 0; j < 4; j++) { const an = zufall(Math.floor((f + j * 5) / 9) * 7 + i * 31 + j * 3 + (s > 0 ? 100 : 0)) > 0.45; g += z(150 + j * 23, y + 28, 13, 20, an ? INK : WEISS, 3); }
      g += strich(`M${s * 26},${y + 24}h${s * 90}M${s * 26},${y + 48}h${s * 64}`, 3.5);
    }
    const licht = Math.floor(f / 12) % 3 === 2 ? WEISS : GRUEN;
    g += (ab ? kreis(0, -532, 40, licht, 5) : `<path d="M0,-572A40,40 0 0 ${s > 0 ? 1 : 0} 0,-492Z" fill="${licht}" stroke="${INK}" stroke-width="5"/>`) + z(x0, -150, 180 - x0, 34, INK, 3);
    return ab ? g + `</g>` + strich(`M${s * 290},-600H0L${zack.map(p => p.map(r1)).join("L")}H${s * 290}`, 5, rund) : g + `<path d="M0,-597V-3" stroke="${WEISS}" stroke-width="8"/>`;
  },
  zettel(s) { return `${flaeche(s ? `M0,0H${s * 92}V122H0L${s * 12},104L0,86L${s * 14},66L0,46L${s * 11},24Z` : "M-92,0H92V122H-92Z", WEISS, 5)}${s ? strich(`M${s * 26},30H${s * 74}M${s * 26},54H${s * 74}M${s * 26},78H${s * 58}`, 3.5) : strich("M-66,30H66M-66,54H66M-66,78H40", 3.5)}`; },
  zeige(f) {
    // sechs Züge: Bei jedem Zug nach unten links beißt die Säge und sinkt, beim Zurückziehen nicht
    const X = 1090, B = 900, AB = 28, ZUG = 15, ENDE = AB + 6 * ZUG, k = Math.max(f - AB, 0) / ZUG, nr = Math.min(Math.floor(k), 6), fr = nr < 6 ? k - nr : 0, tief = (nr + M.weich(fr / 0.55)) / 6 * (nr < 6 ? 1 : 1) - (nr >= 6 ? 1 / 6 * 0 : 0), T = Math.min(tief, 1);
    const TEILT = ENDE + 14, saegt = f >= AB && f < ENDE, ab = f >= TEILT, weit = ab ? 108 * weg(f, TEILT, 20) : 0, w = ab && f < TEILT + 38 ? 2.4 * Math.sin((f - TEILT) * 0.5) * (1 - (f - TEILT) / 38) : 0, ruettel = saegt ? 2.4 * Math.sin(f * 1.3) : 0;
    schiebe(this.l, X - weit + ruettel, B, ` rotate(${r1(-w)})`); schiebe(this.r, X + weit + ruettel, B, ` rotate(${r1(w)})`);
    this.l.innerHTML = this.haelfte(-1, f, ab); this.r.innerHTML = this.haelfte(1, f, ab);
    this.schnitt.innerHTML = ab ? "" : `<g transform="translate(${r1(X + ruettel)} ${B})"><rect x="-8" y="-597" width="16" height="594" fill="${WEISS}"/>${[-470, -370, -270].map(y => `<rect x="-10" y="${y}" width="20" height="76" fill="${PAPIER}"/>${strich(`M-10,${y}H10M-10,${y + 76}H10`, 3.5)}`).join("")}${kreis(0, -532, 40, Math.floor(f / 12) % 3 === 2 ? WEISS : GRUEN, 5)}<rect x="-10" y="-151" width="20" height="36"/>${T > 0 ? strich("M" + this.bis(T).map(p => p.map(r1)).join("L"), 9) : ""}</g>`;
    // Säge: Zähne nach unten, der Griff liegt in der großen Hand, die sie von rechts oben führt. Sie setzt flach auf und neigt sich
    // mit den ersten beiden Zügen; was links vom Schnitt liegt, steckt im Gerät und ist nicht zu sehen
    const W0 = 24 * M.weich(Math.min(T * 3, 1)), c = Math.cos(W0 * Math.PI / 180), sn = Math.sin(W0 * Math.PI / 180), hub = saegt ? (fr < 0.55 ? mische(190, 410, M.weich(fr / 0.55)) : mische(410, 190, M.weich((fr - 0.55) / 0.45))) : 190;
    const kommt = weg(f, 4, 22), geht = Math.max(f - ENDE, 0), da = 1400 * (1 - kommt) + geht * geht * 5, y = B - 602 + 600 * T, S = [X + ruettel + (610 - hub) * 0 + da * c, y - da * sn];
    // Griffbereich: örtlich bei (720, −66)
    const lokal = (a, b) => [S[0] + (a - 610 + hub) * c + b * sn, S[1] - (a - 610 + hub) * sn + b * c];
    let sicht = ""; if (da < 1300) {
      let z = "M0,0"; for (let i = 0; i < 30; i++) z += `L${i * 20 + 10},16L${i * 20 + 20},0`;
      const [gx, gy] = lokal(716, -62), hand = handZeichnen({ haltung: "griff", ansicht: "ruecken", an: "griff", x: gx, y: gy, g: 0.42, dreh: 270 - W0, links: true, strich: 6, vor: [0, 1, 2, 3, "daumen"] });
      const teil1 = `<g transform="translate(${r1(S[0])} ${r1(S[1])}) rotate(${-W0}) translate(${r1(-(610 - hub))} 0)">`;
      const tiefe = this.bis(Math.max(T, 0.001)).map(([a, b]) => `${r1(X + ruettel + a)},${r1(B + b)}`), rand = this.bis(1).map(([a, b]) => `${r1(X + ruettel + a)},${r1(B + b)}`).reverse();
      sicht = `<clipPath id="p28s-tief"><path d="M-400,-600H2600V1400H${X}L${rand.join("L")}H-400Z"/></clipPath><g clip-path="url(#p28s-tief)">` + teil1 + flaeche(z + "L600,-118L14,-40Z", WEISS, 6) + "</g></g>" + (T > 0 ? strich("M" + tiefe.join("L"), 9) : "") + hand.ganz + teil1 + `<path fill-rule="evenodd" d="M590,6L584,-126Q640,-164 700,-150L778,-132Q800,-126 790,-104L768,-70L784,-20Q788,4 762,6L700,-2Q640,20 590,6ZM660,-34L694,-34Q706,-34 706,-46L712,-96Q712,-110 698,-110L664,-112Q650,-112 650,-100L648,-48Q648,-34 660,-34Z" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${kreis(616, -36, 7, WEISS, 2)}${kreis(616, -92, 7, WEISS, 2)}</g>` + hand.vorn;
    }
    this.saege.innerHTML = sicht;
    let s = ""; if (f >= AB && f < ENDE + 12) for (let i = 0; i < 16; i++) { const D = 20, t0 = AB + i * 1.3, t = ((f - t0) % D + D) % D, start = f - t; if (f < t0 || start > ENDE - 4 || ((start - AB) / ZUG % 1) > 0.6) continue; const q = zufall(i + Math.floor((f - t0) / D) * 20), yk = B - 600 + 600 * Math.min((Math.floor((start - AB) / ZUG) + 0.8) / 6, 1), sx = X + (q - 0.62) * 15 * t, sy = yk + 8 - 5 * t * zufall(i + 9) + 0.95 * t * t; if (sy < B) s += viereck(sx - 4, sy - 4, 8, 8, INK, 1); }
    this.staub.innerHTML = s;
    // Papier: vorher ganze Blätter, danach aus jeder Hälfte halbe
    let p = ""; const bl = (sd, t0, i) => { const t = f - t0; if (t < 0) return; const raus = anteil(t, 0, 14), fall = Math.max(t - 14, 0), y1 = B - 134 + 22 * raus + Math.min(fall * fall * 1.1, 36) - 5 * i * (fall > 5 ? 1 : 0), x = X + sd * (weit + 60) + ruettel; p += `<g transform="${ort(x, y1)}"><clipPath id="p28s-c${sd + 1}-${i}"><rect x="-120" y="0" width="240" height="${r1(130 * raus)}"/></clipPath><g clip-path="url(#p28s-c${sd + 1}-${i})">${this.zettel(sd)}</g></g>`; };
    if (!ab) bl(0, 2, 0); else for (const sd of [-1, 1]) p += `<g transform="${ort(X + sd * weit, B - 76)}">${this.zettel(sd)}</g>`; if (ab) for (let i = 0; i < 5; i++) { bl(-1, TEILT + 24 + i * 22, i); bl(1, TEILT + 35 + i * 22, i); }
    this.papier.innerHTML = p;
    // Figur: Hände vor der Brust, bei jedem Zug zuckt sie; dann Arme auseinander wie die Hälften
    const P = { x: 420, y: 900, g: 3.9, blick: 50 }, zuckt = saegt ? Math.sin(Math.PI * Math.min(fr / 0.55, 1)) : 0;
    const bange = { ...SORGE, arme: [{ zu: [430, 700], lage: "vorn" }, { zu: [474, 690], lage: "vorn" }], lehne: -4, kopf: { neig: 4 }, huefte: [-1, 0.8] };
    const h = { ...P, lid: M.lid(f, 5), ...folge(f, [[0, 1, {}], [10, 16, bange], [TEILT, 14, { ...STAUNT, lehne: -3, arme: [{ winkel: [-38, 92], hand: "offen" }, { winkel: [70, 34], hand: "offen" }] }], [TEILT + 48, 20, { ...GROSS, mund: "schief", kopf: { neig: 9 }, arme: [{ winkel: [-24, 60], hand: "offen" }, { winkel: [34, 58], hand: "offen" }] }]]) };
    if (zuckt) { h.kopf = { ...h.kopf, dy: 1.6 * zuckt }; h.brauen = zuckt > 0.5 ? "sorge" : h.brauen; h.augen = zuckt > 0.75 ? "kneifen" : "gross"; }
    this.fig.innerHTML = M.zeichne(h);
  }
};

/* ---- 231 Hut ohne Boden ------------------------------------------------ */
const p28Hut = {
  n: 300,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28h-r") + buehne(260, 1700, 900, "p28h-r") + gs("hinten haufen fig vorn"); gruppen(svg, this, "hinten haufen fig vorn");
    this.hut = [`<ellipse cx="1330" cy="616" rx="232" ry="44" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><ellipse cx="1330" cy="616" rx="148" ry="25" fill="${INK}"/>`,
      `<path d="M1182,616A148,25 0 0 0 1478,616L1478,622A148,25 0 0 1 1182,622Z" fill="${WEISS}"/>${flaeche("M1098,616A232,44 0 0 0 1562,616A232,53 0 0 1 1098,616Z", WEISS, 5)}${flaeche("M1194,657L1216,888A114,16 0 0 0 1444,888L1466,657A232,44 0 0 1 1194,657Z", WEISS, 5)}${flaeche("M1195,668L1202,736A130,20 0 0 0 1458,736L1465,668A232,42 0 0 1 1195,668Z", INK, 3)}`];
    this.F = [896, 672]; this.N = [768, 726];
    // straff von der Krempe durch beide Hände; losgelassen sinkt das Kabel auf die Bühne
    this.p = [[1330, 640], [1300, 590], [1210, 572], [1100, 604], this.F, this.N, [640, 742], [560, 690], [505, 730], [494, 860]];
    this.q = [[1330, 640], [1296, 584], [1190, 566], [1092, 610], [1052, 770], [980, 902], [860, 922], [740, 920], [610, 912], [494, 890]];
    const e = document.createElementNS(NS, "path");
    this.leg = (f, u) => { const P = this.p.map((a, i) => [mische(a[0], this.q[i][0], u), mische(a[1], this.q[i][1], u)]); this.d = kurve(P); e.setAttribute("d", this.d); this.L = e.getTotalLength(); };
    this.at = s => { const a = e.getPointAtLength(s), b = e.getPointAtLength(Math.min(s + 4, this.L)); return [a.x, a.y, Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI]; };
    // Griffwechsel: Jede Hand zieht 60 von 100 Teilen ihrer Runde mit dem Kabel und greift dann vor. Müde dauert die Runde länger
    const D = Math.hypot(this.F[0] - this.N[0], this.F[1] - this.N[1]); this.z = []; this.ph = []; let s = 0, ph = 0.1;
    for (let f = 0; f <= 300; f++) { this.z.push(s); this.ph.push(ph); const v = f < 22 ? 0 : f < 34 ? (f - 22) / 12 : f < 140 ? 1 : f < 196 ? mische(1, 0.45, anteil(f, 140, 26)) : 0; ph += v / 20; s += v / 20 * D / 0.6 + (f >= 234 ? Math.min((f - 234) * 1.5, 17) : 0); }
  },
  teil: i => [
    `${viereck(-34, -22, 50, 44, WEISS, 5)}${strich("M16,-10H36M16,10H36", 5)}`,
    `${viereck(-62, -20, 124, 40, WEISS, 5)}${[-38, 0, 38].map(x => kreis(x, 0, 8, INK, 2)).join("")}`,
    `${vieleck([[-30, -16], [20, -16], [34, -8], [34, 8], [20, 16], [-30, 16]], WEISS, 5)}${viereck(34, -7, 14, 14, INK, 3)}`,
    `${viereck(-40, -28, 80, 56, WEISS, 5)}${strich("M-22,-10H22M-22,8H10", 3.5)}`,
    `${viereck(-24, -24, 48, 48, INK, 5)}${viereck(-10, -10, 20, 20, WEISS, 3)}`][i % 5],
  zeige(f) {
    const LOS = 196, los = anteil(f, LOS, 12) ** 2; this.leg(f, los);
    const z = this.z[Math.min(f, 300)], AB = 190, zuckt = f >= 224 && f < 300 ? (f < 236 ? 5 : 3) * Math.sin(f * 2) : 0;
    let k = `<path d="${this.d}" fill="none" stroke="${INK}" stroke-width="22"/><path d="${this.d}" fill="none" stroke="${WEISS}" stroke-width="12"/>`;
    for (let i = -8; i < z / AB; i++) { const s = z - i * AB; if (s < 6 || s > this.L - 4) continue; const [x, y, w] = this.at(s); k += `<g transform="${ort(x, y)} rotate(${r1(w)})">${this.teil(i + 10)}</g>`; }
    const huetet = `translate(0 ${r1(-Math.abs(zuckt))})`;
    this.hinten.innerHTML = `<g transform="${huetet}">${this.hut[0]}</g>` + (los > 0 ? "" : ""); this.vorn.innerHTML = `<g transform="${huetet}">${this.hut[1]}</g>`;
    // Haufen: Schlingen übereinander, dazwischen Stecker
    const n = 5 + z / 52; let h = "";
    for (let i = 0; i < n; i++) { const auf = Math.min(n - i, 1), e = Math.floor(i / 5), x = 480 + (zufall(i) - 0.5) * Math.max(210 - e * 12, 70), y = 896 - e * 27 - 12 * zufall(i + 50), rx = 104 - e * 3 + 28 * zufall(i + 90), ry = 24 + 9 * zufall(i + 120), w = (zufall(i + 7) - 0.5) * 22; h += `<g transform="${ort(x, y - 60 * (1 - auf))} rotate(${r1(w)})"><ellipse rx="${r1(rx)}" ry="${r1(ry)}" fill="none" stroke="${INK}" stroke-width="22"/><ellipse rx="${r1(rx)}" ry="${r1(ry)}" fill="none" stroke="${WEISS}" stroke-width="12"/>${i % 4 === 2 ? `<g transform="translate(${r1((zufall(i + 3) - 0.5) * 120)} ${r1(ry)})">${this.teil(i)}</g>` : ""}</g>`; }
    this.haufen.innerHTML = h;
    // Hände: auf dem Kabelstück zwischen F und N, zurück in einem Bogen darüber
    const F = this.F, N = this.N, P = { x: 756, y: 900, g: 3.9, blick: 90 }, hand = i => { const p = (this.ph[Math.min(f, 300)] + i * 0.5) % 1; if (p < 0.6) { const u = p / 0.6; return { zu: [mische(F[0], N[0], u), mische(F[1], N[1], u)], hand: "faust", haelt: true }; } const u = M.weich((p - 0.6) / 0.4); return { zu: [mische(N[0], F[0], u), mische(N[1], F[1], u) - 34 * Math.sin(Math.PI * u)], hand: "offen" }; };
    const muede = anteil(f, 140, 26), takt = Math.sin(this.ph[Math.min(f, 300)] * PI2 * 2), lehn = f < 22 ? 0 : 1;
    const zieht = { blick: 90, arme: [hand(0), hand(1)], lehne: -5 * lehn + 3.4 * takt * lehn + 5 * muede, huefte: [-1.4 * lehn, 0.8 + 0.7 * takt * lehn], kopf: { neig: 2 * takt + 9 * muede }, augen: muede > 0.5 ? "halb" : "punkt", brauen: muede > 0.5 ? "sorge" : "keine", mund: muede > 0.5 ? "welle" : f < 22 ? "schmunzeln" : "gepresst" };
    const schaut = { blick: 90, ...GROSS, mund: "klein", lehne: 15, kopf: { neig: 8 }, huefte: [2, 0.6], arme: [{ winkel: [-14, 20] }, { winkel: [38, 24] }] };
    const auf2 = { blick: 45, augen: "kneifen", brauen: "sorge", mund: "welle", lehne: -3, arme: kopfHalten({ ...P, blick: 45 }) };
    const fig = { ...P, lid: M.lid(f, 1), ...folge(f, [[0, 1, zieht], [LOS, 16, schaut], [234, 11, { blick: 45, ...GROSS, mund: "klein", lehne: 2, arme: [{ winkel: [4, 20] }, { winkel: [14, 20] }] }], [246, 9, auf2]]) };
    if (los < 1) fig.ding = k; else this.hinten.innerHTML = k.replace("", "") && this.hinten.innerHTML;
    if (f >= 246) fig.kopf = { neig: 7 * Math.sin((f - 246) * 0.22) * Math.min((f - 246) / 10, 1) };
    // Am Boden liegt das Kabel vor der Bühnenfläche, aber hinter den Füßen
    this.fig.innerHTML = los < 1 ? M.zeichne(fig) : k + M.zeichne(fig);
  }
};

/* ---- 232 Hütchenspiel -------------------------------------------------- */
const p28Huetchen = {
  n: 356,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28b-r") + gs("wirbel fig vorn"); gruppen(svg, this, "wirbel fig vorn");
    this.tisch = vieleck([[430, 712], [1490, 712], [1600, 836], [320, 836]], WEISS, 5) + viereck(320, 836, 1280, 34, INK, 3) + viereck(380, 870, 1160, 230, "url(#p28b-r)", 5);
    // Tausche: [Plätze, Beginn, Dauer, Art]. Erst geschoben, dann geworfen, immer wilder. Die linke Hand bleibt links, die rechte
    // rechts: Beim Schieben übergeben sie sich die Becher in der Mitte, beim Werfen fängt jede den Becher der anderen. Kein Arm kreuzt den anderen
    this.t = []; let ab = 50; for (const [a, b, d, art, pause] of [[0, 1, 18, 0, 8], [0, 2, 18, 0, 6], [0, 2, 19, 1, 7], [1, 2, 16, 1, 6], [1, 2, 17, 2, 7], [0, 2, 18, 2, 4], [0, 2, 16, 1, 4], [0, 2, 17, 2, 3]]) { this.t.push([a, b, ab, d, art]); ab += d + pause; } this.ende = ab;
    const X = this.X = [715, 960, 1205], Y = 790, platz = [0, 1, 2]; this.weg = [];
    const LOS = 0.2, FANG = 0.8, lage = ([a, b, , , art], u, hin) => {
      const v = art ? u : sanft(u), w = Math.sin(Math.PI * v), [h1, h2] = [[-24, 34], [-14, 165], [30, 215]][art], z = M.weich(Math.min(Math.max((u - 0.14) / 0.72, 0), 1)), sd = hin ? 1 : -1;
      return [mische(X[hin ? a : b], X[hin ? b : a], v), Y - (hin ? h1 : h2) * w, art === 2 ? sd * 360 * z : art ? sd * 26 * Math.sin(2 * Math.PI * z) : 0, sd];
    };
    for (let f = 0; f <= ab; f++) {
      const pos = X.map(() => null); platz.forEach((p, i) => { pos[i] = [X[p], Y, 0, 0]; });
      const nr = this.t.findIndex(([, , s, d]) => f >= s && f < s + d), h = [null, null];
      if (nr >= 0) {
        const T = this.t[nr], [a, b, s, d, art] = T, u = (f - s) / d, i = platz.indexOf(a), j = platz.indexOf(b);
        pos[i] = lage(T, u, true); pos[j] = lage(T, u, false);
        for (const k of [0, 1]) {
          const eigen = x => this.griff(lage(T, x, k === 0)), fremd = x => this.griff(lage(T, x, k === 1));
          const [p, q, t] = art ? [eigen(Math.min(u, LOS)), fremd(Math.max(u, FANG)), M.weich(Math.min(Math.max((u - LOS) / (FANG - LOS), 0), 1))] : [eigen(u), fremd(u), M.weich(Math.min(Math.max((sanft(u) - 0.36) / 0.28, 0), 1))];
          h[k] = [mische(p[0], q[0], t), mische(p[1], q[1], t) + (art ? 26 * Math.sin(Math.PI * t) : 0)];
        }
        if (f + 1 >= s + d) { platz[i] = b; platz[j] = a; }
      }
      this.weg.push({ pos, h, nr, frei: nr >= 0 && this.t[nr][4] && (f - this.t[nr][2]) / this.t[nr][3] > LOS && (f - this.t[nr][2]) / this.t[nr][3] < FANG });
    }
    // Pausen: Die freie Hand greift hinüber, die andere bleibt am Becher
    for (const k of [0, 1]) for (let f = 0; f <= ab; f++) { const q = this.weg[f]; if (q.h[k]) continue; let n = f; while (n <= ab && !this.weg[n].h[k]) n++; const zu = this.griff([X[k * 2], Y, 0]), a = f ? this.weg[f - 1].h[k] : null; for (let m = f; m < Math.min(n, ab + 1); m++) { const nz = n > ab ? zu : this.weg[n].h[k], von = a || nz, u = M.weich((m - f + 1) / (n - f + 1)); this.weg[m].h[k] = [mische(von[0], nz[0], u), mische(von[1], nz[1], u) - Math.min(Math.abs(nz[0] - von[0]) * 0.16, 34) * Math.sin(Math.PI * u)]; } f = n; }
    this.platz = platz;
  },
  /* Griffpunkt oben auf dem Becher: Der Arm kommt von oben und liegt nie vor dem Becher; dreht mit dem Becher um dessen Mitte */
  griff([x, y, w]) { const a = w * Math.PI / 180, gy = -92; return [x - gy * Math.sin(a), y - 88 + gy * Math.cos(a)]; },
  /* Becher, schwarz, Öffnung unten; w dreht ihn um seine Mitte, von unten sieht man hinein */
  becher(x, y, w = 0, kipp = 0) { const oben = Math.cos((w + kipp) * Math.PI / 180) < 0.55; return `<g transform="${ort(x, y - 88)} rotate(${r1(w + kipp)}) translate(0 88)">${flaeche("M-70,-176L-94,0A94,19 0 0 0 94,0L70,-176A70,12 0 0 0 -70,-176Z", INK, 5)}<path d="M-89,-34A90,18 0 0 0 89,-34L86,-58A87,17 0 0 1 -86,-58Z" fill="${WEISS}"/>${strich("M-62,-158L-74,-66M62,-158L74,-66", 3, `stroke="${WEISS}" stroke-linecap="round"`)}${oben ? `<ellipse rx="92" ry="18" fill="${INK}" stroke="${WEISS}" stroke-width="3.5"/>` : `<ellipse cy="-174" rx="64" ry="9" fill="${INK}" stroke="${WEISS}" stroke-width="3"/>`}</g>`; },
  zeige(f) {
    const E = this.ende, X = this.X, Y = 790, G = 5.3, q = this.weg[Math.min(f, E)], nr = f < E ? q.nr : -1, art = nr >= 0 ? this.t[nr][4] : 0, wild = anteil(f, 52, E - 60), t = f - E;
    let s = "", vor = "", pos = q.pos.map(p => [...p]), kipp = [0, 0, 0], figur;
    // zu Beginn offen: Das Zeichen liegt unter dem mittleren Becher, beide Hände zeigen es
    const auf = 1 - weg(f, 28, 13);
    if (f < 44) { s += `<g transform="translate(960 782)">${vieleck([[-66, 13], [42, 13], [66, -18], [-42, -18]], GRUEN, 5)}${strich("M-18,-4l13,10l28,-17", 7)}</g>`; pos[1][1] -= 92 * auf; }
    let H1 = q.h.map(p => p && [...p]);
    if (f < 50) { const u = M.weich((f - 38) / 11), a = [960 - 84, Y - 96 - 92 * auf], b = [960 + 84, Y - 96 - 92 * auf]; H1 = [[mische(a[0], this.weg[50].h[0][0], u), mische(a[1], this.weg[50].h[0][1], u) - 20 * Math.sin(Math.PI * u)], [mische(b[0], this.weg[50].h[1][0], u), mische(b[1], this.weg[50].h[1][1], u) - 20 * Math.sin(Math.PI * u)]]; }
    // Enthüllung: links und rechts zugleich, dann fliegen beide Becher weg, dann der mittlere
    const A1 = 8, WURF = 38, GREIF = 52, HEB = 64, KOPF = 88; let leer = [0, 0, 0], frei = null;
    if (t >= 0) {
      const p = [0, 1, 2].map(k => this.platz.indexOf(k)), u = weg(t, A1, 9), fl = Math.max(t - WURF, 0);
      for (const [k, sd] of [[0, -1], [2, 1]]) { const i = p[k]; pos[i] = [X[k] + sd * (40 * u + 34 * fl), Y - 112 * u - 26 * fl + 1.7 * fl * fl, sd * 22 * u + sd * 21 * fl, 0]; leer[k] = u; }
      H1 = [0, 2].map(k => t > WURF ? [X[k] + (k - 1) * 18, Y - 252] : this.griff(pos[p[k]]));
      const gr = M.weich((t - WURF - 4) / (GREIF - WURF - 4)); if (t > WURF) { const aus = [[X[0] - 66, Y - 330], [X[2] + 66, Y - 330]], a = Math.min((t - WURF) / 4, 1); H1 = H1.map((h, k) => { const w = [mische(h[0], aus[k][0], a), mische(h[1], aus[k][1], a)], z = [960 + (k ? 72 : -72), Y - 128]; return [mische(w[0], z[0], gr), mische(w[1], z[1], gr)]; }); }
      const zitter = t >= GREIF && t < HEB ? 5 * Math.sin(t * 2.3) * (t - GREIF) / 12 : 0, hu = haus((t - HEB) / 10), m = p[1];
      if (t >= GREIF) { const hoch = 385 * hu, sinkt = Math.min(Math.max(t - KOPF, 0) ** 2 * 5, 133); pos[m] = [960 + zitter, Y - hoch + sinkt, 0, 0]; leer[1] = hu; H1 = [[888 + zitter, Y - 128 - hoch], [1032 + zitter, Y - 128 - hoch]]; }
      if (t >= HEB) frei = m;
    }
    const schirm = [0, 1, 2].filter(i => leer[i] > 0.02 || true).map(k => leer[k] > 0.02 ? `<ellipse cx="${X[k]}" cy="${Y}" rx="94" ry="19" fill="none" stroke="${INK}" stroke-width="3.5" stroke-dasharray="14 12"/>` : "").join(""); s += schirm;
    const fliegt = i => Math.abs(pos[i][2]) > 1;
    for (const i of [0, 1, 2].sort((a, b) => pos[a][3] - pos[b][3] || pos[a][1] - pos[b][1])) if (i !== frei) s += this.becher(...pos[i]);
    const schuett = art && f < E ? 3.5 * Math.sin(f * 2.1) * wild : t >= 0 && t < 8 ? 7 * Math.sin(t * 2) * (1 - t / 8) : 0;
    // Figur: wird mit jedem Tausch wilder, Oberkörper und Kopf gehen mit
    const mx = f < E ? ((H1[0] ? H1[0][0] : 960) + (H1[1] ? H1[1][0] : 960)) / 2 - 960 : 0, spiel = f >= 50 && f < E, P = { x: 960, y: 900, g: G };
    const arme = H1.map((h, i) => ({ zu: h || [X[i * 2], Y - 176], hand: (t > WURF && t < GREIF) || q.frei ? "offen" : "faust", haelt: !(t > WURF && t < GREIF) && !q.frei, lage: "vorn" }));
    let h;
    if (f < 50) h = { arme, mund: "schmunzeln", brauen: f < 30 ? "hoch" : "keine", kopf: { neig: 6 * Math.sin(f * 0.12) } };
    else if (spiel) { const st = nr >= 0 ? (f - this.t[nr][2]) / this.t[nr][3] : 0, hoch = art ? Math.sin(Math.PI * st) : 0, ta = (f - 50) * (0.22 + 0.16 * wild); h = { arme, x: 960 + mx * 0.3 + 10 * wild * Math.sin(ta * 1.7), lehne: mx * 0.03 + 5 * wild * Math.sin(ta), huefte: [2.4 * wild * Math.sin(ta * 1.3), -1 + 2.6 * (1 - hoch) * wild], kopf: { neig: (8 + 14 * wild) * Math.sin(ta), dx: 2 * wild * Math.sin(ta * 1.4), dy: 1.5 * wild * Math.cos(ta * 2) }, seh: [Math.sin(ta * 1.2), art ? -hoch : 0.5], augen: wild < 0.3 ? "punkt" : "gross", brauen: wild < 0.3 ? "keine" : wild < 0.7 ? "hoch" : "weit", mund: wild < 0.25 ? "schmunzeln" : "lachen" }; }
    else {
      const A = { arme, ...FROH, brauen: "hoch", huefte: [0, 0.4], kopf: { neig: 0 } }, l = { arme, ...STAUNT, seh: [-1, 0.6], kopf: { neig: -11 } }, r = { arme, ...STAUNT, seh: [1, 0.6], kopf: { neig: 11 } }, m = { arme, ...SORGE, seh: [0, 1], huefte: [0, 2.4], kopf: { dy: 1.6 } }, o = { arme, ...STAUNT, brauen: "weit", seh: [0, 0.7], huefte: [0, -1.6] };
      const z = { arme: [{ winkel: [38, 62], hand: "offen" }, { winkel: [38, 62], hand: "offen" }], mund: "welle", augen: "gross", brauen: "sorge", huefte: [0, 0.8], kopf: { neig: 5 } };
      h = folge(t, [[0, 1, A], [A1 + 4, 7, l], [A1 + 16, 7, r], [WURF + 4, 14, m], [HEB, 9, o], [KOPF + 6, 12, z]]);
      if (t < KOPF + 6) h.arme = arme;
      if (t > KOPF + 26) h.kopf = { neig: 5 * Math.cos((t - KOPF - 26) * 0.12) };
    }
    const kopfHut = frei !== null && t > KOPF; let bild = { ...P, lid: M.lid(f, 2), ...h };
    // Der letzte Becher landet auf dem Kopf und rutscht bis über die Augenbrauen
    let hut = ""; if (frei !== null) { const [bx, by] = pos[frei], k = M.stelle(bild), land = k.kopf[1] + 4 * 1 - 20, y = kopfHut ? Math.min(by, land) : by; hut = kopfHut && y >= land - 0.5 ? `<g transform="rotate(${r1(k.kopfwinkel + 4)} ${r1(k.kopf[0])} ${r1(k.kopf[1])})">${this.becher(k.kopf[0], land)}</g>` : this.becher(bx, y); }
    bild.ding = `<g transform="translate(0 ${r1(schuett)})">${this.tisch}${s}</g>` + (kopfHut ? "" : hut); bild.vorn = kopfHut ? hut : "";
    // Die Hände liegen vor den Bechern, die Beine bleiben hinter dem Tisch
    this.fig.innerHTML = M.zeichne(bild);
    // Schweiß spritzt gleichmäßig nach beiden Seiten vom Kopf, dazu Tempostriche; beides liegt hinter Figur und Bechern
    let w = spiel && wild > 0.35 ? schweiss(M.stelle(bild).kopf, 84, f) : "";
    if (nr >= 0 && f < E) for (const i of [0, 1, 2]) { if (!pos[i][3]) continue; const v = this.weg[Math.max(f - 3, 0)].pos[i], dx = pos[i][0] - v[0], dy = pos[i][1] - v[1], l = Math.hypot(dx, dy); if (l > 30) for (const o of [-40, 0, 40]) { const nx = -dy / l * o, ny = dx / l * o, cx = pos[i][0] - dx / l * 112 + nx, cy = pos[i][1] - 88 - dy / l * 112 + ny; w += strich(`M${r1(cx)},${r1(cy)}L${r1(cx - dx * 0.9)},${r1(cy - dy * 0.9)}`, 3.5, rund); } }
    if (t >= HEB && t < HEB + 14) w += strich(strahlen(960, Y - 12, 128, 170, 7, Math.PI * 1.08, Math.PI * 1.92), 5, rund);
    this.wirbel.innerHTML = w;
  }
};

/* ---- 233 Verschwindetuch ----------------------------------------------- */
/* Tuch über einem Kasten: Höhe h, halbe Breite oben o und am Saum u, Füllung Raster */
function tuch(h, o, u, w, fill) {
  const n = 8, saum = []; for (let i = 0; i <= n; i++) { const x = mische(u, -u, i / n); saum.push([x + (i % 2 ? w : -w) * 0.5, (i % 2 ? 0 : -14) + (i === 0 || i === n ? -6 : 0)]); }
  const f = [1, 3, 5, 7].map(i => `M${ecken([saum[i]])}L${r1(mische(o, -o, i / n) * 0.95)},${r1(-h * (0.62 + 0.14 * (i % 3)))}`).join("");
  return flaeche(`M${r1(-o)},${r1(-h)}Q0,${r1(-h - 10)} ${r1(o)},${r1(-h)}Q${r1(o + (u - o) * 0.35)},${r1(-h * 0.6)} ${ecken([saum[0]])}L${ecken(saum.slice(1))}Q${r1(-o - (u - o) * 0.35)},${r1(-h * 0.6)} ${r1(-o)},${r1(-h)}Z`, fill, 5) + (h > 50 ? strich(f, 3.5) : strich(`M${r1(-u * 0.6)},-12L${r1(-u * 0.2)},${r1(-h * 0.8)}L${r1(u * 0.1)},-10M${r1(u * 0.25)},${r1(-h * 0.7)}L${r1(u * 0.6)},-10`, 3.5));
}
const p28Tuch = {
  n: 270,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28t-r") + gs("links fig tuch schieber rechts striche"); gruppen(svg, this, "links fig tuch schieber rechts striche");
  },
  zeige(f) {
    const B = 900, X = 500, G = 3.9, WURF = 26, LAND = 42, SINK = 72, REIN = 118, HALT = 178, ZIEL = 1400;
    const P = { x: 860, y: B, g: G, blick: 315 };
    zeig(this.links, f < SINK + 2); this.links.innerHTML = `<g transform="translate(${X} ${B})">${FLACH.schrank(f)}</g>`;
    // Werfen: Beide Hände holen aus, schwingen das Tuch hoch und lassen es über dem Schrank los
    const hier = [[808, 716], [760, 736]], tief = [[846, 772], [800, 786]], hoch = [[768, 596], [722, 604]], a = p => [{ zu: p[1], hand: "faust" }, { zu: p[0], hand: "faust" }];
    const h = folge(f, [[0, 1, { blick: 315, arme: a(hier), mund: "schmunzeln" }], [10, 12, { blick: 315, arme: a(tief), lehne: 6, huefte: [1, 2], kopf: { neig: 4 }, mund: "gepresst" }], [22, 9, { blick: 315, arme: a(hoch), lehne: 5, huefte: [-1, -0.6], mund: "lachen", augen: "froh" }],
      [LAND, 14, { blick: 315, arme: [{ winkel: [88, 12], hand: "offen" }, { winkel: [-28, 84], hand: "faust" }], ...FROH }], [SINK - 14, 10, { blick: 315, arme: [{ winkel: [96, 20], hand: "offen" }, { winkel: [-28, 84], hand: "faust" }], ...GROSS, mund: "lachen", lehne: 3 }],
      [SINK + 9, 7, { blick: 315, arme: [{}, {}], ...GROSS, mund: "lachen" }], [SINK + 15, 9, { blick: 360, arme: [{}, {}], ...FROH }], [SINK + 23, 11, { blick: 360, arme: [{ winkel: [38, 58], hand: "offen" }, { winkel: [38, 58], hand: "offen" }], ...FROH, kopf: { neig: 5 } }],
      [REIN + 14, 7, { blick: 360, arme: [{}, {}], ...FROH }], [REIN + 20, 14, { blick: 405, arme: [{ winkel: [10, 30] }, { winkel: [26, 40] }], ...GROSS, mund: "gerade", kopf: { neig: -3 } }],
      [HALT, 9, { blick: 405, arme: [{ winkel: [-34, 88], hand: "offen" }, { winkel: [64, 40], hand: "offen" }], ...STAUNT, lehne: -6, huefte: [-1, 1] }],
      [HALT + 34, 16, { blick: 405, arme: [{ winkel: [-22, 40] }, { winkel: [30, 66], hand: "offen" }], ...GROSS, mund: "schief", kopf: { neig: 8 } }]]);
    const s = M.stelle({ ...P, ...h }), W0 = "url(#p28t-r)"; let t = "", inHand = "";
    if (f < WURF + 3) { const [p, q] = [s.haende[0], s.haende[1]], l = mische(150, 90, anteil(f, 22, 7)), sw = 40 * Math.sin((f - 10) * 0.25) * anteil(f, 10, 8); const x0 = Math.min(p[0], q[0]) - 10, x1 = Math.max(p[0], q[0]) + 10, y0 = (p[1] + q[1]) / 2 - 6; inHand = flaeche(`M${r1(x0)},${r1(q[1] - 6)}Q${r1((x0 + x1) / 2)},${r1(y0 + 16)} ${r1(x1)},${r1(p[1] - 6)}L${r1(x1 + 22 + sw)},${r1(y0 + l)}L${r1((x0 + x1) / 2 + 22 + sw)},${r1(y0 + l - 14)}L${r1((x0 + x1) / 2 + sw)},${r1(y0 + l + 4)}L${r1(x0 + sw)},${r1(y0 + l - 14)}L${r1(x0 - 22 + sw)},${r1(y0 + l)}Z`, W0, 5) + strich(`M${r1(x0 + 16)},${r1(y0 + 22)}L${r1(x0 + sw)},${r1(y0 + l - 14)}M${r1(x1 - 16)},${r1(y0 + 22)}L${r1((x0 + x1) / 2 + 22 + sw)},${r1(y0 + l - 14)}`, 3.5); }
    else if (f < LAND) { // im Flug: der Ballen öffnet sich, steigt über den Schrank und fällt
      const u = (f - WURF - 3) / (LAND - WURF - 3), x = mische(740, X, haus(u * 0.9 + 0.1)), y = mische(660, 446, u) - 4 * 170 * u * (1 - u), br = mische(60, 128, u), hh = mische(90, 200, u); t = `<g transform="translate(${r1(x)} ${r1(y + hh)}) rotate(${r1(-16 * (1 - u))})">${tuch(hh, br, mische(80, 190, u), 18 * Math.sin(f), W0)}</g>`;
    } else { const q = f - LAND, f1 = sanft(q / 7), sink = anteil(f, SINK, 15) ** 1.8, feder = q > 6 && f < SINK ? 7 * Math.sin((q - 6) * 0.8) * Math.exp(-(q - 6) / 7) : 0; const unten = mische(446 + 200, B + 12, f1); t = `<g transform="translate(${X} ${r1(unten)})">${tuch(mische(unten - 446 + feder, 38, sink), mische(128, 150, sink), mische(mische(190, 158, f1), 236, sink), (1 - sink) * 10 * Math.sin(f * 0.5) * (f < SINK ? Math.exp(-q / 9) : 1), W0)}</g>`; }
    this.tuch.innerHTML = t;
    this.fig.innerHTML = M.zeichne({ ...P, lid: M.lid(f, 4), ...h, ding: inHand });
    // Von rechts schiebt jemand denselben Schrank wieder herein: Er rollt nur, solange geschoben wird
    let r = ""; const c = M.gang(f, { von: 2280, bis: ZIEL + 268, y: B, ab: REIN - 6, g: G, takt: 8 });
    if (f >= REIN - 8) {
      const x = c.x - 268, stoss = f > HALT - 30 && !c.unterwegs, w = 0, los = f - (REIN - 6 + c.dauer), k = M.weich(los / 14);
      const druck = [{ zu: [x + 118, 672], hand: "offen" }, { zu: [x + 118, 704], hand: "offen" }], ruht = [{ winkel: [70, 12], hand: "offen" }, { winkel: [-26, 58] }];
      const d = M.stelle({ ...c, g: G, wer: "schnauzer", lid: M.lid(f, 9), mund: "keiner", lehne: mische(15, 0, k), arme: los <= 0 ? druck : [0, 1].map(i => ({ von: druck[i], nach: ruht[i], t: k })) });
      r = `<g transform="translate(${r1(x)} ${B}) rotate(${r1(los > 0 ? 1.6 * Math.sin(los * 0.7) * Math.exp(-los / 6) : c.unterwegs ? 0.5 * Math.sin(f * 0.8) : 0)})">${FLACH.schrank(f)}</g>`; this.schieber.innerHTML = d.svg; this.rechts.innerHTML = r;
    } else { this.schieber.innerHTML = ""; this.rechts.innerHTML = ""; }
    let st1 = ""; if (f >= SINK + 10 && f < SINK + 24) st1 = strich(`M${X - 262},${B - 52}l-50,-26M${X - 272},${B - 12}l-58,-6M${X + 262},${B - 52}l50,-26M${X + 272},${B - 12}l58,-6`, 5, rund);
    this.striche.innerHTML = st1;
  }
};

/* ---- 234 Gedankenlesen ------------------------------------------------- */
const p28Gedanken = {
  n: 288,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28g-r") + gs("fig sagt denkt"); gruppen(svg, this, "fig sagt denkt");
    const f = (x, y, g, r) => `<text x="${x}" y="${y}" transform="rotate(${r} ${x} ${y})" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="${g}">?</text>`;
    this.r = [
      // sagt: alles klar.  denkt: lauter Fragen
      [`${vieleck([[-86, -86], [86, -86], [86, 86], [-86, 86]], GRUEN, 5)}${haken(0, 6, 116, 18)}`, f(-104, 34, 170, -12) + f(6, 66, 230, 4) + f(116, 20, 150, 14)],
      // sagt: Termin steht.  denkt: Bett
      [`${viereck(-112, -84, 224, 186, WEISS, 5)}${viereck(-112, -84, 224, 44, INK, 5)}${strich("M-64,-104v34M64,-104v34", 7)}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => viereck(-88 + (i % 4) * 47, -18 + Math.floor(i / 4) * 54, 32, 34, WEISS, 3.5)).join("")}${haken(20, 34, 90, 14)}`,
        `${strich("M-150,-40V92M150,14V92", 9)}${viereck(-150, 22, 300, 42, WEISS, 5)}${flaeche("M-134,22V-6H-62V22Z", WEISS, 5)}${flaeche("M-50,22Q-30,-34 40,-22Q130,-26 146,22Z", "url(#p28g-r)", 5)}${strich("M34,-84H74L34,-44H74M96,-118H126L96,-88H126", 7)}`],
      // sagt: es geht aufwärts.  denkt: Eis
      [`${strich("M-118,-90V84H124", 7)}${strich("M-92,54L-40,10L6,28L96,-66M50,-72L100,-70L98,-20", 10)}`,
        `${flaeche("M-56,0L0,128L56,0Z", WEISS, 5)}${strich("M-34,46L22,4M-14,92L44,26M34,46L-22,4M14,92L-44,26", 3.5)}${kreis(-30, -26, 42, WEISS, 5)}${kreis(32, -26, 42, "url(#p28g-r)", 5)}${kreis(0, -80, 42, WEISS, 5)}${strich("M8,-122Q14,-146 34,-150", 5)}`]];
  },
  zeige(f) {
    const T = 92, i = Math.min(Math.floor((f - 8) / T), 2), t = f - 8 - i * T, z = 1 - weg(t, 82, 8);
    const s = f < 8 ? 0 : plopp(t, 6, 10) * z, d = f < 8 ? 0 : plopp(t, 28, 12) * z, wipp = 6 * Math.sin(f * 0.09), R = this.r[Math.max(i, 0)];
    const P = { x: 930, y: 962, g: 6, blick: 45, strich: 6 }, still = { arme: [{}, {}], mund: "ruhig" }, spricht = t > 6 && t < 40 && Math.floor(t / 5) % 2 === 0, redet = { ...FROH, arme: [{}, { winkel: [38, 72 + 8 * Math.sin(t * 0.35)], hand: "offen" }], kopf: { neig: 3 * Math.sin(t * 0.3) } };
    const plan = [[0, 1, still], [2, 12, redet], [44, 14, { ...still, mund: "gerade", seh: [-0.7, -0.4] }]]; if (i === 2) plan.push([56, 12, { ...SORGE, mund: "gerade", arme: [{}, { zu: [1010, 640], hand: "offen" }], lehne: -3 }], [80, 11, still]); else plan.push([80, 11, still]);
    const h = f < 8 ? still : folge(t, plan); if (f >= 8 && h.mund === "lachen" && spricht) h.mund = "sprechen";
    const a = M.stelle({ ...P, lid: M.lid(f, 6), ...h }), [kx, ky] = a.kopf; this.fig.innerHTML = a.svg;
    // Gesagtes rechts am Mund, Gedachtes links über dem Kopf
    this.sagt.innerHTML = s > 0.02 ? `<g transform="translate(${r1(kx + 124)} ${r1(ky + 34)}) scale(${s.toFixed(3)})">${blase(400, -180, 300, 190, 5)}<g transform="translate(400 -184)">${R[0]}</g></g>` : "";
    this.denkt.innerHTML = d > 0.02 ? `<g transform="translate(${r1(kx - 96)} ${r1(ky - 56)}) scale(${d.toFixed(3)})">${gedanke(-470, -50 + wipp, 285, 195, 5)}<g transform="translate(-470 ${r1(-50 + wipp)})">${R[1]}</g></g>` : "";
  }
};

/* ---- 258 Dornröschenamt ------------------------------------------------ */
const p28Amt = {
  n: 300,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28a-r") + gs("uhr fenster hinten tresen ranken zs besuch"); gruppen(svg, this, "uhr fenster hinten tresen ranken zs besuch");
    const T = 940, felder = [196, 480, 764].map(x => viereck(x, 774, 250, 126, "url(#p28a-r)", 3.5)).join("");
    this.tresen.innerHTML = viereck(160, 734, 890, T - 734, WEISS, 5) + felder + viereck(130, 700, 950, 34, WEISS, 5) + [["drucker", 236], ["akten", 590], ["tasse", 980]].map(([n, x]) => `<g transform="translate(${x} 700)">${flach(n, "p28a-r")}</g>`).join("");
    // Ranken: Verlauf, Beginn und Seite der Blätter
    this.r = [[[60, 960], [70, 800], [150, 690], [270, 740], [360, 820], [500, 760], [600, 690], [700, 640], [790, 720], [900, 800], [1010, 760], [1110, 650]],
      [[1160, 960], [1120, 830], [1150, 660], [1100, 520], [1180, 380], [1140, 250], [1230, 150], [1400, 130], [1560, 160], [1640, 260]],
      [[20, 960], [36, 700], [90, 520], [40, 360], [120, 210], [260, 130], [420, 170], [560, 100], [720, 150], [860, 90]],
      [[1290, 960], [1330, 850], [1250, 750], [1310, 640], [1420, 700], [1500, 620], [1440, 520]]].map((p, i) => { const d = kurve(p), e = document.createElementNS(NS, "path"); e.setAttribute("d", d); const L = e.getTotalLength(), b = []; for (let s = 46, j = 0; s < L - 20; s += 58, j++) { const a = e.getPointAtLength(s), c = e.getPointAtLength(s + 3); b.push([s, a.x, a.y, Math.atan2(c.y - a.y, c.x - a.x) * 180 / Math.PI + (j % 2 ? 58 : -58), 0.85 + 0.35 * zufall(j + i * 20)]); } return { d, L, b, ab: 12 + i * 9 }; });
  },
  zeige(f) {
    const OFF = 172, auf = weg(f, OFF, 16), wach = f >= OFF + 12, G = 3.6;
    // Fenster mit zwei Läden; dahinter die Sonne
    const wx = 1230, wy = 300, wb = 350, wh = 400, my = wy + wh * 0.72;
    let fe = viereck(wx, wy, wb, wh, PAPIER, 5) + (auf > 0 ? kreis(wx + wb / 2, wy + 190, 60, WEISS, 5) + strich(strahlen(wx + wb / 2, wy + 190, 82, 82 + 40 * auf + 5 * Math.sin(f * 0.3), 12), 5, rund) : "") + strich(`M${wx + wb / 2},${wy}V${wy + wh}`, 5) + viereck(wx - 26, wy + wh, wb + 52, 22, WEISS, 5);
    const lb = mische(wb / 2, -116, auf), schraeg = 34 * Math.sin(Math.PI * Math.min(auf, 1) * 0.5), laden = s => { const x0 = s > 0 ? wx : wx + wb, x1 = x0 + s * lb; let g = vieleck([[x0, wy], [x1, wy - schraeg], [x1, wy + wh + schraeg], [x0, wy + wh]], WEISS, 5); if (Math.abs(lb) > 30) g += strich([...Array(8).keys()].map(i => { const v = 0.1 + i * 0.115, y0 = wy + wh * v, y1 = wy - schraeg + (wh + 2 * schraeg) * v; return `M${r1(mische(x0, x1, 0.16))},${r1(mische(y0, y1, 0.16))}L${r1(mische(x0, x1, 0.8))},${r1(mische(y0, y1, 0.8))}`; }).join(""), 3.5); return g; };
    const kx = wx + wb - lb * 0.9, ky = my + schraeg * 0.4; fe += laden(1) + laden(-1) + (lb > 0 ? kreis(kx, ky, 9, INK, 2) : "");
    this.fenster.innerHTML = fe;
    // Uhr: steht, läuft nach dem Öffnen nach
    const w = wach ? (f - OFF - 12) * 9 : 0; this.uhr.innerHTML = kreis(285, 325, 84, WEISS, 5) + strich("M285,254v14M285,382v14M214,325h14M342,325h14", 5) + `<g transform="translate(285 325)"><g transform="rotate(${r1(-60 + w / 12)})">${strich("M0,8V-36", 7, rund)}</g><g transform="rotate(${r1(48 + w)})">${strich("M0,10V-56", 5, rund)}</g></g>${kreis(285, 325, 6, INK, 2)}`;
    // Ranken wachsen, bis das Licht kommt, dann schnellen sie zurück
    let r = "", bl = ""; for (const q of this.r) {
      const l = q.L * sanft((f - q.ab) / 118) * (1 - sanft((f - OFF - 6) / 32)); if (l < 6) continue;
      const da = ` stroke-dasharray="${r1(l)} ${r1(q.L + 50)}" stroke-linecap="round" fill="none"`;
      r += `<path d="${q.d}"${da} stroke="${INK}" stroke-width="20"/><path d="${q.d}"${da} stroke="${WEISS}" stroke-width="10"/>`;
      q.b.forEach(([s, x, y, wi, g], j) => { const a = Math.min(Math.max((l - s) / 60, 0), 1), k = a * g; if (a > 0.05) bl += j % 3 === 2 ? `<g transform="${ort(x, y)} rotate(${r1(wi)}) scale(${k.toFixed(2)})">${vieleck([[4, -8], [34, 0], [4, 8]], INK, 2)}</g>` : `<g transform="${ort(x, y)} rotate(${r1(wi + 4 * Math.sin(f * 0.07 + j))}) scale(${k.toFixed(2)})">${flaeche("M6,0Q30,-34 78,0Q30,34 6,0Z", j % 2 ? WEISS : "url(#p28a-r)", r1(5 / Math.max(k, 0.4)))}${strich("M10,0H54", r1(3 / Math.max(k, 0.4)))}</g>`; });
    }
    this.ranken.innerHTML = r + bl;
    // Schlaf: aufsteigende Z
    let z = ""; if (f < OFF + 14) for (const [x, y, v] of [[430, 480, 0], [830, 480, 0.45]]) for (let i = 0; i < 3; i++) { const t = ((f / 66 + v + i / 3) % 1), g = 0.5 + 0.8 * t, s = x < 600 ? 1 : -1; if (t > 0.08 && t < 0.9) z += `<g transform="${ort(x + s * 80 * t, y - 180 * t)} scale(${g.toFixed(2)})">${strich("M-20,-22H20L-20,22H20", r1(6 / g))}</g>`; }
    this.zs.innerHTML = z;
    // Zwei schlafen am Tresen: Kopf zur Seite, der Atem hebt sie; dann strecken sie sich
    const a1 = Math.sin(f / 66 * PI2), a2 = Math.sin(f / 66 * PI2 + 2), schlaf = (s, a) => ({ kopf: { neig: s * (15 + 1.5 * a), dy: 2.4 - 0.8 * a, dx: s * 1.6 }, lid: 1, mund: a > 0 ? "o" : "klein", huefte: [0, 1.4 - 0.8 * a], arme: [{}, {}] });
    const wachA = { arme: [{ winkel: [148, 18], hand: "offen" }, { winkel: [146, 22], hand: "offen" }], augen: "kneifen", mund: "staunen", kopf: { neig: -7 }, huefte: [0, -1.2] }, wachB = { ...GROSS, mund: "klein", kopf: { neig: 0 }, arme: [{}, {}] };
    const A = { x: 400, y: 916, g: G, ...folge(f, [[0, 1, schlaf(1, a1)], [OFF + 14, 13, wachA], [OFF + 52, 14, { ...FROH, arme: [{}, { winkel: [36, 88], hand: "offen" }], kopf: { neig: 3 } }]]) };
    const B = { x: 800, y: 916, g: G, wer: "dutt", ...folge(f, [[0, 1, schlaf(-1, a2)], [OFF + 24, 9, wachB], [OFF + 46, 15, { ...FROH, arme: [{}, { winkel: [112 + 9 * Math.sin(f * 0.35) * anteil(f, OFF + 60, 8), 46], hand: "offen" }], kopf: { neig: -3 } }]]) };
    this.hinten.innerHTML = M.zeichne(A) + M.zeichne(B);
    // jemand kommt von rechts, fasst den Riegel und zieht den Laden auf
    const P = { x: 1652, y: 962, g: G }, c = M.gang(f, { von: 2090, bis: P.x, y: P.y, ab: 92, g: G, takt: 7 }), da = 92 + c.dauer;
    if (f < da) this.besuch.innerHTML = f < 90 ? "" : M.zeichne({ ...c, g: G, wer: "brille", mund: "ruhig", lid: M.lid(f, 8) });
    else {
      const los = { winkel: [40, 40], hand: "offen" };
      const h = folge(f, [[0, 1, { blick: 270, arme: [{}, {}], mund: "ruhig" }], [da, 10, { blick: 300, arme: [{}, {}], ...GROSS, mund: "klein" }], [OFF - 16, 13, { blick: 300, arme: [{ zu: [kx > 1530 ? 1566 : kx, ky], hand: "faust" }, {}], mund: "gepresst", brauen: "gerade" }], [OFF + 8, 12, { blick: 315, arme: [los, {}], mund: "lachen" }], [OFF + 34, 18, { blick: 360, arme: [{ winkel: [48, -100] }, { winkel: [48, -100] }], ...FROH }]]);
      this.besuch.innerHTML = M.zeichne({ ...P, wer: "brille", lid: M.lid(f, 8), ...h });
    }
  }
};

/* ---- 259 Spiegel an der Wand ------------------------------------------- */
const p28Spiegel = {
  n: 270,
  baue(svg) {
    const [x, y, b, h] = [1010, 170, 600, 700], rahmen = (r, w, fill) => vieleck([[x - r, y + h + r], [x - r, y - r * 0.6], [x + b / 2 - 90, y - r * 0.6], [x + b / 2, y - 100 - r * 0.4], [x + b / 2 + 90, y - r * 0.6], [x + b + r, y - r * 0.6], [x + b + r, y + h + r]], fill, w);
    svg.innerHTML = grundflaeche("p28m-r") + rahmen(44, 5, INK) + rahmen(24, 3.5, WEISS) + `<clipPath id="p28m-c"><rect x="${x}" y="${y}" width="${b}" height="${h}"/></clipPath>${viereck(x, y, b, h, PAPIER, 5)}<g clip-path="url(#p28m-c)">${gs("stapel bild")}</g>${viereck(x, y, b, h, "none", 5)}${strich(`M${x + 26},${y + 120}L${x + 120},${y + 26}M${x + 26},${y + 170}L${x + 170},${y + 26}`, 3.5, rund)}${[[x - 22, y + h + 22], [x + b + 22, y + h + 22], [x - 22, y + 8], [x + b + 22, y + 8]].map(([a, c]) => vieleck([[a - 30, c], [a, c - 30], [a + 30, c], [a, c + 30]], WEISS, 5)).join("")}${gs("fig marken")}`;
    gruppen(svg, this, "stapel bild fig marken");
  },
  zeige(f) {
    // Was die Figur nicht zeigt, zeigt der Spiegel: ein wachsender Stapel Unerledigtes. Jeder Ordner fällt und setzt sich
    const B = 836; let s = ""; const turm = (x, n, ab, sd) => { const wank = 1.6 * Math.sin(f * 0.13 + sd); for (let i = 0; i < n; i++) { const t = f - ab - i * 4; if (t <= 0) continue; const hoch = Math.max(300 - 4.6 * t * t, 0), nach = t > 8 && t < 14 ? 4 * Math.sin((t - 8) / 6 * Math.PI) : 0, y = B - (i + 1) * 46 - hoch + nach, dx = 16 * (zufall(i + sd) - 0.5) + wank * i * 0.5; s += viereck(x - 80 + dx, y, 160, 46, i % 3 === 1 ? "url(#p28m-r)" : WEISS, 5) + viereck(x - 58 + dx, y + 13, 54, 20, WEISS, 3.5) + (i % 4 === 2 ? vieleck([[x + 80 + dx, y + 12], [x + 108 + dx, y + 28], [x + 80 + dx, y + 36]], WEISS, 3.5) : ""); } };
    turm(1514, 11, 96, 3); turm(1404, 7, 112, 11); this.stapel.innerHTML = s;
    // Hände in die Hüften gestemmt, beide Ellbogen zeigen nach außen; sd: Blickseite
    const stemmt = (P, sd) => { const a = [{ zu: [P.x - sd * 13 * P.g, P.y - 35 * P.g], hand: "faust", lage: "vorn", ellbogen: sd }, { zu: [P.x + sd * 15 * P.g, P.y - 36 * P.g], hand: "faust", lage: "vorn", ellbogen: -sd }]; return sd > 0 ? a : [a[1], a[0]]; };
    const E = { x: 540, y: 936, g: 4.4, blick: 45 }, S = { x: 1206, y: B, g: 3.9 };
    const stolz = { arme: stemmt(E, 1), ...FROH, huefte: [0, -0.4], kopf: { neig: -5 } }, nick = { ...stolz, kopf: { neig: -5 + 3 * Math.sin(f * 0.35) } };
    const e = folge(f, [[0, 1, { arme: [{}, {}] }], [10, 14, nick], [76, 12, { arme: [{}, {}], ...GROSS, mund: "klein", kopf: { neig: 4 }, lehne: 4 }], [120, 14, { arme: [{ winkel: [-14, 34] }, { winkel: [34, 66], hand: "offen" }], brauen: "hoch", mund: "schief", kopf: { neig: 8 }, lehne: 0 }], [172, 12, { arme: [{}, kinn({ ...E })], ...SORGE, kopf: { neig: -3 }, lehne: -4 }], [206, 22, { arme: [{ winkel: [2, 8] }, { winkel: [4, 8] }], augen: "halb", brauen: "sorge", mund: "runter", kruemme: 20, lehne: 3, kopf: { neig: 10 } }]]);
    this.fig.innerHTML = M.zeichne({ ...E, lid: M.lid(f, 2), ...e });
    // Spiegelbild: erst dieselbe Haltung seitenverkehrt, dann eigene Meinung
    const gleich = h => ({ ...h, blick: 315, arme: h.arme[0].zu ? stemmt(S, -1) : [h.arme[1], h.arme[0]] });
    const ernst = { blick: 315, arme: stemmt(S, -1), augen: "halb", brauen: "skeptisch", mund: "schief", kopf: { neig: 0 }, huefte: [0, 0] }, zeigt = { blick: 405, arme: [{ winkel: [-6, 22] }, { winkel: [80, 0], hand: "offen" }], augen: "halb", brauen: "hoch", mund: "gerade", kopf: { neig: -3 } };
    const u = f - 150, kopfschuettel = u > 0 && u < 40 ? Math.sin(u / 40 * PI2 * 2.5) * Math.sin(Math.PI * u / 40) ** 0.5 : 0;
    const b = folge(f, [[0, 1, gleich({ arme: [{}, {}] })], [10, 14, gleich(nick)], [56, 14, ernst], [86, 14, zeigt], [134, 14, ernst], [200, 14, { ...zeigt, brauen: "hoch", mund: "schief", arme: [{ winkel: [-14, 40] }, { winkel: [60, 16], hand: "offen" }] }]]);
    b.blick += 20 * kopfschuettel; if (kopfschuettel) b.seh = [0.5 * kopfschuettel, 0];
    this.bild.innerHTML = M.zeichne({ ...S, lid: u > 4 && u < 36 ? 1 : M.lid(f, 2), ...b });
    this.marken.innerHTML = f >= 18 && f < 56 ? strich(strahlen(560, 640, 330, 372, 5, -2.5, -0.64), 5, rund) : "";
  }
};

/* ---- 261 Des Kaisers neue Software ------------------------------------- */
const p28Kaiser = {
  n: 270,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28k-r") + `${vieleck([[1120, 690], [1220, 690], [1240, 896], [1100, 896]], "url(#p28k-r)", 5)}${viereck(990, 894, 360, 30, WEISS, 5)}${viereck(790, 120, 760, 570, INK, 5)}${viereck(822, 152, 696, 480, PAPIER, 5)}${viereck(1140, 654, 60, 12, WEISS, 3)}` + gs("glanz a b k marken"); gruppen(svg, this, "glanz a b k marken");
  },
  zeige(f) {
    // leerer Schirm: nur ein Lichtstreif wandert darüber
    const g = (f % 90) / 34, x = 822 + 696 * g; this.glanz.innerHTML = g < 0.86 && f < 150 ? strich(`M${r1(Math.min(x + 90, 1512))},${160}L${r1(Math.max(x - 40, 830))},${624}M${r1(Math.min(x + 118, 1512))},${160}L${r1(Math.max(x - 12, 830))},${624}`, 3.5) : "";
    let m = ""; if (f >= 24 && f < 150) for (let i = 0; i < 5; i++) { const t = ((f + i * 14) % 44) / 44, x = [130, 300, 420, 690, 560][i], y = [420, 350, 440, 470, 370][i], r = 26 * Math.sin(Math.PI * t); if (r > 6) m += vieleck([[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], WEISS, 3.5); }
    // die Frage des Kindes
    const q = plopp(f, 148, 11) * (1 - weg(f, 222, 8)); if (q > 0.02) m += `<g transform="translate(1610 652) scale(${q.toFixed(3)})">${blase(104, -214, 120, 118, 5)}<text x="104" y="-158" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="172">?</text></g>`;
    this.marken.innerHTML = m;
    // Zwei schwärmen, bis die Frage kommt; dann schauen sie zum ersten Mal wirklich hin
    const F0 = 158, nick = v => 1.6 * Math.max(Math.sin((f - v) * 0.24), 0) * (f < F0 ? 1 : 0);
    const A = { x: 230, y: 922, g: 3.9, blick: 45 }, Bb = { x: 560, y: 922, g: 3.9, blick: 45, wer: "dutt" }, fr = M.freude(f, { blick: 45, takt: 34 });
    const a = folge(f, [[0, 1, { arme: [{}, {}] }], [12, 14, { ...fr, mund: "lachen" }], [F0, 14, { arme: [{ winkel: [4, 14] }, { winkel: [10, 12] }], ...GROSS, mund: "gerade", lehne: 3, kopf: { neig: 4 } }], [F0 + 40, 14, { arme: [{ winkel: [6, 12] }, kinn({ ...A, kopf: { neig: 6 } })], brauen: "skeptisch", mund: "schief", kopf: { neig: 6 } }]]);
    const b = folge(f, [[0, 1, { arme: [{}, {}] }], [20, 14, { arme: [{ zu: [566, 696], lage: "vorn" }, { zu: [598, 690], lage: "vorn" }], ...FROH, kopf: { neig: 4 + 2 * Math.sin(f * 0.12), dy: nick(20) } }], [F0 + 8, 14, { arme: [{ winkel: [4, 14] }, { winkel: [10, 12] }], ...GROSS, mund: "gerade", lehne: 5, kopf: { neig: 5 } }], [F0 + 52, 16, { arme: [{ winkel: [6, 12] }, { winkel: [32, 60], hand: "offen" }], ...GROSS, mund: "schief", kopf: { neig: 9 } }]]);
    this.a.innerHTML = M.zeichne({ ...A, lid: M.lid(f, 1), ...a }); this.b.innerHTML = M.zeichne({ ...Bb, lid: M.lid(f, 4), ...b });
    const c = M.gang(f, { von: 2020, bis: 1640, y: 922, ab: 84, g: 2.8, takt: 6.5 }), da = 84 + c.dauer, K = { x: 1640, y: 922, g: 2.8, lid: M.lid(f, 7) };
    this.k.innerHTML = f < 82 ? "" : f < da ? M.zeichne({ ...c, g: 2.8, mund: "ruhig" }) : M.zeichne({ ...K, ...folge(f, [[0, 1, { blick: 270, arme: [{}, {}], mund: "ruhig" }], [Math.max(da, 134), 14, { blick: 315, arme: [{ winkel: [102, 0], hand: "zeigen" }, {}], ...STAUNT, kopf: { neig: -6 } }], [226, 14, { blick: 315, arme: [{ winkel: [-24, 96] }, { winkel: [-30, 100] }], mund: "schmunzeln", kopf: { neig: -3 } }]]) });
  }
};

/* ---- 262 Hase und Igel, ohne Tiere ------------------------------------- */
const p28Igel = {
  n: 312,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28i-r") + gs("fl fr tafeln fig marken"); gruppen(svg, this, "fl fr tafeln fig marken");
    let k = ""; for (let z = 0; z < 3; z++) for (let i = 0; i < 6; i++) if ((i + z) % 2) k += `<rect x="${i * 34}" y="${z * 34}" width="34" height="34"/>`;
    const tafel = x => viereck(x + 18, 390, 18, 512, WEISS, 5) + viereck(x + 168, 390, 18, 512, WEISS, 5) + viereck(x, 540, 204, 316, WEISS, 5) + `<g transform="translate(${x} 410)">${viereck(0, 0, 204, 102, WEISS, 5)}${k}</g>` + strich(`M${x + 30},620h144M${x + 30},670h144M${x + 30},720h90`, 3.5);
    this.tafeln.innerHTML = tafel(50) + tafel(1666);
    // Ein Lauf in einem Zug mit drei Wendungen; die Uhr läuft in der Wendung langsamer und mit jeder Strecke müder. Weil nur die
    // Zeit gedehnt wird, bleiben die Füße stehen, wo sie aufsetzen
    const G = this.G = 3.8, AB = this.AB = 14, lauf = this.lauf = t => M.weg(t, { punkte: [[420, 900], [1322, 900], [600, 900], [1322, 900], [960, 900]], ab: 0, g: G, lauf: true, takt: 7.2, schritt: 37 });
    const D = lauf(0).dauer, X = Array.from({ length: Math.ceil(D) + 1 }, (_, t) => lauf(t).x), K = []; for (let t = 4; t < X.length - 4; t++) { const s = X.slice(t - 4, t + 5), m = X[t]; if ((m === Math.max(...s) || m === Math.min(...s)) && (!K.length || t > K[K.length - 1] + 12)) K.push(t); }
    this.uhr = []; const wann = K.map(() => 0); for (let t = 0; t < D;) { this.uhr.push(t); K.forEach((k, i) => { if (!wann[i] && t >= k) wann[i] = AB + this.uhr.length - 1; }); t += (1.05 - 0.42 * M.weich(t / D)) * (1 - 0.62 * Math.max(...K.map(k => Math.exp(-(((t - k) / 6) ** 2))))); }
    const E = this.E = AB + this.uhr.length; this.uhr.push(D); this.l = [[AB, wann[0]], [wann[0], wann[1]], [wann[1], wann[2]], [wann[2], E]].map(([ab, bisBild]) => ({ ab, bisBild }));
    const w = (ab, von, bis) => { const o = { von, bis, y: 900, ab, g: 3.4, takt: 4.5, schritt: 17 }; return { ...o, bisBild: ab + M.gang(0, o).dauer }; }, [a, b, c, d] = this.l;
    this.wr = [w(a.ab + 14, 1768, 1530), w(b.ab + 24, 1530, 1768), w(c.ab + 14, 1768, 1530), w(d.bisBild + 14, 1530, 1300)];
    this.wl = [w(b.ab + 8, 152, 390), w(c.ab + 24, 390, 152), w(d.ab + 14, 152, 390), w(d.bisBild + 14, 390, 680)];
  },
  /* Formular mit Beinen; q: Haltung aus gang(), s: Seite, nach der es schaut und winkt */
  formular(q, s, f, wink, v) {
    const g = 3.4, hx = q.x + (q.huefte ? q.huefte[0] : 0) * g, hy = q.y - 104 + (q.huefte ? q.huefte[1] : 0) * g, geht = q.unterwegs, atem = geht ? 0 : 2.4 * Math.sin(f * 0.15 + v);
    let b = ""; for (const i of [1, 0]) {
      const p = q.beine[i], w = (p.winkel || 0) * Math.PI / 180 * s, T = [p.fuss[0] - 6 * s, p.fuss[1] - 13], k = M.knochen([hx + (geht ? 0 : (i ? 26 : -26)), hy - 14], T, 54, 54, -s);
      const kn = M.offen(M.gebogen([[hx + (geht ? 0 : (i ? 26 : -26)), hy - 14], k.E, k.T], 16)); b += `<path d="${kn}" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round"/><path d="${kn}" fill="none" stroke="${WEISS}" stroke-width="11" stroke-linecap="round"/><g transform="translate(${r1(k.T[0])} ${r1(k.T[1])}) rotate(${r1(w * 180 / Math.PI)}) scale(${s} 1)"><path d="M-13,13V-3Q-12,-11 0,-10Q26,-8 30,6V13Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`;
    }
    // winkender Arm: Oberarm schräg nach oben, der Unterarm pendelt
    const o = -38 + 6 * Math.sin(f * 0.21 + v), u = -88 + 26 * Math.sin(f * 0.42 + v) * wink, S = [78, -168], E = [S[0] + 52 * Math.cos(o * Math.PI / 180), S[1] + 52 * Math.sin(o * Math.PI / 180)], Hd = [E[0] + 54 * Math.cos(u * Math.PI / 180), E[1] + 54 * Math.sin(u * Math.PI / 180)], arm = M.offen(M.gebogen([S, E, Hd], 14));
    const ruh = M.offen(M.gebogen([[-78, -168], [-104, -118], [-92, -66]], 14)), zieh = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="21" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="11" stroke-linecap="round"/>`;
    return b + `<g transform="translate(${r1(hx)} ${r1(hy + atem)}) rotate(${r1(geht ? 3 * s : 0)})"><g transform="scale(${s} 1)">${zieh(arm)}${zieh(ruh)}</g>${vieleck([[-84, -250], [46, -250], [84, -212], [84, 10], [-84, 10]], WEISS, 5)}${strich("M46,-250V-212H84", 5)}${strich("M-56,-200H20M-56,-166H56M-56,-132H56M-56,-98H26", 3.5)}${viereck(-56, -70, 112, 48, PAPIER, 3.5)}${strich("M-42,-34H42", 3)}</g>`;
  },
  zeige(f) {
    const G = this.G, L = this.l, i = L.reduce((q, l, j) => f >= l.ab ? j : q, -1), rennt = i >= 0 && f < this.E, sd = i % 2 === 1 ? -1 : 1;
    const form = (wege, s0, v) => { let q = null, s = s0, wink = 1; for (const w of wege) if (f >= w.ab) { q = M.gang(f, w); s = q.unterwegs ? Math.sign(w.bis - w.von) : s0; wink = q.unterwegs ? 0.4 : 1; } if (!q || (!q.unterwegs && Math.abs(q.x - (s0 < 0 ? 1768 : 152)) < 2)) return ""; return this.formular(q, s, f, wink, v); };
    this.fr.innerHTML = form(this.wr, -1, 0); this.fl.innerHTML = form(this.wl, 1, 2);
    const MUEDE = [{ augen: "punkt", mund: "gepresst" }, { augen: "punkt", mund: "gepresst" }, { augen: "halb", brauen: "sorge", mund: "welle" }, { augen: "halb", brauen: "sorge", mund: "o" }];
    // sieht das Formular, wendet im Lauf und rennt zurück; am Ende stützt sie sich auf die Knie und schnauft
    const nah = i > 0 ? f - L[i].ab : 99, vorher = i >= 0 && i < 3 ? L[i].bisBild - f : 99, stutzt = nah < 9 || vorher < 7;
    const ziel = this.E, t = f - ziel, atem = Math.sin(t * 0.3), bg = M.beuge(1, 0.52), ruhe = { y: 900, g: G, brauen: "keine", augen: "punkt", saat: 3 };
    const start = { ...ruhe, x: 420, blick: 90, mund: "schmunzeln" }, faust = { arme: [{ winkel: [-14, 66], hand: "faust" }, { winkel: [20, 66], hand: "faust" }], mund: "gepresst" };
    let h; if (f < ziel) { h = spiel(f, start, [[3, 9, faust]]); if (f >= this.AB) h = { ...M.antritt(h, { ...this.lauf(this.uhr[f - this.AB]), lid: M.lid(f, 3) }, f - this.AB), ...ruhe, ...MUEDE[i], ...(stutzt ? STAUNT : {}) }; }
    else h = spiel(f, { ...ruhe, x: 960, blick: 270, ...MUEDE[3] }, [[ziel, 12, { blick: 405 }], [ziel + 10, 14, { ...bg, lehne: bg.lehne + 1.6 * atem, kopf: { neig: 4 - 2 * atem }, huefte: [-4, 3.6], arme: [{ zu: [962, 838], lage: "vorn", hand: "locker" }, { zu: [1000, 836] }], augen: "kneifen", brauen: "sorge", mund: atem > 0 ? "o" : "klein" }]]);
    const s = M.stelle(h); this.fig.innerHTML = s.svg;
    let z = ""; const kx = s.kopf[0], ky = s.kopf[1];
    if (rennt && i < 3 && nah > 14 && vorher > 5 && f > this.AB + 8) z = strich(`M${r1(h.x - sd * 118)},700h${-sd * 90}M${r1(h.x - sd * 130)},760h${-sd * 130}M${r1(h.x - sd * 112)},820h${-sd * 80}`, 5, rund);
    if (rennt && stutzt) z = strich(strahlen(kx, ky, 84, 122, 3, -2.2, -0.95), 5, rund);
    if (i >= 2 && (rennt || i === 3)) z += schweiss(s.kopf, 15.5 * G, f, 0.85);
    this.marken.innerHTML = z;
  }
};

/* ---- 264 Flaschengeist ------------------------------------------------- */
const p28Geist = {
  n: 330, varianten: { regen: "Drei Wünsche, jeder wörtlich genommen", verraten: "Er soll nichts verraten und liefert ein Fenster" }, TEXTE: { zettel: ["NICHTS", "VERRATEN"] },
  /* Fassung verraten: Zettel hoch, Nicken, dann stehen Wolke, Schloss und Fenster da, und im Fenster liegt alles offen */
  verrat(f) {
    const G = 4.3, B = this.B, gx = 1450 + 10 * Math.sin(f * 0.06), hy = 500 + 13 * Math.sin(f * 0.09), AB = [104, 150, 196], a = [1407, B - 228], b = [gx, hy - 46], m = [];
    for (let i = 0; i <= 18; i++) { const u = i / 18, v = Math.min(1, u / 0.62), br = mische(9, 84, v ** 1.5) + 6 * (u - v * 0.62) / 0.38; m.push([mische(a[0], b[0], v) + 50 * Math.sin(u * Math.PI * 1.7 + f * 0.1) * Math.sin(Math.PI * v), mische(a[1], b[1], u), br]); }
    const li = m.map(q => [q[0] - q[2], q[1]]), re0 = m.map(q => [q[0] + q[2], q[1]]).reverse(), [lx, ly] = li[18], [rx] = re0[0], w = (rx - lx) / 4;
    const schweif = flaeche(kurve(li) + [0, 1, 2, 3].map(i => `Q${r1(lx + (i + 0.5) * w)},${r1(ly - 34 + (i % 2 ? 5 : 0))} ${r1(lx + (i + 1) * w)},${r1(ly)}`).join("") + "L" + kurve(re0).slice(1) + "Z", WEISS, 5) + strich([0.26, 0.46, 0.68].map(u => { const q = m[Math.round(u * 18)]; return `M${r1(q[0] - q[2] * 0.6)},${r1(q[1] + 6)}Q${r1(q[0])},${r1(q[1] + 24)} ${r1(q[0] + q[2] * 0.4)},${r1(q[1] + 2)}`; }).join(""), 3.5, rund);
    const verschr = [{ zu: [gx + 12, hy - 116], lage: "zwischen" }, { zu: [gx - 36, hy - 126], lage: "vorn" }], wartet = { arme: verschr, mund: "ruhig", brauen: "keine", kopf: { neig: 0 }, lehne: 0 }, zaubert = { arme: [{ winkel: [132, 24], hand: "offen" }, { winkel: [-148, 16], hand: "offen" }], ...FROH, kopf: { neig: -6 }, lehne: -4 }, zeigt = { arme: [{ winkel: [82, 6], hand: "offen" }, { winkel: [6, 14], lage: "vorn" }], ...FROH, kopf: { neig: 3 }, lehne: 5 };
    const nickt = f > 56 && f < 92 ? 11 * Math.abs(Math.sin((f - 56) * Math.PI / 18)) : 0, haelt = f < 92 ? wartet : folge(f, [[0, 1, wartet], [AB[0] - 14, 11, zaubert], [AB[0] + 14, 10, wartet], [AB[1] - 14, 11, zaubert], [AB[1] + 14, 10, wartet], [AB[2] - 14, 11, zaubert], [AB[2] + 12, 13, zeigt]]);
    this.geist.innerHTML = M.zeichne({ x: gx, y: hy + 29.6 * G, g: G, blick: 315, wer: "bart", beine: [{ winkel: [178, 176] }, { winkel: [178, 176] }], ...haelt, ...(f < 92 ? { kopf: { neig: nickt }, lid: f < 26 ? 1 : MENSCH.lid(f, 4), mund: f > 54 ? "froh" : "ruhig" } : { lid: 0 }), ding: schweif });
    // Lieferung: Regenwolke ohne Regen oben, Burg dahinter, Fenster davor; hinter den Scheiben liegt ein beschriebenes Blatt mit Schlüssel
    const s = AB.map(t => plopp(f, t, 9)), an = (x, y, k, svg) => k > 0.02 ? `<g transform="translate(${x} ${y}) scale(${k.toFixed(3)})">${svg}</g>` : "", blatt = viereck(-108, -404, 172, 270, WEISS, 5) + strich("M-84,-366H4M-84,-330H40M-84,-300H24M-84,-270H40M-84,-240H-10M-84,-210H34M-84,-180H10", 6, rund) + `<g transform="translate(92 -250) rotate(18)"><circle cy="-46" r="30" fill="${GRUEN}" stroke="${INK}" stroke-width="5"/><circle cy="-46" r="10" fill="${PAPIER}" stroke="${INK}" stroke-width="3.5"/>${viereck(-8, -18, 16, 104, GRUEN, 4)}${viereck(8, 44, 20, 14, GRUEN, 4)}${viereck(8, 68, 14, 14, GRUEN, 4)}</g>`;
    const fenster = this.stueck[2].replace(viereck(-9, -440, 18, 340, WEISS, 3.5), blatt + viereck(-9, -440, 18, 340, WEISS, 3.5));
    this.werk.innerHTML = an(640, B, 0.92 * s[1], this.stueck[1]) + an(700, 176, s[0], NATUR.wolke(0, 0, 360, { strich: 5 })) + an(985, B, 1.18 * s[2], fenster);
    this.regen.innerHTML = ""; this.blase.innerHTML = "";
    const blitz = [[700, 160, 230, 280], [640, B - 260, 320, 370], [985, B - 290, 350, 410]]; let z = ""; AB.forEach((t, i) => { if (f >= t && f < t + 11) z += strich(strahlen(blitz[i][0], blitz[i][1], blitz[i][2], blitz[i][3], 9, Math.PI, PI2), 5, rund); if (f >= t - 10 && f < t + 2) z += strich(strahlen(gx, hy - 220, 190, 230, 7, Math.PI * 1.1, Math.PI * 1.9), 5, rund); }); this.marken.innerHTML = z;
    // Die Person hält den Zettel hoch, steckt ihn weg und merkt am Schluss, was im Fenster liegt
    const hoch = weg(f, 10, 14) - weg(f, 84, 16), X = 300, P = { x: X, y: B, g: 3.9, blick: 45 }, zx = X + 128, zy = mische(B - 160, B - 420, hoch), zettel = `<g transform="translate(${zx} ${r1(zy)}) rotate(${r1(mische(12, -3, hoch))})">` + viereck(-118, -86, 236, 150, WEISS, 5) + wort(this.TEXTE.zettel[0], 0, -42, 44) + wort(this.TEXTE.zettel[1], 0, 14, 44) + "</g>", arme = [{ zu: [zx - 96, zy + 40], hand: "faust" }, { zu: [zx + 60, zy + 62], hand: "faust" }], schreck = f > AB[2] + 16;
    const frei = weg(f, 96, 12), q = folge(f, [[0, 1, { mund: "laecheln", kopf: { neig: 0 } }], [AB[0] + 2, 10, { mund: "klein", brauen: "hoch", kopf: { neig: -8 } }], [AB[1] + 2, 10, { ...GROSS, mund: "klein", kopf: { neig: -3 } }], [AB[2] + 14, 9, { ...STAUNT, brauen: "sorge", kopf: { neig: 0 }, lehne: -6 }]]), h = weg(f, AB[2] + 20, 12), kh = kopfHalten({ ...P, ...q });
    this.fig.innerHTML = M.zeichne({ ...P, lid: schreck ? 0 : M.lid(f, 5), ...q, arme: frei < 1 ? arme.map((x, i) => ({ von: { ...x }, nach: { winkel: [6, 12] }, t: frei, hand: "faust" })) : [0, 1].map(i => ({ von: { winkel: [6, 12] }, nach: kh[i], t: h })), ding: "", vorn: f < 104 ? `<g opacity="1">${f < 98 ? zettel : ""}</g>` : "" });
  },
  baue(svg, v) {
    const B = this.B = 900; this.v = v;
    svg.innerHTML = grundflaeche("p28f-r") + gs("werk geist") + `<g transform="translate(1610 ${B})">${viereck(-150, -96, 300, 96, "url(#p28f-r)", 5)}${viereck(-170, -120, 340, 28, WEISS, 5)}${flaeche("M-42,-120H42L30,-148H-30Z", INK, 5)}${flaeche("M-196,-236L-120,-196L-96,-214H96L112,-196Q90,-146 0,-146Q-90,-146 -122,-172L-206,-222Z", INK, 5)}${flaeche("M-46,-214L-26,-238H26L46,-214Z", INK, 5)}${strich("M-92,-213H92M-32,-145H32", 3).replaceAll(INK, WEISS)}${kreis(0, -248, 10, INK, 3)}${strich("M100,-198Q176,-220 166,-176Q150,-150 88,-166", 14, rund)}${strich("M-70,-180Q0,-166 72,-182", 3.5, rund).replaceAll(INK, WEISS)}</g>` + gs("fig regen blase marken");
    gruppen(svg, this, "werk geist fig regen blase marken");
    // gewünscht: Datenwolke, Vorhängeschloss, Programmfenster
    this.icon = [NATUR.wolke(0, 52, 210, { strich: 5 }) + strich("M0,38V-14M-20,4L0,-17L20,4", 8, ' stroke-linecap="round"'),
      `${strich("M-34,-8V-36A34,34 0 0 1 34,-36V-8", 12)}${viereck(-54, -10, 108, 82, WEISS, 5)}${kreis(0, 22, 9, INK, 3)}${strich("M0,24V48", 7)}`,
      `${viereck(-92, -62, 184, 130, WEISS, 5)}${viereck(-92, -62, 184, 30, INK, 4)}${[-74, -54, -34].map(x => `<circle cx="${x}" cy="-47" r="6" fill="${WEISS}"/>`).join("")}${strich("M-66,-6H10M-66,18H44M-66,42H-10", 5)}`];
    // geliefert: Regenwolke, Burg, Holzfenster
    const turm = (x, b, h, n) => { const s = b / (2 * n - 1); let d = `M${x},0V${-h}`; for (let i = 0; i < n; i++) d += `v-32h${r1(s)}v32` + (i < n - 1 ? `h${r1(s)}` : ""); return flaeche(d + "V0Z", WEISS, 5); };
    this.stueck = ["", `${turm(-120, 240, 300, 4)}${turm(-250, 140, 400, 3)}${turm(110, 140, 400, 3)}${flaeche("M-52,0V-100A52,52 0 0 1 52,-100V0Z", INK, 3.5)}${strich("M-24,-146V0M0,-150V0M24,-146V0M-50,-96H50M-50,-50H50", 3.5).replaceAll(INK, WEISS)}${[-180, 180].map(x => viereck(x - 13, -310, 26, 60, INK, 3)).join("")}${strich("M-180,-432V-540M180,-432V-540", 5)}${vieleck([[-180, -540], [-100, -512], [-180, -486]], WEISS, 5)}${vieleck([[180, -540], [260, -512], [180, -486]], WEISS, 5)}${strich("M-90,-220h40M-20,-250h44M50,-210h40M-90,-170h30M-220,-200h34M-170,-150h34M146,-180h34M200,-120h30", 3.5, rund)}`,
      `${viereck(-170, -470, 340, 400, WEISS, 5)}${viereck(-140, -440, 280, 340, PAPIER, 5)}${viereck(-9, -440, 18, 340, WEISS, 3.5)}${viereck(-140, -279, 280, 18, WEISS, 3.5)}${strich("M-158,-400l0,60M-158,-250l0,80M158,-420l0,80M158,-200l0,60M-120,-330L-60,-410M-112,-296L-76,-344", 3.5, rund)}${viereck(-196, -82, 392, 30, WEISS, 5)}${flaeche("M-150,-52L-136,0H136L150,-52Z", "url(#p28f-r)", 5)}${[-96, -32, 32, 96].map((x, i) => strich(`M${x},-82V-${120 + (i % 2) * 16}`, 5) + [0, 72, 144, 216, 288].map(w => `<ellipse cx="0" cy="-15" rx="9" ry="13" transform="translate(${x} ${-134 - (i % 2) * 16}) rotate(${w})" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>`).join("") + kreis(x, -134 - (i % 2) * 16, 7, INK, 2)).join("")}`];
  },
  zeige(f) {
    if (this.v === "verraten") return this.verrat(f);
    const T = 104, r = Math.min(Math.floor((f - 10) / T), 2), t = f - 10 - r * T, B = this.B, an = f >= 10, letzte = r === 2, G = 4.3;
    // Geist schwebt über der Lampe; sein Schweif kommt aus der Tülle und liegt vor dem Körper, aber hinter Armen und Händen
    const gx = 1420 + 10 * Math.sin(f * 0.06), hy = 500 + 13 * Math.sin(f * 0.09), a = [1407, B - 228], b = [gx, hy - 46], m = [];
    for (let i = 0; i <= 18; i++) { const u = i / 18, v = Math.min(1, u / 0.62), br = mische(9, 84, v ** 1.5) + 6 * (u - v * 0.62) / 0.38, x = mische(a[0], b[0], v) + 50 * Math.sin(u * Math.PI * 1.7 + f * 0.1) * Math.sin(Math.PI * v), y = mische(a[1], b[1], u); m.push([x, y, br]); }
    const li = m.map(q => [q[0] - q[2], q[1]]), re0 = m.map(q => [q[0] + q[2], q[1]]).reverse(), [lx, ly] = li[18], [rx] = re0[0], w = (rx - lx) / 4;
    const schweif = flaeche(kurve(li) + [0, 1, 2, 3].map(i => `Q${r1(lx + (i + 0.5) * w)},${r1(ly - 34 + (i % 2 ? 5 : 0))} ${r1(lx + (i + 1) * w)},${r1(ly)}`).join("") + "L" + kurve(re0).slice(1) + "Z", WEISS, 5) + strich([0.26, 0.46, 0.68].map(u => { const q = m[Math.round(u * 18)]; return `M${r1(q[0] - q[2] * 0.6)},${r1(q[1] + 6)}Q${r1(q[0])},${r1(q[1] + 24)} ${r1(q[0] + q[2] * 0.4)},${r1(q[1] + 2)}`; }).join(""), 3.5, rund);
    const verschr = [{ zu: [gx + 12, hy - 116], lage: "zwischen" }, { zu: [gx - 36, hy - 126], lage: "vorn" }], wartet = { arme: verschr, lid: 1, mund: "ruhig", brauen: "keine", kopf: { neig: 0 }, lehne: 0 };
    const zaubert = { arme: [{ winkel: [132, 24], hand: "offen" }, { winkel: [-148, 16], hand: "offen" }], ...FROH, lid: 0, kopf: { neig: -6 }, lehne: -4 }, zeigt = { arme: [{ winkel: [82, 6], hand: "offen" }, { winkel: [6, 14], lage: "vorn" }], ...FROH, lid: 0, kopf: { neig: 3 }, lehne: 5 };
    const ge = an ? folge(t, [[0, 1, wartet], [28, 12, zaubert], [48, 13, zeigt], ...(letzte ? [] : [[86, 14, wartet]])]) : wartet;
    this.geist.innerHTML = M.zeichne({ x: gx, y: hy + 29.6 * G, g: G, blick: 315, wer: "bart", beine: [{ winkel: [178, 176] }, { winkel: [178, 176] }], ...ge, ding: schweif });
    // Wunsch als Zeichen in der Sprechblase
    const bl = an ? plopp(t, 6, 10) * (1 - weg(t, 34, 7)) : 0; this.blase.innerHTML = bl > 0.02 ? `<g transform="translate(440 590) scale(${bl.toFixed(3)})">${blase(240, -230, 190, 150, 5)}<g transform="translate(240 -232)">${this.icon[r]}</g></g>` : "";
    // Lieferung: erscheint mit einem Schlag, wörtlich genommen
    const da = an ? plopp(t, 40, 9) * (letzte ? 1 : 1 - weg(t, 92, 9)) : 0, mitte = 860, X = 345; let we = "", re = "";
    if (da > 0.02 && r > 0) we = `<g transform="translate(${mitte} ${B}) scale(${da.toFixed(3)})">${this.stueck[r]}</g>`;
    // Regen: Tropfen fallen und zerspringen auf Kopf, Schultern und Boden
    if (da > 0.02 && r === 0) { let d = ""; if (t > 48 && t < 96) for (let i = 0; i < 20; i++) { const z0 = 48 + zufall(i) * 14, q = t - z0; if (q < 0) continue; const nr = Math.floor(q / 13), v = q - nr * 13, x = X - 170 + (i * 17.5 + 9 * nr) % 345, nah = Math.abs(x - X), ziel = nah < 62 ? 520 + 40 * (nah / 62) ** 2 : nah < 92 ? 690 : B, y = 330 + 26 * v + 2.6 * v * v; if (z0 + nr * 13 > 90) continue; d += y + 30 < ziel ? `M${r1(x)},${r1(y)}v30` : v < 13 && y < ziel + 110 ? `M${r1(x - 7)},${ziel - 6}l-11,-13M${r1(x + 7)},${ziel - 6}l11,-13` : ""; } re = (d ? strich(d, 5, rund) : "") + `<g transform="translate(${X} 340) scale(${da.toFixed(3)})">${NATUR.wolke(0, 0, 370, { strich: 5 })}</g>`; }
    this.werk.innerHTML = we; this.regen.innerHTML = re;
    let z = ""; if (an && t >= 40 && t < 52) z = r ? strich(strahlen(mitte, B - 260, 340, 400, 9, Math.PI, PI2), 5, rund) : strich(strahlen(X, 280, 230, 280, 9, Math.PI, PI2), 5, rund); if (an && t >= 30 && t < 42) z += strich(strahlen(gx, hy - 220, 190, 230, 7, Math.PI * 1.1, Math.PI * 1.9), 5, rund); this.marken.innerHTML = z;
    const P = { x: X, y: B, g: 3.9, blick: 45 }, S0 = { arme: [{}, {}], mund: "laecheln" }, wunsch = { arme: [{}, { winkel: [38, 74], hand: "offen" }], ...FROH, kopf: { neig: -4 } }, stutzt = { arme: [{}, { winkel: [8, 12] }], ...GROSS, mund: "klein", kopf: { neig: 0 } }, kopf = { arme: kopfHalten(P), augen: "kneifen", brauen: "sorge", mund: "welle", kopf: { neig: 5 }, huefte: [-1, 1.4] }, nein = { arme: [{ winkel: [58, 40], hand: "offen" }, { winkel: [76, 26], hand: "offen" }], ...STAUNT, brauen: "sorge", lehne: -7, huefte: [-1.6, 0.8] };
    this.fig.innerHTML = M.zeichne({ ...P, lid: M.lid(f, 5), ...(an ? folge(t, [[0, 1, S0], [4, 12, wunsch], [44, 9, stutzt], [r ? 60 : 54, 11, r === 1 ? nein : kopf], ...(letzte ? [] : [[88, 14, S0]])]) : S0) });
  }
};
Object.assign(EFFEKTE, { p28Decke, p28Saege, p28Hut, p28Huetchen, p28Tuch, p28Gedanken, p28Amt, p28Spiegel, p28Kaiser, p28Igel, p28Geist });
}
