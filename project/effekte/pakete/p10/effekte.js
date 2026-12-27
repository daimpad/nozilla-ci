/* Paket 10: Zivilgesellschaft und Gemeinwohl. Acht Entwürfe, Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
/* ---- Hilfen (in den Paketen 29 bis 31 gleich) ----------------------------
   SPUR["pNN-…"][name][i] liegt gepackt vor (bauhilfe.py, klein): hier wieder als SVG. */
const P = "p10-", fertig = new Map();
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
/* kantige Rauchwolke: Achteck mit ungleichen Ecken, Mitte (0, 0) */
const wolke = (r, k, fill = WEISS, w = 4) => { const p = []; for (let i = 0; i < 8; i++) { const a = i * PI2 / 8 + 0.3 * zufall(k), q = r * (0.82 + 0.3 * zufall(k * 9 + i)); p.push([q * Math.cos(a), q * Math.sin(a) * 0.86]); } return vieleck(p, fill, w); };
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

/* ---- 71 Unsichtbare Stützen ---------------------------------------------- */
const p10Stuetzen = {
  n: 268, G: 2.4,
  baue(svg) {
    const s = this.s = 2.9, A = this.A = 8, id = this.id = "p10a-r", G = this.G;
    this.X = 960; this.Y = 160; this.tief = 192;                       // Abstand Stadt zu Boden in Bildpunkten
    const B = this.Y + this.tief + 40;
    let fugen = ""; for (let i = 1; i < 10; i++) fugen += `M${ecken([ipw(i, 0, 0, s)])}L${ecken([ipw(i, 10, 0, s)])}M${ecken([ipw(0, i, 0, s)])}L${ecken([ipw(10, i, 0, s)])}`;
    svg.innerHTML = grund(id, `<g transform="translate(${this.X} ${B - 26})">${kasten(0, 0, -10, 10, 10, 10, s, `url(#${id})`, WEISS)}${strich(fugen, 1.6)}</g><g></g><g></g><g></g><g></g>`);
    [, this.leute, this.stadt, this.vorn, this.brocken] = svg.querySelectorAll("svg > g");
    // die Stadt: Platte mit Straßenkreuz und Häusern, jedes für sich beweglich
    const weg_ = (r, l, a, b) => flaeche([[r, l], [r + a, l], [r + a, l + b], [r, l + b]], s, WEISS, 0);
    let m = ""; for (let i = 0; i < 16; i++) if (i < 7 || i > 8) m += `M${ecken([ipw(4, i / 2 + 0.1, 0, s)])}L${ecken([ipw(4, i / 2 + 0.36, 0, s)])}M${ecken([ipw(i / 2 + 0.1, 4, 0, s)])}L${ecken([ipw(i / 2 + 0.36, 4, 0, s)])}`;
    let rand = ""; for (const [p, q] of [[3.4, 3.4], [3.4, 4.6], [4.6, 3.4], [4.6, 4.6]]) rand += `M${ecken([ipw(p, q < 4 ? 0 : 8, 0, s)])}L${ecken([ipw(p, q, 0, s)])}L${ecken([ipw(p < 4 ? 0 : 8, q, 0, s)])}`;
    neu(this.stadt, kasten(0, 0, -14, A, A, 14, s, `url(#${id})`, PAPIER) + weg_(3.4, 0.03, 1.2, 7.94) + weg_(0.03, 3.4, 7.94, 1.2) + strich(rand, 3.5) + strich(m, 3));
    const orte = [["wohnhaus", 0.6, 0.6], ["wohnblock", 2.0, 0.7], ["baum-klein", 0.8, 2.6], ["wohnhaus", 5.1, 0.7], ["hochhaus", 6.6, 0.7], ["baum-klein", 6.9, 2.5], ["wohnhaus", 0.7, 5.1], ["hochhaus", 2.1, 5.2], ["baum-klein", 2.5, 7.0], ["wohnhaus", 5.1, 5.1], ["baum-klein", 6.9, 5.2], ["wohnhaus", 6.5, 6.4], ["baum-klein", 5.2, 7.0]];
    this.haus = orte.sort((a, b) => a[1] + a[2] - b[1] - b[2]).map(([k, r, l], i) => { const e = neu(this.stadt, stelle(k, id, r, l, 0, s, s)), q = ipw(r + 0.55, l + 0.6, 0, s); return { e, q, i, hoch: k === "hochhaus" ? 1 : k === "baum-klein" ? 1.6 : 0.7 }; });
    // Tragende: zwei unter den Seitenkanten, eine unter der vorderen Ecke; uk ist die Unterkante der Platte, wo sie stehen
    this.p = [["dutt", 1.7, 8, .5], ["brille", 8, 1.7, -.5], ["schnauz", 8, 8, 0]].map(([wer, r, l, neigt]) => { const q = ipw(r, l, 0, s); return { wer, neigt, x: this.X + q[0], uk: this.Y + q[1] + 14 * s, u: (r + l) / 16 }; });
    for (const p of this.p) p.fuss = p.uk + 88 * G;
  },
  zeige(f) {
    const { s, G, id } = this, LOS = 44, DRAUSSEN = 62, SCHRECK = 156, ZURUECK = 164, ZU = 186, R = 16 * 12 * s;
    // die vordere Ecke sackt weg und schwingt nach, die hintere hebt sich
    const d = f < LOS + 6 ? 0 : f < ZU ? 40 * (1 - Math.exp(-(f - LOS - 6) / 5) * Math.cos((f - LOS - 6) * 0.42)) + 5 * Math.sin((f - LOS) * 0.38) * anteil(f, LOS + 20, 20) : 40 * (1 - weich(f, ZU, 20)) + 5 * Math.sin((f - LOS) * 0.38) * (1 - anteil(f, ZU, 8)), k = d / (0.38 * R), senk = u => k * R * (u - 0.62);
    this.stadt.setAttribute("transform", `matrix(1 0 0 ${(1 + k).toFixed(4)} ${this.X} ${r1(this.Y - 0.62 * R * k)})`);
    const wackelt = f < LOS + 6 ? 0 : f < ZU ? anteil(f, LOS + 6, 10) : 1 - anteil(f, ZU, 26);
    for (const h of this.haus) h.e.setAttribute("transform", wackelt ? `rotate(${r1(wackelt * 5.5 * h.hoch * Math.sin(f * 0.38 + h.i * 1.9))} ${r1(h.q[0])} ${r1(h.q[1])})` : "");
    // beide Handflächen liegen auf gleicher Höhe unter der Platte; ihre Kante verdeckt, was dahinter liegt
    const last = f < LOS + 6 ? 0 : f < ZU ? anteil(f, LOS + 6, 8) : 1 - anteil(f, ZU + 6, 14);
    const traegt = (p, l, saat) => { const hy = p.uk + 10 - (p.neigt ? 8 * G : 10 * G) + 4 * G + senk(p.u), zit = l * 1.3 * Math.sin(f * 1.1 + saat); return { wer: p.wer, g: G, x: p.x, y: p.fuss, blick: 0, lid: MENSCH.lid(f, saat), beine: [-1, 1].map(i => ({ fuss: [p.x + i * (8.5 + 3 * l) * G, p.fuss] })), huefte: [0, 2.5 + 3 * l + .6 * Math.sin(f * .1 + saat)], kopf: { neig: p.neigt ? -16 * Math.sign(p.neigt) : 0, dx: -7 * p.neigt, dy: 2 }, arme: [-1, 1].map(i => ({ zu: [p.x + i * 21 * G + zit, hy], hand: "offen", lage: "hinten", ellbogen: i })), ...(l > .4 ? { augen: "kneifen", brauen: "sorge", mund: "gepresst" } : { mund: "klein" }) }; };
    const [a, c, b] = this.p, unter = traegt(b, f > ZU - 4 && f < ZU + 20 ? 1 : 0, 9);
    let hinten = MENSCH.zeichne(traegt(a, last, 2)) + MENSCH.zeichne(traegt(c, last, 5)), vorn = "";
    // die dritte Person geht hinaus, trinkt Kaffee, erschrickt und kommt zurück
    const V = [b.x, b.fuss], N = [b.x, b.fuss + 76], becherAm = [b.x + 74, b.fuss + 62]; let fig, becher = "";
    const tasse = (x, y) => `<g transform="${lage(x, y)}"><path d="M15,-8H24Q32,-8 32,2T24,12H14" fill="none"${linie(4)}/>${vieleck([[-17, -17], [17, -17], [14, 19], [-14, 19]], WEISS, 4)}</g>`;
    const da = { ...unter, x: N[0], y: N[1], huefte: [0, 0], kopf: {}, beine: steh(N[0], N[1], 0, G), arme: [{}, {}], mund: "laecheln", augen: "punkt", brauen: "keine" };
    if (f < LOS) fig = unter;
    else if (f < DRAUSSEN) { const q = MENSCH.gang(f, { von: V, bis: N, ab: LOS, g: G, takt: 6, schritt: 20, blick: 0 }); fig = MENSCH.misch(unter, { ...da, ...q, kopf: { neig: 0, dy: 4 * (1 - anteil(f, LOS + 8, 8)) } }, weich(f, LOS, 5)); }
    else if (f < ZURUECK) {
      const greift = weich(f, DRAUSSEN + 2, 12), hebt = weich(f, DRAUSSEN + 14, 14), nippt = hebt * (.55 + .45 * Math.max(0, Math.sin((f - 88) * .1))), mund = [N[0] + 9 * G, N[1] - 69 * G], ruhe = [N[0] + 17 * G, N[1] - 48 * G], hoch = nippt > .56 ? (nippt - .55) / .45 : 0, t = [mische(mische(becherAm[0], ruhe[0], hebt), mund[0], hoch), mische(mische(becherAm[1] - 19, ruhe[1], hebt), mund[1], hoch)];
      fig = { ...da, vor: .62 * greift * (1 - hebt), arme: [{ winkel: [8, 0] }, { von: {}, nach: { zu: [t[0] + 13, t[1] + 4], hand: "faust", lage: "vorn", haelt: true }, t: greift }], ...(hebt > .8 ? { augen: "zu", mund: hoch > .5 ? "klein" : "laecheln" } : {}) };
      const w = weich(f, SCHRECK - 8, 5); if (w > 0) fig = MENSCH.misch(fig, { ...fig, augen: "gross", brauen: "hoch", mund: "staunen", kopf: { neig: 0, dy: -1 }, seh: [0, -1], arme: [{ winkel: [70, 60], hand: "offen" }, fig.arme[1]] }, w);
      becher = tasse(...t);
    } else {
      const u = weich(f, ZURUECK, 5), q = MENSCH.gang(f, { von: N, bis: V, ab: ZURUECK, g: G, takt: 5, schritt: 20, blick: 180 }), fertig = f >= ZURUECK + q.dauer; fig = fertig ? MENSCH.misch({ ...da, x: V[0], y: V[1], beine: steh(V[0], V[1], 180, G), blick: 180 }, { ...unter, blick: 360 }, weich(f, ZURUECK + q.dauer, 11)) : { ...da, ...q, augen: "gross", mund: "staunen", blick: mische(0, 180, u) };
      if (f < ZURUECK + 7) fig.arme = MENSCH.misch({ ...da, augen: "gross", arme: [{ winkel: [70, 60], hand: "offen" }, { zu: [N[0] + 17 * G + 13, N[1] - 48 * G + 4], hand: "offen", lage: "vorn" }] }, fig, weich(f, ZURUECK - 1, 8)).arme;
      // die Tasse fällt, kippt um und bleibt mit dem Henkel nach oben auf der Platte liegen
      const t0 = f - ZURUECK, y0 = N[1] - 48 * G, h = N[1] - 20 - y0, y = y0 + h - fall(t0, 11, h, .12), r = weich(f, ZURUECK + 9, 26); becher = `<g transform="${lage(N[0] + 17 * G - 10 * r, y - 4, ` rotate(${r1(-90 * Math.min(t0 / 11, 1) + 20 * Math.sin(r * 9) * (1 - r))})`)}">${tasse(0, 0)}</g>`;
    }
    const draussen = f >= LOS + 8 && f < ZURUECK + 12, z = MENSCH.zeichne(fig);
    if (f < LOS + 20 && !becher) becher = tasse(becherAm[0], becherAm[1] - 19);
    if (draussen) vorn = z + becher; else { hinten += z; vorn = becher; }
    setze(this.leute, hinten); setze(this.vorn, vorn);
    // Brocken fallen von der vorderen Kante
    let q = ""; for (let i = 0; i < 9; i++) { const t = f - LOS - 8 - i * 9; if (t > 0 && t < 24) { const seite = i % 2 ? 1 : -1, w = 90 + 300 * zufall(i), x = this.X + seite * w, y = this.Y + R + 14 * s - w * 0.5 + 0.9 * t * t; q += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(t * 14 * seite)})">${rechteck(-9, -7, 18, 14, WEISS, 3.5)}</g>`; } }
    setze(this.brocken, q);
  }
};

/* ---- 72 Wachsender Kuchen ------------------------------------------------- */
const p10Kuchen = {
  n: 262, G: 3.2, B: 930, TY: 742, NIMMT: [16, 70, 124, 178], GR: [[130, 86], [176, 128], [226, 184], [282, 254], [338, 342]],
  baue(svg) {
    const id = this.id = "p10b-r", { B, TY, G } = this;
    // runder Tisch auf einem Fuß, von schräg oben gesehen wie Torte und Teller
    svg.innerHTML = grund(id, `${NATUR.platte(70, 1850, B, { tiefe: 96, dicke: 24 })}<g><ellipse cx="960" cy="${B - 8}" rx="120" ry="27" fill="${WEISS}"${linie(5)}/><path d="M934,${TY + 40}V${B - 14}Q960,${B - 4} 986,${B - 14}V${TY + 40}Z" fill="${WEISS}"${linie(5)}/><path d="M732,${TY + 8}V${TY + 30}A228,50 0 0 0 1188,${TY + 30}V${TY + 8}Z" fill="url(#${id})"${linie(5)}/><ellipse cx="960" cy="${TY + 8}" rx="228" ry="50" fill="${WEISS}"${linie(5)}/></g><g></g><g></g>`);
    [, this.torte, this.leute] = [...svg.children].filter(e => e.tagName === "g").slice(-3);
  },
  // Punkt auf dem Rand in Schräge: Winkel in Grad, 90 ist vorn
  p(R, a, z) { const w = a * Math.PI / 180; return [R * Math.cos(w), 0.22 * R * Math.sin(w) - z]; },
  bogen(R, a, b, z, erst = "M") { let d = ""; const n = Math.max(Math.ceil(Math.abs(b - a) / 6), 1); for (let i = 0; i <= n; i++) d += (i ? "L" : erst) + ecken([this.p(R, a + (b - a) * i / n, z)]); return d; },
  mantel(R, h, a, b) { // sichtbare Außenseite zwischen zwei Winkeln: Teig, Füllung im Raster, gezackter Guss
    if (b - a < 0.5) return ""; const q = (z0, z1, fill, w) => `<path d="${this.bogen(R, a, b, z1)}${this.bogen(R, b, a, z0, "L")}Z" fill="${fill}"${linie(w)}/>`;
    let g = q(0, h, WEISS, 5) + q(h * 0.26, h * 0.36, `url(#${this.id})`, 3.5) + q(h * 0.56, h * 0.66, `url(#${this.id})`, 3.5), d = this.bogen(R, a, b, h); const st = 9, n = Math.max(Math.round((b - a) / st), 1); for (let i = n; i >= 0; i--) d += "L" + ecken([this.p(R, a + (b - a) * i / n, h * (i % 2 ? 0.75 : 0.88))]);
    return g + `<path d="${d}Z" fill="${WEISS}"${linie(3.5)}/>`;
  },
  sahne(R, h, a, k) { const [x, y] = this.p(R * 0.8, a, h); return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k.toFixed(2)})"><path d="M-17,4L-12,-12L-5,-13L0,-30L6,-13L12,-12L17,4L0,10Z" fill="${WEISS}"${linie(r1(3.5 / k))}/></g>`; },
  stueck(R, h, w) { return this.mantel(R, h, 90 - w, 90 + w) + `<path d="M0,${r1(-h)}${this.bogen(R, 90 - w, 90 + w, h, "L")}Z" fill="${WEISS}"${linie(5)}/>`; },
  masse(st) { const i = Math.min(Math.floor(st), 3), u = st - i; return [mische(this.GR[i][0], this.GR[i + 1][0], u), mische(this.GR[i][1], this.GR[i + 1][1], u)]; },
  zeige(f) {
    const { G, B, TY, NIMMT, id } = this, SEITE = [-1, 1, -1, 1], W = 24, RAUS = 16, WEG = 22, ZU = 26;
    // Größe: nach jedem Stück eine Stufe mehr, mit kurzem Überschwingen
    let st = 0; for (const t of NIMMT) { const u = anteil(f, t + ZU + 4, 14); st += u <= 0 ? 0 : u >= 1 ? 1 : haus(u) + 0.2 * Math.sin(Math.PI * u); } const [R, h] = this.masse(Math.min(st, 4.2));
    let luecke = 0, mitte = 90; NIMMT.forEach((t, j) => { if (f >= t && f < t + ZU + 12) { luecke = W * (1 - weich(f, t + ZU, 10)); mitte = SEITE[j] < 0 ? 142 : 38; } });
    let g = `<path d="M-40,20Q0,30 40,20L26,-6H-26Z" fill="${WEISS}"${linie(5)}/><ellipse rx="${r1(R + 30)}" ry="${r1(0.22 * R + 14)}" fill="${WEISS}"${linie(5)}/>`;
    const a = mitte - luecke, b = mitte + luecke;
    if (luecke > 0.3) { // Schnittflächen: Schichten sind innen zu sehen
      for (const w of [a, b].sort((p, q) => this.p(1, p, 0)[1] - this.p(1, q, 0)[1])) { const [x, y] = this.p(R, w, 0), z = v => `M0,${r1(-h * v)}L${r1(x)},${r1(y - h * v)}`; g += `<path d="M0,0L${r1(x)},${r1(y)}V${r1(y - h)}L0,${r1(-h)}Z" fill="${WEISS}"${linie(5)}/><path d="${z(.26)}v${r1(-h * 0.1)}L0,${r1(-h * 0.36)}Z${z(.56)}v${r1(-h * 0.1)}L0,${r1(-h * 0.66)}Z" fill="url(#${id})"${linie(3.5)}/>`; }
      g += this.mantel(R, h, 0, a) + this.mantel(R, h, b, 180) + `<path d="M0,${r1(-h)}${this.bogen(R, b, a + 360, h, "L")}Z" fill="${WEISS}"${linie(5)}/>`;
    } else g += this.mantel(R, h, 0, 180) + `<ellipse cy="${r1(-h)}" rx="${r1(R)}" ry="${r1(0.22 * R)}" fill="${WEISS}"${linie(5)}/>`;
    const N = 8 + 2 * Math.round(Math.min(st, 4)), kr = 0.75 + 0.1 * st, sa = []; for (let j = 0; j < N; j++) { const w = 360 * j / N + 12; if (luecke < 0.3 || Math.abs(w - mitte) > luecke + 4) sa.push(w); }
    g += sa.sort((p, q) => Math.sin(p * Math.PI / 180) - Math.sin(q * Math.PI / 180)).map(w => this.sahne(R, h, w, kr)).join("");
    setze(this.torte, `<g transform="translate(960 ${TY - 20})">${g}</g>`);
    // jede Person hält ihren Teller auf beiden Händen, schiebt ihn an die Torte und zieht ihn mit dem Stück zurück
    const mensch = (seite, wer, saat, t1, t2) => {
      // sie weichen Schritt für Schritt zurück, wenn die Torte wächst: erst der hintere Fuß, dann der vordere
      const ab = NIMMT.map(t => t + ZU + 2), halt = i => Math.max(this.GR[i][0] + 238, 392); let x = 960 + seite * halt(0), beine = null, wipp = 0;
      ab.forEach((t0, i) => { const u = (f - t0) / 18, von = 960 + seite * halt(i), nach = 960 + seite * halt(i + 1); if (u >= 1) x = nach; else if (u > 0) { x = mische(von, nach, weichU(u)); const s0 = steh(von, B, seite < 0 ? 90 : 270, G), s1 = steh(nach, B, seite < 0 ? 90 : 270, G); beine = s0.map((q, j) => { const v = weichU((u - (j === (seite < 0 ? 1 : 0) ? 0 : .45)) / .55); return { fuss: [mische(q.fuss[0], s1[j].fuss[0], v), q.fuss[1] - 7 * G * .5 * Math.sin(Math.PI * v)], winkel: -10 * Math.sin(Math.PI * v) }; }); wipp = 1.4 * Math.sin(Math.PI * u); } });
      const bl = seite < 0 ? 90 : 270, r = -seite, reck = [t1, t2].reduce((s, t) => s + weich(f, t - 12, 11) * (1 - weich(f, t + RAUS, 10)), 0), hat = [t1, t2].filter(t => f >= t + RAUS).length;
      const tx = x + r * (27 + 6.5 * reck) * G, ty = B - 48 * G - 6 * G * (1 - reck) + 3 * Math.max(0, feder(f, (hat > 1 ? t2 : t1) + RAUS, .9, 4)) * (hat ? 1 : 0);
      let p = { wer, g: G, x, y: B, blick: bl, lid: MENSCH.lid(f, saat), beine: beine || steh(x, B, bl, G), huefte: [0, wipp], lehne: 11 * reck, kopf: { neig: -4 * reck }, mund: reck > .5 ? "klein" : "laecheln", arme: [0, 1].map(i => (i === (seite < 0 ? 0 : 1) ? { zu: [tx - r * 4, ty + 17], hand: "offen", haelt: true } : { zu: [tx - r * 10, ty + 12], hand: "faust", lage: "hinten" })) };
      for (const [t, bis] of [[t1, t1 + 40], [t2, 400]]) { const m = weich(f, t + RAUS + 2, 6) * (1 - weich(f, bis, 6)); if (m > .5) p = { ...p, mund: "lachen", augen: "froh" }; }
      const baff = weich(f, 222, 9); if (baff > 0) p = MENSCH.misch(p, { ...p, augen: "gross", brauen: "hoch", mund: "staunen", seh: [.2, -1], lehne: -5, kopf: { neig: -13 } }, baff);
      // das Stück gleitet aus der Lücke auf den Teller, das zweite legt sich oben auf
      let auf = "", frei = ""; [t1, t2].forEach((t, j) => { if (f < t) return; const u = weich(f, t, RAUS), st0 = NIMMT.indexOf(t), [R0, h0] = this.masse(st0), w = (seite < 0 ? 142 : 38) * Math.PI / 180, k = weich(f, t + 3, RAUS - 3), hh = mische(h0, 70, k), rr = mische(R0, 122, k), X = mische(960 + 26 * Math.cos(w), tx, u), Y = mische(TY - 20 + 7, ty - 27 - j * 70, u) - (j ? 60 : 18) * Math.sin(Math.PI * u); auf += `<g transform="${lage(X, Y)}">${this.stueck(rr, hh, W)}${this.sahne(rr * .8, hh, 90, .8)}</g>`; });
      const teller = `<ellipse cx="${r1(tx)}" cy="${r1(ty)}" rx="78" ry="14" fill="${WEISS}"${linie(5)}/><ellipse cx="${r1(tx)}" cy="${r1(ty - 3)}" rx="50" ry="7" fill="none"${linie(3.5)}/>`;
      return MENSCH.zeichne({ ...p, ding: teller + auf + frei });
    };
    setze(this.leute, mensch(-1, "knoten", 3, NIMMT[0], NIMMT[2]) + mensch(1, "bart", 8, NIMMT[1], NIMMT[3]));
  }
};

/* ---- 73 Förderantrag als Hürdenlauf --------------------------------------- */
const p10Huerden = {
  n: 400, G: 3, B: 880, H: [[900, 96, 2], [1720, 190, 4], [2520, 372, 8]], ZIEL: 3300,
  baue(svg) {
    const id = this.id = "p10c-r", { B, G, H, ZIEL } = this; svg.innerHTML = grund(id, `<g></g>`); this.w = svg.querySelector("svg > g");
    // Laufbahn als Platte, schräg von oben; Hürden stehen quer darauf
    let g = `<path d="M-300,${B - 58}H4300L4240,${B + 58}H-360Z" fill="${WEISS}"${linie(5)}/><path d="M-360,${B + 58}H4240V${B + 84}H-360Z" fill="${WEISS}"${linie(5)}/>` + strich([...Array(24)].map((_, i) => `M${-250 + i * 190},${B - 30 + (i % 2) * 62}h${50 + 60 * zufall(i)}`).join(""), 3.5) + NATUR.wolke(700, 260, 260, { form: 0 }) + NATUR.wolke(1750, 200, 220, { form: 1 }) + NATUR.wolke(2820, 230, 280, { form: 2 });
    neu(this.w, g); this.hinten = neu(this.w, ""); this.fig = neu(this.w, ""); this.vorn = neu(this.w, "");
    // Ziel: Bogen hinten, Pfosten vorn, dazwischen auf einem Sockel die Münze
    const bogen = x => rechteck(x - 12, B - 560, 24, 560 + (x > ZIEL ? 0 : 0), WEISS, 5), z = ZIEL + 190;
    this.ziel = bogen(z - 230) + bogen(z + 200) + rechteck(z - 262, B - 640, 494, 84, WEISS, 5) + [...Array(13)].map((_, i) => `<rect x="${z - 262 + i * 38}" y="${i % 2 ? B - 598 : B - 638}" width="38" height="40" fill="${INK}"/>`).join("") + rechteck(z - 40, B - 122, 80, 122, `url(#${id})`, 5) + rechteck(z - 54, B - 140, 108, 20, WEISS, 5);
    // Zeitplan
    this.T = { S1: 26, L1: 46, HALT: 88, S2: 96, L2: 132, WAND: 176, SPR3: 206, HAENGT: 220, STUETZ: 252, SITZT: 272, AB: 292, UNTEN: 304, GEHT: 320, DA: 0 };
    const T = this.T; this.x1 = 742; this.x2 = 1062; this.x3 = 1484; this.x4 = 1912; this.x5 = H[2][0] - 74; this.x6 = H[2][0] + 176;
    this.lauf1 = { von: 262, bis: this.x1 + 240, ab: T.S1 - 43.5 };   // der Anlauf geht ohne Halt in den Sprung über;
  },
  // Hürde: ein Formular quer zur Bahn, man sieht die Seite, auf die die Figur zuläuft
  huerde([x, h, n]) {
    const { B } = this, a = [x - 60, B - 44], b = [x + 60, B + 44], P = (u, z) => [mische(a[0], b[0], u), mische(a[1], b[1], u) - z], unten = 26; let g = "";
    for (const u of [0.04, .96]) { const q = P(u, 0); g += rechteck(q[0] - 26, q[1] - 7, 52, 10, WEISS, 5) + rechteck(q[0] - 5, q[1] - unten - 10, 10, unten + 6, WEISS, 5); }
    g += vieleck([P(0, unten), P(1, unten), P(1, h + 0), P(0, h + 0)], WEISS, 5) + vieleck([P(1, unten), P(1, h), [P(1, h)[0] + 14, P(1, h)[1]], [P(1, unten)[0] + 14, P(1, unten)[1]]], WEISS, 5) + vieleck([P(0, h), P(1, h), [P(1, h)[0] + 14, P(1, h)[1]], [P(0, h)[0] + 14, P(0, h)[1]]], WEISS, 5);
    for (let i = 0; i < n; i++) { const z = h - (h - unten) * (i + .7) / (n + .4); g += vieleck([P(.1, z - 8), P(.24, z - 8), P(.24, z + 8), P(.1, z + 8)], WEISS, 3.5) + strich(`M${ecken([P(.36, z)])}L${ecken([P(.88 - .22 * zufall(i + n), z)])}`, 3.5); }
    return g;
  },
  // Sprung aus dem Lauf: vorderes Bein gestreckt voraus, hinteres zieht nach; Flugbahn eine Parabel
  satz(u, x0, x1, hoch) {
    const { G, B } = this, x = mische(x0, x1, u), y = B - hoch * 4 * u * (1 - u), m = Math.sin(Math.PI * u), auf = weichU(u / .3), zu = weichU((u - .62) / .38);
    const vor = [mische(-2, 21, auf) - 17 * zu, -(13 * auf * (1 - zu))], nach = [mische(-15, -19, auf) + mische(0, 12, zu), -(4 + 15 * m)];
    return { x, y, blick: 90, lehne: 12 * m + 4, huefte: [0, 0], beine: [{ fuss: [x + vor[0] * G, y + vor[1] * G], winkel: -14 * m }, { fuss: [x + nach[0] * G, Math.min(y + nach[1] * G, B - 3 * G)], winkel: 46 * m }], arme: [{ winkel: [mische(30, -52, auf) + 60 * zu, 40], hand: "faust" }, { winkel: [mische(-30, 82, auf) - 60 * zu, 34], hand: "faust" }], kopf: { neig: -3 } };
  },
  zeige(f) {
    const { G, B, H, T, id, ZIEL } = this, [H1, H2, H3] = H, basis = { wer: "band", g: G, y: B, blick: 90, lid: MENSCH.lid(f, 4), arme: [{}, {}], kopf: {}, mund: "laecheln", huefte: [0, 0], lehne: 0 }, st = x => ({ ...basis, x, beine: steh(x, B, 90, G) });
    let p, v = "", ueber = 0;                                                           // ueber: so viele Hürden liegen hinter der Figur
    const geh = (ab, von, bis, o) => ({ ...st(von), ...MENSCH.gang(f, { von: [von, B], bis: [bis, B], ab, g: G, ...o }) });
    if (f < T.S1) p = geh(this.lauf1.ab, this.lauf1.von, this.lauf1.bis, { lauf: true });
    else if (f < T.L1) { const u = (f - T.S1) / (T.L1 - T.S1); p = { ...basis, ...this.satz(u, this.x1, this.x2, 128), mund: "froh" }; if (u < .16) p = MENSCH.misch(geh(this.lauf1.ab, this.lauf1.von, this.lauf1.bis, { lauf: true }), p, u / .16); ueber = u > .5 ? 1 : 0; }
    else if (f < T.S2) { ueber = 1; p = geh(T.L1 - 17.5, 862, this.x3, { lauf: true, takt: 7, schritt: 28 }); p = { ...p, mund: "froh" }; if (f < T.L1 + 5) p = MENSCH.misch({ ...basis, ...this.satz(1, this.x1, this.x2, 128) }, p, (f - T.L1) / 5); if (f > T.HALT - 8) p = MENSCH.misch(p, { ...p, mund: "klein", brauen: "hoch" }, weich(f, T.HALT - 8, 6)); }
    else if (f < T.L2 + 4) { // tief in die Knie, dann mit aller Kraft darüber
      const u = anteil(f, T.S2, T.L2 + 4 - T.S2), q = MENSCH.sprung(u, 92, { x: this.x3, y: B, g: G, blick: 90, weit: this.x4 - this.x3 }); p = { ...basis, ...q, y: B, mund: "gepresst", ...(u > .3 && u < .72 ? { augen: "gross", mund: "o" } : { brauen: "sorge" }) }; ueber = u > .56 ? 2 : 1; }
    else if (f < T.WAND) { ueber = 2; p = { ...geh(T.L2 + 4, this.x4, this.x5, { takt: 7, schritt: 27 }), mund: "welle", brauen: "sorge" }; }
    else if (f < T.SPR3) { // bleibt stehen, schaut an der Hürde hinauf, schluckt, geht in die Knie
      ueber = 2; const w = weich(f, T.WAND + 4, 10), k = weich(f, T.SPR3 - 9, 8); p = MENSCH.misch(st(this.x5), { ...st(this.x5), kopf: { neig: -20 }, lehne: -5, seh: [0, -.8], brauen: "hoch", augen: "gross", mund: "klein" }, w); p = MENSCH.misch(p, { ...st(this.x5), kopf: { neig: -14 }, huefte: [-3, 9], lehne: 16, brauen: "sorge", mund: "gepresst", arme: [{ winkel: [-40, 20], hand: "offen" }, { winkel: [-34, 20], hand: "offen" }] }, k); }
    else if (f < T.UNTEN + 14) {
      ueber = f < T.STUETZ + 12 ? 2 : 3; const kante = [H3[0], B - H3[1]], griff = [kante[0] - 10, kante[1] + 4], xh = griff[0] - 26, hk = [{ zu: [griff[0] + 2, griff[1]], hand: "faust" }, { zu: [griff[0] + 12, griff[1] - 5], hand: "faust" }];
      const haengt = hub => { const y = griff[1] + (89 - 40 * hub) * G, st_ = Math.sin(f * .85) * (1 - hub * .4); return { ...basis, x: xh, y, lehne: 4 + 8 * hub, arme: hk, augen: "kneifen", brauen: "sorge", mund: "gepresst", kopf: { neig: -8 }, beine: [{ fuss: [xh + (6 + 7 * st_) * G, y - (3 + 6 * Math.max(st_, 0)) * G], winkel: 24 }, { fuss: [xh + (4 - 8 * st_) * G, y - (4 + 6 * Math.max(-st_, 0)) * G], winkel: 24 }] }; };
      const stuetz = { ...basis, x: griff[0] - 6, y: kante[1] + 26 * G + 2, lehne: 30, arme: [{ zu: [griff[0] + 14, griff[1] - 6], hand: "faust" }, { zu: [griff[0] + 24, griff[1] - 10], hand: "faust" }], beine: [{ fuss: [griff[0] - 20 * G, kante[1] + 17 * G], winkel: 60 }, { fuss: [griff[0] - 13 * G, kante[1] + 21 * G], winkel: 40 }], augen: "kneifen", mund: "gepresst", brauen: "sorge", kopf: { neig: 4 } };
      const sx = kante[0] + 6, sitz = { ...basis, x: sx, y: kante[1] + 26 * G, sitz: [sx, kante[1]], lehne: 14 + 3 * Math.sin((f - T.SITZT) * .5), beine: [{ fuss: [sx + 13 * G, kante[1] + 23 * G + 5 * Math.sin(f * .3)], winkel: 10 }, { fuss: [sx + 14 * G, kante[1] + 20 * G - 5 * Math.sin(f * .3)], winkel: 10 }], arme: [{ zu: [sx - 8 * G, kante[1] - 4], hand: "locker" }, { zu: [sx + 13 * G, kante[1] - 40 * G], hand: "locker" }], augen: "zu", mund: "welle", brauen: "sorge" };
      if (f < T.HAENGT) { const u = anteil(f, T.SPR3, T.HAENGT - T.SPR3), a = { ...st(this.x5), kopf: { neig: -14 }, huefte: [-3, 9], lehne: 16, brauen: "sorge", mund: "gepresst", arme: [{ winkel: [-40, 20], hand: "offen" }, { winkel: [-34, 20], hand: "offen" }] }; p = MENSCH.misch(a, haengt(0), Math.sin(u * Math.PI / 2)); }
      else if (f < T.STUETZ) { const hub = .55 * weich(f, T.HAENGT + 4, 9) * (1 - weich(f, T.HAENGT + 14, 5)) + weich(f, T.HAENGT + 20, 12); p = haengt(hub); }
      else if (f < T.SITZT) p = f < T.STUETZ + 9 ? MENSCH.misch(haengt(1), stuetz, weich(f, T.STUETZ, 9)) : MENSCH.misch(stuetz, sitz, weich(f, T.STUETZ + 9, 11));
      else if (f < T.AB) p = sitz;
      else { const u = anteil(f, T.AB, T.UNTEN - T.AB), land = { ...st(this.x6), huefte: [-4, 11], lehne: 26, kopf: { neig: 8 }, augen: "kneifen", mund: "gepresst", arme: [{ winkel: [20, 30], hand: "offen" }, { winkel: [40, 20], hand: "offen" }] };
        if (u < 1) { const luft = { ...basis, x: mische(sx + 20, this.x6, u), y: kante[1] + 26 * G + (H3[1] - 26 * G) * u * u, lehne: 6, augen: "gross", mund: "o", arme: [{ winkel: [120, 20], hand: "offen" }, { winkel: [140, 20], hand: "offen" }] }; luft.beine = [{ fuss: [luft.x + 7 * G, luft.y], winkel: 6 }, { fuss: [luft.x + 2 * G, luft.y - 5 * G], winkel: 10 }]; p = MENSCH.misch(sitz, luft, Math.min(u * 2.4, 1)); if (u > .8) p = MENSCH.misch(p, land, (u - .8) / .2 * .5); }
        else p = MENSCH.misch(land, { ...st(this.x6), lehne: 14, mund: "welle", brauen: "sorge" }, weich(f, T.UNTEN + 3, 11)); }
    } else { ueber = 3; p = { ...geh(T.UNTEN + 14, this.x6, ZIEL + 28, { takt: 6, schritt: 29 }) }; const D = T.UNTEN + 14 + gangdauer(ZIEL + 28 - this.x6, { g: G, takt: 6, schritt: 29 }), m = 1 - weich(f, D - 4, 8); p = { ...p, lehne: (p.lehne || 0) + 12 * m, mund: m > .5 ? "welle" : "klein", brauen: "sorge", kopf: { neig: 6 * m } };
      if (f >= D) { const x = ZIEL + 28; p = MENSCH.misch(p, { ...p, kopf: { neig: 13 }, seh: [0, .6], brauen: "skeptisch", mund: "schief" }, weich(f, D, 7)); const d = weich(f, D + 18, 12); if (d > 0) p = MENSCH.misch(p, { ...p, blick: 45, beine: steh(x, B, 45, G), kopf: { neig: 6 }, seh: [0, 0], arme: [{ winkel: [38, 62], hand: "offen" }, { winkel: [38, 62], hand: "offen" }] }, d); }
      this.D = D; }
    // Schweiß, solange die dritte Hürde Mühe macht
    const s = MENSCH.stelle(p); if (f >= T.WAND + 14 && f < T.AB) for (let i = 0; i < 3; i++) { const t = (f * .07 + i / 3) % 1; v += `<path transform="${lage(s.kopf[0] - 48 - 34 * t, s.kopf[1] - 26 - 22 * t + 60 * t * t + i * 8, " rotate(40)")}" d="M0,-13C4,-5 8,-2 8,4A8,8 0 0 1 -8,4C-8,-2 -4,-5 0,-13Z" fill="${WEISS}"${linie(3.5)}/>`; }
    v += staub(f, T.L1 - 1, this.x2, B, 60, 4, 16) + staub(f, T.S2 + Math.round(.74 * (T.L2 + 4 - T.S2)), this.x4, B, 80, 6, 22) + staub(f, T.UNTEN - 1, this.x6, B, 110, 8, 28);
    const w = Math.cos(f * .1), muenze = `<g transform="translate(${ZIEL + 190} ${B - 172}) scale(${Math.max(Math.abs(w), .16).toFixed(3)} 1)"><circle r="24" fill="${GRUEN}"${linie(5)}/><path d="M0,-11V11" stroke="${INK}" stroke-width="5"/></g>`;
    let h = this.ziel + muenze, vo = ""; H.forEach((q, i) => { if (i < ueber) vo += this.huerde(q); else h += this.huerde(q); });
    setze(this.hinten, h); setze(this.fig, s.svg); setze(this.vorn, vo + v);
    // Kamera geht weich mit
    const K = [[-1, 640], [T.S1, 1000], [T.L1, 1180], [T.HALT, 1640], [T.L2, 1900], [T.WAND, 2440], [T.AB, 2600], [T.GEHT, 2760], [366, 3330], [412, 3330]]; let m = 3330; for (let i = 0; i < K.length - 1; i++) if (f >= K[i][0] && f <= K[i + 1][0]) { const g = j => { const a = K[Math.max(j - 1, 0)], b = K[Math.min(j + 1, K.length - 1)]; return j === 0 || j === K.length - 1 ? 0 : (b[1] - a[1]) / (b[0] - a[0]); }, n = K[i + 1][0] - K[i][0], t = (f - K[i][0]) / n; m = (2 * t ** 3 - 3 * t * t + 1) * K[i][1] + (t ** 3 - 2 * t * t + t) * n * g(i) + (3 * t * t - 2 * t ** 3) * K[i + 1][1] + (t ** 3 - t * t) * n * g(i + 1); }
    this.w.setAttribute("transform", `translate(${r1(960 - m)} 0)`);
  }
};

/* ---- 102 Staffelstab ohne Hand -------------------------------------------- */
const p10Stab = {
  n: 352, G: 4.2, B: 910, Z: [1500, 3420],
  baue(svg) {
    const id = this.id = "p10d-r", { B, G } = this; svg.innerHTML = grund(id, "<g></g><g></g><g></g><g></g>"); [this.wolken, this.stadt, this.baeume, this.w] = svg.querySelectorAll("svg > g");
    // Landschaft in drei Ebenen: Wolken, Häuser, Bäume. Je weiter vorn, desto schneller zieht sie vorbei
    this.wolken.innerHTML = [0, 1, 2, 3, 4].map(i => NATUR.wolke(260 + i * 620, 170 + 70 * (i % 2), 210 + 40 * (i % 3), { form: i % 3 })).join("");
    let g = ""; for (let i = 0, x = -260; x < 5200; i++) { const b = [190, 230, 160, 250, 210][i % 5], h = [250, 180, 330, 150, 280, 210, 120][i % 7], y = B - 112; if (i % 6 === 4) { g += `<path d="M${x + 60},${y}V${y - 230}L${x + 100},${y - 330}L${x + 140},${y - 230}V${y}Z" fill="${WEISS}"${linie(4)}/><path d="M${x + 60},${y - 230}H${x + 140}"${linie(4)}/>` + rechteck(x + 84, y - 196, 32, 44, `url(#${id})`, 3); x += 200; continue; }
      g += rechteck(x, y - h, b, h, WEISS, 4) + (i % 2 ? vieleck([[x - 12, y - h], [x + b / 2, y - h - 66], [x + b + 12, y - h]], WEISS, 4) : ""); for (let r = 0; r * 70 + 70 < h; r++) for (let c = 0; c < Math.floor((b - 24) / 62); c++) g += rechteck(x + 26 + c * 62, y - h + 24 + r * 70, 30, 36, `url(#${id})`, 3); x += b + 30 + 50 * zufall(i); }
    this.stadt.innerHTML = `<g transform="translate(0 ${(B - 112) * .36}) scale(.64)">${g.replaceAll('stroke-width="4"', 'stroke-width="5.2"').replaceAll('stroke-width="3"', 'stroke-width="4"')}</g>`;
    const baum = (x, k) => `<g transform="translate(${x} ${B - 100}) scale(${k})"><path d="M-12,0V-130H12V0Z" fill="${WEISS}"${linie(r1(4 / k))}/><path d="M-64,-110C-104,-118 -106,-170 -74,-184C-78,-226 -30,-250 0,-226C32,-250 80,-224 74,-184C106,-168 102,-118 64,-110C42,-92 20,-94 0,-104C-20,-94 -44,-92 -64,-110Z" fill="${WEISS}"${linie(r1(4 / k))}/><path d="M-40,-160q14,-14 28,0M14,-190q14,-14 28,0M10,-136q14,-14 28,0" fill="none"${linie(r1(3 / k))} stroke-linecap="round"/></g>`;
    let q = ""; for (let i = 0; i < 18; i++) q += baum(-120 + i * 290 + 150 * zufall(i), .5 + .24 * zufall(i + 40)); this.baeume.innerHTML = q;
    // Bahn als Platte mit zwei Übergabezonen; in der zweiten warten nur Fußabdrücke
    const zone = x => strich(`M${x - 270},${B - 100}L${x - 330},${B + 58}M${x + 330},${B - 100}L${x + 270},${B + 58}`, 5) + rechteck(x - 276, B - 262, 12, 166, WEISS, 5) + vieleck([[x - 264, B - 260], [x - 164, B - 228], [x - 264, B - 196]], WEISS, 5), F = this.Z[1] + 160;
    neu(this.w, `<path d="M-700,${B - 100}H5600V${B + 58}H-700Z" fill="${WEISS}"${linie(5)}/><path d="M-700,${B + 58}H5600V${B + 84}H-700Z" fill="${WEISS}"${linie(5)}/><path d="M-700,${B - 40}H5600" stroke="${INK}" stroke-width="3.5" stroke-dasharray="60 44"/>${this.Z.map(zone).join("")}<g fill="none"${linie(4)} stroke-dasharray="11 9">${[[F, B - 6], [F + 24, B + 24]].map(([x, y]) => `<path d="M${x},${y}q-4,-22 22,-22h26q32,2 34,14q0,10 -14,10h-52q-14,0 -16,-2Z"/>`).join("")}</g>`);
    this.hinten = neu(this.w, ""); this.leute = neu(this.w, "");
  },
  // der Stab steht beinahe senkrecht in der Faust; (x, y) ist die Hand
  stab(x, y, w) { return `<g transform="${lage(x, y, ` rotate(${r1(w)})`)}">${rechteck(-13, -112, 26, 156, GRUEN, 5)}${strich("M-13,-90H13M-13,22H13", 3.5)}</g>`; },
  zeige(f) {
    const { G, B, Z: [Z1, Z2] } = this, UEB = 62, xb = Z1 + 60, xa = xb - 57 * G, LOS = UEB + 8, takt = 8, schritt = 32, ziel = Z2 + 40, la = { ab: UEB - gangdauer(980, { g: G, lauf: true, takt, schritt }), dauer: 0 };
    const basis = (wer, saat) => ({ wer, g: G, y: B, blick: 90, lid: MENSCH.lid(f, saat), kopf: {}, huefte: [0, 0], lehne: 0, arme: [{}, {}], mund: "laecheln" }), steht = (wer, x, saat, b = 90) => ({ ...basis(wer, saat), x, blick: b, beine: steh(x, B, b, G) });
    const dauer = gangdauer(ziel - xb, { g: G, lauf: true, takt, schritt }), DA = LOS + dauer, HAELT = DA + 8, WEG = DA + 54, FAELLT = WEG + 26;
    let stab = null, dreh = 10;
    // A bringt den Stab in der vorderen, nahen Hand und streckt ihn B entgegen
    let a = f < UEB ? { ...basis("schwanz", 3), ...MENSCH.gang(f, { von: [xa - 980, B], bis: [xa, B], ab: la.ab, g: G, lauf: true, takt, schritt }) } : steht("schwanz", xa, 3);
    const gibt = weich(f, UEB - 16, 13), HIN = { winkel: [-66, 4] }, T1 = MENSCH.stelle({ ...steht("bart", xb, 8), lehne: 12, huefte: [0, 2.5], arme: [HIN, {}] }).haende[0], frei = f >= UEB + 5;
    if (f < UEB + 5) a.arme = [{ von: a.arme[0], nach: { zu: [f < UEB ? a.x + (T1[0] - xa) : T1[0], T1[1] + 10], hand: "faust" }, t: gibt, hand: "faust" }, a.arme[1]];
    else { a = MENSCH.misch({ ...a, arme: [{ zu: [T1[0], T1[1] + 10] }, {}] }, { ...a, mund: "froh", augen: "froh", ...MENSCH.freude(f, { blick: 90 }), huefte: [0, 0] }, weich(f, UEB + 5, 12)); }
    // B wartet mit der Hand nach hinten, übernimmt, läuft weiter bis in die leere Zone
    let b = steht("bart", xb, 8);
    if (f < LOS) { const nimmt = weich(f, UEB - 26, 14), schaut = nimmt * (1 - weich(f, UEB + 2, 6)); b = { ...b, lehne: 12 * nimmt, huefte: [0, 2.5 * nimmt], kopf: { neig: 5 * nimmt }, arme: [{ von: {}, nach: HIN, t: nimmt, hand: f > UEB + 2 ? "faust" : "offen" }, { winkel: [28 * nimmt, 60 * nimmt], hand: "faust" }] }; void schaut; }
    else if (f < DA) { const q = MENSCH.gang(f, { von: [xb, B], bis: [ziel, B], ab: LOS, g: G, lauf: true, takt, schritt }); b = { ...b, ...q }; const ein = weich(f, LOS, 8); if (ein < 1) b = MENSCH.misch({ ...steht("bart", xb, 8), lehne: 12, huefte: [0, 2.5], arme: [{ ...HIN, hand: "faust" }, { winkel: [28, 60], hand: "faust" }] }, b, ein); if (ein < 1) b = { ...b, x: q.x, beine: q.beine }; b.arme = [{ ...b.arme[0], hand: "faust" }, b.arme[1]]; }
    else b = steht("bart", ziel, 8);
    const VOR = [ziel + 33 * G, B - 56 * G];
    if (f >= DA - 14) { // streckt den Stab nach vorn; niemand greift zu
      const u = weich(f, DA - 14, 16), t = f - HAELT, winkt = f > HAELT && f < WEG - 8 ? 5 * Math.sin(t * .5) * anteil(f, HAELT, 6) : 0, y = VOR[1] + (f < DA ? 0 : 0); b = { ...b, arme: [{ von: b.arme[0], nach: { zu: [b.x + VOR[0] - ziel + winkt, y], hand: "faust" }, t: u, hand: "faust" }, { von: b.arme[1], nach: {}, t: u }], lehne: mische(b.lehne || 0, 6, u) };
      if (f > HAELT) { const s = weich(f, HAELT + 6, 10); b = MENSCH.misch(b, { ...b, augen: "gross", brauen: "hoch", mund: "klein" }, s); }
      if (f >= WEG) { const auf = weich(f, WEG, 9), an = { ...b, lehne: 0, mund: "klein", brauen: "sorge", arme: [{ von: { zu: VOR }, nach: { winkel: [10, 14] }, t: auf, hand: "offen" }, {}] }; b = an;
        const li = weich(f, WEG + 6, 9) * (1 - weich(f, WEG + 20, 8)), re = weich(f, WEG + 20, 8); b = { ...b, kopf: { neig: 0 }, blick: 90, seh: [-.9 * li + .3 * re, 0] };
        const runter = weich(f, FAELLT + 2, 9); if (runter > 0) b = MENSCH.misch(b, { ...b, kopf: { neig: 14 }, seh: [.2, .9], mund: "schief" }, runter);
        const d = weich(f, FAELLT + 40, 14); if (d > 0) b = MENSCH.misch(b, { ...b, blick: 45, beine: steh(ziel, B, 45, G), kopf: { neig: 7 }, seh: [0, 0], brauen: "sorge", mund: "schief", arme: [{ winkel: [36, 64], hand: "offen" }, { winkel: [36, 64], hand: "offen" }] }, d); }
    }
    const sa = MENSCH.stelle(a), sb = MENSCH.stelle(b); let mitA = "", mitB = "", allein = "";
    if (f < UEB + 5) { const h = sa.haende[0]; stab = [h[0], h[1] - 10]; mitA = this.stab(h[0], h[1], 8 + 10 * (1 - gibt) * Math.sin(f * .7)); }
    else if (f < WEG) { const h = sb.haende[0], u = weich(f, UEB + 5, 6), lauft = f < DA ? 9 * Math.sin((f - LOS) / takt * Math.PI) * anteil(f, LOS, 8) * (1 - anteil(f, DA - 14, 12)) : 0; mitB = this.stab(h[0], h[1] - 18 * (1 - u), 8 + lauft); }
    else { // ohne Hand hängt er einen Augenblick in der Luft, dann fällt er, prallt auf und rollt aus
      const t = f - FAELLT, y1 = B + 26, h0 = y1 - VOR[1]; if (t < 0) { const zit = 1.6 * Math.sin(f * 1.4) * anteil(f, FAELLT - 14, 12); allein = this.stab(VOR[0] + zit, VOR[1] + 3 * Math.sin((f - WEG) * .25), 8 + zit); }
      else { const n = 14, h = fall(t, n, h0, .16), u = Math.min(t / n, 1), rollt = weich(t, n + 4, 30), w = mische(8, 74, u * u) + (t > n ? 16 * weich(t, n, 9) : 0); allein = this.stab(VOR[0] + 8 * u + 46 * rollt, y1 - h - (t < n ? 0 : 0) - 34 * (1 - Math.sin(Math.min(w, 90) * Math.PI / 180)) * (t > n ? 1 : u), w); } }
    const A = MENSCH.zeichne({ ...a, ding: mitA }), Bb = MENSCH.zeichne({ ...b, ding: mitB }); setze(this.leute, (f < UEB + 5 ? Bb + A : A + Bb) + allein + staub(f, UEB - 2, xa, B, 50, 4, 14) + staub(f, DA - 6, ziel, B, 70, 5, 16));
    // Kamera geht mit; die Ebenen dahinter ziehen langsamer
    const xm = f < UEB ? a.x : f < LOS ? xa : b.x, m = f < LOS ? a.x + 300 + 100 * weich(f, 10, 50) : mische(xa + 400, b.x + 290, weich(f, LOS, 40)); void xm;
    this.w.setAttribute("transform", `translate(${r1(960 - m)} 0)`); this.baeume.setAttribute("transform", `translate(${r1(300 - m * .62)} 0)`); this.stadt.setAttribute("transform", `translate(${r1(200 - m * .3)} 0)`); this.wolken.setAttribute("transform", `translate(${r1(100 - m * .1)} 0)`);
  }
};

/* Bewegung nach Liste, gleich in Paket 9: spiel(f, start, [[ab, dauer, { … }], [ab, "geh", x, { y, takt, schritt }], …]) */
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

/* ---- 103 Brunnen auf dem Platz -------------------------------------------- */
const p10Brunnen = {
  n: 240, G: 2.4, s: 4, U: [3.5, 2.3, 3.3, 3.3], MP: [2.55, 7.55], PL: [1.1, 7.75],
  baue(svg) {
    const { s, U } = this, id = this.id = "p10e-r", A = 9.4, B = 9.1; let d = "";
    for (let i = 1; i < A; i++) d += `M${ecken([ipw(i, 0, 0, s)])}L${ecken([ipw(i, B, 0, s)])}`; for (let i = 1; i < B; i++) d += `M${ecken([ipw(0, i, 0, s)])}L${ecken([ipw(A, i, 0, s)])}`;
    svg.innerHTML = grund(id, `<g transform="translate(942 128)">${kasten(0, 0, -10, A, B, 10, s, `url(#${id})`, WEISS)}${strich(d, 1.6)}${stelle("bank", id, 1.1, 1.5, 0, s, 3.2)}</g>`);
    const w = svg.lastElementChild, [r, l, a, b] = U, k = .3; this.M = [r + a / 2, l + b / 2]; this.moire = neu(w, "");
    this.rohr = neu(w, ""); this.beetA = neu(w, "");
    neu(w, kasten(r, l, 0, a, b, 20, s, `url(#${id})`, WEISS) + flaeche([[r + k, l + k, 20], [r + a - k, l + k, 20], [r + a - k, l + b - k, 20], [r + k, l + b - k, 20]], s, WEISS, 5) + flaeche([[r + k, l + k, 20], [r + a - k, l + k, 20], [r + a - k, l + k, 12], [r + k, l + k, 12]], s, WEISS, 3.5) + flaeche([[r + k, l + k, 20], [r + k, l + b - k, 20], [r + k, l + b - k, 12], [r + k, l + k, 12]], s, `url(#${id})`, 3.5));
    // Alles Wasser bleibt innerhalb des Beckens: Fläche und Ringe sind am Rand abgeschnitten
    const wasserrand = [[r + k, l + k, 12], [r + a - k, l + k, 12], [r + a - k, l + b - k, 12], [r + k, l + b - k, 12]].map(p => ipw(...p, s)), innen = [[r + k, l + k, 20], [r + a - k, l + k, 20], [r + a - k, l + b - k, 20], [r + k, l + b - k, 20]].map(p => ipw(...p, s)); this.rand = wasserrand;
    neu(w, `<clipPath id="p10e-k"><polygon points="${ecken(innen)}"/></clipPath><g clip-path="url(#p10e-k)"><polygon points="${ecken(wasserrand)}" fill="url(#p10e-m)"${linie(3.5)}/><g></g></g>`); this.ringe = w.lastElementChild.lastElementChild;
    neu(w, kasten(this.M[0] - .28, this.M[1] - .28, 12, .56, .56, 52, s, `url(#${id})`) + kasten(this.M[0] - .5, this.M[1] - .5, 64, 1, 1, 8, s, `url(#${id})`)); this.strahl = neu(w, ""); this.a = neu(w, ""); this.pumpe = neu(w, ""); this.p = neu(w, ""); this.b = neu(w, ""); this.beetB = neu(w, "");
  },
  // Pflanzkübel mit einem Bäumchen; beim Gießen wippen die Zweige
  beet(r, l, wipp) { const { s, id } = this, o = ipw(r + .5, l + .5, 24, s); return kasten(r, l, 0, 1, 1, 24, s, `url(#${id})`, WEISS) + flaeche([[r + .14, l + .14, 24], [r + .86, l + .14, 24], [r + .86, l + .86, 24], [r + .14, l + .86, 24]], s, `url(#${id})`, 3.5) + `<g transform="${lage(o[0], o[1], ` rotate(${r1(wipp)})`)}"><path d="M-6,4V-110H6V4Z" fill="${WEISS}"${linie(5)}/><g transform="translate(0 -54)"><path d="M-40,-46C-66,-50 -68,-84 -46,-92C-48,-120 -16,-134 2,-118C22,-132 52,-116 48,-92C70,-82 64,-50 40,-46C26,-36 10,-38 0,-44C-10,-38 -26,-36 -40,-46Z" fill="${WEISS}"${linie(5)}/><path d="M-26,-80q9,-9 18,0M10,-96q9,-9 18,0M4,-64q9,-9 18,0" fill="none"${linie(3.5)} stroke-linecap="round"/></g></g>`; },
  // Eimer am Bügel: (x, y) ist die Hand; ein: so weit steht er im Wasser, von unten abgeschnitten
  eimer(x, y, w, voll, ein = 0) { const u = mische(58, 22, ein), b = mische(17, 22, ein); return `<g transform="${lage(x, y, ` rotate(${r1(w)})`)}"><path d="M-23,20C-23,-7 23,-7 23,20" fill="none"${linie(3.5)}/>${vieleck([[-26, 18], [26, 18], [b, u], [-b, u]], WEISS, 5)}${voll ? `<path d="M-26,18H26L24,28Q12,22 0,28T-24,28Z" fill="url(#p10e-m)"${linie(3.5)}/>` : ""}</g>`; },
  zeige(f) {
    const { G, s, id, U: [r, l, a, b], M: [mr, ml], MP, PL } = this, S = (x, y, z = 0) => ipw(x, y, z, s), T = 24, ph = ganz(f, T) / T, hub = ph < .42 ? weichU(ph / .42) : 1 - weichU((ph - .42) / .58), nach = ganz(f - 4, T) / T, druck = Math.max(0, Math.sin(Math.PI * Math.min(nach / .8, 1)));
    setze(this.moire, NATUR.moire("p10e-m", 240 * .25 * Math.sin(PI2 * f / 240), { tinte: .8 }));
    // Pumpe: Drehpunkt oben am Stock, kurzer Arm zur Kolbenstange, langer Arm in beiden Händen
    const q = S(MP[0], MP[1], 46), w = mische(-26, 24, hub) * Math.PI / 180, arm = 40 * G, griff = [q[0] - arm * Math.cos(w), q[1] + arm * Math.sin(w)], kurz = [q[0] + 34 * Math.cos(w), q[1] - 34 * Math.sin(w)], ende = this.lang ? [q[0] + this.lang * Math.cos(w), q[1] - this.lang * Math.sin(w)] : kurz, kopf = S(MP[0] + .36, MP[1], 6), staenge = (d, dick) => `<path d="${d}" fill="none"${linie(dick)} stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${dick - 9}" stroke-linecap="round"/>`;
    setze(this.pumpe, kasten(MP[0] - .5, MP[1] - .4, 0, 1.1, .8, 6, s, `url(#${id})`) + `<path d="M${r1(kurz[0])},${r1(kurz[1])}V${r1(kopf[1] - 34)}"${linie(5)}/>` + vieleck([[kurz[0] - 15, kopf[1] - 44], [kurz[0] + 15, kopf[1] - 44], [kurz[0] + 15, kopf[1] + 2], [kurz[0] - 15, kopf[1] + 2]], `url(#${id})`, 5) + kasten(MP[0] - .17, MP[1] - .17, 6, .34, .34, 40, s, `url(#${id})`) + staenge(`M${ecken([griff])}L${ecken([ende])}`, 15) + (this.lang ? staenge(`M${ecken([[ende[0] + 46, ende[1] - 23]])}L${ecken([[ende[0] - 46, ende[1] + 23]])}`, 15) : "") + `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="8" fill="${WEISS}"${linie(4)}/>`);
    const o = S(...PL), beug = weichU(hub), stem = { wer: "schieber", g: G, x: o[0], y: o[1], blick: 90, lid: MENSCH.lid(ganz(f, 240), 3), beine: [{ fuss: [o[0] + 7 * G, o[1] + 2] }, { fuss: [o[0] - 10 * G, o[1] - 6] }], huefte: [-1 + 3 * beug, 1 + 5 * beug], lehne: mische(-3, 26, beug), kopf: { neig: mische(-2, -10, beug) }, mund: hub > .5 ? "gepresst" : "klein", augen: hub > .6 ? "zu" : "punkt", arme: [{ zu: [griff[0] + 3, griff[1]], hand: "faust", haelt: true }, { zu: [griff[0] + 17, griff[1] - 5], hand: "faust", haelt: true }] };
    setze(this.p, MENSCH.zeichne(stem));
    // Rohr zum Becken: jeder Hub läuft als Beule hindurch
    const A = S(MP[0] + .6, MP[1], 3), K = S(mr, MP[1], 3), E = S(mr, l + b, 3), L1 = Math.hypot(K[0] - A[0], K[1] - A[1]), L2 = Math.hypot(E[0] - K[0], E[1] - K[1]), auf = t => t < L1 ? [mische(A[0], K[0], t / L1), mische(A[1], K[1], t / L1)] : [mische(K[0], E[0], (t - L1) / L2), mische(K[1], E[1], (t - L1) / L2)], rohr = `M${ecken([A])}L${ecken([K])}L${ecken([E])}`; let beulen = "", innen = "";
    for (let j = 0; j < 2; j++) { const t = (ph + j) / 2 * (L1 + L2 + 60) - 30, gr = Math.min(1, t / 26, (L1 + L2 - t) / 26); if (gr > 0) { const [x, y] = auf(t); beulen += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(12 + 15 * gr)}" ry="${r1(11 + 9 * gr)}" fill="${INK}"/>`; innen += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(7 + 15 * gr)}" ry="${r1(6 + 9 * gr)}" fill="${WEISS}"/>`; } }
    setze(this.rohr, `<path d="${rohr}" fill="none"${linie(26)}/>${beulen}<path d="${rohr}" fill="none" stroke="${WEISS}" stroke-width="16" stroke-linejoin="round"/>${innen}`);
    // vier Strahlen, ihre Weite folgt dem Hub und endet weit vor dem Beckenrand
    const weite = .74 + .16 * druck; let st = "", ri = ""; [[-1, 0], [0, -1], [1, 0], [0, 1]].forEach(([x, y]) => { const p0 = S(mr + x * .45, ml + y * .45, 72), p1 = S(mr + x * weite * .85, ml + y * weite * .85, 88 + 12 * druck + (this.lang ? this.mehr(f) : 0)), p2 = S(mr + x * weite, ml + y * weite, 12), dd = `M${ecken([p0])}Q${ecken([p1])} ${ecken([p2])}`; st += `<path d="${dd}" fill="none"${linie(19)} stroke-linecap="round"/><path d="${dd}" fill="none" stroke="${WEISS}" stroke-width="10" stroke-linecap="round"/><path d="${dd}" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="16 14" stroke-dashoffset="${r1(-ganz(f, 10) * 3)}"/>`; for (let j = 0; j < 2; j++) { const g = (ph + j) / 2; ri += `<g transform="${boden(mr + x * weite, ml + y * weite, 12, s)}"><circle r="${(.1 + .34 * g).toFixed(3)}" fill="none" stroke="${INK}" stroke-width="${(.035 * (1 - g) + .01).toFixed(3)}"/></g>`; } });
    setze(this.ringe, ri); setze(this.strahl, st);
    // zwei holen Wasser und gießen damit die Bäumchen: schöpfen, gehen, gießen, zurück. Der Eimer hängt immer in derselben Hand
    const gast = (g, wer, t, W, B, wasserBei, giessBei, blicke, hand, saat) => {
      const x = ganz(t, 240), [zuW, zuB] = [S(...W), S(...B)], [bW, bHin, bB, bHer] = blicke, takt = 10, weg = Math.hypot(zuB[0] - zuW[0], zuB[1] - zuW[1]), schritt = weg / G / 5, dreh = (von, nach, u) => von + (((nach - von + 540) % 360) - 180) * weichU(u), steht = (p, c) => ({ x: p[0], y: p[1], blick: c, beine: steh(p[0], p[1], c, G) });
      let p, voll = x >= 24 && x < 146, ein = 0, kipp = 0, wasser = ""; const D = 60;
      if (x < 46) p = steht(zuW, bW); else if (x < 58) p = { ...steht(zuW, 0), blick: dreh(bW, bHin, (x - 46) / 12), beine: MENSCH.misch({ beine: steh(...zuW, bW, G) }, { beine: steh(...zuW, bHin, G) }, weichU((x - 46) / 12)).beine };
      else if (x < 58 + D) p = MENSCH.gang(x, { von: zuW, bis: zuB, ab: 58, g: G, takt, schritt, blick: bHin }); else if (x < 160) p = { ...steht(zuB, bB), blick: dreh(bHin, bB, (x - 58 - D) / 10) }; else if (x < 172) p = { ...steht(zuB, 0), blick: dreh(bB, bHer, (x - 160) / 12), beine: MENSCH.misch({ beine: steh(...zuB, bB, G) }, { beine: steh(...zuB, bHer, G) }, weichU((x - 160) / 12)).beine };
      else if (x < 172 + D) p = MENSCH.gang(x, { von: zuB, bis: zuW, ab: 172, g: G, takt, schritt, blick: bHer }); else p = { ...steht(zuW, bW), blick: dreh(bHer, bW, (x - 232) / 8) };
      p = { wer, g: G, lid: MENSCH.lid(x, saat), kopf: {}, huefte: [0, 0], lehne: 0, mund: "laecheln", ...p }; const frei = p.arme || [{ winkel: [8, 6] }, { winkel: [8, 6] }], ruhig = [0, 1].map(i => i === hand ? { winkel: [7, 5], hand: "faust" } : frei[i]); p.arme = ruhig;
      // hinab ins Wasser und wieder herauf, beide Hände am Bügel
      const taucht = x < 46 ? Math.min(weichU(x / 12), 1 - weichU((x - 30) / 14)) : 0, giesst = x > 124 && x < 162 ? Math.min(weichU((x - 124) / 10), 1 - weichU((x - 150) / 11)) : 0, wo = taucht > 0 ? wasserBei : giessBei, m = Math.max(taucht, giesst);
      if (m > 0) { const z = S(...wo), ha = MENSCH.stelle(p).haende, h = ha[hand], h2 = ha[1 - hand], am = [mische(h[0], z[0], m), mische(h[1], z[1], m) - 26 * Math.sin(Math.PI * m)]; const and = 1 - hand; p.lehne = 17 * m; p.kopf = { neig: 9 * m }; p.huefte = [0, 3 * m]; p.arme = [0, 1].map(i => i === hand ? { zu: am, hand: "faust", haelt: true } : { zu: [mische(h2[0], am[0] + (i ? 5 : -5), m), mische(h2[1], am[1] + 2, m)], hand: "faust" }); ein = taucht > .8 ? weichU((taucht - .8) / .2) : 0; }
      const q = MENSCH.stelle(p).haende[hand], pendel = p.unterwegs ? 7 * Math.sin((x - 58) / takt * Math.PI) : 0; if (giesst > .5) kipp = 78 * weichU((giesst - .5) / .4) * (giessBei[3] || 1);
      if (Math.abs(kipp) > 55 && x > 132 && x < 150) { const lx = q[0] + Math.sign(kipp) * 34, ly = q[1] + 26, z = S(...giessBei.slice(0, 2), 24), u = anteil(x, 132, 6); wasser = `<path d="M${r1(lx - 5)},${r1(ly)}Q${r1(lx + Math.sign(kipp) * 12)},${r1(ly + 6)} ${r1(lx + Math.sign(kipp) * 13)},${r1(mische(ly + 8, z[1] + 14, u))}h${7 * Math.sign(kipp)}Q${r1(lx + Math.sign(kipp) * 20)},${r1(ly - 6)} ${r1(lx - 3)},${r1(ly - 10)}Z" fill="${WEISS}"${linie(3.5)}/>`; }
      const e = this.eimer(q[0], q[1], pendel + kipp, voll && !(x > 140), ein) + wasser, st_ = Math.sin(p.blick * Math.PI / 180), rueck = Math.cos(p.blick * Math.PI / 180) < -.2, nah = (hand === 0) === (st_ > 0), vorKoerper = m > .15 ? !rueck : nah;
      setze(g, MENSCH.zeichne({ ...p, ...(vorKoerper ? { ding: e } : { hinten: e }) })); return x > 130 && x < 175 ? 5 * Math.exp(-(x - 130) / 16) * Math.sin((x - 130) * .5) : 0;
    };
    if (this.lang) return this.helfen(f, gast, ende, hub, S);
    const wa = gast(this.a, "lang", f + 30, [r + a + .62, 4.6], [r + a + .62, 2.0], [r + a - .5, 4.5, 30], [7.3, 1.1, 44, -1], [225, 135, 135, 315], 0, 4), wb = gast(this.b, "glatze", f + 54, [mr + .7, l + b + .72], [7.2, l + b + .72], [mr + .75, l + b - .55, 30], [8.12, l + b + .82, 40, 1], [135, 45, 45, 225], 0, 9);
    setze(this.beetA, this.beet(7.1, .35, wa)); setze(this.beetB, this.beet(8.35, l + b + .5, wb));
  }
};

/* ---- 891 Alle pumpen mit ----
   Beginnt wie der Brunnen (103). Dann stellen die beiden ihre Eimer ab und nehmen das andere Ende des Hebels. */
const p10Mitpumpen = {
  ...p10Brunnen, n: 336, lang: 108,
  mehr(f) { return 34 * MENSCH.weich(anteil(f, 200, 40)); },
  helfen(f, gast, ende, hub, S) {
    const { s, G, U: [r, l, a, b], M: [mr] } = this, A = [r + a + .62, 4.6], B = [mr + .7, l + b + .72], ruhe = [{ winkel: [7, 5], hand: "faust" }, { winkel: [8, 6] }], bg = f => 1 - weichU(f);
    let wa = 0, wb = 0;
    const hilft = (gr, wer, ab, von, blick, wege, platz, griffe, saat, linkeHand) => {
      const p0 = { x: von[0], y: von[1], g: G, blick, wer, saat, mund: "laecheln", arme: ruhe, lehne: 0, huefte: [0, 0], kopf: { neig: 0 } }, h = MENSCH.stelle({ ...p0, beine: steh(...von, blick, G) }).haende[0], platzE = [h[0], h[1] + 27];
      const liste = [[ab, 13, { arme: [{ zu: platzE, hand: "faust" }, ruhe[1]], lehne: 17, huefte: [0, 3], kopf: { neig: 9 } }], [ab + 15, 11, { arme: [{ winkel: [8, 6] }, { winkel: [8, 6] }], lehne: 0, huefte: [0, 0], kopf: { neig: 0 } }]];
      let t = ab + 26, x = von[0], y = von[1], bl = blick;
      for (const [zx, zy, wohin] of wege) { liste.push([t, 9, { blick: bl + (((wohin - bl + 540) % 360) - 180) }]); t += 9; const o = { y: zy, takt: 7.5, schritt: 22, blick: wohin }; liste.push([t, "geh", zx, o]); t += Math.ceil(MENSCH.gang(0, { von: [x, y], bis: [zx, zy], g: G, ab: 0, ...o }).dauer); [x, y, bl] = [zx, zy, wohin]; }
      liste.push([t, 9, { blick: 270 }]); t += 9;
      let p = spiel(f, p0, liste); const u = weichU(anteil(f, t, 12));
      if (u > 0) { const beug = weichU(1 - hub) * u; p = { ...p, lehne: mische(0, 26, beug), huefte: [-3 * beug, 5 * beug], kopf: { neig: -10 * beug }, mund: beug > .5 ? "gepresst" : "froh", arme: griffe(ende).map((z, i) => ({ von: { winkel: [8, 6] }, nach: { zu: z, hand: "faust", haelt: true }, t: u })) }; }
      const eimer = f < ab + 13 ? null : this.eimer(platzE[0], platzE[1], 0, false), q = MENSCH.stelle(p).haende[0];
      setze(gr, (eimer || "") + MENSCH.zeichne(eimer ? p : { ...p, ding: this.eimer(q[0], q[1], 0, false) }));
    };
    const ta = f + 130, tb = f + 124;
    if (ta < 240) wa = gast(this.a, "lang", ta, A, [r + a + .62, 2.0], [r + a - .5, 4.5, 30], [7.3, 1.1, 44, -1], [225, 135, 135, 315], 0, 4);
    else hilft(this.a, "lang", 110, S(...A), 225, [[78, 618, 315], [-240, 388, 225]], 0, e => [[e[0] + 22, e[1] - 10], [e[0] + 38, e[1] - 19]], 4);
    if (tb < 240) wb = gast(this.b, "glatze", tb, B, [7.2, l + b + .72], [mr + .75, l + b - .55, 30], [8.12, l + b + .82, 40, 1], [135, 45, 45, 225], 0, 9);
    else hilft(this.b, "glatze", 116, S(...B), 135, [[-318, 424, 225]], 0, e => [[e[0] - 38, e[1] + 19], [e[0] - 22, e[1] + 11]], 9);
    setze(this.beetA, this.beet(7.1, .35, wa)); setze(this.beetB, this.beet(8.35, l + b + .5, wb));
  }
};

/* ---- 104 Flickenteppich --------------------------------------------------- */
const p10Flicken = {
  n: 270,
  baue(svg) {
    const id = "p10f-r", B = this.B = 344, Hh = this.Hh = 252; svg.innerHTML = grund(id, `<g></g><g></g><g></g>`); const [g, naht, nadel] = svg.querySelectorAll("svg > g"); this.naht = naht; this.nadel = nadel;
    const namen = ["pflanze", "fahrrad", "buch", "mikrofon", "werkzeugkiste", "glas", "laptop", "waage", "wohnhaus", "traktor", "tischtennisplatte", "nest"];
    // Stoffe: glatt, Raster, Streifen, Karo aus Haarlinien
    const stoff = j => { let d = ""; if (j === 2) for (let x = -B / 2 + 22; x < B / 2; x += 24) d += `M${x},${-Hh / 2}V${Hh / 2}`; if (j === 3) { for (let x = -B / 2 + 28; x < B / 2; x += 36) d += `M${x},${-Hh / 2}V${Hh / 2}`; for (let y = -Hh / 2 + 18; y < Hh / 2; y += 36) d += `M${-B / 2},${y}H${B / 2}`; } return rechteck(-B / 2, -Hh / 2, B, Hh, j === 1 ? `url(#${id})` : j === 0 ? WEISS : PAPIER, 6) + (d ? strich(d, 2) : ""); };
    // Reihenfolge der Nadel: Zeile für Zeile, hin und zurück
    this.f = namen.map((n, k) => { const y = k >> 2, x = y % 2 ? 3 - k % 4 : k % 4, e = neu(g, stoff([0, 1, 2, 3, 2, 0, 3, 1, 3, 2, 1, 0][k])), m = neu(e, rechteck(-108, -104, 216, 208, WEISS, 4) + `<g>${teil("flick-" + n, id)}</g>`), t = m.lastElementChild, q = t.getBBox(), sk = Math.min(184 / q.width, 176 / q.height); t.setAttribute("transform", `scale(${sk.toFixed(3)}) translate(${r1(-q.x - q.width / 2)} ${r1(-q.y - q.height / 2)})`);
      return { e, x: (x - 1.5) * B, y: (y - 1) * Hh, X: (x - 1.5) * B * 1.27 + 46 * (zufall(k) - 0.5), Y: (y - 1) * Hh * 1.33 + 34 * (zufall(k + 20) - 0.5), w: 16 * (zufall(k + 40) - 0.5), k, sp: x, z: y }; });
  },
  zeige(f) {
    const { B, Hh } = this, T = k => 14 + k * 15, zurueck = weg(f, 246, 20), MX = 960, MY = 486; let g = "";
    const lage = p => { const u = p.k ? weg(f, T(p.k) - 9, 13) : weg(f, 8, 13), v = u * (1 - zurueck), welle = f > 198 && f < 246 ? 16 * Math.sin((f - 198) / 48 * Math.PI) * Math.sin((f - 198) * 0.3) : 0; return [MX + mische(p.X, p.x, v), MY + mische(p.Y, p.y, v) + welle, mische(p.w, 0, v), v]; };
    const O = this.f.map(lage); this.f.forEach((p, k) => schiebe(p.e, O[k][0], O[k][1], ` rotate(${r1(O[k][2])})`));
    // Nahtstücke: jedes gehört zu zwei Flicken und wird gestickt, wenn die Nadel dort ist
    const stich = (x0, y0, x1, y1, u, quer) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 30); let d = ""; for (let i = 0; i < n; i++) if ((i + 0.6) / n <= u) { const x = mische(x0, x1, (i + 0.5) / n), y = mische(y0, y1, (i + 0.5) / n); d += quer ? `M${r1(x - 9)},${r1(y - 16)}l18,32` : `M${r1(x - 16)},${r1(y - 9)}l32,18`; } return d; };
    let d = "", spitze = null; const finde = (sp, z) => this.f.findIndex(p => p.sp === sp && p.z === z);
    this.f.forEach((p, k) => { if (!k) return; const a = T(k), [x, y] = O[k], r = p.z % 2 ? 1 : -1, oben = p.z > 0;
      // seitliche Naht zum Vorgänger, dann die Naht zur Zeile darüber
      const seit = this.f[k - 1].z === p.z, t1 = seit ? 7 : 0, u1 = seit ? anteil(f, a, t1) : 1, u2 = oben ? anteil(f, a + t1, 15 - t1 - 1) : 0;
      if (seit) { const X = x + r * B / 2, y0 = y + (oben ? 1 : -1) * Hh / 2 * 0.94, y1 = y - (oben ? 1 : -1) * Hh / 2 * 0.94; if (u1 > 0) d += stich(X, y0, X, y1, u1, false); if (f >= a && f < a + t1) spitze = [X, mische(y0, y1, u1)]; }
      if (oben) { const Y = y - Hh / 2, x0 = x + r * B / 2 * 0.94, x1 = x - r * B / 2 * 0.94; if (u2 > 0) d += stich(x0, Y, x1, Y, u2, true); if (f >= a + t1 && f < a + 15) spitze = [mische(x0, x1, u2), Y]; }
      else if (f >= a + t1 && f < a + 15) { const v = (f - a - t1) / (15 - t1); spitze = [mische(x + r * B / 2, x - r * B / 2, v), y + Hh / 2 * mische(0.94, k === 3 ? 1 : -0.94, v) * (1)]; } });
    const E = T(11) + 15, wegU = zurueck; setze(this.naht, d && wegU < 0.02 ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="13"/><path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="6"/>` : "");
    // Nadel mit Faden, taucht im Takt der Stiche
    if (f < T(1)) { const u = weg(f, 2, T(1) - 2), z = [O[0][0] + B / 2, O[0][1] - Hh / 2]; spitze = [mische(2300, z[0], u), mische(-200, z[1], u)]; } else if (f >= E) { const u = weg(f, E, 22), p = O[11]; spitze = [mische(p[0] + B / 2 * 0.94, 2400, u), mische(p[1] - Hh / 2, -260, u)]; }
    if (!spitze || f > E + 24) { setze(this.nadel, ""); return; }
    const hub = 20 * Math.abs(Math.sin(f * 1.05)), [x, y] = [spitze[0] + hub, spitze[1] - hub], faden = `M${r1(x + 206)},${r1(y - 206)}C${r1(x + 330)},${r1(y - 250)} ${r1(x + 250)},${r1(y + 40 + 30 * Math.sin(f * 0.2))} ${r1(x + 420)},${r1(y - 90)}S${r1(x + 700)},${r1(y - 420)} ${r1(x + 1100)},${r1(y - 520)}`;
    setze(this.nadel, `<path d="${faden}" fill="none"${linie(13)}/><path d="${faden}" fill="none" stroke="${GRUEN}" stroke-width="6"/><g transform="translate(${r1(x)} ${r1(y)}) rotate(45)">${vieleck([[0, 0], [-13, -70], [-13, -290], [0, -308], [13, -290], [13, -70]], WEISS, 6)}<path d="M0,-284V-248"${linie(8)}/></g>`);
  }
};

/* ---- 126 Auf Sand gebaut --------------------------------------------------- */
const p10Sand = {
  n: 330,
  baue(svg) {
    const id = "p10g-r", X = this.X = 700, Y = this.Y = 520, H2 = this.H2 = 420, W2 = this.W2 = 330, E = this.E = 15;
    svg.innerHTML = grund(id, `<defs><clipPath id="p10g-o"><path/></clipPath><clipPath id="p10g-u"><path/></clipPath></defs>${NATUR.platte(250, 1640, 976, { tiefe: 60 })}<g></g><g clip-path="url(#p10g-o)"><g></g><g></g></g><g clip-path="url(#p10g-u)"><g></g></g><g></g><g></g>`);
    this.clip = [...svg.querySelectorAll("clipPath path")]; const g = [...svg.querySelectorAll("svg > g")]; this.glas = g[0]; [this.haus, this.oben] = g[1].children; this.unten = g[2].firstChild; this.rahmen = g[3]; this.fig = g[4]; this.id = id;
    // Portal von vorn: Stufen, vier Säulen, Giebel, Fahne; Fuß bei (0, 0), 270 breit
    const saeule = x => rechteck(x - 13, -150, 26, 112, WEISS, 4) + rechteck(x - 18, -158, 36, 12, WEISS, 4) + strich(`M${x - 4},-142V-42M${x + 5},-142V-42`, 2);
    this.portal = [-1, 0, 1].map((_, i) => rechteck(-140 + i * 9, -13 * (i + 1), 280 - i * 18, 13, i % 2 ? `url(#${id})` : WEISS, 4)).join("") + rechteck(-108, -150, 216, 112, `url(#${id})`, 4) + rechteck(-27, -128, 54, 89, WEISS, 4) + strich("M0,-128V-40", 4) + [-100, -50, 50, 100].map(saeule).join("") + rechteck(-128, -178, 256, 20, WEISS, 5) + vieleck([[-138, -178], [138, -178], [0, -240]], WEISS, 5) + vieleck([[-74, -188], [74, -188], [0, -222]], `url(#${id})`, 3) + `<path d="M0,-240V-272"${linie(5)}/>` + vieleck([[0, -272], [40, -262], [0, -250]], WEISS, 4);
  },
  /* Glashälfte als Punktliste, gedreht um die Taille; q = −1 oben, 1 unten */
  haelfte(q, w) { const { X, Y, H2, W2, E } = this, c = Math.cos(w), s = Math.sin(w); return [[-E, 0], [E, 0], [W2, q * H2], [-W2, q * H2]].map(([x, y]) => [X + x * c - y * s, Y + x * s + y * c]); },
  zeige(f) {
    const { X, Y, H2, W2, id } = this, RINNT = 24, ENDE = 214, DREH = 252, t = anteil(f, RINNT, ENDE - RINNT), dr = f >= DREH ? weg(f, DREH, 34) : 0, w = dr * Math.PI, ruht = f >= DREH + 34, v = ruht ? 1 : 1 - t;
    const o = this.haelfte(-1, ruht ? 0 : w), u = this.haelfte(1, ruht ? 0 : w), wort = p => "M" + ecken(p) + "Z"; this.clip[0].setAttribute("d", wort(o)); this.clip[1].setAttribute("d", wort(u));
    const sand = (p, mehr = "") => `<path d="${p}" fill="url(#${id})"${linie(5)}/>${mehr}`;
    // oben: Trichter im Sand; unten: Haufen
    const hO = 165 * Math.sqrt(v), yO = Y - hO, tr = v > 0 && v < 1 ? 26 * Math.sqrt(v) : 0; setze(this.oben, v > 0.002 ? sand(`M${X - 400},${r1(yO)}L${X - 60},${r1(yO + 2)}L${X},${r1(yO + tr)}L${X + 60},${r1(yO + 2)}L${X + 400},${r1(yO)}V${Y + 40}H${X - 400}Z`) : "");
    const hoehe = ruht ? 0 : 112 * t; let un = "";
    if (dr > 0 && !ruht) { const y = mische(Y + H2 - 80, Y - 165, dr); un = sand(`M${X - 700},${r1(y)}L${X},${r1(y - 30 * (1 - dr))}L${X + 700},${r1(y)}V${Y + 900}H${X - 700}Z`); }
    else if (hoehe > 0) { const sp = Math.min(60 + hoehe * 3.2, 400); un = sand(`M${r1(X - sp)},${r1(Y + H2 + 30 - hoehe * 0.62)}L${X},${r1(Y + H2 - 6 - hoehe)}L${r1(X + sp)},${r1(Y + H2 + 30 - hoehe * 0.62)}V${Y + H2 + 40}H${r1(X - sp)}Z`); }
    // Strahl aus Körnern
    if (t > 0 && t < 1) { const ziel = Y + H2 - 6 - hoehe; un = `<path d="M${X},${Y - 10}V${r1(ziel)}" stroke="${INK}" stroke-width="9" stroke-dasharray="7 9" stroke-dashoffset="${-(f * 8 % 16)}"/><path d="M${X - 7},${Y + 30}V${r1(ziel)}M${X + 7},${Y + 60}V${r1(ziel)}" stroke="${INK}" stroke-width="3.5" stroke-dasharray="5 19" stroke-dashoffset="${-(f * 9 % 24)}"/>` + un; for (let i = 0; i < 6; i++) { const q = ganz(f * 0.09 + i / 6, 1), a = (zufall(i) - 0.5) * 150; un += `<rect x="${r1(X + a * q)}" y="${r1(ziel - 34 * 4 * q * (1 - q) * zufall(i + 5) + 40 * q * q)}" width="6" height="6"/>`; } }
    setze(this.unten, un);
    // Portal sinkt mit dem Sand, tiefer als er selbst, und kippt; Körner lösen sich von den Stufen
    const neu_ = ruht ? weg(f, DREH + 40, 16) : 1, sink = ruht ? 250 * (1 - neu_) : 12 + 290 * Math.pow(t, 1.8), kipp = ruht ? 0 : 17 * Math.pow(t, 1.5) + (t > 0 && t < 0.9 ? 0.7 * Math.sin(f * 0.6) : 0), weg2 = !ruht && t >= 0.97; let h = weg2 ? "" : `<g transform="translate(${r1(X + 20 * t)} ${r1(yO + sink)}) rotate(${r1(kipp)})">${this.portal}</g>`;
    if (t > 0 && t < 0.93) for (let i = 0; i < 16; i++) { const q = ganz(f * 0.055 + zufall(i), 1), seite = i % 2 ? 1 : -1, x = X + seite * (60 + 80 * zufall(i + 9)) * (1 - 0.5 * t) + seite * 26 * q; h += `<rect x="${r1(x)}" y="${r1(yO - (60 + 90 * zufall(i + 3)) * (1 - t) * (1 - q * q))}" width="8" height="8"/>`; }
    setze(this.haus, h);
    // Gestell und Glas
    const grad = r1(ruht ? 0 : w * 180 / Math.PI), pl = y => rechteck(-W2 - 50, y, 2 * W2 + 100, 36, INK, 7); setze(this.rahmen, `<g transform="translate(${X} ${Y}) rotate(${grad})">${pl(-H2 - 36)}${pl(H2)}<path d="M${-W2 - 22},${-H2}V${H2}M${W2 + 22},${-H2}V${H2}"${linie(20)}/><path d="M${-W2 - 22},${-H2 + 3}V${H2 - 3}M${W2 + 22},${-H2 + 3}V${H2 - 3}" stroke="${WEISS}" stroke-width="8"/><path d="M${-W2},${-H2}L-15,0L${-W2},${H2}M${W2},${-H2}L15,0L${W2},${H2}" fill="none"${linie(8)}/></g>`);
    setze(this.glas, `<path d="${wort(o)}${wort(u)}" fill="${WEISS}"/>`);
    // Bauherr: stolz mit der Hand an der Hüfte, stutzt, fasst sich an den Kopf, wartet mit wippendem Fuß auf das Umdrehen
    const G = 3.5, P = { wer: "fedora", g: G, x: 1440, y: 980, blick: 270, lid: MENSCH.lid(f, 3) }, ruhig = steh(1440, 980, 270, G), HUF = { winkel: [-42, 88], hand: "faust" };
    const stolz = { ...P, beine: ruhig, lehne: -4, kopf: { neig: -5 }, augen: "froh", mund: "froh", arme: [{}, HUF] };
    const merkt = { ...P, beine: ruhig, lehne: 5, kopf: { neig: 4, dx: 0 }, augen: "gross", brauen: "hoch", mund: "klein", arme: [{ winkel: [46, 48], hand: "offen" }, { winkel: [28, 58], hand: "offen" }] };
    const fasst = { ...P, beine: ruhig, lehne: 3 + 1.2 * Math.sin(f * .16), kopf: { neig: 5 + 2 * Math.sin(f * .16 - .5) }, augen: "gross", brauen: "sorge", mund: "welle" }; { const k = MENSCH.stelle({ ...fasst, ding: "@@" }).kopf; fasst.arme = [{ zu: [k[0] - 8 * G, k[1] + 5 * G], hand: "offen", lage: "hinten" }, { zu: [k[0] + 7 * G, k[1] + 3 * G], hand: "offen", ellbogen: 1 }]; }
    const tipp = Math.max(0, Math.sin((f - 256) * .42)) * anteil(f, 256, 6) * (1 - anteil(f, 292, 6)), wartend = { ...P, blick: 315, beine: steh(1440, 980, 315, G), kopf: { neig: 3 }, seh: [-.7, -.2], mund: "schief", brauen: "skeptisch", arme: [{ winkel: [-30, 85], hand: "faust" }, { winkel: [-34, 88], hand: "faust" }] };
    wartend.beine = wartend.beine.map((b, i) => i ? b : { ...b, winkel: -16 * tipp });
    const wechselt = (a, b, ab, n) => MENSCH.misch(a, b, weich(f, ab, n));
    setze(this.fig, MENSCH.zeichne(f < 100 ? wechselt(stolz, merkt, 74, 12) : f < 230 ? wechselt(merkt, fasst, 134, 12) : f < 270 ? MENSCH.wechsel(fasst, wartend, anteil(f, 234, 16)) : MENSCH.wechsel(wartend, stolz, anteil(f, 302, 14))));
  }
};

/* ---- 141 Marktplatz aus dem Laptop ----------------------------------------- */
const p10Markt = {
  n: 304, G: 2.1,
  baue(svg) {
    const s = this.s = 2.4, id = this.id = "p10h-r", A = this.A = 6.9, B = this.B = 10; let t = "";
    // Tasten sind das Pflaster des Platzes
    for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) { if (i === 5 && j > 3 && j < 8) continue; const r = 0.75 + i * 0.86, l = 0.42 + j * 0.77; t += `<polygon points="${ecken([[r, l], [r + 0.72, l], [r + 0.72, l + 0.63], [r, l + 0.63]].map(p => ipw(p[0], p[1], 0, s)))}"/>`; }
    svg.innerHTML = grund(id, `<g transform="translate(1050 500)">${kasten(0, 0, -13, A, B, 13, s, `url(#${id})`, PAPIER)}<g fill="${WEISS}"${linie(2.2)}>${t}${`<polygon points="${ecken([[5.05, 3.5], [5.77, 3.5], [5.77, 6.44], [5.05, 6.44]].map(p => ipw(p[0], p[1], 0, s)))}"/>`}</g></g>`);
    const w = svg.lastElementChild; this.deckelH = neu(w, "");
    // Stände: Tisch, vier Stangen, gestreiftes Dach; dazu, was dort angeboten wird
    const stand = (l, k) => { const r = 1.0, a = 1.1, b = 2.3, st = (x, y, h) => `<path d="M${ecken([ipw(x, y, 0, s)])}V${r1(ipw(x, y, h, s)[1])}"${linie(9)}/><path d="M${ecken([ipw(x, y, 0, s)])}V${r1(ipw(x, y, h, s)[1])}" stroke="${WEISS}" stroke-width="3"/>`; let g = st(r, l + 0.05, 84) + st(r, l + b - 0.05, 84) + kasten(r, l, 0, a, b, 24, s, `url(#${id})`) + k.map(([n, y]) => stelle("markt-" + n, id, r + 0.2, l + y, 24, s, 2.6)).join("") + st(r + a, l + 0.05, 68) + st(r + a, l + b - 0.05, 68); const N = 6; for (let i = 0; i < N; i++) { const y0 = l - 0.12 + i * (b + 0.24) / N, y1 = l - 0.12 + (i + 1) * (b + 0.24) / N, fi = i % 2 ? `url(#${id})` : WEISS; g += flaeche([[r - 0.15, y0, 86], [r - 0.15, y1, 86], [r + a + 0.25, y1, 66], [r + a + 0.25, y0, 66]], s, fi, 4) + flaeche([[r + a + 0.25, y0, 66], [r + a + 0.25, y1, 66], [r + a + 0.25, (y0 + y1) / 2, 56]], s, fi, 4); } return g; };
    this.staende = [[0.5, [["pflanze", 0.3], ["glas", 1.4]], 62], [3.75, [["werkzeugkiste", 0.6]], 70], [7.0, [["buch", 0.3], ["laptop", 1.2]], 78]].map(([l, k, ab], i) => { const e = neu(w, `<clipPath id="p10h-k${i}"><path/></clipPath><g clip-path="url(#p10h-k${i})"><g>${stand(l, k)}</g></g>`), c = [[1.0 - 0.6, l - 0.6], [2.1 + 0.5, l - 0.6], [2.1 + 0.5, l + 2.9], [1.0 - 0.6, l + 2.9]].map(p => ipw(p[0], p[1], 0, s)); e.querySelector("path").setAttribute("d", `M${ecken([c[3]])}L${ecken([c[2]])}L${ecken([c[1]])}V-700H${r1(c[3][0])}Z`); return { e, g: e.lastElementChild.firstChild, ab }; });
    this.P = [["afro", 3.9, 8.7, 92, 90], ["helm", 4.3, 5.0, 98, 0], ["brille", 4.3, 1.5, 104, 270]].map(([wer, r, l, ab, blick], i) => { const q = ipw(r, l, 0, s), e = neu(w, `<clipPath id="p10h-f${i}"><rect x="${r1(q[0] - 260)}" y="${r1(q[1] - 560)}" width="520" height="${r1(560 + 7)}"/></clipPath><g><g></g></g>`); return { wer, blick, q, e, rahmen: e.lastElementChild, g: e.lastElementChild.firstChild, ab, i }; });
    this.uhr = neu(w, "");
  },
  zeige(f) {
    const s = this.s, A = this.A, B = this.B, id = this.id, ZU = 268, zu = weg(f, ZU, 14), auf = weg(f, 14, 34) - weg(f, 276, 22), w = mische(0.012, 1.86, auf), Lg = 6.7, E = 27;
    // Deckel: dreht um die hintere Kante, geschlossen liegt er auf der Tastatur
    const e = (u, l, d = 0) => ipw(Lg * u * Math.cos(w) - d * Math.sin(w), l, Lg * u * Math.sin(w) * E + d * Math.cos(w) * E + 2, s), innen = w > 0.52; let g = "";
    const ganz_ = vieleck([e(0, 0), e(1, 0), e(1, B), e(0, B)], innen ? WEISS : `url(#${id})`, 6), dick = 0.3;
    if (innen) { const q = (u0, u1, l0, l1, fill, wi) => vieleck([e(u0, l0), e(u1, l0), e(u1, l1), e(u0, l1)], fill, wi); g = vieleck([e(0, 0, -dick), e(1, 0, -dick), e(1, 0), e(0, 0)], `url(#${id})`, 5) + ganz_ + q(0.07, 0.94, 0.35, B - 0.35, PAPIER, 4);
      // Häuserzeile auf dem Bildschirm, sie wächst nach dem Öffnen
      const h = weg(f, 44, 18) * (1 - zu); if (h > 0.01) [[0.8, 1.5, 0.46, 1], [2.3, 1.3, 0.62, 0], [3.6, 1.9, 0.5, 1], [5.5, 1.2, 0.68, 0], [6.7, 1.6, 0.44, 1], [8.3, 1.2, 0.58, 0]].forEach(([l, b, hh, gi]) => { const o = 0.07 + hh * h; g += vieleck(gi ? [e(0.07, l), e(o, l), e(o + 0.1 * h, l + b / 2), e(o, l + b), e(0.07, l + b)] : [e(0.07, l), e(o, l), e(o, l + b), e(0.07, l + b)], WEISS, 4); if (h > 0.8) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) g += q(o - 0.14 - i * 0.15, o - 0.06 - i * 0.15, l + b * (0.2 + 0.36 * j), l + b * (0.42 + 0.36 * j), `url(#${id})`, 2.5); });
    } else g = vieleck([e(1, 0, dick), e(1, B, dick), e(1, B), e(1, 0)], WEISS, 5) + vieleck([e(0, B, dick), e(1, B, dick), e(1, B), e(0, B)], `url(#${id})`, 5) + vieleck([e(0, 0, dick), e(1, 0, dick), e(1, B, dick), e(0, B, dick)], WEISS, 6);
    setze(this.deckelH, g);
    // Stände und Leute steigen aus den Tasten
    const steig = ab => { const u = anteil(f, ab, 14); return (u <= 0 ? 0 : haus(u) + 0.06 * Math.sin(Math.PI * u)) * (1 - zu); };
    for (const o of this.staende) { const u = steig(o.ab); zeig(o.e, u > 0.01); o.g.setAttribute("transform", `translate(0 ${r1((1 - u) * 330)})`); }
    // Getauscht wird Zeit: eine Uhr wandert reihum, ihr Zeiger läuft bei jeder Station weiter
    const G = this.G, T0 = 122, D = 32, k = Math.floor((f - T0) / D), t = ganz(f - T0, D), laeuft = f >= T0 && f < T0 + 4 * D, st = laeuft ? k : f < T0 ? 0 : 4, wirft = st % 3, faengt = (st + 1) % 3, LOS = 9, FLUG = 16;
    const ort = p => [p.q[0] + (p.blick === 90 ? 21 : p.blick === 270 ? -21 : 0) * G, p.q[1] - 43 * G], hoch = p => { const o = ort(p); return [o[0] + (p.blick === 90 ? 5 : p.blick === 270 ? -5 : 0) * G, o[1] - 17 * G]; };
    // Ort der Uhr: holt unten Schwung, fliegt im Bogen, sinkt beim Fangen mit den Armen ein
    const A_ = ort(this.P[wirft]), H_ = hoch(this.P[wirft]), Z_ = ort(this.P[faengt]), schwung = laeuft ? (t < 4 ? -weichU(t / 4) * .35 : mische(-.35, 1, weichU((t - 4) / (LOS - 4)))) : 0, u = laeuft ? anteil(t, LOS, FLUG) : 0;
    let uhr = [mische(A_[0], H_[0], Math.max(schwung, 0)), mische(A_[1], H_[1], schwung)]; if (u > 0) uhr = [mische(H_[0], Z_[0], u), mische(H_[1], Z_[1], u) - 92 * 4 * u * (1 - u)]; if (u >= 1) uhr = [Z_[0], Z_[1] + 9 * Math.sin(Math.PI * anteil(t, LOS + FLUG, D - LOS - FLUG))]; else if (f < T0) uhr = ort(this.P[0]);
    const da = weich(f, T0 - 14, 10) * (1 - zu), z = (st + haus(u)) * 360, dreht = 12 * Math.sin(PI2 * u), tafel = `<g transform="translate(${r1(uhr[0])} ${r1(uhr[1])}) scale(${Math.max(da, .01).toFixed(3)}) rotate(${r1(dreht)})">${rechteck(-30, -30, 60, 60, GRUEN, 5)}<path d="M0,-26V-20M0,26V20M-26,0H-20M26,0H20"${linie(4)}/><path d="M0,0V-17" transform="rotate(${r1(z)})"${linie(5)}/><path d="M0,0V-11" transform="rotate(${r1(90 + z / 12)})"${linie(6)}/></g>`;
    const halter = f < T0 ? 0 : !laeuft ? 1 : u <= 0 ? wirft : u >= 1 ? faengt : -1; let frei = halter < 0 && da > .02 ? tafel : "";
    this.P.forEach(p => {
      const auf = steig(p.ab); zeig(p.e, auf > 0.01); if (auf <= 0.01) return; p.g.setAttribute("transform", `translate(0 ${r1((1 - auf) * 280)})`); const klip = auf < .995 ? `url(#p10h-f${p.i})` : ""; if (p.klip !== klip) { p.klip = klip; klip ? p.rahmen.setAttribute("clip-path", klip) : p.rahmen.removeAttribute("clip-path"); }
      const [x, y] = p.q, hat = halter === p.i, gleich = laeuft && faengt === p.i, seite = p.blick === 0, an = (c) => seite ? [{ zu: [c[0] - 30, c[1] + 12], hand: "faust", lage: "vorn", haelt: true }, { zu: [c[0] + 30, c[1] + 12], hand: "faust", lage: "vorn", haelt: true }] : [0, 1].map(i => ({ zu: [c[0] + (p.blick === 90 ? 1 : -1) * (i === (p.blick === 90 ? 0 : 1) ? -10 : 22), c[1] + 29], hand: "offen", haelt: true }));
      let m = { wer: p.wer, g: G, x, y, blick: p.blick, beine: steh(x, y, p.blick, G), lid: MENSCH.lid(f, p.i * 5 + 2), kopf: {}, mund: "laecheln", huefte: [0, 0], arme: [{}, {}], strich: 4.5 }; const ruhe = m;
      if (hat) { m = { ...m, arme: an(uhr), huefte: [0, gleich ? 3 * Math.sin(Math.PI * anteil(t, LOS + FLUG, D - LOS - FLUG)) : schwung < 0 ? -6 * schwung : 0], mund: "froh" }; if (f < T0) m = MENSCH.misch(ruhe, m, weich(f, T0 - 14, 9)); if (zu > 0) m = MENSCH.misch(m, ruhe, weich(f, ZU, 8)); }
      else if (gleich && t < LOS + FLUG) m = MENSCH.misch(m, { ...m, arme: an(ort(p)), seh: [seite ? (wirft === 0 ? -.8 : .8) : 0, -.5], kopf: { neig: seite ? 0 : -6 }, mund: "o" }, weich(t, 4, 12));
      else if (laeuft && wirft === p.i && u > 0) m = MENSCH.misch({ ...m, arme: an(hoch(p)), mund: "froh" }, m, weich(t, LOS, 12));
      else if (f >= T0 + 4 * D && zu < 1) { const w = 10 * Math.sin((f - T0) * .3 + p.i), auf_ = weich(f, T0 + 4 * D + 4, 10) * (1 - weich(f, ZU - 2, 8)), nah = p.blick === 90 ? 1 : 0; m = MENSCH.misch(m, { ...m, mund: "froh", augen: "froh", arme: [0, 1].map(i => i === nah ? { winkel: [128 + w, 20 + w], hand: "offen" } : {}) }, auf_); }
      setze(p.g, MENSCH.zeichne({ ...m, ding: hat && da > .02 ? tafel : "" }));
    });
    setze(this.uhr, frei);
  }
};

Object.assign(EFFEKTE, { p10Stuetzen, p10Kuchen, p10Huerden, p10Stab, p10Brunnen, p10Mitpumpen, p10Flicken, p10Sand, p10Markt });
/* Ruhige Strecken laufen doppelt so schnell; Bildnummern oben im Code gelten vor dem Straffen */
EFFEKTE.p10Stab = gestrafft(EFFEKTE.p10Stab, [[195, 243], [254, 275], [290, 314]]);
EFFEKTE.p10Sand = gestrafft(EFFEKTE.p10Sand, [[4, 22], [173, 249]]);
}
