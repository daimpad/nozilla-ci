/* ============================================================================
   Paket 31: Detektivgeschichte und Büro. Elf Entwürfe, Prototyp, nicht Teil des CI.
============================================================================ */
"use strict";
{
/* ---- Figurenbilder ------------------------------------------------------
   SPUR["p31-…"][name][i] liegt gepackt vor (quelle.py, klein): hier wieder als SVG. */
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
function figur(k, name, i = 0) {
  const l = SPUR[k][name], j = Math.min(Math.max(Math.floor(i), 0), l.length - 1), s = k + name + j;
  if (!fertig.has(s)) fertig.set(s, l[j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`));
  return fertig.get(s);
}
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.p31 !== svg) { g.p31 = svg; g.innerHTML = svg; } }
const SCHRITT = 40.73 * 1.44;                                   // Weg eines Doppelschritts im Profil, mal Maß
const gang = (weit, z) => (((weit / (SCHRITT * z)) % 1 + 1) % 1) * 12;
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const rechteck = (x, y, b, h, fill = WEISS, w = 6, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 6, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const zeigerbild = `<polygon points="${ZEIGER}" transform="translate(12 12)"/><polygon points="${ZEIGER}" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`;
/* Striche rund um eine Stelle, an der geklickt wird */
const klick = (r0 = 34, r2 = 74) => `<g stroke="${INK}" stroke-width="8">${[0, 1, 2, 3, 4, 5, 6].map(i => { const a = Math.PI * (0.62 + i * 0.21); return `<path d="M${r1(r0 * Math.cos(a))},${r1(r0 * Math.sin(a))}L${r1(r2 * Math.cos(a))},${r1(r2 * Math.sin(a))}"/>`; }).join("")}</g>`;
/* Sprechblase, Spitze bei (0, 0), Mitte bei (x, y), halbe Maße a und b */
const blase = (x, y, a, b) => `<path d="M0,0L${r1(x - a * 0.6)},${r1(y + b * 0.8)}A${a},${b} 0 1 1 ${r1(x - a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
const formular = (x, y, g, mitHaken) => `<g transform="translate(${x} ${y}) scale(${g})">${rechteck(-30, -40, 60, 80, WEISS, 5)}${strich("M-18,-22H18M-18,-6H18", 5)}${mitHaken ? rechteck(-16, 6, 24, 24, GRUEN, 4) + haken(-4, 18, 18, 4) : strich("M-18,10H6", 5)}</g>`;
/* Weg durch Wegpunkte [Bild, Dauer, x, y, Sprunghöhe] auf der Hauskurve */
function lauf(p, f) {
  let [, , x, y] = p[0], bewegt = 0;
  for (const [ab, n, zx, zy, h = 0] of p.slice(1)) {
    if (f < ab) break;
    const u = h ? anteil(f, ab, n) : weg(f, ab, n), t = anteil(f, ab, n);
    x = mische(x, zx, u); y = mische(y, zy, u) - 4 * h * t * (1 - t); bewegt = t < 1 ? 1 : 0;
  }
  return [x, y, bewegt];
}

/* Gesicht eines Dings: g ist der Abstand der Augen. Blick bx, by von -1 bis 1, zu 0 bis 1, brau von -1 (Sorge) bis 1 (streng) */
function gesicht(x, y, g, { bx = 0, by = 0, zu = 0, brau = null, mund = "froh", w = 0 } = {}) {
  const X = x + bx * g * 0.22, Y = y + by * g * 0.18, ry = Math.max(0.17 * g * (1 - zu), 1.5), b = w || Math.max(g * 0.085, 4);
  let s = [-1, 1].map(q => zu > 0.85 ? strich(`M${r1(X + q * g / 2 - g * 0.13)},${r1(Y)}h${r1(g * 0.26)}`, b) : `<ellipse cx="${r1(X + q * g / 2)}" cy="${r1(Y)}" rx="${r1(g * 0.12)}" ry="${r1(ry)}"/>`).join("");
  if (brau !== null) s += [-1, 1].map(q => strich(`M${r1(X + q * g * 0.72)},${r1(Y - g * (0.36 + 0.1 * brau))}L${r1(X + q * g * 0.3)},${r1(Y - g * (0.36 - 0.1 * brau))}`, b)).join("");
  const mx = x + bx * g * 0.3, my = Y + g * 0.46, m = (d, f = "none") => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${r1(b)}" stroke-linejoin="round"/>`, P = (a, c) => `${r1(mx + a * g)},${r1(my + c * g)}`;
  return s + ({ froh: () => m(`M${P(-.26, -.04)}Q${P(0, .24)} ${P(.26, -.04)}`), traurig: () => m(`M${P(-.24, .1)}Q${P(0, -.16)} ${P(.24, .1)}`), gerade: () => m(`M${P(-.18, .02)}H${r1(mx + .18 * g)}`),
    lachen: () => m(`M${P(-.28, -.06)}H${r1(mx + .28 * g)}Q${P(.22, .3)} ${P(0, .3)}Q${P(-.22, .3)} ${P(-.28, -.06)}Z`, WEISS), o: () => `<ellipse cx="${r1(mx)}" cy="${r1(my + .04 * g)}" rx="${r1(.1 * g)}" ry="${r1(.14 * g)}"/>`,
    welle: () => m(`M${P(-.26, .04)}q${r1(.065 * g)},${r1(-.12 * g)} ${r1(.13 * g)},0t${r1(.13 * g)},0t${r1(.13 * g)},0t${r1(.13 * g)},0`) })[mund]();
}
/* Zwei Beine eines Dings: Hüften bei x0 und x1 auf Höhe y, Boden bei y + L, Phase a; r ist die Laufrichtung */
function laufbeine(x0, x1, y, L, a, geht, r = 1, w = 13) {
  const bein = (dx, p) => {
    const kx = dx + geht * 0.42 * L * Math.sin(p), ky = y + L * (1 - geht * 0.3 * Math.max(0, Math.cos(p)));
    return `M${r1(dx)},${r1(y - 4)}L${r1((dx + kx) / 2 + geht * 10 * r)},${r1((y + ky) / 2)}L${r1(kx)},${r1(ky)}h${24 * r}`;
  };
  return strich(bein(x0, a) + bein(x1, a + Math.PI), w, ' stroke-linejoin="round" stroke-linecap="round"');
}
/* Arm eines Dings mit rundem Handende */
const greif = (p, w) => { const [x, y] = p[p.length - 1], c = (r, q) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${q}"/>`; return zug(p, w + 12, INK) + c(w * .78 + 6, INK) + zug(p, w, WEISS) + c(w * .78, WEISS); };
/* Ebene, die nach rechts vorn zeigt: Ursprung oben links bei (r, l, z), Einheit wie z */
const ebene = (r, l, z, s) => { const [x, y] = ipw(r, l, z, s); return `matrix(${(0.894 * s).toFixed(3)} ${(-0.447 * s).toFixed(3)} 0 ${s} ${r1(x)} ${r1(y)})`; };
const frei = svg => svg.querySelectorAll("g[clip-path$='-frei)']").forEach(g => g.removeAttribute("clip-path"));
/* Strahlen um eine Stelle, von w0 bis w1 (rad) */
const strahlen = (x, y, r0, r2, zahl, w0 = 0, w1 = PI2, w = 8) => strich([...Array(zahl)].map((_, i) => { const a = w0 + (w1 - w0) * i / (Math.abs(w1 - w0 - PI2) < 1e-6 ? zahl : zahl - 1); return `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + r2 * Math.cos(a))},${r1(y + r2 * Math.sin(a))}`; }).join(""), w);
/* Maus-, Browser- und Seitenrahmen */
const fenster = (x, y, b, h, k = 56) => `<rect x="${r1(x + 14)}" y="${r1(y + 14)}" width="${r1(b)}" height="${r1(h)}"/>${rechteck(x, y, b, h, WEISS, 7)}${strich(`M${r1(x)},${r1(y + k)}h${r1(b)}M${r1(x + 22)},${r1(y + k * 0.36)}h${r1(b - k - 44)}M${r1(x + 22)},${r1(y + k * 0.64)}h${r1(b - k - 44)}`, 5)}${rechteck(x + b - k * 0.8, y + k * 0.2, k * 0.6, k * 0.6, WEISS, 5)}${kreuz(x + b - k * 0.5, y + k * 0.5, k * 0.3, 5)}`;
const feder = (f, ab, n = 14, h = 1) => f < ab ? 0 : h * Math.exp(-(f - ab) / (n / 2.5)) * Math.sin((f - ab) * PI2 / n * 1.6);
const stufe = (l, f, ab, je = 2) => Math.min(Math.max((f - ab) / je, 0), l - 1);

/* Der Prototyp aus Paket 14: Kasten mit Schirm, teile = wie viele der sechs Stücke schon stehen */
function prototyp(R, L, Z, g, s, raster, teile, hub, schirm, inhalt) {
  const k = (r, l, z, a, b, h, i) => i < teile ? kasten(R + r * g, L + l * g, Z + z * g + (i === teile - 1 ? hub : 0), a * g, b * g, h * g, s, raster, WEISS, WEISS, 5) : "";
  let o = k(0, 0, 0, 1.25, 1.35, 5, 0) + k(0.2, 0.12, 5, 0.85, 1.1, 30, 1) + k(0.35, 0.35, 35, 0.5, 0.55, 8, 2);
  if (teile > 3) { const h = teile === 4 ? hub : 0, a = ipw(R + .6 * g, L + .62 * g, Z + 43 * g + h, s), b = ipw(R + .6 * g, L + .62 * g, Z + 60 * g + h, s); o += strich(`M${ecken([a])}L${ecken([b])}`, 7) + `<circle cx="${r1(b[0])}" cy="${r1(b[1])}" r="${r1(3 * g * s)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; }
  if (teile > 4) o += `<g transform="${ebene(R + 1.05 * g, L + 1.22 * g, Z + 35 * g + (teile === 5 ? hub : 0), s)}"><rect x="${3.2 * g}" y="${3.5 * g}" width="${23 * g}" height="${19 * g}" fill="${schirm}" stroke="${INK}" stroke-width="1.5"/><path d="M${3.4 * g},${26.5 * g}h${9 * g}M${20 * g},${26.5 * g}h${6 * g}" stroke="${INK}" stroke-width="1.6"/>${inhalt ? `<g transform="translate(${14.7 * g} ${13 * g}) scale(${g / 10})">${inhalt}</g>` : ""}</g>`;
  return o;
}

const SCHUH = "M-9,-30C-14,-16 -12,-2 -7,4L8,4C13,-6 13,-20 8,-30C4,-36 -5,-36 -9,-30ZM-7,11L8,11C11,24 9,32 0,33C-9,32 -9,22 -7,11Z";
/* Blatt mit Eselsohr, Mitte unten bei (0, 0) */
const datei = (b, h, inhalt = "", fill = WEISS, e = 40) => { const d = `M${-b / 2},${-h}H${b / 2 - e}L${b / 2},${-h + e}V0H${-b / 2}Z`; return `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${b / 2 - e},${-h}V${-h + e}H${b / 2}Z" fill="url(#%r)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>${inhalt}`; };
const frage = (x, y, g) => `<path d="M${r1(x - .28 * g)},${r1(y - .22 * g)}C${r1(x - .28 * g)},${r1(y - .62 * g)} ${r1(x + .32 * g)},${r1(y - .6 * g)} ${r1(x + .28 * g)},${r1(y - .2 * g)}C${r1(x + .24 * g)},${r1(y + .04 * g)} ${r1(x)},${r1(y)} ${r1(x)},${r1(y + .2 * g)}" fill="none" stroke="${INK}" stroke-width="${r1(.16 * g)}"/><rect x="${r1(x - .09 * g)}" y="${r1(y + .32 * g)}" width="${r1(.18 * g)}" height="${r1(.18 * g)}"/>`;
/* Standfläche statt Linie: hinten bei y, vorn 110 tiefer */
const FLUR = y => NATUR.platte(30, 1890, y + 68, { tiefe: 110 });
/* Punktraster über dem ganzen Bild außer in einer Fläche */
const DUNKEL = id => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.7"/><circle cx="6" cy="6" r="1.7"/></pattern>`;

const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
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

/* ---- 276 Wand der Hinweise ------------------------------------------------ */
const wand = {
  n: 282,
  baue(svg) {
    const i = (d, w = 6, mehr = "") => strich(d, w, ' stroke-linejoin="round"') + mehr;
    const bilder = [
      i("M-34,4L0,-28L34,4M-24,-4V32H24V-4M-6,32V12H8V32"), i("M-32,-22H32V30H-32ZM-32,-6H32M-16,-32v16M16,-32v16", 6, `<rect x="4" y="6" width="14" height="12"/>`),
      `<path d="${SCHUH}" transform="translate(-14 0) rotate(-12)"/><path d="${SCHUH}" transform="translate(18 0) rotate(8)"/>`, i("M-38,0Q0,-38 38,0Q0,38 -38,0Z", 6, `<circle r="12"/>`),
      i("M-14,0H38V14M22,0V12", 7, `<circle cx="-24" r="14" fill="none" stroke="${INK}" stroke-width="7"/>`), i("M-18,-34H18V34H-18ZM-6,24H6"), i("M-34,30V-30M-34,30H36M-18,18V0M0,18V-14M18,18V-26", 7), i("M-36,-24H36V26H-36ZM-36,-24L0,6L36,-24"),
      i("M-26,-16H16V26H-26ZM16,-6H32V14H16M-14,-34v10M4,-34v10"), i("M0,34C-30,0 -26,-32 0,-32S30,0 0,34Z", 6, `<circle cy="-8" r="9" fill="none" stroke="${INK}" stroke-width="6"/>`)];
    this.o = [[390, 190, -5], [660, 170, 4], [1270, 172, -4], [1540, 200, 6], [340, 420, 3], [1580, 440, -6], [450, 630, -4], [1470, 636, 5], [1240, 500, 3], [680, 480, -5]];
    this.stift = this.o.map(([x, y, w]) => [x + 52 * Math.sin(w * Math.PI / 180), y - 52]);
    svg.innerHTML = `<defs>${RASTER("p31w-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${NATUR.platte(30, 1890, 1036, { tiefe: 172, dicke: 14 })}<rect x="224" y="74" width="1500" height="690"/>${rechteck(210, 60, 1500, 690, WEISS, 9)}${rechteck(232, 82, 1456, 646, PAPIER, 6)}
      ${this.o.map(([x, y, w], j) => `<g transform="translate(${x} ${y}) rotate(${w})"><rect x="-72" y="-60" width="156" height="132"/>${rechteck(-78, -66, 156, 132, WEISS, 5)}<g transform="translate(0 8)">${bilder[j]}</g></g>`).join("")}<g></g><g></g><g></g><g></g>`;
    [this.karte, this.faden, this.nadeln, this.fig] = [...svg.children].filter(q => q.tagName === "g").slice(-4);
    this.paare = [[0, 5], [5, 1], [1, 6], [6, 3], [3, 4], [4, 2], [2, 7], [7, 9], [9, 8], [8, 0]];
  },
  zeige(f) {
    const M = [960, 330], T = this.stift, ein = weg(f, 260, 14), dazu = [];
    let d = "";
    this.paare.forEach(([a, b], i) => {
      const ab = 14 + 9 * i, u = weg(f, ab, 9) - 0; if (u <= 0) return;
      const zieht = weg(f, 128 + 2.5 * i, 12), A = T[a], Z = [mische(T[b][0], M[0], zieht), mische(T[b][1], M[1] - 92, zieht)];
      const r = u * (1 - ein), e = [mische(A[0], Z[0], r), mische(A[1], Z[1], r)], w = feder(f, ab + 9, 12, 14) + feder(f, 140 + 2.5 * i, 12, 26) + 16 * (1 - zieht);
      d += `M${ecken([A])}Q${r1((A[0] + e[0]) / 2)},${r1((A[1] + e[1]) / 2 + w)} ${ecken([e])}`; dazu.push(b);
    });
    setze(this.faden, d ? strich(d, 6) : "");
    // die mittlere Karte: ein Fragezeichen, dann das Bild der Figur selbst
    const wend = weg(f, 166, 14) - weg(f, 262, 12), c = Math.cos(wend * Math.PI), bild = c < 0, ruck = feder(f, 156, 12, 6), gr = 1 + .25 * weg(f, 160, 12) - .25 * weg(f, 262, 12);
    const klein = f >= 206 && f < 252, S = `<g transform="translate(0 0)">${mal({ wer: "", g: 3.3, x: 0, y: 0, blick: 0, strich: 9, beine: steh(0, 0, 0, 3.3), arme: this.arme(0, klein ? weich(f, 206, 8) - weich(f, 244, 8) : 0), ...(klein ? { augen: "gross", brauen: "hoch", mund: "o" } : { mund: "laecheln" }) })}</g>`;
    setze(this.karte, `<g transform="translate(${M[0]} ${M[1]}) rotate(${r1(ruck)}) scale(${(gr * Math.max(Math.abs(c), .02)).toFixed(3)} ${gr})"><rect x="-88" y="-98" width="196" height="216"/>${rechteck(-98, -108, 196, 216, WEISS, 6)}${bild ? rechteck(-82, -92, 164, 164, PAPIER, 5) + `<g transform="translate(0 66) scale(.42)">${S}</g>` : frage(0, 4, 104)}</g>`);
    setze(this.nadeln, T.map(([x, y], j) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="9"/>`).join("") + `<circle cx="${M[0]}" cy="${r1(M[1] - 92 * gr)}" r="17" fill="${GRUEN}" stroke="${INK}" stroke-width="6"/>` + (f >= 150 && f < 162 ? strahlen(M[0], M[1] - 4, 150, 196, 10, 0, PI2, 9) : ""));
    // die Figur zeigt auf die Karte, zu der gerade ein Faden läuft; dann dreht sie sich um
    if (!this.wer) this.wer = person({ wer: "", g: 3.3, x: 960, y: 1000, blick: 180, saat: 7, wege: [{ ab: 186, dreh: 0, n: 18 }, { ab: 254, dreh: 180, n: 18 }] });
    const q = this.wer(f), nr = Math.min(Math.max(Math.floor((f - 14) / 18), 0), 4);
    if (f >= 10 && f < 108) {
      const u = weich(f, 14 + 18 * nr, 7) - weich(f, 14 + 18 * nr + 11, 7), s = MENSCH.stelle({ ...q, arme: [{}, {}] }), z = T[this.paare[Math.min(2 * nr + 1, 9)][1]], i = Math.abs(s.schulter[0][0] - z[0]) < Math.abs(s.schulter[1][0] - z[0]) ? 0 : 1;
      const w = Math.atan2(z[1] - s.schulter[i][1], z[0] - s.schulter[i][0]), L = 37 * 3.3, frei = [{}, {}], hin = [{}, {}]; hin[i] = { zu: [s.schulter[i][0] + L * Math.cos(w), s.schulter[i][1] + L * Math.sin(w)], hand: "zeigen" };
      q.arme = MENSCH.misch({ ...q, arme: frei }, { ...q, arme: hin }, u).arme;
    } else if (f >= 206 && f < 254) { q.arme = this.arme(0, weich(f, 206, 8) - weich(f, 244, 8)); Object.assign(q, { augen: "gross", brauen: "hoch", mund: "o" }); q.huefte = [0, 3 * (weich(f, 204, 4) - weich(f, 208, 8))]; }
    setze(this.fig, mal(q));
  },
  arme: (_, u) => [0, 1].map(() => ({ winkel: [mische(6, 34, u), mische(10, 128, u)], hand: u > .4 ? "offen" : "locker" }))
};

/* ---- 277 Umriss am Boden --------------------------------------------------- */
const umriss = {
  n: 338,
  baue(svg) {
    const s = this.s = 3.6;
    svg.innerHTML = `<defs>${RASTER("p31u-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(850 220)">${kasten(0, 0, -12, 17, 6, 12, s, "url(#p31u-r)", WEISS, WEISS, 5)}</g>`;
    const w = this.w = svg.lastElementChild;
    // Umriss des Prototyps, flach auf den Boden gelegt: Antenne, Aufsatz, Kasten, Sockel
    const p = [[-.12, -2.15], [.12, -2.15], [.12, -1.65], [.5, -1.65], [.5, -1.2], [1.05, -1.2], [1.05, .55], [1.4, .55], [1.4, 1.12], [-1.4, 1.12], [-1.4, .55], [-1.05, .55], [-1.05, -1.2], [-.5, -1.2], [-.5, -1.65], [-.12, -1.65]];
    this.U = p.map(([x, y]) => [3.9 + y * .82 + x * .82, 2.9 + y * .82 - x * .82]); // quer über den Boden, im Bild aufrecht
    this.lang = 0; const P = this.U.map(q => ipw(...q, 0, s)); this.P = [...P, P[0]];
    for (let i = 1; i < this.P.length; i++) this.lang += Math.hypot(this.P[i][0] - this.P[i - 1][0], this.P[i][1] - this.P[i - 1][1]);
    this.g = [0, 1, 2, 3, 4, 5].map(() => neu(w, ""));
  },
  zeige(f) {
    const s = this.s, [boden, kabel, proj, zeug, fig, vorn] = this.g, AUS = 52, KIPPT = 78, WEG = 100, NEU = 300;
    const R = 3.3, L = 2.2, G = 1.35;
    // Umriss: ein Klebeband fährt die Form ab
    const u = weg(f, 104, 6) * anteil(f, 106, 44), len = this.lang; let ort = this.P[0], rest = u * len;
    for (let i = 1; i < this.P.length; i++) { const l = Math.hypot(this.P[i][0] - this.P[i - 1][0], this.P[i][1] - this.P[i - 1][1]); if (rest <= l) { const v = rest / l; ort = [mische(this.P[i - 1][0], this.P[i][0], v), mische(this.P[i - 1][1], this.P[i][1], v)]; break; } rest -= l; ort = this.P[i]; }
    const zu = u >= 1, d = "M" + this.P.slice(0, -1).map(q => ecken([q])).join("L") + (zu ? "Z" : `L${ecken([this.P[0]])}`), strichel = zu ? "" : ` stroke-dasharray="${r1(u * len)} 99999"`, da = u > 0 && f < NEU + 10;
    setze(boden, da ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="21" stroke-linejoin="miter"${strichel}/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="12" stroke-linejoin="miter"${strichel}/>` + (u < 1 ? `<ellipse cx="${r1(ort[0])}" cy="${r1(ort[1] - 14)}" rx="26" ry="30" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><ellipse cx="${r1(ort[0])}" cy="${r1(ort[1] - 14)}" rx="9" ry="11"/>` : "") : "");
    // Förderung: eine Säule mit Münzschlitz, das Kabel führt zum Projekt
    const ab = f >= AUS && f < NEU + 6, S0 = [.5, 4.9], e = ipw(3.3, 3.95, 4, s), sl = ipw(S0[0] + .9, S0[1] + .4, 6, s), zr = weg(f, AUS, 16) * (f < NEU + 6 ? 1 : 0), peitsch = ab ? feder(f, AUS, 20, 46) : 0;
    const E = [mische(e[0], sl[0] + 120, zr), mische(e[1], sl[1] + 66, zr) - Math.abs(peitsch)];
    const m1 = [mische((sl[0] + E[0]) / 2, sl[0] + 40, zr), (sl[1] + E[1]) / 2 + 56];
    setze(kabel, kasten(...S0, 0, .9, .9, 46, s, "url(#p31u-r)", WEISS, WEISS, 5) + `<g transform="${ebene(S0[0] + .9, S0[1] + .9, 42, s)}"><circle cx="12" cy="13" r="7.5" fill="${WEISS}" stroke="${INK}" stroke-width="1.6"/><path d="M12,8v10M6,27h12" stroke="${INK}" stroke-width="2"/></g>` + strich(`M${ecken([sl])}Q${ecken([m1])} ${ecken([E])}`, 5) + `<g transform="translate(${ecken([E]).replace(",", " ")}) rotate(${ab ? r1(20 - peitsch) : -26})">${rechteck(-8, -13, 30, 26, WEISS, 5)}${strich("M22,-6h14M22,6h14", 5)}</g>` + (f >= AUS && f < AUS + 9 ? strahlen(e[0], e[1], 24, 66, 7, 0, PI2 * .86, 5) : ""));
    // das Projekt: läuft, geht aus, kippt um und ist weg; am Ende fällt ein neues genau auf den Umriss
    const neuU = anteil(f, NEU, 9), fall = f >= NEU ? 230 * (1 - neuU * neuU) + 8 * Math.abs(feder(f, NEU + 9, 9)) : 0, sicht = f < WEG || f >= NEU, an = f < AUS || f >= NEU + 9;
    const hopp = an && f < AUS ? 5 * Math.abs(Math.sin(f * Math.PI / 13)) : 0, kipp = f >= KIPPT && f < WEG ? Math.pow((f - KIPPT) / (WEG - KIPPT), 2.2) : 0;
    const o = an ? { mund: "lachen", zu: f % 40 > 35 ? 1 : 0 } : f >= NEU ? { mund: "o" } : f < AUS + 12 ? { mund: "o", brau: -1 } : { mund: "traurig", brau: -1, zu: .5 };
    const fuss = ipw(R + 1.6, L + .9, 0, s);
    setze(proj, sicht ? `<g transform="translate(${ecken([fuss]).replace(",", " ")}) rotate(${r1(kipp * 78)}) scale(1 ${(1 - .62 * kipp).toFixed(3)}) translate(${ecken([[-fuss[0], -fuss[1]]]).replace(",", " ")})">${prototyp(R, L, hopp + fall, G, s, "url(#p31u-r)", 5, 0, an ? GRUEN : WEISS, gesicht(0, -26, 105, o))}</g>` : f < WEG + 9 ? (() => { const c = ipw(4.9, 2.2, 0, s); return strahlen(c[0], c[1] - 30, 110 + 6 * (f - WEG), 170 + 9 * (f - WEG), 11, 0, PI2 * .92, 5); })() : "");
    // Zelte für die Spuren, dazu ein Band zwischen zwei Pfosten
    const zelt = (r, l, t) => { const v = weg(f, t, 7), bl = f >= NEU + 9 ? f - NEU - 9 : 0; if (v <= 0 || bl > 14) return ""; const h = 17 * v, a = ipw(r, l + .5, 0, s), b = ipw(r + .5, l + .5, 0, s), c = ipw(r + .5, l, 0, s), t1 = ipw(r + .25, l + .5, h, s), t2 = ipw(r + .25, l, h, s); return `<g transform="translate(${r1((r - 4) * 22 * bl)} ${r1(-26 * bl + 2.2 * bl * bl)}) rotate(${bl * 18} ${ecken([t1]).replace(",", " ")})"><polygon points="${ecken([a, b, t1])}" fill="url(#p31u-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><polygon points="${ecken([b, c, t2, t1])}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`; };
    setze(zeug, zelt(3.1, .5, 164) + zelt(5.6, 4.2, 172) + zelt(3.3, 4.6, 180));
    // Ermittlung mit Hut: kommt von rechts vorn über die Platte, dreht sich zum Umriss, prüft mit der Lupe, denkt nach, zuckt die Schultern
    const M = 3.2, AN = 104, platz = ipw(7.0, 1.5, 0, s), weg_ = { von: ipw(15.4, 1.5, 0, s), bis: platz, ab: AN, g: M, takt: 7, schritt: 24, blick: 225 }, DA = AN + gangdauer(Math.hypot(weg_.von[0] - platz[0], weg_.von[1] - platz[1]), { g: M, takt: 7, schritt: 24 });
    if (f < AN) { setze(fig, ""); setze(vorn, ""); return; }
    if (!this.wer) this.wer = person({ wer: "fedora", g: M, x: platz[0], y: platz[1], blick: 225, saat: 4, wege: [{ ab: DA, dreh: 315, n: 14 }] });
    const L1 = DA + 14, L2 = L1 + 42, D2 = L2 + 34; let p = f < DA ? { ...this.wer(DA - 1), ...MENSCH.gang(f, weg_) } : this.wer(f);
    const K = MENSCH.stelle(p).kopf, prueft = weich(f, L1, 14) * (1 - weich(f, L2, 11)), denkt = weich(f, L2 + 11, 10) * (1 - weich(f, D2, 9)), zuckt = weich(f, D2 + 2, 10) * (1 - weich(f, NEU + 10, 10)), freut = weich(f, NEU + 12, 9);
    // Lupe: der Stiel sitzt in der nahen Hand, das Glas vor dem Auge; darin ist das Auge groß
    let glas = null;
    if (prueft > 0) { const b = MENSCH.misch(p, { ...p, lehne: 13, kopf: { neig: 9 }, brauen: "skeptisch", mund: "klein", seh: [-.3, .8] }, prueft), k = MENSCH.stelle({ ...b, arme: [{}, {}] }).kopf, wo = [k[0] - 11 * M, k[1] + 3 * M + 5 * Math.sin((f - L1) * .16)], hand = [wo[0] + 1 * M, wo[1] + 21 * M]; p = { ...b, arme: [b.arme[0], { von: p.arme[1], nach: { zu: hand, hand: "faust", lage: "vorn", haelt: true }, t: prueft }] }; glas = [prueft, k]; }
    if (denkt > 0) p = MENSCH.misch(p, { ...p, brauen: "skeptisch", mund: "schief", kopf: { neig: 4 }, arme: [{ winkel: [26, 74], hand: "locker" }, { zu: [K[0] - 3 * M, K[1] + 14 * M], hand: "locker", lage: "vorn" }] }, denkt);
    if (zuckt > 0) p = MENSCH.misch(p, { ...p, brauen: "hoch", mund: "schief", kopf: { neig: 0, dy: 1.5 }, arme: [{ winkel: [36, 66], hand: "offen" }, { winkel: [36, 66], hand: "offen" }] }, zuckt);
    if (f >= NEU && f < NEU + 20) p = { ...p, augen: "gross", brauen: "hoch", mund: "staunen" };
    if (freut > 0) p = MENSCH.misch(p, { ...p, ...MENSCH.freude(f, { blick: 315 }) }, freut);
    let lupe = ""; if (glas) { const h = MENSCH.stelle(p).haende[1], x = h[0] - 1 * M, y = h[1] - 21 * M; lupe = `<g transform="${lage(x, y)}">${rechteck(-6, 30, 12, 48, WEISS, 4)}<circle r="32" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><circle r="25" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>${glas[0] < .8 ? strich("M-12,-6A14,14 0 0 1 2,-15", 3.5) : f % 70 < 4 ? strich("M-14,2H14", 5) : `<ellipse cx="-3" cy="4" rx="9" ry="13" fill="${INK}"/>`}</g>`; }
    setze(fig, MENSCH.zeichne({ ...p, ding: lupe })); setze(vorn, "");
  }
};

/* ---- 278 Verhörlampe -------------------------------------------------------- */
const verhoer = {
  n: 288,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p31v-r")}${DUNKEL("p31v-d")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${FLUR(930)}<g></g><g></g><g></g><g></g><path fill-rule="evenodd" fill="url(#p31v-d)"/><g></g><g></g>`;
    const g = [...svg.children].filter(q => q.tagName === "g"); [this.alg, this.tisch, this.papier, this.fig, this.lampe, this.blase] = g; this.nacht = svg.querySelector("path[fill-rule]");
    this.tisch.innerHTML = `${strich("M760,730V930M1580,730V930", 16)}<rect x="712" y="702" width="920" height="42"/>${rechteck(700, 690, 920, 42, WEISS, 8)}`;
  },
  zeige(f) {
    // Lampe pendelt; später zieht die Figur sie dicht heran
    const nah = weg(f, 138, 14) - weg(f, 262, 16), a = (5 * Math.sin(f * PI2 / 72) * (1 - nah) + 3 * nah) * Math.PI / 180, l = mische(250, 330, nah), P = [1140, -60], sp = [P[0] + l * Math.sin(a), P[1] + l * Math.cos(a)];
    const di = [Math.sin(a), Math.cos(a)], qu = [di[1], -di[0]], pt = (u, v) => [sp[0] + qu[0] * u + di[0] * v, sp[1] + qu[1] * u + di[1] * v];
    const weit = mische(.66, .46, nah), k0 = pt(-96, 80), k1 = pt(96, 80), z0 = pt(-96 - 1170 * weit, 1250), z1 = pt(96 + 1170 * weit, 1250);
    this.nacht.setAttribute("d", `M0,0H1920V1080H0ZM${ecken([k0])}L${ecken([z0])}L${ecken([z1])}L${ecken([k1])}Z`);
    setze(this.lampe, strich(`M${P[0]},-60L${ecken([sp])}`, 8) + `<polygon points="${ecken([pt(-34, 0), pt(34, 0), pt(104, 78), pt(-104, 78)])}" fill="${WEISS}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><polygon points="${ecken([pt(-34, 0), pt(-12, 0), pt(-52, 78), pt(-104, 78)])}" fill="url(#p31v-r)" stroke="${INK}" stroke-width="5"/><path d="M${ecken([pt(-34, 80)])}Q${ecken([pt(0, 128)])} ${ecken([pt(34, 80)])}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`);
    // der Algorithmus: ein Kasten mit Schirm; er schwitzt, druckt, öffnet am Ende die Klappe
    const auf = weg(f, 170, 14) - weg(f, 246, 12), X = 1250, zit = f > 34 && f < 168 ? 2.4 * Math.sin(f * 1.9) * (1 - nah * .2) : 0, druckt = anteil(f, 64, 62) * (1 - weg(f, 250, 16));
    const o = f < 26 ? { bx: -.6, mund: "gerade" } : f < 64 ? { bx: f % 24 < 12 ? .8 : -.8, by: -.3, mund: "welle", brau: -1 } : f < 128 ? { bx: 0, by: .5, mund: "gerade", brau: 0, zu: f % 22 > 18 ? 1 : 0 } : f < 170 ? { bx: -.8, mund: "welle", brau: -1, zu: f >= 150 && f < 160 ? 1 : 0 } : { mund: "froh" };
    const kiste = `${strich(`M${X - 90},600V930M${X + 110},600V930M${X + 150},400V930`, 14)}<rect x="${X - 150 + 13}" y="330" width="320" height="372"/>${rechteck(X - 160, 318, 320, 372, WEISS, 9)}<rect x="${X + 104}" y="322" width="52" height="364" fill="url(#p31v-r)"/>${strich(`M${X + 102},318V690`, 5)}${[0, 1, 2].map(i => rechteck(X + 116, 350 + 44 * i, 28, 22, f % 36 < 12 * (i + 1) && f % 36 >= 12 * i ? INK : WEISS, 4)).join("")}`;
    const innen = rechteck(X - 136, 346, 218, 236, PAPIER, 6) + (auf > .05 ? (() => {
      const w = weg(f, 186, 34), ast = strich(`M${X - 27},392V424M${X - 57},454H${X - 95}V498M${X + 3},454H${X + 41}V498`, 6), weg2 = f >= 184 ? `<path d="M${X - 27},384V454H${X + 41}V512" fill="none" stroke="${GRUEN}" stroke-width="11" stroke-dasharray="${r1(w * 200)} 999"/>` : "";
      return ast + weg2 + rechteck(X - 51, 360, 48, 30, WEISS, 5) + `<polygon points="${X - 27},422 ${X + 7},454 ${X - 27},486 ${X - 61},454" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>` + rechteck(X - 122, 500, 54, 44, WEISS, 5) + kreuz(X - 95, 522, 22, 6) + rechteck(X + 14, 500, 54, 44, f >= 216 ? GRUEN : WEISS, 5) + (f >= 216 ? haken(X + 41, 521, 30, 8) : "");
    })() : "");
    // Klappe schwingt nach links auf, das Gesicht sitzt darauf
    const c = Math.cos(auf * 2.6), kl = `<g transform="translate(${X - 136} 0) scale(${(Math.abs(c) < .02 ? .02 : c).toFixed(3)} 1)">${rechteck(0, 346, 218, 236, WEISS, 7)}${c > 0 ? gesicht(109, 440, 104, o) : strich("M30,380h150M30,416h110M30,452h140", 8)}</g>`;
    const tropf = f > 40 && f < 168 ? [0, 1, 2].map(j => { const t = ((f - 40) / 26 + j / 3) % 1; return `<path d="M${X + (j - 1) * 150 - (j === 1 ? 60 : 0)},${r1(300 - 40 * Math.sin(t * Math.PI) + 60 * t)}q-10,17 0,22q10,-5 0,-22Z" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`; }).join("") : "";
    setze(this.alg, `<g transform="translate(${r1(zit)} 0)">${kiste}${rechteck(X - 120, 606, 190, 22, INK, 4)}${innen}${kl}</g>${tropf}`);
    // endloser Ausdruck: aus dem Schlitz über den Tisch und auf den Boden
    if (druckt > 0) {
      const weg3 = [[X - 28, 620], [X - 40, 676], [X - 150, 682], [X - 330, 682], [X - 552, 684], [X - 590, 760], [X - 566, 880], [X - 640, 922], [X - 500, 922]]; let L = [], S = 0;
      for (let i = 1; i < weg3.length; i++) { const l = Math.hypot(weg3[i][0] - weg3[i - 1][0], weg3[i][1] - weg3[i - 1][1]); L.push(l); S += l; }
      let r = druckt * S; const p = [weg3[0]]; for (let i = 0; i < L.length && r > 0; i++) { const v = Math.min(r / L[i], 1); p.push([mische(weg3[i][0], weg3[i + 1][0], v), mische(weg3[i][1], weg3[i + 1][1], v)]); r -= L[i]; }
      const y0 = 46, oben = p.map(q => [q[0] + 60, q[1] - (q[1] < 700 && q[0] < X - 60 ? 30 : 0)]); let d = "", li = "";
      for (let i = 1; i < p.length; i++) { const fl = i > 1 && i < 5; const Q = fl ? [p[i - 1], p[i], [p[i][0] + 34, p[i][1] - 34], [p[i - 1][0] + 34, p[i - 1][1] - 34]] : [p[i - 1], p[i], [p[i][0] + 74, p[i][1]], [p[i - 1][0] + 74, p[i - 1][1]]]; d += `<polygon points="${ecken(Q)}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
        const n = Math.floor(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / 22); for (let j = 1; j < n; j++) { const v = j / n, A = [mische(Q[0][0], Q[1][0], v), mische(Q[0][1], Q[1][1], v)], B = [mische(Q[3][0], Q[2][0], v), mische(Q[3][1], Q[2][1], v)]; li += `M${ecken([[mische(A[0], B[0], .15), mische(A[1], B[1], .15)]])}L${ecken([[mische(A[0], B[0], .3 + .55 * zufall(i * 30 + j)), mische(A[1], B[1], .3 + .55 * zufall(i * 30 + j))]])}`; } }
      setze(this.papier, d + strich(li, 5));
    } else setze(this.papier, "");
    // fragende Figur
    const K = "p31-verhoer", red = f % 10 < 5 ? 0 : 1;
    const q = f < 14 ? ["steht", 0] : f < 26 ? ["lehnt", (f - 14) / 2] : f < 64 ? ["redet", red] : f < 74 ? ["lehnt", 5 - (f - 64) / 2] : f < 126 ? ["staunt", 0] : f < 138 ? ["zieht", (f - 126) / 2] : f < 166 ? ["zieht", 5] : f < 176 ? ["zieht", 5 - (f - 166) / 2] : f < 200 ? ["staunt", 0] : f < 212 ? ["lehnt", (f - 200) / 2] : f < 246 ? ["lehnt", 5] : f < 258 ? ["lehnt", 5 - (f - 246) / 2] : ["steht", 0];
    setze(this.fig, figur(K, ...q)); schiebe(this.fig, 520, 975);
    const bl = f >= 28 && f < 62 ? weg(f, 28, 6) : 0;
    setze(this.blase, bl ? `<g transform="translate(668 560) scale(${bl.toFixed(3)})">${blase(70, -150, 92, 74)}${frage(70, -150, 88)}</g>` : f >= 140 && f < 150 ? "" : "");
  }
};

/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
/* ---- 730 Der Kasten im Verhör, Teil 1 bis 3 zu 278 ------------------------
   Dieselbe Lampe. Ein Blatt redet ungefragt; der Kasten schweigt, und drei Blätter sagen aus; der Kasten druckt lange Antworten,
   bis eine Frage kommt, auf die es keine gibt. */
const kastenverhoer = {
  n: 252, varianten: { blatt: "Ein Blatt redet, ohne dass jemand fragt", schweigt: "Der Kasten schweigt, drei Blätter sagen aus", schwitzt: "Lange Antworten, dann ein sehr kurzer Streifen" },
  TEXTE: { ki: "KI", tests: ["5 TEST-", "FRAGEN"], frage: "HONORAR?" },
  baue(svg, v) {
    this.v = v || "blatt"; svg.innerHTML = `<defs>${RASTER("p31w-r")}${DUNKEL("p31w-d")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${FLUR(830)}<g></g><path fill-rule="evenodd" fill="url(#p31w-d)"/><g></g><g></g>`;
    this.nacht = svg.querySelector("path[fill-rule]"); [this.bild, this.lampe, this.vorn] = [...svg.children].filter(q => q.tagName === "g").slice(-3);
  },
  /* schwarzer Kasten, Mitte unten bei (0, 0): zwei helle Augen, ein Schild */
  kasten(b, h, { zu = 0, seh = [0, 0], mund = 0 }) { const hell = (d, w = 6) => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linecap="round"/>`; return rechteck(-b / 2, -h, b, h, INK, 6) + [-1, 1].map(s => zu ? hell(`M${s * b * 0.2 - 20},${-h * 0.74}h40`) : `<rect x="${s * b * 0.2 - 23}" y="${-h * 0.74 - 23}" width="46" height="46" fill="${PAPIER}"/><rect x="${r1(s * b * 0.2 - 11 + 11 * seh[0])}" y="${r1(-h * 0.74 - 11 + 11 * seh[1])}" width="22" height="22"/>`).join("") + hell(mund === "welle" ? `M-38,${-h * 0.53}q10,-13 19,0t19,0t19,0t19,0` : `M-24,${-h * 0.53}h48`) + rechteck(-b * 0.25, -h * 0.4, b * 0.5, 62, WEISS, 0) + wort(this.TEXTE.ki, 0, -h * 0.4 + 31, 46); },
  /* Blatt mit Gesicht, Beinen und Armen; unten Mitte bei (x, y). sitzt: Beine hängen vom Stuhl */
  blatt(f, x, y, { red = 0, sitzt = false, blick = 1, hebt = 0, h = 250, saat = 1 }) {
    const b = 190, zug_ = (d, w = 18) => strich(d, w + 10, ' stroke-linecap="round" stroke-linejoin="round"') + strich(d, w, ' stroke-linecap="round" stroke-linejoin="round"').replace(INK, WEISS), schuh = (a, c) => `<path d="M${r1(a - 20)},${r1(c)}v-12q2,-15 22,-14q30,3 32,20v6Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`, u = sitzt ? y : y - 62, bau = 7 * Math.sin(f * 0.16) * (sitzt ? 1 : 0);
    const beine = [-1, 1].map(s => sitzt ? zug_(`M${x + s * 34},${u - 8}L${r1(x + s * 40 + 26)},${u - 2}L${r1(x + s * 40 + 30 + s * bau)},${u + 86}`) + schuh(x + s * 40 + 32 + s * bau, u + 108) : zug_(`M${x + s * 34},${u - 6}V${y - 16}`) + schuh(x + s * 34 + 4, y)).join("");
    const arm = s => { const a = [x + s * (b / 2 - 4), u - h * 0.42], v = s > 0 ? Math.max(hebt, 0) : Math.max(hebt * 0.35, 0), e = [x + s * (b / 2 + 34 + 34 * v), u - h * 0.42 + 78 - 190 * v + 9 * Math.sin(f * 0.5) * red]; return zug_(`M${r1(a[0])},${r1(a[1])}Q${r1(a[0] + s * 48)},${r1(a[1] + 34)} ${r1(e[0])},${r1(e[1])}`, 14) + `<circle cx="${r1(e[0])}" cy="${r1(e[1])}" r="15" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; };
    const lid = MENSCH.lid(f, saat) > 0.5, my = u - h * 0.72, auf = red ? 7 + 9 * Math.abs(Math.sin(f * 0.62 + saat)) : 0;
    return beine + rechteck(x - b / 2, u - h, b, h, WEISS, 6) + strich(`M${x - 62},${u - 96}h124M${x - 62},${u - 68}h100M${x - 62},${u - 40}h116`, 6) + [-1, 1].map(s => lid ? strich(`M${x + 10 * blick + s * 30 - 10},${my}h20`, 5) : `<ellipse cx="${x + 10 * blick + s * 30}" cy="${my}" rx="8" ry="12"/>`).join("") + (auf ? `<ellipse cx="${x + 10 * blick}" cy="${my + 42}" rx="19" ry="${r1(auf)}"/>` : strich(`M${x + 10 * blick - 18},${my + 40}h36`, 6)) + arm(-1) + arm(1);
  },
  /* Sprechblase voller Zeilen, die Zeilen wachsen */
  rede(x, y, a, b, k, u, zeilen = 4) { if (k < 0.02) return ""; let d = ""; for (let i = 0; i < zeilen; i++) { const v = Math.min(Math.max(u * zeilen - i, 0), 1), w = a * 1.15 * (i === zeilen - 1 ? 0.55 : 0.8 + 0.2 * zufall(i + x)); if (v > 0) d += `M${-a * 0.58},${r1(-b * 0.5 + i * b * 1 / (zeilen - 1))}h${r1(w * v)}`; } return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${k.toFixed(3)})">${blase(0, 0, 1, 1).slice(0, 0)}<path d="M${-a * 0.2},${b * 0.6}L${-a * 0.55},${b + 62}L${a * 0.18},${b * 0.8}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><ellipse rx="${a}" ry="${b}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><path d="M${-a * 0.17},${b * 0.66}L${-a * 0.46},${b + 40}L${a * 0.14},${b * 0.7}Z" fill="${WEISS}"/>${strich(d, 7)}</g>`; },
  zeige(f) {
    const v = this.v, LX = { blatt: 860, schweigt: 520, schwitzt: 1330 }[v], a = 3.6 * Math.sin(f * PI2 / 84) * Math.PI / 180, P = [LX, -60], l = 200, sp = [P[0] + l * Math.sin(a), P[1] + l * Math.cos(a)], di = [Math.sin(a), Math.cos(a)], qu = [di[1], -di[0]], pt = (u, w) => [sp[0] + qu[0] * u + di[0] * w, sp[1] + qu[1] * u + di[1] * w], weit = { blatt: 0.62, schweigt: 1.15, schwitzt: 0.98 }[v];
    this.nacht.setAttribute("d", `M0,0H1920V1080H0ZM${ecken([pt(-96, 80)])}L${ecken([pt(-96 - 1100 * weit, 1200)])}L${ecken([pt(96 + 1100 * weit, 1200)])}L${ecken([pt(96, 80)])}Z`);
    setze(this.lampe, strich(`M${P[0]},-60L${ecken([sp])}`, 8) + `<polygon points="${ecken([pt(-34, 0), pt(34, 0), pt(104, 78), pt(-104, 78)])}" fill="${WEISS}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M${ecken([pt(-34, 80)])}Q${ecken([pt(0, 128)])} ${ecken([pt(34, 80)])}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`);
    const auf = (ab, n = 9) => { const u = anteil(f, ab, n); return u <= 0 ? 0 : u >= 1 ? 1 : haus(u) + 0.09 * Math.sin(Math.PI * u); }, S = 878; let s = "", o = "";
    if (v === "blatt") {
      // Das Blatt sitzt allein da und redet; die Blasen drängen sich
      const X = 860, pause = f > 206; s = strich(`M${X - 92},${S - 150}V${S}M${X + 92},${S - 150}V${S}M${X - 92},${S - 150}V${S - 420}M${X + 92},${S - 150}V${S - 420}`, 13) + rechteck(X - 104, S - 420, 208, 56, WEISS, 6) + rechteck(X - 116, S - 166, 232, 24, WEISS, 6) + this.blatt(f, X, S - 166, { red: f > 12 && !pause ? 1 : 0, sitzt: true, hebt: pause ? 0 : weich(f, 60, 14), blick: f % 80 > 40 && !pause ? -1 : 1 });
      const B = [[1190, 420, 170, 104, 10], [480, 380, 160, 98, 48], [1530, 560, 160, 96, 82], [250, 610, 150, 92, 112], [1500, 250, 176, 104, 138], [700, 210, 0, 0, 999]]; B.forEach(([x, y, p, q, ab]) => { if (p) o += x > X ? this.rede(x, y, p, q, auf(ab), anteil(f, ab + 6, 34)) : `<g transform="translate(${2 * x} 0) scale(-1 1)">${this.rede(x, y, p, q, auf(ab), anteil(f, ab + 6, 34))}</g>`; });
    } else if (v === "schweigt") {
      // Der Kasten sitzt im Licht und sagt nichts, drei Blätter treten vor und sagen aus
      const X = 520, ZU = 0, AB = [34, 98, 162], O = [980, 1290, 1600]; s = strich(`M${X - 92},${S - 150}V${S}M${X + 92},${S - 150}V${S}`, 13) + rechteck(X - 128, S - 170, 256, 26, WEISS, 6) + `<g transform="translate(${X} ${S - 170})">${this.kasten(250, 330, { zu: f % 58 > 53 || f > 214 ? 1 : 0, seh: [f < 30 ? -0.6 + 1.2 * weich(f, 10, 10) : 0.9, f > 60 ? 0.2 : 0] })}</g>`;
      O.forEach((x, i) => { const n = AB[i], redet = f > n + 4 && f < n + 56, vor = 30 * (weich(f, n - 8, 10) - weich(f, n + 58, 12)), tritt = f > n - 8 && f < n + 2 || f > n + 58 && f < n + 70 ? 8 * Math.abs(Math.sin(f * 0.6)) : 0; s += this.blatt(f, x, S + vor - tritt, { red: redet ? 1 : 0, blick: -1, hebt: weich(f, n, 10) - weich(f, n + 54, 10), h: 230 + 18 * (i % 2), saat: i + 3 }); o += `<g transform="translate(${2 * (x + 4)} 0) scale(-1 1)">${this.rede(x, 330 + 24 * (i % 2), 138, 96, auf(n), anteil(f, n + 6, 40), 3)}</g>`; if (f > n + 50) o += `<g transform="translate(${x + 86} ${254 + 24 * (i % 2)}) scale(${auf(n + 50).toFixed(3)})">` + (i === 2 ? rechteck(-30, -30, 60, 60, GRUEN, 5) + haken(0, 0, 40, 9) : rechteck(-30, -30, 60, 60, WEISS, 5) + haken(0, 0, 40, 9)) + "</g>"; });
    } else {
      // Tisch, Zettel, Kasten; der lange Streifen läuft über die Kante und fällt ab, dann kommt der kurze
      const X = 1330, T = S - 190, FR = 118, RISS = FR + 26, KURZ = RISS + 22, zit = f > 16 && f < FR ? 2.6 * Math.sin(f * 1.9) : 0, starr = f >= FR + 6;
      s = strich(`M930,${T + 20}V${S}M1690,${T + 20}V${S}`, 14) + rechteck(880, T, 860, 30, WEISS, 7) + `<g transform="translate(${X + zit} ${T})">${this.kasten(300, 340, { zu: !starr && f % 40 > 35 ? 1 : 0, seh: starr ? [-0.9, 0] : [0.7 * Math.sin(f * 0.13), 0.3], mund: starr ? "" : "welle" })}${rechteck(-112, -58, 224, 18, WEISS, 4)}</g>`;
      // Zettel als Aufsteller auf dem Tisch
      s += vieleckP([[1548, T], [1566, T - 128], [1722, T - 128], [1740, T]], WEISS, 5) + wort(this.TEXTE.tests[0], 1644, T - 84, 34) + wort(this.TEXTE.tests[1], 1644, T - 40, 34);
      const lang = (f < RISS ? 60 + 9.2 * Math.max(f - 8, 0) : 60 + 9.2 * (RISS - 8)), faellt = f > RISS ? ((f - RISS) / 9) ** 2 * 60 : 0, bahn = q => { const k = X - 70 - q; if (k > 862) return [k, T - 34 + 26 * Math.min(q / 60, 1)]; const r = 862 - k; return [862 - 26 * Math.sin(Math.min(r / 60, 1.57)), T - 8 + r - 0]; };
      const streifen = (von, bis) => { const L = []; for (let q = von; q <= bis; q += 14) L.push(bahn(q)); if (L.length < 2) return ""; let d = "", li = ""; const oben = L.map(([x, y]) => [x + 22, y - 34]); d = `<polygon points="${ecken([...L, ...oben.reverse()])}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; for (let i = 1; i < L.length - 1; i += 2) { const p = L[i], w = 0.35 + 0.45 * zufall(Math.round((bis - von) / 14) - i + 7); li += `M${r1(p[0] + 4)},${r1(p[1] - 7)}l${r1(17 * w)},${r1(-26 * w)}`; } return d + strich(li, 4); };
      if (faellt < 900) s += `<g transform="translate(${r1(-faellt * 0.35)} ${r1(faellt)})">${streifen(f > RISS ? 30 : 0, Math.min(lang, 640))}</g>`;
      if (f > KURZ) { const u = weich(f, KURZ, 26); s += streifen(0, 28 + 76 * u) ; }
      // Schweiß
      if (f > 16 && f < FR + 10) s += [0, 1, 2].map(j => { const t = ((f - 16) / 26 + j / 3) % 1; return `<path d="M${X + [-190, 40, 186][j]},${r1(T - 330 - 40 * Math.sin(t * Math.PI) + (j === 1 ? -40 : 60 * t))}q-18,30 0,40q18,-10 0,-40Z" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`; }).join("");
      // Die Kursleiterin wartet, dann hält sie das Schild hoch
      const hx = 560, g = 4.6, h = weich(f, FR - 8, 14), zu = [hx + 84, mische(S - 210, S - 390, h)], schild = `<g transform="translate(${r1(zu[0])} ${r1(zu[1])}) rotate(${r1(mische(30, 2, h))})">` + rechteck(-7, -130, 14, 180, WEISS, 5) + `<g transform="scale(${r1(Math.max(Math.abs(1 - 2 * h), 0.06) * 100) / 100} 1)">` + rechteck(-140, -236, 280, 112, h > 0.5 ? GRUEN : WEISS, 6) + (h > 0.5 ? wort(this.TEXTE.frage, 0, -180, 50) : "") + "</g>" + "</g>";
      o += MENSCH.zeichne({ x: hx, y: S, g, wer: "kopftuch", blick: 90, lid: MENSCH.lid(f, 4), arme: [{ zu, hand: "faust" }, { winkel: [10, 30] }], seh: f < FR ? [0.6, 0.4] : [0.8, 0], brauen: f < FR ? "skeptisch" : f > KURZ + 24 ? "hoch" : "keine", mund: f > KURZ + 24 ? "schief" : "ruhig", kopf: { neig: f > KURZ + 24 ? 8 : 0 }, ding: f > 0 ? schild : schild });
    }
    setze(this.bild, s); setze(this.vorn, o);
  }
};
const vieleckP = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;

/* ---- 279 Fußspuren ----------------------------------------------------------- */
const spuren = {
  n: 270,
  baue(svg) {
    const s = this.s = MASS["p31-zimmer"].s, M = MASS["p31-zimmer"].fuss;
    svg.innerHTML = `<defs>${RASTER("p31f-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(0 66)">${szene("p31-zimmer", "p31f")}</g><polygon points="415,181 488,144 488,400 503,407 415,451"/><g></g>`;
    frei(svg); this.riesig = svg.lastChild; this.dunkel = this.riesig.previousSibling;   // hinter der offenen Tür ist es schwarz
    const w = weltIn(svg), [r, l] = M.tuer, [tx, ty] = ipw(r, l, 0, s); this.zu = ding(svg, "tuer");
    this.offen = neu(w, `<g transform="translate(${r1(tx)} ${r1(ty)}) scale(${s / 4})">${TEILE["p31-tuer-offen"].replaceAll("server-raster", "p31f-r")}</g>`, this.zu);
    this.auf = neu(w, "", ding(svg, "tisch"));
    // Bildfläche des Bildschirms wie in Paket 2
    const [a, b, z] = M.schirm, [x, y] = ipw(a, b, z, s), m = [24 * s, -12 * s, 0, 24 * s, x - 15.6 * s, y - 15.8 * s];
    this.log = neu(w, "", null); this.log.setAttribute("transform", `matrix(${m.map(q => q.toFixed(2)).join(" ")})`);
    // Schritte über den Boden bis auf den Tisch
    const weg4 = [[.9, 5.3], [2.4, 5.2], [3.6, 3.9], [4.6, 2.9], [6.2, 2.75], [6.9, 2.3]]; this.t = []; let rest = .3, n = 0;
    for (let i = 1; i < weg4.length; i++) { const A = weg4[i - 1], B = weg4[i], L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L]; while (rest < L) { const q = n % 2 ? .17 : -.17; this.t.push([A[0] + d[0] * rest - d[1] * q, A[1] + d[1] * rest + d[0] * q, 0, Math.atan2(d[1], d[0])]); rest += .5; n++; } rest -= L; }
    this.t.push([6.75, 1.75, 24, -Math.PI / 2], [7.05, 1.62, 24, -Math.PI / 2]);
    this.obenauf = neu(w, "", null);
  },
  zeige(f) {
    const s = this.s, AB = 24, JE = 5.5, n = this.t.length, ENDE = AB + JE * n, auf = f >= 8 && f < 252;
    zeig(this.zu, !auf); zeig(this.offen, auf); zeig(this.dunkel, auf);
    const einer = ([r, l, z, w], i) => { const k = weg(f, AB + JE * i, 4) - weg(f, 214 + 1.6 * i, 5); if (k <= .02) return ""; const [x, y] = ipw(r, l, z, s), g = .0118 * k * s; return `<g transform="matrix(${r1(24)} ${r1(12)} ${r1(-24)} ${r1(12)} ${r1(x)} ${r1(y)}) rotate(${r1(w * 180 / Math.PI + 90)}) scale(${(g).toFixed(4)})"><path d="${SCHUH}"/></g>`; };
    setze(this.auf, this.t.slice(0, -2).map(einer).join("")); setze(this.obenauf, this.t.slice(-2).map((q, i) => einer(q, n - 2 + i)).join(""));
    // jeder Schritt steht sofort im Protokoll
    const zahl = Math.min(Math.max(Math.floor((f - AB) / JE) + 1, 0), n), fertig = f >= ENDE + 4 && f < 236; let g = `<rect x=".03" y=".03" width=".94" height=".86" fill="${fertig ? GRUEN : WEISS}"/>`;
    if (f < 236) for (let i = 0; i < zahl; i++) { const x = .12 + .2 * (i % 4), y = .12 + .15 * Math.floor(i / 4); if (y < .82) g += `<rect x="${x.toFixed(3)}" y="${y.toFixed(3)}" width=".13" height=".07"/>`; }
    setze(this.log, g);
    // vom Tisch aus kommen sie auf den Betrachter zu und werden größer
    const B = [[1330, 640, 1.0], [1270, 690, 1.35], [1300, 752, 1.8], [1180, 800, 2.4], [1180, 890, 3.2], [900, 900, 5.4], [1190, 950, 5.4]];
    setze(this.riesig, B.map(([x, y, k], i) => { const ab = ENDE + 18 + 9 * i - (i === 6 ? 4 : 0), u = weg(f, ab, 4) - weg(f, 226 + 2 * i, 5); return u > .02 ? `<g transform="translate(${x} ${y}) rotate(${i % 2 ? 176 : 188}) scale(${(k * u * (i % 2 ? 1 : -1)).toFixed(3)} ${(k * u * .82).toFixed(3)})"><path d="${SCHUH}" stroke="${PAPIER}" stroke-width="3"/></g>` : ""; }).join(""));
  }
};

/* ---- 280 Gegenüberstellung, zweite Fassung: Schlange, in der jede die letzte sein will (286) ---- */
const reihe = {
  n: 270, varianten: { wand: "An der Wand", schlange: "Schlange" },
  baue(svg, v) {
    this.v = v === "schlange" ? "schlange" : "wand"; const k = this.k = this.v === "wand" ? "p31g" : "p31h";
    let li = ""; if (this.v === "wand") for (let j = 0; j < 8; j++) li += strich(`M0,${190 + 80 * j}H1920`, j % 2 ? 3 : 6);
    svg.innerHTML = `<defs>${RASTER(k + "-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${li}${FLUR(830)}<g></g><g></g>`;
    [this.d, this.fig] = [...svg.children].filter(q => q.tagName === "g");
    this.n = 270;
  },
  blatt(marken, o, ph, geht, gruen, r = 1) {
    const h = 300, b = 210; let m = "";
    for (let i = 0; i < marken; i++) { const x = -70 + 47 * (i % 4), y = -128 + 44 * Math.floor(i / 4), l = i === marken - 1 && gruen; m += (l ? rechteck(x - 18, y - 20, 38, 38, GRUEN, 4) : "") + haken(x, y, 28, 8); }
    return laufbeine(-42, 42, -56, 56, ph, geht, r, 13) + `<g transform="translate(0 -56)">${datei(b, h, strich("M-76,-268h90", 11) + gesicht(0, -212, 72, o) + m).replaceAll("%r", this.k + "-r")}</g>`;
  },
  zeige(f) { this[this.v](f); },
  wand(f) {
    const JE = 17, V = 8, WAHL = 104, N1 = 142, N2 = 170, RAUS = 236, B = 830; let s = "";
    const st = Math.floor((f - V) / JE), eng = weg(f, N1, 12) - weg(f, RAUS, 14), eng2 = weg(f, N2, 12) - weg(f, RAUS, 14);
    const blick = f < WAHL ? null : 0;
    for (let i = 0; i < 7; i++) {
      const spaet = i === 5 ? N1 : N2; if (i > 4 && (f < spaet - 4 || f > RAUS + 30)) continue;
      // zu fünft im Abstand 320, zu siebt rücken sie zusammen
      const g5 = 320 + (i - 0) * 320, g6 = 210 + i * 300, g7 = 195 + (i === 6 ? 0 : i + 1) * 255, x = mische(mische(i === 6 ? -200 : i === 5 ? 2100 : g5, i === 6 ? -200 : g6, eng), i === 6 && eng2 === 0 ? -200 : g7, eng2);
      const dran = i < 5 && st === i && f >= V && f < V + 5 * JE, t = dran ? (f - V - i * JE) / JE : 0, vor = Math.sin(Math.PI * t), laeuft = (f >= N1 && f < N1 + 11) || (f >= N2 && f < N2 + 11) || (f >= RAUS && f < RAUS + 13);
      const gew = f >= WAHL + 10 && f < N1 ? 4 : f >= N1 + 12 && f < N2 ? 5 : f >= N2 + 12 && f < RAUS ? 6 : -1;
      const o = dran ? { mund: "lachen" } : f >= V && f < V + 5 * JE ? { bx: Math.sign(st - i), mund: "gerade" } : f < WAHL ? { mund: "gerade" } : gew === i ? { mund: "lachen", bx: 0 } : gew >= 0 ? { bx: gew === 6 ? -1 : 1, brau: .8, mund: "gerade" } : { bx: i === 6 ? 0 : f < N1 + 14 ? .9 : -.9, mund: "o" };
      s += `<g transform="translate(${r1(x)} ${r1(B + 34 * vor - 26 * Math.abs(Math.sin(t * Math.PI * 2)))}) scale(${(.98 + .13 * vor + (gew === i ? .05 : 0)).toFixed(3)})">${this.blatt(i + 1, o, f * .8, laeuft ? 1 : 0, gew === i, i === 6 ? 1 : -1)}</g>`;
    }
    setze(this.d, s);
    const K = "p31-reihe"; let q = ["steht", 0];
    if (f >= WAHL && f < N1 + 6) q = ["links", (f - WAHL) / 2]; else if (f >= N1 + 6 && f < N1 + 14) q = ["links", 4 - (f - N1 - 6) / 2]; else if (f >= N2 + 4 && f < 214) q = ["kopf", (f - N2 - 4) / 2]; else if (f >= 214 && f < 222) q = ["kopf", 4 - (f - 214) / 2]; else if (f >= 222 && f < 250) q = ["zuckt", f < 240 ? (f - 222) / 2 : (250 - f) / 2];
    setze(this.fig, figur(K, ...q)); schiebe(this.fig, 960, 1130);
  },
  schlange(f) {
    // je 54 Bilder: die vorderste merkt, dass sie nicht die letzte ist, und springt ans Ende; alle rücken nach
    const JE = 54, r = Math.floor(f / JE) % 5, t = f % JE, B = 830, X = i => 330 + 315 * i, ruck = weg(t, 34, 14), sp = anteil(t, 12, 22); let s = "";
    for (let i = 0; i < 5; i++) {
      const pl = (i - r + 5) % 5, erste = pl === 0; let x, y = B, o, geht = 0, rot = 0, gr = pl === 4 && t < 22;
      if (erste) { x = mische(X(0), X(5), sp) - 315 * ruck; y = B - 4 * 330 * sp * (1 - sp) + (t < 12 ? 0 : 0); rot = 360 * haus(sp); o = t < 12 ? { bx: 1, mund: "o", brau: -1 } : { mund: "lachen" }; gr = t >= 34; }
      else { x = X(pl) - 315 * ruck; geht = t >= 34 && t < 47 ? 1 : 0; o = sp > 0 && sp < 1 ? { bx: Math.max(-1, Math.min(1, (mische(X(0), X(5), sp) - x) / 300)), by: -1, mund: "o" } : pl === 4 ? (t < 22 ? { mund: "lachen" } : { bx: 1, brau: 1, mund: "gerade" }) : { bx: .8, mund: "gerade", brau: .4 }; }
      const duck = erste && t >= 6 && t < 12 ? .9 : 1;
      s += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)} 0 -200) scale(${(2 - duck).toFixed(2)} ${duck})">${this.blatt(gr ? 1 : 0, o, f * .8, geht, gr, -1)}</g>`;
    }
    setze(this.d, s); setze(this.fig, "");
  }
};

/* ---- 281 Falsche Fährte ------------------------------------------------------ */
const faehrte = {
  n: 300,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p31x-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${NATUR.platte(30, 1890, 960, { tiefe: 236, dicke: 14 })}<g></g><g></g><g></g><g></g><g></g><g></g>`;
    [this.gross, this.klein, this.a, this.b, this.c, this.lupe] = [...svg.children].filter(q => q.tagName === "g");
    this.klein.innerHTML = this.tafel(1);
    this.klein.setAttribute("transform", "translate(1600 860)");
  },
  tafel() { return `${strich("M0,0V-62", 6)}<g transform="translate(0 -84)"><polygon points="-30,-13 10,-13 10,-25 38,0 10,25 10,13 -30,13" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g><g transform="translate(-4 -34)">${rechteck(-15, -17, 30, 36, WEISS, 4)}${strich("M-8,-9H8", 3)}<rect x="-8" y="-3" width="16" height="16" fill="${GRUEN}"/>${haken(0, 5, 13, 3.5)}</div></g>`.replace("</div>", ""); },
  zeige(f) {
    // Lampen laufen im Pfeil nach links, der ganze Pfeil stößt im Takt vor
    const K = [[190, 330], [560, 60], [560, 190], [1330, 190], [1330, 470], [560, 470], [560, 600]], ruck = 22 * Math.abs(Math.sin(f * Math.PI / 25)), L = [];
    const I = [[238, 330], [532, 118], [532, 220], [1300, 220], [1300, 440], [532, 440], [532, 542]];
    for (let i = 0; i < I.length; i++) { const A = I[i], B = I[(i + 1) % I.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(l / 75); for (let j = 0; j < n; j++) L.push([mische(A[0], B[0], j / n), mische(A[1], B[1], j / n)]); }
    const t = Math.floor(f / 5);
    setze(this.gross, `${strich("M700,470V850M1180,460V850", 24)}<g transform="translate(${r1(-ruck)} 0)"><polygon points="${ecken(K)}" transform="translate(16 16)"/><polygon points="${ecken(K)}" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${L.map(([x, y], i) => { return `<circle cx="${r1(x)}" cy="${r1(y)}" r="13" fill="${(i + t) % 3 ? WEISS : INK}" stroke="${INK}" stroke-width="5"/>`; }).join("")}${[0, 1, 2].map(i => { const x = 1080 - 230 * i, an = (t - i + 30) % 4 < 2; return `<polygon points="${x},330 ${x + 90},250 ${x + 90},292 ${x + 160},292 ${x + 160},368 ${x + 90},368 ${x + 90},410" fill="${an ? INK : "url(#p31x-r)"}" stroke="${INK}" stroke-width="6"/>`; }).join("")}</g>`);
    // zwei laufen dem Pfeil nach im Kreis: links hinaus, rechts wieder herein, beim zweiten Mal ratlos
    const g = 2.4, lauf2 = (wer, spaet, y) => { const j = f >= 134 + spaet ? 1 : 0, ab = j * 134 + spaet, p = MENSCH.gang(f, { ab, von: [2040, y], bis: [-170, y], g, lauf: true, takt: 6, schritt: 42 }); if (f < ab || f > ab + p.dauer) return "";
      return mal({ wer, g, strich: 5, ...p, lid: MENSCH.lid(f, spaet + 3), ...(j ? { augen: "gross", brauen: "sorge", mund: "welle" } : { augen: "froh", mund: "lachen" }) }); };
    setze(this.a, lauf2("afro", 0, 884)); setze(this.b, lauf2("rbrille", 12, 920));
    // die dritte läuft mit, bleibt stehen, dreht um und findet das kleine Schild mit der Quelle
    if (!this.dritte) this.dritte = person({ wer: "", g, x: 2040, y: 960, blick: 270, saat: 11, wege: [{ ab: 26, geh: 1230, lauf: true, takt: 6, schritt: 42 }, { ab: 98, dreh: 315, n: 10 }, { ab: 112, dreh: 0, n: 10 }, { ab: 136, dreh: 90, n: 12 }, { ab: 148, weg: [[1440, 948]], blicke: [90, 60], takt: 9, schritt: 26 }, { ab: 246, dreh: 0, n: 12 }],
      haltung: [[26, 0, { augen: "froh", mund: "lachen" }], [94, 8, { augen: "gross", brauen: "hoch", mund: "klein", kopf: { neig: -8 }, seh: [-.6, -.9] }],
        [120, 10, { arme: [{ winkel: [32, 118], hand: "offen" }, { winkel: [32, 118], hand: "offen" }], brauen: "skeptisch", mund: "gerade", kopf: { neig: 0 }, seh: [0, 0] }], [132, 7, { arme: [null, null], augen: "punkt", brauen: "keine", mund: "klein" }],
        [204, 12, { lehne: 12, huefte: [-4, 3], kopf: { neig: 6 }, augen: "gross", brauen: "hoch", mund: "klein", seh: [.8, .2] }], [246, 10, { lehne: 0, huefte: [0, 0], kopf: { neig: 0 }, augen: "froh", brauen: "keine", mund: "lachen", seh: [0, 0] }], [256, 10, { arme: [{}, { winkel: [20, 84], hand: "daumen" }] }]] });
    setze(this.c, f < 26 ? "" : mal(this.dritte(f)));
    const u = weg(f, 208, 9);
    setze(this.lupe, u > .02 ? `<g transform="translate(1660 470) scale(${u.toFixed(3)})">${strich("M-30,190L-56,296", 9)}<circle r="196" fill="${WEISS}" stroke="${INK}" stroke-width="13"/><g transform="translate(0 172) scale(2.85)">${this.tafel()}</g></g>` : "");
  }
};

/* ---- 282 Besprechung ohne Ende ------------------------------------------------- */
const besprechung = {
  n: 294, G: 4.6, B: 960,
  baue(svg) {
    const { B } = this;
    svg.innerHTML = `<defs>${RASTER("p31b-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${NATUR.platte(170, 1750, B, { tiefe: 150, dicke: 18 })}${"<g></g>".repeat(8)}`;
    [this.uhr, this.stuhl, this.leute, this.tisch, this.bart, this.oben, this.netz, this.vorn] = [...svg.children].filter(q => q.tagName === "g");
    // schmaler Tisch: dünne Platte, vier schlanke Beine; Stühle dahinter
    this.X = [500, 960, 1420]; this.TY = 800;
    this.stuhl.innerHTML = this.X.map(x => rechteck(x - 88, 616, 176, 210, WEISS, 5) + rechteck(x - 66, 640, 132, 150, "url(#p31b-r)", 3.5) + rechteck(x - 88, 880, 14, 66, WEISS, 5) + rechteck(x + 74, 880, 14, 66, WEISS, 5) + rechteck(x - 96, 864, 192, 20, WEISS, 5)).join("");
    this.tisch.innerHTML = [262, 1640].map(x => rechteck(x, this.TY + 18, 18, B + 22 - this.TY - 18, WEISS, 5)).join("") + rechteck(222, this.TY, 1476, 20, WEISS, 5);
  },
  sitzt(k, wer, f, mehr) { const { G, B } = this, x = this.X[k]; return { wer, g: G, x, y: B, blick: 0, sitz: [x, 866], lid: MENSCH.lid(f, k * 7 + 2), beine: [{ fuss: [x - 9 * G, B] }, { fuss: [x + 9 * G, B] }], kopf: {}, mund: "klein", ...mehr }; },
  zeige(f) {
    const { G, B, TY } = this, NEU = 236, wart = f >= NEU && f < NEU + 18, zeit = f < NEU ? f : NEU + Math.max(0, f - NEU - 18) * 1.6, still = weich(f, NEU - 2, 6) * (1 - weich(f, NEU + 18, 8));
    // Uhr: eckig, die Zeiger rasen
    const w = zeit * .42, z2 = w / 12 * 2.2; setze(this.uhr, `${rechteck(870, 60, 180, 180, WEISS, 5)}${[0, 1, 2, 3].map(i => strich(`M${960 + 72 * Math.cos(i * Math.PI / 2)},${150 + 72 * Math.sin(i * Math.PI / 2)}L${960 + 56 * Math.cos(i * Math.PI / 2)},${150 + 56 * Math.sin(i * Math.PI / 2)}`, 5)).join("")}${strich(`M960,150L${r1(960 + 60 * Math.sin(w))},${r1(150 - 60 * Math.cos(w))}`, 5)}${strich(`M960,150L${r1(960 + 38 * Math.sin(z2))},${r1(150 - 38 * Math.cos(z2))}`, 8)}`);
    // links redet eine Person mit beiden Händen
    const a1 = Math.sin(f * .24), a2 = Math.sin(f * .17 + 1), xa = this.X[0]; let a = this.sitzt(0, "tolle", f, { blick: 30, mund: f % 14 < 8 ? "lachen" : "sprechen", augen: "froh", kopf: { neig: 4 * a2, dy: .5 * a1 }, arme: [{ zu: [xa - (21 + 3 * a2) * G, B - (52 + 7 * a1) * G], hand: "offen", lage: "vorn" }, { zu: [xa + (24 + 3 * a1) * G, B - (54 - 7 * a2) * G], hand: "offen", lage: "vorn" }] });
    if (still > 0) a = MENSCH.misch(a, { ...a, mund: "klein", augen: "punkt", seh: [1, 0], arme: [{ zu: [xa - 9 * G, TY - 8], hand: "locker", lage: "vorn" }, { zu: [xa + 9 * G, TY - 8], hand: "locker", lage: "vorn" }] }, still);
    // in der Mitte schreibt eine Person das Protokoll und wird müde
    const xb = this.X[1], z = 9 * Math.sin(f * .55), schreibt = f < 130 || (f < NEU && f % 60 < 40), muede = weich(f, 100, 40), stift = [xb + 21 * G + z, TY - 10];
    let b = this.sitzt(1, "", f, { augen: schreibt ? "halb" : "zu", mund: muede > .5 ? "welle" : "gerade", seh: [.4, .8], kopf: { neig: 0, dy: 1 + 2 * muede + (schreibt ? 0 : 1.2 * Math.sin(f * .1)) }, arme: [{ zu: [xb - 22 * G, TY - 8], hand: "locker", lage: "vorn" }, { zu: schreibt ? stift : [xb + 21 * G, TY - 10], hand: "faust", lage: "vorn", haelt: true }] }); if (wart) b = { ...b, augen: "gross", brauen: "hoch", mund: "staunen", seh: [1, 0], kopf: { neig: 0, dy: -1 } };
    // rechts sackt eine Person weg und meldet sich kurz vor Schluss
    const xc = this.X[2], schlaf = weich(f, 92, 46) * (1 - weich(f, NEU - 14, 9)), atmet = Math.sin(f * .09), meldet = weich(f, NEU - 12, 10) * (1 - weich(f, 278, 12)); let c = this.sitzt(2, "knoten", f, { blick: 335, seh: [-.7, 0], arme: [{ zu: [xc - 10 * G, TY - 8], hand: "locker", lage: "vorn" }, { zu: [xc + 12 * G, TY - 8], hand: "locker", lage: "vorn" }] });
    if (schlaf > 0) { const kopf = { neig: 15 + 1.5 * atmet, dx: 4, dy: 3 + .7 * atmet }; c = MENSCH.misch(c, { ...c, augen: "zu", mund: atmet > 0 ? "o" : "klein", kopf, lehne: 0 }, schlaf); }
    if (meldet > 0) c = MENSCH.misch(c, { ...c, augen: "gross", brauen: "hoch", mund: "sprechen", arme: [c.arme[0], { winkel: [158 + 4 * Math.sin(f * .4), 10], hand: "zeigen" }] }, meldet);
    setze(this.leute, [a, b, c].map(p => MENSCH.zeichne({ ...p, arme: [{ winkel: [8, 4], lage: "hinten" }, { winkel: [8, 4], lage: "hinten" }] })).join(""));
    // Arme liegen auf dem Tisch: dieselben Personen, nur oberhalb der Tischplatte
    const feder_ = `<path d="M-2,4L-9,-46L3,-50L5,3Z" transform="${lage(stift[0] + 3, stift[1] + 6)}" fill="${WEISS}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
    setze(this.leute, [a, { ...b, ding: schreibt ? feder_ : "" }, c].map(p => MENSCH.zeichne(p)).join(""));
    // der Bart: erst Stoppeln am Kinn, dann ein Kranz am Kiefer, dann Strähnen, die über Tisch und Boden wachsen
    const K = MENSCH.stelle(b).kopf, R = 15.5 * G, X = K[0], Y0 = K[1] + 8, L = 16 + 44 * weich(f, 34, 34) + 300 * weich(f, 60, 80) + 460 * anteil(f, 122, 112) + 270 * weich(f, 252, 42), M = [], lang = L, boden = B + 14, radius = 60, ab = boden - Y0 - radius;
    if (f < 40) { let s = ""; for (let i = 0; i < 17; i++) { const w = Math.PI * (.14 + .72 * i / 16), t = weich(f, 10 + 11 * zufall(i), 8); if (t <= 0) continue; const r0 = R * (i % 2 ? .93 : .8), x = X + r0 * Math.cos(w), y = K[1] + r0 * Math.sin(w); s += `M${r1(x)},${r1(y)}l${r1(3 * Math.cos(w) * t)},${r1((6 + 8 * weich(f, 24, 16)) * t)}`; } setze(this.bart, s ? strich(s, 3.5, ' stroke-linecap="round"') : ""); }
    else {
      for (let s = 0; s <= lang + 11.9; s += 12) { const q = Math.min(s, lang); let x, y; if (q < ab) { x = X + 7 * Math.sin(q / 46 + f / 22) * Math.min(q / 160, 1); y = Y0 + q; } else { const u = q - ab, vb = radius * Math.PI / 2; if (u < vb) { const w = u / radius; x = X + radius - radius * Math.cos(w); y = boden - radius + radius * Math.sin(w); } else { x = X + radius + (u - vb); y = boden + 7 * Math.sin((u - vb) / 60); } } M.push([x, y, q]); }
      const N = M.map((m, i) => { const p = M[Math.max(i - 1, 0)], q = M[Math.min(i + 1, M.length - 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
      // Oben so breit wie der Kiefer, dann schmaler, unten läuft der Bart spitz aus
      const spitz = Math.min(150, lang * .9), breit = s => mische(R * .97 * Math.sqrt(1 - Math.pow(Math.min(s / R, 1), 2) * .62), 46, weichU(s / 130)) * Math.pow(Math.min((lang - s) / spitz, 1), .55) + (s > 60 && s < lang - 30 ? 2.5 * Math.sin(s / 15) : 0);
      const rand = v => M.map((m, i) => [m[0] + N[i][0] * breit(m[2]) * v, m[1] + N[i][1] * breit(m[2]) * v]), kette = l => l.map(e => ecken([e])).join("L"), ls = [-.5, 0, .5].map((v, k) => { const q = rand(v).filter((_, i) => M[i][2] > 34 + 12 * (k % 2) && M[i][2] < lang - 34 - 22 * (k % 2)); return q.length > 1 ? "M" + kette(q) : ""; }).join("");
      const o = [X - R * .95, K[1] + 6], u = [X + R * .95, K[1] + 6], rechts = N[0][0] > 0 ? 1 : -1;
      setze(this.bart, `<path d="M${ecken([o])}C${r1(X - R * .62)},${r1(K[1] + R * .74)} ${r1(X + R * .62)},${r1(K[1] + R * .74)} ${ecken([u])}L${kette(rand(rechts))}L${kette(rand(-rechts).reverse())}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${ls ? strich(ls, 3.5, ' stroke-linecap="round"') : ""}`);
    }
    // Redeschwall und Meldung; das Protokoll auf dem Tisch wird höher
    const zeile = i => strich(`M${-92 + (i % 2) * 14},${-34 + 26 * i}q14,-14 28,0t28,0t28,0t28,0${i % 2 ? "" : "t28,0"}`, 5), bl = wart ? "" : `<g transform="translate(560 470)">${blase(20, -190, 176, 104)}<g transform="translate(16 -184)">${[0, 1, 2].filter(i => (f % 36) >= 9 * i).map(zeile).join("")}</g></g>`;
    const st = Math.min(2 + Math.floor(zeit / 22), 13), bo = [...Array(st)].map((_, i) => rechteck(1150 + 5 * (zufall(i) - .5), TY - 12 - 12 * i, 118, 12, WEISS, 3.5)).join(""), me = f >= NEU && f < 282 ? `<g transform="translate(1330 450) scale(${weg(f, NEU, 6).toFixed(3)})">${blase(-40, -170, 96, 80)}${frage(-40, -170, 92)}</g>` : "";
    setze(this.oben, bl + bo + me);
    // Spinnweben: wer so lange sitzt, wird eingesponnen
    const n = f >= 150 && f < NEU - 14 ? weg(f, 150, 40) : 0, A = [1510, 560], sp = [[1700, 400], [1736, 520], [1724, 690], [1640, 770]];
    setze(this.netz, n ? strich(sp.map(e => `M${ecken([A])}L${r1(mische(A[0], e[0], n))},${r1(mische(A[1], e[1], n))}`).join("") + (n > .9 ? [.35, .6, .85].map(v => "M" + sp.map(e => [mische(A[0], e[0], v), mische(A[1], e[1], v)]).map((e, i, l) => i ? `Q${ecken([[mische((l[i - 1][0] + e[0]) / 2, A[0], .14), mische((l[i - 1][1] + e[1]) / 2, A[1], .14)]])} ${ecken([e])}` : ecken([e])).join("")).join("") : ""), 3.5) : "");
  }
};

/* ---- 284 Unterschriftenreise ------------------------------------------------------ */
const reise = {
  n: 372,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p31t-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${NATUR.platte(-300, 1870, 940, { tiefe: 226, dicke: 20 })}<g></g><g></g><g></g>`;
    [this.tueren, this.blatt, this.arm] = [...svg.children].filter(q => q.tagName === "g"); this.X = [270, 680, 1090, 1500];
  },
  stempel(i, x, y, gr) { const g = [[-46, -132, -14], [48, -96, 10], [-40, -52, 7], [44, -34, -6]][i], K = WEISS;
    const form = [`${rechteck(-36, -24, 72, 48, K, 5)}${strich("M-24,-8H24M-24,8H10", 5)}`, `<polygon points="0,-34 32,-10 20,28 -20,28 -32,-10" fill="${K}" stroke="${INK}" stroke-width="5"/>${strich("M-12,4H12", 5)}`, `<polygon points="-34,0 -17,-27 17,-27 34,0 17,27 -17,27" fill="${K}" stroke="${INK}" stroke-width="5"/>${strich("M-14,-8H14M-14,8H14", 5)}`, `${rechteck(-34, -26, 68, 52, GRUEN, 6)}${haken(0, 0, 38, 9)}`][i];
    return `<g transform="translate(${x + g[0]} ${y + g[1]}) rotate(${g[2]}) scale(${gr})">${form}</g>`; },
  zeige(f) {
    const JE = 74, AN = 30, X = this.X, B = 930, zurueck = 318;
    // Weg: 24 Bilder gehen, dann halten, stempeln
    let x = -160, geht = 0; X.forEach((z, i) => { const ab = i ? AN + JE * i - 22 : 0, von = i ? X[i - 1] + 90 : -160, u = anteil(f, ab, i ? 28 : 30); if (f >= ab) { x = mische(von, z + 90, u); geht = u < 1 ? 1 : 0; } });
    const schlag = i => AN + JE * i + 26, da = i => f >= schlag(i);
    // Türen: offen, solange gestempelt wird; am Ende geht die erste noch einmal auf
    let T = "";
    X.forEach((z, i) => {
      const a = weich(f, schlag(i) - 26, 10) - weich(f, schlag(i) + (i < 3 ? 18 : 26), 10) + (i === 0 ? weich(f, zurueck, 10) : 0), k = 1 - .74 * a;
      T += rechteck(z - 160, 200, 290, 600, WEISS, 5) + `<rect x="${z - 138}" y="222" width="246" height="578"/><g transform="translate(${z - 138} 0) skewY(${r1(5 * a)}) scale(${k.toFixed(3)} 1)">${rechteck(0, 222, 246, 578, WEISS, 5)}${rechteck(38, 262, 170, 190, PAPIER, 3.5)}${rechteck(38, 500, 170, 230, PAPIER, 3.5)}<rect x="206" y="466" width="22" height="22"/></g>`;
      const s = [strich("M-26,16V-16L0,-34L26,-16V16Z", 4), strich("M-28,-24H28V18H-28ZM-28,-6H28", 4), strich("M-28,18V-22M-8,18V-10M12,18V-28M32,18V-4", 5), strich("M0,-34L10,-12H34L15,4L22,28L0,14L-22,28L-15,4L-34,-12H-10Z", 4)][i];
      T += `<g transform="translate(${z - 15} 128)">${rechteck(-58, -48, 116, 96, WEISS, 5)}${s}</g>`;
    });
    setze(this.tueren, T);
    // das Blatt mit Koffer
    const fertig = f >= schlag(3) + 8, froh = fertig ? 5 * Math.sin((f - schlag(3) - 8) * .35) * weich(f, schlag(3) + 8, 8) * (1 - weich(f, zurueck, 10)) : 0, platt = X.reduce((a, _, i) => a + (f >= schlag(i) && f < schlag(i) + 6 ? .12 * (1 - (f - schlag(i)) / 6) : 0), 0);
    const o = f >= zurueck + 4 ? { bx: -1, mund: "o", brau: -1 } : fertig ? { mund: "lachen" } : geht ? { bx: .8, mund: "froh" } : X.some((_, i) => f >= schlag(i) - 5 && f < schlag(i) + 8) ? { zu: 1, mund: "welle" } : { bx: 0, by: -.8, mund: "gerade" };
    const zahl = X.filter((_, i) => da(i)).length, pend = geht ? 7 * Math.sin(f * .5) : 0;
    const koffer = `<g transform="translate(150 -96) rotate(${r1(pend)})">${strich("M-22,-6V-24H22V-6", 5)}${rechteck(-62, -8, 124, 86, WEISS, 5)}${strich("M-62,20H62", 3.5)}${[...Array(zahl)].map((_, i) => rechteck(-50 + 27 * i, 30 + 8 * (i % 2), 22, 26, i % 2 ? "url(#p31t-r)" : WEISS, 4)).join("")}</g>`;
    setze(this.blatt, `<g transform="translate(${r1(x)} ${B}) scale(${(1 + platt * .5).toFixed(3)} ${(1 - platt).toFixed(3)})">${laufbeine(-46, 46, -66, 66, f * .62, geht, 1, 9)}<g transform="translate(0 -66) rotate(${r1(froh)})">${datei(236, 340, gesicht(0, -262, 80, o)).replaceAll("%r", "p31t-r")}${X.map((_, i) => da(i) ? this.stempel(i, 0, 0, 1 + .25 * Math.max(0, 1 - (f - schlag(i)) / 5)) : "").join("")}</g>${koffer}${greif([[116, -190], [138, -156], [150, -122]], 13)}</g>`);
    // Die Hand kommt aus der offenen Tür, der Unterarm bleibt hinter dem Türblatt verborgen
    let A = ""; const g = .2, griff = (E, S, ding, haltung) => { const w = Math.atan2(S[1] - E[1], S[0] - E[0]) * 180 / Math.PI, h = handZeichnen({ haltung, ansicht: "ruecken", an: haltung === "griff" ? "griff" : "mitte", x: E[0], y: E[1], g, dreh: w - 90, arm: Math.max(Math.hypot(S[0] - E[0], S[1] - E[1]) / g - 330, 60), strich: 5, vor: [0, 1, 2, 3] }); return haltung === "griff" ? h.ganz + ding + h.vorn : ding + h.ganz; };
    const klappe = z => `<clipPath id="p31t-${z}"><path d="M${z - 74},0H1920V1080H${z - 74}Z"/></clipPath>`;
    X.forEach((z, i) => {
      const u = weich(f, schlag(i) - 18, 14), r = weich(f, schlag(i) + 5, 13), h = u - r; if (h <= .02) return;
      const zx = z + 90 + [-46, 48, -40, 44][i], zy = B - 66 + [-132, -96, -52, -34][i], v = f < schlag(i) - 5 ? 1 : f < schlag(i) ? 1 - ((f - schlag(i) + 5) / 5) ** 2 : f < schlag(i) + 4 ? 0 : anteil(f, schlag(i) + 4, 6);
      const S = [z - 130, 380], E = [mische(S[0] - 60, zx, h), mische(S[1], zy - 104 - 90 * v, h)];
      const stiel = `<g transform="${lage(E[0], E[1])}">${rechteck(-11, -30, 22, 92, WEISS, 4)}<circle cy="-34" r="17" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>${rechteck(-42, 60, 84, 28, WEISS, 5)}<rect x="-36" y="88" width="72" height="14"/></g>`;
      A += klappe(z) + `<g clip-path="url(#p31t-${z})">${griff(E, S, stiel, "griff")}</g>` + (f >= schlag(i) && f < schlag(i) + 5 ? strahlen(zx, zy, 78, 112, 9, Math.PI * .95, Math.PI * 2.05, 5) : "");
    });
    // die erste Tür winkt noch einmal: ein Blatt mehr zum Mitzeichnen
    const wi = weich(f, zurueck + 7, 13);
    if (wi > .02) { const z = X[0], S = [z - 130, 520], E = [mische(S[0] - 60, z + 150, wi), mische(S[1], 430, wi)], wink = 9 * Math.sin((f - zurueck) * .3) * weich(f, zurueck + 18, 8) * (1 - weich(f, zurueck + 40, 10)); A += klappe(z) + `<g clip-path="url(#p31t-${z})">${griff(E, S, `<g transform="${lage(E[0] + 14, E[1] - 6, ` rotate(${r1(wink)})`)}">${rechteck(-14, -168, 140, 176, WEISS, 5)}${strich("M10,-140H100M10,-112H100M10,-84H70M10,-34H100", 3.5)}</g>`, "greift")}</g>`; }
    setze(this.arm, A);
  }
};

/* ---- 285 Zettel am Bildschirm --------------------------------------------------------- */
const zettel = {
  n: 312,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p31z-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${NATUR.platte(-300, 1850, 985, { tiefe: 130, dicke: 20 })}<g></g><g></g><g></g><g></g><g></g>`;
    const g = [...svg.children].filter(q => q.tagName === "g"); [this.geraet, this.schloss, this.zettel, this.fig, this.arm] = g;
    this.geraet.innerHTML = `${[690, 1666].map(x => rechteck(x, 832, 24, 150, WEISS, 5)).join("")}${rechteck(620, 800, 1140, 34, WEISS, 5)}${rechteck(1130, 710, 120, 70, `url(#p31z-r)`, 5)}${rechteck(1040, 778, 300, 22, WEISS, 5)}${rechteck(760, 90, 860, 620, WEISS, 5)}${rechteck(800, 130, 780, 530, PAPIER, 3.5)}<rect x="1560" y="678" width="20" height="12"/>`;
  },
  zeige(f) {
    const LIES = 92, AUF = 142, GRIFF = 186, MAMPF = 208, ZU = 244, K = "p31-zettel", Z = MASS["p31-zeichen"];
    const offen = f >= AUF && f < ZU, zahl = f < LIES || f >= ZU ? 0 : Math.min(Math.floor((f - LIES) / 11) + 1, 4), bg = (f >= GRIFF ? 1 : 0);
    // Schloss: sieht weg und wird schraffiert vor Scham
    const cx = 1190, cy = 330, scham = f < GRIFF, kaut = f >= MAMPF && f < ZU - 4;
    const o = f < 26 ? { bx: -1, brau: -1, mund: "welle" } : f < LIES ? { bx: 1, by: -.5, brau: -1, mund: "welle", zu: f % 50 > 45 ? 1 : 0 } : f < AUF ? { bx: 1, zu: 1, brau: -1, mund: "welle" } : f < AUF + 14 ? { bx: 0, mund: "o" } : f < GRIFF ? { bx: 1, by: .5, brau: -1, mund: "traurig" } : f < MAMPF ? { bx: -1, brau: 1, mund: "gerade" } : kaut ? { bx: 0, brau: 1, mund: f % 8 < 4 ? "o" : "gerade" } : { bx: -.6, brau: f < 285 ? 1 : null, mund: "froh" };
    const hub = offen ? 52 * Math.min(1, weg(f, AUF, 5)) + feder(f, AUF + 4, 10, 10) : f >= ZU ? feder(f, ZU, 8, 8) : 0, wackel = f >= LIES && f < AUF ? 5 * Math.sin(f * 1.5) : 0;
    const wangen = scham ? [-1, 1].map(q => strich([0, 1, 2].map(i => `M${q * 100 - 22 + 16 * i},56l-10,26`).join(""), 5)).join("") : "";
    setze(this.schloss, `<g transform="translate(${r1(cx + wackel)} ${cy})"><path d="M-84,${r1(-16 - hub)}V${r1(-76 - hub)}A84,84 0 0 1 84,${r1(-76 - hub)}V${offen ? r1(-50 - hub) : -16}" fill="none" stroke="${INK}" stroke-width="38"/><path d="M-84,${r1(-16 - hub)}V${r1(-76 - hub)}A84,84 0 0 1 84,${r1(-76 - hub)}V${offen ? r1(-56 - hub) : -16}" fill="none" stroke="${WEISS}" stroke-width="28"/>${rechteck(-150, -36, 300, 200, WEISS, 5)}${gesicht(0, 30, 116, o)}${wangen}</g>` +
      `<g transform="translate(${cx - 190} 552)">${rechteck(0, 0, 380, 74, offen ? GRUEN : WEISS, 5)}${[...Array(zahl)].map((_, i) => `<circle cx="${64 + 84 * i}" cy="37" r="14"/>`).join("")}</g>`);
    // Zettel: klebt schief am Rand, flattert; später landet er im Mund
    const zi = weg(f, GRIFF + 10, 12), weg2 = f >= MAMPF + 4, neuDa = 0, px = mische(742, cx, zi), py = mische(330, cy + 78, zi), gr = mische(1, .34, zi), fl = f < GRIFF ? 3 * Math.sin(f / 9) : 0;
    const ziffer = i => { const an = f >= LIES + 11 * i && f < LIES + 11 * i + 11, d = Z["1234"[i]]; return `<g transform="translate(${-92 + 47 * i} ${an ? 14 : 28})"><path d="${d[0]}" transform="scale(${an ? .125 : .095}) translate(${-d[1] / 2 + 260} 0)"/></g>`; };
    setze(this.zettel, weg2 ? "" : `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(-7 + fl - 40 * zi)}) scale(${gr.toFixed(3)})"><path d="M-112,-104H112V84L74,118H-112Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M112,84H74V118Z" fill="url(#p31z-r)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><rect x="-40" y="-128" width="80" height="42" fill="url(#p31z-r)" stroke="${INK}" stroke-width="3.5"/>${[0, 1, 2, 3].map(ziffer).join("")}${strich("M-84,58H60", 3.5)}</g>`);
    // Arm des Schlosses
    const h = weg(f, GRIFF, 10) - zi; setze(this.arm, f >= GRIFF && f < MAMPF + 4 ? (() => { const S = [cx - 150, cy + 90], E = zi > 0 ? [px + 10, py + 20] : [mische(S[0], 800, h), mische(S[1], 380, h)]; return zug([S, [(S[0] + E[0]) / 2, Math.max(S[1], E[1]) + 60], E], 36, INK) + zug([S, [(S[0] + E[0]) / 2, Math.max(S[1], E[1]) + 60], E], 26, WEISS) + `<circle cx="${r1(E[0])}" cy="${r1(E[1])}" r="28" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; })() : f >= LIES && f < AUF ? [-1, 1].map(q => { const S = [cx + wackel + q * 150, cy + 100], E = [cx + wackel + q * 58 + 26, cy + 26]; const u = weg(f, LIES, 7) - weg(f, AUF - 6, 6), e = [mische(S[0], E[0], u), mische(S[1], E[1], u)]; return u < .03 ? "" : zug([S, [S[0] + q * 50 * u, S[1] - 10], e], 36, INK) + zug([S, [S[0] + q * 50 * u, S[1] - 10], e], 26, WEISS) + `<circle cx="${r1(e[0])}" cy="${r1(e[1])}" r="36" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; }).join("") : "");
    // Figur kommt vorbei, liest mit, freut sich und schleicht davon
    const G = 3.6, X = 430, B = 985, hin = { von: [-170, B], bis: [X, B], ab: 14, g: G, takt: 9, schritt: 26, blick: 90 }, DA = 14 + gangdauer(X + 170, hin), LOS = ZU + 18, her = { von: [X, B], bis: [-150, B], ab: LOS, g: G, takt: 6, schritt: 26, blick: 270 };
    let p = null; const st = b => ({ x: X, y: B, blick: b, beine: steh(X, B, b, G), arme: [{}, {}], huefte: [0, 0], lehne: 0 });
    if (f >= 14 && f < DA) p = MENSCH.gang(f, hin); else if (f >= DA && f < ZU + 4) p = st(90);
    else if (f >= ZU + 4 && f < LOS) { if (!this.kehrt) this.kehrt = person({ wer: "kappe", g: G, x: X, y: B, blick: 90, wege: [{ ab: ZU + 4, dreh: 270, n: 14 }] }); p = this.kehrt(f); }
    else if (f >= LOS) p = MENSCH.gang(f, her);
    if (p) {
      p = { lehne: 0, huefte: [0, 0], mund: "laecheln", ...p, wer: "kappe", g: G, lid: MENSCH.lid(f, 3) };
      const liest = weich(f, DA, 10) * (1 - weich(f, AUF + 6, 8)), froh = weich(f, AUF + 6, 9) * (1 - weich(f, GRIFF + 4, 9)), starrt = weich(f, GRIFF + 6, 9) * (1 - weich(f, ZU + 2, 6)), geht = weich(f, LOS, 8);
      if (liest > 0) p = MENSCH.misch(p, { ...p, kopf: { neig: -13 }, seh: [.4, -.8], augen: "gross", mund: f >= LIES && f % 11 < 6 ? "o" : "klein" }, liest);
      if (froh > 0) { const w = 9 * Math.sin(f * .5); p = MENSCH.misch(p, { ...p, kopf: { neig: -5 }, mund: "lachen", augen: "froh", arme: [{ zu: [X + (19 + w * .3) * G, B - 46 * G], hand: "faust" }, { zu: [X + (19 - w * .3) * G, B - 42 * G], hand: "faust" }] }, froh); }
      if (starrt > 0) p = MENSCH.misch(p, { ...p, kopf: { neig: -10 }, augen: "gross", brauen: "hoch", mund: "staunen", lehne: -5, arme: [{ winkel: [24, 30], hand: "offen" }, { winkel: [24, 30], hand: "offen" }] }, starrt);
      if (geht > 0) p = { ...p, lehne: 12 * geht, kopf: { neig: 6 * geht }, brauen: "sorge", mund: "welle" };
    }
    setze(this.fig, p ? MENSCH.zeichne(p) : ""); schiebe(this.fig, 0, 0);
  }
};

/* ---- 287 Aufzug der Hierarchie ----------------------------------------------------------- */
const aufzug = {
  n: 306,
  baue(svg) {
    this.E = [1000, 770, 540, 310];
    const E = this.E, X0 = 330, X1 = 1590;
    svg.innerHTML = `<defs>${RASTER("p31a-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${FLUR(1000)}${rechteck(X0, 70, X1 - X0, 930, WEISS, 5)}
      ${E.slice(1).map(y => rechteck(X0, y, X1 - X0, 14, WEISS, 5)).join("")}<rect x="858" y="70" width="204" height="930"/>
      ${E.map((y, i) => i === 0 ? "" : [430, 590].map(x => rechteck(x, y - 170, 100, 90, PAPIER, 3.5) + strich(`M${x + 50},${y - 170}v90M${x},${y - 125}h100`, 3.5)).join("")).join("")}<g></g><g></g><g></g><g></g><g></g>`;
    [this.kabine, this.werk, this.unten, this.oben, this.idee] = [...svg.children].filter(q => q.tagName === "g");
    
  },
  birne(g, o, k = 1, l = 1) { // Fuß bei (0, 0), Höhe 150 bei g = 1
    const s = Math.min(5, 2.4 + 4.4 * g) / g;               // Linien bleiben am Bild fast gleich stark, auch wenn die Idee schrumpft
    return `<g transform="scale(${(g * k).toFixed(3)} ${(g * l).toFixed(3)})">${rechteck(-24, -32, 48, 32, WEISS, r1(s))}${g > .3 ? strich("M-24,-16H24", r1(s * .75)) : ""}<path d="M-24,-32C-24,-58 -58,-66 -58,-102A58,58 0 0 1 58,-102C58,-66 24,-58 24,-32Z" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(s)}" stroke-linejoin="round"/>${gesicht(0, -108, 46, { ...o, w: Math.min(s, 9) })}</g>`; },
  zeige(f) {
    const E = this.E, S = 960, R = 1300, P = [], G = [1, .6, .34, .13], ST = 30, JE = 76;
    // Fahrplan: einsteigen, hoch, hinaus, bearbeiten, zurück …
    const auf = i => ST + 22 + JE * i, raus = i => auf(i) + 18, amt = i => raus(i) + 14, heim = i => amt(i) + 20;
    let e = 0, x = mische(620, S, weg(f, ST, 18)), g = 1, k = 1, l = 1, o = f < ST ? { mund: "lachen" } : { mund: "froh", bx: .6 }, et = 0;
    for (let i = 0; i < 3; i++) {
      if (f >= auf(i)) { e = i + weg(f, auf(i), 16); o = { by: -1, mund: "froh" }; }
      if (f >= raus(i)) { const ziel = i === 2 ? 1330 : R; x = mische(S, ziel, weg(f, raus(i), 13)); o = { bx: .8, mund: i ? "gerade" : "froh", brau: i ? -1 : null }; }
      if (f >= amt(i) && i < 2) {
        const t = f - amt(i), dr = t < 8 ? weg(t, 3, 5) : 1 - weg(t, 11, 5); g = t >= 8 ? G[i + 1] : G[i]; o = { mund: "o", brau: -1, zu: t > 4 && t < 12 ? 1 : 0 };
        if (i === 0) { l = 1 - (t < 8 ? .45 : .2) * dr; k = 1 + (t < 8 ? .3 : .5) * dr; } else k = 1 - (t >= 8 ? 0 : .1 * dr);
      }
      if (f >= heim(i) && i < 2) { x = mische(R, S, weg(f, heim(i), 13)); o = { bx: -.8, mund: "traurig", brau: -1 }; g = G[i + 1]; }
    }
    if (f >= raus(2)) g = G[2];
    const boden = i => mische(E[Math.floor(i)], E[Math.min(Math.floor(i) + 1, 3)], i - Math.floor(i)), y = boden(e);
    const zu = [0, 1, 2].some(i => f >= auf(i) - 2 && f < raus(i));
    // Kabine am weißen Seil im schwarzen Schacht
    setze(this.kabine, `<path d="M${S - 5},72V${r1(y - 190)}M${S + 5},72V${r1(y - 190)}" stroke="${WEISS}" stroke-width="3.5"/>` + rechteck(872, y - 190, 176, 190, WEISS, 5) + strich(`M872,${r1(y - 172)}H1048`, 3.5));
    // Werkstatt je Etage: Presse und Schere, beide schwarz und an der Decke befestigt
    const t0 = f - amt(0), dr = t0 < 0 ? 0 : t0 < 8 ? weg(t0, 1, 7) : 1 - weg(t0, 10, 7), py = E[1] - 176 + 78 * dr, t1 = f - amt(1), sch = t1 < 0 || t1 > 20 ? 1 : 1 - Math.abs(Math.sin(t1 * Math.PI / 10)), wi = 24 * sch;
    const klinge = q => `<g transform="rotate(${r1(q * wi)})"><path d="M-152,${q * 2}L-4,${-q * 15}L70,${-q * 3}L70,${q * 9}L-4,${q * 5}Z" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-118,${-q * 1}L-14,${-q * 6}" stroke="${WEISS}" stroke-width="3"/><circle cx="92" cy="${q * 5}" r="24" fill="${WEISS}" stroke="${INK}" stroke-width="13"/></g>`;
    let w = `<rect x="${R - 34}" y="${E[2] + 14}" width="68" height="16"/><rect x="${R - 13}" y="${E[2] + 20}" width="26" height="${r1(py - 24 - E[2] - 20)}"/><rect x="${R - 84}" y="${r1(py - 28)}" width="168" height="32"/><path d="M${R - 66},${r1(py - 12)}h132" stroke="${WEISS}" stroke-width="3"/><rect x="${R - 110}" y="${E[1] - 12}" width="220" height="12"/>`;
    w += `<rect x="1412" y="${E[3] + 14}" width="52" height="14"/><rect x="1430" y="${E[3] + 20}" width="16" height="${E[2] - 88 - E[3] - 20}"/><g transform="translate(1438 ${E[2] - 88})">${klinge(-1)}${klinge(1)}<circle r="6" fill="${WEISS}"/></g>`;
    if (t1 >= 8 && t1 < 20) for (let i = 0; i < 4; i++) { const v = t1 - 8; w += rechteck(R - 40 + 24 * i + v * (i - 1.5) * 4, Math.min(E[2] - 60 - 9 * v + 1.1 * v * v, E[2] - 16), 14, 14, GRUEN, 3.5); }
    setze(this.werk, w);
    // oben: Lupe, dann Daumen; unten: Entsetzen
    const LU = raus(2) + 16, lu = weg(f, LU, 8), nick = f >= 270;
    const griffO = [1290 + 128 * lu, 172 + 52 * lu];
    if (!this.pruefer) { this.pruefer = person({ wer: "schnauzer", g: 1.85, x: 1476, y: 308, blick: 300, saat: 5, strich: 4.5, haltung: [[LU - 4, 8, { lehne: 6, augen: "gross", brauen: "skeptisch", seh: [-.8, .3] }], [268, 8, { lehne: 0, augen: "froh", brauen: "keine", seh: [0, 0] }]] });
      this.absender = person({ wer: "zopf", g: 1.85, x: 470, y: 1000, blick: 60, saat: 9, strich: 4.5, wege: [{ ab: LU, dreh: 0, n: 12 }], haltung: [[0, 0, { augen: "froh" }], [18, 9, { arme: [{}, { winkel: [62, 78], hand: "offen" }], mund: "lachen" }], [48, 10, { arme: [{}, {}], mund: "laecheln", augen: "punkt", kopf: { neig: -8 }, seh: [.5, -.9] }], [LU + 10, 8, { arme: [{ winkel: [34, 128], hand: "offen" }, { winkel: [34, 128], hand: "offen" }], augen: "gross", brauen: "sorge", mund: "o", kopf: { neig: -4 } }]] }); }
    const o1 = this.pruefer(f), s1 = MENSCH.stelle({ ...o1, arme: [{}, {}] }), hk = s1.schulter[0][0] < s1.schulter[1][0] ? 0 : 1;
    if (nick) o1.kopf = { neig: -9 * Math.max(0, Math.sin((f - 270) * .5)) * (f < 296 ? 1 : 0) };
    let stiel = ""; if (lu > .02) { const Z = [{}, {}]; Z[hk] = { zu: griffO, hand: "greift", haelt: true }; o1.arme = lu > .98 ? Z : MENSCH.misch({ ...o1, arme: [{}, {}] }, { ...o1, arme: Z }, lu).arme; stiel = strich(`M${r1(1290 + 80 * lu)},${r1(172 + 33 * lu)}L${r1(1290 + 138 * lu)},${r1(172 + 56 * lu)}`, 15); }
    setze(this.oben, mal({ ...o1, ding: stiel })); setze(this.unten, mal(this.absender(f)));
    const gs = f >= raus(2) ? .2 : g, hz = 0;
    setze(this.idee, `<g transform="translate(${r1(x)} ${r1(y - 6 + hz)})">${this.birne(gs, o, k, l)}</g>` + (lu > .02 ? `<g transform="translate(1290 172) scale(${lu.toFixed(3)})"><circle r="88" fill="${WEISS}" stroke="${INK}" stroke-width="7"/><g transform="translate(0 66)">${this.birne(.84, nick ? { mund: "gerade", by: .5 } : { mund: "traurig", brau: -1, bx: .6 })}</g></g>` : ""));
  }
};

/* ---- 288 Rolltreppe rückwärts --------------------------------------------------------------- */
const rolltreppe = {
  n: 192, G: 3.5, T: 66, h: 36, X0: 830, TAKT: 12, varianten: { pferdeschwanz: "Person mit Pferdeschwanz", scheitel: "Person mit Seitenscheitel" },
  baue(svg, variante) {
    this.wer = variante === "scheitel" ? "scheitel" : "schwanz";
    const { T, h } = this, A = this.A = [400, 930], B = this.B = [1500, 930 - 1100 * h / T];
    svg.innerHTML = `<defs>${RASTER("p31r-r")}<clipPath id="p31r-k"><rect x="${A[0]}" y="0" width="${B[0] - A[0]}" height="1080"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>
      <g></g><g clip-path="url(#p31r-k)"><g></g></g><g clip-path="url(#p31r-k)"><g></g></g><g></g><g></g>`;
    const g = [...svg.children].filter(q => q.tagName === "g"); this.hinten = g[0]; this.stufen = g[1].firstChild; this.last = g[2].firstChild; [this.fig, this.vorn] = g.slice(3);
    this.vorn.innerHTML = `${rechteck(-20, A[1], A[0] + 26, 200, WEISS, 5)}${rechteck(A[0] - 60, A[1] - 6, 72, 12, INK, 0)}${rechteck(B[0] - 6, B[1], 460, 900, WEISS, 5)}${rechteck(B[0] - 12, B[1] - 6, 72, 12, INK, 0)}<rect x="${B[0] + 50}" y="${B[1] + 50}" width="420" height="900" fill="url(#p31r-r)" stroke="${INK}" stroke-width="3.5"/>`;
    // Tritte: [Fuß, Stufe, hebt ab, setzt auf]; eine Runde sind 16 Stufen, so weit fährt die Treppe in 192 Bildern hinab
    this.tritte = [[1, 1, 0, 12], [0, 2, 12, 20], [1, 3, 20, 28], [0, 4, 28, 36], [1, 5, 36, 44], [0, 6, 44, 52], [1, 7, 52, 60], [0, 8, 60, 68], [1, 8, 68, 75], [1, 10, 82, 97], [0, 10, 82, 98], [1, 11, 121, 132], [0, 12, 132, 144], [1, 13, 144, 156], [0, 14, 156, 168], [1, 15, 168, 180], [0, 16, 180, 192]];
    this.rumpf = [[0, -.5], [12, .5], [20, 1.5], [28, 2.5], [36, 3.5], [44, 4.5], [52, 5.5], [60, 6.5], [68, 7.5], [75, 8], [82, 8], [98, 10], [121, 10], [132, 10.5], [144, 11.5], [156, 12.5], [168, 13.5], [180, 14.5], [192, 15.5]];
  },
  /* Stufen, Pfeile und Handlauf; q: so viele Stufen, px: so viele Punkte ist die Treppe hinabgefahren, auf: Pfeile nach oben */
  treppe(q, px, auf) {
    const { T, h, A, B, X0 } = this, Y = x => A[1] - (x - A[0]) * h / T, tritt = m => { const x = X0 + (m - q) * T; return [x, Y(x)]; };
    // Stufen laufen abwärts; die Mitte jeder Stufe liegt bei tritt(m)
    let d = "", k = ""; for (let m = Math.floor(q) - 9; m < q + 16; m++) { const [x, y] = tritt(m); if (x < A[0] - 2 * T || x > B[0] + 2 * T) continue; d += `${d ? "L" : "M"}${r1(x - T / 2)},${r1(y + h)}L${r1(x - T / 2)},${r1(y)}L${r1(x + T / 2)},${r1(y)}`; k += `M${r1(x - T / 2 + 10)},${r1(y + 10)}V${r1(y + h - 2)}`; }
    let pf = ""; for (let i = -1; i < 7; i++) { const x = A[0] + 60 + i * 4 * T - px % (4 * T) + 110, y = Y(x) + 138; pf += `<polygon points="-40,0 0,-28 0,-12 38,-12 38,12 0,12 0,28" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1((auf ? 180 : 0) - Math.atan2(h, T) * 180 / Math.PI)})" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; }
    setze(this.stufen, `<path d="${d}V1300H${A[0] - 2 * T}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><polygon points="${A[0]},${r1(Y(A[0]) + 72)} ${B[0]},${r1(Y(B[0]) + 72)} ${B[0]},${r1(Y(B[0]) + 204)} ${A[0]},${r1(Y(A[0]) + 204)}" stroke="${INK}" stroke-width="5"/>${pf}<path d="${k}" stroke="${INK}" stroke-width="3" fill="none"/>`);
    // Handlauf hinter der Figur, seine Marken laufen mit; oben das Ziel
    const hl = 200, bahn = `M${A[0] - 46},${A[1]}V${A[1] - hl + 30}Q${A[0] - 46},${A[1] - hl} ${A[0]},${A[1] - hl}L${B[0]},${r1(B[1] - hl)}H${B[0] + 60}Q${B[0] + 90},${r1(B[1] - hl)} ${B[0] + 90},${r1(B[1] - hl + 34)}V${r1(B[1])}`; let m = ""; for (let i = -1; i < 18; i++) { const x = A[0] + i * T - px % T; if (x > A[0] + 6 && x < B[0] - 8) m += `M${r1(x + 4)},${r1(Y(x) - hl - 10)}l-8,20`; }
    setze(this.hinten, `<polygon points="${A[0] - 46},${A[1]} ${A[0] - 46},${A[1] - hl + 20} ${A[0]},${A[1] - hl} ${B[0]},${r1(B[1] - hl)} ${B[0] + 90},${r1(B[1] - hl)} ${B[0] + 90},${r1(B[1])} ${B[0]},${r1(B[1] + 80)} ${A[0]},${A[1] + 80}" fill="${WEISS}"/><path d="${bahn}" fill="none" stroke="${INK}" stroke-width="28" stroke-linejoin="round"/><path d="${bahn}" fill="none" stroke="${WEISS}" stroke-width="18" stroke-linejoin="round"/>${strich(m, 3.5)}` +
      `<g transform="translate(1740 ${r1(B[1])})">${rechteck(-7, -150, 14, 150, WEISS, 5)}${rechteck(-90, -276, 180, 130, GRUEN, 5)}${haken(0, -212, 92, 12)}</g>`);
    return tritt;
  },
  zeige(f) {
    const { T, A, B, G, TAKT } = this, tritt = this.treppe(f / TAKT, f * T / TAKT);
    // Der fremde Stapel steht auf Stufe 9 und fährt mit ihr herunter
    const S = tritt(9); setze(this.last, S[0] > A[0] - 80 && S[0] < B[0] + 80 ? `<g transform="translate(${r1(S[0])} ${r1(S[1])})">${[0, 1, 2, 3].map(i => rechteck(-31 + 5 * (i % 2), -20 * (i + 1), 58, 20, WEISS, 5)).join("")}</g>` : "");
    // Figur: jeder Fuß steht auf seiner Stufe und fährt mit; der Körper folgt den Tritten
    let i = 0; while (i < this.rumpf.length - 2 && f >= this.rumpf[i + 1][0]) i++; const [t0, b0] = this.rumpf[i], [t1, b1] = this.rumpf[i + 1], b = mische(b0, b1, (f - t0) / (t1 - t0)), u = anteil(f, 82, 16), luft = f >= 82 && f < 98 ? 4 * u * (1 - u) : 0, hoch = 132 * luft, [x, y0] = tritt(b), y = y0 - hoch;
    const beine = [0, 1].map(j => { let steht = j ? -1 : 0, p = null; for (const [q, s, ab, an] of this.tritte) { if (q !== j) continue; if (f >= an) steht = s; else if (f >= ab) { const w = (f - ab) / (an - ab), a = tritt(steht), z = tritt(s); if (s - steht === 2 && ab === 82) p = { fuss: [x + (j ? 9 : -6) * G * luft + mische(a[0] - x, z[0] - x, w), Math.min(y0 - hoch * 1.12 + (j ? 0 : 4) * G * luft, mische(a[1], z[1], w))], winkel: 24 * luft }; else { const e = weichU(w); p = { fuss: [mische(a[0], z[0], e), mische(a[1], z[1], Math.sin(Math.min(w * 1.35, 1) * Math.PI / 2)) - 5 * G * Math.sin(Math.PI * e)], winkel: 22 * Math.sin(Math.PI * Math.min(w * 1.6, 1)) }; } break; } else break; } const r = p || { fuss: tritt(steht), winkel: 0 }; return j ? { ...r, fuss: [r.fuss[0], r.fuss[1] - 2 * G] } : r; });
    const duckt = weich(f, 69, 9) * (1 - weich(f, 80, 4)) + weich(f, 96, 4) * (1 - weich(f, 101, 10)), geht = 1 - weich(f, 68, 7) + weich(f, 118, 10), atem = weich(f, 104, 8) * (1 - weich(f, 119, 6)), eilt = weich(f, 8, 10) * (1 - weich(f, 66, 6));
    let p = { wer: this.wer, g: G, x, y, blick: 90, lid: MENSCH.lid(f, 5), beine, huefte: [-3 * duckt, 4.5 * geht + 9 * duckt + 1.2 * atem * Math.sin(f * .5) + .7 * Math.sin(f * Math.PI / 6) * geht], lehne: 7 * geht + 13 * duckt + 4 * eilt + 6 * atem, kopf: { neig: -5 * geht - 6 * duckt }, brauen: luft > 0 ? "hoch" : "sorge", augen: luft > 0 ? "gross" : atem > .5 ? "zu" : "punkt", mund: luft > 0 ? "o" : atem > .4 ? "welle" : duckt > .5 ? "gepresst" : eilt > .5 ? "froh" : "klein" };
    this.traegt(p, luft);
  },
  /* Der eigene Stapel liegt auf beiden Unterarmen; die Hände fassen die Unterkante */
  traegt(p, luft) {
    const { G } = this;
    const s = MENSCH.stelle({ ...p, arme: [{}, {}] }), sch = [(s.schulter[0][0] + s.schulter[1][0]) / 2, (s.schulter[0][1] + s.schulter[1][1]) / 2], hx = sch[0] + 25 * G, hy = sch[1] + 15 * G - 5 * luft, lose = 9 * luft; p.arme = [{ zu: [hx - 2 * G, hy], hand: "offen", lage: "vorn", haelt: true }, { zu: [hx + 6 * G, hy], hand: "offen", lage: "hinten" }];
    const stapel = [0, 1, 2].map(j => rechteck(hx - 13 * G + 5 * (j % 2), hy - 3 - 20 * (j + 1) - lose * j, 88, 20, WEISS, 5)).join("");
    setze(this.fig, MENSCH.zeichne({ ...p, ding: stapel }));
  }
};

/* ---- 965 Rolltreppe, schneller --------------------------------------------------------------
   Die Person läuft schneller, die Treppe auch. Bleibt sie stehen, bleibt auch die Treppe stehen; ein vorsichtiger Schritt, und beide sind wieder gleichauf. */
const p31Schneller = {
  ...rolltreppe, n: 266, varianten: undefined,
  baue(svg) {
    rolltreppe.baue.call(this, svg, "scheitel");
    // Tritt k beginnt in AB[k - 1] und sitzt in AB[k]; die Füße wechseln sich ab
    const dauer = [12, 12, 11, 10, 9, 8, 7, 6, 6, ...Array(14).fill(5), 7]; this.AB = [0]; dauer.forEach(d => this.AB.push(this.AB[this.AB.length - 1] + d)); this.N = dauer.length; this.HALT = this.AB[this.N] + 7;
  },
  zeige(f) {
    const { T, G, AB, N, HALT } = this, PROBE = HALT + 44, k = AB.findIndex(a => a > f), u = k > 0 ? (f - AB[k - 1]) / (AB[k] - AB[k - 1]) : 1;
    // Rang des Körpers und Fahrt der Treppe in Stufen: im Lauf immer gleich viel, beim letzten Schritt holt die Treppe erst danach auf
    const b = f < AB[N] ? k - 1 - .5 + u : N - .5 + .5 * weich(f, AB[N], 7) + weich(f, PROBE + 3, 22), q = f < AB[N] ? k - 1 + u : N + weich(f, PROBE + 9, 20), tritt = this.treppe(q, q * T);
    const fuss = j => {
      const setzt = (von, nach, w, hub) => { const a = tritt(von), z = tritt(nach), e = weichU(w); return { fuss: [mische(a[0], z[0], e), mische(a[1], z[1], Math.sin(Math.min(w * 1.35, 1) * Math.PI / 2)) - hub * G * Math.sin(Math.PI * e)], winkel: 22 * Math.sin(Math.PI * Math.min(w * 1.6, 1)) }; };
      // Fuß 1 nimmt die ungeraden Stufen, Fuß 0 die geraden; am Ende stehen beide auf Stufe N, dann auf N + 1
      let steht = j ? -1 : 0; for (let m = 1; m <= N; m++) if (m % 2 === j) { if (f >= AB[m]) steht = m; else if (f >= AB[m - 1]) return setzt(steht, m, (f - AB[m - 1]) / (AB[m] - AB[m - 1]), 5); }
      const erster = N % 2 === j, nach = erster ? [[PROBE, 14, N + 1]] : [[AB[N], 7, N], [PROBE + 14, 12, N + 1]];
      for (const [ab, n, s] of nach) { if (f >= ab + n) steht = s; else if (f >= ab) return setzt(steht, s, (f - ab) / n, 4); }
      return { fuss: tritt(steht), winkel: 0 };
    };
    const beine = [0, 1].map(j => { const z = fuss(j); return j ? { ...z, fuss: [z.fuss[0], z.fuss[1] - 2 * G] } : z; }), [x, y] = tritt(b);
    const eilt = weich(f, 50, 40) * (1 - weich(f, AB[N] - 4, 12)), geht = 1 - weich(f, AB[N] - 2, 10) + weich(f, PROBE, 6) * (1 - weich(f, PROBE + 20, 8)), atem = weich(f, HALT, 8) * (1 - weich(f, PROBE - 10, 8)), prueft = weich(f, PROBE - 12, 8) * (1 - weich(f, PROBE + 34, 8)), ENDE = f >= PROBE + 36;
    const p = { wer: this.wer, g: G, x, y, blick: 90 - 40 * weich(f, PROBE + 34, 12), lid: ENDE ? 0 : MENSCH.lid(f, 5), beine, huefte: [0, 4.5 * geht + 1.2 * atem * Math.sin(f * .5) + (.7 + .5 * eilt) * geht * Math.sin(Math.PI * 2 * u)], lehne: 6 * geht + 9 * eilt + 6 * atem + 4 * prueft, kopf: { neig: -5 * geht - 4 * eilt + 6 * prueft },
      brauen: ENDE ? "skeptisch" : eilt > .4 ? "sorge" : atem > .4 ? "sorge" : prueft > .4 ? "skeptisch" : "keine", augen: atem > .5 && f < HALT + 24 ? "zu" : eilt > .7 ? "gross" : "punkt", seh: prueft > .3 && !ENDE ? [.3, .9] : [0, 0], mund: ENDE ? "schief" : eilt > .7 ? "gepresst" : atem > .4 ? "welle" : "klein" };
    if (f >= PROBE + 34) p.beine = beine.map((z, j) => ({ ...z, fuss: [z.fuss[0] + (j ? 9 : -9) * weich(f, PROBE + 34, 12), z.fuss[1]] }));
    this.traegt(p, 0);
  }
};

/* ---- 966 Rolltreppe aufwärts ----------------------------------------------------------------
   Die Treppe fährt nach oben. Die Person steht still auf ihrer Stufe und trinkt Kaffee; oben geht sie einen Schritt und ist da. */
const p31Aufwaerts = {
  ...rolltreppe, n: 262, varianten: undefined,
  baue(svg) {
    rolltreppe.baue.call(this, svg, "scheitel"); for (const g of [...svg.children].filter(q => q.tagName === "g")) g.setAttribute("transform", "translate(0 58)");  // Platz über dem Kopf, wenn die Person oben steht
  },
  zeige(f) {
    const { T, G, A, B, TAKT, X0 } = this, M0 = -5, OBEN = Math.round(((B[0] - X0) / T - M0) * TAKT), q = -Math.min(f, OBEN + 40) / TAKT, tritt = this.treppe(q, q * T, true), geht = f >= OBEN - 1;
    const stand = { blick: 58, huefte: [0, 0], beine: [{}, {}] }, w = MENSCH.gang(f, { von: [B[0] - 5, B[1]], bis: [B[0] + 78, B[1]], ab: OBEN, g: G, takt: 9, schritt: 20, blick: 58 }), [sx, sy] = tritt(M0);
    const da = OBEN + w.dauer, p = { wer: this.wer, g: G, saat: 5, lid: f > da + 26 ? 0 : MENSCH.lid(f, 5), ...stand, x: sx, y: sy, ...(geht ? w : {}) };
    // Schlucke: Die Tasse geht langsam zum Mund, der Kopf legt sich zurück, dann ein zufriedener Blick
    const schluck = ab => weich(f, ab, 14) - weich(f, ab + 30, 14), s1 = schluck(20), s2 = schluck(96), s = Math.max(s1, s2, 0), gut = [50, 126].some(a => f >= a && f < a + 34) || f >= da + 6;
    Object.assign(p, { kopf: { neig: -13 * s * weichU((s - .6) / .4) }, augen: s > .85 || gut ? "froh" : "punkt", brauen: "keine", mund: s > .6 ? "keiner" : gut ? "froh" : "laecheln", seh: [.3, 0] });
    const k = MENSCH.stelle({ ...p, arme: [{}, {}] }), mund = [k.kopf[0] + 11.5 * G, k.kopf[1] + 8.5 * G], ruhe = [k.schulter[0][0] + 13 * G, k.schulter[0][1] + 15 * G], H = [mische(ruhe[0], mund[0], s), mische(ruhe[1], mund[1], s) - 2 * G * Math.sin(Math.PI * s)], kippt = -34 * weichU((s - .55) / .45);
    const nah = k.schulter[0][0] < k.schulter[1][0] ? 0 : 1; void nah;
    p.arme = [{ zu: [H[0] - 3.4 * G, H[1] + 2 * G], hand: "greift", haelt: true, lage: "vorn" }, geht && w.arme && f < da ? w.arme[1] : {}];
    const tasse = `<g transform="translate(${r1(H[0])} ${r1(H[1])}) rotate(${r1(kippt)})"><path d="M-14,-9H-22Q-29,-9 -29,1T-21,11H-12" fill="none" stroke="${INK}" stroke-width="4.5"/><path d="M-17,-19H17L13,20H-13Z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M8,-10L6,11" stroke="${WEISS}" stroke-width="3"/></g>`;
    setze(this.last, ""); setze(this.fig, MENSCH.zeichne({ ...p, ding: tasse }));
  }
};
Object.assign(EFFEKTE, { p31Kasten: kastenverhoer, p31Wand: wand, p31Umriss: umriss, p31Verhoer: verhoer, p31Spuren: spuren, p31Reihe: reihe, p31Faehrte: faehrte, p31Besprechung: besprechung, p31Reise: reise, p31Zettel: zettel, p31Aufzug: aufzug, p31Rolltreppe: rolltreppe, p31Schneller, p31Aufwaerts });
/* Ruhige Strecken laufen doppelt so schnell; Bildnummern oben im Code gelten vor dem Straffen */
EFFEKTE.p31Umriss = gestrafft(EFFEKTE.p31Umriss, [[58, 79], [218, 244], [267, 279]]);
}
