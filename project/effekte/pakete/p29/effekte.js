/* Paket 29: Labor, Weltraum, Sport. Acht Entwürfe, Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
/* ---- Hilfen (in den Paketen 29 bis 31 gleich) ----------------------------
   SPUR["pNN-…"][name][i] liegt gepackt vor (bauhilfe.py, klein): hier wieder als SVG. */
const P = "p29-", fertig = new Map();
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
const wolke = (r, k) => { const p = [[0, 0, .72], ...[...Array(6)].map((_, i) => { const a = i * PI2 / 6 + zufall(k); return [.5 * r * Math.cos(a), .5 * r * Math.sin(a), .38 + .14 * zufall(i + k)]; })], kreis = (d, c) => p.map(([x, y, q]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(q * r + d, 0))}" fill="${c}"/>`).join(""); return kreis(2.25, INK) + kreis(-2.25, WEISS); };
/* Schriftstück von vorn, Mitte (0, 0), Breite b */
function papier(b, h, zeilen = 5, w = 5, k = 1) { let d = ""; for (let i = 0; i < zeilen; i++) { const y = -h / 2 + h * (i + 1) / (zeilen + 1); d += `M${r1(-b * 0.34)},${r1(y)}h${r1(b * 0.68 * (i === zeilen - 1 ? 0.55 : 0.8 + 0.2 * zufall(i + k)))}`; } return rechteck(-b / 2, -h / 2, b, h, WEISS, w) + strich(d, w * 0.9); }
/* Sprechblase, Spitze bei (0, 0), Mitte bei (x, y), halbe Maße a und b */
const blase = (x, y, a, b, w = 5) => `<path d="M0,0L${r1(x - a * 0.6)},${r1(y + b * 0.8)}A${a},${b} 0 1 1 ${r1(x - a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}"${linie(w)}/>`;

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

/* ---- 241 Start mit Countdown -------------------------------------------- */
const p29Start = {
  n: 216,
  baue(svg) {
    const s = this.s = 3.9, A = 7, B = 5.2, Hw = 96, [a, b, h] = MASS["p29-schrank"], R = this.R = 3.4;
    svg.innerHTML = grund("p29a-r", `<g transform="translate(860 545)">${raum("p29a-r", A, B, Hw, s)}</g>`);
    const w = svg.lastElementChild; w.setAttribute("transform", "translate(880 430)");
    // Anzeige des Countdowns an der linken Wand
    this.anzeige = neu(w, "");
    // heller Fleck, wo der Schrank stand, dazu ein Staubrand am Boden
    this.fleck = neu(w, flaeche([[R, 0, 0], [R + a, 0, 0], [R + a, 0, h], [R, 0, h]], s, WEISS, 3.5) + `<path d="M${ecken([ipw(R, 0, 0, s), ipw(R, b, 0, s), ipw(R + a, b, 0, s), ipw(R + a, 0, 0, s)])}" fill="none"${linie(3.5)} stroke-dasharray="11 9"/>`);
    this.boden = [R, a, b, h];
    this.rauchHinten = neu(w, ""); this.flamme = neu(w, "");
    this.schrank = neu(w, `<g></g><g transform="translate(0 0)">${teil("schrank", "p29a-r")}</g>`);
    this.rauch = neu(w, "");
    neu(w, stelle("pflanze", "p29a-r", 0.35, 4.1, 0, s));
    const [px, py] = ipw(1.5, 3.6, 0, s), k = d => [[-14, -84], [14, -84]].map(([a, b]) => ({ zu: [px + a * 2.52 + d, py + b * 2.52 + 8], hand: "offen" }));
    this.wer = person({ wer: "runde-brille", g: 2.52, x: px, y: py, blick: 90, strich: 4.5, wege: [{ ab: 168, dreh: 45, n: 12 }], haltung: [
      [0, 1, f => ({ kopf: { neig: 1.4 * Math.sin(f * .1) } })], [40, 8, { brauen: "hoch", mund: "klein" }],
      [62, 9, f => ({ augen: "zu", brauen: "tief", mund: "gepresst", lehne: -5, kruemme: 8, huefte: [0, 2 + .6 * Math.sin(f * 1.1)], arme: k(0) })],
      [102, 12, f => ({ augen: "gross", brauen: "hoch", mund: "staunen", lehne: -4, kruemme: 0, huefte: [0, 0], kopf: { neig: -10 }, seh: [0.3, -1], arme: [null, null] })],
      [148, 12, { kopf: { neig: -3 }, mund: "o", lehne: 0, seh: [.4, 0] }],
      [180, 10, { augen: "punkt", brauen: "sorge", mund: "schief", kopf: { neig: 6 }, seh: [0, 0], arme: [{ winkel: [32, 82], hand: "offen" }, { winkel: [32, 82], hand: "offen" }] }]] });
    this.fig = neu(w, ""); this.fall = neu(w, "<g></g>".repeat(7)).children;
  },
  zeige(f) {
    const s = this.s, [R, a, b, h] = this.boden, START = 84, t = Math.max(f - START, 0);
    const z = f < START ? 0 : 0.055 * t * t, da = z < 260, bebt = f > 60 && da ? (f < START ? 0.6 + (f - 60) / 14 : 2.2) : 0;
    const dx = bebt * Math.sin(f * 2.4), dy = bebt * 0.5 * Math.sin(f * 3.1);
    // Ziffern 3, 2, 1, dann die grüne Null
    const k = f < 18 ? "" : f < 40 ? "3" : f < 62 ? "2" : f < START ? "1" : f < 150 ? "0" : "";
    setze(this.anzeige, `<g transform="${wandLinks(4.1, 78, s)}">${rechteck(0, 0, 84, 56, WEISS, 1.2)}${k === "0" ? rechteck(5, 5, 74, 46, GRUEN, 0.8) : ""}${k ? schrift(k, 42, 45, 52) : `<path d="M28,28h28"${linie(3)}/>`}</g>`);
    zeig(this.schrank, da); schiebe(this.schrank, ...((p) => [p[0] + dx, p[1] + dy])(ipw(R, 0, z, s)));
    // Leitwerk klappt vor dem Start aus
    const u = weg(f, 44, 12), L = [ipw(0, b, 0, s), ipw(a, b, 0, s), ipw(a, 0, 0, s)], fl = (p, q) => vieleck([[p[0], p[1] - 95], [p[0] + q * 70 * u, p[1] - 6 + 22 * u], [p[0] + q * 70 * u, p[1] + 34 * u], [p[0], p[1] - 14]], INK, 4);
    setze(this.schrank.firstChild, u > 0 ? fl(L[0], -1) + fl(L[2], 1) : "");
    // Flammen: drei kantige Zungen unter der Bodenplatte
    let g = "";
    if (f >= 72 && da) {
      const lang = (f < START ? 10 + (f - 72) * 1.6 : 34 + Math.min(t * 6, 150)), m = Math.floor(f / 3), P0 = (r, l) => { const p = ipw(R + r, l, z, s); return [p[0] + dx, p[1] + dy]; };
      [[0.05, b * 0.55, 0.8], [a * 0.98, 0.25, 0.85], [a * 0.75, b * 0.8, 1.2]].forEach(([r, l, q], i) => {
        const p = P0(r, l), br = 40 * q, ho = lang * q * (0.8 + 0.35 * zufall(m * 3 + i)), e = [[-br, 0], [-br * 0.72, ho * 0.62], [-br * 0.42, ho * 0.4], [6 * (zufall(m + i) - 0.5), ho], [br * 0.36, ho * 0.44], [br * 0.74, ho * 0.7], [br, 0]];
        g += vieleck(e.map(c => [p[0] + c[0], p[1] + c[1]]), WEISS, 5) + vieleck(e.map(c => [p[0] + c[0] * 0.45, p[1] + c[1] * 0.5]), INK, 0);
      });
    }
    setze(this.flamme, g);
    // Rauch quillt am Boden auseinander und zieht sich wieder zusammen
    const wolken = (von, bis) => { let q = ""; for (let i = von; i < bis; i++) { const ab = 70 + (i % 12) * 3.2, v = anteil(f, ab, 80); if (v <= 0 || v >= 1) continue; const w = i * 2.4, weit = (0.5 + 3.0 * haus(v)) * (0.55 + 0.45 * zufall(i)), gr = (44 + 46 * zufall(i + 40)) * Math.sin(Math.PI * Math.pow(v, 0.6)); if (gr < 9) continue; const p = ipw(Math.min(Math.max(R + a / 2 + weit * Math.cos(w), 0.2), 6.6), Math.min(Math.max(b / 2 + weit * Math.abs(Math.sin(w)) * 1.0, 0.25), 4.8), 6 + 26 * v * zufall(i + 9), s); q += `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(i * 40 + 40 * v)})">${wolke(gr, i)}</g>`; } return q; };
    setze(this.rauchHinten, wolken(0, 8)); setze(this.rauch, wolken(8, 26));
    // Wer zuschaut: duckt sich, sieht hinterher, zuckt mit den Schultern
    setze(this.fig, mal(this.wer(f)));
    // Was herausfiel, segelt nach
    [...this.fall].forEach((e, i) => {
      const ab = 98 + i * 7, v = anteil(f, ab, 40 + 10 * zufall(i)); zeig(e, v > 0); if (v <= 0) return;
      const p = ipw(R - 0.6 + 2.6 * zufall(i + 3), 1.1 + 2.6 * zufall(i + 8), 0, s);
      schiebe(e, p[0] + 50 * Math.sin(v * 8 + i) * (1 - v), p[1] - 900 * (1 - v)); setze(e, blatt(i + 2 * v, v < 1 ? (1 - v) * 7 + 0.9 : 0.9, 0.95));
    });
  }
};

/* ---- 242 Umlaufbahn ------------------------------------------------------ */
const p29Bahn = {
  n: 300, varianten: { brief: "sieben Dinge, der Brief rückt nach innen", ablage: "Ablage, Kalender und Buch, die Ablage rückt nach innen" },
  baue(svg, v) {
    const drei = v === "ablage"; this.wer = drei ? "mittelscheitel" : "locken"; this.gruen = drei ? "ordner" : "umschlag";
    const M = this.M = [960, 520], n = this.n;
    this.bahnen = [[330, 119], [560, 202], [800, 288]];                 // Halbachsen: innen, Mitte, außen
    svg.innerHTML = grund("p29b-r", `<g transform="translate(${M})"></g>`);
    const w = svg.lastElementChild, tempo = [3, 2, 1];
    this.hinten = neu(w, ""); this.fig = neu(w, ""); this.vorn = neu(w, "");
    // [Ding, Größe, Bahn zu Beginn, Phase, Bahn nach dem Tausch]
    this.d = (drei ? [["kalender", 1.25, 0, 0.62, 1], ["buch", 1.9, 1, 0.9, 2], ["ordner", 1.75, 2, 0.12, 0]] : [["telefon", 1.15, 0, 0.1, 2], ["kalender", 0.95, 1, 0.2, 1], ["tasse", 1.3, 1, 0.7, 1], ["umschlag", 1.35, 2, 0.05, 0], ["ordner", 1.1, 2, 0.34, 2], ["buch", 1.15, 2, 0.58, 2], ["pflanze", 0.95, 2, 0.8, 2]]).map(([k, g, a, ph, b]) => {
      const e = neu(this.vorn, `<g><g>${teil(k, "p29b-r")}</g></g>`), m = mitteVon(e.firstChild.firstChild);
      e.firstChild.firstChild.setAttribute("transform", `translate(${r1(-m[0])} ${r1(-m[1])})`);
      if (k === this.gruen) neu(e.firstChild, `<g transform="translate(20 -14)">${rechteck(-22, -22, 44, 44, GRUEN, 4)}${haken(0, 0, 28, 5)}</g>`);
      // Lage zwischen den Bahnen und aufsummierter Winkel, damit das Tempo mit der Bahn wechselt
      const lage = f => mische(a, b, weg(f, 86, 34) - weg(f, 236, 34)), winkel = [0];
      for (let f = 0; f < n; f++) { const q = lage(f + 0.5), i = Math.min(Math.floor(q), 1); winkel.push(winkel[f] + mische(tempo[i], tempo[i + 1], q - i) * PI2 / n); }
      const rest = Math.round(winkel[n] / PI2) * PI2 / winkel[n];
      return { e, k, g, lage, winkel: winkel.map(x => x * rest + ph * PI2) };
    });
    this.linieH = neu(w, "", this.hinten); this.linieV = neu(w, "", this.vorn);
  },
  zeige(f) {
    // Alle Bahnen haben dieselbe Mitte und dieselbe Neigung; die Dinge sitzen mit ihrer Mitte auf der Linie
    const im = (q, a) => { const i = Math.min(Math.floor(q), 1), v = q - i; return [mische(this.bahnen[i][0], this.bahnen[i + 1][0], v) * Math.cos(a), mische(this.bahnen[i][1], this.bahnen[i + 1][1], v) * Math.sin(a)]; };
    const bogen = q => this.bahnen.map(([a, b]) => `<path d="M${-a},0A${a},${b} 0 0 ${q} ${a},0" fill="none"${linie(3.5)} stroke-dasharray="16 13"/>`).join("");
    setze(this.linieH, bogen(1)); setze(this.linieV, bogen(0));
    let brief = 0;
    const folge = this.d.map(o => { const w = o.winkel[f], p = im(o.lage(f), w), t = p[1] / 288; if (o.k === this.gruen) brief = w; schiebe(o.e, p[0], p[1], ` scale(${(o.g * (1 + 0.14 * t)).toFixed(3)})`); return [p[1], o.e]; });
    folge.sort((a, b) => a[0] - b[0]).forEach(([y, e]) => { const z = y < 0 ? this.hinten : this.vorn; z.append(e); });
    // Die Figur steht in der Mitte aller Bahnen, folgt dem grünen Brief mit Augen und Kopf und freut sich, solange er nah ist
    const G = 4.3, x = Math.cos(brief), y = Math.sin(brief), nah = weich(f, 116, 12) * (1 - weich(f, 232, 12)), Y = 47 * G;
    const p = { wer: this.wer, g: G, x: 0, y: Y, blick: 0, lid: MENSCH.lid(f, 3), beine: steh(0, Y, 0, G), seh: [x, .7 * y], kopf: { neig: 5 * x, dx: 1.6 * x, dy: .8 * y }, huefte: [.8 * x, .4 + .4 * Math.sin(PI2 * f / 60)], arme: [{ winkel: [9, 8] }, { winkel: [9, 8] }], mund: "klein" };
    setze(this.fig, MENSCH.zeichne(nah > 0 ? MENSCH.misch(p, { ...p, mund: "froh", arme: [-1, 1].map(s => ({ zu: [s * 6 * G, Y - 47 * G], hand: "offen", lage: "vorn" })) }, nah) : p));
  }
};

/* ---- 244 Unter dem Mikroskop --------------------------------------------- */
const p29Mikroskop = {
  n: 270,
  baue(svg) {
    const X = this.X = 1290, Y = this.Y = 470, R = this.R = 408, s = this.s = 3;
    svg.innerHTML = grund("p29c-r", `<defs><clipPath id="p29c-l"><circle cx="${X}" cy="${Y}" r="${R}"/></clipPath><clipPath id="p29c-i"><circle r="1"/></clipPath></defs>
      <path d="M452,716L${X - 214},${Y - 348}M452,722L${X - 150},${Y + 380}"${linie(4)} stroke-dasharray="14 12"/>
      <g></g><g clip-path="url(#p29c-l)"><rect x="${X - R}" y="${Y - R}" width="${2 * R}" height="${2 * R}" fill="${WEISS}"/><g></g><g transform="translate(${X} ${Y})"><circle/><g clip-path="url(#p29c-i)"><rect x="-500" y="-500" width="1000" height="1000" fill="${PAPIER}"/><g></g></g></g></g>
      <circle cx="${X}" cy="${Y}" r="${R}" fill="none" stroke="${INK}" stroke-width="30"/><circle cx="${X}" cy="${Y}" r="${R}" fill="none" stroke="${WEISS}" stroke-width="17"/>`);
    const g = svg.querySelectorAll("svg > g"), q = g[1].children;
    this.mikro = g[0]; this.fasern = q[1]; this.punkt = q[2].children[0]; this.innen = q[2].children[1].children[1]; this.loch = svg.querySelector("#p29c-i circle");
    // Mikroskop von der Seite: Fuß, Arm, Tisch mit Blatt, Tubus
    this.mikro.innerHTML = `<g transform="translate(400 0)">${vieleck([[-190, 850], [180, 850], [180, 800], [70, 786], [-190, 786]], "url(#p29c-r)", 6)}${vieleck([[-176, 786], [-176, 430], [-96, 330], [30, 330], [30, 392], [-66, 392], [-112, 452], [-112, 786]], WEISS, 6)}
      ${rechteck(-112, 736, 260, 26, WEISS, 6)}<path d="M52,784V762M20,784H84"${linie(6)}/><g class="b">${rechteck(-30, 720, 160, 15, WEISS, 5)}<rect x="40" y="712" width="24" height="9"/></g>
      <g class="t">${rechteck(16, 214, 72, 300, WEISS, 6)}${rechteck(6, 170, 92, 46, "url(#p29c-r)", 6)}${rechteck(4, 514, 96, 46, INK, 6)}${vieleck([[22, 560], [82, 560], [70, 640], [34, 640]], WEISS, 6)}${rechteck(40, 640, 24, 34, "url(#p29c-r)", 5)}</g>
      <g class="k"><circle r="40" fill="${WEISS}"${linie(6)}/><path d="M0,-40V-18M35,20L16,9M-35,20L-16,9"${linie(6)}/></g></g>`;
    this.tubus = this.mikro.querySelector(".t"); this.knopf = this.mikro.querySelector(".k");
    let d = ""; for (let i = 0; i < 26; i++) { const x = (zufall(i) - 0.5) * 900, y = (zufall(i + 50) - 0.5) * 900, w = zufall(i + 90) * 6; d += `M${r1(x)},${r1(y)}q${r1(40 * Math.cos(w))},${r1(40 * Math.sin(w))} ${r1(76 * Math.cos(w + 0.5))},${r1(76 * Math.sin(w + 0.5))}`; }
    this.fasern.innerHTML = `<g><path d="${d}" fill="none"${linie(2.5)} stroke-linecap="round"/></g>`;
    // die kleine Werkstatt: zwei Förderbänder, Schreibtisch, Stempelplatz, Wagen
    const i = this.innen, id = "p29c-r", band = l => kasten(-9, l, 0, 18, 0.9, 13, s, `url(#${id})`, WEISS);
    let fugen = ""; for (let r = -8; r < 9; r += 1) for (let l = -8; l < 9; l += 2) fugen += `M${ecken([ipw(r, l + (r % 2 ? 1 : 0), 0, s)])}l14,7`;
    i.innerHTML = `${strich(fugen, 2)}${stelle("regal", id, -4.9, -4.5, 0, s, 3)}${stelle("server", id, -5.0, 0.7, 0, s, 3)}<g></g>${band(-1.9)}${kasten(0.35, -1.0, 0, 1.2, 0.3, 13, s, `url(#${id})`, WEISS)}<g></g><g></g>${stelle("tisch", id, -2.2, 0.6, 0, s, 3)}${stelle("laptop", id, -1.5, 0.8, 24, s, 3)}<g></g>${band(3.4)}<g></g><g></g><g></g>`;
    const k = [...i.children].filter(e => e.tagName === "g" && !e.hasAttribute("transform")); [this.bote, this.blA, this.stempler, this.tippt, this.blB, this.karton, this.presse] = k; this.stempler.before(this.presse); this.blA.before(this.stempler);
  },
  zeige(f) {
    // Zoom auf den Punkt, am Ende springt das Bild zurück
    const u = weg(f, 34, 74), rueck = weg(f, 246, 22), v = u * (1 - rueck), Z = Math.pow(46, v), rp = 11 * Z, rand = Math.min(rp, 5 + 0.075 * rp), r = Math.max(rp - rand, 0.01), s = this.s, T = f % 270;
    this.fasern.setAttribute("transform", `translate(${this.X} ${this.Y}) scale(${r1(0.8 * Math.pow(Z, 0.8) * 10) / 10})`);
    this.punkt.setAttribute("r", r1(rp)); this.loch.setAttribute("r", rp < 30 ? 0.01 : r1(r));
    this.innen.setAttribute("transform", `scale(${Math.max(Z / 46, 0.02).toFixed(4)})`);
    this.tubus.setAttribute("transform", `translate(0 ${r1(26 * v)})`); schiebe(this.knopf, -134, 600, ` rotate(${r1(300 * v)})`);
    // Bänder: Blätter hin, Kartons her
    let a = "", b = "";
    for (let i = 0; i < 9; i++) { const q = -9 + ((i * 2 + T / 15) % 18), fertigB = q > 1.0; a += `<g transform="${boden(q, -1.75, 13, s)}"><path d="M0,0H.8V.6H0Z" fill="${WEISS}" stroke="${INK}" stroke-width=".04"/><path d="M.12,.2H.6M.12,.4H.4" stroke="${INK}" stroke-width=".05"/>${fertigB ? `<path d="M.48,.12h.24v.24h-.24Z"/>` : ""}</g>`; }
    for (let i = 8; i >= 0; i--) { const q = 9 - ((i * 2 + T / 15) % 18); b = stelle("karton", "p29c-r", q, 3.5, 13, s, 3) + b; }
    setze(this.blA, a); setze(this.blB, [...Array(9).keys()].map(i => 9 - ((i * 2 + T / 15) % 18)).sort((x, y) => x - y).map(q => stelle("karton", "p29c-r", q, 3.5, 13, s, 3)).join(""));
    // Die Stanze steht auf zwei Pfosten über dem Band, ihr Rohr läuft durch den schwarzen Kopf und ist oben geschlossen
    const id = "p29c-r", takt = T % 30, hieb = takt < 8 ? takt / 2 : takt < 12 ? 3 : Math.max(3 - (takt - 12) / 3, 0), z = 13 + 22 * (1 - Math.min(hieb / 3, 1)), o = ipw(0.95, -1.45, 0, s), k = 3, rohr = (y0, y1) => `<path d="M${r1(o[0])},${r1(o[1] - y0 * k)}V${r1(o[1] - y1 * k)}"${linie(24)} stroke-linecap="butt"/><path d="M${r1(o[0])},${r1(o[1] - y0 * k)}V${r1(o[1] - y1 * k)}" stroke="${WEISS}" stroke-width="15"/>`;
    setze(this.stempler, kasten(0.83, -2.2, 0, 0.24, 0.2, 58, s, `url(#${id})`, WEISS, WEISS, 4));
    const kopf = kasten(0.45, -2.3, 58, 1.0, 1.75, 16, s, INK, INK, INK, 4) + strich(`M${ecken([ipw(0.52, -0.55, 72, s)])}L${ecken([ipw(1.38, -0.55, 72, s)])}`, 0).replace(/stroke="[^"]+" stroke-width="[^"]+"/, `stroke="${WEISS}" stroke-width="3"`) + `<ellipse cx="${r1(o[0])}" cy="${r1(o[1] - 74 * k)}" rx="17" ry="8.5" fill="${WEISS}"${linie(4)}/>`;
    const deckel = `<ellipse cx="${r1(o[0])}" cy="${r1(o[1] - (z + 74) * k)}" rx="17" ry="8.5" fill="${WEISS}"${linie(4)}/>`;
    const presse_ = rohr(z + 10, 60) + `<g>${kasten(0.6, -1.8, z, 0.7, 0.7, 11, s, INK, WEISS, WEISS, 4)}</g>` + kasten(0.83, -0.78, 0, 0.24, 0.2, 58, s, `url(#${id})`, WEISS, WEISS, 4) + kopf + rohr(74, z + 74) + deckel;
    setze(this.presse, presse_);
    // Wer hier arbeitet: tippt am Schreibtisch, schiebt den Wagen, geht hinter dem Band vorbei (vor dem Regal)
    const G = 1.95, sitz = ipw(0.35, 1.45, 0, s), tast = l => ipw(-0.75, l, 27, s), tipp = i => (Math.floor(T / 4) + i) % 2 ? -4 : 0;
    setze(this.tippt, MENSCH.zeichne({ wer: "dutt", g: G, strich: 4.5, x: sitz[0], y: sitz[1], blick: 225, beine: steh(...sitz, 225, G), lehne: 7, kopf: { neig: 5 + 1.5 * Math.sin(T * .12) }, arme: [{ zu: [tast(1.05)[0], tast(1.05)[1] + tipp(0)], hand: "locker" }, { zu: [tast(1.6)[0], tast(1.6)[1] + tipp(1)], hand: "locker" }] }));
    const schub = MENSCH.gang(T, { ab: -10, von: ipw(-1.6, 5.4, 0, s), bis: ipw(8, 5.4, 0, s), g: G, blick: 45, takt: 14, schritt: 24 }), griff = [schub.x + 47, schub.y - 84];
    setze(this.karton, MENSCH.zeichne({ ...schub, wer: "vollbart", g: G, strich: 4.5, lehne: 7, lid: MENSCH.lid(f, 4), arme: [{ zu: griff, hand: "faust" }, { zu: [griff[0] + 30, griff[1] - 14], hand: "faust" }] }) + `<g transform="translate(${r1(schub.x)} ${r1(schub.y)})">${stelle("wagen", id, 0.75, -0.6, 0, s, 3)}</g>`);
    setze(this.bote, MENSCH.zeichne({ ...MENSCH.gang(T, { ab: -70, von: ipw(6.5, -2.75, 0, s), bis: ipw(-7, -2.75, 0, s), g: G, blick: 225, takt: 14, schritt: 24 }), wer: "schwanz", g: G, strich: 4.5 }));
  }
};

/* ---- 245 Reagenzglas ----------------------------------------------------- */
const p29Reagenz = {
  n: 264, B: 836, varianten: { laptop: "Ein Laptop mit Rathaus", schloesser: "Ein Blatt mit zwei Schlössern", haus: "Ein Laptop mit einem Haus" },
  baue(svg, v) {
    const { B } = this, id = "p29d-r", kante = this.kante = "M905,330V470L730,810Q726,822 742,822H1178Q1194,822 1190,810L1015,470V330Z";
    const bein = x => rechteck(x, B + 24, 30, 176, WEISS, 5);
    svg.innerHTML = grund(id, `<defs><pattern id="p29d-s" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="${WEISS}"/><rect width="4" height="18"/></pattern>
      <pattern id="p29d-m" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="${WEISS}"/><rect width="3" height="18"/><rect width="18" height="3"/></pattern>
      <clipPath id="p29d-k"><path d="${kante}"/></clipPath></defs>${bein(420)}${bein(1470)}${NATUR.platte(390, 1530, B, { tiefe: 110, dicke: 24 })}<g></g><g></g><g></g><g></g><g></g>`);
    [this.werk, this.kolben, this.schaum, this.links, this.rechts] = svg.querySelectorAll("svg > g");
    // das neue Ding: Laptop von vorn auf demselben Tisch, auf dem Bildschirm das Rathaus
    const k = linie(4), saeulen = [-128, -84, 72, 116].map(x => `<rect x="${x}" y="-196" width="14" height="84" fill="${WEISS}"${k}/>`).join(""), tasten = [0, 1, 2].map(i => `M${-222 + i * -9},${-30 + i * 13}H${222 + i * 9}`).join("");
    this.werk.innerHTML = `${rechteck(-290, -400, 580, 352, WEISS, 5)}${rechteck(-264, -376, 528, 304, PAPIER, 4)}<path d="M-18,-292V-334H18V-292" fill="${WEISS}"${k}/><circle cx="0" cy="-312" r="9" fill="none"${linie(3.5)}/><path d="M-170,-226L0,-296L170,-226Z" fill="url(#${id})"${k}/><path d="M-152,-226H152V-108H-152Z" fill="${WEISS}"${k}/>${saeulen}<path d="M-30,-108V-184H30V-108Z" fill="${GRUEN}"${k}/><path d="M0,-184V-108M-190,-108H190"${k}/>
      ${vieleck([[-290, -48], [290, -48], [340, 14], [-340, 14]], WEISS, 5)}${rechteck(-340, 14, 680, 14, WEISS, 5)}<path d="${tasten}"${linie(8)} stroke-dasharray="24 12"/>`;
    // das neue Blatt: steht an einem kleinen Halter, rechts hängen zwei Schlösser in seinen Ösen
    if (v === "schloesser") { const schloss = y => `<path d="M196,${y}V${y - 26}A32,32 0 0 1 260,${y - 26}V${y}" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="butt"/><path d="M196,${y + 4}V${y - 26}A32,32 0 0 1 260,${y - 26}V${y + 4}" fill="none" stroke="${WEISS}" stroke-width="10"/>${rechteck(170, y, 116, 96, INK, 5)}<circle cx="228" cy="${y + 40}" r="12" fill="${WEISS}"/><path d="M222,${y + 44}h12l5,28h-22Z" fill="${WEISS}"/>`;
      this.werk.innerHTML = `<path d="M-110,8L-60,-120M130,8L80,-120"${linie(9)}/>${rechteck(-220, -470, 440, 460, WEISS, 6)}${rechteck(-180, -430, 210, 46, GRUEN, 4)}<path d="M-180,-340H140M-180,-296H100M-180,-252H140M-180,-208H60M-180,-164H140M-180,-120H20"${linie(8)} stroke-linecap="round"/><circle cx="196" cy="-316" r="13" fill="${PAPIER}"${linie(3.5)}/><circle cx="196" cy="-126" r="13" fill="${PAPIER}"${linie(3.5)}/>${schloss(-290)}${schloss(-100)}${rechteck(-250, -10, 500, 24, WEISS, 5)}`; }
    // dasselbe Gerät mit einem Wohnhaus statt des Rathauses: Giebel, zwei Geschosse, farbige Tür
    if (v === "haus") { const fenster = (x, y) => `${rechteck(x, y, 40, 42, PAPIER, 3.5)}<path d="M${x + 20},${y}v42M${x},${y + 21}h40"${linie(2.5)}/>`; this.werk.innerHTML = `${rechteck(-290, -400, 580, 352, WEISS, 5)}${rechteck(-264, -376, 528, 304, PAPIER, 4)}${rechteck(66, -336, 26, 60, WEISS, 4)}${rechteck(-112, -262, 224, 168, WEISS, 4)}<path d="M-138,-258L0,-352L138,-258Z" fill="${INK}"${linie(4)} stroke-linejoin="round"/>${fenster(-92, -244)}${fenster(-20, -244)}${fenster(52, -244)}${fenster(-92, -168)}${fenster(52, -168)}${rechteck(-26, -176, 52, 82, GRUEN, 4)}<circle cx="15" cy="-134" r="3.5"/><path d="M-210,-94H210"${linie(4)}/><path d="M-172,-94v-34M172,-94v-34"${linie(6)}/><circle cx="-172" cy="-146" r="24" fill="${WEISS}"${linie(4)}/><circle cx="172" cy="-146" r="24" fill="${WEISS}"${linie(4)}/>
      ${vieleck([[-290, -48], [290, -48], [340, 14], [-340, 14]], WEISS, 5)}${rechteck(-340, 14, 680, 14, WEISS, 5)}<path d="${tasten}"${linie(8)} stroke-dasharray="24 12"/>`; }
    // Schaum: quillt aus dem Hals, legt sich über die Schultern und bleibt auf dem Tisch
    this.b = []; for (let i = 0; i < 110; i++) { const t = i / 110, q = i % 2 ? 1 : -1, y = mische(330, B - 30, Math.pow(t, .85)), halb = 80 + 320 * Math.pow((y - 330) / 476, .5); this.b.push({ t, x: 960 + q * halb * (i % 4 < 2 ? .8 + .2 * zufall(i) : .75 * zufall(i + 40)), y, r: 44 + 34 * zufall(i + 400) + (i % 4 < 2 ? 0 : 34), k: i }); }
  },
  // Reagenzglas in der großen Hand: Mündung bei (0, 0), kommt herein, kippt, geht wieder
  glas(seite, f) {
    const da = weich(f, 4 + seite * 6, 22) - weich(f, 114 + seite * 5, 22), kipp = weich(f, 40 + seite * 12, 20) - weich(f, 98 + seite * 6, 14), q = seite ? 1 : -1;
    const w = mische(8, 104, kipp), leer = anteil(f, 56 + seite * 12, 40), muster = seite ? "p29d-s" : "p29d-r", rad = w * Math.PI / 180, L = 330, B = 40;
    const rohr = [[-B, 0], [-B, L - 30], [-B + 22, L], [B - 22, L], [B, L - 30], [B, 0]], n = [Math.sin(rad), Math.cos(rad)], wert = p => p[0] * n[0] + p[1] * n[1];
    // Der Spiegel bleibt waagerecht: Schnitt des Rohrs mit der Halbebene darunter, gleicher Inhalt bei jeder Neigung
    const schnitt = c => { const a = []; rohr.forEach((p, i) => { const r = rohr[(i + 1) % rohr.length], u = wert(p) - c, v = wert(r) - c; if (u >= 0) a.push(p); if (u * v < 0) { const t = u / (u - v); a.push([mische(p[0], r[0], t), mische(p[1], r[1], t)]); } }); return a; };
    const inh = a => Math.abs(a.reduce((s, p, i) => { const r = a[(i + 1) % a.length]; return s + p[0] * r[1] - r[0] * p[1]; }, 0) / 2), ziel = (L * (1 - leer) * .7 + 2) * 2 * B; let lo = -500, hi = 500; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (inh(schnitt(m)) > ziel) lo = m; else hi = m; }
    const mx = 960 + q * mische(170, 46, kipp) + q * 1000 * (1 - da), my = mische(216, 286, kipp) - 60 * (1 - da); if (da < .01) return { svg: "", giesst: false, muster };
    const h = handZeichnen({ haltung: "griff", ansicht: "flaeche", an: "griff", x: 0, y: 212, g: .5, dreh: -90 + .55 * (w - 8), strich: 5, vor: [0, 1, 2, 3, "daumen"], arm: 2400 });
    return { svg: `<g transform="translate(${r1(mx)} ${r1(my)}) scale(${q} 1) rotate(${r1(-w)})">${h.ganz}${vieleck(rohr, WEISS, 5)}${leer < 1 ? vieleck(schnitt(lo), `url(#${muster})`, 3.5) : ""}${rechteck(-B - 10, -8, 2 * B + 20, 16, WEISS, 5)}${h.vorn}</g>`, giesst: kipp > .93 && leer > 0 && leer < 1, mx, my, q, muster };
  },
  zeige(f) {
    const a = this.glas(0, f), b = this.glas(1, f); setze(this.links, a.svg); setze(this.rechts, b.svg);
    const voll = .34 * anteil(f, 62, 40) + .34 * anteil(f, 74, 40), kocht = anteil(f, 102, 24), y = mische(822, 420, Math.min(voll * 1.25 + .25 * kocht, 1)), misch = anteil(f, 76, 1), zeigt = f < 158, wackel = f > 106 && f < 156 ? 2 * Math.sin(f * 1.9) * kocht : 0; let g = "";
    if (zeigt) {
      const fuell = m => { let p = `M700,${r1(y)}`; for (let i = 0; i <= 10; i++) p += `L${700 + i * 52},${r1(y + (i % 2 ? 1 : -1) * (3 + 9 * kocht) * Math.sin(f * .8 + i))}`; return `<path clip-path="url(#p29d-k)" d="${p}V840H700Z" fill="url(#${m})"${linie(3.5)}/>`; };
      g += `<path d="${this.kante}" fill="${WEISS}"/>` + (voll > 0 ? fuell(misch > 0 ? "p29d-m" : "p29d-r") : "");
      for (const o of [a, b]) if (o.giesst) { const x = 960 + o.q * 14, d = `M${r1(o.mx + o.q * 2)},${r1(o.my + 26)}Q${r1(x)},${r1(o.my + 26)} ${r1(x)},${r1(o.my + 84)}V${r1(y)}`; g += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="26"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="18"/><path d="${d}" fill="none" stroke="url(#${o.muster})" stroke-width="18"/>`; }
      if (voll > .05) for (let i = 0; i < 10; i++) { const v = (f / 26 + zufall(i)) % 1, by = mische(795, y + 14, v), x = 960 + (zufall(i + 30) - .5) * 300 * (by - 380) / 420; g += `<circle cx="${r1(x)}" cy="${r1(by)}" r="${r1(7 + 12 * zufall(i + 60) * (.4 + kocht))}" fill="${WEISS}"${linie(3.5)}/>`; }
      g += `<path d="${this.kante}"${linie(6)} fill="none"/>${rechteck(888, 322, 144, 16, WEISS, 5)}<path d="M884,560h34M848,632h34M810,704h34"${linie(3.5)}/>`; g = `<g transform="rotate(${r1(wackel)} 960 836)">${g}</g>`;
    }
    setze(this.kolben, g); zeig(this.werk, !zeigt);
    if (!zeigt) schiebe(this.werk, 960, 826, ` scale(${(1 + .05 * Math.sin(Math.PI * anteil(f, 184, 14))).toFixed(3)})`);
    // Alle Blasen zusammen sind eine Form: erst die Umrisse, dann das Weiß, dann einzelne Bögen darauf
    const o = this.b.map(o => { const auf = weich(f, 112 + 32 * o.t, 13), ab = weich(f, 166 + 34 * (1 - o.t) + 8 * zufall(o.k + 70), 14); return { r: o.r * auf * (1 - ab), x: mische(960, o.x, auf), y: Math.min(mische(330, o.y, auf) + 2.5 * Math.sin(f * .5 + o.k), 872 - o.r * auf), k: o.k }; }).filter(o => o.r > 2), kreis = (o, d, c) => `<circle cx="${r1(o.x)}" cy="${r1(o.y)}" r="${r1(Math.max(o.r + d, 0))}" fill="${c}"/>`;
    setze(this.schaum, o.map(q => kreis(q, 2.5, INK)).join("") + o.map(q => kreis(q, -2.5, WEISS)).join("") + o.filter(q => q.k % 3 === 0).map(q => `<path d="M${r1(q.x - .62 * q.r)},${r1(q.y + .1 * q.r)}A${r1(.64 * q.r)},${r1(.64 * q.r)} 0 0 1 ${r1(q.x + .2 * q.r)},${r1(q.y - .6 * q.r)}" fill="none"${linie(3.5)} stroke-linecap="round"/>`).join(""));
  }
};

/* ---- 248 Tauziehen ------------------------------------------------------- */
const p29Tauziehen = {
  n: 252, G: 4.4, B: 850, varianten: { ziehen: "Bis es reißt", lesen: "Beide ziehen und lesen dabei" },
  baue(svg, v) {
    const { B } = this, id = "p29e-r"; this.lesen = v === "lesen";
    svg.innerHTML = grund(id, `<g><g></g><g></g></g><defs><clipPath id="p29e-k"><rect/></clipPath></defs>`);
    const w = this.w = svg.querySelector("svg > g"); [this.zimmer, this.leute] = w.children; this.klip = svg.querySelector("clipPath rect");
    // Zimmer im Schnitt auf einer Platte: zwei offene Türen, oben ein Balken
    const lampe = x => `<path d="M${x},192v70"${linie(5)}/>${vieleck([[x - 36, 300], [x + 36, 300], [x + 18, 262], [x - 18, 262]], WEISS, 5)}`;
    this.zimmer.innerHTML = NATUR.platte(-560, 2480, B, { tiefe: 110, dicke: 22 }) + rechteck(300, 160, 1320, B - 192, WEISS, 5) + `<g transform="translate(960 330)">${rechteck(-120, -84, 240, 168, PAPIER, 5)}<path d="M0,-84V84M-120,0H120"${linie(3.5)}/>${rechteck(-140, 84, 280, 14, WEISS, 5)}</g>` + lampe(460) + lampe(1460) + [260, 1620].map(x => rechteck(x, 150, 40, 210, `url(#${id})`, 5)).join("") + rechteck(236, 116, 1448, 44, WEISS, 5);
    // Startplätze und Rückweg: Schritt für Schritt auseinander
    this.L = { ab: 62, takt: 8, schritt: 16 }; this.weit = 1000; this.an = 62 + gangdauer(this.weit, { g: this.G, takt: 8, schritt: 16 });
    if (this.lesen) this.L.ab = this.an = 1e6;                                    // zweite Fassung: Keiner geht, der Bericht bleibt im Raum
  },
  // Schrittstellung: der nahe Fuß stemmt sich vorn ein
  stand(x, blick, q, nah) { const { G, B } = this; return steh(x, B, blick, G).map((l, i) => ({ ...l, fuss: [l.fuss[0] + (i === nah ? 9 : -9) * q * G, l.fuss[1]] })); },
  zeige(f) {
    const { G, B, L, lesen } = this, ZU = lesen ? 1e6 : 208, FLUG = 13, R = 23 * G, A0 = 960 - (lesen ? 190 : 118) - R, liest = lesen ? [78, 104].map(a => weich(f, a, 16)) : [0, 0], ring = lesen ? Math.sin((f - 8) * PI2 / 36) * Math.min(Math.max(f - 8, 0) / 8, 1) * (1 - .82 * weich(f, 78, 40)) : f >= 8 && f < 62 ? Math.sin((f - 8) * PI2 / 36) * Math.min((f - 8) / 8, (62 - f) / 8, 1) : 0;
    const zurueck = f < ZU ? 0 : anteil(f, ZU, FLUG), nach = f - ZU - FLUG, zug = weich(f, 4, 8) * (f < ZU ? 1 : 0);
    // seite −1 steht links und blickt nach rechts, 1 steht rechts
    const leute = [-1, 1].map(q => {
      const lt = liest[q < 0 ? 0 : 1], blick = q < 0 ? 90 : 270, x0 = 960 + q * (960 - A0), nah = q < 0 ? 0 : 1; let p = { x: x0, y: B, blick, beine: this.stand(x0, blick, q, nah), lehne: 0, huefte: [0, 0] };
      if (f >= L.ab && f < this.an) { const z = MENSCH.gang(f, { von: [x0, B], bis: [x0 + q * this.weit, B], g: G, blick, ...L }); p = { ...p, ...z, blick }; if (f < L.ab + 6) p.beine = MENSCH.misch({ beine: this.stand(x0, blick, q, nah) }, { beine: z.beine }, (f - L.ab) / 6).beine; }
      else if (f >= this.an) { const x1 = x0 + q * this.weit; p.x = mische(x1, x0, zurueck); p.beine = this.stand(p.x, blick, q, nah); if (f < this.an + 7) { const u = (f - this.an) / 7, ende = steh(p.x, B, blick, G); p.beine = p.beine.map((l, i) => ({ fuss: [mische(ende[i].fuss[0], l.fuss[0], weichU(u)), l.fuss[1] - 4 * G * Math.sin(Math.PI * weichU(u))], winkel: 0 })); } }
      p.lehne = -15 * zug * (1 + .45 * ring * -q) - (f >= this.an && f < ZU ? 4 * Math.sin(f * .5) * anteil(f, this.an, 6) : 0); p.huefte = [-3 * zug, 2.5 * zug];
      if (lesen) p.lehne *= 1 - .5 * lt;
      if (zurueck > 0 && zurueck < 1) { // der Zug reißt beide von den Füßen, die Beine wehen hinterher
        const h = 70 * Math.sin(Math.PI * zurueck), v = Math.sin(Math.PI * Math.min(zurueck * 1.25, 1)); p.y = B - h; p.lehne = 34 * v; p.beine = [0, 1].map(i => ({ fuss: [p.x + q * (6 + 17 * v + 4 * i) * G, B - h - (3 + 11 * v + 3 * i) * G], winkel: 62 * v })); }
      else if (nach >= 0) { const s = Math.exp(-nach / 6); p.lehne = 12 * s * Math.cos(nach * .5); p.huefte = [0, 6 * s]; }
      return { ...p, wer: q < 0 ? "dutt" : "vollbart", g: G, lid: MENSCH.lid(f, 5 + q), kopf: { neig: -p.lehne * .5 }, arme: [{}, {}], ...(zurueck > 0 && nach < 6 ? { augen: "gross", brauen: "hoch", mund: "staunen" } : zug > .5 ? { augen: "kneifen", mund: "gepresst", brauen: "sorge" } : { mund: "klein" }), ...(lt > .5 ? { augen: "punkt", brauen: f > (q < 0 ? 176 : 150) ? "hoch" : undefined, mund: f > (q < 0 ? 176 : 150) ? "staunen" : "klein", seh: [((f * .035 + (q < 0 ? 0 : .5)) % 1) * 1.4 - .5, .75] } : {}), ...(lt > 0 ? { kopf: { neig: -p.lehne * .5 + 13 * lt } } : {}), nah };
    });
    // Das Blatt reicht von Hand zu Hand; beide Hände jeder Person fassen den Rand: die nahe vorn, die ferne dahinter
    const rk = 30 * ring, x0 = leute[0].x + R + rk + (leute[0].huefte[0] - 6 * zug) * G, x1 = leute[1].x - R + rk - (leute[1].huefte[0] - 6 * zug) * G, m = (x0 + x1) / 2, breit = x1 - x0, y = B - 47 * G - 40 * Math.sin(Math.PI * zurueck);
    const h = 236 - 44 * Math.min(Math.max(breit - 236, 0) / 1400, 1), zit = f > 20 && f < ZU ? 2 * Math.sin(f * 1.7) : 0, wel = zurueck > 0 ? 26 * Math.cos((f - ZU) * .9) * (1 - anteil(f, ZU + 4, 22)) : 0, Q = d => `M${r1(x0)},${r1(y + d)}Q${r1(m)},${r1(y + d + wel + zit)} ${r1(x1)},${r1(y + d)}`;
    let z = ""; for (let i = 0; i < 5; i++) { const yy = y - h / 2 + h * (i + 1) / 6 + (zit + wel) * .5; for (let k = -12; k < 12; k++) { const a = m + k * 190 + 20, e = a + 150 * (.55 + .45 * zufall(k * 7 + i + 90)), l = Math.max(a, x0 + 44), r = Math.min(e, x1 - 44); if (r > l + 8) z += `M${r1(l)},${r1(yy)}H${r1(r)}`; } }
    const blatt = `<path d="${Q(-h / 2)}V${r1(y + h / 2)}Q${r1(m)},${r1(y + h / 2 + wel + zit)} ${r1(x0)},${r1(y + h / 2)}Z" fill="${WEISS}"${linie(5)}/>${strich(z, 5)}`;
    leute.forEach((p, k) => { const x = k ? x1 - 17 : x0 + 17; p.arme = [0, 1].map(i => i === p.nah ? { zu: [x, y + 26], hand: "faust", haelt: true, lage: "vorn" } : { zu: [x, y - 38], hand: "faust", lage: "hinten" }); });
    // rechts dieselbe Person noch einmal, aber nur dort, wo ihre nahe Hand über dem Blatt liegt
    [["x", x1 - 80], ["y", y - 700], ["width", 700], ["height", 1400]].forEach(([n, v]) => this.klip.setAttribute(n, r1(v)));
    const [a, b] = leute; setze(this.leute, MENSCH.zeichne(b) + MENSCH.zeichne({ ...a, ding: blatt }) + `<g clip-path="url(#p29e-k)">${MENSCH.zeichne({ ...b, arme: [{ winkel: [9 - Math.max(0, b.lehne), 0], hand: "faust", lage: "hinten" }, b.arme[1]] })}</g>`);
    // Das Bild wird weiter, damit beide am Rand des Blatts zu sehen bleiben
    const s = Math.min(1, 900 / (breit / 2 + 360)); this.w.setAttribute("transform", `translate(960 ${B}) scale(${s.toFixed(4)}) translate(-960 ${-B})`);
  }
};

/* ---- 249 Punkttafel ------------------------------------------------------ */
const p29Punkte = {
  n: 246,
  baue(svg) {
    // Was hinter dem Tisch liegt, endet an der Tischplatte und schaut unten nicht hervor
    svg.innerHTML = grund("p29f-r", `<clipPath id="p29f-k"><rect x="-200" y="-400" width="2400" height="1140"/></clipPath>${`<g clip-path="url(#p29f-k)"></g>`.repeat(3)}<g></g>`);
    const g = [...svg.querySelectorAll("svg > g")]; this.p = g.slice(0, 3); this.X = [430, 940, 1450];
    g[3].innerHTML = `${rechteck(150, 716, 1620, 44, WEISS, 7)}${rechteck(190, 760, 1540, 170, "url(#p29f-r)", 7)}<path d="M703,760V930M1217,760V930"${linie(5)}/>`;
    this.p.forEach(q => { q.innerHTML = "<g></g><g></g>"; });
    const G = 4.4, AB = [26, 48, 74], WEG = [212, 217, 222]; this.AB = AB;
    /* Tafel holen und wegstecken: Der Arm senkt sich, die Tafel kippt dabei zur Seite und verschwindet flach hinter dem Tisch */
    this.tafel = (i, f) => {
      const hoch = weichU((f - AB[i]) / 16) - weichU((f - WEG[i]) / 17), runter = i === 2 ? weg(f, 152, 10) - weg(f, 172, 10) : 0, wipp = hoch > 0.98 ? 1.5 * Math.sin(f * 0.12 + i * 2) : 0;
      return { hoch, hand: [this.X[i] + mische(104, 140, hoch) + 40 * Math.sin(Math.PI * hoch), mische(752, 490, hoch) + 60 * runter], winkel: mische(104, 8, haus(Math.min(hoch * 1.15, 1))) + wipp, tief: 88 * (1 - weichU(hoch / .45)), dreh: i === 2 ? 180 * (1 - weg(f, 164, 14)) : 0 };
    };
    this.jury = ["bob-mit-pony", "eckige-brille", "schnauz"].map((wer, i) => person({ wer, g: G, x: this.X[i], y: 878, blick: 0, saat: 3 + i * 4, wege: i < 2 ? [{ ab: 98 + i * 5, dreh: 45, n: 11 }, { ab: 172 + i * 3, dreh: 0, n: 10 }] : [], haltung: [
      [0, 1, f => { const t = this.tafel(i, f); return { kopf: { neig: 1.2 * Math.sin(f * .09 + i * 2) }, arme: [undefined, t.hoch < .01 ? {} : { von: {}, nach: { zu: t.hand, hand: "faust", haelt: true }, t: Math.min(1, t.hoch * 5) }] }; }],
      [AB[i], 9, i < 2 ? { augen: "froh", mund: "lachen" } : { brauen: "gerade" }],
      ...(i < 2 ? [[98 + i * 5, 9, { augen: "punkt", brauen: "skeptisch", mund: "schief", seh: [.9, 0] }]] : [[128, 9, { augen: "gross", brauen: "hoch", seh: [-.9, 0] }], [142, 9, { seh: [.5, -1] }]]),
      [180 + i * 3, 10, f => ({ augen: "froh", brauen: "", mund: "lachen", seh: [0, 0], kopf: { neig: 5 * Math.sin(f * .3 + i) }, arme: [{ zu: [this.X[i] - 13 * G, 878 - 98 * G], hand: "offen" }, undefined] })],
      [212 + i * 5, 14, { augen: "punkt", mund: "laecheln", kopf: { neig: 0 }, arme: [null, undefined] }]] }));
  },
  zeige(f) {
    this.p.forEach((q, i) => {
      const t = this.tafel(i, f), karte = `${rechteck(-98, -124, 196, 248, WEISS, 8)}${schrift("9", 0, 44, 250)}<path d="M-52,104H52"${linie(9)}/>`;
      // die dritte Tafel steht auf dem Kopf, der Strich gehört unter die Ziffer
      const ding = t.hoch < .01 ? "" : `<g transform="translate(${r1(t.hand[0])} ${r1(t.hand[1] + t.tief)}) rotate(${r1(t.winkel)})"><path d="M0,26V-96"${linie(22)}/><path d="M0,24V-96" stroke="${WEISS}" stroke-width="11"/><g transform="translate(0 -190) rotate(${r1(t.dreh)})">${karte}</g></g>`;
      setze(q, mal({ ...this.jury[i](f), ding }));
    });
  }
};

/* ---- 250 Tischtennis mit einem Vorgang ----------------------------------- */
const p29Tennis = {
  n: 240, G: 3.3,
  baue(svg) {
    const s = this.s = 4.5, id = "p29g-r";
    svg.innerHTML = grund(id, `<g transform="translate(960 225)">${kasten(0, 0, -12, 6.9, 6.9, 12, s, `url(#${id})`, PAPIER, WEISS, 5)}</g>`);
    const w = svg.lastElementChild; this.c = neu(w, ""); this.a = neu(w, ""); this.b = neu(w, "");
    neu(w, stelle("tisch3", id, 1.5, 4.1, 0, s, 3) + stelle("tisch3", id, 3.9, 1.7, 0, s, 3) + stelle("buch", id, 1.55, 4.55, 24, s) + stelle("tasse", id, 3.05, 4.5, 24, s) + stelle("tasse", id, 5.45, 2.1, 24, s) + stelle("buch", id, 3.95, 2.15, 24, s)); this.akte = neu(w, ""); this.nah = neu(w, "");
    this.A = ipw(0.75, 6.0, 0, s); this.B = ipw(6.0, 0.75, 0, s); this.C = ipw(1.5, 1.5, 0, s);
  },
  // Schlag um t = 0: Schläger (ein Klemmbrett) sitzt fest in der nahen Hand, sein Winkel folgt dem Unterarm
  spieler(q, t, f) {
    const { G } = this, [x, y] = q > 0 ? this.A : this.B, blick = q > 0 ? 90 : 270, i = q > 0 ? 0 : 1, von = (a, n) => MENSCH.weich((t - a) / n), aus = von(-15, 9) * (1 - von(-5, 5)), vor = von(-5, 5) * (1 - von(3, 11));
    const H = (hx, hy) => [x + q * hx * G, y - hy * G], ruht = H(17, 43), hinten = H(-9, 41), treff = H(26, 53), misch3 = (a, b, c) => a.map((v, k) => v + (b[k] - v) * aus + (c[k] - v) * vor);
    const hand = misch3(ruht, hinten, treff), w = q * misch3([18], [-38], [52])[0], lehne = -6 * aus + 9 * vor;
    const brett = `<g transform="translate(${r1(hand[0])} ${r1(hand[1])}) rotate(${r1(w)})">${rechteck(-7, -34, 14, 52, WEISS, 4)}${rechteck(-29, -126, 58, 96, WEISS, 5)}${rechteck(-13, -132, 26, 15, INK, 3)}${strich("M-15,-98H15M-15,-80H15M-15,-62H4", 3.5)}</g>`;
    const p = { wer: q > 0 ? "schnauz" : "schwanz", g: G, x, y, blick, lid: MENSCH.lid(f % 240, 4 + q), beine: steh(x, y, blick, G).map((l, k) => ({ ...l, fuss: [l.fuss[0] + (k === i ? -6 : 7) * q * G, l.fuss[1]] })), huefte: [-2 * aus + 3 * vor, 2 + aus], lehne, kopf: { neig: -lehne * .6 }, mund: vor + aus > .3 ? "gepresst" : "klein", arme: [{ winkel: [18, 40] }, { winkel: [18, 40] }] };
    p.arme[i] = { zu: hand, hand: "faust", haelt: true, lage: "vorn" }; return MENSCH.zeichne({ ...p, ding: brett });
  },
  treffer(q) { const { G } = this, [x, y] = q > 0 ? this.A : this.B, w = 52 * Math.PI / 180; return [x + q * (26 * G + 84 * Math.sin(w) + 20), y - 53 * G - 84 * Math.cos(w)]; },
  zeige(f) {
    const D = 24, T = f % this.n, k = Math.floor(T / D), u = (T % D) / D, hin = k % 2 === 0, lob = k === 7 || k === 4, p0 = this.treffer(hin ? 1 : -1), p1 = this.treffer(hin ? -1 : 1), TI = 0.66;
    // Flug: Schlag, Aufsetzer auf dem Tisch gegenüber, weiter zum Schläger
    const mitte = mische(p0[0], p1[0], 0.76), tisch = ipw(4.6, 2.3, 24, this.s)[1] - 34, x = mische(p0[0], p1[0], u < TI ? .76 * u / TI : .76 + .24 * (u - TI) / (1 - TI)) , v = u < TI ? u / TI : (u - TI) / (1 - TI), h = lob ? 300 : 96;
    const yy = u < TI ? mische(p0[1], tisch, v) - h * 4 * v * (1 - v) : mische(tisch, p1[1], v) - 26 * 4 * v * (1 - v), Y = yy, wx = (hin ? 1 : -1) * 360 * (u < TI ? v : 1 + .5 * v) ;
    setze(this.akte, `<g transform="translate(${r1(x)} ${r1(Y)}) rotate(${r1(wx)})">${vieleck([[-46, -36], [-14, -36], [-6, -26], [46, -26], [46, 36], [-46, 36]], "url(#p29g-r)", 5)}${rechteck(-37, -15, 74, 46, WEISS, 3.5)}<path d="M-26,-1H24M-26,14H8"${linie(3.5)}/></g>`);
    const ab = (von) => { let t = (((T - von) % (2 * D)) + 2 * D) % (2 * D); return t > D ? t - 2 * D : t; };
    setze(this.a, this.spieler(1, ab(0), f)); setze(this.b, this.spieler(-1, ab(D), f));
    // Wer auf den Vorgang wartet, folgt ihm mit Kopf und Augen und zuckt am Ende die Schultern
    const { G, C } = this, l = Math.min(Math.max(x / 420, -1), 1), oben = lob ? Math.sin(Math.PI * Math.min(u / TI, 1)) : 0, zuckt = weich(T, 190, 9) * (1 - weich(T, 222, 11));
    let p = { wer: "glatze", g: G, x: C[0], y: C[1], blick: 0, lid: MENSCH.lid(T, 9), beine: steh(...C, 0, G), seh: [l, -.8 * oben], kopf: { neig: 7 * l, dx: 1.5 * l, dy: -oben }, huefte: [.8 * l, 0], mund: oben > .4 ? "o" : "klein", brauen: oben > .4 ? "hoch" : "keine", arme: [-1, 1].map(s => ({ zu: [C[0] + s * 4 * G, C[1] - 39 * G], hand: "locker", lage: "vorn" })) };
    if (zuckt > 0) p = MENSCH.misch(p, { ...p, mund: "schief", brauen: "hoch", arme: [{ winkel: [34, 64], hand: "offen" }, { winkel: [34, 64], hand: "offen" }], kopf: { ...p.kopf, dy: 1.5 } }, zuckt);
    setze(this.c, MENSCH.zeichne(p));
  }
};

/* ---- 251 Hochsprung ------------------------------------------------------ */
const p29Hochsprung = {
  n: 300, G: 2.9,
  baue(svg) {
    const s = this.s = 3.6, id = "p29h-r", O = this.O = [530, 282];
    svg.innerHTML = grund(id, `<g transform="translate(${O})">${kasten(0, 0, -12, 12.4, 5, 12, s, `url(#${id})`, PAPIER, WEISS, 5)}</g>`);
    const w = svg.lastElementChild; let d = ""; for (let i = 0; i < 6; i++) d += `M${ecken([ipw(0.8 + i * 0.75, 2.5, 0, s)])}L${ecken([ipw(1.15 + i * 0.75, 2.5, 0, s)])}`;
    neu(w, strich(d, 3.5)); this.R = 5.6; this.L = [0.7, 4.3];
    this.hinten = neu(w, this.staender(this.L[0])); this.fh = neu(w, ""); this.latte = neu(w, ""); this.vorn = neu(w, this.staender(this.L[1]));
    // Matte: zwei Polster, 13 hoch, hinter der Latte
    this.matte = neu(w, kasten(6.5, 1.0, 0, 3.0, 3.0, 13, s, `url(#${id})`) + flaeche([[6.5, 2.5, 13], [9.5, 2.5, 13]], s, "none", 3.5)); this.fv = neu(w, ""); this.lampe = neu(w, "");
    // Er schlendert in einem Zug los, unter der Latte durch, über die Matte und weiter; die Füße setzen dort auf, wo sie hintreten
    const G = this.G, LOS = this.LOS = 122, S0 = this.S0 = ipw(2.2, 2.5, 0, s), Z0 = this.Z0 = ipw(10.95, 2.5, 0, s), geht = f => MENSCH.gang(f, { ab: LOS, von: S0, bis: Z0, g: G, blick: 45, takt: 11, schritt: 25 }), N = geht(0).dauer, bild = Array.from({ length: N + 2 }, (_, i) => geht(LOS + i));
    const ort = q => ((q[0] / (24 * s)) + (q[1] / (12 * s))) / 2, hoehe = r => r > 6.42 && r < 9.58 ? 13 * s : 0;
    const fuss = [0, 1].map(j => {                          // Höhe je Bild: im Stand die Höhe der Fläche, im Schwung von der alten zur neuen
      const x = bild.map(b => b.beine[j].fuss[0]), steht = x.map((v, i) => i === 0 || i > N || Math.abs(v - x[Math.max(i - 1, 0)]) < .35), h = [];
      for (let i = 0; i < x.length; i++) { if (steht[i]) { h[i] = hoehe(ort(bild[i].beine[j].fuss)); continue; } let v = i, n = i; while (v > 0 && !steht[v]) v--; while (n < x.length - 1 && !steht[n]) n++; const A = hoehe(ort(bild[v].beine[j].fuss)), B = hoehe(ort(bild[n].beine[j].fuss)), u = (i - v) / (n - v); h[i] = mische(A, B, B > A ? weichU(u * 1.7) : weichU(u * 1.7 - .7)) + (A !== B ? 10 * Math.sin(Math.PI * u) : 0); }
      return h;
    });
    const roh = bild.map((_, i) => (fuss[0][i] + fuss[1][i]) / 2), glatt = roh.map((_, i) => { let q = 0, w = 0; for (let k = -4; k <= 4; k++) { const v = roh[Math.min(Math.max(i + k, 0), roh.length - 1)], g = 5 - Math.abs(k); q += v * g; w += g; } return q / w; });
    this.ENDE = LOS + N; this.geht = f => { const i = Math.min(Math.max(Math.round(f - LOS), 0), N + 1), b = bild[i]; return { ...b, y: b.y - glatt[i], beine: b.beine.map((e, j) => ({ ...e, fuss: [e.fuss[0], e.fuss[1] - fuss[j][i]] })), r: ort([b.x, b.y]) }; };
  },
  staender(l) {
    const s = this.s, R = this.R, p = z => ipw(R, l, z, s); let d = ""; for (let z = 10; z < 112; z += 10) { const q = p(z); d += `M${r1(q[0])},${r1(q[1])}h${z % 30 ? 12 : 22}`; }
    return kasten(R - 0.45, l - 0.35, 0, 0.9, 0.7, 5, s, `url(#p29h-r)`) + kasten(R - 0.07, l - 0.07, 5, 0.14, 0.14, 109, s, INK, WEISS, WEISS, 3.5) + strich(d, 3.5);
  },
  zeige(f) {
    const { s, R, G, L: [l0, l1] } = this, z = 40 + 22 * weich(f, 26, 18) + 30 * weich(f, 72, 20), { LOS, ENDE } = this;
    // Die Latte liegt in jeder Höhe gleich: auf den beiden Auflagern vor den Ständern
    const q = l => ipw(R + 0.24, l, z + 2.6, s); let g = `<path d="M${ecken([q(l0 - 0.4)])}L${ecken([q(l1 + 0.4)])}"${linie(19)} stroke-linecap="butt"/><path d="M${ecken([q(l0 - 0.35)])}L${ecken([q(l1 + 0.35)])}" stroke="${WEISS}" stroke-width="10"/>`;
    for (let i = 0; i < 4; i++) g += `<path d="M${ecken([q(l0 + 0.15 + i * 0.95)])}L${ecken([q(l0 + 0.6 + i * 0.95)])}" stroke="${INK}" stroke-width="12"/>`;
    setze(this.latte, g);
    for (const [e, l] of [[this.hinten, l0], [this.vorn, l1]]) { if (!e.k) e.k = neu(e, "", e === this.vorn ? e.firstChild.nextSibling : null); }
    const lager = l => kasten(R + 0.05, l - 0.17, z - 5, 0.38, 0.34, 5, s, INK, WEISS, WEISS, 3.5); setze(this.hinten.k, lager(l0)); setze(this.vorn.k, "");
    setze(this.latte, lager(l1) + g);
    // Die Figur sieht der Latte nach, überlegt, geht darunter durch, steigt auf die Matte und auf der anderen Seite hinunter
    const los = f >= LOS, da = f >= ENDE, [X, Y] = da ? this.Z0 : this.S0, hoch = Math.max(Math.sin(Math.PI * anteil(f, 24, 26)), Math.sin(Math.PI * anteil(f, 70, 28))), denkt = weich(f, 88, 10) * (1 - weich(f, 112, 10));
    let p = los && !da ? this.geht(f) : { x: X, y: Y, blick: 45, beine: steh(X, Y, 45, G), arme: [{}, {}], huefte: [.5 * Math.sin(f * .07), 0], lehne: 0, kopf: { neig: 0 } };
    // Unter der Latte sieht er kurz hinauf, auf der Matte federt er leicht nach
    const r = p.r ?? 0, blickt = los ? weichU((r - 3.9) / .7) * (1 - weichU((r - 5.9) / .5)) : hoch, matte = weichU((r - 6.8) / .4) * (1 - weichU((r - 9.1) / .4));
    p = { ...p, wer: "band", g: G, lid: MENSCH.lid(f, 6), huefte: [p.huefte[0], p.huefte[1] + .8 * matte * (1 - Math.cos(f * 1.14))], kopf: { neig: (p.kopf?.neig || 0) - 9 * blickt }, seh: [.3 * blickt, -.9 * blickt], mund: "laecheln", ...(blickt > .4 ? { augen: "gross", brauen: "hoch", mund: los ? "laecheln" : "klein" } : {}) };
    if (denkt > 0) { const k = MENSCH.stelle(p).kopf; p = MENSCH.misch(p, { ...p, brauen: "skeptisch", mund: "schief", kopf: { neig: 4 }, arme: [{ zu: [k[0] + 4 * G, k[1] + 14 * G], hand: "zeigen", lage: "vorn" }, { winkel: [10, 30], hand: "locker" }] }, denkt); }
    if (f > ENDE + 2) { const w = weich(f, ENDE + 2, 10); p = MENSCH.misch(p, { ...p, mund: "froh", augen: "froh", arme: MENSCH.freude(f, { blick: 45 }).arme }, w); }
    const davor = !da && r < 6, F = MENSCH.zeichne(p); setze(this.fh, davor ? F : ""); setze(this.fv, davor ? "" : F);
    // Kampfgericht: ein Schild mit Haken springt auf
    const ok = weg(f, LOS + 80, 9), m = ipw(R, l0, 112, s);
    setze(this.lampe, ok > 0.02 ? `<g transform="translate(${r1(m[0])} ${r1(m[1])}) scale(${ok.toFixed(3)})"><path d="M0,0V-20"${linie(5)}/>${rechteck(-46, -112, 92, 92, GRUEN, 5)}${haken(0, -66, 58, 10)}</g>` : "");
  }
};

Object.assign(EFFEKTE, { p29Start, p29Bahn, p29Mikroskop, p29Reagenz, p29Tauziehen, p29Punkte, p29Tennis, p29Hochsprung });
}
