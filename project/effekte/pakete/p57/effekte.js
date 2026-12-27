/* Paket 57: Im Anzug mit wechselnden Köpfen. Eine Grundfigur (herr) sitzt hinter einem Schreibtisch (tisch); der Kopf ist ein
   eigenes Teil mit Drehpunkt am Kragen. Alles in raum() rechnet von der Mitte des Tischs am Boden aus, y nach oben negativ. */
"use strict";
{
const RUND = Math.PI / 180, B = 14;                               // B: Höhe im Raum des Tischs, auf der die Füße stehen
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const weich = t => { const u = klemme(t); return u * u * (3 - 2 * u); };
const sanft = (f, ab, n) => weich((f - ab) / n);
const li = (d, w = 3.2, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${mehr}/>`;
const fl = (d, w = 5, fuell = WEISS, mehr = "") => `<path d="${d}" fill="${fuell}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${mehr}/>`;
const re = (x, y, b, h, w = 5, fuell = WEISS, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fuell}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const kr = (x, y, r, w = 5, fuell = WEISS) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(r, 0))}" fill="${fuell}" stroke="${INK}" stroke-width="${w}"/>`;
const um = (x, y, g, innen, dreh = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(dreh)}) scale(${Array.isArray(g) ? g.map(q => q.toFixed(3)).join(" ") : g.toFixed(3)})">${innen}</g>`;
const setze = (el, svg) => { if (el.p57 !== svg) { el.p57 = svg; el.innerHTML = svg; } };
/* Sprech- oder Denkblase: Ellipse um (x, y), Spitze bei (sx, sy) */
const blase = (x, y, a, b, sx, sy, w = 5) => { const m = Math.atan2((sy - y) / b, (sx - x) / a), d = Math.min(0.3, 26 / Math.min(a, b)), p = q => [x + a * Math.cos(q), y + b * Math.sin(q)]; return fl(`M${ecken([p(m + d)])}A${r1(a)},${r1(b)} 0 1 1 ${ecken([p(m - d)])}L${ecken([[sx, sy]])}Z`, w); };
const plopp = (f, ab, n = 9) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; };
const strahlen = (x, y, r0, r2, a0, a1, n, w = 6) => { let d = ""; for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * (n > 1 ? i / (n - 1) : 0)) * RUND; d += `M${ecken([[x + r0 * Math.cos(a), y + r0 * Math.sin(a)]])}L${ecken([[x + r2 * Math.cos(a), y + r2 * Math.sin(a)]])}`; } return li(d, w); };
const fragezeichen = (x, y, g, w = 11) => um(x, y, g, li("M-17,-22a18,18 0 1 1 26,17q-9,5 -9,17", w / g) + `<circle cx="0" cy="${30}" r="${r1(w / g * 0.68)}"/>`);
/* Figur: Haltungen, Drehen mit umgesetzten Füßen und Gehen aneinandergereiht (wie in p7).
   spiel(f, start, [[ab, dauer, { … }], [ab, "geh", x, { takt, schritt }], …]) */
const fussstand = (x, y, g, blick) => MENSCH.stand(x, y, blick, g);
function spiel(f, start, liste) {
  let P = { g: 3.3, blick: 0, y: B, arme: [{}, {}], mund: "froh", ...start };
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const o = { von: [P.x, P.y], bis: [q, mehr.y ?? P.y], g: P.g, ab, ...mehr }; delete o.y; delete o.arme;
      const s = MENSCH.gang(f, o), d = f - ab, haelt = mehr.arme;
      if (d < s.dauer) { const an = Math.min(d / 8, (s.dauer - d) / 8, 1); return MENSCH.antritt(P, { ...s, arme: [0, 1].map(i => haelt ? haelt[i] || s.arme[i] : ({ von: P.arme[i] || {}, nach: s.arme[i], t: MENSCH.weich(an) })), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) }, d); }
      P = { ...P, x: q, y: mehr.y ?? P.y, blick: s.blick };
    } else {
      const u = MENSCH.weich(anteil(f, ab, n)), Z = { ...P, ...q };
      if (u >= 1) { P = Z; continue; }
      const M = MENSCH.misch(P, Z, u);
      if (Z.blick !== P.blick && !P.beine && !Z.beine) {
        const a = fussstand(P.x, P.y, P.g, P.blick), b = fussstand(Z.x, Z.y, Z.g, Z.blick);
        M.beine = a.map((p, i) => { const t = MENSCH.weich(anteil(f, ab + (i ? n * .4 : 0), n * .6)); return { fuss: [mische(p.fuss[0], b[i].fuss[0], t), mische(p.fuss[1], b[i].fuss[1], t) - 2.4 * P.g * Math.sin(Math.PI * t)] }; });
      }
      P = M;
    }
  }
  return { ...P, beine: P.beine || fussstand(P.x, P.y, P.g, P.blick), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) };
}
const mensch = p => MENSCH.stelle(p).svg;
/* Nur die Arme, soweit sie vor dem Körper liegen: über einen Tisch oder ein Ding gezeichnet, das die Figur davor hat */
const arme = p => MENSCH.stelle({ ...p, arme: p.arme.map(a => ({ ...a, lage: "vorn" })), hinten: "", vorn: "", ding: "@@" }).svg.split("@@")[1];
const zeichen = (x, y, g, t, farbe = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Zilla Slab',serif" font-weight="700" font-size="${g}" fill="${farbe}">${t}</text>`;
const haken = (x, y, g, w, farbe = INK) => li(`M${x - g * 0.5},${y}l${g * 0.34},${g * 0.34}l${g * 0.66},${-g * 0.72}`, w).replace(`stroke="${INK}"`, `stroke="${farbe}"`);

/* ---- Raum, Tisch, Grundfigur --------------------------------------------- */
const FUSS = 806;
/* s: Maßstab, x: Mitte des Tischs im Bild; die Platte liegt im Bildmaß darunter */
const raum = (id, svg, l = 110, r = 1810) => { svg.innerHTML = `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>` + NATUR.platte(l, r, FUSS, { tiefe: 110, dicke: 18, seite: `url(#${id})` }) + "<g></g>"; return svg.lastElementChild; };
const imRaum = (s, x, innen) => `<g transform="translate(${x} ${FUSS}) scale(${s})">${innen}</g>`;
const HK = -262, VK = -150;                                        // hintere und vordere Kante der Tischplatte
const tisch = (id, b = 600) => fl(`M${-b},${HK}H${b}L${b + 52},${VK}H${-b - 52}Z`, 6) + re(-b + 6, VK + 20, 2 * b - 12, -VK - 16, 6) + re(-b + 40, VK + 48, 2 * b - 80, -VK - 76, 4, `url(#${id})`) + re(-b - 52, VK, 2 * b + 104, 26, 6);
/* Blatt, das auf dem Tisch liegt; innen im Maß 180 × 124 um die Mitte */
const blatt = (x, y, innen = "", dreh = 0, b = 180, h = 124) => um(x, y, [1, 0.56], `<g transform="rotate(${r1(dreh)})">${re(-b / 2, -h / 2, b, h, 5)}${innen}</g>`);
const zeilen = li("M-66,-34H40M-66,-10H60M-66,14H20", 6);
/* Der Körper im Anzug. sink: die Schultern sinken; neig: Neigung nach der Seite; arme: [{ p: Handfläche, h: Haltung, d: Drehung der Hand
   gegen den Unterarm, a: Ansicht }]. Gibt koerper (hinter dem Tisch), arm[0], arm[1] (vor dem Tisch) und den Kragen zurück. */
function herr(id, { sink = 0, neig = 0, arme = [{}, {}] } = {}) {
  const t = -504 + sink, dr = p => { const w = neig * RUND, x = p[0], y = p[1] - HK; return [x * Math.cos(w) - y * Math.sin(w), HK + x * Math.sin(w) + y * Math.cos(w)]; };
  const koerper = `<g transform="rotate(${r1(neig)} 0 ${HK})">` + fl(`M-190,${HK + 6}L-216,${t + 74}Q-216,${t + 14} -150,${t + 2}L-84,${t - 8}H84L150,${t + 2}Q216,${t + 14} 216,${t + 74}L190,${HK + 6}Z`, 6.5, `url(#${id})`)
    + fl(`M-70,${t - 10}H70L0,${HK - 30}Z`, 6) + fl(`M-70,${t - 12}L-116,${t + 4}L-94,${t + 78}L-120,${t + 90}L-2,${HK + 4}L0,${HK - 42}Z`, 6) + fl(`M70,${t - 12}L116,${t + 4}L94,${t + 78}L120,${t + 90}L2,${HK + 4}L0,${HK - 42}Z`, 6)
    + fl(`M-17,${t + 2}H17L25,${t + 28}L0,${t + 42}L-25,${t + 28}Z`, 4, INK) + fl(`M-11,${t + 42}H11L27,${HK - 92}L0,${HK - 58}L-27,${HK - 92}Z`, 4, INK) + "</g>";
  const hand = [], arm = arme.map((a, i) => {
    const s = i ? 1 : -1, S = dr([s * 172, t + 66]), Z = a.p || [s * 118, -200], l1 = 146, l2 = 188, dx = Z[0] - S[0], dy = Z[1] - S[1], D = Math.hypot(dx, dy), d = klemme(D, 60, l1 + l2 - 2), u = [dx / D, dy / D], q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(l1 * l1 - q * q, 0));
    const [E] = [1, -1].map(z => [S[0] + u[0] * q - z * u[1] * h, S[1] + u[1] * q + z * u[0] * h]).sort((m, n) => (s * n[0] + 0.5 * n[1]) - (s * m[0] + 0.5 * m[1])), T = [S[0] + u[0] * d, S[1] + u[1] * d], v = [(T[0] - E[0]) / l2, (T[1] - E[1]) / l2], G = [T[0] - v[0] * 62, T[1] - v[1] * 62];
    const w = Math.atan2(v[0], -v[1]) / RUND + (a.d || 0), c = [G[0] - v[0] * 14, G[1] - v[1] * 14], unten = Math.abs(((w % 360) + 540) % 360 - 180) > 90, ansicht = a.a || (unten ? "ruecken" : "flaeche");
    const H1 = handZeichnen({ x: G[0], y: G[1], g: 0.27, haltung: a.h || "flach", ansicht, dreh: w, links: ansicht === "ruecken" === unten ? !!i : !i, an: "gelenk", arm: 26, strich: 5.5 });
    const m = p => p.map(r1).join(","), weg_ = `M${m(S)}L${m([S[0] + (E[0] - S[0]) * 0.8, S[1] + (E[1] - S[1]) * 0.8])}Q${m(E)} ${m([E[0] + v[0] * 40, E[1] + v[1] * 40])}L${m(c)}`, zg = (f, b, e = "round") => `<path d="${weg_}" fill="none" stroke="${f}" stroke-width="${b}" stroke-linejoin="round" stroke-linecap="${e}"/>`;
    hand[i] = [T[0], T[1]];
    const n = [-v[1], v[0]], man = [[-29, 0], [29, 0], [27, 22], [-27, 22]].map(([a1, b1]) => [c[0] + n[0] * a1 + v[0] * b1, c[1] + n[1] * a1 + v[1] * b1]);
    return { hand: H1.ganz, aermel: zg(INK, 78) + zg(WEISS, 65) + zg(`url(#${id})`, 65) + fl(`M${ecken(man)}Z`, 5) };
  });
  return { koerper, arm: arm.map(a => a.hand + a.aermel), hand, kragen: dr([0, t - 2]) };
}
/* Eine Hand über die Zeit: folge(f, { p, h, d }, [[ab, dauer, { p, h, d, hoch }], …]); hoch: Bogen über dem Weg */
function folge(f, start, liste) {
  let P = { d: 0, h: "flach", ...start };
  for (const [ab, n, z] of liste) {
    if (f < ab) break;
    const u = weich((f - ab) / n), Z = { ...P, hoch: 0, ...z };
    if (u >= 1) { P = Z; continue; }
    P = { ...Z, h: u > 0.5 ? Z.h : P.h, a: u > 0.5 ? Z.a : P.a, d: mische(P.d, Z.d, u), p: [mische(P.p[0], Z.p[0], u), mische(P.p[1], Z.p[1], u) - Z.hoch * Math.sin(Math.PI * u)] };
  }
  return P;
}
const LINKS = { p: [-118, -200] }, RECHTS = { p: [118, -200] };
/* Kopf am Kragen: innen um den Drehpunkt (0, 0) gezeichnet, nach oben negativ */
const amKragen = (K, innen, dreh = 0, g = 1) => um(K[0], K[1], g, innen, dreh);
/* Besuch: Figur neben dem Tisch, im Maß des Raums */
const besuch = (f, s, start, liste) => spiel(f, { g: 4.5, y: B, strich: 5 / s, ...start }, liste);
/* Redestriche neben einem Mund */
const rede = (f, x, y, s, an) => an ? li([0, 1, 2].map(i => { const w = (-24 + i * 24) * RUND, r = 74 + 7 * Math.sin(f * 0.9 + i * 2), l = 24 + 9 * Math.sin(f * 1.1 + i); return `M${ecken([[x + s * r * Math.cos(w), y + r * Math.sin(w)]])}L${ecken([[x + s * (r + l) * Math.cos(w), y + (r + l) * Math.sin(w)]])}`; }).join(""), 7) : "";

/* ---- 536 Kopf aus Stempel ----------------------------------------------- */
const p57stempel = {
  n: 246,
  baue(svg) { this.g = raum("p57a-r", svg); },
  kopf: (id, druck = 0) => kr(0, -232, 42, 6.5, INK) + li("M-22,-250q8,-12 22,-13", 6).replace(INK, WEISS) + fl("M-24,-194C-30,-150 -46,-128 -58,-112H58C46,-128 30,-150 24,-194Z", 6.5, INK) + re(-30, -202, 60, 18, 5.5) + re(-122, -114, 244, 62 - druck * 10, 6.5) + li("M-92,-84H92", 4) + re(-108, -52 - druck * 10, 216, 30 + druck * 10, 6, INK),
  abdruck: farbe => `<ellipse cx="0" cy="0" rx="74" ry="50" fill="none" stroke="${farbe}" stroke-width="8"/>` + haken(-2, 4, 56, 13, farbe),
  zeige(f) {
    // Drei Papiere im Takt von 40, dann die Brotdose; Stoß je bei 22
    const T = 40, D0 = 132, papier = i => f - i * T, stoss = [0, 1, 2].map(i => i * T + 24).concat(D0 + 46);
    let nick = 0, druck = 0; for (const s of stoss) { nick = Math.max(nick, f <= s ? klemme((f - s + 9) / 9) ** 2 : 1 - sanft(f, s + 3, 9)); druck = Math.max(druck, 1 - Math.abs(f - s - 1) / 3); }
    druck = klemme(druck); const stolz = f > 206 ? 5 * sanft(f, 206, 10) : 0;
    const mitte = [0, -206], her = [-392, -204], hin = [392, -206];
    let papiere = "", linksGriff = null, rechtsGriff = null;
    for (const [k, n] of [[-1, 3], [1, 0]]) for (let i = 0; i < 5; i++) papiere += k < 0 ? "" : "";
    for (let i = 0; i < 3; i++) {
      const t = papier(i), rein = sanft(t, 2, 14), raus = sanft(t, 32, 13), x = mische(mische(her[0], mitte[0], rein), hin[0], raus), y = mische(mische(her[1] - (2 - i) * 5, mitte[1], rein), hin[1] - i * 5, raus), da = f >= stoss[i] + 1;
      const s = blatt(x, y, zeilen + (da ? `<g transform="translate(24 10) rotate(-6)">${this.abdruck(INK)}</g>` : ""), (1 - rein) * (i * 4 - 4) + raus * (i * 5 - 5), 210, 140);
      papiere = t < 2 ? s + papiere : papiere + s;
      if (t >= -8 && t < 20) linksGriff = [x - 84, y]; if (t >= 28 && t < 46) rechtsGriff = [x + 84, y];
    }
    // Brotdose: die linke Hand holt sie, der Kopf nickt aus Gewohnheit
    const w = sanft(f, D0, 20), dx = mische(-760, 0, w), dose = um(dx, -196, 1, fl("M-118,-78Q-118,-92 -104,-92H104Q118,-92 118,-78V14H-118Z", 6) + fl("M-126,-66L-92,-118H92L126,-66Z", 6) + li("M-126,-66H126", 6) + re(-22, -76, 44, 26, 5) + (f > stoss[3] ? um(0, -92, [0.92, 0.42], this.abdruck(GRUEN)) : ""));
    const L = folge(f, { p: [-300, -204] }, [[0, 2, { p: [-476, -208] }], [2, 14, { p: [-84, -206] }], [18, 14, { p: [-280, -230] }], [34, 8, { p: [-476, -208] }], [42, 14, { p: [-84, -206] }], [58, 14, { p: [-280, -230] }], [74, 8, { p: [-476, -208] }], [82, 14, { p: [-84, -206] }], [98, 16, { p: [-300, -200] }], [D0 + 24, 12, { p: [-190, -214] }], [212, 12, LINKS]]);
    if (linksGriff && f % T >= 2 && f % T < 16 && f < 100) L.p = [Math.max(linksGriff[0], -476), linksGriff[1]];
    if (f >= D0 && f < D0 + 24) L.p = [Math.max(dx - 122, -470), -220];
    const R = folge(f, RECHTS, [[20, 10, { p: [150, -214] }], [31, 14, { p: [430, -206] }], [48, 12, { p: [180, -214] }], [71, 14, { p: [430, -206] }], [88, 12, { p: [180, -214] }], [111, 14, { p: [430, -206] }], [132, 14, { p: [220, -200] }], [212, 12, RECHTS]]);
    const A = herr("p57a-r", { sink: 150 * nick - stolz, arme: [L, R] }), K = A.kragen, kopf = amKragen([K[0], K[1] + 156 * nick * (f > D0 ? 0.66 : 1) + 22], this.kopf("", druck));
    const stapel = [-3, -2, -1].map(i => blatt(-392, -190 + i * 0, "", 0, 210, 140)).join("");
    setze(this.g, imRaum(0.98, 960, A.koerper + tisch("p57a-r") + papiere + (f >= D0 - 2 ? dose : "") + A.arm[0] + A.arm[1] + kopf + (druck > 0.4 ? li([-1, 1].map(q => `M${q * 140},-210l${q * 34},-10M${q * 136},-240l${q * 28},-26`).join(""), 6) : "")));
  }
};

/* ---- 537 Kopf aus Wetterfahne ------------------------------------------- */
const p57fahne = {
  n: 272,
  baue(svg) { this.g = raum("p57b-r", svg); },
  /* w: Richtung des Pfeils um die Hochachse, 0 nach rechts, 180 nach links */
  kopf(w) {
    const c = Math.cos(w * RUND), s = Math.sin(w * RUND), t = 0.16, X = x => r1(x * c), Y = (x, y) => r1(y + x * s * t * 2.2), P = l => l.map(([x, y]) => X(x) + "," + Y(x, y)).join("L");
    const pfeil = fl(`M${P([[-128, -156], [96, -156], [96, -142], [-128, -142]])}Z`, 5) + fl(`M${P([[92, -192], [172, -149], [92, -106]])}Z`, 6) + fl(`M${P([[-166, -198], [-98, -198], [-72, -149], [-98, -100], [-166, -100], [-140, -149]])}Z`, 6);
    const kreuz = li(`M-92,-58L92,-34M-86,-32L86,-60`, 6) + [[-96, -58], [96, -34], [-90, -31], [90, -61]].map(([x, y]) => kr(x, y, 10, 5)).join("");
    return re(-9, -196, 18, 200, 5) + kreuz + kr(0, -46, 20, 6) + pfeil + kr(0, -204, 17, 6) + fl("M-46,8Q-40,-14 0,-14T46,8Z", 6);
  },
  zeige(f) {
    const s = 0.86, a = besuch(f, s, { x: -1225, blick: 90, saat: 3 }, [[4, "geh", -760, { takt: 8, schritt: 24 }], [48, 10, { arme: [{}, { winkel: [52, 46], hand: "offen" }], mund: "o" }], [92, 10, { arme: [{}, {}], mund: "froh" }], [150, 10, { arme: [{}, { winkel: [60, 40], hand: "offen" }], mund: "o", brauen: "hoch" }], [214, 12, { arme: [{}, {}], mund: "klein", brauen: "hoch", augen: "gross" }]]);
    const b = besuch(f, s, { x: 1225, blick: 270, wer: "p57-dutt", saat: 7 }, [[62, "geh", 760, { takt: 8, schritt: 24 }], [104, 10, { arme: [{ winkel: [52, 46], hand: "offen" }, {}], mund: "o" }], [214, 12, { arme: [{}, {}], mund: "klein", brauen: "hoch", augen: "gross" }]]);
    const rA = (f > 54 && f < 94) || (f > 154 && f < 212), rB = f > 110 && f < 212;
    // Der Pfeil folgt der Stimme, federt nach; reden beide, dreht er durch und bleibt schief stehen
    const dreh = (ab, n, d) => { const t = f - ab; return t <= 0 ? 0 : d * (1 - Math.exp(-t / n) * Math.cos(t * 0.42)); };
    let w = 60 + dreh(56, 6, 120) + dreh(112, 6, -180); const t = f - 158; if (t > 0) w += t < 56 ? 0.36 * t * t : 0.36 * 56 * 56 + 40 * (1 - Math.exp(-(t - 56) / 11.5)) * 11.5;
    const wirbel = t > 26 && t < 64 ? li(`M-150,-236q150,-40 300,0M150,-70q-150,46 -300,0`, 5) : "", ruettel = t > 20 && t < 66 ? 4 * Math.sin(f * 2.1) : 0;
    const l = folge(f, LINKS, [[56, 10, { p: [-180, -214], h: "offen" }], [112, 10, { p: [-118, -200], h: "flach" }], [170, 12, { p: [-176, -470], h: "greift", d: 20 }], [226, 14, LINKS]]), r = folge(f, RECHTS, [[112, 10, { p: [180, -214], h: "offen" }], [170, 12, { p: [176, -470], h: "greift", d: -20 }], [226, 14, RECHTS]]);
    const A = herr("p57b-r", { arme: [l, r], neig: f < 150 ? 2.5 * (sanft(f, 112, 14) * 2 - sanft(f, 56, 14)) * (1 - sanft(f, 150, 10)) : 0 });
    setze(this.g, imRaum(s, 960, A.koerper + amKragen([A.kragen[0] + ruettel, A.kragen[1]], this.kopf(w) + wirbel, 7 * sanft(f, 226, 14)) + tisch("p57b-r", 520) + mensch(a) + mensch(b) + rede(f, a.x + 14, -400, 1, rA) + rede(f, b.x - 14, -400, -1, rB) + A.arm[0] + A.arm[1]));
  }
};

/* ---- 538 Kopf aus Glühbirne --------------------------------------------- */
const p57birne = {
  n: 252,
  baue(svg) { this.g = raum("p57c-r", svg); },
  kopf(id, an, z = 0) {
    const glas = "M-46,-62C-50,-100 -112,-128 -112,-204A112,112 0 0 1 112,-204C112,-128 50,-100 46,-62Z";
    return fl("M-30,6L-40,-12H40L30,6Z", 5, INK) + re(-48, -62, 96, 52, 6) + li("M-48,-46L48,-38M-48,-30L48,-22", 5) + fl(glas, 6.5, an ? GRUEN : WEISS) + (an ? "" : `<path d="${glas}" fill="url(#${id})"/>`) + li("M-20,-64L-34,-168M20,-64L34,-168M-34,-168l12,-20l11,22l11,-22l11,22l11,-22l12,20", 5) + li("M-82,-222A84,84 0 0 1 -40,-280", 7) + (z > 0 ? strahlen(0, -200, 140 + 6 * z, 140 + 50 * z, 156, 384, 11, 8) : "");
  },
  zeige(f) {
    const s = 0.88, X = 1130, redet = f > 6 && f < 112;
    // Sein Gerede wächst Zeile um Zeile, die andere wartet; dann ein einziger Satz von ihr
    const p = besuch(f, s, { x: -790, blick: 90, saat: 5, wer: "p57-knoten", mund: "gerade", arme: [{}, {}] }, [[44, 10, { augen: "halb", brauen: "keine" }], [70, 12, { kopf: { neig: 9 } }], [112, 8, { kopf: { neig: 0 }, augen: "punkt", brauen: "hoch" }], [134, 10, { arme: [{}, { winkel: [58, 50], hand: "offen" }], mund: "o" }], [178, 12, { arme: [{}, {}], mund: "froh", augen: "froh" }]]);
    const zl = [150, 190, 170, 196, 120, 180, 160], blase1 = redet ? (() => { const g = plopp(f, 8, 10) * (1 - sanft(f, 104, 7)), z = klemme((f - 10) / 13, 0, 6.99), h = 64 + 18.5 * z; return g > 0 ? um(-214, -470, g, blase(-190, -h - 54, 150, h, 0, 0, 6) + `<clipPath id="p57c-c"><ellipse cx="-190" cy="${r1(-h - 54)}" rx="138" ry="${r1(h - 8)}"/></clipPath><g clip-path="url(#p57c-c)">${li(Array.from({ length: Math.floor(z) + 1 }, (_, i) => `M${-190 - zl[i] / 2},${r1(-h - 54 + (i - z / 2) * 34)}h${r1(zl[i] * (i === Math.floor(z) ? z % 1 : 1))}`).join(""), 9)}</g>`) : ""; })() : "";
    const g2 = plopp(f, 138, 10), blase2 = g2 > 0 ? um(-738, -452, g2, blase(118, -120, 104, 72, 0, 0, 6) + li("M62,-134H172M62,-106H130", 9)) : "";
    const an = f >= 168 || f === 164 || f === 165, z = f >= 168 ? plopp(f, 168, 14) : 0, gest = redet ? 1 : 0;
    const l = folge(f, LINKS, [[8, 10, { p: [-190, -300], h: "offen", d: 10 }], [106, 12, { p: [-96, -204], h: "flach" }]]), r = folge(f, RECHTS, [[8, 10, { p: [240, -300], h: "offen", d: -10 }], [106, 12, { p: [96, -204], h: "flach" }], [170, 12, { p: [214, -330], h: "offen", d: -14 }], [214, 14, { p: [96, -204], h: "flach" }]]);
    if (redet && f > 18) { l.p = [l.p[0] + 26 * Math.sin(f / 6), l.p[1] + 22 * Math.sin(f / 4.1)]; r.p = [r.p[0] + 26 * Math.sin(f / 5.2 + 2), r.p[1] + 24 * Math.sin(f / 4.6)]; if (f > 100) { const k = (106 - Math.min(f, 106)) / 6; l.p = [mische(-190, l.p[0], k), mische(-300, l.p[1], k)]; r.p = [mische(240, r.p[0], k), mische(-300, r.p[1], k)]; } }
    const A = herr("p57c-r", { sink: -8 * (z > 0 ? 1 : 0) * sanft(f, 168, 8), arme: [l, r] });
    setze(this.g, imRaum(s, X, A.koerper + amKragen(A.kragen, this.kopf("p57c-r", an, z), redet ? 4 * Math.sin(f / 7) : -5 * sanft(f, 122, 12) * (1 - sanft(f, 168, 8))) + tisch("p57c-r", 470) + mensch(p) + blase1 + blase2 + A.arm[0] + A.arm[1]));
  }
};

/* ---- 539 Kopf aus Waage ------------------------------------------------- */
const p57waage = {
  n: 250,
  baue(svg) { this.g = raum("p57d-r", svg); },
  zeige(f) {
    // Ausschlag des Balkens: erst ist er im Lot, das linke Blatt zieht ihn hinab, das rechte bringt ihn ins Schwingen
    const eins = 42, zwei = 82, ruhe = 1.6, w = f < eins ? 0 : f < zwei ? -15 * (1 - Math.exp(-(f - eins) / 7) * Math.cos((f - eins) * 0.34)) : (() => { const t = f - zwei; return ruhe + (-15 - ruhe) * Math.exp(-t / 24) * Math.cos(t * 0.29) * (t > 88 ? 0 : 1); })();
    const b = 176, H0 = -214, end = q => { const a = w * RUND; return [q * b * Math.cos(a), H0 + q * b * Math.sin(a)]; }, schale = (q, voll) => { const [x, y] = end(q), n = -w * 0.25; return um(x, y, 1, li("M0,0L-62,96M0,0L62,96", 4.5) + fl("M-74,96H74Q62,130 0,130T-74,96Z", 6) + (voll ? `<g transform="translate(0 74) rotate(${q * 3})">${re(-50, -34, 100, 54, 5)}${li(q < 0 ? "M-32,-16H30M-32,0H10" : "M-32,-16H16M-32,0H30", 5)}</g>` + li("M-74,96H74", 6) : ""), n); };
    const st = kr(0, H0 - 34, 15, 6) + re(-10, H0 - 20, 20, 212, 6) + fl("M-52,8Q-44,-20 0,-20T52,8Z", 6) + `<g transform="rotate(${r1(w)} 0 ${H0})">${fl(`M-${b + 8},${H0 - 7}Q0,${H0 - 24} ${b + 8},${H0 - 7}V${H0 + 7}Q0,${H0 + 16} -${b + 8},${H0 + 7}Z`, 6)}${fl(`M-7,${H0 + 8}L0,${H0 + 60}L7,${H0 + 8}Z`, 4)}</g>` + kr(0, H0, 14, 6);
    // Hände: links legt auf, rechts legt auf, beide warten; dann der Stift
    const lage = q => [q * (b + 6), -504 + H0 + 170], stiftOrt = [330, -206], unter = [34, -196];
    const l = folge(f, { p: [-300, -204], h: "greift" }, [[6, 8, { p: [-330, -212], h: "greift" }], [16, 22, { p: lage(-1), h: "greift", hoch: 20 }], [46, 16, { p: [-118, -200], h: "flach" }], [186, 10, { p: [-190, -200] }]]);
    const r = folge(f, { p: [300, -204] }, [[44, 8, { p: [330, -212], h: "greift" }], [54, 24, { p: lage(1), h: "greift", hoch: 20 }], [86, 16, { p: [118, -200], h: "flach" }], [172, 12, { p: stiftOrt, h: "greift" }], [186, 12, { p: [unter[0] + 30, -226], h: "stift", hoch: 34 }]]);
    const sch = anteil(f, 202, 16), P0 = [[-44, 0], [-10, 34], [70, -40]], pt = sch < 0.35 ? [mische(P0[0][0], P0[1][0], sch / 0.35), mische(P0[0][1], P0[1][1], sch / 0.35)] : [mische(P0[1][0], P0[2][0], (sch - 0.35) / 0.65), mische(P0[1][1], P0[2][1], (sch - 0.35) / 0.65)], O = [34, -196], spitze = [O[0] + pt[0], O[1] + pt[1] * 0.56];
    if (f >= 198 && f < 222) { const k = sanft(f, 198, 4); r.p = [mische(64, spitze[0] + 52, k), mische(-226, spitze[1] - 48, k)]; } if (f >= 222) { const k = sanft(f, 222, 12); r.p = [mische(O[0] + 70 + 52, 236, k), mische(O[1] - 22.4 - 48, -222, k)]; r.h = "stift"; }
    const blattL = f < 40 ? (f < 14 ? blatt(-372, -208, li("M-50,-20H40M-50,4H10", 6), 0, 150, 100) : "") : "", blattR = f < 52 ? blatt(372, -208, li("M-50,-20H14M-50,4H40", 6), 0, 150, 100) : "";
    const A = herr("p57d-r", { arme: [l, r], neig: 0 }), traegt = (i, von, bis, q) => f >= von && f < bis ? um(A.hand[i][0] + q * -10, A.hand[i][1] - (f < von + 8 ? 0 : 34), 1, re(-50, -34, 100, 54, 5) + li(q < 0 ? "M-32,-16H30M-32,0H10" : "M-32,-16H16M-32,0H30", 5), q * 4) : "";
    const hatStift = f >= 184, stift = (x, y, w1) => um(x, y, 1, fl("M0,0L-7,-20V-140H7V-20Z", 5) + li("M-7,-20H7M-7,-126H7", 4), w1), hand = A.hand[1], blattU = blatt(O[0], O[1], li("M-100,-46H20M-100,-24H-20", 6) + (sch > 0 ? li(`M${ecken([P0[0]])}L${ecken(sch < 0.35 ? [pt] : [P0[1], pt])}`, 15).replace(`stroke="${INK}"`, `stroke="${GRUEN}"`) : ""), 0, 250, 136);
    setze(this.g, imRaum(0.98, 960, A.koerper + tisch("p57d-r") + amKragen(A.kragen, st + schale(-1, f >= eins) + schale(1, f >= zwei - 2)) + blattU + blattL + blattR + (hatStift ? stift(hand[0] - 52, hand[1] + 48, 46) : stift(stiftOrt[0] - 30, stiftOrt[1] + 14 + 34, 74)) + traegt(0, 14, eins, -1) + traegt(1, 52, zwei - 2, 1) + A.arm[0] + A.arm[1]));
  }
};

/* ---- 540 Kopf aus Schubladen -------------------------------------------- */
const p57schubladen = {
  n: 270,
  baue(svg) { this.g = raum("p57e-r", svg); },
  /* Bilder der Eintretenden: 0 mit Dutt, 1 mit Schnauzer, 2 rund und zu groß für jedes Fach */
  bild(k) {
    const kopf = kr(0, 4, 24, 5) + li("M-8,2v1M9,2v1", 7);
    return k === 0 ? re(-44, -42, 88, 84, 5.5) + kr(2, -26, 9, 4, INK) + kopf + fl("M-24,2A24,24 0 0 1 24,2Q0,-14 -24,2Z", 3, INK) + li("M-7,16q7,6 14,0", 4)
      : k === 1 ? re(-44, -42, 88, 84, 5.5) + kopf + fl("M0,12C-6,6 -16,8 -19,17Q-8,20 0,16Q8,20 19,17C16,8 6,6 0,12Z", 3, INK)
      : kr(0, 0, 76, 6) + `<g transform="scale(1.7)">${kopf}${li("M-9,15q9,9 18,0", 4)}</g>`;
  },
  /* Schrank mit drei Schubladen; auf[i] 0 bis 1, die Lade kommt nach vorn und wird größer */
  kopf(auf, innen, zittern = 0) {
    let s = fl("M-60,6L-72,-14H72L60,6Z", 6) + re(-130, -282, 260, 270, 6.5) + re(-142, -300, 284, 22, 6);
    for (let i = 0; i < 3; i++) {
      const y = -268 + i * 84, a = auf[i], b = 112 + a * 12, v = a * 34, z = zittern * Math.sin(zittern * 3 + i * 2);
      if (a > 0.03) s += fl(`M-112,${y}H112L${r1(b)},${r1(y + v)}H${r1(-b)}Z`, 5, "url(#p57e-r)") + (innen[i] || "");
      s += re(-b + z, y + v, 2 * b, 72, 6) + re(-30 + z, y + v + 38, 60, 16, 5) + `<g transform="translate(${r1(z)} ${r1(y + v + 20)})">${[kr(0, 2, 9, 4) + kr(0, -10, 4, 3, INK), li("M-14,2q7,-9 14,0q7,-9 14,0", 5), li("M-9,-6h18v14h-18Z", 4)][i]}</g>`;
    }
    return s;
  },
  zeige(f) {
    const s = 0.86, links = -780, rechts = 780;
    // Dutt steht schon da und geht, Schnauzer kommt von rechts, dann die Dritte von links
    const a = besuch(f, s, { x: links, blick: 90, wer: "p57-dutt", saat: 3 }, [[44, 9, { blick: 270 }], [52, "geh", -1230, { takt: 7, schritt: 25 }]]);
    const b = besuch(f, s, { x: 1235, blick: 270, wer: "p57-schnauz", saat: 8 }, [[26, "geh", rechts, { takt: 8, schritt: 24 }], [152, 10, { augen: "gross", brauen: "hoch" }]]);
    const c = besuch(f, s, { x: -1230, blick: 90, saat: 5 }, [[96, "geh", links, { takt: 7, schritt: 25 }], [150, 10, { brauen: "hoch", mund: "klein" }], [214, 12, { augen: "froh", mund: "lachen", brauen: "keine", arme: [{ winkel: [40, 50], hand: "offen" }, { winkel: [40, 50], hand: "offen" }] }]]);
    const spr = f >= 204 ? (1 - Math.exp(-(f - 204) / 3) * Math.cos((f - 204) * 0.6)) : 0, stups = [[164, 0], [177, 1], [190, 2]], klopf = i => { const q = stups.find(z => z[1] === i); return klemme(sanft(f, q[0] - 8, 6) - sanft(f, q[0] + 3, 4)); };
    const auf = [klemme(sanft(f, 14, 8) - sanft(f, 38, 5)) + 0.7 * klopf(0) + spr * 1.6, klemme(sanft(f, 74, 8) - sanft(f, 100, 5)) + 0.7 * klopf(1) + spr * 1.6, 0.7 * klopf(2) + spr * 1.6];
    const A0 = { neig: 0 }, A = herr("p57e-r", { arme: [folge(f, LINKS, [[8, 10, { p: [-150, -300], h: "greift" }], [36, 12, LINKS], [150, 12, { p: [-160, -470], h: "greift" }], [200, 6, { p: [-250, -420], h: "offen" }], [240, 14, LINKS]]), folge(f, RECHTS, [[68, 10, { p: [150, -300], h: "greift" }], [98, 12, RECHTS], [150, 12, { p: [160, -470], h: "greift" }], [200, 6, { p: [250, -420], h: "offen" }], [240, 14, RECHTS]])] }), K = A.kragen;
    // Karten: von der Person in die Lade; die runde stößt dreimal an
    const fach = i => [K[0], K[1] - 262 + i * 84], fl2 = (t, von, nach, hoch) => { const u = weich(t); return [mische(von[0], nach[0], u), mische(von[1], nach[1], u) - hoch * Math.sin(Math.PI * u)]; };
    const karte = (k, ab, von, i) => { const t = (f - ab) / 22; if (t < 0 || t >= 1.35) return ["", ""]; if (t < 1) { const p = fl2(t, von, [fach(i)[0], fach(i)[1] - 40], 130); return ["", um(p[0], p[1], plopp(f, ab, 7) || 0.01, this.bild(k))]; } return [um(0, fach(i)[1] - K[1] - 40 + (t - 1) * 230, 1, `<clipPath id="p57e-c${k}"><rect x="-60" y="-60" width="120" height="${r1(Math.max(72 - (t - 1) * 230 + 24, 1))}"/></clipPath><g clip-path="url(#p57e-c${k})">${this.bild(k)}</g>`), ""]; };
    const k0 = karte(0, 10, [links + 60, -470], 0), k1 = karte(1, 70, [rechts - 60, -470], 1);
    let rund_ = "";
    if (f >= 146) {
      const weg_ = [[146, links + 60, -500], [161, 0, fach(0)[1] - 34], [166, 0, fach(0)[1] - 84], [174, 0, fach(1)[1] - 40], [179, 0, fach(1)[1] - 92], [187, 0, fach(2)[1] - 44], [192, 0, fach(2)[1] - 100], [203, 0, -640], [218, -330, -880], [240, -430, -292], [246, -430, -304], [251, -430, -292]]; let p = weg_[0].slice(1);
      for (let i = 0; i + 1 < weg_.length; i++) if (f >= weg_[i][0]) { const u = weich(anteil(f, weg_[i][0], weg_[i + 1][0] - weg_[i][0])); p = [mische(weg_[i][1], weg_[i + 1][1], u), mische(weg_[i][2], weg_[i + 1][2], u)]; }
      rund_ = um(p[0], p[1], plopp(f, 146, 7) || 0.01, this.bild(2), f > 203 ? 14 * Math.sin((f - 203) / 9) * Math.exp(-(f - 203) / 30) : 0);
    }
    // Die einsortierten Bilder fliegen mit heraus
    const heraus = f < 204 ? "" : [[0, 330, -760, 440, -212], [1, 200, -860, 330, -196]].map(([k, x1, y1, x2, y2]) => { const u = weich(anteil(f, 204, 13)), v = weich(anteil(f, 217, 20)); return um(mische(mische(0, x1, u), x2, v), mische(mische(-640, y1, u), y2, v), [mische(0.6, 1, u), mische(0.6, 1, u) * mische(1, 0.56, v)], this.bild(k), (k ? -1 : 1) * 12 * u); }).join("");
    const zit = f > 196 && f < 204 ? 4 : f >= 204 && f < 216 ? 3 : 0;
    setze(this.g, imRaum(s, 960, A.koerper + amKragen([K[0] + zit * Math.sin(f * 2.3), K[1]], this.kopf(auf, [k0[0], k1[0]]), 0) + tisch("p57e-r", 520) + (f < 110 ? mensch(a) : mensch(c)) + mensch(b) + k0[1] + k1[1] + heraus + A.arm[0] + A.arm[1] + rund_));
  }
};

/* ---- 541 Kopf aus Fragezeichen ------------------------------------------ */
const p57frage = {
  n: 246,
  baue(svg) { this.g = raum("p57f-r", svg); },
  /* t: 0 Fragezeichen, 1 Ausrufezeichen; die Linie streckt sich, oben breiter als unten */
  kopf(t, farbe) {
    const F = [], n = 40; for (let i = 0; i <= n; i++) { const u = i / n; let p; if (u < 0.7) { const w = (196 + u / 0.7 * 212) * RUND; p = [78 * Math.cos(w), -218 + 74 * Math.sin(w)]; } else { const v = (u - 0.7) / 0.3; p = [0, 0]; } F.push(p); }
    const z = [78 * Math.cos(408 * RUND), -218 + 74 * Math.sin(408 * RUND)], q = F.map((p, i) => { const u = i / n; if (u >= 0.7) { const v = (u - 0.7) / 0.3; const a = (1 - v) ** 3, b = 3 * v * (1 - v) ** 2, c = 3 * v * v * (1 - v), d = v ** 3; p = [a * z[0] + b * (z[0] - 30), a * z[1] + b * (z[1] + 28) - c * 128 - d * 84]; } return [mische(p[0], 0, t), mische(p[1], mische(-318, -84, u), t)]; });
    const L = [], R_ = []; q.forEach((p, i) => { const a = q[Math.max(i - 1, 0)], b = q[Math.min(i + 1, n)], w = Math.atan2(b[1] - a[1], b[0] - a[0]), h = mische(24, mische(37, 17, i / n), t); L.push([p[0] + Math.sin(w) * h, p[1] - Math.cos(w) * h]); R_.push([p[0] - Math.sin(w) * h, p[1] + Math.cos(w) * h]); });
    return re(-26, -52, 52, 48, 6.5, farbe) + fl(`M${ecken(L)}L${ecken(R_.reverse())}Z`, 6.5, farbe);
  },
  zeige(f) {
    const s = 0.88, X = 1120, traut = sanft(f, 66, 14), auf = sanft(f, 176, 9), t = f < 176 ? 0 : klemme(1 - Math.exp(-(f - 176) / 4) * Math.cos((f - 176) * 0.42), 0, 1.06), gedrueckt = 1 - 0.35 * traut - 0.65 * auf;
    const p = besuch(f, s, { x: -790, blick: 90, saat: 4, wer: "p57-dutt", mund: "froh" }, [[96, 10, { augen: "gross", brauen: "hoch", mund: "klein" }], [122, 10, { arme: [{}, { winkel: [60, 48], hand: "offen" }], mund: "o", brauen: "keine", augen: "punkt" }], [184, 12, { arme: [{}, {}], mund: "froh", augen: "froh" }]]);
    // Verlegen: die Finger tippen, der Kopf wippt; dann hebt sich ein Finger
    const tipp = f < 60 ? 9 * Math.max(Math.sin(f / 3.4), 0) : 0;
    const l = folge(f, { p: [-70, -196], h: "flach" }, [[176, 10, { p: [-150, -214], h: "flach" }]]), r = folge(f, { p: [76, -196 - tipp], h: "tippt" }, [[62, 14, { p: [214, -470], h: "zeigt" }], [118, 14, { p: [90, -198], h: "flach" }], [176, 12, { p: [236, -560], h: "faust" }], [206, 14, { p: [150, -214], h: "flach" }]]);
    const A = herr("p57f-r", { sink: 58 * gedrueckt - 14 * auf * (1 - sanft(f, 206, 16)), neig: 5 * gedrueckt, arme: [l, r] });
    const g1 = plopp(f, 80, 10) * (1 - sanft(f, 168, 6)), g2 = plopp(f, 126, 10) * (1 - sanft(f, 214, 6));
    const b1 = g1 > 0 ? um(-150, -560, g1, blase(-150, -124, 96, 78, 0, 0, 6) + fragezeichen(-150, -128, 1.25, 13)) : "", b2 = g2 > 0 ? um(-738, -452, g2, blase(112, -128, 112, 80, 0, 0, 6) + li("M58,-148H166M58,-120H166M58,-92H124", 9)) : "";
    const kd = 15 * gedrueckt + 3 * Math.sin(f / 9) * gedrueckt;
    setze(this.g, imRaum(s, X, A.koerper + amKragen(A.kragen, this.kopf(Math.min(t, 1), t > 0.5 ? GRUEN : WEISS), kd, [1 / (t > 1 ? t : 1), t > 1 ? t : 1]) + (f >= 180 && f < 206 ? um(A.kragen[0], A.kragen[1] - 200, 1, strahlen(0, 0, 176, 176 + 44 * Math.sin(Math.PI * anteil(f, 180, 26)), 200, 340, 7, 8)) : "") + tisch("p57f-r", 470) + mensch(p) + b1 + b2 + A.arm[0] + A.arm[1]));
  }
};

/* ---- 542 Kopf aus Uhr --------------------------------------------------- */
const p57uhr = {
  n: 254,
  baue(svg) { this.g = raum("p57h-r", svg); },
  kopf(zeit, klingelt) {
    const h = zeit / 12, C = [0, -150], z = (w, l, b) => li(`M${C[0]},${C[1]}L${r1(C[0] + l * Math.sin(w * RUND))},${r1(C[1] - l * Math.cos(w * RUND))}`, b), k = klingelt * 5 * Math.sin(zeit * 0.7);
    return li(`M-50,-40L-74,4M50,-40L74,4`, 14) + [-1, 1].map(q => `<g transform="translate(${q * 74 + k} -262) rotate(${q * 34})">${fl("M-44,10A44,44 0 0 1 44,10Z", 6, INK) + li("M-28,-2A30,30 0 0 1 -8,-20", 5).replace(INK, WEISS) + li("M0,10V26", 8)}</g>`).join("") + li(`M${k * 1.6},-262V-290`, 8) + kr(k * 1.6, -296, 12, 5) + kr(...C, 122, 6.5) + kr(...C, 104, 4) + li(Array.from({ length: 12 }, (_, i) => { const w = i * 30 * RUND, a = i % 3 ? 88 : 78; return `M${ecken([[C[0] + a * Math.sin(w), C[1] - a * Math.cos(w)]])}L${ecken([[C[0] + 97 * Math.sin(w), C[1] - 97 * Math.cos(w)]])}`; }).join(""), 6) + z(h, 50, 12) + z(zeit, 78, 8) + kr(...C, 9, 4, INK);
  },
  zeige(f) {
    // Jede Akte treibt die Zeiger: Winkel wächst mit jeder Landung schneller; nach dem Griff laufen sie aus
    const an = [18, 46, 70, 91, 109, 124], aus = 172; let w = 300, tempo = 3; for (let q = 0; q < Math.min(f, aus); q++) { if (an.includes(q)) tempo *= 1.55; w += tempo; } if (f > aus) w += tempo * 5 * (1 - Math.exp(-(f - aus) / 5));
    const hetze = klemme((tempo - 6) / 30) * (f < aus ? 1 : 0), ruhe = sanft(f, 186, 18);
    // Der Stapel rechts wächst, eine Hand vom Rand legt nach
    let akten = "", rand = ""; const akte = (x, y, d) => um(x, y, 1, fl("M-116,0L-104,-26H84L96,-14H118V0Z", 5.5) + re(-116, 0, 234, 12, 5), d);
    an.forEach((q, i) => { const t = anteil(f, q - 14, 14), y = -192 - i * 32; if (f < q - 14) return; akten += akte(mische(980, 450, weich(t)) + (i % 2 ? 8 : -6), y - 26 * (1 - t), 0); const zr = sanft(f, q + 2, 9); if (f < q + 11 && f >= q - 14) { const hx = mische(1110, 580, weich(t)) + 460 * zr, hy = y - 6 - 26 * (1 - t); rand = `<path d="M${r1(hx + 60)},${r1(hy)}H1300" stroke="${INK}" stroke-width="66" fill="none"/><path d="M${r1(hx + 60)},${r1(hy)}H1300" stroke="${WEISS}" stroke-width="54" fill="none"/>` + handZeichnen({ x: hx + 66, y: hy, g: 0.27, haltung: "greift", ansicht: "ruecken", dreh: -90, links: true, an: "gelenk", arm: 40, strich: 5.5 }).ganz; } });
    // Die Hände blättern und schreiben immer schneller, bis die rechte hinter den Kopf greift
    const ph = w / 26, bew = f < 140 ? 1 : 1 - sanft(f, 140, 6), L = folge(f, { p: [-120, -200], h: "greift" }, [[150, 12, LINKS]]), R = folge(f, { p: [110, -200], h: "stift" }, [[142, 16, { p: [170, -640], h: "greift", d: -34 }], [170, 14, { p: [262, -520], h: "greift", d: 0 }], [196, 18, { p: [288, -168], h: "greift", d: 0 }], [222, 12, { p: [150, -196], h: "flach" }]]);
    L.p = [L.p[0] + 16 * Math.sin(ph * 0.8) * bew, L.p[1] + 9 * Math.cos(ph * 0.8) * bew]; R.p = [R.p[0] + 26 * Math.sin(ph) * bew, R.p[1] + 8 * Math.cos(ph * 1.3) * bew];
    const A = herr("p57h-r", { sink: -16 * hetze + 56 * ruhe, arme: [L, R] }), hoch = f >= 158 && f < 216;
    const batt = (x, y, d) => um(x, y, 1, re(-25, -54, 50, 104, 6, GRUEN) + re(-11, -68, 22, 14, 5) + li("M-11,-28H11M0,-39V-17M-11,24H11", 6), d), hp = A.hand[1], bt = f < 172 ? "" : f < 216 ? batt(hp[0] + 4, hp[1] - 62, mische(14, 0, sanft(f, 196, 14))) : batt(290, -168 - 50, 0);
    const kopf = amKragen([A.kragen[0] + hetze * 4 * Math.sin(f * 2.4), A.kragen[1]], this.kopf(w, hetze), 9 * ruhe), blaettert = blatt(-10, -198, zeilen, 0, 230, 130), dampf = f >= 198 && f < 236 ? [0, 1].map(i => { const t = anteil(f, 198 + i * 6, 28); return t > 0 && t < 1 ? NATUR.wolke(-190 - 90 * t - i * 40, -600 - 60 * t + i * 34, 110 + 60 * t, 54 + 26 * t, { strich: 5 }) : ""; }).join("") : "";
    const hinten = f >= 148 && f < 172;
    setze(this.g, imRaum(0.94, 860, A.koerper + (hinten ? A.arm[1] : "") + kopf + tisch("p57h-r") + akten + rand + blaettert + dampf + A.arm[0] + (hinten ? "" : (hoch && f >= 172 ? bt : "") + A.arm[1]) + (f >= 216 ? bt : "")));
  }
};

/* ---- 543 Kopf aus Spiegel ----------------------------------------------- */
const p57spiegel = {
  n: 276,
  baue(svg) { this.g = raum("p57i-r", svg); },
  zeige(f) {
    const s = 0.9, PX = -330, PY = 74;
    // Zwei Besuche: kommt, sieht sich, nickt, geht; danach bleibt der Spiegel leer
    const nick = (ab, z) => { let n = 0; for (let i = 0; i < z; i++) { const t = (f - ab - i * 13) / 11; if (t > 0 && t < 1) n = Math.sin(Math.PI * t); } return n; };
    const a = besuch(f, s, { x: PX, y: PY, blick: 160, wer: "p57-dutt", saat: 3 }, [[78, 10, { blick: 270 }], [87, "geh", -1220, { takt: 7, schritt: 25, y: PY }]]);
    const b = besuch(f, s, { x: 1115, y: PY, blick: 270, wer: "p57-schnauz", saat: 6 }, [[64, "geh", PX, { takt: 7, schritt: 26, y: PY }], [156, 9, { blick: 200 }], [207, 9, { blick: 270 }], [215, "geh", -1200, { takt: 7, schritt: 26, y: PY }]]);
    const na = nick(38, 2), nb = nick(176, 2); if (na) a.kopf = { neig: 14 * na }; if (nb) b.kopf = { neig: 14 * nb };
    const bild = (wer, x, n, froh) => { const k = MENSCH.stelle({ x, y: 10 * n, g: 7.4, blick: 0, wer, strich: 6 / s, augen: froh ? "froh" : "punkt", mund: froh ? "froh" : "klein", lid: MENSCH.lid(f, wer.length), kopf: { neig: 0, dy: n * 1.6 }, arme: [{}, {}] }); return `<g transform="translate(0 ${r1(this.hoch ??= -k.kopf[1] + 26)})">${k.svg}</g>`; };
    const C = [0, -176], R = 142, xa = f < 88 ? 0 : -(f - 88) * 11, xb = f < 128 ? 420 : f < 156 ? mische(420, 0, sanft(f, 128, 28)) : f < 215 ? 0 : -(f - 215) * 12;
    const innen = (Math.abs(xa) < 330 ? bild("p57-dutt", xa, na, f > 22) : "") + (Math.abs(xb) < 330 ? bild("p57-schnauz", xb, nb, f > 166) : ""), leer = f > 244 || (f > 112 && f < 130);
    const kopf = fl("M-16,6V-40H16V6Z", 6) + fl("M-40,8Q-34,-12 0,-12T40,8Z", 6) + kr(...C, R + 20, 6.5) + kr(...C, R, 5) + `<clipPath id="p57i-c"><circle cx="${C[0]}" cy="${C[1]}" r="${R - 2}"/></clipPath><g clip-path="url(#p57i-c)"><g transform="translate(0 ${C[1]})">${innen}</g>${li("M-104,-196L-58,-262M-112,-160L-34,-272", 6)}</g>` + kr(...C, R, 5, "none") + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const w = (i * 45 + 22) * RUND; return kr(C[0] + (R + 10) * Math.cos(w), C[1] + (R + 10) * Math.sin(w), 4, 3); }).join("");
    const dreh = -4 * (1 - sanft(f, 100, 16)) - 4 * sanft(f, 140, 14) * (1 - sanft(f, 226, 16));
    const l = folge(f, LINKS, [[20, 12, { p: [-190, -300], h: "offen" }], [66, 12, LINKS], [160, 12, { p: [-190, -300], h: "offen" }], [204, 12, LINKS]]), r = folge(f, RECHTS, [[20, 12, { p: [226, -300], h: "offen" }], [66, 12, RECHTS], [160, 12, { p: [226, -300], h: "offen" }], [204, 12, RECHTS]]);
    const A = herr("p57i-r", { arme: [l, r] });
    setze(this.g, imRaum(s, 1010, A.koerper + amKragen(A.kragen, kopf, dreh) + tisch("p57i-r", 540) + A.arm[0] + A.arm[1] + (f < 150 ? mensch(a) : "") + mensch(b)));
  }
};

/* ---- 544 Kopf aus Bildschirm -------------------------------------------- */
const p57kringel = {
  n: 264,
  baue(svg) { this.g = raum("p57j-r", svg); },
  kopf(f, an) {
    const C = [0, -172], n = 10, k = Math.floor(f / 3), r0 = 34, r1_ = 62;
    const kr_ = an > 0 ? um(...C, an, Array.from({ length: n }, (_, i) => { const w = (i * 36) * RUND, alt = (k - i + 100 * n) % n; return li(`M${ecken([[r0 * Math.cos(w), r0 * Math.sin(w)]])}L${ecken([[r1_ * Math.cos(w), r1_ * Math.sin(w)]])}`, mische(15, 4, alt / (n - 1))); }).join("")) : "";
    return fl("M-24,-60H24L34,2H-34Z", 6, "url(#p57j-r)") + re(-56, -6, 112, 16, 6) + re(-168, -284, 336, 226, 6.5) + re(-148, -264, 296, 172, 5, INK) + kr(0, -75, 5, 4) + (kr_ + (an < 1 ? um(...C, 1 - an, li("M-52,-12v16M52,-12v16", 13) + li("M-30,24q30,24 60,0", 9)) : "") + li("M-128,-206L-92,-246", 5)).replaceAll(`stroke="${INK}"`, `stroke="${WEISS}"`);
  },
  zeige(f) {
    const s = 0.88, X = 1080;
    const nimmt = klemme(sanft(f, 110, 16)), keks = (x, y) => kr(x, y, 24, 5) + kr(x - 8, y - 6, 3, 3, INK) + kr(x + 8, y - 2, 3, 3, INK) + kr(x - 1, y + 10, 3, 3, INK);
    // Der Teller wandert zur Besucherin, dann die Stifte, dann das Winken
    const tx = mische(-250, -462, sanft(f, 66, 22)), teller = [tx, -204];
    const p = besuch(f, s, { x: -752, blick: 90, saat: 4, wer: "p57-knoten", mund: "froh" }, [[4, 9, { arme: [{}, { winkel: [58, 48], hand: "offen" }], mund: "o" }], [34, 10, { arme: [{}, {}], mund: "froh", brauen: "hoch" }], [96, 16, { arme: [{}, { zu: [-560, -232], hand: "locker" }], brauen: "keine" }], [118, 16, { arme: [{}, { winkel: [38, 118], hand: "locker" }] }], [160, 12, { mund: "gerade", augen: "halb" }], [206, 12, { kopf: { neig: 8 } }]]);
    const hat = f >= 112, S = MENSCH.stelle({ ...p, ding: hat ? "@@" : "" }), h = S.haende[1], hx = Array.isArray(h) ? h[0] : h.x, hy = Array.isArray(h) ? h[1] : h.y, fig = hat ? S.svg.replace("@@", keks(hx + 6, hy - 10)) : S.svg;
    const g1 = plopp(f, 10, 9) * (1 - sanft(f, 44, 6)), frage = g1 > 0 ? um(-700, -452, g1, blase(112, -120, 92, 76, 0, 0, 6) + fragezeichen(112, -124, 1.2, 13)) : "";
    const ord = [0, 1, 2].map(i => sanft(f, 124 + i * 14, 9)), stifte = [0, 1, 2].map(i => { const u = ord[i], x = mische([250, 330, 384][i], 270 + i * 52, u), y = mische([-196, -218, -190][i], -206, u), w = mische([-64, 38, -22][i], 0, u); return um(x, y, [1, 0.7], `<g transform="rotate(${r1(w)})">${fl("M-9,52V-44L0,-66L9,-44V52Z", 5) + li("M-9,-44H9M-9,38H9", 4)}</g>`); }).join("");
    const L = folge(f, LINKS, [[54, 12, { p: [-206, -198], h: "greift" }], [66, 22, { p: [-404, -198], h: "greift" }], [90, 8, { p: [-392, -230], h: "offen" }], [122, 14, LINKS]]);
    const R = folge(f, RECHTS, [[112, 12, { p: [262, -188], h: "greift" }], [126, 7, { p: [276, -188] }], [134, 6, { p: [326, -194] }], [142, 6, { p: [330, -188] }], [148, 6, { p: [384, -186] }], [156, 6, { p: [380, -188] }], [168, 14, { p: [300, -620], h: "offen" }], [236, 14, RECHTS]]);
    const wink = sanft(f, 180, 6) * (1 - sanft(f, 230, 6)); R.p = [R.p[0] + 34 * Math.sin((f - 180) / 4.2) * wink, R.p[1]]; R.d += 14 * Math.sin((f - 180) / 4.2 + 0.6) * wink;
    const A = herr("p57j-r", { arme: [L, R], neig: -3 * sanft(f, 60, 14) * (1 - sanft(f, 120, 12)) });
    setze(this.g, imRaum(s, X, A.koerper + amKragen(A.kragen, this.kopf(f, sanft(f, 38, 8)), 3 * Math.sin(f / 13) * wink) + tisch("p57j-r", 500) + um(...teller, 1, `<ellipse cx="0" cy="6" rx="82" ry="32" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><ellipse cx="0" cy="3" rx="54" ry="18" fill="none" stroke="${INK}" stroke-width="4"/>` + keks(24, -12) + keks(-2, -26) + (hat ? "" : keks(-30, -12))) + stifte + fig + frage + A.arm[0] + A.arm[1]));
  }
};

/* ---- 545 Kopf aus Luftballon -------------------------------------------- */
const p57ballon = {
  n: 266,
  baue(svg) { this.g = raum("p57k-r", svg); },
  /* r: halbe Breite, platt: an der Decke gedrückt, schlaff: 0 prall, 1 leer */
  ballon(r, platt = 0, schlaff = 0) {
    if (schlaff >= 1) return fl("M0,0C-14,-10 -30,-8 -44,-18C-74,-40 -122,-26 -132,-6C-138,10 -104,14 -78,8C-52,14 -20,12 0,0Z", 6) + li("M-104,-10q14,8 28,0M-64,-14q10,6 22,2", 4) + fl("M0,0l16,-10v18Z", 5);
    const h = r * 2.24 * (1 - platt * 0.2), b = r * (1 + platt * 0.16);
    return fl(`M0,-16C${r1(-b * 0.62)},${r1(-h * 0.16)} ${r1(-b)},${r1(-h * 0.42)} ${r1(-b)},${r1(-h * 0.64)}C${r1(-b)},${r1(-h * (0.88 + platt * 0.12))} ${r1(-b * (0.56 + platt * 0.2))},${r1(-h)} 0,${r1(-h)}C${r1(b * (0.56 + platt * 0.2))},${r1(-h)} ${r1(b)},${r1(-h * (0.88 + platt * 0.12))} ${r1(b)},${r1(-h * 0.64)}C${r1(b)},${r1(-h * 0.42)} ${r1(b * 0.62)},${r1(-h * 0.16)} 0,-16Z`, 6.5) + li(`M${r1(-b * 0.7)},${r1(-h * 0.62)}Q${r1(-b * 0.7)},${r1(-h * 0.84)} ${r1(-b * 0.38)},${r1(-h * 0.88)}`, 8) + fl("M-7,-20H7L18,2H-18Z", 5.5);
  },
  zeige(f) {
    const s = 0.8, DECKE = (64 - FUSS) / s, voll = -DECKE - 506 - 4;
    // Fünf Lobe, jedes ein Atemzug mehr; dann die Decke, ein Zittern, das Entweichen
    const lob = [[14, -1], [38, 1], [60, -1], [80, 1], [98, -1]], an = q => { const t = f - q - 17; return t <= 0 ? 0 : 1 - Math.exp(-t / 4) * Math.cos(t * 0.5); };
    let r = 84; for (const [q] of lob) r += 25.5 * an(q); const platt = klemme((r * 2.24 - voll) / 80), weg_ = 136;
    const a = besuch(f, s, { x: -850, blick: 90, saat: 3, wer: "p57-dutt", mund: "froh" }, [[8, 10, { arme: [{}, { winkel: [64, 60], hand: "daumen" }], mund: "lachen" }], [118, 12, { arme: [{}, {}], mund: "klein", brauen: "hoch" }], [140, 10, { augen: "gross" }], [218, 12, { augen: "punkt", brauen: "keine", mund: "gerade" }]]);
    const b = besuch(f, s, { x: 850, blick: 270, saat: 7, mund: "froh" }, [[32, 10, { arme: [{ winkel: [64, 60], hand: "daumen" }, {}], mund: "lachen" }], [118, 12, { arme: [{}, {}], mund: "klein", brauen: "hoch" }], [140, 10, { augen: "gross" }], [218, 12, { augen: "punkt", brauen: "keine", mund: "gerade" }]]);
    const zeich = [() => haken(0, 0, 60, 11), () => fl("M0,30L-34,-4Q-40,-32 -16,-32Q-4,-32 0,-18Q4,-32 16,-32Q40,-32 34,-4Z", 6), () => fl(`M${ecken(Array.from({ length: 10 }, (_, i) => { const w = (i * 36 - 90) * RUND, q = i % 2 ? 15 : 36; return [q * Math.cos(w), q * Math.sin(w)]; }))}Z`, 6)];
    const lobe = lob.map(([q, z], i) => { if (f < q || f > q + 20) return ""; const u = anteil(f, q + 8, 12) ** 1.6, x0 = z * 712, y0 = -590, ziel = [0, -504 - r * 1.2]; return um(mische(x0, ziel[0] + z * r * 0.9, u), mische(y0, ziel[1], u) - 60 * Math.sin(Math.PI * u), (plopp(f, q, 7) || 0.01) * mische(1, 0.3, u), blase(0, 0, 76, 64, z * 84, 82, 6) + zeich[i % 3]()); }).join("");
    const tipp = f > 178 ? 12 * Math.max(Math.sin((f - 178) / 3.6), 0) * (1 - sanft(f, 252, 6)) : 0;
    const L = folge(f, { p: [-60, -196], h: "flach" }, []), R = folge(f, { p: [70, -190], h: "flach" }, [[166, 10, { p: [86, -198], h: "tippt" }]]); R.p = [R.p[0], R.p[1] - tipp];
    const A = herr("p57k-r", { sink: -22 * klemme((r - 84) / 126) * (1 - sanft(f, weg_, 10)), arme: [L, R] }), K = A.kragen;
    let kopf = "", zisch = "";
    if (f < weg_) { const zit = f > 119 ? 3.4 * Math.sin(f * 2.2) : 0; kopf = amKragen([K[0] + zit, K[1]], this.ballon(r, platt), 0); }
    else {
      // Bahn: Schleifen durch den ganzen Raum, am Ende flach auf den Tisch
      const Q = [[0, -510], [150, -470], [470, -520], [640, -640], [480, -700], [120, -560], [-280, -640], [-560, -730], [-560, -520], [-300, -520], [-330, -330], [-270, -200]], ort = t => { const u = klemme(t) * (Q.length - 1), i = Math.min(Math.floor(u), Q.length - 2), v = u - i, q = [-1, 0, 1, 2].map(j => Q[klemme(i + j, 0, Q.length - 1)]); return [0, 1].map(d => 0.5 * (2 * q[1][d] + (q[2][d] - q[0][d]) * v + (2 * q[0][d] - 5 * q[1][d] + 4 * q[2][d] - q[3][d]) * v * v + (3 * q[1][d] - q[0][d] - 3 * q[2][d] + q[3][d]) * v ** 3)); };
      const t = anteil(f, weg_, 62), P = ort(t), N = ort(t + 0.012), w = Math.atan2(N[0] - P[0], -(N[1] - P[1])) / RUND, g = mische(210, 46, t ** 0.5);
      if (t < 1) { kopf = um(P[0], P[1], 1, this.ballon(g * (1 + 0.05 * Math.sin(f * 2.4)), 0), t > 0.985 ? -90 : w); zisch = [3, 6, 9].map((d, i) => { const q = ort(Math.max(t - d / 62, 0)); return t * 62 > d ? NATUR.wolke(q[0] - 24 + i * 2, q[1] + 10, 58 - i * 12, 28 - i * 6, { strich: 5 }) : ""; }).join(""); }
      else kopf = um(-250, -200, 1.1, this.ballon(0, 0, 1));
    }
    const decke = re(-1100, DECKE - 30, 2200, 30, 6) + (platt > 0.3 && f < weg_ ? li([-1, 1].map(q => `M${q * 270},${DECKE + 26}l${q * 34},10M${q * 262},${DECKE + 54}l${q * 30},24`).join(""), 6) : "");
    setze(this.g, imRaum(s, 960, A.koerper + (f >= weg_ ? fl(`M-30,${K[1] + 2}Q0,${K[1] - 12} 30,${K[1] + 2}Q0,${K[1] + 14} -30,${K[1] + 2}Z`, 5) : "") + tisch("p57k-r", 520) + mensch(a) + mensch(b) + decke + zisch + kopf + lobe + A.arm[0] + A.arm[1]));
  }
};

/* ---- 546 Kopf aus Trichter ---------------------------------------------- */
const p57trichter = {
  n: 254, varianten: { einer: "Ein Tropfen", sechs: "Vierzig Karten, sechs Tropfen, ein Keks" },
  baue(svg, v) { this.g = raum("p57l-r", svg); const s6 = this.s6 = v === "sechs"; this.zettel = Array.from({ length: s6 ? 40 : 150 }, (_, i) => ({ ab: 16 + i * (s6 ? 2.2 : 0.62), x: (zufall(i * 3 + 1) - 0.5) * 250, w: zufall(i * 3 + 2) * 360, d: (zufall(i * 3 + 3) - 0.5) * 30 })); },
  zeige(f) {
    const s = 0.8, X = 900, voll = sanft(f, 24, 40) * (1 - 0.96 * weich(anteil(f, 112, 56))), schuett = f > 14 && f < 112, wackel = f > 116 && f < 178 ? Math.sin(f * 1.7) * 3 : schuett ? Math.sin(f * 2.3) * 1.2 : 0;
    const s6 = this.s6, zt = (x, y, w, g = 1) => um(x, y, s6 ? g * 1.45 : g, re(-19, -13, 38, 26, 3.5) + li("M-10,-4H10M-10,4H4", 3), w);
    const L = folge(f, LINKS, [[118, 14, { p: [-206, -640], h: "flach", d: 30 }], [182, 14, LINKS]]), R = folge(f, RECHTS, s6 ? [[96, 18, { p: [330, -352], h: "greift" }]] : [[214, 14, { p: [236, -204], h: "offen" }]]);
    if (f > 130 && f < 184) L.p = [L.p[0] - 14 * Math.max(0, Math.sin((f - 130) / 2.8)) * (1 - sanft(f, 178, 5)), L.p[1]];
    const A = herr("p57l-r", { arme: [L, R] }), K = A.kragen, h = A.hand[1], oben = -282, B_ = 206;
    // Trichter: Rand, Haufen, Kegel, gebogene Tülle nach rechts über das Glas
    const haufen = voll > (s6 ? 0.12 : 0.02) ? Array.from({ length: 46 }, (_, i) => { const u = zufall(i + 40) * 2 - 1, hh = 108 * voll * (1 - u * u) * zufall(i + 90); return zt(u * (B_ - 40) * Math.min(1, 0.5 + voll), oben - hh + 14 - 10 * (1 - voll), zufall(i + 140) * 180 - 90, 1.1); }).join("") : "";
    const tuelle = fl("M-34,-86V-52Q-34,-6 20,-6H362Q374,-6 374,8V34H412V2Q412,-42 366,-42H46Q34,-42 34,-54V-86Z", 6), kegel = fl(`M${-B_},${oben}Q${-B_},${oben + 26} ${-B_ + 16},${oben + 40}L-38,-84H38L${B_ - 16},${oben + 40}Q${B_},${oben + 26} ${B_},${oben}Q0,${oben + 66} ${-B_},${oben}Z`, 6.5);
    // Keks: ragt oben aus dem Trichter, sobald die Karten durch sind
    const keks = s6 && f > 24 ? um(40, oben - 40 * sanft(f, 112, 40) - 6, 1.25, fl("M-44,-44" + [[11, 0], [0, 11], [-11, 0], [0, -11]].map(([a, b], q) => Array.from({ length: 8 }, () => `q${a / 2 + [0, 6, 0, -6][q]},${b / 2 + [-6, 0, 6, 0][q]} ${a},${b}`).join("")).join("") + "Z", 5) + [-22, 0, 22].flatMap(x => [-22, 0, 22].map(y => kr(x, y, 3.4, 0, INK))).join(""), 14) : "";
    const kopf = `<ellipse cx="0" cy="${oben}" rx="${B_}" ry="34" fill="url(#p57l-r)" stroke="${INK}" stroke-width="6.5"/>` + keks + haufen + kegel + li(`M-92,${oben + 78}L-50,${oben + 142}`, 7) + tuelle + re(-46, -98, 92, 18, 6);
    const kx = K[0] + wackel, ky = K[1] - 12, muend = [kx + 393, ky + 34];
    // Karton von oben, zwei Klappen; die Zettel fallen in den Trichter
    const kw = mische(0, -128, sanft(f, 2, 14)) + 128 * sanft(f, 112, 14), kyy = -1000 - 330 * sanft(f, 114, 16) + (schuett ? 5 * Math.sin(f * 1.1) : 0), karton = um(-210, kyy, 1, fl("M-120,-92H120V92H-120Z", 6.5) + fl("M-120,-92L-160,-140H-40L-20,-92Z", 6) + fl("M120,-92L160,-140H40L20,-92Z", 6) + re(-30, -10, 60, 40, 5) + li("M-120,60H120", 4), -kw * -1 * -1 + 0);
    const fall = this.zettel.map(z => { const t = f - z.ab; if (t < 0 || t > 13) return ""; const u = t / 13; return zt(kx + mische(-96 + z.d, z.x * 0.9, u), mische(-930, ky + oben - 60 * voll, u * u * 0.6 + u * 0.4), z.w + t * 14); }).join("");
    // Das Glas steht auf dem Tisch genau unter der Tülle; ein einziger Tropfen
    const tr = f < 178 ? 0 : sanft(f, 178, 18), faellt = anteil(f, 200, 9), GX = K[0] + 393, boden = -282, tropfen = (x, y, g) => um(x, y, g, fl("M0,-30C6,-14 18,-4 18,8A18,18 0 0 1 -18,8C-18,-4 -6,-14 0,-30Z", 5, GRUEN));
    const glas = li(`M${GX},${boden}V${boden + 78}`, 9) + `<ellipse cx="${GX}" cy="${boden + 82}" rx="46" ry="12" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>` + fl(`M${GX - 66},${boden - 116}Q${GX - 72},${boden} ${GX},${boden}Q${GX + 72},${boden} ${GX + 66},${boden - 116}Z`, 6), drin = f >= 209 ? fl(`M${GX - 46},${boden - 22}H${GX + 46}Q${GX + 26},${boden - 4} ${GX},${boden - 4}T${GX - 46},${boden - 22}Z`, 4, GRUEN) : "";
    const tropf = tr > 0 && faellt < 1 ? tropfen(muend[0], mische(muend[1] + 26 * tr, boden - 12, faellt * faellt), tr * 1.05) : "";
    if (s6) {
      // Die Hand hält das Glas unter die Tülle; genau sechs Tropfen, jeder hebt den Spiegel ein wenig
      const ab = i => 122 + i * 17, da = [0, 1, 2, 3, 4, 5].reduce((q, i) => q + (f >= ab(i) + 21 ? 1 : 0), 0), y0 = boden - 14 - da * 9, hx = GX, steigt = 10 * (1 - sanft(f, 96, 18)); let fallen = "";
      for (let i = 0; i < 6; i++) { const w = anteil(f, ab(i), 12), v = anteil(f, ab(i) + 12, 9); if (w > 0 && v < 1) fallen += tropfen(muend[0], mische(muend[1] + 26 * w, y0 - 8, v * v), w); }
      const G_ = d => `<g transform="translate(0 ${r1(steigt)})">${d}</g>`, inhalt = da ? fl(`M${hx - 62 + (6 - da) * 1.5},${y0}H${hx + 62 - (6 - da) * 1.5}Q${hx + 58},${boden - 6} ${hx},${boden - 5}Q${hx - 58},${boden - 6} ${hx - 62 + (6 - da) * 1.5},${y0}Z`, 4, GRUEN) : "";
      return setze(this.g, imRaum(s, X, A.koerper + um(kx, ky, 1, kopf) + tisch("p57l-r", 560) + fall + karton + A.arm[0] + G_(glas) + fallen + G_(inhalt) + A.arm[1]));
    }
    setze(this.g, imRaum(s, X, A.koerper + um(kx, ky, 1, kopf) + tisch("p57l-r", 560) + fall + karton + A.arm[0] + A.arm[1] + glas + drin + tropf));
  }
};

/* ---- 547 Kopf an der Garderobe ------------------------------------------ */
const p57garderobe = {
  n: 282,
  baue(svg) { this.g = raum("p57m-r", svg, 110, 2100); },
  zeige(f) {
    const s = 0.9, X = 800, G = 0.64;
    const K0 = [0, -484], HAKEN = { l1: [-296, -372], l2: [-486, -372], r1: [296, -372], r2: [486, -372] };   // Ort des Halses am Haken
    const kopf = { stempel: p57stempel.kopf("", 0), birne: p57birne.kopf("p57m-r", 0), uhr: p57uhr.kopf(300, 0), frage: p57frage.kopf(0, WEISS) };
    // Wege der Köpfe: [ab, Dauer, Ort, Größe]; die Hand hält am Rand
    const lauf = (start, liste) => { let P = [...start]; for (const [ab, n, q, g, hoch] of liste) { if (f < ab) break; const u = weich(anteil(f, ab, n)); P = [mische(P[0], q[0], u), mische(P[1], q[1], u) - hoch * Math.sin(Math.PI * u), mische(P[2], g, u)]; } return P; };
    const ST = lauf([...K0, 1], [[18, 20, HAKEN.l1, G, 50]]), BI = lauf([...HAKEN.r1, G], [[42, 20, K0, 1, 50], [92, 20, HAKEN.r1, G, 50]]), UH = lauf([...HAKEN.l2, G], [[116, 22, K0, 1, 60], [164, 22, HAKEN.l2, G, 60]]), FR = [...HAKEN.r2, G];
    const griff = (P, q, y = 120) => [P[0] + q * 150 * P[2], P[1] - y * P[2]];
    const L = folge(f, LINKS, [[8, 10, { p: griff([...K0, 1], -1), h: "greift" }], [18, 20, { p: griff([...HAKEN.l1, G], 1), h: "greift" }], [40, 12, LINKS], [102, 14, { p: griff([...HAKEN.l2, G], 1), h: "greift" }], [116, 22, { p: griff([...K0, 1], -1), h: "greift" }], [138, 8, { p: [-190, -300], h: "offen" }], [152, 12, { p: griff([...K0, 1], -1), h: "greift" }], [164, 22, { p: griff([...HAKEN.l2, G], 1), h: "greift" }], [188, 14, { p: [-140, -214], h: "flach" }], [224, 12, { p: [-196, -300], h: "faust" }]]);
    if (f >= 18 && f < 38) L.p = [ST[0] + mische(-150, 150 * G, weich(anteil(f, 18, 20))), ST[1] - 120 * ST[2]];
    if (f >= 116 && f < 138) L.p = [UH[0] + mische(150 * G, -150, weich(anteil(f, 116, 22))), UH[1] - 120 * UH[2]];
    if (f >= 164 && f < 186) L.p = [UH[0] + mische(-150, 150 * G, weich(anteil(f, 164, 22))), UH[1] - 120 * UH[2]];
    const R = folge(f, RECHTS, [[30, 12, { p: griff([...HAKEN.r1, G], -1, 130), h: "greift" }], [42, 20, { p: griff([...K0, 1], 1, 130), h: "greift" }], [64, 10, { p: [180, -230], h: "flach" }], [82, 10, { p: griff([...K0, 1], 1, 130), h: "greift" }], [92, 20, { p: griff([...HAKEN.r1, G], -1, 130), h: "greift" }], [114, 14, RECHTS], [184, 14, { p: [396, -430], h: "offen" }], [199, 6, { p: [396, -430], h: "faust" }], [205, 12, { p: [66, -560], h: "faust", hoch: 40 }], [217, 5, { p: [66, -560], h: "offen" }], [226, 12, { p: [196, -300], h: "faust" }]]);
    if (f >= 42 && f < 62) R.p = [BI[0] + mische(-150 * G, 150, weich(anteil(f, 42, 20))), BI[1] - 130 * BI[2]];
    if (f >= 92 && f < 112) R.p = [BI[0] + mische(150, -150 * G, weich(anteil(f, 92, 20))), BI[1] - 130 * BI[2]];
    // Aufstehen und nach rechts hinter dem langen Tisch hinausgehen
    const auf = sanft(f, 226, 12), gx = f < 234 ? 0 : 41 * (f - 234) * klemme((f - 234) / 10, 0, 1), wipp = f > 236 ? 12 * Math.abs(Math.sin((f - 236) / 4.6)) : 0, pend = f > 236 ? 34 * Math.sin((f - 236) / 4.6) : 0;
    if (f >= 234) { L.p = [L.p[0] + pend, L.p[1]]; R.p = [R.p[0] + pend, R.p[1]]; }
    const A = herr("p57m-r", { arme: [L, R], neig: 5 * sanft(f, 236, 10) - 3 * sanft(f, 102, 12) * (1 - sanft(f, 118, 14)) - 3 * sanft(f, 168, 12) * (1 - sanft(f, 188, 10)) }), K = A.kragen, hb = -60 * auf - wipp, vorn = f < 226;
    const an = (P, k, w = 0) => { const d = klemme(1 - Math.hypot(P[0] - K0[0], P[1] - K0[1]) / 60); return um(P[0] + (K[0] - 0) * d, P[1] + (K[1] + 508) * d - 24 * d + 0, P[2], kopf[k], w); };
    const haken_ = [HAKEN.l1, HAKEN.l2, HAKEN.r1, HAKEN.r2].map(([x]) => fl(`M${x - 14},-622h28v22h-28Z`, 5) + li(`M${x},-600v22q0,12 12,12t12,-12`, 7)).join("");
    const brett = [-1, 1].map(q => re(q < 0 ? -590 : 190, -650, 400, 30, 6)).join("") + [-1, 1].map(q => re(q * 390 - 9 + (q < 0 ? 0 : 0), -620, 18, 372, 5)).join("");
    const nr = f < 8 ? 0 : f < 74 ? 1 : f < 146 ? 2 : 3, bt = f < 74 ? 0 : f < 146 ? f - 74 : f - 146, kal = um(-420, -204, 1, re(-62, -92, 124, 106, 6) + re(-62, -92, 124, 26, 6, `url(#p57m-r)`) + li("M-34,-102v20M34,-102v20", 7) + zeichen(0, 0, 70, Math.max(nr, 1)) + (bt > 0 && bt < 14 ? um(-10 - bt * 7, 4 - bt * 5 + bt * bt * 0.5, 1, re(-56, -62, 112, 70, 5) + zeichen(0, -2, 70, nr - 1), -bt * 6) : ""));
    const b = 600, r = 1500, lang = fl(`M${-b},${HK}H${r}V${VK}H${-b - 52}Z`, 6) + re(-b + 6, VK + 20, r + b, -VK - 16, 6) + re(-b + 40, VK + 48, r + b, -VK - 76, 4, "url(#p57m-r)") + re(-b - 52, VK, r + b + 52, 26, 6);
    const kopf_ = (t, k, P) => Math.hypot(P[0] - K0[0], P[1] - K0[1]) < 1 ? t : null, haengt = [["stempel", ST], ["birne", BI], ["uhr", UH], ["frage", FR]].map(([k, P]) => [k, P, P[2] < G + 0.01]);
    const loch = fl(`M-32,${K[1] + 4}Q0,${K[1] - 12} 32,${K[1] + 4}Q0,${K[1] + 18} -32,${K[1] + 4}Z`, 5), mann = innen => `<g transform="translate(${r1(gx)} ${r1(hb)})">${innen}</g>`;
    setze(this.g, imRaum(s, X, brett + haken_ + haengt.filter(q => q[2]).map(q => um(q[1][0], q[1][1], q[1][2], kopf[q[0]])).join("") + mann((vorn ? "" : fl(`M-190,${HK - 8}L-204,${HK + 180}H204L190,${HK - 8}Z`, 6.5, "url(#p57m-r)") + li(`M0,${HK - 8}V${HK + 180}`, 6)) + A.koerper + loch + (vorn ? "" : A.arm[0] + A.arm[1])) + haengt.filter(q => !q[2]).map(q => an(q[1], q[0])).join("") + lang + kal + (vorn ? A.arm[0] + A.arm[1] : "")));
  }
};

Object.assign(EFFEKTE, { p57stempel, p57fahne, p57birne, p57waage, p57schubladen, p57frage, p57uhr, p57spiegel, p57kringel, p57ballon, p57trichter, p57garderobe });
}
