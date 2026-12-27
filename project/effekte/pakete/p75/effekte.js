/* Paket 75: Wesen und Dinge mit eigenem Ablauf, einzeln aus der Bibliothek beweglich gemacht. Bauweise siehe EFFEKTE.md. */
"use strict";
{
const M = MENSCH;
/* ---- Zeichnen ---- */
const st = (w = 5) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const R = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${st(w)}/>`;
const S = (d, w = 5, farbe = INK) => `<path d="${d}" fill="none"${st(w).replace(INK, farbe)}/>`;
const V = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}"${st(w)}/>`;
const F = (d, fill = WEISS, w = 5) => `<path d="${d}" fill="${fill}"${st(w)}/>`;
const K = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}"${w ? st(w) : ""}/>`;
const G = (x, y, inhalt, w = 0, s = 1, t = s) => `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}${s !== 1 || t !== 1 ? ` scale(${Math.round(s * 1000) / 1000} ${Math.round(t * 1000) / 1000})` : ""}">${inhalt}</g>`;
const T = (t, x, y, g, mehr = "") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="${g}"${mehr}>${t}</text>`;
const setze = (g, svg) => { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } };
const weich = M.weich, zwischen = (f, ab, n) => weich(anteil(f, ab, n));
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}<g></g>`;
/* Motiv, das jedes Bild ganz neu zeichnet: zeichne(f, fassung) */
const motiv = (n, varianten, zeichne, id) => ({ n, ...(varianten ? { varianten } : {}), baue(svg, v) { this.v = v || (varianten ? Object.keys(varianten)[0] : ""); svg.innerHTML = grund(id); this.g = svg.lastElementChild; }, zeige(f) { setze(this.g, zeichne(f, this.v)); } });
const FROH = { augen: "froh", mund: "lachen" }, STAUNT = { augen: "gross", brauen: "hoch", mund: "staunen" }, SORGE = { augen: "gross", brauen: "sorge", mund: "klein" };
/* ---- Bewegung der Figuren (gleich in allen nachgebesserten Paketen) ----
   spiel(f, start, [[ab, dauer, { … }], [ab, "geh", x, { takt, schritt, lauf, y }], …]) → Angaben für MENSCH.stelle().
   Jeder Eintrag ändert nur, was er nennt; der Rest bleibt. Gegangen wird in Blickrichtung, beim Drehen setzt die Figur die Füße um. */
const fussstand = (x, y, g, blick) => MENSCH.stand(x, y, blick, g);
function spiel(f, start, liste) {
  let P = { g: 3, blick: 0, arme: [{}, {}], ...start };
  for (const [ab, n, q, mehr = {}] of liste) {
    if (f < ab) break;
    if (n === "geh") {
      const o = { von: [P.x, P.y], bis: [q, mehr.y ?? P.y], g: P.g, ab, ...mehr }; delete o.y; delete o.arme;
      const s = MENSCH.gang(f, o), d = f - ab, haelt = mehr.arme;
      if (d < s.dauer) { const an = Math.min(d / 8, (s.dauer - d) / 8, 1); return MENSCH.antritt(P, { ...s, arme: [0, 1].map(i => haelt ? haelt[i] || s.arme[i] : ({ von: P.arme[i] || {}, nach: s.arme[i], t: MENSCH.weich(an) })), lid: P.lid ?? MENSCH.lid(f, P.saat || 1) }, d); }
      P = { ...P, x: q, y: mehr.y ?? P.y, blick: s.blick };
    } else if (n === "spring") {                                  // [ab, "spring", x, { n, hoch, y, arme }]: in die Knie, Flug, Landung bei x
      const d = mehr.n || 20, u = (f - ab) / d, yz = mehr.y ?? P.y;
      if (u < 1) { const s = MENSCH.sprung(u, mehr.hoch || 12, { x: P.x, y: mische(P.y, yz, Math.min(Math.max((u - .34) / .4, 0), 1)), g: P.g, blick: P.blick, weit: q - P.x }), an = Math.min(u / .32, (1 - u) / .32, 1); return { ...P, ...s, arme: mehr.arme || [0, 1].map(i => ({ von: P.arme[i] || {}, nach: s.arme[i], t: MENSCH.weich(an) })), lid: 0 }; }
      P = { ...P, x: q, y: yz };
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


/* Requisit an einer Stelle: Fußpunkt x/y, k Bildpunkte je Einheit */
const D = (name, o, x, y, k = 1.333, { gruen = false, w = 0, id = "requisit-raster" } = {}) => G(x, y, [].concat(REQUISIT[name].zeichne(requisitStift(k, { gruen, name, nah: k > 2 }), { ...REQUISIT[name].werte, ...o })).join("").replaceAll("requisit-raster", id), w);
const TEXTE = { name: "KOWALSKI-HOFFMANN", feld: "NAME", zettel: "ÄNDERUNG", satz: "Der Nachweis, der der Stelle, die den Bescheid, der die Frist, die gestern ablief, nennt, schickt, vorliegen muss,", verb: "fehlt." };
const tl = (name, x, y, s, w = 0, dx = 0, dy = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s})${w || dx || dy ? ` translate(${r1(dx)} ${r1(dy)})` : ""}">${TEILE["p75-" + name]}</g>`;
/* Teil eines Wesens, um einen Punkt des Wesens gedreht und verschoben */
const teil = (name, w = 0, [px, py] = [0, 0], [dx, dy] = [0, 0], s = 1) => `<g transform="translate(${(px + dx).toFixed(2)} ${(py + dy).toFixed(2)}) rotate(${w.toFixed(2)}) scale(${s.toFixed(3)}) translate(${-px} ${-py})">${TEILE["p75-" + name]}</g>`;
const puls = (f, ab, n) => { const u = (f - ab) / n; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u); };
const nickt = (f, ...ab) => Math.max(...ab.map(a => puls(f, a, 14)));
const stifthand = (g, dreh = -86) => { const h = handZeichnen({ haltung: "stift", ansicht: "seite", dreh, g, strich: 6, arm: 2400, vor: ["daumen"] }), { x, y, winkel } = h.stift, w = winkel * Math.PI / 180, v = 118;
  return `<g transform="translate(${r1(-x + v * Math.cos(w))} ${r1(-y + v * Math.sin(w))})">${h.ganz}<g transform="translate(${r1(x - v * Math.cos(w))} ${r1(y - v * Math.sin(w))}) rotate(${winkel})">${V([[0, 0], [40, -15], [390, -15], [390, 15], [40, 15]])}<polygon points="0,0 17,-6 17,6"/>${S("M40,-15V15M364,-15V15", 3.5)}</g>${h.vorn}</g>`; };

/* ---- 809 Der Name läuft über das Feld hinaus ---- */
const p75name = (() => {
  const T0 = TEXTE.name.split(""), B = 92, X = 170, TAKT = 9, START = 22, ENDE = START + T0.length * TAKT; let hand;
  return motiv(ENDE + 50, { laeuft: "Sechs Kästchen, der Rest steht auf dem Tisch", passt: "Ein Feld, der Name passt" }, (f, v) => {
    hand = hand || stifthand(.6); const passt = v === "passt", rand = passt ? 1838 : X + 6 * B + 44;
    let s = R(40, 20, 1840, 1100, "url(#p75n-r)", 5) + R(100, 90, rand - 100, 900, WEISS) + T(TEXTE.feld, 170, 258, 62).replace('"middle"', '"start"');
    s += passt ? R(X, 310, T0.length * B + 20, 150, WEISS) : [0, 1, 2, 3, 4, 5].map(i => R(X + i * B, 310, B, 150, WEISS)).join("");
    for (let i = 0; i < 4; i++) s += S(`M170,${590 + i * 96}H${Math.min(rand - 80, 1180) - (i % 2) * 90}`, 3.5);
    const an = (f - START) / TAKT; let spitze = [X + 60, 520], b = "";
    T0.forEach((c, i) => {
      const u = Math.min(Math.max(an - i, 0), 1), dx = passt ? 10 : 0, x = X + dx + (i + .5) * B, y = 422 + (passt || i < 6 ? 0 : 5 * Math.sin(i * 1.9) + (i - 5) * 1.5); if (u <= 0) return;
      const id = "p75n-" + i, wort = `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-family="Zilla Slab, serif" font-weight="700" font-size="104"${passt || i < 6 ? "" : ` stroke="${WEISS}" stroke-width="14" stroke-linejoin="round" paint-order="stroke"`}>${c}</text>`;
      b += u < 1 ? `<clipPath id="${id}"><rect x="${r1(x - 60)}" y="280" width="${r1(120 * u)}" height="220"/></clipPath><g clip-path="url(#${id})">${wort}</g>` : wort;
      if (u < 1) spitze = [x - 42 + 84 * u, y - 36 + 34 * Math.sin(u * 14)]; else spitze = [x + 46, y - 4];
    });
    const ab = zwischen(f, ENDE + 2, 22), her = 1 - zwischen(f, 2, 18);
    return s + b + G(spitze[0] + 520 * her + 330 * ab, spitze[1] + 560 * her + 250 * ab, hand);
  }, "p75n-r");
})();

/* ---- 810 Vier Hufe vor der Wand ---- */
const p75hufe = (() => {
  // Ein Bein von oben ins Bild, zottig bis über den Huf, der Huf gespalten
  const bein = (x, y, s, q, hub = 0) => { const h = y - 30 - hub; return F(`M${x - 58},${-40}C${x - 60},${h - 420} ${x - 52},${h - 300} ${x - 44},${h - 190}L${x - 62},${h - 132}L${x - 38},${h - 142}L${x - 48},${h - 82}L${x - 20},${h - 104}L${x - 4},${h - 66}L${x + 16},${h - 102}L${x + 42},${h - 78}L${x + 38},${h - 138}L${x + 62},${h - 126}L${x + 46},${h - 190}C${x + 54},${h - 300} ${x + 62},${h - 420} ${x + 60},${-40}Z`, q ? "url(#p75h-r)" : WEISS)
    + S([0, 1, 2, 3, 4, 5].map(i => `M${x - 26 + (i % 3) * 24},${h - 480 + i * 52}q6,24 -4,44`).join(""), 3.5); };
  const huf = (x, y, hub = 0, w = 0) => G(x, y - hub, V([[-40, -112], [38, -112], [40, -84], [-42, -84]], WEISS) + F("M-44,-86H-4L-8,0H-60Q-56,-44 -44,-86Z", INK) + F("M2,-86H42Q56,-44 62,0H10Z", INK) + S("M-46,-26H-14M16,-26H50", 3.5, WEISS), w);
  const spur = (x, y, w) => G(x, y, F("M-5,-38C-22,-34 -31,0 -26,24C-22,38 -7,36 -5,22Z", INK, 0) + F("M5,-38C22,-34 31,0 26,24C22,38 7,36 5,22Z", INK, 0), w, 1.3, 1.35);
  const zettel = (w, s = 1) => G(0, 0, V([[-150, -62], [150, -62], [150, 62], [-150, 62]]) + T(TEXTE.zettel, 0, 18, 50), w, 1, s);
  return motiv(170, { steht: "Vier Hufe, der Zettel prallt ab", abdruecke: "Vier Hufabdrücke zeigen zur Tür" }, (f, v) => {
    const Y = 800; let s = R(150, -20, 1620, 640) + R(150, 600, 1620, 44, WEISS, 5) + NATUR.platte(60, 1860, 790, { tiefe: 150, dicke: 26 });
    if (v === "abdruecke") {
      const a = -52 * Math.exp(-f / 46) * Math.cos(f * .11), b = 300, w = (16 + Math.abs(a) * .9) * Math.PI / 180, x0 = 1390, bx = b * Math.cos(w), dy = 46 * Math.sin(w);
      s += R(1372, 110, 336, 534) + R(x0, 130, b, 514, INK) + V([[x0, 130], [x0 - bx * .62, 130 + dy * .4 - 14], [x0 - bx * .62, 650 + dy], [x0, 644]]) + K(x0 - bx * .54, 398 + dy * .7, 9, INK, 0);
      s += [[600, 772], [800, 738], [1010, 772], [1210, 738]].map(([x, y]) => spur(x, y, 84)).join("");
      return s + G(330, 806, zettel(-4, .72));
    }
    // Der Zettel segelt herein, prallt am vorderen Bein ab und bleibt davor liegen
    const T1 = 62, T2 = 82, u = anteil(f, 8, T1 - 8), n = anteil(f, T1, T2 - T1), auf = f >= T1 && f < T1 + 9 ? 5 * Math.sin((f - T1) * 1.6) * (1 - (f - T1) / 9) : 0, X2 = 560;
    const tapp = 46 * puls(f, 112, 16) + 20 * puls(f, 128, 9);
    let zx = mische(-260, X2, u), zy = 250 + 250 * u + 60 * Math.sin(u * 9), zw = 16 * Math.sin(u * 9 + 1.2), zs = .9;
    if (f >= T1) { zx = mische(X2, 330, weich(n)); zy = mische(502, 806, n * n) - 90 * Math.sin(Math.PI * n) * (1 - n); zw = mische(zw, -4, n) + 40 * Math.sin(Math.PI * n); zs = mische(.9, .72, n); }
    const vorn = [820, 1300], fern = [960, 1440];
    s += fern.map(x => bein(x, 732, 1, 1) + huf(x, 732)).join("") + vorn.map((x, i) => { const h = i ? 0 : tapp; return bein(x + (i ? 0 : auf), Y, 1, 0, h) + huf(x + (i ? 0 : 0), Y, h, i ? 0 : -h * .12); }).join("");
    return s + G(zx, zy, zettel(zw, zs));
  }, "p75h-r");
})();

/* ---- 811 Drei Atemwolken unter der Decke ---- */
const p75atem = motiv(230, null, f => {
  const B = 868, FX = 1500, FY = 160, FB = 300, FH = 330, auf = zwischen(f, 118, 22), X = [320, 660, 1000];
  let s = NATUR.platte(100, 1820, B, { tiefe: 46, dicke: 20 }) + R(100, 40, 1720, 34, WEISS);
  // Fenster in der Wand: geschlossen mit Sprosse, offen mit zwei Flügeln, dahinter der Himmel
  const fl = 58 * auf * Math.PI / 180, b = 150 * Math.cos(fl), k = 34 * Math.sin(fl), fluegel = q => { const x0 = FX + q * 150, x1 = x0 - q * b; return V([[x0, FY], [x1, FY + k], [x1, FY + FH + k], [x0, FY + FH]], auf > .5 ? WEISS : "none") + (Math.abs(x1 - x0) > 40 ? V([[x0 - q * 16, FY + 16], [x1 + q * 16, FY + 16 + k], [x1 + q * 16, FY + FH - 16 + k], [x0 - q * 16, FY + FH - 16]], "none", 3.5) : ""); };
  s += R(FX - 168, FY - 18, 336, FH + 36) + R(FX - 150, FY, 300, FH, PAPIER);
  // Die Wolken: aus dem Mund, unter die Decke, dort drängen sie sich, dann ziehen sie nacheinander durch das Fenster
  const bahn = [0, 1, 2].map(i => {
    const t0 = 22 + i * 12, auf1 = zwischen(f, t0, 46), g1 = mische(.16, 1, auf1), z = [420 + i * 270, 168 + (i % 2) * 34], zu = zwischen(f, 132 + (2 - i) * 18, 34), raus = zwischen(f, 158 + (2 - i) * 18, 30);
    let x = mische(X[i] + 104, z[0], auf1 * auf1), y = mische(528, z[1], auf1), br = 300 * g1;
    x = mische(x + 5 * Math.sin(f * .07 + i), FX, zu); y = mische(y + 4 * Math.sin(f * .09 + i * 2), FY + 190, zu); br = mische(br, 210, zu);
    return { da: f >= t0, x: x + 330 * raus, y: y - 90 * raus, br, draussen: raus > 0 };
  });
  const malt = o => NATUR.wolke(o.x, o.y, o.br, { form: 0, strich: 5 });
  s += `<clipPath id="p75a-f"><rect x="${FX - 150}" y="${FY}" width="300" height="${FH}"/></clipPath><g clip-path="url(#p75a-f)">${bahn.filter(o => o.draussen).map(malt).join("")}</g>` + (auf < .02 ? S(`M${FX},${FY}V${FY + FH}`, 5) : "") + S(`M${FX - 150},${FY}h300v${FH}h-300Z`) + fluegel(-1) + fluegel(1) + R(FX - 190, FY + FH + 14, 380, 18);
  s += X.map((x, i) => {
    const t0 = 22 + i * 12, holt = zwischen(f, t0 - 18, 14) - zwischen(f, t0, 24), muede = zwischen(f, 70, 20) - zwischen(f, 160 + i * 6, 14);
    return M.zeichne({ x, y: B, g: 4.4, blick: 45, wer: ["schirmmuetze", "dutt", "afro"][i], beine: M.stand(x, B, 45, 4.4), lid: Math.max(M.lid(f, 3 + i * 4), .45 * muede), kopf: { neig: -9 * holt + 8 * muede }, mund: f > t0 - 2 && f < t0 + 20 ? "staunen" : f > 172 ? "laecheln" : "ruhig", brauen: muede > .5 ? "sorge" : "keine", arme: [{}, {}] });
  }).join("");
  return s + bahn.filter(o => o.da && !o.draussen).map(malt).join("");
}, "p75a-r");

/* ---- 812 Die Eule mit dem Doktorhut ---- */
const eule = (x, y, s, { nick = 0, zu = 0, hut = -9, kipp = 0, fluegel = 0, hoch = 0, mehr = "" } = {}) => {
  const d = [0, 5.5 * nick], auge = q => `<circle cx="${q * 10.5}" cy="-40" r="9.5" fill="${WEISS}" stroke="${INK}" stroke-width="1.2"/><path d="M${q * 10.5 - 9.5},-40h19" stroke="${INK}" stroke-width="1.2"/>`;
  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s}) rotate(${r1(kipp)})">` + teil("eule-fuesse") + teil("eule-ohren", 0, [0, 0], [0, d[1] * .7]) + teil("eule-fluegel") + (fluegel ? "" : teil("eule-fluegel", 0, [0, 0], [0, 0]).replace("scale(1.000)", "scale(-1 1)")) + teil("eule-rumpf") + `<g transform="translate(0 ${d[1].toFixed(2)})">${zu ? auge(-1) + auge(1) + TEILE["p75-eule-brille"] : TEILE["p75-eule-gesicht"]}</g>` + teil("eule-hut", hut, [0, -66], [0, d[1] * .8 - hoch]) + (fluegel ? teil("eule-fluegel-hoch", mische(120, 0, fluegel), [23, -36]) : "") + mehr + `</g>`;
};
const p75eule = motiv(170, { nickt: "Sie nickt, bevor jemand fragt", hut: "Sie rückt den Hut und nickt", nachts: "Nachts vor dem Schachbrett" }, (f, v) => {
  const B = 868;
  if (v === "nachts") {
    let s = NATUR.platte(100, 1820, B, { tiefe: 46, dicke: 20 }) + R(1180, 130, 380, 380) + R(1200, 150, 340, 340, INK) + `<path d="M1430,226a62,62 0 1 0 34,108a50,50 0 0 1 -34,-108Z" fill="${WEISS}"/>` + [[1260, 220], [1300, 400], [1480, 430], [1250, 330]].map(p => K(p[0], p[1], 4, WEISS, 0)).join("") + S("M1370,150V490", 5, WEISS) + S("M1370,150V490", 2);
    const denkt = zwischen(f, 20, 20) - zwischen(f, 112, 14), lid = f % 58 > 52, idee = f > 124;
    s += D("tisch", { b: 460 }, 1080, B, 1.45) + D("hocker", {}, 560, B, 1.45);
    s += eule(560, B - 92 * 1.45, 3.6, { zu: lid, kipp: 7 * denkt + 1.2 * Math.sin(f * .06), nick: nickt(f, 128, 144), hut: -9 + 4 * denkt, fluegel: denkt > .02 ? .001 + .42 * denkt : 0 });
    return s + D("schachbrett", { zug: idee ? zwischen(f, 124, 20) : 0 }, 1080, B - 176 * 1.45, 1.45, { gruen: true });
  }
  // Auf dem Schrank; darunter steht jemand und will erst noch fragen
  const S0 = 1.4, OBEN = B - 300 * S0; let s = NATUR.platte(100, 1820, B, { tiefe: 46, dicke: 20 }) + D("schrank", {}, 1240, B, S0), e, p;
  if (v === "hut") {
    const r = zwischen(f, 26, 16), ruck = zwischen(f, 42, 10), ab = zwischen(f, 62, 14);
    e = { fluegel: Math.max(r - ab, 0) || 0, hut: mische(-24, 0, ruck) + 3 * puls(f, 52, 10), hoch: 2.4 * puls(f, 42, 12), nick: nickt(f, 88, 108), zu: f > 86 && f < 124 };
    p = spiel(f, { x: 560, y: B, g: 4.4, blick: 90, wer: "schirmmuetze", saat: 3, mund: "ruhig" }, [[74, 10, { kopf: { neig: -8 }, seh: [.8, -.7], brauen: "hoch" }], [128, 12, { brauen: "keine", mund: "schief", arme: [{ winkel: [20, 92], hand: "offen" }, { winkel: [20, 92], hand: "offen" }] }]]);
  } else {
    e = { nick: nickt(f, 34, 54, 118), zu: f > 30 && f < 70 || f > 116 && f < 134, hut: -9 + 5 * nickt(f, 34, 54, 118) };
    p = spiel(f, { x: 460, y: B, g: 4.4, blick: 90, wer: "locken-kurz", saat: 3, mund: "ruhig" }, [[56, 10, { kopf: { neig: -8 }, seh: [.8, -.7] }], [74, 12, { arme: [{}, { winkel: [118, 60], hand: "zeigen" }], mund: "klein" }], [100, 10, { brauen: "hoch", mund: "schief" }]]);
    s += f > 86 ? D("sprechblase", { da: anteil(f, 86, 10), text: "?" }, 760, 380, 1.2) : "";
  }
  return s + eule(1240, OBEN, 3.4, e) + M.zeichne(p);
}, "p75e-r");

/* ---- 813 Die Hydra am Tisch ---- */
const p75hydra = motiv(170, { vier: "Eine Antwort, aus drei Köpfen werden vier", schief: "Vier Köpfe schief, es bleiben vier" }, (f, v) => {
  const B = 868, X = 1240, Y = 700, S0 = 4.6, vier = v === "vier", da = vier ? zwischen(f, 88, 12) : 1, ueber = vier ? 1 + .22 * puls(f, 98, 16) : 1, schief = vier ? 0 : zwischen(f, 40, 18), w = [-20, -17, 18, 20].map((a, i) => a * (vier ? 0 : zwischen(f, 30 + i * 11, 16))), atmet = i => 1.4 * Math.sin(f * .08 + i * 1.7);
  let s = NATUR.platte(100, 1820, B, { tiefe: 60, dicke: 20 }), h = "";
  // Der vierte Hals wächst aus der Schulter hinter dem mittleren hervor
  const oben = [0, mische(-34, -112, da * ueber)], hals = `M0,-34V${oben[1].toFixed(1)}`;
  if (da > .02) h += `<path d="${hals}" fill="none" stroke="${INK}" stroke-width="12.2" stroke-linecap="round"/><path d="${hals}" fill="none" stroke="${WEISS}" stroke-width="10" stroke-linecap="round"/>`;
  h += teil("hydra-fuesse") + teil("hydra-hals-links") + teil("hydra-hals-rechts") + (da > .02 ? teil("hydra-mitte", w[3] + atmet(3), [0, -62], [0, oben[1] + 58], Math.max(1.3 * da, .05)) : "") + teil("hydra-hals-mitte") + teil("hydra-rumpf");
  h += teil("hydra-links", w[0] + atmet(0), [-33, -70]) + teil("hydra-rechts", w[2] + atmet(1), [33, -70]) + teil("hydra-kragen") + teil("hydra-mitte", w[1] + atmet(2), [0, -60]);
  s += D("hocker", {}, X, B - 6, 1.76) + `<g transform="translate(${X} ${Y}) scale(${S0})">${h}</g>`;
  const antwort = f > 44 && f < 92, p = spiel(f, vier ? { x: 420, y: B, g: 4.4, blick: 90, wer: "dutt", saat: 4, mund: "ruhig" } : { x: 420, y: B, g: 4.4, blick: 90, wer: "dutt", saat: 4, mund: "laecheln" },
    vier ? [[34, 12, { arme: [{}, { winkel: [58, 62], hand: "offen" }], ...FROH }], [98, 9, { ...STAUNT, kopf: { neig: -8 }, seh: [.6, -.6], arme: [{ winkel: [18, 30], hand: "offen" }, { winkel: [30, 40], hand: "offen" }] }], [134, 12, { ...SORGE, mund: "schief", arme: [{}, {}] }]] : [[70, 12, { kopf: { neig: 7 }, brauen: "hoch" }], [104, 14, { arme: [{ winkel: [20, 92], hand: "offen" }, { winkel: [20, 92], hand: "offen" }], mund: "schief" }], [136, 12, { arme: [{}, {}], mund: "laecheln" }]]);
  if (vier) { const q = anteil(f, 8, 8) * (f < 40 ? 1 : 0); if (q) s += D("sprechblase", { da: q, text: "?", nach: "rechts" }, 880, 260, 1.05); if (antwort) s += D("sprechblase", { da: anteil(f, 44, 8), text: "…" }, 660, 400, 1.05); if (f > 112) s += D("sprechblase", { da: anteil(f, 112, 9), text: "?", nach: "links" }, 1560, 250, 1.05); }
  return s + D("tisch", { b: 620 }, X, B + 6, 1.42) + M.zeichne(p);
}, "p75y-r");

/* ---- 814 Der Hase hält sich mit den Ohren die Augen zu ---- */
/* Ohr als Blatt um eine gebogene Mitte; u 0 aufrecht, 1 vor dem Auge */
const ohr = (q, u, z = 0) => {
  const m = (a, b) => a + (b - a) * u, A = [q * 7, -61], C = [q * m(14, 31) + z, m(-84, -79)], E = [q * m(11, 1) + z * 1.6, m(-104, -47)], O = [], I = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10, x = (1 - t) ** 2 * A[0] + 2 * t * (1 - t) * C[0] + t * t * E[0], y = (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * C[1] + t * t * E[1], dx = 2 * (1 - t) * (C[0] - A[0]) + 2 * t * (E[0] - C[0]), dy = 2 * (1 - t) * (C[1] - A[1]) + 2 * t * (E[1] - C[1]), l = Math.hypot(dx, dy) || 1, b = (3 + 4.4 * Math.sin(Math.PI * Math.min(t * .96 + .06, 1)) + 4.2 * u * t) * (t > .9 ? .72 : 1); O.push([x - dy / l * b, y + dx / l * b]); I.unshift([x + dy / l * b, y - dx / l * b]); }
  const p = [...O, ...I], mit = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = p.length, z2 = a => a.map(e => e.toFixed(1)).join(","); let d = `M${z2(mit(p[n - 1], p[0]))}`; p.forEach((a, i) => { d += `Q${z2(a)} ${z2(mit(a, p[(i + 1) % n]))}`; });
  return `<path d="${d}Z" fill="${WEISS}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>` + (u < .5 ? `<path d="M${z2([q * 10 + z * .3, -70])}Q${z2([q * 12 + z, -84])} ${z2([q * 10.5 + z * 1.4, -96])}" fill="none" stroke="${INK}" stroke-width=".9" stroke-linecap="round"/>` : "");
};
const p75hase = motiv(170, { augen: "Finger zur Taste, Ohren vor die Augen", zittern: "Zwischen zwei Menschen zittern zwei Ohren" }, (f, v) => {
  const B = 868, TB = 1.5, TY = B - 176 * TB; let s = NATUR.platte(100, 1820, B, { tiefe: 46, dicke: 20 });
  const zitter = 1.3 * Math.sin(f * 1.9) * (f % 46 < 30 ? 1 : .25);
  if (v === "zittern") {
    const nah = zwischen(f, 40, 16), a = spiel(f, { x: 500, y: B, g: 4.6, blick: 90, wer: "schirmmuetze", saat: 3, mund: "laecheln" }, [[24, 12, { arme: [{}, { winkel: [62, 30], hand: "offen" }], mund: "lachen", augen: "froh" }], [90, 12, { arme: [{}, {}], augen: "punkt", mund: "laecheln", kopf: { neig: 8 }, seh: [.5, .7] }]]), b = spiel(f, { x: 1420, y: B, g: 4.6, blick: 270, wer: "runde-brille", saat: 8, mund: "ruhig" }, [[34, 12, { kopf: { neig: 6 }, mund: "laecheln" }], [96, 12, { kopf: { neig: 10 }, seh: [.5, .7], brauen: "hoch" }]]);
    s += M.zeichne(a) + M.zeichne(b) + `<g transform="translate(960 ${TY + 236}) scale(3.8)">${ohr(-1, 0, zitter)}${ohr(1, 0, -zitter * .8)}</g>`;
    return s + D("tisch", { b: 400 }, 960, B + 8, TB);
  }
  const u = zwischen(f, 44, 14), greift = zwischen(f, 24, 44), drueckt = zwischen(f, 96, 6), taste = [1114, TY - 52], hx = 480, HS = 3.7, HY = B - 92 * TB;
  const zu = [mische(1010, taste[0] - 6, greift), mische(B - 330, taste[1] - 30 + 22 * drueckt, greift)];
  s += D("hocker", {}, hx, B, TB) + `<g transform="translate(${hx} ${HY}) scale(${HS})">${teil("hase-rumpf")}${teil("hase-kopf")}${ohr(-1, u, u < 1 ? zitter : zitter * .35)}${ohr(1, u, u < 1 ? -zitter : -zitter * .35)}${S("M-28,-56q3,4 0,8M28,-56q3,4 0,8", 1.1)}</g>`;
  return s + D("tisch", { b: 440 }, 1400, B + 4, TB) + G(1206, TY + 6, D("tastenbrett", { taste: drueckt }, 0, 0, 1, { gruen: true }), 0, -1, 1) + D("bildschirm", { an: 1 }, 1540, TY + 4, 1.4)
    + M.zeichne({ x: 930, y: B, g: 4.6, blick: 90, wer: "runde-brille", beine: M.stand(930, B, 90, 4.6), lid: M.lid(f, 5), kopf: { neig: 6 }, seh: [.7, .5], brauen: f > 96 ? "hoch" : "tief", mund: f > 104 ? "laecheln" : "gepresst", lehne: 11 * greift, arme: [{}, { zu, hand: "zeigen", handwinkel: 24 * greift }] });
}, "p75u-r");

/* ---- 815 Die Echse hat die Kralle schon auf der Taste ---- */
const p75echse = motiv(150, null, f => {
  const X = 820, Y = 850, S0 = 6.6, druck = Math.max(puls(f, 58, 12), puls(f, 104, 12)), blinzelt = f % 74 > 68; let s = NATUR.platte(60, 1860, 900, { tiefe: 90, dicke: 24 });
  // Fenster links, draußen zieht eine Wolke
  s += R(150, 110, 380, 430) + `<clipPath id="p75x-f"><rect x="172" y="132" width="336" height="386"/></clipPath>` + R(172, 132, 336, 386, PAPIER) + `<g clip-path="url(#p75x-f)">${NATUR.wolke(110 + f * 2.1, 300, 210, { form: 0, strich: 5 })}</g>` + R(172, 132, 336, 386, "none") + S("M340,132V518", 7) + R(128, 536, 424, 22);
  // Tastatur vorn rechts, die eine Taste ist groß genug für eine Kralle
  const T1 = [1420, 800 + 22 * druck];
  s += V([[1130, 850], [1800, 850], [1850, 930], [1080, 930]], INK) + [0, 1, 2, 3, 4, 5].map(i => i === 2 || i === 3 ? "" : R(1150 + i * 106, 822, 86, 40)).join("") + R(1340, T1[1], 160, 862 - T1[1], GRUEN);
  // Der Körper steht, nur der Arm liegt auf der Taste; beide Augen sehen zum Fenster
  const auge = q => { const a = [-13 * q, -67], p = [a[0] - 4.6, a[1] - 1.6 + .6 * Math.sin(f * .05)]; return `<circle cx="${a[0]}" cy="${a[1]}" r="11.5" fill="${WEISS}" stroke="${INK}" stroke-width=".8"/>` + (blinzelt ? `<path d="M${a[0] - 11.5},${a[1]}h23" stroke="${INK}" stroke-width=".8"/>` : `<circle cx="${p[0]}" cy="${p[1].toFixed(1)}" r="6" fill="${INK}"/><circle cx="${p[0] - 2}" cy="${(p[1] - 2.3).toFixed(1)}" r="1.9" fill="${WEISS}"/>`); };
  const zu = [(T1[0] - X) / S0, (T1[1] - 16 - Y) / S0], arm = `M10,-22C26,-34 ${(zu[0] - 40).toFixed(1)},-44 ${(zu[0] - 6).toFixed(1)},${(zu[1] - 7).toFixed(1)}`, kralle = [-7, 0, 7].map(d => `<path d="M${(zu[0] + d - 2.6).toFixed(1)},${(zu[1] - 5).toFixed(1)}q2.6,-2 5.2,0l-1.6,8q-1,1.4 -2,0Z" fill="${WEISS}" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/>`).join("");
  s += `<g transform="translate(${X} ${Y}) scale(${S0})">` + teil("echse-hinten", 1.6 * Math.sin(f * .07), [-4, -14]) + teil("echse-rumpf") + teil("echse-kopf", -4, [0, -30]) + `<g transform="rotate(-4 0 -30)">${auge(1)}${auge(-1)}${TEILE["p75-echse-mund"]}</g>` + `<path d="${arm}" fill="none" stroke="${INK}" stroke-width="7.6" stroke-linecap="round"/><path d="${arm}" fill="none" stroke="${WEISS}" stroke-width="6" stroke-linecap="round"/>` + kralle + `</g>`;
  return s;
}, "p75x-r");

/* ---- 816 Ein Satz sucht sein Verb ---- */
const p75satz = (() => {
  const GR = 55, ZW = GR * .612, LANG = TEXTE.satz.length * ZW, d = "M-2300,190H1500C1760,190 1760,440 1500,440H420C160,440 160,690 420,690H1060";
  // Länge des Wegs: Geraden und Bögen, einmal genau genug gerechnet
  const bogen = (x0, y0, x1, y1, x2, y2, x3, y3) => { let l = 0, a = [x0, y0]; for (let i = 1; i <= 200; i++) { const t = i / 200, v = 1 - t, p = [v ** 3 * x0 + 3 * v * v * t * x1 + 3 * v * t * t * x2 + t ** 3 * x3, v ** 3 * y0 + 3 * v * v * t * y1 + 3 * v * t * t * y2 + t ** 3 * y3]; l += Math.hypot(p[0] - a[0], p[1] - a[1]); a = p; } return l; };
  const GANZ = 3800 + bogen(1500, 190, 1760, 190, 1760, 440, 1500, 440) + 1080 + bogen(420, 440, 160, 440, 160, 690, 420, 690) + 640, N = 250, HALT = 196;
  return motiv(N, null, f => {
    // Er sucht: läuft, stockt an jedem Komma ein wenig, findet am Ende das Wort und bleibt stehen
    const u = Math.min(f / HALT, 1), e = u * u * (3 - 2 * u) * .3 + u * .7, spitze = mische(2300 + 120, GANZ, e), ab = spitze - LANG, fund = zwischen(f, HALT + 6, 12);
    const x = 1100, b = TEXTE.verb.length * ZW, hebt = fund ? 0 : 7 * Math.abs(Math.sin(f * .09)) * (f > 120 ? 1 : 0);
    return `<path id="p75s-weg" d="${d}" fill="none"/>` + (fund > 0 ? `<rect x="${x - 10}" y="642" width="${r1((b + 20) * fund)}" height="66" fill="${GRUEN}"/>` : "") + `<text font-family="Space Mono, monospace" font-weight="700" font-size="${GR}" textLength="${r1(LANG)}"><textPath href="#p75s-weg" startOffset="${r1(ab)}">${TEXTE.satz}</textPath></text>` + `<text x="${x}" y="${r1(690 - hebt)}" font-family="Space Mono, monospace" font-weight="700" font-size="${GR}">${TEXTE.verb}</text>`;
  }, "p75s-r");
})();

/* ---- 817 Drei gehen um einen einzigen Stuhl ---- */
const p75stuhl = motiv(232, null, f => {
  const B = 790, g = 4.1, X = 1040, ende = 176, laut = f < ende, ort = a => [X + 560 * Math.cos(a), B + 112 * Math.sin(a)], pl = laut ? 5 * Math.abs(Math.sin(f * .42)) : 0;
  let s = NATUR.platte(60, 1860, 900, { tiefe: 310, dicke: 24 }) + R(140 - pl, 420 - pl, 170 + 2 * pl, 240 + 2 * pl, INK) + K(225, 580, 56 + pl) + K(225, 580, 18 + pl, INK) + K(225, 474, 24);
  if (laut) for (let i = 0; i < 3; i++) { const a = ((f + i * 14) % 42) / 42, q = Math.min(1, a * 6, (1 - a) * 6); s += G(330 + a * 140, 440 - a * 140 + 16 * Math.sin(a * 9 + i), `<ellipse rx="15" ry="11" transform="rotate(-18)"/>${S("M13,-3V-58l24,12", 6)}`, 0, q); }
  const leute = [0, 1, 2].map(k => {
    const a0 = 2.05 + k * 2.094, p = []; for (let i = 0; i <= 40; i++) p.push(ort(a0 - i * .11));
    const w = M.weg(Math.min(f, ende), { punkte: p, ab: 6 + k * 3, g, takt: 11, schritt: 20 }), l = { wer: ["dutt", "runde-brille", "afro"][k], saat: k + 2, g, lid: M.lid(f, k + 2), mund: "laecheln" };
    if (f < ende) return [w.y, M.zeichne({ ...l, ...w })];
    // Die Musik ist aus: Alle drei stehen und sehen auf den einen Stuhl
    const st = { ...l, ...w }, hin = w.x < X ? 90 : 270, still = { ...l, x: w.x, y: w.y, blick: hin, beine: M.stand(w.x, w.y, hin, g), arme: [{}, {}], kopf: { neig: 8 }, seh: [.6, .5], brauen: "hoch", mund: "klein", lehne: 0 }, t = anteil(f, ende, 14);
    return [w.y, M.zeichne(t < 1 ? M.wechsel(st, still, t) : still)];
  });
  leute.push([B, G(X, B + 20, D("stuhl", {}, 0, 0, 2.2, { gruen: true }))]);
  return s + leute.sort((a, b) => a[0] - b[0]).map(e => e[1]).join("");
}, "p75t-r");

/* ---- 818 Am Kabel hängt der ganze Eisberg ---- */
const p75boot = (() => {
  const DI = 8, FE = 5, hell = (d, w = FE) => S(d, w, WEISS), RA = "url(#p75b-r)";
  const rad = (x, y, r) => K(x, y, r, WEISS, DI) + S([0, 1, 2, 3].map(i => { const a = i * Math.PI / 4; return `M${r1(x - r * Math.cos(a))},${r1(y - r * Math.sin(a))}L${r1(x + r * Math.cos(a))},${r1(y + r * Math.sin(a))}`; }).join(""), FE);
  // Was im Eis steckt, in derselben Zeichnung wie beim Eisberg (222): Förderturm, Fabrik, Frachtschiff
  const turm = S("M-60,0L-34,-400H34L60,0M-52,-120L42,-230M52,-120L-42,-230M-42,-230L34,-330M42,-230L-34,-330M-52,-120H52M-42,-230H42", DI) + R(-60, -420, 120, 24, INK, DI) + rad(0, -462, 52) + S("M50,-448L262,-220", FE), mine = S("M-120,0H420", DI) + V([[190, 0], [190, -200], [300, -262], [410, -200], [410, 0]], WEISS, DI) + R(262, -120, 76, 120, INK, DI) + turm;
  const fab = [[-250, 330], [-180, 390], [-110, 300]].map(([x, h]) => V([[x - 24, -150], [x - 18, -h], [x + 18, -h], [x + 24, -150]], WEISS, DI) + R(x - 19, -h + 26, 38, 26, INK, FE)).join("") + V([[-300, 0], [-300, -170], [-40, -170], ...[0, 1, 2].flatMap(i => [[-40 + 120 * i, -270], [80 + 120 * i, -170]]), [320, 0]], WEISS, DI) + [-270, -200, -130].map(x => R(x, -130, 44, 50, PAPIER, FE)).join("") + R(0, -110, 110, 110, INK, DI) + hell("M10,-82H100M10,-54H100M10,-26H100") + S("M-340,0H360", DI);
  const kiste = (x, y, k) => R(x, y - 62, 118, 62, [RA, WEISS, PAPIER][k % 3], DI); let last = ""; [[4, 0], [4, 1], [3, 2]].forEach(([n, l]) => { for (let i = 0; i < n; i++) last += kiste(-250 + i * 122, -128 - 64 * l, i * 2 + l); });
  const schiff = last + R(-410, -300, 120, 172, WEISS, DI) + R(-424, -340, 148, 44, INK, DI) + R(-376, -400, 44, 60, WEISS, DI) + F("M-450,-128H330L420,-170Q400,-40 330,0H-390Q-440,-50 -450,-128Z", INK, DI) + hell("M-436,-96H372", 7);
  const berg = [[-150, 0], [-110, -84], [-60, -100], [-30, -190], [40, -196], [78, -120], [130, -92], [170, 0], [330, 120], [452, 250], [430, 400], [300, 520], [60, 590], [-190, 560], [-380, 440], [-440, 270], [-330, 110]];
  return motiv(230, null, f => {
    const SEE = 470, faehrt = f < 118 ? 0 : (f - 118) * 3.7 - 60 * (1 - Math.exp(-(f - 118) / 34)), ruckt = f > 126 ? 3 * Math.sin((f - 126) * .5) * Math.exp(-(f - 126) / 26) : 0, zieht = Math.max(0, faehrt - 40), wiegt = y => 4 * Math.sin(f * .08 + y);
    const see = { oben: SEE, welle: 9, laenge: 230, tempo: 1 }, BX = 960 + faehrt, IX = 470 + zieht * .94;
    let s = NATUR.wasser("p75b-w", f, see) + G(IX, SEE + 16 + .4 * wiegt(0), V(berg) + S("M-30,-190L-6,-90L-24,0M-6,-90L78,-120M-60,-100L-6,-90M-24,0L-60,96L-330,110M-60,96L170,0M330,120L120,150L-60,96M-440,270L-300,300M452,250L340,300L300,520M-190,560L-130,480L60,590", 3) + G(-292, 288, mine, 0, .4) + G(210, 292, fab, 0, .42) + G(-10, 500, schiff, -4, .44), ruckt * .3);
    // Steg mit Pfosten, darauf die Person; sie reicht erst den einen, dann den anderen Rechner hinein
    s += [1380, 1600, 1810].map(x => R(x, 380, 26, 400)).join("") + R(1330, 360, 620, 26);
    const by = SEE + 26 + wiegt(1), inBoot = (i, t) => [mische(1440, BX + (i ? 80 : -95), weich(t)), mische(250, by - 38, t * t) - 60 * Math.sin(Math.PI * t)], t0 = anteil(f, 22, 22), t1 = anteil(f, 66, 22), r = (p, i) => D("bildschirm", { an: 1 }, p[0], p[1], .78);
    const p0 = f < 44 ? inBoot(0, t0) : [BX - 95, by - 38], p1 = f < 88 ? inBoot(1, t1) : [BX + 80, by - 38];
    // Das Kabel führt vom ersten Rechner zurück zum Eis; erst hängt es durch, dann spannt es sich
    const a = [p0[0] - 60, p0[1] - 40], b = [IX + 40, SEE - 180], durch = mische(120, 14, zwischen(f, 118, 34));
    s += S(`M${ecken([a])}Q${ecken([[(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + durch]])} ${ecken([b])}`, 7) + R(b[0] - 14, b[1] - 12, 22, 22, INK, 0);
    const arm = f < 58 ? p0 : p1, frei = f > 90, hin = [Math.max(arm[0] + 50, 1468), Math.min(arm[1] - 34, 262)], los = zwischen(f, 88, 12), griff = [{ zu: hin, hand: "offen" }, { zu: [hin[0] + 8, hin[1] + 6], hand: "offen" }];
    const winkt = f > 150 ? zwischen(f, 150, 12) : 0;
    const wer = M.zeichne({ x: 1560, y: 360, g: 3.3, blick: 270, wer: "schirmmuetze", beine: M.stand(1560, 360, 270, 3.3), lid: M.lid(f, 4), kopf: { neig: 7 }, seh: [.6, .5], mund: f > 140 ? "staunen" : "laecheln", brauen: f > 140 ? "hoch" : "keine", lehne: 8 * (1 - los), arme: f < 88 ? griff : f < 100 ? griff.map(a => ({ von: a, nach: {}, t: los })) : [{ winkel: [mische(0, 40, winkt), mische(0, 70, winkt)], hand: "offen" }, {}] });
    return s + (frei ? wer : "") + r(p0) + (f >= 58 ? r(p1) : "") + D("boot", {}, BX, by + 34, 1.3) + (frei ? "" : wer);
  }, "p75b-r");
})();

/* ---- 819 Das Band unter dem Stift ---- */
const p75band = (() => { let halt;
  return motiv(210, null, f => {
    if (!halt) { const h = handZeichnen({ haltung: "flach", ansicht: "ruecken", dreh: -58, g: .62, strich: 6, arm: 2400, an: "mitte" }); halt = h.ganz; }
    // Zehn Bilder unterschreiben, acht Bilder weiter; nach dem sechsten Blatt liegt die Hand auf dem Band
    const TAKT = 24, STOPP = 128, t = Math.min(f, STOPP), n = Math.floor(t / TAKT), u = (t % TAKT) / TAKT, weiter = u < .5 ? 0 : weich((u - .5) * 2), weg = (n + weiter) * 420, schreibt = f < STOPP - 2 && u < .46, y0 = 640;
    let s = "", l = "";
    for (let x = -60 - weg % 70; x < 1990; x += 70) l += `M${r1(x)},700l-46,72`;
    s += F("M-60,690H1980V782H-60Z", INK) + S(l, 4, WEISS) + R(-60, 782, 2040, 30, WEISS) + [0, 1, 2, 3, 4, 5, 6].map(i => K(120 + i * 290, 846, 40) + S("M-22,0H22M0,-22V22", 4).replace("<path", `<path transform="translate(${120 + i * 290} 846) rotate(${r1(weg / 40 * 57)})"`)).join("");
    // Die Blätter liegen schräg auf dem Band; rechts von der Feder ist jedes unterschrieben
    for (let i = -3; i < 9; i++) { const x = 960 - 420 * (i - n) + weiter * 420; if (x < -300 || x > 2200) continue; const fertig = i < n ? 1 : i === n ? Math.min(u / .46, 1) : 0;
      s += V([[x - 150, 330], [x + 150, 330], [x + 176, 700], [x - 176, 700]]) + S([0, 1, 2, 3, 4].map(k => `M${r1(x - 112 - k * 3)},${386 + k * 38}H${r1(x + 112 + k * 3 - (k % 2) * 40)}`).join(""), 4) + S(`M${r1(x - 100)},652H${r1(x + 120)}`, 3);
      if (fertig > 0) s += `<clipPath id="p75d-${i + 3}"><rect x="${r1(x - 110)}" y="560" width="${r1(240 * fertig)}" height="120"/></clipPath><g clip-path="url(#p75d-${i + 3})">${S(`M${r1(x - 88)},640c14,-52 34,-52 26,-6c-4,26 26,-6 34,-24c-2,34 18,26 30,-4c4,26 20,18 34,-2c10,20 34,10 60,-6`, 6)}</g>`; }
    // Der Stift hängt am Kabel von oben und braucht keine Hand
    const sx = 960 - 92 + 200 * (schreibt ? Math.min(u / .46, 1) : 0), hebt = schreibt ? 0 : 44, sy = 640 - hebt + (schreibt ? 12 * Math.sin(u * 60) : 0);
    s += S(`M${r1(sx + 118)},${r1(sy - 398)}C${r1(sx + 160)},${r1(sy - 520)} 1240,120 1210,-20`, 9) + G(sx, sy, V([[0, 0], [-17, -44], [-17, -400], [17, -400], [17, -44]], INK) + V([[0, 0], [-17, -44], [17, -44]]) + V([[0, 0], [-5, -13], [5, -13]], INK, 2) + R(-17, -240, 34, 60, GRUEN), 16);
    const da = zwischen(f, STOPP - 26, 24), liest = zwischen(f, STOPP + 14, 30);
    return s + (da ? G(mische(2300, 1500, da) + 5 * Math.sin(liest * 3), mische(1500, 700, da), halt) : "");
  }, "p75d-r"); })();

Object.assign(EFFEKTE, { p75name, p75hufe, p75atem, p75eule, p75hydra, p75hase, p75echse, p75satz, p75stuhl, p75boot, p75band });
}
