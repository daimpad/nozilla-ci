/* Metaphern, Paket 80: Tore, Fäden, Türen, ein Satz auf Schienen (939 bis 950).
   Aufbau: EFFEKTE.md, Bauweise. Leute aus kern/mensch.js, Dinge aus den Requisiten (kern/requisit*.js), alles aus dem Bild f gerechnet. */
"use strict";
{
const B = 868, RAD = Math.PI / 180;                                    // Standlinie; Maß eines Requisits neben einer Figur mit g: g / 4.5
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), w3 = t => { t = klemm(t); return t * t * (3 - 2 * t); };
const weich = (f, ab, n) => w3((f - ab) / n), puls = (f, ab, n) => Math.sin(Math.PI * klemm((f - ab) / n));
const feder = (f, ab, takt = 0.7, zaeh = 7) => f < ab ? 0 : Math.exp(-(f - ab) / zaeh) * Math.sin((f - ab) * takt);
const steh = MENSCH.stand, mal = p => MENSCH.zeichne(p);
/* Zwischenwerte aus Stützpunkten [[Bild, Wert], …], dazwischen weich */
const fahrt = (f, p) => { let w = p[0][1]; for (let i = 1; i < p.length; i++) if (f > p[i - 1][0]) w = mische(p[i - 1][1], p[i][1], w3((f - p[i - 1][0]) / (p[i][0] - p[i - 1][0]))); return w; };
const stift = (k = 1, gruen = false) => requisitStift(k, { gruen });
const Z = stift();
/* Requisit mit Fußpunkt (x, y); paar gibt [hinten, vorn] für Dinge, in denen etwas steckt */
const paar = (art, k, o = {}) => { const r = REQUISIT[art].zeichne(stift(k, !!o.gruen), { ...REQUISIT[art].werte, ...o }); return Array.isArray(r) ? r : [r, ""]; };
const bei = (x, y, svg, w = 0, sx = 1, sy = sx) => `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}${sx !== 1 || sy !== 1 ? ` scale(${sx.toFixed(3)} ${sy.toFixed(3)})` : ""}">${svg}</g>`;
const ding = (art, x, y, k = 4 / 3, o = {}, w = 0, sx = 1, sy = sx) => bei(x, y, paar(art, k, o).join(""), w, sx, sy);
const leinwand = (el, defs = "") => { el.innerHTML = `<defs>${requisitStift.defs}${defs}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`; return el.lastElementChild; };
const platte = (a = 40, b = 1880, y = B) => NATUR.platte(a, b, y + 4, { tiefe: 62, dicke: 18 });
const baum = (x, y, h, b, form = 1) => bei(x, y, Z.zug(`M0,0V${-h}`, 13) + Z.zug(`M0,0V${-h}`, 5, WEISS) + NATUR.wolke(0, -h + 20, b, { form, strich: 4 }));
const striche = (x, y, r, l, n, von, bis, w = 5) => { let d = ""; for (let i = 0; i < n; i++) { const a = (von + (bis - von) * i / Math.max(n - 1, 1)) * RAD; d += `M${r1(x + r * Math.cos(a))},${r1(y + r * Math.sin(a))}L${r1(x + (r + l) * Math.cos(a))},${r1(y + (r + l) * Math.sin(a))}`; } return Z.zug(d, w); };

/* ---- Leute: eine Person mit Wegen und Haltungen (wie in Paket 48) ----
   person({ wer, g, x, y, blick, saat, wege: [{ ab, geh: x2, takt, schritt }, { ab, dreh: 90, n }], haltung: [[ab, dauer, {…} oder (f, p) => ({…})], …] })(f)
   Eine Haltung ergänzt die vorige; arme: [a, b], darin null = wie im Gang, undefined = wie zuvor. */
function person({ wer = "", g = 5, x: X0, y: Y0 = B, blick = 0, saat = 1, wege = [], haltung = [] }) {
  return f => {
    let x = X0, y = Y0, b = blick, p = null;
    for (const l of wege) {
      if (f < l.ab) break;
      if (l.geh !== undefined) {
        const z = Array.isArray(l.geh) ? l.geh : [l.geh, y], q = MENSCH.gang(f, { ...l, von: [x, y], bis: z, g });
        if (f < l.ab + q.dauer) { p = q; break; }
        x = z[0]; y = z[1]; b = q.blick;
      } else {
        const n = l.n || 12, u = (f - l.ab) / n, von = steh(x, y, b, g), nach = steh(x, y, l.dreh, g), d = ((l.dreh - b + 540) % 360) - 180;
        if (u < 1) {                                                   // erst der eine Fuß, dann der andere
          const erster = d > 0 ? 1 : 0, beine = [0, 1].map(i => { const v = w3((u - (i === erster ? 0 : .42)) / .58), a = von[i].fuss, e = nach[i].fuss; return { fuss: [mische(a[0], e[0], v), mische(a[1], e[1], v) - 2.2 * g * Math.sin(Math.PI * v)], winkel: 0 }; });
          p = { x, y, blick: b + d * w3(u), beine, arme: [{}, {}], huefte: [0, .5 * Math.sin(Math.PI * u)] }; break;
        }
        b = (l.dreh + 360) % 360;
      }
    }
    p = { arme: [{}, {}], ...(p || { x, y, blick: b, beine: steh(x, y, b, g) }) };
    p = { wer, g, strich: 5, mund: "laecheln", lid: MENSCH.lid(f, saat), kopf: {}, lehne: 0, kruemme: 0, huefte: [0, 0], ...p };
    const frei = p.arme;
    for (const [ab, n, h] of haltung) {
      if (f < ab) break;
      const z = typeof h === "function" ? h(f, p) : h, arme = z.arme ? [0, 1].map(i => z.arme[i] === null ? frei[i] : z.arme[i] || p.arme[i]) : p.arme;
      p = MENSCH.misch(p, { ...p, ...z, arme }, n ? w3((f - ab) / n) : 1);
    }
    return p;
  };
}
/* Stufe um Stufe steigen: orte sind die Stellen der Füße (wie in Paket 48) */
function steige(f, { ab, takt = 12, orte, g = 5, hub = 5 }) {
  const n = orte.length, l = [...orte, orte[n - 1]], t = klemm((f - ab) / takt, 0, n), k = Math.min(Math.floor(t), n - 1), u = t - k, o = i => l[Math.min(Math.max(i, 0), n)];
  const beine = [0, 1].map(i => { const mein = (k + 1) % 2 === i, ruht = mein ? o(k - 1) : o(k), v = mein ? w3((u - .08) / .8) : 0, z = o(k + 1), hoch = Math.max(ruht[1] - z[1], 0), bogen = hub * g * Math.sin(Math.PI * v) + hoch * .25 * Math.sin(Math.PI * v); return { fuss: [mische(ruht[0], z[0], hoch ? v * v * .6 + v * .4 : v), mische(ruht[1], z[1], hoch ? Math.sin(v * Math.PI / 2) : v) - bogen - (i ? 3 * g : 0)], winkel: mein ? 24 * Math.sin(Math.PI * Math.min(v * 1.5, 1)) * (v < .67 ? 1 : 0) - 8 * Math.sin(Math.PI * Math.max(v - .67, 0) / .33) : 0 }; });
  const m = i => i < 1 ? o(0)[0] : (o(i - 1)[0] + o(i)[0]) / 2, y = mische(o(k - 1)[1], o(k)[1], w3(u * 1.25)), sch = Math.cos(Math.PI * t) * 18 * Math.min(t, 1, n - t);
  return { x: mische(m(k), m(k + 1), w3(u)), y, blick: 90, beine, huefte: [0, 0], lehne: 7 * Math.min(1, t, n - t), arme: [{ winkel: [sch, 20] }, { winkel: [-sch, 20] }], dauer: n * takt };
}
/* Sitzen im Profil: s = 1 blickt nach rechts; sitz ist der Punkt unter dem Gesäß */
const sitzt = (g, x, s, sitz, mehr = {}) => ({ g, strich: 5, x: sitz[0], y: B, blick: s > 0 ? 90 : 270, sitz, kopf: {}, lehne: 0, kruemme: 0, huefte: [0, 0], beine: [0, 1].map(i => { const nah = i === (s > 0 ? 0 : 1); return { fuss: [sitz[0] + s * (17 + (nah ? 2 : -1)) * g, B - (nah ? 0 : 2 * g)] }; }), arme: [{ winkel: [30, 52] }, { winkel: [26, 50] }], ...mehr });

/* ---- 939 Der Hund bringt einen Regenschirm -------------------------------- */
const p80schirm = {
  n: 262,
  baue(el) { this.g = leinwand(el); this.fest = NATUR.wolke(520, 190, 250, { form: 0 }) + NATUR.wolke(1240, 150, 200, { form: 2 }) + platte() + baum(1630, B - 24, 330, 330, 1) + baum(150, B - 26, 250, 240, 2) + Z.zug("M60,866q-3,-16 -12,-26m21,26q0,-20 3,-34M860,872q-3,-16 -12,-26m21,26q0,-20 3,-34M1330,868q-3,-16 -12,-26m21,26q0,-20 3,-34", 3.5); },
  zeige(f) {
    const G = 5, X = 400, hg = 5.4, DA = 170, HALT = 1010, AUF = 196, TRAB = 46.7 * hg, GALOPP = 116.7 * hg;
    const p = person({ wer: "zerzaust", g: G, x: X, blick: 90, saat: 5, haltung: [[0, 0, { arme: [{ winkel: [34, 62], hand: "faust", haelt: true }, { winkel: [6, 12] }] }], [14, 14, { arme: [{ winkel: [-46, 74], hand: "faust", haelt: true }, { winkel: [40, 30] }], lehne: -9, mund: "froh" }], [30, 6, { arme: [{ winkel: [98, 14], hand: "offen" }, { winkel: [-8, 20] }], lehne: 13 }], [48, 12, { arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }], lehne: 0, mund: "laecheln" }],
      [92, 10, { arme: [{ zu: [X + 21 * G, B - 89 * G], hand: "offen" }, { winkel: [8, 14] }], mund: "klein", kopf: { neig: -4 } }], [132, 10, { arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }], augen: "gross", brauen: "hoch", kopf: {} }], [AUF + 4, 5, { lehne: -8, mund: "staunen" }], [AUF + 30, 14, { arme: [{ winkel: [62, 34], hand: "offen" }, { winkel: [8, 14] }], lehne: 0, mund: "gerade", augen: "punkt", seh: [.4, -.9], kopf: { neig: -13 } }]] })(f);
    const S = MENSCH.stelle(p), hd = S.haende[0], stock = (x, y, w) => bei(x, y, Z.zug("M-62,0H62M16,-2L40,-28", 26) + Z.zug("M-62,0H62M16,-2L40,-28", 16, WEISS), w);
    let s = this.fest, hund = "", schirm = "", wedel = Math.round(2 + 2 * Math.sin(f * 0.9));
    const teil = (n, x, sp) => bei(x, B + 6, TEILE["p80-" + n].replace(/stroke-width="([\d.]+)"/g, (_, q) => `stroke-width="${(Math.max(q / 2.5, 0.7) * 5 / hg).toFixed(2)}"`), 0, sp * hg, hg);
    if (f < 82) { const w = f < 34 ? 0 : 1700 * klemm((f - 34) / 46) ** 1.5; hund = teil(w ? `rennt-${Math.floor((w / GALOPP % 1) * 12)}` : `froh-${wedel}`, 800 + w, 1); }
    if (f >= 96) {
      const t = klemm((f - 96) / (DA - 96)), rest = 1240 * (1 - t) ** 1.35, ph = ((0.22 - rest / TRAB) % 1 + 1) % 1, hx = HALT + rest, wipp = f < DA ? -1.6 * hg * (0.5 - 0.5 * Math.cos(4 * Math.PI * (ph - 0.14))) : 0;
      hund = teil(f < DA ? `traegt-${Math.floor(ph * 12)}` : `haelt-${wedel}`, hx, -1);
      // Im Maul liegt der Schirm quer, dann rutscht der Griff hinein, er steht auf und springt auf
      const dreh = weich(f, AUF - 18, 14), auf = klemm(weich(f, AUF, 7) + .16 * feder(f, AUF + 6, .8, 6), 0, 1.15), k = 1.15, m = [hx - 41 * hg, B + 4 - 42 * hg + wipp], w = mische(-86, -9, dreh) + 5 * feder(f, AUF, .5, 10) + (f < DA ? 2 * Math.sin(f * .5) : 0), griff = mische(-235, -74, dreh) * k;
      schirm = bei(m[0], m[1], bei(0, -griff, paar("schirm", k, { auf: Math.min(auf, 1), gruen: true })[0]), w, 1, 1);
    }
    const flug = klemm((f - 33) / 26); if (f >= 33 && f < 59) schirm += stock(mische(X + 34 * G, 2060, flug), mische(B - 58 * G, 620, flug) - 1100 * flug * (1 - flug), 30 + flug * 880);
    s += hund + mal({ ...p, ding: f < 33 ? stock(hd[0], hd[1], mische(-62, -20, weich(f, 14, 14)) + 50 * weich(f, 28, 5)) : "" }) + schirm;
    if (f >= AUF + 4 && f < AUF + 12) s += striche(HALT - 41 * hg - 40, 330, 250, 34 + (f - AUF - 4) * 3, 7, 200, 340);
    setze(this.g, s);
  }
};
function setze(g, s) { if (g.bild !== s) { g.bild = s; g.innerHTML = s; } }

/* ---- 940 Fünf Tore über dem Band ------------------------------------------- */
const p80tore = {
  n: 392, ab: 0, WORTE: ["Häufigkeit", "Ähnlichkeit", "Fehlerfolgen", "Bindung", "Aufwand"], text: "Vorhaben",
  baue(el) { this.g = leinwand(el); },
  zeige(f0) {
    const f = f0 + this.ab, Y = 742, A = 780, X = i => 620 + i * A, K = 1.9, HOCH = 108 * K, ENG = 142;
    // Weg des Pakets: stetig, vor dem vierten Tor prallt es an, ruckelt, dann drückt es sich durch
    const KL = 246, RAUS = 300;
    const v = (a, b, u) => a + (b - a) * u; let x = f < 238 ? v(-160, X(3) - 262, f / 238) : f < KL ? X(3) - 262 : f < RAUS ? X(3) - 262 + [0, 26, 60, 92][Math.min(Math.floor((f - KL) / 14), 3)] + 14 * feder(f, KL + 14 * Math.min(Math.floor((f - KL) / 14), 3), .9, 4) : v(X(3) - 150, X(4) + 640, weich(f, RAUS - 16, 120));
    if (f >= RAUS) { const u = klemm((f - RAUS) / 86); x = X(3) - 156 + (X(4) + 470 - X(3) + 156) * (1 - (1 - u) ** 1.7); }
    const kam = klemm(x + 60, 960, X(4) + 60) - 960; let hinten = "", vorn = "";
    // Band: Kasten, Rollen, Kanten der Matten laufen mit dem Paket
    const lauf = f < 238 ? x : f < RAUS ? X(3) - 262 + (f - 238) * 1.1 : x; let band = Z.kiste(kam - 40, Y, 2000, 34, INK, 0), mat = "", rollen = "";
    for (let q = Math.floor((kam - lauf) / 90) - 1; q < (kam - lauf + 2000) / 90; q++) mat += `M${r1(lauf + q * 90)},${Y + 8}v18`;
    for (let q = Math.floor(kam / 170); q < (kam + 2000) / 170 + 1; q++) rollen += bei(q * 170, Y + 66, Z.ring(0, 0, 27) + Z.zug("M-15,0H15"), lauf * 2.1);
    for (let i = -1; i < 5; i++) rollen += Z.kiste(X(i) + A / 2 - 9, Y + 96, 18, 60, INK, 0);
    band = rollen + Z.kiste(kam - 40, Y + 92, 2000, 16) + band + Z.zug(mat, 4, WEISS);
    const letzte = f < 74 ? -1 : [0, 1, 2, 3, 4].filter(i => x > X(i) + 30).pop() ?? -1;
    this.WORTE.forEach((w, i) => {
      const eng = i === 3, unten = Y - (eng ? ENG : 300), x0 = X(i), b = eng ? 200 : 170, druck = eng ? 8 * puls(f, RAUS - 6, 26) : 0;
      hinten += Z.kiste(x0 - b + 26, 250, 20, Y - 250, INK, 0) + Z.kiste(x0 + b - 46, 250, 20, Y - 250, INK, 0);
      vorn += Z.kiste(x0 - b, 252 - druck, 2 * b, unten - 252, INK) + Z.kiste(x0 - 182, 150 - druck, 364, 92) + Z.text(w, x0 - 20, 197 - druck, 280, 60, { hoechst: 38 }) + Z.kiste(x0 + 138, 176 - druck, 34, 40, letzte === i ? GRUEN : WEISS, 4);
      // schwarze Lamellen hängen bis zum Band und schwingen, wo das Paket sie trifft; am engen Tor sitzen Rollen
      if (eng) for (let q = 0; q < 6; q++) vorn += bei(x0 - 160 + q * 64, unten - 4 - druck, Z.ring(0, 0, 25) + Z.zug("M-13,0H13"), -lauf * 2);
      else for (let q = 0; q < 7; q++) { const lx = x0 - 132 + q * 44, r = klemm((x + 150 - lx) / 60) * klemm((lx - x + 170) / 60), nach = 24 * feder(f - (lx < x - 150 ? (x - 150 - lx) / 5.4 : 1e4), 0, .35, 9); vorn += bei(lx, unten - 6, Z.kiste(-17, 0, 34, 118), -38 * r + nach); }
    });
    // Das Paket gibt nach: niedriger und breiter, danach federt es zurück
    const druck = f < KL ? 0 : f < RAUS ? w3((x - X(3) + 262) / 100) : 1 - weich(f, RAUS + 26, 7) , sy = mische(1, (ENG - 26) / HOCH, druck) * (1 + .1 * feder(f, RAUS + 30, .9, 7)), sx = mische(1, 1.22, druck) * (1 - .07 * feder(f, RAUS + 30, .9, 7)), wank = f < KL ? 0 : 3 * feder(f, KL, .9, 6);
    const paket = bei(x, Y, paar("karton", K, { text: this.text })[1], wank, sx, sy);
    let s = hinten + band + paket + vorn; if (f >= KL && f < KL + 9) s += striche(X(3) - 110, Y - 170, 26, 24 + 3 * (f - KL), 4, 200, 285);
    if (f >= RAUS + 28 && f < RAUS + 38) s += striche(x, Y - 120, 190, 30 + 3 * (f - RAUS - 28), 5, 215, 325);
    setze(this.g, bei(-kam, 0, s));
  }
};

/* ---- 941 Drei knüpfen Fäden ans Dach --------------------------------------- */
const p80faeden = {
  n: 268,
  baue(el) { this.g = leinwand(el); this.fest = NATUR.wolke(940, 180, 190, { form: 2 }) + platte() + baum(150, B - 24, 260, 230, 0); },
  zeige(f) {
    const G = 3.9, K = 2.2, HX = 1300, T = [34, 104, 174], X = i => HX - 170 * K + 340 * K * i / 4, HY = B - 196 * K;
    const fest = T.filter(t => f >= t + 52).length, zieht = .5 + .5 * Math.sin(f * .06);
    let s = this.fest + ding("dachhaus", HX, B, K, { haken: 5, licht: 1 });
    // Leiter an der Dachkante, davor die Person von hinten, zwei Sprossen über dem Boden
    const LX = HX, FY = B - 90; let sprossen = ""; for (let y = B - 40; y > B - 430; y -= 50) sprossen += `M${LX - 58},${y}H${LX + 58}`;
    s += Z.zug(sprossen, 12) + Z.zug(sprossen, 4, WEISS) + Z.kiste(LX - 70, B - 440, 16, 444) + Z.kiste(LX + 54, B - 440, 16, 444);
    // Der Ballon über dem Baum, seine Fäden: hängen locker, wandern durch die Hände, sitzen dann am Haken
    const bx = 430 + 10 * Math.sin(f * .04), by = 250 + 7 * Math.sin(f * .07);
    const geber = [1130, B - 316], hoch = (t, i) => { const h = [X(1 + i) + 16, HY]; const a = [1062, B - 176], b = geber, c = [LX - 84, B - 326], u = f - t; return u < 0 ? a : u < 16 ? [mische(a[0], b[0], w3(u / 16)), mische(a[1], b[1], w3(u / 16))] : u < 30 ? [mische(b[0], c[0], w3((u - 16) / 14)), mische(b[1], c[1], w3((u - 16) / 14))] : [mische(c[0], h[0], w3((u - 30) / 14)), mische(c[1], h[1], w3((u - 30) / 14))]; };
    const enden = T.map(hoch), sitzt_ = i => f >= T[i] + 52; let faden = "";
    enden.forEach((e, i) => { const v = sitzt_(i) ? 24 + 5 * zieht : mische(150, 60, weich(f, T[i], 50)) + 6 * feder(f, T[i] + 52, .5, 9), kx = bx - 6 + i * 6; faden += `M${r1(kx)},${r1(by + 110)}Q${r1((kx + e[0]) / 2)},${r1((by + 112 + e[1]) / 2 + v)} ${r1(e[0])},${r1(e[1])}`; });
    s += Z.zug(faden, 4.5) + bei(bx, by + 420, paar("ballon", 1.2, { gross: 1.1, an: 1, gruen: fest === 3, f: 0 })[0].replace(/<path[^>]*\/>/, ""));
    let kn = ""; enden.forEach((e, i) => { if (sitzt_(i)) kn += Z.zug(`M${r1(e[0])},${r1(e[1])}q-16,-4 -10,10t14,2M${r1(e[0])},${r1(e[1])}q14,8 8,26`, 5); });
    // Oben: links nehmen, zum Haken führen, mit beiden Händen knoten
    const A = person({ wer: "pferdeschwanz", g: G, x: LX, y: FY, blick: 180, saat: 3 })(f), ruhe = [[LX - 62, B - 330], [LX + 62, B - 330]]; let l = [...ruhe[0]], r = [...ruhe[1]], neig = 0;
    T.forEach((t, i) => { const u = f - t, e = enden[i]; if (u < 6 || u > 66) return; const da = w3((u - 6) / 10) * (1 - w3((u - 58) / 8)), knoten = u > 42 ? 7 * Math.sin(u * .9) : 0, ziel = u < 16 ? [LX - 84, B - 326] : e; l = [mische(ruhe[0][0], ziel[0] - 8 + knoten, da), mische(ruhe[0][1], ziel[1] + 4, da)]; const zwei = w3((u - 30) / 10) * (1 - w3((u - 58) / 8)); r = [mische(ruhe[1][0], e[0] + 16 - knoten, zwei), mische(ruhe[1][1], e[1] + 6, zwei)]; neig = (i - 1) * 9 * zwei; });
    // im Bild von hinten ist links im Bild der Arm [1]
    const oben = mal({ ...A, lehne: 0, huefte: [neig * .3, 0], beine: [{ fuss: [LX + 28, FY] }, { fuss: [LX - 28, FY - 50] }], arme: [{ zu: r, hand: "faust" }, { zu: l, hand: "faust" }], kopf: { neig: neig * .5 } });
    // Rechts hält eine Person die Leiter mit beiden Händen, links reicht eine den nächsten Faden hoch
    const ruck = 3 * T.reduce((q, t) => q + feder(f, t + 44, .8, 6), 0), halt = person({ wer: "vollbart", g: G, x: LX + 178, blick: 270, saat: 8, haltung: [[0, 0, { arme: [{ zu: [LX + 66 + ruck, B - 176], hand: "faust" }, { zu: [LX + 66 + ruck, B - 222], hand: "faust" }], lehne: 8, seh: [.3, -.8], kopf: { neig: -10 }, mund: "gerade" }], [T[2] + 54, 10, { mund: "froh" }]] })(f);
    let gibt = 0; T.forEach(t => { gibt = Math.max(gibt, w3((f - t) / 16) * (1 - w3((f - t - 18) / 14))); });
    const gh = [mische(1062, geber[0], gibt), mische(B - 176, geber[1], gibt)], reicht = person({ wer: "runde-brille", g: G, x: 990, blick: 90, saat: 5, haltung: [[0, 0, { arme: [{ zu: gh, hand: "faust", haelt: true }, { winkel: [26, 40] }], lehne: 7 * gibt, seh: [.4, -.7 * gibt], kopf: { neig: -10 * gibt } }], [T[2] + 54, 12, { arme: [{ winkel: [150, 12], hand: "offen" }, { winkel: [10, 14] }], mund: "froh", lehne: 0, kopf: { neig: -8 } }]] })(f);
    s += kn + oben + mal(halt) + mal(reicht); setze(this.g, s);
  }
};

/* Ein Büschel Blätter, unten breiter; einzelne sind schwarz */
const laub80 = (b, k, w) => { let s = ""; for (const [n, r, t] of [[11, .5, 0], [9, .32, .5], [6, .12, .2]]) for (let i = 0; i < n; i++) { const a = -200 + 220 * (i + t) / (n - 1 + t), q = b * (r + .05 * zufall(k + i)), g = b * (.24 + .06 * zufall(k * 3 + i)); s += bei(q * Math.cos(a * RAD), -b * .2 + q * .8 * Math.sin(a * RAD), `<path d="M${r1(-g * .3)},0Q${r1(g * .2)},${r1(-g * .62)} ${r1(g * .95)},0Q${r1(g * .2)},${r1(g * .62)} ${r1(-g * .3)},0Z" fill="${(i + k) % 5 === 1 ? INK : WEISS}" stroke="${INK}" stroke-width="${r1(w * .8)}" stroke-linejoin="round"/>`, a + 30 * (zufall(k + i * 2) - .5)); } return s; };

/* ---- 942 Der zugewachsene Eingang ------------------------------------------ */
const p80eingang = {
  n: 290, text: "Eingang",
  baue(el) {
    this.g = leinwand(el); const R = "url(#requisit-raster)"; let h = NATUR.wolke(180, 200, 220, { form: 1 }) + platte();
    // Haus von vorn: Dach, Fenster, große Tür mit Schild; rechts der niedrige Anbau mit der Seitentür
    h += Z.eck([[330, 330], [880, 96], [1430, 330]], INK) + Z.kiste(380, 330, 1000, B - 330) + [480, 640, 1050, 1210].map(x => Z.kiste(x, 400, 100, 130, R) + Z.zug(`M${x + 50},400v130M${x},465h100`) + Z.kiste(x - 10, 530, 120, 14)).join("") + Z.kiste(790, 440, 180, B - 440, INK) + Z.kiste(806, 456, 148, B - 456) + Z.ring(930, 672, 9, INK, 0) + Z.kiste(770, B - 16, 220, 18);
    this.fest = h; this.schild = Z.kiste(746, 348, 268, 74, GRUEN) + Z.text(this.text, 880, 385, 240, 54);
    this.anbau = Z.eck([[1486, 420], [1830, 420], [1790, 344], [1486, 344]], INK) + Z.kiste(1500, 420, 296, B - 420) + Z.kiste(1590, 500, 110, 120, R) + Z.zug("M1645,500v120M1590,560h110");
    // Laub: [x, y, Breite, wächst ab, Form]
    this.laub = [[700, 868, 190, -60, 1], [1050, 868, 210, -60, 2], [880, 868, 240, -60, 0], [800, 790, 190, -60, 2], [960, 780, 200, -60, 1], [860, 700, 180, 20, 0], [990, 660, 170, 46, 2], [770, 640, 170, 92, 1], [900, 580, 180, 110, 0], [1010, 520, 160, 150, 1], [780, 500, 170, 168, 2], [1010, 424, 150, 204, 0], [760, 416, 150, 214, 2], [890, 410, 210, 236, 1]];
  },
  zeige(f) {
    const laub = this.laub.map(([x, y, b, ab, form], i) => { const u = weich(f, ab, 22) * (1 + .12 * feder(f, ab + 16, .5, 8)); return u < .03 ? "" : bei(x, y, laub80(b, form + i * 3, 5 / Math.max(u, .3)), 2.2 * Math.sin(f * .05 + i), u); });
    // Drei gehen nacheinander vorbei zur Seitentür, keine Miene ändert sich
    const leute = [["halbglatze", -20, {}, 0], ["pferdeschwanz", 46, {}, 1], ["fedora", 118, {}, 2]].map(([wer, ab, , i]) => {
      const p = person({ wer, g: 4.7, x: -190, blick: 90, saat: i + 2, wege: [{ ab, geh: 1650, takt: 10, schritt: 24 }], haltung: [[-99, 0, { mund: ["gerade", "ruhig", "klein"][i], seh: [.5, 0] }], ...(i === 1 ? [[-99, 0, { arme: [{ winkel: [38, 88], hand: "faust", haelt: true }, null], kopf: { neig: 14 }, seh: [.4, .8] }]] : [])] })(f);
      if (p.x > 1640) return ""; if (i === 1) { const h = MENSCH.stelle(p).haende[0]; p.ding = ding("handy", h[0] + 6, h[1] + 34, .9, {}, 8); } return mal(p);
    });
    const tuer = Z.kiste(1452, 452, 52, B - 452, INK) + Z.eck([[1452, 446], [1406, 470], [1406, B + 14], [1452, B - 2]]) + Z.ring(1420, 672, 6, INK, 0);
    setze(this.g, this.fest + this.schild + laub.join("") + tuer + leute.join("") + this.anbau);
  }
};

/* ---- 943 Vier Stufen zu einer Tür ------------------------------------------ */
const p80stufen = {
  n: 236, WORTE: ["Zweck", "geeignet", "erforderlich", "angemessen"],
  baue(el) {
    this.g = leinwand(el); const X = this.X = [430, 760, 1090, 1420], T = this.T = [B - 66, B - 132, B - 330, B - 520]; let s = platte();
    // Block je Stufe, von hinten nach vorn: weiß, die beiden hohen im Raster; oben die Tür
    T.forEach((y, i) => { s += Z.kiste(X[i], y, 1880 - 70 - X[i], B - y, i < 2 ? WEISS : "url(#requisit-raster)") + Z.kiste(X[i], y, 1880 - 70 - X[i], 14, INK, 0); });
    this.WORTE.forEach((w, i) => { const y = T[i] + [40, 72, 74, 74][i]; s += (i < 2 ? "" : Z.kiste(X[i] + 24, y - 38, 282, 76)) + Z.text(w, X[i] + 165, y, 250, 42); });
    this.fest = s + ding("tuer", 1690, T[3], .82, {}) + Z.kiste(1610, 14, 0, 0, WEISS, 0);
  },
  zeige(f) {
    const { X, T } = this, G = 4.6, P = X[2] - 92, AN = 40, ST = 7 * 11, OBEN = AN + ST;
    let p; const da = [270, B];
    if (f < AN) p = person({ wer: "locken-kurz", g: G, x: -60, blick: 90, saat: 4, wege: [{ ab: -6, geh: da, takt: 11, schritt: 24 }] })(f);
    else p = { ...person({ wer: "locken-kurz", g: G, x: da[0], blick: 90, saat: 4 })(f), ...steige(f, { ab: AN, takt: 11, g: G, orte: [[270, B], [380, B], [530, T[0]], [690, T[0]], [860, T[1]], [955, T[1]], [P, T[1]]] }), mund: "froh" };
    if (f >= OBEN) {
      p = { ...p, x: P, y: T[1], blick: 90, beine: steh(P, T[1], 90, G), lehne: 0 }; const arme = [{ winkel: [10, 14] }, { winkel: [10, 14] }], kante = [X[2] + 10, T[2] - 6];
      const m = (ab, n, q) => { if (f >= ab) p = MENSCH.misch(p, { ...p, ...q }, w3((f - ab) / n)); };
      m(OBEN, 8, { arme, mund: "klein", brauen: "hoch", kopf: { neig: -12 }, seh: [.4, -.8] });
      // Hände auf die Kante, hochziehen, ein Bein kommt halb, wieder herunter
      m(OBEN + 22, 10, { arme: [{ zu: kante, hand: "locker" }, { zu: [kante[0] + 34, kante[1]], hand: "locker" }], kopf: { neig: -6 }, mund: "gepresst" });
      const z = puls(f, OBEN + 40, 40); if (z > 0) p = { ...p, huefte: [0, -7 * z], beine: [{ fuss: [P + 6 + 30 * z, T[1] - 92 * z], winkel: 20 * z }, { fuss: [p.beine[1].fuss[0], p.beine[1].fuss[1]], winkel: 30 * z }], augen: "kneifen", lehne: 6 * z };
      m(OBEN + 84, 12, { arme: [{ winkel: [8, 14] }, { winkel: [122, 112], hand: "offen" }], mund: "schief", augen: "punkt", kopf: { neig: -14 }, seh: [.5, -.9], lehne: -3 });
    }
    setze(this.g, this.fest + mal(p));
  }
};
/* 952: nur die letzten beiden Tore */
const p80enge = Object.assign(Object.create(p80tore), { n: 178, ab: 214, WORTE: p80tore.WORTE });

/* ---- 944 Der Satz fährt weiter, wo das Gleis fehlt ------------------------- */
const p80satz = {
  n: 250, WORTE: ["Der", "Kurs", "beginnt", "um", "acht"],
  baue(el) { this.g = leinwand(el); this.fest = NATUR.wolke(330, 200, 240, { form: 1 }) + NATUR.wolke(1500, 160, 220, { form: 0 }); this.b = this.WORTE.map(w => Math.max(170, w.length * 46 + 70)); },
  zeige(f) {
    const Y = 640, V = 13.2, ENDE = 1180, lang = this.b.reduce((a, b) => a + b + 34, 0), kopf = -40 + V * f; let s = this.fest, zug = "", x = kopf;
    // Gleis auf Stützen, es hört mitten im Bild auf; das letzte Stück steht frei vor
    s += Z.kiste(-20, Y, ENDE + 20, 16, INK) + Z.kiste(-20, Y + 16, ENDE - 10, 22); for (let i = 0; i < 14; i++) s += Z.zug(`M${20 + i * 88},${Y + 16}v22`, 3.5); for (const q of [140, 480, 820, 1120]) s += Z.zug(`M${q - 34},${B + 4}L${q},${Y + 38}L${q + 34},${B + 4}M${q - 17},${Y + 146}h34`, 9); s += NATUR.platte(40, 1240, B + 4, { tiefe: 40, dicke: 16 });
    s += Z.zug(`M${ENDE},${Y + 2}l14,8l-10,8l12,10l-12,10`, 4);
    // Lok und Wagen; Räder drehen mit dem Weg, auch über dem Nichts. Nichts wackelt, nichts wird langsamer
    const rad = (q, r = 24) => bei(q, Y - r, Z.ring(0, 0, r, INK) + Z.zug(`M${-r + 8},0H${r - 8}`, 4, WEISS), kopf / r * 57.3);
    x -= 230; zug += bei(x, Y, Z.kiste(0, -150, 74, 112, INK) + Z.kiste(14, -136, 44, 42, WEISS, 0) + Z.kiste(74, -112, 132, 74, INK) + Z.eck([[206, -38], [206, -76], [236, -38]], INK) + Z.eck([[150, -112], [190, -112], [198, -164], [142, -164]], INK) + Z.kiste(-8, -162, 92, 14, GRUEN)) + rad(x + 38, 30) + rad(x + 112) + rad(x + 174);
    for (let i = 0; i < 3; i++) { const u = ((f / 26 + i / 3) % 1); zug += NATUR.wolke(x + 168 - 150 * u, Y - 176 - 70 * u, 60 + 90 * u, { form: i, strich: 4 }); }
    // Der Satz liest sich von links nach rechts: Das erste Wort hängt am Ende des Zugs
    [...this.WORTE].reverse().forEach((w, j) => { const b = this.b[this.WORTE.length - 1 - j]; zug += Z.zug(`M${x},${Y - 44}h-34`, 9); x -= b + 34; zug += Z.kiste(x, Y - 150, b, 106) + Z.kiste(x, Y - 52, b, 14, INK) + Z.text(w, x + b / 2, Y - 100, b - 30, 76) + rad(x + 42) + rad(x + b - 42); });
    s += zug; void lang; setze(this.g, s);
  }
};

/* ---- 945 Der Bürostuhl fährt im Kreis -------------------------------------- */
const p80stuhl = {
  n: 270, WORTE: ["Inventur", "Plan", "Weitergabe", "Auswertung"],
  baue(el) { this.g = leinwand(el); },
  zeige(f) {
    const CX = 960, CY = 600, RX = 540, RY = 190, A = [180, 270, 360, 450], T = [30, 86, 142, 198]; const ort = a => [CX + RX * Math.cos(a * RAD), CY + RY * Math.sin(a * RAD)], tief = y => .8 + .34 * (y - CY + RY) / (2 * RY);
    // von Station zu Station: anfahren, ausrollen, kurz stehen; am Ende wieder vorn links
    let a = 180; T.forEach((t, i) => { a += 90 * (i === 3 ? weich(f, t, 48) : weich(f, t, 44)); });
    const da = T.findIndex(t => f < t), bei_ = f < T[0] ? 0 : f >= T[3] + 40 ? 0 : [0, 1, 2, 3].filter(i => f >= T[i] + 34).pop(); const jetzt = f < T[0] ? 0 : bei_ === undefined ? -1 : f >= T[3] + 40 ? 0 : (bei_ + 1) % 4; void da;
    let s = `<ellipse cx="${CX}" cy="${CY}" rx="${RX + 90}" ry="${RY + 62}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><path d="M${CX - RX - 90},${CY}a${RX + 90},${RY + 62} 0 0 0 ${2 * (RX + 90)},0v22a${RX + 90},${RY + 62} 0 0 1 ${-2 * (RX + 90)},0Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><ellipse cx="${CX}" cy="${CY}" rx="${RX}" ry="${RY}" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="26 20"/>`;
    // Pfeilspitzen zwischen den Stationen zeigen den Umlauf
    for (const w of [225, 315, 45, 135]) { const p = ort(w), q = ort(w + 4), r = Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD; s += bei(p[0], p[1], Z.eck([[-20, -20], [22, 0], [-20, 20]], INK), r); }
    const teile = A.map((w, i) => {
      const [x, y] = ort(w), br = 320, oben = [184, 40, 184, 0][i], X = x + [-150, 0, 150, 0][i], F = jetzt === i ? GRUEN : WEISS, wort = v => Z.text(this.WORTE[i], X, v, br - 34, 60, { hoechst: 42 });
      return i === 3 ? [y - 400, Z.kiste(X - br / 2, y + 34, br, 72, F) + wort(y + 70)] : [y - 30, Z.kiste(X - 8, oben + 70, 16, y - 34 * (i === 1) - oben - 66, INK) + Z.kiste(X - br / 2, oben, br, 76, F) + wort(oben + 38)];
    });
    const [sx, sy] = ort(a), k = 1.24 * tief(sy), tempo = Math.abs(T.reduce((q, t) => q + puls(f, t, 44), 0)), dreh = (a - 180) / 360 + .25 + .02 * Math.sin(f * .5) * tempo, vor = Math.cos((a + 90) * RAD);
    teile.push([sy, bei(sx, sy + 12, paar("buerostuhl", k, { dreh, weg: a * 3 })[0] + bei(0, -104 * k, paar("karton", k * .8, {})[1], 3 * vor * tempo))]);
    teile.sort((p, q) => p[0] - q[0]).forEach(p => { s += p[1]; }); setze(this.g, s);
  }
};

/* ---- 946 Dreimal derselbe Umschlag ----------------------------------------- */
const p80umschlag = {
  n: 330,
  baue(el) { this.g = leinwand(el, [0, 1, 2].map(i => `<clipPath id="p80u-${i}"><rect x="${92 + i * 600}" y="196" width="536" height="${B - 192}"/></clipPath>`).join("")); },
  zeige(f) {
    const G = 4.3, X = i => 360 + i * 600, AUF = [34, 122, 206], K = G / 4.5; let s = platte();
    [0, 1, 2].forEach(i => {
      const x = X(i), auf = weich(f, AUF[i], 16), t = f - AUF[i] - 14; let innen = `<rect x="${x - 268}" y="196" width="536" height="${B - 192}" fill="${auf > .01 ? WEISS : INK}"/>`;
      if (auf > .01) {
        if (i === 0) {                                                  // wird gelesen: Das Blatt kommt aus dem Umschlag, die Augen wandern
          const raus = weich(t, 10, 16), zeile = Math.sin(t * .22), p = person({ wer: "runde-brille", g: G, x: x - 30, blick: 40, saat: 3, haltung: [[-99, 0, { arme: [{ zu: [x - 6, B - 178], hand: "faust", haelt: true }, { zu: [x + 78, B - 178], hand: "faust", haelt: true }], kopf: { neig: 10 }, seh: [.5 + .3 * zeile, .8], mund: t > 60 ? "froh" : "klein", brauen: t > 60 ? "hoch" : undefined }]] })(f);
          innen += mal({ ...p, ding: ding("blatt", x + 36, B - 158 - 34 * raus, K * .95 * mische(.35, 1, raus), {}) + ding("umschlag", x + 36, B - 140, K * .9, { offen: 1 }) });
        } else if (i === 1) {                                           // wird abgeheftet: hinein in den Ordner, zuklappen, Rücken an Rücken ins Regal
          const rein = weich(t, 14, 16), p = person({ wer: "schnauzer", g: G, x: x - 120, blick: 90, saat: 6, haltung: [[-99, 0, f_ => ({ arme: [{ zu: [mische(x - 40, x + 96, rein), mische(B - 200, B - 262, rein)], hand: "faust", haelt: rein < 1 }, { winkel: [12, 16] }], mund: "gerade", kopf: { neig: 4 } })], [AUF[1] + 50, 10, { arme: [{ winkel: [12, 16] }, { winkel: [12, 16] }], mund: "ruhig" }]] })(f), h = MENSCH.stelle(p).haende[0];
          const bord = [0, 1, 2].map(r => { let o = ""; for (let q = 0; q < 4; q++) o += r === 1 && q === 0 ? "" : Z.kiste(x + 78 + q * 42, B - 90 - r * 170 - 112, 36, 112, (q + r) % 3 ? WEISS : INK) + Z.kiste(x + 86 + q * 42, B - 90 - r * 170 - 92, 20, 34, WEISS, 3.5); return Z.kiste(x + 66, B - 90 - r * 170, 186, 14, INK) + o; }).join("");
          innen += Z.kiste(x + 60, B - 590, 200, 590) + bord + (rein > .9 ? Z.kiste(x + 78, B - 372, 36, 112, INK) + Z.kiste(x + 86, B - 352, 20, 34, WEISS, 3.5) : "") + mal({ ...p, ding: rein < .92 ? ding("umschlag", h[0] + 26, h[1] + 34, K * .9, {}) : "" });
        } else {                                                        // liegt unter dem Tischbein: erst wackelt der Tisch, dann nicht mehr
          const rein = weich(t, 34, 16), ruht = t >= 50, w = ruht ? 0 : 3.4 * Math.sin(t * .42), p = person({ wer: "zwei-knoten", g: G, x: x + 156, blick: 270, saat: 9, haltung: [[-99, 0, { arme: [{ zu: [x + 82, B - 196 + w * 1.4], hand: "locker" }, { winkel: [10, 14] }], mund: "gepresst", seh: [.4, .8], kopf: { neig: 8 } }], [AUF[2] + 66, 10, { arme: [{ winkel: [10, 14] }, { winkel: [10, 14] }], mund: "froh", kopf: {} }]] })(f), hub = 10 * rein;
          innen += mal(p) + ding("umschlag", mische(x - 320, x - 122, rein), B + 2, K * .95, { offen: 0, gruen: false }).replace("translate", "translate") + bei(x + 88, B, bei(-110, 0, Z.kiste(-126, -176, 14, 176 - hub) + Z.kiste(112, -176, 14, 176) + Z.kiste(-150, -192, 300, 18) + ding("tasse", -60, -192, 1, { gruen: true, dampf: 1, f })), ruht ? 0 : w * .7 - 1.6);
        }
      }
      s += `<g clip-path="url(#p80u-${i})">${innen}</g>`;
      // Rahmen und Türblatt: Es schwingt zur Seite auf und steht dann schmal an der Kante
      const b = mische(536, 40, auf), v = 26 * Math.sin(Math.PI / 2 * auf); s += Z.zug(`M${x - 276},${B}V188H${x + 276}V${B}`, 18) + Z.eck([[x - 268, 196], [x - 268 + b, 196 - v * .4], [x - 268 + b, B + 2 + v * .4], [x - 268, B + 2]]) + (auf < .85 ? Z.ring(x - 268 + b * .9, 560, 10, INK, 0) + Z.kiste(x - 268 + b * .16, 260, b * .68, 210, WEISS, 3.5) + Z.kiste(x - 268 + b * .16, 640, b * .68, 170, WEISS, 3.5) : "");
      // davor liegt der Umschlag und verschwindet nach innen, wenn die Tür aufgeht
      const weg = weich(f, AUF[i] - 8, 12), her = fahrt(f, [[4 + i * 5, -500], [16 + i * 5, 0]]); if (weg < 1) s += ding("umschlag", x, B + 26 + her * (weg ? 0 : 1), 1.5 * (1 - .4 * weg), {}, -4 + 4 * i, 1, 1 - .75 * weg);
    });
    setze(this.g, s);
  }
};

/* ---- 947 Der Schuh am Ohr -------------------------------------------------- */
const p80schuh = {
  n: 250,
  baue(el) { this.g = leinwand(el); this.fest = platte(300, 1640) + ding("tisch", 1190, B, 1.35, { b: 420 }); },
  zeige(f) {
    const G = 5.6, X = 760, NIMMT = 56, OHR = 84, TY = B - 176 * 1.35, k = 1.35, kl = f < NIMMT ? (Math.floor(f / 7) % 4 < 2 ? 1 : 0) : 0;
    const liegt = [1120, TY - 60], u = weich(f, NIMMT, OHR - NIMMT), rede = f > OHR + 12 && f < 150 || f > 186 && f < 226, spricht = rede && Math.floor(f / 5) % 2 === 0;
    const P0 = person({ wer: "bob-mit-pony", g: G, x: X, blick: 90, saat: 4, haltung: [[0, 0, { mund: "ruhig", seh: [.4, .7] }], [8, 12, { brauen: "hoch", kopf: { neig: 8 } }]] })(f);
    // greifen, ans Ohr heben und dabei zum Betrachter drehen
    const zu = f < NIMMT ? weich(f, 34, 20) : 1, blick = mische(90, 28, u), ohr = [X + 31 * G, B - 70 * G];
    let p = { ...P0, blick, beine: steh(X, B, blick > 60 ? 90 : 40, G) }; if (f >= NIMMT) p.beine = [0, 1].map(i => { const a = steh(X, B, 90, G)[i].fuss, b = steh(X, B, 28, G)[i].fuss, v = w3((u - (i ? 0 : .4)) / .6); return { fuss: [mische(a[0], b[0], v), mische(a[1], b[1], v) - 2 * G * Math.sin(Math.PI * v)] }; });
    const greif = [liegt[0] - 36, liegt[1] + 8], hand = f < NIMMT ? [mische(X + 60, greif[0], zu), mische(B - 200, greif[1], zu)] : [mische(greif[0], ohr[0], u), mische(greif[1], ohr[1], u) - 40 * Math.sin(Math.PI * u)];
    const arm = f < 34 ? { winkel: [10, 14] } : { zu: hand, hand: "faust", haelt: f >= NIMMT };
    p = { ...p, arme: [{ winkel: rede ? [26 + 8 * Math.sin(f * .3), 58 + 12 * Math.sin(f * .3 + 1)] : [10, 16], hand: rede ? "offen" : "locker" }, arm], lehne: 9 * zu * (1 - u), mund: f < OHR ? "klein" : spricht ? "sprechen" : rede ? "klein" : "ruhig", kopf: { neig: mische(8, 0, u) + (f > OHR && !rede ? 4 * puls(f, 160, 18) : 0) }, seh: f < OHR ? [.4, .6] : [.2, -.1], brauen: f > 150 && f < 186 ? "hoch" : undefined };
    const S = MENSCH.stelle(p), h = f < NIMMT ? greif : S.haende[1], w = mische(0, -76, u) + (kl ? 3 * Math.sin(f * 2.2) : 0), schuh = bei(h[0], h[1], bei(48, 52, paar("schuhtelefon", k, { kabel: false, klingelt: kl, gruen: true })[0]), w);
    // Der Schnürsenkel ist das Kabel: vom Schuh in Schlingen zum Kasten auf dem Tisch
    const a = [h[0] + (70 * Math.cos(w * RAD) + 30 * Math.sin(w * RAD)), h[1] + (70 * Math.sin(w * RAD) - 30 * Math.cos(w * RAD))], e = [1330, TY - 44], n = 7; let d = `M${r1(a[0])},${r1(a[1])}`; for (let i = 1; i <= n; i++) { const t = i / n, q = t - .5 / n, h_ = 90 * Math.sin(Math.PI * q), x = mische(a[0], e[0], t), y = mische(a[1], e[1], t) + 90 * Math.sin(Math.PI * t) * (u * .9 + .1), xm = mische(a[0], e[0], q), ym = mische(a[1], e[1], q) + h_ * (u * .9 + .1); d += `Q${r1(xm + 14)},${r1(ym + (i % 2 ? 34 : -34) + 3 * Math.sin(f * .4 + i))} ${r1(x)},${r1(y)}`; }
    const kasten = bei(1370, TY, Z.eck([[-52, -78], [52, -78], [68, 0], [-68, 0]], INK) + [0, 1, 2].map(i => [0, 1, 2].map(j => Z.kiste(-30 + j * 23, -62 + i * 19, 14, 11, WEISS, 0)).join("")).join(""));
    let s = this.fest + kasten + (f < NIMMT ? schuh + Z.zug(d, 6) + mal(p) : Z.zug(d, 6) + mal({ ...p, ding: schuh })); if (rede) s += striche(X - 6 * G, B - 88 * G, 96, 26, 3, 196, 226, 5);
    setze(this.g, s);
  }
};

/* ---- 948 Rücken an Rücken am Telefon --------------------------------------- */
const p80warte = {
  n: 280,
  baue(el) { this.g = leinwand(el); this.fest = platte(260, 1660); },
  zeige(f) {
    const G = 5.4, K = G / 4.5, C = 960, XL = 660, XR = 1260, S = B - 90 * K, WART = 96, ENDE = 206, w = f >= WART && f < ENDE;
    const redet = (von, bis) => f >= von && f < bis && Math.floor(f / 5) % 2 === 0, mund = i => i ? (redet(52, 90) || redet(ENDE + 24, ENDE + 60) ? "sprechen" : w ? "gerade" : "ruhig") : (redet(10, 46) ? "sprechen" : w ? "gerade" : f > ENDE + 24 ? "froh" : "ruhig");
    // zwei sitzen voneinander abgewandt, jede hält den Hörer ans Ohr
    const seite = i => { const s = i ? 1 : -1, x = i ? XR : XL, nah = i ? 0 : 1, wippt = w ? Math.max(0, Math.sin(f * .5 + i)) : 0, q = sitzt(G, x, s, [x + s * 4 * K, S], { wer: i ? "vollbart" : "lang-mittelscheitel", lid: MENSCH.lid(f, 3 + i * 4), mund: mund(i), lehne: 2, seh: w ? [.2, -.8] : [.5, 0], kopf: { neig: w ? -6 : 2 * Math.sin(f * .12 + i) } }), ohr = [x + s * 1 * G, S - 47 * G], knie = [x + s * 15 * G, S - 5 * G]; q.beine[nah] = { ...q.beine[nah], winkel: -16 * wippt };
      q.arme = i ? [{ zu: ohr, hand: "faust", haelt: true }, { zu: knie, hand: "locker" }] : [{ zu: knie, hand: "locker" }, { zu: ohr, hand: "faust", haelt: true }];
      const h = MENSCH.stelle(q).haende[nah], hoerer = bei(h[0], h[1], bei(-6, 62 * K, paar("hoerer", K, { kabel: false })[0]), s * -16, s > 0 ? -1 : 1, 1);
      return { svg: ding("stuhl", x, B, K, {}, 0, s, 1) + mal({ ...q, ding: hoerer }), h: [h[0] + s * 26, h[1] + 72] }; };
    const l = seite(0), r = seite(1);
    // Die dritte Person hält beide Schnüre. In der Warteschleife zupft sie daran und singt
    const zupf = w ? Math.sin(f * .52) : 0, p = person({ wer: "tolle", g: G, x: C, blick: 0, saat: 6 })(f), hl = [C - 142, B - 262 - 12 * Math.max(zupf, 0)], hr = [C + 142, B - 262 - 12 * Math.max(-zupf, 0)];
    const m = mal({ ...p, arme: [{ zu: hl, hand: "faust" }, { zu: hr, hand: "faust" }], huefte: [w ? 1.6 * Math.sin(f * .26) : 0, 0], lehne: 0, kopf: { neig: w ? 7 * Math.sin(f * .26) : 0 }, augen: w ? "froh" : "punkt", mund: w ? (Math.floor(f / 8) % 3 ? "o" : "lachen") : "laecheln", seh: f < 48 ? [-.8, 0] : f < WART ? [.8, 0] : [0, 0] });
    const schnur = (a, b, v) => { let d = `M${r1(a[0])},${r1(a[1])}`; const n = 9; for (let i = 1; i <= n; i++) { const t = i / n, q = t - .5 / n, y = u => mische(a[1], b[1], u) + 70 * Math.sin(Math.PI * u); d += `Q${r1(mische(a[0], b[0], q))},${r1(y(q) + (i % 2 ? 26 : -26) + 9 * v * Math.sin(f * 1.7 + i))} ${r1(mische(a[0], b[0], t))},${r1(y(t))}`; } return Z.zug(d, 5); };
    let s = this.fest + l.svg + r.svg + m + schnur(l.h, hl, Math.max(zupf, 0)) + schnur(hr, r.h, Math.max(-zupf, 0)) + Z.zug(`M${hl[0]},${r1(hl[1])}Q${C},${B - 130} ${hr[0]},${r1(hr[1])}`, 5);
    // Noten steigen auf, die erste ist grün
    if (f >= WART) for (let i = 0; i < 6; i++) { const t = (f - WART - i * 17) / 46; if (t <= 0 || t >= 1 || WART + i * 17 > ENDE - 12) continue; const x = C + (i % 2 ? 1 : -1) * (40 + 150 * t) + 14 * Math.sin(t * 9), y = B - 590 - 170 * t, gr = t < .12 ? t / .12 : t > .88 ? (1 - t) / .12 : 1; s += bei(x, y, `<ellipse cx="0" cy="0" rx="17" ry="13" transform="rotate(-18)" fill="${i === 2 ? GRUEN : INK}" stroke="${INK}" stroke-width="5"/>` + Z.zug("M15,-4V-68L46,-56", 7), 8 * Math.sin(t * 8), gr); }
    setze(this.g, s);
  }
};

/* ---- 949 Das Spielbrett ist breiter als die Tür ---------------------------- */
const p80brett = {
  n: 300,
  baue(el) {
    this.g = leinwand(el); const R = "url(#requisit-raster)"; let h = NATUR.wolke(220, 170, 230, { form: 2 }) + NATUR.wolke(1700, 200, 210, { form: 0 }) + platte();
    h += Z.eck([[430, 300], [960, 66], [1490, 300]], INK) + Z.kiste(480, 300, 960, B - 330) + [560, 1240].map(x => Z.kiste(x, 400, 130, 160, R) + Z.zug(`M${x + 65},400v160M${x},480h130`) + Z.kiste(x - 12, 560, 154, 14)).join("") + Z.kiste(836, 366, 248, B - 396, WEISS) + Z.kiste(852, 382, 216, B - 412, INK) + Z.kiste(810, B - 40, 300, 22); this.fest = h;
  },
  zeige(f) {
    // Zwei von hinten tragen das Brett zur Tür: quer stößt es links und rechts an, hochkant oben und unten
    const G = 4.6, C = 960, AN = 62, ZUR = 96, KIPP = 120, WIEDER = 176, TRIFFT = 196, tief = fahrt(f, [[0, 0], [AN, 1], [AN + 14, 1], [ZUR + 10, .35], [WIEDER, .35], [TRIFFT, 1], [TRIFFT + 16, 1], [TRIFFT + 40, .62]]), YB = B + 2 - 26 * tief;
    const stoss = 9 * feder(f, AN, .9, 6) + 9 * feder(f, TRIFFT, .9, 6), kipp = 90 * weich(f, KIPP, 34) - 34 * weich(f, TRIFFT + 44, 26), cy = mische(590, 566, weich(f, KIPP, 34)) - 16 * tief + stoss, br = 480, ho = 312;
    const w = kipp * RAD, ecke = (x, y) => [C + x * Math.cos(w) - y * Math.sin(w), cy + x * Math.sin(w) + y * Math.cos(w)];
    // Das Brett: ein Weg aus Feldern, eine Falte in der Mitte, grün das Ziel
    const WEG = [[-196, 96], [-140, 96], [-84, 96], [-84, 40], [-84, -16], [-28, -16], [28, -16], [84, -16], [84, 40], [140, 40], [196, 40], [196, -16], [196, -84]];
    const brett = bei(C, cy, Z.kiste(-br / 2, -ho / 2, br, ho) + Z.zug(`M0,${-ho / 2}V${ho / 2}M${WEG.map(q => q.join(",")).join("L")}`, 5) + WEG.map(([x, y], i) => Z.kiste(x - 20, y - 20, 40, 40, i === 12 ? GRUEN : i % 4 === 2 ? INK : WEISS)).join(""), kipp);
    const schritt = f < AN ? Math.sin(f * .42) : f >= AN + 14 && f < ZUR + 10 ? Math.sin(f * .42) : f >= WIEDER && f < TRIFFT ? Math.sin(f * .42) : 0;
    const traeger = i => { const s = i ? 1 : -1, x = C + s * mische(316, 236, weich(f, KIPP, 34)), hoch = 6 * G * Math.max(0, schritt * s), hoch2 = 6 * G * Math.max(0, -schritt * s), u = weich(f, KIPP + 6, 24), a = [ecke(s * 240, -20), ecke(s * 236, 90)], b = [ecke(s > 0 ? -20 : 0, -s * 156), ecke(s > 0 ? 110 : 120, -s * 156)];
      const h = [0, 1].map(j => [mische(a[j][0], b[j][0], u), mische(a[j][1], b[j][1], u)]), st = steh(x, YB, 180, G), aussen = s > 0 ? 0 : 1;   // von hinten: Arm [0] liegt rechts im Bild
      const arme = []; arme[aussen] = { zu: h[0], hand: "faust" }; arme[1 - aussen] = { zu: h[1], hand: "faust" };
      const ab = f > TRIFFT + 78; return MENSCH.zeichne({ wer: i ? "pferdeschwanz" : "halbglatze", g: G, strich: 5, x, y: YB, blick: 180, beine: st.map((q, j) => ({ fuss: [q.fuss[0], q.fuss[1] - (j ? hoch : hoch2)], winkel: 0 })), arme, huefte: [s * -1.2 * schritt * .4, 0], kopf: { neig: ab ? -s * 9 : 0 }, lid: 0 }); };
    let s = this.fest + brett + traeger(0) + traeger(1);
    for (const [t, q] of [[AN, [[C - 124, 420, 150, 215], [C + 124, 420, -35, 30]]], [TRIFFT, [[C - 124, 350, 195, 260], [C + 124, 350, 280, 345]]]]) if (f >= t && f < t + 9) q.forEach(([x, y, a, b]) => { s += striche(x, y, 26, 26 + 3 * (f - t), 3, a, b, 6); });
    setze(this.g, s);
  }
};

/* ---- 950 Die Karte wird zum Fenster ---------------------------------------- */
const p80karte = {
  n: 300,
  baue(el) { this.g = leinwand(el, `<clipPath id="p80k"><rect x="500" y="110" width="920" height="740"/></clipPath>`); },
  zeige(f) {
    const X = 500, Y = 110, BR = 920, HO = 740, AUF = 34, auf = weich(f, AUF, 26) * (1 + .03 * feder(f, AUF + 24, .5, 8)), BO = 792, G = 4.4, TX = 1010;
    // hinter der Karte: Garten, Weg, Zaun, Tor; die Person geht hindurch, dreht sich um und schließt es
    const offen = fahrt(f, [[64, 0], [82, 1], [168, 1], [190, 0]]), lauf = person({ wer: "dutt", g: G, x: 700, y: BO, blick: 90, saat: 4, wege: [{ ab: 84, geh: 1268, takt: 10, schritt: 23 }, { ab: 152, dreh: 270, n: 14 }], haltung: [[56, 10, { arme: [{ zu: [850, BO - 180], hand: "locker" }, { winkel: [10, 14] }], lehne: 5 }], [82, 8, { arme: [null, null], lehne: 0 }], [160, 10, (q, p) => ({ arme: [{ winkel: [10, 14] }, { zu: [mische(1140, 1176, w3((q - 168) / 20)), BO - 172], hand: "locker" }], lehne: 4 })], [196, 12, { arme: [{ winkel: [10, 14] }, { winkel: [10, 14] }], lehne: 0, mund: "froh" }]] })(f);
    let s = "", g = `<rect x="${X}" y="${Y}" width="${BR}" height="${HO}" fill="${WEISS}"/>` + NATUR.wolke(720, 230, 200, { form: 1 }) + NATUR.wolke(1180, 200, 170, { form: 0 }) + baum(1320, BO - 30, 330, 260, 2) + Z.kiste(X, BO - 20, BR, 120, WEISS); for (let x = X - 10; x < X + BR; x += 44) if (x < TX - 190 || x > TX + 160) g += Z.eck([[x, BO - 150], [x + 14, BO - 170], [x + 28, BO - 150], [x + 28, BO - 18], [x, BO - 18]]); g += Z.kiste(X, BO - 122, TX - 180 - X, 14, INK, 0) + Z.kiste(TX + 160, BO - 122, 400, 14, INK, 0) + Z.kiste(X, BO - 60, TX - 180 - X, 14, INK, 0) + Z.kiste(TX + 160, BO - 60, 400, 14, INK, 0);
    // Das Tor steht hinter der Person, solange sie davor geht
    g += ding("gartentor", TX, BO - 8, 1.1, { offen, gruen: true }) + mal(lauf); s += `<g clip-path="url(#p80k)">${g}</g>`;
    // zwei Flügel tragen das Bild der Karte und klappen nach außen
    const bild = seite => { const p = MENSCH.zeichne({ wer: "dutt", g: 5.6, strich: 6, x: 960, y: 800, blick: 0, beine: steh(960, 800, 0, 5.6), arme: [{ winkel: [10, 14] }, { zu: [1058, 590], hand: "faust" }], mund: "laecheln", lid: 0 }) + ding("handtasche", 1058, 740, 1.3, {}); return `<svg x="${seite ? 0 : -460}" y="0" width="460" height="${HO}" viewBox="${seite ? 960 : 500} ${Y} 460 ${HO}" overflow="hidden"><rect x="500" y="${Y}" width="920" height="${HO}" fill="${WEISS}"/>${p}</svg>`; };
    const c = Math.cos(auf * 104 * RAD), k = Math.max(Math.abs(c), .02), aussen = c < 0;
    const fluegel = (r) => { const x0 = r ? X + BR : X, inn = r ? -1 : 1, b = 460 * k * (aussen ? -1 : 1) * inn, v = 46 * Math.sin(Math.min(auf, 1) * 104 * RAD), p = [[x0, Y], [x0 + b, Y - v], [x0 + b, Y + HO + v], [x0, Y + HO]]; return auf < .02 ? "" : aussen ? Z.eck(p, WEISS, 6) + Z.zug(`M${x0 + b * .5},${Y + 40}V${Y + HO - 40}`, 4) : `<g transform="matrix(${r1(k * 1000) / 1000} ${((r ? 1 : -1) * v / 460).toFixed(4)} 0 1 ${x0} ${Y})">${r ? bild(1).replace('x="0"', 'x="-460"') : bild(0).replace('x="-460"', 'x="0"')}</g>` + Z.eck(p, "none", 6); };
    if (auf < .02) s += Z.kiste(X, Y, BR, HO, WEISS, 6) + `<g clip-path="url(#p80k)">${MENSCH.zeichne({ wer: "dutt", g: 5.6, strich: 6, x: 960, y: 800, blick: 0, beine: steh(960, 800, 0, 5.6), arme: [{ winkel: [10, 14] }, { zu: [1058, 590], hand: "faust" }], mund: "laecheln", lid: 0 })}${ding("handtasche", 1058, 740, 1.3, {})}</g>` + Z.zug(`M960,${Y}V${Y + HO}`, f > 14 ? 5 : 0.01);
    s += Z.zug(`M${X},${Y}H${X + BR}V${Y + HO}H${X}Z`, 8) + fluegel(false) + fluegel(true);
    setze(this.g, s);
  }
};

/* ---- 953 Wort für Wort, je drei andere dahinter ---------------------------- */
const p80wort = {
  n: 264, WORTE: [["Der", "Ein", "Kein", "Unser"], ["Kurs", "Bus", "Verein", "Tag"], ["beginnt", "endet", "ruht", "fährt"], ["um", "nach", "bis", "ab"], ["acht", "neun", "elf", "zwei"]],
  baue(el) { this.g = leinwand(el, `<clipPath id="p80w"><rect x="0" y="0" width="1660" height="1080"/></clipPath>`); this.b = this.WORTE.map(w => Math.max(...w.map(q => q.length)) * 38 + 56); const alle = this.b.reduce((a, b) => a + b + 26, -26); let x = 830 - alle / 2; this.x = this.b.map(b => { const q = x + b / 2; x += b + 26; return q; }); },
  zeige(f) {
    const Y = 600, HO = 104, T = i => 8 + i * 30, WEG = 184, zu = weich(f, WEG - 18, 14), x0 = -1750 * klemm((f - WEG) / 60); let s = "", karten = "";
    this.WORTE.forEach((w, i) => {
      const t = f - T(i); if (t < 0) return; const b = this.b[i], her = w3(t / 8), nr = 5 * (1 - (1 - klemm((t - 4) / 24)) ** 2);
      // Vier Karten blättern durch, bis die häufigste vorn liegt; die übrigen bleiben dahinter zu lesen
      const lage = w.map((q, k) => [q, (k + 1 - nr % 4 + 8) % 4]).sort((p, q) => q[1] - p[1]);
      lage.forEach(([q, v]) => { const y = Y - 78 * Math.min(v, 3) * (1 - zu) + 110 * (1 - her), vorn = v < .5 || v > 3.5; karten += v > 3 && v < 4 ? bei(this.x[i], Y - 78 * 3 * (4 - v), blatt80(q, b, HO, false)) : bei(this.x[i] + 10 * v * (1 - zu), y, blatt80(q, b, HO, vorn && t > 28)); });
    });
    const j = klemm(Math.floor((f - 8) / 30), 0, 4), cur = this.x[j] - this.b[j] / 2; s += `<g clip-path="url(#p80w)"><g transform="translate(${r1(x0)} 0)">${karten}${f < WEG ? Z.kiste(cur, Y + HO + 20, this.b[j], 16, GRUEN) : Z.kiste(this.x[4] - this.b[4] / 2, Y + HO + 20, this.b[4], 16, GRUEN)}</g></g>`;
    // Am Rand wartet das Kästchen für den Haken. Es bleibt leer
    s += Z.kiste(1700, Y - 2, 108, 108, WEISS, 7); setze(this.g, s);
  }
};
const blatt80 = (t, b, h, vorn) => Z.kiste(-b / 2, 0, b, h, WEISS, vorn ? 7 : 4.5) + Z.text(t, 0, vorn ? h / 2 : 40, b - 30, 64, { hoechst: vorn ? 62 : 50 });

/* ---- 954 Zuerst kommt eine Ecke -------------------------------------------- */
const p80ecke = {
  n: 170,
  baue(el) { this.g = leinwand(el, `<clipPath id="p80e"><rect x="1340" y="262" width="360" height="${B - 262}"/></clipPath>`); this.fest = platte(60, 1860) + ding("fenster", 645, 420, 1.2, {}) + Z.kiste(1316, 238, 408, B - 238) + Z.kiste(1340, 262, 360, B - 262, INK) + Z.eck([[1700, 262], [1790, 226], [1790, B + 22], [1700, B]]) + Z.ring(1772, 560, 8, INK, 0); },
  zeige(f) {
    const G = 5, TY = B - 235, STOSS = [26, 58, 92], tief = STOSS.reduce((q, t, i) => q + [90, 60, 84][i] * (weich(f, t, 9) + .16 * feder(f, t + 7, .8, 6)), 0), ruckel = 3 * STOSS.reduce((q, t) => q + feder(f, t, 1, 6), 0);
    let s = this.fest;
    // Zwei sitzen hinter dem Tisch; erst zum Betrachter, dann drehen sie die Köpfe zur Tür
    [["lang-mittelscheitel", 470, 0], ["runde-brille", 820, 1]].forEach(([wer, x, i]) => { const b = 78 * weich(f, 30 + i * 9, 12), st = f > 100; s += MENSCH.zeichne({ wer, g: G, strich: 5, x, y: B, blick: b, beine: steh(x, B, 0, G).map(q => ({ fuss: q.fuss })), huefte: [0, 6], arme: [{ zu: [x - 90, TY - 14], hand: "locker" }, { zu: [x + 96, TY - 14], hand: "locker" }], lehne: st ? 6 * weich(f, 100, 12) * (i ? -1 : 1) : 0, mund: f < 34 ? "ruhig" : st ? "staunen" : "klein", brauen: f > 34 ? "hoch" : undefined, augen: st ? "gross" : "punkt", lid: MENSCH.lid(f, 3 + i), kopf: { neig: 0 } }); });
    s += Z.kiste(250, TY + 24, 800, B - TY - 24) + Z.kiste(210, TY, 880, 26, INK) + ding("tasse", 645, TY, 1.2, { dampf: 1, f });
    // Die Ecke des Bretts schiebt sich schräg durch die offene Tür, Ruck für Ruck
    const br = 760, ho = 470, brett = Z.kiste(-br / 2, -ho / 2, br, ho) + Z.zug("M-326,-170H-86V-30H60", 5) + [[-326, -170], [-246, -170], [-166, -170], [-86, -170], [-86, -100], [-86, -30], [-13, -30], [60, -30]].map(([x, y], i) => Z.kiste(x - 27, y - 27, 54, 54, i === 0 ? GRUEN : i % 4 === 2 ? INK : WEISS)).join("");
    s += `<g clip-path="url(#p80e)">${bei(2130 - 1.55 * tief, 640 + ruckel, brett, 24)}</g>`; setze(this.g, s);
  }
};

Object.assign(EFFEKTE, { p80schirm, p80tore, p80enge, p80faeden, p80eingang, p80stufen, p80satz, p80stuhl, p80umschlag, p80schuh, p80warte, p80brett, p80karte, p80wort, p80ecke });
}
