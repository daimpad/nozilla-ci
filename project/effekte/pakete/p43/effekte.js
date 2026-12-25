/* Spezialeffekte, Paket 43: Sportplatz und Spielplatz (324, 352, 390 bis 392, 425 bis 429). Aufbau: EFFEKTE.md, Bauweise */
"use strict";
{
/* ---- Figurenbilder ------------------------------------------------------
   SPUR[kürzel][name][i] liegt gepackt vor (figuren_raum.py), hier wieder als SVG, Fußpunkt bei (0, 0). */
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
const griff = (name, i) => { const g = MASS["p43-griff"][name]; return g[klemm(Math.floor(i), 0, g.length - 1)]; };   // Hand zum Fußpunkt
const haende = (k, name, i = 0) => MASS[k][name][nummer(k, name, i)];
/* Ablauf einer Figur: Liste [ab, name, erstes Bild, Bilder je Schritt (negativ: rückwärts)] */
function haltung(plan, f) { let p = plan[0]; for (const q of plan) if (f >= q[0]) p = q; return [p[1], (p[2] || 0) + (p[3] ? (f - p[0]) / p[3] : 0)]; }


/* ---- Kleine Helfer ------------------------------------------------------ */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const strich = (d, w = 3.8, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const flaeche = (p, fill = WEISS, w = 3.8, farbe = INK) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round"/>`;
const linie = (...p) => "M" + ecken(p).replace(/ /g, "L");
const kurve = p => { let d = "M" + ecken([p[0]]); for (let i = 1; i < p.length - 1; i++) d += `Q${ecken([p[i]])} ${ecken([i < p.length - 2 ? [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2] : p[i + 1]])}`; return d; };
const huepf = (f, ab, n, h) => { const u = anteil(f, ab, n); return 4 * h * u * (1 - u); };
const ohneBuehne = svg => svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));

/* ---- Gemeinsames des Pakets --------------------------------------------- */
const grund = (id, innen) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const vieleck = (p, fill = WEISS, w = 3.8) => flaeche(p, fill, w);
const rechteck = (x, y, b, h, fill = WEISS, w = 3.8) => flaeche([[x, y], [x + b, y], [x + b, y + h], [x, y + h]], fill, w);
const kreis = (x, y, r, fill = WEISS, w = 3.8) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const klemm = (x, a, b) => Math.min(Math.max(x, a), b);
const spur = (f, p) => {                                        // Wert aus Stützpunkten [Bild, Wert], dazwischen gerade
  if (f <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (f <= p[i][0]) return mische(p[i - 1][1], p[i][1], (f - p[i - 1][0]) / (p[i][0] - p[i - 1][0]));
  return p[p.length - 1][1];
};
const ganz = (x, n) => ((x % n) + n) % n;
const gehBild = (px, z, n = 12) => ganz(px / (58.65 * z), 1) * n;      // Bild im Doppelschritt aus dem zurückgelegten Weg
const laufBild = (px, z) => ganz(px / (150 * z), 1) * 12;
const kamera = (g, x, y, s) => g.setAttribute("transform", `translate(${r1(W / 2 - s * x)} ${r1(H / 2 - s * y)}) scale(${s.toFixed(4)})`);
const stell = (g, k, plan, f, x, y, mehr) => { const [n, i] = haltung(plan, f); setze(g, figur(k, n, i)); schiebe(g, x, y, mehr); };
const tanne = (x, y, h) => strich(linie([x, y], [x, y - h * 0.2]), 7) + vieleck([[x - h * 0.24, y - h * 0.16], [x, y - h * 0.62], [x + h * 0.24, y - h * 0.16]]) + vieleck([[x - h * 0.18, y - h * 0.46], [x, y - h], [x + h * 0.18, y - h * 0.46]]);
const wolke = (x, y, s) => strich(`M${r1(x - 90 * s)},${y}H${r1(x + 90 * s)}M${r1(x - 60 * s)},${r1(y - 16 * s)}H${r1(x + 40 * s)}M${r1(x - 20 * s)},${r1(y - 32 * s)}H${r1(x + 70 * s)}`, 3);
const halme = (n, x0, x1, y0, y1, keim) => { let d = ""; for (let i = 0; i < n; i++) { const x = mische(x0, x1, zufall(keim + i)), y = mische(y0, y1, zufall(keim + 50 + i)); d += `M${r1(x - 9)},${r1(y - 11)}L${r1(x)},${r1(y)}L${r1(x + 2)},${r1(y - 16)}M${r1(x)},${r1(y)}L${r1(x + 11)},${r1(y - 9)}`; } return strich(d, 2.4); };
/* Rasenstreifen: gemähte Bahnen, abwechselnd hell und gerastert, schräg wie die Linien des Felds */
const rasen = (id, y0, y1, x0, x1, breit, schief) => { let g = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${WEISS}"/>`; for (let x = x0 - schief, i = 0; x < x1; x += breit, i++) if (i % 2) g += `<polygon points="${ecken([[x, y0], [x + breit, y0], [x + breit + schief, y1], [x + schief, y1]])}" fill="url(#${id})"/>`; return g; };
const bande = (x0, x1, y, h, feld) => { let g = rechteck(x0, y - h, x1 - x0, h); for (let x = x0 + feld; x < x1; x += feld) g += strich(linie([x, y - h], [x, y]), 3); return g; };
/* Fußball: Kreis mit Fünfecken, dreht sich mit dem Weg */
function ball(r, farbe = WEISS) {
  const eck = (n, d, w) => [0, 1, 2, 3, 4].map(i => { const a = w + i * PI2 / 5; return [d * Math.cos(a) * r, d * Math.sin(a) * r]; });
  let g = kreis(0, 0, r, farbe, 4) + `<polygon points="${ecken(eck(5, 0.36, 0))}" fill="${INK}"/>`;
  for (let i = 0; i < 5; i++) { const a = i * PI2 / 5, c = w => [Math.cos(a + w) * r, Math.sin(a + w) * r]; g += strich(linie(c(0).map(q => q * 0.36), c(0).map(q => q * 0.7)), 2.6) + `<polygon points="${ecken([c(0).map(q => q * 0.7), c(0.3).map(q => q * 0.96), c(-0.3).map(q => q * 0.96)])}" fill="${INK}"/>`; }
  return g;
}
const rollt = (g, x, y, weit, r) => schiebe(g, x, y, ` rotate(${r1(weit / r * 57.3)})`);
/* Tor in Schrägsicht: hinterer Pfosten a, vorderer b, Höhe h, Tiefe t nach rechts */
const torKanten = (a, b, h) => [a, [a[0], a[1] - h], [b[0], b[1] - h], b];

/* ---- 324 Sprint auf der Langstrecke --------------------------------------
   Nah am Läufer: Start, Zielband, Jubel. Dann fährt das Bild auf, und die Bahn läuft in Kehren bis zum Horizont weiter. */
const YH = 310, bodenP = (X, Z) => [960 + 1000 * X / Z, YH + 550 / Z];
const p43sprint = {
  n: 240,
  baue(svg) {
    // Mittellinie der Bahn auf dem Boden (X, Z), Kehren als Halbkreise
    const m = [], gerade = (x0, x1, z0, z1, n) => { for (let i = 0; i < n; i++) m.push([mische(x0, x1, i / n), mische(z0, z1, i / n)]); };
    const kehre = (x, z0, z1, aus) => { for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + Math.PI * i / 26, r = (z1 - z0) / 2; m.push([x + aus * r * Math.cos(a), (z0 + z1) / 2 + r * Math.sin(a)]); } };
    gerade(-2.4, 0.5, 1.12, 1.12, 40); kehre(0.5, 1.12, 1.85, 1); gerade(0.5, -0.95, 1.85, 1.85, 30); kehre(-0.95, 1.85, 3.1, -1); gerade(-0.95, 1.7, 3.1, 3.1, 30); kehre(1.7, 3.1, 5.4, 1); gerade(1.7, -1.6, 5.4, 5.4, 30); kehre(-1.6, 5.4, 9.4, -1); gerade(-1.6, 3.4, 9.4, 11, 20); m.push([3.4, 11]);
    const B = 0.15, rand = q => m.map((p, i) => { const a = m[Math.max(i - 1, 0)], b = m[Math.min(i + 1, m.length - 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return bodenP(p[0] - dz / l * B * q, p[1] + dx / l * B * q); });
    let g = `<rect x="-900" y="${YH}" width="3700" height="1200" fill="url(#p43sprint-r)"/>` + strich(linie([-900, YH], [2800, YH]));
    // Von hinten nach vorn: Stücke der Bahn, damit die Kehren sauber übereinander liegen
    const l = rand(1), r = rand(-1);
    g += `<path d="${linie(...l)}L${ecken([...r].reverse()).replace(/ /g, "L")}Z" fill="${WEISS}"/>` + strich(linie(...l)) + strich(linie(...r));
    g += strich(linie(...rand(0.33)), 1.8) + strich(linie(...rand(-0.33)), 1.8);
    for (const [X, Z, h] of [[-3.6, 8, 1300], [-2.6, 7, 1200], [3.7, 7.6, 1200], [4.6, 7, 1300], [-2.3, 3.9, 900], [2.6, 2.7, 800], [2.25, 2.5, 640], [-1.45, 1.55, 560]]) { const [x, y] = bodenP(X, Z); g += tanne(x, y, h / Z * 0.62); }
    g += wolke(420, 130, 1.1) + wolke(1500, 190, 0.9);
    // das wirkliche Ziel, weit hinten
    const [zx, zy] = bodenP(3.0, 10.87); g += strich(`M${r1(zx)},${r1(zy + 8)}V${r1(zy - 74)}`, 4) + `<g id="p43sprint-fahne"></g>`; this.fahne = [zx, zy - 74];
    // Ziel nach hundert Metern: hinterer Pfosten, Läufer, vorderer Pfosten
    const zielX = 850, pf = (x, y, h = 290) => rechteck(x - 8, y - h, 16, h);
        g += pf(zielX - 22, 735, 230) + vieleck([[zielX - 84, 446], [zielX + 40, 446], [zielX + 40, 518], [zielX - 84, 518]], WEISS, 4) + strich(`M${zielX - 62},468L${zielX - 52},459V505M${zielX - 36},459h22v46h-22ZM${zielX + 2},459h22v46h-22Z`, 7) + `<g></g><g></g>` + pf(zielX + 22, 880, 260);
    g += `<g></g>`;
    svg.innerHTML = grund("p43sprint-r", `<g>${g}</g>`);
    this.w = svg.lastElementChild; const k = [...this.w.children].filter(e => e.tagName === "g");
    [this.fl, this.fig, this.band, this.staub] = k; this.zielX = zielX;
  },
  zeige(f) {
    const Z = 1.55, X = f < 20 ? 150 : f < 72 ? 150 + 700 * Math.pow(anteil(f, 20, 52), 1.45) : mische(850, 1060, 1 - Math.pow(1 - anteil(f, 72, 18), 2)), y = 806;
    const hop = f < 90 || f > 136 ? 0 : 34 * Math.abs(Math.sin((f - 90) / 46 * Math.PI * 3));
    const plan = [[0, "start"], [18, "los", 0, 1], [22, "rennt"], [74, "bremst"], [86, "jubelt", 0, 2], [150, "sinkt", 0, 2], [166, "schaut", 0, 2], [186, "kopf", 0, 2]];
    let [n, i] = haltung(plan, f); if (n === "rennt") i = laufBild(X - 150, Z);
    setze(this.fig, figur("p43-sprint", n, i)); schiebe(this.fig, X, y - hop);
    // Zielband: gespannt, dann um die Brust, dann fällt es
    const bruch = 69, zx = this.zielX; let d;
    if (f < bruch) d = `M${zx - 22},592L${zx + 22},730`;
    else { const c = X + (f < 80 ? 46 : 46 + 30 * anteil(f, 80, 10)), t = anteil(f, 80, 22), yy = mische(692, 838, t * t), p = []; for (let j = 0; j <= 12; j++) p.push([c - j * mische(15, 19, t), yy + (j ? Math.sin(j * 0.9 - f * (f < 102 ? 0.7 : 0) - (f < 102 ? 0 : 71.4)) * mische(5 + j * 1.6, 5, t) : 0)]); d = kurve(p); }
    setze(this.band, strich(d, 13) + strich(d, 6, WEISS));
    zeig(this.band, true);
    let s = ""; if (f >= 22 && f < 92) for (let j = 0; j < 4; j++) { const a = ganz(f + j * 3, 12) / 12, sx = X - 70 - a * 90; s += strich(`M${r1(sx)},${r1(y + 8 - 22 * a - j * 4)}h${r1(-22 * (1 - a) - 6)}`, 3.4); }
    setze(this.staub, s);
    const w = 5 * Math.sin(f * 0.22), [a, b] = this.fahne; setze(this.fl, vieleck([[a, b], [a + 62, b + 10 + w * 0.6], [a, b + 34]], GRUEN, 3.4));
    const e = weg(f, 118, 46), s0 = 2.05; kamera(this.w, mische(klemm(X + 130, 520, 1100), 960, e), mische(692, 540, e), mische(s0, 1, e));
  },
};

/* ---- 352 Stuhltanz andersherum -------------------------------------------
   Die Musik spielt, drei gehen um die Stühle; hört sie auf, setzt sich, wer kann. Nach jeder Runde kommt ein Stuhl dazu. */
const stuhl = sitz => rechteck(-62, -236, 124, 96) + strich("M-62,-204H62M-62,-172H62", 3) + rechteck(-62, -140, 12, 80) + rechteck(50, -140, 12, 80) + rechteck(-58, -56, 13, 62) + rechteck(45, -56, 13, 62) + vieleck([[-60, -92], [60, -92], [72, -62], [-72, -62]], sitz) + rechteck(-72, -62, 144, 14, sitz) + rechteck(-70, -48, 14, 72) + rechteck(56, -48, 14, 72);
const PLATZ = [585, 835, 1085, 1335], SY = 740;
const p43stuhl = {
  n: 270,
  baue(svg) {
    let g = `<rect y="500" width="${W}" height="580" fill="${WEISS}"/>` + strich(`M0,500H${W}`);
    for (let i = -9; i < 19; i++) g += strich(linie([960 + (i - 5) * 90, 500], [960 + (i - 5) * 235, 1080]), 1.8);
    // Sprossenwand und Fenster der Turnhalle
    for (const x of [330, 620, 1010, 1300]) { g += rechteck(x, 150, 14, 350) + rechteck(x + 246, 150, 14, 350); for (let j = 0; j < 9; j++) g += rechteck(x + 14, 172 + j * 36, 232, 9, WEISS, 3); }
    for (let i = 0; i < 5; i++) g += rechteck(150 + i * 340, 40, 260, 74) + strich(linie([280 + i * 340, 40], [280 + i * 340, 114]), 3);
    g += strich("M200,560V812M160,820L200,790L240,820", 6) + `<g></g>`;
    svg.innerHTML = grund("p43stuhl-r", g);
    this.laut = svg.lastElementChild; this.w = neu(svg, ""); this.noten = neu(svg, "");
    this.st = PLATZ.map((x, i) => neu(this.w, stuhl(i === 3 ? GRUEN : WEISS))); this.fi = ["a", "b", "c"].map(() => neu(this.w, ""));
    // Wege: Kreis um die Stühle (Winkel), dann zum Platz; je Runde [Beginn, Ende, Winkel am Beginn, Winkel am Ende, Platz]
    this.weg = [
      [[0, 44, 205, 102, 1], [80, 120, 102, -8, 2], [156, 194, 78, -30, 2]],
      [[0, 44, 85, -18, null], [80, 120, -18, -132, null], [156, 194, -132, -232, 1]],
      [[0, 44, -35, -138, null], [80, 120, -138, -252, 1], [156, 194, 102, -225, 0]],
    ];
  },
  ort(a) { const r = a * Math.PI / 180; return [960 + 560 * Math.cos(r), 745 + 118 * Math.sin(r)]; },
  zeige(f) {
    const Z = 2.05, spielt = f < 44 || f >= 80 && f < 120 || f >= 156 && f < 194, ab = [0, 66, 138, 212], ordnung = [];
    [1, 2, 0, 3].forEach((p, i) => {                                       // Stühle fallen ein: schneller werdend, kurzer Nachhüpfer
      const g = this.st[p], t = f - ab[i], y = i === 0 ? 0 : t < 12 ? -900 * (1 - (Math.max(t, 0) / 12) ** 2) : -huepf(f, ab[i] + 12, 7, 26);
      zeig(g, i === 0 || t >= 0); schiebe(g, PLATZ[p], SY + y); ordnung.push([SY - 20, g]);
    });
    this.weg.forEach((runden, k) => {
      const g = this.fi[k], key = "p43-stuhl-" + "abc"[k]; let j = 0; while (j < 2 && f >= runden[j + 1][0]) j++;
      const [a0, a1, w0, w1, platz] = runden[j], vor = j ? runden[j - 1][4] : null; let x, y, n, i = 0, vorn = 0;
      const start = this.ort(w0), stopp = this.ort(w1), zul = 18;
      const gehe = (p, q, u, weit) => { x = mische(p[0], q[0], u); y = mische(p[1], q[1], u); const th = ganz(Math.round(Math.atan2(q[0] - p[0], (q[1] - p[1]) * 2.2) / Math.PI * 4) * 45, 360); n = "g" + th; i = gehBild(weit, Z * 1.5, 8); };
      if (f < a1) {
        const u = anteil(f, a0, a1 - a0);
        if (vor !== null && f < a0 + 8) gehe([PLATZ[vor], SY + 4], start, anteil(f, a0, 8), (f - a0) * 14);
        else { const an = mische(w0, w1, vor !== null ? anteil(f, a0 + 8, a1 - a0 - 8) : u), p = this.ort(an), q = this.ort(an - 6); gehe(p, q, 0, (w0 - an) * 9.6); }
      } else if (platz === null) { x = stopp[0]; y = stopp[1]; n = f < a1 + 14 ? "steht" : "zuckt"; i = f < a1 + 14 ? 1 : (f - a1 - 14) / 2; if (f >= a1 + 30) { n = "steht"; i = 0; } }
      else {
        const lang = Math.max(6, Math.hypot(stopp[0] - PLATZ[platz], stopp[1] - SY) / 24), u = (f - a1) / lang;
        if (u < 1) gehe(stopp, [PLATZ[platz], SY + 24], u, u * lang * 24);
        else { x = PLATZ[platz]; y = mische(SY + 24, SY + 4, anteil(f, a1 + lang, 6)); n = "setzt"; i = (f - a1 - lang) / 2; vorn = 1; if (j === 2 && f >= 236) { n = k === 0 ? "laedt" : "froh"; i = (f - 236) / 2; } }
      }
      setze(g, figur(key, n, i)); schiebe(g, x, y); ordnung.push([y, g]);
    });
    ordnung.sort((a, b) => a[0] - b[0]).forEach(([, g], i) => { if (this.w.children[i] !== g) this.w.insertBefore(g, this.w.children[i]); });
    const p = spielt ? 5 * Math.abs(Math.sin(f * 0.42)) : 0;
    setze(this.laut, rechteck(110 - p, 330 - p, 180 + 2 * p, 236 + 2 * p) + kreis(200, 480, 58 + p) + kreis(200, 480, 20 + p, INK) + kreis(200, 380, 24));
    let s = ""; if (spielt) for (let i = 0; i < 3; i++) { const a = ganz(f + i * 14, 42) / 42, x = 320 + a * 150, y = 400 - a * 130 + 16 * Math.sin(a * 9 + i), q = Math.min(1, a * 6, (1 - a) * 6); s += `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(q)})"><ellipse rx="15" ry="11" transform="rotate(-18)"/>${strich("M13,-3V-58l24,12", 6)}</g>`; }
    setze(this.noten, s);
  },
};

/* ---- 390 Elfmeter ohne Tor -----------------------------------------------
   Anlauf, Schuss, Jubel. Das Bild fährt auf: Der Torwart steht auf der Linie, um ihn herum steht nichts. */
const p43elf = {
  n: 234,
  baue(svg) {
    let g = "";
    for (let i = 0; i < 12; i++) g += tanne(-100 + i * 250 + 60 * zufall(i + 3), 742, 250 + 120 * zufall(i + 8));
    g += bande(-200, 2900, 850, 130, 310) + rasen("p43elf-r", 850, 1700, -300, 3000, 230, 420) + strich("M-300,850H3000");
    // Linien des Strafraums, schräg nach vorn
    const schraeg = (x, y0, y1, d = 11) => vieleck([[x + (y0 - 850) * 0.6, y0], [x + (y1 - 850) * 0.6, y1], [x + (y1 - 850) * 0.6 + d * 2, y1], [x + (y0 - 850) * 0.6 + d * 2, y0]], PAPIER, 3);
    g += schraeg(1560, 850, 1500) + vieleck([[470, 892], [1585, 892], [1594, 907], [479, 907]], PAPIER, 3) + schraeg(445, 892, 1500);
    g += `<ellipse cx="780" cy="1140" rx="34" ry="13" fill="${PAPIER}" stroke="${INK}" stroke-width="3"/>`;
    // Bodenhülsen: Hier fehlen die Pfosten
    const a = this.a = [1637, 960], b = this.b = [1835, 1290];
    g += [a, b].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="19" ry="8" fill="${INK}"/>`).join("");
    svg.innerHTML = grund("p43elf-r", `<g>${g}</g>`);
    this.w = svg.lastElementChild; this.tor = neu(this.w, ""); this.hu = neu(this.w, ""); this.ba = neu(this.w, ball(34)); this.fi = neu(this.w, ""); this.st = neu(this.w, "");
    this.umriss = torKanten(a, b, 560); this.tiefe = torKanten(a, b, 520).map(q => [q[0] + 170, q[1]]);
  },
  zeige(f) {
    const Z = 2.5, y = 1130, x = mische(300, 690, Math.pow(anteil(f, 16, 28), 1.3)) + 24 * anteil(f, 44, 6), hop = f < 62 || f > 116 ? 0 : 60 * Math.abs(Math.sin((f - 62) / 54 * Math.PI * 3));
    let [n, i] = haltung([[0, "steht"], [16, "rennt"], [44, "schiesst", 0, 1.3], [54, "jubelt", 0, 1.5], [62, "springt"], [116, "jubelt", 4], [128, "stutzt", 0, 2], [172, "kopf", 0, 2]], f);
    if (n === "rennt") i = laufBild(x - 300, Z); if (n === "springt" && hop < 12) { n = "jubelt"; i = 4; }
    setze(this.fi, figur("p43-elf", n, i)); schiebe(this.fi, x, y - hop);
    // Ball: flach geschossen, springt zweimal auf, rollt aus
    const t = f - 49, u = anteil(f, 49, 92), bx = t < 0 ? 780 : 780 + 1380 * (1 - Math.pow(1 - u, 2.1)), hoch = t < 0 ? 0 : t < 26 ? 4 * 150 * (t / 26) * (1 - t / 26) : t < 40 ? huepf(f, 75, 14, 46) : huepf(f, 89, 8, 14);
    rollt(this.ba, bx, 1122 - hoch - (bx > 1580 ? 20 : 0), bx, 34);
    // im Vorbeiflug hinter dem Torwart
    if (this.ba.nextSibling !== this.hu && bx > 1200) this.w.insertBefore(this.ba, this.hu); else if (bx <= 1200 && this.ba.nextSibling !== this.fi) this.w.insertBefore(this.ba, this.fi);
    stell(this.hu, "p43-hueter", [[0, "wartet"], [92, "schaut", 0, 2], [128, "dreht", 0, 2]], f, 1742 + (f < 88 ? 5 * Math.sin(f * 0.5) : 0), 1125);
    let s = ""; if (t >= 5 && t < 18) for (let j = 0; j < 3; j++) s += strich(`M${r1(bx - 60)},${r1(1122 - hoch + j * 18 - 18)}h${-60 - 30 * (j % 2)}`, 4);
    setze(this.st, s);
    // Wo das Tor stehen müsste
    const p = this.umriss, t2 = this.tiefe, teile = [], kante = (u, v, d) => { const m = Math.round(Math.hypot(v[0] - u[0], v[1] - u[1]) / 46); for (let q = 0; q < m; q++) teile.push([d, ...[0, 0.58].map(o => [mische(u[0], v[0], (q + o) / m), mische(u[1], v[1], (q + o) / m)])]); };
    for (let j = 0; j < 3; j++) kante(p[j], p[j + 1], 10); kante(p[1], t2[1], 5); kante(p[2], t2[2], 5); kante(t2[1], t2[2], 5); kante(t2[2], t2[3], 5); kante(p[3], t2[3], 5);
    setze(this.tor, teile.slice(0, Math.round(teile.length * anteil(f, 142, 26))).map(([d, ...q]) => strich(linie(...q), d)).join(""));
    const e = weg(f, 70, 46); kamera(this.w, mische(790, 1180, e), mische(890, 830, e), mische(1.3, 0.85, e));
  },
};

/* ---- 391 Schiedsrichter am Ball ------------------------------------------
   Der Schiedsrichter pfeift, legt sich den Ball selbst zurecht, läuft an und trifft. Die beiden Spielerinnen sehen zu. */
const p43schiri = {
  n: 222,
  baue(svg) {
    let g = ""; for (let i = 0; i < 9; i++) g += tanne(90 + i * 230 + 50 * zufall(i + 21), 452, 210 + 90 * zufall(i + 30));
    g += bande(-20, 1960, 540, 100, 240) + rasen("p43schiri-r", 540, 1080, -100, 2100, 190, 300) + strich("M0,540H1920");
    g += wolke(500, 130, 1) + wolke(1150, 90, 0.8); g += vieleck([[1480, 540], [1498, 540], [1840, 1080], [1816, 1080]], PAPIER, 3) + vieleck([[300, 574], [1502, 574], [1510, 587], [308, 587]], PAPIER, 3) + vieleck([[280, 574], [302, 574], [620, 1080], [596, 1080]], PAPIER, 3);
    g += `<ellipse cx="1000" cy="822" rx="32" ry="12" fill="${PAPIER}" stroke="${INK}" stroke-width="3"/><g></g>`;
    svg.innerHTML = grund("p43schiri-r", g); this.netz = svg.lastElementChild;
    this.sb = neu(svg, ""); this.sa = neu(svg, ""); this.ba = neu(svg, ball(32)); this.sr = neu(svg, ""); this.pf = neu(svg, ""); this.vorn = neu(svg, "");
  },
  zeige(f) {
    const Z = 2.5, y = 806;
    const x = f < 74 ? mische(740, 872, weg(f, 28, 20)) : f < 104 ? mische(872, 640, anteil(f, 76, 20)) : mische(640, 910, Math.pow(anteil(f, 104, 20), 1.3)) + 22 * anteil(f, 124, 6);
    let [n, i] = haltung([[0, "steht"], [6, "pfeift", 0, 2], [26, "geht"], [48, "legt", 0, 1.5], [66, "legt", 5, -1.5], [75, "zurueck"], [96, "stolz"], [104, "rennt"], [124, "schiesst", 0, 1.3], [134, "jubelt", 0, 2], [166, "dreht", 0, 2]], f);
    if (n === "geht") i = gehBild(x - 740, Z); if (n === "zurueck") { n = "geht"; i = gehBild(x - 872, Z); } if (n === "rennt") i = laufBild(x - 640, Z);
    setze(this.sr, figur("p43-schiri", n, i)); schiebe(this.sr, x, y);
    // Pfeife am Mund, Töne als Striche
    const bl = f >= 10 && f < 25 ? [x + 78, y - 300, 1] : f >= 144 && f < 166 ? [x + 52, y - 292, 1] : null; let s = "";
    if (bl) { const [px, py] = bl, a = ganz(f, 6) / 6; s = `<g transform="translate(${r1(px)} ${r1(py)})">${vieleck([[-6, -9], [26, -9], [26, 3], [14, 3], [14, 14], [-6, 14]], INK, 3)}${[[-26, 1], [0, 1.15], [26, 1]].map(([w, l]) => `<g transform="rotate(${w})">${strich(`M${r1(44 + 26 * a)},-3h${r1(30 * l)}`, 6)}</g>`).join("")}</g>`; }
    setze(this.pf, s);
    // Ball: zweimal zurechtgerückt, dann der Schuss ins Netz
    const t = f - 128, rueck = 14 * weg(f, 54, 5) - 8 * weg(f, 61, 4), u = anteil(f, 128, 12), fall = anteil(f, 142, 14);
    const bx = t < 0 ? 990 + rueck : t < 14 ? mische(996, 1772, u) : mische(1772, 1735, fall), by = t < 0 ? 806 : t < 14 ? 806 - 250 * u - 60 * u * (1 - u) : mische(556, 838, fall * fall) - huepf(f, 156, 10, 26);
    rollt(this.ba, bx, by, bx + (t < 0 ? 0 : t * 6 * (1 - fall)), 32);
    // Tor mit Netz, die Rückwand gibt nach
    const beule = t < 10 ? 0 : 62 * Math.exp(-(t - 10) / 16) * Math.cos((t - 10) * 0.35) + 8 * anteil(f, 138, 6);
    const a = [1530, 616], b = [1672, 842], h = 400, tief = 150, ab = (q, z, d) => { const bx_ = mische(a[0], b[0], q), by_ = mische(a[1], b[1], q), wölb = Math.sin(q * Math.PI) * Math.sin(klemm(z, 0, 1) * Math.PI) * beule; return [bx_ + d * tief + d * wölb * 1.4, by_ - z * h + d * (z > 0.99 ? 34 : 0)]; };
    let netz = ""; for (let q = 0; q <= 8; q++) { netz += kurve([0, 0.2, 0.4, 0.6, 0.8, 1].map(z => ab(q / 8, z, 1))); netz += linie(ab(q / 8, 1, 1), ab(q / 8, 1, 0)); } for (let z = 0; z <= 6; z++) { netz += kurve([0, 0.2, 0.4, 0.6, 0.8, 1].map(q => ab(q, z / 6, 1))); netz += linie(ab(0, z / 6, 0), ab(0, z / 6, 1)); }
    for (let d = 1; d < 4; d++) netz += linie(ab(0, 0, d / 4), ab(0, 1, d / 4)) + linie(ab(0, 1, d / 4), ab(1, 1, d / 4));
    setze(this.netz, strich(netz, 2.2) + strich(linie(ab(0, 0, 0), ab(0, 1, 0)), 20) + strich(linie(ab(0, 0, 0), ab(0, 1, 0)), 12, WEISS));
    const l = [ab(0, 1, 0), ab(1, 1, 0), ab(1, 0, 0)]; let seite = ""; for (let z = 0; z <= 6; z++) seite += linie(ab(1, z / 6, 0), ab(1, z / 6, 1)); for (let d = 1; d <= 4; d++) seite += linie(ab(1, 0, d / 4), ab(1, 1, d / 4));
    setze(this.vorn, strich(seite, 2.2) + strich(linie(...l), 20) + strich(linie(...l), 12, WEISS));
    stell(this.sa, "p43-spieler-a", [[0, "steht"], [52, "staunt", 0, 2], [172, "zuckt", 0, 2]], f, 462 - 12 * weg(f, 78, 16), 842);
    stell(this.sb, "p43-spieler-b", [[0, "steht", 1], [58, "staunt", 0, 2], [156, "kopf", 0, 2]], f, 196, 776);
  },
};

/* ---- 392 Zwei Trainer ----------------------------------------------------
   Links ruft es vor, rechts zurück. Die Spielerin läuft hin und her, dann dreht sie sich auf der Stelle. Der Ball bleibt liegen. */
const p43trainer = {
  n: 228,
  baue(svg) {
    let g = ""; for (let i = 0; i < 9; i++) g += tanne(60 + i * 235 + 50 * zufall(i + 61), 474, 200 + 90 * zufall(i + 70));
    g += bande(-20, 1960, 560, 96, 240) + rasen("p43trainer-r", 560, 1080, -100, 2100, 200, 0) + strich("M0,560H1920");
    g += vieleck([[0, 612], [1920, 612], [1920, 626], [0, 626]], PAPIER, 3) + `<ellipse cx="960" cy="1000" rx="640" ry="196" fill="none" stroke="${INK}" stroke-width="19"/><ellipse cx="960" cy="1000" rx="640" ry="196" fill="none" stroke="${PAPIER}" stroke-width="13"/>`;
    svg.innerHTML = grund("p43trainer-r", g);
    this.rille = neu(svg, ""); this.li = neu(svg, ""); this.re = neu(svg, ""); this.fi = neu(svg, ""); this.kopf = neu(svg, ""); this.ba = neu(svg, ball(33, GRUEN)); schiebe(this.ba, 1110, 868, " rotate(14)"); this.bl = neu(svg, ""); this.br = neu(svg, "");
  },
  zeige(f) {
    const Z = 2.3, rufL = [14, 62, 100, 128], rufR = [36, 82, 114, 142], letzter = l => l.filter(q => q <= f).pop();
    const X = spur(f, [[18, 960], [38, 1160], [40, 1160], [62, 850], [64, 850], [82, 1050], [84, 1050], [98, 960]]), weit = spur(f, [[18, 0], [38, 200], [40, 200], [62, 510], [64, 510], [82, 710], [84, 710], [98, 800]]), y = 806;
    const rechts = f < 39 || f >= 63 && f < 83; let n, i;
    if (f < 18) [n, i] = ["steht", 0]; else if (f < 98) [n, i] = [rechts ? "geht90" : "geht270", laufBild(weit, Z)];
    else if (f < 164) { const t = f - 98; n = "rund"; i = ganz(Math.floor(6 + t * 0.16 + t * t * 0.0065), 8); if (f > 150) i = ganz(Math.floor(6 + 52 * 0.16 + 52 * 52 * 0.0065 + (f - 150) * 0.45), 8); }
    else [n, i] = haltung([[164, "wankt", 0, 1.5], [192, "ratlos", 0, 2]], f);
    setze(this.fi, figur("p43-dreht", n, i)); schiebe(this.fi, X, y);
    // ausgetretene Rille unter den Füßen, sie wächst mit den Drehungen
    const r = weg(f, 104, 60), q = spur(f, [[18, 0], [98, 0.6]]); let s = q ? strich(`M${r1(960 - 110 * q)},${y + 16}H${r1(960 + 200 * q)}`, 3) : "";
    if (f >= 98) for (let j = 0; j < 3; j++) { const rx = (58 + j * 26) * mische(0.5, 1, r), l = Math.PI * rx * 1.3; s += `<ellipse cx="960" cy="${y + 12}" rx="${r1(rx)}" ry="${r1(rx * 0.26)}" fill="${j ? "none" : PAPIER}" stroke="${INK}" stroke-width="${3 + j % 2}" stroke-dasharray="${r1(l * 0.55)} ${r1(l * 0.12)}" stroke-dashoffset="${r1(-Math.min(f, 164) * (9 + j * 3))}"/>`; }
    setze(this.rille, s);
    // Drehstriche neben dem Körper, danach Sterne um den Kopf
    let k = ""; if (f >= 112 && f < 164) for (const [h, l] of [[-250, 150], [-160, 170], [-70, 150]]) { const o = ganz(f * 23 + h, 60); k += strich(`M${r1(X - l + 10)},${y + h + o * 0.1}q${l - 10},${46} ${2 * l - 20},0`, 3.4); }
    if (f >= 164) for (let j = 0; j < 3; j++) { const a = Math.min(f, 216) * 0.13 + j * PI2 / 3, sx = X + 118 * Math.cos(a), sy = y - 408 + 24 * Math.sin(a), p = []; for (let m = 0; m < 10; m++) { const rr = m % 2 ? 8 : 20, w = m * Math.PI / 5 - Math.PI / 2; p.push([sx + rr * Math.cos(w), sy + rr * Math.sin(w)]); } k += vieleck(p, WEISS, 3.4); }
    setze(this.kopf, k);
    // Trainer und ihre Rufe: ein Pfeil in der Blase, er stößt bei jedem Ruf an
    for (const [g, b, l, key, x, bx, vz] of [[this.li, this.bl, rufL, "l", 265, 500, 1], [this.re, this.br, rufR, "r", 1655, 1420, -1]]) {
      const a = letzter(l), t = a === undefined ? 0 : f - a;
      setze(g, a === undefined ? figur("p43-trainer-" + key, "ruhig") : figur("p43-trainer-" + key, "ruft", l[0] === a ? t / 2 : 9)); schiebe(g, x + vz * (a === undefined ? 0 : huepf(f, a, 10, 14)), 828);
      zeig(b, a !== undefined); if (a === undefined) continue;
      const s0 = l[0] === a ? weg(f, a, 9) : 1 + 0.14 * Math.sin(Math.PI * anteil(f, a, 9)), w = 14 * Math.sin(Math.PI * anteil(f, a, 9)) * vz;
      setze(b, `<path d="${vz > 0 ? "M-150,-88H150V78H-40L-128,140L-96,78H-150Z" : "M-150,-88H150V78H96L128,140L40,78H-150Z"}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><g transform="translate(${r1(w)} -5) scale(${vz} 1)"><polygon points="-100,-19 14,-19 14,-56 104,0 14,56 14,19 -100,19"/></g>`);
      schiebe(b, bx, 270, ` translate(${-vz * 128} 140) scale(${s0.toFixed(3)}) translate(${vz * 128} -140)`);
    }
  },
};

/* ---- 425 Wippe -----------------------------------------------------------
   Links liegt ein Berg Akten, rechts hängt eine Person in der Luft. Zwei steigen dazu, die Wippe kippt, der Berg rutscht ab. */
const akte = (b, h) => rechteck(-b / 2, -h, b, h) + strich(`M${-b / 2 + 14},${-h}V0M${-b / 2 + 26},${-h * 0.68}H${b / 2 - 16}M${-b / 2 + 26},${-h * 0.34}H${b / 2 - 34}`, 3);
const p43wippe = {
  n: 232,
  baue(svg) {
    let g = "";
    // Spielplatz: Zaun, Bäume, Klettergerüst
    for (let i = 0; i < 6; i++) g += tanne(120 + i * 350 + 70 * zufall(i + 91), 640, 300 + 110 * zufall(i + 97));
    for (let i = 0; i < 40; i++) g += vieleck([[i * 50 - 10, 640], [i * 50 - 10, 548], [i * 50 + 8, 526], [i * 50 + 26, 548], [i * 50 + 26, 640]], WEISS, 3); g += rechteck(-20, 566, 1960, 13, WEISS, 3) + rechteck(-20, 612, 1960, 13, WEISS, 3);
    g += `<rect y="640" width="${W}" height="440" fill="${WEISS}"/>` + strich("M0,640H1920") + `<polygon points="150,720 1770,720 1900,960 20,960" fill="url(#p43wippe-r)" stroke="${INK}" stroke-width="3.8"/>` + halme(26, 30, 1890, 990, 1060, 5) + halme(12, 30, 1890, 665, 705, 25);
    svg.innerHTML = grund("p43wippe-r", g);
    this.bock = neu(svg, vieleck([[900, 826], [950, 626], [970, 626], [1020, 826]]) + strich("M916,762H1004", 3.4));
    this.br = neu(svg, ""); this.akten = []; this.a = neu(svg, ""); this.b = neu(svg, ""); this.c = neu(svg, "");
    // Aktenberg auf dem linken Ende: Ort auf dem Brett (längs, Höhe), danach Ort auf dem Boden
    const reihen = [[-690, 4], [-690 + 24, 4], [-690 + 60, 3], [-690 + 84, 3], [-690 + 130, 2], [-690 + 150, 2], [-690 + 205, 1]], ziel = [[110, 0], [225, 0], [340, 0], [455, 0], [570, 0], [168, 1], [282, 1], [398, 1], [512, 1], [225, 2], [340, 2], [455, 2], [282, 3], [398, 3], [690, 0], [340, 4], [110, 1.0], [630, 1], [570, 2]];
    let i = 0; reihen.forEach(([s0, n], r) => { for (let j = 0; j < n; j++, i++) { const z = ziel[i % ziel.length]; this.akten.push({ g: neu(svg, akte(106, 54)), s: s0 + 53 + j * 110, h: r * 56, x: z[0] + 10 * zufall(i), y: 846 - z[1] * 55, w: (zufall(i + 40) - 0.5) * 14, r }); } });
  },
  winkel(f) {                                                     // Neigung des Bretts in Grad, negativ: rechts oben
    const A = 16.2, wackelt = t => t < 0 ? 0 : 3.4 * Math.exp(-t / 9) * Math.sin(t * 0.55);
    if (f < 124) return -A + Math.max(0, wackelt(f - 80)) + (f < 80 ? 0.5 * (1 + Math.sin(f * 0.16)) * 0.6 : 0);
    const u = anteil(f, 124, 15); return u < 1 ? -A + 2 * A * u * u : A - Math.abs(huepf(f, 139, 9, 2.6)) - Math.abs(huepf(f, 148, 6, 0.8));
  },
  zeige(f) {
    const w = this.winkel(f) * Math.PI / 180, c = Math.cos(w), s = Math.sin(w), P = (l, h) => [960 + l * c + h * s, 620 + l * s - h * c], grad = w * 57.3;
    setze(this.br, vieleck([P(-730, 13), P(730, 13), P(730, -13), P(-730, -13)]) + [-1, 1].map(v => strich(linie(P(v * 572, 13), P(v * 572, 74)), 9)).slice(1).join("") + kreis(960, 620, 15));
    // Wer sitzt
    const [ax, ay] = P(640, 13); stell(this.a, "p43-wippe-a", [[0, "haengt", 0, 3], [30, "haengt", 10, 3], [45, "haengt", 0, 3], [80, "staunt"], [88, "haengt", 0, 3], [122, "staunt"], [156, "jubelt", 0, 2]], f, ax, ay + 56, ` rotate(${r1(grad * 0.6)} 0 -56)`);
    // Zwei kommen von rechts, greifen das Brett, ziehen sich hoch und stehen auf
    for (const [g, key, ab, spr, land, l, x1] of [[this.b, "b", 10, 56, 80, 170, 1165], [this.c, "c", 38, 92, 116, 360, 1350]]) {
      const x0 = 2060, bodenY = 832, k = "p43-wippe-" + key, [hx, hy] = P(l - 34, 13);
      if (f < spr) {
        const x = mische(x0, x1, anteil(f, ab, spr - 5 - ab)); let [n, i] = haltung([[0, "geht"], [spr - 5, "hockt", 0, 2]], f); if (n === "geht") i = gehBild(x0 - x, 1.8 * 1.35); setze(g, figur(k, n, i)); schiebe(g, x, bodenY);
      } else if (f < land) {
        const t = anteil(f, spr, 5), i = klemm((f - spr - 5) / 1.2, 0, 15), [gx, gy] = griff("wippe", i);
        setze(g, figur(k, "steigt", i)); schiebe(g, mische(x1, hx - gx, t), mische(bodenY, hy - gy, t) - 4 * 12 * t * (1 - t));
      } else {
        const [gx, gy] = griff("wippe", 15), lx = l - 34 - gx, [fx, fy] = P(lx, 13), zu = weg(f, land, 5);
        stell(g, k, [[land, "steht", 0, 2], [122, "schwankt"], [146, "landet", 3], [160 + (key === "c" ? 6 : 0), "jubelt", 0, 2]], f, mische(hx - gx, fx, zu), mische(hy - gy, fy - 14, zu), ` rotate(${r1(grad * 0.35)})`);
      }
    }
    // Akten: liegen auf, dann vom hochschnellenden Ende geworfen; jede in eigenem Bogen
    const T = 135;
    this.akten.forEach((k, i) => {
      const ruckel = f >= 80 && f < 102 ? huepf(f, 80 + k.r, 8, 5) : 0, start = T + (6 - k.r) * 0.72;
      if (f < start) { const [x, y] = P(k.s, 13 + k.h + ruckel); schiebe(k.g, x, y, ` rotate(${r1(grad)})`); return; }
      const w0 = this.winkel(start) * Math.PI / 180, x0 = 960 + k.s * Math.cos(w0) + (13 + k.h) * Math.sin(w0), y0 = 620 + k.s * Math.sin(w0) - (13 + k.h) * Math.cos(w0), G = 1.9, vy = -13 - 3 * zufall(i + 7), t = f - start;
      const lang = (-vy + Math.sqrt(vy * vy + 2 * G * Math.max(k.y - y0, 1))) / G, u = Math.min(t / lang, 1), nach = u < 1 ? 0 : huepf(f, start + lang, 6, 9);
      schiebe(k.g, mische(x0, k.x, u), u < 1 ? y0 + vy * t + G * t * t / 2 : k.y - nach, ` rotate(${r1(mische(w0 * 57.3, k.w - 360 * (zufall(i + 3) > 0.5 ? 1 : 0), u))} 0 -27)`);
    });
  },
};

/* ---- 426 Schaukel --------------------------------------------------------
   Drei kräftige Schübe gegen den Schwung bremsen nur. Dann ein kleiner im Umkehrpunkt, und die Schaukel schwingt. */
const p43schaukel = {
  n: 258,
  baue(svg) {
    let g = ""; for (let i = 0; i < 7; i++) g += tanne(60 + i * 300 + 60 * zufall(i + 121), 650, 280 + 130 * zufall(i + 127));
    g += `<rect y="650" width="${W}" height="430" fill="${WEISS}"/>` + strich("M0,650H1920") + `<polygon points="560,742 1660,742 1790,960 430,960" fill="url(#p43schaukel-r)" stroke="${INK}" stroke-width="3.8"/>` + halme(22, 30, 1890, 990, 1060, 7) + halme(14, 30, 420, 690, 900, 35) + halme(6, 1800, 1900, 690, 900, 38);
    // Rutsche hinten rechts
    g += vieleck([[1560, 640], [1586, 360], [1604, 360], [1578, 640]]) + vieleck([[1640, 640], [1640, 360], [1658, 360], [1658, 640]]) + [0, 1, 2, 3, 4].map(i => rechteck(1580 - i * 4 + 6, 400 + i * 48, 62 + i * 3, 10, WEISS, 3)).join("") + rechteck(1572, 346, 100, 16) + vieleck([[1658, 350], [1850, 610], [1905, 610], [1905, 634], [1836, 634], [1646, 374]]);
    // Gerüst: hinteres Bein, Balken, vorderes Bein
    const bein = (o) => vieleck([[1066 + o, 118], [1094 + o, 118], [820 + o * 2.2, 826 + o], [790 + o * 2.2, 826 + o]]) + vieleck([[1066 + o, 118], [1094 + o, 118], [1370 + o * 2.2, 826 + o], [1340 + o * 2.2, 826 + o]]);
    g += bein(-22) + bein(22) + rechteck(1040, 96, 80, 30) ;
    svg.innerHTML = grund("p43schaukel-r", g);
    this.seil = neu(svg, ""); this.fi = neu(svg, ""); this.fb = neu(this.fi, ""); this.vs = neu(this.fi, ""); this.hand = neu(this.fi, `<clipPath id="p43schaukel-h"><circle cx="96" cy="-186" r="34"/></clipPath><g clip-path="url(#p43schaukel-h)"></g>`); this.an = neu(svg, ""); this.zei = neu(svg, "");
  },
  winkel(f) {                                                    // Grad, positiv: nach rechts, weg vom Anschubser
    if (f < 126) { const t = f % 42; return t < 26 ? 9 * Math.sin(t / 26 * Math.PI * 1.62) : (t < 28 ? mische(-7.5, 3, (t - 26) / 2) : 3.4 * Math.exp(-(t - 28) / 5) * Math.cos((t - 28) * 1.15)); }
    if (f < 162) return -8 * (1 - Math.cos((f - 126) / 36 * Math.PI)) / 2;
    const t = Math.min(f, 246) - 162; return -mische(8, 36, Math.pow(anteil(t, 0, 84), 1.5)) * Math.cos(t / 56 * PI2);
  },
  zeige(f) {
    const w = this.winkel(f), a = w * Math.PI / 180, L = 604, px = 1080, py = 112;
    const v = (this.winkel(f + 1) - this.winkel(f - 1)) / 2, t = f % 42, stoss = f < 126 && t >= 26;
    // Bild der Sitzenden: im Schwung nach vorn Beine strecken, zurück anziehen
    let n, i; if (f < 126) { n = stoss && t < 38 ? "ruck" : "lahm"; i = n === "ruck" ? (t < 34 ? (t - 26) : 2 - (t - 34) / 2) : klemm(2 + w / 4, 0, 4); } else if (f < 164) { n = "lahm"; i = klemm(2 + w / 4, 0, 4); } else { n = "schwung"; i = klemm(4 + (f < 246 ? v * 2.2 : 0) + w / 9, 0, 8); }
    setze(this.fb, figur("p43-schaukel", n, i)); const hb = this.hand.lastElementChild; setze(hb, this.fb.innerHTML); hb.alt = this.fb.alt;
    // Brett bei (0, -74) im Bild der Figur; alles hängt am Balken
    const HX = 92; schiebe(this.fi, px, py, ` rotate(${r1(-w)}) translate(${-HX} ${L + 74})`);
    const bieg = stoss ? 16 * Math.exp(-(t - 26) / 5) * Math.sin((t - 26) * 1.3) : 0;
    setze(this.vs, vieleck([[-52, -72], [HX + 16, -72], [HX + 16, -58], [-52, -58]]) + strich(`M${HX},${-L - 74}Q${r1(HX + bieg)},${-L / 2 - 74} ${HX},-62`, 6));
    // Anschubsen
    // Rücken der Sitzenden: dort liegen die Hände beim Schub, der Fußpunkt folgt daraus
    const ruecken = wi => { const b = -wi * Math.PI / 180, u = -HX - 38, v = L + 74 - 124; return [px + u * Math.cos(b) - v * Math.sin(b), py + u * Math.sin(b) + v * Math.cos(b)]; };
    const fest = ruecken(-7.5)[0] - griff("stoss", 2)[0], stups = klemm((f - 154) / 1.4, 0, 10), A = [];
    const x = f < 126 ? fest - 14 * (stoss ? 1 - Math.exp(-(t - 26) / 4) : 0) * (t < 38 ? 1 : (42 - t) / 4) : f < 154 ? fest : f < 170 ? mische(fest, ruecken(w)[0] - griff("stups", stups)[0], weg(f, 154, 5)) : mische(ruecken(this.winkel(169))[0] - griff("stups", 10)[0], 470, weg(f, 180, 32));
    for (let k = 0; k < 3; k++) { const o = k * 42; A.push([o, "wartet"], [o + 23, "stoesst", 0, 1.3], [o + 27, "prallt", 0, 1.5], [o + 37, "zurueck", 3, 1.5]); }
    A.push([126, "kratzt", 0, 2], [142, "guckt", 0, 2], [154, "tippt", 0, 1.4], [170, "laesst", 0, 2], [180, "geht"], [212, "froh", 0, 2]);
    let [m, j] = haltung(A, f); if (m === "geht") { m = "vor"; j = gehBild(x - 470, 2.3 * 1.2); } setze(this.an, figur("p43-anschub", m, j)); schiebe(this.an, x, 830);
    // Wucht der falschen Schübe als Zacken, der richtige als ein kleiner Strichkranz
    let s = ""; const [zx, zy] = ruecken(w); if (stoss && t < 32) { const q = 1 + (t - 26) * 0.05, p = []; for (let k = 0; k < 14; k++) { const r = k % 2 ? 26 : 62, b = k * PI2 / 14; p.push([zx - 8 + r * q * Math.cos(b), zy + r * q * Math.sin(b)]); } s = vieleck(p, WEISS, 4.4); }
    if (f >= 162 && f < 174) { const q = f - 162, [zx, zy] = ruecken(this.winkel(162)); for (let k = 0; k < 6; k++) { const b = k * PI2 / 6 + 0.3; s += strich(linie([zx + (34 + q * 3) * Math.cos(b), zy + (34 + q * 3) * Math.sin(b)], [zx + (50 + q * 3.6) * Math.cos(b), zy + (50 + q * 3.6) * Math.sin(b)]), 6, INK); } }
    setze(this.zei, s);
  },
};

/* ---- 427 Schach gegen sich selbst ----------------------------------------
   Ein Zug, um den Tisch laufen, der Gegenzug, zurück, der nächste Zug: gewonnen. Gegenüber steht niemand. */
const FIGUREN = {
  turm: "M-28,0H28V-14H20L17,-72H-17L-20,-14H-28ZM-25,-72H25V-104H13V-94H6V-104H-6V-94H-13V-104H-25Z",
  dame: "M-30,0H30V-14H20L11,-84H-11L-20,-14H-30ZM-18,-84H18V-94H-18ZM-20,-94L-30,-134L-13,-114L0,-142L13,-114L30,-134L20,-94Z",
  koenig: "M-32,0H32V-14H22L13,-94H-13L-22,-14H-32ZM-21,-94H21V-105H-21ZM-19,-105L-27,-140H27L19,-105ZM-5,-140V-150H-15V-160H-5V-172H5V-160H15V-150H5V-140Z",
};
const stein = (art, dunkel) => `${dunkel ? `<path d="${FIGUREN[art]}" fill="none" stroke="${WEISS}" stroke-width="13" stroke-linejoin="round"/>` : ""}<path d="${FIGUREN[art]}" fill="${dunkel ? INK : WEISS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + (dunkel ? strich({ turm: "M-14,-30H14M-14,-60H14", dame: "M-14,-28H14M-11,-74H11", koenig: "M-16,-28H16M-13,-82H13" }[art], 3, WEISS) : "");
const p43schach = {
  n: 250,
  baue(svg) {
    let g = "";
    // Park: Hecke, Bäume, Laternen
    for (let i = 0; i < 7; i++) g += tanne(90 + i * 300 + 50 * zufall(i + 151), 610, 330 + 120 * zufall(i + 157));
    g += rechteck(-20, 520, 1960, 100, "url(#p43schach-r)") + `<rect y="620" width="${W}" height="460" fill="${WEISS}"/>` + strich("M0,620H1920");
    for (let i = 0; i < 5; i++) g += strich(`M0,${680 + i * i * 14 + i * 40}H1920`, 1.8); for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) { const y0 = i ? 680 + (i - 1) ** 2 * 14 + (i - 1) * 40 : 620, y1 = 680 + i * i * 14 + i * 40, x = j * 240 + (i % 2) * 120 - 60; g += strich(linie([960 + (x - 960) * (1 + (y0 - 620) / 900), y0], [960 + (x - 960) * (1 + (y1 - 620) / 900), y1]), 1.8); }
    svg.innerHTML = grund("p43schach-r", g);
    this.fi = neu(svg, "");
    // Tisch mit Brett in Schrägsicht: Feld (s, r), s 0..8 nach rechts, r 0..5 nach vorn
    const F = this.F = (s, r) => [mische(735, 1185, s / 6) + (s / 6 - 0.5) * r * 24, 584 + r * 26];
    let t = rechteck(700, 750, 30, 150) + rechteck(1190, 750, 30, 150) + vieleck([[690, 562], [1230, 562], [1284, 734], [636, 734]]) + rechteck(636, 734, 648, 28);
    for (let r = 0; r < 5; r++) for (let s = 0; s < 6; s++) t += `<polygon points="${ecken([F(s, r), F(s + 1, r), F(s + 1, r + 1), F(s, r + 1)])}" fill="${(r + s) % 2 ? "url(#p43schach-r)" : WEISS}" stroke="${INK}" stroke-width="1.8"/>`;
    t += strich(linie(F(0, 0), F(6, 0), F(6, 5), F(0, 5)) + "Z", 4);
    this.ti = neu(svg, t); this.br = neu(svg, "");
    // [Art, dunkel, Feld, Reihe]
    this.steine = [["koenig", 0, 1.5, 0.3], ["turm", 0, 0.5, 0.9], ["dame", 0, 0.6, 3.9], ["turm", 1, 5.4, 2.4], ["koenig", 1, 3.15, 3.9]].map(([a, d, s, r]) => ({ a, d, s, r, g: neu(this.br, stein(a, d)) }));
  },
  zeige(f) {
    const Z = 2.6, LX = 532, RX = 1388, y = 812;
    // Wo die Figur steht: links, hinter dem Tisch herum nach rechts, zurück
    const x = f < 86 ? mische(LX, RX, anteil(f, 42, 40)) : mische(RX, LX, anteil(f, 112, 34)), hin = f < 86 ? anteil(f, 42, 40) : anteil(f, 112, 34), tief = y - 46 * Math.sin(hin * Math.PI);
    let [n, i] = haltung([[0, "denktL"], [10, "nimmtL", 0, 1.5], [20, "setztL", 0, 1.8], [32, "weichtL", 0, 1.6], [42, "rechts"], [82, "denktR"], [84, "nimmtR", 0, 1.3], [92, "setztR", 0, 1.6], [103, "weichtR", 0, 1.5], [112, "links"], [146, "denktL"], [148, "nimmtL", 0, 1.3], [156, "setztL", 0, 1.8], [170, "baff", 0, 2], [182, "jubelt", 0, 2], [208, "sinkt", 0, 2], [226, "zuckt", 0, 2]], f);
    if (n === "rechts" || n === "links") i = laufBild(Math.abs(x - (n === "rechts" ? LX : RX)), Z);
    const hop = f >= 190 && f < 208 ? 26 * Math.abs(Math.sin((f - 190) / 18 * Math.PI * 2)) : 0;
    // Züge: Die Hand führt die Figur, der Fußpunkt der Person folgt daraus. [Hand ab, Zug ab, Zug bis, zurück bis, Figur, Feld davor, danach, Hand]
    const DS = [0.6, 1.3, 2.05], TS = [5.4, 4.45], k = anteil(f, 170, 13), kipp = k * k * 88 - (f > 183 ? huepf(f, 183, 7, 7) : 0), jetzt = [DS[0], TS[0]];
    let fx = x; this.lupf = null;
    for (const [ab, an, zu, weg_, was, s0, s1, h] of [[10, 20, 30, 42, 0, DS[0], DS[1], "L"], [84, 92, 101, 112, 1, TS[0], TS[1], "R"], [148, 156, 167, 182, 0, DS[1], DS[2], "L"]]) {
      const e = weg(f, an, zu - an), s = mische(s0, s1, e), r = was ? 2.4 : 3.9; if (f >= an) jetzt[was] = s;
      if (f < ab || f >= weg_) continue;
      const haelt = f < an ? griff("nimmt" + h, 5) : griff("setzt" + h, (f - an) / (h === "L" ? 1.8 : 1.6)), ziel = this.F(s, r + 0.35)[0] - haelt[0] + (was ? 36 : -42);
      fx = f < an ? mische(x, ziel, weg(f, ab, an - ab)) : mische(ziel, x, weg(f, zu + 2, weg_ - zu - 2));
      this.lupf = [was, f < zu ? 20 * Math.sin(Math.PI * anteil(f, an, zu - an)) : 0, f >= an - 3 && f < zu + 3];
    }
    setze(this.fi, figur("p43-schach", n, i)); schiebe(this.fi, fx, tief - hop);
    this.steine.forEach((q, j) => {
      let s = q.s, r = q.r, hoch = 0, dreh = 0;
      if (j === 2) { s = jetzt[0]; if (this.lupf && !this.lupf[0]) hoch = this.lupf[1]; }
      if (j === 3) { s = jetzt[1]; if (this.lupf && this.lupf[0]) hoch = this.lupf[1]; }
      if (j === 4) dreh = kipp;
      const [px, py] = this.F(s, r + 0.35); schiebe(q.g, px, py - hoch, ` rotate(${r1(dreh)} 28 0)`); q.o = py;
      if (j === 2) { const p = q.g.firstElementChild, c = f >= 168 ? GRUEN : WEISS; if (p.getAttribute("fill") !== c) p.setAttribute("fill", c); }
    });
    const held = this.lupf && this.lupf[2] ? this.steine[this.lupf[0] ? 3 : 2] : null; if (!this.oben) this.oben = neu(this.br.parentNode, ""); if (held && held.g.parentNode !== this.oben) this.oben.append(held.g);
    this.steine.filter(q => q !== held).sort((a, b) => a.o - b.o).forEach((q, j) => { if (this.br.children[j] !== q.g) this.br.insertBefore(q.g, this.br.children[j]); });
    // Neben dem Tisch reicht der Arm über Brett und Figuren, dahinter verdeckt der Tisch die Person
    const vorn = n !== "rechts" && n !== "links"; if (vorn ? this.br.nextSibling !== this.fi : this.fi.nextSibling !== this.ti) this.ti.parentNode.insertBefore(this.fi, vorn ? this.br.nextSibling : this.ti);
    // Aufschlag des Königs
    if (!this.auf) this.auf = neu(this.br.parentNode, "");
    const [ax, ay] = this.F(5.5, 4); setze(this.auf, f >= 182 && f < 192 ? [-50, -10, 30].map(w => `<g transform="translate(${r1(ax + 20)} ${r1(ay - 20)}) rotate(${w})">${strich(`M${40 + (f - 182) * 4},0h26`, 5)}</g>`).join("") : "");
  },
};

/* ---- 428 Papierdrachen ---------------------------------------------------
   Losgelassen trudelt der Drachen zu Boden. Erst als jemand die Schnur hält, steigt er. */
const p43drachen = {
  n: 228,
  baue(svg) {
    let g = wolke(1480, 150, 1.2) + wolke(300, 120, 0.9);
    g += `<path d="M-20,646Q420,500 900,610T1940,556V1110H-20Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.8"/><path d="M-20,723Q600,640 1200,700T1940,690V1110H-20Z" fill="url(#p43drachen-r)" stroke="${INK}" stroke-width="3.8"/><path d="M-20,802Q700,740 1940,791V1110H-20Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.8"/>`;
    g += tanne(110, 640, 190) + tanne(1700, 590, 220) + tanne(1800, 586, 170) + tanne(1010, 632, 150);
    svg.innerHTML = grund("p43drachen-r", g); this.gras = neu(svg, ""); this.wind = neu(svg, ""); this.sch = neu(svg, ""); this.a = neu(svg, ""); this.dr = neu(svg, ""); this.b = neu(svg, ""); this.ro = neu(svg, "");
    let gr = []; for (let i = 0; i < 34; i++) gr.push([40 + 1850 * zufall(i + 211), 860 + 190 * zufall(i + 251)]); this.halm = gr;
  },
  zeige(f) {
    const AX = 430, BX = f < 90 ? mische(2010, 1330, anteil(f, 26, 62)) : 1330 + 40 * weg(f, 118, 10), y = 846;
    stell(this.a, "p43-drachen-a", [[0, "haelt"], [16, "laesst", 0, 2], [44, "schaut", 0, 2], [138, "hoch", 0, 2], [182, "jubelt", 0, 2]], f, AX, y);
    let [n, i] = haltung([[0, "geht"], [88, "buecktsich", 0, 2], [100, "hebtauf", 0, 2], [114, "zieht", 0, 2], [172, "haelt", 0, 2]], f); if (n === "geht") i = gehBild(2010 - BX, 2.0 * 1.15);
    setze(this.b, figur("p43-drachen-b", n, i)); schiebe(this.b, BX, y);
    // Drachen: in den Händen, trudelt in Schleifen, liegt, steigt am Zug der Schnur
    let x, yy, w;
    if (f < 18) [x, yy, w] = [AX + 118, 486 + 3 * Math.sin(f * 0.5), 14 + 3 * Math.sin(f * 0.6)];
    else if (f < 80) { const u = (f - 18) / 62; x = AX + 118 + 330 * u - 105 * Math.sin(u * Math.PI * 3) * (1 - u * 0.45); yy = 486 - 170 * Math.sin(Math.min(u * 3.4, 1) * Math.PI) * (u < 0.294 ? 1 : 0) + 330 * Math.max(0, (u - 0.2) / 0.8) ** 1.7; w = 14 + 620 * u ** 1.25; }
    else if (f < 122) { [x, yy, w] = [AX + 448, 816, 634]; }
    else { const u = weg(f, 122, 52), v = anteil(f, 122, 52); x = mische(AX + 448, 800, u) + 60 * Math.sin(v * Math.PI * 2) * (1 - v) + 14 * Math.sin((f - 122) * 0.11) * v; yy = mische(816, 250, u) + 12 * Math.sin((f - 122) * 0.17) * v; w = mische(634, 720 + 22, weg(f, 122, 18)) + 7 * Math.sin((f - 122) * 0.15) * v; }
    const flach = f >= 76 && f < 122 ? mische(1, 0.42, anteil(f, 76, 5)) : f >= 122 ? mische(0.42, 1, anteil(f, 122, 9)) : 1;
    // Schwanz: eine Welle hinter der unteren Spitze
    const wr = w * Math.PI / 180, P = (a, b) => [x + a * Math.cos(wr) - b * Math.sin(wr), yy + (a * Math.sin(wr) + b * Math.cos(wr)) * flach], s0 = P(0, 138), sw = [s0], zug = f >= 122 ? [-0.55, 1] : f < 18 ? [-0.35, 1] : f < 80 ? [mische(-0.35, Math.sin(wr) * 0.4 + 0.3, weg(f, 18, 14)) - 0.9 * Math.sin(Math.PI * weg(f, 18, 14)), mische(1, -1 + 0.7 * anteil(f, 18, 62), weg(f, 18, 14))] : null;
    let sch = ""; for (let j = 1; j <= 9; j++) { if (zug) { const l = Math.hypot(...zug), q = 13 * Math.sin(j * 0.95 - f * 0.45) * Math.min(j / 3, 1); sw.push([s0[0] + zug[0] / l * j * 24 + q * zug[1] / l, s0[1] + zug[1] / l * j * 24 - q * zug[0] / l]); } else sw.push([s0[0] - j * 21, 838 + 9 * Math.sin(j * 1.3)]); }
    for (let j = 1; j < sw.length; j++) sw[j][1] = Math.min(sw[j][1], 862);
    sch += strich(kurve(sw), 3.8); for (const j of [3, 5, 7, 9]) { const q = sw[j], v = [q[0] - sw[j - 1][0], q[1] - sw[j - 1][1]], b = Math.atan2(v[1], v[0]) * 57.3; sch += `<g transform="translate(${r1(q[0])} ${r1(q[1])}) rotate(${r1(b)})">${vieleck([[0, 0], [-11, -19], [11, -19]], INK, 2)}${vieleck([[0, 0], [-11, 19], [11, 19]], INK, 2)}</g>`; }
    const k = [P(0, -112), P(84, -22), P(0, 138), P(-84, -22)], m = P(0, -22);
    setze(this.dr, sch + vieleck(k, WEISS, 5) + `<polygon points="${ecken([k[0], k[1], m])}" fill="url(#p43drachen-r)"/><polygon points="${ecken([k[2], k[3], m])}" fill="url(#p43drachen-r)"/>` + strich(linie(k[0], k[2]) + linie(k[1], k[3]), 3.4) + vieleck(k, "none", 5));
    // Rolle mit der Schnur: liegt grün im Gras, dann in der Hand
    const ge = f < 98 ? null : griff("drachen-" + n, i), hb = ge && [mische(1202, BX + ge[0] - 14, weg(f, 98, 4)), mische(y - 6, y + ge[1], weg(f, 98, 4))], R = hb || [1202, y - 6];
    setze(this.ro, `<g transform="translate(${r1(R[0])} ${r1(R[1])}) rotate(${hb ? -18 : 0})">${rechteck(-36, -5, 72, 10, WEISS, 3.4)}${rechteck(-19, -17, 38, 34, GRUEN, 4)}${strich("M-8,-17V17M3,-17V17", 2.4)}</g>`);
    const v = weg(f, 112, 14); let d;
    if (f < 104) { const p = [m]; for (let j = 1; j < 8; j++) p.push([mische(m[0], R[0], j / 8) + (j % 2 ? 26 : -26) * (f < 80 ? 0.6 : 1), Math.min(858, mische(m[1], y + 4, Math.min(1, (j / 8) * 2.4)) + (j % 2 ? 9 : -4))]); p.push(R); d = kurve(p); }
    else { const durch = mische(120, 34, v), mx = (m[0] + R[0]) / 2, my = Math.min((m[1] + R[1]) / 2 + durch, 852); d = `M${r1(m[0])},${r1(m[1])}Q${r1(mx)},${r1(my)} ${r1(R[0])},${r1(R[1])}`; }
    setze(this.sch, strich(d, 3));
    // Wind von rechts nach links, das Gras legt sich mit
    let s = ""; for (let j = 0; j < 5; j++) { const q = ganz(f * (15 + j * 2) + j * 470, 2500), wx = 2150 - q, wy = 200 + j * 88 + 20 * Math.sin(q * 0.004 + j); s += strich(`M${r1(wx)},${r1(wy)}q-50,-16 -100,0t-100,0${j % 2 ? "q-34,-2 -30,-26q8,-18 24,-8" : ""}`, 3); } setze(this.wind, s);
    let h = ""; this.halm.forEach(([hx, hy], j) => { const b = 13 + 5 * Math.sin(f * 0.25 + hx * 0.01); h += `M${r1(hx)},${r1(hy)}q-2,-14 ${r1(-b)},-22m${r1(b + 9)},22q0,-10 ${r1(-b * 0.7)},-17`; }); setze(this.gras, strich(h, 2.6));
  },
};

/* ---- 429 Trockenschwimmen ------------------------------------------------
   Drei liegen auf Hockern und üben die Armzüge. Das Bild fährt auf: Zehn Schritte weiter liegt der See. */
const p43schwimmen = {
  n: 216,
  baue(svg) {
    let g = ""; for (const [x, h] of [[-250, 330], [-60, 260], [120, 340], [330, 270], [560, 330], [800, 280], [980, 220]]) g += tanne(x, 372, h);
    // Berge hinter dem See, Ufer, Wasser
    g += `<path d="M1000,372L1230,190L1370,292L1560,130L1760,300L1850,240L2100,372Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>` + strich("M1560,130L1530,190L1562,214L1540,262M1230,190L1214,236L1240,256", 3);
    g += `<rect x="-400" y="372" width="2700" height="900" fill="${WEISS}"/>` + strich("M-400,372H2300") + halme(46, -200, 900, 410, 1040, 301);
    g += `<path d="M1230,372Q1090,470 1140,600T1080,820T1150,1080H2300V372Z" fill="url(#p43schwimmen-r)" stroke="${INK}" stroke-width="3.8"/><g></g>`;
    // Steg mit Leiter, grüne Fahne: Baden erlaubt
    g += [[1330, 640], [1500, 640], [1330, 714], [1500, 714]].map(([x, y]) => rechteck(x, y, 14, 70)).join("") + vieleck([[1040, 588], [1560, 588], [1590, 676], [1040, 676]]) + rechteck(1040, 676, 550, 16); for (let x = 1090; x < 1560; x += 50) g += strich(linie([x, 588], [x + (x - 1010) * 0.05, 676]), 2.4);
    g += strich("M1548,560q0,-34 26,-34t26,34V770M1604,560q0,-34 26,-34t26,34V770M1600,640h56M1600,680h56M1600,720h56", 7) + strich("M1096,600V330", 8) + `<g></g>`;
    // zehn Trittsteine
    for (let i = 0; i < 10; i++) { const x = 752 + i * 28, y = 712 - i * 4 + (i % 2 ? 22 : -6); g += `<polygon points="${ecken([[x - 13, y - 5], [x + 9, y - 8], [x + 15, y + 2], [x + 4, y + 8], [x - 12, y + 6]])}" fill="${PAPIER}" stroke="${INK}" stroke-width="3"/>`; }
    svg.innerHTML = grund("p43schwimmen-r", `<g>${g}</g>`); this.w = svg.lastElementChild;
    const G = [...this.w.children].filter(e => e.tagName === "g"); this.wellen = G[0]; this.fahne = G[1];
    const hocker = (x, y) => rechteck(x - 46, y - 104, 13, 108) + rechteck(x + 33, y - 104, 13, 108) + rechteck(x - 40, y - 44, 80, 9, WEISS, 3) + rechteck(x - 62, y - 118, 124, 17);
    this.ort = [[500, 575], [335, 735], [500, 895]]; this.fi = this.ort.map(([x, y]) => { const g = neu(this.w, hocker(0, 0)); schiebe(g, x, y, " scale(1.22)"); return neu(this.w, ""); });
  },
  zeige(f) {
    ["a", "b", "c"].forEach((k, j) => {
      const [x, y] = this.ort[j], halt = [180, 180, 136][j]; let n = "zug", i = ganz(Math.min(f, halt) * 0.6, 18);
      if (j === 2 && f >= 136) { n = "zug"; i = ganz(136 * 0.6, 18); const t = f - 136, rest = (18 - i) / 0.6; if (t < rest) i += t * 0.6; else { n = "schaut"; i = (t - rest) / 2; } }
      else if (f >= halt) { const s = ganz(halt * 0.6, 18), t = f - halt, rest = (18 - s) / 0.6; if (t < rest) i = s + t * 0.6; else i = 0; }
      setze(this.fi[j], figur("p43-schwimmt-" + k, n, i)); schiebe(this.fi[j], x - 128 * 1.22, y - 148 * 1.22 + 2 * Math.sin(Math.min(f, halt) * 0.35 + j), " rotate(90) scale(1.22)");
    });
    let s = ""; for (let r = 0; r < 9; r++) for (let q = 0; q < 6; q++) { const y = 412 + r * r * 5.6 + r * 24, x = 1240 + q * 190 + (r % 2) * 90 + 16 * Math.sin(f * 0.1 + r + q), b = 20 + r * 2.4; if (y > 570 && y < 780 && x < 1690) continue; s += `M${r1(x)},${r1(y)}q${r1(b / 2)},${r1(-b * 0.4)} ${r1(b)},0t${r1(b)},0`; }
    setze(this.wellen, strich(s, 3.4)); const w = 7 * Math.sin(f * 0.24); setze(this.fahne, vieleck([[1100, 332], [1160, 340 + w * 0.5], [1222, 334 + w], [1222, 400 + w], [1160, 404 + w * 0.5], [1100, 398]], GRUEN));
    const e = weg(f, 92, 44); kamera(this.w, mische(440, 960, e), mische(616, 540, e), mische(1.72, 1, e));
  },
};
Object.assign(EFFEKTE, { p43sprint, p43stuhl, p43elf, p43schiri, p43trainer, p43wippe, p43schaukel, p43schach, p43drachen, p43schwimmen });
}
