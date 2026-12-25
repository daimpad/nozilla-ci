/* ============================================================================
   Paket 14: Hackathons, Plattformen, Web. Zwölf Entwürfe, Prototyp, nicht Teil des CI.
============================================================================ */
"use strict";
{
/* ---- Figurenbilder ------------------------------------------------------
   SPUR["p14-…"][name][i] liegt gepackt vor (quelle.py, klein): hier wieder als SVG. */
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
  if (!fertig.has(s)) fertig.set(s, l[j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(w * (DICK[k.slice(4)] || 1.5))}"`));
  return fertig.get(s);
}
/* Umriss der Figur im Verhältnis zu den Strichen daneben (VIDEO.md: näher heran bis 1,6-fach) */
const DICK = { montag: 1.4, beule: 1.7, kabel: 1.8, 'bau-a': 1.6, 'bau-b': 1.6, 'bau-c': 1.6, popcorn: 2, turm: 1.8, hut: 1.9, bruecke: 1.7, 'ufer-l': 1.7, 'ufer-r': 1.7 };
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.p14 !== svg) { g.p14 = svg; g.innerHTML = svg; } }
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

/* Der Prototyp der Entwürfe 83 und 84: Kasten mit Schirm, teile = wie viele der sechs Stücke schon stehen */
function prototyp(R, L, Z, g, s, raster, teile, hub, schirm, inhalt) {
  const k = (r, l, z, a, b, h, i) => i < teile ? kasten(R + r * g, L + l * g, Z + z * g + (i === teile - 1 ? hub : 0), a * g, b * g, h * g, s, raster, WEISS, WEISS, 5) : "";
  let o = k(0, 0, 0, 1.25, 1.35, 5, 0) + k(0.2, 0.12, 5, 0.85, 1.1, 30, 1) + k(0.35, 0.35, 35, 0.5, 0.55, 8, 2);
  if (teile > 3) { const h = teile === 4 ? hub : 0, a = ipw(R + .6 * g, L + .62 * g, Z + 43 * g + h, s), b = ipw(R + .6 * g, L + .62 * g, Z + 60 * g + h, s); o += strich(`M${ecken([a])}L${ecken([b])}`, 7) + `<circle cx="${r1(b[0])}" cy="${r1(b[1])}" r="${r1(3 * g * s)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; }
  if (teile > 4) o += `<g transform="${ebene(R + 1.05 * g, L + 1.22 * g, Z + 35 * g + (teile === 5 ? hub : 0), s)}"><rect x="${3.2 * g}" y="${3.5 * g}" width="${23 * g}" height="${19 * g}" fill="${schirm}" stroke="${INK}" stroke-width="1.5"/><path d="M${3.4 * g},${26.5 * g}h${9 * g}M${20 * g},${26.5 * g}h${6 * g}" stroke="${INK}" stroke-width="1.6"/>${inhalt ? `<g transform="translate(${14.7 * g} ${13 * g}) scale(${g / 10})">${inhalt}</g>` : ""}</g>`;
  return o;
}

/* ---- 83 Uhr frisst Pizza ------------------------------------------------ */
const uhr = {
  n: 264,
  baue(svg) {
    const s = this.s = MASS["p14-uhr"].s;
    svg.innerHTML = `<defs>${RASTER("p14u-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(20 86)">${szene("p14-uhr", "p14u")}</g>`;
    frei(svg);
    const w = weltIn(svg), vor = ding(svg, "tisch"), P = [4.55, 3.35], t = this.P = [...P, 17];
    this.uhr = neu(w, "", vor);
    this.proto = neu(w, "");
    this.fig = neu(w, "");
    const bein = (r, l) => { const a = ipw(r, l, 14, s), b = ipw(r, l, 0, s); return `M${ecken([a])}L${ecken([b])}`; };
    neu(w, strich(bein(P[0] - .95, P[1] + 1) + bein(P[0] + 1, P[1] + 1) + bein(P[0] + 1, P[1] - .95), 8) + kasten(P[0] - 1.15, P[1] - 1.15, 13, 2.3, 2.3, 4, s, "url(#p14u-r)", WEISS, WEISS, 5));
    this.stuecke = neu(w, "<g></g>".repeat(6)).children;
    // ein Sechstel einer Pizza, Spitze bei (0, 0)
    this.stueck = [...Array(6)].map((_, i) => {
      const a = i * PI2 / 6, p = (q, r) => `${r1(100 * r * Math.cos(a + q * PI2 / 6))},${r1(100 * r * Math.sin(a + q * PI2 / 6))}`;
      return `<path d="M0,0L${p(0, 1)}A100,100 0 0 1 ${p(1, 1)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${p(.02, .84)}A84,84 0 0 1 ${p(.98, .84)}" fill="none" stroke="${INK}" stroke-width="4"/>` +
        [[.3, .62], [.72, .55], [.5, .33]].map(q => { const [x, y] = p(...q).split(","); return `<circle cx="${x}" cy="${y}" r="10" fill="url(#p14u-r)" stroke="${INK}" stroke-width="3"/>`; }).join("");
    });
    this.fo = ipw(8.35, 1.15, 0, s);
  },
  zeige(f) {
    const s = this.s, AB = 18, TAKT = 27, FLUG = 13;
    // Stunden: nach jedem Bissen springt der kleine Zeiger eins weiter, der große läuft einmal herum
    let std = 6, voll = 0, offen = 0, kaut = 0, teile = 0, hub = 0;
    for (let i = 0; i < 6; i++) {
      const a = AB + i * TAKT, biss = a + FLUG;
      std += weg(f, biss + 3, 9); if (f >= biss + 6) { teile = i + 1; hub = 40 * (1 - weg(f, biss + 6, 7)); }
      offen += weg(f, a - 5, 8) - weg(f, biss - 1, 4);
      if (f >= biss + 2 && f < biss + 11) kaut = Math.abs(Math.sin((f - biss) * 0.75));
    }
    const ende = weg(f, 246, 10);                                 // der Prototyp fährt hoch und verschwindet, die Uhr springt zurück
    if (f >= 246) { std = 12 + 6 * ende; }
    offen = Math.max(offen, 0.22 * kaut);
    const satt = f > 192 && f < 246, rulps = f >= 200 && f < 214 ? Math.sin(Math.PI * (f - 200) / 14) : 0;
    const B = 3.1, b = B * 26.83, h = 84, Z = 12, dz = 2.2 * kaut + 3 * rulps, sq = `<path d="M0,0H${r1(b)}V${h}H0Z" fill="none"/>`;
    const r = 0.95, l = 5.35, zg = (w2, len, wd) => strich(`M${r1(b / 2)},33L${r1(b / 2 + len * Math.sin(w2))},${r1(33 - len * Math.cos(w2))}`, wd, ' stroke-linecap="round"');
    const striche = [...Array(12)].map((_, i) => { const a = i * PI2 / 12, q = Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))), R1 = 27 / q * 0.98, R0 = R1 - (i % 3 ? 3.5 : 6); return i === 10 || i === 2 ? "" : `M${r1(b / 2 + R0 * 1.15 * Math.sin(a))},${r1(33 - R0 * Math.cos(a))}L${r1(b / 2 + R1 * 1.15 * Math.sin(a))},${r1(33 - R1 * Math.cos(a))}`; }).join("");
    // Augen auf zwei und zehn Uhr, der Mund sitzt unter dem Zifferblatt
    const zu = satt || kaut > 0, auge = x => zu ? strich(`M${x - 5},${16}q5,${-5} 10,0`, 2) : `<ellipse cx="${x + 1.5 * offen}" cy="${15 + offen}" rx="3.4" ry="4.4"/>`;
    const mh = 1.2 + 14 * offen, mb = 22 - 3 * kaut + 2 * offen, my = 72 - 3 * offen;
    const mund = offen > 0.04 ? `<rect x="${r1(b / 2 - mb)}" y="${r1(my - mh / 2)}" width="${r1(2 * mb)}" height="${r1(mh)}" stroke="${INK}" stroke-width="2"/>${offen > .4 ? `<path d="M${r1(b / 2 - mb + 2)},${r1(my - mh / 2 + 1)}h${r1(2 * mb - 4)}v3.6h${r1(-2 * mb + 4)}Z" fill="${WEISS}"/><path d="M${r1(b / 2 - mb / 3)},${r1(my - mh / 2)}v4.6M${r1(b / 2 + mb / 3)},${r1(my - mh / 2)}v4.6" stroke="${INK}" stroke-width="1.2"/>` : ""}`
      : strich(satt ? `M${r1(b / 2 - 16)},70Q${r1(b / 2)},79 ${r1(b / 2 + 16)},70` : `M${r1(b / 2 - 15)},72h30`, 2.2, ' stroke-linecap="round"');
    const fuss = (q, t) => kasten(q, t, 0, .22, .3, Z, s, "url(#p14u-r)", WEISS, WEISS, 5);
    setze(this.uhr, fuss(.5, 5.0) + fuss(.5, 2.4) + kasten(.4, l - B, Z + dz, .55, B, h, s, "url(#p14u-r)", WEISS, WEISS, 6) + `<g transform="${ebene(r, l, Z + dz + h, s)}">${rechteck(3.5, 3.5, b - 7, h - 7, WEISS, 1.4)}${strich(striche, 1.6)}${mund}${auge(b / 2 - 24)}${auge(b / 2 + 24)}${zg(std * PI2 / 12, 14, 3.4)}${zg(std * PI2, 21, 2)}<circle cx="${r1(b / 2)}" cy="33" r="2.8"/></g>`);
    // Stücke: liegen auf dem Tisch, fliegen in den Mund, am Ende fällt eine neue Pizza herein
    const [px, py] = ipw(...this.P, s), g = s * 24 * 1.0 / 100, m = ipw(r, l - B / 2, Z + 14, s), neuDa = f >= 226;
    [...this.stuecke].forEach((el, i) => {
      const a = AB + i * TAKT, u = neuDa ? 0 : anteil(f, a, FLUG), ff = neuDa ? 560 * (1 - Math.pow(anteil(f, 226, 12), 2)) + 26 * Math.abs(feder(f, 238, 9)) : 0;
      zeig(el, u < 1);
      if (u >= 1) return;
      setze(el, this.stueck[i]);
      const kl = 1 - 0.35 * u, dreh = 200 * u, x = mische(px, m[0], u), y = mische(py, m[1], u) - 4 * 120 * u * (1 - u) - ff;
      el.setAttribute("transform", `matrix(${(g * kl).toFixed(3)} ${(g * .5 * kl).toFixed(3)} ${(-g * kl).toFixed(3)} ${(g * .5 * kl).toFixed(3)} ${r1(x)} ${r1(y)}) rotate(${r1(dreh)} ${r1(55 * Math.cos((i + .5) * PI2 / 6) * u)} ${r1(55 * Math.sin((i + .5) * PI2 / 6) * u)})`);
    });
    // Bauen: sechs Schritte, dann leuchtet der Schirm
    const fertig = teile >= 6, weg2 = f >= 240 ? 700 * Math.pow(anteil(f, 240, 14), 2) : 0;
    const flamme = f >= 238 && f < 256 ? (() => { const [x, y] = ipw(6.5, 1.45, 24 + weg2 / s - 2, s); return strahlen(x, y, 20, 90, 5, .9, 2.24, 9); })() : "";
    setze(this.proto, f >= 254 ? "" : flamme + prototyp(5.95, .82, 24 + weg2 / s, .95, s, "url(#p14u-r)", Math.min(teile, 5), teile < 6 ? hub : 0, fertig ? GRUEN : WEISS, fertig ? haken(0, 5, 120, 22) : teile > 4 ? strich("M-70,-30h140M-70,20h90", 14) : ""));
    const K = "p14-uhr", q = (f - AB - FLUG - 2) % TAKT, baut = f >= AB + FLUG && f < 180;
    setze(this.fig, f >= 184 && f < 236 ? figur(K, "jubel", f < 224 ? (f - 184) / 2 : (236 - f) / 2) : baut && q < 14 ? figur(K, "baut", q < 7 ? q / 1.6 : (14 - q) / 1.6) : figur(K, "steht"));
    schiebe(this.fig, this.fo[0], this.fo[1] - (f >= 190 && f < 214 ? 26 * Math.abs(Math.sin((f - 190) * Math.PI / 12)) : 0));
  }
};

/* ---- 84 Prototyp am Montag ---------------------------------------------- */
const montag = {
  n: 252,
  baue(svg) {
    const s = this.s = MASS["p14-montag"].s;
    svg.innerHTML = `<defs>${RASTER("p14m-r")}<pattern id="p14m-d" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.7"/><circle cx="6" cy="6" r="1.7"/></pattern></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(0 100)">${szene("p14-montag", "p14m")}</g><path d="M0,0H1920V1080H0ZM1420,0L1610,0L1250,560L960,690L700,560L800,430Z" fill-rule="evenodd" fill="url(#p14m-d)"/>`;
    frei(svg);
    this.nacht = svg.lastChild;
    const w = this.w = weltIn(svg);
    this.kb = neu(w, "<g></g>".repeat(70), ding(svg, "tisch")).children; this.a = neu(w, "", null); this.p = neu(w, ""); this.b = neu(w, ""); this.kv = neu(w, "<g></g>".repeat(70)).children;
    this.oa = ipw(2.9, 5.0, 0, s); this.ob = ipw(5.9, 2.5, 0, s);
    this.k = [...Array(70)].map((_, i) => {
      let r = .3 + 6.4 * zufall(i + 3), l = .3 + 5.4 * zufall(i + 90);
      if (r > 2.2 && r < 4.8 && l > 2 && l < 3.7) l += 1.8;
      const [x, y] = ipw(r, l, 0, s), g = 11 + 7 * zufall(i + 50);
      return { x, y, ab: -10 + 52 * zufall(i + 7), v: r + l, bild: `<rect x="${r1(-g)}" y="${r1(-g / 2)}" width="${r1(2 * g)}" height="${r1(g)}" fill="${i % 3 ? WEISS : "url(#p14m-r)"}" stroke="${INK}" stroke-width="4"/>` };
    });
    this.k.forEach((k, i) => { this.kb[i].innerHTML = this.kv[i].innerHTML = k.bild; });
  },
  zeige(f) {
    const s = this.s, AUS = 96, dunkel = f >= AUS, i0 = 69;
    zeig(this.nacht, dunkel);
    this.k.forEach((k, i) => {
      // eins fällt erst, als alle weg sind, und landet auf dem Prototyp
      const letzt = i === i0, u = letzt ? anteil(f, 150, 46) : anteil(f, k.ab, 50 + 12 * zufall(i + 20)), da = u > 0, liegt = u >= 1;
      const ziel = letzt ? ipw(3.4, 2.95, 24 + 1.45 * 43, s) : [k.x, k.y];
      zeig(this.kb[i], da && liegt && !letzt); zeig(this.kv[i], da && (!liegt || letzt));
      const y = mische(-420, ziel[1], u), x = ziel[0] + (1 - u) * 90 * Math.sin(u * 9 + i), d = liegt ? (letzt ? 0 : 0) : 200 * u + i * 40;
      const lage = liegt ? "matrix(.9 .3 -.7 .4 0 0)" : `rotate(${r1(letzt ? 40 * Math.sin(u * 14) : d)}) scale(1 ${(letzt ? 1 : Math.cos(u * 22 + i)).toFixed(2)})`;
      const g = liegt && !letzt ? this.kb[i] : this.kv[i]; schiebe(g, x, y, " " + lage);
    });
    // Jubel, solange das Licht brennt
    const Q = (k, ph) => { const t = (f + ph) % 24, auf = t < 12 ? t / 2 : (24 - t) / 2; return f < 12 ? figur(k, "jubel", f / 2) : figur(k, "klatscht", Math.min(auf, 4)); };
    zeig(this.a, !dunkel); zeig(this.b, !dunkel);
    if (!dunkel) {
      setze(this.a, Q("p14-montag-a", 0)); setze(this.b, Q("p14-montag-b", 11));
      schiebe(this.a, this.oa[0], this.oa[1] - 30 * Math.abs(Math.sin(f * Math.PI / 16))); schiebe(this.b, this.ob[0], this.ob[1] - 30 * Math.abs(Math.sin((f + 7) * Math.PI / 16)));
    }
    // Der Prototyp: strahlt, dann sinkt er in sich zusammen, sieht sich um und bekommt den letzten Schnipsel auf den Kopf
    const hopp = dunkel ? 0 : 5 * Math.abs(Math.sin(f * Math.PI / 12)), sinkt = weg(f, 206, 16), blick = f < AUS + 14 ? 0 : -weg(f, AUS + 14, 8) + 2 * weg(f, AUS + 32, 10) - weg(f, 146, 8);
    const zwinker = [6, 40, 116, 138, 200, 232].some(q => f >= q && f < q + 4) ? 1 : 0, g = 1.45 * 1;
    const ge = gesicht(0, -26, 105, dunkel ? { bx: blick, by: f >= 150 && f < 196 ? -1 : .5 + .5 * sinkt, zu: zwinker, brau: -1, mund: f < AUS + 12 ? "o" : "traurig" } : { by: 0, zu: zwinker, mund: "lachen" });
    const R = 2.6, L = 2.05, Z = 24 + hopp, m = ipw(R + 1, L + .9, Z + 34, s), strahl = !dunkel && f % 20 < 14;
    const fall = weg(f, 206, 16) * 0;
    setze(this.p, (strahl ? strahlen(m[0], m[1] - 20, 200, 262, 7, Math.PI * 1.12, Math.PI * 1.88, 9) : "") + prototyp(R, L, Z + fall, g, s, "url(#p14m-r)", 5, 0, dunkel ? WEISS : GRUEN, ge));
    if (f >= 196) { const p = ipw(3.4, 2.95, 24 + 1.45 * 60, s); schiebe(this.kv[i0], p[0], p[1] - 8 - Math.abs(feder(f, 196, 9, 14)), " rotate(-14)"); }
  }
};

/* ---- 85 Brücke ohne Ufer ------------------------------------------------ */
const bruecke = {
  n: 270,
  baue(svg) {
    const D = this.D = 600, seil = [];
    for (const [x0, x1, y0, y1] of [[470, 690, D - 6, 220], [1230, 1450, 220, D - 6]]) seil.push(`M${x0},${y0}Q${(x0 + x1) / 2 + (y0 > y1 ? 60 : -60)},${(y0 + y1) / 2 + 50} ${x1},${y1}`);
    const haupt = x => 220 + 230 * (1 - Math.pow((x - 960) / 270, 2));
    let hae = "", wimpel = "";
    for (let x = 735; x <= 1186; x += 45) hae += `M${x},${r1(haupt(x))}V${D}`;
    for (let x = 712; x < 1200; x += 45) { const a = haupt(x), b = haupt(x + 30); wimpel += `<polygon points="${x},${r1(a)} ${x + 30},${r1(b)} ${x + 15},${r1((a + b) / 2 + 40)}" fill="${WEISS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`; }
    const turm = x => rechteck(x - 26, 210, 52, 660 - 270, WEISS, 6) + `<rect x="${x - 26}" y="210" width="16" height="390" fill="url(#p14b-r)" stroke="${INK}" stroke-width="4"/>` + rechteck(x - 38, 190, 76, 26, WEISS, 6) + rechteck(x - 34, 420, 68, 18, WEISS, 5);
    const ufer = (x, q) => `<polygon points="${x},${D} ${x - q * 40},${D + 90} ${x - q * 10},${D + 210} ${x - q * 60},${D + 330} ${x - q * 30},1400 ${x - q * 900},1400 ${x - q * 900},${D}" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><polygon points="${x},${D} ${x - q * 40},${D + 90} ${x - q * 10},${D + 210} ${x - q * 60},${D + 330} ${x - q * 30},1400 ${x - q * 90},1400 ${x - q * 110},${D + 330} ${x - q * 60},${D + 200} ${x - q * 85},${D + 90} ${x - q * 50},${D}" fill="url(#p14b-r)" stroke="${INK}" stroke-width="4"/>` + strich(`M${x - q * 90},${D - 4}l-8,-26M${x - q * 82},${D - 4}l10,-20M${x - q * 250},${D - 4}l-8,-22`, 5);
    let wellen = ""; for (let i = 0; i < 26; i++) { const x = 240 + 1440 * zufall(i), y = 940 + 34 * (i % 6); wellen += `M${r1(x)},${y}q18,-14 36,0t36,0`; }
    svg.innerHTML = `<defs>${RASTER("p14b-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g>${strich(wellen, 5)}${ufer(230, 1)}${ufer(1690, -1)}
      <polygon points="880,${D + 40} 1040,${D + 40} 1080,1400 840,1400" fill="${WEISS}" stroke="${INK}" stroke-width="7"/><polygon points="880,${D + 40} 930,${D + 40} 912,1400 840,1400" fill="url(#p14b-r)" stroke="${INK}" stroke-width="4"/>
      ${strich(hae, 3)}${strich(seil.join("") + `M690,220Q960,${220 + 460} 1230,220`, 8)}<g>${wimpel}</g>${turm(690)}${turm(1230)}<g></g>${rechteck(460, D, 1000, 40, WEISS, 7)}${strich(`M460,${D + 14}H1460`, 4)}<g></g><g></g><g></g><g></g><g></g><g></g></g>`;
    const g = this.welt = svg.children[2], q = [...g.children].filter(x => x.tagName === "g");
    [this.wimpel, this.fahnen, this.mitte, this.band, this.sch, this.li, this.re, this.kon] = q;
    this.kon.innerHTML = [...Array(36)].map((_, i) => `<rect x="-7" y="-4" width="14" height="8" fill="${i % 2 ? WEISS : INK}" stroke="${INK}" stroke-width="3"/>`).join("");
  },
  zeige(f) {
    const D = this.D, SCHNITT = 34, u = weg(f, 74, 34) - weg(f, 236, 28), k = mische(1.75, 1, u), cx = 960, cy = mische(445, 540, u);
    this.welt.setAttribute("transform", `translate(${r1(960 - cx * k)} ${r1(540 - cy * k)}) scale(${k.toFixed(4)})`);
    const fl = x => { const a = f * PI2 / 30, w = q => r1(8 * Math.sin(a + q)); return strich(`M${x},190V108`, 6) + `<path d="M${x},110q22,${w(0)} 44,${w(1)}t44,${w(2)}v42q-22,${w(2.6)} -44,${w(1.6)}t-44,${w(.6)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; };
    setze(this.fahnen, fl(690) + fl(1230));
    const K = "p14-bruecke", x = 920;
    let q;
    if (f < 12) q = ["steht", 0]; else if (f < SCHNITT + 8) q = ["hebt", (f - 12) / 2]; else if (f < 86) q = ["jubel", (f - SCHNITT - 8) / 2]; else if (f < 98) q = ["jubel", 5 - (f - 86) / 3];
    else if (f < 106) q = ["steht", 0]; else if (f < 128) q = ["schaut", 0]; else if (f < 150) q = ["schaut", 1]; else if (f < 176) q = ["schaut", 2]; else if (f < 206) q = ["zuckt", (f - 176) / 2]; else if (f < 216) q = ["zuckt", 4 - (f - 206) / 2]; else q = ["steht", 0];
    setze(this.mitte, figur(K, ...q)); schiebe(this.mitte, x, D - 4 - (f >= 50 && f < 82 ? 22 * Math.abs(Math.sin((f - 50) * Math.PI / 16)) : 0));
    // grünes Band zwischen zwei Pfosten: hängt, wird durchtrennt, die Enden fallen
    const t = anteil(f, SCHNITT, 14), a0 = f >= 250 ? 0 : t * t, y = D - 92, X0 = 770, X1 = 1150, C = 1000, ge = f >= SCHNITT && f < 250;
    const ende = (px, len, r) => { const w = a0 * 1.45 + (ge ? feder(f, SCHNITT + 14, 16, .25) : 0), ex = px + r * len * Math.cos(w), ey = y + Math.min(len * Math.sin(w), 84); return `M${px},${y}Q${r1((px + ex) / 2)},${r1((y + ey) / 2 + 12)} ${r1(ex)},${r1(ey)}`; };
    const d = ge ? ende(X0, C - X0, 1) + ende(X1, X1 - C, -1) : `M${X0},${y}Q960,${y + 16} ${X1},${y}`, sichtbar = f < 240 || f >= 250;
    setze(this.band, [X0, X1].map(p => rechteck(p - 9, D - 118, 18, 118, WEISS, 5) + `<circle cx="${p}" cy="${D - 126}" r="13" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`).join("") + (sichtbar ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="30"/><path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="21"/>` : ""));
    // Schere in der Hand
    const da = f >= 14 && f < SCHNITT + 10, w = 24 * (1 - weg(f, SCHNITT - 5, 5)) * (f < SCHNITT + 4 ? 1 : 0) + 2;
    zeig(this.sch, da);
    const kl = q2 => `<g transform="rotate(${r1(q2 * w)})"><path d="M0,${-6 * q2}L62,0L0,${7 * q2}Z" fill="${WEISS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="-20" cy="${13 * q2}" r="12" fill="none" stroke="${INK}" stroke-width="6"/></g>`;
    if (da) { setze(this.sch, kl(1) + kl(-1) + `<circle r="4"/>`); schiebe(this.sch, 990 - 26 * (1 - weg(f, 20, 8)), y + 6 + 30 * (1 - weg(f, 16, 10)), " rotate(-6) scale(1.5)"); }
    // die Leute am Ufer sehen erst, als das Bild weit wird, was fehlt
    const L = f < 112 ? ["steht", 0] : f < 160 ? ["winkt", f < 122 ? (f - 112) / 2 : 3 + Math.abs(Math.sin((f - 122) * .3))] : f < 172 ? ["winkt", 4 - (f - 160) / 2.5] : f < 196 ? ["beugt", (f - 172) / 2] : f < 206 ? ["beugt", 4 - (f - 196) / 2] : f < 236 ? ["zuckt", (f - 206) / 2] : ["steht", 0];
    const R = f < 122 ? ["steht", 0] : f < 158 ? ["beugt", (f - 122) / 2] : f < 168 ? ["beugt", 4 - (f - 158) / 2] : f < 200 ? ["zuckt", (f - 168) / 2] : f < 210 ? ["zuckt", 4 - (f - 200) / 2] : ["steht", 0];
    setze(this.li, figur("p14-ufer-l", ...L)); schiebe(this.li, 130, D - 2); setze(this.re, figur("p14-ufer-r", ...R)); schiebe(this.re, 1795, D - 2);
    [...this.kon.children].forEach((g, i) => { const v = anteil(f, SCHNITT + 4 + 6 * zufall(i), 46 + 30 * zufall(i + 4)), px = 960 + (zufall(i + 9) - .5) * 620 * Math.pow(v, .5), py = 500 - 720 * v * (1 - v) * (.6 + zufall(i + 40)) * .9 + 700 * v * v * v; zeig(g, v > 0 && v < 1); g.setAttribute("transform", `translate(${r1(px)} ${r1(py)}) rotate(${r1(400 * v + 30 * i)})`); });
  }
};

/* ---- 86 Vorne hui, hinten Kabel ------------------------------------------ */
const kabel = {
  n: 264,
  baue(svg) {
    const [x, y, b, h] = this.F = [-540, 110, 1080, 690], u = y + h;
    svg.innerHTML = `<defs>${RASTER("p14k-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g></g><g></g>`;
    [this.kante, this.vorn, this.hinten] = svg.querySelectorAll("svg > g");
    // Vorderseite: aufgeräumte Startseite
    this.vorn.innerHTML = `${rechteck(x, y, b, h, WEISS, 8)}${strich(`M${x},${y + 60}h${b}M${x + 24},${y + 22}h${b - 110}M${x + 24},${y + 40}h${b - 110}`, 5)}${rechteck(x + b - 50, y + 12, 36, 36, WEISS, 5)}${kreuz(x + b - 32, y + 30, 18, 5)}
      ${rechteck(x + 60, y + 120, 440, 330, PAPIER, 6)}<circle cx="${x + 380}" cy="${y + 215}" r="42" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><path d="M${x + 60},${y + 450}L${x + 200},${y + 260}L${x + 300},${y + 370}L${x + 360},${y + 320}L${x + 500},${y + 450}Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
      ${strich(`M${x + 570},${y + 150}h420M${x + 570},${y + 205}h300`, 30)}${strich(`M${x + 570},${y + 275}h430M${x + 570},${y + 315}h390M${x + 570},${y + 355}h410`, 10)}
      <rect x="${x + 580}" y="${y + 400}" width="240" height="90"/><g></g>${[0, 1, 2].map(i => rechteck(x + 60 + 330 * i, y + 540, 300, 90, WEISS, 5) + strich(`M${x + 84 + 330 * i},${y + 570}h180M${x + 84 + 330 * i},${y + 600}h120`, 8)).join("")}<g></g>`;
    this.knopf = [...this.vorn.children].filter(q => q.tagName === "g")[0]; this.glanz = [...this.vorn.children].filter(q => q.tagName === "g")[1];
    this.O = [-215, u - 34];                                     // Fußpunkt der Figur auf dem Rad
    this.hinten.innerHTML = `${rechteck(x, y, b, h, WEISS, 8)}${rechteck(x + 34, y + 34, b - 68, h - 68, PAPIER, 6)}${strich(`M${x + 34},${y + 34}L${x + 200},${y + 34}L${x + 34},${y + 200}ZM${x + b - 34},${y + 34}h-166L${x + b - 34},${y + 200}Z`, 6)}<g></g><g></g><g></g><g></g>`;
    [this.kabel, this.rad, this.fig, this.lampe] = [...this.hinten.children].filter(q => q.tagName === "g");
  },
  zeige(f) {
    const dreh = Math.PI * (weg(f, 46, 34) + weg(f, 224, 34)), c = Math.cos(dreh), sn = Math.abs(Math.sin(dreh)), [x, y, b, h] = this.F, hinten = c < 0, D = 74;
    const ab = Math.abs(c), B = b * ab, S = D * sn, links = 960 - (B + S) / 2;
    zeig(this.vorn, !hinten); zeig(this.hinten, hinten);
    (hinten ? this.hinten : this.vorn).setAttribute("transform", `translate(${r1(links + B / 2)} 0) scale(${Math.max(ab, .002).toFixed(4)} 1)`);
    setze(this.kante, `<rect x="${r1(links + 14)}" y="${y + 14}" width="${r1(B + S)}" height="${h}"/>` + (S > 1 ? `<rect x="${r1(links + B)}" y="${y}" width="${r1(S)}" height="${h}" fill="url(#p14k-r)" stroke="${INK}" stroke-width="8"/>` : ""));
    // Kraft: erst Tempo, dann lässt sie nach, der Strom flackert zweimal, dann wieder Tempo
    const T0 = 92, T1 = 138, T2 = 176; let ph = 0;
    ph = f * .48; if (f > T1) ph = T1 * .48 + (f < T2 ? 16 * .48 * (1 - Math.exp(-(f - T1) / 16)) : 16 * .48 * (1 - Math.exp(-(T2 - T1) / 16)) + (f - T2) * .62);
    const matt = f >= T1 + 8 && f < T2, an = !(f >= T1 + 20 && f < T2 + 10);
    const K = "p14-kabel", i = ((Math.round(ph / PI2 * 16) % 16) + 16) % 16, [ox, oy] = this.O, z = 2 * 1.22;
    setze(this.knopf, rechteck(x + 570, y + 390, 240, 90, GRUEN, 7) + haken(x + 690, y + 434, 62, 14));
    const gl = (gx, gy, g) => `<path d="M${gx},${gy - g}L${gx + g * .22},${gy - g * .22}L${gx + g},${gy}L${gx + g * .22},${gy + g * .22}L${gx},${gy + g}L${gx - g * .22},${gy + g * .22}L${gx - g},${gy}L${gx - g * .22},${gy - g * .22}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`, p = q => { const t = ((f + q) % 44) / 20; return t < 1 ? Math.sin(Math.PI * t) : 0; };
    setze(this.glanz, [[x + 505, y + 120, 46, 0], [x + 1000, y + 120, 40, 16], [x + 830, y + 400, 38, 30]].map(q => p(q[3]) > .05 ? gl(q[0], q[1], q[2] * p(q[3])) : "").join(""));
    if (!hinten) return;
    setze(this.fig, figur(K, matt ? "matt" : f >= T2 + 16 ? "froh" : "tritt", i)); schiebe(this.fig, ox, oy, ` scale(1.22)`);
    // Rad mit Rahmen, Kurbel und Riemen zum Schwungrad
    const kx = ox + 14.7 * z, ky = oy - 14.4 * z, wx = 60, wy = oy - 104, R = 92, a = ph, k2 = q => [kx + 8 * z * Math.cos(ph + q), ky + 6 * z * Math.sin(ph + q) * 1.2];
    const sp = [0, 1, 2, 3, 4, 5].map(j => `M${wx},${wy}L${r1(wx + (R - 12) * Math.cos(a * .8 + j * PI2 / 6))},${r1(wy + (R - 12) * Math.sin(a * .8 + j * PI2 / 6))}`).join("");
    setze(this.rad, strich(`M${ox - 60},${oy + 8}H${wx + 60}M${kx},${ky}L${ox - 8},${oy - 100}M${ox - 46},${oy - 108}h78M${kx},${ky}L${wx},${wy}M${kx},${ky}L${ox - 40},${oy + 8}M${wx},${wy}L${wx},${oy + 8}M${wx},${wy}L${ox + 132},${oy - 176}h-34`, 14, ' stroke-linejoin="round"') +
      `<circle cx="${wx}" cy="${wy}" r="${R}" fill="${WEISS}" stroke="${INK}" stroke-width="16"/>${strich(sp, 5)}<circle cx="${wx}" cy="${wy}" r="14"/><circle cx="${r1(kx)}" cy="${r1(ky)}" r="24" fill="${WEISS}" stroke="${INK}" stroke-width="9"/>${strich(`M${ecken([k2(0)])}L${ecken([k2(Math.PI)])}`, 9)}${strich(`M${r1(kx)},${r1(ky - 24)}L${wx},${wy - 26}M${r1(kx)},${r1(ky + 24)}L${wx},${wy + 26}`, 5, ` stroke-dasharray="12 7" stroke-dashoffset="${r1(-ph * 24)}"`)}`);
    // Kabelgewirr: vom Schwungrad zum Kasten und hinter jedes Stück der Seite
    const zt = an ? 3 * Math.sin(f * .9) : 0, gx = 250, gy = y + 330;
    setze(this.kabel, strich(`M${wx},${wy}C${wx + 150},${wy + 60 + zt} ${gx - 60},${gy + 240} ${gx + 40},${gy + 110}`, 9) +
      strich(`M${gx},${gy}C${gx - 160},${gy - 60} ${gx - 60},${gy - 220 + zt} ${gx - 230},${gy - 130}S${gx - 420},${gy - 270} ${gx - 520},${gy - 190}S-420,${gy - 60} -470,${gy - 180}M${gx + 60},${gy}C${gx + 20},${gy - 130} ${gx - 130},${gy - 20} ${gx - 170},${gy - 150}S${gx + 60},${gy - 270} ${gx + 90},${gy - 190}S${gx - 60},${gy - 60} ${gx - 330},${gy - 230}`, 7) +
      strich(`M${gx + 130},${gy + 60}C${gx + 230},${gy + 100} ${gx + 210},${gy + 240} ${gx + 150},${gy + 270}S${gx + 40},${gy + 220} ${gx + 10},${gy + 300}`, 7) + rechteck(gx - 30, gy, 160, 120, WEISS, 7) + strich(`M${gx - 6},${gy + 26}h60M${gx - 6},${gy + 48}h40`, 7) + (an && f % 16 < 9 ? strich(`M${gx + 86},${gy + 26}l-18,34h26l-18,34`, 8, ' stroke-linejoin="round"') : "") +
      // Klebeband und Büroklammern halten den Rest
      [[-470, gy - 176, 12], [gx - 238, gy - 128, -20], [gx - 330, gy - 230, 30]].map(q => `<g transform="translate(${q[0]} ${q[1]}) rotate(${q[2]})">${rechteck(-44, -17, 88, 34, WEISS, 5)}${strich("M-28,-17v34M28,-17v34", 3)}</g>`).join(""));
    // Lampe hinter dem Knopf der Vorderseite
    const lx = 340, ly = y + 200;
    setze(this.lampe, strich(`M${lx},${ly + 58}v70`, 8) + `<circle cx="${lx}" cy="${ly}" r="46" fill="${an ? GRUEN : WEISS}" stroke="${INK}" stroke-width="7"/>` + rechteck(lx - 22, ly + 42, 44, 28, WEISS, 6) + (an && f % 24 < 17 ? strahlen(lx, ly, 62, 88, 7, Math.PI * .85, Math.PI * 2.15, 8) : "") + (matt ? [0, 1].map(j => { const t = ((f - T1) / 18 + j / 2) % 1; return `<path d="M${r1(ox + 34 - 50 * t - 20 * j)},${r1(oy - 330 + 60 * t * t * 3)}q-9,16 0,20q9,-4 0,-20Z" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`; }).join("") : ""));
  }
};

/* ---- 87 Baustelle im Browser --------------------------------------------- */
const baustelle = {
  n: 276,
  baue(svg) {
    const B = this.B = 850;
    svg.innerHTML = `<defs>${RASTER("p14w-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${fenster(220, 60, 1480, 800, 62)}
      <path d="M560,320h800M560,390h690" stroke="${INK}" stroke-width="5" stroke-dasharray="14 12"/>
      <rect x="640" y="190" width="640" height="116" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="18 13"/>
      ${rechteck(1450, 540, 210, 150, WEISS, 6)}<circle cx="1600" cy="590" r="18" fill="none" stroke="${INK}" stroke-width="5"/>${strich("M1450,690l70,-90l50,56l24,-22l66,56", 5)}${rechteck(1450, 690, 210, 164, WEISS, 6)}${strich("M1476,730h150M1476,764h120M1476,798h140", 9)}
      <g></g><g></g><g></g><g></g><g></g>`;
    [this.seil, this.balken, this.a, this.b, this.c] = [...svg.children].filter(q => q.tagName === "g").slice(-5);
    this.stueck = `<rect x="12" y="-46" width="640" height="116"/>${rechteck(0, -58, 640, 116, WEISS, 7)}<path d="M44,-14h430M44,26h300" stroke="${INK}" stroke-width="26"/><circle cx="24" cy="-34" r="7"/><circle cx="616" cy="-34" r="7"/>`;
  },
  zeige(f) {
    const B = this.B, U = 606, O = 248, X0 = 640, X1 = 1280, REISST = 86, FASST = 184;
    // drei Züge am Seil, am Ende lässt es in einem Zug nach
    let hoch = 0, zug = 0;
    for (const a of [12, 34, 56]) { hoch += weg(f, a, 16) / 3; if (f >= a - 6 && f < a + 16) zug = f < a ? 1 - (f - a + 6) / 6 : weg(f, a, 14); }
    if (f >= 72) zug = 1;
    const ab = haus(anteil(f, 232, 34)); hoch -= ab; if (f >= 232) zug = 1 - ab;
    const y = mische(U, O, hoch), haengt = f >= REISST && f < FASST, t = f - REISST;
    let w = 0;
    if (haengt) w = 19 + 15 * Math.exp(-t / 13) * -Math.cos(t * .3) + 2.2 * Math.sin(t * .22) * anteil(t, 20, 20);
    if (f >= 166) w = haengt ? mische(w, 25, weg(f, 166, 8)) * (1 - Math.pow(anteil(f, 174, 10), 2)) : 0;
    if (f < REISST + 6 && haengt) w = 34 * Math.pow(t / 9, 2);
    if (f >= FASST) w = -feder(f, FASST, 12, 3);
    const rad = w * Math.PI / 180, pt = (dx, dy) => [X0 + 24 + (dx - 24) * Math.cos(rad) - dy * Math.sin(rad), y - 34 + (dx - 24) * Math.sin(rad) + dy * Math.cos(rad)];
    // Balken dreht sich um den linken Haken
    schiebe(this.balken, X0, y, ` rotate(${r1(w)} 24 -34)`); setze(this.balken, this.stueck);
    const [hx, hy] = pt(616, 0), rolle = 142, z = 1.35 * 1.44, ax = 400;
    const hand = [ax + mische(38, 26, zug), B - mische(150, 90, zug)], los = haengt;
    const ro = x => `<circle cx="${x}" cy="${rolle}" r="17" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><circle cx="${x}" cy="${rolle}" r="4"/>`;
    const lose = los ? `M1256,${rolle}q${r1(16 * Math.sin(t * .3) * Math.exp(-t / 26))},50 ${r1(26 * Math.sin(t * .3) * Math.exp(-t / 26))},96` : `M1256,${rolle}L${r1(hx)},${r1(hy)}`;
    setze(this.seil, strich(`M${X0 + 24},${r1(y - 34)}V${rolle}M${ecken([hand])}L430,${rolle - 14}M430,${rolle - 17}H1256${lose}M${ecken([hand])}q-34,60 6,${r1(B - hand[1] - 30)}t60,24`, 6) + ro(430) + ro(X0 + 24) + ro(1256) + (f >= REISST && f < REISST + 9 ? strahlen(1256, 214, 26, 70, 7, 0, PI2 * .86, 8) : f >= FASST && f < FASST + 10 ? strahlen(1256, 214, 34, 82, 8, 0, PI2 * .875, 8) : ""));
    // ziehende Person
    setze(this.a, f >= REISST && f < REISST + 26 ? figur("p14-bau-a", "schreck") : figur("p14-bau-a", "zieht", zug * 6.9)); schiebe(this.a, ax, B - 2);
    // hängende Person: Hände am rechten Ende, der Körper pendelt nach
    const [cx, cy] = pt(570, 92), pend = haengt ? 17 * Math.sin(t * .24 - .6) * anteil(t, 0, 10) : feder(f, FASST, 26, 12), hd = 91 * z;
    const amBoden = cy + hd >= B - 6;
    let c = ["ruhig", 0];
    if (amBoden && (f < 14 || f > 262)) c = ["haelt", 3]; else if (haengt) c = ["haengt", (Math.sin(t * .42) + 1) * 2.99]; else if (hoch < .9) c = ["haengt", 2];
    setze(this.c, figur("p14-bau-c", ...c)); schiebe(this.c, cx, Math.min(cy + hd, B - 2), ` rotate(${r1(amBoden ? 0 : pend)} 0 ${r1(-hd)})`);
    // die dritte läuft mit offenen Armen hin und her
    let b = ["steht", 0], bx = 1380, sp = 1;
    if (f >= 92 && f < 172) { const u = anteil(f, 92, 16), wo = f < 108 ? mische(1380, 1230, u) : 1180 + 60 * Math.cos((f - 108) * .1), v = f < 108 ? -1 : -Math.sin((f - 108) * .1); bx = wo; sp = v < 0 ? -1 : 1; b = ["geht", (f * .75) % 12]; }
    else if (f >= 172 && f < 190) { bx = mische(1180 + 60 * Math.cos(6.4), 1340, weg(f, 172, 14)); b = f < 186 ? ["geht", (f * .75) % 12] : ["steht", 0]; }
    else if (f >= 190 && f < 232) { bx = 1340; b = ["jubel", f < 222 ? (f - 190) / 2 : (232 - f) / 2]; } else if (f >= 232) { bx = 1340 + 40 * weg(f, 240, 16); }
    setze(this.b, figur("p14-bau-b", ...b)); schiebe(this.b, bx, B - 2, sp < 0 ? " scale(-1 1)" : "");
  }
};

/* ---- 88 Ein Fehler, zwei neue; als zweite Fassung mit Löchern und Hammer (236) ---- */
const fehler = {
  n: 270, varianten: { wand: "Beulen in der Wand", loecher: "Hammer und Löcher" },
  baue(svg, v) {
    this.v = v === "loecher" ? "loecher" : "wand";
    const k = this.v === "wand" ? "p14f" : "p14g";
    svg.innerHTML = `<defs>${RASTER(k + "-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g></g><g></g><g></g>`;
    [this.g1, this.g2, this.g3, this.g4] = svg.querySelectorAll("svg > g");
    if (this.v === "wand") {
      this.g1.innerHTML = `<rect x="174" y="74" width="1600" height="786"/>${rechteck(160, 60, 1600, 786, WEISS, 8)}<path fill="none" stroke="${INK}" stroke-width="4"/>${strich("M0,850H1920", 7)}`;
      this.netz = this.g1.querySelector("path");
    } else {
      const s = this.s = 4.3; this.o = [960, 190]; schiebe(this.g1, ...this.o); schiebe(this.g2, ...this.o);
      this.loch = []; for (let l = 0; l < 3; l++) for (let r = 0; r < 3; r++) this.loch.push([.75 + 2 * r, .75 + 2 * l]);
      const L = 1.35, P = (...q) => ecken(q.map(x => ipw(...x, s)));
      this.g1.innerHTML = kasten(0, 0, -16, 6.1, 6.1, 16, s, `url(#${k}-r)`, WEISS, WEISS, 7) + this.loch.map(([r, l]) => `<polygon points="${P([r, l, 0], [r + L, l, 0], [r + L, l + L, 0], [r, l + L, 0])}" fill="url(#${k}-r)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><polygon points="${P([r, l, 0], [r + L, l, 0], [r + L, l + .22, 0], [r + .22, l + .22, 0], [r + .22, l + L, 0], [r, l + L, 0])}"/>`).join("");
      this.g2.innerHTML = this.loch.map(([r, l], i) => `<clipPath id="p14g-c${i}"><path d="M${P([r, l + L, 0])}L${P([r + L, l + L, 0])}L${P([r + L, l, 0])}V-900H${ipw(r, l + L, 0, s)[0]}Z"/></clipPath><g clip-path="url(#p14g-c${i})"><g></g></g>`).join("");
      this.kerle = [...this.g2.querySelectorAll(":scope > g > g")];
    }
  },
  zeige(f) { this[this.v](f); },
  wand(f) {
    // [x, y, kommt, geht, Größe]
    const E = 186, L = [[660, 640, 6, 40, 1], [1010, 640, 50, 98, 1], [420, 560, 54, E, .95], [1340, 640, 106, 152, 1], [730, 330, 110, E, 1.05], [1580, 420, 160, E, 1], [1080, 290, 164, E, .9], [1340, 560, 220, 246, 2.1]];
    const A = L.map(([x, y, a, b, g]) => { const hin = f >= a ? weg(f, a, 7) + feder(f, a + 4, 12, .22) : 0, fort = f >= b ? weg(f, b, 6) : 0; return [x, y, Math.max(hin * (1 - fort), 0), 165 * (g > 2 ? 1.75 : g), g]; }).filter(q => q[2] > .01);
    const punkt = (x, y) => { let X = x, Y = y; for (const [cx, cy, a, R] of A) { const d = ((x - cx) ** 2 + (y - cy) ** 2) / (R * R); if (d < 1) { const w = (1 - d) ** 2 * a; X += ((x - cx) * .75 - .16 * R) * w; Y += ((y - cy) * .75 - .24 * R) * w; } } return `${r1(X)},${r1(Y)}`; };
    let d = "";
    for (let x = 260; x < 1760; x += 100) { d += `M${punkt(x, 60)}`; for (let y = 78; y <= 846; y += 24) d += `L${punkt(x, y)}`; }
    for (let y = 146; y < 846; y += 100) { d += `M${punkt(160, y)}`; for (let x = 184; x <= 1760; x += 24) d += `L${punkt(x, y)}`; d += `L1760,${y}`; }
    this.netz.setAttribute("d", d);
    setze(this.g2, A.map(([x, y, a, R]) => {
      const q = R * .86, c = a => [x + q * Math.cos(a), y + q * Math.sin(a)], p = c(-.45), e = c(Math.PI * .5 + .75), m = 1.3 - .28 * Math.min(a, 1);
      return a < .12 ? "" : `<path d="M${ecken([p])}A${r1(q)},${r1(q)} 0 0 1 ${ecken([e])}A${r1(q * m)},${r1(q * m)} 0 0 0 ${ecken([p])}Z" fill="url(#p14f-r)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
    }).join(""));
    const auf = L.find(q => f >= q[2] && f < q[2] + 9), zu = L.slice(0, 7).find(q => f >= q[3] && f < q[3] + 7 && q[3] !== E);
    setze(this.g3, auf && f > auf[2] + 2 ? strahlen(auf[0] - 20, auf[1] - 30, 150 * auf[4], 200 * auf[4], 7, Math.PI * .95, Math.PI * 1.85, 9) : "");
    // Figur
    const K = "p14-beule", y = 905; let q = ["steht", 0], x = 660, sp = 1, dy = 0, g = 1, rot = 0;
    const presst = (a, b) => f < b ? ["drueckt", (f - a) / 1.6] : ["drueckt", 7 - (f - b) / 1.2];
    if (f < 12) q = ["vorn", 0]; else if (f < 18) q = ["vorn", 2]; else if (f < 24) q = ["steht", 0]; else if (f < 50) q = presst(26, 42);
    else if (f < 60) q = ["vorn", 0]; else if (f < 84) { x = mische(660, 1010, anteil(f, 60, 24)); q = ["geht", gang(x - 660, 2.3)]; } else if (f < 108) { x = 1010; q = presst(84, 100); }
    else if (f < 114) { x = 1010; q = ["vorn", 0]; } else if (f < 138) { x = mische(1010, 1340, anteil(f, 114, 24)); q = ["geht", gang(x - 1010, 2.3)]; } else if (f < 162) { x = 1340; q = presst(138, 154); }
    else if (f < 176) { x = 1340; q = ["vorn", f < 169 ? 2 : 0]; if (f >= 172) q = ["lehnt", (f - 172) / 2]; }
    else if (f < 220) { x = 1340; q = f < 196 ? ["lehnt", stufe(5, f, 172)] : ["froh", 0]; dy = f >= 184 && f < 192 ? -14 * Math.sin((f - 184) * Math.PI / 8) : 0; }
    else {
      // die große Beule wirft die Figur im Bogen an den Anfang zurück
      const u = anteil(f, 224, 26); x = mische(1340, 660, u); dy = -4 * 230 * u * (1 - u); rot = -360 * u; g = 1 + .22 * Math.sin(Math.PI * u); q = u < 1 ? ["schreck", 0] : ["vorn", 0];
      if (f >= 250) dy = 0;
    }
    setze(this.g4, figur(K, ...q)); schiebe(this.g4, x, y + dy, ` scale(${(sp * g).toFixed(3)} ${g.toFixed(3)}) rotate(${r1(rot)} 0 -170)`);
  },
  loecher(f) {
    const s = this.s, S = [[4, 6, 38], [1, 46, 82], [6, 50, 240], [3, 90, 126], [8, 94, 240], [2, 134, 170], [7, 138, 240], [0, 176, 240], [5, 180, 240], [4, 190, 240], [1, 194, 240], [3, 198, 240], [2, 202, 240]], schlag = [38, 82, 126, 170];
    const da = {};
    for (const [i, a, b] of S) if (f >= a && f < b + 8) da[i] = [f, a, b];
    this.kerle.forEach((g, i) => {
      const q = da[i]; zeig(g, !!q); if (!q) return;
      const [r, l] = this.loch[i], [, a, b] = q, getroffen = f >= b && b < 240, hoch = 40 * (weg(f, a, 7) + feder(f, a + 5, 10, .18)) * (1 - (getroffen ? weg(f, b, 5) : weg(f, b, 8)));
      const platt = getroffen ? 1 - .5 * weg(f, b, 3) : 1, lacht = f >= 208 && f < 240, h = 38 * platt, z = hoch - 40 + (lacht ? 5 * Math.abs(Math.sin((f + i * 4) * .4)) : 0);
      const E = .2, B = .95, w = B * 26.83;
      setze(g, kasten(r + E, l + E, z, B, B, h, s, "url(#p14g-r)", WEISS, WEISS, 6) + `<g transform="${ebene(r + E + B, l + E + B, z + h, s)}">${gesicht(w / 2, 12 * platt, 14, { zu: getroffen ? 1 : 0, brau: lacht ? null : .6, mund: getroffen ? "o" : lacht ? "lachen" : "froh", bx: f < 200 ? .5 * Math.sin(f * .2 + i) : 0, w: 1.7 })}</g>`);
    });
    // Hammer: Drehpunkt an der Hand rechts, holt aus und trifft
    const ziel = k => { const [r, l] = this.loch[S[k][0]], [x, y] = ipw(r + .67, l + .67, 34, s); return [x + this.o[0], y + this.o[1]]; };
    const orte = [[-20, ...[1500, 420]], ...[0, 1, 3, 5].map((k, j) => [schlag[j] - 22, ...ziel(k)]), [186, 1330, 330], [226, 1500, 420]];
    let x = 1500, y = 420; for (const [a, zx, zy] of orte) { const u = weg(f, a, 14); x = mische(x, zx, u); y = mische(y, zy, u); }
    const k = schlag.find(q => f >= q - 8 && f < q + 14); let w = 42;
    if (k !== undefined) w = f < k - 4 ? 42 + 16 * (f - k + 8) / 4 : f < k ? 58 * (1 - Math.pow((f - k + 4) / 4, 2)) : f < k + 4 ? 0 : 42 * weg(f, k + 4, 10);
    if (f >= 196 && f < 232) w += 7 * Math.sin(f * 1.3);
    const PX = x + 400, PY = y + 40, runter = f >= 196 ? 26 * weg(f, 196, 14) - 26 * weg(f, 228, 14) : 0, tr = k !== undefined && f >= k && f < k + 8;
    setze(this.g3, `<g transform="translate(${r1(PX)} ${r1(PY + runter)}) rotate(${r1(w)})">${zugZ([[40, 0], [-400, 0]], 32)}${rechteck(-470, -118, 124, 212, WEISS, 7)}<rect x="-470" y="-118" width="34" height="212" fill="url(#p14g-r)" stroke="${INK}" stroke-width="5"/>${strich("M-470,-84h124M-470,60h124", 6)}</g>`);
    setze(this.g4, `<g transform="translate(${r1(PX)} ${r1(PY + runter)}) rotate(${r1(w * .35)})">${glied([[26, 24], [1300, 800]], 120)}${[0, 1, 2, 3].map(i => glied([[-34 + 34 * i, -26 - 2 * i], [-26 + 34 * i, 40 - 4 * i]], 34)).join("")}${glied([[70, 44], [2, 48]], 38)}</g>` + (tr ? strahlen(x, y - 10, 90, 150, 9, Math.PI * .9, Math.PI * 2.1, 10) : ""));
  }
};
const zugZ = (p, w) => zug(p, w + 12, INK).replaceAll("round", "square") + zug(p, w, WEISS).replaceAll("round", "square");

/* ---- 113 Ideen als Popcorn ------------------------------------------------ */
const korn = (g, farbe = WEISS, i = 0) => {
  const n = 5 + Math.floor(3 * zufall(i * 3 + 1)), R = 40; let d = "", e = [];
  for (let j = 0; j < n; j++) { const a = j * PI2 / n + i, q = R * (.72 + .46 * zufall(j + 9 * i)); e.push([q * Math.cos(a), q * Math.sin(a)]); }
  d = `M${ecken([e[0]])}` + e.map((_, j) => { const b = e[(j + 1) % n], r = Math.hypot(b[0] - e[j][0], b[1] - e[j][1]) * (.51 + .06 * zufall(j + 4 * i)); return `A${r1(r)},${r1(r)} 0 0 1 ${ecken([b])}`; }).join("");
  return `<g transform="scale(${r1(g * 10) / 10})"><path d="${d}Z" fill="${farbe}" stroke="${INK}" stroke-width="${r1(6 / g)}" stroke-linejoin="round"/><path d="M-20,2q0,-16 15,-18M4,8q12,2 16,-9M-9,18q5,5 11,3" fill="none" stroke="${INK}" stroke-width="${r1(4.5 / g)}" stroke-linecap="round"/></g>`;
};
const popcorn = {
  n: 288,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p14c-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${strich("M0,860H1920", 7)}<g>${"<g></g>".repeat(54)}</g><g></g><g></g><g></g><g></g>`;
    [this.pop, this.topf, this.deckel, this.liegt, this.fig] = svg.querySelectorAll("svg > g");
    this.topf.innerHTML = `${rechteck(310, 800, 470, 60, WEISS, 7)}<rect x="310" y="800" width="60" height="60" fill="url(#p14c-r)" stroke="${INK}" stroke-width="5"/><circle cx="700" cy="830" r="13"/><circle cx="650" cy="830" r="13"/>${strich("M400,790h290", 12)}
      ${strich("M330,590h-54v62h54M760,590h54v62h-54", 16, ' stroke-linejoin="round"')}${rechteck(330, 540, 430, 246, WEISS, 8)}<rect x="330" y="540" width="80" height="246" fill="url(#p14c-r)" stroke="${INK}" stroke-width="6"/>${rechteck(314, 524, 462, 34, WEISS, 7)}`;
    this.deckel.innerHTML = `${rechteck(-40, -96, 80, 34, WEISS, 7)}${rechteck(-12, -66, 24, 22, WEISS, 6)}<path d="M-222,0L-180,-46H180L222,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M-222,0L-180,-46H-110L-138,0Z" fill="url(#p14c-r)" stroke="${INK}" stroke-width="5"/>`;
    this.k = [...this.pop.children].map((g, i) => { g.innerHTML = korn(.85 + .5 * zufall(i + 5), WEISS, i); const r = zufall(i + 60) - .5; return { ab: 62 + i * 1.05, vx: r * 26, vy: -30 - 14 * zufall(i + 80), x: 545 + 300 * (zufall(i + 12) - .5) }; });
  },
  zeige(f) {
    const B = 860;
    // unter dem Deckel ploppt es erst einzeln, dann hebt er ab
    let dy = 0, dw = 0, stoss = null;
    for (const [a, h, w] of [[8, 20, 4], [22, 30, -6], [33, 40, 6], [42, 52, -8], [50, 70, 9]]) { const t = f - a; if (t >= 0 && t < 10) { dy = 4 * h * (t / 10) * (1 - t / 10); dw = w * Math.sin(Math.PI * t / 10); } if (t >= 0 && t < 7) stoss = w; }
    let dx = 0;
    if (f >= 60 && f < 262) { const t = f - 60; dy = 34 * t - .30 * t * t; dx = 3.4 * t; dw = 7 * t; zeig(this.deckel, t < 40); if (t >= 40) dy = 4000; } else zeig(this.deckel, true);
    if (f >= 262) { const u = anteil(f, 262, 12); dy = 640 * (1 - u * u) + 30 * Math.abs(feder(f, 274, 9)); }
    schiebe(this.deckel, 545 + dx, 522 - dy, ` rotate(${r1(dw)})`);
    const ruckelt = f < 116 ? 3 * Math.sin(f * 2.1) * anteil(f, 6, 40) * (1 - anteil(f, 104, 12)) : 0;
    schiebe(this.topf, ruckelt, 0);
    this.k.forEach((k, i) => { const t = f - k.ab, g = this.pop.children[i], x = k.x + k.vx * t, y = 560 + k.vy * t + .85 * t * t; zeig(g, t > 0 && y < 1200 && y > -200); schiebe(g, x, y, ` rotate(${r1(t * k.vx * .8)})`); });
    // drei Körner bleiben liegen: zwei geben nach, eins trägt
    const R = [[1010, 76, 1.5, 0], [1230, 84, 1.9, 0], [1480, 92, 2.5, 1]], TRITT = [160, 190];
    let s = stoss !== null && f < 60 ? strahlen(545 + stoss * 12, 505, 40, 84, 4, Math.PI * 1.2, Math.PI * 1.8, 8) : "";
    const lauf2 = f >= 246 ? 1100 * Math.pow(anteil(f, 246, 28), 1.6) : 0;
    R.forEach(([x, a, g, gruen], i) => {
      const u = anteil(f, a, 26); if (u <= 0 || f >= 276) return;
      const px = mische(545, x, u) + (gruen ? lauf2 : 0), platt = i < 2 ? weg(f, TRITT[i], 6) : 0, fed = u >= 1 ? feder(f, a + 26, 10, .16) : 0, last = gruen ? .1 * weg(f, 214, 4) - .1 * weg(f, 222, 8) : 0;
      const hy = 38 * g, py = mische(480, B - hy, u) - 4 * 330 * u * (1 - u), sy = 1 - .82 * platt - fed - last, sx = 1 + .5 * platt + fed + last, beine = gruen ? weg(f, 236, 8) : 0, hub = 44 * beine;
      if (!gruen && f > 246) { if (f > 262) return; }
      s += (beine > .05 ? laufbeine(px - 36, px + 36, B - hub - 8, hub + 6, f * .75, f >= 246 ? 1 : 0, 1, 12) : "") + `<g transform="translate(${r1(px)} ${r1(u < 1 ? py : B - hub - hy * sy)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) rotate(${r1(u < 1 ? 300 * (1 - u) : 0)})">${korn(g, gruen ? GRUEN : WEISS, i + 1.3)}</g>`;
      if (i < 2 && f >= TRITT[i] && f < TRITT[i] + 9) s += strahlen(px, B - 10, 90 * g * .8, 90 * g * .8 + 46, 2, Math.PI * 1.08, Math.PI * 1.92, 8);
    });
    setze(this.liegt, s);
    // die Figur kommt von rechts hinten herein, prüft Korn für Korn mit dem Fuß und steigt auf das dritte
    const K = "p14-popcorn"; let q, x = 0, y = B, sichtbar = f >= 104 && f < 276;
    const geht = (a, b, x0, x1) => { x = mische(x0, x1, anteil(f, a, b - a)); return ["geht", gang(x - x0, 1.9)]; };
    if (f < 150) q = geht(104, 150, 300, 915); else if (f < 170) { x = 915; q = f < 163 ? ["tritt", (f - 150) / 2.2] : ["huch", 0]; }
    else if (f < 182) q = geht(170, 182, 915, 1112); else if (f < 200) { x = 1112; q = f < 193 ? ["tritt", (f - 182) / 1.8] : ["huch", 0]; }
    else if (f < 206) q = geht(200, 206, 1112, 1230); else {
      const u = anteil(f, 206, 9), top = 2 * 38 * 2.5 - 14; x = mische(1230, 1480, u) + lauf2; y = B - mische(0, top, u) - 4 * 90 * u * (1 - u) - 44 * weg(f, 236, 8) - (f >= 246 ? 8 * Math.abs(Math.sin(f * .75)) : 0);
      q = u < 1 ? ["springt", 0] : f < 224 ? ["schwankt", ((f - 215) / 2) % 4] : f < 246 ? ["stolz", (f - 224) / 2] : ["schwankt", 2 + 2 * Math.sin(f * .4) * .49];
    }
    // vor dem Topf entlang
    zeig(this.fig, sichtbar && x > 300 || f >= 118 && sichtbar);
    setze(this.fig, figur(K, ...q)); schiebe(this.fig, f < 150 ? mische(-120, 915, anteil(f, 104, 46)) : x, y);
  }
};

/* ---- 115 Sprungturm Startseite -------------------------------------------- */
const turm = {
  n: 276,
  baue(svg) {
    const ST = this.ST = 420, N = this.N = 5, OB = this.OB = -ST * N; let s = "";
    // Mast und Leiter, dann je Stufe ein aufgeklapptes Menü, abwechselnd links und rechts
    s += `<rect x="905" y="${OB}" width="14" height="${ST * N}" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><rect x="1001" y="${OB}" width="14" height="${ST * N}" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`;
    let sp = ""; for (let y = -30; y > OB; y -= 52) sp += `M919,${y}h82`; s += strich(sp, 8);
    for (let i = 0; i < N; i++) {
      const y = -ST * i - 330, li = i % 2 === 0, b = 430 - 30 * i, x = li ? 880 - b : 1040, z = 3 + (i % 3);
      s += strich(li ? `M880,${y + 34}h30` : `M1040,${y + 34}h-30`, 12) + `<rect x="${x + 12}" y="${y + 12}" width="${b}" height="${68 * z}"/>` + rechteck(x, y, b, 68 * z, WEISS, 7);
      for (let j = 0; j < z; j++) s += (j ? strich(`M${x},${y + 68 * j}h${b}`, 5) : `<rect x="${x + 3}" y="${y + 3}" width="${b - 6}" height="62" fill="url(#p14s-r)"/>`) + strich(`M${x + 30},${y + 34 + 68 * j}h${Math.round((b - 130) * (.6 + .4 * zufall(i * 5 + j)))}`, 13) + strich(`M${x + b - 52},${y + 20 + 68 * j}l15,14l-15,14`, 7);
    }
    // Brett und Schild
    s += `<g></g>${strich(`M1010,${OB + 40}L1120,${OB + 6}`, 9)}${rechteck(820, OB - 18, 200, 26, WEISS, 7)}` + `<g>${rechteck(846, OB - 300, 14, 284, WEISS, 6)}<rect x="664" y="${OB - 418}" width="260" height="150"/>${rechteck(652, OB - 430, 260, 150, GRUEN, 8)}${strich(`M838,${OB - 314}v-52h-106M770,${OB - 404}l-38,38l38,38`, 17)}</g>`;
    svg.innerHTML = `<defs>${RASTER("p14s-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g>${s}</g><g></g><g></g><g></g>`;
    [this.fern, this.t, this.fig, this.becken, this.spritz] = svg.querySelectorAll("svg > g");
    this.brett = this.t.querySelector("g");
    // kleine Fenster in der Ferne geben das Tempo an
    this.fern.innerHTML = [...Array(16)].map((_, i) => { const x = i % 2 ? 1560 + 170 * zufall(i) : 60 + 170 * zufall(i), y = -i * 155 + 300; return `<rect x="${r1(x)}" y="${y}" width="150" height="100" fill="none" stroke="${INK}" stroke-width="3"/><path d="M${r1(x)},${y + 20}h150M${r1(x + 18)},${y + 45}h90M${r1(x + 18)},${y + 66}h60" stroke="${INK}" stroke-width="3"/>`; }).join("");
  },
  zeige(f) {
    const OB = this.OB, AUF = 116, SPR = 206, TIEF = 238, K = "p14-turm";
    let q, x = 960, y = 0, rot = 0, da = true, biegt = 0;
    if (f < 12) { q = ["klettert", 0]; y = -20; }
    else if (f < AUF) { const u = anteil(f, 12, AUF - 12), e = u * u * (3 - 2 * u); y = -20 + (OB + 20) * e; q = ["klettert", ((-y / 104 * 12) % 12 + 12) % 12]; }
    else {
      y = OB - 18;
      if (f < 122) { x = 950; q = ["schaut", 1]; } else if (f < 146) { x = 950; q = ["schaut", 0]; } else if (f < 168) { x = 950; q = ["zuckt", f < 160 ? (f - 146) / 2 : (168 - f) / 2]; }
      else if (f < 188) { x = mische(950, 1235, anteil(f, 168, 20)); q = ["geht", gang(x - 950, 1.7)]; }
      else if (f < SPR) { x = 1235; const t = (f - 188) / 18; biegt = 46 * Math.sin(t * PI2) * (t < .5 ? .8 : 1.2) * (t < .5 ? 1 : -1) * (t < .5 ? 1 : -.4); q = ["hoch", 0]; if (f < 194) q = ["geht", 3]; }
      else { const u = anteil(f, SPR, TIEF - SPR); x = mische(1235, 1290, u); y = OB - 18 - 260 * 4 * .5 * u * (1 - u) + (-OB + 60) * u * u * u; rot = 180 * haus(anteil(f, SPR + 3, 14)); q = ["kopf", 0]; da = u < 1; }
    }
    if (f >= TIEF + 14) { da = true; const u = weg(f, TIEF + 14, 9); x = 1290; y = mische(170, 40, u) + 6 * Math.sin(f * .4); rot = 0; q = ["taucht_auf", (f - TIEF - 14) / 2]; }
    if (f >= 266) { x = 1290; y = mische(40, 250, Math.pow(anteil(f, 266, 8), 1.4)); }
    // die Kamera hält die Figur im Bild
    const ky = f < AUF + 4 ? Math.min(y - 250, -330) : f < SPR + 6 ? OB - 268 : f < TIEF ? Math.min(y - 240, -330) : -330, cam = 520 - Math.min(ky, -330) - 0;
    schiebe(this.t, 0, cam); schiebe(this.fern, 0, cam * .5 - 60);
    const bg = biegt || (f >= SPR && f < SPR + 26 ? 40 * Math.exp(-(f - SPR) / 8) * Math.cos((f - SPR) * 1.1) : 0);
    setze(this.brett, `<path d="M1000,${OB - 18}Q1160,${OB - 18} 1290,${r1(OB - 18 + bg)}v22Q1160,${OB + 4} 1000,${OB + 4}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`);
    zeig(this.fig, da);
    setze(this.fig, figur(K, ...q)); schiebe(this.fig, x, y + cam + (biegt && f >= 194 ? biegt * .8 : 0), rot ? ` rotate(${r1(rot)} 0 -110)` : "");
    // Becken: die Startseite, ihre Zeilen sind das Wasser
    const nah = cam < 1500, by = cam;
    zeig(this.becken, nah); if (!nah) { setze(this.spritz, ""); return; }
    const ein = f >= TIEF ? 30 * Math.exp(-(f - TIEF) / 9) : 0, wl = (yy, p) => { let d = `M250,${r1(yy)}`; for (let xx = 280; xx <= 1670; xx += 30) d += `L${xx},${r1(yy + (5 + ein * Math.exp(-Math.abs(xx - 1290) / 260)) * Math.sin(xx * .03 + p + f * PI2 / 46))}`; return d; };
    const o = wl(by + 8, 0);
    setze(this.becken, `<path d="${o}V${by + 400}H250Z" fill="${WEISS}"/>${strich(o, 8)}${strich(wl(by + 60, 1).replace("M250", "M250") + "", 5, ' stroke-dasharray="190 46"')}${strich(wl(by + 104, 2), 5, ' stroke-dasharray="120 60"')}${rechteck(200, by - 30, 50, 420, WEISS, 7)}${rechteck(1670, by - 30, 50, 420, WEISS, 7)}${strich(`M204,${by + 4}h42M1674,${by + 4}h42`, 5)}
      <g transform="translate(420 ${by + 92})"><path d="M-52,0L0,-46L52,0M-36,-12V40H36V-12" fill="${WEISS}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/></g>`);
    const t = f - TIEF; let sz = "";
    if (t >= 0 && t < 24) for (let i = 0; i < 16; i++) { const vx = (i - 7.5) * 2.4, vy = -26 + 1.5 * Math.abs(i - 7.5) - 6 * zufall(i), px = 1290 + vx * t, py = by + vy * t + 1.35 * t * t; if (py < by + 10) sz += `<rect x="${r1(px - 9)}" y="${r1(py - 9)}" width="18" height="18" fill="${WEISS}" stroke="${INK}" stroke-width="5" transform="rotate(${r1(t * vx)} ${r1(px)} ${r1(py)})"/>`; }
    setze(this.spritz, sz);
  }
};

/* ---- 116 Website auf Diät -------------------------------------------------- */
const diaet = {
  n: 270,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p14d-r")}<clipPath id="p14d-l"><rect width="1920" height="${H}"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${strich("M0,850H1920", 7)}<g></g><g></g><g clip-path="url(#p14d-l)"><g></g></g><g></g>`;
    const g = [...svg.querySelectorAll("svg > g")]; [this.leitung, this.last] = g; this.schnitt = svg.querySelector('clipPath rect'); this.seite = g[2].firstChild; this.telefon = g[3];
    const bild = `<circle cx="34" cy="-22" r="11" fill="none" stroke="${INK}" stroke-width="5"/>${strich("M-62,42L-20,-14L12,24L28,6L62,42", 6)}`;
    this.stueck = [
      rechteck(-90, -60, 180, 120, "url(#p14d-r)", 6) + `<path d="M-26,-34L38,0L-26,34Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
      rechteck(-66, -46, 132, 92, WEISS, 6) + bild, rechteck(-80, -34, 160, 68, WEISS, 6) + strich("M-58,-10h70M-58,12h48", 9) + kreuz(52, 0, 24, 8),
      rechteck(-50, -50, 100, 100, WEISS, 6) + [[-20, -18], [18, -24], [22, 14], [-14, 20], [2, -2]].map(q => rechteck(q[0] - 7, q[1] - 7, 14, 14, INK, 0)).join(""),
      rechteck(-62, -52, 124, 104, WEISS, 6) + `<path d="M-40,34v-30h20v30ZM-10,34v-56h20v56ZM20,34v-42h20v42Z" fill="url(#p14d-r)" stroke="${INK}" stroke-width="5"/>`];
  },
  zeige(f) {
    const B = 850, WURF = [84, 100, 116, 132, 148], RX = 1180, RY = 742, rh = 44;
    // Umfang: jede abgeworfene Last macht die Seite schmaler
    let d = 1; for (const a of WURF) d -= weg(f, a + 3, 9) / 5;
    const auf = weg(f, 150, 14), b = mische(150, 640, d) - 26 * auf, h = mische(104, 520, d) - 26 * auf, L = mische(40, 62, d), bauch = 78 * d;
    let x, y = 0, sx = 1, sy = 1, rot = 0, geht = 0, ph = f * .5, o = { mund: "froh" }, durch = 0;
    const HALT = 690;
    if (f < 48) { x = mische(-420, RX - 408, anteil(f, 0, 48)); geht = 1; y = -10 * Math.abs(Math.sin(ph)); rot = 2.5 * Math.sin(ph); o = { bx: 1, mund: "froh" }; }
    else if (f < 72) { const t = f - 48; x = mische(RX - 408, HALT, weg(f, 50, 14)); sx = 1 - .2 * Math.exp(-t / 5) * Math.cos(t * .7); sy = 2 - sx; o = { zu: t < 8 ? 1 : 0, bx: .8, mund: "o", brau: -1 }; }
    else if (f < 166) {
      x = HALT; const k = WURF.findIndex(a => f >= a - 5 && f < a + 9);
      if (k >= 0) { const t = f - WURF[k]; rot = t < 0 ? 5 * (t + 5) / 5 : 5 - 13 * weg(f, WURF[k], 4) + 8 * weg(f, WURF[k] + 4, 6); sy = 1 + .06 * Math.sin(Math.PI * anteil(f, WURF[k] - 5, 14)); y = -34 * Math.sin(Math.PI * anteil(f, WURF[k], 9)); }
      o = f < 80 ? { bx: 0, by: 1, mund: "welle", brau: -1 } : f < 156 ? { bx: -.6, mund: "gerade", brau: 1, zu: k >= 0 && f >= WURF[k] - 4 && f < WURF[k] + 2 ? 1 : 0 } : { mund: "lachen" };
    } else { const u = anteil(f, 166, 22); x = mische(HALT, RX + 120, u); geht = 1; ph = f * .9; const s = anteil(f, 180, 8); y = -mische(0, B - RY - h / 2 - L + 0, haus(anteil(f, 176, 9))) - 40 * Math.sin(Math.PI * anteil(f, 176, 9)); o = { bx: 1, mund: "lachen" }; if (s > 0) geht = 0; durch = 1; }
    const eng = f >= 176 ? weg(f, 178, 8) : 0;
    zeig(this.seite, f < 190); this.schnitt.setAttribute('width', f >= 176 ? 1182 : W);
    const hb = b / 2, top = -h - L, k = Math.min(46, h * .24), kontur = `M${r1(-hb)},${r1(top)}H${r1(hb)}Q${r1(hb + bauch * 2)},${r1(top + h * .62)} ${r1(hb - 10 * d)},${r1(-L)}H${r1(-hb + 10 * d)}Q${r1(-hb - bauch * 2)},${r1(top + h * .62)} ${r1(-hb)},${r1(top)}Z`;
    const an = WURF.map(a => f < a), PO = [[-.21, .72], [.2, .52], [.24, .8], [-.02, .5], [-.26, .46]];
    if (f < 190) {
      const g = mische(52, 118, d);
      setze(this.seite, laufbeine(-hb * .42, hb * .42, -L, L * (1 - eng), ph, geht, 1, 14) + `<path d="${kontur}" transform="translate(13 13)"/><path d="${kontur}" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` +
        strich(`M${r1(-hb - bauch * .3 * d)},${r1(top + k)}H${r1(hb + bauch * .3 * d)}`, 6) + strich(`M${r1(-hb + 16)},${r1(top + k / 2)}h${r1(b * .5)}`, 6) + kreuz(hb - k * .55, top + k / 2, k * .36, 5) +
        [...this.stueck].map((q, i) => an[i] ? `<g transform="translate(${r1(PO[i][0] * b * 1.18)} ${r1(top + h * (mische(.86, PO[i][1], Math.min(d * 1.5, 1)) + .06))}) scale(${mische(.75, 1, d).toFixed(3)})">${q}</g>` : "").join("") + gesicht(0, top + k + mische(26, 62, d), g, o));
      schiebe(this.seite, x, B + y, ` rotate(${r1(rot)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
    }
    // Ballast fliegt nach hinten und stapelt sich
    const Z = [[190, 0, -4], [330, 0, 8], [250, 104, -9], [420, 0, 14], [120, 114, 10]], HOE = [60, 46, 34, 50, 52];
    setze(this.last, this.stueck.map((q, i) => { const u = anteil(f, WURF[i], 18); if (u <= 0) return ""; const zy = B - HOE[i] - Z[i][1], fall = u >= 1 ? Math.abs(feder(f, WURF[i] + 18, 9, 16)) : 0; return `<g transform="translate(${r1(mische(HALT - 120, Z[i][0], u))} ${r1(mische(520, zy, u) - 4 * 260 * u * (1 - u) - fall)}) rotate(${r1(mische(0, Z[i][2] - 360, u))})">${q}</g>`; }).join("") + WURF.map((a, i) => f >= a + 18 && f < a + 26 ? strahlen(Z[i][0], B - Z[i][1] - 6, 106, 142, 2, Math.PI * 1.05, Math.PI * 1.95, 7) : "").join(""));
    // Leitung mit wandernder Beule, dahinter das Telefon
    const u = anteil(f, 186, 34), beule = q => durch && u > 0 && u < 1 ? 46 * Math.exp(-(((q - mische(RX, 1580, u)) / 46) ** 2)) : 0;
    let o1 = "", u1 = ""; for (let q = RX; q <= 1590; q += 10) { o1 += `L${q},${r1(RY - rh - beule(q))}`; u1 = `L${q},${r1(RY + rh + beule(q))}` + u1; }
    setze(this.leitung, `<path d="M${o1.slice(1)}${u1}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7"/><path d="M${RX},${RY + 12}${u1.split("L").slice(1).reverse().map(q => "L" + q).join("")}L1590,${RY + 12}Z" fill="url(#p14d-r)" stroke="${INK}" stroke-width="3"/>${rechteck(RX - 12, RY - rh - 16, 34, 2 * rh + 32, WEISS, 7)}${rechteck(1310, RY - rh - 9, 22, 2 * rh + 18, WEISS, 6)}${rechteck(1450, RY - rh - 9, 22, 2 * rh + 18, WEISS, 6)}${strich(`M1320,${RY + rh + 10}V${B}M1460,${RY + rh + 10}V${B}`, 9)}`);
    const da = f >= 220, w = da ? feder(f, 220, 12, 9) : f >= 48 && f < 60 ? feder(f, 48, 8, 2) : 0;
    setze(this.telefon, `<g transform="rotate(${r1(w)} 1690 ${B})"><rect x="1592" y="462" width="220" height="400"/>${rechteck(1580, 450, 220, 400, WEISS, 9)}${rechteck(1600, 494, 180, 300, da ? GRUEN : WEISS, 6)}${strich("M1660,472h60", 7)}<circle cx="1690" cy="822" r="13" fill="none" stroke="${INK}" stroke-width="5"/>${da ? `<g transform="translate(1690 ${r1(632 + 0)}) scale(${(.4 + .6 * weg(f, 220, 8)).toFixed(3)})">${rechteck(-66, -84, 132, 150, WEISS, 7)}${strich("M-66,-54H66M-50,-69h64", 5)}${gesicht(0, -20, 50, { mund: "lachen", zu: [240, 256].some(q => f >= q && f < q + 4) ? 1 : 0 })}</g>${haken(1690, 746, 50, 12)}` : [0, 1, 2].map(i => { const a = Math.floor(f / 10) % 3 === i; return rechteck(1640 + 40 * i - (a ? 2 : 0), 636 - (a ? 8 : 0), 20, 20, a ? INK : WEISS, 5); }).join("")}</g>` + (da && f < 234 ? strahlen(1690, 640, 236, 290, 7, Math.PI * 1.1, Math.PI * 1.9, 9) : ""));
  }
};

/* ---- 117 Tür nur für Mäuse -------------------------------------------------- */
const maustuer = {
  n: 300,
  baue(svg) {
    const B = this.B = 850;
    svg.innerHTML = `<defs>${RASTER("p14e-r")}<clipPath id="p14e-t"><rect x="980" y="330" width="360" height="${B - 330}"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>
      <rect x="774" y="104" width="800" height="${B - 104}"/>${rechteck(760, 90, 800, B - 90, WEISS, 8)}${strich(`M760,160H1560`, 6)}
      ${rechteck(800, 340, 130, 130, WEISS, 6)}<polygon points="${ZEIGER}" transform="translate(838 356) scale(.6)" fill="${WEISS}" stroke="${INK}" stroke-width="10"/>
      ${rechteck(1400, 340, 110, 180, WEISS, 6)}${strich("M1455,340v180M1400,430h110", 5)}
      <rect x="980" y="330" width="360" height="${B - 330}" fill="${PAPIER}"/><path d="M980,${B - 90}H1340M1040,330V${B - 90}L980,${B}M1280,330V${B - 90}L1340,${B}" fill="none" stroke="${INK}" stroke-width="5"/>
      <g clip-path="url(#p14e-t)"><g></g></g><g clip-path="url(#p14e-t)"><g></g></g><rect x="980" y="330" width="360" height="${B - 330}" fill="none" stroke="${INK}" stroke-width="9"/>${strich(`M0,${B}H1920`, 7)}<g></g><g></g><g></g>`;
    const g = [...svg.querySelectorAll("svg > g")]; [this.innen, this.tuer] = [g[0].firstChild, g[1].firstChild]; [this.auge, this.maus, this.tast] = g.slice(2);
  },
  /* Zeiger auf Beinen, Fußpunkt (0, 0) */
  zeichneMaus(ph, geht, o, r) { return laufbeine(-6, 40, -66, 66, ph, geht, r, 13) + `<g transform="translate(-50 -330) scale(1.75)"><polygon points="${ZEIGER}" transform="translate(7 7)"/><polygon points="${ZEIGER}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>${gesicht(-4, -198, 42, o)}`; },
  /* Tastatur auf Beinen: ein Streifen fürs Gesicht, darunter drei Reihen Tasten */
  zeichneTast(ph, geht, o, r, arm, druck, L = 70, fehlt = 0) {
    const w = 460, h = 236, y = -h - L; let t = "";
    for (let j = 0; j < 3; j++) for (let i = 0; i < (j === 2 ? 5 : 9); i++) {
      const b = j === 2 ? [46, 46, 194, 46, 46][i] : 40, x = -w / 2 + 20 + (j === 2 ? [0, 54, 108, 310, 364][i] : 46.6 * i), an = druck && (i * 3 + j * 5) % 7 === druck % 7;
      if (fehlt && j === 0 && (i === 2 || i === 6)) { t += rechteck(x, y + 94 + 46 * j, b, 38, "url(#p14e-r)", 3); continue; }
      t += `<rect x="${r1(x + 4)}" y="${y + 98 + 46 * j}" width="${b}" height="38"/>` + rechteck(x + (an ? 3 : 0), y + 94 + 46 * j + (an ? 3 : 0), b, 38, WEISS, 4.5);
    }
    const A = (q, p) => greif([[q * (w / 2 - 4), y + 110], ...p.map(e => [q * (w / 2) + q * e[0], y + e[1]])], 22);
    return laufbeine(-120, 120, -L, L, ph, geht, r, 15) + A(-1, arm[0]) + A(1, arm[1]) + `<rect x="${-w / 2 + 12}" y="${y + 12}" width="${w}" height="${h}"/>${rechteck(-w / 2, y, w, h, WEISS, 8)}${strich(`M${-w / 2},${y + 82}h${w}`, 5)}${t}${gesicht(0, y + 30, 62, o)}`;
  },
  zeige(f) {
    const B = this.B, auf = weg(f, 34, 10) - weg(f, 74, 9) + weg(f, 206, 9) - Math.pow(anteil(f, 240, 5), 2) + (f >= 245 ? .06 * Math.exp(-(f - 245) / 4) * Math.abs(Math.sin((f - 245) * .9)) : 0);
    const L = 180 * (1 - Math.max(auf, 0)), blatt2 = (x, b) => rechteck(x, 330, 180, B - 330, WEISS, 7) + rechteck(x + 34, 380, 112, 240, PAPIER, 5) + strich(`M${b ? x + 18 : x + 162},640v70`, 12);
    setze(this.tuer, blatt2(980 - 180 + L, 0) + blatt2(1340 - L, 1));
    // Zeiger: hinein, später wieder heraus und nach rechts davon
    let m = null;
    if (f < 34) m = [mische(-140, 720, anteil(f, 0, 34)), 1, 1, 1, "froh"]; else if (f < 46) m = [720, 0, 1, 1, "froh"];
    else if (f < 72) m = [mische(720, 1150, anteil(f, 46, 24)), 1, 1, mische(1, .86, anteil(f, 60, 10)), "froh"]; else if (f < 88) m = [1150, 0, 1, .86, "froh"];
    else if (f >= 204 && f < 216) m = [1150, 0, 1, .86, "gerade"]; else if (f >= 216 && f < 274) m = [mische(1150, 2060, anteil(f, 216, 56)), 1, 1, mische(.86, 1, anteil(f, 222, 10)), "froh"];
    const drin = f >= 62 && f < 88 || f >= 200 && f < 226, G = drin ? this.innen : this.maus, leer = drin ? this.maus : this.innen;
    setze(leer, ""); schiebe(leer, 0, 0);
    if (m) { const [x, ge, r, k, mund] = m; setze(G, this.zeichneMaus(f * .62, ge, { bx: ge ? .8 : f >= 204 ? -.6 : 0, mund, zu: f >= 38 && f < 42 ? 1 : 0, w: 5 }, r)); schiebe(G, x, B - 6 - (k < 1 ? 46 * (1 - k) / .14 : 0) - (ge ? 8 * Math.abs(Math.sin(f * .62)) : 0), ` scale(${k.toFixed(3)})`); } else { setze(G, ""); }
    // Wächter über der Tür: Linse folgt, Lampe zeigt Haken oder Kreuz
    const tx = f < 74 ? (m ? m[0] : 0) : f < 204 ? 640 : f < 246 ? (m ? m[0] : 0) : 640, bl = Math.max(-1, Math.min(1, (tx - 1160) / 460)), gut = f >= 32 && f < 76 || f >= 204 && f < 242, zu = f >= 162 && f < 200 ? 1 : 0;
    const nein = f >= 118 && f < 204 || f >= 246 && f < 290;
    setze(this.auge, rechteck(1060, 196, 200, 100, WEISS, 7) + (zu ? strich("M1084,250q34,18 68,0", 8) : `<circle cx="1118" cy="246" r="36" fill="${WEISS}" stroke="${INK}" stroke-width="7"/><circle cx="${r1(1118 + 16 * bl)}" cy="${r1(246 + 11)}" r="15"/>`) + rechteck(1178, 214, 64, 64, gut ? GRUEN : WEISS, 6) + (gut ? haken(1210, 246, 42, 10) : nein ? kreuz(1210, 246, 32, 9) : ""));
    // Tastatur: wartet, hüpft, winkt, klopft; als die Tür für den Zeiger aufgeht, rennt sie los
    if (f < 72) { setze(this.tast, ""); return; }
    let x = 480, dy = 0, ge = 0, r = 1, sx = 1, o = { mund: "froh" }, druck = 0, fehlt = 0, a0 = [[18, 180], [6, 236]], arm = [a0, a0], zusatz = "";
    const winkt = q => [[60, 60], [70 + 26 * Math.sin(f * .7 + q), -40]];
    if (f < 112) { x = mische(-300, 560, anteil(f, 72, 40)); ge = 1; o = { bx: 1, mund: "froh" }; }
    else if (f < 128) { x = 560; o = { bx: .9, by: -1, mund: "gerade" }; }
    else if (f < 162) { x = 560; dy = -64 * Math.abs(Math.sin((f - 128) * Math.PI / 11.4)); arm = [winkt(0), winkt(1)]; o = { bx: .6, by: -1, mund: "lachen" }; druck = Math.floor(f / 3); }
    else if (f < 204) { x = mische(560, 690, weg(f, 162, 12)); ge = f < 172 ? 1 : 0; const kl = f >= 176 && f < 196 ? Math.max(0, Math.sin((f - 176) * PI2 / 7)) : 0; arm = [a0, [[40, 130], [74 + 46 * kl * 1 - 10, 96]]]; o = { bx: 1, mund: f < 196 ? "gerade" : "o", brau: f < 196 ? .5 : -1 }; zusatz = kl > .8 ? strahlen(1006, B - 210, 22, 60, 4, -.9, .9, 8) : ""; }
    else if (f < 216) { x = 690; o = { bx: 1, mund: "o" }; }
    else if (f < 240) { x = mische(690, 640, weg(f, 216, 6)); x = f < 224 ? x : mische(640, 748, Math.pow(anteil(f, 224, 16), 1.4)); ge = 1; o = { bx: 1, mund: "lachen" }; arm = [a0, [[70, 90], [130, 80]]]; }
    else if (f < 262) { x = 748; const t = f - 240; sx = 1 - .24 * Math.exp(-t / 5) * Math.cos(t * .8); fehlt = 1; o = { zu: t < 9 ? 1 : 0, mund: t < 9 ? "welle" : "traurig", brau: -1, bx: t < 9 ? .6 : 0 }; }
    else { x = mische(748, -320, Math.pow(anteil(f, 262, 38), 1.25)); r = -1; ge = 1; fehlt = 1; o = { bx: -1, by: .8, mund: "traurig", brau: -1 }; }
    let s = this.zeichneTast(f * (f > 262 ? .8 : .62), ge, o, r, arm, druck, 70, fehlt);
    if (fehlt) { const t = f - 240; for (const [i, vx] of [[-1, -5], [1, -2]]) { const kx = 748 + 90 * i + vx * Math.min(t, 24) * 1.6, yy = Math.min(B - 292 - 13 * t + 1.1 * t * t, B - 24); zusatz += `<g transform="translate(${r1(kx)} ${r1(yy)}) rotate(${r1(Math.min(t, 24) * 15 * i)})">${rechteck(-20, -19, 40, 38, WEISS, 5)}</g>`; } if (t < 8) zusatz += strahlen(990, B - 190, 30, 90, 5, -1.1, 1.1, 9); }
    setze(this.tast, `<g transform="translate(${r1(x)} ${r1(B - 4 + dy)}) scale(${sx.toFixed(3)} 1)">${s}</g>${zusatz}`);
  }
};

/* ---- 124 Alles unter einen Hut ----------------------------------------------- */
const hut = {
  n: 288,
  baue(svg) {
    const B = this.B = 850, T = ["kalender", "ordner", "karton", "koffer", "pflanze", "telefon", "waage", "laptop", "waschmaschine"];
    svg.innerHTML = `<defs>${RASTER("p14h-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${strich(`M0,${B}H1920`, 7)}<g></g><g>${T.map(k => `<g><g>${TEILE[k].replaceAll("server-raster", "p14h-r")}</g></g>`).join("")}</g><g></g><g></g>`;
    [this.innen, this.d, this.hut, this.fig] = svg.querySelectorAll("svg > g");
    // [Beginn, Seite, Platz, Höhe über dem Boden, Maß, Drehung]: von unten nach oben gestapelt
    const P = [[50, -1, -120, 0, 1.25, 0], [66, 1, 50, 0, 1.3, 0], [14, 1, 190, 0, 1.35, 0], [82, 1, 186, 172, 1.2, 0], [113, 1, 178, 268, 1, 5], [127, 1, 345, 0, 1.1, 0], [32, -1, 20, 0, 1.15, 0], [98, -1, -170, 0, 1.25, 0], [140, -1, -335, 0, 1.35, 0]];
    this.p = P;
    this.teile = [...this.d.children].map((g, i) => { const b = g.firstChild.getBBox(), k = P[i][4]; g.firstChild.setAttribute("transform", `scale(${k}) translate(${r1(-b.x - b.width / 2)} ${r1(-b.y - b.height)})`); return g; });
    // die Waschmaschine kommt zuletzt und steht vor den anderen
  },
  /* Hut mit der Krempe auf Höhe 0; dick 0 bis 1 bläht die Krone, beult einzelne Stellen aus */
  zeichneHut(dick, puls) {
    const b = 300 + 140 * dick, h = 330 + 150 * dick, u = (x, y) => `${r1(x)},${r1(y)}`, q = i => 34 * dick * (.4 + zufall(i)) + 10 * dick * Math.sin(puls + i * 2);
    const krone = `M${u(-b - 6, -10)}C${u(-b - 20 - q(1), -h * .3)} ${u(-b * .98 - q(2), -h * .45)} ${u(-b * .9 - q(3) * .6, -h * .62)}S${u(-b * .74, -h - q(4) * .4)} ${u(-b * .42, -h - q(5) * .5)}Q${u(-b * .1, -h * (.86 + .16 * dick) - q(6) * .5)} ${u(b * .12, -h * (.9 + .14 * dick))}Q${u(b * .36, -h * (1.02) - q(7) * .6)} ${u(b * .62, -h * .97)}C${u(b * .88 + q(8) * .4, -h * .9)} ${u(b * .92 + q(9), -h * .5)} ${u(b + 6, -10)}Z`;
    const r2 = 540 + 50 * dick, krempe = `M${-r2},-26C${-r2 - 40},24 ${-b},66 0,66S${r2 + 40},24 ${r2},-26C${r2 - 60},-6 ${b + 30},-14 ${b + 6},-14Q0,20 ${-b - 6},-14C${-b - 30},-14 ${-r2 + 60},-6 ${-r2},-26Z`;
    const y1 = -26, y2 = -96, bw = b + 8 + 8 * dick;
    return `<path d="${krone}" fill="${WEISS}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>${strich(`M${u(-b * .3, -h * .93)}Q${u(-b * .06, -h * .76)} ${u(b * .06, -h * .62)}`, 6)}<path d="M${u(-bw, y1)}Q0,${y1 + 58} ${u(bw, y1)}L${u(bw - 4, y2)}Q0,${y2 + 58} ${u(-bw + 4, y2)}Z" fill="url(#p14h-r)" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="${krempe}" fill="${WEISS}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`;
  },
  zeige(f) {
    const B = this.B, X = 1010, AB = 196, ZU = 256;
    // der Hut liegt; mit jedem Ding rückt er höher und wird dicker, dann hebt er ab
    let dick = 0, hoch = 0, wack = 0;
    [...this.p].sort((q, v) => q[0] - v[0]).forEach(([a], i) => { const da = a + 17; dick += weg(f, da, 8) / 9; hoch += (i > 1 ? 13 : 5) * weg(f, da, 6); wack += (i % 2 ? 1 : -1) * feder(f, da, 12, 3.4); if (f >= a + 5 && f < a + 21) hoch += 66 * Math.sin(Math.PI * (f - a - 5) / 16); });
    const bebt = f >= 164 && f < AB ? (f - 164) / 32 : 0;
    let y = B - 62 - hoch, w = wack + 2.4 * bebt * Math.sin(f * 1.9), g = 1;
    if (f >= AB) { const t = f - AB; y -= .5 * 4.4 * t * t; w = 14 * Math.sin(t * .22); dick = Math.max(0, dick - t / 10); }
    if (f >= 240) { const u = anteil(f, 240, ZU - 240); y = mische(-420, B - 62, u * u) - Math.abs(feder(f, ZU, 11, 26)); w = 7 * (1 - u) - feder(f, ZU, 14, 2.5); dick = 0; }
    zeig(this.hut, y > -480);
    setze(this.hut, this.zeichneHut(Math.max(dick, 0), f * .8)); schiebe(this.hut, X, y, ` rotate(${r1(w)})`);
    // Innenseite, sobald er in der Luft ist
    const luft = B - 62 - y;
    setze(this.innen, luft > 60 && y > -400 ? `<g transform="translate(${X} ${r1(y)}) rotate(${r1(w)})"><ellipse cy="0" rx="${330}" ry="38" fill="url(#p14h-r)" stroke="${INK}" stroke-width="7"/></g>` : "");
    this.teile.forEach((el, i) => {
      const [a, s, px, hz, , dr] = this.p[i], t = f - a, last = i === 8;
      zeig(el, t > 0 && f < ZU); if (t <= 0) return;
      let x, y2, r = 0;
      if (last) { const u = anteil(f, 140, 24); x = mische(-140, X + px, u); y2 = B; }
      else { const u = anteil(f, a, 22); x = mische(X + s * 1180, X + px, u); y2 = mische(B, B - hz, haus(anteil(f, a + 14, 8))) - (u < 1 ? 46 * Math.abs(Math.sin(u * Math.PI * 3)) : 0); r = u < 1 ? s * -9 * Math.sin(u * Math.PI * 6) : dr; }
      // nach dem Abheben sackt der Stapel nach, beim Landen schluckt ihn der Hut
      if (f >= AB) y2 += Math.abs(feder(f, AB + i, 12, 10)) * -1;
      else if (bebt) { x += 3 * bebt * Math.sin(f * 2.2 + i); }
      const platt = f >= ZU - 3 ? 1 - .8 * anteil(f, ZU - 3, 3) : 1;
      schiebe(el, x, mische(y2, B, 1 - platt), ` rotate(${r1(r)}) scale(1 ${platt.toFixed(3)})`);
    });
    if (f >= AB && f < AB + 12) this.innen.innerHTML += strahlen(X, B - 330, 420, 500, 9, Math.PI * 1.05, Math.PI * 1.95, 10);
    // Figur schiebt das letzte Ding, sieht dem Hut nach, geht
    const K = "p14-hut", z = 1.6; let q = null, x = 0, sp = 1; const zx = X - 335 - 190;
    if (f >= 140 && f < 164) { x = mische(-318, zx, anteil(f, 140, 24)); q = ["schiebt", gang(x, z)]; }
    else if (f >= 164 && f < 258) { x = mische(zx, zx - 90, weg(f, 166, 14)); q = f < 180 ? ["steht", 0] : f < 214 ? ["staunt", (f - 184) / 2] : f < 232 ? ["schaut", 0] : f < 248 ? ["zuckt", (f - 232) / 2] : ["steht", 1]; if (f >= AB && f < 210) x -= 30 * weg(f, AB, 8); else if (f >= 210) x -= 30; }
    else if (f >= 258) { const x0 = zx - 120; x = x0 - (x0 + 120) * anteil(f, 258, 30); sp = -1; q = ["geht2", 0]; }
    zeig(this.fig, !!q); if (!q) return;
    setze(this.fig, q[0] === "geht2" ? figur("p14-turm", "geht", gang(-x, z)) : figur(K, ...q)); schiebe(this.fig, x, B, sp < 0 ? " scale(-1 1)" : "");
  }
};

/* ---- 144 Haftzettel trifft Formular -------------------------------------------- */
const haftzettel = {
  n: 276,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p14z-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${strich("M0,860H1920", 7)}<g></g><g></g><g></g><g></g><g></g><g></g>`;
    const g = [...svg.querySelectorAll("svg > g")]; this.f3 = g.slice(0, 3); this.hinten = g[3]; this.z = g[4]; this.vorn = g[5];
  },
  rot: (x, y, g) => [-1, 1].map(q => strich([0, 1, 2].map(i => `M${r1(x + q * g * .78 + (i - 1) * g * .11 - 3)},${r1(y + g * .34)}l6,-${r1(g * .14)}`).join(""), 5)).join(""),
  zeige(f) {
    const B = 860, F0 = 1190, Z0 = 640;
    // was beide tun, als Funktion der Zeit, damit die Durchschläge mit Verzug folgen
    const scheu = t => weg(t, 74, 10) - weg(t, 116, 8) + weg(t, 128, 8) - weg(t, 146, 8), nett = t => t >= 172;
    const formX = t => t < 52 ? mische(2160, F0, anteil(t, 6, 46)) : t < 232 ? F0 + 26 * feder(t, 52, 14, 1) : F0 + 1100 * Math.pow(anteil(t, 232, 44), 1.4);
    const geht = t => t > 6 && t < 52 || t >= 232 ? 1 : 0;
    const mimik = (t, seite) => {
      const s = scheu(t), zu = [30, 66, 122, 200].some(q => t >= q && t < q + 4) ? 1 : 0;
      if (t < 54) return { bx: seite, mund: "froh", zu }; if (t < 74) return { bx: seite, mund: "o" };
      if (t >= 232) return { bx: 1, mund: "lachen", zu };
      if (nett(t)) return { bx: seite * .7, mund: "lachen", zu }; return { bx: mische(seite * .6, -seite, s), by: .8 * s, mund: s > .4 ? "welle" : "gerade", brau: s > .4 ? -1 : null, zu };
    };
    // Hände: der Zettel schüttelt erst eine, dann die zweite, dann die dritte
    const S = [176, 194, 212], reicht = weg(f, 150, 12) - weg(f, 230, 6);
    const HY = B - 270, zx0 = f < 44 ? mische(-220, Z0, anteil(f, 0, 44)) : f < 232 ? Z0 : Z0 + 1660 * Math.pow(anteil(f, 238, 38), 1.25), hop = f < 44 ? 70 * Math.abs(Math.sin(f * Math.PI / 11)) : f >= 238 ? 70 * Math.abs(Math.sin((f - 238) * Math.PI / 9.5)) : 0;
    const k = S.findIndex(a => f >= a && f < a + 17), schuettelt = k >= 0 ? 26 * Math.sin((f - S[k]) * PI2 / 8.5) : 0;
    const FB = 340, FH = 470, L = 74;
    let hand0 = "";
    [2, 1, 0].forEach((i, n) => {
      const t = f - 5 * i, g = this.f3[n], x = formX(t) + 50 * i, s = scheu(t), hoch = geht(t) ? 9 * Math.abs(Math.sin(t * .55)) : 0, kipp = 4 * s + (geht(t) ? 2 * Math.sin(t * .55) : 0) + i * 3 * s, o = mimik(t, t >= 232 ? 1 : -1), y0 = -FH - L - 34 * i;
      const arme = weg(f, 156 + 9 * i, 10) - weg(f, 230, 6), wartet = k === i ? 0 : 1, ziel = [mische(-FB / 2 - 30, -FB / 2 - 150 + 24 * i, arme), mische(-L - 150, HY - B + (k === i ? schuettelt : 46 * (i - 1) + (k > i ? 60 : 0)), arme)];
      const ab = [-FB / 2 + 8, -L - 300 - 34 * i], el = [(ab[0] + ziel[0]) / 2 - 16, (ab[1] + ziel[1]) / 2 + 46 * (1 - arme * .5)];
      const arm = greif([ab, el, ziel], 28);
      const blatt3 = `<rect x="${-FB / 2 + 13}" y="${y0 + 13}" width="${FB}" height="${FH}"/>${rechteck(-FB / 2, y0, FB, FH, WEISS, 8)}` + strich(`M${-FB / 2 + 34},${y0 + 38}h150`, 17) + rechteck(FB / 2 - 84, y0 + 26, 50, 50, WEISS, 5) +
        `<g>${[0, 1, 2, 3].map(j => rechteck(-FB / 2 + 34, y0 + 246 + 50 * j, 28, 28, WEISS, 5) + strich(`M${-FB / 2 + 84},${y0 + 260 + 50 * j}h${[190, 150, 200, 120][j]}`, 8)).join("")}</g>` + gesicht(0, y0 + 136, 92, o) + (s > .4 ? this.rot(0 + o.bx * 24, y0 + 136, 92) : "");
      setze(g, (i === 0 ? laufbeine(-80, 80, -L, L, t * .55, geht(t), t >= 232 ? 1 : -1, 15) + (s > .5 ? "" : "") : "") + `<g>${blatt3}${arm}</g>`);
      schiebe(g, x, B - 4 - hoch, ` rotate(${r1(kipp)})`);
      if (i === k) hand0 = [x + ziel[0], B - 4 + ziel[1]];
    });
    // der Zettel: grün, eine Ecke rollt sich vor Verlegenheit auf
    const s = scheu(f), Q = 250, ZL = 66, roll = 46 + 36 * s, y1 = -Q - ZL, o = mimik(f, 1), zx = zx0 + 24 * feder(f, 52, 14, 1);
    const ziel = hand0 ? [hand0[0] - zx - 6, hand0[1] - B + 4] : [mische(Q / 2 + 34, F0 - 200 - 150 - zx, reicht), mische(-ZL - 60, HY - B, reicht)];
    const ab = [Q / 2 - 8, y1 + 150], el = [(ab[0] + ziel[0]) / 2, (ab[1] + ziel[1]) / 2 + 44 * (1 - .6 * reicht)];
    const kr = `M${-Q / 2},${y1}H${Q / 2}V${y1 + Q}H${r1(-Q / 2 + roll)}L${-Q / 2},${r1(y1 + Q - roll)}Z`;
    setze(this.z, laufbeine(-34, 62, -ZL, ZL, f * .6, 0, 1, 14) + greif([[-Q / 2 + 8, y1 + 150], [-Q / 2 - 34, y1 + 190], [-Q / 2 - 22 + 20 * s, y1 + 236 - 30 * s]], 26) + `<path d="${kr}" transform="translate(13 13)"/><path d="${kr}" fill="${GRUEN}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M${r1(-Q / 2 + roll)},${y1 + Q}Q${r1(-Q / 2 + roll * .9)},${r1(y1 + Q - roll * .7)} ${r1(-Q / 2 + roll * .96)},${r1(y1 + Q - roll * .96)}Q${r1(-Q / 2 + roll * .5)},${r1(y1 + Q - roll * .8)} ${-Q / 2},${r1(y1 + Q - roll)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` +
      gesicht(0, y1 + 92, 92, o) + (s > .4 ? this.rot(o.bx * 24, y1 + 92, 92) : "") + greif([ab, el, ziel], 26));
    schiebe(this.z, zx, B - 4 - hop, ` rotate(${r1(-5 * s + (hop ? 4 * Math.sin(f * .57) : 0))})`);
    // Überraschung beim ersten Blick
    setze(this.vorn, f >= 54 && f < 68 ? strahlen(Z0, B - 320, 170, 220, 5, Math.PI * 1.25, Math.PI * 1.75, 9) + strahlen(F0 + 30, B - 590, 180, 230, 5, Math.PI * 1.25, Math.PI * 1.75, 9) : "");
  }
};
const alle14 = {}; for (const [k, v] of Object.entries({ p14Uhr: () => uhr, p14Montag: () => montag, p14Bruecke: () => bruecke, p14Kabel: () => kabel, p14Baustelle: () => baustelle, p14Fehler: () => fehler, p14Popcorn: () => popcorn, p14Turm: () => turm, p14Diaet: () => diaet, p14Maustuer: () => maustuer, p14Hut: () => hut, p14Haftzettel: () => haftzettel })) alle14[k] = v();
Object.assign(EFFEKTE, alle14); }
