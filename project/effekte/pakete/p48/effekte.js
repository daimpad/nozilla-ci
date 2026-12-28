/* Paket 48: Miteinander. Zehn Metaphern mit zwei oder drei Personen, Bauweise siehe EFFEKTE.md. */
"use strict";
{
/* ---- Hilfen (wie in den Paketen 10, 29 und 30) ---- 
   SPUR["pNN-…"][name][i] liegt gepackt vor (bauhilfe.py, klein): hier wieder als SVG. */
const P = "p48-", fertig = new Map();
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
const zeig = (g, an) => g.setAttribute("display", an ? "inline" : "none");
/* Bild im Doppelschritt (12 Bilder): im Profil aus dem Weg in Bildpunkten, auf den Bodenachsen aus Bodeneinheiten */
const ganz = (x, n) => ((x % n) + n) % n;
const gangP = (weit, z) => ganz(weit / (40.73 * 1.44 * z), 1) * 12;
const gangB = weit => ganz(weit / 0.864, 1) * 12;
/* Bild einer Folge, die ab a in n Bildern hin- und ab b wieder zurückläuft (je zwei Filmbilder eins) */
const hinZurueck = (f, a, b, lang) => f < b ? (f - a) / 2 : lang - 1 - (f - b) / 2;
const linie = (w = 4) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const rechteck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const hell = (d, w = 3.5, mehr = "") => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;   // Linie auf einer schwarzen Fläche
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
/* ---- Hilfen dieses Pakets -------------------------------------------------- */
/* Orte im Figurenbild: [Hand links x, y, Hand rechts x, y, Fuß links x, y, Fuß rechts x, y] */
function orte(k, name, i = 0) { const l = MASS[P + k][name]; return l[Math.min(Math.max(Math.floor(i), 0), l.length - 1)]; }
/* Figur nach einem Ablauf [[ab, Haltung, je Filmbild ein Figurenbild oder Funktion], …]; die letzte begonnene gilt */
function haltung(k, plan, f) { let q = plan[0]; for (const e of plan) if (f >= e[0]) q = e; const t = f - q[0], i = typeof q[2] === "function" ? q[2](f) : t * (q[2] ?? 0.5); return [figur(k, q[1], i), orte(k, q[1], i)]; }
const faust = (x, y, g) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(g)}" fill="${WEISS}"${linie(5)}/>`;
const wurf = (a, b, u, h) => [mische(a[0], b[0], u), mische(a[1], b[1], u) - h * 4 * u * (1 - u)];
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
/* gedämpftes Nachschwingen nach einem Stoß im Bild ab */
const feder = (f, ab, takt = 0.7, zaeh = 7) => f < ab ? 0 : Math.exp(-(f - ab) / zaeh) * Math.sin((f - ab) * takt);
/* Staub nach einem Tritt oder Fall */
const himmelwolke = (x, y, g) => NATUR.wolke(x, y + 30 * g, 200 * g, { form: Math.round(x + y) % 3 });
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

/* ---- 322 Ballon an einem Faden --------------------------------------------- */
const p48Ballon = {
  n: 252, G: 3.1, B: 940, X: 960,
  baue(svg) {
    svg.innerHTML = grund("p48a-r", `<g></g><g></g><g></g><g></g>`); [this.himmel, this.seil, this.leute, this.vorn] = svg.querySelectorAll("svg > g");
    const { G, B, X } = this;
    // A hält den Ballon, stellt sich mit dem Koffer auf den Weg in den Urlaub
    this.A = person({ wer: "stroh", g: G, x: X - 24 * G, y: B, saat: 2, wege: [{ ab: 26, dreh: 90, n: 12 }, { ab: 44, geh: 2150, takt: 10, schritt: 20 }],
      haltung: [[0, 0, { arme: [{ winkel: [7, 0], hand: "faust" }, { zu: [X, B - 86 * G], hand: "faust", lage: "vorn" }] }], [14, 10, { kopf: { neig: 5 }, seh: [.8, 0] }],
        [38, 9, { arme: [undefined, { winkel: [30, 20], hand: "offen" }], mund: "froh", kopf: { neig: 0 }, seh: [0, 0] }], [48, 10, { arme: [undefined, null] }]] });
    // B steht dabei, staunt, läuft, springt ans Seil
    this.Bw = person({ wer: "knoten", g: G, x: 420, y: B, blick: 90, saat: 5, wege: [{ ab: 54, geh: X - 24 * G - 60, lauf: true }],
      haltung: [[40, 8, { seh: [.4, -1], kopf: { neig: -10 }, mund: "staunen", augen: "gross", brauen: "hoch", arme: [{ winkel: [70, 40], hand: "offen" }, { winkel: [85, 35], hand: "offen" }] }], [54, 8, { arme: [null, null], kopf: { neig: -6 } }]] });
    this.Cw = person({ wer: "bart", g: G, x: 1500, y: B, blick: 270, saat: 9, wege: [{ ab: 88, geh: X + 62, lauf: true }],
      haltung: [[46, 8, { seh: [.4, -1], kopf: { neig: -8 }, augen: "gross", brauen: "hoch" }], [88, 6, { arme: [null, null] }]] });
  },
  // Höhe der Hand am Seil über dem Boden
  griff(f) { const { G } = this, unten = 86 * G, oben = 142 * G; if (f < 38) return unten; if (f < 96) return mische(unten, 118 * G, anteil(f, 38, 58) ** .8); const zieh = weich(f, 142, 34); return mische(mische(118 * G, oben, weich(f, 96, 26)) + (f < 142 ? 5 * Math.sin((f - 96) * .14) * anteil(f, 110, 20) : 0), unten, zieh); },
  zeige(f) {
    const { G, B, X } = this, SPRUNG = 84, FANG = 96, C1 = 88 + gangdauer(1500 - X - 62, { g: G, lauf: true }), PACKT = 128, STEHT = 176, weht = f < 38 ? .25 : 1 - .75 * weich(f, 150, 30);
    const hoch = this.griff(f), x = X + 26 * Math.sin((f - 38) * .06) * anteil(f, 38, 30) * (1 - weich(f, 142, 30)), y = B - hoch;
    // Ballon: neigt sich mit dem Wind, das Seil hängt im Bogen, das Ende schwingt nach
    const bx = x + 16 + 14 * Math.sin(f * .07) * weht, ruck = 12 * feder(f, FANG, .5, 9), by = y - 335 + ruck + 5 * Math.sin(f * .13), w = 5 * Math.sin(f * .07 - .5) * weht, an = f >= STEHT + 8, ende = 105, sw = 20 * Math.sin(f * .16) * weht;
    const kn = [bx - Math.sin(w * .0175) * 170, by + 168];
    let s = `<path d="M${r1(kn[0])},${r1(kn[1])}Q${r1((kn[0] + x) / 2 - 14 * weht - 5)},${r1((kn[1] + y) / 2 + 10)} ${r1(x)},${r1(y)}Q${r1(x + 4 + sw * .3)},${r1(y + ende * .6)} ${r1(x + sw)},${r1(y + ende)}" fill="none"${linie(5)} stroke-linecap="round"/>`;
    s += `<g transform="rotate(${r1(w)} ${r1(bx)} ${r1(by)})">${vieleck([[bx - 16, by + 182], [bx + 16, by + 182], [bx, by + 158]], WEISS, 5)}<path d="M${r1(bx)},${r1(by + 162)}C${r1(bx - 90)},${r1(by + 108)} ${r1(bx - 142)},${r1(by + 36)} ${r1(bx - 142)},${r1(by - 22)}A142,142 0 0 1 ${r1(bx + 142)},${r1(by - 22)}C${r1(bx + 142)},${r1(by + 36)} ${r1(bx + 90)},${r1(by + 108)} ${r1(bx)},${r1(by + 162)}Z" fill="${WEISS}"${linie(5)}/>` +
      strich(`M${r1(bx - 112)},${r1(by - 50)}A120,120 0 0 1 ${r1(bx - 66)},${r1(by - 118)}`, 3.5, ' stroke-linecap="round"') +
      `<path d="M${r1(bx - 22)},${r1(by + 26)}C${r1(bx - 24)},${r1(by + 6)} ${r1(bx - 52)},${r1(by - 8)} ${r1(bx - 52)},${r1(by - 38)}A52,52 0 0 1 ${r1(bx + 52)},${r1(by - 38)}C${r1(bx + 52)},${r1(by - 8)} ${r1(bx + 24)},${r1(by + 6)} ${r1(bx + 22)},${r1(by + 26)}Z" fill="${an ? GRUEN : WEISS}"${linie(5)}/>${rechteck(bx - 22, by + 26, 44, 32, WEISS, 5)}${strich(`M${r1(bx - 22)},${r1(by + 42)}h44M${r1(bx - 9)},${r1(by + 26)}V${r1(by - 26)}l-9,-14l9,6l9,-8l9,8l9,-6l-9,14V${r1(by + 26)}`, 3.2)}` + (an ? strahlen(bx, by - 38, 66, 17 + 4 * Math.sin(f * .3), 9, 160, 380, 5) : "") + "</g>";
    setze(this.seil, s);
    if (!this.himmel.bild) setze(this.himmel, NATUR.platte(130, 2100, B, { tiefe: 74, dicke: 22 }) + NATUR.wolke(300, 330, 260, { form: 0 }) + NATUR.wolke(1610, 250, 300, { form: 1 }) + NATUR.wolke(1330, 560, 170, { form: 2 }));
    // A mit Koffer
    let l = "", v = "";
    const a = this.A(f); if (a.x < 2100) { const koffer = q => { const [hx, hy] = q.haende[0], sch = f > 44 ? 5 * Math.sin((f - 44) * PI2 / 22) : 0; return { [Math.sin(a.blick * .01745) > .5 ? "vorn" : "ding"]: "", vorn: "", ding: `<g transform="${lage(hx, hy, ` rotate(${r1(sch)})`)}">${strich("M-18,14V0Q-18,-4 -13,-4H13Q18,-4 18,0V14", 5)}${rechteck(-54, 12, 108, 50, INK, 5)}${hell("M-34,13V61M34,13V61")}</g>` }; };
      a.arme = a.arme.map((q, i) => i ? q : { ...q, haelt: true, lage: "zwischen" }); this.a = mal(a, koffer); } else this.a = "";
    // B: läuft, stößt sich ab, hängt mit einer Hand am Seil, landet
    const hangX = x - 24 * G, hang = q => MENSCH.haengt([[hangX - 24 * G, y], [x, y]], f - FANG, { g: G, weit: 7 * (1 - weich(f, 140, 26)), takt: 46 }), mitte = X - 24 * G;
    let b = this.Bw(f);
    const angst = { mund: "welle", augen: "gross", brauen: "sorge" }, jubel = (i, ph) => { const w = 9 * Math.sin((f - 190 + ph) * .24); return { winkel: [142 + w, 18 + w], hand: "offen" }; };
    if (f >= SPRUNG) {
      const steht = { x: mitte, y: B, blick: 0, beine: steh(mitte, B, 0, G), lehne: 0, huefte: [0, 0], kopf: {}, arme: [{ winkel: [20, 10] }, { zu: [x, y], hand: "faust", lage: "vorn" }] };
      if (f < FANG) { // in die Knie, dann schräg nach oben ans Seil
        const u = (f - SPRUNG) / (FANG - SPRUNG), t = anteil(f, SPRUNG + 4, FANG - SPRUNG - 4), h = hang(), hock = { ...b, huefte: [-3, 6], lehne: 16, arme: [{ winkel: [-35, 20], hand: "offen" }, { winkel: [-35, 20], hand: "offen" }] };
        b = u < .34 ? MENSCH.misch(b, hock, weichU(u / .34)) : { ...MENSCH.misch(hock, { ...b, ...h, ...angst, arme: [{ winkel: [70, 20], hand: "offen" }, { zu: [x, y], hand: "offen" }] }, Math.sin(t * Math.PI / 2)) };
      } else {
        const wedel = 14 * Math.sin((f - FANG) * .3), h = { ...b, ...hang(), ...angst, arme: [{ winkel: [96 + wedel, 14 + wedel], hand: "offen" }, { zu: [x, y], hand: "faust", lage: "vorn" }] };
        b = MENSCH.misch(h, { ...b, ...steht, ...angst }, weich(f, STEHT - 12, 14)); if (f < FANG + 6) b.arme[0] = { von: { winkel: [70, 20] }, nach: b.arme[0], t: weich(f, FANG, 6), hand: "offen" };
      }
      if (f > STEHT + 6) b = MENSCH.misch(b, { ...b, mund: "froh", augen: "froh", brauen: "keine", kopf: { neig: 4 * Math.sin((f - 180) * .2) }, arme: [jubel(0, 0), b.arme[1]] }, weich(f, STEHT + 6, 12));
      if (f >= STEHT - 12 && f < STEHT + 10) b.huefte = [0, (b.huefte?.[1] || 0) + 4 * Math.sin(Math.PI * anteil(f, STEHT - 8, 18))];
    }
    const sb = MENSCH.stelle(b);
    // C: läuft herbei, packt B an den Füßen, zieht Hand über Hand herunter, fasst dann selbst ans Seil
    let c = this.Cw(f); const xc = X + 62;
    if (f >= PACKT - 12 && f > C1 - 9) {
      const fu = sb.fuesse, streck = { ...c, x: xc, y: B, blick: 270, beine: steh(xc, B, 270, G), arme: [{ zu: [fu[0][0] + 8, fu[0][1] - 12], hand: "faust" }, { zu: [fu[1][0] + 10, fu[1][1] - 12], hand: "faust" }], kopf: { neig: -10 }, seh: [0, -.8], mund: "gepresst", augen: "punkt", brauen: "sorge" };
      c = MENSCH.misch(c, streck, weich(f, C1 - 6, 12));
      const tief = weich(f, 146, 26); if (tief > 0) c = { ...c, ...MENSCH.beuge(tief, .82), augen: "kneifen", mund: "gepresst" };
      if (f > STEHT - 4) {
        const am = weich(f, STEHT - 4, 20), nx = X + 24 * G, auf = { ...c, x: xc, blick: 270, kopf: {}, kruemme: 0, lehne: 0, huefte: [0, 0], beine: steh(xc, B, 270, G), arme: [{ zu: [x, y + 26], hand: "faust", lage: "vorn" }, { winkel: [15, 10] }] };
        c = MENSCH.misch(c, auf, am); const d = weich(f, STEHT + 8, 12);
        if (d > 0) c = MENSCH.misch(c, { ...c, x: nx, blick: 360, beine: steh(nx, B, 0, G), mund: "froh", augen: "froh", brauen: "keine", seh: [0, 0], arme: [{ zu: [x, y + 26], hand: "faust", lage: "vorn" }, jubel(1, 6)], kopf: { neig: 4 * Math.sin((f - 176) * .2) } }, d);
      }
    }
    setze(this.leute, (f < 60 ? mal(b) + mal(c) + this.a : this.a + mal(b) + mal(c)));
    // das Seil läuft durch die Hände: kurzes Stück über der Handfläche verdeckt die Hand selbst
    setze(this.vorn, staub(f, SPRUNG + 5, mitte - 40, B, 60, 5, 16) + staub(f, STEHT - 3, mitte, B, 80, 6, 18));
  }
};

/* ---- 355 Das letzte Puzzleteil --------------------------------------------- */
const p48Puzzle = {
  varianten: { standard: "das Teil steckt in der Tasche", luecke: "die Form der Lücke verrät das Teil" },
  n: 286, TB: 262, TH: 316, X: 90, Y: 56, G: 3.1, B: 960,
  // Umriss eines Teils mit Nasen; Ecke links oben bei (0, 0)
  teil(c, r) {
    const { TB, TH } = this, nase = (x0, y0, x1, y1, s) => { if (!s) return `L${x1},${y1}`; const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = uy * s, ny = -ux * s, p = (a, b) => `${r1(x0 + ux * a + nx * b)},${r1(y0 + uy * a + ny * b)}`, m = l / 2; return `L${p(m - 20, 0)}C${p(m - 9, 14)} ${p(m - 40, 21)} ${p(m - 33, 40)}C${p(m - 26, 61)} ${p(m + 26, 61)} ${p(m + 33, 40)}C${p(m + 40, 21)} ${p(m + 9, 14)} ${p(m + 20, 0)}L${x1},${y1}`; };
    const quer = (c, r) => r !== 0 || c === 0 || c === 4 ? 0 : c % 2 ? 1 : -1, hoch = (c, r) => c < 0 || c > 3 ? 0 : (c + r) % 2 ? 1 : -1;
    return `M0,0${nase(0, 0, TB, 0, quer(c, r - 1))}${nase(TB, 0, TB, TH, hoch(c, r))}${nase(TB, TH, 0, TH, -quer(c, r))}${nase(0, TH, 0, 0, -hoch(c - 1, r))}Z`;
  },
  baue(svg, v) {
    const luecke = this.luecke = v === "luecke"; const id = "p48b-r", { TB, TH, X, Y, G, B } = this, b = TB * 5, h = TH * 2, u = X + 2 * TB, o = Y + TH, S = o + 128; this.S = S;
    // das Bild: zwei Ufer, ein Fluss, je ein Haus; nur das fehlende Teil trägt die Brücke
    const haus_ = (x, q) => rechteck(x, S - 130, 150, 130, WEISS, 5) + vieleck([[x - 18, S - 130], [x + 75, S - 212], [x + 168, S - 130]], WEISS, 5) + rechteck(x + (q ? 12 : 100), S - 70, 38, 70, `url(#${id})`, 3.5);
    let d = rechteck(X, Y, b, h, WEISS, 0) + `<circle cx="${X + 4.5 * TB}" cy="${Y + 118}" r="58" fill="${WEISS}"${linie(5)}/>` + strahlen(X + 4.5 * TB, Y + 118, 74, 24, 12, 0, 360, 5) + NATUR.wolke(X + 1.5 * TB, Y + 160, 230, { form: 0 }) + haus_(X + 56, 0) + haus_(X + b - 206, 1);
    d += vieleck([[X, S], [u + 26, S], [u + 2, Y + h], [X, Y + h]], WEISS, 5) + vieleck([[X + b, S], [u + TB - 26, S], [u + TB - 2, Y + h], [X + b, Y + h]], WEISS, 5) + strich(`M${X},${S + 34}H${u + 18}M${u + TB - 18},${S + 34}H${X + b}`, 3.5);
    let k = ""; for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) if (c !== 2 || r !== 1) k += `<path transform="translate(${X + c * TB} ${Y + r * TH})" d="${this.teil(c, r)}" fill="none"${linie(3.5)}/>`;
    const loch = `<path transform="translate(${u} ${o})" d="${this.teil(2, 1)}" fill="url(#${id})"${linie(5)}/>`;
    // das Teil: die Brücke auf grünem Grund
    this.stueck = w => `<path d="${this.teil(2, 1)}" fill="${GRUEN}"${linie(w)}/><path d="M12,162V236Q${TB / 2},96 ${TB - 12},236V162" fill="${WEISS}"${linie(w)}/><path d="M0,128H${TB}V162H0Z" fill="${WEISS}"${linie(w)}/><path d="M0,88H${TB}M34,88V128M98,88V128M164,88V128M228,88V128"${linie(w)} fill="none"/>`;
    svg.innerHTML = grund(id, `<g>${rechteck(X - 30, Y - 30, b + 60, h + 60, WEISS, 5)}${d}${k}${rechteck(X, Y, b, h, "none", 5)}${loch}${NATUR.platte(60, 1860, B, { tiefe: 70, dicke: 22 })}</g><g></g><g></g><g></g>`);
    [, this.einsatz, this.fern, this.leute] = svg.querySelectorAll("svg > g"); this.id = id; this.ecke = [u, o]; const M = this.M = u + TB / 2;
    // A tastet das Loch ab und dreht sich ratlos um, B sucht am Boden; keiner fragt C
    const ruht = { arme: [null, null], mund: "klein" }, sieht = { augen: "gross", brauen: "hoch", mund: "staunen", arme: [{ winkel: [30, 60], hand: "offen" }, { winkel: [30, 60], hand: "offen" }] };
    this.A = person({ wer: "dutt", g: G, x: 440, y: B, blick: 180, saat: 3, wege: [{ ab: 34, dreh: 0, n: 18 }, { ab: 92, dreh: 90, n: 12 }, { ab: 206, dreh: 180, n: 14 }, { ab: 236, dreh: 0, n: 16 }],
      haltung: [[0, 0, f => ({ arme: [undefined, { zu: [540 + 10 * Math.sin(f * .3), 712], hand: "zeigen" }] })], [28, 10, ruht], [54, 10, { arme: [{ winkel: [38, 62], hand: "offen" }, { winkel: [38, 62], hand: "offen" }], brauen: "sorge", mund: "schief", kopf: { neig: 7 } }], [84, 10, { ...ruht, kopf: { neig: 0 }, brauen: "keine" }], [106, 9, sieht], [150, 14, { arme: [null, null], mund: "laecheln", augen: "punkt", brauen: "keine" }], [250, 12, f => luecke ? sieht : ({ ...MENSCH.freude(f), huefte: [0, 0] })]] });
    this.Bw = person({ wer: "schnauz", g: G, x: 1130, y: B, blick: 270, saat: 6, wege: [{ ab: 96, dreh: 90, n: 14 }, { ab: 132, dreh: 270, n: 14 }, { ab: 206, dreh: 180, n: 12 }, { ab: 238, dreh: 0, n: 16 }],
      haltung: [[2, 20, f => ({ ...MENSCH.beuge(1, .9), seh: [.8 * Math.sin(f * .16), .6], brauen: "sorge", arme: [{ winkel: [38 + 14 * Math.sin(f * .16), 20] }, { winkel: [38 - 14 * Math.sin(f * .16), 20] }] })], [84, 16, { kopf: { neig: 0 }, kruemme: 0, lehne: 0, huefte: [0, 0], seh: [0, 0], arme: [null, null] }], [110, 9, sieht], [130, 12, { arme: [null, null], mund: "laecheln", augen: "punkt", brauen: "keine" }], [254, 12, f => luecke ? sieht : ({ ...MENSCH.freude(f + 9), huefte: [0, 0] })]] });
    this.Cw = person({ wer: "brille", g: G, x: 1600, y: B, blick: 315, saat: 11, wege: [{ ab: 78, dreh: 320, n: 4 }, { ab: 132, dreh: 270, n: 8 }, { ab: 142, geh: M + 96, lauf: true, takt: 7 }, ...(luecke ? [{ ab: 206, dreh: 180, n: 12 }, { ab: 264, dreh: 0, n: 14 }] : [{ ab: 224, dreh: 360, n: 14 }])],
      haltung: [[14, 10, f => ({ arme: [{ winkel: [140 + 9 * Math.sin(f * .33), 14 + 9 * Math.sin(f * .33 - .6)], hand: "offen" }], mund: "sprechen", kopf: { neig: -4 } })], [76, 10, { arme: [null, null], kopf: { neig: 10 }, seh: [0, .7], mund: "klein" }], [120, 10, { mund: "froh", seh: [0, 0], kopf: { neig: 0 } }]] });
  },
  zeige(f) {
    const { G, B, TB, TH, M, id } = this, RAUS = 88, HOCH = 108, HEB = 206, SITZT = 222, [ex, ey] = this.ecke;
    const am = (x, y, s, w) => `<g transform="${lage(x, y, ` rotate(${r1(w)}) scale(${s.toFixed(3)}) translate(${-TB / 2} ${-TH / 2})`)}">${this.stueck(4.5 / s)}</g>`;
    // C trägt die Tasche an der Hüfte; das Teil steckt darin, kommt heraus und liegt dann in beiden Händen
    if (this.luecke) {
      // Die dritte Person trägt nichts bei sich, sie zeigt nur auf die Lücke; von beiden Ufern wächst die Brücke hinein
      let c = this.Cw(f); const z = weich(f, HEB + 8, 12) * (1 - weich(f, 262, 12)); if (z > 0) c = MENSCH.misch(c, { ...c, arme: [c.arme && c.arme[0], c.arme && c.arme[1]].map((a, i) => i === 1 ? { zu: [M + 40, B - 278 + 6 * Math.sin(f * .3)], hand: "zeigen" } : a || null), kopf: { neig: -5 } }, z);
      const u = weich(f, SITZT + 8, 34), r = TB * .5 * u + 34 * u; setze(this.einsatz, u > 0 ? `<clipPath id="p48b-u"><rect x="${r1(ex - 70)}" y="${ey - 70}" width="${r1(70 + r)}" height="${TH + 140}"/><rect x="${r1(ex + TB - r)}" y="${ey - 70}" width="${r1(70 + r)}" height="${TH + 140}"/></clipPath><g clip-path="url(#p48b-u)"><g transform="translate(${ex} ${ey})">${this.stueck(5)}</g></g>` : "");
      setze(this.fern, ""); setze(this.leute, mal(this.A(f)) + mal(this.Bw(f)) + mal(c)); return;
    }
    let c = this.Cw(f); const tx = c.x + 34, ty = B - 122, sk = .36, in_ = [tx + 6, ty - 14];
    const vor_ = weich(f, RAUS, 18), hoch = weich(f, HOCH, 16), traegt = weich(f, 132, 12), heb = weich(f, HEB, SITZT - HEB);
    const s = mische(mische(sk, .56, weich(f, HOCH, 26)), 1, heb), w = mische(12, 0, vor_) + (f > 142 && f < HEB ? 2 * Math.sin(f * .3) : 0);
    let mx = mische(in_[0], c.x - 34, vor_), my = mische(in_[1] - 80 * weich(f, RAUS, 10), B - 196, weich(f, RAUS + 6, 14)); my = mische(my, B - 290, hoch); my = mische(my, B - 196, traegt); mx = mische(mx, c.x - 88, traegt);
    mx = mische(mx, M, heb); my = mische(my, ey + TH / 2, heb) - 34 * Math.sin(Math.PI * heb) * .5;
    const teil = am(mx, my, s, w), hb = TB / 2 * s, uk = my + TH / 2 * s, kante = f < HEB ? uk - 16 : uk - 4;
    if (f >= RAUS - 8 && f < SITZT + 6) {
      const greift = weich(f, RAUS - 8, 8), griffe = f < HEB ? [[mx - hb * .55, kante], [mx + hb * .72, kante]] : [[mische(mx - hb * .55, M - 34, heb), kante], [mische(mx + hb * .72, M + 26, heb), kante]];
      const seite = c.blick > 300 || c.blick < 60; const arme = (seite ? griffe : [griffe[1], griffe[0]]).map(z => ({ zu: z, haelt: true }));
      c = MENSCH.misch(c, { ...c, arme, mund: f < 132 ? "froh" : "laecheln", ...(f >= HEB ? { seh: [0, -1], kopf: { neig: -9 } } : {}) }, greift);
    } else if (f >= SITZT + 6) c = MENSCH.misch({ ...c, arme: [{ zu: [M + 26, B - 250] }, { zu: [M - 34, B - 250] }] }, { ...c, augen: "froh", mund: "lachen", kopf: { neig: 4 * Math.sin(f * .2) }, seh: [0, 0], arme: [{ winkel: [52, -100], hand: "faust" }, { winkel: [52, -100], hand: "faust" }] }, weich(f, SITZT + 6, 16));
    const rand = c.blick % 360, dreht = Math.abs(((rand + 180) % 360) - 180) < 20, schx = dreht ? c.x - 40 : c.x - 6, tasche = `<path d="M${r1(tx - 8)},${ty}L${r1(schx)},${B - 58 * G}" fill="none"${linie(5)}/>` + (f < RAUS + 4 ? teil : "") + rechteck(tx - 46, ty, 92, 66, INK, 5) + hell(`M${r1(tx - 45)},${ty + 22}l45,16l45,-16`);
    const frei = f >= RAUS + 4 && f < SITZT ? teil : "", C = MENSCH.zeichne({ ...c, ding: tasche + frei });
    const fest = f >= SITZT ? `<g transform="translate(${ex + TB / 2} ${ey + TH / 2}) scale(${(1 + .03 * feder(f, SITZT, .8, 4)).toFixed(4)}) translate(${-ex - TB / 2} ${-ey - TH / 2})"><g transform="translate(${ex} ${ey})">${this.stueck(5)}</g></g>` + (f < SITZT + 13 ? strahlen(M, ey + TH / 2 - 10, 205 + 4 * (f - SITZT), 34, 12, 0, 360, 5) : "") : "";
    setze(this.einsatz, fest);
    // jetzt fährt etwas von einem Ufer zum anderen
    if (f >= SITZT + 14) { const x = mische(this.X + 420, this.X + 890, weich(f, SITZT + 14, 42)), r = 14, y = this.S + 1.2 * Math.sin(f); setze(this.fern, `<g transform="${lage(x, y)}">${rechteck(-66, -72, 88, 54, WEISS, 5)}${vieleck([[22, -58], [48, -58], [66, -36], [66, -18], [22, -18]], WEISS, 5)}<circle cx="-36" cy="-${r}" r="${r}" fill="${WEISS}"${linie(5)}/><circle cx="42" cy="-${r}" r="${r}" fill="${WEISS}"${linie(5)}/></g>`); } else setze(this.fern, "");
    setze(this.leute, mal(this.A(f)) + mal(this.Bw(f)) + C);
  }
};

/* ---- 356 Eimerkette mit Lücke ---------------------------------------------- */
const p48Eimer = {
  n: 330, G: 3.1, B: 900, XA: 520, XB: 752, XC: 1340,
  baue(svg) {
    const id = this.id = "p48c-r", { G, B, XA, XB, XC } = this;
    svg.innerHTML = grund(id, `<g></g><g></g><g></g><g></g><g></g>`); const w = svg.querySelectorAll("svg > g"); [this.fest, this.boden, this.fern, this.leute, this.vorn] = w;
    // Standrohr mit Auslauf: ein geschlossener Umriss, es steht hinter dem Trog auf dem Boden
    const rohr = `<path d="M178,872V392Q178,316 254,316H282Q336,316 336,370V424H290V376Q290,362 276,362H254Q224,362 224,392V872Z" fill="${WEISS}"${linie(5)}/>` + rechteck(282, 418, 62, 24, WEISS, 5) + rechteck(164, 842, 74, 30, WEISS, 5) + rechteck(190, 288, 22, 40, WEISS, 5) + rechteck(158, 268, 86, 22, WEISS, 5);
    this.fest.innerHTML = NATUR.platte(90, 1840, B, { tiefe: 92, dicke: 24 }) + NATUR.wolke(700, 330, 280, { form: 0 }) + NATUR.wolke(1210, 220, 220, { form: 1 }) + `<circle cx="1640" cy="230" r="84" fill="${WEISS}"${linie(5)}/>` + strahlen(1640, 230, 104, 32, 14, 0, 360, 5) + rohr;
  },
  kuebel(x, y, w, voll) { return `<g transform="${lage(x, y, ` rotate(${r1(w)})`)}"><path d="M-46,52C-46,-16 46,-16 46,52" fill="none"${linie(5)}/>${vieleck([[-52, 48], [52, 48], [40, 138], [-40, 138]], INK, 5)}${voll ? `<path d="M-52,48H52L49,68Q25,58 0,68T-49,68Z" fill="url(#${this.id})"${linie(3.5)}/>` : ""}${hell("M-44,98H44")}</g>`; },
  zeige(f) {
    const { G, B, XA, XB, XC, id } = this, z = t => weichU(t), T = [-8, 52, 112], GEHT = 112, NAH = 984, DA = GEHT + gangdauer(XC - NAH, { g: G, takt: 8, schritt: 21 }), NIMMT = 163, ZURUECK = 174, TX = 1500, ZIEL = ZURUECK + 10 + gangdauer(TX - NAH, { g: G, takt: 8, schritt: 23 }), GIESST = ZIEL + 4, FROH = GIESST + 34, H0 = B - 128;
    // ein Eimer geht reihum: A schöpft (links), dreht sich, reicht; B nimmt und reicht nach rechts ins Leere
    const TROG = [XA - 128, H0 + 6], AB = [(XA + XB) / 2, H0 - 6], VORA = [XA, H0 + 10], VORB = [XB, H0 + 10], LEER = [XB + 118, H0 - 4];
    const bahn = (t, P, n) => { const i = Math.min(Math.floor(t / n), P.length - 2), u = z(Math.min(t / n - i, 1)); return [0, 1].map(k => mische(P[i][k], P[i + 1][k], u)); };
    const blickA = t => t < 10 ? 270 : t < 24 ? 270 + 180 * z((t - 10) / 14) : t < 32 ? 450 : 450 - 180 * z((t - 32) / 14), blickB = t => t < 26 ? 270 : t < 40 ? 270 + 180 * z((t - 26) / 14) : t < 52 ? 450 : 450 - 180 * z((t - 52) / 12);
    let a = { t: 99, pos: null }, b = { t: 99, pos: null }, eimer = "", hinten = "", spritz = "";
    const LOS = 44, WIRFT = i => i < 2;
    let inA = null, inB = null, inC = null, letzter = 0; T.forEach((t0, i) => { if (f >= t0) letzter = i; });
    const naechster = T[letzter + 1];
    T.forEach((t0, i) => {
      const t = f - t0; if (t < 0) return;
      let p, w = 0, voll = true, bei = null;
      if (t < 8) { p = [TROG[0], TROG[1] + 46 * Math.sin(Math.PI * t / 8)]; voll = t > 4; bei = "A"; }
      else if (t < 26) { p = bahn(t - 8, [TROG, VORA, AB], 9); bei = "A"; w = 6 * Math.sin(t * .5); }
      else if (t < 30) { p = AB; bei = "AB"; }
      else if (t < LOS || !WIRFT(i)) { p = t < LOS ? bahn(t - 30, [AB, VORB, LEER], 7) : LEER; bei = "B"; w = 5 * Math.sin(t * .4) * (t < LOS ? 1 : .5); }
      if (WIRFT(i) && t >= LOS) {   // niemand nimmt ihn: Er fällt, schlägt auf, kippt um und bleibt liegen
        const q = t - LOS, n = 8, rollt = MENSCH.weich((q - n) / 26) * (170 + i * 112), zx = LEER[0] + 60 + rollt, y0 = LEER[1], yb = B + 24 - 46; w = -90 * Math.min(q / 12, 1) ** 1.3; const wr = -w * Math.PI / 180, u = Math.min(q / 12, 1), mitte = [mische(LEER[0], zx, u ** .8), q < n ? mische(y0 + 90, yb, (q / n) ** 2) : yb - 26 * Math.max(0, Math.sin(Math.PI * Math.min((q - n) / 7, 1)))];
        p = [mitte[0] - 92 * Math.sin(wr), mitte[1] - 92 * Math.cos(wr)]; voll = q < n; hinten += this.kuebel(p[0], p[1], w, voll);
        const s = q - n; if (s >= 1 && s < 20) for (let k = 0; k < 11; k++) { const r = -Math.PI * (.12 + .76 * k / 10), v = 12 + 8 * zufall(k + i * 20), x = LEER[0] + 90 + Math.cos(r) * (v * s + 24), y = B + 8 + Math.sin(r) * v * s * 1.5 + 1.05 * s * s; if (y < B + 24) spritz += `<g transform="${lage(x, y, ` rotate(${r1(Math.atan2(Math.sin(r) * v * 1.5 + 2.1 * s, Math.cos(r) * v) * 57.3 - 90)}) scale(${r1(.8 + .6 * zufall(k))})`)}"><path d="M0,-26C6,-10 14,-4 14,6A14,14 0 0 1 -14,6C-14,-4 -6,-10 0,-26Z" fill="${WEISS}"${linie(4.5)}/></g>`; }
        return;
      }
      if (i === 2 && f >= NIMMT) { bei = f < NIMMT + 6 ? "BC" : "C"; }
      if (bei && bei.includes("A")) inA = p; if (bei && bei.includes("B")) inB = p; if (bei && bei.includes("C")) inC = p;
      if (!bei || !bei.includes("C")) eimer = { p, w, voll, bei };
    });
    const henkel = (p, b) => { const vorn = Math.abs(Math.sin(b * Math.PI / 180)) < .8; return [{ zu: [p[0] - (vorn ? 17 : 0), p[1] + (vorn ? 5 : 1)], hand: "faust" }, { zu: [p[0] + (vorn ? 17 : 5), p[1] + (vorn ? 5 : 1)], hand: "faust" }]; };
    const // ausgestreckte Hände; beim Drehen sinken sie, bis der Körper wieder im Profil steht
      leer = b => { const k = weichU((Math.abs(Math.sin(b * Math.PI / 180)) - .5) / .4); return [{ winkel: [52 * k + 6 * (1 - k), 22 * k], hand: "offen" }, { winkel: [58 * k + 6 * (1 - k), 18 * k], hand: "offen" }]; };
    // A
    const ta = f - T[letzter], winkt = f >= FROH, ba = letzter === 2 && ta > 32 ? mische(450, 405, weich(f, T[2] + 40, 12)) : ta < 0 ? 270 : blickA(ta), wartA = letzter < 2 ? ta - 46 : -1;
    const figurAn = (wer, x, blick, saat, mehr) => ({ wer, g: G, x, y: B, blick, lid: MENSCH.lid(f, saat), beine: this.fuesse(x, blick), kopf: {}, mund: "ruhig", ...mehr });
    let A = figurAn("helm", XA, ba, 4, { arme: inA ? henkel(inA, ba) : leer(ba) });
    if (!inA) { const zurueck = letzter < 2 ? weich(f, naechster - 14, 14) : 0, von = [{ von: { zu: [AB[0], AB[1]] }, nach: letzter < 2 ? leer(ba)[0] : {}, t: weich(f, T[letzter] + 30, 9) }, { von: { zu: [AB[0], AB[1]] }, nach: letzter < 2 ? leer(ba)[1] : {}, t: weich(f, T[letzter] + 30, 9) }]; A.arme = zurueck > 0 ? henkel(TROG, 270).map((q, i) => ({ von: von[i], nach: q, t: zurueck })) : von; }
    if (inA && ta < 9) A = { ...A, ...MENSCH.beuge(Math.sin(Math.PI * Math.min(ta / 9, 1)) * .55) };
    if (winkt) A = MENSCH.misch(A, { ...A, ...MENSCH.freude(f, { blick: 45 }), huefte: [0, 0] }, weich(f, FROH, 12));
    // B
    let jb = letzter; if (f < T[jb] + 14 && jb > 0) jb--; const tb = f - T[jb], haltB = jb === 2 && tb >= 40, bb = haltB ? 450 : blickB(tb);
    let Bw = figurAn("schwanz", XB, bb, 8, { arme: inB ? henkel(inB, bb) : leer(bb) });
    if (!inB) { const nimmt = weich(f, T[letzter] + 14, 12) * (f - T[letzter] < 30 ? 1 : 0), los = tb - LOS; let von = leer(bb); if (jb < 2 && los >= 0) { von = leer(bb).map((q, i) => ({ von: { zu: [LEER[0] + 4 * i, LEER[1]] }, nach: q, t: Math.min(los / 10, 1), hand: "offen" })); } if (jb === 2 && f >= NIMMT + 6) von = leer(bb).map((q, i) => ({ von: { zu: AB.map((_, k) => LEER[k]) }, nach: i ? { winkel: [120 + 14 * Math.sin(f * .35), 24], hand: "offen" } : { winkel: [4, 14] }, t: weich(f, NIMMT + 6, 12) })); Bw.arme = nimmt > 0 && letzter > jb || (jb === 0 && f < 14) ? henkel(AB, 270).map((q, i) => ({ von: von[i], nach: q, t: Math.max(nimmt, jb === 0 && f < 14 ? weich(f, 4, 14) : 0) })) : von; }
    const plumps = jb < 2 ? weich(tb, LOS + 5, 6) * (1 - weich(tb, LOS + 24, 10)) : 0; if (plumps > 0) Bw = { ...Bw, augen: "gross", brauen: "hoch", mund: "staunen", seh: [.3, .7 * plumps], kopf: { neig: 9 * plumps } };
    if (f > NIMMT + 8) Bw = { ...Bw, mund: "froh" }; if (winkt) Bw = MENSCH.misch(Bw, { ...Bw, ...MENSCH.freude(f + 7, { blick: 90 }), huefte: [0, 0] }, weich(f, FROH + 4, 12));
    // C: streckt die Hände vergeblich aus, kommt dann selbst heran, nimmt den Eimer und trägt ihn zur Pflanze
    const enttaeuscht = i => ({ arme: [{ winkel: [18, 40], hand: "offen" }, { winkel: [30, 50], hand: "offen" }], brauen: "sorge", mund: "schief", kopf: { neig: 8 } }), ruft = { arme: leer(270), brauen: "keine", mund: "laecheln", kopf: { neig: 0 } };
    this.Cw = this.Cw || person({ wer: "glatze", g: G, x: XC, y: B, blick: 270, saat: 12, wege: [{ ab: GEHT, geh: NAH, takt: 8, schritt: 21 }, { ab: ZURUECK, dreh: 90, n: 10 }, { ab: ZURUECK + 10, geh: TX, takt: 8, schritt: 23 }],
      haltung: [[0, 0, ruft], [T[0] + LOS + 8, 9, enttaeuscht()], [T[1] - 2, 12, ruft], [T[1] + LOS + 8, 9, enttaeuscht()], [GEHT - 6, 9, { arme: [null, null], brauen: "tief", mund: "gerade", kopf: { neig: 0 } }], [DA - 12, 12, { ...ruft, arme: leer(270), mund: "laecheln" }]] });
    let C = this.Cw(f), topf = [1700, B + 6];
    if (f >= NIMMT) {
      const u = weich(f, NIMMT, 6), vorn = C.blick > 90.5 ? 270 : C.blick, hx = C.x + 74 * Math.sin(C.blick * Math.PI / 180), giess = weich(f, GIESST, 12), fertig = weich(f, FROH - 8, 10);
      let p = f < NIMMT + 8 ? LEER : [mische(LEER[0], hx, weich(f, NIMMT + 8, 6)), mische(LEER[1], H0 - 8, weich(f, NIMMT + 8, 6))]; if (giess) p = [p[0] + 74 * giess, p[1] - 70 * giess];
      const ab = weich(f, FROH - 6, 8); let w = f < GIESST ? 5 * Math.sin(f * .4) : 78 * giess * (1 - ab), nieder = [TX - 104, B - 126]; if (ab) p = [mische(p[0], TX + 92, ab), mische(p[1], B - 128, ab)];
      inC = p; eimer = { p, w, voll: f < GIESST + 20, bei: "C" }; const g0 = henkel(p, C.blick), um = giess * (1 - ab);
      C = MENSCH.misch(C, { ...C, mund: "froh", arme: um > 0 ? g0.map((q, i) => ({ von: q, nach: { zu: [p[0] - 100 * Math.sin(w * Math.PI / 180) + 34 * i, p[1] + 100 * Math.cos(w * Math.PI / 180) + 30], hand: "offen" }, t: um })) : g0 }, u);
      if (f >= NIMMT + 6) { const x = this.gang = 1; }
      if (f >= FROH) C = MENSCH.misch(C, { ...C, ...MENSCH.freude(f + 13, { blick: 90 }), huefte: [0, 0] }, weich(f, FROH + 2, 12));
    }
    // Pfütze, Wasserstrahl, Trog, Pflanze
    const PL = [T[0] + LOS + 8, T[1] + LOS + 8], pf = .55 * weich(f, PL[0], 14) + .45 * weich(f, PL[1], 14), lache = pf > .02 ? `<ellipse cx="1030" cy="${B + 4}" rx="${r1(215 * pf)}" ry="${r1(22 * pf + 3)}" fill="url(#${id})"${linie(3.5)}/>` : "";
    const trog = `<path d="M296,440V${B - 78}H330V440" fill="${WEISS}"${linie(3.5)}/>` + strich([0, 1, 2].map(i => { const y = 450 + ((f * 13 + i * 118) % 330); return `M${306 + i * 7},${r1(y)}v${r1(Math.min(52, B - 84 - y))}`; }).join(""), 3) + `<path d="M196,${B - 84}Q230,${B - 92} 264,${B - 84}T332,${B - 84}T400,${B - 84}T440,${B - 84}L424,${B + 18}H212Z" fill="url(#${id})"/>` + vieleck([[190, B - 92], [446, B - 92], [430, B + 22], [206, B + 22]], "none", 5) + `<path d="M194,${B - 62}Q226,${B - 72} 256,${B - 62}T318,${B - 62}T380,${B - 62}T442,${B - 62}L430,${B + 22}H206Z" fill="${WEISS}"${linie(3.5)}/>` + vieleck([[190, B - 92], [446, B - 92], [430, B + 22], [206, B + 22]], "none", 5);
    const auf = weich(f, GIESST + 14, 26), gr = auf > .04 ? GRUEN : WEISS, [px, py] = topf, spitze = [px + 74 * (1 - auf), py - 120 - 250 * auf + 30 * (1 - auf)], stiel = u => [mische(px, spitze[0], u ** 1.6), mische(py - 112, spitze[1], u) - 60 * (1 - auf) * 4 * u * (1 - u)], blattform = (x, y, w, g) => `<path transform="${lage(x, y, ` rotate(${r1(w)}) scale(${g})`)}" d="M0,0C22,-26 62,-26 84,-4C60,18 22,20 0,0ZM6,-1L60,-4" fill="${gr}"${linie(5)}/>`;
    let pfl = `<path d="M${ecken([0, .2, .4, .6, .8, 1].map(stiel))}" fill="none"${linie(5)}/>`; [[.35, 1], [.52, -1], [.72, 1], [.86, -1], [1, 0]].forEach(([u, s], i) => { const q = stiel(u), schlaff = s >= 0 ? 78 : 102, voll = s > 0 ? -24 : s < 0 ? -156 : -84; pfl += blattform(q[0], q[1], mische(schlaff, voll, auf), .62 + .38 * auf); });
    const topfbild = pfl + vieleck([[px - 66, py - 92], [px + 66, py - 92], [px + 50, py + 16], [px - 50, py + 16]], WEISS, 5) + rechteck(px - 76, py - 118, 152, 30, WEISS, 5);
    let guss = ""; if (f >= GIESST + 8 && f < GIESST + 26) { const u = anteil(f, GIESST + 8, 5), v = anteil(f, GIESST + 20, 6), y0 = B - 226; guss = `<path d="M${px - 100},${y0 + 14}Q${px - 26},${y0 + 4} ${px - 18},${r1(mische(y0 + 20, py - 116, u))}h30Q${px + 6},${y0 - 20} ${px - 104},${y0 - 14}Z" fill="${WEISS}"${linie(4)}/>`; if (v > .6) guss = ""; }
    setze(this.boden, trog + lache + topfbild); setze(this.fern, "");
    const kb = eimer ? this.kuebel(eimer.p[0], eimer.p[1], eimer.w, eimer.voll) : "", bei = eimer ? eimer.bei : "", vA = bei === "A" || bei === "AB", vB = bei === "B" || bei === "BC", vC = bei === "C";
    const mitDing = (p, an) => MENSCH.zeichne(an ? { ...p, ding: kb, arme: p.arme.map(q => ({ ...q, haelt: true })) } : p);
    const abgestellt = f >= FROH + 2; setze(this.leute, bei === "BC" || vC ? mitDing(A, 0) + mitDing(Bw, 0) + (abgestellt ? kb + mitDing(C, 0) : mitDing(C, 1)) : vA ? mitDing(Bw, 0) + mitDing(C, 0) + mitDing(A, 1) : mitDing(A, 0) + mitDing(C, 0) + mitDing(Bw, vB));
    setze(this.vorn, hinten + spritz + guss);
  },
  fuesse(x, blick) { const { G, B } = this, b = ((blick % 360) + 360) % 360; return steh(x, B, b, G); }
};

/* ---- 363 Menschenturm ------------------------------------------------------ */
/* Segelboot von der Seite, Wasserlinie bei y = 0: gebogene Segel mit Latten, schwarzer Rumpf mit hellem Streifen, Kajüte, Wimpel */
const SCHIFF = f => { const w = 5 * Math.sin(f * 0.16), v = 5 * Math.sin(f * 0.16 - 1); return `<path d="M6,-250V-34"${linie(8)}/><path d="M10,-248Q-16,${r1(-254 + w)} -52,${r1(-242 + v)}Q-18,${r1(-236 + w)} 10,-228Z" fill="${INK}"/>`
  + `<path d="M0,-224C-34,-168 -84,-112 -112,-62Q-56,-50 0,-60Z" fill="${GRUEN}"${linie(5)}/>` + strich("M-22,-188L0,-184M-52,-146Q-26,-138 0,-140M-84,-104Q-42,-92 0,-98", 3.5)
  + `<path d="M14,-222C58,-176 108,-112 138,-54Q76,-48 14,-60Z" fill="${WEISS}"${linie(5)}/>` + strich("M14,-52H-120", 6, ' stroke-linecap="round"')
  + `<path d="M-74,-38L-66,-62H-14L-2,-38Z" fill="${WEISS}"${linie(5)}/>` + [-52, -30].map(x => `<circle cx="${x}" cy="-49" r="5" fill="${INK}"/>`).join("")
  + `<path d="M-128,-40Q10,-28 166,-52Q140,-12 104,12H-88Q-116,-6 -128,-40Z" fill="${INK}"${linie(5)}/>` + hell("M-116,-22Q10,-12 140,-30", 4)
  + `<path d="M-150,14q16,-12 32,0t32,0t32,0t32,0t32,0t32,0t32,0t32,0" fill="none"${linie(4)} stroke-linecap="round"/>`; };
const p48Turm = {
  n: 270, MH: 545,
  baue(svg) {
    const id = this.id = "p48d-r", MH = this.MH; svg.innerHTML = `<defs>${RASTER(id)}<clipPath id="p48d-c"><rect x="-1200" y="0" width="2400" height="900"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g></g>`; [this.see, this.w] = svg.querySelectorAll("svg > g");
    // Mauer aus Quadern, nicht jeder ist gezeichnet; oben eine Abdeckung
    let g = `<rect x="-1500" y="${-MH}" width="3000" height="${MH}" fill="${WEISS}"/>`, d = "", ra = ""; const h = MH / 9;
    for (let r = 0; r < 9; r++) { d += `M-1500,${r1(-MH + r * h)}H1500`; for (let c = -13; c < 13; c++) { const x = c * 118 + (r % 2 ? 59 : 0); d += `M${x},${r1(-MH + r * h)}v${r1(h)}`; if (zufall(r * 31 + c + 40) > 0.8) ra += `<rect x="${x}" y="${r1(-MH + r * h)}" width="118" height="${r1(h)}" fill="url(#${id})"/>`; } }
    g += ra + strich(d, 3.4) + rechteck(-1500, -MH - 26, 3000, 34, WEISS, 5) + `<rect x="-1500" y="0" width="3000" height="600" fill="${PAPIER}"/><path d="M-1500,0H1500"${linie(6)}/>` + strich("M-700,46h180M-380,80h120M-60,50h220M330,86h150M560,44h190", 3);
    neu(this.w, g); this.g = {}; for (const n of ["c", "b", "a"]) this.g[n] = neu(this.w, "");
    this.r = neu(this.w, "");
  },
  zeige(f) {
    const Z = 1.9 * 1.44, S = 64 * Z, SPB = 66, SPC = 96, u = weich(f, 70, 62), k = mische(1.86, 1.12, u), gy = mische(1010, 985, u), sy = y => gy + y * k;
    this.w.setAttribute("transform", `translate(960 ${r1(gy)}) scale(${k.toFixed(4)})`);
    // das Meer steigt mit dem Auge der Kamera über die Mauerkante
    const kante = sy(-this.MH - 26), hor = mische(kante + 30, 200, weich(f, 92, 46)), da = hor < kante; let m = "";
    if (da) {
      const seg = weich(f, 118, 150), sx = mische(420, 1290, seg), wip = 3 * Math.sin(f * 0.12); m += himmelwolke(230, hor - 110, 0.9) + `<circle cx="1530" cy="${r1(hor - 8)}" r="84" fill="${WEISS}"${linie(6)}/>` + strahlen(1530, hor - 8, 102, 30, 9, 190, 350, 6);
      m += `<rect x="0" y="${r1(hor)}" width="1920" height="${r1(kante - hor + 20)}" fill="url(#${this.id})"/><path d="M0,${r1(hor)}H1920"${linie(5)}/>`; let d = ""; for (let r = 0; r < 7; r++) for (let c = 0; c < 9 - r; c++) { const y = hor + 20 + r * (11 + r * 5), b = 34 + r * 15, x = ((c * (230 + r * 26) + r * 97 + f * (0.5 + r * 0.35)) % 2150) - 130; if (y < kante) d += `M${r1(x)},${r1(y)}q${r1(b / 2)},${r1(-8 - r * 2)} ${b},0t${b},0`; } m += strich(d, 4);
      m += `<g transform="${lage(sx, hor + 62 + wip, ` rotate(${r1(2.5 * Math.sin(f * 0.09))}) scale(0.95)`)}">${SCHIFF(f)}</g>`;
    }
    setze(this.see, m);
    const setz = (n, x, y, s) => { schiebe(this.g[n], x, y); const dick = 1.86 / k * .92; setze(this.g[n], s.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${(w * dick).toFixed(2)}"`)); }, H2 = (n, p) => haltung("turm-" + n, p, f)[0];
    // Hüpfen am Boden: allein reicht es nicht
    const hopp = (ab, h, n) => { const t = (f - ab) / n; return t > 0 && t < 1 ? -h * 4 * t * (1 - t) : 0; }, wackel = f > SPC + 16 ? 5 * feder(f, SPC + 16, 0.32, 26) : f > SPB + 16 ? 4 * feder(f, SPB + 16, 0.4, 9) : 0;
    const la = f >= SPB + 14, lc = f >= SPC + 17; const druck = q => 9 * Math.max(feder(f, q, 0.35, 5), 0);
    const ya = 0, A = H2("a", [[0, "rueck"], [36, "links", 0.3], [48, "rechts", () => 0], [50, "rechts", () => 1], [57, "traegt", 0.7], [SPB + 14, "last", 1], [SPB + 22, "last", () => 0], [SPC + 17, "last", 1], [SPC + 27, "last", () => 1]]); setz("a", 0, ya, A);
    // B springt auf die Schultern von A, C auf die von B
    const tb = anteil(f, SPB, 14), pb = wurf([-262, 0], [0, -S], tb, 90), dr = la ? druck(SPB + 14) + druck(SPC + 17) : 0;
    const B = H2("b", [[0, "rueck"], [12, "reckt", 1], [30, "rueck"], [36, "rechts", 0.3], [SPB - 8, "hockt", 0.6], [SPB, "springt"], [SPB + 14, "landet"], [SPB + 24, "oben", 0.7], [SPC + 17, "last", 1], [SPC + 27, "last", () => 1]]); setz("b", la ? wackel : pb[0], (la ? -S + dr * 1.6 : pb[1]) + hopp(14, 58, 15), B);
    const tc = anteil(f, SPC, 17), pc = wurf([262, 0], [0, -2 * S], tc, 120);
    const C = H2("c", [[0, "rueck"], [22, "reckt", 1], [40, "links", 0.3], [SPB + 6, "links", () => 0], [SPC - 8, "hockt", 0.6], [SPC, "springt"], [SPC + 17, "landet"], [SPC + 32, "sieht"], [176, "ruft", 0.4]]); setz("c", lc ? wackel * 2.6 : pc[0], (lc ? -2 * S + druck(SPC + 17) * 2.4 : pc[1]) + hopp(24, 64, 15), C);
    this.r.innerHTML = staub(f, SPB, -262, 0, 60, 5, 16) + staub(f, SPC, 262, 0, 60, 5, 16);
  }
};

/* ---- 385 Schritt zur Seite ------------------------------------------------- */
const p48Seite = {
  n: 120,
  baue(svg) {
    const s = this.s = 4.3, id = this.id = "p48e-r"; this.X = 1180; this.Y = 610; svg.innerHTML = grund(id, `<g transform="translate(${this.X} ${this.Y}) scale(1.28)"></g>`); const w = svg.querySelector("svg > g");
    // Weg quer durch das Bild, Randsteine, Fliesen
    let d = ""; for (let r = -16; r < 14; r++) d += `M${ecken([ipw(r, -0.9, 0, s)])}L${ecken([ipw(r, 0.9, 0, s)])}`; let v = ""; for (let l = -7; l < 7; l++) if (l !== 0 && l !== -1 && l !== 1) v += `M${ecken([ipw(-16, l * 1.5, 0, s)])}L${ecken([ipw(16, l * 1.5, 0, s)])}`; for (let r = -11; r < 11; r++) v += `M${ecken([ipw(r * 1.5, -11, 0, s)])}L${ecken([ipw(r * 1.5, -0.95, 0, s)])}M${ecken([ipw(r * 1.5, 0.95, 0, s)])}L${ecken([ipw(r * 1.5, 11, 0, s)])}`;
    neu(w, strich(v, 1.6) + flaeche([[-18, -0.95], [16, -0.95], [16, 0.95], [-18, 0.95]], s, WEISS, 6) + strich(d, 3));
    this.pfeil = neu(w, `<path transform="${boden(0, 0, 0, s)}" d="M-0.62,-0.2H0.1V-0.5L0.72,0L0.1,0.5V0.2H-0.62Z" fill="${GRUEN}" stroke="${INK}" stroke-width="0.055" stroke-linejoin="round"/>`);
    this.reihe = neu(w, ""); this.a = neu(w, ""); this.vorn = neu(w, ""); this.K = [[0.82, 0.9, 30], [0.95, 1.05, 18], [0.7, 0.8, 46], [0.9, 1.0, 26], [0.78, 0.9, 38], [1.0, 1.1, 14]];
  },
  zeige(f) {
    const s = this.s, id = this.id, SCHRITT = 34, LOS = 48, VOR = 1.15; let hinten = "", vorn = "";
    const los = weich(f, SCHRITT, 13), L = 1.75 * los, [px, py] = ipw(0, L, 0, s);
    // endlose Reihe: Pakete, Ordner, Kisten auf Beinen, jedes setzt sich einen Augenblick nach dem vor ihm in Gang
    const T = 0.118; for (let i = 17; i >= 0; i--) {
      const t0 = LOS + i * 2.6, t = f - t0, weit = t <= 0 ? 0 : t < 8 ? T * t * t / 16 : T * (t - 4), draengt = f < LOS ? 0.05 * Math.max(0, Math.sin(f * 0.42 - i * 0.9)) : 0, r = -VOR - i * 1.28 + weit + draengt * (t <= 0 ? 1 : 0), [a, b, h] = this.K[i % 6], geht = t > 0;
      if (r > 11 || r < -13) continue; const ph = r * 5.2, hub = geht ? 3 * Math.abs(Math.sin(ph)) : 2.2 * Math.max(0, Math.sin(f * 0.42 - i * 0.9)), z = 11 + hub, r0 = r - a / 2, l0 = -b / 2; let g = "";
      for (const [q, w] of [[-0.24, 0], [0.24, Math.PI]]) { const c = geht ? 0.2 * Math.cos(ph + w) : 0, hb = geht ? 4 * Math.max(0, Math.sin(ph + w)) : 0, o = ipw(r, q, z + 1, s), u = ipw(r + c, q, hb + 1, s); g += `<path d="M${ecken([o])}L${ecken([u])}l17,7"${linie(9)} fill="none" stroke-linecap="round"/>`; }
      const schwarz = h === 46; g += schwarz ? kasten(r0, l0, z, a, b, h, s, WEISS, INK, INK, 5) : kasten(r0, l0, z, a, b, h, s, WEISS, WEISS, `url(#${id})`, 5); const e = q => ecken([ipw(...q, s)]);
      const m = i % 3; if (m === 0) g += strich(`M${e([r0 + a / 2, l0, z + h])}L${e([r0 + a / 2, l0 + b, z + h])}L${e([r0 + a / 2, l0 + b, z + h * 0.6])}`, 5); else if (m === 1) for (let j = 1; j < 4; j++) g += strich(`M${e([r0, l0 + b, z + h * j / 4])}L${e([r0 + a, l0 + b, z + h * j / 4])}`, 3.5); else g += (schwarz ? hell(`M${e([r0 + a, l0 + b, z + 1])}L${e([r0 + a, l0 + b, z + h - 1])}`) : "") + (schwarz ? hell : strich)(`M${e([r0 + a * 0.25, l0 + b, z + h * 0.75])}L${e([r0 + a * 0.75, l0 + b, z + h * 0.75])}M${e([r0 + a * 0.25, l0 + b, z + h * 0.55])}L${e([r0 + a * 0.6, l0 + b, z + h * 0.55])}`, 4.5);
      hinten += `<g>${g}</g>`;
    }
    setze(this.reihe, hinten);
    // die Figur liest, wird angestupst, geht einen Schritt zur Seite, und alles läuft
    const [A, h] = haltung("seite", [[0, "liest"], [16, "merkt"], [26, "dreht", 0.25], [SCHRITT, "geht", g => gangB((g - SCHRITT) * 0.135)], [47, "schaut", 0.3], [62, "staunt"]], f), stups = 7 * feder(f, 15, 0.8, 4); schiebe(this.a, px + stups, py + stups / 2);
    const tel = f < 34 ? `<g transform="${lage(h[2] + 4, h[3] - 16, " rotate(8)")}">${rechteck(-15, -27, 30, 54, WEISS, 5)}${strich("M-7,-14H7M-7,-3H7", 4)}</g>${faust(h[2], h[3] + 4, 11)}` : ""; setze(this.a, A + tel);
    setze(this.vorn, f >= 14 && f < 24 ? `<g transform="${lage(-70, -150)}">${strahlen(0, 0, 26, 26, 5, 170, 300, 7)}</g>` : "");
  }
};

/* ---- 406 In fremden Schuhen ------------------------------------------------ */
const p48Schuhe = {
  n: 320, G: 4, B: 930, varianten: { amt: "Jemand vom Amt in den Schuhen der Antragstellerin", leitung: "Seitenscheitel in den Schuhen von Bob mit Pony" },
  baue(svg, v) {
    const L = v === "leitung", id = this.id = "p48f-r"; svg.innerHTML = grund(id, `<g></g>`); this.w = svg.querySelector("svg > g"); this.teile_ = [0, 1, 2, 3].map(() => neu(this.w, "")); [this.flur, this.hinten, this.leute, this.vorn] = this.teile_;
    const { G, B } = this;
    this.A = person({ wer: L ? "scheitel" : "eckig", g: G, x: 250, y: B, blick: 90, saat: 4, wege: [{ ab: 6, geh: 470, takt: 8, schritt: 17 }], haltung: [[0, 0, { mund: "schmunzeln" }], [30, 10, { arme: [{ winkel: [14, 40], hand: "faust" }, { winkel: [14, 40], hand: "faust" }], seh: [.3, .6], kopf: { neig: 8 } }]] });
    this.Bw = person({ wer: L ? "bob" : "zopf", g: G, x: 1500, y: B, blick: 270, saat: 9, wege: [{ ab: 230, geh: 836, lauf: true }], haltung: [[2, 12, { arme: [undefined, { winkel: [58, 8], hand: "zeigen" }], mund: "sprechen" }], [32, 12, { arme: [undefined, {}], mund: "ruhig" }], [84, 14, { arme: [{ winkel: [24, 104], hand: "faust" }, { winkel: [24, 104], hand: "faust" }], brauen: "skeptisch", mund: "schief" }], [200, 8, { arme: [{ winkel: [62, 40], hand: "offen" }, { winkel: [62, 40], hand: "offen" }], brauen: "hoch", mund: "staunen", augen: "gross" }], [230, 10, { arme: [null, null], brauen: "sorge", mund: "klein", augen: "punkt" }]] });
  },
  /* Schnürstiefel im Profil, Boden unter dem Knöchel bei (0, 0); an den Sohlen kleben Formulare. w Liniendicke, zug: so weit ist die Sohle vom Boden gelöst */
  schuh(x, y, dreh, w0, fern, offen = 0) { const w = w0 / .85;
    const L = linie(w), l = linie(w * .65), weiss = fern ? `url(#${this.id})` : WEISS, Z = (p, q) => `<g transform="${q}">${rechteck(p[0], p[1], p[2], 9, WEISS, w * .65)}</g>`;
    let s = `<g transform="${lage(-116, -6, " rotate(9)")}">${vieleck([[0, 0], [58, -10], [66, 10], [6, 20]], WEISS, w * .65)}${strich("M12,6l36,-6M14,13l24,-4", w * .5)}</g>`;
    s += Z([-92, -9, 270], "rotate(-.6)") + Z([-70, -18, 285], "rotate(.7)") + Z([-98, -27, 262], "rotate(-.3)") + `<g transform="${lage(176, -20, ` rotate(${r1(-22 - 10 * offen)})`)}">${vieleck([[0, 0], [62, -4], [66, 18], [2, 17]], WEISS, w * .65)}${strich("M12,5l40,-3M13,11l28,-2", w * .5)}</g>`;
    // Sohle mit Absatz und Profil
    s += `<path d="M-82,-58H188Q200,-56 199,-42Q198,-28 184,-28H44Q36,-28 33,-36H4Q2,-28 -6,-28H-72Q-86,-28 -86,-44Z" fill="${WEISS}"${L}/>` + strich("M-60,-28v-9M-40,-28v-9M-20,-28v-9M66,-28v-9M88,-28v-9M110,-28v-9M132,-28v-9M154,-28v-9M174,-28v-9", w * .65);
    // Zunge, Schaft, Vorderkappe, Fersenstück
    s += `<path d="M14,-172C22,-190 46,-190 52,-174L66,-132L30,-128Z" fill="${WEISS}"${L}/>` + `<path d="M-76,-58C-90,-88 -74,-112 -76,-146Q-77,-164 -60,-166L18,-168Q30,-168 34,-154C42,-128 56,-118 88,-110C138,-100 184,-98 186,-58Z" fill="${weiss}"${L}/>`;
    s += `<path d="M-77,-146Q-20,-136 36,-148" fill="none"${l}/><path d="M126,-103C112,-92 108,-76 112,-58M-83,-96C-58,-98 -44,-80 -46,-58M8,-144C12,-112 34,-92 74,-82" fill="none"${l}/>`;
    // Schnürung in Grün mit Schleife
    const band = [[12, -140, 38, -146], [17, -124, 46, -131], [28, -109, 58, -120], [44, -97, 76, -112]]; let g = "";
    for (const [a, b, c, d] of band) g += `<path d="M${a},${b}L${c},${d}" stroke="${INK}" stroke-width="${w * 2.7}" stroke-linecap="round"/><path d="M${a},${b}L${c},${d}" stroke="${GRUEN}" stroke-width="${w * 1.5}" stroke-linecap="round"/>`;
    const schleife = "M24,-146C-4,-176 -22,-150 24,-144C58,-172 82,-150 26,-143M22,-142Q6,-126 -8,-128M27,-142Q36,-126 28,-112"; g += `<path d="${schleife}" fill="none" stroke="${INK}" stroke-width="${w * 2.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${schleife}" fill="none" stroke="${GRUEN}" stroke-width="${w * 1.25}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<g transform="${lage(x, y, ` rotate(${r1(dreh)} -40 0) scale(.85)`)}">${s}${g}</g>`;
  },
  // Klebefäden zwischen Sohle und Boden, solange der Stiefel sich hebt
  faeden(x, y, hoch, w) { if (hoch < 3) return ""; let d = ""; for (const [a, k] of [[-66, .5], [-10, .8], [52, .7], [120, .9], [160, .6]]) { const h = hoch * (a < 0 ? 1 : .8); d += `M${r1(x + a)},${r1(y - h)}Q${r1(x + a + 7 * k)},${r1(y - h * .5)} ${r1(x + a - 3)},${r1(y + 2)}`; } return strich(d, w * .65); },
  zeige(f) {
    const { G, B, id } = this, SX = 690, SPR = 44, DRIN = 64, S1 = [112, 138], S2 = [146, 174], ZIEHT = 180, RUTSCHT = 204, SITZT = 216;
    // Kamera: beim Sprung in die Stiefel nah heran
    const nahe = weich(f, 48, 18) * (1 - weich(f, 92, 20)), k = 1 + 1.3 * nahe, w = 5 / k * (1 + .25 * nahe), bruch = [DRIN - 4, S1[1], S2[1], SITZT].reduce((s, t) => s + 7 * Math.max(0, feder(f, t, 1, 4)), 0);
    const mx = mische(960, 748, nahe), my = mische(540, 800, nahe); this.w.setAttribute("transform", `translate(960 ${r1(540 + bruch)}) scale(${k.toFixed(4)}) translate(${r1(-mx)} ${r1(-my)})`);
    let fl = NATUR.platte(100, 1820, B, { tiefe: 96, dicke: 24, strich: w }) + rechteck(160, 250, 250, 624, WEISS, w) + rechteck(190, 284, 190, 250, WEISS, w * .65) + rechteck(190, 580, 190, 250, WEISS, w * .65) + `<circle cx="374" cy="558" r="12" fill="${WEISS}"${linie(w * .65)}/>`;
    for (let i = 0; i < 3; i++) { const y = 260 + (i % 2) * 34; fl += rechteck(1270 + i * 170, y, 132, 178, WEISS, w) + strich(`M${1294 + i * 170},${y + 44}h84M${1294 + i * 170},${y + 74}h62M${1294 + i * 170},${y + 104}h78M${1294 + i * 170},${y + 134}h48`, w * .65); }
    setze(this.flur, fl);
    // die beiden Stiefel: heben, vorwärts, schwer aufsetzen
    const schritt = (p, [a, b], dx) => { const u = anteil(f, a, b - a), v = MENSCH.weich(u), h = u < .62 ? 46 * Math.sin(u / .62 * Math.PI / 2) : 46 * (1 - ((u - .62) / .38) ** 2); return { x: p + dx * MENSCH.weich((u - .15) / .7), h: u >= 1 ? 0 : h, w: u >= 1 ? 0 : -9 * Math.sin(Math.PI * Math.min(u * 1.3, 1)) }; };
    const fern = schritt(SX + 46, S1, 128), nah = schritt(SX, S2, 226), ruck = f >= ZIEHT && f < RUTSCHT ? Math.max(0, Math.sin((f - ZIEHT) / 8 * Math.PI)) * (5 + (f - ZIEHT) * .35) : 0; if (ruck) { fern.h = ruck * 1.4; fern.w = -ruck * .8; }
    const druck = 5 * Math.max(0, feder(f, DRIN - 2, .9, 4));
    const FB = B - 12, S = (s, fernab, yy) => this.faeden(s.x, yy, s.h, w) + this.schuh(s.x, yy - s.h + druck * .4, s.w, w, fernab, Math.min(s.h / 12, 2));
    // A: Anlauf, Sprung hinein, stolz, schwere Schritte, zieht vergeblich, fällt auf den Hosenboden
    const innen = [s => [s.x - 14, B - 84 - s.h], s => [s.x - 14, FB - 84 - s.h]], fu = [{ fuss: innen[0](nah), winkel: 0 }, { fuss: innen[1](fern), winkel: 0 }], mitte = (nah.x + fern.x) / 2 - 14, stand = { x: mitte, y: B - 84, blick: 90, beine: fu, huefte: [0, 0], lehne: 0, kopf: {}, arme: [{}, {}], mund: "froh", brauen: "keine", seh: [0, 0] };
    let a = this.A(f);
    if (f >= SPR) {
      const u = anteil(f, SPR, 26);
      if (u < 1) { const q = MENSCH.sprung(u, 42, { x: 470, y: B, g: G, blick: 90, weit: mitte - 470 }), h = MENSCH.weich((u - .34) / .4) * 84; a = { ...a, ...q, mund: "froh", y: B - h, beine: q.beine.map(b => ({ ...b, fuss: [b.fuss[0], b.fuss[1] - h - 40 * Math.sin(Math.PI * MENSCH.klemme((u - .34) / .4, 0, 1)) * .4] })) }; a = MENSCH.misch(a, stand, weichU((u - .76) / .24)); }
      else {
        a = { ...a, ...stand }; const hueft = t => ({ ...stand, blick: 45, arme: [{ winkel: [52, -100], hand: "faust" }, { winkel: [52, -100], hand: "faust" }] });
        a = MENSCH.misch(a, { ...a, kopf: { neig: 10 }, seh: [.2, .8], mund: "schmunzeln" }, weich(f, 74, 8) * (1 - weich(f, 100, 10)));
        // greift mit beiden Händen in den Schaft und hebt
        const greift = (s, dy) => [{ zu: [s.x + 30, dy - 142 - s.h], hand: "faust" }, { zu: [s.x + 38, dy - 146 - s.h], hand: "faust" }], heb = (von, bis, s, dy) => { const t = Math.min(weich(f, von - 8, 8), 1 - weich(f, bis, 7)); if (t > 0) { const hub = anteil(f, von, bis - von); a = MENSCH.misch(a, { ...a, arme: greift(s, dy), lehne: 12 - 16 * Math.sin(Math.PI * hub), huefte: [-2, 0], augen: hub > 0 && hub < 1 ? "kneifen" : "punkt", brauen: "sorge", mund: "gepresst" }, t); } };
        heb(...S1, fern, FB); heb(...S2, nah, B); 
        if (f >= ZIEHT - 8 && f < RUTSCHT) a = MENSCH.misch(a, { ...a, arme: greift(fern, FB), lehne: 10 - ruck * 1.3, augen: "kneifen", brauen: "sorge", mund: "gepresst", kopf: { neig: 6 - ruck } }, weich(f, ZIEHT - 8, 8));
      }
    }
    if (f >= RUTSCHT) {
      const u = anteil(f, RUTSCHT, SITZT - RUTSCHT), X = SX - 150, hoch = 26 * Math.max(0, Math.sin(anteil(f, SITZT, 7) * Math.PI)) * .5, von = { ...stand, arme: [{}, {}] };
      const sitz = [mische(mitte, X, Math.sin(u * Math.PI / 2) * .5 + u * .5), mische(B - 84 - 16 * G, B - 6, u * u) - hoch], los = i => ({ von: { zu: [fern.x + 30 + 8 * i, FB - 142 - 4 * i] }, nach: { winkel: [110 + 20 * i, 20] }, t: weich(f, RUTSCHT - 1, 7), hand: "offen" }), raus = weich(f, RUTSCHT + 1, 9), strampelt = f < SITZT ? 60 * Math.sin(Math.PI * u) : 0;
      const ruht = weich(f, SITZT, 10), bein = [0, 1].map(i => ({ fuss: [mische(fu[i].fuss[0], X + 76 + i * 10, raus), mische(fu[i].fuss[1], B - (i ? 3 * G : 0), raus * raus) - strampelt * raus - 30 * (1 - ruht) * raus * (f >= SITZT ? 1 : 0)], winkel: -34 * raus * (1 - ruht) - 4 }));
      a = { ...a, ...stand, x: sitz[0], y: B, sitz, beine: bein, lehne: mische(-4, -34, Math.sin(Math.PI * Math.min(u * .75, 1))) * (f < SITZT ? 1 : 0) + (f >= SITZT ? mische(-24, -6, ruht) + 6 * feder(f, SITZT, .5, 7) : 0), mund: "staunen", augen: "gross", brauen: "hoch", arme: [{ von: los(0), nach: { zu: [X - 44, B - 8], hand: "locker" }, t: weich(f, SITZT - 5, 9) }, { von: los(1), nach: { zu: [X - 30, B - 14], hand: "locker" }, t: weich(f, SITZT - 5, 9) }] };
      if (f > 228) a = MENSCH.misch(a, { ...a, mund: "schief", augen: "punkt", brauen: "sorge", seh: [.4, 0] }, weich(f, 228, 6));
    }
    // B hilft auf: kommt hinter den Stiefeln heran, beide Hände treffen sich
    let b = this.Bw(f); const D = 230 + gangdauer(664, { g: G, lauf: true });
    if (f >= SITZT + 20) {
      const u = weich(f, D - 4, 16), treff = [mische(740, 676, u), B - 232], hilft = { ...b, lehne: 15 * u, kruemme: 8 * u, brauen: "keine", mund: "froh", kopf: { neig: 4 } };
      if (u > 0) { b = MENSCH.misch(b, { ...hilft, arme: [{ winkel: [12, 20] }, { zu: treff, hand: "offen" }] }, u); a = MENSCH.misch(a, { ...a, mund: "froh", brauen: "keine", lehne: 4, kopf: { neig: -8 }, arme: [a.arme[0], { zu: [treff[0] - 6, treff[1] + 4], hand: "offen" }] }, weich(f, D + 4, 14)); }
    }
    const strichA = { strich: w }, Ab = mal({ ...a, ...strichA }), Bb = mal({ ...b, ...strichA }), hinterS = f < RUTSCHT + 4;
    setze(this.hinten, Bb); setze(this.leute, hinterS ? S(fern, true, FB) + (f < SPR + 8 ? S(nah, false, B) + Ab : Ab + S(nah, false, B)) : S(fern, true, FB) + S(nah, false, B) + Ab);
    // vor dem Bein im fernen Stiefel liegt dessen Schaft
    if (hinterS && f >= SPR + 8) setze(this.leute, S(fern, true, FB) + this.mitSchaft(a, fern, FB, w, strichA) + S(nah, false, B));
    let v = staub(f, DRIN - 3, SX + 20, B, 150, 8, 13, 3.5 * w / 5) + staub(f, S1[1], SX + 190, B, 150, 8, 26) + staub(f, S2[1], SX + 240, B, 150, 8, 26) + staub(f, SITZT, SX - 150, B, 120, 8, 26);
    if (f > ZIEHT && f < RUTSCHT) for (let i = 0; i < 3; i++) { const t = (f * .09 + i / 3) % 1; v += `<path transform="${lage(mitte + 50 + i * 20 + 40 * t, B - 470 - 40 * t + 60 * t * t)}" d="M0,-16C4,-6 9,-2 9,4A9,9 0 0 1 -9,4C-9,-2 -4,-6 0,-16Z" fill="${WEISS}"${linie(3.5)}/>`; }
    setze(this.vorn, v);
  },
  // A steht mit dem fernen Bein im fernen Stiefel: dessen Vorderseite liegt über dem Bein, der Körper davor
  mitSchaft(a, s, y, w, mehr) { return MENSCH.zeichne({ ...a, ...mehr }); }
};

/* ---- 411 Kaugummi am Schuh ------------------------------------------------- */
const p48Kaugummi = {
  n: 138, G: 3.2, B: 930, X0: 620,
  baue(svg) {
    const id = this.id = "p48g-r", { B, G, X0 } = this, U = B - 58; svg.innerHTML = grund(id, `<g></g>`); this.w = svg.querySelector("svg > g"); let g = "";
    // geschlossene Häuserzeile: Jedes Haus steht mit Tür auf der hinteren Gehwegkante
    let x = -160; for (let i = 0; x < 2700; i++) { const b = [250, 210, 290, 230, 270][i % 5], h = [470, 330, 540, 400, 300, 500, 360][i % 7], s = Math.floor((b - 40) / 74), l = (b - s * 74) / 2; g += rechteck(x, U - h, b, h, i % 3 === 1 ? `url(#${id})` : WEISS, 5); for (let r = 0; r * 92 + 230 < h; r++) for (let c = 0; c < s; c++) g += rechteck(x + l + 14 + c * 74, U - h + 34 + r * 92, 46, 54, WEISS, 3.5); g += rechteck(x + b / 2 - 34, U - 112, 68, 112, WEISS, 3.5) + `<circle cx="${x + b / 2 + 20}" cy="${U - 54}" r="4" fill="${INK}"/>`; x += b; }
    // Gehweg als Platte mit vorderer Kante und Fugen
    g += `<path d="M-200,${U}H2800V${B + 40}H-200Z" fill="${WEISS}"${linie(5)}/><path d="M-200,${B + 40}H2800V${B + 64}H-200Z" fill="${WEISS}"${linie(5)}/>` + strich([...Array(20)].map((_, i) => `M${-60 + i * 150},${U}l-46,${B + 40 - U}`).join(""), 3);
    neu(this.w, g); [this.zug, this.pc, this.a, this.vorn] = [0, 1, 2, 3].map(() => neu(this.w, ""));
    this.p = person({ wer: "kappe", g: G, x: X0, y: B, blick: 90, saat: 7, wege: [{ ab: 0, geh: X0 + 620, takt: 9, schritt: 24 }] });
  },
  zeige(f) {
    const { G, B, X0, id } = this, D = gangdauer(620, { g: G, takt: 9, schritt: 24 }), HALT = 74, SCHNALZ = 100, TREFF = 109, XE = X0 + 620;
    // je länger der Faden, desto schwerer der Schritt: die Zeit des Gangs dehnt sich
    const t = f < 26 ? f + 9 : 35 + (D - 35) * (1 - (1 - anteil(f, 26, HALT - 26)) ** 1.55), schwer = weich(f, 22, 30) * (1 - weich(f, HALT + 2, 12));
    let p = this.p(Math.min(t, D + 1)); p.lid = MENSCH.lid(f, 7);
    p = { ...p, lehne: (p.lehne || 0) + 15 * schwer, ...(schwer > .4 ? { brauen: "sorge", mund: "gepresst" } : {}) };
    const dreht = weich(f, HALT + 4, 14); if (f > HALT) p = { ...p, x: XE, blick: 90 + 180 * dreht, beine: MENSCH.misch({ beine: steh(XE, B, 90, G) }, { beine: steh(XE, B, 270, G) }, dreht).beine, kopf: { neig: 6 * dreht }, ...(dreht > .5 ? { augen: "gross", brauen: "hoch", mund: "klein" } : {}) };
    if (f > SCHNALZ - 4) p = MENSCH.misch(p, { ...p, augen: "gross", brauen: "hoch", mund: "staunen", kopf: { neig: -8 }, lehne: -5, arme: [{ winkel: [100, 40], hand: "offen" }, { winkel: [100, 40], hand: "offen" }] }, weich(f, SCHNALZ - 4, 6));
    // Aufprall: ein Ausfallschritt zurück, dann steht die Figur neben dem Rechner und schaut in die Kamera
    const stoss = weich(f, TREFF, 9), x = XE + 44 * stoss;
    if (f >= TREFF) { const auf = steh(XE, B, 270, G), neuF = steh(x, B, 270, G); p = { ...p, x, beine: auf.map((b, i) => { const v = MENSCH.weich((stoss - (i ? 0 : .35)) / .65); return { fuss: [mische(b.fuss[0], neuF[i].fuss[0], v), b.fuss[1] - 14 * Math.sin(Math.PI * v)], winkel: -10 * Math.sin(Math.PI * v) }; }), lehne: -5 - 12 * Math.sin(Math.PI * anteil(f, TREFF, 13)) }; p = MENSCH.misch(p, { ...p, blick: 360, beine: steh(x, B, 0, G), lehne: 0, kopf: {}, arme: [{}, {}], brauen: "gerade", mund: "gerade", augen: "halb" }, weich(f, TREFF + 12, 13)); }
    const s = MENSCH.stelle(p), nah = [s.fuesse[0][0] - (f < HALT + 11 ? 16 : -4), s.fuesse[0][1]];
    // der alte Rechner: erst zieht es ihn ein Stück mit, dann schnellt er heran
    const zieht = 96 * weich(f, 30, 40), u = anteil(f, SCHNALZ, TREFF - SCHNALZ), P0 = [330 + zieht, B - 4], Z1 = [XE - 158, B - 4], q = u > 0 ? [mische(P0[0], Z1[0], u * u), mische(P0[1], Z1[1], u) - 130 * 4 * u * (1 - u)] : P0;
    const w = u > 0 ? (u < 1 ? 360 * u * u * (3 - 2 * u) : 6 * feder(f, TREFF, .8, 6)) : 8 * weich(f, 30, 34) + (f > HALT ? 2 * Math.sin(f * 1.6) : 0);
    // kippt über die vordere Kante, solange er steht; fliegt um seine Mitte
    const dreh = u > 0 && u < 1 ? `translate(0 -110) rotate(${r1(w + 8 * (1 - u))}) translate(0 110)` : `translate(112 0) rotate(${r1(w)}) translate(-112 0)`;
    setze(this.pc, `<g transform="${lage(q[0], q[1], " " + dreh)}">${rechteck(-118, -46, 236, 46, INK, 5)}${hell("M20,-22H96M-96,-22H-60", 5)}${vieleck([[-60, -46], [60, -46], [44, -66], [-44, -66]], WEISS, 5)}${rechteck(-108, -236, 216, 170, INK, 5)}${rechteck(-86, -214, 172, 126, PAPIER, 3.5)}${rechteck(-66, -196, 30, 20, f % 20 < 12 || f > TREFF ? GRUEN : WEISS, 3.5)}</g>`);
    // Gummi: an beiden Enden dick, in der Mitte dünn; der Klecks klebt unter der Sohle und am Gehäuse
    const fx = nah[0], fy = nah[1] + 1, sx = q[0] + 104, sy = q[1] - 64, L = Math.max(fx - sx, 1); let g = "";
    if (f < TREFF) {
      const dick = mische(40, 9, anteil(L, 60, 640)), durch = u > 0 ? 8 : mische(18, 74, anteil(L, 80, 420)) * (1 - .88 * weich(f, 40, 30)) + (f > HALT ? 4 * Math.sin(f * 1.7) : 0), pt = v => [mische(sx, fx, v), mische(sy, fy, v) + durch * 4 * v * (1 - v)], br = v => dick * .5 + 26 * Math.abs(2 * v - 1) ** 6, ob = [], un = [];
      for (let i = 0; i <= 24; i++) { const v = i / 24, [X, Y] = pt(v); ob.push([X, Math.min(Y - br(v) * .6, B + 4)]); un.push([X, Math.min(Y + br(v) * .6, B + 13)]); }
      g += `<path d="M${ecken(ob)}L${ecken(un.reverse())}Z" fill="${WEISS}"${linie(5)}/>`;
      if (L > 200) for (const [a, b, d] of [[.03, .34, 40], [.64, .97, 34]]) { const p1 = pt(a), p2 = pt(b), m = pt((a + b) / 2); g += `<path d="M${ecken([p1])}Q${r1(m[0])},${r1(Math.min(m[1] + d * (1 - .7 * weich(f, 40, 30)), B + 34))} ${ecken([p2])}" fill="none"${linie(3.5)}/>`; }
    }
    // Aufprallstriche hinter Rechner und Figur
    if (f >= TREFF && f < TREFF + 12) g += strahlen(XE - 62, B - 130, 236 + 5 * (f - TREFF), 44, 9, 190, 350, 5);
    setze(this.zug, g); setze(this.a, MENSCH.zeichne(p));
    const kl = weich(f, TREFF, 6);
    setze(this.vorn, f >= TREFF ? `<g transform="translate(${r1(x - 40)} ${B + 6}) scale(1 ${r1(.3 + .7 * kl)})"><path d="M-116,8C-112,-52 -74,-30 -52,-38C-22,-48 -8,-16 14,-22C40,-28 58,-14 62,6C64,22 -118,24 -116,8Z" fill="${WEISS}"${linie(5)}/><path d="M-84,-14Q-66,-24 -50,-16" fill="none"${linie(3.5)}/></g>` : "");
    const cam = weich(f, 10, 74) * 250; this.w.setAttribute("transform", `translate(${r1(-cam)} 0)`);
  }
};

/* ---- 434 Zwei Enden einer Bank --------------------------------------------- */
const p48Bank = {
  n: 312, G: 3.1, B: 940,
  baue(svg) {
    const id = this.id = "p48h-r", { B } = this;
    let g = NATUR.platte(70, 2300, B, { tiefe: 110, dicke: 24 }) + NATUR.wolke(330, 270, 250, { form: 1 }) + NATUR.wolke(1600, 210, 210, { form: 2 });
    // ein Baum hinter der Bank, Laternen außen
    g += `<path d="M896,896C922,740 918,600 890,452H1030C1002,600 998,740 1024,896Q960,908 896,896Z" fill="${WEISS}"${linie(5)}/>` + strich("M936,520q8,60 2,130M978,600q-6,70 2,140", 3.5, ' stroke-linecap="round"') + `<path d="M560,336C500,262 590,170 680,186C700,92 842,64 906,120C970,46 1122,54 1150,130C1250,84 1380,146 1354,238C1452,276 1416,396 1316,396C1278,452 1168,454 1122,408C1056,464 896,464 834,412C780,458 664,450 636,392C574,400 544,376 560,336Z" fill="${WEISS}"${linie(5)}/>` + strich("M700,262q24,-22 48,0M850,196q24,-22 48,0M960,284q24,-22 48,0M1110,206q24,-22 48,0M1220,292q24,-22 48,0M770,356q24,-22 48,0M1070,372q24,-22 48,0", 3.5, ' stroke-linecap="round"');
    for (const x of [130, 1790]) g += rechteck(x - 6, 330, 12, 556, INK, 0) + rechteck(x - 20, 868, 40, 24, INK, 5) + vieleck([[x - 38, 330], [x + 38, 330], [x + 28, 240], [x - 28, 240]], WEISS, 5) + vieleck([[x - 46, 240], [x + 46, 240], [x, 202]], INK, 5);
    svg.innerHTML = grund(id, `<g>${g}</g><g></g><g></g><g></g>`); [, this.lehne, this.leute, this.vorn] = svg.querySelectorAll("svg > g");
    this.kommt = person({ wer: "fedora", g: this.G, x: 2060, y: B, blick: 270, saat: 6, wege: [{ ab: -20, geh: 1560, takt: 9, schritt: 21 }, { ab: 66, dreh: 360, n: 14 }], haltung: [[0, 0, { mund: "ruhig" }]] });
  },
  // Rutschen: hinlehnen, abdrücken, das Gesäß gleitet, die Füße holen nacheinander auf. Jeder Rutsch hat eigene Weite, Dauer und Eigenart
  rutsch(f, liste, x0) {
    let x = x0, l = 0, r = 0, neig = 0, druck = 0, art = "", hebt = [0, 0], hub = 0;
    for (const [ab, n, d, wie] of liste) {
      const u = (f - ab) / n; if (u <= 0) break; const s = Math.sign(d), v = Math.min(u, 1);
      const zug = wie === "ruckelt" ? (MENSCH.weich(v / .3) + MENSCH.weich((v - .32) / .26) + MENSCH.weich((v - .62) / .34)) / 3 : wie === "schwung" ? 1 - (1 - MENSCH.klemme((v - .12) / .8, 0, 1)) ** 2.6 : MENSCH.weich((v - .15) / .6);
      x += d * zug; const vor = [s > 0 ? 1 : 0, s > 0 ? 0 : 1]; const holt = i => MENSCH.weich((v - (vor[0] === i ? .3 : .58)) / .4);
      l += d * holt(0); r += d * holt(1); if (v < 1) { neig = s * (wie === "schleicht" ? 4 : 10) * Math.sin(Math.PI * Math.min(v * 1.5, 1)) - s * 5 * Math.sin(Math.PI * MENSCH.klemme(v * 2 - 1, 0, 1)); druck = Math.sin(Math.PI * v); art = wie; hebt = [0, 1].map(i => Math.sin(Math.PI * holt(i)) * 14); hub = (wie === "schwung" ? 7 : 3) * Math.sin(Math.PI * Math.min(v * 1.4, 1)); }
    }
    return { x, fuss: [l, r], neig, druck, art, hebt, hub };
  },
  zeige(f) {
    const { G, B } = this, SITZ = B - 23 * G, XA = 330, XB = 1560, SETZT = 82, NAH = 236, GIBT = 252;
    const RA = [[122, 22, 92, "schleicht"], [158, 14, 150, "schwung"], [186, 26, 104, "ruckelt"], [221, 13, 170, "schwung"]], RB = [[140, 12, -130, "schwung"], [168, 24, -88, "schleicht"], [200, 13, -168, "schwung"], [219, 20, -108, "ruckelt"]];
    const a = this.rutsch(f, RA, XA), b = this.rutsch(f, RB, XB), last = 8 * Math.max(0, feder(f, SETZT + 11, .8, 5)) + 2 * a.druck + 2 * b.druck;
    // Bank: Lehne und Sitz geben unter dem Gewicht etwas nach
    const brett = (y, h, k = 1) => `<path d="M170,${y}Q960,${r1(y + last * k)} 1750,${y}V${y + h}Q960,${r1(y + h + last * k)} 170,${y + h}Z" fill="${WEISS}"${linie(5)}/>`, fuss = x => rechteck(x - 14, SITZ + 24, 28, B - SITZ - 26, WEISS, 5);
    let l = ""; for (const x of [260, 960, 1660]) l += rechteck(x - 13, SITZ - 128, 26, 140, WEISS, 5); setze(this.lehne, l + brett(SITZ - 124, 34) + brett(SITZ - 74, 34) + [230, 960, 1690].map(fuss).join("") + brett(SITZ - 6, 30, 1.6));
    const sitzt = (wer, q, blick, saat) => ({ wer, g: G, x: q.x, y: B, blick, lid: MENSCH.lid(f, saat), sitz: [q.x, SITZ + 2 - q.hub + last * .4], beineVorn: true, beine: [0, 1].map(i => ({ fuss: [(i ? 8.6 : -8.6) * G + (wer === "locs" ? XA : XB) + q.fuss[i], B - q.hebt[i]] })), lehne: q.neig, kopf: { neig: -q.neig * .5 }, mund: "ruhig", arme: [0, 1].map(i => ({ von: { zu: [q.x + (i ? 11 : -11) * G, SITZ - 24] }, nach: { zu: [q.x + (i ? 25 : -25) * G, SITZ - 5], hand: "locker" }, t: weichU(q.druck * 2.2) })) });
    const miene = q => q.art === "schwung" ? { augen: "kneifen", mund: "gepresst" } : q.art === "ruckelt" ? { mund: "klein", brauen: "hoch" } : { mund: "schmunzeln", brauen: "hoch" };
    // A sieht weg, schielt, rutscht
    let A = { ...sitzt("locs", a, 0, 3), ...(a.art ? miene(a) : f < 50 ? { seh: [-.9, 0] } : f < 74 ? { seh: [.9, 0], brauen: "hoch" } : f < 100 ? { seh: [-.9, 0] } : { seh: [.9, 0], mund: "schmunzeln" }) };
    let Bf; if (f < SETZT) Bf = this.kommt(f); else {
      const u = weich(f, SETZT, 15), da = { ...sitzt("fedora", b, 0, 8), ...(b.art ? miene(b) : f < 112 ? { seh: [.9, 0] } : { seh: [-.9, 0], mund: "schmunzeln" }) };
      if (u < 1) { const s0 = steh(XB, B, 0, G), H = [mische(XB, XB, u), mische(B - 29.7 * G + 8 * G, SITZ + 2, u)]; Bf = { ...da, sitz: H, vor: 0, lehne: 0, kopf: { neig: 0, dy: 1.4 * Math.sin(Math.PI * u) }, beine: s0.map((z, i) => ({ fuss: [mische(z.fuss[0], da.beine[i].fuss[0], u), B] })), arme: [{ von: { winkel: [10, 0] }, nach: da.arme[0], t: u }, { von: { winkel: [10, 0] }, nach: da.arme[1], t: u }], beineVorn: u > .25 }; } else Bf = da;
    }
    // Der letzte Rutsch endet Schulter an Schulter: beide wippen nach und teilen einen Becher
    if (f > NAH) { const w = 5 * feder(f, NAH, .45, 8); A.lehne += w; Bf.lehne = (Bf.lehne || 0) - w; }
    let v = "", t = anteil(f, 60, 70); if (f >= GIBT - 10) {
      const zu = weich(f, GIBT - 10, 14), mitte = (a.x + b.x) / 2, auf = weich(f, GIBT + 6, 14), rein = weich(f, GIBT - 10, 10), cx = mische(b.x + 10, mitte, auf), cy = SITZ - mische(20, 74, auf) - 3 * Math.sin((f - GIBT) * .12) * auf;
      A = MENSCH.misch(A, { ...A, blick: 30, seh: [0, 0], mund: "froh", augen: f > GIBT + 22 ? "froh" : "punkt", brauen: "keine", lehne: 3, arme: [A.arme[0], { zu: [cx - 15, cy + 10], hand: "faust", haelt: true, lage: "vorn" }] }, weich(f, GIBT + 6, 12));
      Bf = MENSCH.misch(Bf, { ...Bf, blick: 330, seh: [0, 0], mund: "froh", augen: f > GIBT + 22 ? "froh" : "punkt", brauen: "keine", lehne: -3, arme: [{ zu: [cx + 15, cy + 12], hand: "faust", haelt: true, lage: "vorn" }, Bf.arme[1]] }, zu);
      const becher = `<g transform="${lage(cx, mische(SITZ - 8, cy, rein))}">${vieleck([[-25, -32], [25, -32], [19, 30], [-19, 30]], GRUEN, 5)}${f > GIBT ? strich(`M-9,-46q${r1(-9 + 3 * Math.sin(f * .2))},-14 0,-28t0,-26M11,-46q${r1(-9 + 3 * Math.sin(f * .2 + 1))},-14 0,-28t0,-26`, 3.5, ' stroke-linecap="round"') : ""}</g>`;
      setze(this.leute, mal(A, null) + ""); const sA = MENSCH.zeichne({ ...A }), sB = MENSCH.zeichne({ ...Bf, vorn: "" });
      // Der Becher liegt zwischen den Körpern und den beiden Händen
      const haende = p => { const s = MENSCH.stelle(p); return s; }; setze(this.leute, MENSCH.zeichne({ ...A, arme: [A.arme[0], { ...A.arme[1] }] }) + MENSCH.zeichne(Bf) + becher + this.faeuste(cx, cy, A, Bf, f > GIBT + 12, f > GIBT - 2)); void sA; void sB;
    } else setze(this.leute, mal(A) + mal(Bf));
    // ein Blatt trudelt, solange nichts geschieht
    if (t > 0 && f < 200) { const x = 1090 + 110 * Math.sin(t * 9), y = mische(430, B + 14, t); v += `<g transform="${lage(x, y, ` rotate(${r1(t < 1 ? 40 * Math.cos(t * 9) : 0)})`)}"><path d="M-24,0C-10,-18 12,-18 26,0C12,16 -10,16 -24,0ZM-34,0H20" fill="${WEISS}"${linie(3.5)}/></g>`; }
    setze(this.vorn, v);
  },
  faeuste(x, y, A, Bf, eins, zwei) { const f = (px, py) => `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(5.2 * this.G)}" fill="${WEISS}"${linie(5)}/>`; const a = MENSCH.stelle(A).haende[1], b = MENSCH.stelle(Bf).haende[0]; return (eins ? f(a[0], a[1]) : "") + (zwei ? f(b[0], b[1]) : ""); }
};

/* ---- 454 Rucksack voller Steine -------------------------------------------- */
const p48Rucksack = {
  n: 318, G: 3, B: 880, ST: [560, 900, 1240], K: 1800, H: 62,
  // Fallen der drei Steine in den Rucksack, Verneigen vor der Kante, Steine rollen heraus, Aufstieg
  T: [12, 68, 128], KIPP: 192, RAUS: [201, 210, 219], STEIGT: 240,
  baue(svg) {
    const id = this.id = "p48i-r", { B, K, H, ST } = this, HK = H * 3; svg.innerHTML = grund(id, `<g></g>`); this.w = svg.querySelector("svg > g"); let g = NATUR.wolke(420, 210, 230, { form: 1 }) + NATUR.wolke(1420, 170, 210, { form: 2 }) + NATUR.wolke(2300, 230, 240, { form: 1 });
    // Boden und Felsstufe als ein geschlossener Block
    g += `<path d="M150,${B}H${K}V${B - HK}H${K + 760}V${B + 44}H150Z" fill="${WEISS}"${linie(5)}/>` + strich(`M230,${B + 22}h90M700,${B + 24}h120M1120,${B + 20}h70M1500,${B + 24}h130M${K + 30},${B - HK + 46}h110M${K + 18},${B - HK + 104}h60M${K + 330},${B - HK + 70}h150M${K + 210},${B - 40}h130M${K + 560},${B - 90}h100`, 3.5, ' stroke-linecap="round"');
    // drei Stationen: Kasten auf einem Pfosten, vorn die Rutsche
    for (const x of this.kasten || ST) g += rechteck(x + 92, 400, 18, B - 400, WEISS, 5) + rechteck(x + 72, B - 14, 58, 14, WEISS, 5) + vieleck([[x + 20, 330], [x + 20, 392], [x - 88, 440], [x - 88, 384]], WEISS, 5) + vieleck([[x + 20, 346], [x + 20, 378], [x - 74, 420], [x - 74, 394]], `url(#${id})`, 3.5) + rechteck(x + 20, 230, 170, 176, WEISS, 5) + rechteck(x + 58, 252, 94, 128, WEISS, 3.5) + schrift("§", x + 105, 346, 88);
    const y = B - HK; g += rechteck(K + 430, y - 236, 250, 236, WEISS, 5) + vieleck([[K + 396, y - 232], [K + 555, y - 350], [K + 714, y - 232]], WEISS, 5) + rechteck(K + 520, y - 140, 74, 140, `url(#${id})`, 3.5) + `<circle cx="${K + 580}" cy="${y - 68}" r="4" fill="${INK}"/>`;
    neu(this.w, g + (this.tafeln ? this.tafeln() : "")); [this.fahne, this.liegt, this.a, this.vorn] = [0, 1, 2, 3].map(() => neu(this.w, ""));
    this.form = [[[-50, 6], [-40, -26], [8, -31], [44, -24], [51, 8], [36, 31], [-38, 31]], [[-51, 12], [-46, -20], [-10, -31], [42, -28], [50, 2], [44, 31], [-34, 31]], [[-50, -2], [-34, -31], [30, -30], [51, -10], [46, 22], [20, 31], [-42, 31]]];
    const G = this.G, o = { g: G, schritt: 25 }; const von = this.von ?? ST[0]; let x = von, t = this.los ?? 24; const wege = [];
    for (const [ziel, takt] of this.ziele || [[ST[1], 7], [ST[2], 8], [K - 252, 9]]) { const n = gangdauer(ziel - x, { ...o, takt }); wege.push({ ab: t, geh: ziel, takt, schritt: 25 }); x = ziel; t += n + (this.halt || 14); this.an = t - (this.halt || 14); this.da = [...(this.da || []), this.an]; }
    // Mütze weiß mit Tintenrand (Regel für alle Hüte), aus der schwarzen des CI umgefärbt
    KOPF.muetze = Object.fromEntries(Object.entries(KOPF.beanie).map(([w, t]) => [w, t.map(q => q.replaceAll('stroke="#FFFFFF" stroke-width="2"', `stroke="${INK}" stroke-width="3.5"`).replaceAll('fill="#000000"', `fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"`))]));
    this.p = person({ wer: "muetze", g: G, x: von, y: B, blick: 90, saat: 5, wege });
  },
  stein(i, x, y, w = 0) { return `<g transform="${lage(x, y, ` rotate(${r1(w)})`)}">${vieleck(this.form[i], WEISS, 5)}${strich(["M-30,-8L4,-15L26,-6M-8,14L20,10", "M-26,-10L6,-16M8,8L32,2M-24,14L-8,10", "M-28,4L-4,-12L20,-8M10,12L28,6"][i], 3.5, ' stroke-linecap="round"')}</g>`; },
  zeige(f) {
    const { G, B, K, H, T, RAUS, KIPP, STEIGT, ST } = this, HK = H * 3; let p = this.p(f);
    const drin = T.filter(t => f >= t + 9).length, raus = RAUS.filter(t => f >= t).length, voll = drin - raus, letzter = drin ? T[drin - 1] + 9 : -99;
    // jede Last beugt den Rücken weiter; beim Aufprall geht die Figur kurz in die Knie
    const last = drin ? mische([0, 7, 13, 19][drin - 1], [0, 7, 13, 19][drin], weich(f, letzter, 8)) : 0, stoss = f - letzter < 16 && f >= letzter ? Math.sin(Math.PI * (f - letzter) / 16) * [1, .8][+(f - letzter > 8)] : 0;
    if (f < KIPP) p = { ...p, lehne: (p.lehne || 0) * .5 + last, huefte: [p.huefte[0] || 0, (p.huefte[1] || 0) + 2.4 * stoss + last * .05], kopf: { neig: -last * .6 + 6 * stoss }, ...(stoss > .1 ? { augen: "kneifen", mund: "gepresst" } : drin > 2 ? { brauen: "sorge", mund: "gepresst" } : drin > 1 ? { mund: "gerade" } : {}) };
    // vor der Kante: hochschauen, Einfall, tief verneigen
    if (f >= this.an + 2 && f < STEIGT) { p = MENSCH.misch(p, { ...p, lehne: 8, kopf: { neig: -16 }, brauen: "hoch", mund: "klein" }, weich(f, this.an + 2, 8)); if (f > KIPP - 9) p = { ...p, mund: "froh", brauen: "hoch", kopf: { neig: mische(-16, 0, weich(f, KIPP - 9, 7)) } }; }
    if (f >= KIPP && f < STEIGT) { const u = Math.min(anteil(f, KIPP, 10), 1 - anteil(f, STEIGT - 14, 13)), q = MENSCH.beuge(u, .95); p = { ...p, ...q, lehne: mische(8, 0, Math.min(u * 3, 1)) + (q.lehne || 0) + (raus && u > .9 ? 3 * Math.sin((f - KIPP) * .7) : 0), arme: [{ winkel: [-14 * u, 14] }, { winkel: [-10 * u, 14] }], mund: "froh", augen: "froh" }; }
    if (this.zieht) p = this.zieht(p, f);
    const X = K - 252, orte = [[X, B], [K - 156, B - H], [K - 52, B - 2 * H], [K + 62, B - HK], [K + 122, B - HK], [K + 180, B - HK]], AN = STEIGT + 6 * 10;
    if (f >= STEIGT) { p = { ...p, ...steige(f, { ab: STEIGT, takt: 10, orte, g: G }), kruemme: 0, kopf: {}, mund: "froh" }; if (f >= AN - 2) p = MENSCH.misch(p, { ...p, augen: "froh", lehne: -4, kopf: { neig: -8 }, arme: [{ winkel: [122 + 6 * feder(f, AN + 6, .6, 8), 22], hand: "offen" }, { winkel: [138 - 6 * feder(f, AN + 6, .6, 8), 12], hand: "offen" }] }, weich(f, AN - 2, 9)); }
    // Rucksack: liegt am Rücken an und dreht mit dem Rumpf; er wächst mit jedem Stein
    const s = MENSCH.stelle(p), [hu, sch] = this.rumpf(s), ax = [sch[0] - hu[0], sch[1] - hu[1]], len = Math.hypot(...ax), e = [ax[0] / len, ax[1] / len], q = [e[1], -e[0]], w = Math.atan2(e[0], -e[1]) * 180 / Math.PI;
    const ruck = f < KIPP ? .1 * feder(f, letzter, .8, 5) : .05 * feder(f, RAUS[Math.max(raus - 1, 0)], .9, 5), fuell = f < letzter + 6 && drin && f < KIPP ? mische(drin - 1, drin, weich(f, letzter, 6)) : raus ? mische(voll + 1, voll, weich(f, RAUS[raus - 1], 6)) : voll, hoch = 104 + fuell * 34, breit = 62 + fuell * 17, rk = 8.6 * G, unten = [hu[0] + q[0] * rk + e[0] * 2, hu[1] + q[1] * rk + e[1] * 2];
    const b2 = breit, off = (KIPP + 6 < f && f < STEIGT) || !fuell, sack = `<g transform="${lage(unten[0], unten[1], ` rotate(${r1(w)}) scale(${r1(100 * (1 + ruck)) / 100} ${r1(100 * (1 - ruck)) / 100})`)}"><path d="M4,0H${r1(-b2 + 16)}C${r1(-b2 - 12)},-4 ${r1(-b2 - 8 - fuell * 3)},${r1(-hoch * .72)} ${r1(-b2 + 14)},${-r1(hoch)}H4Z" fill="${INK}"${linie(5)}/>${rechteck(-b2 + 16, -r1(hoch) - 9, b2 - 8, 18, WEISS, 5)}${rechteck(r1(-b2 * .8), -46, r1(b2 * .56), 34, WEISS, 3.5)}${fuell > .6 ? hell(`M${r1(-b2 * .86)},${r1(-hoch * .62)}q${r1(b2 * .3)},-14 ${r1(b2 * .5)},2`, 3.5, ' stroke-linecap="round"') : ""}${fuell > 1.6 ? hell(`M${r1(-b2 * .5)},${r1(-hoch * .8)}q${r1(b2 * .2)},-9 ${r1(b2 * .34)},4`, 3.5, ' stroke-linecap="round"') : ""}</g>`; void off;
    // Gurt um die nahe Schulter, unter dem nahen Arm hindurch
    const P = (a, b) => ecken([[hu[0] + e[0] * len * a + q[0] * b * G, hu[1] + e[1] * len * a + q[1] * b * G]]), gurt = `<path d="M${P(1.02, 7)}C${P(1.16, 0)} ${P(1.02, -7.5)} ${P(.78, -6)}C${P(.5, -4)} ${P(.42, 4)} ${P(.4, 8)}" fill="none"${linie(13)}/><path d="M${P(1.02, 7)}C${P(1.16, 0)} ${P(1.02, -7.5)} ${P(.78, -6)}C${P(.5, -4)} ${P(.42, 4)} ${P(.4, 8)}" fill="none" stroke="${WEISS}" stroke-width="5"/>`;
    const mund = [unten[0] + e[0] * hoch + q[0] * b2 * .5, unten[1] + e[1] * hoch + q[1] * b2 * .5];
    let liegt = "", fliegt = "";
    T.forEach((t, i) => { const a = f - t; if (a >= -6 && a < 9) { const r = Math.min((a + 6) / 6, 1), v = Math.max(a, 0) / 9, x0 = ST[i] - 84; fliegt += this.stein(i, a < 0 ? mische(ST[i] - 10, x0, r * r) : mische(x0, mund[0], v), a < 0 ? mische(362, 398, r * r) : mische(398, mund[1] + 20, v * v), a < 0 ? -24 * r : mische(-24, 0, v)); } });
    const platz = [[K - 53, B - 31], [K - 157, B - 31], [K - 53, B - 31 - H]];
    RAUS.forEach((t, i) => { const u = (f - t) / 12; if (u < 0) return; const [zx, zy] = platz[i]; if (u >= 1) { liegt += this.stein(i, zx, zy - fall(f - t - 12, 0.001, 0)); return; } const h = [70, 60, 120][i]; fliegt += this.stein(i, mische(mund[0], zx, u), mische(mund[1], zy, u * u) - h * 4 * u * (1 - u) * .6, mische(w + 90, 360, u)); });
    RAUS.forEach((t, i) => { liegt = (i < 2 ? staub(f, t + 12, platz[i][0], B, 60, 4, 12) : "") + liegt; });
    setze(this.liegt, liegt); setze(this.a, MENSCH.zeichne({ ...p, hinten: sack, ding: gurt })); setze(this.vorn, fliegt);
    const fx = K + 330, fy = B - HK, o = f >= AN, w1 = 7 * Math.sin(f * .2), w2 = 9 * Math.sin(f * .2 - 1.3); setze(this.fahne, rechteck(fx - 5, fy - 300, 10, 300, WEISS, 5) + `<path d="M${fx + 5},${fy - 294}Q${fx + 50},${r1(fy - 294 + w1)} ${fx + 118},${r1(fy - 284 + w2)}V${r1(fy - 210 + w2)}Q${fx + 50},${r1(fy - 214 + w1)} ${fx + 5},${fy - 208}Z" fill="${o ? GRUEN : WEISS}"${linie(5)}/>`);
    const m = this.kamera ? this.kamera(f) : 860 + 740 * weich(f, 30, 130) + 220 * weich(f, STEIGT - 6, 40), hy = 60 * weich(f, STEIGT - 6, 36); this.w.setAttribute("transform", `translate(${r1(960 - m)} ${r1(hy)})`);
  },
  rumpf(s) { return [s.huefte, [(s.schulter[0][0] + s.schulter[1][0]) / 2, (s.schulter[0][1] + s.schulter[1][1]) / 2]]; }
};

/* ---- 456 Zwei Regentropfen ------------------------------------------------- */
const p48Tropfen = {
  n: 264,
  baue(svg) {
    const id = this.id = "p48j-r", X = this.X = 590, Y = this.Y = 70, B = this.B = 1250, Hh = this.Hh = 800;
    // draußen steht ein Haus; davor die beschlagene Scheibe, frei nur dort, wo Tropfen liefen
    let g = `<rect x="${X}" y="${Y}" width="${B}" height="${Hh}" fill="${PAPIER}"/>`; { const b = 124, x = 1148, h = 372; g += rechteck(x, Y + Hh - h, b, h, WEISS, 6) + vieleck([[x - 10, Y + Hh - h], [x + b / 2, Y + Hh - h - 52], [x + b + 10, Y + Hh - h]], WEISS, 6); for (let r = 0; r < Math.floor(h / 78); r++) for (let c = 0; c < 2; c++) g += rechteck(x + 20 + c * 42, Y + Hh - h + 24 + r * 70, 26, 34, WEISS, 5); }
    svg.innerHTML = `<defs>${RASTER(id)}<mask id="p48j-m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><g></g></mask><clipPath id="p48j-s"><rect x="${X}" y="${Y}" width="${B}" height="${Hh}"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>` +
      `<g>${strich("M0,240H520M0,720H520", 0)}</g><g clip-path="url(#p48j-s)">${g}<rect x="${X}" y="${Y}" width="${B}" height="${Hh}" fill="url(#${id})" mask="url(#p48j-m)"/><g></g></g><g></g><g></g><g></g>`;
    this.spur = svg.querySelector("mask g"); const q = svg.querySelectorAll("svg > g"); this.tropfen = q[1].lastElementChild; [, , this.rahmen, this.a, this.vorn] = q;
    this.rahmen.innerHTML = `<path d="M${X - 46},${Y - 46}H${X + B + 46}V${Y + Hh + 20}H${X - 46}ZM${X},${Y}V${Y + Hh}H${X + B}V${Y}Z" fill="${WEISS}" fill-rule="evenodd"${linie(8)}/>`;
    this.vorn.innerHTML = rechteck(-20, Y + Hh, 1980, 44, WEISS, 8) + `<rect x="-20" y="${Y + Hh + 44}" width="1980" height="200" fill="${WEISS}"${linie(6)}/>` + strich("M480,1002H1440V1090M480,1002V1090", 5) + `<path d="M486,800h34q30,4 24,30t-40,22" fill="none"${linie(7)}/>` + vieleck([[404, 780], [496, 780], [482, 872], [418, 872]], WEISS, 7);
  },
  zeige(f) {
    const { X, Y, B, Hh } = this, TREFF = 132, LOS = 142, UNTEN = 196, MX = 1210;
    // jeder für sich: kriechen, stocken, ausweichen
    const kriech = (t, k) => 0.9 * t + 26 * (Math.floor(t / 34) + haus((t % 34) / 12)) * 0.9 + 3 * Math.sin(t * 0.2 + k), yl = t => Y + 78 + kriech(t, 0) * 1.18, yr = t => Y + 46 + kriech(t + 14, 2) * 1.2, xl = t => mische(MX - 176, MX - 44, weich(t, 84, 46)) + 26 * Math.sin(t * 0.062), xr = t => mische(MX + 190, MX + 44, weich(t, 88, 42)) + 24 * Math.sin(t * 0.055 + 2);
    const YM = (yl(TREFF) + yr(TREFF)) / 2, ende = Y + Hh - 74, ut = anteil(f, LOS, UNTEN - LOS), ym = mische(YM, ende, ut * ut * (1.6 - 0.6 * ut)), xm = MX + 20 * Math.sin(ut * 7) * (1 - ut) * 1;
    const tr = (x, y, r, l = 1, b = 1, fill = WEISS) => `<g transform="${lage(x, y, ` scale(${(r * b).toFixed(2)} ${(r * l).toFixed(2)})`)}"><path d="M0,-1.75C0.22,-1.05 1,-0.62 1,0.1A1,1 0 0 1 -1,0.1C-1,-0.62 -0.22,-1.05 0,-1.75Z" fill="${fill}"/></g><path transform="${lage(x, y)}" d="M0,${r1(-1.75 * r * l)}C${r1(0.22 * r * b)},${r1(-1.05 * r * l)} ${r1(r * b)},${r1(-0.62 * r * l)} ${r1(r * b)},${r1(0.1 * r * l)}A${r1(r * b)},${r1(r * l)} 0 0 1 ${r1(-r * b)},${r1(0.1 * r * l)}C${r1(-r * b)},${r1(-0.62 * r * l)} ${r1(-0.22 * r * b)},${r1(-1.05 * r * l)} 0,${r1(-1.75 * r * l)}Z" fill="none"${linie(Math.max(4, r * 0.13))}/><path transform="${lage(x, y)}" d="M${r1(-0.55 * r * b)},${r1(0.12 * r * l)}A${r1(0.58 * r)},${r1(0.58 * r)} 0 0 0 ${r1(-0.12 * r * b)},${r1(0.62 * r * l)}" fill="none"${linie(Math.max(3, r * 0.1))} stroke-linecap="round"/>`;
    // andere Tropfen: sie hängen fest oder kommen kaum voran
    const andere = [[700, 190, 20, 0], [800, 420, 27, 0.35], [905, 250, 17, 0], [760, 660, 22, 0], [960, 560, 30, 0.45], [1440, 330, 24, 0], [1530, 200, 30, 0.4], [1620, 520, 21, 0], [1730, 300, 26, 0.3], [1500, 680, 18, 0], [1760, 700, 24, 0], [1070, 760, 16, 0], [1370, 600, 19, 0]]; let s = "", g = "";
    for (const [x, y, r, v] of andere) { const Yy = y + v * f; if (v) s += `<path d="M${x},${y - 130}V${r1(Yy)}" stroke="#000" stroke-width="${r * 1.5}" stroke-linecap="round" fill="none"/>`; s += `<circle cx="${x}" cy="${r1(Yy)}" r="${r}" fill="#000"/>`; g += tr(x, Yy, r); }
    const bahn = (fx, fy, bis, w) => { let d = ""; for (let t = 0; t <= bis; t += 3) d += `${t ? "L" : "M"}${r1(fx(t))},${r1(t ? fy(t) : Y - 20)}`; d += `L${r1(fx(bis))},${r1(fy(bis))}`; return `<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
    const bis = Math.min(f, TREFF); s += bahn(xl, yl, bis, 58) + bahn(xr, yr, bis, 54);
    if (f < TREFF) { const nah = weich(f, 108, 24), st = t => 1 + 0.12 * Math.sin(t * 0.37); g += tr(xl(f), yl(f), 45, st(f), 1 / st(f) + 0.1 * nah) + tr(xr(f), yr(f), 41, st(f + 14), 1 / st(f + 14) + 0.1 * nah); }
    else { // zusammen: erst ein Beben, dann die freie Fahrt
      const beb = feder(f, TREFF, 0.75, 7), v = ut > 0 && ut < 1 ? 0.5 * Math.min(ut * 4, 1) : 0, platt = f >= UNTEN ? 0.55 * Math.max(0, feder(f, UNTEN, 0.6, 6)) + 0.12 : 0; let d = `M${r1(MX)},${r1(YM)}`; for (let i = 1; i <= 20; i++) { const u = ut * i / 20; d += `L${r1(MX + 20 * Math.sin(u * 7) * (1 - u))},${r1(mische(YM, ende, u * u * (1.6 - 0.6 * u)))}`; }
      s += `<path d="${d}" fill="none" stroke="#000" stroke-width="${r1(196 * weg(f, TREFF, 8))}" stroke-linecap="round" stroke-linejoin="round"/>`; g += tr(xm, ym + 24 * platt, 74, 1 + v - platt - 0.22 * beb, 1 - v * 0.3 + platt * 0.6 + 0.26 * beb, GRUEN); if (f < TREFF + 12) g += strahlen(MX, YM - 10, 112 + 5 * (f - TREFF), 30, 12, 0, 360, 7);
      if (ut > 0.1 && ut < 1) g += strich(`M${r1(xm - 40)},${r1(ym - 190)}v-90M${r1(xm)},${r1(ym - 210)}v-120M${r1(xm + 40)},${r1(ym - 190)}v-90`, 6); }
    this.spur.innerHTML = s; setze(this.tropfen, g);
    // wer zusieht, folgt mit den Augen
    const blick = f < TREFF ? (yl(f) - 200) / 560 * 4 : ym / 900 * 4, zu = [40, 100].some(t => f >= t && f < t + 4); const A = f >= UNTEN + 6 ? figur("regen", "froh", (f - UNTEN - 6) / 2) : zu ? figur("regen", "zu") : figur("regen", f > 104 ? "gespannt" : "schaut", Math.min(Math.max(Math.round(blick), 0), 4)); schiebe(this.a, 270, 1130); setze(this.a, A);
  }
};

/* ---- Der Ballon in weiteren Bildern (Fortsetzungen von 322) ----------------
   ballon(x, y, g, …): Mitte bei (x, y), g = 1 ist die Größe aus 322; w Neigung in Grad, sx und sy drücken ihn zusammen, k Maß von Knoten und Birne,
   birne: Versatz der Birne nach unten. Gibt { svg, knoten } zurück; am Knoten beginnen die Fäden. */
function ballon(x, y, g, { w = 0, sx = 1, sy = 1, k = Math.min(g, 1), birne = 0, an = false, f = 0 } = {}) {
  const a = w * Math.PI / 180, T = (u, v) => { const p = u * g * sx, q = v * g * sy; return [x + p * Math.cos(a) - q * Math.sin(a), y + p * Math.sin(a) + q * Math.cos(a)]; }, t = (u, v) => ecken([T(u, v)]);
  const u0 = T(0, 162), nach = (u, v) => [u0[0] + u * Math.cos(a) - v * Math.sin(a), u0[1] + u * Math.sin(a) + v * Math.cos(a)], m = T(0, birne);
  const svg = vieleck([nach(-16 * k, 20 * k), nach(16 * k, 20 * k), nach(0, -4 * k)]) +
    `<path d="M${t(0, 162)}C${t(-90, 108)} ${t(-142, 36)} ${t(-142, -22)}A${r1(142 * g * sx)},${r1(142 * g * sy)} ${r1(w)} 0 1 ${t(142, -22)}C${t(142, 36)} ${t(90, 108)} ${t(0, 162)}Z" fill="${WEISS}"${linie(5)}/>` +
    strich(`M${t(-112, -50)}A${r1(120 * g * sx)},${r1(120 * g * sy)} ${r1(w)} 0 1 ${t(-66, -118)}`, 3.5, ' stroke-linecap="round"') +
    `<g transform="translate(${ecken([m])}) rotate(${r1(w)}) scale(${k.toFixed(3)})">${birneBild(an, 5 / k, 3.2 / k)}${an ? strahlen(0, -38, 66, 17 + 4 * Math.sin(f * .3), 9, 160, 380, 5 / k) : ""}</g>`;
  return { svg, knoten: nach(0, 8 * k) };
}
const birneBild = (an, w = 5, i = 3.2) => `<path d="M-22,26C-24,6 -52,-8 -52,-38A52,52 0 0 1 52,-38C52,-8 24,6 22,26Z" fill="${an ? GRUEN : WEISS}"${linie(r1(w))}/>${rechteck(-22, 26, 44, 32, WEISS, r1(w))}${strich("M-22,42h44M-9,26V-26l-9,-14l9,6l9,-8l9,8l9,-6l-9,14V26", r1(i))}`;
/* Faden von a nach b, in der Mitte um (dx, dy) ausgebaucht; ende: [dx, dy] loses Stück unterhalb von b */
const faden = (a, b, dx = 0, dy = 0, ende) => `<path d="M${ecken([a])}Q${ecken([[(a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy]])} ${ecken([b])}${ende ? `q${r1(ende[0] * .1)},${r1(ende[1] * .6)} ${r1(ende[0])},${r1(ende[1])}` : ""}" fill="none"${linie(5)} stroke-linecap="round"/>`;
/* auf Zehenspitzen: t von 0 bis 1 über eine stehende oder gehende Haltung */
const zehen = (p, t) => t <= 0 ? p : { ...p, beine: p.beine.map(b => ({ ...b, winkel: Math.max(b.winkel || 0, 0) * (1 - t) + (30 + .3 * (b.winkel || 0)) * t })), huefte: [p.huefte?.[0] || 0, (p.huefte?.[1] || 0) - 4.6 * t] };
const koffer = (q, i, f = 0, geht = false) => { const [x, y] = q.haende[i], s = geht ? 5 * Math.sin(f * PI2 / 22) : 0; return `<g transform="${lage(x, y, ` rotate(${r1(s)})`)}">${strich("M-18,14V0Q-18,-4 -13,-4H13Q18,-4 18,0V14", 5)}${rechteck(-54, 12, 108, 50, INK, 5)}${hell("M-34,13V61M34,13V61")}</g>`; };

/* ---- 920 Windstoß am Ballon ------------------------------------------------- */
const p48Windstoss = {
  n: 262, G: 3.1, B: 940, X0: 420, X1: 700, STOSS: 62, WICKELT: 98, GEHT: 164,
  baue(svg) {
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g></g><g></g>`; [this.himmel, this.seil, this.leute] = svg.querySelectorAll("svg > g");
    const { G, B, X0, X1, GEHT } = this;
    this.A = person({ wer: "zerzaust", g: G, x: X0, y: B, blick: 90, saat: 4, wege: [{ ab: 0, geh: X1, takt: 10, schritt: 22 }, { ab: GEHT, geh: X1 + 9 * 11 * G, takt: 9, schritt: 11 }] });
  },
  zeige(f) {
    const { G, B, STOSS, WICKELT, GEHT } = this, wind = weich(f, STOSS, 12) * (1 - .82 * weich(f, 140, 24)), wi = anteil(f, WICKELT, 48), auf = weich(f, 146, 18);
    let p = this.A(f);
    // Hand: im Gehen erhoben, im Stoß nach vorn gerissen, beim Wickeln zwei Kreise, danach nach oben gezogen
    const mitte = [mische(mische(p.x + 20 * G, p.x + 25 * G, weich(f, STOSS + 3, 10)), p.x + 15 * G, auf), mische(mische(B - 71 * G, B - 62 * G, weich(f, STOSS + 3, 10)), B - 84 * G, auf)];
    const kreis = -PI2 * 2 * (wi - Math.sin(PI2 * 2 * wi) / PI2 / 2 * .35), rad = 6.5 * G * Math.sin(Math.PI * wi) ** .5, hand = [mitte[0] + rad * (Math.cos(kreis) - 1) * .9 + 9 * feder(f, STOSS + 4, .5, 8), mitte[1] + rad * Math.sin(kreis)];
    const zieht = weich(f, STOSS + 2, 11) * (1 - auf), gross = f > STOSS && f < WICKELT + 8;
    p = { ...p, lehne: (p.lehne || 0) - 15 * zieht - 3 * auf, huefte: [(p.huefte?.[0] || 0) - 4 * zieht, (p.huefte?.[1] || 0) + 2.2 * zieht], arme: [{ zu: hand, hand: "faust", lage: "vorn" }, MENSCH.misch({ arme: [{}, p.arme[1]] }, { arme: [{}, { winkel: [-48, 30], hand: "offen" }] }, zieht).arme[1]],
      augen: gross ? "gross" : "punkt", brauen: gross ? "hoch" : wi > 0 && wi < 1 ? "sorge" : "keine", mund: gross ? "o" : wi > 0 && wi < 1 ? "gepresst" : "laecheln", seh: [.4, -.7 * weich(f, STOSS, 8)], kopf: { ...(p.kopf || {}), neig: (p.kopf?.neig || 0) - 9 * auf + 6 * zieht } };
    p = zehen(p, auf);
    // Ballon: Richtung vom Handgelenk aus, 0 = senkrecht über der Hand; der Faden wird mit jeder Windung kürzer
    const laenge = 325 - 70 * wi, ri = (mische(f < STOSS ? -7 * (1 - weich(f, 40, 16)) : 0, 66, wind) + 4 * Math.sin(f * .42) * wind + 3 * Math.sin(f * .09)) * Math.PI / 180;
    const S = MENSCH.stelle(p), hx = S.haende[0], bx = hx[0] + laenge * Math.sin(ri), by = hx[1] - laenge * Math.cos(ri), b = ballon(bx, by, .8, { w: ri * 180 / Math.PI * .92, sy: 1 + .07 * wind, sx: 1 - .05 * wind, k: .85 });
    const e = S.ellbogen[0], d = Math.hypot(e[0] - hx[0], e[1] - hx[1]) || 1, l = [(e[0] - hx[0]) / d, (e[1] - hx[1]) / d];
    let wickel = ""; for (let i = 0; i < 2; i++) { const u = anteil(wi, .3 + i * .45, .2); if (u <= 0) continue; const m = 6.6 + i * 2.6, c = [hx[0] + l[0] * m * G, hx[1] + l[1] * m * G], q = 5 * G * u; wickel += `<path d="M${ecken([[c[0] - l[1] * q, c[1] + l[0] * q]])}q${r1(l[1] * q + l[0] * 7)},${r1(-l[0] * q + l[1] * 7)} ${r1(2 * l[1] * q)},${r1(-2 * l[0] * q)}" fill="none"${linie(4)} stroke-linecap="round"/>`; }
    const ende = 90 - 62 * wi, weht = 60 * wind + 10 * Math.sin(f * .2);
    setze(this.seil, faden(b.knoten, hx, -14 * (1 - wind) * Math.cos(ri), 10 * (1 - wind)) + b.svg);
    setze(this.leute, mal(p, () => ({ hinten: "", vorn: wickel + (ende > 30 ? `<path d="M${r1(hx[0])},${r1(hx[1] + 12)}q${r1(weht * .3)},${r1(ende * .5)} ${r1(weht)},${r1(ende * (1 - .3 * wind))}" fill="none"${linie(5)} stroke-linecap="round"/>` : "") })));
    // Himmel: Wolken ziehen, Windstriche laufen durch, ein Blatt fliegt mit
    const zug = 0.5 * f + 150 * weich(f, STOSS, 70); let s = NATUR.wolke(250 + zug * .5, 300, 250, { form: 0 }) + NATUR.wolke(1420 + zug * .7, 230, 290, { form: 1 }) + NATUR.wolke(1120 + zug * .4, 560, 160, { form: 2 });
    for (let i = 0; i < 9; i++) { const t = (f - STOSS + 8 - i * 6) / 26; if (t <= 0 || t >= 1 + .35) continue; const y = [330, 520, 640, 250, 760, 440, 590, 700, 380][i], a = -300 + 2500 * Math.max(t - .3, 0), c = Math.min(-300 + 2500 * Math.min(t, 1), 2200); s += `<path d="M${r1(a)},${y}Q${r1((a + c) / 2)},${y - 26} ${r1(c)},${y}" fill="none"${linie(4)} stroke-linecap="round"/>`; }
    const tb = (f - STOSS - 4) / 34; if (tb > 0 && tb < 1) s += `<g transform="translate(${r1(-80 + 2150 * tb)} ${r1(430 + 90 * Math.sin(tb * 7))})">${blatt(tb * 6, tb * 9, 1.1)}</g>`;
    setze(this.himmel, s + NATUR.platte(130, 1790, B, { tiefe: 74, dicke: 22 }));
  }
};

/* ---- 921 Ballon, groß wie ein Zimmer; 922 Ballon wächst über den Kopf --------
   In drei Atemzügen. 921: Eine Person hält den Faden und steht am Ende auf Zehenspitzen. 922: Sie stellt vorher ihre Tasse ab und braucht zuletzt beide Hände. */
const ballonWaechst = zwei => ({
  n: zwei ? 236 : 176, G: 3.1, B: 960, X: 900, AB: zwei ? 84 : 24,
  baue(svg) {
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g></g><g></g>`; [this.himmel, this.seil, this.leute] = svg.querySelectorAll("svg > g");
    this.A = person({ wer: zwei ? "grau" : "zerzaust", g: this.G, x: this.X, y: this.B, blick: 90, saat: 3 });
  },
  zeige(f) {
    const { G, B, X, AB } = this, stoss = [0, 1, 2].map(i => weich(f, AB + i * 34, 20)), u = (stoss[0] + stoss[1] + stoss[2]) / 3, g = mische(.62, 2.95, u ** 1.15), bebt = [0, 1, 2].reduce((s, i) => s + feder(f, AB + 18 + i * 34, .55, 9), 0), hoch = zwei ? 0 : weich(f, AB + 74, 24), zu = zwei ? weich(f, AB + 40, 14) : 0;
    const hand = [X + mische(21, 14, hoch) * G, B - mische(71, 90, hoch) * G - 4 * bebt], kx = hand[0] + 16 + 7 * Math.sin(f * .06), ky = hand[1] - mische(178, 92, u) - 6 * bebt, by = ky - 162 * g - 8 * Math.min(g, 1.5);
    const w = 3 * Math.sin(f * .06) * (1 - .6 * u), b = ballon(kx - Math.sin(-w * .0175) * 162 * g, by, g, { w, k: Math.min(g, 1.5), birne: u * 62, sx: 1 + .03 * bebt, sy: 1 - .03 * bebt });
    let p = this.A(f);
    const tief = zwei ? weich(f, 10, 16) - weich(f, 36, 16) : 0, tasse = [X - 58 * G, B - 47 * G], am = [X - 23 * G, B - 40 * G], trag = zwei ? weich(f, 10, 18) : 0, los = zwei && f > 32;
    const stellt = zwei ? { zu: [mische(am[0], tasse[0] + 40, trag), mische(am[1], tasse[1] - 6, trag)], hand: "faust", lage: "vorn" } : null;
    // 922 stellt mit der freien Hand die Tasse hinter sich ab, dafür dreht sie sich kurz nach vorn und zur Seite
    if (zwei) p = { ...p, blick: 90 - 90 * (weich(f, 4, 14) - weich(f, 40, 14)) };
    p = zehen({ ...p, lehne: -5 * u, seh: [.3, -.9 * weich(f, AB - 6, 12)], kopf: { neig: -14 * u }, augen: u > .15 ? "gross" : "punkt", brauen: u > .15 ? "hoch" : "keine", mund: u > .6 ? "o" : "laecheln",
      arme: zwei ? [f < 58 ? MENSCH.misch({ arme: [stellt, {}] }, { arme: [{ winkel: [-6, 16] }, {}] }, weich(f, 34, 16)).arme[0] : MENSCH.misch({ arme: [{ winkel: [-6, 16] }, {}] }, { arme: [{ zu: [hand[0] - 2, hand[1] + 11 * G], hand: "faust", lage: "vorn" }, {}] }, zu).arme[0], { zu: hand, hand: "faust", lage: "vorn" }]
        : [{ zu: hand, hand: "faust", lage: "vorn" }, { winkel: [mische(6, -26, hoch), 14] }] }, hoch);
    if (zwei) p.beine = steh(X, B, p.blick, G);
    let blattchen = ""; if (zwei) { const t = weich(f, AB - 22, 18); if (t > 0) { const q = [mische(b.knoten[0], hand[0], .45), mische(b.knoten[1], hand[1], .45)], s = 7 * Math.sin(f * .12) + 9 * bebt; blattchen = `<g transform="translate(${ecken([q])}) rotate(${r1(s)})"><g transform="scale(${t.toFixed(3)})">${strich("M0,0Q24,10 40,26", 4)}<g transform="translate(66 74) rotate(6)">${papier(76, 100, 4, 4, 3)}</g></g></g>`; } }
    const becher = (x, y) => `<g transform="translate(${r1(x)} ${r1(y)})">${strich("M22,-32q24,0 24,14t-24,14", 5)}<path d="M-24,-42H24L20,0H-20Z" fill="${WEISS}"${linie(5)}/></g>`;
    setze(this.seil, b.svg);
    const S = MENSCH.stelle(p);
    setze(this.leute, (zwei ? `${rechteck(tasse[0] - 100, tasse[1], 150, 16, WEISS, 5)}${strich(`M${r1(tasse[0] - 84)},${r1(tasse[1] + 16)}V${B}M${r1(tasse[0] + 34)},${r1(tasse[1] + 16)}V${B}`, 6)}${los ? becher(tasse[0], tasse[1]) : ""}` : "") + faden(b.knoten, hand, -8, 6, [16 + 18 * Math.sin(f * .1), 78]) + blattchen + mal(p, () => ({ vorn: zwei && !los ? becher(S.haende[0][0] - 40, S.haende[0][1] + 24) : "" })));
    // die Wolken weichen aus
    setze(this.himmel, NATUR.wolke(300 - 330 * u, 330, 260, { form: 0 }) + NATUR.wolke(1580 + 300 * u, 270, 300, { form: 1 }) + NATUR.wolke(1420 + 330 * u, 600, 170, { form: 2 }) + NATUR.platte(330, 1500, B, { tiefe: 74, dicke: 22 }));
  }
});
const p48Zimmer = ballonWaechst(false), p48Waechst = ballonWaechst(true);

/* ---- Haus mit acht Haken am Dach, von vorn ---------------------------------- */
const HAUS = { L: 330, R: 1230, OBEN: 640, B: 950, TUER: 780 }, HAKEN = [...Array(8)].map((_, i) => [HAUS.L + 60 + i * (HAUS.R - HAUS.L - 120) / 7, HAUS.OBEN - 38]);
function dachhaken(offen = 0) {
  const { L, R, OBEN, B, TUER } = HAUS; let s = NATUR.platte(170, 1830, B + 34, { tiefe: 120, dicke: 22 });
  s += rechteck(L, OBEN, R - L, B - OBEN, WEISS, 5) + rechteck(L - 22, OBEN - 14, R - L + 44, 34, WEISS, 5);
  for (const x of [L + 60, L + 210, R - 310, R - 160]) s += rechteck(x, OBEN + 78, 100, 120, `url(#p48h-r)`, 5) + strich(`M${x + 50},${OBEN + 78}v120M${x},${OBEN + 138}h100`, 3.5);
  s += rechteck(TUER - 62, B - 226, 124, 226, offen > 0 ? INK : WEISS, 5);
  if (offen < 1) { const b = 124 * (1 - offen * .82), k = 20 * offen; s += vieleck([[TUER - 62, B - 226], [TUER - 62 + b, B - 226 + k], [TUER - 62 + b, B + k * .4], [TUER - 62, B]], WEISS, 5) + `<circle cx="${r1(TUER - 62 + b * .84)}" cy="${B - 108}" r="6" fill="${INK}"/>`; }
  else s += vieleck([[TUER - 62, B - 226], [TUER - 62 + 26, B - 206], [TUER - 62 + 26, B + 8], [TUER - 62, B]], WEISS, 5);
  for (const [x, y] of HAKEN) s += `<path d="M${r1(x)},${HAUS.OBEN - 14}V${r1(y + 10)}a11,11 0 1 1 11,11" fill="none"${linie(6)} stroke-linecap="round"/>`;
  return s;
}
const knotenSchleife = (x, y, s = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s})"><path d="M0,0C-10,-16 -26,-14 -24,-2S-8,8 0,0C10,-16 26,-14 24,-2S8,8 0,0" fill="${WEISS}"${linie(4)}/><circle r="5" fill="${INK}"/></g>`;

/* ---- 923 Acht Fäden, acht Haken --------------------------------------------- */
const p48Haken = {
  n: 292, X: 780, FALL: 40, KNOTEN: [[4, 142], [1, 164], [6, 186]], LOS: 226,
  baue(svg) {
    svg.innerHTML = grund("p48h-r", `<g></g><g></g><g></g><g></g>`); [this.himmel, this.haus, this.seil, this.leute] = svg.querySelectorAll("svg > g");
    setze(this.haus, dachhaken()); setze(this.himmel, NATUR.wolke(250, 300, 250, { form: 0 }) + NATUR.wolke(1500, 250, 300, { form: 1 }) + NATUR.wolke(1300, 470, 160, { form: 2 }));
    this.A = person({ wer: "zerzaust", g: 2.5, x: 1520, y: HAUS.B + 34, blick: 270, saat: 6 });
  },
  zeige(f) {
    const { X, FALL, KNOTEN, LOS } = this, fest = KNOTEN.filter(k => f >= k[1] + 14).length, weht = 1 - .3 * fest, rk = KNOTEN.reduce((s, k) => s + feder(f, k[1] + 14, .6, 7), 0);
    const x = X + 26 * Math.sin(f * .05) * weht, y = 205 + 9 * Math.sin(f * .083) * weht + 9 * rk, b = ballon(x, y, 1.15, { w: 5 * Math.sin(f * .05 - .6) * weht, k: 1 }), kn = b.knoten;
    let s = "";
    for (let i = 0; i < 8; i++) {
      const ab = FALL + [3, 0, 6, 1, 7, 4, 2, 5][i] * 7, t = anteil(f, ab, 16); if (t <= 0) continue;
      const lang = (132 + 26 * zufall(i + 3)) * (1 - (1 - t) ** 2) + 10 * feder(f, ab + 14, .6, 6), sp = (i - 3.5) * 40, wo = 22 * Math.sin(f * .11 - i * .7), hin = [kn[0] + sp * t + wo + 8, kn[1] + lang], k = KNOTEN.find(q => q[0] === i), z = k ? weich(f, k[1], 16) : 0, h = HAKEN[i];
      const e = [mische(hin[0], h[0] + 4, z), mische(hin[1], h[1] + 12, z) - 60 * Math.sin(Math.PI * z)], welle = (1 - z) * 14 * Math.sin(f * .16 - i);
      s += faden(kn, e, sp * .35 * t * (1 - z) + welle, 12 * (1 - z)); if (k && f >= k[1] + 14) s += knotenSchleife(h[0] + 4, h[1] + 12, .75 + .4 * feder(f, k[1] + 14, .7, 5));
    }
    // der Faden der Person: hält, lässt los, die Hand bleibt noch darunter
    let p = this.A(f); const G = 2.5, g0 = [p.x - 23 * G, p.y - 70 * G], los = f >= LOS, t = f - LOS, offen = [g0[0], g0[1] + 4 * G];
    p = { ...p, arme: [{ winkel: [-4, 16] }, { zu: los ? offen : g0, hand: los ? "offen" : "faust", lage: "vorn", handwinkel: los ? 0 : 0 }], seh: [.6, -.7], kopf: { neig: -6 }, brauen: f > LOS - 26 && f < LOS + 40 ? "sorge" : "keine", mund: f > LOS + 40 ? "froh" : f > LOS - 26 ? "klein" : "laecheln" };
    const S = MENSCH.stelle(p), schw = los ? 1 - Math.exp(-t / 16) * Math.cos(t * .13) : 0, ende = los ? [mische(S.haende[1][0], kn[0] + 60, Math.min(schw, 1.12)), mische(S.haende[1][1], kn[1] + 150, 1 - Math.exp(-t / 11))] : S.haende[1];
    setze(this.seil, s + faden(kn, ende, 20, los ? 40 * Math.exp(-t / 14) : 44 + 8 * Math.sin(f * .06), los ? undefined : [-6 + 8 * Math.sin(f * .1), 60]) + b.svg);
    setze(this.leute, mal(p));
  }
};

/* ---- 924 Urlaub ohne Ballon -------------------------------------------------- */
const p48Urlaub = {
  n: 286, X: 780, GEHT: 46, HALT: 126, WEITER: 190,
  baue(svg) {
    svg.innerHTML = grund("p48h-r", `<g></g><g></g><g></g><g></g>`); [this.himmel, this.haus, this.seil, this.leute] = svg.querySelectorAll("svg > g");
    const B = HAUS.B, g = 2.3, Y = B + 40;
    this.A = person({ wer: "zerzaust", g, x: HAUS.TUER, y: B + 6, blick: 0, saat: 6, wege: [{ ab: 34, geh: [HAUS.TUER + 6, Y], takt: 8, schritt: 12 }, { ab: 60, dreh: 90, n: 10 }, { ab: 71, geh: 1400, takt: 9, schritt: 24 }, { ab: 152, dreh: 315, n: 12 }, { ab: 222, dreh: 90, n: 12 }, { ab: 235, geh: 2150, takt: 9, schritt: 26 }] });
  },
  zeige(f) {
    const x = this.X + 5 * Math.sin(f * .05), y = 205 + 4 * Math.sin(f * .083), b = ballon(x, y, 1.15, { w: Math.sin(f * .05), k: 1, an: true, f }), dreht = f * .12;
    let s = ""; for (let i = 0; i < 24; i++) { const a = (i * 15 + dreht) * Math.PI / 180, r = i % 2 ? 205 : 212, l = (i % 2 ? 34 : 66) + 9 * Math.sin(f * .16 + i * 1.7), c = [Math.cos(a), Math.sin(a) * 1.04]; if (c[1] > .72) continue; s += `M${ecken([[x + c[0] * r, y - 18 + c[1] * r]])}L${ecken([[x + c[0] * (r + l), y - 18 + c[1] * (r + l)]])}`; }
    setze(this.seil, strich(s, 7, ' stroke-linecap="round"') + HAKEN.map(h => faden(b.knoten, [h[0] + 4, h[1] + 12], 0, 5) + knotenSchleife(h[0] + 4, h[1] + 12, .75)).join("") + b.svg);
    setze(this.haus, dachhaken(weich(f, 12, 16)));
    if (!this.himmel.bild) setze(this.himmel, NATUR.wolke(190, 330, 220, { form: 0 }) + NATUR.wolke(1560, 260, 300, { form: 1 }) + NATUR.wolke(1370, 480, 160, { form: 2 }));
    let p = this.A(f); if (f < 18 || p.x > 2080) { setze(this.leute, ""); return; }
    const wt = weich(f, 160, 12) - weich(f, 212, 12), wk = 14 * Math.sin((f - 160) * .34), rechts = Math.sin(p.blick * .01745) > .3;
    p = { ...p, arme: [{ ...p.arme[0], haelt: true, lage: "zwischen" }, wt > 0 ? MENSCH.misch({ arme: [{}, p.arme[1]] }, { arme: [{}, { winkel: [128 + wk, 26 + wk], quer: [140 + wk, 18 + wk], hand: "offen" }] }, wt).arme[1] : p.arme[1]], mund: wt > .3 ? "froh" : "laecheln", seh: [0, -.4 * wt] };
    // beim Heraustreten verdeckt der Türrahmen nichts: Die Figur steht im schwarzen Eingang
    setze(this.leute, mal(p, q => ({ ding: koffer(q, 0, f, rechts) })));
  }
};

/* ---- 925 Aufblasen, bis der Kaffee fertig ist -------------------------------- */
const p48Aufblasen = {
  n: 246, G: 3.6, B: 960, X: 640, ZUEGE: [22, 70, 118, 166],
  baue(svg) {
    svg.innerHTML = grund("p48f-r", `<g></g><g></g><g></g>`); [this.raum, this.dinge, this.leute] = svg.querySelectorAll("svg > g");
    const { B } = this; let s = NATUR.platte(90, 1850, B, { tiefe: 110, dicke: 22 });
    s += rechteck(1500, 330, 250, B - 34 - 330, WEISS, 6) + rechteck(1524, 354, 202, B - 34 - 354, WEISS, 4) + `<circle cx="1552" cy="660" r="9" fill="${INK}"/>`;           // Tür
    s += rechteck(140, 640, 330, 26, WEISS, 5) + rechteck(156, 666, 298, B - 666, WEISS, 5) + strich(`M305,666V${B}M285,770v44M325,770v44`, 4);                                      // Unterschrank
    s += `<path d="M200,640V430H400V486H262V608H400V640Z" fill="${INK}"${linie(5)}/>` + hell("M222,452H300", 4) + rechteck(318, 486, 26, 20, INK, 4);                             // Kaffeemaschine
    setze(this.raum, s); this.A = person({ wer: "zerzaust", g: this.G, x: this.X, y: B, blick: 90, saat: 8 });
  },
  zeige(f) {
    const { G, B, X, ZUEGE } = this, FERTIG = 212, voll = anteil(f, 8, FERTIG - 8), ein = ZUEGE.reduce((s, z) => s + weich(f, z - 18, 15) * (1 - weich(f, z, 10)), 0), blaest = ZUEGE.reduce((s, z) => s + weich(f, z, 6) * (1 - weich(f, z + 20, 10)), 0);
    const u = ZUEGE.reduce((s, z, i) => s + [.16, .22, .28, .34][i] * MENSCH.weich(anteil(f, z + 2, 24)), 0), g = mische(.2, 1.72, u), bebt = ZUEGE.reduce((s, z) => s + feder(f, z + 26, .6, 7), 0);
    let p = this.A(f); const ende = weich(f, FERTIG - 6, 14);
    p = { ...p, lehne: -9 * ein + 6 * blaest - 6 * ende, kopf: { neig: -5 * ein + 3 * blaest - 5 * ende }, augen: f >= FERTIG ? "gross" : blaest > .5 ? "kneifen" : "punkt", brauen: f >= FERTIG ? "hoch" : "keine", mund: "o", seh: [.8, 0], arme: [{ zu: [0, 0] }, {}] };
    const K = MENSCH.stelle({ ...p, arme: [{}, {}] }).kopf, kp = Array.isArray(K) ? K : [K.x, K.y], m = [kp[0] + 14.5 * G + 6 * ende, kp[1] + 5.5 * G], kn = [m[0] + 8 + 14 * ende, m[1]];
    const bx = kn[0] + 162 * g + 10, b = ballon(bx, kn[1] - 10 * u, g, { w: 90, k: Math.min(.5 + g * .5, 1), birne: -10, sx: (.8 + .2 * u) * (1 + .03 * bebt), sy: 1 - .02 * bebt });
    p.arme = [{ zu: [kn[0] + 1 * G, kn[1] + 3 * G], hand: "faust", lage: "vorn" }, { zu: [kn[0] + 1 * G, kn[1] + 5 * G], hand: "faust", lage: "vorn" }];
    // Tasse aus Glas: der Pegel steigt mit dem Ballon; Dampf, wenn sie voll ist
    const tx = 331, ty = 608, h = 74 * voll; let s = f > 6 && f < FERTIG ? strich(`M${tx},506V${r1(ty - 8 - h)}`, 7) : "";
    s += `<path d="M${tx - 40},${ty - 88}H${tx + 40}L${tx + 32},${ty}H${tx - 32}Z" fill="${WEISS}"${linie(5)}/>` + (h > 1 ? `<path d="M${r1(tx - 32 - 7.4 * h / 88)},${r1(ty - h)}H${r1(tx + 32 + 7.4 * h / 88)}L${tx + 32},${ty}H${tx - 32}Z" fill="${INK}"/>` : "") + strich(`M${tx + 38},${ty - 70}q30,0 27,24t-30,22`, 5) + rechteck(262, 608, 138, 32, INK, 5);
    if (f >= FERTIG) for (let i = 0; i < 3; i++) { const t = ((f - FERTIG) * .035 + i * .33) % 1, X0 = tx + 96 + i * 20; s += `<path d="M${X0},${r1(540 - 70 * t)}q12,-16 0,-32t0,-32" fill="none"${linie(4)} stroke-linecap="round" stroke-dasharray="${r1(70 * Math.sin(Math.PI * t))} 200"/>`; }
    setze(this.dinge, s); setze(this.leute, mal(p, () => ({ ding: b.svg })));
  }
};

/* ---- 926 Ballon, am Tisch festgeknotet --------------------------------------- */
const p48Tisch = {
  n: 206, G: 3.1, B: 960, KNOPF: 84,
  baue(svg) {
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g></g><g></g><g></g><g></g>`; [this.raum, this.hinten, this.seil, this.tisch, this.vorn] = svg.querySelectorAll("svg > g");
    setze(this.raum, NATUR.platte(250, 1670, 960, { tiefe: 110, dicke: 22 }));
    const hocker = x => rechteck(x - 62, 958 - 26 * 3.1, 124, 18, WEISS, 5) + strich(`M${x - 46},${r1(976 - 26 * 3.1)}V960M${x + 46},${r1(976 - 26 * 3.1)}V960`, 6);
    this.hocker = hocker(520) + hocker(1400);
    setze(this.tisch, rechteck(660, 742, 600, 24, WEISS, 5) + strich("M700,766V960M1220,766V960", 8));
  },
  zeige(f) {
    const { G, B, KNOPF } = this, fest = f >= KNOPF, X = 960, an = f >= KNOPF + 22, rk = feder(f, KNOPF, .5, 9), schw = fest ? .25 : 1, x = X + 26 * Math.sin(f * .06) * schw, y = 250 + 9 * Math.sin(f * .09) * schw + 12 * rk;
    const b = ballon(x, y, 1.12, { w: 5 * Math.sin(f * .06 - .5) * schw, k: 1, an, f }), t = weich(f, KNOPF + 22, 14), fuss = [X, 742];
    let s = ""; if (an) for (let i = 0; i < 24; i++) { const a = (i * 15 + f * .12) * Math.PI / 180, r = i % 2 ? 200 : 206, l = ((i % 2 ? 34 : 70) + 9 * Math.sin(f * .16 + i * 1.7)) * t, c = [Math.cos(a), Math.sin(a) * 1.04]; if (c[1] > .74) continue; s += `M${ecken([[x + c[0] * r, y - 18 + c[1] * r]])}L${ecken([[x + c[0] * (r + l), y - 18 + c[1] * (r + l)]])}`; }
    const binde = 1 - weich(f, KNOPF + 4, 14), wk = 9 * Math.sin(f * .42) * (f < KNOPF - 6 ? 1 : 0), jub = weich(f, KNOPF + 26, 14), froh = f > KNOPF + 20;
    setze(this.seil, strich(s, 7, ' stroke-linecap="round"') + faden(b.knoten, [fuss[0], fuss[1] - 10], -10 * schw, 0) + b.svg);
    // Mitte: steht hinter dem Tisch und bindet die Schleife; links und rechts sitzen zwei und sehen hinauf
    const mitte = { wer: "zerzaust", g: G, x: X + 84, y: B - 14, blick: 0, beine: steh(X + 84, B - 14, 0, G), kopf: { neig: 0, dy: 0 }, lid: MENSCH.lid(f, 2), seh: [-.5, binde > .5 ? .9 : -.9], mund: froh ? "froh" : "gepresst", augen: froh ? "froh" : "punkt",
      arme: [-1, 1].map((r, i) => MENSCH.misch({ arme: [{ winkel: [18, 16] }, {}] }, { arme: [{ zu: [X + r * (16 * G) + r * wk, 728 - Math.abs(wk) * .7], hand: "faust", lage: "vorn" }, {}] }, binde).arme[0]) };
    const wer = (q, x0, bl, ph) => { const sitz = [x0, B - 27 * G], vor = bl === 90 ? 1 : -1, zeigt = weich(f, 20 + ph, 12) * 0, nk = jub * 5 * Math.sin((f - KNOPF) * .2 + ph); return { wer: q, g: G, x: x0, y: B, blick: bl, sitz, beine: [0, 1].map(i => ({ fuss: [x0 + vor * (21 + (i ? 3 : 0)) * G, B - (i ? 3 : 0) * G], winkel: 0 })), arme: [0, 1].map(i => MENSCH.misch({ arme: [{ winkel: [38, 46] }, {}] }, { arme: [{ winkel: [96 + nk * 1.6 + i * 8, 30], hand: "offen" }, {}] }, i === (bl === 90 ? 0 : 1) ? jub : jub * .2 + zeigt).arme[0]), kopf: { neig: -9 * weich(f, 8 + ph, 14) - nk * .4 }, seh: [.5, -.7], lid: MENSCH.lid(f, ph + 5), mund: froh ? "froh" : "laecheln", augen: froh ? "froh" : "punkt" }; };
    setze(this.hinten, mal(mitte)); setze(this.vorn, (fest ? knotenSchleife(fuss[0], fuss[1] - 8, 1.15 + .3 * feder(f, KNOPF, .7, 5)) : `<path d="M${X},732q${r1(-26 + wk)},-18 -38,2m38,-2q${r1(26 + wk)},-18 38,2" fill="none"${linie(4)} stroke-linecap="round"/>`) + this.hocker + mal(wer("locken", 520, 90, 0)) + mal(wer("undercut", 1400, 270, 7)));
  }
};

/* ---- 927 Platz für den Ballon ------------------------------------------------ */
const p48Platz = {
  n: 216, B: 960, AUF: [44, 82, 120],
  baue(svg) {
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g></g><g></g>`; [this.boden, this.dinge, this.seil] = svg.querySelectorAll("svg > g");
    const { B } = this;
    // Türschild am Pfosten, Regal mit Ordnern, Serverschrank: flache Stellwände, die aus dem Boden aufklappen (Ursprung unten Mitte)
    let regal = rechteck(-190, -640, 380, 640, WEISS, 6); for (let r = 0; r < 4; r++) { const y = -480 + r * 158; regal += strich(`M-190,${y}H190`, 5); let x = -174; for (let i = 0; i < 9; i++) { const b = 30 + 10 * zufall(r * 11 + i), h = 116 + 18 * zufall(r * 7 + i * 3), sw = zufall(r * 5 + i * 13) > .72; if (x + b > 178) break; regal += rechteck(x, y - h - 2, b, h, sw ? INK : WEISS, 4) + (sw ? hell(`M${r1(x + 8)},${r1(y - h + 20)}h${r1(b - 16)}`, 4) : strich(`M${r1(x + 8)},${r1(y - h + 20)}h${r1(b - 16)}`, 3.5)); x += b + 2; } }
    let server = rechteck(-150, -600, 300, 600, INK, 6); for (let i = 0; i < 7; i++) server += hell(`M-126,${-572 + i * 80}H126V${-512 + i * 80}H-126ZM-104,${-542 + i * 80}H20`, 4) + [60, 84, 106].map(x => `<circle cx="${x}" cy="${-542 + i * 80}" r="7" fill="${WEISS}"/>`).join("");
    const schild = strich("M0,0V-330", 12) + rechteck(-150, -470, 300, 160, WEISS, 6) + rechteck(-118, -436, 70, 92, INK, 0) + strich("M-20,-420H112M-20,-388H84M-20,-356H100", 5);
    this.teile = [[400, schild], [1450, regal], [790, server]];
    setze(this.boden, NATUR.platte(150, 1770, B, { tiefe: 90, dicke: 22 }));
  },
  zeige(f) {
    const { B, AUF } = this; let s = "";
    this.teile.forEach(([x, svg], i) => { const t = f - AUF[i]; if (t < 0) return; const u = anteil(t, 0, 11), h = u < 1 ? u * u : 1 + .07 * feder(t, 11, .75, 5); s += `<g transform="translate(${x} ${B}) skewX(${r1(-24 * (1 - u))}) scale(1 ${Math.max(h, .01).toFixed(3)})">${svg}</g>`; if (t >= 9) s += staub(f, AUF[i] + 9, x, B + 10, 190, 6, 20); });
    // der Ballon weicht jedem Teil aus und zwängt sich am Ende zwischen Schrank und Regal
    const bahn = [[0, 960, 420], [48, 960, 420], [64, 1060, 400], [86, 1060, 400], [102, 790, 240], [120, 790, 250], [136, 1010, 190], [158, 1100, 210], [186, 1100, 470], [215, 1100, 470]];
    let k = 0; while (k < bahn.length - 2 && f >= bahn[k + 1][0]) k++; const q = weich(f, bahn[k][0], bahn[k + 1][0] - bahn[k][0]), x = mische(bahn[k][1], bahn[k + 1][1], q), y = mische(bahn[k][2], bahn[k + 1][2], q);
    const eng = weich(f, 160, 22), pr = feder(f, 184, .5, 8), ruhig = 1 - .7 * eng, tempo = (mische(bahn[k][1], bahn[k + 1][1], weich(f + 1, bahn[k][0], bahn[k + 1][0] - bahn[k][0])) - x) * 1.1;
    const b = ballon(x + 10 * Math.sin(f * .06) * ruhig, y + 10 * Math.sin(f * .083) * ruhig, 1.12, { w: 3 * Math.sin(f * .06) * ruhig + Math.max(Math.min(tempo, 16), -16), k: 1, sx: 1 - .24 * eng - .05 * pr, sy: 1 + .16 * eng + .05 * pr });
    const kn = b.knoten; setze(this.dinge, s); setze(this.seil, faden(kn, [kn[0] - tempo * 3 + 10 * Math.sin(f * .07), kn[1] + 130], 12 * Math.sin(f * .1), 0, [14 * Math.sin(f * .1 - 1), 60]) + b.svg);
  }
};

/* ---- 951 Rucksack, vier Marken; 955 Rucksack vor der Kante (Teile von 454) ---
   Beide beginnen mit gepacktem Rucksack, die Kästen stehen nicht mehr da. */
const p48Marken = Object.assign(Object.create(p48Rucksack), {
  n: 372, K: 3100, T: [-99, -98, -97], KIPP: 9e3, RAUS: [9e3, 9e3, 9e3], STEIGT: 9e3, kasten: [], von: 330, los: 10, halt: 36,
  MARKEN: [["zusammenführen", 640], ["deuten", 1040], ["folgern", 1420], ["aufbereiten", 1860]], ziele: [[640, 7], [1040, 7], [1420, 8], [1860, 9]],
  tafeln() { this.da = []; return this.MARKEN.map(([t, x]) => { const b = t.length * 27 + 56; return rechteck(x - 9, 440, 18, this.B - 440, WEISS, 5) + rechteck(x - 36, this.B - 14, 72, 14, WEISS, 5) + rechteck(x - b / 2, 350, b, 92, WEISS, 5) + `<text x="${x}" y="412" text-anchor="middle" font-family="'Space Mono',monospace" font-weight="700" font-size="44" fill="${INK}">${t}</text>`; }).join(""); },
  /* An jeder Marke zieht der Rucksack nach hinten, jedes Mal weiter; die Arme rudern, dann stemmt sich die Figur wieder nach vorn. An der letzten bleibt sie hängen. */
  zieht(p, f) {
    let zug = 0; this.da.forEach((d, i) => { const auf = weich(f, d - 2, 11), ab = i < 3 ? weich(f, d + 21, 13) : 0; zug = Math.max(zug, (auf - ab) * [.7, .85, 1, 1.1][i]); if (i === 3) zug += .06 * feder(f, d + 9, .5, 14); });
    if (zug <= 0) return p; const r = f * .62, ruder = [118 + 34 * Math.sin(r), 118 + 34 * Math.sin(r + 2.2)], ruhig = weich(f, this.da[3] + 34, 24), w = i => mische(ruder[i], 96 + 3 * Math.sin(f * .16 + i), ruhig);
    return MENSCH.misch(p, { ...p, lehne: -25, huefte: [(p.huefte[0] || 0) + 5, (p.huefte[1] || 0) + 2], kopf: { neig: 14 }, augen: ruhig > .5 ? "punkt" : "gross", brauen: "sorge", mund: ruhig > .5 ? "gerade" : "o", arme: [0, 1].map(i => ({ winkel: [w(i), 14], hand: "offen" })) }, Math.min(zug, 1.4));
  },
  kamera(f) { let x = this.von; const { ziele } = this; ziele.forEach(([z], i) => { const ab = i ? this.da[i - 1] + 34 : 6, v = i ? ziele[i - 1][0] : this.von; x += (z - v) * weich(f, ab, this.da[i] - ab + 6); }); return Math.max(x, 860) + 60; }
});
const p48Kante = Object.assign(Object.create(p48Rucksack), {
  n: 226, T: [-99, -98, -97], kasten: [], von: 1290, los: 4, ziele: [[1548, 10]], KIPP: 100, RAUS: [109, 118, 127], STEIGT: 148,
  tafeln() { this.da = []; return ""; }, kamera(f) { return 1560 + 260 * weich(f, this.STEIGT - 6, 40); }
});

Object.assign(EFFEKTE, { p48Ballon, p48Puzzle, p48Eimer, p48Turm, p48Seite, p48Schuhe, p48Kaugummi, p48Bank, p48Rucksack, p48Tropfen, p48Windstoss, p48Zimmer, p48Waechst, p48Haken, p48Urlaub, p48Aufblasen, p48Tisch, p48Platz, p48Marken, p48Kante });
}
