/* ============================================================================
   Paket 22: Ebenen, Raum, Kamera. Zehn Entwürfe, Prototyp, nicht Teil des CI.
============================================================================ */
"use strict";
{
/* >>> Nachbesserung: Hilfen */
const RUND = Math.PI / 180;
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const weich = t => { const u = klemme(t); return u * u * (3 - 2 * u); };
/* Figur mit Lidschlag */
const M = (f, p, s = 2) => MENSCH.stelle({ lid: MENSCH.lid(f, s), ...p });
/* Wechsel zwischen zwei Haltungen über eine Drehung hinweg: Hände auf gerader Bahn, Füße setzen nacheinander um ("@@": nur Maß, wird nicht gezeichnet) */
function wechsel(a, b, g, t) {
  if (t <= 0) return a; if (t >= 1) return b;
  const A = MENSCH.stelle({ ...a, g, ding: "@@" }), B = MENSCH.stelle({ ...b, g, ding: "@@" }), nun = MENSCH.misch(a, b, t), arme = b.arme || [];
  return { ...nun, arme: [0, 1].map(i => ({ ...arme[i], winkel: undefined, zu: [mische(A.haende[i][0], B.haende[i][0], t), mische(A.haende[i][1], B.haende[i][1], t)], hand: (arme[i] || {}).hand || "locker" })),
    beine: [0, 1].map(i => { const u = weich(t * 2 - i), d = Math.hypot(A.fuesse[i][0] - B.fuesse[i][0], A.fuesse[i][1] - B.fuesse[i][1]); return { fuss: [mische(A.fuesse[i][0], B.fuesse[i][0], u), mische(A.fuesse[i][1], B.fuesse[i][1], u) - Math.min(d, 5 * g) * Math.sin(Math.PI * u)], winkel: 0 }; }) };
}
/* <<< */

/* ---- Hilfen: Figurenbilder, Körper im Raum, kleine Zeichen --------------- */
/* SPUR[name][bild][i] liegt gepackt vor (figurenbau.py, klein), hier wieder als SVG */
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
/* dick: Faktor für den Umriss, damit er zu den Strichen daneben passt */
function figur(k, name, i = 0, dick = 1.4) {
  const l = SPUR[k][name], j = Math.min(Math.max(Math.floor(i), 0), l.length - 1), s = k + name + j + "x" + dick;
  if (!fertig.has(s)) fertig.set(s, l[j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(w * dick)}"`));
  return fertig.get(s);
}
const hand = (k, name, i, seite) => { const l = MASS[k].h[name], h = l[Math.min(Math.max(Math.floor(i), 0), l.length - 1)]; return seite === "l" ? [h[0], h[1]] : [h[2], h[3]]; };
/* Bild einer Folge: ab Bild „ab“ alle zwei Bilder eines weiter, am Ende stehen */
const lauf = (f, ab, je = 2) => Math.max((f - ab) / je, 0);
/* Doppelschritt: Weg in Bodeneinheiten der Szene, Zahl der Bilder je Schleife */
const SCHRITT = 0.864;
const schritt = (weit, n = 12) => ((weit / SCHRITT % 1 + 1) % 1) * n;
function setze(g, svg) { if (g._s !== svg) { g._s = svg; g.innerHTML = svg; } }
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const attr = (el, o) => { for (const k in o) el.setAttribute(k, typeof o[k] === "number" ? r1(o[k]) : o[k]); };
const rechteck = (x, y, b, h, fill = WEISS, w = 6, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 6, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 3.8, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const blase = (x, y, a, b) => `<path d="M0,0L${r1(x - a * 0.6)},${r1(y + b * 0.8)}A${a},${b} 0 1 1 ${r1(x - a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
/* Strahlen um einen Punkt: Aufschlag, Knall */
const strahlen = (x, y, r0, r2, n, w = 8, von = 0, bis = PI2) => { let d = ""; for (let i = 0; i < n; i++) { const a = von + (bis - von) * i / (bis - von >= PI2 ? n : Math.max(n - 1, 1)); d += `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + r2 * Math.cos(a))},${r1(y + r2 * Math.sin(a))}`; } return strich(d, w); };
const LICHT = id => `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fff"/><circle cx="3" cy="3" r="1.1"/><circle cx="9" cy="9" r="1.1"/></pattern>`;
const papierbild = (id, innen = "") => `<defs>${RASTER(id)}${LICHT(id + "l")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
/* Reihe von Wegpunkten [Bild, Wert]: dazwischen auf der Hauskurve */
const bahn = (f, p) => { let v = p[0][1]; for (let i = 1; i < p.length; i++) if (f >= p[i - 1][0]) v = mische(p[i - 1][1], p[i][1], haus((f - p[i - 1][0]) / (p[i][0] - p[i - 1][0]))); return v; };

/* Körper im Raum: Punkte (r, l, z) wie auf der Bühne, eine Bodeneinheit ist 29,4 z hoch.
   Eine Lage ist eine Funktion Punkt -> Punkt, so lassen sich Körper drehen, legen und stauchen. */
const ZE = 29.4;
const HIER = p => p;
const lageNach = (r, l, z) => p => [p[0] + r, p[1] + l, p[2] + z];
/* um die senkrechte Achse durch (r, l) drehen */
const lageDreh = (r, l, w) => { const c = Math.cos(w), s = Math.sin(w); return p => [r + (p[0] - r) * c - (p[1] - l) * s, l + (p[0] - r) * s + (p[1] - l) * c, p[2]]; };
const kette = (...L) => p => L.reduce((q, f) => f(q), p);
const quaderF = (r, l, z, a, b, h) => { const e = (i, j, k) => [r + i * a, l + j * b, z + k * h]; return {
  links: [e(0, 1, 0), e(1, 1, 0), e(1, 1, 1), e(0, 1, 1)], rechts: [e(1, 1, 0), e(1, 0, 0), e(1, 0, 1), e(1, 1, 1)], oben: [e(0, 1, 1), e(1, 1, 1), e(1, 0, 1), e(0, 0, 1)],
  hinten: [e(1, 0, 0), e(0, 0, 0), e(0, 0, 1), e(1, 0, 1)], seite: [e(0, 0, 0), e(0, 1, 0), e(0, 1, 1), e(0, 0, 1)], unten: [e(0, 0, 0), e(1, 0, 0), e(1, 1, 0), e(0, 1, 0)] }; };
/* Ein Körper: Flächen { name: Punkte }, zeichnung { name: [Linienzüge in u, v der Fläche] }, farben { name: Füllung }.
   Gibt { t: Tiefe, svg }. Linke Flächen tragen das Raster. */
function koerper(F, P, lage, raster, o = {}) {
  let svg = "", t = 0, n = 0;
  const w = o.strich || 3.8;
  for (const k in F) {
    const q = F[k].map(lage), p = q.map(x => P(...x));
    q.forEach(x => { t += x[0] + x[1] + x[2] / 36; n++; });
    let A = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; A += a[0] * b[1] - b[0] * a[1]; });
    if (A >= -0.5) continue;                                   // abgewandt
    const u = [0, 1, 2].map(i => (q[1][i] - q[0][i]) / (i === 2 ? ZE : 1)), v = [0, 1, 2].map(i => (q[2][i] - q[1][i]) / (i === 2 ? ZE : 1));
    const N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    // äußere Normale zeigt zum Betrachter; oben ist, was mehr nach oben als zur Seite schaut
    const vz = N[0] + N[1] + N[2] * 0.8 > 0 ? 1 : -1, oben = Math.abs(N[2]) > Math.hypot(N[0], N[1]), links = !oben && N[1] * vz > N[0] * vz;
    const f = o.farben && o.farben[k] !== undefined ? o.farben[k] : links ? raster : WEISS;
    svg += vieleck(p, f, w);
    if (o.zeichnung && o.zeichnung[k]) for (const z of o.zeichnung[k]) {
      const pp = z.p.map(([a, b]) => P(...lage([0, 1, 2].map(i => F[k][0][i] + (F[k][1][i] - F[k][0][i]) * a + (F[k][3][i] - F[k][0][i]) * b))));
      svg += z.f ? vieleck(pp, z.f, z.w || w * 0.7) : `<polyline points="${ecken(pp)}" fill="none" stroke="${INK}" stroke-width="${z.w || w * 0.7}"/>`;
    }
  }
  return { t: t / Math.max(n, 1), svg };
}
const quader = (P, lage, raster, m, o) => koerper(quaderF(...m), P, lage, raster, o);
const sortiert = l => l.sort((a, b) => a.t - b.t).map(x => x.svg).join("");
const blick = (s, x, y) => (r, l, z = 0) => [x + s * 24 * (r - l), y + s * (12 * (r + l) - z)];

/* Leerer Raum wie in den Orten: Boden, linke Wand (r = 0), rechte Wand (l = 0) */
function raum(P, a, b, h, raster, o = {}) {
  const p = (...q) => q.map(x => P(...x)), D = 0.35;
  let g = vieleck(p([-D, b, -12], [a, b, -12], [a, b, 0], [-D, b, 0]), raster) + vieleck(p([a, -D, -12], [a, b, -12], [a, b, 0], [a, -D, 0]));
  g += vieleck(p([0, 0, 0], [a, 0, 0], [a, b, 0], [0, b, 0]), PAPIER);
  if (o.dielen !== false) { let d = ""; for (let i = 1; i < b; i++) d += `M${ecken(p([0, i, 0]))}L${ecken(p([a, i, 0]))}`; g += strich(d, 1.5); }
  g += vieleck(p([0, 0, 0], [0, b, 0], [0, b, h], [0, 0, h]), PAPIER) + vieleck(p([0, 0, 0], [a, 0, 0], [a, 0, h], [0, 0, h]), o.wand || raster.replace(")", "l)"));
  g += vieleck(p([-D, b, -12], [0, b, -12], [0, b, h], [-D, b, h]), raster) + vieleck(p([a, -D, -12], [a, 0, -12], [a, 0, h], [a, -D, h]));
  g += vieleck(p([-D, -D, h], [a, -D, h], [a, 0, h], [0, 0, h], [0, b, h], [-D, b, h]));
  return g;
}

/* ---- 157 Kamerafahrt im Stillstand -------------------------------------- */
const still = {
  n: 210,
  baue(svg) {
    svg.innerHTML = papierbild("p22s-r") + "<g></g><g></g>";
    const [hinten, vorn] = svg.querySelectorAll("svg > g"); this.fern = neu(hinten, ""); this.boden = neu(hinten, "");
    const T = (k, a, b, g) => `<g transform="scale(${g}) translate(${r1(-12 * (a - b) * k[1])} ${r1(-6 * (a + b) * k[1])})">${TEILE["p22-" + k[2]].replaceAll("server-raster", "p22s-r")}</g>`;
    const haus = (n, g) => T([1, 2.2, n], ...(n === "rathaus" ? [3.5, 6.8] : [3.1, 6]), g), baum = g => T([1, 2.2, "baum-gross"], 1.5, 1.5, g);
    // Ebenen von hinten nach vorn: [Tiefe, Ort, Höhe über dem Boden, Bild]
    // Das Hügelland reicht bis an den Platz: keine Horizontlinie, die Häuser stehen auf der weißen Fläche
    const L = [[5200, -1500, 0, ""],
      [1500, -1750, 0, haus("haus-gross", 1.35)], [1450, 1750, 0, haus("haus-gross", 1.3)], [1000, -950, 0, baum(1.5)], [900, 300, 0, haus("rathaus", 1.25)], [620, 1210, 0, baum(1.35)], [560, -560, 0, baum(1.1)]];
    this.l = L.map(([z, x, y, b]) => ({ z, x, y, g: neu(hinten, b) }));
    this.l[0].g = this.fern; setze(this.fern, `<path d="M-6000,2600V0C-4800,-900 -4200,-300 -3000,-820S-900,-200 200,-760S2600,-1050 3800,-420S6200,-700 7200,0V2600Z" fill="${WEISS}" stroke="${INK}" stroke-width="13"/>`);
    const fig = (n, z, x) => this.l.push({ z, x, y: 0, g: neu(vorn, figur("p22-still", n, 0, 1.5)) });
    fig("faengt", 40, 470);
    fig("stolpert", 0, -330);
    // was in der Luft steht: Karton und Blätter
    const luft = [];
    for (let i = 0; i < 17; i++) luft.push([-420 + 700 * zufall(i + 3), -330 + 640 * zufall(i * 3 + 1), 330 + 330 * zufall(i * 7 + 2), blatt(i * 1.7, 0.4 + 1.9 * zufall(i + 40), 1.25)]);
    luft.push([-60, 40, 330, `<g transform="rotate(-24)">${T([1, 4, "karton"], 0.9, 0.7, 1.15)}</g>`]);
    luft.push([-470, 780, 0, T([1, 4, "fahrrad"], 0.3, 2.6, 0.95)], [-600, -560, 0, T([1, 4, "laterne"], 1, 1, 1.12)]);
    luft.sort((a, b) => b[0] - a[0]).forEach(([z, x, y, b]) => this.l.push({ z, x, y, g: neu(vorn, b) }));
  },
  zeige(f) {
    const w = PI2 * f / this.n, cx = 240 * Math.sin(w), cz = 130 * (1 - Math.cos(w)), F = 1150, hy = 470, h = 340;
    const p = (x, z) => { const k = F / (F + z - cz); return [960 + (x - cx) * k, hy + h * k, k]; };
    for (const e of this.l) { const [x, y, k] = p(e.x, e.z); schiebe(e.g, x, y - e.y * k, ` scale(${k.toFixed(4)})`); }
    let d = "";
    for (const z of [430, -330]) d += `M0,${r1(p(0, z)[1])}H1920`;
    let fug = ""; for (let x = -2400; x <= 2400; x += 200) fug += `M${ecken([p(x, 430)])}L${ecken([p(x, -330)])}`;
    fug += `M0,${r1(p(0, 60)[1])}H1920`;
    const ab = r1(p(0, 430)[1]); setze(this.boden, `<path d="M-10,${ab}H1930V1090H-10Z" fill="${PAPIER}"/>` + strich(d, 4) + strich(fug, 2));
  }
};

/* ---- 167 Ebenen auseinander --------------------------------------------- */
const ebenen = {
  n: 180, vorlage: { bild: "buero" },
  baue(svg, v, o) {
    // Die Szene in ihrer Zeichenreihenfolge auf Scheiben verteilen: Bühne, Dinge dahinter, Figur mit allem davor
    const probe = document.createElementNS(NS, "svg"); probe.innerHTML = szene(o.bild, "p22e"); svg.append(probe);
    const w = welt(probe), kinder = [...w.children], figuren = new Set(["a", "b", "c", "d"]);
    const erste = kinder.findIndex(k => k.dataset.id), istF = k => figuren.has(k.dataset.id);
    const f1 = kinder.findIndex(istF);
    const mitte = Math.floor((erste + kinder.length) / 2), S = [[], [], []];
    kinder.forEach((k, i) => S[i < erste ? 0 : f1 >= 0 ? (i < f1 ? 1 : 2) : (i < mitte ? 1 : 2)].push(k));
    const lagen = S.filter(l => l.length), fuss = probe.querySelector("rect");
    this.vorspann = probe.querySelector("defs").outerHTML;
    const t = w.getAttribute("transform"), grund = fuss.outerHTML;
    svg.innerHTML = `${this.vorspann}<defs><clipPath id="p22e-b"><rect width="${W}" height="${H}"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>`;
    this.s = lagen.map((l, i) => neu(svg, `<g>${i ? "" : grund}<g clip-path="url(#p22e-b)"><g transform="${t}">${l.map(k => k.outerHTML).join("")}</g></g></g>
      <rect width="${W}" height="${H}" fill="none" stroke="${INK}"/><path d="M1560,90L1790,320M1660,90L1790,220" fill="none" stroke="${INK}"/>`));
  },
  zeige(f, an = 1) {
    const u = (weg(f, 14, 46) - weg(f, 128, 44)) * an, N = this.s.length, m = (N - 1) / 2;
    const a = mische(1, 0.4, u), b = -0.11 * u, c = mische(1, 0.6, u);
    this.s.forEach((g, i) => {
      // jede Scheibe um ihre Mitte schräg gestellt, die vordere steht rechts unten
      const x = 960 + (i - m) * 520 * u, y = 540 + (i - m) * 90 * u;
      g.setAttribute("transform", `matrix(${a.toFixed(4)} ${b.toFixed(4)} 0 ${c.toFixed(4)} ${r1(x - 960 * a)} ${r1(y - 960 * b - 540 * c)})`);
      const s = 7 / Math.max(0.5 * (a + c), 0.3); attr(g.children[1], { "stroke-width": s }); zeig(g.children[1], u > 0.002);
      attr(g.children[2], { "stroke-width": s * 0.6 }); zeig(g.children[2], u > 0.35 && i > 0);
    });
  }
};

/* ---- 170 Schwindelzoom -------------------------------------------------- */
const schwindel = {
  n: 192,
  baue(svg) {
    svg.innerHTML = papierbild("p22z-r", "<g></g><g></g>");
    [this.gang, this.fig] = svg.querySelectorAll("svg > g"); schiebe(this.fig, 640, 818);
  },
  zeige(f) {
    // Der Abstand der Kamera schrumpft, die Brennweite im selben Verhältnis: In der Ebene der Figur bleibt alles gleich groß
    const u = weg(f, 22, 46) + 0.12 * anteil(f, 60, 76) - 1.12 * weg(f, 146, 40), D = 5600 * Math.pow(230 / 5600, u / 1.12);
    const B = 640, BO = 330, DE = -430, E = 3300, vor = -D * 0.66;
    const p = (x, y, z) => { const k = D / (D + z); return [960 + x * k, 488 + y * k]; }, z0 = z => Math.max(z, vor);
    let g = "";
    const wand = s => vieleck([p(s * B, BO, vor), p(s * B, BO, E), p(s * B, DE, E), p(s * B, DE, vor)], WEISS, 4);
    g += wand(-1) + wand(1);
    // Fliesen: jede zweite im Raster
    const T = 320; let d = "";
    for (let z = Math.floor(vor / T) * T; z < E; z += T) for (let i = 0; i < 4; i++) if ((Math.round(z / T) + i) % 2 === 0 && z + T > vor) {
      const a = -B + i * T, z1 = Math.min(z + T, E); d += "M" + ecken([p(a, BO, z0(z)), p(a + T, BO, z0(z)), p(a + T, BO, z1), p(a, BO, z1)]) + "Z"; }
    g += `<path d="${d}" fill="url(#p22z-r)" stroke="${INK}" stroke-width="2"/>`;
    // Türen und Deckenlampen
    for (let z = E - 420; z > vor - 300; z -= 560) for (const s of [-1, 1]) {
      const a = z0(z - 270), b = z; if (b <= vor) continue;
      g += vieleck([p(s * B, BO, a), p(s * B, BO, b), p(s * B, -150, b), p(s * B, -150, a)], PAPIER, 4);
      const k = z - 220; if (k > vor) g += strich(`M${ecken([p(s * B, 80, k)])}L${ecken([p(s * B, 80, Math.min(k + 60, b))])}`, 6);
    }
    for (let z = E - 420; z > vor; z -= 760) { const a = z0(z - 330); g += vieleck([p(-130, DE, a), p(130, DE, a), p(130, DE, z), p(-130, DE, z)], WEISS, 3); }
    // Ende des Gangs mit der einen grünen Tür
    const k = D / (D + E), w = Math.max(6 * k, 2.2);
    g += vieleck([p(-B, BO, E), p(B, BO, E), p(B, DE, E), p(-B, DE, E)], PAPIER, Math.max(4 * k, 2.5)) + vieleck([p(-150, BO, E), p(150, BO, E), p(150, -170, E), p(-150, -170, E)], GRUEN, w) + strich(`M${ecken([p(90, 90, E)])}L${ecken([p(125, 90, E)])}`, w);
    this.gang.innerHTML = g;
    setze(this.fig, figur("p22-schwindel", "schreck", f < 140 ? lauf(f, 26, 3) : 8 - lauf(f, 156, 3), 1.6));
  }
};

/* ---- 178 Flach und räumlich --------------------------------------------- */
const flach = {
  n: 216,
  baue(svg) {
    const P = this.P = blick(3.5, 918, 385);
    svg.innerHTML = papierbild("p22f-r", raum(P, 7, 6, 92, "url(#p22f-r)") + "<g></g><g></g><g></g>");
    [this.umriss, this.stuhl, this.fig] = [...svg.querySelectorAll("svg > g")].slice(-3);
    // Stuhl von der Seite: [r, l, z, a, b, h], r ist die Tiefe, die erst entsteht
    const q = 1.3; this.t = [[0.06, 0.02, 0, 0.09, 0.09, 24], [0.85, 0.02, 0, 0.09, 0.09, 24], [0, 0, 24, 1, 0.12, 34], [0.06, 0.88, 0, 0.09, 0.09, 24], [0.85, 0.88, 0, 0.09, 0.09, 24], [0, 0, 22, 1, 1, 5]].map(m => m.map(x => x * q));
    const seite = [[0, 0], [0, 58], [0.12, 58], [0.12, 27], [1, 27], [1, 0], [0.88, 0], [0.88, 22], [0.12, 22], [0.12, 0]].map(([l, z]) => P(0, 1.9 + l * q, 12 + z * q));
    this.umriss.innerHTML = vieleck(seite, "none", 3, ' stroke-dasharray="11 9"');
    schiebe(this.fig, ...P(3.3, 5.15, 0));
  },
  zeige(f) {
    const P = this.P, tief = weg(f, 26, 22) - weg(f, 186, 18), d = Math.max(tief, 0.004);
    // aus der Wand heraus, dann auf den Boden, und denselben Weg zurück
    const raus = weg(f, 40, 30) - weg(f, 158, 30), s = f < 120 ? anteil(f, 58, 12) ** 2 : 1 - weg(f, 142, 18), hopp = f > 70 && f < 80 ? 9 * Math.sin(Math.PI * (f - 70) / 10) : 0;
    const L = kette(p => [p[0] * d, p[1], p[2]], lageNach(2.7 * raus, 1.9, 12 * (1 - s) + hopp)), flachB = d < 0.03;
    const F = flachB ? PAPIER : WEISS, o = { strich: 4.5, farben: { rechts: F, oben: F } };
    // flach an der Wand gilt nur der eine Umriss
    setze(this.stuhl, flachB ? this.umriss.innerHTML.replace(/ stroke-dasharray="[^"]*"/, "").replace('fill="none"', `fill="${PAPIER}"`).replace('stroke-width="3"', 'stroke-width="6"') : this.t.map(m => quader(P, L, "url(#p22f-r)", m, o).svg).join(""));
    const K = "p22-flach";
    setze(this.fig, f < 34 ? figur(K, "steht") : f < 86 ? figur(K, "staunt", lauf(f, 34)) : f < 90 ? figur(K, "dreh", 1) : f < 134 ? figur(K, "froh", lauf(f, 90)) : f < 144 ? figur(K, "froh", 5 - lauf(f, 134)) : f < 150 ? figur(K, "dreh", 0) : f < 196 ? figur(K, "staunt", lauf(f, 150)) : f < 206 ? figur(K, "staunt", 5 - lauf(f, 196)) : figur(K, "steht"));
  }
};

/* ---- 188 Tür zu sich selbst --------------------------------------------- */
const tuer = {
  n: 290, g: 2.4,
  /* Tür als ein Körper: art 0 steht am linken, art 1 am rechten Rand. a läuft quer zum Weg, t in Richtung des Weges heraus, z nach oben */
  tuer(art) {
    const Q = art ? (a, t, z) => this.P(a, t, z) : (a, t, z) => this.P(t, a, z), p = (...q) => q.map(x => Q(...x)), R = "url(#p22t-r)", c = 3.6, h = 1.02, j = 0.34, T = -0.32, Z = 88, K = 100;
    const a0 = c - h - j, a1 = c + h + j, i0 = c - h, i1 = c + h, loch = p([i0, 0, 1.6], [i1, 0, 1.6], [i1, 0, Z], [i0, 0, Z]);
    const zug = (e, w) => strich("M" + ecken(p([i0 - e, 0, 0], [i0 - e, 0, Z + e * 28], [i1 + e, 0, Z + e * 28], [i1 + e, 0, 0])), w);
    const hinten = vieleck(loch, INK, 2.5) + vieleck(p([i0, T, 0], [i0, 0, 0], [i0, 0, Z], [i0, T, Z]), art ? WEISS : R, 3) + vieleck(p([i0, T, 1.6], [i1, T, 1.6], [i1, 0, 1.6], [i0, 0, 1.6]), WEISS, 2.5)
      + vieleck(p([i0, T * 0.68, 42], [i0, T * 0.32, 42], [i0, T * 0.32, 52], [i0, T * 0.68, 52]), INK, 1);
    // Zarge mit Bekleidung in einem Stück, dazu Kopfleiste
    const vorn = vieleck(p([a1, T, 0], [a1, 0, 0], [a1, 0, K], [a1, T, K]), art ? WEISS : R, 4) + `<path d="M${ecken(p([a0, 0, 0], [a1, 0, 0], [a1, 0, K], [a0, 0, K]))}ZM${ecken(loch)}Z" fill="${art ? R : WEISS}" fill-rule="evenodd" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`
      + zug(0.15, 2.4) + vieleck(p([i0, 0, 0], [i1, 0, 0], [i1, 0, 1.6], [i0, 0, 1.6]), WEISS, 3);
    const l = [a0 - 0.1, a1 + 0.1, T - 0.06, 0.1, K, K + 6], leiste = vieleck(p([l[0], l[3], l[4]], [l[1], l[3], l[4]], [l[1], l[3], l[5]], [l[0], l[3], l[5]]), art ? R : WEISS, 4) + vieleck(p([l[1], l[2], l[4]], [l[1], l[3], l[4]], [l[1], l[3], l[5]], [l[1], l[2], l[5]]), art ? WEISS : R, 4) + vieleck(p([l[0], l[2], l[5]], [l[1], l[2], l[5]], [l[1], l[3], l[5]], [l[0], l[3], l[5]]), WEISS, 4);
    // Ausschnitt: die Öffnung und der Boden davor
    return { hinten, vorn: vorn + leiste, clip: "M" + ecken([loch[3], loch[2], loch[1], [loch[1][0], loch[1][1] + 70], [loch[0][0], loch[0][1] + 70], loch[0]]) + "Z" };
  },
  baue(svg) {
    const P = this.P = blick(3.4, 960, 292), R = "url(#p22t-r)", q = (...x) => x.map(y => P(...y)), b = -0.45, e = 6.1;
    const pl = vieleck(q([b, e, -13], [e, e, -13], [e, e, 0], [b, e, 0]), R) + vieleck(q([e, b, -13], [e, e, -13], [e, e, 0], [e, b, 0])) + vieleck(q([b, b, 0], [e, b, 0], [e, e, 0], [b, e, 0]), PAPIER) + strich([1, 2, 3, 4, 5].map(l => `M${ecken([P(b, l, 0)])}L${ecken([P(e, l, 0)])}`).join(""), 1.8);
    const T = [0, 1].map(i => this.tuer(i));
    svg.innerHTML = papierbild("p22t-r", `<defs>${T.map((t, i) => `<clipPath id="p22t-${i}"><path d="${t.clip}"/></clipPath>`).join("")}</defs>${pl}${T.map((t, i) => `${t.hinten}<g clip-path="url(#p22t-${i})"><g class="innen"></g></g>${t.vorn}`).join("")}<g></g>`);
    this.innen = [...svg.querySelectorAll("g.innen")]; this.frei = svg.lastElementChild;
  },
  /* Haltung der Person bei art 1 (geht nach rechts hinten durch die Tür) oder art 0 (kommt nach vorn heraus); d: Weg ab der Tür in Bodeneinheiten */
  figur(f, art) {
    const g = this.g, W = d => art ? this.P(3.6, -d, 0) : this.P(d, 3.6, 0), blick = art ? 135 : 45, dort = [0.894, art ? -0.447 : 0.447];
    if (f < 18) { const [x, y] = W(art ? -3.6 : 3.6); return { ...wechsel({ x, y, blick: 45, arme: [{ winkel: [-3, 15] }, { winkel: [-3, 15] }] }, { x, y, blick: 135, arme: [{ winkel: [-3, 15] }, { winkel: [-3, 15] }] }, g, weich(f / 15)), mund: "froh" }; }
    if (f < 104) return { ...MENSCH.gang(f, { von: W(-3.6), bis: W(-0.42), ab: 18, g, takt: 12, schritt: 21, blick }), mund: "froh" };
    if (f >= 190) return { ...MENSCH.gang(f, { von: W(-0.42), bis: W(3.6), ab: 190, g, takt: 12, schritt: 21, blick }), mund: "froh" };
    // Hand durch die Tür: vorstrecken, winken, zurückziehen
    const [x, y] = W(-0.42), t = weg(f, 106, 14) - weg(f, 172, 14), winkt = weg(f, 122, 8) - weg(f, 160, 8), s = Math.sin(PI2 * (f - 122) / 15), ruhe = { x, y, blick, arme: [{ winkel: [-3, 15] }, { winkel: [-3, 15] }] };
    const zu = [x + dort[0] * 31 * g + (art ? 6 : 2) * g, y + dort[1] * 26 * g - 52 * g], hand = [zu[0] + 6 * g * s * winkt - 4 * g * winkt, zu[1] - (art ? 3 : 13) * g * winkt - 2 * g * Math.abs(s) * winkt];
    const A = MENSCH.stelle({ ...ruhe, g, ding: "@@" }).haende[1];
    return { ...ruhe, lehne: 5 * t, arme: [{ winkel: [-3, 15] }, t > 0 ? { zu: [mische(A[0], hand[0], t), mische(A[1], hand[1], t) + 16 * g * Math.sin(Math.PI * t)], hand: "offen" } : { winkel: [-3, 15] }], kopf: { neig: 3 * t }, augen: winkt > 0.5 ? "gross" : "punkt", brauen: winkt > 0.5 ? "hoch" : undefined, mund: winkt > 0.5 ? "o" : "froh" };
  },
  zeige(f) {
    // Weg ab der Tür: vor 104 Anlauf, danach hindurch. Dieselbe Person steht vor der rechten und hinter der linken Tür
    const G = f >= 18 ? this.figur(f, 1) : null, d = f < 18 ? -3.6 : (G.x - this.P(3.6, 0)[0]) / 81.6, bild = art => M(f, { ...this.figur(f, art), g: this.g }).svg;
    let frei = "", i0 = "", i1 = "";
    if (d < 2.1) { const s = bild(1); if (d < -0.45) frei += s; else i1 = s; }
    if (d > -2.1 && f >= 18) { const s = bild(0); if (d > 0.4) frei += s; else i0 = s; }
    setze(this.innen[0], i0); setze(this.innen[1], i1); setze(this.frei, frei);
  }
};

/* ---- 189 Treppe ohne Ende ----------------------------------------------- */
const treppe = {
  n: 96,
  baue(svg) {
    const P = this.P = blick(4.2, 804, 235), A = 1.5, HO = 6;
    svg.innerHTML = papierbild("p22h-r", "<g></g>"); const g = svg.lastElementChild;
    // vier Schenkel zu 4, 4, 2 und 2 Stufen: nach zwölf Stufen liegt die Stelle im Bild wieder auf dem Anfang
    const T = this.t = []; let r = 0, l = 0;
    for (const [dr, dl, n] of [[1, 0, 4], [0, 1, 4], [-1, 0, 2], [0, -1, 2]]) for (let i = 0; i < n; i++) { T.push([r, l, T.length * HO, dr, dl]); r += dr * A; l += dl * A; }
    const fuss = -16, bild = i => {
      const [r, l, z] = T[i], q = (...x) => x.map(y => P(...y)), o = z;
      const links = [0, 1, 2, 3, 8, 9, 10, 11].includes(i), rechts = [4, 5, 6, 7, 8, 9, 10, 11].includes(i);
      let s = "";
      if (links) s += vieleck(q([r, l + A, fuss], [r + A, l + A, fuss], [r + A, l + A, o], [r, l + A, o]), INK, 1.5) + strich(`M${ecken(q([r, l + A, o]))}L${ecken(q([r + A, l + A, o]))}`, 4);
      if (rechts) s += vieleck(q([r + A, l, fuss], [r + A, l + A, fuss], [r + A, l + A, o], [r + A, l, o]), WEISS, 1, "").replace('stroke="#000"', 'stroke="#fff"') + strich(`M${ecken(q([r + A, l, o]))}L${ecken(q([r + A, l + A, o]))}`, 4);
      if (i > 4 && i < 9 || i === 11) s += strich(`M${ecken(q([r + A, l, i === 11 ? fuss : o - HO]))}L${ecken(q([r + A, l, o]))}`, 4);
      return s + vieleck(q([r, l, o], [r + A, l, o], [r + A, l + A, o], [r, l + A, o]), PAPIER, 4);
    };
    const q = (...x) => ecken(x.map(y => P(...y)));
    g.innerHTML = [0, 1, 2, 3, 11, 10, 9, 4, 5, 6, 7, 8].map(bild).join("") +
      // Kanten des Sockels
      strich(`M${q([7.5, 0, 24])}L${q([7.5, 0, fuss])}L${q([7.5, 7.5, fuss])}L${q([3, 7.5, fuss])}L${q([3, 7.5, 60])}M${q([7.5, 7.5, fuss])}L${q([7.5, 7.5, 48])}`, 4, ' stroke-linejoin="round"');
    this.f = [0, 1, 2].map(() => neu(svg, ""));
    // Weg über 24 Stufen in der Ebene: eine Runde und davor wie danach eine halbe; die Höhe der Stufen kommt in geht() dazu
    let p = [0.75, 0.75]; const W = this.w = [], ab = -6;
    for (let i = ab; i <= 18; i++) { const n = Math.floor(i / 12), t = T[((i % 12) + 12) % 12]; W.push([t[0] + 0.75 + 3 * n, t[1] + 0.75 + 3 * n]); }
    const ecke = W.filter((q, i) => !i || i === W.length - 1 || W[i + 1][0] - q[0] !== q[0] - W[i - 1][0]);
    const o = this.o = { punkte: ecke.map(q => P(...q)), g: 1.95, schritt: 23 }, dauer = MENSCH.weg(0, { ...o, takt: 1 }).dauer; o.takt = 8 * 73 / dauer;
  },
  /* Eine Person nach t Bildern: 24 Bilder und drei Schritte je Stufe, nach 288 Bildern ist sie im Bild wieder am Anfang */
  geht(t) {
    const q = MENSCH.weg(t + 146, this.o), s0 = t / 24, W = this.w, P = this.P, HO = 6 * 4.2;
    // Strecke eines Punktes am Boden in Stufen, gesucht in der Nähe der Person
    const lage = (x, y) => { let best = [1e9, 0]; const v = Math.max(Math.floor(s0) - 2, -6); for (let i = v; i < Math.min(v + 5, 18); i++) { const a = P(...W[i + 6]), b = P(...W[i + 7]), d = [b[0] - a[0], b[1] - a[1]], u = Math.min(Math.max(((x - a[0]) * d[0] + (y - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), 0), 1), w = Math.hypot(x - a[0] - u * d[0], y - a[1] - u * d[1]); if (w < best[0] - 0.01) best = [w, i + u]; } return best[1]; };
    const hoch = (s, von, bis) => { const i = Math.floor(s); return HO * (i + weich((s - i - von) / (bis - von))); };
    return { ...q, g: 1.95, y: q.y - hoch(lage(q.x, q.y), 0.5, 0.86), beine: q.beine.map(b => ({ ...b, fuss: [b.fuss[0], b.fuss[1] - hoch(lage(...b.fuss), 0.35, 0.47)] })) };
  },
  zeige(f) {
    this.f.map((g, j) => {
      const t = f + 96 * j, q = t > 276 ? MENSCH.misch(this.geht(t), this.geht(t - 288), weich((t - 276) / 12)) : this.geht(t);
      setze(g, M(f, { ...q, g: 1.95 }, j).svg); return [q.y, g];
    }).sort((a, b) => a[0] - b[0]).forEach(([, g]) => g.parentNode.append(g));
  }
};

/* ---- 190 Loch zum Mitnehmen --------------------------------------------- */
const lochTragen = {
  n: 330, g: 2.6,
  baue(svg) {
    const P = this.P = blick(3.4, 920, 385);
    svg.innerHTML = papierbild("p22l-r", `<defs><clipPath id="p22l-c"><path/></clipPath></defs>${raum(P, 7, 6, 92, "url(#p22l-r)")}<g></g><g clip-path="url(#p22l-c)"><g></g></g><g></g>`);
    this.clip = svg.querySelector("#p22l-c path"); const g = [...svg.children].filter(x => x.tagName === "g");
    [this.loch, , this.fig] = g; this.innen = g[1].firstChild;
  },
  /* Punkt am Rand der Scheibe: Mitte c, Halbmesser R, Neigung phi (0 auf dem Boden, 90 Grad an der Wand), Winkel a */
  rand(c, R, phi, a) {
    const P = this.P, O = P(...c), U = P(c[0] + R, c[1], c[2]), V = P(c[0], c[1] + R * Math.cos(phi), c[2] - R * ZE * Math.sin(phi));
    return [0, 1].map(i => O[i] + (U[i] - O[i]) * Math.cos(a) + (V[i] - O[i]) * Math.sin(a));
  },
  scheibe(c, R, phi) { return Array.from({ length: 48 }, (_, i) => this.rand(c, R, phi, PI2 * i / 48)); },
  zeige(f) {
    const P = this.P, g = this.g, X = 4.1, HO = [X, 3.3, 0], R = 1.35, HOCH = R * ZE + 0.6, NAH = 0.8, start = P(2.5, 4.6), am = P(X, 4.95), wand = P(X, NAH), arm = [{ winkel: [-3, 15] }, { winkel: [-3, 15] }];
    // Zeiten: hingehen 6, drehen 40, bücken 48, anheben 62, tragen 82, ankleben 166, hindurchgehen 176, das Loch zieht sich zu 224, Loch im Boden 246, Sprung 262, Landung 288
    const heb = weich((f - 62) / 18), trag = MENSCH.gang(f, { von: am, bis: wand, ab: 82, g, takt: 10.5, schritt: 21, blick: 135 }), weit = (am[0] - trag.x) / -81.6, phi = heb * Math.PI / 2, vor = f < 82 ? 4.95 : 4.95 - weit, klebt = weich((f - 166) / 8);
    let loch = null, p = null, clip = null;
    if (f < 176) loch = [[X, mische(mische(HO[1], vor - NAH, heb), 0, klebt), HOCH * heb], R, phi];
    else if (f < 238) { const z = 1 - weich((f - 224) / 14); loch = [[X, 0, 0.6 + R * z * ZE], R * z, Math.PI / 2]; }
    else if (f >= 246) loch = [HO, R * weich((f - 246) / 12), 0];
    // Hände am Rand: vom vorderen Rand auf dem Boden nach links und unten an der stehenden Scheibe
    const greif = () => [0, 1].map(i => ({ zu: this.rand(...loch, mische(i ? 108 : 72, i ? 160 : 112, heb) * RUND), hand: "faust" })), traeger = { x: am[0], y: am[1], blick: 135, arme: arm };
    if (f < 40) p = { ...MENSCH.gang(f, { von: start, bis: am, ab: 6, g, takt: 10, schritt: 21, blick: 45 }), kopf: { neig: 6 }, seh: [0.3, 1] };
    else if (f < 48) p = wechsel({ x: am[0], y: am[1], blick: 45, arme: arm, kopf: { neig: 6 } }, traeger, g, weich((f - 39) / 8));
    else if (f < 82) {
      const u = weich((f - 48) / 13) * (1 - heb), an = weich((f - 48) / 11), b = MENSCH.beuge(u, 1.15), A = MENSCH.stelle({ ...traeger, ...b, g, ding: "@@" }).haende, z = greif();
      p = { ...traeger, ...b, arme: [0, 1].map(i => ({ zu: [mische(A[i][0], z[i].zu[0], an), mische(A[i][1], z[i].zu[1], an)], hand: an > 0.8 ? "faust" : "offen" })) };
    } else if (f < 166) p = { ...trag, arme: greif() };
    else if (f < 176) { const z = greif(), A = MENSCH.stelle({ ...traeger, x: wand[0], y: wand[1], g, ding: "@@" }).haende, u = weich((f - 167) / 8); p = { ...traeger, x: wand[0], y: wand[1], arme: [0, 1].map(i => ({ zu: [mische(z[i].zu[0], A[i][0], u), mische(z[i].zu[1], A[i][1], u)], hand: "offen" })) }; }
    else if (f < 226) { p = MENSCH.gang(f, { von: wand, bis: P(X, -1.9), ab: 176, g, takt: 9.6, schritt: 21, blick: 135 }); clip = p.x > P(X, 0.42)[0] ? "wand" : null; }
    else if (f >= 262) p = this.sprung(f - 262, P(...HO), start);
    const S = loch && loch[1] > 0.02 ? this.scheibe(...loch) : null;
    setze(this.loch, S ? vieleck(S, INK, 4) : "");
    const s = p ? M(f, { ...p, g }).svg : "", drin = clip || (p && p.drin);
    // was hinter der Wand oder unter dem Boden ist, zeigt nur das Loch
    if (drin && S) {
      const x = S.map(q => q[0]), a = Math.min(...x), b = Math.max(...x), y = P(...HO)[1];
      this.clip.setAttribute("d", clip ? `M${ecken(S)}ZM${ecken([P(X - R, 0), P(X + R * 0.72, 0), P(X + R * 0.72, 2), P(X - R, 2)])}Z` : `M${ecken(S)}ZM${r1(a - 200)},0H${r1(b + 200)}V${r1(y)}H${r1(a - 200)}Z`);
    }
    setze(this.innen, drin && S ? s : ""); setze(this.fig, drin ? "" : s);
  },
  /* Sprung aus dem Loch: Die Beine hängen nach, ziehen an, strecken sich zur Landung; dann geht die Figur in die Knie */
  sprung(t, von, nach) {
    const g = this.g, T0 = 17, T1 = 26, h = t < T1 ? -128 + 1.5802 * (t - T0) ** 2 : 0, q = klemme((t - 8.5) / (T1 - 8.5)), x = mische(von[0], nach[0], mische(q, q * q, 0.4)), y = mische(von[1], nach[1], q) + h;
    const rein = weich((t - 9) / 7) * (1 - weich((t - 19) / 6)), haengt = 1 - weich((t - 14) / 10), luft = t < T1, k = luft ? 0 : Math.sin(Math.PI * klemme((t - T1) / 16)) ** 0.8, s = Math.sin(t / 3.1), arm = luft ? mische(150, 96, weich((t - 14) / 10)) : mische(96, 8, weich((t - T1) / 16));
    return { x, y, blick: 0, drin: t < 9.4, huefte: [0, luft ? -1.5 * haengt : 7 * k], lehne: 0, kopf: { neig: 0, dy: k },
      beine: [0, 1].map(i => { const m = i ? 1 : -1; return { fuss: luft ? [x + (m * (8.5 + 3 * rein) + 5 * (1 - q) * Math.sin(Math.PI * q)) * g, y + (2.2 * haengt - (i ? 9 : 5.5) * rein + m * 2.2 * s * haengt) * g] : [nach[0] + m * 8.5 * g, nach[1]], winkel: luft ? 30 * haengt + 10 * rein : 0 }; }),
      arme: [0, 1].map(i => ({ winkel: [Math.max(arm - (i ? 0 : 7 * haengt), 8), luft ? 20 : 12], hand: luft ? "offen" : "locker" })), augen: luft || t < 40 ? "froh" : "punkt", mund: "froh" };
  }
};

/* ---- 191 Falsche Fallrichtung ------------------------------------------- */
const falscherFall = {
  n: 240,
  baue(svg) {
    const P = this.P = blick(3.5, 918, 392), R = this.R = "url(#p22g-r)";
    svg.innerHTML = papierbild("p22g-r", raum(P, 7, 6, 92, R) + "<g></g>"); this.g = svg.lastElementChild;
    this.o = blick(3.5, 0, 0); this.fo = [4.75, 1.6];
    // Dinge aus Quadern: Teile, Grundfläche, Höhe, Ort am Boden, Höhe an der Wand, Beginn
    const buecher = [[0, 0, 0, 0.95, 0.7, 7], [0.1, 0.05, 7, 0.8, 0.62, 6]];
    this.d = [
      { t: [[0, 0, 0, 1.1, 0.95, 30]], z: { oben: [{ p: [[0, 0.5], [1, 0.5]] }], rechts: [{ p: [[0.3, 0.3], [0.7, 0.3]] }] }, m: [1.1, 0.95, 30], ort: [0.4, 4.4], h: 58, ab: 14 },
      { t: [[0.06, 0.06, 0, 0.08, 0.08, 20], [0.86, 0.06, 0, 0.08, 0.08, 20], [0.06, 0.86, 0, 0.08, 0.08, 20], [0.86, 0.86, 0, 0.08, 0.08, 20], [0, 0, 20, 1, 1, 4], [0, 0, 24, 0.1, 1, 28]], m: [1, 1, 52], ort: [1.8, 4.5], h: 34, ab: 26 },
      { t: buecher, m: [0.95, 0.7, 13], ort: [3.45, 4.7], h: 74, ab: 40 },
      { t: [[0.12, 0.12, 0, 0.56, 0.56, 14], [0, 0, 14, 0.8, 0.8, 6]], blaetter: true, m: [0.8, 0.8, 44], ort: [6.0, 4.4], h: 34, ab: 52 }];
  },
  /* Ding d kippt um w (0 steht, 90 Grad liegt mit dem Fuß an der Wand) und ist um u zur Wand gefallen */
  ding(d, u, w) {
    const [a, b, h] = d.m, hm = h / 2 / ZE, c = Math.cos(w), s = Math.sin(w), lz = mische(d.ort[1] + b / 2, hm, u), zz = mische(h / 2, d.h, u);
    const L = p => { const dl = p[1] - b / 2, dz = (p[2] - h / 2) / ZE; return [p[0] + d.ort[0], lz + dl * c + dz * s, zz + (dz * c - dl * s) * ZE]; };
    const k = d.t.map(m => quader(this.P, L, this.R, m, { strich: 4, zeichnung: d.z }));
    if (d.t.length < 3) k.sort((x, y) => x.t - y.t);
    let svg = "";
    if (d.t.length > 3) { const teile = d.t.map(m => quader(this.P, L, this.R, m, { strich: 4 })); svg = sortiert(teile); }
    else svg = k.map(x => x.svg).join("");
    if (d.blaetter) {
      let q = ""; for (const [x0, w0, hh] of [[-0.28, -0.5, 20], [0.28, 0.5, 20], [0, 0, 28]]) { const p = []; for (let i = 0; i <= 20; i++) { const a2 = PI2 * i / 20, x = x0 + 0.24 * Math.sin(a2), z = 18 + hh / 2 - hh / 2 * Math.cos(a2); p.push(this.P(...L([0.4 + x * 0.7 + w0 * 0.1, 0.4 - x * 0.7, z]))); } q += vieleck(p, WEISS, 4) + strich(`M${ecken([this.P(...L([0.4 + x0 * 0.7, 0.4 - x0 * 0.7, 20]))])}L${ecken([this.P(...L([0.4 + x0 * 0.7, 0.4 - x0 * 0.7, 12 + hh]))])}`, 2.5); }
      svg = c > 0.3 ? svg.replace(/$/, q) : q + svg;
      if (c <= 0.3) svg = q + svg.slice(q.length);
    }
    // Striche hinter dem, was gerade fällt
    if (u > 0.06 && u < 0.97) svg = strich([[0.15, 0.25], [0.5, 0.6], [0.85, 0.4]].map(([x, y]) => `M${ecken([this.P(d.ort[0] + a * x, lz + 0.8, zz + (y - 0.4) * 24)])}L${ecken([this.P(d.ort[0] + a * x, Math.min(lz + 0.8 + 2.4 * u, 5.9), zz + (y - 0.4) * 24)])}`).join(""), 3) + svg;
    return { t: d.ort[0] + a / 2 + lz + zz / 36, svg };
  },
  tasse(x, y, w) {
    const c = Math.cos(w), s = Math.sin(w), L = p => { const dl = p[1] - 0.2, dz = p[2] / ZE; return [p[0] - 0.2, dl * c + dz * s, (dz * c - dl * s) * ZE]; };
    const g = strich(`M${ecken([[0.5, 0.2, 15], [0.85, 0.2, 15], [0.85, 0.2, 5], [0.5, 0.2, 5]].map(p => this.o(...L(p))))}`.replace(/ /g, "L"), 4.5);
    return `<g transform="translate(${r1(x)} ${r1(y)})">${g}${quader(this.o, L, this.R, [-0.06, -0.06, 0, 0.52, 0.52, 17], { strich: 4, zeichnung: { oben: [{ p: [[0.16, 0.16], [0.84, 0.16], [0.84, 0.84], [0.16, 0.84]], f: INK }] } }).svg}</g>`;
  },
  zeige(f) {
    const P = this.P, K = "p22-fall", l = [], WEND = 196;
    this.d.forEach((d, i) => {
      const T = 22, hin = anteil(f, d.ab, T), rueck = anteil(f, WEND + i * 3, 20);
      const u = rueck > 0 ? 1 - rueck * rueck : hin * hin, w = (rueck > 0 ? 1 - weg(f, WEND + i * 3, 18) : haus(anteil(f, d.ab, T * 0.95))) * Math.PI / 2;
      // Nachfedern beim Aufprall
      const t = f - d.ab - T, feder = rueck === 0 && t > 0 && t < 9 ? 0.05 * Math.sin(Math.PI * t / 9) : 0;
      l.push(this.ding(d, u - feder, w));
    });
    // Figur: duckt sich, dreht sich zur Wand und stellt die Tasse dort ab
    const o = P(...this.fo, 0); let n = "haelt", i = 0, frei = false;
    if (f < 30) n = "haelt"; else if (f < 78) { n = "duckt"; i = lauf(f, 30); } else if (f < 88) { n = "duckt"; i = 4 - lauf(f, 78); }
    else if (f < 94) { n = "dreh"; i = 0; } else if (f < 100) { n = "dreh"; i = 1; } else if (f < 122) { n = "stellt"; i = lauf(f, 100); }
    else if (f < 138) { n = "laesst"; i = lauf(f, 122); frei = true; } else if (f < 146) { n = "vorn"; i = (f - 138) / 3; frei = true; }
    else if (f < 184) { n = "zuckt"; i = lauf(f, 146); frei = true; } else if (f < 194) { n = "zuckt"; i = 5 - lauf(f, 184); frei = true; } else if (f < WEND + 14) { n = "vorn"; i = 1; frei = true; } else n = "haelt";
    const s = `<g transform="translate(${r1(o[0])} ${r1(o[1])})">${figur(K, n, i, 1.5)}</g>`;
    const hd = hand(K, n, i, "r"), h0 = [o[0] + hd[0], o[1] + hd[1] + 4], hs = hand(K, "haelt", 0, "r"), h1 = [o[0] + hs[0], o[1] + hs[1] + 4];
    const an = P(this.fo[0] + 0.6, 0, 50); let t, vor = true;
    if (!frei && f < WEND) { const u = weg(f, 104, 14); t = [mische(h0[0], an[0], u), mische(h0[1], an[1], u), u * Math.PI / 2]; vor = f < 88 || f >= WEND; }
    else if (f < WEND) { t = [...an, Math.PI / 2]; vor = false; }
    else { const u = anteil(f, WEND, 14), q = u * u; t = [mische(an[0], h1[0], u), mische(an[1], h1[1], q), (1 - u) * Math.PI / 2]; vor = u > 0.5; }
    const ta = this.tasse(...t);
    l.push({ t: this.fo[0] + this.fo[1] + 0.4, svg: vor ? s + ta : ta + s });
    // Striche hinter dem, was fällt
    this.g.innerHTML = sortiert(l);
  }
};

/* ---- 192 Spiegel mit Verzögerung ---------------------------------------- */
const spiegel = {
  n: 216,
  baue(svg) {
    const P = this.P = blick(3.9, 1072, 530), R = "url(#p22m-r)", q = (...x) => x.map(y => P(...y));
    const a = 3.6, b = 6, l0 = 1.55, l1 = 5.0, z1 = 120;
    const glas = q([0.12, l0 + 0.18, 6], [0.12, l1 - 0.18, 6], [0.12, l1 - 0.18, z1 - 6], [0.12, l0 + 0.18, z1 - 6]);
    svg.innerHTML = papierbild("p22m-r", `<defs><clipPath id="p22m-g"><polygon points="${ecken(glas)}"/></clipPath></defs>` +
      vieleck(q([0, b, -13], [a, b, -13], [a, b, 0], [0, b, 0]), R) + vieleck(q([a, 0, -13], [a, b, -13], [a, b, 0], [a, 0, 0])) + vieleck(q([0, 0, 0], [a, 0, 0], [a, b, 0], [0, b, 0]), PAPIER) +
      quader(P, HIER, R, [-0.1, l0, 0, 0.22, l1 - l0, z1], { strich: 4.5 }).svg + `<polygon points="${ecken(glas)}" fill="${WEISS}"/><g clip-path="url(#p22m-g)">${vieleck(q([0, 0, 0], [-a, 0, 0], [-a, b, 0], [0, b, 0]), PAPIER, 2.5)}<g></g></g>${vieleck(glas, "none", 4)}` +
      strich(`M${ecken(q([0.12, l1 - 0.45, 86]))}L${ecken(q([0.12, l1 - 0.95, 110]))}M${ecken(q([0.12, l1 - 0.45, 72]))}L${ecken(q([0.12, l1 - 1.25, 110]))}`, 3) + "<g></g>");
    this.bild = svg.querySelector("g[clip-path] > g"); this.fig = svg.lastElementChild;
    this.a = P(1.2, 2.15, 0); this.b = P(-1.2, 2.15, 0);
  },
  /* Haltung nach T Bildern: winken, die Arme hochwerfen, sich umdrehen und mit den Schultern zucken. Dasselbe gilt im Spiegel, nur ist der
     Blick dort an der Glasebene gespiegelt; was rechts im Bild geschieht, geschieht auch im Spiegel rechts */
  haltung(f, [x, y], bild) {
    const T = ((f % this.n) + this.n) % this.n, g = this.gr, ab = { winkel: [-3, 15] }, an = (a, n) => weich((T - a) / n), steht = { x, y, g, blick: bild ? 45 : 225, arme: [ab, ab], mund: "laecheln" }, da = { ...steht, blick: 315 };
    // Hände zu Orten im Bild führen: ziel(s) für die linke (-1) und die rechte (1), h von 0 hängend bis 1 am Ziel
    const greift = (P, h, ziel, aus) => { const A = MENSCH.stelle({ ...P, ding: "@@" }).haende; return A.map((a, k) => { const s = a[0] < A[1 - k][0] ? -1 : 1, z = ziel(s); return z && h > 0 ? { zu: [x + mische(a[0] - x, z[0] * g, h) + s * aus * g * Math.sin(Math.PI * h), y + mische(a[1] - y, z[1] * g, h)], hand: "offen", ellbogen: s * h } : ab; }); };
    if (T < 58) { const w = Math.sin(PI2 * (T - 20) / 13) * an(18, 5) * (1 - an(42, 5)); return { ...steht, arme: greift(steht, an(8, 12) - an(44, 13), s => s > 0 && [31 + 6 * w, -68 + 2 * Math.abs(w)], 5) }; }
    if (T < 126) { const h = an(70, 11) - an(106, 13), w = Math.sin(PI2 * (T - 76) / 18); return { ...steht, arme: greift(steht, h, s => [s * (31 + 2.5 * w), -78 - 2 * w * s], 8), kopf: { neig: 4 * w * h, dy: -0.5 * h }, ...(h > 0.4 ? { augen: "froh", mund: "froh" } : {}) }; }
    if (T < 138) return MENSCH.wechsel(steht, da, (T - 126) / 12);
    if (T < 178) { const h = an(139, 10) - an(166, 11); return { ...da, arme: greift(da, h, s => [s * 36, -46], 2), kopf: { neig: 5 * h, dy: 1.2 * h }, ...(h > 0.4 ? { mund: "schief", brauen: "hoch" } : {}) }; }
    return T < 191 ? MENSCH.wechsel(da, steht, (T - 178) / 12) : steht;
  },
  gr: 2.75,
  zeige(f) { setze(this.fig, M(f, this.haltung(f, this.a, false)).svg); setze(this.bild, M(f - 30, this.haltung(f - 30, this.b, true)).svg); }
};

/* ---- 203 Drehbühne ------------------------------------------------------ */
const drehbuehne = {
  n: 400, N: 4, T: 100, wer: "", g: 2.55, RA: 6.7, RP: 5.75, HW: 74,
  baue(svg) {
    svg.innerHTML = papierbild("p22d-r", "<g></g><g></g>"); [this.g2, this.fig] = svg.querySelectorAll("svg > g");
    this.P = blick(2.9, 960, 500); this.R = "url(#p22d-r)";
    const kreis = (R, z, a = 0, b = PI2) => { const p = []; for (let i = 0; i <= 60; i++) { const w = a + (b - a) * i / 60; p.push([R * Math.cos(w), R * Math.sin(w), z]); } return p; };
    this.kreis = kreis;
    const tisch = (r, l, a = 0.9, b = 1.7) => [[r + 0.04, l + 0.04, 0, 0.08, 0.08, 22], [r + a - 0.12, l + 0.04, 0, 0.08, 0.08, 22], [r + 0.04, l + b - 0.12, 0, 0.08, 0.08, 22], [r + a - 0.12, l + b - 0.12, 0, 0.08, 0.08, 22], [r, l, 22, a, b, 3]].map(m => ({ m }));
    const regal = (r, l, a, b, h, nach) => [{ m: [r, l, 0, a, b, h], z: { [nach]: [1, 2, 3].flatMap(i => [{ p: [[0, i / 4], [1, i / 4]] }, ...[0, 1, 2, 3, 4, 5].map(j => ({ p: [[0.1 + j * 0.15, i / 4], [0.1 + j * 0.15, i / 4 - 0.17]], w: 2 }))]) } }];
    // vier Orte, jeder im Viertel r > 0, l > 0
    this.ort = [
      [...regal(0.25, 0.9, 0.55, 1.9, 58, "rechts"), ...tisch(2.2, 1.2), { m: [2.35, 1.6, 25, 0.35, 0.5, 3] }, { m: [2.45, 1.45, 28, 0.12, 0.9, 20], z: { rechts: [{ p: [[0.15, 0.7], [0.8, 0.7]] }, { p: [[0.15, 0.45], [0.6, 0.45]] }] } }, { m: [3.9, 0.35, 0, 0.6, 0.6, 14] }, { blatt: [4.2, 0.65, 13] }],
      [{ baum: [1.3, 1.4, 1.15] }, { baum: [1.4, 3.7, 0.9] }, { baum: [3.7, 1.2, 0.95] }, { m: [2.2, 2.0, 0, 0.1, 0.5, 13] }, { m: [2.2, 3.2, 0, 0.1, 0.5, 13] }, { m: [2.05, 1.8, 13, 0.5, 2.1, 3] }],
      [{ m: [0.5, 0.5, 0, 2.2, 2.6, 34], z: { rechts: [{ p: [[0.12, 0.0], [0.12, 0.62], [0.34, 0.62], [0.34, 0]] }, { p: [[0.55, 0.35], [0.85, 0.35], [0.85, 0.7], [0.55, 0.7]], f: PAPIER }], links: [{ p: [[0.3, 0.35], [0.7, 0.35], [0.7, 0.7], [0.3, 0.7]], f: PAPIER }] } }, { dach: [0.4, 0.4, 34, 2.4, 2.8, 24] }, { m: [3.9, 2.2, 0, 0.3, 0.3, 5] }, { m: [4.0, 2.3, 5, 0.1, 0.1, 58] }, { m: [3.85, 2.15, 63, 0.4, 0.4, 12] }],
      [{ m: [0.4, 0.4, 0, 1.3, 1.2, 30], z: this.karton() }, { m: [0.5, 0.5, 30, 1, 0.95, 24], z: this.karton() }, { m: [2.1, 0.4, 0, 1.2, 1.1, 27], z: this.karton() }, { m: [0.4, 2.1, 0, 1.0, 1.0, 50], z: { rechts: [0.2, 0.5, 0.8].flatMap(y => [{ p: [[0.15, y - 0.1], [0.85, y - 0.1], [0.85, y + 0.1], [0.15, y + 0.1]] }]) } }, { m: [2.4, 2.5, 0, 0.9, 0.8, 20], z: this.karton() }]];
    this.belag = [
      [0.8, 1.6, 2.4, 3.2, 4, 4.8, 5.6].map(l => [[0, l], [Math.sqrt(Math.max(42.2 - l * l, 0)), l]]),
      [[3.6, 3.9], [4.6, 2.9], [3.2, 5], [5.2, 1.4], [0.8, 5.6], [2.9, 0.7], [4.7, 4.1]].flatMap(([r, l]) => [[[r, l], [r + 0.1, l - 0.25]], [[r + 0.16, l + 0.16], [r + 0.3, l - 0.05]]]),
      [[[3.4, 0], [3.4, 5.5]], [[5, 0], [5, 4.1]], [[4.2, 0.4], [4.2, 1.2]], [[4.2, 3.2], [4.2, 4]]],
      [1.6, 3.2, 4.8].flatMap(l => { const w = Math.sqrt(42.2 - l * l); return [[[0, l], [w, l]], [[l, 0], [l, w]]]; })];
  },
  /* Strecke im Kreis mit Halbmesser m */
  stutze(a, c, m) {
    if (Math.hypot(...a) > m) return null; if (Math.hypot(...c) <= m) return [a, c];
    const d = [c[0] - a[0], c[1] - a[1]], A = d[0] ** 2 + d[1] ** 2, B = a[0] * d[0] + a[1] * d[1], t = (-B + Math.sqrt(B * B - A * (a[0] ** 2 + a[1] ** 2 - m * m))) / A;
    return [a, [a[0] + d[0] * t, a[1] + d[1] * t]];
  },
  karton: () => ({ oben: [{ p: [[0, 0.5], [1, 0.5]] }], rechts: [{ p: [[0.55, 0.2], [0.85, 0.2]] }] }),
  teil(x, L, q0) {
    const P = this.P, w = 3.6, auf = (a, s) => `<g transform="translate(0 ${r1(a[1])}) scale(1 ${Math.round(q0 * 1000) / 1000}) translate(0 ${r1(-a[1])})">${s}</g>`;
    if (x.m) return quader(P, L, this.R, x.m, { strich: w, zeichnung: x.z });
    if (x.baum) { const [r, l, g] = x.baum, q = L([r, l, 0]), a = P(...q), h = 2.9 * g; return { t: q[0] + q[1] + 0.8, svg: auf(a, rechteck(a[0] - 6 * g, a[1] - 34 * h, 12 * g, 34 * h, WEISS, w) + `<circle cx="${r1(a[0])}" cy="${r1(a[1] - 54 * h)}" r="${r1(25 * h)}" fill="${WEISS}" stroke="${INK}" stroke-width="${w}"/>` + strich(`M${r1(a[0] - 13 * h)},${r1(a[1] - 56 * h)}q${r1(5 * h)},${r1(-11 * h)} ${r1(17 * h)},${r1(-12 * h)}`, 2.5)) }; }
    if (x.blatt) { const q = L([x.blatt[0], x.blatt[1], x.blatt[2] / q0]), a = P(q[0], q[1], x.blatt[2]); return { t: q[0] + q[1] + 1.4, svg: auf(P(q[0], q[1], 0), [[-14, -16], [14, 16], [0, 0]].map(([d, r]) => `<ellipse cx="${d}" cy="-34" rx="14" ry="36" transform="translate(${r1(a[0])} ${r1(a[1])}) rotate(${r})" fill="${WEISS}" stroke="${INK}" stroke-width="${w}"/>`).join("")) }; }
    const [r, l, z, a, b, h] = x.dach, F = { g1: [[r, l + b, z], [r + a, l + b, z], [r + a / 2, l + b, z + h]], g2: [[r + a, l, z], [r, l, z], [r + a / 2, l, z + h]], d1: [[r + a, l + b, z], [r + a, l, z], [r + a / 2, l, z + h], [r + a / 2, l + b, z + h]], d2: [[r, l, z], [r, l + b, z], [r + a / 2, l + b, z + h], [r + a / 2, l, z + h]] };
    return koerper(F, P, L, this.R, { strich: w, farben: { d1: WEISS, d2: WEISS } });
  },
  zeige(f) {
    const P = this.P, N = this.N, T = this.T, VIERTEL = PI2 / N, k = Math.floor(f / T), t = f - k * T, RA = this.RA, HW = this.HW, g0 = this.g, R0 = this.RP / Math.SQRT2;
    // Die Person treibt die Scheibe an: Sie geht am vorderen Rand, und die Scheibe dreht sich unter ihr um genau diesen Weg
    const bogen = this.RP * VIERTEL * 24 * 2.9 * Math.SQRT2, G = MENSCH.gang(t, { von: 0, bis: bogen, y: 0, ab: 1, g: g0, takt: 8, schritt: 28, blick: 90, erster: k % 2 }), e = G.x / bogen, w = (k + e) * VIERTEL;
    let g = vieleck([...this.kreis(RA, 0, -Math.PI / 4, Math.PI * 3 / 4), ...this.kreis(RA, -15, -Math.PI / 4, Math.PI * 3 / 4).reverse()].map(p => P(...p)), this.R, 4) + vieleck(this.kreis(RA, 0).map(p => P(...p)), PAPIER, 4);
    // Laufweg am Rand: ein Ring mit Querstrichen, an denen man sieht, dass die Füße stehen
    const ring = this.kreis(this.RP - 0.55, 0).map(p => P(...p)); let quer = `M${ecken(ring)}Z`;
    for (let i = 0; i < 40; i++) { const a = w + i * PI2 / 40; quer += `M${ecken([P((RA - 0.12) * Math.cos(a), (RA - 0.12) * Math.sin(a), 0)])}L${ecken([P((this.RP - 0.55) * Math.cos(a), (this.RP - 0.55) * Math.sin(a), 0)])}`; }
    g += strich(quer, 1.8);
    // Kulissen klappen auf, wenn sie nach vorn kommen, und liegen flach im Boden, sobald sie sich abwenden
    const vorn = a => Math.cos(a - Math.PI / 4), auf = (v, von, bis) => weich((v - von) / (bis - von)), L = (i, q = 1) => { const d = lageDreh(0, 0, w - i * VIERTEL); return p => d([p[0], p[1], p[2] * q]); }, linie = [];
    this.belag.forEach((b, i) => { const d = L(i); let s = ""; for (const [a, c] of b) { const z = this.stutze(a, c, this.RP - 0.55); if (z) s += `M${ecken([P(...d([...z[0], 0]))])}L${ecken([P(...d([...z[1], 0]))])}`; } g += strich(s, 1.8); });
    for (let i = 0; i < N; i++) {
      const a = w - i * VIERTEL, q = auf(vorn(a + Math.PI / 4), ...(N > 3 ? [0.12, 0.86] : [-0.35, 0.6])), h = auf(vorn(a), 0.02, 0.62);
      if (q > 0.01) linie.push({ t: vorn(a + Math.PI / 4), s: () => sortiert(this.ort[i].map(x => this.teil(x, L(i, q), q))) });
      if (N > 3 && h > 0.01) linie.push({ t: vorn(a), s: () => quader(P, L(i, h), this.R, [0, -0.08, 0, 4.75, 0.16, HW], { strich: 4 }).svg });
    }
    g += linie.sort((a, b) => a.t - b.t).map(x => x.s()).join("");
    this.g2.innerHTML = g;
    const o = P(R0, R0, 0), dx = o[0] - G.x;
    setze(this.fig, M(f, { ...G, wer: this.wer, x: o[0], y: o[1], g: g0, beine: G.beine.map(b => ({ ...b, fuss: [b.fuss[0] + dx, b.fuss[1] + o[1]] })), mund: "froh" }).svg);
  }
};
/* ---- 964 Drehbühne mit drei Häusern ---------------------------------------
   Rathaus, Museum und Halle liegen auf derselben Scheibe; ohne Trennwände, jedes Haus in einem Drittel. */
const dreiHaeuser = {
  ...drehbuehne, n: 396, N: 3, T: 132, wer: "bob-mit-pony",
  baue(svg) {
    drehbuehne.baue.call(this, svg);
    const reihe = (n, y0, y1, b = .62, f = PAPIER) => Array.from({ length: n }, (_, i) => { const c = (i + .5) / n, h = b / n / 2; return { p: [[c - h, y0], [c + h, y0], [c + h, y1], [c - h, y1]], f, w: 2.5 }; }), tor = (x0, x1, y) => ({ p: [[x0, 0], [x1, 0], [x1, y], [x0, y]], f: INK }), uhr = [{ p: [[.2, .42], [.8, .42], [.8, .86], [.2, .86]], f: PAPIER }, { p: [[.5, .78], [.5, .62], [.68, .62]], w: 3 }];
    this.ort = [
      // Rathaus: Turm mit Uhr
      [{ m: [.5, .5, 0, 3, 3, 40], z: { rechts: [...reihe(5, .62, .84), ...reihe(5, .22, .46).filter((_, i) => i !== 2), tor(.41, .59, .46)], links: [...reihe(5, .62, .84), ...reihe(5, .22, .46)] } }, { m: [3.5, 1.45, 0, .5, 1.1, 5] }, { m: [.35, .35, 40, 3.3, 3.3, 4] }, { m: [1.4, 1.4, 44, 1.2, 1.2, 34], z: { rechts: uhr, links: uhr } }, { dach: [1.25, 1.25, 78, 1.5, 1.5, 20] }],
      // Museum: Säulen unter einem Giebel
      [{ m: [.3, .4, 0, 3.7, 3.7, 6] }, { m: [.6, .6, 6, 3.1, 2.5, 34], z: { links: [tor(.36, .64, .8)], rechts: reihe(3, .3, .75, .5) } }, ...[0, 1, 2, 3].map(i => ({ m: [.62 + i * .93, 3.55, 6, .27, .27, 34] })), { m: [.4, .5, 40, 3.5, 3.5, 6] }, { dach: [.35, .45, 46, 3.6, 3.6, 24] }],
      // Halle: breit und flach, ein großes Tor
      [{ m: [.3, .6, 0, 3.4, 3.7, 32], z: { rechts: [...reihe(7, .7, .88, .8), tor(.34, .64, .56), { p: [[.49, 0], [.49, .56]], w: 2 }], links: reihe(6, .7, .88, .8) } }, { m: [.15, .45, 32, 3.7, 4, 5] }]];
    this.belag = [
      [4.2, 4.8, 5.4].flatMap(l => [[[0, l], [6, l]], [[l, 0], [l, 6]]]),
      [[[4.6, 0], [4.6, 5]], [[0, 4.7], [6, 4.7]], [[0, 5.3], [6, 5.3]]],
      [[[4.3, 1.2], [4.3, 4.6]], [[4.3, 1.2], [5.2, 1.2]], [[4.3, 2.9], [6, 2.9]], [[.6, 5], [3.6, 5]]]];
  }
};

Object.assign(EFFEKTE, { p22Still: still, p22Ebenen: ebenen, p22Schwindel: schwindel, p22Flach: flach, p22Tuer: tuer, p22Treppe: treppe, p22Loch: lochTragen, p22Fall: falscherFall, p22Spiegel: spiegel, p22Drehbuehne: drehbuehne, p22DreiHaeuser: dreiHaeuser });
/* Ruhige Strecken laufen doppelt so schnell; Bildnummern oben im Code gelten vor dem Straffen */
/* ---- 763 Bögen wie durchsichtiges Papier ------------------------------------
   Von oben auf dem Tisch: Drei ausgefüllte Bögen gleiten übereinander. In einer Zeile sitzen alle drei Kreuze an derselben Stelle.
   Erst liegen alle Flächen, dann alle Linien, so scheint jede Zeichnung durch. */
const BOGENTEXTE = { zeile: "DOKUMENTE" };
const p22tisch = () => `<defs>${RASTER("p22b")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><path d="M60,40H1860V1010H60Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><path d="M60,1010H1860V1046H60Z" fill="url(#p22b)" stroke="${INK}" stroke-width="5"/>`;
const p22boegen = {
  n: 150,
  baue(svg) { svg.innerHTML = p22tisch() + "<g></g>"; this.g = svg.lastElementChild; },
  zeige(f) {
    const B = 540, L = 640, X = [380, 960, 1540], D = [-4, 1.5, 5], K = [[2, 3, 0, 1, 3], [0, 1, 0, 2, 4], [3, 2, 0, 4, 1]], zu = [weich((f - 20) / 26), 1, weich((f - 48) / 26)], fest = weich((f - 78) / 10);
    const lage = X.map((x, i) => `translate(${r1(mische(x, 960, i === 1 ? weich((f - 14) / 12) : zu[i]))} 520) rotate(${r1(D[i] * (1 - (i === 1 ? weich((f - 60) / 12) : zu[i])))})`);
    const kreuz = (i, z) => { const x = -16 + K[i][z] * 56, y = -196 + z * 100, v = (i - 1) * 3.2; return `M${x - 15 + v},${y - 15}L${x + 15 + v},${y + 15}M${x + 15 + v},${y - 15}L${x - 15 + v},${y + 15}`; };
    // Kästchen nur einmal je Bogen, Kopfzeile, Beschriftung
    const linien = i => `<path d="M${-B / 2 + 40},-270H20${[0, 1, 2, 3, 4].filter(z => z !== 2).map(z => `M${-B / 2 + 40},${-206 + z * 100}H-90M${-B / 2 + 40},${-186 + z * 100}H-130`).join("")}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` + [0, 1, 2, 3, 4].map(z => [0, 1, 2, 3, 4].map(k => `<rect x="${-38 + k * 56}" y="${-218 + z * 100}" width="44" height="44" fill="none" stroke="${INK}" stroke-width="3.5"/>`).join("")).join("") + `<text x="${-B / 2 + 38}" y="14" font-family="Space Mono, monospace" font-weight="700" font-size="28">${BOGENTEXTE.zeile}</text>` + `<path d="${[0, 1, 2, 3, 4].map(z => kreuz(i, z)).join("")}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
    const puls = fest * (1 + 0.06 * Math.exp(-(f - 88) / 10) * Math.sin((f - 88) * 0.7) * (f > 88 ? 1 : 0));
    let s = lage.map(l => `<g transform="${l}"><rect x="${-B / 2}" y="${-L / 2}" width="${B}" height="${L}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/></g>`).join("");
    if (fest > 0) s += `<g transform="translate(944 520) scale(${r1(puls * 1000) / 1000})"><rect x="-36" y="-32" width="72" height="72" transform="translate(0 0)" fill="${GRUEN}" stroke="${INK}" stroke-width="5"/></g>`;
    s += lage.map((l, i) => `<g transform="${l}">${linien(i)}</g>`).join(""); setze(this.g, s);
  }
};

/* ---- 770 Zwei Blätter, ein Umriss ----------------------------------------------
   Zwei durchsichtige Blätter mit lauter kurzen Strichen. Übereinander ergeben sie einen Menschen. Eine große Hand zieht sie auseinander. */
const p22umriss = {
  n: 170,
  baue(svg) { svg.innerHTML = p22tisch() + "<g></g>"; this.g = svg.lastElementChild; },
  zeige(f) {
    const B = 560, L = 720, zu = weich((f - 16) / 34) * (1 - weich((f - 116) / 26)), x1 = mische(560, 900, zu), x2 = mische(1360, 900, zu), Yb = 510, AUS = 88;
    // Umriss der Hausfigur, geteilt: Jedes Blatt trägt jeden zweiten Strich
    const LINIEN = [["M0,-318A122,122 0 1 1 -0.1,-318Z", 480], ["M-62,-88C-112,-66 -138,-12 -142,60C-146,136 -128,178 -98,198C-104,232 -106,264 -100,300H-16L-5,218H5L16,300H100C106,264 104,232 98,198C128,178 146,136 142,60C138,-12 112,-66 62,-88", 912], ["M-88,-4C-100,46 -100,96 -86,138", 144], ["M88,-4C100,46 100,96 86,138", 144]];
    const teil = i => LINIEN.map(([d, l]) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="8" pathLength="${l}" stroke-dasharray="24.6 23.4" stroke-dashoffset="${i ? 24 : 0}"/>`).join("") + (i ? `<path d="M-34,-168Q0,-140 34,-168" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>` : `<circle cx="-36" cy="-212" r="10"/><circle cx="36" cy="-212" r="10"/>`);
    const blatt = (x, w) => `<g transform="translate(${r1(x)} ${Yb}) rotate(${r1(w)})"><rect x="${-B / 2}" y="${-L / 2}" width="${B}" height="${L}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/></g>`, bild = (x, w, i) => `<g transform="translate(${r1(x)} ${Yb}) rotate(${r1(w)})">${teil(i)}<rect x="${-B / 2}" y="${-L / 2}" width="${B}" height="${L}" fill="none" stroke="${INK}" stroke-width="5"/></g>`;
    const w1 = -3 * (1 - zu), w2 = 4 * (1 - zu); let s = blatt(x1, w1) + blatt(x2, w2) + bild(x1, w1, 0) + bild(x2, w2, 1);
    // Der Mensch ist erkannt: Die Hand kommt, fasst den Rand und zieht das obere Blatt weg
    const kommt = weich((f - AUS) / 20), geht = weich((f - 150) / 16); if (kommt > 0) { const px = x2 + B / 2 + 46 + 620 * (1 - kommt) + 20 * geht, py = Yb + 60 + 60 * (1 - kommt); const h = handZeichnen({ haltung: "greift", ansicht: "ruecken", x: px, y: py, g: 0.62, dreh: -78, arm: 1500, strich: 6 }); s += h.ganz; }
    setze(this.g, s);
  }
};
Object.assign(EFFEKTE, { p22boegen, p22umriss });
EFFEKTE.p22Loch = gestrafft(EFFEKTE.p22Loch, [[34, 51], [166, 180], [214, 223], [238, 248], [295, 313]]);
}
