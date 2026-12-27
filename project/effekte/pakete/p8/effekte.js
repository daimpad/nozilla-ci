/* Paket 8: Datenschutz. Sieben Entwürfe, Prototyp, nicht Teil des CI.
   Bauweise siehe pipeline/LIESMICH.md, Figurenbilder aus quelle.py und posen.py. */
"use strict";
{
const K = "p8";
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
/* Standfläche statt Horizontlinie: y ist die Höhe, auf der Füße und Dinge stehen */
const boden = (links, rechts, y, tiefe = 110, mehr = {}) => NATUR.platte(links, rechts, y, { tiefe, dicke: 18, ...mehr });
const papierfrei = id => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>`;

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
    const s = this.s = 3.5, R = "url(#p8h-r)", P = (...q) => q.map(x => ipw(...x, s));
    // Dinge aus der Bibliothek bekommen dieselben Strichstärken wie das Haus
    const T = (n, r, l, z = 0) => { const [x, y] = ipw(r, l, z, s); return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s / 4})">${TEILE["p8-" + n].replaceAll("server-raster", "p8h-r").replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${w >= 2.5 ? 4.6 : 3.4}"`)}</g>`; };
    svg.innerHTML = papier("p8h-r") + `<defs><clipPath id="p8h-zu"><rect x="-1200" y="-800" width="2400" height="2400"/></clipPath></defs><g transform="translate(925 215)"></g>`;
    const w = svg.lastElementChild; this.clip = svg.querySelector("#p8h-zu rect");
    const a = [1.4, 1.2], e = [8.4, 6.6], Z = 60, F = 92, ml = (a[1] + e[1]) / 2;          // hintere und vordere Ecke, Wandhöhe, Firsthöhe, First bei l = ml
    const fenster = (art, u, z, b, h) => { const q = art === "l" ? [[u, e[1], z], [u + b, e[1], z], [u + b, e[1], z + h], [u, e[1], z + h]] : [[e[0], u, z], [e[0], u + b, z], [e[0], u + b, z + h], [e[0], u, z + h]]; return flaeche(P(...q), PAPIER, 5) + strich(`M${ecken(P(art === "l" ? [u + b / 2, e[1], z] : [e[0], u + b / 2, z]))}L${ecken(P(art === "l" ? [u + b / 2, e[1], z + h] : [e[0], u + b / 2, z + h]))}M${ecken(P(art === "l" ? [u, e[1], z + h / 2] : [e[0], u, z + h / 2]))}L${ecken(P(art === "l" ? [u + b, e[1], z + h / 2] : [e[0], u + b, z + h / 2]))}`, 3.5); };
    const tuer = flaeche(P([4.2, e[1], 0], [5.4, e[1], 0], [5.4, e[1], 44], [4.2, e[1], 44]), WEISS, 5) + `<circle cx="${r1(ipw(5.2, e[1], 22, s)[0])}" cy="${r1(ipw(5.2, e[1], 22, s)[1])}" r="5"/>`;
    const wandL = P([a[0], e[1], 0], [e[0], e[1], 0], [e[0], e[1], Z], [a[0], e[1], Z]), giebel = P([e[0], a[1], 0], [e[0], e[1], 0], [e[0], e[1], Z], [e[0], ml, F], [e[0], a[1], Z]);
    const ue = 0.35, dachV = P([a[0] - ue, e[1] + ue, Z - 4], [e[0] + ue, e[1] + ue, Z - 4], [e[0] + ue, ml, F + 3], [a[0] - ue, ml, F + 3]);
    let ziegel = ""; for (let i = 1; i < 5; i++) { const t = i / 5; ziegel += `M${ecken(P([a[0] - ue, mische(e[1] + ue, ml, t), mische(Z - 4, F + 3, t)]))}L${ecken(P([e[0] + ue, mische(e[1] + ue, ml, t), mische(Z - 4, F + 3, t)]))}`; }
    const dachH = P([e[0] + ue, ml, F + 3], [e[0] + ue, a[1] - ue, Z - 4], [e[0] - 0.4, a[1] - ue, Z - 4], [e[0] - 0.4, ml, F + 3]);
    const reflex = (art, u, z, h) => { const q = art === "l" ? [[u, e[1], z], [u + 0.9, e[1], z + h]] : [[e[0], u + 0.8, z], [e[0], u, z + h]]; return `M${ecken(P(q[0]))}L${ecken(P(q[1]))}`; };
    w.innerHTML = (kasten(2.1, 0, -12, 2.3, 17, 12, s, R, PAPIER) + kasten(0, 1.9, -12, 19, 2.3, 12, s, R, PAPIER) + kasten(0, 0, -12, 10.4, 9, 12, s, R, PAPIER)).replace(/stroke-width="[\d.]+"/g, 'stroke-width="5"') +
      `${flaeche(P([a[0], a[1], 0], [e[0], a[1], 0], [e[0], a[1], Z], [a[0], a[1], Z]), WEISS, 5)}${flaeche(P([a[0], a[1], 0], [a[0], e[1], 0], [a[0], e[1], Z], [a[0], ml, F], [a[0], a[1], Z]), WEISS, 5)}
      ${flaeche(P([a[0], a[1], 0], [e[0], a[1], 0], [e[0], e[1], 0], [a[0], e[1], 0]), WEISS, 5)}
      ${T("wandbild", 1.45, 3.4, 26)}${T("pflanze", 7.0, 1.9)}${T("sofa", 1.6, 2.6)}${T("sofa", 1.6, 4.0)}<g></g>
      <g>${flaeche(wandL, "none", 5)}${flaeche(giebel, "none", 5)}${flaeche(dachV, "none", 5)}${flaeche(dachH, "none", 5)}${strich(reflex("l", 1.9, 10, 40) + reflex("l", 6.6, 6, 16) + reflex("r", 5.0, 14, 30) + reflex("r", 1.7, 20, 34), 3.5)}</g>
      <g clip-path="url(#p8h-zu)">${flaeche(wandL, R, 5)}${fenster("l", 2.0, 20, 1.5, 24)}${fenster("l", 6.1, 20, 1.5, 24)}${tuer}${flaeche(giebel, WEISS, 5)}${fenster("r", 2.7, 20, 2.2, 24)}${flaeche(dachH, WEISS, 5)}${flaeche(dachV, WEISS, 5)}${strich(ziegel, 3.5)}</g><g></g><g></g>`;
    const g = [...w.children].filter(x => x.tagName === "g"); this.f = g[g.length - 5]; this.l = g[g.length - 2]; this.r = g[g.length - 1];
    this.of = ipw(5.2, 4.0, 0, s);
  },
  blatt: (x, y, w) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${rechteck(-52, -64, 104, 132, WEISS, 5)}${strich("M-34,-40H34M-34,-18H34M-34,4H34M-34,26H8", 3.5)}</g>`,
  zeige(f) {
    // Glas läuft von oben nach unten durch das Haus
    this.clip.setAttribute("y", r1(mische(-330, 660, weg(f, 26, 40))));
    const s = this.s, g = 2.9, [x, y] = this.of;
    // Sie tanzt mit einem Brief in der Hand: Gewicht von Fuß zu Fuß, die Arme gegenläufig
    const t = Math.sin(f * PI2 / 30), t2 = Math.sin(f * PI2 / 30 - .9), hebt = [Math.max(0, t), Math.max(0, -t)], still = MENSCH.weich(anteil(f, 92, 8)), vor = MENSCH.weich(anteil(f, 102, 9)), fs = fussstand(x, y, g, 20);
    const tanz = { x, y, g, blick: 20, huefte: [3.4 * t, .8 * Math.abs(t)], lehne: 3 * t2, kopf: { neig: 7 * t2 }, mund: "lachen", augen: "froh", beine: fs.map((q, i) => ({ fuss: [q.fuss[0], q.fuss[1] - 5 * hebt[i] * g * .5], winkel: 22 * hebt[i] })),
      arme: [{ winkel: [70 + 45 * t2, 40 + 20 * t], hand: "offen" }, { winkel: [66 - 24 * t2, 52 - 16 * t], hand: "faust", haelt: true }] };
    const steht = { x, y, g, blick: 20, huefte: [0, 0], lehne: 0, kopf: { neig: 0 }, mund: "o", augen: "gross", brauen: "hoch", beine: fs, arme: [{ winkel: [46, 70], hand: "offen" }, { winkel: [80, 40], hand: "faust", haelt: true }] };
    const O = y - 56 * g, z = f > 126 ? .7 * Math.sin(f * .8) : 0, deckt = { ...steht, blick: 0, beine: fussstand(x, y, g, 0), mund: "welle", brauen: "sorge", arme: [-1, 1].map(q => ({ zu: [x + q * 47 + z, O + 26], hand: "faust", haelt: true })), seh: [f < 146 ? -.9 : f < 170 ? .9 : -.9, .3] };
    let p = f < 92 ? tanz : vor <= 0 ? MENSCH.misch(tanz, steht, still) : MENSCH.misch(steht, deckt, vor); p.lid = MENSCH.lid(f, 4);
    const h = MENSCH.stelle(p).haende[1], hw = f < 92 ? 14 * t2 : 14 * t2 * (1 - still);
    p.ding = this.blatt(mische(h[0] + 14, x + z, vor), mische(h[1] - 40, O + 62, vor), hw * (1 - vor) + z);
    setze(this.f, f < 35 ? "" : MENSCH.zeichne(p));
    // Zwei kommen vorbei, bleiben stehen und schauen hinein; eine hält die Hand über die Augen
    const [r0, r9, l0, l9] = [[15.4, 3.0], [9.75, 3.0], [3.2, 14.4], [3.2, 8.1]].map(q => ipw(...q, 0, s));
    const a = spiel(f, { x: r0[0], y: r0[1], g, blick: 225, wer: "dutt", saat: 2 }, [[56, "geh", r9[0], { y: r9[1], blick: 225, takt: 10, schritt: 20 }], [158, 12, { lehne: 9, kopf: { neig: 4 }, arme: [{}, { winkel: [96, 104], hand: "offen" }] }]]);
    const b = spiel(f, { x: l0[0], y: l0[1], g, blick: 135, wer: "schirmmuetze", saat: 3 }, [[58, "geh", l9[0], { y: l9[1], blick: 135, takt: 10, schritt: 20 }], [168, 14, { lehne: 14, kopf: { neig: 7 }, arme: [{ winkel: [-24, 34] }, { winkel: [-24, 34] }] }]]);
    setze(this.r, f < 56 ? "" : MENSCH.zeichne(a)); setze(this.l, f < 60 ? "" : MENSCH.zeichne(b));
  }
};

/* ---- 65 Krümelspur ---- */
const kruemelspur = {
  n: 262,
  baue(svg) {
    svg.innerHTML = papierfrei("p8k-r") + boden(40, 1880, 850, 120) + "<g></g><g></g><g></g><g></g><g></g>";
    [this.kr, this.b, this.a, this.oben, this.karte] = [...svg.children].slice(-5);
    this.biss = [16, 38, 60, 82, 104]; this.art = ["haus", "uhr", "telefon", "herz", "kuchen"];
    const g = this.g = 4, Y = this.Y = 850; let i = 0;
    // Wurfbahn jedes Krümels: Abflug am Mund mit der Gehgeschwindigkeit, fällt, springt einmal kurz auf, bleibt liegen
    this.kruemel = this.biss.flatMap((t, j) => { const m = this.esser(t), v = (this.esser(t + 2).x - this.esser(t - 2).x) / 4; return Array.from({ length: 6 }, (_, k) => { const z = q => zufall(97 * j + 13 * k + q), boden = Y + 4 + 26 * z(1), y0 = Y - 72 * g + 8 * z(2), vy = -1.5 - 3 * z(3), G = 1.05, vx = v * .75 + 2.6 * (z(4) - .5), T = (-vy + Math.sqrt(vy * vy + 2 * G * (boden - y0))) / G, v2 = (G * T + vy) * (.2 + .14 * z(5)), T2 = 2 * v2 / G, r = 7 + 6 * z(6), n = 5 + Math.floor(3 * z(7));
      return { t: t + Math.floor(4 * z(8)), j, i: i++, x0: m.x + 17 * g, y0, vx, vy, G, T, T2, v2, boden, dreh: 400 * (z(9) - .5), form: Array.from({ length: n }, (_, q) => { const a = q / n * PI2; return [r * (.75 + .5 * zufall(31 * k + q + j)) * Math.cos(a), r * (.65 + .4 * zufall(17 * k + q + 3 * j)) * Math.sin(a)]; }) }; }); });
    this.kruemel.forEach(k => { k.x = k.x0 + k.vx * (k.T + .35 * k.T2); let a = 0; while (a < 200 && this.sucher(a).x + 47 * g < k.x) a++; k.auf = Math.max(a, k.t + k.T + k.T2 + 2) + (k.i % 6) * 1.5; });
  },
  esser(f) { return spiel(f, { x: 600, y: this.Y, g: this.g, blick: 90, mund: "laecheln", saat: 2 }, [[4, "geh", 1560, { schritt: 18, takt: 12 }], [196, 16, { blick: 300, brauen: "hoch", mund: "klein", seh: [-.8, 0] }], [222, 12, { mund: "schief", brauen: "skeptisch", kopf: { neig: 6 } }]]); },
  sucher(f) { return spiel(f, { x: 190, y: this.Y, g: this.g, blick: 90, wer: "fedora", mund: "gerade", brauen: "skeptisch", saat: 5 }, [[4, "geh", 1180, { schritt: 17.5, takt: 12 }]]); },
  keks(x, y, b) {
    const p = []; for (let i = 0; i < 44; i++) { const a = i / 44 * PI2 - 0.6; let r = 36; for (let k = 0; k < b; k++) { const c = Math.PI + .55 + k * .55, e = Math.abs(((a - c + Math.PI * 5) % PI2) - Math.PI); if (e < 0.34) r = Math.min(r, 21 + 12 * (e / 0.34) ** 2); } p.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
    return flaeche(p, WEISS, 5) + [[14, -14], [18, 8], [2, 18], [6, -2]].map(([u, v]) => `<rect x="${r1(x + u - 4)}" y="${r1(y + v - 4)}" width="8" height="8" transform="rotate(${20 * u} ${r1(x + u)} ${r1(y + v)})"/>`).join("");
  },
  lupe: (h, m) => { const d = Math.hypot(m[0] - h[0], m[1] - h[1]), w = Math.atan2(m[1] - h[1], m[0] - h[0]) * 180 / Math.PI; return `<g transform="translate(${r1(h[0])} ${r1(h[1])}) rotate(${r1(w)})">${rechteck(-26, -8, Math.max(d - 34, 0), 16, WEISS, 5)}${rechteck(d - 62, -6, 18, 12, INK, 2)}<circle cx="${r1(d)}" r="43" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><circle cx="${r1(d)}" r="34" fill="${PAPIER}" stroke="${INK}" stroke-width="3.5"/></g>${strich(`M${r1(m[0] - 20)},${r1(m[1] - 4)}A21,21 0 0 1 ${r1(m[0] - 4)},${r1(m[1] - 20)}`, 3.5, RUND)}`; },
  zeitung(x, y, auf, w = 112, h = 170) {
    // Zwei Hälften klappen um den Falz auf; die äußeren Kanten stehen näher und sind darum etwas höher
    const b = w * auf, k = 12 * (1 - auf) + 6, H = h / 2, seite = q => { const X = u => x + q * b * u, S = u => k * u, z = (u, v, U) => `M${r1(X(u))},${r1(y + v + S(u))}L${r1(X(U))},${r1(y + v + S(U))}`; return flaeche([[x, y - H], [X(1), y - H + k], [X(1), y + H + k], [x, y + H]], WEISS, 5) + (auf < .3 ? "" : q < 0 ? strich([-6, 14, 34, 54].map(v => z(.16, v, .86)).join(""), 3.5) + flaeche([[X(.16), y - 62 + S(.16)], [X(.86), y - 62 + S(.86)], [X(.86), y - 34 + S(.86)], [X(.16), y - 34 + S(.16)]], INK, 1) : flaeche([[X(.16), y - 62 + S(.16)], [X(.86), y - 62 + S(.86)], [X(.86), y + 6 + S(.86)], [X(.16), y + 6 + S(.16)]], "url(#p8k-r)", 3.5) + strich([28, 48].map(v => z(.16, v, .86)).join("") + z(.16, 66, .6), 3.5)); };
    return seite(-1) + seite(1);
  },
  zeige(f) {
    const { g, Y } = this, n = this.biss.filter(t => f >= t).length;
    // Der Esser geht, führt den Keks alle paar Schritte zum Mund und kaut
    const p = this.esser(f), nah = Math.max(0, ...this.biss.map(t => MENSCH.weich(anteil(f, t - 8, 7)) - MENSCH.weich(anteil(f, t + 3, 8)))), kaut = this.biss.some(t => f > t + 3 && f < t + 14), dr = MENSCH.weich(anteil(f, 196, 16)), nr = dr > .5 ? 1 : 0;
    if (f < 196) { p.arme = [{ zu: [p.x + mische(24, 21, nah) * g, Y - mische(50, 64, nah) * g], hand: "faust", haelt: true }, p.arme[1]]; p.mund = nah > .6 ? "staunen" : kaut ? (f % 8 < 4 ? "schief" : "gerade") : "laecheln"; if (kaut) p.augen = "froh"; }
    else p.arme = [{ zu: [p.x + mische(24, -23, dr) * g, Y - 48 * g], hand: "faust", haelt: true, lage: "vorn" }, { winkel: [mische(0, 14, dr), mische(15, 20, dr)] }];
    const hk = MENSCH.stelle(p).haende[0]; p.ding = this.keks(hk[0] + mische(8, -6, dr), hk[1] - 26, n); setze(this.a, MENSCH.zeichne(p));
    // Der Sammler geht gebückt mit der Lupe; bleibt der Esser stehen, richtet er sich auf und schlägt die Zeitung auf
    const q = this.sucher(f), hoch = MENSCH.weich(anteil(f, 180, 12)), d2 = MENSCH.weich(anteil(f, 184, 12)), auf = MENSCH.weich(anteil(f, 196, 11)), lugt = MENSCH.weich(anteil(f, 218, 10));
    q.lehne = 27 * (1 - hoch) + (f < 180 ? 1.5 * Math.sin(f * .26) : 0); q.kruemme = 20 * (1 - hoch); q.kopf = { neig: 4 * (1 - hoch) }; q.blick = mische(90, 8, d2); q.beine = f < 184 ? q.beine : [0, 1].map(i => { const a = fussstand(q.x, Y, g, 90)[i].fuss, b = fussstand(q.x, Y, g, 8)[i].fuss, t = MENSCH.weich(anteil(f, 184 + 5 * i, 7)); return { fuss: [mische(a[0], b[0], t), mische(a[1], b[1], t) - 9 * Math.sin(Math.PI * t)] }; });
    if (f >= 188) { q.augen = "gross"; q.brauen = "hoch"; q.seh = [.9, 0]; }
    const LH = [q.x + 33 * g, Y - 27 * g], wo = mische(29, 0, hoch);
    if (hoch <= 0) { q.arme = [{ zu: LH, hand: "faust", haelt: true }, { winkel: [-30, 62] }]; q.ding = this.lupe(LH, [q.x + 47 * g, Y - 13 * g]); }
    else {
      // Die Lupe verschwindet hinter der Zeitung, beide Hände fassen ihre äußeren Kanten
      const zy = Y - (f < 200 ? mische(50, 64, MENSCH.weich(anteil(f, 188, 12))) : mische(64, 55, lugt)) * g, zb = mische(12, 112, auf), zeit = f >= 190, u = MENSCH.weich(anteil(f, 180, 15)), gr = s => ({ zu: [q.x + s * (zb - 6), zy + 34], hand: "faust", haelt: true });
      q.arme = [{ von: { zu: LH, hand: "faust", haelt: true }, nach: gr(-1), t: u }, { von: { von: { winkel: [-30, 62] }, nach: {}, t: MENSCH.weich(anteil(f, 180, 8)) }, nach: gr(1), t: MENSCH.weich(anteil(f, 187, 10)), haelt: true }];
      const h = MENSCH.stelle(q).haende; q.ding = (auf < .5 ? this.lupe(h[0], [mische(q.x + 47 * g, q.x + 10, u), mische(Y - 13 * g, zy + 10, u)]) : "") + (zeit ? this.zeitung(q.x, zy, Math.max(auf, .1)) : "");
    }
    setze(this.b, MENSCH.zeichne(q));
    // Krümel fallen, liegen und fliegen gesammelt in den Steckbrief
    let k = "", o = ""; const S = j => [878 + j * 86, 204], gef = this.art.map((_, j) => Math.max(...this.kruemel.filter(c => c.j === j).map(c => c.auf)));
    for (const c of this.kruemel) {
      const t = f - c.t; if (t < 0) continue; const e = (f - c.auf) / 20; if (e >= 1) continue;
      let x, y, w; if (t < c.T) { x = c.x0 + c.vx * t; y = c.y0 + c.vy * t + c.G * t * t / 2; w = c.dreh * t / c.T; } else { const v = Math.min(t - c.T, c.T2); x = c.x0 + c.vx * (c.T + .35 * v); y = c.boden - c.v2 * v + c.G * v * v / 2; w = c.dreh * (1 + .2 * v / c.T2); }
      const m = (X, Y2) => `<g transform="translate(${r1(X)} ${r1(Y2)}) rotate(${r1(w + (e > 0 ? 200 * e : 0))})">${flaeche(c.form, c.i % 3 ? INK : WEISS, 3)}</g>`;
      if (e > 0) { const u = MENSCH.weich(e), z = S(c.j); o += m(mische(x, z[0], u) - 60 * Math.sin(Math.PI * u), mische(y, z[1], u)); } else k += m(x, y);
    }
    setze(this.kr, k); setze(this.oben, o);
    const voll = gef.map(a => plopp(f, a + 15, 8)), V = voll.reduce((s, a) => s + Math.min(a, 1), 0) / 5;
    let s = `<g transform="translate(626 90)"><rect x="12" y="12" width="668" height="228"/>${rechteck(0, 0, 668, 228, WEISS, 5)}<g transform="translate(106 114)">${portrait(0, 0, 2.1, voll[0] < .5, voll[0] < .5 ? "url(#p8k-r)" : WEISS).replace(/stroke-width="5"/g, 'stroke-width="2.4"').replace(/stroke-width="3"/g, 'stroke-width="1.7"')}</g>`;
    this.art.forEach((a, j) => { const x = 252 + j * 86; s += `<rect x="${x - 36}" y="58" width="72" height="72" fill="none" stroke="${INK}" stroke-width="3.5" stroke-dasharray="10 8"/>` + (voll[j] > .01 ? `<g transform="translate(${x} 94) scale(${voll[j].toFixed(3)})">${sinnbild(a, 0, 0, 1)}</g>` + strich(`M${x - 34},158h${r1(68 * Math.min(voll[j], 1))}`, 5) : ""); });
    setze(this.karte, s + (V > .01 ? strich(`M218,192h${r1(412 * V)}`, 5) : "") + "</g>");
  }
};

/* ---- 66 Datendiät ---- */
const datendiaet = {
  n: 234,
  baue(svg) {
    svg.innerHTML = papierfrei("p8d-r") + boden(150, 1770, 838, 130) + "<g></g><g></g><g></g>";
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
    const arm = q => { const sx = X + q * (bb + bauch * 0.2 - 10), sy = oben + 128, w = mische(0.25, 2.75, auf), e = [sx + q * 88 * Math.sin(w), sy + 88 * Math.cos(w)], h = [e[0] + q * 82 * Math.sin(w * 1.06), e[1] + 82 * Math.cos(w * 1.06)]; if (flex > 0) { const e2 = [sx + q * 92, sy + 12], h2 = [sx + q * 74, sy - 82]; for (const i of [0, 1]) { e[i] = mische(e[i], e2[i], flex); h[i] = mische(h[i], h2[i], flex); } } const z = [[sx, sy], e, h]; return zug(z, 44, INK) + `<circle cx="${r1(h[0])}" cy="${r1(h[1])}" r="27" fill="${WEISS}" stroke="${INK}" stroke-width="5.5"/>` + zug(z, 33, WEISS); };
    // Körper: Blatt, das sich nach den Seiten wölbt, mit umgeknickter Ecke
    const L = X - bb, R = X + bb, my = (oben + y0) / 2 + 40, ek = Math.min(58, br * 0.2);
    let g = bein(-1) + bein(1) + arm(-1) + `<path d="M${r1(L)},${r1(oben)}H${r1(R - ek)}L${r1(R)},${r1(oben + ek)}Q${r1(R + bauch)},${r1(my)} ${r1(R)},${r1(y0)}H${r1(L)}Q${r1(L - bauch)},${r1(my)} ${r1(L)},${r1(oben)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich(`M${r1(R - ek)},${r1(oben)}V${r1(oben + ek)}H${r1(R)}`, 6);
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
      if (k === 8 && f >= 184 && f < 216) { const q = plopp(f, 184, 9); g += `<g transform="translate(${r1(X)} ${r1(y + 2)}) scale(${q.toFixed(3)})">${rechteck(-32, -32, 64, 64, GRUEN, 5)}${haken(0, 3, 44, 9)}</g>`; }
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
  n: 268,
  baue(svg) {
    svg.innerHTML = papierfrei("p8s-r") + "<g></g><g></g><g></g><g></g>";
    [this.tueren, this.bund, this.f, this.vorn] = [...svg.children].slice(-4);
    const D = this.D = 330, HI = this.HI = 782 - 846; let g = boden(-600, 1470, 850, 110) + `<g transform="translate(0 ${HI})">`; // Türen stehen auf der hinteren Kante des Bodens
    for (let i = -1; i < 5; i++) { const x = i * D, t = (i + 8) % 4; g += rechteck(x - 112, 250, 224, 596, "url(#p8s-r)", 5) + rechteck(x - 88, 274, 176, 572, WEISS, 5) + [rechteck(x - 58, 310, 116, 150, PAPIER, 3.5) + rechteck(x - 58, 650, 116, 150, WEISS, 3.5), rechteck(x - 58, 310, 116, 90, PAPIER, 3.5) + rechteck(x - 58, 430, 116, 90, PAPIER, 3.5) + rechteck(x - 58, 650, 116, 150, WEISS, 3.5), rechteck(x - 58, 310, 116, 210, PAPIER, 3.5), rechteck(x - 58, 310, 116, 60, PAPIER, 3.5) + strich(`M${x - 58},650h116M${x - 58},680h116M${x - 58},710h116`, 3.5)][t] + this.schloss(x + 58, 570); }
    this.tueren.innerHTML = g + "</g>";
  },
  schloss: (x, y) => rechteck(x - 16, y - 34, 32, 74, WEISS, 3.5) + `<circle cx="${x}" cy="${y - 14}" r="9" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/><circle cx="${x}" cy="${y + 14}" r="5"/><path d="M${x - 3},${y + 14}h6l3,16h-12Z"/>`,
  /* Schlüssel: Loch bei (0, 0), Spitze unten; w ist die Strichstärke im Bild geteilt durch das Maß */
  schluessel(i, w) {
    const a = (d, q = w, z = WEISS) => `<path d="${d}" fill="${z}" stroke="${INK}" stroke-width="${q.toFixed(2)}" stroke-linejoin="round"/>`, i3 = i % 3, w2 = w * .7;
    if (i3 === 0) return a("M-12,44V136L-2,148L12,138V128L5,121L12,113V104L6,97L12,89V80L7,74L12,66V44Z") + a("M-3,50V136", w2) + a("M-30,14Q-32,-18 0,-20Q32,-18 30,14Q28,40 14,46H-14Q-28,40 -30,14Z") + `<circle r="9" fill="${PAPIER}" stroke="${INK}" stroke-width="${w2.toFixed(2)}"/>`;               // Zylinderschlüssel
    if (i3 === 1) return a("M-6,50H6V152H-6Z") + a("M6,112H34V124H22V132H34V146H6Z") + a("M-11,48H11V58H-11Z") + `<path d="M0,-22A32,32 0 1 1 -.1,-22ZM0,-9A19,19 0 1 0 .1,-9Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w.toFixed(2)}" fill-rule="evenodd"/>`;  // Bartschlüssel
    return a("M-10,52V132L0,146L10,132V52Z") + a("M0,58V130", w2) + a("M-10,70h7M-10,84h7M-10,98h7M-10,112h7M10,77h-7M10,91h-7M10,105h-7M10,119h-7", w2) + a("M-26,-18H26V34L14,52H-14L-26,34Z") + a("M-14,16H14V32H-14Z", w2) + `<circle r="8" fill="${PAPIER}" stroke="${INK}" stroke-width="${w2.toFixed(2)}"/>`;                                  // Sicherheitsschlüssel
  },
  zeige(f) {
    const { D } = this, g = 4, Y = 850, halt = f >= 222;
    // Gang in der Welt: erst flott, dann zieht der Bund und die Schritte werden kurz
    const p = spiel(f, { x: -170, y: Y, g, blick: 90, mund: "laecheln", saat: 3 }, [[2, "geh", 1.42 * D, { schritt: 21, takt: 11 }], [104, "geh", 2.62 * D, { schritt: 14.5, takt: 14 }], [204, "geh", 2.86 * D, { schritt: 10, takt: 17 }]]);
    const T = this.T || (this.T = [0, 1, 2, 3].map(i => { let a = 0; while (a < 215 && spiel(a, { x: -170, y: Y, g, blick: 90 }, [[2, "geh", 1.42 * D, { schritt: 21, takt: 11 }], [104, "geh", 2.62 * D, { schritt: 14.5, takt: 14 }]]).x < [-.25, .62, 1.42, 2.3][i] * D + 20) a++; return a; })), TT = [T[0], T[1], T[2] + 6, T[2] + 34, T[3], T[3] + 22], tuer = [0, 1, 1, 2, 2, 3];
    const wucht = TT.reduce((s, t) => s + MENSCH.weich(anteil(f, t + 14, 14)), 0), schwer = MENSCH.weich((wucht - 1.4) / 2.6), kam = p.x - mische(560, 1240, MENSCH.weich((p.x + 170) / (2.86 * D + 170)));
    schiebe(this.tueren, -kam, 0); const X = p.x - kam, vs = q => [q[0] - kam, q[1]];
    p.beine = p.beine.map(b => ({ ...b, fuss: vs(b.fuss) })); p.x = X;
    // Der Riemen läuft über die Schulter; am Ende stützt sie sich auf die Knie und schnauft
    const aus = MENSCH.weich(anteil(f, 240, 14)), stemm = schwer * (1 - aus) * (p.unterwegs || !halt ? 1 : .55), atm = halt ? Math.sin((f - 240) * .3) : 0;
    p.lehne = mische(3 + 17 * stemm, 30 + 2 * atm, aus); p.kruemme = 6 * stemm + 16 * aus; p.kopf = { neig: 5 * stemm + 5 * aus, dy: 0 }; p.huefte = [-3 * stemm - 5 * aus, (p.huefte?.[1] || 0) + 1.2 * stemm + 3 * aus];
    p.mund = aus > .4 ? (f % 20 < 10 ? "o" : "klein") : schwer > .7 ? "schief" : schwer > .3 ? "gerade" : "laecheln"; p.augen = schwer > .75 && aus < .4 ? "kneifen" : "punkt"; if (schwer > .4) p.brauen = "sorge";
    const griff = s => ({ zu: [X + (15 + 7 * stemm + (s ? 5 : 0)) * g, Y - (45 - 3 * stemm - (s ? 3 : 0)) * g], hand: "faust", haelt: true }), knie = s => ({ zu: [X + (s ? 14 : 11) * g, Y - 21 * g], hand: "locker" });
    p.arme = [0, 1].map(s => { const a = s && schwer < .35 ? { von: p.arme[1], nach: griff(1), t: MENSCH.weich(schwer / .35) } : griff(s); return aus > 0 ? { von: griff(s), nach: knie(s), t: aus } : a; });
    const S0 = MENSCH.stelle(p), h = S0.haende[0], sch = S0.schulter?.[0] || [X, Y - 57 * g], R = mische(24, 92, Math.min(wucht / 6, 1)), S = mische(.42, 1.04, Math.min(wucht / 6, 1));
    const rutscht = MENSCH.weich(anteil(f, 240, 8)), bx = X - mische(22 * g, 290 + R * .4, schwer), fach = MENSCH.weich(schwer * 2.4), by = mische(Y - 46 * g, Y - 4 - R, schwer) + 4 * Math.sin(f * .3) * (1 - schwer);
    // Schlüssel hängen am Ring; am Boden liegen sie nach hinten gefächert
    let k = ""; TT.forEach((t, j) => { if (f < t + 17) return; const sj = S * (.86 + .24 * zufall(j + 2)), tief = Math.acos(Math.min(Math.max((Y - 14 - by) / (R + 150 * sj), -1), 1)) * 180 / Math.PI + 4, w0 = (j - 2.5) * 20 + 9 * Math.sin(f * .3 + j * 1.7), eng = by + R + 150 * sj > Y - 6, w = Math.max(eng ? tief : -90, mische(w0, tief + j * 12 + (halt ? 0 : 1.6 * Math.sin(f * .5 + j)), fach)), a = w * Math.PI / 180; k += `<g transform="translate(${r1(bx - Math.sin(a) * R)} ${r1(by + Math.cos(a) * R)}) rotate(${r1(w)}) scale(${sj.toFixed(3)})">${this.schluessel(j, 5 / sj)}</g>`; });
    const ring = `<circle cx="${r1(bx)}" cy="${r1(by)}" r="${r1(R)}" fill="none" stroke="${INK}" stroke-width="15"/><circle cx="${r1(bx)}" cy="${r1(by)}" r="${r1(R)}" fill="none" stroke="${WEISS}" stroke-width="6"/>`;
    const an = [bx + R * mische(.3, .95, schwer), by - R * mische(.95, .3, schwer)], ob = [sch[0] - 3 * g, sch[1] - 6 * g], band = d => strich(d, 13, RUND) + strich(d, 5, RUND).replace(INK, WEISS), boden2 = [X - 120, Y - 6];
    const hin = rutscht >= .5 ? band(`M${ecken([an])}Q${r1(an[0] + 60)},${Y - 4} ${ecken([boden2])}`) : band(`M${ecken([an])}Q${r1((an[0] + ob[0]) / 2)},${r1((an[1] + ob[1]) / 2 + (halt ? 30 : 12))} ${ecken([ob])}`);
    const hinter = k + ring + hin;
    if (rutscht < .5) p.ding = band(`M${ecken([ob])}Q${r1(sch[0] + 5 * g)},${r1(sch[1] - 5 * g)} ${ecken([h])}l3,26`);
    setze(this.f, MENSCH.zeichne(p));
    // Der neue Schlüssel springt aus dem Schloss an den Ring
    let v = ""; TT.forEach((t, j) => { const u = anteil(f, t, 17); if (u <= 0 || u >= 1) return; const q = MENSCH.weich(u), x0 = tuer[j] * D + 58 - kam - (j ? 0 : 0), m = mische(.42, S, q); v += `<g transform="translate(${r1(mische(x0, bx, q))} ${r1(mische(584 + this.HI, by + R, q) - 130 * 4 * u * (1 - u))}) rotate(${r1(-90 + 450 * q)}) scale(${m.toFixed(3)})">${this.schluessel(j, 5 / m)}</g>`; });
    setze(this.bund, hinter + v); v = "";
    if (schwer > .8 && !halt) { const s = (kam * .8) % 60; v += strich(`M${r1(bx - R - 150 - s)},${Y + 14}h-46M${r1(bx - R - 90 - s)},${Y + 26}h-34`, 5); }
    if (f >= 246) for (let j = 0; j < 2; j++) { const u = ((f - 246 + j * 11) % 22) / 22; v += `<path d="M0,-13Q10,0 0,9Q-10,0 0,-13Z" transform="translate(${r1(X + 190 + 26 * u + 22 * j)} ${r1(545 + 20 * j - 30 * u + 80 * u * u)})" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>`; }
    setze(this.vorn, v);
  }
};

/* ---- 97 Schredder mit Gedächtnis ---- */
const schredder = {
  n: 246,
  baue(svg) {
    svg.innerHTML = papierfrei("p8r-r") + boden(60, 1860, 850, 130) + "<g></g><g></g><g></g><g></g><g></g><g></g>";
    [this.hinten, this.blatt1, this.masch, this.kopien, this.karton, this.f] = [...svg.children].slice(-6);
    const kiste = (x, b) => rechteck(x, 380, b, 320, INK, 5), bein = x => rechteck(x, 736, 46, 116, WEISS, 5);
    this.masch.innerHTML = bein(740) + bein(1384) + kiste(710, 190) + rechteck(728, 400, 154, 280, WEISS, 4) + kiste(1220, 250) + rechteck(696, 456, 24, 208, INK, 3) + rechteck(1460, 456, 24, 208, INK, 3) + rechteck(700, 700, 780, 40, "url(#p8r-r)", 5) + "<g></g><g></g>";
    [this.zahn, this.ged] = [...this.masch.children].slice(-2);
    // offener Karton, in den die heilen Blätter fallen
    this.hinten.innerHTML = flaeche([[1560, 716], [1820, 716], [1840, 738], [1540, 738]], "url(#p8r-r)", 5);
    this.karton.innerHTML = rechteck(1540, 738, 300, 118, WEISS, 5) + strich("M1650,738v30h80v-30", 3.5) + flaeche([[1540, 738], [1520, 772], [1610, 772], [1620, 738]], WEISS, 5) + flaeche([[1840, 738], [1860, 772], [1770, 772], [1760, 738]], WEISS, 5);
  },
  inhalt: () => `<g transform="translate(-76 -8)">${portrait(0, 0, 1.5).replace(/stroke-width="[\d.]+"/g, 'stroke-width="3"')}</g>` + strich("M-8,-54H116M-8,-24H116M-8,6H80M-116,74H116", 5),
  blatt(x, y, w = 0) { return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${rechteck(-138, -98, 276, 196, WEISS, 5)}${this.inhalt()}</g>`; },
  zeige(f) {
    const g = 4.1, FY = 850, Y = 560, halb = 138, hh = 98;
    // Sie trägt den Ausweis zum Schlitz, schiebt ihn mit beiden Händen hinein und lässt los, wenn die Zähne ihn haben
    const p = spiel(f, { x: 120, y: FY, g, blick: 90, mund: "laecheln", saat: 4 }, [[3, "geh", 330, { schritt: 17, takt: 12 }], [84, 10, { mund: "froh", augen: "froh", blick: 45 }], [132, 8, { blick: 50, augen: "gross", brauen: "hoch", mund: "staunen" }], [182, 12, { blick: 38, brauen: "sorge", mund: "welle" }]]);
    const schieb = MENSCH.weich(anteil(f, 54, 14)), los = f - 68, kante = los < 0 ? p.x + mische(24, 31, schieb) * g : 330 + 31 * g + 11.5 * los, bx = kante + halb, haelt = f < 72;
    p.lehne = (p.lehne || 0) + 9 * schieb * (1 - MENSCH.weich(anteil(f, 74, 10)));
    const am = i => ({ zu: [Math.min(kante, 330 + 32 * g) + 14, Y + (i ? 18 : 50)], hand: "faust", haelt: !i, lage: i ? "hinten" : undefined }), frei = MENSCH.weich(anteil(f, 72, 9));
    // zufrieden: die Hände abklopfen; dann Schreck, Hände am Kopf
    const klopf = 1.7 * Math.sin(f * .75), ab = [0, 1].map(i => ({ zu: [p.x + (i ? 21 - klopf : 17 + klopf) * g, FY - (i ? 47 : 45) * g + 5 * klopf * (i ? -1 : 1)], hand: "offen" })), kopf = [{ zu: [p.x - 9 * g, FY - 76 * g], hand: "offen" }, { zu: [p.x + 15.5 * g, FY - 80 * g], hand: "offen" }], k1 = MENSCH.weich(anteil(f, 124, 10)), k2 = MENSCH.weich(anteil(f, 186, 12)), zeigt = [{ winkel: [30, 40], hand: "offen" }, { winkel: [40, 40], hand: "offen" }];
    p.arme = [0, 1].map(i => haelt ? am(i) : f < 90 ? { von: am(i), nach: ab[i], t: MENSCH.weich(anteil(f, 72, 14)) } : f < 134 ? { von: ab[i], nach: zeigt[i], t: k1 } : { von: zeigt[i], nach: kopf[i], t: k2 });
    if (f >= 150) p.kopf = { neig: 4 * Math.sin((f - 150) * .16) * (f > 186 ? 1 : 0) };
    // Blatt: ganz vor dem Schneidwerk, in Streifen dahinter, heil hinter dem Gedächtnis
    const l = bx - halb, r = bx + halb, teil = (von, bis, id) => { const a = Math.max(von, l - 6), b = Math.min(bis, r + 6); return b - a < 2 ? "" : `<clipPath id="p8r-${id}"><rect x="${r1(a)}" y="${Y - 120}" width="${r1(b - a)}" height="240"/></clipPath><g clip-path="url(#p8r-${id})">${this.blatt(bx, Y)}</g>`; };
    let streifen = ""; { const a = Math.max(895, l), b = Math.min(1225, r); if (b - a > 2) for (let i = 0; i < 8; i++) { const y0 = Y - hh + i * 24.5, o = [], v = (u, d) => { const w = Math.sin((u - 895) / 330 * Math.PI); return [u, y0 + d + (i - 3.5) * 9 * w + 11 * w * Math.sin(u * .04 + i * 1.9 - f * .2)]; }; for (let j = 0; j <= 10; j++) o.push(mische(a, b, j / 10)); streifen += flaeche([...o.map(u => v(u, 0)), ...o.slice().reverse().map(u => v(u, 24.5))], WEISS, 3.5); for (let j = 0; j < 9; j++) { const q = l + 14 + j * 29; if (zufall(i * 13 + j) > .45 && q > a + 4 && q + 19 < b - 4) streifen += strich(`M${ecken([v(q, 12)])}L${ecken([v(q + 19, 12)])}`, 4); } } }
    const vor = teil(-200, 712, "a"); if (f < 72) { p.ding = vor; } setze(this.blatt1, (f < 72 ? "" : vor) + streifen);
    // Was hinten herauskommt: erst das eine Blatt, dann noch eins und noch eins aus dem Gedächtnis
    const start = [68 + (1222 - (330 + 31 * g)) / 11.5 - 26, 164, 188], ruhe = [[1672, 690, -4], [1706, 676, 5], [1684, 656, -2]]; let k = "";
    start.forEach((t, i) => {
      const d = f - t, x = 1338 + 11.5 * d; if (d < 0) return; const kipp = 1500 + 100, dk = d - (kipp - 1338) / 11.5;
      if (dk < 0) { k += `<clipPath id="p8r-k${i}"><rect x="1472" y="380" width="448" height="400"/></clipPath><g clip-path="url(#p8r-k${i})">${this.blatt(x, Y)}</g>`; return; }
      const [zx, zy, zw] = ruhe[i], T = 13, u = Math.min(dk / T, 1), nach = dk > T ? -7 * Math.sin(Math.PI * Math.min((dk - T) / 7, 1)) : 0; k += this.blatt(mische(kipp, zx, 1 - (1 - u) ** 2), mische(Y, zy, u * u) + nach, zw * u + 9 * Math.sin(Math.PI * u));
    });
    setze(this.kopien, k);
    const dreh = (Math.min(Math.max(f, 58), 118) - 58) * 9, rad = (y, w) => `<g transform="translate(805 ${y}) rotate(${w})"><circle r="42" fill="none" stroke="${INK}" stroke-width="13" stroke-dasharray="${r1(42 * PI2 / 16)}"/><circle r="35" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><path d="M-12,0H12M0,-12V12" stroke="${INK}" stroke-width="3.5"/></g>`;
    setze(this.zahn, rad(462, dreh) + rad(552, -dreh + 22) + rad(642, dreh));
    const m = plopp(f, 100, 9), druckt = start.slice(1).some(t => f >= t - 8 && f < t + 26), blink = druckt && f % 14 < 7;
    setze(this.ged, rechteck(1252, 404, 186, 176, PAPIER, 5) + (m > .02 ? `<g transform="translate(1345 492) scale(${m.toFixed(3)})">${portrait(0, 0, 1.7).replace(/stroke-width="[\d.]+"/g, 'stroke-width="3"')}</g>` : strich("M1290,492h22M1334,492h22M1378,492h22", 5)) + strich("M1252,612h130M1252,640h130M1252,668h90", 4.5).replace(INK, WEISS) + rechteck(1404, 610, 34, 26, blink ? INK : WEISS, 3.5));
    setze(this.f, MENSCH.zeichne(p));
  }
};

/* ---- 98 Maskenball der Akten ---- */
/* Akte mit Beinen, die stehen und tanzen kann: x, y Standmitte; fuss: je Fuß [x, Höhe]; huefte: [dx, dy]; neig in Grad; g Maß */
function akteTanzt(o) {
  const { x, y, g = 1, fuss, huefte = [0, 0], neig = 0 } = o, w = neig * Math.PI / 180, H = [x + huefte[0] * g, y - (52 - huefte[1]) * g], p = [huefte[0], 0];
  const bein = i => { const s = i ? 1 : -1, a = [H[0] + s * 32 * g * Math.cos(w), H[1] + s * 32 * g * Math.sin(w) - 4], b = [x + fuss[i][0] * g, y - (7 + fuss[i][1]) * g], d = Math.min(Math.hypot(b[0] - a[0], b[1] - a[1]), 61 * g), h = Math.sqrt(Math.max((31 * g) ** 2 - (d / 2) ** 2, 0)) * (o.dreht || s), k = [(a[0] + b[0]) / 2 + h * .9, (a[1] + b[1]) / 2 - Math.abs(h) * .15]; return strich(`M${ecken([a])}L${ecken([k])}L${ecken([b])}h${r1((o.dreht || s) * 21 * g)}`, 11 * g, RUND); };
  // akte() zeichnet Rumpf, Gesicht und Arme; ihre eigenen Beine bleiben weg
  const rumpf = akte({ ...o, geh: null }).replace(/^(<path[^>]*\/>){2}/, "").replace('stroke-width="8"', `stroke-width="${(5.5 / g).toFixed(2)}"`).replace(/stroke-width="12"/g, `stroke-width="${(10 / g).toFixed(2)}"`);
  return bein(0) + bein(1) + `<g transform="translate(${r1(H[0])} ${r1(H[1])}) rotate(${r1(neig)}) scale(${g}) translate(0 52)">${rumpf}</g>`;
}
const maskenball = {
  n: 250,
  baue(svg) {
    // Festsaal: Wimpel, Lampions, Stehtisch mit Bowle, Luftschlangen und Konfetti auf der Tanzfläche
    let w = ""; for (const [x0, x1] of [[-20, 660], [660, 1260], [1260, 1940]]) { const n = 7, y = u => 30 + 110 * 4 * u * (1 - u); let d = `M${x0},30`; for (let i = 1; i <= 24; i++) d += `L${r1(mische(x0, x1, i / 24))},${r1(y(i / 24))}`; w += strich(d, 3.5); for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = mische(x0, x1, u); w += flaeche([[x - 24, y(u - .03)], [x + 24, y(u + .03)], [x, y(u) + 56]], i % 2 ? "url(#p8m-r)" : WEISS, 3.5); } }
    const lampion = (x, y) => strich(`M${x},-10V${y}`, 3.5) + flaeche([[x - 24, y], [x + 24, y], [x + 44, y + 26], [x + 44, y + 82], [x + 24, y + 108], [x - 24, y + 108], [x - 44, y + 82], [x - 44, y + 26]], WEISS, 5) + strich(`M${x - 44},${y + 26}H${x + 44}M${x - 44},${y + 54}H${x + 44}M${x - 44},${y + 82}H${x + 44}M${x},${y + 108}v26M${x - 9},${y + 108}v18M${x + 9},${y + 108}v18`, 3.5);
    const glas = (x, y) => strich(`M${x},${y}V${y - 26}M${x - 13},${y}h26`, 3.5) + flaeche([[x - 14, y - 58], [x + 14, y - 58], [x, y - 26]], WEISS, 3.5);
    const tisch = strich("M150,600V806M150,806L104,822M150,806L196,822", 7, RUND) + rechteck(52, 586, 196, 16, WEISS, 5) + `<path d="M66,520H176L160,584H82Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich("M72,542H170", 3.5) + strich("M150,520L186,474", 5, RUND) + glas(208, 584) + glas(232, 584);
    let k = ""; for (let i = 0; i < 26; i++) { const x = 90 + 1740 * zufall(i + 3), y = 800 + 92 * zufall(i + 50); k += `<rect x="${r1(x)}" y="${r1(y)}" width="11" height="6" transform="rotate(${r1(180 * zufall(i + 9))} ${r1(x)} ${r1(y)})"${i % 2 ? "" : ` fill="${WEISS}" stroke="${INK}" stroke-width="2.5"`}/>`; }
    const schlange = (x, y) => strich(`M${x},${y}q18,-16 32,0t32,0t32,0t32,0`, 3.5, RUND);
    svg.innerHTML = papierfrei("p8m-r") + w + lampion(330, 175) + lampion(960, 205) + lampion(1590, 175) + boden(40, 1880, 850, 150) + k + schlange(560, 884) + schlange(1290, 812) + schlange(1660, 886) + tisch + "<g></g><g></g><g></g><g></g><g></g>";
    [this.akten, this.mask, this.f, this.vorn, this.konf] = [...svg.children].slice(-5);
    this.ort = [[370, 818], [600, 868], [810, 816], [1010, 870], [1232, 836]]; this.fleck = 4;
  },
  ring: (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${GRUEN}"><circle r="37" stroke-width="10" stroke-dasharray="150 9 58 15.5"/><circle r="26" stroke-width="3.5" stroke-dasharray="70 16"/></g><circle cx="${x + 44 * k}" cy="${y + 40 * k}" r="${6 * k}" fill="${GRUEN}"/>`,
  /* Lupe: Glas bei m, Griff zur Hand h; innen vergrößert, was darunter liegt */
  lupe(h, m, innen) { const w = Math.atan2(h[1] - m[1], h[0] - m[0]) * 180 / Math.PI, d = Math.hypot(h[0] - m[0], h[1] - m[1]); return `<clipPath id="p8m-l"><circle cx="${r1(m[0])}" cy="${r1(m[1])}" r="68"/></clipPath><circle cx="${r1(m[0])}" cy="${r1(m[1])}" r="69" fill="${WEISS}"/><g clip-path="url(#p8m-l)"><g transform="translate(${r1(m[0])} ${r1(m[1])})">${innen}</g></g><g transform="translate(${r1(m[0])} ${r1(m[1])}) rotate(${r1(w)})">${rechteck(76, -8, 26, 16, INK, 1)}${flaeche([[100, -9], [d + 26, -13], [d + 34, -8], [d + 34, 8], [d + 26, 13], [100, 9]], WEISS, 5)}${strich("M112,-10V10M121,-10V10", 3.5)}<circle r="76" fill="none" stroke="${INK}" stroke-width="19"/><circle r="76" fill="none" stroke="${WEISS}" stroke-width="9"/></g>${strich(`M${r1(m[0] - 47)},${r1(m[1] - 14)}A49,49 0 0 1 ${r1(m[0] - 14)},${r1(m[1] - 47)}`, 3.5, RUND)}`; },
  schmuck: [ // was jede Akte zum Fest trägt
    `<path d="M22,-292L48,-374L78,-292Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M36,-316l34,10M42,-342l18,6" stroke="${INK}" stroke-width="3.5"/><path d="M48,-374l-13,-15M48,-374v-20M48,-374l13,-15" stroke="${INK}" stroke-width="3.5"/>`,
    `<path d="M0,-203L-30,-219V-187ZM0,-203L30,-219V-187Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><rect x="-7" y="-211" width="14" height="16"/>`,
    `<path d="M58,-272Q58,-344 98,-368Q108,-322 70,-268Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M64,-272Q70,-326 94,-352M72,-300l18,-8M74,-318l18,-8" fill="none" stroke="${INK}" stroke-width="3.5"/>`,
    `<path d="M20,-286h64M32,-286v-52h40v52" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><rect x="32" y="-304" width="40" height="12"/>`, ""],
  zeige(f) {
    const E = this.fleck, aus = 124, tanz = 1 - MENSCH.weich(anteil(f, aus, 9)), entdeckt = f >= 146, T = 26, g = 1.02;
    const inhalt = i => rechteck(-62, 14, 124, 20, INK, 1) + strich("M-62,54H62M-62,76H62M-62,98H20", 5) + (i === E ? this.ring(24, 66) : "");
    let a = "";
    for (const i of [0, 2, 4, 1, 3]) {
      // Seitschritt im Takt: ein Fuß hebt sich und tritt neu auf, das Gewicht liegt auf dem anderen
      const [x0, y0] = this.ort[i], ist = i === E, u = f / T + i * .37, s = Math.sin(u * PI2), s2 = Math.sin(u * PI2 - .7), hoch = [Math.max(0, s), Math.max(0, -s)], q = entdeckt && !ist ? MENSCH.weich(anteil(f, 152 + 3 * (4 - i), 14)) : 0;
      const zeigt = ist ? 0 : q, sch = entdeckt && ist ? MENSCH.weich(anteil(f, 158, 12)) : 0, bebt = sch * 1.2 * Math.sin(f * .9);
      const arme = [0, 1].map(k => { const t = 62 + 46 * Math.sin(u * PI2 - .7 + k * Math.PI), ruhig = ist ? mische(26, 52, sch) : k === 1 ? mische(20, 92, zeigt) : 18; return mische(ruhig, t, tanz); });
      a += akteTanzt({ x: x0 + bebt, y: y0, g, fuss: [0, 1].map(k => { const z = k ? 1 : -1; return [z * (33 + 17 * hoch[k] * tanz), 20 * hoch[k] * tanz]; }), huefte: [-13 * s * tanz, 4 * Math.abs(s) * tanz + 5 * sch], neig: -5.5 * s2 * tanz + (ist ? 0 : -4 * q),
        arme, innen: inhalt(i), maske: ist && f >= 150 ? null : 0, blick: f < aus ? .7 * s2 : ist ? .9 : .9, mund: entdeckt ? (ist ? "weh" : "oh") : "froh", gross: ist }).replace(/<\/g>$/, this.schmuck[i] + "</g>");
    }
    setze(this.akten, a);
    // Die Maske löst sich, fällt, springt einmal auf und liegt
    const [mx, my] = this.ort[E]; let mk = "";
    if (f >= 150) { const t = f - 150, y0 = my - 256 * g, yb = my + 34, T1 = Math.sqrt(2 * (yb - y0) / 1.5), v = t < T1 ? 0 : Math.min((t - T1) / 10, 1), y = t < T1 ? y0 + .75 * t * t : yb - 34 * 4 * v * (1 - v), w = -26 * Math.min(t / T1, 1) + 14 * v; mk = `<g transform="translate(${r1(mx - 70 * Math.min(t / (T1 + 10), 1))} ${r1(y)}) rotate(${r1(w)})"><path d="M-70,-24Q-34,-32 0,-16Q34,-32 70,-24Q72,16 40,26Q12,28 0,8Q-12,28 -40,26Q-72,16 -70,-24Z"/><path d="M70,-16q28,4 34,24M-70,-16q-22,8 -30,28" fill="none" stroke="${INK}" stroke-width="3.5"/><ellipse cx="-29" rx="17" ry="12" fill="${WEISS}"/><ellipse cx="29" rx="17" ry="12" fill="${WEISS}"/></g>`; }
    setze(this.mask, mk);
    // Prüfer kommt von rechts, sieht den Fleck, hält die Lupe darüber
    const G = 4.2, FY = 862, p = spiel(f, { x: 2060, y: FY, g: G, blick: 270, wer: "monokel", mund: "gerade", brauen: "skeptisch", saat: 6 }, [[36, "geh", 1478, { schritt: 17.5, takt: 12 }], [140, 6, { mund: "lachen", brauen: "hoch", augen: "gross" }], [196, 10, { mund: "schmunzeln", augen: "punkt", brauen: "gerade" }]]);
    const hin = MENSCH.weich(anteil(f, 126, 13)), ziel = [mx + 24 * g, my - 130 * g], h = [mische(p.x - 27 * G, ziel[0] + 128, hin), mische(FY - 50 * G, ziel[1] + 62, hin)], wL = mische(-118, Math.atan2(ziel[1] - h[1], ziel[0] - h[0]) * 180 / Math.PI - (Math.atan2(ziel[1] - h[1], ziel[0] - h[0]) > 0 ? 360 : 0), hin) * Math.PI / 180, dL = mische(142, Math.hypot(ziel[0] - h[0], ziel[1] - h[1]), hin), m = [h[0] + dL * Math.cos(wL), h[1] + dL * Math.sin(wL)];
    p.lehne = (p.lehne || 0) + 11 * hin; p.kopf = { neig: 4 * hin }; const vb = MENSCH.weich(anteil(f, 196, 12));
    p.arme = [{ winkel: p.arme[0]?.winkel || [6, 12] }, { zu: h, hand: "faust", haelt: true }]; if (f > 140) p.arme[0] = { winkel: [mische(6, -30, vb), mische(14, 60, vb)] };
    const auf = MENSCH.weich(anteil(f, 134, 6)), k = 1.25;
    p.ding = f < 36 ? "" : this.lupe(h, m, auf > 0 ? `<g transform="translate(${r1((ziel[0] - m[0]) * k)} ${r1((ziel[1] - m[1]) * k)}) scale(${k})">${strich("M-120,-12H40M-120,10H40M-120,32H-4", 3.5)}${this.ring(0, 0)}</g>` : "");
    setze(this.f, MENSCH.zeichne(p));
    const q = plopp(f, 142, 8); setze(this.vorn, (f >= 142 && f < 160 ? strahlen(m[0], m[1], 96, 134, -2.5, -.35, 5, 7) : "") + (q > .01 ? `<g transform="translate(1660 ${FY - 400}) scale(${q.toFixed(3)})">${zeichen("!", 0, 0, 170)}</g>` : ""));
    // Konfetti rieselt, bis die Musik abbricht
    let c = ""; for (let i = 0; i < 30; i++) { const v = 3 + 2 * zufall(i + 7), start = -900 * zufall(i + 31) + 700, y = start + v * f, x = 60 + 1800 * zufall(i + 70) + 26 * Math.sin(f * .06 + i), boden = 806 + 80 * zufall(i + 12); if (y < -20 || y > boden || start + v * aus < -20) continue; c += `<rect x="-6" y="-3.5" width="12" height="7" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(f * (4 + 6 * zufall(i)) + 90 * i)})"${i % 2 ? "" : ` fill="${WEISS}" stroke="${INK}" stroke-width="2.5"`}/>`; }
    setze(this.konf, c);
  }
};

/* ---- 137 Umkleidekabine für Daten ---- */
const umkleide = {
  n: 246,
  baue(svg) {
    // Kabine: Kasten mit Stange, dahinter der Innenraum, davor der Vorhang; vor der Kabine bleibt ein Gang frei
    svg.innerHTML = papierfrei("p8u-r") + boden(20, 1900, 862, 190) + `<rect x="672" y="162" width="600" height="652"/>${rechteck(660, 150, 600, 664, WEISS, 5)}${rechteck(710, 230, 500, 584, "url(#p8u-r)", 5)}${flaeche([[710, 814], [750, 772], [1170, 772], [1210, 814]], WEISS, 5)}<g></g><g></g>${rechteck(640, 130, 640, 100, WEISS, 5)}${rechteck(690, 222, 540, 16, INK, 1)}${rechteck(660, 230, 50, 584, WEISS, 5)}${rechteck(1210, 230, 50, 584, WEISS, 5)}<g transform="translate(960 181) scale(.92)">${strich("M-74,38L0,4L74,38ZM0,4V-8Q13,-12 11,-22Q0,-34 -11,-22", 5.4, RUND)}</g><g></g><g></g>`;
    const g = [...svg.children].filter(e => e.tagName === "g"); this.innen = g[g.length - 5]; this.vorhang = g[g.length - 4]; this.fliegt = g[g.length - 2]; this.aussen = g[g.length - 1];
    // Angaben, die über den Vorhang fliegen: Beginn, Sinnbild, Landeplatz
    this.wurf = [[84, "bild", 330, 800], [98, "haus", 1690, 806], [112, "telefon", 200, 812], [126, "kuchen", 1812, 812], [138, "brief", 480, 808]];
  },
  /* geht seitwärts Fuß vor Fuß: der Standfuß bleibt liegen; weg in Bildpunkten, halbe Schritte s */
  gehfuss(weg, s, da) { return [0, 1].map(k => { const u = ((weg / (2 * s) + k / 2 + .25) % 1 + 1) % 1, v = u < .5 ? mische(s / 2, -s / 2, u * 2) : mische(-s / 2, s / 2, MENSCH.weich((u - .5) * 2)); return [(k ? 1 : -1) * (30 - 13 * da) + v, u < .5 ? 0 : 18 * Math.sin(Math.PI * (u - .5) * 2) * da]; }); },
  zeige(f) {
    const portraitF = (...a) => portrait(...a).replace(/stroke-width="[\d.]+"/g, 'stroke-width="3.5"'), bildF = (...a) => sinnbild(...a).replace(/stroke-width="[\d.]+"/g, 'stroke-width="5"');
    const vorher = portraitF(-38, 40, .9) + bildF("haus", 26, 18, .72) + bildF("telefon", 66, 18, .72) + bildF("kuchen", 26, 66, .72) + bildF("brief", 68, 66, .66) + strich("M-68,96H66M-68,116H40", 4);
    const nachher = portraitF(-38, 40, .9, true, "url(#p8u-r)") + strich("M14,14H68M14,36H50M-68,100H66", 4);
    // Weg: von links vor die Kabine, zwei Schritte hinein, umziehen, zwei Schritte heraus und vor Rahmen und Vorhang nach rechts
    const S = 62, x1 = 960, x0 = x1 - 12 * S, x2 = x1 + 8 * S + 62, rein = anteil(f, 0, 52), tief = MENSCH.weich(anteil(f, 54, 12)) - MENSCH.weich(anteil(f, 166, 12)), raus = anteil(f, 180, 40), alt = f < 120;
    const fahrt = u => { const e = .08; return u <= 0 ? 0 : u >= 1 ? 1 : u < e ? u * u / (2 * e) / (1 - e) : u > 1 - e ? 1 - (1 - u) ** 2 / (2 * e) / (1 - e) : (u - e / 2) / (1 - e); };
    const wA = 12 * S * fahrt(rein), wB = 8 * S * fahrt(raus), x = alt ? x0 + wA : x1 + wB, geht = (rein > 0 && rein < 1) || (raus > 0 && raus < 1), da = geht ? Math.min(1, 12 * Math.min(alt ? rein : raus, 1 - (alt ? rein : raus))) : 0;
    const g = mische(1.34, 1.24, tief), y = mische(880, 806, tief), st = tief > 0 && tief < 1 ? tief * 2 * Math.PI : 0, stolz = MENSCH.weich(anteil(f, 224, 8)), weg0 = alt ? wA : wB, nick = da * Math.sin(weg0 / S * Math.PI);
    const fuss = geht ? this.gehfuss(weg0 / g, S / g, da) : [[-30, st ? 14 * Math.max(0, Math.sin(st)) : 0], [30, st ? 14 * Math.max(0, -Math.sin(st)) : 0]];
    const e = akteTanzt({ x, y, g, fuss, huefte: [0, 2 * Math.abs(nick)], neig: 2 * nick, dreht: geht ? 1 : 0, arme: [mische(18 + 20 * nick, 46, stolz), mische(18 - 20 * nick, 46, stolz)], innen: alt ? vorher : nachher, mund: alt ? "still" : "froh", zu: f > 228 && f < 234, blick: f < 52 || (f >= 176 && f < 222) ? .8 : 0 });
    const drin = tief > .02 && f > 54 && f < 178; setze(this.innen, drin ? e : ""); setze(this.aussen, drin ? "" : e);
    // Vorhang mit Falten, beult sich dort, wo innen gearbeitet wird
    const zu = MENSCH.weich(anteil(f, 66, 13)) - MENSCH.weich(anteil(f, 150, 14)), wack = Math.min(anteil(f, 80, 6), 1 - anteil(f, 144, 6)), br = mische(70, 500, zu), X0 = 1210 - br, n = 11, p = []; let v = "";
    for (let i = 0; i <= n * 4; i++) { const u = i / (n * 4); p.push([X0 + br * u + wack * 13 * Math.sin(f * .42 + u * 7) * Math.sin(Math.PI * u), 802 + 8 * Math.cos(u * n * PI2)]); }
    v = flaeche([[X0, 236], [1210, 236], ...p.slice().reverse()], WEISS, 5); for (let i = 1; i < n; i++) { const u = i / n, b = p[i * 4]; v += strich(`M${r1(X0 + br * u)},240Q${r1(X0 + br * u + wack * 24 * Math.sin(f * .4 + i * .9))},540 ${r1(b[0])},${r1(b[1])}`, 3.5); } for (let i = 0; i <= n; i++) v += `<rect x="${r1(X0 + br * i / n - 5)}" y="218" width="10" height="24" fill="${WEISS}" stroke="${INK}" stroke-width="3"/>`;
    setze(this.vorhang, v);
    // Angaben: Wurfbahn über die Stange, Aufprall, ein kleiner Sprung, Ruhe
    let w = ""; this.wurf.forEach(([t, a, zx, zy], i) => {
      const d = f - t; if (d < 0) return; const s = zx < 960 ? -1 : 1, xs = 960 + s * 90, G = 1.15, yo = 60, ys = 330, vy = -Math.sqrt(2 * G * (ys - yo)), T = (-vy + Math.sqrt(vy * vy + 2 * G * (zy - ys))) / G, v2 = 6.5, T2 = 2 * v2 / G, vx = (zx - xs) / (T + .4 * T2), k = Math.max(0, Math.min(d - T, T2)), q = Math.min(d, T);
      const px = xs + vx * (q + .4 * k), py = d < T ? ys + vy * d + G * d * d / 2 : zy - v2 * k + G * k * k / 2, dr = s * 360 * q / T + (zufall(i) - .5) * 26 * Math.min(d / T, 1);
      if (py > 128 && d < T / 2) return;                    // noch hinter Vorhang und Blende
      w += `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(dr)})">${a === "bild" ? portraitF(0, -6, 1.25) : bildF(a, 0, 0, 1.4)}</g>`; });
    const q = plopp(f, 226, 9); if (q > .01) w += `<g transform="translate(${r1(x)} 360) scale(${q.toFixed(3)})"><rect x="-44" y="-44" width="104" height="104"/>${rechteck(-54, -54, 104, 104, GRUEN, 5)}${haken(-2, 3, 72, 13)}</g>`;
    setze(this.fliegt, w);
  }
};

/* ---- 800 Der fremde Schlüssel am Bund ---- */
const p8fremd = {
  n: 200, varianten: { fremd: "Schild fällt heraus", tausch: "Hand tauscht den Schlüssel" },
  baue(svg, v) {
    this.v = v === "tausch" ? "tausch" : "fremd"; this.texte = { schild: "PRIVAT" };
    svg.innerHTML = papierfrei("p8b-r") + "<g></g>"; this.g = svg.lastElementChild;
  },
  /* Schlüssel j am Ring: Winkel um die Ringmitte in Grad, 0 hängt senkrecht */
  zeige(f) {
    const tausch = this.v === "tausch", M = [900, 196], R = 104, S = 2.55, weich = MENSCH.weich, art = [0, 0, 0, 0];
    const stoss = (ab, h, n = 34) => f < ab ? 0 : h * Math.exp(-(f - ab) / n * 3) * Math.sin((f - ab) * .42);
    // Vier gleiche Schlüssel und ein fremder. Das Schild hängt an ihm, erst dahinter, dann fällt es heraus
    const faellt = tausch ? 1 : weich(anteil(f, 26, 12)), rueckt = tausch ? 1 : weich(anteil(f, 66, 18)), weg1 = tausch ? weich(anteil(f, 34, 26)) : 0, neu1 = tausch ? weich(anteil(f, 82, 26)) : 0, rein = tausch ? weich(anteil(f, 124, 16)) : 0;
    const eng = [-42, -22, -2, 18], fort = [-58, -41, -24, -7], gleich = [-46, -23, 0, 23];
    const wackel = j => (tausch ? stoss(36, 7) + stoss(108, 7) : stoss(0, 5) + stoss(30, 6)) * (1 - j * .1) + (rueckt > 0 && rueckt < 1 ? 2.4 * Math.sin(f * .9 + j) : 0);
    const an = (w, i, x = 0, y = 0, fuell) => { const a = w * Math.PI / 180; let k = schluesselbund.schluessel(i, 5 / S); if (fuell) k = k.replace(`fill="${WEISS}"`, `fill="${WEISS}"`).replace(/(Q-28,40 -30,14Z" fill=")[^"]+/, `$1${GRUEN}`); return `<g transform="translate(${r1(M[0] - Math.sin(a) * R + x)} ${r1(M[1] + Math.cos(a) * R + y)}) rotate(${r1(w)}) scale(${S})">${k}</g>`; };
    let hinten = "", s = "", vorn = "", hand = "";
    // Nagel, Ring
    const ring = `<circle cx="${M[0]}" cy="${M[1]}" r="${R}" fill="none" stroke="${INK}" stroke-width="21"/><circle cx="${M[0]}" cy="${M[1]}" r="${R}" fill="none" stroke="${WEISS}" stroke-width="10"/>`;
    // Der Ring läuft durch jedes Loch: von hinten hinein und über den Schlüssel hinaus bis zum nächsten
    const bogen = w => { const q = [w, w - 27].map(v => { const a = v * Math.PI / 180; return [M[0] - Math.sin(a) * R, M[1] + Math.cos(a) * R]; }), d = `M${ecken([q[0]])}A${R},${R} 0 0 0 ${ecken([q[1]])}`; return strich(d, 21) + strich(d, 10).replace(INK, WEISS); };
    eng.forEach((w, j) => { const q = mische(mische(w, fort[j], rueckt), gleich[j], rein); s += an(-q + wackel(j), art[j]) + bogen(-q + wackel(j)); });
    // Der fremde: ganz rechts außen, ein Bartschlüssel
    const wF = tausch ? -46 : mische(-38, -46, rueckt), a = (wF + wackel(1)) * Math.PI / 180, loch = [M[0] - Math.sin(a) * R + 620 * weg1 * 1.7, M[1] + Math.cos(a) * R + 40 * Math.sin(Math.PI * weg1)];
    if (weg1 < 1) {
      s += an(wF + wackel(1), 1, 620 * weg1 * 1.7, 40 * Math.sin(Math.PI * weg1)) + (weg1 > 0 ? "" : bogen(wF + wackel(1)));
      const pen = tausch ? 6 * Math.sin(f * .16) * Math.exp(-f / 60) - 26 * Math.sin(Math.PI * weg1) : f < 26 ? 0 : 34 * Math.exp(-(f - 26) / 22) * Math.cos((f - 26) * .26), sw = (tausch ? -30 : mische(12, -30, faellt)) + pen, sr = sw * Math.PI / 180, L = 150, an_ = [loch[0] + 0, loch[1] - 34], p = [an_[0] - Math.sin(sr) * L, an_[1] + Math.cos(sr) * L];
      const schild = strich(`M${r1(an_[0])},${r1(an_[1])}L${r1(p[0])},${r1(p[1])}`, 5) + `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(sw * .28)})"><path d="M-128,36L-104,0H104L128,36V132H-128Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cy="17" r="8" fill="${PAPIER}" stroke="${INK}" stroke-width="4"/><text y="99" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="58">${this.texte.schild}</text></g>`;
      if (faellt < .35) hinten += schild; else vorn += schild;
    }
    // Der passende kommt mit der Hand von rechts
    if (tausch && neu1 > 0) s += an(mische(-14, -46, neu1) + wackel(2), 0, 1080 * (1 - neu1), 30 * Math.sin(Math.PI * neu1), 1) + (neu1 >= 1 ? bogen(-46 + wackel(2)) : "");
    if (tausch) {
      const da = f < 34 ? weich(anteil(f, 6, 22)) : f < 82 ? 1 - weg1 : f < 112 ? neu1 : 1 - weich(anteil(f, 114, 20)), zu = f < 34 ? weich(anteil(f, 26, 6)) : f < 112 ? 1 : 1 - weich(anteil(f, 108, 6));
      const b = -46 * Math.PI / 180, griff = [M[0] - Math.sin(b) * (R + 62), M[1] + Math.cos(b) * (R + 62)], x = griff[0] + 1080 * (1 - da) + (f >= 34 && f < 82 ? 0 : 0), y = griff[1];
      if (da > .01) { const h = handZeichnen({ haltung: zu >= 1 ? "greift" : handMischen("offen", "greift", zu), ansicht: "flaeche", an: "zeigefinger", x: x + 40, y: y - 6, dreh: -84, g: .62, strich: 6, arm: 1500, vor: ["daumen"] }); hinten += h.ganz; hand = h.vorn; }
    }
    setze(this.g, `<path d="M${M[0] - 13},${M[1] - R + 6}V${M[1] - R - 30}h26V${M[1] - R + 6}" fill="${INK}"/><circle cx="${M[0]}" cy="${M[1] - R - 26}" r="22" fill="${INK}"/>` + hinten + ring + s + vorn + hand);
  }
};

Object.assign(EFFEKTE, { p8fremd, hausGlas, kruemelspur, datendiaet, schluesselbund, schredder, maskenball, umkleide });
}
