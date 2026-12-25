/* ============================================================================
   Paket 31: Detektivgeschichte und Büro. Elf Entwürfe, Prototyp, nicht Teil des CI.
============================================================================ */
"use strict";
{
/* ---- Figurenbilder ------------------------------------------------------
   SPUR["p31-…"][name][i] liegt gepackt vor (quelle.py, klein): hier wieder als SVG. */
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
  if (!fertig.has(s)) fertig.set(s, l[j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`));
  return fertig.get(s);
}
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.p31 !== svg) { g.p31 = svg; g.innerHTML = svg; } }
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

/* Gesicht eines Dings: g ist der Abstand der Augen. Blick bx, by von -1 bis 1, zu 0 bis 1, brau von -1 (Sorge) bis 1 (streng) */
function gesicht(x, y, g, { bx = 0, by = 0, zu = 0, brau = null, mund = "froh", w = 0 } = {}) {
  const X = x + bx * g * 0.22, Y = y + by * g * 0.18, ry = Math.max(0.17 * g * (1 - zu), 1.5), b = w || Math.max(g * 0.085, 4);
  let s = [-1, 1].map(q => zu > 0.85 ? strich(`M${r1(X + q * g / 2 - g * 0.13)},${r1(Y)}h${r1(g * 0.26)}`, b) : `<ellipse cx="${r1(X + q * g / 2)}" cy="${r1(Y)}" rx="${r1(g * 0.12)}" ry="${r1(ry)}"/>`).join("");
  if (brau !== null) s += [-1, 1].map(q => strich(`M${r1(X + q * g * 0.72)},${r1(Y - g * (0.36 + 0.1 * brau))}L${r1(X + q * g * 0.3)},${r1(Y - g * (0.36 - 0.1 * brau))}`, b)).join("");
  const mx = x + bx * g * 0.3, my = Y + g * 0.46, m = (d, f = "none") => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${r1(b)}" stroke-linejoin="round"/>`, P = (a, c) => `${r1(mx + a * g)},${r1(my + c * g)}`;
  return s + ({ froh: () => m(`M${P(-.26, -.04)}Q${P(0, .24)} ${P(.26, -.04)}`), traurig: () => m(`M${P(-.24, .1)}Q${P(0, -.16)} ${P(.24, .1)}`), gerade: () => m(`M${P(-.18, .02)}H${r1(mx + .18 * g)}`),
    lachen: () => m(`M${P(-.28, -.06)}H${r1(mx + .28 * g)}Q${P(.22, .3)} ${P(0, .3)}Q${P(-.22, .3)} ${P(-.28, -.06)}Z`, WEISS), o: () => `<ellipse cx="${r1(mx)}" cy="${r1(my + .04 * g)}" rx="${r1(.1 * g)}" ry="${r1(.14 * g)}"/>`,
    welle: () => m(`M${P(-.26, .04)}q${r1(.065 * g)},${r1(-.12 * g)} ${r1(.13 * g)},0t${r1(.13 * g)},0t${r1(.13 * g)},0t${r1(.13 * g)},0`) })[mund]();
}
/* Zwei Beine eines Dings: Hüften bei x0 und x1 auf Höhe y, Boden bei y + L, Phase a; r ist die Laufrichtung */
function laufbeine(x0, x1, y, L, a, geht, r = 1, w = 13) {
  const bein = (dx, p) => {
    const kx = dx + geht * 0.42 * L * Math.sin(p), ky = y + L * (1 - geht * 0.3 * Math.max(0, Math.cos(p)));
    return `M${r1(dx)},${r1(y - 4)}L${r1((dx + kx) / 2 + geht * 10 * r)},${r1((y + ky) / 2)}L${r1(kx)},${r1(ky)}h${24 * r}`;
  };
  return strich(bein(x0, a) + bein(x1, a + Math.PI), w, ' stroke-linejoin="round" stroke-linecap="round"');
}
/* Arm eines Dings mit rundem Handende */
const greif = (p, w) => { const [x, y] = p[p.length - 1], c = (r, q) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${q}"/>`; return zug(p, w + 12, INK) + c(w * .78 + 6, INK) + zug(p, w, WEISS) + c(w * .78, WEISS); };
/* Ebene, die nach rechts vorn zeigt: Ursprung oben links bei (r, l, z), Einheit wie z */
const ebene = (r, l, z, s) => { const [x, y] = ipw(r, l, z, s); return `matrix(${(0.894 * s).toFixed(3)} ${(-0.447 * s).toFixed(3)} 0 ${s} ${r1(x)} ${r1(y)})`; };
const frei = svg => svg.querySelectorAll("g[clip-path$='-frei)']").forEach(g => g.removeAttribute("clip-path"));
/* Strahlen um eine Stelle, von w0 bis w1 (rad) */
const strahlen = (x, y, r0, r2, zahl, w0 = 0, w1 = PI2, w = 8) => strich([...Array(zahl)].map((_, i) => { const a = w0 + (w1 - w0) * i / (Math.abs(w1 - w0 - PI2) < 1e-6 ? zahl : zahl - 1); return `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + r2 * Math.cos(a))},${r1(y + r2 * Math.sin(a))}`; }).join(""), w);
/* Maus-, Browser- und Seitenrahmen */
const fenster = (x, y, b, h, k = 56) => `<rect x="${r1(x + 14)}" y="${r1(y + 14)}" width="${r1(b)}" height="${r1(h)}"/>${rechteck(x, y, b, h, WEISS, 7)}${strich(`M${r1(x)},${r1(y + k)}h${r1(b)}M${r1(x + 22)},${r1(y + k * 0.36)}h${r1(b - k - 44)}M${r1(x + 22)},${r1(y + k * 0.64)}h${r1(b - k - 44)}`, 5)}${rechteck(x + b - k * 0.8, y + k * 0.2, k * 0.6, k * 0.6, WEISS, 5)}${kreuz(x + b - k * 0.5, y + k * 0.5, k * 0.3, 5)}`;
const feder = (f, ab, n = 14, h = 1) => f < ab ? 0 : h * Math.exp(-(f - ab) / (n / 2.5)) * Math.sin((f - ab) * PI2 / n * 1.6);
const stufe = (l, f, ab, je = 2) => Math.min(Math.max((f - ab) / je, 0), l - 1);

/* Der Prototyp aus Paket 14: Kasten mit Schirm, teile = wie viele der sechs Stücke schon stehen */
function prototyp(R, L, Z, g, s, raster, teile, hub, schirm, inhalt) {
  const k = (r, l, z, a, b, h, i) => i < teile ? kasten(R + r * g, L + l * g, Z + z * g + (i === teile - 1 ? hub : 0), a * g, b * g, h * g, s, raster, WEISS, WEISS, 5) : "";
  let o = k(0, 0, 0, 1.25, 1.35, 5, 0) + k(0.2, 0.12, 5, 0.85, 1.1, 30, 1) + k(0.35, 0.35, 35, 0.5, 0.55, 8, 2);
  if (teile > 3) { const h = teile === 4 ? hub : 0, a = ipw(R + .6 * g, L + .62 * g, Z + 43 * g + h, s), b = ipw(R + .6 * g, L + .62 * g, Z + 60 * g + h, s); o += strich(`M${ecken([a])}L${ecken([b])}`, 7) + `<circle cx="${r1(b[0])}" cy="${r1(b[1])}" r="${r1(3 * g * s)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; }
  if (teile > 4) o += `<g transform="${ebene(R + 1.05 * g, L + 1.22 * g, Z + 35 * g + (teile === 5 ? hub : 0), s)}"><rect x="${3.2 * g}" y="${3.5 * g}" width="${23 * g}" height="${19 * g}" fill="${schirm}" stroke="${INK}" stroke-width="1.5"/><path d="M${3.4 * g},${26.5 * g}h${9 * g}M${20 * g},${26.5 * g}h${6 * g}" stroke="${INK}" stroke-width="1.6"/>${inhalt ? `<g transform="translate(${14.7 * g} ${13 * g}) scale(${g / 10})">${inhalt}</g>` : ""}</g>`;
  return o;
}

const SCHUH = "M-9,-30C-14,-16 -12,-2 -7,4L8,4C13,-6 13,-20 8,-30C4,-36 -5,-36 -9,-30ZM-7,11L8,11C11,24 9,32 0,33C-9,32 -9,22 -7,11Z";
/* Blatt mit Eselsohr, Mitte unten bei (0, 0) */
const datei = (b, h, inhalt = "", fill = WEISS, e = 40) => { const d = `M${-b / 2},${-h}H${b / 2 - e}L${b / 2},${-h + e}V0H${-b / 2}Z`; return `<path d="${d}" transform="translate(10 10)"/><path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M${b / 2 - e},${-h}V${-h + e}H${b / 2}Z" fill="url(#%r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${inhalt}`; };
const frage = (x, y, g) => `<path d="M${r1(x - .28 * g)},${r1(y - .22 * g)}C${r1(x - .28 * g)},${r1(y - .62 * g)} ${r1(x + .32 * g)},${r1(y - .6 * g)} ${r1(x + .28 * g)},${r1(y - .2 * g)}C${r1(x + .24 * g)},${r1(y + .04 * g)} ${r1(x)},${r1(y)} ${r1(x)},${r1(y + .2 * g)}" fill="none" stroke="${INK}" stroke-width="${r1(.16 * g)}"/><rect x="${r1(x - .09 * g)}" y="${r1(y + .32 * g)}" width="${r1(.18 * g)}" height="${r1(.18 * g)}"/>`;
const FLUR = (y, w = 7) => strich(`M0,${y}H1920`, w);
/* Punktraster über dem ganzen Bild außer in einer Fläche */
const DUNKEL = id => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.7"/><circle cx="6" cy="6" r="1.7"/></pattern>`;

/* ---- 276 Wand der Hinweise ------------------------------------------------ */
const wand = {
  n: 282,
  baue(svg) {
    const i = (d, w = 6, mehr = "") => strich(d, w, ' stroke-linejoin="round"') + mehr;
    const bilder = [
      i("M-34,4L0,-28L34,4M-24,-4V32H24V-4M-6,32V12H8V32"), i("M-32,-22H32V30H-32ZM-32,-6H32M-16,-32v16M16,-32v16", 6, `<rect x="4" y="6" width="14" height="12"/>`),
      `<path d="${SCHUH}" transform="translate(-14 0) rotate(-12)"/><path d="${SCHUH}" transform="translate(18 0) rotate(8)"/>`, i("M-38,0Q0,-38 38,0Q0,38 -38,0Z", 6, `<circle r="12"/>`),
      i("M-14,0H38V14M22,0V12", 7, `<circle cx="-24" r="14" fill="none" stroke="${INK}" stroke-width="7"/>`), i("M-18,-34H18V34H-18ZM-6,24H6"), i("M-34,30V-30M-34,30H36M-18,18V0M0,18V-14M18,18V-26", 7), i("M-36,-24H36V26H-36ZM-36,-24L0,6L36,-24"),
      i("M-26,-16H16V26H-26ZM16,-6H32V14H16M-14,-34v10M4,-34v10"), i("M0,34C-30,0 -26,-32 0,-32S30,0 0,34Z", 6, `<circle cy="-8" r="9" fill="none" stroke="${INK}" stroke-width="6"/>`)];
    this.o = [[390, 190, -5], [660, 170, 4], [1270, 172, -4], [1540, 200, 6], [340, 420, 3], [1580, 440, -6], [450, 630, -4], [1470, 636, 5], [1240, 500, 3], [680, 480, -5]];
    this.stift = this.o.map(([x, y, w]) => [x + 52 * Math.sin(w * Math.PI / 180), y - 52]);
    svg.innerHTML = `<defs>${RASTER("p31w-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${FLUR(890)}<rect x="224" y="74" width="1500" height="690"/>${rechteck(210, 60, 1500, 690, WEISS, 9)}${rechteck(232, 82, 1456, 646, PAPIER, 6)}
      ${this.o.map(([x, y, w], j) => `<g transform="translate(${x} ${y}) rotate(${w})"><rect x="-72" y="-60" width="156" height="132"/>${rechteck(-78, -66, 156, 132, WEISS, 5)}<g transform="translate(0 8)">${bilder[j]}</g></g>`).join("")}<g></g><g></g><g></g><g></g>`;
    [this.karte, this.faden, this.nadeln, this.fig] = [...svg.children].filter(q => q.tagName === "g").slice(-4);
    this.paare = [[0, 5], [5, 1], [1, 6], [6, 3], [3, 4], [4, 2], [2, 7], [7, 9], [9, 8], [8, 0]];
  },
  zeige(f) {
    const M = [960, 330], T = this.stift, ein = weg(f, 260, 14), dazu = [];
    let d = "";
    this.paare.forEach(([a, b], i) => {
      const ab = 14 + 9 * i, u = weg(f, ab, 9) - 0; if (u <= 0) return;
      const zieht = weg(f, 128 + 2.5 * i, 12), A = T[a], Z = [mische(T[b][0], M[0], zieht), mische(T[b][1], M[1] - 92, zieht)];
      const r = u * (1 - ein), e = [mische(A[0], Z[0], r), mische(A[1], Z[1], r)], w = feder(f, ab + 9, 12, 14) + feder(f, 140 + 2.5 * i, 12, 26) + 16 * (1 - zieht);
      d += `M${ecken([A])}Q${r1((A[0] + e[0]) / 2)},${r1((A[1] + e[1]) / 2 + w)} ${ecken([e])}`; dazu.push(b);
    });
    setze(this.faden, d ? strich(d, 6) : "");
    // die mittlere Karte: ein Fragezeichen, dann das Bild der Figur selbst
    const wend = weg(f, 166, 14) - weg(f, 262, 12), c = Math.cos(wend * Math.PI), bild = c < 0, ruck = feder(f, 156, 12, 6), gr = 1 + .25 * weg(f, 160, 12) - .25 * weg(f, 262, 12), K = "p31-wand";
    const S = f >= 206 ? figur(K, "schreck", (f - 206) / 2) : figur(K, "bild");
    setze(this.karte, `<g transform="translate(${M[0]} ${M[1]}) rotate(${r1(ruck)}) scale(${(gr * Math.max(Math.abs(c), .02)).toFixed(3)} ${gr})"><rect x="-88" y="-98" width="196" height="216"/>${rechteck(-98, -108, 196, 216, WEISS, 6)}${bild ? rechteck(-82, -92, 164, 164, PAPIER, 5) + `<g transform="translate(0 66) scale(.42)">${S}</g>` : frage(0, 4, 104)}</g>`);
    setze(this.nadeln, T.map(([x, y], j) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="9"/>`).join("") + `<circle cx="${M[0]}" cy="${r1(M[1] - 92 * gr)}" r="17" fill="${GRUEN}" stroke="${INK}" stroke-width="6"/>` + (f >= 150 && f < 162 ? strahlen(M[0], M[1] - 4, 150, 196, 10, 0, PI2, 9) : ""));
    let q = ["steht", 0]; const x = 960 + 330;
    if (f >= 14 && f < 104) { const t = (f - 14) % 36, n = t < 18 ? "zeigt" : "links", v = t % 18; q = [n, v < 9 ? v / 2 : (18 - v) / 2]; }
    else if (f >= 104 && f < 126) q = ["denkt", f < 116 ? (f - 104) / 2 : 4]; else if (f >= 126 && f < 134) q = ["denkt", 4 - (f - 126) / 2];
    else if (f >= 190 && f < 206) q = ["dreht", (f - 190) / 5]; else if (f >= 206 && f < 252) q = ["schreck", (f - 206) / 2]; else if (f >= 252 && f < 264) q = ["dreht", 2 - (f - 252) / 4];
    setze(this.fig, figur(K, ...q)); schiebe(this.fig, 960 + 0 * x, 1010 - (f >= 206 && f < 214 ? 30 * Math.sin((f - 206) * Math.PI / 8) : 0));
  }
};

/* ---- 277 Umriss am Boden --------------------------------------------------- */
const umriss = {
  n: 294,
  baue(svg) {
    const s = this.s = 3.6;
    svg.innerHTML = `<defs>${RASTER("p31u-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(0 90)">${szene("p31-boden", "p31u")}</g>`;
    frei(svg);
    const w = svg.querySelector("g > g > g") || svg.querySelector("g > g"); this.w = w;
    // Umriss des Prototyps, flach auf den Boden gelegt: Antenne, Aufsatz, Kasten, Sockel
    const p = [[-.12, -2.15], [.12, -2.15], [.12, -1.65], [.5, -1.65], [.5, -1.2], [1.05, -1.2], [1.05, .55], [1.4, .55], [1.4, .95], [-1.4, .95], [-1.4, .55], [-1.05, .55], [-1.05, -1.2], [-.5, -1.2], [-.5, -1.65], [-.12, -1.65]];
    this.U = p.map(([x, y]) => [3.9 + y * .82 + x * .82, 2.9 + y * .82 - x * .82]); // quer über den Boden, im Bild aufrecht
    this.lang = 0; const P = this.U.map(q => ipw(...q, 0, s)); this.P = [...P, P[0]];
    for (let i = 1; i < this.P.length; i++) this.lang += Math.hypot(this.P[i][0] - this.P[i - 1][0], this.P[i][1] - this.P[i - 1][1]);
    this.g = [0, 1, 2, 3, 4, 5].map(() => neu(w, ""));
  },
  zeige(f) {
    const s = this.s, [boden, kabel, proj, zeug, fig, vorn] = this.g, AUS = 52, KIPPT = 78, WEG = 100, NEU = 268;
    const R = 3.3, L = 2.2, G = 1.35;
    // Umriss: ein Klebeband fährt die Form ab
    const u = weg(f, 104, 6) * anteil(f, 106, 44), len = this.lang; let ort = this.P[0], rest = u * len;
    for (let i = 1; i < this.P.length; i++) { const l = Math.hypot(this.P[i][0] - this.P[i - 1][0], this.P[i][1] - this.P[i - 1][1]); if (rest <= l) { const v = rest / l; ort = [mische(this.P[i - 1][0], this.P[i][0], v), mische(this.P[i - 1][1], this.P[i][1], v)]; break; } rest -= l; ort = this.P[i]; }
    const d = "M" + this.P.map(q => ecken([q])).join("L"), da = u > 0 && f < NEU + 10;
    setze(boden, da ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="19" stroke-dasharray="${r1(u * len)} 99999"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="11" stroke-dasharray="${r1(u * len)} 99999"/>` + (u < 1 ? `<ellipse cx="${r1(ort[0])}" cy="${r1(ort[1] - 14)}" rx="26" ry="30" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><ellipse cx="${r1(ort[0])}" cy="${r1(ort[1] - 14)}" rx="9" ry="11"/>` : "") : "");
    // Förderung: eine Säule mit Münzschlitz, das Kabel führt zum Projekt
    const ab = f >= AUS && f < NEU + 6, S0 = [.5, 4.9], e = ipw(3.3, 3.95, 4, s), sl = ipw(S0[0] + .9, S0[1] + .4, 6, s), zr = weg(f, AUS, 16) * (f < NEU + 6 ? 1 : 0), peitsch = ab ? feder(f, AUS, 20, 46) : 0;
    const E = [mische(e[0], sl[0] + 120, zr), mische(e[1], sl[1] + 66, zr) - Math.abs(peitsch)];
    const m1 = [mische((sl[0] + E[0]) / 2, sl[0] + 40, zr), (sl[1] + E[1]) / 2 + 56];
    setze(kabel, kasten(...S0, 0, .9, .9, 46, s, "url(#p31u-r)", WEISS, WEISS, 5) + `<g transform="${ebene(S0[0] + .9, S0[1] + .9, 42, s)}"><circle cx="12" cy="13" r="7.5" fill="${WEISS}" stroke="${INK}" stroke-width="1.6"/><path d="M12,8v10M6,27h12" stroke="${INK}" stroke-width="2"/></g>` + strich(`M${ecken([sl])}Q${ecken([m1])} ${ecken([E])}`, 9) + `<g transform="translate(${ecken([E]).replace(",", " ")}) rotate(${ab ? r1(20 - peitsch) : -26})">${rechteck(-8, -13, 30, 26, WEISS, 5)}${strich("M22,-6h14M22,6h14", 5)}</g>` + (f >= AUS && f < AUS + 9 ? strahlen(e[0], e[1], 24, 66, 7, 0, PI2 * .86, 8) : ""));
    // das Projekt: läuft, geht aus, kippt um und ist weg; am Ende fällt ein neues genau auf den Umriss
    const neuU = anteil(f, NEU, 9), fall = f >= NEU ? 230 * (1 - neuU * neuU) + 8 * Math.abs(feder(f, NEU + 9, 9)) : 0, sicht = f < WEG || f >= NEU, an = f < AUS || f >= NEU + 9;
    const hopp = an && f < AUS ? 5 * Math.abs(Math.sin(f * Math.PI / 13)) : 0, kipp = f >= KIPPT && f < WEG ? Math.pow((f - KIPPT) / (WEG - KIPPT), 2.2) : 0;
    const o = an ? { mund: "lachen", zu: f % 40 > 35 ? 1 : 0 } : f >= NEU ? { mund: "o" } : f < AUS + 12 ? { mund: "o", brau: -1 } : { mund: "traurig", brau: -1, zu: .5 };
    const fuss = ipw(R + 1.6, L + .9, 0, s);
    setze(proj, sicht ? `<g transform="translate(${ecken([fuss]).replace(",", " ")}) rotate(${r1(kipp * 78)}) scale(1 ${(1 - .62 * kipp).toFixed(3)}) translate(${ecken([[-fuss[0], -fuss[1]]]).replace(",", " ")})">${prototyp(R, L, hopp + fall, G, s, "url(#p31u-r)", 5, 0, an ? GRUEN : WEISS, gesicht(0, -26, 105, o))}</g>` : f < WEG + 9 ? (() => { const c = ipw(4.9, 2.2, 0, s); return strahlen(c[0], c[1] - 30, 110 + 6 * (f - WEG), 170 + 9 * (f - WEG), 11, 0, PI2 * .92, 10); })() : "");
    // Zelte für die Spuren, dazu ein Band zwischen zwei Pfosten
    const zelt = (r, l, t) => { const v = weg(f, t, 7), bl = f >= NEU + 9 ? f - NEU - 9 : 0; if (v <= 0 || bl > 14) return ""; const h = 17 * v, a = ipw(r, l + .5, 0, s), b = ipw(r + .5, l + .5, 0, s), c = ipw(r + .5, l, 0, s), t1 = ipw(r + .25, l + .5, h, s), t2 = ipw(r + .25, l, h, s); return `<g transform="translate(${r1((r - 4) * 22 * bl)} ${r1(-26 * bl + 2.2 * bl * bl)}) rotate(${bl * 18} ${ecken([t1]).replace(",", " ")})"><polygon points="${ecken([a, b, t1])}" fill="url(#p31u-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><polygon points="${ecken([b, c, t2, t1])}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`; };
    setze(zeug, zelt(3.1, .5, 176) + zelt(5.9, 1.5, 184) + zelt(3.3, 4.6, 192));
    // Ermittlung mit Hut
    const K = "p31-spur"; let q = null, x = 0, sp = 1; const zy = ipw(7.5, 3.1, 0, s), X = zy[0]; if (f >= 186 && f < 252) sp = -1;
    if (f >= 146 && f < 186) { x = mische(X - 1000, X, anteil(f, 146, 40)); q = ["geht", gang(x - X, 1.8)]; }
    else if (f >= 186 && f < 206) q = ["schaut", (f - 186) / 2]; else if (f >= 206 && f < 214) q = ["schaut", 4 - (f - 206) / 2]; else if (f >= 214 && f < 234) q = ["kinn", (f - 214) / 2]; else if (f >= 234 && f < 252) q = ["zuckt", (f - 234) / 2];
    else if (f >= 252 && f < 291) { sp = -1; x = X - 1060 * anteil(f, 252, 39); q = ["geht", gang(X - x, 1.8)]; }
    if (q && !x) x = X;
    setze(fig, q ? figur(K, ...q) : ""); schiebe(fig, x, zy[1], sp < 0 ? " scale(-1 1)" : "");
    const lupe = f >= 194 && f < 206;
    setze(vorn, lupe ? `<g transform="translate(${r1(x - 92)} ${r1(zy[1] - 142)})">${strich("M14,16L34,40", 13)}<circle r="30" fill="${WEISS}" stroke="${INK}" stroke-width="9"/>${strich("M-12,-6a14,14 0 0 1 12,-10", 5)}</g>` : "");
  }
};

/* ---- 278 Verhörlampe -------------------------------------------------------- */
const verhoer = {
  n: 288,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p31v-r")}${DUNKEL("p31v-d")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${FLUR(930)}<g></g><g></g><g></g><g></g><path fill-rule="evenodd" fill="url(#p31v-d)"/><g></g><g></g>`;
    const g = [...svg.children].filter(q => q.tagName === "g"); [this.alg, this.tisch, this.papier, this.fig, this.lampe, this.blase] = g; this.nacht = svg.querySelector("path[fill-rule]");
    this.tisch.innerHTML = `${strich("M760,730V930M1580,730V930", 16)}<rect x="712" y="702" width="920" height="42"/>${rechteck(700, 690, 920, 42, WEISS, 8)}`;
  },
  zeige(f) {
    // Lampe pendelt; später zieht die Figur sie dicht heran
    const nah = weg(f, 138, 14) - weg(f, 262, 16), a = (5 * Math.sin(f * PI2 / 72) * (1 - nah) + 3 * nah) * Math.PI / 180, l = mische(250, 330, nah), P = [1140, -60], sp = [P[0] + l * Math.sin(a), P[1] + l * Math.cos(a)];
    const di = [Math.sin(a), Math.cos(a)], qu = [di[1], -di[0]], pt = (u, v) => [sp[0] + qu[0] * u + di[0] * v, sp[1] + qu[1] * u + di[1] * v];
    const weit = mische(.66, .46, nah), k0 = pt(-96, 80), k1 = pt(96, 80), z0 = pt(-96 - 1170 * weit, 1250), z1 = pt(96 + 1170 * weit, 1250);
    this.nacht.setAttribute("d", `M0,0H1920V1080H0ZM${ecken([k0])}L${ecken([z0])}L${ecken([z1])}L${ecken([k1])}Z`);
    setze(this.lampe, strich(`M${P[0]},-60L${ecken([sp])}`, 8) + `<polygon points="${ecken([pt(-34, 0), pt(34, 0), pt(104, 78), pt(-104, 78)])}" fill="${WEISS}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><polygon points="${ecken([pt(-34, 0), pt(-12, 0), pt(-52, 78), pt(-104, 78)])}" fill="url(#p31v-r)" stroke="${INK}" stroke-width="5"/><path d="M${ecken([pt(-34, 80)])}Q${ecken([pt(0, 128)])} ${ecken([pt(34, 80)])}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`);
    // der Algorithmus: ein Kasten mit Schirm; er schwitzt, druckt, öffnet am Ende die Klappe
    const auf = weg(f, 170, 14) - weg(f, 246, 12), X = 1250, zit = f > 34 && f < 168 ? 2.4 * Math.sin(f * 1.9) * (1 - nah * .2) : 0, druckt = anteil(f, 64, 62) * (1 - weg(f, 250, 16));
    const o = f < 26 ? { bx: -.6, mund: "gerade" } : f < 64 ? { bx: f % 24 < 12 ? .8 : -.8, by: -.3, mund: "welle", brau: -1 } : f < 128 ? { bx: 0, by: .5, mund: "gerade", brau: 0, zu: f % 22 > 18 ? 1 : 0 } : f < 170 ? { bx: -.8, mund: "welle", brau: -1, zu: f >= 150 && f < 160 ? 1 : 0 } : { mund: "froh" };
    const kiste = `${strich(`M${X - 90},600V930M${X + 110},600V930M${X + 150},400V930`, 14)}<rect x="${X - 150 + 13}" y="330" width="320" height="372"/>${rechteck(X - 160, 318, 320, 372, WEISS, 9)}<rect x="${X + 104}" y="322" width="52" height="364" fill="url(#p31v-r)"/>${strich(`M${X + 102},318V690`, 5)}${[0, 1, 2].map(i => rechteck(X + 116, 350 + 44 * i, 28, 22, f % 36 < 12 * (i + 1) && f % 36 >= 12 * i ? INK : WEISS, 4)).join("")}`;
    const innen = rechteck(X - 136, 346, 218, 236, PAPIER, 6) + (auf > .05 ? (() => {
      const w = weg(f, 186, 34), ast = strich(`M${X - 27},392V424M${X - 57},454H${X - 95}V498M${X + 3},454H${X + 41}V498`, 6), weg2 = f >= 184 ? `<path d="M${X - 27},384V454H${X + 41}V512" fill="none" stroke="${GRUEN}" stroke-width="11" stroke-dasharray="${r1(w * 200)} 999"/>` : "";
      return ast + weg2 + rechteck(X - 51, 360, 48, 30, WEISS, 5) + `<polygon points="${X - 27},422 ${X + 7},454 ${X - 27},486 ${X - 61},454" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>` + rechteck(X - 122, 500, 54, 44, WEISS, 5) + kreuz(X - 95, 522, 22, 6) + rechteck(X + 14, 500, 54, 44, f >= 216 ? GRUEN : WEISS, 5) + (f >= 216 ? haken(X + 41, 521, 30, 8) : "");
    })() : "");
    // Klappe schwingt nach links auf, das Gesicht sitzt darauf
    const c = Math.cos(auf * 2.6), kl = `<g transform="translate(${X - 136} 0) scale(${(Math.abs(c) < .02 ? .02 : c).toFixed(3)} 1)">${rechteck(0, 346, 218, 236, WEISS, 7)}${c > 0 ? gesicht(109, 440, 104, o) : strich("M30,380h150M30,416h110M30,452h140", 8)}</g>`;
    const tropf = f > 40 && f < 168 ? [0, 1, 2].map(j => { const t = ((f - 40) / 26 + j / 3) % 1; return `<path d="M${X + (j - 1) * 150 - (j === 1 ? 60 : 0)},${r1(300 - 40 * Math.sin(t * Math.PI) + 60 * t)}q-10,17 0,22q10,-5 0,-22Z" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`; }).join("") : "";
    setze(this.alg, `<g transform="translate(${r1(zit)} 0)">${kiste}${rechteck(X - 120, 606, 190, 22, INK, 4)}${innen}${kl}</g>${tropf}`);
    // endloser Ausdruck: aus dem Schlitz über den Tisch und auf den Boden
    if (druckt > 0) {
      const weg3 = [[X - 28, 620], [X - 40, 676], [X - 150, 682], [X - 330, 682], [X - 552, 684], [X - 590, 760], [X - 566, 880], [X - 640, 922], [X - 500, 922]]; let L = [], S = 0;
      for (let i = 1; i < weg3.length; i++) { const l = Math.hypot(weg3[i][0] - weg3[i - 1][0], weg3[i][1] - weg3[i - 1][1]); L.push(l); S += l; }
      let r = druckt * S; const p = [weg3[0]]; for (let i = 0; i < L.length && r > 0; i++) { const v = Math.min(r / L[i], 1); p.push([mische(weg3[i][0], weg3[i + 1][0], v), mische(weg3[i][1], weg3[i + 1][1], v)]); r -= L[i]; }
      const y0 = 46, oben = p.map(q => [q[0] + 60, q[1] - (q[1] < 700 && q[0] < X - 60 ? 30 : 0)]); let d = "", li = "";
      for (let i = 1; i < p.length; i++) { const fl = i > 1 && i < 5; const Q = fl ? [p[i - 1], p[i], [p[i][0] + 34, p[i][1] - 34], [p[i - 1][0] + 34, p[i - 1][1] - 34]] : [p[i - 1], p[i], [p[i][0] + 74, p[i][1]], [p[i - 1][0] + 74, p[i - 1][1]]]; d += `<polygon points="${ecken(Q)}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
        const n = Math.floor(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / 22); for (let j = 1; j < n; j++) { const v = j / n, A = [mische(Q[0][0], Q[1][0], v), mische(Q[0][1], Q[1][1], v)], B = [mische(Q[3][0], Q[2][0], v), mische(Q[3][1], Q[2][1], v)]; li += `M${ecken([[mische(A[0], B[0], .15), mische(A[1], B[1], .15)]])}L${ecken([[mische(A[0], B[0], .3 + .55 * zufall(i * 30 + j)), mische(A[1], B[1], .3 + .55 * zufall(i * 30 + j))]])}`; } }
      setze(this.papier, d + strich(li, 5));
    } else setze(this.papier, "");
    // fragende Figur
    const K = "p31-verhoer", red = f % 10 < 5 ? 0 : 1;
    const q = f < 14 ? ["steht", 0] : f < 26 ? ["lehnt", (f - 14) / 2] : f < 64 ? ["redet", red] : f < 74 ? ["lehnt", 5 - (f - 64) / 2] : f < 126 ? ["staunt", 0] : f < 138 ? ["zieht", (f - 126) / 2] : f < 166 ? ["zieht", 5] : f < 176 ? ["zieht", 5 - (f - 166) / 2] : f < 200 ? ["staunt", 0] : f < 212 ? ["lehnt", (f - 200) / 2] : f < 246 ? ["lehnt", 5] : f < 258 ? ["lehnt", 5 - (f - 246) / 2] : ["steht", 0];
    setze(this.fig, figur(K, ...q)); schiebe(this.fig, 520, 975);
    const bl = f >= 28 && f < 62 ? weg(f, 28, 6) : 0;
    setze(this.blase, bl ? `<g transform="translate(668 560) scale(${bl.toFixed(3)})">${blase(70, -150, 92, 74)}${frage(70, -150, 88)}</g>` : f >= 140 && f < 150 ? "" : "");
  }
};

/* ---- 279 Fußspuren ----------------------------------------------------------- */
const spuren = {
  n: 270,
  baue(svg) {
    const s = this.s = MASS["p31-zimmer"].s, M = MASS["p31-zimmer"].fuss;
    svg.innerHTML = `<defs>${RASTER("p31f-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(0 66)">${szene("p31-zimmer", "p31f")}</g><g></g>`;
    frei(svg); this.riesig = svg.lastChild;
    const w = weltIn(svg), [r, l] = M.tuer, [tx, ty] = ipw(r, l, 0, s); this.zu = ding(svg, "tuer");
    this.offen = neu(w, `<g transform="translate(${r1(tx)} ${r1(ty)}) scale(${s / 4})">${TEILE["p31-tuer-offen"].replaceAll("server-raster", "p31f-r")}</g>`, this.zu);
    this.auf = neu(w, "", ding(svg, "tisch"));
    // Bildfläche des Bildschirms wie in Paket 2
    const [a, b, z] = M.schirm, [x, y] = ipw(a, b, z, s), m = [24 * s, -12 * s, 0, 24 * s, x - 15.6 * s, y - 15.8 * s];
    this.log = neu(w, "", null); this.log.setAttribute("transform", `matrix(${m.map(q => q.toFixed(2)).join(" ")})`);
    // Schritte über den Boden bis auf den Tisch
    const weg4 = [[.9, 5.3], [2.4, 5.2], [3.6, 3.9], [4.6, 2.9], [6.2, 2.75], [6.9, 2.3]]; this.t = []; let rest = .3, n = 0;
    for (let i = 1; i < weg4.length; i++) { const A = weg4[i - 1], B = weg4[i], L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L]; while (rest < L) { const q = n % 2 ? .17 : -.17; this.t.push([A[0] + d[0] * rest - d[1] * q, A[1] + d[1] * rest + d[0] * q, 0, Math.atan2(d[1], d[0])]); rest += .5; n++; } rest -= L; }
    this.t.push([6.75, 1.75, 24, -Math.PI / 2], [7.05, 1.62, 24, -Math.PI / 2]);
    this.obenauf = neu(w, "", null);
  },
  zeige(f) {
    const s = this.s, AB = 24, JE = 5.5, n = this.t.length, ENDE = AB + JE * n, auf = f >= 8 && f < 252;
    zeig(this.zu, !auf); zeig(this.offen, auf);
    const einer = ([r, l, z, w], i) => { const k = weg(f, AB + JE * i, 4) - weg(f, 214 + 1.6 * i, 5); if (k <= .02) return ""; const [x, y] = ipw(r, l, z, s), g = .0118 * k * s; return `<g transform="matrix(${r1(24)} ${r1(12)} ${r1(-24)} ${r1(12)} ${r1(x)} ${r1(y)}) rotate(${r1(w * 180 / Math.PI + 90)}) scale(${(g).toFixed(4)})"><path d="${SCHUH}"/></g>`; };
    setze(this.auf, this.t.slice(0, -2).map(einer).join("")); setze(this.obenauf, this.t.slice(-2).map((q, i) => einer(q, n - 2 + i)).join(""));
    // jeder Schritt steht sofort im Protokoll
    const zahl = Math.min(Math.max(Math.floor((f - AB) / JE) + 1, 0), n), fertig = f >= ENDE + 4 && f < 236; let g = `<rect x=".03" y=".03" width=".94" height=".86" fill="${fertig ? GRUEN : WEISS}"/>`;
    if (f < 236) for (let i = 0; i < zahl; i++) { const x = .12 + .2 * (i % 4), y = .12 + .15 * Math.floor(i / 4); if (y < .82) g += `<rect x="${x.toFixed(3)}" y="${y.toFixed(3)}" width=".13" height=".07"/>`; }
    setze(this.log, g);
    // vom Tisch aus kommen sie auf den Betrachter zu und werden größer
    const B = [[1330, 640, 1.0], [1270, 690, 1.35], [1300, 752, 1.8], [1180, 800, 2.4], [1180, 890, 3.2], [900, 900, 5.4], [1190, 950, 5.4]];
    setze(this.riesig, B.map(([x, y, k], i) => { const ab = ENDE + 18 + 9 * i - (i === 6 ? 4 : 0), u = weg(f, ab, 4) - weg(f, 226 + 2 * i, 5); return u > .02 ? `<g transform="translate(${x} ${y}) rotate(${i % 2 ? 176 : 188}) scale(${(k * u * (i % 2 ? 1 : -1)).toFixed(3)} ${(k * u * .82).toFixed(3)})"><path d="${SCHUH}" stroke="${PAPIER}" stroke-width="3"/></g>` : ""; }).join(""));
  }
};

/* ---- 280 Gegenüberstellung, zweite Fassung: Schlange, in der jede die letzte sein will (286) ---- */
const reihe = {
  n: 270, varianten: { wand: "An der Wand", schlange: "Schlange" },
  baue(svg, v) {
    this.v = v === "schlange" ? "schlange" : "wand"; const k = this.k = this.v === "wand" ? "p31g" : "p31h";
    let li = ""; if (this.v === "wand") for (let j = 0; j < 8; j++) li += strich(`M0,${190 + 80 * j}H1920`, j % 2 ? 3 : 6);
    svg.innerHTML = `<defs>${RASTER(k + "-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${li}${FLUR(830)}<g></g><g></g>`;
    [this.d, this.fig] = [...svg.children].filter(q => q.tagName === "g");
    this.n = 270;
  },
  blatt(marken, o, ph, geht, gruen, r = 1) {
    const h = 300, b = 210; let m = "";
    for (let i = 0; i < marken; i++) { const x = -70 + 47 * (i % 4), y = -128 + 44 * Math.floor(i / 4), l = i === marken - 1 && gruen; m += (l ? rechteck(x - 18, y - 20, 38, 38, GRUEN, 4) : "") + haken(x, y, 28, 8); }
    return laufbeine(-42, 42, -56, 56, ph, geht, r, 13) + `<g transform="translate(0 -56)">${datei(b, h, strich("M-76,-268h90", 11) + gesicht(0, -212, 72, o) + m).replaceAll("%r", this.k + "-r")}</g>`;
  },
  zeige(f) { this[this.v](f); },
  wand(f) {
    const JE = 17, V = 8, WAHL = 104, N1 = 142, N2 = 170, RAUS = 236, B = 830; let s = "";
    const st = Math.floor((f - V) / JE), eng = weg(f, N1, 12) - weg(f, RAUS, 14), eng2 = weg(f, N2, 12) - weg(f, RAUS, 14);
    const blick = f < WAHL ? null : 0;
    for (let i = 0; i < 7; i++) {
      const spaet = i === 5 ? N1 : N2; if (i > 4 && (f < spaet - 4 || f > RAUS + 30)) continue;
      // zu fünft im Abstand 320, zu siebt rücken sie zusammen
      const g5 = 320 + (i - 0) * 320, g6 = 210 + i * 300, g7 = 195 + (i === 6 ? 0 : i + 1) * 255, x = mische(mische(i === 6 ? -200 : i === 5 ? 2100 : g5, i === 6 ? -200 : g6, eng), i === 6 && eng2 === 0 ? -200 : g7, eng2);
      const dran = i < 5 && st === i && f >= V && f < V + 5 * JE, t = dran ? (f - V - i * JE) / JE : 0, vor = Math.sin(Math.PI * t), laeuft = (f >= N1 && f < N1 + 11) || (f >= N2 && f < N2 + 11) || (f >= RAUS && f < RAUS + 13);
      const gew = f >= WAHL + 10 && f < N1 ? 4 : f >= N1 + 12 && f < N2 ? 5 : f >= N2 + 12 && f < RAUS ? 6 : -1;
      const o = dran ? { mund: "lachen" } : f >= V && f < V + 5 * JE ? { bx: Math.sign(st - i), mund: "gerade" } : f < WAHL ? { mund: "gerade" } : gew === i ? { mund: "lachen", bx: 0 } : gew >= 0 ? { bx: gew === 6 ? -1 : 1, brau: .8, mund: "gerade" } : { bx: i === 6 ? 0 : f < N1 + 14 ? .9 : -.9, mund: "o" };
      s += `<g transform="translate(${r1(x)} ${r1(B + 34 * vor - 26 * Math.abs(Math.sin(t * Math.PI * 2)))}) scale(${(.98 + .13 * vor + (gew === i ? .05 : 0)).toFixed(3)})">${this.blatt(i + 1, o, f * .8, laeuft ? 1 : 0, gew === i, i === 6 ? 1 : -1)}</g>`;
    }
    setze(this.d, s);
    const K = "p31-reihe"; let q = ["steht", 0];
    if (f >= WAHL && f < N1 + 6) q = ["links", (f - WAHL) / 2]; else if (f >= N1 + 6 && f < N1 + 14) q = ["links", 4 - (f - N1 - 6) / 2]; else if (f >= N2 + 4 && f < 214) q = ["kopf", (f - N2 - 4) / 2]; else if (f >= 214 && f < 222) q = ["kopf", 4 - (f - 214) / 2]; else if (f >= 222 && f < 250) q = ["zuckt", f < 240 ? (f - 222) / 2 : (250 - f) / 2];
    setze(this.fig, figur(K, ...q)); schiebe(this.fig, 960, 1130);
  },
  schlange(f) {
    // je 54 Bilder: die vorderste merkt, dass sie nicht die letzte ist, und springt ans Ende; alle rücken nach
    const JE = 54, r = Math.floor(f / JE) % 5, t = f % JE, B = 830, X = i => 330 + 315 * i, ruck = weg(t, 34, 14), sp = anteil(t, 12, 22); let s = "";
    for (let i = 0; i < 5; i++) {
      const pl = (i - r + 5) % 5, erste = pl === 0; let x, y = B, o, geht = 0, rot = 0, gr = pl === 4 && t < 22;
      if (erste) { x = mische(X(0), X(5), sp) - 315 * ruck; y = B - 4 * 330 * sp * (1 - sp) + (t < 12 ? 0 : 0); rot = 360 * haus(sp); o = t < 12 ? { bx: 1, mund: "o", brau: -1 } : { mund: "lachen" }; gr = t >= 34; }
      else { x = X(pl) - 315 * ruck; geht = t >= 34 && t < 47 ? 1 : 0; o = sp > 0 && sp < 1 ? { bx: Math.max(-1, Math.min(1, (mische(X(0), X(5), sp) - x) / 300)), by: -1, mund: "o" } : pl === 4 ? (t < 22 ? { mund: "lachen" } : { bx: 1, brau: 1, mund: "gerade" }) : { bx: .8, mund: "gerade", brau: .4 }; }
      const duck = erste && t >= 6 && t < 12 ? .9 : 1;
      s += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)} 0 -200) scale(${(2 - duck).toFixed(2)} ${duck})">${this.blatt(gr ? 1 : 0, o, f * .8, geht, gr, -1)}</g>`;
    }
    setze(this.d, s); setze(this.fig, "");
  }
};

/* ---- 281 Falsche Fährte ------------------------------------------------------ */
const faehrte = {
  n: 300,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p31x-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${FLUR(860)}<g></g><g></g><g></g><g></g><g></g><g></g>`;
    [this.gross, this.klein, this.a, this.b, this.c, this.lupe] = [...svg.children].filter(q => q.tagName === "g");
    this.klein.innerHTML = this.tafel(1);
    this.klein.setAttribute("transform", "translate(1600 860)");
  },
  tafel() { return `${strich("M0,0V-62", 6)}<g transform="translate(0 -84)"><polygon points="-30,-13 10,-13 10,-25 38,0 10,25 10,13 -30,13" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g><g transform="translate(-4 -34)">${rechteck(-15, -17, 30, 36, WEISS, 4)}${strich("M-8,-9H8", 3)}<rect x="-8" y="-3" width="16" height="16" fill="${GRUEN}"/>${haken(0, 5, 13, 3.5)}</div></g>`.replace("</div>", ""); },
  zeige(f) {
    // Lampen laufen im Pfeil nach links, der ganze Pfeil stößt im Takt vor
    const K = [[190, 330], [560, 60], [560, 190], [1330, 190], [1330, 470], [560, 470], [560, 600]], ruck = 22 * Math.abs(Math.sin(f * Math.PI / 25)), L = [];
    const I = [[238, 330], [532, 118], [532, 220], [1300, 220], [1300, 440], [532, 440], [532, 542]];
    for (let i = 0; i < I.length; i++) { const A = I[i], B = I[(i + 1) % I.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(l / 75); for (let j = 0; j < n; j++) L.push([mische(A[0], B[0], j / n), mische(A[1], B[1], j / n)]); }
    const t = Math.floor(f / 5);
    setze(this.gross, `${strich("M700,470V860M1180,460V860", 26)}<g transform="translate(${r1(-ruck)} 0)"><polygon points="${ecken(K)}" transform="translate(16 16)"/><polygon points="${ecken(K)}" fill="${WEISS}" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>${L.map(([x, y], i) => { return `<circle cx="${r1(x)}" cy="${r1(y)}" r="13" fill="${(i + t) % 3 ? WEISS : INK}" stroke="${INK}" stroke-width="5"/>`; }).join("")}${[0, 1, 2].map(i => { const x = 1080 - 230 * i, an = (t - i + 30) % 4 < 2; return `<polygon points="${x},330 ${x + 90},250 ${x + 90},292 ${x + 160},292 ${x + 160},368 ${x + 90},368 ${x + 90},410" fill="${an ? INK : "url(#p31x-r)"}" stroke="${INK}" stroke-width="6"/>`; }).join("")}</g>`);
    // zwei laufen immer im Kreis: links hinaus, rechts wieder herein
    const y = 930, V = 28, los = [4, 128, 232], renn = (g, k, spaet) => { const j = f >= los[2] ? 2 : f >= los[1] ? 1 : 0, x = 2030 + spaet - V * (f - los[j]) * (j === 2 ? 1.25 : 1); if (f < los[0] || x < -160 || x > 2060) return setze(g, ""); setze(g, figur(k, j === 2 ? "wirr" : j === 1 ? "rennt" : "rennt", gang(-x, 1.6))); schiebe(g, x, y, " scale(-1 1)"); };
    renn(this.a, "p31-faehrte-a", 0); renn(this.b, "p31-faehrte-b", 170);
    // die dritte Figur bleibt stehen und findet das kleine Schild mit der Quelle
    const c = "p31-faehrte-c", S = 1000, Z = 1470; let q = null, x = S, sp = 1;
    if (f >= 34 && f < 92) { x = mische(2040, S, anteil(f, 34, 58)); q = ["geht", gang(-x, 1.6)]; sp = -1; }
    else if (f >= 92 && f < 126) q = ["hoch", 0]; else if (f >= 126 && f < 138) q = ["wehrt", (f - 126) / 2]; else if (f >= 138 && f < 166) q = ["wehrt", 4]; else if (f >= 166 && f < 176) q = ["steht", 1];
    else if (f >= 176 && f < 200) { x = mische(S, Z, anteil(f, 176, 24)); q = ["geht", gang(x, 1.6)]; } else if (f >= 200 && f < 254) { x = Z; q = f < 246 ? ["schaut", (f - 200) / 2] : ["schaut", 4 - (f - 246) / 2]; } else if (f >= 254 && f < 272) { x = Z; q = ["daumen", (f - 254) / 2]; }
    else if (f >= 272 && f < 299) { x = mische(Z, 2060, anteil(f, 272, 26)); q = ["geht", gang(x, 1.6)]; }
    setze(this.c, q ? figur(c, ...q) : ""); schiebe(this.c, x, y + 40, sp < 0 ? " scale(-1 1)" : "");
    const u = weg(f, 206, 9) - weg(f, 262, 8);
    setze(this.lupe, u > .02 ? `<g transform="translate(1660 470) scale(${u.toFixed(3)})">${strich("M-30,190L-56,296", 9)}<circle r="196" fill="${WEISS}" stroke="${INK}" stroke-width="13"/><g transform="translate(0 172) scale(2.85)">${this.tafel()}</g></g>` : "");
  }
};

/* ---- 282 Besprechung ohne Ende ------------------------------------------------- */
const besprechung = {
  n: 294,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p31b-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${FLUR(880)}<g></g><g></g><g></g><g></g><g></g><g></g><g></g><g></g>`;
    [this.uhr, this.rede, this.mitte, this.rechts, this.tisch, this.bart, this.oben, this.netz] = [...svg.children].filter(q => q.tagName === "g");
    this.tisch.innerHTML = `${strich("M300,790V1010M1620,790V1010", 22)}<rect x="232" y="772" width="1484" height="50"/>${rechteck(218, 758, 1484, 50, WEISS, 9)}`;
    schiebe(this.rede, 500, 905); schiebe(this.mitte, 960, 905); schiebe(this.rechts, 1420, 905);
  },
  zeige(f) {
    const NEU = 236, wart = f >= NEU && f < NEU + 18, zeit = f < NEU ? f : NEU + Math.max(0, f - NEU - 18) * 1.6;
    // Uhr: eckig, die Zeiger rasen
    const w = zeit * .42, z2 = w / 12 * 2.2; setze(this.uhr, `<rect x="884" y="74" width="180" height="180"/>${rechteck(870, 60, 180, 180, WEISS, 9)}${[0, 1, 2, 3].map(i => strich(`M${960 + 70 * Math.cos(i * Math.PI / 2)},${150 + 70 * Math.sin(i * Math.PI / 2)}L${960 + 52 * Math.cos(i * Math.PI / 2)},${150 + 52 * Math.sin(i * Math.PI / 2)}`, 8)).join("")}${strich(`M960,150L${r1(960 + 60 * Math.sin(w))},${r1(150 - 60 * Math.cos(w))}`, 8)}${strich(`M960,150L${r1(960 + 38 * Math.sin(z2))},${r1(150 - 38 * Math.cos(z2))}`, 12)}`);
    // links wird geredet
    const t = f % 24, red = wart ? ["ruhig", 0] : ["redet", t < 12 ? t / 2 : (24 - t) / 2]; setze(this.rede, figur("p31-rede", ...red));
    const p = f % 14, schr = f < 60 || (f >= 60 && f < 130) ? ["schreibt", (p < 7 ? p : 14 - p) / 1.6] : wart ? ["schaut", 0] : f < NEU ? (f % 60 < 40 ? ["schreibt", (p < 7 ? p : 14 - p) / 1.6] : ["muede", 0]) : ["muede", 0]; setze(this.mitte, figur("p31-schreibt", ...schr));
    const r = f < 96 ? ["hoert", 0] : f < NEU - 14 ? ["schlaeft", (f - 96) / 4] : f < 282 ? ["meldet", (f - NEU + 14) / 2] : ["hoert", 0]; setze(this.rechts, figur("p31-hoert", ...r));
    // der Bart: wächst über den Tisch, hängt vorn herunter und läuft über den Boden
    const L = 12 + 330 * weg(f, 26, 110) + 480 * anteil(f, 120, 112) + 260 * weg(f, 252, 42), X = 960, Y0 = 628, B = 1006, M = [];
    const lang = Math.min(L, 1400);
    for (let s = 0; s <= lang; s += 12) {
      const ab = B - Y0 - 64; let x, y;
      if (s < ab) { x = X + 7 * Math.sin(s / 46 + f / 22) * Math.min(s / 120, 1); y = Y0 + s; }
      else { const u = s - ab; if (u < 100.5) { const a = u / 64; x = X + 64 - 64 * Math.cos(a); y = B - 64 + 64 * Math.sin(a); } else { x = X + 64 + (u - 100.5); y = B + 8 * Math.sin((u - 100.5) / 60); } }
      M.push([x, y, s]);
    }
    const N = M.map((m, i) => { const a = M[Math.max(i - 1, 0)], b = M[Math.min(i + 1, M.length - 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    const breit = s => (54 - 12 * Math.min(s / 400, 1)) * Math.pow(Math.min((lang - s) / 130, 1), .6) + 3 * Math.sin(s / 15);
    if (M.length > 2) {
      const li = M.map((m, i) => [m[0] + N[i][0] * breit(m[2]), m[1] + N[i][1] * breit(m[2])]), re = M.map((m, i) => [m[0] - N[i][0] * breit(m[2]), m[1] - N[i][1] * breit(m[2])]).reverse();
      const strang = v => M.filter(m => m[2] > 30 && m[2] < lang - 40).map((m, i) => { const j = Math.round(m[2] / 12); return [m[0] + N[j][0] * breit(m[2]) * v, m[1] + N[j][1] * breit(m[2]) * v]; });
      const ls = [-.5, 0, .5].map(strang).filter(q => q.length > 1).map(q => "M" + q.map(e => ecken([e])).join("L")).join("");
      setze(this.bart, `<path d="M${ecken([re[re.length - 1]])}Q${X},${Y0 + 34} ${ecken([li[0]])}L${li.slice(1).map(e => ecken([e])).join("L")}L${re.slice(0, -1).map(e => ecken([e])).join("L")}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>${ls ? strich(ls, 4) : ""}`);
    } else setze(this.bart, "");
    // Redeschwall und Meldung; das Protokoll auf dem Tisch wird höher
    const zeile = i => { const v = ((f / 5) % 6); return strich(`M${-92 + (i % 2) * 14},${-34 + 26 * i}q14,-14 28,0t28,0t28,0t28,0${i % 2 ? "" : "t28,0"}`, 7, ` opacity="${i < 3 ? 1 : v}"`); };
    const bl = wart ? "" : `<g transform="translate(600 480)">${blase(20, -210, 176, 104)}<g transform="translate(16 -204)">${[0, 1, 2].filter(i => (f % 36) >= 9 * i).map(zeile).join("").replace(/ opacity="1"/g, "")}</g></g>`;
    const st = Math.min(2 + Math.floor(zeit / 22), 13), bo = [...Array(st)].map((_, i) => rechteck(1096 + 5 * (zufall(i) - .5), 746 - 13 * i, 118, 13, WEISS, 4)).join("");
    const me = f >= NEU && f < 282 ? `<g transform="translate(1330 470) scale(${weg(f, NEU, 6).toFixed(3)})">${blase(-40, -170, 96, 80)}${frage(-40, -170, 92)}</g>` : "";
    setze(this.oben, bl + bo + me);
    // Spinnweben zwischen Kopf und Uhrzeit: wer so lange sitzt, wird eingesponnen
    const n = f >= 150 && f < NEU - 14 ? weg(f, 150, 40) : 0, A = [1480, 560], sp = [[1700, 380], [1730, 520], [1720, 700], [1610, 750]];
    setze(this.netz, n ? strich(sp.map(e => `M${ecken([A])}L${r1(mische(A[0], e[0], n))},${r1(mische(A[1], e[1], n))}`).join("") + (n > .9 ? [.35, .6, .85].map(v => "M" + sp.map(e => [mische(A[0], e[0], v), mische(A[1], e[1], v)]).map((e, i, l) => i ? `Q${ecken([[mische((l[i - 1][0] + e[0]) / 2, A[0], .14), mische((l[i - 1][1] + e[1]) / 2, A[1], .14)]])} ${ecken([e])}` : ecken([e])).join("")).join("") : ""), 4) : "");
  }
};

/* ---- 284 Unterschriftenreise ------------------------------------------------------ */
const reise = {
  n: 300,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p31t-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${FLUR(800)}<g></g><g></g><g></g>`;
    [this.tueren, this.blatt, this.arm] = [...svg.children].filter(q => q.tagName === "g"); this.X = [270, 680, 1090, 1500];
  },
  stempel(i, x, y, gr) { const g = [[-46, -132, -14], [48, -96, 10], [-40, -52, 7], [44, -34, -6]][i], K = WEISS;
    const form = [`${rechteck(-36, -24, 72, 48, K, 5)}${strich("M-24,-8H24M-24,8H10", 5)}`, `<polygon points="0,-34 32,-10 20,28 -20,28 -32,-10" fill="${K}" stroke="${INK}" stroke-width="5"/>${strich("M-12,4H12", 5)}`, `<polygon points="-34,0 -17,-27 17,-27 34,0 17,27 -17,27" fill="${K}" stroke="${INK}" stroke-width="5"/>${strich("M-14,-8H14M-14,8H14", 5)}`, `${rechteck(-34, -26, 68, 52, GRUEN, 6)}${haken(0, 0, 38, 9)}`][i];
    return `<g transform="translate(${x + g[0]} ${y + g[1]}) rotate(${g[2]}) scale(${gr})">${form}</g>`; },
  zeige(f) {
    const JE = 58, AN = 24, X = this.X, B = 960, zurueck = 262, st = Math.floor((f - AN) / JE), t = f - AN - st * JE;
    // Weg: 24 Bilder gehen, dann halten, stempeln
    let x = -160, geht = 0; X.forEach((z, i) => { const ab = i ? AN + JE * i - 24 + 6 : 0, von = i ? X[i - 1] + 90 : -160, u = anteil(f, ab, i ? 22 : 26); if (f >= ab) { x = mische(von, z + 90, u); geht = u < 1 ? 1 : 0; } });
    const schlag = i => AN + JE * i + (i ? 16 : 18), da = i => f >= schlag(i);
    // Türen: offen, solange gestempelt wird; am Ende geht die erste noch einmal auf
    let T = "";
    X.forEach((z, i) => {
      const a = weg(f, schlag(i) - 16, 8) - weg(f, schlag(i) + 10, 8) + (i === 0 ? weg(f, zurueck, 7) - weg(f, 294, 5) : 0), k = 1 - .74 * a;
      T += rechteck(z - 160, 200, 290, 600, WEISS, 9) + `<rect x="${z - 138}" y="222" width="246" height="578" fill="url(#p31t-r)" stroke="${INK}" stroke-width="5"/><g transform="translate(${z - 138} 0) skewY(${r1(5 * a)}) scale(${k.toFixed(3)} 1)">${rechteck(0, 222, 246, 574, WEISS, 7)}${rechteck(38, 262, 170, 190, PAPIER, 5)}${rechteck(38, 500, 170, 230, PAPIER, 5)}<rect x="206" y="466" width="22" height="22"/></g>`;
      const s = [strich("M-26,16V-16L0,-34L26,-16V16Z", 6), strich("M-28,-24H28V18H-28ZM-28,-6H28", 6), strich("M-28,18V-22M-8,18V-10M12,18V-28M32,18V-4", 7), strich("M0,-34L10,-12H34L15,4L22,28L0,14L-22,28L-15,4L-34,-12H-10Z", 6)][i];
      T += `<g transform="translate(${z - 15} 128)">${rechteck(-58, -48, 116, 96, WEISS, 6)}${s}</g>`;
    });
    setze(this.tueren, T);
    // das Blatt mit Koffer
    const fertig = f >= schlag(3) + 8, hopp = f >= schlag(3) + 12 && f < zurueck ? 46 * Math.abs(Math.sin((f - schlag(3) - 12) * Math.PI / 13)) : 0, platt = X.reduce((a, _, i) => a + (f >= schlag(i) && f < schlag(i) + 6 ? .12 * (1 - (f - schlag(i)) / 6) : 0), 0);
    const o = f >= zurueck + 4 ? { bx: -1, mund: "o", brau: -1 } : fertig ? { mund: "lachen" } : geht ? { bx: .8, mund: "froh" } : X.some((_, i) => f >= schlag(i) - 5 && f < schlag(i) + 8) ? { zu: 1, mund: "welle" } : { bx: 0, by: -.8, mund: "gerade" };
    const zahl = X.filter((_, i) => da(i)).length, pend = geht ? 7 * Math.sin(f * .5) : 0;
    const koffer = `<g transform="translate(150 -96) rotate(${r1(pend)})">${strich("M-22,-6V-24H22V-6", 9)}<rect x="-54" y="0" width="124" height="86"/>${rechteck(-62, -8, 124, 86, WEISS, 7)}${strich("M-62,20H62", 5)}${[...Array(zahl)].map((_, i) => rechteck(-50 + 27 * i, 30 + 8 * (i % 2), 22, 26, i % 2 ? "url(#p31t-r)" : WEISS, 4)).join("")}</g>`;
    setze(this.blatt, `<g transform="translate(${r1(x)} ${r1(B - hopp)}) scale(${(1 + platt * .5).toFixed(3)} ${(1 - platt).toFixed(3)})">${laufbeine(-46, 46, -66, 66, f * .62, geht, 1, 14)}<g transform="translate(0 -66)">${datei(236, 340, gesicht(0, -262, 80, o)).replaceAll("%r", "p31t-r")}${X.map((_, i) => da(i) ? this.stempel(i, 0, 0, 1 + .25 * Math.max(0, 1 - (f - schlag(i)) / 5)) : "").join("")}</g>${koffer}${greif([[116, -190], [138, -156], [150, -122]], 13)}</g>`);
    // Hand mit Stempel kommt aus der Tür
    let A = "";
    X.forEach((z, i) => {
      const u = weg(f, schlag(i) - 13, 9), r = weg(f, schlag(i) + 3, 8), h = u - r; if (h <= .02) return;
      const zx = z + 90 + [-46, 48, -40, 44][i], zy = B - 66 + [-132, -96, -52, -34][i], v = f < schlag(i) - 4 ? 1 : f < schlag(i) ? 1 - (f - schlag(i) + 4) / 4 : f < schlag(i) + 3 ? 0 : anteil(f, schlag(i) + 3, 5);
      const S = [z - 40, 430], E = [mische(S[0], zx, h), mische(S[1], zy - 92 - 130 * v, h)];
      A += zug([S, [mische(S[0], E[0], .45) - 26, mische(S[1], E[1], .4) - 50 * h], E], 38, INK) + zug([S, [mische(S[0], E[0], .45) - 26, mische(S[1], E[1], .4) - 50 * h], E], 25, WEISS) + `<g transform="translate(${r1(E[0])} ${r1(E[1])})">${rechteck(-13, 0, 26, 50, WEISS, 6)}${rechteck(-42, 48, 84, 30, WEISS, 7)}<rect x="-36" y="78" width="72" height="12"/><circle r="27" fill="${WEISS}" stroke="${INK}" stroke-width="6"/></g>` + (f >= schlag(i) && f < schlag(i) + 5 ? strahlen(zx, zy, 74, 112, 9, Math.PI * .95, Math.PI * 2.05, 9) : "");
    });
    // die erste Tür winkt noch einmal: ein Blatt mehr zum Mitzeichnen
    const wi = weg(f, zurueck + 4, 8) - weg(f, 291, 6);
    if (wi > .02) { const S = [X[0] - 30, 470], E = [mische(S[0], X[0] + 150, wi), mische(S[1], 420 + 12 * Math.sin(f * .7), wi)]; A += zug([S, [S[0] + 60 * wi, S[1] + 60 * wi], E], 38, INK) + zug([S, [S[0] + 60 * wi, S[1] + 60 * wi], E], 25, WEISS) + `<g transform="translate(${ecken([E]).replace(",", " ")}) rotate(${r1(8 * Math.sin(f * .7))})">${rechteck(-6, -176, 130, 168, WEISS, 6)}${strich("M18,-140H100M18,-112H100M18,-84H70", 6)}${strich("M18,-40H100", 5)}<circle r="27" fill="${WEISS}" stroke="${INK}" stroke-width="6"/></g>`; }
    setze(this.arm, A);
  }
};

/* ---- 285 Zettel am Bildschirm --------------------------------------------------------- */
const zettel = {
  n: 300,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p31z-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${FLUR(900)}<g></g><g></g><g></g><g></g><g></g>`;
    const g = [...svg.children].filter(q => q.tagName === "g"); [this.geraet, this.schloss, this.zettel, this.fig, this.arm] = g;
    this.geraet.innerHTML = `${strich("M700,830V1000M1700,830V1000", 20)}<rect x="634" y="814" width="1140" height="46"/>${rechteck(620, 800, 1140, 46, WEISS, 9)}${rechteck(1130, 710, 120, 84, WEISS, 8)}${rechteck(1040, 776, 300, 24, WEISS, 7)}<rect x="776" y="106" width="860" height="620"/>${rechteck(760, 90, 860, 620, WEISS, 10)}${rechteck(800, 130, 780, 530, PAPIER, 7)}<rect x="1560" y="676" width="22" height="16"/>`;
  },
  zeige(f) {
    const LIES = 92, AUF = 142, GRIFF = 186, MAMPF = 208, ZU = 244, K = "p31-zettel", Z = MASS["p31-zeichen"];
    const offen = f >= AUF && f < ZU, zahl = f < LIES || f >= ZU ? 0 : Math.min(Math.floor((f - LIES) / 11) + 1, 4), bg = (f >= GRIFF ? 1 : 0);
    // Schloss: sieht weg und wird schraffiert vor Scham
    const cx = 1190, cy = 330, scham = f < GRIFF, kaut = f >= MAMPF && f < ZU - 4;
    const o = f < 26 ? { bx: -1, brau: -1, mund: "welle" } : f < LIES ? { bx: 1, by: -.5, brau: -1, mund: "welle", zu: f % 50 > 45 ? 1 : 0 } : f < AUF ? { bx: 1, zu: 1, brau: -1, mund: "welle" } : f < AUF + 14 ? { bx: 0, mund: "o" } : f < GRIFF ? { bx: 1, by: .5, brau: -1, mund: "traurig" } : f < MAMPF ? { bx: -1, brau: 1, mund: "gerade" } : kaut ? { bx: 0, brau: 1, mund: f % 8 < 4 ? "o" : "gerade" } : { bx: -.6, brau: f < 285 ? 1 : null, mund: "froh" };
    const hub = offen ? 52 * Math.min(1, weg(f, AUF, 5)) + feder(f, AUF + 4, 10, 10) : f >= ZU ? feder(f, ZU, 8, 8) : 0, wackel = f >= LIES && f < AUF ? 5 * Math.sin(f * 1.5) : 0;
    const wangen = scham ? [-1, 1].map(q => strich([0, 1, 2].map(i => `M${q * 100 - 22 + 16 * i},56l-10,26`).join(""), 5)).join("") : "";
    setze(this.schloss, `<g transform="translate(${r1(cx + wackel)} ${cy})"><path d="M-84,${r1(-16 - hub)}V${r1(-76 - hub)}A84,84 0 0 1 84,${r1(-76 - hub)}V${offen ? r1(-50 - hub) : -16}" fill="none" stroke="${INK}" stroke-width="42"/><path d="M-84,${r1(-16 - hub)}V${r1(-76 - hub)}A84,84 0 0 1 84,${r1(-76 - hub)}V${offen ? r1(-56 - hub) : -16}" fill="none" stroke="${WEISS}" stroke-width="26"/>${rechteck(-150, -36, 300, 200, WEISS, 10)}${gesicht(0, 30, 116, o)}${wangen}</g>` +
      `<g transform="translate(${cx - 190} 552)">${rechteck(0, 0, 380, 74, offen ? GRUEN : WEISS, 7)}${[...Array(zahl)].map((_, i) => `<circle cx="${64 + 84 * i}" cy="37" r="14"/>`).join("")}</g>`);
    // Zettel: klebt schief am Rand, flattert; später landet er im Mund
    const zi = weg(f, GRIFF + 10, 12), weg2 = f >= MAMPF + 4, neuDa = 0, px = mische(742, cx, zi), py = mische(330, cy + 78, zi), gr = mische(1, .34, zi), fl = f < GRIFF ? 3 * Math.sin(f / 9) : 0;
    const ziffer = i => { const an = f >= LIES + 11 * i && f < LIES + 11 * i + 11, d = Z["1234"[i]]; return `<g transform="translate(${-92 + 47 * i} ${an ? 14 : 28})"><path d="${d[0]}" transform="scale(${an ? .125 : .095}) translate(${-d[1] / 2 + 260} 0)"/></g>`; };
    setze(this.zettel, weg2 ? "" : `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(-7 + fl - 40 * zi)}) scale(${gr.toFixed(3)})"><path d="M-112,-104H112V84L74,118H-112Z" transform="translate(12 12)"/><path d="M-112,-104H112V84L74,118H-112Z" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M112,84H74V118Z" fill="url(#p31z-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><rect x="-40" y="-128" width="80" height="42" fill="url(#p31z-r)" stroke="${INK}" stroke-width="5"/>${[0, 1, 2, 3].map(ziffer).join("")}${strich("M-84,58H60", 6)}</g>`);
    // Arm des Schlosses
    const h = weg(f, GRIFF, 10) - zi; setze(this.arm, f >= GRIFF && f < MAMPF + 4 ? (() => { const S = [cx - 150, cy + 90], E = zi > 0 ? [px + 10, py + 20] : [mische(S[0], 800, h), mische(S[1], 380, h)]; return zug([S, [(S[0] + E[0]) / 2, Math.max(S[1], E[1]) + 60], E], 40, INK) + zug([S, [(S[0] + E[0]) / 2, Math.max(S[1], E[1]) + 60], E], 26, WEISS) + `<circle cx="${r1(E[0])}" cy="${r1(E[1])}" r="28" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`; })() : f >= LIES && f < AUF ? [-1, 1].map(q => { const S = [cx + wackel + q * 150, cy + 100], E = [cx + wackel + q * 58 + 26, cy + 26]; const u = weg(f, LIES, 7) - weg(f, AUF - 6, 6), e = [mische(S[0], E[0], u), mische(S[1], E[1], u)]; return u < .03 ? "" : zug([S, [S[0] + q * 50 * u, S[1] - 10], e], 40, INK) + zug([S, [S[0] + q * 50 * u, S[1] - 10], e], 26, WEISS) + `<circle cx="${r1(e[0])}" cy="${r1(e[1])}" r="36" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`; }).join("") : "");
    // Figur kommt vorbei, liest mit, freut sich und schleicht davon
    const X = 420; let q = null, x = X, sp = 1;
    if (f >= 26 && f < 76) { x = mische(-160, X, anteil(f, 26, 50)); q = ["geht", gang(x, 2.1)]; } else if (f >= 76 && f < AUF + 6) q = ["schaut", 0]; else if (f >= AUF + 6 && f < GRIFF + 8) q = ["froh", (f - AUF - 6) / 2]; else if (f >= GRIFF + 8 && f < ZU + 8) q = ["schaut", 0];
    else if (f >= ZU + 8 && f < 299) { x = mische(X, -170, anteil(f, ZU + 8, 46)); q = ["schleicht", gang(-x, 2.1)]; sp = -1; }
    setze(this.fig, q ? figur(K, ...q) : ""); schiebe(this.fig, x, 1000, sp < 0 ? " scale(-1 1)" : "");
  }
};

/* ---- 287 Aufzug der Hierarchie ----------------------------------------------------------- */
const aufzug = {
  n: 306,
  baue(svg) {
    this.E = [1000, 770, 540, 310];
    const E = this.E, X0 = 330, X1 = 1590;
    svg.innerHTML = `<defs>${RASTER("p31a-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${FLUR(1000)}<rect x="${X0 + 16}" y="86" width="${X1 - X0}" height="914"/>${rechteck(X0, 70, X1 - X0, 930, WEISS, 10)}
      ${E.slice(1).map(y => strich(`M${X0},${y}H${X1}`, 9)).join("")}<rect x="850" y="70" width="220" height="930" fill="url(#p31a-r)" stroke="${INK}" stroke-width="8"/>
      ${E.map((y, i) => i === 0 ? "" : [430, 590].map(x => rechteck(x, y - 170, 100, 90, PAPIER, 5) + strich(`M${x + 50},${y - 170}v90`, 4)).join("")).join("")}<g></g><g></g><g></g><g></g><g></g>`;
    [this.kabine, this.werk, this.unten, this.oben, this.idee] = [...svg.children].filter(q => q.tagName === "g");
    schiebe(this.unten, 470, 996, " scale(.84)"); schiebe(this.oben, 1470, 306, " scale(.84)");
  },
  birne(g, o, k = 1, l = 1) { // Fuß bei (0, 0), Höhe 150 bei g = 1
    return `<g transform="scale(${(g * k).toFixed(3)} ${(g * l).toFixed(3)})">${rechteck(-24, -32, 48, 32, WEISS, 6)}${strich("M-24,-16H24", 5)}<path d="M-24,-32C-24,-58 -58,-66 -58,-102A58,58 0 0 1 58,-102C58,-66 24,-58 24,-32Z" fill="${GRUEN}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>${gesicht(0, -108, 46, { ...o, w: 5 })}</g>`; },
  zeige(f) {
    const E = this.E, S = 960, R = 1300, P = [], G = [1, .6, .34, .13], ST = 30, JE = 76;
    // Fahrplan: einsteigen, hoch, hinaus, bearbeiten, zurück …
    const auf = i => ST + 22 + JE * i, raus = i => auf(i) + 18, amt = i => raus(i) + 14, heim = i => amt(i) + 20;
    let e = 0, x = mische(620, S, weg(f, ST, 18)), g = 1, k = 1, l = 1, o = f < ST ? { mund: "lachen" } : { mund: "froh", bx: .6 }, et = 0;
    for (let i = 0; i < 3; i++) {
      if (f >= auf(i)) { e = i + weg(f, auf(i), 16); o = { by: -1, mund: "froh" }; }
      if (f >= raus(i)) { const ziel = i === 2 ? 1330 : R; x = mische(S, ziel, weg(f, raus(i), 13)); o = { bx: .8, mund: i ? "gerade" : "froh", brau: i ? -1 : null }; }
      if (f >= amt(i) && i < 2) {
        const t = f - amt(i), dr = t < 8 ? weg(t, 3, 5) : 1 - weg(t, 11, 5); g = t >= 8 ? G[i + 1] : G[i]; o = { mund: "o", brau: -1, zu: t > 4 && t < 12 ? 1 : 0 };
        if (i === 0) { l = 1 - (t < 8 ? .45 : .2) * dr; k = 1 + (t < 8 ? .3 : .5) * dr; } else k = 1 - (t >= 8 ? 0 : .1 * dr);
      }
      if (f >= heim(i) && i < 2) { x = mische(R, S, weg(f, heim(i), 13)); o = { bx: -.8, mund: "traurig", brau: -1 }; g = G[i + 1]; }
    }
    if (f >= raus(2)) g = G[2];
    const boden = i => mische(E[Math.floor(i)], E[Math.min(Math.floor(i) + 1, 3)], i - Math.floor(i)), y = boden(e);
    const zu = [0, 1, 2].some(i => f >= auf(i) - 2 && f < raus(i));
    // Kabine und Seil
    setze(this.kabine, strich(`M${S},74V${r1(y - 196)}`, 7) + rechteck(866, y - 196, 188, 190, WEISS, 8) + strich(`M${S - 60},${r1(y - 176)}H${S + 60}`, 6));
    // Werkstatt je Etage: Presse und Schere
    const t0 = f - amt(0), dr = t0 < 0 ? 0 : t0 < 8 ? weg(t0, 1, 7) : 1 - weg(t0, 10, 7), py = E[1] - 176 + 78 * dr, t1 = f - amt(1), sch = t1 < 0 || t1 > 20 ? 1 : 1 - Math.abs(Math.sin(t1 * Math.PI / 10)), wi = 26 * sch;
    const klinge = q => `<g transform="rotate(${r1(q * wi)})"><polygon points="-150,0 6,-13 10,13" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${strich(`M6,0L62,${-q * 6}`, 12)}<circle cx="88" cy="${-q * 6}" r="25" fill="none" stroke="${INK}" stroke-width="12"/></g>`;
    let w = strich(`M${R},${E[2] + 6}V${r1(py - 24)}`, 26) + rechteck(R - 84, py - 26, 168, 30, WEISS, 7) + strich(`M${R - 130},${E[1] - 6}H${R + 130}`, 8);
    w += `<g transform="translate(${r1(1438)} ${E[2] - 88})">${klinge(-1)}${klinge(1)}<circle r="8"/></g>`;
    if (t1 >= 8 && t1 < 20) for (let i = 0; i < 4; i++) { const v = t1 - 8; w += rechteck(R - 40 + 24 * i + v * (i - 1.5) * 4, E[2] - 60 - 9 * v + 1.1 * v * v, 14, 14, WEISS, 4); }
    setze(this.werk, w);
    // oben: Lupe, dann Daumen; unten: Entsetzen
    const LU = raus(2) + 16, lu = weg(f, LU, 8) - weg(f, 288, 8), nick = f >= 270;
    setze(this.oben, figur("p31-oben", ...(f < LU ? ["steht", 0] : f < 262 ? ["lupe", (f - LU) / 2] : nick ? ["nickt", (f - 270) / 2] : ["lupe", 4 - (f - 262) / 2])));
    setze(this.unten, figur("p31-unten", ...(f < 20 ? ["steht", 0] : f < 44 ? ["schickt", (f - 20) / 2] : f < 54 ? ["schickt", 4 - (f - 44) / 2] : f < LU + 8 ? ["steht", 1] : ["haelt", (f - LU - 8) / 2])));
    const gs = f >= raus(2) ? .2 : g, hz = 0;
    setze(this.idee, `<g transform="translate(${r1(x)} ${r1(y - 6 + hz)})">${this.birne(gs, o, k, l)}</g>` + (lu > .02 ? `<g transform="translate(1290 176) scale(${lu.toFixed(3)})">${strich("M62,62L112,104", 18)}<circle r="88" fill="${WEISS}" stroke="${INK}" stroke-width="11"/><g transform="translate(0 66)">${this.birne(.84, nick ? { mund: "gerade", by: .5 } : { mund: "traurig", brau: -1, bx: .6 })}</g></g>` : ""));
  }
};

/* ---- 288 Rolltreppe rückwärts --------------------------------------------------------------- */
const rolltreppe = {
  n: 180,
  baue(svg) {
    const T = this.T = 110, h = this.h = 58, A = this.A = [400, 930], B = this.B = [1500, 930 - 1100 * h / T];
    svg.innerHTML = `<defs>${RASTER("p31r-r")}<clipPath id="p31r-k"><rect x="${A[0]}" y="0" width="${B[0] - A[0]}" height="1080"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>
      <g></g><g clip-path="url(#p31r-k)"><g></g></g><g></g><g></g><g></g><g></g>`;
    const g = [...svg.children].filter(q => q.tagName === "g"); this.hinten = g[0]; this.stufen = g[1].firstChild; [this.last, this.fig, this.papier, this.vorn] = g.slice(2);
    this.vorn.innerHTML = `${rechteck(-20, A[1], A[0] + 26, 200, WEISS, 9)}${rechteck(A[0] - 70, A[1] - 6, 82, 14, INK, 4)}${rechteck(B[0] - 6, B[1], 460, 900, WEISS, 9)}${rechteck(B[0] - 12, B[1] - 6, 82, 14, INK, 4)}<rect x="${B[0] + 60}" y="${B[1] + 60}" width="400" height="800" fill="url(#p31r-r)"/>`;
  },
  zeige(f) {
    const { T, h, A, B } = this, v = T / 15, s = (f * v) % T, Y = x => A[1] - (x - A[0]) * h / T;
    // Stufen laufen abwärts
    let d = `M${A[0] - 2 * T},${A[1] + 2 * h}`, k = ""; for (let i = -2; i < 13; i++) { const x = A[0] + i * T - s, y = Y(x) - h * .5; d += `L${r1(x)},${r1(y + h)}L${r1(x)},${r1(y)}L${r1(x + T)},${r1(y)}`; k += `M${r1(x + 12)},${r1(y + 14)}V${r1(y + h - 2)}M${r1(x + 28)},${r1(y + 14)}V${r1(y + h - 2)}`; }
    let pf = ""; for (let i = -1; i < 6; i++) { const x = A[0] + 60 + i * 220 - (f * v) % 220 + 110, y = Y(x) + 130; pf += `<polygon points="-46,0 0,-34 0,-14 44,-14 44,14 0,14 0,34" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(-Math.atan2(h, T) * 180 / Math.PI)})" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`; }
    setze(this.stufen, `<path d="${d}V1200H${A[0] - 2 * T}Z" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><polygon points="${A[0]},${r1(Y(A[0]) + 62)} ${B[0]},${r1(Y(B[0]) + 62)} ${B[0]},${r1(Y(B[0]) + 198)} ${A[0]},${r1(Y(A[0]) + 198)}" fill="url(#p31r-r)" stroke="${INK}" stroke-width="7"/>${pf}<path d="${k}" stroke="${INK}" stroke-width="3" fill="none"/>`);
    // Handlauf hinter der Figur, seine Marken laufen mit; oben das Ziel
    const hl = 190; let m = ""; for (let i = 0; i < 12; i++) { const x = A[0] + i * T - s; if (x > A[0] + 6 && x < B[0] - 8) m += `M${r1(x)},${r1(Y(x) - hl - 14)}l-14,28`; }
    setze(this.hinten, `<polygon points="${A[0] - 46},${A[1]} ${A[0] - 46},${A[1] - hl + 20} ${A[0]},${A[1] - hl} ${B[0]},${r1(B[1] - hl)} ${B[0] + 90},${r1(B[1] - hl)} ${B[0] + 90},${r1(B[1])} ${B[0]},${r1(B[1] + 80)} ${A[0]},${A[1] + 80}" fill="${WEISS}"/><path d="M${A[0] - 46},${A[1]}V${A[1] - hl + 30}Q${A[0] - 46},${A[1] - hl} ${A[0]},${A[1] - hl}L${B[0]},${r1(B[1] - hl)}H${B[0] + 60}Q${B[0] + 90},${r1(B[1] - hl)} ${B[0] + 90},${r1(B[1] - hl + 34)}V${r1(B[1])}" fill="none" stroke="${INK}" stroke-width="30" stroke-linejoin="round"/><path d="M${A[0] - 46},${A[1]}V${A[1] - hl + 30}Q${A[0] - 46},${A[1] - hl} ${A[0]},${A[1] - hl}L${B[0]},${r1(B[1] - hl)}H${B[0] + 60}Q${B[0] + 90},${r1(B[1] - hl)} ${B[0] + 90},${r1(B[1] - hl + 34)}V${r1(B[1])}" fill="none" stroke="${WEISS}" stroke-width="17" stroke-linejoin="round"/>${strich(m, 5)}` +
      `<g transform="translate(1740 ${r1(B[1])})">${strich("M0,0V-150", 16)}<rect x="-88" y="-286" width="196" height="150"/>${rechteck(-98, -296, 196, 150, GRUEN, 9)}${haken(0, -222, 104, 20)}</div></g>`.replace("</div>", ""));
    // ein Stapel fährt entgegen
    const lx = B[0] + 60 - v * (f - 12), sicht = lx < B[0] + 50 && lx > A[0] - 60 && f >= 12, ly = Y(Math.max(Math.min(lx, B[0]), A[0])) - 8;
    setze(this.last, sicht ? `<g transform="translate(${r1(lx)} ${r1(ly - 14)})">${[0, 1, 2, 3, 4].map(i => rechteck(-58 + 9 * (i % 2), -24 * (i + 1), 108, 24, WEISS, 6)).join("")}${gesicht(2, -76, 44, { bx: -1, mund: "froh", w: 5 })}</g>` : "");
    // Figur: läuft, holt auf, springt, rutscht zurück
    const SP = 75, X = 800 + 200 * weg(f, 14, 61) + 60 * weg(f, SP, 22) - 260 * weg(f, SP + 22, 50), t = anteil(f, SP, 22), hoch = 4 * 190 * t * (1 - t);
    const a = (f * .8) % 12, q = t > 0 && t < 1 ? ["springt", 0] : f >= 14 && f < SP ? ["froh", a] : ["laeuft", a], y = Y(X) - 14 - hoch;
    setze(this.fig, figur("p31-treppe", ...q)); schiebe(this.fig, X, y);
    const ws = t > 0 && t < 1 ? 16 * Math.sin(t * Math.PI) : 0;
    setze(this.papier, [0, 1, 2].map(i => rechteck(X + 30 + 5 * (i % 2), y - 168 - 24 * i - ws * i, 104, 24, WEISS, 6)).join("") + (f >= SP + 22 && f < SP + 52 ? strich([0, 1, 2].map(i => `M${r1(X - 70 - 26 * i)},${r1(Y(X) - 210 + 60 * i)}l-52,27`).join(""), 7) : ""));
  }
};
Object.assign(EFFEKTE, { p31Wand: wand, p31Umriss: umriss, p31Verhoer: verhoer, p31Spuren: spuren, p31Reihe: reihe, p31Faehrte: faehrte, p31Besprechung: besprechung, p31Reise: reise, p31Zettel: zettel, p31Aufzug: aufzug, p31Rolltreppe: rolltreppe }); }
