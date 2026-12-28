/* Paket 128: Klappmensch. Ein Klappbuch mit Collagefiguren (COLLAGE.md): Kopf, Rumpf und Beine blättern einzeln um. */
"use strict";
{
/* Streifen: je Blatt Figur und Eigenschaft. Das letzte Blatt gehört in allen dreien derselben Figur, sie steigt am Ende aus */
const ENDE = "strohhut", BLAETTER = [
  [["kaiser", "LEITET ALLES"], ["oma", "82 JAHRE"], ["helm", "IMMER EILIG"], [ENDE, "71 JAHRE"]],
  [["ball", "GERN DRAUSSEN"], ["schrank", "HÖRT ZU"], [ENDE, "IMKER"]],
  [["karo", "KOMMT ZU FUSS"], ["oma", "WOHNT ZENTRAL"], [ENDE, "HAT KEINE ZEIT"]]];
const FOLGE = [0, 1, 2, 0, 0, 1, 2], BEGINN = [24, 48, 72, 94, 116, 138, 166], DAUER = 13;
const RUECKEN = 890, BREIT = 460, OBEN = 212, UNTEN = 862, FUSS = 848, MITTE = RUECKEN + 232, G = 6, LOS = 204;
const weich = t => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };
let S, geht, wer, hand, kanten, defs;

/* Eine Figur, deren Hals und Hüfte auf den Schnittkanten des Buchs liegen: jeder Streifen in seinem eigenen Maß */
function masseVon(name) {
  const r = COLLAGE.stelle(name, { x: 0, stufe: "mittel", beine: [{ fuss: [36, 0] }, { fuss: [-40, 0] }], arme: [{ winkel: [5, 9] }, { winkel: [-3, 9] }] });
  return { svg: r.svg, hals: (r.schulter[0][1] + r.schulter[1][1]) / 2 - 16, huefte: r.H[1], x: r.H[0], kopf: r.kopf };
}
function plane() {
  /* Der Imker steht schon als letztes Blatt im Buch und geht mit derselben Rechnung hinaus: So springt nichts */
  geht = HANDLUNG.plane({ kennung: "p128a", buehne: "frei", g: G, figuren: [{ id: "c", x: MITTE, blick: "links", collage: ENDE }], tut: [{ wer: "c", tut: "geht", x: -260 }] }, { ab: [LOS] });
  wer = HANDLUNG.plane({ kennung: "p128b", buehne: "frei", g: G, figuren: [{ id: "m", x: 1525, blick: "links", miene: "ruhig" }],
    tut: [...FOLGE.map(i => ({ wer: "m", tut: "zeigt", x: RUECKEN + BREIT - 4, y: [378, 500, 640][i], dauer: 3 })), { wer: "m", tut: "freut", dauer: 18, miene: "froh" }, { wer: "m", tut: "dreht", nach: "links" }, { wer: "m", tut: "dreht", nach: "vorn" }, { wer: "m", tut: "zuckt", miene: "ratlos" }] },
    { ab: [...BEGINN.map(b => b - 8), 184, 206, 262, 270] });
  hand = wer.tut.slice(0, FOLGE.length).map(t => t.treffer);
  const m = 95 * G / 640, e = masseVon(ENDE); kanten = [OBEN, FUSS + e.hals * m, FUSS + e.huefte * m, UNTEN];
  /* Streifen aus einer Figur: verschoben und vergrößert, bis Hals und Hüfte auf den Kanten liegen; der Kopf behält ein Maß, das auf das Blatt passt */
  S = BLAETTER.map((l, i) => l.map(([n, text], j) => {
    if (j === l.length - 1) return { text, svg: null };
    const F = masseVon(n), hoch = COLLAGE.masse(n).hoch, k = i === 0 ? Math.min((kanten[1] - OBEN - 14) / (hoch + F.hals), 1.05) : i === 1 ? (kanten[2] - kanten[1]) / (F.huefte - F.hals) : (FUSS - kanten[2]) / -F.huefte, y = i === 0 ? kanten[1] - F.hals * k : i === 1 ? kanten[2] - F.huefte * k : FUSS;
    return { text, svg: `<g transform="translate(${r1(MITTE - (i ? F.x : F.kopf[0] - 20) * k)} ${r1(y)}) scale(${Math.round(k * 1e3) / 1e3})">${F.svg}</g>` };
  }));
  defs = `<defs>${COLLAGE.defs([...new Set(BLAETTER.flat().map(b => b[0]))].map(n => [n, "mittel"]))}${kanten.slice(0, 3).map((y, i) => `<clipPath id="p128s${i}"><rect x="${RUECKEN}" y="${r1(y)}" width="${BREIT}" height="${r1(kanten[i + 1] - y)}"/></clipPath>`).join("")}</defs>`;
}
const nackt = s => s.replace(/<rect width="1920" height="1080"[^>]*\/>/, "");
const text = (t, x, y, gr, farbe = INK) => `<text x="${r1(x)}" y="${r1(y)}" ${requisitStift.schrift("zilla", gr, farbe, "middle")}>${t}</text>`;

function male(f) {
  const imker = nackt(geht.bild(Math.min(f, geht.n - 1))), raus = f >= LOS;
  /* Stand je Streifen: aufgeschlagenes Blatt und, während es umschlägt, der Winkel */
  const stand = [0, 0, 0], winkel = [null, null, null];
  FOLGE.forEach((i, k) => { const u = (f - hand[k]) / DAUER; if (u >= 1) stand[i]++; else if (u > 0) winkel[i] = Math.PI * weich(u); });
  const hoehe = i => kanten[i + 1] - kanten[i], y = i => kanten[i];
  const blatt = i => `<rect x="${RUECKEN}" y="${r1(y(i))}" width="${BREIT}" height="${r1(hoehe(i))}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`;
  const vorn = (i, j) => { const b = S[i][j]; return b ? blatt(i) + (b.svg ? `<g clip-path="url(#p128s${i})">${b.svg}</g>` : raus ? "" : `<g clip-path="url(#p128s${i})"><g transform="translate(0 ${FUSS - 868})">${imker}</g></g>`) + `<rect x="${RUECKEN}" y="${r1(y(i))}" width="${BREIT}" height="${r1(hoehe(i))}" fill="none" stroke="${INK}" stroke-width="5"/>` : ""; };
  const hinten = (i, j, spiegel) => `<rect x="${spiegel ? RUECKEN : RUECKEN - BREIT}" y="${r1(y(i))}" width="${BREIT}" height="${r1(hoehe(i))}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + (spiegel ? `<g transform="translate(${2 * RUECKEN} 0) scale(-1 1)">` : "<g>") + text(S[i][j].text, RUECKEN - BREIT / 2 - 8, y(i) + hoehe(i) / 2 + 16, 46) + "</g>";
  let s = NATUR.platte(-200, 1690, 872, { tiefe: 62, dicke: 18 });
  s += `<rect x="${RUECKEN - BREIT - 12}" y="${OBEN - 78}" width="${2 * BREIT + 24}" height="${UNTEN - OBEN + 90}" fill="${INK}"/>` + text("ZIELGRUPPE", RUECKEN, OBEN - 22, 52, WEISS);
  for (const i of [0, 1, 2]) s += hinten(i, stand[i]) + vorn(i, stand[i] + (winkel[i] === null ? 0 : 1));
  /* Ein Blatt schlägt um den Rücken: Es wird schmal, kommt dabei dem Blick entgegen und zeigt dann seine Rückseite */
  for (const i of [0, 1, 2]) if (winkel[i] !== null) {
    const c = Math.cos(winkel[i]), hebt = -0.13 * Math.sin(winkel[i]), a = Math.abs(c) < 0.02 ? 0.02 : c;
    s += `<g transform="translate(${RUECKEN} 0) matrix(${Math.round(a * 1e3) / 1e3} ${Math.round(hebt * 1e3) / 1e3} 0 1 0 0) translate(${-RUECKEN} 0)">${c > 0 ? vorn(i, stand[i]) : hinten(i, stand[i] + 1, true)}</g>`;
  }
  for (const i of [0, 1, 2]) for (const t of [0.22, 0.78]) { const Y = r1(y(i) + hoehe(i) * t); s += `<circle cx="${RUECKEN - 17}" cy="${Y}" r="6" fill="${INK}"/><circle cx="${RUECKEN + 17}" cy="${Y}" r="6" fill="${INK}"/><path d="M${RUECKEN - 17},${Y}C${RUECKEN - 15},${Y - 17} ${RUECKEN + 15},${Y - 17} ${RUECKEN + 17},${Y}" fill="none" stroke="${INK}" stroke-width="7"/>`; }
  /* aus dem Buch: Im ersten Schritt setzt er den Fuß nach vorn auf den Boden */
  const tritt = raus ? `<g transform="translate(0 ${r1((FUSS - 868) * (1 - weich((f - LOS) / 11)))})">${imker}</g>` : "";
  return s + nackt(wer.bild(Math.min(f, wer.n - 1))) + tritt;
}

let g, alt;
EFFEKTE.p128klappmensch = {
  n: 300,
  baue(el) { plane(); alt = -1; el.innerHTML = defs; g = neu(el, ""); },
  zeige(f) { if (f !== alt) g.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/>` + male(f); alt = f; }
};
}
