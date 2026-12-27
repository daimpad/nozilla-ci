/* ============================================================================
   Paket 2: Bildschirm, Fenster, Eingabe. Zehn Entwürfe, Prototyp, nicht Teil des CI.
============================================================================ */
"use strict";
{
const r3 = v => Math.round(v * 1000) / 1000;
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.p2 !== svg) { g.p2 = svg; g.innerHTML = svg; } }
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

const weichU = u => MENSCH.weich(u);
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
/* ---- Leute: eine Person mit Wegen und Haltungen, alles aus f gerechnet (Hilfe dieses Pakets, baut auf MENSCH) ----
   const wer = person({ wer, g, x, y, blick, saat, wege: [{ ab, geh: x2, lauf, takt, schritt, blick }, { ab, dreh: 90, n: 12 }],
                        haltung: [[ab, dauer, {…}], [ab, dauer, (f, p) => ({…})], …] });   wer(f) → Angaben für MENSCH
   Eine Haltung ergänzt die vorige; arme: [a, b] mit null = wie im Gang, undefined = wie zuvor. */
const steh = MENSCH.stand;
const gangdauer = (weite, { g = 3, lauf = false, takt = lauf ? 8 : 13, schritt = lauf ? 30 : 17 } = {}) => (Math.max(1, Math.round(Math.abs(weite) / (schritt * g))) + 1) * takt;
function person({ wer = "", g = 3, x: X0, y: Y0, blick = 0, saat = 1, wege = [], haltung = [], strich = 5 }) {
  return f => {
    let x = X0, y = Y0, b = blick, p = null;
    for (const l of wege) {
      if (f < l.ab) break;
      if (l.geh !== undefined) {
        const z = Array.isArray(l.geh) ? l.geh : [l.geh, y], q = MENSCH.gang(f, { ...l, von: [x, y], bis: z, g });
        if (f < l.ab + q.dauer) { p = q; break; }
        x = z[0]; y = z[1]; b = q.blick;
      } else if (l.dreh !== undefined) {
        const n = l.n || 12, u = (f - l.ab) / n, von = steh(x, y, b, g), nach = steh(x, y, l.dreh, g), d = ((l.dreh - b + 540) % 360) - 180;
        if (u < 1) {                                       // erst der eine Fuß, dann der andere
          const erster = d > 0 ? 1 : 0, beine = [0, 1].map(i => { const v = MENSCH.weich((u - (i === erster ? 0 : .42)) / .58), a = von[i].fuss, e = nach[i].fuss; return { fuss: [mische(a[0], e[0], v), mische(a[1], e[1], v) - 2.2 * g * Math.sin(Math.PI * v)], winkel: 0 }; });
          p = { x, y, blick: b + d * MENSCH.weich(u), beine, arme: [{}, {}], huefte: [0, .5 * Math.sin(Math.PI * u)] }; break;
        }
        b = (l.dreh + 360) % 360;
      }
    }
    p = { arme: [{}, {}], ...(p || { x, y, blick: b, beine: steh(x, y, b, g) }) };
    p = { wer, g, strich, mund: "laecheln", lid: MENSCH.lid(f, saat), kopf: {}, lehne: 0, kruemme: 0, huefte: [0, 0], ...p };
    const frei = p.arme;
    for (const [ab, n, h] of haltung) {
      if (f < ab) break;
      const z = typeof h === "function" ? h(f, p) : h, arme = z.arme ? [0, 1].map(i => z.arme[i] === null ? frei[i] : z.arme[i] || p.arme[i]) : p.arme;
      p = MENSCH.misch(p, { ...p, ...z, arme }, n ? MENSCH.weich((f - ab) / n) : 1);
    }
    return p;
  };
}
/* Haltungen der Hausfigur, je Seite der Arme: [0] links, [1] rechts im Bild. Gesten stehen höchstens 28 Grad gedreht,
   so liegen beide Ellbogen sichtbar außen neben dem Körper. */
const mal = p => MENSCH.zeichne(p);
const HER = 332, HIN = 28;
const ZUCKT = { arme: [{ winkel: [24, 88], hand: "offen" }, { winkel: [24, 88], hand: "offen" }], mund: "schief", brauen: "hoch", huefte: [0, -.8], kopf: { neig: 6 } };
const RUHT = { arme: [{}, {}], mund: "laecheln", brauen: undefined, augen: undefined, huefte: [0, 0], lehne: 0, kopf: { neig: 0 }, seh: [0, 0] };
const BACKEN = (g, s) => ({ arme: [-1, 1].map(i => ({ zu: [(i * 18 + 5 * s) * g, -77 * g], hand: "offen", lage: "vorn" })) });

/* ---- 1 Rückgängig ------------------------------------------------------ */
const rueckgaengig = {
  n: 192, varianten: { tisch: "Am Tisch", hase: "Mit Hase daneben" },
  baue(svg, v) {
    this.hase = v === "hase";
    const s = this.s = MASS["p2-tisch"].s, E = 4.5;
    svg.innerHTML = `<defs>${RASTER("p2r-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(-190 70)">${szene("p2-tisch", "p2r")}</g><g></g><g></g>`;
    svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    this.taste = svg.children[3]; this.hand = svg.children[4]; this.E = E;
    const w = weltIn(svg);
    const teil = k => `<g><g transform="scale(${s / 4})">${TEILE[k].replaceAll("server-raster", "p2r-r")}</g></g>`;
    this.dinge = neu(w, teil("akten") + teil("akten") + teil("tasse"), ding(svg, "pflanze")).children;
    // mit Hase: Er sitzt auf dem Hocker neben der Person und ist fort, sobald der Stapel fällt
    if (this.hase) { const h = neu(w, `<g transform="scale(${s / 4})">${TEILE["p2-hocker"].replaceAll("server-raster", "p2r-r")}</g>`); schiebe(h, ...ipw(3.4, 5.3, 0, s)); }
    this.fig = neu(w, "");
    this.wer = person({ wer: this.hase ? "brille" : undefined, g: 2.72, x: 0, y: 0, blick: HIN, saat: 3, haltung: [
      [4, 9, { arme: [undefined, { winkel: [62, -20], hand: "offen" }], mund: "lachen", augen: "froh", huefte: [-2, 0] }],
      [15, 9, { arme: [{ winkel: [26, 10] }, { winkel: [112, 12], hand: "offen" }], huefte: [2, 0], kopf: { neig: 8 } }],
      [34, 10, { ...BACKEN(2.72, 1), mund: "o", augen: "gross", brauen: "hoch", huefte: [0, 0], kopf: { neig: 0 } }]] });
    if (this.hase) this.tier = neu(w, TEILE["p2-hase"]);
    this.blaetter = neu(w, "<g></g>".repeat(18)).children;
    const [x, y] = ipw(2.85, 1.35, 24, s);
    // Stapel auf dem Tisch: Ruheort, Landeort, Drehung
    this.d = [[[x, y], [520, 330], 200], [[x, y - 22 * s], [330, 420], -170], [[x + 20, y - 44 * s], [560, 160], 400]];
  },
  zeige(f) {
    // T ist die Zeit der Szene: Sie läuft vor, steht und läuft beim Tastendruck zurück
    const T = f < 72 ? f : f < 108 ? 72 : Math.max(72 - (f - 108) * 1.4, 0), s = this.s;
    schiebe(this.fig, ...ipw(2.0, 2.75, 0, s));
    setze(this.fig, mal(this.wer(T)));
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
    if (this.hase) this.flieht(f);
    // die Taste mit dem Pfeil zurück
    const druck = weg(f, 102, 5) - weg(f, 160, 8), E = this.E, h = 34 - 22 * druck, an = f >= 105 && f < 162, m = ipw(1.55, 1.55, h, E);
    setze(this.taste, `<g transform="translate(1530 640)">${kasten(-0.35, -0.35, -26, 3.8, 3.8, 24, E, INK, WEISS, WEISS, 6)}${kasten(0, 0, 0, 3.1, 3.1, h, E, "url(#p2r-r)", an ? GRUEN : WEISS, WEISS, 6)}
      <g transform="matrix(${E * 24} ${E * 12} ${-E * 24} ${E * 12} ${r1(m[0])} ${r1(m[1])})"><path d="M-.55,.75H.35A.55,.55 0 0 0 .35,-.35H-.8M-.3,-.85L-.8,-.35L-.3,.15" fill="none" stroke="${INK}" stroke-width=".15"/></g></g>`);
    const da = weg(f, 78, 22) - weg(f, 164, 22), p = [1530 + 40, 640 + m[1] + 40];
    this.hand.innerHTML = da > 0.005 ? handZeichnen({ haltung: "zeigt", ansicht: "ruecken", an: "zeigefinger", x: p[0] + 700 * (1 - da), y: p[1] + 620 * (1 - da) - 46 * (1 - weg(f, 100, 6) + weg(f, 160, 6)), dreh: -42, g: 0.62, strich: 6 }).ganz : "";
  },
  /* Der Hase erschrickt, wenn der Stapel rutscht, springt vom Hocker und mit dem zweiten Satz aus dem Bild. Er kommt nicht zurück */
  flieht(f) {
    const s = this.s, m = 1.75, sitz = ipw(3.82, 5.72, 14.5, s), land = [sitz[0] - 190, sitz[1] + 62], fort = [-1150, sitz[1] + 40], zuckt = f >= 22 && f < 30 ? 1 : 0;
    zeig(this.tier, f < 74); if (f >= 74) return;
    const a = anteil(f, 30, 13), b = anteil(f, 47, 20), stau = f < 30 ? weg(f, 25, 5) : f < 47 ? Math.max(1 - a * 6, 0) + weg(f, 42, 4) * (1 - anteil(f, 46, 2)) : 0;
    const x = b > 0 ? mische(land[0], fort[0], b) : mische(sitz[0], land[0], a), y = (b > 0 ? mische(land[1], fort[1], b) - 4 * 250 * b * (1 - b) : mische(sitz[1], land[1], a) - 4 * 110 * a * (1 - a)) - 10 * zuckt * Math.abs(Math.sin(f * 1.6)), dreh = b > 0 ? -22 * Math.cos(b * 3.1) * (1 - b * .2) - 14 : a > 0 && a < 1 ? -16 : 0;
    schiebe(this.tier, x, y, ` rotate(${r1(dreh)} 0 -60) scale(${r3(m * (1 + 0.12 * stau))} ${r3(m * (1 - 0.16 * stau) * (a > 0 && a < 1 || b > 0 && b < 1 ? 1.07 : 1))})`);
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
    const G = 2.72, V = this.V = 90, A = 640 - V, Z = 1372 - V, y = this.y = this.boden - 34, o = { takt: 7, schritt: 20 };
    // S: der Klotz klemmt, L: er löst sich, und alles schnellt zurück
    const S = this.S = 6 + gangdauer(Z - A, { g: G, ...o }), L = this.L = S + 96;
    const druck = (l, dx) => (f, p) => ({ arme: [{ zu: [this.klotzX(f, p) - 15, y - 58 * G], hand: "offen", handwinkel: 60 }, { zu: [this.klotzX(f, p) - 13, y - 52 * G], hand: "offen", handwinkel: 60 }], lehne: l, mund: "gepresst", augen: l > 12 ? "kneifen" : "punkt", brauen: undefined, kopf: { neig: 0 }, huefte: [dx, l > 12 ? 2.5 : .5] });
    this.wer = person({ g: G, x: A, y, blick: 90, saat: 3, wege: [{ ab: 6, geh: Z, ...o }, { ab: S + 6, dreh: HIN, n: 10 }, { ab: S + 36, dreh: 90, n: 10 }], haltung: [
      [-20, 1, druck(9, 0)], [S, 7, { arme: [{}, {}], lehne: 0, augen: "gross", brauen: "hoch", mund: "klein", huefte: [0, 0] }], [S + 16, 9, { ...ZUCKT, augen: undefined }], [S + 29, 7, RUHT],
      [S + 46, 8, druck(9, 0)], [S + 54, 12, druck(22, -5)], [S + 68, 6, druck(12, -1)], [S + 74, 12, druck(26, -7)]] });
    this.klotzX = (f, p) => f < S ? p.x + V : f < S + 24 ? Z + V + 16 * Math.exp(-(f - S) / 4) * Math.sin((f - S) * 1.1) : Z + V + 22 * weich(f, S + 54, 12) - 22 * weich(f, S + 68, 6) + 40 * weich(f, S + 74, 20) + (f > S + 54 && f < L ? 2 * Math.sin(f * 2.3) : 0);
  },
  zeige(f) {
    const { S, L, V, y } = this, A = 640;
    let p = this.wer(Math.min(f, L)), k;
    if (f < L) k = this.klotzX(f, p);
    else {
      // der Klotz schnellt zurück und schiebt die Person vor sich her: Sie sitzt nach hinten, die Sohlen schlittern
      const u = Math.min(((f - L) / 24) ** 2, 1), kk = mische(this.klotzX(L, p), A, u) + (u >= 1 ? 30 * Math.exp(-(f - L - 24) / 5) * Math.abs(Math.sin((f - L - 24) * .45)) : 0);
      const start = this.wer(0), x = kk - V - (this.klotzX(L, p) - V - p.x) * (1 - weich(f, L, 9)), hand = { ...start, x, beine: [{ fuss: [x + 9 * 2.72, y], winkel: -14 }, { fuss: [x + 2 * 2.72, y], winkel: -10 }], arme: [58, 52].map((h, i) => ({ zu: [kk - 15 + 2 * i, y - h * 2.72], hand: "offen", handwinkel: 60 })), lehne: -9, huefte: [-3, 4], augen: "gross", brauen: "hoch", mund: "o" };
      k = kk; p = MENSCH.misch({ ...p, x, beine: p.beine.map(b => ({ ...b, fuss: [b.fuss[0] + x - p.x, b.fuss[1]] })), arme: hand.arme }, hand, weich(f, L, 6));
      if (f > L + 28) p = MENSCH.misch({ ...hand }, { ...start, x: kk - V }, weich(f, L + 28, 14));
    }
    setze(this.fig, mal(p));
    // Die Füllung folgt der Figur auf dem Fuß, in Segmenten von 60 Punkten gestrichelt
    const e = k - 210; let d = "";
    for (let x = this.x0 + 80; x < e - 8; x += 80) d += `M${x},${this.y0}V${this.boden}`;
    this.fuell.innerHTML = `<rect x="${this.x0}" y="${this.y0}" width="${r1(e - this.x0)}" height="${this.boden - this.y0}" fill="url(#p2l-r)"/>${strich(d, 4)}${strich(`M${r1(e)},${this.y0}V${this.boden}`, 8)}`;
    this.klotz.innerHTML = rechteck(k, this.y0, 150, this.boden - this.y0, INK, 8) + `<path d="M${r1(k + 50)},${this.y0 + 50}V${this.boden - 50}M${r1(k + 75)},${this.y0 + 50}V${this.boden - 50}M${r1(k + 100)},${this.y0 + 50}V${this.boden - 50}" stroke="${WEISS}" stroke-width="5"/>`;
    const st = f >= S && f < S + 14 ? 1 : f >= L + 24 && f < L + 34 ? 2 : 0;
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
  n: 280,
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
      const g = neu(w, `<g transform="matrix(${m.map(q => q.toFixed(2)).join(" ")})"><clipPath id="p2a-l${i}"><path/></clipPath><rect x=".03" y=".03" width=".94" height="${(h - 0.06).toFixed(3)}" fill="${INK}"/><path fill="${WEISS}"/><g clip-path="url(#p2a-l${i})"><g><circle r=".2" fill="${WEISS}" stroke="${INK}" stroke-width=".035"/><circle r=".115"/><circle cx=".05" cy="-.05" r=".035" fill="${WEISS}"/></g></g><path fill="none" stroke="${INK}" stroke-width=".04"/></g>`, ding(svg, id).nextSibling);
      const q = g.firstChild;
      return { g, h, lid: q.children[0].firstChild, weiss: q.children[2], iris: q.children[3].firstChild, rand: q.children[4], x: x + (ul[0] + ur[0]) / 2 * s };
    });
    this.fig = neu(w, "");
    this.von = ipw(2.9, 8.0, 0, s); this.nach = ipw(6.3, 4.6, 0, s);
    const w2 = this.nach[0] - this.von[0], o = { takt: 7, schritt: 20 }, d = gangdauer(w2, { g: 2.8, ...o }), D = this.D = 12 + d;   // D: angekommen
    this.wer = person({ g: 2.8, x: 0, y: 0, blick: 90, saat: 8, wege: [{ ab: 12, geh: w2, ...o }, { ab: D + 4, dreh: 215, n: 14 }, { ab: D + 34, dreh: 360, n: 14 }, { ab: D + 78, dreh: 270, n: 11 }, { ab: D + 90, geh: 0, ...o }, { ab: D + 94 + d, dreh: 90, n: 14 }],
      haltung: [[D + 49, 12, { ...ZUCKT, brauen: "skeptisch" }], [D + 64, 12, RUHT], [D + 78, 1, { arme: [null, null] }]] });

  },
  zeige(f) {
    const D = this.D, p = this.wer(f), x = this.von[0] + p.x;
    setze(this.fig, mal(p)); schiebe(this.fig, ...this.von);
    this.a.forEach((a, j) => {
      // öffnen, sobald die Figur losgeht; zu, bevor sie sich umdreht; wieder auf hinter ihrem Rücken
      const spaet = [3, 1, 0, 2][j] * 4, auf = weg(f, 20 + spaet, 12) - weg(f, D + 3, 5) + weg(f, D + 50 + spaet, 14) - weg(f, this.n - 24, 6);
      const lid = [54, D + 118].reduce((v, b) => { const t = f - b - j * 3; return t >= 0 && t < 7 ? v * Math.abs(t - 3) / 4 : v; }, auf);
      zeig(a.g, auf > 0.01);
      const o = 0.62 * a.h * lid, my = a.h / 2, d = `M.08,${my.toFixed(3)}Q.5,${(my - o).toFixed(3)} .92,${my.toFixed(3)}Q.5,${(my + o).toFixed(3)} .08,${my.toFixed(3)}Z`;
      a.lid.setAttribute("d", d); a.weiss.setAttribute("d", d); a.rand.setAttribute("d", d);
      const p = Math.max(-1, Math.min(1, (x - a.x - 60) / 330));
      a.iris.setAttribute("transform", `translate(${(0.5 + 0.2 * p).toFixed(3)} ${(my + 0.05).toFixed(3)})`);
    });
  }
};

/* ---- 25 Passwort-Türsteher ---------------------------------------------- */
const tuersteher = {
  n: 288,
  baue(svg) {
    const s = this.s = MASS["p2-tuer"].s;
    svg.innerHTML = `<defs>${RASTER("p2t-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(80 125)">${szene("p2-tuer", "p2t")}</g>`;
    svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    const w = weltIn(svg);
    this.schloss = neu(w, ""); this.fig = neu(w, ""); this.blase = neu(w, "");
    this.fo = ipw(5.5, 2.7, 0, s);
    const redet = { arme: [undefined, { winkel: [38, 62], hand: "offen" }], mund: "sprechen" }, senkt = { ...RUHT, mund: "schief", kopf: { neig: 5 } }, fleht = { arme: [{ winkel: [44, 84], hand: "offen" }, { winkel: [40, 86], hand: "offen" }], augen: "gross", brauen: "sorge", mund: "sprechen", lehne: 7 };
    this.wer = person({ g: 2.49, x: 0, y: 0, blick: 270, saat: 4, wege: [{ ab: 212, dreh: HER, n: 10 }, { ab: 270, dreh: 270, n: 12 }], haltung: [
      [8, 9, redet], [66, 9, senkt], [76, 9, redet], [138, 6, senkt], [144, 10, fleht], [204, 8, senkt], [221, 11, ZUCKT], [256, 12, RUHT]] });
  },
  /* Das Schloss: Quader, um phi um seine Achse gedreht; brauen 0 ruhig bis 1 streng. Für 960 und 961 dazu o: Ort [r, l], fuesse [[u, Hub], …], seh: Augen auf der Fläche verschoben, arme(p, q) statt der verschränkten */
  zeichneSchloss(phi, brauen, hub, zu, o = {}) {
    const s = this.s, c = Math.cos(phi), n = Math.sin(phi), B = 1.02, D = 0.5, Z0 = 14 + hub, Z1 = 84 + hub, [RC, LC] = o.ort || [2.75, 2.95];
    const p = (u, v, d) => ipw(RC + d * c + u * n, LC - u * c + d * n, v, s), P = (...q) => ecken(q.map(x => p(...x))), k = ` stroke="${INK}" stroke-width="6" stroke-linejoin="round"`;
    const fuss = (u, h = 0) => { const a = ipw(RC + 0.1, LC - u, Z0 + 4, s), b = ipw(RC + 0.1, LC - u, 4 + h, s), e = ipw(RC + 0.42, LC - u, 2 + h, s); return glied([a, b, e], 34); };
    // Bügel hinter dem Körper
    const bg = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; bg.push(p(-0.62 * Math.cos(a), Z1 + 8 + 20 * Math.sin(a), 0)); }
    const buegel = [p(-0.62, Z1 - 8, 0), ...bg, p(0.62, Z1 - 8, 0)];
    let g = (o.fuesse || [[-0.5], [0.5]]).map(q => fuss(...q)).join("") + `<polygon points="${P([-B, Z1, -D], [B, Z1, -D], [B, Z1, D], [-B, Z1, D])}" fill="${WEISS}"${k}/>` + zug(buegel, 46, INK).replace("round", "butt") + "";
    g += `<polygon points="${P([-B, Z0, -D], [-B, Z0, D], [-B, Z1, D], [-B, Z1, -D])}" fill="url(#p2t-r)"${k}/><polygon points="${P([-B, Z0, D], [B, Z0, D], [B, Z1, D], [-B, Z1, D])}" fill="${WEISS}"${k}/>`;
    // Gesicht auf der Vorderseite: Augen, Brauen, das Schlüsselloch als Mund
    const auge = u => { const [x, y] = p(u + (o.seh ? o.seh[0] : 0), Z1 - 20 - (o.seh ? o.seh[1] : 0), D); return zu ? strich(`M${r1(x - 14)},${r1(y + 6)}L${r1(x + 14)},${r1(y - 6)}`, 7) : `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="11" ry="14"/>`; };
    const braue = q => strich(`M${ecken([p(q * 0.62, Z1 - 11 + 3 * brauen, D)])}L${ecken([p(q * 0.17, Z1 - 11 - 6 * brauen, D)])}`, 9);
    const [mx, my] = p(0, Z1 - 33, D);
    g += auge(-0.38) + auge(0.38) + braue(-1) + braue(1) + `<circle cx="${r1(mx)}" cy="${r1(my)}" r="13"/><path d="M${r1(mx - 6)},${r1(my + 6)}h12l6,30h-24Z"/>`;
    if (o.arme) return g + o.arme(p, D);
    // verschränkte Arme, etwas vor dem Körper
    const v = Z0 + 18, arm = (q, h) => [p(q * (B + 0.02), v + 24, D - 0.1), p(q * (B + 0.12), v + 2, D + 0.14), p(q * -0.42, v + h, D + 0.3)];
    return g + glied(arm(1, 9), 34) + glied(arm(-1, 13), 34) + glied([p(0.42, v + 13, D + 0.3), p(0.52, v + 14, D + 0.3)], 40);
  },
  zeige(f) {
    // drei Versuche: [Beginn, Zeichen, Kopfschütteln ab, Schwünge, Weite]
    const V = [[10, 4, 40, 2, 0.36], [76, 6, 112, 2, 0.42], [144, 9, 186, 3, 0.44]];
    let v = V[0]; for (const q of V) if (f >= q[0]) v = q;
    const [ab, zahl, nein, schwung, weite] = v, n = 13 * schwung, t = f - nein, i = V.indexOf(v);
    const phi = 0.28 + (t >= 0 && t < n ? weite * Math.sin(PI2 * schwung * t / n) : 0), streng = Math.min(0.35 * i + 0.65 * (weg(f, nein - 6, 6) - weg(f, nein + n + 8, 10)), 1) * (f < 226 ? 1 : 1 - weg(f, 226, 12));
    setze(this.schloss, this.zeichneSchloss(phi, streng, 0, t >= 0 && t < n));
    const enttaeuscht = nein + n + (i === 2 ? -11 : 12);
    const raus = f - enttaeuscht;
    setze(this.fig, mal(this.wer(f)));
    schiebe(this.fig, ...this.fo);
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

/* ---- Schloss und Tür für 960 und 961 -------------------------------------
   Eigene Tür auf derselben Platte: Rahmen, dahinter schwarz, das Blatt dreht sich um theta (0 zu) zum Betrachter hin. */
const schlossplatz = (svg, id) => {
  svg.innerHTML = `<defs>${RASTER("p2t-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(80 218)">${szene("p2-tuer", id)}</g>`;
  svg.querySelector("g[clip-path]").removeAttribute("clip-path"); const w = weltIn(svg); w.querySelectorAll("[data-id]").forEach(q => q.remove());
  return Array.from({ length: 4 }, () => neu(w, ""));
};
const TUER = { r: 1.05, von: 2.62, bis: 4.42, hoch: 88 };
function schlosstuer(theta, s) {
  const { r, von, bis, hoch } = TUER, T = .3, k = w => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`, P = (fill, w, ...q) => `<polygon points="${ecken(q.map(x => ipw(...x, s)))}" fill="${fill}"${k(w)}/>`, a = von - .24, b = bis + .24, h = hoch + 9;
  let g = P("url(#p2t-r)", 5, [r - T, b, 0], [r, b, 0], [r, b, h], [r - T, b, h]) + P(WEISS, 5, [r - T, a, h], [r, a, h], [r, b, h], [r - T, b, h]) + P(WEISS, 5, [r, a, 0], [r, b, 0], [r, b, h], [r, a, h]) + P(INK, 4, [r, von, 0], [r, bis, 0], [r, bis, hoch], [r, von, hoch]);
  // Blatt: Angel links, d zeigt zur freien Kante, n nach außen
  const L = bis - von - .04, c = Math.cos(theta), n = Math.sin(theta), D = .13, q = (u, t, z) => [r + .02 + u * n + t * c, bis - .02 - u * c + t * n, z], h1 = hoch - 1;
  const frei = P(WEISS, 5, q(L, 0, 1), q(L, D, 1), q(L, D, h1), q(L, 0, h1)), angel = P("url(#p2t-r)", 5, q(0, 0, 1), q(0, D, 1), q(0, D, h1), q(0, 0, h1));
  g += (n > c ? frei : angel) + P(WEISS, 5, q(0, 0, h1), q(L, 0, h1), q(L, D, h1), q(0, D, h1)) + P(WEISS, 5, q(0, D, 1), q(L, D, 1), q(L, D, h1), q(0, D, h1));
  for (const [z0, z1] of [[9, 38], [49, 79]]) g += P("none", 3, q(.3, D, z0), q(L - .3, D, z0), q(L - .3, D, z1), q(.3, D, z1));
  const G0 = q(L - .15, D + .02, 43), G1 = q(L - .15, D + .18, 43), G2 = q(L - .42, D + .18, 43); g += zug([ipw(...G0, s), ipw(...G1, s), ipw(...G2, s)], 11, INK);
  return { svg: g, griff: ipw(...q(L - .3, D + .2, 43), s) };
}
/* Arm des Schlosses im Bild: Schulter, Ellbogen (Seite e), Hand; reicht er nicht, bleibt er gestreckt */
const schlossarm = (S, Z, e, lang = 92) => { let dx = Z[0] - S[0], dy = Z[1] - S[1], d = Math.hypot(dx, dy) || 1; const m = Math.min(d, 2 * lang - 1), M = [S[0] + dx * m / d, S[1] + dy * m / d], h = Math.sqrt(lang * lang - m * m / 4), E = [(S[0] + M[0]) / 2 - e * dy / d * h, (S[1] + M[1]) / 2 + e * dx / d * h]; return { svg: glied([S, E, M], 34), hand: M }; };
const faust = q => `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="25" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`;
const karteikarte = (x, y, w, sx = 1, m = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${(m * (Math.abs(sx) < .04 ? .04 : sx)).toFixed(3)} ${m})">${rechteck(-48, -33, 96, 66, WEISS, 5)}${sx > 0 ? `<rect x="-38" y="-23" width="24" height="24"/>` + strich("M-4,-17H36M-4,-4H26M-38,15H36", 4.5) : strich("M-36,-12H36M-36,6H20", 4.5)}</g>`;

/* ---- 960 Der Türsteher prüft eine Karte -----------------------------------
   Das Schloss öffnet die Tür einen Spalt weit, nimmt die Karte und sieht sie von beiden Seiten an. Die Tür bleibt am Griff. */
const tuerspalt = {
  n: 252,
  baue(svg) {
    [this.tuer, this.schloss, this.fig, this.vorn] = schlossplatz(svg, "p2u"); const s = this.s = MASS["p2-tuer"].s; this.fo = ipw(5.35, 2.15, 0, s);
    this.wer = person({ wer: "glatze", g: 2.6, x: 0, y: 0, blick: 285, saat: 4, haltung: [[42, 10, { mund: "sprechen", lehne: 4 }], [74, 10, { mund: "klein", lehne: 0, brauen: "hoch" }], [122, 9, { seh: [-.2, -.6], brauen: "sorge" }], [204, 9, { mund: "laecheln", brauen: "keine", seh: [0, -.4] }]] });
  },
  zeige(f) {
    const s = this.s, auf = .44 * weich(f, 16, 18), T = schlosstuer(auf, s); setze(this.tuer, T.svg);
    // Person: hält die Karte vor sich, streckt sie hin, lässt nach der Übergabe los
    const GIB = 70, [fx, fy] = this.fo, o = this.wer(f), reicht = weich(f, 42, 14), weg_ = weich(f, GIB + 2, 12), H = [mische(-34, -74, reicht), mische(-104, -128, reicht)];
    o.arme = [1 - weg_ > .01 ? { von: {}, nach: { zu: H, hand: "greift", haelt: true }, t: 1 - weg_ } : {}, {}];
    const NIMM = [fx + H[0] - 62, fy + H[1] - 22];
    // Schloss: linker Arm am Griff, rechter nimmt die Karte und hält sie unter die Augen
    const greift = weich(f, 50, 18), hoch = weich(f, GIB + 4, 20), nickt = f >= 200 && f < 224 ? Math.sin((f - 200) / 24 * PI2 * 2 - Math.PI / 2) * .5 + .5 : 0, prueft = weich(f, GIB + 22, 8) * (1 - weich(f, 200, 8));
    const dreht = Math.cos(Math.PI * (weich(f, 122, 12) + weich(f, 160, 12))), phi = .1 - .2 * weich(f, 4, 10) + .34 * weich(f, 38, 14) - .2 * hoch; let K = null, hand = null;
    const svg = tuersteher.zeichneSchloss.call(this, phi, .25 + .75 * prueft, -2.4 * nickt, f % 90 > 84 && f < 200, { ort: [2.05, 1.18], seh: [.1 * hoch - .12 * (1 - weich(f, 30, 10)) * weich(f, 4, 8), -3 * hoch * (1 - weich(f, 202, 10))], arme: (p, D) => {
      const S1 = p(-1.04, 58, D - .1), S2 = p(1.04, 58, D - .1), HUEFTE = p(1.2, 24, D + .1), VOR = p(-.16, 39, D + .75), z0 = [mische(HUEFTE[0], NIMM[0], greift), mische(HUEFTE[1], NIMM[1], greift)], z = [mische(z0[0], VOR[0] + 40, hoch), mische(z0[1], VOR[1] + 26, hoch)];
      const a = schlossarm(S1, T.griff, 1, 84), b = schlossarm(S2, z, -1, 112); hand = b.hand; K = [hand[0] - 40 * hoch + 20 * (1 - hoch), hand[1] - 26];
      return a.svg + faust(a.hand) + b.svg;
    } });
    setze(this.schloss, svg);
    const beiPerson = f < GIB, X = beiPerson ? [fx + H[0] - 26, fy + H[1] - 14] : [mische(NIMM[0] + 8, K[0], weich(f, GIB, 14)), mische(NIMM[1] + 2, K[1], weich(f, GIB, 14))];
    const karte = karteikarte(X[0], X[1], -8 * hoch, dreht, 1);
    setze(this.fig, (beiPerson ? "" : karte + faust(hand)) + `<g transform="translate(${r1(fx)} ${r1(fy)})">${mal({ ...o, ding: beiPerson ? karteikarte(H[0] - 26, H[1] - 14, 0) : "" })}</g>` + (beiPerson && greift > .02 ? faust(hand) : ""));
    setze(this.vorn, "");
  }
};

/* ---- 961 Der Türsteher tritt zur Seite ------------------------------------
   Das Schloss steht vor der offenen Tür, geht in drei Schritten zur Seite und weist hinein. Die Person bleibt davor stehen und sieht erst ihre Papiere durch. */
const tueroffen = {
  n: 252,
  baue(svg) {
    [this.tuer, this.schloss, this.fig, this.vorn] = schlossplatz(svg, "p2v"); const s = this.s = MASS["p2-tuer"].s; this.fo = ipw(4.75, 4.05, 0, s); setze(this.tuer, schlosstuer(1.72, s).svg);
    this.wer = person({ wer: "glatze", g: 2.6, x: 0, y: 0, blick: 285, saat: 4, haltung: [[70, 10, { brauen: "hoch", mund: "froh" }], [100, 12, { mund: "klein", brauen: "keine", seh: [0, .9], kopf: { neig: 9 } }], [150, 8, { brauen: "skeptisch" }], [196, 9, { brauen: "keine", mund: "gepresst" }]] });
  },
  zeige(f) {
    const s = this.s, [fx, fy] = this.fo;
    // drei Schritte zur Seite: erst der äußere Fuß, dann der andere, der Körper folgt
    const VON = [2.35, 3.3], NACH = [2.1, 1.02], N = 3, AB = 22, TAKT = 18; let u = 0, fuesse = [[-.5, 0], [.5, 0]], wiegt = 0;
    if (f >= AB) { const k = Math.min(Math.floor((f - AB) / TAKT), N), t = k < N ? (f - AB) / TAKT - k : 0, e1 = weichU(t * 2), e2 = weichU(t * 2 - 1), b = (e1 + e2) / 2, weit = (VON[1] - NACH[1]) / N; u = (k + b) / N;
      fuesse = [[-.5 + (e2 - b) * weit, 5 * Math.sin(Math.PI * Math.min(Math.max(t * 2 - 1, 0), 1))], [.5 + (e1 - b) * weit, 5 * Math.sin(Math.PI * Math.min(t * 2, 1))]]; wiegt = k < N ? Math.sin(PI2 * t) : 0; }
    const ort = [mische(VON[0], NACH[0], u), mische(VON[1], NACH[1], u)], ein = weich(f, 80, 12), nick = f >= 94 && f < 108 ? Math.sin((f - 94) / 14 * Math.PI) : 0, wartet = weich(f, 172, 10), tippt = f > 184 && f < 244 ? Math.max(0, Math.sin((f - 184) / 60 * PI2 * 4)) : 0;
    if (f >= AB + N * TAKT) fuesse = [[-.5, 3.5 * tippt], [.5, 0]];
    const offen = weich(f, 10, 10), svg = tuersteher.zeichneSchloss.call(this, .12 + .05 * wiegt + .22 * ein * (1 - .3 * wartet), .5 * (1 - weich(f, 8, 10)) + .55 * wartet, 1.2 * Math.abs(wiegt) - 2 * nick, f % 80 > 74 || (nick > .4), { ort, fuesse, seh: [.12 * ein, 0], arme: offen < .02 ? undefined : (p, D) => {
      const v = 32, HA = [p(-.12, v + 13, D + .3), p(.52, v + 14, D + .3)], S = [p(-1.04, 58, D - .1), p(1.04, 58, D - .1)], ruht = [p(-1.2, 22, D + .1), p(1.2, 22, D + .1)];
      const Z0 = [0, 1].map(i => [mische(HA[i][0], ruht[i][0], offen), mische(HA[i][1], ruht[i][1], offen)]), W0 = [S[0][0] - 150, S[0][1] + 34], a = schlossarm(S[0], [mische(Z0[0][0], W0[0], ein), mische(Z0[0][1], W0[1], ein) - 30 * Math.sin(Math.PI * ein)], 1, 82), b = schlossarm(S[1], Z0[1], -1, 84);
      return a.svg + faust(a.hand) + b.svg + faust(b.hand);
    } });
    setze(this.schloss, svg);
    // Papiere: die Person hebt sie und nimmt Blatt für Blatt nach hinten
    const o = this.wer(f), hoch = weich(f, 92, 14), P = [mische(-26, -42, hoch), mische(-92, -132, hoch)], TB = 30, t = f >= 118 && f < 118 + 4 * TB ? ((f - 118) % TB) / 20 : 2, um = t < 1 ? weichU(t) : 0;
    const blatt = (dx, dy, w) => `<g transform="translate(${r1(P[0] - 22 + dx)} ${r1(P[1] - 24 + dy)}) rotate(${r1(-7 + w)})">${rechteck(-30, -40, 60, 80, WEISS, 4.5)}${strich("M-19,-24H19M-19,-9H19M-19,6H8M-19,21H14", 3.5)}</g>`;
    const weit = Math.sin(Math.PI * um) * 62, hinten = blatt(8, -7, 5) + (um >= .5 ? blatt(mische(0, 8, um) - weit, mische(0, -7, um) - weit * .2, -weit * .3) : ""), vorne = blatt(4, -3, 2) + blatt(0, 0, 0) + (um > 0 && um < .5 ? blatt(-weit, -weit * .2, -weit * .3) : "");
    o.arme = [{ zu: [P[0] - 2 - weit * .75 * (t < 1 ? 1 : 0), P[1] + 6 - weit * .1], hand: "greift", haelt: true }, { zu: [P[0] + 2, P[1] + 12], hand: "greift", haelt: false }];
    setze(this.fig, `<g transform="translate(${r1(fx)} ${r1(fy)})">${mal({ ...o, ding: hinten + vorne })}</g>`);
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
  },
  zeige(f) {
    const T = this.T, TAKT = 60, n = this.n, G = 4.67, m = i => T.x[i] + T.b / 2, hy = this.fy - 255, halb = 235;
    // t = 0: Die Akte kommt an der linken Fensterkante an, ab 4 geht sie zum Bauch, ab 34 zur rechten Kante, bei 60 nimmt die nächste Person sie
    const wo = (i, t) => { const u = weg(t, 4, 14), v = weg(t, 34, 14); return [m(i) - halb * (1 - u) + halb * v, mische(mische(hy, this.fy - 200, u), hy, v), -6 * (1 - u) + 6 * v]; };
    let ort = null;
    const zeit = i => ((f - 16 - TAKT * i + n + 20) % n) - 20;
    [0, 1, 2].forEach(i => { const t = zeit(i); if (t >= 0 && t < TAKT) ort = wo(i, t); });
    if (ort && zeit(1) >= 0 && zeit(1) < 4) ort[2] = mische(6, -6, zeit(1) / 4); if (ort && zeit(2) >= 0 && zeit(2) < 4) ort[2] = mische(6, -6, zeit(2) / 4);
    const t2 = zeit(2);
    // aus dem letzten Fenster hinaus und auf der anderen Seite wieder herein
    if (t2 >= TAKT && t2 < TAKT + 24) { const u = (t2 - TAKT) / 24, r = m(2) + halb, l = m(0) - halb; ort = [u < .5 ? r + (W + 160 - r) * Math.pow(u * 2, 1.5) : mische(-160, l, 1 - Math.pow(2 - u * 2, 1.5)), hy - 40 * Math.sin(Math.PI * (u * 2 % 1)), u < .5 ? 6 + 20 * u : -16 + 20 * (u - .5)]; }
    [0, 1, 2].forEach(i => {
      const t = zeit(i), an = weich(t, -14, 13) - weich(t, 34, 9), ab = weich(t, 16, 10) - weich(t, TAKT + (i < 2 ? 3 : 0), 11);
      // die Hände liegen hinter der Akte, auf der Seite, von der der Arm kommt
      const akte = t < 0 ? wo(i, 0) : t >= TAKT ? wo(i, TAKT - 1) : wo(i, t), lx = akte[0] - m(i), ly = akte[1] - this.fy, griff = d => ({ zu: [Math.max(-172, Math.min(172, lx + d)), ly + 22], hand: "offen" });
      const blick = -HIN * (weich(t, -18, 9) - weich(t, 5, 12)) + HIN * (weich(t, 33, 12) - weich(t, TAKT + 14, 12));
      setze(this.p[i], mal({ wer: ["afro", "brille", "dutt"][i], g: G, x: 0, y: 0, strich: 6, blick, lid: MENSCH.lid(f, i * 7 + 2), beine: steh(0, 0, 0, G), mund: an + ab > .5 && t > 8 && t < 44 ? "froh" : "laecheln", kopf: { neig: 4 * (weich(t, 4, 14) - weich(t, 34, 12)) },
        arme: [{ von: {}, nach: griff(mische(45, -42, weich(t, 4, 14))), t: an, hand: "offen" }, { von: {}, nach: griff(mische(42, -45, weich(t, 34, 14))), t: ab, hand: "offen" }] }));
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
    this.wer = person({ g: 2.72, x: 0, y: 0, blick: HER, saat: 5, haltung: [
      [18, 6, { augen: "gross", brauen: "hoch", mund: "klein", seh: [-.6, .6], kopf: { neig: 6 } }],
      [40, 7, { arme: [{ winkel: [34, 82], hand: "offen" }, { winkel: [30, 78], hand: "offen" }], mund: "staunen", huefte: [2.5, 1], kopf: { neig: -10 } }],
      [104, 12, { ...BACKEN(2.72, -1), mund: "welle", brauen: "sorge", huefte: [0, .5], kopf: { neig: 4 } }],
      [200, 10, RUHT]] });
    this.an = [[16, "H"], [32, "A"], [46, "L"], [60, "L"], [74, "O"]];
  },
  quader(r, l, z, b, t, h, oben, links, rechts = WEISS) {
    const P = (...q) => ecken(q.map(x => this.ip(...x))), k = ` stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
    return `<polygon points="${P([r, l + t, z], [r + b, l + t, z], [r + b, l + t, z + h], [r, l + t, z + h])}" fill="${links}"${k}/><polygon points="${P([r + b, l, z], [r + b, l + t, z], [r + b, l + t, z + h], [r + b, l, z + h])}" fill="${rechts}"${k}/><polygon points="${P([r, l, z + h], [r + b, l, z + h], [r + b, l + t, z + h], [r, l + t, z + h])}" fill="${oben}"${k}/>`;
  },
  zeige(f) {
    const E = this.E, druck = ab => { const i = f - ab; return i < 0 || i > 12 ? 0 : i < 4 ? haus(i / 4) : i < 7 ? 1 : 1 - (i - 7) / 5; };
    const gruen = f >= 172 && f < 200;
    let s = this.quader(-0.35, -0.35, -46, 12.3, 5.7, 40, INK, INK, INK) + `<path d="M${this.ip(-0.35, 5.35, -6)}L${this.ip(11.95, 5.35, -6)}L${this.ip(11.95, -0.35, -6)}" fill="none" stroke="${WEISS}" stroke-width="3.5" stroke-linejoin="round"/>`;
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
    const p = this.ip(8.6, -1.5, -46);
    setze(this.fig, mal(this.wer(f)));
    schiebe(this.fig, p[0], p[1]);
  }
};

/* ---- 45 Riesiges Suchfeld ------------------------------------------------ */
const suchfeld = {
  n: 246,
  baue(svg) {
    const s = this.s = MASS["p2-treffer"].s;
    svg.innerHTML = `<defs>${RASTER("p2s-r")}<clipPath id="p2s-u"><rect y="150" width="1920" height="930"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(0 112)">${szene("p2-treffer", "p2s")}</g><g clip-path="url(#p2s-u)"><g></g></g><g><rect x="414" y="50" width="1120" height="150"/>${rechteck(400, 36, 1120, 150, WEISS, 10)}<g></g><g>${rechteck(1370, 36, 150, 150, INK, 10)}<g stroke="${WEISS}" fill="none"><circle cx="1436" cy="102" r="30" stroke-width="12"/><path d="M1458,124L1490,156" stroke-width="16"/></g></g></g>`;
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
    const kopf = i => ({ zu: [i * 14 * 2.49, -86 * 2.49], ellbogen: i, hand: "offen", lage: "vorn" });
    this.wer = person({ g: 2.49, x: 0, y: 0, saat: 7, wege: [{ ab: 2, dreh: HIN, n: 8 }, { ab: 48, dreh: 0, n: 10 }], haltung: [
      [8, 8, { arme: [undefined, { winkel: [128, 24], hand: "offen" }], mund: "sprechen", kopf: { neig: -8 }, seh: [0, -.6] }],
      [38, 9, RUHT],
      [60, 9, { arme: [kopf(-1), kopf(1)], augen: "zu", mund: "welle", brauen: "sorge", huefte: [0, 3], kopf: { neig: 0, dy: 3 } }],
      [178, 14, { ...ZUCKT, augen: undefined, kopf: { neig: 6, dy: 0 } }],
      [230, 12, RUHT]] });
  },
  zeige(f) {
    const s = this.s;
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
    setze(this.fig, mal(this.wer(f)));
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
  n: 398,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p2e-r")}<clipPath id="p2e-w"><rect/></clipPath><clipPath id="p2e-t"><rect/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${NATUR.platte(-200, 1850, 916, { tiefe: 128, dicke: 20, strich: 6 })}<g></g><g clip-path="url(#p2e-w)"></g><g></g><g clip-path="url(#p2e-t)"><g></g></g><g></g><g></g>`;
    const g = [...svg.querySelectorAll("svg > g")]; [this.hinten, this.steine, this.rahmen, , this.tuer, this.fig] = g; this.innen = g[3].firstChild;
    [this.cw, this.ct] = svg.querySelectorAll("clipPath rect");
    const o = { takt: 7, schritt: 23 }, A = 600, B = 1226, Y = 925, G = 2.49, AN = this.AN = 138 + gangdauer(B - A, { g: G, ...o }), WEG = this.WEG = AN + 74;
    const vor = person({ g: G, x: A, y: Y, blick: 180, saat: 2, wege: [{ ab: 74, dreh: 142, n: 9 }, { ab: 87, dreh: 218, n: 12 }, { ab: 101, dreh: 180, n: 9 }, { ab: 126, dreh: 90, n: 11 }, { ab: 138, geh: B, ...o }, { ab: AN + 4, dreh: 180, n: 10 }, { ab: AN + 16, geh: [B, Y - 96], blick: 180, takt: 8, schritt: 10 }],
      haltung: [[26, 30, { kopf: { neig: 0, dy: -1.5 } }], [107, 9, { arme: ZUCKT.arme, huefte: [0, -.8], kopf: { neig: 0, dy: 1 } }], [117, 9, { arme: [{}, {}], huefte: [0, 0], kopf: { neig: 0, dy: 0 } }], [126, 1, { arme: [null, null] }]] });
    const nach = person({ g: G, x: -90, y: Y, blick: 90, wege: [{ ab: WEG + 4, geh: A, ...o }, { ab: WEG + 6 + gangdauer(A + 90, { g: G, ...o }), dreh: 180, n: 12 }] });
    this.wer = f => f < WEG ? vor(f) : nach(f);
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
    u -= weg(f, this.WEG + 4, 16);
    const x0 = mische(760, 60, u), x1 = mische(1400, 1860, u), y0 = mische(520, 36, u), b = x1 - x0, k = 60;
    for (const [n, v] of Object.entries({ x: x0, y: y0, width: b, height: 850 - y0 })) this.cw.setAttribute(n, r1(v));
    setze(this.hinten, `<rect x="${r1(x0 + 14)}" y="${r1(y0 + 14)}" width="${r1(b)}" height="${r1(836 - y0)}"/>`);
    // Knopf „ja“ wird zur Tür, Knopf „nein“ zur Luke unter dem Dach
    const T = { x: mische(1130, 1130, u), y: mische(730, 530, u), b: mische(200, 190, u), h: mische(84, 320, u) };
    const N = { x: mische(850, 110, u), y: mische(730, y0 + k + 26, u), b: mische(200, 62, u), h: mische(84, 46, u) };
    setze(this.rahmen, rechteck(x0, y0, b, k, WEISS, 7) + strich(`M${r1(x0 + 24)},${r1(y0 + 22)}H${r1(x1 - 90)}M${r1(x0 + 24)},${r1(y0 + 40)}H${r1(x1 - 90)}`) + strich(`M${r1(x0)},${r1(y0)}H${r1(x1)}V850H${r1(x0)}Z`, 8) +
      rechteck(N.x, N.y, N.b, N.h, WEISS, 6) + kreuz(N.x + N.b / 2, N.y + N.h / 2, mische(38, 20, u), mische(11, 6, u)) + `<rect x="${r1(T.x)}" y="${r1(T.y)}" width="${r1(T.b)}" height="${r1(T.h)}" fill="${INK}" stroke="${INK}" stroke-width="7"/>`);
    // Tür: das Blatt dreht sich um die linke Kante zum Betrachter
    const auf = weg(f, this.AN, 12) - weg(f, this.WEG - 18, 10), w = auf * 1.35, c = Math.cos(w), v = 46 * Math.sin(w), tx = T.x, ty = T.y, tb = T.b * c, mitte = [tx + tb / 2, ty + T.h / 2 + v * 0.1];
    setze(this.tuer, `<polygon points="${ecken([[tx, ty], [tx + tb, ty - v * 0.5], [tx + tb, ty + T.h + v], [tx, ty + T.h]])}" fill="${GRUEN}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><g transform="translate(${r1(mitte[0])} ${r1(mitte[1])}) scale(${c.toFixed(3)} 1)">${haken(0, 0, mische(56, 104, u), mische(13, 18, u))}</g>`);
    // Figur: schaut, sucht, zuckt mit den Schultern, geht zur Tür und hindurch
    const p = this.wer(f);
    const drin = p.y < 858 && f < this.WEG, sv = mal(p);
    setze(this.innen, drin ? sv : ""); setze(this.fig, drin ? "" : sv); 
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
    const G = 3.1, wippt = f => .5 - .5 * Math.cos(PI2 * f / 24);
    this.redet = person({ g: G, x: 0, y: 0, blick: HIN, saat: 2, haltung: [[-20, 1, f => ({ mund: Math.floor(f / 5) % 2 ? "sprechen" : "klein", arme: [{ winkel: [mische(14, 34, wippt(f)), mische(10, 70, wippt(f))], hand: "offen" }, { winkel: [mische(36, 16, wippt(f)), mische(74, 14, wippt(f))], hand: "offen" }], kopf: { neig: mische(-4, 5, wippt(f)) } })]] });
    const huefte = i => ({ zu: [i * 15.5 * G, -31 * G], hand: "faust", lage: "vorn" });
    this.wartet = person({ g: G, x: 0, y: 0, blick: HER, saat: 6, haltung: [
      [74, 12, { arme: [huefte(-1), huefte(1)], mund: "schief", brauen: "skeptisch", augen: "halb" }],
      [102, 12, { arme: [{ winkel: [118, 34], hand: "offen" }, {}], mund: "staunen", brauen: "hoch", augen: "gross" }],
      [114, 3, f => ({ arme: [{ winkel: [118, 34 + 26 * Math.sin(PI2 * (f - 114) / 12)], hand: "offen" }, {}] })],
      [138, 12, { ...ZUCKT, augen: undefined }], [164, 12, RUHT]] });
    this.blase = neu(w, ""); this.rad = neu(w, `<rect x="-76" y="-76" width="176" height="176"/>${rechteck(-88, -88, 176, 176, WEISS, 7)}<g></g>`);
    schiebe(this.blase, this.oa[0] + 62, this.oa[1] - 300); schiebe(this.rad, this.oa[0] - 40, this.oa[1] - 460);
  },
  zeige(f) {
    const AB = 48, BIS = 164, starr = f >= AB && f < BIS;
    // im Gespräch wiegen die Hände hin und her; mitten im Satz bleibt alles stehen
    const t = f < AB ? f : starr ? AB - 6 : f - BIS + AB, a = this.redet(t);
    setze(this.a, starr ? mal({ ...a, lid: 0, augen: "halb", mund: "schief" }).replaceAll('fill="#FFFFFF"', 'fill="url(#p2u-r)"') : mal(a));
    // die andere Person wartet, winkt und gibt auf
    setze(this.b, mal(this.wartet(f)));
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

Object.assign(EFFEKTE, { p2Rueckgaengig: rueckgaengig, p2Ladebalken: ladebalken, p2Knopf: knopf, p2Augen: augen, p2Tuersteher: tuersteher, p2Konferenz: konferenz, p2Geistertasten: geistertasten, p2Suchfeld: suchfeld, p2Einwilligung: einwilligung, p2Update: update, p2Tuerspalt: tuerspalt, p2Tueroffen: tueroffen });
}
