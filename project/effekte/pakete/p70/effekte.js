/* Paket 70: Szenen mit eigenem Ablauf, die eine Handlung nicht kann (Geige, Kaugummi Teil 2 und 3, Zielband, Hufe, Spur und Flut, Umriss, Band, Hydra, volle
   Eimerkette). Bauweise siehe EFFEKTE.md; Dinge kommen aus REQUISIT, Personen aus MENSCH, Hände aus handZeichnen. */
"use strict";
{
/* ---- Hilfen ---- */
function setze(g, svg) { if (g.bild !== svg) { g.bild = svg; g.innerHTML = svg; } }
const linie = (w = 5) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const rechteck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${linie(w)}${mehr}/>`;
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const feder = (f, ab, takt = 0.7, zaeh = 7) => f < ab ? 0 : Math.exp(-(f - ab) / zaeh) * Math.sin((f - ab) * takt);
const lage = (x, y, w = 0, g = 1) => `translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}${g !== 1 ? ` scale(${g})` : ""}`;
const grund = (id, innen = "") => `<defs>${RASTER(id)}${requisitStift.defs}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const ebenen = (svg, id, n) => { svg.innerHTML = grund(id, "<g></g>".repeat(n)); return [...svg.children].slice(-n); };
const mono = (t, x, y, g, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" fill="${fill}"${mehr}>${t}</text>`;
/* Requisit im Maß k, Fußpunkt (x, y), gedreht um w */
const requisit = (name, k, x, y, w = 0, o = {}) => `<g transform="${lage(x, y, w)}">${REQUISIT[name].zeichne(requisitStift(k, { name, gruen: !!o.gruen }), { ...REQUISIT[name].werte, ...o })}</g>`;
/* Werte nacheinander: [[Wert], [ab, dauer, Wert], …]; Zahlen oder Listen */
const verlauf = (f, l) => { let v = l[0][0]; const m = (a, b, u) => Array.isArray(a) ? a.map((q, i) => m(q, b[i], u)) : mische(a, b, u); for (const [ab, n, z] of l.slice(1)) { if (f < ab) break; v = m(v, z, weich(f, ab, n)); } return v; };
/* Häuserzeile auf der hinteren Gehwegkante und Gehweg, von x0 bis x1 */
function strasse(id, x0, x1, B) {
  const U = B - 58; let g = "", x = x0;
  for (let i = 0; x < x1; i++) {
    const b = [250, 210, 290, 230, 270][i % 5], h = [470, 330, 540, 400, 300, 500, 360][i % 7], s = Math.floor((b - 40) / 74), l = (b - s * 74) / 2;
    g += rechteck(x, U - h, b, h, i % 3 === 1 ? `url(#${id})` : WEISS);
    for (let r = 0; r * 92 + 230 < h; r++) for (let c = 0; c < s; c++) g += rechteck(x + l + 14 + c * 74, U - h + 34 + r * 92, 46, 54, WEISS, 3.5);
    g += rechteck(x + b / 2 - 34, U - 118, 68, 118, INK) + rechteck(x + b / 2 - 44, U - 8, 88, 8); x += b;
  }
  g += `<path d="M${x0 - 40},${U}H${x1 + 40}V${B + 40}H${x0 - 40}Z" fill="${WEISS}"${linie()}/><path d="M${x0 - 40},${B + 40}H${x1 + 40}V${B + 64}H${x0 - 40}Z" fill="${WEISS}"${linie()}/>`;
  let d = ""; for (let q = x0; q < x1; q += 150) d += `M${q + 46},${U}l-46,${B + 40 - U}`;
  return g + strich(d, 3);
}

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
const weichU = u => MENSCH.weich(u);
/* ---- 732 Geige und Bogen: Eine große Hand überreicht beides, die Geige findet ihren Platz, der Bogen nicht ---- */
const p70Geige = {
  n: 236, G: 5.6, X: 1120, B: 930,
  baue(svg) { [this.boden, this.hand, this.leute, this.vorn] = ebenen(svg, "p70a-r", 4); this.boden.innerHTML = NATUR.platte(560, 1560, this.B, { tiefe: 96, dicke: 24 }); this.haende = {}; },
  grosse(auf) { const k = Math.round(auf * 8); return this.haende[k] ||= handZeichnen({ haltung: handMischen("greift", "offen", k / 8 * .7), ansicht: [0, -62, 0], dreh: 78, g: .74, an: [90, 130, 120], vor: [0, "daumen"] }); },
  zeige(f) {
    const { G, X, B } = this, K = 1.12, NIMMT = 34, LOS = 48, DANK = 62, KINN = 96, FRAGT = 132, KRATZT = 176;
    // Geige: [x, y, Winkel] ihres unteren Endes; Bogen: Griff und Winkel (90 zeigt nach oben)
    const ruhe = 4 * Math.sin(f * .09) * (1 - weich(f, NIMMT - 6, 8)), beugt = weich(f, DANK, 12) * (1 - weich(f, DANK + 20, 12));
    const geige = verlauf(f, [[[884, 806, 0]], [NIMMT, 14, [896, 806, 0]], [LOS, 12, [952, 800, 4]], [DANK, 12, [960, 830, 10]], [DANK + 20, 12, [952, 800, 4]], [KINN, 24, [1112, 556, -98]]]);
    const bogen = verlauf(f, [[[944, 812, 90]], [NIMMT, 14, [948, 806, 90]], [LOS, 12, [1010, 762, 84]], [DANK, 12, [1004, 800, 80]], [DANK + 20, 12, [1010, 762, 84]], [KINN, 24, [1290, 668, 92]], [FRAGT, 14, [1310, 560, 90]], [FRAGT + 22, 14, [1310, 566, 272]], [KRATZT, 16, [1322, 520, 42]]]);
    if (f > KRATZT + 14) { const s = 9 * Math.sin((f - KRATZT) * .55) * (1 - weich(f, KRATZT + 34, 10)); bogen[0] += s; bogen[1] -= s * .5; }
    geige[1] += ruhe; bogen[1] += ruhe;
    const hals = (w, l) => [geige[0] + Math.sin(geige[2] * Math.PI / 180) * l, geige[1] - Math.cos(geige[2] * Math.PI / 180) * l];
    // große Hand: lässt los und zieht sich zurück
    const auf = weich(f, LOS - 2, 8), fort = 760 * MENSCH.weich(anteil(f, LOS + 6, 26)) ** 1.4, h = f < LOS + 34 ? this.grosse(auf) : null, HX = hals(0, 236)[0] - 6 + (f > LOS - 4 ? 884 - geige[0] : 0) - fort, HY = 806 - 236 + ruhe;
    const blick = verlauf(f, [[270], [KINN, 20, 318], [FRAGT - 6, 14, 372], [KRATZT, 14, 360]]);
    let p = { wer: "bueschel", g: G, x: X, y: B, blick: blick % 360, lid: MENSCH.lid(f, 5), beine: MENSCH.misch({ beine: steh(X, B, 270, G) }, { beine: steh(X, B, 318, G) }, weich(f, KINN, 20)).beine, kopf: { neig: 14 * beugt }, kruemme: 20 * beugt, lehne: 12 * beugt, mund: f < KINN + 20 ? "froh" : "klein", augen: f > 12 && f < KINN ? "froh" : "punkt" };
    if (f >= FRAGT) p = { ...p, mund: f < KRATZT ? "schief" : "welle", brauen: "skeptisch", seh: [.6 * weich(f, FRAGT, 8) - .2 * weich(f, KRATZT, 10), -.35 * weich(f, FRAGT, 8)], kopf: { neig: 5 * weich(f, FRAGT + 20, 14) } };
    const u = weich(f, NIMMT - 20, 18), greifG = hals(0, f < KINN ? 168 : mische(168, 200, weich(f, KINN, 24))), frei = [{ winkel: [10, 20] }, { winkel: [-8, 16] }];
    p.arme = [{ von: frei[0], nach: { zu: greifG, hand: "faust", lage: "vorn" }, t: u }, { von: frei[1], nach: { zu: [bogen[0], bogen[1]], hand: "faust", lage: "vorn" }, t: u }].map(a => u >= 1 ? a.nach : a);
    const gb = requisit("geige", K, geige[0], geige[1], geige[2], { gruen: true }), bb = `<g transform="${lage(bogen[0], bogen[1], bogen[2])}"><g transform="translate(${-116 * K} ${8 * K})">${REQUISIT.geigenbogen.zeichne(requisitStift(K), { quer: true })}</g></g>`;
    const inHand = f < LOS;
    setze(this.hand, h ? `<g transform="translate(${r1(HX)} ${r1(HY)})">${h.ganz}</g>` + (inHand ? gb + bb + `<g transform="translate(${r1(HX)} ${r1(HY)})">${h.vorn}</g>` : `<g transform="translate(${r1(HX)} ${r1(HY)})">${h.vorn}</g>`) : "");
    setze(this.leute, MENSCH.zeichne({ ...p, ding: inHand ? "" : gb + bb }));
  }
};

/* ---- Faden aus Kaugummi: an beiden Enden dick, in der Mitte dünn ---- */
function gummi([sx, sy], [fx, fy], durch, unten, dick = 40) {
  const L = Math.max(Math.hypot(fx - sx, fy - sy), 1), d = mische(dick, 9, anteil(L, 60, 640)), ob = [], un = [];
  for (let i = 0; i <= 24; i++) { const v = i / 24, X = mische(sx, fx, v), Y = mische(sy, fy, v) + durch * 4 * v * (1 - v), b = d * .3 + 15 * Math.abs(2 * v - 1) ** 6; ob.push([X, Math.min(Y - b, unten)]); un.push([X, Math.min(Y + b, unten + 9)]); }
  return `<path d="M${ecken(ob)}L${ecken(un.reverse())}Z" fill="${WEISS}"${linie()}/>`;
}
/* ---- 733 Der Faden wird länger: loslaufen, je schneller, desto länger ---- */
const p70Faden = {
  n: 168, G: 4.2, B: 900,
  baue(svg) {
    [this.haus, this.pc, this.faden, this.leute] = ebenen(svg, "p70b-r", 4); this.haus.innerHTML = strasse("p70b-r", -60, 2000, this.B);
    this.lauf = person({ wer: "kappe", g: this.G, x: 470, y: this.B, blick: 90, saat: 7, wege: [{ ab: 0, geh: 1540, lauf: true, takt: 9, schritt: 28 }] });
  },
  zeige(f) {
    const { G, B } = this, D = gangdauer(1070, { g: G, lauf: true, takt: 9, schritt: 28 }), HALT = 118;
    // gegen den Faden: am Anfang leicht, am Ende schwer
    const t = f < 60 ? f : 60 + (D - 60) * (1 - (1 - anteil(f, 60, HALT - 60)) ** 1.5), schwer = weich(f, 56, 50), steht = weich(f, HALT, 10);
    let p = this.lauf(Math.min(t, D + 1)); p = { ...p, lid: MENSCH.lid(f, 7), mund: schwer > .3 ? "gepresst" : "froh", brauen: schwer > .3 ? "sorge" : "keine", lehne: (p.lehne || 0) + 17 * schwer };
    if (steht) { const zug = 5 * Math.sin((f - HALT) * .5) * (1 - weich(f, 148, 16)); p.lehne += zug * steht; const b = 1540; p.beine = MENSCH.misch({ beine: steh(b, B, 90, G) }, { beine: [{ fuss: [b + 9 * G, B] }, { fuss: [b - 12 * G, B - 3 * G], winkel: 34 }] }, steht).beine; p.huefte = [2 * steht, 3 * steht]; p.augen = "kneifen"; }
    // neuer Rechner unter dem nahen Arm
    const frei = p.arme; p.arme = [{ winkel: [-6, 52], hand: "faust" }, steht ? { von: frei[1], nach: { winkel: [64, 30], hand: "faust" }, t: steht } : frei[1]];
    const s = MENSCH.stelle(p), M = s.haende[0], neu = requisit("laptop", .74, M[0] + 6, M[1] + 40, -14 + (p.lehne || 0) * .3, { offen: 0 });
    p.ding = neu;
    // alter Rechner: ruckt nur ein Stück mit, kippt an
    const ruck = 26 * weich(f, 26, 16) + 34 * weich(f, 84, 20), kipp = 7 * weich(f, 84, 24) + (f > HALT ? 1.4 * Math.sin(f * 1.1) * (1 - weich(f, 148, 16)) : 0), P = [216 + ruck, B - 2];
    setze(this.pc, `<g transform="translate(${r1(P[0] + 92)} ${P[1]}) rotate(${r1(kipp)}) translate(-92 0)">${requisit("altrechner", .98, 0, 0, 0, { an: 1, gruen: true })}</g>`);
    const F = s.fuesse[0], fx = F[0] - 10, fy = F[1] + 2, L = fx - P[0];
    setze(this.faden, gummi([P[0] + 90, P[1] - 34], [fx, fy], mische(16, 60, anteil(L, 80, 400)) * (1 - .85 * weich(f, 70, 40)) + (f > HALT ? 4 * Math.sin(f * 1.7) * (1 - weich(f, 148, 16)) : 0), B + 6, 44));
    setze(this.leute, MENSCH.zeichne(p));
  }
};
/* ---- 734 Kaugummi in Ruhe gelöst: hinsetzen, abziehen; davor sechs Trittsteine ---- */
const steine = (n, x, y, weit, k) => Array.from({ length: n }, (_, i) => requisit("trittstein", k, x + i * weit, y + (i % 2 ? -10 : 6))).join("");
const p70Loest = {
  n: 226, G: 5, B: 900, X: 420,
  baue(svg) { [this.haus, this.pc, this.leute, this.vorn] = ebenen(svg, "p70c-r", 4); this.haus.innerHTML = strasse("p70c-r", -60, 2000, this.B) + steine(6, 850, this.B + 6, 190, .86); this.pc.innerHTML = requisit("altrechner", .86, this.X - 40, this.B, 0, { an: 1, gruen: true }); },
  zeige(f) {
    const { G, B, X } = this, SITZT = 40, HEBT = 58, ZIEHT = 84, REISST = 128, AB = 140, FERTIG = 176;
    const setzt = weich(f, 18, 24), x = X + 62, stehend = steh(x, B, 90, G), hoch = weich(f, HEBT, 18) * (1 - weich(f, AB, 16));
    // der nahe Fuß kommt auf das andere Knie, die Sohle zeigt nach vorn
    const fuss = [mische(stehend[0].fuss[0], x + 74, hoch), mische(stehend[0].fuss[1], B - 126, hoch)];
    let p = { wer: "kappe", g: G, x, y: B, blick: 90, lid: MENSCH.lid(f, 7), mund: "ruhig", beine: [{ fuss, winkel: -52 * hoch }, stehend[1]], kopf: { neig: 0 } };
    p = MENSCH.misch(p, { ...p, sitz: [X - 6, B - 168], huefte: [0, 0], lehne: 4 }, setzt);
    const s0 = MENSCH.stelle(p).fuesse[0], sohle = [s0[0] + 30 * hoch, s0[1] + 6 - 4 * hoch], zieht = weich(f, ZIEHT, 40), H = [mische(sohle[0] + 10, sohle[0] + 74, zieht), mische(sohle[1], sohle[1] - 74, zieht)], weg_ = weich(f, REISST, 10);
    const M = [H[0] - 10 * weg_, H[1] - 16 * weg_], ablage = weich(f, FERTIG, 20), Z = [mische(M[0], x + 104, ablage), mische(M[1], B - 236, ablage)];
    const u = weich(f, HEBT + 4, 16), greift = [{ zu: Z, hand: f < REISST ? "faust" : "offen", lage: "vorn" }, { zu: [s0[0] - 4, s0[1] - 26], hand: "faust" }], ruht = [{ zu: [x + 20, B - 150] }, { zu: [x + 34, B - 146] }], frei = [{ winkel: [4, 20] }, { winkel: [10, 14] }];
    p.arme = [0, 1].map(i => u < 1 ? { von: setzt > 0 ? { von: frei[i], nach: ruht[i], t: setzt } : frei[i], nach: greift[i], t: u } : i && f > AB ? { von: greift[1], nach: ruht[1], t: weich(f, AB, 14) } : greift[i]);
    p = { ...p, kruemme: 18 * u * (1 - ablage), kopf: { neig: 16 * u * (1 - ablage) }, lehne: (p.lehne || 0) + 6 * u - 8 * zieht * (1 - weg_) - 3 * ablage, mund: f > REISST ? "schmunzeln" : f > ZIEHT ? "gerade" : "ruhig", brauen: f > ZIEHT && f < REISST ? "gerade" : "keine" };
    const alles = MENSCH.stelle(p); Z[0] = alles.haende[0][0] + 10; Z[1] = alles.haende[0][1]; setze(this.leute, alles.svg);
    let v = "";
    if (f < HEBT) v += gummi([X + 34, B - 26], [s0[0] - 18, s0[1] + 2], 8, B + 6, 34);
    else if (f < REISST) v += f < ZIEHT ? `<ellipse cx="${r1(sohle[0])}" cy="${r1(sohle[1])}" rx="22" ry="17" fill="${WEISS}"${linie()} transform="rotate(-38 ${r1(sohle[0])} ${r1(sohle[1])})"/>` : gummi(sohle, Z, 26 * (1 - zieht), 2000, 36);
    // hängt noch am Rechner, bis der Fuß sich hebt; danach klebt der Rest dort
    if (f >= HEBT) v = `<path d="M${X + 22},${B - 4}q6,-34 30,-26q22,-10 26,14q18,4 12,14Z" fill="${WEISS}"${linie()}/>` + v;
    if (f >= REISST) { const g = 1 + .25 * feder(f, REISST, .9, 5); v += `<path transform="${lage(Z[0] + 4, Z[1] - 24, 0, r1(g))}" d="M-24,6C-28,-14 -10,-24 2,-20C20,-26 30,-8 24,6C20,20 -18,22 -24,6Z" fill="${WEISS}"${linie()}/>`; }
    if (f >= REISST && f < REISST + 9) v += strich([[-1, -.4], [-.6, -1], [.2, -1.1]].map(([a, b]) => `M${r1(sohle[0] + 60 + a * 44)},${r1(sohle[1] - 20 + b * 44)}l${a * 26},${b * 26}`).join(""));
    setze(this.vorn, v);
  }
};
/* ---- 735 Saubere Sohle: auf dem ersten von sechs Steinen, ein Blick unter den Schuh ---- */
const p70Sohle = {
  n: 150, G: 5.4, B: 860, X: 430,
  baue(svg) { [this.haus, this.leute, this.vorn] = ebenen(svg, "p70d-r", 3); this.haus.innerHTML = NATUR.wolke(1330, 330, 300, { form: 0 }) + NATUR.wolke(860, 230, 210, { form: 2 }) + NATUR.platte(110, 1830, 906, { tiefe: 150, dicke: 26 }) + requisit("trittstein", 1.7, this.X, this.B + 62) + steine(5, 830, this.B + 50, 220, 1.05); },
  zeige(f) {
    const { G, B, X } = this, HEBT = 22, SIEHT = 44, AB = 104, S = steh(X, B, 90, G), u = weich(f, HEBT, 20) * (1 - weich(f, AB, 18)), dreh = weich(f, SIEHT - 8, 14) * (1 - weich(f, AB - 4, 14)), wackelt = 2.2 * Math.sin(f * .19) * u;
    const fuss = [mische(S[0].fuss[0], X + 108, u), S[0].fuss[1] - 92 * u];
    let p = { wer: "kappe", g: G, x: X, y: B, blick: 90, lid: MENSCH.lid(f, 7), beine: [{ fuss, winkel: -58 * u }, { fuss: [mische(S[1].fuss[0], X - 4, u), S[1].fuss[1]], winkel: 0 }], huefte: [-2 * u, .6 * u], lehne: 3 * u + wackelt, kruemme: 14 * u, kopf: { neig: 17 * dreh }, mund: f < SIEHT + 12 ? "ruhig" : "schmunzeln", brauen: f > SIEHT && f < SIEHT + 26 ? "hoch" : "keine",
      arme: [{ winkel: [-10 - 58 * u + 3 * wackelt, 16], hand: u > .2 ? "offen" : "locker" }, { winkel: [6 + 58 * u - 3 * wackelt, 8], hand: u > .2 ? "offen" : "locker" }] };
    const s = MENSCH.stelle(p); setze(this.leute, s.svg);
    // sauber: drei kurze Striche vor der Sohle
    const [qx, qy] = s.fuesse[0], a = weich(f, SIEHT + 10, 6) * (1 - weich(f, AB - 8, 6));
    setze(this.vorn, a > .05 ? strich([-34, -6, 22].map(w => { const c = Math.cos(w * Math.PI / 180), n = Math.sin(w * Math.PI / 180); return `M${r1(qx + 30 + c * 30)},${r1(qy - n * 30)}l${r1(c * 38 * a)},${r1(-n * 38 * a)}`; }).join(""), 6) : "");
  }
};
/* ---- 736 Das Zielband weicht: Die beiden, die es halten, gehen im selben Tempo rückwärts ---- */
const p70Zielband = {
  n: 262, G: 4.3, B: 850, TEXTE: { ziel: "ZIEL" },
  baue(svg) {
    [this.fern, this.bahn, this.hinten, this.laeufer, this.vorn] = ebenen(svg, "p70e-r", 5); const { G, B } = this;
    this.lauf = person({ wer: "band", g: G, x: 380, y: B, blick: 90, saat: 3, wege: [{ ab: 0, geh: 3080, lauf: true, takt: 8, schritt: 30 }] });
    const D = this.D = gangdauer(2700, { g: G, lauf: true, takt: 8, schritt: 30 }), n = 30, takt = D / (n + 1), schritt = 2700 / (n * G);
    const haelt = (wer, x, y, saat) => person({ wer, g: G, x, y, blick: 270, saat, wege: [{ ab: 0, geh: x + 2700, blick: 270, takt, schritt }, { ab: D + 34, geh: x + 2700 + 74, blick: 270, takt: 11, schritt: 17 }], haltung: [[0, 0, { mund: "ruhig" }]] });
    this.A = haelt("dutt", 1570, B - 78, 5); this.C = haelt("glatze", 1120, B + 74, 9);
  },
  zeige(f) {
    const { G, B, D } = this, cam = verlauf(Math.min(f, D), [[0]]) + mische(0, 2700, Math.min(f / D, 1)) + 70 * weich(f, D - 10, 40);
    // Hecke und Wolken ziehen langsam, die Bahn im Tempo der Füße
    let h = ""; const q = cam * .35; for (let i = 0; i < 4; i++) h += NATUR.wolke(((i * 640 - q) % 2560 + 2560 * 2) % 2560 - 260, 250 + 60 * (i % 2), 260, { form: Math.abs(i) % 3 }); setze(this.fern, h);
    let b = rechteck(-20, B - 130, 1960, 260, WEISS) + rechteck(-20, B + 130, 1960, 24, WEISS) + strich(`M-20,${B - 42}H1940M-20,${B + 40}H1940`, 5), d = "";
    for (let x = -(cam % 300); x < W + 60; x += 300) d += `M${r1(x + 40)},${B - 130}l-90,260`;
    setze(this.bahn, b + strich(d, 3.5));
    const verschoben = p => ({ ...p, x: p.x - cam, beine: p.beine.map(e => ({ ...e, fuss: [e.fuss[0] - cam, e.fuss[1]] })) });
    let l = verschoben(this.lauf(f)); const aus = weich(f, D + 2, 18), blickt = weich(f, D + 58, 14);
    l = { ...l, lid: MENSCH.lid(f, 3), mund: f < D - 30 ? "lachen" : "staunen", brauen: f > 90 ? "sorge" : "keine" };
    if (aus) { const atmet = .06 * Math.sin((f - D) * .36), t = (aus - .55 * blickt) * .62 + atmet, bg = MENSCH.beuge(t); l = MENSCH.misch(l, { ...l, ...bg, kopf: { neig: bg.kopf.neig - 24 * blickt }, mund: blickt > .5 ? "gerade" : "o", augen: blickt > .5 ? "halb" : "zu", brauen: "sorge", arme: [{ zu: [l.x + 5 * G, B - 21 * G], hand: "locker" }, { zu: [l.x + 8 * G, B - 22 * G], hand: "locker" }] }, aus); }
    const a = verschoben(this.A(f)), c = verschoben(this.C(f));
    a.arme = [a.arme[0], { winkel: [58, 26], hand: "faust" }]; c.arme = [c.arme[0], { winkel: [58, 26], hand: "faust" }]; for (const p of [a, c]) { p.lid = MENSCH.lid(f, p === a ? 5 : 9); p.mund = f > D + 34 ? "ruhig" : "laecheln"; }
    const sa = MENSCH.stelle(a), sc = MENSCH.stelle(c), P = sa.haende[1], Q = sc.haende[1], w = Math.atan2(P[1] - Q[1], P[0] - Q[0]) * 180 / Math.PI, L = Math.hypot(P[0] - Q[0], P[1] - Q[1]), durch = 14 + 3 * Math.sin(f * .3);
    const zb = `<g transform="${lage(Q[0], Q[1], w)}"><path d="M0,-21Q${r1(L / 2)},${r1(-21 + durch)} ${r1(L)},-21V21Q${r1(L / 2)},${r1(21 + durch)} 0,21Z" fill="${GRUEN}"${linie()}/>${mono(this.TEXTE.ziel, L * .66, 22, 40)}</g>`;
    setze(this.hinten, sa.svg); setze(this.laeufer, MENSCH.zeichne(l)); setze(this.vorn, zb + sc.svg);
  }
};
/* ---- 737 Zwei Hufe: Sie stemmen sich ein, rutschen ruckweise mit und ziehen zwei Furchen ---- */
const p70Hufe = {
  n: 180,
  baue(svg) { [this.boden, this.furchen, this.hinten, this.vorn] = ebenen(svg, "p70f-r", 4); this.boden.innerHTML = NATUR.platte(40, 1880, 800, { tiefe: 520, dicke: 34 }); },
  /* Lauf mit Zottelhaar und gespaltenem Huf; (x, y) Sohle, oben läuft er aus dem Bild */
  lauf(x, y, zittert, neigt) {
    const o = [x - 330 - neigt, -40], k = [x - 52 + zittert, y - 262], links = [], rechts = [];
    for (let i = 0; i <= 7; i++) { const v = i / 7, m = [mische(o[0], k[0], v), mische(o[1], k[1], v)], b = mische(104, 66, v); links.push([m[0] - b, m[1] + 14], [m[0] - b - (i % 2 ? 22 : 12), m[1] + 56]); rechts.push([m[0] + b, m[1] - 14], [m[0] + b + (i % 2 ? 12 : 20), m[1] + 30]); }
    const zotten = [[-102, -178], [-84, -140], [-62, -162], [-40, -130], [-16, -158], [8, -128], [32, -160], [56, -134], [78, -176]].map(([a, b]) => [x + a + zittert * .6, y + b]);
    const huf = (a, b, c, d) => `<path d="M${r1(x + a)},${y - 150}L${r1(x + b)},${y - 150}L${r1(x + d)},${y - 16}Q${r1(x + d + 4)},${y} ${r1(x + d - 16)},${y}H${r1(x + c)}Z" fill="${INK}"${linie(6)}/>`;
    return huf(-86, -4, -104, 6) + huf(4, 72, 20, 126) +
      vieleck([...links, ...zotten, ...rechts.reverse()], WEISS, 6) + strich([[.3, -20], [.45, 24], [.62, -14], [.78, 18]].map(([v, q]) => `M${r1(mische(o[0], k[0], v) + q)},${r1(mische(o[1], k[1], v))}q10,26 4,52`).join(""), 4);
  },
  zeige(f) {
    // halten, rutschen, halten, rutschen
    const weit = 250 * weich(f, 26, 22) + 170 * weich(f, 66, 16) + 330 * weich(f, 104, 30), rutscht = [26, 66, 104].some((a, i) => f >= a && f < a + [22, 16, 30][i]), z = f < 150 ? (rutscht ? 5 : 3) * Math.sin(f * 2.1) : 3 * Math.sin(f * 2.1) * (1 - weich(f, 150, 24)), neigt = 26 * weich(f, 4, 16) + 16 * weich(f, 104, 26);
    const X = [560 + weit, 760 + weit], Y = [668, 850], START = [470, 660]; let g = "";
    [0, 1].forEach(i => {
      const a = START[i], e = X[i] - 40, y = Y[i], ob = [], un = []; for (let x = a; x < e; x += 34) { const w = 17 + 5 * zufall(Math.floor(x / 34) + i * 40), r = Math.min(1, (x - a) / 60 + .2); ob.push([x, y - 12 - w * r]); un.push([x, y - 8 + w * r]); }
      ob.push([e, y - 34]); un.push([e, y + 14]); g += vieleck([...ob, ...un.reverse()], INK, 5);
      for (let x = a + 50; x < e - 60; x += 96 + 70 * zufall(x)) { const q = zufall(x + i); g += vieleck([[x, y + 24], [x + 8 + 10 * q, y + 12 - 14 * q], [x + 26 + 18 * q, y + 14], [x + 34 + 20 * q, y + 28]], WEISS, 4); }
      // aufgeworfene Erde vor dem Huf wächst mit
      const h = 26 + 40 * Math.min(weit / 600, 1), v = X[i] + 116; g += vieleck([[v - 24, y + 14], [v - 14, y - h * .8], [v + 12, y - h], [v + 34, y - h * .55], [v + 58, y - h * .5], [v + 86, y + 14]], WEISS, 5) + strich(`M${r1(v + 6)},${r1(y - h * .5)}l16,10M${r1(v + 34)},${r1(y - h * .2)}l16,4`, 4);
      if (rutscht) for (let k = 0; k < 4; k++) { const t = (f * 2 + k * 5 + i * 3) % 14, s = v + 40 + k * 14 + t * 6; g += vieleck([[0, 0], [15, -5], [20, 9], [5, 14]].map(([p, q]) => [s + p, y - h - 10 - t * 7 + t * t * .7 + q]), INK, 3); }
    });
    setze(this.furchen, g); setze(this.hinten, this.lauf(X[0], Y[0], z, neigt)); setze(this.vorn, this.lauf(X[1], Y[1], -z, neigt));
  }
};
/* ---- 738 Spur und Flut: Der Stein kommt weg, dann wischt das Wasser die Spur aus ---- */
const p70Spur = {
  n: 306, G: 4.6, L: 60, R: 1860, Y: 800, T: 380,
  baue(svg) {
    [this.fest, this.spur, this.wasser, this.leute] = ebenen(svg, "p70g-r", 4); const { L, R, Y, T } = this, e = T * .9; this.oben = Y - T * .62; this.unten = Y + T * .38;
    this.flaeche = [[L + e * .6, this.oben], [R - e * .6, this.oben], [R + e * .4, this.unten], [L - e * .4, this.unten]];
    let p = ""; for (let i = 0; i < 26; i++) { const x = 260 + 1420 * zufall(i * 3 + 1), y = this.oben + 26 + (T - 60) * zufall(i * 5 + 2); p += `M${r1(x)},${r1(y)}h${i % 3 ? 5 : 16}`; }
    this.fest.innerHTML = `<defs><clipPath id="p70g-c"><polygon points="${ecken(this.flaeche)}"/></clipPath></defs>` + NATUR.wolke(420, 300, 280, { form: 1 }) + NATUR.wolke(1340, 230, 330, { form: 0 }) + NATUR.platte(L, R, Y, { tiefe: T, dicke: 26 }) + strich(p, 3.5);
    this.tritte = Array.from({ length: 6 }, (_, i) => [690 + i * 80, 846 + (i % 2 ? 26 : -22), i === 5 ? -26 : i === 4 ? 12 : 0]);
  },
  zeige(f) {
    const { G, oben, unten, Y } = this, YP = 742, STEIN = [1200, 852], HEBT = 34, TRAEGT = 74, X1 = 1200, X2 = 480, D = gangdauer(X1 - X2, { g: G, takt: 9, schritt: 21 }), DA = TRAEGT + D, LEGT = DA + 4, FLUT = LEGT + 34;
    // Wasserlinie: kommt, bleibt kurz, geht zurück
    const wl = verlauf(f, [[2300], [FLUT, 40, 650], [FLUT + 40, 10, 610], [FLUT + 54, 40, 1500]]), kante = (y, d = 0) => wl + d + (y - Y) * .5 + 20 * Math.sin(y * .045 + f * .05) + 10 * Math.sin(y * .1 - f * .07);
    const frei = f < FLUT ? 9999 : f < FLUT + 50 ? wl - 20 : -1;
    setze(this.spur, this.tritte.filter(([x]) => x < frei - 30).map(([x, y, w]) => `<g transform="${lage(x, y, w, 1.45)}"><path d="M-6,-11C10,-16 34,-13 36,0C34,13 10,14 -6,10C-10,4 -10,-5 -6,-11Z" fill="${INK}"/><path d="M-32,-9C-24,-13 -16,-12 -13,-10V9C-16,12 -24,12 -32,8C-36,3 -36,-4 -32,-9Z" fill="${INK}"/></g>`).join("") + (f < FLUT + 10 ? strich("M1140,838l30,-14M1144,858l34,4", 4) : ""));
    if (wl < 2200) { const l = [], s = []; for (let y = oben - 20; y <= unten + 20; y += 14) { l.push([kante(y), y]); s.push([kante(y, 34 + 12 * Math.sin(y * .07 + 1)), y]); }
      setze(this.wasser, NATUR.moire("p70g-m", f, { tempo: 1 }) + `<g clip-path="url(#p70g-c)"><polygon points="${ecken([...l, [2300, unten + 20], [2300, oben - 20]])}" fill="${WEISS}"/><polygon points="${ecken([...s, [2300, unten + 20], [2300, oben - 20]])}" fill="url(#p70g-m)"/>${strich("M" + ecken(l).replaceAll(" ", "L"), 5)}${strich("M" + ecken(s).replaceAll(" ", "L"), 3.5)}</g>` + vieleck(this.flaeche, "none", 5)); } else setze(this.wasser, "");
    // Person: bückt sich nach dem Stein, trägt ihn auf die trockene Seite, legt ihn ab
    const buck = weich(f, HEBT - 20, 20) * (1 - weich(f, HEBT + 6, 24)), leg = weich(f, LEGT, 16) * (1 - weich(f, LEGT + 20, 18)), dreh = MENSCH.weich(anteil(f, TRAEGT - 14, 12));
    this.weg = this.weg || person({ wer: "dutt", g: G, x: X1, y: YP, blick: 270, saat: 4, wege: [{ ab: TRAEGT, geh: X2, takt: 9, schritt: 21 }] });
    let p = this.weg(f); const hat = f >= HEBT && f < LEGT + 18, vorn = [p.x - 17 * G, YP - 36 * G + 2 * Math.sin(f * .7) * (f > TRAEGT && f < DA ? 1 : 0)];
    const boden1 = [X1 - 92, YP + 6], boden2 = [X2 - 92, YP + 6];
    // der Stein liegt am Ende der Spur; aufgehoben wird er vor der Person
    const st = verlauf(f, [[[STEIN[0] - 96, 800]], [HEBT, 26, vorn.map((v, i) => i ? v + 34 : v)]]), pos = f < HEBT + 26 ? st : f < LEGT ? [vorn[0], vorn[1] + 34] : verlauf(f, [[[vorn[0], vorn[1] + 34]], [LEGT, 16, [boden2[0], 772]]]);
    const h1 = [pos[0] + 26, pos[1] - 34], h2 = [pos[0] - 14, pos[1] - 26], u = f < HEBT ? weich(f, HEBT - 18, 18) : 1 - weich(f, LEGT + 18, 14), b = MENSCH.beuge(Math.max(buck, leg) * .92);
    p = { ...p, ...(buck || leg ? { ...b, beine: p.beine } : {}), lid: MENSCH.lid(f, 4), mund: hat && f < DA ? "gepresst" : f > FLUT ? "ruhig" : "ruhig", lehne: (b.lehne || 0) * (buck || leg ? 1 : 0) - (hat && !buck && !leg ? 5 : 0) };
    const ruhe = p.arme; p.arme = [0, 1].map(i => ({ von: ruhe[i], nach: { zu: i ? h1 : h2, hand: "faust" }, t: u })); if (u >= 1) p.arme = p.arme.map(a => a.nach); if (u <= 0) p.arme = ruhe;
    if (f > LEGT + 40) { const t = weich(f, LEGT + 40, 16), q = 270 + 180 * t; p = { ...p, blick: q % 360, arme: [{}, {}], beine: MENSCH.misch({ beine: steh(X2, YP, 270, G) }, { beine: steh(X2, YP, 450, G).slice() }, t).beine, lehne: 0, kruemme: 0, huefte: [0, 0], kopf: { neig: 6 * t } }; }
    const stein = `<g transform="${lage(pos[0], pos[1])}">${vieleck([[-56, 0], [-62, -30], [-34, -62], [8, -70], [46, -50], [60, -14], [50, 0]], WEISS, 5)}${strich("M-34,-62L-18,-34L-62,-30M-18,-34L22,-26L46,-50M22,-26L30,0", 3.5)}</g>`;
    setze(this.leute, u > .5 ? MENSCH.zeichne({ ...p, ding: stein }) : f < HEBT ? MENSCH.zeichne(p) + stein : stein + MENSCH.zeichne(p));
  }
};
/* ---- 739 Umriss aus drei Angaben: Der Name ist abgedeckt, die drei übrigen führen zu demselben Umriss ---- */
const p70Umriss = {
  n: 210, TEXTE: { a: "KURS", b: "WOCHENTAG", c: "BERUF" }, X: 1440, B: 930, G: 7.6,
  baue(svg) {
    [this.blatt, this.balken, this.linien, this.wer] = ebenen(svg, "p70h-r", 4); const { X, B, G, TEXTE } = this;
    this.zeilen = [430, 570, 710]; const t = [TEXTE.a, TEXTE.b, TEXTE.c];
    this.blatt.innerHTML = vieleck([[190, 96], [820, 96], [900, 176], [900, 850], [190, 850]], WEISS, 5) + vieleck([[820, 96], [820, 176], [900, 176]], WEISS, 5) +
      strich("M262,268c16,-54 40,-66 34,-22c-4,34 22,30 34,2c8,-22 24,-20 18,4c-4,20 14,18 24,-2c10,-24 30,-26 24,0c-4,20 18,16 26,-4c8,-20 24,-16 20,4c-2,16 20,12 34,-2M530,212c-22,70 -30,86 -8,72c24,-16 44,-60 30,-62c-18,-2 -20,60 8,56c18,-2 26,-34 38,-34c12,0 -8,34 10,34c16,0 22,-34 36,-34c14,0 -8,36 14,34c18,-2 24,-24 40,-30") + strich("M262,330H800", 3.5) +
      this.zeilen.map((y, i) => rechteck(262, y - 46, 330, 84, WEISS, 4) + mono(t[i], 427, y + 10, 46) + strich(`M626,${y - 14}h170M626,${y + 16}h${[120, 150, 96][i]}`, 3.5)).join("");
    const p = { g: G, x: X, y: B, blick: 0, beine: steh(X, B, 0, G), augen: "keine", mund: "keiner", arme: [{}, {}] };
    this.figur = MENSCH.zeichne(p); this.wer.innerHTML = `<defs><clipPath id="p70h-c"><rect x="1000" y="0" width="900" height="0"/></clipPath></defs><g clip-path="url(#p70h-c)" stroke-dasharray="17 13">${this.figur.replaceAll(WEISS, PAPIER)}</g><g>${this.figur}</g>`;
    this.schnitt = this.wer.querySelector("clipPath rect"); [this.strichel, this.voll] = [...this.wer.children].slice(1);
  },
  zeige(f) {
    const { X, B, G, zeilen } = this, u = weich(f, 14, 20); setze(this.balken, u > .01 ? rechteck(246, 196, 572 * u, 104, INK, 5) : "");
    // jede Linie bringt ein Drittel des Umrisses mit
    const ZIEL = [[X - 118, B - 81 * G], [X - 124, B - 40 * G], [X - 104, B - 5 * G]], AB = [48, 84, 120]; let d = "", hoch = 0;
    AB.forEach((a, i) => { const v = weich(f, a, 24); if (v < .01) return; const A = [900, zeilen[i]], Z = ZIEL[i], m = 1060 + i * 50, l1 = m - A[0], l2 = Math.abs(Z[1] - A[1]), l3 = Z[0] - m, L = (l1 + l2 + l3) * v, s = Math.sign(Z[1] - A[1]);
      d += `M${A[0]},${A[1]}H${r1(A[0] + Math.min(L, l1))}` + (L > l1 ? `V${r1(A[1] + s * Math.min(L - l1, l2))}` : "") + (L > l1 + l2 ? `H${r1(m + L - l1 - l2)}` : ""); hoch += weich(f, a + 20, 14); });
    const y0 = B - 104 * G; this.schnitt.setAttribute("y", y0); this.schnitt.setAttribute("height", r1(Math.max(hoch, 0) / 3 * 110 * G));
    setze(this.linien, d ? strich(d, 5) : ""); const fest = f >= 166; this.strichel.setAttribute("display", fest ? "none" : "inline"); this.voll.setAttribute("display", fest ? "inline" : "none");
  }
};
/* ---- 740 Das Band hört nicht auf: Es wickelt sich hinter der Person ab ---- */
const p70Band = {
  n: 248, G: 4.8, B: 900,
  baue(svg) {
    [this.welt] = ebenen(svg, "p70i-r", 1); this.welt.innerHTML = "<g></g><g></g><g></g>"; [this.haus, this.band, this.leute] = this.welt.children; this.haus.innerHTML = strasse("p70i-r", -700, 4300, this.B);
    this.weg = person({ wer: "dutt", g: this.G, x: 700, y: this.B, blick: 90, saat: 6, wege: [{ ab: 0, geh: 2380, takt: 12, schritt: 22 }] });
  },
  zeige(f) {
    const { G, B } = this, D = gangdauer(1680, { g: G, takt: 12, schritt: 22 }), halt = weich(f, D + 6, 14); let p = this.weg(f); const wippt = 3 * Math.sin(f * .52) * (f < D ? 1 : 0), x = p.x;
    const K = 1.12, pk = [x + 27 * G, B - 26 * G + wippt], h = [[pk[0] - 74, pk[1] - 40], [pk[0] - 30, pk[1] + 2]];
    p = { ...p, lid: MENSCH.lid(f, 6), mund: halt > .5 ? "o" : "laecheln", brauen: halt > .5 ? "hoch" : "keine", augen: halt > .5 ? "gross" : "punkt", arme: [{ zu: h[1], hand: "offen", lage: "vorn" }, { zu: [pk[0] + 10, pk[1] + 2], hand: "offen" }], lehne: (p.lehne || 0) - 3, seh: [-1 * halt, .5 * halt], kopf: { neig: -10 * halt } };
    // Band auf dem Boden: liegt, wo es hingefallen ist; dahinter läuft es aus dem Bild
    const liegt = q => [q + 34 * Math.sin(q / 47), B + 6 + 20 * Math.sin(q / 47 + 1.2) + 9 * Math.sin(q / 131)], l = [], ab = x - 190; for (let q = -760; q <= ab; q += 12) l.push(liegt(q));
    const e = liegt(ab), S = [pk[0] - 30, pk[1] - 112 * K], w = 10 * Math.sin(f * .2), bogen = `M${ecken(l).replaceAll(" ", "L")}C${r1(e[0] + 50)},${r1(e[1] + 10)} ${r1(x - 150 + w)},${B - 90} ${r1(x - 118 + w)},${B - 200}S${r1(x - 40)},${r1(S[1] - 60)} ${r1(S[0])},${r1(S[1])}`;
    setze(this.band, strich(bogen, 22) + strich(bogen, 12).replace(INK, GRUEN));
    setze(this.leute, MENSCH.zeichne({ ...p, ding: requisit("paket", K, pk[0], pk[1], wippt * .6, { schleife: 1, gruen: true }) }));
    this.welt.setAttribute("transform", `translate(${r1(-(x - 700) * .985 - 330 * weich(f, 10, 80) + 330 * weich(f, 10, 80) * 2 - 330 * weich(f, 10, 80))} 0)`);
  }
};
/* ---- Hydra aus der Nähe, wie in WESEN.md: Kopf mit Brillenaugen, Hals als Schlauch ---- */
const schlauch = (d, w) => strich(d, w + 10) + strich(d, w).replace(INK, WEISS);
function hydrakopf(x, y, r, { art = 0, zu = 0, seh = [0, 0], w = 0, pflaster = false } = {}) {
  const q = r * .36, auge = s => { const X = s * q, Y = -r * .16; return `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(q)}" fill="${WEISS}"${linie()}/>` + (zu > .6 ? strich(`M${r1(X - q * .62)},${r1(Y + 2)}Q${r1(X)},${r1(Y + q * .5)} ${r1(X + q * .62)},${r1(Y + 2)}`) : `<circle cx="${r1(X + seh[0] * q * .4)}" cy="${r1(Y + seh[1] * q * .4)}" r="${r1(q * .46)}" fill="${INK}"/>` + (art === 2 ? `<path d="M${r1(X - q)},${r1(Y)}A${r1(q)},${r1(q)} 0 0 1 ${r1(X + q)},${r1(Y)}Z" fill="${WEISS}"${linie()}/>` : "")); };
  const mund = zu > .6 ? strich(`M${r1(-r * .16)},${r1(r * .46)}q${r1(r * .16)},${r1(r * .12)} ${r1(r * .32)},0`) : art === 0 ? strich(`M${r1(-r * .4)},${r1(r * .36)}Q0,${r1(r * .72)} ${r1(r * .4)},${r1(r * .36)}`) + `<path d="M${r1(r * .06)},${r1(r * .54)}q${r1(r * .02)},${r1(r * .28)} ${r1(r * .16)},${r1(r * .24)}q${r1(r * .14)},${r1(-r * .04)} ${r1(r * .06)},${r1(-r * .3)}" fill="${WEISS}"${linie()}/>` : art === 1 ? `<ellipse cx="0" cy="${r1(r * .52)}" rx="${r1(r * .13)}" ry="${r1(r * .16)}" fill="${INK}"/>` : strich(`M${r1(-r * .3)},${r1(r * .5)}L${r1(r * .34)},${r1(r * .42)}`);
  return `<g transform="${lage(x, y, w)}"><circle r="${r}" fill="${WEISS}"${linie(6)}/>${auge(-1)}${auge(1)}${mund}${pflaster ? `<g transform="rotate(-24) translate(${r1(-r * .1)} ${r1(-r * .78)})">${rechteck(-r * .34, -r * .11, r * .68, r * .22, WEISS, 4)}${strich(`M${r1(-r * .1)},${r1(-r * .11)}v${r1(r * .22)}M${r1(r * .1)},${r1(-r * .11)}v${r1(r * .22)}`, 3.5)}</g>` : ""}</g>`;
}
/* ---- 741 Hydra am Fenster: Eine Frage wird gestrichen, der Platz ist sofort wieder besetzt ---- */
const p70Hydra = {
  n: 246, TEXTE: { frage: "?" },
  baue(svg) {
    [this.aussen, this.rahmen, this.zettel, this.hand] = ebenen(svg, "p70j-r", 4); this.F = [300, 90, 1320, 690];
    const [x, y, b, h] = this.F; this.rahmen.innerHTML = `<path d="M${x - 40},${y - 40}H${x + b + 40}V${y + h + 30}H${x - 40}ZM${x},${y}V${y + h}H${x + b}V${y}Z" fill="${WEISS}" fill-rule="evenodd"${linie(6)}/>` + rechteck(x - 90, y + h + 30, b + 180, 44, WEISS, 6) + strich(`M${x - 40},${y - 40}L${x},${y}M${x + b + 40},${y - 40}L${x + b},${y}`, 4);
    const id = "p70j-c"; this.aussen.innerHTML = `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${b}" height="${h}"/></clipPath></defs><g clip-path="url(#${id})">${rechteck(x, y, b, h, WEISS, 0)}<g></g></g>`; this.koepfe = this.aussen.querySelector("g").lastElementChild;
    const h0 = handZeichnen({ haltung: "stift", ansicht: "seite", g: .74, dreh: -34 }), s = h0.stift, a = s.winkel * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), P = (l, q) => [s.x + c * l - n * q, s.y + n * l + c * q];
    this.stift = [s.x, s.y]; this.haelt = h0.ganz + vieleck([P(0, 0), P(46, -17), P(400, -17), P(400, 17), P(46, 17)], GRUEN, 6) + vieleck([P(0, 0), P(24, -9), P(24, 9)], INK, 3) + h0.vorn;
    this.haelt2 = handZeichnen({ haltung: "stift", ansicht: "seite", g: .74, dreh: -34, vor: [0, "daumen"] }).vorn;
  },
  zeige(f) {
    const XK = [560, 960, 1360], YK = 500, R = 112, S1 = 40, S2 = 138, WEG = 26, NEU = 40; let k = "", z = "";
    // je Platz: der alte Kopf und, sobald er gestrichen ist, der neue
    const streicht = [null, S1, S2];
    XK.forEach((x, i) => {
      const s = streicht[i], t = s === null ? -1 : f - s, wippt = 9 * Math.sin(f * .07 + i * 2), blick = f > S1 - 20 && f < S1 + 34 ? [Math.sign(960 - x) || 0, -.8] : f > S2 - 20 && f < S2 + 34 ? [Math.sign(1360 - x) || 0, -.8] : [.3 * Math.sin(f * .05 + i), .2];
      const kopf = (tief, o) => { const y = YK + tief + wippt, xx = x + 14 * Math.sin(f * .05 + i * 1.7); return schlauch(`M${x + (960 - x) * .3},${860}C${x + (960 - x) * .12},${r1(760 + tief * .4)} ${r1(xx)},${r1(y + 230)} ${r1(xx)},${r1(y + o.r * .8)}`, o.r * .78) + hydrakopf(xx, y, o.r, o); };
      const lid = MENSCH.lid(f, i * 5 + 2);
      if (t < WEG + 12) k += kopf(t < WEG ? 0 : 640 * anteil(t, WEG, 10) ** 1.6, { r: R, art: t > 6 ? 1 : i, seh: blick, zu: lid });
      if (t >= NEU) { const u = anteil(t, NEU, 9), ueber = 26 * feder(t, NEU + 9, .55, 6); k += kopf(560 * (1 - weichU(u)) - ueber, { r: R * .94, art: i === 1 ? 2 : 0, seh: blick, zu: lid, pflaster: true }); }
      // Zettel an der Scheibe
      const blatt = (y, w, q) => `<g transform="${lage(x, y, w)}">${rechteck(-74, -78, 148, 156, WEISS)}${rechteck(-26, -92, 52, 26, `url(#p70j-r)`, 3.5)}${mono(this.TEXTE.frage, 0, 44, 132)}${q > .01 ? strich(`M-92,52L${r1(-92 + 184 * q)},${r1(52 - 104 * q)}`, 13) : ""}</g>`;
      const YZ = 214; if (t < WEG + 16) { const q = weich(t, 0, 12), fa = Math.max(t - WEG, 0); if (t < WEG + 16) z += blatt(YZ + 3.4 * fa * fa, [-3, 2, 4][i] + fa * 2.2, t < 0 ? 0 : q); }
      if (t >= NEU + 10) { const u = anteil(t, NEU + 10, 6); z += blatt(mische(YZ + 150, YZ, weichU(u)), [0, -5, -4][i], 0); }
    });
    // die Zettel fallen hinter das Fensterbrett
    setze(this.koepfe, k); setze(this.zettel, `<g clip-path="url(#p70j-c)">${z}</g>`);
    const strecke = s => [[s - 26, 24, 0], [s, 12, 1]], ort = verlauf(f, [[[1560, 700]], [S1 - 28, 26, [868, 266]], [S1, 12, [1052, 162]], [S1 + 16, 18, [1250, 330]], [S1 + 58, 20, [1230, 380]], [S2 - 26, 24, [1268, 266]], [S2, 12, [1452, 162]], [S2 + 16, 18, [1600, 330]], [S2 + 62, 22, [1540, 470]]]), zuckt = f > S1 + NEU && f < S1 + NEU + 14 || f > S2 + NEU && f < S2 + NEU + 14 ? 6 * Math.sin(f * 1.6) : 0;
    setze(this.hand, `<g transform="translate(${r1(ort[0] - this.stift[0])} ${r1(ort[1] - this.stift[1] + zuckt)})">${this.haelt}${this.haelt2}</g>`);
  }
};
/* ---- 742 Hydra auf der Treppe: auf jeder Stufe ein schlafender Kopf ---- */
const p70Schlaf = {
  n: 192,
  baue(svg) {
    [this.treppe, this.tier] = ebenen(svg, "p70k-r", 2); const B = 900, X = 190, b = 330, h = 128; let d = `M${X},${B}`; for (let i = 0; i < 3; i++) d += `V${B - h * (i + 1)}H${X + b * (i + 1)}`; d += `V${B - h * 4}H1760V${B}Z`;
    this.S = [0, 1, 2].map(i => [X + b * i + 150, B - h * (i + 1)]); this.oben = B - h * 4;
    this.treppe.innerHTML = NATUR.platte(90, 1830, B, { tiefe: 60, dicke: 24 }) + `<path d="${d}" fill="${WEISS}"${linie()}/>` + `<path d="M${X + b * 3},${B - h * 4}h0V${B}H1760V${B - h * 4}Z" fill="url(#p70k-r)"${linie()}/>` + strich([1, 2, 3].map(i => `M${X + b * i},${B - h * i}V${B}`).join(""), 3.5);
  },
  zeige(f) {
    const a = (n, v) => Math.sin(PI2 * (f / n + v)), { S, oben } = this, R = 74; let g = "";
    const KX = 1480, atmet = 1 + .018 * a(96, 0), fuss = x => `<path d="M${x - 62},${oben}c-4,-30 16,-44 58,-44s62,14 58,44Z" fill="${WEISS}"${linie(6)}/>`;
    // von hinten nach vorn: der längste Hals zuerst
    [0, 1, 2].forEach(i => {
      const [x, y] = S[i], hb = 3 * a([96, 64, 96][i], i * .3), ky = y - R - 2 + hb * .4, d = [`M1390,${oben - 120}C1240,${oben - 210} 1130,${oben - 40} 960,${oben + 60}S700,${oben + 120} 620,${oben + 210}S${x + 190},${y - 74} ${x + 40},${y - 48}`, `M1400,${oben - 90}C1260,${oben - 130} 1190,${oben + 10} 1080,${oben + 70}S${x + 210},${y - 60} ${x + 40},${y - 46}`, `M1410,${oben - 60}C1300,${oben - 70} 1260,${oben + 30} 1190,${oben + 66}S${x + 100},${y - 46} ${x + 40},${y - 44}`][i];
      g += schlauch(d, 58) + hydrakopf(x, ky, R, { zu: 1, art: i, w: [-13, 9, -8][i] + 1.6 * a([96, 64, 96][i], i * .3), pflaster: i === 1 });
    });
    g += fuss(KX - 84) + fuss(KX + 88) + `<g transform="translate(${KX} ${oben - 14}) scale(${r1(100 * (2 - atmet)) / 100} ${Math.round(atmet * 1000) / 1000})"><path d="M-196,-18C-214,-150 -120,-216 0,-216S214,-150 196,-18C150,8 -150,8 -196,-18Z" fill="${WEISS}"${linie(6)}/></g>`;
    setze(this.tier, g);
  }
};
/* ---- 743 Eimerkette ohne Lücke: Hand reicht an Hand; mit Aufschriften oder mit der Person, die in die Lücke getreten ist ---- */
const p70Eimer = {
  n: 264, varianten: { woerter: "Vier Aufschriften", geschlossen: "Lücke geschlossen" }, TEXTE: { a: "E-MAIL", b: "TABELLE", c: "KURS-\nPROGRAMM", d: "BUCH-\nHALTUNG" }, G: 7.2, B: 930,
  baue(svg, v) { this.wort = v !== "geschlossen"; [this.boden, this.leute, this.vorn] = ebenen(svg, "p70l-r", 3); this.boden.innerHTML = NATUR.platte(-60, 1980, this.B, { tiefe: 110, dicke: 24 }) + (this.wort ? "" : `<path d="M690,${this.B + 14}C700,${this.B - 34} 860,${this.B - 48} 990,${this.B - 42}C1130,${this.B - 46} 1240,${this.B - 26} 1236,${this.B + 6}C1230,${this.B + 34} 1080,${this.B + 32} 960,${this.B + 34}C820,${this.B + 40} 690,${this.B + 40} 690,${this.B + 14}Z" fill="url(#p70l-r)"${linie(4)}/>`); },
  eimer(x, y, w, t) { return `<g transform="${lage(x, y, w)}"><path d="M-88,58C-84,-20 84,-20 88,58" fill="none"${linie(6)}/>${vieleck([[-98, 56], [98, 56], [76, 206], [-76, 206]], this.wort ? WEISS : INK, 5)}${this.wort ? strich("M-94,80H94", 3.5) + t.split("\n").map((q, i, l) => mono(q, 0, 146 + (i - (l.length - 1) / 2) * 34, l.length > 1 ? 28 : 34)).join("") : `<path d="M-98,56H98L94,82Q46,68 0,82T-94,82Z" fill="url(#p70l-r)"${linie(4)}/>` + strich("M-80,146H80", 4).replace(INK, WEISS)}</g>`; },
  zeige(f) {
    const { G, B } = this, T = 66, HALB = T / 2, XP = [344, 960, 1576], R = 308, Y0 = B - 58 * G, t = f % this.n, T4 = Object.values(this.TEXTE);
    // Eimer i kommt alle T Bilder; bei jeder Person bleibt er ein halbes T: ein Schwung von links nach rechts
    const stelleVon = u => { const n = Math.floor(u / HALB), v = u / HALB - n, s = weichU((v - .16) / .68), x0 = XP[0] - R + n * 2 * R; return n < 0 ? [mische(XP[0] - R - 260, XP[0] - R, weichU(1 + u / 14)), Y0] : n > 2 ? [mische(XP[2] + R, XP[2] + R + 260, weichU((u - 3 * HALB) / 14)), Y0] : [x0 + 2 * R * s, Y0 + 62 * Math.sin(Math.PI * s)]; };
    const da = []; for (let i = -1; i < 5; i++) { const u = t - i * T; if (u > -14 && u < 3 * HALB + 14) da.push([((i % 4) + 4) % 4, u, stelleVon(u)]); }
    // am Ende des Laufs steht schon der erste Eimer wieder bereit
    let vorn = da.map(([i, u, p]) => this.eimer(p[0], p[1], 5 * Math.sin(PI2 * u / HALB), T4[i])).join(""), leute = "";
    ["glatze", this.wort ? "dutt" : "scheitel", "bueschel"].forEach((wer, j) => {
      // eigene Zeit: 0 nimmt links, HALB gibt rechts ab, danach leer zurück
      const q = (((t - j * HALB) % T) + T) % T, hin = q < HALB, s = hin ? weichU((q / HALB - .16) / .68) : 1 - weichU((q / HALB - 1 - .12) / .72), seite = s * 2 - 1, x = XP[j], b = 46 * seite;
      const hand = hin ? [x + R * seite, Y0 + 62 * Math.sin(Math.PI * s)] : [x + (R - 40) * seite, Y0 + 40 + 100 * Math.sin(Math.PI * s)];
      const p = { wer, g: G, x: x + 26 * seite, y: B, blick: (b + 360) % 360, lid: MENSCH.lid(f % 264, j * 4 + 1), beine: steh(x, B, 0, G), mund: this.wort ? "ruhig" : "laecheln", huefte: [2.4 * seite, .8 * Math.sin(Math.PI * s)], kopf: { neig: j === 2 && !this.wort ? 5 * Math.max(0, Math.sin(PI2 * t / 66)) : 0 }, seh: [.5 * seite, .2],
        arme: [-1, 1].map(k => ({ zu: hin ? [hand[0] + k * 19, hand[1] + 2] : [hand[0] + k * 44, hand[1]], hand: hin ? "faust" : "offen", lage: "vorn" })) };
      leute += MENSCH.zeichne({ ...p, arme: p.arme }) ; this.h = this.h || [];
    });
    setze(this.leute, leute); setze(this.vorn, vorn);
  }
};

Object.assign(EFFEKTE, { p70Geige, p70Faden, p70Loest, p70Sohle, p70Zielband, p70Hufe, p70Spur, p70Umriss, p70Band, p70Hydra, p70Schlaf, p70Eimer });
}
