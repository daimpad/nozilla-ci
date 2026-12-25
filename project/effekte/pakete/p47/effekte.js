/* Spezialeffekte, Paket 47: Geld, Amt, Zuständigkeit. Zehn Motive mit eigener Bühne. Aufbau: EFFEKTE.md, Bauweise.
   Figurenbilder aus quelle.py (kern/posen.py und haltung.py). */
"use strict";
{
const K = "p47";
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
      svg.innerHTML = `<defs><clipPath id="${K}b"><rect width="${W}" height="${H}"/></clipPath></defs>` + `<g clip-path="url(#${K}b)"></g>`.repeat(2); this.g = [...svg.children].slice(1);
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
/* Münze von vorn, gedreht um w Grad */
const muenze = (x, y, r = 15, fill = WEISS, w = 0, d = 5) => an(x, y, w, kreis(0, 0, r, fill, d) + (r > 26 ? `<circle r="${r1(r * 0.76)}" fill="none" stroke="${INK}" stroke-width="${r1(d * 0.7)}"/>` : "") + strich(`M0,${r1(-r * 0.42)}V${r1(r * 0.42)}M${r1(-r * 0.16)},${r1(-r * 0.24)}L0,${r1(-r * 0.42)}`, Math.max(4, r * 0.13)));

/* ---- 313 Kettenglied ---- */
const p47kette = einmal(246, {
  baue(el) { [this.stadt, this.rad, this.turm, this.bus, this.hinten, this.kette, this.fig, this.vorn] = buehne(el, 905, 8); },
  zeige(f) {
    const AUF = 128, frei = Math.max(0, f - AUF), g = 1.5;
    // Häuserzeile
    if (!this.stadt._da) { this.stadt._da = 1; let s = "";
      for (const [x, b, h, d] of [[40, 190, 300, 1], [560, 170, 380, 0], [1010, 210, 330, 1], [1220, 180, 440, 0], [1400, 230, 300, 1], [1630, 200, 400, 0]]) {
        s += rechteck(x, 905 - h, b, h, WEISS, 6) + (d ? flaeche([[x - 14, 905 - h], [x + b / 2, 905 - h - 90], [x + b + 14, 905 - h]], WEISS, 6) : rechteck(x - 10, 905 - h - 20, b + 20, 20, WEISS, 6));
        for (let r = 0; r < Math.floor((h - 60) / 95); r++) for (let k = 0; k < 2; k++) s += rechteck(x + b * (0.18 + 0.4 * k), 905 - h + 40 + r * 95, b * 0.22, 50, WEISS, 5);
      } this.stadt.innerHTML = s; }
    // Alles, was die Kette hält, zittert beim Ziehen und läuft danach los
    const takt = f < AUF - 24 ? Math.max(0, Math.sin(f * 0.26)) : 0, zitter = takt > 0.3 ? 3 * Math.sin(f * 2.3) : 0;
    const lauf_ = frei < 1 ? 0 : (frei < 30 ? frei * frei / 60 : frei - 15), rw = lauf_ * 1.5 + zitter * 0.25;
    { const cx = 330, cy = 390, r = 250; let s = strich(`M${cx - 130},905L${cx},${cy}L${cx + 130},905`, 14, RUND);
      let sp = ""; for (let k = 0; k < 8; k++) { const a = (k * 45 + rw) * Math.PI / 180; sp += `M${cx},${cy}L${r1(cx + r * Math.cos(a))},${r1(cy + r * Math.sin(a))}`; }
      s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="10"/><circle cx="${cx}" cy="${cy}" r="${r - 30}" fill="none" stroke="${INK}" stroke-width="5"/>` + strich(sp, 6) + kreis(cx, cy, 26, WEISS, 8);
      for (let k = 0; k < 8; k++) { const a = (k * 45 + rw) * Math.PI / 180, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); s += an(x, y, 6 * Math.sin(f * 0.2 + k) * Math.min(1, frei / 20), strich("M0,0V22", 6) + flaeche([[-34, 22], [34, 22], [26, 66], [-26, 66]], WEISS, 6)); }
      setze(this.rad, s); }
    { const x = 895, zw = lauf_ * 9 + zitter, zp = (zw - 90) * Math.PI / 180, zk = (zw / 8 + 200) * Math.PI / 180;
      setze(this.turm, rechteck(x - 80, 270, 160, 635, WEISS, 8) + flaeche([[x - 100, 270], [x, 90], [x + 100, 270]], WEISS, 8) + kreis(x, 370, 62, WEISS, 8) + strich(`M${x},370L${r1(x + 48 * Math.cos(zp))},${r1(370 + 48 * Math.sin(zp))}M${x},370L${r1(x + 32 * Math.cos(zk))},${r1(370 + 32 * Math.sin(zk))}`, 8, RUND) + rechteck(x - 26, 480, 52, 80, WEISS, 6)); }
    // Bus: steht hinter der Kette und fährt nach dem Lösen nach links los
    { const bx = 1190 + zitter - 790 * (frei < 14 ? 0 : (t => t * t * (3 - 2 * t))(anteil(f, AUF + 14, 92))), rr = bx / 34, nick = frei > 10 && frei < 20 ? 2 * Math.sin((frei - 10) * 0.6) : 0;
      let s = rechteck(-230, -250, 460, 200, WEISS, 9, ' rx="0"') + strich("M-230,-110H230", 6); for (let k = 0; k < 4; k++) s += rechteck(-205 + k * 92, -225, 74, 80, WEISS, 6); s += rechteck(168, -225, 44, 175, WEISS, 6) + rechteck(-250, -90, 20, 24, WEISS, 6);
      setze(this.bus, `<g transform="translate(${r1(bx)} 905)"><g transform="rotate(${r1(nick)} 0 -40)">${s}</g>` + [-140, 130].map(q => kreis(q, -42, 42, WEISS, 9) + kreis(q, -42, 14, WEISS, 6) + strich(`M${q},-42L${r1(q + 36 * Math.cos(rr))},${r1(-42 + 36 * Math.sin(rr))}`, 6)).join("") + (frei > 16 && frei < 96 ? strich(`M250,-60h${40 + (f % 4) * 8}M250,-100h70M250,-140h40`, 7) : "") + "</g>"); }
    // Zieher rechts
    const zi = (f < AUF ? takt * 3 : 0), Z = [["k-a", 1500], ["k-b", 1705]].map(([n, x], k) => { const ab = AUF + 2 + k * 2;
      let nn, ii, xx = x + 10 * takt; if (f < ab) { nn = n; ii = zi; } else { xx = x + 16 * weg(f, ab, 14) + 6; if (f < ab + 34) { nn = n + "-faellt"; ii = f < ab + 20 ? (f - ab) * 0.6 : 4 - (f - ab - 20) * 0.4; } else { nn = n + "-froh"; ii = (f - ab - 34) * 0.45; } }
      return [nn, ii, xx, 905, g, -1]; });
    // Dritte Figur: kommt, sieht das grüne Glied, öffnet es
    let n, i, x = 610; const X = 850;
    if (f < 66) { x = mische(-120, X, f / 66); n = "k-geht"; i = schritt(x, g); } else { x = X; if (f < 98) { n = "k-schaut"; i = f < 70 ? 0 : f < 74 ? 1 : 2; } else if (f < AUF - 6) { n = "k-greift"; i = (f - 98) * 0.45; } else if (f < AUF + 40) { n = "k-loest"; i = (f - AUF + 4) * 0.6; } else { n = "k-stolz"; i = (f - AUF - 40) * 0.45; } }
    setze(this.fig, ""); const T = (e, a) => stelle(e, ...a);
    if (!this.f3) { this.f3 = [0, 1, 2].map(() => neu(this.fig, "")); } if (!this.f3[0].parentNode) this.f3.forEach(q => this.fig.append(q));
    T(this.f3[0], Z[1]); T(this.f3[1], Z[0]); T(this.f3[2], [n, i, x, 905, g, 1]);
    // Kette aus Gliedern. Mitte liegt in der Hand der dritten Figur
    const M = [X + 96, 684], h0 = hand(...Z[0].slice(0, 2), 1, ...Z[0].slice(2)), h1 = hand(...Z[1].slice(0, 2), 1, ...Z[1].slice(2)), RE = [1830, 700];
    const durch = 26 - 20 * takt, straff = (a, b, u, d) => [mische(a[0], b[0], u), mische(a[1], b[1], u) + 4 * d * u * (1 - u) + zitter * Math.sin(u * 9)];
    const NL = 15, NR = 8, li = [], re = [];
    for (let k = 0; k <= NL; k++) { const u = k / NL, A = straff([-60, 560], M, u, durch), t = fall(f, AUF + 1 + (1 - u) * 5, 13), B = [-60 + (M[0] - 40) * u * 0.93, Math.min(893, 560 + 1500 * u) + 5 * Math.sin(k * 2)]; const hh = f > AUF + 14 ? 14 * Math.abs(Math.sin((f - AUF - 14 - k) * 0.5)) * Math.max(0, 1 - (f - AUF - 14) / 14) : 0; li.push([mische(A[0], B[0], t), mische(A[1], B[1], t) - hh]); }
    const G0 = [M[0] + 74, M[1] + 4], ziel = f < AUF ? h0 : h0;
    for (let k = 0; k <= NR; k++) { const u = k / NR, A = straff(G0, h0, u, durch * 0.4), t = fall(f, AUF + 1 + (1 - u) * 6, 14); const B = [mische(1160, 1640, u), 893 + 4 * Math.sin(k * 2)]; re.push([mische(A[0], B[0], t), mische(A[1], B[1], t)]); }
    const glieder = (p, ab = 0) => { let ring = "", kante = ""; for (let k = 0; k < p.length - 1; k++) { const a = p[k], b = p[k + 1], w = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, L = Math.hypot(b[0] - a[0], b[1] - a[1]) + 20, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if ((k + ab) % 2) kante += an(m[0], m[1], w, strich(`M${r1(-L / 2)},0H${r1(L / 2)}`, 24, RUND) + `<path d="M${r1(-L / 2)},0H${r1(L / 2)}" stroke="${WEISS}" stroke-width="11" stroke-linecap="round"/>`);
      else ring += an(m[0], m[1], w, `<rect x="${r1(-L / 2)}" y="-21" width="${r1(L)}" height="42" rx="21" fill="none" stroke="${INK}" stroke-width="22"/><rect x="${r1(-L / 2)}" y="-21" width="${r1(L)}" height="42" rx="21" fill="none" stroke="${WEISS}" stroke-width="10"/>`); }
      return ring + kante; };
    let s = glieder(li) + glieder(re, 1);
    // hinter den Ziehern läuft das Ende in der Hand weiter
    if (f < AUF + 2) s += glieder([0, 1, 2, 3].map(k => straff(h0, h1, k / 3, 8)), 1);
    else { const t = fall(f, AUF + 2, 12); s += glieder([0, 1, 2, 3].map(k => { const a = straff(h0, h1, k / 3, 8); return [mische(a[0], 1640 + 70 * k, t), mische(a[1], 893, t)]; }), 1); }
    // das grüne Glied: groß, mit Bügel; geht auf und bleibt in der Hand
    const hn = hand(n, i, 1, x, 905, g), auf = f < AUF ? 0 : plopp(f, AUF, 6), gm = f < AUF ? [M[0] + 38, M[1] + 2 + zitter * 0.5] : [mische(M[0] + 38, hn[0] + 24, weg(f, AUF, 8)), mische(M[1], hn[1] - 50, weg(f, AUF, 8))], gw = f < AUF ? 2 : mische(2, -74, weg(f, AUF + 1, 9));
    const bogen = "M34,-26H-28A26,26 0 0 0 -28,26H34", tor = `M34,26A26,26 0 0 0 34,-26`;
    const gl = an(gm[0], gm[1], gw, strich(bogen, 28, RUND) + `<path d="${bogen}" fill="none" stroke="${GRUEN}" stroke-width="15" stroke-linecap="round"/>` + `<g transform="rotate(${r1(-70 * auf)} 34 -26)">` + strich(tor, 28, RUND) + `<path d="${tor}" fill="none" stroke="${GRUEN}" stroke-width="15" stroke-linecap="round"/></g>`, 1.25);
    setze(this.kette, s);
    let v = f < AUF ? "" : gl; if (f < AUF) setze(this.kette, s + gl); if (f >= AUF && f < AUF + 11) v += strahlen(M[0] + 40, M[1], 70 + (f - AUF) * 5, 120 + (f - AUF) * 7, 0, PI2 * 7 / 8, 8, 9);
    if (f < AUF - 20 && takt > 0.4) v += strich(`M1452,470l-16,-30M1500,452v-34M1680,470l-14,-30M1730,452v-34`, 7);
    if (f >= AUF + 14 && f < AUF + 24) v += strich("M150,860l-18,-24M420,856v-30M1180,856v-30M1420,860l16,-24", 7);
    setze(this.vorn, v);
  }
});

/* ---- 314 Zeigefinger im Kreis ---- */
const p47zeigen = einmal(204, {
  baue(el) { [this.b, this.schwein, this.h, this.vorn] = buehne(el, 0, 4); },
  zeige(f) {
    const g = 0.72, C = [960, 545];
    // Drehpunkte der vier Hände im Uhrzeigersinn, Richtung zum Nachbarn, Richtung in Ruhe
    const P = [[400, 235], [1545, 330], [1520, 850], [375, 745]], nach = [4, 90, 184, -88], ruhe = [-22, 62, 160, -112];
    // Wer zeigt wann: eine ruhige Runde, zwei schnelle, dann Zögern, dann alle auf das Schwein
    const E = []; let t = 10; for (let k = 0; k < 4; k++, t += 16) E.push([t, k, 9]); for (let k = 0; k < 8; k++, t += 7) E.push([t, k % 4, 5]);
    const ZOEG = t + 2, AB = ZOEG + 18, zeigt = [0, 1, 2, 3].map(k => AB + k * 4);
    let s = ["", "", "", ""]; const w = [], v = [];
    for (let k = 0; k < 4; k++) {
      let a = ruhe[k], r = 0; // r: wie weit die Hand vorstößt
      const mein = E.filter(e => e[1] === k && f >= e[0]), e = mein[mein.length - 1];
      if (e) { const u = plopp(f, e[0], e[2]); a = mische(mein.length > 1 ? nach[k] : ruhe[k], nach[k], u); r = (mein.length > 1 ? -90 * Math.sin(Math.PI * anteil(f, e[0] - 1, e[2] - 1)) : 0) + 95 * Math.sin(Math.PI * anteil(f, e[0] + e[2] - 3, 10)); }
      const vor = E.filter(q => q[1] === (k + 3) % 4 && f >= q[0] + 4), q = vor[vor.length - 1]; if (q && f - q[0] < 14) { r -= 34 * Math.sin(Math.PI * anteil(f, q[0] + 4, 9)); a += 7 * Math.sin((f - q[0]) * 1.5) * (1 - anteil(f, q[0] + 4, 10)); }
      const z = Math.atan2(C[1] - P[k][1], C[0] - P[k][0]) * 180 / Math.PI, d = ((z - nach[k] + 540) % 360) - 180, ez = weg(f, ZOEG + k, 10) * (1 - weg(f, zeigt[k], 4));
      r -= 50 * ez; a += 5 * ez * Math.sin(f * 0.8 + k);
      const zu = plopp(f, zeigt[k], 9); a = mische(a, nach[k] + d, zu); r = mische(r, Math.hypot(C[0] - P[k][0], C[1] - P[k][1]) - 385 * g - [232, 236, 234, 230][k] + 9 * Math.sin((f - zeigt[k]) * 0.75) * (1 - anteil(f, zeigt[k] + 9, 26)), zu);
      const c = Math.cos(a * Math.PI / 180), si = Math.sin(a * Math.PI / 180), tip = [P[k][0] + (385 * g + r) * c, P[k][1] + (385 * g + r) * si];
      s[k] = zeigehand(tip[0], tip[1], r1(a), g); w.push(a); if (e && f - e[0] >= 4 && f - e[0] < 10) v.push(strahlen(tip[0], tip[1], 24, 62, (a - 42) * Math.PI / 180, (a + 42) * Math.PI / 180, 3, 9));
    }
    setze(this.h, s.join(""));
    // Schwein: sieht der Runde nach, erschrickt, wird grün
    const akt = E.filter(e => f >= e[0]).pop(), ziel = akt ? P[(akt[1] + 1) % 4] : P[0], blick = f < ZOEG ? [Math.sign(ziel[0] - 960) * 7, Math.sign(ziel[1] - 545) * 5] : [0, 0], gr = f >= zeigt[3] + 5, schreck = f >= AB + 2, hopp = -34 * Math.sin(Math.PI * anteil(f, zeigt[3] + 5, 9)), zit = f > zeigt[3] + 14 && f < 196 ? 3 * Math.sin(f * 2.2) * (1 - anteil(f, 180, 16)) : 0, dr = 6 * Math.sin(Math.PI * anteil(f, zeigt[3] + 5, 12));
    const F = gr ? GRUEN : WEISS;
    const auge = x => schreck ? kreis(x, -34, 20, WEISS, 6) + punkt(x + zit, -34, 7) : kreis(x, -32, 14, WEISS, 5) + punkt(x + blick[0], -32 + blick[1], 6);
    setze(this.schwein, `<g transform="translate(${r1(C[0] + zit)} ${r1(C[1] + hopp)}) rotate(${r1(dr)}) scale(1.3)">`
      + strich("M128,-10q34,-8 26,-36t-22,2t26,20", 8, RUND)
      + [-78, 58].map(x => rechteck(x - 22, 76, 46, 54, F, 8)).join("")
      + `<ellipse cx="0" cy="0" rx="138" ry="104" fill="${F}" stroke="${INK}" stroke-width="9"/>`
      + flaeche([[-92, -72], [-112, -138], [-44, -104]], F, 8) + flaeche([[52, -104], [104, -136], [94, -72]], F, 8)
      + strich("M-32,-96H32", 14, RUND)
      + `<ellipse cx="0" cy="18" rx="44" ry="32" fill="${F}" stroke="${INK}" stroke-width="7"/><ellipse cx="-14" cy="18" rx="6" ry="10"/><ellipse cx="14" cy="18" rx="6" ry="10"/>`
      + auge(-52) + auge(52) + (schreck ? `<ellipse cx="0" cy="72" rx="13" ry="11"/>` : strich("M-22,66q22,16 44,0", 6, RUND)) + "</g>"
      + strich("M790,716H1130", 6));
    let vv = v.join(""); if (gr && f < zeigt[3] + 22) { const t = anteil(f, zeigt[3] + 5, 17), p = [960 + 170 * t, 400 - 4 * 170 * t * (1 - t) + 284 * t * t]; if (t < 1) vv += muenze(p[0], p[1] - 10, 32, WEISS, 300 * t, 7); }
    if (f >= zeigt[3] + 22 || false) vv += muenze(1130 - 58 * weg(f, zeigt[3] + 22, 12), 684, 32, WEISS, 300 - 90 * weg(f, zeigt[3] + 22, 12), 7);
    if (schreck && f > zeigt[3] + 12) { const u = ((f - zeigt[3] - 12) % 22) / 22; if (f < 190) vv += an(1165, 430 + 40 * u, 0, `<path d="M0,-20Q15,4 0,12Q-15,4 0,-20Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`); }
    setze(this.vorn, vv);
  }
});

/* ---- 316 Regal des Haushalts ---- */
const p47regal = einmal(234, {
  baue(el) { [this.regal, this.ware, this.fig, this.ding, this.vorn] = buehne(el, 905, 5); },
  zeige(f) {
    const X0 = 700, B = 1140, Y = [100, 365, 630, 895], g = 1.75, PRALL = 74, RUECK_ = 128, REIN = 168, y1 = Y[2] - 9;
    if (!this.regal._da) { this.regal._da = 1; let s = rechteck(X0, Y[0], B, 805, WEISS, 9) + Y.map(y => rechteck(X0 - 14, y - 9, B + 28, 22, WEISS, 7)).join("");
      const B1 = (x, y) => { let q = ""; for (const [d, h, b] of [[0, 150, 40], [40, 170, 34], [74, 130, 46], [120, 160, 36]]) q += rechteck(x + d, y - h, b, h, WEISS, 6) + strich(`M${x + d},${y - h + 28}h${b}`, 5); return q; };
      const baum = (x, y) => rechteck(x - 34, y - 56, 68, 56, WEISS, 6) + rechteck(x - 8, y - 100, 16, 44, WEISS, 5) + `<path d="M${x},${y - 214}q46,4 44,42q22,34 -14,56h-60q-36,-22 -14,-56q-2,-38 44,-42Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
      const bus = (x, y) => rechteck(x - 125, y - 134, 250, 104, WEISS, 7) + [0, 1, 2, 3].map(k => rechteck(x - 108 + k * 56, y - 118, 40, 40, WEISS, 5)).join("") + kreis(x - 72, y - 24, 24, WEISS, 7) + kreis(x + 72, y - 24, 24, WEISS, 7);
      const tonne = (x, y) => flaeche([[x - 48, y - 128], [x + 48, y - 128], [x + 38, y], [x - 38, y]], WEISS, 6) + rechteck(x - 58, y - 148, 116, 22, WEISS, 6) + strich(`M${x - 18},${y - 108}l4,90M${x + 18},${y - 108}l-4,90`, 5);
      const schaukel = (x, y) => strich(`M${x - 96},${y}L${x - 66},${y - 176}H${x + 66}L${x + 96},${y}M${x - 36},${y - 176}V${y - 62}M${x + 36},${y - 176}V${y - 62}`, 8, RUND) + rechteck(x - 48, y - 66, 96, 14, WEISS, 5);
      const schild = (x, y) => strich(`M${x},${y}V${y - 120}`, 10) + flaeche([[x, y - 206], [x + 62, y - 104], [x - 62, y - 104]], WEISS, 8) + strich(`M${x},${y - 172}v36M${x},${y - 126}v8`, 8);
      const hydrant = (x, y) => rechteck(x - 34, y - 112, 68, 100, WEISS, 6) + rechteck(x - 46, y - 14, 92, 14, WEISS, 6) + `<path d="M${x - 38},${y - 112}Q${x},${y - 176} ${x + 38},${y - 112}Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>` + kreis(x, y - 66, 20, WEISS, 6) + rechteck(x - 54, y - 84, 20, 32, WEISS, 5) + rechteck(x + 34, y - 84, 20, 32, WEISS, 5);
      const o = Y[1] - 9, m = Y[2] - 9, u = Y[3] - 9;
      s += B1(748, o) + B1(912, o) + schaukel(1210, o) + baum(1410, o) + baum(1530, o) + tonne(1720, o) + bus(880, u) + tonne(1110, u) + tonne(1240, u) + B1(1340, u) + schild(1610, u) + baum(1745, u);
      // Schildchen an den Regalbrettern
      for (const [y, xs] of [[Y[1], [820, 990, 1210, 1470, 1720]]]) for (const x of xs) s += rechteck(x - 30, y - 13, 60, 30, WEISS, 5) + strich(`M${x - 16},${y + 2}h32`, 5);
      this.mitte = [[baum, 775, 762, 0], [hydrant, 1372, 1440, 3], [schild, 1535, 1580, 5], [tonne, 1722, 1748, 7]];
      this.regal.innerHTML = s; }
    // Streusalz und Laternen: erst dicht beieinander, dann rücken sie zur Seite
    const platz_ = plopp(f, RUECK_, 14), beul = feder(f, PRALL, 6, 0.8), dicht = f >= PRALL - 5 && f < PRALL ? (f - PRALL + 5) / 5 : 0;
    const sx = 965 - 58 * platz_ + 10 * (dicht + (f >= PRALL ? beul : 0)), lx = 1172 + 92 * platz_ + 8 * (dicht + (f >= PRALL ? beul : 0));
    const hupf = q => -16 * Math.abs(Math.sin(Math.PI * 2 * anteil(f, RUECK_ + q, 12)));
    const sack = an(sx, y1 + hupf(0), -3 * beul * (f >= PRALL), `<path d="M-84,0Q-98,-80 -76,-138Q-40,-152 0,-140Q40,-152 76,-138Q98,-80 84,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + `<path d="M-74,-136Q-50,-196 -6,-190Q46,-196 74,-136Q30,-150 0,-138Q-34,-150 -74,-136Z" fill="${R}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich("M0,-106V-34M-31,-88L31,-52M31,-88L-31,-52M-10,-98l10,10l10,-10M-10,-42l10,-10l10,10", 6, RUND) + strich("M44,-176L78,-236", 9, RUND) + flaeche([[20, -186], [52, -168], [38, -144], [12, -156]], WEISS, 6));
    const laterne = (d, h) => strich(`M${d},0V${-h}q0,-26 26,-26h12`, 9, RUND) + flaeche([[d + 22, -h - 26], [d + 66, -h - 26], [d + 76, -h - 6], [d + 12, -h - 6]], WEISS, 6) + rechteck(d - 16, -12, 32, 12, WEISS, 5);
    const an_ = f >= REIN + 16, licht = an_ ? strich("M-76,-150l-10,20M-46,-146v24M-16,-150l10,20M30,-176l-10,20M60,-172v24M90,-176l10,20", 6, RUND) : "";
    let s = this.mitte.map(([d, a, b, q]) => an(0, hupf(q), 0, d(mische(a, b, platz_) + 5 * (dicht + (f >= PRALL ? beul : 0)), y1))).join("") + sack + an(lx, y1 + hupf(5), 0, laterne(-92, 160) + laterne(14, 186) + licht);
    const schildchen = (x, y, w = 0, c = WEISS) => an(x, y, w, rechteck(-30, -15, 60, 30, c, 5) + strich("M-16,0h32", 5));
    s += this.mitte.map(q => schildchen(mische(q[1], q[2], platz_), Y[2] + 2)).join("") + schildchen(sx, Y[2] + 2) + schildchen(lx, Y[2] + 2);
    if (f >= REIN + 6) s += schildchen(1084, Y[2] + 2 - 60 * (1 - fall(f, REIN + 6, 8)), 0, WEISS);
    setze(this.ware, s);
    // Figur
    let n, i, x; const S = 720;
    if (f < 44) { x = mische(-330, S, f / 44); n = "r-geht"; i = schritt(x, g); } else x = S;
    if (f >= 44 && f < 62) { n = "r-hebt"; i = (f - 44) * 0.5; } else if (f >= 62 && f < PRALL) { n = "r-schiebt"; i = (f - 62) * 0.45; x = S + 30 * weg(f, 62, 10); }
    else if (f >= PRALL && f < 98) { n = "r-prallt"; i = (f - PRALL) * 0.6; x = S + 30 - 190 * weg(f, PRALL, 18); } else if (f >= 98 && f < 150) { n = "r-schaut"; i = (f - 98) * 0.4; x = S - 160; }
    else if (f >= 150 && f < 162) { n = "r-geht"; x = mische(S - 160, S + 90, anteil(f, 150, 12)); i = schritt(x, g); } else if (f >= 162 && f < REIN + 12) { x = S + 90 + 50 * weg(f, 168, 10); if (f < 168) { n = "r-hebt"; i = f - 162; } else { n = "r-schiebt"; i = (f - 168) * 0.6; } }
    else if (f >= REIN + 12) { n = "r-freut"; x = S + 140 - 330 * weg(f, REIN + 18, 26); i = (f - REIN - 12) * 0.4; }
    stelle(this.fig, n, i, x, 905, g);
    // das Ding: ein Bildschirm mit Zeiger, grün
    const a = hand(n, i, 0, x, 905, g), b = hand(n, i, 1, x, 905, g), h = [(a[0] + b[0]) / 2 + 52, (a[1] + b[1]) / 2 - 22], ZX = 1084, ZY = y1 - 74, sp = weg(f, REIN + 6, 10);
    const teil = rechteck(-68, -62, 136, 100, GRUEN, 8) + strich("M0,38V62M-40,68H40", 11) + `<path d="M-14,-40V20L2,8L12,28L24,22L14,2H32Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    const p = f < REIN + 6 ? h : [mische(h[0], ZX, 1), mische(h[1], ZY, 1)], hand_ = f < REIN + 12 ? h : null;
    const q = hand_ ? [mische(hand_[0], ZX, sp), mische(hand_[1], ZY, sp)] : [ZX, ZY];
    setze(this.ding, an(q[0], q[1], f >= PRALL && f < 110 ? -14 * feder(f, PRALL, 9, 0.5) : 0, teil, 1 + 0.05 * Math.sin(Math.PI * anteil(f, REIN + 14, 10))));
    let v = ""; if (f >= PRALL && f < PRALL + 9) v += strahlen(870, 520, 30, 86, Math.PI * 0.62, Math.PI * 1.38, 5, 9);
    if (f >= 104 && f < 126) v += an(x + 30, 330, 0, zeichen("?", 0, 0, 130), plopp(f, 104, 7));
    if (f >= RUECK_ && f < RUECK_ + 12) v += strich(`M${r1(sx - 112)},560h-26M${r1(sx - 112)},590h-20M${r1(lx + 116)},560h26M${r1(lx + 116)},590h20`, 7);
    setze(this.vorn, v);
  }
});

/* ---- 329 Stadt aus Münzen ---- */
let lupen = 0;
const p47stadt = einmal(218, {
  baue(el) { this.nr = ++lupen; [this.stadt, this.klein, this.fig, this.linse, this.vorn] = buehne(el, 905, 5); },
  zeige(f) {
    // Türme aus Münzen, von der Seite: [x, Breite, Zahl der Münzen, Sinnbild]
    const T = [[150, 190, 21, "haus"], [390, 170, 13, "uhr"], [610, 200, 26, "person"], [850, 170, 16, "telefon"], [1270, 200, 28, "brief"], [1505, 170, 18, "haus"], [1750, 210, 23, "uhr"]], HM = 27, ZX = 1062, g = 1.55;
    const stapel = (x, b, n, fill = WEISS, k0 = 0) => { let s = ""; for (let k = 0; k < n; k++) { const d = 7 * Math.sin(k * 2.7 + x + k0), y = 905 - (k + 1) * HM; s += `<rect x="${r1(x - b / 2 + d)}" y="${y}" width="${b}" height="${HM}" rx="7" fill="${fill}" stroke="${INK}" stroke-width="5"/>`; let r = ""; for (let q = 1; q < b / 24; q++) r += `M${r1(x - b / 2 + d + q * 24)},${y + 8}v${HM - 16}`; s += strich(r, 3); } return s + `<ellipse cx="${r1(x + 7 * Math.sin((n - 1) * 2.7 + x + k0))}" cy="${905 - n * HM}" rx="${b / 2 - 1}" ry="15" fill="${fill}" stroke="${INK}" stroke-width="5"/>`; };
    if (!this.stadt._da) { this.stadt._da = 1;
      const tor = (x) => rechteck(x - 26, 841, 52, 64, WEISS, 5);
      const fenster = (x, n) => { let s = ""; for (let r = 0; r < Math.floor((n * HM - 130) / 108); r++) for (const d of [-44, 12]) s += rechteck(x + d, 905 - n * HM + 62 + r * 108, 32, 42, WEISS, 5); return s; };
      this.bau = T.map(([x, b, n, art]) => stapel(x, b, n) + fenster(x, n) + tor(x) + strich(`M${x},${905 - n * HM - 6}v-34`, 7) + (() => { const y = 905 - n * HM - 78; return rechteck(x - 46, y - 40, 92, 80, WEISS, 6) + sinnbild(art, x, y, 0.95); })()).join("");
      this.stadt.innerHTML = this.bau; }
    // der eigene Stapel: zwei flache Münzen mit einem kleinen Fähnchen
    const FUND = 150, gruen_ = f >= FUND - 4, mini = c => `<g transform="translate(${ZX} 905)">` + [0, 1].map(k => `<rect x="${-24 + 2 * k}" y="${-11 * (k + 1)}" width="48" height="11" rx="3" fill="${c}" stroke="${INK}" stroke-width="2.6"/>`).join("") + `<ellipse cx="2" cy="-22" rx="24" ry="5" fill="${c}" stroke="${INK}" stroke-width="2.6"/>` + strich("M2,-22V-54", 2.6) + `<path d="M2,-54h30v20h-30Z" fill="${WEISS}" stroke="${INK}" stroke-width="2.6"/><path d="M17,-39l-6,-6q-1,-5 3,-5q2,0 3,3q1,-3 3,-3q4,0 3,5Z"/></g>`;
    setze(this.klein, mini(WEISS));
    // Weg der Figur, an zwei Türmen bleibt sie stehen und schaut hinauf
    let n, i, x; const X1 = 470, X2 = 905;
    if (f < 40) { x = mische(-110, X1, f / 40); n = "m-geht"; i = schritt(x, g); }
    else if (f < 74) { x = X1; n = "m-steht"; i = f < 46 ? 0 : f < 50 ? 3 : f < 66 ? 2 : f < 70 ? 3 : 0; }
    else if (f < 108) { x = mische(X1, X2, (f - 74) / 34); n = "m-geht"; i = schritt(x, g); }
    else if (f < 118) { x = X2; n = "m-steht"; i = f > 111 && f < 115 ? 1 : 0; }
    else if (f < FUND) { x = X2; n = "m-beugt"; i = (f - 118) * 0.45; }
    else { x = X2; n = "m-findet"; i = (f - FUND) * 0.45; }
    stelle(this.fig, n, i, x, 905, g);
    // Lupe: echtes Bild der Stadt darunter, vergrößert
    const h = hand(n, i, 1, x, 905, g), tief = weg(f, 118, 22), gr = mische(1, 1.62, weg(f, FUND - 6, 22)), r = 92 * gr, w = mische(-38, -16, tief) * Math.PI / 180;
    const lm = [h[0] + (r + 62) * Math.cos(w), h[1] + (r + 62) * Math.sin(w)], z = mische(1.9, 4.1, weg(f, FUND - 14, 22)), ziel = [mische(lm[0], ZX + 3, tief), mische(lm[1], 880, tief)];
    const id = K + "lupe" + this.nr, hell = `<rect x="-3000" y="-3000" width="9000" height="9000" fill="${PAPIER}"/>`;
    setze(this.linse, strich(`M${r1(h[0] - 22 * Math.cos(w))},${r1(h[1] - 22 * Math.sin(w))}L${r1(lm[0] - r * Math.cos(w))},${r1(lm[1] - r * Math.sin(w))}`, 26, RUND)
      + `<defs><clipPath id="${id}"><circle cx="${r1(lm[0])}" cy="${r1(lm[1])}" r="${r1(r)}"/></clipPath></defs><g clip-path="url(#${id})">${`<g transform="translate(${r1(lm[0] - z * ziel[0])} ${r1(lm[1] - z * ziel[1])}) scale(${z.toFixed(3)})">` + hell + strich("M-500,905H2600", 3) + this.bau + mini(gruen_ ? GRUEN : WEISS) + "</g>"}</g>`
      + `<circle cx="${r1(lm[0])}" cy="${r1(lm[1])}" r="${r1(r)}" fill="none" stroke="${INK}" stroke-width="16"/>`
      + strich(`M${r1(lm[0] - r * 0.68)},${r1(lm[1] - r * 0.28)}A${r1(r * 0.73)},${r1(r * 0.73)} 0 0 1 ${r1(lm[0] - r * 0.28)},${r1(lm[1] - r * 0.68)}`, 6, RUND));
    // die Hand liegt vor dem Griff: Figur nach der Lupe, solange sie steht
    let v = ""; if (f >= FUND + 2 && f < FUND + 14) v += strahlen(lm[0], lm[1], r + 22, r + 62, -2.9, 0.5, 8, 9);
    setze(this.vorn, v);
  }
});

/* ---- 332 Preisschild ohne Ende ---- */
const p47preis = einmal(246, {
  baue(el) { [this.geraet, this.schnur, this.fig, this.vorn] = buehne(el, 905, 4); },
  zeige(f) {
    const g = 1.75, AUS = [420, 470];
    // Das Gerät auf dem Podest, das Etikett hängt an der Seite
    const ruckt = f >= 40 ? 0 : 0, STOP = [96, 142, 186]; let r = 0; for (const s of [58, ...STOP]) r += 5 * feder(f, s, 5, 1.1);
    setze(this.geraet, rechteck(110, 720, 330, 185, WEISS, 8) + rechteck(88, 694, 374, 30, WEISS, 8) + `<g transform="rotate(${r1(r * 0.35)} 275 694)">` + rechteck(150, 330, 250, 364, WEISS, 9) + rechteck(178, 360, 194, 150, WEISS, 7) + strich("M206,470l40,-46l34,28l62,-62", 8, RUND) + [0, 1, 2].map(k => kreis(210 + k * 62, 560, 17, WEISS, 6)).join("") + rechteck(200, 610, 150, 40, R, 6) + rechteck(394, 444, 34, 56, WEISS, 8) + strich("M411,456v32", 8) + "</g>");
    // Figur: greift und geht rückwärts nach rechts, zieht die Schnur heraus
    const wege = [[0, 0, 700], [58, 38, 960], [104, 38, 1255], [150, 38, 1560]], X = mische(0, 1, 0) + (() => { let x = 700; for (const [ab, d, z] of wege.slice(1)) x = mische(x, z, weg(f, ab, d)); return x; })();
    let n, i; if (f < 26) { n = "e-greift"; i = 0; } else if (f < 58) { n = "e-greift"; i = (f - 26) * 0.4; } else if (f < 190) { n = "e-zieht"; i = schritt(5000 - X, g); } else if (f < 212) { n = "e-steht"; i = (f - 190) * 0.4; } else { n = "e-matt"; i = (f - 212) * 0.35; }
    const x = f < 0 ? X : X; stelle(this.fig, n, i, x, 905, g, -1);
    const h = hand(n, i, 1, x, 905, g, -1);
    // Schnur: vom Gerät zur Hand. An ihr hängen Schilder mit festem Abstand von der Hand
    const frei = f < 40, H0 = frei ? [470, 580] : [mische(470, h[0], weg(f, 40, 16)), mische(580, h[1], weg(f, 40, 16))], lang = Math.hypot(H0[0] - AUS[0], H0[1] - AUS[1]);
    const wackel = Math.abs(f < 190 ? 1 : 0), durch = 14 + lang * 0.022, Q = u => [mische(AUS[0], H0[0], u), mische(AUS[1], H0[1], u) + 4 * durch * u * (1 - u)];
    let s = `<path d="${seil(AUS, H0, durch)}" fill="none" stroke="${INK}" stroke-width="7"/>`;
    // Schild: Loch oben, Zeichen, darunter Münzen
    const zeichen_ = { stecker: rechteck(-34, -18, 68, 46, WEISS, 7) + strich("M-16,-18V-44M16,-18V-44M0,28V52", 10), buch: flaeche([[0, -26], [50, -38], [50, 28], [0, 40]], WEISS, 7) + flaeche([[0, -26], [-50, -38], [-50, 28], [0, 40]], WEISS, 7) + strich("M12,-8l26,-6M12,12l26,-6M-12,-8l-26,-6M-12,12l-26,-6", 5), schluessel: strich("M-30,34L18,-14", 24, RUND) + `<path d="M-30,34L18,-14" stroke="${WEISS}" stroke-width="10" stroke-linecap="round"/>` + kreis(24, -20, 27, WEISS, 7) + `<path d="M34,-54L58,-30L46,-14L10,-48Z" fill="${WEISS}"/>` + strich("M32,-47L20,-28L32,-16L51,-28", 7, ' stroke-linejoin="round"') };
    const schild = (p, k, b, hh, fill, zahl, art, wi) => `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(wi)})">` + strich("M0,0V34", 6) + `<path d="M${-b / 2},${34 + b * 0.24}L${r1(-b * 0.24)},22H${r1(b * 0.24)}L${b / 2},${34 + b * 0.24}V${hh}H${-b / 2}Z" fill="${fill}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + kreis(0, 44, 9, PAPIER, 6)
      + (art ? an(0, 44 + (hh - 40) * 0.38, 0, zeichen_[art], b / 150) : "") + (() => { const rr = art ? b * 0.105 : 22, pr = Math.min(zahl, 4), z = Math.ceil(zahl / 4); let q = ""; for (let m = 0; m < zahl; m++) { const ze = Math.floor(m / 4), sp = m % 4, nz = Math.min(4, zahl - ze * 4); q += muenze((sp - (nz - 1) / 2) * rr * 2.15, art ? hh - 20 - rr - (z - 1 - ze) * rr * 2.15 : 90, rr, WEISS, 0, 5); } return q; })() + "</g>";
    const S = [[0, 96, 128, GRUEN, 1, null], [230, 150, 232, WEISS, 2, "stecker"], [500, 200, 296, WEISS, 4, "buch"], [835, 250, 352, WEISS, 8, "schluessel"]];
    let v = ""; S.forEach(([ab, b, hh, fill, z, art], k) => {
      if (k === 0) { const wi = 9 * Math.sin(f * 0.3) * (f > 40 && f < 200 ? 1 : 0.25); v += ""; this.klein = schild(f < 40 ? [470, 500 + 0] : [H0[0] + 4, H0[1] + 6], 0, b, hh, fill, z, art, wi); return; }
      const u = 1 - ab / Math.max(lang, 1); if (u <= 0.0) return; const p = Q(u), raus = plopp(lang, ab + 6, 90), wi = -7 * Math.sin(f * 0.23 + k) * (f < 196 ? 1 : Math.exp(-(f - 196) / 14)) - 3;
      if (raus > 0.02) s += `<g transform="translate(${r1(p[0])} ${r1(p[1])}) scale(${raus.toFixed(3)}) translate(${r1(-p[0])} ${r1(-p[1])})">` + schild(p, k, b, hh, fill, z, art, wi) + "</g>"; });
    setze(this.schnur, s + (f < 40 ? strich("M428,470Q468,470 470,504", 6) : ""));
    v += this.klein;
    if (f >= 196 && f < 226) v += an(x + 10, 330, 0, zeichen("!", 0, 0, 140), plopp(f, 196, 7) * (1 - anteil(f, 218, 8)));
    STOP.concat([60]).forEach(q => { if (f >= q && f < q + 8) v += strahlen(436, 470, 26, 66, -1.1, 1.1, 4, 8); });
    setze(this.vorn, v);
  }
});

/* ---- 382 Der Groschen fällt ---- */
const p47groschen = einmal(104, {
  baue(el) { [this.bahn, this.muenz, this.kasten, this.fig, this.lampe] = buehne(el, 905, 5); },
  zeige(f) {
    const r = 92, A = [-140, 330], B = [800, 560], n_ = Math.hypot(B[0] - A[0], B[1] - A[1]), w = Math.atan2(B[1] - A[1], B[0] - A[0]), FALL = 40, LICHT = 64;
    // Schiene auf Stützen, Kasten mit Schlitz
    if (!this.bahn._da) { this.bahn._da = 1; let s = ""; for (const x of [90, 380, 670]) { const y = mische(A[1], B[1], (x - A[0]) / (B[0] - A[0])); s += strich(`M${x},${r1(y)}V905M${x - 46},905H${x + 46}`, 12) + strich(`M${x},${r1(y + 90)}l-60,${r1(-90 - 60 * Math.tan(w))}M${x},${r1(y + 90)}l60,${r1(-90 + 60 * Math.tan(w))}`, 7); } s += strich(`M${ecken([A])}L${ecken([B])}`, 26) + `<path d="M${ecken([A])}L${ecken([B])}" stroke="${WEISS}" stroke-width="10"/>`; this.bahn.innerHTML = s; }
    const nx = Math.sin(w), ny = -Math.cos(w), auf = u => [A[0] + (B[0] - A[0]) * u + nx * (r + 12), A[1] + (B[1] - A[1]) * u + ny * (r + 12)];
    // rollt immer schneller, am Ende der Schiene kippt sie über die Kante und steht hochkant über dem Schlitz
    const start = 0.28, u = f < FALL ? start + (1 - start) * (0.35 * f / FALL + 0.65 * (f / FALL) ** 2) : 1, p0 = auf(u), dreh = (u - start) * n_ / r * 180 / Math.PI;
    const KX = 930, KY = 640, t = anteil(f, FALL, 12); let m = "", schmal = 1;
    if (f < FALL) m = muenze(p0[0], p0[1], r, WEISS, dreh, 9);
    else if (f < 62) { const q = [mische(p0[0], KX, haus(t)), mische(p0[1], KY - r - 6, t * t) - 60 * t * (1 - t)], kip = f < 52 ? 0 : 1, dr = dreh + 120 * t; schmal = mische(1, 0.2, weg(f, FALL + 3, 11)); const sink = f < 54 ? 0 : fall(f, 54, 7) * (2 * r + 40), wack = f >= 52 && f < 55 ? 4 * Math.sin((f - 52) * 2) : 0;
      m = `<g transform="translate(${r1(q[0])} ${r1(q[1] + sink)}) rotate(${r1(wack)}) scale(${schmal.toFixed(3)} 1)">` + muenze(0, 0, r, WEISS, dr, 9) + "</g>" + (schmal < 0.9 ? "" : ""); }
    setze(this.muenz, m);
    const klack = feder(f, 60, 5, 1.1), dy = f >= 60 ? 9 * klack : 0;
    setze(this.kasten, `<g transform="translate(0 ${r1(dy)})">` + rechteck(KX - 105, KY, 210, 905 - KY - dy, WEISS, 9) + rechteck(KX - 40, KY - 12, 80, 22, INK, 4) + kreis(KX, KY + 120, 46, WEISS, 8) + muenze(KX, KY + 120, 26, WEISS, 0, 6) + rechteck(KX - 60, KY + 200, 120, 26, R, 6) + "</g>");
    // Kabel zur Lampe, ein Impuls läuft hindurch
    const fx = 1470, L = [1470, 235], kab = [[1035, 800], [1190, 800], [1190, 60], [1470, 60], [1470, 118]], la = kab.slice(1).map((q, k) => Math.hypot(q[0] - kab[k][0], q[1] - kab[k][1])), ges = la.reduce((a, b) => a + b, 0), punkt_ = s => { let k = 0; while (k < la.length - 1 && s > la[k]) s -= la[k++]; const v = Math.min(s / la[k], 1); return [mische(kab[k][0], kab[k + 1][0], v), mische(kab[k][1], kab[k + 1][1], v)]; };
    const an_ = f >= LICHT + 6, pp = anteil(f, 60, LICHT + 6 - 60), stoss_ = plopp(f, LICHT + 6, 8), G = 1.35 + 0.18 * stoss_;
    let l = strich("M" + kab.map(q => q.join(",")).join("L"), 9, ' stroke-linejoin="round"');
    if (pp > 0 && pp < 1) { const q = punkt_(ges * pp); l += stern(q[0], q[1], 40, WEISS, 6); }
    l += `<g transform="translate(${L[0]} 118) scale(${G.toFixed(3)})"><path d="M-22,44Q-24,62 -44,82A58,58 0 1 0 44,82Q24,62 22,44Z" fill="${an_ ? GRUEN : WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + rechteck(-26, 0, 52, 46, WEISS, 6) + strich("M-26,16h52M-26,31h52M-14,50l-6,66l12,-14l8,14l8,-14l12,14l-6,-66", 5, ' stroke-linejoin="round"') + "</g>";
    if (an_) l += [0, Math.PI].map(q => strahlen(L[0], 118 + 124 * G, 82 * G, (90 + 38 * Math.min(1, stoss_) + 5 * Math.sin(f * 0.5)) * G, q - 0.62, q + 0.62, 4, 10)).join("");
    setze(this.lampe, l);
    const g = 1.62; let n, i; if (f < LICHT + 6) { n = "g-denkt"; i = f >= 22 && f < 25 ? 1 : f >= 58 ? 2 : 0; } else { n = "g-merkt"; i = (f - LICHT - 6) * 0.45; }
    stelle(this.fig, n, i, fx + 20, 905 - 14 * Math.sin(Math.PI * anteil(f, LICHT + 7, 9)), g);
  }
});

/* ---- 384 Satzpunkt ---- */
const p47punkt = einmal(112, {
  baue(el) { [this.zeile, this.durch, this.fig, this.punkt, this.vorn] = this.e = buehne(el, 0, 5); },
  zeige(f) {
    const AUF = 48, r = 150, PX = 1420, BODEN = 850, sch = f >= AUF && f < AUF + 14 ? 16 * Math.sin((f - AUF) * 1.9) * (1 - (f - AUF) / 14) : 0, ruhe = weg(f, AUF + 6, 22), los = f < AUF ? f : AUF;
    [this.zeile, this.durch, this.fig].forEach(q => schiebe(q, 0, sch));
    // die Zeile: Handschrift, die sich bis zum Punkt zieht; vorher zappelt sie
    { let d = ""; const n = 170; for (let k = 0; k <= n; k++) { const u = k / n, t = u * PI2 * 13, am = mische(1 + 0.75 * Math.sin(u * 21 + los * 0.32) + 0.25 * Math.sin(los * 0.7 + k * 0.2), 1, ruhe), x = 110 + u * 1040 + 32 * Math.sin(t) * (1 + 0), y = BODEN - 62 - mische(46, 46, 1) * am * (Math.cos(t) * -1) - (1 - ruhe) * 24 * Math.sin(u * 9 + los * 0.24); d += (k ? "L" : "M") + r1(x) + "," + r1(y); }
      setze(this.zeile, strich(d, 13, RUND) + strich(`M80,${BODEN}H1840`, 5)); }
    // Zettel und Pfeile: kreisen, danach liegen sie geordnet in zwei Reihen
    const N = 12; let s = "";
    for (let k = 0; k < N; k++) {
      const a = k * 2.4 + los * (0.05 + 0.03 * zufall(k)) * (k % 2 ? 1 : -1), rx = 260 + 420 * zufall(k + 9), ry = 70 + 110 * zufall(k + 20), von = [760 + rx * Math.cos(a), 290 + ry * Math.sin(a * 1.3 + k)], dv = los * (4 + 6 * zufall(k + 4)) * (k % 2 ? 1 : -1) + k * 50;
      const sp = k % 6, ze = Math.floor(k / 6), zu = [230 + sp * 172, 160 + ze * 200], t = weg(f, AUF + 5 + k, 16), dz = Math.round(dv / 360) * 360, dr = mische(dv, dz, t), halt = f >= AUF && t <= 0 ? 0 : 0;
      const zettel = rechteck(-52, -66, 104, 132, WEISS, 7) + strich("M-32,-36h64M-32,-8h64M-32,20h38", 6), pfeil = strich("M-62,0H50M16,-38L54,0L16,38", 16, ' stroke-linejoin="miter"');
      s += an(mische(von[0], zu[0], t), mische(von[1], zu[1], t), dr, ze ? pfeil : zettel);
    }
    setze(this.durch, s);
    // zwei Figuren rennen durcheinander, halten an und sehen zum Punkt
    if (!this.f2) this.f2 = [0, 1].map(() => neu(this.fig, ""));
    const g = 1.25, W1 = [[300, 1, "s-rennt", "s-steht"], [980, -1, "s-rennt2", "s-steht2"]];
    W1.forEach(([x0, ri, a, b], k) => { const x = x0 + ri * los * 11.5, xs = x + ri * 34 * weg(f, AUF, 10); if (f < AUF) stelle(this.f2[k], a, schritt(ri * x + 3000, g), x, 890, g, ri); else { const hopp = 34 * Math.sin(Math.PI * anteil(f, AUF, 9)), sp = k ? (f < AUF + 14 ? -1 : 1) : 1; stelle(this.f2[k], b, (f - AUF) * 0.5, xs, 890 - hopp, g, sp); } });
    // der Punkt fällt, federt gestaucht und bleibt liegen
    const t = fall(f, AUF - 13, 13), q = f < AUF ? 1 : 1 - 0.2 * feder(f, AUF, 5, 0.85), qx = 1 / q, lang = f < AUF && f > AUF - 13 ? 1.08 : 1;
    setze(this.punkt, f < AUF - 13 ? "" : `<g transform="translate(${PX} ${r1(mische(-260, BODEN, t) + sch * 0.4)}) scale(${(qx / lang).toFixed(3)} ${(q * lang).toFixed(3)})">` + kreis(0, -r, r, GRUEN, 12) + "</g>");
    let v = ""; if (f >= AUF && f < AUF + 12) { const w = (f - AUF) * 9; for (const si of [-1, 1]) v += strich(`M${PX + si * (r + 76 + w)},${BODEN - 16}l${si * 60},-14M${PX + si * (r + 62 + w)},${BODEN - 56}l${si * 46},-40M${PX + si * (r + 40 + w * 0.8)},${BODEN - 104}l${si * 26},-52`, 11, RUND); }
    if (f >= AUF - 11 && f < AUF) v += strich(`M${PX - 90},${r1(mische(-260, BODEN, t) - 2 * r - 40)}v-150M${PX},${r1(mische(-260, BODEN, t) - 2 * r - 60)}v-190M${PX + 90},${r1(mische(-260, BODEN, t) - 2 * r - 40)}v-150`, 9);
    setze(this.vorn, v);
  }
});

/* ---- 420 Fundbüro für Ideen ---- */
const p47fund = einmal(252, {
  baue(el) { [this.regal, this.amt, this.tresen, this.fig, this.idee, this.vorn] = buehne(el, 905, 6); },
  zeige(f) {
    const g = 1.62, AX = 1130, X0 = 780, FB = 164, FH = 178, Y0 = 34, GIB = 76, NEHM = 92, STELL = 122, ZU = [X0 + FB * 3.5, Y0 + FH * 2 - 12];
    const birne = (x, y, c = WEISS, q = 1, w = 0, mehr = "") => an(x, y, w, `<path d="M-13,-28Q-14,-40 -28,-54A40,40 0 1 1 28,-54Q14,-40 13,-28Z" fill="${c}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + rechteck(-16, -28, 32, 26, WEISS, 5) + strich("M-16,-15H16M-8,-32l-5,-34l8,8l5,-8l5,8l8,-8l-5,34", 4, ' stroke-linejoin="round"') + mehr, q);
    const zettel = strich("M16,-20Q34,-22 40,-6", 4) + rechteck(28, -8, 26, 34, WEISS, 4) + strich("M34,4h14M34,12h14", 3);
    if (!this.regal._da) { this.regal._da = 1; let s = rechteck(X0, Y0, FB * 6, FH * 3 + 20, WEISS, 8);
      for (let z = 0; z < 3; z++) for (let k = 0; k < 6; k++) { const x = X0 + FB * (k + 0.5), y = Y0 + FH * (z + 1) - 12; if (z === 1 && k === 3) continue;
        s += birne(x - 6, y, WEISS, 1, 0, zettel); if (zufall(z * 6 + k) < 0.75) s += `<path d="M-34,-92Q-20,-120 4,-121Q26,-118 36,-96Q24,-104 14,-98Q4,-106 -8,-98Q-22,-104 -34,-92Z" transform="translate(${x - 6} ${y})" fill="${R}" stroke="${INK}" stroke-width="4"/>`; }
      for (let k = 1; k < 6; k++) s += strich(`M${X0 + FB * k},${Y0}v${FH * 3 + 20}`, 6); for (let z = 1; z < 4; z++) s += rechteck(X0 - 8, Y0 + FH * z - 12, FB * 6 + 16, 14, WEISS, 5);
      // Spinnweben in den Ecken
      for (const [k, z] of [[0, 0], [2, 0], [5, 0], [4, 1], [1, 1], [5, 2]]) { const x = X0 + FB * k + 3, y = Y0 + FH * z + 3; s += strich(`M${x},${y}l52,40M${x},${y}l24,58M${x},${y}l62,12M${x + 30},${y + 6}q-4,14 -14,16q-2,8 -6,12M${x + 48},${y + 10}q-6,20 -22,24q-2,12 -8,16`, 3); }
      // Tafel links: angenommen (Pfeil hinein) voller Striche, abgeholt (Pfeil hinaus) leer
      s += strich("M250,0V60M590,0V60", 6) + rechteck(190, 60, 460, 300, WEISS, 8) + strich("M190,210H650M330,60V360", 6);
      const fach = (x, y, hin) => rechteck(x - 22, y - 34, 46, 68, WEISS, 6) + strich(hin ? `M${x - 58},${y}h62M${x - 14},${y - 18}l18,18l-18,18` : `M${x + 4},${y}h62M${x + 48},${y - 18}l18,18l-18,18`, 8);
      s += fach(272, 135, 1) + strich("M348,340L396,340M640,222l-44,34M640,222l-16,54M640,222l-56,8M612,244q-2,12 -12,14M600,232q-2,22 -20,32", 0.01) + strich("M647,213l-58,14M647,213l-46,42M647,213l-14,58M618,220q-2,14 -12,16q4,10 -2,16M604,224q-2,20 -18,22", 3);
      this.regal.innerHTML = s; }
    // Mensch vom Amt hinter dem Tresen
    let an_, ai; if (f < GIB) { an_ = "a-steht"; ai = f < 34 ? 1 : f > 50 && f < 53 ? 3 : 0; } else if (f < 100) { an_ = "a-nimmt"; ai = (f - GIB) * 0.45; } else if (f < STELL) { an_ = "a-traegt"; ai = (f - 100) * 0.4; } else if (f < 144) { an_ = "a-schiebt"; ai = Math.floor(f / 4) % 2; } else if (f < 160) { an_ = "a-traegt"; ai = 6 - (f - 144) * 0.45; } else if (f < 206) { an_ = "a-steht"; ai = f < 176 ? 0 : f < 179 ? 3 : 0; } else { an_ = "a-zuckt"; ai = (f - 206) * 0.4; }
    stelle(this.amt, an_, ai, AX, 860, g);
    if (!this.tresen._da) { this.tresen._da = 1; this.tresen.innerHTML = rechteck(900, 664, 900, 241, WEISS, 8) + rechteck(872, 630, 956, 36, WEISS, 8) + strich("M940,700h380v170h-380zM1380,700h380v170h-380z", 6) + rechteck(1560, 592, 150, 38, WEISS, 6) + strich("M1590,592v-24h90v24", 6) + `<path d="M1482,630a34,34 0 0 1 68,0Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>` + rechteck(1508, 584, 16, 14, INK, 2); }
    // Figur
    const X = 730; let n, i, x = X; if (f < 58) { x = mische(-300, X, f / 58); n = "f-bringt"; i = schritt(x, g); } else if (f < 100) { n = "f-reicht"; i = (f - 58) * 0.45; } else if (f < 206) { n = "f-steht"; i = f < 114 ? (f - 100) * 0.45 : f < 150 ? 0 : 0; i = f < 114 ? Math.min((f - 100) * 0.45, 6) : f < 178 ? (f > 146 && f < 149 ? 8 : 6) : 7; } else { n = "f-fragt"; i = (f - 206) * 0.4; }
    let sp = 1; if (f >= 164 && f < 210) { const q = f < 176 ? (f - 164) * 0.6 : f < 198 ? 7 : 7 - (f - 198) * 0.6; if (q < 7) { n = "f-dreht"; i = q < 4 ? q : 7 - q; } else { n = "f-steht"; i = f < 178 ? 6 : 7; } sp = q < 4 ? 1 : -1; } if (f >= 210) { n = "f-fragt"; i = (f - 210) * 0.4; } stelle(this.fig, n, i, x, 905, g, sp);
    // die Idee: in der Hand, dann beim Amt, dann im letzten freien Fach
    const hf = hand(n, i, 1, x, 905, g), ha = hand(an_, ai, 0, AX, 860, g), hb = hand(an_, ai, 1, AX, 860, g); let p, w = 0, gr = 1.25;
    if (f < NEHM) p = [hf[0] + 14, hf[1] + 4]; else if (f < 104) { const u = weg(f, NEHM, 8); p = [mische(hf[0] + 14, ha[0], u), mische(hf[1] + 4, ha[1] + 6, u)]; } else if (f < STELL + 8) { const u = weg(f, 103, 14), v = weg(f, STELL - 2, 10); p = [mische(mische(ha[0], hb[0], u), ZU[0] - 6, v), mische(mische(ha[1], hb[1], u), ZU[1], v)]; gr = mische(1.25, 1, v); } else { p = [ZU[0] - 6 + (f < 140 ? 5 * Math.sin((f - STELL) * 1.4) * (1 - anteil(f, STELL + 8, 10)) : 0), ZU[1]]; gr = 1; }
    if (f < NEHM) w = 5 * Math.sin(f * 0.5) * (f < 58);
    setze(this.idee, birne(p[0], p[1], GRUEN, gr, w, zettel)); { const vor = f < 104 ? this.vorn : this.amt; if (this.idee.nextSibling !== vor) this.idee.parentNode.insertBefore(this.idee, vor); }
    // Tafel: ein Strich kommt dazu, das andere Feld bleibt leer; beim Abstellen staubt es
    let v = "", str = ""; const Z = 24 + (f >= 156 ? 1 : 0); for (let k = 0; k < Z; k++) { const b = Math.floor(k / 5), q = k % 5, x = 356 + (b % 3) * 96, y = 82 + Math.floor(b / 3) * 64, u = k === 24 ? anteil(f, 156, 6) : 1; str += q < 4 ? `M${x + q * 17},${y}v48` : `M${x - 10},${y + 42}l${r1(72 * u)},${r1(-36 * u)}`; } v += strich(str, 7);
    { const hu = f >= 180 && f < 206 ? 16 * Math.abs(Math.sin((f - 180) * 0.24)) : 0; v += rechteck(222, 251, 46, 68, WEISS, 6) + strich(`M${r1(248 + hu)},285h62M${r1(292 + hu)},267l18,18l-18,18`, 8); }
    if (f < 1) v += ""; if (f >= STELL + 6 && f < STELL + 30) { const t = anteil(f, STELL + 6, 24); for (let k = 0; k < 9; k++) { const a = k * 0.7 + 0.2; v += kreis(ZU[0] + (50 + 60 * t) * Math.cos(a), ZU[1] - 50 + (44 + 40 * t) * Math.sin(a), 13 * (1 - t) + 2, WEISS, 4); } }
    if (f >= 182 && f < 206) v += ""; if (f >= 184 && f < 204) v += an(x - 20, 440, 0, zeichen("?", 0, 0, 120), plopp(f, 184, 7));
    setze(this.vorn, v);
  }
});

/* ---- 447 Geschenk an der Leine ---- */
const p47leine = einmal(246, {
  baue(el) { [this.arm, this.band, this.fig, this.paket, this.vorn] = buehne(el, 905, 5); },
  zeige(f) {
    const g = 1.7, X = 850, WEIT = 1500, GREIF = 50, HEB = 64, DREH = 74, GEH = 84, RUCK = 142, ZUG = 184;
    // Figur: freut sich, fasst zu, dreht sich um, geht fort, wird zurückgerissen
    let n, i, x = X, sp = 1;
    if (f < 26) { n = "l-freut"; i = 0; sp = -1; } else if (f < GREIF) { n = "l-freut"; i = (f - 26) * 0.4; sp = -1; } else if (f < DREH) { n = "l-fasst"; i = (f - GREIF) * 0.5; sp = -1; }
    else if (f < GEH) { const q = f - DREH; n = "l-dreht"; i = q < 5 ? q : 9 - q; sp = q < 5 ? -1 : 1; }
    else if (f < RUCK) { x = mische(X, WEIT, (f - GEH) / (RUCK - GEH)); n = "l-traegt"; i = schritt(x, g); }
    else if (f < 162) { x = WEIT + 18 * Math.sin(Math.PI * anteil(f, RUCK, 5)) - 70 * weg(f, RUCK + 3, 12); n = "l-ruck"; i = (f - RUCK) * 0.6; }
    else if (f < ZUG) { x = WEIT - 70; n = "l-blick"; i = (f - 162) * 0.35; }
    else { x = WEIT - 70 - 200 * weg(f, ZUG, 16) - 200 * weg(f, ZUG + 26, 16); n = "l-schleift"; i = (f < ZUG + 16 || (f >= ZUG + 26 && f < ZUG + 42)) ? 2 : 0; }
    stelle(this.fig, n, i, x, 905, g, sp);
    // Paket: liegt auf der Hand, dann in den Armen
    const h0 = hand(n, i, 0, x, 905, g, sp), h1 = hand(n, i, 1, x, 905, g, sp), A = f < DREH || f >= GEH ? 1 : Math.abs(Math.cos(Math.PI * anteil(f, DREH, GEH - DREH - 1))), tr = [(h0[0] + h1[0]) / 2 + sp * 92 * A, (h0[1] + h1[1]) / 2 + 22], liegt = [560, 668], u = weg(f, GREIF + 4, HEB - GREIF), p = [mische(liegt[0], tr[0], u), mische(liegt[1], tr[1], u) - 30 * Math.sin(Math.PI * u)], ruck = f >= RUCK ? 9 * feder(f, RUCK, 7, 0.8) : 0;
    const zieht = f >= ZUG && f < ZUG + 14 || f >= ZUG + 26 && f < ZUG + 40;
    // große Hand: erst flach, dann eine Faust um das Band
    const F0 = HEB - 2, faust = f >= F0 + 9, holt = -110 * (weg(f, ZUG, 12) - weg(f, ZUG + 14, 12) + weg(f, ZUG + 26, 14) * 0.7), H = [330 + holt + (f >= RUCK && f < RUCK + 12 ? 8 * Math.sin((f - RUCK) * 1.6) : 0), 690 + (f < GREIF ? 4 * Math.sin(f * 0.16) : 0)];
    const flach = strich("", 1) + `<g transform="translate(${r1(H[0])} ${r1(H[1])})">` + glied([[-700, 60], [-60, 16]], 124) + finger3([[60, 8], [170, 34], [330, 6]], 52) + `<path d="M-110,-44Q0,-56 90,-30Q130,-8 120,24Q60,76 -90,78Z" fill="${WEISS}"/>` + strich("M-106,-50Q0,-60 92,-32Q116,-24 132,-4M-92,82Q50,84 116,40", 7, RUND) + "</g>";
    const zu = `<g transform="translate(${r1(H[0])} ${r1(H[1])})">` + glied([[-700, 60], [-60, 10]], 124) + `<rect x="-70" y="-88" width="176" height="184" rx="60" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>` + `<rect x="-84" y="-50" width="60" height="118" fill="${WEISS}"/>` + [-60, -18, 24, 66].map(y => `<rect x="22" y="${y - 20}" width="98" height="42" rx="21" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`).join("") + finger3([[-20, -58], [40, -110], [104, -76]], 44) + "</g>";
    // Zwischenstände: Die Finger krümmen sich in drei Schritten um das Band
    const halb = [[[[60, 4], [160, 4], [270, -56]], 54, [[-10, -44], [50, -86], [112, -84]]], [[[56, 0], [140, -14], [184, -92]], 56, [[-16, -52], [44, -100], [106, -86]]], [[[48, 0], [118, -6], [104, -72]], 58, [[-20, -56], [40, -108], [104, -80]]]][Math.min(2, Math.max(0, Math.floor((f - F0) / 3)))];
    const greift = () => `<g transform="translate(${r1(H[0])} ${r1(H[1])})">` + glied([[-700, 60], [-60, 14]], 124) + [40, 14, -12].map((d, k) => finger3(halb[0].map(q => [q[0] - k * 10, q[1] + d]), halb[1] - 6)).join("") + `<path d="M-110,-48Q-20,-70 60,-44Q104,-10 92,40Q50,92 -90,84Z" fill="${WEISS}"/>` + strich("M-106,-52Q-20,-74 60,-46M-92,86Q40,96 90,44", 7, RUND) + finger3(halb[2], 44) + "</g>";
    setze(this.arm, faust ? zu : f >= F0 ? greift() : flach);
    // Band: von der Schleife zur Hand; hängt durch, strafft sich
    const S = [p[0], p[1] - 196], E = faust ? [H[0] + 116, H[1] - 2] : [H[0] - 60, H[1] - 50], weit = Math.hypot(S[0] - E[0], S[1] - E[1]), straff = f < GEH ? 0 : f < RUCK ? weg(f, RUCK - 22, 22) : f < 164 ? 1 : f < ZUG ? 1 - 0.35 * weg(f, 164, 14) : zieht ? 1 : 0.8, tief = (1 - straff) * Math.min(230, 60 + weit * 0.4), zit = f >= RUCK && f < RUCK + 16 ? 16 * Math.sin((f - RUCK) * 2) * (1 - (f - RUCK) / 16) : 0;
    const ziehBand = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="12" stroke-linecap="round"/>`;
    const ut = anteil(f, GREIF + 3, 20), um = ut * ut * (3 - 2 * ut), E1 = [mische(H[0] - 60, H[0] + 116, um), mische(H[1] - 50, H[1] - 2, um)], c1 = [mische(S[0] - 90, mische(S[0], E1[0], 0.3), um), mische(S[1] - 60, Math.min(mische(S[1], E1[1], 0.3) + tief * 1.3 + zit, 880), um)], c2 = [mische(E1[0] - 60, mische(S[0], E1[0], 0.7), um), mische(E1[1] - 190, Math.min(mische(S[1], E1[1], 0.7) + tief * 1.3 - zit, 880), um)];
    const bogen = `M${ecken([S])}C${ecken([c1])} ${ecken([c2])} ${ecken([E1])}`;
    setze(this.band, ziehBand(bogen) + (f < HEB + 6 ? "" : ""));
    // Ende des Bandes: um das Handgelenk gewickelt
    const gelenk = `<g transform="translate(${r1(H[0])} ${r1(H[1])})">` + ziehBand("M-128,-48Q-100,18 -118,84") + ziehBand("M-160,-46Q-132,20 -150,88") + "</g>";
    const kw = f < GREIF ? 0 : f < DREH ? 3 * Math.sin(f) * 0 : f >= GEH && f < RUCK ? 3 * Math.sin(f * 0.54) : -ruck;
    setze(this.paket, an(p[0], p[1], kw, rechteck(-100, -160, 200, 160, WEISS, 9) + rechteck(-112, -196, 224, 44, WEISS, 9) + `<path d="M-15,-196H15V0H-15Z" fill="${GRUEN}" stroke="${INK}" stroke-width="6"/>` + `<path d="M0,-198C-30,-280 -120,-290 -112,-236C-106,-204 -50,-198 0,-198C30,-280 120,-290 112,-236C106,-204 50,-198 0,-198Z" fill="${GRUEN}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + rechteck(-19, -216, 38, 32, GRUEN, 7)));
    let v = gelenk; if (faust) v += finger3([[H[0] + 200, 0], [0, 0], [0, 0]], 0) && ""; 
    if (f >= RUCK && f < RUCK + 10) { const m = [mische(S[0], E[0], 0.5), mische(S[1], E[1], 0.5)]; v += strich(`M${r1(m[0] - 60)},${r1(m[1] - 40)}l-14,-50M${r1(m[0])},${r1(m[1] - 44)}v-56M${r1(m[0] + 60)},${r1(m[1] - 40)}l14,-50`, 9); }
    if (zieht) v += strich(`M${r1(x + 80)},884h70M${r1(x + 90)},860h44M${r1(x + 70)},908h96`, 8);
    if (f < 24) v += "";
    setze(this.vorn, v);
  }
});

/* ---- 450 Anzug mit drei Ärmeln ---- */
const p47anzug = einmal(252, {
  baue(el) { [this.hinten, this.fig, this.anzug, this.neben, this.vorn] = buehne(el, 905, 5); },
  zeige(f) {
    const g = 1.6, CX = 960, T = [30, 62, 94, 126], REIN = 150, HOCH = 170, RAUS = 206;
    const zerr = f >= HOCH && f < RAUS ? Math.sin((f - HOCH) * 0.95) : 0, wank = 2.2 * zerr + (f >= RAUS ? 4 * feder(f, RAUS, 9, 0.5) : 0) + T.reduce((a, t) => a + 1.6 * feder(f, t, 6, 0.9), 0), p = k => plopp(f, T[k], 9);
    const ganz = s => `<g transform="rotate(${r1(wank)} ${CX} 90)">${s}</g>`;
    // Stange, Bügel und der hintere Kragen
    setze(this.hinten, strich("M560,905V70H1360V905M500,905h120M1300,905h120", 12) + ganz(strich(`M${CX},72q34,4 26,34q-6,20 -26,24v30M${CX},160L${CX - 150},236M${CX},160L${CX + 150},236`, 10, RUND) + `<path d="M${CX - 78},226Q${CX},196 ${CX + 78},226L${CX},420Z" fill="${R}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`));
    // die Person, die hineinwill, zwischen hinterem und vorderem Teil
    let n, i, x = 330, y = 905, sp = 1; const wunsch = (t) => f >= t - 22 && f < t + 6;
    if (f < REIN - 10) { const t = T[2] - 22; n = f >= T[3] ? "u-a-staunt" : "u-a-will"; i = f >= T[3] ? (f - T[3]) * 0.5 : wunsch(T[0]) ? (f - T[0] + 22) * 0.5 : wunsch(T[2]) ? (f - T[2] + 22) * 0.5 : f < T[0] ? 0 : f < T[2] ? Math.max(0, 5 - (f - T[0] - 6) * 0.5) : Math.max(0, 5 - (f - T[2] - 6) * 0.5); }
    else if (f < HOCH) { x = mische(330, CX, anteil(f, REIN - 10, HOCH - REIN + 10)); n = "u-geht"; i = schritt(x, g); }
    else if (f < RAUS) { x = CX + 14 * zerr; n = "u-hoch"; i = 0; y = 905 - 275 * plopp(f, HOCH, 9) - 14 * Math.abs(Math.sin((f - HOCH) * 0.6)); }
    else { const t = anteil(f, RAUS, 24); y = 905 - 275 * (1 - fall(f, RAUS, 7)); x = mische(CX, 430, haus(anteil(f, RAUS + 7, 18)) * 0 + anteil(f, RAUS + 7, 18)); if (f < RAUS + 7) { n = "u-hoch"; i = 0; } else if (f < RAUS + 25) { n = "u-kaempft"; i = schritt(CX + 3000 - x, g); sp = -1; } else { n = "u-aus"; i = (f - RAUS - 25) * 0.5; sp = -1; } }
    if (f >= RAUS + 25) sp = 1;
    stelle(this.fig, n, i, x, y, g, sp);
    // der Anzug: Hose, Jacke, was jeder Wunsch dazugibt
    const beul = f >= HOCH && f < RAUS ? 12 * Math.abs(zerr) : 0, L = CX - 170 - beul, Q = CX + 170 + beul, z = q => `<g transform="translate(${CX} 0) scale(${q} 1) translate(${-CX} 0)">`;
    const hose = flaeche([[CX - 120, 600], [CX + 120, 600], [CX + 138, 872], [CX + 26, 872], [CX, 700], [CX - 26, 872], [CX - 138, 872]], WEISS, 8) + strich(`M${CX - 80},700V860M${CX + 80},700V860`, 4);
    const aermel = (s, w, dx = 0, len = 330, fl = WEISS) => `<g transform="translate(${CX + s * (150 + dx)} 262) rotate(${r1(-s * w)}) scale(${s} 1)"><path d="M-36,-20Q30,-34 52,20L78,${len}H-14L-44,60Z" fill="${fl}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + strich(`M-10,${len - 40}H74`, 5) + "</g>";
    let s = hose + aermel(-1, 6 + 26 * Math.max(0, zerr)) + aermel(1, 6 + 26 * Math.max(0, -zerr));
    s += `<path d="M${CX - 78},226L${CX - 172},252Q${L},420 ${L + 4},664H${Q - 4}Q${Q},420 ${CX + 172},252L${CX + 78},226L${CX},400Z" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + strich(`M${CX},400V664`, 6);
    s += flaeche([[CX - 78, 226], [CX - 118, 300], [CX - 82, 316], [CX - 100, 340], [CX, 430], [CX - 40, 320]], WEISS, 7) + flaeche([[CX + 78, 226], [CX + 118, 300], [CX + 82, 316], [CX + 100, 340], [CX, 430], [CX + 40, 320]], WEISS, 7) + kreis(CX + 14, 470, 9, INK, 0) + kreis(CX + 14, 540, 9, INK, 0);
    // 1 Taschen, überall
    const tasche = (tx, ty, q, w = 0, b = 74) => q > 0.02 ? an(tx, ty, w, rechteck(-b / 2, 0, b, b * 0.86, WEISS, 6) + flaeche([[-b / 2 - 5, -4], [b / 2 + 5, -4], [b / 2 + 5, 16], [0, 30], [-b / 2 - 5, 16]], WEISS, 6), q) : "";
    s += tasche(CX - 96, 560, p(0)) + tasche(CX + 100, 560, plopp(f, T[0] + 3, 9)) + tasche(CX - 110, 446, plopp(f, T[0] + 6, 9), 0, 58) + tasche(CX - 80, 730, plopp(f, T[0] + 9, 9), 3) + tasche(CX + 82, 740, plopp(f, T[0] + 12, 9), -3);
    // 2 Knöpfe, viel zu viele
    for (let k = 0; k < 12; k++) { const q = plopp(f, T[1] + k * 1.3, 7); if (q > 0.02) s += an(CX + (k % 2 ? 1 : -1) * 34, 446 + Math.floor(k / 2) * 38, 0, kreis(0, 0, 14, WEISS, 5) + punkt(-4, 0, 2.4) + punkt(4, 0, 2.4), q); }
    // 3 Schulterklappen und eine riesige Fliege, sie sitzt vor dem Halsloch
    { const q = p(2); if (q > 0.02) { s += an(CX, 262, 1.5 * zerr, flaeche([[0, 0], [-112, -58], [-112, 58]], WEISS, 8) + flaeche([[0, 0], [112, -58], [112, 58]], WEISS, 8) + rechteck(-24, -28, 48, 56, WEISS, 8) + strich("M-90,-20L-40,-4M-90,20L-40,4M90,-20L40,-4M90,20L40,4", 5), q); for (const k of [-1, 1]) s += an(CX + k * 178, 246, k * 12, rechteck(-56, -14, 112, 24, WEISS, 7) + strich("M-50,10v26M-30,10v30M-10,10v32M10,10v32M30,10v30M50,10v26", 6), q); } }
    // 4 der dritte Ärmel, mitten aus der Brust
    { const q = p(3), w = -58 + 24 * Math.sin(f * 0.14) * (f < REIN ? 0.4 : f < RAUS ? 1 : 0.15) + 30 * (1 - Math.min(q, 1)); if (q > 0.02) s += `<g transform="translate(${CX + 62} 402) rotate(${r1(w)}) scale(${(0.96).toFixed(2)} ${q.toFixed(3)})"><path d="M-44,0Q0,-34 44,0L58,300H-58Z" fill="${GRUEN}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>` + strich("M-56,256H56", 6) + kreis(-34, 278, 8, WEISS, 4) + kreis(-10, 278, 8, WEISS, 4) + "</g>"; }
    setze(this.anzug, ganz(s));
    // zweite Person rechts
    { let m, j; if (f >= T[3] + 8) { m = "u-b-staunt"; j = (f - T[3] - 8) * 0.5; } else { m = "u-b-will"; j = wunsch(T[1]) ? (f - T[1] + 22) * 0.5 : f >= T[3] - 22 ? (f - T[3] + 22) * 0.5 : f < T[1] ? 0 : Math.max(0, 5 - (f - T[1] - 6) * 0.5); } stelle(this.neben, m, j, 1600, 905, g, -1); }
    // Wünsche als Gedanken in Blasen
    const sym = [tasche(0, -26, 1, 0, 84), kreis(0, 0, 40, WEISS, 8) + punkt(-12, 0, 6) + punkt(12, 0, 6), an(0, 0, 0, flaeche([[0, 0], [-62, -36], [-62, 36]], WEISS, 7) + flaeche([[0, 0], [62, -36], [62, 36]], WEISS, 7) + rechteck(-14, -18, 28, 36, WEISS, 7)), `<path d="M-26,-50Q0,-66 26,-50L36,48H-36Z" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + strich("M-34,28H34", 5)];
    let v = ""; T.forEach((t, k) => { const s_ = k % 2 ? -1 : 1, q = f < t ? plopp(f, t - 22, 8) : 1 - anteil(f, t, 5); if (q > 0.02 && f < t + 6) { const bx = k % 2 ? 1560 : 370; v += `<g transform="translate(${bx} 436) scale(${q.toFixed(3)})">` + blase(-s_ * 60, -170, 130, 96, 7) + `<g transform="translate(${-s_ * 60} -170)">${sym[k]}</g></g>`; } });
    if (f >= T[3] && f < T[3] + 10) v += strahlen(CX + 62, 402, 80 + (f - T[3]) * 6, 130 + (f - T[3]) * 8, -2.6, 0.4, 6, 9);
    if (f >= HOCH && f < RAUS) v += strich(`M${CX - 330},${300 + 10 * zerr}l-44,-20M${CX - 340},380h-48M${CX + 330},${300 - 10 * zerr}l44,-20M${CX + 340},380h48`, 8);
    if (f >= RAUS + 6 && f < RAUS + 14) v += strich(`M${CX - 150},884l-40,-22M${CX + 150},884l40,-22`, 8);
    setze(this.vorn, v);
  }
});

Object.assign(EFFEKTE, { p47kette, p47zeigen, p47regal, p47stadt, p47preis, p47groschen, p47punkt, p47fund, p47leine, p47anzug });
}
