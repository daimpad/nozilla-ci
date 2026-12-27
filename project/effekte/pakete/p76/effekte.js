/* Metaphern, Paket 76: Fortsetzungen und Gegenstücke (844). Aufbau: EFFEKTE.md, Bauweise */
"use strict";
{
const st = (w, fill) => ` fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const eck = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const linie = (d, w = 5) => `<path d="${d}"${st(w, "none")}/>`, flaeche = (d, fill = WEISS, w = 5) => `<path d="${d}"${st(w, fill)}/>`;
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const an = (x, y, innen, dreh = 0) => `<g transform="translate(${r1(x)} ${r1(y)})${dreh ? ` rotate(${r1(dreh)})` : ""}">${innen}</g>`;
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };

/* ---- 844 Karton an der Kasse ------------------------------------------------
   verpackt: Der Karton fährt an, eine Person hebt den Finger. ausgepackt: Aus dem Karton kommt ein kleines Gerät, dann ein größerer Adapter */
const p76karton = {
  n: 210, BAND: 690,
  baue(svg, variante) {
    const id = "p76a", B = this.BAND; this.aus = variante === "ausgepackt";
    let s = eck(-20, B + 34, 1360, 250, WEISS, 6) + eck(20, B + 74, 1280, 170, `url(#${id})`, 4) + eck(1340, B - 40, 420, 324, WEISS, 6) + eck(1380, B + 20, 340, 224, INK, 5);
    // Kasse: Bildschirm auf Stange, Tasten, Lade
    s += eck(1536, B - 190, 26, 120, WEISS, 5) + eck(1420, B - 400, 280, 210, INK, 6) + eck(1444, B - 376, 232, 162, PAPIER, 4) + linie(`M1470,${B - 336}h120M1470,${B - 300}h170M1470,${B - 264}h90`, 5) + eck(1390, B - 90, 330, 50, WEISS, 5) + [0, 1, 2, 3, 4, 5, 6].map(i => eck(1412 + i * 42, B - 76, 26, 20, i === 6 ? INK : WEISS, 3.5)).join("");
    svg.innerHTML = `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>${s}<g></g><g></g>`; [this.h, this.b, this.v] = [...svg.children].filter(q => q.tagName === "g");
  },
  // Karton 460 breit, 380 hoch, unten in der Mitte bei (0, 0); auf: Klappen offen
  karton(auf, band) { const k = auf ? flaeche("M-230,-380L-318,-440L-272,-470L-196,-404Z") + flaeche("M230,-380L318,-440L272,-470L196,-404Z") : ""; return k + eck(-230, -380, 460, 380, WEISS, 6) + (auf ? eck(-230, -380, 460, 26, "url(#p76a)", 5) : eck(-34, -380, 68, 380, band, 5)) + linie("M120,-60v-54M104,-98l16,-18l16,18M164,-60v-54M148,-98l16,-18l16,18M96,-48h92", 5) + linie("M-196,-64h90M-196,-40h60", 5); },
  zeige(f) {
    const B = this.BAND, HALT = 62, XK = 890, weg_ = this.aus ? 0 : 900 * (1 - weich(f, -30, HALT + 30)), kx = this.aus ? 1010 : XK - weg_, lauf = this.aus ? 0 : -weg_;
    // Band mit Rippen und zwei Rollen
    let b = eck(-20, B, 1360, 34, INK, 5); for (let i = 0; i < 26; i++) { const x = (((i * 54 + lauf) % 1404) + 1404) % 1404 - 30; if (x < 1330) b += `<path d="M${r1(x)},${B + 6}v22" stroke="${WEISS}" stroke-width="4"/>`; } this.b.innerHTML = b;
    const g = 5.2, X = this.aus ? 290 : 470, Y = B + 236, ruh = { arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }] };
    const L = this.aus
      ? [[0, 0, { blick: 0, seh: [0.8, 0.2], mund: "laecheln" }], [52, 10, { seh: [0.7, 0], augen: "froh", mund: "froh" }], [92, 8, { augen: "gross", brauen: "hoch", mund: "klein", seh: [0.8, -0.4] }], [138, 8, { augen: "punkt", brauen: "sorge", mund: "gerade", seh: [0.8, 0.2] }], [166, 10, { seh: [0, 0], brauen: "hoch", mund: "schief", arme: [{ winkel: [32, 74], hand: "offen" }, { winkel: [32, 74], hand: "offen" }] }]]
      : [[0, 0, { seh: [-0.8, 0.2], mund: "laecheln" }], [40, 10, { seh: [0.7, 0.1], mund: "gerade" }], [84, 10, { brauen: "hoch", arme: [{ winkel: [150, 14], hand: "zeigen" }, { winkel: [8, 14] }], mund: "sprechen", seh: [0.9, -0.1], kopf: { neig: 4 } }], [140, 8, { mund: "gerade", seh: [0.8, 0.2] }], [170, 10, { mund: "schief", seh: [0, 0], kopf: { neig: 0 } }]];
    let P = { x: X, y: Y, g, blick: 0, wer: "dutt", strich: 6, augen: "punkt", ...ruh, lid: MENSCH.lid(f, 3) }; for (const [ab, n, z] of L) if (f >= ab) P = n ? MENSCH.misch(P, { ...P, ...z }, MENSCH.weich(anteil(f, ab, n))) : { ...P, ...z };
    this.h.innerHTML = MENSCH.zeichne(P);
    if (!this.aus) { const ruck = f > HALT ? 2.2 * Math.exp(-(f - HALT) / 7) * Math.sin((f - HALT) * 0.7) : 0; this.v.innerHTML = an(kx, B, this.karton(false, GRUEN), ruck) + eck(1262, B - 34, 54, 34, WEISS, 5); return; }
    // Ein kleines Gerät mit Antennen springt heraus, dann steigt der Adapter über den Rand und landet daneben
    const GX = 500, AX = 800, LANDET = 106, u = anteil(f, 14, 24), steigt = weich(f, 66, 18), v = anteil(f, 84, 22), stoss = f >= LANDET ? Math.exp(-(f - LANDET) / 6) * Math.sin((f - LANDET) * 0.9) : 0;
    const geraet = linie("M-44,-62V-112M44,-62V-112", 7) + eck(-70, -64, 140, 64, WEISS, 5) + kreis(-42, -32, 7, INK, 0) + kreis(-18, -32, 7, INK, 0) + linie("M14,-32h36", 5);
    const adapter = linie("M130,-250h60v80", 9) + eck(-150, -290, 280, 290, INK, 6) + `<rect x="-132" y="-272" width="244" height="254" fill="none" stroke="${WEISS}" stroke-width="4"/>` + kreis(-10, -160, 62, GRUEN, 5) + kreis(-32, -160, 11, INK, 0) + kreis(12, -160, 11, INK, 0) + `<path d="M-90,-54h160" stroke="${WEISS}" stroke-width="5"/>` + linie("M-178,-196h28M-178,-124h28", 14);
    const g1 = u > 0 ? an(mische(kx, GX, u), mische(B - 300, B, u * u) - 840 * u * (1 - u) - 26 * Math.abs(stoss), geraet, -20 * Math.sin(Math.PI * u)) : "";
    const a1 = f >= 66 ? an(mische(kx, AX, v), mische(mische(B - 60, B - 420, steigt), B, v * v), adapter, 6 * Math.sin(Math.PI * v) + 1.5 * stoss) : "";
    const hinten = (v > 0 ? "" : a1) + (u < 0.35 ? g1 : ""), vorn = (u < 0.35 ? "" : g1) + (v > 0 ? a1 : "");
    this.v.innerHTML = hinten + an(kx + 60, B, this.karton(true), 1.2 * stoss) + vorn + (f >= LANDET && f < LANDET + 12 ? linie(`M${AX - 190},${B - 20}l-34,-22M${AX - 176},${B - 56}l-24,-32`, 6) : "");
  },
  varianten: { verpackt: "Karton auf dem Band, die Person hebt den Finger", ausgepackt: "Gerät ausgepackt, der Adapter ist größer" }
};
Object.assign(EFFEKTE, { p76karton });
}
