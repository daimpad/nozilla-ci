/* ============================================================================
   Paket 2: Bildschirm, Fenster, Eingabe. Zehn Entwürfe, Prototyp, nicht Teil des CI.
============================================================================ */
"use strict";
{
/* ---- Figurenbilder ------------------------------------------------------
   SPUR["p2-…"][name][i] liegt gepackt vor (quelle.py, klein): hier wieder als SVG. */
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
function figur(k, name, i = 0) {
  const l = SPUR[k][name], j = Math.min(Math.max(Math.floor(i), 0), l.length - 1), s = k + name + j;
  if (!fertig.has(s)) fertig.set(s, l[j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(w * (DICK[k.slice(3)] || 1))}"`));
  return fertig.get(s);
}
/* Umriss der Figur im Verhältnis zu den Strichen daneben (VIDEO.md: näher heran bis 1,6-fach) */
const DICK = { rueckgaengig: 1.4, ladebalken: 1.9, augen: 1.4, tuersteher: 1.5, "konferenz-a": 2, "konferenz-b": 2, "konferenz-c": 2, geistertasten: 1.6, suchfeld: 1.4, wand: 1.9, update: 1.3 };
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.p2 !== svg) { g.p2 = svg; g.innerHTML = svg; } }
const SCHRITT = 40.73 * 1.44;                                   // Weg eines Doppelschritts im Profil, mal Maß
const gang = (weit, z) => (((weit / (SCHRITT * z)) % 1 + 1) % 1) * 12;
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const rechteck = (x, y, b, h, fill = WEISS, w = 6, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 6, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const zeigerbild = `<polygon points="${ZEIGER}" transform="translate(12 12)"/><polygon points="${ZEIGER}" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`;
/* Striche rund um eine Stelle, an der geklickt wird */
const klick = (r0 = 34, r2 = 74) => `<g stroke="${INK}" stroke-width="8">${[0, 1, 2, 3, 4, 5, 6].map(i => { const a = Math.PI * (0.62 + i * 0.21); return `<path d="M${r1(r0 * Math.cos(a))},${r1(r0 * Math.sin(a))}L${r1(r2 * Math.cos(a))},${r1(r2 * Math.sin(a))}"/>`; }).join("")}</g>`;
/* Sprechblase, Spitze bei (0, 0), Mitte bei (x, y), halbe Maße a und b */
const blase = (x, y, a, b) => `<path d="M0,0L${r1(x - a * 0.6)},${r1(y + b * 0.8)}A${a},${b} 0 1 1 ${r1(x - a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
const formular = (x, y, g, mitHaken) => `<g transform="translate(${x} ${y}) scale(${g})">${rechteck(-30, -40, 60, 80, WEISS, 5)}${strich("M-18,-22H18M-18,-6H18", 5)}${mitHaken ? rechteck(-16, 6, 24, 24, GRUEN, 4) + haken(-4, 18, 18, 4) : strich("M-18,10H6", 5)}</g>`;
/* Weg durch Wegpunkte [Bild, Dauer, x, y, Sprunghöhe] auf der Hauskurve */
function lauf(p, f) {
  let [, , x, y] = p[0], bewegt = 0;
  for (const [ab, n, zx, zy, h = 0] of p.slice(1)) {
    if (f < ab) break;
    const u = h ? anteil(f, ab, n) : weg(f, ab, n), t = anteil(f, ab, n);
    x = mische(x, zx, u); y = mische(y, zy, u) - 4 * h * t * (1 - t); bewegt = t < 1 ? 1 : 0;
  }
  return [x, y, bewegt];
}

/* ---- 1 Rückgängig ------------------------------------------------------ */
const rueckgaengig = {
  n: 192,
  baue(svg) {
    const s = this.s = MASS["p2-tisch"].s, E = 4.5;
    svg.innerHTML = `<defs>${RASTER("p2r-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(-190 70)">${szene("p2-tisch", "p2r")}</g><g></g><g></g>`;
    svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    this.taste = svg.children[3]; this.hand = svg.children[4]; this.E = E;
    const w = weltIn(svg);
    const teil = k => `<g><g transform="scale(${s / 4})">${TEILE[k].replaceAll("server-raster", "p2r-r")}</g></g>`;
    this.dinge = neu(w, teil("akten") + teil("akten") + teil("tasse"), ding(svg, "pflanze")).children;
    this.fig = neu(w, "");
    this.blaetter = neu(w, "<g></g>".repeat(18)).children;
    const [x, y] = ipw(2.85, 1.35, 24, s);
    // Stapel auf dem Tisch: Ruheort, Landeort, Drehung
    this.d = [[[x, y], [520, 330], 200], [[x, y - 22 * s], [330, 420], -170], [[x + 20, y - 44 * s], [560, 160], 400]];
  },
  zeige(f) {
    // T ist die Zeit der Szene: Sie läuft vor, steht und läuft beim Tastendruck zurück
    const T = f < 72 ? f : f < 108 ? 72 : Math.max(72 - (f - 108) * 1.4, 0), s = this.s;
    schiebe(this.fig, ...ipw(2.0, 2.75, 0, s));
    setze(this.fig, T < 10 ? figur("p2-rueckgaengig", "steht") : T < 34 ? figur("p2-rueckgaengig", "schwung", (T - 10) / 2) : figur("p2-rueckgaengig", "schreck", (T - 34) / 2));
    [...this.dinge].forEach((g, i) => {
      const [a, b, dreh] = this.d[i], u = anteil(T, 18 + i, 26), h = 130 + 50 * i;
      schiebe(g, mische(a[0], b[0], u), mische(a[1], b[1], u) - 4 * h * u * (1 - u), ` rotate(${r1(dreh * u)} 0 -30)`);
    });
    [...this.blaetter].forEach((g, i) => {
      const u = anteil(T, 19 + (i % 3), 34 + 12 * zufall(i)), v = 1 - Math.pow(1 - u, 1.6);
      zeig(g, u > 0);
      const zx = -260 + 960 * zufall(i + 7), zy = 210 + 330 * zufall(i + 31) - 0.35 * Math.abs(zx - 200);
      const [ax, ay] = this.d[0][0];
      schiebe(g, mische(ax + 60, zx, v), mische(ay - 100, zy, u) - 4 * (130 + 130 * zufall(i + 3)) * v * (1 - v) + 14 * Math.sin(u * 9 + i) * (1 - u));
      setze(g, blatt(i + 2.5 * v, u < 1 ? (1 - u) * 7 + 0.9 : 0.9, 0.95));
    });
    // die Taste mit dem Pfeil zurück
    const druck = weg(f, 102, 5) - weg(f, 160, 8), E = this.E, h = 34 - 22 * druck, an = f >= 105 && f < 162, m = ipw(1.55, 1.55, h, E);
    setze(this.taste, `<g transform="translate(1530 640)">${kasten(-0.35, -0.35, -26, 3.8, 3.8, 24, E, "url(#p2r-r)", WEISS, WEISS, 6)}${kasten(0, 0, 0, 3.1, 3.1, h, E, "url(#p2r-r)", an ? GRUEN : WEISS, WEISS, 6)}
      <g transform="matrix(${E * 24} ${E * 12} ${-E * 24} ${E * 12} ${r1(m[0])} ${r1(m[1])})"><path d="M-.55,.75H.35A.55,.55 0 0 0 .35,-.35H-.8M-.3,-.85L-.8,-.35L-.3,.15" fill="none" stroke="${INK}" stroke-width=".15"/></g></g>`);
    const da = weg(f, 78, 22) - weg(f, 164, 22), p = [1530 + 40, 640 + m[1] + 40];
    this.hand.innerHTML = da > 0.005 ? handZeichnen({ haltung: "zeigt", ansicht: "ruecken", an: "zeigefinger", x: p[0] + 700 * (1 - da), y: p[1] + 620 * (1 - da) - 46 * (1 - weg(f, 100, 6) + weg(f, 160, 6)), dreh: -42, g: 0.62, strich: 6 }).ganz : "";
  }
};

/* ---- 3 Ewiger Ladebalken ------------------------------------------------ */
const ladebalken = {
  n: 246,
  baue(svg) {
    const x0 = this.x0 = 120, x1 = 1800, y0 = 350, y1 = this.boden = 710;
    svg.innerHTML = `<defs>${RASTER("p2l-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><rect x="${x0 + 14}" y="${y0 + 14}" width="${x1 - x0}" height="${y1 - y0}"/>
      ${rechteck(x0, y0, x1 - x0, y1 - y0, WEISS, 10)}<g></g><g></g>
      <g>${rechteck(1612, 452, 156, 156, GRUEN, 8)}${haken(1690, 530, 104, 18)}</g><g></g>${strich(`M${x0},${y0}H${x1}V${y1}H${x0}Z`, 10)}<g></g>`;
    const g = [...svg.querySelectorAll("svg > g")];
    [this.fuell, this.fig] = g; this.klotz = g[3]; this.zeichen = g[4];
    this.y0 = y0;
    // wie weit die Hände vor den Füßen liegen, je Haltung gemessen
    this.reicht = {};
    const miss = (n, i) => { this.fig.innerHTML = figur("p2-ladebalken", n, i); const b = this.fig.getBBox(); return b.x + b.width; };
    this.reicht.geht = Math.max(...SPUR["p2-ladebalken"].geht.map((_, i) => miss("geht", i)));
    this.reicht.stemmt = SPUR["p2-ladebalken"].stemmt.map((_, i) => miss("stemmt", i));
    this.fig.innerHTML = "";
  },
  zeige(f) {
    const A = 640, Z = 1372, STOSS = 104;                       // linke Kante des Klotzes: Anfang, Klemmstelle
    const zieht = (ab, n, h) => h * weg(f, ab, n), zittert = f > 132 && f < 196 ? 2.5 * Math.sin(f * 2.3) : 0;
    let k = A + (Z - A) * anteil(f, 8, STOSS - 8), name = "geht", i = 0, dy = 0, fuss;
    if (f >= STOSS) k = Z + 16 * Math.exp(-(f - STOSS) / 4) * Math.sin((f - STOSS) * 1.1);
    const heben = zieht(134, 14, 22) - zieht(156, 6, 22) + zieht(166, 22, 44);
    if (f >= 128) k = Z + heben + zittert;
    const zurueck = f >= 200 ? Math.min(Math.pow((f - 200) / 26, 2), 1) : 0;
    if (f >= 200) k = mische(Z + 44, A, zurueck) + (f >= 226 ? 40 * Math.exp(-(f - 226) / 5) * Math.abs(Math.sin((f - 226) * 0.45)) : 0);
    if (f < STOSS) { i = gang(k - A, 1.75); fuss = k - this.reicht.geht; }
    else if (f < 128) { name = "schaut"; i = f < 112 ? 0 : 1; fuss = Z - 142; }
    else if (f < 200) { name = "stemmt"; i = f < 134 ? 0 : f < 156 ? (f - 134) / 3 : f < 166 ? 5 - (f - 156) / 2 : (f - 166) / 4; fuss = k - this.reicht.stemmt[Math.min(Math.max(Math.floor(i), 0), 5)]; }
    else { name = f < 232 ? "rutscht" : "geht"; fuss = k - this.reicht.geht; }
    setze(this.fig, figur("p2-ladebalken", name, i));
    schiebe(this.fig, fuss, this.boden - 34);
    // Die Füllung folgt der Figur auf dem Fuß, in Segmenten von 60 Punkten gestrichelt
    const e = k - 285; let d = "";
    for (let x = this.x0 + 80; x < e - 8; x += 80) d += `M${x},${this.y0}V${this.boden}`;
    this.fuell.innerHTML = `<rect x="${this.x0}" y="${this.y0}" width="${r1(e - this.x0)}" height="${this.boden - this.y0}" fill="url(#p2l-r)"/>${strich(d, 4)}${strich(`M${r1(e)},${this.y0}V${this.boden}`, 8)}`;
    this.klotz.innerHTML = rechteck(k, this.y0, 150, this.boden - this.y0, "url(#p2l-r)", 8) + strich(`M${r1(k + 75)},${this.y0}V${this.boden}`, 4);
    const st = f >= STOSS && f < STOSS + 14 ? 1 : f >= 226 && f < 236 ? 2 : 0;
    setze(this.zeichen, !st ? "" : strich(st === 1 ? "M1520,310l24,-70M1460,310l0,-80M1400,310l-24,-70" : "M640,310l24,-70M580,310l0,-80M520,310l-24,-70", 10));
  }
};

/* ---- 15 Zeiger mit Eigensinn ------------------------------------------- */
const knopf = {
  n: 262,
  baue(svg) {
    const [x, y, b, h] = [430, 220, 1060, 560];
    const k = `<g class="b"><g class="beine"></g><rect x="-138" y="-43" width="300" height="110"/>${rechteck(-150, -55, 300, 110, GRUEN, 7)}${haken(0, 2, 70, 15)}</g>`;
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/>${k}<g><rect x="${x + 14}" y="${y + 14}" width="${b}" height="${h}"/>${rechteck(x, y, b, h, WEISS, 7)}${strich(`M${x},${y + 66}h${b}M${x + 24},${y + 24}h${b - 110}M${x + 24},${y + 42}h${b - 110}`)}${rechteck(x + b - 58, y + 14, 38, 38)}${kreuz(x + b - 39, y + 33, 22, 6)}
      <text x="${x + 130}" y="${y + 300}" font-family="'Zilla Slab',serif" font-weight="700" font-size="230" text-anchor="middle">?</text>${strich(`M${x + 270},${y + 160}h620M${x + 270},${y + 220}h540M${x + 270},${y + 280}h420`, 16)}
      <rect x="810" y="595" width="300" height="110" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="16 12"/></g>${k}<g>${klick()}</g><g>${zeigerbild}</g>`;
    this.b = [...svg.querySelectorAll(".b")]; this.k = svg.children[4]; this.z = svg.children[5];
    this.kn = [[0, 1, 960, 650], [40, 16, 640, 650, 70], [80, 22, 1290, 650, 330], [116, 22, 1130, 120, 90], [147, 26, 1640, 520, 110], [175, 14, 1420, 520], [206, 10, 1645, 520], [220, 28, 960, 650, 60]];
    this.zg = [[0, 1, 2060, 1140], [12, 26, 950, 655], [54, 22, 650, 655], [98, 16, 1290, 655], [134, 16, 1120, 120], [172, 12, 1000, 330], [184, 12, 700, 500], [196, 12, 1150, 420], [208, 24, 2060, 1140]];
    this.klicks = [44, 78, 115, 153];
  },
  zeige(f) {
    const [x, y, lebt] = lauf(this.kn, f), beine = weg(f, 34, 5) - weg(f, 250, 6), hinten = f >= 172 && f < 217;
    // auf dem Fensterrand sitzt der Knopf und baumelt, sonst rennt er; vor jedem Sprung duckt er sich
    const sitzt = f >= 138 && f < 147, a = f * (lebt ? 0.95 : 0.35), L = 62 * beine, duck = [80, 116, 147].some(q => f >= q - 5 && f < q) ? 0.86 : 1;
    const bein = (dx, p) => {
      const kx = dx + (lebt || sitzt ? 26 * Math.sin(p) : 0), ky = 55 + L * (lebt ? 0.75 + 0.25 * Math.cos(p) : 1);
      return `M${dx},50L${r1(mische(dx, kx, 0.5) + (lebt ? 12 : 0))},${r1(mische(55, ky, 0.5))}L${r1(kx)},${r1(ky)}h26`;
    };
    this.b.forEach((g, i) => {
      zeig(g, (i === 0) === hinten);
      setze(g.firstChild, L > 2 ? strich(bein(-70, a) + bein(60, a + Math.PI), 12, ' stroke-linejoin="round"') : "");
      schiebe(g, x, y - L * 0.75 + (sitzt ? 40 : 0) + 55 * (1 - duck), ` rotate(${r1(lebt ? 5 * Math.sin(a) : 0)}) scale(${(2 - duck).toFixed(2)} ${duck})`);
    });
    const [zx, zy] = lauf(this.zg, f), kl = this.klicks.find(k => f >= k && f < k + 9);
    // am Ende lässt der Zeiger die Spitze hängen
    const matt = 38 * weg(f, 204, 10), druck = kl !== undefined && f < kl + 4 ? 0.88 : 1;
    schiebe(this.z, zx, zy, ` rotate(${r1(matt)}) scale(${1.15 * druck})`);
    zeig(this.k, kl !== undefined);
    if (kl !== undefined) schiebe(this.k, zx, zy, ` scale(${r1(0.8 + 0.07 * (f - kl))})`);
  }
};

/* ---- 23 Alle Bildschirme schauen ---------------------------------------- */
const augen = {
  n: 246,
  baue(svg) {
    const s = this.s = MASS["p2-augen"].s, M = MASS["p2-augen"].fuss;
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(-20 70)">${szene("p2-augen", "p2a")}</g>`; svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    const w = this.w = weltIn(svg);
    // Bildflächen im Maß 1, Ursprung an der hinteren Bodenecke: unten links, unten rechts, oben links, Breite in Bodeneinheiten
    const F = { bildschirm: [[-15.6, 6.2], [8.4, -5.8], [-15.6, -15.8], 1], laptop: [[-18.6, 2], [-4.7, -5], [-19.9, -6.2], 0.58], leinwand: [[-40.3, 0], [2.4, -21.4], [-40.3, -38], 1.78] };
    this.a = ["bildschirm1", "leinwand", "laptop1", "bildschirm2"].map((id, i) => {
      const [ul, ur, ol, b] = F[id.replace(/\d/, "")], [r, l, z] = M[id], [x, y] = ipw(r, l, z, s), h = Math.hypot(ol[0] - ul[0], ol[1] - ul[1]) / 29.4 / b;
      // Einheitsfläche: 1 breit, h hoch, y nach unten
      const m = [(ur[0] - ul[0]) * s, (ur[1] - ul[1]) * s, (ul[0] - ol[0]) * s / h, (ul[1] - ol[1]) * s / h, x + ol[0] * s, y + ol[1] * s];
      const g = neu(w, `<g transform="matrix(${m.map(q => q.toFixed(2)).join(" ")})"><clipPath id="p2a-l${i}"><path/></clipPath><rect x=".03" y=".03" width=".94" height="${(h - 0.06).toFixed(3)}" fill="${WEISS}"/><g clip-path="url(#p2a-l${i})"><g><circle r=".2" fill="${WEISS}" stroke="${INK}" stroke-width=".035"/><circle r=".115"/><circle cx=".05" cy="-.05" r=".035" fill="${WEISS}"/></g></g><path fill="none" stroke="${INK}" stroke-width=".04"/></g>`, ding(svg, id).nextSibling);
      const q = g.firstChild;
      return { g, h, lid: q.children[0].firstChild, iris: q.children[2].firstChild, rand: q.children[3], x: x + (ul[0] + ur[0]) / 2 * s };
    });
    this.fig = neu(w, "");
    this.von = ipw(2.9, 8.0, 0, s); this.nach = ipw(6.3, 4.6, 0, s);
  },
  zeige(f) {
    const u = anteil(f, 12, 70) - anteil(f, 158, 70), x = mische(this.von[0], this.nach[0], u), y = this.von[1], K = "p2-augen", weit = x - this.von[0];
    const [n, i, spiegel] = f < 12 ? ["steht"] : f < 82 ? ["geht", gang(weit, 1.8)] : f < 90 ? ["vorn", 1] : f < 96 ? ["dreh", 0] : f < 116 ? ["dreh", 1] : f < 124 ? ["dreh", 2] : f < 128 ? ["links", 0]
      : f < 146 ? ["zweifel", (f - 130) / 2] : f < 152 ? ["vorn", 0] : f < 158 ? ["links", 1] : f < 228 ? ["geht", gang(-weit, 1.8), 1] : f < 234 ? ["links", 0] : f < 239 ? ["vorn", 0] : ["vorn", 1];
    setze(this.fig, figur(K, n, i || 0));
    schiebe(this.fig, x, y, spiegel ? " scale(-1 1)" : "");
    this.a.forEach((a, j) => {
      // öffnen, sobald die Figur losgeht; zu, bevor sie sich umdreht; wieder auf hinter ihrem Rücken
      const spaet = [3, 1, 0, 2][j] * 4, auf = weg(f, 20 + spaet, 12) - weg(f, 86, 5) + weg(f, 134 + spaet, 14) - weg(f, 228, 6);
      const lid = [54, 190].reduce((v, b) => { const t = f - b - j * 3; return t >= 0 && t < 7 ? v * Math.abs(t - 3) / 4 : v; }, auf);
      zeig(a.g, auf > 0.01);
      const o = 0.62 * a.h * lid, my = a.h / 2, d = `M.08,${my.toFixed(3)}Q.5,${(my - o).toFixed(3)} .92,${my.toFixed(3)}Q.5,${(my + o).toFixed(3)} .08,${my.toFixed(3)}Z`;
      a.lid.setAttribute("d", d); a.rand.setAttribute("d", d);
      const p = Math.max(-1, Math.min(1, (x - a.x - 60) / 330));
      a.iris.setAttribute("transform", `translate(${(0.5 + 0.2 * p).toFixed(3)} ${(my + 0.05).toFixed(3)})`);
    });
  }
};

/* ---- 25 Passwort-Türsteher ---------------------------------------------- */
const tuersteher = {
  n: 246,
  baue(svg) {
    const s = this.s = MASS["p2-tuer"].s;
    svg.innerHTML = `<defs>${RASTER("p2t-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(80 125)">${szene("p2-tuer", "p2t")}</g>`;
    svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    const w = weltIn(svg);
    this.schloss = neu(w, ""); this.fig = neu(w, ""); this.blase = neu(w, "");
    this.fo = ipw(5.5, 2.7, 0, s);
  },
  /* Das Schloss: Quader, um phi um seine Achse gedreht; brauen 0 ruhig bis 1 streng */
  zeichneSchloss(phi, brauen, hub, zu) {
    const s = this.s, c = Math.cos(phi), n = Math.sin(phi), B = 1.02, D = 0.5, Z0 = 14 + hub, Z1 = 84 + hub, RC = 2.75, LC = 2.95;
    const p = (u, v, d) => ipw(RC + d * c + u * n, LC - u * c + d * n, v, s), P = (...q) => ecken(q.map(x => p(...x))), k = ` stroke="${INK}" stroke-width="6" stroke-linejoin="round"`;
    const fuss = u => { const a = ipw(RC + 0.1, LC - u, Z0 + 4, s), b = ipw(RC + 0.1, LC - u, 4, s), e = ipw(RC + 0.42, LC - u, 2, s); return glied([a, b, e], 34); };
    // Bügel hinter dem Körper
    const bg = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; bg.push(p(-0.62 * Math.cos(a), Z1 + 8 + 20 * Math.sin(a), 0)); }
    const buegel = [p(-0.62, Z1 - 8, 0), ...bg, p(0.62, Z1 - 8, 0)];
    let g = fuss(-0.5) + fuss(0.5) + `<polygon points="${P([-B, Z1, -D], [B, Z1, -D], [B, Z1, D], [-B, Z1, D])}" fill="${WEISS}"${k}/>` + zug(buegel, 46, INK).replace("round", "butt") + zug(buegel, 34, WEISS).replace("round", "butt");
    g += `<polygon points="${P([-B, Z0, -D], [-B, Z0, D], [-B, Z1, D], [-B, Z1, -D])}" fill="url(#p2t-r)"${k}/><polygon points="${P([-B, Z0, D], [B, Z0, D], [B, Z1, D], [-B, Z1, D])}" fill="${WEISS}"${k}/>`;
    // Gesicht auf der Vorderseite: Augen, Brauen, das Schlüsselloch als Mund
    const auge = u => { const [x, y] = p(u, Z1 - 20, D); return zu ? strich(`M${r1(x - 14)},${r1(y + 6)}L${r1(x + 14)},${r1(y - 6)}`, 7) : `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="11" ry="14"/>`; };
    const braue = q => strich(`M${ecken([p(q * 0.62, Z1 - 11 + 3 * brauen, D)])}L${ecken([p(q * 0.17, Z1 - 11 - 6 * brauen, D)])}`, 9);
    const [mx, my] = p(0, Z1 - 33, D);
    g += auge(-0.38) + auge(0.38) + braue(-1) + braue(1) + `<circle cx="${r1(mx)}" cy="${r1(my)}" r="13"/><path d="M${r1(mx - 6)},${r1(my + 6)}h12l6,30h-24Z"/>`;
    // verschränkte Arme, etwas vor dem Körper
    const v = Z0 + 18, arm = (q, h) => [p(q * (B + 0.02), v + 24, D - 0.1), p(q * (B + 0.12), v + 2, D + 0.14), p(q * -0.42, v + h, D + 0.3)];
    return g + glied(arm(1, 9), 34) + glied(arm(-1, 13), 34) + glied([p(0.42, v + 13, D + 0.3), p(0.52, v + 14, D + 0.3)], 40);
  },
  zeige(f) {
    // drei Versuche: [Beginn, Zeichen, Haltung, Kopfschütteln ab, Schwünge, Weite]
    const V = [[10, 4, "redet", 40, 2, 0.36], [76, 6, "redet", 112, 2, 0.42], [144, 9, "fleht", 186, 3, 0.44]];
    let v = V[0]; for (const q of V) if (f >= q[0]) v = q;
    const [ab, zahl, art, nein, schwung, weite] = v, n = 13 * schwung, t = f - nein, i = V.indexOf(v);
    const phi = 0.28 + (t >= 0 && t < n ? weite * Math.sin(PI2 * schwung * t / n) : 0), streng = Math.min(0.35 * i + 0.65 * (weg(f, nein - 6, 6) - weg(f, nein + n + 8, 10)), 1) * (f < 226 ? 1 : 1 - weg(f, 226, 12));
    setze(this.schloss, this.zeichneSchloss(phi, streng, 0, t >= 0 && t < n));
    const enttaeuscht = nein + n + (i === 2 ? -11 : 12), K = "p2-tuersteher";
    const raus = f - enttaeuscht;
    if (i === 2 && f > 212) setze(this.fig, f < 240 ? figur(K, "zuckt", f < 230 ? (f - 212) / 2 : (240 - f) / 2) : figur(K, "steht"));
    else setze(this.fig, f < ab ? figur(K, "steht") : raus < 0 ? figur(K, art, (f - ab) / 2) : raus < 10 ? figur(K, art, 4 - raus / 2) : figur(K, "steht"));
    schiebe(this.fig, ...this.fo, " scale(-1 1)");
    // Blase mit Punkten, danach ein Kreuz
    const da = f >= ab + 4 && raus < 0, punkte = Math.min(Math.floor((f - ab - 6) / 3) + 1, zahl), a = 62 + 13 * zahl, nicht = f >= nein + 6;
    zeig(this.blase, da);
    if (!da) return;
    const wuchs = weg(f, ab + 4, 6);
    schiebe(this.blase, this.fo[0] - 6 + 0.55 * (a - 114), this.fo[1] - 285, ` scale(${Math.max(wuchs, 0.02).toFixed(3)})`);
    let g = blase(40, -120, a, 62);
    if (nicht) g += kreuz(40, -120, 46, 13);
    else for (let j = 0; j < punkte; j++) g += `<rect x="${r1(40 + (j - (zahl - 1) / 2) * 25 - 8)}" y="-128" width="16" height="16"/>`;
    setze(this.blase, g);
  }
};

/* ---- 27 Videokonferenz lebt --------------------------------------------- */
const konferenz = {
  n: 204,
  baue(svg) {
    const T = this.T = { b: 440, h: 500, y: 250, x: [270, 740, 1210] };
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><rect x="244" y="154" width="1460" height="640"/>${rechteck(230, 140, 1460, 640, WEISS, 8)}${strich("M230,212H1690M254,166H1590M254,184H1590", 5)}${rechteck(1628, 156, 40, 40)}${kreuz(1648, 176, 22, 6)}
      <defs>${T.x.map((x, i) => `<clipPath id="p2k-${i}"><rect x="${x}" y="${T.y}" width="${T.b}" height="${T.h}"/><rect x="${x - 70}" y="${T.y + 150}" width="${T.b + 140}" height="190"/></clipPath>`).join("")}</defs>
      ${T.x.map(x => rechteck(x, T.y, T.b, T.h, PAPIER, 7)).join("")}${T.x.map((x, i) => `<g clip-path="url(#p2k-${i})"><g></g></g>`).join("")}<g></g>`;
    const g = [...svg.querySelectorAll("svg > g")];
    this.p = g.slice(0, 3).map(q => q.firstChild); this.akte = g[3];
    this.fy = T.y + T.h + 92;
    this.p.forEach((q, i) => schiebe(q, T.x[i] + T.b / 2, this.fy));
    // Hände der ausgestreckten Arme, gemessen
    this.p[1].innerHTML = figur("p2-konferenz-b", "rechts", 4); const b = this.p[1].getBBox(); this.reicht = b.x + b.width; this.p[1].innerHTML = "";
  },
  zeige(f) {
    const T = this.T, TAKT = 60, n = this.n, m = i => T.x[i] + T.b / 2, hy = this.fy - 268, r = this.reicht - 12;
    let ort = null;
    [0, 1, 2].forEach(i => {
      const t = ((f - 16 - TAKT * i + n + 14) % n) - 14, K = "p2-konferenz-" + "abc"[i];   // t = 0: die Akte ist in der linken Hand
      let s;
      if (t < 0) s = figur(K, "links", (t + 14) / 2.4);
      else if (t < 10) s = figur(K, "links", 4 - t / 2);
      else if (t < 34) s = figur(K, "haelt", (t - 10) / 2);
      else if (t < 48) s = figur(K, "rechts", (t - 34) / 2.4);
      else if (t < 60) s = figur(K, "rechts", 4);
      else if (t < 70) s = figur(K, "rechts", 4 - (t - 60) / 2);
      else if (t < 96) s = figur(K, "schaut", i === 2 ? 1 : 0);
      else s = figur(K, t < n - 40 && t >= 96 ? "ruht" : "schaut", i === 0 ? 0 : 1);
      setze(this.p[i], s);
      const links = [m(i) - r, hy], bauch = [m(i), this.fy - 190], rechts = [m(i) + r, hy];
      if (t >= 0 && t < 48) { const u = weg(t, 0, 14), v = weg(t, 33, 14); ort = [mische(mische(links[0], bauch[0], u), rechts[0], v), mische(mische(links[1], bauch[1], u), rechts[1], v), (1 - u) * -6 + v * 6]; }
      else if (t >= 48 && t < 60 && i < 2) { const u = weg(t, 48, 12); ort = [mische(rechts[0], m(i + 1) - r, u), hy - 10 * Math.sin(Math.PI * u), 6 - 12 * u]; }
      else if (i === 2 && t >= 48 && t < 84) {
        // aus dem letzten Fenster hinaus und auf der anderen Seite wieder herein
        const u = (t - 48) / 36, a = u < 0.5 ? rechts[0] + (W + 160 - rechts[0]) * Math.pow(u * 2, 1.5) : mische(-160, m(0) - r, 1 - Math.pow(2 - u * 2, 1.5));
        ort = [a, hy - 70 * Math.sin(Math.PI * (u * 2 % 1)), 6 + 12 * Math.sin(PI2 * u)];
      }
    });
    zeig(this.akte, !!ort);
    if (!ort) return;
    setze(this.akte, `<path d="M-80,-92h62l16,-22h82v206h-160Z" stroke="${INK}" stroke-width="6" transform="translate(9 9)"/><path d="M-80,-92h62l16,-22h82v206h-160Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>${strich("M-80,-70H80", 5)}${strich("M-50,-36H50M-50,-12H30", 6)}${rechteck(-28, 14, 56, 56, GRUEN, 5)}${haken(0, 43, 38, 9)}`);
    schiebe(this.akte, ort[0], ort[1], ` rotate(${r1(ort[2])}) scale(.86)`);
  }
};

/* ---- 35 Tippen ohne Hand ------------------------------------------------ */
const geistertasten = {
  n: 216,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p2g-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g></g>`;
    [this.fig, this.tasten] = svg.querySelectorAll("svg > g");
    const E = this.E = 70;
    this.ip = (r, l, z) => [660 + E * (r - l), 280 + E / 2 * (r + l) - z];
    this.t = [];
    ["1234567890", "QWERTZUIOP", "ASDFGHJKLÖ", "YXCVBNM,.-"].forEach((z, l) => [...z].forEach((c, r) => this.t.push({ c, r, l, b: 1 })));
    this.t.push({ c: "⌫", r: 10, l: 0, b: 1.6 }, { c: "", r: 10, l: 1, b: 1.6, ein: 1 }, { c: "", r: 10, l: 2, b: 1.6 }, { c: "", r: 10, l: 3, b: 1.6 }, { c: "", r: 0, l: 4, b: 2 }, { c: "", r: 2, l: 4, b: 6.6 }, { c: "", r: 8.6, l: 4, b: 3 });
    this.t.sort((a, b) => a.r + a.l - b.r - b.l || a.l - b.l);
    this.an = [[16, "H"], [32, "A"], [46, "L"], [60, "L"], [74, "O"]];
  },
  quader(r, l, z, b, t, h, oben, links) {
    const P = (...q) => ecken(q.map(x => this.ip(...x))), k = ` stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
    return `<polygon points="${P([r, l + t, z], [r + b, l + t, z], [r + b, l + t, z + h], [r, l + t, z + h])}" fill="${links}"${k}/><polygon points="${P([r + b, l, z], [r + b, l + t, z], [r + b, l + t, z + h], [r + b, l, z + h])}" fill="${WEISS}"${k}/><polygon points="${P([r, l, z + h], [r + b, l, z + h], [r + b, l + t, z + h], [r, l + t, z + h])}" fill="${oben}"${k}/>`;
  },
  zeige(f) {
    const E = this.E, druck = ab => { const i = f - ab; return i < 0 || i > 12 ? 0 : i < 4 ? haus(i / 4) : i < 7 ? 1 : 1 - (i - 7) / 5; };
    const gruen = f >= 172 && f < 200;
    let s = this.quader(-0.35, -0.35, -46, 12.3, 5.7, 40, WEISS, "url(#p2g-r)");
    for (const k of this.t) {
      // erst Buchstabe für Buchstabe, dann rollen drei Wellen über alle Tasten, zuletzt die Eingabetaste
      let d = Math.max(0, ...this.an.filter(q => q[1] === k.c).map(q => druck(q[0]))); const tippt = d > 0.3;
      if (!k.ein) for (const w of [106, 124, 138]) d = Math.max(d, druck(w + (k.r + k.l) * 1.5));
      else d = Math.max(d, f < 180 ? haus((f - 168) / 4) : 1 - weg(f, 196, 6));
      const h = 34 - 25 * d;
      s += this.quader(k.r + 0.07, k.l + 0.07, -6, k.b - 0.14, 0.86, h, k.ein && gruen ? GRUEN : tippt ? "url(#p2g-r)" : WEISS, "url(#p2g-r)");
      const [x, y] = this.ip(k.r + (k.ein ? 0.8 : 0.5), k.l + 0.5, h - 6);
      if (k.ein) s += `<path transform="matrix(${E} ${E / 2} ${-E} ${E / 2} ${r1(x)} ${r1(y)})" d="M.4,-.25V.08H-.4M-.2,-.12L-.4,.08L-.2,.28" fill="none" stroke="${INK}" stroke-width="0.09"/>`;
      else if (k.c) s += `<text transform="matrix(1 .5 -1 .5 ${r1(x)} ${r1(y)})" text-anchor="middle" dominant-baseline="central" font-family="'Space Mono',monospace" font-weight="700" font-size="${E * 0.56}">${k.c}</text>`;
    }
    this.tasten.innerHTML = s;
    const K = "p2-geistertasten", hopp = f >= 40 && f < 50 ? -34 * Math.sin(Math.PI * (f - 40) / 10) : 0, p = this.ip(8.6, -1.5, -46);
    setze(this.fig, f < 20 || f >= 212 ? figur(K, "steht") : f < 40 ? figur(K, "schaut") : f < 106 ? figur(K, "staunt", (f - 40) / 2) : f < 200 ? figur(K, "kopf", (f - 106) / 2) : figur(K, "kopf", 4 - (f - 200) / 2.4));
    schiebe(this.fig, p[0], p[1] + hopp);
  }
};

/* ---- 45 Riesiges Suchfeld ------------------------------------------------ */
const suchfeld = {
  n: 246,
  baue(svg) {
    const s = this.s = MASS["p2-treffer"].s;
    svg.innerHTML = `<defs>${RASTER("p2s-r")}<clipPath id="p2s-u"><rect y="150" width="1920" height="930"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(0 112)">${szene("p2-treffer", "p2s")}</g><g clip-path="url(#p2s-u)"><g></g></g><g><rect x="414" y="50" width="1120" height="150"/>${rechteck(400, 36, 1120, 150, WEISS, 10)}<g></g><g>${rechteck(1370, 36, 150, 150, WEISS, 10)}<circle cx="1436" cy="102" r="30" fill="none" stroke="${INK}" stroke-width="12"/>${strich("M1458,124L1490,156", 16)}</g></g>`;
    svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    const g = [...svg.querySelectorAll("svg > g")]; this.w = g[1].firstChild; this.feld = g[g.length - 1].querySelectorAll("g")[0]; this.lupe = g[g.length - 1].querySelectorAll("g")[1];
    const boden = g[0].querySelector("g[transform]").transform.baseVal.getItem(0).matrix;
    boden.f += 112; schiebe(this.w, boden.e, boden.f); this.null0 = [boden.e, boden.f]; this.oben = 190 - boden.f; this.mitte = 960 - boden.e;
    // was statt des Formulars kommt: [Ding, r, l], größter Unsinn zuletzt
    const D = [["pflanze", 5.9, 1.4], ["telefon", 2.2, 4.6], ["tasse", 5.6, 4.2], ["waage", 1.0, 2.9], ["uhr", 6.9, 3.0], ["fahrrad", 2.6, 0.7], ["koffer", 3.5, 5.6], ["buch", 6.6, 4.9], ["akten", 0.9, 0.9], ["karton", 1.0, 5.2], ["kalender", 7.6, 1.2], ["traktor", 4.9, 5.2], ["waschmaschine", 7.4, 5.3]];
    const el = D.map(([k, r, l], i) => ({ i, tiefe: r + l + 0.6, html: `<g transform="scale(${s * 1.12 / 4})">${TEILE[k].replaceAll("server-raster", "p2s-r")}</g>`, r, l, schwer: i >= 11 }));
    this.d = [];
    [...el, { fig: 1, tiefe: 4.1 + 3.4 }].sort((a, b) => a.tiefe - b.tiefe).forEach(e => { const n = neu(this.w, e.html || ""); if (e.fig) this.fig = n; else this.d.push(Object.assign(e, { g: n })); });
    this.blase = neu(this.w, blase(110, -70, 82, 66) + formular(110, -70, 0.95));
    this.richtig = neu(this.w, formular(0, 0, 1.5, true));
    this.fo = ipw(4.1, 3.4, 0, s);
  },
  zeige(f) {
    const K = "p2-suchfeld", s = this.s;
    let beben = 0;
    for (const e of this.d) {
      const ab = 60 + 100 * Math.pow(e.i / 12, 0.8), T = 13, t = f - ab, [x, y] = ipw(e.r, e.l, 0, s), fort = f - 214 - (12 - e.i) * 0.9;
      zeig(e.g, t >= 0 && fort < 14);
      if (t < 0 || fort >= 14) continue;
      const u = Math.min(t / T, 1), start = mische(this.mitte, x, 0.75), nach = t - T, h = e.schwer ? 26 : 40;
      let dy = 0;
      if (nach > 0 && nach < 10) dy = -h * Math.sin(Math.PI * nach / 10); else if (nach >= 10 && nach < 16) dy = -h * 0.25 * Math.sin(Math.PI * (nach - 10) / 6);
      if (nach > 0 && nach < 14 && e.schwer) beben += 16 * Math.exp(-nach / 4) * Math.cos(nach * 1.8);
      const w = fort > 0 ? Math.pow(fort / 14, 2) : 0, yy = mische(this.oben - 60, y, u * u) + dy;
      schiebe(e.g, mische(mische(start, x, u), start, w), mische(yy, this.oben - 60, w), ` rotate(${r1((1 - u) * (zufall(e.i) - 0.5) * 120)})`);
    }
    const alles = f < 222 ? beben : 0; schiebe(this.w, ...this.null0.map((q, i) => q + (i ? alles : 0)));
    setze(this.fig, f < 8 ? figur(K, "steht") : f < 40 ? figur(K, "ruft", (f - 8) / 2) : f < 50 ? figur(K, "ruft", 4 - (f - 40) / 2) : f < 66 ? figur(K, "steht") : f < 178 ? figur(K, "duckt", (f - 66) / 2) : f < 232 ? figur(K, "zuckt", (f - 178) / 2) : f < 242 ? figur(K, "zuckt", 5 - (f - 232) / 2) : figur(K, "steht"));
    schiebe(this.fig, ...this.fo);
    const b = weg(f, 12, 8) - weg(f, 36, 6); zeig(this.blase, b > 0.02);
    schiebe(this.blase, this.fo[0] + 42, this.fo[1] - 215, ` scale(${Math.max(b, 0.02).toFixed(3)})`);
    // im Feld steht, was gemeint war
    setze(this.feld, f >= 42 && f < 238 ? formular(500, 111, 1.15) + strich("M560,72V150", 7) : f % 30 < 15 ? strich("M460,72V150", 7) : "");
    const dr = f >= 52 && f < 58 ? 0.92 : 1; this.lupe.setAttribute("transform", `translate(1445 111) scale(${dr}) translate(-1445 -111)`);
    // das richtige Blatt kommt zuletzt und segelt am Rand vorbei
    const u = anteil(f, 172, 46); zeig(this.richtig, u > 0 && u < 1);
    schiebe(this.richtig, this.mitte + 330 + 380 * u + 70 * Math.sin(u * 13), mische(this.oben - 60, this.oben + 1100, u * 0.35 + u * u * 0.65), ` rotate(${r1(22 * Math.cos(u * 13))})`);
  }
};

/* ---- 47 Einwilligungswand ------------------------------------------------ */
const einwilligung = {
  n: 300,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p2e-r")}<clipPath id="p2e-w"><rect/></clipPath><clipPath id="p2e-t"><rect/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${NATUR.platte(-200, 1850, 916, { tiefe: 128, dicke: 20, strich: 6 })}<g></g><g clip-path="url(#p2e-w)"></g><g></g><g clip-path="url(#p2e-t)"><g></g></g><g></g><g></g>`;
    const g = [...svg.querySelectorAll("svg > g")]; [this.hinten, this.steine, this.rahmen, , this.tuer, this.fig] = g; this.innen = g[3].firstChild;
    [this.cw, this.ct] = svg.querySelectorAll("clipPath rect");
    // Mauer aus Textzeilen: jeder Stein ist ein Stück Hinweis
    let d = "", l = "";
    for (let j = 0; j < 12; j++) {
      const y = 850 - 74 * (j + 1); d += `M0,${y}H1920`;
      for (let i = -1; i < 14; i++) { const x = 30 + i * 150 + (j % 2) * 75; d += `M${x},${y}v74`; l += `M${x + 24},${y + 30}h${r1(60 + 42 * zufall(i + 20 * j))}M${x + 24},${y + 48}h${r1(30 + 60 * zufall(i + 20 * j + 7))}`; }
    }
    this.steine.innerHTML = `<rect width="${W}" height="${H}" fill="${WEISS}"/>${strich(d, 4)}${strich(l, 6)}`;
  },
  zeige(f) {
    // Wuchs in sieben Schüben, am Ende fällt die Mauer in einem Zug zusammen
    let u = 0; for (let i = 0; i < 7; i++) u += weg(f, 22 + 11 * i, 9) / 7;
    u -= weg(f, 262, 16);
    const x0 = mische(760, 60, u), x1 = mische(1400, 1860, u), y0 = mische(520, 36, u), b = x1 - x0, k = 60;
    for (const [n, v] of Object.entries({ x: x0, y: y0, width: b, height: 850 - y0 })) this.cw.setAttribute(n, r1(v));
    setze(this.hinten, `<rect x="${r1(x0 + 14)}" y="${r1(y0 + 14)}" width="${r1(b)}" height="${r1(836 - y0)}"/>`);
    // Knopf „ja“ wird zur Tür, Knopf „nein“ zur Luke unter dem Dach
    const T = { x: mische(1130, 1130, u), y: mische(730, 530, u), b: mische(200, 190, u), h: mische(84, 320, u) };
    const N = { x: mische(850, 110, u), y: mische(730, y0 + k + 26, u), b: mische(200, 62, u), h: mische(84, 46, u) };
    setze(this.rahmen, rechteck(x0, y0, b, k, WEISS, 7) + strich(`M${r1(x0 + 24)},${r1(y0 + 22)}H${r1(x1 - 90)}M${r1(x0 + 24)},${r1(y0 + 40)}H${r1(x1 - 90)}`) + strich(`M${r1(x0)},${r1(y0)}H${r1(x1)}V850H${r1(x0)}Z`, 8) +
      rechteck(N.x, N.y, N.b, N.h, WEISS, 6) + kreuz(N.x + N.b / 2, N.y + N.h / 2, mische(38, 20, u), mische(11, 6, u)) + `<rect x="${r1(T.x)}" y="${r1(T.y)}" width="${r1(T.b)}" height="${r1(T.h)}" fill="url(#p2e-r)" stroke="${INK}" stroke-width="7"/>`);
    // Tür: das Blatt dreht sich um die linke Kante zum Betrachter
    const auf = weg(f, 206, 12) - weg(f, 246, 10), w = auf * 1.35, c = Math.cos(w), v = 46 * Math.sin(w), tx = T.x, ty = T.y, tb = T.b * c, mitte = [tx + tb / 2, ty + T.h / 2 + v * 0.1];
    setze(this.tuer, `<polygon points="${ecken([[tx, ty], [tx + tb, ty - v * 0.5], [tx + tb, ty + T.h + v], [tx, ty + T.h]])}" fill="${GRUEN}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><g transform="translate(${r1(mitte[0])} ${r1(mitte[1])}) scale(${c.toFixed(3)} 1)">${haken(0, 0, mische(56, 104, u), mische(13, 18, u))}</g>`);
    // Figur: schaut, sucht, zuckt mit den Schultern, geht zur Tür und hindurch
    const K = "p2-wand", Z = 1.6, A = 560, B = 1226, weit = (B - A) * anteil(f, 150, 56), rein = anteil(f, 216, 30), her = anteil(f, 262, 34);
    let n = "steht", i = 0, x = A + weit, y = 925;
    if (f >= 92 && f < 104) { n = "schaut"; i = 1; } else if (f >= 104 && f < 118) { n = "schaut"; i = 0; }
    else if (f >= 124 && f < 142) { n = "zuckt"; i = (f - 124) / 2; } else if (f >= 142 && f < 150) { n = "zuckt"; i = 4 - (f - 142) / 2; }
    else if (f >= 150 && f < 206) { n = "quer"; i = gang(weit, Z); }
    else if (f >= 216 && f < 262) { n = "geht"; i = (f - 216) / 2 % 12; y = 925 - 95 * rein; }
    else if (f >= 262) { n = f < 296 ? "quer" : "steht"; x = mische(-110, A, her); i = gang(x, Z); }
    const drin = f >= 230 && f < 262, g = drin ? this.innen : this.fig, sv = figur(K, n, i);
    setze(this.innen, drin ? sv : ""); setze(this.fig, drin ? "" : sv); schiebe(g, x, y, drin ? ` scale(${(1 - 0.1 * anteil(f, 230, 16)).toFixed(3)})` : "");
    if (!drin) schiebe(this.innen, 0, 0);
    if (drin) schiebe(this.fig, 0, 0);
    for (const [q, v2] of Object.entries({ x: T.x + 3, y: T.y + 3, width: T.b - 6, height: T.h - 3 })) this.ct.setAttribute(q, r1(v2));
  }
};

/* ---- 60 Update zur Unzeit ------------------------------------------------ */
const update = {
  n: 210,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p2u-r")}</defs>${szene("p2-strasse", "p2u")}`;
    [this.a, this.b] = ["a", "b"].map(k => ding(svg, k).firstChild);
    const w = weltIn(svg), o = g => { const m = g.transform.baseVal.getItem(0).matrix; return [m.e, m.f]; };
    this.oa = o(this.a);
    this.blase = neu(w, ""); this.rad = neu(w, `<rect x="-76" y="-76" width="176" height="176"/>${rechteck(-88, -88, 176, 176, WEISS, 7)}<g></g>`);
    schiebe(this.blase, this.oa[0] + 62, this.oa[1] - 300); schiebe(this.rad, this.oa[0] - 40, this.oa[1] - 460);
  },
  zeige(f) {
    const AB = 48, BIS = 164, K = "p2-update", starr = f >= AB && f < BIS;
    // im Gespräch wiegen die Hände hin und her; mitten im Satz bleibt alles stehen
    const t = f < AB ? f : f - BIS + AB, p = 6 * (0.5 - 0.5 * Math.cos(PI2 * t / 24));
    setze(this.a, starr ? figur(K, "starr").replaceAll('fill="#FFFFFF"', 'fill="url(#p2u-r)"') : figur(K, "redet", Math.round(p)));
    // die andere Person wartet, winkt und gibt auf
    const F = (n, ab, l) => f < ab + 2 * l ? [n, (f - ab) / 2] : [n, l - 1];
    const [n, i] = f < 74 ? ["hoert", 0] : f < 96 ? F("wartet", 74, 5) : f < 104 ? ["wartet", 4 - (f - 96) / 2] : f < 114 ? ["winkt", (f - 104) / 2] : f < 134 ? ["winkt", 4 + 3 * (0.5 - 0.5 * Math.cos(PI2 * (f - 114) / 10))] : f < 140 ? ["winkt", 4 - (f - 134) / 1.5] : f < 160 ? F("zuckt", 140, 5) : f < 170 ? ["zuckt", 4 - (f - 160) / 2] : ["hoert", 0];
    setze(this.b, figur(K, n, i));
    // Satz in der Blase: drei Zeilen, die dritte bricht ab
    const z = f < AB ? f : starr ? AB : f - BIS + AB, zeile = (q, ab, l) => { const u = anteil(z, ab, 14); return u > 0 ? `M${84},${-150 + 34 * q}h${r1(l * u)}` : ""; };
    const an = f < 200 ? Math.min(1, 0.2 + weg(f, 0, 8)) : 1 - weg(f, 200, 8), d = zeile(0, 4, 150) + zeile(1, 20, 130) + zeile(2, 38, 110);
    zeig(this.blase, an > 0.05);
    setze(this.blase, `<g transform="scale(${an.toFixed(3)})">${blase(150, -116, 124, 84)}${d ? strich(d, 10) : ""}</g>`);
    // Warterad: acht Klötze, einer nach dem anderen gefüllt
    zeig(this.rad, f >= AB + 8 && f < BIS - 4);
    const k = Math.floor((f - AB) / 5) % 8;
    this.rad.lastChild.innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map(j => { const v = (j - k + 8) % 8; return `<rect x="-11" y="-66" width="22" height="30" fill="${v === 0 ? GRUEN : v >= 5 ? INK : WEISS}" stroke="${INK}" stroke-width="5" transform="rotate(${j * 45})"/>`; }).join("");
  }
};

Object.assign(EFFEKTE, { p2Rueckgaengig: rueckgaengig, p2Ladebalken: ladebalken, p2Knopf: knopf, p2Augen: augen, p2Tuersteher: tuersteher, p2Konferenz: konferenz, p2Geistertasten: geistertasten, p2Suchfeld: suchfeld, p2Einwilligung: einwilligung, p2Update: update });
}
