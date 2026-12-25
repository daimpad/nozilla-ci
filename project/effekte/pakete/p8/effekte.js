/* Paket 8: Datenschutz. Sieben Entwürfe, Prototyp, nicht Teil des CI.
   Bauweise siehe pipeline/LIESMICH.md, Figurenbilder aus quelle.py und posen.py. */
"use strict";
{
const K = "p8";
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
/* Bild einer Person im Maß g: Kopf und Schultern im Rahmen; leer: nur ein grauer Umriss */
const portrait = (x, y, g, leer, r = WEISS) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g})">${rechteck(-34, -40, 68, 80, r, 5)}${leer ? "" : `<path d="M-26,37V28Q-26,8 0,8T26,28V37Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><circle cy="-10" r="17" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><circle cx="-5" cy="-11" r="2.6"/><circle cx="7" cy="-11" r="2.6"/><path d="M-5,-3q6,5 11,0" fill="none" stroke="${INK}" stroke-width="3"/>`}</g>`;
/* kleine Sinnbilder in 60 × 60 um (x, y): Haus, Telefon, Kuchen (Geburtstag), Uhr, Herz, Brief */
const sinnbild = (art, x, y, g = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g})">${{
  haus: strich("M-26,-2L0,-26L26,-2M-19,-6V24H19V-6M-6,24V6H6V24", 6),
  telefon: rechteck(-15, -27, 30, 54, WEISS, 6) + strich("M-6,18H6", 5),
  kuchen: rechteck(-26, 0, 52, 24, WEISS, 6) + strich("M-26,11l9,6l8,-6l9,6l9,-6l8,6l9,-6M0,0V-16", 5) + `<rect x="-4" y="-28" width="8" height="10"/>`,
  uhr: `<circle r="25" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>` + strich("M0,-15V0L11,8", 5),
  herz: `<path d="M0,24L-24,-2Q-28,-22 -12,-22Q-3,-22 0,-10Q3,-22 12,-22Q28,-22 24,-2Z" fill="${INK}"/>`,
  brief: rechteck(-27, -19, 54, 38, WEISS, 6) + strich("M-27,-19L0,4L27,-19", 5),
  keks: `<circle r="24" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><rect x="-12" y="-10" width="8" height="8"/><rect x="4" y="-14" width="8" height="8"/><rect x="2" y="3" width="8" height="8"/><rect x="-13" y="6" width="7" height="7"/>`
}[art]}</g>`;
/* Akte mit Beinen, Armen und Gesicht. Fuß bei (0, 0), etwa 330 hoch.
   o: { geh: Phase oder null, arme: [Winkel links, rechts] in Grad (0 hängt, 90 waagerecht), innen: SVG im Feld −70…70 × 0…120, augen, maske: null oder Abstand, um den sie verrutscht ist, blick } */
function akte(o = {}) {
  const p = o.geh, bein = (x, q) => { const s = p == null ? 0 : Math.sin(q), h = p == null ? 0 : Math.max(Math.cos(q), 0); return strich(`M${x},-60L${r1(x + 12 * s + (p == null ? 0 : 6))},${r1(-30 - 6 * h)}L${r1(x + 24 * s)},${r1(-6 - 14 * h)}h22`, 13, ' stroke-linejoin="round"'); };
  const arm = (s, w) => { const a = w * Math.PI / 180, x = s * 96, y = -190, e = [x + s * 40 * Math.sin(a * 0.75 + 0.25), y + 40 * Math.cos(a * 0.75 + 0.25)], h = [e[0] + s * 42 * Math.sin(a * 1.12), e[1] + 42 * Math.cos(a * 1.12)]; return strich(`M${x},${y}L${ecken([e])}L${ecken([h])}`, 12, RUND) + `<circle cx="${r1(h[0])}" cy="${r1(h[1])}" r="13" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`; };
  const b = o.blick || 0, mund = { froh: "M-14,-226q14,14 28,0", still: "M-10,-222h20", weh: "M-14,-218q7,-9 14,0t14,0", oh: "" }[o.mund || "froh"];
  const augen = o.zu ? strich("M-38,-256h22M16,-256h22", 6) : `<circle cx="-27" cy="-256" r="${o.gross ? 13 : 0}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><circle cx="27" cy="-256" r="${o.gross ? 13 : 0}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><circle cx="${-27 + 6 * b}" cy="-256" r="6.5"/><circle cx="${27 + 6 * b}" cy="-256" r="6.5"/>`;
  const m = o.maske, maske = m == null ? "" : `<g transform="translate(${r1(m * 0.6)} ${r1(-256 + m)}) rotate(${r1(m * 0.9)})"><path d="M-70,-24Q-34,-32 0,-16Q34,-32 70,-24Q72,16 40,26Q12,28 0,8Q-12,28 -40,26Q-72,16 -70,-24Z"/>${m > 3 ? `<ellipse cx="-30" cy="0" rx="15" ry="10" fill="${WEISS}"/><ellipse cx="30" cy="0" rx="15" ry="10" fill="${WEISS}"/>` : `<ellipse cx="-29" cy="0" rx="17" ry="12" fill="${WEISS}"/><ellipse cx="29" cy="0" rx="17" ry="12" fill="${WEISS}"/><circle cx="${-29 + 7 * b}" r="6.5"/><circle cx="${29 + 7 * b}" r="6.5"/>`}</g>`;
  const [al, ar] = o.arme || [12, 12];
  return bein(-34, (p || 0) + Math.PI) + bein(30, p || 0) + arm(-1, al) + `<path d="M-96,-52V-304H-40L-22,-282H96V-52Z" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + strich("M-96,-282H-22", 5) + (m != null && m <= 3 ? "" : augen) + strich(mund, 6, RUND) + (o.mund === "oh" ? `<ellipse cx="0" cy="-222" rx="8" ry="10"/>` : "") + `<g transform="translate(0 -196)">${o.innen || ""}</g>` + maske + arm(1, ar);
}

/* ---- 64 Haus aus Glas ---- */
const hausGlas = {
  n: 222,
  baue(svg) {
    const s = this.s = 3.5, R = "url(#p8h-r)", P = (...q) => q.map(x => ipw(...x, s)), T = (n, r, l, z = 0) => { const [x, y] = ipw(r, l, z, s); return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s / 4})">${TEILE["p8-" + n].replaceAll("server-raster", "p8h-r")}</g>`; };
    svg.innerHTML = papier("p8h-r") + `<defs><clipPath id="p8h-zu"><rect x="-1200" y="-800" width="2400" height="2400"/></clipPath></defs><g transform="translate(925 215)"></g>`;
    const w = svg.lastElementChild; this.clip = svg.querySelector("#p8h-zu rect");
    const a = [1.4, 1.2], e = [8.4, 6.6], Z = 60, F = 92, ml = (a[1] + e[1]) / 2;          // hintere und vordere Ecke, Wandhöhe, Firsthöhe, First bei l = ml
    const fenster = (art, u, z, b, h) => { const q = art === "l" ? [[u, e[1], z], [u + b, e[1], z], [u + b, e[1], z + h], [u, e[1], z + h]] : [[e[0], u, z], [e[0], u + b, z], [e[0], u + b, z + h], [e[0], u, z + h]]; return flaeche(P(...q), PAPIER, 5) + strich(`M${ecken(P(art === "l" ? [u + b / 2, e[1], z] : [e[0], u + b / 2, z]))}L${ecken(P(art === "l" ? [u + b / 2, e[1], z + h] : [e[0], u + b / 2, z + h]))}M${ecken(P(art === "l" ? [u, e[1], z + h / 2] : [e[0], u, z + h / 2]))}L${ecken(P(art === "l" ? [u + b, e[1], z + h / 2] : [e[0], u + b, z + h / 2]))}`, 4); };
    const tuer = flaeche(P([4.2, e[1], 0], [5.4, e[1], 0], [5.4, e[1], 44], [4.2, e[1], 44]), WEISS, 5) + `<circle cx="${r1(ipw(5.2, e[1], 22, s)[0])}" cy="${r1(ipw(5.2, e[1], 22, s)[1])}" r="5"/>`;
    const wandL = P([a[0], e[1], 0], [e[0], e[1], 0], [e[0], e[1], Z], [a[0], e[1], Z]), giebel = P([e[0], a[1], 0], [e[0], e[1], 0], [e[0], e[1], Z], [e[0], ml, F], [e[0], a[1], Z]);
    const ue = 0.35, dachV = P([a[0] - ue, e[1] + ue, Z - 4], [e[0] + ue, e[1] + ue, Z - 4], [e[0] + ue, ml, F + 3], [a[0] - ue, ml, F + 3]);
    let ziegel = ""; for (let i = 1; i < 5; i++) { const t = i / 5; ziegel += `M${ecken(P([a[0] - ue, mische(e[1] + ue, ml, t), mische(Z - 4, F + 3, t)]))}L${ecken(P([e[0] + ue, mische(e[1] + ue, ml, t), mische(Z - 4, F + 3, t)]))}`; }
    const dachH = P([e[0] + ue, ml, F + 3], [e[0] + ue, a[1] - ue, Z - 4], [e[0] - 0.4, a[1] - ue, Z - 4], [e[0] - 0.4, ml, F + 3]);
    // Reflexe auf dem Glas
    const reflex = (art, u, z, h) => { const q = art === "l" ? [[u, e[1], z], [u + 0.9, e[1], z + h]] : [[e[0], u + 0.8, z], [e[0], u, z + h]]; return `M${ecken(P(q[0]))}L${ecken(P(q[1]))}`; };
    w.innerHTML = kasten(0, 0, -12, 10.4, 9, 12, s, R, PAPIER) +
      `${flaeche(P([a[0], a[1], 0], [e[0], a[1], 0], [e[0], a[1], Z], [a[0], a[1], Z]), WEISS, 5)}${flaeche(P([a[0], a[1], 0], [a[0], e[1], 0], [a[0], e[1], Z], [a[0], ml, F], [a[0], a[1], Z]), WEISS, 5)}
      ${flaeche(P([a[0], a[1], 0], [e[0], a[1], 0], [e[0], e[1], 0], [a[0], e[1], 0]), WEISS, 5)}
      ${T("wandbild", 1.45, 3.4, 26)}${T("pflanze", 7.0, 1.9)}${T("sofa", 1.6, 2.6)}${T("sofa", 1.6, 4.0)}${T("pflanze", 2.0, 5.4)}<g></g>
      <g>${flaeche(wandL, "none", 7)}${flaeche(giebel, "none", 7)}${flaeche(dachV, "none", 7)}${flaeche(dachH, "none", 6)}${strich(reflex("l", 1.9, 10, 40) + reflex("l", 2.35, 18, 22) + reflex("l", 6.2, 14, 36) + reflex("r", 5.0, 14, 30) + reflex("r", 1.7, 20, 34) + reflex("r", 2.1, 24, 18), 5)}</g>
      <g clip-path="url(#p8h-zu)">${flaeche(wandL, R, 6)}${fenster("l", 2.0, 20, 1.5, 24)}${fenster("l", 6.1, 20, 1.5, 24)}${tuer}${flaeche(giebel, WEISS, 6)}${fenster("r", 2.7, 20, 2.2, 24)}${flaeche(dachH, WEISS, 6)}${flaeche(dachV, WEISS, 6)}${strich(ziegel, 3.5)}</g><g></g><g></g>`;
    const g = [...w.children].filter(x => x.tagName === "g"); this.f = g[g.length - 5]; this.l = g[g.length - 2]; this.r = g[g.length - 1];
    this.oben = ipw(8.4, ml, F, s)[1] - 200; this.of = ipw(5.1, 4.0, 0, s);
  },
  zeige(f) {
    // Glas läuft von oben nach unten durch das Haus und am Ende wieder zurück
    const y0 = -330, y1 = 660, u = weg(f, 26, 40) - weg(f, 204, 16);
    this.clip.setAttribute("y", r1(mische(y0, y1, u)));
    const G = 1.0, s = this.s;
    let [n, i] = ablauf([[0, "tanzt", 0, 0], [92, "schreck", 0, 0.5], [104, "bedeckt", 0, 0.6], [128, "bedeckt", 6, 0], [150, "bedeckt", 7, 0], [172, "bedeckt", 6, 0], [190, "bedeckt", 5, 0]], f);
    if (n === "tanzt") { const q = (f % 28) / 14; i = q < 1 ? q * 6.9 : (2 - q) * 6.9; }
    const [x, y] = this.of, hops = n === "tanzt" ? 12 * Math.abs(Math.sin(f / 14 * Math.PI)) : n === "schreck" ? 26 * Math.sin(Math.PI * anteil(f, 92, 9)) : 0;
    // Blatt vor dem Körper
    let blattVor = "";
    if (f >= 104) { const v = weg(f, 104, 9), bx = mische(190, 0, v), by = mische(-60, -92, v); blattVor = `<g transform="translate(${r1(bx)} ${r1(by)}) rotate(${r1(40 * (1 - v) + (f > 120 ? 1.6 * Math.sin(f * 0.5) : 0))})">${rechteck(-56, -62, 112, 138, WEISS, 6)}${strich("M-38,-40H38M-38,-18H38M-38,4H38M-38,26H10", 5)}</g>`; }
    setze(this.f, `<g></g>${blattVor}`); this.f._bild = null; stelle(this.f.firstChild, n, i, 0, 0, G); schiebe(this.f, x, y - hops);
    // Zwei bleiben stehen und schauen: eine kommt entlang r, einer entlang l
    const gw = 1.2 * 2.88 * G / s, kommt = (e, name, blickt, von, nach, sp) => {
      const t = anteil(f, 62, 44) - anteil(f, 198, 24), d = Math.hypot(nach[0] - von[0], nach[1] - von[1]) * t, p = [mische(von[0], nach[0], t), mische(von[1], nach[1], t)], q = ipw(p[0], p[1], 0, s);
      zeig(e, t > 0); const da = t >= 1;
      stelle(e, da ? blickt : name, da ? (f - 106) * 0.4 : ((d / gw) % 1) * 8, q[0], q[1], G);
    };
    kommt(this.r, "kommt-r", "gafft-r", [16.6, 3.0], [9.7, 3.0]); kommt(this.l, "kommt-l", "gafft-l", [3.2, 15.2], [3.2, 8.3]);
  }
};

/* ---- 65 Krümelspur ---- */
const kruemelspur = {
  n: 292,
  baue(svg) {
    svg.innerHTML = papier("p8k-r", 850) + "<g></g><g></g><g></g><g></g><g></g>";
    [this.kr, this.a, this.b, this.vorn, this.karte] = [...svg.children].slice(-5);
    // Bisse: Bild und Ort, an dem Krümel fallen
    this.biss = [4, 25, 46, 67, 88]; this.art = ["haus", "uhr", "telefon", "herz", "kuchen"];
  },
  ax: f => f >= 242 ? mische(-140, 580, (f - 242) / 50) : 580 + Math.min(f, 160) * 5.2 + Math.max(f - 206, 0) * 20,
  bx: f => f >= 266 ? mische(-160, 140, (f - 266) / 26) : 140 + Math.min(f, 160) * 5.2 + Math.max(f - 210, 0) * 20,
  keks(x, y, b) {
    // Keks mit herausgebissenen Stücken
    let d = "M"; const p = []; for (let i = 0; i < 40; i++) { const a = i / 40 * PI2 - 0.6; let r = 40; for (let k = 0; k < b; k++) { const c = -0.35 + k * 0.62 - 0.6, e = Math.abs(((a - c + Math.PI * 3) % PI2) - Math.PI); if (e < 0.36) r = 24 + 12 * (e / 0.36) ** 2; } p.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
    return flaeche(p, WEISS, 6) + `<rect x="${r1(x - 24)}" y="${r1(y - 12)}" width="10" height="10"/><rect x="${r1(x - 6)}" y="${r1(y + 12)}" width="10" height="10"/><rect x="${r1(x - 10)}" y="${r1(y - 26)}" width="9" height="9"/><rect x="${r1(x - 28)}" y="${r1(y + 8)}" width="8" height="8"/>`;
  },
  zeige(f) {
    const G = 1.45, Y = 850 - 26, xa = this.ax(f), n = this.biss.filter(t => f >= t).length;
    // Die Figur geht und isst
    const isst = this.biss.some(t => f >= t - 6 && f < t + 3), i = schritt(xa, G);
    let na = isst ? "beisst" : "geht-keks", ia = i;
    if (f >= 160 && f < 206) [na, ia] = ablauf([[160, "dreht", 0, 0], [163, "dreht", 1, 0], [166, "dreht", 2, 0], [200, "dreht", 1, 0], [203, "dreht", 0, 0]], f);
    stelle(this.a, na, ia, xa, Y, G);
    const h = hand(na, ia, na === "dreht" && Math.floor(ia) === 2 ? 0 : 1, xa, Y, G);
    // Die zweite Person: mit der Lupe am Boden, bei Gefahr hinter der Zeitung
    const tarnt = f >= 163 && f < 208, xb = this.bx(f), nb = tarnt ? "tarnt" : "sucht", ib = tarnt ? (f > 176 && f < 196 ? 1 : 0) : schritt(xb, G);
    stelle(this.b, nb, ib, xb, Y, G);
    const hb = hand(nb, ib, 1, xb, Y, G);
    let v = this.keks(h[0] + 14, h[1] - 34, f >= 242 ? 0 : Math.min(n, 5));
    if (tarnt) { const auf = weg(f, 163, 6) - weg(f, 202, 6), guckt = f > 176 && f < 196 ? 26 : 0; v += `<g transform="translate(${r1(hb[0] + 18)} ${r1(hb[1] - 26 + guckt)}) scale(${(0.15 + 0.85 * auf).toFixed(2)} 1)">${flaeche([[-104, -96], [0, -84], [104, -96], [104, 96], [0, 108], [-104, 96]], WEISS, 7)}${strich("M0,-84V108", 5)}${rechteck(-88, -66, 72, 22, INK, 1)}${strich("M-88,-24H-18M-88,-4H-18M-88,16H-18M-88,36H-18M-88,56H-40M18,20H88M18,40H88M18,60H60", 5)}${rechteck(18, -62, 70, 62, "url(#p8k-r)", 5)}</g>`; }
    else { const lx = hb[0] + 64, ly = hb[1] + 44; v += strich(`M${r1(hb[0] - 4)},${r1(hb[1] - 6)}L${r1(lx - 26)},${r1(ly - 22)}`, 18, RUND) + strich(`M${r1(hb[0] - 4)},${r1(hb[1] - 6)}L${r1(lx - 26)},${r1(ly - 22)}`, 7, RUND).replace(INK, WEISS) + `<circle cx="${r1(lx)}" cy="${r1(ly)}" r="42" fill="${WEISS}" stroke="${INK}" stroke-width="10"/>${strich(`M${r1(lx - 24)},${r1(ly - 8)}A25,25 0 0 1 ${r1(lx - 6)},${r1(ly - 24)}`, 5, RUND)}`; }
    // Krümel fallen und liegen, bis sie eingesammelt sind
    let k = "", gefunden = 0;
    this.biss.forEach((t, j) => {
      if (f < t) return; const x0 = this.ax(t) + 100, weg0 = this.b ? (x0 - 170 - 140) / 5.2 : 0, ab = Math.min(weg0, 214 + (x0 - 170 - this.bx(214)) / 20);
      if (f >= ab) gefunden++;
      for (let q = 0; q < 4; q++) { const fall = Math.min(Math.pow((f - t) / 13, 2), 1), x = x0 + (q - 1.5) * 24 * fall + 6 * zufall(q + j * 5), y = mische(Y - 190, 838 - 6 * zufall(q + j), fall), g = 9 + 8 * zufall(j * 9 + q); if (f < ab) k += `<rect x="${r1(x)}" y="${r1(y - g)}" width="${r1(g)}" height="${r1(g)}" transform="rotate(${r1(60 * zufall(q + j * 3))} ${r1(x)} ${r1(y - g / 2)})"/>`; else { const fl = anteil(f, ab, 12); if (fl < 1) { const zx = 176 + j * 0, u = haus(fl); k += `<rect x="${r1(mische(x, 878 + j * 86, u))}" y="${r1(mische(y, 204, u))}" width="${r1(g)}" height="${r1(g)}"/>`; } } }
    });
    setze(this.kr, k); setze(this.vorn, v);
    // Steckbrief: füllt sich mit jedem Fund
    const da = (1 - weg(f, 246, 12) + weg(f, 272, 16)), voll = this.biss.map((t, j) => { const x0 = this.ax(t) + 100, ab = Math.min((x0 - 310) / 5.2, 214 + (x0 - 170 - this.bx(214)) / 20); return f >= 262 ? 0 : plopp(f, ab + 11, 8); });
    let s = ""; if (da > 0.01) { s = `<g transform="translate(626 ${r1(110 - 420 * (1 - da))})"><rect x="14" y="14" width="668" height="228"/>${rechteck(0, 0, 668, 228, WEISS, 8)}<g transform="translate(106 114)">${portrait(0, 0, 2.1, voll[0] < 0.5, voll[0] < 0.5 ? "url(#p8k-r)" : WEISS)}</g>`; this.art.forEach((a, j) => { const x = 252 + j * 86; s += `<rect x="${x - 36}" y="58" width="72" height="72" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="10 8"/>` + (voll[j] > 0.01 ? `<g transform="translate(${x} 94) scale(${voll[j].toFixed(3)})">${sinnbild(a, 0, 0, 1)}</g>` : ""); s += strich(`M${x - 34},164h${voll[j] > 0.5 ? 68 : 0}`, 8); }); s += strich(`M218,194h${r1(420 * voll.reduce((p, q) => p + Math.min(q, 1), 0) / 5)}`, 8) + "</g>"; }
    setze(this.karte, s);
  }
};

/* ---- 66 Datendiät ---- */
const datendiaet = {
  n: 234,
  baue(svg) {
    svg.innerHTML = papier("p8d-r", 850) + "<g></g><g></g><g></g>";
    [this.liegt, this.form, this.fliegt] = [...svg.children].slice(-3);
    // je Sprung verschwinden diese Felder (von zwölf, zwei Spalten zu sechs)
    this.sprung = [26, 50, 74, 98, 122, 146]; this.raus = [[11, 6], [9, 4], [10], [7, 1], [3], [5]];
    this.ab = Array(12).fill(1e9); this.raus.forEach((r, i) => r.forEach(k => { this.ab[k] = this.sprung[i] + 12; }));
  },
  feld: (b, k) => rechteck(-b / 2, -21, b, 42, WEISS, 5) + strich(`M${r1(-b / 2 + 14)},0h${r1((b - 28) * [0.9, 0.55, 0.75, 0.5, 0.85, 0.65][k % 6])}`, 6),
  zeige(f) {
    const X = 960, B = 850, t0 = f >= 214 ? 1 - weg(f, 216, 14) : 1, rest = this.ab.filter(a => f < a).length, voll = this.ab.reduce((s, a) => s + (1 - weg(f, a - 2, 9)), 0), last = mische(12, voll, t0);
    const dick = (last - 3) / 9, br = mische(236, 560, dick), bauch = 74 * dick, hoeh = 440;
    // Hampelmann: Sprung auf, Sprung zu
    const s = this.sprung.find(q => f >= q && f < q + 24), p = s === undefined ? 0 : (f - s) / 24, auf = s === undefined ? 0 : Math.sin(Math.PI * p), hoch = s === undefined ? 0 : 74 * Math.abs(Math.sin(Math.PI * 2 * p)), land = s === undefined ? 0 : Math.max(0, 1 - Math.abs(p - 0.5) * 9) + Math.max(0, 1 - p * 7) * 0.5;
    const atmet = s === undefined ? Math.sin(f * (f < 26 ? 0.42 : 0.12)) * 6 : 0, fertig = f >= 176 && f < 216, flex = weg(f, 174, 10) - weg(f, 208, 10);
    const y0 = B - 150 - hoch + 16 * land, oben = y0 - hoeh + 24 * land - atmet, bb = br / 2;
    const bein = q => { const hx = q * bb * 0.42, fx = q * (bb * 0.42 + 120 * auf), fy = B - 24 - hoch * 0.96; return zug([[X + hx, y0 - 20], [X + (hx + fx) / 2 + q * 6, (y0 + fy) / 2], [X + fx, fy]], 46, INK) + zug([[X + hx, y0 - 20], [X + (hx + fx) / 2 + q * 6, (y0 + fy) / 2], [X + fx, fy]], 34, WEISS) + `<path d="M${r1(X + fx - (q < 0 ? 58 : 26))},${r1(fy + 26)}v-24q4,-22 30,-22h24q30,2 30,28v18Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`; };
    const arm = q => { const sx = X + q * (bb + bauch * 0.2 - 10), sy = oben + 128, w = mische(0.25, 2.75, auf), e = [sx + q * 88 * Math.sin(w), sy + 88 * Math.cos(w)], h = [e[0] + q * 82 * Math.sin(w * 1.06), e[1] + 82 * Math.cos(w * 1.06)]; if (flex > 0) { const e2 = [sx + q * 92, sy + 12], h2 = [sx + q * 74, sy - 82]; for (const i of [0, 1]) { e[i] = mische(e[i], e2[i], flex); h[i] = mische(h[i], h2[i], flex); } } const z = [[sx, sy], e, h]; return zug(z, 44, INK) + `<circle cx="${r1(h[0])}" cy="${r1(h[1])}" r="27" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>` + zug(z, 32, WEISS); };
    // Körper: Blatt, das sich nach den Seiten wölbt, mit umgeknickter Ecke
    const L = X - bb, R = X + bb, my = (oben + y0) / 2 + 40, ek = Math.min(58, br * 0.2);
    let g = bein(-1) + bein(1) + arm(-1) + `<path d="M${r1(L)},${r1(oben)}H${r1(R - ek)}L${r1(R)},${r1(oben + ek)}Q${r1(R + bauch)},${r1(my)} ${r1(R)},${r1(y0)}H${r1(L)}Q${r1(L - bauch)},${r1(my)} ${r1(L)},${r1(oben)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + strich(`M${r1(R - ek)},${r1(oben)}V${r1(oben + ek)}H${r1(R)}`, 6);
    // Gesicht
    const gy = oben + 74, muehe = s !== undefined, ga = Math.min(44, br * 0.15);
    g += (fertig ? strich(`M${X - ga - 16},${r1(gy)}q16,-20 32,0M${X + ga - 16},${r1(gy)}q16,-20 32,0`, 7, RUND) : muehe ? strich(`M${X - ga - 14},${r1(gy - 10)}l22,9l-22,9M${X + ga + 14},${r1(gy - 10)}l-22,9l22,9`, 6, RUND) : `<circle cx="${X - ga}" cy="${r1(gy)}" r="8"/><circle cx="${X + ga}" cy="${r1(gy)}" r="8"/>`) + (fertig ? `<path d="M${X - 24},${r1(gy + 20)}h48q-4,26 -24,26t-24,-26Z"/>` : muehe ? strich(`M${X - 20},${r1(gy + 32)}q10,-12 20,0t20,0`, 6, RUND) : strich(`M${X - 18},${r1(gy + 30)}h36`, 6, RUND));
    // Felder: zwei Spalten, am Ende drei untereinander
    const eng = weg(f, 156, 14) * (f >= 216 ? 1 - weg(f, 216, 14) : 1), feldB = k => mische((br - 90) / 2 + bauch * 0.25, br - 64, eng), bleibt = [0, 2, 8]; let fl = "";
    for (let k = 0; k < 12; k++) {
      const sp = k % 2, z = Math.floor(k / 2), da = f < this.ab[k] || f >= 216, i = bleibt.indexOf(k);
      if (!da) continue; const wach = f >= 216 && i < 0 ? plopp(f, 218 + k * 0.7, 7) : 1; if (wach <= 0) continue;
      const x = mische(X + (sp ? 1 : -1) * (feldB(k) / 2 + 9), X, i < 0 ? 0 : eng), y = mische(oben + 158 + z * 49, oben + 176 + i * 86, i < 0 ? 0 : eng) + (muehe ? 5 * Math.sin(f * 1.3 + k) : 0);
      g += `<g transform="translate(${r1(x)} ${r1(y)}) scale(${wach.toFixed(2)})">${this.feld(feldB(k), k)}</g>`;
      if (k === 8 && f >= 184 && f < 216) { const q = plopp(f, 184, 9); g += `<g transform="translate(${r1(X)} ${r1(y + 2)}) scale(${q.toFixed(3)})">${rechteck(-32, -32, 64, 64, GRUEN, 6)}${haken(0, 3, 44, 9)}</g>`; }
    }
    g += arm(1);
    // Schweiß
    if (f >= 26 && f < 172) for (let i = 0; i < 4; i++) { const u = ((f + i * 9) % 24) / 24, q = i % 2 ? 1 : -1; g += `<path d="M0,-13Q10,0 0,9Q-10,0 0,-13Z" transform="translate(${r1(X + q * (bb * 0.7 + 90 * u))} ${r1(oben - 26 - 70 * u + 150 * u * u)}) rotate(${q * 30 * (1 - u)})" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; }
    setze(this.form, g);
    // Abgeworfene Felder fliegen zur Seite und bleiben liegen
    let hinten = "", vorn = ""; this.ab.forEach((a, k) => {
      if (f < a || f >= 230) return; const q = k % 2 ? 1 : -1, u = anteil(f, a, 22), n = [11, 6, 9, 4, 10, 7, 1, 3, 5].indexOf(k), platz = Math.floor(n / 2), zx = X + q * (500 + 128 * (platz % 3) - 40 * Math.floor(platz / 3)), zy = 826 - 46 * Math.floor(platz / 3) - (n === 4 ? 0 : 0), x0 = X + q * 150, y0b = 480 + Math.floor(k / 2) * 20;
      const x = mische(x0, zx, u), y = mische(y0b, zy, u * u) - 190 * 4 * u * (1 - u) * 0.9, w = q * (360 * u + (u >= 1 ? 0 : 0)) + (zufall(k) - 0.5) * 14 * u, weg2 = f >= 214 ? 700 * anteil(f, 214, 15) : 0;
      const e = `<g transform="translate(${r1(x + q * weg2)} ${r1(y)}) rotate(${r1(w)})">${this.feld(150, k)}</g>`; if (u < 1) vorn += e; else hinten += e;
    });
    setze(this.liegt, hinten); setze(this.fliegt, vorn);
  }
};

/* ---- 96 Schlüsselbund wächst ---- */
const schluesselbund = {
  n: 300,
  baue(svg) {
    svg.innerHTML = papier("p8s-r", 850) + "<g></g><g></g><g></g><g></g>";
    [this.tueren, this.seil, this.f, this.vorn] = [...svg.children].slice(-4);
    this.kopfform = ["rund", "eck", "raute", "drei", "rund2", "eck2"]; this.D = 470;
    // Welt: jede Tür ein eigenes Schloss
    let g = strich("M-1800,118H6400", 5) + strich("M-1800,150H6400", 4);
    for (let i = -3; i < 13; i++) { const x = i * this.D; g += rechteck(x - 118, 206, 236, 644, "url(#p8s-r)", 7) + rechteck(x - 92, 232, 184, 618, WEISS, 6) + rechteck(x - 62, 268, 124, [150, 90, 200, 120, 60, 170, 110][(i + 7) % 7], PAPIER, 5) + (i % 2 ? rechteck(x - 62, 640, 124, 160, WEISS, 5) : "") + `<g transform="translate(${x + 58} 560) scale(.62)">${this.kopf(i + 7)}<circle r="9"/></g>`; }
    this.tueren.innerHTML = g;
  },
  kopf(i) { const a = ` fill="${WEISS}" stroke="${INK}" stroke-width="9"`; return [`<circle r="34"${a}/>`, `<rect x="-32" y="-32" width="64" height="64"${a}/>`, `<path d="M0,-44L44,0L0,44L-44,0Z"${a}/>`, `<path d="M0,-42L40,30H-40Z"${a}/>`, `<path d="M-38,-16L-16,-38H16L38,-16V16L16,38H-16L-38,16Z"${a}/>`, `<path d="M-34,-34H34V10L0,40L-34,10Z"${a}/>`, `<circle r="34"${a}/>`][i % 7]; },
  /* Schlüssel: Loch bei (0, 0), Bart nach unten */
  schluessel(i) { return strich("M0,30V152", 26) + strich("M0,30V143", 11).replace(INK, WEISS) + `<path d="M6,104H36V120H6ZM6,128H${26 + 12 * (i % 3)}V148H6Z" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>` + this.kopf(i) + `<circle r="13" fill="${PAPIER}" stroke="${INK}" stroke-width="7"/>`; },
  zeige(f) {
    const D = this.D, G = 1.45, Y = 824, N = 6, geht = Math.min(f, 190), v = q => { // Weg der Figur: wird langsamer, je schwerer der Bund
      const T = [0, 24, 52, 84, 120, 158, 198]; let k = 0; while (k < 5 && q >= T[k + 1]) k++; return (k + Math.min((q - T[k]) / (T[k + 1] - T[k]), 1)) * D; };
    const T = [0, 24, 52, 84, 120, 158], ab = ((f - 236) / 64), geh = f >= 236 ? 1.25 * ab * ab - 0.25 * ab ** 5 : 0, w196 = v(196) + 60, zielW = 7 * D + 60, welt = mische(v(Math.min(f, 196)) + 60, zielW, geh), halt = f >= 196, ruck = f > 120 && !halt ? 7 * Math.sin(f * 0.8) : 0, wx = welt + ruck;
    const FX = mische(mische(700, 1180, weg(f, 60, 90)), 700, geh), los = f >= 236, kam = wx - FX;
    schiebe(this.tueren, -kam, 0);
    const n = T.filter(t => f >= t + 8).length, gr = T.map((t, i) => plopp(f, t + 18, 8));
    const wucht = T.reduce((s, t) => s + weg(f, t + 8, 14), 0), stufe = n < 3 ? "geht" : n < 5 ? "schleppt" : "zerrt";
    let name = stufe, i = schritt(wx, G); if (halt) [name, i] = ablauf([[196, "schnauft", 0, 0.4], [214, "schnauft", 5, 0.5]], f); if (los) [name, i] = ["geht", schritt(welt - zielW + 60, G)];
    stelle(this.f, name, i, FX, Y, G);
    // Bund: erst in der Hand, dann am Seil hinter der Figur am Boden
    const h = los ? hand("schnauft", 10, 0, 1180 - (kam - (w196 - 1180)), Y, G) : hand(name, i, 0, FX, Y, G), R = (16 + 19 * wucht) * (0.6 + 0.4 * weg(f, 36, 20)), S = (0.42 + 0.115 * wucht) * (0.5 + 0.5 * weg(f, 36, 20)), zieht = weg(f, 36, 20);
    const liegt = 838 - R, bx = mische(h[0] + 6, h[0] - 130 - R * 2.1, zieht), by = mische(h[1] + R * 0.9, liegt, zieht);
    let k = "";
    // Schlüssel strahlen vom Ring ab; am Boden liegen sie nach hinten
    for (let j = 0; j < 6; j++) { if (gr[j] <= 0) continue; const w0 = (j - (Math.min(n, 6) - 1) / 2) * mische(24, 30, zieht) + 7 * Math.sin(wx * 0.045 + j * 1.7), sj = S * (0.9 + 0.35 * zufall(j + 2)) * 1.15, tief = Math.acos(Math.min(Math.max((822 - by) / (R + 158 * sj), -1), 1)) * 180 / Math.PI + 7, w = Math.max(tief > 7.1 ? tief : -90, mische(w0, Math.max(tief, tief + j * 10 + 2 * Math.sin(wx * 0.04 + j)), zieht)), a = w * Math.PI / 180; k += `<g transform="translate(${r1(bx - Math.sin(a) * R)} ${r1(by + Math.cos(a) * R)}) rotate(${r1(w)}) scale(${(S * (0.9 + 0.35 * zufall(j + 2)) * 1.15).toFixed(3)})">${this.schluessel(j)}</g>`; }
    k = k + strich(`M${r1(bx - R)},${r1(by)}a${r1(R)},${r1(R)} 0 1 1 ${r1(2 * R)},0a${r1(R)},${r1(R)} 0 1 1 ${r1(-2 * R)},0Z`, 15) + strich(`M${r1(bx - R)},${r1(by)}a${r1(R)},${r1(R)} 0 1 1 ${r1(2 * R)},0a${r1(R)},${r1(R)} 0 1 1 ${r1(-2 * R)},0Z`, 5).replace(INK, WEISS);
    const fall = weg(f, 236, 9), seil = zieht > 0.02 ? strich(`M${r1(bx + R)},${r1(by)}Q${r1(mische(bx + R, h[0], 0.5))},${r1(mische(by, h[1], 0.5) + (halt ? 90 : 14))} ${r1(h[0] - 215 * fall)},${r1(mische(halt ? Math.min(h[1], 830) : h[1], 842, fall))}`, 8, RUND) : "";
    setze(this.seil, seil + (zieht > 0.5 ? k : ""));
    // Neuer Schlüssel fliegt aus dem Schloss zum Bund
    let neuer = zieht <= 0.5 ? k : ""; T.forEach((t, j) => { const u = anteil(f, t + 2, 17); if (u <= 0 || u >= 1) return; const x0 = j * D + 58 - kam, q = haus(u); neuer += `<g transform="translate(${r1(mische(x0, bx, q))} ${r1(mische(560, by, q) - 150 * 4 * u * (1 - u))}) rotate(${r1(360 * u)}) scale(${r1(0.4 + 0.12 * j)})">${this.schluessel(j)}</g>`; });
    if (zieht > 0.9 && !halt) { const s = wx % 60; neuer += strich(`M${r1(bx - R * 2.6 - s * 0.6)},842h-46M${r1(bx - R * 2.2 - s * 0.6)},828h-30`, 6); }
    if (los) { const q = plopp(f, 286, 10); if (q > 0.01) { const a = hand(name, i, 0, FX, Y, G), R0 = 9.6 * q; neuer += [15, 5].map((b, z) => `<circle cx="${r1(a[0] + 6)}" cy="${r1(a[1] + 8.6)}" r="${r1(R0)}" fill="none" stroke="${z ? WEISS : INK}" stroke-width="${b}"/>`).join(""); } }
    if (halt && !los) for (let j = 0; j < 3; j++) { const u = ((f + j * 8) % 24) / 24; neuer += `<path d="M0,-13Q10,0 0,9Q-10,0 0,-13Z" transform="translate(${r1(FX + [-70, 66, 84][j] + (j ? 1 : -1) * 34 * u)} ${r1(480 - 40 * u + 90 * u * u)})" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; }
    setze(this.vorn, neuer);
  }
};

/* ---- 97 Schredder mit Gedächtnis ---- */
const schredder = {
  n: 228,
  baue(svg) {
    svg.innerHTML = papier("p8r-r", 850) + "<g></g><g></g><g></g><g></g><g></g>";
    [this.stapel, this.blaetter, this.masch, this.f, this.vorn] = [...svg.children].slice(-5);
    const kiste = (x, b) => `<rect x="${x + 14}" y="214" width="${b}" height="470"/>${rechteck(x, 200, b, 470, WEISS, 8)}`;
    this.masch.innerHTML = kiste(700, 190) + kiste(1230, 250) + rechteck(700, 670, 780, 60, "url(#p8r-r)", 8) + rechteck(740, 730, 60, 120, WEISS, 7) + rechteck(1380, 730, 60, 120, WEISS, 7) + rechteck(686, 304, 26, 252, INK, 4) + rechteck(1468, 304, 26, 252, INK, 4) + "<g></g><g></g>";
    [this.zahn, this.ged] = [...this.masch.children].slice(-2);
  },
  inhalt: () => portrait(-92, -10, 1.75) + strich("M-10,-62H138M-10,-26H138M-10,10H100M-140,88H138", 9),
  zeige(f) {
    const L = 112, X0 = 180, Y = 430, lauf = [], laeuft = t => t > 22 && t < 84;
    let g = "", vorn = "", st = "", merkt = 0;
    for (const k of [0, 1]) {
      const t = f - k * L; if (t < 0) continue;
      // Mitte des Blatts: aus der Hand in den Schlitz, durch die Maschine, hinten heraus, auf den Stapel
      const x = 505 + 1140 * anteil(t, 20, 74) - 60 * (1 - weg(t, 2, 14)), fall = anteil(t, 94, 12);
      const halb = 165, hh = 115, l = x - halb, r = x + halb;
      if (t < 94) {
        const teil = (von, bis, streifen) => {
          const a = Math.max(von, l), b = Math.min(bis, r); if (b - a < 2) return "";
          if (!streifen) return `<clipPath id="p8r-c${k}${von > 1000 ? "b" : "a"}"><rect x="${r1(a - (a === l ? 8 : 0))}" y="${Y - 140}" width="${r1(b - a + (a === l ? 8 : 0) + (b === r ? 8 : 0))}" height="280"/></clipPath><g clip-path="url(#p8r-c${k}${von > 1000 ? "b" : "a"})"><g transform="translate(${r1(x)} ${Y})">${rechteck(-halb, -hh, 330, 230, WEISS, 6)}${this.inhalt()}</g></g>`;
          let s = ""; for (let i = 0; i < 9; i++) { const y0 = Y - hh + i * 230 / 9, m = (i - 4) * 9, p = []; for (let j = 0; j <= 12; j++) { const u = mische(a, b, j / 12), w = Math.sin((u - von) / (bis - von) * Math.PI); p.push([u, y0 + m * w + 13 * w * Math.sin(u * 0.045 + i * 1.9 - f * 0.25)]); } s += flaeche([...p, ...p.map(q => [q[0], q[1] + 230 / 9]).reverse()], WEISS, 4.5); let d = ""; for (let j = 0; j < 12; j++) if (zufall(i * 13 + j + Math.floor((x - 0) / 1e9)) > 0.45) d += `M${ecken([[p[j][0] + 3, p[j][1] + 13]])}L${ecken([[p[j + 1][0] - 5, p[j + 1][1] + 13]])}`; s += strich(d, 5); }
          return s;
        };
        g += teil(-200, 795) + teil(890, 1230, true) + teil(1355, 2400);
      } else { const y = mische(Y, 812 - k * 34, fall * fall); st += `<g transform="translate(${r1(mische(1645, 1690, fall) - 0)} ${r1(y)}) scale(1 ${mische(1, 0.24, fall).toFixed(3)})">${rechteck(-halb, -hh, 330, 230, WEISS, 6)}${this.inhalt()}</g>`; }
      merkt = Math.max(merkt, weg(t, 52, 12) * (k ? 1 : 1));
    }
    // das nächste Blatt kommt von links in die Hand
    if (f >= 212) g += `<g transform="translate(${r1(mische(-200, 445, weg(f, 212, 16)))} ${Y})">${rechteck(-165, -115, 330, 230, WEISS, 6)}${this.inhalt()}</g>`;
    if (f >= 216) { const a = 700 * anteil(f, 216, 11); st = `<g transform="translate(${r1(a)} 0)">${st}</g>`; }
    setze(this.stapel, st); setze(this.blaetter, g);
    // Zahnräder vorne, Gedächtnisfenster hinten
    const an = [0, 1].some(k => laeuft(f - k * L)), dreh = an ? f * 9 : 0, rad = (x, y, r, w) => `<g transform="translate(${x} ${y}) rotate(${w})"><circle r="${r}" fill="none" stroke="${INK}" stroke-width="16" stroke-dasharray="${r1(r * PI2 / 16)}"/><circle r="${r - 8}" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><circle r="8"/></g>`;
    setze(this.zahn, rad(795, 330, 52, dreh) + rad(795, 440, 52, -dreh + 22) + rad(795, 550, 52, dreh));
    const m = f >= 216 ? 0 : merkt, blink = f % 14 < 7;
    setze(this.ged, rechteck(1262, 240, 186, 206, PAPIER, 7) + (m > 0.02 ? `<g transform="translate(1355 343) scale(${(0.72 * Math.min(m, 1)).toFixed(3)})">${portrait(0, -20, 2.0)}${strich("M-84,98H84", 9)}</g>` : strich("M1300,344h16M1347,344h16M1394,344h16", 9)) + strich("M1262,486h186M1262,516h186M1262,546h120", 6) + `<rect x="1410" y="560" width="38" height="26" fill="${m > 0.5 && blink ? INK : WEISS}" stroke="${INK}" stroke-width="5"/>`);
    // Die Figur legt ein, ist zufrieden, sieht dann das heile Blatt
    const FX = 210, FY = 824, G = 1.45, [n, i] = ablauf([[0, "legt", 5, 0], [26, "legt", 5, -0.5], [36, "schaut", 1, 0], [40, "zufrieden"], [92, "zufrieden", 5, -0.8], [99, "legt", 0, 0.6], [138, "legt", 5, -0.6], [147, "schaut", 1, 0], [168, "kopf", 0, 0.4], [214, "kopf", 6, -0.8], [221, "legt", 0, 0.8]], f);
    stelle(this.f, n, i, FX, FY, G);
    setze(this.vorn, "");
  }
};

/* ---- 98 Maskenball der Akten ---- */
const maskenball = {
  n: 234,
  baue(svg) {
    // Festsaal: Wimpel und Leuchter aus geraden Linien
    let w = ""; for (const [x0, x1] of [[-20, 660], [660, 1260], [1260, 1940]]) { const n = 7, y = u => 40 + 130 * 4 * u * (1 - u); let d = `M${x0},40`; for (let i = 1; i <= 24; i++) d += `L${r1(mische(x0, x1, i / 24))},${r1(y(i / 24))}`; w += strich(d, 5); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = mische(x0, x1, u); w += flaeche([[x - 26, y(u - 0.03)], [x + 26, y(u + 0.03)], [x, y(u) + 62]], i % 2 ? "url(#p8m-r)" : WEISS, 5); } }
    svg.innerHTML = papier("p8m-r", 800) + w + "<g></g><g></g><g></g><g></g>";
    [this.akten, this.f, this.vorn, this.mask] = [...svg.children].slice(-4);
    this.ort = [[240, 790], [550, 860], [860, 790], [1130, 860], [1410, 800]]; this.fleck = 4;
  },
  zeige(f) {
    const E = this.fleck, stop = f >= 124 && f < 222, tanz = 1 - weg(f, 118, 8) + weg(f, 222, 8), entdeckt = f >= 132, ab = f >= 146 && f < 222;
    const inhalt = i => rechteck(-62, 0, 124, 24, INK, 4) + strich("M-62,48H62M-62,72H62M-62,96H20", 7) + (i === E ? `<g fill="none" stroke="${INK}"><circle cx="26" cy="78" r="40" stroke-width="8" stroke-dasharray="150 12 60 30"/><circle cx="26" cy="78" r="31" stroke-width="3.5" stroke-dasharray="90 20"/></g><circle cx="76" cy="126" r="6"/>` : "");
    let g = ""; const folge = [0, 2, 4, 1, 3];
    for (const i of folge) {
      const [x0, y0] = this.ort[i], ph = f * PI2 / 23.4 + i * 1.1, weicht = entdeckt && i !== E ? (weg(f, 146, 12) - weg(f, 216, 14)) * (i < E ? -1 : 1) * (i === 2 || i === 4 ? 70 : 36) : 0;
      const x = x0 + tanz * 44 * Math.sin(f * PI2 / 78 + i * 2) + weicht, y = y0 - tanz * 30 * Math.abs(Math.sin(ph / 2)), w = tanz * 7 * Math.sin(ph / 2 + 0.6), dreh = 1;
      const ist = i === E, zeigtHin = entdeckt && !ist && f >= 150 && f < 216;
      const arme = tanz > 0.5 ? [70 + 60 * Math.sin(ph / 2), 70 - 60 * Math.sin(ph / 2)] : ist ? (ab ? [18, 18] : [30, 30]) : zeigtHin ? (i < E ? [14, 96] : [96, 14]) : [20, 20];
      const m = ist && f >= 146 && f < 224 ? null : 0;
      g += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(1.02)">${akte({ geh: tanz > 0.5 ? ph / 2 : null, arme, innen: inhalt(i), maske: m, blick: stop ? (ist ? 0.9 : i < E ? 0.9 : -0.9) : Math.sin(ph / 2), mund: ist && entdeckt && f < 222 ? "weh" : entdeckt && f < 222 ? "oh" : "froh", gross: ist })}</g>`;
    }
    setze(this.akten, g);
    // Maske fällt
    const [mx, my] = this.ort[E]; let mk = "";
    if (f >= 146 && f < 218) { const u = Math.min(((f - 146) / 13) ** 2, 1), n = f - 159, y = mische(my - 260, my + 8, u) - (n > 0 && n < 9 ? 26 * Math.sin(Math.PI * n / 9) : 0); mk = `<g transform="translate(${r1(mx - 46 * u)} ${r1(y)}) rotate(${r1(-24 * u)})"><path d="M-70,-24Q-34,-32 0,-16Q34,-32 70,-24Q72,16 40,26Q12,28 0,8Q-12,28 -40,26Q-72,16 -70,-24Z"/><ellipse cx="-29" rx="17" ry="12" fill="${PAPIER}"/><ellipse cx="29" rx="17" ry="12" fill="${PAPIER}"/></g>`; }
    // Die Figur kommt von rechts mit der Lupe, hält sie über den Fleck
    const G = 1.5, von = 2080, hin = 1650, t = anteil(f, 64, 46) - anteil(f, 208, 24), x = mische(von, hin, t), Y = 960, geht = t < 1 && t > 0;
    const [n, i] = geht ? ["lupe", schritt(Math.abs(x - von), G)] : f < 140 ? ["zeigt", 0] : ["zeigt", (f - 140) * 0.5];
    const rueck = f >= 208; zeig(this.f, t > 0); stelle(this.f, n, i, x, Y, G, rueck ? 1 : -1);
    const h = hand(n, i, 1, x, Y, G, rueck ? 1 : -1), dir = rueck ? 1 : -1, ziel = [mx + 26, my - 120], u = weg(f, 112, 14) - weg(f, 196, 10), lx = mische(h[0] + dir * 40, ziel[0] + 6, u), ly = mische(h[1] - 70, ziel[1] + 2, u);
    let v = "";
    if (t > 0) {
      v = strich(`M${r1(h[0])},${r1(h[1])}L${r1(lx)},${r1(ly)}`, 24, RUND) + strich(`M${r1(h[0])},${r1(h[1])}L${r1(lx)},${r1(ly)}`, 11, RUND).replace(INK, WEISS) + `<circle cx="${r1(lx)}" cy="${r1(ly)}" r="80" fill="${u > 0.9 ? WEISS : PAPIER}" stroke="${INK}" stroke-width="16"/>`;
      if (u > 0.9) v += `<circle cx="${r1(lx)}" cy="${r1(ly)}" r="52" fill="none" stroke="${INK}" stroke-width="13" stroke-dasharray="200 16 74 30"/><circle cx="${r1(lx)}" cy="${r1(ly)}" r="38" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="120 24"/>`;
      else v += strich(`M${r1(lx - 46)},${r1(ly - 14)}A48,48 0 0 1 ${r1(lx - 12)},${r1(ly - 46)}`, 6, RUND);
      if (f >= 132 && f < 150) v += strahlen(lx, ly, 100, 146, -2.9, 0.1, 7, 10);
      const q = plopp(f, 136, 8) * (1 - weg(f, 200, 8)); if (q > 0.01) v += `<g transform="translate(${r1(x - 20)} ${Y - 440}) scale(${q.toFixed(3)})">${zeichen("!", 60, 0, 230)}</g>`;
    }
    setze(this.mask, mk); setze(this.vorn, v);
  }
};

/* ---- 137 Umkleidekabine für Daten ---- */
const umkleide = {
  n: 258,
  baue(svg) {
    // Kabine: Kasten mit Stange, dahinter der Innenraum, davor der Vorhang
    svg.innerHTML = papier("p8u-r", 850) + `<rect x="674" y="164" width="600" height="686"/>${rechteck(660, 150, 600, 700, WEISS, 9)}${rechteck(710, 230, 500, 620, "url(#p8u-r)", 7)}<g></g><g></g>${rechteck(640, 130, 640, 100, WEISS, 9)}${rechteck(690, 222, 540, 18, INK, 2)}${rechteck(660, 230, 50, 620, WEISS, 9)}${rechteck(1210, 230, 50, 620, WEISS, 9)}<g></g><g></g>`;
    const g = [...svg.children].filter(e => e.tagName === "g"); [this.innen, this.vorhang, this.aussen, this.fliegt] = g;
    svg.insertBefore(neu(svg, `<g transform="translate(960 181) scale(.92)">${strich("M-74,38L0,4L74,38ZM0,4V-8Q13,-12 11,-22Q0,-34 -11,-22", 9, ' stroke-linejoin="round" stroke-linecap="round"')}</g>`), this.aussen);
    // Angaben, die über den Vorhang fliegen: Beginn, Sinnbild, Landeplatz
    this.wurf = [[72, "bild", 330, 806], [88, "haus", 1740, 812], [102, "telefon", 210, 812], [116, "kuchen", 1850, 812], [128, "brief", 480, 812]];
  },
  zeige(f) {
    // Akte vorher: Bild und viele Angaben; nachher: leeres Bild, zwei Balken, ein Häkchen
    const vorher = portrait(-38, 40, 0.9) + sinnbild("haus", 26, 18, 0.72) + sinnbild("telefon", 66, 18, 0.72) + sinnbild("kuchen", 26, 66, 0.72) + sinnbild("brief", 68, 66, 0.66) + strich("M-68,96H66M-68,116H40", 7);
    const nachher = portrait(-38, 40, 0.9, true, "url(#p8u-r)") + strich("M14,14H68M14,36H50", 7) + strich("M-68,100H66", 7);
    const rein = anteil(f, 0, 38), raus = anteil(f, 166, 40), da = f < 166, fort = anteil(f, 220, 32), neuE = f >= 236, x = da ? mische(110, 960, rein) : mische(960, 1500, raus) + 660 * fort, geh = (rein < 1 && f < 38) || (raus > 0 && raus < 1) || fort > 0 ? x * 0.052 : null, wackelt = f >= 62 && f < 140;
    const stolz = f >= 206 && f < 220, q = plopp(f, 208, 9) * (1 - weg(f, 218, 6)), gr = 1.32, y = da ? mische(846, 838, rein) : mische(838, 846, raus);
    const zug0 = weg(f, 42, 14) - weg(f, 148, 14), hebt = wackelt ? 10 * Math.abs(Math.sin(f * 0.4)) : 0;
    const e = `<g transform="translate(${r1(x)} ${r1(y - hebt)}) scale(${gr})">${akte({ geh, arme: stolz ? [40, 40] : geh != null ? [20 + 24 * Math.sin(geh), 20 - 24 * Math.sin(geh)] : f > 38 && f < 60 ? [18, 100] : [14, 14], innen: f < 110 ? vorher : nachher, mund: f < 110 ? "still" : "froh", zu: stolz && f < 214, blick: da ? 0.8 : f < 206 ? 0.8 : 0 })}</g>`;
    const drin = Math.abs(x - 960) < 262;
    // in der Kabine steht sie hinter dem Rahmen, davor und danach vor ihm
    setze(this.innen, drin ? e : ""); const xn = mische(-190, 110, anteil(f, 236, 22)), gn = xn * 0.052;
    setze(this.aussen, (drin ? "" : e) + (neuE ? `<g transform="translate(${r1(xn)} 846) scale(${gr})">${akte({ geh: gn, arme: [20 + 24 * Math.sin(gn), 20 - 24 * Math.sin(gn)], innen: vorher, mund: "still", blick: 0.8 })}</g>` : ""));
    // Vorhang mit Falten, wölbt sich, solange innen gearbeitet wird
    const br = mische(70, 500, zug0), n = 11; let v = "";
    if (true) { const X0 = 1210 - br, p = [], un = []; for (let i = 0; i <= n * 4; i++) { const u = i / (n * 4), w = wackelt ? 16 * Math.sin(f * 0.5 + u * 7) * Math.sin(Math.PI * u) : 0; p.push([X0 + br * u + w, 836 + 9 * Math.cos(u * n * PI2)]); } v = flaeche([[X0, 236], [1210, 236], ...p.slice().reverse()], WEISS, 7); for (let i = 1; i < n; i++) { const u = i / n, b = p[i * 4]; v += strich(`M${r1(X0 + br * u)},240Q${r1(X0 + br * u + (wackelt ? 26 * Math.sin(f * 0.45 + i) : 0))},540 ${r1(b[0])},${r1(b[1])}`, i % 2 ? 6 : 3.5); } for (let i = 0; i <= n; i++) v += `<rect x="${r1(X0 + br * i / n - 5)}" y="216" width="10" height="26" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`; }
    // Füße unter dem Vorhang
    setze(this.vorhang, v);
    let w = "";
    this.wurf.forEach(([t, a, zx, zy], i) => {
      const u = anteil(f, t, 30); if (u <= 0) return; const n2 = f - t - 30, hop = n2 > 0 && n2 < 10 ? 22 * Math.sin(Math.PI * n2 / 10) : 0, fort = f >= 216 ? (zx < 960 ? -1 : 1) * 700 * anteil(f, 216, 15) : 0;
      const px = mische(960 + (zx < 960 ? -60 : 60), zx, u) + fort, py = mische(250, zy, u) - 4 * 250 * u * (1 - u) * 1.0 - hop + (u < 0.12 ? 0 : 0);
      if (py > 122 && u < 0.35 && Math.abs(px - 960) < 320) return;
      const dreh = (zx < 960 ? -1 : 1) * 360 * u + (zufall(i) - 0.5) * 26 * u;
      w += `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(dreh)})">${a === "bild" ? portrait(0, -6, 1.25) : sinnbild(a, 0, 0, 1.5)}</g>`;
    });
    if (q > 0.01) w += `<g transform="translate(1500 340) scale(${q.toFixed(3)})"><rect x="-44" y="-44" width="104" height="104"/>${rechteck(-54, -54, 104, 104, GRUEN, 8)}${haken(-2, 3, 72, 14)}</g>`;
    setze(this.fliegt, w);
  }
};

Object.assign(EFFEKTE, { hausGlas, kruemelspur, datendiaet, schluesselbund, schredder, maskenball, umkleide });
}
