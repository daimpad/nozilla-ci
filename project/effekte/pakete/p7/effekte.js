/* Paket 7: KI. Neun Entwürfe, Prototyp, nicht Teil des CI.
   Bauweise siehe pipeline/LIESMICH.md, Figurenbilder aus quelle.py und posen.py. */
"use strict";
{
const K = "p7";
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

/* ---- 61 Papagei im Rechner ---- */
const papageiRechner = {
  n: 240,
  baue(svg) {
    const B = this.B = 850;
    svg.innerHTML = papier("p7p-r", B) + `<rect x="884" y="164" width="800" height="560"/>${rechteck(870, 150, 800, 560, WEISS, 8)}${rechteck(902, 182, 736, 480, PAPIER, 5)}
      ${flaeche([[1190, 714], [1350, 714], [1370, 812], [1170, 812]], "url(#p7p-r)", 6)}${rechteck(1080, 812, 380, 38, WEISS, 6)}<rect x="1590" y="678" width="44" height="16"/>${strich("M902,600H1638", 12)}
      <g></g><g></g><g></g><g></g>`;
    [this.vogel, this.blasen, this.f, this.ruf] = [...svg.children].slice(-4);
    // Einsätze des Papageis: Beginn, Folge der Zeichen, Zeile
    this.p = [[64, "ABC", 0], [92, "BCA", 1], [112, "CAB", 2], [130, "ACB", 3], [146, "BAC", 4], [160, "CBACBA", 5]];
  },
  drei: (t, x, y, g) => [...t].map((c, i) => { const u = x + (i - (t.length - 1) / 2) * g * 1.55, r = g / 2; return c === "A" ? `<path d="M${r1(u - r)},${r1(y + r)}h${r1(g)}L${r1(u)},${r1(y - r)}Z"/>` : c === "B" ? `<rect x="${r1(u - r * 0.88)}" y="${r1(y - r * 0.8)}" width="${r1(g * 0.88)}" height="${r1(g * 0.88)}"/>` : strich(`M${r1(u - r)},${r1(y + r * 0.2)}q${r1(r / 2)},${r1(-g)} ${r1(r)},0t${r1(r)},0`, g * 0.24); }).join(""),
  zeige(f) {
    // Die Figur spricht vor, der Papagei plappert immer schneller nach
    const G = 1.75, X = 420, [n, i] = ablauf([[0, "redet", 0, 0], [6, "redet"], [44, "redet", 5, -0.5], [58, "freut"], [120, "freut", 5, -0.5], [134, "zweifelt"], [232, "zweifelt", 5, -0.7]], f);
    stelle(this.f, n, i, X, this.B - 26, G);
    const a = plopp(f, 12) * (1 - weg(f, 58, 8));
    setze(this.ruf, a > 0.01 ? `<g transform="translate(${X + 100} ${this.B - 440}) scale(${a.toFixed(3)})">${blase(175, -190, 185, 92)}${this.drei("ABC", 175, -190, 66)}</g>` : "");
    const s = this.p.filter(q => f >= q[0] && f < 226), auf = s.some(q => f - q[0] < 4 * q[1].length) ? Math.min(3, Math.round(1.6 + 1.6 * Math.sin((f - 64) * 1.5))) : 0;
    const nick = f >= 8 && f < 50 ? 3 * Math.sin(f * 0.5) : 0, hops = f >= 160 && f < 200 ? 16 * Math.abs(Math.sin((f - 160) * 0.36)) : 0;
    const bild = SPUR["p7-papagei"][f >= 206 && f < 226 ? 4 : auf].replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${(w * 0.62).toFixed(2)}"`);
    setze(this.vogel, bild); schiebe(this.vogel, 1420, 596 - hops, ` rotate(${r1(nick)}) scale(3.5)`);
    // Die Blasen stapeln sich wie in einem Chat, die letzte ist doppelt so lang
    setze(this.blasen, s.map(([ab, t, k]) => { const q = plopp(f, ab, 7), b = (k === 5 ? 46 : 54) * t.length, r = 1158 + (k % 2) * 36, y = 192 + k * 67; return `<g transform="translate(${r} ${y + 31}) scale(${q.toFixed(3)})"><path d="M0,-28H${-b}V28H-26L14,38L0,14Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${this.drei(t, -b / 2, 0, 34)}</g>`; }).join(""));
  }
};

/* ---- 62 Sechster Finger ---- */
const sechsterFinger = {
  n: 234,
  baue(svg) {
    svg.innerHTML = papier("p7f-r") + "<g></g><g></g><g></g><g></g><g></g>";
    [this.strahl, this.hand, this.zahl, this.zeiger, this.frage] = [...svg.children].slice(-5);
    // Finger der offenen Hand: Wurzel, Winkel, Länge, Breite (Daumen zuerst)
    this.finger = [[-150, 60, -52, 235, 84], [-128, -92, -17, 262, 76], [-46, -124, -7, 300, 78], [40, -128, 3, 306, 78], [124, -106, 13, 272, 74], [186, -44, 27, 214, 68]];
    this.takt = [72, 90, 108, 126, 144, 164];
  },
  /* offene Hand, Mitte des Handtellers bei (0, 0); kr: Krümmung je Finger, 0 gestreckt bis 1 eingeklappt */
  zeichneHand(kr, wackel) {
    const zuege = this.finger.map(([x, y, w, l, b], i) => {
      const a = (w + wackel[i]) * Math.PI / 180, k = kr[i], L = l * (1 - 0.62 * k), q = (i ? 0.16 : 0.24) * (1 - k), n = [Math.sin(a), -Math.cos(a)], m = [Math.sin(a + (i ? -q * 0.2 : q)), -Math.cos(a + (i ? -q * 0.2 : q))];
      const p1 = [x + n[0] * L * 0.52, y + n[1] * L * 0.52], p2 = [p1[0] + m[0] * L * 0.48, p1[1] + m[1] * L * 0.48];
      return [[x, y], p1, p2, b, m];
    });
    const teller = `M-168,-60Q-140,-150 -40,-150H120Q222,-140 222,-30Q222,110 150,176L128,640H-104L-124,190Q-196,110 -190,40Z`;
    let s = zuege.map(([a, b, c, w]) => zug([a, b, c], w + 14, INK)).join("") + `<path d="${teller}" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + zuege.map(([a, b, c, w]) => zug([a, b, c], w, WEISS)).join("");
    // Beugefalten und Linien der Hand
    zuege.forEach(([a, b, c, w, m], i) => { const p = [mische(a[0], b[0], 0.94), mische(a[1], b[1], 0.94)], q = [mische(b[0], c[0], 0.42), mische(b[1], c[1], 0.42)]; for (const o of i ? [p, q] : [p]) s += strich(`M${r1(o[0] + m[1] * w * 0.27)},${r1(o[1] - m[0] * w * 0.27)}L${r1(o[0] - m[1] * w * 0.27)},${r1(o[1] + m[0] * w * 0.27)}`, 4, RUND); });
    return s + strich("M-96,-70Q-20,-10 -58,150M-120,-40Q20,-70 176,10M-30,-96Q60,-40 190,-60", 5, RUND);
  },
  zeige(f) {
    const hoch = weg(f, 2, 22) + 0.05 * feder(f, 24, 7, 0.5) * (f > 24) - 0.13 * weg(f, 182, 16) - 0.87 * weg(f, 216, 18), X = 880, Y = 1300 - 640 * hoch;
    const kr = [0, 0, 0, 0, 0, 0], w = [0, 0, 0, 0, 0, 0];
    this.takt.forEach((t, i) => { const q = f - t; if (q >= 0 && q < 14) { w[i] = 7 * Math.sin(q * 1.1) * (1 - q / 14); kr[i] = 0.16 * Math.sin(Math.PI * Math.min(q / 8, 1)); } });
    const scham = weg(f, 184, 16); kr.forEach((_, i) => { kr[i] += scham * [0.25, 0.42, 0.5, 0.5, 0.44, 0][i]; });
    if (f >= 184) w[5] = 9 * Math.sin((f - 184) * 0.55) * (1 - anteil(f, 184, 26));
    const stolz = f >= 26 && f < 64 ? 2.2 * Math.sin((f - 26) * 0.33) : 0;
    setze(this.hand, this.zeichneHand(kr, w)); schiebe(this.hand, X, Y, ` rotate(${r1(stolz + 5 * scham)})`);
    // Stolz: Strahlen und Häkchen
    const an = plopp(f, 26) * (1 - weg(f, 58, 7)), p = f % 12 < 6 ? 0 : 14;
    setze(this.strahl, an > 0.01 && f >= 30 ? strahlen(X + 20, 600, 470 + p, 570 + p, Math.PI * 1.03, Math.PI * 1.97, 11, 12) : "");
    let z = an > 0.01 ? `<g transform="translate(1500 640) scale(${an.toFixed(3)})"><rect x="-76" y="-76" width="180" height="180"/>${rechteck(-90, -90, 180, 180, GRUEN, 9)}${haken(0, 8, 124, 24)}</g>` : "";
    // Strichliste: fünf, dann einer zu viel
    const n = this.takt.filter(t => f >= t).length;
    if (n && f < 222) { let d = ""; for (let i = 0; i < Math.min(n, 4); i++) d += `M${250 + i * 46},300l${i % 2 ? -6 : 6},150`; if (n > 4) d += "M222,424L420,322"; z += strich(d, 15, RUND); if (n > 5) z += strich(`M500,${r1(300 - 60 * (1 - plopp(f, 164, 8)))}l5,150`, 26, RUND); }
    setze(this.zahl, z);
    // Die zweite Hand zählt nach
    const spitzen = this.finger.map(([x, y, a, l]) => [X + x + Math.sin(a * Math.PI / 180) * (l + 78), Y + y - Math.cos(a * Math.PI / 180) * (l + 78)]);
    let l = [[0, 1, 2350, 60], ...this.takt.map((t, i) => [t - 13, 13, spitzen[i][0] + 8, spitzen[i][1] - 6]), [176, 8, spitzen[5][0] + 130, spitzen[5][1] - 120], [196, 20, 2400, 40]];
    const [zx, zy] = lauf(l, f), tipp = this.takt.reduce((s, t) => s + (f >= t - 4 && f < t + 3 ? 12 * Math.sin(Math.PI * (f - t + 4) / 7) : 0), 0);
    setze(this.zeiger, `<g transform="scale(-1 1)">${zeigehand(0, 0, 38, 0.86)}</g>`); schiebe(this.zeiger, zx - tipp * 0.6, zy + tipp);
    const q = plopp(f, 180, 10) * (1 - weg(f, 218, 8));
    setze(this.frage, q > 0.01 ? `<g transform="translate(330 760) rotate(${r1(5 * Math.sin((f - 180) * 0.2))}) scale(${q.toFixed(3)})">${zeichen("?", 0, 0, 330)}</g>` : "");
  }
};

/* ---- 63 Blick unter die Haube ---- */
const motorhaube = {
  n: 210,
  baue(svg) {
    const s = this.s = 4.6, R = "url(#p7h-r)", k = strich.bind(null);
    svg.innerHTML = papier("p7h-r") + `<g transform="translate(850 300)"></g>`;
    const w = svg.lastElementChild, P = (...q) => q.map(x => ipw(...x, s));
    // Wagen: r nach rechts vorn (Kühler), l nach links vorn (Seite)
    const rad = (r, l) => { const [x, y] = ipw(r, l, 15, s); return `<g transform="matrix(1 .5 0 1 ${r1(x)} ${r1(y)})"><circle r="70" fill="${INK}"/><circle r="50" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><circle r="17" fill="${INK}"/></g>`; };
    const L = 4.4, V = 6.6, M = 3.7, U = 14, O = 46;
    this.P = P; this.L = L; this.V = V; this.M = M; this.O = O;
    w.innerHTML = `<g class="hinten">
      ${flaeche(P([M, 0, O], [M, L, O], [M, L, U], [M, 0, U]), R, 5)}
      ${flaeche(P([M, 0, O], [V, 0, O], [V, 0, U], [M, 0, U]), R, 5)}</g>
      <g class="akten"></g>
      <g class="vorn">
      ${flaeche(P([0, L, U], [V, L, U], [V, L, O], [0, L, O]), R, 6)}
      ${flaeche(P([V, 0, U], [V, L, U], [V, L, O], [V, 0, O]), WEISS, 6)}
      ${flaeche(P([0.25, 0.2, O], [M, 0.2, O], [M, L - 0.2, O], [0.25, L - 0.2, O]), WEISS, 5)}
      ${flaeche(P([0.25, L - 0.2, O], [M, L - 0.2, O], [M - 0.75, L - 0.35, 76], [0.8, L - 0.35, 76]), R, 6)}
      ${flaeche(P([M, 0.2, O], [M, L - 0.2, O], [M - 0.75, L - 0.35, 76], [M - 0.75, 0.35, 76]), WEISS, 6)}
      ${flaeche(P([0.8, 0.35, 76], [M - 0.75, 0.35, 76], [M - 0.75, L - 0.35, 76], [0.8, L - 0.35, 76]), WEISS, 6)}
      ${flaeche(P([M - 0.1, 0.55, 50], [M - 0.1, L - 0.55, 50], [M - 0.68, L - 0.65, 72], [M - 0.68, 0.65, 72]), PAPIER, 4)}
      ${flaeche(P([0.65, L - 0.2, 50], [1.75, L - 0.2, 50], [1.75, L - 0.33, 72], [1, L - 0.33, 72]), PAPIER, 4)}${flaeche(P([1.98, L - 0.2, 50], [3.4, L - 0.2, 50], [2.85, L - 0.33, 72], [1.98, L - 0.33, 72]), PAPIER, 4)}
      ${strich(`M${ecken(P([1.9, L, 16], [1.9, L, O]))}M${ecken(P([3.55, L, 16], [3.55, L, O]))}M${ecken(P([3.1, L, 38], [3.35, L, 38]))}`, 5)}
      ${rad(1.35, L)}${rad(5.4, L)}<g class="gesicht"></g></g><g class="haube"></g><g class="blaetter"></g><g class="fig"></g>`;
    const q = c => w.querySelector("." + c);
    [this.akten, this.gesicht, this.haube, this.bl, this.fig] = ["akten", "gesicht", "haube", "blaetter", "fig"].map(q);
    // Drei Stapel alter Akten im Motorraum, hinten zuerst
    let a = "";
    for (const [r, l, z, g] of [[4.05, 0.35, 24, 1.05], [4.05, 0.35, 42, 1.05], [4.2, 2.0, 24, 1.05], [4.2, 2.0, 42, 1.05], [4.2, 2.0, 60, 1.05], [5.35, 0.9, 20, 1.05], [5.35, 0.9, 38, 1.05], [5.2, 2.75, 18, 1.05], [5.2, 2.75, 36, 1.05]]) { const [x, y] = ipw(r, l, z, s); a += `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g})">${TEILE["p7-akten"].replaceAll("server-raster", "p7h-r")}</g>`; }
    this.stapel = a;
    this.ziel = ipw(6.85, 6.15, 0, s);
  },
  zeige(f) {
    const { s, P, L, V, M, O } = this, auf = weg(f, 22, 26) + 0.06 * feder(f, 48, 6, 0.7) * (f > 48) - weg(f, 190, 16), phi = auf * 1.18;
    // Haube: Gelenk an der Scheibe, Vorderkante hebt sich
    const T = V - M, h = (t, l, d = 0) => [M + T * t * Math.cos(phi) - d * Math.sin(phi) / 24, l, O + 24 * T * t * Math.sin(phi) * 0.92 + d];
    const [cx, cy] = ipw(...h(0.52, L / 2, 3), s), e = 58, a = ipw(...h(0.52, L / 2 - 1, 3), s), b = ipw(...h(0.17, L / 2, 3), s), mx = [(a[0] - cx) / 100, (a[1] - cy) / 100, (b[0] - cx) / 100, (b[1] - cy) / 100].map(v => v.toFixed(3)).join(" ");
    const oben = phi < 1.05;
    setze(this.haube, flaeche(P(h(0, 0), h(1, 0), h(1, L), h(0, L)), WEISS, 6) + flaeche(P(h(1, 0), h(1, L), h(1, L, 3.5), h(1, 0, 3.5)), WEISS, 5) + flaeche(P(h(0, L), h(1, L), h(1, L, 3.5), h(0, L, 3.5)), "url(#p7h-r)", 5) + (auf < 0.3 ? flaeche(P(h(0, 0, 3.5), h(1, 0, 3.5), h(1, L, 3.5), h(0, L, 3.5)), WEISS, 6) + `<g transform="matrix(${mx} ${r1(cx)} ${r1(cy)})">${stern(0, 0, 92, GRUEN, 6)}</g>` : ""));
    const raus = weg(f, 40, 16) - weg(f, 186, 10);
    setze(this.akten, auf > 0.02 ? this.stapel : ""); schiebe(this.akten, 0, (1 - Math.min(raus, 1)) * 70 - 9 * feder(f, 56, 5, 0.9) * (f > 56));
    // Gesicht am Kühler: Scheinwerfer als Augen, erst zufrieden, dann ertappt
    const weit = f >= 48 && f < 190, blinz = [12, 104, 150].some(t => f >= t && f < t + 5), blick = weit ? 9 : 0;
    const auge = l => { const [x, y] = ipw(V, l, 33, s); return `<g transform="matrix(1 -.5 0 1 ${r1(x)} ${r1(y)})"><circle r="33" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>${blinz ? strich("M-30,0H30", 7) : `<circle cx="${-blick}" cy="${weit ? 8 : 0}" r="${weit ? 11 : 17}"/>`}</g>`; };
    const [mxx, my] = ipw(V, L / 2, 22, s);
    setze(this.gesicht, auge(0.85) + auge(L - 0.85) + `<g transform="matrix(1 -.5 0 1 ${r1(mxx)} ${r1(my)})">${weit ? strich("M-52,8q13,-18 26,0t26,0t26,0t26,0", 7) : `<path d="M-60,-14H60L44,18H-44Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>${strich("M-24,-14V18M0,-14V18M24,-14V18", 4)}`}</g>`);
    // Aus dem Motorraum fliegen lose Blätter
    let bl = "";
    for (let i = 0; i < 9; i++) { const t = anteil(f, 46 + 3 * i, 62); if (t <= 0 || t >= 1) continue; const [x, y] = ipw(5.1, 1.6, 50, s); bl += `<g transform="translate(${r1(x + (zufall(i) - 0.42) * 900 * t + 26 * Math.sin(t * 9 + i))} ${r1(y - 460 * (0.7 + 0.5 * zufall(i + 20)) * 4 * t * (1 - t) * 0.8 + 420 * t * t)})">${blatt(zufall(i + 4) * 6 + t * 3, t * 9 + i, 1.05 * (1 - 0.0 * t))}</g>`; }
    setze(this.bl, bl);
    const [n, i] = ablauf([[0, "hebt", 0, 0], [8, "hebt", 0, 0.7], [66, "hebt", 8, -0.8], [78, "schaut", 1, 0], [81, "schaut", 0, 0], [84, "schaut", 7, 0], [87, "schaut", 6, 0], [90, "ratlos"], [176, "ratlos", 6, -0.8], [186, "schaut", 6, 0], [189, "schaut", 7, 0], [192, "schaut", 0, 0], [195, "schaut", 1, 0], [198, "schaut", 2, 0]], f);
    stelle(this.fig, n, i, this.ziel[0], this.ziel[1], 1.25, 1);
  }
};

/* ---- 93 Orakel mit Kleingedrucktem ---- */
const orakel = {
  n: 234,
  baue(svg) {
    const s = this.s = 3.25, R = "url(#p7o-r)";
    svg.innerHTML = papier("p7o-r") + `<g transform="translate(840 330)">${kasten(0, 0, -12, 10, 7, 12, s, R, PAPIER)}<g></g><g></g><g></g><g></g><g></g></g>`;
    const w = svg.lastElementChild; [this.streif, this.saeule, this.fig, this.wort, this.fall] = [...w.children].slice(-5);
    // Säule: Stufen, kannelierter Schaft, Kapitell, darauf der Kopf
    const r = 1.2, l = 2.2, a = 3, P = (...q) => ecken(q.map(x => ipw(...x, s))), M = this.M = l + a / 2; let rillen = "";
    for (let i = 1; i < 7; i++) { const u = 0.35 + i * 2.3 / 7; rillen += `M${P([r + a - 0.35, l + u, 22])}L${P([r + a - 0.35, l + u, 74])}M${P([r + u, l + a - 0.35, 22])}L${P([r + u, l + a - 0.35, 74])}`; }
    this.saeule.innerHTML = kasten(r - 0.35, l - 0.35, 0, a + 0.7, a + 0.7, 16, s, R, WEISS, WEISS, 5) + kasten(r + 0.05, l + 0.05, 16, a - 0.1, a - 0.1, 6, s, R, WEISS, WEISS, 5) + kasten(r + 0.35, l + 0.35, 22, a - 0.7, a - 0.7, 52, s, R, WEISS, WEISS, 5) + strich(rillen, 3.5) + kasten(r + 0.05, l + 0.05, 74, a - 0.1, a - 0.1, 6, s, R, WEISS, WEISS, 5) + `<g>${kasten(r + 0.2, l + 0.2, 80, a - 0.4, a - 0.4, 40, s, R, WEISS, WEISS, 5)}<g></g></g>`;
    this.kopf = this.saeule.lastElementChild; this.gesicht = this.kopf.lastElementChild;
    this.kf = [r + a - 0.2, M]; this.rf = r + a + 0.35;
    this.fo = ipw(6.5, 1.1, 0, s);
  },
  zeige(f) {
    const { s, M, rf } = this, P = (...q) => q.map(x => ipw(...x, s));
    const redet = f >= 16 && f < 214, mund = redet ? (f < 60 || f % 60 < 24 ? 0.45 + 0.55 * Math.abs(Math.sin(f * 0.42)) : 0.12) : 0, hebt = 8 * weg(f, 8, 10) - 8 * weg(f, 216, 10);
    this.kopf.setAttribute("transform", `translate(0 ${r1(-hebt)})`);
    // Gesicht auf der rechten Vorderseite: feierlich geschlossene Augen, Bart aus Stein
    const [kx, ky] = ipw(this.kf[0], this.kf[1], 100, s), A = 40;
    setze(this.gesicht, `<g transform="matrix(1 -.5 0 1 ${r1(kx)} ${r1(ky)}) scale(.86)">${strich(`M-${A + 20},-20q20,16 40,0M${A - 20},-20q20,16 40,0`, 7, RUND)}${strich(`M-${A + 24},-46h46M${A - 22},-46h46`, 7)}${strich("M0,-24V8H-12", 6)}<path d="M-34,22H34V${r1(28 + 30 * mund)}H-34Z"/>${strich("M-62,40V76M62,40V76M-40,68V78M-20,68V78M0,68V78M20,68V78M40,68V78", 5)}</g>`);
    // Spruch: ein großes ! mit Strahlen
    const q = plopp(f, 18, 10) * (1 - weg(f, 214, 8)), [bx, by] = [kx + 52, ky + 10], puls = f % 16 < 8 ? 0 : 12;
    setze(this.wort, q > 0.01 ? `<g transform="translate(${r1(bx)} ${r1(by)}) scale(${q.toFixed(3)})">${blase(300, -130, 190, 118, 7)}${zeichen("!", 300, -62, 210)}${f > 28 && f < 70 ? strahlen(300, -130, 235 + puls, 290 + puls, -1.25, 0.7, 6, 10) : ""}</g>` : "");
    // Beipackzettel: läuft aus dem Sockel über die Platte und hängt am Rand hinunter
    const lang = Math.max(26 * Math.pow(anteil(f, 34, 178), 1.25), 0) * (f < 220 ? 1 : 1 - anteil(f, 220, 10)), b = 1.02, rand = 10 - rf, l0 = M - b, l1 = M + b;
    let g = "", d = "", kopfzeile = "";
    if (lang > 0.05) {
      const ort = (u, l) => u <= rand ? ipw(rf + u, l, 1.5, s) : (([x, y]) => [x, y + (u - rand) * 27 * s])(ipw(10, l, 1.5, s));
      const ende = Math.min(lang, rand), knick = lang > rand;
      if (knick) g += flaeche([ort(rand, l0), ort(rand, l1), ort(lang, l1), ort(lang, l0)], WEISS, 5);
      g += flaeche([ort(0, l0), ort(0, l1), ort(ende, l1), ort(ende, l0)], WEISS, 5);
      // Kleingedrucktes wandert mit dem Papier: Zeilenabstand 0,2, ab und zu ein Absatz
      for (let k = 0; k * 0.2 < lang - 0.3; k++) {
        const u = lang - 0.35 - k * 0.2; if (u < 0.06) break;
        if (k % 9 === 8) continue;
        const v = k % 9 === 7 ? 0.45 : 0.86 + 0.1 * zufall(k), p = ort(u, l1 - 0.16), e = ort(u, l1 - 0.16 - (2 * b - 0.32) * v);
        if (k % 9 === 0) kopfzeile += `M${ecken([p])}L${ecken([ort(u, l1 - 1)])}`; else d += `M${ecken([p])}L${ecken([e])}`;
      }
      g += strich(d, 3.2) + strich(kopfzeile, 8);
    }
    const spalt = flaeche(P([rf, l0 - 0.12, 2], [rf, l1 + 0.12, 2], [rf, l1 + 0.12, 7], [rf, l0 - 0.12, 7]), INK, 4);
    setze(this.streif, ""); setze(this.fall, "");
    setze(this.streif, g); setze(this.fig, spalt + "<g></g>"); this.fig._bild = null;
    // Die Figur hört andächtig zu, dann sieht sie das Papier
    const [n, i] = ablauf([[0, "schaut", 2, 0], [76, "schaut", 3, 0], [80, "liest", 0, 0.4], [150, "ueberfordert", 0, 0.6], [212, "ueberfordert", 6, -0.8], [222, "schaut", 4, 0], [225, "schaut", 3, 0], [228, "schaut", 2, 0]], f);
    stelle(this.fig.lastElementChild, n, i, this.fo[0], this.fo[1], 0.95);
  }
};

/* ---- 94 Würfel im Anzug ---- */
const wuerfelAnzug = {
  n: 240,
  baue(svg) {
    const T = this.T = 660;
    svg.innerHTML = papier("p7w-r", 900) + `<g></g><g></g>
      <rect x="374" y="${T + 14}" width="1200" height="226"/>${rechteck(400, T + 40, 1120, 200, WEISS, 7)}${rechteck(430, T + 70, 1060, 140, "url(#p7w-r)", 5)}${rechteck(360, T, 1200, 44, WEISS, 7)}
      <g></g><g></g><g></g>`;
    const g = [...svg.children].filter(e => e.tagName === "g"); [this.koerper, this.kopf, this.blatt, this.arme, this.stempel] = g;
    // Anzug: Jacke, Hemd, Krawatte
    this.koerper.innerHTML = flaeche([[770, T + 4], [742, 470], [800, 418], [1120, 418], [1178, 470], [1150, T + 4]], "url(#p7w-r)", 7) + flaeche([[890, 410], [1030, 410], [960, 620]], WEISS, 6) + flaeche([[890, 410], [842, 424], [866, 500], [840, 512], [958, T], [960, 612]], WEISS, 6) + flaeche([[1030, 410], [1078, 424], [1054, 500], [1080, 512], [962, T], [960, 612]], WEISS, 6) + flaeche([[942, 424], [978, 424], [986, 452], [960, 466], [934, 452]], INK, 5) + flaeche([[948, 464], [972, 464], [990, 560], [960, 596], [930, 560]], INK, 5);
  },
  /* Würfel in Schrägansicht: Drehung um die Hochachse b und die Querachse a, Kante 2h */
  wuerfel(x, y, h, a, b) {
    const dreh = ([p, q, r]) => { let c = Math.cos(a), s = Math.sin(a); [q, r] = [q * c - r * s, q * s + r * c]; c = Math.cos(b); s = Math.sin(b); [p, r] = [p * c + r * s, -p * s + r * c]; c = Math.cos(0.42); s = Math.sin(0.42); return [p, q * c + r * s, -q * s + r * c]; };
    const pt = v => { const [p, q] = dreh(v); return [x + h * p, y + h * q]; };
    const F = [[[0, 0, 1], [1, 0, 0], [0, 1, 0], 1], [[0, 0, -1], [-1, 0, 0], [0, 1, 0], 6], [[1, 0, 0], [0, 0, -1], [0, 1, 0], 2], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], 5], [[0, -1, 0], [1, 0, 0], [0, 0, 1], 3], [[0, 1, 0], [1, 0, 0], [0, 0, -1], 4]];
    const A = 0.5, P = { 1: [[0, 0]], 2: [[-A, -A], [A, A]], 3: [[-A, -A], [0, 0], [A, A]], 4: [[-A, -A], [A, -A], [-A, A], [A, A]], 5: [[-A, -A], [A, -A], [0, 0], [-A, A], [A, A]], 6: [[-A, -A], [A, -A], [-A, 0], [A, 0], [-A, A], [A, A]] };
    const auf = (n, u, v, p, q) => pt([0, 1, 2].map(i => n[i] + u[i] * p + v[i] * q));
    return F.filter(([n]) => dreh(n)[2] > 0.02).map(([n, u, v, z]) => flaeche([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => auf(n, u, v, p, q)), WEISS, 8) + P[z].map(([p, q]) => { const k = []; for (let i = 0; i < 20; i++) { const w = i * PI2 / 20; k.push(auf(n, u, v, p + 0.17 * Math.cos(w), q + 0.17 * Math.sin(w))); } return `<polygon points="${ecken(k)}"/>`; }).join("")).join("");
  },
  antrag: (x, y, g, wert) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g})"><rect x="-72" y="-92" width="160" height="208"/>${rechteck(-80, -100, 160, 200, WEISS, 6)}<rect x="-56" y="-76" width="44" height="44"/>${strich("M4,-66H58M4,-44H40M-56,-10H58M-56,12H58M-56,34H20", 6)}${wert ? (wert > 0 ? rechteck(-10, 14, 76, 76, GRUEN, 6) + haken(28, 55, 54, 11) : rechteck(-10, 14, 76, 76, WEISS, 6) + kreuz(28, 52, 36, 11)) : ""}</g>`,
  zeige(f) {
    const L = 76, k = Math.min(Math.floor(f / L), 2), t = f - k * L, T = this.T, wert = [-1, 1, -1], zurueck = f >= 228;
    // Wurf: der Kopf springt hoch, dreht sich und landet auf einer anderen Seite
    const lage = [[0, 0], [Math.PI / 2, 0], [Math.PI, 0], [Math.PI * 1.5, 0]], v = anteil(t, 16, 22), u = zurueck ? 0 : v, a = lage[k][0] + (Math.PI * 2 + Math.PI / 2) * u, b = -0.55 + Math.PI * 2 * u;
    const hoch = zurueck ? 0 : 150 * 4 * v * (1 - v), duck = t >= 10 && t < 16 ? 10 * (t - 10) / 6 : 14 * feder(t, 38, 4, 0.8) * (t >= 38);
    setze(this.kopf, this.wuerfel(960, 288 - hoch + (zurueck ? 0 : duck), 116, zurueck ? mische(Math.PI * 1.5, Math.PI * 2, weg(f, 228, 11)) : a, b));
    // Antrag gleitet herein, wird gestempelt und legt sich zu den anderen
    const fach = i => [1660, 250 + i * 235];
    let h = "", vorn = "";
    for (let i = 0; i <= k; i++) {
      const s = f - i * L, hin = weg(s, 0, 14), fort = weg(s, 58, 16), [fx, fy] = fach(i), g = 1.05;
      const x = mische(mische(-130, 960, hin), fx, fort), y = mische(mische(500, 780, hin), fy, fort) - 60 * Math.sin(Math.PI * fort);
      const weg3 = f >= 228 ? 460 * anteil(f, 228, 10) : 0;
      h += this.antrag(x + weg3, y, g, s >= 49 ? wert[i] : 0);
    }
    setze(this.blatt, h);
    // Arme: rechts der Stempel, links hält das Blatt
    const heb = weg(t, 38, 7) - weg(t, 45, 4), sx = mische(1090, 992, weg(t, 36, 9) - weg(t, 54, 9)), sy = 742 - 130 * heb + (t >= 49 || t < 38 ? -18 * weg(t, 50, 6) * (1 - weg(t, 60, 8)) : 0);
    const an = zurueck ? 0 : weg(t, 36, 9) - weg(t, 54, 9), px = mische(1128, 992, an), py = mische(T - 4, 740, an) - 150 * heb;
    const st = `<g transform="translate(${r1(px)} ${r1(py)})">${rechteck(-42, 44, 84, 26, INK, 4)}${rechteck(-32, 26, 64, 20, WEISS, 6)}${rechteck(-11, -30, 22, 56, WEISS, 6)}</g>`;
    const halt = zurueck ? 0 : weg(t, 8, 8) - weg(t, 54, 8), lx = mische(812, 888, halt), ly = mische(T - 6, 726, halt);
    const arm = (s, hx, hy) => { const e = [s < 0 ? mische(728, 742, halt) : mische(1206, 1190, an), 610 + (s < 0 ? 0 : -40 * heb)]; return zug([[960 + s * 172, 490], e, [hx, hy]], 78, INK) + zug([[960 + s * 172, 490], e, [hx, hy]], 66, "#fff") + zug([[960 + s * 172, 490], e, [mische(hx, e[0], 0.18), mische(hy, e[1], 0.18)]], 66, "url(#p7w-r)"); };
    const faust = (x, y) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="40" ry="33" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`;
    setze(this.arme, arm(-1, lx, ly) + faust(lx, ly));
    setze(this.stempel, st + arm(1, px + 6, py - 4) + faust(px, py - 6));
  }
};

/* ---- 95 Lernende Kopiermaschine ---- */
const kopierKette = {
  n: 216,
  baue(svg) {
    svg.innerHTML = papier("p7k-r") + strich("M60,150H1860", 7) + "<g></g><g></g><g></g>" + strich("M60,838H1860M60,862H1860", 6);
    [this.kopien, this.licht, this.maschine] = [...svg.children].slice(-4, -1);
    // Vorlage: Haus mit Baum und zwei Zeilen Text, als Punktzüge in feinen Schritten
    const zuege = [[[-78, 30], [-78, -34], [-28, -84], [22, -34], [22, 30], [-78, 30]], [[-88, -26], [-28, -88], [32, -26]], [[-40, 30], [-40, -6], [-14, -6], [-14, 30]], [[-62, -26], [-46, -26], [-46, -10], [-62, -10], [-62, -26]], [[66, 30], [66, -10]], [[66, -10], [46, -22], [44, -46], [66, -62], [88, -46], [86, -22], [66, -10]], [[-90, 30], [94, 30]], [[-90, 62], [86, 62]], [[-90, 88], [40, 88]]];
    this.z = zuege.map(p => { const q = []; for (let i = 0; i + 1 < p.length; i++) { const n = Math.max(Math.round(Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / 13), 1); for (let j = 0; j < n; j++) q.push([mische(p[i][0], p[i + 1][0], j / n), mische(p[i][1], p[i + 1][1], j / n)]); } q.push(p[p.length - 1]); return q; });
    this.stufen = [0, 1, 2, 3, 4, 5].map(k => this.blatt(k));
  },
  /* Kopie der Stufe k: jede Kopie erbt den Fehler der vorigen und macht ihn größer */
  blatt(k) {
    const weit = [0, 5, 13, 26, 38, 40][k], dick = [6, 7.5, 11, 17, 30, 62][k], eng = [1, 1, 0.97, 0.88, 0.72, 0.42][k];
    const d = this.z.map((p, i) => "M" + ecken(p.map(([x, y], j) => { let a = 0, b = 0; for (let m = 1; m <= k; m++) { a += zufall(i * 31 + j * 7 + m * 101) - 0.5; b += zufall(i * 17 + j * 13 + m * 211) - 0.5; } return [x * eng + a * weit / Math.sqrt(k || 1), (y - 4) * eng + 4 + b * weit / Math.sqrt(k || 1)]; }))).join("");
    let staub = ""; for (let i = 0; i < k * k * 2; i++) { const r = 2 + 5 * zufall(i + 90) * k / 3; staub += `<rect x="${r1(-112 + 218 * zufall(i * 3 + 7))}" y="${r1(-138 + 270 * zufall(i * 5 + 3))}" width="${r1(r)}" height="${r1(r)}"/>`; }
    return `<rect x="-114" y="-142" width="248" height="304"/>${rechteck(-124, -152, 248, 304, WEISS, 6)}<clipPath id="p7k-c${k}"><rect x="-120" y="-148" width="240" height="296"/></clipPath><g clip-path="url(#p7k-c${k})"><path d="${d}" fill="none" stroke="${INK}" stroke-width="${dick}"${RUND}/>${staub}</g>`;
  },
  zeige(f) {
    const D = 34, fall = f > 200 ? 900 * ((f - 200) / 15) ** 2 : 0, X = k => 210 + k * 300, Y = 318, ab = 10, t = f - ab, k = Math.max(0, Math.min(Math.floor(t / D), 4)), s = t < 0 ? -1 : Math.min(t - k * D, D), fertig = t >= 5 * D;
    const u = fertig ? 1 : s < 0 ? 0 : weg(s, 12, 14);
    // Maschine steht unter der letzten Kopie, liest sie und druckt die nächste daneben
    const mx = mische(mische(X(k), X(k + 1), u), X(0), weg(f, 200, 15)), ruettel = !fertig && s >= 12 && s < 26 ? 3 * Math.sin(f * 2.4) : 0;
    let g = "";
    for (let i = 0; i < 6; i++) {
      const neu = i === k + 1 && !fertig;
      if (i > k + 1 || (neu && s < 20)) continue;
      const h = neu ? weg(s, 20, 13) : 1, y = mische(720, Y, h) + (i ? fall : 0);
      g += `<g transform="translate(${X(i)} ${r1(y)})">${this.stufen[i]}${h > 0.98 ? rechteck(-14, -178, 28, 50, WEISS, 6) + strich("M0,-172V-140", 5) : ""}</g>`;
    }
    setze(this.kopien, g);
    // Lichtleiste liest von oben nach unten
    const l = !fertig && s >= 0 && s < 12 ? anteil(s, 0, 11) : -1;
    setze(this.licht, l >= 0 ? strich(`M${X(k) - 150},${r1(Y - 152 + 304 * l)}H${X(k) + 150}`, 14) + strich(`M${X(k) - 146},${r1(Y - 152 + 304 * l)}H${X(k) + 146}`, 5).replace(INK, WEISS) + strich(`M${X(k) - 60},640L${X(k) - 146},${r1(Y - 140 + 304 * l)}M${X(k) + 60},640L${X(k) + 146},${r1(Y - 140 + 304 * l)}`, 4, ' stroke-dasharray="14 12"') : "");
    const zu = fertig ? weg(f, 180, 8) - weg(f, 199, 4) : 0, [ax, ay] = [mx + ruettel, 640];
    const auge = o => zu > 0.5 ? kreuz(o, 60, 30, 8) : `<circle cx="${o}" cy="60" r="19" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><circle cx="${o + (u > 0.05 && u < 0.95 ? 7 : 0)}" cy="${l >= 0 ? 52 : 60}" r="8"/>`;
    setze(this.maschine, `<rect x="-116" y="14" width="260" height="172"/>${rechteck(-130, 0, 260, 172, WEISS, 7)}${rechteck(-150, -22, 300, 30, WEISS, 7)}<rect x="-128" y="-14" width="256" height="13"/>${rechteck(-100, 102, 200, 48, "url(#p7k-r)", 5)}${auge(-50)}${auge(50)}<circle cx="-88" cy="190" r="22" fill="${WEISS}" stroke="${INK}" stroke-width="8"/><circle cx="88" cy="190" r="22" fill="${WEISS}" stroke="${INK}" stroke-width="8"/>`);
    schiebe(this.maschine, ax, ay - 16);
  }
};

/* ---- 125 Heiße Luft ---- */
const heisseLuft = {
  n: 234,
  baue(svg) {
    svg.innerHTML = papier("p7l-r", 880) + "<g></g><g></g><g></g><g></g><g></g>";
    [this.stativ, this.bild, this.f, this.p1, this.p2] = [...svg.children].slice(-5);
    // Umriss mit 96 Punkten: Leinwand (Rechteck) und Ballon (Tropfen), Punkt für Punkt gemischt
    this.eck = []; this.rund = []; const B = 430, Hh = 250, N = 96;
    for (let i = 0; i < N; i++) {
      const a = i / N * PI2, c = Math.cos(a), s = Math.sin(a), m = Math.max(Math.abs(c) / B, Math.abs(s) / Hh);
      this.eck.push([c / m, s / m]);
      const q = Math.max(s, 0), schmal = 1 - 0.36 * q ** 1.6; this.rund.push([c * 330 * schmal, s * (s > 0 ? 380 : 310)]);
    }
  },
  zeige(f) {
    const X = 1010, G = 1.3, bl = Math.min(weg(f, 34, 24) * 0.55 + weg(f, 60, 26) * 0.45, 1), auf = Math.pow(anteil(f, 88, 112), 1.7), wind = Math.sin((f - 88) * 0.07) * Math.min(anteil(f, 88, 40), 1);
    const prall = f >= 34 && f < 88 ? 1 + 0.02 * Math.sin(f * 1.1) : 1, cx = X + 150 * wind, cy = mische(400, 340, bl) - 230 * weg(f, 60, 28) - 1300 * auf;
    // neue Runde: die nächste Leinwand fährt von oben herunter
    const neuA = f >= 210 ? weg(f, 210, 22) : 0, fort = f >= 206;
    const form = u => this.eck.map((p, i) => [mische(p[0], this.rund[i][0], u) * prall, mische(p[1], this.rund[i][1], u) * prall]);
    // Inhalt der Folie wölbt sich mit: große Säulen, Pfeil nach oben
    const inh = u => { const w = (x, y) => { const k = 1 + 0.2 * u * (1 - (x / 430) ** 2 * 0.8), q = 1 - 0.28 * u * (y / 250) ** 2; return [x * q * (1 - 0.1 * u), y * k * (1 + 0.12 * u)]; }; const lin = p => { let d = "M" + ecken([w(...p[0])]); for (let i = 0; i + 1 < p.length; i++) for (let j = 1; j <= 8; j++) d += "L" + ecken([w(mische(p[i][0], p[i + 1][0], j / 8), mische(p[i][1], p[i + 1][1], j / 8))]); return d; };
      let g = ""; [[-260, 60], [-150, 110], [-40, 175], [70, 260]].forEach(([x, h]) => { g += `<path d="${lin([[x, 170], [x, 170 - h], [x + 72, 170 - h], [x + 72, 170], [x, 170]])}Z" fill="url(#p7l-r)" stroke="${INK}" stroke-width="6"/>`; });
      return g + strich(lin([[-320, 170], [300, 170]]), 7) + strich(lin([[-290, 40], [-120, -30], [20, -110], [250, -180]]), 13) + strich(lin([[176, -186], [252, -181], [214, -114]]), 13) + (u > 0.6 ? strich(lin([[270, -20], [262, 90]]), 7, RUND) : ""); };
    const blattform = (u, x, y) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(5 * wind * u)})">${u < 0.02 ? `<rect x="-416" y="-236" width="860" height="500"/>` : ""}${flaeche(form(u), WEISS, 8)}${inh(u)}${u > 0.5 ? flaeche([[-20, 380 * u], [20, 380 * u], [30, 380 * u + 30], [-30, 380 * u + 30]], WEISS, 7) : ""}</g>`;
    setze(this.bild, (fort ? "" : blattform(bl, cx, cy)) + (neuA > 0 ? blattform(0, X, mische(-400, 400, neuA)) : ""));
    // Stativ bleibt stehen
    setze(this.stativ, strich(`M${X},640V800M${X},800L${X - 120},880M${X},800L${X + 120},880`, 9) + rechteck(X - 40, 640, 80, 22, WEISS, 7));
    // Vortragender: redet, greift zu, hebt ab
    const haengt = f >= 88;
    const seil = cx + 5 * wind, KN = 408;
    let schnur = "";
    if (f < 206) {
      if (!haengt) {
        const [n, i] = ablauf([[0, "vortrag", 0, 0], [8, "vortrag", 0, 0.4], [30, "vortrag", 6, -0.3], [44, "vortrag", 0, 0.5], [62, "schaut", 6, 0], [70, "schaut", 7, 0]], f), gx = mische(400, X, weg(f, 70, 18));
        stelle(this.f, f >= 70 ? "geht" : n, f >= 70 ? schritt(gx - 400, G) : i, gx, 854, G);
      } else {
        const pend = Math.sin((f - 88) * 0.16) * 9 * Math.min(anteil(f, 88, 24), 1), i = Math.round(2 + 2 * Math.sin((f - 88) * 0.4));
        stelle(this.f, "haengt", i, seil - Math.sin(pend * Math.PI / 180) * 380, Math.min(cy + KN + 440, 854), G, 1, 5, ` rotate(${r1(pend)})`);
        const m = MASS[K].haengt[i], c = Math.cos(pend * Math.PI / 180), s = Math.sin(pend * Math.PI / 180), fx0 = seil - Math.sin(pend * Math.PI / 180) * 380, fy0 = Math.min(cy + KN + 440, 854);
        for (const q of [0, 2]) { const hx = m[q] * G, hy = (m[q + 1] - 12) * G; schnur += `M${r1(cx)},${r1(cy + KN)}L${r1(fx0 + hx * c - hy * s)},${r1(fy0 + hx * s + hy * c)}`; }
      }
    } else { const gx = mische(-120, 400, anteil(f, 208, 24)); const steht = f >= 232; stelle(this.f, steht ? "vortrag" : "geht", steht ? 0 : schritt(gx, G), gx, 854, G); }
    if (bl > 0.6 && f < 88) schnur = `M${r1(cx)},${r1(cy + KN)}q22,30 0,60t0,60`;
    setze(this.p1, (schnur ? strich(schnur, 5) : "") + "<g></g>"); this.p1._bild = null; setze(this.p2, "<g></g>"); this.p2._bild = null;
    // Publikum von hinten, unten im Bild
    const kopf = Math.min(Math.max(f - 80, 0) * 0.3, 11) - Math.max(f - 206, 0) * 0.5;
    stelle(this.p1.lastElementChild, "publikum1", Math.max(kopf, 0), 1420, 1060, 1.45, -1);
    stelle(this.p2.lastElementChild, "publikum2", Math.max(kopf - 6, 0), 1720, 1060, 1.45, 1);
  }
};

/* ---- 135 KI in der Bibliothek ---- */
const leeresFach = {
  n: 240,
  baue(svg) {
    svg.innerHTML = papier("p7b-r", 850) + "<g></g><g></g><g></g><g></g><g></g>";
    [this.regal, this.lueckeG, this.robo, this.f, this.vorn] = [...svg.children].slice(-5);
    // Regal: drei Böden, Bücher in wechselnden Breiten, im mittleren Fach fehlt eines
    const X0 = this.X0 = 1010, B = 780, Y0 = 110, FH = 236; let g = `<rect x="${X0 + 14}" y="${Y0 + 14}" width="${B}" height="${850 - Y0 - 14}"/>${rechteck(X0, Y0, B, 850 - Y0, "url(#p7b-r)", 8)}`;
    for (let r = 0; r < 3; r++) {
      const boden = Y0 + 24 + (r + 1) * FH - 14; let x = X0 + 34, i = r * 40;
      g += `<rect x="${X0 + 24}" y="${Y0 + 24 + r * FH}" width="${B - 48}" height="${FH - 14}" fill="${PAPIER}" stroke="${INK}" stroke-width="5"/>`;
      while (x < X0 + B - 70) {
        const b = 34 + Math.floor(zufall(i + 3) * 4) * 9, h = 150 + Math.floor(zufall(i + 50) * 4) * 14;
        if (r === 1 && x > X0 + 330 && !this.luecke) { this.luecke = [x + 6, boden - 196, 118, 196]; x += 130; continue; }
        if (x + b > X0 + B - 34) break;
        const art = Math.floor(zufall(i + 90) * 4);
        g += rechteck(x, boden - h, b, h, art === 3 ? "url(#p7b-r)" : WEISS, 5) + (art === 0 ? strich(`M${x},${boden - h + 24}h${b}M${x},${boden - 30}h${b}`, 4) : art === 1 ? strich(`M${x + b / 2},${boden - h + 26}v${h * 0.4}`, 5) : art === 2 ? `<rect x="${x + 8}" y="${boden - h + 30}" width="${b - 16}" height="36"/>` : "");
        x += b; i++;
      }
    }
    this.regal.innerHTML = g;
    const [lx, ly] = this.luecke;
    // Spinnweben in der oberen Ecke und ein leerer Umriss
    const faden = [0, 0.42, 0.85, 1.28, 1.6].map(a => [Math.cos(a), Math.sin(a)]), wo = (k, r) => [lx - 4 + faden[k][0] * r, ly - 22 + faden[k][1] * r];
    this.webe = strich(faden.map((_, k) => `M${ecken([wo(k, 0)])}L${ecken([wo(k, 122)])}`).join("") + [34, 66, 98].map(r => "M" + ecken([wo(0, r)]) + [1, 2, 3, 4].map(k => { const p = wo(k - 1, r), q = wo(k, r), m = [(p[0] + q[0]) / 2 - (faden[k][0] + faden[k - 1][0]) * r * 0.08, (p[1] + q[1]) / 2 - (faden[k][1] + faden[k - 1][1]) * r * 0.08]; return `Q${ecken([m])} ${ecken([q])}`; }).join("")).join(""), 3.5);
    this.roboX = 300;
  },
  buch: (x, y, g) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g})"><rect x="-50" y="-70" width="122" height="158"/>${rechteck(-61, -80, 122, 158, GRUEN, 7)}${strich("M-40,-80V78", 6)}${stern(12, -10, 42, WEISS, 6)}</g>`,
  zeige(f) {
    const { roboX: X, luecke: [lx, ly, lb, lh] } = this, B = 850, redet = f >= 12 && f < 66 || f >= 176 && f < 222, zeigt = weg(f, 40, 10) - weg(f, 150, 10) + weg(f, 174, 9) - weg(f, 222, 10);
    // Roboter aus Kästen
    const nick = redet ? 5 * Math.sin(f * 0.55) : 0, blinz = [30, 110, 160].some(t => f >= t && f < t + 5), y = B - 34, h = [X + mische(150, 262, zeigt), y - mische(150, 300, zeigt)];
    const auge = o => blinz ? strich(`M${o - 22},-8h44`, 9) : `<rect x="${o - 20}" y="-30" width="40" height="44"/><rect x="${o + 2}" y="-24" width="13" height="13" fill="${WEISS}"/>`;
    const arm = (sx, p, q) => strich(`M${sx},${y - 262}L${ecken([p])}L${ecken([q])}`, 40, ' stroke-linejoin="miter"') + strich(`M${sx},${y - 262}L${ecken([p])}L${ecken([q])}`, 26, ' stroke-linejoin="miter"').replace(INK, WEISS) + `<g transform="translate(${ecken([q]).replace(",", " ")})">${rechteck(-24, -24, 48, 48, WEISS, 7)}</g>`;
    setze(this.robo, strich(`M${X - 52},${y - 120}V${y}M${X + 52},${y - 120}V${y}`, 40) + strich(`M${X - 52},${y - 120}V${y}M${X + 52},${y - 120}V${y}`, 26).replace(INK, WEISS) + rechteck(X - 92, y - 8, 74, 40, WEISS, 7) + rechteck(X + 14, y - 8, 74, 40, WEISS, 7) +
      arm(X - 110, [X - 158, y - 200], [X - 148, y - 130]) + rechteck(X - 112, y - 300, 224, 190, WEISS, 8) + rechteck(X - 70, y - 258, 140, 80, "url(#p7b-r)", 5) + stern(X, y - 218, 30, WEISS, 5) + arm(X + 110, [X + mische(160, 190, zeigt), y - mische(210, 262, zeigt)], h) + rechteck(X - 28, y - 330, 56, 34, WEISS, 7) +
      `<g transform="translate(${X} ${r1(y - 400 + nick)})">${strich("M0,-78V-120", 8)}${rechteck(-14, -146, 28, 28, WEISS, 7)}${rechteck(-126, -78, 252, 156, WEISS, 8)}${rechteck(-98, -56, 196, 88, PAPIER, 5)}${auge(-46)}${auge(46)}${redet && f % 8 < 4 ? `<rect x="-34" y="42" width="68" height="24"/>` : strich("M-34,54h68", 8)}</g>`);
    // Empfehlung mit Bild des Buchs
    const q = plopp(f, 14, 10) * (1 - weg(f, 224, 10));
    let v = q > 0.01 ? `<g transform="translate(${X + 126} ${y - 440}) scale(${(q * (1 + (redet ? 0.02 * Math.sin(f * 0.5) : 0))).toFixed(3)})">${blase(252, -150, 176, 130, 7)}${this.buch(248, -148, 1.12)}</g>` : "";
    // Lücke: Umriss, der blinkt, solange die Figur davor steht
    const gefunden = f >= 116 && f < 228;
    setze(this.lueckeG, `<rect x="${lx}" y="${ly}" width="${lb}" height="${lh}" fill="none" stroke="${INK}" stroke-width="6" stroke-dasharray="14 11"/>` + this.webe + (gefunden ? strahlen(lx + lb / 2, ly + lh / 2, 140, 190, -2.5, -0.65, 5, 9) : ""));
    // Figur: hört zu, geht zum Regal, greift ins Leere, zuckt mit den Schultern
    const G = 1.45, A = 830, Z = lx + 232, gx = mische(A, Z, anteil(f, 62, 36)) - (f >= 206 ? (Z - A) * anteil(f, 206, 34) : 0), nachRechts = f < 200;
    const [n, i] = ablauf([[0, "schaut", 4, 0], [56, "schaut", 5, 0], [59, "schaut", 6, 0], [62, "geht"], [98, "schaut", 7, 0], [101, "greift", 0, 0.5], [128, "greift", 6, -0.8], [136, "schaut", 1, 0], [139, "schaut", 2, 0], [142, "schaut", 4, 0], [145, "ratlos", 0, 0.5], [198, "ratlos", 6, -1], [203, "schaut", 4, 0], [206, "geht"]], f);
    stelle(this.f, n, n === "geht" ? schritt(Math.abs(gx - (nachRechts ? A : Z)), G) : i, gx, B - 22, G, n === "geht" && !nachRechts ? -1 : 1);
    setze(this.vorn, v);
  }
};

/* ---- 142 Anleitung aus dem Automaten ---- */
const anleitungAutomat = {
  n: 246,
  baue(svg) {
    const B = this.B = 850, X = this.X = 1010, R = "url(#p7m-r)";
    svg.innerHTML = papier("p7m-r", B) + "<g></g><g></g><g></g>";
    [this.auto, this.papierG, this.f] = [...svg.children].slice(-3);
    // Der Automat füllt fast die Höhe: Kästen, Rohre, Zeiger, Lüftung, unten der Schlitz
    let g = `<rect x="${X + 16}" y="96" width="800" height="${B - 96}"/>${rechteck(X, 80, 800, B - 80, WEISS, 9)}${rechteck(X + 60, 26, 210, 58, R, 7)}${rechteck(X + 470, 0, 80, 84, WEISS, 7)}${rechteck(X + 590, 40, 130, 44, WEISS, 7)}`;
    g += rechteck(X + 60, 140, 420, 260, PAPIER, 8);                                    // Anzeige
    for (let i = 0; i < 7; i++) g += strich(`M${X + 540},${156 + i * 34}H${X + 740}`, 9);   // Lüftung
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) g += rechteck(X + 330 + c * 68, 460 + r * 62, 44, 38, (r * 5 + c * 3) % 4 ? WEISS : INK, 5);
    g += rechteck(X + 60, 450, 210, 170, R, 6) + strich(`M${X + 60},535H${X + 270}M${X + 165},450V620`, 5) + strich(`M${X},690H${X + 800}`, 6) + rechteck(X + 330, 720, 400, 96, R, 6) + strich(`M${X + 463},720V816M${X + 596},720V816`, 5);
    this.auto.innerHTML = `<g>${g}<g></g><g></g></g>`; this.rumpf = this.auto.firstChild; [this.gesicht, this.lampe] = [...this.rumpf.children].slice(-2);
    this.rumpf.insertAdjacentHTML("beforeend", rechteck(X - 26, B - 108, 60, 74, WEISS, 7) + `<rect x="${X - 26}" y="${B - 84}" width="14" height="26"/>`);
    // Seiten der Anleitung, von vorn nach hinten: Zahnrad, Pfeil, Glühbirne, Hand, Stecker als Strichbilder, dazu Zeilen
    const rad = strahlen(0, 0, 15, 27, 0, PI2 * 7 / 8, 8, 8) + `<circle r="15" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`;
    this.seite = [rad, strich("M-26,0H20M4,-18L24,0L4,18", 6), rechteck(-22, -22, 44, 44, WEISS, 5) + strich("M-22,0H22M0,-22V22", 4), strich("M-26,18V-20M-26,18H26M-18,8L-4,-6L8,2L24,-18", 5), stern(0, 0, 28, WEISS, 5), strich("M-20,-20L20,20M20,-20L-20,20", 6) + `<circle cx="0" cy="0" r="8"/>`];
  },
  zeige(f) {
    const { B, X } = this, G = 0.62, SX = X - 26, Y = B - 34;
    // Fünf Rucke, dazwischen Kraft holen
    const T = [18, 52, 86, 120, 154], D = 150, zug5 = T.reduce((s, t) => s + weg(f, t, 16), 0), ende = f >= 178, L0 = 52, lang = L0 + zug5 * D, spannt = T.some(t => f >= t && f < t + 13);
    const einzug = weg(f, 232, 13), L = mische(lang, L0, einzug), px = SX - L;
    // Papierbahn: nah am Boden, mit Knicken alle 150, gehalten auf Handhöhe
    const wo = u => { const q = u / L, durch = spannt ? 4 : 26 * Math.min(L / 300, 1); return [SX - u, Y - 72 + (1 - q) * 38 + durch * 4 * q * (1 - q) - 2]; };
    let oben = [], unten = [], n = Math.max(Math.ceil(L / 25), 2);
    for (let i = 0; i <= n; i++) { const [x, y] = wo(L * i / n); oben.push([x, y - 40]); unten.unshift([x, y + 40]); }
    let g = flaeche([...oben, ...unten], WEISS, 6);
    for (let k = 0; k * D < L; k++) { const u = L - k * D; if (k && u > 8) { const [x, y] = wo(u); g += strich(`M${r1(x)},${r1(y - 40)}V${r1(y + 40)}`, 4, ' stroke-dasharray="8 6"'); } const m = u - 44; if (m > 26) { const [x, y] = wo(m); g += `<g transform="translate(${r1(x)} ${r1(y)}) scale(.98)">${this.seite[k % 6]}</g>`; } const v = u - 76; if (v > 56) { const a = wo(v), b = wo(v - 50); g += strich([-16, 0, 16].map((o, j) => `M${r1(a[0])},${r1(a[1] + o)}L${r1(mische(a[0], b[0], j === 2 ? 0.5 : 1))},${r1(mische(a[1], b[1], j === 2 ? 0.5 : 1) + o)}`).join(""), 5); } }
    setze(this.papierG, g);
    // Figur zieht rückwärts
    let name = "zieht", i = 0;
    if (f < 178) { const t = T.find(q => f >= q - 8 && f < q + 22); i = t === undefined ? 0 : f < t ? 0 : f < t + 12 ? (f - t) * 0.9 : 6 - (f - t - 12) * 0.6; }
    else [name, i] = ablauf([[178, "schaut", 7, 0], [182, "schaut", 6, 0], [186, "froh", 0, 0.6], [226, "froh", 6, -1], [233, "schaut", 7, 0], [236, "zieht", 0, 0]], f);
    const griff = name === "zieht" ? hand("zieht", i, 1, 0, 0, G)[0] : 92 * G;
    stelle(this.f, name, i, px - (name === "zieht" ? griff - 8 : 46), Y + 8, G, 1, 4.6);
    // Automat ächzt bei jedem Ruck, am Ende geht ihm das grüne Licht auf
    const ruck = T.reduce((s, t) => s + (f >= t && f < t + 16 ? 5 * Math.sin((f - t) * 1.5) * (1 - (f - t) / 16) : 0), 0), klar = ende && f < 232;
    schiebe(this.rumpf, ruck + (X - 26) * 0.1, B * 0.1, " scale(.9)");
    const [gx, gy] = [X + 270, 270];
    const auge = o => spannt ? strich(`M${gx + o - 28},${gy - 38}l${o < 0 ? 40 : 28},${18}M${gx + o - 28},${gy - 2}l${o < 0 ? 40 : 28},${-18}`, 9, RUND) : klar ? strich(`M${gx + o - 32},${gy - 8}q32,-46 64,0`, 11, RUND) : `<rect x="${gx + o - 18}" y="${gy - 48}" width="36" height="${[8, 40][f % 70 < 5 ? 0 : 1]}"/>`;
    setze(this.gesicht, auge(-90) + auge(90) + (klar ? `<path d="M${gx - 80},${gy + 40}h160q-10,56 -80,56t-80,-56Z" fill="${WEISS}" stroke="${INK}" stroke-width="8"/>` : spannt ? strich(`M${gx - 80},${gy + 66}l27,-22l27,22l26,-22l27,22l26,-22l27,22`, 10) : strich(`M${gx - 60},${gy + 60}h120`, 11)));
    const an = plopp(f, 180, 9) * (1 - weg(f, 230, 6)); const l = rechteck(X + 604, 6, 104, 40, WEISS, 7) + (an > 0.01 ? `<rect x="${X + 604}" y="6" width="104" height="${r1(78)}" fill="${GRUEN}" stroke="${INK}" stroke-width="7"/>` + strahlen(X + 656, 60, 90, 130, -Math.PI * 1.02, -Math.PI * -0.02, 6, 9) : "");
    setze(this.lampe, l);
  }
};

Object.assign(EFFEKTE, { papageiRechner, sechsterFinger, motorhaube, orakel, wuerfelAnzug, kopierKette, heisseLuft, leeresFach, anleitungAutomat });
}
