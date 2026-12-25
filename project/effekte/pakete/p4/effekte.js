/* Spezialeffekte, Paket 4: Räume, Kamera, Maßstab. Aufbau: pipeline/LIESMICH.md */
"use strict";
{
/* ---- Figurenbilder ------------------------------------------------------
   SPUR[kürzel][name][i] liegt gepackt vor (figuren.py), hier wieder als SVG, Fußpunkt bei (0, 0). */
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
const DICK = 1.45;                                              // Umriss der Figur im Verhältnis zu den Strichen daneben
const nummer = (k, name, i) => Math.min(Math.max(Math.floor(i), 0), SPUR[k][name].length - 1);
function figur(k, name, i = 0) {
  const j = nummer(k, name, i), s = k + "/" + name + j;
  if (!fertig.has(s)) fertig.set(s, SPUR[k][name][j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(w * DICK)}"`));
  return fertig.get(s);
}
const haende = (k, name, i = 0) => MASS[k][name][nummer(k, name, i)];
const SCHRITT = 0.864;                                          // Weg eines Doppelschritts am Boden
const gangbild = weit => ((weit / SCHRITT) % 1 + 1) % 1 * 12;
/* Ablauf einer Figur: Liste [ab, name, erstes Bild, Bilder je Schritt (negativ: rückwärts)] */
function haltung(plan, f) { let p = plan[0]; for (const q of plan) if (f >= q[0]) p = q; return [p[1], (p[2] || 0) + (p[3] ? (f - p[0]) / p[3] : 0)]; }

/* ---- Kleine Helfer ------------------------------------------------------ */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const strich = (d, w = 3.8, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${mehr}/>`;
const rechteck = (x, y, b, h, fill = WEISS, w = 6) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const flaeche = (p, fill = WEISS, w = 3.8) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const linie = (...p) => "M" + ecken(p).replace(/ /g, "L");
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const sanft = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const huepf = (f, ab, n, h) => { const u = anteil(f, ab, n); return 4 * h * u * (1 - u); };
const wackel = (f, ab, n, w = 1) => f < ab || f > ab + n ? 0 : w * Math.sin((f - ab) * 1.9) * (1 - (f - ab) / n);
const blatt0 = (id, innen) => `<defs>${RASTER(id)}<pattern id="${id}l" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#fff"/><circle cx="4.5" cy="4.5" r=".9"/></pattern></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const teil = (name, id) => TEILE[name].replaceAll("server-raster", id);
/* Blase mit Zeichen, Spitze bei (0, 0) */
const blase = (x, y, a, b, innen = "") => `<path d="M0,0L${r1(x - a * 0.6)},${r1(y + b * 0.8)}A${a},${b} 0 1 1 ${r1(x - a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${innen}`;
/* Striche mit dehnbarer Breite: --k an der Gruppe hält sie bei einer Kamerafahrt gleich stark */
const dehnbar = svg => svg.replace(/stroke-width="([\d.]+)"/g, (_, w) => `style="stroke-width:calc(${w}px*var(--k,1))"`);

/* ---- Körper im Raum ------------------------------------------------------
   Quader, frei um die Hochachse gedreht. m Mitte am Boden [r, l], z Unterkante, a Tiefe, b Breite, h Höhe,
   w Drehung in rad: 0 blickt nach rechts vorn, π/2 nach links vorn, π nach hinten.
   male.vorn(q) zeichnet auf die Fläche, q(u, v) mit u 0…1 von links nach rechts, v 0…1 von unten nach oben. */
function quader(s, { m, z = 0, a, b, h, w = 0, raster, oben = WEISS, seiten = {}, male = {}, strich: d = 3.8 }) {
  const c = Math.cos(w), n = Math.sin(w), ort = (x, y, zz) => ipw(m[0] + x * c - y * n, m[1] + x * n + y * c, zz, s);
  let g = "";
  ["vorn", "links", "hinten", "rechts"].map((name, i) => {      // Normalen im Abstand von 90 Grad
    const e = [[1, 0], [0, 1], [-1, 0], [0, -1]][i], nr = e[0] * c - e[1] * n, nl = e[0] * n + e[1] * c;
    return { name, e, nr, nl };
  }).filter(q => q.nr + q.nl > 0.001).sort((x, y) => x.nr + x.nl - y.nr - y.nl).forEach(({ name, e, nr, nl }) => {
    const tief = e[0] ? a / 2 : b / 2, breit = e[0] ? b : a, re = [e[1], -e[0]];
    const q = (u, v) => ort(e[0] * tief + re[0] * (u - 0.5) * breit, e[1] * tief + re[1] * (u - 0.5) * breit, z + v * h);
    g += flaeche([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], seiten[name] || (nl > nr + 0.001 ? raster : WEISS), d);
    if (male[name]) g += male[name](q);
  });
  const o = (u, v) => ort((0.5 - v) * a, (0.5 - u) * b, z + h);  // Deckfläche, von vorn gesehen: u nach rechts, v nach hinten
  const vor = (u, v) => ort((0.5 - v) * a, (0.5 - u) * b, z + h);
  g += flaeche([o(0, 0), o(1, 0), o(1, 1), o(0, 1)], oben, d);
  if (male.oben) g += male.oben(vor);
  return g;
}
const feld = (q, u0, v0, u1, v1, fill = WEISS, w = 3) => flaeche([q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)], fill, w);
const zeile = (q, ...p) => linie(...p.map(x => q(...x)));

/* ---- Ein Raum mit zwei Rückwänden: r von r0 bis r1, l von l0 bis l1, Höhe h ---- */
function zimmer(s, id, { r0 = 0, l0 = 0, r1: R, l1: L, h, links = "", rechts = "", boden = "", brett = 1 }) {
  const p = (r, l, z) => ipw(r, l, z, s), d = 0.22;
  let g = kasten(r0 - d, l0 - d, -12, R - r0 + d, L - l0 + d, 12, s, `url(#${id})`, PAPIER);
  if (brett) {
    let t = "";
    for (let i = 1, l = l0 + 0.8; l < L - 0.05; l += 0.8, i++) { t += linie(p(r0, l, 0), p(R, l, 0)); for (let r = r0 + (i % 2 ? 1.3 : 2.4); r < R - 0.1; r += 2.6) t += linie(p(r, l - 0.8, 0), p(r, l, 0)); }
    g += strich(t, 1.6);
  }
  g += flaeche([p(r0, l0, 0), p(r0, L, 0), p(r0, L, h), p(r0, l0, h)], PAPIER) + flaeche([p(r0, l0, 0), p(R, l0, 0), p(R, l0, h), p(r0, l0, h)], `url(#${id}l)`);
  g += flaeche([p(r0 - d, L, -12), p(r0, L, -12), p(r0, L, h), p(r0 - d, L, h)], `url(#${id})`) + flaeche([p(R, l0, -12), p(R, l0 - d, -12), p(R, l0 - d, h), p(R, l0, h)]);
  g += flaeche([p(r0 - d, L, h), p(r0, L, h), p(r0, l0, h), p(R, l0, h), p(R, l0 - d, h), p(r0 - d, l0 - d, h)]);
  return g + links + rechts + boden;
}
/* Fenster auf einer Wand: p(u, z) gibt den Bildpunkt */
const fenster = (p, u, z, b, h, fill = PAPIER) => flaeche([p(u, z), p(u + b, z), p(u + b, z + h), p(u, z + h)], WEISS) + flaeche([p(u + b * 0.08, z + h * 0.06), p(u + b * 0.92, z + h * 0.06), p(u + b * 0.92, z + h * 0.94), p(u + b * 0.08, z + h * 0.94)], fill, 2.6) + strich(linie(p(u + b / 2, z + h * 0.06), p(u + b / 2, z + h * 0.94)) + linie(p(u + b * 0.08, z + h / 2), p(u + b * 0.92, z + h / 2)), 2.6);
/* Bildfläche als Matrix: u nach (ax, ay), v nach (bx, by), Ursprung o */
const matrix = (o, a, b) => `matrix(${[...a, ...b, ...o].map(x => +x.toFixed(4)).join(" ")})`;
/* Große Hand, greift von oben mit Daumen und Fingern um einen Punkt (0, 0); zu 0…1 */
function greifhand(zu, g = 1) {
  const o = 40 * (1 - zu), p = (x, y) => [x * g, y * g];
  const arm = [p(20, -235), p(70, -1500)], teller = [p(-36, -205), p(50, -200), p(46, -252), p(-8, -252)];
  const fl = (rand, farbe) => zug(arm, 118 * g + rand, farbe) + `<polygon points="${ecken(teller)}" fill="${farbe}" stroke="${farbe}" stroke-width="${70 * g + rand}" stroke-linejoin="round"/>`;
  const fi = i => finger3([p(-32 - i * 6, -196 - i * 8), p(-88 - o * 0.7 + i * 24, -118 - i * 14), p(-30 - o + i * 20, -8 - i * 12)], 44 * g);
  return { hinten: fi(2) + fi(1), vorn: fl(12, INK) + fi(0) + finger3([p(62, -190), p(92 + o * 0.7, -100), p(30 + o, -4)], 50 * g) + fl(0, WEISS) };
}

/* ---- 18 Raum auf dem Kopf ---------------------------------------------- */
const p4kopf = {
  n: 250, vorlage: { bild: "p4-kopf" },
  baue(svg, v, o) {
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><g>${szene(o.bild, "p4a")}</g>`;
    svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));
    this.g = svg.lastElementChild;
    const w = weltIn(this.g), alle = [...w.querySelectorAll("[data-id]")].filter(d => d.parentNode === w);
    this.lose = alle.filter(d => d.dataset.id !== "a").map((d, i) => ({ d, m: mitteVon(d), i: Math.floor(zufall(i + 3) * 14) }));
    // Die Musterszene ist leer von Menschen, hier geht eine Person ihre Runde
    this.fig = o.bild === "p4-kopf" ? neu(w, "") : null; this.s = 3.1;
  },
  zeige(f) {
    const u = sanft(f, 44, 34), v = sanft(f, 172, 34), w = 180 * (u + v), eng = 1 - 0.2 * Math.sin(Math.PI * (u < 1 ? u : v < 1 ? v : 0));
    this.g.setAttribute("transform", `translate(960 ${r1(500 + 40 * (1 - Math.abs(Math.cos(w * Math.PI / 180))))}) rotate(${r1(w)}) scale(${eng.toFixed(3)}) translate(-960 -500)`);
    for (const { d, m, i } of this.lose) {
      // Was nicht festgeschraubt ist, fällt an die neue Unterseite und kommt beim Zurückdrehen wieder
      const a = anteil(f, 60 + i, 26), b = anteil(f, 190 + i, 20), y = a <= 0 || b >= 1 ? -huepf(f, 210 + i, 9, 16) : b > 0 ? -1500 * (1 - b * b) : -1500 * a * a;
      const dreh = a < 1 ? (zufall(i + d.dataset.id.length) - 0.5) * 70 * a * a : 0;
      d.setAttribute("transform", `translate(0 ${r1(y)}) rotate(${r1(dreh)} ${r1(m[0])} ${r1(m[1])})`);
      zeig(d, y > -1490);
    }
    if (!this.fig) return;
    const K = "p4-kopf-a", hin = Math.min(Math.max(f - 4, 0), 106) * 0.046, her = Math.min(Math.max(f - 122, 0), 106) * 0.046;
    const [n, i] = f < 4 ? ["steht", 0] : f < 110 ? ["geht", gangbild(hin)] : f < 122 ? ["wende", (f - 110) / 4] : f < 228 ? ["zurueck", gangbild(her)] : f < 240 ? ["wende2", (f - 228) / 4] : ["steht", 0];
    setze(this.fig, figur(K, n, i)); schiebe(this.fig, ...ipw(1.2 + hin - her, 5.6, 0, this.s));
  }
};

/* ---- 19 Stadt aus Tasten ------------------------------------------------ */
const p4tasten = {
  n: 250,
  baue(svg) {
    const s = this.s = 2.08, reihen = ["1234567890", "QWERTZUIOP", "ASDFGHJKLÖ", "YXCVBNM,.-"];
    svg.innerHTML = blatt0("p4t", `<g></g><g></g>`);
    [this.k, this.hand] = [...svg.children].slice(-2);
    // Gehäuse, darauf zehn mal vier Tasten und die Leertaste; Reihen von hinten nach vorn gezeichnet
    const T = 1.62, G = 2.12, R = this.R = i => 0.7 + i * G, L = j => 0.7 + j * G;
    let t = kasten(0, 0, -20, 22.1, 11.4, 20, s, "url(#p4t)", PAPIER);
    let str = "";
    for (let j = 1; j < 5; j++) str += linie(ipw(0.5, L(j) - 0.25, 0, s), ipw(21.6, L(j) - 0.25, 0, s));
    t += strich(str, 1.1, ' stroke-dasharray="7 6"');
    this.k.innerHTML = dehnbar(t);
    this.t = [];
    for (let j = 0; j < 5; j++) {
      if (j === 4) { this.t.push({ r: R(2), l: L(4), a: G * 5 + T, z: "" }); continue; }
      for (let i = 0; i < 10; i++) this.t.push({ r: R(i), l: L(j), a: T, z: reihen[j][i], i, j });
    }
    this.ziel = 34; this.schicht = [];
    this.t.forEach((q, n) => { q.b = T; q.e = neu(this.k, ""); if (n === 39) this.vorne = q.e; });
    this.fig = neu(this.k, "", this.t[34].e);                    // steht auf dem Flachdach, das sich als Taste V erweist
    this.fo = [R(3) + 0.95, L(3) + 0.95]; this.muster = [...svg.querySelectorAll("pattern")];
  },
  taste(q, h, buch) {
    const s = this.s, H0 = q.j === undefined ? 20 : 26, p = (r, l, z) => ipw(q.r + r, q.l + l, z, s);
    let d = "";
    // Fenster hängen an der Dachkante, beim Drücken versinken die unteren im Gehäuse
    for (let y = 0; y < 3; y++) { const z = h - 7.4 - y * 7.2, zo = z + 4.2; if (z < 0.5 || H0 < 26) continue; for (let x = 0; x < 3; x++) { const u = 0.2 + x * 0.47; d += linie(p(u, q.b, z), p(u + 0.27, q.b, z), p(u + 0.27, q.b, zo), p(u, q.b, zo)) + "Z" + linie(p(q.a, u, z), p(q.a, u + 0.27, z), p(q.a, u + 0.27, zo), p(q.a, u, zo)) + "Z"; } }
    const m = p(q.a / 2, q.b / 2, h), g = 24 * s;
    return dehnbar(kasten(q.r, q.l, 0, q.a, q.b, h, s, "url(#p4t)", q.gruen ? GRUEN : WEISS, WEISS, 3.4) + `<path d="${d}" fill="${PAPIER}" stroke="${INK}" stroke-width="1.4"/>`) +
      (q.z && buch > 0.01 ? `<text transform="matrix(${g} ${g / 2} ${-g} ${g / 2} ${r1(m[0])} ${r1(m[1])}) scale(${(0.021 * buch).toFixed(4)})" text-anchor="middle" y="17" font-family="Space Mono, monospace" font-weight="700" font-size="50">${q.z}</text>` : "");
  },
  zeige(f) {
    // Kamera: erst mitten in der Straße, dann zurück, bis die Tastatur ins Bild passt, zuletzt wieder hinein
    const s = this.s, u = sanft(f, 48, 66) - sanft(f, 212, 34), Z = Math.exp(Math.log(5.4) * (1 - u)), ziel = this.t[this.ziel];
    const weit = 0.02 * Math.min(f, 48) * 0.9 + 0.02 * Math.max(f - 246, 0), geh = f < 48, r = this.fo[0] - 0.8 + 0.8 * anteil(f, 0, 48);
    const q = u > 0.999 ? 1 : (1 / 5.4 - 1 / Z) / (1 / 5.4 - 1), nah = ipw(7.8, this.fo[1], 30, s), fern = ipw(11.05, 5.7, 0, s);
    const cx = mische(nah[0], fern[0], q), cy = mische(nah[1], fern[1], q);
    this.k.setAttribute("transform", `translate(960 ${r1(mische(690, 500, u))}) scale(${Z.toFixed(4)}) translate(${r1(-cx)} ${r1(-cy)})`);
    this.k.style.setProperty("--k", (Math.pow(Z, -0.82)).toFixed(3));
    this.muster.forEach(m => m.setAttribute("patternTransform", `scale(${Math.pow(Z, -0.7).toFixed(3)})`));
    const druck = weg(f, 146, 7) - weg(f, 176, 12);
    this.t.forEach((t, i) => {
      const h = (t.j === undefined ? 20 : 26) - (i === this.ziel ? 17 * druck : 0); t.gruen = i === this.ziel && druck > 0.5;
      setze(t.e, this.taste(t, h, weg(f, 56 + (i % 10) * 3 + 2 * (t.j || 0), 16) - weg(f, 214, 16)));
    });
    const [n, i] = haltung([[0, "geht", 0], [48, "steht"], [140, "duckt", 0, 2], [150, "staunt", 0, 2], [206, "steht"]], f);
    setze(this.fig, figur("p4-tasten", n, n === "geht" ? gangbild(0.8 * f / 48 / 0.26) : i));
    schiebe(this.fig, ...ipw(r, this.fo[1], 26, s).map((x, k) => k ? x - huepf(f, 147, 12, 9) : x), " scale(.15)");
    const da = weg(f, 112, 30) - weg(f, 182, 26), sp = ipw(ziel.r + ziel.a / 2, ziel.l + ziel.b / 2, 26 - 17 * druck, s);
    zeig(this.hand, da > 0.002);
    setze(this.hand, `<g transform="translate(${r1(960 - fern[0] + sp[0] + 1100 * (1 - da) + 6)} ${r1(500 - fern[1] + sp[1] - 700 * (1 - da) - 12 - 60 * weg(f, 112, 30) * (1 - weg(f, 142, 9)) - 60 * weg(f, 176, 10))}) scale(-1 1)">${zeigehand(0, 0, 38, 0.62)}</g>`);
  }
};

/* ---- 20 Tür ins Weite --------------------------------------------------- */
const p4weite = {
  n: 270,
  baue(svg) {
    const s = this.s = 3.15, p = (r, l, z) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p4w", `<g transform="translate(905 420)"></g>`);
    const w = this.w = svg.lastElementChild;
    w.innerHTML = zimmer(s, "p4w", { r1: 8, l1: 6.4, h: 124, links: fenster((u, z) => p(0, u, z), 3.6, 46, 1.5, 44) + fenster((u, z) => p(0, u, z), 1.0, 46, 1.5, 44) });
    // Schrank an der rechten Rückwand: r 1.9 bis 6.3, Tiefe 1.0, Höhe 104
    const A = this.A = 1.75, B = this.B = 6.45, T = this.T = 1.0, h = this.h = 108;
    this.kiste = neu(w, kasten(A - 0.18, 0, 0, B - A + 0.36, T, h + 6, s, WEISS));
    const oe = [p(A, T, 5), p(B, T, 5), p(B, T, h), p(A, T, h)], x0 = oe[0][0], x1 = oe[1][0], m = [(x0 + x1) / 2, (oe[0][1] + oe[2][1]) / 2];
    this.m = m;
    neu(w, `<defs><clipPath id="p4w-o"><polygon points="${ecken(oe)}"/></clipPath></defs><g clip-path="url(#p4w-o)"><g transform="translate(${ecken([m]).replace(",", " ")})"></g></g>` + flaeche(oe, "none", 5));
    this.land = w.lastElementChild.querySelector("g[transform]"); this.oe = oe;
    // Landschaft mit eigenem Horizont, unverzerrt: Der Schrank ist nur das Fenster dorthin
    const baum = (x, y, g, c = WEISS) => `<path d="M${x},${y}v${-26 * g}" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${y - 40 * g}" r="${20 * g}" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
    this.land.innerHTML = `<rect x="-400" y="-400" width="800" height="800" fill="${PAPIER}"/><g class="wolken"></g>
      <path d="M-400,-10Q-250,-92 -120,-30Q0,-104 130,-40Q240,-96 400,-24V400H-400Z" fill="url(#p4wl)" stroke="${INK}" stroke-width="3"/>
      <path d="M-400,40Q-180,-16 0,22Q170,-22 400,30V400H-400Z" fill="${WEISS}" stroke="${INK}" stroke-width="3"/>
      <path d="M-330,62L-210,22M-290,74L-160,18M-244,84L-116,16M-196,92L-74,17M60,16L150,72M100,8L214,66M140,4L276,62" stroke="${INK}" stroke-width="2"/>
      <path d="M-400,96Q-150,58 40,92Q220,70 400,104V400H-400Z" fill="${PAPIER}" stroke="${INK}" stroke-width="3"/>
      <path d="M-120,330C-70,220 40,180 26,136C16,104 -46,92 -30,60C-22,42 8,38 12,22L22,23C22,46 2,52 -6,66C-14,92 74,100 92,140C120,200 90,250 110,330Z" fill="${WEISS}" stroke="${INK}" stroke-width="3"/>
      ${baum(-96, 40, 0.6)}${baum(-72, 34, 0.5)}${baum(118, 30, 0.6)}${baum(-128, 60, 0.9)}${baum(136, 118, 1.3, GRUEN)}
      <g transform="translate(56 14)"><path d="M-9,0L-5,-40H5L9,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="3"/><g class="rad"></g></g>`;
    this.wolken = this.land.querySelector(".wolken"); this.rad = this.land.querySelector(".rad");
    this.wolken.innerHTML = [[-120, -118, 1], [120, -86, 0.8], [330, -128, 0.9]].map(([x, y, g]) => `<path transform="translate(${x} ${y}) scale(${g})" d="M-46,14H46V-2H28V-16H8V-26H-16V-10H-46Z" fill="${WEISS}" stroke="${INK}" stroke-width="3"/>`).join("");
    this.drin = neu(w, "", null); this.drin.setAttribute("clip-path", "url(#p4w-o)"); this.drin.innerHTML = "<g></g>";
    this.tueren = neu(w, ""); this.post = neu(w, "<g></g>".repeat(14)); this.fig = neu(w, ""); this.vor = this.post.nextSibling;
  },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), { A, B, T, h } = this, M = (A + B) / 2, K = "p4-weite";
    const auf = (weg(f, 30, 26) + 0.05 * wackel(f, 56, 20)) * (1 - weg(f, 246, 14)) * 2.62 + (f < 30 ? 0.06 * Math.max(0, Math.sin((f - 14) * 0.8)) * (f > 14 ? 1 : 0) : 0);
    const nah = 1 + 0.42 * (sanft(f, 62, 40) - sanft(f, 250, 16)); this.w.setAttribute("transform", `translate(${r1(mische(905, 905 - this.m[0] * 0.42 - 40, (nah - 1) / 0.42))} ${r1(mische(420, 640, (nah - 1) / 0.42))}) scale(${nah.toFixed(3)})`);
    // Türblätter drehen um die äußeren Kanten nach vorn
    const blattT = (r0, vz) => { const e = [r0 + vz * Math.cos(auf) * (M - A), T + Math.sin(auf) * (M - A)], q = (u, z) => p(mische(r0, e[0], u), mische(T, e[1], u), z); return flaeche([q(0, 4), q(1, 4), q(1, h + 1), q(0, h + 1)], auf < 0.9 || vz < 0 ? WEISS : "url(#p4w)", 4) + flaeche([q(0.14, 14), q(0.86, 14), q(0.86, h - 9), q(0.14, h - 9)], "none", 2.6) + strich(linie(q(0.9, 48), q(0.9, 60)), 7); };
    setze(this.tueren, blattT(A, 1) + blattT(B, -1));
    const t = f - 30; [...this.wolken.children].forEach((c, i) => { const x = ((([-120, 120, 330][i] + 0.5 * f + 300) % 600) + 600) % 600 - 300; c.setAttribute("transform", `translate(${r1(x)} ${[-118, -86, -128][i]}) scale(${[1, 0.8, 0.9][i]})`); });
    setze(this.rad, `<g transform="translate(0 -40) rotate(${(f * 4) % 360})">${[0, 90, 180, 270].map(a => `<path d="M0,0V-32H9V-8Z" transform="rotate(${a})" fill="${WEISS}" stroke="${INK}" stroke-width="2.6"/>`).join("")}</g>`);
    // Blätter fliegen heraus
    [...this.post.children].forEach((g, i) => {
      const u = anteil(f, 44 + i * 5, 46), v = 1 - (1 - u) ** 1.7; zeig(g, u > 0 && u < 1); if (u <= 0 || u >= 1) return;
      const z = [-760 + 1300 * zufall(i + 5), 150 + 480 * zufall(i + 9)], [mx, my] = this.m;
      schiebe(g, mische(mx + 30 * (zufall(i) - 0.5), z[0], v), mische(my - 30, z[1], u * u) - 330 * (0.5 + zufall(i + 2)) * v * (1 - v) * 1.6 + 16 * Math.sin(u * 14 + i)); setze(g, blatt(i + 3 * v, 5 * v + i, 0.45 + 0.75 * v));
    });
    // Die Person staunt, geht hinein und den Weg hinauf
    const geh = anteil(f, 132, 44), rein = f >= 176, tief = anteil(f, 176, 64);
    if (!rein) {
      const [n, i] = haltung([[0, "steht"], [12, "zieht", 0, 2], [32, "weht", 0, 2], [92, "dreht", 0, 3], [101, "staunt", 0, 2], [122, "dreht", 2], [126, "dreht", 1], [129, "dreht", 0], [132, "geht"]], f);
      const zurueck = 0.9 * weg(f, 34, 14), l = mische(2.5 + zurueck, 1.05, geh);
      setze(this.fig, figur(K, n, n === "geht" ? gangbild((2.5 + zurueck - l) * 1) : i)); schiebe(this.fig, ...p(M - 0.1, l, mische(0, 5, anteil(f, 170, 6))));
    }
    zeig(this.fig, !rein); zeig(this.drin, rein && f < 252);
    if (rein) {
      // Weg in der Landschaft: Stützpunkte [x, y, Größe]
      const W0 = [[...p(M - 0.1, 1.05, 5), 1], [this.m[0] - 12, this.m[1] + 172, 0.8], [this.m[0] + 52, this.m[1] + 142, 0.42], [this.m[0] - 14, this.m[1] + 72, 0.2], [this.m[0] + 16, this.m[1] + 26, 0.1]];
      const x = Math.min(tief * 1.06, 1) * 4, k = Math.min(Math.floor(x), 3), u = x - k, q = [0, 1, 2].map(i => mische(W0[k][i], W0[k + 1][i], u));
      setze(this.drin.firstChild, f < 238 ? figur(K, "geht", (f - 176) / 2.2 % 12) : figur(K, "winkt", (f - 238) / 2)); schiebe(this.drin.firstChild, q[0], q[1], ` scale(${q[2].toFixed(3)})`);
    }
    // Vor der Schwelle verdeckt der Türflügel die Person nicht
    const vorne = f < 172; if (vorne !== this.v) { this.v = vorne; this.tueren.parentNode.insertBefore(this.tueren, vorne ? this.post : null); }
  }
};

/* ---- 22 Wände rücken näher ---------------------------------------------- */
const p4waende = {
  n: 230,
  baue(svg) {
    this.s = 3.0; svg.innerHTML = blatt0("p4e", `<g transform="translate(960 400)"><g></g><g></g><g></g><g></g><g></g></g>`);
    [this.raum, this.hinten, this.fig, this.vorn, this.rand] = svg.lastElementChild.children;
    this.w = svg.lastElementChild;
  },
  zeige(f) {
    // Die Wände rücken in fünf Stößen vor und geben am Ende nach
    const st = [16, 44, 68, 88, 104], s = this.s, p = (r, l, z) => ipw(r, l, z, s);
    let u = 0, stoss = 0; for (const a of st) { u += weg(f, a, 9) / 5; if (f >= a + 3 && f < a + 14) stoss = 7 * Math.sin((f - a) * 2.2) * (1 - (f - a - 3) / 11); }
    u -= weg(f, 186, 16) + 0.03 * wackel(f, 196, 18); u = Math.max(u, -0.05);
    const zit = f >= 122 && f < 186 ? 1.8 * Math.sin(f * 2.4) * anteil(f, 118, 10) : 0;
    const R0 = -3.9 + 2.5 * u, R1 = 3.9 - 2.45 * u, L0 = -3.3 + 1.95 * u, L1 = 3.3 - 1.95 * u, h = 104;
    schiebe(this.w, 960 + stoss + zit, 615 + stoss * 0.4);
    const b = L1 - L0, a = R1 - R0, wl = (q, z) => p(R0, L0 + q * b, z), wr = (q, z) => p(R0 + q * a, L0, z);
    const uhr = q => { const [x, y] = wr(0.5, 84), m = `matrix(1 -.5 0 1 ${r1(x)} ${r1(y)})`, t = f * 0.16; return `<g transform="matrix(1 .5 0 1 ${r1(x)} ${r1(y)})">${rechteck(-38, -38, 76, 76, WEISS, 5)}${strich(`M0,0L${r1(27 * Math.sin(t * 6))},${r1(-27 * Math.cos(t * 6))}M0,0L${r1(17 * Math.sin(t))},${r1(-17 * Math.cos(t))}`, 5)}</g>`; };
    setze(this.raum, zimmer(s, "p4e", { r0: R0, l0: L0, r1: R1, l1: L1, h, links: fenster(wl, 0.3, 48, 0.36, 40), rechts: uhr() }));
    // Möbel werden mitgeschoben: Ort im Raum, begrenzt von den Wänden
    const ding = (n, r, l, x, y, tief) => { const rr = Math.min(Math.max(r, R0 + 0.05), R1 - x - 0.05), ll = Math.min(Math.max(l, L0 + 0.05), L1 - y - 0.05); return [rr + ll, `<g transform="translate(${ecken([p(rr, ll, 0)]).replace(",", " ")})">${teil("p4-m-" + n, "p4e")}</g>`]; };
    setze(this.hinten, [ding("regal", -3.8, -1.5, 0.6, 2.06), ding("pflanze", 2.9, -3.0, 0.6, 0.6), ding("karteikasten", 0.4, -3.2, 0.7, 0.7)].sort((x, y) => x[0] - y[0]).map(x => x[1]).join(""));
    setze(this.vorn, [ding("karton", -2.9, 2.4, 0.9, 0.7), ding("akten", 2.8, 2.5, 0.75, 0.55)].map(x => x[1]).join(""));
    // Vorderwände nur als Sockel, damit man hineinsieht
    const z = 13, d = 0.22;
    setze(this.rand, kasten(R0 - d, L1, -12, R1 - R0 + 2 * d, d, 12 + z, s, "url(#p4e)") + kasten(R1, L0 - d, -12, d, L1 - L0 + d, 12 + z, s, "url(#p4e)"));
    const [n, i] = haltung([[0, "steht"], [20, "schaut", 0], [40, "schaut", 2], [48, "schaut", 1], [64, "schaut", 2], [70, "duckt", 0, 3], [122, "drueckt", 0, 2], [190, "drueckt", 4, -2], [198, "atmet", 0, 2], [222, "steht"]], f);
    setze(this.fig, figur("p4-waende", n, i)); schiebe(this.fig, ...p(0.1, 0.15, 0));
  }
};

/* ---- 29 Im Inneren des Geräts ------------------------------------------- */
const p4innen = {
  n: 250,
  baue(svg) {
    svg.innerHTML = blatt0("p4i", `<g class="a"></g><defs><clipPath id="p4i-c"><rect x="-6" y="-6" width="${W + 12}" height="${H + 12}"/></clipPath></defs><g class="b"><g clip-path="url(#p4i-c)"></g></g>`);
    this.a = svg.querySelector(".a"); this.b = svg.querySelector(".b"); const b = this.b.firstChild;
    // Außen: Laptop auf dem Tisch. Bildschirm als Parallelogramm (Maße aus der Zeichnung, s = 11, hier 1,5-fach)
    const g = 1.9, o = [1080, 640], T = 5.6 * g * 2;
    const q = (x, y) => [o[0] + g * x, o[1] + g * y];
    this.a.innerHTML = `<g transform="translate(${o[0]} ${o[1] + 6})">${kasten(-0.85, -0.6, -14, 2.35, 2.2, 14, 16.5, "url(#p4i)", PAPIER, WEISS, 5)}</g><g transform="translate(${o}) scale(${g})">${teil("p4-laptop", "p4i")}</g>`;
    const ol = q(-219.1, -68.2), or = q(-66, -144.8), ul = q(-204.6, 21.6), rand = 0;
    this.M = [(or[0] - ol[0]) / W, (or[1] - ol[1]) / W, (ul[0] - ol[0]) / H, (ul[1] - ol[1]) / H, ol[0], ol[1]];
    this.rahmen = neu(this.b, `<rect width="${W}" height="${H}" fill="none" stroke="${INK}" stroke-width="26"/>`);
    // Innen: Leiterplatte, ein Band mit Briefen, dahinter die Fächer
    const s = this.s = 2.9, p = (r, l, z) => ipw(r, l, z, s);
    b.innerHTML = `<rect x="-6" y="-6" width="${W + 12}" height="${H + 12}" fill="${PAPIER}"/><g transform="translate(850 330)"></g>`;
    const w = this.w = b.lastElementChild;
    let bahn = ""; const punkte = [];
    for (const [r, l, n] of [[1, 5.4, 5], [1.6, 6.2, 6], [7.4, 5.2, 3], [6.8, 6.4, 3.4], [0.6, 1.4, 1], [9.6, 1.2, 1.2]]) { const e = [r + n * 0.7, l + 0.5]; bahn += linie(p(r, l, 0), p(r + n * 0.5, l, 0), p(e[0], e[1], 0), p(r + n, e[1], 0)); punkte.push([r, l], [r + n, e[1]]); }
    let g0 = kasten(0, 0, -12, 11.5, 7.4, 12, s, "url(#p4i)", PAPIER) + strich(bahn, 2.4) + punkte.map(([r, l]) => flaeche([p(r - 0.12, l - 0.12, 0), p(r + 0.12, l - 0.12, 0), p(r + 0.12, l + 0.12, 0), p(r - 0.12, l + 0.12, 0)], WEISS, 2.4)).join("");
    // Fächerwand: 9 mal 3 Fächer an der hinteren rechten Kante
    g0 += kasten(1, 0.1, 0, 9.4, 0.9, 92, s, "url(#p4i)");
    this.fach = (i, j) => [1.25 + i * 1.02, 1.0, 12 + j * 26];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const [r, l, z] = this.fach(i, j); g0 += flaeche([p(r, l, z), p(r + 0.84, l, z), p(r + 0.84, l, z + 21), p(r, l, z + 21)], WEISS, 2.6); if (zufall(i * 3 + j) > 0.35) g0 += flaeche([p(r + 0.1, l, z), p(r + 0.7, l, z), p(r + 0.7, l, z + 11), p(r + 0.1, l, z + 11)], "url(#p4il)", 2.2); }
    w.innerHTML = g0;
    this.leute = neu(w, "<g></g><g></g>").children;
    neu(w, kasten(0.4, 3.7, 0, 10.7, 1.2, 21, s, "url(#p4i)", WEISS));
    this.band = neu(w, ""); this.flug = neu(w, ""); this.traeger = neu(w, "<g></g><g></g>").children;
  },
  brief(p, w = 0) { return `<g transform="translate(${ecken([p]).replace(",", " ")}) rotate(${r1(w)})">${flaeche([[-30, -20], [30, -20], [30, 20], [-30, 20]], WEISS, 3.4)}${strich("M-30,-20L0,4L30,-20", 3)}</g>`; },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), M = this.M;
    // Fahrt in den Bildschirm: Die Fläche wächst und richtet sich dabei auf
    const u = sanft(f, 26, 54) - sanft(f, 200, 44), g0 = Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])), g = Math.exp(Math.log(g0) * (1 - u)), t = u * u, q = (g - g0) / (1 - g0);
    const L = [0, 1, 2, 3].map(i => g * mische(M[i] / g0, [1, 0, 0, 1][i], t)), m0 = [M[0] * W / 2 + M[2] * H / 2 + M[4], M[1] * W / 2 + M[3] * H / 2 + M[5]], m = [mische(m0[0], W / 2, q), mische(m0[1], H / 2, q)];
    const B = [...L, m[0] - L[0] * W / 2 - L[2] * H / 2, m[1] - L[1] * W / 2 - L[3] * H / 2];
    this.b.setAttribute("transform", `matrix(${B.map(x => +x.toFixed(5)).join(" ")})`);
    // die Kamera für das Äußere ist B · M⁻¹
    const D = M[0] * M[3] - M[1] * M[2], I = [M[3] / D, -M[1] / D, -M[2] / D, M[0] / D]; I.push(-(I[0] * M[4] + I[2] * M[5]), -(I[1] * M[4] + I[3] * M[5]));
    const C = [B[0] * I[0] + B[2] * I[1], B[1] * I[0] + B[3] * I[1], B[0] * I[2] + B[2] * I[3], B[1] * I[2] + B[3] * I[3], B[0] * I[4] + B[2] * I[5] + B[4], B[1] * I[4] + B[3] * I[5] + B[5]];
    this.a.setAttribute("transform", `matrix(${C.map(x => +x.toFixed(5)).join(" ")})`); zeig(this.a, u < 0.995); zeig(this.rahmen, u < 0.999);
    // Band: alle 25 Bilder ein Brief; die beiden greifen abwechselnd zu
    const T = 25, zieht = 1.7, ort = [3.7, 7.1]; let band = "", nah = "";
    for (let k = -1; k < 8; k++) {
      const r = 0.5 + (k + (f % T) / T) * zieht, nr = k - Math.floor(f / T);          // Nummer des Briefs, zählt vom Eingang
      const bei = ((nr % 2) + 2) % 2, halt = ort[bei]; if (r < 0.6 || r > 10.6 || r > halt) continue;
      band += `<g transform="translate(${ecken([p(r, 4.3, 21)]).replace(",", " ")})">${flaeche([ipw(-0.45, -0.36, 0, s), ipw(0.45, -0.36, 0, s), ipw(0.45, 0.36, 0, s), ipw(-0.45, 0.36, 0, s)], WEISS, 3)}${strich(linie(ipw(-0.45, 0.36, 0, s), ipw(0, -0.02, 0, s), ipw(0.45, 0.36, 0, s)), 2.4)}</g>`;
    }
    let st = ""; for (let i = 0; i < 12; i++) { const r = 0.4 + ((i * 0.9 + f / T * zieht) % 10.7); st += linie(p(r, 4.9, 3), p(r, 4.9, 17)); }
    setze(this.band, band + strich(st, 2));
    // Wurf: Brief erreicht die Hand zum Zeitpunkt t0 und fliegt in ein Fach
    let flug = ""; const P = [0, 1].map(() => 0);
    for (let nr = -14; nr < 4; nr++) {
      const bei = ((nr % 2) + 2) % 2, t0 = ((ort[bei] - 0.5) / zieht - nr) * T, d = f - t0; if (d < -6 || d > 24) continue;
      P[bei] = d < 0 ? 0 : d < 10 ? d / 2 : Math.max(5 - (d - 12) / 2, 0);
      if (d < 0 || d > 20) continue;
      const a = p(ort[bei], 4.3, 26), z = this.fach(Math.floor(zufall(nr + 40) * 9), Math.floor(zufall(nr + 60) * 3)), e = p(z[0] + 0.42, 1.0, z[2] + 10), v = d < 8 ? 0 : (d - 8) / 12, hoch = d < 8 ? d / 8 : 1, h = [a[0] + (bei ? -50 : 50) * hoch * 0.9, a[1] - 150 * hoch];
      flug += v > 0 ? `<g>${this.brief([mische(h[0], e[0], v), mische(h[1], e[1], v) - 260 * v * (1 - v)], 360 * v)}</g>` : this.brief(h, 0);
    }
    setze(this.flug, flug);
    setze(this.leute[0], figur("p4-innen", "a", P[0])); setze(this.leute[1], figur("p4-innen", "b", P[1]));
    [0, 1].forEach(i => schiebe(this.leute[i], ...p(ort[i], 3.1, 0)));
    // Die dritte trägt ein Paket nach vorn hinaus
    const x = -0.6 + 0.052 * Math.max(f - 30, 0), da = x < 12.4; const o = p(x, 6.3, 0);
    zeig(this.traeger[0], da); zeig(this.traeger[1], da);
    setze(this.traeger[0], figur("p4-traeger", "geht", gangbild(x))); schiebe(this.traeger[0], ...o);
    setze(this.traeger[1], kasten(-0.42, -0.42, 0, 0.84, 0.84, 17, s, "url(#p4i)") + strich(linie(ipw(0, 0.42, 17, s), ipw(0, -0.42, 17, s)), 2.6)); schiebe(this.traeger[1], o[0] + 40, o[1] - 78);
  }
};

/* ---- 31 Netz unter dem Boden -------------------------------------------- */
const p4netz = {
  n: 240,
  baue(svg) {
    const M = MASS["p4-stadt"], s = this.s = M.s, p = (r, l, z) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p4n", `<g></g>`); const w = this.w = svg.lastElementChild; schiebe(w, 912, 470);
    this.haus = Object.entries(M.fuss).filter(([k]) => k[0] === "h").map(([, q]) => [q[0] + q[3] / 2, q[1] + q[4] / 2]);
    // Untergrund: eine Platte mit Leitungen, je Haus ein Anschluss
    const A = this.haus.map(([r, l]) => [r, l]), wege = this.wege = [[0, 1], [1, 2], [2, 3], [0, 4], [4, 7], [1, 5], [5, 8], [3, 6], [6, 10], [7, 8], [8, 9], [9, 10], [2, 9], [5, 6], [4, 5]];
    const eck = (a, b) => [A[a], [A[b][0], A[a][1]], A[b]];                                        // erst entlang l, dann entlang r
    let g = kasten(0, 0, -12, 11, 9, 12, s, "url(#p4n)", "url(#p4nl)");
    const rohr = (c, b) => wege.map(e => `<polyline points="${ecken(eck(...e).map(x => p(x[0], x[1], 2)))}" fill="none" stroke="${c}" stroke-width="${b}" stroke-linejoin="round"/>`).join("");
    g += rohr(INK, 13) + rohr(WEISS, 6) + A.map(([r, l]) => kasten(r - 0.34, l - 0.34, 0, 0.68, 0.68, 9, s, "url(#p4n)", WEISS, WEISS, 3)).join("");
    this.unten = neu(w, g); this.puls = neu(w, ""); this.kabel = neu(w, ""); this.eck = eck;
    this.oben = neu(w, `<g>${szene("p4-stadt", "p4nx")}</g><g></g>`);
    const q = this.oben.firstChild; q.querySelectorAll("g[clip-path]").forEach(e => e.removeAttribute("clip-path"));
    const v = weltIn(q), [ox, oy] = versatz(v); q.querySelectorAll("rect").forEach(r => { if (+r.getAttribute("width") >= 1900) r.remove(); });
    q.setAttribute("transform", `translate(${-ox} ${-oy})`); this.fig = this.oben.lastChild;
    this.tour = [4, 7, 8, 9, 10, 6, 3];
  },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), u = weg(f, 26, 40) - weg(f, 204, 26), z = Math.max(8 + 108 * u + 1.5 * wackel(f, 12, 14), 8);
    schiebe(this.w, 912, 400 + 105 * u);
    schiebe(this.oben, 0, -(z + 4) * s);
    // Kabel hängen vom Haus zum Anschluss und straffen sich
    let d = ""; const kab = (c, b) => this.haus.map(([r, l]) => `<path d="${linie(p(r, l, 9), p(r, l, z - 8))}" stroke="${c}" stroke-width="${b}"/>`).join("");
    setze(this.kabel, u > 0.02 ? kab(INK, 11) + kab(WEISS, 4.6) : "");
    // eine grüne Nachricht läuft durch das Netz, jedes erreichte Haus hüpft
    const T = 19, AB = 72, k = Math.floor((f - AB) / T); let g = "";
    if (f >= AB && k < 6) {
      const t = (f - AB) / T - k, w = this.eck(this.tour[k], this.tour[k + 1]), L = [0, 1].map(n => Math.abs(w[n + 1][0] - w[n][0]) + Math.abs(w[n + 1][1] - w[n][1])), x = t * (L[0] + L[1]), n = x < L[0] ? 0 : 1, y = L[n] ? (n ? x - L[0] : x) / L[n] : 0;
      const o = [0, 1].map(c => mische(w[n][c], w[n + 1][c], y)); g = kasten(o[0] - 0.3, o[1] - 0.3, 2, 0.6, 0.6, 12, s, GRUEN, GRUEN, GRUEN, 3.4);
    }
    setze(this.puls, g);
    this.haus.forEach((h, i) => { const e = ding(this.oben, "h" + i), m = this.tour.indexOf(i), b = m < 0 ? 999 : AB + m * T; e.setAttribute("transform", `translate(0 ${r1(-huepf(f, b, 10, 22) - huepf(f, b + 10, 6, 6))})`); });
    // Eine Person am Rand sieht nach unten
    const [n, i] = haltung([[0, "steht"], [28, "staunt", 0, 2], [66, "schaut"], [204, "staunt", 4, -3], [216, "steht"]], f);
    setze(this.fig, figur("p4-netz", n, i)); schiebe(this.fig, ...p(8.0, 8.35, 0).map((x, k) => k ? x - huepf(f, 28, 10, 14) : x));
  }
};

/* ---- 32 Zeitraffer ------------------------------------------------------ */
const p4zeit = {
  n: 270,
  baue(svg) {
    const s = this.s = 3.0, p = this.p = (r, l, z) => ipw(r, l, z, s);
    svg.innerHTML = blatt0("p4z", `<g transform="translate(925 475)"></g>`); const w = svg.lastElementChild;
    w.innerHTML = zimmer(s, "p4z", { r1: 7.6, l1: 6.6, h: 122 });
    this.riss = neu(w, ""); this.wand = neu(w, ""); this.netz = neu(w, ""); this.hinten = neu(w, ""); this.tisch = neu(w, `<g transform="translate(${ecken([p(4.6, 0.5, 0)]).replace(",", " ")})">${teil("p4-m-tisch", "p4z")}</g>`);
    this.geraet = neu(w, ""); this.pflanze = neu(w, ""); this.stapel = neu(w, ""); this.kal = neu(w, ""); this.fig = neu(w, ""); this.brief = neu(w, "");
    // Trieb: vom Topf an der linken Wand hinauf und unter der Decke entlang
    const t0 = p(0.75, 4.7, 26); this.topf = p(0.45, 4.4, 0);
    const k = [t0, [t0[0] - 10, t0[1] - 60], [t0[0] + 16, t0[1] - 130], [t0[0] - 6, t0[1] - 200], [t0[0] + 14, t0[1] - 262]];
    [4.0, 3.2, 2.3, 1.4, 0.6].forEach((l, i) => k.push(p(0.1, l, 113 + (i % 2) * 5))); [1.0, 2.0, 3.0].forEach((r, i) => k.push(p(r, 0.1, 114 - (i % 2) * 5)));
    this.trieb = [];
    for (let i = 0; i < k.length - 1; i++) { const q = j => k[Math.min(Math.max(j, 0), k.length - 1)]; for (let v = 0; v < 8; v++) { const t = v / 8, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; this.trieb.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t))); } }
  },
  zeige(f) {
    // T läuft von 0 bis 1 durch die Jahre, davor und danach steht die Zeit
    const s = this.s, p = this.p, lauf = anteil(f, 20, 178), T = lauf * lauf * (3 - 2 * lauf) * 0.6 + lauf * 0.4;
    // Wanduhr und Kalender
    const wr = (u, z) => p(u, 0, z), [ux, uy] = wr(3.6, 92), z = T * 46, wl = (l, zz) => p(0, l, zz);
    const [fx, fy] = wr(5.3, 58), tag = (T * 7) % 1, sonne = tag * 150 - 75;                      // im Fenster ziehen Sonne und Mond vorbei
    const mond = Math.floor(T * 7) % 2;
    let g = `<g transform="matrix(1 .5 0 1 ${r1(ux)} ${r1(uy)})">${rechteck(-36, -36, 72, 72, WEISS, 5)}${strich(`M0,0L${r1(26 * Math.sin(z * 4))},${r1(-26 * Math.cos(z * 4))}M0,0L${r1(16 * Math.sin(z))},${r1(-16 * Math.cos(z))}`, 5)}</g>`;
    g += `<defs><clipPath id="p4z-f"><rect x="0" y="-128" width="132" height="128"/></clipPath></defs><g transform="matrix(1 .5 0 1 ${r1(fx)} ${r1(fy)})">${rechteck(-9, -137, 150, 146, WEISS, 4)}${rechteck(0, -128, 132, 128, PAPIER, 3)}<g clip-path="url(#p4z-f)"><g transform="translate(${r1(66 + sonne * 1.2)} ${r1(-84 + 0.012 * sonne * sonne)})">${mond ? `<path d="M8,-19A20,20 0 1 0 8,19A15,15 0 1 1 8,-19Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.4"/>` : `<circle r="17" fill="${WEISS}" stroke="${INK}" stroke-width="3.4"/>${strich([0, 1, 2, 3, 4, 5, 6, 7].map(i => `M${r1(24 * Math.cos(i * 0.785))},${r1(24 * Math.sin(i * 0.785))}L${r1(32 * Math.cos(i * 0.785))},${r1(32 * Math.sin(i * 0.785))}`).join(""), 3.4)}`}</g></g>${strich("M66,-128V0M0,-64H132", 3)}</g>`;
    // Bild an der linken Wand hängt mit den Jahren schief
    const [bx, by] = wl(2.55, 74), schief = 16 * weg(f, 96, 8) + 0.4 * wackel(f, 100, 24, 10);
    g += `<g transform="matrix(1 -.5 0 1 ${r1(bx)} ${r1(by)})"><g transform="translate(-44 -34) rotate(${r1(schief)})">${rechteck(0, 0, 88, 66, WEISS, 5)}${strich("M10,54L32,24L48,44L58,32L78,54", 3.4)}</g></g>`;
    setze(this.wand, g);
    // Risse und Spinnennetz wachsen
    const rl = this.rl = [[[1.05, 122], [1.2, 108], [1.0, 97], [1.22, 84], [1.1, 74]], [[1.2, 108], [1.5, 101], [1.62, 92]], [[1.22, 84], [0.95, 78], [0.85, 68]]].map(q => q.map(x => wl(...x))), ur = anteil(f, 74, 100);
    setze(this.riss, ur > 0 ? rl.map(q => `<path d="${linie(...q)}" pathLength="100" stroke-dasharray="${r1(100 * ur)} 200" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`).join("") : "");
    const un = weg(f, 120, 50), [ex, ey] = p(7.6, 0, 122); let nd = "";
    if (un > 0.02) { const st = [0, 0.25, 0.5, 0.75, 1].map(v => [mische(-150, 0, v) * un, mische(-75, 120, v) * un]); st.forEach(q => { nd += `M0,0L${r1(q[0])},${r1(q[1])}`; }); [0.35, 0.65, 0.92].forEach(k => { nd += "M" + ecken([st[0].map(x => x * k)]); st.slice(1).forEach((q, i) => { const m = [0, 1].map(c => (st[i][c] + q[c]) / 2 * k * 0.86); nd += `Q${ecken([m])} ${ecken([q.map(x => x * k)])}`; }); }); }
    setze(this.netz, nd ? `<g transform="translate(${r1(ex)} ${r1(ey)})">${strich(nd, 2.4)}</g>` : "");
    // Geräte wechseln: Zettelkasten, klobiger Bildschirm, flacher Bildschirm, Laptop
    const an = [-20, 62, 104, 146], ge = [["karteikasten", 5.0, 0.7], null, ["bildschirm", 5.2, 0.6], ["laptop", 5.1, 0.7]]; let gg = "";
    an.forEach((ab, i) => {
      const bis = an[i + 1] || 999; if (f < ab || f >= bis) return;
      const v = weg(f, ab, 10), o = p(...(ge[i] ? ge[i].slice(1) : [5.55, 1.1]), 24), y = -60 * (1 - v) - huepf(f, ab + 7, 7, 8), k = 0.5 + 0.5 * v;
      const innen = ge[i] ? teil("p4-m-" + ge[i][0], "p4z") : quader(s, { m: [0, 0], a: 0.95, b: 1.05, h: 5, raster: "url(#p4z)" }) + quader(s, { m: [0, 0], z: 5, a: 1.0, b: 1.1, h: 27, raster: "url(#p4z)", male: { vorn: q => feld(q, 0.12, 0.24, 0.88, 0.9, PAPIER) + strich(zeile(q, [0.2, 0.74], [0.6, 0.74]) + zeile(q, [0.2, 0.58], [0.72, 0.58]) + zeile(q, [0.7, 0.12], [0.85, 0.12]), 3) } });
      gg += `<g transform="translate(${r1(o[0])} ${r1(o[1] + y)}) scale(${k.toFixed(3)})">${innen}</g>`;
    });
    setze(this.geraet, gg);
    // Die Pflanze wächst bis unter die Decke
    const up = anteil(f, 30, 160), n = Math.max(2, Math.floor(up * this.trieb.length)), tr = this.trieb.slice(0, n + 1); let pf = "";
    for (let i = 3; i < n; i += 4) { const g0 = Math.min((n - i) / 10, 1), a = (i % 8 < 4 ? -1 : 1) * 62 + (i > 32 ? 20 : 0), [x, y] = this.trieb[i]; pf += `<path transform="translate(${r1(x)} ${r1(y)}) rotate(${a}) scale(${g0.toFixed(2)})" d="M0,0C-17,-14 -15,-38 0,-50C15,-38 17,-14 0,0ZM0,-4V-40" fill="${WEISS}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`; }
    setze(this.pflanze, `${zug(tr, 9, INK)}${zug(tr, 3.4, WEISS)}${pf}<g transform="translate(${ecken([this.topf]).replace(",", " ")})">${quader(s, { m: [0.3, 0.3], a: 0.52, b: 0.52, h: 18, raster: "url(#p4z)" })}${quader(s, { m: [0.3, 0.3], z: 18, a: 0.66, b: 0.66, h: 6, raster: "url(#p4z)" })}</g>`);
    // Akten türmen sich
    let st = ""; const zahl = Math.floor(T * 7.5); for (let i = 0; i < zahl; i++) { const ab = i, o = p(5.6 + 0.1 * (zufall(i + 2) - 0.5), 4.0 + 0.16 * (zufall(i + 9) - 0.5), i * 14); st += `<g transform="translate(${r1(o[0])} ${r1(o[1])})">${teil("p4-m-akten", "p4z")}</g>`; }
    setze(this.stapel, st);
    // Kalenderblätter fliegen durch den Raum
    let ka = ""; for (let i = 0; i < 16; i++) { const v = (f - 24 - i * 10.4) / 34; if (v <= 0 || v >= 1) continue; const [x0, y0] = [ux + 40, uy + 120]; ka += `<g transform="translate(${r1(x0 - 720 * v * (0.6 + 0.4 * zufall(i)))} ${r1(y0 + 40 + 420 * v * v - 260 * v * (1 - v) + 18 * Math.sin(v * 12 + i))})">${blatt(i + 4 * v, 5 * v + i, 0.8)}</g>`; }
    setze(this.kal, ka);
    // Nur der Bart zeigt, wie viel Zeit vergangen ist
    const b = f < 58 ? 0 : f < 104 ? 1 : f < 156 ? 2 : 3, zu = [14, 50, 92, 136, 178, 206].some(a => f >= a && f < a + 5), nimmt = f >= 226;
    setze(this.fig, nimmt ? figur("p4-zeit3", "nimmt", (f - 226) / 2) : figur("p4-zeit" + b, zu ? "zu" : "steht")); const fo = p(3.6, 4.3, 0); schiebe(this.fig, ...fo);
    // Ganz am Schluss kommt der Bescheid
    const v = anteil(f, 198, 36), e = [fo[0], fo[1] - 96]; zeig(this.brief, v > 0);
    schiebe(this.brief, e[0] + 120 * Math.sin(v * 9) * (1 - v), mische(-560, e[1], 1 - (1 - v) ** 1.5), ` rotate(${r1(26 * Math.cos(v * 9) * (1 - v))})`);
    setze(this.brief, rechteck(-31, -42, 62, 82, WEISS, 4.6) + strich("M-18,-26H18M-18,-13H18", 4) + rechteck(-15, 0, 30, 28, GRUEN, 3.6) + haken(0, 14, 20, 5));
  }
};

/* ---- 36 Raum ohne Tür --------------------------------------------------- */
const p4ohnetuer = {
  n: 260,
  baue(svg) {
    const s = this.s = 3.1, p = (r, l, z) => ipw(r, l, z, s), wl = (u, z) => p(0, u, z), wr = (u, z) => p(u, 0, z);
    svg.innerHTML = blatt0("p4o", `<g transform="translate(925 440)"></g>`); const w = svg.lastElementChild;
    w.innerHTML = zimmer(s, "p4o", { r1: 7.6, l1: 6.6, h: 112, rechts: fenster(wr, 4.6, 50, 1.9, 42) });
    this.tuer = neu(w, ""); this.wl = wl; this.klinke = neu(w, "");
    neu(w, `<g transform="translate(${ecken([p(6.6, 0.4, 0)]).replace(",", " ")})">${teil("p4-m-pflanze", "p4o")}</g>`);
    this.fig = neu(w, "");
  },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), q = this.wl, A = 2.35, B = 4.25, h = 90;
    // Sobald niemand hinsieht, löst sich die Tür auf; am Ende kommt sie ebenso zurück
    const u = anteil(f, 16, 26) - anteil(f, 214, 24), voll = u <= 0, x = mische(B, A, haus(u));   // der Rollgang läuft von links nach rechts
    let g = flaeche([q(A, 0), q(B, 0), q(B, h), q(A, h)], "none", 4).replace("<polygon", '<polygon stroke-dasharray="20 15"');
    if (u < 1) g += flaeche([q(A, 0), q(x, 0), q(x, h), q(A, h)], WEISS, 4.6) +
      `<defs><clipPath id="p4o-c"><polygon points="${ecken([q(A, -2), q(x, -2), q(x, h + 2), q(A, h + 2)])}"/></clipPath></defs><g clip-path="url(#p4o-c)">${flaeche([q(A + 0.14, 0), q(B - 0.14, 0), q(B - 0.14, h - 5), q(A + 0.14, h - 5)], WEISS, 3)}${flaeche([q(A + 0.42, 46), q(B - 0.42, 46), q(B - 0.42, h - 14), q(A + 0.42, h - 14)], PAPIER, 2.6)}${flaeche([q(A + 0.42, 9), q(B - 0.42, 9), q(B - 0.42, 34), q(A + 0.42, 34)], WEISS, 2.6)}</g>`;
    setze(this.tuer, g);
    // Die Klinke fällt als Letztes und rollt nicht zurück, bis die Tür wieder da ist
    const k0 = q(B - 0.34, 40), t = anteil(f, 22, 11), hopp = huepf(f, 33, 9, 26) + huepf(f, 42, 6, 8), z = anteil(f, 222, 12), y0 = p(0.45, B - 0.2, 0);
    schiebe(this.klinke, mische(mische(k0[0], y0[0], t), k0[0], z), mische(mische(k0[1], y0[1], t * t), k0[1], z) - hopp - 60 * z * (1 - z), ` rotate(${r1(160 * t * (1 - z))})`);
    setze(this.klinke, zug([[-2, 0], [20, -10]], 13, INK) + zug([[-2, 0], [20, -10]], 5, WEISS));
    const hin = anteil(f, 92, 40), weit = 2.5 * hin, her = 2.5 * anteil(f, 200, 44), r = 3.7 - weit + her, l = 3.5;
    const [n, i] = haltung([[0, "steht"], [8, "pfeift"], [56, "steht"], [62, "dreht", 0, 3], [74, "dreht", 1], [76, "schreck", 0, 2], [88, "dreht", 2, 2], [92, "geht"], [132, "tastet", 0, 2], [142, "tastet", 5, 2], [150, "tastet", 8, -2], [158, "tastet", 5, 2], [166, "tastet", 8, -2], [172, "dreht", 1], [174, "dreht", 0], [178, "zuckt", 0, 2], [194, "zuckt", 4, -2], [200, "weg"], [244, "steht"]], f);
    setze(this.fig, figur("p4-ohnetuer", n, n === "geht" ? gangbild(weit) : n === "weg" ? gangbild(her) : i));
    schiebe(this.fig, ...p(r, l, 0).map((x, k) => k ? x - huepf(f, 76, 10, 20) : x));
  }
};

/* ---- 43 Kippende Bühne -------------------------------------------------- */
const p4kipp = {
  n: 250,
  baue(svg) {
    const s = this.s = 2.9, N = this.N = 7.6;
    svg.innerHTML = blatt0("p4b", `<g></g><g></g>`); const [fuss, w] = [...svg.children].slice(-2); this.w = w;
    // Lager unter der Bühne, bleibt stehen
    fuss.innerHTML = `<g transform="translate(950 940)">${flaeche([[-150, 0], [0, -340], [150, 0]], WEISS, 5)}${flaeche([[150, 0], [0, -340], [50, -360], [205, -30]], "url(#p4b)", 5)}</g>`;
    w.innerHTML = kasten(0, 0, -14, N, N, 14, s, "url(#p4b)", PAPIER) + strich([1, 2, 3, 4, 5, 6].map(i => linie(ipw(i * N / 7, 0, 0, s), ipw(i * N / 7, N, 0, s))).join(""), 1.6) + kasten(0, -0.2, 0, N + 0.2, 0.2, 9, s, "url(#p4b)");
    this.schicht = neu(w, ""); neu(w, kasten(N, -0.2, -14, 0.2, N + 0.2, 23, s, "url(#p4b)"));
    // [Ding, Ort am Anfang, Ort im Haufen, Höhe im Haufen, Beginn]
    this.d = [["karton", [1.0, 3.6], [6.0, 0.25], 0, 0], ["pflanze", [0.9, 6.2], [5.6, 2.0], 0, 7], ["ordner", [3.0, 1.0], [4.9, 0.5], 0, 3], ["akten", [2.9, 5.9], [6.1, 0.35], 26, 6], ["koffer", [5.6, 5.9], [6.95, 2.3], 0, 4], ["stuhl", [4.3, 3.7], [6.55, 1.25], 0, 2], ["buch", [1.9, 2.0], [6.25, 0.35], 41, 9]].map(([n, a, b, z, ab]) => ({ n, a, b, z, ab, e: neu(this.schicht, `<g>${teil("p4-k-" + n, "p4b")}</g>`) }));
    this.d.forEach(q => { q.m = mitteVon(q.e.firstChild); });
    this.f = ["a", "b"].map(k => ({ k: "p4-kipp-" + k, e: neu(this.schicht, "") }));
  },
  zeige(f) {
    const s = this.s, u = weg(f, 34, 30) - weg(f, 194, 26), nach = 0.09 * wackel(f, 62, 22) + 0.09 * wackel(f, 218, 18), w = 13.5 * (u + nach), m = ipw(this.N / 2, this.N / 2, 0, s);
    this.w.setAttribute("transform", `translate(960 ${r1(590)}) rotate(${r1(w)}) translate(${r1(-m[0])} ${r1(-m[1] - 14 * s)})`);
    const tief = [];
    for (const q of this.d) {
      const v = anteil(f, 44 + q.ab, 24), t = v * v, zur = weg(f, 200 + q.ab * 0.6 + (q.n === "karton" ? 6 : 0), 28), k = t * (1 - zur), prall = f > 68 + q.ab ? -huepf(f, 68 + q.ab, 8, 9) : 0;
      const r = mische(q.a[0], q.b[0], k), l = mische(q.a[1], q.b[1], k), z = q.z * weg(f, 58 + q.ab, 10) * (1 - weg(f, 192, 9)), o = ipw(r, l, z, s), dreh = q.z ? 9 * k : (v > 0 && v < 1 ? -5 * Math.sin(v * 9) : 0);
      schiebe(q.e, o[0], o[1] + prall, ` rotate(${r1(dreh)} ${r1(q.m[0])} ${r1(q.m[1] + q.m[3] / 2)})`); tief.push([r + l + q.z / 40 + 0.4, q.e]);
    }
    // Eine rutscht ein Stück und bleibt mit leeren Händen oben, der andere steht im Haufen
    const [A, B] = this.f, ra = 0.9 * weg(f, 46, 30) - 0.9 * weg(f, 206, 24), pa = [2.0 + ra, 4.2 - ra], rb = 0.35 * weg(f, 60, 14) - 0.35 * weg(f, 206, 20), pb = [5.55 + rb, 2.05 - rb + 1.0];
    const pend = 5 + 4.9 * (0.5 - 0.5 * Math.cos((f - 46) * 0.55));
    const [na, ia] = f < 38 ? ["steht", 0] : f < 46 ? ["rudert", (f - 38) / 1.6] : f < 88 ? ["rudert", pend] : f < 96 ? ["rudert", 4 - (f - 88) / 2] : f < 196 ? ["leer", (f - 110) / 2] : f < 204 ? ["leer", 4 - (f - 196) / 2] : f < 226 ? ["rudert", (f - 204) / 1.6] : f < 234 ? ["rudert", 4 - (f - 226) / 2] : ["steht", 0];
    const [nb, ib] = haltung([[0, "steht"], [40, "duckt", 0, 2], [86, "duckt", 4, -2], [96, "jubelt", 0, 2], [190, "jubelt", 4, -2], [200, "steht"]], f);
    // beide stellen sich gegen die Schräge
    [[A, na, ia, pa], [B, nb, ib, pb]].forEach(([q, n, i, o]) => { setze(q.e, figur(q.k, n, i)); schiebe(q.e, ...ipw(...o, 0, s), ` rotate(${r1(-w * 0.8)})`); tief.push([o[0] + o[1], q.e]); });
    tief.sort((x, y) => x[0] - y[0]).forEach((q, i) => { if (this.schicht.children[i] !== q[1]) this.schicht.insertBefore(q[1], this.schicht.children[i] || null); });
  }
};

/* ---- 49 Schreibtisch als Landschaft ------------------------------------- */
const p4tischland = {
  n: 270,
  baue(svg) {
    svg.innerHTML = blatt0("p4l", `<g></g>`); const w = this.w = svg.lastElementChild; this.muster = [...svg.querySelectorAll("pattern")];
    const s = this.s = 4, p = this.p = (r, l, z = 0) => ipw(r, l, z, s), d = (n, r, l, g = 1, z = 0) => { const o = p(r, l, z); return `<g transform="translate(${r1(o[0])} ${r1(o[1])}) scale(${g})">${teil("p4-" + n, "p4l")}</g>`; };
    const See = [[8.6, 3.6], [10.6, 3.1], [12.6, 3.9], [13.0, 5.8], [12.0, 7.6], [9.9, 8.1], [8.2, 7.0], [7.7, 5.0]].map(q => p(...q));
    const rund = (P, g) => { const m = [0, 1].map(k => P.reduce((x, q) => x + q[k], 0) / P.length), Q = P.map(q => [0, 1].map(k => m[k] + (q[k] - m[k]) * g)), n = Q.length; let t = "M" + ecken([[0, 1].map(k => (Q[n - 1][k] + Q[0][k]) / 2)]); Q.forEach((q, i) => { t += `Q${ecken([q])} ${ecken([[0, 1].map(k => (q[k] + Q[(i + 1) % n][k]) / 2)])}`; }); return t + "Z"; };
    this.rund = g => rund(See, g);
    let g = kasten(0, 0, -30, 19, 12, 30, s, "url(#p4l)", PAPIER);
    g += d("laptop-gross", 11.6, 0.9) + d("akten1", 0.9, 0.7) + d("akten2", 1.5, 1.2, 1, 56);
    g += d("akten2", 2.9, 3.0) + `<g class="see"></g>` + d("tasse", 15.6, 5.6);
    g += `<g class="bruecke"></g>`;
    g += d("akten2", 4.9, 1.0) + d("akten2", 5.1, 1.15, 1, 37);
    w.innerHTML = dehnbar(g);
    this.see = w.querySelector(".see"); this.bruecke = w.querySelector(".bruecke");
    this.vorn = null; this.fig = neu(w, "");
    neu(w, dehnbar(d("akten2", 3.9, 7.6) + d("akten2", 1.0, 8.4) + d("akten2", 1.15, 8.3, 1, 37) + d("akten2", 1.05, 8.45, 1, 74) + d("buch", 6.6, 9.4) + d("klammer", 13.4, 8.8)));
    // Fahne auf dem höchsten Stapel: dort will sie hin
    const [fx, fy] = p(2.3, 1.75, 93); this.fahne = neu(w, ""); this.fo = [fx, fy];
    // Bleistift als Brücke über den Kaffeesee
    const A = [6.6, 5.6], B = [14.4, 5.0], q = (t, n, z) => p(mische(A[0], B[0], t) + n * 0.07, mische(A[1], B[1], t) + n, z), S = [q(0, -0.35, 7), q(0, 0.35, 7), q(0.57, 0.35, 7), q(0.57, -0.35, 7)];
    this.q = q;
    this.bruecke.innerHTML = dehnbar(flaeche([q(0, 0.35, 0), q(0.57, 0.35, 0), q(0.57, 0.35, 7), q(0, 0.35, 7)], "url(#p4l)", 3.4) + flaeche(S, WEISS, 3.4) + strich(linie(q(0, 0.02, 7), q(0.57, 0.02, 7)) + linie(q(0.07, -0.35, 7), q(0.07, 0.35, 7), q(0.07, 0.35, 0)), 2.6) + flaeche([q(0.57, -0.35, 7), q(0.57, 0.35, 7), q(1, 0, 3)], PAPIER, 3.4) + flaeche([q(0.57, 0.35, 7), q(0.57, 0.35, 0), q(1, 0, 3)], WEISS, 3.4) + flaeche([q(0.955, -0.11, 4.4), q(0.955, 0.11, 4.4), q(1, 0, 3)], INK, 2));
  },
  zeige(f) {
    // Erst dicht bei der Person, dann zieht die Kamera auf
    const s = this.s, p = this.p, u = sanft(f, 78, 70), Z = Math.exp(Math.log(2.9) * (1 - u) + Math.log(0.57) * u), k = (1 / 2.9 - 1 / Z) / (1 / 2.9 - 1 / 0.57);
    const weit = 0.042 * f, G = 0.74, x = 3.3 + 0.026 * Math.min(f, 62) + 0.031 * Math.max(Math.min(f - 92, 150), 0), auf = anteil(x, 6.55, 0.35);
    const l = mische(5.7, 5.72 - 0.075 * Math.max(x - 6.6, 0), anteil(x, 6, 0.6)), o = p(x, l, 7 * auf), nah = [o[0] + 60, o[1] - 50], fern = p(9.5, 5.6, 38), c = [0, 1].map(i => mische(nah[i], fern[i], k));
    this.w.setAttribute("transform", `translate(960 ${r1(mische(600, 520, u))}) scale(${Z.toFixed(4)}) translate(${r1(-c[0])} ${r1(-c[1])})`);
    this.w.style.setProperty("--k", Math.pow(Z, -0.75).toFixed(3)); this.muster.forEach(m => m.setAttribute("patternTransform", `scale(${Math.pow(Z, -0.75).toFixed(3)})`));
    // Kaffee: Rasterfläche, Ringe wandern langsam nach außen
    const t = (f / 90) % 1; let ring = ""; for (let i = 0; i < 3; i++) { const g = ((i + t) / 3) * 0.92; if (g > 0.06) ring += `<path d="${this.rund(g)}" fill="none" stroke="${WEISS}" stroke-width="5"/><path d="${this.rund(g)}" fill="none" stroke="${INK}" stroke-width="2.2"/>`; }
    setze(this.see, dehnbar(`<path d="${this.rund(1.0)}" fill="url(#p4l)" stroke="${INK}" stroke-width="4"/>${ring}`));
    const geht = f < 62 || (f >= 92 && f < 242), [n, i] = geht ? ["geht", gangbild((x - 3.3) * 2.6)] : f < 92 ? ["schaut", f < 82 ? (f - 62) / 2 : 4 - (f - 82) / 2] : ["schaut", (f - 242) / 2];
    setze(this.fig, dehnbar(figur("p4-wandern", n, i))); schiebe(this.fig, ...o, ` scale(${G})`);
    const b = i => 7 * Math.sin(f * 0.28 - i * 1.1) * i / 3, F = [0, 1, 2, 3].map(i => [6 + i * 26, b(i)]);
    setze(this.fahne, dehnbar(`<g transform="translate(${r1(this.fo[0])} ${r1(this.fo[1])})">${strich("M0,0V-118", 6)}<path d="M${ecken(F.map(q => [q[0] - 6, q[1] - 116]))}L${ecken(F.reverse().map(q => [q[0] - 6, q[1] - 66]))}Z" fill="${GRUEN}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`));
  }
};

/* ---- 51 Stadt im Karton ------------------------------------------------- */
const p4karton = {
  n: 260,
  baue(svg) {
    const s = this.s = 3.4, A = this.A = 7.2, B = this.B = 6, h = this.h = 40, z = this.z = 24, p = (r, l, zz) => ipw(r, l, zz, s);
    svg.innerHTML = blatt0("p4s", `<g transform="translate(1075 470)"></g>`); const w = svg.lastElementChild;
    // Karton: erst die inneren Wände, dann die Stadt, zuletzt die beiden vorderen Seiten
    neu(w, flaeche([p(0, 0, z), p(0, B, z), p(0, B, h), p(0, 0, h)], WEISS) + flaeche([p(0, 0, z), p(A, 0, z), p(A, 0, h), p(0, 0, h)], "url(#p4s)") + flaeche([p(0, 0, z), p(A, 0, z), p(A, B, z), p(0, B, z)], PAPIER));
    const str = [linie(p(0, 2.95, z), p(A, 2.95, z)), linie(p(3.55, 0, z), p(3.55, B, z))].join(""); neu(w, `<path d="${str}" stroke="${INK}" stroke-width="40" fill="none"/><path d="${str}" stroke="${WEISS}" stroke-width="35" fill="none"/>` + strich(str, 2, ' stroke-dasharray="9 9"') );
    const f0 = 2.0 / s, orte = [["hochhaus", 0.5, 0.5], ["wohnblock", 1.7, 0.6], ["wohnhaus", 4.4, 0.6], ["wohnblock", 6.0, 0.5], ["wohnhaus", 4.5, 1.7], ["wohnhaus", 0.6, 1.7], ["baum-klein", 2.2, 2.15], ["baum-klein", 5.6, 2.2], ["wohnblock", 0.5, 3.8], ["wohnhaus", 1.9, 3.7], ["hochhaus", 4.4, 3.8], ["wohnhaus", 5.8, 3.7], ["wohnhaus", 1.9, 4.9], ["baum-klein", 0.6, 5.3], ["wohnblock", 5.9, 4.6], ["baum-klein", 4.6, 5.2]];
    this.bus = null; this.haus = [];
    orte.sort((x, y) => x[1] + x[2] - y[1] - y[2]).forEach(([n, r, l], i) => { if (!this.bus && l > 2.9) this.bus = neu(w, ""); this.haus.push({ e: neu(w, `<g>${teil("p4-" + n, "p4s")}</g>`), o: p(r, l, z), i }); });
    this.klein = neu(w, "");
    neu(w, flaeche([p(0, B, 0), p(A, B, 0), p(A, B, h), p(0, B, h)], "url(#p4s)", 4.6) + flaeche([p(A, 0, 0), p(A, B, 0), p(A, B, h), p(A, 0, h)], WEISS, 4.6) + strich(linie(p(A, 2.4, 8), p(A, 3.8, 8)) + linie(p(A, 2.4, 13), p(A, 3.4, 13)), 3.4));
    this.deckel = neu(w, `<g></g><g>${kasten(-0.2, -0.2, 0, A + 0.4, B + 0.4, 13, s, "url(#p4s)", WEISS, WEISS, 4.6)}${flaeche([p(A * 0.44, -0.2, 13), p(A * 0.56, -0.2, 13), p(A * 0.56, B + 0.2, 13), p(A * 0.44, B + 0.2, 13)], PAPIER, 3)}</g><g></g>`);
    this.griff = p(A / 2, B / 2, 13);
    this.fig = neu(w, "");
  },
  zeige(f) {
    const s = this.s, p = (r, l, z) => ipw(r, l, z, s), { h, z, A, B } = this;
    // Die Hand greift den Deckel, hebt ihn aus dem Bild und bringt ihn am Ende zurück
    const da = weg(f, 6, 20), zu = weg(f, 26, 8) - weg(f, 242, 8), hebt = weg(f, 38, 44) - weg(f, 206, 34), fort = weg(f, 248, 12);
    const y = p(0, 0, h - 9)[1] - 1050 * hebt - (f >= 34 && f < 40 ? 0 : 0); schiebe(this.deckel, 0, y);
    const H = greifhand(zu, 1.0), hy = -1100 * (1 - da) - 1100 * fort;
    setze(this.deckel.children[0], `<g transform="translate(${r1(this.griff[0])} ${r1(this.griff[1] - 34 + hy)})">${H.hinten}</g>`);
    setze(this.deckel.children[2], `<g transform="translate(${r1(this.griff[0])} ${r1(this.griff[1] - 34 + hy)})">${strich("M0,34V-6", 20)}${strich("M0,30V-6", 9).replace(INK, WEISS)}${H.vorn}</g>`);
    this.deckel.children[1].setAttribute("transform", `rotate(${r1(1.6 * Math.sin(f * 0.25) * Math.min(hebt * 4, 1) * (1 - hebt))})`);
    // Die Häuser atmen auf und schieben sich hoch
    this.haus.forEach(({ e, o, i }) => { const v = 0.62 + 0.38 * weg(f, 44 + i * 1.6, 16) + 0.05 * wackel(f, 56 + i * 1.6, 14) - 0.38 * weg(f, 200, 14); e.setAttribute("transform", `translate(${r1(o[0])} ${r1(o[1])}) scale(1 ${v.toFixed(3)})`); });
    const x = mische(-0.2, 6.9, anteil(f, 84, 104)), [bx, by] = p(x + 0.1, 2.75, z);
    // Bus fährt die Straße entlang
    zeig(this.bus, f > 60); if (this.bus) { setze(this.bus, `<g transform="scale(-1 1)">${teil("p4-bus", "p4s")}</g>`); schiebe(this.bus, bx, by - 4 + Math.abs(Math.sin(f * 0.9)) * 1.5); }
    const kl = anteil(f, 96, 6) - anteil(f, 196, 6); zeig(this.klein, f > 60 && f < 206); setze(this.klein, figur("p4-winzig", "winkt", f < 112 ? 0 : 2 + 2.9 * Math.sin((f - 112) * 0.35))); schiebe(this.klein, ...p(3.0, 5.2, z), " scale(.72)");
    const [n, i] = haltung([[0, "steht"], [42, "hoch"], [92, "beugt", 0, 2], [130, "zeigt", 0, 2], [170, "beugt", 5], [200, "beugt", 5, -2], [212, "hoch"], [240, "steht"]], f);
    setze(this.fig, figur("p4-karton", n, i)); schiebe(this.fig, ...p(-0.6, 7.7, 0));
  }
};

Object.assign(EFFEKTE, { p4kopf, p4tasten, p4weite, p4waende, p4innen, p4netz, p4zeit, p4ohnetuer, p4kipp, p4tischland, p4karton });
}
