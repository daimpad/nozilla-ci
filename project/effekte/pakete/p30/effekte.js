/* Paket 30: Verkehr, Baustelle, Kunst. Zehn Entwürfe, Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
/* ---- Hilfen (in den Paketen 29 bis 31 gleich) ----------------------------
   SPUR["pNN-…"][name][i] liegt gepackt vor (bauhilfe.py, klein): hier wieder als SVG. */
const P = "p30-", fertig = new Map();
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
function figur(k, name, i = 0) {
  const l = SPUR[P + k][name], j = Math.min(Math.max(Math.floor(i), 0), l.length - 1), s = k + name + j;
  if (!fertig.has(s)) fertig.set(s, l[j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`));
  return fertig.get(s);
}
/* Rahmen eines Figurenbilds [x, y, b, h], Fußpunkt bei (0, 0) */
function rahmen(svg, k, name, i = 0) { const g = neu(svg, figur(k, name, i)), b = g.getBBox(); g.remove(); return [b.x, b.y, b.width, b.height]; }
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.bild !== svg) { g.bild = svg; g.innerHTML = svg; } }
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { const d = an ? "" : "none"; if (g.style.display !== d) g.style.display = d; };
/* Bild im Doppelschritt (12 Bilder): im Profil aus dem Weg in Bildpunkten, auf den Bodenachsen aus Bodeneinheiten */
const ganz = (x, n) => ((x % n) + n) % n;
const gangP = (weit, z) => ganz(weit / (40.73 * 1.44 * z), 1) * 12;
const gangB = weit => ganz(weit / 0.864, 1) * 12;
/* Bild einer Folge, die ab a in n Bildern hin- und ab b wieder zurückläuft (je zwei Filmbilder eins) */
const hinZurueck = (f, a, b, lang) => f < b ? (f - a) / 2 : lang - 1 - (f - b) / 2;
const linie = (w = 4) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const rechteck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${linie(w)}${mehr}/>`;
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const teil = (name, id) => TEILE[P + name].replaceAll("server-raster", id);
const ort = (r, l, z, s) => { const p = ipw(r, l, z, s); return `translate(${r1(p[0])} ${r1(p[1])})`; };
/* Ding aus TEILE (Maß s0) an einer Stelle der Bodenfläche im Maß s */
const stelle = (name, id, r, l, z, s, s0 = 4, mehr = "") => `<g transform="${ort(r, l, z, s)}${s === s0 ? "" : ` scale(${(s / s0).toFixed(3)})`}"${mehr}>${teil(name, id)}</g>`;
/* Zeichnen auf Boden (x entlang r, y entlang l), linker Wand (x entlang l, y nach oben) und rechter Wand (x entlang r) */
const boden = (r, l, z, s) => { const p = ipw(r, l, z, s); return `matrix(${24 * s} ${12 * s} ${-24 * s} ${12 * s} ${r1(p[0])} ${r1(p[1])})`; };
const wandLinks = (l, z, s, r = 0) => { const p = ipw(r, l, z, s); return `matrix(${24 * s / 40} ${-12 * s / 40} 0 ${s} ${r1(p[0])} ${r1(p[1])})`; };
const wandRechts = (r, z, s, l = 0) => { const p = ipw(r, l, z, s); return `matrix(${24 * s / 40} ${12 * s / 40} 0 ${s} ${r1(p[0])} ${r1(p[1])})`; };
const flaeche = (p, s, fill = WEISS, w = 4, mehr = "") => vieleck(p.map(q => ipw(q[0], q[1], q[2] || 0, s)), fill, w, mehr);
/* leerer Raum: Platte a × b, zwei Wände der Höhe h, die rechte im Raster; dielen: Fugen auf dem Boden */
function raum(id, a, b, h, s, dielen = true) {
  const d = 0.25; let g = kasten(-d, -d, -12, a + d, b + d, 12, s, `url(#${id})`, PAPIER);
  if (dielen) { let p = ""; for (let i = 1; i < b * 2; i++) p += `M${ecken([ipw(0, i / 2, 0, s)])}L${ecken([ipw(a, i / 2, 0, s)])}`; for (let i = 0; i < b * 2; i++) for (let j = 0; j < 3; j++) { const r = (j + zufall(i * 5 + j)) * a / 3; p += `M${ecken([ipw(r, i / 2, 0, s)])}L${ecken([ipw(r, i / 2 + 0.5, 0, s)])}`; } g += strich(p, 1.6); }
  return g + flaeche([[0, b, 0], [0, 0, 0], [0, 0, h], [0, b, h]], s) + flaeche([[0, 0, 0], [a, 0, 0], [a, 0, h], [0, 0, h]], s, `url(#${id})`) +
    flaeche([[-d, b, h], [-d, -d, h], [a, -d, h], [a, 0, h], [0, 0, h], [0, b, h]], s) + flaeche([[-d, b, 0], [0, b, 0], [0, b, h], [-d, b, h]], s, `url(#${id})`) + flaeche([[a, -d, 0], [a, 0, 0], [a, 0, h], [a, -d, h]], s);
}
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
/* Ziffern und Zeichen aus Zilla Slab als Umriss, mittig auf x, Grundlinie y, g = Schriftgröße */
function schrift(text, x, y, g, fill = INK) {
  const Z = MASS[P + "zeichen"]; let b = 0, d = ""; for (const c of text) b += Z[c][1];
  let u = -b / 2; for (const c of text) { d += `<path transform="translate(${u} 0)" d="${Z[c][0]}"/>`; u += Z[c][1]; }
  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${(g / 1000).toFixed(4)})" fill="${fill}">${d}</g>`;
}
/* runde Staubwolke aus drei Ballen, Mitte (0, 0) */
const wolke = (r, k, w = 4) => { if (r < 1) return ""; const rund = [[-0.62, 0.18, 0.5], [-0.12, -0.22, 0.62], [0.5, 0.08, 0.55]].map(([a, b, c], i) => [r * a, r * b, r * c * (0.9 + 0.25 * zufall(k * 3 + i))]), kreis = (p, q, farbe) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(Math.max(p[2] + q, 0))}" fill="${farbe}"/>`; return rund.map(p => kreis(p, w / 2, INK)).join("") + rund.map(p => kreis(p, -w / 2, WEISS)).join(""); };
/* Schriftstück von vorn, Mitte (0, 0), Breite b */
function papier(b, h, zeilen = 5, w = 5, k = 1) { let d = ""; for (let i = 0; i < zeilen; i++) { const y = -h / 2 + h * (i + 1) / (zeilen + 1); d += `M${r1(-b * 0.34)},${r1(y)}h${r1(b * 0.68 * (i === zeilen - 1 ? 0.55 : 0.8 + 0.2 * zufall(i + k)))}`; } return rechteck(-b / 2, -h / 2, b, h, WEISS, w) + strich(d, w * 0.9); }
/* Sprechblase, Spitze bei (0, 0), Mitte bei (x, y), halbe Maße a und b */
const blase = (x, y, a, b, w = 5) => `<path d="M0,0L${r1(x - a * 0.6)},${r1(y + b * 0.8)}A${a},${b} 0 1 1 ${r1(x - a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}"${linie(w)}/>`;
/* nur die Dinge und Figuren einer Szene, ohne ihre Platte; Ursprung wie ipw(0, 0) */
function inhalt(name, id) {
  const g = document.createElementNS(NS, "svg"); g.innerHTML = szene(P + name, id);
  return [...weltIn(g).children].filter(e => e.dataset.id).map(e => e.outerHTML).join("").replaceAll(`${id}-raster`, id);
}

const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const feder = (f, ab, takt = 0.7, zaeh = 7) => f < ab ? 0 : Math.exp(-(f - ab) / zaeh) * Math.sin((f - ab) * takt);
const strahlen = (x, y, r, l, n, von = 0, bis = 360, w = 6) => { let d = ""; for (let i = 0; i < n; i++) { const a = (von + (bis - von) * i / (bis - von < 360 ? n - 1 : n)) * Math.PI / 180; d += `M${ecken([[x + r * Math.cos(a), y + r * Math.sin(a)]])}L${ecken([[x + (r + l) * Math.cos(a), y + (r + l) * Math.sin(a)]])}`; } return strich(d, w); };
const lage = (x, y, mehr = "") => `translate(${r1(x)} ${r1(y)})${mehr}`;
/* ---- Leute: eine Person mit Wegen und Haltungen, alles aus f gerechnet (Hilfe dieses Pakets, baut auf MENSCH) ----
   const wer = person({ wer, g, x, y, blick, saat, wege: [{ ab, geh: x2, lauf, takt, schritt, blick }, { ab, dreh: 90, n: 12 }, { ab, weg: [[x, y], …], blicke, takt, schritt }],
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
      } else if (l.weg) {
        const q = MENSCH.weg(f, { ...l, punkte: [[x, y], ...l.weg], g }); if (f < l.ab + q.dauer) { p = q; break; }
        [x, y] = l.weg[l.weg.length - 1]; b = l.blicke ? l.blicke[l.blicke.length - 1] : q.blick;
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
/* Figur zeichnen; halte(s) bekommt die Orte der Hände und gibt { ding, hinten, vorn } zurück */
const mal = (p, halte) => MENSCH.zeichne(halte ? { ...p, ...halte(MENSCH.stelle(p)) } : p);
/* freier Fall mit Aufprall: Höhe über dem Ziel, h Fallhöhe, n Bilder bis zum Aufprall, danach kleine Hüpfer */
const fall = (t, n, h, prall = .25) => { if (t <= 0) return h; if (t < n) return h * (1 - (t / n) ** 2); let q = t - n, d = 2 * n * Math.sqrt(prall), hh = h * prall; for (let i = 0; i < 4; i++) { if (q < d) { const v = q / d; return hh * 4 * v * (1 - v); } q -= d; d *= Math.sqrt(prall); hh *= prall; } return 0; };
const weichU = u => MENSCH.weich(u);
/* steigen: Fuß k tritt auf orte[k] (Bildpunkte), der Körper folgt, wenn der hintere Fuß sich löst; orte[0] ist der Stand, der letzte Ort wird vom anderen Fuß nachgeholt */
function steige(f, { ab, takt = 12, orte, g = 3, blick = 90, hub = 5 }) {
  const n = orte.length, l = [...orte, orte[n - 1]], N = n, t = Math.min(Math.max((f - ab) / takt, 0), N), k = Math.min(Math.floor(t), N - 1), u = t - k, fr = Math.sin(blick * Math.PI / 180) < 0 ? -1 : 1, o = i => l[Math.min(Math.max(i, 0), n)], nah = fr > 0 ? 0 : 1;
  const beine = [0, 1].map(i => { const mein = (k + 1) % 2 === i, ruht = mein ? o(k - 1) : o(k), v = mein ? weichU((u - .08) / .8) : 0, z = o(k + 1), hoch = Math.max(ruht[1] - z[1], 0), bogen = hub * g * Math.sin(Math.PI * v) + hoch * .25 * Math.sin(Math.PI * v); return { fuss: [mische(ruht[0], z[0], hoch ? v * v * .6 + v * .4 : v), mische(ruht[1], z[1], hoch ? Math.sin(v * Math.PI / 2) : v) - bogen - (i === nah ? 0 : 3 * g)], winkel: mein ? 24 * Math.sin(Math.PI * Math.min(v * 1.5, 1)) * (v < .67 ? 1 : 0) - 8 * Math.sin(Math.PI * Math.max(v - .67, 0) / .33) : 0 }; });
  const m = i => i < 1 ? o(0)[0] : (o(i - 1)[0] + o(i)[0]) / 2, y = mische(o(k - 1)[1], o(k)[1], weichU(u * 1.25)), sch = Math.cos(Math.PI * t) * 18 * Math.min(t, 1, N - t);
  return { x: mische(m(k), m(k + 1), weichU(u)), y, blick, beine, huefte: [0, 0], lehne: 7 * Math.min(1, t, N - t), arme: [{ winkel: [sch, 20] }, { winkel: [-sch, 20] }], dauer: N * takt, unterwegs: t > 0 && t < N };
}
/* Staub: runde Wölkchen, die sich am Boden nach beiden Seiten verziehen und dabei kleiner werden */
function staub(f, ab, x, y, breit = 90, n = 6, g = 26, w = 3.5) {
  const t = f - ab; if (t < 0 || t > 16) return "";
  const u = haus(t / 16); let q = "";
  for (let j = 0; j < n; j++) {
    const s = j % 2 ? 1 : -1, r = g * .62 * (1 - t / 17) * (.7 + .5 * zufall(j + 7)) + .5, X = x + s * breit * (.35 + .75 * u * (.5 + .5 * zufall(j + ab))), Y = y - r - 22 * u * zufall(j * 3 + 1);
    const rund = [[-.8, .15, .62], [0, -.25, .85], [.85, .2, .58]].map(([a, b, c]) => `<circle cx="${r1(X + a * r)}" cy="${r1(Y + b * r)}" r="${r1(c * r)}"`);
    q += rund.map(k => k + ` fill="${INK}" stroke="${INK}" stroke-width="${w * 1.6}"/>`).join("") + rund.map(k => k + ` fill="${WEISS}"/>`).join("");
  }
  return q;
}
/* Dinge aus der Bibliothek mit kräftigeren Haarlinien, damit sie zu den Umrissen der Szene passen */
const kraeftig = (svg, mind = 2.8) => svg.replace(/stroke-width="([\d.]+)"/g, (a, w) => `stroke-width="${Math.max(+w, mind)}"`);
/* ---- 252 Schilderwald ---------------------------------------------------- */
/* Verkehrszeichen von vorn, Mitte (0, 0), etwa 100 breit; nur kantige Formen */
const zeichenbild = [
  () => vieleck([[0, -58], [58, 46], [-58, 46]], WEISS, 6) + `<path d="M0,-24V14M0,24V34"${linie(11)}/>`,
  () => rechteck(-50, -50, 100, 100, WEISS, 6) + strich("M-30,0H26M6,-22L28,0L6,22", 10),
  () => rechteck(-50, -50, 100, 100, WEISS, 6) + strich("M30,0H-26M-6,-22L-28,0L-6,22", 10),
  () => vieleck([[-24, -56], [24, -56], [56, -24], [56, 24], [24, 56], [-24, 56], [-56, 24], [-56, -24]], INK, 0) + `<path d="M-34,0H34" stroke="${WEISS}" stroke-width="20"/>`,
  () => vieleck([[0, -62], [62, 0], [0, 62], [-62, 0]], WEISS, 6) + strich("M0,34V-26M-20,-6L0,-28L20,-6", 9),
  () => vieleck([[0, 58], [58, -46], [-58, -46]], WEISS, 6) + vieleck([[0, 30], [32, -30], [-32, -30]], "none", 5),
  () => rechteck(-50, -50, 100, 100, WEISS, 6) + schrift("?", 0, 34, 104),
  () => vieleck([[-24, -56], [24, -56], [56, -24], [56, 24], [24, 56], [-24, 56], [-56, 24], [-56, -24]], WEISS, 6) + kreuz(0, 0, 50, 12),
  () => vieleck([[-62, -30], [34, -30], [66, 0], [34, 30], [-62, 30]], WEISS, 6) + strich("M-44,-8H26M-44,10H6", 6),
  () => rechteck(-50, -50, 100, 100, "url(#p30a-r)", 6) + strich("M0,34V4C0,-14 -26,-6 -26,-28M0,4C0,-14 26,-6 26,-28M-36,-20L-26,-32L-14,-20M14,-20L26,-32L36,-20", 7),
];
/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
const p30Schilder = {
  n: 246, varianten: { fragezeichen: "Am Ende ein Fragezeichen", zahl: "Am Ende eine Zahl" },
  baue(svg, v) {
    const TEXTE = { zahl: "19" }, zahl = v === "zahl";
    const s = this.s = 3.1, A = 11, B = 7, id = "p30a-r"; let d = "", g = "";
    for (let i = 0; i < 46; i++) { const r = 0.3 + 10.4 * zufall(i), l = zufall(i + 60) < 0.5 ? 0.3 + 2 * zufall(i + 90) : 4.8 + 2 * zufall(i + 90), p = ipw(r, l, 0, s); d += `M${ecken([p])}l-5,-12m5,12l3,-15m-3,15l9,-10`; }
    for (let i = 0; i < 15; i++) d += `M${ecken([ipw(0.3 + i * 0.75, 3.5, 0, s)])}L${ecken([ipw(0.65 + i * 0.75, 3.5, 0, s)])}`;
    svg.innerHTML = grund(id, `<clipPath id="p30a-k"><rect x="-200" y="-600" width="400" height="604"/></clipPath><g transform="translate(812 312)">${kasten(0, 0, -12, A, B, 12, s, `url(#${id})`, PAPIER)}${flaeche([[0, 2.6], [A, 2.6], [A, 4.4], [0, 4.4]], s, WEISS, 3)}${strich(d, 3)}</g>`);
    const w = svg.lastElementChild; this.w = w;
    // Standorte: erst am Rand, dann immer näher an den Weg, zuletzt mitten darauf
    this.t = [];
    for (let i = 0; i < 66; i++) {
      const v = i / 66, r = 0.7 + ((i * 0.618) % 1) * 9.8, seite = i % 2 ? 1 : -1, l = v < 0.5 ? (seite > 0 ? mische(6.4, 4.8, v / 0.5) : mische(0.5, 2.2, v / 0.5)) + 0.5 * (zufall(i + 5) - 0.5) : 2.7 + 1.8 * zufall(i + 11);
      if (Math.hypot(r - 4.6, l - 3.5) < 0.6) continue;
      const e = neu(w, `<g></g>`), h = 38 + 40 * zufall(i + 20), g = 0.78 + 0.34 * zufall(i + 33);
      e.firstChild.innerHTML = `<path d="M0,0V${r1(-h * s)}"${linie(15)}/><path d="M0,-2V${r1(-h * s)}" stroke="${WEISS}" stroke-width="7"/><g transform="translate(0 ${r1(-h * s - 34 * g)}) scale(${g.toFixed(2)})">${zeichenbild[(i * 7 + 1) % 10]()}</g>`;
      e.setAttribute("clip-path", "url(#p30a-k)");
      const p = ipw(r, l, 0, s); schiebe(e, ...p); this.t.push({ hoch: h * s + 100 * g, e: e.firstChild, g: e, y: r + l, ab: 34 + 128 * Math.pow(v, 0.8), k: i });
    }
    // als letztes ein übergroßes Fragezeichen mitten auf dem Weg
    { const e = neu(w, `<g></g>`), r = 6.3, l = 4.3, h = 34; e.setAttribute("clip-path", "url(#p30a-k)"); e.firstChild.innerHTML = `<path d="M0,0V${-h * s}"${linie(24)}/><path d="M0,-2V${-h * s}" stroke="${WEISS}" stroke-width="13"/><g transform="translate(0 ${-h * s - 84}) scale(2.1)">${zahl ? rechteck(-62, -50, 124, 100, WEISS, 6) + `<text y="32" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="88">${TEXTE.zahl}</text>` : zeichenbild[6]()}</g>`; schiebe(e, ...ipw(r, l, 0, s)); this.t.push({ hoch: h * s + 210, e: e.firstChild, g: e, y: zahl ? 99 : r + l, ab: 186, k: 70 }); }
    this.fig = neu(w, ""); this.t.push({ g: this.fig, y: 8.1 });
    this.t.sort((a, b) => a.y - b.y).forEach(o => w.append(o.g)); this.t = this.t.filter(o => o.e);
    const g_ = 2.38, A_ = ipw(1.1, 3.5, 0, s), Z_ = ipw(4.6, 3.5, 0, s), kopf = d => [[-15, -81], [15, -81]].map(([a, b]) => ({ zu: [Z_[0] + a * g_, Z_[1] + (b + d) * g_], hand: "offen" }));
    this.wer = person({ wer: zahl ? "lang-mittelscheitel" : "seitenscheitel", g: g_, x: A_[0], y: A_[1], blick: 45, wege: [{ ab: 0, geh: Z_, takt: 10, schritt: 24 }, { ab: 116, dreh: 0, n: 10 }], haltung: [
      [40, 8, f => ({ kopf: { neig: 0 }, brauen: "hoch", mund: "klein", seh: [0, 0] })],
      [64, 7, { kopf: { neig: -7 }, seh: [-1.6, 0] }], [80, 7, { kopf: { neig: 5 }, seh: [1.6, 0] }], [96, 7, { kopf: { neig: -5 }, seh: [-1.6, 0] }],
      [120, 9, f => ({ kopf: { neig: 4 * Math.sin((f - 120) * .22) }, seh: [0, 0], augen: "gross", brauen: "sorge", mund: "welle", arme: kopf(0) })]] });
  },
  zeige(f) {
    
    for (const o of this.t) {
      const u = anteil(f, o.ab, 9), auf = u < 1 ? 1.06 * haus(u) : 1.06 - 0.06 * weg(f, o.ab + 9, 6), ab = weg(f, 226 + 6 * zufall(o.k + 3), 12), h = auf * (1 - ab);
      zeig(o.g, h > 0.01); if (h > 0.01) o.e.setAttribute("transform", `translate(0 ${r1((1 - h) * o.hoch)}) rotate(${r1(u > 0 && u < 1 ? 5 * Math.sin(u * 9) : 0)})`);
    }
    setze(this.fig, mal(this.wer(f >= 238 ? 0 : f)));
  }
};

/* ---- 253 Kreisverkehr ---------------------------------------------------- */
const p30Kreis = {
  n: 264,
  baue(svg) {
    const s = this.s = 3.6, id = "p30b-r", M = this.M = 5, N = 10;
    const strasse = (r, l, a, b) => flaeche([[r, l], [r + a, l], [r + a, l + b], [r, l + b]], s, WEISS, 4);
    const ring = (q, fill, w) => `<g transform="${boden(M, M, 0, s)}"><circle r="${q}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/></g>`;
    let striche = ""; for (let i = 0; i < 18; i++) { const a = i * PI2 / 18; striche += `<path d="M${r1(255 * Math.cos(a)) / 100},${r1(255 * Math.sin(a)) / 100}A2.55,2.55 0 0 1 ${r1(255 * Math.cos(a + 0.17)) / 100},${r1(255 * Math.sin(a + 0.17)) / 100}" fill="none" stroke="${INK}" stroke-width=".05"/>`; }
    svg.innerHTML = grund(id, `<g transform="translate(960 118)">${kasten(0, 0, -12, N, N, 12, s, `url(#${id})`, PAPIER)}${strasse(0, 4.2, N, 1.6)}${strasse(4.2, 0, 1.6, N)}${ring(3.5, WEISS, 0.05)}
      ${flaeche([[0, 4.24], [2.6, 4.24], [2.6, 5.76], [0, 5.76]], s, WEISS, 0)}${flaeche([[7.4, 4.24], [N, 4.24], [N, 5.76], [7.4, 5.76]], s, WEISS, 0)}${flaeche([[4.24, 0], [5.76, 0], [5.76, 2.6], [4.24, 2.6]], s, WEISS, 0)}${flaeche([[4.24, 7.4], [5.76, 7.4], [5.76, N], [4.24, N]], s, WEISS, 0)}
      <g transform="${boden(M, M, 0, s)}">${striche}</g>${ring(1.55, "url(#" + id + ")", 0.05)}${ring(1.4, PAPIER, 0.035)}</g>`);
    const w = svg.lastElementChild;
    this.hinten = neu(w, ""); let gras = ""; for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.75 + 0.35 * zufall(i), p = ipw(M + q * Math.cos(a), M + q * Math.sin(a), 0, s); gras += `M${ecken([p])}l-6,-15m6,15l3,-19m-3,19l11,-13`; }
    neu(w, strich(gras, 3.5) + kasten(M - 0.45, M - 0.45, 0, 0.9, 0.9, 12, s, `url(#${id})`)); this.vorn = neu(w, "");
    // Schilder an den Ausfahrten; das Ziel liegt vorn rechts
    this.pf = [[2.0, 3.6], [6.5, 1.7], [3.3, 8.0]];
    const schild = (r, l, k) => `<g transform="${ort(r, l, 0, s)}"><path d="M0,0V-150"${linie(13)}/><path d="M0,-2V-150" stroke="${WEISS}" stroke-width="6"/><g transform="translate(0 -178) scale(.82)">${zeichenbild[k]().replaceAll("p30a-r", id)}</g></g>`;
    this.hinten.before(...[...neu(w, schild(2.0, 3.6, 6) + schild(6.4, 1.6, 7)).children]);
    neu(w, stelle("postfach", id, 9.3, 6.3, 0, s, 3.4)); neu(w, schild(3.4, 8.4, 2));
    this.fig = neu(w, "");
  },
  zeige(f) {
    const s = this.s, M = this.M, T = 132, U = f / T, k = Math.floor(U), a0 = U * PI2;
    // An jeder Ausfahrt zögert der Brief, schert ein Stück aus und fährt doch weiter
    const v = U * 4, i = Math.floor(v), q = v - i, zoegern = Math.sin(PI2 * q) * 0.10, a = -(v + zoegern * 1.2) * Math.PI / 2 + 0.35, aus = Math.pow(Math.max(Math.cos((v - 0.62) * PI2), 0), 5) * 0.62, r = 2.52 + aus;
    const x = M + r * Math.cos(a), y = M + r * Math.sin(a), h = a - Math.PI / 2, hop = 2 * Math.abs(Math.sin(f * 0.9)), c = Math.cos(h), n = Math.sin(h), BL = 0.95, BB = 0.62, welt = (u, w) => [x + u * c - w * n, y + u * n + w * c];
    // Räder, Boden, Umschlag mit Lasche; ein Blinker geht an, wenn er abbiegen will
    const rad = [[-0.55, -BB], [0.55, -BB], [-0.55, BB], [0.55, BB]].map(([u, w]) => { const p = ipw(...welt(u, w), 4, s); return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="14"/><circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="5" fill="${WEISS}"/>`; }).join("");
    let g = rad; const eck = [[-BL, -BB], [BL, -BB], [BL, BB], [-BL, BB]].map(e => welt(...e));
    eck.forEach((e, j) => { const o = eck[(j + 1) % 4]; if ((o[1] - e[1]) - (o[0] - e[0]) > 0) g += flaeche([[...e, 6 + hop], [...o, 6 + hop], [...o, 14 + hop], [...e, 14 + hop]], s, "url(#p30b-r)", 4); });
    g += `<g transform="${boden(x, y, 14 + hop, s)} rotate(${r1(h * 180 / Math.PI)})"><path d="M-.95,-.62H.95V.62H-.95Z" fill="${WEISS}" stroke="${INK}" stroke-width=".05" stroke-linejoin="round"/><path d="M-.95,-.62L0,.14L.95,-.62M-.95,.62L-.22,-.04M.95,.62L.22,-.04" fill="none" stroke="${INK}" stroke-width=".05"/>${aus > 0.12 && Math.floor(f / 6) % 2 ? `<path d="M.62,-.88h.28v.2h-.28Z"/>` : ""}</g>`;
    if (aus > 0.16) { const p = ipw(x, y, 14, s); g += `<g transform="translate(${r1(p[0] + 20)} ${r1(p[1] - 34)})">${blase(56, -76, 50, 44)}${schrift("?", 56, -52, 72)}</g>`; }
    const hinten = x + y < 2 * M; setze(this.hinten, hinten ? g : ""); setze(this.vorn, hinten ? "" : g);
    // Wer am Postfach wartet, winkt, solange der Brief naht, und lässt dann die Arme hängen
    schiebe(this.fig, ...ipw(9.0, 3.0, 0, s));
    const phase = ((v + 0.2) % 4 + 4) % 4, F = phase > 2.6 ? ["w", (phase - 2.6) * T / 4] : phase < 0.5 ? ["w", 99] : phase < 1.7 ? ["e", (phase - 0.5) * T / 4] : ["n", 0];
    setze(this.fig, F[0] === "w" ? (F[1] < 10 ? figur("kreis", "winkt", F[1] / 2) : figur("kreis", "wieder", [0, 1, 2, 1][Math.floor(f / 4) % 4])) : F[0] === "e" ? figur("kreis", "enttaeuscht", F[1] < 28 ? F[1] / 2 : (39 - F[1]) / 2) : figur("kreis", "wartet"));
  }
};

/* ---- 254 Abrissbirne ----------------------------------------------------- */
const p30Birne = {
  n: 240,
  baue(svg) {
    const X = this.X = 960, Y = this.Y = 470, id = "p30c-r"; let d = "";
    for (let j = 0; j < 13; j++) { const y = 154 + j * 58; d += `M330,${y}H1590`; for (let i = 0; i < 13; i++) { const x = 330 + i * 116 - (j % 2) * 58; if (x > 332 && x < 1588) d += `M${x},${y}v58`; } }
    svg.innerHTML = grund(id, `<g>${NATUR.platte(130, 1790, 925, { tiefe: 110 })}<rect x="330" y="154" width="1260" height="754" fill="${WEISS}"/>${strich(d, 3.2)}${rechteck(330, 154, 1260, 754, "none", 7)}${rechteck(296, 110, 1328, 44, "url(#" + id + ")", 7)}</g>
      <defs><clipPath id="p30c-l"><path/></clipPath></defs><g clip-path="url(#p30c-l)"><g></g><g></g></g><g></g><g></g><g></g><g></g>`);
    this.clip = svg.querySelector("clipPath path"); const g = svg.querySelectorAll("svg > g"); this.wand = g[0]; [this.innen, this.fig] = g[1].querySelectorAll("g"); [, , this.rand, this.rahm, this.steine, this.kugel] = g;
    // gezackter Rand des Lochs: folgt den Fugen
    this.zacken = []; const N = 26; for (let i = 0; i < N; i++) { const a = i * PI2 / N, q = i % 2 ? 0.86 + 0.1 * zufall(i) : 1.06 + 0.16 * zufall(i); this.zacken.push([X + 236 * q * Math.cos(a), Y + 206 * q * Math.sin(a)]); }
    this.zug = []; for (let i = 0; i < 24; i++) { const a = zufall(i) * PI2, q = Math.sqrt(zufall(i + 30)); this.zug.push({ x: X + 200 * q * Math.cos(a), y: Y + 170 * q * Math.sin(a), vx: 26 * (zufall(i + 60) - 0.5) + 9 * Math.cos(a), vy: -13 - 15 * zufall(i + 80), dreh: (zufall(i + 7) - 0.5) * 30, ziel: 872 + 84 * zufall(i + 90) }); }
  },
  zeige(f) {
    const X = this.X, Y = this.Y, TR = 62, t = f - TR, offen = t >= 0;
    // Pendel: weit ausholen, treffen, zurückprallen, nach oben aus dem Bild
    let w; if (f < 40) w = mische(24, 46, haus(f / 40)); else if (f < TR) { const u = (f - 40) / 22; w = 46 * Math.cos(u * Math.PI / 2); } else w = 40 * Math.sin(Math.min(t / 20, 1) * Math.PI / 2);
    if (t > 20) w = mische(40, 20, haus((t - 20) / 26));
    const hoch = -1200 * weg(f, 96, 40), L = 1080, a = w * Math.PI / 180, px = X, py = Y - L + hoch, x = px + L * Math.sin(a), y = py + L * Math.cos(a), tief = f >= TR && f < TR + 6 ? 0.9 : 1;
    let kette = ""; const n = 30; for (let i = 0; i < n; i++) { const v = i / n, cx = mische(px, x, v), cy = mische(py, y - 0, v); if (cy > -40 && v < 0.82) kette += `<g transform="translate(${r1(cx)} ${r1(cy)}) rotate(${r1(-w)})">${i % 2 ? `<path d="M0,-4V40"${linie(9)}/>` : `<path d="M-10,0H10V32H-10Z" fill="none"${linie(7)}/>`}</g>`; }
    zeig(this.kugel, f < 140 || f > 230); const herein = f > 230 ? -900 * (1 - weg(f, 230, 9)) : 0;
    const beb = t >= 0 && t < 18 ? 7 * (1 - t / 18) * Math.sin(t * 2.4) : 0;
    setze(this.kugel, `<g transform="translate(0 ${r1(f > 230 ? herein - hoch : 0)})">${kette}<g transform="translate(${r1(x)} ${r1(y)}) scale(${tief})"><g transform="rotate(${r1(-w)})">${rechteck(-32, -204, 64, 46, WEISS, 6)}</g><circle r="168" fill="${INK}"/><path d="M-128,-46A136,136 0 0 1 -52,-126M-134,-6A136,136 0 0 0 -133,18" stroke="${WEISS}" stroke-width="9" fill="none" stroke-linecap="round"/></g></g>`);
    this.wand.setAttribute("transform", `translate(${r1(beb)} 0)`);
    // Loch: erst gezackt, dann rückt es sich zum Fenster zurecht
    const auf = weg(f, TR, 5), fenster = weg(f, 104, 14), zu = weg(f, 226, 10), FB = 236, FH = 190, ecke = [];
    this.zacken.forEach(([zx, zy], i) => { const aa = i * PI2 / 26, c = Math.cos(aa), s = Math.sin(aa), k = Math.min(FB / Math.max(Math.abs(c), 1e-6), FH / Math.max(Math.abs(s), 1e-6)), z = mische(1, 0, zu); ecke.push([X + mische(zx - X, c * k, fenster) * auf * z, Y + mische(zy - Y, s * k, fenster) * auf * z]); });
    const rechtw = fenster >= 1 && zu <= 0, d = !offen || zu >= 1 ? "M0,0" : rechtw ? `M${X - FB},${Y - FH}H${X + FB}V${Y + FH}H${X - FB}Z` : "M" + ecken(ecke) + "Z";
    // Hinter dem Loch ist es dunkel, bis das Fenster steht: Dann geht drinnen das Licht an
    setze(this.innen, f < 112 || f > 226 ? `<rect x="560" y="180" width="800" height="600" fill="${INK}"/>` : `<rect x="560" y="180" width="800" height="600" fill="${PAPIER}"/>${strich(`M${X + 150},200V${Y - 138}`, 5)}<path d="M${X + 150},${Y - 142}l52,44h-104Z" fill="${INK}"${linie(5)}/>${rechteck(X - 256, Y - 70, 142, 12, WEISS, 4)}${[[114, 62, 0], [140, 74, 1], [166, 56, 0]].map(([a, h, k]) => rechteck(X - 340 + a, Y - 70 - h, 24, h, k ? INK : WEISS, 4)).join("")}${rechteck(X - 256, Y + 60, 142, 12, WEISS, 4)}${[[118, 60, 1], [146, 70, 0], [174, 70, 0]].map(([a, h, k]) => rechteck(X - 340 + a, Y + 60 - h, 24, h, k ? INK : WEISS, 4)).join("")}`);
    this.clip.setAttribute("d", d); setze(this.rand, d === "M0,0" ? "" : `<path d="${d}" fill="none"${linie(7)}/>`);
    // Fensterrahmen, Flügel klappen auf, Fensterbrett mit Pflanze
    const r = weg(f, 110, 10), fl = weg(f, 126, 16), z = 1 - zu; let g = "";
    if (r > 0 && z > 0.05) {
      const b = FB, h = FH, br = b * Math.max(Math.cos(fl * 1.9), -0.62), fluegel = q => { const x0 = X + q * -b, x1 = x0 + q * br, sch = 40 * Math.sin(fl * 1.9); return vieleck([[x0, Y - h], [x1, Y - h - sch * 0.4], [x1, Y + h + sch], [x0, Y + h]], fl > 0.45 ? WEISS : "none", 7) + strich(`M${r1((x0 + x1) / 2)},${r1(Y - h - sch * 0.2)}V${r1(Y + h + sch * 0.5)}M${x0},${Y}L${r1(x1)},${r1(Y + sch * 0.3)}`, 5); };
      g = `<g transform="translate(${X} ${Y}) scale(${(r * z).toFixed(3)}) translate(${-X} ${-Y})">${fluegel(1)}${fluegel(-1)}${rechteck(X - b - 14, Y - h - 14, 2 * b + 28, 2 * h + 28, "none", 9)}${rechteck(X - b - 40, Y + h + 10, 2 * b + 80, 26, WEISS, 7)}</g>`;
    }
    setze(this.rahm, g);
    schiebe(this.fig, X, Y + 680 - 260 * weg(f, 114, 12) - 116 * weg(f, 132, 14) + 330 * weg(f, 214, 10)); setze(this.fig, f < 154 ? figur("birne", "staunt") : f < 166 ? figur("birne", "winkt", (f - 154) / 2) : figur("birne", "wieder", [0, 1, 2, 1][Math.floor(f / 4) % 4]));
    // Steine fliegen und bleiben vor der Mauer liegen
    let q = ""; if (offen) for (const o of this.zug) { const T = o.vy, zeit = (-T + Math.sqrt(T * T + 2 * 1.5 * (o.ziel - o.y))) / 1.5, u = Math.min(t, zeit), vx = (Math.min(Math.max(o.x + o.vx * zeit, 230), 1690) - o.x) / zeit, weg2 = weg(f, 224, 10); if (weg2 < 1) q += `<g transform="translate(${r1(o.x + vx * u)} ${r1(o.y + T * u + 0.75 * u * u)}) rotate(${r1(u < zeit ? o.dreh * u : Math.round(o.dreh * zeit / 180) * 180 + 6 * (o.dreh > 0 ? 1 : -1))}) scale(${(1 - weg2).toFixed(2)})">${rechteck(-48, -25, 96, 50, o.dreh > 5 ? "url(#p30c-r)" : WEISS, 5)}</g>`; }
    if (t >= 0 && t < 9) for (let i = 0; i < 10; i++) { const aa = i * PI2 / 10 + 0.3, r0 = 250 + t * 14; q += `<path d="M${r1(X + r0 * Math.cos(aa))},${r1(Y + r0 * 0.86 * Math.sin(aa))}L${r1(X + (r0 + 70) * Math.cos(aa))},${r1(Y + (r0 + 70) * 0.86 * Math.sin(aa))}"${linie(9)}/>`; }
    setze(this.steine, q);
  }
};

/* ---- 255 Kran setzt um --------------------------------------------------- */
const p30Kran = {
  n: 270,
  baue(svg) {
    const s = this.s = 3, id = "p30d-r", A = 3.4, Hz = this.Hz = 56;
    svg.innerHTML = grund(id, `<g transform="translate(0 0)"></g>`);
    const w = svg.lastElementChild, zimmer = n => `${raum(id, A, A, Hz, s, true)}${inhalt("zimmer-" + n, id)}`;
    this.P = [[510, 655], [1410, 655]]; this.oben = Hz * s + 12 * s;
    const plan = ([x, y]) => `<g transform="translate(${x} ${y})">${kasten(-0.9, -0.9, -20, A + 1.8, A + 1.8, 8, s, `url(#${id})`, PAPIER)}</g>`;
    neu(w, plan(this.P[0]) + plan(this.P[1]));
    neu(w, `<g transform="translate(${this.P[0]})">${zimmer("b")}</g>`); neu(w, `<g transform="translate(${this.P[1]})">${zimmer("c")}</g>`);
    this.z = neu(w, `<g>${zimmer("a")}<g></g></g><g></g>`); this.fig = this.z.firstChild.lastElementChild; this.seil = this.z.lastElementChild;
    schiebe(this.fig, ...ipw(2.5, 2.6, 0, s));
    this.staub = neu(w, "");
    const o = [ipw(-0.12, A, Hz, s), ipw(-0.12, -0.12, Hz, s), ipw(A, -0.12, Hz, s)]; this.o = o;
  },
  zeige(f) {
    const s = this.s, [a, b] = this.P, hebt = weg(f, 62, 34), quer = weg(f, 98, 56), senkt = weg(f, 156, 32), hub = 125 * (hebt - senkt);
    const y0 = a[1] - this.oben, ruck = f >= 188 && f < 200 ? 5 * Math.sin((f - 188) * 1.6) * (1 - (f - 188) / 12) : 0;
    const x = mische(a[0], b[0], quer), y = y0 - hub + ruck, v = f >= 96 && f < 190 ? -5 * Math.cos((f - 98) / 56 * Math.PI) * (f < 154 ? 1 : Math.max(1 - (f - 154) / 34, 0)) * Math.min((f - 96) / 6, 1) : 0;
    this.z.setAttribute("transform", `translate(${r1(x)} ${r1(y)}) rotate(${r1(v)} 0 -420)`);
    // Haken kommt herab, drei Ketten spannen sich, am Ende fährt er wieder hinauf
    const ab = weg(f, 14, 30) - weg(f, 206, 26), an = weg(f, 44, 10) - weg(f, 196, 8), hx = 0, hy = -282 - 800 * (1 - ab);
    let g = "";
    if (an > 0) for (const p of this.o) g += `<path d="M${hx},${r1(hy + 40)}L${ecken([[mische(hx, p[0], an), mische(hy + 40, p[1], an)]])}"${linie(7)}/>`;
    g += `<path d="M-13,-2000V${r1(hy - 70)}M13,-2000V${r1(hy - 70)}"${linie(5)}/>${rechteck(-44, hy - 76, 88, 62, INK, 6)}<path d="M-28,${r1(hy - 60)}l22,30m8,-30l22,30" stroke="${WEISS}" stroke-width="6" fill="none"/><path d="M0,${r1(hy - 14)}v22a22,22 0 1 1 -22,22" fill="none"${linie(13)}/>`;
    setze(this.seil, ab > 0.001 ? g : "");
    setze(this.fig, f < 62 ? figur("kran", "ruht") : f < 186 ? figur("kran", "wankt", f < 174 ? (f - 62) / 2 : (186 - f) / 2) : f < 194 ? figur("kran", "ruht") : figur("kran", "froh", f < 252 ? (f - 194) / 2 : (262 - f) / 2));
    // Staub beim Aufsetzen
    let q = ""; for (let i = 0; i < 12; i++) { const t = anteil(f, 187, 26); if (t > 0 && t < 1) { const seite = i % 2 ? 1 : -1, l = (i >> 1) / 6; const p = seite > 0 ? ipw(3.6, 3.6 * l, 0, s) : ipw(3.6 * l, 3.6, 0, s); q += `<g transform="translate(${r1(b[0] + p[0] + seite * 70 * haus(t))} ${r1(y0 + p[1] - 10 + 26 * t)})">${wolke(28 * Math.sin(Math.PI * Math.sqrt(t)), i)}</g>`; } }
    setze(this.staub, q);
  }
};

/* ---- 256 Weiche ---------------------------------------------------------- */
const p30Weiche = {
  varianten: { hand: "eine große Hand legt den Hebel um", person: "eine Person mit einer Karte in der Hand legt den Hebel um" },
  n: 232, S: 3.2, O: [680, 300],
  baue(svg, variante) {
    this.wer = variante === "person";
    const s = this.S, id = "p30e-r"; svg.innerHTML = grund(id, `<g transform="translate(${this.O})"></g><g></g>`);
    const w = this.w = svg.children[2]; this.hand = svg.children[3];
    // Das zweite Gleis zweigt bei r = 2 ab und läuft ab r = 11 gleichlaufend weiter; quer(r) ist seine Mitte
    this.quer = r => { const u = Math.min(Math.max((r - 2) / 9, 0), 1); return 4.2 - 4 * u * u * (3 - 2 * u); };
    const quer = this.quer, schwelle = (r, l0, l1) => flaeche([[r - 0.13, l0], [r + 0.13, l0], [r + 0.13, l1], [r - 0.13, l1]], s, `url(#${id})`, 3); let sch = "";
    for (let r = -16; r < 19; r += 0.62) { const q = quer(r) - 1.15; if (r > 10.4) sch += schwelle(r, q, q + 2.3); else if (r < 2 || 4.2 - 1.15 - q < 2.3) sch += schwelle(r, q, 5.35); else sch += schwelle(r, q, q + 2.3) + schwelle(r, 3.05, 5.35); }
    // Schienen: außen laufen beide durch, innen beginnen sie erst hinter den Zungen; Tinte zuerst, damit die Kreuzung eine Form bleibt
    const zug_ = (g, von, bis) => { let d = ""; const n = Math.ceil((bis - von) / 0.2); for (let i = 0; i <= n; i++) { const r = mische(von, bis, i / n); d += (d ? "L" : "M") + ecken([ipw(r, g(r), 3, s)]); } return d; };
    this.zug = zug_; const F = this.FEST = 4.9, d = [zug_(() => 4.92, -16, 10.55), zug_(r => quer(r) - 0.72, -16, 19), zug_(() => 3.48, F, 10.55), zug_(r => quer(r) + 0.72, F, 19)].join("");
    neu(w, sch + this.schiene(d, WEISS));
    this.prell = neu(w, kasten(10.6, 3.0, 0, 0.5, 2.4, 34, s, `url(#${id})`, WEISS, WEISS, 5) + [0, 1, 2].map(i => flaeche([[11.1, 3.1 + i * 0.75, 6], [11.1, 3.42 + i * 0.75, 6], [11.1, 3.8 + i * 0.75, 28], [11.1, 3.48 + i * 0.75, 28]], s, INK, 0)).join(""));
    this.zunge = neu(w, ""); this.wagen = neu(w, ""); w.append(this.prell);   // der Prellbock steht immer vor dem Wagen
    // Hebel neben dem Gleis; seine Stange führt zu den Zungen
    this.H = [2.35, 7.3]; this.bock = neu(w, kasten(this.H[0] - 0.5, this.H[1] - 0.35, 0, 1.0, 0.7, 10, s, `url(#${id})`, WEISS, WEISS, 5)); this.hebel = neu(w, "");
  },
  schiene: (d, fuell) => `<path d="${d}" fill="none"${linie(15)}/><path d="${d}" fill="none" stroke="${fuell}" stroke-width="6" stroke-linejoin="round"/>`,
  // Trägheit: Ausschlag, der nach einem Stoß bei t = 0 ausschwingt
  traeg: (t, tempo = 0.3, daempft = 13) => t <= 0 ? 0 : Math.sin(t * tempo) * Math.exp(-t / daempft) * 1.5,
  zeige(f) {
    const s = this.S, { quer, traeg, O } = this, id = "p30e-r", ST = 34, um = weichU((f - ST) / 11), V = 0.135, BR = 128, HALT = 28;
    // Fahrt: gleichmäßig heran, über die Weiche, dahinter bremst der Wagen und bleibt stehen
    const t = Math.min(Math.max(f - BR, 0), HALT), m = -8 + V * (Math.min(f, BR) + t - t * t / (2 * HALT)), r = m - 2.5, l = quer(m) - 1.5, faehrt = 1 - t / HALT;
    const rein = 74, raus = 122, seit = traeg(f - rein, 0.2, 17) - traeg(f - raus, 0.24, 13), vor = traeg(f - BR, 0.13, 12) + traeg(f - BR - HALT, -0.36, 9), p = ipw(r, l, 0, s);
    const D = 44, R = 13, radr = R / 40;
    // Räder: Scheiben in der Ebene der Schiene, sie folgen dem Bogen und bleiben unter der Platte
    const rad = (q, seite) => {
      const sl = (quer(r + q + .1) - quer(r + q - .1)) / .2, n = Math.hypot(1, sl), l0 = quer(r + q) + seite * .72 - l, dick = .09, ring = (k, v) => Array.from({ length: 26 }, (_, i) => { const a = i * PI2 / 26; return ipw(q + (Math.cos(a) * radr * k - sl * v) / n, l0 + (Math.cos(a) * radr * k * sl + v) / n, R + 4 + Math.sin(a) * R * k, s); }), a0 = -m / radr;
      const punkt = (a, k) => ipw(q + (Math.cos(a) * radr * k - sl * dick) / n, l0 + (Math.cos(a) * radr * k * sl + dick) / n, R + 4 + Math.sin(a) * R * k, s);
      return vieleck(ring(1, -dick), INK, 5) + vieleck(ring(1, dick), INK, 5) + `<polygon points="${ecken(ring(.82, dick))}" fill="none" stroke="${WEISS}" stroke-width="3"/><path d="${[0, 1, 2].map(i => `M${ecken([punkt(a0 + i * Math.PI / 3, .6)])}L${ecken([punkt(a0 + i * Math.PI / 3 + Math.PI, .6)])}`).join("")}" stroke="${WEISS}" stroke-width="3"/>`;
    };
    const rueck = (n, R, L, Z, w = 0) => { const [x, y] = ipw(R, L, Z, s); return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${kraeftig(teil(n, id))}</g>`; };
    // Dinge: das Laptop rutscht, die Pflanze schwankt, die Person lehnt sich dagegen
    const lap = [2.35 + 0.16 * vor, 0.8 + 0.2 * seit], topf = ipw(3.75, 2.35, D, s), [sx, sy] = ipw(1.22, 1.32, D + 18, s), G = 2.05, halt = Math.min(Math.abs(seit) + Math.abs(vor), 1), [hx, hy] = ipw(2.2, 1.35, D + 27, s), froh = weich(f, 176, 10), wink = 7 * Math.sin((f - 176) * 0.32);
    let q = { wer: "halbglatze", g: G, x: sx, y: sy + 40, blick: 45, sitz: [sx, sy], lid: MENSCH.lid(f, 3), lehne: 3 + 7 * vor, kopf: { neig: -9 * seit + 7 * vor, dx: -1.2 * seit }, beine: [{ fuss: ipw(1.62, 1.75, D, s) }, { fuss: ipw(1.85, 1.35, D, s) }], brauen: halt > 0.45 ? "hoch" : "", augen: halt > 0.45 ? "gross" : froh > 0.5 ? "froh" : "punkt", mund: halt > 0.45 ? "o" : froh > 0.5 ? "lachen" : "laecheln", arme: [{ zu: [hx - 8, hy - 2 + (f % 8 < 4 && halt < 0.3 ? -3 : 0)], hand: "locker", lage: "vorn" }, { zu: [hx + 26, hy - 16 + (f % 8 < 4 || halt > 0.3 ? 0 : -3)], hand: "locker", lage: "vorn" }] };
    if (froh > 0) q = MENSCH.misch(q, { ...q, arme: [{ zu: [sx - 21 * G + wink, sy - 62 * G], hand: "offen", lage: "vorn" }, q.arme[1]] }, froh);
    const blatt = `<g transform="translate(${r1(topf[0])} ${r1(topf[1])}) rotate(${r1(11 * seit + 9 * vor)}) translate(${r1(-topf[0])} ${r1(-topf[1])})">${rueck("wagen-pflanze", 3.45, 2.05, D)}</g>`;
    this.wagen.setAttribute("transform", `translate(${r1(p[0])} ${r1(p[1] + faehrt * 1.2 * Math.sin(f * 1.3))})`);
    setze(this.wagen, rad(1.6, -1) + rad(3.4, -1) + kasten(1.1, 0.75, 20, 2.8, 1.5, 13, s, INK, INK, INK, 4) + rad(1.6, 1) + rad(3.4, 1) + kasten(0, 0, D - 11, 5, 3, 11, s, `url(#${id})`, PAPIER, WEISS, 5) + rueck("wagen-stuhl", 0.8, 0.95, D) + MENSCH.zeichne(q) + rueck("wagen-tisch", 1.75, 0.7, D) + rueck("wagen-laptop", ...lap, D + 24) + blatt);
    // Weichenzungen: Eine liegt an, die andere steht ab, beide hängen an derselben Stange
    const F = this.FEST, ab = rr => 0.3 * Math.min((F - rr) / 2.2, 1), A = this.zug(rr => 3.48 + ab(rr) * um, 2.15, F + 0.1), B = this.zug(rr => quer(rr) + 0.72 - ab(rr) * (1 - um), 2.15, F + 0.1), sp = 0.3 * um, H = this.H, st = `M${ecken([ipw(2.35, 3.3 + sp, 0, s)])}L${ecken([ipw(2.35, H[1] - 0.4, 0, s)])}`;
    setze(this.zunge, `<path d="${st}"${linie(12)}/><path d="${st}" stroke="${WEISS}" stroke-width="4"/>` + this.schiene(A + B, GRUEN));
    // Hebel und Hand: Sie legt um, lässt los und geht
    const w = this.wer ? mische(-22, 27, um) : mische(-30, 30, um), a = w * Math.PI / 180, b = ipw(H[0], H[1], 10, s), LG = 200, g0 = [b[0] + LG * Math.sin(a), b[1] - LG * Math.cos(a)], arm = `M${r1(b[0])},${r1(b[1])}L${ecken([g0])}`;
    const stab = `<path d="${arm}"${linie(22)}/><path d="${arm}" stroke="${WEISS}" stroke-width="12"/><g transform="translate(${ecken([g0])}) rotate(${r1(w)})">${rechteck(-15, -66, 30, 74, INK, 5)}</g>`;
    if (this.wer) {
      // Sie steht hinter dem Hebel, schaut erst auf die Karte, legt um und sieht dem Wagen nach
      const g = 2.05, px = b[0] - 72, py = b[1] - 12, KL = 128, fass = weichU((f - 8) / 12), los = weichU((f - ST - 19) / 14), an = fass * (1 - los), griff = [b[0] + (KL - 12) * Math.sin(a), b[1] - (KL - 12) * Math.cos(a)], k = `M${r1(b[0])},${r1(b[1])}l${r1(KL * Math.sin(a))},${r1(-KL * Math.cos(a))}`;
      const kurz = `<path d="${k}"${linie(20)}/><path d="${k}" stroke="${WEISS}" stroke-width="10"/><g transform="translate(${r1(b[0] + KL * Math.sin(a))} ${r1(b[1] - KL * Math.cos(a))}) rotate(${r1(w)})">${rechteck(-12, -26, 24, 52, INK, 5)}</g>`;
      const kx = px - 14 * g, ky = py - 50 * g, nach = weich(f, 78, 14), froh = weich(f, 176, 10), karte = `<g transform="translate(${r1(kx - 4)} ${r1(ky + 4)}) rotate(-10)">${rechteck(-30, -74, 60, 78, WEISS, 5)}<path d="M-18,-56H18M-18,-40H18M-18,-24H4"${linie(4)}/></g>`;
      const p = { wer: "locken-kurz", g, x: px, y: py, blick: 45, lid: MENSCH.lid(f, 5), lehne: 7 * an * um, kopf: { neig: 7 * (1 - fass) - 3 * nach }, augen: froh > 0.5 ? "froh" : "punkt", mund: froh > 0.5 ? "lachen" : "laecheln", ding: kurz + karte, arme: [{ zu: [kx, ky], hand: "faust", lage: "vorn" }, { zu: [mische(px + 24 * g, griff[0], an), mische(py - 24 * g, griff[1], an)], hand: an > 0.6 ? "faust" : "locker", lage: "vorn" }] };
      setze(this.hand, ""); setze(this.hebel, MENSCH.zeichne(p)); return;
    }
    const weg_ = 1 - weichU((f - 6) / 22) + weichU((f - ST - 17) / 24), hx0 = O[0] + g0[0] - 0.5 * -66 * Math.sin(-a), hy0 = O[1] + g0[1] - 30;
    if (weg_ >= 1) { setze(this.hebel, stab); setze(this.hand, ""); return; }
    const h = handZeichnen({ haltung: "griff", ansicht: "flaeche", an: "griff", x: hx0 - 820 * weg_, y: hy0 + 300 * weg_, g: 0.3, dreh: 62 + 0.35 * w, strich: 5, arm: 1700, vor: [0, 1, 2, 3, "daumen"] });
    setze(this.hebel, ""); setze(this.hand, h.ganz + `<g transform="translate(${O})">${stab}</g>` + (h.vorn || ""));
  }
};

/* ---- 257 Umleitung ------------------------------------------------------- */
const p30Umleitung = {
  n: 400, S: 3,
  baue(svg) {
    const s = this.S, id = "p30f-r", w0 = 1.0;
    // Q: Wegpunkte auf den Bodenachsen, der letzte ist der erste; die Straße geradeaus endet vor der Haustür, das Haus steht am Kopfende daneben
    const Q = this.Q = [[1.3, 4.5], [3.7, 4.5], [3.7, 6.2], [6.8, 6.2], [6.8, 7.9], [1.3, 7.9], [1.3, 4.5]];
    const stueck = ([a, b], fill, q) => { const r0 = Math.min(a[0], b[0]) - w0 / 2 - q, r1_ = Math.max(a[0], b[0]) + w0 / 2 + q, l0 = Math.min(a[1], b[1]) - w0 / 2 - q, l1 = Math.max(a[1], b[1]) + w0 / 2 + q; return flaeche([[r0, l0], [r1_, l0], [r1_, l1], [r0, l1]], s, fill, 0); };
    const alle = [...Q.slice(1).map((b, i) => [Q[i], b]), [[3.7, 4.5], [13.3, 4.5]], [[13.3, 4.5], [13.3, 3.2]]];
    svg.innerHTML = grund(id, `<g transform="translate(816 178)">${kasten(0, 0, -12, 14.4, 9, 12, s, `url(#${id})`, PAPIER, WEISS, 5)}${alle.map(a => stueck(a, INK, 0.045)).join("")}${alle.map(a => stueck(a, WEISS, 0)).join("")}${strich([[.5, 1.2], [1.6, 2.6], [3.1, .6], [4.4, 2.9], [6.2, .9], [7.3, 2.7], [9.1, 1.1], [9.6, 3.2], [2.3, 6.9], [2.5, 6.0], [5.2, 5.4], [6.4, 5.3], [9.2, 6.6], [10.6, 5.9], [11.4, 7.6], [13.4, 6.2], [9.7, 8.3], [12.8, 8.3], [.5, 8.6], [4.6, 8.7], [13.9, 1.2]].map(([r, l], i) => `M${ecken([ipw(r, l, 0, s)])}l-7,-15m7,15l${i % 2 ? 1 : 3},-20m-${i % 2 ? 1 : 3},20l10,-12`).join(""), 3.2)}${[[2.2, 1.3, .8], [7.7, 1.2, .95], [12.4, 7.2, .8]].map(([r, l, k]) => `<g transform="${ort(r, l, 0, s)} scale(${k})"><path d="M-7,0V-60H7V0Z" fill="${INK}"${linie(5)}/><circle cy="-108" r="60" fill="${WEISS}"${linie(5 / k)}/><path d="M-34,-126A40,40 0 0 1 -4,-148M16,-78A40,40 0 0 0 37,-98"${linie(3.5)} fill="none"/></g>`).join("")}</g>`);
    const w = svg.lastElementChild; this.O = [816, 178]; this.spur = neu(w, `<path fill="none"${linie(3.5)} stroke-dasharray="12 11"/>`).firstChild;
    this.schicht = neu(w, ""); this.o = [];
    const dazu = (r, l, q) => { const e = neu(this.schicht, q); this.o.push([r + l, e]); return e; };
    dazu(11.6, 1.6, `<g transform="${ort(10.7, -0.1, 0, s)}">${teil("ziel", id).replace(/stroke-width="([\d.]+)"/g, (a, w) => `stroke-width="${+w > 1.7 ? 5 : 3.5}"`)}</g>`);
    this.sperre = dazu(5.2, 4.5, "");
    // Die Person: gerade auf das Haus zu, dann zügig die ganze Umleitung
    const G = this.G = 1.95, P = Q.map(q => ipw(q[0], q[1], 0, s)), blick = (a, b) => b[0] > a[0] ? 45 : b[0] < a[0] ? 225 : b[1] > a[1] ? 315 : 135, weit = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), wege = [];
    const A = this.A = 78, vor = { takt: 11, schritt: 24 }; this.P = P;
    wege.push({ ab: 6, geh: P[1], blick: 45, ...vor }); this.STOPP = 6 + MENSCH.gang(6, { ab: 6, von: P[0], bis: P[1], g: G, blick: 45, ...vor }).dauer;
    wege.push({ ab: A, dreh: 315, n: 12 });
    // Der ganze Umweg in einem Zug: An den Ecken geht sie weiter und dreht sich dabei
    const um = { ab: A + 9, takt: 10, schritt: 28, blicke: [1, 2, 3, 4, 5].map(i => blick(Q[i], Q[i + 1])) }, ganz_ = f => MENSCH.weg(f, { ...um, g: G, punkte: P.slice(1) });
    wege.push({ ...um, weg: P.slice(2) }); this.an = [6, um.ab]; const ende = um.ab + ganz_(0).dauer;
    for (let k = 2, f = um.ab; k < 6; k++) { let beste = 1e9, wann = f; for (let i = f; i < ende; i++) { const q = ganz_(i), d = weit([q.x, q.y], P[k]); if (d < beste) { beste = d; wann = i; } else if (beste < 30 && d > 60) break; } this.an.push(wann); f = wann; }
    this.DA = ende + 10; wege.push({ ab: ende + 1, dreh: 45, n: 10 });
    const DA = this.DA, S0 = this.STOPP;
    this.wer = person({ wer: "strohhut", g: G, x: P[0][0], y: P[0][1], blick: 45, saat: 4, strich: 4.5, wege, haltung: [
      [S0 + 4, 5, { augen: "gross", brauen: "hoch", mund: "o", lehne: -5, arme: [{ winkel: [32, 70], hand: "offen" }, { winkel: [32, 70], hand: "offen" }] }],
      [A - 8, 10, { augen: "punkt", brauen: "", mund: "klein", lehne: 0, arme: [null, null] }],
      [DA + 2, 9, { mund: "welle", brauen: "sorge", kopf: { neig: 8 }, arme: [{ winkel: [38, 88], hand: "offen" }, { winkel: [38, 88], hand: "offen" }] }],
      [DA + 28, 12, { mund: "schief", kopf: { neig: 3 }, arme: [{ winkel: [4, 8] }, { winkel: [4, 8] }] }]] });
    // Wegweiser an jeder Biegung, neben der Straße
    this.pfeile = [[4.5, 3.7, 1], [3.05, 7.05, 2], [7.7, 5.35, 3], [7.65, 8.6, 4], [0.45, 8.6, 5]].map(([r, l, k]) => { const a = P[k], b = P[k + 1], wi = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; const e = dazu(r, l, `<g transform="${ort(r, l, 0, s)}"><g>${rechteck(-5, -72, 10, 72, WEISS, 4)}<g transform="translate(0 -100)">${rechteck(-40, -30, 80, 60, WEISS, 5)}<g transform="rotate(${r1(wi)})"><path d="M-25,0H20M4,-15L21,0L4,15"${linie(7)} fill="none"/></g></g></g></g>`); return { e: e.firstChild.firstChild, k }; });
    this.fig = neu(this.schicht, ""); this.fr = [0, this.fig]; this.o.push(this.fr);
  },
  zeige(f) {
    const s = this.S, { P, an, A } = this, S = (r, l, z) => ipw(r, l, z, s);
    const p = this.wer(f);
    setze(this.fig, mal(p));
    // Ort auf den Bodenachsen aus dem Bildort zurückgerechnet: bestimmt die Reihenfolge und die Spur
    const t0 = p.x / (24 * s), t1 = p.y / (12 * s), q = (t1 - t0) / 2, r = (t1 + t0) / 2; let i = 0; while (i < 5 && f >= an[i + 1]) i++;
    let d = f < 6 ? "" : "M" + P.slice(0, i + 1).map(x => ecken([x])).join("L"); if (d) d += "L" + ecken([[p.x, p.y]]); this.spur.setAttribute("d", d);
    // Sperre: fällt mit Gewicht von oben auf den geraden Weg und wippt nach
    const FA = this.STOPP - 14, z = fall(f - FA, 15, 560, 0.05);
    if (f < FA) setze(this.sperre, ""); else {
      let g = [3.95, 5.05].map(m => strich(`M${ecken([S(4.98, m, 0)])}L${ecken([S(5.2, m, 30)])}L${ecken([S(5.42, m, 0)])}`, 5)).join("") + flaeche([[5.2, 3.75, 18], [5.2, 5.25, 18], [5.2, 5.25, 36], [5.2, 3.75, 36]], s, WEISS, 5);
      for (let j = 0; j < 3; j++) g += flaeche([[5.2, 3.84 + j * 0.5, 18], [5.2, 4.06 + j * 0.5, 18], [5.2, 4.26 + j * 0.5, 36], [5.2, 4.04 + j * 0.5, 36]], s, INK, 0);
      const c = S(5.2, 4.5, 0); setze(this.sperre, `<g transform="translate(0 ${r1(-z)})">${g}</g>${staub(f, FA + 15, c[0], c[1] + 14, 80, 6, 20)}`);
    }
    // Wegweiser klappen auf, kurz bevor die Person sie braucht
    for (const e of this.pfeile) { const ab = e.k === 1 ? A - 26 : an[e.k] - 24, h = weg(f, ab, 9) * (1 + 0.14 * Math.sin(Math.PI * anteil(f, ab + 4, 10))); zeig(e.e, h > 0.01); e.e.setAttribute("transform", `scale(1 ${Math.max(h, 0.01).toFixed(3)})`); }
    this.fr[0] = r + q; this.o.sort((x, y) => x[0] - y[0]).forEach(x => this.schicht.append(x[1]));
  }
};

/* ---- 266 Höhlenmalerei --------------------------------------------------- */
const p30Hoehle = {
  n: 240,
  baue(svg) {
    const id = "p30g-r", fels = (n, y, h, k) => { const p = []; for (let i = 0; i <= n; i++) p.push([i * W / n, y + h * (zufall(i + k) - 0.5)]); return p; };
    const decke = fels(17, 96, 120, 3), boden_ = fels(15, 930, 70, 40); let risse = "";
    for (let i = 0; i < 15; i++) { let x = 120 + 1700 * zufall(i + 70), y = 190 + 620 * zufall(i + 90); risse += `M${r1(x)},${r1(y)}`; for (let j = 0; j < 3; j++) risse += `l${r1(20 + 46 * zufall(i * 5 + j))},${r1((zufall(i * 7 + j) - 0.5) * 56)}`; }
    svg.innerHTML = grund(id, `${vieleck([[-10, -10], ...decke, [W + 10, -10]], "url(#" + id + ")", 7)}${strich(risse, 3)}${vieleck([[-10, H + 10], ...boden_, [W + 10, H + 10]], WEISS, 7)}${vieleck([[1500, 960], [1560, 880], [1690, 860], [1780, 910], [1800, 975]], "url(#" + id + ")", 6)}<g stroke="${INK}" fill="none" stroke-width="15" stroke-linecap="butt" stroke-linejoin="bevel"></g><g></g>`);
    const g = svg.querySelectorAll("svg > g"); this.bild = g[0]; this.fig = g[1];
    this.wer = person({ wer: "locken-kurz", g: 3.31, x: 960, y: 990, blick: 225, wege: [{ ab: 46, dreh: 180, n: 14 }, { ab: 104, dreh: 135, n: 14 }, { ab: 168, dreh: 45, n: 16 }, { ab: 224, dreh: 225, n: 15 }], haltung: [
      [0, 1, f => ({ kopf: { neig: 1.5 * Math.sin(f * .09) } })],
      [184, 9, f => ({ brauen: "hoch", mund: "schief", huefte: [0, -.6], kopf: { neig: 6 }, arme: [{ winkel: [30, 78], hand: "offen" }, { winkel: [30, 78], hand: "offen" }] })],
      [214, 10, { brauen: "", mund: "laecheln", huefte: [0, 0], kopf: { neig: 0 }, arme: [null, null] }]] });
  },
  zeige(f) {
    // Alles in groben Strichen. Zwei Haltungen je Figur, im Wechsel alle acht Bilder, sobald sie fertig gemalt ist
    const Z = Math.floor(f / 8) % 2, alt = this, teile = [];
    const mal = (ab, n, d, mehr = "") => { const u = anteil(f, ab, n); if (u > 0) teile.push(`<path d="${d}" pathLength="100" ${u < 1 ? `stroke-dasharray="${r1(u * 100)} 200"` : ""}${mehr}/>`); };
    const kopf = (ab, x, y, r = 21) => { if (f >= ab) teile.push(`<circle cx="${x}" cy="${y}" r="${r1(r * Math.min((f - ab + 1) / 4, 1))}" fill="${INK}" stroke="none"/>`); };
    const z = ab => f > ab ? Z : 0;
    // 1 Jagd: zwei mit Speer, ein Wisent
    let q = z(40);
    kopf(6, 226, 330); mal(8, 10, `M224,352L210,430M210,430L${q ? 176 : 196},500M210,430L${q ? 250 : 226},496`); mal(14, 6, `M222,372L282,${q ? 352 : 362}M222,372L178,${q ? 398 : 384}`); mal(18, 6, `M196,${q ? 392 : 400}L352,${q ? 330 : 338}`, ' stroke-width="8"');
    mal(20, 22, `M400,470L396,380C420,320 470,300 520,322C570,336 620,330 640,372L634,470M598,400L596,470M438,408L440,470`); mal(30, 10, `M396,384C366,372 352,396 362,424C376,436 390,426 400,414`, ` fill="${INK}"`); mal(38, 5, `M372,376C356,352 372,336 388,336M640,372L${q ? 672 : 664},${q ? 352 : 396}`, ' stroke-width="9"');
    // 2 Feuer: zwei sitzen, die Flamme flackert
    q = z(76);
    mal(46, 8, `M760,500L850,470M770,470L846,500`); mal(52, 8, `M804,470C770,430 ${q ? 800 : 786},400 ${q ? 816 : 800},366C836,400 846,430 812,470`, ' stroke-width="11"');
    kopf(58, 700, 398); mal(60, 9, `M698,418L684,476L734,486L730,506M696,436L748,${q ? 432 : 444}`); kopf(66, 916, 398); mal(68, 9, `M918,418L932,476L884,486L888,506M920,436L868,${q ? 444 : 432}`);
    // 3 Rad: eine schiebt es
    q = z(110); const w = f > 110 ? f * 0.05 : 0;
    kopf(82, 1062, 338); mal(84, 10, `M1062,360L1050,432M1050,432L${q ? 1012 : 1034},502M1050,432L${q ? 1088 : 1066},500`); mal(90, 6, `M1060,382L1128,${q ? 400 : 392}`);
    mal(94, 14, `M1240,436A56,56 0 1 1 1128,436A56,56 0 1 1 1240,436`); mal(106, 6, [0, 1, 2].map(i => { const a = w + i * Math.PI / 3; return `M${r1(1184 - 50 * Math.cos(a))},${r1(436 - 50 * Math.sin(a))}L${r1(1184 + 50 * Math.cos(a))},${r1(436 + 50 * Math.sin(a))}`; }).join(""), ' stroke-width="8"');
    // 4 Heute: eine sitzt und tippt auf ein Gerät, der Bildschirm ist grün
    q = z(150);
    kopf(118, 1420, 350); mal(120, 12, `M1418,372L1410,456L1484,460L1482,530M1386,460V530M1376,460H1424`);
    if (f >= 140) teile.push(`<path d="M1524,430L1546,330H1668L1646,430Z" fill="${f >= 152 ? GRUEN : PAPIER}" stroke-width="13"/>`); mal(134, 8, `M1500,436H1660M1580,436V530M1530,530H1630`);
    mal(130, 6, `M1416,396L1470,${q ? 424 : 412}L1530,${q ? 420 : 398}`);
    if (f >= 152 && q) teile.push(`<path d="M1500,380l-14,-16M1518,372l-4,-20" stroke-width="7"/>`);
    // Handabdrücke und Sonne als Beiwerk
    if (f >= 44) teile.push(`<path d="M300,232l0,1" stroke-width="62" stroke-linecap="round"/><path d="${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return `M${r1(300 + 48 * Math.cos(a))},${r1(232 + 48 * Math.sin(a))}L${r1(300 + 72 * Math.cos(a))},${r1(232 + 72 * Math.sin(a))}`; }).join("")}" stroke-width="9"/>`);
    setze(this.bild, `<g transform="translate(-108 12) scale(1.16)">${teile.join("")}</g>`);
    // Die Person davor folgt dem Bild von links nach rechts
    setze(this.fig, MENSCH.zeichne(this.wer(f)));
  }
};

/* ---- 267 Wandteppich ----------------------------------------------------- */
const p30Teppich = {
  n: 396, leinwand: true, T: 22, STR: 15, varianten: { chronik: "Bildfolge eines Vorhabens", listen: "Vier Listen aus vier Schubladen" },
  TEXTE: { faecher: ["VERTRÄGE", "ROLLEN", "RÜCKMELDUNGEN", "ENTSCHEIDUNGEN"] },
  /* Vier Listen nebeneinander, jede mit eigener Art von Zeilen; ein doppelter Zickzack hält sie zusammen */
  listen(setz) {
    for (let i = 0; i < 4; i++) { const x0 = Math.round(i * 67.5) + 9, b = 48; for (let x = 0; x < b; x++) for (const y of [11, 44]) setz(x0 + x, y, 1); for (let y = 11; y <= 44; y++) { setz(x0, y, 1); setz(x0 + b - 1, y, 1); } for (let x = 2; x < b - 2; x++) for (const y of [13, 14, 15]) if (x < 26 + 5 * i) setz(x0 + 1 + x, y, 1);
      for (let z = 0; z < 5; z++) { const y = 20 + z * 5; if (i === 0) { for (let x = 0; x < 4; x++) for (let v = 0; v < 3; v++) setz(x0 + 4 + x, y + v, v === 1 && x % 3 ? 2 : 1); } if (i === 1) { [[1, 0], [2, 0], [0, 1], [3, 1], [1, 2], [2, 2]].forEach(([a, v]) => setz(x0 + 4 + a, y + v, 1)); } if (i === 2) { [[0, 0], [1, 1], [2, 2], [3, 1], [4, 0]].forEach(([a, v]) => setz(x0 + 4 + a, y + v, 1)); } if (i === 3) { for (let x = 0; x < 5; x++) for (let v = 0; v < 3; v++) setz(x0 + 4 + x, y + v, z === 4 ? 3 : 0); [[0, 1], [1, 2], [2, 1], [3, 0], [4, -1]].forEach(([a, v]) => setz(x0 + 4 + a, y + v, 1)); }
        const l = 18 + Math.floor(17 * zufall(i * 9 + z)); for (let x = 0; x < l; x++) setz(x0 + 11 + x, y + 1, (x + z) % 7 === 6 ? 0 : i % 2 ? 2 : 1); }
      for (let y = 11; y <= 44; y++) { const m = Math.abs(y % 8 - 4); setz(x0 + b + 5 + m, y, 1); setz(x0 + b + 12 - m, y, 2); } }
  },
  /* Vier offene Schubladen am rechten Rand; aus ihnen kommt der Vordruck */
  schrank(c) {
    const X = 1622, B = 340, O = 96, h = 182; c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = 6; c.fillStyle = INK; c.fillRect(X, O - 20, B, 4 * h + 40);
    this.TEXTE.faecher.forEach((t, i) => { const y = O + i * h + 8; c.fillStyle = WEISS; c.beginPath(); c.moveTo(X, y + 6); c.lineTo(X - 46, y + 22); c.lineTo(X - 46, y + h - 12); c.lineTo(X, y + h - 22); c.closePath(); c.fill(); c.stroke(); c.fillRect(X - 46, y + 22, B + 60, h - 34); c.strokeRect(X - 46, y + 22, B + 60, h - 34); c.fillStyle = INK; c.font = "700 32px 'Space Mono',monospace"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(t, X - 24, y + 66); c.fillRect(X + 66, y + 106, 84, 14); });
  },
  baue(c, v) { this.fach = v === "listen";
    this.c = c.getContext("2d"); const NY = this.NY = 56; this.BREIT = 396 * 8;
    const S = this.BREIT / 270; this.S = S; this.nx = 270;
    const F = this.F = new Uint8Array(270 * NY);                       // 0 leer, 1 Kreuzstich, 2 halber Stich, 3 grün
    const setz = (x, y, v) => { if (y >= 0 && y < NY) F[y * 270 + ((x % 270) + 270) % 270] = v; };
    this.setz = setz;
    // Vorlagen werden verkleinert und Feld für Feld ausgezählt
    const stich = (svg, x, boden_, b, h, k, grau) => new Promise(ok => {
      // svg im Kasten b × h Bildpunkte, Fußpunkt unten in der Mitte; k Bildpunkte je Stich
      const i = new Image(), nx = Math.ceil(b / k), ny = Math.ceil(h / k);
      i.onload = () => { const q = document.createElement("canvas"); q.width = nx * 6; q.height = ny * 6; const g = q.getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0, nx * 6, ny * 6); const p = g.getImageData(0, 0, nx * 6, ny * 6).data;
        for (let yy = 0; yy < ny; yy++) for (let xx = 0; xx < nx; xx++) { let ink = 0, an = 0; for (let a = 0; a < 6; a++) for (let e = 0; e < 6; e++) { const o = ((yy * 6 + a) * nx * 6 + xx * 6 + e) * 4; an += p[o + 3] / 255; ink += p[o + 3] / 255 * (255 - p[o + 1]) / 255; } if (ink > 15.5) setz(x + xx - (nx >> 1), boden_ - ny + yy + 1, 1); else if (an > 18) setz(x + xx - (nx >> 1), boden_ - ny + yy + 1, grau && ink > 4 ? 2 : 0); }
        ok(); };
      i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="${NS}" width="${nx * 6}" height="${ny * 6}" viewBox="${-b / 2} ${-h} ${nx * k} ${ny * k}">${svg}</svg>`);
    });
    const fig = (n, x) => stich(figur("stich-" + n, "bild"), x, 45, 140, 164, 5, false);
    const text = (t, x, y) => t.split("|").forEach((z, j) => [...z].forEach((q, i) => { if (q !== " ") setz(x + i, y + j, q === "o" ? 2 : q === "g" ? 3 : 1); }));
    // Rand oben und unten: Rauten und Linien
    for (let x = 0; x < 270; x++) { for (const y of [0, 7, 48, 55]) setz(x, y, 1); const m = x % 10; for (const o of [1, 49]) { setz(x, o + 0 + Math.abs(m - 5) % 6, m % 5 ? 1 : 1); if (m === 0 || m === 9) setz(x, o + 2, 2), setz(x, o + 3, 2); } }
    for (let x = 0; x < 270; x++) if (x % 3) setz(x, 46, 2);
    const baum = x => text("    xxx|  xxoooxx| xoooxooox| xooxoooox|  xxoooxx|    xxx|xx   x   xx|  xx x xx|    xxx|     x|     x|     x|    xxx", x, 33);
    const birne = (x, y) => text("  xxx| x   x|x     x|x     x| x   x|  xxx|  ooo|  xxx", x, y);
    const tisch = (x, b) => { for (let i = 0; i < b; i++) setz(x + i, 34, 1), setz(x + i, 35, 1); for (let j = 36; j < 46; j++) { setz(x + 2, j, 1); setz(x + b - 3, j, 1); } };
    const brief = (x, y) => text("xxxxxxx|x     x|x ooo x|x     x|x ooo x|x     x|xxxxxxx", x, y);
    const turm = x => { for (let k = 0; k < 9; k++) { const o = [0, 1, 0, 2, 1, 0, 1, 2, 0][k]; for (let i = 0; i < 15; i++) { setz(x + i + o, 45 - k * 3, 1); setz(x + i + o, 43 - k * 3, 1); } setz(x + o, 44 - k * 3, 1); setz(x + 14 + o, 44 - k * 3, 1); for (let i = 3; i < 11; i++) setz(x + i + o, 44 - k * 3, 2); } };
    if (this.fach) { this.listen(setz); this.male(); return Promise.resolve(); }
    const haken_ = (x, y) => text("ggggggggggg|ggggggggxgg|gggggggxxgg|ggxgggxxggg|ggxxgxxgggg|gggxxxggggg|ggggxgggggg|ggggggggggg", x, y);
    // Chronik: Einfall, Gespräch, Weg zum Rathaus, Aktenberg, Beschluss
    return Promise.all([fig("idee", 22), fig("rede", 66), fig("hoert", 98), fig("traegt", 132), stich(teil("rathaus", "x").replace(/url\(#x\)/g, "#bbb").replace(/stroke-width="[\d.]+"/g, 'stroke-width="9"').replace(/^/, `<g transform="translate(79 -262)">`) + "</g>", 172, 45, 500, 480, 12.5, true), fig("muede", 226 - 12), fig("jubel1", 238 + 4), fig("jubel2", 262 - 1)].slice(0, 8)).then(() => {
      birne(34, 12); baum(42, 0); tisch(74, 16); brief(79, 24); brief(144, 24); turm(192); baum(110, 0);
      haken_(246, 10);
      this.male();
    });
  },
  male() {
    // Der Bildstreifen zwischen den Borten entsteht Stich für Stich; Borten und Vordruck sind schon auf dem Leinen
    const { nx, NY, F, STR, T, BREIT } = this, S = BREIT / nx, OB = 8, UN = 47, blatt = () => { const c = document.createElement("canvas"); c.width = BREIT; c.height = Math.ceil(S * NY); return c; };
    this.kreuz = (g, x, y, v) => { const a = x * S + 2, b = (x + 1) * S - 2, o = y * S + 2, u = (y + 1) * S - 2; g.moveTo(a, u); g.lineTo(b, o); if (v !== 2) { g.moveTo(a, o); g.lineTo(b, u); } };
    const q = this.band = blatt(), g = q.getContext("2d"), l = this.leinen = blatt(), h = l.getContext("2d"); this.hoch = q.height; g.lineCap = h.lineCap = "round";
    h.fillStyle = WEISS; h.fillRect(0, 0, BREIT, q.height); h.fillStyle = INK; for (let y = 0; y <= NY; y++) for (let x = 0; x < nx; x++) h.fillRect(x * S - 0.8, y * S - 0.8, 1.7, 1.7);
    const stiche = (c, v, w, ja) => { c.strokeStyle = INK; c.lineWidth = w; c.beginPath(); for (let y = 0; y < NY; y++) for (let x = 0; x < nx; x++) if (F[y * nx + x] === v && ja(y)) this.kreuz(c, x, y, v); c.stroke(); }, rand = y => y < OB || y > UN;
    for (let y = OB; y <= UN; y++) for (let x = 0; x < nx; x++) if (F[y * nx + x] === 3) { g.fillStyle = GRUEN; g.fillRect(x * S, y * S, S + 0.5, S + 0.5); } else if (F[y * nx + x]) { h.beginPath(); h.arc((x + 0.5) * S, (y + 0.5) * S, 2.2, 0, 7); h.fill(); }
    for (const c of [g, h]) { stiche(c, 1, 4.4, c === g ? () => true : rand); stiche(c, 2, 2.4, c === g ? () => true : rand); }
    // Reihenfolge: Streifen von 15 Spalten, abwechselnd hinab und hinauf, Zeile um Zeile hin und zurück; zeit ist das Bild, in dem der Stich sitzt
    this.folge = []; const N = nx / STR, ort = []; for (let k = 0; k < N; k++) {
      const l0 = []; let last = 0; for (let j = 0; j <= UN - OB; j++) { const y = k % 2 ? UN - j : OB + j, z = []; for (let i = 0; i < STR; i++) { const x = k * STR + (j % 2 ? STR - 1 - i : i); if (F[y * nx + x]) z.push([x, y, F[y * nx + x]]); } last += 1.2; for (const p of z) { last += 1; l0.push([...p, last]); } }
      const L = l0.map(p => [p[0], p[1], p[2], (k + p[3] / (last + 1)) * T]); this.folge.push(L); ort.push(L);
    }
    // Spitze der Nadel: Ort des letzten Stichs, über einige Bilder geglättet
    const roh = f => { const g_ = ((f % this.n) + this.n) % this.n, k = Math.floor(g_ / T), L = ort[k]; let p = L[0]; for (const z of L) if (z[3] <= g_) p = z; else break; return [(p[0] + 0.5) * S + Math.floor(f / this.n) * BREIT, (p[1] + 0.5) * S]; };
    this.spitze = f => { let x = 0, y = 0, w = 0; for (let i = -4; i <= 4; i++) { const v = 5 - Math.abs(i), p = roh(f + i); x += v * p[0]; y += v * p[1]; w += v; } return [x / w, y / w]; };
  },
  zeige(f) {
    const c = this.c, { BREIT: B, T, STR, nx, hoch: h } = this, S = B / nx, y0 = 134, C = 1250, x0 = C - 8 * f, k = Math.floor(f / T);
    c.fillStyle = PAPIER; c.fillRect(0, 0, W, H); for (let i = -1; i < 3; i++) c.drawImage(this.leinen, x0 + i * B, y0);
    // fertig bis zum Streifen in Arbeit
    c.save(); c.beginPath(); c.rect(0, y0, x0 + k * STR * S, h); c.clip(); for (let i = -1; i < 2; i++) c.drawImage(this.band, x0 + i * B, y0); c.restore();
    c.lineCap = c.lineJoin = "round"; c.strokeStyle = INK; const fertig_ = this.folge[k].filter(p => p[3] <= f);
    c.save(); c.translate(x0, y0); c.fillStyle = GRUEN; for (const p of fertig_) if (p[2] === 3) c.fillRect(p[0] * S, p[1] * S, S + 0.5, S + 0.5);
    for (const v of [1, 2]) { c.lineWidth = v === 1 ? 4.4 : 2.4; c.beginPath(); for (const p of fertig_) if (p[2] === v) this.kreuz(c, p[0], p[1], v); c.stroke(); } c.restore();
    c.fillStyle = INK; c.fillRect(0, y0 - 14, W, 8); c.fillRect(0, y0 + h + 6, W, 8); c.fillStyle = WEISS; c.fillRect(0, y0 - 6, W, 6); c.fillRect(0, y0 + h, W, 6);
    if (this.fach) this.schrank(c);
    // Nadel: steckt immer im letzten Stich, taucht ein und kommt zurück; der Faden kommt aus dem Stoff und läuft durch das Öhr
    const [a, b] = this.spitze(f), X = a + x0, Y = b + y0, [, b2] = this.spitze(f - 5), tief = 0.5 - 0.5 * Math.cos(f * PI2 / 5.5), wi = -0.72 + 0.09 * Math.sin((b - b2) / 90), L = 400, sicht = L - 70 * tief;
    c.save(); c.translate(X, Y); c.rotate(wi);
    const ohr = L - 44 - 70 * tief, haengt = 26 * Math.sin(f * PI2 / 33);
    const breite = q => 17 * Math.min((q + 70 * tief) / 130, 1), nadel = () => { c.beginPath(); c.moveTo(0, -breite(0)); c.lineTo(130, -breite(130)); c.lineTo(sicht - 18, -17); c.arc(sicht - 18, 0, 17, -Math.PI / 2, Math.PI / 2); c.lineTo(130, breite(130)); c.lineTo(0, breite(0)); c.closePath(); };
    // Der Faden läuft vom Öhr weg nach rechts, hängt durch und verlässt das Bild: Er kommt von weit her und hört nicht auf
    const [oex, oey] = [X + ohr * Math.cos(wi), Y + ohr * Math.sin(wi)], faden = (farbe, w) => { c.save(); c.rotate(-wi); c.translate(-X, -Y); c.strokeStyle = farbe; c.lineWidth = w; c.beginPath(); c.moveTo(oex - 34, oey + 46); c.quadraticCurveTo(oex - 26, oey + 6, oex, oey); c.bezierCurveTo(oex + 150, oey - 40 + haengt, W - 330 + haengt, 560, W - 210 - haengt, 760); c.bezierCurveTo(W - 150 - 2 * haengt, 860, W - 60, 900 + haengt, W + 40, 850 + haengt); c.stroke(); c.restore(); };
    nadel(); c.fillStyle = WEISS; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
    c.beginPath(); c.ellipse(ohr, 0, 28, 7, 0, 0, 7); c.fillStyle = INK; c.fill();
    faden(WEISS, 13); faden(INK, 7);
    c.restore();
    // Der Stoff zieht sich um den Einstich
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); for (const q of [2.1, 3.1, 4.1]) { c.moveTo(X + 17 * Math.cos(q), Y + 17 * Math.sin(q)); c.lineTo(X + (24 + 9 * tief) * Math.cos(q), Y + (24 + 9 * tief) * Math.sin(q)); } c.stroke();
  }
};

/* ---- 268 Mosaik ---------------------------------------------------------- */
const p30Mosaik = {
  n: 260, leinwand: true,
  baue(c) {
    this.c = c.getContext("2d"); const T = this.T = 24, nx = this.nx = W / T, ny = this.ny = H / T;
    const lade = n => new Promise(ok => { const i = new Image(); i.onload = () => { const q = document.createElement("canvas"); q.width = nx * 6; q.height = ny * 6; const g = q.getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0, nx * 6, ny * 6); const p = g.getImageData(0, 0, nx * 6, ny * 6).data, F = new Uint8Array(nx * ny);
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let ink = 0, an = 0; for (let a = 0; a < 6; a++) for (let e = 0; e < 6; e++) { const o = ((y * 6 + a) * nx * 6 + x * 6 + e) * 4; an += p[o + 3] / 255; ink += p[o + 3] / 255 * (255 - p[o + 1]) / 255; } F[y * nx + x] = ink > 13 ? 3 : an > 18 ? 1 : 0; }
      ok(F); }; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="${NS}" width="${nx * 6}" height="${ny * 6}" viewBox="0 0 ${W} ${H}"><g transform="translate(960 1990) scale(1.95)">${figur("mosaik-" + n, "bild")}</g></svg>`); });
    return Promise.all(["auf", "zu", "links", "rechts"].map(lade)).then(([auf, zu, links, rechts]) => { this.F = { auf, zu, links, rechts }; });
  },
  /* ein Stein: ungleiches Viereck; nah heran trägt er ein kleines Zeichen, eine einzelne Angabe */
  zeige(f) {
    const c = this.c, T = this.T, u = weg(f, 34, 96) - weg(f, 224, 30), Z = Math.pow(11, 1 - u), blick = f >= 158 && f < 163 ? "zu" : f >= 168 && f < 186 ? "links" : f >= 186 && f < 204 ? "rechts" : f >= 210 && f < 215 ? "zu" : "auf", F = this.F[blick];
    const fahrt = 60 * Math.sin(anteil(f, 0, 44) * Math.PI / 2), mx = mische(730 + fahrt * 0.9 * (1 - 0), 960, u), my = mische(520, 540, u);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = PAPIER; c.fillRect(0, 0, W, H);
    const X = x => (x - mx) * Z + 960, Y = y => (y - my) * Z + 540, i0 = Math.max(Math.floor((mx - 960 / Z) / T), 0), i1 = Math.min(Math.ceil((mx + 960 / Z) / T), this.nx), j0 = Math.max(Math.floor((my - 540 / Z) / T), 0), j1 = Math.min(Math.ceil((my + 540 / Z) / T), this.ny), t = T * Z;
    const pfad_ = [new Path2D(), new Path2D(), new Path2D(), new Path2D()], z = new Path2D(), hell = new Path2D(), punkte = new Path2D();
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const k = j * this.nx + i, v = F[k], q = (o, s) => (0.045 + 0.075 * zufall(k * 8 + o)) * s * t, x0 = X(i * T), y0 = Y(j * T), P2 = pfad_[v];
      const tone = v === 1 && zufall(k + 0.5) < 0.13 ? 2 : v === 0 && zufall(k + 0.5) < 0.07 ? 2 : v; const p = pfad_[tone];
      p.moveTo(x0 + q(0, 1), y0 + q(1, 1)); p.lineTo(x0 + t + q(2, -1), y0 + q(3, 1)); p.lineTo(x0 + t + q(4, -1), y0 + t + q(5, -1)); p.lineTo(x0 + q(6, 1), y0 + t + q(7, -1)); p.closePath();
      if (tone === 2 && t > 26) { const n = 4; for (let a = 1; a < n; a++) for (let b = 1; b < n; b++) { const r = t * 0.045; punkte.moveTo(x0 + t * a / n + r, y0 + t * b / n); punkte.arc(x0 + t * a / n, y0 + t * b / n, r, 0, PI2); } }
      else if (t > 70) { const g = v === 3 ? hell : z, m = x0 + t / 2, n = y0 + t / 2, e = t * 0.17; zeichen_[k * 13 % zeichen_.length](g, m, n, e); }
    }
    c.lineJoin = "round"; c.lineWidth = Math.min(Math.max(0.9, t * 0.022), 6); c.strokeStyle = INK;
    c.fillStyle = PAPIER; c.fill(pfad_[0]); c.stroke(pfad_[0]); c.fillStyle = WEISS; c.fill(pfad_[1]); c.stroke(pfad_[1]); c.fillStyle = t > 26 ? WEISS : "#d9d9d9"; c.fill(pfad_[2]); c.stroke(pfad_[2]); c.fillStyle = INK; c.fill(pfad_[3]); c.fill(punkte);
    c.lineWidth = t * 0.032; c.stroke(z); c.strokeStyle = WEISS; c.stroke(hell);
  }
};
/* kleine Angaben auf den Steinen: Ort, Uhr, Brief, Wagen, Herzschlag, Haus, Münze, Telefon, Haken */
const linien = (g, m, n, e, ...z) => z.forEach(p => p.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](m + x * e, n + y * e)));
const zeichen_ = [
  (g, m, n, e) => linien(g, m, n, e, [[0, 1.3], [-0.9, -0.2], [-0.5, -1.1], [0.5, -1.1], [0.9, -0.2], [0, 1.3]], [[-0.25, -0.3], [0.25, -0.3]]),
  (g, m, n, e) => { g.moveTo(m + 1.1 * e, n); g.arc(m, n, 1.1 * e, 0, PI2); linien(g, m, n, e, [[0, -0.7], [0, 0], [0.55, 0.3]]); },
  (g, m, n, e) => linien(g, m, n, e, [[-1.2, -0.8], [1.2, -0.8], [1.2, 0.8], [-1.2, 0.8], [-1.2, -0.8], [0, 0.2], [1.2, -0.8]]),
  (g, m, n, e) => linien(g, m, n, e, [[-1.3, -0.9], [-0.8, -0.9], [-0.4, 0.4], [0.9, 0.4], [1.2, -0.5], [-0.7, -0.5]], [[-0.3, 0.9], [-0.1, 0.9]], [[0.7, 0.9], [0.9, 0.9]]),
  (g, m, n, e) => linien(g, m, n, e, [[-1.3, 0.1], [-0.6, 0.1], [-0.3, -0.9], [0.2, 1], [0.5, 0.1], [1.3, 0.1]]),
  (g, m, n, e) => linien(g, m, n, e, [[-1.2, 0], [0, -1.1], [1.2, 0]], [[-0.8, -0.2], [-0.8, 1], [0.8, 1], [0.8, -0.2]]),
  (g, m, n, e) => { g.moveTo(m + e, n); g.arc(m, n, e, 0, PI2); linien(g, m, n, e, [[0.4, -0.45], [-0.1, -0.5], [-0.35, 0], [-0.1, 0.5], [0.4, 0.45]], [[-0.6, -0.12], [0.15, -0.12]], [[-0.6, 0.15], [0.15, 0.15]]); },
  (g, m, n, e) => linien(g, m, n, e, [[-0.65, -1.2], [0.65, -1.2], [0.65, 1.2], [-0.65, 1.2], [-0.65, -1.2]], [[-0.15, 0.85], [0.15, 0.85]]),
  (g, m, n, e) => linien(g, m, n, e, [[-0.9, 0.1], [-0.25, 0.75], [1, -0.8]]),
];

/* ---- 269 Rahmen gesprengt ------------------------------------------------ */
const p30Rahmen = {
  n: 270,
  baue(svg) {
    const id = "p30i-r", R = this.R = { x: 210, y: 150, b: 760, h: 520 }, BODEN = this.BODEN = 850;
    svg.innerHTML = grund(id, `${NATUR.platte(40, 1880, BODEN + 105, { tiefe: 170 })}
      <defs><clipPath id="p30i-c"><path/></clipPath></defs><g></g><g clip-path="url(#p30i-c)"><g></g></g><g></g><g></g><g></g><g></g>`);
    this.clip = svg.querySelector("clipPath path"); const g = [...svg.querySelectorAll("svg > g")]; [this.schatten, , this.kante, this.rahmen, this.fig, this.gast] = g; const L = g[1].firstChild;
    // Landschaft: läuft im Gemälde los und reicht bis an den rechten Bildrand
    const baum = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,0V-70"${linie(14)}/><path d="M0,-2V-70" stroke="${WEISS}" stroke-width="6"/><circle cy="-120" r="62" fill="${WEISS}"${linie(5)}/><path d="M-34,-140A40,40 0 0 1 -4,-162M18,-92A40,40 0 0 0 38,-112"${linie(4)} fill="none"/></g>`;
    L.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><circle cx="420" cy="250" r="46" fill="${WEISS}"${linie(5)}/>
      <path d="M100,470L330,340L520,430L760,300L1010,440L1260,330L1500,450L1740,340L2000,460V1100H100Z" fill="url(#${id})"${linie(5)}/><path d="M100,560C330,470 520,560 760,510S1160,470 1420,540S1800,500 2000,560V1100H100Z" fill="${WEISS}"${linie(5)}/>
      <path d="M300,1100C420,880 330,700 470,600C540,560 620,560 640,540" fill="none"${linie(4)}/><path d="M560,1100C640,900 500,720 560,640C600,590 660,570 668,540" fill="none"${linie(4)}/>
      <path d="M100,700C500,640 900,720 1200,690S1700,720 2000,690V1100H100Z" fill="${PAPIER}"${linie(4)}/><path d="M210,646C420,622 640,632 980,650C1300,664 1650,640 2000,668" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="24 16"/>
      ${baum(262, 560, 0.7)}${baum(880, 540, 0.8)}${baum(1130, 640, 1.15)}${baum(1770, 660, 1.35)}<g class="gras"></g>`;
    let d = ""; for (let i = 0; i < 90; i++) { const x = 230 + 1660 * zufall(i), y = 740 + 280 * zufall(i + 100); d += `M${r1(x)},${r1(y)}l-6,-17m6,17l2,-22m-2,22l10,-15`; } L.lastElementChild.innerHTML = strich(d, 3.5);
    this.gx = 1560; const G = 3.02, K = G * .62;
    // Wer steigt aus dem Bild: geht im Gemälde, springt über den Rahmen, zieht die Landschaft am Zipfel nach und breitet die Arme aus
    this.klein = person({ wer: "lang-mittelscheitel", g: K, x: 440, y: 640, blick: 90, strich: 4, wege: [{ ab: 3, geh: 800, takt: 9, schritt: 27 }], haltung: [[66, 6, { seh: [1.5, 0], brauen: "hoch", mund: "klein" }]] });
    this.gross = person({ wer: "lang-mittelscheitel", g: G, x: 1030, y: 930, blick: 90, wege: [{ ab: 102, geh: 1330, takt: 14, schritt: 20 }, { ab: 174, dreh: 0, n: 12 }], haltung: [
      [99, 8, (f, p) => ({ lehne: 13 + 2 * Math.sin(f * .3), mund: "gepresst", brauen: "aerger", arme: [{ zu: [p.x - 80, 742 + 5 * Math.sin(f * .3)], hand: "faust" }, null] })],
      [164, 7, { arme: [null, null] }],
      [174, 8, { lehne: 0, mund: "laecheln", brauen: "", arme: [{ winkel: [12, 14] }, { winkel: [12, 14] }] }],
      [184, 10, f => ({ augen: "froh", mund: "lachen", arme: [{ winkel: [66 + 4 * Math.sin(f * .16), 22], hand: "offen" }, { winkel: [66 + 4 * Math.sin(f * .16 + .6), 22], hand: "offen" }] })]] });
    this.zuschau = person({ wer: "grosse-brille", g: G, x: this.gx, y: 960, blick: 270, saat: 6, wege: [{ ab: 86, dreh: 315, n: 12 }], haltung: [
      [0, 1, f => ({ kopf: { neig: 1.5 * Math.sin(f * .08) } })], [84, 8, { augen: "gross", brauen: "hoch", mund: "o", lehne: 5, kopf: { neig: -3 } }],
      [97, 8, { arme: [{ winkel: [34, 100], hand: "offen" }, { winkel: [34, 100], hand: "offen" }] }],
      [150, 12, { lehne: 0, mund: "staunen", arme: [{ winkel: [10, 12] }, { winkel: [10, 12] }] }],
      [196, 10, f => ({ augen: "froh", brauen: "", mund: "lachen", kopf: { neig: 3 * Math.sin(f * .14) }, arme: [{ zu: [this.gx - 10, 960 - 47 * G], hand: "locker" }, { zu: [this.gx + 12, 960 - 44 * G], hand: "locker" }] })]] });
  },
  zeige(f) {
    const { x, y, b, h } = this.R, zurueck = f >= 256, G = 3.02;
    // Im Gemälde nach rechts, mit einem Satz über den Rahmen auf den Boden, dann ziehen
    let q_; const u = (f - 74) / 28;
    if (zurueck || f < 74) q_ = this.klein(zurueck ? 0 : f);
    else if (f < 102) { const v = Math.min(Math.max((u - .34) / .4, 0), 1), g = mische(G * .62, G, v); q_ = { ...this.klein(74), ...MENSCH.sprung(u, 20, { x: 800, y: mische(640, 930, v * v), g, blick: 90, weit: 230 }), g, strich: mische(4, 5, v), mund: v > 0 && v < 1 ? "o" : "gepresst" }; if (u > .8) q_ = MENSCH.misch(q_, { ...this.gross(102) }, (u - .8) / .2); }
    else q_ = this.gross(f);
    const zieh = zurueck ? 0 : Math.min(Math.max((q_.x - 1030) / 300, 0), 1) * (f >= 102 ? 1 : 0), fx = f < 102 ? 1030 : q_.x; setze(this.fig, mal(q_));
    // Die Landschaft kommt mit: Ausschnitt ist der Rahmen, dazu ein Tuch bis hinter die Figur, zuletzt das halbe Bild
    const v = zurueck ? 0 : zieh, w = weg(f, 172, 26) * (zurueck ? 0 : 1); let d = `M${x},${y}H${x + b}V${y + h}H${x}Z`;
    if (v > 0) {
      // Bruchkante am Rahmen: steigt erst zum Schluss bis an die Bildränder; davor hängt das Tuch zwischen Rahmen und Hand
      const X1 = fx - 74, ende = mische(X1, W + 60, w), oben = mische(610, -60, w), unten = mische(940, H + 60, w), ro = x + b * 0.7, ru = x + b * 0.66, p = [], zack = (xx, y0, y1, k) => { for (let i = 0; i <= 5; i++) p.push([xx + (i % 5 ? (i % 2 ? 26 : -22) * w : 0) + 6 * (zufall(i + k) - 0.5), mische(y0, y1, i / 5)]); };
      zack(ro, y, mische(y, -60, w), 1); if (w < 1) p.push([x + b, mische(y, -60, w)]);
      const N = 8; for (let i = 1; i <= N; i++) { const u = i / N; p.push([mische(x + b, ende, u), mische(mische(y, -60, w), oben, u) + (26 * Math.sin(Math.PI * u) + 9 * Math.sin(i * 1.7 + f * 0.25)) * (1 - w)]); }
      for (let i = 1; i <= 4; i++) p.push([ende + 12 * Math.sin(i * 1.9 + f * 0.25) * (1 - w), mische(oben, unten, i / 4)]);
      for (let i = N; i >= 0; i--) { const u = i / N; p.push([mische(x + b, ende, u), mische(mische(y + h, H + 60, w), unten, Math.pow(u, 0.7)) + 7 * Math.sin(i * 1.5 + f * 0.25) * (1 - w) * Math.sin(Math.PI * u)]); }
      zack(ru, mische(y + h, H + 60, w), y + h, 9);
      const dd = "M" + ecken(p) + "Z"; d += dd;
      // die Naht im Gemälde selbst bleibt ohne Linie
      const n1 = p.length, offen = "M" + ecken(p.slice(0, n1)); setze(this.kante, `<path d="${offen}" fill="none"${linie(6)}/>`);
    } else setze(this.kante, "");
    this.clip.setAttribute("d", d);
    // Rahmen: links bleibt er stehen, rechts bricht er auf und fällt
    const br = zurueck ? 0 : anteil(f, 80, 26), id = "p30i-r", leiste = (p, k) => vieleck(p, k ? WEISS : `url(#${id})`, 6), r = 46;
    let q = leiste([[x - r, y - r], [x + b * 0.72, y - r], [x + b * 0.7, y], [x, y]], 1) + leiste([[x - r, y - r], [x, y], [x, y + h], [x - r, y + h + r]], 0) + leiste([[x - r, y + h + r], [x, y + h], [x + b * 0.66, y + h], [x + b * 0.69, y + h + r]], 1);
    const st = [[[[x + b * 0.72, y - r], [x + b + r, y - r], [x + b, y], [x + b * 0.7, y]], 1, 1430, 560, 160], [[[x + b, y], [x + b + r, y - r], [x + b + r, y + h * 0.5], [x + b, y + h * 0.46]], 0, 560, 300, 250], [[[x + b, y + h * 0.46], [x + b + r, y + h * 0.5], [x + b + r, y + h + r], [x + b, y + h]], 0, 200, -90, 95], [[[x + b * 0.66, y + h], [x + b, y + h], [x + b + r, y + h + r], [x + b * 0.69, y + h + r]], 1, -120, -40, -20]];
    st.forEach(([p, k, , , dr], i) => { const m = [p.reduce((s, c) => s + c[0], 0) / 4, p.reduce((s, c) => s + c[1], 0) / 4], ziel = [[700, 930], [985, 960], [840, 985], [560, 965]][i], u = br * br; q += `<g transform="translate(${r1((ziel[0] - m[0]) * br)} ${r1((ziel[1] - m[1]) * u - 110 * Math.sin(Math.PI * br))}) rotate(${r1([-186, 74, 262, 9][i] * br)} ${r1(m[0])} ${r1(m[1])})">${leiste(p, k)}</g>`; });
    // bis zum Bruch vier ganze Leisten auf Gehrung, die Bruchlinien erscheinen erst mit dem Schritt hinaus
    if (br <= 0) q = leiste([[x - r, y - r], [x + b + r, y - r], [x + b, y], [x, y]], 1) + leiste([[x - r, y - r], [x, y], [x, y + h], [x - r, y + h + r]], 0) + leiste([[x + b, y], [x + b + r, y - r], [x + b + r, y + h + r], [x + b, y + h]], 0) + leiste([[x - r, y + h + r], [x, y + h], [x + b, y + h], [x + b + r, y + h + r]], 1);
    setze(this.rahmen, q);
    // Wer zuschaut, staunt und steht am Ende selbst in der Landschaft
    setze(this.gast, mal(this.zuschau(zurueck ? 0 : f)));
  }
};

/* ---- 727 Das Haus hängt noch am Kran --------------------------------------
   Ein fertiges Haus schwebt über seinem Grundstück, die Fußmatte liegt schon. Unten sucht jemand in den Taschen nach dem Schlüssel. */
const p30Haus = {
  n: 252,
  baue(svg) {
    const B = this.B = 880, id = "p30h-r"; svg.innerHTML = grund(id, NATUR.platte(90, 1830, B, { tiefe: 110, dicke: 22 }) + "<g></g><g></g><g></g>"); const g = [...svg.children].slice(-3); [this.platz, this.haus, this.fig] = g;
    // Grundstück: Umriss des Hauses, Fußmatte, Briefkasten, ein Weg
    this.platz.innerHTML = `<path d="M1010,${B - 34}H1560L1600,${B - 4}H970Z" fill="url(#${id})"${linie(3.5)} stroke-dasharray="22 14"/>` + vieleck([[1212, B + 4], [1352, B + 4], [1366, B + 26], [1198, B + 26]], INK, 3.5) + rechteck(1668, B - 150, 14, 150, WEISS, 5) + rechteck(1630, B - 226, 92, 78, WEISS, 5) + strich(`M1650,${B - 196}h52`, 8);
    // Haus von vorn, Unterkante bei (0, 0); die Tür trägt das Grün nicht, das trägt der Schlüssel
    const fen = (x, y) => rechteck(x, y, 92, 86, PAPIER, 5) + strich(`M${x + 46},${y}v86M${x},${y + 43}h92`, 3.5) + rechteck(x - 8, y + 86, 108, 14, WEISS, 4);
    this.bild = rechteck(150, -470, 50, 110, WEISS, 5) + rechteck(-250, -290, 500, 290, WEISS, 7) + vieleck([[-300, -286], [0, -470], [300, -286]], INK, 7) + fen(-206, -216) + fen(114, -216) + rechteck(-56, -190, 112, 190, WEISS, 6) + `<circle cx="34" cy="-92" r="8" fill="${INK}"/>` + strich("M-34,-160h68v52h-68Z", 3.5) + rechteck(-262, -14, 524, 20, `url(#${id})`, 5) + strich("M0,-470V-486", 10);
    this.wer = person({ wer: "lang-mittelscheitel", g: 4.3, x: 190, y: B, blick: 90, saat: 3, wege: [{ ab: 4, geh: 690, blick: 90, takt: 9, schritt: 19 }], haltung: [
      [74, 10, { kopf: { neig: -14 }, seh: [0.6, -0.8], augen: "gross", brauen: "hoch", mund: "klein" }],
      [104, 12, { kopf: { neig: 14 }, seh: [0.5, 0.8], augen: undefined, brauen: "keine", mund: "gepresst" }],
      [182, 12, { kopf: { neig: -12 }, seh: [0.6, -0.7], mund: "froh", lehne: 5 }]] });
  },
  tasche: (x, y, w, voll) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">` + strich("M-26,34Q-26,0 0,0Q26,0 26,34", 6) + (voll ? strich("M-22,34L-34,-20M-22,34L-20,-26M-22,34L-46,-6", 5) + `<path d="M12,34C4,14 14,-6 34,-14C44,6 38,24 30,34Z" fill="${WEISS}"${linie(4)}/>` : "") + vieleck([[-54, 32], [54, 32], [46, 150], [-46, 150]], WEISS, 5) + strich("M-50,60H50", 3.5) + "</g>",
  zeige(f) {
    // Das Haus pendelt aus und senkt sich nur ein kleines Stück
    const w = 3.4 * Math.sin(f * 0.085) * (1 - 0.55 * weich(f, 60, 150)), hx = 1285, y = 566 + 26 * weich(f, 20, 200), oben = y - 486;
    setze(this.haus, `<g transform="rotate(${r1(w)} ${hx} -900)">` + strich(`M${hx - 14},-300V${oben - 96}M${hx + 14},-300V${oben - 96}`, 5) + rechteck(hx - 48, oben - 100, 96, 64, INK, 6) + `<path d="M${hx},${oben - 38}v18a22,22 0 1 1 -22,22" fill="none"${linie(13)}/>` + strich(`M${hx},${oben + 18}L${hx - 236},${y - 330}M${hx},${oben + 18}L${hx + 236},${y - 330}`, 6) + `<g transform="translate(${hx} ${y})">${this.bild}</g></g>`);
    // Eine Tasche an der fernen Hand, eine in der Ellenbeuge; die nahe Hand wühlt und zieht den Schlüssel heraus
    let p = this.wer(f); const wuehlt = weich(f, 102, 14), zieht = weich(f, 158, 12), hebt = weich(f, 178, 18), x = p.x, B = this.B, G = 4.3, pend = p.unterwegs ? 7 * Math.sin(f * 0.35) : 3 * Math.exp(-Math.max(f - 74, 0) / 14) * Math.sin(f * 0.35);
    const t0 = [x + 96, B - 232], tiefe = 34 + 16 * Math.sin(f * 0.62) * (f > 114 && f < 156 ? 1 : 0), ins = [t0[0] + 8 + 14 * Math.sin(f * 0.41) * (f > 114 && f < 156 ? 1 : 0), t0[1] + tiefe], raus = [x + 100, B - 330], rauf = [x + 146, B - 424];
    const ruht = { winkel: [8 + pend, 8], hand: "faust" }, faust = f < 158 ? { von: ruht, nach: { zu: ins, hand: "faust" }, t: wuehlt } : { zu: [mische(mische(ins[0], raus[0], zieht), rauf[0], hebt), mische(mische(ins[1], raus[1], zieht), rauf[1], hebt)], hand: "faust" };
    p = { ...p, arme: [faust, { von: { winkel: [14 - pend, 10], hand: "faust" }, nach: { zu: t0, hand: "faust" }, t: weich(f, 92, 14) }] };
    const s = MENSCH.stelle({ ...p, ding: "@@" }), [nah, fern] = s.haende, taschen = this.tasche(fern[0], fern[1], 0.6 * pend, true), nahe = 1 - weich(f, 92, 12);
    // die zweite Tasche steht ab, sobald gesucht wird
    const ab = weich(f, 80, 14), zwei = this.tasche(mische(nah[0], x - 86, f < 80 ? 0 : 1), mische(nah[1], B - 150, f < 80 ? 0 : ab), f < 80 ? pend : 0, false);
    const schl = f >= 158 ? `<g transform="translate(${r1(nah[0])} ${r1(nah[1])}) rotate(${r1(mische(70, 6, hebt) + 8 * feder(f, 200, 0.6, 9))})"><circle cx="0" cy="-32" r="17" fill="${GRUEN}"${linie(5)}/><circle cx="0" cy="-32" r="5" fill="${WEISS}"${linie(3)}/><path d="M-6,-50V-104H6V-50Z M6,-100h16v12h-16M6,-80h12v10h-12" fill="${GRUEN}"${linie(4)}/></g>` : "";
    setze(this.fig, (f >= 80 ? zwei : "") + MENSCH.zeichne({ ...p, ding: taschen + schl }) + (f < 80 ? zwei : ""));
  }
};

/* ---- 728 Umweg aus Gewohnheit ---------------------------------------------
   Drei Umleitungsschilder werden abgebaut. Der erste Wagen fährt trotzdem den Bogen, der zweite geradeaus. */
const p30Umweg = {
  n: 332, S: 3,
  baue(svg) {
    const s = this.S, id = "p30u-r"; this.O = [816, 178]; this.id = id;
    // Der Umweg ist ein Bogen vor der geraden Straße; beide Bänder verschmelzen
    const L = this.L = r => 4.1 + 3.1 * Math.pow(Math.sin(Math.PI * klemm((r - 2.6) / 8.6)), 2), band = (ort, w) => { const l = [], q = []; for (let r = -9; r <= 20; r += 0.16) { const a = ort(r), b = ort(r + 0.02), n = Math.hypot(0.02, b - a), x = (b - a) / n, y = 0.02 / n; l.push([r + x * w, a - y * w]); q.unshift([r - x * w, a + y * w]); } return [...l, ...q].map(([r, m]) => [r, m]); };
    const beide = (w, c) => flaeche(band(() => 4.1, w), s, c, 0) + flaeche(band(L, w), s, c, 0);
    const baum = (r, l, k) => `<g transform="${ort(r, l, 0, s)} scale(${k})"><path d="M-7,0V-60H7V0Z" fill="${INK}"${linie(5)}/><circle cy="-108" r="60" fill="${WEISS}"${linie(5 / k)}/><path d="M-34,-126A40,40 0 0 1 -4,-148"${linie(3.5 / k)} fill="none" stroke-linecap="round"/></g>`;
    svg.innerHTML = grund(id, `<g transform="translate(${this.O})">${kasten(-9, 0, -12, 29, 9, 12, s, `url(#${id})`, PAPIER, WEISS, 5)}${beide(0.74, INK)}${beide(0.695, WEISS)}${strich([-7.1, -6, -4.9, -3.8, -2.7, -1.6, -0.5, 0.6, 1.7, 12, 13.1, 14.2, 15.3, 16.4].map(r => `M${ecken([ipw(r, 4.1, 0, s)])}L${ecken([ipw(r + 0.55, 4.1, 0, s)])}`).join(""), 4)}${baum(2.4, 1.6, 0.9)}${baum(8.6, 1.3, 1)}${baum(12.6, 7.2, 0.85)}<g></g><g></g></g>`);
    const w = svg.lastElementChild; [this.spur, this.schicht] = [...w.children].slice(-2);
    this.r0 = [4.6, 6.6, 8.6]; const P = r => ipw(r, 5.05, 0, s); this.P = P;
    // Wer abbaut, geht vor den Schildern entlang und nimmt eins nach dem anderen unter den Arm
    const HALT = this.HALT = [18, 52, 86], ziel = P(12.6), hinten = ipw(12.6, 2.6, 0, s);
    this.wer = person({ wer: "bauhelm", g: 2.1, x: P(3.6)[0], y: P(3.6)[1], blick: 45, saat: 2, strich: 4.5, wege: [{ ab: 1, geh: P(4.3), blick: 45, takt: 7, schritt: 22 }, { ab: 30, geh: P(6.3), blick: 45, takt: 7, schritt: 24 }, { ab: 64, geh: P(8.3), blick: 45, takt: 7, schritt: 24 }, { ab: 98, geh: ziel, blick: 45, takt: 6, schritt: 28 }, { ab: 136, geh: hinten, blick: 135, takt: 6, schritt: 26 }, { ab: 168, dreh: 300, n: 12 }] , haltung: [[190, 10, { augen: "gross", brauen: "hoch", mund: "klein" }], [236, 12, { augen: undefined, brauen: "keine", mund: "ruhig" }], [286, 10, { mund: "froh" }]] });
  },
  /* Schild mit Pfeil im Bogen; Fuß bei (0, 0) */
  schild: () => rechteck(-5, -76, 10, 76, WEISS, 4) + rechteck(-44, -140, 88, 66, WEISS, 5) + strich("M-24,-92V-108Q-24,-120 -12,-120H22M10,-132L23,-120L10,-108", 6),
  /* Wagen in der Isometrie, Mitte bei (r, l), beliebig gedreht: sichtbar sind Flächen, deren Normale zum Betrachter zeigt */
  wagen(r, l, w) {
    const s = this.S, c = Math.cos(w), d = Math.sin(w), Z = (u, v, z) => ipw(r + u * c - v * d, l + u * d + v * c, z, s), sicht = (nu, nv) => nu * c - nv * d + nu * d + nv * c > 0.02;
    const block = (u0, u1, v0, v1, z0, z1, ein, f1, f2) => { const D = [[u0 + ein, v0 + ein * 0.4], [u1 - ein, v0 + ein * 0.4], [u1 - ein, v1 - ein * 0.4], [u0 + ein, v1 - ein * 0.4]], U = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], N = [[0, -1], [1, 0], [0, 1], [-1, 0]]; let g = ""; N.forEach((n, i) => { if (sicht(...n)) { const j = (i + 1) % 4; g += vieleck([Z(...U[i], z0), Z(...U[j], z0), Z(...D[j], z1), Z(...D[i], z1)], i % 2 ? f2 : f1, 5); } }); return g + vieleck(D.map(q => Z(...q, z1)), WEISS, 5); };
    const scheiben = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([nu, nv]) => { if (!sicht(nu, nv)) return ""; const q = (a, z) => { const e = (z - 21) / 16 * 0.24; return nv ? Z(a, nv * (0.46 - e * 0.4), z) : Z(nu * (0.62 - e) - 0.12, a, z); }; return nv ? vieleck([q(-0.56, 23.5), q(-0.16, 23.5), q(-0.16, 33.5), q(-0.44, 33.5)], PAPIER, 3.5) + vieleck([q(-0.06, 23.5), q(0.34, 23.5), q(0.22, 33.5), q(-0.06, 33.5)], PAPIER, 3.5) : vieleck([q(-0.36, 23.5), q(0.36, 23.5), q(0.3, 33.5), q(-0.3, 33.5)], PAPIER, 3.5); }).join("");
    const rad = [-1, 1].filter(v => sicht(0, v)).map(v => [-0.66, 0.66].map(u => { const p = (R, x) => vieleck([...Array(16)].map((_, i) => { const a = i * PI2 / 16; return Z(u + Math.cos(a) * R, v * (0.54 + x), 5.4 + Math.sin(a) * R * 26.8); }), x ? WEISS : INK, 3); return p(0.25, 0) + p(0.1, 0.001); }).join("")).join("");
    const licht = [1, -1].filter(n => sicht(n, 0)).map(n => [-0.34, 0.34].map(v => vieleck([Z(n * 1.12, v - 0.1, 11), Z(n * 1.12, v + 0.1, 11), Z(n * 1.12, v + 0.1, 16), Z(n * 1.12, v - 0.1, 16)], n > 0 ? WEISS : INK, 3)).join("")).join("");
    return block(-1.12, 1.12, -0.54, 0.54, 5, 21, 0, GRUEN, GRUEN).replace(new RegExp(`fill="${WEISS}"`), `fill="${GRUEN}"`) + licht + block(-0.74, 0.5, -0.46, 0.46, 21, 37, 0.24, WEISS, WEISS) + scheiben + rad;
  },
  zeige(f) {
    const s = this.S, P = this.P, p = this.wer(f), T = [27, 61, 95], o = [], n = T.filter(t => f >= t).length;
    // stehende Schilder, das nächste wippt beim Herausziehen
    this.r0.forEach((r, i) => { if (f >= T[i]) return; const z = f > T[i] - 9 ? 10 * Math.sin(Math.PI * (f - T[i] + 9) / 18) : 0, q = ipw(r, 4.1, 0, s); o.push([r + 4.1, `<g transform="translate(${r1(q[0])} ${r1(q[1] - z)}) rotate(${z ? r1(3 * Math.sin(f * 1.7)) : 0})">${this.schild()}</g>`]); });
    // Wer abbaut: die abgebauten Schilder klemmen unter dem Arm
    const greift = T.some(t => f > t - 10 && f < t + 2), t0 = (p.y / (12 * s) + p.x / (24 * s)) / 2, t1 = (p.y / (12 * s) - p.x / (24 * s)) / 2, trag = n ? `<g transform="translate(${r1(p.x)} ${r1(p.y - 62)}) rotate(-72)">${[...Array(n)].map((_, i) => `<g transform="translate(${i * 9} ${60 + i * 7}) scale(.9)">${this.schild()}</g>`).join("")}</g>` : "";
    const q = MENSCH.zeichne({ ...p, arme: [greift ? { winkel: [58, 24], hand: "faust" } : p.arme[0], n ? { winkel: [22, 74], hand: "faust" } : p.arme[1]], ...(n ? { ding: trag } : {}) }); o.push([t0 + t1 + 0.3, q]);
    // Wagen: erster Durchgang im Bogen, zweiter geradeaus; hinter ihm bleibt die Spur stehen
    const fahrt = (a, n_) => mische(-9.4, 20.6, anteil(f, a, n_)), AUTO = [[112, 120, true], [240, 76, false]]; let spur = "";
    AUTO.forEach(([a, n_, bogen]) => { if (f < a) return; const r = fahrt(a, n_), l = x => bogen ? this.L(x) : 4.1, pts = []; for (let x = -8.6; x <= Math.min(r - 0.8, 19.8); x += 0.2) pts.push(ipw(x, l(x) + (bogen ? 0 : 0), 0, s)); if (pts.length > 1) spur += `<path d="M${pts.map(x => ecken([x])).join("L")}" fill="none"${linie(4)} stroke-dasharray="${bogen ? "13 12" : "none"}"/>`; if (r < 20.5) o.push([r + l(r), this.wagen(r, l(r), Math.atan2(l(r + 0.05) - l(r - 0.05), 0.1))]); });
    setze(this.spur, spur); setze(this.schicht, o.sort((a, b) => a[0] - b[0]).map(x => x[1]).join(""));
  }
};
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
/* ---- 731 Gesticktes Band -----------------------------------------------------
   Sechs Stationen im Kreuzstich. lauf: das Band zieht vorbei. naht: Die Nadel näht das Ende an den Anfang. ring: Das Band dreht sich, und mit jeder Runde
   werden die Stiche feiner; der Wechsel geschieht dort, wo das Band hinten herum kommt. */
const p30Band = {
  n: 300, varianten: { lauf: "Sechs Stationen ziehen vorbei", naht: "Die Nadel näht das Ende an den Anfang", ring: "Als Ring, mit jeder Runde feiner" },
  TEXTE: { stationen: ["ZWECK", "WIRKUNGSLOGIK", "ZIELE", "INDIKATOREN", "PLAN", "BERICHT"] },
  /* Zeichen als Fläche über x und y von -1 bis 1: 0 leer, 1 Tinte, 2 Grün */
  zeichen: [
    (x, y) => { const r = Math.hypot(x, y); return r < 0.24 ? 2 : r > 0.42 && r < 0.62 || r > 0.8 && r < 0.98 ? 1 : 0; },
    (x, y) => Math.max(Math.abs(x + 0.68), Math.abs(y)) < 0.3 || Math.hypot(x - 0.66, y) < 0.34 || Math.abs(y) < 0.1 && x > -0.34 && x < 0.05 || x > -0.05 && x < 0.28 && Math.abs(y) < (0.28 - x) * 0.95 ? 1 : 0,
    (x, y) => Math.abs(x + 0.55) < 0.1 && Math.abs(y) < 0.95 || x >= -0.45 && Math.abs(y + 0.42) < 0.48 * (1 - (x + 0.45) / 1.25) ? 1 : 0,
    (x, y) => Math.abs(y - 0.88) < 0.1 || y < 0.8 && [[-0.7, 0.35], [-0.23, 0], [0.24, -0.4], [0.71, -0.85]].some(([a, h]) => Math.abs(x - a) < 0.17 && y > h) ? 1 : 0,
    (x, y) => { const m = Math.max(Math.abs(x), Math.abs(y)); return m < 0.95 && (m > 0.77 || y < -0.45 || Math.abs(y - 0.18) < 0.09 || Math.abs(x - 0.27) < 0.09 || Math.abs(x + 0.27) < 0.09) ? 1 : 0; },
    (x, y) => { const m = Math.max(Math.abs(x) / 0.72, Math.abs(y)); return m < 0.97 && (m > 0.8 || Math.abs(x) < 0.42 && [-0.45, -0.08, 0.29].some(v => Math.abs(y - v) < 0.1)) ? 1 : 0; }],
  /* Stiche eines Zeichens: n Kreuze je Seite, dazu die Farbe */
  stiche(k, n) { const o = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1, c = this.zeichen[k](x, y); if (c) o.push([x, y, c]); } return o; },
  /* Flaches Stück mit einer Station, Mitte bei (0, 0) */
  stueck(k, gruen = true) {
    const n = 14, g = 112, s = g / n * 0.8, x = [["", INK, 5.5], ["", GRUEN, 5.5]]; let unter = ""; for (const [a, b, c] of this.stiche(k, n)) { const d = `M${r1(a * g - s)},${r1(b * g - 48 - s)}l${r1(2 * s)},${r1(2 * s)}m0,${r1(-2 * s)}l${r1(-2 * s)},${r1(2 * s)}`; if (c === 2 && gruen) { x[1][0] += d; } else x[0][0] += d; }
    if (x[1][0]) unter = `<path d="${x[1][0]}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`;
    return unter + x.map(([d, c, w]) => d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>` : "").join("") + wort(this.TEXTE.stationen[k], 0, 124, 42);
  },
  // Borten oben und unten: Zickzack aus Kreuzen, von a bis b
  borte(a, b) { let d = ""; for (let i = Math.ceil(a / 20); i * 20 < b; i++) { const z = [0, 1, 2, 1][((i % 4) + 4) % 4] * 13; for (const y of [-188 + z, 188 - z]) d += `M${i * 20 - 6},${y - 6}l12,12m0,-12l-12,12`; } return strich(d, 4.2); },
  tuch: (a, b, id) => rechteck(a, -214, b - a, 428, WEISS, 6) + `<path d="M${a},-198H${b}M${a},198H${b}" fill="none"${linie(3.5)}/>`,
  baue(svg, v) {
    this.v = v === "naht" || v === "ring" ? v : "lauf"; svg.innerHTML = grund("p30b-r", "<g></g><g></g>"); [this.band, this.oben] = [...svg.children].slice(-2); const Y = this.Y = 500;
    if (this.v === "lauf") { this.STEP = 500; const E = 5 * 500; this.band.innerHTML = this.tuch(-900, E + 900, "p30b-r") + this.borte(-900, E + 900) + [0, 1, 2, 3, 4, 5].map(k => `<g transform="translate(${k * 500} 0)">${this.stueck(k)}</g>`).join("") + [-1, 0, 1, 2, 3, 4, 5].map(k => strich([-60, -20, 20, 60].map(y => `M${k * 500 + 238},${y - 12}l24,24m0,-24l-24,24`).join(""), 5.5)).join(""); }
    if (this.v === "naht") { this.band.innerHTML = `<g>${this.tuch(-1100, 0)}${this.borte(-1090, -14)}<g transform="translate(-430 0)">${this.stueck(5)}</g></g><g>${this.tuch(0, 1100)}${this.borte(14, 1090)}<g transform="translate(430 0)">${this.stueck(0, false)}</g></g>`; [this.ende, this.anfang] = this.band.children; }
    if (this.v === "ring") this.fein = [10, 16, 26].map(n => this.zeichen.map((_, k) => this.stiche(k, n)));
  },
  naht(f) {
    const zu = weich(f, 14, 30), X = 960, Y = this.Y, lu = 150 * (1 - zu); schiebe(this.ende, X - lu, Y); schiebe(this.anfang, X + lu, Y);
    // Neun Stiche quer über die Naht, die Nadel führt den Faden von Loch zu Loch
    const N = 8, AB = 52, T = 21, loch = i => [X + (i % 2 ? 40 : -40), Y - 168 + i * 21], stand = Math.min(Math.max((f - AB) / T, 0), 2 * N), i = Math.min(Math.floor(stand * 2), 2 * N - 1), u0 = Math.min(stand * 2 - i, 1), u = MENSCH.weich(u0), A = loch(i), C = loch(i + 1), fertig = f >= AB + N * T;
    let faden = ""; const L = []; for (let k = 0; k <= Math.min(i, 2 * N); k++) if (f >= AB) L.push(loch(k)); if (fertig) L.push(loch(2 * N));
    const ruht = weich(f, AB + N * T, 34), hub = 30 * Math.sin(Math.PI * u0), spitze0 = f < AB ? [mische(1500, A[0], weich(f, 20, 30)), mische(150, A[1], weich(f, 20, 30))] : [mische(A[0], C[0], u), mische(A[1], C[1], u) - hub], spitze = [mische(spitze0[0], 1262, ruht), mische(spitze0[1], 836, ruht)], w = mische(f < AB ? 38 : 38 + 10 * Math.sin(Math.PI * stand), 12, ruht), a = w * Math.PI / 180, oehr = [spitze[0] + 300 * Math.cos(a), spitze[1] - 300 * Math.sin(a)];
    if (L.length > 1) { const d = "M" + ecken(L).replace(/ /g, "L"); faden = strich(d, 17) + `<path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`; }
    const von = L.length ? L[L.length - 1] : [oehr[0] + 260, -60], bogen = `M${ecken([von])}C${r1(von[0] + 60)},${r1(von[1] + (L.length ? 90 : 120))} ${r1(oehr[0] + 130)},${r1(oehr[1] + 120)} ${ecken([oehr])}`, lose = `<path d="${bogen}" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="${bogen}" fill="none" stroke="${GRUEN}" stroke-width="6" stroke-linecap="round"/>`;
    const nadel = `<g transform="translate(${r1(spitze[0])} ${r1(spitze[1])}) rotate(${r1(-w)})"><path d="M0,0L60,-9H290Q322,-9 322,0Q322,9 290,9H60Z" fill="${WEISS}"${linie(5)} stroke-linejoin="round"/><path d="M270,0h34"${linie(7)} stroke-linecap="round"/></g>`;
    setze(this.oben, faden + (fertig ? nadel + lose : lose + nadel));
  },
  ring(f) {
    const cx = 960, cy = 330, R = 690, r = 96, h = 372, voll = 300 * Math.PI / 180 + 2 * PI2, dreh = voll * (f / 288 < 0.86 ? f / 288 * 1.075 : 0.9245 + (1 - 0.9245) * (1 - (1 - Math.min((f / 288 - 0.86) / 0.14, 1)) ** 2)), P = (a, v) => [cx - R * Math.cos(a), cy + r * Math.sin(a) + v];
    const [L, R_] = [P(0, 0), P(Math.PI, 0)].map(q => ecken([q])), unten = `V${cy + h}A${R},${r} 0 0 `, zurueck = ecken([P(0, h)]), innen = `M${L}A${R},${r} 0 0 1 ${R_}${unten}0 ${zurueck}Z`, aussen = `M${L}A${R},${r} 0 0 0 ${R_}${unten}1 ${zurueck}Z`;
    const farben = [[INK, ["", "", ""]], [GRUEN, ["", "", ""]]], kreuz_ = (a, v, s, stufe, c) => { const q = Math.sin(a); if (q < 0.04) return; const [x, y] = P(a, v), dx = s * q, k = r / R * Math.cos(a) * s; farben[c === 2 ? 1 : 0][1][stufe] += `M${r1(x - dx)},${r1(y - s - k)}L${r1(x + dx)},${r1(y + s + k)}M${r1(x + dx)},${r1(y - s + k)}L${r1(x - dx)},${r1(y + s - k)}`; };
    // a ist der gelaufene Winkel; je volle Runde eine Stufe feiner. Vorn liegt, was modulo einer Runde unter 180 Grad steht
    const stufe = a => Math.min(Math.max(Math.floor(a / PI2), 0), 2), rest = a => ((a % PI2) + PI2) % PI2, g = 128;
    for (let k = 0; k < 6; k++) { const m = -k * PI2 / 6 + Math.PI * 0.62 + dreh, t = stufe(m); if (rest(m + 0.3) < Math.PI + 0.6) { const n = [10, 16, 26][t]; for (const [x, y, c] of this.fein[t][k]) { const a = rest(m + Math.asin(x * g / R)); if (a < Math.PI) kreuz_(a, h / 2 + y * g, g / n * 0.78, t, c); } }
      for (let q = 0; q < 3; q++) { const n = [10, 18, 30][q], w = PI2 / 6 / n; for (let i = 0; i < n; i++) { const b = m - PI2 / 12 + (i + 0.5) * w; if (stufe(b) !== q || rest(b) >= Math.PI) continue; const z = [0, 1, 2, 1][i % 4] * [13, 8, 5.4][q]; for (const v of [24 + z, h - 24 - z]) kreuz_(rest(b), v, [11, 7, 4.4][q], q, 1); } } }
    const W_ = [7.5, 5, 3.4];
    setze(this.band, `<path d="${innen}" fill="url(#p30b-r)"${linie(5)} stroke-linejoin="round"/><path d="${aussen}" fill="${WEISS}"${linie(6)} stroke-linejoin="round"/>` + farben[1][1].map((d, i) => d ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${W_[i] + 4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="${W_[i]}" stroke-linecap="round"/>` : "").join("") + farben[0][1].map((d, i) => d ? strich(d, W_[i], ' stroke-linecap="round"') : "").join(""));
  },
  zeige(f) {
    if (this.v === "naht") return this.naht(f); if (this.v === "ring") return this.ring(f);
    const u = Math.min(f / 288, 1), v = u < 0.1 ? u * u * 5 / 0.9 : u > 0.9 ? 1 - (1 - u) ** 2 * 5 / 0.9 : (u - 0.05) / 0.9; schiebe(this.band, mische(470, 1450 - 2500, v), this.Y);
  }
};
Object.assign(EFFEKTE, { p30Haus, p30Umweg, p30Band, p30Schilder, p30Kreis, p30Birne, p30Kran, p30Weiche, p30Umleitung, p30Hoehle, p30Teppich, p30Mosaik, p30Rahmen });
/* Ruhige Strecken laufen doppelt so schnell; Bildnummern oben im Code gelten vor dem Straffen */
EFFEKTE.p30Umleitung = gestrafft(EFFEKTE.p30Umleitung, [[4, 20], [79, 91], [213, 223], [344, 368]]);
}
