/* Paket 59, Kochstudio (558 bis 568): ein Tresen, ein Topfregal, alles von vorn gesehen und mit der beweglichen Hausfigur */
"use strict";
{
const B = 884, T = 738, G = 4.2;                                      // Standlinie, Oberkante des Tresens, Maß der Figuren
const st = (w = 5, f = "none") => ` fill="${f}" stroke="${INK}" stroke-width="${r1(w * .86)}" stroke-linejoin="round" stroke-linecap="round"`;
const lin = (d, w = 5) => `<path d="${d}"${st(w)}/>`, fl = (d, f = WEISS, w = 5) => `<path d="${d}"${st(w, f)}/>`;
const re = (x, y, b, h, f = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}"${st(w, f)}/>`;
const kr = (x, y, r, f = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(r, 0))}"${st(w, f)}/>`;
const um = (x, y, w, s, m = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${typeof m === "number" ? m.toFixed(3) : m})">${s}</g>`;
const P = (x, y) => r1(x) + " " + r1(y);
const klemme = (v, a, b) => Math.min(Math.max(v, a), b), weich = t => { t = klemme(t, 0, 1); return t * t * (3 - 2 * t); }, sanft = (f, ab, n) => weich((f - ab) / n);
const raster = `<defs>${RASTER("p59r")}<pattern id="p59s" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fff"/><rect width="3" height="9"/></pattern></defs>`, GRAU = "url(#p59r)", STREIF = "url(#p59s)";
const blatt = s => `${raster}<rect width="${W}" height="${H}" fill="${PAPIER}"/>${s}`;
const wer = (f, saat, o) => MENSCH.zeichne({ y: B, g: G, strich: 4.3, lid: MENSCH.lid(f, saat), ...o });
const effekt = (n, bild, varianten) => ({ n, ...(varianten && { varianten }), baue(svg, v) { this.svg = svg; this.v = v; }, zeige(f) { this.svg.innerHTML = blatt(`<g transform="translate(960 900) scale(1.24) translate(-960 ${-(B + 8)})">${bild(f, this.v)}</g>`); } });

/* ---- Bühne ---- */
/* Stange mit Pfannen und Kellen an der Rückwand; schwing kippt alles, was hängt */
function regal(schwing = 0, x0 = 500, x1 = 1420, y = 268) {
  const pfanne = `${lin("M0 0V70", 3.5)}<path d="M-9 0A9 9 0 0 1 9 0"${st(3.5)}/>${kr(0, 118, 48, WEISS, 3.5)}${kr(0, 118, 35, WEISS, 3)}`, kelle = `<path d="M-8 0A8 8 0 0 1 8 0V96"${st(3.5)}/><path d="M-14 96H30A22 22 0 0 1 -14 96Z"${st(3.5, WEISS)}/>`,
    sieb = `<path d="M-8 0A8 8 0 0 1 8 0V74"${st(3.5)}/><path d="M-32 74H48A40 40 0 0 1 -32 74Z"${st(3.5, GRAU)}/>`, topf = `<path d="M-9 0A9 9 0 0 1 9 0V52"${st(3.5)}/>${re(-34, 52, 84, 66, WEISS, 3.5)}`;
  const teile = [pfanne, kelle, topf, null, null, sieb, kelle, pfanne], d = (x1 - x0 - 120) / (teile.length - 1);
  return re(x0, y - 14, x1 - x0, 14, WEISS, 3.5) + lin(`M${x0 + 40} ${y - 14}V60M${x1 - 40} ${y - 14}V60`, 3.5) + teile.map((t, i) => t ? um(x0 + 60 + i * d, y + 8, schwing * (1 + .5 * zufall(i)) * Math.cos(i * 1.7), t) : "").join("");
}
const boden = (a = 330, b = 1590) => NATUR.platte(a, b, B + 6, { tiefe: 74, dicke: 18 });
function tresen(a = 420, b = 1500, tueren = 4) {
  const w = (b - a) / tueren;
  return re(a, T + 20, b - a, B - T) + Array.from({ length: tueren }, (_, i) => re(a + i * w + 18, T + 40, w - 36, B - T - 42, WEISS, 3) + re(a + (i + .5) * w - 26, T + 54, 52, 9, WEISS, 3)).join("") + re(a - 22, T, b - a + 44, 22);
}
const platte = x => re(x - 92, T - 9, 184, 9, INK, 3);
/* Topf, Schüssel, Teller: (x, y) Mitte der Unterkante, reine Seitenansicht */
const topf = (x, y, b = 210, h = 128) => fl(`M${P(x - b / 2, y - h + 26)}h-26v22h26M${P(x + b / 2, y - h + 26)}h26v22h-26`, WEISS) + re(x - b / 2, y - h, b, h) + lin(`M${P(x - b / 2, y - h + 14)}h${b}`, 3);
const schuessel = (x, y, b = 220, h = 92) => fl(`M${P(x - b / 2, y - h)}h${b}Q${P(x + b / 2 - 8, y - 10)} ${P(x + b * .22, y - 6)}V${r1(y)}H${r1(x - b * .22)}V${r1(y - 6)}Q${P(x - b / 2 + 8, y - 10)} ${P(x - b / 2, y - h)}Z`);
const teller = (x, y, b = 230) => fl(`M${P(x - b / 2, y - 18)}h${b}L${P(x + b * .28, y - 4)}V${r1(y)}H${r1(x - b * .28)}V${r1(y - 4)}Z`);
/* Löffel von der Hand (a) zur Schale (b); voll: Inhalt darin */
function loeffel(a, b, { voll = 0, gross = 1, vorn = WEISS } = {}) {
  const w = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return um(a[0], a[1], w, `${re(-26, -5, l + 26 - 20 * gross, 10, WEISS, 4)}<ellipse cx="${r1(l)}" cy="0" rx="${26 * gross}" ry="${15 * gross}"${st(4, voll ? vorn : WEISS)}/>`);
}
/* Runder Dampf: Schwaden wachsen, steigen und werden wieder klein */
const dampf = (f, x, y, { hoch = 210, takt = 78, zahl = 4, stark = 1, breit = 26 } = {}) => stark <= 0 ? "" : Array.from({ length: zahl }, (_, i) => {
  const q = (f / takt + i / zahl) % 1, r = Math.sin(Math.PI * Math.min(q * 1.08, 1)) * stark;
  return r > .12 ? NATUR.wolke(x + breit * Math.sin(q * 5 + i * 2), y - hoch * q, 78 * r, { form: i % 3, strich: 3.5 }) : "";
}).join("");
const haken = (x, y, g, k = GRUEN) => g < .02 ? "" : um(x, y, 0, `${re(-34, -34, 68, 68, k, 5)}${lin("M-18 1L-5 15L19 -14", 9)}`, g);
const pop = (f, ab, n = 14) => { const t = (f - ab) / n; return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2; };
const froh = { augen: "froh", mund: "lachen" }, staunt = { augen: "gross", brauen: "hoch", mund: "staunen" }, sorge = { brauen: "sorge", mund: "runter" }, igitt = { augen: "kneifen", brauen: "aerger", mund: "welle" };
const mund = (x, y = B, g = G) => [x, y - 75.5 * g];                    // Mund einer Figur, die gerade steht und von vorn zu sehen ist

/* ---- 558 Hier ist schon etwas vorbereitet ------------------------------- */
const kuchen = (x, y, g = .8) => um(x, y, 0, `${teller(0, 0, 250)}${re(-92, -92, 184, 74)}${lin("M-92 -58q15 16 31 0t31 0t31 0t31 0t30 0t30 0", 3.5)}${re(-62, -146, 124, 54)}${lin("M-62 -122q12 13 25 0t25 0t25 0t25 0t24 0", 3.5)}${lin("M2 -172Q4 -186 16 -192", 3.5)}${kr(0, -160, 14, GRUEN, 4)}`, g);
const pampe = (x, y, f) => fl(`M${P(x - 84, y - 90)}q-4 -30 22 -28q8 -30 36 -14q20 -28 46 -4q34 -14 38 14q26 2 22 32Z`, GRAU, 4) + schuessel(x, y);
const vorbereitet = effekt(290, f => {
  const x = 960, unten = 940, fahrt = unten * sanft(f, 142, 44), hebt = 34 * (sanft(f, 44, 8)), weg1 = sanft(f, 52, 16), sy = T - hebt + 190 * weg1, vorn1 = f < 52;
  const hoch = sanft(f, 78, 18), auf = sanft(f, 98, 8), ky = f < 98 ? T + 160 - 200 * hoch : T - 40 + 40 * auf, vorn2 = f >= 97;
  const ruehrt = f < 40, w = f * .3, griff = f < 74 ? [[x - 106, Math.min(sy - 78, T + 26)], ruehrt ? [x + 74 + 16 * Math.cos(w), sy - 168 + 5 * Math.sin(w)] : [x + 106, Math.min(sy - 78, T + 26)]] : [[x - 112, Math.min(ky - 12, T + 26)], [x + 112, Math.min(ky - 12, T + 26)]];
  let k = { x, wer: "p59-koch", arme: griff.map(zu => ({ zu })), mund: ruehrt ? "laecheln" : "ruhig", seh: [0, f < 100 ? .7 : 0] };
  if (f >= 36 && f < 46) k = MENSCH.misch({ ...k, arme: [{ zu: griff[0] }, { zu: [x + 74, sy - 168] }] }, { ...k, arme: [{ zu: griff[0] }, { zu: [x + 106, sy - 78] }] }, sanft(f, 36, 9));
  if (f >= 74 && f < 98) k = { ...k, vor: .12 * Math.sin(Math.PI * anteil(f, 60, 34)) };
  if (f >= 106) k = MENSCH.misch(k, { ...k, ...MENSCH.freude(f), ...froh, seh: [0, 0] }, sanft(f, 106, 12));
  const loeff = f < 44 ? loeffel(f < 36 ? griff[1] : [mische(x + 74, x + 106, sanft(f, 36, 8)), sy - 168 + 40 * sanft(f, 36, 8)], [x + 26 + 26 * Math.cos(w), sy - 84], { gross: .9 }) : "";
  const s1 = f < 76 ? pampe(x, sy, f) : "", s2 = f >= 78 ? kuchen(x, ky) : "";
  const oben = regal() + boden() + wer(f, 1, { ...k, ding: (ruehrt || f < 44 ? loeff : "") }) + (vorn1 ? "" : s1) + (vorn2 ? "" : s2) + tresen() + (vorn1 ? s1 : "") + (vorn2 ? s2 : "");
  /* Keller: dort wird seit Stunden gebacken; der Aufzug bringt die Pampe herunter und den nächsten Kuchen hinauf */
  const U = B + unten, py = B + 60 + (unten - 250) * sanft(f, 150, 40), rauf = sanft(f, 250, 28) * 640, sb = 124, H0 = U - 190;
  const schacht = re(x - sb, B + 52, 2 * sb, U - 186 - B - 52, INK), seil = d => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="3.5" stroke-linejoin="round"/>`, korb = (y, s) => (y - 200 > B + 54 ? seil(`M${x} ${B + 54}V${r1(y - 200)}`) : "") + re(x - sb + 8, y, 2 * sb - 16, 12) + `<g clip-path="url(#p59k)">${seil(`M${x - sb + 10} ${r1(y)}L${x} ${r1(y - 200)}L${x + sb - 10} ${r1(y)}`)}</g>` + s;
  const ofen = re(1440, U - 330, 250, 330) + re(1472, U - 236, 186, 130, INK, 4) + re(1480, U - 268, 170, 12, WEISS, 3.5) + [0, 1, 2].map(i => kr(1500 + 65 * i, U - 298, 12, WEISS, 3.5)).join("");
  const stapel = [0, 1, 2, 3, 4, 5].map(i => um(390 + 9 * Math.sin(i * 2.3), U - i * 62, 4 * Math.sin(i * 3.1), schuessel(0, 0, 210, 84))).join("");
  const uhr = kr(560, U - 600, 58, WEISS, 4) + um(560, U - 600, f * 26, lin("M0 0V-42", 4)) + um(560, U - 600, f * 2.2, lin("M0 0V-28", 6));
  const muede = { augen: f % 90 < 60 ? "halb" : "zu", brauen: "sorge", mund: "welle" }, gibt = sanft(f, 216, 16), HX = 1208;
  let q = { ...MENSCH.gang(f, { von: 1385, bis: HX, y: U, ab: 150, g: G }), g: G, strich: 4.3, wer: "p59-zerzaust", ...muede };
  const kx = mische(q.x - 102, x + 4, gibt), traegt = [{ zu: [kx + 74, H0 - 6] }, { zu: [kx + 82, H0 - 12] }];
  q.lehne = (q.lehne || 0) + 15 * gibt; q.arme = traegt;
  if (f >= 236) q = MENSCH.misch(q, { ...q, lehne: 0, arme: [{ winkel: [8, 14] }, { zu: [HX - 40, U - 88 * G] }], kopf: { neig: 6 } }, sanft(f, 236, 16));
  const voll = f < 204, keller = NATUR.platte(260, 1740, U + 6, { tiefe: 74, dicke: 18 }) + uhr + stapel + ofen + schacht + re(x - sb - 14, U - 190, 2 * sb + 28, 16) + (voll ? korb(Math.min(py, H0), pampe(x, Math.min(py, H0))) : korb(H0 - rauf, "")) + (voll ? "" : um(700, U, 0, pampe(0, 0))) + (f < 250 ? "" : kuchen(x + 4, H0 - rauf)) + MENSCH.zeichne({ ...q, ding: f < 250 ? kuchen(kx, H0) : "" });
  return `<defs><clipPath id="p59k"><rect x="${x - sb}" y="${B + 54}" width="${2 * sb}" height="900"/></clipPath></defs><g transform="translate(0 ${r1(-fahrt)})">${oben}${f > 140 ? keller : ""}</g>`;
});

/* ---- 559 Drei Löffel, drei Gesichter ------------------------------------- */
const rezept = (x, y, g, an) => um(x, y, 0, `${re(-130, -110, 260, 200)}${kr(0, -98, 8, INK, 3)}${um(-66, 6, 0, topf(0, 40, 78, 52), .9)}${lin("M10 -50H104M10 -24H88M10 2H104M10 28H72", 6)}${an > .02 ? um(96, 58, 0, haken(0, 0, 1), an) : ""}`, g);
const verkostung = effekt(250, (f, v) => {
  const X = [540, 960, 1380], namen = v === "locken" ? ["p59-locken", "p59-dutt", "p59-schirm"] : ["p59-afro", "p59-schnauzer", "p59-dutt"], zoom = sanft(f, 176, 40), z = 1 + 1.05 * zoom, cx = 960, cy = 330;
  const leute = X.map((x, i) => {
    const s = i === 0 ? -1 : 1, seite = i === 0 ? 0 : 1, m = mund(x), tief = [x + s * 34, T - 74], hand0 = [x + s * 78, T - 128], hoch = sanft(f, 26 + 3 * i, 22), zurueck = sanft(f, 74 + 3 * i, 16);
    const bogen = Math.sin(Math.PI * hoch) * 26, sp = [mische(tief[0], m[0] + s * 10, hoch) + s * bogen, mische(tief[1], m[1] + 6, hoch)], ha = [mische(hand0[0], m[0] + s * 86, hoch) + s * bogen, mische(hand0[1], m[1] + 62, hoch)];
    const sp2 = [mische(sp[0], tief[0], zurueck), mische(sp[1], tief[1], zurueck)], ha2 = [mische(ha[0], hand0[0], zurueck) + s * 26 * Math.sin(Math.PI * zurueck), mische(ha[1], hand0[1], zurueck)];
    const t = f - 62, wirkt = t > 0, oben = f > 170;
    let k = { x, wer: namen[i], arme: [], seh: [0, f < 60 ? .5 * (1 - hoch) : 0] };
    k.arme[seite] = { zu: ha2, haelt: true }; k.arme[1 - seite] = { zu: [x - s * 96, T - 6] };
    k.ding = loeffel(ha2, sp2, { voll: f < 58, vorn: GRAU });
    let extra = "";
    if (wirkt && i === 0) { k = { ...k, ...froh, kopf: { neig: 5 * Math.sin(f * .16) } }; if (f > 92) k = MENSCH.misch(k, { ...k, ...MENSCH.freude(f), ding: k.ding, arme: [k.arme[0], MENSCH.freude(f).arme[1]] }, sanft(f, 92, 14)); }
    if (wirkt && i === 1) { const w = Math.exp(-Math.max(t - 30, 0) / 26); k = { ...k, ...igitt, kopf: { dx: 3.4 * Math.sin(f * 1.15) * w, neig: 4 * Math.sin(f * 1.15 + 1) * w } }; }
    if (i === 2) {
      if (wirkt) k = { ...k, brauen: "skeptisch", mund: "schief", seh: [-.3, .2] };
      const nimmt = sanft(f, 96, 12), salzt = sanft(f, 110, 12) * (1 - sanft(f, 156, 12)), sx = mische(x - 128, x - 58, salzt), sy = mische(T - 44, T - 178, salzt) + (salzt > .95 ? 11 * Math.sin(f * .9) : 0), w = 150 * salzt;
      k.arme[0] = f < 96 ? { zu: [x - 96, T - 6] } : { zu: [mische(x - 96, sx, nimmt), mische(T - 6, sy, nimmt)], haelt: true };
      const streuer = um(sx, sy, w, `${fl("M-19 44V-22Q-19 -44 0 -44Q19 -44 19 -22V44Z", WEISS, 4)}${lin("M-19 -18H19", 3)}`);
      if (f >= 96 && f < 172) k.ding = (k.ding || "") + streuer; else extra = streuer;
      if (salzt > .95) extra += Array.from({ length: 9 }, (_, j) => { const q = (f / 13 + j / 9) % 1; return kr(sx + 16 + 20 * (zufall(j) - .5), sy + 46 + (T - 92 - sy - 46) * q * q, 2.6, INK, 1); }).join("");
    }
    if (oben) k = MENSCH.misch(k, { ...k, seh: [(960 - x) / 500, -1], brauen: "hoch", augen: "gross", mund: "o", kopf: {} }, sanft(f, 170, 10));
    return [wer(f, i, k), extra + schuessel(x, T, 170, 74)];
  });
  return `<g transform="translate(${r1(960 - cx * z)} ${r1(mische(0, 520 - cy * z, zoom) + 0)}) scale(${z.toFixed(3)})">${rezept(cx, cy, 1, pop(f, 216))}${boden()}${leute.map(l => l[0]).join("")}${tresen()}${leute.map(l => l[1]).join("")}</g>`;
}, { afro: "Afro strahlt, Schnauzer schüttelt sich, Dutt salzt nach", locken: "Locken strahlt, Dutt schüttelt sich, Schirmmütze salzt nach" });

/* ---- 560 Geheime Zutat ---------------------------------------------------- */
/* Topfumriss als 40 Punkte: 0 = Topf, 1 = Zacken, dazwischen gemischt */
function topfform(x, y, u, f) {
  const n = 40, l = [], b = 105, h = 112;
  for (let i = 0; i < n; i++) {
    const q = i / n * 4, s = Math.floor(q), t = q - s, a = [[-b + 2 * b * t, -h], [b, -h + h * t], [b - 2 * b * t, 0], [-b, -h * t]][s], w = Math.atan2(a[1] + h / 2, a[0]), r = 78 + (i % 5 === 0 ? 74 : i % 5 === 1 || i % 5 === 4 ? 30 : 4), z = [Math.cos(w) * r * 1.25, Math.min(-h / 2 - 34 + Math.sin(w) * r, 0)];
    l.push([x + mische(a[0], z[0], u) + 5 * Math.sin(f * .7 + i) * u, y + mische(a[1], z[1], u)]);
  }
  return `<polygon points="${ecken(l)}"${st(5, WEISS)}/>`;
}
const blase = (x, y, g, s) => g < .02 ? "" : um(x, y, 0, `<path d="M-16 -8L0 34L16 -8" ${st(4.5, WEISS)}/><ellipse cx="0" cy="-54" rx="66" ry="52"${st(4.5, WEISS)}/><path d="M-14 -7L0 26L14 -7Z" fill="${WEISS}"/>${s}`, g);
const frage = `<text x="0" y="-28" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="76">?</text>`;
const geheim = effekt(250, f => {
  const x = 960, hebt = sanft(f, 14, 20), kippt = sanft(f, 38, 14) * (1 - sanft(f, 84, 14)), zurueck = sanft(f, 98, 20), px = 890, voll = 1 - .55 * anteil(f, 52, 32);
  /* Das Glas hängt an der Hand: erst wird der Koch gestellt, dann das Glas um seine erreichte Hand gedreht */
  const hoch = hebt * (1 - zurueck), w = -104 * kippt, ww = w * Math.PI / 180, gl = [6, 16], ziel = [mische(1124, 962, sanft(f, 10, 16) * (1 - sanft(f, 106, 14))), mische(T - 36, T - 222, hoch) - 34 * Math.sin(Math.PI * hoch)];
  const u = f < 74 ? 0 : 1 - Math.exp(-(f - 74) / 11) * Math.cos((f - 74) * .42), sieht = f > 128, ratlos = sanft(f, 150, 14);
  const glasUm = (gx, gy) => um(gx, gy, w, `<path d="M-34 52H34V-34H-34Z" fill="${WEISS}"/><path d="M-34 52H34V${r1(52 - 74 * voll)}H-34Z" fill="${GRUEN}"/>${lin("M-34 -34V52H34V-34")}${f < 34 || f > 116 ? re(-40, -52, 80, 20) : re(-40, -52, 80, 20, "none", .01)}`);
  const strahlVon = (gx, gy) => f >= 48 && f < 88 ? (() => { const a = sanft(f, 48, 9), e = sanft(f, 78, 9), sx = gx - 34 * Math.cos(ww) + 34 * Math.sin(ww) - 2, y0 = gy - 34 * Math.sin(ww) - 34 * Math.cos(ww) + 6, y1 = T - 106; return `<path d="M${P(sx, mische(y0, y1, e))}Q${P(sx - 12, mische(y0, y1, Math.max(e, .3)))} ${P(sx - 14, mische(y0, y1, a))}"${st(24)}/><path d="M${P(sx, mische(y0, y1, e))}Q${P(sx - 12, mische(y0, y1, Math.max(e, .3)))} ${P(sx - 14, mische(y0, y1, a))}" fill="none" stroke="${GRUEN}" stroke-width="14" stroke-linecap="round"/>`; })() : "";
  const koch = { x: 1146 - 62 * hoch, wer: "p59-koch", lehne: -9 * hoch, arme: [{ zu: ziel, haelt: true }, { von: { zu: [1240 - 62 * hoch, T - 6] }, nach: { winkel: [34, 100], hand: "offen" }, t: ratlos }], seh: f < 70 ? [-.3, .5] : f < 128 ? [-.5, .8] : [.7, -.2], ...(f > 74 ? { augen: "gross", brauen: "hoch" } : {}), mund: f < 74 ? "schmunzeln" : f < 150 ? "staunen" : "schief" };
  const hand = MENSCH.stelle({ y: B, g: G, strich: 4.3, ...koch }).haende[0], gx = hand[0] - gl[0] * Math.cos(ww) + gl[1] * Math.sin(ww), gy = hand[1] - gl[0] * Math.sin(ww) - gl[1] * Math.cos(ww), strahl = strahlVon(gx, gy);
  koch.ding = glasUm(gx, gy);
  const zeuge = (px2, name, saat, s) => { const r = sanft(f, 74 + 4 * saat, 10), k = { x: px2, wer: name, blick: 0, seh: f < 74 ? [s * .6, .3] : f < 128 ? [s * .6, .8] : f < 186 || f > 214 ? [s, -.1] : [s, -.1], arme: [{ zu: [px2 - 92, T - 6] }, { zu: [px2 + 92, T - 6] }], kopf: { neig: 0 } }; return wer(f, saat, r > 0 ? MENSCH.misch(k, { ...k, ...staunt, mund: f > 130 ? "schief" : "staunen", lehne: 0, x: px2 - s * 16 }, r) : k); };
  return regal(f > 74 ? 5 * Math.sin((f - 74) * .3) * Math.exp(-(f - 74) / 34) : 0) + boden() + zeuge(560, "p59-schnauzer", 2, 1) + zeuge(1426, "p59-dutt", 3, -1) + wer(f, 1, koch) + tresen() + platte(px) + strahl +
    (u > .01 ? topfform(px, T - 9, u, f) : topf(px, T - 9, 210, 112)) + dampf(f, px, T - 150 - 60 * Math.min(u, 1), { stark: f < 74 ? .7 : 1 }) + blase(660, 420, pop(f, 164), frage) + blase(1300, 420, pop(f, 176), frage);
});

/* ---- 561 Pfannkuchen an der Decke ---------------------------------------- */
const fladen = (b, h, bieg = 0) => `<path d="M${P(-b / 2, 0)}Q${P(0, -h - bieg)} ${P(b / 2, 0)}Q${P(b / 2 + 8, h * .6)} ${P(b / 2 - 8, h)}Q${P(0, h - bieg)} ${P(-b / 2 + 8, h)}Q${P(-b / 2 - 8, h * .6)} ${P(-b / 2, 0)}Z"${st(4.5, WEISS)}/>`;
const pfannkuchen = effekt(290, f => {
  const X = 800, PX = 1080, PY = T - 40, decke = 262, wirf = ab => { const t = f - ab; return t < 0 || t > 16 ? 0 : t < 7 ? 22 * weich(t / 7) : 22 - 80 * weich((t - 7) / 5) * (1 - weich((t - 12) / 5)) - 22 * weich((t - 12) / 4); };
  const pfy = PY + wirf(26) + .5 * wirf(136) + .8 * wirf(222) + (f >= 171 && f < 181 ? 8 * Math.sin((f - 171) * .9) * Math.exp(-(f - 171) / 4) : 0) + (f >= 262 && f < 280 ? 14 * Math.sin((f - 262) * .7) * Math.exp(-(f - 262) / 5) : 0), kipp = 10 * Math.sin(Math.PI * anteil(f, 30, 14)) + 6 * Math.sin(Math.PI * anteil(f, 140, 12)) + 9 * Math.sin(Math.PI * anteil(f, 226, 14));
  const flug = (t, hoch) => PY - 20 - 4 * hoch * t * (1 - t);
  let pf = "";
  /* der erste: fliegt, klatscht an die Decke und bleibt dort hängen */
  const u1 = anteil(f, 38, 13), oben = f >= 51, haengt = sanft(f, 51, 60), zug = oben ? 10 * Math.sin((f - 51) * .5) * Math.exp(-(f - 51) / 9) : 0;
  const erster = f < 38 ? um(PX, pfy - 16, kipp, fladen(230, 15)) : !oben ? um(PX, mische(PY - 20, decke + 6, 1 - (1 - u1) ** 1.6), 200 * u1, fladen(230, 16, 26 * u1)) : fl(`M${P(PX - 128, decke)}H${PX + 128}q10 14 -10 ${r1(20 + zug)}q-24 6 -34 ${r1(18 * haengt + 4)}q-10 14 -26 ${r1(2 + 6 * haengt)}q-20 ${r1(26 * haengt)} -42 ${r1(10 * haengt)}q-34 -10 -52 ${r1(-4 + 24 * haengt)}q-20 10 -34 ${r1(-18 * haengt)}q-46 0 -58 ${r1(-20 - 14 * haengt)}Z`, WEISS, 4.5);
  /* der zweite: klein wie eine Münze */
  const kommt = pop(f, 112, 12), t2 = anteil(f, 148, 23), klein = f >= 112 && f < 200 ? (f < 148 || f >= 171 ? um(PX, pfy - 15, kipp, fladen(58, 11), Math.max(kommt, .01)) : um(PX, flug(t2, 170), 360 * t2, fladen(58, 11))) : "";
  const isst = sanft(f, 190, 10), t3 = anteil(f, 234, 28), gross = f >= 204 ? (f < 234 || f >= 262 ? um(PX, pfy - 16, kipp, fladen(230, 15), Math.max(pop(f, 204, 14), .01)) : um(PX, flug(t3, 285), 360 * t3, fladen(230, 15, 18 * Math.sin(Math.PI * t3)))) : "";
  const griff = [PX - 196, pfy - 2 + 3.4 * kipp], pfanne = um(PX, pfy, kipp, `${re(-206, -8, 92, 13, WEISS, 4.5)}${fl("M-126 -16H126L104 16H-104Z", INK)}`);
  const blickhoch = f >= 40 && f < 112 ? 1 : f >= 148 && f < 171 ? .7 : f >= 234 && f < 262 ? .9 : 0;
  let k = { x: X, wer: "p59-dutt", blick: 90, arme: [{ zu: griff, haelt: true }, { winkel: [16, 40] }], seh: [0, f < 38 ? .4 : -blickhoch], kopf: { neig: -16 * (blickhoch ? sanft(f, f < 112 ? 40 : f < 200 ? 148 : 234, 8) : 1 - sanft(f, f < 148 ? 112 : f < 234 ? 171 : 262, 8)) }, ding: pfanne };
  k = f < 52 ? { ...k } : f < 112 ? { ...k, ...staunt } : f < 172 ? { ...k, brauen: "gerade", mund: "gepresst" } : f < 262 ? { ...k, mund: "froh" } : { ...k, ...froh };
  if (f >= 266) k = MENSCH.misch(k, { ...k, arme: [k.arme[0], { winkel: [96, 12], hand: "daumen" }] }, sanft(f, 266, 12));
  const herd = re(PX - 190, T + 34, 380, B - T - 34) + re(PX - 210, T + 14, 420, 20) + re(PX - 104, T + 2, 208, 12, INK, 3) + re(PX - 150, T + 72, 300, 54, INK, 4);
  return boden(470, 1450) + re(470, decke - 34, 980, 34) + lin(`M560 ${decke - 34}V60M1360 ${decke - 34}V60`, 4) + (f < 51 ? "" : erster) + herd + wer(f, 1, k) + (f < 51 ? erster : "") + klein + gross + (f >= 171 && f < 200 ? haken(PX + 210, PY - 150, pop(f, 174)) : "");
});

/* ---- 562 Verordnung in der Nudelmaschine --------------------------------- */
const strang = (d, b = 13) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${b - 7}" stroke-linecap="round" stroke-linejoin="round"/>`;
const gabel = (a, b, l = 150) => { const w = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, d = Math.hypot(b[0] - a[0], b[1] - a[1]); return um(a[0], a[1], w, `${re(d - l, -4, l - 26, 8, WEISS, 4)}<path d="M${r1(d - 26)} -12H${r1(d)}M${r1(d - 26)} 0H${r1(d)}M${r1(d - 26)} 12H${r1(d)}M${r1(d - 26)} -12V12"${st(4)}/>`); };
const nudel = effekt(280, f => {
  const X = 850, MX = 1112, MO = T - 262, dreht = f < 160 ? f / 160 : 1, w = -Math.PI / 2 + PI2 * 7 * weich(dreht), laeuft = f > 12 && f < 152, ruckelt = laeuft ? 2 * Math.sin(f * 1.5) : 0;
  const kx = MX - 118, ky = T - 168, kurbel = [kx + 28 * Math.cos(w), ky + 28 * Math.sin(w)], sinkt = 236 * sanft(f, 12, 140), fuellt = sanft(f, 40, 118);
  const band = `<g clip-path="url(#p59m)">${um(MX + ruckelt, MO - 128 + sinkt, 0, `${re(-62, -76, 124, 236)}${re(-62, -76, 26, 236, GRAU, 4)}<text x="14" y="42" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="104">§</text>`)}</g>`;
  const maschine = um(MX + ruckelt, T, 0, `${fl("M-78 -262H78L58 -216H-58Z")}${re(-92, -218, 184, 206, INK)}<path d="M-84 -92H84M-84 -204H84" fill="none" stroke="${WEISS}" stroke-width="3"/>${re(-74, -12, 34, 12)}${re(40, -12, 34, 12)}${kr(56, -178, 13, WEISS, 4)}${re(-70, -150, 140, 20, WEISS, 3)}`);
  const kb = `${re(kx - 2, ky - 9, 30, 18, WEISS, 4)}${lin(`M${kx} ${ky}L${P(...kurbel)}`, 11)}${kr(kx, ky, 8, INK, 3)}${kr(kurbel[0], kurbel[1], 13, WEISS, 4.5)}`;
  /* Sechs Streifen hängen vorn aus dem Schlitz in die Schüssel; der Haufen darin wächst */
  const lang = sanft(f, 26, 30), ab = sanft(f, 146, 16), haengen = Array.from({ length: 6 }, (_, i) => { const x0 = MX - 52 + i * 21, y0 = T - 138, y1 = mische(y0, T - 74 - 40 * fuellt, klemme(lang * 1.4 - (i % 3) * .2, 0, 1)), y2 = mische(y0, y1, ab); return y1 - y2 < 4 ? "" : strang(`M${P(x0, y2)}Q${P(x0 + 7 * Math.sin(f * .3 + i), (y2 + y1) / 2)} ${P(x0 + 3 * Math.sin(i * 2), y1)}`); }).join("");
  const haufen = fuellt < .04 ? "" : um(MX, T - 58, 0, `<path d="M-92 14Q-88 -34 -40 -44Q0 -60 40 -44Q88 -34 92 14Z"${st(5, WEISS)}/>` + [[-62, -4], [-20, -14], [24, -14], [64, -4], [-40, 6], [2, 4], [44, 6]].map(([x, y], i) => `<path d="M${x - 22} ${y + 10}Q${x - 14} ${y - 20} ${x + 4} ${y - 16}T${x + 22} ${y + 10}"${st(3.5)}/>`).join(""), `1 ${(.2 + .8 * fuellt).toFixed(3)}`);
  /* Probieren */
  const nimmt = sanft(f, 168, 16), hebt = sanft(f, 192, 22), zurueck = sanft(f, 238, 16), weg = anteil(f, 214, 20), m = mund(X), ruhe = [X + 100, T - 8];
  const g1 = [MX - 116, T - 104], g2 = [X + 104, m[1] + 70], ga = f < 190 ? [mische(ruhe[0], g1[0], nimmt), mische(ruhe[1] - 20, g1[1], nimmt)] : [mische(mische(g1[0], g2[0], hebt), X + 106, zurueck), mische(mische(g1[1], g2[1], hebt), T - 62, zurueck)];
  const s1 = [MX - 50, T - 92], s2 = [m[0] + 18, m[1] + 6], sp = f < 190 ? [mische(ga[0] + 40, s1[0], nimmt), mische(ga[1] - 60, s1[1], nimmt)] : [mische(mische(s1[0], s2[0], hebt), X + 88, zurueck), mische(mische(s1[1], s2[1], hebt) - 30 * Math.sin(Math.PI * hebt), T - 176, zurueck)];
  const ding = f >= 168 ? gabel(ga, sp) : "", faden = f >= 192 && weg < 1 ? [-7, 6].map((d, i) => strang(`M${P(sp[0] + d, sp[1])}Q${P(sp[0] + d + 10 * Math.sin(f * .35 + i), sp[1] + 60 * (1 - weg))} ${P(sp[0] + d + 14 * Math.sin(f * .35 + i - .6), sp[1] + (120 - 22 * i) * (1 - weg))}`)).join("") : "";
  let k = { x: X, wer: "p59-brille", blick: 0, arme: [{ zu: [X - 98, T - 8] }, { zu: kurbel }], seh: f < 160 ? [.7, -.1] : f < 214 ? [.5, .4] : [0, 0], brauen: f < 160 ? "gerade" : "hoch", mund: f < 160 ? "gepresst" : f < 208 ? "ruhig" : f < 236 ? "o" : "lachen" };
  if (f >= 156 && f < 168) k = MENSCH.misch(k, { ...k, arme: [k.arme[0], { zu: [ruhe[0], ruhe[1] - 20] }] }, sanft(f, 156, 11));
  if (f >= 168) k.arme = [k.arme[0], { zu: ga, haelt: true }];
  if (f >= 236) { k = { ...k, ...froh, kopf: { neig: 4 * Math.sin((f - 236) * .16) } }; k.arme[0] = { von: { zu: [X - 98, T - 8] }, nach: { winkel: [138 + 10 * Math.sin(f * .22), 18], hand: "offen" }, t: sanft(f, 238, 14) }; }
  return `<defs><clipPath id="p59m"><rect x="0" y="-400" width="${W}" height="${400 + MO + 6}"/></clipPath></defs>` + regal(ruckelt * .8) + boden() + wer(f, 2, { ...k, ding }) + tresen() + band + maschine + kb + haengen + haufen + schuessel(MX, T, 214, 74) + (f >= 168 ? ding : "") + faden + haende(k, [1]);
});
/* Hände, die etwas vor dem Tresen halten: Unterarm und Faust noch einmal über dem Ding */
function haende(k, seiten) {
  const s = MENSCH.stelle({ y: B, g: G, strich: 4.3, ...k, ding: "@@" });
  return seiten.map(i => { const h = s.haende[i], e = s.ellbogen[i], w = Math.atan2(h[1] - e[1], h[0] - e[0]) * 180 / Math.PI; return um(h[0], h[1], w, `<path d="M-20 -17H2Q21 -18 21 0Q21 18 2 18H-20"${st(5, WEISS)}/><path d="M-6 -17Q6 -27 13 -14"${st(5, WEISS)}/>`); }).join("");
}

/* ---- 563 Dreimal gesalzen ------------------------------------------------- */
const salzer = (x, y, w) => um(x, y, w, `${fl("M-22 48V-24Q-22 -48 0 -48Q22 -48 22 -24V48Z", WEISS, 4.5)}${lin("M-22 -20H22", 3)}${[-9, 0, 9].map(q => kr(q, -34, 1.6, INK, 1)).join("")}`);
/* Wege hinter dem Tresen: Liste aus { ab, von, bis }; dazwischen steht die Person und sieht nach vorn */
function wege(f, l) {
  const o = { y: B, g: G, takt: 9, schritt: 24 }, steh = (x, blick = 0) => ({ x, y: B, g: G, blick, arme: [{ winkel: [7, 14] }, { winkel: [7, 14] }] });
  let k = steh(l[0].von);
  for (const w of l) {
    const q = t => MENSCH.gang(t, { ...o, ...w }), dauer = q(0).dauer, e = w.ab + dauer; w.an = e;
    if (f >= w.ab - 7 && f < w.ab) k = MENSCH.wechsel(steh(w.von), q(w.ab), (f - w.ab + 7) / 7);
    else if (f >= w.ab && f < e) k = q(f);
    else if (f >= e && f < e + 9) k = MENSCH.wechsel(q(e), steh(w.bis), (f - e) / 9);
    else if (f >= e + 9) k = steh(w.bis);
  }
  return k;
}
/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
/* Fassungen eines Motivs, das aus einem Baustein mit fertigem Ablauf entsteht: mach(v) liefert je Fassung ein eigenes Motiv; ohne Angabe gilt die erste */
const fassungen = (varianten, mach) => { const F = Object.fromEntries(Object.keys(varianten).map(v => [v, mach(v)])), erste = Object.values(F)[0]; return { n: erste.n, varianten, baue(el, v) { this.e = Object.create(F[v] || erste); this.e.baue(el); }, zeige(f) { this.e.zeige(f); } }; };
const GESALZEN = { dienste: ["A", "B", "C"], dienst: "DIENST", rezept: "REZEPT" };
/* Salzfass mit Aufschrift und das Rezept an der Wand: drei Zutaten, das Salz ist durchgestrichen */
const dienstfass = (x, y, w, t) => um(x, y, w, `${fl("M-56 48V-30Q-56 -56 -30 -56H30Q56 -56 56 -30V48Z", WEISS, 4.5)}${[-16, 0, 16].map(q => kr(q, -44, 2.4, INK, 1)).join("")}${lin("M-56 -30H56", 3)}${wort(GESALZEN.dienst, 0, -10, 28)}${wort(t, 0, 26, 38)}`);
const rezeptblatt = (x, y) => um(x, y, -2, `${re(-104, -150, 208, 300)}${kr(0, -136, 6, INK, 1)}${wort(GESALZEN.rezept, 0, -98, 36)}${lin("M-80 -72H80", 3.5)}${[-40, 4].map((v, i) => `${kr(-62, v, 7, INK, 1)}${lin(`M-38 ${v}H${i ? 44 : 76}`, 6)}`).join("")}${um(-6, 82, 0, fl("M-22 48V-24Q-22 -48 0 -48Q22 -48 22 -24V48Z", WEISS, 4.5) + lin("M-22 -20H22", 3), .92)}${lin("M-62 122L52 40", 9)}`);
const gesalzen = { ...fassungen({ ohne: "Ein Salzfass, keine Absprache", dienste: "Drei Salzfässer mit Aufschrift, ein Rezept ohne Salz" }, art => effekt(300, f => {
  const drei = art === "dienste";
  const PX = 960, SX = 1132, salz = [4, 72, 140], stark = sanft(f, 12, 18) + sanft(f, 80, 18) + sanft(f, 148, 18), an = salz.findIndex(a => f >= a - 4 && f < a + 36);
  const nimmt = an < 0 ? 0 : sanft(f, salz[an], 9) * (1 - sanft(f, salz[an] + 26, 9)), sx = mische(SX, PX + 118, nimmt), sy = mische(T - 48, T - 226, nimmt) + (nimmt > .95 ? 11 * Math.sin(f * 1.1) : 0), sw = -128 * nimmt;
  const leute = [["p59-afro", 1, [{ ab: 48, von: 960, bis: 1760 }, { ab: 158, von: 1760, bis: 1320 }]], ["p59-schnauzer", 2, [{ ab: 0, von: 160, bis: 960 }, { ab: 116, von: 960, bis: 160 }, { ab: 176, von: 160, bis: 600 }]], ["p59-dutt", 3, [{ ab: 60, von: 1760, bis: 960 }]]];
  leute[1][2][0].ab = 68 - 9 - MENSCH.gang(0, { von: 160, bis: 960, y: B, g: G, takt: 9, schritt: 24 }).dauer; leute[2][2][0].ab = leute[1][2][0].ab + 68;
  // Fassung dienste: jede Person bringt ihr eigenes Fass mit und trägt es wieder fort; die erste und die dritte salzen von rechts, die zweite von links
  const ort = [], nimm = drei ? leute.map(([, , w], i) => { const k = wege(f, w), v = sanft(f, salz[i], 9) * (1 - sanft(f, salz[i] + 26, 9)), s = i === 1 ? -1 : 1, geht = Math.abs(k.x - PX) > 2, ende = i < 2 && f > w[w.length - 1].ab, an_ = i ? 1 - sanft(Math.abs(k.x - PX), 0, 120) : 1 - sanft(Math.abs(k.x - PX), 0, 120), hx = k.x + s * 96, ziel = [1452, 452, 0][i], ab = ende ? sanft(f, w[w.length - 1].ab + 26, 20) : 0; const x0 = mische(hx, PX + s * 176, an_), y0 = mische(T - 116, T - 48, an_); ort[i] = [mische(mische(x0, PX + s * 158, v), ziel, ab), mische(mische(y0, T - 236, v), T - 48, ab) + (v > .95 ? 11 * Math.sin(f * 1.1) : 0), -128 * s * v, v, k.x]; return v; }) : null;
  const essen = 214, bilder = leute.map(([name, saat, w], i) => {
    let k = wege(f, w); const x = [1320, 600, 960][i], s = [-1, 1, 1][i], seite = s > 0 ? 1 : 0, ruhe = { winkel: [7, 14] };
    let lo = "";
    if (drei && i !== an && f < 200) { const [x_, y_, , , kx] = ort[i], s_ = i === 1 ? 1 : 0, nah = 1 - sanft(Math.abs(Math.abs(x_ - kx) - 96), 10, 40); if (nah > .02) k = { ...k, arme: k.arme.map((a, n) => n === (i === 1 ? 0 : 1) ? { von: a, nach: { zu: [x_ - (s_ ? -30 : 30), y_ + 20], haelt: true }, t: nah } : a) }; }
    if (drei && an === i) { const [x_, y_, , v_] = ort[i], q = i === 1 ? 0 : 1, sq = q ? 1 : -1, v = sanft(f, salz[i] - 4, 5) * (1 - sanft(f, salz[i] + 33, 4)), A = { zu: [x_ - sq * 30 * (1 - v_) + sq * 34 * v_, y_ + 14], haelt: true }; k = { ...k, blick: 0, seh: [sq * .4, .6], mund: "schmunzeln", arme: [0, 1].map(n => n === q ? { von: ruhe, nach: A, t: v } : ruhe) }; }
    if (!drei && an === i) { k = { ...k, blick: 0, arme: [ruhe, { zu: nimmt > 0 ? [sx + 14 * nimmt, sy + 8] : [SX, T - 40], haelt: true }], seh: [.4, .6], mund: "schmunzeln", ding: salzer(sx, sy, sw) }; const v = sanft(f, salz[i] - 4, 5) * (1 - sanft(f, salz[i] + 33, 4)); if (v < 1) k.arme[1] = { von: ruhe, nach: k.arme[1], t: v }; }
    if (f >= 200) { /* alle drei am Topf: Löffel hinein, probieren, das Gesicht zieht sich zusammen */
      const da = sanft(f, 200 + 3 * i, 12), hoch = sanft(f, essen + 8, 16), runter = sanft(f, essen + 48, 14), m = mund(x), t1 = [PX + [70, -70, 16][i], T - 150], h1 = [x + s * [150, 150, 92][i], T - 170 + [0, 0, 30][i]], h2 = [x + s * 84, m[1] + 62], t2 = [m[0] + s * 10, m[1] + 6], h3 = [x + s * 100, T - (drei ? 150 : 60)], t3 = [x + s * 200, T - (drei ? 196 : 96)];
      const mi = (a, b, t, c = 0) => [mische(a[0], b[0], t) + s * c * Math.sin(Math.PI * t), mische(a[1], b[1], t)], ha = mi(mi(h1, h2, hoch, 20), h3, runter, 24), sp = mi(mi(t1, t2, hoch, 20), t3, runter, 24), start = i === 2 ? [x + 110, T - 20] : [x + s * 90, T - 40], ha0 = mi(start, ha, da), sp0 = mi([start[0] + s * 100, start[1] - 40], sp, da);
      k = { ...k, blick: k.blick, arme: [ruhe, ruhe], seh: f < essen + 24 ? [i === 2 ? 0 : s * .7, .5] : [0, 0] };
      if (f >= w[w.length - 1].an + 9) k.blick = 0;
      k.arme[seite] = { von: ruhe, nach: { zu: ha0, haelt: true }, t: sanft(f, 196 + 3 * i, 8) };
      k.ding = loeffel(ha0, sp0, { voll: hoch > 0 && f < essen + 26, vorn: WEISS, gross: .9 }); lo = f < essen + 8 || runter > .5 ? k.ding : "";
      const t = f - essen - 26 - 3 * i; if (t > 0) { const v = Math.exp(-Math.max(t - 26, 0) / 14); k = { ...k, ...(t < 54 ? igitt : { ...sorge, seh: [x === 960 ? .9 : s * .9, .5] }), kopf: { dx: 3.2 * Math.sin(f * 1.2 + i) * v, neig: 4 * Math.sin(f * 1.2 + i + 1) * v } }; }
    }
    return wer(f, saat, { ...k, wer: name });
  });
  const koerner = drei ? (an >= 0 && nimm[an] > .95 ? Array.from({ length: 16 }, (_, j) => { const q = (f / 12 + j / 16) % 1, s = an === 1 ? -1 : 1; return kr(ort[an][0] - s * (74 + 24 * q) + 26 * (zufall(j) - .5), ort[an][1] + 50 + (T - 150 - 22 * stark - ort[an][1] - 40) * q * q, 3, INK, 1); }).join("") : "") : nimmt > .95 ? Array.from({ length: 16 }, (_, j) => { const q = (f / 12 + j / 16) % 1; return kr(sx - 40 - 26 * q + 26 * (zufall(j) - .5), sy + 30 + (T - 150 - 22 * stark - sy - 20) * q * q, 3, INK, 1); }).join("") : "";
  const berg = um(PX, T - 131, 0, `<path d="M-92 4Q-60 -18 -30 -50Q0 -86 32 -48Q62 -18 92 4Z"${st(5, WEISS)}/>${Array.from({ length: 15 }, (_, j) => kr(-66 + 132 * zufall(j + 3), -6 - 34 * zufall(j + 40) * (1 - Math.abs(zufall(j + 3) - .5) * 1.6), 2.2, INK, 1)).join("")}`, `1 ${(.06 + .36 * stark).toFixed(3)}`);
  if (drei) return regal() + rezeptblatt(300, 372) + boden() + bilder.join("") + tresen() + platte(PX) + (stark > .02 ? berg : "") + topf(PX, T - 9, 210, 122) + [2, 0, 1].map(i => dienstfass(ort[i][0], ort[i][1], ort[i][2], GESALZEN.dienste[i])).join("") + koerner;
  return regal() + boden() + bilder.join("") + tresen() + platte(PX) + (stark > .02 ? berg : "") + topf(PX, T - 9, 210, 122) + (an < 0 ? salzer(SX, T - 48, 0) : "") + koerner;
})), TEXTE: GESALZEN };

/* ---- 564 Fertiggericht ----------------------------------------------------- */
const festmahl = `${fl("M-62 44H62L44 58H-44Z", WEISS, 3.5)}${fl("M-46 44Q-50 4 -8 0Q38 -2 46 44Z", WEISS, 3.5)}${fl("M30 14Q56 -22 66 -14Q76 -20 78 -8Q88 -4 78 4Q60 14 46 32Z", WEISS, 3.5)}${lin("M-30 26Q-14 12 4 18", 3)}${[[-58, 34], [-48, 24], [-66, 22]].map(q => kr(...q, 11, GRAU, 3)).join("")}${lin("M-24 -14Q-32 -26 -24 -36T-24 -56M0 -16Q-8 -28 0 -38T0 -58M24 -14Q16 -26 24 -36T24 -56", 3)}`;
const packung = (x, y, w, auf = 0) => um(x, y, w, `${auf > 0 ? fl(`M-84 -112L${r1(-84 - 40 * auf)} ${r1(-112 - 40 * Math.sin(Math.PI * auf * .8))}M84 -112L${r1(84 + 40 * auf)} ${r1(-112 - 40 * Math.sin(Math.PI * auf * .8))}`, "none") : ""}${re(-84, -112, 168, 224)}${re(-84, -112, 168, 46, INK, 4)}<text x="0" y="-80" text-anchor="middle" font-family="Space Mono" font-weight="700" font-size="27" letter-spacing="1.5" fill="${WEISS}">FESTMAHL</text>${um(0, 30, 0, festmahl, .92)}`);
const klecks = (x, y, u, w) => u < .03 ? "" : um(x, y, 0, `<path d="M-58 0Q-66 -20 -40 -26Q-34 -46 -8 -42Q14 -58 32 -36Q58 -34 58 -14Q66 0 50 0Z"${st(5, GRAU)}/>`, `${(u * (1 + .1 * w)).toFixed(3)} ${(u * (1 - .16 * w)).toFixed(3)}`);
const fertig = effekt(290, f => {
  const X = 960, TX = 1000, PX0 = 748, hebt = sanft(f, 32, 18), kippt = sanft(f, 44, 16), zurueck = sanft(f, 96, 22), h = hebt * (1 - zurueck), kp = kippt * (1 - sanft(f, 92, 18)), ruettelt = f > 60 && f < 78 ? 7 * Math.sin(f * 1.4) : 0;
  const px = PX0 + 32 * h, py = T - 112 - 104 * h + ruettelt, pw = 112 * kp, rad = pw * Math.PI / 180, griff = [px + 84 * Math.cos(rad), py + 84 * Math.sin(rad)];
  /* der Klecks: rutscht zögernd aus der Packung, fällt, wackelt nach */
  const oeff = [px + 112 * Math.sin(rad), py - 112 * Math.cos(rad)], faellt = anteil(f, 80, 9), liegt = f >= 89, wack = liegt ? 1.6 * Math.exp(-(f - 89) / 12) * Math.cos((f - 89) * .5) : 0, bisse = sanft(f, 196, 6) + sanft(f, 246, 6);
  const kl = f < 70 ? "" : liegt ? klecks(TX, T - 18, 1 - .26 * bisse, wack) : klecks(mische(oeff[0] + 10, TX, faellt), mische(oeff[1] + 34, T - 18, faellt * faellt), .3 + .7 * sanft(f, 70, 10), -1.2 * faellt);
  /* Essen: Gabel rechts, der Blick bleibt auf der Packung */
  const m = mund(X), b1 = f < 190 ? sanft(f, 160, 18) : 1, gang = t0 => { const q = f - t0; return q < 0 ? 0 : q < 18 ? weich(q / 18) : q < 30 ? 1 : 1 - weich((q - 30) / 18); }, hoch = f < 176 ? 0 : f < 226 ? gang(180) : gang(230);
  const tief = { h: [X + 104, T - 96], s: [TX + 26, T - 44] }, oben = { h: [X + 104, m[1] + 58], s: [m[0] + 14, m[1] + 5] }, ga = [mische(tief.h[0], oben.h[0], hoch) + 22 * Math.sin(Math.PI * hoch), mische(tief.h[1], oben.h[1], hoch)], sp = [mische(tief.s[0], oben.s[0], hoch) + 22 * Math.sin(Math.PI * hoch), mische(tief.s[1], oben.s[1], hoch)];
  const laedt = (f > 178 && f < 198) || (f > 228 && f < 248), ding = f >= 160 ? gabel(ga, sp, 170) + (laedt && hoch > .05 ? um(sp[0], sp[1], 0, klecks(-8, 6, .26, 0)) : "") : "";
  const kaut = (f > 200 && f < 226) || f > 250, vorn = [X - 98, T - 8], rechts = [X + 98, T - 8];
  let k = { x: X, wer: "p59-afro", blick: 0, arme: [f < 124 ? { zu: griff, haelt: true } : { von: { zu: griff }, nach: { zu: vorn }, t: sanft(f, 124, 14) }, f < 146 ? { zu: rechts } : f < 160 ? { von: { zu: rechts }, nach: { zu: tief.h }, t: sanft(f, 146, 13) } : { zu: ga, haelt: true }],
    seh: f < 32 ? [-.9, .2] : f < 84 ? [-.4, .4] : f < 132 ? [0, .9] : [-.95, .1], ...(f < 60 ? froh : f < 84 ? { augen: "gross", mund: "klein" } : f < 132 ? { augen: "gross", brauen: "sorge", mund: "runter" } : f < 160 ? { brauen: "hoch", mund: "schief" } : kaut ? { augen: "froh", mund: f % 12 < 6 ? "ruhig" : "schmunzeln" } : { mund: hoch > .7 ? "o" : "laecheln" }), kopf: { neig: f < 32 ? -5 : f < 132 ? 0 : -7 * sanft(f, 132, 14) } };
  k.ding = packung(px, py, pw, sanft(f, 14, 12)) + ding;
  return regal() + boden() + wer(f, 1, k) + tresen() + teller(TX, T, 230) + kl + (f >= 160 && hoch < .4 ? ding + haende(k, [1]) : "");
});

/* ---- 565 Topf unter Druck --------------------------------------------------- */
const note = (x, y, g, art) => um(x, y, 0, art ? `<ellipse cx="-13" cy="0" rx="11" ry="8" transform="rotate(-20 -13 0)"/><ellipse cx="25" cy="-6" rx="11" ry="8" transform="rotate(-20 25 -6)"/><path d="M-4 -2V-46L34 -53V-8" fill="none" stroke="${INK}" stroke-width="4.5"/><path d="M-4 -46L34 -53" stroke="${INK}" stroke-width="11"/>` : `<ellipse cx="0" cy="0" rx="12" ry="9" transform="rotate(-20 0 0)"/><path d="M10 -3V-50Q14 -34 28 -26" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`, g);
const druck = effekt(300, f => {
  const PX = 960, auf = sanft(f, 150, 10), last = sanft(f, 74, 8), e = (.35 + .65 * sanft(f, 0, 60) + .9 * sanft(f, 78, 50)) * (1 - sanft(f, 150, 36)), zitt = q => e * Math.sin(f * 1.9 + q), bauch = 12 * e * (.7 + .3 * Math.sin(f * .5)), lied = f - 164, takt = lied > 0 ? Math.sin(lied * PI2 / 30) * sanft(lied, 0, 20) : 0;
  const b = 96, h = 112, y = T - 9 + 0, dx = 4 * zitt(0), klapp = 5 * Math.abs(zitt(.6)) * (last ? .6 : 1), rot = 2.6 * zitt(1);
  const topfe = um(PX + dx, y, .8 * zitt(2), `${fl(`M${P(-b, -h)}Q${P(-b - bauch, -h / 2)} ${P(-b, 0)}H${b}Q${P(b + bauch, -h / 2)} ${P(b, -h)}Z`)}${fl(`M${P(-b - bauch * .7, -h * .62)}h-30v20h30M${P(b + bauch * .7, -h * .62)}h30v20h-30`)}`);
  const ventil = auf > .02 ? um(52, -34, -62 * auf, `${re(-7, -22, 14, 24, GRUEN, 4)}${re(-6, -34, 44, 13, GRUEN, 4)}`) : um(52, -34, 0, `${re(-7, -22, 14, 24, GRUEN, 4)}${re(-6, -34, 44, 13, GRUEN, 4)}`);
  const deckel = um(PX + dx, y - h - klapp, rot, `${ventil}${fl(`M${P(-b - 10, 0)}Q${P(-b + 6, -42)} 0 -42Q${P(b - 6, -42)} ${P(b + 10, 0)}Z`)}`);
  /* A kommt mit dem Stein, legt ihn auf den Deckel und tritt zurück */
  const AX = 806, q0 = { von: 250, bis: AX, y: B, g: G, takt: 8, schritt: 25, ab: 4 }, gd = MENSCH.gang(0, q0).dauer + 4, hebt = sanft(f, gd, 18), legt = sanft(f, gd + 18, 8), steinY = () => y - h - 40 - 30 - klapp;
  let a = MENSCH.gang(f, q0), stein;
  const fels = (x, yy, w) => um(x, yy, w, `${fl("M-50 30L-56 -4L-34 -30L14 -34L48 -14L54 30Z", GRAU)}${lin("M-34 -30L-14 -6L14 -34M-14 -6L-20 30", 3)}`);
  const los = gd + 26, S0 = [a.x + 96, B - 52 * G], S1 = [PX, y - h - 74 - 40 * (1 - legt)];
  const Sx = f < los ? mische(S0[0], S1[0], hebt) : PX + dx, Sy = f < los ? mische(S0[1], S1[1], hebt) - 26 * Math.sin(Math.PI * hebt) : steinY(), fliegt = f >= 158 ? anteil(f, 158, 40) : 0;
  const haelt = [{ zu: [Sx - 44, Sy + 22], haelt: true }, { zu: [Sx - 34, Sy + 28] }];
  if (f < los) a = { ...a, lehne: (a.lehne || 0) + 14 * hebt, arme: haelt, brauen: "gerade", mund: "gepresst" };
  else {
    const vorher = { x: AX, y: B, g: G, blick: 90, lehne: 14, arme: haelt.map(o => ({ zu: o.zu })), brauen: "gerade", mund: "gepresst" }, stolz = { x: AX, y: B, g: G, blick: 0, arme: [{ winkel: [34, -78] }, { winkel: [34, -78] }], mund: "schmunzeln", seh: [.6, 0] };
    a = MENSCH.wechsel(vorher, stolz, (f - los) / 14);
    const angst = { ...stolz, ...staunt, seh: [1, 0], arme: [{ winkel: [70, 120], hand: "offen" }, { winkel: [70, 120], hand: "offen" }], kopf: { dx: -2 + 1.2 * zitt(3), neig: -5 } };
    if (f >= los + 22) a = MENSCH.misch(stolz, angst, sanft(f, los + 22, 12));
    const tanzt = { ...stolz, ...froh, arme: [{ winkel: [24 + 10 * takt, 60] }, { winkel: [24 - 10 * takt, 60] }], kopf: { neig: 9 * takt }, lehne: 3 * takt };
    if (f >= 178) a = MENSCH.misch(angst, tanzt, sanft(f, 178, 18));
  }
  /* B öffnet das Ventil */
  const BX = 1196, hv = [PX + dx + 82 - 10 * auf, y - h - klapp - 66 - 18 * auf], greift = sanft(f, 128, 16) * (1 - sanft(f, 170, 14));
  let bb = { x: BX, blick: 0, arme: [{ von: { winkel: [7, 14] }, nach: { zu: hv }, t: greift }, { winkel: [7, 14] }], seh: f < 170 ? [-.9, .1] : [0, -.2], ...(f < 122 ? { brauen: "sorge", mund: "welle" } : f < 164 ? { brauen: "gerade", mund: "klein" } : froh), kopf: { neig: 0 } };
  if (f >= 184) bb = MENSCH.misch(bb, { ...bb, arme: [{ winkel: [24 - 10 * takt, 60] }, { winkel: [24 + 10 * takt, 60] }], kopf: { neig: 9 * takt }, lehne: 3 * takt }, sanft(f, 184, 14));
  const VX = PX + 66, VY = y - h - 84, puff = dampf(f - 152, VX + 6, VY, { hoch: 250, takt: 64, zahl: 4, stark: sanft(f, 156, 20) * .8, breit: 16 });
  const noten = lied <= 0 ? "" : Array.from({ length: 6 }, (_, i) => { const t = (lied - i * 20) / 120; if (t < 0) return ""; const u = t % 1; return note(VX - 30 - 150 * u + 50 * Math.sin(u * 7 + i), VY - 40 - 300 * u, Math.min(1, u * 8, (1 - u) * 8) * 1.15, i % 2); }).join("");
  const S = f < los ? "" : fels(Sx, Sy, rot);
  if (f < los) a.ding = fels(Sx, Sy, 0);
  return regal(9 * e * Math.sin(f * .55)) + um(0, 2.5 * zitt(4), 0, boden() + wer(f, 1, { ...a, wer: "p59-schnauzer" }) + (f < los && hebt < .5 ? "" : "") + wer(f, 2, { ...bb, wer: "p59-dutt" }) + tresen() + platte(PX) + topfe + deckel + S + (greift > .6 ? haende({ ...bb, wer: "" }, [0]) : "")) + puff + noten;
});

/* ---- 566 Verhedderte Gabeln ------------------------------------------------ */
const MUSTERB = [WEISS, GRAU, STREIF], brot = (x, y, w, art, g = 1) => um(x, y, w, `${re(-23, -21, 46, 42, MUSTERB[art], 4.5)}${lin("M-23 -9H23", 3)}`, g);
/* Gabel; wird der Weg länger als sie, fährt der Stiel wie ein Fernrohr aus */
const spiess = (a, b, l0 = 262) => { const w = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, d = Math.hypot(b[0] - a[0], b[1] - a[1]), l = Math.max(l0, d + 40), z = l - l0; return um(a[0], a[1], w, `${re(d - l0, -3.5, l0 - 20, 7, WEISS, 3.5)}${z > 2 ? re(d - l0 - z * .5, -5.5, z * .5 + 8, 11, WEISS, 3.5) + re(d - l0 - z, -7.5, z * .5 + 8, 15, WEISS, 3.5) : ""}${re(d - l - 34, -7, 40, 14, INK, 3)}${lin(`M${r1(d - 20)} -8V8M${r1(d - 20)} -8H${r1(d)}M${r1(d - 20)} 8H${r1(d)}`, 4)}`); };
const fondue = effekt(290, f => {
  const X = [610, 960, 1310], namen = ["p59-schnauzer", "p59-afro", "p59-dutt"], s = [1, 1, -1], KY = T - 128, frei = [1, 2, 0], zerr = sanft(f, 50, 10) * (1 - sanft(f, 92, 6)), raus = sanft(f, 94, 16), sieht = f >= 108, gibt = sanft(f, 158, 22), beisst = f >= 184, zurueck = sanft(f, 200, 20);
  const gibtS = [1, 1, -1], leute = X.map((x, i) => {
    const wen = frei[i], art = wen, m = mund(X[wen]), rr = Math.sin(f * .16 + i * 2.1), zug = zerr * Math.sin(f * 1.25 + i * 2);
    /* im Topf rühren, verhaken, herausziehen, ansehen, der richtigen Person hinhalten, zurück */
    const hR = [x + s[i] * [128, 122, 128][i], T - [206, 214, 206][i]], tR = [960 + [-34, 10, 40][i] + 14 * rr, KY + 26];
    const hZ = [hR[0] - s[i] * 14 * zug, hR[1] - 12 * zug], hA = [x + s[i] * [110, 112, 110][i], T - 122], tA = [x + s[i] * [160, 118, 160][i], T - 332];
    const zielT = [m[0] - [0, 0, 0][i] - (X[wen] > x ? 1 : -1) * 26, m[1] + 6], hG = [[x + 128, T - 92], [x + 132, T - 88], [x - 132, T - 74]][i];
    const mi = (a, b, t) => [mische(a[0], b[0], t), mische(a[1], b[1], t)], ha = mi(mi(mi(hZ, hA, raus), hG, gibt), hA, zurueck), sp = mi(mi(mi(tR, tA, raus), zielT, gibt), tA, zurueck);
    if (raus > 0 && raus < 1) sp[1] -= 40 * Math.sin(Math.PI * raus);
    const seite = s[i] > 0 ? 1 : 0, ruhe = { zu: [x - s[i] * 96, T - 8] };
    let k = { x, wer: namen[i], blick: 0, arme: [], seh: f < 94 ? [i === 1 ? 0 : s[i] * .8, .5] : f < 126 ? [s[i] * .8, -.1] : f < 150 ? [i === 1 ? .8 : s[i] * .5, .8] : f < 184 ? [Math.sign(X[wen] - x), 0] : [0, 0] };
    k.arme[seite] = { zu: ha, haelt: true }; k.arme[1 - seite] = ruhe;
    const kaut = f - 188 - 3 * i;
    k = { ...k, ...(f < 50 ? { mund: "laecheln" } : f < 94 ? { augen: "kneifen", mund: "gepresst", kopf: { neig: 3 * zug } } : f < 126 ? { augen: "gross", brauen: "hoch", mund: "klein" } : f < 158 ? { brauen: "skeptisch", mund: "schief" } : kaut < 0 ? { mund: f > 170 ? "o" : "laecheln" } : kaut < 40 ? { augen: "froh", mund: kaut % 12 < 6 ? "ruhig" : "schmunzeln" } : { ...froh, kopf: { neig: 5 * Math.sin(kaut * .16 + i) } }) };
    k.ding = "";
    const gab = spiess(ha, sp) + (raus > .15 && !(beisst && f >= 188) ? brot(sp[0], sp[1], Math.atan2(sp[1] - ha[1], sp[0] - ha[0]) * 180 / Math.PI, art) : "");
    return { figur: wer(f, i, k), gab, hand: haende(k, [seite]) };
  });
  const kessel = `${re(960 - 58, T - 9 - 12, 116, 12, INK, 3)}${lin(`M${960 - 78} ${T - 6}L${960 - 66} ${KY + 78}M${960 + 78} ${T - 6}L${960 + 66} ${KY + 78}`, 8)}<path d="M-9 0Q-14 -14 0 -26Q14 -14 9 0Z" transform="translate(960 ${T - 21}) scale(${(1 + .12 * Math.sin(f * .7)).toFixed(3)})"${st(4, WEISS)}/>${fl(`M${P(960 - 112, KY)}H${960 + 112}Q${P(960 + 104, KY + 74)} ${P(960 + 52, KY + 78)}H${960 - 52}Q${P(960 - 104, KY + 74)} ${P(960 - 112, KY)}Z`)}${lin(`M${960 - 106} ${KY + 14}H${960 + 106}`, 3)}`;
  /* wessen Brot welches ist, zeigt der Teller vor jeder Person */
  const T3 = [560, 1160, 1372].map((x, i) => teller(x, T, 150) + brot(x - 26, T - 40, 0, i, .9) + brot(x + 26, T - 40, 0, i, .9)).join("");
  const im = raus < .3, gabeln = leute.map(l => l.gab), haendeV = leute[0].hand + leute[2].hand;   // die mittlere Person steht hinter dem Kessel, also auch ihre Hand
  const tropf = f >= 96 && f < 130 ? leute.map((l, i) => { const t = anteil(f, 104 + 5 * i, 16); return t > 0 && t < 1 ? `<path d="M0 -12Q9 2 0 8Q-9 2 0 -12Z" transform="translate(${X[i] + s[i] * [160, 118, 160][i]} ${r1(T - 300 + 210 * t * t)})"${st(3, WEISS)}/>` : ""; }).join("") : "";
  return regal() + boden() + leute.map(l => l.figur).join("") + tresen() + (im ? gabeln.join("") : gabeln[1]) + leute[1].hand + kessel + T3 + (im ? "" : gabeln[0] + gabeln[2]) + haendeV + tropf;
});

/* ---- 567 Menü aus Resten ----------------------------------------------------- */
const moehre = um(0, 0, 0, `${fl("M-40 -10Q-6 -26 26 -8Q46 4 44 16Q36 20 26 10Q0 -2 -36 8Z", WEISS, 4)}${lin("M-14 -14L-10 -4M8 -14L10 -4", 3)}${lin("M-40 -4Q-54 -6 -58 4M-40 0Q-52 4 -52 12", 3.5)}`);
const kaese = `${fl("M-38 14L-34 -10L36 -22L40 14Z", WEISS, 4)}${kr(-10, 2, 6, GRAU, 3)}${kr(16, -6, 5, GRAU, 3)}${kr(24, 7, 4, GRAU, 3)}`, kante = `${fl("M-34 16V-8Q-34 -24 -18 -24H8Q4 -14 14 -10Q10 0 22 2Q18 10 24 16Z", WEISS, 4)}${lin("M-22 -10H-8M-16 2H0", 3)}`;
const RESTE = [moehre, kaese, kante];
const haube = (x, y, w = 0, g = 1) => um(x, y, w, `${fl("M-118 0Q-118 -128 0 -128Q118 -128 118 0Z")}${fl("M-128 0H128V12H-128Z")}${kr(0, -140, 13)}${lin("M-88 -26Q-82 -78 -44 -98", 3.5)}`, g);
const gericht = (x, y, blattG) => um(x, y, 0, `${fl("M-66 0Q-70 -26 -44 -30H44Q70 -26 66 0Z", GRAU, 4)}${fl("M-46 -30Q-46 -56 -24 -58H24Q46 -56 46 -30Z", WEISS, 4)}${lin("M-34 -44Q-22 -52 -10 -44T14 -44T36 -44", 3)}${um(0, -76, -24, moehre, .62)}${um(8, -74, 32, kaese, .42)}${lin("M-96 -4Q-84 -14 -74 -4M74 -4Q84 -14 96 -4", 3.5)}${um(4, -82, 0, `<path d="M0 0Q-34 -14 -30 -52Q10 -46 0 0Z"${st(4, GRUEN)}/>${lin("M0 0Q-10 -24 -22 -40", 3)}`, Math.max(.86 * blattG, .01))}`, .84);
const reste = effekt(270, f => {
  const FX = 330, FB = 270, FH = 600, KX = 712, ab = [16, 40, 64], fach = [B - 430, B - 268, B - 106], n = ab.filter(a => f >= a + 20).length;
  const TX = 1090, los = 92, g0 = { von: KX, bis: TX, y: B, g: G, takt: 8, schritt: 24, ab: los }, an = los + MENSCH.gang(0, g0).dauer;
  const dreh = f >= los - 9 ? (f - los + 9) / 9 : 0, PH = B - 47 * G;
  let k, px, py = PH, ding = "", i = ab.findIndex(a => f >= a - 6 && f < a + 20), inHand = -1, hand = null;
  const vorKuehl = { x: KX, y: B, g: G, blick: 270, lehne: 5, seh: [0, .3], mund: "klein", brauen: "sorge", arme: [{ zu: [KX - 92, PH + 4], haelt: true }, { winkel: [16, 22] }] };
  if (f < los - 9) {
    k = { ...vorKuehl }; px = KX - 118;
    if (i >= 0) {
      const hin = sanft(f, ab[i] - 6, 11), her = sanft(f, ab[i] + 6, 14), von = [FX + FB - 62, fach[i] - 16], nach = [px - 34 + 34 * i, PH - 26 - 6 * i], ruhe = [KX - 40, B - 34 * G];
      hand = f < ab[i] + 6 ? [mische(ruhe[0], von[0] + 34, hin), mische(ruhe[1], von[1], hin)] : [mische(von[0] + 34, nach[0] + 34, her), mische(von[1], nach[1], her) - 26 * Math.sin(Math.PI * her)];
      inHand = f >= ab[i] + 5 ? i : -1; const tief = i === 2 ? 1 : i === 1 ? .45 : 0, q = tief * hin * (1 - her);
      k.lehne = 5 + 26 * q + 6 * hin * (1 - her); k.kruemme = 16 * q; k.arme = [k.arme[0], { zu: hand }];
    } else if (n) { k.arme = [k.arme[0], { zu: [KX - 40, B - 34 * G] }]; if (n === 3) k.arme[1] = { von: { zu: [px + 68, PH - 38] }, nach: { zu: [KX - 40, B - 34 * G] }, t: sanft(f, 84, 1) }; }
    else k.arme = [k.arme[0], { zu: [KX - 40, B - 34 * G] }];
  } else {
    const trag = q => ({ ...q, arme: [{ zu: [q.x + (Math.sin((q.blick || 0) * Math.PI / 180) * 92), PH + 4], haelt: true }, { zu: [q.x + (Math.sin((q.blick || 0) * Math.PI / 180) * 84), PH + 6] }] });
    if (f < los) { const bl = mische(270, 450, weich(dreh)); k = { ...MENSCH.wechsel({ ...vorKuehl, blick: 270 }, { g: G, ...MENSCH.gang(los, g0) }, dreh), blick: bl }; k = trag(k); }
    else if (f < an) k = trag({ g: G, ...MENSCH.gang(f, g0) });
    else k = { x: TX, y: B, g: G, blick: 90 * (1 - sanft(f, an, 10)) };
    px = k.x + 118 * Math.sin((k.blick || 0) * Math.PI / 180);
  }
  const setzt = sanft(f, an + 4, 10), amTisch = f >= an + 14;
  if (f >= an) { px = TX + 118 * Math.sin(k.blick * Math.PI / 180); py = mische(PH, T - 1, setzt); const h = [{ zu: [px - 96, py - 16] }, { zu: [px + 96, py - 16] }]; k.arme = [{ von: { zu: [TX + 92, PH + 4] }, nach: h[0], t: sanft(f, an, 10) }, { von: { zu: [TX + 84, PH + 6] }, nach: h[1], t: sanft(f, an, 10) }]; k.seh = [0, .8]; }
  /* Haube: steht rechts, wird übergestülpt, dreht sich mit einem Schwung, geht wieder hoch */
  const HX = 1372, t0 = an + 18, nimmt = sanft(f, t0, 10), her = sanft(f, t0 + 10, 18), drueckt = f - t0 - 30, auf = sanft(f, t0 + 62, 16), ab2 = sanft(f, t0 + 84, 18), zu = f >= t0 + 28;
  const hub = 172 * Math.sin(Math.PI * Math.min(her, 1)) , hx = mische(mische(HX, TX, her), HX - 76, auf * 1), hy = T - 12 - (zu ? 0 : hub) - 20 * her * (zu ? 1 : 0) - 150 * auf + 170 * ab2 * 0, knopf = [hx, hy - 146];
  const wackelt = drueckt > 0 && drueckt < 32 ? 5 * Math.sin(drueckt * .8) * Math.sin(Math.PI * drueckt / 32) : 0;
  if (f >= t0) { const r0 = { zu: [TX + 96, T - 17] }, v = Math.min(nimmt, 1), griff = [Math.min(knopf[0] - 4, TX + 206), knopf[1] + (knopf[0] - 4 > TX + 206 ? 0 : 0)]; k.arme = [{ von: { zu: [TX - 96, T - 17] }, nach: { winkel: [18, 30] }, t: nimmt }, { von: r0, nach: { zu: knopf }, t: v }]; k.huefte = [6 * nimmt * (1 - her), 0]; k.lehne = 5 * nimmt * (1 - her); k.seh = f < t0 + 28 ? [.7, .1] : f < t0 + 62 ? [0, .5] : [0, .6]; k.mund = f < t0 + 62 ? "schmunzeln" : "lachen"; if (f >= t0 + 66) { k = { ...k, ...froh }; k.arme[0] = { von: { winkel: [18, 30] }, nach: { winkel: [120 + 10 * Math.sin(f * .2), 20], hand: "offen" }, t: sanft(f, t0 + 66, 14) }; } }
  k.wer = "p59-koch"; k.lid = MENSCH.lid(f, 1);
  const liegen = (x, y) => RESTE.map((s, j) => j < n ? um(x - 34 + 34 * j, y - 26 - 6 * j, [-8, 6, 4][j], s, .9) : "").join(""), tell = (x, y) => (f < t0 + 40 ? liegen(x, y - 8) : gericht(x, y - 18, pop(f, t0 + 74, 14))) + teller(x, y, 240);
  /* Kühlschrank offen, von vorn: Tür links aufgeklappt, drei Fächer */
  const innen = re(FX, B - FH, FB, FH) + re(FX + 18, B - FH + 18, FB - 36, FH - 50, WEISS, 3.5) + fach.map(y => lin(`M${FX + 18} ${y}H${FX + FB - 18}`, 4)).join("") + lin(`M${FX + 34} ${B - FH + 48}h46M${FX + 34} ${B - FH + 62}h30`, 3) + fl(`M${FX} ${B - FH}L${FX - 120} ${B - FH + 26}V${B + 22}L${FX} ${B}Z`) + lin(`M${FX - 104} ${B - 330}V${B - 220}`, 7);
  const drin = RESTE.map((s, j) => (f < ab[j] + 5 ? um(FX + FB - 62, fach[j] - 17, 0, s, .9) : "")).join(""), licht = [0, 1, 2].map(j => lin(`M${FX + 60 + 74 * j} ${B - FH + 84}v14`, 3)).join("");
  const traegt = f < t0 && !amTisch, stueck = inHand >= 0 ? um(hand[0] - 34, hand[1], 0, RESTE[inHand], .9) : "";
  k.ding = (traegt && f < an ? tell(px, py) : "") + stueck;
  return re(700, 254, 800, 14, WEISS, 3.5) .replace(/^.*$/, "") + regal(0, 760, 1500) + boden(180, 1640) + innen + drin + (f >= an ? "" : "") + MENSCH.zeichne({ strich: 4.3, y: B, g: G, ...k }) + tresen(860, 1540, 3) + (f >= an ? tell(px, py) : "") + haube(hx, hy, wackelt + 26 * auf) + (f >= t0 + 3 ? haende(k, [1]) : "");
});

/* ---- 568 Zu früh geöffnet ----------------------------------------------------- */
const auflauf = (x, y, hoch, f) => { const b = 78, h = 62, t = Math.max(hoch, -.25), o = 108 * t; return um(x, y, 0, `${fl(`M${P(-b + 4, -h)}${t > 0 ? `V${r1(-h - o * .72)}Q${P(-b - 6, -h - o)} ${P(-b * .55, -h - o - 6)}Q${P(-20, -h - o - 22 * t)} ${P(10, -h - o - 8)}Q${P(b * .7, -h - o - 18 * t)} ${P(b - 2, -h - o * .82)}Q${P(b + 8, -h - o * .5)} ${P(b - 4, -h)}` : `Q${P(-20, -h - 58 * t)} ${P(0, -h - 40 * t)}Q${P(30, -h - 60 * t)} ${P(b - 4, -h)}`}Z`, GRAU, 4.5)}${re(-b, -h, 2 * b, h, WEISS, 4.5)}${[-52, -26, 0, 26, 52].map(q => lin(`M${q} -${h - 10}V-10`, 3)).join("")}`); };
const souffle = effekt(300, f => {
  const OX = 1130, OB = 380, OH = 470, zwei = f >= 128, w1 = .8 * sanft(f, 0, 54), sinkt = sanft(f, 70, 28), w2 = 1.12 * sanft(f, 150, 118) + .34 * sanft(f, 266, 14), hoch = zwei ? w2 : mische(w1, .1, sinkt) + (f > 70 && f < 100 ? .03 * Math.sin(f) : 0);
  const auf = zwei ? sanft(f, 262, 12) : sanft(f, 56, 12) * (1 - sanft(f, 112, 12)), fertigL = f >= 254, FX0 = OX - OB / 2 + 44, FY = B - OH + 130, FBr = OB - 88, FHo = 268;
  /* Ofen von vorn; die Klappe geht nach unten auf und liegt dann als schmaler Streifen davor */
  const klappeH = mische(FHo, 26, auf), herd = re(OX - OB / 2, B - OH, OB, OH) + re(OX - OB / 2, B - OH, OB, 70) + [0, 1, 2].map(i => um(OX - 120 + 58 * i, B - OH + 35, 40 * i + (i === 1 ? 60 * sanft(f, 0, 1) : 0), kr(0, 0, 17, WEISS, 4) + lin("M0 0V-12", 4))).join("") + kr(OX + 126, B - OH + 35, 15, fertigL ? GRUEN : WEISS, 4.5) + re(OX - 150, B - 34, 300, 0.01, WEISS, 3);
  const raum = re(FX0, FY, FBr, FHo, INK, 4) + `<path d="M${FX0 + 6} ${FY + FHo - 46}H${FX0 + FBr - 6}" stroke="${WEISS}" stroke-width="3.5"/>`, form = auflauf(OX, FY + FHo - 48, hoch, f);
  const tuer = `${re(FX0 - 16, FY + FHo - klappeH, FBr + 32, klappeH + 10)}${auf < .9 ? re(FX0 + 14, FY + FHo - klappeH + 40 * (1 - auf), FBr - 28, Math.max(klappeH - 78 * (1 - auf) - 10 * auf, 2), "none", 4) : ""}${re(FX0 + 30, FY + FHo - klappeH + 10 * (1 - auf) + 4 * auf, FBr - 60, 13 - 3 * auf, WEISS, 4)}`;
  const fenster = auf < .02, X = 800, SX = 640, SY = B - 27 * G, unruhig = Math.sin(f * .42);
  /* erste Runde: ungeduldig vor dem Ofen, Griff an die Klappe; zweite: auf den eigenen Händen sitzen */
  const griffY = FY + FHo - klappeH + 14, HANDX = FX0 + 34;
  let k;
  const q0 = { x: X, y: B, g: G, blick: 90, seh: [.4, .5] };
  if (f < 128) {
    const greift = sanft(f, 38, 14) * (1 - sanft(f, 66, 10)), schliesst = sanft(f, 104, 9) * (1 - sanft(f, 124, 4)), g2 = Math.max(greift, schliesst), tief = weich(g2) * (.35 + .65 * auf), hz = [HANDX, griffY];
    const hae = f >= 70 && f < 104, seuf = sanft(f, 74, 18) * (1 - sanft(f, 100, 8));
    k = { ...q0, lehne: 4 + 26 * tief + 10 * seuf, kruemme: 22 * tief + 18 * seuf, kopf: { neig: 10 * seuf + (f < 38 ? 4 * unruhig : 0) }, arme: [{ von: { winkel: [22 + (f < 38 ? 5 * unruhig : 0), 70] }, nach: { zu: hz }, t: g2 }, { winkel: [16, 34 + (f < 38 ? 8 * unruhig : 0)] }], ...(f < 56 ? { mund: "schmunzeln", brauen: "hoch" } : f < 70 ? { augen: "gross", mund: "staunen" } : hae ? { augen: "halb", brauen: "sorge", mund: "runter" } : { mund: "gepresst", brauen: "gerade" }) };
  }
  const HOCKER = `${re(SX - 74, SY + 10, 148, 20)}${lin(`M${SX - 54} ${SY + 30}L${SX - 66} ${B + 2}M${SX + 54} ${SY + 30}L${SX + 66} ${B + 2}M${SX - 58} ${SY + 74}H${SX + 58}`, 6)}`;
  const g1 = { von: X, bis: SX, y: B, g: G, ab: 134, takt: 8, schritt: 20 }, d1 = MENSCH.gang(0, g1).dauer + 134, sitz = sanft(f, d1 + 8, 14);
  if (f >= 128) {
    const start = { ...q0, lehne: 4, arme: [{ winkel: [22, 70] }, { winkel: [16, 34] }] };
    if (f < 134) k = MENSCH.wechsel(start, MENSCH.gang(134, g1), (f - 128) / 6);
    else if (f < d1) k = MENSCH.gang(f, g1);
    else {
      const steht = { x: SX, y: B, g: G, blick: 0, arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }], kopf: {}, lehne: 0 };
      if (f < d1 + 8) k = MENSCH.wechsel(MENSCH.gang(d1, g1), steht, (f - d1) / 8);
      else {
        const t = f - d1 - 24, zapp = t > 0 ? sanft(t, 0, 20) * (1 - sanft(f, 250, 6)) : 0, hub = 3 * Math.abs(Math.sin(f * .36)) * zapp, neig = 5 * Math.sin(f * .36) * zapp;
        k = { ...steht, sitz: [SX, mische(B - 26 * G + 8 * G, SY + 8, sitz) - hub], beineVorn: true, beine: [0, 1].map(i => ({ fuss: [SX + (i ? 8.6 : -8.6) * G, B - (Math.sin(f * .5 + i * Math.PI) > .5 ? 5 * zapp : 0)] })), lehne: neig, kopf: { neig: -neig * .6 }, arme: [0, 1].map(i => ({ von: { winkel: [8, 14] }, nach: { zu: [SX + (i ? 44 : -44), SY + 2], lage: "hinten" }, t: sanft(f, d1 + 8, 12) })), seh: [t % 60 < 44 ? .95 : 0, .1], ...(t < 0 ? { mund: "ruhig" } : f < 254 ? { mund: "gepresst", brauen: t % 60 < 44 ? "sorge" : "gerade" } : froh) };
        if (f >= 262) k = MENSCH.misch(k, { ...k, arme: MENSCH.freude(f).arme, kopf: MENSCH.freude(f).kopf, lehne: 0 }, sanft(f, 262, 12));
      }
    }
  }
  const seufzer = f >= 78 && f < 112 ? (() => { const t = anteil(f, 78, 32); return NATUR.wolke(OX + 10 + 20 * t, FY + 40 - 170 * t, 96 * Math.sin(Math.PI * Math.min(t * 1.05, 1)) + 1, { form: 1, strich: 3.5 }); })() : "";
  const uhr = kr(SX + 10, 330, 56, WEISS, 4) + um(SX + 10, 330, zwei ? f * 14 : f * 6, lin("M0 0V-40", 4)) + um(SX + 10, 330, zwei ? 60 + f * 1.2 : f * .5, lin("M0 0V-26", 6));
  const glanz = fertigL && f >= 272 ? [-62, -30, 0, 30, 62].map(w => um(OX, FY + FHo - 150, w, lin(`M0 -196V${-196 - 34 * pop(f, 272, 12)}`, 4))).join("") : "";
  const blickfenster = fenster ? `<g clip-path="url(#p59o)">${raum}${form}</g>` : "";
  return `<defs><clipPath id="p59o"><rect x="${FX0 + 14}" y="${FY + 40}" width="${FBr - 28}" height="${FHo - 78}"/></clipPath></defs>` + boden(400, 1520) + uhr + herd + (fenster ? "" : raum + form) + tuer + (fenster ? blickfenster + re(FX0 + 14, FY + 40, FBr - 28, FHo - 78, "none", 4) : "") + HOCKER + wer(f, 1, { ...k, wer: "p59-zerzaust" }) + seufzer + glanz;
});
Object.assign(EFFEKTE, { p59Vorbereitet: vorbereitet, p59Verkostung: verkostung, p59Geheim: geheim, p59Pfannkuchen: pfannkuchen, p59Nudel: nudel, p59Gesalzen: gesalzen, p59Fertig: fertig, p59Druck: druck, p59Fondue: fondue, p59Reste: reste, p59Souffle: souffle });
}
